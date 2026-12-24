// Makes the sound track of a film: small interface sounds, and optional music and voice. Used by render.mjs.
import { writeFileSync } from "node:fs";
import { join } from "node:path";

const RATE = 48000, TAU = Math.PI * 2;

/** A repeatable random generator, so that two renders sound the same. */
function random(seed) { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 31) - 1; }

/** Each sound returns samples between -1 and 1. Levels are low on purpose: they support the picture. */
const SOUNDS = {
  click(r) { return draw(0.05, (t) => 0.3 * r() * Math.exp(-t / 0.0022) + 0.34 * Math.sin(TAU * (1500 * t - 9000 * t * t)) * Math.exp(-t / 0.009)); },
  key(r) { const tone = 2100 + 500 * r(), loud = 0.075 + 0.025 * r(); let last = 0; return draw(0.035, (t) => { const n = r(), high = n - last; last = n; return loud * (high * Math.exp(-t / 0.004) + 0.7 * Math.sin(TAU * tone * t) * Math.exp(-t / 0.006)); }); },
  tick(r) { return draw(0.04, (t) => 0.13 * Math.sin(TAU * 2600 * t) * Math.exp(-t / 0.006) + 0.03 * r() * Math.exp(-t / 0.002)); },
  pop() { return draw(0.14, (t) => 0.24 * Math.sin(TAU * (380 * t + 1500 * Math.min(t, 0.05) ** 2)) * Math.exp(-t / 0.03)); },
  chime() { return draw(1.1, (t) => 0.13 * Math.min(1, t / 0.004) * (Math.sin(TAU * 880 * t) * Math.exp(-t / 0.22) + 0.6 * Math.sin(TAU * 1318.5 * t) * Math.exp(-t / 0.3))); },
  thud() { return draw(0.4, (t) => 0.42 * Math.min(1, t / 0.003) * Math.sin(TAU * (52 * t + 1.9 * (1 - Math.exp(-t / 0.035)))) * Math.exp(-t / 0.1)); },
  whoosh(r) {
    const seconds = 0.42; let low = 0, band = 0;
    return draw(seconds, (t) => {
      const p = t / seconds, f = 2 * Math.sin((Math.PI * (350 + 2300 * Math.sin(Math.PI * p) ** 2)) / RATE);
      low += f * band; band += f * (r() - low - 0.7 * band);
      return 0.32 * band * Math.sin(Math.PI * p) ** 2;
    });
  },
};
function draw(seconds, sample) { const out = new Float32Array(Math.round(seconds * RATE)); for (let i = 0; i < out.length; i++) out[i] = sample(i / RATE); return out; }

export const SOUND_NAMES = Object.keys(SOUNDS);

/** Writes the interface sounds as a WAV file. */
export function writeCues(cues, duration, file) {
  const mix = new Float32Array(Math.ceil(duration * RATE)), wrong = cues.find((c) => !SOUNDS[c.name]);
  if (wrong) throw new Error(`There is no sound "${wrong.name}". Use one of: ${SOUND_NAMES.join(", ")}.`);
  cues.forEach((c, n) => { const s = SOUNDS[c.name](random(n * 7919 + 17)), start = Math.round(c.at * RATE); for (let i = 0; i < s.length && start + i < mix.length; i++) mix[start + i] += s[i] * c.gain; });
  const data = Buffer.alloc(44 + mix.length * 2);
  data.write("RIFF", 0); data.writeUInt32LE(36 + mix.length * 2, 4); data.write("WAVEfmt ", 8); data.writeUInt32LE(16, 16); data.writeUInt16LE(1, 20); data.writeUInt16LE(1, 22);
  data.writeUInt32LE(RATE, 24); data.writeUInt32LE(RATE * 2, 28); data.writeUInt16LE(2, 32); data.writeUInt16LE(16, 34); data.write("data", 36); data.writeUInt32LE(mix.length * 2, 40);
  mix.forEach((v, i) => data.writeInt16LE(Math.round(Math.tanh(v) * 32767), 44 + i * 2));
  writeFileSync(file, data);
  return file;
}

/** Mixes everything. With music or voice, the result plays at -14 LUFS, the level that most sites use. */
export async function makeTrack({ cues, duration, music, voice, folder, ffmpeg }) {
  if (!cues.length && !music && !voice) return null;
  const inputs = [], parts = [], names = [], out = join(folder, "track.wav");
  const add = (file, filter, name) => { inputs.push("-i", file); parts.push(`[${inputs.length / 2 - 1}:a]aresample=${RATE},aformat=channel_layouts=stereo,${filter}[${name}]`); names.push(`[${name}]`); };
  if (cues.length) add(writeCues(cues, duration, join(folder, "cues.wav")), music || voice ? "volume=0.8" : "anull", "cues");
  if (voice) add(voice, "loudnorm=I=-16:TP=-2:LRA=8,apad", "voice");
  if (music) add(music, `atrim=0:${duration},loudnorm=I=-20:TP=-3:LRA=9,afade=t=in:d=0.3,afade=t=out:st=${Math.max(0, duration - 1.5)}:d=1.5,apad`, "music");
  // The music goes down about 12 dB while the voice speaks, and comes back in the pauses.
  if (voice && music) { parts.push("[voice]asplit=2[speech][key]", "[music][key]sidechaincompress=threshold=0.03:ratio=20:attack=40:release=900[under]"); names.splice(-2, 2, "[speech]", "[under]"); }
  const mixed = `${parts.join(";")};${names.join("")}amix=inputs=${names.length}:duration=longest:normalize=0,atrim=0:${duration}`;
  await ffmpeg([...inputs, "-filter_complex", `${mixed},alimiter=limit=0.84:level=0[out]`, "-map", "[out]", "-ar", String(RATE), join(folder, "mix.wav")]);
  if (!music && !voice) return join(folder, "mix.wav");
  // Measure, then change the level once for the full track. The loudnorm filter would make the quiet parts louder.
  const { err } = await ffmpeg(["-i", join(folder, "mix.wav"), "-af", "ebur128=framelog=quiet", "-f", "null", "-"], true);
  const level = Number(err.slice(err.lastIndexOf("Summary:")).match(/I:\s*(-?[\d.]+) LUFS/)?.[1]);
  const change = Number.isFinite(level) && level > -60 ? Math.min(24, -14 - level) : 0; // A silent file stays silent.
  await ffmpeg(["-i", join(folder, "mix.wav"), "-af", `volume=${change.toFixed(2)}dB,alimiter=limit=0.8:level=0`, "-ar", String(RATE), out]);
  return out;
}

// Makes real pictures and a real video. Skipped when Chrome or FFmpeg is missing.
import assert from "node:assert/strict";
import { execFile, spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test, { after } from "node:test";
import { fileURLToPath } from "node:url";
import { makeTrack } from "../skills/launch-video/scripts/sound.mjs";

const path = (file) => fileURLToPath(new URL(`../skills/${file}`, import.meta.url));
const node = (file, ...args) => new Promise((done) => execFile(process.execPath, [path(file), ...args], (error, stdout, stderr) => done({ code: error?.code ?? 0, stdout, stderr })));
const render = (...args) => node("launch-video/scripts/render.mjs", ...args);
const works = (command) => spawnSync(command, ["-version"]).status === 0;
const folder = mkdtempSync(join(tmpdir(), "film-test-")), film = join(folder, "film.html"), bad = join(folder, "bad.html");
after(() => rmSync(folder, { recursive: true, force: true }));
for (const file of ["film.html", "film.js"]) copyFileSync(path(`launch-video/assets/${file}`), join(folder, file));
writeFileSync(bad, `<!doctype html><meta charset="utf-8"><style>h1{position:absolute;left:96px;top:60px;margin:0;font:600 90px/1.1 sans-serif}</style>
<div id="stage"><section id="a"><h1>A title behind a panel</h1><div style="position:absolute;inset:0;background:#ddd"></div></section><section id="b"><h1 style="font-size:24px">Tiny words</h1></section>
<section id="c"><h1>Half of this is hidden</h1><div style="position:absolute;inset:0 0 0 500px;background:#ddd"></div></section>
<section id="d"><h1>After the wipe</h1><div id="lid" style="position:absolute;inset:0;background:#ddd"></div></section></div>
<script src="film.js"></script><script>film({ duration: 12 }, (f) => { f.shot("#a", 0, 3).shot("#b", 3, 6).shot("#c", 6, 9).shot("#d", 9, 12).to("#lid", { clipPath: "inset(0 0 0 100%)" }, 9.5, 0.3); })</script>`);

const first = await render(film, "--check"), ready = !/not found|not installed/i.test(first.stderr);
const skip = !ready ? "Chrome is missing" : !works("ffmpeg") || !works("ffprobe") ? "FFmpeg is missing" : false;

test("the sample film passes its own check", { skip: !ready && "Chrome is missing" }, () => assert.equal(first.code, 0, first.stdout + first.stderr));

test("the check finds hidden titles and tiny words, and accepts a wipe", { skip: !ready && "Chrome is missing" }, async () => {
  const { code, stdout } = await render(bad, "--check");
  assert.equal(code, 1);
  assert.match(stdout, /"A title behind a panel" is never visible/);
  assert.match(stdout, /covers a part of "Half of this is hidden"/);
  assert.doesNotMatch(stdout, /After the wipe/);
  assert.match(stdout, /"Tiny words" is 24 px/);
});

test("a wrong name on the stage gives a clear message", { skip: !ready && "Chrome is missing" }, async () => {
  const file = join(folder, "wrong.html");
  writeFileSync(file, `<div id="stage"></div><script src="film.js"></script><script>film({ duration: 2 }, (f) => { f.shot("#nothing", 0, 2); })</script>`);
  const { code, stderr } = await render(file, "--check");
  assert.equal(code, 2);
  assert.match(stderr, /Nothing on the stage matches "#nothing"/);
});

test("a render has the right size, format and sound, and the video check reads it", { skip }, async () => {
  const out = join(folder, "launch.mp4"), { code, stdout, stderr } = await render(film, "--draft", "--out", out);
  assert.equal(code, 0, stderr);
  assert.match(stdout, /28 s, 960x540, 24 fps/);
  assert.ok(statSync(out).size > 50_000);
  const { stdout: text } = await node("launch-video-review/scripts/check-video.mjs", out, "--json");
  const { measured, pictures } = JSON.parse(text);
  assert.equal(measured.codec, "h264");
  assert.equal(measured.sound, true);
  assert.equal(measured.black.length, 0);
  assert.ok(measured.endHold >= 2.5 && measured.endHold <= 4, `the end card holds for ${measured.endHold} s`);
  assert.equal(pictures.length, 3);
});

test("the music goes down while the voice speaks, and the film has the right volume", { skip: !works("ffmpeg") && "FFmpeg is missing" }, async () => {
  const ffmpeg = async (args) => { const { status, stderr } = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-y", ...args], { encoding: "utf8" }); assert.equal(status, 0, stderr); return { err: stderr }; };
  const tone = async (name, pitch, seconds) => { const file = join(folder, name); await ffmpeg(["-f", "lavfi", "-i", `sine=frequency=${pitch}:duration=${seconds}`, file]); return file; };
  const place = join(folder, "sound"); mkdirSync(place);
  const track = await makeTrack({ cues: [], duration: 12, voice: await tone("voice.wav", 200, 5), music: await tone("music.wav", 3000, 12), folder: place, ffmpeg });
  const level = async (start, seconds, filter = "") => Number((await ffmpeg(["-ss", String(start), "-t", String(seconds), "-i", track, "-af", `${filter}ebur128=framelog=quiet`, "-f", "null", "-"])).err.match(/I:\s*(-?[\d.]+) LUFS\s+Threshold/)[1]);
  const all = await level(0, 12), under = await level(1, 3, "highpass=f=2000:p=2,highpass=f=2000:p=2,"), alone = await level(7, 3, "highpass=f=2000:p=2,highpass=f=2000:p=2,");
  assert.ok(Math.abs(all + 14) < 1.5, `the film plays at ${all} LUFS`);
  assert.ok(alone - under > 8, `music: ${under} LUFS under the voice, ${alone} LUFS alone`);
});

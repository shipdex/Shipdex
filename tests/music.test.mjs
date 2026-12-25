// The music maker: the plan is checked, the big moments are at the right second, and the examples of the guide work.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { STYLES, chord, compose, fit, note, plan, wav } from "../skills/launch-video/scripts/music.mjs";

const read = (file) => readFileSync(new URL(`../skills/launch-video/${file}`, import.meta.url), "utf8");
const sample = JSON.parse(read("assets/music.json")), guide = read("references/music.md");
const loud = ([l, r], from, to) => { let e = 0; const a = Math.round(from * 48000), b = Math.round(to * 48000); for (let i = a; i < b; i++) e += l[i] ** 2 + r[i] ** 2; return 10 * Math.log10(e / (b - a) + 1e-12); };

test("chords and notes", () => {
  assert.deepEqual(chord("F#m7"), { bass: 6, notes: [6, 9, 1, 4] });
  assert.equal(chord("D/F#").bass, 6);
  assert.equal(note("A4"), 69);
  assert.throws(() => chord("H7"), /not a chord/);
});

test("--fit finds the speed of the sample film", () => {
  const [best] = fit([4.5, 8, 13.5, 20, 24]);
  assert.equal(best.bpm, 120);
  assert.ok(best.worst < 0.001);
});

test("the sample plan and the plan in the guide have nothing to change", () => {
  assert.deepEqual(plan(sample).warn, []);
  assert.deepEqual(plan(JSON.parse(guide.match(/```json\n([\s\S]+?)```/)[1])).warn, []);
});

test("each chord in the guide works", () => {
  const names = guide.split("## Write good music")[1].split("**Keep the melody small.**")[0].matchAll(/`([A-G][a-z#0-9/]*)`/g), list = [...names, ...guide.match(/^Chords: .+$/m)[0].matchAll(/`([^`]+)`/g)].map((m) => m[1]);
  assert.ok(list.length > 25);
  for (const name of list) chord(name);
});

test("mistakes in a plan give a clear message", () => {
  const broken = (change) => () => plan({ ...structuredClone(sample), ...change });
  assert.throws(broken({ style: "jazz" }), /"style" is one of: synth, piano, soft/);
  assert.throws(broken({ sections: [{ from: 0, chords: ["Xm"] }] }), /"Xm" is not a chord/);
  assert.throws(broken({ sections: [{ from: 0, chords: ["C"], play: ["flute"] }] }), /plays "flute"/);
  assert.throws(broken({ sections: [{ from: 0, chords: ["C"], melody: "C5:x" }] }), /length in beats/);
  assert.throws(broken({ end: { at: 27.9 } }), /last chord can ring/);
  assert.throws(broken({ sections: [{ from: 2, chords: ["C"] }] }), /first section starts at 0/);
  assert.match(broken({ sections: [{ from: 0, chords: ["C"], melody: "C#5:2" }] })().warn.join(), /C#5 at beat 1/);
  assert.match(broken({ hits: [24.2] })().warn.join(), /nearest beat is at 24 s/);
});

for (const style of STYLES) test(`${style}: the music follows the film`, () => {
  const p = plan({ ...sample, style }), sound = compose(p), peak = sound.reduce((top, side) => side.reduce((a, x) => Math.max(a, Math.abs(x)), top), 0);
  assert.equal(sound[0].length, 28 * 48000);
  assert.ok(sound.every((side) => side.every(Number.isFinite)));
  assert.ok(peak > 0.4 && peak <= 0.9, `the highest peak is ${peak}`);
  assert.ok(loud(sound, 0, 0.4) > -25, "it starts with the first picture");
  assert.ok(loud(sound, 5, 8) < loud(sound, 15, 19) - 2, "the problem is quieter than the demo");
  assert.ok(loud(sound, 26, 27) > -40, "the last chord rings under the end card");
  assert.ok(loud(sound, 27.95, 28) < loud(sound, 24, 25) - 15, "it ends softly");
  assert.equal(wav(sound).length, 44 + 28 * 48000 * 4);
  if (style === "soft") assert.deepEqual(compose(p), sound, "the same plan gives the same music");
});

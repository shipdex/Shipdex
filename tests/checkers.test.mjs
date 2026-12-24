import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { checkPost, countX } from "../skills/launch-video-post/scripts/check-post.mjs";
import { check, EXAMPLE, table, validate } from "../skills/launch-video-script/scripts/check-script.mjs";
import { judge } from "../skills/launch-video-review/scripts/check-video.mjs";

const path = (file) => fileURLToPath(new URL(`../skills/${file}`, import.meta.url));
const run = (file, args, input) => spawnSync(process.execPath, [path(file), ...args], { input, encoding: "utf8" });
const has = (list, words) => assert.ok(list.some((line) => line.includes(words)), `"${words}" is not in:\n${list.join("\n")}`);

test("script: the example has nothing to fix", () => {
  assert.deepEqual(validate(EXAMPLE), []);
  assert.deepEqual(check(EXAMPLE).fix, []);
  assert.equal(table(EXAMPLE).split("\n").length, EXAMPLE.beats.length + 2);
});

test("script: a slow, empty script gets the important messages", () => {
  const { ok, fix, consider } = check({
    product: "Flowly", length: 60, cta: "flowly.example", beats: [
      { start: 0, end: 6, type: "hook", show: "Logo on a dark background", say: "In today's fast-paced world, teams struggle to stay on top of their work every single day of the week and never finish." },
      { start: 6, end: 24, type: "pain", show: "Montage of people working", text: "Work is chaos" },
      { start: 24, end: 34, type: "reveal", show: "The Flowly dashboard comes in from the left", text: "The all-in-one platform that saves 40% of your time and changes how every team in the world works" },
      { start: 34, end: 44, type: "demo", show: "The cursor moves a card from To do to Done", text: "Move a card" },
      { start: 44, end: 58, type: "proof", show: "Three big numbers on white, one after the other", text: "10,000 teams" },
      { start: 58, end: 60, type: "cta", show: "White end card with the logo and a button", text: "Get started" },
    ],
  });
  assert.equal(ok, false);
  for (const words of ["appears at 24 s", "problem takes 18 s", "demo fills 17%", "too fast", "words on one card", "No words are on screen in the first 5 s", '"40%" has no source', "end card does not show", "end card stays for 2 s", "Nobody can film", "opens on a logo"]) has(fix, words);
  has(consider, "A competitor could say this too");
});

test("script: a logo is not the product, and a vague crowd is a claim", () => {
  const beats = structuredClone(EXAMPLE.beats);
  beats[0] = { start: 0, end: 4.5, type: "reveal", show: "The logo turns on a dark background, then stops", text: "Refundly for hundreds of shops" };
  const { stats, fix } = check({ ...EXAMPLE, beats });
  assert.equal(stats.productAt, 8);
  has(fix, "opens on a logo");
  has(fix, '"hundreds of shops" has no source');
});

test("script: a broken file gives exit code 2, a weak one 1, a good one 0", () => {
  const file = "launch-video-script/scripts/check-script.mjs";
  assert.equal(run(file, ["-"], "{ not json").status, 2);
  assert.equal(run(file, ["-"], '{"product":"A"}').status, 2);
  assert.equal(run(file, ["-"], JSON.stringify({ ...EXAMPLE, proof: [] })).status, 1);
  assert.equal(run(file, ["-"], JSON.stringify(EXAMPLE)).status, 0);
  assert.equal(JSON.parse(run(file, ["-", "--json"], JSON.stringify(EXAMPLE)).stdout).ok, true);
});

test("post: counts like X", () => {
  assert.equal(countX("Hello"), 5);
  assert.equal(countX("See https://example.com/a/very/long/address/that/goes/on"), 4 + 23);
  assert.equal(countX("Done 👩‍💻"), 5 + 2);
  assert.equal(countX("日本"), 4);
});

test("post: finds long lines, blanks and empty words", () => {
  has(checkPost("a ".repeat(200)).fix, "The limit is 280");
  has(checkPost(`${"word ".repeat(21)}\nmore`).fix, "first line has 21 words");
  has(checkPost("You can now try [product name]").fix, "Fill in [product name]");
  has(checkPost("We are excited to announce Refundly").consider, "Excited to");
  has(checkPost("A seamless way to refund").consider, "seamless");
  assert.deepEqual(checkPost("You can stop approving refunds by hand"), { length: 38, limit: 280, firstLineWords: 7, fix: [], consider: [] });
  has(checkPost("x".repeat(61), "ph-tagline").fix, "The limit is 60");
});

test("video: a good file has nothing to fix, and each defect has a message", () => {
  const facts = { seconds: 28, width: 1920, height: 1080, fps: 30, steady: true, codec: "h264", pixels: "yuv420p", bytes: 2e6, sound: true, startsFast: true };
  const picture = { cuts: [4.5, 8, 20], still: [], black: [], emptyFirstFrame: false, endHold: 4 }, sound = { loudness: -14, peak: -1.5, silences: [] };
  assert.deepEqual(judge(facts, picture, sound, "x"), { fix: [], consider: [], cutsPerMinute: 6 });
  has(judge(facts, { ...picture, emptyFirstFrame: true }, sound, "x").fix, "first frame is empty");
  has(judge(facts, { ...picture, black: [{ start: 9, end: 10 }] }, sound, "x").fix, "Black screen from 9 to 10 s");
  has(judge(facts, { ...picture, cuts: [26.5] }, sound, "x").fix, "last cut is 1.5 s before the end");
  has(judge(facts, { ...picture, endHold: 0.9 }, sound, "x").consider, "complete for only 0.9 s");
  has(judge(facts, { ...picture, black: [{ start: 27, end: 28 }] }, sound, "x").consider, "ends on black");
  has(judge({ ...facts, seconds: 200 }, picture, sound, "x").fix, "too long for X free accounts");
  has(judge({ ...facts, codec: "hevc" }, picture, sound, "x").fix, "The format is hevc");
  has(judge(facts, picture, { ...sound, loudness: -30, peak: -20 }, "x").fix, "The loudness is -30");
  has(judge(facts, picture, sound, "vertical").fix, "1080x1920");
});

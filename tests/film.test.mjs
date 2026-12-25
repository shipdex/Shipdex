// Makes real pictures and a real video. Skipped when Chrome or FFmpeg is missing.
import assert from "node:assert/strict";
import { execFile, spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test, { after } from "node:test";
import { fileURLToPath } from "node:url";
import { Browser } from "../skills/launch-video/scripts/render.mjs";
import { FILES, makeTrack } from "../skills/launch-video/scripts/sound.mjs";

const path = (file) => fileURLToPath(new URL(`../skills/${file}`, import.meta.url));
// A program that does not end is stopped after 5 minutes.
const node = (file, ...args) => new Promise((done) => execFile(process.execPath, [path(file), ...args], { timeout: 300_000 }, (error, stdout, stderr) => done({ code: error ? error.code ?? error.signal : 0, stdout, stderr })));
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

test("the program ends when a helper of the browser stays open, and when the browser stops", { skip: skip || (process.platform === "win32" && "The test browser is a shell script") }, async () => {
  const browser = await Browser.open(), chrome = browser.process.spawnfile, command = join(folder, "browser.sh"), helper = join(folder, "helper.txt");
  await browser.close();
  // After 19 s, Chrome starts its updater. The updater holds the pipe of the browser, and can live for many minutes. Here, sleep does the same.
  for (const [then, wanted, ...args] of [
    [`exec "${chrome}" "$@"`, 0, "--check"],
    ["exit 1", 2, "--check"],
    [`(sleep 1; kill -9 $$) & exec "${chrome}" "$@"`, 2, "--out", join(folder, "stopped.mp4")],
  ]) {
    writeFileSync(command, `#!/bin/sh\nsleep 30 &\necho $! > "${helper}"\n${then}\n`, { mode: 0o755 });
    process.env.CHROME_PATH = command;
    const { code, stderr } = await render(film, ...args);
    process.env.CHROME_PATH = chrome;
    assert.equal(code, wanted, stderr);
    if (wanted) assert.match(stderr, /The browser stopped/);
    assert.doesNotThrow(() => process.kill(Number(readFileSync(helper, "utf8"))), "the program waited for the helper");
  }
});

test("an error in the middle of the film ends the program", { skip }, async () => {
  const file = join(folder, "breaks.html");
  writeFileSync(file, `<div id="stage"><section id="a">One</section></div><script src="film.js"></script><script>film({ duration: 2 }, (f) => { f.shot("#a", 0, 2).frame((t) => { if (t > 1) throw new Error("It broke after 1 s"); }); })</script>`);
  const { code, stderr } = await render(file, "--draft");
  assert.equal(code, 2);
  assert.match(stderr, /It broke after 1 s/);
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

test("each sound file exists, and its strong part meets the moment", { skip: !works("ffmpeg") && "FFmpeg is missing" }, async () => {
  const place = join(folder, "files"), page = readFileSync(path("launch-video/references/sounds.md"), "utf8"); mkdirSync(place);
  const ffmpeg = async (args) => { const { status, stderr } = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-y", ...args], { encoding: "utf8" }); assert.equal(status, 0, stderr); return { err: stderr }; };
  const known = Object.keys(FILES), files = readdirSync(path("launch-video/assets/sounds")).filter((f) => f.endsWith(".flac")).map((f) => f.slice(0, -5)), all = readFileSync(path("launch-video/references/all-sounds.md"), "utf8");
  assert.equal(known.length, 320);
  assert.deepEqual([...known].sort(), files.sort());
  for (const name of known) assert.ok(all.includes(`| \`${name}\` |`), `all-sounds.md explains ${name}`);
  // Each name in the table of sounds.md is a real sound.
  const names = [...new Set([...page.matchAll(/`([a-z]+(?:-[a-z0-9]+)+)`/g)].map((m) => m[1]).filter((n) => n !== "launch-video"))];
  assert.ok(names.length > 40);
  for (const name of names) assert.ok(known.includes(name), `sounds.md names ${name}`);
  const samples = async (cues, duration) => { const wav = readFileSync(await makeTrack({ cues, duration, folder: place, ffmpeg })), start = wav.indexOf("data") + 8; return Array.from({ length: (wav.length - start) >> 2 }, (_, i) => Math.abs(wav.readInt16LE(start + i * 4))); };
  const some = names.filter((_, i) => i % 5 === 0), track = await samples(some.map((name, i) => ({ name, at: 3 + i * 6, gain: 1 })), some.length * 6 + 3);
  some.forEach((name, i) => assert.ok(track.slice((i * 6 + 2.7) * 48000, (i * 6 + 3.3) * 48000).some((v) => v > 300), `${name} is heard at its moment`));
  const riser = await samples([{ name: "riser-1s-soft", at: 3, gain: 1 }], 5), loudest = riser.indexOf(riser.reduce((a, b) => Math.max(a, b))) / 48000;
  assert.ok(Math.abs(loudest - 3) < 0.15, `the riser is loudest at ${loudest} s`);
  const early = await samples([{ name: "riser-1s-soft", at: 0.2, gain: 1 }], 1);
  assert.ok(Math.max(...early.slice(0, 4800)) > 300, "a riser near the start loses its first part");
  await assert.rejects(makeTrack({ cues: [{ name: "boing", at: 0, gain: 1 }], duration: 1, folder: place, ffmpeg }), /There is no sound "boing"/);
  await assert.rejects(makeTrack({ cues: [{ name: "riser-9s", at: 0, gain: 1 }], duration: 1, folder: place, ffmpeg }), /Near it: .*riser-1s-soft/);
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

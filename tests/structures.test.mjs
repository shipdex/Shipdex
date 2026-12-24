// Every example in structures.md must pass the script checker. Then the advice and the tool say the same thing.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { check, validate } from "../skills/launch-video-script/scripts/check-script.mjs";

const page = readFileSync(new URL("../skills/launch-video-script/references/structures.md", import.meta.url), "utf8");
const sections = page.split(/\n## (?=\d)/).slice(1);

const script = (section) => {
  const [, product, cta] = section.match(/^Product: (.+?)\. End: (\S+(?: \S+)*)$/m);
  const rows = section.split("\n").filter((line) => /^\| \d/.test(line)).map((line) => line.split("|").slice(1, -1).map((cell) => cell.trim()));
  const beats = rows.map(([time, type, show, text, say]) => {
    const [start, end] = time.match(/[\d.]+/g).map(Number);
    return { start, end, type, show, text: text.split(" / "), say, ...(type === "hook" && show.includes(product) ? { product: true } : {}) };
  });
  // The examples are made up, so their numbers have no real source.
  const proof = beats.flatMap((b) => [...b.text, b.say ?? ""]).map((claim) => ({ claim, source: "example" }));
  return { product, cta, length: beats.at(-1).end, proof, beats };
};

test("structures.md has nine examples", () => assert.equal(sections.length, 9));

for (const section of sections) test(section.split("\n")[0], () => {
  const s = script(section);
  assert.deepEqual(validate(s), []);
  const { fix, consider } = check(s);
  assert.deepEqual(fix, []);
  if (process.env.SHOW) for (const line of consider) console.log(`  consider: ${line}`);
});

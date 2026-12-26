// light/ is the text-only plugin for Claude's plugin directory: no programs, no commands, and the same version as the full one.
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, extname, join, resolve } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), ".."), light = join(root, "light");
const files = readdirSync(light, { withFileTypes: true, recursive: true }).filter((f) => f.isFile() && f.name !== ".DS_Store").map((f) => join(f.parentPath, f.name));
const pages = files.filter((file) => file.endsWith(".md"));
const version = JSON.parse(readFileSync(join(root, ".claude-plugin/plugin.json"), "utf8")).version;

test("the light plugin holds only text and pictures", () => {
  for (const file of files) assert.ok([".md", ".json", ".png"].includes(extname(file)) || file.endsWith("LICENSE"), file);
  for (const page of pages) assert.doesNotMatch(readFileSync(page, "utf8"), /<skill>|\.mjs\b|\bnpx \S|\bnode \S+\.|```(?:bash|sh)|\bffmpeg -/, page);
});

test("the light plugin has the same skills and version", () => {
  assert.deepEqual(readdirSync(join(light, "skills")).sort(), readdirSync(join(root, "skills")).filter((n) => existsSync(join(root, "skills", n, "SKILL.md"))).sort());
  assert.equal(JSON.parse(readFileSync(join(light, ".claude-plugin/plugin.json"), "utf8")).version, version);
  for (const page of pages.filter((p) => p.endsWith("SKILL.md"))) {
    const text = readFileSync(page, "utf8"), description = text.match(/^description: (.*)$/m)[1];
    assert.ok(text.includes(`version: "${version}"`), page);
    assert.ok(description.length <= 1024 && !description.includes(": "), page);
  }
});

test("every link in the light plugin works", () => {
  for (const page of pages) for (const [, link] of readFileSync(page, "utf8").matchAll(/\]\(([^)\s#]+)[^)\s]*\)/g))
    if (!/^https?:/.test(link)) assert.ok(existsSync(resolve(dirname(page), link)), `${page} links to ${link}`);
});

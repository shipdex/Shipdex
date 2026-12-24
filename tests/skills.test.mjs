// The skills follow the Agent Skills format, and every link and command in them points to something that exists.
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), ".."), skills = join(root, "skills");
const names = readdirSync(skills).filter((name) => existsSync(join(skills, name, "SKILL.md")));
const pages = (folder) => readdirSync(folder, { withFileTypes: true, recursive: true }).filter((f) => f.name.endsWith(".md")).map((f) => join(f.parentPath, f.name));
/** The anchor that GitHub makes from a title. */
const anchor = (title) => title.toLowerCase().replace(/`/g, "").replace(/[^\p{L}\p{N}\s-]/gu, "").trim().replace(/\s/g, "-");

test("there are six skills", () => assert.deepEqual(names, ["launch-video", "launch-video-hook", "launch-video-post", "launch-video-review", "launch-video-script", "launch-video-storyboard"]));

for (const name of names) test(name, () => {
  const text = readFileSync(join(skills, name, "SKILL.md"), "utf8"), [, head] = text.match(/^---\n([\s\S]+?)\n---\n/);
  const field = (key) => head.match(new RegExp(`^${key}: (.*)$`, "m"))?.[1] ?? "";
  assert.equal(field("name"), name);
  assert.match(name, /^[a-z0-9]+(-[a-z0-9]+)*$/);
  assert.ok(field("description").length > 100 && field("description").length <= 1024, "the description has 100 to 1024 characters");
  assert.ok(!field("description").includes(": "), "a colon and a space break the YAML");
  assert.ok(field("compatibility").length <= 500);
  assert.ok(text.split("\n").length < 500, "SKILL.md has fewer than 500 lines");
  for (const page of pages(join(skills, name))) {
    const body = readFileSync(page, "utf8"), anchors = [...body.matchAll(/^#+ (.+)$/gm)].map((m) => anchor(m[1]));
    for (const [, link] of body.replace(/```[\s\S]*?```/g, "").matchAll(/\]\(([^)\s]+)\)/g)) {
      if (/^https?:/.test(link)) continue;
      const [file, id] = link.split("#");
      if (file) assert.ok(existsSync(resolve(dirname(page), file)), `${page} links to ${file}`);
      else assert.ok(anchors.includes(id), `${page} links to #${id}`);
    }
    for (const [, file] of body.matchAll(/<skill>\/((?:scripts|assets)\/[\w.-]+)/g)) assert.ok(existsSync(join(skills, name, file)), `${page} uses ${file}`);
    for (const [, other] of body.matchAll(/`(launch-video-[a-z]+)`/g)) assert.ok(names.includes(other), `${page} names the skill ${other}`);
  }
});

test("the plugin files have the same name and version", () => {
  const read = (file) => JSON.parse(readFileSync(join(root, ".claude-plugin", file), "utf8")), plugin = read("plugin.json"), market = read("marketplace.json");
  assert.equal(market.plugins[0].name, plugin.name);
  for (const name of names) assert.ok(readFileSync(join(skills, name, "SKILL.md"), "utf8").includes(`version: "${plugin.version}"`));
});

test("each case in evals/ has a prompt, a goal, its files and checks", () => {
  const evals = join(root, "evals"), cases = readdirSync(evals, { withFileTypes: true }).filter((f) => f.isDirectory() && f.name !== "results").map((f) => f.name);
  assert.ok(cases.length >= 5);
  for (const name of cases) {
    const read = (file) => readFileSync(join(evals, name, file), "utf8"), prompt = read("prompt.md");
    assert.match(prompt, /^---\n[\s\S]+?\n---\n\n\S/, `${name} has a prompt`);
    assert.match(read("case.yaml"), new RegExp(`^name: ${name}$`, "m"));
    for (const file of prompt.match(/^Input files: (.+)$/m)[1].split(", ")) assert.ok(existsSync(join(evals, name, "files", file)), `${name} has ${file}`);
    const graders = readdirSync(join(evals, name, "graders"));
    assert.ok(graders.length > 0 && graders.every((file) => /^---\ntype: llm\n[\s\S]+?\n---\n\n\S/.test(read(`graders/${file}`))), `${name} has checks`);
  }
});

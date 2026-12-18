// Self-check for lab.ts. Run: npm test
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, test } from "node:test";
import { graph, main, newProject } from "./lab.ts";

let root: string;
beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), "lab-"));
  mkdirSync(join(root, "_template", "graph"), { recursive: true });
  writeFileSync(join(root, "_template", "CONTEXT.md"), "# {{name}}\n");
  writeFileSync(join(root, "CONTEXT.md"), "## Projects\n");
});
afterEach(() => rmSync(root, { recursive: true, force: true }));

const withRepo = () => {
  newProject("demo", root);
  writeFileSync(join(root, "projects/demo/CONTEXT.md"), "- repo: Org/app\n");
};

test("new copies template and lists project", () => {
  newProject("demo", root);
  assert.equal(readFileSync(join(root, "projects/demo/CONTEXT.md"), "utf8"), "# demo\n");
  assert.match(readFileSync(join(root, "CONTEXT.md"), "utf8"), /projects\/demo\/CONTEXT\.md/);
  assert.throws(() => newProject("demo", root), /already exists/);
});

test("bad name rejected", () => {
  assert.throws(() => main(["new", "../escape"]), /lowercase/);
});

test("graph needs local config", () => {
  withRepo();
  assert.throws(() => graph("demo", root), /\.lab\.local\.json/);
});

test("graph runs graphify per repo", () => {
  const code = join(root, "code");
  mkdirSync(join(code, "Org/app"), { recursive: true });
  writeFileSync(join(root, ".lab.local.json"), JSON.stringify({ code_root: code }));
  withRepo();
  const calls: string[][] = [];
  const run = ((cmd: string, args: string[]) => { calls.push([cmd, ...args]); return { status: 0 }; }) as any;
  graph("demo", root, run);
  const out = join(root, "projects/demo/graph/app");
  assert.deepEqual(calls, [
    ["graphify", "extract", join(code, "Org/app"), "--code-only", "--out", out],
    ["graphify", "cluster-only", out, "--no-label"],
  ]);
});

test("graph reports missing graphify", () => {
  const code = join(root, "code");
  mkdirSync(join(code, "Org/app"), { recursive: true });
  writeFileSync(join(root, ".lab.local.json"), JSON.stringify({ code_root: code }));
  withRepo();
  const run = (() => ({ error: Object.assign(new Error("x"), { code: "ENOENT" }) })) as any;
  assert.throws(() => graph("demo", root, run), /install graphifyy/);
});

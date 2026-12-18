// prompt-lab helper. Zero dependencies; runs on macOS and Windows with Node >= 22.18.
//   node tools/lab.ts new <name>     copy _template to projects/<name>, list it in CONTEXT.md
//   node tools/lab.ts graph <name>   run Graphify on the project's repos into projects/<name>/graph/
import { spawnSync } from "node:child_process";
import { appendFileSync, cpSync, existsSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { basename, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

export const ROOT = resolve(fileURLToPath(import.meta.url), "..", "..");
const REPO_PREFIX = "- repo:";
const isDir = (p: string) => existsSync(p) && statSync(p).isDirectory();

export function loadCodeRoot(root: string): string {
  const cfg = join(root, ".lab.local.json");
  if (!existsSync(cfg)) {
    throw new Error(`Missing ${cfg}\nCreate it for this machine:  {"code_root": "/path/to/your/code"}`);
  }
  let codeRoot: unknown;
  try {
    codeRoot = JSON.parse(readFileSync(cfg, "utf8")).code_root;
  } catch (e) {
    throw new Error(`Bad ${cfg}: ${(e as Error).message}`);
  }
  if (typeof codeRoot !== "string") throw new Error(`Bad ${cfg}: expected {"code_root": "..."}`);
  if (!isDir(codeRoot)) throw new Error(`code_root in ${cfg} is not a folder: ${codeRoot}`);
  return codeRoot;
}

export function newProject(name: string, root = ROOT): void {
  const dest = join(root, "projects", name);
  if (existsSync(dest)) throw new Error(`${dest} already exists`);
  cpSync(join(root, "_template"), dest, { recursive: true });
  for (const f of readdirSync(dest).filter((f) => f.endsWith(".md"))) {
    const p = join(dest, f);
    writeFileSync(p, readFileSync(p, "utf8").replaceAll("{{name}}", name));
  }
  appendFileSync(join(root, "CONTEXT.md"), `- [${name}](projects/${name}/CONTEXT.md)\n`);
  console.log(`Created ${dest}`);
}

export function graph(name: string, root = ROOT, run = spawnSync): void {
  const project = join(root, "projects", name);
  const context = join(project, "CONTEXT.md");
  if (!existsSync(context)) throw new Error(`No project at ${project}`);
  const repos = readFileSync(context, "utf8").split(/\r?\n/)
    .filter((l) => l.startsWith(REPO_PREFIX))
    .map((l) => l.slice(REPO_PREFIX.length).trim());
  if (repos.length === 0) throw new Error(`No '${REPO_PREFIX} <path>' lines in ${context}`);
  const codeRoot = loadCodeRoot(root);
  for (const rel of repos) {
    const repo = join(codeRoot, rel);
    if (!isDir(repo)) throw new Error(`Repo not found: ${repo} (from '${rel}' in ${context})`);
    const out = join(project, "graph", basename(repo));
    // Both steps stay offline: --code-only is an AST pass, --no-label skips LLM community naming.
    // extract writes only graph.json; cluster-only adds GRAPH_REPORT.md and graph.html.
    for (const args of [["extract", repo, "--code-only", "--out", out], ["cluster-only", out, "--no-label"]]) {
      const r = run("graphify", args, { stdio: "inherit" });
      if ((r.error as NodeJS.ErrnoException | undefined)?.code === "ENOENT") {
        throw new Error("graphify not found. Install it: uv tool install graphifyy (needs Python >= 3.11)");
      }
      if (r.error || r.status !== 0) throw new Error(`graphify ${args[0]} failed on ${repo}`);
    }
    console.log(`${rel} -> ${join(out, "graphify-out")}`);
  }
}

export function main(argv = process.argv.slice(2)): void {
  const { positionals } = parseArgs({ args: argv, allowPositionals: true });
  const [cmd, name, ...extra] = positionals;
  const commands: Record<string, (name: string) => void> = { new: newProject, graph };
  if (!commands[cmd] || !name || extra.length) {
    throw new Error("Usage: node tools/lab.ts new <name> | graph <name>");
  }
  if (!/^[a-z0-9][a-z0-9-]*$/.test(name)) throw new Error("Project name: lowercase letters, digits and dashes");
  commands[cmd](name);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    main();
  } catch (e) {
    console.error((e as Error).message);
    process.exitCode = 1;
  }
}

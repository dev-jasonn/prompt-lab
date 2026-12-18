# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

This is a personal prompt lab, and the repo root is also an Obsidian vault synced through git. It holds context *about* projects, while their code lives elsewhere. Read `CONTEXT.md` next to route the task.

## Layout

- `_shared/`: reusable and authoritative. It never holds raw company data.
- `_template/`: the shape every project has: `CLAUDE.md`, `CONTEXT.md`, `notes/`, `graph/`.
- `projects/<name>/`: one folder per project, each a copy of `_template`.
- `tools/lab.ts`: the only script, run directly by Node (no build step).

## Commands

```
node tools/lab.ts new <name>     # copy _template, add the project to CONTEXT.md
node tools/lab.ts graph <name>   # offline graphify extract + cluster-only per "- repo:" line in the project CONTEXT.md
npm test                         # self-check (node:test)
node --test --test-name-pattern="<name>" tools/lab.test.ts   # one test
```

## Rules

- Every project keeps the `_template` shape. Growth goes into existing slots, usually `notes/`. Ask before adding a top-level folder.
- Machine-specific values live only in `.lab.local.json` (`{"code_root": ...}`, gitignored). Repo paths in project `CONTEXT.md` files are relative to `code_root`. Never hardcode absolute paths.
- `tools/lab.ts` stays one file with zero dependencies (`node:` built-ins only) and runs on macOS and Windows: use `node:path` and no symlinks. Node runs it through type stripping, so use erasable TypeScript only: no `enum`, `namespace` or parameter properties, and import local files with their `.ts` extension.
- Python is used only to install Graphify (`uv tool install graphifyy`, Python >= 3.11).
- Never write to company repos such as `integr8software/gr8bookslite-*`.
- Load only what the task needs. If `graph/*/graphify-out/GRAPH_REPORT.md` exists, read it before grepping a repo.
- `_shared/` is authoritative, and old project notes are artifacts, not templates. Strip company specifics before moving anything into `_shared/`.
- Version prompts as `vNNN.md` and never overwrite one.

# prompt-lab: plan

Personal, long-lived repo combining ICM (folders = context layers), Graphify (code graphs) and Obsidian (the repo is the vault, synced with Obsidian Git). It supports any project, company or personal. Company code stays in the company repos; this repo holds only context about them.

## Principles (KISS, scalable)

- Every project has the same shape as `_template/`: `CLAUDE.md`, `CONTEXT.md`, `notes/`, `graph/`.
- Growth goes into existing slots. No new top-level folders without asking.
- Machine-specific values live only in `.lab.local.json` (`{"code_root": ...}`, gitignored). Project repo paths are relative to `code_root`.
- One script, `tools/lab.ts`: TypeScript run directly by Node >= 22.18, zero dependencies, macOS and Windows, no symlinks.

## Structure

```
CLAUDE.md  CONTEXT.md  README.md  PLAN.md  .gitignore  .gitattributes  .lab.local.json (gitignored)
_shared/style-guide.md
_template/{CLAUDE.md, CONTEXT.md, notes/, graph/}
projects/gr8bookslite/
tools/lab.ts  tools/lab.test.ts  package.json
```

## Status

- [x] Skeleton, `lab.ts new` / `graph`, `projects/gr8bookslite` (frontend + backend repos listed)
- [ ] Install Graphify on this Mac and run `node tools/lab.ts graph gr8bookslite`
- [ ] Push to a private personal GitHub repo (URL pending)
- [ ] Open as an Obsidian vault and install Obsidian Git; set up the Windows PC (`.lab.local.json`)
- [ ] Import personal standards into `~/.claude/CLAUDE.md` from this repo (never via company files)

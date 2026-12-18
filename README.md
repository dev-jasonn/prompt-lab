# prompt-lab

Personal prompt lab. The repo root is also an Obsidian vault. It holds notes and code graphs *about* projects, while their code stays in their own repos.

## New machine (macOS or Windows)

1. Clone this repo.
2. Create `.lab.local.json` in the repo root. It's gitignored, so each machine has its own:
   ```json
   {"code_root": "/Volumes/MacMini4DevSSD/Developer/Projects"}
   ```
   On Windows, use forward slashes or escaped backslashes, e.g. `"C:/Users/me/Projects"`.
3. Install Node >= 22.18. It runs `tools/lab.ts` directly, with nothing to build or install.
4. Install Graphify. This is the only step that needs Python, and it needs Python 3.11 or later. The easiest way is `uv tool install graphifyy`, because uv fetches its own Python. With Python 3.11 or later already installed, `pip install graphifyy` also works.
5. Open the repo folder as an Obsidian vault and install the Obsidian Git plugin for sync.

## Use

```
node tools/lab.ts new <name>     # new project from _template
node tools/lab.ts graph <name>   # code graphs for the repos listed in projects/<name>/CONTEXT.md
npm test                         # self-check
```

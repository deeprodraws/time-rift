# Graphify: a map of the code so chats read less

Graphify (official repo Graphify-Labs/graphify, PyPI package `graphifyy` with two y's) parses the code into a graph locally. No API key, no account, no cost.

## Install (once per computer)
- Needs Python 3.11.5 or newer.
- `uv tool install graphifyy` (or `pipx install graphifyy`, or `py -m pip install graphifyy` on Windows)
- In the repo: `graphify claude install`. This adds the rules in CLAUDE.md (already committed) and puts hooks in `.claude/settings.json`, which is gitignored, so each computer does this step itself.

## Build and rebuild
- First build: `graphify extract . --code-only` then `graphify cluster-only . --no-label` (15 seconds to 1 minute).
- After a pull or merge: `graphify update .`
- `.graphifyignore` keeps `assets/` and `vendor/` out.
- `graphify-out/` is gitignored on purpose: it is about 10 MB, rewritten whole on every build, and would clash on every merge.

## Every worktree needs its own map
The map and the hooks are gitignored, so a new worktree starts with neither. Without a map the hook prints nothing and the chat quietly goes back to grep. The map in the main folder describes whatever branch is checked out there, not your worktree. In a new worktree that has `all-chapters` merged in, run once from its folder:
1. `graphify claude install`
2. `graphify extract . --code-only`
3. `graphify cluster-only . --no-label`

To check it: `graphify def WorldScene` should print `src/scenes/WorldScene.js` and a line number.

## Use it (cheapest first)
- `graphify def NAME`: where something is defined
- `graphify outline FILE`: the file's functions with line numbers, without reading the file
- `graphify callers NAME` / `graphify callees NAME`
- `graphify importers FILE`
- `graphify query "question"`: broad, about 6 KB of output, sometimes misses the right file
Then read only the lines these point to.

## Measured on all-chapters (db32deb, Dec 15 2026)
Graph: 406 code files, 8,749 nodes, 23,798 edges. Bytes a chat reads, about 4 bytes per token.

| Question | Without graph | With graph | Notes |
|---|---|---|---|
| Where is the shared boss fight code | ~82 KB (grep + bosses.js, FightState.js, arena.js, BattleScene.js) | ~10 KB (query + 4 outlines) | About 8x less to find it. The query alone missed `src/fight/arena.js`, the outlines caught it |
| How does a chapter register in index.json | ~12 KB (grep 0.5 KB + index.json + the menu lines) | No help | index.json is data, not code, so it isn't in the graph. The query pointed at the wrong files. grep is cheaper |
| Outline of one file | 13 KB (read arena.js) | 0.8 KB | 16x less |

Takeaway: a real saving when a chat hunts through code (engine, fights, scenes). No saving for chapter JSON, art or textbook work, which is a big share of Time Rift. You still read the lines you edit.

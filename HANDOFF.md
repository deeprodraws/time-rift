# Time Rift handoff (written 2026-12-14)

Read `BOARD.md` first. It is the one place for lanes, jobs, handoffs and current state, and it wins where this file is out of date. Then read this, then `TODO.md`, then `docs/chapter-style.md`. `README.md` explains how the code is built.

## The game
Co-op AP World History game. Phaser 3.80.1, plain JavaScript, no build step. Story, exploration and cutscenes matter most. Pixel art with depth. Must run on 4GB school Chromebooks. GitHub `deeprodraws/time-rift`, live site https://time-rift-f093b.web.app (Firebase). Main focus is chapters 16 to 30.

## Rules
- Work only in `C:\Users\mikic\Misson AP\.claude\worktrees\all-chapters` (branch `all-chapters`). The main folder is used by Claude Duet, which switches its branch.
- Never push to main or deploy without asking. Ask before every push.
- History only from the Stearns textbook, in our own words: `C:\Users\mikic\OneDrive\Documents\School\AP World\Textbook.pdf` (read with pymupdf, contents on PDF page 7). Never commit it.
- No passwords, secrets or payments. The user handles those. Ask before security changes (database rules).
- Not on the user's personal .com site.
- Original art only. References set mood, never copy.
- Keep messages short and simple. No em dashes or semicolons.

## What the user wants
- Every chapter is its own world: own theme, personality, layered depth, and new fun games that teach. Chapter 17's mood board: a Little Nightmares smog factory where everything is huge, plus the layered grey city from Undertale.
- Boss fights redone later, not Undertale style, several phases, unique mechanics.
- Pictures of progress sent to their phone now and then (Remote Control is on per chat, turn it on again in a new one).

## Latest (end of 2026-12-14)
- Next jobs are in `docs/next-chat.md`: restructure Rift Island, then transition sound effects.
- Uncommitted since 6b067de: chapter 16 dialogue portraits, new music tracks, playtest fixes, ghost echoes, see-through hero behind buildings, 515 enterable rooms, the portal walk (about to be replaced).
- Room text in `data/interiors` needs a history read-through. `python tools/check_interiors.py` checks its shape.

## State (2026-12-17, origin/all-chapters at a60a50e)
- Chapters 1 to 30 are built and merged, with painted cutscenes, portraits, rooms and signs.
- Rift Island, the unit islands, tavern, Codex, co-op core and transition sounds are merged.
- Not merged: face-match, burger, tanks, music, music-2, arena-coop, descent-play, courtroom, question-quality. See `TODO.md`.
- Not tested: co-op for ch23, 24, 25, 26, 28, 29, full boss fights ch23 to 30, a hand play-test of ch16 to 30, Chromebooks.
- D still has to publish `firebase-rules.json`.
- ElevenMusic: the `daily-music-download` task stays paused (see the Music handoff in `BOARD.md`).

## How to build and check
- At most 2 builder agents at once, `model: sonnet`, `isolation: worktree`. Base brief: `docs/chapter-brief.md`. First step for them: `git switch -c chapter-N all-chapters`.
- Show builders good screenshots as the bar (chapter 17, 19 and 20). For module chapters `paintMap` is never called, paint from `enterArea` (see `src/chapters/ch19/scenery.js`).
- After merging, add the chapter to `data/chapters/index.json`.
- Builders may not run a web server. The lead takes pictures: run `python -m http.server 8081` in the worktree in the background, then, one at a time:
  `"/c/Program Files/Google/Chrome/Application/chrome.exe" --headless=new --disable-gpu --hide-scrollbars --window-size=960,558 --virtual-time-budget=240000 --disk-cache-size=1 --user-data-dir=<new scratch folder> --screenshot=<out.png> "http://localhost:8081/tools/shot.html?id=<chapter id>&area=<area>"`
- `tools/shot.html` is a local test tool, not committed. Its `act=game:` option does not reliably open games yet.

## Code-1 stop note (2026-12-16)
- Branch `merge-work-code1` @ ba943c6 holds my unmerged cutscene work (ch16 voyage/deck done, ch23 revolution half-done). Full detail is in the BOARD.md Handoffs row.
- Merge worktree: `C:\Users\mikic\AppData\Local\Temp\claude\s\616128138144\scratchpad\mergewt` (may be cleared, the branch is on GitHub).
- `coop-test` preview (https://time-rift-f093b--coop-test-o3b352xq.web.app) is old: no ch26 cutscene, no later work.
- D's main folder is on `progression` with a graphify graph built (untracked `CLAUDE.md`, `graphify-out/`). Run `graphify update .` after pulls.

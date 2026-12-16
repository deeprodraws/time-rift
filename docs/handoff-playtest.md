# Handoff: D's play-test fixes (branch later-fixes, not pushed)

Work in `.claude/worktrees/later-fixes`. Do ONE numbered job per chat. Do not merge, only Code-1 merges into all-chapters.

## In the branch, seen in pictures
Chapter 30: new house fronts, cathedral, restaurant, bank, fountain, stalls, tank, palms, posts under every string, flower beds, lighter night (tint on scenery only, people keep their colours).

## Job 1 done (checked on screen, `test_coop30.mjs` all passed)
- Climate chart, New York trees, smiley on the Berlin Wall: fine.
- Sorting game: reason panel and SPACE to the next card work. Fixed: the card stuck out of the frame (`learn.js`).
- Paris flags were hidden behind the hall. Cause: `WorldScene.js` re-sorted by `y` and ignored `zy`. Fixed in `WorldScene.js`. This also changes chapters 14 to 29, which set `zy` (now the same while walking as while talking). Only chapter 30 was looked at.

## Jobs left
1. DONE, see above.
2. Burger game: new `src/chapters/ch30/kitchen.js`. Several patties with progress bars and a green flip zone, order tickets, faster rushes, co-op kept. `coop30.js` and its test change with it.
3. Tank game: DONE (Dec 16) on branch `tanks`, not on later-fixes yet. New `ch30/square.js`, `ch30/games.js` imports it. Played in a browser: win, lose, click. D has not played it.
4. Plaques and rooms. Files for ch23 to 27 exist in `data/plaques` and `data/interiors`. The helper was cut off, so they are UNREVIEWED: check facts against the textbook and that each spot is walkable. Still needed: ch28, 29, 30. Chapter 27 may be half done. Chapter 30 door tiles are in `DOORS` in `ch30/buildings.js`.
5. Cutscene smoke. `src/cutscenes/smoke.js` plus edits in the cutscene files. Helper was cut off, UNREVIEWED and maybe half done. Look at every scene with smoke.
6. Redraw weak buildings and scenery in chapters 23 to 29, one chapter per chat.
7. Graphify: DONE (Dec 16) on branch `graphify-setup`, not on later-fixes yet. `all-chapters` is merged in, hooks installed, map built (427 files, 8,849 nodes) and tested. Each worktree needs its own map: see "Every worktree needs its own map" in `docs/graphify.md`.
8. Push the branch, update the row in BOARD.md, send D pictures.

Other branches: `descent` (needs `src/arena/DescentScene.js` and about 40 more questions), `cutscenes-5-8` (ch5 and ch7 drafts, black strip on the ch5 horizon, Mansa Musa's face too small).

## Taking pictures
Serve this folder: `python -m http.server 8099 --bind 127.0.0.1`. `tools/shots/play.mjs` drives the real game in real time (example `check30.mjs`). Pictures go to `%TEMP%/timerift-shots/lf`, or set `SHOTS`. The old title-screen bug is fixed (the script clicked "Play muted" too early). Headless runs slowly, so give timed things a few seconds. A script can print TIMEOUT after "no errors"; its pictures are still good.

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
4. Plaques and rooms: WRITTEN (Dec 16) on branch `plaques`, not merged. 300 signs and 138 rooms, chapters 23 to 30, checked against the textbook. `tools/check_interiors.py` and `tools/mapshot.js` find no problems. Real game test: `tools/shots/walkdoors.mjs <chapter id> [pic]` (set `PORT` and `SHOTS`), one chapter at a time.
   - Passed: ch25, 27, 28 (all rooms and signs). ch23: all but The Palace Hall in Russia. The test starts the hero inside a wall there, so walk in from the side by hand to check.
   - ch24, 29, 30: every sign read. Not entered, the hero stopped 1 or 2 pixels short because the test let go of the key too soon (now fixed, NOT rerun): Front Room Shop, Radar Hut, Inside the Red Fort, Locked Side Room, House on Stilts, Village School, Rights Office, Corner Shop, Deli.
   - ch26: never tested in the real game (the page loaded too slowly).
   - Known: where a person stands at a door, the "go in" hint is hidden but the door works (for example Company Office, The Bank, The Firehouse, Inside the Cathedral). In ch26 and the ch27 favela some door mats are hidden behind scenery. Stalingrad, Pacific and the ch25 halls have no rooms.
   - Eight rooms were changed to layouts without spear racks after most pictures were taken.
5. Cutscene smoke. `src/cutscenes/smoke.js` plus edits in the cutscene files. Helper was cut off, UNREVIEWED and maybe half done. Look at every scene with smoke.
6. Redraw weak buildings and scenery in chapters 23 to 29, one chapter per chat.
7. Graphify repo steps: the graphify branch is now merged in origin/all-chapters. Pull it in, then `graphify claude install`, `graphify extract . --code-only`, `graphify cluster-only . --no-label`. Tell D the result.
8. Push the branch, update the row in BOARD.md, send D pictures.

Other branches: `descent` (needs `src/arena/DescentScene.js` and about 40 more questions), `cutscenes-5-8` (ch5 and ch7 drafts, black strip on the ch5 horizon, Mansa Musa's face too small).

## Taking pictures
Serve this folder: `python -m http.server 8099 --bind 127.0.0.1`. `tools/shots/play.mjs` drives the real game in real time (example `check30.mjs`). Pictures go to `%TEMP%/timerift-shots/lf`, or set `SHOTS`. The old title-screen bug is fixed (the script clicked "Play muted" too early). Headless runs slowly, so give timed things a few seconds. A script can print TIMEOUT after "no errors"; its pictures are still good.

# Handoff: D's play-test fixes (branch later-fixes, not pushed)

Work in `.claude/worktrees/later-fixes`. Do ONE numbered job per chat. Do not merge, only Code-1 merges into all-chapters.

## In the branch, seen in pictures
Chapter 30: new house fronts, cathedral, restaurant, bank, fountain, stalls, tank, palms, posts under every string, flower beds, lighter night (tint on scenery only, people keep their colours).

## Written, NOT yet checked on screen
- Climate chart: `src/chapters/ch30/chart.js` (opens over the scientist's talk).
- Sorting game after a wrong answer: `src/minigames/learn.js` (`E.readOn`, `explain`). The next card does appear after SPACE. The reason panel itself was never photographed.
- New New York tree and smiley wall painting. Paris flags at pole height.

## Jobs left
1. Check the list above, run `tools/test_coop30.mjs`, fix what fails.
2. Burger game: new `src/chapters/ch30/kitchen.js`. Several patties with progress bars and a green flip zone, order tickets, faster rushes, co-op kept. `coop30.js` and its test change with it.
3. Tank game: new `src/chapters/ch30/square.js`. Seen from the balcony of Yeltsin's parliament building, tanks come closer, send people to block them. Keep `E.peek` and `E.act` for the test robot.
4. Plaques and rooms. Files for ch23 to 27 exist in `data/plaques` and `data/interiors`. The helper was cut off, so they are UNREVIEWED: check facts against the textbook and that each spot is walkable. Still needed: ch28, 29, 30. Chapter 27 may be half done. Chapter 30 door tiles are in `DOORS` in `ch30/buildings.js`.
5. ~~Cutscene smoke.~~ DONE on branch `smoke` (from `later-fixes`, not pushed). Every painted shot was rendered and looked at: fine. The older cutscenes (ch5 to 15, 26) still drew circles, now painted too: `src/core/cine.js` (puffs, muskets, cannons, blasts), `src/core/backdrops.js` (gun smoke, clouds, chimney, volcano), helpers at the end of `src/cutscenes/smoke.js`. All 85 older shots play with no errors. Whoever merges: take `smoke` after or with `later-fixes`. New cutscenes (ch5 to 8) should use `smoke.js`, not ovals.
6. Redraw weak buildings and scenery in chapters 23 to 29, one chapter per chat.
7. Graphify repo steps: the graphify branch is now merged in origin/all-chapters. Pull it in, then `graphify claude install`, `graphify extract . --code-only`, `graphify cluster-only . --no-label`. Tell D the result.
8. Push the branch, update the row in BOARD.md, send D pictures.

Other branches: `descent` (needs `src/arena/DescentScene.js` and about 40 more questions), `cutscenes-5-8` (ch5 and ch7 drafts, black strip on the ch5 horizon, Mansa Musa's face too small).

## Taking pictures
Serve this folder: `python -m http.server 8099 --bind 127.0.0.1`. `tools/shots/play.mjs` drives the real game in real time (example `t1.mjs`). KNOWN BUG: screenshots taken early came back showing the old title screen, so check every picture before trusting it. The scripts save to an old temp folder, change the path `D` first.

## Cutscene art style (branch `scenery`, 2026-12-16)
Done: all five chapter 24 shots (`march`, `blitz`, `tear`, `ruins`, `flags`). D approved all five.
- Shared painters: `src/cutscenes/scenery.js`. Rules and examples: `docs/cutscene-style.md`. Every shot in the game ranked worst first: `docs/cutscene-ranking.md`.
- Checked: each shot in pictures at several moments, and all five played in the real game with no errors. Not tried on a Chromebook.
- Next: take one chapter from group 1 of the ranking. Chapter 30 belongs to D's chapter 30 cutscene chat, and chapter 23 `revolution` is half done on `merge-work-code1`.

## Chapter 27 and 28 cutscenes (2026-12-16, branch `cutscenes-27-28`, from `scenery`)

All ten shots repainted, in the style of `docs/cutscene-style.md`. Played in the game with no console errors. D has not approved them; not tried on a Chromebook.

- Chapter 27: `ch27camp.js` (radio, sierra), `ch27plaza.js` (mural, plaza, rift). Chapter 28: `ch28town.js` (flags, city, vote), `ch28sky.js` (rift, seal). Shared painters not edited.
- Textbook supports: the morning radio before Chile's 1973 coup; Castro's bearded guerrillas; Rivera and Orozco murals (Indian past, Christian symbols, socialist ideas); high-rises beside shantytowns; arbitrary borders; India 1947, Ghana 1957; South Africa's first democratic election, 1994.
- Not from the book: every costume, building and place detail (Andes view, radio set, Mexico City cathedral and palace, New Delhi buildings, flag designs, the school polling station, the giant ruler).

Next: D looks, then Code-1 merges after `smoke` and `scenery`.

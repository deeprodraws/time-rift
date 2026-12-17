# Handoff: D's play-test fixes (branch later-fixes, not pushed)

**2026-12-16, Code-1:** `plaques` (with `later-fixes` up to fd75039) and `smoke` are merged into `all-chapters`. The three door notes under job 4 are FIXED in `src/core/doors.js`. All 30 chapters pass `walkdoors.mjs`. A "no go in hint" line in its output for a door next to a sign is expected (the sign hint wins). `TIMEOUT []` after "no errors" is harmless. Not merged: `later-fixes` 47a6465 (ch30 cutscenes, not pushed). Jobs 2, 6, 7 and 8 are unchanged.

Work in `.claude/worktrees/later-fixes`. Do ONE numbered job per chat. Do not merge, only Code-1 merges into all-chapters.

## In the branch, seen in pictures
Chapter 30: new house fronts, cathedral, restaurant, bank, fountain, stalls, tank, palms, posts under every string, flower beds, lighter night (tint on scenery only, people keep their colours).

## Job 1 done (checked on screen, `test_coop30.mjs` all passed)
- Climate chart, New York trees, smiley on the Berlin Wall: fine.
- Sorting game: reason panel and SPACE to the next card work. Fixed: the card stuck out of the frame (`learn.js`).
- Paris flags were hidden behind the hall. Cause: `WorldScene.js` re-sorted by `y` and ignored `zy`. Fixed in `WorldScene.js`. This also changes chapters 14 to 29, which set `zy` (now the same while walking as while talking). Only chapter 30 was looked at.

## Jobs left
1. DONE, see above.
2. DONE (branch `burger`, 2026-12-16): the burger game is `src/chapters/ch30/kitchen.js` (4-spot grill, progress bars with a green flip zone, order tickets, 3 rush speeds, painted patties). `node tools/test_coop30.mjs` passes; played in a browser solo, no errors. NOT tried with two real players in a room, and nobody has played it by hand. Merged 2026-12-17.
3. Tank game: DONE (Dec 16) merged 2026-12-17. New `ch30/square.js`, `ch30/games.js` imports it. Played in a browser: win, lose, click. D has not played it.
4. Plaques and rooms: DONE (Dec 16) on branch `plaques`, not merged. 300 signs and 138 rooms, chapters 23 to 30, checked against the textbook. In the real game every room was entered and every sign read, with no errors. Rerun with `tools/shots/walkdoors.mjs <chapter id> [pic]` (set `PORT` and `SHOTS`), one chapter at a time.
   - Where a person stands at a door, the "go in" hint is hidden but the door works (for example Company Office, The Bank, The Firehouse, Inside the Cathedral).
   - Two door mats in ch26 (Home Goods Shop, Student Cafe) and all six in the ch27 favela are hidden behind scenery. The hint still shows. The fix belongs in `src/core/doors.js` (Code-1).
   - On a very slow computer (under about 16 frames a second) the hero can stop a pixel short of a door and not go in. Also `src/core/doors.js` (the `near.top + 11` limit).
   - Stalingrad, the Pacific and the ch25 halls have signs but no rooms.
   - Added later the same day: chapter 2 (30 rooms, had none) and chapter 3 (41 rooms, had 1). Every door was entered in the real game. A door drawn across two tiles uses a half number in `at`, such as `[19.5, 9]`. The rooms in Samarkand and Kiev open only after the story opens those cities.
5. ~~Cutscene smoke.~~ DONE on branch `smoke` (from `later-fixes`, not pushed). Every painted shot was rendered and looked at: fine. The older cutscenes (ch5 to 15, 26) still drew circles, now painted too: `src/core/cine.js` (puffs, muskets, cannons, blasts), `src/core/backdrops.js` (gun smoke, clouds, chimney, volcano), helpers at the end of `src/cutscenes/smoke.js`. All 85 older shots play with no errors. Whoever merges: take `smoke` after or with `later-fixes`. New cutscenes (ch5 to 8) should use `smoke.js`, not ovals.
6. Redraw weak buildings and scenery in chapters 23 to 29, one chapter per chat.
7. Graphify: DONE (Dec 16) on branch `graphify-setup`, not on later-fixes yet. `all-chapters` is merged in, hooks installed, map built (427 files, 8,849 nodes) and tested. Each worktree needs its own map: see "Every worktree needs its own map" in `docs/graphify.md`.
8. Push the branch, update the row in BOARD.md, send D pictures.

Other branches: `descent` (needs `src/arena/DescentScene.js` and about 40 more questions), chapters 5 to 8 are done, see the last section.

## Taking pictures
Serve this folder: `python -m http.server 8099 --bind 127.0.0.1`. `tools/shots/play.mjs` drives the real game in real time (example `check30.mjs`). Pictures go to `%TEMP%/timerift-shots/lf`, or set `SHOTS`. The old title-screen bug is fixed (the script clicked "Play muted" too early). Headless runs slowly, so give timed things a few seconds. A script can print TIMEOUT after "no errors"; its pictures are still good.
Serve this folder: `python -m http.server 8099 --bind 127.0.0.1`. `tools/shots/play.mjs` drives the real game in real time (example `t1.mjs`). KNOWN BUG: screenshots taken early came back showing the old title screen, so check every picture before trusting it. The scripts save to an old temp folder, change the path `D` first.

## Cutscene art style (branch `scenery`, 2026-12-16)
Done: all five chapter 24 shots (`march`, `blitz`, `tear`, `ruins`, `flags`). D approved all five.
- Shared painters: `src/cutscenes/scenery.js`. Rules and examples: `docs/cutscene-style.md`. Every shot in the game ranked worst first: `docs/cutscene-ranking.md`.
- Checked: each shot in pictures at several moments, and all five played in the real game with no errors. Not tried on a Chromebook.
- Next: take one chapter from group 1 of the ranking. Chapter 30 belongs to D's chapter 30 cutscene chat, and chapter 23 `revolution` is half done on `merge-work-code1`.

## Cutscenes, chapters 23, 25 and 26 (branch `cutscenes-23-26`, 2026-12-16)

All 15 shots repainted to `docs/cutscene-style.md`. Nothing left to do in this job.
- ch23: boom, revolution, ticker, banners, seal (`ch23boom/rev/ticker/dark/kit.js`)
- ch25: orbit, kerala, rift, planet, close (`ch25orbit/kerala/rift/two/close/parts.js`)
- ch26: ruins, curtain, airlift, and two new painted endings, split and sputnik (`ch26ruins/curtain/airlift/after/parts.js`; only the two outro `anim` fields changed in the json, no dialogue)

Checked: every shot in pictures, and each chapter's opening and ending played in the real game with no errors.
Not checked: D has not approved them, and nobody has tried a Chromebook. In headless Chrome they run at 6 to 15 frames a second
(chapter 24, approved, gave 6 to 10 in the same way). Some shots take 1 to 2 seconds to paint before they appear.
Seen but not changed: the long title "The World Between the Wars" is cut at the left edge (engine title, not the art).
Details that are not from the textbook (buildings, clothes, vehicles, flag designs, the bomb cloud and so on) are general knowledge.

For Code-1: the branch sits on `scenery` (which sits on `smoke` and `later-fixes`) with `all-chapters` merged in, so merge those first.
It replaces the ch23 `revolution` from `merge-work-code1`: do not merge that `ch23.js`. `src/cutscenes/index.js` needed no change.
## Chapter 27 and 28 cutscenes (2026-12-16, branch `cutscenes-27-28`, from `scenery`)

All ten shots repainted, in the style of `docs/cutscene-style.md`. Played in the game with no console errors. D has not approved them; not tried on a Chromebook.

- Chapter 27: `ch27camp.js` (radio, sierra), `ch27plaza.js` (mural, plaza, rift). Chapter 28: `ch28town.js` (flags, city, vote), `ch28sky.js` (rift, seal). Shared painters not edited.
- Textbook supports: the morning radio before Chile's 1973 coup; Castro's bearded guerrillas; Rivera and Orozco murals (Indian past, Christian symbols, socialist ideas); high-rises beside shantytowns; arbitrary borders; India 1947, Ghana 1957; South Africa's first democratic election, 1994.
- Not from the book: every costume, building and place detail (Andes view, radio set, Mexico City cathedral and palace, New Delhi buildings, flag designs, the school polling station, the giant ruler).

Next: D looks, then Code-1 merges after `smoke` and `scenery`.
## Chapter 5 to 8 cutscenes (2026-12-16, branch `cutscenes-5-8-paint`, from `scenery`)
Done: all 24 shots. Ch5 (7), ch6 (6), ch7 (5), ch8 (6). Every shot played in the game with no console errors. D has not approved them; not tried on a Chromebook.
- Files: `src/cutscenes/ch5.js` to `ch8.js` (+ `ch5people.js`, `ch7people.js`), `anim` fields in the four chapter json files, four imports in the shared `src/cutscenes/index.js`. Dialogue unchanged. Shared painter files not edited.
- Ch5 and ch7 came from the `cutscenes-5-8` drafts (that branch is now replaced, do not merge it). Fixed: hard dark line along the riverbank (ch5 `afterward`), Mansa Musa's face on horseback, salt slabs, an empty 1591 battle.
- Ch6 and ch8 are new. Story facts follow Stearns chapters 6 and 8.
- General knowledge, NOT from the book: costumes, hats, armour and flag designs; the domed skyline and walls of Constantinople; Russian log houses and wooden church; the printing workshop layout; the coffin; shapes of the Aztec temple, calendar stone, canoes and ships; the Andes way station. The draft ch5 and ch7 sets were not rechecked against the book.
- Merge owner: merge after `smoke` and `scenery`. If `src/cutscenes/index.js` clashes, keep every import.
# Painted cutscenes, chapters 9, 10 and 11 (branch cutscenes-9-11, from scenery)

DONE 2026-12-16, pushed, not merged. All 16 shots are painted and each chapter's intro and outro were played in the real game in headless Chrome with no errors. D has not approved them. Not tried on a Chromebook.

- Shots: ch9 compass, steppe, genoa, walls, gama, home. ch10 quay, potosi, galleons, home. ch11 cotton, wittenberg, war, westphalia, reason, home.
- Files: new `src/cutscenes/ch9.js`, `ch9sea.js` (ships, towns, the close-up `bust`, `dropIn` heroes), `ch10.js`, `ch11.js`. Shared file: `src/cutscenes/index.js` (imports and entries for ch9, ch10, ch11). Data: the three chapter files got `anim` on each shot and lost the flat shots' `cam` moves. Dialogue unchanged.
- Facts from Stearns ch9 to 11: compass, decline of the land routes, Genoa, 1453, Vasco da Gama, Potosi and the mita, silver to China, Indian cotton, Luther 1517, the war and 1648, Newton, Diderot, coffeehouses.
- NOT from the book (general knowledge): the needle floating in a bowl, how the ships look, the Genoa lighthouse, the Constantinople walls, great church and cannon, red crosses on the sails, the flat mountain at the Cape, the Lisbon castle and flag, llamas and silver bars, blue and white jars, the buildings in India, Wittenberg and the West, soldiers' kit, the hall, the prism. All faces are invented.
- Merge after `smoke` and `scenery`.
## Painted cutscenes, chapters 12 and 13 (branch `cutscenes-12-13`, 2026-12-17)
Done: all eight shots. Ch12: `sack`, `will`, `peoples`, `close`. Ch13: `coast`, `kongo`, `memory`, `close`. Nothing half done.
- Files: `src/cutscenes/ch12*.js`, `ch13*.js`. Shared files touched: `src/cutscenes/index.js` (registers ch12, ch13) and an `anim` field on each shot in the two chapter JSON files. Dialogue unchanged. Shared painters and smoke unchanged.
- Checked: each shot in pictures, then all eight played in the real game with no errors. D has not approved them yet, except asking that heroes not stand on the bed in `will` (fixed). Not tried on a Chromebook.
- `tools/build_ch12_world.py` and `build_ch13_world.py` write the chapter JSON without `anim`. If either is run again, put the fields back.
- Not from the textbook: the look of Cuzco (stonework detail, thatch, Andes), Spanish helmets and dress, llamas, the dice, the church and palaces; El Mina's shape, caravels, palms; the Kongo hall, raffia patterns, royal cap and cape; Equiano's face and coat; the Palmares palisade; baobab, lamps and the stool's shape.
## Painted cutscenes, chapters 14 and 15 (branch `cutscenes-14-15`, 2026-12-17)
Done: all eight shots. ch14 `city`, `plain`, `hall`, `rift`. ch15 `camp`, `panipat`, `garden`, `rift`.
- New files: `src/cutscenes/ch14.js`, `ch15.js`, `eastkit.js` (portraits, horse, war elephant, onion dome, rift night). Shared file changed: `src/cutscenes/index.js` (two imports, two entries). `anim` added to the shots in the two chapter data files, dialogue unchanged. No shared painter edited.
- Checked: pictures of every shot, and all eight played in the game with no errors. D has not approved them. Not tried on a Chromebook.
- From the textbook: Ivan III as tsar and "third Rome", Italian builders in the Kremlin, Cossacks and runaway peasants, Catherine, serfs bought and sold, Alaska; Panipat April 1526, cannon against over a thousand elephants, Mughal gardens, Taj Mahal built by Shah Jahan for Mumtaz Mahal.
- Not from the textbook (general knowledge): every costume, face, crown and flag; the look of the Kremlin walls and domes; log houses and the Cossack stockade; the palace in the last ch14 shot; the carts between the guns at Panipat (the book says Babur copied Turkish massing of guns, at a later battle); the Delhi skyline and tapering tower; the elephants' howdahs.

## Unit islands (Dec 17, branch `island-portals`, not on the list above)
Done and pushed: Unit 8's gates moved off the road, new islands for chapters 25 to 27 and 28 to 30. Waiting for D to look and Code-1 to merge.

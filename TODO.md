# Time Rift to-do list

Last updated 2026-12-14. A new chat can start from this file: "Read TODO.md in the all-chapters worktree and do the next item."


## Early worlds, chapters 1 to 15 (branch `early-worlds`, started 2026-12-23)

Ranking of all 81 areas: `docs/early-worlds-ranking.md`. Pictures: `tools/shots/survey.mjs` and `spots.mjs`. Reach check: `tools/shots/reach.mjs`.

- [x] Harder quiz questions: written, merged and tested on branch `harder-questions` (4 close answers, longer timers)
- [ ] Harder quiz questions: put `harder-questions` into `all-chapters` once the `sfx` branch is finished (D said yes, Dec 24)
- [x] Every area photographed and ranked
- [x] Fire and lamp light: soft light in `src/core/light.js`, used by ch1, 4, 5, 6, 8, 10, 11 and 14. The shared `glow` picture is unchanged
- [x] Sample area: ch9 coast of Portugal (`src/chapters/ch9/shore.js`, ground helpers in `src/core/land.js`)
- [x] D said yes to the style (Dec 23)
- [x] Chapter 9, all six areas (`src/chapters/ch9/worlds.js`)
- [x] Chapter 8, all six areas (`src/chapters/ch8/worlds.js`)
- [x] Chapter 14, all five areas (`src/chapters/ch14/worlds.js`)
- [x] Real height in chapters 14, 8 and 9 (D, Dec 23: "mostly like a flat map with items on top of it"): raised ground with walls, cliffs and stairs, dark things close to the camera, haze far away
- Every later area gets this from the start: `rise` (see `src/core/height.js`), `front` and `haze`. Then run `reach.mjs`, because raised ground closes tiles
- [x] Chapter 11, all six areas (`src/chapters/ch11/worlds.js`), with height from the start and 13 new signs
- [x] Chapter 13, all five areas (`src/chapters/ch13/worlds.js`), with height from the start and 12 new signs
- [x] Chapter 12, all five areas (`src/chapters/ch12/worlds.js`), with height from the start and 12 new signs. All 21 buildings redrawn too (`src/chapters/ch12/buildings.js`, painter in `src/core/facade.js`)
- Every chapter from here on gets its buildings redrawn as well (D, Dec 24)
- [x] Buildings redrawn in the chapters done before that: 13, 11, 14, 8, 9 (215 pictures, `src/chapters/chN/buildings.js`)
- [x] Chapter 10, all five areas with height, 28 new buildings and ships, and 12 new signs (`src/chapters/ch10/worlds.js`)
- [x] Chapter 7, all four areas with height, 37 new buildings and ships, and 18 new signs (`src/chapters/ch7/worlds.js`)
- [x] Chapter 6: worlds and buildings of London, Godric's England, Constantinople, Russia and Amiens redone, 21 new history signs (pictures sent to D)
- [x] Chapter 3: worlds and buildings of the steppe, Khwarazm, Karakorum, Russia and the Silk Road redone, 18 new history signs, and the flood, the thaw and the broken gates follow the story (`src/chapters/ch3/worlds.js`, pictures sent to D)
- [x] Chapter 4: worlds and buildings of Dadu, the fields, the countryside, the bushi fort and the Red River redone, 18 new history signs, and the Ming founding and the burnt paddies change the land (`src/chapters/ch4/worlds.js`, pictures sent to D)
- [x] Chapter 1: worlds and buildings of the rock shelter, Lascaux, the first village and the city between the rivers redone, 15 new history signs, and the planted field and full granary show it (`src/chapters/ch1/worlds.js`, pictures sent to D)
- [x] Chapter 15: worlds and buildings of Panipat, Constantinople, Isfahan and Mughal India redone, with new history signs (`src/chapters/ch15/worlds.js`)
- [x] Chapter 5: worlds and buildings of Mocha, Baghdad, the farmland, the scholars' quarter, Delhi and the islands redone, plus its four rooms, 28 new history signs (`src/chapters/ch5/worlds.js`, pictures sent to D)
- [x] Chapter 2: Zenj, Hangzhou, Baghdad, Sind, Constantinople and Mali repainted with height, 35 new buildings, people at work and 28 new history signs. All fifteen chapters are painted
- [x] Merged `early-worlds` into `all-chapters` on GitHub (D said yes, Dec 24)
- [ ] Try the new areas on a real Chromebook
- How to add an area: describe it in the chapter's `worlds.js`. `src/core/worldkit.js` lists what a description may hold, `terrain.js` has the ground, `town.js` and `props.js` have the pictures and people

## Echoes, the calm remake of the wisps (branch `echoes`, from `harder-questions`)

- [x] Echo test in chapter 17: one each in Paris, London and the station, tested with test mode on and off (`src/core/echoes.js`, test: `tools/shots/echoes.mjs`)
- [x] The Paris baker is one person from start to finish: faint figure, speaks first, asks, remembers (D: a light that turns into a baker "does not add up")
- [x] The London marcher and the station soldier work the same way as the baker (D said yes, Dec 25)
- [x] D said to make them for the rest of the chapters
- [x] Echoes in chapters 16 and 18 to 30: three people in each, all their lines in `data/echoes/<chapter>.json` (check: `python tools/check_echoes.py`, pictures: `tools/shots/echo_look.mjs`)
- [ ] D plays a few of the new ones and says what feels off
- [x] Echoes in chapters 1 to 15 (three people in each), and the old wisps taken out of 1, 2, 4 to 9 and 11. In chapter 3 the `w` marks are raiders, so they stay
- [x] Every echo question remade from the textbook only, each with its page number (check: `python tools/check_echoes.py --book Textbook.pdf`)
- [x] Chapter 3 quiz line corrected: Batu came back in the winter of 1240 (p. 93)
- [x] Older quiz lines in chapters 1 to 30 checked against the textbook: terms, dates, match-ups, causes and the learning mini-games. Two did not match and are fixed: the chapter 3 line above and "Irrigation" in chapter 1 (p. 3, 16)
- [x] Signs, speech and boss lines in chapters 1 to 30 checked against the textbook. Made-up details in chapters 1, 4, 5, 7, 8, 10, 14, 26, 28, 29 and 30 are out. The chapter 1 and 5 water puzzles still show canals: the book only says irrigation
- When a chapter is repainted: run `node tools/shots/echoes.mjs CHAPTER off AREA` once, it fails if an echo can no longer be reached on foot. Move it with "at" in the json
- When `echoes` meets `sfx`: both use E (echo and dash). The echo is built to take E first, so check that once after the merge

## D's play-test, chapters 16 and 17 (2026-12-17, build 9ef10a2)

Branch in brackets. Tick only when fixed and seen in a picture.

### [fix-sound]
- [x] 10 Moving between eras (Japan to Beijing) needs a whoosh, all chapters
- [x] 13 Boss win has no sound or music (ch16 arena)
- [x] 14 Rift close sound after the boss is terrible
- [x] 15 Victory screen has no music
- [x] 18 Music too loud in most chapters, loud even at the lowest Chromebook volume

### [fix-ch16-art]
- [x] 2 Ride the Monsoon minigame looks basic and low effort (Calicut)
- [x] 4 Malacca water looks basic. Better water in all chapters
- [x] 5 Vasco da Gama's sprite is much smaller than everyone else
- [x] 7 Chief examiner sprite does not match the portrait
- [x] 8 Beijing flags cast no shadows, the whole map looks low effort
- [x] 9 Nagasaki ship minigame has low effort graphics

### [fix-ch17]
- [x] 16 Cutscene ch17/oldOrder: hat does not cover the forehead (D thought this was fixed)
- [x] 17 Cutscene ch17/steam is the wrong, older version. D says it was revamped. Only 2 commits ever touched it, so the newer version is the never-committed edits in docs/notes/ch17-old-folder.patch, now applied by hand
- [x] 19 March on the Bastille is way too hard
- [ ] 20 Robespierre looks angry while praising you. Console: Cannot read properties of null (reading 'cut'). Face fixed (praise line is now happy), but the console error did not show up in a headless run, so not ticked
- [x] 21 Mill minigames need sound effects and their own music
- [x] 22 "Shift over" text is hard to see
- [x] 25 Shift managing game: cannot play and read the history text at the bottom at once
- [x] 26 Berlin: entrance marker overlaps a steel pipe (bottom right)

### [fix-engine]
- [x] 0 First load is very slow, add a loading screen
- [x] 1 East African trader's indoor portrait spills off and looks wrong (ch16)
- [x] 3 The info board after a minigame is just text on black, make it look good
- [x] 6 Finishing a collect quest in front of a building walks you into it
- [x] 11 Cannot open the Codex from the journal
- [x] 12 Boss fight: the boat ignores WASD for the first 5 seconds or so (ch16)
- [x] 23 Enter should do the action in every minigame where it fits
- [x] 24 Coal miner's indoor dialogue popup looks off (ch17)

## Rules
- Work on `all-chapters` only, in `.claude/worktrees/all-chapters` (the main folder belongs to Claude Duet).
- Never push to main or deploy without asking. Ask before each push.
- History content only from the Stearns textbook, in our own words.
- Art needs depth: shading, shadows, layers. Nothing flat.
- Keep messages short. No em dashes or semicolons.

## Chapters 16 to 30
- [ ] 16 robot playtest done 2026-12-14 (start to boss, 3 bugs fixed). Still needs a person to play it
- [x] 16: you can enter the boss rift without playing the two Japan games (15 shards needed, 17 reachable first). Owner decided 2026-12-14: leave it, the Japan games are a bonus
- [ ] 19 rebuilt in its own style, needs playtest (map layouts changed)
- [x] 18 robot playtest done 2026-12-14 (start to finish). Needs a person
- [ ] 17 robot playtest done 2026-12-14 (start to finish). Needs a person
- [ ] 20 rebuilt in its own style, needs playtest
- [ ] 21 rebuilt in its own style, needs playtest (map layouts changed)
- [ ] 22 merged locally with its own look, needs playtest
- [ ] 23 to 30 not started (at most 2 builders at once, on Sonnet)
- [ ] Redo 16 and 18 to 21 to docs/chapter-style.md (own world, depth, new games)
- [ ] Full walk-through of the merged game

## New requests
- [ ] Listen through all boss and exploration music on loop, to catch obvious seams and hear whether any track gets annoying (D, 2026-12-23). Needs a person: the loop tests so far were muted. Loop points are in `src/core/loopends.js`, on branch `music-2`
- [ ] Movement speed: make walking faster in every chapter, and maybe add a dash (D, 2026-12-23). Normal speed is `SPEED = 78` in `src/scenes/WorldScene.js`. Chapter 3 has its own foot and horse speeds. Check co-op, carrying, chases and timed quests after the change
- [ ] Teleport between the eras of a chapter, in every chapter, so nobody has to walk back to an exit (D, 2026-12-23). Still to decide with D: only eras already visited, or all of them, and how to open it (map, journal or a key)
- [x] Echoes look like ghosts (src/core/ghost.js, any character named "Echo ..."): the four in chapter 11. Owner to look
- [ ] Dialogue portraits: large version of the speaker above the text box, with emotions that match the line. DONE for every chapter (1 to 22 and feudal Japan, 2026-12-15, src/portraits/cast, faces-check ALL CLEAR). Owner has seen sample sheets of ch3 and ch11 only. Still to check: faces in the running game, indoor conversations (commit f8d7de5 not seen working), shared faces (two Clerks in ch2, Old Soldier in ch20, Serf Woman ch14, Palace Dancer ch15)
- [x] Buildings no longer hide the hero: a faint copy shows through them, and doorways draw the hero on top. Owner to look
- [x] Most buildings can be entered (515 rooms, chapters 1 and 3 to 22, src/core/doors.js, data/interiors). Owner to look, and the room text needs a history read-through
- [x] Rift Island has a gate for every chapter: a portal walk south of the square, numbered in book order (chapter 15 keeps its blue gate). Owner to look
- [x] Rift Island is a 9-unit hub with islands for Units 1 and 2 (src/core/islands.js). Replaced the portal walk. Owner to look
- [x] Islands for Units 3 to 8, one file each in src/core/islands/. Unit 9 stays locked. Owner to look
- [x] Sound effects for every transition: portal, time rift, boss fight start, door (src/core/transitions.js). Owner liked them
- [ ] Boss fights: redo so they are not Undertale style, unique mechanics, several phases per boss (agree on a design first). Owner's ideas for 16 to 30 are in docs/boss-fights.md
- [ ] Chapter 16 action boss (src/chapters/ch16/admiral.js, design in docs/spice-sovereign-design.md): all three phases built and liked by the owner. PARKED, the owner will come back to boss fights later. Solo only, Calicut moments not built.
- [ ] Multiplayer: explore together merged in from open-world-mp and shared time shards added (2026-12-14). Emotes added (keys 5 to 0). Tested 2026-12-14 with four players on slowed-down browsers against a pretend server. The host now passes to the next player when they quit. Quest progress is shared (the host's). Still to do: owner tries it on the real server, Teamwork missions: chapter 17 Factory Line built (walk and carry, src/chapters/ch17/line.js), tested with a robot solo and with four players, owner to play it. Other chapters get their own kind, agree the design first

## Bugs and looks (2026-12-14)
- [x] Improve worldbuilding in the weak exploration worlds, mainly the earlier chapters (D, 2026-12-17)
  - [x] Lights are too bright and shine weirdly: the fire glow washes out people and floor (D's screenshot)
- [x] Mongol horse ride (chapter 3): redrawn lean, with views for all directions (src/chapters/ch3/horse.js). Owner to look
- [x] Overlapping text: goal arrow over control hints, long goals, banners, journal, long chapter names (2026-12-14). Not all seen on screen
- [ ] Journal lists only 7 quests, some chapters have many more
- [x] Red hit messages: shorter, held long enough to read, all chapters (core/ui.js floatText, 2026-12-14). Owner to look

## Knowledge Arena (under Rift Island)
- [x] Questions and answer checker, rules for both games, Deep Archive playable on one computer (src/arena/, data/arena/, tools/test_rules.mjs). Owner to play
- [ ] Step 4: Deep Archive over multiplayer. Needs new database rules, ask first
- [ ] Step 5 Pass the Artifact screens, step 6 underground hall art and sound, step 7 Chromebooks and real server

## From the chapter 16 playtest (2026-12-14)
- [x] Test mode (temporary): TEST button on screen (local copy only). Gold outline on the right answer, any pick counts, SKIP on minigames, WIN in solo boss fights. Sailing (ch2) and the ch4 field battle have no skip. Remove before release (core/testmode.js)
- [x] Calicut 1498: rain only covers the top left part of the screen and looks like a strange overlay. Fixed 2026-12-14, commit 9eb9fd2 (ch16/scenery.js). Looked at on screen. Owner to look
- [x] Spice Monopoly art looks very dated. Redo it with depth and detail, and check every minigame so none look like that. Spice Monopoly repainted (ch16/monoart.js), commit 9eb9fd2. Owner to look. Most other minigames were only checked on their opening screen
- [x] Minigame text looks squished sideways. Fixed 2026-12-14, commit 9eb9fd2 (core/pixel.js and card sizes). Not checked on a Chromebook
- [x] Minigame boxes cover parts of the text. Check every minigame for overlap. Fixed in many minigames, commit 9eb9fd2. Most were only checked on their opening screen
- [x] One-trip carrying done in all chapters (one pickup, one hand-in, no slowdown). Browser tested on the chapter 16 crates only
- [ ] Still a walk to each object: ch1 baskets, ch5 berries and arrows, ch6 tiles, ch7 books and birds, ch10 ore, ch11 primers and lost things, ch12 gold
- [ ] Ch4 and ch6 to 10 builders are out of step with their JSON, do not rerun them before fixing that

## Cutscenes
- [ ] Animated painted cutscenes for EVERY chapter, nothing plain (owner 2026-12-15). Guide: docs/cutscene-guide.md. Done: ch16 to 22, ch2 `city` (model shot, people in ch2city.js). Wave 1 running: ch1+ch2 redo (no figure()), ch3+ch4 new. Next waves: ch5 to 15, feudal-japan, then 23 to 30 as they are made
- [ ] PAUSED by owner 2026-12-15, keep drawn cutscenes: AI video cutscenes (idea 2026-12-15): generate clips (HappyWan or Pavo), then `python tools/pixelclip.py tools/clips/<clip>.mp4 <name>` makes a pixel sheet in assets/clips/<name> (tested on a fake clip only). Play check: tools/clip.html?name=<name>. Still to do: a game scene that plays a clip, and a real clip from the owner (mill picture + prompt sent 2026-12-15)
- [ ] Cutscenes redone as our own pixel animation for chapters 16 to 22 (src/cutscenes/, kit in src/core/anime.js, check with tools/cine.html). Owner liked them. 16 and 19 to 22 play through inside the game with no errors (2026-12-14). Still to check: chapters outside 16 to 22

## Questions to answer
- [x] PixelLab people: 15 made and in the game 2026-12-14 (assets/people/npcs.png). More: unzip a PixelLab download and run `python tools/import_npcs.py <that folder>`. Trial used up, account page says 5 slower generations a day after that (2 per character)
- [ ] After all 30 chapters: how many characters are in the game, and how many PixelLab credits to make a sprite for each

## Chores
- [ ] Download all ElevenMusic tracks, 5 per day (version A). Saved so far: Ch1, Ch2, Ch5 cutscenes, Ch2 Sailing, plus Bazaar Stroll, Bazaar Breeze, Sands of Home, Boss Blitzfire, Ch1 Shelter and Cave, Village and City, Boss, Ch2 Port Towns, Ch2 Boss (all in the game). Next: Ch3 Cutscene, Steppe and Silk Road, Khwarazm City, Rus in Winter, Boss
- [ ] Chapters 16 to 24 tracks made 2026-12-14 (27 tracks, 3 each). Download them (5 per day) and wire into src/core/soundtrack.js. Chapters 25 to 30 still need generating (daily limit reached)
  - 2026-12-16: downloaded and in the game (branch `music`): TR Ch16 Cutscene A, Ch16 Ports A, Ch16 Boss A, Ch17 Cutscene A, Ch17 Cities B. Next, in chapter order: TR Ch17 Boss, then Ch18. D picks A or B before each download. Ch30 World Cities and Ch30 Boss were generated (not downloaded). Ch25 to 29 still need generating
- [ ] Restore the Chrome saves on localhost:8080 from the `__backup` key
- [ ] Decide whether to keep tools/explore.js, harness.html, shot.html

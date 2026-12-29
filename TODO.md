# Time Rift to-do list

D reads this list on a live page (`C:\Users\mikic\TimeRiftTodo\Open to-do list.cmd`).

**How to write an item**
- Start with one short sentence D can understand without knowing the code. Say what is left, not what was done.
- Put file names, branches and commits on an indented line under it that starts with `Details:`. The page hides those.
- When something is finished, tick it and move it to Finished. Do not leave old notes in the open part.
- Leave the `was:` and `live:` comments alone. They match an item to older wording in other branches.

## For D to do
- [ ] Play chapters 16 to 30 and say what feels off
  - All of them are built. You have sent notes on 16 and 17, and those are fixed except where listed here.
  - Details: robot runs passed for 16, 17, 18 and 23 to 30. Maps changed in 19 and 21. This covers the old "needs playtest" lines and the full walk-through.
- [ ] Try multiplayer with a real friend
  - Exploring together, jumping between eras, the chapter 17 factory game, dashing and rides, and both arena games on two computers.
  - Details: so far tested only with robots, a pretend server or two tabs. The host's quest progress is the shared one. Emotes are keys 5 to 0.
- [ ] Play on a Chromebook and check that it runs smoothly
  - Mainly the dash, the rides, the repainted early chapters and the cutscenes. Needs a new test link first.
  <!-- was: Try the new areas on a real Chromebook -->
  <!-- was: Try the dash and rides on a Chromebook after the next play-test upload -->
- [x] Publish the Firebase rules so players can see each other in the tavern
  - Details: `firebase-rules.json`, tavern section.
- [ ] Listen to all the boss and walking music on loop
  - Note any song with an obvious jump when it restarts, or that gets annoying.
  - Details: loop points are in `src/core/loopends.js` on `music-2`. Merge that branch first.
  <!-- was: Listen through all boss and exploration music on loop, to catch obvious seams -->
- [ ] Look at the talking faces while you play
  - Check that the right face shows, that the mood fits the line, and that faces inside buildings look right.
  - Details: cast files in `src/portraits/cast`. Known shared faces: two Clerks in ch2, Old Soldier ch20, Serf Woman ch14, Palace Dancer ch15.

## Being worked on now
- [x] Make 6 new heroes for the Deep Archive
  - All six are in the Deep Archive with the four skin colors (2026-12-28).
  <!-- was: More heroes: SpriteLabs makes them. Then rides, seated poses -->
- [x] Finish the Break the Boss fights for all 30 chapters
  - All 30 are built and in the joined game since Dec 29. D has not play-tested the newest ones yet. These replace the 15 older boss fights for chapters 16 to 30.
  - Details: branch `break-the-boss` (4abaf0e), merged into `all-together`. The older fights are on `arena-coop`. Test each one solo and in multiplayer.
- [x] Make the worlds of chapters 1 to 15 look better
  - All 15 are repainted (2026-12-25).
  - Details: branch `early-worlds`, already inside `merge-questions`. Reaches the main game when `merge-questions` is merged.
  <!-- live: Next, one chapter at a time -->
  <!-- live: Chapters whose worlds still need to be redone -->
- [ ] Rebuild the old minigames, one at a time
  - You test each one before the next. Chapter 1's Two Camps is the first and the model for the rest.
  - Details: branch `minigames`.
- [ ] Finish the music for chapters 25 to 30
  - Chapter 24 is done. So are 25 walking, 30 walking and the 30 boss.
  - You pick version A or B for each song. The free plan allows 5 downloads a day.
  - Details: branch `music-2`, `src/core/soundtrack.js`. Early chapters also have songs left to download, but 16 to 30 come first.
  <!-- was: Finish the music for chapters 24 to 30 -->
  <!-- was: Download and wire the rest of chapters 25 to 30 -->
- [x] Add real sounds to the Knowledge Arena hall (done 2026-12-24 on branch arena-net)
  - Details: branch `arena-art`, `src/arena/hallsfx.js`. D said yes to ElevenMusic sounds on Dec 23.
  <!-- was: Hall sounds are made in code for now -->

## Finished work to add to the game
- [x] Put all the finished work together into one game
  - Done on Dec 28 as a test copy. It is not on the live site. Work that other chats have not saved yet still has to be added later.
  - Details: branch `all-together`, not pushed. Holds `merge-tavern`, `origin/all-chapters`, `front-page`, `echoes`, `music-2`, `minigames` and `break-the-boss` (all 30 chapters).
- [x] Add the new music for chapters 17 to 24
  - Details: branch `music-2`.
- [x] Add the repainted cutscenes for chapters 29 and 30
  - They were finished on Dec 16 but never made it into the game.
  - Details: `cutscenes-29` @ 17e3edb and `later-fixes` @ 47a6465. Both merge without conflicts.
- [x] Add the harder quiz questions
  <!-- was: Harder quiz questions: put `harder-questions` into -->
  - Four close answer choices and longer timers, in every chapter. D said yes.
  - Details: branch `harder-questions`. It also brought in the repainted chapters 1 to 15 (`early-worlds`).
- [ ] Try the courtroom minigame, then decide if it goes in
  - One case is built: the Valladolid debate of 1550.
  - Details: branch `courtroom`, dev page `tools/court`. Not browser-tested.

## Still to build
- [ ] Give the new heroes riding and sitting poses, cutscene close-ups, a joining cutscene and boss fight roles
  - Starts after the six heroes are in the game.
- [x] Remove the PixelLab sprites, except the heroes and the Dig Buddies
  - Found so far: 15 people in chapters 16 to 22 (such as Gandhi, Bismarck and Robespierre), the Codex's Lantern Keeper and probably Suleyman.
  - Each one needs a sprite drawn in the game's own style in its place, so nobody goes missing.
  - Details: `assets/people/npcs.png` and `npcs.json` (loaded in `BootScene.js`, made by `tools/import_npcs.py`), `keeper.png`, `suleyman.png`, `suleyman_u.png`. Keep every hero file and `buddies.png`. Check whether each key already has painted art underneath, since the PixelLab picture wins over it today.
- [ ] Make the whole game run faster on Chromebooks
  - Measure every chapter, minigame, boss and cutscene, then fix the slowest first. Nothing should look different.
  - Already sped up: the cart race and the era jump. So are the maps in chapters 16 to 21, including the mill town. The rest has not been measured.
  - Details: usual causes so far are repainting a whole map at once and drawing hundreds of thin strips every frame. Bake still things into one picture. Target is a 4GB Chromebook.
- [x] Write about 40 more questions for the Knowledge Arena (done 2026-12-24: 181 questions on branch arena-net)
  - It has 21, so they repeat quickly.
  - Details: `data/arena/prompts.json`.
- [x] Listen again to the changed sounds
  <!-- was: SFX: D listens again to the changed ones -->
- [x] Make the remaining sound effects on ElevenMusic, about 25 a day
  - Details: names, lengths and prompts in `tools/sfx_next.json` on branch `sfx`.
  <!-- was: SFX: make the rest on ElevenMusic, 25 a day -->
  <!-- was: SFX for everything in the game -->
- [x] Fix the cutscene sounds that play too early, and add the remade rift sound
  <!-- was: SFX: commit the sounds made since Dec 26 -->
- [ ] Try a few of the new echoes and say what feels off
  <!-- was: D plays a few of the new ones and says what feels off -->
- [ ] When class starts in January, tell the front page chat the first day, so the daily dive can move up to chapter 16 a few days later
  - Details: raise `CURRENT_CHAPTER` in `src/front.js` to 16.
  <!-- was: When class starts in January -->
- [x] After a dive, link an answer to its chapter in the adventure, once D likes the front page
  <!-- was: After a dive, link an answer to its chapter -->
- [ ] Make separate music for the minigames
  <!-- was: Separate music for the minigames -->
- [ ] Listen to the new gallop sound on the review page
  <!-- was: SFX: D listens to the new gallop -->
- [x] Add the chapter 17 echo sounds to the game
  <!-- was: SFX: chapter 17 echoes -->
- [ ] Sounds for the minigames and the Knowledge Arena
  <!-- was: SFX for the minigames and the Knowledge Arena -->
- [ ] Hear multiplayer join and leave, the Codex, and getting on and off rides in the running game
  <!-- was: SFX: hear multiplayer join/leave, the Codex -->
- [ ] Make teamwork missions for chapters 16 and 18 to 22
  - Chapter 17 has its factory game. Each chapter gets its own kind, and D agrees to the idea first.
- [x] Make some quests go inside buildings (chapters 1 to 30, merged from `indoor-quests`)
  - One or two per chapter, where going in gives you something you cannot get outside: search a room, hear two sides, see a home before and after, sneak something past an inspector, or start a minigame.
  - First step: one quest in chapter 16. If D likes it, do the rest of 16 to 30, then the earlier chapters.
  - The quest has to teach what it needs. D has not read chapters 16 to 30, so no step may count on knowing the history already.
  - Details: 723 rooms in `data/interiors`, none can hold quest steps yet. `src/scenes/InteriorScene.js` runs over a paused chapter, so rooms need quest items, story changes and a goal arrow to the right door. Co-op progress must count from different rooms.

## Before release
- [ ] Remove the TEST and RIDES buttons
  - Details: `src/core/testmode.js`, `src/core/ridetest.js` and their hooks in `main.js` and `launch.js`.
- [ ] Play the whole game once from start to finish
- [ ] Put it on the live site, after D says yes

## Small or paused
- [ ] Bring back your old saved games in Chrome
  - Details: localhost:8080, `__backup` key.
- [x] Fix the scripts that build chapters 4 and 6 to 10
  - Done 2026-12-24, merge `b810878`. The notes below are from before the fix.
  - Players never see this.
  - Details: they do not match the chapter JSON, so do not rerun them. A fix is in `11e4534` on the old local `all-chapters`, but it was made with the rejected one-trip chores.
- [ ] Decide whether to keep three old test tools
  - Details: `tools/explore.js`, `harness.html`, `shot.html`.
- [ ] Paused: AI video cutscenes
  - You chose to keep the drawn ones.
  - Details: `tools/pixelclip.py` turns a clip into a pixel sheet, `tools/clip.html?name=<name>` plays it.

## Rules
- Never push to main or deploy without asking. Ask before each push.
- History content only from the Stearns textbook, in our own words.
- Art needs depth: shading, shadows, layers. Nothing flat.
- Keep messages short. No em dashes or semicolons.
- Quest chores stay as separate pickups. D rejected the one-trip version.

## Finished
- [x] Saved the newest version of the game to GitHub (2026-12-24)
  - Details: branch `merge-tavern` at `7a1a907`. The live site and `main` were not changed.
- [x] Chapters 23 to 30 are built
- [x] Chapters 16 and 18 to 22 rebuilt in their own style
- [x] Painted cutscenes for all 30 chapters
- [x] Robespierre's angry face and the "cut" error
  <!-- was: 20 Robespierre looks angry while praising you. -->
- [x] Teleport between the eras of a chapter you have visited, from any Rift Anchor
  - Details: `src/core/travel/eras.js`, merge `7f55ebb`. Tested with 2 and 4 pretend players (`tools/test_rooms.mjs`). Not in chapter 2, which has the ship.
  <!-- was: Teleport between the eras of a chapter, in every chapter, so nobody has to walk back to an exit -->
- [x] Faster movement: dash, faster roads and rides
  <!-- was: Movement speed: make walking faster in every chapter, and maybe add a dash (D, 2026-12-23) -->
- [x] The journal shows every quest, not only 7
- [x] Rift Anchors, Unit 9 islands, The Descent and Pass the Artifact
- [x] 10 Moving between eras (Japan to Beijing) needs a whoosh, all chapters
- [x] 13 Boss win has no sound or music (ch16 arena)
- [x] 14 Rift close sound after the boss is terrible
- [x] 15 Victory screen has no music
- [x] 18 Music too loud in most chapters, loud even at the lowest Chromebook volume
- [x] 2 Ride the Monsoon minigame looks basic and low effort (Calicut)
- [x] 4 Malacca water looks basic. Better water in all chapters
- [x] 5 Vasco da Gama's sprite is much smaller than everyone else
- [x] 7 Chief examiner sprite does not match the portrait
- [x] 8 Beijing flags cast no shadows, the whole map looks low effort
- [x] 9 Nagasaki ship minigame has low effort graphics
- [x] 16 Cutscene ch17/oldOrder: hat does not cover the forehead (D thought this was fixed)
- [x] 17 Cutscene ch17/steam is the wrong, older version. D says it was revamped. Only 2 commits ever touched it, so the newer version is the never-committed edits in docs/notes/ch17-old-folder.patch, now applied by hand
- [x] 19 March on the Bastille is way too hard
- [x] 21 Mill minigames need sound effects and their own music
- [x] 22 "Shift over" text is hard to see
- [x] 25 Shift managing game: cannot play and read the history text at the bottom at once
- [x] 26 Berlin: entrance marker overlaps a steel pipe (bottom right)
- [x] 0 First load is very slow, add a loading screen
- [x] 1 East African trader's indoor portrait spills off and looks wrong (ch16)
- [x] 3 The info board after a minigame is just text on black, make it look good
- [x] 6 Finishing a collect quest in front of a building walks you into it
- [x] 11 Cannot open the Codex from the journal
- [x] 12 Boss fight: the boat ignores WASD for the first 5 seconds or so (ch16)
- [x] 23 Enter should do the action in every minigame where it fits
- [x] 24 Coal miner's indoor dialogue popup looks off (ch17)
- [x] 16: you can enter the boss rift without playing the two Japan games (15 shards needed, 17 reachable first). Owner decided 2026-12-14: leave it, the Japan games are a bonus
- [x] 18 robot playtest done 2026-12-14 (start to finish). Needs a person
- [x] Echoes look like ghosts (src/core/ghost.js, any character named "Echo ..."): the four in chapter 11. Owner to look
- [x] Buildings no longer hide the hero: a faint copy shows through them, and doorways draw the hero on top. Owner to look
- [x] Most buildings can be entered (515 rooms, chapters 1 and 3 to 22, src/core/doors.js, data/interiors). Owner to look, and the room text needs a history read-through
- [x] Rift Island has a gate for every chapter: a portal walk south of the square, numbered in book order (chapter 15 keeps its blue gate). Owner to look
- [x] Rift Island is a 9-unit hub with islands for Units 1 and 2 (src/core/islands.js). Replaced the portal walk. Owner to look
- [x] Islands for Units 3 to 8, one file each in src/core/islands/. Unit 9 stays locked. Owner to look
- [x] Sound effects for every transition: portal, time rift, boss fight start, door (src/core/transitions.js). Owner liked them
- [x] Mongol horse ride (chapter 3): redrawn lean, with views for all directions (src/chapters/ch3/horse.js). Owner to look
- [x] Overlapping text: goal arrow over control hints, long goals, banners, journal, long chapter names (2026-12-14). Not all seen on screen
- [x] Red hit messages: shorter, held long enough to read, all chapters (core/ui.js floatText, 2026-12-14). Owner to look
- [x] Questions and answer checker, rules for both games, Deep Archive playable on one computer (src/arena/, data/arena/, tools/test_rules.mjs). Owner to play
- [x] Test mode (temporary): TEST button on screen (local copy only). Gold outline on the right answer, any pick counts, SKIP on minigames, WIN in solo boss fights. Sailing (ch2) and the ch4 field battle have no skip. Remove before release (core/testmode.js)
- [x] Calicut 1498: rain only covers the top left part of the screen and looks like a strange overlay. Fixed 2026-12-14, commit 9eb9fd2 (ch16/scenery.js). Looked at on screen. Owner to look
- [x] Spice Monopoly art looks very dated. Redo it with depth and detail, and check every minigame so none look like that. Spice Monopoly repainted (ch16/monoart.js), commit 9eb9fd2. Owner to look. Most other minigames were only checked on their opening screen
- [x] Minigame text looks squished sideways. Fixed 2026-12-14, commit 9eb9fd2 (core/pixel.js and card sizes). Not checked on a Chromebook
- [x] Minigame boxes cover parts of the text. Check every minigame for overlap. Fixed in many minigames, commit 9eb9fd2. Most were only checked on their opening screen
- [x] One-trip carrying done in all chapters (one pickup, one hand-in, no slowdown). Browser tested on the chapter 16 crates only
- [x] PixelLab people: 15 made and in the game 2026-12-14 (assets/people/npcs.png). More: unzip a PixelLab download and run `python tools/import_npcs.py <that folder>`. Trial used up, account page says 5 slower generations a day after that (2 per character)

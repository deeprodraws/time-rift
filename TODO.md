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
  - They are hidden on the v0 site, but adding ?test=1 to the address still turns them on.
  - Details: `src/core/testmode.js`, `src/core/ridetest.js` and their hooks in `main.js` and `launch.js`.
- [ ] Play the whole game once from start to finish
- [x] Put it on the live site, after D says yes
  - Done Dec 29: version 0 is at https://playtimerift.web.app
  - Details: branch `v0`, pushed. Update with `npx firebase-tools deploy --only hosting` from that worktree, then `tools/check_site.py`, `tools/check_all.mjs` and `tools/test_live.mjs`.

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
- [ ] After all 30 chapters: how many characters are in the game, and how many PixelLab credits to make a sprite for each

## Chores
- [ ] Download all ElevenMusic tracks, 5 per day (version A). Saved so far: Ch1, Ch2, Ch5 cutscenes, Ch2 Sailing, plus Bazaar Stroll, Bazaar Breeze, Sands of Home, Boss Blitzfire, Ch1 Shelter and Cave, Village and City, Boss, Ch2 Port Towns, Ch2 Boss (all in the game). Next: Ch3 Cutscene, Steppe and Silk Road, Khwarazm City, Rus in Winter, Boss
- [ ] Chapters 16 to 24 tracks made 2026-12-14 (27 tracks, 3 each). Download them (5 per day) and wire into src/core/soundtrack.js. Chapters 25 to 30 still need generating (daily limit reached)
  - 2026-12-16: downloaded and in the game (branch `music`): TR Ch16 Cutscene A, Ch16 Ports A, Ch16 Boss A, Ch17 Cutscene A, Ch17 Cities B. Next, in chapter order: TR Ch17 Boss, then Ch18. D picks A or B before each download. Ch30 World Cities and Ch30 Boss were generated (not downloaded). Ch25 to 29 still need generating
- [ ] Restore the Chrome saves on localhost:8080 from the `__backup` key
- [ ] Decide whether to keep tools/explore.js, harness.html, shot.html

## Minigames, second round (added 2026-12-27)
- [x] Put Save the City into Chapter 26 in place of the map game (branch minigames)
- [x] Build The Long March, an action game for chapter 23 (branch minigames)
- [x] Put The Long March into Chapter 23
- [x] Make The Long March teach and test (forks with two answers)
- [x] Try the forks in The Long March
- [x] Build the Battle of Britain, an action game for chapter 24 (branch minigames)
- [x] Battle of Britain: two repaints tried, D liked neither, first version put back (branch minigames)
- [x] Put the first five music tracks into their minigames (branch minigames)
- [x] Battle of Britain: build the art from the London picture D approved (branch minigames)
- [x] Put the second five music tracks into their minigames (Space Race, Street Football, Paris Paperboy, Tehran 1943, Mural Masters)
- [ ] Listen to the ten minigame tracks and say if any should change
- [x] Try the Battle of Britain, then say if it goes into the chapter
- [x] Put the Battle of Britain into Chapter 24 in place of the blackout game (branch minigames)
- [x] Look at the steam train picture (chapter 17): D said no, not building it
- [ ] Try Find the Spy (chapter 18), then say if it goes into the chapter
- [x] Last Ship to Nagasaki, chapter 16: picture approved, ships and cannon made in Blender, game built and tested (branch minigames)
- [x] D tries Last Ship to Nagasaki ("its actually so fun!")
- [x] Put Last Ship to Nagasaki into chapter 16, with two story pages (branch minigames)
- [x] Last Ship to Nagasaki: ships easy to tell apart and match to the board (sail colors, names)
- [x] The Tallest Tower, chapter 23: skyscraper picture approved, game built and tested with robots (branch minigames)
- [x] D tries The Tallest Tower (chapter 23, New York 1929) and says if it stays ("Love it")
- [x] The Emperor's Rider, chapter 21: picture approved, game built and tested with robots (branch minigames)
- [x] D tries The Emperor's Rider (chapter 21, Japan 1868 to 1877) and says if it stays ("Love it")
- [x] Taxis of Paris, chapter 22: picture approved, game built and tested with robots (branch minigames)
- [x] D tries Taxis of Paris (chapter 22, Paris in September 1914) and says if it stays ("Love it")
- [x] The Shadow Speaker, chapter 24: picture approved, game built and tested with robots (branch minigames)
- [x] D tries The Shadow Speaker (chapter 24, Java 1942 to 1945) and says if it stays ("Love it")
- [x] Live from Space, chapter 25: picture approved, game built and tested with robots (branch minigames)
- [x] D tries Live from Space (chapter 25, satellites from 1957 to the 1990s) and says if it stays ("Love it")
- [x] The Emperor's Rider (21), Taxis of Paris (22), The Tallest Tower (23), The Shadow Speaker (24) and Live from Space (25) are in their chapters, tested losing and winning (branch minigames)
- [x] Lights in the Fog, chapter 21 (Tsushima Strait, 1905): picture painted (tools/stills/fog.png)
- [x] Lights in the Fog: picture approved, game built and tested with robots (branch minigames)
- [x] D tries Lights in the Fog (chapter 21, 1905) and says if it stays ("Love it")
- [x] Lights in the Fog is in chapter 21, in place of Two roads to industry
- [ ] Music for Lights in the Fog
- [x] The Map Cutters, chapter 22 (Paris, 1919): picture painted (tools/stills/mapcut.png)
- [x] The Map Cutters: D said yes to the picture, and it is built and tested
- [x] The Map Cutters: D loves it. It is in chapter 22 (the Arab officer in Cairo), tested there, music notes sent
- [ ] Music for The Map Cutters
- [x] Monsoon Rickshaw, chapter 25 (Kerala, around 2000), the last game for chapters 21 to 25: picture painted (tools/stills/rickshaw.png)
- [x] Monsoon Rickshaw: D said yes to the picture, and it is built and tested
- [x] Monsoon Rickshaw: D loves it. It is in chapter 25 (the rickshaw driver in Kerala), tested there, music notes sent
- [ ] Music for Monsoon Rickshaw
- [x] The Map Cutters: fixed green boxes that flashed when a piece popped up
- [x] The Emperor's Rider stays in Tokyo (D said so)
- [x] Seven games for chapters 21 to 25 always showed the knight; now they show the hero you picked
- [ ] Old games left to remake, chapter 21: Lay the line, Silk for machines, The lost war, The tsar's chair, The black ships
- [ ] Old games left to remake, chapter 22: Two alliances, Run the home front, India rises, Three roads to freedom
- [ ] Old games left to remake, chapter 23: A revolution in order, Steer a country 1931, Fact or propaganda
- [ ] Old games left to remake, chapter 24: Factories east, Carrier hunt, Freedom and partition
- [ ] Old games left to remake, chapter 25: Link the world, Three bodies three jobs, Route the containers, Shut the right valves
- [x] Story pages for The Emperor's Rider and The Tallest Tower (the other three new games have them)
- [ ] Music for The Emperor's Rider, Taxis of Paris, The Tallest Tower, The Shadow Speaker and Live from Space
- [x] Rooftops of Canton, chapter 20: picture approved, game built, D keeps the first version (branch minigames)
- [x] Put Rooftops of Canton into chapter 20, with two story pages, in place of the river watch (branch minigames)
- [ ] Music for Rooftops of Canton (chapter 20)
- [x] Over the Andes, chapter 19: picture approved, game built and tested (branch minigames)
- [x] Play Over the Andes (chapter 19) and say what to change: http://127.0.0.1:8172/tools/party.html?ch=19&k=andes
- [x] Put Over the Andes into chapter 19 (the scout opens it), tested won and lost (branch minigames)
- [ ] Music for Over the Andes (chapter 19)
- [x] Pick the next minigame: Last Gaucho Ride, chapter 19
- [x] Look at the Last Gaucho Ride picture (chapter 19), then say if it gets built
- [x] Build Last Gaucho Ride and test it with robots (branch minigames)
- [ ] Play Last Gaucho Ride (chapter 19) and say what to change: http://127.0.0.1:8172/tools/party.html?ch=19&k=gaucho
- [ ] Music for Last Gaucho Ride (chapter 19)
- [x] Pick the next minigame: The Bicycle Craze, chapter 17
- [x] Look at the Bicycle Craze picture (chapter 17), then say if it gets built
- [x] Play The Bicycle Craze (chapter 17) and say what to change: http://127.0.0.1:8172/tools/party.html?ch=17&k=bikes
- [x] The Bicycle Craze is in chapter 17, opened by the Cyclist in London
- [ ] Music for The Bicycle Craze (chapter 17)
- [x] Pick the chapter 18 minigame: The Rubber King's Secret (Congo)
- [x] Look at the picture of The Rubber King's Secret (chapter 18), then say if it gets built
- [x] Play The Rubber King's Secret (chapter 18): http://127.0.0.1:8172/tools/party.html?ch=18&k=congo
- [x] Look at the Storm the Bastille picture (chapter 17), then say if it gets built
- [x] Say yes or no to the new Bastille break-in picture (made the boss fight way) (chapter 17): http://127.0.0.1:8172/tools/stills/bastille-gate_2x.png
- [x] Play Storm the Bastille with the new break-in, made the boss fight way (chapter 17): http://127.0.0.1:8172/tools/party.html?ch=17&k=bastille
- [ ] Music for Storm the Bastille (chapter 17)
- [ ] Music for The Rubber King's Secret (chapter 18)
- [x] Last Truck South, chapter 29 (Korea): picture approved, game built and tested; D: "Love it" (branch minigames)
- [x] First Burger in Moscow, chapter 30: picture approved, game built and tested; D: "Love it" (branch minigames)
- [x] Road to Havana, chapter 27: moved from a green field to a neon Havana street, built and tested; D: "Love it" (branch minigames)
- [x] Jump to Freedom, chapter 26 (Berlin 1961): built and tested by robots; D: "it's great" (branch minigames)
- [x] D plays Jump to Freedom and says what to change (the words "Bricked up!" are now "Too late!")
- [x] Voting Day Flight, chapter 28 (South Africa 1994): built and tested by robots (branch minigames)
- [x] Voting Day Flight: teach the old laws during the flight, supply truck when out of boxes, landing ring
- [x] D plays the new Voting Day Flight: "Love it"
- [x] The Last Sparrows, chapter 29 (China around 1958): picture painted
- [x] D says yes to the Last Sparrows picture; game built and tested by robots
- [x] The Last Sparrows: redraw everything as real pixel art (D: "clay-ish look run through a pixelator")
- [x] Played Black Tide (chapter 30, my last game): "GREAT", long story title fixed
- [x] D looked at the Black Tide picture: "good. go"
- [x] The Midnight Ride: small legs that match, and all four heroes can ride (it always showed the knight)
- [x] Played The Midnight Ride (chapter 27), "Love it": http://127.0.0.1:8172/tools/party.html?ch=27&k=midnight
- [x] The Midnight Ride: give the houses, palace, crates and volcanoes depth (D: "look real flat")
- [x] The Midnight Ride: make it clear when to plant flags (D: "very confusing")
- [x] The Midnight Ride: text spilled out, too easy, no yellow frames (D: "permanently a tutorial")
- [x] D looks at the Midnight Ride picture: "Yes, build it"
- [x] D looks at the new Last Sparrows: "Love it"
- [x] All eight action games of chapters 26 to 30 are in their chapters, each with a new person who gives it (test: tools/shots/lastin.mjs)
- [ ] Music for Last Truck South, First Burger in Moscow, Road to Havana and Jump to Freedom
- [ ] Three action games per chapter: 7 left to make (chapters 16, 17, 19, 20, 25, 27, 30)
- [ ] Put the finished new games into their chapters, spread through the story, once D has played each one
- [x] Quick moments: the first three (chapter 16 exam, 22 armies, 24 India), D loves them
- [x] Quick moments: redraw the British official and his friend, D finds them uncanny
- [x] Quick moments: make the other 27 (list in docs/minigames.md)
- [x] Old card games: turn the 30 leftover ones (chapters 17 to 30) into conversations, all played in the real game
- [ ] Quick moments: put them in their chapters after D has tried them
- [ ] When every new minigame is finished and played: send the music chat the list of kept games (name, chapter, key) and dropped ones, so it makes all the music in one batch
- [ ] Later version: remake the courtroom games

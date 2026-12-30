# Time Rift to-do list

Last updated 2026-12-14. A new chat can start from this file: "Read TODO.md in the all-chapters worktree and do the next item."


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
- [ ] Improve worldbuilding in the weak exploration worlds, mainly the earlier chapters (D, 2026-12-17)
  - [ ] Lights are too bright and shine weirdly: the fire glow washes out people and floor (D's screenshot)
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

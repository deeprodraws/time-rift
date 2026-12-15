# Time Rift to-do list

Last updated 2026-12-14. A new chat can start from this file: "Read TODO.md in the all-chapters worktree and do the next item."

## Rules
- Work on `all-chapters` only, in `.claude/worktrees/all-chapters` (the main folder belongs to Claude Duet).
- Never push to main or deploy without asking. Ask before each push.
- History content only from the Stearns textbook, in our own words.
- Art needs depth: shading, shadows, layers. Nothing flat.
- Keep messages short. No em dashes or semicolons.

## Chapters 16 to 30
- [ ] 16 robot playtest done 2026-12-14 (start to boss, 3 bugs fixed). Still needs a person to play it
- [ ] 16: you can enter the boss rift without playing the two Japan games (15 shards needed, 17 reachable first). Decide
- [ ] 19 rebuilt in its own style, needs playtest (map layouts changed)
- [ ] 18 rebuilt in its own style, needs playtest
- [ ] 17 merged locally with its own look, needs playtest
- [ ] 20 rebuilt in its own style, needs playtest
- [ ] 21 rebuilt in its own style, needs playtest (map layouts changed)
- [ ] 22 merged locally with its own look, needs playtest
- [ ] 23 to 30 not started (at most 2 builders at once, on Sonnet)
- [ ] Redo 16 and 18 to 21 to docs/chapter-style.md (own world, depth, new games)
- [ ] Full walk-through of the merged game

## New requests
- [x] Echoes look like ghosts (src/core/ghost.js, any character named "Echo ..."): the four in chapter 11. Owner to look
- [ ] Dialogue portraits: large version of the speaker above the text box, with emotions that match the line
- [x] Buildings no longer hide the hero: a faint copy shows through them, and doorways draw the hero on top. Owner to look
- [x] Most buildings can be entered (515 rooms, chapters 1 and 3 to 22, src/core/doors.js, data/interiors). Owner to look, and the room text needs a history read-through
- [x] Rift Island has a gate for every chapter: a portal walk south of the square, numbered in book order (chapter 15 keeps its blue gate). Owner to look
- [ ] NEXT: restructure Rift Island into a 9-unit hub and unit islands (docs/next-chat.md). Replaces the portal walk
- [ ] Sound effects for every transition: portal, time rift, boss fight start, door
- [ ] Boss fights: redo so they are not Undertale style, unique mechanics, several phases per boss (agree on a design first). Owner's ideas for 16 to 30 are in docs/boss-fights.md
- [ ] Chapter 16 action boss (src/chapters/ch16/admiral.js, design in docs/spice-sovereign-design.md): all three phases built and liked by the owner. PARKED, the owner will come back to boss fights later. Solo only, Calicut moments not built.
- [ ] Test multiplayer for real: saved progress, shared crystal shards, shared missions that need teamwork. Build whatever is missing

## From the chapter 16 playtest (2026-12-14)
- [x] Test mode (temporary): TEST button on screen (local copy only). Gold outline on the right answer, any pick counts, SKIP on minigames, WIN in solo boss fights. Sailing (ch2) and the ch4 field battle have no skip. Remove before release (core/testmode.js)
- [ ] Calicut 1498: rain only covers the top left part of the screen and looks like a strange overlay
- [ ] Spice Monopoly art looks very dated. Redo it with depth and detail, and check every minigame so none look like that
- [ ] Minigame text looks squished sideways
- [ ] Minigame boxes cover parts of the text. Check every minigame for overlap
- [x] One-trip carrying done in all chapters (one pickup, one hand-in, no slowdown). Browser tested on the chapter 16 crates only
- [ ] Ch7 loading race and ch15 ices are now much easier, maybe shorten their timers
- [ ] Still a walk to each object: ch1 baskets, ch5 berries and arrows, ch6 tiles, ch7 books and birds, ch10 ore, ch11 primers and lost things, ch12 gold
- [ ] Ch4 and ch6 to 10 builders are out of step with their JSON, do not rerun them before fixing that

## Cutscenes
- [ ] Cutscenes redone as our own pixel animation for chapters 16 to 22 (src/cutscenes/, kit in src/core/anime.js, check with tools/cine.html). Owner liked them. Still to check: played inside the game, and chapters outside 16 to 22

## Questions to answer
- [ ] After all 30 chapters: how many characters are in the game, and how many PixelLab credits to make a sprite for each

## Chores
- [ ] Download all ElevenMusic tracks, 5 per day (version A). Saved so far: Ch1, Ch2, Ch5 cutscenes, Ch2 Sailing, plus Bazaar Stroll, Bazaar Breeze, Sands of Home, Boss Blitzfire, Ch1 Shelter and Cave, Village and City, Boss, Ch2 Port Towns, Ch2 Boss (all in the game). Next: Ch3 Cutscene, Steppe and Silk Road, Khwarazm City, Rus in Winter, Boss
- [ ] Chapters 16 to 24 tracks made 2026-12-14 (27 tracks, 3 each). Download them (5 per day) and wire into src/core/soundtrack.js. Chapters 25 to 30 still need generating (daily limit reached)
- [ ] Restore the Chrome saves on localhost:8080 from the `__backup` key
- [ ] Decide whether to keep tools/explore.js, harness.html, shot.html

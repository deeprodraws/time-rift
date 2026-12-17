# Time Rift to-do list

Updated 2026-12-17, checked against the code on origin/all-chapters at a60a50e. BOARD.md says who does what and wins over this file.

## Rules
- Work on `all-chapters` only, in `.claude/worktrees/all-chapters` (the main folder belongs to Claude Duet).
- Never push to main or deploy without asking. Ask before each push.
- History content only from the Stearns textbook, in our own words.
- Art needs depth: shading, shadows, layers. Nothing flat.
- Keep messages short. No em dashes or semicolons.

## Built and merged
- Chapters 1 to 30, with rooms you can enter and signs (co-op core too).
- Painted animated cutscenes for chapters 1 to 30.
- Dialogue portraits for chapters 1 to 30.
- Rift Island and the Unit 1 to 8 islands (Unit 9 opens from a list), tavern, Codex.
- Doors, buildings that no longer hide the hero, transition sound effects, cutscene smoke.
- Co-op quests for chapters 23 to 30, co-op polish for 25, 27 and 29. Chapter 17 Factory Line.
- Music in the game: chapters 1, 2 and 15, plus the chapter 5 cutscene.

## Built, not merged
- [ ] face-match: walking sprites match portraits
- [ ] burger and tanks: new chapter 30 games
- [ ] music (ch16 and ch17 tracks) and music-2 (loop endings, 5 picked tracks not downloaded)
- [ ] arena-coop: new bosses for ch16 to 30, needs a browser play-test, solo and 2 players
- [ ] descent-play: The Descent and Pass the Artifact (about 40 more questions wanted)
- [ ] courtroom: "Make the Case", not tested in a browser
- [ ] question-quality: harder questions for every chapter
- [ ] graphify-setup (docs), art-kit and boss-designs (D decides)

## Open work
- [ ] Music for chapters 16 to 30 (16 and 17 wait on the merge above, 18 onward not in any branch as files)
- [ ] Co-op quests for chapters 16 to 22 (only the ch17 Factory Line exists)
- [ ] Test co-op for ch23, 24, 25, 26, 28, 29
- [ ] Play full boss fights ch23 to 30 to the end
- [ ] Better worldbuilding in the earlier chapters. Fire glow too bright, washes out people and floor (D, 2026-12-17)
- [ ] Journal shows only 7 quests (ch3, 6, 9, 11, 15, 18 and 25 have more, ch11 has 19)
- [ ] Chapter 19 goal arrow still has the old top limit (34, ch18 uses 46)
- [ ] Still a walk to each object: ch1 baskets, ch5 berries and arrows, ch6 tiles, ch7 books and birds, ch10 ore, ch11 primers and lost things, ch12 gold
- [ ] Ch7 loading race and ch15 ices are much easier now, maybe shorten their timers
- [ ] Ch4 and ch6 to 10 builders do not match their JSON (rerun on a copy 2026-12-17, all six differ). Do not rerun them
- [ ] Townsfolk who share a face: two Clerks (ch2), Serf Woman (ch14), Palace Dancer (ch15), Old Soldier (ch20)
- [ ] History read-through of the room text in data/interiors
- [ ] Knowledge Arena over multiplayer (needs new database rules, ask first), hall art and sound, Chromebooks
- [ ] Chromebook test
- [ ] Remove test mode before release (src/core/testmode.js)

## Waiting on D
- [ ] Publish firebase-rules.json (needed to see others in the tavern)
- [ ] Play-test chapters 16 to 30, and look at cutscenes, island, faces, ghosts, horse ride, sound
- [ ] Try multiplayer on the real server

## Later or parked
- AI video cutscenes: paused (D, 2026-12-15), keep the drawn ones
- After all 30 chapters: count the characters and the PixelLab credits to make a sprite for each
- Restore the Chrome saves on localhost:8080 from the `__backup` key
- Decide whether to keep tools/explore.js, harness.html, shot.html

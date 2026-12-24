# Time Rift job board

The one place every Claude reads before working. This board wins over HANDOFF.md, TODO.md and any chat notes about who does what. Last checked against GitHub: 2026-12-15, evening.

## Start here (every chat, every time)
1. Pull `all-chapters` and read this whole file.
2. Read the **Handoffs** section. If a handoff names your lane, pick up from its exact next step.
3. Stay in your lane. Need another lane's files? Write it in that lane's job row and push BEFORE you edit them.
4. Claim a job: put your name in Owner, commit and push that change BEFORE you start.
5. One job, one branch. Pull before every push. Never force push.
6. Update your row when you finish or get stuck, and push.

## D's standing rules
- Chapter content only from D's Stearns textbook PDFs, in our own words.
- Never merge to `main`. Ask D before touching the live site (time-rift-f093b.web.app).
- Send D progress pictures (or a short video or watch page) after each visible step, before building the next piece.
- No passwords, payments or Firebase rule changes. Those are D's.

## Names
- **Code-1**: D's Claude Code chat "Timerift code 2" (D can correct this line)
- **Code-3**: D's Claude Code chat "Timerift code 3"
- **Duet**: the Claude Duet chat and its helper threads
- **D**: you
There is no Code-2. Older rows that say Code-2 mean Code-3.

## Lanes
| Lane | Does | Owns these files | Branches |
|---|---|---|---|
| Code-1 | Engine, Rift Island hub, merges. **The only one who merges into `all-chapters`** | `src/core/` (incl. `coop.js`), `src/main.js`, `src/scenes/HubScene.js`, `data/chapters/index.json`, `src/cutscenes/index.js` | `all-chapters`, merge branches |
| Code-3 | Chapter content: Knowledge Arena, cutscenes, co-op quests ch16 to 22 | `src/arena/`, `data/arena/`, `src/cutscenes/chN.js`, `src/chapters/ch1` to `ch22` | `arena`, `descent`, `cutscenes-*`, co-op quest branches |
| Duet | Boss rework ch16 to 30, art passes, test passes, small fixes | `src/fight/`, boss files in `src/chapters/ch16` to `ch30`, `tools/watch/`, `docs/boss-designs/` | `arena-coop`, `boss-designs`, `coop-polish`, fix branches |
| D | Play-tests, deploys, Firebase rules, approvals, picking the next boss | | |

## Builders: at most 2 at once
Only 2 chats may be writing code at the same time. The others read, test, merge or wait. Merging and testing do not count as building.
- **Dec 17:** D asked for four cloud chats at once to fix the ch16 and 17 play-test list in `TODO.md`. This overrides the two builder limit for these four: `fix-sound`, `fix-ch16-art`, `fix-ch17`, `fix-engine`.
- **Building now:** D's face-match chat. Duet, D's Codex chat and D's island chat stopped (Dec 17). Its work is merged.
- **Not building:** Code-1 (merges and play-tests). Code-1 stopped 2026-12-16, see Handoffs.
To start building, a third chat waits until one of these two writes "stopped" here and pushes. Change this list when you start or stop.

## Running low on credits? Hand off first
Before a chat runs low or stops for the day:
1. Commit and push everything to its own branch, even half-done work (say so in the commit message).
2. Add a handoff entry below and push. Delete your old entry when you write a new one.
3. Remove yourself from "Building now".
The next chat reads the entry before touching that branch.

## Handoffs
Format: `Lane | date | branch @ last commit | done | half-done | exact next step | broken`
- D's unit island chat | 2026-12-17 | `island-portals` @ c13d969 (pushed) | Unit 8 gates spread out; two Unit 9 islands. | Nothing. | D looks at both redone Unit 9 islands (serve `.claude/worktrees/island-portals`), Code-1 merges. Check islands with `tools/shots/islands.mjs` and `gates9.mjs`. | Nothing broken. New island signs reuse plaque facts; the people's lines on the two new islands are new and D has not read them. |
- D's face-match chat | 2026-12-17 | `face-match` @ 3755049 (pushed, from `all-chapters`) | Walking sprites now match dialogue faces, ch1 to 30. `check_interiors.py`: 723 rooms, 0 problems. | Nothing. | D looks, Code-1 merges `face-match`. New indoor people: check with `tools/shots/facematch.mjs`. | Minor leftovers: ch13 Man from Bahia and ch11 Old Noble are borderline; a few women in caps read weakly at walking size. |
- D's cutscene chat (14/15) | 2026-12-17 | `cutscenes-14-15` (pushed, from `scenery`) | All 8 intro and outro shots of ch14 and ch15 painted, played in the game, no errors. | Nothing. | D watches the two mp4s. Code-1 merges after `smoke` and `scenery`; `src/cutscenes/index.js` gains ch14 and ch15. | Nothing broken. Not tried on a Chromebook.
- Faces | 2026-12-16 | `faces` (merged into `all-chapters`) | Every speaker in ch3 to 30 now has a face. After D's notes, `rig.js` pulls in oversized hats, moves beards to the chin and keeps held things off the face. | Nothing. Moods are picked by keyword, not checked line by line. Only sample sheets re-viewed after the rig change. | D looks at faces in game. New speakers need a key in the chapter's cast file. | Nothing broken. |
- Code-1 | 2026-12-16 | `merge-work-code1` @ ba943c6 (WIP, own branch only) | Merged `graphify` into `all-chapters` (02311c1) with ch25 planet fix (real continents, routes end on real cities). Ch16 shots 1 and 2 redone and shown to D. Ch26 rebuilt, already in `all-chapters`. | Ch23 shot 2 `revolution` rebuilt, foreground silhouettes too big, D has not seen it. | 1) Shrink the foreground figures in `src/cutscenes/ch23.js`, view, send D a real mp4. 2) Pull, merge ba943c6 into `all-chapters`. 3) Browser play-test `progression`. 4) Untested co-op: ch23, 24, 25, 26, 28, 29. | Nothing broken. D said 'chapter 20 planet': I assumed ch25 `orbit`, ask D to confirm.
- Music | 2026-12-24 | `music-2` (pushed) | Ch17 boss, ch18 story, colonies, boss, ch19 story, latin america, boss and ch20 story, old empires, boss, ch21 story, russia and japan, boss, ch22 story, world at war, boss, ch23 story, between the wars, boss, ch24 story, ch24 walking and boss, ch25 walking, ch30 walking and boss are in the game with loop endings. | Ch25 cutscene and boss, Ch26 to 29 and the Ch30 cutscene still on shared or chiptune music. Not heard in the real game, only a muted headless loop test. | 1) Code-1 merges `music-2`. 2) Next five, chapter order: Ch24 walking and boss, then Ch25 (D picks A or B first), then download (5 a day, `python tools/music_ends.py` after). Daily task stays PAUSED; the one-off task `music-batch-3` can be deleted. | Nothing broken. |

## Merge queue (Code-1)
1. MERGED 2026-12-17: `coop-polish`
2. MERGED 2026-12-17: `island-revamp`, `portal-spawn`, `codex-revamp` (new Rift Island, tavern, Codex). D still publishes `firebase-rules.json` for players to see each other in the tavern. Not merged: `descent-play` games (The Descent, Pass the Artifact)
3. `arena-coop` (9fa0e17): after a browser play-test, solo and 2 players
MERGED 2026-12-17 too: goal arrow and timer commits (ch7, 15, 19, 23-30) and `playtest-report`. NOT merged: `all-chapters-descent` (Descent, Pass the Artifact), the old local `all-chapters` folder's other commits (journal pages f6c5778, builder sync 11e4534, rejected one-pile chores).

Not queued: `descent` (in progress), `art-kit` (D decides), `boss-designs` (docs only, D decides).

## Shared files that clash
Only Code-1 fixes conflicts in these. Everyone else notes the change in their row and leaves them alone.
- `data/chapters/index.json`
- `src/cutscenes/index.js`
- `src/core/coop.js`
- `src/scenes/HubScene.js`
- `src/main.js`
- `BOARD.md` (keep the newest rows when merging)

## Jobs

| Job | Owner | Branch | Status | Next step |
|---|---|---|---|---|
| Townsfolk dialogue faces, chapters 3 to 22 | D's faces chat (Claude) | `faces`, merged into `all-chapters` | Done 2026-12-16: 475 faces. `rig.js` changed for every face: hats drawn in closer, beards on the chin, held things behind the face. Face check clean but one harmless rim note (ch10 Taino Farmer). Not seen in a live game | D looks in game |
| Dialogue faces for chapters 23 to 30 | D's faces chat (Claude) | `faces`, merged into `all-chapters` | Done 2026-12-16: 531 faces, `tools/faces-check.html` all clear. Sheets checked, not yet seen in a live game | D looks in game. Still without faces: many townsfolk in ch3 to 22 (open job) |
| Merge co-op core and chapters 23 to 30 | Code-1 | `coop-core`, `chapter-23` to `chapter-30` into `all-chapters` | Merged into `all-chapters` | Done: ch26 index entry added, ch28 to 30 set to unit 9 (22 to 24 unit 8, 25 to 30 unit 9), portals for ch23 and ch24 on the unit 8 island, unit 9 list fits six chapters. Unit 9 has no island, it opens from a list. Portal spots for ch23 and ch24 not walk-tested yet |
| Play-test chapters 23 to 30 in a browser | Code-1 | `all-chapters` | Nearly done | Done for ch23 to 30: intro cutscenes (all 8), every area, every minigame won by robot, every boss starts, hub portals, no errors. Fixed: ch23 games.js stub, ch27 missing co-op import, hub unit list crash. Co-op node tests pass solo and 2-player for ch27 (new `tools/test_coop27.mjs`) and ch30, plus core coop. NOT tested: co-op for ch23, 24, 25, 26, 28, 29, and full boss fights to the end. D should play one chapter by hand |
| Co-op quests for chapters 16 to 22 | open (Code-3's lane) | none on GitHub yet | Not started on GitHub | Code-3 claims it when a builder slot is free. Works in `src/chapters/ch16` to `ch22` |
| Play-test chapters 16 to 22 as a person | D | `all-chapters` | Not started | See TODO.md |
| Tavern "The Lost Hour" with arena door | Duet (tavern), Code-3 (arena door) | `tavern` (e499f8e) | MERGED into `all-chapters` 2026-12-17 | D plays it, then merge owner merges |
| Knowledge Arena | Code-3 | `arena` (same commit as `tavern`) | Pushed, not merged. One computer, 1 to 4 players | Merge together with `tavern`. `ArchiveScene.js` and `main.js` will clash: keep the `back` setting from `arena`, and keep the hub stairs too |
| Knowledge Arena, both Krillion-style games: The Descent (solo) and Pass the Artifact (1 to 4 players, one computer) | D's Descent chat (stopped, usage limit) | `descent-play` (pushed, from `descent`) | Screens done, walked from Rift Island in headless Chrome, not merged. Still 21 questions | D plays it. Then about 40 more questions. Dec 16, D asked: sitting and arena hall fixed (`TavernScene.js`, `tavernart.js`, Duet's tavern) and the tower door line in `HubScene.js` (Code-1's). Also openings, drinking, arena sounds (new entries in `src/core/sfx.js`) |
| Publish Firebase rules for tavern and arena | D | `tavern` (`firebase-rules.json`) | Waiting on D | D publishes the rules (other players need them) |
| Progression: Codex and achievements | D's Codex chat (stopped) | `codex-revamp` @ 5348170 (pushed) | MERGED into `all-chapters` 2026-12-17 | D looks, Code-1 merges. Small `HubScene.js` change: import, `attachHub`, two menu buttons |
| Codex entries for chapters 1-5 and 9-13 (D asked, Dec 17) | D's Codex lore chat (stopped) | `codex-revamp` @ 5772724 (pushed) | MERGED into `all-chapters` 2026-12-17 | Code-1 merges `codex-revamp` |
| Art kit and style guide | open | `art-kit` (93efa1b) | Pushed, not merged | D decides whether to merge |
| Boss rework ch16 to 30 (see "Boss fights: D's new plan" below) | Duet | designs on `boss-designs`, build on `arena-coop` | Designs done (15 specs). `arena-coop` (1e7d06c) pushed, not merged: 1 to 4 player arena layer (`src/fight/team.js`) and all 15 bosses done: ch16 Admiral, ch17 Overseer, ch18 Iron Leviathan, ch19 Iron Caudillo, ch20 Marble Warship, ch21 Twin Engines, ch22 Endless Stalemate, ch23 Architect of Order, ch24 Axis of Aggression, ch25 Yellow Dragon, ch26 Iron Warden, ch27 Iron General, ch28 Border Drawer, ch29 Dividing Line, ch30 Rift Storm, each with its own arena look. Bot watch page in `tools/watch` with a button per boss. Node tests `tools/test_arena_team.mjs` and `tools/test_arena.mjs` pass, and all 15 bosses are won by bots in node, solo and 2 players. NOT browser-tested | Play-test solo and with 2 players in a room, then merge owner merges. Touches `arena.js`, `BattleScene.js` (arena now also opens for rooms), the boss files and `mod.js` of ch16 to 30. Nobody else reworks the ch16 to 30 bosses |
| Courtroom minigame "Make the Case" (D approved building Dec 16) | Duet | `courtroom` (design on `courtroom-design`) | Valladolid 1550 case plays solo and co-op (fake 2-3 player room) in headless tests, not browser-tested yet. New files only in `src/courtroom/`, `data/courtroom/`, `tools/court/` (dev page) | Opens with `openCourt(scene, 'ch12')` from `src/courtroom/index.js`, adds its own scene, no main.js change. A ch12 world trigger would be Code-3's lane, not asked yet. Not for merging until D play-tests |
| Per-location mood references | open | none | Parked | D saves reference images first |
| Redraw cutscene people and scenes, chapters 1 to 4 | Code-3 (merged by Code-1) | `cutscenes-1-4` (2d5d219) | Merged into `all-chapters` | Done. The branch never registered ch1 to 4 in `src/cutscenes/index.js`, so I added them. Intro cutscenes of ch1 to 4 play all shots in a browser, no errors |
| Painted cutscenes, chapters 5 to 8 (D asked directly, Dec 16) | D's cutscene chat (5 to 8) (stopped) | `cutscenes-5-8-paint` (pushed, from `scenery`; replaces `cutscenes-5-8`) | MERGED into `all-chapters` 2026-12-17. All shots draw and the openings play, no errors. Not tried on a Chromebook | None |
| D's play-test fixes, chapters 23 to 30 (not bosses) | Code-3 | `later-fixes` | In progress Merged into `all-chapters` up to fd75039 on 2026-12-16; 47a6465 is not. | D's list. Ch30: missing climate line, flagpoles, bunting, fountain, burger and tank minigames, scenery. Ch23 to 30: plaques (`data/plaques/`) and buildings to enter (`data/interiors/`), which stop at ch22 today. `src/minigames/learn.js`: long empty wait after a wrong answer. `src/cutscenes/`: one shared smoke painter in place of plain ovals, all painted chapters. Not touching `src/fight/` or any boss file |
| Burger game, ch30 (play-test list item 2) | D's burger chat | `burger` (f75289b, pushed, built on `later-fixes`) | MERGED into `all-chapters` 2026-12-17 | D plays it by hand, then Code-1 merges after `later-fixes`. Only `ch30/kitchen.js` (new), `ch30/coop30.js`, its test and the play-test handoff changed |
| Tank game, ch30 (play-test list item 3) | D's tank chat (stopped) | `tanks` (6634d06, from `later-fixes`) | MERGED into `all-chapters` 2026-12-17 | D plays it at `tools/tank/` (no story needed). Code-1 merges after `later-fixes`. Files: new `ch30/square.js`, `ch30/games.js`, `ch30/tank3d.js`, `tools/tank/` |
| Cutscene smoke, no more plain ovals (play-test list item 5) | D's smoke chat | `smoke` (d27313e, from `later-fixes`), local, not pushed | Done and MERGED into `all-chapters` 2026-12-16 | None |
| Cutscene art style, proven on chapter 24 (D asked directly, Dec 16) | D's scenery chat (stopped) | `scenery` (ccd1754, pushed, includes `smoke` d27313e) | MERGED into `all-chapters` 2026-12-17. All shots draw and the openings play, no errors. Not tried on a Chromebook | None |
| Painted cutscenes, chapters 23, 25, 26 (D asked directly, Dec 16) | D's cutscene chat (23/25/26) (stopped) | `cutscenes-23-26` (1319c35, pushed) | MERGED into `all-chapters` 2026-12-17. All shots draw and the openings play, no errors. Not tried on a Chromebook | None |
| Fix chapter 22 title overflow and door markers off the drawn doors | Duet (merged by Code-1) | `fix-title-doors` | Merged into `all-chapters` | Done. Conflicted with another title fix in MenuScene.js, kept Duet's version. Menu class page and unit 9 list checked in a browser |
| Graphify setup (repo map so chats read less, tooling only, no game code) | Duet | `graphify` | Merged into `all-chapters`. Adds CLAUDE.md rules, `.graphifyignore`, `docs/graphify.md`. No game code. `graphify-out/` is gitignored, each computer builds it (15 s, free) | Done. Each chat installs graphifyy and runs `graphify claude install` locally (see docs/graphify.md) |
| Plaques and rooms, ch23 to 30 (play-test list item 4) | D's plaques chat (stopped) | `plaques` (18b77cb, pushed, from `later-fixes`) | MERGED into `all-chapters` 2026-12-16. All 30 chapters walked: every room entered, every sign read. D has not played it | None. Door fixes are in `src/core/doors.js` |
| Graphify: finish the setup (play-test list item 7) | D's Graphify chat (stopped) | `graphify-setup` (3e283e5, pushed, from `later-fixes`) | MERGED into `all-chapters` 2026-12-17 | Code-1 merges after `later-fixes`. Only `docs/graphify.md` and the play-test handoff changed. Every worktree needs its own map: run `graphify claude install`, `graphify extract . --code-only`, `graphify cluster-only . --no-label` in it once |
| Co-op polish 25/27/29 (ch25 timer text + dish channels, ch27 print count, ch29 crane timing) | Duet | `coop-polish` (74b4c74) | MERGED into `all-chapters` 2026-12-17 | Code-1 merges. The branch also edits BOARD.md, so keep the newer board when merging |
| Music: ElevenMusic tracks for ch16 to 30 (D asked directly, Dec 16) | D's music chat (stopped) | `music` (from `all-chapters`, pushed) | MERGED into `all-chapters` 2026-12-17 | Code-1 merges (edits `src/core/soundtrack.js`). Next batch, chapter order: Ch17 Boss, then Ch18. D picks A or B first |
| Music batch 2: ch17 boss, ch18 (story, colonies, boss), ch19 story, loop endings, volume (D asked directly, Dec 16) | D's music chat 2 | `music-2` (pushed, merged with `all-chapters` Dec 17) | Done 2026-12-17, not merged. 5 tracks leveled (boss -12 LUFS, others -15), wired in `soundtrack.js`, all 7 ch17 to 19 files loop correctly in headless Chrome (muted, D has not heard them). Quiet ending fades and restarts, loud ending rests 2.5 s; volume 0.13 | Code-1 merges `music-2`. Touches `src/core/music.js` (loop code), `soundtrack.js`, new `loopends.js`, `tools/music_ends.py`. After any new track run `python tools/music_ends.py` |
| Music batch 3: ch19 latin america and boss, ch20 story, old empires, boss (D asked directly, Dec 18) | D's music chat 2 | `music-2` (pushed, merged with `all-chapters` Dec 18) | Done 2026-12-18, not merged. 5 tracks leveled (boss -12 LUFS, rest -15), `src/core/soundtrack.js` + `src/core/loopends.js` updated. Loop test OK (muted, headless only). | Code-1 merges (edits `src/core/soundtrack.js`). |
| Music batch 4: ch21 story (B), russia and japan (A), boss (A), ch22 story (A), world at war (A) (D asked directly, Dec 19) | D's music chat 2 | `music-2` | Done 2026-12-19, not merged. 5 tracks leveled (boss -12 LUFS, rest -15), `src/core/soundtrack.js` + `src/core/loopends.js` updated. Loop test OK (muted, headless only). Ch22 boss not downloaded yet. | Code-1 merges `music-2` (same files as batch 3). |
| Music batch 5: ch22 boss (B), ch23 story, between the wars, boss, ch24 story (A) (D asked directly, Dec 23) | D's music chat 2 | `music-2` | Done 2026-12-23, not merged. 5 tracks leveled (boss -12 LUFS, rest -15), `src/core/soundtrack.js` + `src/core/loopends.js` updated. Loop test OK (muted, headless only). | Code-1 merges `music-2` (batches 3 to 5). |
| Music loops: walking and boss tracks now loop inside the song (D heard test loops and approved, Dec 23) | D's music chat 2 | `music-2` | Done 2026-12-23, not merged. New `src/core/looptape.js` + `src/core/looppoints.js` (`python tools/music_loops.py`, run after adding a track); small change in `src/core/music.js`. 26 tracks tested headless. Not tested in the real game or on the Chromebook. | Code-1 merges `music-2`. |
| Music batch 6: ch24 world war (A), ch24 boss (A), ch25 globalization (B), ch30 world cities (B), ch30 boss (B) (D asked directly, Dec 24) | D's music chat 2 | `music-2` | Done 2026-12-24, not merged. 5 tracks leveled (boss -12 LUFS, rest -15), `soundtrack.js`, `loopends.js`, `looppoints.js` updated. In-song loop test OK for all 31 (muted, headless only). | Code-1 merges `music-2`. |
| Painted cutscenes, chapters 27 and 28 (D asked directly, Dec 16) | D's cutscene chat (27/28) (stopped) | `cutscenes-27-28` (pushed, from `scenery`) | MERGED into `all-chapters` 2026-12-17. All shots draw and the openings play, no errors. Not tried on a Chromebook | None |
| Painted cutscenes, chapters 9, 10 and 11 (D asked directly, Dec 16) | D's cutscene chat (9 to 11) (stopped) | `cutscenes-9-11` (pushed, from `scenery`) | MERGED into `all-chapters` 2026-12-17. All shots draw and the openings play, no errors. Not tried on a Chromebook | None |
| Painted cutscenes, chapters 12 and 13 (D asked directly, Dec 17) | D's cutscene chat (12/13) (stopped) | `cutscenes-12-13` (pushed, from `scenery`) | MERGED into `all-chapters` 2026-12-17. All shots draw and the openings play, no errors. Not tried on a Chromebook | None |
| Painted cutscenes, chapters 14 and 15 (D asked directly, Dec 17) | D's cutscene chat (14/15) (stopped) | `cutscenes-14-15` (pushed, from `scenery`) | MERGED into `all-chapters` 2026-12-17. All shots draw and the openings play, no errors. Not tried on a Chromebook | None |
| Unit islands: arriving from Rift Island puts you in the way of the portal back (D asked directly, Dec 17) | D's portal chat (stopped) | `portal-spawn` @ f5fe064 (pushed, from `island-revamp`) | MERGED into `all-chapters` 2026-12-17 | D plays it, then Code-1 merges it after (or instead of only) `island-revamp`. Only `HubScene.js` changed |
| Rift Island: redo the look to match D's new picture (Dec 17) | D's island chat 2 (stopped) | `island-revamp` (pushed, from `island-plan`) | MERGED into `all-chapters` 2026-12-17 | D plays it, then Code-1 merges this instead of `island-plan` |
| Rift Island: build the Astral Crossroads (D said build it, Dec 17) | D's island chat (stopped) | `island-plan` (pushed) | MERGED into `all-chapters` 2026-12-17 | Replaced by `island-revamp`, do not merge on its own. Includes `progression` (merged) and the tavern files from `descent-play`; arena code is the `all-chapters` one |
| Dialogue face does not match the walking sprite (D asked directly, Dec 17) | D's face-match chat (Claude) | `face-match` (from `all-chapters`) | MERGED into `all-chapters` 2026-12-17 | D looks, then Code-1 merges. Check again with `node tools/shots/facematch.mjs` |
| Unit islands: portals crowding the paths, and new islands for units missing one (D asked directly, Dec 17) | D's unit island chat (Claude) (stopped) | `island-portals` @ c13d969 (pushed, from `all-chapters`) | Done 2026-12-17. Unit 8's gates are off the road (units 1 to 7 were fine). New islands: Cold War Age (ch25-27) and Modern World (ch28-30). Walked in a browser, no errors. Not tried on a Chromebook | Both Unit 9 islands redone after D found them too flat (2e90a58). D to look, then Code-1 merges. `src/core/islands.js`, `src/scenes/HubScene.js` and `src/main.js` changed; the plain chapter list (`openUnit`) is gone |
| D's play-test fixes: sound | cloud chat (started by the report chat, Dec 17) | `fix-sound` | MERGED into `all-chapters` 2026-12-17 | Items in `TODO.md`. Merged |
| D's play-test fixes: chapter 16 art | cloud chat (started by the report chat, Dec 17) | `fix-ch16-art` | MERGED into `all-chapters` 2026-12-17, D still to look | Items 2,4,5,7,8,9 in `TODO.md`. Touched `src/core/tiles.js` (water case only) and added `src/core/water.js`, as D asked for better water in all chapters. Merged |
| D's play-test fixes: chapter 17 | cloud chat (started by the report chat, Dec 17) | `fix-ch17` | MERGED into `all-chapters` 2026-12-17 | Items in `TODO.md`. Merged |
| D's play-test fixes: engine and UI | cloud chat (started by the report chat, Dec 17) | `fix-engine` | MERGED into `all-chapters` 2026-12-17 | Items in `TODO.md`. Merged |

## Boss fights: D's new plan (Dec 15)
D wants the bosses for chapters 16 to 30 remade. Old bosses were mostly question fights, so each one is being rebuilt around his framework (full text in `docs/boss-framework.md` on `boss-designs`). His rules:
1. Easy to understand, hard to master.
2. One signature mechanic per boss.
3. 1 to 4 players. Every fight can be beaten solo, gets better with friends, and nobody is ever forced to wait on another player.
4. History knowledge must actually matter in the fight. No quiz pop-ups.
5. Fun comes first.

Each boss has a 5-beat structure, uses the shared mechanics library and one of four history types (Recognize, Understand, Exploit, Choose). Specs for all 15 are in `docs/boss-designs/` on `boss-designs`, with a summary table in its README.

Build order: first the 1 to 4 player layer for the action arena (`src/fight/arena.js`), then ch16 Iron Admiral and ch17 Iron Overseer. More bosses only when D picks them. Duet owns this. Do not rework any ch16 to 30 boss yourself. Ask D first.

## Done and already in `all-chapters`
Chapters 1 to 30, `coop-core`, `rift-island-hub`, `open-world-mp`, `fights-v2` and `release`, `minigames-v2`, `fix-title-doors`, `cutscenes-1-4`. These branches need no more work.

## Background
`HANDOFF.md` has how the game is built and how to take screenshots. Its "Rules" and "State" parts are from Dec 14 and are out of date where they differ from this board.

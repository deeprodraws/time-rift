# Time Rift job board

Every Claude working on this repo reads this file first. Last checked against GitHub: 2026-12-15.

## How to use
1. Pull `all-chapters` and read this file before starting anything.
2. Claim a job: put your name in Owner, commit and push that change BEFORE you start work.
3. One job, one branch. Work only on the branch in your row.
4. When you finish or get stuck, update your row (Status, Next step) and push.
5. Pull before every push. Never force push.
6. Never merge to `main` or deploy to the live site (time-rift-f093b.web.app) unless D says so.
7. Chapter content comes only from D's Stearns textbook PDFs, in our own words.
8. Free job with no owner? Ask D before taking it.

## Names
- **Duet**: the Claude Duet chat and its threads
- **Code-1** and **Code-2**: D's two Claude Code sessions
- **Code-3**: the Claude Code session named "Timerift code 3" (arena, arena door, cutscene people)
- **D**: you

## Merge owner
Only one session merges into `all-chapters` at a time. Right now: **Code-1** (D can change this line).

## Shared files that clash
Only the merge owner fixes conflicts in these. Everyone else leaves them alone or notes the change in their row.
- `data/chapters/index.json`
- `src/cutscenes/index.js`
- `src/core/coop.js`
- `src/scenes/HubScene.js`
- `src/main.js`

## Jobs

| Job | Owner | Branch | Status | Next step |
|---|---|---|---|---|
| Merge co-op core and chapters 23 to 30 | Code-1 | `coop-core`, `chapter-23` to `chapter-30` into `all-chapters` | Merged into `all-chapters` | Done: ch26 index entry added, ch28 to 30 set to unit 9 (22 to 24 unit 8, 25 to 30 unit 9), portals for ch23 and ch24 on the unit 8 island, unit 9 list fits six chapters. Unit 9 has no island, it opens from a list. Portal spots for ch23 and ch24 not walk-tested yet |
| Play-test chapters 23 to 30 in a browser | Code-1 | `all-chapters` | Nearly done | Done for ch23 to 30: intro cutscenes (all 8), every area, every minigame won by robot, every boss starts, hub portals, no errors. Fixed: ch23 games.js stub, ch27 missing co-op import, hub unit list crash. Co-op node tests pass solo and 2-player for ch27 (new `tools/test_coop27.mjs`) and ch30, plus core coop. NOT tested: co-op for ch23, 24, 25, 26, 28, 29, and full boss fights to the end. D should play one chapter by hand |
| Co-op quests for chapters 16 to 22 | Code (unverified which) | unverified, not on GitHub yet | In progress, unverified | Push to its own branch and fill in this row |
| Play-test chapters 16 to 22 as a person | D | `all-chapters` | Not started | See TODO.md |
| Tavern "The Lost Hour" with arena door | Duet (tavern), Code-3 (arena door) | `tavern` (e499f8e) | Pushed, not merged. Door to the arena and back tested in a browser | D plays it, then merge owner merges |
| Knowledge Arena | Code-3 | `arena` (same commit as `tavern`) | Pushed, not merged. One computer, 1 to 4 players | Merge together with `tavern`. `ArchiveScene.js` and `main.js` will clash: keep the `back` setting from `arena`, and keep the hub stairs too |
| Knowledge Arena: The Descent (solo, 7 questions, rare answers take you deeper) | Code-3 | `descent` (built on `arena`) | In progress | Rules, screen, about 40 more questions from the textbook. Works only in `src/arena/` and `data/arena/`. Pass the Artifact comes after it |
| Publish Firebase rules for tavern and arena | D | `tavern` (`firebase-rules.json`) | Waiting on D | D publishes the rules (other players need them) |
| Progression: Codex and achievements | open | `progression` (ae223df) | Pushed, not merged, never browser-tested | Browser play-test, then merge. Codex entries exist only for ch6, 7, 8, 14, 15 |
| Art kit and style guide | open | `art-kit` (93efa1b) | Pushed, not merged | D decides whether to merge |
| Boss rework ch16 to 30 (see "Boss fights: D's new plan" below) | Duet | designs on `boss-designs`, build on `arena-coop` | Designs done (15 specs). `arena-coop` (396f315) pushed, not merged: 1 to 4 player arena layer (`src/fight/team.js`), ch16 Admiral and ch17 Overseer hooked up. Node test `tools/test_arena_team.mjs` passes, plus a 2-player run of both real bosses in node. NOT browser-tested | Play-test solo and with 2 players in a room, then merge owner merges. Touches `arena.js`, `BattleScene.js` (arena now also opens for rooms), `admiral.js`, `overseer.js`. Nobody else reworks the ch16 to 30 bosses |
| Per-location mood references | open | none | Parked | D saves reference images first |
| Redraw cutscene people and scenes, chapters 1 to 4 | Code-3 (merged by Code-1) | `cutscenes-1-4` (2d5d219) | Merged into `all-chapters` | Done. The branch never registered ch1 to 4 in `src/cutscenes/index.js`, so I added them. Intro cutscenes of ch1 to 4 play all shots in a browser, no errors |
| Painted cutscenes, chapters 5 to 8 | Code-3 | `cutscenes-5-8` (built on `cutscenes-1-4`) | In progress | Draw every shot, play them in the game, push. New files `ch5.js` to `ch8.js` in `src/cutscenes/`, plus `anim` fields in the four chapter json files |
| Fix chapter 22 title overflow and door markers off the drawn doors | Duet (merged by Code-1) | `fix-title-doors` | Merged into `all-chapters` | Done. Conflicted with another title fix in MenuScene.js, kept Duet's version. Menu class page and unit 9 list checked in a browser |
| Co-op polish 25/27/29 (ch25 timer text + dish channels, ch27 print count, ch29 crane timing) | Duet | `coop-polish` | In progress | Fix, test, push to `coop-polish`, then Code-1 merges |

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
Chapters 1 to 22, `rift-island-hub`, `open-world-mp`, `fights-v2` and `release`, `minigames-v2`. These branches need no more work.

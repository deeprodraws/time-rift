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
| Merge co-op core and chapters 23 to 30 | Code-1 | `coop-core`, `chapter-23` to `chapter-30` into `all-chapters` | Not merged | Merge them. Add ch26's missing `index.json` entry (`ch26-cold-war-west-east`, file `ch26-cold-war-west-east.json`, number 26, years 1945-1991, color #4a6a8c). Set units for 23 to 30 (only ch30 has one, `unit: 9`, D to confirm against docs/next-chat.md). Add hub or island portals for 23 to 30 |
| Play-test chapters 23 to 30 in a browser | open | `all-chapters` | Waiting on the merge | Play each chapter start to boss, fix what breaks |
| Co-op quests for chapters 16 to 22 | Code (unverified which) | unverified, not on GitHub yet | In progress, unverified | Push to its own branch and fill in this row |
| Play-test chapters 16 to 22 as a person | D | `all-chapters` | Not started | See TODO.md |
| Tavern "The Lost Hour" with arena door | Code (unverified which) | `tavern` (e499f8e) | Pushed, not merged | D plays it, then merge owner merges |
| Knowledge Arena | Code (unverified which) | `arena` (same commit as `tavern`) | Pushed, not merged | Merge together with `tavern` |
| Publish Firebase rules for tavern and arena | D | `tavern` (`firebase-rules.json`) | Waiting on D | D publishes the rules (other players need them) |
| Progression: Codex and achievements | open | `progression` (ae223df) | Pushed, not merged, never browser-tested | Browser play-test, then merge. Codex entries exist only for ch6, 7, 8, 14, 15 |
| Art kit and style guide | open | `art-kit` (93efa1b) | Pushed, not merged | D decides whether to merge |
| Boss rework (unique mechanics, several phases) | open | none yet | Parked until all chapters are merged | Agree a design with D first. Ideas in docs/boss-fights.md |
| Per-location mood references | open | none | Parked | D saves reference images first |
| Fix chapter 22 title overflow and door markers off the drawn doors | Duet | `fix-title-doors` | In progress | Duet fixes title layout and door placement, then Code-1 merges |

## Done and already in `all-chapters`
Chapters 1 to 22, `rift-island-hub`, `open-world-mp`, `fights-v2` and `release`, `minigames-v2`. These branches need no more work.

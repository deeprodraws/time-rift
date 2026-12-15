# Boss designs, chapters 16 to 30

Design only. Nothing here is built until D says yes. Rules: `docs/boss-framework.md` (D's own words).

One file per chapter: `ch16.md` to `ch30.md`, each with the 11 points plus a complexity rating.
Rules for writers:
- History only from that chapter's textbook PDF (`/mnt/project-files/time-rift/textbook/chapter-N.pdf`). Nothing invented.
- One signature mechanic per boss. No two bosses share a signature. Check the table below before picking one, and add your row.
- Vary the history type (Recognize, Understand, Exploit, Choose) across chapters.
- Keep each spec to about half a page.

## What the game already has (checked on `all-chapters`, 881966f)

There are two boss systems today.
- **The question fight** (`src/scenes/BattleScene.js`, `src/net/FightState.js`, `src/net/Mechanics.js`). Each player plays a class minigame (Archer timeline, Healer cause and effect, Knight vocab, Mage match-up). Right answers hurt the boss, wrong ones start a short bullet dodge. Phase rules: ward, charge, adds, drain, windows, plus the History Strike (a 3-choice question). Works for 1 to 4 players with bots and Firebase rooms. Chapters 18 to 30 use only this today.
- **The action arena** (`src/fight/arena.js`). You move, dash and shoot, dodge telegraphed shells and hit open targets. A chapter gives it one script (`chapter.code.arena`). Built for ch16 (The Iron Admiral, `src/chapters/ch16/admiral.js`) and ch17 (The Iron Overseer, `src/chapters/ch17/overseer.js`). **Solo only.** Rooms fall back to the question fight.

D's framework describes action bosses, so the plan is: every boss 16 to 30 becomes an arena script, and the question fight stays as the chapter's Review.

| Mechanic (D's library) | Exists today | Must be built |
|---|---|---|
| Telegraph attacks | Arena `shell()`: red line warning, then the hit | Shared helpers for sweeps, zones and lines, so scripts stop hand-rolling them |
| Weak points | Arena `targets()` with `open`, `hit()` | Nothing core. Armor multiplier helper would be nice |
| Environmental objects | Per script only (ch16 supply boats, ch17 valves, gears, levers) | A small shared "object" kit: switch, holdable, breakable, pushable |
| Projectiles | Dodge: arena shells, DodgePhase bullets. Your shot | Block and redirect (reflect) |
| Summoned enemies | Question fight `adds`. Arena: per script (ch16 escort boats) | Shared minion helper for the arena |
| Pattern recognition | Per script (ch17 vent order) | Shared "sequence" helper (play a pattern, repeat it with variation) |
| Historical clues | Arena `demo()` shows a trick before use, win recap. Question fight History Strike | Clue props in the arena: pick up or read a short fact that changes what you do (no quiz) |
| Timed objectives | Question fight `charge`. Arena: per script (ch17 lever hold) | Shared timer and objective bar |
| **1 to 4 players in the arena** | `src/core/coop.js` syncs shared values (`createMission`, `setState`, `claimRole`, `isSolo`), Firebase rooms, Bots | **The big one.** Arena co-op: other heroes visible, shared boss HP and objects through coop.js, one host decides hits. Every boss needs it, so it is built once, first |

Complexity in each spec assumes the arena co-op layer and the shared kits above already exist. Building that layer is its own job, rated High once.

## Summary

| Ch | Boss | Signature mechanic | History type | Complexity |
|---|---|---|---|---|
| (filled in when all 15 specs exist) | | | | |

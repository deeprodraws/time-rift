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
| 16 | The Iron Admiral | Too few hands: his crew guards one side, hit the other | Exploit | Low (built solo) |
| 17 | The Iron Overseer | Stop it together: hold all five levers at once | Understand | Low (built solo) |
| 18 | The Iron Leviathan | Read the invention: each weapon form needs its own counter | Recognize | Medium |
| 19 | The Iron Caudillo | Fork in the Republic: two team votes rebuild the fight | Choose | Medium |
| 20 | The Marble Warship | Provoke the Backlash: fill the cracks, dodge the ring, hit the bare hull | Understand | Low |
| 21 | The Twin Engines | Two bosses, two opposite weaknesses | Understand | Medium |
| 22 | The Endless Stalemate | Moving cover: advance behind a slow tank | Understand | Medium |
| 23 | The Architect of Order | Build to reverse a spiral, walls only stall it | Choose | Low |
| 24 | The Axis of Aggression | Overextension: the further it pushes, the thinner its supply line | Exploit | Medium |
| 25 | The Yellow Dragon | Smog: pushing it away hurts teammates, only agreement clears it | Recognize | Medium |
| 26 | The Iron Warden | The Arms Race: every upgrade you take, it matches and drains itself | Understand | Medium |
| 27 | The Iron General | The Price Pendulum: armor on in Boom, off in Crisis | Exploit | Medium |
| 28 | The Border Drawer | Hardening Borders: break the anchors before the line sets | Recognize | Medium |
| 29 | The Dividing Line | Alternate Days: it fires only on odd days | Exploit | Low |
| 30 | The Rift Storm | The Lid Comes Off: split it, then stop the fragments growing | Understand | High |

Before any of these: the arena co-op layer (1 to 4 players in the action arena) and the shared kits. High, built once.

Notes for review:
- Understand is used most (6 of 15, three in a row at 20 to 22). Easy to rebalance if D wants.
- Ch25's finale lights three stones at once, which is close to ch17's "hold all levers at once". Its signature (smog pushed onto teammates) is different.
- Ch16 and ch17 data files still name the old question bosses (The Iron Carrack, The Iron Dreadnought).

# Next chat: Rift Island restructure, then sound effects (written 2026-12-14)

Work only in `C:\Users\mikic\Misson AP\.claude\worktrees\all-chapters` (branch `all-chapters`).
Read `HANDOFF.md` and `TODO.md` first. Do job 1, then job 2. Send me pictures along the way.

## Job 1: restructure the Rift Island overworld (my words)

1. Hub island: keep the current clock tower plaza and NPCs. Remove the 21 topic portals in the bottom grid and shrink the island to just the plaza. Replace the 4 large portals with 9 unit portals (AP World Units 1-9) arranged in a ring around the central purple teleport circle. Each portal gets a sign with its unit name. Units without content are greyed out and locked with a small lock icon.
2. Unit islands: each unit portal loads a separate scene for that unit's island. Build Unit 1 and Unit 2 first. Each island is themed to its era (Unit 1: Song China and Dar al-Islam, Unit 2: Silk Road and Indian Ocean trade).
3. Topic portals: move the existing topic portals onto their unit's island. Don't place them in a grid. Scatter them along a winding path, each next to a landmark that fits its topic, with a floating name label that shows when the player walks near.
4. Each unit island has a return portal back to the hub.
5. Load each island as its own scene so only one island is in memory at a time (Chromebook performance).

Keep the existing art style, palette and tile size.

### Notes for job 1

The code: `src/scenes/HubScene.js`, `src/core/hubart.js` (`PORTALS`, `WALK_GATES`, the second `WALK` shelf is what to remove), `data/chapters/index.json`. Chapters return to the hub with `from: <portal id>`, so a chapter must bring me back to its own island and portal. `art` in HubScene and the `hub*` textures are cached: free an island's textures when leaving it.

Chapter placement: **3 chapters per unit** (my rule). In book order (confirmed). The island themes in my plan stay as written.

| Unit | Name | Chapters |
|---|---|---|
| 1 | The Global Tapestry | 1, 2, 3 |
| 2 | Networks of Exchange | 4, 5, 6 |
| 3 | Land-Based Empires | 7, 8, 9 |
| 4 | Transoceanic Interconnections | 10, 11, 12 |
| 5 | Revolutions | 13, 14, 15 |
| 6 | Consequences of Industrialization | 16, 17, 18 |
| 7 | Global Conflict | 19, 20, 21 |
| 8 | Cold War and Decolonization | 22, 23, 24 (only 22 is built) |
| 9 | Globalization | 25, 26, 27 (none built, locked) |

Chapters 28 to 30 have no unit yet. The Unit 3 boss goes on Unit 3 and Feudal Japan on Unit 2, unless I say otherwise.

Units 3 to 8 have chapters but no island yet. Until they get one, keep those portals open and show that unit's chapter list (like the old violet gate panel), so nothing becomes unreachable. Only Unit 9 is locked.

## Job 2: sound effects for every transition

Portal, time rift, boss fight start, door. Include the new hub and island portals, the time shard rifts, building doors (`src/core/doors.js`, `src/scenes/InteriorScene.js`) and area exits. Sounds are synthesized in `src/core/sfx.js`, keep it that way. The game starts muted until the player turns sound on.

## Testing notes from the last chat
- Test server: `python -m http.server 8081` in the worktree, open `http://localhost:8081/?test=1` in the built-in browser. After editing, `fetch(url, {cache:'reload'})` then reload.
- `window.timeRift` is the game. The pane is often hidden, so call `g.loop.sleep()` and `g.step(t, 32)` by hand, and keep each script under 45 seconds (poll for long ones).
- A "Welcome back" panel blocks the world when a save exists. After closing it, step with a time well past `performance.now()`.
- My play copy runs on port 8090 (copy of `index.html`, `src`, `assets`, `data`). Make a new copy and serve it on 8090 so my saves stay. Do not reload my tab, I do that.

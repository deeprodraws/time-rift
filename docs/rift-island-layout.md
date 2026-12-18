# Rift Island: what to do with the first version's buildings and people

Ideas only. No game code has changed. D picks before anything is built.

![now](rift-island/now.png)

## What is left over
The first hub (`c41e28b`) had one gate per chapter, so the pagoda stood by the Japan gate and the
mosque by the Muslim empires gate. Now there is one gate per unit, and both gardens are scenery
with no job. Nine people mostly say jokes and directions.

## A. Town of jobs (recommended first)
Keep both gardens and give every corner one reason to walk there.

![town](rift-island/town.png)

| Place | Job | People | Uses what already exists |
|---|---|---|---|
| Clock tower (north) | Home, story, tavern below | Keeper | tavern branch |
| Pagoda garden (west): the Dojo | Practice | Kenji: boss rematch. Ryokan: hints. Hana: tea and "the story so far" | "Boss only" and "Review" buttons |
| Mosque courtyard (east): the Archive | Collect | Chronicler: Codex book. Baki: reads your achievements out as bad poems | `progression` branch |
| Sky dock (south, new) | Play together | Hasan: dock guard, host or join a room. Ayla: sells figs, still no buyers | the room Lobby |
| Notice board | "Study this next" | Clock the cat sits on the weakest unit's gate | saved results |
| Arena stairs | Moved off the gate ring, beside the tower | | Knowledge Arena |

Cost: small to medium. Edits `src/core/islands.js` and `src/scenes/HubScene.js` (Code-1's lane).

## B. Wonder islets (recommended second)
Each unit gets a tiny floating islet with one landmark, chained to Rift Island. It is a grey ruin
until you beat that unit, then it lights up and someone from that era moves in.

![islets](rift-island/islets.png)

The landmarks in the sketch are placeholders borrowed from the unit islands (the pagoda is from
unit 7; unit 1 needs its own art). Final picks must come from the Stearns chapters.
Cost: medium to large. The camera has to pull back or the islets must hug the island.

## C. Send them home (smallest)
Move the pagoda and its people to the unit 2 island, the mosque and its people to unit 5. The hub
keeps only the tower, gates and stairs. Tidy, but emptier.

## Other ideas
- The cat's padlock: Clock the cat leads you to a hidden discovery after each unit.
- People gather at the clock tower and change their lines when a unit is beaten.

## Problems seen on the current island (not fixed)
- The mosque's marble court and the pagoda top run off the island edge.
- The arena stairs sit inside the gate ring, between two gates.
- Gate names do not match what is inside. Gates hold three chapters in book order, so gate 3
  "Land-Based Empires" holds ch7 to 9 and gate 5 "Revolutions" holds ch13 to 15.
- The Keeper and the notice board still say gate 9 is not open, but it now lists chapters.

## D. The clockwork wheel (added after D's note on A)
D: A keeps the first version's positions and ignores the gate ring. Here the island is rebuilt around
the ring: gates on the rim, clock tower in the middle, the two gardens as round courts inside the
wheel, arena stairs below the tower, sky dock behind the south gate. The jobs are the same as in A.

![wheel](rift-island/wheel.png)

The island is bigger, so the whole ring no longer fits one screen at the current zoom. The camera
would follow the player. Wonder islets (B) can still be added later.

## E. Same circle, three new buildings (current direction)
D liked the gate ring. The old three buildings copied units 1 to 3, which D does not want. A to D
above are dropped. The ring stays as it is, and the outskirts get three buildings that belong to the
Rift itself: moonstone, brass, midnight blue and violet light.

![rift buildings](rift-island/rift-buildings.png)

- **North, the Hourglass:** replaces the clock tower. Sand runs upward when you beat a boss. Door: tavern.
- **West, the Orrery Arena:** its own entrance to the Knowledge Arena, no longer through the tavern.
- **East, the Memory Tree:** door to the Codex. Each lantern lights as you restore a unit.

Sketch art only, not in the game. `rift-island/paint.js` holds the drawing code for whoever builds it.
The old villagers copied the same units and are left out; new Rift characters are still to be designed.

## F. The Astral Crossroads (D's chosen direction, 2026-12-17)
This replaces A to E. The island is one connected place, not three historical exhibits. The portal
ring stays central and each landmark has one clear purpose.

![astral crossroads](rift-island/astral-crossroads.webp)

- **North, Clocktower:** the island's identity and timekeeping.
- **West, Memory Tree:** direct Codex entrance.
- **East, Arena:** direct Knowledge Arena entrance, no longer hidden behind the tavern.
- **South, Tavern:** social hub, down the front stairs.

The picture is concept art, not game art. Open point: it still draws a pagoda behind the Memory Tree.

## Built (2026-12-17, branch `island-plan`)
F is in the game, without the pagoda. New art is in `src/core/crossroads.js`.

![built](rift-island/built.png)

## Built again from D's picture (2026-12-17, branch `island-revamp`)
D sent a new picture (`rift-island/reference.webp`) and chose to use the picture itself, so the island
is now cut from it. This replaces F.

![built again](rift-island/built2.png)

- `tools/build_rift_island.py` cuts the picture into `assets/rift/`. Walking areas, gate places and
  everything you can walk behind are lists at the top of that script. Change the script, run it, and
  never edit the files in `assets/rift/` by hand.
- `src/core/riftart.js` puts the pieces on screen and moves them: rifts, waterfall, pond, golden rings.
- Ten gates, three chapters each, clockwise from the south. Names and people are in `src/core/islands.js`.
- Doors: tavern down the front stairs, Arena north-east, Memory Tree (Codex) east, pagoda (achievements) west.
- Check it with `tools/shots/hub.mjs`.

### D's notes, done the same day
- People now use the sprites from the rest of the game. Only the cat is from the picture.
- The court has steps all the way round. `hub.mjs` walks off it between the gates and into every gate.
- The floor hourglass is a plain compass star.
- Calmer art: the script draws paving, court, steps and gates in the game's flat style, and the rest of the
  picture has less speckle and 72 colours. Keep new hub art this plain.

### D's second notes
- Gates are the colored portals again, the size of the chapter portals and turned to face the middle of the court.
  `src/core/unitgate.js` draws them. Gold trim, a jeweled shield, jewels in the arch and gold banded feet mark
  them as unit portals. Their feet are solid (`riftart.js`), not part of the walk mask.
- On this island you slide along edges instead of stopping (`slip` in `HubScene.js`).
- The notice board stands further back so you read it from the front. The bridge and the pagoda's garden are one
  open space. The way to the arena is about three times wider, so three trees and a hedge are gone.
- `QUICK=1` makes `hub.mjs` do only the walking test.

### The tavern's entrance
- D wants to walk straight down the front stairs and into the tavern, so you see the house from behind. Nothing may
  hang across the stairs: the sign is on an iron bracket to their right, with the mug on the same board.
- At the foot is a shaded stone landing, then a porch with a pitched roof over an open oak arch. Light falls out of it
  over the landing and the last steps. The runner is plum with dull gold, with no arrows.
- One lamp post each side. Barrels and a chalk board stand at the top, flower pots on the landing. A lantern swings
  over the door and sparks drift up (`riftart.js`).
- `tools/rift_tavern.py` draws the pieces. `build_rift_island.py` places them and adds 80 rows of cliff at the bottom,
  so the map is 836x550 now.
- The door is the whole width of the runner (`line` on the sign in `islands.js`), and the landing slants towards it.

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

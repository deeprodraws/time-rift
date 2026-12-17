# Cutscene style: painted pixel art

D approved this look on all five chapter 24 shots (2026-12-16). Match it in every cutscene you redo.
The order of work is in `docs/cutscene-ranking.md`. How shots run is in `docs/cutscene-guide.md`.

Look at these first: `src/cutscenes/ch24march.js`, `ch24blitz.js`, `ch24after.js`.

## What a finished shot has

1. **Sky with mood.** Four to six colours from top to horizon, heaped clouds or stars, a glow where the light is.
2. **Four depths.** Far (pale, hazy), middle, near, and something close to us at the edge of the picture.
3. **One light.** Decide where it stands before you paint. Edges that face it are warm, the other side is violet or navy, never black or grey. Shadows on the ground point away from it.
4. **Texture.** Brick courses, flagstones, rubble, roof tiles, cloth weave. No wall or floor in one flat colour.
5. **Buildings with depth.** Window recesses, sills, lintels, floor bands, cornices, and period detail. Side walls run to the vanishing point.
6. **Water that mirrors** the picture above it, if there is water. A flooded crater or a puddle counts.
7. **Small movement.** Flags, water, birds, smoke, lamps, ash, people. At least three things.
8. **Solid people.** About four heads tall, with faces and clothes. Never plain shapes, never rubber limbs.
9. **A face to care about** where the story allows it: one big close-up at the side, lit by the light of the shot.

Smoke and fire come from `smoke.js`. Do not change them.

## The shared painters: `src/cutscenes/scenery.js`

| Painter | What it paints |
|---|---|
| `sky(c, { cols, y1, stars, sun, clouds })` | Sky, stars, sun with its glow, heaped clouds |
| `glow`, `searchlight` | A soft light, a beam that thins as it climbs |
| `camera(vx, hy)` | The vanishing point. `cam.x(k, z)` and `cam.y(v, z)` place things at depth `z` |
| `sideWall(c, cam, { k, z0, z1, top, foot, paint })` | A wall running away along a street, in true perspective |
| `frontWall(c, { x, foot, w, h, s, paint })` | A wall facing us. `s` is its size, `haze` and `fog` push it back |
| `houseFront({ col, trim, foot, h, bay, floor, win, lost, lamp })` | The `paint` for both walls: a brick house. `win(i, j)` gives `dark`, `lit`, `fire`, `hole`, `board` or `sky` (see through) |
| `jagged(seed, deep, wide)` | Pass as `lost` for a bombed roofline |
| `ribbedDome`, `columns` | A dome lit point by point, a row of round columns |
| `paving`, `rubble` | Flagstones to the horizon, heaps of broken brick with shadows |
| `water(c, f, src, { y0, y1, glints })` | Live water. `src` is a `sheet()` with the picture above the waterline |
| `clothFlag`, `flagPole`, `FLAGS` | Flags with folds that catch the light. India, Ghana, Indonesia, Nigeria, Algeria |
| `person(c, x, y, h, o)` | One person, 24 to 100 pixels tall. Clothes, hats, arms, what they hold |
| `sheet`, `tone`, `hash` | A spare canvas, a remembered colour mix, a fixed random number |

Close-ups: `closeup.js` (`bigHead`, `sheetOf`, `strands`, `tones`). See `veteran` and `warden`.
Heroes: `heroParty` from `kit.js`, always full size, feet at about y 216.

The marching soldiers, the tribune and the stands are still inside `ch24march.js`. Move them to `scenery.js` if another shot needs them.

## Lighting a wall

Pass `lamp: (colour, u, up, z) => colour` to `houseFront`. First pull the whole wall toward the shadow colour, then add the light where it falls:

```js
const lamp = (t, u, up, z) => tone(tone(t, '#0c0a20', 0.42), '#ff8038', Math.max(0, (z - 1.2) * 0.12));
```

When the light changes during a shot, bake the walls twice and fade the second picture in. The rift's violet in `tear` works this way. Paint again anything that stands in front of those walls, or the lit walls will cover it.

## Rules learned the hard way

- The caption covers everything below about y 222. Titles cover the top 70 pixels for the first seconds. Keep faces, hands and the story between them.
- The slow zoom crops about 15 pixels from each side. Keep people and flags away from the edges.
- Do not use `setFlipX`. The preview page and the game place flipped pictures differently. Paint the mirrored version instead, as `warden` does, and remember that the light flips too.
- `poly` paints line by line, so it cannot be used with `destination-in`. Use a clip path.
- Headscarves need a pattern, or they look like long hair. Avoid yellow and pale brown ones.
- An arm raised in front must clear the face.
- Enlarge every picture and check the eyes, hands and edges before you show it.

## Speed

The game has to run on 4 GB school Chromebooks.

- Bake everything that stands still. One `A.bake` picture costs nothing per beat.
- Crowds move by swapping two to four baked pictures.
- Keep live layers to about four and join neighbours into one. Each is sent to the graphics chip again 12 times a second.
- In headless Chrome without a graphics chip the chapter 24 shots run at 8 to 12 frames a second. Already approved shots gave 6 to 21 in the same run. Nobody has tried them on a Chromebook yet.

## Facts

Content comes only from D's Stearns textbook, in our own words. Look the scene up first and list what it supports. Tell D about any detail that does not come from the book.

For chapter 24 the book supports: the 1940 air offensive and the bombing of London, the wrecked cities of 1945, and independence for India (1947), Indonesia, Ghana (1957), Nigeria and Algeria (1962). These details are general knowledge and not from the book: the dome, the warden's helmet, barrage balloons and the fireboat in `blitz`, the bucket line in `ruins`, the colours of the flags, and the building, uniforms and spectators in `march`. Party flags in `march` carry a plain disc on purpose.

## Taking pictures

Serve the folder with `python -m http.server 8177 --bind 127.0.0.1`, then open
`tools/cine.html?set=ch24&shot=blitz&t=5000`. Look at the start, the middle and the end of every shot, then play it in the real game.

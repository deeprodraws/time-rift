# Chapter style guide: every chapter is its own world

This overrides "copy chapter 16". Chapter 16 is a model for code structure only, never for looks, layout or games.

The test: put one screenshot from each chapter side by side. A player must know which is which without reading any text.

## Art: each chapter must have
1. **Its own ground and walls.** Do not ship the shared grass, sand and grey stone from `src/core/tiles.js` as is. In your own `art.js`, paint your own ground textures and wall faces over the baked map. Do not edit shared files.
2. **Its own palette.** Pick 5 main colours and a light colour. Write them at the top of `art.js`.
3. **Depth in layers, back to front:** ground with variation and wear, decals, cast shadows (one light direction, under every wall, building, tree, prop and person), tall objects with a lit side and a shaded side, things the hero walks behind, then a foreground layer and a light or weather overlay.
4. **Shape of its own.** Areas must differ in layout: heights, stairs, water, bridges, alleys, open fields. No repeated "wall across the top, path down the middle".
5. **Something that moves** in every area: smoke, rain, snow, waves, crowds, banners, machines.
6. **Its own people.** Clothes, hats, silhouettes and props that belong to that place. Not the same body with a new colour.
7. **Performance:** bake static layers into textures once. Few moving objects. It must run on a 4GB Chromebook.

## Minigames: fun first, and you learn by playing
- At least 3 of your games must be **new mechanics made for this chapter**, in `src/chapters/chN/games.js`. The shared templates (sort, lanes, order, match, spot, decide) may fill the rest, restyled.
- The action itself must be the history idea (managing, building, dodging, trading, negotiating, sneaking), not a quiz with decoration.
- Each needs: a clear goal in one line, something to lose, feedback on every move, rising difficulty, an instant retry, 30 to 90 seconds.
- Keyboard and mouse both work. Text large and on screen long enough to read.
- No two games in one chapter feel the same. Do not repeat a mechanic listed for another chapter below.

## Identity per chapter (history content still only from the textbook)
These are mood and play directions. Check every name, place and fact against your chapter, and drop anything the textbook does not support.

| Ch | World and mood | Signature game idea |
|----|----------------|---------------------|
| 17 | Soot, brick, gaslight, smog, gears. Orange glow on wet cobbles | Run a factory floor before it jams or the workers strike |
| 18 | Hot tropics against iron gunmetal. Palms, monsoon, steamships | Territory map: watch empires spread, hold a border |
| 19 | Bright plazas, adobe, mountain passes, coffee hills. Warm and festive | Lead a march over the mountains, manage supplies and morale |
| 20 | Fading gold, cracked tiles, dust, lantern dusk | Keep a cracking palace standing: choose which reform to prop up |
| 21 | Snow and iron for one half, cherry blossom and black ships for the other | Lay rail against the clock across two different landscapes |
| 22 | Mud, wire, grey sky, flares. Almost no colour | Survive a trench line, pass messages under fire |
| 23 | Jazz neon that turns to breadlines and drab posters | Ride a market boom, then cope with the crash |
| 24 | Blackout night, searchlights, rubble, ration stamps | Run a blackout and air raid watch |
| 25 | Glass, shipping containers, screens, cool blue | Route a global supply chain |
| 26 | A divided city: one side colour, one side grey, a wall | Sneak messages across the divide |
| 27 | Murals, markets, green hills, bold paint | Paint a mural by choosing what the movement stands for |
| 28 | Savanna, desert and river light, radio towers, independence flags | Build a new nation's budget under pressure |
| 29 | Red banners, rice terraces, new skylines | Balance a village harvest against a plan's quotas |
| 30 | Summit halls, maps, tension at dusk | Negotiation table: read faces, trade, avoid walkout |

## Before you report
State in one line each: your palette, your ground and wall treatment, your moving things, and your new games.

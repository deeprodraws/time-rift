# Time Rift art style

One look for every chapter. The buildings in chapters 4 and 6 to 14 already
come close. The market stalls, fences, paving and small props in the shared
tile painter (src/core/tiles.js) do not: they are flat colour with no shadow,
no outline and no texture. This guide and the kit in `assets/kit/` fix that.

Preview of the kit as a market street: `docs/art-kit-preview.png`.

## The rules

1. **Grid and scale.** Everything sits on the 16 px tile grid. Heroes are
   32x32, so a door is 16 wide and about 24 tall, a market counter reaches a
   hero's waist, and a one-storey house is about 3 tiles tall with its roof.
2. **One light, top-left.** Light comes from the upper left on every map.
   Tops are brightest, left faces are mid, right and south faces are darkest.
   Never light a prop from the right.
3. **Shadows fall lower-right, in one colour.** All shadows use the same
   purple-black, `rgba(24,12,48,a)`, the colour tiles.js already uses. Three kinds:
   - *contact shadow*: a soft oval under anything that stands on the ground
     (props, people, trees). Use `shadow_ell_8` to `shadow_ell_48`.
   - *cast shadow*: walls and roofs throw a shadow one tile at most, to the
     south and east. Same length everywhere on a map.
   - *ambient occlusion*: a 1 to 2 px dark band where a wall meets the ground
     and under eaves and awnings.
4. **Hue-shifted colour ramps.** Each material has a 6-step ramp. Darks drift
   toward cool purple, lights drift toward warm yellow. Never darken by adding
   black or lighten by adding white. The ramps live in `tools/artkit/px.py`.
5. **Outlines on objects, not on ground.** Props, buildings and people get a
   1 px outline in `#120a18` (the same LINE the chapter art.js files use).
   Ground tiles (grass, paving, sand, water) get no outline, so the ground
   reads as one surface.
6. **Texture in clusters, no dithering.** Texture is small clumps of 2 to 4
   pixels (grass blades, stone cracks, wood grain, brick rows). Keep the
   middle of a surface quiet and put more detail near edges and corners.
   No checkerboard dithering.
7. **Layering.** A good prop has at least three layers: what is behind (dark
   interior, wall), the object itself, and what hangs over it (awning, eave,
   leaves) with its own shadow on the layer below. Flat prop = one layer.
8. **Edges between grounds.** Where path meets grass, use the grass lip
   overlays (`edge_grass_*`) so grass slightly overhangs the path with a thin
   shadow. Where land meets water, use `shore_*`: a bank face with shadow on
   the north side, shallow water and foam on the south side.
9. **Water moves.** Water and shores have 2 frames (`water_0/1`,
   `shore_*_0/1`), swapped every 600 ms. tiles.js already paints a second
   water canvas, so this fits the existing swap.

## Before and after (why the old stall looks flat)

The old `'N'` stall in tiles.js:374 is three stripes of colour on a box. It
has one value for the awning, one for the counter, no outline and no shadow,
so it looks like a sticker on the ground.

The kit stall (`stall_red_l` and friends) is built in layers: a dark
interior with goods hanging inside, a counter with a lit top edge, a plank
front, goods piled on top, an awning with creases and a lit fold, a
scalloped valance that throws shade on the goods, a contact shadow and a
cast shadow to the lower right. Same footprint, but it reads as an object.

The same idea applies to every fix: add the top face, add the shadow, add
one layer, and use the ramp instead of one flat colour.

## What is in the kit

`assets/kit/kit.json` lists every frame with its size, sheet and foot (the
pixel that touches the ground). Three atlases:

- **kit_terrain** (16x16 tiles): `grass_0-2`, `dirt_0-2`, `cobble_0-2`,
  `sand_0-2`, `flagstone_0-1`, `planks_0-1`, `edge_grass_n/s/w/e/nw/ne/sw/se`,
  `water_0/1`, `shore_n/s/w/e_0/1`.
- **kit_props**: `crate`, `crate_stack`, `barrel`, `sack`, `sack_grain`,
  `pot`, `amphora`, `jar_cream`, `rock_s/m/l`, `rock_m_moss`, `bush`,
  `bush_flower`, `tree_round`, `tree_pine`, `tree_cypress`, `tree_palm`,
  `fence_h/v/post/gate`, `wall_low_h/v/end`, `well`,
  `goods_fruit/fish/grain/spice/cloth/pots/rug`, and shadow overlays
  `shadow_ell_8..48`, `shadow_wall_s`, `shadow_wall_e`, `shadow_ao_s`.
- **kit_buildings**: whole houses in five styles, `house_<style>_s/m` for
  mudbrick, stone, timber, tile and east. Parts to build your own:
  `wall_<style>`, `wall_<style>_b`, `window_<style>`, `door_<style>`,
  `roof_terra/slate/thatch/east` and their `_eave` rows. Market stalls in
  five fabrics: `stall_<colour>_s` (2 tiles), `stall_<colour>_l` (3 tiles),
  `stall_tile_<colour>` (fits one map cell, for the old `'N'` code). City
  pieces: `city_wall`, `city_wall_b`, `city_tower`, `city_gate`,
  `bridge_h`, `bridge_v`, `dock_edge`, `dock_post`, `sea_wall`, `sea_wall_b`.

Which style fits which place: mudbrick for Mesopotamia, Egypt, Mali, Swahili
coast inland. Stone for Rome, Byzantium, Europe, Andes. Timber (plaster and
thatch) for northern Europe, Russia, rural scenes. Tile (plaster and terracotta)
for the Mediterranean, Islamic cities, Song China courtyards if you want a
warm look. East (dark tile with upturned eaves) for China, Japan, Korea.
Recolour by picking another style, not by tinting frames.

## How to use it in code

BootScene loads the three atlases from `assets/manifest.json` ("atlases").
Helpers are in `src/core/kit.js`:

```js
import { addKit, drawKit, drawKitEdges, kitVariant, hasKit } from '../core/kit.js';

// a sprite standing on the ground at (x, y), depth sorted by y
addKit(this, 'stall_red_l', x, y);

// paint a tile or prop onto a map canvas cell (px, py = cell top-left).
// anything taller than the cell goes on the "top" canvas, like tiles.js R()
drawKit(this, ctx, kitVariant('cobble', 3, tx, ty), px, py);
drawKit(this, ctx, 'fence_h', px, py, topCtx);
drawKitEdges(this, ctx, px, py, { u: true, l: false, d: false, r: true });
```

Two easy routes:

- **Chapters 4 and 6 to 14** build textures with `tex()/T()/S()` that skip a
  key that already exists. Swap a flat prop by pointing its placement at a
  kit frame, or by drawing the kit frame into that texture key.
- **Core tiles.js, ch1 tiles1.js, ch3 and ch5 painters** paint straight onto
  map canvases. Inside the painter, call `drawKit()` for that map code
  instead of the old rectangles, with a fallback to the old code if
  `hasKit()` is false.

Keep every chapter's history content the same: names, text, quiz items,
NPCs, where things are. Only the look changes.

## Swap these first (flattest now)

Worst first. Line numbers are on the all-chapters branch.

**Core tiles.js (used by most chapters, biggest win):**
`:374` 'N' stall, `:173` '_' paving (the most common tile, 850 to 2275 per
chapter), `:161` ',' path, `:527` 'W' fence (no shadow, not in the shadow
pass), `:537` '#' plaster wall, `:548` 'D' door, `:531` 'E' sea wall.

**Chapter 1 (tiles1.js):** `:373` N stall, `:353` W fence, `:311` '#'
mudbrick wall, `:323` D doorway, `:397` P reed house, `:317` '^' flat roof.

**Chapter 2:** uses painted PNG maps in assets/ch2. Check by eye, lower priority.

**Chapter 3 (art.js):** `:424` stall, `:349` gate, `:360` tower, `:311` boulder.

**Chapter 4:** `:420` c4_palisade_s, `:496` c4_well, roofs of `:456` c4_kura,
`:477` c4_stable, `:487` c4_armory.

**Chapter 5 (painter.js):** `:405` M hill, `:332` K rock, `:376` W fence,
`:381` O well, `:397` t tent.

**Chapter 6:** `:356` c6_lamp, `:331` c6_crane, `:340` c6_pit.
**Chapter 7:** `:413` c7_tree, `:564` c7_goldpile, `:504` c7_coralhouse.
**Chapter 8:** `:604` c8_ropebridge, `:409` c8_reeds, `:342` c8_dais, `:589` c8_terrace.
**Chapter 9:** `:535` c9_crane, `:367` c9_bollard, `:321` c9_crates.
**Chapter 10:** `:385` c10_anchor, `:377` c10_timber, `:391` c10_bollard, `:471` c10_orepile.
**Chapter 11:** `:496` c11_hut, `:311` c11_cottage, `:557` c11_court windows.
**Chapter 12:** `:369` c12_well, `:463` c12_canoe, `:471` c12_crates.
**Chapter 13:** `:390` stall(), `:520` c13_nets, `:277` c13_canoe.
**Chapter 14:** `:489` c14_fence, `:305` c14_furstall, `:272` c14_kwall, `:481` c14_well.

Already strong, leave for last: Rift Island hub, ch4 and ch6 to 14 buildings,
ch5 art.js buildings.

A prop the kit does not have (a crane, a canoe, a dais) should be redrawn in
the chapter's own code using these rules: top face, left lit, right dark,
outline, contact shadow, cast shadow, one extra layer.

## Rebuilding or adding to the kit

The kit is generated by Python scripts in `tools/artkit/` (needs Pillow).

```
cd tools/artkit
python3 pack.py ../../assets/kit                      # rebuild the atlases
python3 preview.py ../.. ../../docs/art-kit-preview.png  # rebuild the preview
```

`px.py` holds the palette, ramps, light direction and shading helpers.
`terrain.py`, `props.py`, `buildings.py` and `structures.py` each draw one
group. Add a new frame by writing a function there and adding it to that
file's `build()`.

## Sources studied

These were read to learn technique only. Nothing was copied or traced.

- Slynyrd, Pixelblog 43, top-down tiles part 2:
  https://slynyrd.com/blog/2023/3/26/pixelblog-43-top-down-tiles-part-2
  (shadows one tile max and the same length on all walls, seamless base
  tiles with trimmed edge overlays, layered partial textures, two-frame water)
- Slynyrd, Pixelblog 6, light and shadow:
  https://www.slynyrd.com/blog/2018/6/15/pixelblog-6-light-and-shadow
  (pick one light source first, cast shadows away from it)
- Slynyrd, Pixelblog 1, colour palettes:
  https://www.slynyrd.com/blog/2018/1/10/pixelblog-1-color-palettes
  (hue-shifted ramps)
- Liberated Pixel Cup style guide:
  https://lpc.opengameart.org/static/LPC-Style-Guide/build/styleguide.html
  (tops brighter than sides, outlines in a darker local colour, shadows toward
  purple and highlights toward yellow, sparse centres, drop shadows on props,
  no dithering)
- xDasher devlog, light and depth:
  https://pixel-beef.itch.io/xdasher/devlog/192949/4-things-we-did-to-add-light-and-depth-to-our-pixel-art-game
  (painted shadows plus drop shadows, rim light)

# Swapping in your own sprites

Everything on screen is placeholder pixel art generated in `src/core/textures.js`.
You replace it **without touching code**:

1. Put a PNG in `assets/sprites/`.
2. List it in `assets/manifest.json` under the sprite's key.

```json
{
  "images": {
    "knight": "sprites/knight.png",
    "boss": "sprites/boss.png"
  }
}
```

Any key that is not in the manifest keeps its placeholder, so you can swap one
sprite at a time.

| Key      | Used for                         | Placeholder size | Notes |
|----------|----------------------------------|------------------|-------|
| `knight` | Knight hero                      | 16 x 16          | Drawn at 1x, 2x and 3x |
| `archer` | Archer hero                      | 16 x 16          | |
| `mage`   | Mage hero                        | 16 x 16          | |
| `healer` | Healer hero                      | 16 x 16          | |
| `boss`   | Default boss                     | 64 x 64          | Keep it under ~80 px tall |
| `emperor`, `lord`, `monk`, `farmer`, `samurai`, `regent`, `mongol` | Story characters (cutscenes and overworld) | 16 x 16 | A chapter's `sprite` fields can name any key in the manifest, so you can add new characters |
| `wisp`   | Overworld enemy                  | 12 x 9           | |
| `shard`  | Overworld collectible            | 7 x 10           | |
| `gate`   | Rift gate to the boss            | 24 x 32          | |
| `soul`   | The heart you move while dodging | 9 x 8            | Hit radius is ~4 px from the centre |
| `bullet` | Dodge-phase bullet               | 6 x 6            | |
| `arrow`  | Archer's arrow                   | 10 x 3           | Must point right |

Tips

- Export PNGs at their real pixel size (a 16 x 16 sprite is a 16 x 16 file). The
  game scales by whole numbers, so do not pre-scale.
- Free packs that fit this style: Kenney "Tiny Dungeon" and "1-Bit Pack"
  (https://kenney.nl/assets, CC0).
- Overworld ground tiles and cutscene backgrounds are painted in code
  (`src/core/tiles.js`, `src/core/backdrops.js`) and are not swappable through
  the manifest yet.
- **A different boss per chapter:** add an extra key to the manifest, e.g.
  `"boss-unit4": "sprites/boss-unit4.png"`, then set
  `"boss": { "name": "...", "sprite": "boss-unit4" }` in that chapter's JSON.

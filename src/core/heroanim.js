// The heroes walk in 8 directions. Each hero has a sheet, hero_<cls>_8, made by
// tools/import_heroes.py: 8 rows (east, south-east, south, south-west, west,
// north-west, north, north-east) by 5 columns (standing, then 4 walking frames).

const COLS = 5, STEP_MS = 130;

// Which of the 8 rows a movement (dx, dy) faces. Screen y points down.
export const dirOf = (dx, dy) => (Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) + 8) % 8;
export const DIR_SOUTH = 2;

// The sheet for a hero, or null when there is none (older art).
export const sheetFor = (scene, key) => (scene.textures.exists(key + '_8') ? key + '_8' : null);

// The frame to show: standing still, or walking for walkMs so far.
export const heroFrame = (dir, walkMs) => dir * COLS + (walkMs > 0 ? 1 + (Math.floor(walkMs / STEP_MS) % 4) : 0);

// Chapter 19 art: every church, palace, ship, camp, estate, prop and person in
// The Consolidation of Latin America, painted in code at boot (no image files).
//
// Light comes from the top left. Every building casts a soft shadow to its
// lower right, has lit and shaded faces, a shadow band under its eaves and
// some texture (adobe, plaster, tiles, planks, stone). A dark outline goes
// round the solid parts the way it does on the people.
import { paintPeople } from '../../core/people.js';

// ---------------------------------------------------------------- palette
// Warm and festive. Five main colours and a light.
export const PAL = {
  terra: '#c4623a',   // roof tile and plaza clay
  sun: '#e8a83c',     // ochre walls, marigolds
  adobe: '#e6c99a',   // mud brick and limewash
  coffee: '#3f7a4a',  // coffee leaf and jungle
  sky: '#2f8aa8',     // glazed tile and water
  light: '#ffe9b0',   // late afternoon
};

// ---------------------------------------------------------------- colour

function rgb(hex) { const n = parseInt(hex.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
function hexOf(r, g, b) { const c = v => Math.max(0, Math.min(255, Math.round(v))); return '#' + ((1 << 24) | (c(r) << 16) | (c(g) << 8) | c(b)).toString(16).slice(1); }
// k < 0: into shadow, cooler and a little purple. k > 0: into light, warmer.
function sh(hex, k) {
  const [r, g, b] = rgb(hex);
  if (k < 0) { const f = 1 + k * 0.32; return hexOf(r * f * 0.95, g * f * 0.92, b * f * 1.04 + 6 * -k); }
  const t = k * 0.28;
  return hexOf(r + (255 - r) * t, g + (244 - g) * t, b + (214 - b) * t * 0.8);
}
// a repeatable "random" so every painting comes out the same
function hash(x, y, s = 0) { let h = (x * 374761393 + y * 668265263 + s * 2147483647) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967295; }

// ---------------------------------------------------------------- painter

const LINE = '#120a18', SHADE = '#1a0c2a';

function tex(scene, key, w, h, paint, o = {}) {
  if (scene.textures.exists(key)) return;
  const t = scene.textures.createCanvas(key, w, h), c = t.getContext();
  const R = (col, x, y, ww = 1, hh = 1) => { if (ww <= 0 || hh <= 0) return; c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(ww), Math.round(hh)); };
  const A = (col, a, x, y, ww = 1, hh = 1) => { c.globalAlpha = a; R(col, x, y, ww, hh); c.globalAlpha = 1; };
  const E = (col, cx, cy, rx, ry, a = 1) => {
    c.globalAlpha = a;
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry;
      if (dx * dx + dy * dy <= 1) { c.fillStyle = col; c.fillRect(x, y, 1, 1); }
    }
    c.globalAlpha = 1;
  };
  const api = { R, A, E, c, w, h };
  Object.assign(api, kit(api));
  paint(api);
  if (!o.noLine) outline(c, w, h);
  t.refresh();
}

// Solid pixels next to empty ones get a dark rim. Soft things (shadows, glows)
// are left alone, so they melt into the ground.
function outline(c, w, h) {
  const img = c.getImageData(0, 0, w, h), d = img.data;
  const solid = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 230;
  const pts = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (solid(x, y)) continue;
    if (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1)) pts.push(x, y);
  }
  c.fillStyle = LINE;
  for (let i = 0; i < pts.length; i += 2) c.fillRect(pts[i], pts[i + 1], 1, 1);
}

// Building parts shared by many pictures.
function kit({ R, A, E }) {
  const k = {};
  // a soft shadow cast to the lower right
  k.cast = (x, y, w, h) => { E(SHADE, x + w / 2 + 4, y, w / 2 + 2, h, 0.22); E(SHADE, x + w / 2 + 3, y, w / 2 - 4, h * 0.7, 0.16); };
  // a flat block, lit at the top and left, dark at the bottom and right
  k.block = (col, x, y, w, h) => {
    R(col, x, y, w, h);
    R(sh(col, 1), x, y, w, 1); R(sh(col, 0.5), x, y + 1, 1, h - 1);
    R(sh(col, -1), x + w - 1, y + 1, 1, h - 1); R(sh(col, -1.4), x, y + h - 1, w, 1);
  };
  // texture: speckles of a lighter and darker shade
  k.grain = (col, x, y, w, h, n = 0.12, s = 1) => {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const r = hash(x + i, y + j, s);
      if (r < n / 2) R(sh(col, -0.6), x + i, y + j); else if (r > 1 - n / 2) R(sh(col, 0.6), x + i, y + j);
    }
  };
  // plaster or adobe wall: shadow band under the eaves, a darker right end, a stained foot
  k.wall = (col, x, y, w, h, eave = 3) => {
    k.block(col, x, y, w, h); k.grain(col, x + 1, y + 1, w - 2, h - 2, 0.1, 3);
    A(SHADE, 0.35, x, y, w, eave); A(SHADE, 0.18, x, y + eave, w, 2);
    A(SHADE, 0.16, x + w - Math.max(3, Math.round(w * 0.12)), y, Math.max(3, Math.round(w * 0.12)), h);
    A('#5a3a22', 0.18, x, y + h - 3, w, 3);
  };
  k.planks = (col, x, y, w, h, vertical = true) => {
    k.block(col, x, y, w, h);
    if (vertical) for (let i = x + 3; i < x + w - 1; i += 4) { R(sh(col, -0.8), i, y + 1, 1, h - 2); R(sh(col, 0.4), i + 1, y + 1, 1, h - 2); }
    else for (let j = y + 3; j < y + h - 1; j += 4) { R(sh(col, -0.8), x + 1, j, w - 2, 1); R(sh(col, 0.4), x + 1, j + 1, w - 2, 1); }
    k.grain(col, x + 1, y + 1, w - 2, h - 2, 0.08, 5);
  };
  k.bricks = (col, x, y, w, h) => {
    k.block(col, x, y, w, h);
    for (let j = 0; j < h - 1; j += 4) {
      R(sh(col, -0.9), x + 1, y + j + 3, w - 2, 1);
      for (let i = (j / 4) % 2 ? 3 : 7; i < w - 1; i += 8) R(sh(col, -0.9), x + i, y + j, 1, 3);
    }
    k.grain(col, x + 1, y + 1, w - 2, h - 2, 0.06, 11);
  };
  // courses of cut stone
  k.stone = (col, x, y, w, h) => {
    k.block(col, x, y, w, h);
    for (let j = y + 2; j < y + h - 1; j += 5) {
      R(sh(col, -0.8), x + 1, j + 4, w - 2, 1);
      for (let i = x + ((j - y) % 10 ? 2 : 6); i < x + w - 2; i += 8) { R(sh(col, -0.8), i, j, 1, 4); R(sh(col, 0.5), i + 1, j, 4, 1); }
    }
  };
  // a door: open (dark, with warm light on the sill) or panelled
  k.door = (x, y, w, h, col = '#6a3e24', open = false) => {
    if (open) { R('#1c1020', x, y, w, h); A('#ffb050', 0.4, x + 1, y + h - 4, w - 2, 3); R(sh(col, -0.5), x - 1, y - 1, w + 2, 1); return; }
    k.planks(col, x, y, w, h); R(sh(col, -1.5), x + Math.floor(w / 2), y, 1, h);
    R('#e8b84a', x + Math.floor(w / 2) + 1, y + Math.floor(h / 2), 1, 1);
  };
  // an arched opening
  k.arch = (x, y, w, h, col = '#1c1020') => {
    const r = w / 2;
    for (let j = 0; j < h; j++) {
      const inset = j < r ? Math.round(r - Math.sqrt(Math.max(0, r * r - (r - j) * (r - j)))) : 0;
      R(col, x + inset, y + j, w - inset * 2, 1);
    }
  };
  // a shuttered or glazed window with a sill and a glint
  k.win = (x, y, w, h, frame = '#f4f1e8', glass = '#3a4a6a') => {
    R(frame, x, y, w, h); R(glass, x + 1, y + 1, w - 2, h - 2);
    R(frame, x + Math.floor(w / 2), y + 1, 1, h - 2);
    A('#cfe8ff', 0.55, x + 1, y + 1, 1, h - 2);
    R(sh(frame, -1), x - 1, y + h, w + 2, 1);
  };
  // a pitched roof of clay tiles: lit at the top, in shade at the eave
  k.tiles = (col, x, y, w, h, o = {}) => {
    const top = o.top ?? 0.8;
    for (let j = 0; j < h; j++) {
      const t = j / Math.max(1, h - 1), inset = Math.round((1 - t) * w * (1 - top) / 2);
      const x0 = x + inset, x1 = x + w - inset;
      const base = t < 0.35 ? sh(col, 0.7) : t < 0.7 ? col : sh(col, -0.7);
      R(base, x0, y + j, x1 - x0, 1);
      for (let i = x0 + 1 + (j % 2); i < x1 - 1; i += 3) R(sh(base, -0.9), i, y + j, 1, 1);
      if (j % 3 === 1) for (let i = x0 + 2; i < x1 - 1; i += 3) R(sh(base, 0.8), i, y + j, 1, 1);
      R(sh(base, 0.9), x0, y + j, 1, 1); R(sh(base, -1.6), x1 - 1, y + j, 1, 1);
    }
    R(sh(col, -1.6), x, y + h - 1, w, 1);
    A(SHADE, 0.3, x + 2, y + h, w - 4, 2);
  };
  // a round column with a base and a capital
  k.column = (col, x, y, h, w = 4) => {
    R(col, x, y, w, h); R(sh(col, 0.9), x, y, 1, h); R(sh(col, -1.1), x + w - 1, y, 1, h);
    R(sh(col, 0.4), x - 1, y, w + 2, 2); R(sh(col, -0.6), x - 1, y + h - 2, w + 2, 2);
  };
  k.steps = (col, x, y, w, n = 3) => { for (let i = 0; i < n; i++) { R(sh(col, 0.5 - i * 0.4), x - i * 2, y + i * 2, w + i * 4, 2); R(sh(col, -1), x - i * 2, y + i * 2 + 1, w + i * 4, 1); } };
  // a bushy clump of leaves: dark underside, lit crown
  k.bush = (col, cx, cy, rx, ry) => {
    E(sh(col, -1), cx + 1, cy + 1, rx, ry); E(col, cx, cy, rx, ry); E(sh(col, 0.8), cx - rx * 0.3, cy - ry * 0.35, rx * 0.5, ry * 0.45);
  };
  // a striped flag on a pole (plain bands of colour)
  k.flag = (x, y, cols, len = 9) => { R('#5a3622', x, y, 1, 12); cols.forEach((c, i) => { R(c, x + 1, y + i * 2, len, 2); R(sh(c, -0.7), x + len, y + i * 2, 1, 2); }); };
  return k;
}

const STONE = '#b8a888', TIMBER = '#7a5232', DARKWOOD = '#5a3622', PLASTER = '#efe6d2', TERRA = '#b2532e',
  ADOBE = '#c99a6a', RED = '#b8312a', GOLDC = '#e8b84a', IRON = '#3a3a46', SAIL = '#ece2c8', BRICK = '#9a4a32',
  LEAF = '#4a8a3a', DKLEAF = '#2f6a3a', CANVAS = '#d8cdb0';

// ---------------------------------------------------------------- shared big shapes

// A neoclassical public building: steps, a row of columns, a pediment, wings with tall windows.
function neoclassic(scene, key, wallCol, roofCol, flagCols, crest) {
  tex(scene, key, 176, 100, p => {
    const { R, A, cast, wall, column, steps, door, win, tiles, flag } = p;
    cast(16, 95, 150, 6);
    wall(wallCol, 12, 44, 152, 48, 4);
    // the wings
    for (const x of [20, 36, 130, 146]) { win(x, 54, 8, 14, '#f4f1e8', '#3a4a6a'); win(x, 74, 8, 10, '#f4f1e8', '#3a4a6a'); }
    R(sh(wallCol, -0.8), 12, 70, 152, 1); R(sh(wallCol, 0.7), 12, 71, 152, 1);
    tiles(roofCol, 8, 34, 160, 11, { top: 0.94 });
    // the portico: a pediment on six columns, in front of a dark porch
    R('#24182a', 56, 48, 64, 44); A('#ffb050', 0.18, 56, 78, 64, 14);
    door(80, 62, 16, 30, DARKWOOD);
    for (let x = 56; x <= 116; x += 12) column('#f1ece0', x, 46, 46, 4);
    R('#f1ece0', 52, 40, 72, 6); R(sh('#f1ece0', 0.9), 52, 40, 72, 1); R(sh('#f1ece0', -1), 52, 45, 72, 1);
    for (let j = 0; j < 16; j++) { const half = Math.round(36 * (j + 1) / 16); R(j < 5 ? sh('#f1ece0', 0.6) : '#f1ece0', 88 - half, 24 + j, half * 2, 1); R(sh('#f1ece0', -1), 88 + half - 1, 24 + j, 1, 1); }
    R(sh('#f1ece0', -0.8), 62, 38, 52, 1);
    if (crest) { p.E(crest, 88, 33, 4, 3.5); p.E(sh(crest, 0.9), 87, 32, 1.5, 1.5); }
    steps(STONE, 58, 92, 60, 3);
    if (flagCols) flag(88, 6, flagCols, 11);
    A(SHADE, 0.25, 120, 46, 6, 46);
  });
}

// A sailing ship seen side on. Hull from x0 to x1 at the waterline wl.
function hull(p, col, x0, x1, wl, ht, o = {}) {
  const { R, A } = p;
  const sternH = o.stern || 10, bowH = o.bow || 6;
  for (let x = x0; x < x1; x++) {
    const u = (x - x0) / (x1 - x0);
    const top = wl - ht - (u < 0.18 ? Math.round(sternH * (1 - u / 0.18)) : u > 0.85 ? Math.round(bowH * (u - 0.85) / 0.15) : 0);
    const bot = wl + (u < 0.08 || u > 0.92 ? 0 : 3);
    R(col, x, top, 1, bot - top);
    R(sh(col, 0.8), x, top, 1, 1);
    R(sh(col, -1.1), x, bot - 2, 1, 2);
  }
  for (let y = wl - ht + 3; y < wl; y += 3) R(sh(col, -0.7), x0 + 4, y, x1 - x0 - 8, 1);
  if (o.stripe) { R(o.stripe, x0 + 3, wl - ht + 1, x1 - x0 - 6, 2); R(sh(o.stripe, 0.8), x0 + 3, wl - ht + 1, x1 - x0 - 6, 1); }
  if (o.ports) for (let x = x0 + 12; x < x1 - 10; x += 8) { R('#f4e8a8', x, wl - ht + 5, 2, 2); R('#1a1018', x, wl - ht + 7, 2, 1); }
  A('#ffffff', 0.5, x0 + 2, wl + 2, x1 - x0 - 4, 1);
  A('#0a1a2a', 0.25, x0 + 4, wl + 4, x1 - x0 - 8, 3);
}
function squareSail(p, col, cx, y, w, h) {
  const { R } = p;
  for (let j = 0; j < h; j++) {
    const belly = Math.round(Math.sin(j / h * Math.PI) * 2);
    const x0 = cx - w / 2 - belly, x1 = cx + w / 2 + belly;
    for (let x = Math.round(x0); x < x1; x++) {
      const u = (x - x0) / (x1 - x0);
      R(u < 0.3 ? sh(col, 0.6) : u > 0.75 ? sh(col, -0.7) : col, x, y + j, 1, 1);
    }
    if (j % 6 === 5) R(sh(col, -0.5), Math.round(x0) + 1, y + j, Math.round(x1 - x0) - 2, 1);
  }
  R(DARKWOOD, cx - w / 2 - 2, y - 1, w + 4, 1);
}
function mast(p, x, y, h) { const { R } = p; R(DARKWOOD, x, y, 2, h); R(sh(DARKWOOD, 0.8), x, y, 1, h); }

// ---------------------------------------------------------------- Mexico (1810 and 1867)

function paintMexico(scene) {
  const T = (key, w, h, fn, o) => tex(scene, key, w, h, fn, o);

  // The parish church: a plastered front, a carved doorway, a bell tower with a dome.
  T('c19_church', 144, 112, p => {
    const { R, A, E, cast, wall, arch, steps, stone, win } = p;
    cast(14, 107, 122, 6);
    // the nave
    wall(PLASTER, 34, 46, 76, 58, 4);
    // a curved gable over the front
    for (let j = 0; j < 18; j++) { const half = Math.round(38 * Math.sqrt(1 - Math.pow((17 - j) / 18, 2))); R(j < 6 ? sh(PLASTER, 0.6) : PLASTER, 72 - half, 30 + j, half * 2, 1); R(sh(PLASTER, -1), 72 + half - 1, 30 + j, 1, 1); }
    R(sh(PLASTER, -0.9), 34, 47, 76, 1);
    R(GOLDC, 71, 18, 2, 12); R(GOLDC, 68, 21, 8, 2); R(sh(GOLDC, 1), 71, 18, 1, 12);
    // the carved stone doorway
    stone('#c9a878', 58, 62, 28, 42);
    arch(64, 72, 16, 32); A('#ffb050', 0.3, 66, 96, 12, 8);
    E('#3a4a6a', 72, 54, 4, 4); E('#cfe8ff', 71, 53, 1.5, 1.5); R('#c9a878', 67, 49, 10, 1);
    win(42, 70, 8, 14, '#c9a878'); win(94, 70, 8, 14, '#c9a878');
    // the bell tower on the left, with a little tiled dome
    wall(sh(PLASTER, -0.15), 14, 30, 24, 74, 3);
    arch(21, 38, 10, 14); R(GOLDC, 24, 43, 4, 5); R(sh(GOLDC, -1), 24, 47, 4, 1); R(sh(GOLDC, 1), 24, 43, 1, 4);
    R(sh(PLASTER, -0.8), 12, 56, 28, 2); R(sh(PLASTER, 0.8), 12, 28, 28, 2);
    win(22, 68, 6, 10, '#c9a878');
    for (let j = 0; j < 12; j++) { const half = Math.round(11 * Math.sqrt(1 - Math.pow((11 - j) / 12, 2))); R(j < 4 ? sh(TERRA, 0.7) : TERRA, 26 - half, 16 + j, half * 2, 1); R(sh(TERRA, -1.2), 26 + half - 2, 16 + j, 2, 1); }
    R(GOLDC, 25, 9, 2, 7); R(GOLDC, 23, 11, 6, 2);
    // a low wing on the right with a clay tile roof
    wall(ADOBE, 108, 66, 26, 38, 3); p.tiles(TERRA, 104, 56, 34, 11, { top: 0.85 }); p.door(116, 84, 10, 20, DARKWOOD);
    steps(STONE, 60, 104, 24, 3);
    A(SHADE, 0.22, 38, 46, 5, 58);
  });

  // An adobe house: thick mud walls, roof beams poking out, a blue door, a string of chillies.
  T('c19_adobe', 80, 56, p => {
    const { R, A, cast, wall, door, win } = p;
    cast(8, 52, 64, 4);
    wall(ADOBE, 8, 18, 64, 34, 3);
    R(sh(ADOBE, 0.6), 6, 14, 68, 5); R(sh(ADOBE, 1), 6, 14, 68, 1); R(sh(ADOBE, -1), 6, 18, 68, 1);
    for (let x = 12; x < 70; x += 9) { R(DARKWOOD, x, 21, 3, 3); R(sh(DARKWOOD, 0.9), x, 21, 3, 1); A(SHADE, 0.3, x + 1, 24, 3, 2); }
    door(34, 30, 12, 22, '#2f6a8a');
    win(14, 30, 10, 10, DARKWOOD, '#24182a'); win(56, 30, 10, 10, DARKWOOD, '#24182a');
    for (let i = 0; i < 5; i++) R(i % 2 ? RED : '#d6532e', 50, 28 + i * 2, 2, 2);
    p.E('#a8743a', 26, 48, 3, 4); p.E(sh('#a8743a', 0.8), 25, 46, 1.2, 1.5);
  });

  // A patch of maize: tall stalks with tassels and fat cobs.
  T('c19_corn', 48, 30, p => {
    const { R, E } = p;
    E(SHADE, 24, 28, 22, 2.5, 0.2);
    for (let i = 0; i < 9; i++) {
      const x = 4 + i * 5, top = 4 + (hash(i, 3) * 6 | 0), col = i % 2 ? LEAF : '#5a9a3a';
      R(sh(col, -0.6), x + 1, top, 1, 26 - top); R(col, x, top + 1, 1, 25 - top);
      R(col, x - 2, top + 6, 2, 1); R(sh(col, 0.8), x - 3, top + 7, 2, 1); R(col, x + 2, top + 10, 2, 1); R(sh(col, -0.8), x + 3, top + 11, 2, 1);
      R(GOLDC, x, top - 2, 2, 3); R('#f4d27a', x, top - 2, 1, 1);
      if (i % 3 === 1) { R('#f4d27a', x + 2, top + 13, 2, 4); R(GOLDC, x + 3, top + 14, 1, 3); }
    }
  });

  // A maguey: a rosette of thick grey-green blades.
  T('c19_maguey', 16, 20, p => {
    const { R, E } = p, c = '#5a8a7a';
    E(SHADE, 8, 18, 7, 2, 0.22);
    for (const [x, y, w, h, k] of [[7, 4, 2, 14, 0.6], [4, 7, 2, 11, 0.9], [10, 7, 2, 11, -0.6], [1, 11, 3, 6, 0.9], [12, 11, 3, 6, -0.9]]) { R(sh(c, k), x, y, w, h); R(sh(c, k + 0.8), x, y, 1, h); }
    R('#e8dcc0', 7, 3, 1, 1); R('#e8dcc0', 4, 6, 1, 1); R('#e8dcc0', 11, 6, 1, 1);
  });

  // A tuft of dry grass and wild flowers, laid on the ground.
  T('c19_tuft', 16, 10, p => {
    const { R } = p;
    for (let i = 0; i < 6; i++) { const x = 1 + i * 2.4, h = 3 + (hash(i, 9) * 4 | 0); R(i % 2 ? '#7a9a4a' : '#9aa85a', x, 9 - h, 1, h); }
    R('#f4d27a', 4, 3, 1, 1); R('#e8802e', 10, 2, 1, 1); R('#f4f1e8', 13, 5, 1, 1);
  }, { noLine: true });

  // The government building where the president works.
  neoclassic(scene, 'c19_palace', PLASTER, TERRA, null, GOLDC);

  // The president's desk, set out on the paving: papers, an inkwell and a lamp.
  T('c19_desk', 48, 30, p => {
    const { R, E, planks } = p;
    E(SHADE, 26, 28, 20, 2.5, 0.22);
    planks(TIMBER, 6, 12, 36, 6, false); R(sh(TIMBER, 1), 6, 12, 36, 1);
    R(DARKWOOD, 8, 18, 3, 10); R(DARKWOOD, 37, 18, 3, 10); R(sh(DARKWOOD, -1), 10, 18, 1, 10); R(sh(DARKWOOD, -0.6), 11, 20, 26, 2);
    R('#f4f1e8', 12, 9, 8, 3); R('#d8cdb0', 12, 11, 8, 1); R('#f4f1e8', 22, 10, 7, 2); R(RED, 26, 10, 2, 2);
    R('#22202e', 32, 8, 3, 4); R('#f4f1e8', 34, 3, 1, 6);
    R(GOLDC, 38, 5, 2, 7); E('#ffe08a', 39, 4, 2, 2); E('#ffe08a', 39, 4, 4, 4, 0.25);
  });

  // The wall on the Hill of Bells: old adobe with a buttress, stones and prickly pear.
  T('c19_hillwall', 144, 44, p => {
    const { R, A, E, cast, wall, bush } = p;
    cast(8, 41, 130, 4);
    wall(ADOBE, 6, 12, 132, 28, 2);
    for (let x = 6; x < 138; x += 12) { R(sh(ADOBE, 0.6), x, 8, 8, 5); R(sh(ADOBE, 1), x, 8, 8, 1); R(sh(ADOBE, -0.8), x + 7, 9, 1, 4); }
    for (const x of [30, 78, 118]) { wall(sh(ADOBE, -0.2), x, 14, 8, 26, 1); A(SHADE, 0.25, x + 8, 16, 3, 24); }
    A('#f4f1e8', 0.35, 44, 16, 26, 10); A('#f4f1e8', 0.35, 92, 20, 18, 8);    // patches of old whitewash
    for (const [x, y] of [[14, 36], [56, 38], [104, 37]]) { E('#8a8478', x, y, 4, 3); E(sh('#8a8478', 0.9), x - 1, y - 1, 1.5, 1); }
    bush('#4a8a5a', 130, 34, 6, 6); bush('#4a8a5a', 124, 28, 4, 5); R(RED, 126, 23, 2, 2); R(RED, 133, 28, 2, 2);
  });

  // A bell hung in a wooden frame.
  T('c19_bell', 32, 44, p => {
    const { R, E } = p;
    E(SHADE, 18, 42, 12, 2.5, 0.22);
    R(DARKWOOD, 5, 6, 3, 36); R(DARKWOOD, 24, 6, 3, 36); R(sh(DARKWOOD, 0.9), 5, 6, 1, 36); R(sh(DARKWOOD, -1), 26, 6, 1, 36);
    R(TIMBER, 2, 4, 28, 4); R(sh(TIMBER, 1), 2, 4, 28, 1); R(sh(TIMBER, -1), 2, 7, 28, 1);
    R('#3a2a22', 15, 8, 2, 3);
    E('#c9963a', 16, 18, 6, 7); R('#c9963a', 9, 22, 14, 4); R(sh('#c9963a', -1), 9, 25, 14, 1);
    E('#f4d27a', 13.5, 15, 1.5, 3); R(sh('#c9963a', -1.2), 19, 14, 2, 10); R('#3a2a22', 15, 26, 2, 3);
  });

  // A village chapel: a small plain front with a bell gable.
  T('c19_chapel', 80, 84, p => {
    const { R, A, cast, wall, arch, steps, win } = p;
    cast(10, 80, 62, 5);
    wall(PLASTER, 12, 34, 56, 44, 3);
    wall(PLASTER, 28, 12, 24, 24, 2);
    arch(35, 17, 10, 12); R(GOLDC, 38, 21, 4, 5); R(sh(GOLDC, 1), 38, 21, 1, 4);
    R(GOLDC, 39, 2, 2, 10); R(GOLDC, 36, 5, 8, 2);
    p.tiles(TERRA, 8, 28, 22, 8, { top: 0.9 }); p.tiles(TERRA, 50, 28, 22, 8, { top: 0.9 });
    p.stone('#c9a878', 30, 46, 20, 32); arch(34, 52, 12, 26); A('#ffb050', 0.3, 36, 70, 8, 8);
    win(18, 50, 6, 12, '#c9a878'); win(56, 50, 6, 12, '#c9a878');
    steps(STONE, 32, 78, 16, 2);
  });
}

// ---------------------------------------------------------------- the Andes

function paintAndes(scene) {
  const T = (key, w, h, fn, o) => tex(scene, key, w, h, fn, o);

  // A campaign tent of patched canvas, its flap tied back.
  T('c19_tent', 48, 40, p => {
    const { R, A, E } = p;
    E(SHADE, 27, 38, 22, 3, 0.22);
    for (let j = 0; j < 28; j++) {
      const half = Math.round(3 + j * 0.72);
      for (let x = 24 - half; x < 24 + half; x++) {
        const u = (x - (24 - half)) / (half * 2);
        R(u < 0.42 ? sh(CANVAS, 0.5) : u > 0.7 ? sh(CANVAS, -0.9) : CANVAS, x, 8 + j, 1, 1);
      }
    }
    for (let j = 12; j < 36; j += 6) A('#8a7a5a', 0.5, 12, j, 24, 1);
    for (let j = 0; j < 16; j++) R('#24182a', 22 - Math.round(j * 0.25), 20 + j, 4 + Math.round(j * 0.5), 1);
    A('#ffb050', 0.35, 20, 32, 8, 4);
    R(DARKWOOD, 23, 3, 2, 6); R(RED, 25, 3, 6, 3); R(sh(RED, -0.8), 30, 3, 1, 3);
    R(DARKWOOD, 3, 34, 1, 4); R(DARKWOOD, 44, 34, 1, 4); A('#8a7a5a', 0.8, 4, 34, 5, 1); A('#8a7a5a', 0.8, 39, 34, 5, 1);
  });

  // A camp fire with a pot on it.
  T('c19_fire', 16, 22, p => {
    const { R, E } = p;
    E('#ff8a2a', 8, 16, 9, 6, 0.18);
    R(DARKWOOD, 2, 18, 12, 2); R(TIMBER, 4, 16, 8, 2); R(sh(TIMBER, -1), 4, 19, 9, 1);
    E('#ff8a2a', 8, 13, 4, 5); E('#ffe08a', 8, 14, 2, 3); R('#ffffff', 8, 14, 1, 2);
    R(IRON, 5, 5, 6, 4); R('#7a7a88', 5, 5, 6, 1); R(IRON, 3, 2, 1, 16); R(IRON, 12, 2, 1, 16); R(IRON, 3, 2, 10, 1);
  }, { noLine: true });

  // A field gun on its carriage, with a pile of shot.
  T('c19_cannon', 48, 28, p => {
    const { R, E } = p;
    E(SHADE, 26, 26, 20, 2.5, 0.22);
    R(TIMBER, 8, 16, 26, 4); R(sh(TIMBER, 1), 8, 16, 26, 1); R(sh(TIMBER, -1), 8, 19, 26, 1);
    R('#8a6a2a', 10, 9, 30, 6); R('#c9a850', 10, 9, 30, 2); R(sh('#8a6a2a', -1), 10, 14, 30, 1); R('#8a6a2a', 6, 8, 5, 8); R('#1a1018', 39, 10, 2, 4);
    E(DARKWOOD, 16, 19, 7, 7); E(TIMBER, 16, 19, 5, 5); E(IRON, 16, 19, 1.5, 1.5); R(sh(TIMBER, -1), 16, 14, 1, 10); R(sh(TIMBER, -1), 11, 19, 10, 1);
    for (const [x, y] of [[38, 23], [42, 23], [40, 20]]) { E(IRON, x, y, 2, 2); R('#7a7a88', x - 1, y - 1, 1, 1); }
  });

  // The army's packs and kegs, stacked for the crossing.
  T('c19_packs', 48, 30, p => {
    const { R, E, block, grain, planks } = p;
    E(SHADE, 26, 28, 21, 2.5, 0.22);
    for (const [x, y, c] of [[3, 14, '#8a6a4a'], [18, 15, '#a8845a'], [10, 4, '#9a7a52']]) {
      block(c, x, y, 16, 12); grain(c, x + 1, y + 1, 14, 10, 0.16, x); R(DARKWOOD, x + 4, y, 2, 12); R(DARKWOOD, x + 10, y, 2, 12); R('#e8b84a', x + 4, y + 5, 2, 2);
    }
    planks('#7a5232', 35, 12, 10, 15); R(IRON, 35, 15, 10, 1); R(IRON, 35, 23, 10, 1); E(sh('#7a5232', 0.7), 40, 12, 5, 1.5);
  });

  // Two pack mules, loaded and roped.
  T('c19_mules', 80, 44, p => {
    const { R, E } = p;
    E(SHADE, 42, 41, 34, 3, 0.22);
    const mule = (x, col) => {
      E(col, x + 14, 24, 12, 7); E(sh(col, 0.7), x + 11, 21, 6, 3); E(sh(col, -0.9), x + 16, 28, 9, 3);
      for (const lx of [5, 9, 19, 23]) { R(col, x + lx, 28, 2, 11); R(sh(col, -1), x + lx + 1, 28, 1, 11); R('#2a1c18', x + lx, 38, 2, 2); }
      R(col, x + 23, 14, 5, 10); E(col, x + 28, 14, 5, 4); R(sh(col, 0.8), x + 24, 14, 1, 8);
      R(col, x + 25, 7, 2, 5); R(col, x + 28, 6, 2, 6); R('#f4f1e8', x + 31, 15, 2, 2); R('#1a1018', x + 29, 12, 1, 1);
      R('#2a1c18', x + 1, 20, 2, 9);
      // the load
      R('#a8845a', x + 6, 10, 16, 9); R(sh('#a8845a', 0.9), x + 6, 10, 16, 1); R(sh('#a8845a', -1), x + 6, 18, 16, 1);
      R(DARKWOOD, x + 10, 10, 1, 9); R(DARKWOOD, x + 17, 10, 1, 9); R(RED, x + 6, 19, 16, 2); R('#d8cdb0', x + 9, 6, 10, 4); R(sh('#d8cdb0', -0.8), x + 9, 9, 10, 1);
    };
    mule(2, '#7a5a42'); mule(40, '#5a4636');
  });

  // The army's banner on a staff, planted in the stones.
  T('c19_banner', 16, 44, p => {
    const { R, E } = p;
    E(SHADE, 8, 42, 6, 2, 0.22);
    R(DARKWOOD, 3, 2, 2, 40); R(sh(DARKWOOD, 0.9), 3, 2, 1, 40); R(GOLDC, 2, 0, 4, 3);
    for (let j = 0; j < 14; j++) { const w = 10 - (j > 10 ? (j - 10) * 2 : 0); R(j < 5 ? '#8ab8e0' : j < 9 ? '#f4f1e8' : '#8ab8e0', 5, 4 + j, w, 1); }
    R(sh('#8ab8e0', -0.9), 14, 4, 1, 10); R(GOLDC, 9, 10, 2, 2);
    E('#8a8478', 5, 41, 3, 2); E('#a8a294', 10, 42, 2, 1.5);
  });

  // A drift of old snow among the rocks, laid on the ground.
  T('c19_snow', 48, 18, p => {
    const { E } = p;
    E('#c8d4e4', 24, 11, 22, 6, 0.9); E('#f4f8ff', 21, 9, 18, 4.5); E('#ffffff', 16, 8, 8, 2.5); E('#a8b8d0', 34, 14, 9, 2, 0.7);
    E('#8a8478', 40, 6, 3, 2.5); E('#a8a294', 39, 5, 1.5, 1);
  }, { noLine: true });
}

// ---------------------------------------------------------------- Buenos Aires

function paintPort(scene) {
  const T = (key, w, h, fn, o) => tex(scene, key, w, h, fn, o);

  // The customhouse, where the port's money is collected.
  neoclassic(scene, 'c19_customs', '#e4d8c4', '#5a6070', ['#8ab8e0', '#f4f1e8', '#8ab8e0'], null);

  // A tall town house in the European fashion: shutters, iron balconies, a mansard roof.
  const house = (key, wallCol, awning) => T(key, 112, 80, p => {
    const { R, A, cast, wall, win, door } = p;
    cast(12, 76, 90, 5);
    wall(wallCol, 14, 22, 84, 54, 3);
    R(sh(wallCol, 0.8), 12, 46, 88, 2); R(sh(wallCol, -1), 12, 48, 88, 1);
    for (let x = 22; x < 92; x += 18) {
      win(x, 28, 8, 14); R('#3a6a5a', x - 3, 28, 3, 14); R('#3a6a5a', x + 8, 28, 3, 14); R(sh('#3a6a5a', -1), x + 10, 28, 1, 14);
      R(IRON, x - 4, 42, 16, 1); for (let i = x - 4; i < x + 12; i += 3) R(IRON, i, 39, 1, 3);
    }
    for (const x of [22, 76]) win(x, 54, 10, 14);
    if (awning) {
      p.arch(42, 52, 28, 24); A('#ffb050', 0.4, 46, 62, 20, 14);
      R('#5a3622', 50, 66, 4, 6); R('#f4f1e8', 49, 64, 6, 2); R('#5a3622', 60, 66, 4, 6); R('#f4f1e8', 59, 64, 6, 2);
      for (let i = 0; i < 9; i++) { R(i % 2 ? awning : '#f4f1e8', 38 + i * 4, 48, 4, 5); R(sh(i % 2 ? awning : '#f4f1e8', -0.9), 38 + i * 4, 52, 4, 1); }
    } else door(48, 54, 16, 22, '#3a2a22');
    // the mansard roof with two dormers
    for (let j = 0; j < 14; j++) { const inset = Math.round((13 - j) * 0.5); R(j < 4 ? sh('#4a5262', 0.7) : j < 10 ? '#4a5262' : sh('#4a5262', -0.7), 10 + inset, 9 + j, 92 - inset * 2, 1); }
    for (let x = 14; x < 100; x += 4) R(sh('#4a5262', -0.9), x, 11, 1, 11);
    R(sh('#4a5262', -1.5), 10, 22, 92, 1); A(SHADE, 0.3, 14, 23, 84, 3);
    for (const x of [30, 70]) { R(wallCol, x, 8, 12, 12); R(sh(wallCol, 0.9), x, 8, 12, 1); R('#3a4a6a', x + 3, 11, 6, 8); R('#cfe8ff', x + 3, 11, 1, 8); R('#4a5262', x - 1, 6, 14, 2); }
    R(BRICK, 86, 2, 6, 8); R(sh(BRICK, -1), 91, 2, 1, 8); R('#3a2a22', 85, 1, 8, 2);
  });
  house('c19_townhouse', '#d8c8a8', null);
  house('c19_cafe', '#e0b89a', '#b8312a');

  // A gas street lamp.
  T('c19_lamp', 16, 40, p => {
    const { R, E } = p;
    E(SHADE, 9, 38, 5, 1.5, 0.22);
    R(IRON, 7, 10, 2, 28); R('#6a6a78', 7, 10, 1, 28); R(IRON, 5, 36, 6, 2); R(IRON, 6, 20, 4, 1);
    E('#ffe08a', 8, 6, 7, 7, 0.22); R(IRON, 4, 2, 8, 1); R(IRON, 5, 9, 6, 1);
    R('#ffe08a', 5, 3, 6, 6); R('#fff8d0', 7, 4, 2, 4); R(IRON, 5, 3, 1, 6); R(IRON, 10, 3, 1, 6); R(IRON, 7, 0, 2, 2);
  });

  // A steamship: black iron hull, white upper works, a tall funnel and a plume of smoke.
  T('c19_steamer', 176, 88, p => {
    const { R, A, E } = p;
    E('#c8c8d0', 96, 10, 14, 7, 0.4); E('#e0e0e8', 112, 6, 10, 5, 0.35); E('#c8c8d0', 126, 9, 7, 4, 0.25);
    mast(p, 34, 22, 46); mast(p, 142, 26, 42);
    R('#3a2a22', 26, 34, 18, 1); R('#3a2a22', 134, 36, 18, 1);
    for (let i = 0; i < 20; i++) { A('#3a2a22', 0.7, 35 + i * 2, 24 + i * 2, 1, 1); A('#3a2a22', 0.7, 141 - i * 2, 28 + i * 2, 1, 1); }
    // funnel
    R('#2a2a34', 80, 18, 12, 36); R('#4a4a58', 80, 18, 3, 36); R('#1a1a22', 89, 18, 3, 36); R(RED, 80, 24, 12, 5); R(sh(RED, 0.8), 80, 24, 3, 5); R('#1a1a22', 79, 16, 14, 3);
    // upper works
    R('#f1ece0', 52, 50, 74, 14); R(sh('#f1ece0', 0.9), 52, 50, 74, 1); R(sh('#f1ece0', -1), 52, 63, 74, 1); A(SHADE, 0.2, 114, 50, 12, 14);
    for (let x = 56; x < 122; x += 8) { R('#3a4a6a', x, 54, 4, 5); R('#cfe8ff', x, 54, 1, 5); }
    R('#f1ece0', 60, 42, 26, 9); R('#3a4a6a', 63, 44, 20, 4); R('#cfe8ff', 63, 44, 2, 4); R(sh('#f1ece0', -1), 58, 41, 30, 2);
    R('#e8802e', 100, 44, 14, 5); R(sh('#e8802e', -1), 100, 48, 14, 1); R('#3a2a22', 106, 40, 1, 5);
    for (let x = 20; x < 156; x += 6) R('#c8c8d0', x, 60, 1, 5);
    R('#c8c8d0', 20, 60, 136, 1);
    hull(p, '#22222c', 8, 168, 80, 15, { stern: 3, bow: 6, stripe: RED, ports: true });
    R('#f4f1e8', 150, 66, 10, 2);
  });

  // A sailing ship of the old kind: three masts and square sails.
  T('c19_sailship', 144, 100, p => {
    const { R, flag } = p;
    mast(p, 44, 14, 70); mast(p, 76, 8, 76); mast(p, 104, 22, 62);
    squareSail(p, SAIL, 45, 18, 28, 20); squareSail(p, SAIL, 45, 44, 32, 20);
    squareSail(p, SAIL, 77, 12, 32, 22); squareSail(p, SAIL, 77, 40, 38, 24);
    squareSail(p, SAIL, 105, 28, 24, 18);
    flag(76, 0, ['#2f8a4a', GOLDC, '#2f8a4a'], 8);
    hull(p, '#5a3a24', 10, 134, 90, 15, { stern: 12, bow: 8, stripe: '#f4f1e8', ports: true });
    R(DARKWOOD, 128, 72, 14, 2);
  });

  // Crates of beef packed in ice and sawdust.
  T('c19_beefcrates', 48, 32, p => {
    const { R, E, planks } = p;
    E(SHADE, 26, 30, 21, 2.5, 0.22);
    for (const [x, y] of [[2, 16], [22, 16], [12, 2]]) {
      planks('#a87a4a', x, y, 20, 14, false); R(DARKWOOD, x + 2, y + 2, 16, 1);
      R('#f4f1e8', x + 6, y + 5, 8, 5); R(RED, x + 8, y + 6, 4, 3); R('#f4c8b8', x + 9, y + 7, 2, 1);
    }
    R('#cfe8ff', 12, 0, 20, 2); R('#ffffff', 14, 0, 6, 1);
  });

  // Bales of wool, bound with iron hoops.
  T('c19_woolbales', 48, 30, p => {
    const { R, E, block, grain } = p;
    E(SHADE, 26, 28, 21, 2.5, 0.22);
    for (const [x, y] of [[2, 14], [24, 14], [13, 2]]) {
      block('#ece6d8', x, y, 22, 13); grain('#ece6d8', x + 1, y + 1, 20, 11, 0.2, x);
      R(IRON, x + 6, y, 1, 13); R(IRON, x + 15, y, 1, 13); R('#2f5fa8', x + 9, y + 4, 4, 4);
    }
  });

  // A cattle pen: a rail fence and three steers.
  T('c19_cattle', 80, 44, p => {
    const { R, E } = p;
    E(SHADE, 42, 41, 36, 3, 0.22);
    const steer = (x, y, col) => {
      E(col, x + 12, y + 8, 11, 6); E(sh(col, 0.8), x + 9, y + 5, 6, 2.5); E(sh(col, -0.9), x + 14, y + 11, 8, 2.5);
      for (const lx of [4, 8, 16, 20]) { R(col, x + lx, y + 11, 2, 8); R(sh(col, -1), x + lx + 1, y + 11, 1, 8); }
      E(col, x + 24, y + 5, 4, 4); R('#f4f1e8', x + 22, y, 1, 3); R('#f4f1e8', x + 27, y, 1, 3); R('#f4f1e8', x + 22, y, 6, 1); R('#1a1018', x + 25, y + 4, 1, 1); R('#f4c8b8', x + 26, y + 7, 2, 1);
      R(col, x, y + 5, 2, 7);
    };
    steer(6, 6, '#7a4a2a'); steer(40, 4, '#3a2a22'); steer(24, 16, '#c9a878');
    for (const y of [26, 33]) { R(TIMBER, 2, y, 76, 2); R(sh(TIMBER, 1), 2, y, 76, 1); }
    for (let x = 2; x < 80; x += 15) { R(DARKWOOD, x, 22, 3, 20); R(sh(DARKWOOD, 0.9), x, 22, 1, 20); }
  });
}

// ---------------------------------------------------------------- Rio de Janeiro

function paintRio(scene) {
  const T = (key, w, h, fn, o) => tex(scene, key, w, h, fn, o);

  // The emperor's palace.
  neoclassic(scene, 'c19_ipalace', '#e8d48a', TERRA, ['#2f8a4a', GOLDC, '#2f8a4a'], '#2f8a4a');

  // The big house of a coffee estate: a long veranda, blue shutters, a hipped tile roof.
  T('c19_fazenda', 144, 84, p => {
    const { R, A, cast, wall, win, door, tiles, column, steps } = p;
    cast(12, 80, 124, 5);
    R(STONE, 12, 70, 120, 8); R(sh(STONE, 0.8), 12, 70, 120, 1); R(sh(STONE, -1), 12, 77, 120, 1);
    for (let x = 18; x < 128; x += 10) R(sh(STONE, -0.8), x, 71, 1, 6);
    wall('#f4f1e8', 14, 30, 116, 40, 5);
    for (let x = 22; x < 122; x += 16) { if (x === 70) continue; win(x, 40, 8, 16, '#2f5fa8'); R('#2f5fa8', x - 3, 40, 3, 16); R(sh('#2f5fa8', -1), x + 8, 40, 3, 16); }
    door(66, 42, 14, 28, '#2f5fa8');
    A(SHADE, 0.22, 14, 34, 116, 10);
    for (let x = 14; x <= 126; x += 16) column('#f4f1e8', x, 34, 36, 3);
    R(TIMBER, 14, 62, 116, 1); for (let x = 16; x < 130; x += 3) R(TIMBER, x, 62, 1, 8);
    tiles(TERRA, 6, 10, 132, 22, { top: 0.62 });
    R(BRICK, 100, 4, 7, 10); R(sh(BRICK, -1), 106, 4, 1, 10);
    steps(STONE, 62, 78, 22, 2);
  });

  // A row of coffee bushes heavy with red cherries.
  T('c19_coffee', 48, 28, p => {
    const { R, E, bush } = p;
    E(SHADE, 25, 26, 22, 2.5, 0.22);
    for (const [x, y, r] of [[9, 15, 8], [24, 13, 9], [39, 15, 8]]) {
      R(DARKWOOD, x - 1, y + 4, 2, 8);
      bush(DKLEAF, x, y, r, r - 1); bush(LEAF, x - 2, y - 3, r * 0.6, r * 0.5);
      for (let i = 0; i < 7; i++) { const a = hash(x, i, 4) * 6.28, d = hash(x, i, 6) * (r - 2); R(i % 3 ? RED : '#e8602e', x + Math.cos(a) * d, y + Math.sin(a) * d * 0.8, 2, 2); }
    }
  });

  // Sacks of coffee, sewn shut and stencilled.
  T('c19_sacks', 48, 30, p => {
    const { R, E } = p;
    E(SHADE, 26, 28, 21, 2.5, 0.22);
    for (const [x, y, c] of [[10, 20, '#c9a870'], [26, 20, '#b8986a'], [38, 21, '#c9a870'], [18, 11, '#d8b880'], [31, 12, '#c9a870']]) {
      E(c, x, y, 8, 5.5); E(sh(c, 0.8), x - 2, y - 2, 4, 2); E(sh(c, -0.9), x + 2, y + 3, 5, 2);
      R('#5a3622', x - 2, y - 1, 5, 1); R('#5a3622', x - 1, y + 1, 3, 1); R(sh(c, -1.2), x + 6, y - 4, 2, 2);
    }
  });

  // Coffee beans spread to dry on a brick yard, laid on the ground.
  T('c19_beans', 48, 24, p => {
    const { R, A } = p;
    A('#b8785a', 0.9, 2, 2, 44, 20); A('#d89a7a', 0.9, 2, 2, 44, 1); A('#7a4a3a', 0.9, 2, 21, 44, 1);
    for (let x = 2; x < 46; x += 8) A('#7a4a3a', 0.4, x, 2, 1, 20);
    for (let j = 4; j < 20; j++) for (let i = 5; i < 43; i++) { const r = hash(i, j, 21); if (r < 0.42) R(r < 0.14 ? '#3a2418' : r < 0.3 ? '#5a3a22' : '#7a4a2a', i, j, 1, 1); }
    R(TIMBER, 30, 6, 12, 1); R(TIMBER, 41, 4, 1, 5);
  }, { noLine: true });
}

// ---------------------------------------------------------------- Panama

function paintPanama(scene) {
  const T = (key, w, h, fn, o) => tex(scene, key, w, h, fn, o);

  // The engineers' office: a wooden house on posts with screens and a tin roof.
  T('c19_office', 112, 72, p => {
    const { R, A, cast, planks, win, door, flag } = p;
    cast(12, 68, 90, 5);
    for (let x = 16; x < 98; x += 16) { R(DARKWOOD, x, 60, 3, 8); R(sh(DARKWOOD, -1), x + 2, 60, 1, 8); }
    A(SHADE, 0.45, 16, 62, 82, 6);
    planks('#d8d0b8', 14, 26, 86, 36, false);
    A(SHADE, 0.3, 14, 26, 86, 5);
    for (const x of [22, 78]) { win(x, 36, 12, 12, '#f4f1e8', '#4a5a4a'); for (let i = x + 2; i < x + 11; i += 2) R('#6a7a6a', i, 37, 1, 10); }
    door(48, 36, 14, 26, '#3a6a5a');
    R(TIMBER, 12, 58, 90, 3); R(sh(TIMBER, 1), 12, 58, 90, 1);
    for (let x = 14; x < 100; x += 4) R(TIMBER, x, 50, 1, 8);
    R(TIMBER, 12, 50, 90, 1);
    for (let j = 0; j < 14; j++) { const inset = Math.round((13 - j) * 1.6); R(j < 4 ? '#b8c0c8' : j < 10 ? '#9aa2ac' : '#7a828c', 8 + inset, 12 + j, 98 - inset * 2, 1); }
    for (let x = 14; x < 102; x += 5) R('#6a727c', x, 16, 1, 10);
    R('#5a626c', 8, 25, 98, 1);
    R('#f4f1e8', 46, 30, 18, 4); R('#22202e', 48, 31, 14, 2);
    flag(96, 0, [RED, '#f4f1e8', RED, '#f4f1e8'], 10);
  });

  // A steam shovel on rails: boiler house, jib and a toothed bucket.
  T('c19_shovel', 80, 64, p => {
    const { R, A, E } = p;
    E(SHADE, 42, 61, 34, 3, 0.22);
    E('#c8c8d0', 22, 6, 7, 5, 0.4); E('#e0e0e8', 30, 3, 5, 3, 0.3);
    // rails and trucks
    R(IRON, 4, 58, 60, 2); for (const x of [10, 24, 38, 52]) { E('#2a2a34', x, 55, 4, 4); E('#6a6a78', x, 55, 1.5, 1.5); }
    R('#3a3a46', 6, 46, 54, 6); R('#5a5a68', 6, 46, 54, 1);
    // the boiler house
    R('#7a3a2a', 8, 20, 36, 26); R(sh('#7a3a2a', 0.9), 8, 20, 36, 1); R(sh('#7a3a2a', 0.5), 8, 21, 1, 25); R(sh('#7a3a2a', -1), 43, 21, 1, 25);
    for (let x = 12; x < 44; x += 5) R(sh('#7a3a2a', -0.8), x, 22, 1, 23);
    R('#24182a', 14, 28, 10, 9); A('#ff8a2a', 0.6, 15, 32, 8, 4); R('#f4f1e8', 30, 28, 8, 7); R('#3a4a6a', 31, 29, 6, 5);
    R('#4a4a58', 6, 16, 40, 5); R('#7a7a88', 6, 16, 40, 1);
    R('#2a2a34', 18, 4, 6, 13); R('#4a4a58', 18, 4, 2, 13); R('#1a1a22', 17, 3, 8, 2);
    // the jib
    for (let i = 0; i < 30; i++) { R('#c9963a', 44 + i, 30 - Math.round(i * 0.72), 2, 3); R('#f4d27a', 44 + i, 30 - Math.round(i * 0.72), 2, 1); }
    for (let i = 0; i < 30; i += 5) R('#8a6a2a', 45 + i, 31 - Math.round(i * 0.72), 1, 4);
    R('#3a3a46', 73, 8, 2, 28);
    // the bucket, with teeth and a load of rock
    R('#4a4a58', 64, 36, 14, 12); R('#7a7a88', 64, 36, 14, 1); R('#2a2a34', 76, 37, 2, 11);
    for (let x = 64; x < 78; x += 3) R('#c8c8d0', x, 48, 2, 3);
    E('#8a6a4a', 71, 35, 6, 3); E('#a8845a', 69, 34, 3, 1.5);
  });

  // A heap of rock and red earth dug out of the cut.
  T('c19_spoil', 48, 30, p => {
    const { R, E } = p;
    E(SHADE, 26, 28, 21, 2.5, 0.22);
    E('#9a5a3a', 24, 20, 20, 9); E('#b8744a', 20, 16, 12, 6); E('#7a4428', 30, 24, 13, 4);
    for (const [x, y, r] of [[12, 22, 4], [22, 12, 4], [33, 17, 5], [38, 24, 3], [27, 23, 3]]) { E('#8a8478', x, y, r, r - 1); E('#b8b2a4', x - 1, y - 1, r * 0.5, r * 0.4); E('#5a5650', x + 1, y + 1.5, r * 0.6, 1); }
    R('#7a5232', 40, 8, 1, 14); R('#7a7a88', 38, 6, 5, 4);
  });

  // A length of work railway, laid on the ground.
  T('c19_track', 128, 12, p => {
    const { R, A } = p;
    A('#7a6a58', 0.7, 0, 1, 128, 10);
    for (let x = 2; x < 128; x += 7) { R(DARKWOOD, x, 1, 3, 10); R(sh(DARKWOOD, 0.9), x, 1, 1, 10); }
    for (const y of [3, 8]) { R('#5a5a68', 0, y, 128, 1); R('#9a9aa8', 0, y - 1, 128, 1); }
  }, { noLine: true });
}

// ---------------------------------------------------------------- small things

function paintSmall(scene) {
  const S = (key, w, h, fn, o) => tex(scene, key, w, h, fn, o);
  S('c19_goal', 13, 11, ({ R }) => {
    R('#ffd75e', 0, 4, 7, 3);
    for (let c = 6; c <= 12; c++) { const h = 12 - c; R('#ffd75e', c, 5 - h, 1, 2 * h + 1); }
    R('#fff2b0', 1, 5, 9, 1);
  });
  // the gold ring painted on the ground where a load goes
  S('c19_ring', 36, 18, ({ c }) => {
    for (let y = 0; y < 18; y++) for (let x = 0; x < 36; x++) {
      const dx = (x + 0.5 - 18) / 17, dy = (y + 0.5 - 9) / 8, d = dx * dx + dy * dy;
      if (d <= 1 && d > 0.62) { c.fillStyle = d > 0.8 ? '#e8b84a' : '#ffe58a'; c.fillRect(x, y, 1, 1); }
      else if (d <= 0.62) { c.globalAlpha = 0.16; c.fillStyle = '#ffd75e'; c.fillRect(x, y, 1, 1); c.globalAlpha = 1; }
    }
  }, { noLine: true });
  // things you carry
  S('c19_pack', 14, 13, ({ R, block }) => { block('#9a7a52', 1, 2, 12, 10); R(DARKWOOD, 4, 2, 2, 10); R(DARKWOOD, 9, 2, 2, 10); R('#d8cdb0', 2, 0, 10, 3); R('#e8b84a', 4, 6, 2, 2); });
  S('c19_letter', 14, 10, ({ R }) => { R('#f4f1e8', 0, 0, 14, 10); R('#d8cdb0', 0, 9, 14, 1); R('#c9c0a8', 1, 1, 12, 1); R('#c9c0a8', 3, 3, 8, 1); R(RED, 6, 4, 3, 3); R('#ff8a7a', 6, 4, 1, 1); });
  S('c19_beef', 14, 12, ({ R, planks }) => { planks('#a87a4a', 0, 0, 14, 12, false); R('#f4f1e8', 3, 3, 8, 6); R(RED, 5, 4, 4, 4); R('#f4c8b8', 6, 5, 2, 1); });
  S('c19_sack', 13, 14, ({ R, E }) => { E('#c9a870', 6.5, 8, 6, 6); E(sh('#c9a870', 0.8), 4.5, 6, 2.5, 2); R('#c9a870', 5, 0, 4, 4); R('#5a3622', 4, 3, 6, 1); R('#5a3622', 4, 8, 5, 1); R('#5a3622', 5, 10, 3, 1); });
  // boss bullets: a cannonball, a coffee bean and a silver peso
  S('c19_ball', 9, 9, ({ E }) => { E(IRON, 4.5, 4.5, 4, 4); E('#7a7a88', 3.5, 3.5, 1.5, 1.5); });
  S('c19_bean', 9, 11, ({ E, R }) => { E('#6a3e24', 4.5, 5.5, 4, 5); E(sh('#6a3e24', 0.9), 3, 4, 1.5, 2); R('#2a1810', 4, 2, 1, 7); });
  S('c19_peso', 10, 10, ({ E, R }) => { E('#c9ccd6', 5, 5, 4.5, 4.5); E('#f4f6fa', 4, 4, 2, 2); E('#9a9ca8', 6, 6.5, 2.5, 1.5); R('#7a7c88', 4, 4, 2, 2); });
}

// ---------------------------------------------------------------- the boss

function paintBoss(scene) {
  // The Iron Caudillo: a strongman on horseback, cast in black iron by the rift.
  tex(scene, 'c19_caudillo', 64, 64, p => {
    const { R, E, A } = p, I = '#3a3a48', D = '#22222e', Hl = '#7a7a8c';
    E(SHADE, 32, 61, 26, 3, 0.35);
    // the horse
    E(I, 30, 40, 18, 9); E(Hl, 24, 35, 9, 3); E(D, 34, 45, 14, 4);
    for (const [x, h] of [[15, 16], [21, 14], [39, 14], [45, 16]]) { R(I, x, 44, 4, h); R(D, x + 3, 44, 1, h); R(Hl, x, 44, 1, h - 2); R('#1a1018', x - 1, 44 + h - 2, 6, 2); }
    R(I, 44, 22, 8, 16); R(Hl, 44, 22, 2, 14); E(I, 54, 22, 7, 5); R(I, 56, 24, 6, 5); R(Hl, 50, 18, 6, 1);
    R(I, 50, 13, 2, 6); R(I, 54, 12, 2, 6); R('#ff5d3a', 56, 21, 2, 2); R('#ffe08a', 56, 21, 1, 1);
    for (let i = 0; i < 6; i++) R(D, 42 + i, 20 + i * 3, 3, 4);        // the mane
    for (let i = 0; i < 7; i++) R(D, 10 - i * 0.5, 36 + i * 3, 3, 4);   // the tail
    A('#ff8a2a', 0.7, 60, 26, 3, 2);
    // the rider: a general's cocked hat with a plume, a green cloak and a sabre
    const CL = '#2f6a4a';
    R(CL, 22, 22, 18, 14); R(sh(CL, 0.9), 22, 22, 4, 14); R(sh(CL, -1), 36, 22, 4, 14); R(GOLDC, 22, 34, 18, 2);
    for (let i = 0; i < 6; i++) R(sh(CL, -0.6), 16 + i, 24 + i * 2, 6, 3);
    R(I, 26, 12, 10, 11); R(Hl, 26, 12, 2, 10); R(D, 34, 12, 2, 11); R(GOLDC, 26, 14, 10, 1); R(GOLDC, 30, 16, 2, 6);
    E(I, 31, 8, 5, 4.5); R('#ff5d3a', 29, 8, 2, 1); R('#ff5d3a', 33, 8, 2, 1);
    E(D, 31, 4, 10, 3.2); R(D, 22, 4, 18, 2); R(GOLDC, 23, 5, 16, 1); R(Hl, 24, 2, 6, 1);
    R('#f4f1e8', 31, 0, 2, 4); R('#f4f1e8', 33, 0, 2, 2); R(RED, 30, 3, 2, 2);
    R(I, 36, 16, 8, 3); R('#c8c8d6', 44, 2, 2, 17); R('#ffffff', 44, 2, 1, 14); R(GOLDC, 42, 17, 6, 2);
    A('#c9b8ff', 0.4, 43, 0, 4, 3);
  });
}

// ---------------------------------------------------------------- people

const WOOD = '#8a5230', W_ = '#f1ece0', INK = '#22202e';

// hats (people.js calls these with its own little painter)
function topHat(col = INK, band = '#6a6a78') {
  return (P, E, o, back, k) => { P(col, 8, -1, 8, 9); P(sh(col, 1.4), 8, -1, 2, 8, true); P(band, 8, 6, 8, 1, true); P(col, 5, 8, 14, 2); k.locks(); };
}
function bicorne(col = INK, trim = GOLDC) {
  return (P, E, o, back, k) => {
    E(col, 11.5, 5, 8, 4.2, false, 8); P(col, 3, 7, 18, 2); P(trim, 4, 8, 16, 1, true);
    if (!back) { P('#c8262c', 11, 3, 2, 2, true); P('#f4f1e8', 11, 2, 2, 1, true); }
    k.locks();
  };
}
function sombrero(col = '#d8b860', band = '#b8312a') {
  return (P, E, o, back, k) => { E(col, 11.5, 4, 3.6, 3.6); P(col, 8, 4, 8, 4); P(band, 8, 7, 8, 1, true); P(col, 1, 8, 22, 2); P(sh(col, -1), 2, 9, 20, 1, true); P(sh(col, 1), 2, 8, 8, 1, true); k.locks(); };
}
function kepi(col = '#2f4a7a', band = '#b8312a') {
  return (P, E, o, back, k) => { P(col, 7, 2, 10, 6); P(sh(col, 1.2), 7, 2, 10, 1, true); P(band, 7, 7, 10, 1, true); P('#1a1018', 7, 8, 12, 1); k.locks(); };
}
function boater(col = '#e8d8a0', band = '#22202e') {
  return (P, E, o, back, k) => { P(col, 8, 4, 8, 4); P(sh(col, 1), 8, 4, 8, 1, true); P(band, 8, 6, 8, 2, true); P(col, 4, 8, 16, 1); P(sh(col, -1), 4, 9, 16, 1); k.locks(); };
}

// things in the hand
const crossItem = P => { P(GOLDC, 21, 12, 1, 8); P(GOLDC, 19, 14, 5, 1); };
const letterItem = P => { P('#f4f1e8', 0, 19, 4, 3); P('#b8312a', 1, 20, 1, 1, true); };
const hoe = P => { P(WOOD, 21, 8, 1, 16); P(IRON, 19, 8, 3, 2); };
const basket = (P, E) => { E('#a8743a', 1.5, 21, 2.5, 2.5); P('#f4d27a', 0, 19, 4, 1, true); };
const spyglass = P => { P('#c9963a', 19, 14, 5, 2); P('#f4d27a', 19, 14, 5, 1, true); P('#22202e', 23, 14, 1, 2, true); };
const ledger = P => { P('#5a2a1e', 0, 18, 4, 6); P('#f4f1e8', 1, 19, 3, 4, true); };
const cup = P => { P('#f4f1e8', 0, 20, 3, 3); P('#5a3622', 0, 20, 3, 1, true); P('#f4f1e8', 3, 21, 1, 1); };
const lasso = P => { P('#c9a870', 20, 15, 3, 1); P('#c9a870', 19, 16, 1, 3); P('#c9a870', 23, 16, 1, 3); P('#c9a870', 20, 19, 3, 1); };
const guitar = (P, E) => { E('#b8743a', 21, 20, 2.5, 3); P('#5a3622', 21, 11, 1, 7); P('#22202e', 21, 20, 1, 1, true); };
const cane = P => { P('#22202e', 21, 12, 1, 12); P(GOLDC, 21, 11, 1, 2, true); };
const chalk = P => { P('#22202e', 0, 17, 4, 6); P('#f4f1e8', 1, 18, 2, 1, true); P('#f4f1e8', 1, 20, 2, 1, true); };
const pen = P => { P('#f4f1e8', 21, 11, 1, 6); P('#22202e', 21, 17, 1, 2); };
const chain = P => { P('#8a8a98', 0, 19, 1, 2); P('#8a8a98', 2, 19, 1, 2); P('#8a8a98', 1, 21, 1, 1); P('#8a8a98', 3, 21, 1, 1); };
const plans = P => { P('#cfe0f4', 0, 18, 4, 5); P('#2f5fa8', 1, 19, 2, 1, true); P('#2f5fa8', 1, 21, 3, 1, true); };
const spike = P => { P(WOOD, 21, 10, 1, 14); P(IRON, 19, 9, 5, 3); };
const crown = P => { P(GOLDC, 0, 19, 4, 3); P('#f4d27a', 0, 18, 1, 1); P('#f4d27a', 3, 18, 1, 1); P(RED, 1, 20, 2, 1, true); };

export const CAST = {
  // Mexico, 1810
  c19_hidalgo: { skin: 'tan', robe: '#22202e', hair: '#e8e4dc', collar: '#f4f1e8', sash: '#4a3a5a', item: crossItem },
  c19_creole: { skin: 'fair', tunic: '#3a5a4a', legs: '#e8dcc0', hat: topHat('#3a2a22', GOLDC), collar: '#f4f1e8', trim: GOLDC, moustache: '#3a2a22', item: cane, boots: '#2a1c18' },
  c19_sailor: { skin: 'dark', tunic: '#f1ece0', legs: '#2f4a7a', hat: 'band', hatCol: '#b8312a', hair: '#1a1018', sash: '#b8312a', item: 'staff' },
  c19_student: { skin: 'fair', tunic: '#5a2a3a', legs: '#3a3a52', hair: '#5a3a22', collar: '#f4f1e8', item: 'book', boots: '#2a1c18' },
  c19_official: { skin: 'fair', tunic: '#7a2030', legs: '#f1ece0', hat: bicorne(), collar: GOLDC, trim: GOLDC, beard: '#c9c9c9', item: 'scroll', boots: '#2a1c18' },
  c19_farmer: { skin: 'brown', tunic: '#f1ece0', legs: '#e8dcc0', hat: sombrero(), sash: '#b8312a', moustache: '#2a1c18', item: hoe },
  c19_townswoman: { skin: 'tan', robe: '#7a2f5a', hat: 'scarf', hatCol: '#2f5fa8', trim: '#e8b84a', item: basket },
  // The Andes, 1817
  c19_sanmartin: { skin: 'fair', tunic: '#22305a', legs: '#f1ece0', hat: bicorne(INK, GOLDC), collar: '#b8312a', trim: GOLDC, sash: '#f4f1e8', hair: '#2a1c18', item: 'sword', boots: '#1a1018' },
  c19_quarter: { skin: 'tan', tunic: '#5a4a3a', legs: '#3a3a52', hat: kepi('#22305a'), moustache: '#2a1c18', item: ledger, boots: '#2a1c18' },
  c19_scout: { skin: 'tan', tunic: '#7a3a2a', legs: '#3a3a52', hat: sombrero('#5a4636', '#c9a870'), vest: '#c9a870', moustache: '#2a1c18', item: spyglass, boots: '#2a1c18' },
  c19_porteno: { skin: 'fair', tunic: '#2a3a5a', legs: '#c9c0a8', hat: topHat(), collar: '#f4f1e8', moustache: '#5a3a22', item: ledger, boots: '#2a1c18' },
  c19_messenger: { skin: 'brown', tunic: '#b8582a', legs: '#5a4630', hat: sombrero('#c9a870', '#2f5fa8'), sash: '#f4d03f', item: letterItem, boots: '#2a1c18' },
  c19_chilean: { skin: 'tan', tunic: '#2f5fa8', legs: '#f1ece0', hat: kepi('#22202e', '#f4f1e8'), collar: '#b8312a', moustache: '#2a1c18', item: 'musket', boots: '#2a1c18' },
  c19_brazilian: { skin: 'tan', tunic: '#2f6a4a', legs: '#e8dcc0', hat: boater(), collar: '#f4f1e8', moustache: '#2a1c18', item: 'scroll', boots: '#2a1c18' },
  // Mexico, 1867
  c19_juarez: { skin: 'brown', tunic: '#1e1e26', legs: '#1e1e26', hair: '#1a1018', collar: '#ffffff', item: 'book', boots: '#1a1018' },
  c19_envoy: { skin: 'pale', tunic: '#3a2a4a', legs: '#c9c0a8', hat: topHat('#22202e', '#7a2f6a'), collar: '#ffffff', trim: GOLDC, beard: '#c9a860', item: letterItem, boots: '#1a1018' },
  c19_lawyer: { skin: 'tan', tunic: '#3a3a52', legs: '#22202e', hair: '#2a1c18', collar: '#ffffff', moustache: '#2a1c18', item: 'scroll', boots: '#1a1018' },
  c19_priest: { skin: 'fair', robe: '#1e1e26', hat: 'cap', hatCol: '#1e1e26', collar: '#ffffff', sash: '#7a2f6a', hair: '#c9c9c9', item: crossItem },
  c19_veteran: { skin: 'tan', tunic: '#3a5a3a', legs: '#c9c0a8', hat: kepi('#3a5a3a', '#b8312a'), beard: '#d8d8d8', beard2: 1, item: 'staff', boots: '#2a1c18' },
  c19_peasant: { skin: 'brown', tunic: '#e8dcc0', legs: '#e8dcc0', hat: sombrero('#c9a870', '#7a5232'), moustache: '#2a1c18', sash: '#7a5232', item: hoe },
  c19_maximilian: { skin: 'pale', tunic: '#22305a', legs: '#b8312a', hair: '#c9a860', beard: '#c9a860', beard2: 1, collar: GOLDC, trim: GOLDC, sash: '#f4d03f', item: crown, boots: '#1a1018' },
  c19_guard: { skin: 'brown', tunic: '#3a4a6a', legs: '#f1ece0', hat: kepi('#3a4a6a', '#b8312a'), moustache: '#2a1c18', item: 'musket', boots: '#2a1c18' },
  // Buenos Aires, 1890
  c19_portmaster: { skin: 'fair', tunic: '#22305a', legs: '#22305a', hat: kepi('#22305a', GOLDC), collar: '#ffffff', trim: GOLDC, beard: '#5a3a22', item: ledger, boots: '#1a1018' },
  c19_rancher: { skin: 'fair', tunic: '#7a5a3a', legs: '#3a3a52', hat: boater('#c9a870', '#5a3622'), vest: '#3a2a22', moustache: '#5a3a22', item: cane, boots: '#2a1c18' },
  c19_british: { skin: 'pale', tunic: '#4a4a58', legs: '#6a6a78', hat: topHat(), collar: '#ffffff', beard: '#a8784a', item: cup, boots: '#1a1018' },
  c19_gaucho: { skin: 'tan', tunic: '#f1ece0', legs: '#22202e', hat: sombrero('#22202e', '#b8312a'), vest: '#b8312a', sash: '#c9ccd6', beard: '#2a1c18', item: lasso, boots: '#5a3622' },
  c19_teacher: { skin: 'fair', robe: '#3a4a6a', hat: 'topknot', hair: '#5a3a22', collar: '#ffffff', item: chalk },
  c19_immigrant: { skin: 'tan', tunic: '#8a6a4a', legs: '#4a4458', hat: 'cap', hatCol: '#5a4a3a', vest: '#3a3a46', moustache: '#2a1c18', item: hoe, boots: '#2a1c18' },
  c19_oldman: { skin: 'fair', tunic: '#22202e', legs: '#3a3a52', hair: '#e8e4dc', beard: '#e8e4dc', beard2: 1, collar: '#ffffff', item: cane, boots: '#1a1018' },
  c19_musician: { skin: 'brown', tunic: '#22202e', legs: '#22202e', hat: boater('#22202e', '#b8312a'), collar: '#b8312a', moustache: '#1a1018', item: guitar, boots: '#1a1018' },
  // Rio de Janeiro, 1888
  c19_pedro2: { skin: 'fair', tunic: '#22202e', legs: '#22202e', hair: '#e8e4dc', beard: '#e8e4dc', beard2: 1, collar: '#ffffff', sash: '#2f8a4a', trim: GOLDC, item: 'book', boots: '#1a1018' },
  c19_planter: { skin: 'fair', tunic: '#f1ece0', legs: '#f1ece0', hat: boater('#e8d8a0', '#5a3622'), moustache: '#2a1c18', collar: '#2f5fa8', item: cane, boots: '#5a3622' },
  c19_worker: { skin: 'tan', tunic: '#b8582a', legs: '#5a4630', hat: 'cap', hatCol: '#3a3a46', moustache: '#2a1c18', item: basket, boots: '#2a1c18' },
  c19_abolitionist: { skin: 'dark', tunic: '#3a2a4a', legs: '#4a4458', hair: '#1a1018', collar: '#ffffff', beard: '#1a1018', item: chain, boots: '#1a1018' },
  c19_officer: { skin: 'tan', tunic: '#22305a', legs: '#b8312a', hat: kepi('#22305a', GOLDC), collar: GOLDC, trim: GOLDC, moustache: '#2a1c18', item: 'sword', boots: '#1a1018' },
  c19_courtier: { skin: 'pale', tunic: '#2f6a4a', legs: '#f1ece0', hat: bicorne('#22202e', '#f4f1e8'), collar: GOLDC, trim: GOLDC, hair: '#e8e4dc', item: 'scroll', boots: '#1a1018' },
  c19_writer: { skin: 'brown', tunic: '#4a3a2a', legs: '#3a3a52', hair: '#1a1018', collar: '#ffffff', beard: '#1a1018', item: pen, boots: '#1a1018' },
  // Panama, 1914
  c19_engineer: { skin: 'pale', tunic: '#c9b88a', legs: '#a89868', hat: boater('#d8c8a0', '#5a3622'), collar: '#ffffff', moustache: '#a8784a', item: plans, boots: '#5a3622' },
  c19_cuban: { skin: 'tan', tunic: '#f1ece0', legs: '#f1ece0', hat: boater(), collar: '#22202e', moustache: '#1a1018', item: 'book', boots: '#5a3622' },
  c19_colombian: { skin: 'brown', tunic: '#3a3a52', legs: '#22202e', hair: '#1a1018', collar: '#ffffff', item: ledger, boots: '#1a1018' },
  c19_reader: { skin: 'fair', tunic: '#5a2a3a', legs: '#3a3a52', hair: '#2a1c18', collar: '#ffffff', beard: '#2a1c18', item: 'book', boots: '#1a1018' },
  c19_reporter: { skin: 'pale', tunic: '#6a5a3a', legs: '#4a4458', hat: 'brim', hatCol: '#5a4a3a', collar: '#ffffff', item: pen, boots: '#2a1c18' },
  c19_railworker: { skin: 'brown', tunic: '#5a6a7a', legs: '#4a4458', hat: sombrero('#c9a870', '#3a3a46'), moustache: '#1a1018', item: spike, boots: '#2a1c18' },
};

export function paintArt(scene) {
  paintMexico(scene);
  paintAndes(scene);
  paintPort(scene);
  paintRio(scene);
  paintPanama(scene);
  paintSmall(scene);
  paintBoss(scene);
  paintPeople(scene, CAST);
}


// ---------------------------------------------------------------- own ground and walls
// Painted over the whole map in place of the shared grass and grey stone.
// Each place has its own earth, road, paving and wall face.
const LAND = {
  hidalgo:     { '.': '#c99a5c', ',': '#a9603c', _: PAL.adobe, d: '#b98a52', face: '#d49a62', wall: '#efe0bc' },
  andes:       { '.': '#9a8566', ',': '#7c6250', _: '#b0a088', d: '#a2917a', face: '#8a7568', wall: '#7a6a70' },
  mexico:      { '.': '#b9a058', ',': '#9c5a40', _: '#dcae72', d: '#c88a50', face: '#b9704a', wall: '#f0d9a8' },
  buenosaires: { '.': '#b8a878', ',': '#8a8090', _: '#d8bc8c', d: '#b8a878', face: '#a86a4a', wall: '#d88a5a' },
  rio:         { '.': '#5f9a46', ',': '#b25a34', _: '#e8e0cc', d: '#7a9a46', face: '#a85a36', wall: '#2f7a4a' },
  panama:      { '.': '#4f8a48', ',': '#b4683c', _: '#c8b490', d: '#8a7a46', face: '#c0704a', wall: '#2f6a40' },
};

export function paintMap(scene, key, rows, theme) {
  const L = LAND[theme] || LAND.hidalgo;
  const W = Math.max(...rows.map(r => r.length)), H = rows.length;
  const at = (x, y) => (rows[y] && rows[y][x]) || rows[Math.max(0, Math.min(H - 1, y))][Math.max(0, Math.min(W - 1, x))] || '.';
  const make = k => { if (scene.textures.exists(k)) scene.textures.remove(k); return scene.textures.createCanvas(k, W * 16, H * 16); };
  const texA = make(key), texB = make(key + '_b'), texTop = make(key + '_top');
  const painter = c => (col, x, y, w = 1, h = 1, a = 1) => { if (w <= 0 || h <= 0) return; c.globalAlpha = a; c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); c.globalAlpha = 1; };
  const blob = R => (col, cx, cy, rx, ry, a = 1) => { for (let j = -ry; j <= ry; j++) { const half = Math.round(rx * Math.sqrt(Math.max(0, 1 - (j * j) / (ry * ry + 0.5)))); R(col, cx - half, cy + j, half * 2 + 1, 1, a); } };

  const GROUND = '.,:_~vsd';
  const under = (x, y) => {   // what lies beneath a picture or a thing
    if ('TKJFNQ'.includes(at(x, y)) || !GROUND.includes(at(x, y))) {
      for (let d = 1; d < 10; d++) for (const [dx, dy] of [[-d, 0], [d, 0], [0, d], [0, -d]]) { const c = at(x + dx, y + dy); if ('.,:_d'.includes(c)) return c; }
      return '.';
    }
    return at(x, y);
  };
  const wet = (x, y) => at(x, y) === '~';

  [texA, texB].forEach((tex, f) => {
    const c = tex.getContext(), R = painter(c), E = blob(R);
    // --- the ground itself
    for (let ty = 0; ty < H; ty++) for (let tx = 0; tx < W; tx++) {
      const x = tx * 16, y = ty * 16, raw = at(tx, ty), ch = under(tx, ty);
      const n = i => hash(tx, ty, i);
      if (ch === '~') {
        const sea = theme === 'buenosaires' ? '#6a8a8a' : theme === 'hidalgo' ? '#4aa0a8' : PAL.sky;
        R(sea, x, y, 16, 16); R(sh(sea, -0.6), x, y + ((tx + f) % 2) * 6 + 3, 16, 3, 0.45);
        for (let i = 0; i < 3; i++) R(sh(sea, 2), x + (((n(i) * 12) | 0) + f * 4) % 12, y + 2 + i * 5, 4, 1, 0.8);
        if (!wet(tx, ty - 1)) { R(sh(L.face, -1.2), x, y, 16, 4); R('#f4f1e8', x + f * 2, y + 4, 14, 1, 0.7); }
        if (!wet(tx - 1, ty)) R(sh(L.face, -1), x, y, 2, 16);
        if (!wet(tx + 1, ty)) R(sh(L.face, -1), x + 14, y, 2, 16);
      } else if (ch === 'v') {
        R('#8a5a34', x, y, 16, 16);
        for (let j = 0; j < 16; j += 4) { R(sh('#a8743f', n(j) - 0.5), x, y + j, 16, 3); R('#4a2c1c', x, y + j + 3, 16, 1); R('#e8c890', x + 2, y + j + 1, 1, 1); R('#e8c890', x + 13, y + j + 1, 1, 1); }
        if (wet(tx - 1, ty)) { R('#3a2418', x, y, 2, 16); R('#c9a070', x, y, 2, 4); }
        if (wet(tx + 1, ty)) { R('#3a2418', x + 14, y, 2, 16); R('#c9a070', x + 14, y, 2, 4); }
      } else if (ch === 's') {
        for (let j = 0; j < 16; j += 4) { R(sh(L.face, 1.4), x, y + j, 16, 2); R(L.face, x, y + j + 2, 16, 1); R(sh(L.face, -1.4), x, y + j + 3, 16, 1); }
        if (at(tx - 1, ty) !== 's') { R(PAL.terra, x, y, 2, 16); R(sh(PAL.terra, 1), x, y, 1, 16); }
        if (at(tx + 1, ty) !== 's') { R(PAL.terra, x + 14, y, 2, 16); R(sh(PAL.terra, -1), x + 15, y, 1, 16); }
      } else if (ch === '_') {
        if (theme === 'rio') {             // black and white wave paving
          R(L._, x, y, 16, 16);
          for (let i = 0; i < 16; i++) { const w = Math.round(Math.sin((x + i) / 16 * Math.PI) * 3); R('#3a3440', x + i, y + 3 + w, 1, 3); R('#3a3440', x + i, y + 11 + w, 1, 3); }
        } else if (theme === 'buenosaires') {   // rounded port setts
          R(sh(L._, -1), x, y, 16, 16);
          for (let j = 0; j < 4; j++) for (let i = 0; i < 2; i++) { const px = x + i * 8 + (j % 2) * 4; R(sh(L._, n(j * 4 + i) - 0.5), px, y + j * 4, Math.min(7, x + 16 - px), 3); }
        } else {                           // clay tiles with glazed corners
          const alt = (tx + ty) % 2;
          R(sh(alt ? L._ : PAL.terra, alt ? (n(1) - 0.5) * 0.5 : 0.9 + (n(1) - 0.5) * 0.4), x, y, 16, 16);
          R(sh(L._, -1), x, y, 16, 1); R(sh(L._, -1), x, y, 1, 16);
          if (alt && !(tx % 2)) { R(PAL.sky, x + 6, y + 7, 5, 1); R(PAL.sky, x + 8, y + 5, 1, 5); R(PAL.sun, x + 8, y + 7, 1, 1); }
          else if (n(2) > 0.85) R(sh(L._, -1.3), x + 3, y + 5 + (n(3) * 6 | 0), 8, 1);
        }
      } else {
        const base = L[ch] || (ch === ':' ? '#dcb878' : L['.']);
        R(base, x, y, 16, 16);
        // broad patches so the ground never reads as one flat colour
        const p = Math.sin(tx * 0.45 + Math.sin(ty * 0.6) * 2) + Math.cos(ty * 0.38 - tx * 0.17);
        if (p > 0.7) R(sh(base, 0.45), x, y, 16, 16, 0.55); else if (p < -0.7) R(sh(base, -0.5), x, y, 16, 16, 0.55);
        for (let i = 0; i < 9; i++) R(sh(base, i % 2 ? 0.8 : -0.8), x + (n(i) * 14 | 0), y + (n(i + 20) * 14 | 0), i % 3 ? 1 : 2, 1);
        if (ch === ',') {
          R(sh(base, -0.7), x, y + 4, 16, 2, 0.6); R(sh(base, -0.7), x, y + 11, 16, 2, 0.6);
          if (n(30) > 0.6) E('#c9b090', x + 3 + (n(31) * 9 | 0), y + 8, 2, 1);
          if (under(tx, ty - 1) !== ',') for (let i = 0; i < 16; i += 2) R(L['.'], x + i, y, 2, 1 + (n(i + 40) * 3 | 0));
          if (under(tx, ty + 1) !== ',') for (let i = 0; i < 16; i += 2) R(L['.'], x + i, y + 15 - (n(i + 60) * 3 | 0), 2, 4);
        } else if (ch === '.' && raw !== 'X') {
          if (theme === 'andes') { if (n(32) > 0.8) E('#e8ecf0', x + 8, y + 8, 6, 2, 0.85); }
          else if (n(32) > 0.7) {
            const gx = x + 3 + (n(33) * 8 | 0), gy = y + 5 + (n(34) * 8 | 0);
            R(sh(PAL.coffee, 0.5), gx, gy, 1, 3); R(sh(PAL.coffee, 1), gx + 2, gy - 1, 1, 4); R(PAL.coffee, gx + 4, gy, 1, 3);
            if (n(35) > 0.55) R(['#f4d27a', '#e8506a', '#f4f1e8', PAL.sun][n(36) * 4 | 0], gx + 2, gy - 2, 2, 2);
          }
        }
      }
    }
    // --- shadows cast down and to the right by everything that stands up
    const tall = ch => ch === 'H' || ch === 'M' || ch === 'C';
    for (let ty = 0; ty < H; ty++) for (let tx = 0; tx < W; tx++) {
      if (tall(at(tx, ty))) continue;
      const x = tx * 16, y = ty * 16;
      if (ty && tall(at(tx, ty - 1))) { R(SHADE, x, y, 16, 5, 0.34); R(SHADE, x, y + 5, 16, 5, 0.16); }
      if (tx && tall(at(tx - 1, ty))) { R(SHADE, x, y, 5, 16, 0.3); R(SHADE, x + 5, y, 4, 16, 0.14); }
      if ('TQKJFN'.includes(at(tx, ty))) E(SHADE, x + 11, y + 13, 8, 3, 0.3);
    }
  });

  // --- walls, rocks and trees. Anything reaching above its tile goes on the top layer.
  const top = texTop.getContext(), RT = painter(top), ET = blob(RT);
  [texA, texB].forEach((tex, f) => {
    const c = tex.getContext(), R = painter(c), E = blob(R);
    for (let ty = 0; ty < H; ty++) for (let tx = 0; tx < W; tx++) {
      const ch = at(tx, ty), x = tx * 16, y = ty * 16, n = i => hash(tx, ty, i + 70);
      if (ch === 'H') {
        if (theme === 'buenosaires') {       // a street of painted house fronts
          const col = ['#d8704a', '#e8b04a', '#4a9aa0', '#c8586a', '#e6d0a0'][(Math.floor(tx / 3) + Math.floor(ty / 4)) % 5];
          R(col, x, y, 16, 16); R(sh(col, 1), x, y, 16, 1); R(sh(col, -0.6), x, y + 13, 16, 3);
          R('#f4f1e8', x + 4, y + 3, 8, 9); R('#3a4a6a', x + 5, y + 4, 6, 7); R('#f4f1e8', x + 8, y + 4, 1, 7); R(PAL.coffee, x + 2, y + 3, 2, 9); R(PAL.coffee, x + 12, y + 3, 2, 9);
          if (!(tx % 3)) R(sh(col, -1.4), x, y, 1, 16);
          if (ty === 0) { R(PAL.terra, x, y, 16, 5); for (let i = 0; i < 16; i += 4) R(sh(PAL.terra, -1), x + i, y, 1, 5); }
        } else {                              // a terrace face: courses of earth and stone under a lit coping
          R(L.face, x, y, 16, 16);
          for (let j = 0; j < 3; j++) { const off = (j % 2) * 5; R(sh(L.face, -1), x, y + 5 + j * 4, 16, 1); R(sh(L.face, -1), x + off + 3, y + 5 + j * 4 - 3, 1, 3); R(sh(L.face, n(j) - 0.5), x + off + 4, y + 2 + j * 4, 7, 3); }
          if (at(tx, ty - 1) !== 'H') { R(sh(L.face, 1.8), x, y, 16, 3); R(sh(L.face, -1.3), x, y + 3, 16, 2); }
          if (n(5) > 0.7) { R(PAL.coffee, x + 3, y, 7, 3); R(PAL.coffee, x + 5, y + 3, 1, 4 + (n(6) * 5 | 0)); R(PAL.coffee, x + 8, y + 3, 1, 3); if (n(7) > 0.5) R('#e8506a', x + 4, y + 1, 2, 2); }
        }
      } else if (ch === 'E') {                // dressed stone quay with a mooring ring
        R('#c0ac8c', x, y, 16, 16);
        for (let j = 0; j < 3; j++) { R('#8a7660', x, y + 6 + j * 4, 16, 1); R('#8a7660', x + (j % 2) * 6 + 4, y + 3 + j * 4, 1, 3); }
        R('#e8d8b8', x, y, 16, 3); R('#6a5848', x, y + 14, 16, 2);
        if (!(tx % 4)) { E('#3a2c2a', x + 8, y + 8, 3, 3); E('#c0ac8c', x + 8, y + 8, 1, 1); }
      } else if (ch === 'M') {
        R(sh(L.wall, -0.5), x, y, 16, 16);
        const px = x + 4 + (n(1) * 9 | 0), h = 14 + (n(2) * 12 | 0), peakY = y + 16 - h - 4;
        for (let j = 0; j < h + 4; j++) {
          const half = Math.min(12, 1 + j * 0.7) | 0, yy = peakY + j, lx = Math.max(x - 3, px - half), rx = Math.min(x + 19, px + half);
          const Rr = yy < y ? RT : R;
          if (yy < 0) continue;
          Rr(sh(L.wall, 0.9), lx, yy, px - lx, 1); Rr(sh(L.wall, -0.9), px, yy, rx - px, 1);
          if (j < 6) { Rr('#f8f6f0', lx, yy, px - lx, 1); Rr('#b8c4dc', px, yy, rx - px, 1); }
        }
        R(sh(L.wall, -1.4), x + (n(3) * 10 | 0), y + 9, 5, 1); R(sh(L.wall, 1.2), x + (n(4) * 10 | 0), y + 13, 4, 1);
      } else if (ch === 'C') {                // limewashed garden wall with tile coping and bougainvillea
        R(L.wall, x, y, 16, 16); R(sh(L.wall, -0.7), x, y + 13, 16, 3);
        for (let i = 0; i < 5; i++) R(sh(L.wall, -0.5), x + (n(i) * 14 | 0), y + 6 + (n(i + 9) * 7 | 0), 2, 1);
        R(PAL.terra, x, y, 16, 4); for (let i = 0; i < 16; i += 4) { R(sh(PAL.terra, 1), x + i, y, 2, 3); R(sh(PAL.terra, -1.2), x + i + 3, y, 1, 4); }
        R(SHADE, x, y + 4, 16, 2, 0.25);
        if ((tx * 7 + ty * 5) % 9 < 3) { E(PAL.coffee, x + 8, y + 6, 7, 4); for (let i = 0; i < 9; i++) R(i % 3 ? '#d8306a' : '#f46a90', x + 2 + (n(i + 20) * 11 | 0), y + 2 + (n(i + 30) * 8 | 0), 2, 2); }
      } else if (ch === 'Q') {                // palm
        const s = f ? 1 : 0;
        for (let i = 0; i < 9; i++) { const yy = 13 - i * 3, Rr = yy < 0 ? RT : R; Rr(i % 2 ? '#a07a4a' : '#8a6238', x + 7, y + yy, 3, 3); Rr('#5e4429', x + 9, y + yy, 1, 3); }
        for (const [dx, dy] of [[-1, 0], [1, 0], [-0.8, -0.6], [0.8, -0.6], [-0.7, 0.6], [0.7, 0.6]]) for (let i = 1; i < 13; i++) {
          const lx = x + 8 + dx * i + (i > 8 ? s * Math.sign(dx) : 0), ly = y - 14 + dy * i * 0.7 + (i * i) / 18;
          RT(dx < 0 ? '#63b04c' : '#3f8a40', lx, ly, 2, 2); RT('#2f6a34', lx, ly + 2, 1, 2);
        }
        ET('#a8642a', x + 7, y - 12, 2, 2); ET('#8a4a20', x + 11, y - 11, 2, 2);
      } else if (ch === 'T') {                // a wind-bent mountain tree
        R('#6a4a34', x + 7, y + 3, 3, 12); RT('#6a4a34', x + 8, y - 5, 2, 5); R('#6a4a34', x + 8, y, 2, 3);
        for (const [dx, dy, rx, ry] of [[9, -8, 9, 4], [14, -3, 6, 3], [4, -3, 5, 3]]) { ET('#4a6a48', x + dx, y + dy, rx, ry); ET('#7a9a5a', x + dx - 2, y + dy - 2, rx - 4, ry - 2); }
      } else if (ch === 'K') {
        E(sh(L.wall, -0.8), x + 8, y + 10, 7, 5); E(sh(L.face, 0.3), x + 7, y + 9, 6, 4); E(sh(L.face, 1.6), x + 5, y + 7, 2, 1);
        if (theme === 'andes') R('#f4f1f0', x + 4, y + 5, 7, 2);
      } else if (ch === 'J') {                // a painted pot of geraniums
        R(PAL.terra, x + 4, y + 9, 9, 6); R(sh(PAL.terra, 1.2), x + 3, y + 8, 11, 2); R(sh(PAL.terra, -1), x + 11, y + 10, 2, 5); R(PAL.sky, x + 4, y + 11, 9, 1);
        E(PAL.coffee, x + 8, y + 5, 6, 3); for (const [dx, dy] of [[4, 3], [9, 1], [11, 5], [6, 6]]) { R('#e8343f', x + dx, y + dy, 3, 3); R('#ff9a8a', x + dx, y + dy, 1, 1); }
      } else if (ch === 'F') {                // a glazed tile fountain
        E(PAL.adobe, x + 8, y + 10, 11, 6); E(PAL.sky, x + 8, y + 9, 9, 4); E('#8fe0e6', x + 6 + f * 3, y + 9, 3, 1);
        for (let i = -9; i <= 9; i += 4) R(PAL.sun, x + 8 + i, y + 14, 2, 2);
        R(PAL.adobe, x + 7, y, 3, 9); E(PAL.adobe, x + 8, y, 5, 1);
        for (const dx of [-4, 4]) { R('#d8f4ff', x + 8 + dx, y + 1 + f, 1, 6); R('#d8f4ff', x + 8 + dx / 2, y - 2 + f, 1, 2); }
      } else if (ch === 'N') {                // market stall: a woven awning over fruit
        R('#6a4630', x + 1, y - 4, 1, 19); R('#6a4630', x + 14, y - 4, 1, 19); R('#8a5a34', x, y + 7, 16, 7); R(sh('#8a5a34', 1), x, y + 7, 16, 1);
        for (let i = 0; i < 8; i++) E(['#e8802e', '#d8343f', '#e8c83c', '#63a04c'][(i + tx) % 4], x + 2 + i * 2 - (i > 5 ? 1 : 0), y + 6 - (i % 2), 2, 2);
        for (let i = -2; i < 18; i += 4) { RT([PAL.terra, PAL.sun, PAL.sky, '#d8306a'][((i + 2) / 4) % 4], x + i, y - 11, 4, 7); RT('#f4ead0', x + i + 1, y - 4, 2, 2); }
      }
    }
  });

  // --- foreground: leaves and blooms leaning in along the near edge
  for (let i = 0; i < W * 16; i += 26) {
    const y = H * 16 - 3 - (hash(i, 3) * 6 | 0), col = theme === 'andes' ? '#5a6a50' : '#2f6a3a';
    ET(sh(col, -1), i + 6, y + 3, 15, 8); ET(col, i + 2, y, 9, 5); ET(sh(col, 0.9), i, y - 2, 4, 2);
    if (theme !== 'andes' && hash(i, 4) > 0.45) for (let k = 0; k < 5; k++) RT(theme === 'rio' ? '#f4a83c' : '#d8306a', i - 6 + k * 5, y - 3 + (hash(i, k) * 7 | 0), 2, 2);
  }
  texA.refresh(); texB.refresh(); texTop.refresh();
  return { width: W * 16, height: H * 16, cols: W, rows: H };
}

// Small things that move: paper banners, petals, snow, a condor, gulls, rain.
export function paintFx(scene) {
  const T = (key, w, h, fn, o = { noLine: true }) => tex(scene, key, w, h, fn, o);
  T('c19_picado', 96, 24, ({ R }) => {
    for (let i = 0; i < 96; i++) R('#3a2a22', i, 2 + Math.round(Math.sin(i / 96 * Math.PI) * 5), 1, 1);
    ['#d8306a', PAL.sun, PAL.sky, '#63a04c', PAL.terra, '#f4f1e8', '#8a4ab0'].forEach((col, i) => {
      const x = 3 + i * 13, y = 3 + Math.round(Math.sin((x + 5) / 96 * Math.PI) * 5);
      R(col, x, y, 10, 9); R(sh(col, -0.8), x + 9, y, 1, 9);
      for (let k = 0; k < 10; k += 4) R(col, x + k, y + 9, 2, 2);
      for (const [dx, dy] of [[2, 3], [7, 3], [4, 5], [5, 5]]) R('#3a2a22', x + dx, y + dy, 1, 1);
    });
  });
  T('c19_petal', 4, 3, ({ R }) => { R('#f46a90', 0, 0, 3, 2); R('#ffd0dc', 0, 0, 1, 1); R('#d8306a', 2, 2, 2, 1); });
  T('c19_flake', 3, 3, ({ R }) => { R('#ffffff', 1, 0, 1, 3); R('#ffffff', 0, 1, 3, 1); });
  T('c19_drop', 2, 7, ({ R }) => { R('#cfe8ff', 1, 0, 1, 7); });
  T('c19_condor', 36, 12, ({ R }) => { for (let i = 0; i < 16; i++) { R('#1c1420', 2 + i, 2 + (i >> 3), 1, 3); R('#1c1420', 33 - i, 2 + (i >> 3), 1, 3); } R('#1c1420', 16, 4, 4, 6); R('#f4f1e8', 16, 4, 4, 1); R('#e8b0a0', 17, 10, 2, 1); });
  T('c19_gull', 12, 6, ({ R }) => { R('#f4f1e8', 0, 2, 4, 1); R('#f4f1e8', 3, 3, 3, 2); R('#f4f1e8', 6, 3, 2, 2); R('#f4f1e8', 8, 2, 4, 1); R('#e8a83c', 5, 5, 1, 1); });
  T('c19_puff', 20, 20, ({ E }) => { E('#c8c0c4', 10, 10, 9, 8, 0.6); E('#f4f1e8', 8, 8, 5, 4, 0.6); });
  T('c19_warm', 480, 270, ({ R }) => {
    for (let i = 0; i < 270; i += 6) { const t = i / 270; R(t < 0.5 ? '#ffd27a' : '#c8506a', 0, i, 480, 6); }
  });
}

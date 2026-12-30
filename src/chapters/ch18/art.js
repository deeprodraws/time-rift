// Chapter 18 art: every house, ship, tent, fort, wagon, prop and person in
// Industrialization and Imperialism, painted in code at boot (no image files).
//
// Light comes from the top left. Every building casts a soft shadow to its
// lower right, has lit and shaded faces, a shadow band under its eaves and
// some texture (brick, stone courses, planks, thatch). A dark outline goes
// round the solid parts the way it does on the people.
import { paintPeople } from '../../core/people.js';

// The chapter's own palette: hot tropics against iron gunmetal.
export const PAL = {
  jungle: '#1f5c46', iron: '#46515c', laterite: '#a5533a', teal: '#1d6a72', brass: '#c9973f',
  light: '#ffe2a8',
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
function mixc(a, b, t) { const x = rgb(a), y = rgb(b); return hexOf(x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t); }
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

// Solid pixels next to empty ones get a dark rim. Soft things (shadows, glows,
// smoke) are left alone, so they melt into the ground.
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
  // plaster or mud wall with a shadow band under the eaves
  k.wall = (col, x, y, w, h, eave = 3) => {
    k.block(col, x, y, w, h); k.grain(col, x + 1, y + 1, w - 2, h - 2, 0.1, 3);
    A(SHADE, 0.35, x, y, w, eave); A(SHADE, 0.18, x, y + eave, w, 2);
    A(SHADE, 0.14, x + Math.round(w * 0.72), y, Math.round(w * 0.28), h);      // the far end falls into shade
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
      for (let i = (j / 4) % 2 ? 5 : 1; i < w - 3; i += 8) R(sh(col, 0.4), x + i, y + j, 2, 1);
    }
  };
  // stone courses
  k.stone = (col, x, y, w, h) => {
    k.block(col, x, y, w, h);
    for (let j = y + 2; j < y + h - 1; j += 5) {
      R(sh(col, -0.8), x + 1, j + 4, w - 2, 1);
      for (let i = x + ((j - y) % 10 ? 2 : 6); i < x + w - 2; i += 8) { R(sh(col, -0.8), i, j, 1, 4); R(sh(col, 0.5), i + 1, j, 4, 1); }
    }
  };
  // a round column on a base, lit on its left
  k.pillar = (col, x, y, h, w = 3) => {
    R(col, x, y, w, h); R(sh(col, 0.9), x, y, 1, h); if (w > 2) R(sh(col, -1.2), x + w - 1, y, 1, h);
    R(sh(col, 0.5), x - 1, y, w + 2, 2); R(sh(col, -0.6), x - 1, y + h - 2, w + 2, 2);
  };
  // a glazed window with a frame, a cross bar and a glint
  k.window = (x, y, w, h, frame = '#f4f1e8', glass = '#2a3a5a') => {
    R(frame, x, y, w, h); R(glass, x + 1, y + 1, w - 2, h - 2);
    R(frame, x + Math.floor(w / 2), y + 1, 1, h - 2); R(frame, x + 1, y + Math.floor(h / 2), w - 2, 1);
    A('#cfe4ff', 0.55, x + 1, y + 1, 1, Math.max(1, Math.floor(h / 2) - 1));
    R(sh(frame, -1), x, y + h, w, 1);
  };
  // a wooden shutter either side of a dark opening
  k.shutter = (x, y, w, h, col = '#2f6a5a') => {
    R('#1c1020', x, y, w, h); R(col, x - 3, y, 3, h); R(col, x + w, y, 3, h);
    R(sh(col, 0.8), x - 3, y, 1, h); R(sh(col, -1), x + w + 2, y, 1, h);
    for (let j = y + 2; j < y + h; j += 3) { R(sh(col, -0.8), x - 3, j, 3, 1); R(sh(col, -0.8), x + w, j, 3, 1); }
  };
  k.door = (x, y, w, h, col = '#7a2a1e', open = false) => {
    if (open) { R('#1c1020', x, y, w, h); A('#ffb050', 0.4, x + 1, y + h - 4, w - 2, 3); R(sh(col, -0.4), x - 1, y - 1, w + 2, 1); return; }
    k.planks(col, x, y, w, h); R(sh(col, -1.5), x + Math.floor(w / 2), y, 1, h);
    R('#e8b84a', x + Math.floor(w / 2) - 2, y + Math.floor(h / 2), 1, 1); R('#e8b84a', x + Math.floor(w / 2) + 1, y + Math.floor(h / 2), 1, 1);
  };
  // A sloping roof seen from the front: tiles in rows, lit above, shaded below.
  //   x, y: top-left of the ridge. w: width at the eaves. h: height. top: ridge width / eaves width.
  k.roof = (col, x, y, w, h, o = {}) => {
    const top = o.top ?? 0.7;
    for (let j = 0; j < h; j++) {
      const t = j / Math.max(1, h - 1);
      const inset = Math.round((1 - t) * w * (1 - top) / 2);
      const x0 = x + inset, x1 = x + w - inset;
      const base = t < 0.35 ? sh(col, 0.7) : t < 0.7 ? col : sh(col, -0.7);
      R(base, x0, y + j, x1 - x0, 1);
      for (let i = x0 + 1 + (j % 2); i < x1 - 1; i += 3) R(sh(base, -0.9), i, y + j, 1, 1);
      if (j % 3 === 2) for (let i = x0 + 2; i < x1 - 1; i += 3) R(sh(base, 0.8), i, y + j, 1, 1);
      R(sh(base, 0.9), x0, y + j, 1, 1); R(sh(base, -1.6), x1 - 1, y + j, 1, 1);
    }
    R(o.trim || sh(col, -1.5), x, y + h - 1, w, 1);
    const rx0 = x + Math.round(w * (1 - top) / 2), rx1 = x + w - Math.round(w * (1 - top) / 2);
    R(sh(col, -1.2), rx0, y - 1, rx1 - rx0, 2); R(sh(col, 0.6), rx0, y - 1, rx1 - rx0, 1);
    A(SHADE, 0.3, x + 2, y + h, w - 4, 2);                          // the eaves' shadow on the wall
  };
  // thatch: a roof of straw, lit on the left
  k.thatch = (col, x, y, w, h, o = {}) => {
    for (let j = 0; j < h; j++) {
      const t = j / Math.max(1, h - 1), inset = Math.round((1 - t) * w * (o.peak ?? 0.3));
      const x0 = x + inset, x1 = x + w - inset;
      for (let i = x0; i < x1; i++) {
        const u = (i - x) / w;
        let c = u < 0.45 ? sh(col, 0.5) : u > 0.75 ? sh(col, -0.8) : col;
        if (hash(i, j, 9) < 0.18) c = sh(c, -0.7); else if (hash(i, j, 7) > 0.88) c = sh(c, 0.6);
        R(c, i, y + j, 1, 1);
      }
    }
    for (let i = x; i < x + w; i += 2) R(sh(col, -1.2), i, y + h - 1, 1, 1 + (i % 4 === 0 ? 1 : 0));   // ragged straw ends
    A(SHADE, 0.3, x + 2, y + h, w - 4, 2);
  };
  // a triangle gable (a pediment), lit on its left slope
  k.gable = (col, cx, y, w, h) => {
    for (let j = 0; j < h; j++) {
      const half = Math.round((j + 1) / h * w / 2);
      R(col, cx - half, y + j, half * 2, 1);
      R(sh(col, 1), cx - half, y + j, 2, 1); R(sh(col, -1), cx + half - 2, y + j, 2, 1);
    }
    R(sh(col, -1.2), cx - w / 2, y + h - 1, w, 1);
  };
  // stone or marble steps, widening as they come down
  k.steps = (col, x, y, w, n = 3) => { for (let i = 0; i < n; i++) { R(sh(col, 0.5 - i * 0.4), x - i * 2, y + i * 2, w + i * 4, 2); R(sh(col, -1), x - i * 2, y + i * 2 + 1, w + i * 4, 1); } };
  // a flag on a pole: horizontal bands
  k.flag = (x, y, cols, len = 10) => { R('#5a3622', x, y, 1, len); cols.forEach((c, i) => { R(c, x + 1, y + i * 2, 8, 2); R(sh(c, -0.7), x + 8, y + i * 2, 1, 2); R(sh(c, 0.6), x + 1, y + i * 2, 2, 1); }); };
  // a puff of smoke or steam, soft
  k.smoke = (x, y, r, col = '#d8d4d0', a = 0.5) => { E(col, x, y, r, r * 0.8, a); E('#ffffff', x - r * 0.3, y - r * 0.3, r * 0.5, r * 0.4, a * 0.5); };
  // a leafy bush or the crown of a small tree
  k.bush = (x, y, r, col = '#3f7a3a') => { E(sh(col, -0.9), x + 1, y + 1, r, r * 0.8); E(col, x, y, r, r * 0.8); E(sh(col, 0.8), x - r * 0.3, y - r * 0.3, r * 0.5, r * 0.4); };
  return k;
}

const STONE = '#b8a888', TIMBER = '#7a5232', DARKWOOD = '#5a3622', PLASTER = '#efe6d2', TERRA = '#a8492e',
  RED = '#b8312a', GOLDC = '#e8b84a', IRON = '#3a3a46', SAIL = '#ece2c8', BRICK = '#9a4a32', SLATE = '#5a6070',
  BLUE = '#2f5fa8', SAND = '#b0452e', WHITE = '#f4f1e8', THATCH = '#c9a860', CANVAS = '#e8dcc0';

// ---------------------------------------------------------------- ships

// A ship seen side on. Hull from x0 to x1 at the waterline wl.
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
  if (o.guns) for (let x = x0 + 10; x < x1 - 10; x += 9) { R('#1a1018', x, wl - ht + 4, 3, 3); R(IRON, x + 1, wl - ht + 5, 2, 1); }
  if (o.rivets) for (let x = x0 + 6; x < x1 - 6; x += 5) R(sh(col, 0.9), x, wl - ht + 6, 1, 1);
  A('#ffffff', 0.5, x0 + 2, wl + 2, x1 - x0 - 4, 1);      // foam
  A('#0a1a2a', 0.25, x0 + 4, wl + 4, x1 - x0 - 8, 3);     // the reflection under the hull
}
// A square sail on a yard, bellied by the wind, lit on its left.
function squareSail(p, col, cx, y, w, h) {
  const { R } = p;
  for (let j = 0; j < h; j++) {
    const belly = Math.round(Math.sin(j / h * Math.PI) * 2);
    const x0 = cx - w / 2 - belly, x1 = cx + w / 2 + belly;
    for (let x = Math.round(x0); x < x1; x++) {
      const u = (x - x0) / (x1 - x0);
      R(u < 0.3 ? sh(col, 0.6) : u > 0.75 ? sh(col, -0.7) : col, x, y + j, 1, 1);
    }
  }
  R(DARKWOOD, cx - w / 2 - 2, y - 1, w + 4, 1);
  for (let j = 5; j < h - 2; j += 6) R(sh(col, -0.5), cx - w / 2 + 1, y + j, w - 2, 1);   // seams
}
function mast(p, x, y, h) { const { R } = p; R(DARKWOOD, x, y, 2, h); R(sh(DARKWOOD, 0.8), x, y, 1, h); }

// A three-masted East Indiaman of one of the trading companies.
function indiaman(scene, key, flagCols, stripe, hullCol) {
  tex(scene, key, 144, 100, p => {
    const { R, flag } = p;
    mast(p, 46, 16, 68); mast(p, 78, 8, 76); mast(p, 106, 22, 62);
    squareSail(p, SAIL, 47, 20, 28, 18); squareSail(p, SAIL, 47, 42, 32, 20);
    squareSail(p, SAIL, 79, 12, 32, 20); squareSail(p, SAIL, 79, 36, 38, 24);
    squareSail(p, SAIL, 107, 28, 24, 18); squareSail(p, SAIL, 107, 50, 26, 14);
    flag(78, 0, flagCols);
    hull(p, hullCol, 10, 136, 90, 16, { stern: 14, bow: 8, stripe, guns: true });
    R(GOLDC, 16, 68, 3, 3); R(GOLDC, 22, 68, 3, 3); R('#ffe9a0', 16, 68, 1, 1);    // lit stern windows
    R(DARKWOOD, 130, 72, 12, 2);                                                    // bowsprit
    for (let x = 30; x < 120; x += 6) R(sh(hullCol, 0.6), x, 73, 1, 2);             // the rail
  });
}

// ---------------------------------------------------------------- Batavia

function paintBatavia(scene) {
  const T = (key, w, h, fn, o) => tex(scene, key, w, h, fn, o);

  // Three tall, narrow canal houses side by side, each with a stepped gable.
  T('c18_canalhouse', 80, 100, p => {
    const { R, A, cast, bricks, wall, window, door } = p;
    cast(8, 96, 66, 5);
    const houses = [[6, 22, BRICK, 30], [29, 22, '#d8c49a', 24], [52, 22, '#8a5a3a', 34]];
    for (const [x, w, col, top] of houses) {
      if (col === '#d8c49a') wall(col, x, top + 12, w, 94 - top - 12, 2); else bricks(col, x, top + 12, w, 94 - top - 12);
      for (let i = 0; i < 4; i++) {                    // the stepped gable
        const gw = w - i * 5;
        if (gw > 4) { R(col, x + (w - gw) / 2, top + 12 - (i + 1) * 3, gw, 3); R(sh(col, 1), x + (w - gw) / 2, top + 12 - (i + 1) * 3, gw, 1); R(sh(col, -1), x + (w + gw) / 2 - 1, top + 12 - (i + 1) * 3, 1, 3); }
      }
      R(WHITE, x + w / 2 - 2, top + 2, 4, 2);          // the hoist beam every canal house has
      R(DARKWOOD, x + w / 2 - 1, top + 5, 2, 3);
      for (let y = top + 18; y < 76; y += 15) { window(x + 3, y, 6, 9); window(x + w - 9, y, 6, 9); }
      door(x + w / 2 - 3, 82, 7, 12, col === BRICK ? '#2f6a5a' : '#5a2a1e');
      R(sh(STONE, 0.3), x + w / 2 - 5, 93, 11, 2);
    }
    A(SHADE, 0.22, 26, 34, 3, 60); A(SHADE, 0.22, 49, 42, 3, 52);     // each house shades its neighbor
    R('#3a5a7a', 0, 97, 80, 3); A('#ffffff', 0.4, 6, 98, 20, 1); A('#ffffff', 0.3, 44, 98, 14, 1);   // the quay and canal water
  });

  // The villa: low and sprawling, a long porch under a big overhanging roof.
  T('c18_villa', 144, 84, p => {
    const { R, A, cast, wall, roof, pillar, steps, shutter, door, bush } = p;
    cast(12, 80, 124, 6);
    wall(PLASTER, 14, 40, 116, 38, 5);
    for (const x of [24, 44, 92, 112]) shutter(x, 50, 7, 14);
    door(66, 50, 12, 28, DARKWOOD, true);
    // the porch: a floor, a row of posts and deep shade behind them
    R(sh(TIMBER, 0.2), 8, 76, 128, 4); R(sh(TIMBER, 1), 8, 76, 128, 1);
    A(SHADE, 0.3, 14, 40, 116, 12);
    for (let x = 10; x < 136; x += 18) pillar(WHITE, x, 44, 32, 3);
    roof(TERRA, 2, 16, 140, 26, { top: 0.5 });
    R(sh(TERRA, -1.4), 2, 42, 140, 2);
    steps(STONE, 62, 78, 20, 2);
    bush(6, 72, 6); bush(138, 72, 6, '#4a8a3a');
  });

  // Sea chests waiting for the porter.
  T('c18_chests', 48, 30, p => {
    const { E, R, planks } = p;
    E(SHADE, 28, 27, 20, 3, 0.22);
    for (const [x, y] of [[2, 15], [24, 15], [13, 3]]) {
      planks('#7a4a2a', x, y, 20, 13, false); R(IRON, x, y + 3, 20, 1); R(IRON, x, y + 9, 20, 1);
      R(GOLDC, x + 9, y + 5, 2, 3); R(sh('#7a4a2a', 1), x + 1, y, 18, 1);
    }
  });

  // Sacks of spice on the shore.
  T('c18_spicebags', 48, 30, p => {
    const { E, R } = p;
    E(SHADE, 26, 27, 20, 3, 0.22);
    for (const [x, y, col] of [[10, 20, '#c9a870'], [26, 20, '#b89860'], [38, 21, '#c9a870'], [18, 11, '#d8b880'], [31, 12, '#b89860']]) {
      E(sh(col, -0.9), x + 1, y + 1, 8, 6); E(col, x, y, 8, 6); E(sh(col, 0.8), x - 3, y - 2, 3, 2);
      R(sh(col, -1.2), x - 2, y - 6, 4, 2);
    }
    E('#8a3a1e', 18, 6, 3, 1.5); E('#c8822a', 31, 7, 3, 1.5);
  });

  indiaman(scene, 'c18_ship_nl', ['#c8262c', WHITE, BLUE], '#e8b84a', '#5a3a26');
}

// ---------------------------------------------------------------- Plassey

function paintPlassey(scene) {
  const T = (key, w, h, fn, o) => tex(scene, key, w, h, fn, o);

  // A field gun on its carriage.
  T('c18_cannon', 48, 30, p => {
    const { E, R, A } = p;
    E(SHADE, 26, 27, 20, 3, 0.25);
    R(TIMBER, 6, 18, 26, 4); R(sh(TIMBER, 0.8), 6, 18, 26, 1); R(sh(TIMBER, -1), 2, 21, 8, 3);      // the trail
    R(IRON, 16, 11, 28, 6); R('#7a7a88', 16, 11, 28, 1); R(sh(IRON, -1), 16, 16, 28, 1);              // the barrel
    R(IRON, 14, 10, 4, 8); R('#1a1018', 43, 12, 2, 4); R(GOLDC, 24, 11, 2, 6);
    E(DARKWOOD, 22, 20, 7.5, 7.5); E(sh(TIMBER, 0.4), 22, 20, 5.5, 5.5); E(DARKWOOD, 22, 20, 1.6, 1.6);
    for (const [dx, dy] of [[0, -5], [0, 4], [-5, 0], [4, 0], [-3, -3], [3, 3], [3, -3], [-3, 3]]) R(DARKWOOD, 22 + dx, 20 + dy, 1, 1);
    A('#ffffff', 0.35, 17, 15, 3, 2);
    for (const [x, y] of [[36, 24], [40, 25], [38, 21]]) { E('#22222c', x, y, 2.2, 2.2); R('#6a6a78', x - 1, y - 1, 1, 1); }   // shot
  });

  // The banker's house: a walled town house with a carved door and a flat roof.
  T('c18_bankhouse', 112, 72, p => {
    const { R, A, cast, wall, door, pillar, steps } = p;
    cast(10, 68, 94, 5);
    wall('#e0c898', 12, 22, 88, 44, 4);
    R(sh('#e0c898', -0.6), 8, 18, 96, 5); R(sh('#e0c898', 0.8), 8, 18, 96, 1);
    for (let x = 12; x < 100; x += 8) R('#e0c898', x, 14, 5, 4);
    for (const x of [22, 78]) { R('#3a2418', x, 32, 12, 16); R(TIMBER, x, 32, 12, 2); for (let i = x + 2; i < x + 12; i += 3) R(TIMBER, i, 34, 1, 14); R(sh(TIMBER, 0.6), x - 1, 48, 14, 2); }
    door(48, 40, 16, 26, '#6a3a22');
    for (const x of [44, 65]) pillar('#c9a870', x, 38, 28, 3);
    R(GOLDC, 46, 35, 20, 2); A(SHADE, 0.3, 44, 38, 24, 4);
    steps(STONE, 46, 66, 20, 2);
    R(RED, 16, 52, 6, 10); R(sh(RED, 0.8), 16, 52, 6, 1);      // a strongbox by the door
    R(GOLDC, 18, 56, 2, 2);
  });

  // The nawab's pavilion: a great striped tent with an open front, poles and pennants.
  T('c18_pavilion', 144, 92, p => {
    const { R, A, E, cast, flag } = p;
    cast(12, 88, 124, 6);
    const G = '#2f7a5a';
    // back wall of cloth, in deep shade
    R('#3a2a3a', 20, 44, 104, 42); A('#ffb050', 0.12, 20, 60, 104, 26);
    // the roof: a wide peaked canopy in green and cream stripes
    for (let j = 0; j < 30; j++) {
      const t = j / 29, half = Math.round(10 + t * 62);
      for (let x = 72 - half; x < 72 + half; x++) {
        const band = Math.floor((x - 72) / (4 + t * 5)) % 2 === 0;
        let c = band ? G : CANVAS;
        c = x < 72 - half * 0.3 ? sh(c, 0.5) : x > 72 + half * 0.45 ? sh(c, -0.8) : c;
        R(c, x, 14 + j, 1, 1);
      }
    }
    for (let x = 10; x < 134; x += 6) { R(GOLDC, x, 44, 3, 3); R(sh(G, -0.4), x + 3, 44, 3, 2); }   // the scalloped fringe
    A(SHADE, 0.35, 20, 47, 104, 5);
    for (const x of [20, 46, 96, 122]) { R(DARKWOOD, x, 44, 2, 42); R(sh(DARKWOOD, 0.9), x, 44, 1, 42); }
    // side curtains tied back
    for (let j = 0; j < 40; j++) { R(sh(G, -0.3), 22, 46 + j, Math.max(2, 10 - j * 0.2), 1); R(sh(G, -0.9), 122 - Math.max(2, 10 - j * 0.2), 46 + j, Math.max(2, 10 - j * 0.2), 1); }
    // a low seat with cushions inside
    R('#7a2f3a', 58, 74, 28, 8); R(sh('#7a2f3a', 1), 58, 74, 28, 1); E(GOLDC, 64, 73, 4, 2.5); E('#2f5fa8', 80, 73, 4, 2.5);
    R(GOLDC, 71, 8, 2, 6); flag(72, 0, [G, G], 12);
  });
}

// ---------------------------------------------------------------- Calcutta

function paintCalcutta(scene) {
  const T = (key, w, h, fn, o) => tex(scene, key, w, h, fn, o);

  // Government House: white, wide, with a columned porch, a pediment and wings.
  T('c18_govhouse', 208, 116, p => {
    const { R, A, cast, wall, pillar, steps, window, gable, door, flag } = p;
    cast(14, 111, 184, 7);
    wall(WHITE, 12, 50, 184, 58, 4);                       // the wings
    for (const x of [22, 40, 58, 142, 160, 178]) { window(x, 60, 8, 12); window(x, 84, 8, 12); }
    R(sh(WHITE, -0.5), 12, 78, 184, 2);
    R(sh(WHITE, -0.4), 8, 46, 192, 5); R('#ffffff', 8, 46, 192, 1);
    for (let x = 12; x < 196; x += 6) R(sh(WHITE, -0.2), x, 42, 3, 4);   // a balustrade along the roof
    // the centre block steps forward into the light
    wall('#fbf8f0', 76, 40, 56, 68, 3);
    A(SHADE, 0.28, 78, 52, 52, 54);                        // the deep porch
    door(98, 78, 12, 30, DARKWOOD, true);
    for (const x of [78, 90, 114, 126]) pillar('#ffffff', x, 52, 56, 4);
    gable('#fbf8f0', 104, 24, 64, 16);
    R(sh(WHITE, -0.8), 72, 40, 64, 3); R('#ffffff', 72, 40, 64, 1);
    R(GOLDC, 101, 31, 6, 5); R(sh(GOLDC, 1), 101, 31, 6, 1);
    steps(STONE, 84, 108, 40, 3);
    flag(104, 6, [RED, WHITE, BLUE], 18);
  });

  // The school: brick, with tall windows, a bell and a board over the door.
  T('c18_school', 112, 88, p => {
    const { R, A, cast, bricks, roof, window, door, steps } = p;
    cast(10, 84, 94, 5);
    bricks('#a85a3a', 12, 36, 88, 46);
    for (const x of [20, 34, 70, 84]) window(x, 48, 8, 16);
    door(48, 56, 16, 26, '#2f5a4a', true);
    R(WHITE, 42, 46, 28, 7); R(sh(WHITE, -0.6), 42, 52, 28, 1);
    for (let x = 45; x < 68; x += 3) R('#22202e', x, 48, 2, 3);          // "SCHOOL", more or less
    roof(SLATE, 6, 18, 100, 20, { top: 0.6 });
    // the bell in its little turret
    R(PLASTER, 50, 4, 12, 14); R(sh(PLASTER, -0.8), 60, 4, 2, 14); R('#1c1020', 53, 8, 6, 8);
    R(GOLDC, 54, 10, 4, 4); R('#fff2b0', 54, 10, 1, 2); R(SLATE, 48, 1, 16, 4); R(sh(SLATE, 0.8), 48, 1, 16, 1);
    steps(STONE, 46, 82, 20, 2);
    A(SHADE, 0.2, 12, 36, 88, 4);
  });

  // A bungalow: one low floor, a porch all round, a wide thatched roof.
  T('c18_bungalow', 112, 66, p => {
    const { R, A, cast, wall, thatch, pillar, shutter, door, bush } = p;
    cast(10, 62, 96, 5);
    wall(PLASTER, 14, 32, 84, 28, 4);
    shutter(26, 40, 7, 11, '#3a6a8a'); shutter(80, 40, 7, 11, '#3a6a8a');
    door(50, 38, 12, 22, DARKWOOD, true);
    A(SHADE, 0.3, 14, 32, 84, 10);
    R(sh(TIMBER, 0.2), 8, 58, 96, 4); R(sh(TIMBER, 1), 8, 58, 96, 1);
    for (let x = 10; x < 104; x += 15) pillar(TIMBER, x, 34, 24, 2);
    thatch(THATCH, 2, 8, 108, 26, { peak: 0.26 });
    bush(4, 56, 5); bush(108, 56, 5, '#4a8a3a');
  });

  // A whitewashed chapel with a steeple (also used for the mission in Hawaii).
  chapel(scene, 'c18_chapel', 80, 100, PLASTER);

  // A crate of English books on the dock.
  T('c18_bookcrate', 48, 30, p => {
    const { E, R, planks } = p;
    E(SHADE, 26, 27, 20, 3, 0.22);
    planks('#9a6a3a', 4, 12, 30, 15, false);
    const cols = ['#7a2f3a', '#2f5a4a', '#2a3a6a', '#7a5a2a', '#5a2a5a', '#2f5a4a', '#7a2f3a'];
    cols.forEach((c, i) => { R(c, 6 + i * 4, 4 + (i % 2), 3, 9); R(sh(c, 0.9), 6 + i * 4, 4 + (i % 2), 1, 9); R(GOLDC, 6 + i * 4, 7 + (i % 2), 3, 1); });
    for (const [x, y, c] of [[36, 22, '#2a3a6a'], [35, 18, '#7a2f3a'], [37, 14, '#7a5a2a']]) { R(c, x, y, 10, 4); R('#f4ead0', x + 1, y + 1, 8, 2); R(sh(c, 0.9), x, y, 10, 1); }
  });

  indiaman(scene, 'c18_ship_uk', [RED, WHITE, RED], '#f4f1e8', '#3a2a22');
}

function chapel(scene, key, w, h, col) {
  tex(scene, key, w, h, p => {
    const { R, A, cast, wall, roof, window, door, steps, planks } = p;
    const cx = w / 2, base = h - 6;
    cast(8, base + 2, w - 16, 5);
    // the nave
    if (col === WHITE) { planks(col, 10, base - 44, w - 20, 44, false); A(SHADE, 0.3, 10, base - 44, w - 20, 3); } else wall(col, 10, base - 44, w - 20, 44, 3);
    for (const x of [16, w - 24]) { window(x, base - 34, 8, 18, sh(col, -0.6), '#3a4a7a'); R('#e8b84a', x + 2, base - 30, 1, 3); }
    roof(SLATE, 6, base - 58, w - 12, 16, { top: 0.4 });
    // the steeple
    wall(col, cx - 10, base - 78, 20, 78 - 44 + 16, 2);
    R('#1c1020', cx - 3, base - 72, 6, 9); R(GOLDC, cx - 1, base - 68, 2, 3);
    for (let j = 0; j < 14; j++) { const half = Math.round((j + 1) / 14 * 11); R(j < 6 ? sh(SLATE, 0.6) : SLATE, cx - half, base - 92 + j, half * 2, 1); R(sh(SLATE, -1.2), cx + half - 2, base - 92 + j, 2, 1); }
    R(GOLDC, cx - 1, base - 99, 2, 8); R(GOLDC, cx - 3, base - 97, 6, 2);     // the cross
    door(cx - 6, base - 22, 12, 22, '#5a3622');
    steps(STONE, cx - 8, base, 16, 2);
  });
}

// ---------------------------------------------------------------- Delhi

function paintDelhi(scene) {
  const T = (key, w, h, fn, o) => tex(scene, key, w, h, fn, o);

  // The gate of the Mughal fort: red sandstone, a tall pointed arch, domed kiosks on the towers.
  T('c18_redfort', 208, 120, p => {
    const { R, A, E, cast, stone } = p;
    cast(14, 115, 184, 7);
    stone(SAND, 12, 56, 184, 58);
    for (let x = 12; x < 196; x += 9) { R(SAND, x, 50, 6, 6); R(sh(SAND, 0.9), x, 50, 6, 1); R(sh(SAND, -1), x + 5, 51, 1, 5); }
    A(SHADE, 0.2, 140, 56, 56, 58);
    // the gatehouse, taller and further forward
    stone(sh(SAND, 0.25), 70, 30, 68, 84);
    R(WHITE, 74, 36, 60, 2); R(WHITE, 74, 36, 2, 74); R(WHITE, 132, 36, 2, 74);
    for (let j = 0; j < 54; j++) {                           // the great pointed arch
      const t = j / 53, half = t < 0.4 ? Math.round(18 * Math.sqrt(t / 0.4)) : 18;
      R('#24182a', 104 - half, 56 + j, half * 2, 1);
    }
    A('#ffb050', 0.25, 92, 96, 24, 14); R(sh(SAND, -1.4), 84, 54, 40, 2);
    for (const x of [78, 124]) { R('#24182a', x, 44, 6, 9); R(WHITE, x - 1, 43, 8, 1); }
    // towers with domed kiosks
    for (const x of [58, 138]) {
      stone(SAND, x, 22, 12, 92); R(sh(SAND, 0.9), x, 22, 1, 92); R(sh(SAND, -1.2), x + 11, 22, 1, 92);
      R(sh(SAND, -0.8), x - 2, 20, 16, 3);
      for (const dx of [0, 5, 10]) R(WHITE, x + dx, 12, 2, 8);
      E(WHITE, x + 6, 10, 8, 6); E('#ffffff', x + 3, 8, 3, 2); R(sh(WHITE, -0.8), x - 2, 11, 16, 2); R(GOLDC, x + 5, 1, 2, 4);
    }
    for (const x of [86, 104, 122]) { E(WHITE, x, 26, 5, 4); R(sh(WHITE, -0.8), x - 6, 27, 12, 2); R(GOLDC, x, 19, 1, 3); for (const dx of [-4, 3]) R(WHITE, x + dx, 28, 1, 3); }
  });

  // Barracks: a long low block with an arcade along the front.
  T('c18_barracks', 144, 66, p => {
    const { R, A, cast, wall, roof, pillar } = p;
    cast(10, 62, 126, 5);
    wall('#e8dcc0', 10, 26, 124, 34, 4);
    A(SHADE, 0.3, 10, 34, 124, 26);
    for (let x = 16; x < 126; x += 18) { R('#24182a', x + 3, 40, 10, 20); R('#3a2418', x + 3, 40, 10, 1); }
    for (let x = 12; x < 134; x += 18) pillar('#f4efe2', x, 32, 28, 3);
    R(sh('#e8dcc0', -0.6), 8, 30, 128, 3);
    roof(TERRA, 4, 10, 136, 18, { top: 0.82 });
    R(RED, 4, 58, 10, 4); R(RED, 130, 58, 10, 4);
  });

  // Crates of the new rifles and their cartridges.
  T('c18_riflecrates', 48, 30, p => {
    const { E, R, planks } = p;
    E(SHADE, 26, 27, 20, 3, 0.22);
    planks('#8a6a3a', 2, 16, 26, 11, false); planks('#8a6a3a', 22, 6, 24, 10, false); planks('#7a5a2a', 30, 17, 16, 10, false);
    for (const [x, y] of [[4, 12], [8, 11], [12, 12]]) { R(DARKWOOD, x, y, 20, 2); R('#8a94a0', x + 14, y, 9, 1); }   // rifles laid across
    R('#f4ead0', 33, 20, 8, 4); R('#22202e', 35, 21, 4, 1);
  });

  // A telegraph pole with its cross arm, insulators and wires.
  T('c18_telegraph', 16, 60, p => {
    const { R, E, A } = p;
    E(SHADE, 10, 58, 6, 2, 0.25);
    R(TIMBER, 7, 4, 2, 54); R(sh(TIMBER, 0.9), 7, 4, 1, 54);
    R(TIMBER, 1, 9, 14, 2); R(sh(TIMBER, 0.8), 1, 9, 14, 1); R(TIMBER, 3, 15, 10, 2);
    for (const x of [1, 5, 10, 14]) { R('#cfe4e8', x, 6, 1, 3); R('#ffffff', x, 6, 1, 1); }
    A('#22202e', 0.6, 0, 7, 16, 1);
  });
}

// ---------------------------------------------------------------- Natal

function paintNatal(scene) {
  const T = (key, w, h, fn, o) => tex(scene, key, w, h, fn, o);

  // A round thatched house of the Zulu homestead.
  T('c18_hut', 48, 42, p => {
    const { R, A, E, cast } = p;
    cast(4, 39, 40, 4);
    for (let j = 0; j < 32; j++) {
      const t = j / 31, half = Math.round(21 * Math.sqrt(1 - (1 - t) * (1 - t)));
      for (let x = 24 - half; x < 24 + half; x++) {
        const u = (x - (24 - half)) / (half * 2 || 1);
        let c = u < 0.35 ? sh(THATCH, 0.6) : u > 0.7 ? sh(THATCH, -0.9) : THATCH;
        if (hash(x, j, 4) < 0.2) c = sh(c, -0.6);
        R(c, x, 7 + j, 1, 1);
      }
      if (j % 6 === 5) A(DARKWOOD, 0.45, 24 - half + 1, 7 + j, half * 2 - 2, 1);      // bindings round the dome
    }
    R('#1c1020', 19, 27, 10, 12); E('#1c1020', 24, 27, 5, 4); R(sh(THATCH, -1.2), 18, 26, 1, 13); R(sh(THATCH, -1.2), 29, 26, 1, 13);
    R(DARKWOOD, 23, 3, 2, 5);
  });

  // A rack of cattle-hide shields and short spears.
  T('c18_shields', 48, 32, p => {
    const { R, E } = p;
    E(SHADE, 26, 29, 20, 3, 0.22);
    R(TIMBER, 2, 12, 44, 2); R(TIMBER, 4, 12, 2, 17); R(TIMBER, 42, 12, 2, 17);
    for (const [x, c1, c2] of [[12, '#f1ece0', '#3a2418'], [24, '#7a4a2a', '#f1ece0'], [36, '#22202e', '#f1ece0']]) {
      E(sh(c1, -0.9), x + 1, 18, 5, 10); E(c1, x, 17, 5, 10); E(sh(c1, 0.8), x - 2, 12, 2, 4);
      R(c2, x - 3, 13, 2, 3); R(c2, x + 1, 17, 2, 3); R(c2, x - 2, 21, 2, 3);
      R(DARKWOOD, x, 4, 1, 25);
    }
    for (const x of [6, 18, 30]) { R(DARKWOOD, x, 3, 1, 24); R('#c9ccd6', x - 1, 0, 3, 4); R('#ffffff', x - 1, 0, 1, 3); }
  });

  // Two head of cattle, grazing.
  T('c18_cattle', 48, 30, p => {
    const { R, E } = p;
    const cow = (x, y, col, patch) => {
      E(SHADE, x + 10, y + 13, 11, 2.5, 0.25);
      R(col, x + 2, y + 2, 16, 8); R(sh(col, 0.8), x + 2, y + 2, 16, 1); R(sh(col, -1), x + 2, y + 9, 16, 1);
      R(patch, x + 6, y + 3, 5, 4); R(patch, x + 13, y + 6, 3, 3);
      for (const lx of [3, 6, 13, 16]) R(sh(col, -0.8), x + lx, y + 10, 2, 4);
      R(col, x + 17, y, 6, 6); R(sh(col, -0.6), x + 21, y + 4, 3, 3); R('#22202e', x + 20, y + 2, 1, 1);
      R('#f4ead0', x + 17, y - 2, 1, 3); R('#f4ead0', x + 22, y - 2, 1, 3);
      R(sh(col, -1), x + 1, y + 3, 1, 7);
    };
    cow(1, 3, '#8a5232', '#f1ece0'); cow(22, 14, '#2a2428', '#f1ece0');
  });

  // The farm at Rorke's Drift: a stone house with a thatched roof and a veranda.
  T('c18_farmhouse', 112, 72, p => {
    const { R, A, cast, stone, thatch, pillar, window, door } = p;
    cast(10, 68, 94, 5);
    stone('#c9b89a', 12, 34, 88, 32);
    window(22, 44, 8, 10); window(82, 44, 8, 10);
    door(50, 42, 12, 24, DARKWOOD);
    A(SHADE, 0.28, 12, 34, 88, 9);
    for (let x = 10; x < 104; x += 18) pillar(TIMBER, x, 36, 30, 2);
    thatch(THATCH, 4, 10, 104, 26, { peak: 0.22 });
    R('#8a7a6a', 82, 4, 8, 12); R(sh('#8a7a6a', 0.8), 82, 4, 8, 1); R(sh('#8a7a6a', -1), 88, 5, 2, 11);
    // sacks piled as a barricade by the door
    for (const [x, y] of [[66, 60], [74, 60], [70, 55]]) { R('#c9a870', x, y, 8, 6); R(sh('#c9a870', 0.8), x, y, 8, 1); R(sh('#c9a870', -1), x, y + 5, 8, 1); }
  });

  // A covered wagon of the Great Trek, with a pair of oxen.
  T('c18_wagon', 80, 46, p => {
    const { R, A, E } = p;
    E(SHADE, 28, 43, 26, 3, 0.25); E(SHADE, 64, 43, 14, 2.5, 0.22);
    // the canvas tilt over its hoops
    for (let j = 0; j < 18; j++) {
      const t = j / 17, inset = Math.round(6 * (1 - Math.sqrt(t)));
      for (let x = 6 + inset; x < 46 - inset; x++) {
        const u = (x - 6) / 40;
        R(u < 0.3 ? sh(CANVAS, 0.6) : u > 0.75 ? sh(CANVAS, -0.8) : CANVAS, x, 8 + j, 1, 1);
      }
    }
    for (const x of [14, 24, 34]) A(DARKWOOD, 0.35, x, 9, 1, 17);
    R('#3a2a2a', 40, 14, 5, 12);                                      // the open front
    R(TIMBER, 4, 26, 44, 8); R(sh(TIMBER, 0.9), 4, 26, 44, 1); R(sh(TIMBER, -1), 4, 33, 44, 1);
    for (let x = 8; x < 46; x += 6) R(sh(TIMBER, -0.7), x, 27, 1, 6);
    for (const [x, r] of [[12, 7], [38, 6]]) { E(DARKWOOD, x, 36, r, r); E(sh(TIMBER, 0.5), x, 36, r - 2, r - 2); E(DARKWOOD, x, 36, 1.5, 1.5); R(DARKWOOD, x - r + 1, 36, r * 2 - 2, 1); R(DARKWOOD, x, 36 - r + 1, 1, r * 2 - 2); }
    R(DARKWOOD, 48, 31, 12, 1);                                       // the pole to the yoke
    // an ox
    const col = '#a8703a';
    R(col, 56, 28, 16, 8); R(sh(col, 0.8), 56, 28, 16, 1); R(sh(col, -1), 56, 35, 16, 1);
    for (const lx of [57, 60, 67, 70]) R(sh(col, -0.8), lx, 36, 2, 6);
    R(col, 71, 26, 6, 6); R('#22202e', 75, 28, 1, 1); R('#f4ead0', 71, 23, 1, 4); R('#f4ead0', 76, 23, 1, 4);
    R(DARKWOOD, 68, 26, 2, 4);
  });
}

// ---------------------------------------------------------------- Honolulu

function paintHonolulu(scene) {
  const T = (key, w, h, fn, o) => tex(scene, key, w, h, fn, o);

  // A Western-style palace: two floors of verandas, corner towers and a centre tower.
  T('c18_palace', 176, 116, p => {
    const { R, A, cast, wall, pillar, steps, door, flag } = p;
    cast(12, 111, 156, 7);
    const C = '#e8e0cc';
    wall(C, 16, 44, 144, 64, 3);
    // two tiers of veranda: dark behind, pale columns and arches in front
    for (const y of [50, 80]) {
      A(SHADE, 0.38, 18, y, 140, 24);
      for (let x = 22; x < 154; x += 12) { pillar('#fbf8f0', x, y, 24, 2); R('#fbf8f0', x - 3, y, 8, 2); }
      R(sh(C, -0.4), 16, y + 22, 144, 4); R('#ffffff', 16, y + 22, 144, 1);
      for (let x = 18; x < 158; x += 4) R(sh(C, -0.9), x, y + 23, 1, 3);
    }
    R(sh(C, -0.5), 12, 40, 152, 5); R('#ffffff', 12, 40, 152, 1);
    // towers: four corners and a taller one in the middle
    for (const [x, w, top] of [[12, 18, 26], [146, 18, 26], [76, 24, 8]]) {
      wall(C, x, top, w, 44 - top + 4, 2);
      R('#24182a', x + w / 2 - 2, top + 6, 4, 8); R('#ffffff', x + w / 2 - 3, top + 5, 6, 1);
      R(SLATE, x - 2, top - 4, w + 4, 5); R(sh(SLATE, 0.8), x - 2, top - 4, w + 4, 1); R(sh(SLATE, -1), x + w, top - 3, 2, 4);
      for (let i = x - 1; i < x + w + 2; i += 3) R(GOLDC, i, top - 6, 1, 2);
    }
    door(82, 86, 12, 22, DARKWOOD, true);
    steps(STONE, 74, 108, 28, 3);
    flag(88, 0, [WHITE, RED, BLUE, WHITE], 12);
  });

  // The mission: a white wooden church in the New England style.
  chapel(scene, 'c18_mission', 112, 100, WHITE);

  // A stand of sugar cane.
  T('c18_canefield', 48, 44, p => {
    const { R, E } = p;
    E(SHADE, 26, 41, 22, 3, 0.25);
    for (let i = 0; i < 26; i++) {
      const x = 2 + Math.round(hash(i, 1, 3) * 43), top = 4 + Math.round(hash(i, 2, 3) * 12), g = hash(i, 3, 3);
      const stalk = g < 0.5 ? '#9aa84a' : '#b8a83a', leaf = g < 0.33 ? '#3f8a3a' : g < 0.66 ? '#5aa03a' : '#2f6a32';
      R(stalk, x, top + 6, 2, 36 - top); R(sh(stalk, 0.8), x, top + 6, 1, 36 - top);
      for (let j = top + 10; j < 40; j += 6) R(sh(stalk, -1), x, j, 2, 1);
      R(leaf, x - 3, top + 2, 3, 2); R(leaf, x + 2, top, 3, 2); R(leaf, x - 2, top + 5, 2, 2); R(leaf, x + 2, top + 4, 4, 1); R(sh(leaf, 0.8), x, top - 1, 1, 6);
    }
  });

  // The sugar mill: a boiling house with a tall brick chimney and a plume of smoke.
  T('c18_mill', 112, 104, p => {
    const { R, A, cast, bricks, wall, roof, door, window, smoke } = p;
    cast(10, 100, 94, 5);
    // chimney
    for (let j = 0; j < 80; j++) { const wv = 10 + Math.round(j / 80 * 6); R(BRICK, 84 - wv / 2, 18 + j, wv, 1); R(sh(BRICK, 0.8), 84 - wv / 2, 18 + j, 2, 1); R(sh(BRICK, -1.1), 84 + wv / 2 - 3, 18 + j, 3, 1); if (j % 4 === 3) A(SHADE, 0.3, 84 - wv / 2, 18 + j, wv, 1); }
    R(sh(BRICK, -0.8), 77, 16, 14, 3); R('#1c1020', 80, 15, 8, 1);
    smoke(84, 9, 7, '#c8c4c0', 0.6); smoke(92, 4, 5, '#d8d4d0', 0.45); smoke(76, 5, 4, '#e0dcd8', 0.35);
    // the boiling house
    wall('#d8c8a8', 8, 54, 70, 44, 4);
    door(30, 68, 18, 30, TIMBER, true);
    A('#ff8a2a', 0.35, 32, 84, 14, 14);                              // the glow of the boiling pans
    window(14, 66, 8, 10); window(58, 66, 8, 10);
    roof('#7a5a4a', 2, 36, 82, 20, { top: 0.6 });
    // cane stacked by the door, a barrel of sugar
    for (let i = 0; i < 5; i++) { R('#9aa84a', 52, 88 + i * 2, 20, 1); R('#b8a83a', 54, 89 + i * 2, 18, 1); }
    R(TIMBER, 10, 86, 10, 12); R(sh(TIMBER, 0.9), 10, 86, 2, 12); R(IRON, 10, 89, 10, 1); R(IRON, 10, 94, 10, 1);
  });

  // An iron steam warship: funnel, two short masts, big guns.
  T('c18_steamship', 144, 100, p => {
    const { R, A, smoke, flag } = p;
    const GREY = '#6a7080';
    smoke(84, 14, 9, '#4a4650', 0.55); smoke(98, 8, 7, '#5a5660', 0.45); smoke(112, 5, 5, '#6a6670', 0.35);
    mast(p, 40, 30, 46); mast(p, 108, 34, 42);
    R(DARKWOOD, 30, 40, 22, 1); R(DARKWOOD, 98, 44, 22, 1);
    flag(40, 22, [RED, WHITE, RED, WHITE]);
    // the funnel
    R('#c9a860', 68, 28, 12, 34); R(sh('#c9a860', 0.9), 68, 28, 3, 34); R(sh('#c9a860', -1.1), 77, 28, 3, 34); R('#22202e', 68, 28, 12, 5);
    // deckhouse and gun turrets
    R(WHITE, 54, 62, 40, 12); R(sh(WHITE, -0.7), 54, 72, 40, 2); R('#ffffff', 54, 62, 40, 1);
    for (let x = 58; x < 90; x += 7) R('#2a3a5a', x, 66, 3, 3);
    for (const [x, dir] of [[26, -1], [112, 1]]) { R(GREY, x, 64, 14, 10); R(sh(GREY, 0.9), x, 64, 14, 1); R(sh(GREY, -1), x + 12, 65, 2, 9); R(IRON, dir < 0 ? x - 12 : x + 14, 67, 12, 3); R('#7a7a88', dir < 0 ? x - 12 : x + 14, 67, 12, 1); }
    hull(p, '#4a4e5a', 8, 138, 92, 18, { stern: 4, bow: 6, stripe: '#8a2a2a', rivets: true });
    A('#ffffff', 0.5, 126, 92, 14, 2);
  });
}

// ---------------------------------------------------------------- small things

function paintSmall(scene) {
  const S = (key, w, h, fn, o) => tex(scene, key, w, h, fn, o);
  // the gold arrow that shows where to go
  S('c18_goal', 13, 11, ({ R }) => {
    R('#ffd75e', 0, 4, 7, 3);
    for (let c = 6; c <= 12; c++) { const h = 12 - c; R('#ffd75e', c, 5 - h, 1, 2 * h + 1); }
    R('#fff2b0', 1, 5, 9, 1);
  });
  // the gold ring on the ground where a load goes, and its signpost
  S('c18_ring', 44, 22, ({ R, A, E }) => {
    E('#ffd75e', 22, 11, 21, 10, 0.16); E('#ffd75e', 22, 11, 14, 6.5, 0.12);
    for (let i = 0; i < 28; i++) {
      if (i % 4 === 3) continue;
      const a = i / 28 * Math.PI * 2, x = 22 + Math.cos(a) * 19.5, y = 11 + Math.sin(a) * 8.5;
      A(SHADE, 0.4, x, y + 1, 2, 1); R(Math.sin(a) < 0 ? '#fff2b0' : '#ffd75e', x, y, 2, 1);
    }
  }, { noLine: true });
  S('c18_sign', 18, 24, ({ R, E }) => {
    E(SHADE, 10, 22, 6, 2, 0.25);
    R(TIMBER, 8, 8, 2, 14); R(sh(TIMBER, 0.9), 8, 8, 1, 14);
    R('#e8d8a8', 1, 1, 16, 9); R('#fff2c8', 1, 1, 16, 1); R(sh('#e8d8a8', -1), 1, 9, 16, 1);
    R('#b8862a', 8, 3, 2, 3); R('#b8862a', 6, 5, 6, 1); R('#b8862a', 7, 6, 4, 1); R('#b8862a', 8, 7, 2, 1);   // an arrow pointing down
  });
  // things you carry
  S('c18_chest', 14, 12, ({ planks, R }) => { planks('#7a4a2a', 0, 1, 14, 11, false); R(IRON, 0, 4, 14, 1); R(GOLDC, 6, 5, 2, 3); R(sh('#7a4a2a', 1), 1, 1, 12, 1); });
  S('c18_book', 13, 12, ({ R }) => {
    R('#2a3a6a', 0, 8, 13, 4); R('#f4ead0', 1, 9, 11, 2); R('#7a2f3a', 1, 4, 12, 4); R('#f4ead0', 2, 5, 10, 2);
    R('#2f5a4a', 0, 0, 12, 4); R('#f4ead0', 1, 1, 10, 2); R(GOLDC, 3, 0, 2, 1); R(GOLDC, 4, 4, 2, 1);
  });
  S('c18_cane', 16, 12, ({ R }) => {
    for (let i = 0; i < 5; i++) { R(i % 2 ? '#b8a83a' : '#9aa84a', 0, 1 + i * 2, 16, 2); R('#6a7a2a', 5, 1 + i * 2, 1, 2); R('#6a7a2a', 11, 1 + i * 2, 1, 2); }
    R('#c9a870', 3, 0, 2, 12); R('#c9a870', 12, 0, 2, 12); R('#3f8a3a', 14, 0, 2, 3);
  });
  // boss bullets: an explosive shell, a flying cog and a hot cinder
  S('c18_shell', 9, 12, ({ E, R }) => { E(IRON, 4.5, 7, 4, 5); R(IRON, 2, 2, 5, 5); E('#8a8a98', 3, 5, 1.5, 2.5); R(GOLDC, 3, 0, 3, 2); R('#ff8a2a', 4, 0, 1, 1); });
  S('c18_cog', 11, 11, ({ E, R }) => {
    for (const [x, y] of [[4, 0], [4, 9], [0, 4], [9, 4], [1, 1], [8, 1], [1, 8], [8, 8]]) R('#8a7a5a', x, y, 2, 2);
    E('#b89a5a', 5.5, 5.5, 4, 4); E('#e8c87a', 4.5, 4.5, 1.5, 1.5); E('#3a2a22', 5.5, 5.5, 1.5, 1.5);
  });
  S('c18_ember', 8, 8, ({ E, R }) => { E('#ff8a2a', 4, 4, 3.5, 3.5); E('#ffe08a', 3.5, 3.5, 1.5, 1.5); R('#ffffff', 3, 3, 1, 1); });
}

// ---------------------------------------------------------------- the boss

function paintBoss(scene) {
  // The Iron Leviathan: an ironclad steam warship brought to life by the rift.
  tex(scene, 'c18_leviathan', 64, 64, p => {
    const { R, E, A, smoke } = p;
    E(SHADE, 32, 61, 28, 3, 0.35);
    smoke(30, 8, 7, '#3a3440', 0.7); smoke(40, 4, 5, '#4a4450', 0.55); smoke(20, 4, 4, '#5a5460', 0.4);
    mast(p, 12, 16, 30); mast(p, 52, 18, 28);
    R('#8a7a5a', 26, 14, 9, 28); R(sh('#8a7a5a', 0.9), 26, 14, 2, 28); R(sh('#8a7a5a', -1.1), 33, 14, 2, 28); R('#22202e', 26, 14, 9, 4);
    R('#b8312a', 26, 22, 9, 3);
    R('#5a6070', 16, 36, 32, 8); R(sh('#5a6070', 0.9), 16, 36, 32, 1);
    R(IRON, 2, 40, 14, 3); R(IRON, 48, 40, 14, 3); R('#7a7a88', 2, 40, 14, 1); R('#7a7a88', 48, 40, 14, 1);   // the big guns
    hull(p, '#3a3e4a', 4, 62, 56, 12, { stern: 4, bow: 5, rivets: true });
    // glowing eyes in the deckhouse and fire in the gun ports
    E('#ff5d3a', 25, 40, 1.8, 1.4); E('#ff5d3a', 37, 40, 1.8, 1.4); R('#ffe08a', 25, 40, 1, 1); R('#ffe08a', 37, 40, 1, 1);
    for (let x = 12; x < 54; x += 8) A('#ff8a2a', 0.85, x, 49, 3, 3);
    A('#c9b8ff', 0.4, 28, 0, 6, 4); R('#c9b8ff', 30, 1, 2, 2);
  });
}

// ---------------------------------------------------------------- minigame backdrops

// A dark, quiet painting that sits behind a minigame: a sky that fades down,
// far shapes, near shapes and a vignette, all in deep tones so the cards and
// words on top stay easy to read.
const BG_W = 392, BG_H = 196;
function backdrop(scene, key, top, bottom, fn) {
  tex(scene, key, BG_W, BG_H, p => {
    const { R, A } = p;
    for (let y = 0; y < BG_H; y += 4) R(mixc(top, bottom, y / BG_H), 0, y, BG_W, 4);
    for (let i = 0; i < 40; i++) A('#ffffff', 0.05 + hash(i, 3, 2) * 0.1, Math.round(hash(i, 1, 2) * BG_W), Math.round(hash(i, 2, 2) * 70), 1, 1);   // faint stars
    fn(p);
    for (const y of [0, BG_H - 5]) { R(PAL.iron, 0, y, BG_W, 5); R('#8a96a2', 0, y, BG_W, 1); for (let x = 6; x < BG_W; x += 16) { R('#c2ccd6', x, y + 1, 2, 2); R('#1c222a', x, y + 3, 2, 1); } }
    for (const [ox, dir] of [[0, 1], [BG_W - 3, -1]]) for (let k = 0; k < 5; k++) for (let j = 0; j < 30; j++) A(k % 2 ? '#123c2c' : PAL.jungle, 0.9, ox + dir * j * (1.6 - k * 0.22), 5 + Math.round(j * j / (60 - k * 9)) + k * 2, 3, 3);
    for (let i = 0; i < 10; i++) { A('#000000', 0.05, 0, 0, BG_W, 10 - i); A('#000000', 0.05, 0, BG_H - 10 + i, BG_W, 10 - i); A('#000000', 0.04, 0, 0, 16 - i, BG_H); A('#000000', 0.04, BG_W - 16 + i, 0, 16 - i, BG_H); }
  }, { noLine: true });
}
// a row of hills: a silhouette whose top is a slow wave
function hills(p, col, base, amp, seed, light) {
  for (let x = 0; x < BG_W; x++) {
    const y = base - Math.round(amp * (0.5 + 0.5 * Math.sin(x / 37 + seed)) + amp * 0.4 * Math.sin(x / 13 + seed * 2));
    p.R(col, x, y, 1, BG_H - y);
    if (light) p.R(light, x, y, 1, 1);
  }
}

function paintBackdrops(scene) {
  // Java: a moonlit harbor, palms and a ship at anchor.
  backdrop(scene, 'c18_bg_java', '#101830', '#1c3048', p => {
    const { R, A, E } = p;
    E('#f4ecc8', 320, 34, 12, 12, 0.5); E('#fff8e0', 317, 31, 7, 7, 0.35);
    hills(p, '#14283a', 118, 14, 1, '#1e3a50');
    R('#0e2236', 0, 128, BG_W, 68);
    for (let i = 0; i < 30; i++) A('#f4ecc8', 0.12, 280 + Math.round(hash(i, 5, 1) * 80), 130 + i * 2, 6 + Math.round(hash(i, 6, 1) * 22), 1);
    R('#0a141e', 60, 104, 70, 20); R('#0a141e', 92, 50, 2, 56); R('#0a141e', 70, 64, 2, 42); R('#0a141e', 114, 70, 2, 36);
    for (const [x, y, w] of [[78, 60, 30], [80, 78, 26], [60, 72, 20], [106, 78, 18]]) A('#2a3e52', 0.9, x, y, w, 12);
    hills(p, '#0a1420', 190, 10, 4);
    for (const x of [18, 44, 350, 372]) { R('#081018', x, 96, 3, 100); for (let k = -3; k <= 3; k++) for (let j = 0; j < 16; j++) R('#081018', x + 1 + k * j * 0.45, 92 + Math.abs(k) * 2 + j * 0.9, 2, 2); }
  });
  // Plassey: two camps under a dusty dawn, tents and standards.
  backdrop(scene, 'c18_bg_plan', '#2a1c2a', '#4a2e24', p => {
    const { R, A, E } = p;
    E('#ffb060', 196, 120, 60, 26, 0.18); E('#ffd08a', 196, 124, 30, 12, 0.2);
    hills(p, '#2e1e22', 130, 10, 2, '#4a3028');
    const tent = (x, y, s, c) => { for (let j = 0; j < 14 * s; j++) { const half = Math.round(j * 0.9) + 1; R(c, x - half, y + j, half * 2, 1); R(sh(c, 0.8), x - half, y + j, 2, 1); } R('#120a14', x - 2, y + 7 * s, 4, 7 * s); };
    for (const [x, c] of [[40, '#4a2a2a'], [76, '#3e2426'], [112, '#4a2a2a']]) { tent(x, 122, 1.2, c); R('#3a2024', x + 14, 104, 1, 30); R('#7a2a2a', x + 15, 104, 8, 5); }
    for (const [x, c] of [[280, '#243a30'], [316, '#1e3028'], [352, '#243a30']]) { tent(x, 122, 1.2, c); R('#1a2a22', x - 16, 104, 1, 30); R('#2a5a44', x - 24, 104, 8, 5); }
    hills(p, '#1a1014', 186, 8, 5);
    for (let i = 0; i < 26; i++) A('#ffd08a', 0.06, Math.round(hash(i, 7, 3) * BG_W), 60 + Math.round(hash(i, 8, 3) * 80), 30, 2);
  });
  // Calcutta: a schoolroom wall with a shelf of books and a tall window.
  backdrop(scene, 'c18_bg_reform', '#1e1a2c', '#2a2230', p => {
    const { R, A } = p;
    R('#241c2a', 0, 150, BG_W, 46); for (let x = 0; x < BG_W; x += 28) R('#1a1420', x, 150, 1, 46);
    for (const wx of [40, 300]) {
      R('#3a3248', wx, 20, 52, 110); R('#1a2a4a', wx + 3, 23, 46, 104); R('#3a3248', wx + 25, 23, 2, 104); R('#3a3248', wx + 3, 72, 46, 2);
      A('#8ab0e0', 0.12, wx + 3, 23, 22, 49); A('#f4ecc8', 0.08, wx - 20, 130, 110, 20);
    }
    for (const y of [48, 84, 120]) {
      R('#3a2a22', 120, y, 150, 4); R('#5a4232', 120, y, 150, 1);
      let x = 124;
      for (let i = 0; x < 262; i++) { const w = 4 + Math.round(hash(i, y, 6) * 4), h = 18 + Math.round(hash(i, y, 7) * 8), c = ['#4a2028', '#203a34', '#22284a', '#4a3a1e', '#3a2040'][i % 5]; R(c, x, y - h, w, h); R(sh(c, 0.8), x, y - h, 1, h); R('#8a6a2a', x, y - h + 4, w, 1); x += w + 1; }
    }
  });
  // Delhi: the red fort against a smoky evening sky.
  backdrop(scene, 'c18_bg_rising', '#2a1420', '#4a2018', p => {
    const { R, A, E } = p;
    E('#ff7a3a', 90, 110, 70, 30, 0.14);
    hills(p, '#30161a', 128, 8, 3);
    R('#3a1a1c', 40, 86, 312, 60); R('#4a2422', 40, 86, 312, 2);
    for (let x = 40; x < 352; x += 10) R('#3a1a1c', x, 80, 6, 6);
    R('#44201e', 160, 56, 72, 90); for (let j = 0; j < 44; j++) { const half = j < 16 ? Math.round(18 * Math.sqrt(j / 16)) : 18; R('#160a10', 196 - half, 98 + j, half * 2, 1); }
    for (const x of [148, 232]) { R('#44201e', x, 48, 12, 98); E('#5a3a34', x + 6, 44, 8, 6); R('#6a4a3a', x + 5, 34, 2, 5); }
    for (const [x, y, r] of [[70, 40, 22], [110, 28, 16], [300, 36, 20], [330, 52, 14]]) { E('#3a2a30', x, y, r, r * 0.6, 0.5); E('#4a3a3e', x - 4, y - 3, r * 0.6, r * 0.35, 0.4); }
    hills(p, '#1a0c10', 188, 8, 6);
  });
  // The Pacific: an island, a steamship's smoke and a wide sea.
  backdrop(scene, 'c18_bg_kinds', '#0e2038', '#1c4458', p => {
    const { R, A, E } = p;
    E('#ffd8a0', 300, 96, 50, 16, 0.2);
    R('#12384e', 0, 110, BG_W, 86);
    for (let i = 0; i < 40; i++) A('#8ad0e0', 0.1, Math.round(hash(i, 2, 8) * BG_W), 112 + Math.round(hash(i, 3, 8) * 80), 10 + Math.round(hash(i, 4, 8) * 26), 1);
    for (let x = 30; x < 180; x++) { const t = (x - 30) / 150, y = 110 - Math.round(48 * Math.sin(t * Math.PI) * (0.7 + 0.3 * Math.sin(t * 9))); R('#143a34', x, y, 1, 110 - y); R('#1e5044', x, y, 1, 2); }
    R('#0a1a22', 250, 100, 60, 10); R('#0a1a22', 274, 84, 8, 16); R('#0a1a22', 262, 92, 34, 8);
    for (const [x, y, r] of [[284, 74, 8], [296, 64, 10], [312, 56, 12]]) E('#3a4a58', x, y, r, r * 0.7, 0.55);
    for (const x of [8, 26, 366]) { R('#06121a', x, 120, 3, 76); for (let k = -3; k <= 3; k++) for (let j = 0; j < 16; j++) R('#06121a', x + 1 + k * j * 0.45, 116 + Math.abs(k) * 2 + j * 0.9, 2, 2); }
  });
}

// ---------------------------------------------------------------- people

const WOOD = '#8a5230', W_ = '#f1ece0', DARK = '#22202e';
// things in the hand
const ledger = P => { P('#5a2a1e', 0, 18, 4, 6); P('#f4f1e8', 1, 19, 3, 4, true); };
const letter = P => { P('#f4ead0', 0, 19, 4, 4); P('#b8312a', 1, 20, 2, 2, true); };
const mapRoll = P => { P('#e8d8a8', 0, 17, 4, 8); P('#7a9a6a', 1, 19, 2, 2, true); P('#3a6a9a', 1, 22, 2, 1, true); };
const purse = (P, E) => { E('#7a5a2a', 1.5, 22, 2.5, 3); P(GOLDC, 1, 19, 2, 1, true); };
const fan = P => { P('#f4f1e8', 19, 10, 5, 4); P('#2f5fa8', 20, 11, 3, 2, true); P(WOOD, 21, 14, 1, 8); };
const shield = (P, E) => { E('#f1ece0', 2, 20, 3, 6); P('#3a2418', 1, 17, 2, 2, true); P('#3a2418', 2, 21, 2, 2, true); P(WOOD, 2, 13, 1, 14); };
const spear = P => { P(WOOD, 21, 8, 1, 18); P('#c9ccd6', 20, 3, 3, 5); P('#ffffff', 21, 3, 1, 4, true); };
const crook = P => { P(WOOD, 21, 5, 1, 21); P(WOOD, 19, 4, 3, 1); P(WOOD, 19, 5, 1, 2); };
const pick = P => { P(WOOD, 21, 9, 1, 16); P('#8a94a0', 18, 8, 7, 2); P('#c9ccd6', 18, 8, 2, 1, true); };
const caneKnife = P => { P(WOOD, 21, 19, 1, 5); P('#c9ccd6', 20, 9, 2, 10); P('#ffffff', 20, 9, 1, 9, true); };
const chain = P => { P('#8a94a0', 0, 18, 1, 7); P('#8a94a0', 2, 19, 1, 6); P('#c9ccd6', 1, 21, 1, 2, true); };
const lei = P => { P('#f08fb0', 8, 16, 8, 1, true); P('#ffd75e', 9, 17, 2, 1, true); P('#f08fb0', 13, 17, 2, 1, true); P('#ffffff', 11, 17, 2, 1, true); };
const cross = P => { P(GOLDC, 21, 13, 1, 7); P(GOLDC, 19, 15, 5, 1); };
const harpoon = P => { P(WOOD, 21, 6, 1, 20); P('#8a94a0', 20, 2, 3, 4); P('#8a94a0', 19, 4, 1, 2); };
const loom = P => { P('#f4f1e8', 0, 17, 4, 7); P('#b8312a', 0, 19, 4, 1, true); P('#2f5fa8', 0, 22, 4, 1, true); };
const slate = P => { P('#3a3a46', 0, 18, 4, 6); P(WOOD, 0, 18, 4, 1, true); P('#f4f1e8', 1, 20, 2, 1, true); };

// A three-cornered hat, as worn in the 1750s.
function tricorn(col = '#22202e', trim = GOLDC) {
  return (P, E, o, back, k) => {
    P(col, 6, 5, 12, 4); P(col, 4, 7, 16, 2); P(col, 8, 3, 8, 3); P(trim, 5, 8, 14, 1, true); P(k.d || col, 8, 3, 8, 1, true);
    P(col, 3, 6, 2, 2); P(col, 19, 6, 2, 2);
    k.locks();
  };
}
// An officer's hat with the brim turned up at both ends and edged in gold.
const cockedHat = (P, E, o, back, k) => {
  E('#22202e', 11.5, 5, 5, 3.4, false, 8); P('#22202e', 2, 4, 4, 3); P('#22202e', 18, 4, 4, 3); P('#22202e', 4, 6, 16, 3);
  P(GOLDC, 1, 3, 3, 1, true); P(GOLDC, 20, 3, 3, 1, true); P(GOLDC, 4, 4, 2, 1, true); P(GOLDC, 18, 4, 2, 1, true);
  P(GOLDC, 6, 5, 2, 1, true); P(GOLDC, 16, 5, 2, 1, true); P(GOLDC, 8, 6, 8, 1, true);
  k.locks(); P(k.hair, 5, 10, 2, 2); P(k.hair, 17, 10, 2, 2);
  if (back) { P(k.hair, 11, 15, 2, 4); P('#22202e', 10, 15, 4, 1); }
};
// A leopard-skin band with white plumes over dark hair.
const inkatha = (P, E, o, back, k) => {
  E(k.hair, 11.5, 7, 6, 4.4, false, 9);
  P('#d8962c', 6, 6, 12, 3); [[7, 7], [10, 6], [12, 8], [15, 7], [16, 6]].forEach(([x, y]) => P('#4a2814', x, y, 1, 1, true));
  [[7, 1, 5], [11, -1, 7], [15, 1, 5]].forEach(([x, y, h]) => { P('#f4f1e8', x, y, 2, h); P('#22202e', x, y, 2, 1, true); });
  k.locks();
};
// Cow-tail fringe on the chest, arms and shins, and a hide kilt.
const cowtails = (P, E, o, back, { la, ra }) => {
  P('#f4f1e8', 7, 16, 10, 2); [7, 9, 11, 13, 15].forEach(x => P('#f4f1e8', x, 18, 1, 2, true)); [8, 10, 12, 14, 16].forEach(x => P('#b8b0c0', x, 17, 1, 1, true));
  P('#f4f1e8', 3, 19 + la, 4, 1, true); P('#f4f1e8', 17, 19 + ra, 4, 1, true);
  P('#8a5a2a', 7, 22, 10, 4); P('#e8b84a', 7, 22, 10, 1, true); [8, 11, 14].forEach(x => P('#5a3418', x, 23, 1, 3, true));
  P('#f4f1e8', 7, 27, 4, 1, true); P('#f4f1e8', 13, 27, 4, 1, true);
};
// A tall top hat of the 1800s.
function topHat(col = '#22202e', band = '#7a2f3a') {
  return (P, E, o, back, k) => { P(col, 8, 0, 8, 8); P(band, 8, 6, 8, 1, true); P(col, 5, 8, 14, 2); k.locks(); };
}
// A soldier's sun helmet with a brass spike.
function sunHelmet(col = '#f1ece0') {
  return (P, E, o, back, k) => { E(col, 11.5, 6, 6, 4.5, false, 9); P(col, 5, 8, 14, 2); P(GOLDC, 11, 0, 2, 2, true); P('#c9b48a', 6, 7, 12, 1, true); k.locks(); };
}
// A wide felt hat with a soft brim, for the veld and the cane fields.
function slouch(col = '#7a5a3a', band = '#3a2a22') {
  return (P, E, o, back, k) => { E(col, 11.5, 4, 4.6, 3); P(col, 8, 4, 8, 4); P(band, 8, 7, 8, 1, true); P(col, 3, 8, 18, 2); k.locks(); };
}
// A ring of feathers round the head.
function headRing(col = '#22202e', feather = '#f1ece0') {
  return (P, E, o, back, k) => { E(col, 11.5, 7.5, 6, 4.5, false, 9); P('#b8862a', 6, 6, 12, 2); P(feather, 9, 1, 1, 5, true); P(feather, 11, 0, 2, 6, true); P(feather, 14, 1, 1, 5, true); k.locks(); };
}
// A naval officer's peaked cap.
function peaked(col = '#f1ece0', band = '#22304a') {
  return (P, E, o, back, k) => { P(col, 7, 3, 10, 4); P(col, 6, 4, 12, 2); P(band, 7, 7, 10, 2); P(GOLDC, 11, 7, 2, 1, true); P('#1a1018', 7, 9, 10, 1, true); k.locks(); };
}

export const CAST = {
  // Batavia, 1750s
  c18_agent: { skin: 'fair', tunic: '#22304a', legs: '#e8dcc0', hat: tricorn(), collar: '#ffffff', trim: GOLDC, hair: '#c9a860', item: ledger, boots: '#2a1c18' },
  c18_envoy: { skin: 'brown', robe: '#6a3a2a', vest: '#c9a23a', hat: 'cap', hatCol: '#3a2a4a', moustache: '#2a1c18', sash: GOLDC, item: fan },
  c18_islander: { skin: 'brown', tunic: '#2f5fa8', legs: '#e8dcc0', hat: 'band', hatCol: '#c8262c', hair: '#1a1018', sash: '#c8262c', item: 'musket' },
  c18_clerk: { skin: 'pale', tunic: '#5a4a3a', legs: '#3a3a52', hat: tricorn('#3a2a22', '#8a7a5a'), collar: '#ffffff', hair: '#8a6a4a', item: letter, boots: '#2a1c18' },
  c18_mapmaker: { skin: 'fair', tunic: '#3a5a4a', legs: '#4a4458', hat: 'cap', hatCol: '#22202e', beard: '#8a8a8a', collar: '#ffffff', item: mapRoll, boots: '#2a1c18' },
  c18_merchant: { skin: 'pale', tunic: '#7a2f3a', legs: '#c98a3a', hat: tricorn('#22202e', '#c9ccd6'), collar: '#ffffff', hair: '#e8e0d0', moustache: '#a8784a', item: purse, boots: '#2a1c18' },
  c18_porter: { skin: 'brown', tunic: '#c9b48a', legs: '#5a4630', hat: 'band', hatCol: '#f1ece0', hair: '#1a1018', item: 'hammer' },
  c18_wife: { skin: 'brown', robe: '#2f6a5a', top: '#f1ece0', hat: 'longhair', hair: '#1a1018', collar: GOLDC, sash: '#c9a23a', trim: '#c9a23a' },
  c18_noble: { skin: 'brown', robe: '#3a2a5a', vest: '#c9a23a', hat: 'cap', hatCol: '#22202e', moustache: '#2a1c18', sash: '#c8262c', trim: GOLDC, item: 'staff' },
  c18_messenger: { skin: 'brown', tunic: '#b8582a', legs: '#5a4630', hat: 'band', hatCol: GOLDC, hair: '#1a1018', item: 'scroll' },
  // Plassey, 1757
  c18_clive: { skin: 'fair', tunic: '#c8262c', legs: '#f1ece0', hat: cockedHat, collar: '#ffffff', baldric: [GOLDC, GOLDC], epaulettes: GOLDC, hair: '#c4c0cc', item: 'sword', boots: '#1a1018' },
  c18_sepoy: { skin: 'brown', tunic: '#b8242c', legs: '#f1ece0', hat: 'turban', hatCol: '#22304a', moustache: '#2a1c18', sash: '#f1ece0', item: 'musket' },
  c18_spy: { skin: 'brown', robe: '#4a4a52', hat: 'hood', hatCol: '#3a3a44', moustache: '#2a1c18', item: letter },
  c18_banker: { skin: 'brown', robe: '#f1ece0', vest: '#c98a3a', hat: 'pagri', hatCol: '#c8262c', moustache: '#2a1c18', sash: GOLDC, item: purse },
  c18_nawab: { skin: 'tan', robe: '#2f7a5a', vest: GOLDC, hat: 'plume', hatCol: '#f1ece0', trim: GOLDC, sash: '#c8262c', item: 'sword' },
  c18_general: { skin: 'tan', tunic: '#5a2a6a', legs: '#f1ece0', armor: true, hat: 'turban', hatCol: '#c9a23a', beard: '#2a1c18', beard2: 1, sash: GOLDC, item: 'sword' },
  c18_french: { skin: 'fair', tunic: '#f1ece0', legs: '#2f5fa8', hat: tricorn('#22202e', '#f1ece0'), collar: '#2f5fa8', trim: '#2f5fa8', moustache: '#3a2a22', hair: '#3a2a22', item: 'sword', boots: '#1a1018' },
  // Calcutta, 1830s
  c18_macaulay: { skin: 'pale', tunic: '#22202e', legs: '#5a5a6a', hat: topHat(), collar: '#ffffff', hair: '#5a4a3a', item: 'book', boots: '#1a1018' },
  c18_docker: { skin: 'brown', tunic: '#e8dcc0', legs: '#7a6a52', hat: 'turban', hatCol: '#b8582a', moustache: '#2a1c18', item: 'hammer' },
  c18_teacher: { skin: 'brown', robe: '#f1ece0', vest: '#3a4a6a', hat: 'turban', hatCol: '#f1ece0', beard: '#8a8a8a', item: slate },
  c18_roy: { skin: 'brown', robe: '#5a3a2a', vest: '#c9a23a', hat: 'turban', hatCol: '#f1ece0', moustache: '#2a1c18', collar: '#f1ece0', item: 'book' },
  c18_oldclerk: { skin: 'pale', tunic: '#4a4a3a', legs: '#3a3a52', hat: 'bald', beard: '#e0e0e0', beard2: 1, collar: '#ffffff', item: ledger, boots: '#1a1018' },
  c18_judge: { skin: 'fair', robe: '#1e1e26', hat: 'longhair', hair: '#e8e4dc', collar: '#ffffff', trim: '#b8312a', item: 'scroll' },
  c18_missionary: { skin: 'pale', robe: '#22202e', hat: topHat('#22202e', '#22202e'), collar: '#ffffff', hair: '#8a6a4a', item: cross },
  c18_thinker: { skin: 'fair', tunic: '#3a5a3a', legs: '#c9b48a', hat: topHat('#5a4a3a', '#22202e'), collar: '#ffffff', hair: '#a8784a', moustache: '#a8784a', item: 'book', boots: '#1a1018' },
  c18_resident: { skin: 'fair', tunic: '#22304a', legs: '#f1ece0', hat: topHat('#22304a', GOLDC), collar: '#ffffff', trim: GOLDC, moustache: '#3a2a22', item: 'scroll', boots: '#1a1018' },
  c18_surveyor: { skin: 'pale', tunic: '#c9b48a', legs: '#7a6a52', hat: slouch('#e8dcc0', '#7a6a52'), hair: '#5a3a22', item: chain, boots: '#3a2a22' },
  // Delhi, 1857
  c18_subedar: { skin: 'brown', tunic: '#b8242c', legs: '#22304a', hat: 'turban', hatCol: '#f1ece0', beard: '#2a1c18', beard2: 1, sash: GOLDC, item: 'musket' },
  c18_prince: { skin: 'tan', robe: '#7a2f6a', vest: GOLDC, hat: 'plume', hatCol: '#c8262c', moustache: '#2a1c18', trim: GOLDC, item: 'sword' },
  c18_weaver: { skin: 'brown', tunic: '#e8dcc0', legs: '#c9b48a', hat: 'pagri', hatCol: '#e8802e', moustache: '#2a1c18', item: loom },
  c18_sikh: { skin: 'tan', tunic: '#c9a23a', legs: '#22304a', hat: 'turban', hatCol: '#2f5fa8', beard: '#1a1018', beard2: 1, sash: '#b8242c', item: 'sword' },
  c18_scribe: { skin: 'tan', robe: '#e8dcc0', vest: '#2f6a5a', hat: 'turban', hatCol: '#2f6a5a', beard: '#5a4a3a', item: 'scroll' },
  c18_officer: { skin: 'pale', tunic: '#b8242c', legs: '#22304a', hat: sunHelmet(), collar: GOLDC, moustache: '#a8784a', sash: '#f1ece0', item: 'sword', boots: '#1a1018' },
  c18_emperor: { skin: 'tan', robe: '#f1ece0', vest: '#c9a23a', hat: 'plume', hatCol: '#f1ece0', beard: '#f1ece0', beard2: 1, trim: GOLDC, item: 'staff' },
  c18_youngclerk: { skin: 'brown', tunic: '#22202e', legs: '#f1ece0', hat: 'cap', hatCol: '#22202e', collar: '#ffffff', hair: '#1a1018', item: 'book' },
  // Natal, 1879
  c18_induna: { skin: 'dark', tunic: '#9a6440', legs: '#9a6440', boots: '#7a4a30', hat: inkatha, hair: '#22202e', wear: cowtails, item: (P, E) => { shield(P, E); spear(P); } },
  c18_elder: { skin: 'dark', robe: '#8a5a32', hat: headRing('#c9c9c9', '#22202e'), beard: '#e0e0e0', sash: '#c8262c', item: 'staff' },
  c18_herder: { skin: 'dark', robe: '#b8582a', hat: 'band', hatCol: '#f1ece0', hair: '#1a1018', sash: '#f1ece0', item: crook },
  c18_redcoat: { skin: 'pale', tunic: '#b8242c', legs: '#22304a', hat: sunHelmet(), collar: '#f1ece0', moustache: '#8a5a32', sash: '#f1ece0', item: 'musket', boots: '#1a1018' },
  c18_engineer: { skin: 'fair', tunic: '#22304a', legs: '#22304a', hat: sunHelmet('#e8dcc0'), collar: '#b8242c', beard: '#5a3a22', item: 'hammer', boots: '#1a1018' },
  c18_boer: { skin: 'fair', tunic: '#7a6a52', legs: '#5a4630', hat: slouch(), beard: '#a8784a', beard2: 1, item: 'musket', boots: '#3a2a22' },
  c18_khoi: { skin: 'brown', tunic: '#c9b48a', legs: '#7a6a52', hat: slouch('#c9a860', '#7a5a3a'), hair: '#1a1018', item: crook },
  c18_prospector: { skin: 'pale', tunic: '#b8582a', legs: '#4a4458', hat: slouch('#5a4630', '#22202e'), beard: '#8a5a32', item: pick, boots: '#3a2a22' },
  c18_trader: { skin: 'fair', tunic: '#3a4a3a', legs: '#5a5a6a', hat: topHat('#3a2a22', '#c9a23a'), collar: '#ffffff', moustache: '#3a2a22', item: purse, boots: '#1a1018' },
  c18_boatman: { skin: 'dark', tunic: '#e8dcc4', legs: '#4c5c6c', hat: 'band', hatCol: '#a03830', hair: '#1a1418', sash: '#a03830', item: 'staff' },
  // Honolulu, 1893
  c18_planter: { skin: 'pale', tunic: '#f1ece0', legs: '#f1ece0', hat: slouch('#e8dcc0', '#22202e'), collar: '#22202e', moustache: '#8a8a8a', beard: '#8a8a8a', item: 'staff', boots: '#5a3a22' },
  c18_worker: { skin: 'tan', tunic: '#3a4a6a', legs: '#5a5a6a', hat: 'kasa', hatCol: '#d8c08a', hair: '#1a1018', item: caneKnife },
  c18_mteacher: { skin: 'pale', robe: '#3a3a52', top: '#f1ece0', hat: 'longhair', hair: '#8a5a32', collar: '#ffffff', item: slate },
  c18_courtlady: { skin: 'brown', robe: '#7a2f3a', hat: 'longhair', hair: '#1a1018', collar: GOLDC, trim: GOLDC, item: lei },
  c18_hawelder: { skin: 'brown', robe: '#c9a23a', top: '#b8582a', hat: 'bald', beard: '#e0e0e0', item: (P, E) => { lei(P); P(WOOD, 21, 5, 1, 21); } },
  c18_preacher: { skin: 'pale', robe: '#22202e', hat: topHat('#22202e', '#22202e'), collar: '#ffffff', beard: '#5a4a3a', beard2: 1, item: 'book' },
  c18_maori: { skin: 'brown', robe: '#5a4a32', vest: '#f1ece0', hat: 'topknot', hair: '#1a1018', sash: '#3f8a5a', item: 'staff' },
  c18_navy: { skin: 'pale', tunic: '#22304a', legs: '#f1ece0', hat: peaked(), collar: GOLDC, trim: GOLDC, moustache: '#3a2a22', item: 'sword', boots: '#1a1018' },
  c18_sailor: { skin: 'tan', tunic: '#f1ece0', legs: '#22304a', hat: 'cap', hatCol: '#22304a', collar: '#22304a', beard: '#5a3a22', item: 'staff' },
  c18_whaler: { skin: 'fair', tunic: '#4a5a6a', legs: '#3a3a52', hat: 'cap', hatCol: '#5a3a22', beard: '#e0e0e0', beard2: 1, item: harpoon, boots: '#2a1c18' },
};
// Walking figures that match the dialogue faces (sex, age, skin, headwear).
Object.assign(CAST, {
  c18_zulugrandmother: { skin: 'dark', robe: '#8a5a32', hat: 'scarf', hatCol: '#b8443a', old: true, item: 'staff' },
  c18_javanesemerchant: { skin: 'brown', tunic: '#7a2f3a', legs: '#3a3a44', hat: 'cap', hatCol: '#c8962e', moustache: '#1a1018', sash: '#e8b84a' }
});

void W_; void DARK;

export function paintArt(scene) {
  paintLive(scene);
  paintBatavia(scene);
  paintPlassey(scene);
  paintCalcutta(scene);
  paintDelhi(scene);
  paintNatal(scene);
  paintHonolulu(scene);
  paintSmall(scene);
  paintBoss(scene);
  paintBackdrops(scene);
  paintPeople(scene, CAST);
}

// ---------------------------------------------------------------- this chapter's ground and walls

// What each place is made of. g: open ground, road, stone: paving, q: the tall plant on the edge.
const LOOK = {
  batavia: { g: '#2f7048', blade: '#54985a', road: '#a5533a', sand: '#d2ac74', stone: '#8d5446', joint: '#4e3a3a', q: 'palm' },
  plassey: { g: '#476a3c', blade: '#6c8a46', road: '#7a4a32', sand: '#a58458', stone: '#7a6a5c', joint: '#4a3c34', q: 'mango' },
  calcutta: { g: '#356a50', blade: '#5a9264', road: '#9a5e42', sand: '#c49c6a', stone: '#7d8890', joint: '#4a545e', q: 'banana' },
  delhi: { g: '#8a7a3e', blade: '#b09a50', road: '#b98a5c', sand: '#d8b47a', stone: '#b0624a', joint: '#7a3c30', q: 'palm' },
  natal: { g: '#a88c42', blade: '#d2b456', road: '#9c5234', sand: '#c29a58', stone: '#8a7a68', joint: '#54463a', q: 'thorn' },
  honolulu: { g: '#2c7a50', blade: '#62ac5a', road: '#6e4434', sand: '#e6cc92', stone: '#596068', joint: '#343a42', q: 'palm' },
};
const UNDER = '.,:_vr=~smlda';
const TALL = 'QCMKoBJFNtZ"WERE';
const SHADOWED = { Q: 9, C: 9, M: 10, K: 8, B: 6, N: 8, t: 9, F: 8, J: 5, o: 5 };

// Paint a whole area: the ground, "_b" (the water moved on) and "_top", the
// parts of tall things that you walk behind.
export function paintGround(scene, key, rows, id) {
  if (scene.textures.exists(key)) return;
  const W = rows[0].length * 16, H = rows.length * 16, F = LOOK[id] || LOOK.batavia;
  const make = k => { const t = scene.textures.createCanvas(k, W, H); return { t, c: t.getContext() }; };
  const a = make(key), b = make(key + '_b'), top = make(key + '_top');
  let c = a.c;
  const R = (col, x, y, w = 1, h = 1, al = 1) => { c.globalAlpha = al; c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); c.globalAlpha = 1; };
  const E = (col, cx, cy, rx, ry, al = 1) => {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      const d = (y + 0.5 - cy) / ry;
      if (d * d > 1) continue;
      const hw = rx * Math.sqrt(1 - d * d);
      R(col, cx - hw, y, Math.max(1, hw * 2), 1, al);
    }
  };
  const ch = (x, y) => (rows[y] && rows[y][x]) || '';
  // what lies under a tile: the ground itself, else the nearest ground to its left, else right
  const under = (x, y) => {
    const row = rows[y];
    if (!row) return '';
    if (row[x] && UNDER.includes(row[x])) return row[x];
    for (const dir of [-1, 1]) for (let i = x + dir; i >= 0 && i < row.length; i += dir) if (UNDER.includes(row[i])) return row[i] === '=' ? '~' : row[i];
    return '.';
  };
  const wet = (x, y) => !ch(x, y) || '~='.includes(under(x, y));
  const n = (x, y, k = 0) => hash(x, y, k + 11);
  const grassy = (x, y) => '.d'.includes(under(x, y) || ',');

  const floor = (tx, ty, frame) => {
    const x = tx * 16, y = ty * 16, g = under(tx, ty);
    if (g === '~' || g === '=' || g === 'l') {
      R(n(tx >> 1, ty >> 1) > 0.5 ? sh(PAL.teal, -0.4) : PAL.teal, x, y, 16, 16);
      for (let i = 0; i < 3; i++) R('#6fc0ba', x + ((Math.floor(n(tx, ty, i) * 11) + frame * 4) % 12), y + 2 + i * 5, 4 + (i % 2) * 2, 1, 0.6);
      if (n(tx, ty, 9) > 0.82) R(PAL.light, x + 5 + frame * 2, y + 7, 3, 1, 0.8);
      if (g !== '=') {
        if (!wet(tx, ty - 1)) { R(PAL.iron, x, y, 16, 5); R('#8a96a2', x, y, 16, 1); R('#c2ccd6', x + 3, y + 2); R('#c2ccd6', x + 11, y + 2); R('#07161c', x, y + 5, 16, 3, 0.45); R('#dff4f0', x + frame * 3, y + 8, 9, 1, 0.55); }
        if (!wet(tx - 1, ty)) R('#dff4f0', x, y + frame * 4, 2, 10, 0.45);
        if (!wet(tx + 1, ty)) R('#dff4f0', x + 14, y + 6 - frame * 4, 2, 10, 0.45);
        if (!wet(tx, ty + 1)) R('#dff4f0', x + 2 + frame * 3, y + 14, 10, 2, 0.5);
        if (id === 'batavia' && n(tx, ty, 4) > 0.9) { E('#3f8a4a', x + 8, y + 9, 4, 2.5); E('#f0a0b8', x + 9, y + 8, 1.5, 1); }
      } else {   // an iron girder footbridge
        const across = wet(tx - 1, ty) && wet(tx + 1, ty);
        R('#2a3038', x, y, 16, 16);
        for (let i = 0; i < 16; i += 4) R('#6a7480', across ? x + i : x + 2, across ? y + 2 : y + i, across ? 3 : 12, across ? 12 : 3);
        for (const k of [0, 13]) { R(PAL.iron, across ? x : x + k, across ? y + k : y, across ? 16 : 3, across ? 3 : 16); R(PAL.brass, across ? x + 7 : x + k + 1, across ? y + k + 1 : y + 7, 2, 1); }
      }
      return;
    }
    if (g === '.' || g === 'd' || g === 'r') {
      const base = g === 'd' ? mixc(F.g, F.sand, 0.45) : F.g;
      // broad patches of darker and lighter growth
      const patch = n(tx >> 2, ty >> 2, 2) + n((tx + 2) >> 1, (ty + 1) >> 1, 3) * 0.5;
      R(sh(base, (patch - 0.75) * 0.7), x, y, 16, 16);
      for (let i = 0; i < 7; i++) { const px = x + n(tx, ty, i) * 14, py = y + n(tx, ty, i + 20) * 12; R(i % 3 ? F.blade : sh(base, -0.9), px, py, 1, 3); R(sh(F.blade, 0.3), px + 1, py + 1, 1, 2, 0.6); }
      const r = n(tx, ty, 50);
      if (r > 0.93) E(sh(F.road, -0.3), x + 8, y + 9, 6, 3, 0.5);                 // worn earth
      else if (r > 0.9) { E('#5a5a60', x + 8, y + 10, 3, 2); R('#9a9aa2', x + 6, y + 8, 2, 1); }
      else if (r < 0.04 && id !== 'natal') for (let i = 0; i < 4; i++) R(['#f0708a', PAL.light, '#f4a23a'][i % 3], x + 3 + n(tx, ty, i) * 9, y + 3 + n(tx, ty, i + 7) * 9, 2, 2);
      if (g === 'r') {   // flooded rice
        R('#3c6a5c', x, y, 16, 16); R('#6a4632', x, y + 14, 16, 2);
        for (let j = 1; j < 14; j += 4) for (let i = 1; i < 15; i += 4) { R('#9ac84a', x + i, y + j, 1, 3); R('#c4e070', x + i + 1, y + j + 1, 1, 2); }
        R(PAL.light, x + 3 + frame * 2, y + 6, 4, 1, 0.3);
      }
    } else if (g === ',' || g === ':') {
      const base = g === ':' ? F.sand : F.road;
      R(base, x, y, 16, 16);
      for (let i = 0; i < 12; i++) R(sh(base, i % 2 ? 0.7 : -0.8), x + n(tx, ty, i) * 15, y + n(tx, ty, i + 30) * 15, i % 4 ? 1 : 2, 1);
      if (g === ',') {   // wagon ruts, and rain lying in them
        R(sh(base, -0.8), x, y + (ch(tx, ty - 1) === ',' ? 3 : 11), 16, 2, 0.6);
        if (n(tx, ty, 61) > 0.86 && id !== 'delhi' && id !== 'natal') { E(sh(PAL.teal, 0.2), x + 8, y + 8, 6, 2.5, 0.75); R(PAL.light, x + 5 + frame * 2, y + 7, 3, 1, 0.7); }
      }
      // ragged grass creeping over the edge
      for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) if (grassy(tx + dx, ty + dy)) {
        for (let i = 0; i < 16; i += 2) { const d = 1 + Math.floor(n(tx * 16 + i, ty + dy, 70) * 3); R(F.g, dx ? x + (dx < 0 ? 0 : 16 - d) : x + i, dy ? y + (dy < 0 ? 0 : 16 - d) : y + i, dx ? d : 2, dy ? d : 2); }
      }
    } else if (g === '_' || g === 's') {
      if (id === 'batavia') {   // Dutch brick, mossy
        R(F.joint, x, y, 16, 16);
        for (let j = 0; j < 16; j += 4) for (let i = -8; i < 16; i += 8) {
          const o = (j / 4 % 2) * 4, a0 = Math.max(0, i + o), a1 = Math.min(16, i + o + 7);
          if (a1 > a0) { R(sh(F.stone, (n(tx * 16 + i, ty * 16 + j) - 0.5) * 0.9), x + a0, y + j, a1 - a0, 3); R(sh(F.stone, 0.8), x + a0, y + j, a1 - a0, 1, 0.5); }
        }
        if (n(tx, ty, 8) > 0.85) E('#3f7a44', x + n(tx, ty, 9) * 12, y + n(tx, ty, 10) * 12, 3, 2, 0.8);
      } else {
        R(sh(F.stone, (n(tx >> 1, ty >> 1, 5) - 0.5) * 0.7), x, y, 16, 16);
        if (!(ty % 2)) R(F.joint, x, y, 16, 1);
        if (!((tx + (ty >> 1)) % 2)) R(F.joint, x, y, 1, 16);
        R(sh(F.stone, 0.8), x + 1, y + 1, 13, 1, 0.45);
        if (n(tx, ty, 8) > 0.88) { R(F.joint, x + 4, y + 6, 6, 1); R(F.joint, x + 9, y + 7, 1, 4); }
        if (id === 'delhi' && !(tx % 4) && !(ty % 4)) { E('#e8dcc0', x + 8, y + 8, 4, 4); E(F.stone, x + 8, y + 8, 2.5, 2.5); }
        if (id === 'calcutta' && n(tx, ty, 12) > 0.84) E('#b8d0e0', x + 8, y + 9, 6, 2.5, 0.35);
      }
    } else if (g === 'm') {
      R((tx + ty) % 2 ? '#e8e0d0' : '#d4ccc0', x, y, 16, 16); R('#a89c94', x, y + 15, 16, 1); R('#a89c94', x + 15, y, 1, 16); R('#c8bcc0', x + n(tx, ty) * 9, y + 4, 6, 1);
    } else if (g === 'v') {   // a jetty of planks on iron piles
      R('#3a2a22', x, y, 16, 16);
      for (let j = 0; j < 16; j += 4) { R(j % 8 ? '#8a5e40' : '#7a5238', x, y + j, 16, 3); R('#b4845a', x, y + j, 16, 1, 0.6); }
      for (const [side, k] of [[-1, 0], [1, 14]]) if (wet(tx + side, ty)) { R(PAL.iron, x + k, y, 2, 16); R('#c2ccd6', x + k, y + 7, 2, 2); }
    } else if (g === 'a') {
      R('#8a2a34', x, y, 16, 16); R(PAL.brass, x + 7, y + 4, 2, 8); R(PAL.brass, x + 4, y + 7, 8, 2); R('#1d4a5a', x + 7, y + 7, 2, 2);
      if (ch(tx, ty + 1) !== 'a') R(PAL.brass, x, y + 13, 16, 2);
    } else R(F.g, x, y, 16, 16);
  };

  // Tall things: whatever rises above its own tile goes on the "_top" picture.
  const thing = (t, tx, ty) => {
    const x = tx * 16, y = ty * 16, r = n(tx, ty, 90);
    const P = (col, px, py, w = 1, h = 1) => {
      px = Math.round(px); py = Math.round(py); w = Math.round(w); h = Math.round(h);
      const up = Math.max(0, Math.min(h, y - py));
      if (up > 0) { c = top.c; R(col, px, py, w, up); c = a.c; }
      if (h - up > 0) R(col, px, py + up, w, h - up);
    };
    const O = (col, cx, cy, rx, ry) => {
      for (let j = Math.floor(cy - ry); j <= Math.ceil(cy + ry); j++) {
        const d = (j + 0.5 - cy) / ry;
        if (d * d <= 1) { const hw = rx * Math.sqrt(1 - d * d); P(col, cx - hw, j, Math.max(1, hw * 2), 1); }
      }
    };
    const leaf = (cx, cy, rx, ry, col) => { O(sh(col, -1.2), cx + 1, cy + 1.5, rx, ry); O(col, cx, cy, rx - 0.5, ry - 0.5); O(sh(col, 0.9), cx - rx * 0.3, cy - ry * 0.35, rx * 0.45, ry * 0.4); };
    const kind = t === 'Q' || t === 'C' ? F.q : t;
    if (kind === 'palm') {
      const lean = r < 0.5 ? -1 : 1, hx = x + 8 + lean * 3, hy = y - 12 - Math.floor(r * 6), len = y + 15 - hy;
      for (let j = 0; j < len; j++) P(j % 3 ? '#7a5a3a' : '#4e3626', x + 7 + lean * Math.round(3 * (1 - j / len)), hy + j, 3, 1);
      for (const [dx, dy] of [[-1, 0.2], [1, 0.2], [-0.7, -0.6], [0.7, -0.6], [0, -0.9], [-0.6, 0.7], [0.7, 0.7]]) for (let k = 0; k < 11; k++) {
        const col = dy < 0 ? '#4ea058' : PAL.jungle;
        P(col, hx + dx * k - 1, hy + dy * k + k * k / 22, 3, 2);
        if (k % 2) P(sh(col, -0.9), hx + dx * k, hy + dy * k + k * k / 22 + 2, 1, 2);
      }
      O('#8a5a2a', hx - 2, hy + 3, 2, 2); O('#a87034', hx + 2, hy + 2, 2, 2);
    } else if (kind === 'mango' || kind === 'thorn') {
      const thorn = kind === 'thorn';
      P('#5a3a28', x + 6, y - (thorn ? 8 : 4), 3, thorn ? 23 : 19); P('#8a6242', x + 6, y - (thorn ? 8 : 4), 1, thorn ? 23 : 19);
      if (thorn) { leaf(x + 7, y - 11, 14, 4.5, '#6a7a34'); leaf(x + 12, y - 6, 7, 3, '#7a8a3a'); }
      else { leaf(x + 3, y - 3, 8, 7, '#2e6a3a'); leaf(x + 13, y - 5, 8, 7, '#2a5e38'); leaf(x + 8, y - 10, 9, 8, '#38763e'); if (r > 0.5) { O('#f4a23a', x + 4, y - 2, 1.5, 2); O('#f4a23a', x + 12, y - 8, 1.5, 2); } }
    } else if (kind === 'banana') {
      P('#6a8a3a', x + 7, y - 2, 3, 17);
      for (const [dx, dy, col] of [[-1, -0.5, '#4a9a4a'], [1, -0.4, '#3a8a44'], [-0.35, -1, '#62b256'], [0.45, -0.9, '#54a44e']]) for (let k = 0; k < 13; k++) {
        const w = Math.max(1, Math.round(5 * Math.sin((k + 1) / 14 * Math.PI)));
        P(col, x + 8 + dx * k - w / 2, y - 1 + dy * k + k * k / 26, w, 2); P(sh(col, 1), x + 8 + dx * k, y - 1 + dy * k + k * k / 26);
      }
    } else if (t === 'M') {   // green volcanic ridges, or golden hills on the veld
      const green = id === 'honolulu', base = green ? '#2c6a4c' : '#9a7a4a', h = 20 + Math.floor(r * 12);
      for (let j = 0; j < h; j++) {
        const hw = 2 + j * 11 / h + (n(tx, j, 91) - 0.5) * 3, py = y + 16 - h + j;
        P(sh(base, 0.6), x + 8 - hw, py, hw, 1); P(sh(base, -0.8), x + 8, py, hw, 1);
        if (j % 5 === 3) P(green ? '#1c4a38' : '#6a4e36', x + 10 - hw, py, hw, 1);
      }
      O(green ? '#8ac890' : '#e0c890', x + 7, y + 18 - h, 2.5, 2);
    } else if (t === 'K') {
      O('#4a4048', x + 9, y + 10, 8, 6); O('#8a7a72', x + 8, y + 8, 7.5, 6.5); O('#c0ac94', x + 5, y + 5, 3.5, 2.5);
      if (r > 0.55) { O('#6a5c5a', x + 10, y + 1, 5, 4.5); O('#a8968a', x + 9, y - 1, 3, 2.5); }
    } else if (t === 'o') { O('#4a4a54', x + 9, y + 12, 6, 3.5); O('#8a8e98', x + 8, y + 10, 5, 3.5); }
    else if (t === 'B') {
      for (let i = 0; i < 4; i++) { const bx = x + 2 + i * 4, h = 20 + Math.floor(n(tx, ty, i) * 9); P(i % 2 ? '#7aa04a' : '#5a843a', bx, y + 15 - h, 2, h); for (let j = y + 12; j > y + 15 - h; j -= 6) P('#d0d880', bx, j, 2, 1); leaf(bx + 2, y + 15 - h, 4, 2, '#4a9244'); }
    } else if (t === 'J') { leaf(x + 8, y + 9, 7, 6, '#2e7a44'); for (let i = 0; i < 6; i++) P(i % 2 ? '#f0507a' : '#ffb0c4', x + 3 + n(tx, ty, i) * 9, y + 4 + n(tx, ty, i + 9) * 8, 2, 2); }
    else if (t === 'F') {
      O(PAL.iron, x + 8, y + 10, 9, 5.5); O('#8a96a2', x + 8, y + 8, 9, 4.5); O(PAL.teal, x + 8, y + 8, 7, 3); P(PAL.iron, x + 7, y - 2, 2, 10); O(PAL.brass, x + 8, y - 2, 4, 1.8); P('#dff4f0', x + 8, y - 6, 1, 4);
    } else if (t === 'N') {
      P('#5a3a28', x + 1, y - 6, 2, 21); P('#5a3a28', x + 13, y - 6, 2, 21); P('#8a5e40', x, y + 6, 16, 7); P('#b4845a', x, y + 6, 16, 1);
      for (let i = 0; i < 4; i++) { P(i % 2 ? '#e8dcc0' : '#b8403a', x + i * 4, y - 9, 4, 6); P(i % 2 ? '#e8dcc0' : '#b8403a', x + i * 4 + 1, y - 3, 2, 2); O(['#e8902e', '#c8382c', '#d8c040', '#6a9a3a'][i], x + 3 + i * 3.5, y + 5, 2, 2); }
    } else if (t === 't') {
      const col = id === 'natal' ? '#c8a860' : '#e8dcc0';
      for (let j = 0; j < 22; j++) { const hw = Math.min(10, 1 + j * 0.65), py = y - 8 + j; P(col, x + 8 - hw, py, hw, 1); P(sh(col, -0.9), x + 8, py, hw, 1); }
      for (let j = 0; j < 10; j++) P('#2a1c1c', x + 8 - j * 0.35, y + 4 + j, j * 0.7 + 1, 1);
      P('#5a3a28', x + 7, y - 13, 1, 6); P('#b8242c', x + 8, y - 13, 5, 3);
    } else if (t === 'Z' || t === '"') {   // the pole. The cloth flies as a sprite (mod.js)
      O(PAL.iron, x + 8, y + 13, 4, 2); P('#3a2a22', x + 7, y - 22, 2, 36); O(PAL.brass, x + 8, y - 23, 2, 2);
    } else if (t === 'W') {   // cast iron railing
      P(PAL.iron, x, y + 5, 16, 2); P(PAL.iron, x, y + 11, 16, 2); P('#8a96a2', x, y + 5, 16, 1);
      for (let i = 1; i < 16; i += 5) { P('#2a3038', x + i, y + 1, 2, 14); P(PAL.brass, x + i, y, 2, 2); }
    } else if (t === 'E') {   // a riveted gunmetal quay
      P(PAL.iron, x, y, 16, 16); P('#a8b4c0', x, y, 16, 2); P('#2a3038', x, y + 7, 16, 1); P('#2a3038', x + 7, y + 2, 1, 14);
      for (const [i, j] of [[2, 4], [12, 4], [2, 11], [12, 11]]) { P('#c2ccd6', x + i, y + j, 2, 1); P('#1c222a', x + i, y + j + 1, 2, 1); }
      if (r > 0.6) P('#a5603a', x + 3 + r * 6, y + 8, 2, 6);
    } else if (t === 'R') {   // red fort walls with pointed merlons
      P('#9a4636', x, y - 4, 16, 20);
      for (let j = 0; j < 4; j++) { P('#6a2a26', x, y - 1 + j * 5, 16, 1); P('#6a2a26', x + (j % 2 ? 4 : 11), y - 4 + j * 5, 1, 4); }
      if (ch(tx, ty - 1) !== 'R') for (let i = 0; i < 16; i += 8) { P('#b8583e', x + i + 1, y - 9, 6, 5); P('#b8583e', x + i + 2, y - 11, 4, 2); P('#e8a070', x + i + 2, y - 11, 3, 1); P('#2a1418', x + i + 3, y - 8, 2, 4); }
      else P('#d88462', x, y - 4, 16, 1);
    }
  };

  const things = [];
  rows.forEach((row, ty) => [...row].forEach((t, tx) => { floor(tx, ty, 0); if (TALL.includes(t)) things.push([t, tx, ty]); }));
  // second water frame, taken before anything stands on the ground
  c = b.c;
  rows.forEach((row, ty) => [...row].forEach((t, tx) => floor(tx, ty, 1)));
  // shadows first, all cast to the lower right, then the things from back to front
  for (const layer of [a.c, b.c]) {
    c = layer;
    for (const [t, tx, ty] of things) {
      if (SHADOWED[t]) E('#0c1420', tx * 16 + 14, ty * 16 + 14, SHADOWED[t], SHADOWED[t] * 0.42, 0.34);
      if ('REW'.includes(t) && ch(tx, ty + 1) && !'REW'.includes(ch(tx, ty + 1))) R('#0c1420', tx * 16 + 3, ty * 16 + 16, 16, 5, 0.3);
    }
    const keep = a.c;
    a.c = layer;
    for (const [t, tx, ty] of things) thing(t, tx, ty);
    a.c = keep;
  }
  a.t.refresh(); b.t.refresh(); top.t.refresh();
}

// Moving things: banner cloth and smoke.
function paintLive(scene) {
  for (const [key, col, mark] of [['c18_flag_uk', '#b8242c', '#f4f1e8'], ['c18_flag_na', '#2f7a5a', PAL.brass]]) {
    tex(scene, key, 15, 11, ({ R }) => { for (let x = 0; x < 15; x++) { const y = Math.round(Math.sin(x / 3)); R(x > 9 ? sh(col, -0.6) : col, x, 1 + y, 1, 9 - (x > 11 ? x - 11 : 0)); if (x > 2 && x < 9) R(mark, x, 4 + y, 1, 2); } });
  }
  tex(scene, 'c18_puff', 18, 16, ({ E }) => { E('#4a4e5a', 9, 9, 8, 6, 0.7); E('#8a8e9a', 7, 6, 5, 4, 0.6); }, { noLine: true });
}

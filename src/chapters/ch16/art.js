// Chapter 16 art: every ship, fort, palace, gate, house, prop and person in
// Asian Transitions, painted in code at boot (no image files to load).
//
// Light comes from the top left. Every building casts a soft shadow to its
// lower right, has lit and shaded faces, a shadow band under its eaves and
// some texture (stone courses, brick, tiles, planks). A dark outline goes
// round the solid parts the way it does on the people.
import { paintPeople } from '../../core/people.js';
import { tex as raise } from '../../core/paintkit.js';
import { BUILDINGS } from './buildings.js';

// ---------------------------------------------------------------- palette
// Monsoon sea light over spice ports. Five main colours and a light.
export const PAL = {
  laterite: '#b4553a',   // red earth and roof tile
  saffron: '#e8a02c',    // spice heaps, silk, lanterns
  monsoon: '#2a7a80',    // wet-season sea
  palm: '#3c7a46',       // coconut and banana leaf
  indigo: '#34406e',     // deep water, night cloth, far hills
  light: '#ffdfa0',      // low sun through cloud
};
// ---------------------------------------------------------------- colour

function rgb(hex) { const n = parseInt(hex.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
function hexOf(r, g, b) { const c = v => Math.max(0, Math.min(255, Math.round(v))); return '#' + ((1 << 24) | (c(r) << 16) | (c(g) << 8) | c(b)).toString(16).slice(1); }
// k < 0: into shadow, cooler and a little purple. k > 0: into light, warmer.
export function sh(hex, k) {
  const [r, g, b] = rgb(hex);
  if (k < 0) { const f = 1 + k * 0.32; return hexOf(r * f * 0.95, g * f * 0.92, b * f * 1.04 + 6 * -k); }
  const t = k * 0.28;
  return hexOf(r + (255 - r) * t, g + (244 - g) * t, b + (214 - b) * t * 0.8);
}
function mixc(a, b, t) { const x = rgb(a), y = rgb(b); return hexOf(x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t); }

// a repeatable "random" so every painting comes out the same
export function hash(x, y, s = 0) { let h = (x * 374761393 + y * 668265263 + s * 2147483647) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967295; }

// ---------------------------------------------------------------- painter

const LINE = '#120a18';

export function tex(scene, key, w, h, paint, o = {}) {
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
  k.cast = (x, y, w, h) => { E('#1a0c2a', x + w / 2 + 4, y, w / 2 + 2, h, 0.22); E('#1a0c2a', x + w / 2 + 3, y, w / 2 - 4, h * 0.7, 0.16); };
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
    A('#1a0c2a', 0.35, x, y, w, eave); A('#1a0c2a', 0.18, x, y + eave, w, 2);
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
      for (let i = 1; i < w - 2; i += 8) R(sh(col, 0.35), x + i + ((j / 4) % 2 ? 2 : 6) - 4 > x ? x + i + ((j / 4) % 2 ? 2 : 6) - 4 : x + 1, y + j, 3, 1);
    }
  };
  // a round red lacquered pillar
  k.pillar = (col, x, y, h, w = 3) => {
    R(col, x, y, w, h); R(sh(col, 0.9), x, y, 1, h); if (w > 2) R(sh(col, -1.2), x + w - 1, y, 1, h);
    R('#c9b48a', x - 1, y + h - 2, w + 2, 2); R(sh('#c9b48a', -1), x - 1, y + h - 1, w + 2, 1);
  };
  // a window of lattice
  k.lattice = (x, y, w, h, frame = '#6b2a20', paper = '#f2e6c4') => {
    R(frame, x, y, w, h); R(paper, x + 1, y + 1, w - 2, h - 2);
    for (let i = x + 2; i < x + w - 1; i += 2) R(sh(paper, -0.6), i, y + 1, 1, h - 2);
    for (let j = y + 2; j < y + h - 1; j += 3) R(sh(paper, -0.6), x + 1, j, w - 2, 1);
    A('#ffd58a', 0.35, x + 1, y + 1, 2, h - 2);
  };
  k.door = (x, y, w, h, col = '#7a2a1e', open = false) => {
    if (open) { R('#1c1020', x, y, w, h); A('#ffb050', 0.4, x + 1, y + h - 4, w - 2, 3); return; }
    k.planks(col, x, y, w, h); R(sh(col, -1.5), x + Math.floor(w / 2), y, 1, h);
    R('#e8b84a', x + Math.floor(w / 2) - 2, y + Math.floor(h / 2), 1, 1); R('#e8b84a', x + Math.floor(w / 2) + 1, y + Math.floor(h / 2), 1, 1);
    for (let j = y + 3; j < y + h - 2; j += 4) for (let i = x + 2; i < x + w - 1; i += 3) R('#e8b84a', i, j, 1, 1);
  };
  // A Chinese hip roof with upturned eaves and glazed tiles.
  //   x, y: top-left of the ridge band. w: width at the eaves. h: height.
  k.roof = (col, x, y, w, h, o = {}) => {
    const lift = o.lift ?? 3, ridge = o.ridge || sh(col, -1.2), top = o.top ?? 0.62;
    for (let j = 0; j < h; j++) {
      const t = j / Math.max(1, h - 1);
      const inset = Math.round((1 - t) * w * (1 - top) / 2);
      const x0 = x + inset, x1 = x + w - inset;
      // the slope facing the light is the upper part; lower rows sink into shade
      const base = t < 0.35 ? sh(col, 0.7) : t < 0.7 ? col : sh(col, -0.7);
      R(base, x0, y + j, x1 - x0, 1);
      for (let i = x0 + 1; i < x1 - 1; i += 3) R(sh(base, -0.9), i, y + j, 1, 1);           // rows of tiles
      if (j % 3 === 2) for (let i = x0 + 2; i < x1 - 1; i += 3) R(sh(base, 0.8), i, y + j, 1, 1);   // a glint on each tile end
      R(sh(base, 0.9), x0, y + j, 1, 1); R(sh(base, -1.6), x1 - 1, y + j, 1, 1);
    }
    // the eaves sweep up at the corners
    for (let i = 0; i < lift; i++) {
      R(col, x - 1 - i, y + h - 2 - i, 2, 1); R(col, x + w - 1 + i, y + h - 2 - i, 2, 1);
    }
    R(sh(col, 1.1), x - lift, y + h - 2 - lift, 2, 1); R(sh(col, -0.6), x + w - 2 + lift, y + h - 2 - lift, 2, 1);
    R(o.trim || sh(col, -1.5), x, y + h - 1, w, 1);                 // dark eave line
    if (o.gold) for (let i = x + 2; i < x + w - 2; i += 4) R('#f4d27a', i, y + h - 1, 1, 1);
    // ridge and its end ornaments
    const rx0 = x + Math.round(w * (1 - top) / 2) - 1, rx1 = x + w - Math.round(w * (1 - top) / 2) + 1;
    R(ridge, rx0, y - 2, rx1 - rx0, 3); R(sh(ridge, 1), rx0, y - 2, rx1 - rx0, 1);
    R(ridge, rx0 - 1, y - 4, 2, 3); R(ridge, rx1 - 1, y - 4, 2, 3);
    if (o.orn) { R(o.orn, rx0 - 2, y - 5, 2, 2); R(o.orn, rx1, y - 5, 2, 2); R(sh(o.orn, 1), rx0 - 2, y - 5, 1, 1); }
  };
  // thatch: a steep roof of straw, lit on the left
  k.thatch = (col, x, y, w, h, o = {}) => {
    for (let j = 0; j < h; j++) {
      const t = j / Math.max(1, h - 1), inset = Math.round((1 - t) * w * (o.peak ?? 0.42));
      const x0 = x + inset, x1 = x + w - inset;
      for (let i = x0; i < x1; i++) {
        const u = (i - x) / w;
        let c = u < 0.45 ? sh(col, 0.5) : u > 0.75 ? sh(col, -0.8) : col;
        if (hash(i, j, 9) < 0.18) c = sh(c, -0.7); else if (hash(i, j, 7) > 0.88) c = sh(c, 0.6);
        R(c, i, y + j, 1, 1);
      }
    }
    for (let i = x; i < x + w; i += 2) R(sh(col, -1.2), i, y + h - 1, 1, 1 + (i % 4 === 0 ? 1 : 0));   // ragged straw ends
    A('#1a0c2a', 0.3, x + 2, y + h, w - 4, 2);
  };
  // stone or marble steps
  k.steps = (col, x, y, w, n = 3) => { for (let i = 0; i < n; i++) { R(sh(col, 0.5 - i * 0.4), x - i * 2, y + i * 2, w + i * 4, 2); R(sh(col, -1), x - i * 2, y + i * 2 + 1, w + i * 4, 1); } };
  // a glowing lantern
  k.lamp = (x, y, col = '#d6432e') => { E(col, x, y, 3, 3.5); R(sh(col, 1), x - 2, y - 2, 1, 3); R('#e8b84a', x - 2, y - 4, 4, 1); R('#e8b84a', x - 2, y + 3, 4, 1); A('#ffd58a', 0.7, x - 1, y - 1, 2, 2); };
  return k;
}


// ---------------------------------------------------------------- shared shapes

const STONE = '#b8a888', TIMBER = '#7a5232', DARKWOOD = '#5a3622', PLASTER = '#efe6d2', TERRA = '#a8492e',
  RED = '#b8312a', LACQ = '#a8242a', GOLDC = '#e8b84a', IRON = '#3a3a46', SAIL = '#ece2c8', BRICK = '#9a4a32',
  GREYTILE = '#5a6070', BLUE = '#2f5fa8';

export function stoneWall(p, col, x, y, w, h) {
  const { R, block } = p;
  block(col, x, y, w, h);
  for (let j = y + 2; j < y + h - 1; j += 5) {
    R(sh(col, -0.8), x + 1, j + 4, w - 2, 1);
    for (let i = x + ((j - y) % 10 ? 2 : 6); i < x + w - 2; i += 8) { R(sh(col, -0.8), i, j, 1, 4); R(sh(col, 0.5), i + 1, j, 4, 1); }
  }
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
  // planking lines and a painted stripe
  for (let y = wl - ht + 3; y < wl; y += 3) R(sh(col, -0.7), x0 + 4, y, x1 - x0 - 8, 1);
  if (o.stripe) { R(o.stripe, x0 + 3, wl - ht + 1, x1 - x0 - 6, 2); R(sh(o.stripe, 0.8), x0 + 3, wl - ht + 1, x1 - x0 - 6, 1); }
  if (o.guns) for (let x = x0 + 10; x < x1 - 10; x += 9) { R('#1a1018', x, wl - ht + 4, 3, 3); R(IRON, x + 1, wl - ht + 5, 2, 1); }
  // water foam and the reflection under the hull
  A('#ffffff', 0.5, x0 + 2, wl + 2, x1 - x0 - 4, 1);
  A('#0a1a2a', 0.25, x0 + 4, wl + 4, x1 - x0 - 8, 3);
}
// A square sail on a yard, bellied by the wind, lit on its left.
function squareSail(p, col, cx, y, w, h, cross) {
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
  if (cross) {
    const c = cross, m = Math.round(cx), mid = y + Math.round(h / 2);
    R(c, m - 1, y + 2, 3, h - 4); R(c, m - Math.round(w / 3), mid - 1, Math.round(w / 3) * 2, 3);
    R('#f4f1e8', m, y + 3, 1, h - 6);
  }
}
// A Chinese battened sail: tan-red cloth with dark ribs across it.
function junkSail(p, cx, y, w, h, col = '#a8543a') {
  const { R } = p;
  for (let j = 0; j < h; j++) {
    const lean = Math.round((h - j) * 0.15);
    for (let x = cx - w / 2 + lean; x < cx + w / 2 + lean; x++) {
      const u = (x - (cx - w / 2 + lean)) / w;
      R(u < 0.3 ? sh(col, 0.5) : u > 0.75 ? sh(col, -0.7) : col, x, y + j, 1, 1);
    }
    if (j % 5 === 0) R('#3a2418', cx - w / 2 + lean - 1, y + j, w + 2, 1);
  }
}
function mast(p, x, y, h) { const { R } = p; R(DARKWOOD, x, y, 2, h); R(sh(DARKWOOD, 0.8), x, y, 1, h); }
export function flag(p, x, y, cols) { const { R } = p; R(DARKWOOD, x, y, 1, 10); cols.forEach((c, i) => { R(c, x + 1, y + i * 2, 7, 2); R(sh(c, -0.7), x + 7, y + i * 2, 1, 2); }); }

// ---------------------------------------------------------------- Calicut

function paintCalicut(scene) {
  const T = (key, w, h, fn, o) => tex(scene, key, w, h, fn, o);

  // The ruler's palace: white walls, wooden pillars and steep tiled roofs.
  T('c16_kpalace', 176, 100, p => {
    const { R, A, cast, wall, roof, pillar, steps, door, lattice } = p;
    cast(22, 95, 140, 6);
    wall(PLASTER, 18, 52, 140, 40, 4);
    // a veranda of dark wooden pillars across the front
    R(sh(TIMBER, -0.6), 18, 52, 140, 3);
    for (let x = 22; x < 156; x += 12) pillar(DARKWOOD, x, 56, 34, 3);
    A('#1a0c2a', 0.25, 18, 56, 140, 6);
    lattice(40, 64, 10, 14, '#5a3622', '#e8d6a8'); lattice(126, 64, 10, 14, '#5a3622', '#e8d6a8');
    door(80, 64, 16, 28, DARKWOOD, true);
    steps(STONE, 76, 92, 24, 3);
    // two tiers of steep tiled roof, sloping out over the veranda
    roof(TERRA, 8, 30, 160, 24, { lift: 2, top: 0.55 });
    roof(TERRA, 46, 8, 84, 20, { lift: 2, top: 0.4, orn: GOLDC });
    A('#1a0c2a', 0.3, 18, 54, 140, 3);
    // banana leaves and a brass lamp by the door
    p.lamp(72, 72, '#e8a83a'); p.lamp(104, 72, '#e8a83a');
  });

  // Market goods: clay jars of spice and a basket of pepper.
  T('c16_jars', 48, 30, p => {
    const { E, R } = p;
    E('#1a0c2a', 28, 27, 20, 3, 0.22);
    for (const [x, col] of [[10, '#b8583a'], [24, '#a8743a'], [37, '#8a4a2a']]) {
      E(col, x, 18, 6, 8); E(sh(col, 0.9), x - 2, 15, 2, 3); E(sh(col, -0.8), x + 3, 21, 2, 4);
      R(sh(col, -1), x - 3, 9, 7, 2); R(sh(col, 0.5), x - 3, 9, 7, 1);
    }
    E('#7a5a2a', 24, 8, 4, 1.5); E('#3a2418', 37, 8, 3, 1.2); E('#c8262c', 10, 8, 3, 1.2);
  });

  // Bales of Indian cotton, tied with rope.
  T('c16_bales', 48, 30, p => {
    const { R, E, block, grain } = p;
    E('#1a0c2a', 28, 27, 20, 3, 0.22);
    for (const [x, y] of [[2, 14], [24, 14], [13, 2]]) {
      block('#f1ece0', x, y, 22, 13); grain('#f1ece0', x + 1, y + 1, 20, 11, 0.18, x);
      R('#a8845a', x + 7, y, 2, 13); R('#a8845a', x + 15, y, 2, 13); R('#a8845a', x, y + 6, 22, 1);
    }
  });

  // Da Gama's carrack: a high stern, three masts, red crosses on the sails.
  T('c16_carrack', 144, 100, p => {
    const { R } = p;
    mast(p, 50, 14, 70); mast(p, 82, 8, 76); mast(p, 108, 22, 62);
    squareSail(p, SAIL, 51, 18, 30, 20, RED); squareSail(p, SAIL, 51, 44, 34, 20, RED);
    squareSail(p, SAIL, 83, 12, 34, 22, RED); squareSail(p, SAIL, 83, 40, 40, 24, RED);
    squareSail(p, SAIL, 109, 28, 24, 18, null);
    flag(p, 82, 0, ['#f4f1e8', RED, '#f4f1e8']);
    hull(p, '#6a3e24', 10, 136, 90, 16, { stern: 14, bow: 8, stripe: '#e8b84a', guns: true });
    // the stern castle's windows
    R('#e8b84a', 16, 68, 3, 3); R('#e8b84a', 22, 68, 3, 3);
    R(DARKWOOD, 130, 72, 12, 2);   // bowsprit
  });
}

// ---------------------------------------------------------------- Malacca

function paintMalacca(scene) {
  const T = (key, w, h, fn, o) => tex(scene, key, w, h, fn, o);

  // The fort: a square stone keep with battlements and a Portuguese flag.
  T('c16_fort', 144, 104, p => {
    const { R, A, cast, door } = p;
    cast(20, 100, 120, 6);
    stoneWall(p, STONE, 16, 52, 112, 46);
    stoneWall(p, sh(STONE, 0.2), 44, 14, 56, 40);
    for (let x = 16; x < 128; x += 8) { R(STONE, x, 48, 5, 4); R(sh(STONE, 0.8), x, 48, 5, 1); }
    for (let x = 44; x < 100; x += 8) { R(STONE, x, 10, 5, 4); R(sh(STONE, 0.8), x, 10, 5, 1); }
    A('#1a0c2a', 0.3, 96, 14, 4, 40); A('#1a0c2a', 0.3, 124, 52, 4, 46);
    for (const x of [56, 70, 84]) { R('#24182a', x, 26, 4, 8); R(sh(STONE, 0.9), x - 1, 25, 6, 1); }
    for (const x of [28, 108]) { R('#24182a', x, 64, 3, 6); R(IRON, x, 66, 6, 2); }   // gun ports with cannon
    door(62, 74, 20, 24, '#5a3622');
    R(sh(STONE, -1), 60, 72, 24, 2);
    flag(p, 72, 0, ['#f4f1e8', BLUE, '#f4f1e8']);
  });

  // The factory: a long warehouse with a tiled roof and a heap of sacks.
  T('c16_factory', 112, 70, p => {
    const { R, E, cast, wall, roof, door } = p;
    cast(10, 66, 96, 5);
    wall(PLASTER, 12, 28, 88, 36, 4);
    door(46, 40, 20, 24, TIMBER, true);
    R('#c9a870', 50, 56, 6, 6); R('#b8583a', 56, 58, 6, 4);
    for (const x of [20, 80]) { R('#24182a', x, 38, 8, 6); R(DARKWOOD, x + 3, 38, 1, 6); }
    roof(TERRA, 6, 12, 100, 18, { lift: 1, top: 0.7 });
    for (const [x, col] of [[16, '#c9a870'], [24, '#b8a070'], [88, '#a8743a']]) { E(col, x, 60, 4, 4); E(sh(col, 0.8), x - 1, 58, 1.5, 1.5); }
  });

  // Crates of spice waiting on the dock.
  T('c16_crates', 48, 32, p => {
    const { E, R, planks } = p;
    E('#1a0c2a', 28, 29, 20, 3, 0.22);
    for (const [x, y] of [[2, 16], [22, 16], [12, 2]]) {
      planks('#9a6a3a', x, y, 18, 14, false); R(DARKWOOD, x + 2, y + 2, 14, 1); R('#3a2418', x + 7, y + 5, 4, 3);
    }
  });

  // A Chinese junk: stout hull, high stern, battened sails.
  T('c16_junk', 112, 88, p => {
    const { R } = p;
    mast(p, 40, 10, 66); mast(p, 70, 4, 72); mast(p, 92, 22, 54);
    junkSail(p, 40, 14, 26, 44); junkSail(p, 70, 8, 30, 50); junkSail(p, 92, 26, 18, 32, '#b8683a');
    hull(p, '#7a4a2a', 6, 106, 80, 14, { stern: 14, bow: 6, stripe: '#c8262c' });
    // the painted eye on the bow
    R('#f4f1e8', 98, 70, 4, 3); R('#1a1018', 99, 71, 2, 1);
  });

  // A Dutch ship: three masts, plain sails and the orange, white and blue flag.
  T('c16_dutchship', 112, 88, p => {
    mast(p, 36, 16, 60); mast(p, 62, 8, 68); mast(p, 86, 24, 52);
    squareSail(p, '#f1ece0', 37, 20, 26, 18, null); squareSail(p, '#f1ece0', 37, 42, 30, 18, null);
    squareSail(p, '#f1ece0', 63, 12, 30, 20, null); squareSail(p, '#f1ece0', 63, 36, 34, 22, null);
    squareSail(p, '#f1ece0', 87, 28, 22, 18, null);
    flag(p, 62, 0, ['#e8802e', '#f4f1e8', BLUE]);
    hull(p, '#4a3a2e', 8, 106, 80, 14, { stern: 12, bow: 6, stripe: '#3a6a5a', guns: true });
  });
}

// ---------------------------------------------------------------- Beijing

function paintBeijing(scene) {
  const T = (key, w, h, fn, o) => tex(scene, key, w, h, fn, o);

  // The gate of the Forbidden City: red walls, three openings, a two-tier yellow roof.
  T('c16_gate', 240, 120, p => {
    const { R, A, cast, wall, roof, pillar, steps } = p;
    cast(20, 115, 200, 7);
    wall(LACQ, 14, 66, 212, 48, 3);
    for (const [x, w] of [[52, 22], [109, 22], [166, 22]]) {
      for (let j = 0; j < 30; j++) { const inset = j < 8 ? Math.round(8 - Math.sqrt(64 - (8 - j) * (8 - j))) : 0; R('#24182a', x + inset, 84 + j, w - inset * 2, 1); }
      R(sh(LACQ, -1.2), x - 2, 82, w + 4, 2);
    }
    A('#ffd58a', 0.25, 111, 100, 6, 14);
    // the hall on top, with red columns and a double roof of yellow glazed tiles
    wall(LACQ, 44, 40, 152, 26, 3);
    for (let x = 50; x < 192; x += 14) pillar('#c8262c', x, 42, 24, 3);
    roof('#d8a830', 30, 24, 180, 18, { lift: 4, top: 0.7, gold: true, orn: '#2f7a5a' });
    roof('#d8a830', 56, 2, 128, 18, { lift: 4, top: 0.55, gold: true, orn: '#2f7a5a' });
    steps('#d8d0bc', 100, 114, 40, 2);
  });

  // A row of exam cubicles: small open cells with a desk and a board in each.
  T('c16_cells', 208, 44, p => {
    const { R, A, cast, wall, roof } = p;
    cast(6, 42, 196, 3);
    wall('#d8c49a', 4, 14, 200, 26, 2);
    for (let x = 8; x < 200; x += 14) {
      R('#24182a', x, 20, 10, 18); R(sh('#24182a', 0.6), x, 20, 1, 18);
      R(TIMBER, x + 1, 30, 8, 2); R('#f1ece0', x + 3, 29, 4, 1);   // board across the cell, with paper
      A('#ffd58a', 0.3, x + 2, 22, 2, 6);
    }
    roof(GREYTILE, 0, 2, 208, 12, { lift: 1, top: 0.9 });
  });


  // A guardian lion on a carved plinth, as stood before Ming gates. Lit from the upper left.
  T('c16_lion', 30, 38, p => {
    const { R, A, E, cast, block, grain } = p, ST = '#cfc7b2';
    cast(2, 36, 24, 3);
    block('#d8d0bc', 3, 26, 24, 11); grain('#d8d0bc', 4, 27, 22, 9, 0.12, 2);
    R(sh('#d8d0bc', 1), 3, 26, 24, 1); R(sh('#d8d0bc', -1.2), 3, 31, 24, 1); R('#8a8070', 8, 33, 14, 1);
    for (const x of [7, 14, 21]) { R(sh('#d8d0bc', -0.9), x, 28, 1, 3); R(sh('#d8d0bc', 0.8), x + 1, 28, 1, 3); }
    // haunches and chest
    E(sh(ST, -0.7), 18, 22, 7, 6); E(ST, 17, 21, 6, 5); E(sh(ST, 0.8), 15, 19, 3, 2);
    E(sh(ST, -0.4), 11, 22, 5, 5); E(ST, 10, 21, 4, 4);
    R(sh(ST, -1), 7, 23, 4, 4); R(ST, 7, 23, 3, 4); R(sh(ST, -1.3), 7, 26, 4, 1);   // forelegs
    R(sh(ST, -1), 12, 23, 4, 4); R(ST, 12, 23, 3, 4); R(sh(ST, -1.3), 12, 26, 4, 1);
    E(sh(ST, -0.5), 5, 26, 2, 2); E(sh('#c8a050', 0), 5, 26, 1.5, 1.5);   // the ball under the paw
    // the head with its curled mane and open mouth
    E(sh(ST, -0.9), 10, 11, 8, 8); E(ST, 9, 10, 7, 7);
    for (const [cx, cy] of [[4, 12], [6, 17], [10, 18], [14, 16], [15, 10], [13, 5], [8, 3], [4, 6]]) { E(sh(ST, 0.5), cx, cy, 2, 2); R(sh(ST, -1.3), cx - 1, cy + 1, 2, 1); }
    E(sh(ST, 0.9), 8, 8, 3, 2);
    R('#2a2028', 6, 9, 2, 2); R('#2a2028', 11, 9, 2, 2); R('#f4f0e0', 6, 9, 1, 1); R('#f4f0e0', 11, 9, 1, 1);
    R(sh(ST, -1.2), 8, 12, 3, 2); R('#4a2a32', 7, 14, 5, 2); R('#f4f0e0', 8, 14, 1, 1); R('#f4f0e0', 10, 14, 1, 1);
    R(sh(ST, -1.4), 6, 8, 3, 1); R(sh(ST, -1.4), 11, 8, 3, 1);
    grain(ST, 4, 4, 16, 18, 0.1, 6);
  });
  // A bronze incense burner on three legs, with green age on its shoulders.
  T('c16_burner', 26, 34, p => {
    const { R, A, E, cast } = p, BR = '#8a6a34';
    cast(1, 32, 20, 3);
    for (const x of [5, 12, 18]) { R(sh(BR, -1.2), x, 24, 3, 8); R(BR, x, 24, 2, 8); R(sh(BR, 1), x, 24, 1, 7); }
    E(sh(BR, -1), 12, 19, 11, 9); E(BR, 11, 18, 10, 8); E(sh(BR, 1), 8, 14, 5, 3);
    R(sh(BR, -1.5), 3, 21, 18, 1); R('#2f7a5a', 5, 13, 3, 1); R('#2f7a5a', 13, 12, 2, 2); R('#3f9a72', 9, 22, 4, 1);
    R(sh(BR, 1.3), 5, 17, 14, 1); R(sh(BR, -0.8), 5, 18, 14, 1);
    R(BR, 0, 15, 3, 4); R(sh(BR, -1), 1, 16, 2, 2); R(BR, 21, 15, 3, 4); R(sh(BR, -1), 22, 16, 2, 2);   // ear handles
    R(sh(BR, -1.2), 5, 9, 14, 3); R(BR, 5, 9, 13, 2); R(sh(BR, 1.2), 5, 9, 13, 1);                     // lid
    E(BR, 12, 6, 3, 3); E(sh(BR, 1), 11, 5, 1.5, 1.5); R(sh(BR, -1.3), 12, 8, 2, 2);
    A('#ffd58a', 0.5, 7, 13, 10, 1);
  });

  // The examiners' watchtower.
  T('c16_tower', 48, 64, p => {
    const { R, A, cast, roof, pillar } = p;
    cast(8, 62, 34, 3);
    for (const x of [10, 34]) pillar(TIMBER, x, 24, 36, 3);
    R(TIMBER, 8, 36, 32, 2); R(TIMBER, 8, 48, 32, 2);
    p.wall('#d8c49a', 8, 14, 32, 12, 2);
    A('#24182a', 0.8, 18, 17, 12, 5);
    roof(GREYTILE, 2, 2, 44, 12, { lift: 2, top: 0.4 });
  });

  // Ricci's workshop: a scholar's house with a clock face in the window.
  T('c16_workshop', 144, 88, p => {
    const { R, E, cast, wall, roof, pillar, door, lattice } = p;
    cast(14, 84, 120, 5);
    wall(PLASTER, 16, 42, 112, 40, 4);
    for (const x of [18, 124]) pillar('#c8262c', x, 42, 40, 3);
    door(62, 56, 20, 26, '#7a2a1e', true);
    lattice(28, 54, 18, 14); lattice(98, 54, 18, 14);
    // a European clock face over the door
    E('#e8b84a', 72, 48, 6, 6); E('#f4f1e8', 72, 48, 4.5, 4.5); R('#22202e', 72, 45, 1, 4); R('#22202e', 72, 48, 3, 1);
    roof(GREYTILE, 6, 18, 132, 24, { lift: 3, top: 0.6, orn: '#c8262c' });
  });
}

// ---------------------------------------------------------------- Nagasaki

function paintNagasaki(scene) {
  const T = (key, w, h, fn, o) => tex(scene, key, w, h, fn, o);

  // The magistrate's hall: dark timber, white shoji walls, a heavy grey roof.
  T('c16_hall', 176, 100, p => {
    const { R, A, cast, wall, roof, pillar, lattice, steps } = p;
    cast(18, 95, 144, 6);
    R(DARKWOOD, 20, 86, 136, 4); R(sh(DARKWOOD, 0.8), 20, 86, 136, 1);   // the raised floor
    wall('#f1ece0', 26, 50, 124, 36, 4);
    for (let x = 32; x < 148; x += 18) lattice(x, 56, 14, 26, DARKWOOD, '#f4efe2');
    for (let x = 24; x < 154; x += 18) pillar(DARKWOOD, x, 50, 36, 3);
    roof(GREYTILE, 8, 22, 160, 28, { lift: 3, top: 0.5, ridge: '#3a3e4a' });
    A('#1a0c2a', 0.25, 26, 50, 124, 4);
    steps('#b8b0a0', 76, 90, 24, 2);
  });

  // A town house with a tiled roof and paper screens.
  T('c16_jhouse', 112, 72, p => {
    const { R, cast, wall, roof, lattice, pillar } = p;
    cast(12, 68, 90, 5);
    wall('#e8dcc0', 16, 34, 80, 32, 3);
    lattice(24, 40, 22, 20, DARKWOOD, '#f4efe2'); lattice(64, 40, 22, 20, DARKWOOD, '#f4efe2');
    for (const x of [16, 52, 92]) pillar(DARKWOOD, x, 34, 32, 3);
    R(DARKWOOD, 14, 64, 84, 3);
    roof(GREYTILE, 6, 12, 100, 22, { lift: 2, top: 0.45, ridge: '#3a3e4a' });
  });

  // The gunsmith's forge: an open shed with a glowing fire and an anvil.
  T('c16_forge', 80, 52, p => {
    const { R, E, A, cast, roof, pillar } = p;
    cast(8, 50, 64, 3);
    R('#3a2a2a', 12, 22, 56, 24);
    E('#ff8a2a', 26, 38, 8, 5); E('#ffe08a', 26, 39, 4, 2.5); A('#ff8a2a', 0.25, 12, 22, 30, 24);
    R(IRON, 46, 36, 12, 4); R(IRON, 50, 40, 4, 6); R('#7a7a88', 46, 36, 12, 1);
    for (const x of [10, 66]) pillar(DARKWOOD, x, 22, 24, 3);
    roof(GREYTILE, 2, 6, 76, 16, { lift: 2, top: 0.5 });
  });

  // The Dutch warehouse on Deshima: red brick with a stepped gable.
  T('c16_dutchhouse', 112, 80, p => {
    const { R, A, cast, bricks, door } = p;
    cast(12, 76, 92, 5);
    bricks(BRICK, 18, 34, 76, 40);
    for (let i = 0; i < 4; i++) { const w = 60 - i * 14; bricks(BRICK, 56 - w / 2, 34 - (i + 1) * 7, w, 8); }
    for (const x of [26, 74]) { R('#f4f1e8', x, 44, 12, 12); R('#3a4a6a', x + 1, 45, 10, 10); R('#f4f1e8', x + 6, 45, 1, 10); R('#f4f1e8', x + 1, 50, 10, 1); }
    door(48, 52, 16, 22, '#2f6a5a');
    R('#f4f1e8', 46, 14, 20, 3);
    A('#1a0c2a', 0.25, 88, 34, 6, 40);
    flag(p, 52, 0, ['#e8802e', '#f4f1e8', BLUE]);
  });
}

// ---------------------------------------------------------------- small things

function paintSmall(scene) {
  const S = (key, w, h, fn, o) => tex(scene, key, w, h, fn, o);
  S('c16_goal', 13, 11, ({ R }) => {
    R('#ffd75e', 0, 4, 7, 3);
    for (let c = 6; c <= 12; c++) { const h = 12 - c; R('#ffd75e', c, 5 - h, 1, 2 * h + 1); }
    R('#fff2b0', 1, 5, 9, 1);
  });
  // things you carry
  S('c16_crate', 14, 12, ({ planks, R }) => { planks('#9a6a3a', 0, 0, 14, 12, false); R('#3a2418', 5, 4, 4, 3); });
  S('c16_clock', 12, 16, ({ R, E }) => {
    R('#7a4a2a', 1, 4, 10, 12); R(sh('#7a4a2a', 0.8), 1, 4, 1, 12);
    E('#e8b84a', 6, 5, 5, 5); E('#f4f1e8', 6, 5, 3.5, 3.5); R('#22202e', 6, 2, 1, 4); R('#22202e', 6, 5, 3, 1);
  });
  // boss bullets: iron shot, a nutmeg and burning grapeshot
  S('c16_ball', 9, 9, ({ E }) => { E(IRON, 4.5, 4.5, 4, 4); E('#7a7a88', 3.5, 3.5, 1.5, 1.5); });
  S('c16_nutmeg', 10, 11, ({ E, R }) => { E('#8a5a32', 5, 6, 4, 4.5); E(sh('#8a5a32', 0.9), 3.5, 4.5, 1.5, 1.5); R('#c8262c', 4, 1, 2, 3); R('#c8262c', 6, 2, 1, 2); });
  S('c16_shot', 8, 8, ({ E, R }) => { E('#ff8a2a', 4, 4, 3.5, 3.5); E('#ffe08a', 3.5, 3.5, 1.5, 1.5); R('#ffffff', 3, 3, 1, 1); });
}

// ---------------------------------------------------------------- the boss

function paintBoss(scene) {
  // The Iron Carrack: a Portuguese warship brought to life by the rift.
  tex(scene, 'c16_ironcarrack', 64, 64, p => {
    const { R, E, A } = p;
    E('#1a0c2a', 32, 61, 28, 3, 0.35);
    mast(p, 22, 6, 40); mast(p, 40, 2, 44);
    squareSail(p, '#c9c0b0', 23, 8, 16, 12, RED); squareSail(p, '#c9c0b0', 41, 4, 18, 14, RED);
    hull(p, '#3a2a2a', 4, 62, 54, 12, { stern: 8, bow: 5, guns: true });
    // glowing eyes on the stern castle and fire in the gun ports
    E('#ff5d3a', 9, 38, 1.6, 1.2); E('#ff5d3a', 15, 38, 1.6, 1.2); R('#ffe08a', 9, 38, 1, 1); R('#ffe08a', 15, 38, 1, 1);
    for (let x = 14; x < 52; x += 9) A('#ff8a2a', 0.8, x, 46, 3, 3);
    A('#c9b8ff', 0.35, 38, 0, 6, 4); R('#c9b8ff', 40, 1, 2, 2);
  });
}

// ---------------------------------------------------------------- people

const INK = '#22202e', WOOD = '#8a5230', W_ = '#f1ece0';
const spiceSack = (P, E) => { E('#c9a870', 1.5, 22, 2.5, 3); P('#d6432e', 0, 19, 4, 1, true); };
const tusk = P => { P('#f4f1e8', 20, 12, 2, 12); P('#ffffff', 20, 12, 1, 5, true); P('#f4f1e8', 22, 11, 1, 2); };
const cloth = P => { P('#f4f1e8', 0, 17, 4, 7); P('#d8cdb0', 0, 19, 4, 1, true); P('#d8cdb0', 0, 22, 4, 1, true); };
const porcelain = (P, E) => { E('#f4f1e8', 1.5, 21, 2.5, 3); P('#2f5fa8', 0, 20, 4, 1, true); P('#2f5fa8', 1, 22, 2, 1, true); };
const glass = (P, E) => { E('#5ac8c8', 1.5, 21, 2, 3); P('#e8fcff', 1, 19, 1, 2, true); };
const cinnamonSticks = P => { P('#9a5a2a', 0, 17, 1, 7); P('#b8743a', 1, 17, 1, 7); P('#9a5a2a', 2, 18, 1, 6); };
const ledger = P => { P('#5a2a1e', 0, 18, 4, 6); P('#f4f1e8', 1, 19, 3, 4, true); };
const cross = P => { P(GOLDC, 21, 13, 1, 7); P(GOLDC, 19, 15, 5, 1); };
const silverBar = P => { P('#c9ccd6', 0, 20, 4, 3); P('#f4f6fa', 0, 20, 4, 1, true); };
const fan = P => { P('#f4f1e8', 19, 10, 5, 4); P('#2f5fa8', 20, 11, 3, 2, true); P(WOOD, 21, 14, 1, 8); };
const hoe = P => { P(WOOD, 21, 8, 1, 16); P(IRON, 19, 8, 3, 2); };
const brush = P => { P(WOOD, 21, 13, 1, 10); P('#2a1c18', 21, 11, 1, 2); };
const lacquerBox = P => { P('#1a1018', 0, 19, 4, 4); P('#c8262c', 0, 19, 4, 1, true); };
const medBox = P => { P('#7a5a3a', 0, 19, 4, 4); P('#e8b84a', 1, 20, 2, 1, true); };

// A European hat with a wide soft brim.
function feltHat(col, feather) {
  return (P, E, o, back, k) => {
    E(col, 11.5, 3, 4.4, 2.4); P(col, 8, 3, 8, 5); P(k.d, 8, 7, 8, 1, true); P(col, 4, 8, 16, 2); P(sh(col, 0.8), 4, 8, 16, 1, true);
    if (feather) { P(feather, 15, 0, 1, 4, true); P(feather, 16, -1, 1, 2, true); }
    k.locks();
  };
}
// A samurai's shaved crown with the topknot folded over it.
const chonmage = (P, E, o, back, k) => {
  k.scalp(); P(k.hair, 6, 7, 2, 6); P(k.hair, 16, 7, 2, 6); P(k.hair, 10, 2, 3, 4);
  if (back) { P(k.hair, 6, 8, 12, 6); P(k.hair, 10, 5, 3, 4); P('#f4f1e8', 10, 6, 3, 1, true); }
};
// Stiff shoulder wings over the robe, a crest on each, and pleated trousers.
const kamishimo = (P, E, o, back, k) => {
  P('#8fa8bc', 2, 16, 6, 2); P('#8fa8bc', 16, 16, 6, 2); P('#8fa8bc', 7, 18, 2, 4); P('#8fa8bc', 15, 18, 2, 4);
  P('#f4f1e8', 5, 16, 1, 1, true); P('#f4f1e8', 18, 16, 1, 1, true);
  P('#3e4a5e', 6, 23, 12, 5); [8, 11, 12, 15].forEach(x => P('#2a3244', x, 24, 1, 4, true));
};
const katana = P => { for (let i = 0; i < 6; i++) P('#a8303a', 17 + i, 21 + (i >> 1), 1, 2, true); P(GOLDC, 16, 20, 1, 3, true); P('#f4f1e8', 13, 20, 3, 1, true); P('#8a8494', 14, 20, 1, 1, true); };
// One of the clocks Ricci brought to the Ming court.
const clock = P => { P(GOLDC, 0, 18, 5, 7); P(GOLDC, 1, 17, 3, 1); P(GOLDC, 2, 16, 1, 1); P('#f4f1e8', 1, 19, 3, 4, true); P(INK, 2, 19, 1, 3, true); P(INK, 3, 21, 1, 1, true); };
// A Ming official's black gauze cap with its two side wings.
function mingCap(col = '#1e1e26') {
  return (P, E, o, back, k) => {
    E(col, 11.5, 6, 5.6, 4, false, 9); P(col, 9, 1, 6, 5); P(sh(col, 1.2), 9, 1, 2, 1, true);
    P(col, 3, 5, 5, 1); P(col, 16, 5, 5, 1);
    k.locks();
  };
}
// The chief examiner's tall black cap: long wings and a teal jewel on the brow.
function examinerCap(col = '#1c1424', gem = '#48b8b0') {
  return (P, E, o, back, k) => {
    P(col, 8, 0, 8, 7); P(sh(col, 1.4), 8, 0, 8, 1, true); P(sh(col, 0.8), 8, 1, 1, 6, true); P(sh(col, -0.8), 15, 1, 1, 6, true);
    P(col, 3, 4, 18, 2); P(sh(col, 1.2), 3, 4, 18, 1, true); P(sh(col, -1), 3, 6, 18, 1, true);
    P(col, 2, 3, 2, 3); P(col, 20, 3, 2, 3);
    if (!back) { P(gem, 11, 4, 2, 2, true); P(sh(gem, 1.5), 11, 4, 1, 1, true); }
    k.locks();
  };
}
// A scholar's square black hat, as the Jesuits at the Ming court wore it.
function scholarHat(col = '#22202e') {
  return (P, E, o, back, k) => { P(col, 7, 1, 10, 7); P(sh(col, 1.2), 7, 1, 10, 1, true); P(sh(col, 0.6), 7, 2, 1, 6, true); k.locks(); };
}

export const CAST = {
  // Calicut
  // Vasco da Gama: crimson doublet, gold chain, black plumed hat, long black beard (matches his portrait).
  c16_vasco: { skin: 'fair', tunic: '#8c1c28', legs: '#241c2c', hat: feltHat('#14101a', '#e8b84a'), beard: '#1a1018', beard2: 1, moustache: '#1a1018', collar: '#f4f1e8', sash: GOLDC, trim: GOLDC, item: 'sword', boots: '#2a1c18' },
  c16_sailor: { skin: 'fair', tunic: '#8a6a4a', legs: '#4a4458', hat: 'cap', hatCol: '#b8312a', beard: '#5a3a22', item: 'staff' },
  c16_pilot: { skin: 'brown', robe: '#f1ece0', hat: 'turban', hatCol: '#2f5fa8', beard: '#2a1c18', beard2: 1, item: 'scroll' },
  c16_arab: { skin: 'tan', robe: '#e8dcc0', vest: '#7a2f3a', hat: 'turban', hatCol: W_, beard: '#2a1c18', beard2: 1, item: glass },
  c16_weaver: { skin: 'brown', tunic: '#f4f1e8', legs: '#e8dcc0', hat: 'pagri', hatCol: '#e8802e', moustache: '#2a1c18', item: cloth },
  c16_chinese: { skin: 'pale', robe: '#2f6a5a', hat: 'cap', hatCol: '#22202e', moustache: '#2a1c18', sash: '#c8262c', item: porcelain },
  c16_spicer: { skin: 'brown', tunic: '#b8582a', legs: '#5a4630', hat: 'turban', hatCol: GOLDC, moustache: '#2a1c18', item: spiceSack },
  c16_headman: { skin: 'brown', robe: '#f1ece0', hat: 'pagri', hatCol: '#c8262c', moustache: '#2a1c18', sash: GOLDC, collar: GOLDC, item: 'staff' },
  c16_ivory: { skin: 'dark', robe: '#e8dcc0', hat: 'cap', hatCol: '#2f6a5a', beard: '#2a1c18', sash: '#d6432e', item: tusk },
  // Malacca
  c16_captain: { skin: 'fair', tunic: '#5a1e22', legs: '#2a2a3a', armor: true, hat: 'helmet', beard: '#2a1c18', collar: '#f4f1e8', item: 'sword', boots: '#2a1c18' },
  c16_clerk: { skin: 'fair', tunic: '#22202e', legs: '#3a3a52', hat: feltHat('#22202e'), collar: '#ffffff', moustache: '#5a3a22', item: ledger, boots: '#2a1c18' },
  c16_dock: { skin: 'brown', tunic: '#a8845a', legs: '#5a4630', hat: 'band', hatCol: '#c8262c', item: 'hammer' },
  c16_dutch: { skin: 'pale', tunic: '#22202e', legs: '#3a3a52', hat: feltHat('#22202e', '#e8802e'), collar: '#ffffff', moustache: '#c9a860', beard: '#c9a860', item: 'sword', boots: '#2a1c18' },
  c16_xavier: { skin: 'fair', robe: '#1e1e26', hat: 'cap', hatCol: '#1e1e26', beard: '#3a2a22', beard2: 1, collar: '#f4f1e8', item: cross },
  c16_friar: { skin: 'fair', robe: '#6a4a32', hat: 'hood', hatCol: '#6a4a32', beard: '#5a4a3a', sash: '#f1ece0', item: 'book' },
  c16_junkman: { skin: 'pale', tunic: '#3a4a6a', legs: '#22202e', hat: 'kasa', hatCol: '#c9a860', moustache: '#2a1c18', item: 'staff' },
  c16_cinnamon: { skin: 'brown', tunic: '#e8dcc0', legs: '#2f6a5a', hair: '#1a1018', hat: 'topknot', moustache: '#2a1c18', item: cinnamonSticks },
  c16_english: { skin: 'pale', tunic: '#5a2a3a', legs: '#3a3a52', hat: feltHat('#3a2a22'), collar: '#ffffff', moustache: '#a8784a', item: cloth, boots: '#2a1c18' },
  // Beijing
  c16_ricci: { skin: 'fair', robe: '#2a5a6a', hat: feltHat('#1e2f38'), beard: '#7a4526', beard2: 1, collar: '#f4f1e8', sash: '#1e3f4a', item: clock },
  c16_eunuch: { skin: 'pale', robe: '#5a2a6a', vest: '#c8262c', hat: mingCap(), item: fan },
  c16_examiner: { skin: 'pale', robe: '#a8242a', hat: mingCap(), beard: '#3a3a3a', beard2: 1, collar: GOLDC, item: 'scroll' },
  c16_candidate: { skin: 'pale', robe: '#2f5fa8', hat: scholarHat('#1e1e26'), item: brush },
  c16_farmer: { skin: 'tan', tunic: '#6a7a4a', legs: '#4a4458', hat: 'kasa', hatCol: '#d8c08a', item: hoe },
  c16_silvermerchant: { skin: 'pale', robe: '#7a5a2a', hat: 'cap', hatCol: '#22202e', moustache: '#2a1c18', sash: GOLDC, item: silverBar },
  c16_story: { skin: 'tan', robe: '#5a7a5a', hat: 'cap', hatCol: '#5a3a22', beard: '#d8d8d8', beard2: 1, item: fan },
  c16_official: { skin: 'pale', robe: '#2a3a6a', hat: mingCap(), moustache: '#2a1c18', collar: GOLDC, item: fan },
  // Nagasaki
  c16_magistrate: { skin: 'fair', robe: '#5f7f9a', hat: chonmage, hair: INK, collar: '#f4f1e8', wear: kamishimo, item: katana },
  c16_retainer: { skin: 'pale', tunic: '#3a4a6a', legs: '#5a5a6a', hat: 'topknot', hair: '#1a1018', sash: '#c8262c', item: 'sword' },
  c16_gunsmith: { skin: 'pale', tunic: '#5a4a3a', legs: '#3a3a52', hat: 'band', hatCol: '#f1ece0', hair: '#1a1018', item: 'musket' },
  c16_veteran: { skin: 'pale', tunic: '#5a3a3a', legs: '#3a3a52', armor: true, hat: 'topknot', hair: '#c9c9c9', beard: '#c9c9c9', item: 'staff' },
  c16_dutch2: { skin: 'pale', tunic: '#2a3a2a', legs: '#2a2a3a', hat: feltHat('#22202e'), collar: '#ffffff', hair: '#c9a860', item: ledger, boots: '#2a1c18' },
  c16_doctor: { skin: 'pale', robe: '#4a5a6a', hat: 'bald', item: medBox },
  c16_chinese2: { skin: 'pale', tunic: '#3a4a6a', legs: '#22202e', hat: 'cap', hatCol: '#22202e', moustache: '#2a1c18', item: 'staff' },
  c16_potter: { skin: 'pale', robe: '#6a5a4a', hat: 'topknot', hair: '#1a1018', item: lacquerBox },
};
// Walking figures that match the dialogue faces (sex, age, skin, headwear).
Object.assign(CAST, {
  c16_indianweaver: { skin: 'brown', robe: '#5c48a0', hat: 'longhair', hair: '#2a1c18', sash: '#1c9c7c', item: cloth },
  c16_spiceseller: { skin: 'brown', robe: '#c87824', hat: 'scarf', hatCol: '#b83458', old: true, item: spiceSack },
  c16_lacquerseller: { skin: 'pale', robe: '#444490', hat: 'longhair', hair: '#1a1018', item: lacquerBox },
  c16_chiefexaminer: { skin: 'tan', robe: '#30284c', hat: examinerCap(), beard: '#c9c9c9', beard2: 1, moustache: '#c9c9c9', old: true, collar: '#48b8b0', sash: '#4c4070', trim: '#6a5a9a', item: 'staff' },
  c16_chineseshipcaptain: { ...CAST.c16_chinese2, old: true },
  c16_townelder: { ...CAST.c16_headman, old: true },
  c16_townmagistrate: { ...CAST.c16_magistrate, old: true },
  c16_pilot: { ...CAST.c16_pilot, old: true }
});

export function paintArt(scene) {
  for (const k in BUILDINGS) raise(scene, k, ...BUILDINGS[k]);   // painted first, so the older pictures of the same name are skipped
  paintCalicut(scene);
  paintMalacca(scene);
  paintBeijing(scene);
  paintNagasaki(scene);
  paintSmall(scene);
  paintBoss(scene);
  paintPeople(scene, CAST);
}

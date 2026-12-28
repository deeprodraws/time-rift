// Chapter 21 art: every tent, cottage, factory, ship, hall, prop and person in
// "Russia and Japan: Industrialization Outside the West", painted in code at
// boot (no image files to load).
//
// Light comes from the top left. Every building casts a soft shadow to its
// lower right, has lit and shaded faces, a shadow band under its eaves and
// some texture (logs, brick, planks, tiles). A dark outline goes round the
// solid parts the way it does on the people. Each picture is painted once
// into a texture. Nothing here costs anything per frame.
import { paintPeople } from '../../core/people.js';
import { tex as raise } from '../../core/paintkit.js';
import { BUILDINGS } from './buildings.js';

// ---------------------------------------------------------------- colour

function rgb(hex) { const n = parseInt(hex.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
function hexOf(r, g, b) { const c = v => Math.max(0, Math.min(255, Math.round(v))); return '#' + ((1 << 24) | (c(r) << 16) | (c(g) << 8) | c(b)).toString(16).slice(1); }
// k < 0: into shadow, cooler and a little purple. k > 0: into light, warmer.
function sh(hex, k) {
  const [r, g, b] = rgb(hex);
  if (k < 0) { const f = Math.max(0, 1 + k * 0.32); return hexOf(r * f * 0.95, g * f * 0.92, b * f * 1.04 + 6 * -k); }
  const t = Math.min(1, k * 0.28);
  return hexOf(r + (255 - r) * t, g + (244 - g) * t, b + (214 - b) * t * 0.8);
}
function mixc(a, b, t) { const x = rgb(a), y = rgb(b); return hexOf(x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t); }

// a repeatable "random" so every painting comes out the same
function hash(x, y, s = 0) { let h = (x * 374761393 + y * 668265263 + s * 2147483647) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967295; }

// ---------------------------------------------------------------- painter

const LINE = '#120a18';

function tex(scene, key, w, h, paint, o = {}) {
  if (scene.textures.exists(key)) return;
  const t = scene.textures.createCanvas(key, w, h), c = t.getContext();
  const R = (col, x, y, ww = 1, hh = 1) => { if (ww <= 0 || hh <= 0) return; c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(ww), Math.round(hh)); };
  const A = (col, a, x, y, ww = 1, hh = 1) => { c.globalAlpha = a; R(col, x, y, ww, hh); c.globalAlpha = 1; };
  // a filled ellipse, one run of pixels per row
  const E = (col, cx, cy, rx, ry, a = 1) => {
    c.globalAlpha = a; c.fillStyle = col;
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      const dy = (y + 0.5 - cy) / ry;
      if (dy * dy > 1) continue;
      const hw = rx * Math.sqrt(1 - dy * dy), x0 = Math.round(cx - hw), x1 = Math.round(cx + hw);
      if (x1 > x0) c.fillRect(x0, y, x1 - x0, 1);
    }
    c.globalAlpha = 1;
  };
  const api = { R, A, E, c, w, h };
  Object.assign(api, kit(api));
  paint(api);
  if (!o.noLine) outline(c, w, h);
  t.refresh();
}

// Solid pixels next to empty ones get a dark rim. Soft things (shadows, smoke,
// glows) are left alone, so they melt into the ground.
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
  // plaster wall with a shadow band under the eaves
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
      const odd = (j / 4) % 2;
      for (let i = odd ? 3 : 7; i < w - 1; i += 8) R(sh(col, -0.9), x + i, y + j, 1, 3);
      for (let i = odd ? 5 : 1; i < w - 4; i += 8) R(sh(col, 0.35), x + i, y + j, 3, 1);
    }
  };
  // a wall of round logs, their cut ends showing at the corners
  k.logs = (col, x, y, w, h) => {
    R(col, x, y, w, h);
    for (let j = y; j < y + h; j += 4) {
      R(sh(col, 0.7), x, j, w, 1); R(sh(col, -0.9), x, j + 3, w, 1);
      R(sh(col, -1.3), x, j + 1, 2, 2); R(sh(col, 0.9), x, j + 1, 1, 1); R(sh(col, -1.3), x + w - 2, j + 1, 2, 2);
    }
    k.grain(col, x + 2, y, w - 4, h, 0.08, 4);
  };
  // a wooden post or pillar
  k.pillar = (col, x, y, h, w = 3) => {
    R(col, x, y, w, h); R(sh(col, 0.9), x, y, 1, h); if (w > 2) R(sh(col, -1.2), x + w - 1, y, 1, h);
    R('#c9b48a', x - 1, y + h - 2, w + 2, 2); R(sh('#c9b48a', -1), x - 1, y + h - 1, w + 2, 1);
  };
  // a white classical column
  k.column = (x, y, h, w = 4, col = '#f1ece0') => {
    R(col, x, y, w, h); R(sh(col, 0.8), x, y, 1, h); R(sh(col, -1), x + w - 1, y, 1, h);
    R(col, x - 1, y, w + 2, 2); R(col, x - 1, y + h - 2, w + 2, 2); R(sh(col, -1), x - 1, y + h - 1, w + 2, 1);
  };
  // a paper lattice window
  k.lattice = (x, y, w, h, frame = '#6b2a20', paper = '#f2e6c4') => {
    R(frame, x, y, w, h); R(paper, x + 1, y + 1, w - 2, h - 2);
    for (let i = x + 2; i < x + w - 1; i += 2) R(sh(paper, -0.6), i, y + 1, 1, h - 2);
    for (let j = y + 2; j < y + h - 1; j += 3) R(sh(paper, -0.6), x + 1, j, w - 2, 1);
    A('#ffd58a', 0.35, x + 1, y + 1, 2, h - 2);
  };
  // a glass window with four panes, lamp-lit or dark
  k.win = (x, y, w, h, frame = '#f1ece0', glass = '#34405e', lit = false) => {
    R(frame, x, y, w, h); R(lit ? '#ffd58a' : glass, x + 1, y + 1, w - 2, h - 2);
    R(frame, x + Math.floor(w / 2), y + 1, 1, h - 2); R(frame, x + 1, y + Math.floor(h / 2), w - 2, 1);
    A('#ffffff', 0.4, x + 1, y + 1, 2, 2); R(sh(frame, -1), x, y + h, w, 1);
  };
  k.door = (x, y, w, h, col = '#7a2a1e', open = false) => {
    if (open) { R('#1c1020', x, y, w, h); A('#ffb050', 0.4, x + 1, y + h - 4, w - 2, 3); return; }
    k.planks(col, x, y, w, h); R(sh(col, -1.5), x + Math.floor(w / 2), y, 1, h);
    R('#e8b84a', x + Math.floor(w / 2) - 2, y + Math.floor(h / 2), 1, 1); R('#e8b84a', x + Math.floor(w / 2) + 1, y + Math.floor(h / 2), 1, 1);
  };
  // A plain pitched roof seen from the front: lit near the ridge, dark at the eaves.
  //   x, y: top-left of the roof's box. w: width at the eaves. top: ridge width as a share of w.
  k.hip = (col, x, y, w, h, top = 0.7) => {
    for (let j = 0; j < h; j++) {
      const t = j / Math.max(1, h - 1), inset = Math.round((1 - t) * w * (1 - top) / 2);
      const x0 = x + inset, x1 = x + w - inset;
      const base = t < 0.35 ? sh(col, 0.7) : t < 0.7 ? col : sh(col, -0.7);
      R(base, x0, y + j, x1 - x0, 1);
      if (j % 3 === 1) for (let i = x0 + 2 + (j % 2) * 2; i < x1 - 2; i += 5) R(sh(base, -0.8), i, y + j, 2, 1);
      R(sh(base, 0.9), x0, y + j, 1, 1); R(sh(base, -1.5), x1 - 1, y + j, 1, 1);
    }
    const r0 = x + Math.round(w * (1 - top) / 2);
    R(sh(col, 1.2), r0, y, w - (r0 - x) * 2, 1);
    R(sh(col, -1.6), x, y + h - 1, w, 1);
  };
  // A Japanese tiled roof with upturned eaves.
  k.roof = (col, x, y, w, h, o = {}) => {
    const lift = o.lift ?? 3, ridge = o.ridge || sh(col, -1.2), top = o.top ?? 0.62;
    for (let j = 0; j < h; j++) {
      const t = j / Math.max(1, h - 1);
      const inset = Math.round((1 - t) * w * (1 - top) / 2);
      const x0 = x + inset, x1 = x + w - inset;
      const base = t < 0.35 ? sh(col, 0.7) : t < 0.7 ? col : sh(col, -0.7);
      R(base, x0, y + j, x1 - x0, 1);
      for (let i = x0 + 1; i < x1 - 1; i += 3) R(sh(base, -0.9), i, y + j, 1, 1);
      if (j % 3 === 2) for (let i = x0 + 2; i < x1 - 1; i += 3) R(sh(base, 0.8), i, y + j, 1, 1);
      R(sh(base, 0.9), x0, y + j, 1, 1); R(sh(base, -1.6), x1 - 1, y + j, 1, 1);
    }
    for (let i = 0; i < lift; i++) { R(col, x - 1 - i, y + h - 2 - i, 2, 1); R(col, x + w - 1 + i, y + h - 2 - i, 2, 1); }
    R(sh(col, 1.1), x - lift, y + h - 2 - lift, 2, 1); R(sh(col, -0.6), x + w - 2 + lift, y + h - 2 - lift, 2, 1);
    R(sh(col, -1.5), x, y + h - 1, w, 1);
    const rx0 = x + Math.round(w * (1 - top) / 2) - 1, rx1 = x + w - Math.round(w * (1 - top) / 2) + 1;
    R(ridge, rx0, y - 2, rx1 - rx0, 3); R(sh(ridge, 1), rx0, y - 2, rx1 - rx0, 1);
    R(ridge, rx0 - 1, y - 4, 2, 3); R(ridge, rx1 - 1, y - 4, 2, 3);
    if (o.orn) { R(o.orn, rx0 - 2, y - 5, 2, 2); R(o.orn, rx1, y - 5, 2, 2); }
  };
  // stone steps
  k.steps = (col, x, y, w, n = 3) => { for (let i = 0; i < n; i++) { R(sh(col, 0.5 - i * 0.4), x - i * 2, y + i * 2, w + i * 4, 2); R(sh(col, -1), x - i * 2, y + i * 2 + 1, w + i * 4, 1); } };
  // a tall chimney or funnel, lit on its left
  k.stack = (col, x, y, w, h) => {
    R(col, x, y, w, h); R(sh(col, 0.8), x, y, 1, h); R(sh(col, 0.3), x + 1, y, 1, h); R(sh(col, -1), x + w - 2, y, 2, h);
    R(sh(col, -1.2), x - 1, y, w + 2, 3); R(sh(col, 0.7), x - 1, y, w + 2, 1);
  };
  // soft puffs of smoke drifting up and to the right
  k.smoke = (x, y, n = 4, col = '#8a8a96') => { for (let i = 0; i < n; i++) E(col, x + i * 5, y - i * 4, 4 + i, 3 + i * 0.6, Math.max(0.12, 0.5 - i * 0.08)); };
  // a paper lantern
  k.lamp = (x, y, col = '#d6432e') => { E(col, x, y, 3, 3.5); R(sh(col, 1), x - 2, y - 2, 1, 3); R('#e8b84a', x - 2, y - 4, 4, 1); R('#e8b84a', x - 2, y + 3, 4, 1); A('#ffd58a', 0.7, x - 1, y - 1, 2, 2); };
  // a cart wheel
  k.wheel = (x, y, r) => { E('#2a1c18', x, y, r, r); E(TIMBER, x, y, r - 2, r - 2); E('#2a1c18', x, y, r - 3.6, r - 3.6); E(TIMBER, x, y, 1.5, 1.5); R(sh(TIMBER, 0.8), x - r + 2, y - 3, 2, 1); };
  return k;
}

// ---------------------------------------------------------------- shared shapes

const STONE = '#b8a888', TIMBER = '#7a5232', DARKWOOD = '#5a3622', PLASTER = '#efe6d2', IRON = '#3a3a46',
  SAIL = '#ece2c8', BRICK = '#9a4a32', GREYTILE = '#5a6070', GOLDC = '#e8b84a', CANVAS = '#e6dcc4', RED = '#b8312a';

function stoneWall(p, col, x, y, w, h) {
  const { R, block } = p;
  block(col, x, y, w, h);
  for (let j = y + 2; j < y + h - 1; j += 5) {
    R(sh(col, -0.8), x + 1, j + 4, w - 2, 1);
    for (let i = x + ((j - y) % 10 ? 2 : 6); i < x + w - 2; i += 8) { R(sh(col, -0.8), i, j, 1, 4); R(sh(col, 0.5), i + 1, j, 4, 1); }
  }
}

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
  if (o.guns) for (let x = x0 + 10; x < x1 - 10; x += 9) { R('#0e0c14', x, wl - ht + 4, 3, 3); R('#6a6a78', x + 1, wl - ht + 5, 2, 1); }
  // foam along the waterline and the reflection under the hull
  A('#ffffff', 0.5, x0 + 2, wl + 2, x1 - x0 - 4, 1);
  A('#0a1a2a', 0.25, x0 + 4, wl + 4, x1 - x0 - 8, 3);
}
// A square sail on a yard, bellied by the wind, lit on its left.
function squareSail(p, col, cx, y, w, h) {
  const { R } = p;
  for (let j = 0; j < h; j++) {
    const belly = Math.round(Math.sin(j / h * Math.PI) * 2);
    const x0 = Math.round(cx - w / 2 - belly), x1 = Math.round(cx + w / 2 + belly), ww = x1 - x0;
    R(col, x0, y + j, ww, 1); R(sh(col, 0.6), x0, y + j, Math.round(ww * 0.3), 1); R(sh(col, -0.7), x0 + Math.round(ww * 0.75), y + j, ww - Math.round(ww * 0.75), 1);
  }
  R(DARKWOOD, cx - w / 2 - 2, y - 1, w + 4, 1);
}
// A sail tied up along its yard.
function furled(p, cx, y, w) { const { R } = p; R(DARKWOOD, cx - w / 2, y, w, 1); R('#d8d0c0', cx - w / 2 + 2, y + 1, w - 4, 3); R(sh('#d8d0c0', 0.8), cx - w / 2 + 2, y + 1, w - 4, 1); R(sh('#d8d0c0', -0.9), cx - w / 2 + 2, y + 3, w - 4, 1); }
function mast(p, x, y, h) { const { R } = p; R(DARKWOOD, x, y, 2, h); R(sh(DARKWOOD, 0.8), x, y, 1, h); }
function flag(p, x, y, cols) { const { R } = p; R(DARKWOOD, x, y, 1, 10); cols.forEach((c, i) => { R(c, x + 1, y + i * 2, 7, 2); R(sh(c, -0.7), x + 7, y + i * 2, 1, 2); }); }
// A paddle wheel in its box on a steamship's side.
function paddle(p, x, y) {
  const { R, E } = p;
  E('#2e2e3a', x, y, 14, 11); E(sh('#2e2e3a', 0.9), x - 3, y - 4, 8, 4); E('#12101a', x, y + 1, 10, 8);
  for (let a = 0; a < 8; a++) R('#8a94a0', x + Math.round(Math.cos(a * 0.8) * 8), y + 1 + Math.round(Math.sin(a * 0.8) * 6), 1, 1);
  E('#8a94a0', x, y + 1, 1.6, 1.6);
}

// ---------------------------------------------------------------- the Crimea

function paintCrimea(scene) {
  const T = (key, w, h, fn, o) => tex(scene, key, w, h, fn, o);

  // A soldiers' bell tent: canvas lit on the left, a dark open flap, a red pennant.
  T('c21_tent', 48, 44, p => {
    const { R, A, cast } = p;
    cast(6, 41, 36, 3);
    for (let j = 0; j < 30; j++) {
      const hw = 3 + Math.round(j * 0.62), y = 10 + j, lit = Math.max(1, Math.round(hw * 0.7)), dark = Math.round(hw * 0.45);
      R(CANVAS, 24 - hw, y, hw * 2, 1); R(sh(CANVAS, 0.7), 24 - hw, y, lit, 1); R(sh(CANVAS, -0.9), 24 + dark, y, hw - dark, 1);
    }
    for (let j = 0; j < 14; j++) { const hw = Math.round(j * 0.3) + 1; R('#2a1c22', 24 - hw, 26 + j, hw * 2, 1); }
    A('#ffb050', 0.3, 23, 34, 3, 6);
    R(sh(CANVAS, -1.5), 3, 39, 42, 1);
    for (let i = 0; i < 4; i++) { R('#8a7a5a', 5 - i, 37 + i, 1, 1); R('#8a7a5a', 42 + i, 37 + i, 1, 1); }
    R(DARKWOOD, 23, 3, 2, 8); R(RED, 25, 3, 6, 3); R(sh(RED, -0.8), 25, 5, 6, 1);
  });

  // The colonel's tent: a big marquee with a map table inside.
  T('c21_hqtent', 112, 72, p => {
    const { R, A, cast, hip } = p;
    cast(12, 68, 92, 5);
    R(CANVAS, 12, 40, 88, 28);
    for (let x = 12; x < 100; x += 8) { R(sh(CANVAS, 0.5), x, 40, 2, 28); R(sh(CANVAS, -0.5), x + 6, 40, 2, 28); }
    A('#1a0c2a', 0.3, 12, 40, 88, 4); R(sh(CANVAS, -1.5), 12, 66, 88, 2);
    R('#2a1c22', 44, 46, 24, 22); A('#ffb050', 0.35, 46, 56, 20, 12);
    R(TIMBER, 50, 60, 12, 3); R(sh(TIMBER, 0.8), 50, 60, 12, 1); R('#f1ece0', 52, 59, 8, 1); R(TIMBER, 51, 63, 1, 5); R(TIMBER, 60, 63, 1, 5);
    R(sh(CANVAS, 0.7), 40, 44, 4, 24); R(sh(CANVAS, -0.9), 68, 44, 4, 24);
    hip('#cfc4a8', 6, 18, 100, 22, 0.42);
    for (let x = 8; x < 104; x += 6) { R('#8a2a2a', x, 39, 4, 3); R(sh('#8a2a2a', 0.8), x, 39, 4, 1); }
    R(DARKWOOD, 55, 2, 2, 17); R(GOLDC, 57, 2, 11, 7); R(sh(GOLDC, -0.9), 57, 8, 11, 1); R('#22202e', 60, 4, 4, 3);
  });

  // A gun battery: an earth bank topped with wicker baskets of earth, and a cannon in the gap.
  T('c21_battery', 112, 48, p => {
    const { R, E, A, cast, grain, block, wheel } = p; const EARTH = '#8a6a48', WICK = '#a8895a';
    cast(8, 45, 96, 4);
    for (let j = 0; j < 22; j++) { const inset = Math.round((22 - j) * 0.5); R(j < 6 ? sh(EARTH, 0.6) : j > 16 ? sh(EARTH, -0.7) : EARTH, 4 + inset, 22 + j, 104 - inset * 2, 1); }
    grain(EARTH, 14, 26, 84, 16, 0.2, 7);
    for (let x = 10; x < 96; x += 14) if (x < 36 || x > 70) {
      block(WICK, x, 10, 11, 13);
      for (let j = 12; j < 22; j += 3) R(sh(WICK, -0.9), x + 1, j, 9, 1);
      for (let i = x + 2; i < x + 10; i += 3) R(sh(WICK, 0.6), i, 11, 1, 11);
      E('#6a5238', x + 5.5, 10, 5, 1.6);
    }
    R(DARKWOOD, 40, 21, 16, 3);
    R(IRON, 44, 14, 28, 6); R('#6a6a78', 44, 14, 28, 1); R(sh(IRON, -1), 44, 19, 28, 1); R('#0e0c14', 70, 13, 3, 8); R(IRON, 42, 15, 3, 4);
    wheel(52, 25, 7);
    A('#1a0c2a', 0.3, 40, 31, 36, 3);
  });

  // The supply wagon, loaded with crates.
  T('c21_wagon', 64, 40, p => {
    const { R, cast, planks, wheel } = p;
    cast(6, 37, 52, 3);
    planks('#9a6a3a', 12, 6, 14, 10, false); planks('#8a5a32', 28, 3, 16, 13, false); R('#3a2418', 33, 8, 5, 3);
    planks(TIMBER, 8, 16, 44, 12, false);
    R(DARKWOOD, 52, 22, 10, 2); R(sh(DARKWOOD, 0.8), 52, 22, 10, 1);
    wheel(18, 30, 7); wheel(42, 30, 7);
  });

  // A pile of round shot.
  T('c21_balls', 32, 24, p => {
    const { E } = p;
    E('#1a0c2a', 17, 21, 13, 2.5, 0.25);
    for (const [x, y] of [[8, 17], [16, 17], [24, 17], [12, 11], [20, 11], [16, 5]]) { E(IRON, x, y, 4, 4); E(sh(IRON, -1), x + 1, y + 1.5, 2.5, 2); E('#8a8a98', x - 1.5, y - 1.5, 1.4, 1.4); }
  });

  // A British or French steam warship: sails, a funnel and smoke.
  T('c21_warship', 144, 96, p => {
    const { R, stack, smoke } = p;
    mast(p, 40, 12, 66); mast(p, 104, 16, 62);
    squareSail(p, SAIL, 41, 18, 30, 18); squareSail(p, SAIL, 41, 40, 34, 18);
    squareSail(p, SAIL, 105, 22, 28, 18); squareSail(p, SAIL, 105, 44, 32, 16);
    stack('#22202e', 70, 34, 7, 38); R('#c8262c', 69, 39, 9, 3); smoke(77, 28, 5);
    hull(p, '#2a2a36', 8, 138, 86, 16, { stern: 8, bow: 8, stripe: '#f1ece0', guns: true });
    paddle(p, 73, 77);
    flag(p, 104, 6, ['#2f5fa8', '#f4f1e8', '#c8262c']);
  });
}

// ---------------------------------------------------------------- the village

function paintVillage(scene) {
  const T = (key, w, h, fn, o) => tex(scene, key, w, h, fn, o);

  // A peasant's log cottage with carved shutters and a steep plank roof.
  T('c21_izba', 80, 64, p => {
    const { R, A, cast, logs, win, door, hip, smoke } = p;
    cast(8, 60, 66, 4);
    R('#5a3622', 54, 2, 5, 10); R('#7a6a6a', 53, 1, 7, 2); R(sh('#5a3622', 0.8), 54, 3, 1, 9); smoke(60, 0, 3, '#b0b0b8');
    logs('#8a5c34', 10, 32, 60, 28);
    A('#1a0c2a', 0.35, 10, 32, 60, 4);
    win(18, 40, 10, 10, '#e8e0cc', '#2a3450', true); win(52, 40, 10, 10, '#e8e0cc');
    for (const x of [15, 28, 49, 62]) { R('#3f7a8a', x, 40, 3, 10); R(sh('#3f7a8a', 0.9), x, 40, 1, 10); R('#f1ece0', x + 1, 44, 1, 2); }
    door(34, 42, 12, 18, DARKWOOD);
    R(sh(STONE, -0.4), 32, 60, 16, 2);
    hip('#6a4a34', 4, 8, 72, 26, 0.16);
    for (let x = 6; x < 74; x += 4) R('#e8e0cc', x, 34, 2, 2);
  });

  // The landlord's manor: yellow plaster, white columns and a green roof.
  T('c21_manor', 144, 88, p => {
    const { R, cast, wall, win, door, hip, column, steps } = p; const Y = '#e8c86a';
    cast(14, 84, 120, 5);
    for (const x of [24, 112]) { R(BRICK, x, 8, 8, 12); R(sh(BRICK, 0.8), x, 8, 1, 12); R(sh(BRICK, -1), x - 1, 7, 10, 2); }
    wall(Y, 12, 36, 120, 46, 4);
    for (const x of [20, 36, 98, 114]) { win(x, 46, 10, 14, '#f4f1e8', '#34405e', x === 36); win(x, 66, 10, 10); }
    R(sh(Y, -0.9), 12, 62, 120, 1);
    hip('#3f6a4a', 6, 18, 132, 20, 0.6);
    // the portico: four white columns under a pediment
    R(sh(Y, -0.6), 52, 36, 40, 46);
    for (const x of [54, 64, 76, 86]) column(x, 38, 44, 4);
    door(66, 60, 12, 22, DARKWOOD);
    for (let j = 0; j < 12; j++) { const hw = 24 - j * 2; R(j === 11 || j === 0 ? '#ffffff' : '#f1ece0', 72 - hw, 36 - j, hw * 2, 1); R(sh('#f1ece0', -0.8), 72 + hw - 2, 36 - j, 2, 1); }
    R(sh('#f1ece0', -1), 48, 37, 48, 1);
    steps(STONE, 60, 82, 24, 2);
  });

  // The zemstvo house: a plain wooden hall with a porch and a signboard.
  T('c21_zemstvo', 96, 64, p => {
    const { R, A, cast, planks, win, door, hip, pillar } = p;
    cast(8, 60, 82, 4);
    planks('#b08a5a', 8, 30, 80, 30, true);
    A('#1a0c2a', 0.3, 8, 30, 80, 4);
    win(14, 38, 12, 12); win(70, 38, 12, 12, '#f1ece0', '#34405e', true);
    door(42, 40, 12, 20, '#3f5a6a');
    hip('#7a3a2e', 2, 10, 92, 22, 0.5);
    hip('#7a3a2e', 32, 31, 32, 6, 0.8); for (const x of [34, 59]) pillar(DARKWOOD, x, 37, 23, 3);
    R('#f1ece0', 36, 20, 24, 8); R(sh('#f1ece0', -1), 36, 27, 24, 1); R(DARKWOOD, 35, 19, 26, 1);
    for (let x = 39; x < 58; x += 3) R('#22202e', x, 22, 2, 1);
    for (let x = 40; x < 56; x += 4) R('#22202e', x, 24, 3, 1);
  });

  // The cart that carries the redemption payments away, loaded with sacks.
  T('c21_cart', 64, 36, p => {
    const { R, E, cast, planks, wheel } = p;
    cast(6, 33, 52, 3);
    for (const [x, y, c] of [[16, 9, '#d8c08a'], [27, 7, '#c9b07a'], [38, 9, '#d8c08a']]) { E(c, x, y + 3, 6, 5); E(sh(c, 0.8), x - 2, y + 1, 2, 2); E(sh(c, -0.9), x + 2, y + 5, 3, 2); R(sh(c, -1), x - 2, y - 3, 4, 2); }
    planks(TIMBER, 8, 14, 44, 10, false);
    R(DARKWOOD, 52, 19, 10, 2); R(sh(DARKWOOD, 0.8), 52, 19, 10, 1);
    wheel(18, 26, 7); wheel(42, 26, 7);
  });

  // A haystack.
  T('c21_hay', 32, 32, p => {
    const { R, E } = p; const C = '#d8b85a';
    E('#1a0c2a', 18, 29, 13, 2.5, 0.25);
    for (let j = 0; j < 24; j++) {
      const hw = Math.round(Math.sqrt(1 - Math.pow((23 - j) / 24, 2)) * 12);
      for (let x = 16 - hw; x < 16 + hw; x++) {
        const u = (x - 16 + hw) / (2 * hw);
        let c = u < 0.4 ? sh(C, 0.6) : u > 0.72 ? sh(C, -0.9) : C;
        if (hash(x, j, 3) < 0.2) c = sh(c, -0.6);
        R(c, x, 5 + j, 1, 1);
      }
    }
    R(DARKWOOD, 15, 1, 2, 5);
  });

  // The village well.
  T('c21_well', 32, 36, p => {
    const { R, E, block, hip } = p;
    E('#1a0c2a', 18, 33, 12, 2.5, 0.25);
    block(STONE, 7, 22, 18, 10); for (let x = 11; x < 24; x += 5) R(sh(STONE, -0.8), x, 23, 1, 8); R(sh(STONE, -0.8), 8, 27, 16, 1); R('#1a2a3a', 9, 22, 14, 2);
    R(DARKWOOD, 8, 8, 2, 14); R(DARKWOOD, 22, 8, 2, 14); R(sh(DARKWOOD, 0.8), 8, 8, 1, 14);
    hip('#7a4a2e', 4, 2, 24, 7, 0.4);
    R('#8a7a5a', 16, 9, 1, 8); R(TIMBER, 14, 17, 5, 4); R(sh(TIMBER, 0.8), 14, 17, 1, 4);
  });

  // A birch tree: white bark with dark marks, a crown in three tones.
  T('c21_birch', 24, 48, p => {
    const { R, E } = p; const G = '#7aa84a';
    E('#1a0c2a', 14, 45, 9, 2.5, 0.25);
    R('#eee8dc', 11, 20, 3, 25); R(sh('#eee8dc', -0.9), 13, 20, 1, 25);
    for (const y of [24, 30, 35, 41]) R('#2a2a2a', 11 + (y % 2), y, 2, 1);
    for (const [x, y, r, k] of [[12, 16, 9, -0.9], [8, 12, 7, 0], [16, 11, 7, -0.4], [11, 8, 7, 0.5], [9, 6, 4, 1.1]]) E(sh(G, k), x, y, r, r * 0.8);
    for (let i = 0; i < 16; i++) R(sh(G, hash(i, 3) > 0.5 ? 1.4 : -1.2), 4 + Math.floor(hash(i, 1) * 16), 4 + Math.floor(hash(i, 2) * 16), 1, 1);
  });

  // A strip of plowed field with green shoots. Lies flat: you walk over it.
  T('c21_field', 64, 32, p => {
    const { R, A } = p; const C = '#7a5a3a';
    A(C, 0.85, 1, 1, 62, 30);
    for (let y = 3; y < 30; y += 4) {
      A(sh(C, 0.8), 0.7, 1, y, 62, 1); A(sh(C, -1), 0.8, 1, y + 2, 62, 1);
      for (let x = 3 + (y % 8); x < 62; x += 6) { R('#8ac85a', x, y - 2, 1, 2); R('#5a9a3a', x + 1, y - 1, 1, 1); }
    }
  }, { noLine: true });
}

// ---------------------------------------------------------------- St. Petersburg

function paintPetersburg(scene) {
  const T = (key, w, h, fn, o) => tex(scene, key, w, h, fn, o);

  // A big brick factory: saw-tooth roof with skylights, two smoking chimneys.
  T('c21_factory', 176, 112, p => {
    const { R, A, cast, bricks, win, stack, smoke } = p;
    cast(16, 108, 150, 6);
    stack(BRICK, 30, 4, 8, 50); stack(BRICK, 132, 14, 8, 40); smoke(39, 2, 5); smoke(141, 12, 4);
    for (let i = 0; i < 5; i++) {
      const x = 12 + i * 30;
      for (let j = 0; j < 14; j++) R(j < 2 ? sh(GREYTILE, 0.8) : j > 10 ? sh(GREYTILE, -0.6) : GREYTILE, x + 4, 38 + j, Math.round((j + 1) * 1.85), 1);
      R('#9fd0e8', x, 38, 4, 14); R('#e8f8ff', x, 38, 1, 14); R(sh(GREYTILE, -1.2), x, 37, 5, 1);
    }
    bricks(BRICK, 12, 52, 152, 54);
    A('#1a0c2a', 0.3, 12, 52, 152, 4);
    for (let x = 22; x < 156; x += 18) if (x < 70 || x > 100) {
      win(x, 62, 10, 14, '#d8d0c0', '#2a3450', (x / 18 | 0) % 2 === 0);
      win(x, 84, 10, 12, '#d8d0c0', '#2a3450', (x / 18 | 0) % 3 === 0);
    }
    // the big gate, with a signboard over it
    R(sh(BRICK, -1.2), 76, 74, 24, 2); R('#1c1020', 78, 76, 20, 30); A('#ff8a2a', 0.35, 80, 92, 16, 14);
    R('#22202e', 72, 62, 32, 8); R(sh('#22202e', 1.5), 72, 62, 32, 1); for (let x = 75; x < 101; x += 4) R(GOLDC, x, 65, 2, 2);
    A('#1a0c2a', 0.25, 158, 52, 6, 54);
  });

  // Workers' housing: a tall, crowded grey block.
  T('c21_tenement', 96, 96, p => {
    const { R, cast, wall, win, door, hip } = p; const C = '#b0a08a';
    cast(10, 92, 80, 5);
    R(BRICK, 20, 2, 6, 9); R(sh(BRICK, 0.8), 20, 2, 1, 9); R(BRICK, 66, 2, 6, 9); R(sh(BRICK, 0.8), 66, 2, 1, 9);
    wall(C, 10, 22, 76, 70, 3);
    for (let r = 0; r < 4; r++) for (let x = 16; x < 80; x += 13) if (!(r === 3 && x === 42)) win(x, 28 + r * 16, 8, 10, '#e0d8c8', '#2a3450', hash(x, r, 2) > 0.6);
    for (let r = 0; r < 3; r++) R(sh(C, -0.8), 10, 40 + r * 16, 76, 1);
    door(40, 74, 12, 18, '#4a3a2e');
    R('#8a7a5a', 16, 55, 62, 1); for (const [x, c] of [[24, '#f1ece0'], [33, '#8aa8c8'], [50, '#f1ece0'], [62, '#c88a8a']]) R(c, x, 56, 5, 5);   // a washing line
    hip(GREYTILE, 6, 8, 84, 15, 0.75);
  });

  // The hall where the Duma meets: columns, a pediment and a low green dome.
  T('c21_duma', 176, 104, p => {
    const { R, cast, wall, win, door, hip, column, steps } = p; const Y = '#e6cf8a', G = '#6a8a7a';
    cast(16, 100, 150, 6);
    R(DARKWOOD, 87, 0, 2, 13); R(GOLDC, 89, 1, 9, 6); R(sh(GOLDC, -0.9), 89, 6, 9, 1);
    for (let j = 0; j < 18; j++) {
      const hw = Math.round(Math.sqrt(1 - Math.pow((17 - j) / 18, 2)) * 26), d = Math.round(hw * 0.5);
      R(G, 88 - hw, 12 + j, hw * 2, 1); R(sh(G, 0.9), 88 - hw, 12 + j, Math.round(hw * 0.6), 1); R(sh(G, -0.9), 88 + d, 12 + j, hw - d, 1);
    }
    wall(Y, 12, 44, 152, 54, 4);
    for (let x = 18; x < 158; x += 14) if (x < 54 || x > 112) { win(x, 54, 8, 14, '#f4f1e8', '#34405e', x % 28 === 18); win(x, 76, 8, 12); }
    R(sh(Y, -0.9), 12, 72, 152, 1);
    hip('#5a7a6a', 6, 30, 164, 16, 0.8);
    R(sh(Y, -0.6), 60, 44, 56, 54);
    for (const x of [62, 72, 82, 92, 102, 110]) column(x, 46, 52, 4);
    for (let j = 0; j < 10; j++) { const hw = 32 - j * 3; R(j === 9 || j === 0 ? '#ffffff' : '#f1ece0', 88 - hw, 44 - j, hw * 2, 1); R(sh('#f1ece0', -0.8), 88 + hw - 2, 44 - j, 2, 1); }
    R(sh('#f1ece0', -1), 56, 45, 64, 1);
    door(82, 74, 12, 24, '#4a2a1e');
    steps(STONE, 70, 98, 36, 2);
  });

  // The railway station: arched windows, a clock tower, an iron canopy.
  T('c21_station', 144, 88, p => {
    const { R, E, A, cast, wall, door, hip } = p; const C = '#c9b89a';
    cast(14, 84, 120, 5);
    wall(sh(C, 0.2), 58, 8, 28, 34, 2);
    E(GOLDC, 72, 22, 8, 8); E('#f4f1e8', 72, 22, 6, 6); R('#22202e', 72, 17, 1, 6); R('#22202e', 72, 22, 4, 1);
    hip('#6a4a3a', 54, 0, 36, 9, 0.3);
    wall(C, 12, 40, 120, 42, 4);
    for (const x of [20, 38, 96, 114]) {
      R('#e0d8c8', x - 1, 50, 12, 23); R('#2a3450', x, 52, 10, 20); E('#2a3450', x + 5, 52, 5, 4);
      R('#e0d8c8', x + 4, 49, 1, 23); A('#ffd58a', 0.5, x + 1, 56, 3, 14);
    }
    door(62, 58, 20, 24, DARKWOOD, true);
    hip('#6a4a3a', 6, 26, 132, 16, 0.75);
    R(IRON, 12, 46, 120, 2); R('#6a6a78', 12, 46, 120, 1); for (let x = 14; x < 132; x += 6) R(IRON, x, 48, 1, 2);
  });

  // A steam locomotive and its tender.
  T('c21_loco', 112, 48, p => {
    const { R, E, cast, block, stack, smoke } = p; const B = '#2a2a36', RD = '#a8242a';
    cast(6, 45, 100, 3);
    block(B, 4, 18, 28, 20); E('#12101a', 18, 18, 12, 4); for (let i = 0; i < 8; i++) R('#3a3a46', 8 + i * 3, 15 + (i % 2), 2, 2);
    block(RD, 34, 10, 20, 28); R('#9fd0e8', 38, 14, 10, 8); R('#e8f8ff', 38, 14, 2, 8); R(sh(RD, -1.2), 32, 8, 24, 3); R(sh(RD, 0.6), 32, 8, 24, 1);
    for (let j = 0; j < 18; j++) R(j < 4 ? sh(B, 1.6) : j > 13 ? sh(B, -1) : B, 54, 20 + j, 44, 1);
    for (const x of [62, 74, 86]) R(GOLDC, x, 20, 2, 18);
    stack(B, 88, 6, 6, 14); R(sh(B, 1.2), 86, 5, 10, 2); smoke(93, 2, 4);
    E(GOLDC, 72, 18, 4, 3); R(B, 98, 22, 6, 14); R('#ffd58a', 102, 24, 3, 4);
    for (let j = 0; j < 7; j++) R(IRON, 98 + j, 38 + j, 9 - j, 1);
    for (const [x, r] of [[14, 5], [26, 5], [44, 7], [62, 7], [78, 7], [94, 5]]) { E('#12101a', x, 45 - r, r, r); E(RD, x, 45 - r, r - 2, r - 2); E('#12101a', x, 45 - r, 1.5, 1.5); }
    R('#8a94a0', 44, 38, 36, 2); R('#dfe6ee', 44, 38, 36, 1);
  });

  // A length of railway track. Lies flat: you walk over it.
  T('c21_tracks', 320, 14, p => {
    const { R, A } = p;
    A('#5a5048', 0.7, 0, 1, 320, 12);
    for (let x = 2; x < 320; x += 8) { R('#5a3a22', x, 1, 4, 12); R(sh('#5a3a22', 0.7), x, 1, 1, 12); R(sh('#5a3a22', -1), x + 3, 1, 1, 12); }
    for (const y of [3, 9]) { R('#8a94a0', 0, y, 320, 2); R('#dfe6ee', 0, y, 320, 1); A('#1a0c2a', 0.35, 0, y + 2, 320, 1); }
  }, { noLine: true });

  // A heap of coal with a shovel stuck in it.
  T('c21_coalpile', 48, 28, p => {
    const { R, E } = p;
    E('#1a0c2a', 26, 25, 20, 3, 0.25);
    for (let j = 0; j < 18; j++) {
      const hw = 4 + j;
      for (let x = 24 - hw; x < 24 + hw; x++) { const r = hash(x, j, 5), lit = x < 24 - hw * 0.3; R(r < 0.2 ? '#4a4a5a' : r > 0.85 ? '#0e0c14' : lit ? '#2c2a38' : '#1c1a26', x, 6 + j, 1, 1); }
    }
    R(TIMBER, 36, 6, 1, 14); R('#8a94a0', 34, 18, 5, 5); R('#dfe6ee', 34, 18, 1, 5);
  });

  // A gas street lamp.
  T('c21_lamp', 16, 44, p => {
    const { R, E, A } = p;
    E('#1a0c2a', 9, 42, 5, 1.5, 0.25);
    A('#ffd58a', 0.22, 1, 1, 14, 14);
    R(IRON, 7, 12, 2, 30); R('#6a6a78', 7, 12, 1, 30); R(IRON, 5, 40, 6, 2); R(IRON, 6, 20, 4, 1);
    R(IRON, 4, 4, 8, 8); R('#ffd58a', 5, 5, 6, 6); R('#fff6d0', 6, 6, 2, 3); R(IRON, 6, 2, 4, 2); R('#6a6a78', 4, 4, 8, 1);
  });

  // Two barrels.
  T('c21_barrels', 32, 24, p => {
    const { R, E, block } = p; const C = '#8a5a32';
    E('#1a0c2a', 18, 22, 13, 2, 0.25);
    for (const x of [3, 17]) {
      block(C, x, 4, 12, 16); R('#8a94a0', x, 7, 12, 1); R('#8a94a0', x, 16, 12, 1);
      for (let i = x + 3; i < x + 11; i += 3) R(sh(C, -0.8), i, 5, 1, 14);
      R(sh(C, 0.9), x + 1, 5, 1, 14);
    }
  });
}

// ---------------------------------------------------------------- Edo Bay

function paintEdo(scene) {
  const T = (key, w, h, fn, o) => tex(scene, key, w, h, fn, o);

  // One of Perry's ships: a black hull, furled sails, a tall funnel and a paddle wheel.
  T('c21_blackship', 160, 96, p => {
    const { R, stack, smoke } = p;
    mast(p, 34, 10, 68); mast(p, 84, 4, 74); mast(p, 126, 14, 64);
    for (const [x, y, w] of [[35, 20, 30], [35, 40, 34], [85, 14, 32], [85, 36, 38], [127, 24, 28], [127, 44, 30]]) furled(p, x, y, w);
    for (const [a, b] of [[35, 85], [85, 127]]) for (let i = 1; i < 12; i++) R('#3a2a22', Math.round(a + (b - a) * i / 12), 16 + Math.round(Math.sin(i / 12 * Math.PI) * 8), 2, 1);
    stack('#12101a', 58, 30, 8, 44); R('#8a2a2a', 57, 35, 10, 3); smoke(67, 24, 6, '#6a6a76');
    hull(p, '#16141e', 8, 152, 86, 16, { stern: 8, bow: 9, stripe: '#f1ece0', guns: true });
    paddle(p, 80, 77);
    flag(p, 126, 4, ['#c8262c', '#f4f1e8', '#c8262c']); R('#2f5fa8', 127, 4, 3, 3);
  });

  // A town house: dark timber, paper screens, a shop curtain and a grey tiled roof.
  T('c21_townhouse', 96, 64, p => {
    const { R, cast, wall, roof, lattice, pillar } = p; const NOREN = '#2f4a7a';
    cast(10, 60, 80, 4);
    wall('#e8dcc0', 12, 30, 72, 30, 3);
    lattice(18, 36, 20, 18, DARKWOOD, '#f4efe2'); lattice(60, 36, 18, 18, DARKWOOD, '#f4efe2');
    R('#1c1020', 42, 36, 14, 24); R(NOREN, 42, 36, 14, 9); R(sh(NOREN, 0.9), 42, 36, 14, 1); R(sh(NOREN, -0.9), 42, 44, 14, 1);
    R('#f1ece0', 45, 39, 2, 3); R('#f1ece0', 51, 39, 2, 3); R('#1c1020', 48, 40, 1, 5);
    for (const x of [12, 82]) pillar(DARKWOOD, x, 30, 30, 3);
    R(DARKWOOD, 10, 58, 76, 3); R(sh(DARKWOOD, 0.8), 10, 58, 76, 1);
    roof(GREYTILE, 4, 10, 88, 21, { lift: 2, top: 0.5, ridge: '#3a3e4a' });
  });

  // The terakoya: an open-fronted schoolroom with low desks and pupils.
  T('c21_school', 112, 72, p => {
    const { R, A, cast, wall, roof, pillar } = p;
    cast(12, 68, 92, 5);
    R(DARKWOOD, 12, 62, 88, 4); R(sh(DARKWOOD, 0.8), 12, 62, 88, 1);
    wall('#e8dcc0', 14, 34, 84, 28, 3);
    R('#2a1c22', 28, 40, 58, 22); A('#ffd58a', 0.22, 28, 40, 58, 22);
    for (const x of [36, 68]) { R('#1a1018', x, 45, 5, 4); R('#eab58a', x + 1, 48, 3, 3); R('#3f6a8a', x - 1, 51, 7, 4); }
    for (const x of [32, 48, 64]) { R(TIMBER, x, 55, 11, 3); R(sh(TIMBER, 0.8), x, 55, 11, 1); R('#f4efe2', x + 2, 54, 6, 1); }
    for (const x of [14, 25, 86, 95]) pillar(DARKWOOD, x, 34, 28, 3);
    R(TIMBER, 17, 39, 6, 17); R('#f4efe2', 18, 40, 4, 15); for (let y = 42; y < 53; y += 3) R('#22202e', 19, y, 2, 2);
    roof(GREYTILE, 6, 12, 100, 23, { lift: 3, top: 0.5, ridge: '#3a3e4a' });
  });

  // The shogunate's office: white walls on a stone base, a heavy gate, two roofs.
  T('c21_office', 144, 88, p => {
    const { R, cast, wall, roof, door, steps, lamp } = p;
    cast(14, 84, 120, 5);
    wall('#f1ece0', 54, 16, 36, 12, 2);
    roof(GREYTILE, 44, 5, 56, 13, { lift: 3, top: 0.45, ridge: '#3a3e4a', orn: GOLDC });
    stoneWall(p, '#8a8478', 12, 66, 120, 16);
    wall('#f1ece0', 16, 42, 112, 25, 3);
    for (let x = 22; x < 122; x += 16) if (x < 50 || x > 84) { R(DARKWOOD, x, 48, 10, 12); for (let i = x + 1; i < x + 9; i += 2) R('#f4efe2', i, 49, 1, 10); }
    R(DARKWOOD, 56, 44, 32, 38); R(sh(DARKWOOD, 0.8), 56, 44, 32, 2); R(sh(DARKWOOD, -1), 86, 46, 2, 36);
    door(60, 50, 24, 32, '#4a2a1e');
    for (let j = 54; j < 80; j += 8) for (const x of [63, 69, 75, 81]) R(IRON, x, j, 1, 1);
    roof(GREYTILE, 6, 24, 132, 20, { lift: 3, top: 0.6, ridge: '#3a3e4a' });
    lamp(51, 60, '#f1ece0'); lamp(93, 60, '#f1ece0');
    steps('#b8b0a0', 60, 82, 24, 2);
  });

  // A harbor boat with an oar and a small flag.
  T('c21_boat', 64, 28, p => {
    const { R, A } = p; const C = '#7a4a2a';
    for (let x = 4; x < 60; x++) {
      const u = (x - 4) / 56, top = 14 - (u < 0.15 ? Math.round((0.15 - u) * 30) : u > 0.85 ? Math.round((u - 0.85) * 34) : 0);
      R(C, x, top, 1, 22 - top); R(sh(C, 0.9), x, top, 1, 1); R(sh(C, -1), x, 20, 1, 2);
    }
    R(sh(C, -0.7), 8, 17, 48, 1);
    R(TIMBER, 20, 15, 2, 4); R(TIMBER, 38, 15, 2, 4);
    for (let i = 0; i < 14; i++) R('#c9a26a', 10 + i, 8 + Math.round(i * 0.8), 2, 1);
    R(DARKWOOD, 46, 3, 1, 12); R('#f1ece0', 47, 3, 7, 5); R('#c8262c', 49, 4, 3, 3);
    A('#ffffff', 0.5, 6, 22, 52, 1); A('#0a1a2a', 0.25, 8, 24, 48, 3);
  });
}

// ---------------------------------------------------------------- Tokyo

function paintTokyo(scene) {
  const T = (key, w, h, fn, o) => tex(scene, key, w, h, fn, o);

  // The hall of the Diet: a long Western-style building with a central tower.
  T('c21_diet', 208, 112, p => {
    const { R, E, cast, wall, win, door, hip, column, steps } = p; const C = '#e0d6c0', RF = '#4a5a6a';
    cast(18, 108, 180, 6);
    wall(C, 14, 50, 180, 56, 4);
    for (let x = 22; x < 186; x += 14) if (x < 74 || x > 126) { win(x, 58, 8, 14, '#f4f1e8', '#34405e', (x / 14 | 0) % 3 === 0); win(x, 82, 8, 14); }
    R(sh(C, -0.9), 14, 77, 180, 2);
    hip(RF, 8, 36, 192, 16, 0.85);
    // the central block and its tower
    R(DARKWOOD, 120, 0, 1, 12); R('#f4f1e8', 121, 0, 10, 7); E('#c8262c', 126, 3.5, 2, 2);
    wall(sh(C, 0.2), 96, 8, 16, 16, 2); win(100, 12, 8, 8, '#f4f1e8', '#34405e', true);
    hip(RF, 92, 2, 24, 7, 0.3);
    wall(sh(C, 0.2), 82, 32, 44, 74, 3);
    hip(RF, 78, 20, 52, 14, 0.5);
    win(90, 40, 8, 14); win(110, 40, 8, 14, '#f4f1e8', '#34405e', true);
    R(sh(C, -0.9), 82, 58, 44, 2);
    for (const x of [86, 95, 109, 118]) column(x, 62, 44, 4);
    door(98, 80, 12, 26, '#4a2a1e'); E('#f4f1e8', 104, 80, 6, 3);
    steps(STONE, 88, 106, 32, 2);
  });

  // The Ministry of Industry: red brick with stone trim and arched windows.
  T('c21_ministry', 144, 96, p => {
    const { R, E, A, cast, bricks, door, hip, steps } = p; const TRIM = '#e0d6c0';
    cast(14, 92, 120, 5);
    for (const x of [26, 110]) { R(BRICK, x, 10, 8, 12); R(sh(BRICK, 0.8), x, 10, 1, 12); R(TRIM, x - 1, 9, 10, 2); }
    bricks(BRICK, 12, 34, 120, 56);
    R(TRIM, 12, 60, 120, 2); R(TRIM, 12, 34, 120, 3); R(sh(TRIM, -0.9), 12, 37, 120, 1); R(sh(TRIM, -0.9), 12, 62, 120, 1);
    for (let x = 20; x < 124; x += 16) if (x < 56 || x > 80) for (const y of [44, 70]) {
      R(TRIM, x - 1, y - 1, 10, 15); E(TRIM, x + 4, y - 1, 5, 4);
      R('#2a3450', x, y, 8, 13); E('#2a3450', x + 4, y, 4, 3); R(TRIM, x + 4, y - 2, 1, 15); A('#ffffff', 0.3, x + 1, y + 1, 2, 4);
    }
    E(TRIM, 72, 64, 13, 6); R(TRIM, 59, 64, 26, 26); door(64, 68, 16, 22, '#3a2a22');
    hip('#3a4a5a', 6, 20, 132, 16, 0.8);
    steps(STONE, 62, 90, 20, 2);
  });

  // A silk mill: timber above, plaster below, hanks of raw silk drying, a chimney.
  T('c21_mill', 144, 88, p => {
    const { R, cast, wall, planks, win, door, hip, stack, smoke } = p; const SILK = '#f8f4e4';
    cast(14, 84, 120, 5);
    stack(BRICK, 112, 4, 8, 44); smoke(121, 2, 4);
    planks('#8a6a4a', 12, 40, 120, 20, true); wall('#e8dcc0', 12, 60, 120, 22, 2);
    for (let x = 18; x < 126; x += 12) win(x, 45, 8, 10, '#f1ece0', '#34405e', (x / 12 | 0) % 2 === 0);
    door(62, 62, 18, 20, DARKWOOD, true);
    for (const x0 of [16, 88]) {
      R(DARKWOOD, x0, 64, 40, 1);
      for (let x = x0 + 2; x < x0 + 38; x += 5) { R(SILK, x, 65, 3, 9); R(sh(SILK, -0.8), x + 2, 65, 1, 9); R('#ffffff', x, 65, 1, 9); }
    }
    hip(GREYTILE, 6, 24, 132, 18, 0.8);
    for (const x of [30, 60, 90]) { R(sh(GREYTILE, -0.8), x, 19, 10, 6); R('#9fd0e8', x + 1, 20, 8, 3); R('#e8f8ff', x + 1, 20, 2, 3); }
  });

  // A cargo steamer at the pier, flying a white flag with a red disc.
  T('c21_steamer', 160, 96, p => {
    const { R, E, block, stack, smoke } = p;
    mast(p, 30, 22, 54); mast(p, 132, 26, 50);
    for (let i = 0; i < 12; i++) { R('#3a2a22', 32 + i * 3, 24 + i * 3, 2, 1); R('#3a2a22', 130 - i * 3, 28 + i * 3, 2, 1); }
    stack('#12101a', 76, 26, 10, 34); R('#c8262c', 75, 32, 12, 4); smoke(87, 20, 6, '#6a6a76');
    block('#f1ece0', 54, 58, 56, 14); for (let x = 58; x < 106; x += 8) { R('#2a3450', x, 62, 4, 4); R('#9fd0e8', x, 62, 1, 1); }
    R('#e0d6c0', 50, 56, 64, 2); R(sh('#e0d6c0', -1), 50, 57, 64, 1);
    hull(p, '#1e1c28', 8, 152, 88, 16, { stern: 6, bow: 8, stripe: '#a8242a' });
    for (let x = 20; x < 144; x += 10) E('#0e0c14', x, 80, 1.5, 1.5);
    R(DARKWOOD, 132, 14, 1, 14); R('#f4f1e8', 133, 14, 10, 7); E('#c8262c', 138, 17.5, 2, 2);
  });

  // Bales of raw silk waiting for the steamer.
  T('c21_silkbales', 48, 30, p => {
    const { R, E, block, grain } = p; const SILK = '#f4efe0';
    E('#1a0c2a', 28, 27, 20, 3, 0.22);
    for (const [x, y] of [[2, 14], [24, 14], [13, 2]]) {
      block(SILK, x, y, 22, 13); grain(SILK, x + 1, y + 1, 20, 11, 0.16, x);
      R('#c8262c', x + 6, y, 2, 13); R('#c8262c', x + 14, y, 2, 13); R(sh('#c8262c', -0.8), x + 7, y, 1, 13);
    }
  });
}

// ---------------------------------------------------------------- small things

function paintSmall(scene) {
  const S = (key, w, h, fn, o) => tex(scene, key, w, h, fn, o);
  // the gold arrow that shows where to go
  S('c21_goal', 13, 11, ({ R }) => {
    R('#ffd75e', 0, 4, 7, 3);
    for (let c = 6; c <= 12; c++) { const h = 12 - c; R('#ffd75e', c, 5 - h, 1, 2 * h + 1); }
    R('#fff2b0', 1, 5, 9, 1);
  });
  // the gold ring on the ground at a drop spot
  S('c21_ring', 30, 14, ({ c }) => {
    c.strokeStyle = '#8a5a10'; c.lineWidth = 3; c.beginPath(); c.ellipse(15, 7, 12.5, 5, 0, 0, Math.PI * 2); c.stroke();
    c.strokeStyle = '#ffd75e'; c.lineWidth = 1.6; c.beginPath(); c.ellipse(15, 7, 12.5, 5, 0, 0, Math.PI * 2); c.stroke();
    c.strokeStyle = '#fff2b0'; c.lineWidth = 1; c.beginPath(); c.ellipse(15, 7, 12.5, 5, 0, Math.PI * 1.05, Math.PI * 1.6); c.stroke();
  }, { noLine: true });
  // things you carry
  S('c21_sack', 14, 14, ({ R, E }) => { const C = '#d8c08a'; E(C, 7, 8.5, 6, 5); E(sh(C, 0.9), 5, 6.5, 2.4, 2); E(sh(C, -0.9), 9, 11, 3, 2); R(sh(C, -1), 5, 1, 4, 3); R('#8a5a32', 5, 3, 4, 1); });
  S('c21_coal', 14, 12, ({ R }) => {
    const C = '#8a5a32';
    R(C, 1, 5, 12, 6); R(sh(C, 0.9), 1, 5, 1, 6); R(sh(C, -1), 12, 5, 1, 6); R(sh(C, -1.2), 1, 10, 12, 1); R('#8a94a0', 1, 7, 12, 1);
    for (const [x, y] of [[2, 2], [5, 1], [8, 2], [10, 3], [4, 3], [7, 3]]) { R('#1c1a26', x, y, 3, 3); R('#4a4a5a', x, y, 1, 1); }
  });
  S('c21_silk', 14, 12, ({ R }) => { const C = '#f4efe0'; R(C, 0, 1, 14, 10); R('#ffffff', 0, 1, 14, 1); R(sh(C, -0.9), 13, 2, 1, 9); R(sh(C, -1.2), 0, 10, 14, 1); R('#c8262c', 3, 1, 2, 10); R('#c8262c', 9, 1, 2, 10); });
  // boss bullets: a lump of coal, a gear and a spark
  S('c21_coalshot', 9, 9, ({ E }) => { E('#1c1a26', 4.5, 4.5, 4, 4); E('#4a4a5a', 3.2, 3.2, 1.5, 1.5); });
  S('c21_gear', 11, 11, ({ R, E }) => {
    for (const [x, y] of [[4, 0], [4, 8], [0, 4], [8, 4]]) R('#8a94a0', x, y, 3, 3);
    for (const [x, y] of [[1, 1], [8, 1], [1, 8], [8, 8]]) R('#6a7480', x, y, 2, 2);
    E('#8a94a0', 5.5, 5.5, 4, 4); E('#dfe6ee', 4.2, 4.2, 1.5, 1.5); E('#22202e', 5.5, 5.5, 1.6, 1.6);
  });
  S('c21_spark', 8, 8, ({ E, R }) => { E('#ff8a2a', 4, 4, 3.5, 3.5); E('#ffe08a', 3.5, 3.5, 1.6, 1.6); R('#ffffff', 3, 3, 1, 1); });
}

// ---------------------------------------------------------------- the boss

function paintBoss(scene) {
  // The Iron Engine: a locomotive seen head on, brought to life by the rift.
  tex(scene, 'c21_engine', 64, 64, p => {
    const { R, E, A } = p; const B = '#22202e', RD = '#a8242a';
    E('#1a0c2a', 32, 61, 26, 3, 0.35);
    R('#16141e', 26, 4, 12, 14); R('#4a4a5a', 26, 4, 2, 14); R('#2e2e3a', 23, 2, 18, 4); R('#5a5a6a', 23, 2, 18, 1);
    A('#c9b8ff', 0.5, 27, 0, 10, 2);
    E(B, 32, 34, 20, 20); E('#3a3a48', 29, 31, 16, 16); E(B, 32, 34, 14.5, 14.5); E('#5a5a6a', 24, 24, 4, 2.5);
    for (let a = 0; a < 12; a++) R(GOLDC, 32 + Math.round(Math.cos(a * 0.524) * 17), 34 + Math.round(Math.sin(a * 0.524) * 17), 1, 1);
    E('#ff5d3a', 24, 31, 4, 4); E('#ffe08a', 24, 31, 2, 2); E('#ff5d3a', 40, 31, 4, 4); E('#ffe08a', 40, 31, 2, 2);
    R('#0e0c14', 22, 40, 20, 6); for (let x = 23; x < 42; x += 4) R('#ff8a2a', x, 41, 2, 4); A('#ffe08a', 0.7, 23, 41, 18, 1);
    R(RD, 8, 50, 48, 5); R(sh(RD, 0.9), 8, 50, 48, 1); R(sh(RD, -1), 8, 54, 48, 1); E('#8a94a0', 14, 52.5, 2.5, 2.5); E('#8a94a0', 50, 52.5, 2.5, 2.5);
    for (let j = 0; j < 6; j++) { R('#3a3a46', 18 + j * 2, 55 + j, 28 - j * 4, 1); R('#6a6a78', 18 + j * 2, 55 + j, 2, 1); }
    E('#16141e', 8, 55, 5, 7); E('#16141e', 56, 55, 5, 7); E(RD, 8, 55, 2, 4); E(RD, 56, 55, 2, 4);
    A('#c9b8ff', 0.35, 44, 12, 6, 4); R('#c9b8ff', 46, 13, 2, 2);
  });
}

// ---------------------------------------------------------------- minigame backdrops

// One painted picture behind each learning game (396 x 218, inside the panel's
// frame), made the first time that game is opened. It is sunk back into the
// dark so the cards and the words on top stay easy to read.
const BG_W = 396, BG_H = 218;
function sky(p, top, bottom, to = BG_H) { for (let y = 0; y < to; y++) p.R(mixc(top, bottom, y / (to - 1)), 0, y, BG_W, 1); }
function shipShape(p, x, y, s, col) {
  const { R, E } = p;
  R(col, x - 20 * s, y - 4 * s, 40 * s, 4 * s); R(col, x - 16 * s, y, 32 * s, 2 * s);
  for (const dx of [-10, 6]) { R(col, x + dx * s, y - 26 * s, Math.max(1, s), 22 * s); R(sh(col, 0.6), x + (dx - 5) * s, y - 22 * s, 11 * s, 7 * s); R(sh(col, 0.4), x + (dx - 6) * s, y - 13 * s, 13 * s, 7 * s); }
  R(col, x - 3 * s, y - 14 * s, 3 * s, 10 * s);
  for (let i = 0; i < 4; i++) E('#8a8a96', x + i * 6 * s, y - 16 * s - i * 4 * s, (3 + i) * s, (2 + i * 0.6) * s, 0.3);
}
const BACKDROPS = {
  // the allied fleet off the Crimea, seen over a gun battery
  war(p) {
    const { R, A, E } = p;
    sky(p, '#3a2f55', '#c98a5a', 130); E('#ffd58a', 300, 116, 26, 12, 0.5);
    for (let y = 130; y < 176; y++) R(mixc('#4a5a7a', '#1e2a44', (y - 130) / 46), 0, y, BG_W, 1);
    for (let i = 0; i < 60; i++) A('#ffd58a', 0.25, Math.floor(hash(i, 1) * BG_W), 132 + Math.floor(hash(i, 2) * 40), 6 + Math.floor(hash(i, 3) * 10), 1);
    shipShape(p, 90, 140, 1, '#1a1626'); shipShape(p, 210, 146, 2, '#16121f'); shipShape(p, 330, 139, 1, '#1a1626');
    for (let x = 0; x < BG_W; x++) { const top = 176 + Math.round(Math.sin(x / 31) * 4 + Math.sin(x / 9) * 1.5); R('#3a2a22', x, top, 1, BG_H - top); R('#5a4232', x, top, 1, 2); }
    for (const x of [60, 290]) { R('#0e0c14', x, 166, 46, 8); R('#2a2a36', x, 166, 46, 2); E('#0e0c14', x + 12, 178, 9, 9); E('#2a2a36', x + 12, 178, 5, 5); }
  },
  // the tsar's study: tall windows, columns, a desk
  tsar(p) {
    const { R, A, E } = p;
    sky(p, '#3a2430', '#5a3a3a');
    for (const x of [40, 150, 260]) { R('#1e2a44', x, 30, 70, 120); for (let y = 30; y < 150; y++) A('#8ab0d8', 0.5 - (y - 30) / 300, x + 2, y, 66, 1); R('#2a1a22', x + 34, 30, 2, 120); R('#2a1a22', x, 88, 70, 2); A('#ffe8b0', 0.12, x - 20, 150, 110, 40); }
    for (const x of [18, 126, 236, 346]) { R('#8a7a6a', x, 20, 16, 160); R('#b0a08a', x, 20, 4, 160); R('#5a4a44', x + 12, 20, 4, 160); R('#b0a08a', x - 3, 20, 22, 5); R('#b0a08a', x - 3, 175, 22, 5); }
    for (let y = 180; y < BG_H; y++) R(mixc('#5a2a2a', '#2a141c', (y - 180) / 38), 0, y, BG_W, 1);
    for (let x = 0; x < BG_W; x += 22) A('#e8b84a', 0.3, x, 182, 10, 1);
    R('#3a2418', 150, 150, 96, 30); R('#5a3a22', 150, 150, 96, 4); R('#f1ece0', 170, 146, 18, 4); R('#f1ece0', 204, 145, 22, 5); E('#e8b84a', 236, 142, 3, 6);
    R('#5a1e22', 186, 108, 26, 44); R('#8a2a2a', 186, 108, 6, 44); E('#e8b84a', 199, 106, 8, 4);
  },
  // a striking city: chimneys, smoke, a crowd with banners
  who(p) {
    const { R, A, E } = p;
    sky(p, '#2a2a44', '#8a6a6a', 170);
    for (let i = 0; i < 9; i++) { const x = 14 + i * 44, h = 50 + Math.floor(hash(i, 4) * 50); R('#1e1a2a', x, 170 - h, 34, h); R('#2a2638', x, 170 - h, 6, h); for (let wy = 170 - h + 8; wy < 164; wy += 12) for (let wx = x + 8; wx < x + 30; wx += 9) A('#ffd58a', hash(wx, wy) > 0.5 ? 0.7 : 0.12, wx, wy, 4, 5); }
    for (const [x, h] of [[30, 120], [120, 140], [250, 128], [340, 150]]) { R('#16121f', x, 170 - h, 9, h); R('#2a2638', x, 170 - h, 2, h); for (let i = 0; i < 6; i++) E('#8a8a96', x + 8 + i * 9, 166 - h - i * 5, 7 + i * 2, 4 + i, 0.28); }
    for (let y = 170; y < BG_H; y++) R(mixc('#3a3440', '#1a1620', (y - 170) / 48), 0, y, BG_W, 1);
    for (let i = 0; i < 46; i++) { const x = 6 + i * 8.5 + hash(i, 7) * 4, y = 176 + hash(i, 8) * 10; E('#0e0c14', x, y, 3, 3); R('#0e0c14', x - 3, y + 2, 7, 14); }
    for (const x of [70, 170, 300]) { R('#3a2418', x, 138, 2, 44); R('#a8242a', x + 2, 138, 34, 14); R('#c8443a', x + 2, 138, 34, 3); R('#7a1a1e', x + 2, 150, 34, 2); }
  },
  // Meiji Tokyo: tiled roofs, a red sun, a train on a bridge
  meiji(p) {
    const { R, A, E } = p;
    sky(p, '#44305a', '#e8a070', 150);
    E('#d8443a', 198, 96, 44, 44, 0.9); E('#f06a4a', 190, 88, 30, 30, 0.5);
    for (let x = 0; x < BG_W; x++) { const top = 120 + Math.round(Math.sin(x / 60) * 10 + Math.sin(x / 17) * 3); R('#3a2f55', x, top, 1, 150 - top); }
    for (let y = 150; y < BG_H; y++) R(mixc('#2a2438', '#14101c', (y - 150) / 68), 0, y, BG_W, 1);
    for (let i = 0; i < 8; i++) { const x = 4 + i * 50, w = 44, y = 168 + Math.floor(hash(i, 5) * 12); for (let j = 0; j < 12; j++) R(j < 3 ? '#4a4a5e' : '#2e2e40', x + (12 - j), y - 12 + j, w - (12 - j) * 2, 1); R('#1e1a2a', x + 4, y, w - 8, BG_H - y); A('#ffd58a', 0.6, x + 12, y + 8, 5, 7); A('#ffd58a', 0.3, x + 26, y + 8, 5, 7); }
    R('#16121f', 0, 152, BG_W, 3); for (let x = 6; x < BG_W; x += 26) R('#16121f', x, 155, 3, 14);
    R('#16121f', 40, 140, 70, 12); R('#16121f', 112, 142, 30, 10); R('#16121f', 124, 132, 5, 10); A('#ffd58a', 0.7, 46, 143, 6, 4); A('#ffd58a', 0.7, 60, 143, 6, 4); A('#ffd58a', 0.7, 74, 143, 6, 4);
    for (let i = 0; i < 5; i++) E('#b0a0b0', 122 - i * 12, 126 - i * 3, 6 + i * 2, 4 + i, 0.28);
  },
  // two roads: Russian chimneys and birches on the left, Japanese roofs and the sun on the right
  compare(p) {
    const { R, A, E } = p;
    for (let y = 0; y < BG_H; y++) { R(mixc('#2a3450', '#8a8aa0', y / BG_H), 0, y, 198, 1); R(mixc('#4a305a', '#e8a070', y / BG_H), 198, y, 198, 1); }
    E('#d8443a', 300, 90, 34, 34, 0.9);
    for (const [x, h] of [[30, 110], [80, 130], [140, 100]]) { R('#16121f', x, 176 - h, 9, h); R('#2a2638', x, 176 - h, 2, h); for (let i = 0; i < 5; i++) E('#b0b0c0', x + 8 + i * 9, 172 - h - i * 5, 6 + i * 2, 4 + i, 0.28); }
    R('#1e1a2a', 10, 136, 170, 44); for (let x = 18; x < 172; x += 14) A('#ffd58a', hash(x, 2) > 0.4 ? 0.7 : 0.15, x, 146, 6, 8);
    for (const x of [176, 12]) { R('#d8d4cc', x, 120, 3, 60); for (let y = 126; y < 176; y += 9) R('#2a2a2a', x, y, 2, 1); }
    for (let i = 0; i < 4; i++) { const x = 210 + i * 46, y = 150 + (i % 2) * 8; for (let j = 0; j < 12; j++) R(j < 3 ? '#4a4a5e' : '#2e2e40', x + (12 - j), y - 12 + j, 42 - (12 - j) * 2, 1); R('#1e1a2a', x + 4, y, 34, 40); A('#ffd58a', 0.6, x + 10, y + 8, 5, 8); }
    for (let y = 180; y < BG_H; y++) { R(mixc('#3a3a48', '#16161e', (y - 180) / 38), 0, y, 198, 1); R(mixc('#3a2a3a', '#1a1218', (y - 180) / 38), 198, y, 198, 1); }
    A('#f1ece0', 0.35, 197, 0, 2, BG_H);
  },
};

export function paintBackdrop(scene, kind) {
  const key = 'c21_bg_' + kind;
  if (!BACKDROPS[kind]) return null;
  tex(scene, key, BG_W, BG_H, p => {
    BACKDROPS[kind](p);
    p.A('#120e1c', 0.52, 0, 0, BG_W, BG_H);
    p.A('#120e1c', 0.3, 0, 20, BG_W, 34); p.A('#120e1c', 0.3, 0, 186, BG_W, 32);
  }, { noLine: true });
  return key;
}

// ---------------------------------------------------------------- people

const INK = '#22202e', W_ = '#f1ece0', NAVY = '#1e2a4a', ARMY = '#3f5a48', KHAKI = '#8a7a5a';

// things held in the hand
const ledger = P => { P('#5a2a1e', 0, 18, 4, 6); P('#f4f1e8', 1, 19, 3, 4, true); };
const shovel = P => { P('#8a5230', 21, 10, 1, 14); P('#8a94a0', 20, 6, 3, 4); P('#dfe6ee', 20, 6, 1, 4, true); };
const rake = P => { P('#8a5230', 21, 6, 1, 20); P('#8a5230', 19, 6, 5, 1); P('#8a5230', 19, 7, 1, 2); P('#8a5230', 23, 7, 1, 2); };
const sackItem = (P, E) => { E('#d8c08a', 1.5, 21, 2.5, 3); P('#8a5a32', 0, 18, 4, 1, true); };
const basket = (P, E) => { P('#a8743a', 0, 20, 5, 4); P('#8a5a2a', 0, 20, 5, 1, true); E('#c9a26a', 1, 19, 1, 1); E('#c9a26a', 3, 19, 1, 1); };
const spyglass = P => { P('#c79a2e', 0, 20, 5, 2); P('#fff3b8', 0, 20, 1, 2, true); P('#7a5a1e', 4, 20, 1, 2, true); };
const ramrod = P => { P('#8a5230', 21, 5, 1, 21); P('#3a3a46', 20, 3, 3, 3); };
const bag = P => { P('#3a2418', 0, 19, 5, 5); P('#e8b84a', 2, 19, 1, 1, true); P('#5a3a22', 1, 17, 3, 2); };
const cane = P => { P('#22202e', 21, 12, 1, 14); P('#e8b84a', 20, 11, 3, 1, true); };
const bannerRed = P => { P('#8a5230', 21, 2, 1, 24); P('#c8262c', 22, 2, 4, 6); P('#e8443a', 22, 2, 4, 1, true); };
const bookRed = P => { P('#8a2a2a', 0, 20, 4, 5); P('#f4ead0', 1, 21, 2, 3, true); };
const wrench = P => { P('#8a94a0', 21, 12, 1, 12); P('#8a94a0', 20, 10, 3, 2); P('#dfe6ee', 20, 10, 1, 1, true); };
const crutch = P => { P('#8a5230', 21, 8, 1, 21); P('#8a5230', 19, 8, 5, 1); };
const oar = P => { P('#c9a26a', 21, 2, 1, 20); P('#c9a26a', 20, 20, 3, 6); P('#a8824a', 22, 20, 1, 6, true); };
const abacus = P => { P('#5a3622', 0, 19, 5, 5); P('#e8b84a', 1, 20, 1, 1, true); P('#c8262c', 3, 20, 1, 1, true); P('#e8b84a', 2, 22, 1, 1, true); P('#c8262c', 1, 22, 1, 1, true); };
const fan = P => { P('#f4f1e8', 19, 10, 5, 4); P('#c8262c', 20, 11, 3, 2, true); P('#8a5230', 21, 14, 1, 8); };
const silkHank = P => { P('#f8f4e4', 0, 17, 3, 8); P('#ffffff', 0, 17, 1, 8, true); P('#c8262c', 0, 20, 3, 1, true); };
const jug = (P, E) => { E('#a8583a', 1.5, 21, 2.5, 3); P('#8a3a2a', 1, 17, 2, 2); };
const umbrella = P => { P('#22202e', 21, 8, 1, 18); P('#22202e', 20, 6, 3, 2); };
const brushItem = P => { P('#8a5230', 21, 13, 1, 10); P('#2a1c18', 21, 11, 1, 2); };

// A peaked uniform cap with a coloured band.
function peakCap(col, band = '#c8262c') {
  return (P, E, o, back, k) => { E(col, 11.5, 5.5, 6, 3.2, false, 8); P(col, 6, 6, 12, 2); P(band, 6, 8, 12, 1, true); if (!back) P('#16141e', 7, 9, 10, 1, true); k.locks(); };
}
// A round fur hat.
function furHat(col) {
  return (P, E, o, back, k) => { E(col, 11.5, 5.5, 6.6, 4.4, false, 9); P(sh(col, 1), 8, 3, 1, 1, true); P(sh(col, 1), 12, 2, 1, 1, true); P(sh(col, -1), 10, 6, 1, 1, true); P(sh(col, -1), 15, 5, 1, 1, true); k.locks(); };
}
// A tall silk hat.
function topHat(col = '#1e1e26', band = '#8a2a2a') {
  return (P, E, o, back, k) => { P(col, 8, -1, 8, 8); P(band, 8, 6, 8, 1, true); P(col, 5, 8, 14, 1); k.locks(); };
}
// A round felt hat with a narrow brim.
function bowler(col = '#2a2420') {
  return (P, E, o, back, k) => { E(col, 11.5, 5.2, 5.2, 4, false, 8); P(col, 5, 8, 14, 1); k.locks(); };
}
// A worker's soft flat cap.
function flatCap(col) {
  return (P, E, o, back, k) => { E(col, 11.5, 6.5, 6.4, 2.8, false, 9); P(col, 6, 7, 12, 2); if (!back) P(sh(col, -1), 6, 9, 9, 1, true); k.locks(); };
}
// A naval officer's cocked hat with gold trim.
function cocked(col = NAVY) {
  return (P, E, o, back, k) => { E(col, 11.5, 4.5, 5, 3.5, false, 7); P(col, 3, 6, 18, 3); P('#e8b84a', 3, 8, 18, 1, true); P('#e8b84a', 11, 2, 2, 2, true); k.locks(); };
}

// Fukuzawa's black jacket with white family crests over grey pleated trousers.
const haori = (P, E, o, back) => {
  P('#74748a', 6, 23, 12, 5); [8, 10, 13, 15].forEach(x => P('#4a4a60', x, 23, 1, 5, true));
  if (back) P('#f4f1e8', 11, 17, 2, 2, true); else { P('#f4f1e8', 8, 18, 1, 1, true); P('#f4f1e8', 15, 18, 1, 1, true); P('#f4f1e8', 11, 21, 2, 2, true); }
};
const sweptHair = (P, E, o, back, k) => { E(k.hair, 11.5, 7.2, 6, 5, false, 9); P('#6a6478', 8, 4, 3, 1, true); P('#6a6478', 12, 3, 3, 1, true); k.locks(); if (!back) { P(k.hair, 7, 10, 1, 2); P(k.hair, 12, 10, 4, 1); } };

export const CAST = {
  // the Crimea
  c21_colonel: { skin: 'fair', tunic: ARMY, legs: '#2a2a3a', hat: peakCap(ARMY), moustache: '#5a4a3a', collar: '#c8262c', sash: GOLDC, trim: GOLDC, item: 'sword', boots: '#1a1418' },
  c21_staff: { skin: 'pale', tunic: ARMY, legs: '#2a2a3a', hat: peakCap(ARMY, GOLDC), moustache: '#2a1c18', collar: '#c8262c', item: 'scroll', boots: '#1a1418' },
  c21_gunner: { skin: 'tan', tunic: KHAKI, legs: '#4a4458', hat: flatCap(KHAKI), beard: '#3a2a22', item: ramrod, boots: '#1a1418' },
  c21_quarter: { skin: 'fair', tunic: KHAKI, legs: '#4a4458', hat: flatCap(ARMY), moustache: '#8a5a32', sash: '#5a3622', item: ledger, boots: '#1a1418' },
  c21_conscript: { skin: 'fair', tunic: '#9a8a6a', legs: '#5a5468', hat: flatCap('#9a8a6a'), hair: '#a8784a', item: 'musket', boots: '#3a2a22' },
  c21_veteran: { skin: 'fair', tunic: '#4a4a5a', legs: '#2a2a3a', hat: peakCap('#4a4a5a'), beard: '#d8d8d8', beard2: 1, collar: GOLDC, item: cane, boots: '#1a1418' },
  c21_diplomat: { skin: 'pale', tunic: '#22202e', legs: '#3a3a52', hat: topHat(), moustache: '#5a4630', collar: '#ffffff', sash: '#2f5fa8', item: 'scroll', boots: '#1a1418' },
  c21_censor: { skin: 'pale', robe: '#2a2a3a', hat: bowler('#1e1e26'), beard: '#2a1c18', collar: '#ffffff', item: bookRed },
  c21_polish: { skin: 'fair', tunic: '#7a7a6a', legs: '#5a5468', hat: flatCap('#7a2a2a'), hair: '#c9a860', moustache: '#c9a860', item: shovel, boots: '#3a2a22' },
  c21_adoctor: { skin: 'fair', robe: '#e8e4dc', hat: flatCap('#e8e4dc'), beard: '#5a4630', collar: '#c8262c', sash: '#c8262c', item: 'book' },
  c21_landlord: { skin: 'fair', robe: '#5a2a3a', vest: '#7a5a2a', hat: furHat('#5a3a22'), beard: '#8a5a32', beard2: 1, trim: GOLDC, item: cane },
  // the village
  c21_elder: { skin: 'tan', robe: '#8a7a5a', hat: furHat('#6a5a4a'), beard: '#d8d8d8', beard2: 1, sash: '#c8262c', item: 'staff' },
  c21_woman: { skin: 'fair', robe: '#b8503a', hat: 'scarf', hatCol: '#e8d8a8', trim: '#f1ece0', sash: '#f1ece0', item: basket },
  c21_noble: { skin: 'pale', tunic: '#2a3a5a', legs: '#e8e4dc', hat: topHat('#2a2420', GOLDC), moustache: '#3a2a22', collar: '#ffffff', sash: GOLDC, item: cane, boots: '#1a1418' },
  c21_zdoctor: { skin: 'fair', tunic: '#4a4a52', legs: '#3a3a44', hat: bowler(), beard: '#5a4630', collar: '#ffffff', item: bag, boots: '#1a1418' },
  c21_soldier: { skin: 'tan', tunic: ARMY, legs: '#2a2a3a', hat: peakCap(ARMY), moustache: '#3a2a22', sash: '#5a3622', item: 'musket', boots: '#1a1418' },
  c21_teacher: { skin: 'pale', robe: '#3a4a6a', hat: 'topknot', hair: '#6a4a2a', collar: '#ffffff', item: 'book' },
  c21_angry: { skin: 'tan', tunic: '#a8946a', legs: '#5a4630', hat: flatCap('#6a5a4a'), beard: '#5a3a22', beard2: 1, sash: '#8a2a2a', item: rake, boots: '#8a6a3a' },
  c21_lawclerk: { skin: 'pale', tunic: '#3a3a52', legs: '#2a2a3a', hat: peakCap('#3a3a52', '#2f7a5a'), moustache: '#2a1c18', collar: '#ffffff', item: ledger, boots: '#1a1418' },
  c21_youth: { skin: 'fair', tunic: '#c8b88a', legs: '#5a5468', hat: flatCap('#5a4630'), hair: '#a8784a', sash: '#c8262c', item: sackItem, boots: '#8a6a3a' },
  // St. Petersburg
  c21_engineer: { skin: 'fair', tunic: '#2a3a5a', legs: '#2a2a3a', hat: peakCap('#2a3a5a', '#22202e'), moustache: '#5a4630', collar: GOLDC, item: wrench, boots: '#1a1418' },
  c21_heaver: { skin: 'tan', tunic: '#4a4450', legs: '#2a2a3a', hat: flatCap('#2a2a36'), beard: '#2a1c18', item: shovel, boots: '#1a1418' },
  c21_fclerk: { skin: 'pale', tunic: '#22202e', legs: '#3a3a52', hat: bowler('#1e1e26'), moustache: '#5a4630', collar: '#ffffff', item: ledger, boots: '#1a1418' },
  c21_weaver: { skin: 'pale', robe: '#6a7a8a', hat: 'scarf', hatCol: '#c8262c', sash: '#e8e4dc', item: silkHank },
  c21_owner: { skin: 'pale', tunic: '#5a4a3a', legs: '#3a3a44', hat: topHat('#2a2420'), moustache: '#a8784a', beard: '#a8784a', collar: '#ffffff', sash: GOLDC, item: cane, boots: '#1a1418' },
  c21_striker: { skin: 'fair', tunic: '#5a5a6a', legs: '#3a3a44', hat: flatCap('#3a3a44'), moustache: '#3a2a22', sash: '#c8262c', item: bannerRed, boots: '#1a1418' },
  c21_student: { skin: 'pale', tunic: '#2a2a3a', legs: '#3a3a52', hat: peakCap('#2a3a5a', '#22202e'), hair: '#3a2a22', collar: '#c8262c', item: bookRed, boots: '#1a1418' },
  c21_deputy: { skin: 'fair', tunic: '#22202e', legs: '#3a3a44', hat: topHat(), beard: '#8a8a8a', beard2: 1, collar: '#ffffff', item: 'scroll', boots: '#1a1418' },
  c21_kulak: { skin: 'tan', robe: '#3f5a4a', vest: '#7a5a2a', hat: furHat('#3a2a22'), beard: '#5a3a22', beard2: 1, sash: GOLDC, item: sackItem },
  c21_bookseller: { skin: 'pale', robe: '#6a4a3a', hat: bowler('#3a2a22'), beard: '#c8c8c8', collar: '#ffffff', item: 'book' },
  c21_sailor: { skin: 'fair', tunic: W_, legs: NAVY, hat: flatCap(NAVY), moustache: '#5a4630', collar: '#2f5fa8', sash: '#2f5fa8', item: crutch, boots: '#1a1418' },
  // Edo Bay
  c21_official: { skin: 'pale', robe: '#2a2a3a', vest: '#5a6a7a', hat: 'eboshi', hatCol: '#1a1018', item: fan },
  c21_sensei: { skin: 'pale', robe: '#6a5a4a', hat: 'bald', beard: '#c8c8c8', collar: '#f1ece0', item: brushItem },
  c21_dutchsch: { skin: 'pale', robe: '#3a5a6a', hat: 'topknot', hair: '#1a1018', collar: '#f1ece0', item: 'book' },
  c21_national: { skin: 'pale', robe: '#f1ece0', vest: '#a8242a', hat: 'eboshi', hatCol: '#1a1018', moustache: '#1a1018', item: 'scroll' },
  c21_daimyo: { skin: 'pale', robe: '#4a2a5a', vest: GOLDC, hat: 'kanmuri', hatCol: '#1a1018', moustache: '#1a1018', trim: GOLDC, item: fan },
  c21_samurai: { skin: 'tan', tunic: '#3a4a6a', legs: '#5a5a6a', hat: 'topknot', hair: '#1a1018', sash: '#c8262c', item: 'sword' },
  c21_merchant: { skin: 'pale', robe: '#7a5a2a', hat: 'topknot', hair: '#1a1018', moustache: '#1a1018', sash: '#2f4a7a', item: jug },
  c21_farmer: { skin: 'tan', tunic: '#6a7a4a', legs: '#4a4458', hat: 'kasa', hatCol: '#d8c08a', item: rake },
  c21_american: { skin: 'fair', tunic: NAVY, legs: W_, hat: cocked(), moustache: '#8a5a32', beard: '#8a5a32', collar: GOLDC, sash: GOLDC, item: spyglass, boots: '#1a1418' },
  c21_boatman: { skin: 'tan', tunic: '#3a5a7a', legs: '#e8dcc0', hat: 'band', hatCol: '#f1ece0', hair: '#1a1018', item: oar },
  // Tokyo
  c21_fukuzawa: { skin: 'pale', robe: '#33303e', hat: sweptHair, hair: '#2a2630', collar: '#f1ece0', wear: haori, item: 'book' },
  c21_minister: { skin: 'pale', tunic: '#22202e', legs: '#3a3a44', hat: topHat(), moustache: '#1a1018', collar: '#ffffff', sash: GOLDC, item: ledger, boots: '#1a1418' },
  c21_silkgirl: { skin: 'pale', robe: '#5a7a9a', hat: 'scarf', hatCol: '#f1ece0', sash: '#c8262c', item: silkHank },
  c21_oldsam: { skin: 'tan', robe: '#5a5a5a', hat: 'topknot', hair: '#c9c9c9', beard: '#c9c9c9', sash: '#3a3a44', item: abacus },
  c21_manager: { skin: 'pale', tunic: '#3a3a52', legs: '#2a2a3a', hat: bowler('#1e1e26'), moustache: '#1a1018', collar: '#ffffff', item: ledger, boots: '#1a1418' },
  c21_shibusawa: { skin: 'pale', tunic: '#4a3a2a', legs: '#3a3a44', hat: bowler('#2a2420'), moustache: '#1a1018', collar: '#ffffff', sash: GOLDC, item: abacus, boots: '#1a1418' },
  c21_dietman: { skin: 'pale', tunic: '#22202e', legs: '#22202e', hat: topHat('#1e1e26', '#3a3a52'), beard: '#3a3a3a', collar: '#ffffff', item: 'scroll', boots: '#1a1418' },
  c21_jteacher: { skin: 'pale', robe: '#7a3a5a', hat: 'topknot', hair: '#1a1018', collar: '#f1ece0', sash: '#e8dcc0', item: 'book' },
  c21_jstudent: { skin: 'pale', tunic: '#22202e', legs: '#22202e', hat: peakCap('#22202e', GOLDC), hair: '#1a1018', collar: GOLDC, item: umbrella, boots: '#1a1418' },
  c21_jofficer: { skin: 'tan', tunic: '#2a3a5a', legs: '#f1ece0', hat: peakCap('#2a3a5a', '#e8b84a'), moustache: '#1a1018', collar: '#c8262c', sash: GOLDC, item: 'sword', boots: '#1a1418' },
};
// Walking figures that match the dialogue faces (sex, age, skin, headwear).
Object.assign(CAST, {
  c21_harborboatman: { ...CAST.c21_boatman, skin: 'brown' },
  c21_shogunateofficial: { ...CAST.c21_official, old: true },
  c21_diplomat: { ...CAST.c21_diplomat, old: true }
});

void INK;

export function paintArt(scene) {
  for (const k in BUILDINGS) raise(scene, k, ...BUILDINGS[k]);   // painted first, so the older pictures of the same name are skipped
  paintCrimea(scene);
  paintVillage(scene);
  paintPetersburg(scene);
  paintEdo(scene);
  paintTokyo(scene);
  paintSmall(scene);
  paintBoss(scene);
  paintPeople(scene, CAST);
}

// Chapter 30 art: power, politics and conflict, 1990 to 2019. A climate
// summit hall in Paris at dusk, the Berlin Wall on a night in 1989,
// Moscow in the late summer of 1991, a cathedral plaza in Guatemala City and a New York
// street in the 2000s. Painted in code at boot (no image files), original art.
//
// PALETTE (dusk and tension, cool shadows, warm lamps):
//   dusk navy #263252   slate #5a6a88   brass #d9a441
//   signal red #c8413a  paper #efe6d2   and the light: lamp amber #ffd89a
// Light comes from the top left. Things cast shadows to the lower right, have
// lit and shaded faces and some texture. Ground and walls are in world.js.
import { landAt, landColour } from './atlas.js';
import { paintPeople } from '../../core/people.js';
import { tex as facadeTex } from '../../core/paintkit.js';
import { BUILDINGS } from './facades.js';
import { paintProps } from './props.js';

export const PAL = { navy: '#263252', slate: '#5a6a88', brass: '#d9a441', red: '#c8413a', paper: '#efe6d2', lamp: '#ffd89a' };

// ---------------------------------------------------------------- painter

function rgb(hex) { const n = parseInt(hex.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
function hexOf(r, g, b) { const c = v => Math.max(0, Math.min(255, Math.round(v))); return '#' + ((1 << 24) | (c(r) << 16) | (c(g) << 8) | c(b)).toString(16).slice(1); }
// k < 0: into shadow, cooler. k > 0: into light, warmer.
function sh(hex, k) {
  const [r, g, b] = rgb(hex);
  if (k < 0) { const f = 1 + k * 0.32; return hexOf(r * f * 0.95, g * f * 0.92, b * f * 1.04 + 6 * -k); }
  const t = k * 0.28;
  return hexOf(r + (255 - r) * t, g + (244 - g) * t, b + (214 - b) * t * 0.8);
}
// a repeatable "random" so every painting comes out the same
function hash(x, y, s = 0) { let h = (x * 374761393 + y * 668265263 + s * 2147483647) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967295; }

// Solid pixels next to empty ones get a dark rim. Soft things are left alone.
function outline(c, w, h) {
  const d = c.getImageData(0, 0, w, h).data;
  const solid = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 230;
  const pts = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (!solid(x, y) && (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1))) pts.push(x, y);
  }
  c.fillStyle = '#1c1828';
  for (let i = 0; i < pts.length; i += 2) c.fillRect(pts[i], pts[i + 1], 1, 1);
}

function tex(scene, key, w, h, paint, noLine) {
  if (scene.textures.exists(key)) return;
  const t = scene.textures.createCanvas(key, w, h), c = t.getContext();
  const R = (col, x, y, ww = 1, hh = 1) => { if (ww <= 0 || hh <= 0) return; c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(ww), Math.round(hh)); };
  const A = (col, a, x, y, ww = 1, hh = 1) => { c.globalAlpha = a; R(col, x, y, ww, hh); c.globalAlpha = 1; };
  const E = (col, cx, cy, rx, ry, a = 1) => {
    c.globalAlpha = a; c.fillStyle = col;
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry;
      if (dx * dx + dy * dy <= 1) c.fillRect(x, y, 1, 1);
    }
    c.globalAlpha = 1;
  };
  // a straight pixel line
  const L = (col, x0, y0, x1, y1, th = 1) => {
    const n = Math.max(1, Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= n; i++) R(col, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, th, th);
  };
  const p = { R, A, E, L, c, w, h };
  // a block, lit at the top and left, dark at the bottom and right
  p.block = (col, x, y, ww, hh) => {
    R(col, x, y, ww, hh);
    R(sh(col, 1), x, y, ww, 1); R(sh(col, 0.5), x, y + 1, 1, hh - 1);
    R(sh(col, -1), x + ww - 1, y + 1, 1, hh - 1); R(sh(col, -1.4), x, y + hh - 1, ww, 1);
  };
  p.grain = (col, x, y, ww, hh, n = 0.12, s = 1) => {
    for (let j = 0; j < hh; j++) for (let i = 0; i < ww; i++) {
      const r = hash(x + i, y + j, s);
      if (r < n / 2) R(sh(col, -0.6), x + i, y + j); else if (r > 1 - n / 2) R(sh(col, 0.6), x + i, y + j);
    }
  };
  p.cast = (x, y, ww, hh) => { E('#2a1030', x + ww / 2 + 4, y, ww / 2 + 2, hh, 0.22); E('#2a1030', x + ww / 2 + 3, y, ww / 2 - 4, hh * 0.7, 0.16); };
  p.wall = (col, x, y, ww, hh) => {
    p.block(col, x, y, ww, hh); p.grain(col, x + 1, y + 1, ww - 2, hh - 2, 0.1, 3);
    A('#2a1030', 0.35, x, y, ww, 3); A('#2a1030', 0.18, x, y + 3, ww, 2);
    A('#2a1030', 0.14, x + Math.round(ww * 0.78), y, Math.round(ww * 0.22), hh);
  };
  p.bricks = (col, x, y, ww, hh) => {
    p.block(col, x, y, ww, hh);
    for (let j = 0; j < hh - 1; j += 4) {
      R(sh(col, -0.9), x + 1, y + j + 3, ww - 2, 1);
      for (let i = (j / 4) % 2 ? 3 : 7; i < ww - 1; i += 8) { R(sh(col, -0.9), x + i, y + j, 1, 3); A('#fff0d0', 0.14, x + i + 1, y + j, 3, 1); }
    }
    A('#2a1030', 0.3, x, y, ww, 3);
  };
  // a sloped roof with rows of slates
  p.roof = (col, x, y, ww, hh, top = 0.7) => {
    for (let j = 0; j < hh; j++) {
      const t = j / Math.max(1, hh - 1), inset = Math.round((1 - t) * ww * (1 - top) / 2);
      const base = t < 0.35 ? sh(col, 0.7) : t < 0.7 ? col : sh(col, -0.7);
      R(base, x + inset, y + j, ww - inset * 2, 1);
      if (j % 3 === 2) R(sh(base, -0.9), x + inset, y + j, ww - inset * 2, 1);
      else for (let i = x + inset + ((j / 3 | 0) % 2) * 3 + 2; i < x + ww - inset - 1; i += 6) R(sh(base, -0.8), i, y + j);
      A('#2a1030', 0.25, x + ww - inset - Math.round(ww * 0.16), y + j, Math.round(ww * 0.16), 1);
    }
    R(sh(col, -1.3), x, y + hh - 1, ww, 1);
  };
  p.window = (x, y, ww = 8, hh = 11, lit = false) => {
    R('#4a3226', x - 1, y - 1, ww + 2, hh + 2);
    R(lit ? '#ffd98a' : '#3a5070', x, y, ww, hh);
    A('#ffffff', 0.4, x, y, 2, hh - 3); A('#2a1030', 0.3, x, y, ww, 2);
    R('#e8dcc0', x + (ww >> 1), y, 1, hh); R('#e8dcc0', x, y + (hh >> 1), ww, 1);
    R('#cbc3ae', x - 2, y + hh + 1, ww + 4, 2); A('#2a1030', 0.3, x - 1, y + hh + 3, ww + 4, 1);
  };
  p.door = (x, y, ww, hh, col = '#6a3a22') => {
    p.block(col, x, y, ww, hh); R(sh(col, -1.5), x + (ww >> 1), y, 1, hh);
    for (let i = x + 3; i < x + ww - 2; i += 4) R(sh(col, -0.7), i, y + 2, 1, hh - 4);
    R('#e8b84a', x + (ww >> 1) - 2, y + (hh >> 1), 1, 2); R('#e8b84a', x + (ww >> 1) + 2, y + (hh >> 1), 1, 2);
  };
  p.steps = (col, x, y, ww) => { for (let i = 0; i < 3; i++) { R(sh(col, 0.6), x - i * 2, y + i * 2, ww + i * 4, 1); R(sh(col, -0.7), x - i * 2, y + i * 2 + 1, ww + i * 4, 1); } };
  // a stone or wooden column
  p.column = (col, x, y, hh, ww = 4) => {
    R(col, x, y, ww, hh); R(sh(col, 1), x, y, 1, hh); R(sh(col, -1), x + ww - 1, y, 1, hh);
    R(sh(col, 0.5), x - 1, y, ww + 2, 2); R(sh(col, -0.4), x - 1, y + hh - 2, ww + 2, 2);
  };
  p.dome = (col, cx, by, r) => {
    for (let j = 0; j <= r; j++) {
      const half = Math.round(r * Math.sqrt(1 - (j / r) ** 2));
      R(col, cx - half, by - j, half * 2, 1); R(sh(col, 0.9), cx - half, by - j, Math.max(1, half >> 1), 1);
      R(sh(col, -0.9), cx + Math.round(half * 0.5), by - j, Math.round(half * 0.5), 1);
    }
    R('#e8b84a', cx - 1, by - r - 5, 2, 5); R('#e8b84a', cx - 2, by - r - 3, 4, 1);
  };
  paint(p);
  if (!noLine) outline(c, w, h);
  t.refresh();
}

export { tex, sh, hash, rgb, hexOf };

const NV = '#263252', SL = '#5a6a88', BR = '#d9a441', RD = '#c8413a', PA = '#efe6d2', LT = '#ffd89a', INK = '#1c1828', SHD = '#1a1030';

// tiny digits for plaques and screens, 3x5
const DIG = { 0: '111101101101111', 1: '010110010010111', 2: '111001111100111', 3: '111001111001111', 4: '101101111001001', 5: '111100111001111', 6: '111100111101111', 7: '111001010010010', 8: '111101111101111', 9: '111101111001111' };
function digits(p, s, x, y, col) {
  [...String(s)].forEach((d, i) => { const g = DIG[d]; if (!g) return; for (let k = 0; k < 15; k++) if (g[k] === '1') p.R(col, x + i * 4 + (k % 3), y + (k / 3 | 0)); });
}
// a pane of glass, lit from inside or dark and reflecting the sky
function glass(p, x, y, w, h, lit, seed = 0) {
  const { R, A } = p;
  R(lit ? '#ffcf7a' : '#2c3a5c', x, y, w, h);
  if (lit) { A('#fff2c8', 0.5, x, y, w, Math.max(1, h >> 2)); A('#c87a3a', 0.35, x, y + h - 2, w, 2); }
  else { A('#6a84b8', 0.5, x, y, w, 2); for (let i = 0; i < w + h; i += 5) A('#8aa4d8', 0.25, x + i % w, y + (i * 3) % h, 1, 2); }
  if (lit && hash(x, y, seed) < 0.5) { A(SHD, 0.55, x + 1 + (hash(x, y, 2) * (w - 4) | 0), y + h - 6, 3, 6); A(SHD, 0.55, x + 1 + (hash(x, y, 2) * (w - 4) | 0), y + h - 8, 2, 2); }   // someone inside
}

// ---------------------------------------------------------------- Paris, 2016: the summit

function paintSummit(T) {
  // the summit hall: a long glass front lit from inside, a steel frame, a globe over the door
  T('c30_hall', 224, 112, p => {
    const { R, A, E } = p;
    p.cast(8, 108, 208, 4);
    R('#3a4466', 8, 22, 208, 82);
    for (let x = 10; x < 214; x += 14) for (let y = 30; y < 98; y += 17) glass(p, x, y, 12, 15, y < 60 || hash(x, y, 3) < 0.7, 3);
    for (let x = 8; x <= 216; x += 14) { R('#8a94ac', x, 26, 2, 76); R('#c8d0e0', x, 26, 1, 76); }
    for (let y = 28; y < 100; y += 17) R('#8a94ac', 8, y, 208, 2);
    p.block('#e8e4dc', 2, 14, 220, 10); R('#ffffff', 2, 14, 220, 1); A(SHD, 0.45, 8, 24, 208, 4);      // the thin roof slab
    p.block('#4a5470', 0, 100, 224, 6); p.steps('#c8c0b4', 86, 104, 52);
    // the doors and the globe emblem with a ring of leaves
    R('#2a1e1a', 98, 70, 28, 30); glass(p, 100, 72, 11, 28, true); glass(p, 113, 72, 11, 28, true);
    E('#1c2a4a', 112, 46, 15, 15); E('#2f6ab0', 112, 46, 13, 13); E('#4a9a5a', 108, 42, 5, 4); E('#4a9a5a', 117, 50, 4, 5); E('#4a9a5a', 115, 39, 3, 2);
    A('#ffffff', 0.35, 104, 37, 5, 3);
    for (let a = 0; a < 6.28; a += 0.4) { const x = 112 + Math.cos(a) * 18, y = 46 + Math.sin(a) * 18; E('#5aa04a', x, y, 2, 1.4); }
  });
  // flagpoles: the flags themselves move (world.js)
  T('c30_flagpole', 8, 70, p => { p.R('#8a94ac', 3, 2, 2, 66); p.R('#e0e6f0', 3, 2, 1, 66); p.E('#d9a441', 4, 2, 2, 2); p.block('#5a6278', 1, 64, 6, 6); });
  // a delegation booth: a white tent, a coloured valance, a desk with glowing screens
  const booth = (key, col) => T(key, 64, 56, p => {
    const { R, A, E } = p;
    p.cast(6, 52, 52, 4);
    R('#8a8a96', 6, 18, 2, 34); R('#8a8a96', 56, 18, 2, 34);
    for (let j = 0; j < 12; j++) R(j < 6 ? '#f4f2ec' : '#dcd8d0', 4 + (12 - j) * 0, 6 + j, 56, 1);
    R('#ffffff', 4, 6, 56, 1); A(SHD, 0.2, 40, 6, 20, 12);
    for (let x = 4; x < 60; x += 8) { R(col, x, 18, 8, 4); R(sh(col, 0.9), x, 18, 8, 1); E(col, x + 4, 22, 4, 2); }
    A(SHD, 0.35, 6, 24, 52, 4);
    p.block('#4a4a58', 10, 36, 44, 10); R('#6a6a7a', 10, 36, 44, 2);
    for (const x of [14, 30, 44]) { R('#1a1a24', x, 28, 9, 8); R('#7ac8ff', x + 1, 29, 7, 6); R('#2a7ab0', x + 1, 33, 7, 2); R('#ff7a6a', x + 2 + (x % 3), 30, 1, 3); }
    p.block(sh(col, -0.3), 18, 46, 28, 6); R(PA, 22, 48, 20, 2);
  });
  booth('c30_booth_a', '#2a8a8a'); booth('c30_booth_b', RD); booth('c30_booth_c', BR); booth('c30_booth_d', '#3a5ab0');
  // the negotiating table: a ring of desks round a world map, with microphones and name cards
  T('c30_table', 112, 60, p => {
    const { R, A, E } = p;
    E(SHD, 60, 50, 54, 10, 0.3);
    E('#3a2a24', 56, 34, 54, 22); E('#6a4a36', 56, 32, 52, 20); E('#8a6448', 56, 30, 50, 18); E('#a87a58', 52, 27, 30, 8, 0.4);
    E('#1a3a6a', 56, 31, 40, 13); E('#245290', 56, 30, 38, 12);
    for (let y = 19; y < 42; y++) for (let x = 19; x < 94; x++) if (((x - 56) / 37) ** 2 + ((y - 30) / 11.4) ** 2 < 1) { const lon = -170 + (x - 19) / 75 * 345, lat = 80 - (y - 19) / 23 * 135; if (landAt(lon, lat)) R(landColour(lon, lat), x, y, 1, 1); }
    for (const [x, y] of [[40, 26], [60, 25], [76, 31], [48, 35]]) { R(LT, x, y - 3, 1, 3); E('#ffe8a8', x, y - 3, 1.4, 1.4); }
    for (let i = 0; i < 10; i++) { const a = Math.PI * (0.08 + i * 0.093), x = 56 - Math.cos(a) * 46, y = 32 + Math.sin(a) * 17;
      R('#2a2a34', x, y - 7, 1, 6); E('#4a4a58', x, y - 8, 1.5, 1.2); R(i % 3 ? PA : BR, x - 4, y - 2, 7, 3); R(SHD, x - 4, y + 1, 7, 1); }
    for (let i = 0; i < 7; i++) { const x = 14 + i * 14; p.block('#3a3446', x, 46, 10, 8); p.block('#4a4458', x + 1, 40, 8, 7); }
  });
  // a big screen on legs showing the warming line climb
  // a small wind turbine and a rack of solar panels on show
  T('c30_turbine', 40, 92, p => {
    const { R, L, E } = p;
    E(SHD, 22, 89, 10, 3, 0.3);
    for (let y = 22; y < 88; y++) { const w = 2 + (y - 22) * 0.04; R('#e8ecf4', 20 - w / 2, y, w, 1); R('#aab0c4', 20 + w / 2 - 1, y, 1, 1); }
    p.block('#dce0ea', 15, 16, 12, 7); E('#f4f6fa', 15, 19, 3, 3);
    L('#f4f6fa', 14, 19, 13, 2, 2); L('#f4f6fa', 14, 19, 1, 30, 2); L('#f4f6fa', 14, 19, 34, 28, 2);
    L('#aab0c4', 13, 21, 2, 31); L('#aab0c4', 15, 21, 34, 30);
    p.block('#5a6278', 14, 86, 12, 4);
  });
  T('c30_solar', 48, 28, p => {
    const { R, A } = p;
    A(SHD, 0.3, 6, 22, 40, 5);
    R('#5a5e6a', 8, 16, 2, 10); R('#5a5e6a', 38, 16, 2, 10);
    for (let j = 0; j < 12; j++) { const x = 2 + j * 0.6; R(j < 2 ? '#c8d0e0' : '#1e2e58', x, 4 + j, 44, 1); }
    for (let i = 4; i < 46; i += 6) A('#8aa8e0', 0.5, i, 5, 1, 11);
    A('#ffffff', 0.35, 6, 5, 16, 2);
  });
  // the Dutch model: a dike, a sea on one side, low fields on the other
  T('c30_dikemodel', 56, 34, p => {
    const { R, A, E } = p;
    p.cast(4, 32, 48, 2);
    p.block('#4a4a58', 2, 18, 52, 14);
    R('#2a5a9a', 4, 8, 22, 10); for (let x = 5; x < 26; x += 4) A('#cfe8f4', 0.6, x, 10 + (x % 3), 3, 1);
    for (let j = 0; j < 8; j++) R(j < 3 ? '#7aaa5a' : '#5a8a3a', 26 + j, 4 + j, 2, 14 - j);
    R('#4a8a3a', 30, 10, 22, 8); for (let x = 32; x < 52; x += 5) R('#8ab05a', x, 11, 1, 6);
    R('#c8a050', 40, 8, 4, 3); R(RD, 40, 7, 4, 1);
    A('#ffffff', 0.25, 4, 8, 22, 1);
  });
  // a modern lamp, a plane tree, hedges and benches
  T('c30_lamp', 14, 56, p => { p.R('#3a3e4e', 6, 8, 2, 46); p.R('#6a6e80', 6, 8, 1, 46); p.block('#2a2e3a', 2, 3, 10, 5); p.R('#fff2c8', 3, 8, 8, 2); p.block('#2a2e3a', 4, 52, 6, 4); });
  T('c30_tree', 56, 76, p => {
    const { R, E } = p;
    E(SHD, 30, 73, 16, 3, 0.25);
    R('#8a8070', 25, 36, 7, 38); for (let y = 38; y < 72; y += 3) { R('#c8c0a8', 25 + (y % 5), y, 3, 2); R('#6a6050', 29, y + 1, 2, 2); }
    for (const [x, y, r] of [[28, 26, 20], [14, 30, 11], [44, 30, 11], [22, 14, 11], [36, 13, 12]]) E('#2a4a3a', x + 1, y + 2, r, r * 0.8);
    for (const [x, y, r] of [[28, 24, 18], [14, 28, 10], [43, 28, 10], [22, 12, 10], [36, 11, 11]]) E('#3a6a4a', x, y, r, r * 0.78);
    for (let i = 0; i < 40; i++) { const x = 8 + hash(i, 1) * 40, y = 4 + hash(i, 2) * 34; E(hash(i, 3) < 0.5 ? '#5a8a5a' : '#8aa860', x - 2, y - 2, 2.5, 1.6); }
    E('#c8a050', 40, 14, 2, 1.5); E('#c8a050', 18, 22, 2, 1.2);
  });
  T('c30_hedge', 34, 22, p => { p.block('#8a8a90', 1, 10, 32, 11); p.E('#2a4a32', 17, 9, 16, 7); p.E('#3a6a42', 16, 7, 14, 5); for (let i = 0; i < 12; i++) p.R('#6a9a5a', 4 + hash(i, 1) * 26, 3 + hash(i, 2) * 6, 2, 1); });
  T('c30_bench', 34, 20, p => { p.block('#6a4a36', 2, 6, 30, 4); p.block('#7a5a42', 2, 11, 30, 3); p.R('#2a2e3a', 4, 14, 2, 6); p.R('#2a2e3a', 28, 14, 2, 6); });
  T('c30_rope', 36, 18, p => { for (const x of [3, 31]) { p.R('#d9a441', x, 4, 2, 12); p.E('#ffe08a', x + 1, 4, 2, 2); p.block('#5a5a66', x - 1, 15, 4, 3); } for (let x = 5; x < 31; x++) p.R('#8a2030', x, 7 + Math.round(Math.sin((x - 5) / 26 * Math.PI) * 4), 1, 2); });
  T('c30_camera', 22, 32, p => { p.L('#2a2a34', 11, 14, 4, 31); p.L('#2a2a34', 11, 14, 18, 31); p.L('#2a2a34', 11, 14, 11, 31); p.block('#2a2a34', 5, 6, 14, 9); p.block('#3a3a48', 17, 8, 5, 5); p.E('#7ac8ff', 20, 10, 1.5, 1.5); p.R('#ff3a3a', 6, 7, 2, 1); });
  // the doors the rift tore open, each with the year it leads to
  const door = (key, year, col) => T(key, 44, 56, p => {
    const { R, A, E } = p;
    p.cast(4, 54, 36, 3);
    p.block('#6a6478', 2, 8, 40, 46); p.grain('#6a6478', 3, 9, 38, 44, 0.12, 5);
    for (let y = 4; y < 14; y++) { const w = Math.round(Math.sqrt(Math.max(0, 1 - ((14 - y) / 10) ** 2)) * 20); R('#6a6478', 22 - w, y, w * 2, 1); }
    R('#0c0618', 9, 14, 26, 40); E('#0c0618', 22, 15, 13, 9);
    for (let r = 12; r > 0; r -= 3) E(col, 22, 32, r, r * 1.6, 0.18);
    for (let i = 0; i < 14; i++) R(hash(i, 2) < 0.5 ? '#fff4c0' : '#c8a8ff', 11 + hash(i, 1) * 22, 16 + hash(i, 3) * 36, 1, 1);
    p.block(BR, 12, 47, 20, 7); digits(p, year, 14, 48, INK);
  });
  door('c30_door_berlin', 1989, '#8ab0ff'); door('c30_door_moscow', 1991, '#c8a8ff'); door('c30_door_guate', 1996, '#ffb0d0'); door('c30_door_ny', 2001, '#ffd08a');
}

// ---------------------------------------------------------------- Berlin, 1989

function paintBerlin(T) {
  // the watchtower on the east side, a searchlight on its roof
  T('c30_tower', 36, 92, p => {
    const { R, A, E } = p;
    p.cast(8, 90, 20, 3);
    p.block('#9a9a98', 12, 34, 12, 56); p.grain('#9a9a98', 13, 35, 10, 54, 0.15, 6); A(SHD, 0.25, 19, 34, 5, 56);
    p.block('#a8a8a4', 4, 14, 28, 22); R('#bcbcb8', 4, 14, 28, 1);
    for (const x of [6, 14, 22]) { R('#1a2a3a', x, 18, 7, 8); A('#7a9ac8', 0.5, x, 18, 7, 2); }
    R('#ffe6a0', 15, 20, 3, 4);   // a guard's lamp inside
    p.block('#6a6a68', 2, 10, 32, 5); R('#3a3a3c', 2, 36, 32, 2);
    p.block('#3a3a42', 14, 2, 8, 8); E('#f4f8ff', 18, 6, 2.5, 2.5); E('#ffffff', 18, 6, 1.2, 1.2);
  });
  // a floodlight on a tall concrete pole
  T('c30_flood', 18, 72, p => { p.R('#8a8a88', 8, 10, 3, 60); p.R('#b0b0ac', 8, 10, 1, 60); p.L('#6a6a6a', 9, 12, 3, 6); p.L('#6a6a6a', 10, 12, 15, 6); p.block('#3a3a42', 0, 2, 7, 5); p.block('#3a3a42', 11, 2, 7, 5); p.R('#f4f8ff', 1, 6, 5, 1); p.R('#f4f8ff', 12, 6, 5, 1); p.block('#6a6a68', 6, 68, 7, 4); });
  // the crossing: a small control booth and the barrier pole, lifted
  T('c30_booth', 44, 46, p => {
    const { R, A } = p;
    p.cast(4, 44, 36, 3);
    p.block('#d8d4c8', 6, 14, 32, 30); A(SHD, 0.2, 30, 14, 8, 30);
    p.block('#5a6a58', 3, 8, 38, 7);
    glass(p, 10, 18, 11, 12, true, 4); glass(p, 24, 18, 11, 12, true, 5);
    p.door(16, 32, 10, 12, '#4a5a48');
    R('#f4f4f0', 14, 4, 16, 4); R('#1a1a22', 15, 5, 14, 2);
    for (let i = 0; i < 6; i++) { p.E('#8a7a5a', 4 + i * 7, 42, 4, 2.5); p.E('#a8987a', 4 + i * 7, 41, 3, 1.5); }   // sandbags
  });
  T('c30_boom', 52, 40, p => { p.block('#5a5a62', 4, 26, 8, 14); for (let i = 0; i < 40; i++) p.R(((i / 5) | 0) % 2 ? RD : '#f4f4f0', 8 + i, 26 - i * 0.62, 2, 2); p.E('#3a3a42', 8, 27, 3, 3); });
  // steel tank traps, raked sand and a strip of wire
  T('c30_trap', 20, 16, p => { p.L('#4a4a52', 2, 14, 16, 3, 2); p.L('#4a4a52', 17, 14, 3, 3, 2); p.L('#6a6a74', 10, 2, 10, 15, 2); p.L('#8a8a94', 3, 13, 9, 4); });
  T('c30_wire', 48, 16, p => { for (let x = 0; x < 48; x += 12) { p.R('#3a3a42', x + 2, 2, 2, 14); } for (let x = 0; x < 48; x++) { p.R('#5a5a64', x, 5 + Math.round(Math.sin(x / 2) * 1.5), 1, 1); p.R('#5a5a64', x, 10 + Math.round(Math.cos(x / 2) * 1.5), 1, 1); } }, true);
  // the stretch of Wall that the co-op quest breaks: whole, cracked, badly
  // cracked, then knocked through. Same height and paint as the Wall beside it
  // (theWall in buildings.js) and as wide as the gap it fills.
  const slab = (key, stage) => T(key, 48, 40, p => {
    const { R } = p, face = '#d8d4c8';
    R('#b4b0a6', 0, 0, 48, 14); R(face, 0, 14, 48, 26);
    for (let i = 0; i < 60; i++) R(i % 2 ? '#c6c2b6' : '#e6e2d8', hash(i, 1) * 47, 18 + hash(i, 2) * 21);
    // two painted panels, a bird and a sun
    R('#2a78b0', 3, 19, 20, 17); R('#e8a828', 25, 19, 20, 17);
    R('#f4f4f0', 8, 27, 10, 3); R('#f4f4f0', 11, 23, 3, 4); R('#f4f4f0', 14, 25, 2, 2); R('#f4f4f0', 17, 26, 3, 2);
    R('#fff0a0', 32, 24, 6, 7); R('#fff0a0', 31, 25, 8, 5); for (const [x, y] of [[34, 21], [34, 33], [28, 27], [41, 27]]) R('#fff0a0', x, y, 2, 2);
    for (const x of [0, 23, 47]) R('#8a867c', x, 17, 1, 23);      // the joints between slabs
    R('#8a867c', 0, 9, 48, 9); R('#e8e4da', 0, 10, 48, 5); R('#ffffff', 0, 10, 48, 1); R('#b0aca2', 0, 15, 48, 2);   // the pipe
    R('#6a665e', 0, 38, 48, 2);
    // a crack is a jagged dark line with a lit lip under it
    const crack = pts => {
      for (let k = 1; k < pts.length; k++) {
        const [x0, y0] = pts[k - 1], [x1, y1] = pts[k], n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
        for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n; R('#f8f6ee', x + 1, y); R('#2a2630', x, y); }
      }
    };
    if (stage === 1 || stage === 2) {
      crack([[24, 28], [21, 24], [22, 21], [18, 17]]); crack([[24, 28], [28, 30], [27, 33], [31, 38]]); crack([[24, 28], [19, 30], [16, 29]]);
    }
    if (stage === 2) {
      crack([[24, 28], [27, 23], [33, 22], [35, 17], [39, 15]]); crack([[24, 28], [22, 33], [15, 34], [12, 39]]);
      crack([[19, 30], [11, 25], [6, 26], [1, 23]]); crack([[28, 30], [36, 31], [40, 35], [47, 34]]); crack([[22, 21], [26, 13], [24, 10]]);
      R('#2a2630', 22, 26, 5, 5); R('#2a2630', 23, 25, 3, 7); R('#f8f6ee', 27, 27, 1, 4);   // where the hammer lands
    }
    if (stage === 3) {
      // knocked through: clear the middle, leaving a ragged stump at each side
      const c = p.c;
      for (let y = 0; y < 40; y++) {
        const l = 7 + Math.round(hash(y >> 2, 4) * 6) - (y > 32 ? 2 : 0), r = 40 - Math.round(hash(y >> 2, 5) * 6) + (y > 32 ? 2 : 0);
        c.clearRect(l, y, r - l, 1);
        R('#6a665e', l - 2, y, 2, 1); R('#8a867c', r, y, 2, 1);
      }
      R('#8a5a3a', 11, 22, 5, 1); R('#8a5a3a', 33, 29, 6, 1); R('#8a5a3a', 12, 31, 3, 1);   // bent steel
      for (let i = 0; i < 16; i++) {   // the rubble
        const x = 8 + hash(i, 6) * 30, y = 33 + hash(i, 7) * 5, w = 2 + Math.round(hash(i, 8) * 4);
        R('#6a665e', x, y + 1, w, 2); R(i % 5 === 0 ? '#2a78b0' : i % 7 === 0 ? '#e8a828' : '#c8c4b8', x, y, w, 2); R('#eeeae0', x, y, w, 1);
      }
    }
  }, true);
  ['c30_slab', 'c30_slab_hit', 'c30_slab_hit2', 'c30_slab_open'].forEach((key, i) => slab(key, i));
  // a West Berlin street lamp and a newspaper kiosk, a little boxy car
  T('c30_oldlamp', 14, 52, p => { p.R('#2a2a34', 6, 12, 2, 38); p.R('#4a4a58', 6, 12, 1, 38); p.R('#2a2a34', 3, 10, 8, 2); p.block('#2a2a34', 4, 2, 6, 3); p.R('#ffe6a0', 4, 5, 6, 5); p.R('#2a2a34', 6, 5, 1, 5); p.block('#2a2a34', 4, 48, 6, 4); });
  T('c30_kiosk', 40, 46, p => {
    const { R } = p;
    p.cast(4, 44, 32, 3);
    p.block('#3a6a5a', 4, 14, 32, 30); p.block('#2a4a40', 2, 8, 36, 7); R(BR, 2, 8, 36, 1);
    glass(p, 8, 17, 24, 11, true, 6);
    for (let i = 0; i < 6; i++) { R(i % 2 ? PA : '#d8d0b8', 7 + i * 4, 30, 3, 6); R('#3a3a44', 8 + i * 4, 31, 1, 1); R(RD, 7 + i * 4, 34, 3, 1); }
    p.block('#2a4a40', 4, 38, 32, 6);
  });
  T('c30_car', 44, 28, p => {
    const { R, A, E } = p;
    E(SHD, 22, 25, 20, 3, 0.35);
    p.block('#7a9ab8', 4, 12, 36, 10); p.block('#8aaac8', 10, 5, 22, 8);
    R('#2a3a5a', 12, 6, 8, 6); R('#2a3a5a', 22, 6, 8, 6); A('#cfe8ff', 0.4, 12, 6, 3, 2);
    E('#1a1a22', 11, 22, 4, 4); E('#1a1a22', 33, 22, 4, 4); E('#8a8a94', 11, 22, 1.5, 1.5); E('#8a8a94', 33, 22, 1.5, 1.5);
    R('#ffe6a0', 38, 14, 2, 2); R(RD, 4, 14, 1, 2);
  });
  // hammer sparks and a bottle of fizz for the party on the Wall
  T('c30_spark', 4, 4, ({ R }) => { R('#fff4c0', 1, 0, 1, 4); R('#fff4c0', 0, 1, 4, 1); R('#ffffff', 1, 1, 1, 1); }, true);
  T('c30_chips', 26, 12, p => { for (let i = 0; i < 14; i++) { const x = 2 + hash(i, 1) * 22, y = 2 + hash(i, 2) * 8; p.R(['#c8c8c0', '#e84a6a', '#3ab0e0', '#f2d040'][i % 4], x, y, 2, 2); p.R(SHD, x + 1, y + 2, 2, 1); } }, true);
  T('c30_sand', 30, 14, p => { for (let i = 0; i < 5; i++) p.R('#b8a888', 2, 2 + i * 2.5, 26, 1); }, true);
}

// ---------------------------------------------------------------- Moscow, 1990 to 1991
// Late summer going into autumn: the coup came in August 1991, so no snow.
// Wet cobbles after rain, birches just starting to turn.

function paintMoscow(T) {
  // the new burger restaurant: red and yellow, warm light, a queue outside (the queue is people)
  // the co-op kitchen props: a grill, a pass counter, a tray of food
  T('c30_patty', 10, 6, p => { p.E('#6a3a22', 5, 3, 4.5, 2.5); p.E('#8a5232', 4, 2, 2.5, 1.2); });
  T('c30_burnt', 10, 6, p => { p.E('#1c1414', 5, 3, 4.5, 2.5); p.E('#3a2a24', 4, 2, 2, 1); });
  T('c30_burger', 12, 10, p => { p.E('#d89a4a', 6, 3, 5.5, 3); p.R('#4a8a3a', 1, 5, 10, 1); p.R('#6a3a22', 1, 6, 10, 2); p.E('#c88a3a', 6, 8, 5.5, 1.5); p.R('#fff0c0', 4, 1, 1, 1); p.R('#fff0c0', 7, 2, 1, 1); });
  // a newsstand selling papers that could now print more (glasnost)
  T('c30_news', 40, 44, p => {
    const { R, A } = p;
    p.cast(4, 42, 32, 3);
    p.block('#4a6a8a', 4, 16, 32, 26); p.roof('#2a4a6a', 0, 6, 40, 11, 0.9);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { R(PA, 7 + i * 7, 20 + j * 9, 5, 7); R(INK, 8 + i * 7, 21 + j * 9, 3, 1); R('#8a8a94', 8 + i * 7, 23 + j * 9, 3, 1); R(i % 2 ? RD : INK, 8 + i * 7, 25 + j * 9, 2, 1); }
    A('#ffd89a', 0.2, 4, 16, 32, 10);
  });
  // August 1991: a tank stopped in the street, a barricade of whatever was at hand
  T('c30_barricade', 64, 30, p => {
    const { R, E } = p;
    E(SHD, 32, 27, 30, 3, 0.35);
    for (let i = 0; i < 9; i++) { const x = 2 + i * 7, y = 14 + hash(i, 1) * 6; p.block(['#6a4a32', '#5a5a62', '#7a3a2a', '#4a4a52'][i % 4], x, y, 9, 28 - y); }
    R('#3a3a44', 6, 8, 46, 3); R('#5a5a66', 6, 8, 46, 1);
    for (let i = 0; i < 5; i++) E('#2a2a30', 8 + i * 11, 22, 4, 4);
    R('#8a6a3a', 50, 2, 2, 20); R(PA, 52, 3, 10, 6); R(RD, 52, 6, 10, 1);
  });
  // birches, a dark fir, a puddle and a street lamp
  T('c30_birch', 40, 76, p => {
    const { R, E } = p;
    E(SHD, 22, 72, 14, 3, 0.35);
    R('#e8e8e0', 17, 22, 6, 52); R('#ffffff', 17, 22, 2, 52); R('#9a9a94', 22, 22, 1, 52);
    for (let y = 26; y < 72; y += 6) R('#2a2a30', 18 + (y % 4), y, 3, 1);
    for (let i = 0; i < 16; i++) { const x = 6 + hash(i, 2) * 28, y = 4 + hash(i, 3) * 26; E(i % 4 ? '#5a8a3a' : '#c8a43a', x, y, 5, 4); E(i % 4 ? '#7aaa4a' : '#e8c858', x - 1, y - 1, 2.5, 2); }
  });
  T('c30_fir', 40, 74, p => {
    const { R, E } = p;
    E(SHD, 22, 70, 15, 3, 0.4);
    R('#3a2a22', 18, 58, 4, 14);
    for (let j = 0; j < 5; j++) { const y = 8 + j * 11, w = 6 + j * 3.5; for (let k = 0; k < 12; k++) R(k < 4 ? '#2e5a46' : '#1e4234', 20 - w * (k / 12) - 0, y + k, w * 2 * (k / 12) + 1, 1); R('#3e7a5a', 20 - w * 0.6, y + 2, w * 0.5, 1); }
  });
  // a puddle that holds the lamplight
  T('c30_puddle', 40, 12, p => { p.E('#1c2236', 20, 6, 19, 5, 0.8); p.E('#3a4a6a', 18, 5, 14, 3, 0.7); p.E('#ffd89a', 14, 5, 4, 1.2, 0.6); }, true);
  T('c30_lamp_m', 14, 54, p => { p.R('#2a2e3a', 6, 10, 2, 42); p.R('#4a5060', 6, 10, 1, 42); p.R('#2a2e3a', 2, 8, 10, 2); p.R('#ffe6a0', 3, 10, 3, 3); p.R('#ffe6a0', 8, 10, 3, 3); p.block('#2a2e3a', 4, 50, 6, 4); });
  // a toppled statue's empty plinth, for the Baltic story
  T('c30_plinth', 30, 40, p => { p.cast(2, 38, 26, 3); p.block('#8a8a86', 4, 14, 22, 24); p.grain('#8a8a86', 5, 15, 20, 22, 0.15, 8); p.block('#9a9a96', 2, 10, 26, 5); p.R('#5a5a58', 10, 6, 3, 5); p.R('#5a5a58', 17, 7, 3, 4); });
  T('c30_leaf', 3, 3, ({ R }) => { R('#e8c858', 0, 1, 3, 1); R('#c8a43a', 1, 0, 1, 3); }, true);
}

// ---------------------------------------------------------------- Guatemala City, after 1996

function paintGuatemala(T) {
  // the cathedral front: pale stone, two bell towers, warm doors
  // the church commission's office: a long low building, a lit window, a telex inside
  T('c30_office', 96, 64, p => {
    const { R, A } = p;
    p.cast(4, 60, 88, 4);
    p.wall('#c8d0b8', 4, 22, 88, 38);
    p.roof('#a85a3a', 0, 8, 96, 16, 0.9);
    p.window(14, 30, 12, 14, true); p.window(70, 30, 12, 14, false);
    p.door(40, 34, 14, 26, '#3a5a6a');
    R(PA, 34, 26, 26, 5); R(INK, 36, 27, 22, 1); R('#8a8a94', 36, 29, 16, 1);
    A('#ffd89a', 0.3, 12, 46, 16, 14);
  });
  T('c30_telex', 30, 30, p => { p.cast(2, 28, 26, 2); p.block('#5a6a5a', 2, 14, 26, 12); p.block('#6a7a6a', 4, 8, 22, 7); p.R('#2a2a30', 6, 10, 18, 3); for (let i = 0; i < 12; i++) p.R(i % 2 ? '#e8e0c8' : '#c8c0a8', 5 + i * 2 - (i % 2), 17 + (i % 3), 1, 1); p.R(PA, 10, 1, 10, 9); for (let y = 2; y < 9; y += 2) p.R(INK, 11, y, 7 - (y % 3), 1); });
  // a board of photographs of the missing, with flowers below
  T('c30_photos', 56, 48, p => {
    const { R, E } = p;
    p.cast(2, 46, 52, 3);
    R('#5a3a28', 6, 40, 3, 6); R('#5a3a28', 46, 40, 3, 6);
    p.block('#8a6a4a', 2, 4, 52, 38);
    for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) { const x = 6 + i * 9, y = 8 + j * 11; R(PA, x, y, 7, 9); E(['#a87a5a', '#7a5a42', '#c8a080'][(i + j) % 3], x + 3.5, y + 3.5, 2, 2); R('#4a4a4a', x + 1, y + 5, 5, 3); }
    for (let i = 0; i < 9; i++) E(['#ffffff', '#e84a6a', '#f2d040', '#c84a9a'][i % 4], 6 + i * 5.5, 44, 2.4, 2);
  });
  // candles in a row: the glow is added by world.js
  T('c30_candles', 30, 12, p => { for (let i = 0; i < 6; i++) { const x = 2 + i * 5, h = 4 + (i % 3) * 2; p.R('#f4ecd8', x, 11 - h, 3, h); p.R('#fff4c0', x + 1, 9 - h, 1, 2); p.R('#ff9a3a', x + 1, 10 - h, 1, 1); } p.R(SHD, 0, 11, 30, 1); }, true);
  T('c30_bus', 76, 40, p => {
    const { R, A, E } = p;
    E(SHD, 38, 36, 36, 4, 0.4);
    p.block('#e84a3a', 2, 10, 72, 22); R('#f2d040', 2, 22, 72, 3); R('#3a8a5a', 2, 26, 72, 2);
    for (let x = 6; x < 66; x += 10) glass(p, x, 13, 8, 7, x % 20 === 6, x);
    R('#5a5a62', 4, 2, 68, 8); for (let i = 0; i < 5; i++) p.block(['#8a6a4a', '#4a6a8a', '#c8a060', '#6a4a6a', '#5a7a4a'][i], 8 + i * 13, 0, 10, 6);   // bags tied on the roof
    E('#1a1a22', 16, 32, 5, 5); E('#1a1a22', 60, 32, 5, 5); E('#8a8a94', 16, 32, 2, 2); E('#8a8a94', 60, 32, 2, 2);
    R('#ffe6a0', 72, 24, 2, 2);
  });
}

// ---------------------------------------------------------------- New York, 2001 to 2008

function paintNewYork(T) {
  // a firehouse with its big red doors open
  T('c30_firehouse', 80, 92, p => {
    const { R, A } = p;
    p.cast(4, 88, 72, 4);
    p.bricks('#9a4a3a', 4, 10, 72, 78);
    for (const x of [12, 34, 56]) p.window(x, 18, 12, 12, x === 34);
    R('#2a1e1a', 10, 48, 60, 40); R('#c8262c', 12, 50, 26, 38); R('#c8262c', 42, 50, 26, 38);
    for (let y = 54; y < 86; y += 8) { R('#e84a3a', 12, y, 26, 1); R('#e84a3a', 42, y, 26, 1); }
    glass(p, 16, 54, 18, 6, true, 2); glass(p, 46, 54, 18, 6, true, 3);
    R(PA, 22, 40, 36, 6); R(BR, 24, 42, 32, 2);
    p.block('#c8c0b4', 0, 6, 80, 5);
    for (let i = 0; i < 4; i++) R(i % 2 ? '#ffffff' : RD, 30 + i * 6, 2, 5, 4);   // a flag strip
    A('#ffd89a', 0.2, 10, 78, 60, 10);
  });
  // the memorial fence: wire mesh hung with flowers, candles, flags and notes
  T('c30_memorial', 96, 40, p => {
    const { R, A, E } = p;
    E(SHD, 48, 37, 46, 3, 0.35);
    for (let x = 2; x < 96; x += 12) R('#6a6a74', x, 4, 2, 34);
    R('#8a8a94', 2, 4, 94, 1); R('#8a8a94', 2, 20, 94, 1);
    for (let x = 2; x < 94; x += 3) for (let y = 5; y < 36; y += 3) A('#9a9aa4', 0.45, x + (y % 6 ? 1 : 0), y, 1, 1);
    for (let i = 0; i < 18; i++) { const x = 4 + hash(i, 1) * 86, y = 6 + hash(i, 2) * 22; R(i % 3 ? PA : '#ffe6a0', x, y, 5, 6); R('#8a8a94', x + 1, y + 2, 3, 1); }
    for (let i = 0; i < 24; i++) E(['#ffffff', '#e84a6a', '#f2d040', '#c84a9a', RD][i % 5], 3 + i * 3.8, 33 + (i % 2), 2, 2);
    for (const x of [20, 58, 84]) { R('#5a3a28', x, 8, 1, 14); for (let k = 0; k < 4; k++) R(k % 2 ? '#ffffff' : RD, x + 1, 8 + k, 8, 1); R('#2a3a8a', x + 1, 8, 4, 2); }
  });
  // a construction crane over the cleared site, seen from the street
  T('c30_crane', 60, 120, p => { const { R, L } = p; for (let y = 10; y < 118; y += 8) { L('#e8b84a', 24, y, 32, y + 8); L('#e8b84a', 32, y, 24, y + 8); } R('#c89a3a', 23, 10, 2, 108); R('#c89a3a', 32, 10, 2, 108); R('#c89a3a', 0, 8, 60, 3); R('#8a8a94', 50, 11, 1, 40); R('#3a3a44', 46, 50, 9, 5); R('#ff3a3a', 0, 6, 2, 2); R('#ff3a3a', 58, 6, 2, 2); });
  // a bank front with a ticker that runs red in 2008
  // tall glass towers for the skyline behind
  T('c30_tower_ny', 48, 130, p => { const { R, A } = p; R('#2a3452', 4, 6, 40, 124); for (let x = 6; x < 42; x += 5) for (let y = 10; y < 126; y += 6) R(hash(x, y, 4) < 0.35 ? '#ffd88a' : '#3a4a6a', x, y, 3, 4); A('#8ab0e0', 0.2, 4, 6, 10, 124); R('#4a5476', 4, 4, 40, 3); });
  T('c30_taxi', 44, 26, p => {
    const { R, E } = p;
    E(SHD, 22, 23, 21, 3, 0.4);
    p.block('#f2c43a', 2, 11, 40, 10); p.block('#f4d050', 10, 4, 24, 8);
    R('#2a3a5a', 12, 5, 9, 6); R('#2a3a5a', 23, 5, 9, 6); R('#ffffff', 18, 1, 8, 3); R('#14141a', 2, 16, 40, 1);
    E('#1a1a22', 11, 21, 4, 4); E('#1a1a22', 33, 21, 4, 4);
    R('#ffe6a0', 40, 13, 2, 2); R(RD, 2, 13, 1, 2);
  });
  T('c30_hydrant', 12, 18, p => { p.block('#c8262c', 3, 5, 6, 12); p.E('#c8262c', 6, 5, 3, 2); p.R('#e84a3a', 1, 9, 10, 2); p.R(SHD, 2, 17, 9, 1); });
  T('c30_subway', 44, 30, p => { const { R } = p; p.cast(2, 28, 40, 2); R('#2a6a3a', 4, 4, 2, 22); R('#2a6a3a', 38, 4, 2, 22); R('#14141a', 6, 14, 32, 14); for (let i = 0; i < 5; i++) R('#5a5a64', 8 + i * 1, 16 + i * 2, 28 - i * 2, 1); R('#2a6a3a', 2, 2, 40, 3); R('#ffffff', 16, 0, 12, 2); p.E('#7aff8a', 4, 2, 2, 2); p.E('#7aff8a', 40, 2, 2, 2); });
  T('c30_streettree', 48, 70, p => {
    const { R, E } = p; E(SHD, 27, 66, 15, 3, 0.35);
    for (let y = 34; y < 66; y++) { R('#5a4434', 22, y, 5, 1); R('#8a6c52', 22, y, 1, 1); R('#3a2a22', 26, y, 1, 1); if (hash(y, 3) < 0.4) R('#3a2a22', 23 + (y % 3), y, 1, 2); } R('#5a4434', 17, 34, 6, 2); R('#5a4434', 26, 32, 6, 2);
    R('#2a2e3a', 12, 62, 24, 1); for (let x = 12; x <= 36; x += 3) R('#2a2e3a', x, 58, 1, 8);   // the little iron guard round it
    const crown = [[24, 22, 17], [12, 26, 10], [36, 26, 10], [17, 13, 10], [31, 12, 10], [24, 30, 13]];
    for (const [x, y, r] of crown) E('#1e4030', x + 1, y + 2, r, r * 0.82); for (const [x, y, r] of crown) E('#35663c', x, y, r - 1, (r - 1) * 0.8);
    for (let i = 0; i < 150; i++) { const a = hash(i, 4) * 6.283, d = Math.sqrt(hash(i, 5)), x = 24 + Math.cos(a) * d * 20, y = 20 + Math.sin(a) * d * 15, l = (x - 24) * 0.02 + (y - 18) * 0.05 + hash(i, 6) * 0.8 - 0.4; R(l < -0.45 ? '#9ac464' : l < 0.1 ? '#5a944a' : '#27502f', x, y, 3, 2); if (l < -0.45) R('#c8e08a', x, y, 1, 1); }
  });
  T('c30_lamp_ny', 16, 60, p => { p.R('#2a3a2a', 6, 8, 3, 50); p.R('#4a5a4a', 6, 8, 1, 50); p.R('#2a3a2a', 6, 6, 9, 2); p.R('#ffe6a0', 11, 8, 4, 2); p.block('#2a3a2a', 4, 56, 7, 4); });
  T('c30_cart', 34, 34, p => { const { R, E } = p; E(SHD, 18, 31, 15, 3, 0.35); p.block('#c8c8d0', 4, 16, 26, 12); R('#2a7ab0', 2, 4, 30, 4); R('#f2d040', 2, 4, 30, 1); R('#8a8a94', 6, 8, 1, 8); R('#8a8a94', 28, 8, 1, 8); E('#2a2a30', 9, 29, 3, 3); E('#2a2a30', 25, 29, 3, 3); });
  // a protest placard, a coffee cup, steam out of the street
  T('c30_sign', 20, 26, p => { p.R('#6a4a32', 9, 12, 2, 14); p.block(PA, 0, 0, 20, 13); p.R(RD, 3, 3, 14, 2); p.R(INK, 3, 7, 10, 1); p.R(INK, 3, 9, 13, 1); });
  T('c30_steam', 16, 16, p => { p.E('#e8eef8', 8, 8, 7, 7, 0.45); p.E('#ffffff', 7, 7, 4, 4, 0.4); }, true);
}

// ---------------------------------------------------------------- small things, effects, the boss

function paintSmall(T) {
  T('c30_goal', 12, 12, ({ R, E }) => { E('#ffe6a0', 6, 6, 5.5, 5.5, 0.35); R(LT, 5, 1, 2, 7); R(LT, 2, 4, 8, 2); R('#ffffff', 5, 9, 2, 2); }, true);
  T('c30_light', 64, 64, p => { for (let r = 32; r > 0; r -= 2) p.E('#ffffff', 32, 32, r, r, 0.06); }, true);
  T('c30_beam', 40, 120, p => { for (let y = 0; y < 120; y++) { const w = 3 + y * 0.28; p.A('#f4f8ff', 0.07 + 0.08 * (1 - y / 120), 20 - w / 2, y, w, 1); } }, true);
  T('c30_glow', 24, 24, p => { for (let r = 12; r > 0; r -= 1.5) p.E('#ffd89a', 12, 12, r, r, 0.1); }, true);
  T('c30_puff', 12, 12, p => { p.E('#e8e4dc', 6, 6, 5, 5, 0.6); p.E('#ffffff', 5, 5, 2.5, 2.5, 0.6); }, true);
  T('c30_ring', 40, 40, p => { for (let a = 0; a < 6.283; a += 0.08) { p.R('#ffe6a0', 20 + Math.cos(a) * 18, 20 + Math.sin(a) * 18, 2, 2); } }, true);
  T('c30_note', 10, 12, p => { p.R(PA, 0, 0, 10, 12); for (let y = 2; y < 11; y += 2) p.R('#8a8a94', 1, y, 7 - (y % 3), 1); p.R(RD, 0, 0, 10, 1); });
  // flags of the summit: the moving cloth is drawn by world.js in these colours
  T('c30_flagcloth', 18, 12, p => { for (let i = 0; i < 3; i++) p.R(['#3a5ab0', '#ffffff', RD][i], i * 6, 0, 6, 12); p.A('#ffffff', 0.25, 0, 0, 18, 2); }, true);
  // a tide surge drop and a sandbag for the dike game
  T('c30_clay', 16, 10, p => { p.block('#8a6a4a', 0, 1, 16, 9); p.grain('#8a6a4a', 1, 2, 14, 7, 0.3, 4); p.R('#5a8a3a', 0, 0, 16, 2); });
  T('c30_wave', 16, 10, p => { p.E('#2a6ab0', 8, 6, 8, 4); p.E('#5a9ad8', 6, 4, 5, 2); p.R('#e8f4ff', 3, 2, 6, 1); }, true);
  // bullets of the Rift Storm
  T('c30_b_drop', 8, 12, p => { p.E('#7ac8ff', 4, 8, 3.5, 3.5); p.R('#7ac8ff', 3, 1, 2, 6); p.R('#e8f8ff', 3, 6, 1, 2); });
  T('c30_b_wave', 16, 8, p => { p.E('#2a6ab0', 8, 5, 8, 3); p.R('#e8f4ff', 2, 2, 12, 1); });
  T('c30_b_bolt', 8, 14, p => { p.L('#fff4a0', 5, 0, 2, 7, 2); p.L('#fff4a0', 2, 7, 6, 7, 2); p.L('#fff4a0', 6, 7, 3, 13, 2); });
  T('c30_b_map', 10, 10, p => { p.E('#245290', 5, 5, 4.5, 4.5); p.E('#4a8a4a', 4, 4, 2, 1.5); p.E('#4a8a4a', 7, 6, 1.5, 1.5); p.R('#ffffff', 3, 2, 1, 1); });
  // The Rift Storm: a storm cloud gathering everything this chapter was about,
  // a broken wall, rising water and a crack of a world map, round a red eye
  T('c30_storm', 72, 76, p => {
    const { R, A, E, L } = p;
    for (let i = 0; i < 26; i++) { const x = 8 + hash(i, 1) * 56, y = 6 + hash(i, 2) * 36; E(i % 3 ? '#3a3a5a' : '#4a4a6a', x, y, 10 + hash(i, 3) * 6, 7 + hash(i, 4) * 4); }
    for (let i = 0; i < 12; i++) { const x = 10 + hash(i, 5) * 52, y = 6 + hash(i, 6) * 14; E('#6a6a8a', x, y, 6, 3); }
    E('#1c1828', 36, 30, 13, 10); E('#c8262c', 36, 30, 8, 6); E('#ff7a5a', 35, 29, 4, 3); E('#ffffff', 34, 28, 1.5, 1.5);
    // a slab of the Wall caught in the cloud, graffiti and all
    p.block('#c8c8c0', 4, 34, 14, 22); E('#e84a6a', 9, 42, 3, 2); E('#3ab0e0', 13, 48, 3, 2);
    // a turning map fragment
    E('#245290', 60, 46, 9, 7); E('#4a8a4a', 58, 44, 3, 2); E('#4a8a4a', 63, 48, 2, 2);
    // water pours off the bottom, lightning cracks down
    for (let x = 12; x < 62; x += 3) { const h = 8 + hash(x, 7) * 16; R('#2a6ab0', x, 50, 2, h); A('#8ac8ff', 0.6, x, 50, 1, h); }
    E('#2a6ab0', 36, 70, 30, 5); E('#5a9ad8', 32, 69, 18, 2);
    L('#fff4a0', 22, 36, 18, 50, 2); L('#fff4a0', 18, 50, 24, 58, 2); L('#fff4a0', 50, 38, 54, 52, 2);
  });
}

// ---------------------------------------------------------------- minigame backgrounds

const BACKS = {
  square: ['#1c2240', '#8aa0c8', 'moscow'], table: ['#1c1a34', '#4a3a5a', 'hall'], dike: ['#2a4a6a', '#8ab0c8', 'sea'],
  bloc: ['#141a2e', '#3a2a4a', 'wall'], vote: ['#2a1a3a', '#c87a4a', 'plaza'], chains: ['#141828', '#3a4a6a', 'city'],
};
function paintBacks(scene) {
  Object.entries(BACKS).forEach(([key, [top, bot, kind]]) => tex(scene, 'c30_bg_' + key, 396, 218, p => {
    const { R, E, A } = p, a = rgb(top), b = rgb(bot);
    for (let y = 0; y < 218; y += 4) { const t = y / 218; R(hexOf(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t), 0, y, 396, 4); }
    const near = sh(top, -1.6), far = sh(top, -0.6);
    if (kind === 'moscow') {
      for (let i = 0; i < 9; i++) { const x = i * 46 - 4, h = 50 + hash(i, 2) * 40; R(far, x, 176 - h, 40, h); for (let y = 182 - h; y < 168; y += 12) for (let k = 0; k < 3; k++) A('#ffd58a', hash(i, y, k) < 0.45 ? 0.7 : 0.1, x + 5 + k * 12, y, 5, 6); }
      for (let i = 0; i < 140; i++) R('#ffffff', hash(i, 7) * 396, hash(i, 8) * 200, 1, 1);
    }
    if (kind === 'hall') { for (let x = 0; x < 396; x += 22) { R(far, x, 30, 2, 160); } for (let y = 40; y < 180; y += 30) R(far, 0, y, 396, 2); E('#245290', 198, 160, 150, 24, 0.5); E('#ffd89a', 198, 40, 120, 16, 0.12); }
    if (kind === 'sea') { E('#ffe8b0', 300, 50, 16, 16, 0.5); for (let y = 140; y < 218; y += 3) R(hexOf(42, 90 + y / 6, 150 + y / 4), 0, y, 396, 3); for (let x = 0; x < 396; x += 2) R('#6a5a3a', x, 120 + Math.round(4 * Math.sin(x / 30)), 2, 20); for (let x = 30; x < 396; x += 90) { R(near, x, 92, 3, 30); E('#d8d8d0', x + 1, 90, 12, 2); } }
    if (kind === 'wall') { R('#c8c8c0', 0, 120, 396, 56); E('#e8e8e0', 198, 120, 200, 5); for (let i = 0; i < 30; i++) E(['#e84a6a', '#3ab0e0', '#f2d040', '#5ac05a'][i % 4], hash(i, 2) * 396, 130 + hash(i, 3) * 40, 6 + hash(i, 4) * 10, 3 + hash(i, 5) * 6, 0.7); for (let i = 0; i < 5; i++) { const x = 40 + i * 80; A('#f4f8ff', 0.08, x - 20, 0, 40, 120); } }
    if (kind === 'plaza') { E('#ffd89a', 198, 90, 70, 60, 0.12); R(far, 130, 60, 136, 116); for (const x of [120, 250]) R(far, x, 40, 26, 136); E('#ffd89a', 198, 90, 10, 10, 0.6); for (let i = 0; i < 40; i++) E('#ffd89a', 20 + i * 9.4, 178, 1.5, 2, 0.8); }
    if (kind === 'city') for (let i = 0; i < 14; i++) { const x = i * 30 - 6, h = 60 + hash(i, 3) * 100; R(far, x, 176 - h, 26, h); for (let y = 182 - h; y < 168; y += 8) for (let k = 0; k < 3; k++) A('#ffd58a', hash(i, y, k) < 0.35 ? 0.65 : 0.1, x + 3 + k * 8, y, 4, 4); }
    R(near, 0, 176, 396, 42);
    A('#08060e', 0.45, 0, 0, 396, 218);
  }, true));
}

// ---------------------------------------------------------------- people

// a fur hat with flaps, a winter scarf, short hair, glasses, a hard hat, a woollen hat
const ushanka = col => (P, E, o, back, k) => { E(col, 11.5, 6, 6.6, 4.6, false, 9); P(sh(col, 0.8), 7, 3, 8, 1, true); P(col, 5, 9, 2, 6); P(col, 17, 9, 2, 6); };
const beanie = col => (P, E, o, back, k) => { E(col, 11.5, 6.5, 6, 4, false, 9); P(sh(col, -0.6), 6, 9, 12, 2); P(sh(col, 0.8), 10, 2, 3, 2, true); k.locks(); };
const short = col => (P, E, o, back, k) => { E(col, 11.5, 7, 5.8, 4.2, false, 9); if (back) P(col, 7, 9, 10, 4); };
const specs = (hair) => (P, E, o, back, k) => { E(hair, 11.5, 7, 5.8, 4.2, false, 9); if (back) P(hair, 7, 9, 10, 4); else { P('#14141a', 8, 12, 3, 2, true); P('#14141a', 13, 12, 3, 2, true); P('#14141a', 11, 12, 2, 1, true); } };
const firehat = (P, E, o, back, k) => { E('#2a2a30', 11.5, 6, 6.6, 4, false, 9); P('#2a2a30', 4, 9, 16, 2); if (!back) P(BR, 10, 4, 3, 3, true); };
const mitre = (P, E, o, back, k) => { E('#e8dcc4', 11.5, 5, 4.5, 5, false, 9); P('#e8dcc4', 8, 0, 7, 6); if (!back) P(BR, 11, 0, 1, 7, true); };

const micItem = (P) => { P('#3a3a44', 21, 12, 2, 4); P('#8a8a94', 21, 16, 1, 8); };
const signItem = (P) => { P('#6a4a32', 21, 6, 1, 20); P(PA, 18, 2, 7, 6); P(RD, 19, 3, 5, 1); };
const hammerItem = (P) => { P('#6a4a32', 21, 12, 1, 12); P('#8a8a94', 19, 10, 5, 3); };
const candleItem = (P) => { P('#f4ecd8', 21, 16, 2, 6); P('#ffd89a', 21, 14, 2, 2); };
const photoItem = (P) => { P(PA, 0, 17, 6, 7); P('#7a5a42', 1, 18, 4, 3); };
const cupItem = (P) => { P('#f4ecd8', 21, 18, 3, 4); P('#6a3a22', 21, 18, 3, 1); };
const trayItem = (P) => { P('#b83a2a', 0, 20, 7, 2); P('#d89a4a', 1, 17, 4, 3); };

const W_ = '#f4f2ec', GOLDC = '#f2b134';
export const CAST = {
  c30_captain: { skin: 'tan', tunic: '#e8882e', legs: '#2a3a5a', hat: 'cap', hatCol: '#22304a', beard: '#c8c4bc', old: true },
  c30_manager: { skin: 'fair', tunic: '#c8382e', legs: '#2a2a34', hat: 'cap', hatCol: '#c8382e', collar: '#ffd24a', sash: '#ffd24a' },
  // Paris summit
  c30_chair: { skin: 'fair', tunic: '#2a3a5a', legs: '#2a2a34', hat: specs('#8a8a8a'), collar: '#ffffff', sash: BR, item: 'book' },
  c30_scientist: { skin: 'brown', tunic: '#f4f2ec', legs: '#3a4a6a', hat: specs('#2a1c18'), collar: '#4aa88a', item: 'scroll' },
  c30_usdel: { skin: 'pale', tunic: '#2a2a3a', legs: '#2a2a3a', hat: short('#8a6a4a'), collar: '#ffffff', sash: '#2a3a8a', item: 'book' },
  c30_chinadel: { skin: 'tan', tunic: '#3a3a44', legs: '#2a2a34', hat: short('#14141a'), collar: '#ffffff', sash: RD, item: 'book' },
  c30_saudidel: { skin: 'tan', robe: '#f4f2ec', hat: 'scarf', hatCol: '#ffffff', beard: '#2a1c18', collar: '#ffffff', item: 'scroll' },
  c30_germandel: { skin: 'fair', robe: '#5a6a88', top: '#2a2a3a', hat: short('#c8a060'), collar: '#ffffff', item: 'book' },
  c30_dutchdel: { skin: 'fair', tunic: '#e8702a', legs: '#2a2a34', hat: short('#e8c870'), collar: '#ffffff', item: 'scroll' },
  c30_islanddel: { skin: 'dark', robe: '#2a8a8a', top: '#f4f2ec', hat: 'scarf', hatCol: GOLDC, collar: '#ffffff', item: 'scroll' },
  c30_reporter: { skin: 'tan', tunic: '#a89a7a', legs: '#4a4a54', hat: 'cap', hatCol: '#3a3a44', collar: W_, item: micItem },
  // Berlin
  c30_berliner: { skin: 'fair', tunic: '#5a4a6a', legs: '#2a3a5a', hat: beanie('#c8262c'), collar: '#e8e0d0', item: hammerItem },
  c30_pole: { skin: 'fair', tunic: '#6a5a4a', legs: '#3a3a44', hat: short('#6a4a2a'), moustache: '#5a3a22', sash: '#c8262c', item: 'scroll' },
  c30_hungarian: { skin: 'fair', robe: '#4a6a4a', top: '#e8e0d0', hat: 'scarf', hatCol: '#c8262c', item: 'book' },
  c30_czech: { skin: 'fair', tunic: '#3a3a44', legs: '#2a2a34', hat: short('#5a4a3a'), beard: '#5a4a3a', collar: '#ffffff', item: 'book' },
  c30_bulgarian: { skin: 'fair', tunic: '#5a5a4a', legs: '#3a3a34', hat: ushanka('#4a3a2a'), item: 'scroll' },
  c30_guard: { skin: 'fair', tunic: '#5a6650', legs: '#4a5440', hat: 'helmet', boots: '#14141a' },
  c30_crowd_w: { skin: 'tan', tunic: '#3a6ab0', legs: '#2a2a34', hat: beanie('#f2d040'), item: signItem },
  c30_crowd_e: { skin: 'fair', robe: '#8a5a7a', top: '#5a4a5a', hat: 'longhair', collar: '#e8e0d0', item: candleItem },
  // Moscow
  c30_gorbachev: { skin: 'fair', tunic: '#3a3a44', legs: '#2a2a34', hat: 'bald', collar: '#ffffff', sash: '#5a3a5a', item: 'book' },
  c30_yeltsin: { skin: 'fair', tunic: '#4a4a54', legs: '#2a2a34', hat: short('#e8e8e8'), collar: '#ffffff', sash: '#3a5ab0', item: micItem },
  c30_farmer: { skin: 'fair', tunic: '#6a5a3a', legs: '#4a4a3a', hat: ushanka('#5a4a3a'), beard: '#8a6a4a', boots: '#2a1c18', item: 'staff' },
  c30_economist: { skin: 'fair', robe: '#6a4a5a', top: '#3a3a44', hat: specs('#3a2a22'), collar: '#ffffff', item: 'book' },
  c30_latvian: { skin: 'fair', robe: '#7a2a3a', top: '#f4f2ec', hat: beanie('#7a2a3a'), collar: '#ffffff', item: signItem },
  c30_cook: { skin: 'fair', tunic: '#c8262c', legs: '#2a2a34', hat: 'cap', hatCol: '#f2d040', collar: '#f2d040', item: trayItem },
  c30_muscovite: { skin: 'fair', tunic: '#5a4a3a', legs: '#3a3a44', hat: ushanka('#3a2a22'), item: 'book' },
  c30_babushka: { skin: 'fair', robe: '#4a3a5a', hat: 'scarf', hatCol: '#c84a6a', collar: '#e8e0d0' },
  c30_soldier: { skin: 'fair', tunic: '#5a6650', legs: '#4a5440', hat: ushanka('#5a6650'), boots: '#14141a' },
  // Guatemala
  c30_activist: { skin: 'brown', robe: '#2a4fa8', top: '#c8262c', hat: 'longhair', collar: GOLDC, item: 'scroll' },
  c30_gerardi: { skin: 'tan', robe: '#2a2a2a', hat: specs('#d8d8d8'), collar: '#ffffff', sash: '#8a2a5a', item: 'book' },
  c30_investigator: { skin: 'tan', tunic: '#e8e0d0', legs: '#3a3a44', hat: short('#2a1c18'), moustache: '#2a1c18', item: 'scroll' },
  c30_mother: { skin: 'brown', robe: '#c8262c', top: '#2a4fa8', hat: 'longhair', collar: GOLDC, item: photoItem },
  c30_elder: { skin: 'brown', tunic: '#e8e0c8', legs: '#e8e0c8', hat: 'brim', hatCol: '#d8c080', sash: '#c8262c', item: 'staff' },
  c30_son: { skin: 'brown', tunic: '#4aa88a', legs: '#3a4a6a', hat: 'cap', hatCol: '#c8262c', item: photoItem },
  c30_traveler: { skin: 'tan', tunic: '#7a6a4a', legs: '#3a4a6a', hat: 'cap', hatCol: '#3a3a44', item: 'staff' },
  c30_voter: { skin: 'tan', robe: '#e8602a', top: W_, hat: 'longhair', collar: '#ffffff', item: 'scroll' },
  // New York
  c30_neighbor: { skin: 'dark', tunic: '#3a5a8a', legs: '#2a2a34', hat: beanie('#2a2a34'), item: cupItem },
  c30_firefighter: { skin: 'fair', tunic: '#3a3a30', legs: '#3a3a30', hat: firehat, sash: '#f2d040', boots: '#14141a' },
  c30_protester: { skin: 'tan', robe: '#8a3a5a', top: '#e8e0d0', hat: 'longhair', collar: W_, item: signItem },
  c30_banker: { skin: 'pale', tunic: '#2a2a34', legs: '#2a2a34', hat: short('#5a4a3a'), collar: '#ffffff', sash: RD, item: 'book' },
  c30_jobless: { skin: 'brown', tunic: '#6a6a74', legs: '#3a4a6a', hat: 'cap', hatCol: '#5a5a64', item: 'scroll' },
  c30_veteran: { skin: 'tan', tunic: '#6a6a4a', legs: '#4a4a3a', hat: short('#2a1c18'), boots: '#3a2a1c', item: 'book' },
  c30_visitor: { skin: 'fair', robe: '#3a6a8a', top: '#f4f2ec', hat: 'scarf', hatCol: '#3a5ab0', item: 'book' },
  c30_vendor: { skin: 'tan', tunic: '#f4f2ec', legs: '#3a3a44', hat: 'cap', hatCol: '#2a7ab0', moustache: '#2a1c18', item: cupItem },
  // the bishop's ceremonial mitre is kept for the cutscene only
  c30_bishop_c: { skin: 'tan', robe: '#f4ecd8', hat: mitre, collar: BR, sash: '#8a2a5a', item: 'staff' },
};
// Walking figures that match the dialogue faces (sex, age, skin, headwear).
Object.assign(CAST, {
  c30_nightguard: { skin: 'tan', tunic: '#5a3a4a', legs: '#3a3a44', hat: 'cap', hatCol: '#3a3a44', beard: '#2a1c18' },
  c30_firstcustomer: { skin: 'fair', tunic: '#3a3a4a', legs: '#3a3a44', hat: 'cap', hatCol: '#3a2a22', hair: '#2a1c18' },
  c30_businessreporter: { skin: 'dark', robe: '#a89a7a', hat: 'longhair', hair: '#1a1018', collar: '#f4f0e8' },
  c30_reporter: { skin: 'tan', robe: '#a89a7a', hat: 'longhair', hair: '#3a2018', sash: '#5c4830' },
  c30_womanbythewindow: { skin: 'fair', robe: '#8a6a8a', hat: 'longhair', hair: '#c8c4cc', old: true },
  c30_counterworker: { ...CAST.c30_cook, beard: undefined, moustache: undefined, tresses: '#d8b060' },
  c30_loanofficer: { skin: 'fair', robe: '#3a4a6a', hat: 'longhair', hair: '#b8582a', collar: '#f4f0e8' },
  c30_caseworker: { skin: 'tan', robe: '#4a7a6a', hat: 'longhair', hair: '#3a2018', collar: '#f4f0e8' },
  c30_factoryeconomist: { ...CAST.c30_economist, beard: undefined, moustache: undefined, tresses: '#8a3a22' },
  c30_factoryplanner: { skin: 'fair', tunic: '#4a4a52', legs: '#3a3a44', hat: 'bald', old: true },
  c30_oldfactoryworker: { ...CAST.c30_elder, skin: 'fair', old: true },
  c30_villagegrandfather: { ...CAST.c30_elder, old: true },
  c30_scientist: { ...CAST.c30_scientist, beard: undefined, moustache: undefined, tresses: '#1a1018', skin: 'brown' },
  c30_chair: { ...CAST.c30_chair, old: true },
  c30_gorbachev: { ...CAST.c30_gorbachev, old: true },
  c30_yeltsin: { ...CAST.c30_yeltsin, old: true },
  c30_babushka: { ...CAST.c30_babushka, old: true },
  c30_gerardi: { ...CAST.c30_gerardi, old: true },
  c30_jobless: { ...CAST.c30_jobless, old: true },
  c30_mother: { ...CAST.c30_mother, old: true }
});

export function paintArt(scene) {
  for (const k in BUILDINGS) facadeTex(scene, k, ...BUILDINGS[k]);   // drawn first, so they stand in for the older pictures below
  const T = (key, w, h, f, noLine) => tex(scene, key, w, h, f, noLine);
  paintProps(T); paintSummit(T); paintBerlin(T); paintMoscow(T); paintGuatemala(T); paintNewYork(T); paintSmall(T);
  paintBacks(scene);
  paintPeople(scene, CAST);
}

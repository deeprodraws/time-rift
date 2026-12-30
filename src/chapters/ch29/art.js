// Chapter 29 art: occupied Tokyo, shelled Quemoy, a Korean shipyard, a
// people's commune, Beijing's Gate of Heavenly Peace and the highlands at
// Dien Bien Phu, painted in code at boot (no image files).
//
// PALETTE (red banners, rice terraces, new skylines):
//   banner red #c8302c   terrace green #6a9a4a   ship steel #5a6a7a
//   new concrete #b8b0a0   and the one light: lamp amber #ffd27a
// Light comes from the top left. Buildings cast a soft shadow to the lower
// right. A soft warm grade (fade below) ties each picture to the chapter.
// Ground and walls are painted in world.js.
import { paintPeople } from '../../core/people.js';
import { tex as coreTex } from '../../core/paintkit.js';
import { BUILDINGS } from './buildings.js';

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
  c.fillStyle = '#120a18';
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
  p.cast = (x, y, ww, hh) => { E('#1a0c2a', x + ww / 2 + 4, y, ww / 2 + 2, hh, 0.22); E('#1a0c2a', x + ww / 2 + 3, y, ww / 2 - 4, hh * 0.7, 0.16); };
  p.wall = (col, x, y, ww, hh) => {
    p.block(col, x, y, ww, hh); p.grain(col, x + 1, y + 1, ww - 2, hh - 2, 0.1, 3);
    A('#1a0c2a', 0.35, x, y, ww, 3); A('#1a0c2a', 0.18, x, y + 3, ww, 2);
    A('#1a0c2a', 0.14, x + Math.round(ww * 0.78), y, Math.round(ww * 0.22), hh);
  };
  p.bricks = (col, x, y, ww, hh) => {
    p.block(col, x, y, ww, hh);
    for (let j = 0; j < hh - 1; j += 4) {
      R(sh(col, -0.9), x + 1, y + j + 3, ww - 2, 1);
      for (let i = (j / 4) % 2 ? 3 : 7; i < ww - 1; i += 8) { R(sh(col, -0.9), x + i, y + j, 1, 3); A('#fff0d0', 0.14, x + i + 1, y + j, 3, 1); }
    }
    A('#1a0c2a', 0.3, x, y, ww, 3);
  };
  // a sloped roof with rows of slates
  p.roof = (col, x, y, ww, hh, top = 0.7) => {
    for (let j = 0; j < hh; j++) {
      const t = j / Math.max(1, hh - 1), inset = Math.round((1 - t) * ww * (1 - top) / 2);
      const base = t < 0.35 ? sh(col, 0.7) : t < 0.7 ? col : sh(col, -0.7);
      R(base, x + inset, y + j, ww - inset * 2, 1);
      if (j % 3 === 2) R(sh(base, -0.9), x + inset, y + j, ww - inset * 2, 1);
      else for (let i = x + inset + ((j / 3 | 0) % 2) * 3 + 2; i < x + ww - inset - 1; i += 6) R(sh(base, -0.8), i, y + j);
      A('#1a0c2a', 0.25, x + ww - inset - Math.round(ww * 0.16), y + j, Math.round(ww * 0.16), 1);
    }
    R(sh(col, -1.3), x, y + hh - 1, ww, 1);
  };
  p.window = (x, y, ww = 8, hh = 11, lit = false) => {
    R('#4a3226', x - 1, y - 1, ww + 2, hh + 2);
    R(lit ? '#ffd98a' : '#3a5070', x, y, ww, hh);
    A('#ffffff', 0.4, x, y, 2, hh - 3); A('#1a0c2a', 0.3, x, y, ww, 2);
    R('#e8dcc0', x + (ww >> 1), y, 1, hh); R('#e8dcc0', x, y + (hh >> 1), ww, 1);
    R('#cbc3ae', x - 2, y + hh + 1, ww + 4, 2); A('#1a0c2a', 0.3, x - 1, y + hh + 3, ww + 4, 1);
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
  // an East Asian tiled roof: rows of round tiles running down, a heavy ridge,
  // and eaves that turn up at the corners
  p.eaves = (col, x, y, ww, hh, lip = 4) => {
    for (let j = 0; j < hh; j++) {
      const t = j / Math.max(1, hh - 1), inset = Math.round((1 - t) * (1 - t) * ww * 0.16);
      const base = t < 0.3 ? sh(col, 0.6) : t < 0.75 ? col : sh(col, -0.5);
      R(base, x + inset, y + j, ww - inset * 2, 1);
      for (let i = x + inset + 1; i < x + ww - inset - 1; i += 3) R(sh(base, -0.9), i, y + j);
      A('#1a0c2a', 0.22, x + ww - inset - Math.round(ww * 0.14), y + j, Math.round(ww * 0.14), 1);
    }
    R(sh(col, -1.2), x + 2, y - 2, ww - 4, 3); R(sh(col, 0.4), x + 2, y - 2, ww - 4, 1);
    for (const s of [0, 1]) {   // the turned-up corners
      const ex = s ? x + ww - 1 : x;
      for (let k = 0; k < lip; k++) R(sh(col, 0.3 - k * 0.2), ex + (s ? k : -k), y + hh - 2 - k, 1, 2 + k);
    }
    R(sh(col, -1.5), x - 1, y + hh - 1, ww + 2, 2);
    A('#1a0c2a', 0.4, x, y + hh + 1, ww, 3);    // the deep shadow under the eaves
  };
  paint(p);
  if (!noLine) outline(c, w, h);
  if (!/_goal|_b_/.test(key)) fade(c, w, h);
  t.refresh();
}

// The chapter's grade: a touch less colour, warm in the lights and a little
// cool in the shadows, so paint from every area sits together. Bright warm
// light (lamps, fire, banners) keeps its colour.
export function fade(c, w, h, keep = 0.86) {
  const img = c.getImageData(0, 0, w, h), d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i], g = d[i + 1], b = d[i + 2], l = r * 0.3 + g * 0.58 + b * 0.12;
    const k = r > 200 && r - b > 90 ? 0.98 : keep, t = l / 255;
    d[i] = (l + (r - l) * k) * (0.96 + 0.06 * t); d[i + 1] = (l + (g - l) * k) * (0.97 + 0.02 * t); d[i + 2] = Math.min(255, (l + (b - l) * k) * (1.03 - 0.07 * t) + 4 * (1 - t));
  }
  c.putImageData(img, 0, 0);
}
export { tex, sh, hash };

// ---------------------------------------------------------------- buildings

const INK = '#22202e', W_ = '#f1ece0', GOLDC = '#e8b84a', LAMP = '#ffd27a';
const RED = '#c8302c', GREEN = '#6a9a4a', STEEL = '#5a6a7a', CONC = '#b8b0a0';
const WOOD = '#6a4a32', DWOOD = '#3e2c22', TILE = '#4a5058';

function paintBuildings(scene) {
  const T = (k, w, h, f, n) => tex(scene, k, w, h, f, n);

  // ---- Tokyo, 1950

  // The occupation headquarters: a grey stone office block with tall columns.
  T('c29_hq', 240, 104, p => {
    const S = '#a8a294';
    p.cast(8, 100, 224, 4);
    p.wall(S, 10, 26, 220, 74);
    for (let x = 18; x < 222; x += 16) { p.window(x, 34, 8, 12, x % 48 === 18); p.window(x, 56, 8, 12); }
    p.wall(sh(S, 0.3), 80, 16, 80, 84);
    for (const x of [86, 100, 114, 128, 142, 154]) p.column('#d8d2c2', x, 30, 60, 5);
    p.R('#2a2a34', 104, 72, 32, 28); p.door(108, 74, 24, 26, '#4a3a2a');
    p.R(sh(S, 0.9), 78, 14, 84, 3); p.R(sh(S, -1), 78, 28, 84, 2);
    p.R(sh(S, 0.6), 8, 24, 224, 3); p.A('#1a0c2a', 0.3, 8, 27, 224, 3);
    p.steps('#bab4a6', 96, 99, 48);
    for (const x of [24, 210]) { p.block('#3a3e46', x, 80, 6, 20); p.R(W_, x + 1, 84, 4, 2); }   // sentry boxes, white bands
  });

  // A two-storey wooden townhouse with a lattice front and a tiled roof.
  T('c29_machiya', 112, 74, p => {
    p.cast(6, 70, 100, 4);
    p.block('#7a5a3e', 8, 34, 96, 36);
    for (let x = 10; x < 102; x += 3) p.R(sh(WOOD, -0.8), x, 38, 1, 30);   // the lattice
    p.R(DWOOD, 40, 46, 30, 24); p.A(LAMP, 0.55, 42, 48, 26, 20);   // an open shop front, lamplight inside
    for (let x = 42; x < 68; x += 4) p.R('#2a1a14', x, 48, 1, 20);
    p.R('#e8e0d0', 14, 44, 16, 10); p.R('#e8e0d0', 80, 44, 16, 10);   // paper screens
    p.R(sh('#e8e0d0', -0.6), 22, 44, 1, 10); p.R(sh('#e8e0d0', -0.6), 88, 44, 1, 10);
    p.block('#7a5a3e', 14, 16, 84, 18); for (let x = 16; x < 96; x += 3) p.R(sh(WOOD, -0.8), x, 18, 1, 14);
    p.eaves(TILE, 6, 26, 100, 9, 3); p.eaves(TILE, 10, 6, 92, 11, 3);
    p.R(RED, 50, 36, 10, 8); p.R(W_, 52, 38, 6, 1);   // a shop curtain
  });

  // The shrine hall: natural wood, a sweeping roof, a straw rope across the front.
  T('c29_shrine', 112, 80, p => {
    p.cast(6, 76, 100, 4);
    p.block('#8a8478', 10, 62, 92, 14); p.R(sh('#8a8478', 0.9), 10, 62, 92, 1);   // stone base
    p.steps('#9a9488', 46, 75, 20);
    p.block('#8a6a48', 18, 34, 76, 28);
    for (const x of [20, 40, 70, 88]) p.column('#6a4a32', x, 34, 28, 4);
    p.R('#2a1a14', 44, 40, 24, 22); p.A('#ffd27a', 0.35, 46, 42, 20, 20);
    p.L('#e8d8a0', 22, 36, 90, 36, 2); for (const x of [34, 52, 70]) { p.R(W_, x, 37, 2, 6); p.R(W_, x + 1, 43, 1, 3); }
    p.eaves('#5a5048', 2, 10, 108, 24, 5);
    p.R('#3a3430', 50, 2, 12, 8); p.R(GOLDC, 54, 4, 4, 2);
  });
  T('c29_torii', 52, 60, p => {
    p.E('#1a0c2a', 30, 58, 22, 2, 0.3);
    for (const x of [10, 38]) { p.block('#c8402c', x, 12, 4, 46); p.R('#2a1a14', x - 1, 52, 6, 6); }
    p.block('#c8402c', 6, 16, 40, 4);
    for (let i = 0; i < 52; i++) { const y = 6 - Math.round(Math.sin(i / 51 * Math.PI) * -1) + (i < 4 || i > 47 ? -1 : 0); p.R(i % 2 ? '#2a2228' : '#3a3034', i, y, 1, 5); }
    p.R('#5a4c50', 0, 5, 52, 1);
  });
  T('c29_lantern', 18, 30, p => {
    p.E('#1a0c2a', 10, 28, 7, 2, 0.3);
    p.block('#8a8478', 5, 24, 8, 4); p.block('#9a9488', 7, 12, 4, 12);
    p.block('#8a8478', 3, 8, 12, 4); p.R('#2a2228', 5, 9, 8, 2); p.R(LAMP, 7, 9, 4, 2);
    for (let j = 0; j < 5; j++) p.R(sh('#7a7468', 0.6 - j * 0.3), 1 + j, 3 + j * 0, 16 - j * 2, 1), p.R(sh('#7a7468', 0.4), 2 + j, 7 - j, 14 - j * 2, 1);
    p.R('#9a9488', 8, 0, 2, 3);
  });
  T('c29_pine', 40, 64, p => {
    p.E('#1a0c2a', 22, 62, 14, 2.5, 0.3);
    for (let j = 0; j < 38; j++) p.R(sh('#5a4030', j % 5 ? 0 : -0.8), 18 + Math.round(Math.sin(j / 9) * 3), 24 + j, 4, 1);
    for (const [cx, cy, rx] of [[20, 10, 13], [9, 22, 9], [31, 20, 9], [20, 30, 15]]) {
      p.E('#22402e', cx, cy + 1, rx, 5); p.E('#2e5a3a', cx - 1, cy, rx - 2, 4); p.E('#4a7a4a', cx - 3, cy - 2, rx * 0.5, 2);
    }
  });

  // The school, a polling station today: two storeys of windows, a notice board.
  T('c29_school', 176, 92, p => {
    p.cast(8, 88, 160, 4);
    p.wall('#d0c4a8', 8, 28, 160, 60);
    for (let x = 14; x < 160; x += 16) { p.window(x, 34, 9, 12, false); p.window(x, 58, 9, 12, x === 78); }
    p.roof('#5a5a62', 2, 12, 172, 18, 0.9);
    p.R('#5a4030', 74, 66, 28, 22); p.door(76, 68, 24, 20, '#6a4a2a');
    p.R(W_, 106, 66, 20, 14); p.R('#c8c0a8', 106, 66, 20, 1); for (let y = 69; y < 79; y += 3) p.R('#4a4450', 108, y, 12 + (y % 2) * 3, 1);   // a notice
    p.R(RED, 60, 64, 12, 3); p.R(W_, 60, 67, 12, 3);
    p.R('#8a8a8a', 172, 4, 2, 60); p.steps('#aaa498', 80, 87, 16);
  });
  // The print shop: a low workshop with paper stacked outside and a stovepipe.
  T('c29_printshop', 144, 74, p => {
    p.cast(6, 70, 132, 4);
    p.block('#6a5a48', 8, 34, 128, 36); for (let x = 10; x < 134; x += 4) p.R(sh('#6a5a48', -0.7), x, 36, 1, 32);
    p.R(DWOOD, 50, 40, 44, 30); p.A(LAMP, 0.45, 52, 42, 40, 26);
    p.block('#4a4a52', 58, 52, 26, 18); p.E('#2a2a30', 64, 58, 5, 5); p.E('#6a6a74', 64, 58, 2, 2);   // the press
    p.eaves(TILE, 4, 18, 136, 16, 3);
    p.block('#3a3a3a', 116, 2, 5, 18);
    for (const [x, n] of [[14, 5], [24, 3], [104, 4]]) for (let i = 0; i < n; i++) { p.block(i % 2 ? '#f1ece0' : '#e4dcc8', x, 66 - i * 3, 10, 3); }
    p.R('#e8e0d0', 18, 42, 22, 8); for (let x = 20; x < 38; x += 3) p.R('#4a4450', x, 44, 2, 4);
  });
  // A house going up again: new timber posts and beams, a ladder, a heap of boards.
  T('c29_frame', 144, 76, p => {
    p.cast(6, 72, 132, 4);
    p.R('#8a8478', 8, 64, 128, 10); p.R(sh('#8a8478', 0.8), 8, 64, 128, 1);
    for (const x of [12, 42, 72, 102, 130]) p.block('#c8a070', x, 22, 4, 44);
    for (const y of [22, 44]) p.block('#b89060', 10, y, 126, 4);
    p.L('#b89060', 14, 26, 44, 44, 2); p.L('#b89060', 74, 44, 104, 26, 2);
    for (let i = 0; i < 18; i++) { const x = 20 + i * 6, y = 6 + Math.abs(i - 9) * 1.6; p.L('#a88050', x, y + 16, x, 22, 1); }
    p.L('#a88050', 20, 22, 74, 6, 2); p.L('#a88050', 74, 6, 128, 22, 2);
    p.L('#8a6a44', 112, 70, 120, 24, 2); p.L('#8a6a44', 120, 70, 128, 24, 2); for (let y = 30; y < 68; y += 6) p.R('#8a6a44', 114 + (70 - y) / 6, y, 10, 1);
    for (let i = 0; i < 4; i++) p.block('#d0a878', 24 + i * 3, 66 - i * 3, 34, 3);
  });
  T('c29_jeep', 52, 32, p => {
    p.E('#1a0c2a', 28, 29, 24, 3, 0.35);
    const O = '#5a6a3e';
    p.block(O, 6, 14, 40, 12); p.block(sh(O, 0.4), 12, 8, 22, 7); p.R('#9ad0e0', 14, 9, 8, 3);
    p.R(sh(O, -0.8), 6, 20, 40, 1);
    for (const x of [12, 38]) { p.E('#22201c', x, 26, 5, 4); p.E('#6a6a5a', x, 26, 2, 1.5); }
    p.E(W_, 26, 19, 3, 3); p.R(O, 25, 18, 2, 2);   // the white star
    p.R(LAMP, 45, 15, 2, 2);
  });
  T('c29_streetlamp', 14, 46, p => {
    p.E('#1a0c2a', 7, 44, 5, 2, 0.3);
    p.block('#4a4440', 6, 8, 2, 36); p.block('#3a3430', 4, 40, 6, 4);
    p.R('#3a3430', 1, 4, 12, 2); p.block('#5a5048', 3, 6, 8, 5); p.R(LAMP, 4, 7, 6, 3); p.R('#fff4d0', 5, 8, 3, 1);
  });

  // ---- Quemoy, 1958

  // A concrete pillbox, painted in blotches, with a dark slit for the gun.
  T('c29_pillbox', 144, 58, p => {
    p.cast(6, 54, 132, 4);
    for (let j = 0; j < 30; j++) { const inset = Math.max(0, 10 - j) * 2; p.R(sh('#8a8a72', 0.7 - j / 24), 8 + inset, 22 + j, 128 - inset * 2, 1); }
    for (let i = 0; i < 30; i++) p.E(i % 2 ? '#6a6a4e' : '#7a6a4a', 14 + hash(i, 1) * 116, 26 + hash(i, 2) * 22, 5 + hash(i, 3) * 6, 2 + hash(i, 4) * 3, 0.7);
    p.R('#141218', 30, 38, 84, 5); p.R(sh('#8a8a72', 0.9), 30, 43, 84, 1);
    p.L('#3a3a34', 72, 40, 90, 36, 2);
    for (let y = 52, row = 0; y > 40; y -= 5, row++) for (let x = (row % 2) * 5 + 2; x < 142; x += 11) if (x < 22 || x > 120) { p.E(sh('#a8966c', hash(x, y) - 0.5), x, y, 6, 3); p.R(sh('#a8966c', -1.2), x - 4, y + 2, 8, 1); }
    for (let i = 0; i < 18; i++) p.A('#5a7a3a', 0.9, 16 + hash(i, 6) * 112, 20 + hash(i, 7) * 4, 4, 2);   // turf on top
  });
  T('c29_radiohut', 80, 92, p => {
    p.cast(6, 88, 68, 4);
    p.R('#5a5a60', 60, 2, 2, 60); for (let y = 6; y < 60; y += 9) p.L('#7a7a80', 54, y, 66, y + 5);
    p.L('#4a4a50', 61, 4, 30, 50); p.L('#4a4a50', 61, 4, 76, 58);
    p.wall('#9a9884', 8, 48, 56, 40);
    p.R('#141218', 16, 58, 14, 10); p.E('#7aff9a', 22, 63, 3, 2, 0.8); p.R('#ffcf6a', 26, 62, 2, 2);
    p.door(40, 62, 12, 26, '#4a4a3a');
    p.R(sh('#9a9884', 0.8), 6, 44, 60, 4); p.A('#1a0c2a', 0.35, 6, 48, 60, 3);
  });
  T('c29_watchtower', 52, 96, p => {
    p.E('#1a0c2a', 30, 93, 22, 3, 0.3);
    for (const x of [10, 40]) p.block('#6a5a44', x, 30, 3, 64);
    for (let y = 40; y < 92; y += 16) { p.L('#5a4a36', 12, y, 41, y + 14, 1); p.L('#5a4a36', 41, y, 12, y + 14, 1); }
    p.block('#7a6a50', 4, 22, 44, 10); for (let x = 6; x < 46; x += 4) p.R(sh('#7a6a50', -0.8), x, 24, 1, 6);
    p.block('#8a8a72', 6, 4, 40, 6); p.R('#5a5a50', 8, 10, 2, 12); p.R('#5a5a50', 42, 10, 2, 12);
    p.E('#c8c8c0', 24, 16, 5, 3); p.E(LAMP, 24, 16, 3, 2);   // a lamp for night watches
  });
  T('c29_supplyboat', 116, 44, p => {
    p.E('#1a3a5a', 58, 40, 56, 4, 0.4);
    for (let j = 0; j < 20; j++) p.R(sh('#5a6a6a', 0.6 - j / 14), 6 + Math.max(0, 8 - j), 14 + j, 104 - Math.max(0, 8 - j) * 2, 1);
    p.R('#3a4a4a', 10, 14, 96, 3); p.block('#6a7a7a', 84, 2, 18, 16); p.R('#141c22', 88, 6, 10, 3);
    for (const [x, c] of [[20, '#8a7a5a'], [34, '#7a6a4a'], [48, '#8a7a5a'], [62, '#6a7a5a']]) p.block(c, x, 8, 12, 9);
    p.R(W_, 70, 22, 10, 6); p.R('#2a3a6a', 72, 23, 6, 4);
  });
  T('c29_crates', 50, 34, p => {
    p.E('#1a0c2a', 28, 31, 22, 3, 0.35);
    for (const [x, y, w] of [[4, 14, 18], [24, 16, 22], [12, 2, 18]]) { p.block('#8a7048', x, y, w, 14); p.R(sh('#8a7048', -0.8), x, y + 6, w, 1); p.L(sh('#8a7048', -0.8), x, y, x + w - 1, y + 13); }
    p.R('#2a2a2a', 28, 22, 8, 2);
  });
  T('c29_shrub', 30, 24, p => { p.E('#1a0c2a', 17, 21, 12, 3, 0.3); p.E('#3a5a2e', 15, 14, 13, 8); p.E('#4e7a3a', 12, 11, 9, 5); p.E('#6a9a4a', 10, 9, 4, 2); for (let i = 0; i < 8; i++) p.R('#2a4222', 4 + hash(i, 1) * 22, 12 + hash(i, 2) * 8, 2, 1); });
  T('c29_fieldlamp', 14, 38, p => { p.E('#1a0c2a', 7, 36, 5, 2, 0.3); p.block('#5a4a36', 6, 10, 2, 26); p.R('#3a3430', 3, 8, 8, 2); p.block('#4a4a44', 4, 10, 6, 6); p.R(LAMP, 5, 11, 4, 4); p.R('#fff4d0', 6, 12, 2, 1); });

  // ---- A Hyundai shipyard, the 1970s

  // New concrete apartment blocks built for the yard's workers.
  const flats = (key, wallC, trim) => T(key, 176, 116, p => {
    p.cast(8, 112, 160, 4);
    for (const [x, w, h] of [[8, 72, 96], [86, 82, 106]]) {
      const top = 112 - h;
      p.wall(wallC, x, top, w, h);
      for (let y = top + 8; y < 104; y += 12) {
        for (let wx = x + 5; wx < x + w - 8; wx += 11) p.window(wx, y, 6, 7, hash(wx, y) < 0.18);
        p.R(sh(wallC, 0.7), x, y + 9, w, 1); p.A('#1a0c2a', 0.25, x, y + 10, w, 1);   // the floor lines
      }
      p.R(trim, x, top, w, 3); p.R(sh(trim, -1), x, top + 3, w, 1);
      p.block('#3a3a42', x + w / 2 - 5, 100, 10, 12);
      for (let i = 0; i < 3; i++) p.R(['#e8e0d0', '#a8c0d8', '#d8a0a0'][i], x + 8 + i * 6, top + 20 + i * 24, 4, 6);   // washing on the balconies
    }
    p.R('#8a8a92', 40, 4, 1, 12); p.L('#8a8a92', 36, 6, 44, 6);   // a roof aerial
  });
  flats('c29_apartments', '#c4bcae', '#8a6a5a');
  flats('c29_apartments2', '#b4b8b8', '#5a7a8a');

  // The hull of a new ship in the dry dock: welded steel plates, red below
  // the waterline and dark grey above, lit from the upper left, on keel blocks.
  T('c29_hull', 240, 148, p => {
    p.E('#0e1218', 124, 142, 118, 7, 0.5);
    for (const x of [30, 70, 110, 150, 190]) { p.block('#6a5a44', x, 136, 14, 8); p.R('#8a7a5a', x, 136, 14, 1); }   // keel blocks
    const top = 20;
    // the deck, seen from above, with hatch coamings, bollards and a rail
    for (let j = 0; j < 40; j++) { const t = j / 39; p.R(sh('#6a7480', 0.5 - t * 0.5), 8 + Math.round((1 - t) * 6), top + j, 224 - Math.round((1 - t) * 6) * 2, 1); }
    for (let x = 22; x < 176; x += 26) { p.block('#4a525c', x - 1, top + 5, 22, 28); p.R('#1c2028', x + 2, top + 8, 16, 22); p.A('#5a6a7a', 0.5, x + 2, top + 8, 16, 2); p.R(sh('#4a525c', -1), x - 1, top + 33, 22, 2); }
    for (const x of [16, 104, 214]) { p.block('#2a2e36', x, top + 30, 5, 5); }
    for (let x = 10; x < 230; x += 6) p.R('#a8b0b8', x, top - 1, 1, 3); p.R('#a8b0b8', 9, top - 1, 222, 1);   // the deck rail
    p.R('#1a1c22', 60, top + 14, 40, 3); p.E('#e8b030', 60, top + 15, 3, 2); p.E('#1a1c22', 100, top + 15, 3, 2);   // a hose across the deck
    // the side of the hull
    p.R('#e8b84a', 8, top + 39, 224, 2);
    for (let j = 0; j < 82; j++) {
      const t = j / 81, inset = Math.round(t * t * 26), base = t < 0.42 ? '#2e323c' : '#a83a2c';
      for (let x = 8 + inset; x < 232 - inset; x += 4) p.R(sh(base, 0.45 - t * 0.9 - (x - 8) / 224 * 0.5 + (hash(x >> 4, j >> 3, 5) - 0.5) * 0.25), x, top + 41 + j, Math.min(4, 232 - inset - x), 1);
    }
    for (let y = top + 52; y < top + 120; y += 13) { const inset = Math.round(((y - top - 41) / 81) ** 2 * 26); p.R('#14161c', 8 + inset, y, 224 - inset * 2, 1); p.A('#ffffff', 0.15, 8 + inset, y + 1, 224 - inset * 2, 1); }   // plate seams
    for (let x = 34; x < 224; x += 32) { const y0 = top + 42, y1 = top + 118; p.R('#14161c', x, y0, 1, y1 - y0); for (let y = y0 + 4; y < y1; y += 6) p.R('#c8ccd4', x + 2, y, 1, 1); }   // rivets along the seams
    for (const x of [50, 122, 174, 200]) for (let y = top + 44; y < top + 70 + (x % 3) * 8; y++) p.A('#8a4a2a', 0.5, x + ((y >> 3) % 2), y, 2, 1);   // rust streaks
    p.R('#f4f0e4', 220, top + 74, 6, 1); for (let y = top + 78; y < top + 118; y += 6) p.R('#f4f0e4', 222, y, 4, 2);   // draft marks at the stern
    p.A('#ffffff', 0.16, 8, top + 41, 224, 3); p.A('#000000', 0.25, 200, top + 41, 32, 80);
    // the bridge going up, with scaffold round it
    p.block('#d8d4c8', 182, 0, 40, 26); for (let x = 186; x < 218; x += 6) { p.R('#2a3a4a', x, 6, 4, 4); p.A('#9ad0e0', 0.5, x, 6, 2, 1); } p.R('#c8302c', 196, 0, 10, 4);
    p.R('#c8a050', 178, 2, 1, 24); p.R('#c8a050', 226, 2, 1, 24); p.R('#c8a050', 178, 12, 49, 1);
  });
  // Pipe scaffolding against the hull, three plank decks, a ladder and a tarp.
  T('c29_scaffold', 92, 96, p => {
    p.E('#0e1218', 50, 93, 44, 4, 0.45);
    const P = '#b8a070';
    for (const x of [6, 32, 58, 84]) { p.R(sh(P, -0.8), x + 1, 4, 2, 90); p.R(P, x, 4, 1, 90); }
    for (const y of [16, 46, 76]) { p.block('#8a6a42', 2, y, 88, 5); for (let x = 4; x < 88; x += 8) p.R(sh('#8a6a42', -0.8), x, y + 1, 1, 4); p.R(sh(P, 0.4), 2, y - 7, 88, 1); }
    for (let i = 0; i < 3; i++) { p.L(sh(P, -0.6), 6 + i * 26, 22, 32 + i * 26, 46); p.L(sh(P, -0.6), 32 + i * 26, 52, 6 + i * 26, 76); }   // braces
    for (let y = 20; y < 94; y += 5) p.R('#6a5a3a', 70, y, 10, 1); p.R('#6a5a3a', 70, 20, 1, 74); p.R('#6a5a3a', 79, 20, 1, 74);   // ladder
    p.R('#3a6a8a', 8, 24, 22, 18); p.R(sh('#3a6a8a', 0.6), 8, 24, 22, 2); p.R(sh('#3a6a8a', -0.7), 26, 26, 4, 16);   // a tarp against the wind
    p.R('#e8b030', 40, 66, 6, 10); p.R('#2a2a2e', 41, 64, 4, 2); p.R('#c8302c', 48, 68, 5, 8);   // gas bottles on the lower deck
  });
  // A gantry over the dock: two legs on the quay and a girder with a trolley and lamps.
  T('c29_gantry', 288, 200, p => {
    const Y = '#e8b030';
    for (const x of [6, 270]) { p.block(Y, x, 22, 10, 170); for (let y = 30; y < 186; y += 10) p.L(sh(Y, -0.6), x + 1, y, x + 8, y + 8); p.block('#4a4a50', x - 4, 188, 18, 10); }
    p.block(Y, 2, 12, 284, 12); for (let x = 4; x < 284; x += 8) { p.L(sh(Y, -0.7), x, 14, x + 4, 22); p.L(sh(Y, -0.7), x + 4, 14, x + 8, 22); }
    p.R(sh(Y, 1), 2, 12, 284, 1);
    p.block('#5a5a62', 118, 4, 34, 14); p.R('#2a3a4a', 122, 7, 10, 5); p.A('#9ad0e0', 0.6, 122, 7, 4, 2);   // the trolley and its cab
    p.L('#2a2a30', 130, 24, 130, 40, 1); p.L('#2a2a30', 140, 24, 140, 40, 1); p.block('#3a3a40', 127, 40, 16, 5); p.L('#3a3a40', 135, 45, 135, 50, 2); p.L('#3a3a40', 135, 50, 131, 53, 2);   // the hook, raised
    for (const x of [60, 216]) { p.block('#3a3a40', x, 24, 14, 7); p.R(LAMP, x + 2, 28, 10, 3); p.R('#ffffff', x + 4, 29, 6, 1); }   // floodlamps under the girder
    p.R('#ff4a3a', 140, 2, 2, 2);
  });
  T('c29_stakes', 80, 30, p => {   // anti-landing stakes along the tide line, iron spikes in concrete
    p.E('#0e1218', 42, 27, 38, 3, 0.35);
    for (let i = 0; i < 6; i++) { const x = 6 + i * 13, lean = i % 2 ? 4 : -4;
      p.block('#8a8a80', x - 3, 20, 7, 6); p.L('#3a3230', x, 21, x + lean, 4, 2); p.L('#6a5a4a', x, 21, x + lean, 4, 1); p.R('#8a4a2a', x + lean - 1, 4, 3, 2); }
  });
  T('c29_nest', 64, 30, p => {   // a sandbagged gun nest on the beach
    p.E('#0e1218', 34, 27, 30, 3, 0.4);
    for (let r = 0; r < 3; r++) for (let i = 0; i < 7 - r; i++) { const x = 6 + i * 8 + r * 4, y = 22 - r * 5; p.E('#7e6e4e', x, y, 5, 3); p.R('#a8966c', x - 3, y - 2, 5, 1); p.R('#4a3e2c', x - 4, y + 2, 8, 1); }
    p.R('#2a2e2a', 26, 6, 24, 3); p.R('#4a524a', 26, 6, 24, 1); p.block('#3a3e36', 20, 8, 10, 6);   // the gun barrel over the bags
  });
  T('c29_sheaves', 44, 34, p => {   // harvested rice stood up in sheaves to dry
    p.E('#1a0c2a', 24, 31, 20, 3, 0.35);
    for (const [x, y] of [[10, 30], [24, 31], [36, 29], [17, 22]]) {
      for (let j = 0; j < 18; j++) { const half = Math.round(2 + j * 0.35); p.R(sh('#c8a84a', 0.4 - j / 30 - (x > 20 ? 0.3 : 0)), x - half, y - 18 + j, half * 2, 1); }
      p.R('#8a6a2a', x - 4, y - 8, 8, 2); p.R('#e8d07a', x - 1, y - 20, 2, 3); for (let k = -3; k <= 3; k += 2) p.R('#7a5a24', x + k, y - 2, 1, 2);
    }
  });
  T('c29_plates', 48, 30, p => {   // a stack of new steel plates
    p.E('#0e1218', 26, 27, 22, 3, 0.45);
    for (let i = 0; i < 5; i++) { const y = 20 - i * 3, x = 4 + (i % 2) * 2; p.R(sh('#7a8490', i * 0.18 - 0.3), x, y, 38, 3); p.R(sh('#7a8490', 0.9), x, y, 38, 1); p.R('#2a2e36', x, y + 2, 38, 1); }
    p.R('#c8302c', 10, 6, 6, 2); p.R('#f4f0e4', 30, 7, 8, 1);
  });
  T('c29_bottles', 24, 30, p => {   // gas bottles on a hand cart
    p.E('#0e1218', 13, 27, 10, 2.5, 0.45);
    p.R('#3a3a40', 2, 22, 20, 3); p.E('#1a1a20', 5, 26, 3, 3); p.E('#1a1a20', 19, 26, 3, 3);
    for (const [x, c] of [[4, '#e8b030'], [10, '#2a6a3a'], [16, '#c8302c']]) { p.block(c, x, 4, 5, 18); p.E(sh(c, -0.4), x + 2.5, 4, 2.5, 2); p.R('#2a2a2e', x + 1, 1, 3, 2); }
  });
  // A tall yellow crane on rails, its arm swung out over the dock.
  T('c29_crane', 130, 156, p => {
    p.E('#0e1218', 70, 152, 30, 4, 0.4);
    const Y = '#e8b030';
    for (const x of [52, 74]) { p.block(Y, x, 40, 4, 112); }
    for (let y = 44; y < 150; y += 12) { p.L(sh(Y, -0.6), 54, y, 76, y + 10, 1); p.L(sh(Y, -0.6), 76, y, 54, y + 10, 1); }
    p.block('#5a5a60', 46, 140, 38, 12);
    p.block(Y, 2, 28, 126, 6); for (let x = 4; x < 126; x += 6) p.L(sh(Y, -0.7), x, 29, x + 3, 33);
    p.block('#8a8a90', 106, 34, 18, 12);   // counterweight
    p.block('#d8d4c8', 54, 18, 22, 14); p.R('#2a3a4a', 57, 21, 16, 5); p.A('#9ad0e0', 0.6, 57, 21, 6, 2);   // the cab
    p.L('#3a3a40', 12, 34, 12, 70, 1); p.block('#3a3a40', 8, 70, 9, 5);   // the hook
    p.R('#ff4a3a', 64, 14, 2, 3);
  });
  // The steel shed, where hull blocks are welded under a curved roof.
  T('c29_shed', 176, 90, p => {
    p.cast(8, 86, 160, 4);
    p.wall('#7a8088', 8, 34, 160, 52); for (let x = 10; x < 166; x += 4) p.R(sh('#7a8088', -0.5), x, 36, 1, 48);
    for (let j = 0; j < 22; j++) { const half = Math.round(84 * Math.sqrt(1 - ((22 - j) / 22) ** 2)); p.R(sh('#8a9098', j < 8 ? 0.8 : j > 16 ? -0.6 : 0), 88 - half, 12 + j, half * 2, 1); for (let x = 88 - half; x < 88 + half; x += 4) p.R(sh('#8a9098', -0.7), x, 12 + j, 1, 1); }
    p.R('#1a1c22', 56, 46, 64, 40); p.A('#ffb060', 0.25, 58, 48, 60, 38);
    for (const [x, y] of [[72, 70], [96, 66], [84, 76]]) { p.E('#ffe08a', x, y, 3, 2); p.E('#ffffff', x, y, 1, 1); }
    p.block('#5a646e', 70, 74, 36, 12);
    p.R(sh('#7a8088', 0.8), 8, 34, 160, 2); p.R('#2a4a8a', 14, 40, 30, 8); p.R(W_, 16, 43, 26, 2);
  });
  T('c29_cars', 148, 36, p => {
    p.E('#1a0c2a', 74, 33, 72, 3, 0.35);
    ['#c8302c', '#e8e0d0', '#2a5a8a', '#e8b030', '#4a6a4a'].forEach((c, i) => {
      const x = 4 + i * 28;
      p.block(c, x, 14, 24, 13); p.block(sh(c, 0.4), x + 5, 7, 14, 8); p.R('#9ad0e0', x + 6, 8, 12, 3);
      for (const wx of [x + 5, x + 19]) { p.E('#1a1a20', wx, 27, 3.5, 3.5); p.E('#8a8a92', wx, 27, 1.5, 1.5); }
      p.R(LAMP, x + 22, 17, 2, 2);
    });
  });
  T('c29_hullblock', 50, 40, p => {
    p.E('#0e1218', 28, 37, 22, 3, 0.4);
    p.block('#6a7480', 6, 4, 38, 14); for (let x = 10; x < 42; x += 8) p.R('#3a4048', x, 6, 2, 10);
    p.block('#a83a2c', 6, 18, 38, 18); for (let y = 22; y < 34; y += 5) p.R(sh('#a83a2c', -0.7), 6, y, 38, 1);
    p.R('#e8b030', 8, 2, 4, 2); p.R('#e8b030', 38, 2, 4, 2);
  });
  T('c29_floodlight', 18, 58, p => { p.E('#1a0c2a', 9, 56, 6, 2, 0.3); p.block('#5a5a60', 8, 12, 2, 44); p.block('#3a3a40', 2, 4, 14, 8); for (const x of [3, 9]) { p.R(LAMP, x, 5, 5, 4); p.R('#ffffff', x + 1, 6, 2, 1); } });

  // ---- A people's commune, 1958

  T('c29_sluice', 18, 26, p => { p.E('#1a0c2a', 9, 24, 7, 2, 0.3); for (const x of [2, 13]) p.block('#8a8478', x, 6, 3, 18); p.block('#6a4a32', 4, 10, 10, 10); for (let y = 12; y < 20; y += 3) p.R(sh('#6a4a32', -0.8), 4, y, 10, 1); p.R('#5a5a60', 8, 0, 2, 10); p.R('#5a5a60', 5, 1, 8, 2); });

  // The commune mess hall, where everyone eats together, a red banner across its front.
  T('c29_messhall', 208, 94, p => {
    p.cast(8, 90, 192, 4);
    p.wall('#b8a888', 10, 40, 188, 50);
    for (let x = 20; x < 190; x += 20) if (x < 86 || x > 120) p.window(x, 52, 9, 12, x === 160);
    p.R('#3a2a20', 88, 56, 32, 34); p.A(LAMP, 0.4, 90, 58, 28, 30); p.door(90, 58, 28, 32, '#6a3a22');
    p.eaves('#5a5458', 4, 16, 200, 24, 5);
    p.block(RED, 40, 42, 128, 9); p.R(GOLDC, 40, 42, 128, 1); p.R(sh(RED, -1), 40, 50, 128, 1);
    for (let x = 48; x < 162; x += 12) p.R(GOLDC, x, 45, 4, 3);
    p.E(RED, 104, 26, 6, 6); p.E(GOLDC, 104, 26, 3, 3);
    p.steps('#a89a80', 94, 89, 20);
  });
  // A backyard furnace: a clay kiln with a fire in its mouth, scrap waiting beside it.
  T('c29_furnace', 52, 56, p => {
    p.cast(8, 52, 36, 3);
    for (let j = 0; j < 36; j++) { const half = 8 + j * 0.42; p.R(sh('#9a5a3a', 0.6 - j / 30), 26 - half, 16 + j, half * 2, 1); }
    for (let j = 18; j < 52; j += 5) p.R(sh('#9a5a3a', -0.9), 26 - (8 + (j - 16) * 0.42), j, (8 + (j - 16) * 0.42) * 2, 1);
    p.block('#7a4a32', 20, 6, 12, 12);
    p.R('#1a0c0a', 20, 38, 12, 12); p.E('#ff8a2a', 26, 46, 5, 4); p.E('#ffe08a', 26, 47, 3, 2);
    p.A('#ff8a2a', 0.3, 14, 34, 24, 4);
    for (let i = 0; i < 6; i++) p.block(['#6a6a74', '#8a6a4a', '#4a4a52'][i % 3], 38 + (i % 3) * 4, 44 + (i >> 1) * 2, 4, 3);
  });
  // Clay granaries with straw roofs.
  T('c29_granary', 112, 76, p => {
    p.cast(6, 72, 100, 4);
    for (const x of [26, 58, 88]) {
      p.block('#b48a5a', x - 14, 34, 28, 38); for (let y = 40; y < 70; y += 6) p.R(sh('#b48a5a', -0.7), x - 14, y, 28, 1);
      for (let j = 0; j < 22; j++) { const half = Math.round(18 * j / 21); p.R(sh('#c8a050', 0.6 - j / 18), x - half, 14 + j, half * 2, 1); for (let i = x - half; i < x + half; i += 3) p.R(sh('#c8a050', -0.8), i, 14 + j); }
      p.R(DWOOD, x - 4, 54, 8, 18);
    }
  });
  T('c29_tractor', 82, 44, p => {
    p.E('#1a0c2a', 42, 41, 36, 3, 0.35);
    p.E('#1a1a20', 18, 30, 11, 11); p.E('#4a4a52', 18, 30, 6, 6); p.E('#8a8a92', 18, 30, 2, 2);
    p.block('#c8302c', 26, 18, 40, 14); p.block('#c8302c', 20, 6, 18, 14); p.R('#9ad0e0', 23, 8, 12, 5);
    p.E('#1a1a20', 64, 34, 7, 7); p.E('#4a4a52', 64, 34, 3, 3);
    p.R('#3a3a40', 56, 2, 3, 16); p.R(GOLDC, 40, 24, 20, 2);
  });
  T('c29_banner', 24, 50, p => {
    p.E('#1a0c2a', 6, 48, 5, 2, 0.3);
    p.block('#5a4030', 3, 2, 2, 46); p.R(GOLDC, 2, 0, 4, 3);
    for (let x = 5; x < 23; x++) { const y = 4 + Math.round(Math.sin(x / 3) * 1.5); p.R(sh(RED, 0.3 - (x % 6) * 0.15), x, y, 1, 14); }
    p.E(GOLDC, 10, 9, 2, 2);
  });
  T('c29_tree', 42, 62, p => {
    p.E('#1a0c2a', 24, 60, 14, 2.5, 0.3);
    for (let j = 0; j < 30; j++) p.R(sh('#5a4a3a', j % 4 ? 0 : -0.8), 19, 30 + j, 4, 1);
    p.E('#3a5a2e', 21, 22, 18, 16); p.E('#4e7a3a', 17, 18, 12, 10); p.E('#7aa04a', 13, 13, 5, 4);
    for (let i = 0; i < 12; i++) p.L('#4e7a3a', 6 + i * 3, 28, 4 + i * 3, 40 + (i % 3) * 3, 1);   // a willow's hanging strands
  });

  // ---- Beijing, 1966

  // The Gate of Heavenly Peace: a red wall with five arches, a white terrace, a great hall with a double roof.
  T('c29_gate', 304, 140, p => {
    p.cast(8, 136, 288, 4);
    const RW = '#a8302a', Y = '#d8a830';
    p.wall(RW, 8, 74, 288, 62);
    for (let y = 80; y < 134; y += 6) p.R(sh(RW, -0.4), 8, y, 288, 1);
    for (const [x, w] of [[44, 22], [86, 24], [140, 28], [194, 24], [238, 22]]) { p.R('#1a0c0a', x, 104, w, 32); p.E('#1a0c0a', x + w / 2, 104, w / 2, 8); p.A('#ffd27a', 0.18, x + 2, 112, w - 4, 24); }
    p.R('#e8e4d8', 6, 70, 292, 6); for (let x = 8; x < 296; x += 6) p.R('#a8a49a', x, 70, 1, 4); p.R('#c8c4b8', 6, 75, 292, 1);
    p.R('#1a1418', 140, 82, 28, 18); p.R('#e8e0d0', 142, 84, 24, 14); p.R('#7a6a5a', 146, 88, 16, 10);   // a framed board above the middle arch
    p.block('#b8302a', 36, 38, 232, 34);
    for (let x = 44; x < 262; x += 18) p.column('#c8302c', x, 38, 34, 4);
    for (let x = 52; x < 256; x += 18) { p.R('#3a2a22', x, 44, 8, 22); p.R(GOLDC, x, 44, 8, 1); }
    p.eaves(Y, 20, 26, 264, 14, 6); p.eaves(Y, 44, 4, 216, 20, 6);
    p.R('#2a6a6a', 40, 38, 224, 3); for (let x = 42; x < 262; x += 8) p.R('#e8b84a', x, 38, 3, 1);   // painted beams under the eaves
  });
  // A crowd of Red Guards with armbands and little red books held high.
  const guards = (key, seed) => T(key, 116, 48, p => {
    p.E('#1a0c2a', 58, 44, 56, 4, 0.35);
    for (let i = 0; i < 16; i++) {
      const x = 6 + (i % 8) * 13 + (i >= 8 ? 6 : 0) + hash(i, seed) * 3, y = i >= 8 ? 40 : 30, c = hash(i, seed + 1) < 0.7 ? '#5a6a3e' : '#3a4a5a';
      p.block(c, x, y - 14, 8, 14); p.R(RED, x, y - 11, 8, 2);
      p.E(['#eca97c', '#c98a5e', '#faba95'][i % 3], x + 4, y - 18, 3.5, 3.5); p.E('#1a1418', x + 4, y - 20, 4, 2);
      if (i % 3 !== 1) { p.R(sh(c, 0.4), x + 6, y - 26, 2, 10); p.R(RED, x + 5, y - 30, 4, 4); p.R('#ffd8b0', x + 6, y - 30, 2, 1); }
    }
  });
  guards('c29_redguards', 3); guards('c29_redguards2', 7);
  T('c29_speaker', 18, 54, p => { p.E('#1a0c2a', 9, 52, 6, 2, 0.3); p.block('#4a4a50', 8, 8, 2, 44); for (const [x, f] of [[1, true], [11, false]]) { for (let j = 0; j < 6; j++) p.R('#8a8a90', f ? x + j : x + 5 - j, 4 + (5 - j) / 2, 1, j + 2); } p.R(RED, 6, 14, 6, 3); });
  T('c29_palacelamp', 16, 44, p => { p.E('#1a0c2a', 8, 42, 5, 2, 0.3); p.block('#e8e4d8', 6, 12, 4, 30); p.block('#d8d4c8', 3, 38, 10, 4); p.block(RED, 3, 4, 10, 8); p.R(LAMP, 5, 6, 6, 4); p.R(GOLDC, 3, 3, 10, 1); p.R(GOLDC, 7, 0, 2, 3); });
  T('c29_teastall', 52, 44, p => {
    p.E('#1a0c2a', 28, 41, 22, 3, 0.35);
    p.block(WOOD, 6, 22, 40, 18); p.R(sh(WOOD, 0.9), 6, 22, 40, 2);
    for (let i = 0; i < 4; i++) { p.R('#e8e0d0', 10 + i * 8, 18, 5, 4); p.R('#6a8a5a', 11 + i * 8, 19, 3, 1); }
    p.E('#4a4a52', 38, 16, 5, 4); p.R('#2a2a30', 36, 10, 4, 3); p.A('#ffffff', 0.4, 36, 4, 3, 5);
    for (const x of [6, 44]) p.R('#5a4030', x, 2, 2, 22); for (let x = 2; x < 50; x++) p.R(x % 8 < 4 ? RED : W_, x, 2 + Math.abs(x - 25) / 8, 1, 4);
  });
  T('c29_postboard', 116, 44, p => {
    p.cast(6, 40, 104, 3);
    for (const x of [10, 104]) p.block(DWOOD, x, 14, 3, 28);
    p.block('#7a5a3e', 6, 6, 104, 28);
    for (let i = 0; i < 9; i++) { const x = 9 + i * 11, y = 8 + (i % 2) * 2; p.R(i % 3 ? '#f1ece0' : '#f4d8c8', x, y, 10, 22); for (let j = y + 3; j < y + 20; j += 4) p.R('#2a2228', x + 2 + (j % 3), j, 5 - (j % 2), 2); }
  });

  // ---- Dien Bien Phu, 1954

  // The French positions in the valley: bunkers under sandbags, wire and trenches.
  T('c29_frenchfort', 208, 74, p => {
    p.cast(6, 70, 196, 4);
    for (let i = 0; i < 26; i++) p.A('#4a3a2a', 0.5, 8 + hash(i, 1) * 190, 20 + hash(i, 2) * 48, 8, 3);
    p.L('#3a2c22', 10, 60, 198, 60, 3); p.L('#3a2c22', 40, 30, 40, 60, 3); p.L('#3a2c22', 150, 30, 150, 60, 3);
    for (const [x, y] of [[20, 40], [90, 30], [160, 44], [120, 60]]) {
      for (let r = 0; r < 3; r++) for (let k = 0; k < 7; k++) { const a = k / 6 * Math.PI; p.E(sh('#a8966c', hash(k, r + x) - 0.5), x + 16 + Math.cos(a) * (16 - r * 4), y + 6 - Math.sin(a) * (8 - r * 2), 5, 3); }
      p.R('#141218', x + 10, y + 2, 12, 3);
    }
    for (let i = 0; i < 200; i += 2) { const y = 14 + Math.sin(i / 5) * 3; p.R('#2a2a30', 4 + i, y, 1, 1); if (i % 10 === 0) p.R('#4a3a2a', 4 + i, y - 3, 1, 8); }
    p.R('#5a5a60', 184, 4, 2, 30); p.R('#2a4a8a', 186, 4, 4, 8); p.R(W_, 190, 4, 4, 8); p.R(RED, 194, 4, 4, 8);
  });
  // A house on stilts with a steep thatched roof.
  const stilt = (key, wallC) => T(key, 112, 82, p => {
    p.cast(8, 78, 96, 4);
    for (const x of [16, 40, 70, 94]) p.block(DWOOD, x, 50, 4, 28);
    p.L('#5a4030', 6, 78, 26, 50, 2); for (let i = 0; i < 5; i++) p.R('#5a4030', 10 + i * 4, 72 - i * 5, 6, 1);   // a ladder
    p.block('#8a6a44', 10, 46, 92, 6);
    p.block(wallC, 14, 28, 84, 18); for (let x = 16; x < 96; x += 3) p.R(sh(wallC, -0.6), x, 30, 1, 14);
    p.R('#2a1a14', 50, 32, 12, 14); p.A(LAMP, 0.35, 51, 34, 10, 10);
    for (let j = 0; j < 26; j++) { const inset = Math.round((25 - j) * 1.6); p.R(sh('#b89050', 0.6 - j / 22), 4 + inset, 4 + j, 104 - inset * 2, 1); for (let i = 4 + inset; i < 108 - inset; i += 2) if (hash(i, j) < 0.4) p.R(sh('#b89050', -0.8), i, 4 + j); }
    p.R(sh('#b89050', -1.2), 2, 29, 108, 2);
  });
  stilt('c29_stilthouse', '#9a7a52'); stilt('c29_stilthouse2', '#8a6a48');
  T('c29_kitchen', 84, 56, p => {
    p.cast(6, 52, 72, 4);
    for (const x of [10, 70]) p.block(DWOOD, x, 18, 3, 34);
    for (let j = 0; j < 16; j++) { const inset = Math.round((15 - j) * 1.2); p.R(sh('#b89050', 0.5 - j / 14), 4 + inset, 4 + j, 76 - inset * 2, 1); }
    p.R(sh('#b89050', -1.2), 2, 20, 80, 2);
    p.E('#1a1418', 40, 46, 12, 4); p.E('#3a3a40', 40, 40, 9, 6); p.R('#2a2a30', 31, 38, 18, 2); p.A('#ffffff', 0.4, 38, 28, 4, 8);
    for (const x of [16, 22, 58, 64]) p.block('#c8b890', x, 40, 5, 10);
  });
  T('c29_ricestore', 112, 76, p => {
    p.cast(6, 72, 100, 4);
    for (const x of [12, 52, 96]) p.block(DWOOD, x, 52, 4, 20);
    p.block('#8a6a48', 8, 30, 96, 24); for (let x = 10; x < 102; x += 4) p.R(sh('#8a6a48', -0.6), x, 32, 1, 20);
    p.R('#2a1a14', 40, 34, 32, 20);
    for (let i = 0; i < 6; i++) { const x = 42 + (i % 3) * 10, y = 46 - (i >> 1 & 1) * 6; p.E('#d8c8a0', x + 4, y, 5, 4); p.R(sh('#d8c8a0', -0.8), x, y + 2, 8, 1); }
    for (let j = 0; j < 22; j++) { const inset = Math.round((21 - j) * 2); p.R(sh('#b89050', 0.6 - j / 18), 2 + inset, 6 + j, 108 - inset * 2, 1); }
    p.R(sh('#b89050', -1.2), 0, 27, 112, 2);
  });
  T('c29_bamboo', 32, 68, p => {
    p.E('#1a0c2a', 17, 66, 12, 2, 0.3);
    for (const [x, h] of [[8, 60], [14, 66], [20, 56], [25, 62]]) { for (let y = 66 - h; y < 66; y++) p.R((y % 9) ? '#6a9a4a' : '#3a5a2a', x, y, 2, 1); p.R('#9aca6a', x, 66 - h, 1, h); }
    for (let i = 0; i < 14; i++) { const x = 6 + hash(i, 1) * 22, y = 6 + hash(i, 2) * 40; p.L('#4a7a3a', x, y, x + (i % 2 ? 7 : -7), y + 3, 1); }
  });
  T('c29_banana', 40, 52, p => {
    p.E('#1a0c2a', 22, 50, 12, 2, 0.3);
    p.block('#7a8a4a', 18, 24, 4, 26);
    for (const [dx, dy] of [[-16, 8], [16, 6], [-12, -6], [12, -8], [2, -14]]) { p.L('#3e6a38', 20, 22, 20 + dx, 22 + dy, 4); p.L('#7aaa5a', 20, 21, 20 + dx, 21 + dy, 1); }
    p.E('#5a7a2a', 23, 30, 3, 4);
  });
  T('c29_hilltree', 44, 64, p => {
    p.E('#1a0c2a', 24, 62, 15, 2.5, 0.3);
    p.block('#5a4a3a', 19, 32, 5, 30); p.L('#5a4a3a', 21, 40, 10, 30, 2);
    p.E('#2a4a2a', 22, 22, 19, 15); p.E('#3a6a34', 18, 18, 14, 11); p.E('#5a8a44', 13, 12, 6, 4); p.E('#2a4a2a', 32, 30, 8, 6);
  });
}

// ---------------------------------------------------------------- flat things, loads, boss

function paintSmall(scene) {
  const T = (k, w, h, f, n) => tex(scene, k, w, h, f, n);
  T('c29_rubble', 26, 12, p => { for (let i = 0; i < 9; i++) p.block(hash(i, 1) < 0.5 ? '#8a6a5a' : '#7a766e', 2 + hash(i, 2) * 18, 3 + hash(i, 3) * 6, 4 + hash(i, 4) * 3, 2 + hash(i, 5) * 2); }, true);
  T('c29_lumber', 30, 12, p => { for (let i = 0; i < 4; i++) p.block(i % 2 ? '#c8a070' : '#b89060', 2 + i, 8 - i * 2, 26 - i * 2, 3); }, true);
  T('c29_puddle', 26, 10, p => { p.E('#5a6a78', 13, 5, 12, 4, 0.7); p.E('#a8c0d0', 10, 4, 6, 1.5, 0.6); }, true);
  T('c29_crater', 30, 14, p => { p.E('#4a3e30', 15, 7, 14, 6); p.E('#2a221c', 15, 8, 10, 4); p.E('#8a7a60', 13, 3, 10, 1.5, 0.6); }, true);
  T('c29_leaflets', 22, 10, p => { for (let i = 0; i < 6; i++) { const x = hash(i, 1) * 18, y = hash(i, 2) * 7; p.R(i % 2 ? '#f1ece0' : '#e8d8b8', x, y, 4, 3); p.R('#8a3a3a', x + 1, y + 1, 2, 1); } }, true);
  T('c29_oil', 24, 10, p => { p.E('#14121a', 12, 5, 11, 4, 0.5); p.E('#3a2a5a', 9, 4, 4, 1, 0.4); p.E('#2a5a5a', 14, 5, 3, 1, 0.4); }, true);
  T('c29_mat', 44, 22, p => { p.R('#8a6a3a', 1, 2, 42, 18); for (let y = 3; y < 19; y += 2) p.R('#6a4e2a', 1, y, 42, 1); for (let i = 0; i < 120; i++) p.R(i % 3 ? '#e0c060' : '#c8a040', 3 + hash(i, 1) * 38, 4 + hash(i, 2) * 14, 2, 1); p.E('#c8a040', 22, 11, 9, 4); p.R('#5a4a30', 38, 6, 2, 12); }, true);
  T('c29_chain', 32, 14, p => { for (let i = 0; i < 16; i++) { const an = i * 0.8, x = 16 + Math.cos(an) * (3 + i * 0.6), y = 7 + Math.sin(an) * (1.5 + i * 0.25); if (i % 2) { p.R('#3a3a42', x - 2, y - 1, 4, 3); p.R('#8a8a94', x - 1, y - 1, 2, 1); p.R('#1a1a20', x - 1, y, 2, 1); } else { p.R('#3a3a42', x - 1, y - 2, 3, 4); p.R('#9a9aa4', x, y - 2, 1, 1); p.R('#1a1a20', x, y - 1, 1, 2); } } }, true);
  T('c29_hose', 44, 14, p => { for (let x = 1; x < 43; x++) { const y = 7 + Math.sin(x / 5) * 4; p.R('#1a1a20', x, y, 1, 2); p.R(x % 6 < 3 ? '#e8b030' : '#1a1a20', x, y - 1, 1, 1); } p.block('#8a8a92', 38, 4, 5, 3); }, true);
  T('c29_coil', 34, 14, p => { for (let i = 0; i < 6; i++) { const cx = 4 + i * 5; p.E('#3a3a42', cx, 7, 4.5, 5); p.E('#000000', cx, 7, 3.5, 4, 0); } for (let i = 0; i < 6; i++) { const cx = 4 + i * 5; for (let an = 0; an < 6.3; an += 0.5) { const x = cx + Math.cos(an) * 4, y = 7 + Math.sin(an) * 4.5; p.R(an < 3 ? '#a8aeb8' : '#4a4e58', x, y, 1, 1); if ((an * 2 | 0) % 3 === 0) p.R('#d8dce4', x + 1, y - 1, 1, 1); } } p.A('#0e1218', 0.35, 2, 11, 32, 3); }, true);
  T('c29_stumps', 30, 12, p => { for (const [x, y] of [[5, 6], [16, 3], [24, 8]]) { p.E('#4a3a2a', x, y + 2, 4, 2.5); p.E('#c8a878', x, y, 3.5, 2); p.E('#8a6a4a', x, y, 1.5, 1); } }, true);
  T('c29_scrap', 24, 12, p => { p.E('#4a4a52', 6, 7, 5, 3); p.E('#6a6a74', 6, 6, 3, 1.5); p.R('#8a6a4a', 12, 5, 8, 2); p.E('#5a5a62', 18, 9, 4, 2.5); p.R('#2a2a30', 3, 9, 3, 2); }, true);
  T('c29_paper', 18, 10, p => { for (let i = 0; i < 4; i++) { const x = hash(i, 4) * 13, y = hash(i, 5) * 6; p.R('#f1ece0', x, y, 5, 4); p.R('#2a2228', x + 1, y + 1, 3, 1); } }, true);
  T('c29_ferns', 26, 12, p => { for (let i = 0; i < 5; i++) { const x = 3 + i * 5; p.L('#3e6a38', x, 11, x - 3 + i % 3 * 3, 2, 1); p.L('#5a8a44', x + 1, 11, x + 3, 4, 1); } }, true);

  T('c29_goal', 13, 11, ({ R }) => {
    R('#ffd75e', 0, 4, 7, 3);
    for (let c = 6; c <= 12; c++) { const h = 12 - c; R('#ffd75e', c, 5 - h, 1, 2 * h + 1); }
    R('#fff2b0', 1, 5, 9, 1);
  });

  // what you carry
  T('c29_ballots', 16, 12, p => { for (let i = 0; i < 3; i++) p.block(i % 2 ? '#f1ece0' : '#e4dcc8', 1 + i, 8 - i * 3, 14 - i, 3); p.L('#8a6a3a', 7, 0, 7, 11); });
  T('c29_rice', 14, 14, p => { p.E('#d8c8a0', 7, 8, 6, 5); p.block('#c8b890', 4, 1, 6, 4); p.R('#8a6a4a', 4, 4, 6, 1); p.R(sh('#d8c8a0', -0.8), 2, 11, 10, 1); });

  // boss bullets
  T('c29_b_shell', 12, 8, p => { p.E('#c9a24a', 6, 4, 5, 3); p.E('#8a8a96', 9, 4, 2.5, 2.5); p.R('#fff0b0', 3, 3, 3, 1); });
  T('c29_b_leaflet', 10, 8, p => { p.R('#f1ece0', 0, 0, 10, 8); p.R('#c8c0a8', 0, 7, 10, 1); p.R('#8a3a3a', 2, 2, 6, 1); p.R('#4a4450', 2, 4, 5, 1); });
  T('c29_b_spark', 8, 8, p => { p.E('#ff8a2a', 4, 4, 3.5, 3.5); p.E('#ffe08a', 3.5, 3.5, 1.8, 1.8); p.R('#ffffff', 3, 3, 1, 1); });
  T('c29_b_star', 11, 11, p => {
    for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * Math.PI * 2 / 5; p.L(RED, 5.5, 5.5, 5.5 + Math.cos(a) * 5, 5.5 + Math.sin(a) * 5, 2); }
    p.E('#ff6a4a', 5.5, 5.5, 2.5, 2.5); p.R('#ffd27a', 5, 5, 1, 1);
  });

  // The Dividing Line: a border post come to life. One half red, one half
  // blue-grey, barbed wire for arms, a searchlight eye, guns on its shoulders.
  T('c29_divider', 72, 68, p => {
    const { R, A, E, L } = p;
    E('#120a18', 37, 64, 33, 4, 0.45); E('#120a18', 37, 64, 22, 2.5, 0.35);
    // barbed wire arms
    for (const s of [-1, 1]) {
      for (let i = 0; i < 26; i++) { const x = 36 + s * (12 + i), y = 26 + Math.sin(i / 3) * 3 + i * 0.4; R('#3a3a40', x, y, 1, 2); if (i % 5 === 0) { R('#8a8a92', x - 1, y - 2, 3, 1); R('#8a8a92', x, y - 3, 1, 4); } }
      for (const x of [s < 0 ? 6 : 64]) { R('#5a4a36', x, 22, 3, 22); R(sh('#5a4a36', 0.8), x, 22, 1, 22); }
    }
    // the post: striped, red on the left, steel on the right
    for (let j = 0; j < 40; j++) {
      for (let i = 0; i < 26; i++) {
        const left = i < 13, band = ((j + (left ? 0 : 5)) / 5 | 0) % 2;
        const base = left ? (band ? '#c8302c' : '#e8e0d0') : (band ? '#4a5a7a' : '#d8dce8');
        R(sh(base, i === 0 ? 0.8 : i === 25 ? -1 : j > 34 ? -0.6 : 0), 23 + i, 12 + j, 1, 1);
      }
    }
    R('#1a1418', 35, 10, 2, 44);   // the line itself, down the middle
    // the head: a guard hut roof and the searchlight eye
    for (let j = 0; j < 8; j++) R(sh('#5a5048', 0.7 - j / 6), 20 + Math.max(0, 8 - j) * 1.2, 2 + j, 32 - Math.max(0, 8 - j) * 2.4, 1);
    R('#16141e', 27, 18, 18, 8);
    E('#ffe9a8', 36, 22, 10, 6, 0.18); E('#c89a3a', 36, 22, 5, 3.5); E(LAMP, 36, 22, 3.8, 2.6); E('#fffbe8', 35.5, 21.5, 1.6, 1.2);
    // shoulder guns
    for (const [x, d] of [[22, -1], [50, 1]]) { R('#2a2e38', x - 3, 12, 6, 5); L('#2a2e38', x, 14, x + d * 10, 8, 2); E('#ff8a3a', x + d * 11, 7, 1.5, 1.5, 0.8); }
    // a mouth of sandbags
    for (let i = 0; i < 4; i++) { E('#a8966c', 28 + i * 5, 40, 3, 2); R('#6a5a3a', 26 + i * 5, 41, 5, 1); }
    // feet: concrete blocks
    for (const x of [20, 42]) { p.block('#8a8a80', x, 52, 12, 10); R('#5a5a54', x, 61, 12, 1); }
    // a red star glows on one side, a white sun on the other
    E('#ff6a4a', 29, 32, 3, 3, 0.9); E('#ffd27a', 29, 32, 1, 1);
    E('#ffffff', 43, 32, 3, 3, 0.9); E('#4a5a7a', 43, 32, 1.2, 1.2);
  });
}

// ---------------------------------------------------------------- minigame backdrops

// One dim painted scene per game, the size of the inside of the panel.
const BACKS = {
  estate: ['#5a7a9a', '#b8a878', 'fields'], rim: ['#4a6a8a', '#8aa8b8', 'sea'], supply: ['#3a5a7a', '#c8b890', 'beach'],
  launch: ['#5a5a6a', '#a8a8a0', 'yard'], crane: ['#4a5060', '#9a9890', 'yard'], harvest: ['#7a9ab0', '#6a8a4a', 'terraces'],
  water: ['#8aa8b8', '#5a8a4a', 'terraces'], purge: ['#6a4a4a', '#a8806a', 'gate'], people: ['#4a6a5a', '#3a5a3a', 'hills'],
};
function paintBacks(scene) {
  Object.entries(BACKS).forEach(([key, [top, bot, kind]]) => tex(scene, 'c29_bg_' + key, 396, 218, p => {
    const { R, E, A, L } = p, a = rgb(top), b = rgb(bot);
    for (let y = 0; y < 218; y += 4) { const t = y / 218; R(hexOf(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t), 0, y, 396, 4); }
    const far = sh(bot, -1.2), near = sh(bot, -1.8);
    if (kind === 'fields') {
      for (let x = 0; x < 396; x += 2) R(far, x, 110 + Math.round(8 * Math.sin(x / 50)), 2, 20);
      for (let y = 130; y < 218; y += 10) { R(sh(bot, -0.3 + (y % 20 ? 0.3 : 0)), 0, y, 396, 10); for (let x = (y % 20) * 3; x < 396; x += 60) R(near, x, y, 1, 10); }
      for (const x of [60, 300]) { R(near, x, 96, 40, 20); for (let j = 0; j < 8; j++) R(near, x - 4 + j, 96 - j, 48 - j * 2, 1); }
    }
    if (kind === 'sea' || kind === 'beach') {
      R(sh(top, -0.8), 0, 130, 396, 88); for (let i = 0; i < 60; i++) A('#c8e0f0', 0.4, hash(i, 1) * 390, 134 + hash(i, 2) * 80, 10, 1);
      for (const x of [40, 250]) { R(far, x, 118, 80, 12); for (let j = 0; j < 10; j++) R(far, x + j * 2, 118 - j, 80 - j * 4, 1); }
      if (kind === 'beach') for (let x = 0; x < 396; x += 2) R('#c8b890', x, 168 + Math.round(6 * Math.sin(x / 40)), 2, 50);
    }
    if (kind === 'yard') {
      for (let i = 0; i < 10; i++) { const x = i * 42, h = 50 + hash(i, 3) * 50; R(far, x, 160 - h, 32, h); for (let y = 160 - h + 6; y < 160; y += 8) for (let wx = x + 4; wx < x + 28; wx += 7) A(LAMP, hash(wx, y) < 0.25 ? 0.6 : 0.12, wx, y, 3, 3); }
      L(near, 60, 30, 60, 170, 4); L(near, 20, 34, 200, 34, 3); L(near, 330, 50, 330, 170, 4); L(near, 260, 54, 396, 54, 3);
      R(near, 0, 160, 396, 58);
    }
    if (kind === 'terraces') {
      for (let k = 0; k < 6; k++) { const y = 80 + k * 22; for (let x = 0; x < 396; x += 2) R(sh(bot, -0.6 + k * 0.15), x, y + Math.round(6 * Math.sin(x / 40 + k)), 2, 24); for (let x = 0; x < 396; x += 2) A('#c8e0f0', 0.25, x, y + 2 + Math.round(6 * Math.sin(x / 40 + k)), 2, 1); }
      E('#ffe8b0', 320, 50, 18, 18, 0.5);
    }
    if (kind === 'gate') { R(near, 40, 110, 316, 70); for (const x of [80, 140, 198, 256, 306]) { R('#1a0c0a', x - 10, 140, 20, 40); } for (let j = 0; j < 18; j++) R(sh('#a88030', -0.6 - j / 30), 60 + j * 2, 92 + j, 276 - j * 4, 1); R(near, 0, 180, 396, 38); }
    if (kind === 'hills') { for (const [h, c] of [[90, far], [130, near]]) for (let x = 0; x < 396; x += 2) R(c, x, h + Math.round(20 * Math.sin(x / 37) + 10 * Math.sin(x / 13)), 2, 218); for (let i = 0; i < 30; i++) A('#d8e8e0', 0.25, hash(i, 8) * 396, 80 + hash(i, 9) * 40, 40, 2); }
    R(near, 0, 200, 396, 18);
    A('#08060e', 0.35, 0, 0, 396, 218);
  }, true));
}

// ---------------------------------------------------------------- people

const helmet = col => (P, E, o, back, k) => { E(col, 11.5, 7, 7, 2.5, false, 9); E(sh(col, 0.5), 11.5, 6, 4.8, 3.2, false, 9); P(sh(col, 1), 9, 4, 3, 1, true); k.locks(); };
const kepi = col => (P, E, o, back, k) => { P(col, 7, 3, 10, 6); P(sh(col, 0.8), 7, 3, 10, 1, true); P(INK, 6, 8, 12, 1); P(GOLDC, 8, 7, 8, 1, true); k.locks(); };
const peaked = (col, band) => (P, E, o, back, k) => { E(col, 11.5, 5.5, 6.4, 3, false, 9); P(INK, 6, 8, 12, 1); if (band) P(band, 7, 7, 10, 1, true); P(GOLDC, 11, 5, 2, 1, true); k.locks(); };
const maocap = (col, star) => (P, E, o, back, k) => { E(col, 11.5, 6.4, 5.6, 3, false, 9); P(sh(col, -0.8), 7, 8, 10, 1); if (star) P(RED, 11, 5, 2, 2, true); k.locks(); };
const pith = col => (P, E, o, back, k) => { E(col, 11.5, 6, 7.5, 4, false, 9); P(sh(col, 0.8), 8, 3, 6, 1, true); P(sh(col, -0.8), 4, 9, 16, 1); k.locks(); };
const redbook = (P) => { P('#c8262c', 0, 19, 4, 5); P('#ff8a7a', 0, 19, 4, 1, true); };
const wrench = (P) => { P('#8a94a0', 21, 14, 1, 10); P('#8a94a0', 20, 13, 3, 2); };
const mask = (P) => { P('#2a2a30', 20, 6, 4, 6); P('#ffb060', 21, 8, 2, 1, true); };

export const CAST = {
  c29_birdgirl: { skin: 'tan', tunic: '#b85a4a', legs: '#4a5a7a', hat: 'longhair', hair: '#1a1018', tresses: '#1a1018', kid: true },
  c29_trucker: { skin: 'tan', tunic: '#5a6248', legs: '#4a4a3e', hat: 'cap', hatCol: '#4a5238', beard: '#b8b4b0', old: true },
  // Tokyo
  c29_clerk: { skin: 'tan', tunic: '#3a3e4a', legs: '#2a2c34', hat: 'bald', collar: '#ffffff', item: 'book' },
  c29_farmer: { skin: 'tan', tunic: '#7a6a52', legs: '#5a4630', hat: 'kasa', sash: '#3a2a22', item: 'staff' },
  c29_voter: { skin: 'pale', robe: '#5a6a8a', hat: 'longhair', collar: W_, sash: '#c8a0a0', item: 'scroll' },
  c29_unionman: { skin: 'tan', tunic: '#4a5a6a', legs: '#3a3a44', hat: 'band', hatCol: W_, sash: RED, item: 'hammer' },
  c29_macarthur: { skin: 'pale', tunic: '#a89a6a', legs: '#8a7a52', hat: peaked('#8a7a52', '#5a4a2a'), collar: '#d8d0b8', item: 'staff' },
  c29_newsboy: { skin: 'tan', tunic: '#8a6a4a', legs: '#4a4a5a', hat: 'cap', hatCol: '#3a3a44', item: 'tray' },
  c29_printer: { skin: 'tan', tunic: '#5a5a48', legs: '#3a3a30', hat: 'band', hatCol: '#e8e0d0', moustache: '#2a1c18', item: 'scroll' },
  c29_teacher: { skin: 'pale', robe: '#4a3a5a', hat: 'longhair', collar: W_, item: 'book' },
  c29_tokyoite: { skin: 'tan', tunic: '#5a5048', legs: '#3a3a44', hat: 'cap', hatCol: '#2a2a30' },
  c29_tokyoite2: { skin: 'pale', robe: '#7a5a6a', hat: 'longhair', sash: '#e8c0a0', item: 'tray' },
  c29_gi: { skin: 'fair', tunic: '#6a6a48', legs: '#5a5a3e', hat: helmet('#5a6040'), boots: INK, item: 'musket' },
  // Quemoy
  c29_rocofficer: { skin: 'tan', tunic: '#7a7a58', legs: '#5a5a44', hat: peaked('#5a5a44', '#2a3a6a'), collar: '#2a3a6a', item: 'staff' },
  c29_rocvet: { skin: 'tan', tunic: '#6a6a50', legs: '#4a4a3a', hat: 'bald', moustache: '#8a8a8a', item: 'staff' },
  c29_twfarmer: { skin: 'brown', tunic: '#8a7a5a', legs: '#5a4a3a', hat: 'kasa', sash: '#3a5a2a' },
  c29_ussailor: { skin: 'fair', tunic: '#f1ece0', legs: '#2a3a6a', hat: 'cap', hatCol: '#ffffff', collar: '#2a3a6a' },
  c29_watcher: { skin: 'tan', tunic: '#6a6a48', legs: '#4a4a3a', hat: helmet('#5a5a40'), item: 'book', boots: INK },
  c29_boatpilot: { skin: 'brown', tunic: '#4a5a6a', legs: '#3a4a5a', hat: 'cap', hatCol: '#3a4a5a', moustache: '#2a1c18' },
  c29_leafletman: { skin: 'tan', tunic: '#7a7a58', legs: '#5a5a44', hat: maocap('#5a5a44'), item: 'tray' },
  c29_radioop: { skin: 'tan', tunic: '#6a6a50', legs: '#4a4a3a', hat: 'band', hatCol: '#2a2a30', item: 'book' },
  c29_rocsoldier: { skin: 'tan', tunic: '#6a6a48', legs: '#4a4a3a', hat: helmet('#4a5a3a'), item: 'musket', boots: INK },
  // Shipyard
  c29_foreman: { skin: 'tan', tunic: '#5a6a7a', legs: '#3a4a5a', hat: helmet('#e8b030'), item: 'scroll' },
  c29_grandma: { skin: 'tan', robe: '#e8e0d0', hat: 'scarf', hatCol: '#c8c0b0', sash: '#a85a5a', item: 'staff' },
  c29_korvet: { skin: 'tan', tunic: '#5a5a48', legs: '#3a3a34', hat: 'cap', hatCol: '#3a3a34', moustache: '#9a9a9a', item: 'staff' },
  c29_student: { skin: 'pale', tunic: '#2a2a34', legs: '#2a2a34', hat: 'cap', hatCol: '#2a2a34', collar: '#ffffff', item: 'book' },
  c29_chung: { skin: 'tan', tunic: '#3a3e4a', legs: '#2a2c34', hat: 'bald', collar: '#ffffff', sash: '#8a3a3a', item: 'scroll' },
  c29_shipwright: { skin: 'tan', tunic: '#4a6a8a', legs: '#3a4a5a', hat: helmet('#e8e0d0'), item: 'scroll' },
  c29_craneop: { skin: 'brown', tunic: '#4a6a8a', legs: '#3a4a5a', hat: helmet('#e8b030'), item: wrench },
  c29_welder: { skin: 'tan', tunic: '#5a5048', legs: '#3a3a34', hat: helmet('#5a5a60'), item: mask },
  c29_yardworker: { skin: 'tan', tunic: '#4a6a8a', legs: '#3a4a5a', hat: helmet('#e8b030') },
  c29_yardworker2: { skin: 'brown', tunic: '#4a6a8a', legs: '#3a4a5a', hat: helmet('#e8e0d0'), item: 'hammer' },
  // Commune
  c29_brigade: { skin: 'tan', tunic: '#3a4a6a', legs: '#3a4a6a', hat: maocap('#3a4a6a', true), item: 'scroll' },
  c29_elder: { skin: 'tan', tunic: '#4a4a5a', legs: '#3a3a44', hat: 'bald', beard: '#d8d8d8', item: 'staff' },
  c29_driver: { skin: 'tan', tunic: '#3a4a6a', legs: '#3a4a6a', hat: 'scarf', hatCol: RED, item: wrench },
  c29_sparrowboy: { skin: 'tan', tunic: '#6a5a4a', legs: '#4a4a5a', hat: 'cap', hatCol: '#4a4a5a', item: 'hammer' },
  c29_tender: { skin: 'brown', tunic: '#5a4a3a', legs: '#3a3a30', hat: 'band', hatCol: '#e8e0d0', item: 'staff' },
  c29_terracewatch: { skin: 'tan', tunic: '#5a6a7a', legs: '#4a4a5a', hat: 'kasa', item: 'staff' },
  c29_sluicekeeper: { skin: 'brown', tunic: '#4a5a6a', legs: '#3a3a44', hat: 'kasa', sash: '#3a2a22', item: 'hammer' },
  c29_communeteacher: { skin: 'pale', tunic: '#5a6a8a', legs: '#3a4a6a', hat: 'longhair', collar: W_, item: 'book' },
  c29_peasant: { skin: 'tan', tunic: '#4a5a7a', legs: '#3a4a5a', hat: 'kasa' },
  c29_peasant2: { skin: 'brown', tunic: '#5a5a4a', legs: '#4a4a3a', hat: 'scarf', hatCol: '#6a8aa8', item: 'tray' },
  // Beijing
  c29_yunruo: { skin: 'pale', tunic: '#3a4a6a', legs: '#2a3a5a', hat: 'cap', hatCol: '#3a4a6a', collar: '#e8e0d0', item: 'book' },
  c29_redguard: { skin: 'tan', tunic: '#5a6a3e', legs: '#4a5a34', hat: maocap('#5a6a3e', true), sash: RED, item: redbook },
  c29_redguard2: { skin: 'pale', tunic: '#5a6a3e', legs: '#4a5a34', hat: 'longhair', sash: RED, item: redbook },
  c29_prof: { skin: 'pale', tunic: '#4a4a5a', legs: '#3a3a44', hat: 'bald', collar: W_, item: 'book' },
  c29_shworker: { skin: 'tan', tunic: '#3a4a6a', legs: '#3a4a6a', hat: maocap('#3a4a6a'), sash: RED, item: 'hammer' },
  c29_zhou: { skin: 'pale', tunic: '#5a5a5e', legs: '#4a4a4e', hat: 'bald', collar: '#5a5a5e', item: 'scroll' },
  c29_teaseller: { skin: 'tan', tunic: '#5a6a7a', legs: '#4a4a5a', hat: 'scarf', hatCol: '#e8e0d0', item: 'tray' },
  // Vietnam
  c29_giap: { skin: 'tan', tunic: '#6a6a48', legs: '#5a5a3e', hat: pith('#6a7048'), item: 'scroll' },
  c29_scholar: { skin: 'tan', robe: '#2a2a34', hat: 'band', hatCol: '#2a2a34', beard: '#d8d8d8', item: 'book' },
  c29_planter: { skin: 'brown', tunic: '#4a4a40', legs: '#3a3a30', hat: 'kasa', item: 'staff' },
  c29_cadre: { skin: 'tan', tunic: '#5a6a44', legs: '#4a5a3a', hat: pith('#5a6a44'), item: 'book' },
  c29_ho: { skin: 'tan', tunic: '#c8b890', legs: '#a89870', hat: 'bald', beard: '#e8e8e8', item: 'staff' },
  c29_diplomat: { skin: 'fair', tunic: '#2a2a3a', legs: '#2a2a3a', hat: 'bald', collar: '#ffffff', sash: '#5a3a5a', item: 'book' },
  c29_keeper: { skin: 'brown', tunic: '#5a5a40', legs: '#3a3a30', hat: 'kasa', sash: '#3a2a22', item: 'tray' },
  c29_hillfolk: { skin: 'brown', robe: '#2a2a3a', hat: 'band', hatCol: RED, sash: '#4a7aa8', item: 'staff' },
  c29_porter: { skin: 'tan', tunic: '#5a6a44', legs: '#4a5a3a', hat: 'kasa', item: 'tray' },
};
// Walking figures that match the dialogue faces (sex, age, skin, headwear).
Object.assign(CAST, {
  c29_schoolchild: { ...CAST.c29_student, kid: true },
  c29_printshopowner: { ...CAST.c29_printer, old: true },
  c29_refugeegrandmother: { ...CAST.c29_grandma, old: true },
  c29_oldunionman: { ...CAST.c29_unionman, old: true },
  c29_communeleader: { ...CAST.c29_cadre, old: true },
  c29_villagegrandmother: { ...CAST.c29_hillfolk, old: true },
  c29_redguard: { ...CAST.c29_redguard, tresses: '#1a1018' },
  c29_newsboy: { ...CAST.c29_newsboy, kid: true },
  c29_sparrowboy: { ...CAST.c29_sparrowboy, kid: true },
  c29_farmer: { ...CAST.c29_farmer, old: true },
  c29_chung: { ...CAST.c29_chung, old: true },
  c29_sluicekeeper: { ...CAST.c29_sluicekeeper, old: true },
  c29_prof: { ...CAST.c29_prof, old: true },
  c29_teaseller: { ...CAST.c29_teaseller, old: true },
  c29_keeper: { ...CAST.c29_keeper, old: true }
});

export function paintArt(scene) {
  for (const [k, [w, h, f]] of Object.entries(BUILDINGS)) coreTex(scene, k, w, h, p => { f(p); fade(p.c, w, h); });   // the detailed buildings come first, so they stand in for the older ones below
  paintBuildings(scene);
  paintSmall(scene);
  paintBacks(scene);
  paintPeople(scene, CAST);
}

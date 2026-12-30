// Chapter 25 art: the houses, halls, docks, streets, factories and skylines
// of a globalizing world, painted in code at boot (no image files).
//
// PALETTE: deep navy night #1c2440, glass cyan #7ec8e0, container orange
// #d8722e, steel grey #8a94a2, screen teal #3ad0c0, sodium lamp #ffc46a,
// Kerala laterite #a8503a and palm green #3f7a3a. Light comes from the top
// left. Buildings cast a soft shadow to the lower right, have lit and shaded
// faces, a shadow band under the eaves and some texture. Ground and walls are
// painted in world.js.
import { paintPeople } from '../../core/people.js';
import { tex as raise } from '../../core/paintkit.js';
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
  paint(p);
  if (!noLine) outline(c, w, h);
  t.refresh();
}
export { tex, sh, hash, rgb, hexOf };

// ---------------------------------------------------------------- shared bits

const NAVY = '#1c2440', GLASS = '#7ec8e0', ORANGE = '#d8722e', STEEL = '#8a94a2', TEAL = '#3ad0c0', SODIUM = '#ffc46a';
const BOXES = ['#c8682a', '#2a6a9a', '#a83a34', '#3a7a5a', '#d8b03a', '#6a4a8a', '#8a8e96'];
const LAT = '#a8503a', PALM = '#3f7a3a', CONC = '#a8a49a', INK = '#22202e', W_ = '#f1ece0';

// A curtain of glass: panes that catch the sky, mullions, a diagonal glint.
function glass(p, x, y, ww, hh, tint = GLASS, lit = 0.15, seed = 1) {
  const { R, A } = p;
  R(sh(tint, -1.3), x, y, ww, hh);
  for (let j = 0; j < hh; j += 6) for (let i = 0; i < ww; i += 5) {
    const t = j / hh, on = hash(x + i, y + j, seed) < lit;
    R(on ? SODIUM : sh(tint, 0.5 - t * 1.6), x + i + 1, y + j + 1, 4, 5);
    if (!on) A('#ffffff', 0.18, x + i + 1, y + j + 1, 1, 5);
  }
  for (let i = -hh; i < ww; i += 23) for (let k = 0; k < hh; k++) if (i + k >= 0 && i + k < ww - 2) A('#ffffff', 0.12, x + i + k, y + hh - 1 - k, 3, 1);
  A('#0c0a1a', 0.3, x + Math.round(ww * 0.75), y, Math.round(ww * 0.25), hh);
  R(sh(tint, 1), x, y, ww, 1); R(sh(tint, -1.6), x, y + hh - 1, ww, 1);
}

// A satellite dish on a short post, facing up and to the left.
function dish(p, cx, cy, r = 7, col = '#e4e6ea') {
  const { R, E, L } = p;
  R('#5a5e6a', cx + 1, cy, 2, r + 3); E(sh(col, -0.9), cx, cy, r, r * 0.8); E(col, cx - 1, cy - 1, r - 1, r * 0.7); E(sh(col, 0.8), cx - 3, cy - 2, r * 0.4, r * 0.3);
  L('#5a5e6a', cx, cy, cx + r - 1, cy - r + 1); R('#3a3e4a', cx + r - 2, cy - r, 3, 3);
}

// A glowing TV screen with a picture of far-off places.
function screen(p, x, y, ww, hh, seed = 0) {
  const { R, A } = p;
  R('#20222c', x - 1, y - 1, ww + 2, hh + 2);
  const cols = ['#3ad0c0', '#e85a8a', '#f4b43a', '#6a8aff'];
  R(cols[seed % 4], x, y, ww, hh);
  R(sh(cols[(seed + 1) % 4], 0.4), x + 1, y + hh - 3, ww - 2, 2);
  R('#fff6d8', x + (ww >> 1) - 1, y + 2, 2, hh - 5);
  A('#ffffff', 0.35, x, y, ww, 1); A('#000000', 0.25, x, y + hh - 1, ww, 1);
}

// A terracotta tiled roof with rolls of tiles, hipped at the ends.
function tiles(p, col, x, y, ww, hh) {
  const { R, A } = p;
  for (let j = 0; j < hh; j++) {
    const inset = Math.round((hh - j) * 0.9);
    R(sh(col, j < hh * 0.4 ? 0.6 : -0.2 - j / hh * 0.6), x + inset, y + j, ww - inset * 2, 1);
    for (let i = x + inset + (j % 2) * 2; i < x + ww - inset; i += 4) R(sh(col, -1), i, y + j, 1, 1);
  }
  R(sh(col, -1.4), x - 1, y + hh, ww + 2, 2); A('#1a0c2a', 0.35, x + 2, y + hh + 2, ww - 4, 3);
}

// ---------------------------------------------------------------- Kerala

function kHouse(T, key, wallCol, roofCol, withDish) {
  T(key, 80, 74, p => {
    p.cast(10, 70, 60, 4);
    p.wall(wallCol, 10, 34, 60, 36);
    // a deep verandah: shadow, pillars, a step
    p.A('#1a0c2a', 0.35, 12, 46, 56, 18);
    for (const x of [14, 30, 46, 62]) p.column(W_, x, 44, 24, 3);
    p.door(35, 50, 10, 20, '#7a3a22'); p.window(19, 50, 8, 9); p.window(53, 50, 8, 9);
    p.steps('#9a8e7e', 26, 70, 28);
    tiles(p, roofCol, 2, 14, 76, 22);
    p.R(sh(roofCol, -0.6), 38, 10, 4, 6);
    if (withDish) dish(p, 64, 14, 6);
    // potted tulsi and a hanging lamp
    p.R('#8a4a2a', 4, 62, 6, 7); p.E('#4b863f', 7, 60, 4, 3); p.E('#ffc46a', 40, 47, 1.5, 1.5);
  });
}

function paintKerala(scene) {
  const T = (k, w, h, f, n) => tex(scene, k, w, h, f, n);
  kHouse(T, 'c25_house', '#e8d6a8', '#b0482e', false);
  kHouse(T, 'c25_house2', '#a8d0c8', '#9a3e2a', true);

  // The TV and electronics shop: a concrete front, a roll shutter half up, a
  // wall of glowing screens, a sign and two dishes on the roof.
  T('c25_tvshop', 112, 90, p => {
    p.cast(8, 86, 96, 4);
    p.wall('#d8d2c4', 8, 30, 96, 56);
    p.R('#2a7a8a', 10, 30, 92, 12); p.R(sh('#2a7a8a', 1), 10, 30, 92, 1); p.R(sh('#2a7a8a', -1), 10, 41, 92, 1);
    for (let x = 16; x < 96; x += 7) p.R(x % 14 ? '#f4f1e8' : '#ffd44a', x, 34, 4, 4);
    p.R('#2a2c34', 14, 46, 84, 34);
    for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) screen(p, 18 + i * 13, 49 + r * 10, 10, 7, i + r);
    p.A('#3ad0c0', 0.12, 4, 78, 104, 10);
    for (let y = 44; y < 47; y++) p.R('#8a8e98', 12, y, 88, 1);
    for (let x = 12; x < 100; x += 3) p.R('#6a6e78', x, 44, 1, 3);
    p.R('#8a8478', 8, 80, 96, 6); p.R(sh('#8a8478', 1), 8, 80, 96, 1);
    p.R(sh('#d8d2c4', -0.6), 8, 22, 96, 8); p.R(sh('#d8d2c4', 0.7), 8, 22, 96, 1);
    dish(p, 26, 12, 8); dish(p, 86, 14, 6, '#c8ccd4');
    p.L('#3a3e4a', 30, 18, 60, 24); p.L('#3a3e4a', 88, 20, 70, 24);
  });

  // The bottling plant: a long corrugated shed, a steel tank, pipes and a
  // belt of glass bottles. No brand on it.
  T('c25_plant', 148, 108, p => {
    p.cast(8, 102, 132, 5);
    // tank
    p.R('#6a707a', 108, 22, 30, 74); p.R('#9aa2ae', 108, 22, 8, 74); p.R('#4a505a', 132, 22, 6, 74);
    p.E('#b0b8c4', 123, 22, 15, 4); for (let y = 30; y < 96; y += 12) p.R('#4a505a', 108, y, 30, 1);
    p.L('#c8ccd4', 112, 22, 112, 96);
    // shed
    p.R('#8a929e', 6, 44, 106, 54);
    for (let x = 6; x < 112; x += 4) { p.R('#b4bcc6', x, 44, 1, 54); p.R('#6a727e', x + 2, 44, 1, 54); }
    for (let j = 0; j < 14; j++) p.R(sh('#7a828e', 0.6 - j * 0.12), 4 + j, 30 + j, 110 - j * 2, 1);
    p.A('#1a0c2a', 0.35, 6, 44, 106, 4);
    p.R('#2a2c34', 20, 66, 28, 32); p.A('#ffc46a', 0.3, 22, 68, 24, 28);
    for (let x = 24; x < 44; x += 4) { p.R('#7ab8a0', x, 84, 2, 6); p.R('#c8f0e0', x, 84, 1, 2); }
    p.R('#3a3e4a', 18, 90, 34, 3);
    for (const x of [62, 84]) p.window(x, 56, 12, 10);
    // pipes from the shed to the tank and down to the ground
    p.R('#b07a3a', 100, 52, 22, 4); p.R(sh('#b07a3a', 1), 100, 52, 22, 1);
    p.R('#b07a3a', 96, 52, 4, 46); p.R(sh('#b07a3a', 1), 96, 52, 1, 46);
    p.E('#4a6a7a', 98, 100, 8, 2, 0.6);
    // short chimney with a wisp
    p.R('#8a5a4a', 68, 10, 7, 22); p.R('#3a2a2a', 67, 9, 9, 3); p.E('#c8ccd4', 76, 6, 6, 3, 0.5);
  });

  // The pageant stage: a raised wooden platform, a marigold garland, lights.
  T('c25_stage', 112, 58, p => {
    p.cast(6, 54, 100, 4);
    p.R('#5a3a2a', 10, 8, 3, 34); p.R('#5a3a2a', 99, 8, 3, 34);
    p.R('#7a2a3a', 13, 8, 86, 26); for (let x = 13; x < 99; x += 6) p.R('#5a1e2c', x, 8, 2, 26);
    for (let x = 13; x < 99; x += 3) { const y = 10 + Math.round(Math.sin((x - 13) / 86 * Math.PI) * 6); p.E(x % 2 ? '#f4a62a' : '#ffd44a', x, y, 1.6, 1.6); }
    for (let x = 16; x < 98; x += 10) { p.E('#ffe6a8', x, 6, 2, 2); p.A('#ffe6a8', 0.15, x - 4, 6, 8, 10); }
    p.block('#8a5a3a', 4, 34, 104, 18);
    for (let x = 4; x < 108; x += 8) p.R(sh('#8a5a3a', -0.8), x, 35, 1, 16);
    p.R(sh('#8a5a3a', 1), 4, 34, 104, 2);
    p.steps('#8a5a3a', 44, 52, 24);
  });

  T('c25_well', 30, 34, p => {
    p.cast(3, 31, 24, 3);
    p.E('#6a5a4a', 15, 24, 12, 6); p.E('#2a3a44', 15, 22, 9, 4); p.E('#5a7a8a', 13, 21, 4, 1.5);
    for (let a = 0; a < 12; a++) { const x = 15 + Math.cos(a / 12 * Math.PI * 2) * 11, y = 24 + Math.sin(a / 12 * Math.PI * 2) * 5; p.R(sh(LAT, (a % 3) * 0.3 - 0.3), x - 2, y - 1, 4, 3); }
    p.R('#5a3a22', 4, 4, 2, 20); p.R('#5a3a22', 24, 4, 2, 20); p.R('#7a5a3a', 3, 3, 24, 3);
    p.L('#c8b890', 15, 6, 15, 16); p.block('#8a6a4a', 13, 14, 5, 4);
  });

  T('c25_palm', 44, 78, p => {
    p.E('#1a0c2a', 24, 75, 14, 3, 0.3);
    for (let j = 0; j < 54; j++) { const x = 20 + Math.round(Math.sin(j / 18) * 3); p.R(j % 5 === 0 ? '#5a4232' : '#7a5c44', x, 24 + j, 5, 1); p.R('#9a7a5a', x, 24 + j, 1, 1); }
    const frond = (ang, len, col) => {
      for (let i = 0; i < len; i++) {
        const x = 22 + Math.cos(ang) * i, y = 22 + Math.sin(ang) * i + (i * i) / (len * 1.4);
        p.R(col, x, y, 2, 1);
        if (i > 3 && i % 2 === 0) { p.R(sh(col, -0.6), x, y + 1, 1, 3); p.R(sh(col, 0.5), x + 1, y - 2, 1, 2); }
      }
    };
    [[-2.9, 20], [-2.3, 18], [-1.6, 12], [-0.8, 18], [-0.2, 20], [0.5, 16], [2.6, 15]].forEach(([a, l], i) => frond(a, l, i % 2 ? PALM : '#4f9a48'));
    for (const [x, y] of [[20, 24], [24, 25], [22, 27]]) { p.E('#6a5a2a', x, y, 2.2, 2.2); p.R('#a8944a', x - 1, y - 1, 1, 1); }
  });

  T('c25_puddle', 30, 12, p => { p.E('#4a6a7a', 15, 6, 14, 5, 0.65); p.E('#8ab8c8', 11, 5, 6, 1.5, 0.5); }, true);
  T('c25_fronds', 34, 16, p => { for (let i = 0; i < 30; i++) { p.R(i % 2 ? '#6a7a3a' : '#8a8a4a', 2 + i, 8 + Math.round(Math.sin(i / 5) * 2), 1, 1); if (i % 3 === 0) p.R('#5a6a2a', 2 + i, 5 + Math.round(Math.sin(i / 5) * 2), 1, 3); } }, true);
  // a long wooden canoe of the backwaters
  T('c25_boat', 56, 22, p => {
    p.E('#1a2a34', 28, 18, 26, 3, 0.4);
    for (let i = 0; i < 52; i++) { const d = Math.abs(i - 26) / 26, top = 10 + Math.round(d * d * 6); p.R('#5a3a22', 2 + i, top, 1, 16 - top); p.R('#8a5a32', 2 + i, top, 1, 1); }
    p.R('#3a2418', 12, 12, 32, 2);
    p.E('#e8dcc0', 30, 8, 7, 4); p.R('#8a6a3a', 22, 8, 16, 4);
    p.R('#6a4a2a', 46, 0, 1, 14);
  });

  // ---- village clutter, so no stretch of ground sits empty
  // wooden crates, one stacked on two
  T('c25_crates', 30, 26, p => {
    const crate = (x, y, w, h, col) => { p.block(col, x, y, w, h); p.R(sh(col, -0.8), x + 1, y + (h >> 1), w - 2, 1); p.L(sh(col, -0.6), x + 1, y + 1, x + w - 2, y + h - 2); p.R(sh(col, 1.1), x, y, w, 1); };
    crate(1, 13, 13, 12, '#9a6a3a'); crate(15, 14, 13, 11, '#8a5e34'); crate(7, 3, 13, 11, '#a8783e');
    p.A('#1a0c2a', 0.25, 14, 14, 1, 11);
  });
  // a cluster of clay water pots
  T('c25_pots', 24, 18, p => {
    const pot = (cx, cy, r, col) => { p.E(sh(col, -0.9), cx + 1, cy + 1, r, r * 0.9); p.E(col, cx, cy, r, r * 0.9); p.E(sh(col, 0.9), cx - r * 0.4, cy - r * 0.35, r * 0.35, r * 0.25); p.R(sh(col, -1.2), cx - 2, cy - r * 0.9 - 1, 5, 2); p.R(sh(col, 0.4), cx - 2, cy - r * 0.9 - 2, 5, 1); };
    pot(7, 11, 5, '#b05a32'); pot(17, 12, 5, '#9a4a2a'); pot(12, 7, 4, '#c06a3a');
  });
  // a broad-leaved banana plant
  T('c25_banana', 30, 34, p => {
    p.R('#6a7a3a', 13, 14, 4, 20); p.R('#8a9a4a', 13, 14, 1, 20); p.R('#4a5a2a', 16, 14, 1, 20);
    const leaf = (x0, y0, dx, dy, col) => { for (let i = 0; i < 14; i++) { const x = x0 + dx * i, y = y0 + dy * i + i * i / 22; p.R(col, x - 2, y - 1, 5, 3); p.R(sh(col, 0.8), x - 2, y - 1, 5, 1); p.R(sh(col, -0.9), x, y, 1, 1); } };
    leaf(15, 15, -1, -0.8, '#3a7a34'); leaf(15, 15, 1, -0.9, '#4a8a3a'); leaf(15, 13, -0.3, -1, '#5a9a44'); leaf(15, 16, 1, -0.2, '#3a7034'); leaf(15, 16, -1, 0, '#2e6a2e');
    p.E('#8a3a3a', 18, 20, 2, 3);
  });
  // a red hibiscus bush
  T('c25_hibiscus', 22, 16, p => {
    p.E('#1e4a24', 12, 10, 10, 6); p.E('#2e6a30', 10, 8, 8, 5); p.E('#3e7e3a', 8, 6, 4, 3);
    for (const [x, y] of [[5, 8], [12, 5], [16, 9], [9, 11], [14, 12]]) { p.R('#e8343a', x, y, 3, 2); p.R('#ff8a7a', x, y, 1, 1); p.R('#f4d040', x + 1, y + 1, 1, 1); }
  });
  // a two-wheeled handcart with sacks
  T('c25_handcart', 36, 22, p => {
    p.R('#4a3020', 0, 9, 10, 2);
    p.block('#7a5232', 8, 6, 24, 7); p.R('#5a3a22', 8, 13, 24, 2);
    p.E('#c8b48a', 15, 5, 5, 3); p.E('#b8a47a', 24, 5, 5, 3); p.E('#d8c49a', 19, 2, 4, 2.5); p.R('#8a7a5a', 14, 4, 1, 2);
    p.E('#2a1a12', 20, 17, 4.5, 4.5); p.E('#6a4a2a', 20, 17, 3, 3); p.R('#2a1a12', 20, 17, 1, 1);
  });
  // a heap of green coconuts
  T('c25_coconuts', 22, 12, p => { for (const [x, y] of [[5, 8], [10, 9], [15, 8], [8, 5], [13, 5], [10, 2]]) { p.E('#3a5a22', x + 1, y + 1, 3.5, 3); p.E('#6a9a3a', x, y, 3.5, 3); p.R('#9aca5a', x - 2, y - 2, 2, 1); } });
  // a small chai stall: a counter, a kettle on a burner, a lamp under the awning
  T('c25_teastall', 46, 40, p => {
    p.R('#5a3a22', 3, 10, 2, 28); p.R('#5a3a22', 41, 10, 2, 28);
    for (let i = 0; i < 46; i += 6) { p.R(i % 12 ? '#e8dcc0' : '#2e7a5a', i, 6, 6, 7); p.R(sh(i % 12 ? '#e8dcc0' : '#2e7a5a', -0.9), i, 12, 6, 1); }
    p.R('#1a0c2a', 0, 13, 46, 2);
    p.block('#7a5232', 4, 26, 38, 12); p.R('#a87a4a', 4, 26, 38, 2);
    p.R('#3a2a20', 10, 22, 8, 4); p.E('#ff8a3a', 14, 22, 3, 1); p.block('#a8a8a8', 11, 16, 7, 6); p.R('#a8a8a8', 18, 17, 3, 1);
    for (const x of [24, 28, 32]) { p.R('#f4ece0', x, 22, 3, 4); p.R('#b07a4a', x, 22, 3, 1); }
    p.R('#ffd98a', 21, 15, 3, 3); p.R('#fff4d0', 22, 15, 1, 1);
  });
  // a parked scooter
  T('c25_scooter', 30, 22, p => {
    p.E('#1a1a1e', 6, 17, 4.5, 4.5); p.E('#1a1a1e', 24, 17, 4.5, 4.5); p.E('#5a5a62', 6, 17, 2, 2); p.E('#5a5a62', 24, 17, 2, 2);
    p.block('#b8343a', 4, 8, 22, 7); p.R('#e86a5a', 5, 8, 18, 1); p.R('#2a2a2e', 9, 6, 9, 3);
    p.R('#6a6a72', 23, 1, 2, 9); p.R('#2a2a2e', 20, 1, 8, 2); p.R('#ffe8a0', 26, 5, 2, 2);
  });
  // the rickshaw driver's own three-wheeler: black body, yellow cloth roof
  T('c25_rickshaw', 58, 46, p => {
    const poly = (col, q) => { for (let y = 0; y < 46; y++) { const xs = []; q.forEach(([ax, ay], i) => { const [bx, by] = q[(i + 1) % q.length]; if ((ay > y + 0.5) !== (by > y + 0.5)) xs.push(ax + (y + 0.5 - ay) / (by - ay) * (bx - ax)); }); xs.sort((a, b) => a - b); for (let i = 0; i + 1 < xs.length; i += 2) p.R(col, Math.round(xs[i]), y, Math.round(xs[i + 1]) - Math.round(xs[i]), 1); } };
    poly('#1a1420', [[2, 8], [43, 7], [53, 25], [56, 32], [56, 39], [3, 40], [1, 34]]); poly('#3a3448', [[5, 11], [41, 10], [48, 24], [5, 24]]); poly('#6a8a8c', [[8, 13], [20, 13], [20, 22], [8, 22]]); poly('#8cb0ac', [[27, 13], [39, 13], [44, 22], [27, 22]]); p.R('#7a3438', 7, 22, 13, 5); p.R('#a84c48', 7, 22, 13, 1);
    poly('#2a2634', [[3, 26], [16, 26], [21, 30], [31, 30], [35, 37], [38, 37], [43, 24], [51, 24], [55, 32], [55, 37], [4, 38], [2, 33]]); p.R('#4a4458', 4, 26, 12, 1); p.R('#e8b03a', 3, 32, 22, 2); p.R('#ffd870', 4, 32, 18, 1); p.R('#4a4458', 44, 25, 6, 1);
    poly('#1a1420', [[1, 9], [5, 1], [38, 0], [46, 6], [46, 11], [1, 11]]); poly('#c8882c', [[2, 9], [5, 2], [38, 1], [45, 6], [45, 10], [2, 10]]); poly('#f0c048', [[4, 6], [6, 2], [38, 1], [43, 5], [43, 6]]); p.R('#ffe48c', 7, 2, 30, 1); for (let x = 9; x < 42; x += 8) p.R('#a8702a', x, 6, 1, 4);
    p.R('#1a1420', 23, 10, 2, 21); p.R('#e8b03a', 3, 10, 1, 17); for (let i = 0; i < 15; i++) p.R('#c8d0d0', 44 + i * 0.5, 10 + i, 1, 1);
    p.E('#1a1420', 12, 38, 6.5, 6.5); p.E('#1a1420', 48, 38, 6.5, 6.5); p.E('#5a5464', 12, 38, 4, 4); p.E('#5a5464', 48, 38, 4, 4); p.E('#b8b0b8', 12, 38, 2, 2); p.E('#b8b0b8', 48, 38, 2, 2); p.E('#1a1420', 54, 29, 3, 3); p.E('#ffe8a0', 54, 29, 2, 2);
  });
  // two plastic chairs
  T('c25_chairs', 26, 18, p => { for (const [x, col] of [[1, '#3a7ac8'], [13, '#e8b030']]) { p.block(col, x, 2, 11, 8); p.block(sh(col, 0.4), x, 9, 11, 3); p.R(sh(col, -1), x + 1, 12, 1, 5); p.R(sh(col, -1), x + 9, 12, 1, 5); } });
  // a dugout canoe pulled up on the grass
  T('c25_canoe', 44, 12, p => { for (let i = 0; i < 40; i++) { const d = Math.abs(i - 20) / 20, h = 7 - Math.round(d * d * 5); p.R('#4a2e1a', 2 + i, 6 - (h >> 1), 1, h); p.R('#7a5030', 2 + i, 6 - (h >> 1), 1, 1); } p.R('#2a1a10', 8, 5, 28, 2); p.R('#8a6a3a', 30, 2, 12, 1); });
  // a tall electric pole with a crossbar
  T('c25_pole', 26, 70, p => { p.R('#6a6460', 11, 4, 4, 66); p.R('#8a8480', 11, 4, 1, 66); p.R('#4a4440', 14, 4, 1, 66); p.R('#4a4440', 1, 8, 24, 3); for (const x of [2, 12, 22]) p.R('#d8d0c0', x, 6, 2, 2); p.R('#3a3a3e', 15, 30, 6, 8); });
  // laundry spread to dry on the grass
  T('c25_sari', 30, 12, p => { p.R('#d8406a', 2, 2, 26, 4); p.R('#f4c040', 2, 5, 26, 1); p.R('#3a8ac8', 4, 7, 20, 3); p.R('#e8e4d8', 6, 10, 14, 1); }, true);
}

// ---------------------------------------------------------------- small things

function paintSmall(scene) {
  const T = (k, w, h, f, n) => tex(scene, k, w, h, f, n);
  T('c25_goal', 13, 11, ({ R }) => {
    R('#7ef0ff', 0, 4, 7, 3);
    for (let c = 6; c <= 12; c++) { const h = 12 - c; R('#7ef0ff', c, 5 - h, 1, 2 * h + 1); }
    R('#e8feff', 1, 5, 9, 1);
  });
  // a co-op pad: a round steel plate set in the ground with a glowing ring
  T('c25_plate', 26, 16, p => {
    p.E('#0c0a14', 14, 9, 12, 6, 0.35);
    p.E('#4a505a', 13, 8, 12, 6); p.E('#8a929e', 13, 7, 10, 4.6); p.E('#b8c0ca', 11, 6, 5, 2);
    for (let a = 0; a < 24; a++) { const x = 13 + Math.cos(a / 24 * Math.PI * 2) * 11, y = 8 + Math.sin(a / 24 * Math.PI * 2) * 5.2; p.R(a % 2 ? TEAL : '#c8fff8', x, y, 1, 1); }
    p.R('#22202e', 12, 7, 3, 1); p.R('#22202e', 13, 6, 1, 3);
  }, true);
  T('c25_plate_on', 26, 16, p => {
    p.E('#3ad0c0', 13, 8, 13, 7, 0.35);
    p.E('#2a6a64', 13, 8, 12, 6); p.E('#3ad0c0', 13, 7, 10, 4.6); p.E('#c8fff8', 11, 6, 5, 2);
    for (let a = 0; a < 24; a++) { const x = 13 + Math.cos(a / 24 * Math.PI * 2) * 11, y = 8 + Math.sin(a / 24 * Math.PI * 2) * 5.2; p.R('#ffffff', x, y, 1, 1); }
  }, true);
  // things you carry
  T('c25_tv', 14, 12, p => { p.block('#4a4652', 0, 0, 14, 11); screen(p, 2, 2, 8, 6, 0); p.R('#8a8494', 11, 3, 2, 1); p.R('#8a8494', 11, 6, 2, 1); });
  T('c25_decl', 12, 14, p => { p.block('#f4ead0', 0, 0, 12, 14); for (let y = 3; y < 12; y += 2) p.R('#8a8494', 2, y, 8, 1); p.E('#6aa8e0', 6, 2, 2, 1.4); });
  T('c25_cement', 14, 12, p => { p.block('#c8c0b0', 0, 1, 14, 11); p.R('#8a8274', 0, 4, 14, 1); p.R('#5a5a62', 3, 6, 8, 3); p.R(sh('#c8c0b0', 1), 2, 0, 10, 2); });
  // boss bullets
  T('c25_b_soot', 10, 10, p => { p.E('#2a2a30', 5, 5, 4.5, 4.5); p.E('#5a5a62', 4, 4, 2, 2); p.E('#ff8a3a', 6, 6, 1.2, 1.2); });
  T('c25_b_box', 10, 9, p => { p.block('#d8722e', 0, 0, 10, 9); for (let x = 2; x < 9; x += 2) p.R('#a8501e', x, 1, 1, 7); });
  T('c25_b_coal', 9, 8, p => { p.E('#1a1a20', 4.5, 4, 4, 3.5); p.R('#6a6a78', 2, 2, 2, 1); p.E('#ff5a2a', 6, 5, 1, 1); });
  T('c25_b_smog', 14, 12, p => { p.E('#8a7a5a', 7, 6, 6.5, 5.5, 0.85); p.E('#b8a878', 5, 5, 3.5, 3); p.E('#d8c898', 4, 4, 1.4, 1.2); }, true);

  // The Yellow Dragon: the name the textbook gives China's growing pollution.
  // A serpent of brown-yellow smog with smokestacks for spines, coal-red eyes
  // and a body that thins into haze.
  T('c25_dragon', 76, 66, p => {
    p.E('#1a0c2a', 38, 62, 32, 4, 0.35);
    // body coils of smog, from the tail at the left to the head at the right
    const coil = [[10, 50, 8], [18, 44, 10], [28, 40, 12], [40, 44, 13], [50, 38, 12], [58, 30, 11]];
    coil.forEach(([x, y, r], i) => {
      p.E(sh('#9a8650', -0.8), x + 2, y + 2, r, r * 0.8, 0.9);
      p.E('#a89458', x, y, r, r * 0.8, 0.95);
      p.E(sh('#a89458', 0.8), x - r * 0.3, y - r * 0.3, r * 0.5, r * 0.35, 0.9);
      // a smokestack spine rising from each coil
      if (i > 0 && i < 5) { p.block('#7a4a3a', x - 2, y - r - 9, 5, 10); p.R('#c8c0b0', x - 2, y - r - 7, 5, 1); p.E('#6a6870', x + 2, y - r - 12, 4, 2.5, 0.7); }
    });
    p.grain('#a89458', 14, 30, 50, 22, 0.18, 5);
    // the head
    p.E('#8a7444', 64, 24, 12, 9); p.E('#b8a468', 61, 21, 8, 5);
    p.R('#5a4a2a', 66, 28, 10, 3); for (let x = 67; x < 76; x += 3) p.R('#e8e0c8', x, 28, 1, 2);
    p.E('#22202e', 62, 20, 3, 2.4); p.E('#ff4a2a', 62, 20, 2, 1.6); p.R('#ffe08a', 61, 19, 1, 1);
    p.L('#5a4a2a', 58, 14, 52, 6, 2); p.L('#5a4a2a', 66, 14, 70, 5, 2);
    // breath of grey smoke
    p.E('#8a8890', 74, 34, 4, 3, 0.6); p.E('#a8a6aa', 72, 40, 3, 2, 0.5);
  });
}

// ---------------------------------------------------------------- minigame backdrops

// One dim painted scene per game, the size of the inside of the panel.
const BACKS = {
  relay: ['#0c1430', '#2a3a6a', 'space'], chain: ['#1a2440', '#a86a3a', 'docks'], valves: ['#1c2a3a', '#7a8a6a', 'stacks'],
  halls: ['#1a2440', '#6a7a9a', 'glass'], order: ['#141a30', '#4a3a5a', 'street'], lanes: ['#2a2030', '#b8804a', 'cranes'],
};
function paintBacks(scene) {
  Object.entries(BACKS).forEach(([key, [top, bot, kind]]) => tex(scene, 'c25_bg_' + key, 396, 218, p => {
    const { R, E, A, L } = p, a = rgb(top), b = rgb(bot);
    for (let y = 0; y < 218; y += 4) { const t = y / 218; R(hexOf(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t), 0, y, 396, 4); }
    const far = '#2a3048', near = '#141828';
    if (kind === 'space') {
      for (let i = 0; i < 90; i++) A('#ffffff', 0.3 + hash(i, 4) * 0.6, hash(i, 1) * 396, hash(i, 2) * 150, 1, 1);
      E('#2a5a9a', 198, 330, 260, 150); E('#3a7aba', 170, 320, 230, 130, 0.6); E('#5a9a5a', 120, 210, 40, 12, 0.5);
      A('#a8e0ff', 0.3, 0, 178, 396, 2);
      // a satellite with solar wings
      R('#c8ccd4', 300, 50, 10, 8); R('#3a5aa8', 278, 52, 20, 4); R('#3a5aa8', 312, 52, 20, 4); L('#c8ccd4', 305, 58, 305, 66);
      for (let i = 0; i < 5; i++) A('#a8f0ff', 0.25, 296 - i * 30, 70 + i * 22, 6, 1);
    }
    if (kind === 'docks' || kind === 'cranes') {
      for (let x = 0; x < 396; x += 2) R(far, x, 150 + Math.round(6 * Math.sin(x / 41)), 2, 68);
      for (const x of [60, 200, 330]) { R(near, x, 60, 6, 116); R(near, x - 30, 60, 80, 6); L(near, x + 3, 60, x + 50, 66, 2); R(near, x + 36, 66, 1, 40); R('#d8722e', x + 32, 104, 10, 8); }
      for (let i = 0; i < 10; i++) R(BOXES[i % 7], 10 + i * 38, 160 - (i % 3) * 10, 34, 10);
    }
    if (kind === 'stacks') {
      for (let i = 0; i < 9; i++) { const x = 20 + i * 44, h = 50 + hash(i, 3) * 60; R(near, x, 176 - h, 12, h); E('#6a6870', x + 16, 176 - h - 8, 16, 8, 0.35); E('#8a8890', x + 30, 176 - h - 18, 20, 10, 0.25); }
      A('#c8b070', 0.15, 0, 0, 396, 218);
    }
    if (kind === 'glass' || kind === 'street') {
      for (let i = 0; i < 10; i++) {
        const x = i * 40 - 4, h = 60 + hash(i, 3) * 80;
        R(near, x, 176 - h, 34, h);
        for (let y = 182 - h; y < 170; y += 8) for (let k = 4; k < 30; k += 7) if (hash(x + k, y, 2) < 0.4) A(kind === 'glass' ? '#a8e0ff' : '#ffd58a', 0.5, x + k, y, 4, 4);
      }
      if (kind === 'street') for (let x = 0; x < 396; x += 8) A(x % 16 ? '#e84a4a' : '#ffd44a', 0.6, x, 120 + Math.round(Math.sin(x / 30) * 6), 2, 2);
    }
    R(near, 0, 176, 396, 42);
    A('#08060e', 0.5, 0, 0, 396, 218);
  }, true));
}

// ---------------------------------------------------------------- people

const GOLDC = '#e8b84a';
// short modern hair, and a few styles built on it
const crop = (P, E, o, back, k) => { E(k.hair, 11.5, 7.2, 6, 4.4, false, 9); k.locks(); };
const bun = (P, E, o, back, k) => { crop(P, E, o, back, k); E(k.hair, 11.5, 2.6, 2.6, 2); };
const pony = (P, E, o, back, k) => { crop(P, E, o, back, k); P(k.hair, 16, 6, 3, 2); P(k.hair, 17, 8, 2, 7); };
const longh = (P, E, o, back, k) => { E(k.hair, 11.5, 7, 6.2, 5, false, 10); P(k.hair, 6, 9, 2, 9); P(k.hair, 16, 9, 2, 9); if (back) P(k.hair, 7, 9, 10, 9); };
// a hard hat with a brim and a light stripe
const hardhat = col => (P, E, o, back, k) => { E(col, 11.5, 6.4, 5.8, 3.8, false, 9); P(col, 5, 8, 14, 2); P(k.tone(col, 1), 8, 4, 3, 1, true); P(k.tone(col, -1), 11, 3, 1, 5, true); k.locks(); };
// a baseball cap worn forward
const ballcap = col => (P, E, o, back, k) => { E(col, 11.5, 7.2, 5.6, 3.4, false, 9); if (!back) P(k.tone(col, -1), 8, 9, 9, 1, true); k.locks(); };
// a knitted winter hat for December in Seattle
const beanie = col => (P, E, o, back, k) => { E(col, 11.5, 6.6, 5.8, 4, false, 9); P(k.tone(col, -1), 6, 8, 12, 2, true); E('#f4f0e8', 11.5, 2.2, 1.8, 1.6); k.locks(); };
// a phone headset over short hair, for the call-centre worker
const headset = (P, E, o, back, k) => { crop(P, E, o, back, k); P(INK, 7, 3, 10, 1, true); P(INK, 5, 9, 2, 4); P(INK, 17, 9, 2, 4); if (!back) { P(INK, 4, 13, 1, 1, true); P(INK, 5, 14, 4, 1, true); } };
// a cloth face mask against the smog
const masked = base => (P, E, o, back, k) => { base(P, E, o, back, k); if (!back) { P('#e8eef4', 9, 13, 6, 3, true); P('#b8c4d0', 9, 15, 6, 1, true); P('#b8c4d0', 7, 12, 2, 1, true); P('#b8c4d0', 15, 12, 2, 1, true); } };
// the sea turtle costume the Seattle protesters wore: a green head over the hair
const turtle = (P, E, o, back, k) => { E('#4a9a5a', 11.5, 6.4, 6.6, 5.4, false, 9); P('#4a9a5a', 5, 9, 2, 6); P('#4a9a5a', 17, 9, 2, 6); P('#2f6a3a', 9, 3, 2, 1, true); P('#2f6a3a', 13, 5, 2, 1, true); P('#2f6a3a', 10, 7, 1, 1, true); if (!back) { P('#22202e', 8, 8, 1, 1, true); P('#22202e', 15, 8, 1, 1, true); } if (back) P('#4a9a5a', 6, 9, 12, 6); };

// things in hand
const phone = (P) => { P('#22202e', 19, 20, 2, 4); P(TEAL, 19, 20, 2, 2, true); };
const placard = col => (P) => { P('#8a6a42', 21, 8, 1, 17); P(col, 18, 3, 8, 6); P('#f4f0e8', 19, 4, 6, 1, true); P('#f4f0e8', 19, 6, 4, 1, true); };
const mic = (P, E) => { P(INK, 20, 18, 1, 6); E('#6a6a76', 20.5, 17, 1.6, 1.6); P('#c8c8d0', 20, 16, 1, 1, true); };
const briefcase = (P) => { P('#4a2e22', 18, 24, 6, 4); P(GOLDC, 20, 24, 2, 1, true); P('#2a1c18', 20, 23, 2, 1); };
const clipboard = (P) => { P('#8a6a4a', 0, 19, 4, 7); P(PAPERC, 1, 20, 2, 5, true); P('#c8c8d0', 1, 19, 2, 1, true); };
const wrench = (P) => { P('#a8b0bc', 21, 17, 1, 9); P('#a8b0bc', 20, 15, 3, 2); P('#e8eef4', 21, 15, 1, 1, true); };
const toy = (P) => { P('#d6432e', 19, 19, 3, 3); P('#3f86b5', 19, 22, 3, 2); P('#f4d03f', 20, 20, 1, 1, true); };
const mug = (P) => { P('#f4f0e8', 19, 20, 3, 3); P('#6a3a22', 19, 20, 3, 1, true); P('#f4f0e8', 22, 21, 1, 1); };
const bluflag = (P) => { P('#6a6a72', 21, 4, 1, 21); P('#6aa8e0', 22, 4, 5, 4); P('#ffffff', 23, 5, 2, 2, true); };
const camera = (P) => { P('#22202e', 18, 19, 5, 4); P('#6a7a8a', 19, 20, 2, 2, true); P('#22202e', 20, 18, 2, 1); };
const sack = (P) => { P('#c8c0b0', 18, 21, 5, 6); P('#8a8274', 18, 23, 5, 1, true); };
const cable = (P, E) => { E('#3a3a44', 20, 22, 2.6, 2.6); E('#d8722e', 20, 22, 1.2, 1.2); };
const tank = (P) => { P('#5a8aa8', 18, 18, 4, 9); P('#a8d0e8', 18, 18, 1, 9, true); P('#3a3a44', 19, 16, 2, 2); };
const PAPERC = '#f4ead0';

export const CAST = {
  // Kerala, a village opened up to the world
  c25_gulfworker: { skin: 'brown', tunic: '#e8e0cc', legs: '#4a5a7a', hat: crop, hair: '#1a1418', moustache: '#1a1418', collar: '#ffffff', item: briefcase },
  c25_tvowner: { skin: 'brown', tunic: '#3a7aa8', legs: '#f4f1e8', hat: crop, hair: '#1a1418', moustache: '#1a1418', item: phone },
  c25_rider: { skin: 'dark', robe: '#d84a7a', top: '#f4d03f', hat: longh, hair: '#1a1418', sash: GOLDC },
  c25_wellkeeper: { skin: 'dark', robe: '#e8a02e', top: '#2a6a5a', hat: bun, hair: '#3a3a3a', sash: '#2a6a5a' },
  c25_tech: { skin: 'brown', tunic: '#2a4a6a', legs: '#3a3a44', hat: ballcap('#c83a34'), hair: '#1a1418', item: cable },
  c25_courier: { skin: 'brown', tunic: '#f4f1e8', legs: '#f4f1e8', hat: crop, hair: '#1a1418', moustache: '#1a1418', sash: '#c8a44a', item: sack },
  c25_organizer: { skin: 'brown', robe: '#6a3f86', top: '#f4f1e8', hat: bun, hair: '#1a1418', collar: GOLDC, item: clipboard },
  c25_rickdriver: { skin: 'brown', tunic: '#b89048', legs: '#6a5a48', hat: crop, hair: '#1a1418', moustache: '#1a1418', collar: '#e8d8a8' },
  c25_dishman: { skin: 'dark', tunic: '#5a8a4a', legs: '#f4f1e8', hat: ballcap('#22202e'), hair: '#1a1418', moustache: '#1a1418', item: wrench },
  // the halls of world institutions
  c25_delegate: { skin: 'tan', tunic: '#2a3a5a', legs: '#2a3a5a', hat: crop, hair: '#4a4a4a', collar: '#ffffff', sash: '#6aa8e0', item: 'scroll' },
  c25_delegate2: { skin: 'dark', tunic: '#3a3a44', legs: '#3a3a44', hat: crop, hair: '#1a1418', collar: '#ffffff', item: briefcase },
  c25_imf: { skin: 'fair', tunic: '#22202e', legs: '#22202e', hat: crop, hair: '#8a6a4a', collar: '#ffffff', item: briefcase },
  c25_bank: { skin: 'pale', tunic: '#3a4a5a', legs: '#3a4a5a', hat: bun, hair: '#c8a46a', collar: '#ffffff', item: 'book' },
  c25_wto: { skin: 'tan', tunic: '#4a3a3a', legs: '#3a3a44', hat: crop, hair: '#1a1418', moustache: '#1a1418', collar: '#ffffff', item: clipboard },
  c25_archivist: { skin: 'fair', tunic: '#6a5a4a', legs: '#3a3a44', hat: crop, hair: '#d8d8d8', beard: '#d8d8d8', item: 'book' },
  c25_sc: { skin: 'pale', tunic: '#22202e', legs: '#22202e', hat: crop, hair: '#3a2a22', collar: '#ffffff', sash: '#c8262c', item: 'scroll' },
  c25_rights: { skin: 'brown', robe: '#2a6a8a', hat: 'scarf', hatCol: '#f4f0e8', collar: GOLDC, item: 'book' },
  c25_women: { skin: 'dark', robe: '#c8622e', top: '#f4d03f', hat: 'scarf', hatCol: '#2a6a5a', item: 'scroll' },
  c25_child: { skin: 'tan', tunic: '#e8a02e', legs: '#3a4a7a', hat: pony, hair: '#3a2a22', item: 'book' },
  c25_runner: { skin: 'fair', tunic: '#f4f0e8', legs: '#3a3a44', hat: crop, hair: '#c87a3a', item: clipboard },
  // the container port
  c25_exec: { skin: 'pale', tunic: '#2a2a3a', legs: '#2a2a3a', hat: crop, hair: '#6a6a6a', collar: '#ffffff', sash: '#6a2a3a', item: phone },
  c25_autoworker: { skin: 'tan', tunic: '#3a5a8a', legs: '#3a5a8a', hat: ballcap('#3a5a8a'), hair: '#1a1418', moustache: '#1a1418', item: wrench },
  c25_boardmaker: { skin: 'tan', tunic: '#5a8ab0', legs: '#3a3a44', hat: bun, hair: '#1a1418', item: toy },
  c25_callcenter: { skin: 'brown', tunic: '#f4f0e8', legs: '#3a3a52', hat: headset, hair: '#1a1418' },
  c25_dispatcher: { skin: 'fair', tunic: '#e8a02e', top: '#e8a02e', legs: '#3a3a44', hat: hardhat('#f4d03f'), hair: '#5a3a22', item: clipboard },
  c25_borderworker: { skin: 'tan', tunic: '#c8622e', legs: '#3a4a7a', hat: longh, hair: '#1a1418', item: 'tray' },
  c25_loader: { skin: 'dark', tunic: '#e8a02e', legs: '#3a3a44', hat: hardhat('#f4f0e8'), hair: '#1a1418', item: sack },
  // Seattle, December 1999
  c25_volunteer: { skin: 'fair', tunic: '#3a6a4a', legs: '#3a3a52', hat: beanie('#c83a34'), hair: '#c87a3a', item: clipboard },
  c25_tokyo: { skin: 'pale', tunic: '#2a2a3a', legs: '#3a3a44', hat: crop, hair: '#1a1418', collar: '#ffffff', item: mug },
  c25_hk: { skin: 'pale', tunic: '#8a3a3a', legs: '#3a3a44', hat: pony, hair: '#1a1418', item: mug },
  c25_cook: { skin: 'brown', tunic: '#f4f0e8', legs: '#3a3a44', hat: ballcap('#c83a34'), hair: '#1a1418', item: 'tray' },
  c25_writer: { skin: 'fair', tunic: '#5a4a6a', legs: '#3a3a44', hat: crop, hair: '#3a2a22', item: 'book' },
  c25_turtle: { skin: 'fair', robe: '#4a9a5a', top: '#7aba6a', hat: turtle, vest: '#3a7a4a', item: placard('#2f6a3a') },
  c25_bove: { skin: 'fair', tunic: '#6a6a4a', legs: '#3a3a44', hat: 'bald', moustache: '#6a5a4a', item: placard('#c8a44a') },
  c25_steel: { skin: 'tan', tunic: '#2a4a8a', legs: '#3a3a44', hat: ballcap('#2a4a8a'), hair: '#5a3a22', beard: '#5a3a22', item: placard('#c83a34') },
  c25_migrant: { skin: 'tan', tunic: '#7a6a4a', legs: '#3a3a44', hat: ballcap('#5a6a4a'), hair: '#1a1418', moustache: '#1a1418', item: sack },
  c25_reporter: { skin: 'brown', tunic: '#c83a34', legs: '#22202e', hat: crop, hair: '#1a1418', item: mic },
  c25_marshal: { skin: 'dark', tunic: '#f4d03f', top: '#f4d03f', legs: '#3a3a44', hat: beanie('#22202e'), hair: '#1a1418', item: placard('#2a4a8a') },
  // China, India and Brazil rising
  c25_foreman: { skin: 'pale', tunic: '#3a5a8a', legs: '#3a3a44', hat: hardhat('#e86a2e'), hair: '#1a1418', item: clipboard },
  c25_mixer: { skin: 'tan', tunic: '#6a6a72', legs: '#4a4a52', hat: hardhat('#f4d03f'), hair: '#1a1418', item: sack },
  c25_toymaker: { skin: 'pale', tunic: '#f4f0e8', legs: '#3a5a8a', hat: bun, hair: '#1a1418', item: toy },
  c25_smog: { skin: 'pale', tunic: '#5a6a8a', legs: '#3a3a44', hat: masked(crop), hair: '#1a1418' },
  c25_phones: { skin: 'pale', tunic: '#2a7a8a', legs: '#22202e', hat: pony, hair: '#1a1418', item: phone },
  c25_trader: { skin: 'tan', tunic: '#22202e', legs: '#22202e', hat: crop, hair: '#3a3a3a', collar: '#ffffff', item: clipboard },
  c25_brazil: { skin: 'brown', tunic: '#2a8a4a', legs: '#3a3a44', hat: crop, hair: '#1a1418', item: phone },
  c25_india: { skin: 'brown', robe: '#3a4a8a', top: '#f4f0e8', hat: longh, hair: '#1a1418', collar: GOLDC, item: 'book' },
  c25_banker: { skin: 'pale', tunic: '#2a2a3a', legs: '#2a2a3a', hat: crop, hair: '#6a6a6a', collar: '#ffffff', item: briefcase },
  c25_cyclist: { skin: 'pale', tunic: '#5a6a5a', legs: '#3a3a44', hat: masked(crop), hair: '#1a1418' },
  // health and the planet
  c25_delegate72: { skin: 'fair', tunic: '#5a5a3a', legs: '#4a4a3a', hat: crop, hair: '#c8a46a', beard: '#c8a46a', collar: '#ffffff', item: 'scroll' },
  c25_who: { skin: 'dark', tunic: '#f4f0e8', legs: '#3a4a6a', hat: crop, hair: '#1a1418', collar: '#6aa8e0', item: clipboard },
  c25_nurse: { skin: 'tan', tunic: '#5aa8a0', legs: '#5aa8a0', hat: bun, hair: '#1a1418', item: clipboard },
  c25_amnesty: { skin: 'fair', tunic: '#f4d03f', legs: '#22202e', hat: longh, hair: '#8a5a32', item: 'book' },
  c25_scientist: { skin: 'pale', tunic: '#f4f0e8', legs: '#3a3a44', hat: crop, hair: '#d8d8d8', item: clipboard },
  c25_peddler: { skin: 'tan', tunic: '#7a5a3a', legs: '#3a3a44', hat: ballcap('#5a3a22'), hair: '#1a1418', moustache: '#1a1418', item: tank },
  c25_chernobyl: { skin: 'pale', tunic: '#5a6a5a', legs: '#4a4a52', hat: hardhat('#e8e4d8'), hair: '#c8a46a', item: clipboard },
  c25_dubai: { skin: 'brown', tunic: '#2a5a8a', legs: '#2a5a8a', hat: hardhat('#f4d03f'), hair: '#1a1418', moustache: '#1a1418', item: wrench },
  c25_demographer: { skin: 'tan', tunic: '#6a3a5a', legs: '#3a3a44', hat: bun, hair: '#3a3a3a', item: 'book' },
  c25_kyoto: { skin: 'pale', tunic: '#3a4a3a', legs: '#3a3a44', hat: crop, hair: '#1a1418', collar: '#ffffff', item: 'scroll' },
};
// Walking figures that match the dialogue faces (sex, age, skin, headwear).
Object.assign(CAST, {
  c25_guestworker: { ...CAST.c25_migrant, old: true },
  c25_languageteacher: { ...CAST.c25_migrant, beard: undefined, moustache: undefined, tresses: '#8a3a22' },
  c25_conferencehost: { ...CAST.c25_delegate72, beard: undefined, moustache: undefined, tresses: '#c8c4cc', old: true },
  c25_partsbuyer: { ...CAST.c25_boardmaker, hat: 'bald', beard: '#2a1c18' },
  c25_youngcustomer: { ...CAST.c25_hk, hat: 'default', hair: '#2a1c18', kid: true },
  c25_recordseller: { ...CAST.c25_reporter, skin: 'dark', hat: 'band', hatCol: '#f4d03f', hair: '#1a1018', beard: '#1a1018' },
  c25_vaccinenurse: { ...CAST.c25_nurse, skin: 'dark' },
  c25_teenagecousin: { ...CAST.c25_rider, kid: true },
  c25_officemanager: { ...CAST.c25_callcenter, old: true },
  c25_shopowner: { ...CAST.c25_tokyo, old: true },
  c25_lineboss: { ...CAST.c25_foreman, old: true },
  c25_cyclist: { ...CAST.c25_cyclist, beard: undefined, moustache: undefined, tresses: '#1a1018' },
  c25_child: { ...CAST.c25_child, kid: true },
  c25_wellkeeper: { ...CAST.c25_wellkeeper, old: true },
  c25_delegate: { ...CAST.c25_delegate, old: true },
  c25_exec: { ...CAST.c25_exec, old: true },
  c25_trader: { ...CAST.c25_trader, old: true },
  c25_banker: { ...CAST.c25_banker, old: true },
  c25_demographer: { ...CAST.c25_demographer, old: true }
});

export function paintArt(scene) {
  for (const k in BUILDINGS) raise(scene, k, ...BUILDINGS[k]);   // the detailed buildings go first, so the older pictures of the same name are skipped
  paintKerala(scene);
  paintRest(scene);
  paintClutter(scene);
  paintSmall(scene);
  paintBacks(scene);
  paintCoop(scene);
  paintPeople(scene, CAST);
}

// ---------------------------------------------------------------- co-op props

function paintCoop(scene) {
  const T = (k, w, h, f, n) => tex(scene, k, w, h, f, n);
  // the big satellite dish on a steel stand, lit from the top left
  T('c25_bigdish', 40, 44, p => {
    p.E('#1a0c2a', 22, 41, 14, 3, 0.35);
    p.R('#3a3e48', 18, 26, 5, 16); p.R('#7a808c', 18, 26, 1, 16); p.R('#2a2c34', 14, 39, 13, 3); p.R('#5a606c', 14, 39, 13, 1);
    p.L('#3a3e48', 14, 40, 19, 30, 2); p.L('#3a3e48', 27, 40, 22, 30, 2);
    // the bowl: a tilted ellipse, bright rim at the top left, deep inside
    p.E('#5a6270', 20, 16, 17, 13); p.E('#c8d0da', 19, 15, 15.5, 11.5); p.E('#e8eef4', 16, 12, 9, 6);
    p.E('#8a94a2', 22, 18, 9, 6); p.E('#a8b2bc', 21, 17, 6, 4);
    for (let a = 0; a < 6; a++) p.L('#7a8490', 20, 16, 20 + Math.cos(a) * 14, 16 + Math.sin(a) * 10);
    // the feed arm and the receiver
    p.L('#3a3e48', 20, 16, 30, 6, 1); p.L('#3a3e48', 12, 22, 30, 6, 1); p.R('#22242c', 29, 4, 4, 4); p.R(TEAL, 30, 5, 2, 1);
  });
  // a shipping container you can lift
  T('c25_container', 22, 14, p => {
    p.block(ORANGE, 0, 1, 22, 13);
    for (let x = 2; x < 21; x += 3) p.R(sh(ORANGE, -0.8), x, 3, 1, 9);
    p.R(sh(ORANGE, 1), 0, 1, 22, 1); p.R('#5a2a14', 0, 13, 22, 1);
    p.R('#3a3e48', 3, 0, 2, 2); p.R('#3a3e48', 17, 0, 2, 2);
  });
  // the crane's hanging hook and cable
  T('c25_hook', 8, 40, p => { p.R('#22242c', 3, 0, 2, 32); p.R('#7a808c', 3, 0, 1, 32); p.R('#d8b03a', 1, 31, 6, 3); p.L('#3a3e48', 4, 34, 2, 38, 2); p.L('#3a3e48', 4, 34, 7, 37, 1); }, true);
  // the march banner between two poles. The words are drawn on top as text.
  T('c25_banner', 200, 42, p => {
    p.E('#1a0c2a', 104, 40, 96, 3, 0.3);
    p.R('#5a3a22', 2, 4, 3, 38); p.R('#8a6a42', 2, 4, 1, 38); p.R('#5a3a22', 195, 4, 3, 38); p.R('#8a6a42', 195, 4, 1, 38);
    p.E('#d8b03a', 3.5, 3, 2.5, 2.5); p.E('#d8b03a', 196.5, 3, 2.5, 2.5);
    // the cloth sags a little in the middle
    for (let x = 5; x < 195; x++) {
      const sag = Math.round(Math.sin((x - 5) / 190 * Math.PI) * 3);
      p.R('#f1ece0', x, 6 + sag, 1, 22); p.R('#2a6a9a', x, 6 + sag, 1, 2); p.R('#2a6a9a', x, 26 + sag, 1, 2);
      if (x % 9 === 0) p.R(sh('#f1ece0', -0.6), x, 8 + sag, 1, 18);
    }
  }, true);
  // a soft long shadow for people, falling to the lower right, away from the sun
  T('c25_longsh', 30, 10, p => {
    for (let i = 0; i < 6; i++) p.E('#0a0614', 8 + i * 3, 6 - i * 0.2, 7 - i * 0.6, 3 - i * 0.25, 0.1);
  }, true);
}

// ---------------------------------------------------------------- the halls, the port, Seattle, the rising cities, the planet

// a street lamp with a sodium glow
function lamp(T) {
  T('c25_lamp', 18, 56, p => {
    p.E('#1a0c2a', 10, 54, 6, 2, 0.3);
    p.R('#3a3e48', 8, 10, 3, 44); p.R('#7a808c', 8, 10, 1, 44); p.R('#3a3e48', 6, 50, 7, 4);
    p.R('#3a3e48', 8, 8, 8, 3); p.R('#22242c', 12, 10, 5, 3); p.R(SODIUM, 13, 12, 3, 1);
    p.E(SODIUM, 14, 16, 4, 3, 0.25); p.E(SODIUM, 14, 22, 3, 5, 0.12);
  });
}

function paintHalls(T) {
  // The Security Council: a ring table under soft light, chairs around it.
  T('c25_council', 156, 70, p => {
    p.E('#0c0a14', 82, 64, 74, 7, 0.3);
    p.E('#4a2a2a', 78, 40, 72, 24); p.E('#6a3a32', 78, 37, 70, 22); p.E(sh('#6a3a32', 0.9), 70, 30, 46, 10);
    p.E('#6e2c3c', 78, 41, 48, 13); p.E('#c8a44a', 78, 41, 44, 11); p.E('#6e2c3c', 78, 41, 42, 10);
    p.E('#8a3a4a', 78, 43, 34, 6);
    // the gap at the front where speakers stand
    p.R('#6e2c3c', 68, 46, 20, 18);
    // chairs round the outside, nameplates and small lamps on the table
    for (let i = 0; i < 15; i++) {
      const a = Math.PI * (1.05 + i / 14 * 0.9), x = 78 + Math.cos(a) * 64, y = 36 + Math.sin(a) * 20;
      p.block('#2a3a5a', x - 3, y - 6, 6, 6); p.R('#4a5a7a', x - 3, y - 6, 6, 1);
      const tx = 78 + Math.cos(a) * 56, ty = 38 + Math.sin(a) * 17;
      p.R('#f4f0e8', tx - 2, ty, 4, 2); if (i % 3 === 1) p.E('#ffd78a', tx, ty - 2, 1.5, 1.5);
    }
    for (const [x, y] of [[16, 52], [140, 52]]) { p.block('#2a3a5a', x - 3, y - 6, 6, 6); }
  });
  T('c25_desk', 54, 34, p => {
    p.cast(2, 32, 50, 3);
    p.block('#5a4a3a', 2, 8, 50, 10); p.R(sh('#5a4a3a', 1), 2, 8, 50, 2);
    p.R('#3a2e26', 4, 18, 4, 12); p.R('#3a2e26', 46, 18, 4, 12); p.R('#4a3a2e', 4, 18, 46, 6);
    p.R('#f4f0e8', 10, 9, 8, 3); p.R('#22202e', 34, 5, 10, 7); screen(p, 35, 6, 8, 5, 3);
    p.block('#2a3a5a', 22, 22, 10, 10); p.R('#c8c8d0', 26, 4, 2, 6); p.E('#22202e', 27, 4, 2, 1.5);
  });
  // the press stand: a platform, a lectern, cameras on tripods, lights
  T('c25_press', 88, 58, p => {
    p.cast(4, 54, 80, 4);
    p.block('#3a4a6a', 4, 30, 80, 20); p.R(sh('#3a4a6a', 1), 4, 30, 80, 2);
    p.R('#22202e', 8, 2, 72, 28); for (let x = 12; x < 76; x += 10) p.E('#6aa8e0', x, 16, 3, 3, 0.6);
    p.block('#6a5a4a', 38, 18, 12, 18); p.R('#c8c8d0', 43, 12, 1, 6); p.E('#22202e', 43.5, 11, 1.5, 1.5);
    for (const x of [14, 72]) { p.L('#5a5a62', x, 46, x - 5, 56); p.L('#5a5a62', x, 46, x + 5, 56); p.block('#22202e', x - 5, 40, 10, 7); p.E('#6a7a8a', x - 4, 43, 2, 2); }
  });
  T('c25_plant_pot', 20, 30, p => {
    p.E('#1a0c2a', 11, 28, 7, 2, 0.3);
    p.block('#c8c0b0', 4, 18, 12, 10); p.R('#8a8274', 4, 22, 12, 1);
    for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * 0.35; p.L(i % 2 ? '#3f7a3a' : '#5a9a4a', 10, 18, 10 + Math.cos(a) * 9, 18 + Math.sin(a) * 15, 2); }
  });
}

function paintPort(T) {
  // the shipping office: a small glass block on concrete legs, a logo-free sign
  T('c25_office', 152, 116, p => {
    p.cast(6, 112, 140, 5);
    p.wall('#c8ccd4', 6, 20, 140, 92);
    glass(p, 12, 26, 128, 56, GLASS, 0.25, 3);
    p.R('#d8722e', 6, 20, 140, 4);
    p.R('#5a5e6a', 6, 84, 140, 4); p.R('#2a2c34', 58, 88, 36, 24); p.A('#ffc46a', 0.3, 60, 90, 32, 22);
    p.R('#3a3e4a', 30, 4, 4, 16); p.R('#3a3e4a', 118, 8, 2, 12); dish(p, 120, 6, 6);
    p.R('#8a929e', 20, 12, 112, 8); p.R(sh('#8a929e', 1), 20, 12, 112, 1);
    p.steps('#9a9a94', 64, 112, 24);
  });
  // a ship-to-shore gantry crane, legs straddling the quay, a box on the hook
  T('c25_crane', 92, 132, p => {
    p.E('#1a0c2a', 48, 128, 40, 4, 0.3);
    const leg = (x) => { p.R('#c85a28', x, 30, 6, 98); p.R(sh('#c85a28', 1), x, 30, 2, 98); p.R(sh('#c85a28', -1), x + 5, 30, 1, 98); for (let y = 36; y < 124; y += 14) p.L('#a84a20', x, y, x + 5, y + 12); };
    leg(10); leg(70);
    p.R('#c85a28', 0, 26, 92, 8); p.R(sh('#c85a28', 1), 0, 26, 92, 2);
    for (let x = 4; x < 88; x += 8) p.L('#a84a20', x, 34, x + 8, 26);
    p.block('#3a3e4a', 38, 18, 18, 12); p.R(GLASS, 41, 21, 12, 5);
    p.R('#22242c', 47, 34, 1, 50); p.block('#2a6a9a', 36, 84, 24, 12); for (let x = 39; x < 58; x += 3) p.R('#1e507a', x, 85, 1, 10);
    p.R('#5a5a62', 6, 122, 14, 6); p.R('#5a5a62', 66, 122, 14, 6);
    p.R('#e84a4a', 45, 14, 3, 3);
  });
  T('c25_truck', 60, 38, p => {
    p.cast(2, 36, 56, 3);
    p.block('#d8722e', 2, 4, 40, 22); for (let x = 5; x < 40; x += 3) p.R('#a8501e', x, 6, 1, 18);
    p.block('#3a5a8a', 42, 10, 16, 16); p.R(GLASS, 45, 12, 10, 6); p.R('#22202e', 2, 26, 56, 4);
    for (const x of [10, 22, 50]) { p.E('#1a1a20', x, 31, 4, 4); p.E('#6a6a72', x, 31, 1.5, 1.5); }
  });
  lamp(T);
  T('c25_oil', 32, 14, p => { p.E('#14121a', 16, 7, 15, 6, 0.45); p.E('#3a2a5a', 12, 5, 6, 2, 0.35); p.E('#2a5a5a', 19, 8, 5, 1.5, 0.3); }, true);
}

function paintSeattle(T) {
  // A brick street block with shop windows, holiday lights and an awning.
  const front = (key, wall, awning, sign, w = 120, h = 86) => T(key, w, h, p => {
    p.cast(4, h - 4, w - 8, 4);
    p.bricks(wall, 4, 10, w - 8, h - 14);
    p.R(sh(wall, -0.8), 2, 6, w - 4, 5); p.R(sh(wall, 0.8), 2, 6, w - 4, 1);
    for (let x = 4; x < w - 4; x += 3) p.R(x % 6 ? '#e84a4a' : '#ffd44a', x, 12 + (x % 9 === 0), 1, 1);
    for (let x = 12; x < w - 18; x += 22) p.window(x, 18, 10, 12, hash(x, 3) < 0.6);
    // a big shop window lit from inside and a striped awning above it
    const sx = 10, sw = w - 46;
    p.R('#2a2c34', sx, h - 34, sw, 26); p.A('#ffd78a', 0.5, sx + 1, h - 33, sw - 2, 24);
    for (let x = sx + 4; x < sx + sw - 4; x += 8) p.R('#5a4a3a', x, h - 16, 5, 6);
    for (let x = sx - 2; x < sx + sw + 2; x++) { p.R(((x - sx) >> 2) % 2 ? awning : '#f4f0e8', x, h - 40, 1, 6); p.R(sh(awning, -1), x, h - 34, 1, 1); }
    p.door(w - 30, h - 30, 14, 24, '#3a2a22');
    p.R(sign, 18, 2, w - 36, 8); p.R(sh(sign, 1), 18, 2, w - 36, 1); for (let x = 24; x < w - 22; x += 6) p.R('#f4f0e8', x, 4, 4, 4);
  });
  // a fast-food restaurant: flat roof, red trim, big windows. No real brand.
  T('c25_burger', 152, 100, p => {
    p.cast(4, 96, 144, 4);
    p.wall('#e8dcc4', 4, 24, 144, 72);
    p.R('#c83a34', 2, 16, 148, 10); p.R(sh('#c83a34', 1), 2, 16, 148, 1); p.R('#ffd44a', 2, 25, 148, 2);
    glass(p, 10, 34, 92, 40, '#ffd78a', 0.6, 9);
    for (let x = 14; x < 98; x += 16) { p.R('#c83a34', x, 66, 8, 6); p.R('#f4f0e8', x + 2, 62, 4, 4); }
    p.door(112, 60, 18, 34, '#5a3a2a'); p.R('#ffd44a', 104, 30, 36, 20); p.E('#c83a34', 122, 40, 8, 6); p.R('#6a3a22', 115, 40, 14, 3);
    p.R('#8a8478', 4, 92, 144, 4);
    for (let x = 6; x < 148; x += 4) p.R(x % 8 ? '#e84a4a' : '#7ef0a0', x, 14, 1, 1);
  });
  T('c25_block', 152, 100, p => {
    p.cast(4, 96, 144, 4);
    p.bricks('#6a4a5a', 4, 8, 144, 88);
    p.R('#3a2a3a', 2, 4, 148, 5);
    for (let r = 0; r < 3; r++) for (let x = 12; x < 140; x += 18) p.window(x, 14 + r * 20, 9, 12, hash(x, r) < 0.4);
    p.R('#2a2c34', 50, 72, 52, 22); p.A('#ffd78a', 0.4, 52, 74, 48, 20); p.door(66, 72, 18, 22, '#22202e');
    for (let x = 6; x < 148; x += 4) p.R(x % 8 ? '#e84a4a' : '#ffd44a', x, 10, 1, 1);
  });
  front('c25_shop', '#7a4a3a', '#2a6a4a', '#2a4a6a');
  front('c25_shop2', '#5a4a3a', '#c83a34', '#6a3a5a');
  T('c25_puddle', 30, 12, p => { p.E('#3a4a5a', 15, 6, 14, 5, 0.65); p.E('#c8a46a', 11, 5, 5, 1.5, 0.45); p.E('#8ab8c8', 19, 7, 4, 1, 0.4); }, true);
  // a protest sign dropped on the wet street
  T('c25_sign', 26, 16, p => { p.R('#8a6a42', 2, 11, 22, 2); p.R('#f4f0e8', 4, 2, 18, 10); p.R('#2a6a4a', 6, 4, 14, 2); p.R('#c83a34', 6, 8, 10, 2); p.A('#3a4a5a', 0.3, 4, 2, 18, 10); }, true);
}

function paintRising(T) {
  // A big toy and phone factory: saw-tooth roof, rows of windows, a loading bay.
  T('c25_factory', 184, 124, p => {
    p.cast(6, 120, 172, 5);
    p.wall('#b8b4aa', 6, 40, 172, 80);
    for (let i = 0; i < 7; i++) { const x = 6 + i * 24; for (let j = 0; j < 18; j++) p.R(sh('#7a828e', 0.7 - j * 0.08), x + j, 40 - j, 24 - j, 1); p.R(GLASS, x + 18, 24, 4, 16); }
    for (let x = 14; x < 170; x += 14) p.window(x, 52, 9, 10, hash(x, 1) < 0.7);
    p.R('#2a2c34', 70, 82, 44, 38); for (let y = 84; y < 120; y += 3) p.R('#5a5e6a', 70, y, 44, 1);
    p.A('#ffc46a', 0.2, 70, 108, 44, 12);
    for (let x = 18; x < 64; x += 10) { p.block('#d8722e', x, 108, 8, 8); p.R('#c83a34', x + 2, 110, 4, 2); }
    p.R('#c83a34', 120, 86, 50, 10); p.R('#f4f0e8', 124, 89, 42, 4);
  });
  // a new tower going up: glass below, bare frame above, a crane on top
  T('c25_tower', 120, 156, p => {
    p.cast(10, 152, 100, 5);
    p.wall('#8a96a2', 14, 70, 92, 82); glass(p, 18, 74, 84, 72, GLASS, 0.3, 5);
    for (let y = 20; y < 70; y += 10) { p.R('#5a5e6a', 14, y, 92, 2); for (let x = 14; x <= 104; x += 15) p.R('#7a808c', x, y, 2, 10); }
    p.A('#3a8a5a', 0.25, 14, 20, 92, 50);
    p.R('#f4d03f', 80, 0, 3, 40); p.R('#f4d03f', 46, 2, 70, 3); for (let x = 48; x < 114; x += 6) p.L('#c8a82e', x, 5, x + 6, 2);
    p.R('#22242c', 106, 5, 1, 30); p.block('#5a5e6a', 102, 34, 8, 6);
  });
  // a building site: piles, a mixer drum, rebar and a cement silo
  T('c25_site', 120, 96, p => {
    p.cast(6, 92, 108, 4);
    p.R('#8a8274', 6, 64, 108, 28); p.grain('#8a8274', 6, 64, 108, 28, 0.25, 7);
    for (let x = 12; x < 108; x += 10) { p.R('#5a5e6a', x, 40, 2, 30); p.R('#9aa2ae', x, 40, 1, 30); }
    for (let y = 46; y < 66; y += 8) p.R('#6a3a2a', 10, y, 100, 1);
    p.R('#c8c4bc', 82, 4, 22, 54); p.R(sh('#c8c4bc', 1), 82, 4, 6, 54); p.R(sh('#c8c4bc', -1), 100, 4, 4, 54); p.E('#d8d4cc', 93, 4, 11, 3);
    p.L('#5a5e6a', 84, 58, 80, 70, 2); p.L('#5a5e6a', 102, 58, 106, 70, 2);
    p.block('#c8c0b0', 20, 74, 14, 10); p.block('#c8c0b0', 36, 76, 14, 10); p.block('#c8c0b0', 28, 68, 14, 10);
    p.R('#f4d03f', 54, 70, 22, 3); p.R('#22202e', 54, 73, 22, 1);
  });
  T('c25_mixtruck', 62, 42, p => {
    p.cast(2, 40, 58, 3);
    p.block('#e8e4dc', 4, 22, 44, 8);
    p.E('#c8c4bc', 26, 16, 18, 10); p.E('#e8e4dc', 22, 12, 12, 5); for (let x = 12; x < 40; x += 5) p.L('#d8722e', x, 8, x + 4, 24);
    p.block('#d8722e', 46, 12, 14, 18); p.R(GLASS, 49, 14, 8, 6);
    for (const x of [12, 26, 52]) { p.E('#1a1a20', x, 33, 4, 4); p.E('#6a6a72', x, 33, 1.5, 1.5); }
  });
  T('c25_stack', 18, 96, p => {
    p.E('#1a0c2a', 10, 94, 7, 2, 0.3);
    for (let y = 0; y < 92; y++) { const w = 8 + Math.round(y / 30); p.R(sh('#8a5a4a', y % 14 < 7 ? 0.1 : -0.1), 9 - w / 2, y + 2, w, 1); }
    p.R('#c8c4bc', 4, 10, 10, 3); p.R('#c8c4bc', 3, 30, 12, 3); p.R('#22202e', 5, 0, 8, 3); p.A('#ffffff', 0.15, 5, 4, 2, 88);
  });
  T('c25_bricks', 30, 16, p => { for (let r = 0; r < 3; r++) for (let i = 0; i < 4 - r; i++) p.block('#a85a42', 2 + i * 7 + r * 3, 10 - r * 4, 7, 4); }, false);
}

function paintSky(T) {
  // the conference hall: a low glass dome over flags, where the world meets
  T('c25_dome', 184, 116, p => {
    p.cast(6, 112, 172, 5);
    p.wall('#d8d4cc', 6, 60, 172, 52);
    for (let x = 14; x < 176; x += 12) p.column('#f4f0e8', x, 64, 40, 3);
    glass(p, 18, 66, 148, 34, GLASS, 0.3, 2);
    for (let j = 0; j <= 48; j++) {
      const half = Math.round(78 * Math.sqrt(1 - (j / 48) ** 2));
      p.R(sh(GLASS, 0.4 - j / 70), 92 - half, 60 - j, half * 2, 1);
      p.A('#ffffff', 0.25, 92 - half, 60 - j, Math.max(1, half >> 2), 1);
      if (j % 8 === 0) p.R('#5a6a7a', 92 - half, 60 - j, half * 2, 1);
    }
    for (let a = 1; a < 8; a++) { const x = 92 + Math.cos(Math.PI * a / 8) * 78; p.L('#5a6a7a', x, 60, 92, 12); }
    p.R('#5a6a7a', 6, 104, 172, 3); p.steps('#c8c4bc', 72, 112, 40);
  });
  // a health tent: white canvas, open flap, a cot and a cooler of medicine
  T('c25_tent', 120, 74, p => {
    p.cast(4, 70, 112, 4);
    for (let j = 0; j < 30; j++) p.R(sh('#e8e4dc', 0.6 - j / 25), 8 + j * 0.6, 14 + j, 104 - j * 1.2, 1);
    p.R('#d8d4cc', 8, 44, 104, 26); p.R('#b8b4ac', 8, 44, 104, 2);
    p.R('#22202e', 46, 46, 28, 24); p.A('#ffd78a', 0.25, 48, 48, 24, 22);
    p.block('#5aa8a0', 50, 58, 20, 6); p.block('#f4f0e8', 22, 56, 14, 10); p.R('#6aa8e0', 26, 60, 6, 2);
    p.L('#8a8274', 8, 14, 0, 70); p.L('#8a8274', 112, 14, 120, 70); p.R('#5a5e6a', 58, 4, 2, 12);
  });
  // two very tall towers rising out of the desert, built by migrant workers
  T('c25_towers', 152, 176, p => {
    p.cast(10, 172, 132, 5);
    const tower = (x, w, h, seed) => {
      p.R(sh('#7ec8e0', -1.4), x, 172 - h, w, h);
      glass(p, x + 2, 172 - h + 4, w - 4, h - 8, '#8ad0e8', 0.12, seed);
      for (let j = 0; j < 20; j++) p.R('#c8d4dc', x + w / 2 - (20 - j) / 4, 172 - h - j, (20 - j) / 2, 1);
      p.R('#c8d4dc', x + w / 2, 172 - h - 34, 1, 14);
    };
    tower(14, 52, 120, 3); tower(78, 58, 136, 5);
    p.R('#f4d03f', 130, 20, 3, 40); p.R('#f4d03f', 96, 20, 52, 3);
    p.R('#c8b48a', 0, 166, 152, 10); p.grain('#c8b48a', 0, 166, 152, 10, 0.3, 4);
  });
  // a cart selling breaths of clean air from tanks, as in Mexico City
  T('c25_cart', 34, 40, p => {
    p.cast(2, 38, 30, 3);
    p.block('#4a6a8a', 4, 18, 26, 14); p.R('#f4f0e8', 6, 20, 22, 4);
    for (const x of [8, 14, 20]) { p.block('#6aa8c8', x, 6, 5, 12); p.R('#3a3e4a', x + 1, 3, 3, 3); p.R('#c8e8f4', x, 6, 1, 12); }
    p.L('#22202e', 24, 10, 30, 20); p.E('#e8eef4', 30, 21, 2, 2);
    p.E('#1a1a20', 8, 34, 3.5, 3.5); p.E('#1a1a20', 26, 34, 3.5, 3.5);
  });
  // a ruined power station after the accident: a broken roof and a warning fence
  T('c25_reactor', 120, 96, p => {
    p.cast(6, 92, 108, 4);
    p.wall('#9a9a90', 10, 36, 100, 56);
    for (let x = 18; x < 104; x += 14) p.window(x, 48, 8, 10, false);
    for (let x = 10; x < 110; x++) { const top = 36 - Math.round(Math.abs(Math.sin(x / 9)) * 8 * (x > 50 && x < 84 ? 1 : 0.2)); p.R('#6a6a62', x, top, 1, 36 - top + 1); }
    p.R('#22202e', 56, 22, 22, 14); p.E('#8a8a90', 66, 18, 14, 6, 0.5);
    p.block('#8a8a84', 86, 2, 12, 40); p.R('#c83a34', 86, 6, 12, 3); p.R('#c83a34', 86, 16, 12, 3);
    for (let x = 4; x < 116; x += 10) { p.R('#5a5e6a', x, 74, 1, 20); }
    p.R('#5a5e6a', 4, 78, 112, 1); p.R('#f4d03f', 40, 80, 14, 8); p.R('#22202e', 46, 82, 2, 3); p.R('#22202e', 46, 86, 2, 1);
  });
  T('c25_tree', 38, 56, p => {
    p.E('#1a0c2a', 20, 53, 12, 3, 0.3);
    p.R('#5a4232', 17, 30, 5, 24); p.R('#7a5c44', 17, 30, 1, 24);
    p.E('#2f5a32', 20, 22, 17, 16); p.E('#3f7a3a', 17, 18, 13, 12); p.E('#5a9a4a', 13, 13, 7, 6); p.E('#7ab85a', 11, 11, 3, 2);
    for (let i = 0; i < 20; i++) p.R(i % 2 ? '#2a4a2a' : '#6aaa5a', 6 + hash(i, 1) * 28, 8 + hash(i, 2) * 26, 2, 1);
  });
}

function paintRest(scene) {
  const T = (k, w, h, f, n) => tex(scene, k, w, h, f, n);
  paintHalls(T); paintPort(T); paintSeattle(T); paintRising(T); paintSky(T);
}

// ---------------------------------------------------------------- clutter
// Small props for every area, so the ground is never one empty colour.
function paintClutter(scene) {
  const T = (k, w, h, f, n) => tex(scene, k, w, h, f, n);
  // halls: a marble column, a bench, a cart of files, a globe on a stand
  T('c25_column', 18, 62, p => {
    p.block('#b8b0a0', 1, 56, 16, 6); p.block('#c8c0b0', 2, 52, 14, 4);
    for (let j = 6; j < 52; j++) { p.R('#d8d2c4', 4, j, 10, 1); p.R('#f0ece4', 5, j, 2, 1); p.R('#a8a090', 12, j, 2, 1); for (const x of [7, 10]) p.R('#bcb4a4', x, j, 1, 1); }
    p.block('#c8c0b0', 2, 2, 14, 4); p.block('#b8b0a0', 1, 0, 16, 3);
  });
  T('c25_bench', 34, 16, p => { p.block('#6a4a32', 1, 3, 32, 5); p.R('#8a6a4a', 1, 3, 32, 1); p.block('#5a3a26', 1, 8, 32, 3); for (const x of [3, 29]) { p.R('#2a2a2e', x, 11, 2, 5); } });
  T('c25_files', 22, 24, p => { p.block('#5a5a62', 1, 18, 20, 4); p.E('#1a1a1e', 4, 22, 2, 2); p.E('#1a1a1e', 18, 22, 2, 2); for (let i = 0; i < 4; i++) { p.block(['#c8b48a', '#a8945a', '#d8c49a', '#b8a47a'][i], 2 + (i % 2), 2 + i * 4, 18, 4); p.R('#f4ece0', 6, 3 + i * 4, 6, 1); } });
  T('c25_globe', 16, 30, p => { p.R('#5a3a22', 7, 18, 2, 10); p.block('#5a3a22', 3, 27, 10, 3); p.E('#2a5a8a', 8, 10, 7, 7); p.E('#3a7aaa', 7, 9, 5, 5); p.E('#5a9a4a', 6, 8, 2.5, 3); p.E('#5a9a4a', 10, 12, 2, 2); p.E('#ffffff', 5, 6, 1.5, 1, 0.6); p.L('#c8a44a', 1, 10, 8, 3); p.L('#c8a44a', 8, 17, 15, 10); });
  // port: pallets, oil drums, a bollard, a forklift, cones, a coil of rope
  T('c25_pallets', 26, 18, p => { for (let k = 0; k < 3; k++) { const y = 12 - k * 4; p.R('#8a6a42', 1, y, 24, 2); p.R('#aa8a5a', 1, y, 24, 1); for (const x of [2, 12, 22]) p.R('#5a4228', x, y + 2, 2, 2); } p.block('#3a6aa8', 4, 0, 18, 5); });
  T('c25_drums', 22, 20, p => { const d = (x, col) => { p.block(col, x, 4, 9, 15); p.R(sh(col, -0.8), x, 8, 9, 1); p.R(sh(col, -0.8), x, 14, 9, 1); p.E(sh(col, 0.6), x + 4.5, 4, 4.5, 2); p.E('#1a1a1e', x + 6, 4, 1, 0.8); }; d(1, '#2a6a8a'); d(11, '#b8442a'); });
  T('c25_bollard', 12, 14, p => { p.block('#2a2a30', 2, 4, 8, 10); p.E('#3a3a42', 6, 4, 5, 2.5); p.R('#e8c040', 2, 9, 8, 2); });
  T('c25_forklift', 32, 30, p => {
    p.R('#3a3a40', 2, 2, 2, 22); p.R('#5a5a62', 2, 2, 1, 22); p.R('#3a3a40', 0, 22, 12, 2);
    p.block('#e8a830', 6, 12, 22, 10); p.R('#ffd060', 6, 12, 22, 1); p.R('#2a2a30', 12, 4, 2, 9); p.R('#2a2a30', 24, 4, 2, 9); p.R('#2a2a30', 12, 3, 14, 2);
    p.A('#7ec8e0', 0.4, 14, 5, 10, 7); p.E('#1a1a1e', 11, 24, 4, 4); p.E('#1a1a1e', 24, 24, 4, 4); p.E('#6a6a72', 11, 24, 1.5, 1.5); p.E('#6a6a72', 24, 24, 1.5, 1.5);
  });
  T('c25_cones', 24, 14, p => { for (const x of [3, 12]) { p.R('#1a1a1e', x - 1, 11, 9, 2); for (let j = 0; j < 10; j++) p.R(j > 3 && j < 6 ? '#f4f0e8' : '#ff6a2a', x + 3 - (j >> 2), 1 + j, 1 + (j >> 1), 1); } });
  T('c25_rope', 18, 12, p => { p.E('#8a7a4a', 9, 6, 8, 5); p.E('#3a3020', 9, 6, 5, 3); p.E('#b8a46a', 7, 4, 5, 2, 0.6); p.E('#2a2418', 9, 6, 2, 1); }, true);
  // seattle: a newspaper box, a bin, a hydrant, a parked car, a bus shelter
  T('c25_newsbox', 12, 20, p => { p.block('#2a6a3a', 1, 2, 10, 13); p.R('#c8e8d0', 3, 4, 6, 4); p.R('#1a1a1e', 3, 15, 2, 5); p.R('#1a1a1e', 7, 15, 2, 5); });
  T('c25_bin', 12, 18, p => { p.block('#3a4a4a', 1, 4, 10, 14); for (let x = 3; x < 10; x += 3) p.R('#2a3434', x, 6, 1, 11); p.E('#4a5a5a', 6, 4, 5.5, 2); p.R('#e8e4d8', 4, 1, 3, 2); });
  T('c25_hydrant', 10, 16, p => { p.block('#c8342a', 2, 5, 6, 10); p.E('#e8544a', 5, 4, 3, 2); p.R('#a82a22', 0, 8, 10, 2); p.R('#2a1a1a', 1, 14, 8, 2); });
  T('c25_car', 40, 24, p => {
    p.E('#1a1a1e', 9, 20, 4, 4); p.E('#1a1a1e', 31, 20, 4, 4);
    p.block('#3a5a8a', 1, 10, 38, 10); p.R('#5a7aaa', 2, 10, 36, 1); p.block('#2e4a72', 8, 2, 22, 9);
    p.A('#a8d0f0', 0.6, 10, 3, 8, 6); p.A('#a8d0f0', 0.6, 20, 3, 8, 6); p.R('#ffe8a0', 36, 12, 3, 2); p.R('#c83a3a', 1, 12, 2, 2);
  });
  T('c25_shelter', 44, 40, p => {
    p.R('#3a3a42', 2, 8, 2, 32); p.R('#3a3a42', 40, 8, 2, 32);
    p.block('#4a4a54', 0, 4, 44, 5); p.R('#6a6a74', 0, 4, 44, 1);
    p.A('#a8d0f0', 0.25, 4, 9, 36, 22); p.R('#c8e0f0', 4, 9, 1, 22);
    p.block('#6a4a32', 8, 28, 28, 4); p.R('#2a2a2e', 10, 32, 2, 6); p.R('#2a2a2e', 32, 32, 2, 6);
    p.block('#e8e4d8', 28, 12, 9, 12); p.R('#3a6aa8', 30, 14, 5, 3); p.R('#a8a49c', 30, 19, 5, 1); p.R('#a8a49c', 30, 21, 4, 1);
  });
  // rising: cement bags, a wheelbarrow, a stack of pipes, parked bicycles
  T('c25_cementbags', 26, 16, p => { for (const [x, y] of [[1, 9], [12, 9], [6, 3]]) { p.E('#8a8478', x + 7, y + 4, 7, 4); p.E('#b8b2a4', x + 6, y + 3, 6, 3); p.R('#3a6aa8', x + 4, y + 3, 5, 1); } });
  T('c25_barrow', 28, 18, p => { p.R('#5a3a22', 0, 7, 10, 2); p.block('#3a7a5a', 8, 3, 16, 8); p.E('#9a9488', 16, 4, 7, 2.5); p.E('#1a1a1e', 21, 14, 3.5, 3.5); p.R('#3a3a40', 12, 11, 2, 6); });
  T('c25_pipes', 36, 18, p => { for (const [x, y] of [[2, 10], [12, 10], [22, 10], [7, 3], [17, 3]]) { p.R('#6a7a8a', x, y, 32 - x * 0, 6); } for (const [x, y] of [[2, 10], [12, 10], [22, 10], [7, 3], [17, 3]]) { p.E('#8a9aaa', x + 5, y + 3, 5, 3.5); p.E('#2a3038', x + 5, y + 3, 3, 2); } });
  T('c25_bikes', 34, 22, p => { for (const [x, col] of [[0, '#c83a3a'], [16, '#3a7ac8']]) { p.E('#1a1a1e', x + 5, 16, 4.5, 4.5); p.E('#1a1a1e', x + 15, 16, 4.5, 4.5); p.E('#6a6a72', x + 5, 16, 3, 3); p.E('#6a6a72', x + 15, 16, 3, 3); p.L(col, x + 5, 16, x + 10, 9); p.L(col, x + 10, 9, x + 15, 16); p.L(col, x + 8, 8, x + 14, 8); p.R('#1a1a1e', x + 7, 7, 3, 1); p.R('#6a6a72', x + 14, 5, 1, 4); } });
  // sky: a solar panel, recycling bins, a raised flower bed
  T('c25_solar', 36, 24, p => { p.R('#5a5a62', 16, 14, 3, 10); for (let j = 0; j < 12; j++) { const inset = (12 - j) >> 1; p.R('#1e3a6a', 2 + inset, 2 + j, 32 - inset * 2, 1); } for (let i = 6; i < 34; i += 6) p.R('#7ec8e0', i, 3, 1, 10); p.R('#7ec8e0', 4, 7, 28, 1); p.A('#ffffff', 0.35, 8, 3, 8, 3); });
  T('c25_recycle', 34, 20, p => { for (const [x, col] of [[1, '#3a8a4a'], [12, '#3a6ac8'], [23, '#e8b030']]) { p.block(col, x, 4, 10, 15); p.R(sh(col, 0.7), x, 4, 10, 2); p.R('#f4f0e8', x + 3, 9, 4, 4); } });
  T('c25_planter', 34, 20, p => { p.block('#8a867c', 1, 9, 32, 10); p.R('#a8a49a', 1, 9, 32, 1); p.R('#3a2a1e', 2, 7, 30, 3); for (let i = 0; i < 10; i++) { p.E(i % 2 ? '#3a7a3a' : '#4a8a3a', 4 + i * 3, 6, 3, 3); p.R(['#e8547a', '#f4d040', '#ffffff', '#c87ae0'][i % 4], 4 + i * 3, 4, 2, 2); } });
}

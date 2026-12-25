// Chapter 24 art: London in the Blitz, the winter front, the Pacific, Yalta,
// Delhi and Accra, painted in code at boot (no image files).
//
// PALETTE (night and blackout, one warm light):
//   blackout navy #1c2238   brick and rubble #8a4c3c   khaki #8a7a4a
//   ration buff #d8c8a0     snow #e8eef4   and the one light: searchlight amber #ffe9b0
// Light comes from the top left. Buildings cast a soft shadow to the lower
// right. A night grade (fade below) cools every picture. Ground and walls are
// painted in world.js.
import { paintPeople } from '../../core/people.js';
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

function tex(scene, key, w, h, paint, noLine, keep) {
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
  if (!/_goal|_b_/.test(key)) fade(c, w, h, keep);
  t.refresh();
}

// A night grade: a little less colour and a cool blue cast. Warm light
// (searchlights, lamps, fire) keeps its colour.
export function fade(c, w, h, keep = 0.62) {
  const img = c.getImageData(0, 0, w, h), d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i], g = d[i + 1], b = d[i + 2], l = r * 0.3 + g * 0.58 + b * 0.12;
    const k = r > 225 && g > 170 ? 0.95 : keep;
    d[i] = (l + (r - l) * k) * 0.93; d[i + 1] = (l + (g - l) * k) * 0.96; d[i + 2] = Math.min(255, (l + (b - l) * k) * 1.02 + 7);
  }
  c.putImageData(img, 0, 0);
}
export { tex, sh, hash };

// ---------------------------------------------------------------- buildings

const INK = '#22202e', W_ = '#f1ece0', GOLDC = '#e8b84a', LAMP = '#ffe9b0';

// A London terrace: three brick houses in a row, blacked-out windows.
function terrace(T, key, brick, roofCol) {
  T(key, 176, 82, p => {
    p.cast(8, 78, 160, 4);
    for (const x of [30, 86, 142]) { p.bricks('#7a4034', x, 4, 10, 16); p.R('#3a2a28', x - 1, 3, 12, 3); for (const dx of [2, 6]) p.R('#a86a4a', x + dx, 0, 3, 4); }
    p.bricks(brick, 6, 28, 164, 50);
    for (let i = 0; i < 3; i++) {
      const x = 8 + i * 54;
      p.R(sh(brick, -1.3), x + 52, 28, 1, 50);
      p.window(x + 8, 36, 10, 12, i === 1); p.window(x + 34, 36, 10, 12);
      p.window(x + 8, 58, 10, 12); p.door(x + 34, 56, 12, 22, ['#2f4a3a', '#5a2a2a', '#22303e'][i]);
      p.R('#cbc3ae', x + 32, 54, 16, 2); p.steps('#a9a79f', x + 36, 77, 8);
      p.A('#0c0a14', 0.45, x + 8, 58, 10, 12);   // blackout paper
      p.L('#e8dcc0', x + 8, 36, x + 17, 47); p.L('#e8dcc0', x + 17, 36, x + 8, 47);   // tape against the blast
    }
    p.roof(roofCol, 0, 14, 176, 16, 0.92);
    p.A('#1a0c2a', 0.3, 6, 30, 164, 3);
  });
}

function paintBuildings(scene) {
  const T = (k, w, h, f, n) => tex(scene, k, w, h, f, n);
  terrace(T, 'c24_terrace', '#8a4c3c', '#3f4656');
  terrace(T, 'c24_terrace2', '#9a6a50', '#4a4450');

  // A bombed house: one wall left standing over a heap of bricks.
  T('c24_ruin', 144, 64, p => {
    p.cast(8, 60, 128, 4);
    p.bricks('#8a4c3c', 14, 6, 34, 50); for (let j = 0; j < 14; j++) p.R('#00000000', 14 + j * 2, 6, 2, 14 - j);
    p.c.clearRect(14, 6, 18, 12); p.c.clearRect(32, 6, 8, 5);
    p.window(22, 26, 9, 12); p.R('#1a1420', 22, 26, 9, 12);
    p.bricks('#7a4434', 96, 20, 30, 36); p.c.clearRect(96, 20, 14, 10); p.c.clearRect(110, 20, 8, 4);
    for (let i = 0; i < 70; i++) { const x = 10 + hash(i, 1) * 124, y = 40 + hash(i, 2) * 20; p.block(hash(i, 3) < 0.5 ? '#8a4c3c' : '#6e6a64', x, y, 5 + hash(i, 4) * 5, 3 + hash(i, 5) * 3); }
    p.L('#4a3426', 50, 30, 84, 52, 2); p.L('#4a3426', 60, 26, 70, 54, 2);
    p.E('#ff8a3a', 74, 50, 4, 2, 0.8); p.E('#ffe08a', 74, 49, 2, 1);
  });

  // A sandbagged air raid shelter with a curved iron roof.
  T('c24_shelter', 112, 50, p => {
    p.cast(6, 46, 100, 4);
    for (let j = 0; j < 22; j++) { const half = Math.round(40 * Math.sqrt(1 - ((22 - j) / 22) ** 2)); p.R(sh('#6a7068', j < 8 ? 0.8 : j > 16 ? -0.8 : 0), 56 - half, 6 + j, half * 2, 1); for (let x = 56 - half; x < 56 + half; x += 5) p.R(sh('#6a7068', -0.9), x, 6 + j, 1, 1); }
    p.R('#1a1420', 48, 18, 16, 14); p.R(LAMP, 52, 22, 3, 3);
    for (let y = 28, row = 0; y < 46; y += 5, row++) for (let x = 6 + (row % 2) * 5; x < 108; x += 11) { if (x > 44 && x < 68 && y < 34) continue; p.E(sh('#a8966c', hash(x, y) * 0.8 - 0.4), x, y, 6, 3); p.R(sh('#a8966c', -1.2), x - 4, y + 2, 8, 1); }
    p.R(W_, 40, 2, 32, 7); p.R('#c8262c', 42, 4, 28, 3);
  });

  // The radar hut: a wooden hut with a tall lattice mast.
  T('c24_radarhut', 80, 82, p => {
    p.cast(6, 78, 68, 4);
    p.L('#8a8a96', 50, 4, 42, 50, 2); p.L('#8a8a96', 50, 4, 60, 50, 2);
    for (let y = 10; y < 50; y += 6) p.L('#6a6a76', 44 + (y - 10) * 0.02, y, 58, y + 4);
    p.R('#c8c8d8', 38, 2, 26, 3); for (let x = 38; x < 64; x += 4) p.R('#e8e8f4', x, 0, 1, 5);
    p.wall('#5a6a4a', 6, 46, 50, 32); for (let x = 8; x < 54; x += 4) p.R(sh('#5a6a4a', -0.8), x, 48, 1, 28);
    p.roof('#3a3a44', 2, 38, 58, 10, 0.95);
    p.R('#1a1420', 14, 54, 12, 10); p.E('#4aff8a', 20, 59, 4, 4, 0.9); p.L('#c8ffd8', 20, 59, 23, 56);
    p.door(36, 58, 10, 20, '#4a3a2a');
  });

  // A searchlight on a sandbag ring.
  T('c24_searchlight', 48, 46, p => {
    p.E('#1a0c2a', 26, 43, 22, 3, 0.3);
    for (let x = 4; x < 46; x += 8) { p.E(sh('#a8966c', hash(x, 1) - 0.5), x, 38, 5, 4); p.R(sh('#a8966c', -1.2), x - 4, 41, 8, 1); }
    p.block('#3a3a44', 18, 24, 12, 12);
    for (let j = 0; j < 16; j++) p.R(sh('#5a5a66', 0.8 - j / 10), 14 + j * 0.3, 6 + j, 20 - j * 0.6, 1);
    p.E(LAMP, 24, 8, 8, 4); p.E('#ffffff', 23, 7, 4, 2);
  });

  T('c24_pillarbox', 12, 24, p => { p.E('#1a0c2a', 6, 22, 6, 2, 0.3); p.block('#b8312a', 2, 6, 8, 16); p.E('#b8312a', 6, 6, 4, 3); p.R(INK, 3, 10, 6, 1); p.R(GOLDC, 5, 14, 2, 1); });
  T('c24_lamppost', 12, 42, p => { p.E('#1a0c2a', 6, 40, 5, 2, 0.3); p.block('#2a2c34', 5, 8, 2, 32); p.block('#2a2c34', 3, 36, 6, 4); p.block('#3a3a44', 2, 2, 8, 7); p.R('#4a4a3a', 3, 4, 6, 4); });

  // The Eastern Front: a shelled factory, broken walls, a train, a tank.
  T('c24_factory', 208, 112, p => {
    p.cast(10, 108, 188, 4);
    for (const [x, h, broken] of [[30, 70, 0], [56, 46, 1], [170, 62, 0]]) { p.bricks('#7a4a3a', x, 90 - h, 12, h); if (broken) p.c.clearRect(x, 90 - h, 7, 8); }
    p.bricks('#8a5a48', 10, 50, 188, 58);
    for (let x = 18; x < 190; x += 22) { p.R('#1a1420', x, 60, 14, 18); p.R('#1a1420', x, 86, 14, 14); p.L('#5a5a66', x, 60, x + 14, 78); }
    for (let x = 10; x < 198; x += 24) for (let j = 0; j < 14; j++) p.R(sh('#5a6068', 0.5 - j / 10), x + j, 36 + j, 24 - j, 1);
    p.c.clearRect(90, 30, 40, 24); for (let i = 0; i < 9; i++) p.L('#3a2a28', 92 + i * 4, 50, 94 + i * 4, 38 + hash(i, 1) * 8);
    for (let i = 0; i < 60; i++) p.A(W_, 0.9, 10 + hash(i, 3) * 188, 36 + hash(i, 4) * 6, 3, 1);
    p.R(W_, 10, 49, 188, 2); p.A(W_, 0.7, 10, 106, 188, 2);
  });
  T('c24_ruinwall', 112, 52, p => {
    p.cast(6, 48, 100, 4);
    p.bricks('#8a6a5a', 6, 14, 100, 34);
    for (let x = 6; x < 106; x += 2) p.c.clearRect(x, 14, 2, Math.round(10 * (0.5 + 0.5 * Math.sin(x / 9)) + hash(x, 2) * 6));
    for (const x of [22, 58, 86]) p.R('#1a1420', x, 26, 10, 12);
    for (let i = 0; i < 40; i++) p.A(W_, 0.85, 6 + hash(i, 5) * 100, 18 + hash(i, 6) * 6, 3, 1);
    p.A(W_, 0.8, 0, 46, 112, 4);
  });
  T('c24_train', 176, 52, p => {
    p.cast(4, 48, 168, 4);
    for (const x of [6, 62, 118]) {
      p.block('#5a4a3a', x, 16, 52, 26); for (let i = x + 4; i < x + 50; i += 6) p.R(sh('#5a4a3a', -0.8), i, 18, 1, 22);
      p.block('#6a6a74', x + 6, 6, 40, 10); p.R('#3a3a44', x + 8, 8, 36, 6);   // a machine under canvas
      p.A(W_, 0.85, x, 15, 52, 2);
      for (const wx of [x + 10, x + 42]) { p.E('#2a2a30', wx, 44, 5, 5); p.E('#6a6a74', wx, 44, 2, 2); }
    }
    p.R('#2a2a30', 58, 34, 4, 3); p.R('#2a2a30', 114, 34, 4, 3);
  });
  T('c24_tank', 80, 42, p => {
    p.cast(4, 38, 72, 4);
    p.block('#3a3a32', 6, 26, 68, 12); for (let x = 10; x < 72; x += 8) { p.E('#22201c', x, 32, 3.5, 3.5); p.E('#6a6a5a', x, 32, 1.5, 1.5); }
    for (let j = 0; j < 10; j++) p.R(sh('#5a6a48', 0.7 - j / 7), 10 + j * 0.6, 16 + j, 60 - j * 1.2, 1);
    p.block('#5a6a48', 26, 6, 26, 11); p.L('#4a5a3a', 52, 10, 78, 8, 3);
    p.R('#c8262c', 36, 10, 6, 3); p.A(W_, 0.85, 26, 5, 26, 2); p.A(W_, 0.8, 10, 15, 60, 2);
  });
  T('c24_birch', 26, 62, p => {
    p.E('#1a0c2a', 14, 60, 9, 2, 0.3);
    p.block('#e8e4dc', 11, 14, 4, 46); for (let y = 18; y < 58; y += 7) p.R(INK, 11 + (y % 3), y, 2, 1);
    p.L('#c8c4bc', 13, 26, 4, 14); p.L('#c8c4bc', 14, 20, 23, 8);
    for (let i = 0; i < 30; i++) p.A(W_, 0.9, 3 + hash(i, 1) * 20, 6 + hash(i, 2) * 24, 2, 1);
  });

  // The Pacific: the carrier's bridge, planes, palms and a bunker.
  T('c24_island', 80, 106, p => {
    p.cast(10, 102, 60, 4);
    p.wall('#6a7480', 14, 40, 52, 62); for (let y = 46; y < 98; y += 12) { p.R('#1a2430', 18, y, 44, 4); p.A('#9ad0e0', 0.5, 18, y, 44, 1); }
    p.block('#5a646e', 24, 22, 30, 20); p.R('#1a2430', 26, 28, 26, 5);
    p.R('#3a3e46', 36, 0, 3, 24); p.R('#c8c8d8', 28, 6, 20, 2); p.E('#8a8a96', 46, 14, 7, 3);
    p.R(W_, 14, 70, 52, 3); p.R(INK, 30, 74, 4, 8); p.R(INK, 38, 74, 4, 8); p.R(INK, 46, 74, 4, 8);
  });
  T('c24_plane', 80, 46, p => {   // a carrier plane parked on deck, seen from above
    p.E('#1a0c2a', 44, 30, 34, 6, 0.3);
    const B = '#5a6a7a';
    for (let x = 4; x < 76; x++) { const t = Math.abs(x - 40) / 36; p.R(sh(B, 0.4 - t), x, 16 + Math.round(t * 2), 1, 10 - Math.round(t * 4)); }   // the wing, thinner at the tips
    p.R(sh(B, 0.9), 4, 16, 72, 1);
    p.block('#4a5a6a', 36, 4, 8, 38); p.E('#4a5a6a', 40, 5, 4, 3);   // the body
    p.E('#9ad0e0', 40, 14, 2.5, 4); p.A('#ffffff', 0.6, 39, 12, 1, 3);   // the canopy
    p.R('#4a5a6a', 30, 38, 20, 4); p.R(sh('#4a5a6a', 0.8), 30, 38, 20, 1);   // the tail
    p.R('#22202e', 32, 1, 16, 1); p.R('#8a8a96', 39, 0, 2, 3);   // the propeller
    for (const cx of [16, 64]) { p.E('#f4f1e8', cx, 21, 3.5, 3.5); p.E('#2a4a8a', cx, 21, 2.5, 2.5); p.E('#f4f1e8', cx, 21, 1, 1); }
  });
  T('c24_palm', 40, 66, p => {
    p.E('#1a0c2a', 22, 64, 12, 2, 0.3);
    for (let j = 0; j < 46; j++) p.R(sh('#8a6a44', j % 4 ? 0 : -0.8), 18 + Math.round(Math.sin(j / 14) * 3), 18 + j, 4, 1);
    for (const [dx, dy] of [[-16, 6], [16, 4], [-12, -6], [12, -8], [0, -10], [-18, 0], [18, 0]]) { p.L('#3e6a38', 20, 18, 20 + dx, 18 + dy + 6, 3); p.L('#5e8a48', 20, 17, 20 + dx, 17 + dy + 6); }
    p.E('#6a4a2a', 19, 20, 3, 2); p.E('#6a4a2a', 23, 21, 2.5, 2);
  });
  T('c24_bunker', 112, 42, p => {
    p.cast(6, 38, 100, 4);
    for (let j = 0; j < 24; j++) p.R(sh('#7a7a6a', 0.8 - j / 14), 8 + (24 - j) * 0.8, 12 + j, 96 - (24 - j) * 1.6, 1);
    p.R('#1a1420', 30, 24, 52, 5); p.L('#3a3a32', 56, 26, 78, 22, 2);
    for (let i = 0; i < 30; i++) p.A('#5e8a48', 0.9, 10 + hash(i, 1) * 90, 10 + hash(i, 2) * 6, 3, 2);
  });
  T('c24_landingcraft', 80, 36, p => {
    p.E('#1a3a5a', 40, 33, 36, 3, 0.4);
    for (let j = 0; j < 18; j++) p.R(sh('#5a6a5a', 0.6 - j / 12), 6 + Math.max(0, 6 - j), 12 + j, 68 - Math.max(0, 6 - j), 1);
    p.block('#4a5a4a', 64, 4, 10, 26); p.R('#3a4a3a', 8, 12, 56, 3);
    p.R(W_, 30, 18, 12, 6); p.R('#22202e', 34, 19, 4, 4);
  });

  // Yalta: the white palace, the round table, a memorial.
  T('c24_palace', 272, 124, p => {
    p.cast(10, 120, 252, 4);
    p.wall('#ece6d6', 14, 46, 244, 74);
    for (let x = 22; x < 252; x += 20) { if (x > 112 && x < 156) continue; p.E('#4a3226', x + 5, 58, 6, 5); p.window(x, 58, 10, 18, x % 40 === 2); p.window(x, 92, 10, 14); }
    p.wall('#f4f0e4', 106, 26, 60, 94);
    for (const x of [112, 124, 144, 156]) p.column('#fffaee', x, 56, 58, 4);
    p.E('#4a3226', 136, 68, 10, 10); p.door(126, 68, 20, 52, '#6a4a2a'); p.window(116, 34, 8, 14); p.window(148, 34, 8, 14);
    p.roof('#7a8a9a', 8, 30, 104, 18, 0.9); p.roof('#7a8a9a', 160, 30, 104, 18, 0.9); p.roof('#6a7a8a', 100, 14, 72, 14, 0.2);
    for (let i = 0; i < 50; i++) p.A(W_, 0.9, 10 + hash(i, 7) * 250, 30 + hash(i, 8) * 4, 3, 1);
    p.steps('#cbc9c1', 118, 119, 36);
  });
  T('c24_table', 112, 40, p => {
    p.E('#1a0c2a', 58, 36, 52, 4, 0.35);
    p.E('#6a4a2a', 56, 20, 50, 12); p.E('#f4f1e8', 56, 18, 48, 11); p.E(sh('#f4f1e8', -0.5), 56, 22, 48, 6);
    for (const [x, y] of [[30, 16], [56, 12], [82, 16], [44, 22], [70, 22]]) { p.R(W_, x - 4, y - 2, 8, 5); p.R('#8a8a96', x - 3, y - 1, 6, 1); }
    p.R('#c8262c', 54, 4, 2, 10); p.R('#c8262c', 56, 4, 6, 4); p.R('#2a4a8a', 26, 6, 2, 8); p.R('#2a4a8a', 28, 6, 5, 3); p.R('#2a4a8a', 82, 6, 2, 8); p.R('#c8262c', 84, 6, 5, 3);
    for (const x of [8, 104]) p.block('#5a3a22', x - 4, 26, 8, 10);
  });
  T('c24_memorial', 48, 42, p => {
    p.E('#1a0c2a', 26, 39, 20, 3, 0.3);
    p.block('#8a8a90', 12, 6, 24, 32); p.R(sh('#8a8a90', -1), 16, 12, 16, 1); p.R(sh('#8a8a90', -1), 16, 16, 16, 1); p.R(sh('#8a8a90', -1), 16, 20, 12, 1);
    p.R('#e8e4c8', 22, 26, 4, 4); p.R('#e8e4c8', 20, 28, 8, 1);
    for (const x of [6, 40]) { p.R(W_, x, 32, 2, 6); p.E(LAMP, x + 1, 30, 2, 3); }
  });
  T('c24_cypress', 20, 58, p => {
    p.E('#1a0c2a', 11, 56, 7, 2, 0.3);
    for (let j = 0; j < 50; j++) { const half = Math.round(6 * Math.sin(Math.PI * (j + 4) / 58)); p.R(sh('#2e4a34', j < 20 ? 0.4 : -0.3), 10 - half, 4 + j, half * 2, 1); p.R(sh('#2e4a34', 0.9), 10 - half, 4 + j, 1, 1); }
    p.R('#4a3426', 9, 52, 2, 5);
  });

  // Delhi: the red fort gate, refugee tents, a well.
  T('c24_fort', 208, 120, p => {
    p.cast(10, 116, 188, 4);
    p.wall('#a8503a', 8, 40, 192, 76);
    for (let x = 8; x < 200; x += 10) p.block('#a8503a', x, 32, 6, 9);
    p.wall('#b8604a', 74, 18, 60, 98);
    for (const x of [74, 128]) { p.wall('#b8604a', x - 10, 10, 16, 106); }
    for (const x of [72, 136]) { p.dome('#f1ece0', x, 10, 8); }
    p.dome('#f1ece0', 104, 18, 14);
    p.E('#3a1c14', 104, 74, 16, 14); p.R('#3a1c14', 88, 74, 32, 42); p.door(92, 78, 24, 38, '#5a3a22');
    for (let x = 18; x < 66; x += 16) { p.E('#4a2a20', x + 4, 60, 5, 4); p.R('#4a2a20', x - 1, 60, 10, 12); }
    for (let x = 146; x < 196; x += 16) { p.E('#4a2a20', x + 4, 60, 5, 4); p.R('#4a2a20', x - 1, 60, 10, 12); }
    p.R('#f4f1e8', 101, 0, 2, 10); p.R('#e8802e', 103, 0, 10, 2); p.R('#f4f1e8', 103, 2, 10, 2); p.R('#2f8a3a', 103, 4, 10, 2);
  });
  T('c24_tent', 80, 46, p => {
    p.cast(6, 42, 68, 4);
    for (let j = 0; j < 32; j++) p.R(sh('#c8b890', j < 10 ? 0.7 : j > 24 ? -0.7 : 0), 40 - j * 1.1, 10 + j, j * 2.2, 1);
    p.R('#3a2a20', 36, 26, 8, 16); p.L('#5a4a3a', 40, 6, 40, 12);
    p.L('#8a7a5a', 4, 44, 14, 40); p.L('#8a7a5a', 76, 44, 66, 40);
  });
  T('c24_well', 48, 40, p => {
    p.E('#1a0c2a', 26, 37, 20, 3, 0.3);
    p.E('#8a7a6a', 24, 28, 18, 8); p.E('#2a3a4a', 24, 26, 13, 5); p.E('#6a8aa0', 22, 25, 6, 2);
    p.block('#6a4a2a', 6, 4, 4, 26); p.block('#6a4a2a', 38, 4, 4, 26); p.block('#6a4a2a', 4, 2, 40, 4);
    p.L('#c8b890', 24, 6, 24, 22); p.block('#8a5a32', 21, 14, 6, 6);
  });
  T('c24_banyan', 64, 74, p => {
    p.E('#1a0c2a', 34, 72, 26, 3, 0.3);
    p.block('#6a5a48', 26, 34, 12, 38); for (const x of [14, 22, 44, 50]) p.L('#7a6a58', x, 34, x, 70);
    for (let i = 0; i < 9; i++) p.E(sh('#3e5a34', hash(i, 1) - 0.4), 10 + hash(i, 2) * 44, 12 + hash(i, 3) * 20, 12, 9);
    for (let i = 0; i < 40; i++) p.A('#6a8a4a', 0.8, 6 + hash(i, 4) * 52, 4 + hash(i, 5) * 26, 3, 2);
  });
  T('c24_stage', 112, 44, p => {
    p.cast(6, 40, 100, 4);
    p.block('#7a5a3a', 6, 20, 100, 20); for (let x = 8; x < 104; x += 6) p.R(sh('#7a5a3a', -0.8), x, 22, 1, 16);
    p.R('#c8262c', 6, 18, 100, 3); for (let x = 6; x < 106; x += 10) { p.R(GOLDC, x, 21, 5, 4); p.R('#2f8a3a', x + 5, 21, 5, 4); }
    p.block('#4a3a2a', 50, 4, 4, 16); p.R('#22202e', 48, 2, 8, 3);
  });

  // Accra: the hall of new nations and market stalls.
  T('c24_hall', 208, 96, p => {
    p.cast(10, 92, 188, 4);
    p.wall('#e8d8b4', 12, 34, 184, 58);
    for (let x = 22; x < 190; x += 20) p.column('#fff6e0', x, 44, 46, 5);
    p.R('#5a3a22', 12, 34, 184, 10); for (let x = 14; x < 194; x += 8) p.R((x / 8) % 3 === 0 ? '#c8262c' : (x / 8) % 3 === 1 ? GOLDC : '#2f8a3a', x, 36, 6, 6);
    p.roof('#8a5a3a', 4, 16, 200, 20, 0.85);
    p.door(92, 60, 24, 32, '#5a3a22');
    for (const [x, c] of [[30, '#c8262c'], [70, '#2f8a3a'], [140, GOLDC], [180, '#2a4a8a']]) { p.R('#4a3a2a', x, 0, 2, 18); p.R(c, x + 2, 0, 10, 6); }
  });
  T('c24_stall', 48, 46, p => {
    p.cast(4, 42, 40, 4);
    p.block('#7a5a3a', 6, 26, 36, 16);
    for (let x = 6; x < 42; x += 6) p.R(x % 12 ? '#e8b84a' : '#c8262c', x, 8, 6, 10);
    p.R('#5a3a22', 6, 18, 36, 2); p.R('#5a3a22', 6, 18, 2, 24); p.R('#5a3a22', 40, 18, 2, 24);
    for (const [x, c] of [[12, '#c8702a'], [20, '#e8d070'], [30, '#8a3a22']]) p.E(c, x, 25, 3, 2);
  });
}

// ---------------------------------------------------------------- flat things, loads, boss

function paintSmall(scene) {
  const T = (k, w, h, f, n) => tex(scene, k, w, h, f, n);
  // things that lie on the ground
  T('c24_rubble', 26, 12, p => { for (let i = 0; i < 9; i++) p.block(hash(i, 1) < 0.5 ? '#8a4c3c' : '#7a766e', 2 + hash(i, 2) * 18, 3 + hash(i, 3) * 6, 4 + hash(i, 4) * 3, 2 + hash(i, 5) * 2); }, true);
  T('c24_glass', 14, 6, p => { for (let i = 0; i < 6; i++) p.A('#c8e0f0', 0.8, hash(i, 1) * 12, hash(i, 2) * 5, 2, 1); }, true);
  T('c24_snowdrift', 34, 10, p => { p.E('#e8eef4', 17, 6, 16, 4); p.E('#ffffff', 14, 4, 9, 2); p.E('#a8b8c8', 22, 8, 10, 1.5); }, true);
  T('c24_crater', 30, 14, p => { p.E('#3a3430', 15, 7, 14, 6); p.E('#22201e', 15, 8, 10, 4); p.E('#8a8680', 13, 3, 10, 1.5, 0.6); }, true);
  T('c24_shells', 16, 6, p => { for (let i = 0; i < 4; i++) { p.R('#c9a24a', 2 + i * 3, 1 + (i % 2), 2, 4); p.R('#fff0b0', 2 + i * 3, 1 + (i % 2), 1, 1); } }, true);
  T('c24_snowpatch', 30, 10, p => { p.E('#e8eef4', 15, 5, 14, 4, 0.9); p.E('#ffffff', 12, 4, 7, 2); }, true);
  T('c24_candles', 14, 12, p => { for (const x of [2, 6, 10]) { p.R(W_, x, 5, 2, 6); p.E(LAMP, x + 1, 3, 1.5, 2.5); } }, true);
  T('c24_marigold', 22, 8, p => { for (let i = 0; i < 9; i++) p.E(i % 2 ? '#e8802e' : '#f4c030', 2 + i * 2.2, 3 + (i % 3), 1.8, 1.8); }, true);
  T('c24_pots', 18, 12, p => { for (const x of [4, 12]) { p.E('#a8603a', x, 7, 4, 4); p.R('#7a3a22', x - 2, 2, 4, 2); } }, true);
  T('c24_cloth', 22, 9, p => { for (let x = 0; x < 22; x += 3) p.R(['#e8b84a', '#2f8a3a', '#c8262c', '#22202e'][(x / 3) % 4], x, 1, 3, 7); }, true);

  T('c24_goal', 13, 11, ({ R }) => {
    R('#ffd75e', 0, 4, 7, 3);
    for (let c = 6; c <= 12; c++) { const h = 12 - c; R('#ffd75e', c, 5 - h, 1, 2 * h + 1); }
    R('#fff2b0', 1, 5, 9, 1);
  });
  // things you carry
  T('c24_boots', 14, 12, p => { for (const x of [1, 8]) { p.block('#4a4a52', x, 0, 5, 9); p.block('#4a4a52', x, 7, 6, 4); p.R('#8a8a94', x + 1, 1, 1, 6); } });
  T('c24_maps', 16, 8, p => { p.block('#6a4a2a', 0, 1, 16, 6); p.R(GOLDC, 1, 3, 14, 1); p.E('#4a3420', 1, 4, 1.5, 3); p.E('#4a3420', 15, 4, 1.5, 3); });
  T('c24_water', 12, 14, p => { p.E('#a8603a', 6, 9, 5, 5); p.block('#a8603a', 4, 1, 4, 4); p.R('#e8c890', 3, 8, 6, 1); p.R('#7a3a22', 3, 0, 6, 1); });
  T('c24_flags', 14, 16, p => { for (const [x, c] of [[1, '#c8262c'], [5, GOLDC], [9, '#2f8a3a']]) { p.R('#5a3a22', x, 2, 1, 14); p.R(c, x + 1, 2, 4, 3); } p.R('#22202e', 7, 3, 1, 1); });

  // boss bullets
  T('c24_b_bomb', 9, 14, p => { p.E('#4a4a52', 4.5, 8, 3.5, 5); p.R('#2a2a30', 2, 1, 5, 3); p.R('#ffe08a', 3, 7, 1, 3); });
  T('c24_b_shell', 12, 8, p => { p.E('#c9a24a', 6, 4, 5, 3); p.E('#8a8a96', 9, 4, 2.5, 2.5); p.R('#fff0b0', 3, 3, 3, 1); });
  T('c24_b_shot', 8, 8, p => { p.E('#ff8a2a', 4, 4, 3.5, 3.5); p.E('#ffe08a', 3.5, 3.5, 1.5, 1.5); });
  T('c24_b_flak', 12, 12, p => { p.E('#3a3a44', 6, 6, 5.5, 5.5, 0.9); p.E('#ff8a3a', 6, 6, 3, 3); p.E('#ffe9b0', 5.5, 5.5, 1.5, 1.5); });

  // The Axis of Aggression: a steel war machine, part tank, part bomber, with searchlight eyes.
  T('c24_axis', 72, 68, p => {
    const { R, A, E, L } = p;
    const STEEL = '#4a5262', DARK = '#2a2e38', HOT = '#ff8a3a';
    // shadow on the ground, and the glow of fires below
    E('#120a18', 37, 64, 33, 4, 0.45); E('#120a18', 37, 64, 24, 2.5, 0.35);
    // bomber wings, sloping back: lit top face, dark underside, engines
    for (const side of [-1, 1]) {
      for (let j = 0; j < 9; j++) {
        const y = 12 + j, w = 24 - j, x = side < 0 ? 2 + j : 46;
        const col = j < 2 ? sh(STEEL, 0.9) : j < 6 ? STEEL : sh(STEEL, -0.8);
        R(col, x, y, w, 1);
      }
      const ex = side < 0 ? 9 : 63;
      E(DARK, ex, 18, 4, 3.5); E(sh(STEEL, 0.4), ex - 1, 17, 2.5, 2); R('#c8ccd8', ex - 2, 16, 2, 1);
      E('#c8ccd8', ex, 14, 7, 1.2, 0.25);    // a blur of propeller
      for (let k = 0; k < 4; k++) R('#cfd4e0', (side < 0 ? 6 : 50) + k * 4, 12, 1, 1);    // rivets
    }
    // the gun on top, pointing at the heroes
    L(DARK, 44, 10, 60, 3, 2); R(sh(STEEL, 0.8), 58, 2, 3, 2); E(HOT, 62, 2, 1.5, 1.5, 0.8);
    E(STEEL, 36, 13, 10, 5); E(sh(STEEL, 0.8), 33, 11, 6, 2.5); R(sh(STEEL, 1.4), 30, 10, 4, 1);
    // armoured hull: lit top, dark bottom, lit left edge, dark right edge
    for (let j = 0; j < 30; j++) R(sh(STEEL, 0.9 - j * 0.07), 13, 15 + j, 46, 1);
    p.grain(STEEL, 14, 16, 44, 28, 0.18, 7);
    R(sh(STEEL, 1.5), 13, 15, 46, 1); R(sh(STEEL, 0.7), 13, 16, 1, 28); R(sh(STEEL, -1.4), 58, 16, 1, 29);
    for (const y of [22, 34]) { R(sh(STEEL, -1), 14, y, 44, 1); A('#ffffff', 0.12, 14, y + 1, 44, 1); }
    for (const x of [24, 36, 48]) R(sh(STEEL, -0.9), x, 35, 1, 9);
    for (const [x, y] of [[16, 18], [55, 18], [16, 41], [55, 41], [30, 18], [42, 18]]) { R('#d8dce8', x, y); R(DARK, x + 1, y + 1); }
    // searchlight eyes, burning bright, light spilling onto the steel
    R('#16141e', 19, 24, 34, 9);
    for (const ex of [28, 44]) {
      E('#ffe9a8', ex, 28, 9, 6, 0.16); E('#ffe9a8', ex, 28, 6.5, 4.5, 0.25);
      E('#c89a3a', ex, 28, 4.5, 3.5); E(LAMP, ex, 28, 3.5, 2.6); E('#fffbe8', ex - 0.5, 27.5, 1.8, 1.3);
    }
    A('#ffe9a8', 0.18, 19, 33, 34, 2);
    // grille mouth
    R('#16141e', 28, 37, 16, 5); R('#5a1a1a', 29, 38, 14, 3);
    for (let x = 30; x < 43; x += 3) { R('#d8d0c0', x, 38, 1, 3); A('#120a18', 0.6, x + 1, 38, 1, 3); }
    // tracks: dark band, lit top edge, wheels with a highlight
    R('#1e1e24', 7, 46, 58, 16); R('#4a4a54', 7, 46, 58, 1); R('#0e0c12', 7, 61, 58, 1);
    for (let x = 8; x < 64; x += 4) R('#3a3a42', x, 47, 2, 1), R('#3a3a42', x, 60, 2, 1);
    for (let x = 13; x < 62; x += 9) { E('#3a3a44', x, 54, 4, 4); E('#6a6a76', x - 1, 53, 2, 2); R('#16141e', x, 54); }
    // exhaust: ember glow and drifting smoke
    R(DARK, 59, 32, 4, 13); R(sh(DARK, 0.8), 59, 32, 1, 13); R(sh(DARK, 1.2), 58, 31, 6, 2);
    E(HOT, 61, 30, 2.5, 1.2, 0.6); R('#ffd08a', 60, 30, 2, 1);
    E('#5a5a66', 64, 25, 4.5, 3.5, 0.5); E('#6a6a76', 68, 19, 3.5, 3, 0.38); E('#7a7a86', 70, 13, 2.5, 2, 0.28);
    // fire light from below on the lower edges
    A(HOT, 0.16, 7, 58, 58, 4); A(HOT, 0.1, 13, 42, 46, 3);
  });
}

// ---------------------------------------------------------------- minigame backdrops

// One dim painted scene per game, the size of the inside of the panel.
const BACKS = {
  blackout: ['#0e1428', '#3a2c48', 'city'], raid: ['#0a1024', '#2a3450', 'city'], rail: ['#1c2438', '#8a96a8', 'snow'],
  line: ['#0c1424', '#5a6a80', 'snow'], carrier: ['#1a2e48', '#3a5a78', 'sea'], land: ['#2a3e5a', '#c8a870', 'beach'],
  zones: ['#1c2440', '#7a8aa0', 'palace'], quit: ['#3a1c30', '#c8703a', 'fort'], roads: ['#2a1a30', '#c8903a', 'savanna'],
};
function paintBacks(scene) {
  Object.entries(BACKS).forEach(([key, [top, bot, kind]]) => tex(scene, 'c24_bg_' + key, 396, 218, p => {
    const { R, E, A, L } = p, a = rgb(top), b = rgb(bot);
    for (let y = 0; y < 218; y += 4) { const t = y / 218; R(hexOf(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t), 0, y, 396, 4); }
    for (let i = 0; i < 40; i++) A('#ffffff', 0.5, hash(i, 1) * 396, hash(i, 2) * 90, 1, 1);
    const far = '#2a2c44', near = '#141626';
    if (kind === 'city') {
      for (const [x, ang] of [[60, -0.5], [210, 0.3], [330, -0.2]]) for (let j = 0; j < 160; j++) A(LAMP, 0.05, x + Math.sin(ang) * j - j * 0.02, 176 - j, 6 + j * 0.12, 1);
      for (let i = 0; i < 13; i++) {
        const x = i * 32 - 8, h = 30 + hash(i, 3) * 40;
        R(near, x, 180 - h, 28, h); for (let j = 0; j < 10; j++) R(near, x + j, 180 - h - j, 28 - j * 2, 1);
        if (i % 4 === 1) { R(near, x + 10, 180 - h - 22, 5, 22); }
      }
      E('#ff8a3a', 300, 172, 30, 10, 0.25); E('#ffcf6a', 300, 174, 14, 5, 0.3);
    }
    if (kind === 'snow') { for (let x = 0; x < 396; x += 2) R('#c8d4e0', x, 160 + Math.round(6 * Math.sin(x / 31)), 2, 60); for (let i = 0; i < 9; i++) { const x = 20 + i * 44; L(near, x, 120, x, 165, 2); for (let j = 0; j < 4; j++) L(near, x, 130 + j * 8, x - 8 + j * 2, 136 + j * 8); } for (let i = 0; i < 90; i++) A('#ffffff', 0.7, hash(i, 4) * 396, hash(i, 5) * 218, 2, 2); }
    if (kind === 'sea' || kind === 'beach') {
      R('#24406a', 0, 150, 396, 68); for (let i = 0; i < 60; i++) A('#8ac0e8', 0.45, hash(i, 1) * 390, 154 + hash(i, 2) * 60, 10, 1);
      if (kind === 'beach') { for (let x = 0; x < 396; x += 2) R('#c8a870', x, 120 + Math.round(8 * Math.sin(x / 40)), 2, 30); for (const x of [80, 260]) { L('#3a2a20', x, 120, x + 6, 70, 3); for (const dx of [-20, 20, -14, 14]) L('#2e4a2a', x + 6, 70, x + 6 + dx, 80, 3); } }
      else for (const x of [70, 300]) { R(near, x, 140, 60, 10); R(near, x + 40, 126, 10, 14); }
    }
    if (kind === 'palace') { R('#2a4a6a', 0, 150, 396, 68); R(near, 50, 110, 296, 50); for (let x = 60; x < 336; x += 18) A(LAMP, 0.4, x, 120, 6, 14); for (let j = 0; j < 16; j++) R(near, 160 + j * 1.5, 110 - j, 76 - j * 3, 1); }
    if (kind === 'fort') { R(near, 30, 120, 336, 60); for (let x = 30; x < 366; x += 12) R(near, x, 112, 7, 9); for (const x of [120, 276]) { p.dome(near, x, 100, 14); R(near, x - 14, 100, 28, 20); } }
    if (kind === 'savanna') { for (let x = 0; x < 396; x += 2) R(far, x, 150 + Math.round(5 * Math.sin(x / 23)), 2, 68); for (const x of [70, 250, 340]) { R(near, x, 120, 5, 40); E(near, x + 2, 116, 30, 7); } E('#ffcf6a', 200, 60, 22, 22, 0.35); }
    R(near, 0, 196, 396, 22);
    A('#08060e', 0.45, 0, 0, 396, 218);
  }, true));
}

// ---------------------------------------------------------------- people

const brim = (col, band) => (P, E, o, back, k) => { E(col, 11.5, 6, 5.4, 4, false, 9); P(col, 5, 8, 14, 2); P(sh(col, 0.8), 5, 8, 14, 1, true); if (band) P(band, 7, 6, 10, 1, true); k.locks(); };
const beret = col => (P, E, o, back, k) => { E(col, 11, 6.5, 6, 3, false, 9); P(sh(col, 0.8), 7, 5, 6, 1, true); k.locks(); };
const ushanka = col => (P, E, o, back, k) => { E(col, 11.5, 6, 6, 4.5, false, 9); P(col, 5, 8, 3, 5); P(col, 16, 8, 3, 5); P(sh(col, 0.9), 7, 3, 9, 1, true); P('#c8262c', 11, 5, 2, 2, true); };
const tin = col => (P, E, o, back, k) => { E(col, 11.5, 7, 7, 2.5, false, 9); E(sh(col, 0.5), 11.5, 6, 4.5, 3, false, 9); k.locks(); };
const kufi = col => (P, E, o, back, k) => { P(col, 8, 4, 8, 5); P(sh(col, 1), 8, 4, 2, 5, true); for (let x = 9; x < 16; x += 3) P(GOLDC, x, 6, 1, 1, true); k.locks(); };
const fez = (P, E, o, back, k) => { P('#b8312a', 8, 2, 8, 7); P(sh('#b8312a', 1), 8, 2, 2, 7, true); P(INK, 15, 3, 1, 4, true); k.locks(); };

export const CAST = {
  // London
  c24_warden: { skin: 'fair', tunic: '#2a3040', legs: '#22202e', hat: tin('#22202e'), moustache: '#5a3a22', sash: W_, item: 'staff' },
  c24_churchill: { skin: 'pale', tunic: '#22202e', legs: '#2a2a3a', hat: brim('#22202e'), collar: '#ffffff', sash: '#5a3a5a', item: 'staff' },
  c24_czech: { skin: 'fair', robe: '#5a4a6a', hat: 'scarf', hatCol: '#8a3a3a', collar: W_, item: 'book' },
  c24_pole: { skin: 'fair', tunic: '#4a5a7a', legs: '#3a4a6a', hat: 'cap', hatCol: '#3a4a6a', collar: GOLDC, boots: INK },
  c24_radarop: { skin: 'fair', tunic: '#4a5a7a', legs: '#3a4a6a', hat: beret('#3a4a6a'), collar: '#ffffff', item: 'book' },
  c24_lightsgt: { skin: 'tan', tunic: '#7a7248', legs: '#5a5434', hat: tin('#5a5a42'), moustache: '#2a1c18', boots: INK },
  c24_rationclerk: { skin: 'fair', robe: '#6a6a7a', hat: brim('#4a3a5a', '#c8262c'), collar: W_, item: 'book' },
  c24_londoner: { skin: 'tan', tunic: '#5a4a3a', legs: '#3a3a44', hat: 'cap', hatCol: '#3a3a44', item: 'tray' },
  c24_child: { skin: 'fair', tunic: '#8a5a3a', legs: '#4a4a5a', hat: 'cap', hatCol: '#4a3a2a' },
  // Eastern Front
  c24_sovsgt: { skin: 'fair', tunic: '#7a7a58', legs: '#5a5a44', hat: ushanka('#6a5a48'), boots: INK, item: 'musket' },
  c24_quarter: { skin: 'pale', tunic: '#6a6a50', legs: '#4a4a3a', hat: ushanka('#5a4a3a'), beard: '#8a7a6a', item: 'staff' },
  c24_engineer: { skin: 'fair', tunic: '#3a3a44', legs: '#2a2a34', hat: 'cap', hatCol: '#2a2a34', moustache: '#4a3a2a', item: 'scroll' },
  c24_farmer: { skin: 'fair', robe: '#7a5a3a', hat: 'scarf', hatCol: '#c8a83a', sash: '#c8262c' },
  c24_tanker: { skin: 'fair', tunic: '#4a4a3a', legs: '#3a3a2e', hat: ushanka('#2a2a26'), boots: INK, item: 'hammer' },
  c24_partisan: { skin: 'pale', tunic: '#5a4a3a', legs: '#3a3a30', hat: ushanka('#4a3a2a'), beard: '#5a4a3a', item: 'musket' },
  c24_partisan2: { skin: 'fair', robe: '#4a4a3a', hat: 'scarf', hatCol: '#e8e4dc', item: 'staff' },
  c24_medic: { skin: 'fair', tunic: '#c8c4b4', legs: '#5a5a44', hat: ushanka('#e8e4dc'), sash: '#c8262c', item: 'book' },
  c24_soldier: { skin: 'tan', tunic: '#7a7a58', legs: '#5a5a44', hat: tin('#4a5a3a'), item: 'musket', boots: INK },
  // Pacific
  c24_navycmdr: { skin: 'fair', tunic: '#f1ece0', legs: '#f1ece0', hat: 'cap', hatCol: '#f1ece0', collar: GOLDC, trim: GOLDC, item: 'scroll' },
  c24_sailor: { skin: 'tan', tunic: '#2a3a6a', legs: '#2a3a6a', hat: 'cap', hatCol: '#ffffff', collar: '#ffffff' },
  c24_aussie: { skin: 'tan', tunic: '#8a7a4a', legs: '#6a5a3a', hat: brim('#8a7040', '#3a5a2a'), item: 'musket' },
  c24_pilot: { skin: 'fair', tunic: '#7a5a3a', legs: '#5a4a3a', hat: 'hood', hatCol: '#6a4a2a', collar: W_, item: 'book' },
  c24_spotter: { skin: 'brown', tunic: '#5a6a4a', legs: '#4a5a3a', hat: tin('#4a5a3a'), item: 'book', boots: INK },
  c24_cox: { skin: 'tan', tunic: '#5a6a4a', legs: '#4a5a3a', hat: tin('#4a5a3a'), moustache: '#2a1c18', boots: INK },
  c24_navynurse: { skin: 'fair', robe: '#f1ece0', hat: 'cap', hatCol: '#ffffff', collar: '#2a3a6a', sash: W_ },
  // Yalta
  c24_aide: { skin: 'fair', tunic: '#3a3a44', legs: '#2a2a34', hat: 'cap', hatCol: '#3a3a44', collar: '#ffffff', item: 'book' },
  c24_fdr: { skin: 'pale', tunic: '#4a4a5a', legs: '#3a3a4a', hat: 'bald', collar: '#ffffff', sash: '#22202e', item: 'scroll' },
  c24_stalin: { skin: 'fair', tunic: '#a89a6a', legs: '#7a6a48', hat: 'cap', hatCol: '#7a6a48', moustache: '#4a3a2a', collar: '#c8262c', boots: INK },
  c24_mapclerk: { skin: 'fair', tunic: '#5a5a48', legs: '#3a3a30', hat: 'bald', moustache: '#8a8a8a', item: 'scroll' },
  c24_witness: { skin: 'pale', robe: '#3a3a44', hat: 'scarf', hatCol: '#5a5a66', collar: W_ },
  c24_delegate: { skin: 'brown', tunic: '#2a3a5a', legs: '#22202e', hat: 'bald', collar: '#ffffff', item: 'book' },
  c24_guard: { skin: 'fair', tunic: '#7a7a58', legs: '#5a5a44', hat: 'cap', hatCol: '#5a5a44', item: 'musket', boots: INK },
  // Delhi
  c24_volunteer: { skin: 'brown', tunic: '#f4eedc', legs: '#f4eedc', hat: 'cap', hatCol: '#f4eedc', collar: '#e8802e' },
  c24_gandhi: { skin: 'brown', robe: '#f4eedc', hat: 'bald', moustache: '#d8d8d8', sash: '#f4eedc', item: 'staff' },
  c24_jinnah: { skin: 'tan', tunic: '#2a2a3a', legs: '#3a3a4a', hat: kufi('#3a3a3a'), collar: '#ffffff', item: 'book' },
  c24_officer: { skin: 'pale', tunic: '#a8946a', legs: '#8a7a52', hat: brim('#a8946a', '#c8262c'), moustache: '#8a6a4a', item: 'staff' },
  c24_watercarrier: { skin: 'brown', robe: '#c8703a', hat: 'pagri', hatCol: '#f4eedc', moustache: '#2a1c18', item: 'tray' },
  c24_refugee: { skin: 'brown', robe: '#8a6a7a', hat: 'scarf', hatCol: '#c8a870' },
  c24_student: { skin: 'tan', tunic: '#f1ece0', legs: '#5a5a6a', hat: 'longhair', collar: '#2f6a5a', item: 'book' },
  // Accra
  c24_nkrumah: { skin: 'dark', robe: '#e8b84a', hat: kufi('#2f8a3a'), sash: '#c8262c', item: 'scroll' },
  c24_trader: { skin: 'dark', robe: '#2f6a8a', hat: 'scarf', hatCol: '#e8802e', sash: GOLDC, item: 'tray' },
  c24_vet: { skin: 'dark', tunic: '#8a7a4a', legs: '#6a5a3a', hat: brim('#8a7040'), collar: GOLDC, item: 'staff' },
  c24_teacher: { skin: 'dark', tunic: '#3a3a5a', legs: '#2a2a3a', hat: 'bald', collar: '#ffffff', item: 'book' },
  c24_kenyan: { skin: 'dark', robe: '#8a3a2a', hat: 'cap', hatCol: '#5a3a22', sash: GOLDC, item: 'staff' },
  c24_algerian: { skin: 'tan', tunic: '#5a5a6a', legs: '#3a3a4a', hat: 'cap', hatCol: '#3a3a4a', collar: '#ffffff', item: 'book' },
  c24_congolese: { skin: 'dark', tunic: '#f1ece0', legs: '#3a3a4a', hat: 'bald', collar: '#2a4a8a', item: 'scroll' },
  c24_senghor: { skin: 'dark', tunic: '#5a4a6a', legs: '#2a2a3a', hat: 'cap', hatCol: INK, collar: '#ffffff', item: 'book' },
  c24_rallyfan: { skin: 'dark', robe: '#2f8a3a', hat: fez, sash: GOLDC },
};
// Walking figures that match the dialogue faces (sex, age, skin, headwear).
Object.assign(CAST, {
  c24_fortguard: { ...CAST.c24_guard, skin: 'brown' },
  c24_oldclerk: { ...CAST.c24_rationclerk, old: true },
  c24_shelterwarden: { ...CAST.c24_warden, old: true },
  c24_britishinterpreter: { ...CAST.c24_officer, old: true },
  c24_schoolinspector: { ...CAST.c24_teacher, old: true },
  c24_radarop: { ...CAST.c24_radarop, beard: undefined, moustache: undefined, tresses: '#a8502a' },
  c24_sovsgt: { ...CAST.c24_sovsgt, beard: undefined, moustache: undefined, tresses: '#d8b060' },
  c24_londoner: { ...CAST.c24_londoner, beard: undefined, moustache: undefined, tresses: '#2a1c18' },
  c24_child: { ...CAST.c24_child, kid: true },
  c24_navycmdr: { ...CAST.c24_navycmdr, old: true },
  c24_fdr: { ...CAST.c24_fdr, old: true },
  c24_witness: { ...CAST.c24_witness, old: true },
  c24_refugee: { ...CAST.c24_refugee, old: true },
  c24_vet: { ...CAST.c24_vet, old: true },
  c24_senghor: { ...CAST.c24_senghor, old: true }
});

export function paintArt(scene) {
  for (const k in BUILDINGS) tex(scene, k, ...BUILDINGS[k], false, 0.8);   // the detailed buildings go first, so the older ones below are skipped
  paintBuildings(scene);
  paintSmall(scene);
  paintBacks(scene);
  const fresh = !scene.textures.exists('c24_warden');
  paintPeople(scene, CAST);
  if (fresh) Object.keys(CAST).forEach(k => ['', '_w', '_u', '_uw'].forEach(suf => {
    if (!scene.textures.exists(k + suf)) return;
    const src = scene.textures.get(k + suf).getSourceImage();
    if (!src.getContext) return;
    fade(src.getContext('2d'), src.width, src.height, 0.8);
    const t = scene.textures.get(k + suf);
    if (t.refresh) t.refresh(); else t.source[0].update();
  }));
}

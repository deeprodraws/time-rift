// Chapter 22 art: the buildings, trenches, machines, props, people, boss and
// minigame backdrops of World War I, painted in code at boot (no image files).
//
// PALETTE (almost no colour, everything is drained by fadeAll below):
//   mud #4a3e32   dead khaki #7a7458   slate sky #56606c   iron #2a2c32
//   bone #cfc8b4  and the one light: flare white-amber #ffe6a8
// Light comes from the top left. Buildings cast a soft shadow to the lower
// right, have lit and shaded faces, a shadow band under the eaves and some
// texture. Ground and walls are painted in world.js.
import { paintPeople } from '../../core/people.js';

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
  if (!/_goal|_b_/.test(key)) fade(c, w, h);
  t.refresh();
}

// Drain most of the colour out of a canvas, leaving a cold grey cast. Warm
// light (flares, lamps, fire) keeps a little more.
export function fade(c, w, h, keep = 0.38) {
  const img = c.getImageData(0, 0, w, h), d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i], g = d[i + 1], b = d[i + 2], l = r * 0.3 + g * 0.58 + b * 0.12;
    const k = r > 230 && g > 180 ? 0.85 : keep;
    d[i] = (l + (r - l) * k) * 0.97; d[i + 1] = (l + (g - l) * k) * 0.97; d[i + 2] = l + (b - l) * k + 2;
  }
  c.putImageData(img, 0, 0);
}
export { tex, sh, hash };

// ---------------------------------------------------------------- buildings

// A town house: plaster front, slate roof, chimney, shutters.
function house(T, key, wall, roofCol, lit) {
  T(key, 72, 78, p => {
    p.cast(8, 74, 56, 4);
    p.bricks('#8a4a3a', 48, 8, 9, 16);
    p.wall(wall, 8, 32, 56, 42);
    for (const x of [14, 50]) { p.window(x, 40, 8, 11, lit); p.R(sh(roofCol, -0.3), x - 4, 39, 2, 13); p.R(sh(roofCol, -0.3), x + 10, 39, 2, 13); }
    p.door(30, 52, 12, 22); p.steps('#a9a79f', 28, 73, 16);
    p.window(32, 38, 8, 9, lit);
    p.roof(roofCol, 2, 12, 68, 23, 0.55);
    p.A('#1a0c2a', 0.3, 8, 35, 56, 3);
    // flower box
    p.R('#5a3a22', 13, 54, 11, 3); p.E('#4b863f', 18, 53, 6, 2); p.R('#d6432e', 15, 52, 2, 2); p.R('#d6432e', 20, 52, 2, 2);
  });
}

function paintBuildings(scene) {
  const T = (k, w, h, f, n) => tex(scene, k, w, h, f, n);
  house(T, 'c22_house', '#e8d6a8', '#8a3f34');
  house(T, 'c22_house2', '#c9d0c0', '#4a5a70');
  house(T, 'c22_house3', '#e0b890', '#5a4a58', true);

  // Sarajevo's administrative hall.
  T('c22_hall', 176, 108, p => {
    p.cast(14, 103, 148, 5);
    p.wall('#e0c48a', 16, 40, 144, 62);
    for (let y = 48; y < 100; y += 12) p.A('#8a4a2a', 0.35, 17, y, 142, 3);
    for (let x = 22; x < 150; x += 20) { if (x > 66 && x < 102) continue; p.window(x + 2, 48, 9, 14); p.window(x + 2, 76, 9, 14); }
    p.wall('#efe0b4', 66, 28, 44, 74);
    for (const x of [70, 82, 94, 104]) p.column('#f1ece0', x, 62, 38, 4);
    p.door(84, 72, 10, 30); p.window(76, 40, 8, 14); p.window(92, 40, 8, 14);
    p.steps('#cbc9c1', 70, 101, 36);
    p.roof('#8a3f34', 8, 24, 64, 18, 0.6); p.roof('#8a3f34', 104, 24, 64, 18, 0.6);
    p.roof('#7a342c', 60, 12, 56, 18, 0.2);
    p.E('#f4f1e8', 88, 26, 5, 5); p.R('#22202e', 88, 22, 1, 5); p.R('#22202e', 88, 26, 3, 1);
    p.R('#5a3622', 87, 0, 2, 13); p.R('#e8b84a', 89, 1, 12, 4); p.R('#22202e', 89, 5, 12, 4);
  });

  // A railway station with a glass canopy and a clock.
  T('c22_station', 144, 84, p => {
    p.cast(10, 80, 124, 4);
    p.bricks('#a85a42', 12, 28, 120, 52);
    for (let x = 20; x < 124; x += 22) { p.E('#4a3226', x + 6, 52, 8, 8); p.R('#4a3226', x - 2, 52, 16, 18); p.E('#3a5070', x + 6, 52, 6, 6); p.R('#3a5070', x, 52, 12, 16); p.A('#ffffff', 0.35, x + 1, 50, 2, 16); p.R('#e8dcc0', x + 5, 46, 1, 22); }
    p.roof('#3f4a5e', 4, 10, 136, 20, 0.75);
    p.E('#4a3226', 72, 12, 10, 10); p.E('#f4f1e8', 72, 12, 8, 8); p.R('#22202e', 72, 6, 1, 7); p.R('#22202e', 72, 12, 5, 1);
    p.R('#2f6a5a', 6, 68, 132, 4); p.R(sh('#2f6a5a', 1), 6, 68, 132, 1);
    for (let x = 8; x < 138; x += 8) p.R('#e8dcc0', x, 72, 4, 2);
    for (const x of [10, 44, 98, 132]) p.column('#2f3a48', x, 72, 9, 2);
  });

  // A munitions factory with sawtooth roof and tall chimneys.
  T('c22_factory', 176, 120, p => {
    p.cast(10, 115, 156, 5);
    for (const [x, h] of [[24, 62], [46, 50], [146, 70]]) {
      p.bricks('#8a4a3a', x, 72 - h + 8, 11, h); p.R('#3a2a2a', x - 1, 72 - h + 6, 13, 3);
      p.E('#8a8494', x + 10, 72 - h, 9, 5, 0.6); p.E('#b0aab8', x + 16, 72 - h - 5, 7, 4, 0.5);
    }
    p.bricks('#9a5440', 12, 68, 152, 46);
    for (let x = 12; x < 160; x += 38) {
      for (let j = 0; j < 20; j++) { p.R(sh('#56606e', 0.4 - j / 16), x, 48 + j, 10 + j * 1.45, 1); }
      p.R('#9ad0e0', x + 1, 50, 4, 17); p.A('#ffffff', 0.4, x + 1, 50, 1, 17);
    }
    for (let x = 22; x < 150; x += 26) if (x < 70 || x > 100) p.window(x, 80, 14, 16, true);
    p.door(76, 82, 24, 32, '#4a4a58'); p.R('#e8b84a', 72, 74, 32, 5); p.R('#22202e', 76, 76, 24, 1);
  });

  // The palace at Versailles: long pale wings, tall windows, a blue-grey roof.
  T('c22_palace', 208, 104, p => {
    p.cast(10, 99, 188, 5);
    p.wall('#e8d8b0', 12, 40, 184, 58);
    for (let x = 18; x < 190; x += 15) { p.window(x, 50, 7, 18); p.E('#cbb88a', x + 3, 49, 5, 3); p.window(x, 78, 7, 13); }
    p.wall('#f4e8c4', 74, 30, 60, 68);
    for (let x = 78; x < 132; x += 12) p.column('#fff6dc', x, 44, 48, 4);
    p.door(98, 72, 12, 26, '#3a5a8a'); p.window(86, 50, 7, 18); p.window(115, 50, 7, 18);
    p.roof('#5a6a84', 6, 24, 72, 18, 0.8); p.roof('#5a6a84', 130, 24, 72, 18, 0.8);
    p.roof('#4a5a74', 70, 12, 68, 20, 0.15); p.E('#e8b84a', 104, 26, 4, 4); p.R('#e8b84a', 6, 41, 196, 2);
    p.steps('#cbc9c1', 84, 98, 40);
  });

  // Bombay: a colonial office block with arches and domed towers.
  T('c22_bombay', 176, 108, p => {
    p.cast(12, 103, 152, 5);
    for (const x of [20, 156]) { p.wall('#d8a070', x - 12, 34, 24, 68); p.dome('#e8e0d0', x, 34, 13); p.window(x - 4, 44, 8, 12); p.window(x - 4, 72, 8, 12); }
    p.wall('#e8b882', 30, 44, 116, 58);
    for (let x = 36; x < 136; x += 20) for (const y of [52, 78]) { p.E('#f4e8c4', x + 7, y + 6, 9, 8); p.E('#4a3226', x + 7, y + 6, 6, 6); p.R('#4a3226', x + 1, y + 6, 12, 14); p.A('#ffd58a', 0.25, x + 3, y + 8, 3, 10); }
    p.R('#f4e8c4', 28, 72, 120, 4); p.A('#1a0c2a', 0.3, 30, 76, 116, 2);
    p.roof('#a8492e', 28, 30, 120, 16, 0.85); p.dome('#e8e0d0', 88, 30, 20);
    p.door(82, 80, 12, 22); p.steps('#cbc9c1', 76, 101, 24);
  });

  // Cairo: the government house, sandstone with a parapet and guard door.
  T('c22_govhouse', 160, 96, p => {
    p.cast(10, 91, 140, 5);
    p.wall('#d8b070', 12, 24, 136, 66);
    for (let x = 12; x < 148; x += 12) p.block('#d8b070', x, 16, 7, 9);
    p.R(sh('#d8b070', -0.8), 12, 52, 136, 2); p.R(sh('#d8b070', 0.9), 12, 50, 136, 2);
    for (let x = 22; x < 140; x += 22) { if (x > 56 && x < 92) continue; for (const y of [32, 62]) { p.E('#4a3226', x + 5, y + 3, 6, 5); p.R('#4a3226', x - 1, y + 3, 12, 14); p.R('#2f6a5a', x + 1, y + 3, 8, 12); for (let j = 0; j < 12; j += 3) p.R(sh('#2f6a5a', 0.8), x + 1, y + 3 + j, 8, 1); } }
    p.E('#8a5a32', 80, 60, 15, 14); p.door(68, 60, 24, 30);
    p.R('#5a3622', 79, 0, 2, 17); p.R('#b8312a', 81, 1, 14, 9); p.L('#f4f1e8', 81, 1, 94, 9); p.L('#f4f1e8', 81, 9, 94, 1);
    p.steps('#cbc9c1', 66, 89, 28);
  });

  // A mud-brick village house with a thatched roof.
  T('c22_mudhouse', 60, 56, p => {
    p.cast(6, 52, 48, 4);
    p.wall('#b8884a', 6, 20, 48, 32); p.door(24, 32, 11, 20, '#5a3a22'); p.R('#3a2418', 11, 28, 7, 7); p.R('#3a2418', 42, 28, 7, 7);
    for (let j = 0; j < 12; j++) p.R(sh('#c9a860', 0.6 - j / 9), 6 - j * 0.4, 9 + j, 48 + j * 0.8, 1);
    p.grain('#c9a860', 4, 11, 52, 9, 0.35, 7);
  });

  // A dome and a slender tower for the Cairo skyline.
  T('c22_mosque', 112, 108, p => {
    p.cast(12, 103, 84, 5);
    p.wall('#e0c090', 90, 20, 14, 82); p.block('#e0c090', 87, 40, 20, 5); p.block('#e0c090', 88, 18, 18, 4); p.dome('#8fb0a0', 97, 18, 7);
    p.wall('#e8cc9c', 12, 58, 76, 44);
    for (let x = 14; x < 86; x += 10) p.block('#e8cc9c', x, 52, 6, 7);
    p.wall('#d8b878', 26, 46, 48, 14); p.dome('#8fb0a0', 50, 48, 25);
    for (const x of [18, 68]) { p.E('#4a3226', x + 6, 74, 6, 6); p.R('#4a3226', x, 74, 12, 16); p.R('#3a5070', x + 2, 76, 8, 12); }
    p.E('#4a3226', 50, 78, 9, 9); p.door(41, 78, 18, 24);
  });
}

// ---------------------------------------------------------------- war things

function paintWar(scene) {
  const T = (k, w, h, f, n) => tex(scene, k, w, h, f, n);

  // A stretch of trench, seen from above: lip, plank walls, duckboards.
  T('c22_trench', 112, 30, p => {
    for (let x = 0; x < 112; x++) {
      const j = Math.round(hash(x >> 3, 1) * 3);
      p.R('#8a6a48', x, j, 1, 27 - j); p.R('#b08c60', x, j, 1, 3); p.R('#3a2a22', x, 7 + j, 1, 15); p.R('#22161a', x, 7 + j, 1, 4);
    }
    for (let x = 2; x < 112; x += 9) { p.R('#6a4a30', x, 9, 3, 11); p.R('#9a7448', x, 9, 1, 11); }
    for (let x = 0; x < 112; x += 7) { p.R('#8a6a40', x, 17, 5, 6); p.R('#b08a58', x, 17, 5, 1); p.R('#4a3420', x, 22, 5, 1); }
    p.grain('#8a6a48', 0, 3, 112, 3, 0.4, 2); p.grain('#8a6a48', 0, 24, 112, 3, 0.4, 9);
  }, true);

  T('c22_sandbags', 48, 28, p => {
    p.E('#1a0c2a', 27, 25, 21, 3, 0.25);
    for (let row = 0; row < 3; row++) for (let i = 0; i < 4 - (row > 1); i++) {
      const x = 7 + i * 11 + (row % 2) * 5 + (row > 1 ? 5 : 0), y = 21 - row * 6;
      p.E(sh('#b8a070', -0.2 * (i % 2)), x, y, 6.5, 3.8); p.E('#d8c494', x - 1, y - 1.5, 4, 1.5); p.R('#8a7448', x - 4, y + 2, 9, 1); p.R('#8a7448', x, y - 2, 1, 3);
    }
  });

  T('c22_wire', 48, 24, p => {
    p.E('#1a0c2a', 26, 21, 22, 2, 0.2);
    for (const x of [5, 23, 41]) { p.R('#5a3a22', x, 6, 3, 15); p.R('#8a6040', x, 6, 1, 15); }
    for (let i = 0; i < 4; i++) {
      const x = 4 + i * 10;
      p.L('#4a4a56', x, 9, x + 12, 18); p.L('#8a8a9c', x, 18, x + 12, 9); p.L('#6a6a7a', x, 12, x + 12, 13);
      p.R('#e8e8f4', x + 6, 12, 1, 3); p.R('#c8c8d8', x + 2, 15, 3, 1);
    }
  }, true);

  T('c22_dugout', 80, 52, p => {
    p.cast(8, 48, 64, 4);
    p.E('#7a5a3c', 40, 40, 36, 22); p.E('#9a7850', 34, 32, 24, 11); p.grain('#8a6a48', 14, 24, 50, 20, 0.3, 4);
    p.R('#22161a', 26, 30, 28, 20);
    p.block('#7a5232', 23, 27, 34, 5); p.block('#7a5232', 23, 31, 5, 19); p.block('#7a5232', 52, 31, 5, 19);
    p.A('#ffb050', 0.45, 30, 42, 20, 8); p.R('#ffe08a', 46, 36, 2, 3);
    for (let i = 0; i < 5; i++) { p.E('#c4ac7a', 14 + i * 13, 22 + (i === 2 ? -4 : 0), 7, 3.5); p.R('#8a7448', 9 + i * 13, 24 + (i === 2 ? -4 : 0), 10, 1); }
  });

  T('c22_gun', 72, 46, p => {
    p.E('#1a0c2a', 40, 42, 30, 4, 0.28);
    p.L('#5a3a22', 8, 40, 34, 28, 4);
    for (let i = 0; i < 4; i++) p.L(sh('#56685a', 1 - i * 0.6), 28, 22 + i * 2, 64, 6 + i * 2, 2);
    p.block('#2f3a34', 62, 4, 7, 9);
    p.block('#56685a', 26, 16, 16, 20); p.R(sh('#56685a', 1.2), 28, 18, 3, 14);
    p.E('#2a2a34', 36, 32, 12, 12); p.E('#7a5a3a', 36, 32, 9, 9); p.E('#2a2a34', 36, 32, 7, 7);
    for (const [dx, dy] of [[8, 0], [0, 8], [6, 6], [-6, 6]]) p.L('#8a6a44', 36 - dx, 32 - dy, 36 + dx, 32 + dy);
    p.E('#c8c8d8', 36, 32, 2.5, 2.5);
  });

  T('c22_tank', 84, 50, p => {
    p.E('#1a0c2a', 46, 46, 38, 4, 0.3);
    const body = '#6a6a4a';
    for (let j = 0; j < 30; j++) { const in0 = j < 10 ? 18 - j : j > 22 ? (j - 22) * 2 : 4; p.R(sh(body, j < 8 ? 0.7 : j > 22 ? -0.8 : 0), in0, 12 + j, 82 - in0 - (j < 10 ? 10 - j : j > 22 ? j - 22 : 1), 1); }
    p.grain(body, 14, 20, 56, 14, 0.14, 8);
    p.R('#2a2a2e', 6, 34, 70, 10); for (let x = 8; x < 74; x += 6) { p.R('#8a8a90', x, 34, 2, 10); p.E('#4a4a50', x + 4, 39, 2.5, 2.5); }
    p.block('#5a5a40', 30, 22, 20, 12); p.R('#22202e', 34, 26, 12, 3); p.L('#3a3a34', 46, 28, 66, 27, 3);
    for (let x = 16; x < 70; x += 5) { p.R(sh(body, -1), x, 18, 1, 1); p.R(sh(body, 0.9), x, 17, 1, 1); }
  });

  T('c22_stump', 28, 40, p => {
    p.E('#1a0c2a', 17, 37, 11, 2.5, 0.25);
    p.R('#4a362c', 10, 10, 8, 28); p.R('#7a5c46', 10, 10, 2, 28); p.R('#2e2220', 16, 10, 2, 28);
    p.L('#4a362c', 11, 18, 3, 8, 2); p.L('#4a362c', 16, 22, 23, 14, 2); p.R('#4a362c', 10, 5, 2, 6); p.R('#4a362c', 15, 3, 2, 8); p.R('#7a5c46', 6, 36, 16, 2);
  });

  // flat ground decals
  T('c22_crater', 40, 22, p => {
    p.E('#6a503a', 20, 11, 19, 10, 0.85); p.E('#a88a60', 18, 9, 15, 7, 0.9); p.E('#4a362a', 21, 12, 13, 6.5); p.E('#2e201e', 22, 13, 8, 4); p.A('#8ab0c8', 0.4, 18, 13, 8, 1);
  }, true);
  T('c22_mud', 36, 18, p => { p.E('#4a362a', 18, 9, 17, 8, 0.35); p.E('#4a362a', 12, 11, 9, 5, 0.35); p.grain('#7a5c40', 8, 5, 20, 8, 0.35, 3); }, true);
  T('c22_puddle', 30, 14, p => { p.E('#3a3a40', 15, 7, 14, 6.5, 0.6); p.E('#6a8aa8', 15, 7, 12, 5, 0.8); p.E('#b8d4e8', 11, 5, 5, 1.5, 0.8); }, true);
  T('c22_cobble', 44, 26, p => {
    for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) {
      if (hash(i, j, 5) < 0.3) continue;
      const x = 4 + i * 7 + (j % 2) * 3, y = 4 + j * 6;
      p.E('#6a665e', x + 0.5, y + 0.5, 3.2, 2.6, 0.55); p.E('#b0aa9a', x, y, 2.8, 2.2, 0.75); p.A('#ffffff', 0.35, x - 2, y - 1, 2, 1);
    }
  }, true);
  T('c22_papers', 28, 16, p => { for (const [x, y] of [[3, 3], [14, 8], [20, 2]]) { p.A('#1a0c2a', 0.25, x + 1, y + 1, 7, 5); p.R('#f4f1e8', x, y, 7, 5); p.R('#8a8494', x + 1, y + 1, 5, 1); p.R('#8a8494', x + 1, y + 3, 4, 1); } }, true);
  T('c22_tuft', 24, 14, p => { for (let i = 0; i < 14; i++) { const x = 2 + hash(i, 1) * 20, y = 5 + hash(i, 2) * 7; p.R('#3f7a3a', x, y, 1, 3); p.R('#8ac86a', x, y - 1, 1, 1); } p.R('#f4f1e8', 6, 6, 2, 2); p.R('#ffd75e', 17, 9, 2, 2); }, true);
  T('c22_sand', 40, 16, p => { for (let j = 0; j < 4; j++) { p.A('#fff0c0', 0.45, 4 + j * 3, 2 + j * 4, 24, 1); p.A('#8a6a3a', 0.35, 4 + j * 3, 3 + j * 4, 24, 1); } }, true);

  // goods, stalls and street things
  T('c22_crates', 48, 36, p => {
    p.E('#1a0c2a', 28, 33, 21, 3, 0.25);
    for (const [x, y] of [[4, 18], [23, 18], [13, 3]]) { p.block('#9a6a3a', x, y, 19, 15); p.L(sh('#9a6a3a', -0.9), x + 2, y + 2, x + 16, y + 12, 1); p.R(sh('#9a6a3a', -1), x + 1, y + 7, 17, 1); p.R('#e8dcc0', x + 6, y + 3, 7, 3); }
  });
  T('c22_wagon', 80, 48, p => {
    p.E('#1a0c2a', 44, 45, 36, 3, 0.28);
    p.R('#3a3a44', 2, 43, 76, 2); for (let x = 4; x < 76; x += 10) p.R('#5a3a22', x, 45, 6, 2);
    p.block('#7a4a32', 8, 10, 64, 26); for (let x = 16; x < 70; x += 9) { p.R(sh('#7a4a32', -0.9), x, 11, 1, 24); p.R(sh('#7a4a32', 0.6), x + 1, 11, 1, 24); }
    p.roof('#4a4a56', 6, 4, 68, 8, 0.85); p.block('#2a2a34', 6, 35, 68, 4);
    for (const x of [20, 60]) { p.E('#22202e', x, 40, 6, 6); p.E('#8a8a96', x, 40, 3, 3); }
  });
  T('c22_bench', 52, 34, p => {
    p.E('#1a0c2a', 30, 31, 23, 3, 0.25); p.block('#7a5232', 4, 16, 44, 6); p.block('#5a3a22', 7, 22, 4, 10); p.block('#5a3a22', 41, 22, 4, 10);
    for (let x = 8; x < 44; x += 9) { p.block('#c9a24a', x, 7, 6, 10); p.R('#8a8a96', x + 1, 4, 4, 3); p.R('#8a8a96', x + 2, 2, 2, 2); }
  });
  T('c22_stall', 56, 48, p => {
    p.E('#1a0c2a', 32, 45, 24, 3, 0.25); p.block('#5a3a22', 7, 14, 3, 31); p.block('#5a3a22', 46, 14, 3, 31);
    p.block('#8a5a32', 5, 28, 46, 14); for (let x = 9; x < 46; x += 8) { p.block('#f1ece0', x, 23, 7, 6); p.R('#8a8494', x + 1, 25, 5, 1); }
    for (let x = 3; x < 53; x += 6) { const col = (x / 6 | 0) % 2 ? '#c8262c' : '#f1ece0'; p.R(col, x, 6, 6, 11); p.R(sh(col, 0.8), x, 6, 6, 2); p.R(sh(col, -0.8), x, 14, 6, 3); p.E(col, x + 3, 17, 3, 2); }
  });
  T('c22_lamp', 16, 48, p => {
    p.E('#1a0c2a', 10, 45, 6, 2, 0.3); p.R('#2a2a34', 7, 10, 2, 35); p.R('#6a6a7a', 7, 10, 1, 35); p.R('#2a2a34', 5, 42, 6, 4);
    p.E('#ffd98a', 8, 8, 7, 7, 0.22); p.block('#2a2a34', 4, 3, 8, 10); p.R('#ffe8a0', 5, 5, 6, 6); p.R('#2a2a34', 3, 2, 10, 2);
  });
  T('c22_table', 72, 40, p => {
    p.E('#1a0c2a', 40, 36, 33, 4, 0.25); p.R('#5a3622', 10, 24, 4, 13); p.R('#5a3622', 58, 24, 4, 13);
    p.block('#2f6a4a', 6, 12, 60, 14); p.block('#7a5232', 6, 24, 60, 4);
    for (const x of [12, 30, 48]) { p.R('#f4f1e8', x, 15, 9, 6); p.R('#8a8494', x + 1, 17, 7, 1); p.R('#22202e', x + 11, 14, 2, 4); }
  });
  T('c22_wheel', 34, 30, p => {
    p.E('#1a0c2a', 19, 27, 14, 2.5, 0.25); p.block('#7a5232', 4, 21, 26, 4);
    p.E('#5a3622', 12, 13, 10, 10); p.E('#d8c494', 12, 13, 8, 8); for (const [dx, dy] of [[8, 0], [0, 8], [6, 6], [-6, 6]]) p.L('#5a3622', 12 - dx, 13 - dy, 12 + dx, 13 + dy);
    p.block('#7a5232', 24, 10, 3, 12); p.E('#f4f1e8', 29, 17, 3, 4); p.L('#f4f1e8', 12, 4, 29, 14);
  });
  T('c22_boat', 96, 76, p => {
    p.E('#1a3a5a', 50, 71, 42, 4, 0.35);
    p.R('#5a3a22', 45, 8, 3, 56); p.L('#5a3a22', 20, 44, 74, 2, 2);
    for (let j = 6; j < 56; j++) { const x0 = 74 - j * 1.02; p.R(sh('#f1ece0', j < 26 ? 0.5 : -0.4), x0, j, Math.max(1, 74 - x0 - 2 + (j > 44 ? 44 - j : 0)), 1); }
    for (let j = 0; j < 12; j++) p.R(sh('#8a5a32', 0.8 - j / 7), 10 + j * 1.4, 58 + j, 78 - j * 2.6, 1);
    p.R('#e8b84a', 12, 60, 74, 2);
  });
  T('c22_fence', 64, 22, p => {
    p.E('#1a0c2a', 34, 20, 30, 2, 0.22);
    for (let x = 2; x < 62; x += 7) { p.block('#2f3a48', x, 3, 3, 17); p.R('#e8b84a', x, 1, 3, 2); }
    p.block('#2f3a48', 1, 8, 62, 3);
  });
}

// ---------------------------------------------------------------- small things and boss

function paintSmall(scene) {
  const T = (k, w, h, f, n) => tex(scene, k, w, h, f, n);
  T('c22_goal', 13, 11, ({ R }) => {
    R('#ffd75e', 0, 4, 7, 3);
    for (let c = 6; c <= 12; c++) { const h = 12 - c; R('#ffd75e', c, 5 - h, 1, 2 * h + 1); }
    R('#fff2b0', 1, 5, 9, 1);
  });
  // things you carry
  T('c22_news', 14, 11, p => { p.block('#e8e0cc', 0, 0, 14, 11); p.R('#22202e', 2, 2, 10, 2); p.R('#8a8494', 2, 6, 10, 1); p.R('#8a5a32', 6, 0, 2, 11); });
  T('c22_supply', 14, 12, p => { p.block('#6a7a4a', 0, 0, 14, 12); p.R('#e8dcc0', 4, 4, 6, 4); p.R('#c8262c', 6, 4, 2, 4); });
  T('c22_shell', 10, 16, p => { p.block('#c9a24a', 1, 6, 8, 10); p.R('#8a8a96', 2, 3, 6, 3); p.R('#8a8a96', 3, 1, 4, 2); p.R('#c8262c', 1, 9, 8, 2); });
  T('c22_cloth', 14, 12, p => { p.block('#f4eedc', 0, 2, 14, 10); for (let y = 4; y < 11; y += 2) p.R('#cbbf9c', 1, y, 12, 1); p.R('#e8802e', 5, 2, 3, 10); });
  // boss bullets
  T('c22_b_shell', 9, 12, p => { p.E('#c9a24a', 4.5, 7, 3.5, 4.5); p.E('#8a8a96', 4.5, 3, 2.5, 2.5); p.R('#fff0b0', 3, 5, 1, 3); });
  T('c22_b_wire', 11, 11, p => { p.E('#6a6a7a', 5.5, 5.5, 3, 3); p.L('#c8c8d8', 0, 0, 10, 10); p.L('#c8c8d8', 0, 10, 10, 0); p.R('#22202e', 5, 5, 1, 1); });
  T('c22_b_gas', 12, 12, p => { p.E('#8aa83a', 6, 6, 5.5, 5.5, 0.85); p.E('#c8e06a', 4.5, 4.5, 3, 3); p.E('#eaff9a', 4, 4, 1.2, 1.2); });
  T('c22_b_shot', 8, 8, p => { p.E('#ff8a2a', 4, 4, 3.5, 3.5); p.E('#ffe08a', 3.5, 3.5, 1.5, 1.5); });

  // The Endless Stalemate: an iron war machine of guns, wire and mud.
  T('c22_stalemate', 68, 66, p => {
    p.E('#1a0c2a', 34, 62, 30, 4, 0.35);
    for (let i = 0; i < 3; i++) p.L(sh('#56685a', 0.6 - i * 0.7), 26, 17 + i * 2, 2, 9 + i * 2, 2);
    p.block('#2f3a34', 0, 6, 6, 10);
    for (let j = 0; j < 40; j++) { const i0 = j < 14 ? 22 - j : j > 30 ? (j - 30) + 6 : 7; p.R(sh('#5e5e48', j < 12 ? 0.7 : j > 30 ? -0.9 : 0), i0, 18 + j, 68 - i0 * 1.6, 1); }
    p.grain('#5e5e48', 12, 26, 46, 24, 0.2, 11);
    p.block('#4a4a3a', 30, 8, 24, 14); p.R('#22202e', 34, 12, 16, 4);
    p.R('#22202e', 12, 30, 30, 8); p.E('#ff5d3a', 19, 34, 3, 2.5); p.E('#ff5d3a', 33, 34, 3, 2.5); p.R('#ffe08a', 18, 33, 2, 1); p.R('#ffe08a', 32, 33, 2, 1);
    for (let x = 15; x < 40; x += 4) p.R('#e8e0d0', x, 43 + (x % 8 ? 0 : 2), 2, 4);
    p.R('#2a2a2e', 6, 50, 56, 11); for (let x = 8; x < 60; x += 7) { p.R('#8a8a90', x, 50, 2, 11); p.E('#4a4a50', x + 4, 55, 2.5, 2.5); }
    for (let i = 0; i < 6; i++) { const x = 8 + i * 9; p.L('#c8c8d8', x, 22 + (i % 2) * 4, x + 8, 28 - (i % 2) * 4); p.R('#f4f4ff', x + 4, 23, 1, 4); }
    p.E('#8aa83a', 56, 7, 8, 5, 0.55); p.E('#c9b8ff', 61, 3, 5, 3, 0.6);
  });
}

// ---------------------------------------------------------------- minigame backdrops

// One dim painted scene per game, the size of the inside of the panel.
const BACKS = {
  sides: ['#2a2450', '#a8605a', 'town'], trench: ['#24202c', '#8a5440', 'trench'], home: ['#241c30', '#a86a3a', 'factory'],
  peace: ['#1c2a50', '#8a84a8', 'palace'], raj: ['#3a1c40', '#c8703a', 'domes'], nile: ['#141c48', '#b87848', 'nile'],
};
function paintBacks(scene) {
  Object.entries(BACKS).forEach(([key, [top, bot, kind]]) => tex(scene, 'c22_bg_' + key, 396, 218, p => {
    const { R, E, A } = p, a = rgb(top), b = rgb(bot);
    for (let y = 0; y < 218; y += 4) { const t = y / 218; R(hexOf(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t), 0, y, 396, 4); }
    E('#ffe0a0', 330, 44, 16, 16, 0.5); E('#ffe0a0', 330, 44, 26, 26, 0.15);
    const far = '#3a2c48', near = '#201828';
    for (let x = 0; x < 396; x += 2) R(far, x, 150 + Math.round(9 * Math.sin(x / 37) + 5 * Math.sin(x / 13)), 2, 68);
    if (kind === 'town' || kind === 'factory') for (let i = 0; i < 11; i++) {
      const x = i * 38 - 6, h = 26 + hash(i, 3) * 34;
      R(near, x, 176 - h, 30, h); for (let j = 0; j < 12; j++) R(near, x + j, 176 - h - j, 30 - j * 2, 1);
      if (kind === 'factory' && i % 3 === 1) { R(near, x + 12, 176 - h - 46, 7, 46); E('#8a8494', x + 22, 176 - h - 50, 12, 6, 0.4); }
      for (let y = 182 - h; y < 168; y += 12) A('#ffd58a', 0.6, x + 7 + (i % 2) * 9, y, 4, 5);
    }
    if (kind === 'palace') { R(near, 60, 132, 276, 44); for (let x = 70; x < 326; x += 18) A('#ffd58a', 0.45, x, 142, 6, 18); for (let j = 0; j < 20; j++) R(near, 160 + j * 1.5, 132 - j, 76 - j * 3, 1); }
    if (kind === 'domes') for (const [x, r] of [[60, 24], [120, 16], [260, 30], [340, 18]]) { p.dome(near, x, 148, r); R(near, x - r, 148, r * 2, 30); A('#ffd58a', 0.5, x - 3, 156, 6, 10); }
    if (kind === 'nile') { R('#24406a', 0, 176, 396, 42); for (let i = 0; i < 70; i++) A('#8ac0e8', 0.45, hash(i, 1) * 390, 180 + hash(i, 2) * 36, 8, 1); for (const x of [50, 300]) { for (let j = 0; j < 42; j++) R('#e8dcc0', x, 134 + j, j * 0.6, 1); R(near, x - 12, 176, 48, 6); } for (const x of [150, 372]) { R(near, x, 128, 4, 48); for (const dx of [-16, 16]) p.L(near, x + 2, 128, x + dx, 138, 3); p.L(near, x + 2, 128, x + 2, 116, 3); } }
    R(near, 0, kind === 'nile' ? 214 : 176, 396, 42);
    if (kind === 'trench') { for (let x = 12; x < 396; x += 34) { R(near, x, 156, 3, 22); p.L('#6a6a7a', x, 160, x + 34, 172); p.L('#6a6a7a', x, 172, x + 34, 160); } for (let x = 0; x < 396; x += 20) E('#4a3c34', x, 188 + (x % 40 ? 0 : 5), 12, 6); }
    A('#08060e', 0.5, 0, 0, 396, 218);
  }, true));
}

// ---------------------------------------------------------------- people

const W_ = '#f1ece0', GOLDC = '#e8b84a', INK = '#22202e';
// a soft wide brimmed or peaked soldier's hat
const brim = (col, band) => (P, E, o, back, k) => { E(col, 11.5, 6, 5.4, 4, false, 9); P(col, 5, 8, 14, 2); P(sh(col, 0.8), 5, 8, 14, 1, true); if (band) P(band, 7, 6, 10, 1, true); k.locks(); };
// a tall flat-topped fez
const fez = (P, E, o, back, k) => { P('#b8312a', 8, 2, 8, 7); P(sh('#b8312a', 1), 8, 2, 2, 7, true); P(INK, 15, 3, 1, 4, true); k.locks(); };

// Gandhi's homespun shawl: over one shoulder, the other arm bare, a plain fold line.
const khadi = (P, E, o, back, { ra, skin, tone }) => {
  P(skin, 17, 17 + ra, 4, 6); P(skin, 17, 16 + ra, 3, 1); P(skin, 14, 16, 3, 1, true); P(skin, 15, 17, 2, 1, true);
  for (let i = 0; i < 7; i++) P(i % 2 ? '#c8c0cc' : '#e8b84a', back ? 9 + i : 14 - i, 16 + i, 1, 1, true);
  [8, 15].forEach(x => P('#c8c0cc', x, 24, 1, 3, true)); P(tone(skin, -1), 9, 28, 2, 1, true);
};
const walkingStick = P => { P('#7a4a26', 21, 9, 1, 20); P('#a87040', 21, 9, 1, 4, true); };

export const CAST = {
  // Sarajevo
  c22_editor: { skin: 'fair', tunic: '#5a4a3a', legs: '#3a3a52', hat: 'cap', hatCol: '#4a4458', moustache: '#5a3a22', collar: '#ffffff', item: 'scroll' },
  c22_admiral: { skin: 'pale', tunic: '#1e2a4a', legs: '#22202e', hat: brim('#f1ece0', '#22202e'), beard: '#8a8a8a', collar: GOLDC, trim: GOLDC, item: 'sword' },
  c22_worker: { skin: 'tan', tunic: '#6a6a72', legs: '#4a3a30', hat: 'cap', hatCol: '#5a4630', moustache: '#2a1c18', sash: '#c8262c', item: 'hammer' },
  c22_clerk: { skin: 'fair', tunic: '#3a3a44', legs: '#22202e', hat: brim('#2a2a34'), collar: '#ffffff', item: 'book' },
  c22_diplomat: { skin: 'pale', robe: '#2a2a3a', hat: 'bald', beard: '#d8d8d8', collar: '#ffffff', sash: '#c8262c', item: 'scroll' },
  c22_student: { skin: 'tan', tunic: '#4a5a44', legs: '#3a3a52', hat: 'cap', hatCol: '#2a2a3a', collar: W_, item: 'book' },
  // Western Front and home
  c22_sergeant: { skin: 'fair', tunic: '#8a7a4a', legs: '#6a5a3a', hat: brim('#6a6a42'), moustache: '#5a3a22', item: 'musket', boots: '#2a1c18' },
  c22_german: { skin: 'pale', tunic: '#5a6a5a', legs: '#4a5048', hat: 'helmet', item: 'musket', boots: '#2a1c18' },
  c22_french: { skin: 'fair', tunic: '#5a7aa8', legs: '#4a5a80', hat: 'helmet', moustache: '#2a1c18', item: 'musket' },
  c22_african: { skin: 'dark', tunic: '#a88a50', legs: '#7a6238', hat: fez, sash: '#c8262c', item: 'musket', boots: '#2a1c18' },
  c22_canadian: { skin: 'tan', tunic: '#7a7248', legs: '#5a5434', hat: brim('#6a6a42', '#c8262c'), item: 'musket' },
  c22_quarter: { skin: 'fair', tunic: '#7a6a48', legs: '#5a4a34', hat: 'cap', hatCol: '#6a6a42', beard: '#5a3a22', item: 'staff' },
  c22_munitions: { skin: 'fair', tunic: '#4a5a80', legs: '#3a4668', hat: 'hood', hatCol: '#e7dfcc', sash: '#8a5a32', item: 'hammer' },
  c22_nurse: { skin: 'pale', robe: '#c9d8e8', top: W_, hat: 'hood', hatCol: '#ffffff', collar: '#c8262c', sash: W_ },
  c22_minister: { skin: 'pale', tunic: '#22202e', legs: '#3a3a52', hat: 'bald', moustache: '#8a8a8a', collar: '#ffffff', item: 'scroll' },
  c22_union: { skin: 'tan', tunic: '#7a4a3a', legs: '#3a3a44', hat: 'cap', hatCol: '#3a3a44', beard: '#3a2a22', item: 'book' },
  c22_suffragist: { skin: 'fair', robe: '#6a3f86', hat: brim('#2a5a4a', W_), collar: W_, sash: W_, item: 'scroll' },
  // Paris
  c22_wilson: { skin: 'pale', tunic: '#2a2a3a', legs: '#4a4a5a', hat: brim('#22202e', '#5a5a6a'), collar: '#ffffff', item: 'scroll', boots: INK },
  c22_clemenceau: { skin: 'fair', tunic: '#3a3438', legs: '#3a3438', hat: 'bald', moustache: '#e8e8e8', collar: '#ffffff', item: 'staff' },
  c22_lloyd: { skin: 'fair', tunic: '#3a4a5a', legs: '#2a2a3a', hat: 'bald', moustache: '#c8c8c8', collar: '#ffffff', item: 'book' },
  c22_envoy: { skin: 'pale', tunic: '#3a3a3a', legs: '#2a2a2a', hat: brim('#3a3a3a'), collar: '#ffffff', item: 'book' },
  c22_feisal: { skin: 'tan', robe: '#4a3a5a', vest: GOLDC, hat: 'turban', hatCol: W_, beard: '#2a1c18', sash: GOLDC },
  c22_ho: { skin: 'tan', tunic: '#3a3a52', legs: '#22202e', hat: 'cap', hatCol: '#3a2a22', collar: '#ffffff', item: 'scroll' },
  c22_china: { skin: 'pale', robe: '#2f6a5a', hat: 'cap', hatCol: INK, moustache: '#2a1c18', item: 'scroll' },
  c22_dubois: { skin: 'brown', tunic: '#3a3438', legs: '#2a2a3a', hat: 'bald', beard: '#4a4a4a', collar: '#ffffff', item: 'book' },
  c22_senghor: { skin: 'dark', tunic: '#5a4a6a', legs: '#2a2a3a', hat: 'cap', hatCol: INK, collar: '#ffffff', item: 'book' },
  c22_herzlfan: { skin: 'fair', tunic: '#2a2a3a', legs: '#22202e', hat: brim(INK), beard: '#2a1c18', beard2: 1, collar: '#ffffff', item: 'scroll' },
  // Bombay
  c22_gandhi: { skin: 'brown', robe: '#f4eedc', hat: 'balding', hair: '#8a8490', moustache: '#8a8490', glasses: '#3a3040', cuff: '#f4eedc', wear: khadi, item: walkingStick, boots: '#a8704a' },
  c22_lawyer: { skin: 'tan', tunic: '#2a2a3a', legs: '#3a3a52', hat: 'cap', hatCol: '#f4eedc', collar: '#ffffff', moustache: '#2a1c18', item: 'book' },
  c22_spinner: { skin: 'brown', robe: '#d6732e', hat: 'longhair', collar: '#f4d03f', sash: '#2f6a5a' },
  c22_peasant: { skin: 'brown', tunic: '#c9b48a', legs: '#e8dcc0', hat: 'pagri', hatCol: '#c8262c', moustache: '#2a1c18', item: 'staff' },
  c22_merchant: { skin: 'tan', robe: '#2f5a7a', vest: GOLDC, hat: 'pagri', hatCol: '#e8802e', beard: '#2a1c18', item: 'tray' },
  c22_tagore: { skin: 'tan', robe: '#7a6a8a', hat: 'longhair', beard: '#e8e8e8', beard2: 1, item: 'book' },
  c22_tilakfan: { skin: 'brown', robe: '#e8802e', hat: 'pagri', hatCol: '#f4eedc', moustache: '#2a1c18', item: 'scroll' },
  // Cairo
  c22_hamida: { skin: 'tan', tunic: '#2a2a5a', legs: '#3a2a4a', hat: 'longhair', sash: '#c8262c', collar: W_ },
  c22_elite: { skin: 'fair', robe: '#22202e', hat: 'hood', hatCol: '#22202e', collar: W_, item: 'scroll' },
  c22_fellah: { skin: 'brown', robe: '#5a6a8a', hat: 'turban', hatCol: W_, beard: '#2a1c18', item: 'staff' },
  c22_baker: { skin: 'tan', robe: '#c9a870', hat: fez, moustache: '#2a1c18', item: 'tray' },
  c22_journalist: { skin: 'tan', tunic: '#3a3a44', legs: '#2a2a3a', hat: fez, moustache: '#2a1c18', collar: '#ffffff', item: 'scroll' },
  c22_zaghlul: { skin: 'tan', tunic: '#22202e', legs: '#22202e', hat: fez, moustache: '#8a8a8a', collar: '#ffffff', sash: GOLDC, item: 'staff' },
  c22_arabofficer: { skin: 'tan', robe: '#7a6a48', hat: 'hood', hatCol: '#f0e8d8', beard: '#2a1c18', sash: '#8a3a2a', item: 'scroll' },
  c22_anzac: { skin: 'tan', tunic: '#8a7a4a', legs: '#6a5a3a', hat: brim('#8a7040', '#3a5a2a'), item: 'musket', boots: '#2a1c18' },
  c22_turk: { skin: 'tan', tunic: '#6a6448', legs: '#4a4434', hat: fez, moustache: '#2a1c18', beard: '#4a4a4a', sash: '#3a2a22', item: 'staff' },
  c22_armenian: { skin: 'fair', robe: '#5a3a3a', hat: 'hood', hatCol: '#7a5a4a', sash: '#3a2a22' },
};
// Walking figures that match the dialogue faces (sex, age, skin, headwear).
Object.assign(CAST, {
  c22_soldierswife: { skin: 'tan', robe: '#b8343a', hat: 'scarf', hatCol: '#c8262c' },
  c22_villagemigrant: { skin: 'brown', robe: '#5a7a6a', hat: 'scarf', hatCol: '#e8802e' },
  c22_villagemother: { skin: 'brown', robe: '#8a4a5a', hat: 'scarf', hatCol: '#d8c8a8', old: true },
  c22_indianclerk: { skin: 'brown', tunic: '#24242e', legs: '#3a3a44', hat: 'cap', hatCol: '#22202e', moustache: '#1a1018', collar: '#f4f1e8', item: 'book' },
  c22_newsboy: { ...CAST.c22_student, kid: true },
  c22_shellfiller: { ...CAST.c22_union, old: true },
  c22_germandelegate: { ...CAST.c22_envoy, old: true },
  c22_breadseller: { ...CAST.c22_baker, old: true },
  c22_clockmaker: { ...CAST.c22_clerk, old: true },
  c22_oldsergeant: { ...CAST.c22_sergeant, old: true },
  c22_indianmerchant: { ...CAST.c22_merchant, old: true },
  c22_schoolmaster: { ...CAST.c22_journalist, old: true },
  c22_wilson: { ...CAST.c22_wilson, old: true },
  c22_dubois: { ...CAST.c22_dubois, old: true },
  c22_turk: { ...CAST.c22_turk, old: true }
});

export function paintArt(scene) {
  paintBuildings(scene);
  paintWar(scene);
  paintSmall(scene);
  paintBacks(scene);
  const fresh = !scene.textures.exists('c22_editor');
  paintPeople(scene, CAST);
  if (fresh) Object.keys(CAST).forEach(k => ['', '_w', '_u', '_uw'].forEach(suf => {
    const src = scene.textures.get(k + suf).getSourceImage();
    if (!src.getContext) return;
    fade(src.getContext('2d'), src.width, src.height, 0.55);
    const t = scene.textures.get(k + suf);
    if (t.refresh) t.refresh(); else t.source[0].update();
  }));
}

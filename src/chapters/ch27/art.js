// Chapter 27 art: Latin America from the 1940s to the 2000s. Plazas and
// murals, banana and coffee country, the Cuban hills, Santiago in 1973 and a
// Rio hillside. Painted in code at boot (no image files), original art.
//
// PALETTE (bold paint, full colour, nothing drained):
//   terracotta #c4572e   marigold #f2b134   jungle green #2f8a5a
//   cobalt #2a4fa8       magenta #d6457a    and the light: sun cream #fff1c8
// Light comes from the top left. Buildings cast a soft shadow to the lower
// right, have lit and shaded faces, a shadow band under the eaves and some
// texture. Ground and walls are painted in world.js.
import { paintPeople } from '../../core/people.js';
import { tex as facadeTex } from '../../core/paintkit.js';
import { BUILDINGS } from './facades.js';

export const PAL = { terra: '#c4572e', gold: '#f2b134', green: '#2f8a5a', cobalt: '#2a4fa8', magenta: '#d6457a', sun: '#fff1c8' };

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
  c.fillStyle = '#2a1420';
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

export { tex, sh, hash };

const T_ = '#c4572e', GO = '#f2b134', GR = '#2f8a5a', CO = '#2a4fa8', MA = '#d6457a', SUN = '#fff1c8', INK = '#2a1420', W_ = '#f4ecd8';

// ---------------------------------------------------------------- buildings

// A flat-roofed town house in strong paint, with a parapet, iron balcony and pots.
function casa(T, key, wall, trim, door) {
  T(key, 64, 62, p => {
    p.cast(6, 58, 52, 4);
    p.wall(wall, 6, 18, 52, 40);
    p.block(sh(wall, 0.4), 4, 12, 56, 7); for (let x = 6; x < 58; x += 8) p.R(sh(wall, -0.6), x, 14, 4, 2);
    p.A('#2a1030', 0.3, 6, 19, 52, 3);
    for (const x of [12, 44]) { p.window(x, 26, 8, 11); p.R(trim, x - 3, 25, 2, 13); p.R(trim, x + 9, 25, 2, 13); }
    p.R('#2a2430', 9, 38, 46, 1); for (let x = 10; x < 54; x += 3) p.R('#2a2430', x, 39, 1, 4); p.R('#2a2430', 9, 43, 46, 1);
    p.door(27, 40, 10, 18, door); p.R(trim, 25, 38, 14, 2);
    p.R('#8a4a2a', 8, 52, 6, 5); p.E(GR, 11, 51, 5, 3); p.R(MA, 9, 49, 2, 2); p.R(GO, 12, 48, 2, 2);
    p.R('#8a4a2a', 50, 52, 6, 5); p.E(GR, 53, 51, 5, 3); p.R(MA, 54, 49, 2, 2);
    for (let i = 0; i < 9; i++) p.R(i % 2 ? MA : '#ff8ab0', 2 + hash(i, 4) * 10, 14 + hash(i, 5) * 22, 2, 2);   // bougainvillea
  });
}

function paintBuildings(scene) {
  const T = (k, w, h, f, n) => tex(scene, k, w, h, f, n);
  casa(T, 'c27_casa', CO, GO, '#7a3a22');
  casa(T, 'c27_casa2', MA, SUN, '#3a5a2a');
  casa(T, 'c27_casa3', GO, CO, '#5a2a3a');
  casa(T, 'c27_casa4', '#4aa88a', T_, '#6a3a22');

  // The great government palace on the Mexico City square: dark red stone, pale trim.
  T('c27_palace', 192, 100, p => {
    p.cast(10, 96, 172, 4);
    p.wall('#9a3a2a', 10, 30, 172, 66);
    p.R('#e8d4a8', 10, 30, 172, 4); p.R('#e8d4a8', 10, 60, 172, 3); p.A('#2a1030', 0.25, 10, 63, 172, 2);
    for (let x = 18; x < 176; x += 16) {
      if (x > 82 && x < 110) continue;
      p.R('#e8d4a8', x - 2, 38, 12, 16); p.window(x, 40, 8, 12, x % 32 === 2);
      p.R('#2a2430', x - 2, 52, 12, 1); for (let i = x - 1; i < x + 9; i += 2) p.R('#2a2430', i, 53, 1, 3);
      p.E('#e8d4a8', x + 4, 74, 6, 6); p.R('#e8d4a8', x - 2, 74, 12, 16); p.E('#3a2420', x + 4, 75, 4, 4); p.R('#3a2420', x, 75, 8, 15);
    }
    p.wall('#a8442e', 82, 14, 28, 82); p.R('#e8d4a8', 82, 14, 28, 3);
    p.E('#e8d4a8', 96, 22, 7, 7); p.E(W_, 96, 22, 5, 5); p.R(INK, 96, 19, 1, 4); p.R(INK, 96, 22, 3, 1);
    p.window(91, 36, 10, 16, true); p.R(GO, 88, 52, 16, 2);
    p.door(88, 70, 16, 26, '#5a2a1a');
    for (let x = 12; x < 180; x += 6) p.block('#e8d4a8', x, 26, 4, 5);
    p.R('#5a3622', 95, 0, 2, 14); p.R(GR, 97, 1, 5, 8); p.R(W_, 102, 1, 5, 8); p.R('#c8202e', 107, 1, 5, 8); p.E(GO, 104, 5, 1.5, 1.5);
    p.steps('#c8b8a0', 84, 96, 24);
  });

  // A long plaster wall waiting for a mural, and the same wall painted.
  const muralWall = (p, painted) => {
    p.cast(6, 66, 132, 4);
    p.block('#d8c8a8', 6, 6, 132, 60); p.grain('#d8c8a8', 7, 7, 130, 58, 0.08, 5);
    p.R('#a88a68', 4, 2, 136, 5); p.R(sh('#a88a68', 1), 4, 2, 136, 1); p.A('#2a1030', 0.3, 6, 7, 132, 3);
    p.R('#8a6a50', 6, 62, 132, 4);
    if (!painted) {
      for (const [x0, y0, x1, y1] of [[20, 50, 40, 20], [40, 20, 60, 52], [70, 30, 110, 30], [90, 14, 90, 56], [112, 48, 128, 18]]) p.L('#9a8a78', x0, y0, x1, y1);
      p.E('#9a8a78', 104, 22, 8, 8, 0.4); return;
    }
    // sky and sun, the land, the people at work and the open book
    for (let y = 8; y < 34; y++) p.R(y < 20 ? '#3a6ac8' : '#5a8ad8', 7, y, 130, 1);
    for (let i = 0; i < 12; i++) p.L(GO, 104, 22, 104 + Math.cos(i / 1.9) * 22, 22 + Math.sin(i / 1.9) * 14);
    p.E(GO, 104, 22, 9, 9); p.E(SUN, 102, 20, 4, 4);
    for (let x = 7; x < 137; x++) { const h = 34 + Math.round(5 * Math.sin(x / 9)); p.R(GR, x, h, 1, 62 - h); p.R(sh(GR, 0.6), x, h, 1, 1); }
    for (let x = 12; x < 136; x += 7) { p.R('#1f6a40', x, 44, 1, 12); p.R(GO, x - 1, 44, 3, 3); }
    const fig = (x, col, arm) => { p.E('#8a4a2a', x, 37, 4, 4); p.R(INK, x - 4, 33, 8, 2); p.R(col, x - 5, 41, 10, 16); p.L(col, x + 4, 43, x + 10, arm, 2); };
    fig(26, T_, 30); fig(44, CO, 34); fig(62, MA, 28); fig(122, GO, 32);
    p.L('#e8d4a8', 66, 28, 70, 18, 2);
    p.block(W_, 76, 46, 22, 12); p.R(INK, 87, 46, 1, 12); for (let y = 49; y < 57; y += 2) { p.R('#8a8494', 78, y, 7, 1); p.R('#8a8494', 89, y, 7, 1); }
    p.R(T_, 7, 58, 130, 4); for (let x = 9; x < 136; x += 8) p.R(GO, x, 59, 4, 2);
  };
  T('c27_mural_blank', 144, 72, p => muralWall(p, false));
  T('c27_mural', 144, 72, p => muralWall(p, true));

  T('c27_scaffold', 56, 62, p => {
    p.E('#2a1030', 30, 59, 24, 3, 0.25);
    for (const x of [6, 26, 46]) { p.R('#7a5232', x, 4, 3, 56); p.R('#a8784a', x, 4, 1, 56); }
    for (const y of [18, 38]) { p.block('#9a6a3a', 2, y, 52, 4); }
    p.L('#7a5232', 8, 20, 26, 38); p.L('#7a5232', 28, 20, 46, 38);
    for (const [x, c] of [[12, CO], [36, MA]]) { p.block('#c8c8d0', x, 30, 7, 8); p.R(c, x + 1, 30, 5, 3); }
    p.block('#c8c8d0', 22, 50, 8, 9); p.R(GO, 23, 50, 6, 3);
  });

  // A market stall with a striped awning and heaps of fruit.
  const stall = (key, a, b, goods) => T(key, 56, 48, p => {
    p.E('#2a1030', 32, 45, 24, 3, 0.25); p.block('#5a3a22', 6, 14, 3, 31); p.block('#5a3a22', 47, 14, 3, 31);
    p.block('#8a5a32', 4, 28, 48, 14);
    for (let i = 0; i < 8; i++) { const x = 8 + i * 5.2, c = goods[i % goods.length]; p.E(c, x, 26, 3, 2.6); p.R(sh(c, 0.9), x - 1, 25, 1, 1); }
    for (let x = 2; x < 54; x += 6) { const col = (x / 6 | 0) % 2 ? a : b; p.R(col, x, 6, 6, 11); p.R(sh(col, 0.8), x, 6, 6, 2); p.R(sh(col, -0.8), x, 14, 6, 3); p.E(col, x + 3, 17, 3, 2); }
  });
  stall('c27_stall', MA, SUN, ['#f2b134', '#e8602a', '#5aa83a', '#c8262c']);
  stall('c27_stall2', CO, GO, ['#f8e070', '#8ac84a', '#e8802e']);
  stall('c27_coffeestall', GR, SUN, ['#6a3a22', '#8a4a2a', '#c8262c']);

  T('c27_fountain', 56, 40, p => {
    p.E('#2a1030', 31, 36, 26, 4, 0.25);
    p.E('#8a7a68', 28, 28, 26, 9); p.E('#c8b898', 28, 26, 26, 9); p.E('#3a7ab8', 28, 26, 22, 7); p.E('#8ac0e8', 24, 24, 9, 3, 0.7);
    for (let x = 6; x < 52; x += 6) p.R(x % 12 ? CO : SUN, x, 31 + (Math.abs(x - 28) < 14 ? 2 : 0), 4, 3);
    p.block('#c8b898', 25, 8, 6, 18); p.E('#c8b898', 28, 9, 6, 3);
  });

  T('c27_church', 104, 104, p => {
    p.cast(8, 100, 88, 4);
    p.wall('#f4ecd8', 18, 40, 68, 60);
    for (const x of [8, 78]) { p.wall('#ece0c4', x, 18, 18, 82); p.dome(GO, x + 9, 18, 8); p.window(x + 5, 30, 8, 12); p.R('#2a2430', x + 6, 52, 6, 8); }
    p.R('#c8b898', 18, 40, 68, 4);
    for (let j = 0; j < 14; j++) p.R(sh('#f4ecd8', 0.4 - j / 14), 52 - j * 2.4, 26 + j, j * 4.8, 1);
    p.E(GO, 52, 54, 7, 7); p.E(CO, 52, 54, 5, 5); p.R(SUN, 51, 50, 2, 8); p.R(SUN, 48, 53, 8, 2);
    p.E('#5a2a1a', 52, 76, 9, 9); p.door(43, 76, 18, 24, '#5a2a1a');
    p.R(INK, 51, 12, 2, 10); p.R(INK, 48, 15, 8, 2);
    p.steps('#c8b8a0', 40, 100, 24);
  });

  // The fruit company's warehouse: tin roof, loading door, crates of green bananas.
  T('c27_warehouse', 160, 84, p => {
    p.cast(10, 80, 140, 4);
    p.wall('#d8d0b8', 10, 30, 140, 50);
    for (let x = 12; x < 148; x += 4) p.R(sh('#d8d0b8', x % 8 ? -0.2 : 0.3), x, 30, 2, 50);
    p.roof('#8a9098', 4, 10, 152, 22, 0.9); for (let x = 6; x < 154; x += 5) p.R(sh('#8a9098', 0.8), x, 12, 1, 18);
    p.block(CO, 40, 34, 80, 8); for (let x = 46; x < 116; x += 7) p.R(SUN, x, 37, 4, 2);
    p.R('#2a2430', 62, 50, 36, 30); for (let y = 52; y < 80; y += 3) p.R('#4a4858', 62, y, 36, 1);
    for (const x of [20, 126]) p.window(x, 48, 12, 12);
    for (const [x, y] of [[14, 66], [30, 66], [22, 54], [110, 66], [126, 66]]) { p.block('#9a6a3a', x, y, 14, 12); p.E('#7ac04a', x + 4, y - 1, 4, 2); p.E('#5aa83a', x + 9, y - 1, 4, 2); }
  });

  // A coffee planter's house with a deep veranda.
  T('c27_finca', 128, 80, p => {
    p.cast(8, 76, 112, 4);
    p.wall('#f4e4c0', 12, 30, 104, 46);
    p.roof(T_, 4, 14, 120, 18, 0.85);
    p.R('#5a3622', 8, 32, 112, 3); for (let x = 10; x < 120; x += 14) p.column('#6a4428', x, 35, 32, 3);
    p.A('#2a1030', 0.25, 12, 35, 104, 32);
    for (const x of [24, 50, 84, 104]) p.window(x, 44, 9, 12, x === 50);
    p.door(68, 46, 12, 22, '#5a2a1a'); p.R('#8a6a48', 8, 67, 112, 4);
    for (let x = 12; x < 116; x += 5) { p.R('#5a3622', x, 64, 1, 4); }
  });

  // A peasant's adobe house with a thatched roof.
  T('c27_hut', 56, 50, p => {
    p.cast(6, 46, 44, 4);
    p.wall('#c89a6a', 7, 20, 42, 26); p.door(22, 28, 11, 18, '#5a3a22'); p.R('#3a2418', 11, 27, 6, 6); p.R('#3a2418', 39, 27, 6, 6);
    for (let j = 0; j < 14; j++) p.R(sh('#d8b060', 0.7 - j / 10), 4 - j * 0.3, 6 + j, 48 + j * 0.6, 1);
    p.grain('#d8b060', 2, 8, 52, 11, 0.4, 7);
    p.R(T_, 11, 40, 6, 6); p.R(GR, 39, 40, 6, 6);
  });

  // A rural school in fresh paint.
  T('c27_school', 88, 70, p => {
    p.cast(8, 66, 72, 4);
    p.wall('#8ac8e0', 8, 26, 72, 40);
    p.roof('#c8a060', 2, 10, 84, 18, 0.9);
    p.block('#2a4a3a', 18, 34, 26, 16); p.R(W_, 21, 38, 10, 1); p.R(W_, 21, 42, 16, 1); p.R(W_, 21, 46, 7, 1);
    p.window(54, 36, 10, 12); p.door(66, 44, 10, 22, CO);
    p.R(GO, 8, 58, 72, 3); p.R('#5a3622', 41, 2, 2, 10); p.R(T_, 43, 2, 8, 3); p.R(W_, 43, 5, 8, 2); p.R(CO, 43, 7, 8, 3);
  });

  // The presidential palace in Santiago: grey-white stone, columns, a long front.
  T('c27_moneda', 192, 96, p => {
    p.cast(10, 92, 172, 4);
    p.wall('#e0dcd0', 10, 30, 172, 62);
    for (let y = 40; y < 90; y += 8) p.A('#8a8478', 0.3, 11, y, 170, 1);
    for (let x = 18; x < 178; x += 18) { if (x > 80 && x < 110) continue; p.window(x, 38, 9, 16); p.window(x, 66, 9, 14); }
    p.wall('#ece8dc', 78, 22, 36, 70); for (const x of [80, 92, 104]) p.column(W_, x, 34, 52, 5);
    p.door(90, 64, 12, 28, '#3a3a44');
    p.R('#c8c0b0', 8, 26, 176, 5); p.block('#c8c0b0', 76, 16, 40, 7);
    p.R('#5a3622', 95, 0, 2, 17); p.R(CO, 97, 1, 5, 4); p.R(W_, 97, 5, 10, 4); p.R('#c8262c', 97, 9, 10, 4); p.R(W_, 98, 2, 2, 1);
    p.steps('#c8c0b0', 86, 92, 20);
  });

  // A tall block of flats, Santiago, early 1970s.
  T('c27_block', 80, 104, p => {
    p.cast(8, 100, 64, 4);
    p.wall('#b8b0a0', 8, 8, 64, 92);
    for (let y = 14; y < 90; y += 14) { for (let x = 13; x < 68; x += 13) p.window(x, y, 7, 8, hash(x, y, 2) < 0.3); p.R('#8a8478', 9, y + 11, 62, 2); }
    p.door(34, 86, 12, 14, '#4a4458'); p.R('#8a8478', 6, 4, 68, 5);
  });

  T('c27_bank', 96, 80, p => {
    p.cast(8, 76, 80, 4);
    p.wall('#d8ccb0', 8, 26, 80, 50);
    p.block('#c8bc9e', 4, 18, 88, 9); for (let x = 10; x < 88; x += 15) p.column(W_, x, 30, 40, 5);
    p.door(40, 50, 16, 26, '#3a3a44'); p.R(GO, 36, 44, 24, 4);
    p.steps('#c8c0b0', 36, 76, 24);
  });

  // A hillside of stacked houses: bare brick, bright paint, water tanks, washing.
  const morro = (key, cols, seed) => T(key, 72, 72, p => {
    p.cast(6, 68, 60, 4);
    let y = 70;
    for (let row = 0; row < 3; row++) {
      const n = 3 - (row === 2 ? 1 : 0);
      for (let i = 0; i < n; i++) {
        const w = 18 + (hash(i, row, seed) * 6 | 0), x = 6 + i * 21 + (row % 2) * 8, h = 16 + (hash(row, i, seed) * 6 | 0), top = y - h;
        const c = hash(i * 3 + row, seed, 1) < 0.35 ? '#b8644a' : cols[(i + row + seed) % cols.length];
        if (c === '#b8644a') { p.bricks(c, x, top, w, h); } else p.wall(c, x, top, w, h);
        p.R(sh(c, -1.2), x - 1, top - 2, w + 2, 2);
        p.window(x + 3, top + 4, 5, 6); if (w > 20) p.door(x + w - 8, top + h - 10, 6, 10, '#5a3a22');
        if (hash(i, row, seed + 5) < 0.4) { p.block('#4a7ab8', x + w - 8, top - 8, 7, 6); }
      }
      y -= 18;
    }
    p.L('#2a2430', 10, 30, 60, 26); for (let x = 16; x < 58; x += 9) p.R([MA, GO, W_, CO][x % 4], x, 29 - (x - 10) / 12, 5, 6);
  });
  morro('c27_morro', [MA, GO, '#4aa88a', CO, '#e8e0d0'], 1);
  morro('c27_morro2', ['#e8e0d0', T_, GO, '#8ac8e0'], 2);
  morro('c27_morro3', [CO, '#4aa88a', MA, SUN], 3);
}

// ---------------------------------------------------------------- country and city things

function paintThings(scene) {
  const T = (k, w, h, f, n) => tex(scene, k, w, h, f, n);

  T('c27_banana', 32, 44, p => {
    p.E('#2a1030', 18, 41, 9, 2.5, 0.25);
    p.R('#6a8a3a', 14, 18, 4, 24); p.R('#9ab05a', 14, 18, 1, 24);
    for (const [dx, dy, s] of [[-14, -4, 1], [12, -6, 1], [-10, -14, 1], [10, -16, 1], [0, -18, 0]]) {
      const x = 16 + dx, y = 18 + dy;
      for (let i = 0; i < 12; i++) p.R(sh(GR, 0.6 - i / 10), 16 + (x - 16) * i / 11 - 2, 18 + (y - 18) * i / 11 - (s ? Math.sin(i / 3.5) * 3 : 0), 5, 2);
    }
    p.E('#8ac84a', 19, 24, 3, 4); p.E('#6ab03a', 21, 26, 2.5, 3); p.R('#5a2a3a', 19, 29, 2, 3);
  });
  T('c27_coffee', 24, 22, p => {
    p.E('#2a1030', 13, 20, 10, 2, 0.25);
    p.E('#1f6a40', 12, 12, 10, 8); p.E(GR, 10, 10, 7, 5); p.E('#5aa86a', 8, 8, 3, 2);
    for (let i = 0; i < 9; i++) p.R(i % 3 ? '#c8262c' : '#e8602a', 4 + hash(i, 7) * 15, 6 + hash(i, 8) * 11, 2, 2);
  });
  T('c27_cane', 26, 44, p => {
    p.E('#2a1030', 14, 41, 10, 2.5, 0.25);
    for (let i = 0; i < 6; i++) { const x = 4 + i * 3.5; p.R(sh('#8ab048', i % 2 ? -0.4 : 0.4), x, 6 + (i % 3) * 3, 2, 36 - (i % 3) * 3); for (let y = 10; y < 40; y += 6) p.R('#5a7a2a', x, y, 2, 1); }
    for (let i = 0; i < 6; i++) p.L('#5aa83a', 6 + i * 3.5, 6 + (i % 3) * 3, 1 + i * 5, 1 + (i % 2) * 5);
  });
  T('c27_palm', 48, 72, p => {
    p.E('#2a1030', 26, 69, 12, 3, 0.25);
    for (let y = 18; y < 70; y++) { const x = 22 + Math.sin(y / 14) * 3; p.R(y % 4 ? '#8a6a48' : '#6a4a30', x, y, 5, 1); p.R('#b08a60', x, y, 1, 1); }
    const top = [24, 18];
    for (const [dx, dy] of [[-22, 8], [-18, -6], [-6, -16], [8, -16], [20, -6], [22, 10], [0, 12]]) {
      for (let i = 0; i < 14; i++) { const k = i / 13; p.R(sh(GR, 0.7 - k), top[0] + dx * k, top[1] + dy * k + k * k * 8, 3, 2); }
    }
    p.E('#8a5a2a', 24, 20, 3, 3); p.E('#6a3a1a', 27, 21, 2.5, 2.5);
  });
  T('c27_jacaranda', 60, 68, p => {
    p.E('#2a1030', 32, 65, 22, 4, 0.3);
    p.R('#5a3a2a', 27, 34, 6, 32); p.R('#7a5a3a', 27, 34, 2, 32); p.L('#5a3a2a', 29, 40, 14, 26, 2); p.L('#5a3a2a', 31, 42, 46, 28, 2);
    for (const [x, y, r] of [[30, 22, 18], [14, 26, 12], [46, 26, 12], [30, 10, 12]]) { p.E('#6a4ab0', x, y, r, r * 0.8); p.E('#9a7ae0', x - 3, y - 3, r * 0.6, r * 0.5); }
    for (let i = 0; i < 30; i++) p.R(i % 2 ? '#c8b0ff' : '#5a3a9a', 4 + hash(i, 1) * 52, 4 + hash(i, 2) * 34, 2, 2);
  });
  T('c27_agave', 26, 22, p => {
    p.E('#2a1030', 14, 20, 11, 2, 0.25);
    for (const [dx, dy] of [[-11, -4], [-7, -12], [0, -16], [7, -12], [11, -4], [-4, -8], [4, -8]]) p.L('#4a9a8a', 13, 19, 13 + dx, 19 + dy, 2);
    p.R('#8ad0c0', 12, 4, 1, 4);
  });
  T('c27_lamp', 16, 48, p => {
    p.E('#2a1030', 10, 45, 6, 2, 0.3); p.R('#2a2430', 7, 10, 2, 35); p.R('#5a5a6a', 7, 10, 1, 35); p.R('#2a2430', 5, 42, 6, 4);
    p.E('#ffe6a0', 8, 8, 7, 7, 0.22); p.block('#2a2430', 4, 3, 8, 10); p.R('#fff1c8', 5, 5, 6, 6); p.R('#2a2430', 3, 2, 10, 2);
  });
  T('c27_bench', 40, 24, p => {
    p.E('#2a1030', 22, 21, 17, 2.5, 0.25); p.block('#3a5a8a', 3, 8, 34, 4); p.block(CO, 3, 13, 34, 4); p.R('#2a2430', 5, 17, 2, 6); p.R('#2a2430', 33, 17, 2, 6);
  });
  T('c27_tent', 48, 32, p => {
    p.E('#2a1030', 26, 29, 22, 3, 0.25);
    for (let j = 0; j < 22; j++) { p.R(sh('#7a8a4a', 0.4 - j / 30), 24 - j, 6 + j, j, 1); p.R(sh('#7a8a4a', -0.6 - j / 40), 24, 6 + j, j, 1); }
    p.R('#2a2a20', 22, 16, 4, 12); p.R('#5a3a22', 23, 3, 2, 4);
  });
  T('c27_fire', 24, 16, p => {
    for (let i = 0; i < 6; i++) p.L('#5a3a22', 4 + i * 3, 13, 20 - i * 3, 9, 2);
    p.E('#e8602a', 12, 8, 5, 5); p.E(GO, 12, 9, 3, 3); p.E(SUN, 12, 10, 1.5, 1.5);
  }, true);
  T('c27_truck', 72, 44, p => {
    p.E('#2a1030', 38, 41, 32, 3, 0.3);
    p.block('#4a6a3a', 4, 12, 44, 22); for (let x = 8; x < 46; x += 6) p.R(sh('#4a6a3a', -0.8), x, 14, 1, 18);
    p.block('#5a7a42', 48, 16, 20, 18); p.R('#8ac0d8', 52, 19, 10, 7); p.block('#3a3a3a', 46, 32, 24, 4);
    p.block('#3a3a3a', 2, 32, 46, 4);
    for (const x of [16, 58]) { p.E('#1a1a20', x, 37, 6, 6); p.E('#8a8a96', x, 37, 2.5, 2.5); }
  });
  // The lithograph press: a heavy roller, a bed and a stack of posters.
  T('c27_press', 52, 44, p => {
    p.E('#2a1030', 28, 41, 23, 3, 0.25);
    p.block('#4a4450', 6, 20, 40, 8); p.block('#3a3440', 8, 28, 4, 13); p.block('#3a3440', 40, 28, 4, 13);
    p.E('#2a2430', 26, 14, 18, 5); p.E('#6a6478', 24, 13, 15, 3); p.R(GO, 6, 12, 3, 4); p.R(GO, 43, 12, 3, 4);
    p.L('#6a6478', 44, 14, 50, 4, 2); p.E('#c8262c', 50, 4, 2.5, 2.5);
    p.block(W_, 14, 17, 20, 4); p.R(MA, 16, 17, 6, 2); p.R(GO, 24, 18, 6, 2);
  });
  // a blank stretch of wall for posters
  T('c27_posterwall', 40, 34, p => {
    p.E('#2a1030', 22, 32, 18, 2, 0.25);
    p.wall('#c8b8a0', 2, 6, 36, 26); p.grain('#c8b8a0', 3, 7, 34, 24, 0.12, 3);
    p.A('#ffffff', 0.25, 6, 10, 12, 16); p.A('#2a1030', 0.12, 22, 12, 12, 14);
  });
  T('c27_poster_up', 16, 20, p => {
    p.block(GO, 0, 0, 16, 20); p.E(T_, 8, 7, 5, 5); p.R(INK, 7, 4, 2, 6); p.R(INK, 5, 6, 6, 2);
    p.R(CO, 2, 14, 12, 2); p.R(MA, 2, 17, 12, 2);
  });
  T('c27_radio', 36, 46, p => {   // a news kiosk with a radio on the counter
    p.E('#2a1030', 20, 43, 15, 2.5, 0.25);
    p.block('#2f6a4a', 4, 14, 28, 28); p.R('#1f4a3a', 7, 18, 22, 12);
    for (let y = 19; y < 29; y += 3) p.R(W_, 8, y, 20, 2);
    p.roof(T_, 1, 4, 34, 11, 0.85);
    p.block('#6a4428', 12, 30, 12, 8); p.E(GO, 16, 34, 2.5, 2.5); p.R(INK, 20, 32, 3, 4); p.L('#8a8a96', 22, 30, 28, 22);
  });
  T('c27_barrier', 40, 22, p => {
    p.E('#2a1030', 22, 20, 18, 2, 0.25);
    for (const x of [4, 32]) p.block('#3a3a44', x, 6, 4, 14);
    for (let x = 2; x < 38; x += 6) p.R(x % 12 < 6 ? '#e8e0d0' : '#c8262c', x, 8, 6, 4);
  });
  T('c27_tank', 34, 50, p => {
    p.E('#2a1030', 19, 47, 14, 2.5, 0.28);
    for (const x of [6, 26]) p.block('#6a5a48', x, 26, 3, 22);
    p.L('#6a5a48', 8, 30, 26, 44); p.L('#6a5a48', 26, 30, 8, 44);
    p.block('#3a6ab8', 3, 6, 28, 20); p.E('#5a8ad8', 17, 6, 14, 3); p.R(sh('#3a6ab8', 1), 4, 8, 3, 16);
    p.R('#8a8a96', 15, 26, 3, 6);
  });
  T('c27_pump', 32, 32, p => {
    p.E('#2a1030', 17, 29, 13, 2.5, 0.25);
    p.block('#8a3a2a', 6, 14, 18, 14); p.E('#5a5a6a', 15, 12, 8, 4); p.R('#2a2430', 10, 18, 10, 6);
    p.L('#5a5a6a', 22, 12, 30, 4, 2); p.E('#3a3a44', 30, 4, 2, 2);
    p.R('#7a7a86', 24, 22, 8, 3);
  });
  T('c27_joint', 16, 14, p => {   // a broken joint in the pipe, dripping
    p.block('#7a7a86', 0, 5, 6, 5); p.block('#7a7a86', 10, 5, 6, 5); p.A('#5a8ad8', 0.8, 6, 6, 4, 2); p.A('#8ac0e8', 0.7, 7, 9, 2, 4);
  });
  T('c27_joint_ok', 16, 14, p => { p.block('#7a7a86', 0, 5, 16, 5); p.block(GO, 6, 4, 4, 7); });
  T('c27_tap', 18, 30, p => {
    p.E('#2a1030', 10, 28, 7, 2, 0.25); p.block('#7a7a86', 7, 6, 4, 22); p.block('#7a7a86', 7, 6, 10, 4); p.R(CO, 14, 3, 4, 3);
    p.block('#c8c8d0', 2, 22, 12, 6);
  });
  T('c27_drums', 34, 24, p => {
    p.E('#2a1030', 18, 22, 15, 2, 0.25);
    for (const [x, c, r] of [[9, T_, 7], [24, CO, 8]]) { p.R(c, x - r, 8, r * 2, 12); p.E(c, x, 20, r, 2.5); p.E(W_, x, 8, r, 3); for (let i = -r; i < r; i += 3) p.L(GO, x + i, 9, x + i + 2, 19); }
  });
  T('c27_crates', 44, 34, p => {
    p.E('#2a1030', 25, 31, 19, 3, 0.25);
    for (const [x, y] of [[3, 16], [22, 16], [12, 2]]) { p.block('#9a6a3a', x, y, 18, 14); p.R(sh('#9a6a3a', -1), x + 1, y + 6, 16, 1); p.E('#7ac04a', x + 6, y - 1, 4, 2); p.E('#5aa83a', x + 12, y - 1, 4, 2); }
  });

  // flat ground decals
  T('c27_tiles', 34, 18, p => {
    for (let j = 0; j < 3; j++) for (let i = 0; i < 5; i++) {
      if (hash(i, j, 9) < 0.25) continue;
      const x = 2 + i * 6, y = 2 + j * 5;
      p.R(W_, x, y, 5, 4); p.R(CO, x + 1, y + 1, 3, 2); p.R(GO, x + 2, y + 1, 1, 1);
    }
  }, true);
  T('c27_petals', 30, 16, p => { for (let i = 0; i < 16; i++) p.R(i % 3 ? MA : '#ff9ac0', 2 + hash(i, 1) * 26, 2 + hash(i, 2) * 12, 2, 1); }, true);
  T('c27_marigolds', 26, 14, p => { for (let i = 0; i < 9; i++) { const x = 3 + hash(i, 4) * 20, y = 4 + hash(i, 5) * 7; p.R('#2f6a3a', x, y + 2, 1, 3); p.E(i % 2 ? GO : '#e8802e', x, y + 1, 2, 2); } }, true);
  T('c27_leaflets', 30, 18, p => { for (const [x, y] of [[3, 3], [14, 9], [21, 2], [6, 11]]) { p.A('#2a1030', 0.25, x + 1, y + 1, 7, 5); p.R(W_, x, y, 7, 5); p.R('#8a8494', x + 1, y + 1, 5, 1); p.R('#c8262c', x + 1, y + 3, 3, 1); } }, true);
  T('c27_puddle', 30, 14, p => { p.E('#3a3a4a', 15, 7, 14, 6.5, 0.5); p.E('#5a7aa8', 15, 7, 12, 5, 0.7); p.E('#c8d8f0', 11, 5, 5, 1.5, 0.7); }, true);
  T('c27_splat', 22, 14, p => { p.E(MA, 7, 7, 5, 4, 0.8); p.E(CO, 15, 8, 4, 3, 0.8); p.E(GO, 11, 4, 3, 2, 0.8); }, true);
  T('c27_grass', 24, 14, p => { for (let i = 0; i < 16; i++) { const x = 2 + hash(i, 1) * 20, y = 5 + hash(i, 2) * 7; p.R('#2f7a3a', x, y, 1, 3); p.R('#8ad06a', x, y - 1, 1, 1); } }, true);
  T('c27_rows', 48, 16, p => { for (let j = 0; j < 3; j++) { p.R('#5a3a22', 0, 3 + j * 5, 48, 2); for (let x = 2; x < 46; x += 4) p.R('#5aa83a', x, 1 + j * 5, 2, 2); } }, true);
}

// ---------------------------------------------------------------- small things and boss

function paintSmall(scene) {
  const T = (k, w, h, f, n) => tex(scene, k, w, h, f, n);
  T('c27_goal', 13, 11, ({ R }) => {
    R('#ffd75e', 0, 4, 7, 3);
    for (let c = 6; c <= 12; c++) { const h = 12 - c; R('#ffd75e', c, 5 - h, 1, 2 * h + 1); }
    R('#fff2b0', 1, 5, 9, 1);
  });
  T('c27_glow', 64, 64, ({ E }) => { for (let r = 30; r > 2; r -= 4) E('#ffd0f0', 32, 32, r, r, 0.09); E('#fffbe8', 32, 32, 2.5, 2.5); }, true);
  T('c27_puff', 20, 14, ({ E }) => { E('#9a9098', 10, 8, 9, 5.5, 0.8); E('#c4bcc0', 7, 6, 5, 4, 0.8); E('#e8e0dc', 6, 5, 2.5, 2, 0.7); }, true);
  T('c27_ring', 28, 12, ({ E }) => { E('#ffe08a', 14, 6, 13, 5, 0.35); E('#000000', 14, 6, 10, 3.4, 0); }, true);
  // things you carry
  T('c27_paint', 10, 12, p => { p.block('#c8c8d0', 1, 3, 8, 9); p.R(MA, 2, 3, 6, 3); p.R(CO, 2, 7, 6, 1); p.L('#5a5a6a', 1, 3, 5, 0); p.L('#5a5a6a', 5, 0, 9, 3); });
  T('c27_stake', 8, 16, p => { p.block('#a8784a', 2, 2, 4, 14); p.R(T_, 1, 0, 6, 3); });
  T('c27_poster', 12, 14, p => { p.block(GO, 0, 0, 12, 14); p.E(T_, 6, 5, 3.5, 3.5); p.R(CO, 2, 10, 8, 2); });
  T('c27_books', 14, 12, p => { p.block(CO, 0, 7, 14, 5); p.block(T_, 1, 3, 12, 4); p.block(GR, 2, 0, 10, 3); p.R(W_, 1, 4, 1, 2); });
  // boss bullets
  T('c27_b_medal', 10, 12, p => { p.R('#c8262c', 3, 0, 4, 4); p.E(GO, 5, 7, 4, 4); p.E(SUN, 4, 6, 1.5, 1.5); });
  T('c27_b_static', 12, 12, p => { p.L('#8ac0ff', 0, 6, 4, 2); p.L('#8ac0ff', 4, 2, 7, 10); p.L('#e8f4ff', 7, 10, 11, 5); p.E('#5a8ad8', 6, 6, 2, 2, 0.6); });
  T('c27_b_shot', 8, 8, p => { p.E('#ff8a2a', 4, 4, 3.5, 3.5); p.E('#ffe08a', 3.5, 3.5, 1.5, 1.5); });
  T('c27_b_leaflet', 12, 10, p => { p.block(W_, 0, 0, 12, 10); p.R('#c8262c', 2, 2, 8, 2); p.R('#8a8494', 2, 6, 6, 1); });

  // The Iron General: a giant in grey with dark glasses, a cap and a chest of medals.
  T('c27_general', 66, 72, p => {
    p.E('#2a1030', 33, 68, 28, 4, 0.35);
    p.block('#4a5048', 14, 30, 38, 34); p.grain('#4a5048', 15, 31, 36, 32, 0.12, 4);
    p.block('#3a3e38', 6, 32, 10, 26); p.block('#3a3e38', 50, 32, 10, 26); p.E('#c89a7a', 11, 60, 4, 4); p.E('#c89a7a', 55, 60, 4, 4);
    p.block('#2a2e28', 18, 62, 12, 8); p.block('#2a2e28', 36, 62, 12, 8);
    for (let i = 0; i < 9; i++) { const x = 18 + (i % 3) * 5, y = 36 + (i / 3 | 0) * 6; p.R(['#c8262c', CO, GO][i % 3], x, y, 4, 2); p.E(GO, x + 2, y + 4, 1.6, 1.6); }
    p.R(GO, 14, 30, 6, 3); p.R(GO, 46, 30, 6, 3); for (let i = 0; i < 4; i++) p.R(GO, 15 + i, 33 + i, 1, 1);
    p.E('#c89a7a', 33, 22, 11, 11); p.R('#a87858', 24, 26, 18, 8);
    p.block('#14141a', 23, 18, 9, 5); p.block('#14141a', 34, 18, 9, 5); p.R('#14141a', 31, 19, 3, 1); p.R('#8a8aa8', 24, 19, 3, 1); p.R('#8a8aa8', 35, 19, 3, 1);
    p.R('#3a2a22', 27, 28, 12, 2); p.R('#8a3a30', 29, 31, 8, 1);
    p.E('#4a5048', 33, 10, 16, 5); p.block('#3a3e38', 20, 4, 26, 8); p.R('#14141a', 16, 12, 34, 3); p.E(GO, 33, 7, 3, 3); p.R('#c8262c', 20, 10, 26, 1);
  });
}

// ---------------------------------------------------------------- minigame backdrops

// One painted scene per game, the size of the inside of the panel.
const BACKS = {
  mural: ['#2a3a8a', '#d6457a', 'plaza'], market: ['#2a6a5a', '#f2b134', 'hills'], radio: ['#1c1c3a', '#6a5a7a', 'city'],
  pendulum: ['#2a2048', '#8a4a5a', 'city'], reform: ['#1f5a4a', '#c8a050', 'hills'], barbudos: ['#1a3a2a', '#6a8a4a', 'sierra'],
  regimes: ['#2a2440', '#7a6a8a', 'city'], culture: ['#3a1a4a', '#e8602a', 'morro'],
};
function paintBacks(scene) {
  Object.entries(BACKS).forEach(([key, [top, bot, kind]]) => tex(scene, 'c27_bg_' + key, 396, 218, p => {
    const { R, E, A } = p, a = rgb(top), b = rgb(bot);
    for (let y = 0; y < 218; y += 4) { const t = y / 218; R(hexOf(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t), 0, y, 396, 4); }
    E('#ffe8b0', 320, 46, 18, 18, 0.55); E('#ffe8b0', 320, 46, 30, 30, 0.15);
    const far = sh(top, -0.6), near = sh(top, -1.6);
    if (kind === 'hills' || kind === 'sierra') {
      for (let x = 0; x < 396; x += 2) R(far, x, 112 + Math.round(20 * Math.sin(x / 47) + 9 * Math.sin(x / 17)), 2, 120);
      for (let x = 0; x < 396; x += 2) R(sh(GR, -0.8), x, 146 + Math.round(10 * Math.sin(x / 31 + 2)), 2, 80);
      for (let i = 0; i < 26; i++) { const x = hash(i, 4) * 396, y = 150 + hash(i, 5) * 40; E(sh(GR, -1.2), x, y, 7, 5); E(sh(GR, -0.4), x - 2, y - 2, 4, 3); }
      if (kind === 'hills') for (let x = 10; x < 396; x += 40) { R(near, x, 166, 3, 20); E(near, x + 1, 164, 12, 5); }
    }
    if (kind === 'city' || kind === 'plaza') for (let i = 0; i < 12; i++) {
      const x = i * 34 - 6, h = 30 + hash(i, 3) * (kind === 'city' ? 70 : 34);
      R(near, x, 176 - h, 30, h);
      for (let y = 182 - h; y < 168; y += 10) for (let k = 0; k < 2; k++) A('#ffd58a', hash(i, y, k) < 0.4 ? 0.7 : 0.15, x + 6 + k * 12, y, 5, 5);
      if (kind === 'plaza') { R([T_, GO, MA, CO][i % 4], x, 176 - h, 30, h); A('#0c0818', 0.45, x, 176 - h, 30, h); }
    }
    if (kind === 'morro') for (let row = 0; row < 6; row++) for (let i = 0; i < 14; i++) {
      const x = i * 30 + (row % 2) * 14 - 10, y = 70 + row * 22 + Math.abs(i - 7) * 4;
      R([MA, GO, CO, '#4aa88a', T_][(i + row) % 5], x, y, 24, 20); A('#0c0818', 0.5, x, y, 24, 20); A('#ffd58a', 0.6, x + 9, y + 6, 5, 5);
    }
    R(near, 0, 176, 396, 42);
    A('#08060e', 0.45, 0, 0, 396, 218);
  }, true));
}

// ---------------------------------------------------------------- people

const GOLDC = '#f2b134';
// a straw hat with a wide brim
const sombrero = (col, band) => (P, E, o, back, k) => { E(col, 11.5, 5, 4.6, 3.5, false, 9); P(col, 3, 8, 18, 2); P(sh(col, 0.8), 3, 8, 18, 1, true); if (band) P(band, 7, 7, 10, 1, true); k.locks(); };
// a soldier's peaked cap or a rebel's soft cap
const kepi = (col, peak = '#14141a') => (P, E, o, back, k) => { P(col, 7, 3, 10, 6); P(sh(col, 0.8), 7, 3, 10, 1, true); P(peak, 7, 8, 11, 2); k.locks(); };
// a beret
const beret = (col, star) => (P, E, o, back, k) => { E(col, 11, 6, 6.2, 3.2, false, 9); P(sh(col, 0.8), 7, 4, 6, 1, true); if (star && !back) P(GOLDC, 13, 5, 2, 2, true); k.locks(); };
// a bandana pulled over the face, leaving the eyes
const mask = col => (P, E, o, back, k) => { E(col, 11.5, 7, 6, 4.5, false, 9); if (!back) P(col, 7, 13, 10, 5, true); else P(col, 6, 9, 12, 9); P(sh(col, -0.6), 17, 9, 2, 5); };
// a woman's hair with a flower
const flower = (hair, bloom) => (P, E, o, back, k) => { E(hair, 11.5, 7.5, 6.2, 5, false, 9); P(hair, 5, 9, 2, 8); P(hair, 17, 9, 2, 8); if (back) P(hair, 6, 9, 12, 9); P(bloom, 15, 4, 3, 3, true); };
// a bowler hat over long braids
const bowler = (col, hair) => (P, E, o, back, k) => { P(hair, 5, 9, 2, 13); P(hair, 17, 9, 2, 13); if (back) P(hair, 6, 9, 12, 8); E(col, 11.5, 4, 4.5, 3.6); P(col, 5, 6, 14, 2); };

// a brush, a pot of paint, a radio, a microphone and a guitar for people's hands
const brushItem = (P) => { P('#7a5232', 21, 14, 1, 10); P('#d6457a', 21, 12, 1, 3); };
const potItem = (P) => { P('#c8c8d0', 0, 21, 5, 5); P('#2a4fa8', 0, 21, 5, 2); };
const radioItem = (P) => { P('#6a4428', 0, 20, 6, 5); P('#f2b134', 1, 21, 2, 2); P('#8a8a96', 4, 16, 1, 4); };
const micItem = (P) => { P('#3a3a44', 21, 12, 2, 4); P('#8a8a96', 21, 16, 1, 8); };
const caneItem = (P) => { P('#8ab048', 21, 6, 1, 20); P('#5aa83a', 20, 5, 3, 2); P('#c8c8d0', 0, 20, 2, 7); };

export const CAST = {
  c27_cubadriver: { skin: 'brown', tunic: '#5a6a3a', legs: '#4a5230', hat: 'cap', hatCol: '#4a5a2e', sash: '#c8262c' },
  c27_rider: { skin: 'tan', tunic: '#4a3a5a', legs: '#3a2e3a', hat: sombrero('#a8845a', '#5a3a2a'), moustache: '#2a1c18', sash: '#54a4e0' },
  // Mexico City
  c27_muralist: { skin: 'tan', tunic: '#5a7ab8', legs: '#3a4a7a', hat: sombrero('#e8d090', T_), moustache: '#2a1c18', sash: MA, item: brushItem },
  c27_painter: { skin: 'brown', tunic: '#e8e0d0', legs: '#5a7ab8', hat: 'cap', hatCol: T_, item: potItem },
  c27_pri: { skin: 'tan', tunic: '#3a3a44', legs: '#2a2a34', hat: 'bald', moustache: '#2a1c18', collar: '#ffffff', sash: GR, item: 'book' },
  c27_student: { skin: 'tan', tunic: '#c8a060', legs: '#3a4a6a', hat: 'cap', hatCol: '#2a1c18', collar: W_, item: 'book' },
  c27_zapatista: { skin: 'brown', tunic: '#3a3a44', legs: '#4a3a30', hat: mask('#c8262c'), sash: '#14141a', item: 'staff', boots: '#2a1c18' },
  c27_voter: { skin: 'fair', robe: '#2a8a8a', hat: flower('#2a1c18', GOLDC), collar: W_, item: 'scroll' },
  c27_vendor: { skin: 'brown', robe: MA, top: W_, hat: 'longhair', collar: GOLDC, sash: CO, item: 'tray' },
  // Guatemala
  c27_arbenz: { skin: 'fair', tunic: '#4a5a4a', legs: '#3a3a3a', hat: 'bald', collar: '#ffffff', sash: CO, item: 'scroll' },
  c27_teacher: { skin: 'tan', tunic: '#7a4a3a', legs: '#3a3a44', hat: 'cap', hatCol: '#5a4a3a', collar: W_, moustache: '#2a1c18', item: 'book' },
  c27_campesino: { skin: 'brown', tunic: '#e8e0c8', legs: '#e8e0c8', hat: sombrero('#d8c080'), sash: '#c8262c', item: 'staff' },
  c27_weaver: { skin: 'brown', robe: '#2a4fa8', top: '#c8262c', hat: 'longhair', collar: GOLDC, sash: MA },
  c27_foreman: { skin: 'pale', tunic: '#e8e0c8', legs: '#8a7a5a', hat: sombrero('#f4ecd8', '#3a3a44'), collar: '#ffffff', item: 'book', boots: '#5a3a22' },
  c27_coffee_woman: { skin: 'tan', robe: '#e8602a', top: W_, hat: flower('#2a1c18', MA), sash: GR, item: 'tray' },
  c27_poet: { skin: 'fair', tunic: '#3a3a52', legs: '#2a2a34', hat: kepi('#5a4a3a', '#3a2a22'), collar: '#ffffff', item: 'book' },
  // Cuba
  c27_castro: { skin: 'fair', tunic: '#5a6a3a', legs: '#4a5a32', hat: kepi('#5a6a3a'), beard: '#2a1c18', item: 'musket', boots: '#2a1c18' },
  c27_che: { skin: 'fair', tunic: '#6a6a44', legs: '#4a4a34', hat: beret('#2a2a2a', true), beard: '#3a2a22', item: 'book', boots: '#2a1c18' },
  c27_barbudo: { skin: 'tan', tunic: '#5a6a3a', legs: '#4a5a32', hat: kepi('#6a7a44'), beard: '#2a1c18', item: 'musket', boots: '#2a1c18' },
  c27_cutter: { skin: 'dark', tunic: '#e8e0c8', legs: '#6a7a8a', hat: sombrero('#d8c080'), item: caneItem },
  c27_alfa: { skin: 'tan', tunic: '#e8e0d0', legs: '#3a4a7a', hat: beret('#c8262c'), collar: GOLDC, item: 'book' },
  c27_printer: { skin: 'brown', tunic: '#3a4a6a', legs: '#2a2a34', hat: 'cap', hatCol: GOLDC, sash: MA, item: potItem },
  c27_family: { skin: 'brown', robe: '#8ac0a0', hat: 'scarf', hatCol: GOLDC, collar: W_, sash: T_ },
  c27_planter: { skin: 'pale', tunic: '#f4ecd8', legs: '#f4ecd8', hat: sombrero('#f4ecd8', '#14141a'), moustache: '#8a8a8a', collar: '#ffffff', item: 'book' },
  // Santiago
  c27_allende: { skin: 'fair', tunic: '#3a3a44', legs: '#3a3a44', hat: 'bald', moustache: '#4a4a4a', collar: '#ffffff', sash: '#c8262c', item: micItem },
  c27_obrero: { skin: 'tan', tunic: '#3a5a8a', legs: '#2a3a5a', hat: 'cap', hatCol: '#3a3a44', moustache: '#2a1c18', item: 'hammer' },
  c27_lady: { skin: 'fair', robe: '#8a5a7a', hat: flower('#6a4a2a', '#ffffff'), collar: '#ffffff', item: 'tray' },
  c27_priest: { skin: 'tan', robe: '#2a2a2a', hat: 'bald', collar: '#ffffff', sash: '#2a2a2a', item: 'book' },
  c27_soldier: { skin: 'tan', tunic: '#4a5048', legs: '#3a3e38', hat: 'helmet', item: 'musket', boots: '#14141a' },
  c27_announcer: { skin: 'fair', tunic: '#7a4a3a', legs: '#3a3a44', hat: 'cap', hatCol: '#3a3a44', collar: '#ffffff', item: radioItem },
  c27_reporter: { skin: 'pale', tunic: '#a89a7a', legs: '#5a5444', hat: 'cap', hatCol: '#5a5444', collar: W_, item: 'scroll' },
  c27_exile: { skin: 'fair', tunic: '#5a4a3a', legs: '#3a3a44', hat: 'cap', hatCol: '#2a2a34', beard: '#3a2a22', item: 'book' },
  // Rio
  c27_organizer: { skin: 'dark', robe: '#e8602a', top: GOLDC, hat: 'scarf', hatCol: CO, collar: W_, item: 'scroll' },
  c27_dancer: { skin: 'brown', robe: MA, top: GOLDC, hat: flower('#2a1c18', '#ffffff'), collar: GOLDC, sash: CO },
  c27_drummer: { skin: 'dark', tunic: '#ffffff', legs: CO, hat: 'cap', hatCol: GR, item: 'hammer' },
  c27_unionist: { skin: 'tan', tunic: '#c8262c', legs: '#3a3a44', hat: 'bald', beard: '#4a4a4a', collar: W_, item: micItem },
  c27_reader: { skin: 'fair', robe: '#4aa88a', hat: 'longhair', collar: W_, item: 'book' },
  c27_pipekid: { skin: 'brown', tunic: GOLDC, legs: '#3a4a7a', hat: 'cap', hatCol: CO, item: 'hammer' },
  c27_market: { skin: 'brown', robe: '#c8262c', top: '#2a4fa8', hat: bowler('#3a3a2a', '#14141a'), collar: GOLDC, item: 'tray' },
};
// Walking figures that match the dialogue faces (sex, age, skin, headwear).
Object.assign(CAST, {
  c27_unionmember: { ...CAST.c27_obrero, beard: undefined, moustache: undefined, hat: 'scarf', hatCol: '#c8262c' },
  c27_presidentialaide: { skin: 'tan', tunic: '#2a3a5a', legs: '#3a3a44', hat: 'default', hair: '#1a1018', collar: '#f4f1e8', item: 'book' },
  c27_meetingleader: { skin: 'tan', tunic: '#2f7a4a', legs: '#3a3a44', hat: 'default', moustache: '#d8d8d8', old: true, item: 'scroll' },
  c27_choirleader: { ...CAST.c27_lady, skin: 'dark', old: true },
  c27_flowerseller: { ...CAST.c27_lady, skin: 'brown', old: true },
  c27_shopowner: { skin: 'fair', tunic: '#7a3a3a', legs: '#3a3a44', hat: 'bald', moustache: '#3a2a22' },
  c27_shopkeeper: { skin: 'tan', tunic: '#d8a02e', legs: '#3a3a44', hat: 'default', hair: '#2a1c18', moustache: '#2a1c18' },
  c27_estateowner: { ...CAST.c27_planter, hair: '#6a4a2a', beard: undefined, moustache: '#6a4a2a' },
  c27_kidwithawrench: { ...CAST.c27_pipekid, kid: true },
  c27_pupil: { ...CAST.c27_pipekid, hat: 'default', hair: '#2a1c18', tresses: '#2a1c18', kid: true },
  c27_youngweaver: { ...CAST.c27_weaver, kid: true },
  c27_teenageteacher: { ...CAST.c27_student, kid: true, tresses: '#4a2a1a' },
  c27_womanfrom: { ...CAST.c27_student, old: true, tresses: '#8a8690' },
  c27_adultstudent: { ...CAST.c27_cutter, old: true },
  c27_storekeeper: { ...CAST.c27_coffee_woman, old: true },
  c27_seamstress: { ...CAST.c27_family, old: true },
  c27_painter: { ...CAST.c27_painter, kid: true },
  c27_pri: { ...CAST.c27_pri, old: true },
  c27_allende: { ...CAST.c27_allende, old: true },
  c27_priest: { ...CAST.c27_priest, old: true },
  c27_unionist: { ...CAST.c27_unionist, old: true },
  c27_exile: { ...CAST.c27_exile, old: true },
  c27_student: { ...CAST.c27_student, tresses: '#2a1c18' }
});

export function paintArt(scene) {
  for (const k in BUILDINGS) facadeTex(scene, k, ...BUILDINGS[k]);   // drawn first, so they stand in for the older pictures below
  paintBuildings(scene);
  paintThings(scene);
  paintSmall(scene);
  paintBacks(scene);
  paintPeople(scene, CAST);
}

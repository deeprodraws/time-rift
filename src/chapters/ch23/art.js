// Chapter 23 art: the buildings, props, people, boss and minigame backdrops of
// the years between the wars, painted in code at boot (no image files).
//
// Each place has its own palette, so the chapter travels through moods:
//   New York 1928   night navy, warm brick, gold deco and pink and cyan neon
//   Mexico          sun-baked ochre, whitewash, terracotta, mural colours
//   Russia 1917     snow blue-white, granite, palace green, banner red
//   China           grey tile roofs, red lacquer, willow green, river teal
//   Depression      the colour drained out (the "drain" argument of tex)
//   City of Banners concrete grey, black and blood red, hard white light
// Light comes from the top left. Buildings cast a soft shadow to the lower
// right, have lit and shaded faces, a shadow band under the eaves and some
// texture. Ground and walls are painted in world.js.
import { paintPeople } from '../../core/people.js';
import { tex as fine } from '../../core/paintkit.js';
import { BUILDINGS, DRAINED } from './buildings.js';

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

function tex(scene, key, w, h, paint, noLine, drain) {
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
  if (drain) fade(c, w, h, drain);
  t.refresh();
}

// Drain some colour out of a canvas, for the grey years of the Depression.
// Warm light (lamps, fire) keeps a little more.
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

// ---------------------------------------------------------------- New York, 1928

const NEON_P = '#ff5fa8', NEON_C = '#5ff0ff', DECO = '#e8c060';

// a lit or dark office window, deco style: thin, tall, warm
function officeWindows(p, x0, y0, x1, y1, seed, dx = 7, dy = 9) {
  for (let y = y0; y + 5 < y1; y += dy) for (let x = x0; x + 3 < x1; x += dx) {
    const on = hash(x, y, seed) < 0.42;
    p.R(on ? '#ffd98a' : '#22304a', x, y, 3, 5);
    if (on) { p.A('#fff4c8', 0.8, x, y, 1, 5); p.A('#ffd98a', 0.18, x - 1, y - 1, 5, 7); }
  }
}

// a strip of neon tubing with a soft glow around it
function neon(p, col, x, y, w, h) {
  p.A(col, 0.16, x - 3, y - 3, w + 6, h + 6); p.A(col, 0.28, x - 1, y - 1, w + 2, h + 2);
  p.R(col, x, y, w, h); p.A('#ffffff', 0.6, x, y, w, 1);
}

function paintNewYork(T) {
  // An art deco skyscraper with setbacks and a gold crown, from the 1928 craze.
  T('c23_tower', 152, 200, p => {
    p.cast(8, 196, 136, 5);
    const stone = '#a8907a';
    p.wall(stone, 8, 126, 136, 70);
    officeWindows(p, 14, 132, 138, 172, 1);
    p.wall(sh(stone, 0.2), 24, 66, 104, 62); officeWindows(p, 30, 72, 122, 124, 2);
    p.wall(sh(stone, 0.4), 44, 28, 64, 40); officeWindows(p, 50, 34, 102, 64, 3, 6, 8);
    // gold deco bands at each setback, a crown of arches and a spire
    for (const [x, y, w] of [[8, 124, 136], [24, 64, 104], [44, 26, 64]]) { p.R(DECO, x, y, w, 3); p.R(sh(DECO, 1), x, y, w, 1); p.A('#1a0c2a', 0.35, x, y + 3, w, 2); }
    for (let i = 0; i < 4; i++) { const r = 14 - i * 3; p.E(i % 2 ? '#c0a050' : DECO, 76, 26, r, r * 0.9); }
    p.E('#22304a', 76, 26, 4, 4); p.R(sh(DECO, 1), 75, 2, 2, 16); p.R(DECO, 73, 12, 6, 2);
    for (const x of [30, 52, 100, 122]) p.R(sh(stone, -0.6), x, 66, 2, 58);   // piers that run up the face
    // the lobby: brass doors in a tall arch, lamps either side
    p.R('#3a2a2a', 58, 160, 36, 36); p.E('#3a2a2a', 76, 160, 18, 10);
    p.door(62, 168, 28, 28, '#a8783a'); p.R('#ffd98a', 64, 160, 24, 6); p.A('#ffe6a8', 0.3, 50, 188, 52, 8);
    for (const x of [52, 98]) { p.R('#2a2a34', x, 168, 2, 16); p.E('#ffe6a8', x + 1, 166, 3, 3); p.E('#ffe6a8', x + 1, 166, 7, 7, 0.2); }
    p.steps('#8a8070', 60, 195, 32);
  });

  // The radio station: brick, a lit studio window and a tall mast.
  T('c23_studio', 152, 140, p => {
    p.cast(8, 136, 136, 5);
    // the mast, a steel lattice with a red light on top
    for (let y = 4; y < 70; y++) { const half = 2 + (y - 4) * 0.12; p.R('#6a6a7a', 76 - half, y, 1, 1); p.R('#6a6a7a', 76 + half, y, 1, 1); if (y % 6 === 0) p.L('#8a8a9a', 76 - half, y, 76 + half, y + 5); }
    p.E('#ff3a3a', 76, 4, 2.5, 2.5); p.E('#ff3a3a', 76, 4, 7, 7, 0.25);
    p.bricks('#8a4a3a', 8, 62, 136, 74);
    p.R('#5a3a34', 6, 58, 140, 6); p.R(DECO, 6, 58, 140, 2);
    // the big studio window, warm, with a microphone and a singer inside
    p.R('#3a2420', 22, 72, 52, 30); p.R('#ffcf80', 24, 74, 48, 26); p.A('#fff4d8', 0.6, 24, 74, 4, 26);
    p.R('#3a2420', 46, 84, 1, 14); p.E('#3a2420', 46, 83, 3, 4); p.E('#5a3a6a', 36, 90, 4, 8); p.E('#f2b890', 36, 81, 3, 3);
    for (let x = 84; x < 136; x += 16) { p.window(x, 76, 8, 12, hash(x, 4) < 0.6); p.window(x, 106, 8, 12, hash(x, 5) < 0.4); }
    // an "ON AIR" lamp, a lightning sign and the door
    p.block('#2a1a1a', 26, 108, 22, 9); p.R('#ff5050', 28, 110, 18, 5); p.A('#ff5050', 0.25, 22, 106, 30, 13);
    neon(p, NEON_C, 56, 110, 2, 2); p.L(NEON_C, 58, 110, 52, 118, 2); p.L(NEON_C, 52, 118, 60, 118, 2); p.L(NEON_C, 60, 118, 54, 126, 2);
    p.door(64, 110, 18, 26, '#3a2a40'); p.A('#ffd98a', 0.4, 60, 132, 26, 4);
  });

  // A jazz club: neon marquee, round windows, music leaking out.
  T('c23_club', 152, 108, p => {
    p.cast(8, 104, 136, 5);
    p.bricks('#6a3a44', 8, 30, 136, 74);
    p.R('#2a1a24', 6, 26, 140, 6); p.R(NEON_P, 6, 30, 140, 1);
    for (const x of [26, 126]) { p.E('#2a1a24', x, 52, 10, 10); p.E('#ffb070', x, 52, 8, 8); p.E('#fff0c0', x - 2, 50, 3, 3); p.A('#ffb070', 0.18, x - 14, 38, 28, 28); }
    // the marquee: a striped awning trimmed with bulbs
    for (let x = 40; x < 112; x += 6) { const c = (x / 6 | 0) % 2 ? NEON_P : '#2a1a34'; p.R(c, x, 66, 6, 10); p.R(sh(c, -0.8), x, 74, 6, 2); }
    for (let x = 41; x < 112; x += 4) { p.R('#fff4b0', x, 64, 2, 2); p.A('#ffe6a8', 0.3, x - 1, 63, 4, 4); }
    neon(p, NEON_C, 48, 40, 56, 2); neon(p, NEON_C, 48, 56, 56, 2);
    // a saxophone drawn in tubes
    p.L(NEON_P, 66, 44, 72, 52, 2); p.L(NEON_P, 72, 52, 80, 50, 2); p.E(NEON_P, 81, 47, 3, 3);
    p.door(64, 78, 24, 26, '#2a1a24'); p.A('#ffb070', 0.5, 66, 80, 20, 24); p.A('#ffd98a', 0.35, 58, 100, 36, 6);
  });

  // A movie palace with a blade sign of bulbs and a lit marquee.
  T('c23_theater', 152, 120, p => {
    p.cast(8, 116, 136, 5);
    p.wall('#c8a080', 8, 34, 136, 82);
    for (let y = 40; y < 110; y += 10) p.A('#6a3a2a', 0.25, 9, y, 134, 2);
    for (const x of [18, 36, 108, 126]) { p.E('#3a2a3a', x + 4, 44, 5, 4); p.R('#3a2a3a', x - 1, 44, 10, 20); p.R('#ffcf80', x + 1, 46, 6, 16); }
    // the blade sign
    p.block('#3a2a3a', 70, 0, 12, 60); for (let y = 3; y < 58; y += 5) { p.R('#fff4b0', 72, y, 2, 2); p.R('#fff4b0', 78, y, 2, 2); p.A('#ffe6a8', 0.25, 70, y - 1, 12, 4); }
    neon(p, NEON_P, 74, 6, 4, 48);
    // the marquee box
    p.block('#2a1a2a', 30, 68, 92, 18); p.R('#f4f1e8', 34, 71, 84, 12);
    for (let x = 38; x < 114; x += 9) p.R('#22202e', x, 74 + (x % 2), 6, 2);
    for (let x = 31; x < 122; x += 4) { p.R('#fff4b0', x, 66, 2, 2); p.R('#fff4b0', x, 86, 2, 2); }
    p.A('#ffe6a8', 0.25, 24, 62, 104, 30);
    for (const x of [44, 64, 84]) { p.door(x, 90, 18, 26, '#a8783a'); p.A('#ffd98a', 0.35, x + 2, 92, 14, 22); }
  });

  // Ford's showroom: a plate glass window with a black car in it.
  T('c23_showroom', 88, 80, p => {
    p.cast(6, 76, 76, 4);
    p.wall('#d8c8a8', 6, 20, 76, 56); p.R('#2a2a34', 4, 16, 80, 6); p.R(DECO, 4, 20, 80, 1);
    p.R('#3a3a44', 10, 32, 68, 34); p.R('#9ac0d8', 12, 34, 64, 30); p.A('#ffffff', 0.35, 14, 34, 6, 30); p.A('#ffffff', 0.25, 24, 34, 2, 30);
    // the car inside: high black body, spoked wheels
    p.R('#1a1a22', 26, 46, 36, 8); p.R('#1a1a22', 34, 38, 18, 9); p.R('#9ac0d8', 36, 40, 6, 5); p.R('#2a2a34', 24, 52, 40, 3);
    for (const x of [32, 56]) { p.E('#111118', x, 56, 5, 5); p.E('#8a8a96', x, 56, 2, 2); }
    p.R('#3a2a2a', 10, 66, 68, 4);
  });

  T('c23_lamp', 16, 50, p => {
    p.E('#1a0c2a', 10, 47, 6, 2, 0.3); p.R('#2a2a34', 7, 10, 2, 37); p.R('#6a6a7a', 7, 10, 1, 37); p.R('#2a2a34', 5, 44, 6, 4);
    p.L('#2a2a34', 3, 10, 13, 10); for (const x of [3, 13]) { p.E('#ffe6a8', x, 13, 6, 6, 0.2); p.E('#fff4c8', x, 13, 2.5, 3); }
    p.R(DECO, 7, 6, 2, 4);
  });
  T('c23_stand', 36, 36, p => {
    p.E('#1a0c2a', 20, 33, 15, 3, 0.25); p.block('#2f5a4a', 3, 14, 30, 18);
    for (let x = 5; x < 31; x += 6) { p.block('#f1ece0', x, 16, 5, 7); p.R('#22202e', x + 1, 17, 3, 1); p.R('#8a8494', x + 1, 19, 3, 1); }
    p.R('#c8262c', 1, 8, 34, 5); for (let x = 1; x < 35; x += 6) p.R('#f1ece0', x, 8, 3, 5);
  });
  T('c23_hydrant', 12, 18, p => { p.E('#1a0c2a', 7, 16, 5, 1.5, 0.3); p.block('#c8262c', 3, 4, 6, 12); p.E('#c8262c', 6, 4, 3, 2); p.R('#e8a0a0', 4, 5, 1, 9); p.R('#8a1a1a', 1, 8, 10, 2); });
  T('c23_manhole', 20, 10, p => { p.E('#2a2a30', 10, 5, 9, 4.5, 0.85); p.E('#5a5a62', 10, 5, 7, 3.4, 0.9); for (let x = 5; x < 16; x += 3) p.R('#2a2a30', x, 3, 1, 5); p.A('#d8d8e8', 0.15, 4, 2, 8, 2); }, true);
  T('c23_ticker', 30, 16, p => { for (let i = 0; i < 6; i++) { const x = 2 + hash(i, 1) * 24, y = 2 + hash(i, 2) * 10; p.L('#f4f1e8', x, y, x + 6, y + 2 - (i % 3)); p.R('#8a8494', x + 2, y + 1, 1, 1); } }, true);
}

// ---------------------------------------------------------------- Mexico, 1910 to 1940

const ADOBE = '#d8a870', WHITE = '#f0e4cc', TERRA = '#b85a34';

// curved red clay tiles in rows
function clayRoof(p, x, y, w, h) {
  for (let j = 0; j < h; j++) {
    const base = j < h * 0.4 ? sh(TERRA, 0.6) : j < h * 0.75 ? TERRA : sh(TERRA, -0.7);
    p.R(base, x, y + j, w, 1);
    for (let i = x + ((j >> 2) % 2) * 3; i < x + w; i += 6) { p.R(sh(base, -0.9), i, y + j, 1, 1); if (j % 4 === 0) p.R(sh(base, 0.9), i + 2, y + j, 2, 1); }
  }
  p.R(sh(TERRA, -1.4), x, y + h - 1, w, 1); p.A('#1a0c2a', 0.3, x, y + h, w, 3);
}

function paintMexico(T) {
  // The hacienda: whitewashed walls, arcade, bell tower. Land the revolution fought over.
  T('c23_hacienda', 184, 100, p => {
    p.cast(10, 96, 164, 5);
    p.wall(WHITE, 12, 42, 160, 54);
    clayRoof(p, 6, 30, 172, 14);
    for (let x = 22; x < 160; x += 20) { p.E('#5a3a2a', x + 7, 66, 8, 7); p.R('#5a3a2a', x - 1, 66, 16, 26); p.A('#ffd080', 0.18, x + 1, 70, 6, 20); p.R(sh(WHITE, -0.5), x + 15, 60, 3, 32); }
    // bell gable
    p.wall(WHITE, 78, 8, 28, 26); p.E(WHITE, 92, 10, 14, 7); p.E('#3a2a2a', 92, 18, 5, 6); p.E('#c09040', 92, 20, 3, 3); p.R('#5a3622', 91, 0, 2, 6);
    p.door(84, 68, 16, 28, '#6a4022');
    p.A('#c8a070', 0.4, 12, 88, 160, 8);
  });

  // The plaza's bandstand, where corridos were sung.
  T('c23_kiosk', 56, 64, p => {
    p.cast(6, 60, 44, 4);
    p.block('#c8b8a0', 4, 50, 48, 10); p.R('#f0e4cc', 4, 50, 48, 2);
    for (const x of [8, 20, 33, 45]) p.column('#2f6a4a', x, 22, 28, 3);
    for (let j = 0; j < 16; j++) p.R(sh('#2f6a4a', 0.7 - j / 10), 28 - j * 1.6, 8 + j, j * 3.2 + 1, 1);
    p.R('#e8c060', 27, 2, 2, 7); p.E('#e8c060', 28, 2, 2, 2);
    for (let x = 6; x < 50; x += 4) p.R(x % 8 ? '#c8262c' : '#2f8a4a', x, 24, 3, 3);   // little flags strung under the roof
  });

  // The mural wall: the revolution painted for people who could not read.
  T('c23_muralwall', 152, 80, p => {
    p.cast(6, 76, 140, 4);
    p.wall('#e8d8b8', 6, 8, 140, 68); p.R(sh('#e8d8b8', -0.6), 6, 6, 140, 3);
    // sky band, a great sun, a mountain, corn, people standing together
    p.R('#3a6a9a', 12, 14, 128, 26); p.E('#f0b030', 112, 26, 11, 11); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; p.L('#f0b030', 112 + Math.cos(a) * 13, 26 + Math.sin(a) * 13, 112 + Math.cos(a) * 18, 26 + Math.sin(a) * 18); }
    for (let j = 0; j < 18; j++) p.R(sh('#6a5a8a', -j / 30), 30 - j, 22 + j, 4 + j * 2, 1);
    p.R('#8a5a2a', 12, 40, 128, 30);
    for (let x = 16; x < 136; x += 7) { p.R('#4a8a3a', x, 44, 1, 14); p.E('#f0d040', x + 1, 46, 1.5, 3); }
    for (let i = 0; i < 7; i++) {
      const x = 22 + i * 17, c = ['#c8262c', '#f0e4cc', '#2f6a4a', '#e8a040', '#3a4a8a', '#c8262c', '#f0e4cc'][i];
      p.R(c, x, 52, 9, 16); p.E('#b07a50', x + 4.5, 49, 3.5, 3.5); p.E('#3a2a2a', x + 4.5, 46, 7, 2);   // sombreros
      if (i % 2) p.L('#5a3622', x + 9, 40, x + 9, 66);   // a raised tool or rifle
    }
    p.A('#1a0c2a', 0.25, 12, 14, 128, 2);
  });

  // The railway depot: the trains Diaz built carried armies in the revolution.
  T('c23_depot', 120, 84, p => {
    p.cast(6, 80, 108, 5);
    p.wall('#d8b070', 8, 36, 104, 44); clayRoof(p, 2, 24, 116, 14);
    p.E('#f4f1e8', 60, 18, 8, 8); p.E('#22202e', 60, 18, 6.5, 6.5); p.E('#f4f1e8', 60, 18, 5.5, 5.5); p.R('#22202e', 60, 14, 1, 4); p.R('#22202e', 60, 18, 3, 1);
    p.wall('#d8b070', 50, 10, 20, 18);
    for (const x of [18, 36, 76, 94]) { p.window(x, 46, 8, 12); }
    p.door(52, 52, 16, 28, '#5a3622'); p.R('#2f6a4a', 8, 74, 104, 6); p.R(sh('#2f6a4a', 1), 8, 74, 104, 1);
  });

  // A print shop, the one place news and broadsides came from.
  T('c23_shop', 88, 60, p => {
    p.cast(6, 56, 76, 4);
    p.wall('#c8a880', 6, 22, 76, 34); clayRoof(p, 2, 12, 84, 12);
    p.block('#3a2a2a', 22, 24, 44, 8); for (let x = 26; x < 62; x += 6) p.R('#f0e4cc', x, 27, 4, 2);
    p.R('#5a3a2a', 10, 34, 20, 16); p.R('#f4f1e8', 12, 36, 7, 9); p.R('#f4f1e8', 20, 37, 8, 8); p.R('#22202e', 13, 38, 5, 1); p.R('#22202e', 21, 39, 6, 1);
    p.door(52, 32, 14, 24, '#6a4022');
  });

  T('c23_cactus', 20, 38, p => {
    p.E('#1a0c2a', 11, 35, 7, 2, 0.3);
    const g = '#4a8a4a';
    p.R(g, 8, 6, 5, 30); p.R(sh(g, 0.9), 8, 6, 1, 30); p.R(sh(g, -1), 12, 6, 1, 30); p.E(g, 10.5, 6, 2.5, 2.5);
    p.R(g, 2, 14, 3, 10); p.R(g, 2, 22, 7, 3); p.R(g, 15, 10, 3, 9); p.R(g, 12, 18, 6, 3);
    for (let y = 9; y < 34; y += 4) p.R('#e8e8c8', 10, y, 1, 1);
    p.E('#f06aa0', 10.5, 4, 2, 1.5);
  });
  T('c23_well', 28, 34, p => {
    p.E('#1a0c2a', 15, 31, 12, 2.5, 0.3); p.E('#a88a6a', 14, 22, 12, 6); p.E('#2a3a4a', 14, 21, 9, 4);
    p.block('#a88a6a', 2, 22, 24, 9); p.R('#5a3622', 3, 4, 2, 19); p.R('#5a3622', 23, 4, 2, 19); p.R('#5a3622', 2, 3, 24, 2);
    p.R('#8a6a4a', 13, 5, 1, 12); p.block('#6a4a2a', 11, 15, 5, 5);
  });
  T('c23_crack', 30, 12, p => { p.L('#7a5a3a', 2, 6, 10, 4); p.L('#7a5a3a', 10, 4, 18, 8); p.L('#7a5a3a', 18, 8, 27, 5); p.L('#7a5a3a', 12, 5, 14, 10); p.A('#fff0c0', 0.3, 3, 7, 22, 1); }, true);
  T('c23_hay', 26, 14, p => { for (let i = 0; i < 26; i++) { const x = 2 + hash(i, 1) * 22, y = 3 + hash(i, 2) * 8; p.L(i % 2 ? '#e8c870' : '#b8924a', x, y, x + 3, y + 1); } }, true);
}

// ---------------------------------------------------------------- Russia, 1917

const SNOW = '#eef2f8', BANNER = '#c8262c';
// snow lying along a ledge or roof edge
function snowOn(p, x, y, w, seed = 1) {
  p.R(SNOW, x, y, w, 2);
  for (let i = 0; i < w; i += 3) { const d = hash(i, seed, 7) * 3 | 0; p.R(SNOW, x + i, y + 2, 3, d); p.A('#a8b8d0', 0.6, x + i, y + 2 + d, 3, 1); }
  p.A('#ffffff', 0.8, x, y, w, 1);
}
function redFlag(p, x, y, h = 20) {
  p.R('#3a2a22', x, y, 2, h + 10);
  for (let i = 0; i < 14; i++) { const yy = y + 1 + Math.round(Math.sin(i / 2.4) * 1.2); p.R(i < 3 ? sh(BANNER, 0.6) : BANNER, x + 2 + i, yy, 1, 9); p.R(sh(BANNER, -0.8), x + 2 + i, yy + 8, 1, 1); }
}

function paintRussia(T) {
  // The palace in the capital, St. Petersburg: long green and white front.
  T('c23_palace', 248, 132, p => {
    p.cast(10, 127, 228, 5);
    const g = '#5a8a74';
    p.wall(g, 10, 44, 228, 82);
    for (let x = 16; x < 234; x += 14) { p.column('#f0ece0', x, 48, 76, 3); }
    for (let x = 21; x < 232; x += 14) { if (x > 108 && x < 140) continue; p.window(x, 56, 6, 14); p.window(x, 92, 6, 12); p.E('#f0ece0', x + 3, 55, 4, 2); }
    p.R('#f0ece0', 10, 42, 228, 4); p.R('#f0ece0', 10, 80, 228, 3); p.R('#c0a050', 10, 46, 228, 1);
    for (let x = 12; x < 236; x += 12) { p.R('#c8c0a8', x, 34, 3, 9); p.E('#d8d0b8', x + 1.5, 33, 2, 2); }   // statues on the roof line
    snowOn(p, 8, 40, 232, 2); snowOn(p, 10, 78, 228, 3);
    p.wall('#6a9a84', 104, 30, 40, 96); p.E('#f0ece0', 124, 36, 12, 10); p.E(g, 124, 38, 9, 8);
    p.door(112, 96, 24, 30, '#5a4a3a');
    redFlag(p, 124, 2, 18);
    p.steps('#c8c8c8', 108, 126, 32);
  });

  // A bakery with nothing in the window: the bread riots of March 1917.
  T('c23_bakery', 88, 80, p => {
    p.cast(6, 76, 76, 4);
    p.wall('#c89a6a', 6, 24, 76, 52); p.roof('#5a6a7a', 2, 10, 84, 16, 0.75); snowOn(p, 2, 10, 84, 4);
    p.block('#3a2a2a', 18, 30, 52, 10); p.E('#e8b860', 30, 35, 6, 3); p.E('#e8b860', 44, 35, 6, 3); p.E('#e8b860', 58, 35, 6, 3);   // the painted loaves of the sign
    p.R('#4a3226', 10, 44, 32, 22); p.R('#8aa0b8', 12, 46, 28, 18); p.A('#ffffff', 0.35, 12, 46, 3, 18);
    p.R('#8a6a4a', 14, 60, 24, 2);   // the empty shelf
    p.door(52, 46, 16, 30, '#5a3a2a'); p.R('#f1ece0', 54, 52, 12, 6); p.R('#22202e', 56, 54, 8, 1);   // a notice nailed on the door
  });

  // The workers' council meets here: yellow, columned, hung with red flags.
  T('c23_soviet', 152, 108, p => {
    p.cast(8, 104, 136, 5);
    p.wall('#d8c080', 8, 34, 136, 70); p.R('#f0ece0', 8, 32, 136, 4); snowOn(p, 8, 30, 136, 5);
    for (let x = 18; x < 138; x += 14) { if (x > 52 && x < 100) continue; p.window(x, 44, 6, 14); p.window(x, 74, 6, 12); }
    p.wall('#e0cc90', 52, 20, 48, 84); p.roof('#e0cc90', 48, 8, 56, 14, 0.1); snowOn(p, 48, 8, 56, 6);
    for (const x of [56, 66, 80, 90]) p.column('#f0ece0', x, 38, 56, 4);
    p.door(70, 70, 12, 34, '#5a3a2a'); p.A('#ffd98a', 0.4, 72, 72, 8, 30);
    for (const x of [20, 120]) { p.R(BANNER, x, 36, 12, 34); p.R(sh(BANNER, 0.6), x, 36, 3, 34); p.R(sh(BANNER, -0.8), x + 10, 36, 2, 34); p.E('#e8c060', x + 6, 46, 3, 3); }
    redFlag(p, 74, 0, 14);
  });

  // A church with onion domes, under snow.
  T('c23_church', 88, 116, p => {
    p.cast(6, 112, 76, 4);
    p.wall('#e8e0d0', 10, 52, 68, 60); p.roof('#4a6a8a', 6, 40, 76, 14, 0.7); snowOn(p, 6, 40, 76, 8);
    const onion = (cx, by, r, col) => {
      for (let j = 0; j < r * 2.2; j++) { const t = j / (r * 2.2), half = Math.round(r * Math.sin(Math.PI * Math.pow(t, 0.8))); p.R(j < r ? sh(col, 0.6) : col, cx - half, by - j, half * 2, 1); p.R(sh(col, -0.9), cx + Math.round(half * 0.4), by - j, Math.round(half * 0.6), 1); }
      p.R('#e8c060', cx - 1, by - r * 2.2 - 8, 2, 9); p.R('#e8c060', cx - 3, by - r * 2.2 - 5, 6, 1);
    };
    p.wall('#e8e0d0', 34, 22, 20, 32); onion(44, 24, 9, '#3a6aa8');
    p.wall('#e8e0d0', 12, 38, 12, 16); onion(18, 40, 6, '#e8c060');
    p.wall('#e8e0d0', 64, 38, 12, 16); onion(70, 40, 6, '#e8c060');
    p.E('#4a3226', 44, 80, 8, 7); p.door(36, 80, 16, 32, '#6a3a22'); p.window(18, 66, 6, 12); p.window(64, 66, 6, 12);
  });

  T('c23_stall', 48, 44, p => {
    p.E('#1a0c2a', 26, 41, 21, 3, 0.25); p.block('#5a3a22', 5, 14, 3, 27); p.block('#5a3a22', 40, 14, 3, 27);
    p.block('#7a5232', 3, 28, 42, 12);
    for (const x of [7, 17, 27]) { p.E('#c8a060', x + 4, 26, 5, 3); p.R('#e8c880', x + 2, 24, 4, 1); }   // sacks of grain
    p.R('#7a8a9a', 1, 8, 46, 7); snowOn(p, 1, 6, 46, 9);
  });
  T('c23_cart', 48, 36, p => {
    p.E('#1a0c2a', 26, 33, 21, 3, 0.25); p.block('#6a4a2a', 4, 14, 36, 12); p.L('#5a3a22', 40, 18, 47, 22, 2);
    for (const x of [8, 18, 28]) { p.E('#c8a060', x + 4, 12, 5, 4); p.R('#8a6a3a', x + 3, 9, 3, 1); }
    for (const x of [12, 32]) { p.E('#2a2020', x, 28, 6, 6); p.E('#8a6a4a', x, 28, 3, 3); }
    snowOn(p, 4, 6, 36, 11);
  });
  T('c23_slamp', 16, 48, p => {
    p.E('#1a0c2a', 10, 45, 6, 2, 0.3); p.R('#2a2a34', 7, 12, 2, 33); p.R('#6a6a7a', 7, 12, 1, 33); p.R('#2a2a34', 5, 42, 6, 4);
    p.E('#ffd98a', 8, 9, 7, 7, 0.22); p.block('#2a2a34', 4, 5, 8, 8); p.R('#ffe8a0', 5, 7, 6, 5); p.R(SNOW, 3, 3, 10, 2);
  });
  T('c23_drift', 40, 14, p => { p.E('#c8d4e4', 20, 8, 19, 5.5, 0.9); p.E(SNOW, 18, 6, 15, 4); p.E('#ffffff', 14, 5, 6, 1.5); }, true);
  T('c23_leaflet', 24, 14, p => { for (const [x, y] of [[2, 2], [12, 6]]) { p.A('#1a0c2a', 0.25, x + 1, y + 1, 9, 6); p.R('#f4ecd8', x, y, 9, 6); p.R(BANNER, x + 1, y + 1, 7, 1); p.R('#4a4a5a', x + 1, y + 3, 6, 1); } }, true);
}

// ---------------------------------------------------------------- China, 1919 to 1934

const LACQUER = '#a8282c', TILE_G = '#5a6470';
// a sweeping grey tile roof with upturned eaves
function curvedRoof(p, x, y, w, h, col = TILE_G) {
  for (let j = 0; j < h; j++) {
    const t = j / (h - 1), sag = Math.round(Math.pow(1 - t, 2) * 0);
    const inset = Math.round((1 - t) * w * 0.18);
    const base = t < 0.3 ? sh(col, 0.6) : t < 0.7 ? col : sh(col, -0.6);
    p.R(base, x + inset, y + j + sag, w - inset * 2, 1);
    for (let i = x + inset + 2; i < x + w - inset - 1; i += 4) p.R(sh(base, -0.9), i, y + j, 1, 1);
  }
  // the eave line lifts at both ends
  p.R(sh(col, -1.3), x + 4, y + h - 1, w - 8, 2);
  p.L(sh(col, -0.6), x, y + h - 5, x + 6, y + h - 1, 2); p.L(sh(col, -0.6), x + w - 1, y + h - 5, x + w - 7, y + h - 1, 2);
  p.R(sh(col, -1.2), x + Math.round(w * 0.18), y, Math.round(w * 0.64), 2);
  p.A('#1a0c2a', 0.3, x + 4, y + h + 1, w - 8, 3);
}
function lantern(p, x, y, r = 4) { p.E('#ff8a4a', x, y, r + 4, r + 4, 0.18); p.E('#d8302c', x, y, r, r + 1); p.R('#f0c060', x - 2, y - r - 2, 4, 2); p.R('#f0c060', x - 2, y + r, 4, 2); p.A('#ffe0a0', 0.6, x - 2, y - 1, 2, 3); }

function paintChina(T) {
  // The university in Beijing: brick with Western windows under a Chinese roof.
  T('c23_univ', 152, 104, p => {
    p.cast(8, 100, 136, 5);
    p.bricks('#9a6a5a', 10, 40, 132, 60);
    curvedRoof(p, 4, 22, 144, 20);
    for (let x = 18; x < 136; x += 16) { if (x > 60 && x < 92) continue; p.window(x, 50, 8, 14); p.window(x, 76, 8, 12); }
    for (const x of [62, 86]) p.column(LACQUER, x, 44, 56, 4);
    p.door(68, 66, 16, 34, '#5a2a22');
    p.block('#2a2a34', 56, 44, 40, 10); p.R('#e8c060', 60, 47, 32, 4);   // the name board
    p.steps('#a8a8a8', 66, 99, 20);
    p.R('#f4f1e8', 18, 84, 8, 10); p.R('#f4f1e8', 112, 84, 9, 10); p.R(LACQUER, 19, 86, 6, 1); p.R(LACQUER, 113, 86, 7, 1);   // pasted protest posters
  });

  // A warlord's headquarters: red gate, guard flags, high grey roof.
  T('c23_yamen', 184, 104, p => {
    p.cast(10, 100, 164, 5);
    p.wall('#8a8070', 10, 46, 164, 54);
    curvedRoof(p, 2, 26, 180, 22, '#4a525c');
    for (let x = 16; x < 172; x += 18) p.column(LACQUER, x, 48, 52, 4);
    p.R('#22202e', 70, 58, 44, 42); p.door(74, 62, 36, 38, LACQUER);
    for (let y = 66; y < 96; y += 7) for (let x = 78; x < 108; x += 7) p.E('#e8c060', x, y, 1.2, 1.2);
    for (const x of [30, 150]) { p.R('#3a2a22', x, 6, 2, 42); p.R('#2a2a5a', x + 2, 8, 12, 16); p.R('#e8c060', x + 4, 12, 8, 1); p.R('#e8c060', x + 4, 16, 8, 1); }
    p.E('#8a8a8a', 52, 92, 7, 6); p.E('#8a8a8a', 132, 92, 7, 6); p.E('#5a5a5a', 54, 90, 3, 2); p.E('#5a5a5a', 134, 90, 3, 2);   // stone lions
  });

  // A two-storey teahouse. Its upper window is where the lamp is watched.
  T('c23_teahouse', 120, 92, p => {
    p.cast(6, 88, 108, 5);
    p.wall('#8a5a3a', 8, 54, 104, 34); curvedRoof(p, 2, 40, 116, 14, '#3a4a4a');
    p.wall('#9a6a48', 18, 24, 84, 18); curvedRoof(p, 12, 8, 96, 16, '#3a4a4a');
    for (let x = 22; x < 98; x += 12) { p.R('#3a2418', x, 27, 9, 12); p.R(hash(x, 3) < 0.5 ? '#ffd080' : '#5a3a2a', x + 1, 28, 7, 10); }
    for (let x = 14; x < 106; x += 9) { p.R('#3a2418', x, 60, 7, 18); p.R('#f4e8c8', x + 1, 61, 5, 16); for (let y = 64; y < 76; y += 4) p.R('#8a6a4a', x + 1, y, 5, 1); }
    p.door(52, 62, 16, 26, '#3a2418');
    for (const x of [10, 110]) lantern(p, x, 50, 4);
    for (let x = 20; x < 100; x += 16) lantern(p, x, 20, 2.5);
  });

  T('c23_lantern', 14, 44, p => {
    p.E('#1a0c2a', 8, 41, 5, 2, 0.3); p.R('#3a2418', 6, 8, 2, 34); p.R('#6a4a34', 6, 8, 1, 34); p.R('#3a2418', 6, 6, 7, 2);
    lantern(p, 11, 13, 3);
  });
  T('c23_willow', 44, 60, p => {
    p.E('#1a0c2a', 24, 56, 16, 3, 0.3); p.R('#4a3a2a', 19, 22, 5, 34); p.R('#6a5a44', 19, 22, 1, 34); p.L('#4a3a2a', 21, 26, 10, 14, 2); p.L('#4a3a2a', 22, 24, 34, 12, 2);
    p.E('#6a9a4a', 22, 16, 18, 12); p.E('#8ab85a', 18, 12, 10, 7);
    for (let i = 0; i < 22; i++) { const x = 5 + i * 1.6, len = 18 + hash(i, 4) * 22; p.L(i % 3 ? '#5a8a3a' : '#8ab85a', x, 16 + hash(i, 5) * 6, x + 1, 16 + len); }
  });
  T('c23_petals', 28, 14, p => { for (let i = 0; i < 9; i++) { const x = 2 + hash(i, 1) * 24, y = 2 + hash(i, 2) * 10; p.R(i % 2 ? '#f8b8c8' : '#f0d0d8', x, y, 2, 1); } }, true);
  T('c23_flyer', 22, 14, p => { for (const [x, y] of [[2, 2], [11, 5]]) { p.A('#1a0c2a', 0.25, x + 1, y + 1, 8, 7); p.R('#f4ecd8', x, y, 8, 7); p.R('#22202e', x + 2, y + 1, 1, 5); p.R('#22202e', x + 5, y + 1, 1, 5); } }, true);
}

// ---------------------------------------------------------------- the Great Depression

function paintCrash(scene) {
  const T = (k, w, h, f, n) => tex(scene, k, w, h, f, n, 0.5);   // the colour drains out of these years

  // A failed bank: columns, shut doors boarded across, a crowd's worth of footprints.
  T('c23_bank', 184, 104, p => {
    p.cast(10, 100, 164, 5);
    const stone = '#c8c0b0';
    p.wall(stone, 12, 36, 160, 64);
    for (let x = 20; x < 168; x += 18) p.column('#e0d8c8', x, 44, 50, 6);
    p.roof(sh(stone, -0.2), 6, 14, 172, 24, 0.12); p.R('#e0d8c8', 6, 36, 172, 4);
    p.E('#e0d8c8', 92, 26, 10, 6);
    for (let x = 26; x < 164; x += 18) { p.R('#3a3a44', x + 2, 52, 8, 30); p.R('#5a6a7a', x + 3, 53, 6, 28); }
    p.R('#3a2a2a', 78, 62, 28, 38); p.door(80, 64, 24, 36, '#4a3a2a');
    p.L('#8a6a4a', 76, 64, 108, 92, 3); p.L('#8a6a4a', 108, 64, 76, 92, 3);   // planks nailed across
    p.R('#f4f1e8', 84, 74, 16, 8); p.R('#22202e', 86, 77, 12, 2);   // a notice: closed
    p.steps('#b0a898', 76, 99, 32);
  });

  // A soup kitchen: a plain storefront and a sign for free soup.
  T('c23_soup', 152, 100, p => {
    p.cast(8, 96, 136, 5);
    p.bricks('#8a6a5a', 8, 30, 136, 66); p.R('#4a4440', 6, 26, 140, 6);
    p.block('#e8e0d0', 30, 34, 92, 14); for (let x = 36; x < 116; x += 8) p.R('#3a3a44', x, 39, 5, 4);
    for (const x of [16, 112]) { p.R('#3a2a2a', x, 54, 26, 24); p.R('#c8b88a', x + 2, 56, 22, 20); p.A('#ffd080', 0.25, x + 2, 56, 22, 20); }
    p.door(62, 56, 28, 40, '#5a4a3a'); p.A('#ffd080', 0.3, 64, 58, 24, 38);
    p.E('#e8e0d0', 76, 92, 10, 3); p.E('#8a7a6a', 76, 90, 7, 3);   // a soup pot by the door
    p.E('#c8c8c8', 76, 84, 8, 4, 0.35); p.E('#c8c8c8', 72, 76, 6, 4, 0.25);   // steam
  });

  // A steel crane on a New Deal building site.
  T('c23_crane', 56, 120, p => {
    p.E('#1a0c2a', 30, 116, 22, 3, 0.3);
    p.block('#5a5a62', 14, 100, 28, 16); p.block('#e8a040', 18, 90, 20, 12); p.R('#3a3a44', 22, 93, 6, 5);
    for (let y = 10; y < 92; y += 1) { p.R('#c8902a', 24, y, 1, 1); p.R('#c8902a', 32, y, 1, 1); if (y % 8 === 2) p.L('#a8781a', 24, y, 32, y + 7); }
    p.R('#c8902a', 4, 8, 52, 2); p.R('#c8902a', 4, 14, 52, 2); for (let x = 4; x < 54; x += 6) p.L('#a8781a', x, 9, x + 6, 14);
    p.R('#3a3a44', 50, 16, 1, 40); p.R('#22202e', 48, 56, 5, 3);
    p.block('#5a5a62', 4, 16, 10, 8);
  });

  // A shack of scrap boards and tin, from the camps of the jobless.
  T('c23_shack', 56, 48, p => {
    p.cast(4, 44, 48, 4);
    for (let x = 6; x < 50; x += 5) { const c = ['#7a6a5a', '#8a7a62', '#6a5a4a', '#9a8a70'][(x / 5 | 0) % 4]; p.R(c, x, 18, 5, 26); p.R(sh(c, 0.6), x, 18, 1, 26); }
    for (let j = 0; j < 9; j++) p.R(sh('#8a8a92', 0.6 - j / 7), 2 + j, 10 + j, 52 - j * 2, 1);
    for (let x = 6; x < 50; x += 8) p.R('#5a5a62', x, 10, 1, 9);
    p.R('#2a2222', 22, 28, 12, 16); p.R('#5a4a3a', 23, 29, 10, 15);
    p.L('#8a6a4a', 10, 24, 18, 30, 2);
  });

  T('c23_beams', 48, 28, p => {
    p.E('#1a0c2a', 26, 25, 21, 3, 0.25);
    for (const [x, y] of [[4, 16], [8, 10], [6, 4]]) { p.block('#7a4a3a', x, y, 38, 6); p.R('#5a3028', x, y + 2, 38, 2); for (let i = x + 3; i < x + 36; i += 6) p.R('#c8a080', i, y + 1, 1, 1); }
  });
  T('c23_fire', 28, 20, p => {
    p.E('#ff8a3a', 14, 10, 14, 9, 0.2); p.block('#4a4a52', 8, 8, 12, 10); p.R('#6a6a72', 8, 11, 12, 1);
    p.E('#ff8a3a', 14, 7, 4, 4); p.E('#ffd060', 14, 7, 2, 3); p.R('#fff4c0', 13, 6, 1, 2);
  });
}

// ---------------------------------------------------------------- the City of Banners, 1930s

const SLAB = '#8a8a8e', BLACK = '#1e1c22';
// a tall banner with an emblem: an eye in a ring, the strongman's sign (made up for this game)
function banner(p, x, y, w, h) {
  p.R(BANNER, x, y, w, h); p.R(sh(BANNER, 0.6), x, y, 2, h); p.R(sh(BANNER, -0.8), x + w - 2, y, 2, h);
  p.R(BLACK, x, y, w, 2); for (let i = 0; i < w; i += 4) p.R(BLACK, x + i, y + h, 2, 3);
  const cx = x + w / 2, cy = y + h * 0.4, r = Math.min(w, h) * 0.3;
  p.E(BLACK, cx, cy, r, r); p.E('#f0ece0', cx, cy, r - 2, r - 2); p.E(BLACK, cx, cy, r * 0.6, r * 0.35); p.E('#f0ece0', cx, cy, r * 0.22, r * 0.22);
}

function paintBanners(T) {
  // The ministry: a cliff of stone with giant columns and giant banners.
  T('c23_ministry', 248, 164, p => {
    p.cast(10, 160, 228, 6);
    p.wall(SLAB, 10, 40, 228, 120);
    for (let x = 18; x < 232; x += 22) p.column('#a8a8ac', x, 50, 104, 10);
    p.R('#a8a8ac', 6, 32, 236, 10); p.R(sh(SLAB, -0.8), 6, 42, 236, 3);
    for (const x of [40, 106, 172]) banner(p, x, 46, 36, 86);
    p.R(BLACK, 98, 120, 52, 40); p.door(104, 124, 40, 36, '#2a2a30');
    p.block('#a8a8ac', 92, 6, 64, 28); p.E(BLACK, 124, 18, 9, 9); p.E('#f0ece0', 124, 18, 7, 7); p.E(BLACK, 124, 18, 4, 2.5);
    p.steps('#9a9a9e', 94, 159, 60);
  });

  // A huge statue of no one in particular, on a plinth.
  T('c23_plinth', 48, 72, p => {
    p.E('#1a0c2a', 26, 69, 20, 3, 0.3);
    p.block('#7a7a7e', 6, 44, 36, 26); p.R('#9a9a9e', 4, 42, 40, 3);
    const b = '#4a4a52';
    p.R(b, 18, 22, 12, 20); p.R(b, 16, 36, 6, 7); p.R(b, 26, 36, 6, 7); p.E(b, 24, 16, 5, 6); p.R(sh(b, 1), 18, 22, 2, 20);
    p.L(b, 29, 24, 38, 8, 3); p.E(b, 38, 7, 3, 3);   // a raised arm
  });
  // A printing press turning out propaganda.
  T('c23_press', 48, 44, p => {
    p.E('#1a0c2a', 26, 41, 21, 3, 0.25); p.block('#3a3a42', 4, 18, 40, 22); p.E('#5a5a62', 14, 18, 8, 8); p.E('#22222a', 14, 18, 4, 4);
    p.block('#5a5a62', 26, 10, 14, 10);
    for (let i = 0; i < 4; i++) { p.R('#f4ecd8', 28 - i * 2, 34 - i * 3, 14, 4); p.R(BANNER, 30 - i * 2, 35 - i * 3, 8, 1); }
  });
  T('c23_speaker', 16, 50, p => {
    p.E('#1a0c2a', 10, 47, 6, 2, 0.3); p.R('#3a3a42', 7, 10, 2, 37); p.R('#6a6a72', 7, 10, 1, 37);
    for (const [x, d] of [[2, -1], [10, 1]]) { for (let j = 0; j < 6; j++) p.R(sh('#8a8a92', 0.5 - j / 6), x + (d > 0 ? j * 0 : 0), 4 + j - (d < 0 ? 0 : 0), 4 + j * 0.5, 1); }
    p.block('#6a6a72', 1, 4, 6, 6); p.block('#6a6a72', 9, 4, 6, 6); p.E('#22222a', 3, 7, 1.5, 2); p.E('#22222a', 13, 7, 1.5, 2);
  });
  T('c23_torn', 30, 16, p => { for (const [x, y] of [[2, 3], [14, 6]]) { p.A('#1a0c2a', 0.25, x + 1, y + 1, 11, 8); p.R(BANNER, x, y, 11, 8); p.R('#f0ece0', x + 3, y + 2, 5, 4); p.R(BLACK, x + 4, y + 3, 3, 2); p.L('#3a3a42', x + 8, y, x + 11, y + 7); } }, true);
}

// ---------------------------------------------------------------- co-op markers, carried things, small things

function paintSmall(scene) {
  const T = (k, w, h, f, n) => tex(scene, k, w, h, f, n);
  T('c23_goal', 13, 11, ({ R }) => {
    R('#ffd75e', 0, 4, 7, 3);
    for (let c = 6; c <= 12; c++) { const h = 12 - c; R('#ffd75e', c, 5 - h, 1, 2 * h + 1); }
    R('#fff2b0', 1, 5, 9, 1);
  });
  T('c23_records', 14, 14, p => { p.E('#1a1a22', 7, 7, 6.5, 6.5); for (const r of [5, 3.5]) p.E('#2a2a34', 7, 7, r, r); p.E('#e8402c', 7, 7, 2, 2); p.R('#6a6a7a', 3, 4, 2, 1); });
  T('c23_grain', 14, 14, p => { p.E('#c8a060', 7, 9, 6, 5); p.R('#c8a060', 3, 4, 8, 6); p.R('#8a6a3a', 5, 2, 4, 2); p.R(sh('#c8a060', 0.9), 4, 5, 2, 6); p.R('#e8d8a0', 6, 3, 2, 1); });

  // ejido: the survey pole, the stakes waiting and planted
  T('c23_hold_ejido', 20, 40, p => {
    p.E('#1a0c2a', 11, 38, 8, 2, 0.3); p.L('#6a4a2a', 3, 38, 10, 16); p.L('#6a4a2a', 17, 38, 10, 16); p.L('#6a4a2a', 10, 38, 10, 16);
    for (let y = 2; y < 18; y += 4) p.R(y % 8 ? '#c8262c' : '#f4f1e8', 9, y, 2, 4);
    p.block('#8a8a92', 7, 14, 6, 4);
  });
  T('c23_tgt_ejido', 14, 22, p => { p.E('#ffe6a8', 7, 19, 6, 2.5, 0.35); p.R('#ffe6a8', 6, 4, 2, 15); p.R('#ffe6a8', 8, 4, 5, 4); }, true);
  T('c23_tgtok_ejido', 14, 22, p => { p.E('#1a0c2a', 7, 20, 5, 1.5, 0.3); p.R('#8a6a3a', 6, 4, 2, 16); p.R('#c8262c', 8, 4, 5, 4); p.R('#f4f1e8', 8, 5, 5, 1); });
  // meeting: the lamp in the teahouse window, the delegates
  T('c23_hold_meeting', 18, 28, p => {
    p.E('#ffcf70', 9, 9, 9, 9, 0.2); p.block('#5a3a22', 3, 18, 12, 4); p.R('#5a3a22', 5, 22, 2, 6); p.R('#5a3a22', 11, 22, 2, 6);
    p.R('#3a2a1a', 6, 15, 6, 3); p.E('#ffd080', 9, 10, 3.5, 4.5, 0.9); p.R('#fff4c0', 8, 8, 2, 4); p.R('#3a2a1a', 7, 4, 4, 2);
  });
  T('c23_tgt_meeting', 16, 30, p => {
    p.E('#ffe6a8', 8, 27, 6, 2.5, 0.35); p.R('#2a3a5a', 4, 10, 8, 16); p.E('#eca97c', 8, 7, 3.5, 3.5); p.R('#22202e', 4, 3, 8, 3); p.R('#f4ecd8', 11, 14, 3, 4);
  });
  T('c23_tgtok_meeting', 16, 10, p => { p.A('#f4ecd8', 0.8, 3, 3, 4, 3); p.A('#f4ecd8', 0.8, 9, 5, 4, 3); }, true);
  // crane: the brake lever, the empty and placed beam spots
  T('c23_hold_crane', 18, 26, p => {
    p.E('#1a0c2a', 10, 24, 7, 2, 0.3); p.block('#5a5a62', 2, 12, 14, 12); p.R('#e8a040', 3, 13, 12, 2);
    p.L('#3a3a42', 9, 12, 13, 2, 2); p.E('#c8262c', 13, 2, 2.5, 2.5);
  });
  T('c23_tgt_crane', 30, 14, p => { p.A('#ffe6a8', 0.25, 2, 4, 26, 6); p.R('#ffe6a8', 2, 4, 26, 1); p.R('#ffe6a8', 2, 9, 26, 1); p.R('#ffe6a8', 2, 4, 1, 6); p.R('#ffe6a8', 27, 4, 1, 6); }, true);
  T('c23_tgtok_crane', 30, 14, p => { p.E('#1a0c2a', 15, 11, 14, 2, 0.3); p.block('#7a4a3a', 2, 4, 26, 6); p.R('#5a3028', 2, 6, 26, 2); for (let x = 4; x < 27; x += 5) p.R('#c8a080', x, 5, 1, 1); });

  // things for the three games
  T('c23_chassis', 44, 22, p => {
    p.R('#1a1a22', 4, 10, 36, 7); p.R('#1a1a22', 12, 2, 18, 9); p.R('#5a7a9a', 14, 4, 6, 5); p.R('#3a3a44', 2, 15, 40, 3); p.R(sh('#1a1a22', 1.2), 12, 2, 18, 1);
    for (const x of [10, 34]) { p.E('#111118', x, 18, 4, 4); p.E('#6a6a76', x, 18, 1.5, 1.5); }
  });
  T('c23_peak', 44, 30, p => { for (let j = 0; j < 30; j++) { const half = j * 0.7; p.R(sh('#6a7a6a', -j / 40), 22 - half, j, half * 2 + 1, 1); } for (let j = 0; j < 8; j++) p.R('#e8eef4', 22 - j * 0.7, j, j * 1.4 + 1, 1); }, true);
  T('c23_village', 26, 20, p => { p.E('#1a0c2a', 13, 18, 11, 2, 0.3); p.wall('#b8946a', 3, 8, 20, 10); for (let j = 0; j < 7; j++) p.R(sh('#c8a860', 0.6 - j / 6), 2 + j * 0.5, 2 + j, 22 - j, 1); p.R('#3a2418', 11, 11, 4, 7); p.E('#c8c8c8', 20, 1, 3, 2, 0.5); });
  T('c23_river', 120, 12, p => { p.R('#3a6a8a', 0, 2, 120, 8); for (let i = 0; i < 14; i++) p.R('#a8d0e8', hash(i, 1) * 110, 3 + hash(i, 2) * 6, 7, 1); p.R('#5a4a3a', 0, 0, 120, 2); p.R('#5a4a3a', 0, 10, 120, 2); }, true);
  T('c23_patrol', 26, 22, p => {
    p.E('#1a0c2a', 13, 20, 11, 2, 0.3);
    for (const x of [5, 13, 21]) { p.R('#4a5a6a', x - 2, 8, 5, 9); p.E('#eca97c', x, 6, 2, 2); p.R('#3a4a5a', x - 2, 3, 5, 2); p.R('#8a94a0', x + 2, 2, 1, 8); }
  });

  // boss bullets
  T('c23_b_leaflet', 10, 8, p => { p.R('#f4ecd8', 1, 1, 8, 6); p.R(BANNER, 2, 2, 6, 1); p.R('#4a4a5a', 2, 4, 5, 1); });
  T('c23_b_banner', 8, 14, p => { p.R(BANNER, 1, 1, 6, 12); p.E('#f0ece0', 4, 5, 2, 2); p.E(BLACK, 4, 5, 1, 1); });
  T('c23_b_eye', 11, 11, p => { p.E('#fff4c0', 5.5, 5.5, 5, 5, 0.5); p.E('#f0ece0', 5.5, 5.5, 4, 2.6); p.E(BLACK, 5.5, 5.5, 1.6, 1.6); });
  T('c23_b_static', 10, 10, p => { p.L('#9ae8ff', 0, 5, 3, 1); p.L('#9ae8ff', 3, 1, 6, 9); p.L('#9ae8ff', 6, 9, 9, 4); p.R('#ffffff', 5, 5, 1, 1); });

  // The Architect of Order: a strongman's tower of loudspeakers, banners and a searchlight eye.
  T('c23_architect', 68, 66, p => {
    p.E('#1a0c2a', 34, 62, 30, 4, 0.35);
    p.block('#4a4a52', 18, 40, 32, 22); for (let x = 20; x < 48; x += 6) p.column('#6a6a72', x, 42, 18, 3);
    banner(p, 4, 18, 12, 34); banner(p, 52, 18, 12, 34);
    p.block('#5a5a62', 22, 14, 24, 28);
    p.E('#fff4c0', 34, 26, 16, 12, 0.18); p.E('#f0ece0', 34, 26, 9, 6); p.E(BLACK, 34, 26, 4, 4); p.E('#ff3a3a', 34, 26, 1.6, 1.6);
    for (const [x, d] of [[16, -1], [52, 1]]) { p.block('#6a6a72', x - 5, 4, 10, 9); p.E('#22222a', x + d * 3, 8, 2.5, 3); }
    p.R('#3a3a42', 32, 0, 4, 14); p.E('#e8c060', 34, 1, 3, 2);
    for (let x = 20; x < 48; x += 4) p.R('#e8c060', x, 40, 2, 2);
  });
}

// ---------------------------------------------------------------- minigame backdrops

// [top of sky, bottom of sky, what stands on the skyline, sun or moon colour]
const BACKS = {
  line: ['#2a2238', '#6a4a3a', 'factory', '#ffb060'],
  demands: ['#e89850', '#f4d8a0', 'pueblo', '#fff0b0'],
  soviet: ['#3a4a6a', '#a8b8d0', 'domes', '#f0f4ff'],
  march: ['#4a5a6a', '#b8a888', 'peaks', '#ffe0a0'],
  budget: ['#4a4a52', '#8a8a8e', 'city', '#e0e0d8'],
  poster: ['#100c18', '#3a1a22', 'towers', '#ff4a3a'],
};

function paintBacks(scene) {
  Object.entries(BACKS).forEach(([key, [top, bot, kind, sun]]) => tex(scene, 'c23_bg_' + key, 396, 218, p => {
    const { R, E, A, L } = p, a = rgb(top), b = rgb(bot);
    for (let y = 0; y < 218; y += 2) { const t = y / 218; R(hexOf(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t), 0, y, 396, 2); }
    for (let r = 40; r > 8; r -= 6) E(sun, 320, 50, r, r, 0.07);
    E(sun, 320, 50, 12, 12, 0.85);
    // three layers of distance: the far one pale and hazy, the near one dark
    const far = hexOf(...rgb(bot).map(v => v * 0.75)), mid = hexOf(...rgb(bot).map(v => v * 0.45)), near = hexOf(...rgb(top).map(v => v * 0.35));
    for (let x = 0; x < 396; x += 2) R(far, x, 140 + Math.round(8 * Math.sin(x / 41) + 4 * Math.sin(x / 11)), 2, 80);
    for (let i = 0; i < 13; i++) {
      const x = i * 32 - 10, h = 22 + hash(i, 7) * 34;
      if (kind === 'peaks') { for (let j = 0; j < h + 20; j++) R(mid, x + 16 - j * 0.8, 170 - h - 20 + j, j * 1.6 + 1, 1); continue; }
      if (kind === 'pueblo') { R(mid, x, 168 - h * 0.5, 28, h * 0.5 + 10); for (let k = x + 2; k < x + 26; k += 6) R(sh(mid, -1), k, 170 - h * 0.5, 2, 2); continue; }
      R(mid, x, 168 - h, 26, h + 10);
      if (kind === 'domes' && i % 3 === 1) { p.dome(mid, x + 13, 168 - h, 10); }
      if (kind === 'factory' && i % 2) { R(mid, x + 8, 168 - h - 40, 6, 40); for (let s = 0; s < 4; s++) E('#8a8494', x + 14 + s * 8, 168 - h - 46 - s * 6, 8 + s * 3, 5 + s, 0.35 - s * 0.06); }
      if (kind === 'towers' && i % 4 === 2) { R(mid, x + 6, 168 - h - 50, 14, 50); E('#ff4a3a', x + 13, 168 - h - 54, 4, 4); }
      for (let y = 174 - h; y < 166; y += 9) A('#ffd58a', kind === 'budget' ? 0.15 : 0.5, x + 5 + (i % 2) * 10, y, 3, 4);
    }
    R(near, 0, 178, 396, 40);
    if (kind === 'line') for (let x = 0; x < 396; x += 22) { R('#1a1420', x, 160, 4, 18); L('#3a3040', x + 2, 160, x + 24, 160, 2); }
    if (kind === 'march') for (let x = 0; x < 396; x += 14) { const y = 178 + Math.round(3 * Math.sin(x / 9)); R('#2a3a2a', x, y - 4, 2, 6); }
    if (kind === 'poster') for (const x of [60, 200, 340]) { A('#fff4c0', 0.08, x - 30, 0, 60, 178); }
    A('#08060e', 0.42, 0, 0, 396, 218);
  }, true));
}

// ---------------------------------------------------------------- people

const W_ = '#f1ece0', GOLDC = '#e8b84a', INK = '#22202e';
// a soft hat with a brim (a fedora, a boater, a cap with a peak)
const brim = (col, band, wide) => (P, E, o, back, k) => {
  E(col, 11.5, 6, 5.4, 4, false, 9); P(col, wide ? 3 : 5, 8, wide ? 18 : 14, 2); P(sh(col, 0.8), wide ? 3 : 5, 8, wide ? 18 : 14, 1, true);
  if (band) P(band, 7, 6, 10, 1, true); k.locks();
};
// the high crowned, very wide straw hat of the Mexican countryside
const sombrero = (col, band) => (P, E, o, back, k) => {
  E(col, 11.5, 4, 4, 4, false, 7); P(col, 1, 8, 22, 2); P(sh(col, 0.8), 1, 8, 22, 1, true); P(sh(col, -0.8), 1, 9, 22, 1, true);
  if (band) P(band, 8, 6, 8, 1, true); k.locks();
};
// a cloche, the close bell-shaped hat of the 1920s
const cloche = col => (P, E, o, back, k) => { E(col, 11.5, 6, 6, 5, false, 9); P(sh(col, 0.8), 7, 3, 6, 1, true); P(sh(col, -0.9), 6, 9, 12, 1, true); };

export const CAST = {
  // New York in the 1920s
  c23_host: { skin: 'fair', tunic: '#3a3a52', legs: '#22202e', hat: 'bald', collar: W_, vest: '#8a2a3a', item: 'scroll' },
  c23_jazz: { skin: 'dark', tunic: '#2a2a3a', legs: '#22202e', hat: brim('#3a3a44', '#c8262c'), collar: W_, item: (P, E, o, ra, { tone }) => { P(GOLDC, ra + 1, 18, 7, 2); P(sh(GOLDC, 1), ra + 1, 18, 7, 1, true); E(GOLDC, ra + 8, 19, 2, 2.4); } },
  c23_flapper: { skin: 'fair', robe: '#2fa89a', hat: cloche('#22202e'), collar: '#f4d03f', sash: '#f4d03f' },
  c23_painter: { skin: 'pale', tunic: '#5a3a5a', legs: '#3a3a44', hat: 'bald', beard: '#5a3a22', sash: '#c8262c', item: 'brush' },
  c23_ford: { skin: 'fair', tunic: '#4a5a7a', legs: '#3a3a44', hat: 'cap', hatCol: '#3a3a44', sash: '#6a4a2a', item: 'hammer' },
  c23_senator: { skin: 'pale', tunic: '#2a2a34', legs: '#2a2a34', hat: brim('#22202e'), moustache: '#8a8a8a', collar: W_, item: 'book' },
  c23_usher: { skin: 'tan', tunic: '#8a1e2a', legs: '#22202e', hat: 'cap', hatCol: '#8a1e2a', trim: GOLDC, collar: GOLDC },
  c23_dancer: { skin: 'brown', robe: '#e8c060', hat: cloche('#8a1e2a'), sash: '#22202e' },
  c23_clerk: { skin: 'fair', tunic: '#5a5a62', legs: '#3a3a44', hat: brim('#c8b080', '#22202e'), collar: W_, item: 'book' },
  // Mexico, 1910s
  c23_zapatista: { skin: 'tan', tunic: W_, legs: W_, hat: sombrero('#c8a860', '#5a3a22'), moustache: '#1a1418', sash: '#c8262c', item: 'musket' },
  c23_printer: { skin: 'tan', tunic: '#5a4a3a', legs: '#3a3a44', hat: 'cap', hatCol: '#3a3a44', moustache: '#1a1418', sash: '#22202e', item: 'scroll' },
  c23_soldadera: { skin: 'tan', robe: '#7a4a3a', top: W_, hat: 'longhair', sash: '#3a2a22', item: 'musket' },
  c23_officer: { skin: 'tan', tunic: '#6a6a48', legs: '#5a5434', hat: brim('#6a6a48', '#3a2a22'), moustache: '#1a1418', boots: '#2a1c18', item: 'sword' },
  c23_muralist: { skin: 'tan', tunic: '#3a5a7a', legs: '#4a3a30', hat: brim('#5a4a3a'), sash: '#d8a040', item: 'brush' },
  c23_agrarian: { skin: 'tan', tunic: '#2a2a34', legs: '#3a3a44', hat: brim('#3a3a44'), moustache: '#1a1418', collar: W_, item: 'scroll' },
  c23_singer: { skin: 'tan', tunic: '#22202e', legs: '#22202e', hat: sombrero('#22202e', GOLDC), trim: GOLDC, moustache: '#1a1418' },
  c23_rider: { skin: 'tan', tunic: '#8a6a4a', legs: '#5a4a3a', hat: sombrero('#a88a5a'), sash: '#22202e', item: 'musket' },
  c23_campesino: { skin: 'brown', tunic: W_, legs: W_, hat: sombrero('#d8c080'), item: 'staff' },
  // Russia, 1917 to the 1930s
  c23_queue: { skin: 'pale', robe: '#4a4a5a', hat: 'hood', hatCol: '#8a5a4a', sash: '#3a2a22' },
  c23_minister: { skin: 'pale', tunic: '#22202e', legs: '#2a2a34', hat: 'bald', moustache: '#5a3a22', collar: W_, item: 'scroll' },
  c23_bolshevik: { skin: 'fair', tunic: '#3a3a3a', legs: '#2a2a34', hat: 'cap', hatCol: '#22202e', beard: '#3a2a22', sash: BANNER, item: 'scroll' },
  c23_redarmy: { skin: 'fair', tunic: '#6a6a4a', legs: '#5a5a3a', hat: 'fur', hatCol: '#5a5a4a', boots: '#2a1c18', sash: BANNER, item: 'musket' },
  c23_nep: { skin: 'fair', tunic: '#7a5a3a', legs: '#4a4a5a', hat: 'fur', hatCol: '#5a3a2a', beard: '#8a6a3a', item: 'tray' },
  c23_clerk_ru: null,
  c23_teacher: { skin: 'pale', robe: '#3a4a5a', top: W_, hat: 'hood', hatCol: '#c8262c', item: 'book' },
  c23_babushka: { skin: 'pale', robe: '#5a3a3a', hat: 'hood', hatCol: '#d8b04a', sash: '#3a2a22' },
  c23_redguard: { skin: 'fair', tunic: '#3a3a3a', legs: '#2a2a34', hat: 'cap', hatCol: '#22202e', sash: BANNER, item: 'musket' },
  // China
  c23_student: { skin: 'fair', tunic: '#2a3a5a', legs: '#2a3a5a', hat: 'cap', hatCol: '#22202e', collar: W_, item: 'scroll' },
  c23_guard: { skin: 'fair', tunic: '#5a5a48', legs: '#4a4a3a', hat: 'cap', hatCol: '#5a5a48', boots: '#2a1c18', item: 'musket' },
  c23_merchant: { skin: 'fair', robe: '#2f5a5a', vest: '#22202e', hat: 'cap', hatCol: '#22202e', item: 'tray' },
  c23_peasant: { skin: 'tan', tunic: '#3a5a7a', legs: '#3a4a6a', hat: 'kasa', hatCol: '#c8a860', item: 'staff' },
  c23_li: { skin: 'fair', robe: '#3a3a44', hat: 'bald', moustache: '#22202e', collar: W_, item: 'book' },
  c23_cadet: { skin: 'fair', tunic: '#5a6a4a', legs: '#4a5a3a', hat: 'cap', hatCol: '#5a6a4a', boots: '#2a1c18', item: 'musket' },
  c23_veteran: { skin: 'tan', tunic: '#5a6a6a', legs: '#4a5a5a', hat: 'cap', hatCol: '#5a6a6a', sash: BANNER, item: 'staff' },
  c23_marcher: { skin: 'fair', tunic: '#2a3a5a', legs: '#2a3a5a', hat: 'cap', hatCol: '#22202e', sash: W_ },
  c23_coolie: { skin: 'tan', tunic: '#6a7a8a', legs: '#4a5a6a', hat: 'kasa', hatCol: '#b8986a', item: 'staff' },
  // The Depression
  c23_broker: { skin: 'pale', tunic: '#2a2a34', legs: '#2a2a34', hat: brim('#22202e'), collar: W_, item: 'scroll' },
  c23_farmer: { skin: 'fair', tunic: '#5a6a8a', legs: '#4a5a7a', hat: brim('#a8905a', null, true), item: 'staff' },
  c23_german: { skin: 'pale', tunic: '#4a4a44', legs: '#3a3a3a', hat: 'cap', hatCol: '#3a3a3a', moustache: '#5a3a22' },
  c23_grower: { skin: 'tan', tunic: W_, legs: '#5a4a3a', hat: brim('#d8c080', '#5a3a22', true), moustache: '#1a1418', item: 'tray' },
  c23_swede: { skin: 'pale', tunic: '#2a3a5a', legs: '#2a2a34', hat: 'bald', beard: '#d8c890', collar: W_, item: 'book' },
  c23_mayor: { skin: 'fair', tunic: '#3a3a44', legs: '#2a2a34', hat: brim('#3a3a44'), moustache: '#5a5a5a', collar: W_, sash: GOLDC },
  c23_foreman: { skin: 'tan', tunic: '#7a6a4a', legs: '#3a4a6a', hat: 'helmet', hatCol: '#c8a040', item: 'hammer' },
  c23_kid: { skin: 'fair', tunic: '#6a5a4a', legs: '#4a4a52', hat: 'cap', hatCol: '#5a5a62', item: 'scroll' },
  c23_jobless: { skin: 'fair', tunic: '#4a4a52', legs: '#3a3a42', hat: brim('#3a3a42') },
  // The City of Banners, 1930s
  c23_reporter: { skin: 'fair', tunic: '#8a7a5a', legs: '#4a4a52', hat: brim('#6a5a4a', '#22202e'), collar: W_, item: 'book' },
  c23_italian: { skin: 'tan', tunic: '#5a5a48', legs: '#4a4a3a', hat: 'cap', hatCol: '#3a3a3a', moustache: '#1a1418', item: 'staff' },
  c23_germanshop: { skin: 'pale', tunic: '#5a4a3a', legs: '#3a3a44', hat: 'bald', beard: '#3a2a22', collar: W_, vest: '#3a3a44', item: 'book' },
  c23_spanish: { skin: 'tan', robe: '#3a3a4a', hat: 'hood', hatCol: '#22202e', sash: '#7a3a2a' },
  c23_japanese: { skin: 'fair', tunic: '#6a6a48', legs: '#5a5a3a', hat: 'cap', hatCol: '#6a6a48', boots: '#2a1c18', item: 'sword' },
  c23_soviet: { skin: 'fair', tunic: '#6a6a5a', legs: '#4a4a44', hat: 'cap', hatCol: '#4a4a44', collar: BANNER, item: 'scroll' },
  c23_brazil: { skin: 'tan', tunic: '#2a2a34', legs: '#2a2a34', hat: brim('#e8dcc0', '#22202e'), collar: W_, item: 'book' },
  c23_argentine: { skin: 'tan', tunic: '#5a6a8a', legs: '#3a3a44', hat: 'cap', hatCol: '#3a3a44', moustache: '#1a1418', item: 'hammer' },
  c23_citizen: { skin: 'fair', tunic: '#4a4a52', legs: '#3a3a42', hat: 'cap', hatCol: '#3a3a42', sash: BANNER },
};
// Walking figures that match the dialogue faces (sex, age, skin, headwear).
Object.assign(CAST, {
  c23_liftoperator: { skin: 'dark', tunic: '#3a4a7a', legs: '#3a3a44', hat: 'cap', hatCol: '#3a4a7a', trim: '#ffd25a', sash: '#ffd25a' },
  c23_moscowshopclerk: { skin: 'fair', robe: '#5a5a62', hat: 'longhair', hair: '#c89a4a', collar: '#f4f1e8' },
  c23_motherofthree: { skin: 'tan', robe: '#8a6a7a', hat: 'scarf', hatCol: '#5a3a22', vest: '#d8c8b0', item: 'tray' },
  c23_bandleader: { skin: 'dark', tunic: '#f4f1e8', legs: '#3a3a44', hat: 'default', old: true, vest: '#22202e' },
  c23_coastalmerchant: { ...CAST.c23_merchant, old: true },
  c23_studentwriter: { skin: 'fair', robe: '#8ab0c8', hat: 'longhair', hair: '#1a1018', item: 'scroll' },
  c23_planner: { skin: 'fair', tunic: '#6a6a5a', legs: '#4a4a44', hat: 'bald', collar: '#f4f1e8', item: 'scroll' },
  c23_oldprinter: { ...CAST.c23_printer, old: true },
  c23_estateworker: { ...CAST.c23_campesino, old: true },
  c23_staffofficer: { ...CAST.c23_officer, old: true },
  c23_kid: { ...CAST.c23_kid, kid: true },
  c23_veteran: { ...CAST.c23_veteran, old: true },
  c23_mayor: { ...CAST.c23_mayor, old: true },
  c23_babushka: { ...CAST.c23_babushka, old: true }
});
delete CAST.c23_clerk_ru;

// The Depression's people keep a little less colour, like the street they stand in.
const GREY = ['c23_broker', 'c23_farmer', 'c23_german', 'c23_grower', 'c23_swede', 'c23_mayor', 'c23_foreman', 'c23_kid', 'c23_jobless'];


// Street clutter: the small things that make a street feel lived in.
function paintClutter(T) {
  const WOOD = '#8a6040', TIN = '#6a7078';
  const crate = (p, x, y, w, h, col = WOOD) => {
    p.block(col, x, y, w, h);
    for (let i = x + 3; i < x + w - 1; i += 4) p.R(sh(col, -0.7), i, y + 1, 1, h - 2);
    p.L(sh(col, -1), x + 1, y + 1, x + w - 2, y + h - 2); p.R(sh(col, 0.9), x + 1, y + 1, w - 2, 1);
  };
  T('c23_crates', 22, 22, p => { crate(p, 1, 9, 12, 12); crate(p, 12, 12, 9, 9, sh(WOOD, -0.4)); crate(p, 3, 1, 10, 9, sh(WOOD, 0.3)); });
  T('c23_barrel', 12, 16, p => { p.block('#6a4428', 1, 2, 10, 13); p.E('#7a5030', 6, 2, 5, 2); p.E('#3a2414', 6, 2, 3.5, 1); for (const y of [5, 11]) p.R('#3a3a42', 1, y, 10, 1); p.R('#9a7050', 2, 4, 1, 9); });
  T('c23_bin', 10, 14, p => { p.block(TIN, 1, 3, 8, 10); for (let x = 2; x < 9; x += 2) p.R(sh(TIN, -0.6), x, 4, 1, 8); p.E(sh(TIN, 0.6), 5, 3, 4.5, 1.5); p.R('#3a3e44', 4, 0, 2, 2); p.R('#e8e4d8', 6, 2, 2, 1); });
  T('c23_bundle', 14, 9, p => { p.block('#d8d2c0', 1, 2, 12, 6); p.R('#a8a290', 1, 4, 12, 1); p.R('#5a4a3a', 6, 1, 1, 8); p.R('#5a4a3a', 1, 5, 12, 1); for (let x = 2; x < 12; x += 3) p.R('#4a4a52', x, 2, 2, 1); });
  T('c23_mailbox', 10, 20, p => { p.R('#1e3a2a', 4, 12, 2, 8); p.block('#2a5a3a', 1, 3, 8, 10); p.E('#2a5a3a', 5, 3, 4, 2); p.R('#1a2a20', 3, 7, 4, 1); p.R('#6a9a7a', 2, 4, 1, 7); });
  T('c23_board', 16, 20, p => { p.L('#4a3020', 2, 19, 6, 1); p.L('#4a3020', 13, 19, 9, 1); p.block('#e8dcc0', 3, 3, 10, 12); p.R('#c8262c', 4, 5, 8, 2); for (let y = 9; y < 14; y += 2) p.R('#4a4a52', 5, y, 6, 1); });
  T('c23_bench', 30, 16, p => { for (const x of [3, 25]) p.R('#2a2a30', x, 8, 2, 8); p.block('#7a5030', 1, 7, 28, 3); p.block('#7a5030', 1, 1, 28, 3); p.R('#2a2a30', 3, 3, 2, 5); p.R('#2a2a30', 25, 3, 2, 5); });
  T('c23_milk', 14, 14, p => { crate(p, 1, 6, 12, 7, '#6a7078'); for (let x = 2; x < 12; x += 3) { p.R('#f4f0e8', x, 1, 2, 6); p.R('#c8c4bc', x + 1, 2, 1, 4); p.R('#c8262c', x, 0, 2, 1); } });
  T('c23_parked', 42, 26, p => {
    const { R, E } = p, col = '#2a2a38';
    R(col, 3, 12, 36, 8); p.block(col, 12, 3, 19, 10); R('#6a88a8', 14, 5, 7, 5); R('#6a88a8', 23, 5, 6, 5); R('#a8c0d8', 14, 5, 2, 1); R('#4a4a5a', 3, 12, 36, 1);
    R('#3a3a4a', 2, 18, 38, 2); R('#c8c8d0', 38, 13, 2, 3); R('#8a1a1a', 2, 14, 2, 2); R('#7a7a86', 8, 15, 26, 1);
    for (const x of [11, 31]) { E('#0c0c10', x, 21, 5, 5); E('#8a8a96', x, 21, 2.2, 2.2); }
  });
  // Mexico
  T('c23_cart', 34, 26, p => { p.L('#5a3a22', 0, 15, 10, 15, 2); p.block('#8a6040', 8, 6, 22, 9); p.R('#6a4428', 8, 11, 22, 1); for (const x of [10, 26]) p.R('#5a3a22', x, 3, 2, 4); p.E('#c8b070', 19, 5, 9, 3); p.E('#d8c080', 18, 4, 6, 1.5); for (let a = 0; a < 6.3; a += 0.8) p.L('#4a3020', 20, 19, 20 + Math.cos(a) * 6, 19 + Math.sin(a) * 6); p.E('#3a2414', 20, 19, 7, 7, 0.0); p.E('#4a3020', 20, 19, 2, 2); });
  T('c23_jars', 22, 16, p => { for (const [x, h, c] of [[5, 11, '#b8683a'], [12, 13, '#a85a30'], [18, 9, '#c87a48']]) { p.E(c, x, 16 - h / 2, 3.5, h / 2); p.R(sh(c, -0.8), x - 1, 16 - h - 1, 3, 2); p.R(sh(c, 0.8), x - 2, 16 - h + 2, 1, h - 4); } });
  T('c23_sacks', 22, 14, p => { for (const [x, y] of [[6, 9], [15, 9], [10, 5]]) { p.E('#c8b488', x, y, 5, 4); p.E('#e0d0a8', x - 1, y - 1, 3, 2); p.R('#8a7a58', x - 1, y - 4, 2, 1); } });
  // Russia
  T('c23_logs', 26, 14, p => { for (const [x, y] of [[5, 10], [12, 10], [19, 10], [8, 5], [15, 5], [12, 1]]) { p.E('#6a4428', x, y + 1, 3.5, 3); p.E('#c8a070', x, y + 1, 2, 2); p.R('#8a6040', x, y + 1, 1, 1); } for (let x = 1; x < 25; x += 2) p.R('#f0f4fa', x, 0, 2, 2); });
  T('c23_sled', 26, 14, p => { p.L('#3a3a42', 1, 12, 24, 12); p.L('#3a3a42', 1, 12, 0, 9); for (const x of [5, 19]) p.R('#5a3a22', x, 6, 2, 6); p.block('#8a6040', 3, 4, 20, 4); p.R('#f0f4fa', 4, 3, 18, 1); });
  // China
  T('c23_rickshaw', 34, 26, p => { p.L('#3a2414', 0, 14, 12, 14, 2); p.block('#2a2a30', 12, 4, 14, 11); p.E('#1e1e24', 19, 4, 8, 3); p.R('#a83028', 14, 9, 10, 4); for (let a = 0; a < 6.3; a += 0.7) p.L('#3a3a42', 22, 19, 22 + Math.cos(a) * 6, 19 + Math.sin(a) * 6); p.E('#2a2a30', 22, 19, 2, 2); });
  T('c23_baskets', 22, 14, p => { for (const [x, y, r] of [[6, 9, 5], [16, 10, 4], [11, 5, 4]]) { p.E('#a8844a', x, y, r, r * 0.75); for (let i = -r; i < r; i += 2) p.R('#7a5a2a', x + i, y - 1, 1, 3); p.E('#c8a060', x, y - r * 0.5, r * 0.7, 1.2); } p.E('#5a8a3a', 11, 3, 3, 1.5); });
  // City of Banners
  T('c23_sandbags', 30, 14, p => { for (let row = 0; row < 3; row++) for (let i = 0; i < 4 - (row ? 1 : 0); i++) { const x = 4 + i * 7 + row * 3, y = 11 - row * 4; p.E('#8a8068', x, y, 4, 2.5); p.E('#a89c80', x - 1, y - 1, 2, 1); } });
  T('c23_barrier', 30, 16, p => { for (const x of [3, 25]) { p.L('#3a3a42', x - 2, 15, x + 2, 3); p.L('#3a3a42', x + 2, 15, x - 2, 3); } for (let x = 1; x < 29; x++) p.R(Math.floor(x / 4) % 2 ? '#e8e4d8' : '#a81e24', x, 5, 1, 4); });
}

export function paintArt(scene) {
  for (const k in BUILDINGS) {   // the detailed buildings come first, so the older pictures of the same name are skipped
    if (scene.textures.exists(k)) continue;
    fine(scene, k, ...BUILDINGS[k]);
    if (DRAINED.includes(k)) { const t = scene.textures.get(k), c = t.getSourceImage(); fade(c.getContext('2d'), c.width, c.height, 0.5); t.refresh(); }
  }
  paintNewYork((k, w, h, f, n) => tex(scene, k, w, h, f, n));
  paintMexico((k, w, h, f, n) => tex(scene, k, w, h, f, n));
  paintRussia((k, w, h, f, n) => tex(scene, k, w, h, f, n));
  paintChina((k, w, h, f, n) => tex(scene, k, w, h, f, n));
  paintCrash(scene);
  paintBanners((k, w, h, f, n) => tex(scene, k, w, h, f, n));
  paintSmall(scene);
  paintClutter((k, w, h, f, n) => tex(scene, k, w, h, f, n));
  paintBacks(scene);
  const fresh = !scene.textures.exists('c23_host');
  paintPeople(scene, CAST);
  if (fresh) GREY.forEach(k => ['', '_w', '_u', '_uw'].forEach(suf => {
    if (!scene.textures.exists(k + suf)) return;
    const src = scene.textures.get(k + suf).getSourceImage();
    if (!src.getContext) return;
    fade(src.getContext('2d'), src.width, src.height, 0.6);
    const t = scene.textures.get(k + suf);
    if (t.refresh) t.refresh(); else t.source[0].update();
  }));
}

// Chapter 12's own painters, on top of scenery.js: the Andes, Inca fitted
// stonework, thatch, adobe and tile, the sun disk, close-up busts, and the extra
// clothes of the 1500s (helmets, ponchos). Original art, painted in code.

import { rect, poly, oval, curve, stroke, outline, rnd } from '../core/anime.js';
import { W } from './kit.js';
import { sheetOf } from './closeup.js';
import { tone, hash, sheet } from './scenery.js';

// A mountain range. pts: the ridge. snow: how far down from each peak it lies.
export function range(c, pts, foot, [shade, body, lit], { seed = 3, snow = 0, side = 1, cap = '#f4ecf4', capShade = '#a8a0c8' } = {}) {
  const ridge = x => { let i = 1; while (i < pts.length - 1 && pts[i][0] < x) i++; const [a, p] = pts[i - 1], [b, q] = pts[i]; return p + (q - p) * Math.max(0, Math.min(1, (x - a) / (b - a || 1))); };
  const top = Math.min(...pts.map(p => p[1]));
  for (let x = 0; x < W; x++) {
    const y = Math.round(ridge(x) + hash(x >> 2, seed) * 3), slope = (ridge(x + 6) - ridge(x - 6)) * side;
    rect(c, slope > 2 ? lit : slope < -2 ? shade : body, x, y, 1, foot - y);
    if (snow && y < top + snow * 2.4) { const d = Math.max(0, snow - (y - top) * 0.45) + hash(x >> 1, seed, 2) * 4; if (d > 2) rect(c, slope < -2 ? capShade : cap, x, y, 1, d); }
  }
  const r = rnd(seed * 7);
  for (let i = 0; i < 46; i++) { const x = r() * W, y = ridge(x) + 6 + r() * r() * (foot - ridge(x) - 10); stroke(c, i % 2 ? shade : lit, [[x, y], [x + (r() - 0.5) * 16, y + 6 + r() * 12]], 1); }
}

// Inca stonework: big stones of uneven size fitted without mortar, each swelling
// a little, so it has a lit edge and a dark joint. side 1: lit from the right.
export function incaWall(c, x, y, w, h, { base = '#a8786c', light = '#ffc890', dark = '#241430', seed = 2, rowH = 15, side = 1, batter = 0 } = {}) {
  c.save(); c.beginPath(); c.moveTo(x + batter, y); c.lineTo(x + w - batter, y); c.lineTo(x + w, y + h); c.lineTo(x, y + h); c.closePath(); c.clip();
  rect(c, tone(base, dark, 0.55), x, y, w, h);
  for (let j = 0, v = y + h; v > y; j++) {
    const rh = rowH * (0.75 + hash(j, 1, seed) * 0.5);
    for (let i = 0, u = x - hash(j, 2, seed) * rowH; u < x + w; i++) {
      const bw = rh * (0.9 + hash(i, j, seed) * 1.1), n = hash(i, j + 9, seed), j1 = (hash(i, j, seed + 1) - 0.5) * 3, j2 = (hash(i + 1, j, seed + 1) - 0.5) * 3;
      const col = tone(base, n > 0.5 ? light : dark, Math.abs(n - 0.5) * 0.45), y0 = v - rh, y1 = v;
      const stone = [[u + 2 + j1, y0 + 1], [u + bw - 2 + j2, y0 + 1], [u + bw - 1 + j2, y0 + 3], [u + bw - 1 - j2, y1 - 3], [u + bw - 3 - j2, y1 - 1], [u + 3 - j1, y1 - 1], [u + 1 - j1, y1 - 3], [u + 1 + j1, y0 + 3]];
      poly(c, col, stone);
      stroke(c, tone(col, light, 0.35), [[u + 3 + j1, y0 + 1.5], [u + bw - 3 + j2, y0 + 1.5]], 1);
      stroke(c, tone(col, light, 0.22), side > 0 ? [[u + bw - 2.5 + j2, y0 + 3], [u + bw - 2.5 - j2, y1 - 3]] : [[u + 2.5 + j1, y0 + 3], [u + 2.5 - j1, y1 - 3]], 1);
      stroke(c, tone(col, dark, 0.3), [[u + 3 - j1, y1 - 2], [u + bw - 3 - j2, y1 - 2]], 1);
      if (n > 0.7) rect(c, tone(col, dark, 0.3), u + bw * 0.4, y0 + rh * 0.5, 2, 1);
      u += bw;
    }
    v -= rh;
  }
  c.restore();
}

// The Inca doorway and niche: narrower at the top than at the foot.
export function trapezoid(c, x, foot, w, h, inside = '#2c1424', stone = '#c89478') {
  poly(c, stone, [[x - w / 2 - 4, foot], [x - w * 0.36 - 3, foot - h - 3], [x + w * 0.36 + 3, foot - h - 3], [x + w / 2 + 4, foot]]);
  poly(c, inside, [[x - w / 2, foot], [x - w * 0.36, foot - h], [x + w * 0.36, foot - h], [x + w / 2, foot]]);
  rect(c, tone(stone, '#ffe0b0', 0.4), x - w * 0.36 - 5, foot - h - 6, w * 0.72 + 10, 3);
}

// A steep thatched roof over a wall from x to x + w.
export function thatch(c, x, y, w, h, [deep, body, lit], seed = 5) {
  poly(c, body, [[x - 5, y], [x + w * 0.22, y - h], [x + w * 0.78, y - h], [x + w + 5, y]]);
  poly(c, deep, [[x - 5, y], [x + w * 0.22, y - h], [x + w * 0.34, y - h], [x + w * 0.2, y]]);
  const r = rnd(seed);
  for (let i = 0; i < w * h / 9; i++) { const k = r(), q = r(), a = x - 5 + (w * 0.22 + 5) * q, b = x + w + 5 - (w * 0.22 + 5) * q; rect(c, r() > 0.5 ? lit : deep, a + (b - a) * k, y - q * h, 1, 2 + r() * 3); }
  for (let i = x - 4; i < x + w + 4; i += 3) rect(c, i % 2 ? deep : body, i, y, 2, 2 + hash(i, 1, seed) * 3);
  rect(c, lit, x + w * 0.22, y - h - 1, w * 0.56, 2);
}

// A tiled roof: rows of rounded clay tiles.
export function tiles(c, x, y, w, h, col = '#a84c40', { slope = 8, lit = '#ffb080', deep = '#5c2030' } = {}) {
  poly(c, col, [[x - 4, y], [x + slope, y - h], [x + w - slope, y - h], [x + w + 4, y]]);
  c.save(); c.beginPath(); c.moveTo(x - 4, y); c.lineTo(x + slope, y - h); c.lineTo(x + w - slope, y - h); c.lineTo(x + w + 4, y); c.clip();
  for (let i = x - 6; i < x + w + 6; i += 5) { rect(c, deep, i, y - h, 1, h); rect(c, tone(col, lit, 0.4), i + 2, y - h, 1, h); }
  for (let v = y - h + 4; v < y; v += 5) for (let i = x - 6; i < x + w + 6; i += 5) rect(c, deep, i + 1, v, 3, 1);
  c.restore();
  rect(c, deep, x - 4, y, w + 8, 2); rect(c, lit, x + slope, y - h - 1, w - slope * 2, 2);
}

// The golden disk of the sun: rays, rings and a calm face of beaten gold.
export function sunDisk(c, x, y, r, tilt = 0) {
  c.save(); c.translate(x, y); c.rotate(tilt);
  for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2, R = r * (i % 2 ? 1.3 : 1.55); poly(c, i % 2 ? '#c8842c' : '#f0b438', [[Math.cos(a - 0.11) * r, Math.sin(a - 0.11) * r], [Math.cos(a) * R, Math.sin(a) * R], [Math.cos(a + 0.11) * r, Math.sin(a + 0.11) * r]]); }
  oval(c, '#7c4418', 0, 0, r + 2, r + 2); oval(c, '#e8a430', 0, 0, r, r); oval(c, '#ffcc50', r * 0.1, -r * 0.1, r * 0.88, r * 0.86); oval(c, '#c8842c', 0, 0, r * 0.66, r * 0.66); oval(c, '#f4bc44', r * 0.05, -r * 0.05, r * 0.6, r * 0.6);
  for (const q of [-1, 1]) { rect(c, '#7c4418', q * r * 0.24 - r * 0.1, -r * 0.14, r * 0.2, r * 0.09 + 1); stroke(c, '#fff0b0', [[q * r * 0.24 - r * 0.14, -r * 0.24], [q * r * 0.24 + r * 0.14, -r * 0.26]], 1); }
  stroke(c, '#7c4418', [[0, -r * 0.08], [-r * 0.06, r * 0.14], [r * 0.04, r * 0.14]], 1); rect(c, '#7c4418', -r * 0.18, r * 0.3, r * 0.36, r * 0.08 + 1);
  stroke(c, '#fff4c0', curve([[-r * 0.8, -r * 0.2], [-r * 0.5, -r * 0.7], [r * 0.2, -r * 0.86]]), 2, 1);
  c.restore();
}

// ---------------------------------------------------------------- people

// Points on a person() figure: u across, v down, in the units it is painted in.
export const on = (x, y, h, dir = 1) => (u, v) => [x + dir * u * h / 105, y + (v - 113) * h / 105];

// The high-combed steel helmet of a Spanish soldier.
export function morion(c, x, y, h, dir = 1) {
  const p = on(x, y, h, dir), P = a => a.map(([u, v]) => p(u, v));
  poly(c, '#8890a8', curve(P([[-12, 17], [-10, 6], [0, 2], [10, 6], [13, 17]]), true));
  poly(c, '#586078', curve(P([[-8, 6], [0, -5], [9, 5], [0, 3]]), true));
  stroke(c, '#1c1430', curve(P([[-19, 13], [-12, 20], [0, 19], [13, 20], [21, 12]])), Math.max(1, h / 22));
  stroke(c, '#b8c0d0', curve(P([[-19, 12], [-12, 18], [0, 17], [13, 18], [21, 11]])), Math.max(1, h / 34));
  stroke(c, '#f4f0e8', P([[5, 6], [9, 14]]), 1);
}

// A woven cloak over the shoulders with bands of pattern.
export function poncho(c, x, y, h, col, band, { dir = 1, light = 1 } = {}) {
  const p = on(x, y, h, dir), P = a => a.map(([u, v]) => p(u, v));
  poly(c, col, P([[-7, 41], [7, 41], [19, 58], [22, 76], [0, 82], [-22, 76], [-19, 58]]));
  poly(c, tone(col, '#1c1030', 0.35), P(light * dir > 0 ? [[-7, 41], [-19, 58], [-22, 76], [-8, 80], [-6, 58]] : [[7, 41], [19, 58], [22, 76], [8, 80], [6, 58]]));
  for (const [v, w, t] of [[66, 20.5, band], [71, 21.5, '#f4e4c0']]) stroke(c, t, P([[-w, v], [0, v + 5], [w, v]]), Math.max(1, h / 40));
  stroke(c, '#1c1026', P([[-22, 76], [0, 83], [22, 76]]), 1);
}

// ---------------------------------------------------------------- close-ups

export function bust(paint) {
  const k = sheet(g => paint(g, sheetOf(g, 180, 220)), 180, 220);
  outline(k.getContext('2d'), 180, 220, '#1c0c1c');
  return k;
}
export function put(c, k, x, y, { s = 1, flip = false, turn = 0 } = {}) {
  c.save(); c.imageSmoothingEnabled = false; c.translate(x + (flip ? k.width * s : 0), y); c.rotate(turn); c.scale(flip ? -s : s, s); c.drawImage(k, 0, 0); c.restore();
}

// Shoulders and a coat for a close-up, with cloth weave and a lit right side.
export function shoulders(s, col, { lit = '#ffc890', seed = 9 } = {}) {
  s(g => {
    const r = rnd(seed);
    poly(g, col, curve([[4, 220], [16, 156], [44, 122], [76, 110], [112, 108], [134, 120], [156, 148], [168, 220]], true));
    g.save(); g.globalCompositeOperation = 'source-atop';
    for (let i = 0; i < 800; i++) rect(g, r() > 0.5 ? tone(col, lit, 0.14) : tone(col, '#140820', 0.22), r() * 180, 108 + r() * 112, 2, 1);
    poly(g, tone(col, '#140820', 0.4), [[0, 100], [52, 116], [34, 220], [0, 220]]);
    stroke(g, tone(col, lit, 0.6), curve([[128, 116], [152, 146], [164, 215]]), 4, 2);
    for (const l of [[[46, 138], [58, 172], [52, 214]], [[120, 138], [116, 176], [130, 214]], [[86, 150], [92, 180], [88, 214]]]) stroke(g, tone(col, '#140820', 0.3), curve(l), 3, 1);
    g.restore();
  });
}

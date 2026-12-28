// Paris Paperboy (chapter 22): a square in Paris in the spring of 1919. The place, the bicycles, the doors.
//
// The square is drawn like a stage: two houses stand straight at the back with a boulevard between them,
// and the houses left and right run toward us. Those two are painted flat and then squeezed column by
// column (warp), so every window, balcony and door shrinks toward the same point far away.
// Everything that stands still goes into one picture for each time of day.
import { canvasTex, painter, sh, mixc, rng, LINE } from '../../fight/paint.js';

export const VX = 240, VY = 84, BACK = 132, WIDE = 140;                    // the point where all lines meet, where the back houses stand, and half the width of the back
export const FRONT = 224;                                                // nobody rides nearer to us than this
export const wallAt = x => { const d = Math.abs(x - VX); return d < WIDE ? BACK : VY + (BACK - VY) * d / WIDE; };   // where the houses touch the ground
export const DOORS = [{ x: 49, y: 150, side: -1, sy: 80 }, { x: 150, y: 132, side: 0, sy: 77 }, { x: 330, y: 132, side: 0, sy: 77 }, { x: 430, y: 150, side: 1, sy: 80 }];
export const FOUNT = { x: 240, y: 192, rx: 41, ry: 14 };
export const TEAM = ['#e0404c', '#3aa860', '#8a5ae0', '#f6b830'];
export const SW = 96, SH = 34;                                            // a sign
const O = LINE, UW = 138, UH = 108, UK = 330;                             // the flat side house, and how fast it shrinks
const depthOf = x => Math.abs(x - VX) / WIDE;

const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: false }); g.imageSmoothingEnabled = false; return { c, g, p: painter(g) }; };
const line = (p, col, x0, y0, x1, y1, w = 1) => { const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); for (let i = 0; i <= n; i++) p.R(col, x0 + (x1 - x0) * i / n - (w - 1) / 2, y0 + (y1 - y0) * i / n - (w - 1) / 2, w, w); };
const ring = (p, col, x, y, rx, ry, w = 1) => { const n = Math.ceil(7 * Math.max(rx, ry)); for (let i = 0; i < n; i++) { const a = i / n * 6.283; p.R(col, x + Math.cos(a) * rx - w / 2, y + Math.sin(a) * ry - w / 2, w, w); } };

// ---------- the houses ----------
const STONE = [['#f0dcb4', '#fff2d0', '#c8a890'], ['#ead2b4', '#fdeacb', '#c09c90'], ['#f2e0c4', '#fff6de', '#c8ac9c'], ['#ecd4a8', '#fff0c8', '#c4a084']];
const SHOP = [['#a83244', '#d85a5c', '#ffe9c8', 'bread'], ['#1f6a54', '#3a9a74', '#fff4d8', 'cafe'], ['#7a3a80', '#b868b0', '#ffeef0', 'flowers'], ['#2a4a90', '#5080c8', '#fff4d8', 'books']];
function windowAt(p, x, y, w, h, lit, k = 0) {
  const { R } = p; R('#8a6a70', x - 2, y - 2, w + 4, h + 3); R('#fff4d8', x - 2, y - 2, w + 3, 1); R('#fff4d8', x - 2, y - 2, 1, h + 2);
  R(lit ? '#ffc860' : '#3a5480', x, y, w, h); R(lit ? '#ffe9a0' : '#7aa4c8', x, y, w, Math.ceil(h * 0.4)); if (!lit) for (let i = 0; i < h * 0.5; i++) R('#c0e0ec', x + w * 0.5 - i * 0.5 + k % 3, y + i, 1, 1);
  R('#f8f0e0', x + (w >> 1), y, 1, h); R('#f8f0e0', x, y + Math.round(h * 0.42), w, 1); if (k % 2) { R(lit ? '#e87a60' : '#d8a0a0', x, y, 2, h); R(lit ? '#e87a60' : '#d8a0a0', x + w - 2, y, 2, h); }
}
// An iron balcony: rail, thin bars with curls, a stone shelf below, and flowers.
function balcony(p, x, y, w, seed) {
  const { R, A } = p, r = rng(seed + 3); A('#4a2a50', 0.35, x, y + 12, w, 4); R('#b8988c', x - 1, y + 9, w + 2, 3); R('#fff0cc', x - 1, y + 9, w + 2, 1);
  for (let i = 0; i <= w - 1; i += 3) { R('#2a2440', x + i, y, 1, 9); if (i % 6 === 0) R('#2a2440', x + i + 1, y + 3, 2, 3); } R('#2a2440', x, y, w, 1); R('#6a6288', x, y - 1, w, 1); R('#2a2440', x, y + 7, w, 1);
  for (let i = 1; i < w - 3; i += 3 + r() * 5) { R('#3a8a4c', x + i, y - 1, 3, 3); R(['#ff5a6a', '#ff8ab0', '#ffd860'][Math.floor(r() * 3)], x + i, y - 3 + r() * 2, 2, 2); }
}
function shopWindow(p, x, y, w, i, lit) {                                  // y: the ground
  const [d, m, cr, kind] = SHOP[i], { R, E, P, A } = p; R(O, x, y - 27, w, 27); R(d, x + 1, y - 26, w - 2, 26); R(lit ? '#ffcf70' : '#4a6a90', x + 3, y - 20, w - 6, 14); R(lit ? '#fff0b0' : '#8ab4d0', x + 3, y - 20, w - 6, 5); R(m, x + 3, y - 4, w - 6, 2);
  for (let k = 0; k < w - 8; k += 6) {
    const a = x + 4 + k, b = y - 7;
    if (kind === 'bread') { E('#b86a34', a + 2, b - 1, 3, 2); E('#f0b060', a + 2, b - 2, 2.4, 1.2); R('#e09848', a + 1, b - 9, 1, 6); }
    else if (kind === 'cafe') { R('#fff8ea', a, b - 3, 4, 4); R('#e8643c', a, b - 3, 4, 1); R('#2f7a54', a + 2, b - 10, 2, 6); }
    else if (kind === 'flowers') { R('#c87848', a, b - 2, 4, 3); E(['#ff6a8a', '#ffe060', '#ffffff', '#b080f0'][(k / 6) % 4], a + 2, b - 5, 2.6, 2.6); R('#3a9a58', a + 1, b - 3, 2, 1); }
    else { R(['#d8504c', '#f0c050', '#4aa070'][(k / 6) % 3], a, b - 7, 2, 8); R(['#f4e8d0', '#7a5ab0', '#d87a40'][(k / 6) % 3], a + 2, b - 6, 2, 7); }
  }
  A('#3a1a48', 0.35, x + 1, y - 18, w - 2, 3);
  for (let k = 0; k < w + 4; k++) { const c = Math.floor(k / 5) % 2 ? cr : m, q = k < 2 || k > w + 1 ? 1 : 0; R(c, x - 2 + k, y - 29 + q, 1, 10 - q); R(sh(c, -0.5), x - 2 + k, y - 21, 1, 2); if (k % 5 < 4) R(c, x - 2 + k, y - 19, 1, 1); } R('#fff8e8', x - 2, y - 29, w + 4, 1); R(O, x - 2, y - 30, w + 4, 1);
}
function stone(p, i, x, y, w, h) {
  const [m, l, d] = STONE[i], r = rng(i + 20), { R } = p; R(m, x, y, w, h);
  for (let a = y + h - 6; a > y; a -= 6) { R(d, x, a, w, 1); R(l, x, a + 1, w, 1); for (let b = x + ((a / 6) & 1) * 7 + 3; b < x + w; b += 14) R(d, b, a + 1, 1, 5); }
  for (let k = 0; k < w * h / 130; k++) R(r() < 0.5 ? l : mixc(m, d, 0.4), x + r() * (w - 5), y + r() * (h - 2), 2 + r() * 4, 1);
}
function doorway(p, x, y, w, h, i) { const { R, E } = p; R('#a8887c', x - w / 2 - 4, y - h - 4, w + 8, h + 4); R('#fff4d4', x - w / 2 - 4, y - h - 4, w + 8, 2); R('#fff4d4', x - w / 2 - 4, y - h - 4, 2, h + 4); R(O, x - w / 2 - 1, y - h - 1, w + 2, h + 1); R(SHOP[i][0], x - w / 2, y - h, w, h); }
function slate(p, x, y, w, h, seed) {
  const { R } = p, r = rng(seed); R('#56608a', x, y, w, h); for (let a = 0; a < h; a += 3) { R('#3f4670', x, y + a, w, 1); for (let b = (a % 2) * 2; b < w; b += 4) { R('#3f4670', x + b, y + a, 1, 3); if (r() < 0.3) R(r() < 0.5 ? '#7a88b4' : '#66709c', x + b + 1, y + a + 1, 3, 2); } } R('#a8b4d8', x, y, w, 1);
}
// The house at the back, seen straight on. i 1 or 2.
function backHouse(p, i, x, lit) {
  const { R, A } = p, y = BACK; stone(p, i, x, 0, 100, y); for (let k = 0; k < 5; k++) windowAt(p, x + 6 + k * 19, 26, 10, 34, lit && (k * 7 + i) % 3 > 0, k + i);
  for (let k = 0; k < 5; k++) windowAt(p, x + 6 + k * 19, 68, 10, 22, lit && (k + i) % 2, k); balcony(p, x + 1, 50, 98, i * 5);
  R('#c0a08c', x, 94, 100, 3); R('#fff4d4', x, 93, 100, 2); A('#4a2a50', 0.25, x, 97, 100, 3);
  shopWindow(p, x + 3, y, 27, i, lit); shopWindow(p, x + 70, y, 27, i, lit); doorway(p, x + 50, y, 28, 33, i);
  R('#fff6dc', i === 1 ? x : x + 98, 0, 2, y); R('#a88890', i === 1 ? x + 98 : x, 0, 2, y);
}
// A house at the side, flat. u 0 touches the back house, u 138 is nearest to us.
function sideHouse(p, i, lit) {
  const { R, A } = p, y = UH; stone(p, i, 0, 12, UW, UH - 12); slate(p, 0, 0, UW, 22, i);
  for (let k = 0; k < 5; k++) { const a = 8 + k * 27; R('#e8d4b0', a - 2, 3, 15, 19); R('#fff4d4', a - 2, 3, 15, 2); R('#3f4670', a - 3, 1, 17, 2); windowAt(p, a + 1, 8, 9, 13, lit && k % 2, k); }
  R('#c0a08c', 0, 22, UW, 3); R('#fff4d4', 0, 21, UW, 2); A('#4a2a50', 0.3, 0, 25, UW, 2);
  for (let k = 0; k < 6; k++) windowAt(p, 6 + k * 23, 28, 12, 21, lit && (k + i) % 3 > 0, k + i); balcony(p, 0, 39, UW, i * 9);
  for (let k = 0; k < 6; k++) windowAt(p, 6 + k * 23, 55, 12, 13, lit && (k + i) % 2, k + 1); R('#c0a08c', 0, 70, UW, 2); R('#fff4d4', 0, 69, UW, 1);
  shopWindow(p, 4, y, 55, i, lit); shopWindow(p, 115, y, 23, i, lit); doorway(p, 89, y, 40, 34, i);
}
// Squeezes a flat side house into its place. right: the mirror image.
function warp(g, src, right) {
  for (let x = 0; x < VX - WIDE; x++) {
    const s = (VX - x - 0.5) / WIDE, u = UK * (1 - 1 / s); if (u >= UW) continue;
    const base = VY + (BACK - VY) * s, h = UH * s; g.drawImage(src, Math.floor(u), 0, 1, UH, right ? 479 - x : x, Math.round(base - h), 1, Math.round(h));
  }
}

// ---------- the ground ----------
const COB = ['#8f97c2', '#9ba3cb', '#a9add4', '#9a96c6', '#b4b2d6', '#878fba'];
function cobbles(p) {                                                     // small stones laid in fans, as in the old streets of Paris
  const { R } = p, r = rng(77), F = 25; R('#6d72a2', 0, 126, 480, 144);
  let y = 127, k = 0;
  while (y < 270) {                                                      // rows of stones, wider and taller toward us
    const s = (y - VY) / (BACK - VY), h = 2 + s * 0.8, w = 3.2 + s * 1.5, off = (k++ % 2) * w / 2, V = 330 / s, mid = ((y + h / 2 - FOUNT.y) / 34) ** 2;
    for (let x = VX % w - w + off; x < 480; x += w) {
      const U = (x + w / 2 - VX) / s + 500, row = Math.floor(V / (F / 2)), a = ((U + (row & 1) * F / 2) % F) - F / 2, b = V - row * F / 2, d = Math.hypot(a, b), q = ((x + w / 2 - VX) / 98) ** 2 + mid;
      let c = COB[Math.floor(r() * 6)]; if (q < 1) c = q > 0.8 || q > 0.42 && q < 0.5 ? mixc(c, '#ffe4c8', 0.62) : mixc(c, '#d8c4e0', 0.35); else if (d > F * 0.42 && d < F * 0.52) c = mixc(c, '#f0e4f0', 0.42); else if (d < F * 0.2) c = mixc(c, '#6468a0', 0.25);
      R(c, x, y, w - 1, h - 1); if (r() < 0.6) R(mixc(c, '#ffffff', 0.3), x, y, w - 2, 1);
    }
    y += h;
  }
}
function pavement(p) {                                                    // a raised walk along the houses
  const { R } = p; for (let x = 0; x < 480; x++) { if (x > 200 && x < 280) continue; const b = Math.round(wallAt(x)), s = depthOf(x) < 1 ? 1 : depthOf(x), h = Math.round(5 * s); R(x % 13 === 0 ? '#c8b4b0' : '#ead8c8', x, b, 1, h); R('#fff4e0', x, b + h - 1, 1, 1); R('#6a5a80', x, b + h, 1, 2); }
}
function parapet(p) {                                                     // the stone railing between us and the square
  const { R, A, E } = p, r = rng(8); A('#2a1a48', 0.3, 0, 227, 480, 6); R('#a08ca4', 0, 238, 480, 32); for (let x = 5; x < 480; x += 11) { R('#8a7698', x + 5, 239, 6, 24); R('#6a5880', x + 5, 239, 6, 4); R('#e0ccb8', x, 239, 5, 24); R('#fff0d4', x, 239, 2, 24); E('#e8d4bc', x + 2.5, 252, 3.4, 5); R('#fff4dc', x, 249, 1, 5); }
  R(O, 0, 230, 480, 1); R('#fff0d0', 0, 231, 480, 2); R('#e8d0b4', 0, 233, 480, 4); R('#a88c94', 0, 237, 480, 2); R('#d8c0ac', 0, 263, 480, 7);
  for (const x of [8, 66, 366, 424]) { R(O, x, 229, 50, 8); R('#b8623c', x + 1, 230, 48, 6); R('#e88a58', x + 1, 230, 48, 1); for (let k = 0; k < 34; k++) { const a = x + 1 + r() * 46, b = 221 + r() * 8; R(r() < 0.5 ? '#2f7a48' : '#4aa058', a, b, 3, 3); } for (let k = 0; k < 17; k++) R(['#ff5a6a', '#ff8ab4', '#fff0f0'][Math.floor(r() * 3)], x + 1 + r() * 46, 219 + r() * 8, 2, 2); }
}
// A chestnut tree in bloom: upright white and pink candles.
function tree(p, x, y, q, seed) {
  const { R, E } = p, r = rng(seed); R(O, x - 2 * q, y - 16 * q, 4 * q + 1, 16 * q); R('#7a5264', x - 1.4 * q, y - 16 * q, 3 * q, 16 * q); R('#b08478', x - 1.4 * q, y - 16 * q, q, 16 * q);
  const blob = [[0, -30, 15, 11], [-11, -25, 11, 8], [11, -25, 11, 8], [-6, -36, 9, 7], [7, -36, 9, 7]];
  for (const [a, b, w, h] of blob) E('#1c4a48', x + a * q + 1, y + b * q + 1.5, w * q + 1, h * q + 1); for (const [a, b, w, h] of blob) E('#2f8450', x + a * q, y + b * q, w * q, h * q);
  for (const [a, b, w, h] of blob) E('#58b058', x + (a - 2) * q, y + (b - 2) * q, w * q * 0.72, h * q * 0.62); for (let k = 0; k < 60 * q; k++) { const [a, b, w, h] = blob[Math.floor(r() * 5)], t = r() * 6.28, d = Math.sqrt(r()); R(['#256e4c', '#8cd060', '#46a054'][k % 3], x + (a + Math.cos(t) * w * d) * q, y + (b + Math.sin(t) * h * d) * q, 2, 1); }
  for (let k = 0; k < 13; k++) { const [a, b, w, h] = blob[k % 5], t = r() * 6.28, cx = x + (a + Math.cos(t) * w * 0.7) * q, cy = y + (b + Math.sin(t) * h * 0.7) * q; R('#ffe0e8', cx - 1, cy, 3 * q, 2 * q); R('#ffffff', cx - 0.5, cy - 2 * q, 2 * q, 3 * q); R('#ff9ab8', cx, cy + q, 1, 1); }
}
function lampPost(p, x, y, lit) { const { R, P, E } = p; if (lit) for (let k = 5; k; k--) E('#ffd070', x, y - 32, k * 4, k * 4, 0.09); R(O, x - 1, y - 28, 3, 28); R('#3a7a68', x, y - 28, 1, 28); R(O, x - 3, y - 3, 7, 3); P(O, [[x - 4, y - 36], [x + 5, y - 36], [x + 3, y - 27], [x - 2, y - 27]]); P(lit ? '#ffe890' : '#d0ecf0', [[x - 3, y - 35], [x + 4, y - 35], [x + 2, y - 28], [x - 1, y - 28]]); R(O, x - 2, y - 39, 5, 3); }
function morris(p, x, y) {                                                // the round pillar with posters that stands all over Paris
  const { R, E, P } = p; E('#4a3a68', x + 3, y, 9, 2.5, 0.4); R(O, x - 7, y - 29, 15, 29); R('#1f5a4c', x - 6, y - 28, 13, 27); R('#f6e6c0', x - 5, y - 24, 6, 9); R('#e0504c', x - 4, y - 22, 4, 4); R('#ffd060', x + 1, y - 25, 5, 11); R('#3a4a90', x + 2, y - 23, 3, 5); R('#8ad0d8', x - 5, y - 14, 7, 9); R('#f8f0e0', x - 4, y - 8, 5, 1); R('#f0a0a8', x + 2, y - 13, 4, 8); R('#3a8a70', x - 6, y - 28, 1, 27); E(O, x + 0.5, y - 30, 10, 3.6); E('#2f7a64', x + 0.5, y - 30.6, 9, 2.6); P(O, [[x - 6, y - 32], [x + 0.5, y - 41], [x + 7, y - 32]]); P('#48a084', [[x - 4, y - 32], [x + 0.5, y - 39], [x + 5, y - 32]]);
}
function table(p, x, y) { const { R, E } = p; E('#3a2a58', x + 1, y + 1, 7, 2, 0.35); R(O, x, y - 8, 1, 8); E(O, x + 0.5, y - 8, 6.5, 2.6); E('#fff4e0', x + 0.5, y - 8.6, 5.6, 1.8); R('#d85a50', x + 2, y - 11, 2, 2); R('#ffffff', x - 3, y - 10, 2, 2); for (const s of [-9, 8]) { R('#8a4a34', x + s, y - 10, 2, 10); R('#d89058', x + s, y - 10, 1, 10); R('#8a4a34', x + s - (s > 0 ? 2 : 0), y - 5, 4, 1); } }

// ---------- all of it, for one time of day ----------
const DAY = [
  { sky: ['#8ab0dc', '#c4cce4', '#ffd8c4', '#fff0c8'], mul: ['#ffe9e4', '#e4dcf8'], haze: '#c4b8d4', sun: ['#fff8dc', 216, 74] },
  { sky: ['#58a4e8', '#8cc4f0', '#bce0f4', '#e4f4f4'], mul: ['#ffffff', '#f4f2ff'], haze: '#a8bcd8', sun: null },
  { sky: ['#7a58a8', '#d8709c', '#ffa070', '#ffd878'], mul: ['#ffd09c', '#e8a8b4'], haze: '#a8688c', sun: ['#fff4b8', 260, 80] },
];
const base = {};
function stage(lit) {                                                     // houses and ground, with a hole where the sky and the boulevard are
  if (base[lit]) return base[lit]; const { c, g, p } = canvas(480, 270);
  cobbles(p); backHouse(p, 1, 100, lit); backHouse(p, 2, 280, lit);
  g.clearRect(200, 0, 80, 127);
  for (const [i, r] of [[0, false], [3, true]]) { const f = canvas(UW, UH); sideHouse(f.p, i, lit); if (r) g.clearRect(380, 0, 100, 132); else g.clearRect(0, 0, 100, 132); warp(g, f.c, r); }
  // the shade side: the sun stands left, so the right house is bright and the left one cooler
  for (let x = 0; x < 100; x++) { const b = wallAt(x); g.globalCompositeOperation = 'source-atop'; p.A('#5a3a90', 0.2, x, 0, 1, b); g.globalCompositeOperation = 'source-over'; }
  // wet stones: the houses once more, upside down and faint
  const m = canvas(480, 270); m.g.drawImage(c, 0, 0); g.save(); for (let x = 0; x < 480; x++) { if (x > 199 && x < 280) continue; const b = Math.round(wallAt(x)); g.globalAlpha = 0.2; g.setTransform(1, 0, 0, -1, 0, 2 * b + 6); g.drawImage(m.c, x, b - 66, 1, 60, x, b - 60, 1, 60); } g.restore(); g.globalAlpha = 1;
  pavement(p); const r = rng(4);
  for (let k = 0; k < 70; k++) { const x = 206 + r() * 68, y = 134 + r() * 92; p.A('#fff8e8', 0.13 + r() * 0.16, VX + (x - VX) * (0.5 + (y - VY) / 90), y, 4 + r() * 16, 1); }      // the bright sky on the stones
  for (const [x, y] of [[112, 142], [190, 142]]) table(p, x, y); for (const [x, y, c2] of [[290, 141, '#ff6a8a'], [300, 142, '#ffd850'], [366, 142, '#ffffff'], [374, 141, '#c08af0']]) { p.R(O, x - 4, y - 7, 9, 8); p.R('#7aa0b0', x - 3, y - 6, 7, 6); p.E('#2f8a50', x + 0.5, y - 8, 5, 3); for (let k = 0; k < 6; k++) p.R(c2, x - 4 + (k * 3) % 8, y - 12 + (k * 5) % 4, 2, 2); }
  morris(p, 99, 146); morris(p, 383, 146); parapet(p);
  return base[lit] = c;
}
function tower(p, x, y, h, col, lit) {                                     // the Eiffel Tower far away in the haze
  const { R } = p, hi = mixc(col, lit, 0.45), half = t => 0.7 + 11.5 * Math.pow(1 - t, 2.6);
  for (let k = 0; k < h; k++) { const t = k / h, w = half(t), a = Math.round(y - k); if (t < 0.13) { const q = Math.sqrt(Math.max(0, 1 - (t / 0.13) ** 2)) * 6.4; R(col, x - w, a, w - q, 1); R(col, x + q, a, w - q, 1); R(hi, x - w, a, 1.4, 1); } else if (t < 0.36) { const q = w * 0.42; R(col, x - w, a, w - q, 1); R(col, x + q, a, w - q, 1); R(hi, x - w, a, 1, 1); if (k % 3 === 0) R(col, x - w, a, w * 2, 1); } else { R(col, x - w, a, w * 2, 1); R(hi, x - w, a, Math.max(1, w * 0.7), 1); } }
  for (const [t, e] of [[0.14, 2], [0.36, 1.6], [0.86, 1]]) { const w = half(t) + e; R(col, x - w, y - h * t - 1, w * 2, 2); R(hi, x - w, y - h * t - 1, w * 2, 1); } R(col, x - 0.5, y - h - 3, 1, 4);
}
function boulevard(p, d, i) {
  const { R, P, A, E } = p, H = d.haze, road = mixc('#9298c0', H, 0.35), night = i === 2;
  tower(p, 240, 98, 48, H, d.sky[3]);
  R(mixc(H, '#5a9a80', 0.35), 200, 95, 80, 6); P(road, [[234, 98], [246, 98], [282, 128], [198, 128]]);
  for (const s of [-1, 1]) {                                              // houses that shrink toward the tower
    const X = a => VX + s * a, T = [[41, 26], [30, 48], [21, 66], [15, 78]];
    for (let k = 0; k < 3; k++) { const [a, t] = T[k], [b, u] = T[k + 1], c = mixc(mixc('#ecd4b4', H, 0.12 + k * 0.22), '#8a70a8', s < 0 ? 0.22 : 0), y0 = 84 + (a - 1) * 1.02, y1 = 84 + (b - 1) * 1.02; P(c, [[X(a), t], [X(b), u], [X(b), y1], [X(a), y0]]); P(mixc('#56608a', H, 0.2 + k * 0.2), [[X(a), t], [X(b), u], [X(b), u + 5 - k], [X(a), t + 9 - k * 2]]);
      for (let q = 1; q < 6; q++) for (let z = 0; z < 3; z++) { const f = (z + 0.5) / 3, xx = a + (b - a) * f, yy = (t + (u - t) * f + 9) * (1 - q / 7) + (y0 + (y1 - y0) * f) * (q / 7); R(night && (q + z + k) % 3 ? '#ffd880' : mixc('#4a5a88', H, 0.2 + k * 0.2), X(xx), yy, k < 2 ? 2 : 1, 3 - k); } R(mixc('#fff4d4', H, 0.2), X(b) - (s < 0 ? 1 : 0), u, 1, y1 - u); }
    for (const [a, y, q] of [[13, 100, 0.22], [17, 104, 0.34], [23, 111, 0.5], [32, 121, 0.72]]) tree(p, X(a), y, q, 5 + a);
  }
  A('#fff4e0', 0.25, 233, 98, 14, 30); R('#5a5480', 200, 127, 80, 1); R('#d8d4f0', 200, 126, 80, 1); R('#5a5480', 200, 131, 80, 1); R('#d8d4f0', 200, 130, 80, 1); void E;
}
export function sceneTex(S, i) {
  return canvasTex(S, 'pp_scene' + i, 480, 270, p => {
    const d = DAY[i], { R, E } = p, C = d.sky, lit = i === 2 ? 1 : 0, g = p.c;
    for (let y = 0; y < 104; y++) { const q = Math.min(2.99, y / 100 * 3), k = Math.floor(q); R(mixc(C[k], C[k + 1], Math.round((q - k) * 5) / 5), 0, y, 480, 1); }
    for (const [x, y, w] of [[16, 14, 24], [70, 26, 30], [214, 54, 20], [264, 62, 22], [418, 24, 32], [462, 12, 22]]) { E(mixc(C[1], '#ffffff', 0.5), x, y + 2, w / 2, 3.4); E(mixc(C[2], '#ffffff', 0.7), x - 2, y, w / 3, 3.4); E(mixc(C[2], '#ffffff', 0.7), x + 5, y - 1, w / 5, 3); }
    if (d.sun) { const [c, x, y] = d.sun; E(c, x, y, 20, 19, 0.2); E(c, x, y, 13, 12, 0.3); E(c, x, y, 7, 7); }
    // far roofs, seen over the houses at the sides
    const m = canvas(480, 270); boulevard(m.p, d, i); g.drawImage(m.c, 0, 0);
    const t = canvas(480, 270); t.g.drawImage(stage(lit), 0, 0);
    t.g.globalCompositeOperation = 'multiply'; const gr = t.g.createLinearGradient(480, 40, 0, 270); gr.addColorStop(0, d.mul[0]); gr.addColorStop(1, d.mul[1]); t.g.fillStyle = gr; t.g.fillRect(0, 0, 480, 270); t.g.globalCompositeOperation = 'destination-in'; t.g.drawImage(stage(lit), 0, 0); t.g.globalCompositeOperation = 'source-over';
    g.drawImage(t.c, 0, 0);
    // light: a low sun lays long bands over the square, and in the evening the shop windows shine on the ground
    if (i !== 1) for (const [x, w, a] of [[236, 40, 0.2], [306, 22, 0.13], [186, 18, 0.12]]) p.P(i ? '#ffd070' : '#fff0c0', [[x, 132], [x + w, 132], [x + (i ? -150 : 90) + w * 2.2, 230], [x + (i ? -150 : 90), 230]], a);
    if (lit) for (const x of [117, 184, 297, 364]) for (let k = 4; k; k--) E('#ffc860', x, 142, k * 5, k * 2, 0.12);
  });
}

// ---------- doors ----------
export const DOOR = [{ k: 'pp_doorL', ox: 0, oy: 80, w: 100, h: 90 }, { k: 'pp_doorB', ox: 134, oy: 96, w: 32, h: 40 }, { k: 'pp_doorC', ox: 314, oy: 96, w: 32, h: 40 }, { k: 'pp_doorR', ox: 380, oy: 80, w: 100, h: 90 }];
export function doorTex(S) {
  const leaf = (p, x, y, w, h, i, open) => {
    const { R, E, A } = p, [d, m, , ] = SHOP[i], L = Math.round(x - w / 2), T = y - h;
    if (!open) { for (const s of [0, 1]) { const a = L + s * w / 2, q = w / 2; R(d, a, T, q, h); R(m, a + 1, T + 1, q - 2, h - 2); R(d, a + 3, T + 4, q - 6, 13); R('#a8d0e0', a + 4, T + 5, q - 8, 11); R('#e8f8ff', a + 4, T + 5, 2, 5); R(d, a + 3, T + 20, q - 6, h - 23); R(sh(m, 1), a + 4, T + 21, q - 8, 1); } R(O, x - 0.5, T, 1, h); R('#ffd75e', x - 4, y - 14, 2, 3); R('#ffd75e', x + 2, y - 14, 2, 3); }
    else { R('#ffb84a', L, T, w, h); R('#ffe08a', L + 4, T + 2, w - 8, h - 2); R('#fff6c8', L + 8, T + 5, w - 16, h - 5); R('#c87a4a', L + 4, y - 3, w - 8, 3); for (const s of [0, 1]) { R(d, s ? L + w - 4 : L, T, 4, h); R(m, s ? L + w - 4 : L, T + 1, 1, h - 1); } E('#ffffff', x, T + 6, 3, 2); A('#fff6c8', 0.5, L, y - 1, w, 1); }
  };
  for (const o of [0, 1]) {
    for (const [i, k] of [[1, 'pp_doorB'], [2, 'pp_doorC']]) canvasTex(S, k + o, 32, 40, p => leaf(p, 16, 36, 28, 33, i, o));
    for (const [i, k, r] of [[0, 'pp_doorL', false], [3, 'pp_doorR', true]]) canvasTex(S, k + o, 100, 90, p => { const f = canvas(UW, UH), t = canvas(480, 270); leaf(f.p, 89, UH, 40, 34, i, o); warp(t.g, f.c, r); p.c.drawImage(t.c, r ? -380 : 0, -80); });
  }
  canvasTex(S, 'pp_beam', 70, 44, p => { for (let k = 6; k; k--) p.P('#ffdc80', [[35 - 10 - k, 0], [35 + 10 + k, 0], [35 + 16 + k * 3, 20 + k * 4], [35 - 16 - k * 3, 20 + k * 4]], 0.11); });
}

// ---------- the pictures on the signs ----------
const face = (p, x, y, s, h) => { p.E(O, x, y, 4.2, 4.8); p.E(s, x, y, 3.3, 3.9); p.R(h, x - 3, y - 4, 6, 2); p.R(O, x - 2, y, 1, 1); p.R(O, x + 1, y, 1, 1); };
const man = (p, x, y, c, s = '#f0c090') => { p.R(O, x - 4, y - 7, 9, 8); p.R(c, x - 3, y - 6, 7, 7); p.E(O, x + 0.5, y - 10, 3.6, 3.8); p.E(s, x + 0.5, y - 10, 2.7, 3); };
const ICON = {
  Clemenceau: ({ R, E, P }) => { R('#7ab8d8', 0, 0, 24, 24); P(O, [[7, 6], [17, 6], [22, 16], [19, 23], [4, 23], [1, 16]]); P('#c8894a', [[8, 7], [16, 7], [21, 16], [18, 22], [5, 22], [2, 16]]); P('#e8b070', [[8, 7], [12, 7], [7, 20], [3, 17]]); R(O, 6, 4, 12, 3); R('#e05048', 7, 5, 10, 1); E(O, 12, 15, 5, 5); E('#ffd84e', 12, 15, 4, 4); R('#a86a20', 11, 12, 2, 6); for (const [x, y] of [[3, 22], [18, 21], [21, 23], [7, 23]]) { E(O, x, y, 3.2, 2); E('#ffd84e', x, y - 0.4, 2.4, 1.2); } },
  // one man stands between two who argue
  'Lloyd George': p => { p.R('#f4c890', 0, 0, 24, 24); p.R('#a86a58', 0, 20, 24, 4); man(p, 4, 20, '#d84848'); man(p, 19, 20, '#3a5ab8'); man(p, 11, 22, '#3a9a68'); p.R(O, 5, 13, 3, 2); p.R(O, 16, 13, 3, 2); p.P('#ffffff', [[0, 1], [8, 1], [8, 5], [5, 5], [4, 8], [3, 5], [0, 5]]); p.P('#ffffff', [[15, 1], [24, 1], [24, 5], [20, 5], [19, 8], [18, 5], [15, 5]]); p.R('#d84848', 2, 2, 1, 2); p.R('#d84848', 5, 2, 1, 2); p.R('#3a5ab8', 18, 2, 1, 2); p.R('#3a5ab8', 21, 2, 1, 2); },
  // a vote goes into a box
  'Woodrow Wilson': ({ R, P }) => { R('#58a8c0', 0, 0, 24, 24); P(O, [[7, 1], [16, 0], [17, 12], [8, 12]]); P('#fffaf0', [[8, 2], [15, 1], [16, 12], [9, 12]]); R('#3a9a58', 10, 6, 2, 2); R('#3a9a58', 11, 7, 2, 2); R('#3a9a58', 13, 4, 2, 3); R(O, 2, 11, 20, 12); R('#d88848', 3, 12, 18, 10); R('#f4b478', 3, 12, 18, 2); R(O, 7, 12, 11, 1); R('#fff4d8', 8, 16, 8, 4); R('#c84a4a', 9, 17, 6, 1); },
  'German delegates': ({ R, E, P }) => { R('#c0a0d8', 0, 0, 24, 24); E(O, 12, 10, 11, 8); P(O, [[5, 15], [4, 23], [12, 17]]); E('#ffffff', 12, 10, 10, 7); P('#ffffff', [[6, 14], [5.4, 20.6], [11, 16]]); for (const x of [6, 11, 16]) R('#6a6088', x, 9, 3, 3); for (let k = 0; k < 19; k++) { R(O, 2 + k, 1 + k, 4, 3); } for (let k = 0; k < 19; k++) R('#e83a48', 2.6 + k, 1.4 + k, 3, 2); },
  // four people, all equal
  Japan: p => { p.R('#4aa088', 0, 0, 24, 24); p.R(O, 1, 1, 22, 22); p.R('#fff8e4', 2, 2, 20, 20); face(p, 7, 7, '#f8d8b8', '#e0b050'); face(p, 17, 7, '#8a5438', '#2a1a28'); face(p, 7, 17, '#e8b880', '#2a1a28'); face(p, 17, 17, '#b87848', '#4a2a28'); p.R('#e05048', 10, 10, 5, 1); p.R('#e05048', 10, 13, 5, 1); },
  // a shut door, and somebody left outside
  'Ho Chi Minh': p => { const { R } = p; R('#f0d4a0', 0, 0, 24, 24); R('#9a7a88', 0, 20, 24, 4); R(O, 9, 1, 14, 20); R('#8a3a48', 10, 2, 12, 18); R('#b85a5c', 11, 3, 4, 7); R('#b85a5c', 17, 3, 4, 7); R('#b85a5c', 11, 12, 4, 7); R('#b85a5c', 17, 12, 4, 7); R('#ffd75e', 11, 11, 2, 2); man(p, 4, 22, '#4a6ab0', '#e8b880'); R('#2a1a28', 2, 8, 5, 2); },
  // a shield over a coast
  China: ({ R, P }) => { R('#3a8ac8', 0, 0, 24, 24); P('#f8e4a8', [[0, 0], [13, 0], [12, 6], [21, 9], [16, 14], [11, 16], [13, 24], [0, 24]]); P('#7ac060', [[0, 0], [12, 0], [10, 7], [19, 9.4], [15, 13], [9, 15], [11, 24], [0, 24]]); P(O, [[5, 4], [12, 2], [19, 4], [18, 14], [12, 21], [6, 14]]); P('#ffd75e', [[6, 5], [12, 3], [18, 5], [17, 13.6], [12, 19.6], [7, 13.6]]); P('#e85048', [[8, 6.4], [12, 5], [16, 6.4], [15.4, 13], [12, 17], [8.6, 13]]); R('#fff4d8', 11, 7, 2, 7); R('#fff4d8', 9, 9, 6, 2); },
  // a written promise, torn in two
  Arabs: ({ R, P, E }) => { R('#f0b060', 0, 0, 24, 24); E('#fff0a0', 19, 5, 3, 3); P('#d88a48', [[0, 18], [8, 14], [16, 18], [24, 15], [24, 24], [0, 24]]); P(O, [[2, 3], [12, 2], [10, 8], [13, 12], [10, 21], [3, 21]]); P('#fffaf0', [[3, 4], [10.6, 3], [9, 8], [11.6, 12], [9, 20], [4, 20]]); P(O, [[15, 5], [22, 7], [20, 22], [12, 21], [15, 13], [13, 9]]); P('#fffaf0', [[15.6, 6], [21, 8], [19, 21], [13.4, 20], [16, 13], [14.2, 9]]); for (const y of [7, 10, 13]) { R('#8a7a98', 5, y, 3, 1); R('#8a7a98', 17, y + 2, 3, 1); } E('#d83c48', 6, 17, 2, 2); },
  // the club of countries, voted down
  'U.S. Congress': ({ R, E, P }) => { R('#ffd890', 0, 0, 24, 24); E(O, 10, 11, 9, 9); E('#58b0e0', 10, 11, 8, 8); P('#6ac060', [[4, 7], [9, 4], [11, 8], [8, 12], [5, 11]]); P('#6ac060', [[12, 11], [17, 9], [17, 14], [13, 17]]); R(O, 9, 12, 15, 11); R('#fffaf0', 10, 13, 13, 9); const c = '#e02c40'; R(c, 11, 15, 1, 5); R(c, 12, 16, 1, 1); R(c, 13, 17, 1, 1); R(c, 14, 15, 1, 5); R(c, 17, 15, 4, 1); R(c, 17, 19, 4, 1); R(c, 17, 15, 1, 5); R(c, 20, 15, 1, 5); },
  // one empty chair at the table
  'Russian Bolsheviks': p => { const { R, E } = p; R('#a8c0b0', 0, 0, 24, 24); R('#8a5a60', 0, 19, 24, 5); man(p, 3, 14, '#4a5a98'); man(p, 20, 14, '#6a4a88'); R(O, 7, 2, 10, 14); R('#d84a48', 8, 3, 8, 12); R('#ff9080', 8, 3, 8, 1); R('#ffd75e', 7, 1, 2, 2); R('#ffd75e', 15, 1, 2, 2); E(O, 12, 18, 12, 4.6); E('#c88850', 12, 17.4, 11, 3.6); E('#e8b078', 11, 16.8, 9, 2); R('#fffaf0', 3, 16, 4, 2); R('#fffaf0', 17, 16, 4, 2); },
};
export const iconTex = (S, name) => canvasTex(S, 'pp_i_' + name, 28, 28, p => { p.R(O, 0, 0, 28, 28); p.R('#fff4d8', 1, 1, 26, 26); p.c.save(); p.c.translate(2, 2); p.c.beginPath(); p.c.rect(0, 0, 24, 24); p.c.clip(); (ICON[name] || ICON.Clemenceau)(p); p.c.restore(); });

// ---------- a bicycle and its rider's legs and arms, five ways to point, four steps of the pedals ----------
export const BW = 48, BH = 44, BX = 24, BY = 40;                          // one picture, and where the wheels touch the ground
const SLEEVE = { knight: '#a8b0c8', archer: '#6a8a34', mage: '#7a48a8', healer: '#e4e8f8' }, LEGS = { knight: '#6a7494', archer: '#8a5a3c', mage: '#4a3488', healer: '#b8a890' };
export function bikeTex(S, team, cls) {
  const key = `pp_bike${team}_${cls}`; if (S.textures.exists(key)) return key;
  canvasTex(S, key, BW * 5, BH * 8, p => { for (let a = 0; a < 5; a++) for (let f = 0; f < 4; f++) for (const front of [0, 1]) { p.c.save(); p.c.translate(a * BW + BX, (f + front * 4) * BH + BY); bike(p, TEAM[team], SLEEVE[cls] || '#8890a8', LEGS[cls] || '#5a5a80', a, f, front); p.c.restore(); } });
  const t = S.textures.get(key); for (let a = 0; a < 5; a++) for (let f = 0; f < 8; f++) t.add(a * 8 + f, 0, a * BW, f * BH, BW, BH); return key;
}
function bike(p, col, sleeve, legs, a, f, front) {
  const { R, E, P } = p, hi = mixc(col, '#fff4c8', 0.55), q = f / 4 * 6.283, bar = (c, x0, y0, x1, y1, w = 2) => { line(p, O, x0, y0, x1, y1, w + 2); line(p, c, x0, y0, x1, y1, w); };
  const wheel = (x, y, rx, ry) => { ring(p, O, x, y, rx, ry, 3); ring(p, '#d8d4ec', x, y, Math.max(0.6, rx - 1.2), ry - 1.2); for (let k = 0; k < 2; k++) { const s = q * 0.5 + k * 1.571; line(p, '#a8a4c8', x - Math.cos(s) * (rx - 2), y - Math.sin(s) * (ry - 2), x + Math.cos(s) * (rx - 2), y + Math.sin(s) * (ry - 2)); } R(O, x - 1, y - 1, 2, 2); };
  const leg = (hx, hy, px, py, bend, c) => { const kx = (hx + px) / 2 + bend, ky = (hy + py) / 2 - 1.5; bar(c, hx, hy, kx, ky, 3); bar(c, kx, ky, px, py - 1, 2); R(O, px - 2, py - 1, 6, 4); R('#7a4630', px - 1, py, 4, 2); };
  const papers = (x, y) => { if (a === 4) y += 3; for (const [i, d] of [[0, 0], [3, -2], [6, 0]]) { R(O, x + i - 1, y - 7 + d, 4, 8); R('#fffaf0', x + i, y - 6 + d, 2, 7); R('#b8b0c8', x + i + 1, y - 4 + d, 1, 5); } };
  const basket = (x, y) => { papers(x + 1, y); R(O, x - 1, y - 1, 11, 7); R('#d89a50', x, y, 9, 5); for (let k = 0; k < 9; k += 2) R('#a8683a', x + k, y + 1, 1, 4); R('#ffd090', x, y, 9, 1); };
  const cy = Math.sin(q) * 2.8, cx = Math.cos(q) * 2.8;
  if (a === 2) {                                                         // to the side
    if (!front) { leg(-3, -15, -cx, -6 - cy, 4, sh(legs, -0.7)); wheel(-9, -7, 6.4, 6.4); wheel(10, -7, 6.4, 6.4); bar(col, -9, -7, -3, -14); bar(col, -3, -14, 0, -6); bar(col, -9, -7, 0, -6); bar(col, 0, -6, 7, -14); bar(col, -3, -13, 7, -14); bar(col, 7, -17, 10, -7); line(p, hi, -3, -14, 7, -15); R(O, -7, -17, 8, 3); R('#8a4a34', -6, -16, 6, 1); }
    else { leg(-2, -15, cx, -6 + cy, 4, legs); basket(8, -17); bar('#c8c4dc', 5, -18, 9, -18, 1); bar(sleeve, 0, -20, 5, -18); R('#f0c090', 5, -19, 3, 3); }
  } else if (a === 3) {                                                  // toward us and to the side
    if (!front) { wheel(-7, -11, 4.6, 6.2); leg(-5, -16, -4 - cx * 0.7, -8 - cy, 2, sh(legs, -0.7)); bar(col, -7, -11, 0, -8); bar(col, 0, -8, 5, -15); bar(col, -4, -16, 5, -15); }
    else { leg(1, -15, 2 + cx * 0.7, -5 + cy, 3, legs); wheel(7, -6.5, 4.6, 6.4); bar(col, 5, -17, 7, -7); bar('#c8c4dc', 0, -17, 10, -19, 1); basket(3, -17); bar(sleeve, -3, -20, 0, -18); R('#f0c090', 0, -19, 3, 3); }
  } else if (a === 1) {                                                  // away from us and to the side
    if (!front) { wheel(7, -12, 4.6, 6.2); bar(col, 5, -20, 7, -12); basket(4, -21); bar('#c8c4dc', 1, -20, 10, -18, 1); leg(-3, -16, -2 - cx * 0.7, -8 - cy, 3, sh(legs, -0.7)); bar(col, 0, -8, 5, -16); }
    else { wheel(-7, -7, 4.6, 6.4); bar(col, -7, -7, 0, -8); bar(col, -7, -7, -3, -14); leg(1, -15, 2 + cx * 0.7, -7 + cy, 3, legs); R(O, -9, -16, 10, 6); R(col, -8, -15, 8, 4); R(hi, -8, -15, 8, 1); bar(sleeve, 3, -20, 6, -18); }
  } else if (a === 4) {                                                  // toward us
    if (!front) { ring(p, O, 0, -10, 2, 5, 3); }
    else { leg(-4, -14, -5, -5 + cy, -1, legs); leg(3, -14, 4, -5 - cy, 1, legs); ring(p, O, 0, -6.5, 1.4, 6.2, 3); R('#d8d4ec', 0, -11, 1, 9); if (f % 2) R('#8a86a8', 0, -7, 1, 2); bar('#c8c4dc', -9, -18, 9, -18, 1); basket(-5, -15); bar(sleeve, -8, -21, -9, -19); bar(sleeve, 7, -21, 8, -19); E(O, 0, -10, 2.6, 2.6); E('#ffe890', 0, -10, 1.6, 1.6); }
  } else {                                                               // away from us
    if (!front) { ring(p, O, 0, -12, 1.6, 5, 3); bar('#c8c4dc', -9, -20, 9, -20, 1); }
    else { leg(-4, -14, -5, -5 + cy, -1, legs); leg(3, -14, 4, -5 - cy, 1, legs); ring(p, O, 0, -6.5, 1.4, 6.2, 3); R('#d8d4ec', 0, -11, 1, 9); if (f % 2) R('#8a86a8', 0, -7, 1, 2); R(O, -6, -18, 13, 7); R(col, -5, -17, 11, 5); R(hi, -5, -17, 11, 1); papers(-3, -15); R(O, -6, -14, 13, 1); R(col, -5, -13, 11, 2); R('#ff5a5a', 0, -10, 1, 2); bar(sleeve, -8, -21, -9, -20); bar(sleeve, 7, -21, 8, -20); }
  } void P;
}

// ---------- people, animals and small things ----------
const FOLK = [                                                            // coat, trousers or skirt, hat, skin, kind
  ['#4a5078', '#3a3a58', 'bowler', '#f4c8a0'], ['#d86a80', '#a84868', 'cloche', '#f0c098'], ['#3a3450', '#5a5474', 'top', '#e8b888'], ['#fffaf0', '#2f2c48', 'none', '#f0c098'],
  ['#b88850', '#6a5040', 'cap', '#f4c8a0'], ['#4a90c0', '#386a9c', 'wide', '#8a5a40'], ['#88a4d0', '#7088b8', 'kepi', '#e8b888'], ['#e8d8b0', '#b8a078', 'boater', '#b87850'],
];
const HAIR = ['#4a3040', '#7a3c30', '#c8c4d0', '#3a2838', '#b87038', '#2a1c28', '#4a3040', '#e8e4ec'];
function person(p, i, f) {                                                // about three and a half heads tall, a bit rounded, one foot ahead
  const { R, E, P } = p, [coat, low, hat, skin] = FOLK[i], x = 10, skirt = i === 1 || i === 5, hi = sh(coat, 1), lo = sh(coat, -0.9); E(O, x, 34, 7, 1.6, 0.28);
  if (skirt) { P(O, [[x - 4, 19], [x + 4, 19], [x + 8, 33], [x - 8, 33]]); P(low, [[x - 3, 19], [x + 3, 19], [x + 7, 32], [x - 7, 32]]); P(sh(low, 0.9), [[x - 3, 21], [x - 1, 21], [x - 3, 32], [x - 6, 32]]); P(sh(low, -0.8), [[x + 2, 21], [x + 3, 21], [x + 7, 32], [x + 4, 32]]); R('#3a2838', x - 4, 32, 3, 2); R('#3a2838', x + 2, 32, 3, 2); }
  else { P(O, [[x - 5, 22], [x + 5, 22], [x + 6, 34], [x - 6, 34]]); R(low, x - 4, 23, 4, 9); R(sh(low, -0.7), x + 1, 23, 3, 9); R(O, x, 26, 1, 8); R('#4a3038', x - 5, 32, 5, 2); R('#4a3038', x + 1, 32, 5, 2); }
  const arm = (s, up) => { if (up) { P(O, [[x + s * 3, 17], [x + s * 6, 20], [x + s * 11, 8], [x + s * 8, 6]]); P(coat, [[x + s * 4, 17], [x + s * 6, 18.4], [x + s * 9.6, 9], [x + s * 8, 8]]); E(O, x + s * 9.4, 6, 2.4, 2.4); E(skin, x + s * 9.4, 6, 1.5, 1.5); } else { P(O, [[x + s * 3, 15], [x + s * 6, 16], [x + s * 8.4, 24], [x + s * 4.6, 25]]); P(s < 0 ? hi : lo, [[x + s * 4, 16], [x + s * 5.4, 17], [x + s * 7.2, 23], [x + s * 5, 24]]); E(O, x + s * 6.4, 24.6, 2.1, 2.1); E(skin, x + s * 6.4, 24.6, 1.2, 1.2); } };
  arm(-1, false); arm(1, f);
  P(O, [[x - 4, 13], [x + 4, 13], [x + 6, 17], [x + 6, 26], [x - 6, 26], [x - 6, 17]]); P(coat, [[x - 3, 14], [x + 3, 14], [x + 5, 17], [x + 5, 25], [x - 5, 25], [x - 5, 17]]); R(hi, x - 5, 17, 2, 8); R(lo, x + 3, 17, 2, 8);
  if (i === 3) { R('#2f2c48', x - 4, 15, 2, 8); R('#2f2c48', x + 3, 15, 2, 8); P('#ffffff', [[x - 4, 21], [x + 4, 21], [x + 5, 30], [x - 5, 30]]); R('#d8d4e8', x + 2, 22, 2, 8); R('#2a2440', x - 1, 15, 3, 1); } else if (skirt) { R('#fff4e4', x - 2, 14, 4, 2); R(O, x - 4, 20, 8, 1); R('#ffd75e', x, 20, 1, 1); } else { P('#fffaf0', [[x - 2, 14], [x + 3, 14], [x + 1, 19], [x, 19]]); R('#c84a50', x, 15, 1, 3); R('#ffd75e', x, 21, 1, 1); R('#ffd75e', x, 23, 1, 1); }
  E(O, x, 8.6, 6.4, 6.2); E(HAIR[i], x, 8, 5.4, 5.2); E(skin, x + 0.3, 9.4, 4.5, 4.2); R(HAIR[i], x - 4, 6, 9, 1); if (skirt) { R(HAIR[i], x - 5, 8, 2, 5); R(HAIR[i], x + 4, 8, 2, 5); }
  R(O, x - 2, 9, 1, 2); R(O, x + 2, 9, 1, 2); R('#e88878', x - 3, 11, 1, 1); R('#e88878', x + 3, 11, 1, 1); R(sh(skin, -1), x, 11, 1, 1); if (i === 2 || i === 7) R(HAIR[i], x - 2, 12, 5, 1); else R('#a04848', x, 13, 1, 1);
  if (hat === 'bowler') { E(O, x, 6, 7.4, 1.7); E(O, x, 3.6, 5.2, 3.6); E('#6a6494', x, 3.8, 4.2, 2.6); R('#9a94c0', x - 3, 2, 2, 1); } else if (hat === 'top') { E(O, x, 6, 7.4, 1.7); R(O, x - 5, 0, 10, 6); R('#5e588a', x - 4, 0, 8, 5); R('#8a84b4', x - 4, 0, 2, 4); R('#c85868', x - 4, 4, 8, 1); } else if (hat === 'cloche') { E(O, x, 5, 6.6, 4.8); E('#a8447c', x, 4.8, 5.6, 3.8); R('#ffd0d8', x - 5, 6, 11, 1); E('#ffd860', x + 4, 5, 1.6, 1.6); } else if (hat === 'wide') { E(O, x, 5.6, 10, 2.6); E('#ffe8b4', x, 5, 9, 1.7); E(O, x, 3.4, 5, 3); E('#ffe8b4', x, 3.4, 4, 2.2); R('#ff7a8a', x - 4, 4, 8, 1); E('#ff9ab0', x - 4, 3.4, 1.8, 1.6); }
  else if (hat === 'cap') { E(O, x, 4.8, 7, 3.4); E('#a88a6c', x, 4.4, 6, 2.4); R('#ccae88', x - 4, 3, 4, 1); R(O, x + 1, 6, 6, 1); } else if (hat === 'kepi') { P(O, [[x - 5, 1], [x + 5, 1], [x + 6, 7], [x - 6, 7]]); P('#5a7ac0', [[x - 4, 2], [x + 4, 2], [x + 5, 6], [x - 5, 6]]); R('#e05058', x - 4, 2, 8, 1); R('#ffd75e', x, 4, 1, 1); R(O, x - 4, 6, 10, 1); } else if (hat === 'boater') { E(O, x, 5.6, 8, 1.8); E('#fff0c0', x, 5.2, 7, 1.1); R(O, x - 5, 1, 10, 4); R('#fff0c0', x - 4, 2, 8, 1); R('#d85058', x - 4, 3, 8, 2); }
}
export function propTex(S) {
  const T = (k, w, h, f) => canvasTex(S, k, w, h, f);
  for (let i = 0; i < 8; i++) for (const f of [0, 1]) T(`pp_man${i}_${f}`, 22, 36, p => person(p, i, f));
  for (let i = 0; i < 3; i++) T('pp_umb' + i, 24, 15, p => { const c = ['#d84a58', '#3a6ab0', '#e8a83c'][i]; p.R(O, 11, 6, 2, 9); p.E(O, 12, 9, 12, 9); p.c.clearRect(0, 9, 24, 6); p.R(O, 11, 8, 2, 7); p.E(c, 12, 9, 11, 8); p.c.clearRect(0, 9, 11, 6); p.c.clearRect(13, 9, 11, 6); p.R('#6a4a40', 11, 9, 1, 6); p.R(O, 0, 8, 24, 1); p.R(mixc(c, '#ffffff', 0.4), 5, 3, 5, 1); p.R(sh(c, -0.8), 12, 2, 1, 6); });
  // the sign: a blue Paris street plate with a green rim
  T('pp_sign', SW + 2, SH + 4, p => { const { R } = p; p.A('#1a0c30', 0.4, 2, 4, SW, SH); R(O, 0, 0, SW + 1, SH + 1); R('#3a9a6c', 1, 1, SW - 1, SH - 1); R('#7ad0a0', 1, 1, SW - 1, 1); R('#fff8e8', 3, 3, SW - 5, SH - 5); R('#20409a', 4, 4, SW - 7, SH - 7); R('#3458b8', 4, 4, SW - 7, 3); for (const [x, y] of [[1, 1], [SW - 2, 1], [1, SH - 2], [SW - 2, SH - 2]]) R('#ffe9a0', x, y, 2, 2); });
  T('pp_hot', SW + 14, SH + 14, p => { p.A('#ffe060', 0.35, 0, 2, SW + 13, SH + 9); p.A('#ffe060', 0.6, 3, 4, SW + 7, SH + 5); p.R('#fff6b0', 4, 5, SW + 5, SH + 3); });
  T('pp_aim', SW + 8, SH + 8, p => { p.R('#fff8e0', 1, 0, SW + 5, SH + 7); p.R('#fff8e0', 0, 1, SW + 7, SH + 5); });
  T('pp_chain', 60, 12, p => { for (const x of [4, 54]) for (let k = 0; k < 6; k++) p.R(k % 2 ? '#6a6288' : O, x, k * 2, 2, 2); });
  T('pp_note', 430, 31, p => { const { R } = p; R(O, 1, 0, 428, 31); R(O, 0, 1, 430, 29); R('#fff8e6', 1, 1, 428, 29); R('#d8c8a8', 1, 28, 428, 2); R('#b0a090', 3, 3, 424, 1); });
  for (const k of [0, 1]) T('pp_lamp' + k, 48, 60, p => lampPost(p, 24, 58, k));
  T('pp_gleam', 70, 76, p => { for (let k = 7; k; k--) p.E('#ffcc50', 35, 38, 10 + k * 3.4, 14 + k * 3.3, 0.085); });
  // the fountain: a wide basin, a bowl on a foot, water in three steps
  for (let f = 0; f < 3; f++) T('pp_fount' + f, 96, 82, p => {
    const { R, E } = p, x = 48, y = 64; E('#2a1a50', x + 3, y + 3, 45, 14, 0.35); E(O, x, y, 45, 15); E('#c8b0a8', x, y - 1, 44, 14); R('#c8b0a8', x - 44, y - 6, 88, 5); E('#fff0d8', x, y - 6, 44, 13.4); E('#a88c98', x, y - 5, 40, 11.4); E('#3a8ac0', x, y - 5, 39, 10.6); E('#6ac0e0', x - 2, y - 7, 34, 7.6); E('#a8e4f0', x - 4, y - 8, 22, 3.6);
    for (let k = 0; k < 3; k++) ring(p, '#e8fcff', x, y - 5, 14 + ((k * 9 + f * 3) % 24), 3 + ((k * 9 + f * 3) % 24) * 0.27); for (let a = -40; a < 42; a += 10) { const b = Math.sqrt(1 - (a / 45) ** 2) * 14; R('#a08494', x + a, y - 3 + b - 3, 1, 4); }
    R(O, x - 5, y - 30, 10, 26); R('#d8c0b0', x - 4, y - 30, 8, 25); R('#fff4dc', x - 4, y - 30, 2, 25); R('#a88c98', x + 2, y - 30, 2, 25); E(O, x, y - 30, 19, 5.6); E('#d8c0b0', x, y - 30.6, 18, 4.4); E('#fff4dc', x, y - 32, 17.4, 3.4); E('#58b4dc', x, y - 32, 15, 2.4); R(O, x - 3, y - 45, 6, 13); R('#d8c0b0', x - 2, y - 45, 4, 12); R('#fff4dc', x - 2, y - 45, 1, 12); E(O, x, y - 46, 6.4, 2.6); E('#fff4dc', x, y - 46.6, 5.4, 1.7);
    for (const s of [-1, 1]) for (let k = 0; k < 15; k++) { const t = (k + f / 3) / 15; R(k % 3 === f ? '#ffffff' : '#a0e0f4', x + s * (15 + t * 10), y - 32 + t * t * 26, 1.6, 2.6); R(k % 3 === f ? '#ffffff' : '#a0e0f4', x + s * (4 + t * 8), y - 47 + t * t * 15, 1.4, 2); } for (const a of [-6, 7]) for (let k = 0; k < 8; k++) R(k % 3 === f ? '#ffffff' : '#a0e0f4', x + a, y - 28 + k * 3, 1, 2);
    for (let k = 0; k < 10; k++) { const t = Math.abs(k - 4.5) / 4.5; R(k % 3 === f ? '#ffffff' : '#c0f0fc', x - 4 + k * 0.9, y - 59 + t * t * 12, 1.5, 3); } E('#ffffff', x - 25, y - 6, 4, 1.6, 0.8); E('#ffffff', x + 25, y - 6, 4, 1.6, 0.8);
  });
  for (let i = 0; i < 2; i++) T('pp_tree' + i, 84, 92, p => tree(p, 42, 90, 1.5, 31 + i));
  T('pp_tram', 96, 34, p => { const { R, E } = p; R(O, 40, 0, 2, 5); R(O, 34, 0, 14, 1); R(O, 2, 4, 92, 25); R('#2f8a64', 3, 17, 90, 11); R('#7ad0a0', 3, 17, 90, 1); R('#fff4d8', 3, 5, 90, 12); R('#ffffff', 3, 5, 90, 1); R('#e8b850', 3, 21, 90, 1); for (let k = 0; k < 9; k++) { R(O, 6 + k * 10, 7, 8, 9); R('#7ab4d8', 7 + k * 10, 8, 6, 7); R('#d0f0f8', 7 + k * 10, 8, 2, 4); if (k % 3 !== 1) { E('#4a3450', 10 + k * 10, 13, 2, 2.6); } } R('#ffe890', 91, 20, 3, 3); for (const x of [16, 28, 68, 80]) { E(O, x, 29, 4.4, 4.4); E('#b8b4d0', x, 29, 3, 3); E(O, x, 29, 1, 1); } });
  // a rolled newspaper that tumbles, and one that lies on the ground
  for (let f = 0; f < 4; f++) T('pp_roll' + f, 16, 16, p => { const a = f * 0.785, c = Math.cos(a), s = Math.sin(a), q = (l, w) => [[-l, -w], [l, -w], [l, w], [-l, w]].map(([x, y]) => [8 + x * c - y * s, 8 + x * s + y * c]); p.P(O, q(7.4, 3.6)); p.P('#fffaf0', q(6.4, 2.5)); p.P('#e04a50', q(1, 2.5)); line(p, '#a8a0c0', 8 - 5 * c, 8 - 5 * s, 8 - 2.5 * c, 8 - 2.5 * s); line(p, '#a8a0c0', 8 + 2.5 * c, 8 + 2.5 * s, 8 + 5 * c, 8 + 5 * s); });
  T('pp_flat', 17, 11, p => { p.P(O, [[3, 1], [16, 1], [14, 10], [0, 10]]); p.P('#fffaf0', [[4, 2], [15, 2], [13, 9], [1, 9]]); p.R('#4a4468', 5, 3, 8, 1); p.R('#b0a8c4', 4, 5, 4, 3); p.R('#b0a8c4', 9, 5, 4, 1); p.R('#b0a8c4', 9, 7, 3, 1); });
  T('pp_dot', 4, 4, p => { p.R(O, 0, 0, 4, 4); p.R('#ffffff', 1, 1, 2, 2); }); T('pp_spot', 26, 13, p => { ring(p, O, 13, 6.5, 11, 5, 2); ring(p, '#fff6c0', 13, 6, 11, 5, 1); });
  T('pp_puddle', 60, 14, p => { p.E('#4a4c88', 30, 7, 29, 6.4, 0.6); p.E('#a8c4ec', 30, 6.6, 27, 5.4, 0.7); p.E('#e8f4ff', 24, 5, 14, 2, 0.6); });
  T('pp_coin', 7, 7, p => { p.E(O, 3.5, 3.5, 3.5, 3.5); p.E('#ffd040', 3.5, 3.5, 2.5, 2.5); p.R('#fffbd0', 2, 2, 1, 2); });
  // the dog: sitting, and two steps of a run, always to the right
  for (let f = 0; f < 3; f++) T('pp_dog' + f, 24, 18, p => {
    const { R, E, P } = p, c = '#d89048', d = '#a8643c', w = '#fff0d8'; if (!f) { E(O, 9, 12, 5.4, 5.6); E(c, 9, 12, 4.4, 4.6); R(O, 11, 8, 5, 10); R(c, 12, 9, 3, 8); R(w, 13, 10, 2, 7); P(O, [[5, 14], [1, 10], [2, 9], [7, 12]]); } else { E(O, 10, 10, 7.4, 4); E(c, 10, 10, 6.4, 3); R(w, 8, 11, 7, 2); for (const [x, s] of f === 1 ? [[4, -2], [7, 1], [13, -1], [16, 2]] : [[5, 1], [7, -1], [13, 2], [15, -1]]) { line(p, O, x, 12, x + s, 16, 3); line(p, c, x, 12, x + s, 16); } P(O, [[4, 9], [0, 3], [2, 3], [7, 8]]); }
    const hy = f ? 7 : 5; E(O, 17, hy, 4.4, 4); E(c, 17, hy, 3.4, 3); R(O, 19, hy - 1, 5, 4); R(w, 19, hy, 4, 2); R(O, 23, hy - 1, 1, 2); R(O, 18, hy - 1, 1, 1); P(O, [[13, hy - 4], [17, hy - 3], [15, hy + 4], [13, hy + 3]]); P(d, [[14, hy - 3], [16, hy - 2], [15, hy + 3], [14, hy + 2]]); R('#d84a50', 13, hy + 4, 5, 1);
  });
  for (let f = 0; f < 3; f++) T('pp_dove' + f, 14, 12, p => { const { E, R, P } = p; E(O, 6, 8, 5, 3.4); E('#a8b0d0', 6, 8, 4, 2.4); E(O, 11, 5, 2.6, 2.6); E('#7a88b0', 11, 5, 1.6, 1.6); R('#ffa850', 13, 5, 1, 1); R('#8ad0a0', 9, 7, 2, 1); if (f) { P(O, f === 1 ? [[3, 8], [1, 0], [9, 6]] : [[3, 7], [2, 12], [9, 8]]); P('#e0e4f4', f === 1 ? [[4, 7], [2.4, 2], [8, 6]] : [[4, 7], [3, 11], [8, 8]]); } else { R('#e87a6a', 5, 11, 1, 1); R('#e87a6a', 7, 11, 1, 1); } });
  const Q = [
    ({ E, P }) => { E(O, 8, 9, 7.6, 5.6); E('#d8843c', 8, 8.6, 6.4, 4.4); for (const x of [3, 6, 9, 12]) P('#ffc870', [[x, 5], [x + 2, 5], [x + 1, 12]]); p0(E); },
    ({ R, P }) => { R(O, 1, 3, 14, 11); R('#fffaf0', 2, 4, 12, 9); P('#c8bcd8', [[2, 4], [14, 4], [8, 10]]); R('#d83c48', 7, 8, 3, 3); },
    ({ E, R }) => { E(O, 8, 8, 6.4, 6.4); E('#ffd040', 8, 8, 5.4, 5.4); E('#e09c28', 8, 8, 3.8, 3.8); R('#fff8c0', 7, 5, 2, 6); },
    ({ E, R, P }) => { R('#2f8a4c', 7, 8, 2, 8); P('#4ab060', [[9, 13], [13, 9], [12, 13]]); E(O, 8, 5.5, 5, 5); E('#e8405c', 8, 5.5, 4, 4); E('#ff90a0', 7, 4.6, 2, 1.8); },
    ({ E, R, P }) => { E(O, 8, 9.5, 6.4, 6); E('#e04840', 8, 9.5, 5.4, 5); E('#ff9a80', 6, 7.6, 1.8, 1.8); R(O, 8, 1, 1, 4); P('#58b850', [[9, 3], [13, 1], [12, 4]]); },
  ]; function p0(E) { E('#fff4d8', 8, 13.6, 4, 2.4); }
  Q.forEach((f, i) => T('pp_t' + i, 16, 16, p => f(p)));
  doorTex(S);
}

// ---------- small pictures for the story pages, 116 by 92 ----------
export function pageTex(S, i) {
  return canvasTex(S, 'pp_page' + i, 116, 92, p => {
    const { R } = p, c = p.c; R(O, 0, 0, 116, 92); R('#fff4d8', 1, 1, 114, 90); c.save(); c.beginPath(); c.rect(3, 3, 110, 86); c.clip(); c.imageSmoothingEnabled = false;
    if (!i) { c.drawImage(S.textures.get(sceneTex(S, 0)).getSourceImage(), 185, 40, 110, 86, 3, 3, 110, 86); for (const [k, x] of [[2, 14], [6, 80]]) c.drawImage(S.textures.get(`pp_man${k}_0`).getSourceImage(), x, 50); }
    else { R(['', '#c87a70', '#5a8ab0', '#6a9a78'][i], 3, 3, 110, 86); const two = [[], ['Clemenceau', 'German delegates'], ['Ho Chi Minh', 'Arabs'], ['U.S. Congress', 'Russian Bolsheviks']][i]; two.forEach((n, k) => { c.drawImage(S.textures.get(iconTex(S, n)).getSourceImage(), 6 + k * 48, 6 + k * 24, 56, 56); }); }
    c.restore();
  });
}
export function paintAll(S) { propTex(S); for (let i = 0; i < 3; i++) sceneTex(S, i); }

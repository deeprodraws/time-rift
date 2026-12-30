// Street Football (chapter 27): a small square on a steep hill above a bay, somewhere in Latin America.
//
// The town is painted once, in plain daylight (town). Each time of day then paints its own sky, mountains
// and water, lays the town over them in the color of that hour, and switches on its lamps (sceneTex).
// Goals, people, the dog and the ball are pictures of their own, because they move.
import { canvasTex, painter, sh, mixc, rng, LINE } from '../../fight/paint.js';

export const BACK = 136, FRONT = 217;                                      // where the houses touch the square, and how near to us anybody comes
export const TEAM = ['#e0404c', '#2f9a5c', '#8a5ae0', '#f0a828'];
export const SW = 98, SH = 33;                                            // a sign
// The four goals. Two hang on walls at the back (x is the middle), two stand at the sides and look at each other.
export const GOALS = [
  { x: 40, y: 184, side: -1, sx: 50, sy: 103, col: '#f0b020' }, { x: 154, y: BACK, side: 0, sx: 154, sy: 78, col: '#18a0a8' },
  { x: 280, y: BACK, side: 0, sx: 280, sy: 78, col: '#e8506c' }, { x: 440, y: 184, side: 1, sx: 430, sy: 103, col: '#7a5ad0' },
];
export const HALF = 31, TOP = 150, LOW = 216;                              // half as wide as a goal at the back; from where to where a side goal reaches
export const mouth = (side, y) => { const d = 50 - 12 * (y - TOP) / (LOW - TOP); return side < 0 ? d : 480 - d; };       // a side goal leans a little, like everything that comes toward us
const O = LINE;
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; return { c, g, p: painter(g) }; };
const line = (p, col, x0, y0, x1, y1, w = 1) => { const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); for (let i = 0; i <= n; i++) p.R(col, x0 + (x1 - x0) * i / n - (w - 1) / 2, y0 + (y1 - y0) * i / n - (w - 1) / 2, w, w); };
const ring = (p, col, x, y, rx, ry, w = 1, a = 1, gap = 0) => { const n = Math.ceil(7 * Math.max(rx, ry)); p.c.globalAlpha = a; for (let i = 0; i < n; i++) { if (gap && i % gap === 0) continue; const q = i / n * 6.283; p.R(col, x + Math.cos(q) * rx - w / 2, y + Math.sin(q) * ry - w / 2, w, w); } p.c.globalAlpha = 1; };

// ---------- houses ----------
const GLASS = '#3a5078', lights = [];                                     // every window that can be lit: [x, y, w, h]
const cover = (x, y, w, h) => { for (let i = lights.length - 1; i >= 0; i--) { const [a, b, c, d] = lights[i]; if (a + c > x && a < x + w && b + d > y && b < y + h) lights.splice(i, 1); } };      // something new stands in front of these
function win(p, x, y, w, h, shut, lit) {
  const { R } = p; R('#fff2dc', x - 1, y - 1, w + 2, h + 2); R(GLASS, x, y, w, h); R('#8ab8d0', x, y, w, Math.max(1, h >> 2)); R('#c8e4ec', x, y + 1, 1, h >> 1); if (w > 4) R('#fff2dc', x + (w >> 1), y, 1, h); if (h > 6) R('#fff2dc', x, y + (h >> 1), w, 1);
  if (shut) for (const a of [x - 4, x + w + 1]) { R(sh(shut, -1.2), a, y - 1, 3, h + 2); R(shut, a, y - 1, 2, h + 2); for (let k = 0; k < h; k += 2) R(sh(shut, 0.9), a, y + k, 2, 1); }
  if (lit) lights.push([x, y, w, h]);
}
function pots(p, x, y, w, seed) { const { R } = p, r = rng(seed + 9); R('#8a4630', x, y, w, 2); R('#d8784a', x, y, w, 1); for (let k = 0; k < w * 0.9; k++) R(r() < 0.6 ? '#2f7a44' : '#58a850', x + r() * (w - 1), y - 1 - r() * 2, 2, 2); for (let k = 0; k < w / 3; k++) R(['#ff4a6a', '#ff9ac0', '#ffe060'][Math.floor(r() * 3)], x + r() * (w - 1), y - 3 + r() * 2, 2, 1); }
function tiles(p, x, y, w, h, over = 2) {                                  // a sloping roof of clay tiles, seen from the front
  const { R, A } = p; for (let a = 0; a < h; a++) { const q = over * a / h; R(a % 3 === 2 ? '#8a3a34' : '#c86440', x - q, y + a, w + q * 2, 1); } for (let b = -over; b < w + over; b += 3) for (let a = 0; a < h; a++) if (b > -over * a / h && b < w + over * a / h) { R(a % 3 === 0 ? '#f0a070' : '#e08454', x + b, y + a, 1, 1); R('#9a4438', x + b + 2, y + a, 1, 1); }
  R('#ffc08a', x, y, w, 1); A('#3a1a48', 0.4, x, y + h, w, 2);
}
function tin(p, x, y, w, h, col) { const { R, A } = p; R(sh(col, -0.6), x - 1, y, w + 2, h); for (let b = -1; b < w + 1; b += 2) R(sh(col, 0.5), x + b, y, 1, h); R('#ffffff', x + w * 0.5, y, w * 0.3, 1); A('#3a1a48', 0.35, x, y + h, w, 1); }
function tank(p, x, y) { const { R } = p; R(O, x - 1, y - 9, 9, 9); R('#3a78c0', x, y - 8, 7, 8); R('#7ab4e8', x + 1, y - 8, 2, 8); R('#24508a', x, y - 5, 7, 1); R(O, x + 1, y - 10, 5, 2); }
// One house of the hill. The sun stands to the right, so the right edge is bright and the left one cool.
function house(p, x, base, w, h, col, seed) {
  const { R, A } = p, r = rng(seed * 7 + 5), y = base - h, hi = sh(col, 1), lo = sh(col, -0.9), trim = r() < 0.5 ? '#fff2dc' : sh(col, -1.3); cover(x - 1, y - 6, w + 2, h + 6);
  R(O, x - 1, y - 1, w + 2, h + 1); R(col, x, y, w, h); R(lo, x, y, 3, h); R(hi, x + w - 2, y, 2, h); for (let k = 0; k < w * h / 60; k++) R(r() < 0.5 ? sh(col, 0.35) : sh(col, -0.35), x + 3 + r() * (w - 8), y + r() * h, 2 + r() * 3, 1);
  R(sh(col, -1.4), x, base - 3, w, 3); if (r() < 0.45) { const b = x + 4 + r() * (w - 14), c = y + h * 0.5 + r() * 5; for (let a = 0; a < 3; a++) for (let k = 0; k < 3; k++) R(a % 2 ? '#b85a40' : '#d07850', b + k * 3 + a % 2, c + a * 2, 2, 1); }      // where the plaster has come off there is brick
  const kind = Math.floor(r() * 3); if (kind === 0) tiles(p, x - 1, y - 5, w + 2, 6); else if (kind === 1) tin(p, x - 1, y - 2, w + 2, 4, ['#7a9aa8', '#b87a5a', '#5a9a88'][Math.floor(r() * 3)]); else { R(O, x - 2, y - 3, w + 4, 4); R(trim, x - 1, y - 2, w + 2, 2); if (w > 20) tank(p, x + 3 + r() * (w - 14), y - 2); }
  const shut = [null, '#2f8a78', '#3a64b0', '#c8484a', null][Math.floor(r() * 5)], gap = shut ? 14 : 10, n = Math.max(1, Math.floor((w - 4) / gap)), rows = Math.max(1, Math.floor((h - 4) / 13)), door = Math.floor(r() * n);
  for (let j = 0; j < rows; j++) for (let k = 0; k < n; k++) { const a = Math.round(x + (k + 0.5) * w / n - 2), b = y + 5 + j * 13; if (j === rows - 1 && k === door && h > 20) { R(trim, a - 1, base - 12, 7, 12); R(shut || '#7a4a3a', a, base - 11, 5, 11); R(sh(shut || '#7a4a3a', 0.8), a, base - 11, 1, 11); R('#ffd75e', a + 3, base - 6, 1, 1); } else { win(p, a, b, 5, 7, shut, r() < 0.7); if (r() < 0.4) pots(p, a - 1, b + 8, 7, seed + k); } }
  A('#2a1450', 0.16, x, y, Math.max(3, w * 0.3), h);
}
function bush(p, x, y, s, seed) { const { E, R } = p, r = rng(seed); E('#1c4a40', x + 1, y + 1, 7 * s, 5 * s); E('#2f7a4a', x, y, 6.4 * s, 4.4 * s); E('#4fa050', x + 1.5 * s, y - 1.4 * s, 4 * s, 2.6 * s); for (let k = 0; k < 9 * s; k++) R(['#8cc858', '#256a44', '#ff6aa0'][Math.floor(r() * 2.5)], x - 5 * s + r() * 10 * s, y - 3 * s + r() * 6 * s, 2, 1); }
function palm(p, x, y, h, lean, s = 1, seed = 1) {                          // y: the foot; the crown is where the trunk ends
  const { R, P } = p, r = rng(seed); let cx = x; for (let k = 0; k <= h; k++) { const t = k / h; cx = x + lean * t * t; const w = (3 - t) * s; R(O, cx - w / 2 - 1, y - k, w + 2, 1); R(k % 4 === 0 ? '#5a3a3a' : '#a87850', cx - w / 2, y - k, w, 1); R('#e0b078', cx + w / 2 - 1, y - k, 1, 1); }
  const top = y - h; for (const pass of [0, 1]) for (let i = 0; i < 9; i++) {
    const a = -2.9 + i * 0.68 + r() * 0.1, L = (13 + r() * 3) * s, bend = 8 * s; let px = cx, py = top; for (let k = 1; k <= 10; k++) { const t = k / 10, qx = cx + Math.cos(a) * L * t, qy = top + Math.sin(a) * L * 0.62 * t + bend * t * t, w = (1 - t * 0.7) * 3.4 * s; if (!pass) P(O, [[px, py - 2], [qx, qy - 1], [qx, qy + w + 1], [px, py + w + 1]]); else { P(i % 2 ? '#2f7a48' : '#3f9450', [[px, py - 1], [qx, qy - 0.5], [qx, qy + w], [px, py + w]]); R('#9cd060', qx - 1, qy - 1, 2, 1); } px = qx; py = qy; }
  } R('#8a5030', cx - 2 * s, top, 2, 3); R('#b87040', cx + s, top + 1, 2, 3);
}

// ---------- the town, in daylight ----------
const WALLS = ['#e87858', '#f0b848', '#5ab0a8', '#d86888', '#6a90d0', '#f0dcb0', '#90b860', '#b080c8', '#f09868', '#78c0d0'];
let townPic = null;
function town() {
  if (townPic) return townPic; const { c, p } = canvas(480, 270), { R, A, E, P } = p, r = rng(41); lights.length = 0;
  // the hill itself, green between the houses
  P('#2f6a48', [[0, 0], [150, 0], [214, 44], [262, 62], [306, 84], [334, 110], [340, BACK], [0, BACK]]); for (let k = 0; k < 260; k++) { const x = r() * 320, y = Math.max(0, (x - 140) * 0.52) + r() * 80; if (y < 130) R(['#3f8450', '#255a44', '#5aa054'][k % 3], x, y, 3, 2); }
  // rows of houses, from the top of the hill down to the square
  let n = 0; for (const [base, to, hh] of [[14, 118, 20], [30, 160, 22], [46, 196, 24], [62, 224, 25], [78, 268, 26], [95, 306, 27], [113, 330, 29]]) { let x = -6 - (n * 7) % 11; while (x < to - 12) { const w = 19 + Math.floor(r() * 13); if (r() < 0.1) { bush(p, x + 6, base - 6, 1.1, n); x += 13; } else { house(p, x, base - Math.floor(r() * 4), Math.min(w, to - x), hh + Math.floor(r() * 5), WALLS[(n * 3 + Math.floor(base / 16)) % 10], n + 3); x += w + 1; } n++; } bush(p, to + 1, base - 3, 1, n); }
  palm(p, 92, 62, 26, 5, 0.7, 4); palm(p, 212, 74, 22, -4, 0.6, 7); palm(p, 316, 104, 24, 6, 0.65, 9);
  // laundry between the houses
  for (const [x, y, w] of [[8, 45, 44], [306, 101, 30]]) { for (let k = 0; k <= w; k++) R('#f4ecd8', x + k, y + Math.sin(k / w * 3.14) * 3, 1, 1); for (let k = 3; k < w - 5; k += 7) { const c2 = ['#ffffff', '#ff7a6a', '#7ac8e0', '#ffe070'][(k / 7 | 0) % 4], b = y + 1 + Math.sin(k / w * 3.14) * 3; R(sh(c2, -0.8), x + k, b, 5, 6); R(c2, x + k, b, 4, 5); } }
  church(p, 353, BACK);
  // the three big houses around the square
  front(p, -2, 58, 100, '#f0a850', '#c8503c', 1); front(p, 100, 60, 108, '#58b0b0', '#fff2dc', 2); front(p, 230, 60, 100, '#e87480', '#fff2dc', 3);
  stairs(p);
  // the low wall toward the bay, and what stands on it
  R(O, 330, BACK - 13, 150, 13); R('#e8d0a8', 330, BACK - 12, 150, 12); R('#fff4d8', 330, BACK - 13, 150, 2); R('#b08c84', 330, BACK - 2, 150, 2); for (let x = 336; x < 480; x += 12) { R('#a07c80', x, BACK - 9, 6, 6); R('#c8a494', x + 1, BACK - 8, 5, 5); } for (const x of [386, 452]) pots(p, x, BACK - 15, 18, x);
  ground(p); below(p); lamp(p, 203, 149); lamp(p, 329, 149); for (const x of [84, 394]) { E('#3a1a50', x + 2, 148, 6, 1.8, 0.35); R(O, x - 2, 90, 5, 59); R('#8a5a48', x - 1, 90, 3, 57); R('#d89868', x + 1, 90, 1, 57); }
  // pots, a bench and a crate of fruit in the corners, where nobody runs
  for (const [x, y, k] of [[12, 146, 2], [470, 146, 3], [474, 226, 5], [6, 228, 7]]) { E('#3a2050', x + 2, y, 8, 2.4, 0.3); P(O, [[x - 6, y - 9], [x + 7, y - 9], [x + 5, y + 1], [x - 4, y + 1]]); P('#c86a44', [[x - 5, y - 8], [x + 6, y - 8], [x + 4, y], [x - 3, y]]); R('#f0a070', x + 3, y - 8, 2, 7); bush(p, x, y - 13, 1.1, k); }
  return townPic = c;
}
// A big house at the edge of the square: a door, tall windows, painted base.
function front(p, x, y, w, col, trim, i) {
  const { R, A } = p, r = rng(i * 13), h = BACK - y, hi = sh(col, 0.8), lo = sh(col, -0.8); cover(x - 4, y - 7, w + 8, h + 7); R(O, x - 1, y - 1, w + 2, h + 1); R(col, x, y, w, h); for (let k = 0; k < w * h / 45; k++) R(r() < 0.55 ? sh(col, 0.3) : sh(col, -0.3), x + r() * (w - 6), y + r() * h, 2 + r() * 5, 1);
  R(lo, x, y, 4, h); R(hi, x + w - 3, y, 3, h); R(sh(col, -1.5), x, BACK - 13, w, 13); R(sh(col, -1), x, BACK - 14, w, 1); tiles(p, x - 2, y - 7, w + 4, 9, 3);
  if (i === 1) { for (const a of [14, 40, 68]) { R(trim, a - 2, y + 7, 14, 22); R(sh(trim, 0.6), a - 1, y + 8, 12, 21); win(p, a + 1, y + 10, 8, 18, null, true); } for (const a of [12, 58]) { win(p, a, y + 43, 9, 16, '#2f7a8a', true); pots(p, a - 2, y + 61, 13, a); } R(sh(col, -1), 0, y + 36, w - 2, 1); R(trim, 0, y + 35, w - 2, 1); }
  else for (const a of [6, w - 15]) { win(p, x + a, y + 12, 8, 15, '#2f7a8a', true); win(p, x + a, y + 42, 8, 15, '#2f7a8a', true); pots(p, x + a - 2, y + 59, 12, a); }
  if (i > 1) { const m = x + 54 - (i === 3 ? 4 : 0); R(sh(col, -1), x + 4, y + 35, w - 8, 1); R(trim, x + 4, y + 34, w - 8, 1); for (const a of [-20, 0, 20]) { win(p, m + a - 4, y + 11, 8, 15, ['#e8a838', '#3a64b0'][i - 2], true); pots(p, m + a - 6, y + 28, 12, i * 9 + a); } }
}
function stairs(p) {                                                      // the steep steps between the two houses at the back
  const { R, A } = p; for (let y = 58; y < BACK; y += 3) { const t = (y - 58) / 78, w = 11 + t * 11, x = 219 - w / 2; R('#3a6a48', 208, y, 22, 3); R('#8a7488', x - 1, y, w + 2, 3); R(['#f0c878', '#e88868', '#78b8b0'][(y / 3 | 0) % 3], x, y + 1, w, 2); R('#fff0d0', x, y, w, 1); A('#2a1450', 0.3, x, y, w * 0.25, 3); } for (const s of [0, 1]) line(p, '#5a4458', s ? 231 : 208, BACK - 10, s ? 225 : 213, 60, 1);
}
function church(p, x, base) {
  const { R, P, E } = p, w = '#f8ecd8', d = '#c8b0c0'; for (const s of [-1, 1]) { const a = x + s * 13; R(O, a - 6, base - 62, 12, 50); R(w, a - 5, base - 61, 10, 49); R(d, a - 5, base - 61, 3, 49); R('#5a78a8', a - 1, base - 55, 3, 7); R('#5a4a70', a - 1, base - 38, 3, 5); for (const q of [44, 29]) R('#e8b858', a - 6, base - q, 12, 2); P(O, [[a - 7, base - 61], [a, base - 76], [a + 7, base - 61]]); P('#3a78a8', [[a - 5, base - 62], [a, base - 74], [a + 5, base - 62]]); P('#7ab8d8', [[a + 1, base - 62], [a, base - 74], [a + 5, base - 62]]); R('#ffe090', a, base - 80, 1, 6); R('#ffe090', a - 1, base - 78, 3, 1); lights.push([a - 1, base - 55, 3, 7]); }
  R(O, x - 9, base - 46, 18, 34); R(w, x - 8, base - 45, 16, 33); P(O, [[x - 9, base - 45], [x, base - 56], [x + 9, base - 45]]); P(w, [[x - 7, base - 45], [x, base - 54], [x + 7, base - 45]]); E('#8a5a88', x, base - 40, 4, 4); E('#ffc860', x, base - 40, 2.6, 2.6); R('#e8b858', x - 8, base - 33, 16, 1); R('#6a4048', x - 3, base - 27, 6, 15); R('#a86a58', x - 2, base - 26, 2, 14);
}
function ground(p) {                                                      // old paving stones, worn round, with a football field drawn in chalk
  const { R, A } = p, r = rng(9), C = ['#d8a078', '#e0ac84', '#cc946e', '#e4b48c', '#d09a80', '#dca47c']; R('#a06a60', 0, BACK, 480, 100);
  let y = BACK + 1, k = 0; while (y < 233) { const t = (y - BACK) / 96, h = 4 + Math.round(t * 4), w = 13 + t * 12; for (let x = 240 - 30 * w + (k % 2) * w / 2; x < 480; x += w) { if (x + w < 0) continue; const j = r() * 3 - 1.5, c = C[Math.floor(r() * 6)]; R(c, x + j, y, w - 1, h - 1); R(sh(c, 0.6), x + j + 1, y, w - 3, 1); if (r() < 0.16) R(sh(c, -0.6), x + j + 3 + r() * 6, y + 1 + r() * (h - 3), 3 + r() * 4, 1); if (r() < 0.05) { R('#6a9a50', x + j - 1, y + h - 2, 3, 2); R('#8cc058', x + j, y + h - 3, 1, 1); } } y += h; k++; }
  A('#5a2a58', 0.34, 0, BACK, 330, 5); A('#5a2a58', 0.16, 0, BACK + 5, 330, 5);
  const W = '#fff8ec', chalk = (x0, y0, x1, y1) => { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0)); for (let i = 0; i < n; i++) if (r() < 0.86) A(W, 0.45 + r() * 0.35, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, 2, 2); };
  ring(p, W, 240, 186, 46, 19, 2, 0.62, 9); p.E(W, 240, 186, 3, 1.8, 0.7); chalk(240, 206, 240, 224); chalk(52, 224, 428, 224); for (const g of GOALS) if (!g.side) { chalk(g.x - 42, BACK + 3, g.x - 48, BACK + 21); chalk(g.x - 48, BACK + 21, g.x + 48, BACK + 21); chalk(g.x + 42, BACK + 3, g.x + 48, BACK + 21); } else { const q = g.side < 0 ? 1 : -1, a = g.side < 0 ? 0 : 480; chalk(a + q * 52, TOP - 5, a + q * 86, TOP - 5); chalk(a + q * 86, TOP - 5, a + q * 78, 224); }
}
function below(p) {                                                       // the wall at the edge, and the roofs of the next street far down
  const { R, A, P } = p, r = rng(5); R('#24506a', 0, 236, 480, 34);
  for (const [x, y, w, k] of [[-10, 250, 66, 0], [60, 257, 58, 1], [122, 248, 74, 2], [200, 256, 60, 0], [264, 249, 70, 1], [338, 257, 56, 2], [398, 250, 90, 0]]) { const c = WALLS[(k * 3 + x + 20) % 10] || '#e87858'; R(sh(c, -1), x, y, w, 24); R(sh(c, -0.4), x + 3, y, w - 6, 24); if (k === 2) { tin(p, x, y - 6, w, 14, '#8a7a90'); } else { P(O, [[x - 3, y + 7], [x + 4, y - 8], [x + w - 4, y - 8], [x + w + 3, y + 7]]); for (let a = 0; a < 14; a++) { const q = 5 - a * 0.5; R(a % 3 === 2 ? '#7a3440' : '#b45a48', x - 2 + q, y - 7 + a, w + 4 - q * 2, 1); for (let b = x + q; b < x + w - q; b += 4) R(a % 3 === 0 ? '#e89870' : '#cc7454', b, y - 7 + a, 2, 1); } } if (k === 1) tank(p, x + 12, y - 4); }
  bush(p, 58, 252, 1.6, 3); bush(p, 196, 254, 1.5, 8); bush(p, 334, 252, 1.6, 5); void r;
  A('#2a1048', 0.4, 0, 238, 480, 5); R(O, 0, 226, 480, 13); R('#d8b490', 0, 230, 480, 8); R('#fff0d0', 0, 227, 480, 2); R('#ecd0a4', 0, 229, 480, 2); for (let x = 4; x < 480; x += 17) { R('#a8827c', x, 231, 1, 6); R('#e8c8a0', x + 4, 233, 5, 1); } R('#8a6470', 0, 237, 480, 1);
}
function lamp(p, x, y) { const { R, P, E } = p; E('#3a1a50', x + 2, y, 5, 1.6, 0.35); R(O, x - 1, y - 38, 3, 38); R('#4a7a78', x, y - 38, 1, 38); R(O, x - 3, y - 3, 7, 3); R(O, x - 1, y - 40, 3, 3); P(O, [[x - 4, y - 48], [x + 5, y - 48], [x + 3, y - 39], [x - 2, y - 39]]); P('#e8f0e8', [[x - 3, y - 47], [x + 4, y - 47], [x + 2, y - 40], [x - 1, y - 40]]); R(O, x - 2, y - 51, 5, 3); }
const LAMPS = [[203, 149], [329, 149]];

// ---------- three times of day ----------
const DAY = [
  { sky: ['#5a9ad0', '#98c0d0', '#ffdca0', '#ffc070'], sea: ['#e8b888', '#3f88a8'], hill: ['#8a90b4', '#5a7c98', '#3a6a70'], mul: ['#fff6e0', '#ffe8d0'], sun: [408, 38, '#fff6c8'] },
  { sky: ['#4a4a98', '#a85a98', '#f87a70', '#ffc060'], sea: ['#ffb070', '#5a5a98'], hill: ['#8a5a90', '#5f4a88', '#3c3c70'], mul: ['#ffb890', '#b48ab8'], sun: [408, 62, '#fff0a0'] },
  { sky: ['#0f1640', '#1c2a62', '#304a86', '#5a6ca0'], sea: ['#4a6aa8', '#1a2c60'], hill: ['#2c3a74', '#22305f', '#1a2650'], mul: ['#7c84cc', '#646cb4'], sun: null },
];
export function sceneTex(S, i) {
  return canvasTex(S, 'fb_scene' + i, 480, 270, p => {
    const d = DAY[i], { R, E, A, P } = p, g = p.c, C = d.sky, r = rng(3), night = i === 2;
    for (let y = 0; y < 80; y++) { const q = Math.min(2.99, y / 74 * 3), k = Math.floor(q); R(mixc(C[k], C[k + 1], Math.round((q - k) * 5) / 5), 0, y, 480, 1); }
    if (night) { for (let k = 0; k < 60; k++) A('#ffffff', 0.4 + r() * 0.6, 200 + r() * 280, r() * 52, 1, 1); E('#fff8d8', 414, 22, 8, 8); E(C[0], 410, 20, 7, 7); }
    else for (const [x, y, w] of [[352, 12, 34], [446, 24, 38], [388, 34, 26], [286, 20, 40]]) { E(mixc(C[1], '#ffffff', 0.35), x, y + 1, w / 2, 2.4); E(mixc(C[2], '#ffffff', 0.6), x + 4, y, w / 3, 1.8); }
    if (d.sun) { const [x, y, c] = d.sun; for (const [q, a] of [[26, 0.16], [18, 0.22], [12, 0.35]]) E(c, x, y, q, q, a); E(c, x, y, 7.5, 7.5); }
    // mountains around the bay: a far chain, and the steep round rocks that stand in the water
    P(d.hill[0], [[250, 74], [280, 58], [306, 64], [338, 50], [362, 62], [384, 56], [430, 66], [462, 52], [480, 58], [480, 80], [250, 80]]);
    P(d.hill[1], [[424, 82], [430, 66], [438, 50], [446, 42], [453, 43], [460, 56], [466, 70], [480, 74], [480, 84], [424, 84]]); P(mixc(d.hill[1], C[3], 0.35), [[446, 42], [444, 50], [440, 62], [436, 74], [430, 78], [432, 64], [438, 50]]); P(d.hill[1], [[320, 80], [340, 70], [356, 72], [372, 82]]);
    for (let y = 76; y < BACK; y++) { const t = Math.min(1, (y - 76) / 34); R(mixc(d.sea[0], d.sea[1], Math.round(t * 7) / 7), 240, y, 240, 1); } if (d.sun) for (let y = 77; y < 122; y += 2) { const w = 3 + r() * (6 + (y - 76) * 0.35); A(d.sun[2], 0.75 - (y - 76) * 0.012, d.sun[0] - w / 2 + r() * 4 - 2, y, w, 1); } else for (let y = 78; y < 118; y += 3) A('#d8e4ff', 0.35, 412 + r() * 7 - 3, y, 3 + r() * 5, 1);
    for (let k = 0; k < 46; k++) A(mixc(d.sea[0], '#ffffff', 0.4), 0.45, 330 + r() * 150, 80 + r() * 40, 3 + r() * 6, 1);
    // the harbor town far below, a beach, and small boats
    P(d.hill[2], [[330, 112], [372, 106], [404, 113], [440, 109], [480, 100], [480, BACK], [330, BACK]]); for (let k = 0; k < 130; k++) { const x = 330 + r() * 148, y = 111 + r() * 14 - (x > 440 ? 6 : 0); R(night ? '#26346a' : mixc(['#ffe8c8', '#f0a880', '#e8d0c0'][k % 3], d.hill[2], i * 0.35), x, y, 3, 3); R(night ? '#1a2650' : mixc('#b0584a', d.hill[2], i * 0.35), x, y, 3, 1); if (night || (i && k % 3 === 0)) R('#ffd070', x + 1, y + 1, 1, 1); } line(p, night ? '#5a78a8' : '#fff0c0', 334, 111, 372, 105);
    for (const [x, y] of [[388, 92], [366, 99], [436, 97], [470, 88]]) { R(night ? '#101a48' : '#5a3a58', x, y, 7, 2); P(night ? '#8a98d0' : '#fff4e0', [[x + 3, y - 7], [x + 7, y - 1], [x + 3, y - 1]]); if (night) R('#ffd070', x + 1, y - 1, 1, 1); }
    // the town in the light of the hour
    const m = canvas(480, 270); m.g.drawImage(town(), 0, 0); m.g.globalCompositeOperation = 'multiply'; const gr = m.g.createLinearGradient(480, 30, 0, 250); gr.addColorStop(0, d.mul[0]); gr.addColorStop(1, d.mul[1]); m.g.fillStyle = gr; m.g.fillRect(0, 0, 480, 270); m.g.globalCompositeOperation = 'destination-in'; m.g.drawImage(town(), 0, 0); g.drawImage(m.c, 0, 0);
    if (!night) for (const [x, w, a] of [[352, 30, 0.2], [402, 18, 0.16], [300, 14, 0.1]]) P(i ? '#ffc060' : '#fff0b0', [[x, BACK], [x + w, BACK], [x + w * 2.6 - 150, 226], [x - 150, 226]], a);      // the low sun falls in bands through the gaps
    lights.forEach(([x, y, w, h], k) => { if (!i || (i === 1 && k % 3)) return; R('#ffb848', x, y, w, h); R('#fff0a0', x, y, w, Math.ceil(h / 2)); if (w > 4) R('#c87840', x + (w >> 1), y, 1, h); });
    // strings of small lamps, and the street lamps
    for (const [x0, y0, x1, y1, sag] of [[0, 70, 98, 53, 9], [208, 57, 230, 57, 5], [330, 57, 480, 92, 15]]) for (let k = 0, n = Math.round((x1 - x0) / 2); k <= n; k++) { const t = k / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t + Math.sin(t * 3.14) * sag; R('#3a2848', x, y, 2, 1); if (k % 5 === 2) { const c = ['#ff7a5a', '#ffe070', '#7ae0c0', '#ff9ad0'][(k / 5 | 0) % 4]; if (i) E(c, x, y + 3, 4.6, 4.6, 0.3); R(O, x, y + 1, 2, 1); R(i ? mixc(c, '#ffffff', 0.4) : c, x, y + 2, 2, 3); } }
    if (i) for (const [x, y] of LAMPS) { for (let k = 5; k; k--) E('#ffd070', x + 0.5, y - 43, k * 4, k * 4, 0.1); P('#fff4b0', [[x - 3, y - 47], [x + 4, y - 47], [x + 2, y - 40], [x - 1, y - 40]]); if (night) for (let k = 6; k; k--) E('#ffb860', x, y + 16, k * 14, k * 6, 0.075); } if (night) for (const x of [66, 414]) for (let k = 6; k; k--) E('#ffb860', x, 176, k * 13, k * 7, 0.07); if (night) for (let k = 6; k; k--) E('#ffb860', 240, 192, k * 36, k * 7, 0.05);
  });
}

// ---------- goals ----------
// A net between four corners, tied in small squares. push moves its middle.
function net(p, a, b, c, d, nu, nv, push = [0, 0], col = '#fff8ec') {
  const at = (u, v) => { const k = Math.sin(Math.min(1, Math.max(0, u)) * Math.PI) * Math.sin(Math.min(1, Math.max(0, v)) * Math.PI); return [0, 1].map(i => (a[i] * (1 - u) + b[i] * u) * (1 - v) + (d[i] * (1 - u) + c[i] * u) * v + push[i] * k); };
  p.c.globalAlpha = 0.8; for (let i = 0; i <= nu; i++) for (let k = 0; k < 8; k++) line(p, col, ...at(i / nu, k / 8), ...at(i / nu, (k + 1) / 8)); for (let j = 0; j <= nv; j++) for (let k = 0; k < 8; k++) line(p, col, ...at(k / 8, j / nv), ...at((k + 1) / 8, j / nv)); p.c.globalAlpha = 1;
}
export const GW = 74, GH = 44;                                            // a goal on a wall; a side goal is 60 by 108
function goalArt(S) {
  for (const n of [1, 2]) for (let f = 0; f < 4; f++) canvasTex(S, `fb_goal${n}_${f}`, GW, GH, p => {
    const { R, E, A } = p, col = GOALS[n].col, x = 37, y = 41, hi = sh(col, 1.4), b = [0, 1, 0.6, 0.25][f], h = 34;
    const arch = (c, q) => { for (let a = -HALF - q; a <= HALF + q; a++) { const t = Math.abs(a) / (HALF + q), top = h + q - Math.max(0, t - 0.62) ** 2 * 80; R(c, x + a, y - top, 1, top); } };
    arch(O, 5); arch(col, 4); arch(sh(col, -1.2), 1); arch('#4a2c58', 0); A('#7a4a78', 0.6, x - HALF, y - 10, HALF * 2, 10); for (let k = 0; k < 9; k++) R(k % 2 ? '#fff4dc' : hi, x - 32 + k * 8 - 1, y - (k === 0 || k === 8 ? 24 : 37), 3, 2);
    net(p, [x - 28, y - 32], [x + 28, y - 32], [x + 30, y], [x - 30, y], 9, 6, [0, -9 * b]); if (b) net(p, [x - 14, y - 24], [x + 14, y - 24], [x + 14, y - 3], [x - 14, y - 3], 4, 3, [0, -5 * b], '#ffffff'); R('#fff4dc', x - HALF, y, HALF * 2, 2); void E;
  });
  for (const n of [0, 3]) for (let f = 0; f < 4; f++) canvasTex(S, `fb_goal${n}_${f}`, 60, 108, p => {
    const c = p.c, col = GOALS[n].col, b = [0, 1, 0.6, 0.25][f], { E, A } = p; if (n === 3) { c.translate(60, 0); c.scale(-1, 1); }
    // corners, in the picture of the left goal: its top left is (0, 112) on the screen
    const Y = 112, FB = [50, TOP - Y], NB = [38, LOW - Y], FT = [50, TOP - Y - 32], NT = [38, LOW - Y - 37], fb = [24, TOP - Y], nb = [6, LOW - Y], ft = [32, TOP - Y - 30], nt = [17, LOW - Y - 35], bar = (a, d, w) => { line(p, O, ...a, ...d, w + 2); line(p, col, ...a, ...d, w); line(p, sh(col, 1.5), a[0] + 0.6, a[1], d[0] + 0.6, d[1], 1); };
    A('#3a1a50', 0.3, 0, 0, 0, 0); p.P('#3a1a50', [FB, NB, nb, fb], 0.4); p.P('#4a2458', [FT, NT, NB, FB], 0.3); p.P('#4a2458', [ft, nt, nb, fb, FB, FT], 0.5); p.P('#3a1a50', [nt, NT, NB, nb], 0.42); bar(FT, FB, 3);
    net(p, fb, nb, nt, ft, 8, 5, [-9 * b, -3 * b]); net(p, FT, NT, nt, ft, 8, 3, [-3 * b, -3 * b]); net(p, NT, NB, nb, nt, 6, 4, [-4 * b, 0]); bar(FT, NT, 4); bar(NT, NB, 4); for (let k = 1; k < 7; k++) p.R('#fff4dc', FT[0] + (NT[0] - FT[0]) * k / 7 - 1, FT[1] + (NT[1] - FT[1]) * k / 7, 3, 4); for (let k = 0; k < 3; k++) p.R('#fff4dc', NT[0] - 1, NT[1] + 8 + k * 11, 3, 4); E(O, 38, LOW - Y, 4, 1.6);
  });
}

// ---------- people ----------
// skin, hair, top, trousers or skirt, and what makes each of them somebody
export const FOLK = [
  { skin: '#a8683e', hair: '#241a28', top: '#ffd040', low: '#3a5ab0', kid: 1, cap: '#e0484c' },             // 0 the kid, keeper
  { skin: '#c48858', hair: '#d8d4e0', top: '#b84a70', low: '#5a4490', skirt: 1, bun: 1, shawl: '#f0c860' }, // 1 the grandmother, keeper
  { skin: '#8a5434', hair: '#2a1c24', top: '#fff8ec', low: '#6a7490', apron: '#f4e4c8', cook: 1 },          // 2 the baker, keeper
  { skin: '#e0a878', hair: '#5a3024', top: '#e86048', low: '#fff0d8', skirt: 1, long: 1 },
  { skin: '#7a4a30', hair: '#1c1420', top: '#58b8a8', low: '#4a4468', hat: '#f4dca0' },
  { skin: '#c88a58', hair: '#3a2428', top: '#8a68c8', low: '#e8a848', skirt: 1, long: 1 },
  { skin: '#b87848', hair: '#c8c4d0', top: '#f4f0e8', low: '#5a4a48', hat: '#8a5a40', old: 1 },
  { skin: '#93583a', hair: '#201824', top: '#f08a3c', low: '#35608a', kid: 1 },
];
export const PW = 28, PH = 42;
// view: f front, b back, s to the side (right). st: 0 stands, 1 and 2 two steps, 3 arms up.
function person(p, o, view, st) {
  const { R, E, P } = p, x = 14, y = 40, side = view === 's', back = view === 'b', leg = o.kid ? 7 : 11, body = o.kid ? 9 : 12, hy = y - leg - body - 3.4, w = o.kid ? 4 : 5, shy = y - leg - body, hip = y - leg, hi = sh(o.top, 0.9), lo = sh(o.top, -0.9), step = st === 1 ? 1 : st === 2 ? -1 : 0, shoe = '#4a2c30';
  // legs, or a long skirt
  if (o.skirt) { P(O, [[x - w - 1, hip - 2], [x + w + 1, hip - 2], [x + w + 4, y - 2], [x - w - 4, y - 2]]); R(O, x - 5 + step, y - 3, 5, 4); R(O, x + 1 + step, y - 3, 5, 4); R(shoe, x - 4 + step, y - 2, 3, 2); R(shoe, x + 2 + step, y - 2, 3, 2); P(o.low, [[x - w, hip - 2], [x + w, hip - 2], [x + w + 3, y - 3], [x - w - 3, y - 3]]); P(sh(o.low, -0.9), [[x - w, hip - 2], [x - 2, hip - 2], [x - 3 + step, y - 3], [x - w - 3, y - 3]]); P(sh(o.low, 0.8), [[x + 2, hip - 1], [x + 4, hip - 1], [x + 6 + step, y - 3], [x + 4 + step, y - 3]]); R(sh(o.low, 1.4), x - w - 2, y - 5, w * 2 + 4, 1); }
  else for (const s of side ? [-1, 1] : [-1, 1]) { const fx = side ? x - 2 + s * step * 4 : x + s * 3 - 2, up = !side && step === s ? 2 : 0, c = s < 0 ? sh(o.low, -0.7) : o.low; P(O, [[x + (side ? -3 : s * 3 - 3), hip - 1], [x + (side ? 3 : s * 3 + 3), hip - 1], [fx + 5, y - up + 1], [fx - 1, y - up + 1]]); P(c, [[x + (side ? -2 : s * 3 - 2), hip - 1], [x + (side ? 2 : s * 3 + 2), hip - 1], [fx + 4, y - up - 2], [fx, y - up - 2]]); R(shoe, fx, y - up - 2, side ? 5 : 4, 2); if (o.kid) R(o.skin, fx, y - up - 5, 4, 3); }
  const arm = s => { const ax = x + s * (side ? 0 : w), sw = side ? s * step * 3 : 0, l = body - 2, up = st === 3; const h = up ? [ax + s * 5, shy - 7] : [ax + (side ? sw + 1 : s * 2), shy + l]; line(p, O, ax, shy + 2, ...h, 5); line(p, s < 0 ? lo : hi, ax, shy + 2, ax + (h[0] - ax) * 0.7, shy + 2 + (h[1] - shy - 2) * 0.7, 3); E(o.skin, h[0] + 0.5, h[1] + 0.5, 1.9, 1.9); };
  if (side) arm(-1);
  P(O, [[x - w + 1, shy - 1], [x + w - 1, shy - 1], [x + w + 1, shy + 3], [x + w + 1, hip + 1], [x - w - 1, hip + 1], [x - w - 1, shy + 3]]); P(o.top, [[x - w + 1, shy], [x + w - 1, shy], [x + w, shy + 3], [x + w, hip], [x - w, hip], [x - w, shy + 3]]); R(lo, x - w, shy + 3, 2, hip - shy - 3); R(hi, x + w - 2, shy + 2, 2, hip - shy - 2);
  if (o.apron && !back) { P(o.apron, [[x - 3, shy + 2], [x + 4, shy + 2], [x + 5, hip + 5], [x - 4, hip + 5]]); R(sh(o.apron, -0.7), x - 4, hip, 8, 1); } if (o.shawl) { P(O, [[x - w - 2, shy], [x + w + 2, shy], [x + w + 1, shy + 6], [x, shy + 9], [x - w - 1, shy + 6]]); P(o.shawl, [[x - w - 1, shy], [x + w + 1, shy], [x + w, shy + 5], [x, shy + 8], [x - w, shy + 5]]); R(sh(o.shawl, -0.8), x - w, shy + 5, 3, 1); R('#d8584c', x - 3, shy + 3, 7, 1); } if (o.old) { R('#7a5a4a', x - w, shy, 2, hip - shy); R('#7a5a4a', x + w - 2, shy, 2, hip - shy); } if (o.kid && o.cap) R('#ffffff', x - 1, shy + 3, 3, 4);
  arm(1); if (!side) arm(-1);
  // the head
  if (o.long) { if (back) { P(O, [[x - 6, hy], [x + 6, hy], [x + 6, shy + 5], [x - 6, shy + 5]]); P(o.hair, [[x - 5, hy], [x + 5, hy], [x + 5, shy + 4], [x - 5, shy + 4]]); } else for (const a of [x - 7, x + 3]) { R(O, a, hy, 4, shy - hy + 5); R(o.hair, a + 1, hy, 2, shy - hy + 4); } }
  E(O, x, hy, 5.8, 5.9); E(o.hair, x, hy - 0.4, 4.8, 4.9); if (o.bun) { E(O, x - (side ? 5 : 0), hy - (side ? 3 : 6), 3, 2.8); E(o.hair, x - (side ? 5 : 0), hy - (side ? 3 : 6), 2, 1.9); }
  if (!back) { const q = side ? 1.6 : 0; E(o.skin, x + q, hy + 1, side ? 3.5 : 4.2, 3.9); R(o.hair, x - 4, hy - 4, 9, 2); R(sh(o.skin, 0.8), x + q + 1, hy + 1, 2, 2); if (side) { R(O, x + 3, hy, 1, 2); R(o.skin, x + 5, hy + 1, 1, 2); } else { R(O, x - 2, hy, 1, 2); R(O, x + 2, hy, 1, 2); } R(o.long ? '#d8404c' : '#8a3c40', x + q - (side ? -1 : 1), hy + 3, o.long ? 3 : 2, 1); if (o.long) { R('#ffd75e', x - 4, hy + 3, 1, 1); R('#ffd75e', x + 4, hy + 3, 1, 1); } if (o.old) R(o.hair, x - 2, hy + 2, 5, 1); }
  if (o.cap) { E(O, x, hy - 3, 5.8, 3.4); E(o.cap, x, hy - 3, 4.8, 2.4); if (back) R(O, x - 4, hy - 1, 8, 2); else R('#ffffff', x - 1, hy - 5, 2, 2); } if (o.cook) { E(O, x, hy - 5, 5.6, 3.4); E('#ffffff', x, hy - 5, 4.6, 2.4); R(O, x - 5, hy - 4, 10, 3); R('#e8ecf8', x - 4, hy - 4, 8, 2); } if (o.hat) { E(O, x, hy - 2, 8.4, 2.3); E(o.hat, x, hy - 2.4, 7.4, 1.4); E(O, x, hy - 4.4, 4.8, 3.2); E(o.hat, x, hy - 4.4, 3.8, 2.2); R('#5a3040', x - 4, hy - 4, 8, 1); }
}
function dog(p, st) {                                                      // a caramel street dog, always to the right. 0 and 1 walk, 2 yawns
  const { R, E, P } = p, c = '#d08c48', d = '#a0623a', l = '#f0c080'; const legs = st === 1 ? [[6, 2], [9, -2], [18, 2], [21, -2]] : st === 2 ? [[6, 0], [9, 0], [18, 0], [21, 0]] : [[6, -2], [9, 2], [18, -2], [21, 2]];
  legs.forEach(([a, s], i) => { line(p, O, a, 13, a + s, 21, 4); }); legs.forEach(([a, s], i) => { line(p, i % 2 ? d : c, a, 13, a + s, 20, 2); R(l, a + s, 20, 2, 1); });
  P(O, [[5, 9], [0, 5], [0, 2], [3, 3], [8, 8]]); P(d, [[5, 8], [1, 4.6], [2, 4], [7, 8]]); E(O, 13, 11.4, 10, 5); E(c, 13, 11, 9, 4); E(l, 14, 13, 7, 1.8); E(d, 9, 8.6, 5, 1.6);
  E(O, 24, 7.6, 5, 4.8); E(c, 24, 7.4, 4, 3.8); R(O, 26, 6, 7, 5); R(l, 26, 7, 6, 3); R(O, 31, 6, 2, 2); P(O, [[19, 3], [23, 2], [22, 9], [19, 10]]); P(d, [[20, 4], [22, 3], [21, 8], [20, 9]]); if (st === 2) { R(O, 26, 10, 6, 3); R('#e87a80', 27, 10, 4, 2); R(O, 24, 6, 3, 1); } else R(O, 25, 6, 1, 2); R('#3a78c0', 20, 10, 2, 3);
}
function hen(p, st) { const { R, E, P } = p; E(O, 7, 8, 5.6, 4.2); E('#fff4e4', 7, 8, 4.6, 3.2); P(O, [[6, 10], [0, 6], [0, 0], [4, 1], [8, 7]]); P('#c86a48', [[5, 8], [1, 5], [1, 1], [3, 2], [6, 7]]); E('#e8c8a8', 6, 8.6, 2.6, 1.6); const y = st === 1 ? 10 : 4; if (st !== 1) { R(O, 9, 3, 5, 6); R('#fff4e4', 10, 4, 3, 5); } else { R(O, 10, 7, 4, 5); R('#fff4e4', 10, 7, 3, 4); } R('#e0404c', 10, y - 2, 3, 2); R(O, 11, y, 1, 1); R('#ffb040', 13, y + 1, 2, 1); const s = st === 2 ? 2 : 0; R('#e89838', 5 - s, 12, 1, 3); R('#e89838', 8 + s, 12, 1, 3); }

// ---------- the pictures on the signs: 24 by 24 ----------
const man = (p, x, y, c, s = '#c08050') => { p.R(O, x - 4, y - 7, 9, 8); p.R(c, x - 3, y - 6, 7, 7); p.E(O, x + 0.5, y - 10, 3.6, 3.8); p.E(s, x + 0.5, y - 10, 2.6, 2.9); };
const box = (p, x, y, c) => { p.R(O, x, y, 14, 10); p.R(c, x + 1, y + 1, 12, 8); p.R(sh(c, 1), x + 1, y + 1, 12, 2); p.R(O, x + 3, y + 1, 8, 1); };
const ICON = {
  // a leader on a balcony over a crowd
  'Juan Peron': p => { const { R } = p; R('#f0b878', 0, 0, 24, 24); R('#fff0d8', 5, 0, 14, 15); man(p, 11, 14, '#3a4a80', '#e0a878'); R('#3a2430', 9, 0, 6, 2); p.P(O, [[14, 8], [21, 1], [23, 3], [16, 11]]); p.P('#3a4a80', [[15, 8.4], [20.6, 2.6], [21.6, 3.6], [16, 10]]); R(O, 3, 11, 18, 5); R('#d85a48', 4, 12, 16, 3); for (let k = 0; k < 5; k++) { const x = 1 + k * 5; p.E(O, x + 1, 20, 3, 3.4); p.E(['#8a5434', '#c88a58', '#a8683e'][k % 3], x + 1, 20, 2, 2.4); void x; } R('#3a5a90', 0, 22, 24, 2); },
  'Getulio Vargas': ({ R, P }) => { R('#ffd080', 0, 0, 24, 24); P('#7ab060', [[0, 18], [24, 15], [24, 24], [0, 24]]); P(O, [[9, 3], [14, 3], [19, 22], [16, 22], [11.5, 7], [7, 22], [4, 22]]); for (const y of [8, 13, 18]) R(O, 10 - (y - 4) * 0.24, y, 4 + (y - 4) * 0.5, 2); R(O, 10, 0, 4, 4); R('#1c1424', 14, 0, 5, 3); R('#1c1424', 17, 3, 3, 3); R('#2a1c30', 2, 20, 20, 4); R('#6a5a88', 5, 21, 8, 1); },
  // three votes, and all of them for the same party
  'The PRI': ({ R }) => { R('#58a890', 0, 0, 24, 24); for (const [x, y] of [[1, 1], [8, 5], [14, 10]]) { R(O, x, y, 10, 12); R('#fffaf0', x + 1, y + 1, 8, 10); R('#d83c48', x + 2, y + 3, 6, 5); R('#ffffff', x + 3, y + 5, 2, 2); R('#ffffff', x + 5, y + 4, 2, 2); } },
  // a barred window, and a soldier's cap
  'Augusto Pinochet': ({ R, P, E }) => { R('#7a84a0', 0, 0, 24, 24); R('#606a88', 0, 7, 24, 1); R('#606a88', 0, 15, 24, 1); R(O, 4, 1, 16, 12); R('#c8d4e8', 5, 2, 14, 10); for (const x of [7, 11, 15]) R(O, x, 1, 2, 12); E(O, 12, 17, 10, 4); E('#5a6a48', 12, 16.6, 9, 3); R(O, 4, 18, 16, 4); R('#4a5840', 5, 18, 14, 2); P('#1c1424', [[5, 20], [19, 20], [21, 23], [3, 23]]); R('#ffd75e', 11, 16, 2, 2); },
  // one center that runs the farm, the factory and the shop
  'Fidel Castro': ({ R, E, P }) => { R('#88c8c0', 0, 0, 24, 24); for (const [x, y] of [[4, 5], [20, 5], [4, 20], [20, 20]]) for (let k = 0; k < 9; k++) R(O, 12 + (x - 12) * k / 8, 12 + (y - 12) * k / 8, 2, 2); R(O, 0, 1, 8, 7); R('#58a850', 1, 2, 6, 5); R('#ffe070', 2, 2, 1, 5); R('#ffe070', 5, 2, 1, 5); R(O, 16, 1, 8, 7); R('#c86a50', 17, 4, 6, 3); R('#8a4a48', 18, 1, 2, 4); R(O, 0, 16, 8, 7); R('#ffd080', 1, 17, 6, 5); R('#d85a48', 1, 17, 6, 2); R(O, 16, 16, 8, 7); R('#fffaf0', 17, 17, 6, 5); R('#6a6488', 18, 18, 4, 1); R('#6a6488', 18, 20, 4, 1); E(O, 12, 12, 6.4, 6.4); E('#d83c48', 12, 12, 5.4, 5.4); P('#ffe070', [[12, 7.4], [13.4, 10.6], [16.6, 10.8], [14.2, 13], [15, 16.4], [12, 14.6], [9, 16.4], [9.8, 13], [7.4, 10.8], [10.6, 10.6]]); },
  // the book of laws, and a vote
  'Salvador Allende': p => { const { R, P } = p; R('#e87a68', 0, 0, 24, 24); P(O, [[0, 9], [12, 12], [24, 9], [24, 21], [12, 24], [0, 21]]); P('#fffaf0', [[1, 10], [11.4, 13], [11.4, 22.6], [1, 20]]); P('#f0e0c8', [[23, 10], [12.6, 13], [12.6, 22.6], [23, 20]]); for (const y of [13, 15, 17]) { R('#7a6a90', 3, y, 6, 1); R('#7a6a90', 15, y, 6, 1); } R(O, 7, 0, 11, 11); R('#ffffff', 8, 1, 9, 9); R('#2f9a5c', 9, 5, 2, 2); R('#2f9a5c', 11, 7, 2, 2); R('#2f9a5c', 13, 4, 2, 3); R('#2f9a5c', 15, 2, 1, 2); },
  // cold islands and a ship that goes down
  "Argentina's generals": ({ R, P, E }) => { R('#a8b4c8', 0, 0, 24, 24); R('#46688c', 0, 11, 24, 13); P(O, [[12, 11], [16, 6], [20, 8], [24, 5], [24, 12], [12, 12]]); P('#7a9a70', [[13, 11], [16, 7], [20, 9], [24, 6], [24, 11]]); P(O, [[0, 8], [4, 7], [15, 17], [13, 20], [6, 20]]); P('#7a7c94', [[1, 9], [4, 8], [13.4, 17], [12, 20], [7, 20]]); P(O, [[5, 5], [9, 5], [11, 12], [7, 10]]); R('#d8dce8', 7, 6, 2, 3); R('#46688c', 0, 18, 24, 6); for (const [x, y] of [[2, 18], [11, 17], [16, 20], [5, 22]]) R('#b8d0e0', x, y, 6, 1); void E; },
  // a volcano, and people with a red and black banner
  'The Sandinistas': p => { const { R, P } = p; R('#ffc878', 0, 0, 24, 24); P(O, [[0, 18], [10, 4], [15, 4], [24, 17], [24, 24], [0, 24]]); P('#5a7a88', [[1, 19], [10, 5], [15, 5], [23, 18], [23, 24], [1, 24]]); P('#8ab0a0', [[12, 5], [15, 5], [23, 18], [17, 18]]); R('#e8e0f0', 11, 1, 4, 3); R(O, 5, 5, 2, 14); R(O, 6, 5, 13, 9); R('#d83440', 7, 6, 11, 4); R('#1c1424', 7, 10, 11, 3); man(p, 5, 23, '#6a8a48'); man(p, 14, 23, '#c89048', '#8a5434'); },
  // a plan full of dollars, crossed out
  'Hugo Chavez': ({ R, P }) => { R('#8a78c8', 0, 0, 24, 24); P(O, [[4, 1], [20, 1], [20, 23], [4, 23]]); R('#fffaf0', 5, 2, 14, 20); for (const y of [5, 8, 17, 19]) R('#a8a0b8', 7, y, 10, 1); const c = '#2f8a50'; R(c, 10, 10, 5, 1); R(c, 9, 11, 2, 1); R(c, 10, 12, 4, 1); R(c, 13, 13, 2, 1); R(c, 9, 14, 5, 1); R(c, 12, 9, 1, 7); for (const [a, b] of [[O, 4], ['#e02c40', 2]]) for (let k = 0; k < 20; k++) { R(a, 2 + k - (b - 2) / 2, 2 + k, b, b); R(a, 20 - k - (b - 2) / 2, 2 + k, b, b); } },
  // a worker's helmet, and a vote
  Lula: p => { const { R, E } = p; R('#78b8e0', 0, 0, 24, 24); box(p, 5, 13, '#3a9a5c'); R(O, 8, 6, 8, 9); R('#fffaf0', 9, 7, 6, 7); p.P('#e02c40', [[12, 7.4], [13, 9.6], [15, 9.8], [13.4, 11.2], [14, 13.4], [12, 12], [10, 13.4], [10.6, 11.2], [9, 9.8], [11, 9.6]]); E(O, 12, 5, 8, 5); R('#78b8e0', 3, 7, 18, 0); E('#ffd040', 12, 5, 7, 4); R(O, 2, 6, 20, 3); R('#ffe890', 3, 7, 18, 1); R('#e8a020', 11, 1, 2, 5); },
};
export const iconTex = (S, name) => canvasTex(S, 'fb_i_' + name, 28, 28, p => { p.R(O, 0, 0, 28, 28); p.R('#fff4d8', 1, 1, 26, 26); p.c.save(); p.c.translate(2, 2); p.c.beginPath(); p.c.rect(0, 0, 24, 24); p.c.clip(); (ICON[name] || ICON.Lula)(p); p.c.restore(); });

// ---------- everything that moves ----------
export function propTex(S) {
  const T = (k, w, h, f) => canvasTex(S, k, w, h, f); goalArt(S);
  FOLK.forEach((o, i) => { for (const v of i < 3 ? (i === 1 ? ['f', 's'] : ['f', 'b']) : ['f']) for (const st of i < 3 ? [0, 1, 2, 3] : [0, 3]) T(`fb_man${i}_${v}${st}`, PW, PH, p => person(p, o, v, st)); });
  for (let k = 0; k < 3; k++) { T('fb_dog' + k, 34, 23, p => dog(p, k)); T('fb_hen' + k, 16, 16, p => hen(p, k)); }
  T('fb_broom', 12, 32, p => { line(p, O, 2, 7, 7, 22, 3); line(p, '#d8a060', 2, 7, 7, 22); p.P(O, [[4, 21], [10, 20], [12, 31], [3, 32]]); p.P('#e8c060', [[5, 22], [9, 21], [11, 30], [4, 31]]); for (const x of [5, 7, 9]) p.R('#a87838', x, 25, 1, 6); p.R('#d84848', 5, 22, 5, 1); });
  T('fb_loaf', 22, 9, p => { p.R(O, 0, 4, 22, 5); p.R('#b87a48', 1, 5, 20, 3); for (const x of [5, 11, 17]) { p.E(O, x, 4, 4, 3.6); p.E('#e0944c', x, 4, 3, 2.6); p.E('#ffd090', x + 0.6, 3, 1.8, 1); } });
  // the sign: a painted board with a frame in the color of its goal
  GOALS.forEach((g, i) => T('fb_sign' + i, SW + 3, SH + 5, p => { const { R, A } = p; A('#1a0c30', 0.4, 2, 4, SW, SH); R(O, 0, 0, SW + 1, SH + 1); R(g.col, 1, 1, SW - 1, SH - 1); R(sh(g.col, 1.6), 1, 1, SW - 1, 1); R(sh(g.col, -1), 1, SH - 1, SW - 1, 1); R('#fff6e0', 3, 3, SW - 5, SH - 5); R('#ecd8b4', 3, SH - 5, SW - 5, 3); R('#f8e8c8', 36, 12, 50, 1); for (const [x, y] of [[1, 1], [SW - 2, 1], [1, SH - 2], [SW - 2, SH - 2]]) R('#ffffff', x, y, 2, 2); }));
  T('fb_hot', SW + 14, SH + 14, p => { p.A('#ffe060', 0.35, 0, 2, SW + 13, SH + 9); p.A('#ffe060', 0.6, 3, 4, SW + 7, SH + 5); p.R('#fff6b0', 4, 5, SW + 5, SH + 3); });
  T('fb_aim', SW + 8, SH + 8, p => { p.R('#ffffff', 1, 0, SW + 5, SH + 7); p.R('#ffffff', 0, 1, SW + 7, SH + 5); });
  T('fb_rope', 70, 10, p => { for (const x of [6, 62]) for (let k = 0; k < 5; k++) p.R(k % 2 ? '#c8a070' : O, x, k * 2, 2, 2); });
  T('fb_note', 430, 31, p => { const { R } = p; R(O, 1, 0, 428, 31); R(O, 0, 1, 430, 29); R('#fff8e6', 1, 1, 428, 29); R('#d8c8a8', 1, 28, 428, 2); R('#b0a090', 3, 3, 424, 1); });
  for (const [k, w, h] of [['fb_gleam0', 40, 60], ['fb_gleam1', 52, 34]]) T(k, w * 2, h * 2, p => { for (let q = 7; q; q--) p.E('#ffcc50', w, h, w * (0.3 + q * 0.09), h * (0.3 + q * 0.09), 0.085); });
  // a ball for everybody, with patches in their own color, four steps of a roll
  TEAM.forEach((c, i) => { for (let f = 0; f < 4; f++) T(`fb_ball${i}_${f}`, 11, 11, p => { const { E, R } = p, a = f * 0.785; E(O, 5.5, 5.5, 5.5, 5.5); E('#d8d0e4', 5.5, 5.5, 4.5, 4.5); E('#ffffff', 6, 5, 3.6, 3.6); for (let k = 0; k < 4; k++) { const q = a + k * 1.571; R(k % 2 ? sh(c, -0.5) : c, 5.5 + Math.cos(q) * 3 - 1, 5.5 + Math.sin(q) * 3 - 1, 2, 2); } R(O, 5, 5, 1, 1); }); });
  T('fb_dot', 5, 5, p => { p.E(O, 2.5, 2.5, 2.5, 2.5); p.E('#ffffff', 2.5, 2.5, 1.6, 1.6); }); T('fb_spot', 24, 12, p => { ring(p, O, 12, 6, 10, 4.4, 2); ring(p, '#fff6c0', 12, 5.6, 10, 4.4); }); T('fb_thump', 26, 18, p => { ring(p, '#ffffff', 13, 9, 11, 6.6, 2); });
  T('fb_rail', 90, 17, p => { const { R } = p; for (let x = 1; x < 89; x += 4) { R(O, x, 2, 2, 12); R('#4a8a88', x, 2, 1, 12); } R(O, 0, 0, 90, 3); R('#8ad0c0', 0, 1, 90, 1); R(O, 0, 13, 90, 4); R('#e8d0a8', 0, 14, 90, 2); }); T('fb_flower', 16, 9, p => pots(p, 1, 6, 14, 4));
  T('fb_candle', 26, 26, p => { for (let k = 5; k; k--) p.E('#ffc050', 13, 13, k * 2.5, k * 2.5, 0.13); p.R('#fff4d8', 12, 13, 3, 5); p.R('#ffe060', 12, 9, 2, 4); p.R('#ffffff', 12, 11, 1, 2); });
  T('fb_palm', 90, 210, p => { palm(p, 62, 208, 176, -14, 1.75, 2); });
}

// ---------- small pictures for the story pages, 116 by 92 ----------
export function pageTex(S, i) {
  return canvasTex(S, 'fb_page' + i, 116, 92, p => {
    const { R } = p, c = p.c; R(O, 0, 0, 116, 92); R('#fff4d8', 1, 1, 114, 90); c.save(); c.beginPath(); c.rect(3, 3, 110, 86); c.clip(); c.imageSmoothingEnabled = false; const img = (k, x, y, w, h) => { const s = S.textures.get(k).getSourceImage(); c.drawImage(s, x, y, w || s.width, h || s.height); };
    R(['#c87a58', '#58908a', '#6a7088', '#6a8ac0'][i], 3, 3, 110, 86); const two = [['Juan Peron', 'The PRI'], ['Fidel Castro', 'Salvador Allende'], ['Augusto Pinochet', "Argentina's generals"], ['Hugo Chavez', 'Lula']][i]; two.forEach((n, k) => img(iconTex(S, n), 6 + k * 48, 6 + k * 24, 56, 56)); c.restore();
  });
}
export function paintAll(S) { propTex(S); for (let i = 0; i < 3; i++) sceneTex(S, i); }      // for the test that times the art

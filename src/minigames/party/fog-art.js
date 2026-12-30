// The pictures of Lights in the Fog, drawn once and kept. Everything out at sea is drawn twice: by moonlight and in the beam. The game shows the moonlit
// set, and light() paints the other set only where the searchlights fall, on whole pixels.
import { canvasTex, rng } from '../../fight/paint.js';
import { heroKey, myTone } from '../../core/skin.js';
import { sheetFor, heroFrame } from '../../core/heroanim.js';
const HZ = 112, MX = 398, MY = 74, INK = '#070b16';
export const LAMP = [128, 176];
// two sets of colors for the same scene: by moonlight, and in the beam
export const NIGHT = { sky: ['#0a1022', '#0e162c', '#141e38', '#1c2946', '#283756', '#3a4966'], hill: ['#121b30', '#182440'], sea: ['#0a1224', '#0e1930', '#14233e', '#1d3150'], crest: '#31486a', fog: ['#1a2742', '#24334f', '#30415e'], hull: ['#080d1a', '#0c1322', '#121b2e', '#1e2b44'], wood: ['#0a101e', '#0f1728', '#152036', '#24334c'], gold: ['#0a101e', '#0f1728', '#152036', '#24334c'], steel: ['#0a101e', '#10192a', '#17243a', '#283a56'], red: '#0c1220', white: '#24334c', glass: '#0a101e', sail: ['#0c1322', '#121c30', '#1a2740'], blue: '#141f38', smoke: ['#0f182c', '#152036', '#1d2a44'] };
const LIT = { sky: ['#4a6272', '#546e7c', '#607a86', '#6e8890', '#7e989c', '#90a8a8'], hill: ['#4c6670', '#56727a'], sea: ['#1c4a58', '#28606c', '#3a7a80', '#5a9a98'], crest: '#c4e4d4', fog: ['#7c9698', '#8ea8a6', '#a4bcb4'], hull: ['#10141c', '#1e2630', '#323e4a', '#6c7c84'], wood: ['#3c2a20', '#64442c', '#906440', '#c8985c'], gold: ['#6c3c18', '#a86420', '#dc9c38', '#ffdc80'], steel: ['#2c343e', '#4c5862', '#78868c', '#c0ccc8'], red: '#a83828', white: '#f4f8ec', glass: '#ffe49c', sail: ['#8c7458', '#b89c74', '#e0c898'], blue: '#2c5cb0', smoke: ['#2c3640', '#3e4a52', '#56646a'] };
const line = (R, col, x0, y0, x1, y1) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let i = 0; i <= n; i++) R(col, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n); };
// a box with an ink edge, a lit left side and top, a dark right side
const box = (R, c, x, y, w, h) => { R(INK, x - 1, y - 1, w + 2, h + 2); R(c[1], x, y, w, h); R(c[2], x, y, Math.max(1, Math.round(w * 0.4)), h); R(c[0], x + w - Math.max(1, Math.round(w * 0.22)), y, Math.max(1, Math.round(w * 0.22)), h); R(c[3], x, y, w, 1); };

function battleship(p, X, Y, k, f = 0) {
  X -= 80;
  const { R, P, E } = p, r = (c, x, y, w, h) => R(c, X + x, Y + y, w, h), b = (c, x, y, w, h) => box(R, c, X + x, Y + y, w, h), l = (c, a, d, e, f) => line(R, c, X + a, Y + d, X + e, Y + f), pt = a => a.map(q => [X + q[0], Y + q[1]]);
  [[74, -62, 7, 4], [82, -66, 10, 5], [96, -70, 13, 6], [114, -74, 15, 6], [134, -77, 17, 6]].forEach(([x, y, a, c], i) => { x += f * 4; y -= f * (i % 2); E(k.smoke[0], X + x, Y + y + 2, a, c); E(k.smoke[1], X + x - 1, Y + y, a - 1, c - 1); E(k.smoke[2], X + x - 2, Y + y - 2, a * 0.6, c * 0.45); });
  l(k.hull[2], 2, -20, 53, -72); l(k.hull[2], 53, -72, 113, -68); l(k.hull[2], 113, -68, 158, -18);
  for (const [x, t] of [[53, -76], [113, -72]]) { r(INK, x - 2, t, 4, -t - 20); r(k.steel[1], x - 1, t + 1, 2, -t - 22); r(k.steel[3], x - 1, t + 1, 1, -t - 22); b(k.steel, x - 6, -56, 12, 4); r(k.steel[1], x - 9, t + 7, 18, 1); }
  b(k.steel, 42, -31, 26, 13); b(k.wood, 45, -40, 18, 8); for (let i = 0; i < 4; i++) r(k.glass, 47 + i * 4, -38, 3, 3); r(INK, 40, -32, 30, 1); r(k.white, 41, -34, 28, 1);
  for (const x of [73, 92]) { b(k.gold, x, -52, 12, 33); r(INK, x - 1, -53, 14, 9); r(k.hull[2], x, -52, 5, 7); r(k.hull[1], x + 5, -52, 7, 7); r(k.gold[3], x, -44, 12, 1); r(k.gold[0], x, -30, 12, 1); }
  b(k.steel, 104, -28, 20, 10); r(INK, 102, -29, 24, 1);
  for (const x of [66, 87, 106]) { P(INK, pt([[x - 1, -27], [x + 13, -27], [x + 10, -21], [x + 2, -21]])); r(k.white, x + 1, -26, 10, 2); r(k.wood[1], x + 2, -24, 8, 2); }
  for (const [x, d] of [[24, -1], [130, 1]]) { b(k.steel, x, -26, 17, 8); r(k.steel[3], x + 2, -27, 12, 1); for (const y of [-24, -21]) { const a = d < 0 ? x - 18 : x + 17; r(INK, a, y - 1, 18, 3); r(k.steel[2], a, y, 18, 1); } }
  // the hull: a ram at the bow, a step down behind the front guns
  P(INK, pt([[-1, -21], [47, -20], [48, -19], [160, -19], [162, -12], [157, 1], [-7, 1], [-3, -7]])); P(k.hull[1], pt([[1, -19], [159, -18], [160, -12], [155, 0], [-5, 0], [-1, -7]])); P(k.hull[2], pt([[1, -19], [159, -18], [160, -13], [0, -12]])); r(k.hull[3], 1, -19, 158, 1); r(k.hull[0], -2, -6, 159, 1);
  r(k.gold[2], 4, -16, 150, 1); for (let i = 0; i < 24; i++) if (i % 8 !== 7) r(k.glass, 9 + i * 6, -10, 2, 1);
  for (const x of [38, 58, 78, 98, 118]) { r(INK, x, -15, 9, 6); r(k.steel[1], x + 1, -14, 7, 4); r(k.steel[3], x + 1, -14, 7, 1); r(INK, x - 6, -13, 8, 2); r(k.steel[3], x - 5, -13, 6, 1); }
  r(k.red, -5, -2, 161, 2);
  for (let i = 0; i < 40; i++) if (i % 5 !== 2) r(k.steel[2], 4 + i * 4, -22, 1, 3); r(k.steel[1], 4, -22, 18, 1); r(k.steel[1], 146, -22, 12, 1);
  // the flag at the back: white with a blue cross corner to corner
  r(INK, 157, -40, 1, 21); r(INK, 157, -41, 19, 13); r(k.white, 158, -40, 17, 11); line(R, k.blue, X + 158, Y - 40, X + 174, Y - 30); line(R, k.blue, X + 158, Y - 39, X + 174, Y - 29); line(R, k.blue, X + 158, Y - 30, X + 174, Y - 40); line(R, k.blue, X + 158, Y - 29, X + 174, Y - 39);
  for (let i = 0; i < 46; i++) { const x = -12 + i * 4, h = i < 5 ? 2 : 1; r(k.crest, x, 1 + (i * 7 % 3) - (i < 4 ? 1 : 0), 3 + i % 3, h); } r(k.crest, -9, -3, 3, 3); r(k.crest, -12, -1, 5, 2);
}
function cruiser(p, X, Y, k, f = 0) {
  X -= 60; const { R, P, E } = p, r = (c, x, y, w, h) => R(c, X + x, Y + y, w, h), b = (c, x, y, w, h) => box(R, c, X + x, Y + y, w, h), pt = a => a.map(q => [X + q[0], Y + q[1]]);
  for (let i = 0; i < 9; i++) { const x = 38 + (i % 3) * 15 + Math.floor(i / 3) * 14 + f * 4, y = -44 - Math.floor(i / 3) * 5; E(k.smoke[0], X + x, Y + y + 1, 7, 3.4); E(k.smoke[1], X + x - 1, Y + y, 6, 2.4); }
  for (const x of [24, 92]) { r(INK, x - 1, -58, 3, 44); r(k.steel[2], x, -57, 1, 42); r(k.steel[1], x - 6, -47, 13, 2); } line(R, k.hull[2], X + 2, Y - 14, X + 24, Y - 55); line(R, k.hull[2], X + 92, Y - 55, X + 118, Y - 14);
  b(k.steel, 18, -23, 15, 9); b(k.wood, 20, -29, 11, 6); r(k.glass, 22, -27, 2, 2); r(k.glass, 26, -27, 2, 2);
  for (const x of [40, 55, 70]) { b(k.gold, x, -39, 8, 25); r(INK, x - 1, -40, 10, 7); r(k.hull[2], x, -39, 3, 5); r(k.hull[1], x + 3, -39, 5, 5); r(k.gold[3], x, -33, 8, 1); }
  for (const x of [8, 100]) { b(k.steel, x, -19, 9, 5); const a = x < 50 ? x - 10 : x + 9; r(INK, a, -19, 10, 3); r(k.steel[2], a, -18, 10, 1); }
  P(INK, pt([[-4, -15], [122, -14], [120, 1], [-1, 1]])); P(k.hull[1], pt([[-2, -13], [120, -13], [118, 0], [0, 0]])); P(k.hull[2], pt([[-2, -13], [120, -13], [119, -8], [-1, -8]])); r(k.hull[3], -2, -13, 122, 1); r(k.gold[2], 1, -11, 115, 1); for (let i = 0; i < 17; i++) if (i % 6 !== 5) r(k.glass, 7 + i * 6, -7, 2, 1); r(k.red, 0, -2, 118, 2);
  flag(p, X + 119, Y - 32, k); for (let i = 0; i < 34; i++) r(k.crest, -8 + i * 4, 1 + (i * 7 % 3), 2 + i % 3, 1);
}
function boat(p, X, Y, k, f = 0) {
  X -= 36; const { R, P, E } = p, r = (c, x, y, w, h) => R(c, X + x, Y + y, w, h), b = (c, x, y, w, h) => box(R, c, X + x, Y + y, w, h), pt = a => a.map(q => [X + q[0], Y + q[1]]);
  for (const [x, y, a] of [[36, -29, 5], [45, -32, 7], [56, -34, 8]]) E(k.smoke[1], X + x + f * 3, Y + y, a, 2.6); r(INK, 21, -36, 2, 28); r(k.steel[2], 21, -35, 1, 26); r(k.steel[1], 17, -28, 9, 1); b(k.steel, 13, -16, 11, 8); r(k.glass, 15, -14, 2, 2); r(k.glass, 19, -14, 2, 2);
  for (const x of [31, 43]) { b(k.gold, x, -25, 6, 17); r(INK, x - 1, -26, 8, 5); r(k.hull[2], x, -25, 6, 3); } r(INK, 52, -13, 13, 4); r(k.steel[2], 53, -12, 11, 1);
  P(INK, pt([[-3, -10], [75, -8], [72, 1], [0, 1]])); P(k.hull[1], pt([[-1, -9], [73, -7], [71, 0], [1, 0]])); r(k.hull[3], -1, -8, 73, 1); r(k.hull[2], 0, -7, 72, 2); r(k.red, 1, -1, 70, 1); flag(p, X + 72, Y - 24, k); for (let i = 0; i < 21; i++) r(k.crest, -6 + i * 4, 1 + (i * 5 % 3), 2 + i % 3, 1);
}
const flag = ({ R }, x, y, k) => { R(INK, x, y, 1, 18); R(INK, x, y - 1, 13, 10); R(k.white, x + 1, y, 11, 8); for (const o of [0, 1]) { line(R, k.blue, x + 1 + o, y, x + 10 + o, y + 7); line(R, k.blue, x + 1 + o, y + 7, x + 10 + o, y); } };
function steamer(p, X, Y, k, f = 0) {
  X -= 43;
  const { R, P, E } = p, b = (c, x, y, w, h) => box(R, c, X + x, Y + y, w, h); for (const [x, y, a] of [[44, -39, 5], [52, -42, 7], [63, -45, 8]]) E(k.smoke[1], X + x + f * 3, Y + y, a, 3);
  for (const x of [14, 66]) { R(INK, X + x, Y - 38, 2, 30); line(R, INK, X + x, Y - 30, X + x + 12, Y - 14); line(R, INK, X + x, Y - 30, X + x - 10, Y - 14); } b(k.steel, 30, -19, 24, 9); b(k.gold, 39, -35, 7, 16); for (let i = 0; i < 5; i++) R(k.glass, X + 32 + i * 4, Y - 16, 2, 2);
  P(INK, [[X - 4, Y - 13], [X + 90, Y - 11], [X + 85, Y + 1], [X + 1, Y + 1]]); P(k.wood[1], [[X - 2, Y - 11], [X + 88, Y - 10], [X + 84, Y], [X + 2, Y]]); R(k.wood[3], X - 1, Y - 11, 89, 1); R(k.red, X + 1, Y - 2, 83, 2);
}
const bank = (R, col, x, y, w, h) => { for (let i = 0; i < h; i++) { const q = Math.round(((i - h / 2 + 0.5) / (h / 2)) ** 2 * h * 2.2); R(col, x + q, y + i, w - q * 2, 1); } };
function back(p, k, lit, f) {
  const { R, E, P } = p, r = rng(21);
  for (let y = 0; y < HZ; y++) for (let x = 0; x < 480; x += 2) { const d = Math.hypot((x - MX) * 0.62, (y - MY) * 1.15), i = d < 34 ? 5 : d < 58 ? 4 : d < 92 ? 3 : d < 138 ? 2 : d < 196 ? 1 : 0; R(k.sky[i], x, y, 2, 1); }
  if (!lit) for (let i = 0; i < 46; i++) { const x = r() * 330, y = r() * 58; R(['#33466c', '#5c7498', '#a8bcd0'][i % 3], x, y); }
  E(lit ? '#d8e0cc' : '#c8a878', MX, MY, 25, 25); E(lit ? '#e8ecd8' : '#e8cc98', MX - 2, MY - 2, 22, 22); if (!lit) { E('#d4b482', MX + 6, MY + 5, 6, 5); E('#d4b482', MX - 9, MY - 7, 5, 4); E('#d4b482', MX - 5, MY + 11, 4, 2.5); }
  // the islands, far off
  P(k.hill[1], [[0, HZ], [0, 84], [22, 76], [40, 82], [62, 70], [88, 80], [112, 92], [140, 96], [176, HZ]]); P(k.hill[0], [[0, HZ], [0, 97], [30, 90], [56, 98], [84, 95], [120, 104], [148, HZ]]); P(k.hill[1], [[418, HZ], [440, 101], [458, 96], [480, 99], [480, HZ]]);
  for (let y = HZ; y < 270; y++) { const t = (y - HZ) / 158, i = t < 0.05 ? 3 : t < 0.2 ? 2 : t < 0.52 ? 1 : 0; R(k.sea[i], 0, y, 480, 1); }
  for (let i = 0; i < 520; i++) { const t = r() ** 1.5, y = HZ + 2 + Math.floor(t * 152), w = 3 + Math.round(t * 17 * (0.5 + r())), x = Math.round(r() * 500 - 10) + (i % 2 ? f * 3 : -f * 2), j = t < 0.2 ? 3 : t < 0.5 ? 2 : 1; R(r() > 0.3 ? k.sea[j] : k.crest, x, y, w, 1); if (t > 0.35) R(k.sea[Math.min(3, j + 1)], x + 2, y - 1, Math.max(1, w - 6), 1); }
  // the moon's path on the water
  const m = rng(40 + f * 7); if (!lit) for (let y = HZ + 1; y < 262; y += y < 150 ? 2 : 3) { const t = (y - HZ) / 150, n = 2 + Math.round(t * 2), sp = 10 + t * 34; for (let i = 0; i < n; i++) { const w = 3 + m() * (6 + t * 12), x = MX + (m() * 2 - 1) * sp - w / 2; R(['#5c5a5c', '#9c845c', '#e0bc80'][Math.floor(m() * 2.3 + (Math.abs(x + w / 2 - MX) < sp * 0.4 ? 0.7 : 0))], x, y, w, 1); } }
  if (!lit) { bank(R, '#6c6660', 362, 92, 74, 4); bank(R, k.fog[2], 330, 96, 150, 6); }
  // two more of the fleet, only shapes in the fog
  const far = lit ? k.fog[0] : '#131d33'; for (const [x, y, s] of [[358, 113, 0.5], [446, 112, 0.36]]) { const q = a => a.map(v => [x + v[0] * s, y + v[1] * s]); P(far, q([[-5, 0], [0, -20], [160, -19], [156, 0]])); for (const [a, c, w, h] of [[20, -28, 20, 9], [44, -42, 22, 23], [72, -54, 13, 36], [91, -54, 13, 36], [128, -28, 20, 9], [51, -78, 4, 60], [111, -74, 4, 56]]) R(far, x + a * s, y + c * s, w * s, h * s); }
  bank(R, k.fog[0], 300, 109, 230, 6); bank(R, k.fog[1], 340, 113, 170, 5); bank(R, k.fog[0], -40, 104, 210, 8); bank(R, k.fog[1], -30, 110, 130, 5);
  bank(R, k.fog[2], 60, 112, 150, 5);
}
const D = ['#0c1220', '#18223a', '#26344e', '#40526c', '#7c90a0'], G = 222;
function deck(p) {
  const { R, E, P } = p;
  // the wing of our own ship: rail, planks, a steel edge
  P(INK, [[0, G - 2], [196, G - 2], [214, G + 10], [214, 270], [0, 270]]); P('#3c3028', [[0, G], [194, G], [206, G + 9], [0, G + 9]]); for (let i = 0; i < 5; i++) R(i % 2 ? '#2c241f' : '#54422f', 0, G + 1 + i * 2, 196 + i * 2.6, 1); for (let x = 14; x < 200; x += 31) R('#241c18', x, G, 1, 9);
  P(D[1], [[0, G + 11], [210, G + 11], [210, 270], [0, 270]]); R(D[4], 0, G + 10, 208, 1); R(D[2], 0, G + 11, 210, 5); R(D[0], 0, G + 16, 210, 1); for (let x = 5; x < 208; x += 9) { R(D[3], x, G + 13, 2, 1); R(D[0], x, G + 14, 2, 1); } for (const x of [48, 118, 178]) R(D[0], x, G + 17, 1, 40);
  for (const x of [26, 88, 160]) { E(INK, x, G + 33, 8, 8); E('#7c5c2c', x, G + 33, 7, 7); E('#101828', x, G + 33, 5, 5); E('#1c2c44', x - 1, G + 32, 3, 3); R('#d8a850', x - 4, G + 27, 5, 1); }
  // the lamp on its post
  const [lx, ly] = LAMP; P(INK, [[lx - 15, G + 3], [lx - 9, G - 12], [lx + 5, G - 12], [lx + 11, G + 3]]); P(D[2], [[lx - 13, G + 2], [lx - 8, G - 11], [lx + 4, G - 11], [lx + 9, G + 2]]); P(D[4], [[lx - 13, G + 2], [lx - 8, G - 11], [lx - 5, G - 11], [lx - 9, G + 2]]); box(R, D.slice(1), lx - 5, ly + 16, 7, 20);
  // the rail, broken where the lamp looks out
  for (const [a, b] of [[0, 62], [158, 197]]) { for (const y of [G - 19, G - 10]) { R(INK, a, y - 1, b - a, 3); R(D[4], a, y, b - a, 1); } for (let x = a + 8; x <= b; x += 27) { R(INK, x - 1, G - 21, 4, 23); R(D[3], x, G - 20, 2, 21); R(D[4], x, G - 20, 1, 21); } }
}
const HULLS = { battle: battleship, cruiser, steamer, boat }, KINDS = Object.keys(HULLS), SETS = [NIGHT, LIT], BANKS = [[150, 7, 0], [104, 6, 1], [190, 9, 0], [84, 5, 2], [128, 8, 1]];
export const BOX = [204, 98, 96, 90];      // a ship's picture: size, then the middle of its hull at the waterline
// the lamp's drum, turned to any of 32 directions
export const TURNS = 32;
export function drum(S, i) {
  return canvasTex(S, 'fg_drum' + i, 72, 72, p => {
    const { P, E } = p, a = i / TURNS * Math.PI * 2, ax = Math.cos(a), ay = Math.sin(a), s = ax < -0.05 ? -1 : 1, at = (u, v) => [36 + ax * u - ay * v * s, 36 + ay * u + ax * v * s], quad = (col, u0, v0, u1, v1) => P(col, [at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)]);
  quad(INK, -24, -17, 17, 17); quad(D[1], -22, -15, 15, 15); quad(D[2], -22, -13, 15, 3); quad(D[3], -22, -11, 15, -4); quad(D[4], -22, -10, 15, -8); quad('#7c5820', -13, -16, -10, 16); quad('#e0b050', -13, -12, -10, -4); quad('#7c5820', 5, -16, 8, 16); quad('#e0b050', 5, -12, 8, -4); quad(INK, -29, -9, -23, 9); quad(D[2], -28, -7, -23, 7); quad(D[4], -28, -5, -23, -2);
  for (let i = 0; i < 3; i++) quad(INK, -5 + i * 3.4, 2, -3.6 + i * 3.4, 11);
  quad(INK, 14, -19, 20, 19); quad('#8c7440', 15, -17, 18, 17); quad('#fff4c8', 18, -15, 21, 15); quad('#ffffff', 19, -10, 22, 10);
    E(INK, 36, 37, 5, 5); E('#e0b050', 36, 37, 3.6, 3.6); E('#7c5820', 36.5, 38, 1.6, 1.6);
  });
}
export const STEPS = [
  ...[0, 1].flatMap(l => [0, 1].map(f => S => canvasTex(S, `fg_back${l}${f}`, 480, 270, p => back(p, SETS[l], !!l, f)))),
  ...KINDS.map(n => S => { for (const l of [0, 1]) for (const f of [0, 1]) canvasTex(S, `fg_${n}${l}${f}`, BOX[0], BOX[1], p => HULLS[n](p, BOX[2], BOX[3], SETS[l], f)); }),
  S => { BANKS.forEach(([w, h, c], i) => { for (const l of [0, 1]) canvasTex(S, `fg_bank${i}${l}`, w, h, p => { bank(p.R, SETS[l].fog[c], 0, 0, w, h); if (h > 6) bank(p.R, SETS[l].fog[Math.min(2, c + 1)], w * 0.3, 2, w * 0.5, h - 3); }); }); canvasTex(S, 'fg_deck', 216, 122, p => { p.c.translate(0, -148); deck(p); }); },
  S => { for (let i = 0; i < 4; i++) canvasTex(S, 'fg_splash' + i, 34, 48, p => { const h = [18, 40, 34, 12][i], w = [6, 9, 13, 16][i]; p.P('#4c7488', [[17 - w, 48], [17 - w * 0.5, 48 - h], [17 + w * 0.4, 48 - h * 0.9], [17 + w, 48]]); p.P('#a8ccd4', [[17 - w * 0.6, 48], [17 - w * 0.3, 48 - h * 0.86], [17, 48 - h * 0.7], [17 + w * 0.3, 48]]); for (let j = 0; j < 9; j++) p.R('#dcf0ec', 17 + ((j * 37 % 17) - 8) * w / 9, 46 - (j * 23 % 40) * h / 42, 2, 2); }); },
];
export const heroPic = S => { const k = heroKey(S, S.myCls || 'knight', myTone()), sh = sheetFor(S, k); return [sh || k, sh ? heroFrame(6, 0) : undefined]; };
export const lens = (x, y) => { const a = Math.atan2(y - LAMP[1], x - LAMP[0]); return [LAMP[0] + Math.cos(a) * 20, LAMP[1] + Math.sin(a) * 20]; };

// one searchlight as rows of whole pixels: the glass at (ax, ay) and the round patch of light, wrapped in one straight-sided shape
const turnOf = (o, m, n) => (m[0] - o[0]) * (n[1] - o[1]) - (m[1] - o[1]) * (n[0] - o[0]), half = L => { const h = []; for (const q of L) { while (h.length > 1 && turnOf(h[h.length - 2], h[h.length - 1], q) <= 0) h.pop(); h.push(q); } h.pop(); return h; };
export function rows(ax, ay, sx, sy, rx, ry, glass, grow = 0) {
  const pts = [], a = Math.atan2(sy - ay, sx - ax); for (let i = 0; i < 48; i++) { const q = i / 48 * Math.PI * 2; pts.push([sx + Math.cos(q) * (rx + grow), sy + Math.sin(q) * (ry + grow * 0.6)]); } for (const v of [-glass - grow * 0.3, glass + grow * 0.3]) pts.push([ax - Math.sin(a) * v, ay + Math.cos(a) * v]);
  pts.sort((m, n) => m[0] - n[0] || m[1] - n[1]); const hull = [...half(pts), ...half(pts.reverse())], lo = new Float32Array(270).fill(999), hi = new Float32Array(270).fill(-999), out = [];
  for (let i = 0; i < hull.length; i++) { const m = hull[i], n = hull[(i + 1) % hull.length], t = Math.min(m[1], n[1]), b = Math.max(m[1], n[1]); if (b - t < 0.001) continue; for (let y = Math.max(0, Math.ceil(t - 0.5)); y < Math.min(270, b - 0.5); y++) { const x = m[0] + (y + 0.5 - m[1]) / (n[1] - m[1]) * (n[0] - m[0]); if (x < lo[y]) lo[y] = x; if (x > hi[y]) hi[y] = x; } }
  for (let y = 0; y < 270; y++) if (hi[y] > lo[y]) { const x = Math.max(0, Math.round(lo[y])), e = Math.min(480, Math.round(hi[y])); if (e > x) out.push([x, y, e - x]); } return out;
}
// x: the canvas to paint on. beams: [ax, ay, sx, sy, rx, ry, glass]. paint: draws the lit sea, ships and fog
// wide: 0 to 1, how far the ending has opened the light. At 1 the whole sea is lit, so nothing needs cutting out.
export function light(x, beams, paint, near, wide = 0) {
  x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.clearRect(0, 0, 480, 270); if (!beams.length) return; if (wide >= 1) { paint(x); x.globalAlpha = 1; return; } const all = beams.map(b => rows(...b)); x.fillStyle = '#fff'; for (const L of all) for (const [a, y, w] of L) x.fillRect(a, y, w, 1);
  x.globalCompositeOperation = 'source-atop'; paint(x); x.globalAlpha = 1;
  if (near) { const [ax, ay] = near; for (const [r, c] of [[58, 'rgba(228,236,212,0.22)'], [40, 'rgba(244,244,216,0.32)'], [24, 'rgba(255,251,224,0.6)']]) { x.fillStyle = c; for (let y = Math.max(0, Math.floor(ay - r)); y < Math.min(270, ay + r); y++) { const d = r * r - (y + 0.5 - ay) ** 2; if (d > 0) { const h = Math.round(Math.sqrt(d)); x.fillRect(Math.round(ax) - h, y, h * 2, 1); } } } }
  if (wide > 0) { x.globalCompositeOperation = 'source-over'; return; } x.globalCompositeOperation = 'destination-over'; x.fillStyle = 'rgba(140,180,176,0.2)'; for (const b of beams) for (const [a, y, w] of rows(...b, 7)) x.fillRect(a, y, w, 1); x.globalCompositeOperation = 'source-over';
}
const pic = (S, k) => S.textures.get(k).getSourceImage();
export const putShip = (x, S, kind, l, f, X, Y) => x.drawImage(pic(S, `fg_${kind}${l}${f}`), Math.round(X) - BOX[2], Math.round(Y) - BOX[3]);
export function titleTex(S) {
  if (S.textures.exists('fg_title')) return 'fg_title'; STEPS.forEach(f => f(S)); const t = document.createElement('canvas'); t.width = 480; t.height = 270; const [ax, ay] = lens(292, 128), ships = [[72, 138, 'steamer'], [292, 146, 'battle']], x2 = t.getContext('2d');
  light(x2, [[ax, ay, 292, 128, 104, 50, 16]], x => { x.drawImage(pic(S, 'fg_back10'), 0, 0); for (const [a, b, k] of ships) putShip(x, S, k, 1, 0, a, b); }, [ax, ay]);
  return canvasTex(S, 'fg_title', 480, 270, p => { const c = p.c; c.drawImage(pic(S, 'fg_back00'), 0, 0); for (const [a, b, k] of ships) putShip(c, S, k, 0, 0, a, b); c.drawImage(t, 0, 0); c.drawImage(pic(S, 'fg_deck'), 0, 148); const i = Math.round(Math.atan2(128 - LAMP[1], 292 - LAMP[0]) / (Math.PI * 2) * TURNS + TURNS) % TURNS; drum(S, i); c.drawImage(pic(S, 'fg_drum' + i), LAMP[0] - 36, LAMP[1] - 36); });
}

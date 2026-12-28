// Home Run Night (chapter 29): a ballpark between the towers of a harbor city, on a warm night in the 1980s.
//
// The world is a little bigger than the screen (520 x 340, from -20, -60), because the view follows a high ball.
// Two layers: the city (backTex: sky, hills, water, towers, the railway) and the park in front of it (parkTex:
// stands, fans, wall, field). Each is painted for dusk and for night. The park itself is painted once in plain
// light and then takes the color of the hour. No real brands and no writing: the shop signs only show shapes.
import { canvasTex, painter, sh, mixc, rng, LINE } from '../../fight/paint.js';

export const OX = 20, OY = 60, BW = 520, BH = 340;
export const BINS = ['#ff6f9c', '#4aa4ff', '#38d49c'];                     // the color of each answer: Japan, South Korea, the three small places
export const SW = 138, SH = 32;                                            // a sign
export const SPOTS = [[74, 103], [240, 100], [406, 103]];                  // where the signs hang
export const SEATS = [[70, 146], [240, 142], [410, 146]];                  // the middle of each stand
const O = LINE;
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; return { c, g, p: painter(g) }; };
const line = (p, col, x0, y0, x1, y1, w = 1) => { const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); for (let i = 0; i <= n; i++) p.R(col, x0 + (x1 - x0) * i / n - (w - 1) / 2, y0 + (y1 - y0) * i / n - (w - 1) / 2, w, w); };
const ring = (p, col, x, y, rx, ry, w) => { for (let i = 0; i < 90; i++) { const q = i / 90 * 6.283; p.R(col, x + Math.cos(q) * rx - w / 2, y + Math.sin(q) * ry - w / 2, w, w); } };
const wide = (S, key, paint) => canvasTex(S, key, BW, BH, p => { p.c.translate(OX, OY); paint(p); });      // paint in the numbers of the world

// ---------- shop signs: shapes only ----------
const SHAPES = {
  bowl: ['..1.1...', '...1.1..', '22222222', '.222222.', '.222222.', '..2222..'], fish: ['..222..2', '.2222222', '21222222', '.2222222', '..222..2'],
  star: ['...22...', '...22...', '22222222', '.222222.', '.22..22.', '.2....2.'], note: ['..22222.', '..2...2.', '..2...2.', '..2...2.', '222.222.', '22..22..'],
  cup: ['.1..1...', '222222..', '22222222', '222222.2', '22222222', '.2222...'], moon: ['..222...', '.22.....', '22......', '22......', '.22..2..', '..222...'],
  shade: ['...22...', '.222222.', '22222222', '...1....', '...1....', '..11....'], flower: ['..2.2...', '.22222..', '..212...', '.22222..', '..2.2...'],
};
const shape = (p, name, x, y, a, b, s = 1) => SHAPES[name].forEach((row, j) => [...row].forEach((c, i) => { if (c !== '.') p.R(c === '1' ? b : a, x + i * s, y + j * s, s, s); }));
const NEON = ['#ff5a8a', '#4ae0e0', '#ffd04a', '#ff8a3a', '#9a7aff', '#6af08a'], NAMES = Object.keys(SHAPES);

// One tower. lit: how many windows are bright. The glow of the sunset lies on the side that looks to the middle.
function tower(p, x, w, top, base, col, seed, night, near) {
  const { R, A } = p, r = rng(seed * 13 + 7), h = base - top, right = x > 240, rim = night ? '#6a78c8' : '#ff9a70', lit = night ? 0.62 : 0.4;
  R(O, x - 1, top - 1, w + 2, h + 1); R(col, x, top, w, h); R(sh(col, -0.8), right ? x + w * 0.6 : x, top, w * 0.4, h); R(mixc(col, rim, 0.55), right ? x : x + w - 2, top, 2, h); R(mixc(col, rim, 0.4), x, top, w, 1);
  const gx = near ? 5 : 4, gy = near ? 6 : 5, kind = Math.floor(r() * 3);
  for (let b = top + 4; b < base - 3; b += gy) { if (kind === 1) R(sh(col, -1.2), x + 2, b + 3, w - 4, 1); for (let a = x + 3; a < x + w - 3; a += gx) { const on = r() < lit; R(on ? ['#ffe09a', '#ffc870', '#fff2c8', '#a8e8ff'][Math.floor(r() * 3.5)] : sh(col, -1.5), a, b, kind === 2 ? 3 : 2, kind === 0 ? 3 : 2); } }
  if (near) {                                                             // what stands on a roof
    const k = Math.floor(r() * 3), a = x + 3 + r() * (w - 14); if (k === 0) { R(O, a, top - 8, 9, 8); R('#7a6a8a', a + 1, top - 7, 7, 6); R('#a898b0', a + 1, top - 7, 7, 1); R(O, a + 1, top - 2, 1, 2); R(O, a + 7, top - 2, 1, 2); }
    else if (k === 1) { R(O, a + 3, top - 16, 1, 16); R(O, a + 1, top - 11, 5, 1); R(O, a, top - 7, 7, 1); R('#ff4a4a', a + 3, top - 17, 1, 2); } else { R(sh(col, -0.6), a, top - 4, 10, 4); R(sh(col, 0.4), a, top - 4, 10, 1); for (let q = 1; q < 9; q += 3) R(O, a + q, top - 3, 2, 2); }
  }
}
// A tall shop sign on the edge of a tower: a dark box, a bright tube around it, shapes one above another.
function neon(p, x, y, n, k, night) {
  const c = NEON[k % 6], d = NEON[(k + 2) % 6], h = n * 9 + 3; p.A(c, night ? 0.28 : 0.16, x - 3, y - 3, 18, h + 6); p.R(O, x - 1, y - 1, 14, h + 2); p.R(c, x, y, 12, h); p.R('#1c1238', x + 1, y + 1, 10, h - 2);
  for (let i = 0; i < n; i++) shape(p, NAMES[(k * 3 + i * 5) % NAMES.length], x + 2, y + 2 + i * 9, i % 2 ? c : d, '#fff6d8');
}
function board(p, x, y, w, h, k, night) {                                  // a wide sign on a roof
  const c = NEON[k % 6]; p.A(c, night ? 0.25 : 0.14, x - 4, y - 4, w + 8, h + 8); for (const a of [4, w - 6]) p.R(O, x + a, y + h, 2, 5); p.R(O, x - 1, y - 1, w + 2, h + 2); p.R(c, x, y, w, h); p.R('#241440', x + 1, y + 1, w - 2, h - 2);
  shape(p, NAMES[k % NAMES.length], x + 4, y + (h - 6) / 2, NEON[(k + 1) % 6], '#fff6d8'); for (let a = x + 16; a < x + w - 4; a += 5) p.R(NEON[(k + a) % 6], a, y + h / 2 - 1 + Math.round(Math.sin(a) * 2), 3, 3);
}

const TIME = [{ sky: ['#2a2a6c', '#6a4490', '#e8687c', '#ffb468'], hill: ['#7a4c88', '#4e3a78', '#33305f'], sea: ['#f89a78', '#4a4a88'], town: ['#4c3e74', '#3c3468', '#58406c'] },
  { sky: ['#0a0e30', '#141a4c', '#26306e', '#4a4a8c'], hill: ['#28306a', '#1c2456', '#141a44'], sea: ['#3c4a8c', '#141c4c'], town: ['#262c5c', '#1e2450', '#302a5a'] }];
export const TRACK = 80;                                                  // the rails
export function backTex(S, i) {
  return wide(S, 'hr_back' + i, p => {
    const d = TIME[i], { R, A, E, P } = p, r = rng(5), night = i === 1;
    for (let y = -60; y < 92; y++) { const q = Math.min(2.99, Math.max(0, (y + 60) / 146 * 3)), k = Math.floor(q); R(mixc(d.sky[k], d.sky[k + 1], Math.round((q - k) * 7) / 7), -20, y, BW, 1); }
    for (let k = 0; k < (night ? 90 : 26); k++) A('#ffffff', 0.35 + r() * 0.6, -20 + r() * 520, -60 + r() * (night ? 110 : 50), 1, 1);
    if (night) { E('#c8d0ff', 265, 24, 13, 13, 0.12); E('#fff6d8', 265, 24, 7, 7); E('#e0d4c0', 263, 26, 2, 1.6); E('#e0d4c0', 268, 21, 1.5, 1.5); }
    for (const [x, y, w] of [[196, 58, 50], [262, 66, 34], [120, 40, 46], [340, 34, 52], [230, 26, 40], [60, -20, 60], [400, -26, 70]]) { E(mixc(d.sky[1], d.sky[3], night ? 0.25 : 0.4), x, y + 1, w / 2, 2.6, 0.8); E(mixc(d.sky[2], '#ffffff', night ? 0.08 : 0.35), x + 3, y, w / 3, 1.6, 0.8); }
    // hills across the harbor, and a small far town at the edge of the water
    P(d.hill[0], [[110, 70], [140, 52], [166, 44], [190, 51], [214, 40], [236, 52], [268, 46], [292, 54], [322, 41], [352, 50], [380, 70]]); P(d.hill[1], [[110, 70], [136, 60], [164, 55], [196, 63], [226, 57], [250, 64], [288, 58], [316, 53], [346, 60], [380, 70]]);
    for (let y = 67; y < 130; y++) R(mixc(d.sea[0], d.sea[1], Math.round(Math.min(1, (y - 67) / 30) * 6) / 6), 100, y, 290, 1);
    for (let k = 0; k < 30; k++) { const x = 126 + k * 7.8 + r() * 4, h = 3 + r() * 9; R(d.hill[2], x, 68 - h, 5, h); for (let b = 0; b < h - 2; b += 2) if (r() < 0.75) R(night ? '#ffd890' : '#ffd0a0', x + 1 + r() * 3, 68 - h + b, 1, 1); A(night ? '#ffd890' : '#ffe0b0', 0.42, x + 1, 69 + r() * 2, 1, 3 + r() * 8); }
    for (let k = 0; k < 70; k++) A(night ? '#8a9ae8' : '#ffd8b0', 0.35, 104 + r() * 280, 70 + r() * 40, 3 + r() * 7, 1); if (night) for (let y = 69; y < 110; y += 2) A('#fff0c8', 0.55, 263 + r() * 6 - 3, y, 3 + r() * 5, 1);
    for (const [x, y, s] of [[186, 75, 1], [292, 74, 1], [226, 73, 1]]) { R('#1a1440', x - 7 * s, y, 15, 3); R('#1a1440', x - 5, y + 3, 11, 1); R('#5a3a68', x + 1, y - 4, 5, 4); R('#ffd880', x + 2, y - 3, 1, 1); R('#ffd880', x + 4, y - 3, 1, 1); R('#1a1440', x - 3, y - 8, 1, 8); R('#ff5a4a', x - 3, y - 9, 1, 1); }
    // a loading crane at the harbor
    for (const x of [140, 338]) { const f = x < 240 ? 1 : -1, c = '#2c1c4c'; R(c, x, 50, 2, 34); R(c, x + 7 * f, 50, 2, 34); line(p, c, x, 80, x + 7 * f, 64); line(p, c, x + 7 * f, 64, x, 52); line(p, c, x - 5 * f, 52, x + 28 * f, 47, 2); line(p, c, x + 3 * f, 42, x + 27 * f, 47); line(p, c, x + 3 * f, 42, x + 3 * f, 52); R(c, x + 22 * f, 48, 1, 9); R('#ff5a4a', x + 28 * f, 45, 1, 2); }
    // the towers: a far row in the haze, then the near ones
    for (const [x, w, y] of [[-22, 26, 0], [8, 18, 22], [30, 24, 6], [58, 18, 28], [80, 20, 14], [102, 16, 40], [360, 16, 38], [380, 22, 12], [406, 18, 30], [428, 24, 2], [456, 20, 20], [480, 24, 8]]) tower(p, x, w, y - 8, 120, mixc(d.town[0], d.sky[2], 0.32), x + 90, night, false);
    const near = [[-20, 30, 26, 0], [14, 26, 46, 1], [44, 30, 30, 2], [78, 24, 54, 0], [104, 26, 66, 1], [350, 24, 64, 2], [376, 28, 42, 0], [406, 26, 56, 1], [436, 30, 24, 2], [470, 32, 44, 0]];
    near.forEach(([x, w, y, k], n) => tower(p, x, w, y, 126, d.town[k], n + 3, night, true));
    neon(p, 4, 38, 4, 0, night); neon(p, 66, 40, 4, 3, night); neon(p, 98, 62, 2, 1, night); neon(p, 370, 54, 3, 4, night); neon(p, 428, 40, 4, 5, night); neon(p, 466, 52, 3, 2, night); board(p, 16, 30, 24, 12, 2, night); board(p, 378, 26, 26, 12, 0, night); board(p, 440, 8, 24, 12, 3, night); board(p, 46, 14, 26, 12, 4, night);
    // the railway on its pillars
    for (let x = -14; x < 500; x += 34) { R(O, x - 3, TRACK + 4, 8, 40); R('#5a4c80', x - 2, TRACK + 4, 6, 40); R('#7a68a0', x - 2, TRACK + 4, 1, 40); P('#4a3e70', [[x - 7, TRACK + 4], [x + 9, TRACK + 4], [x + 4, TRACK + 9], [x - 2, TRACK + 9]]); }
    R(O, -20, TRACK, BW, 6); R('#6c5c94', -20, TRACK + 1, BW, 4); R(night ? '#8a90d0' : '#e89a98', -20, TRACK + 1, BW, 1); R('#4a3c6c', -20, TRACK + 4, BW, 1); for (let x = -20; x < 500; x += 9) R('#3a2e5c', x, TRACK - 2, 1, 2); R('#3a2e5c', -20, TRACK - 3, BW, 1);
  });
}

// ---------- the park ----------
const SKIN = ['#f2c8a0', '#e8b48c', '#d8a078', '#f7d4b0'], HAIR = ['#1e1624', '#2a1c28', '#3a2a30', '#14101c'], SHIRT = ['#f4ead8', '#e85a5a', '#4a88d8', '#ffc850', '#5ab880', '#c878c8', '#ff9a5a', '#e8e0f4', '#7ac8e0'];
// The edge lines of the three stands: [from x, to x, top at the left, top at the right, foot at the left, foot at the right]
const STAND = [[-20, 148, 116, 124, 184, 170], [172, 308, 120, 120, 168, 168], [332, 500, 124, 116, 170, 184]];
const at = (s, x, k) => { const t = (x - s[0]) / (s[1] - s[0]), a = s[2] + (s[3] - s[2]) * t, b = s[4] + (s[5] - s[4]) * t; return a + (b - a) * k; };
const fans = [[], [], []];                                                // where every fan sits: [x, y, big]
let parkPic = null;
function stand(p, i) {
  const { R, P, A } = p, s = STAND[i], r = rng(31 + i); fans[i].length = 0;
  P(O, [[s[0], s[2] - 2], [s[1], s[3] - 2], [s[1] + 1, s[5]], [s[0], s[4]]]);
  for (let x = s[0]; x < s[1]; x++) for (let k = 0; k < 6; k++) { const y0 = at(s, x, k / 6), y1 = at(s, x, (k + 1) / 6); R(['#5c5084', '#544a7c'][k % 2], x, y0, 1, y1 - y0 + 1); R('#8c7cb0', x, y0, 1, 1); R('#362c58', x, y1 - 2, 1, 2); }
  for (const t of [0.33, 0.67]) { const x = s[0] + (s[1] - s[0]) * t; for (let y = at(s, x, 0); y < at(s, x, 1); y += 2) { R('#a898c4', x - 3, y, 7, 1); R('#6e6094', x - 3, y + 1, 7, 1); } }      // the steps between the seats
  for (let k = 0; k < 6; k++) for (let x = s[0] + 3 + (k % 2) * 3; x < s[1] - 5; x += 6) {
    const t = (x - s[0]) / (s[1] - s[0]); if (Math.abs(t - 0.33) < 0.035 || Math.abs(t - 0.67) < 0.035 || r() < 0.1) continue;
    const X = Math.round(x + r() * 2), y = Math.round(at(s, X, (k + 0.95) / 6)), c = mixc(SHIRT[Math.floor(r() * 9)], '#7a6aa0', 0.28), f = SKIN[Math.floor(r() * 4)], hat = r() < 0.22 ? SHIRT[Math.floor(r() * 9)] : HAIR[Math.floor(r() * 4)];
    R(sh(c, -0.9), X - 1, y - 5, 6, 5); R(c, X, y - 5, 4, 5); R(sh(c, 0.7), X, y - 5, 4, 1); R(f, X, y - 9, 4, 4); R(hat, X, y - 10, 4, 2); R(hat, X, y - 9, 1, 2); R('#241828', X + 1, y - 7, 1, 1); R('#241828', X + 3, y - 7, 1, 1); fans[i].push([X, y, c, f]);
  }
  // a roof edge with small flags, and the padded wall in front
  for (let x = s[0]; x < s[1]; x++) { const y = at(s, x, 0) - 4; R(O, x, y - 1, 1, 5); R('#e8dcf4', x, y, 1, 1); R('#a494c8', x, y + 1, 1, 2); }
}
function stall(p, x, y, a, b, k) {                                         // food in the gap between two stands
  const { R, P, A, E } = p; R(O, x - 10, y - 20, 20, 21); R('#5c3c50', x - 9, y - 19, 18, 19); R('#ffd890', x - 8, y - 14, 16, 8); R('#fff2c0', x - 8, y - 14, 16, 3); R('#e8b48c', x - 3, y - 13, 4, 4); R('#f4f0e8', x - 3, y - 15, 4, 2); R('#f4f0e8', x - 4, y - 9, 6, 3);
  R('#8a5a48', x - 10, y - 6, 20, 2); R('#c08a60', x - 10, y - 6, 20, 1); for (let q = 0; q < 3; q++) { R(['#ff8a5a', '#ffe08a', '#e86a6a'][(q + k) % 3], x - 7 + q * 5, y - 8, 3, 2); } for (let q = 0; q < 6; q++) P(q % 2 ? b : a, [[x - 11 + q * 3.8, y - 22], [x - 7.2 + q * 3.8, y - 22], [x - 6.4 + q * 3.8, y - 15], [x - 11.2 + q * 3.8, y - 15]]); R('#fff6e0', x - 11, y - 23, 23, 1); shape(p, k ? 'fish' : 'bowl', x - 4, y - 5, '#ffe8a0', '#fff');
}
const lantern = (p, x, y, c) => { p.R(O, x - 2, y, 5, 6); p.R(c, x - 2, y + 1, 5, 4); p.R(sh(c, 1.6), x - 1, y + 1, 2, 4); p.R('#3a2030', x - 1, y, 3, 1); p.R('#3a2030', x - 1, y + 5, 3, 1); };
const STRINGS = [[142, 112, 178, 114, 10], [302, 114, 338, 112, 10]], LCOL = ['#ff5a4a', '#ffc04a', '#ff8a5a'];
const hang = f => STRINGS.forEach(([x0, y0, x1, y1, s]) => { for (let k = 0; k <= 36; k++) { const t = k / 36; f(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + Math.sin(t * 3.14) * s, k); } });
const POLES = [146, 334];
function field(p) {
  const { R, A, E, P } = p, r = rng(8);
  // mown grass: lanes that run away from us, crossed by bands
  for (let y = 166; y < 280; y++) { const d = 1 / (y - 146), band = Math.floor(d * 260) % 2, q = (y - 166) / 114, w = 34 / (d * 36); for (let n = -14; n < 14; n++) { const a = 240 + n * w, b = a + w + 1; if (b < -20 || a > 500) continue; R(mixc(((n + 40) % 2) ^ band ? '#3f9a58' : '#348a50', '#5ab45c', q * 0.35), a, y, b - a, 1); } }
  for (let k = 0; k < 420; k++) { const y = 172 + r() * 106; R(r() < 0.5 ? '#57ae62' : '#2c7a48', -20 + r() * 520, y, 1 + (y - 160) / 50, 1); }
  // the infield: clay with grass inside, the hill for the machine, and the big circle around home
  const clay = '#c4805a', hi = '#dc9c70', lo = '#a0624c'; E(lo, 240, 211, 150, 27); E(clay, 240, 210, 149, 26); E('#46a05a', 240, 211, 122, 19.5); for (let k = 0; k < 60; k++) A('#2c7a48', 0.5, 130 + r() * 220, 197 + r() * 26, 4, 1);
  E(lo, 240, 197, 25, 6); E(hi, 240, 195, 24, 6); E(clay, 240, 196, 20, 4);
  for (const s of [-1, 1]) line(p, '#f8f0e0', 240 + s * 20, 236, 240 + s * 262, 186, 2);
  E(lo, 240, 247, 108, 25); E(clay, 240, 246, 107, 24); E(hi, 236, 240, 84, 13, 0.5); for (const [x, y] of [[104, 236], [376, 236], [40, 220]]) { E(lo, x, y, 32, 9); E(clay, x, y - 1, 31, 8.4); }
  for (let k = 0; k < 240; k++) { const a = r() * 6.28, q = Math.sqrt(r()); R([lo, hi, '#b87452'][k % 3], 240 + Math.cos(a) * q * 102, 246 + Math.sin(a) * q * 21, 1 + r() * 3, 1); }
  // chalk: the two boxes for the batters, and the plate
  const chalk = (x0, y0, x1, y1) => { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0)); for (let i = 0; i < n; i++) if (r() < 0.9) A('#fff8ec', 0.65 + r() * 0.3, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, 2, 1); };
  for (const s of [-1, 1]) { const a = 240 + s * 18, b = 240 + s * 54; chalk(a, 236, b, 236); chalk(a - s * -3, 256, b + s * 6, 256); chalk(a, 236, a + s * 3, 256); chalk(b, 236, b + s * 6, 256); }
  P('#8a5a50', [[230, 242], [252, 242], [253, 248], [241, 254], [229, 248]]); P('#fffdf4', [[230, 240], [252, 240], [253, 246], [241, 252], [229, 246]]); for (const x of [104, 376, 40]) { const y = x === 40 ? 218 : 234; P('#fffdf4', [[x + 2, y], [x + 13, y], [x + 13, y + 2], [x + 8, y + 5], [x + 2, y + 2]]); }
  // a basket of balls and a rack of bats near us
}
function park() {
  if (parkPic) return parkPic; const { c, g, p } = canvas(BW, BH), { R, E, P, A } = p; g.translate(OX, OY); field(p);
  // behind the gaps: a low wall, so that the harbor shows above it
  for (const x of [148, 308]) { R(O, x, 120, 24, 50); R('#54487c', x, 121, 24, 26); R('#7a6ca4', x, 121, 24, 1); for (const a of [4, 14]) { R(O, x + a - 1, 127, 8, 12); R('#ffd080', x + a, 128, 6, 10); R('#fff0b8', x + a, 128, 6, 4); } R('#6a5a8c', x, 147, 24, 23); R('#9484b4', x, 147, 24, 1); }
  for (const i of [0, 1, 2]) stand(p, i);
  stall(p, 160, 169, '#ff6a5a', '#fff2dc', 0); stall(p, 320, 169, '#4ab8b0', '#fff2dc', 1);
  for (let x = -20; x < 500; x++) { const s = STAND.find(q => x >= q[0] && x < q[1]), y = Math.round(s ? at(s, x, 1) : 168), n = ((x + 20) % 24); R(O, x, y - 1, 1, 13); R('#24705c', x, y, 1, 10); R('#ffd860', x, y, 1, 1); R('#38907a', x, y + 1, 1, 2); if (n === 0) R('#184c44', x, y + 1, 1, 9); A('#0c3828', 0.35, x, y + 11, 1, 5); }
  // the masts for the big lamps, and strings of lanterns
  for (const x of POLES) { R(O, x - 2, 60, 5, 112); R('#8a80b0', x - 1, 60, 3, 110); R('#c8bce0', x - 1, 60, 1, 110); for (let y = 70; y < 146; y += 9) R('#5a4e80', x - 1, y, 3, 1); R(O, x - 13, 44, 27, 18); R('#5a5080', x - 12, 45, 25, 16); for (let b = 0; b < 3; b++) for (let a = 0; a < 5; a++) { R('#fff8dc', x - 11 + a * 5, 46 + b * 5, 4, 4); R('#ffffff', x - 10 + a * 5, 47 + b * 5, 2, 2); } }
  hang((x, y, k) => { R('#2a1c38', x, y, 1, 1); if (k % 8 === 4) lantern(p, Math.round(x), Math.round(y), LCOL[(k >> 3) % 3]); });
  // near us: a basket of balls, and a rack of bats
  E('#5a2c40', 456, 258, 20, 5, 0.4); R(O, 440, 238, 32, 21); R('#d8b080', 441, 241, 30, 17); for (let y = 241; y < 258; y += 4) for (let x = 441; x < 471; x += 6) { R('#a87c58', x + ((y >> 2) % 2) * 3, y, 3, 4); } R('#f0d0a0', 440, 240, 32, 2); for (const [x, y] of [[446, 237], [453, 235], [460, 236], [466, 238], [450, 232], [457, 231]]) { E(O, x, y, 4.4, 4.4); E('#fffdf4', x, y, 3.5, 3.5); R('#e05a5a', x - 1, y - 2, 1, 4); }
  E('#5a2c40', 28, 260, 26, 5, 0.4); for (const [x, c1] of [[10, '#d8a060'], [19, '#e8bc80'], [28, '#c08848'], [37, '#e0ac68']]) { P(O, [[x - 3, 220], [x + 4, 220], [x + 3, 242], [x + 2, 258], [x - 1, 258], [x - 2, 242]]); P(c1, [[x - 2, 221], [x + 3, 221], [x + 2, 242], [x + 1, 257], [x, 257], [x - 1, 242]]); R(sh(c1, 1), x - 1, 222, 1, 20); } for (const y of [236, 252]) { R(O, 2, y - 1, 46, 5); R('#7a4c58', 3, y, 44, 3); R('#a87078', 3, y, 44, 1); }
  return parkPic = c;
}
const HUE = [['#ffc8b8', '#d8a4cc'], ['#8c90dc', '#b0b4ec']];
export function parkTex(S, i) {
  return canvasTex(S, 'hr_park' + i, BW, BH, p => {
    const src = park(), m = canvas(BW, BH), gr = m.g.createLinearGradient(0, 160, 0, 340), { E, R, A } = p; m.g.drawImage(src, 0, 0); m.g.globalCompositeOperation = 'multiply'; gr.addColorStop(0, HUE[i][0]); gr.addColorStop(1, HUE[i][1]); m.g.fillStyle = gr; m.g.fillRect(0, 0, BW, BH); m.g.globalCompositeOperation = 'destination-in'; m.g.drawImage(src, 0, 0);
    p.c.drawImage(m.c, 0, 0); p.c.translate(OX, OY); const a = i ? 0.075 : 0.035;
    // the big lamps lie on the grass in wide pools, and on home plate
    for (const x of [120, 360]) for (let k = 6; k; k--) E('#fff2b8', x, 214, k * 28, k * 8.5, a); for (let k = 6; k; k--) E('#fff2c0', 240, 240, k * 21, k * 7, a * 1.3);
    for (const x of POLES) { if (i) for (let k = 6; k; k--) E('#fff4c8', x + 0.5, 53, k * 6, k * 5, 0.09); for (let b = 0; b < 3; b++) for (let q = 0; q < 5; q++) { R('#fff4c0', x - 11 + q * 5, 46 + b * 5, 4, 4); R('#ffffff', x - 10 + q * 5, 47 + b * 5, 2, 2); } }
    hang((x, y, k) => { if (k % 8 !== 4) return; const c = LCOL[(k >> 3) % 3]; E(c, x + 0.5, y + 3, 7, 7, i ? 0.32 : 0.16); lantern(p, Math.round(x), Math.round(y), sh(c, 0.5)); });
    for (const x of [160, 320]) { for (let k = 4; k; k--) E('#ffc860', x, 160, k * 6, k * 5, i ? 0.1 : 0.05); R('#ffe8a0', x - 8, 155, 16, 3); }
  });
}
// The fans of stand s with their arms up and small lights in their hands. White, so that it takes the color of the answer.
export const WAVE = [[-20, 106], [172, 106], [332, 106]];
export function waveTex(S, i, f) {
  park(); return canvasTex(S, `hr_wave${i}_${f}`, 170, 80, p => { p.c.translate(-WAVE[i][0], -WAVE[i][1]); fans[i].forEach(([x, y], n) => { if (n % 3 === 2) return; const d = (n + f) % 2 ? 2 : -2; p.R('#ffe0c0', x - 1, y - 11, 1, 6); p.R('#ffe0c0', x + 4, y - 11, 1, 6); p.A('#ffffff', 0.3, x + 1 + d, y - 17, 5, 7); p.R('#ffffff', x + 3 + d, y - 16, 2, 5); }); });
}
export function haloTex(S, i) {                                            // a soft light over a whole stand
  return canvasTex(S, 'hr_halo' + i, 170, 80, p => { p.c.translate(-WAVE[i][0], -WAVE[i][1]); const s = STAND[i]; for (let x = s[0]; x < s[1]; x++) { const y0 = at(s, x, 0), y1 = at(s, x, 1); for (let k = 0; k < 7; k++) p.A('#ffffff', 0.5 - k * 0.065, x, y0 + (y1 - y0) * k / 7, 1, (y1 - y0) / 7 + 1); } });
}
export function bandTex(S, i) {                                            // the colored cloth along the front of a stand
  return canvasTex(S, 'hr_band' + i, 170, 90, p => { p.c.translate(-WAVE[i][0], -WAVE[i][1]); const s = STAND[i]; for (let x = s[0]; x < s[1]; x++) { const y = Math.round(at(s, x, 1)), n = (x + 20) % 14; p.R('#ffffff', x, y + 3, 1, 5); p.R('#c8c8d8', x, y + 7, 1, 1); if (n < 7) p.R('#e4e4f0', x, y + 3, 1, 4); p.R('#ffffff', x, at(s, x, 0) - 3, 1, 2); } });
}

// ---------- the signs ----------
const sea = p => { p.R('#3a78b8', 0, 0, 30, 26); for (let k = 0; k < 9; k++) p.R('#5a98d0', (k * 11) % 27, (k * 7) % 25, 3, 1); };
// A small map: the land in question is bright, the rest of Asia is gray. s: how big.
export function mapPaint(p, bin, s = 1) {
  const L = '#8a94a0', c = [BINS[0], BINS[1], BINS[2]], on = b => (bin === b || bin < 0 ? c[b] : '#a8b0b8'), poly = (col, pts) => p.P(col, pts.map(([x, y]) => [x * s, y * s]));
  if (s === 1) sea(p); else { p.R('#3a78b8', 0, 0, 30 * s, 26 * s); for (let k = 0; k < 40; k++) p.R('#5a98d0', (k * 37) % (28 * s), (k * 23) % (25 * s), 5, 1); }
  poly(L, [[0, 0], [16, 0], [14, 3], [10, 5], [8, 8], [10, 11], [11, 14], [8, 18], [4, 19], [4, 23], [3, 26], [0, 26]]); poly(L, [[13, 2], [16, 2], [17, 6], [14, 6]]);
  if (bin >= 0) { const big = { 0: () => { poly(O, [[22, 0], [29, 1], [29, 6], [24, 6]]); poly(O, [[22, 5], [27, 6], [27, 13], [23, 17], [14, 19], [13, 24], [9, 24], [9, 17], [17, 14]]); poly(c[0], [[23, 1], [28, 2], [28, 5], [24, 5]]); poly(c[0], [[23, 7], [26, 7], [26, 13], [22, 16], [14, 18], [12, 23], [10, 23], [10, 18], [18, 15]]); poly('#ffd0dc', [[23, 7], [24, 7], [24, 12], [19, 15], [18, 15]]); },
    1: () => { sea(p); poly(L, [[0, 0], [30, 0], [26, 1], [20, 2], [12, 6], [8, 4], [5, 8], [3, 5], [0, 7]]); poly(L, [[0, 14], [3, 13], [4, 16], [2, 18], [3, 26], [0, 26]]); poly(L, [[25, 26], [26, 22], [30, 20], [30, 26]]); poly('#5c6478', [[6, 4], [13, 6], [20, 1], [25, 2], [20, 8], [19, 10], [20, 13], [10, 14], [9, 11], [11, 9]]); poly('#d0d6dc', [[8, 5], [13, 7], [20, 2], [23, 3], [19, 8], [18, 10], [19, 12], [11, 13], [10, 11], [12, 9]]);
      poly(O, [[10, 12], [20, 11], [24, 15], [25, 19], [23, 22], [20, 23], [17, 25], [9, 25], [8, 22], [11, 19], [8, 16]]); poly(c[1], [[11, 13], [19, 12], [22, 15], [24, 18], [22, 21], [19, 21], [17, 23], [14, 22], [11, 24], [10, 22], [12, 19], [10, 16]]); p.R('#c0e0ff', 13, 14, 5, 2); p.R('#c0e0ff', 13, 16, 2, 2); },
    2: () => { sea(p); poly(L, [[0, 0], [22, 0], [19, 5], [14, 8], [9, 9], [6, 12], [8, 16], [6, 20], [4, 15], [0, 14]]); for (const [x, y, a, b] of [[23.5, 9, 4.4, 6.4], [13, 11, 3.9, 3.7], [8, 21, 3.9, 3.7]]) { p.E(O, x, y, a, b); p.E(c[2], x, y, a - 1, b - 1); p.R('#d8fff0', x - 1, y - 2, 2, 1); } } }; big[bin](); return; }
  // all of them at once, for the story page
  poly(on(1), [[14, 6], [17, 6], [18, 9], [16, 11], [14, 9]]); poly(on(0), [[25, 1], [28, 2], [27, 5], [25, 4]]); poly(on(0), [[25, 5], [27, 6], [26, 10], [22, 12], [19, 13], [18, 12], [22, 10]]); poly(on(2), [[13, 15], [14, 15], [13, 18], [12, 17]]); p.E(on(2), 8.6 * s, 18.4 * s, 2.5, 2.5); p.E(on(2), 4.6 * s, 25 * s, 2.5, 2.5);
}
export function propTex(S) {
  canvasTex(S, 'hr_hot', SW + 14, SH + 14, p => { p.R('#fff0a0', 1, 1, SW + 12, SH + 12); p.R('#ffc020', 3, 3, SW + 8, SH + 8); });
  canvasTex(S, 'hr_aim', SW + 8, SH + 8, p => { p.R(O, 0, 0, SW + 8, SH + 8); p.R('#ffffff', 1, 1, SW + 6, SH + 6); });
  BINS.forEach((c, i) => canvasTex(S, 'hr_sign' + i, SW + 2, SH + 3, p => { const { R } = p; R(O, 0, 0, SW + 2, SH + 3); R(c, 1, 1, SW, SH); R(sh(c, 1.6), 1, 1, SW, 1); R(sh(c, -1), 1, SH, SW, 1); R('#fff8e4', 3, 3, SW - 4, SH - 4); R('#e8dcc0', 3, SH - 2, SW - 4, 1); R(O, 4, 3, 32, 28); for (let k = 8; k < SW; k += 10) { R('#fffbe0', k, 1, 2, 2); R('#fffbe0', k, SH - 1, 2, 1); } p.c.save(); p.c.beginPath(); p.c.rect(5, 4, 30, 26); p.c.clip(); p.c.translate(5, 4); mapPaint(p, i); p.c.restore(); }));
  ['left', 'up', 'right'].forEach((d, i) => canvasTex(S, 'hr_key' + i, 15, 13, p => { const { R, P } = p; R(O, 0, 0, 15, 13); R('#fff8e4', 1, 1, 13, 9); R('#b8a8c8', 1, 10, 13, 2); P('#4a3468', [[[4, 5.5], [9, 2], [9, 9]], [[7.5, 2], [11.5, 8], [3.5, 8]], [[11, 5.5], [6, 2], [6, 9]]][i]); }));
  canvasTex(S, 'hr_note', 434, 32, p => { const { R } = p; p.A('#120a18', 0.4, 2, 3, 432, 29); R(O, 0, 0, 432, 30); R('#fff8e4', 1, 1, 430, 28); R('#c8ac78', 1, 28, 430, 1); });
  canvasTex(S, 'hr_card', 34, 32, p => { const { R } = p; p.A('#120a18', 0.4, 2, 3, 32, 29); R(O, 0, 0, 32, 30); R('#ffd75e', 1, 1, 30, 28); R(O, 2, 2, 28, 26); });
  // balls: five sizes, white and golden, turning in four steps
  for (const [n, a, b, c] of [['ball', '#fffdf4', '#c8bcd8', '#e0484c'], ['gold', '#ffd84a', '#d08820', '#fff8d0']]) for (let s = 1; s <= 6; s++) for (let f = 0; f < 4; f++) canvasTex(S, `hr_${n}${s}_${f}`, s * 2 + 3, s * 2 + 3, p => {
    const m = s + 1.5; p.E(O, m, m, s + 1.4, s + 1.4); p.E(b, m, m, s + 0.4, s + 0.4); p.E(a, m - s * 0.12, m - s * 0.12, s * 0.9, s * 0.9); if (s > 2) for (const q of [-1, 1]) for (let k = -s + 1; k < s; k++) { const u = q * (s * 0.45 + k * k * 0.12), v = k * 0.8, w = f * 0.785; p.R(c, m + u * Math.cos(w) - v * Math.sin(w) - 0.5, m + u * Math.sin(w) + v * Math.cos(w) - 0.5, 1, 1); } });
  // the pitching machine: a barrel between two rubber wheels, and three lamps that count for you
  for (let n = 0; n < 5; n++) canvasTex(S, 'hr_mach' + n, 34, 40, p => {
    const { R, E, P } = p; E('#3a1c30', 17, 37, 15, 2.6, 0.4); for (const [a, b] of [[10, 3], [24, 31], [17, 17]]) line(p, O, a, 26, b, 37, 3); for (const [a, b] of [[10, 3], [24, 31]]) line(p, '#a8a0c8', a, 26, b, 37, 1);
    R(O, 5, 9, 24, 18); R('#e8703c', 6, 10, 22, 16); R('#ffa45c', 6, 10, 22, 3); R('#b04a34', 6, 23, 22, 3); for (const x of [5, 29]) { E(O, x, 17, 5, 8); E('#4a4468', x, 17, 4, 7); E('#7a74a0', x - 1, 15, 1.6, 4); } E(O, 17, 18, 6.4, 6.4); E('#5a3048', 17, 18, 5.2, 5.2); E('#200c20', 17, 18, 3.8, 3.8);
    R(O, 7, 0, 20, 8); R('#3a3058', 8, 1, 18, 6); for (let k = 0; k < 3; k++) { const on = n === 4 ? k === 1 : k < n; if (on) E(n === 4 ? '#ff5a4a' : '#ffe860', 11 + k * 6, 4, 3.4, 3.4, 0.5); E(on ? (n === 4 ? '#ff5a4a' : n === 3 ? '#8aff8a' : '#ffe860') : '#5c5480', 11 + k * 6, 4, 2.3, 2.3); } R(O, 16, 8, 2, 2);
  });
  for (const [k, s] of [['bat', 0.84], ['batS', 0.5]]) canvasTex(S, 'hr_' + k, 16, Math.round(50 * s), p => { const { R, E } = p, h = 50 * s, w = y => (y < h * 0.5 ? 3.6 : 3.6 - (y - h * 0.5) / (h * 0.32) * 2) * (s < 0.8 ? 0.62 : 0.92); for (let y = 0; y < h; y++) { const q = Math.max(1, w(y)) * (y < 2 ? 0.7 : 1); R(O, 8 - q - 1, y, q * 2 + 2, 1); } for (let y = 1; y < h - 1; y++) { const q = Math.max(0.8, w(y)) * (y < 2 ? 0.7 : 1); R('#d89a58', 8 - q, y, q * 2, 1); R('#ffd898', 8 - q, y, Math.max(1, q * 0.7), 1); R('#a86838', 8 + q - 1, y, 1, 1); } R('#7a3a48', 8 - 2 * s, h * 0.74, 4 * s, h * 0.22); for (const y of [0.78, 0.88]) { E(O, 8, h * y, 4.4 * s, 3.6 * s); E('#fff0dc', 8, h * y, 3.4 * s, 2.7 * s); } });
  canvasTex(S, 'hr_ring', 52, 52, p => { for (let k = 0; k < 200; k++) { const a = k / 200 * 6.283; p.R('#ffffff', 26 + Math.cos(a) * 24 - 1, 26 + Math.sin(a) * 24 - 1, 2, 2); } });
  canvasTex(S, 'hr_spot', 30, 30, p => { for (let k = 0; k < 100; k++) { if (Math.floor(k / 12.5) % 2) continue; const a = k / 100 * 6.283; p.R('#ffffff', 15 + Math.cos(a) * 12 - 1, 15 + Math.sin(a) * 12 - 1, 2, 2); } });
  canvasTex(S, 'hr_flash', 44, 44, p => { const pts = []; for (let k = 0; k < 16; k++) { const a = k / 16 * 6.283, d = k % 2 ? 7 : k % 4 ? 15 : 21; pts.push([22 + Math.cos(a) * d, 22 + Math.sin(a) * d]); } p.P('#ffd860', pts); p.P('#ffffff', pts.map(([x, y]) => [22 + (x - 22) * 0.62, 22 + (y - 22) * 0.62])); });
  canvasTex(S, 'hr_swoosh', 92, 44, p => { for (let k = 0; k <= 60; k++) { const a = -0.5 + k / 60 * 2.9, w = 2 + k / 60 * 9; for (let d = 0; d < w; d++) p.A('#ffffff', 0.2 + k / 60 * 0.6, 46 + Math.cos(a) * (43 - d), 12 + Math.sin(a) * (28 - d * 0.8), 2, 1); } });
  canvasTex(S, 'hr_dot', 7, 7, p => { p.E(O, 3.5, 3.5, 3.5, 3.5, 0.75); p.E('#fff4b8', 3.5, 3.5, 2.3, 2.3); });
  canvasTex(S, 'hr_train', 150, 14, p => { const { R } = p; for (let c = 0; c < 3; c++) { const x = c * 50; R(O, x, 0, 49, 13); R('#e8eef4', x + 1, 1, 47, 11); R('#58c0b0', x + 1, 8, 47, 3); R('#a8b4c8', x + 1, 11, 47, 1); R('#8a98b8', x + 1, 1, 47, 1); for (let a = 4; a < 44; a += 8) { R('#ffe8a0', x + a, 3, 6, 4); R('#fff8d8', x + a, 3, 6, 1); if ((a * 7 + c) % 3) R('#7a5a68', x + a + 2, 5, 2, 2); } } R('#fff8c0', 148, 7, 2, 2); });
  canvasTex(S, 'hr_glow', 60, 60, p => { for (let k = 6; k; k--) p.E('#ffffff', 30, 30, k * 5, k * 5, 0.13); });
}

// ---------- one small picture for every story ----------
const W = '#fff6e4', ICON = {
  'Liberal Democratic Party': p => { const { R, P } = p; R('#7ab0d8', 0, 0, 28, 26); R('#5a8a5c', 0, 21, 28, 5); R(O, 2, 13, 24, 9); R('#e8dcc4', 3, 14, 22, 8); R(O, 10, 5, 8, 17); R('#f4ecd8', 11, 8, 6, 14); P(O, [[9, 8], [14, 1], [19, 8]]); P('#c8b898', [[11, 8], [14, 3], [17, 8]]); for (const x of [5, 8, 19, 22]) R('#8a7a88', x, 15, 1, 5); R('#5a4a68', 13, 17, 2, 5); R('#e05a6a', 4, 9, 1, 4); R('#ffffff', 5, 9, 4, 3); R('#e05a6a', 6, 10, 2, 1); },
  'Lifetime jobs, company unions': p => { const { R, E, P } = p; R('#ffc88a', 0, 0, 28, 26); R('#8a5a6a', 14, 9, 14, 17); for (const x of [16, 22]) { R('#6a4458', x, 2, 3, 8); R('#fff', x - 1, 0, 5, 2); } for (const x of [16, 21, 25]) R('#ffe08a', x, 13, 2, 3); R(O, 3, 16, 14, 10); R('#3a78b8', 4, 17, 12, 9); E(O, 10, 11, 5.6, 6); E('#e8b48c', 10, 12, 4.4, 4.6); P(O, [[3, 10], [5, 4], [15, 4], [17, 10]]); P('#ffd040', [[4, 9], [6, 5], [14, 5], [16, 9]]); R('#241828', 8, 12, 1, 1); R('#241828', 12, 12, 1, 1); R('#fff', 9, 6, 3, 2); },
  'A new law: no army for war': p => { const { R, E } = p; R('#f4e8cc', 0, 0, 28, 26); E(O, 14, 18, 9.6, 3.8); E('#5a6a50', 14, 18, 8.6, 2.8); for (const x of [8, 12, 16, 20]) E('#2a3428', x, 18.5, 1.3, 1.3); R(O, 8, 9, 10, 7); R('#7a9060', 9, 10, 8, 5); R('#a8c088', 9, 10, 8, 1); R(O, 16, 11, 8, 3); R('#7a9060', 16, 12, 7, 1); ring(p, '#e0384a', 14, 13, 11.4, 11.4, 3); line(p, '#e0384a', 7, 5, 21, 21, 2); },
  'One of the top three economies on earth': p => { const { R, E, P } = p; R('#2a3a78', 0, 0, 28, 26); [[3, 6], [9, 10], [15, 14], [21, 19]].forEach(([x, h], k) => { R(O, x - 1, 24 - h, 6, h + 1); R(['#58b8e0', '#5ad0a0', '#ffd050', '#ff7a8a'][k], x, 25 - h, 4, h); }); line(p, '#fff', 2, 14, 17, 4, 2); P('#fff', [[14, 2], [21, 1], [19, 8]]); R('#7a88b8', 0, 25, 28, 1); void E; },
  'An emperor who is only a symbol': p => { const { R, E } = p; R('#7a2c48', 0, 0, 28, 26); R('#e8b84a', 2, 2, 24, 13); R('#ffe090', 2, 2, 24, 1); for (let k = 0; k < 8; k++) { const a = k * 0.785; E('#fff6d8', 14 + Math.cos(a) * 4, 8 + Math.sin(a) * 4, 2, 2); } E('#ff9a5a', 14, 8, 2, 2); R(O, 7, 15, 14, 9); R('#5a3090', 8, 16, 12, 5); R('#8a5ac8', 8, 16, 12, 1); R('#e8b84a', 8, 21, 2, 3); R('#e8b84a', 18, 21, 2, 3); R('#c08030', 0, 24, 28, 2); },
  'Hyundai and Daewoo': p => { const { R, E, P } = p; R('#ffd0a0', 0, 0, 28, 14); R('#3a88b0', 0, 13, 28, 5); P(O, [[2, 8], [27, 8], [24, 15], [5, 15]]); P('#c84858', [[4, 9], [25, 9], [23, 14], [6, 14]]); R('#fff', 6, 4, 6, 5); R('#5a78a8', 7, 5, 4, 1); R('#8a7a98', 14, 6, 10, 3); R('#6a6478', 0, 18, 28, 8); P(O, [[4, 24], [4, 20], [8, 19], [10, 16], [19, 16], [21, 19], [25, 20], [25, 24]]); P('#4a98e8', [[5, 23], [5, 21], [9, 20], [11, 17], [18, 17], [20, 20], [24, 21], [24, 23]]); R('#d8f0ff', 11, 18, 3, 2); R('#d8f0ff', 15, 18, 3, 2); for (const x of [9, 20]) { E(O, x, 24, 2.4, 2.4); E('#c8c8d8', x, 24, 1, 1); } },
  'Chung Ju-yung, who built a giant firm': p => { const { R, E, P } = p; R('#8ac8e8', 0, 0, 28, 14); P('#6a9a78', [[0, 14], [7, 6], [13, 12], [20, 5], [28, 13], [28, 26], [0, 26]]); P('#e0c090', [[17, 12], [20, 12], [24, 26], [4, 26]]); E('#1e1624', 13, 9, 3.6, 3.6); E('#e8b48c', 13, 10, 2.8, 2.8); R('#1e1624', 10, 6, 6, 2); R(O, 9, 13, 8, 8); R(W, 10, 13, 6, 7); R('#7a5a48', 10, 20, 2, 5); R('#7a5a48', 14, 20, 2, 4); R(O, 16, 11, 6, 6); R('#c85a5a', 17, 12, 4, 4); },
  "New steel mills that beat Japan's": p => { const { R, E, P } = p; R('#2a1c38', 0, 0, 28, 26); E('#ff8a3a', 15, 18, 11, 8, 0.35); P(O, [[3, 3], [17, 3], [15, 14], [6, 14]]); P('#6a6484', [[4, 4], [16, 4], [14, 13], [7, 13]]); R('#ffe890', 5, 4, 11, 2); P('#ffb840', [[14, 5], [18, 4], [20, 10], [20, 21], [17, 21], [17, 10]]); R('#fff4c0', 18, 8, 1, 13); R(O, 10, 20, 17, 5); R('#ff7a30', 11, 21, 15, 2); R('#ffe070', 13, 21, 10, 1); for (const [x, y] of [[23, 13], [25, 17], [12, 17], [22, 9]]) R('#fff0a0', x, y, 1, 1); },
  '40 million people in a land the size of Indiana': p => { const { R, E } = p; R('#5aa0c8', 0, 0, 28, 26); const c = ['#e85a5a', '#ffc850', '#5ab880', '#f4ead8', '#9a7ad8']; let n = 0; for (let j = 0; j < 4; j++) for (let k = 0; k < 5; k++) { const x = 1 + k * 6 + (j % 2) * 3 - 1, y = 7 + j * 5; R(O, x - 1, y, 7, 8); R(c[n++ % 5], x, y + 1, 5, 7); E(O, x + 2.5, y - 1.5, 3, 3); E(['#f2c8a0', '#e8b48c'][n % 2], x + 2.5, y - 1, 2, 2); R('#1e1624', x + 1, y - 4, 3, 2); } },
  'General Park Chung-hee': p => { const { R, E, P } = p; R('#c8d4b0', 0, 0, 28, 26); P(O, [[2, 9], [8, 3], [20, 3], [26, 9], [21, 14], [7, 14]]); P('#5a6e48', [[4, 9], [9, 4], [19, 4], [24, 9], [20, 13], [8, 13]]); R(O, 6, 12, 16, 5); R('#8a3a40', 7, 13, 14, 3); E(O, 14, 20, 10, 3.4); E('#2a2430', 14, 19.4, 9, 2.6); R('#7a7088', 9, 19, 9, 1); E('#ffd860', 14, 9, 2.8, 2.8); R('#fff4c0', 13, 7, 1, 2); },
  'Lee Kuan Yew, a strict prime minister': p => { const { R, E, P } = p; R('#9ad8e8', 0, 0, 28, 26); for (const [x, h] of [[1, 12], [6, 17], [20, 15], [24, 10]]) { R('#5a88a8', x, 20 - h, 4, h + 6); R('#d8f0f8', x + 1, 22 - h, 1, h - 3); } R(O, 7, 13, 14, 13); P('#a86844', [[8, 14], [20, 14], [19, 26], [9, 26]]); R('#d89a68', 8, 14, 12, 2); R(O, 11, 7, 1, 7); R(O, 16, 7, 1, 7); E(O, 11.5, 6, 2.2, 2.6); E(O, 16.5, 6, 2.2, 2.6); E('#a8a8b8', 11.5, 6, 1, 1.4); E('#a8a8b8', 16.5, 6, 1, 1.4); E('#ffd860', 14, 20, 2.6, 2.6); },
  "Chiang Ching-kuo, a ruler's son": p => { const { R, E, P } = p; R('#3a88b8', 0, 0, 28, 26); P(O, [[17, 1], [23, 2], [21, 15], [16, 24], [11, 17], [12, 8]]); P('#5ab878', [[17, 2], [22, 3], [20, 15], [16, 22], [12, 17], [13, 8]]); P('#8ad890', [[17, 3], [19, 3], [15, 14], [13, 15], [14, 8]]); for (const [x, y, s, c] of [[5, 10, 1, '#5a5a70'], [21, 13, 0.85, '#2c3c80']]) { R(O, x - 5 * s, y + 3, 10 * s, 13); R(c, x - 4 * s, y + 4, 8 * s, 12); E(O, x, y, 4 * s, 4.4 * s); E('#e8b48c', x, y + 0.6, 3 * s, 3.2 * s); R(s < 1 ? '#1e1624' : '#c8c4d0', x - 3 * s, y - 3.6 * s, 6 * s, 2); R('#ffd860', x - 1, y + 7, 1, 1); } },
  'Banks that link communist China to the world': p => { const { R, E } = p; R('#2c3870', 0, 0, 28, 26); for (const [x, h, c] of [[2, 13, '#5a78b8'], [8, 20, '#78a8d8'], [15, 16, '#5a68a8'], [21, 11, '#7a88c8']]) { R(O, x - 1, 21 - h, 7, h); R(c, x, 22 - h, 5, h); for (let y = 24 - h; y < 20; y += 3) { R('#ffe8a0', x + 1, y, 1, 1); R('#ffe8a0', x + 3, y, 1, 1); } } R('#1c2858', 0, 21, 28, 5); for (const [x, y] of [[6, 21], [14, 22], [22, 21], [10, 19], [18, 19]]) { E(O, x, y, 4, 3); E('#ffd040', x, y, 3, 2); R('#fff0a0', x - 1, y - 1, 2, 1); } },
  'A British colony until 1997': p => { const { R, P } = p; R('#ff9a78', 0, 0, 28, 14); R('#3a78a8', 0, 14, 28, 12); P(O, [[1, 17], [16, 17], [14, 22], [3, 22]]); P('#8a4a3c', [[2, 18], [15, 18], [13, 21], [4, 21]]); for (const [x, h] of [[4, 11], [9, 15]]) { P(O, [[x - 1, 18], [x, 17 - h], [x + 6, 20 - h], [x + 5, 18]]); P('#d84a48', [[x, 17], [x + 1, 19 - h], [x + 5, 21 - h], [x + 4, 17]]); for (let y = 21 - h; y < 17; y += 3) R('#8a2c38', x, y, 5, 1); } R(O, 15, 3, 12, 13); R(W, 16, 6, 10, 9); R('#e0484c', 16, 4, 10, 2); for (const [x, y] of [[18, 8], [21, 8], [24, 8], [18, 11], [21, 11]]) R('#8a7a90', x, y, 1, 2); R('#e0484c', 23, 11, 3, 3); },
  'One port city, a new country in 1965': p => { const { R, P } = p; R('#ffd898', 0, 0, 28, 18); R('#3a90b0', 0, 18, 28, 8); R(O, 4, 3, 2, 16); R(O, 12, 3, 2, 16); line(p, O, 5, 12, 13, 6); R(O, 1, 2, 26, 3); R('#e8703c', 2, 3, 24, 1); R(O, 21, 5, 1, 5); R(O, 18, 9, 7, 4); R('#4ab0a0', 19, 10, 5, 2); P(O, [[7, 17], [28, 17], [28, 24], [10, 24]]); P('#3a4a88', [[9, 18], [28, 18], [28, 23], [11, 23]]); for (const [x, c] of [[13, '#e85a5a'], [18, '#ffc850'], [23, '#5ab880']]) { R(O, x - 1, 13, 6, 5); R(c, x, 14, 4, 3); } },
};
export function iconTex(S, name) { return canvasTex(S, 'hr_i_' + name, 28, 26, p => { p.R('#7a68a8', 0, 0, 28, 26); p.c.beginPath(); p.c.rect(0, 0, 28, 26); p.c.clip(); (ICON[name] || (() => {}))(p); }); }

export function pageTex(S, i) {
  return canvasTex(S, 'hr_page' + i, 116, 100, p => {
    const { R } = p; R(O, 0, 0, 116, 100); p.c.save(); p.c.beginPath(); p.c.rect(2, 2, 112, 96); p.c.clip(); p.c.translate(2, 2);
    if (i === 0) mapPaint(p, -1, 3.75);
    else if (i === 1) { R('#ffb47a', 0, 0, 112, 96); p.c.imageSmoothingEnabled = false; for (const [n, x, y] of [['Lifetime jobs, company unions', 0, 0], ['Hyundai and Daewoo', 56, 44]]) p.c.drawImage(S.textures.get(iconTex(S, n)).getSourceImage(), x, y, 56, 52); for (const [n, x, y] of [['One of the top three economies on earth', 56, 0], ["New steel mills that beat Japan's", 0, 44]]) p.c.drawImage(S.textures.get(iconTex(S, n)).getSourceImage(), x, y, 56, 52); }
    else { p.c.imageSmoothingEnabled = false; [['One port city, a new country in 1965', 0, 0], ['A British colony until 1997', 56, 0], ["Chiang Ching-kuo, a ruler's son", 0, 44], ['Banks that link communist China to the world', 56, 44]].forEach(([n, x, y]) => p.c.drawImage(S.textures.get(iconTex(S, n)).getSourceImage(), x, y, 56, 52)); }
    p.c.restore();
  });
}

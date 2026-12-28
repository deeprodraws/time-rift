// Siberian Express (chapter 21): everything painted for the ride from Moscow to the Pacific.
// The land is four rows that slide at different speeds: far (FAR), middle (MID), near (NEAR)
// and the railway itself. Each row is a line of pictures 512 wide, painted once in daylight.
// The time of day is a tint laid over them (express.js), and the windows have pictures of
// their own (key + '_l') that shine when it gets dark. Light comes from the upper left.
import { canvasTex, sh, mixc, rgb, rng, LINE } from '../../fight/paint.js';
import { makePerson } from '../../core/people.js';

export const LANE = [175, 205, 235], TOP = 153, CW = 512;           // the three tracks, where the ground starts, one picture's width
export const FAR = { f: 0.14, y: 142, h: 98 }, MID = { f: 0.3, y: 158, h: 90 }, NEAR = { f: 0.6, y: 162, h: 104 };
export const LOCO = 78, TEND = 31, CAR = 36, TURN = 118;             // lengths of the engine, the tender, a wagon, a switch
const TAU = Math.PI * 2;

const hash = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const noise = (x, y, s) => { x /= s; y /= s; const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v; };
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const pack = hex => { const [r, g, b] = rgb(hex); return ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0; };
const seg = (p, col, x0, y0, x1, y1, w = 1, h = w) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) p.R(col, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, w, h); };
const plot = (p, w, h, f) => { const im = p.c.createImageData(w, h), d = new Uint32Array(im.data.buffer); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) d[y * w + x] = f(x, y); p.c.putImageData(im, 0, 0); };
// a dark line around whatever has been painted
function ink(p, w, h, col = LINE) {
  const d = new Uint32Array(p.c.getImageData(0, 0, w, h).data.buffer), on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && (d[y * w + x] >>> 24) > 180;
  p.c.fillStyle = col; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!on(x, y) && (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1))) p.c.fillRect(x, y, 1, 1);
}
const inked = (S, key, w, h, paint, col) => canvasTex(S, key, w, h, p => { paint(p); ink(p, w, h, col); });
// a picture, and a second one with only its lights
function lamps(S, key, w, h, paint) {
  const lit = []; canvasTex(S, key, w, h, p => paint(p, (x, y, a, b, col = '#ffc24a') => lit.push([x, y, a, b, col])));
  if (lit.length) canvasTex(S, key + '_l', w, h, p => { for (const [x, y, a, b, col] of lit) { p.E('#ff8a2a', x + a / 2, y + b / 2, a * 1.5 + 3, b + 3, 0.13); p.E('#ff9a3a', x + a / 2, y + b / 2, a * 0.9 + 2, b * 0.8 + 1, 0.2); } for (const [x, y, a, b, col] of lit) { p.R(col, x, y, a, b); if (a > 3) p.R('#fff0b0', x + a * 0.3, y + b * 0.4, a * 0.4, b * 0.4); } });
}

// ---------- the sky: day, afternoon, sunset, night, dawn ----------
const SKIES = [['#3f86cc', '#6cb0e0', '#a8d6ee', '#e4f2f0', '#fdf0d8'], ['#4a7cc0', '#88aed8', '#d4cfc8', '#fbd89c', '#ffc27a'], ['#3a3474', '#74468a', '#c0607e', '#f28a62', '#ffc476'], ['#0a1030', '#121c4c', '#1c2f6c', '#2c4a86', '#46709c'], ['#3c4a8c', '#8068a0', '#d08098', '#fbab7c', '#ffe4a4']];
export function skyTex(S, i = 0) {
  return canvasTex(S, 'ex_sky' + i, 480, 160, p => {
    const { R, E, A } = p, sky = SKIES[i], r = rng(4 + i);
    for (let y = 0; y < 160; y++) { const q = y / 160 * 3.99, k = Math.floor(q); R(mixc(sky[k], sky[k + 1], Math.round((q - k) * 6) / 6), 0, y, 480, 1); }
    if (i === 3) { for (let k = 0; k < 210; k++) { const x = r() * 480, y = 40 + r() * 100, b = r(); R(b > 0.9 ? '#ffffff' : b > 0.55 ? '#b8c8f4' : '#6078b8', x, y); if (b > 0.96) { A('#c8d8ff', 0.6, x - 1, y, 3, 1); A('#c8d8ff', 0.6, x, y - 1, 1, 3); } } for (let k = 6; k > 0; k--) E('#a8c4f4', 92, 72, 8 + k * 6, 8 + k * 6, 0.05); E('#f4f0dc', 92, 72, 9, 9); E('#fffdf0', 90, 70, 7, 7); E('#d4d2c8', 95, 75, 2, 1.6); E('#d4d2c8', 88, 74, 1.5, 1.2); return; }
    const [sx, sy] = [[96, 66], [120, 84], [150, 116], 0, [330, 128]][i]; for (let k = 8; k > 0; k--) E(i > 1 ? '#ffb468' : '#fff6d0', sx, sy, 10 + k * 14, 8 + k * 8, 0.055); E('#fff2c8', sx, sy, 11, 11, 0.7); E('#fffdf0', sx, sy, 9, 9);
    for (let k = 0; k < 22; k++) { const x = r() * 480, y = 52 + r() * 74, w = 20 + r() * 56, c = i === 0 ? '#ffffff' : i === 1 ? '#fff0d0' : i === 2 ? '#ffa488' : '#ffc0a4'; E(mixc(sky[2], c, 0.3), x + 4, y + 1.4, w, 2.4, 0.6); E(c, x, y, w * 0.75, 1.5, 0.8); }
  });
}
function aurora(S) {
  // its light on the frozen lake, fading out at both ends
  canvasTex(S, 'ex_glass', 400, 40, p => { const r = rng(90); for (let k = 0; k < 420; k++) { const x = r() * 400, y = r() * 38, w = 5 + r() * 26, e = Math.min(1, x / 90, (400 - x - w) / 90); if (e > 0) p.A(r() < 0.75 ? '#48f0c0' : '#a090ff', 0.17 * e * (1 - y / 60), x, y, w, 1 + (k % 2)); } });
  [['#3affa0', '#8affd8', 0], ['#58e8c0', '#b080ff', 5]].forEach(([a, b, o], i) => canvasTex(S, 'ex_aur' + i, 560, 104, p => {
    for (let x = 0; x < 560; x++) for (let k = 0; k < 2; k++) {
      const t = x / 560 * TAU, y = 78 - k * 22 + 13 * Math.sin(t * 1.5 + o + k * 2) + 6 * Math.sin(t * 4 + o), ray = 0.35 + 0.65 * noise(x, o * 9 + k * 50, 4), hgt = (30 + 34 * noise(x, 60 + o + k * 9, 24)) * (0.6 + ray * 0.4), al = 0.42 * ray * Math.min(1, x / 60, (560 - x) / 60) * (k ? 0.6 : 1);
      for (let q = 0; q < 9; q++) p.A(mixc(a, b, q / 8), al * (1 - q / 9) * (q ? 1 : 1.25), x, y - (q + 1) * hgt / 9, 1, Math.ceil(hgt / 9));
    }
  }));
}

// ---------- trees and houses ----------
function rock(p, x, y, k, [l, c, d, top]) {
  const m = q => q.map(([a, b]) => [x + a * k, y - b * k]), out = m([[-22, 0], [-17, 13], [-8, 24], [1, 19], [9, 22], [16, 10], [22, 0]]);
  for (const [a, b] of [[-1, 0], [1, 0], [0, -1]]) p.P(LINE, out.map(([u, v]) => [u + a, v + b])); p.P(c, out); p.P(l, m([[-22, 0], [-17, 13], [-8, 24], [-6, 12], [-10, 0]])); p.P(d, m([[4, 0], [6, 13], [9, 22], [16, 10], [22, 0]])); p.P(top, m([[-15, 16], [-8, 24], [1, 19], [9, 22], [12, 16], [5, 17], [-3, 14], [-9, 18]]));
}
const SNOW = '#f4f8ff', SHADE = '#b4c6ea', DEEP = '#8ea6d8';
function spruce(p, x, y, h, dark = 0, snow = 1) {
  const { R } = p, G = ['#1c4a48', '#2c6654', '#17383f'].map(c => mixc(c, '#a8c0e0', dark)), w = h * 0.36, n = Math.max(3, Math.round(h / 10)), W = mixc(SNOW, '#a8c0e0', dark), V = mixc(SHADE, '#a8c0e0', dark);
  R(mixc('#4a3438', '#a8c0e0', dark), x - 1, y - h * 0.12, Math.max(2, h / 22), h * 0.12);
  for (let k = 0; k < n; k++) { const t = (k + 1) / n, b = y - h * 0.09 - (1 - t) * h * 0.86, hh = h / n * 1.5, ww = w * (0.18 + t * 0.82);
    for (let j = 0; j < hh; j++) { const q = ww * (j / hh), yy = b - hh + j, wob = (hash(k * 9 + j, Math.floor(x)) - 0.5) * 2; R(G[0], x - q, yy, q * 2 + wob, 1); R(G[1], x - q, yy, q * 0.7, 1); R(G[2], x + q * 0.45, yy, q * 0.55, 1); if (snow && j > hh * 0.25 && j < hh * 0.9) { const s = q * (0.55 - j / hh * 0.2); R(W, x - q, yy, s, 1); if (hash(j, k + Math.floor(x)) > 0.4) R(V, x + q * 0.1, yy, q * 0.4, 1); } } }
  R(W, x, y - h - 1, 1, 4);
}
function birch(p, x, y, h, r, w = 4) {
  const { R, A } = p; let bx = x; const lean = (r() - 0.5) * 0.09;
  // thin hanging twigs, white with frost
  for (let k = 0; k < h / 5; k++) { const t = 0.35 + r() * 0.62, sx = x + lean * h * t, sy = y - h * t, d = r() < 0.5 ? -1 : 1, l = (6 + r() * h * 0.2) * (1.25 - t * 0.6), ex = sx + d * l, ey = sy - l * (0.5 + r() * 0.5); seg(p, '#7a6480', sx, sy, ex, ey); for (let q = 0; q < 6; q++) { const fx = sx + (ex - sx) * (0.4 + q * 0.12), fy = sy + (ey - sy) * (0.4 + q * 0.12), dl = 3 + r() * 9; A('#c4cdea', 0.75, fx, fy, 1, dl); A('#ffffff', 0.9, fx - 1, fy - 1, 2, 2); } }
  for (let j = 0; j < h; j++) { bx = x + lean * j; const ww = Math.max(1, w * (1 - j / h * 0.7)); R('#fbfaf4', bx, y - j, ww, 1); if (ww > 2) R('#a9aecb', bx + ww - 1, y - j, 1, 1); if (hash(j, Math.floor(x)) > 0.86) R('#3a2c3c', bx + (hash(j, 3) > 0.5 ? 0 : 1), y - j, ww * 0.6, 1); }
  A('#ffffff', 1, x - 3, y - 1, w + 6, 2);
}
// a log house with carved, painted window frames and deep snow on its roof
function izba(p, lit, x, y, w, h, wall, trim, r) {
  const { R, P, A, E } = p, roof = h * 0.62, L = sh(wall, 1), D = sh(wall, -0.9);
  R(LINE, x - 1, y - h - 1, w + 2, h + 1); R(wall, x, y - h, w, h); for (let j = 0; j < h; j += 4) { R(L, x, y - h + j, w, 1); R(D, x, y - h + j + 3, w, 1); } R(D, x + w * 0.8, y - h, w * 0.2, h); for (let j = 1; j < h; j += 4) { R('#e8bc84', x - 2, y - h + j, 3, 2); R('#a8744c', x + w - 1, y - h + j, 3, 2); }
  P(LINE, [[x - 6, y - h + 1], [x + w / 2, y - h - roof - 2], [x + w + 6, y - h + 1]]); P(sh(wall, -0.3), [[x - 2, y - h], [x + w / 2, y - h - roof + 5], [x + w + 2, y - h]]);
  const T = Math.max(2, h * 0.14); for (let j = 0; j <= roof + 1; j++) { const t = j / roof, a = x + w / 2 - (w / 2 + 6) * t, b = x + w / 2 + (w / 2 + 6) * t, yy = y - h - roof - 1 + j; R(SNOW, a, yy, T * 1.6 + 2, 1); R(SHADE, b - T * 1.6 - 1, yy, T * 1.6 + 2, 1); if (j > 2 && j % 3 === 0) { R(trim, a + T * 1.6 + 2, yy, 2, 2); R(trim, b - T * 1.6 - 3, yy, 2, 2); } } E(SNOW, x + w / 2, y - h - roof - 1, 5, 3);
  const cx = x + w * 0.72; R(LINE, cx - 1, y - h - roof * 0.98, 7, roof * 0.5); R('#a85a48', cx, y - h - roof * 0.98 + 1, 5, roof * 0.46); R(SNOW, cx - 1, y - h - roof * 0.98 - 2, 7, 3);
  const n = w > 44 ? 3 : 2, ws = h * 0.34, wh = h * 0.44; for (let i = 0; i < n; i++) { const wx = x + w * (i + 0.5) / n - ws / 2, wy = y - h * 0.74; R(trim, wx - 3, wy - 3, ws + 6, wh + 6); P(trim, [[wx - 4, wy - 2], [wx + ws / 2, wy - 8], [wx + ws + 4, wy - 2]]); R(sh(trim, 1.2), wx - 3, wy - 3, ws + 6, 1); R('#ffd890', wx, wy, ws, wh); R('#e89a4a', wx, wy + wh * 0.6, ws, wh * 0.4); R('#6a4048', wx + ws / 2 - 0.5, wy, 1, wh); R('#6a4048', wx, wy + wh * 0.4, ws, 1); R(SNOW, wx - 4, wy + wh + 2, ws + 8, 2); lit(wx, wy, ws, wh); }
  if (h > 20) { const gx = x + w / 2; R('#ffd890', gx - 3, y - h - roof * 0.42, 6, 7); R(trim, gx - 4, y - h - roof * 0.42 - 1, 8, 1); lit(gx - 3, y - h - roof * 0.42, 6, 7); }
  for (let i = -4; i < w + 5; i += 3) E(SNOW, x + i, y, 4, 2 + r() * 2);
}
function dome(p, x, y, r, col, gold = '#ffd75e') {
  const { R, E, P } = p, L = sh(col, 1.1), D = sh(col, -1); R(LINE, x - r * 0.62 - 1, y - 2, r * 1.24 + 2, 3); E(LINE, x, y - r * 0.85, r + 1, r * 0.95 + 1); E(D, x, y - r * 0.85, r, r * 0.95); E(col, x - r * 0.12, y - r * 0.85, r * 0.86, r * 0.93); E(L, x - r * 0.35, y - r * 1.05, r * 0.38, r * 0.5); P(LINE, [[x - r * 0.62, y - r * 1.4], [x, y - r * 2.5], [x + r * 0.62, y - r * 1.4]]); P(col, [[x - r * 0.5, y - r * 1.4], [x, y - r * 2.3], [x + r * 0.5, y - r * 1.4]]);
  R(gold, x, y - r * 2.5 - 7, 1, 8); R(gold, x - 2, y - r * 2.5 - 5, 5, 1); if (r > 6) for (let k = -2; k < 3; k++) seg(p, L, x + k * r * 0.34, y - 1, x + k * r * 0.12, y - r * 1.6);
}
function church(p, lit, x, y, k, wall = '#f0e8dc', cols = ['#2f6ac0', '#3a9a6a', '#d8483c', '#e8b030', '#3a9a6a']) {
  const { R, P } = p, D = mixc(wall, '#8a84b0', 0.4), box = (a, b, w, h) => { R(LINE, x + a * k - 1, y - b * k - h * k - 1, w * k + 2, h * k + 1); R(wall, x + a * k, y - (b + h) * k, w * k, h * k); R(D, x + (a + w * 0.68) * k, y - (b + h) * k, w * 0.32 * k, h * k); R('#ffffff', x + a * k, y - (b + h) * k, w * k, 1); };
  box(-24, 0, 48, 24); for (const [a, h, c, r] of [[-19, 40, 1, 5], [19, 40, 4, 5], [-10, 48, 2, 6], [10, 48, 3, 6]]) { box(a - 4, 20, 8, h - 20); dome(p, x + a * k, y - h * k, r * k, cols[c]); R('#5a4a70', x + (a - 0.8) * k, y - (h - 4) * k, 2 * k, 7 * k); } box(-6, 22, 12, 38); dome(p, x, y - 60 * k, 8.5 * k, cols[0]);
  for (let i = -2; i < 3; i++) { R('#ffd890', x + (i * 9 - 2) * k, y - 16 * k, 4 * k, 9 * k); lit(x + (i * 9 - 2) * k, y - 16 * k, 4 * k, 9 * k); } P(SNOW, [[x - 27 * k, y - 24 * k], [x, y - 31 * k], [x + 27 * k, y - 24 * k]]); lit(x - 1.5 * k, y - 48 * k, 3 * k, 10 * k);
}

// ---------- the far row: Moscow, the Urals, low hills, the mountains of Baikal, the Pacific ----------
function peaks(H, tops, o = {}) {
  const line = new Float32Array(CW), who = new Int8Array(CW), base = o.base || 14; line.fill(base);
  tops.forEach(([x, h, w], i) => { for (let q = 0; q < CW; q++) { const d = Math.abs(q - x) / w, v = h * (1 - Math.pow(d, 0.86)) + (noise(q + i * 90, 3, 7) - 0.5) * 7 * Math.min(1, h / 30); if (v > line[q]) { line[q] = v; who[q] = i; } } });
  const C = (o.col || ['#ffffff', '#dfe8fa', '#a9bce6', '#7f94ca', '#6478b0']).map(pack);
  return p => plot(p, CW, H, (x, y) => {
    const up = H - y, l = line[x]; if (up > l) return 0; const [px, h] = tops[who[x]] || [0, 20], dep = l - up, ridge = px + (noise(up * 2, who[x] * 40, 9) - 0.5) * 26 + (h - up) * 0.25, sun = x < ridge, n = noise(x + up * (sun ? 0.9 : -0.9), up * 0.7, 6), rock = noise(x * 1.3, up * 0.6 + 80, 5);
    let k = sun ? (n > 0.68 ? 2 : n > 0.4 ? 1 : 0) : (n > 0.6 ? 3 : 2); if (rock > 0.74 && dep > 3 && up < h * 0.8) k = sun ? 3 : 4; if (dep < 1.2 && sun) k = 0;
    const fade = clamp((22 - up) / 22, 0, 0.75); if (hash(x >> 1, y >> 1) < fade * 0.9) k = Math.max(1, Math.min(2, k)); return C[k];
  });
}
const FARS = {
  moscow: (p, lit) => {
    const { R } = p, r = rng(6), H = FAR.h; for (let q = 0; q < 2; q++) for (let x = -4; x < CW; x += 10 + r() * 16) { const w = 11 + r() * 16, h = (q ? 10 : 18) + r() * 14, c = q ? '#c89c98' : '#b0a4c8'; R(sh(c, -0.7), x, H - h, w, h); R(c, x, H - h, w * 0.7, h); R(SNOW, x - 1, H - h - 2, w + 2, 3); for (let j = 5; j < h - 3; j += 6) for (let i = 3; i < w - 3; i += 5) if (r() < 0.5) { R('#7a6a98', x + i, H - h + j, 2, 3); if (r() < 0.6) lit(x + i, H - h + j, 2, 3); } }
    church(p, lit, 150, H - 6, 0.98, '#d86a54', ['#e8b030', '#3a9a6a', '#3a78c8', '#d8483c', '#f0c040']); church(p, lit, 268, H - 6, 0.78, '#f2ece4', ['#e8b030', '#e8b030', '#e8b030', '#e8b030', '#e8b030']); church(p, lit, 404, H - 5, 0.62);
    for (const [x, h] of [[60, 62], [216, 72], [336, 56]]) { R(LINE, x - 7, H - h, 14, h); R('#c8584c', x - 6, H - h, 12, h); R('#8c3844', x + 2, H - h, 4, h); R('#f0e0d0', x - 6, H - h + 9, 12, 1); R('#fff4d8', x - 3, H - h + 13, 6, 6); lit(x - 3, H - h + 13, 6, 6); p.P(LINE, [[x - 8, H - h + 1], [x, H - h - 19], [x + 8, H - h + 1]]); p.P('#3a8a68', [[x - 6, H - h], [x, H - h - 16], [x + 6, H - h]]); p.P(SNOW, [[x - 6, H - h], [x, H - h - 16], [x - 1, H - h]]); R('#ffd75e', x, H - h - 23, 1, 6); }
    R('#8c3844', 40, H - 19, 210, 19); R('#c8584c', 40, H - 19, 210, 15); for (let x = 40; x < 250; x += 6) { R('#c8584c', x, H - 23, 4, 5); R(SNOW, x, H - 24, 4, 1); }
    for (let x = 460; x < CW; x++) p.c.clearRect(x, 0, 1, H - 14 - (CW - x) * 0.6 | 0);
  },
  urals: p => peaks(FAR.h, [[40, 34, 90], [120, 62, 100], [196, 90, 118], [262, 66, 90], [330, 82, 112], [408, 56, 100], [470, 34, 70]])(p),
  hills: p => peaks(FAR.h, [[30, 26, 100], [140, 36, 130], [250, 30, 110], [350, 42, 120], [460, 30, 100]], { col: ['#e8eefc', '#c4d2ee', '#93a8d4', '#6f86bc', '#50689c'] })(p),
  baikal: p => peaks(FAR.h, [[36, 50, 84], [100, 74, 92], [164, 58, 78], [232, 92, 100], [300, 70, 80], [356, 84, 90], [430, 52, 92]], { col: ['#ffffff', '#d8e6fa', '#9cb6e6', '#7290cc', '#587cb8'] })(p),
  ocean: p => { const { R, A } = p, H = FAR.h, r = rng(9); peaks(H, [[20, 40, 70], [66, 26, 60]], { base: 0 })(p); for (let y = 0; y < 17; y++) { p.c.globalCompositeOperation = 'destination-over'; R(mixc('#8cb8d8', '#4f86b8', y / 16), 0, H - 17 + y, CW, 1); p.c.globalCompositeOperation = 'source-over'; } for (let k = 0; k < 150; k++) { const y = Math.floor(r() * 16); A('#fff4e0', 0.6, 90 + r() * 420, H - 16 + y, 2 + y * 0.5 + r() * 5, 1); } },
};

// ---------- the middle row ----------
const land = (p, H, y0, seed, amp = 7, col = [SNOW, '#dce6fa', SHADE]) => { const l = []; for (let x = 0; x < CW; x++) { const y = 54 + (y0 - 54 + (noise(x, seed, 64) - 0.5) * amp * 2) * Math.sin(Math.min(1, x / 90, (CW - x) / 90) * 1.57); l.push(y); p.R(col[1], x, y, 1, H - y); p.R(col[0], x, y, 1, 3); for (let j = 4; j < H - y; j += 2) if (noise(x, y + j * 3 + seed, 14) > 0.58) p.R(col[2], x, y + j, 1, 2); } return x => l[clamp(Math.round(x), 0, CW - 1)]; };
const wood = (p, at, r, n, lo, hi, dark) => { const T = Array.from({ length: n }, () => [r() * CW, r()]).sort((a, b) => a[1] - b[1]); for (const [x, q] of T) { const h = lo + r() * (hi - lo), z = clamp(x, h * 0.4, CW - h * 0.4); spruce(p, z, at(z) + q * 9, h, dark * (1 - q * 0.6)); } };
const MIDS = {
  city: (p, lit) => { const H = MID.h, r = rng(12), at = land(p, H, 58, 3, 2); const cols = ['#e8a878', '#c87868', '#e8d0a0', '#a8b8d0', '#d89088']; for (let x = 4; x < 470; x += 26 + r() * 14) { const w = 24 + r() * 14, h = 22 + r() * 18, c = cols[Math.floor(r() * 5)], y = at(x) + 8; p.R(LINE, x - 1, y - h - 1, w + 2, h + 1); p.R(c, x, y - h, w, h); p.R(sh(c, -0.8), x + w * 0.76, y - h, w * 0.24, h); p.P(LINE, [[x - 3, y - h], [x + 4, y - h - 8], [x + w - 4, y - h - 8], [x + w + 3, y - h]]); p.P(SNOW, [[x - 2, y - h], [x + 5, y - h - 7], [x + w - 5, y - h - 7], [x + w + 2, y - h]]); p.R(SHADE, x + w * 0.6, y - h - 3, w * 0.4, 3); for (let j = 5; j < h - 6; j += 9) for (let i = 4; i < w - 5; i += 8) { p.R('#fff0d0', x + i - 1, y - h + j - 1, 5, 7); p.R('#6a6490', x + i, y - h + j, 3, 5); if (r() < 0.7) lit(x + i, y - h + j, 3, 5); } } for (let x = 8; x < CW; x += 30 + r() * 30) spruce(p, x, at(x) + 14, 16 + r() * 12, 0.1); },
  woods: p => { const r = rng(14), at = land(p, MID.h, 58, 7); wood(p, at, r, 46, 18, 32, 0.45); },
  village: (p, lit) => { const r = rng(15), at = land(p, MID.h, 54, 11, 9); wood(p, at, r, 26, 14, 24, 0.5); for (const [x, c, t] of [[60, '#b87848', '#4a90d0'], [104, '#a06840', '#e8ecf4'], [196, '#c08850', '#58a878'], [300, '#a86a44', '#e8ecf4'], [342, '#b87848', '#d85a50'], [440, '#a06840', '#4a90d0']]) izba(p, lit, x, at(x) + 15, 26, 14, c, t, r); church(p, lit, 254, at(254) + 12, 0.7, '#f4efe6', ['#3a78c8', '#3a9a6a', '#3a78c8', '#e8b030', '#3a9a6a']); for (const [x, y] of [[150, 24], [380, 22]]) spruce(p, x, at(x) + y, 30); },
  foot: p => { const r = rng(17), at = land(p, MID.h, 44, 15, 15); wood(p, at, r, 60, 18, 36, 0.35); for (let k = 0; k < 7; k++) { const x = 40 + k * 66 + r() * 20, y = at(x) + 14; p.P('#5a6090', [[x, y], [x + 8, y - 15], [x + 18, y - 11], [x + 24, y]]); p.P('#8c94c0', [[x, y], [x + 8, y - 15], [x + 11, y]]); p.P(SNOW, [[x + 5, y - 10], [x + 8, y - 16], [x + 19, y - 11], [x + 12, y - 10]]); } },
  ridge: p => { const r = rng(19), at = land(p, MID.h, 40, 21, 16); wood(p, x => (x > 170 && x < 360 ? at(x) + 24 : at(x) + 2), r, 34, 16, 30, 0.3); for (const x of [196, 262, 318]) p.E(SNOW, x, at(x) + 2, 26, 4); },
  taiga: p => { const r = rng(20), at = land(p, MID.h, 52, 25, 10); wood(p, at, r, 78, 22, 42, 0.3); },
  // the frozen lake: flat blue ice, white cracks, people fishing and skating
  ice: p => {
    const { R, A, E } = p, H = MID.h, y0 = 46, r = rng(22); land(p, H, 44, 28, 3);
    for (let y = y0; y < H; y++) { const t = (y - y0) / (H - y0); for (let x = 0; x < CW; x += 2) { const e = Math.min(x, CW - x), n = noise(x, y * 5, 26) + (noise(x + 60, y * 7, 9) - 0.5) * 0.3; if (e < 60 - t * 40 + noise(y, 4, 5) * 14) continue; R(n > 0.72 ? '#e8f6ff' : n > 0.56 ? '#a8dcf0' : n > 0.36 ? '#74bfe2' : '#54a2d2', x, y, 2, 1); } }
    A('#f4fcff', 0.8, 20, y0, CW - 40, 1); for (let k = 0; k < 17; k++) { let x = 50 + r() * 410, y = y0 + 4 + r() * 42; const d = r() < 0.5 ? -1 : 1; for (let q = 0; q < 8; q++) { const nx = x + d * (5 + r() * 10), ny = y + (r() - 0.45) * 4; seg(p, q % 3 ? '#d4f2ff' : '#ffffff', x, y, nx, ny); if (r() < 0.3) seg(p, '#c4ecfc', nx, ny, nx + 7, ny - 4); x = nx; y = clamp(ny, y0 + 2, H - 4); } }
    const man = (x, y, c, sit) => { R('#3a6a9a', x - 4, y, 12, 1); R(LINE, x - 1, y - (sit ? 9 : 13), 7, sit ? 9 : 13); R(c, x, y - (sit ? 6 : 9), 5, sit ? 5 : 6); R('#f0c09a', x + 1, y - (sit ? 9 : 12), 3, 3); R('#5a3a30', x, y - (sit ? 10 : 13), 5, 2); if (!sit) { R('#3a3050', x, y - 3, 2, 3); R('#3a3050', x + 3, y - 3, 2, 3); } };
    for (const [x, y, c] of [[150, 58, '#c8483c'], [330, 54, '#3a6ab8']]) { man(x, y, c, 1); seg(p, '#5a4030', x + 6, y - 5, x + 13, y - 9); R('#e8f4ff', x + 13, y - 9, 1, 9); E('#ffffff', x + 13, y + 1, 5, 2); E('#1c4a7a', x + 13, y + 1, 3, 1.2); } for (const [x, y, c] of [[210, 66, '#d89030'], [232, 63, '#4a9a6a'], [270, 70, '#a8488a'], [392, 62, '#c8483c']]) man(x, y, c, 0);
    for (const [x, y] of [[90, 72], [300, 80], [440, 66]]) { p.P('#5aa8d8', [[x, y], [x + 7, y - 12], [x + 16, y - 7], [x + 24, y]]); p.P('#c8f0ff', [[x, y], [x + 7, y - 12], [x + 10, y]]); p.P('#94d4f0', [[x + 12, y], [x + 16, y - 7], [x + 24, y]]); }
  },
  // the harbor: dark water, a pier, a lighthouse, ships at anchor
  sea: (p, lit) => {
    const { R, A, E, P } = p, H = MID.h, y0 = 48, r = rng(24); for (let y = y0; y < H; y++) for (let x = 0; x < CW; x += 2) { const n = noise(x, y * 4, 18); R(n > 0.66 ? '#a8d0e4' : n > 0.45 ? '#5f9cc4' : '#4684b4', x, y, 2, 1); }
    for (let k = 0; k < 130; k++) { const y = y0 + r() * 40; A('#fff0d8', 0.75, r() * CW, y, 3 + (y - y0) * 0.25, 1); }
    const h = land(p, H, 78, 31, 3); void h; for (let k = 0; k < 90; k++) { const x = k < 45 ? k * 1.4 : 0, hh = 40 * (1 - Math.pow(x / 64, 1.5)); if (hh > 0) { R(SNOW, x, H - 14 - hh, 2, hh + 14); R(SHADE, x, H - 8 - hh * 0.6, 2, hh * 0.6); } } spruce(p, 10, 44, 30); spruce(p, 26, 52, 26); spruce(p, 42, 66, 22);
    const lx = 86; E('#6a7098', lx, H - 14, 26, 7); E(SNOW, lx - 2, H - 17, 23, 5); for (let j = 0; j < 46; j++) { const w = 7 - j * 0.07; R(LINE, lx - w - 1, H - 18 - j, w * 2 + 2, 1); R(Math.floor(j / 9) % 2 ? '#d8483c' : '#fbf6ec', lx - w, H - 18 - j, w * 2, 1); R(Math.floor(j / 9) % 2 ? '#98304a' : '#c0bcd4', lx + w * 0.3, H - 18 - j, w * 0.7, 1); } R(LINE, lx - 6, H - 73, 12, 9); R('#ffe08a', lx - 4, H - 72, 8, 7); lit(lx - 4, H - 72, 8, 7, '#fff0a0'); P('#98304a', [[lx - 7, H - 73], [lx, H - 80], [lx + 7, H - 73]]); R('#3a3050', lx - 8, H - 65, 16, 2);
    const ship = (x, y, k, hull) => { const m = v => v * k; P(LINE, [[x - m(40), y - m(13)], [x + m(44), y - m(13)], [x + m(36), y + 1], [x - m(34), y + 1]]); P(hull, [[x - m(38), y - m(12)], [x + m(41), y - m(12)], [x + m(34), y], [x - m(33), y]]); R('#d8483c', x - m(33), y - m(2), m(67), m(2)); R('#fbf6ec', x - m(38), y - m(13), m(79), 1); R(LINE, x - m(18), y - m(23), m(34), m(11)); R('#fbf0dc', x - m(17), y - m(22), m(32), m(10)); for (let i = 0; i < 5; i++) { R('#ffd890', x - m(14) + i * m(6), y - m(19), m(3), m(3)); lit(x - m(14) + i * m(6), y - m(19), m(3), m(3)); } for (const q of [-8, 5]) { R(LINE, x + m(q) - 1, y - m(38), m(7) + 2, m(16)); R('#e8a030', x + m(q), y - m(37), m(7), m(15)); R('#2a2438', x + m(q), y - m(38), m(7), m(4)); } for (const q of [-30, 30]) { R('#4a3448', x + m(q), y - m(48), 1, m(36)); seg(p, '#6a5a78', x + m(q), y - m(47), x + m(q + (q < 0 ? -9 : 11)), y - m(13)); } seg(p, '#6a5a78', x - m(30), y - m(47), x + m(30), y - m(47)); for (let i = 0; i < 7; i++) R(['#d8483c', '#ffd75e', '#4a90d0'][i % 3], x - m(27) + i * m(9), y - m(46), 3, 3); };
    ship(220, 74, 1, '#2c3a68'); ship(372, 66, 0.72, '#4a2c48'); ship(476, 72, 0.6, '#2c5a58');
  },
};

// ---------- the near row ----------
const bank = (p, H, seed) => { const { R } = p; for (let x = 0; x < CW; x++) { const y = H - 9 + (noise(x, seed, 30) - 0.5) * 7 * Math.min(1, x / 30, (CW - x) / 30); R(SNOW, x, y, 1, H - y); if (noise(x, seed + 9, 12) > 0.5) R(SHADE, x, y + 4, 1, 3); } };
const NEARS = {
  city: (p, lit) => { const H = NEAR.h, { R, E } = p, r = rng(31); bank(p, H, 2); for (let x = 0; x < CW; x += 9) { R(LINE, x, H - 20, 3, 14); R('#4a5478', x, H - 19, 2, 13); R('#ffd75e', x, H - 21, 2, 2); } R('#4a5478', 0, H - 16, CW, 1); for (const x of [50, 178, 306, 434]) { R(LINE, x - 1, H - 44, 4, 38); R('#4a5478', x, H - 43, 2, 37); R(LINE, x - 4, H - 53, 10, 10); R('#ffe8a0', x - 3, H - 52, 8, 8); R(SNOW, x - 5, H - 55, 12, 3); lit(x - 3, H - 52, 8, 8); } for (const [x, a, b] of [[88, '#d8483c', '#fff4e0'], [232, '#3a78c8', '#fff4e0'], [362, '#3a9a6a', '#fff4e0']]) { R(LINE, x - 1, H - 30, 46, 24); R('#8a5440', x, H - 29, 44, 23); R('#ffc878', x + 3, H - 27, 38, 12); lit(x + 3, H - 27, 38, 12); for (let i = 0; i < 7; i++) { E(['#d8483c', '#e8a030', '#7ab04a'][i % 3], x + 7 + i * 5, H - 17, 3, 3); } for (let i = 0; i < 48; i += 6) { R(i / 6 % 2 ? a : b, x - 2 + i, H - 38, 6, 9); E(i / 6 % 2 ? a : b, x + 1 + i, H - 29, 3, 2.4); } R(SNOW, x - 3, H - 41, 50, 4); R('#6e4030', x, H - 14, 44, 2); } void r; },
  birch: p => { const H = NEAR.h, r = rng(33); bank(p, H, 5); const T = Array.from({ length: 21 }, (_, i) => [12 + i * 24 + r() * 12, r()]).sort((a, b) => a[1] - b[1]); for (const [x, q] of T) birch(p, x, H - 5 + q * 3, 60 + q * 36, r, 3 + q * 2.4); },
  izba: (p, lit) => {
    const H = NEAR.h, { R, E } = p, r = rng(35); bank(p, H, 8); birch(p, 12, H - 4, 74, r); birch(p, 200, H - 4, 82, r); birch(p, 212, H - 4, 60, r, 3); birch(p, 496, H - 4, 70, r);
    izba(p, lit, 44, H - 5, 62, 30, '#b0703f', '#4a98dc', r); izba(p, lit, 246, H - 5, 54, 27, '#a0623c', '#f2f4fa', r); izba(p, lit, 384, H - 5, 66, 31, '#bc8048', '#54b080', r);
    for (const [a, b] of [[112, 192], [306, 378]]) for (let x = a; x < b; x += 6) { R('#6a4640', x, H - 17, 4, 12); R('#a87850', x, H - 17, 2, 12); R(SNOW, x, H - 18, 4, 2); }
    R('#7a5440', 330, H - 24, 24, 16); for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) { E('#5a3a34', 332 + i * 5, H - 21 + j * 5, 2.6, 2.6); E('#e0b078', 332 + i * 5, H - 21 + j * 5, 1.8, 1.8); } R(SNOW, 328, H - 27, 28, 4);
    for (const x of [152, 366]) { E(DEEP, x + 1, H - 8, 7, 7); E(SNOW, x, H - 9, 7, 6.5); E(SNOW, x, H - 19, 5, 5); E(SHADE, x + 2, H - 18, 2.5, 3.5); R(LINE, x - 2, H - 20, 1, 1); R(LINE, x + 1, H - 20, 1, 1); R('#f08030', x - 1, H - 18, 4, 1); R('#4a3448', x - 4, H - 26, 8, 4); R('#4a3448', x - 6, H - 23, 12, 1); R('#d8483c', x - 5, H - 15, 9, 2); }
  },
  pine: p => { const H = NEAR.h, { P } = p, r = rng(37); bank(p, H, 11); const T = Array.from({ length: 17 }, (_, i) => [10 + i * 30 + r() * 16, r()]).sort((a, b) => a[1] - b[1]); for (const [x, q] of T) { if (x > 210 && x < 330) continue; spruce(p, clamp(x, 32, CW - 32), H - 6 + q * 3, 38 + q * 44, 0.12 * (1 - q)); } for (const [x, k] of [[222, 1], [306, 0.8], [268, 1.4]]) rock(p, x, H - 3, k, ['#a4accc', '#7880a8', '#545c86', SNOW]); },
  field: p => { const H = NEAR.h, { R } = p, r = rng(39); bank(p, H, 14); for (let x = 20; x < 190; x += 16) { R('#5a4048', x, H - 20, 3, 15); R(SNOW, x - 1, H - 22, 5, 3); R('#7a5a54', x, H - 15, 16, 2); R(SNOW, x + 3, H - 16, 13, 1); } spruce(p, 236, H - 4, 58); spruce(p, 262, H - 5, 40); birch(p, 420, H - 4, 80, r); birch(p, 438, H - 4, 62, r, 3); spruce(p, 480, H - 5, 46); for (const x of [330, 352, 310]) { R('#b08848', x - 1, H - 12, 1, 8); p.P('#c89a50', [[x - 10, H - 5], [x, H - 23], [x + 10, H - 5]]); p.P('#94683c', [[x + 1, H - 5], [x, H - 23], [x + 10, H - 5]]); p.P(SNOW, [[x - 6, H - 14], [x, H - 25], [x + 6, H - 14]]); } },
  spruce: p => { const H = NEAR.h, r = rng(41); bank(p, H, 17); const T = Array.from({ length: 24 }, (_, i) => [8 + i * 21 + r() * 14, r()]).sort((a, b) => a[1] - b[1]); for (const [x, q] of T) spruce(p, clamp(x, 22 + q * 16, CW - 22 - q * 16), H - 6 + q * 4, 46 + q * 50, 0.16 * (1 - q)); },
  ice: p => { const H = NEAR.h, { P, R } = p; for (let x = 0; x < CW; x++) { const y = H - 6 + (noise(x, 60, 20) - 0.5) * 6; R(SNOW, x, y, 1, H - y); } for (const [x, k] of [[60, 0.8], [84, 0.6], [250, 0.7], [418, 1], [446, 0.6]]) rock(p, x, H - 2, k, ['#e0fbff', '#94dcf8', '#58aee0', '#ffffff']); void P; },
  port: (p, lit) => {
    const H = NEAR.h, { R, E } = p, r = rng(43); for (let x = 0; x < CW; x += 7) { R('#5a4048', x, H - 9, 6, 9); R('#8a6858', x, H - 9, 6, 2); } R(SNOW, 0, H - 11, CW, 3);
    for (const x of [40, 296]) { R(LINE, x - 1, H - 35, 66, 26); R('#a85a4c', x, H - 34, 64, 24); for (let j = 0; j < 24; j += 4) R('#8a4448', x, H - 34 + j, 64, 1); R('#7a3c44', x + 50, H - 34, 14, 24); p.P(LINE, [[x - 5, H - 34], [x + 32, H - 49], [x + 69, H - 34]]); p.P(SNOW, [[x - 3, H - 35], [x + 32, H - 48], [x + 67, H - 35]]); p.P(SHADE, [[x + 34, H - 35], [x + 34, H - 47], [x + 67, H - 35]]); for (const q of [6, 40]) { R('#ffd890', x + q, H - 28, 9, 8); lit(x + q, H - 28, 9, 8); } R('#4a3040', x + 22, H - 28, 13, 18); R('#e8a040', x + 24, H - 26, 9, 16); lit(x + 24, H - 26, 9, 16); }
    for (const x of [160, 430]) { R(LINE, x - 6, H - 14, 26, 5); for (const q of [0, 13]) R('#3a5a78', x + q, H - 62, 3, 52); for (let j = 0; j < 48; j += 8) seg(p, '#3a5a78', x + 1, H - 14 - j, x + 14, H - 22 - j); R('#3a5a78', x - 38, H - 66, 62, 4); R('#6a90a8', x - 38, H - 66, 62, 1); R('#e8b030', x + 4, H - 62, 10, 9); lit(x + 6, H - 60, 5, 4); R('#2a2438', x - 32, H - 62, 1, 26); R('#b07840', x - 38, H - 36, 13, 10); R('#e0b070', x - 38, H - 36, 13, 2); }
    for (let k = 0; k < 15; k++) { const x = [118, 206, 384][k % 3] + r() * 30, y = H - 9 - (k > 8 ? 9 : 0); R(LINE, x - 1, y - 10, 12, 10); R(['#b07840', '#c89050', '#96603c'][k % 3], x, y - 9, 10, 9); R('#5a3a34', x, y - 5, 10, 1); R(SNOW, x, y - 10, 10, 2); }
    for (let x = 6; x < CW; x += 64) { E('#3a3050', x, H - 11, 3, 4); E('#6a6088', x - 1, H - 13, 1.5, 1.5); }
  },
};

// ---------- the railway ----------
function railway(S) {
  canvasTex(S, 'ex_ground', CW, 270 - TOP, p => {
    const { R, A } = p, r = rng(50), H = 270 - TOP, C = ['#ffffff', '#f0f5ff', '#e0e9fb', '#ccd9f4', '#b8c9ec'].map(pack);
    plot(p, CW, H, (x, y) => { const Y = y * 2.4, e = Math.min(1, x / 40, (CW - x) / 40), n = 0.5 + (noise(x, Y, 34) - 0.5) * e + (noise(x + 40, Y + 9, 11) - 0.5) * 0.35 * e; return C[clamp(Math.round(4.6 - n * 5.2 + (y < 6 ? 1 : 0)), 0, 4)]; });
    for (const l of LANE) { const y = l - TOP; A('#8ea4d4', 0.55, 0, y - 9, CW, 15); A('#7088c0', 0.35, 0, y + 5, CW, 2); R('#ffffff', 0, y - 11, CW, 2); for (let x = 0; x < CW; x++) if (noise(x, l, 6) > 0.5) R('#ffffff', x, y - 9, 1, 1);
      for (let x = 2; x < CW; x += 16) { for (let j = 0; j < 11; j++) { R(j > 8 ? '#3a2838' : '#6e4c48', x + 3 - j * 0.3, y - 7 + j, 7, 1); if (j < 8) R('#94685a', x + 3 - j * 0.3, y - 7 + j, 2, 1); } if (hash(x, l) > 0.55) R('#e8f0ff', x + 1, y - 2, 7, 2); }
      for (const q of [-5, 1]) { R('#2c2438', 0, y + q + 1, CW, 2); R('#8a88a8', 0, y + q, CW, 1); R('#e4ecff', 0, y + q - 1, CW, 1); } }
    for (let k = 0; k < 34; k++) { const w = 16 + r() * 26, x = w + 4 + r() * (CW - w * 2 - 8), y = [9, 42, 72, 101][k % 4] + r() * 6; p.E('#a4b8e4', x + 4, y + 2, w, 3.4); p.E('#d4e0f8', x + 1, y + 1, w, 3); p.E('#ffffff', x - 3, y - 0.6, w * 0.86, 2.1); }
    for (let k = 0; k < 60; k++) { const x = r() * CW, y = [8, 41, 71, 98][k % 4] + r() * 5; R('#9cb0dc', x, y, 5, 1); if (r() < 0.4) { R('#a88858', x + 1, y - 3, 1, 4); R('#c8a870', x + 3, y - 4, 1, 5); } }
  });
}
function lineside(S) {
  // a switch: rails that swing to the next track (upward; mirrored for downward)
  canvasTex(S, 'ex_switch', TURN + 8, 46, p => { const at = x => { const t = clamp(x / TURN, 0, 1); return 38 - 30 * t * t * (3 - 2 * t); }; for (let x = 0; x < TURN; x += 9) for (let j = 0; j < 10; j++) p.R(j > 7 ? '#3a2838' : '#6e4c48', x + 3 - j * 0.3, at(x) - 7 + j, 5, 1); for (let x = 0; x <= TURN + 6; x++) for (const q of [-5, 1]) { p.R('#2c2438', x, at(x) + q + 1, 1, 2); p.R('#8a88a8', x, at(x) + q, 1, 1); p.R('#e4ecff', x, at(x) + q - 1, 1, 1); } });
  // telegraph pole and its wires, for the edge of the line
  inked(S, 'ex_pole', 9, 62, p => { const { R } = p; R('#7a5648', 3, 3, 3, 58); R('#a87c60', 3, 3, 1, 58); R('#7a5648', 1, 8, 7, 2); R('#7a5648', 1, 15, 7, 2); for (const x of [1, 7]) { R('#e8f4ff', x, 6, 1, 2); R('#e8f4ff', x, 13, 1, 2); } R(SNOW, 2, 1, 5, 2); });
  canvasTex(S, 'ex_wire', 160, 20, p => { for (const [o, d] of [[0, 7], [7, 8]]) for (let x = 0; x < 160; x++) { const t = x / 159; p.A('#3a3050', 0.75, x, o + d * 4 * t * (1 - t), 1, 1); } });
  const by = [p => { p.R('#4a4460', 5, 4, 2, 13); p.R('#3a3450', 3, 1, 6, 7); p.R('#6affa0', 4, 3, 4, 3); }, p => { p.R('#fbf6ec', 3, 4, 6, 13); p.R('#d8443c', 3, 8, 6, 2); p.R(SNOW, 2, 2, 8, 3); }, p => { p.R('#6a4a48', 4, 10, 5, 7); seg(p, '#8a86a8', 6, 10, 10, 2); p.E('#d8443c', 10, 2, 1.8, 1.8); }, p => { for (const [x, y] of [[4, 14], [9, 14], [14, 14], [6.5, 10], [11.5, 10]]) { p.E('#5a3a34', x, y, 2.8, 2.8); p.E('#e0b078', x, y, 1.9, 1.9); } p.R(SNOW, 4, 6, 10, 2); }, p => spruce(p, 7, 17, 15), p => { p.E('#7a86b0', 8, 14, 7, 3.6); p.E('#a4accc', 6, 13, 5, 3); p.E(SNOW, 7, 10.6, 5.6, 1.8); }];
  by.forEach((f, i) => inked(S, 'ex_by' + i, 18, 18, f)); by.length = 0;
  // the low bank closest to us
  canvasTex(S, 'ex_front', CW, 34, p => { const r = rng(52); for (let x = 0; x < CW; x++) { const y = 18 + (noise(x, 5, 46) - 0.5) * 24 * Math.min(1, x / 50, (CW - x) / 50); p.R('#ffffff', x, y, 1, 2); p.R('#e4ecfc', x, y + 2, 1, 5); p.R('#c4d2f0', x, y + 7, 1, 34); } for (let k = 0; k < 16; k++) { const x = 14 + r() * 484; for (let q = 0; q < 6; q++) seg(p, q % 2 ? '#b08c54' : '#7a5a48', x + q * 1.4, 26, x + q * 2.4 - 3, 9 + r() * 8); } });
}
function drift(S) {
  inked(S, 'ex_drift', 128, 124, p => { const { E, A } = p, r = rng(55); for (let k = 0; k < 40; k++) { const y = 26 + (k / 39) * 84, w = 30 + r() * 14; E('#a8bee8', 64 + (r() - 0.5) * 34 + 3, y + 3, w, 13); E('#dce8fc', 64 + (r() - 0.5) * 34, y, w, 12); E('#ffffff', 58 + (r() - 0.5) * 30, y - 5, w * 0.7, 6); } for (let k = 0; k < 40; k++) A('#ffffff', 1, 24 + r() * 80, 18 + r() * 96, 2, 1); });
}

// ---------- the train ----------
const wheel = (p, x, y, r, a, col = '#d8443c') => { const { E, R } = p; E(LINE, x, y, r + 1, r + 1); E('#c8c4d8', x, y, r, r); E('#3a2438', x, y, r - 1.2, r - 1.2); for (let k = 0; k < 4; k++) { const q = a + k * Math.PI / 4; seg(p, col, x - Math.cos(q) * (r - 1.6) - 0.5, y - Math.sin(q) * (r - 1.6) - 0.5, x + Math.cos(q) * (r - 1.6) - 0.5, y + Math.sin(q) * (r - 1.6) - 0.5); } E(col, x, y, r * 0.36, r * 0.36); R('#ffd75e', x - 0.5, y - 0.5, 1, 1); };
export const SEAT = [13, 33];                                         // where the driver stands in the cab
function engine(S) {
  const W = LOCO + 4, B = 50;
  for (let f = 0; f < 6; f++) canvasTex(S, 'ex_run' + f, W, B + 2, p => { const a = f / 6 * TAU / 2, { R } = p; R(LINE, 6, 34, 66, 6); wheel(p, 11, B - 5, 4.5, a * 2); wheel(p, 70, B - 5, 4.5, a * 2); for (const x of [25, 41, 57]) wheel(p, x, B - 8, 7.5, a); const cx = Math.cos(a * 2) * 4, cy = Math.sin(a * 2) * 4; R(LINE, 24 + cx, B - 10 + cy, 35, 4); R('#f0ecff', 25 + cx, B - 9 + cy, 33, 2); R(LINE, 56 + cx, B - 10 + cy, 12 - cx, 3); R('#c8c4d8', 57 + cx, B - 9 + cy, 11 - cx, 1); R(LINE, 63, B - 14, 13, 9); R('#3a3450', 64, B - 13, 11, 7); R('#8a86a8', 64, B - 13, 11, 2); });
  // the green engine: cab with a hole for the driver, boiler, domes, a wide chimney, a snow plow
  canvasTex(S, 'ex_loco', W, B + 2, p => {
    const { R, E, P, c } = p, G = '#2c7a50', L = '#58b07c', D = '#1a5040', K = '#143a38', gold = '#ffd75e', dk = '#c8902a';
    R(G, 22, 17, 42, 18); R(L, 22, 19, 42, 3); R('#a8e0b8', 24, 20, 38, 1); R(sh(G, 0.3), 22, 22, 42, 4); R(D, 22, 29, 42, 4); R(K, 22, 33, 42, 3); R(LINE, 22, 16, 42, 1);
    for (const x of [30, 43, 56]) { R(gold, x, 17, 2, 18); R('#fff4c0', x, 19, 2, 2); R(dk, x, 28, 2, 7); }
    R(LINE, 63, 14, 12, 23); R('#3c3650', 64, 15, 10, 21); R('#6c668a', 64, 17, 10, 3); R('#221c34', 64, 29, 10, 7); R('#8a86a8', 73, 18, 2, 14); R(gold, 74, 23, 2, 4);
    E(LINE, 37, 16, 5, 6); E(gold, 37, 16, 4, 5); E('#fff4c0', 36, 13.5, 1.5, 1.6); R(dk, 34, 15, 7, 2); R(LINE, 48, 9, 8, 8); R(G, 49, 10, 6, 7); R(L, 49, 10, 2, 7); R(gold, 48, 9, 8, 2);
    P(LINE, [[61, 1], [78, 1], [73, 11], [73, 16], [66, 16], [66, 11]]); P('#3c3650', [[63, 2], [76, 2], [72, 10], [72, 15], [67, 15], [67, 10]]); P('#6c668a', [[63, 2], [67, 2], [69, 10], [69, 15], [67, 15], [67, 10]]); R('#d8443c', 62, 2, 15, 2); R(gold, 66, 12, 7, 1);
    R(LINE, 0, 34, 77, 5); R('#d8443c', 1, 35, 75, 3); R('#ff8a70', 1, 35, 75, 1);
    R(LINE, 2, 10, 21, 27); R(G, 3, 11, 19, 25); R(L, 3, 11, 2, 25); R(D, 18, 11, 4, 25); R(gold, 5, 30, 14, 1); R(gold, 5, 34, 14, 1); R(gold, 5, 30, 1, 5); R(gold, 18, 30, 1, 5); P(LINE, [[-1, 11], [1, 6], [25, 6], [27, 11]]); P('#3c3650', [[0, 10], [2, 7], [24, 7], [26, 10]]); R('#f4f8ff', 2, 5, 23, 3); R(gold, 0, 10, 27, 1);
    c.clearRect(6, 14, 14, 14); R(gold, 5, 13, 16, 1); R(gold, 5, 13, 1, 15); R(gold, 20, 13, 1, 15); R(gold, 5, 28, 16, 1);
    R(LINE, 74, 8, 8, 8); R('#c8902a', 75, 9, 6, 6); R('#fff6c8', 78, 10, 3, 4); R(LINE, 75, 16, 3, 3);
    P(LINE, [[71, 36], [78, 35], [82, 51], [68, 51]]); P('#d8443c', [[73, 37], [77, 37], [81, 50], [70, 50]]); for (let k = 0; k < 3; k++) seg(p, '#ffc0a0', 74 + k * 1.3, 38, 71 + k * 3.6, 49); R('#f4f8ff', 69, 49, 13, 2);
  });
  canvasTex(S, 'ex_cab', 16, 16, p => { p.R('#3a2030', 0, 0, 16, 16); p.R('#a8482c', 9, 8, 7, 8); p.R('#ffae48', 11, 10, 5, 6); p.R('#5a3444', 0, 0, 16, 3); });
}
// every wagon: a frame on two wheel pairs. paint(p) puts the load on top; floor at y = 30
const wagon = (S, key, paint) => canvasTex(S, 'ex_w_' + key, CAR, 40, (p, w, h) => { const { R } = p; paint(p); ink(p, w, 31); R(LINE, 0, 30, w, 5); R('#7a4a48', 1, 31, w - 2, 2); R('#b07860', 1, 31, w - 2, 1); R(LINE, w - 2, 31, 2, 2); for (const x of [8, w - 9]) { p.E(LINE, x, h - 5, 5, 5); p.E('#c8c4d8', x, h - 5, 4, 4); p.E('#4a3048', x, h - 5, 2.8, 2.8); p.E('#ffd75e', x, h - 5, 1, 1); } });
const box = (p, y, col, trim, x = 2, w = 32) => { const { R } = p, h = 30 - y; R(col, x, y, w, h); R(sh(col, 0.9), x, y, w, 2); R(sh(col, -0.9), x, 30 - 4, w, 4); R(sh(col, -0.6), x + w - 5, y, 5, h); if (trim) { R(trim, x, y + 3, w, 1); R(trim, x, 27, w, 1); } };
const roof = (p, y, col) => { p.P(col, [[0, y + 4], [4, y], [32, y], [36, y + 4]]); p.R(SNOW, 3, y - 2, 30, 3); p.R(SHADE, 22, y, 12, 2); };
const flag = (p, x, y, h, col) => { p.R('#8a6048', x, y, 1, h); p.P(col, [[x + 1, y], [x + 11, y + 3], [x + 1, y + 7]]); };
const WAGONS = {
  Witte: p => { box(p, 18, '#4a5aa0', '#ffd75e'); for (let k = 0; k < 26; k++) { const x = 5 + hash(k, 1) * 25, y = 17 - hash(k, 2) * 8 * (1 - Math.abs(x - 18) / 18); p.E('#c8902a', x, y + 1, 3, 2); p.E('#ffd75e', x, y, 3, 1.8); p.R('#fff4c0', x - 1, y - 1, 2, 1); } },
  Lenin: p => { box(p, 21, '#8a4a44', '#e8b070'); p.R('#5a3a40', 8, 12, 13, 9); p.R('#8a86a8', 9, 13, 11, 3); p.R('#fbf6ec', 11, 9, 8, 4); p.E('#c8c4d8', 22, 14, 3, 3); flag(p, 27, 2, 19, '#d8342c'); flag(p, 3, 4, 17, '#d8342c'); },
  Bakunin: p => { box(p, 21, '#5a5468', '#a8a0c0'); flag(p, 26, 2, 19, '#2a2438'); p.P('#ffd75e', [[7, 20], [5, 12], [9, 16], [11, 10], [13, 15]]); p.P('#ffd75e', [[16, 20], [18, 14], [20, 17], [23, 12], [22, 20]]); p.R('#d8443c', 9, 17, 2, 2); p.R('#d8443c', 19, 18, 2, 1); },
  Duma: p => { box(p, 15, '#f0e4cc', '#c8a060'); for (let x = 5; x < 32; x += 6) { p.R('#ffffff', x, 17, 3, 11); p.R('#b0a4a8', x + 2, 17, 1, 11); } p.P('#c8a060', [[1, 15], [18, 8], [35, 15]]); p.P('#fbf6ec', [[5, 14], [18, 9], [31, 14]]); p.E('#4a98b0', 18, 8, 6, 5); p.E('#8ad0dc', 16, 6, 2, 2); p.R('#ffd75e', 18, 0, 1, 4); },
  Zemstvos: p => { box(p, 14, '#c87848', '#f4e0b0'); roof(p, 9, '#7a4a44'); for (const x of [6, 14, 22]) { p.R('#fff4d8', x, 17, 6, 8); p.R('#ffd070', x + 1, 18, 4, 6); } p.R('#8a5440', 15, 1, 7, 7); p.E('#ffd75e', 18.5, 5, 2, 2.4); p.P('#d8443c', [[13, 2], [18.5, -2], [24, 2]]); },
  Kulaks: p => { box(p, 21, '#a87040', '#e8c080'); for (let k = 0; k < 7; k++) { const x = 4 + k * 4.4, y = 21; p.P('#c8902a', [[x - 2, y], [x + 2, y], [x + 4, y - 14 + (k % 2) * 3], [x - 3, y - 14 + (k % 2) * 3]]); p.R('#ffd75e', x - 2, y - 13 + (k % 2) * 3, 5, 5); p.R('#d8443c', x - 1, y - 5, 3, 1); } },
  Intelligentsia: p => { box(p, 22, '#5a4a88', '#c0b0f0'); let x = 4, k = 0; for (const [w, h] of [[4, 15], [5, 12], [3, 16], [5, 14], [4, 11], [4, 15]]) { const c = ['#d8443c', '#3a78c8', '#3a9a6a', '#e8a030', '#a8488a', '#4aa0a8'][k++]; p.R(c, x, 22 - h, w, h); p.R(sh(c, 1), x, 22 - h, 1, h); p.R('#ffe8b0', x, 22 - h + 3, w, 1); p.R('#ffe8b0', x, 18, w, 1); x += w; } },
  'Trans-Siberian': p => { box(p, 24, '#8a5444', '#e8b070'); for (let k = 0; k < 3; k++) { p.R('#6e4c48', 3, 20 - k * 4, 30, 3); p.R('#a87c60', 3, 20 - k * 4, 30, 1); p.R('#c8c4d8', 2, 22 - k * 4, 32, 1); } p.R('#e8a030', 24, 2, 3, 11); seg(p, '#e8a030', 25, 2, 8, 5, 2); p.R('#4a3448', 8, 6, 1, 5); p.R('#8a86a8', 5, 10, 8, 2); },
  Stolypin: p => { box(p, 22, '#96603c', '#e8c080'); p.E('#5a3a30', 18, 22, 15, 5); for (let k = 0; k < 8; k++) { p.R('#58a848', 5 + k * 3.6, 14 - (k % 2) * 2, 1, 6); p.R('#8ad060', 4 + k * 3.6, 13 - (k % 2) * 2, 3, 2); } p.R('#fbf6ec', 13, 3, 11, 9); p.R('#d8443c', 20, 8, 3, 3); p.R('#8a7a98', 15, 5, 7, 1); p.R('#8a7a98', 15, 7, 4, 1); p.R('#8a6048', 18, 12, 1, 6); },
  Pavlov: p => { box(p, 23, '#4a90b0', '#d8f0ff'); const dog = (x, c) => { p.E(c, x + 4, 18, 5, 5); p.E(c, x + 7, 11, 4, 4); p.R(sh(c, -1.4), x + 3, 9, 3, 6); p.R(LINE, x + 9, 10, 1, 1); p.R(sh(c, 1), x + 9, 12, 4, 2); p.R(LINE, x + 12, 12, 1, 1); p.R('#d8443c', x + 4, 15, 6, 1); }; dog(3, '#d8a060'); dog(17, '#f4ece0'); p.R('#8a6048', 32, 3, 1, 20); p.R('#8a6048', 26, 3, 7, 1); p.E('#ffd75e', 27, 6, 2.4, 2.6); },
  Tchaikovsky: p => { box(p, 25, '#8a5444', '#ffd75e'); p.R('#2a2438', 6, 15, 21, 7); p.P('#2a2438', [[7, 15], [24, 15], [15, 3], [9, 4]]); p.P('#5a5078', [[10, 13], [19, 13], [14, 6], [11, 6]]); p.R('#ffffff', 23, 16, 6, 3); for (let k = 0; k < 3; k++) p.R('#2a2438', 24 + k * 2, 16, 1, 2); p.R('#2a2438', 8, 22, 2, 4); p.R('#2a2438', 23, 22, 2, 4); p.R('#a84a4a', 30, 20, 4, 5); },
  circus: p => { box(p, 12, '#d8443c', '#ffd75e'); roof(p, 7, '#ffd75e'); p.R('#5a2a3a', 5, 15, 26, 11); p.E('#96a0b8', 17, 22, 7, 6); p.E('#96a0b8', 24, 19, 4, 4); p.E('#7a84a0', 21, 19, 2.4, 3.4); p.R('#96a0b8', 27, 19, 2, 6); p.R(LINE, 25, 18, 1, 1); for (let x = 5; x < 32; x += 5) p.R('#ffd75e', x, 14, 1, 13); },
  dining: p => { box(p, 11, '#7a2f4a', '#ffd75e'); roof(p, 6, '#4a3458'); for (const x of [5, 15, 25]) { p.R('#ffd75e', x - 1, 14, 9, 10); p.R('#ffe09a', x, 15, 7, 8); p.R('#d8707a', x, 15, 2, 5); p.R('#d8707a', x + 5, 15, 2, 5); p.R('#fbf6ec', x, 21, 7, 2); p.R('#7a4a5a', x + 3, 18, 2, 3); } },
  wood: p => { box(p, 25, '#7a5444', null); for (let j = 0; j < 4; j++) for (let k = 0; k < 7 - j; k++) { const x = 5 + k * 4.4 + j * 2.2, y = 22 - j * 4; p.E('#6a4038', x, y, 2.6, 2.6); p.E('#eac088', x, y, 1.9, 1.9); p.R('#a87850', x, y, 1, 1); } p.R(SNOW, 10, 6, 16, 2); },
  tea: p => { box(p, 25, '#3a8a7a', '#ffd75e'); p.R('#c8902a', 14, 20, 9, 5); p.E('#e8a830', 18.5, 14, 7, 7); p.E('#ffe08a', 16, 12, 2, 4); p.R('#c8902a', 16, 4, 5, 4); p.R('#ffd75e', 14, 7, 9, 1); p.R('#c8902a', 25, 15, 4, 2); p.R('#fbf6ec', 28, 20, 5, 4); p.R('#fbf6ec', 4, 20, 5, 4); p.R('#d8443c', 4, 21, 5, 1); },
};
export const EXTRA = ['circus', 'dining', 'wood', 'tea'];
function train(S) {
  engine(S); for (const k in WAGONS) wagon(S, k, WAGONS[k]);
  canvasTex(S, 'ex_tender', TEND, 40, (p, w, h) => { const { R } = p; R('#2c7a50', 1, 14, w - 2, 17); R('#58b07c', 1, 14, w - 2, 2); R('#1a5040', w - 6, 14, 5, 17); R('#ffd75e', 4, 18, w - 8, 1); R('#ffd75e', 4, 27, w - 8, 1); for (let k = 0; k < 26; k++) { const x = 3 + hash(k, 5) * 24, y = 13 - hash(k, 6) * 5 * (1 - Math.abs(x - 15) / 17); p.E('#1c1830', x, y, 3, 2.4); p.R('#5a5478', x - 1, y - 1, 2, 1); } ink(p, w, 31); R(LINE, 0, 30, w, 5); R('#d8443c', 1, 31, w - 2, 2); for (const x of [7, w - 8]) { p.E(LINE, x, h - 5, 5, 5); p.E('#c8c4d8', x, h - 5, 4, 4); p.E('#d8443c', x, h - 5, 2.8, 2.8); p.E('#ffd75e', x, h - 5, 1, 1); } });
  canvasTex(S, 'ex_beam', 150, 56, p => { for (let x = 0; x < 150; x += 2) { const h = 5 + x * 0.32; for (let q = 1; q < 4; q++) p.A('#ffe8a0', 0.17 * (1 - x / 150), x, 20 + x * 0.05 - h * q / 6, 2, h * q / 3); } });
  canvasTex(S, 'ex_glow', 48, 48, p => { for (let k = 8; k > 0; k--) p.E('#ffb04a', 24, 24, k * 3, k * 3, 0.09); });
  canvasTex(S, 'ex_steam', 30, 30, p => { p.E('#b8c4e0', 16, 17, 12, 11); p.E('#dce4f4', 14, 15, 11.5, 11); p.E('#ffffff', 12, 12, 8.5, 8); p.E('#dce4f4', 21, 12, 5, 5); p.E('#ffffff', 20, 10, 4, 3.6); });
}

// ---------- animals ----------
function beasts(S) {
  const legs = (p, xs, y, f, col, n = 7) => xs.forEach((x, k) => { const o = f ? (k % 2 ? 2 : -2) : 0; seg(p, col, x, y, x + o, y + n - (f && k % 2 ? 2 : 0), 2, 1); });
  for (const f of [0, 1]) {
    inked(S, 'ex_deer' + f, 36, 38, p => { const { E, R } = p; legs(p, [9, 12, 21, 24], 26, f, '#5a3c38', 10); E('#8a6048', 17, 23, 10, 5.5); E('#b08460', 16, 21, 9, 3.4); E('#f0e4d4', 25, 21, 4, 5); R('#f4ece0', 6, 20, 3, 4); E('#8a6048', 28, 15, 3.6, 3.4); R('#a87c5c', 29, 15, 5, 3); R('#d8443c', 33, 15, 2, 2); R(LINE, 29, 14, 1, 1); R('#8a6048', 24, 12, 3, 2); for (const o of [0, 4]) { seg(p, '#d8c09a', 26 + o * 0.5, 12, 21 + o, 5); seg(p, '#d8c09a', 21 + o, 5, 23 + o, 1); seg(p, '#d8c09a', 24 + o, 8, 28 + o, 3); } });
    inked(S, 'ex_cow' + f, 38, 28, p => { const { E, R } = p; legs(p, [8, 12, 23, 27], 19, f, '#e8dcd4', 8); R('#fbf6f0', 6, 9, 24, 11); R('#d8ccd4', 6, 17, 24, 3); E('#8a4a3c', 13, 12, 5, 3.6); E('#8a4a3c', 24, 14, 4, 4); R('#f0a8a8', 20, 19, 5, 2); E('#8a4a3c', 32, 9, 4, 4.4); R('#fbf6f0', 32, 7, 3, 7); R('#f0b8a8', 32, 12, 5, 3); R(LINE, 33, 8, 1, 1); R('#f4e8c8', 28, 3, 1, 3); R('#f4e8c8', 34, 3, 1, 3); R('#e8b030', 29, 14, 3, 3); seg(p, '#fbf6f0', 5, 10, 3, 17); });
    inked(S, 'ex_bear' + f, 42, 30, p => { const { E, R } = p; legs(p, [9, 14, 25, 29], 21, f, '#4a2f30', 7); for (const x of [9, 14, 25, 29]) R('#4a2f30', x - 1, 20, 4, 5); E('#6a4238', 19, 16, 14, 8.6); E('#8a5a48', 17, 12.5, 11, 4.6); E('#6a4238', 33, 13, 6, 5.6); R('#8a5a48', 28, 7, 4, 4); R('#c89878', 36, 13, 4, 4); R(LINE, 39, 13, 2, 2); R(LINE, 34, 11, 1, 1); });
  }
  // the bear, fast asleep on the rails
  inked(S, 'ex_nap', 42, 26, p => { const { E, R } = p; E('#6a4238', 18, 17, 15, 7.6); E('#8a5a48', 16, 13, 12, 4.6); E('#6a4238', 31, 18, 7, 6); R('#8a5a48', 26, 11, 4, 4); R('#c89878', 34, 18, 5, 4); R(LINE, 38, 18, 2, 2); R(LINE, 31, 17, 3, 1); E('#4a2f30', 27, 23, 5, 2.4); for (let k = 0; k < 5; k++) R(SNOW, 8 + k * 4, 9 + (k % 2), 3, 1); });
  for (const f of [0, 1]) inked(S, 'ex_wolf' + f, 22, 20, p => { const { E, R } = p; for (const x of [4, 7, 12, 14]) R('#3c4468', x, 13, 2, 6); E('#5a648c', 9, 11, 6.5, 4); R('#8a94b8', 4, 8, 10, 2); seg(p, '#5a648c', 3, 10, 1, 15, 2); if (f) { seg(p, '#5a648c', 14, 9, 17, 4, 4); R('#8a94b8', 17, 2, 3, 2); R('#5a648c', 14, 4, 2, 2); } else { E('#5a648c', 16, 8, 3.6, 3); R('#8a94b8', 18, 8, 3, 2); R('#5a648c', 14, 4, 2, 3); R('#ffe08a', 17, 7, 1, 1); } }, '#1c2044');
  // three horses and a sleigh, racing the train
  for (const f of [0, 1]) inked(S, 'ex_troika' + f, 68, 30, p => { const { E, R, P } = p; const horse = (x, y, c) => { legs(p, [x + 2, x + 5, x + 13, x + 16], y + 9, f, sh(c, -1), 8); E(c, x + 9, y + 7, 8.5, 4); P(c, [[x + 13, y + 7], [x + 18, y - 3], [x + 22, y - 1], [x + 19, y + 8]]); R(c, x + 20, y - 3, 6, 4); R(sh(c, -1.6), x + 14, y - 3, 3, 7); seg(p, sh(c, -1.6), x + 1, y + 5, x - 3, y + 9, 2); }; horse(36, 9, '#e8dcd0'); horse(39, 11, '#8a5040'); seg(p, '#d8443c', 46, 8, 52, 2, 2); seg(p, '#d8443c', 52, 2, 58, 9, 2); R('#ffd75e', 52, 4, 2, 2); seg(p, '#5a3a40', 26, 19, 48, 17); P('#d8443c', [[4, 13], [9, 22], [26, 22], [29, 15], [22, 17], [12, 17]]); R('#ffd75e', 8, 19, 19, 1); seg(p, '#5a3a40', 5, 27, 29, 27, 1); seg(p, '#5a3a40', 29, 27, 32, 23); for (const x of [11, 23]) R('#5a3a40', x, 22, 1, 5); R('#3a5a98', 11, 9, 6, 8); E('#f0c09a', 14, 7, 2.4, 2.6); R('#6a4a40', 11, 3, 6, 3); R('#7a3a5a', 19, 10, 5, 7); E('#f0c09a', 21.5, 8, 2.2, 2.4); P('#e8b030', [[18, 9], [21, 4], [25, 9]]); });
  for (const f of [0, 1]) canvasTex(S, 'ex_gull' + f, 12, 7, p => { p.R('#ffffff', 5, 3, 3, 2); if (f) { seg(p, '#ffffff', 5, 3, 1, 0); seg(p, '#dfe6f4', 7, 3, 11, 0); } else { seg(p, '#ffffff', 5, 3, 1, 5); seg(p, '#dfe6f4', 7, 3, 11, 5); } });
}

// ---------- stations ----------
export const FOLK = { ex_f0: { skin: 'fair', robe: '#b8343c', hat: 'scarf', hatCol: '#f4d03f', trim: '#f4f1e8' }, ex_f1: { skin: 'fair', robe: '#3a5a98', hat: 'fur', beard: '#8a5a36', sash: '#d8443c' }, ex_f2: { skin: 'fair', robe: '#6a4a3a', hat: 'fur', moustache: '#3a2a22', collar: '#e8dcc8' }, ex_f3: { skin: 'pale', robe: '#2f8a6a', hat: 'scarf', hatCol: '#e87a9a', trim: '#f4d03f' }, ex_f4: { skin: 'tan', robe: '#8a4a7a', hat: 'fur', beard: '#d8d8d8' }, ex_f5: { skin: 'fair', robe: '#c8803a', hat: 'scarf', hatCol: '#f4f1e8', trim: '#3a78c8' } };
function stations(S) {
  [['#c8864c', '#4a98dc', '#3a8a68'], ['#d8a050', '#f2f4fa', '#b8443c'], ['#8ab8a8', '#fbf6ec', '#4a5a98']].forEach(([wall, trim, rf], i) => lamps(S, 'ex_st' + i, 176, 70, (p, lit) => {
    const { R, P, E } = p, B = 64, L = sh(wall, 0.9), D = sh(wall, -0.8), hs = (x, w, h) => { R(LINE, x - 1, B - h - 1, w + 2, h + 1); R(wall, x, B - h, w, h); for (let j = 0; j < h; j += 4) { R(L, x, B - h + j, w, 1); R(D, x, B - h + j + 3, w, 1); } R(D, x + w - 6, B - h, 6, h); }, win = (x, y, w = 8, h = 11) => { R(trim, x - 2, y - 2, w + 4, h + 4); P(trim, [[x - 3, y - 1], [x + w / 2, y - 7], [x + w + 3, y - 1]]); R('#ffd890', x, y, w, h); R('#e89a4a', x, y + h * 0.6, w, h * 0.4); R('#6a4048', x + w / 2, y, 1, h); R('#6a4048', x, y + 4, w, 1); lit(x, y, w, h); }, rfs = (x, w, y, h) => { P(LINE, [[x - 6, y + 1], [x + w / 2, y - h - 2], [x + w + 6, y + 1]]); P(rf, [[x - 4, y], [x + w / 2, y - h], [x + w + 4, y]]); for (let j = 0; j < h * 0.72; j++) { const q = (w / 2 + 4) * j / h; R(SNOW, x + w / 2 - q, y - h + j, q * 1.3, 1); R(SHADE, x + w / 2 + q * 0.3, y - h + j, q * 0.6, 1); } for (let k = x - 4; k < x + w + 4; k += 4) R(trim, k, y, 2, 3); };
    hs(8, 48, 26); hs(116, 48, 26); rfs(8, 48, B - 26, 14); rfs(116, 48, B - 26, 14); hs(54, 64, 32); rfs(54, 64, B - 32, 24); for (const x of [16, 34, 124, 142]) win(x, B - 20); for (const x of [62, 102]) win(x, B - 24); R(LINE, 78, B - 25, 16, 25); R(trim, 79, B - 24, 14, 24); R('#7a4438', 81, B - 21, 10, 21); R('#ffd890', 83, B - 19, 6, 7); lit(83, B - 19, 6, 7);
    E(LINE, 86, B - 39, 7, 7); E('#fbf6ec', 86, B - 39, 5.6, 5.6); seg(p, LINE, 86, B - 39, 86, B - 43); seg(p, LINE, 86, B - 39, 89, B - 38); R('#8a6048', 0, B, 176, 5); R('#c8a07a', 0, B, 176, 1); for (let x = 3; x < 176; x += 9) R('#5a3a40', x, B + 1, 1, 4); R(SNOW, 0, B - 1, 5, 2); R(SNOW, 168, B - 1, 8, 2);
  }));
  for (const k in FOLK) makePerson(S, k, FOLK[k]);
  inked(S, 'ex_gate', 134, 112, p => { const { R } = p; for (const x of [5, 123]) { for (let y = 12; y < 109; y++) { const c = Math.floor(y / 8) % 2 ? '#d8443c' : '#fbf6ec'; R(c, x, y, 6, 1); R(sh(c, -0.9), x + 4, y, 2, 1); } R(SNOW, x - 3, 105, 12, 5); R('#ffd75e', x + 1, 5, 4, 5); } R('#7a4a48', 2, 11, 130, 4); R('#b07860', 2, 11, 130, 1); R(SNOW, 3, 8, 128, 3); });
  // the boards: plain, glowing, right, wrong
  [['#fff4dc', '#8a5a44'], ['#ffe27a', '#d87a1c'], ['#c4f4b0', '#2a8a48'], ['#ffc4b4', '#b8343c']].forEach(([c, d], i) => canvasTex(S, 'ex_board' + i, 120, 28, p => { const { R } = p; R(LINE, 0, 1, 120, 26); R(LINE, 1, 0, 118, 28); R(d, 1, 1, 118, 26); R(c, 3, 3, 114, 22); R('#ffffff', 3, 3, 114, 1); R(sh(c, -0.4), 3, 23, 114, 2); }));
  canvasTex(S, 'ex_pick', 128, 36, p => { const { R } = p, r = (o, col, t) => { R(col, o, o, 128 - o * 2, t); R(col, o, 36 - o - t, 128 - o * 2, t); R(col, o, o, t, 36 - o * 2); R(col, 128 - o - t, o, t, 36 - o * 2); }; r(0, LINE, 4); r(1, '#4adcff', 2); });
  canvasTex(S, 'ex_halo', 150, 54, p => { for (let k = 7; k > 0; k--) p.E('#ffc83a', 75, 27, 46 + k * 4, 9 + k * 2.5, 0.12); });
  canvasTex(S, 'ex_note', 452, 31, p => { const { R } = p; R(LINE, 1, 0, 450, 31); R(LINE, 0, 1, 452, 29); R('#fff4dc', 1, 1, 450, 29); R('#ffffff', 1, 1, 450, 1); R('#e0c8a0', 1, 28, 450, 2); });
}
// a small picture for each answer
const IC = {
  Witte: p => { p.E('#c8902a', 10, 13, 7, 6); p.E('#ffd75e', 9, 12, 6, 5); p.R('#8a5444', 7, 4, 6, 4); p.R('#8a5a2a', 9, 9, 2, 7); p.R('#8a5a2a', 7, 10, 6, 1); p.R('#8a5a2a', 7, 14, 6, 1); },
  Lenin: p => { p.R('#8a6048', 4, 2, 2, 17); p.P('#d8342c', [[6, 2], [18, 4], [15, 8], [18, 12], [6, 11]]); p.R('#ff8a70', 6, 3, 9, 1); },
  Bakunin: p => { p.P('#ffd75e', [[3, 14], [1, 5], [6, 10], [8, 4], [9, 14]]); p.P('#ffd75e', [[11, 16], [13, 6], [15, 11], [19, 7], [18, 17]]); p.R('#c8902a', 3, 13, 6, 3); p.R('#c8902a', 11, 15, 7, 3); },
  Duma: p => { p.P('#fbf6ec', [[1, 9], [10, 3], [19, 9]]); p.R('#fbf6ec', 2, 9, 16, 9); for (const x of [4, 8, 12, 16]) p.R('#8a84b0', x, 10, 1, 7); p.R('#c8a060', 1, 17, 18, 2); p.R('#4a98dc', 9, 5, 2, 2); },
  Zemstvos: p => { p.R('#c87848', 3, 9, 14, 9); p.P('#b8443c', [[1, 10], [10, 3], [19, 10]]); p.R('#fff4d8', 8, 12, 4, 6); p.R('#ffd75e', 9, 5, 2, 3); p.R('#ffe09a', 4, 12, 3, 3); p.R('#ffe09a', 13, 12, 3, 3); },
  Kulaks: p => { for (const x of [5, 10, 15]) { p.R('#c8902a', x, 7, 1, 12); for (let k = 0; k < 4; k++) { p.R('#ffd75e', x - 2, 3 + k * 3, 2, 2); p.R('#e8a830', x + 1, 3 + k * 3, 2, 2); } } p.R('#d8443c', 4, 14, 13, 2); },
  Intelligentsia: p => { p.P('#fbf6ec', [[1, 6], [10, 8], [10, 18], [1, 16]]); p.P('#dcd4e4', [[19, 6], [10, 8], [10, 18], [19, 16]]); for (const y of [9, 12]) { p.R('#8a84b0', 3, y, 5, 1); p.R('#8a84b0', 12, y, 5, 1); } p.R('#8a4a88', 1, 17, 18, 2); },
  Pogroms: p => { p.R('#fbf6ec', 8, 9, 4, 9); p.R('#c8bcd0', 11, 9, 1, 9); p.E('#ff9a3a', 10, 5, 2, 3.4); p.E('#fff0b0', 10, 6, 1, 1.8); p.R('#8a6048', 5, 17, 10, 2); },
  'Trans-Siberian': p => { p.R('#2c7a50', 6, 8, 10, 6); p.R('#58b07c', 6, 8, 10, 2); p.R('#2c7a50', 2, 5, 5, 9); p.R('#ffe09a', 3, 7, 3, 3); p.R('#3c3650', 13, 3, 3, 5); p.R('#d8443c', 2, 14, 16, 2); for (const x of [5, 10, 15]) p.E('#3c3650', x, 17, 2, 2); },
  Stolypin: p => { p.P('#58a848', [[1, 18], [5, 8], [15, 8], [19, 18]]); for (const x of [-3, 0, 3]) seg(p, '#8a5a34', 10 + x, 9, 10 + x * 2.4, 17); p.R('#fbf6ec', 6, 1, 8, 7); p.R('#d8443c', 11, 5, 2, 2); p.R('#8a84b0', 7, 3, 5, 1); },
  Pavlov: p => { p.E('#d8a060', 9, 11, 6, 6); p.R('#8a5a3c', 2, 6, 4, 8); p.R('#8a5a3c', 12, 6, 3, 7); p.R(LINE, 7, 9, 1, 2); p.R(LINE, 11, 9, 1, 2); p.R(LINE, 8, 13, 3, 2); p.E('#ffd75e', 17, 5, 2.4, 3); },
  Tchaikovsky: p => { p.R('#5a3a88', 7, 3, 2, 13); p.R('#5a3a88', 15, 2, 2, 12); p.R('#5a3a88', 7, 2, 10, 3); p.E('#5a3a88', 5.5, 16, 3.4, 2.6); p.E('#5a3a88', 13.5, 14, 3.4, 2.6); },
};
const icons = S => { for (const k in IC) inked(S, 'ex_i_' + k, 21, 21, IC[k]); };

// ---------- story pages and the first picture ----------
const frame = (p, w, h) => { const { R } = p; R(LINE, 0, 0, w, 2); R(LINE, 0, h - 2, w, 2); R(LINE, 0, 0, 2, h); R(LINE, w - 2, 0, 2, h); };
const from = (S, p, key, sx, sy, w, h, x, y, k = 1) => { p.c.imageSmoothingEnabled = false; p.c.drawImage(S.textures.get(key).getSourceImage(), sx, sy, w, h, x, y, w * k, h * k); };
const lay = (S, p, kind, i, name, sx, w, x, bottom) => { const D = { far: FAR, mid: MID, near: NEAR }[kind], k = `ex_${kind}_${name}`; row(S, kind, name); from(S, p, k, sx, 0, w, D.h, x, bottom - D.h); };
const engineOn = (S, p, x, y) => { engine(S); from(S, p, 'ex_run1', 0, 0, 82, 52, x, y - 50); from(S, p, 'ex_cab', 0, 0, 16, 16, x + 5, y - 37); from(S, p, 'ex_loco', 0, 0, 82, 52, x, y - 50); };
export function pageTex(S, i) {
  return canvasTex(S, 'ex_page' + i, 120, 96, (p, W, H) => {
    const { R, E, A } = p, r = rng(70 + i); from(S, p, skyTex(S, [0, 1, 3, 2][i]), 60, 50, 120, 96, 0, 0);
    if (i === 0) { lay(S, p, 'far', 0, 'urals', 130, 120, 0, 70); lay(S, p, 'mid', 0, 'woods', 100, 120, 0, 94); R('#e4ecfc', 0, 74, W, 22); R('#2c2438', 0, 86, W, 2); for (let x = 0; x < W; x += 8) R('#6e4c48', x, 88, 4, 2); engineOn(S, p, 22, 86); for (const [x, y, q] of [[86, 27, 7], [70, 20, 10], [50, 15, 12], [26, 13, 13]]) { E('#c8d2ea', x, y + 2, q, q * 0.7); E('#ffffff', x - 1, y, q * 0.9, q * 0.6); } }
    if (i === 1) { lay(S, p, 'mid', 0, 'woods', 200, 120, 0, 92); R('#f0f5ff', 0, 78, W, 18); lay(S, p, 'near', 0, 'izba', 36, 84, 34, 90); for (const [k, x] of [['ex_f1', 14], ['ex_f0', 30]]) { makePerson(S, k, FOLK[k]); const im = S.textures.get(k).getSourceImage(); A('#8ea6d8', 0.6, x - im.width / 2, 91, im.width, 2); from(S, p, k, 0, 0, im.width, im.height, Math.round(x - im.width / 2), 92 - im.height); } }
    if (i === 2) { R('#2a2448', 0, 0, W, H); R('#3a3260', 0, 0, W, 4); R('#6a4a44', 28, 8, 64, 62); from(S, p, 'ex_sky3', 60, 60, 56, 54, 32, 12); for (let k = 0; k < 34; k++) R('#ffffff', 33 + r() * 54, 13 + r() * 52, 1 + (k % 3 === 0), 1); R(SNOW, 32, 60, 56, 6); R('#8a6450', 58, 10, 4, 58); R('#8a6450', 30, 36, 60, 3); R('#a87c60', 22, 69, 76, 6); R('#6a4a44', 22, 75, 76, 2); for (let k = 7; k > 0; k--) E('#ffb04a', 74, 50, k * 6, k * 6, 0.06); R('#fbf6ec', 71, 54, 6, 15); R('#c8bcd0', 75, 54, 2, 15); E('#ff9a3a', 74, 48, 2.6, 5); E('#fff0b0', 74, 49, 1.3, 3); R('#8a4a88', 34, 64, 22, 5); R('#fbf6ec', 35, 62, 20, 3); }
    if (i === 3) { lay(S, p, 'far', 0, 'moscow', 96, 120, 0, 74); R('#e4d4e0', 0, 68, W, 28); R('#c0a8c8', 0, 68, W, 2); const K = Object.keys(FOLK); for (let q = 0; q < 3; q++) for (let k = 0; k < 7; k++) { const n = K[(k * 2 + q) % 6]; makePerson(S, n, FOLK[n]); const im = S.textures.get(n).getSourceImage(); from(S, p, n, 0, 0, im.width, im.height, Math.round(6 + k * 17 + (q % 2) * 8 - im.width / 2), 78 + q * 8 - im.height + 2); } for (const [x, w] of [[14, 40], [68, 36]]) { R('#5a3a34', x, 30, 2, 28); R('#5a3a34', x + w - 2, 30, 2, 28); R(LINE, x - 1, 27, w + 2, 14); R('#d8443c', x, 28, w, 12); R('#ff8a70', x, 28, w, 1); for (let q = 0; q < 5; q++) R('#fff4d8', x + 4 + q * 7, 33, 5, 2); } }
    frame(p, W, H);
  });
}
export function titleTex(S) {
  return canvasTex(S, 'ex_title', 480, 270, p => {
    const { R, E } = p, r = rng(81); from(S, p, skyTex(S, 0), 0, 0, 480, 160, 0, 0); lay(S, p, 'far', 0, 'moscow', 0, 470, 0, FAR.y + 14); lay(S, p, 'mid', 0, 'woods', 0, 480, 0, MID.y + 10); for (let y = 150; y < 270; y++) R(mixc('#ffffff', '#c4d2f0', (y - 150) / 120), 0, y, 480, 1);
    for (let k = 0; k < 120; k++) R(r() < 0.5 ? '#d4e0f6' : '#ffffff', r() * 480, 156 + r() * 110, 10 + r() * 26, 1 + r() * 2); R('#8ea4d4', 0, 246, 480, 14); for (let x = 0; x < 480; x += 16) R('#6e4c48', x, 249, 7, 11); for (const y of [251, 257]) { R('#2c2438', 0, y + 1, 480, 2); R('#e4ecff', 0, y, 480, 1); }
    for (const x of [18, 44, 430, 462]) birch(p, x, 244, 110 + r() * 40, r, 6); void E;
  });
}

// ---------- everything, in small bites ----------
function row(S, kind, name) { const D = { far: FAR, mid: MID, near: NEAR }[kind], T = { far: FARS, mid: MIDS, near: NEARS }[kind], key = `ex_${kind}_${name}`; if (!S.textures.exists(key)) lamps(S, key, CW, D.h, (p, lit) => T[name](p, lit)); return key; }
export const BITES = [S => { for (let i = 1; i < 5; i++) skyTex(S, i); }, aurora, railway, lineside, drift, train, beasts, stations, icons,
  ...Object.keys(FARS).map(n => S => row(S, 'far', n)), ...Object.keys(MIDS).map(n => S => row(S, 'mid', n)), ...Object.keys(NEARS).map(n => S => row(S, 'near', n))];
export const paintAll = S => { skyTex(S, 0); BITES.forEach(f => f(S)); };

// Bakes the pictures of Taxis of Paris into sheets (run tools/shots/taxibake.mjs). Every size of every thing is drawn on its own pixel grid,
// never shrunk, so all pixels stay the size of the hero's.
import { painter, mixc, rng } from '../../src/fight/paint.js';
import { sky, eiffel, front, side, tree, lamp, soldier, farTaxi, sx, sy, VX, HY, F, EYE, N } from './taxikit.js';
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingEnabled = false; return [c, painter(x), x]; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), memo = new Map(), tint = (c, h, t) => { if (!t || c[0] !== '#') return c; const k = c + h + t; if (!memo.has(k)) memo.set(k, mixc(c, h, t)); return memo.get(k); };
// a painter that draws bigger or smaller and lets far things sink into the haze
const lens = (p, k, ox, oy, haze = 0, H = '#3c5f8c') => ({
  R: (c, x, y, w = 1, h = 1) => { const X = Math.round(ox + x * k), Y = Math.round(oy + y * k); p.R(tint(c, H, haze), X, Y, Math.max(1, Math.round(ox + (x + w) * k) - X), Math.max(1, Math.round(oy + (y + h) * k) - Y)); },
  E: (c, x, y, a, b, al) => p.E(tint(c, H, haze), ox + x * k, oy + y * k, a * k, b * k, al), P: (c, pts, al) => p.P(tint(c, H, haze), pts.map(([x, y]) => [ox + x * k, oy + y * k]), al), A: p.A, c: p.c });
const haze = Y => clamp(Math.round((Y - 34) / 90 * 6) / 6, 0, 1) * 0.62, plain = (p, Y, H) => lens(p, 1, 0, 0, haze(Y), H);
const LEFT = { left: true, lit: [21, 10, 32], chim: [18, 74], dark: '#122038', wood: '#24504c', hi: '#5c9880', a: ['#7cb49c', '#3c7c70', '#24504c'], b: ['#7cb49c', '#3c7c70', '#24504c'] };
const RIGHT = { left: false, open: true, lit: [20, 12, 31], chim: [396, 448], dark: '#3a1c34', wood: '#7c2c3c', hi: '#e07868', a: ['#ffb09c', '#d84848', '#8c2c44'], b: ['#fff8e4', '#e8d4c0', '#a88c98'] };

// ---------- the city: 32 meters of street that repeats, seen from 64 places ----------
export const BLOCK = 32, CITY = 64, TOP = 226;
function city(p, off) {
  for (let k = 4; k >= -1; k--) { const Y = k * BLOCK - off, h = haze(Y + 6);
    if (Y > 13 && Y < 130) { const q = 30 / Y, L = lens(p, q, VX - 240 * q, HY - 128 * q, h || 0.1); front(L, -40, 108, 7, LEFT); front(L, 372, 520, 9, RIGHT); if (Y < 60) for (let j = 0; j < 9; j += 3) for (let i = 0; i < 6; i++) L.R(j < 5 ? '#e09858' : '#a86050', 384 + i * 22 + (j * 5) % 7, 165 + j, 12 - j, 1); }
    if (Y + 20 > 9 && Y < 125) { side(plain(p, Y + 8), -1, 11, Y, Y + 20, 3, 5, 5, [12, 3, 21]); side(plain(p, Y + 8), 1, 11, Y, Y + 20, 3, 5, 6, [1, 14, 22]); }
    for (const d of [26, 23, 10, 7]) { const y = Y + d; if (y < 9.4 || y > 100) continue; if (d === 26 || d === 10) for (const s of [-1, 1]) { tree(plain(p, y), s * 8.8, y, 0.95, 31 + s); } else for (const s of [-1, 1]) { const q = 30 / y, x = sx(s * 7.4, y), b = sy(0.16, y); for (let i = 1; i < 16 * q; i += 2) { const w = (5 + (i * 7) % 5) * q * (1 - i / (22 * q)); if (y < 60 && (i * 5) % 7 > 1) p.R(i < 5 * q ? '#ffd080' : i < 10 * q ? '#a86050' : '#54385c', x - w + ((i * 3) % 5 - 2) * q, b + i, w * 2, 1); } lamp(plain(p, y), s * 7.4, y); } }
  }
}
// ---------- the wet road: four meters of stones that repeat, seen from 16 places ----------
export const STONES = 4, ROADS = 16, ROADH = 140;
const hash = (a, b) => { const t = Math.sin(a * 127.1 + b * 311.7) * 43758.5; return t - Math.floor(t); }, X = (d, y) => VX + d * (y - HY) / EYE;
function ground(p, C, k, w) { const { R } = p; for (let y = 130; y < 270; y++) { const a = Math.round(X(-w, y)), b = Math.round(X(w, y)), t = (y - HY) / 142, e = Math.max(1, Math.round(4 * t + 1)), g = Math.max(1, Math.round(3 * t)); R(C.side, 0, y, 480, 1); R(C.road, a, y, b - a, 1); if (k) { R(N[5], a - e, y, e, 1); R(N[5], b, y, e, 1); R(N[0], a, y, g, 1); R(N[0], b - g, y, g, 1); } } }
function road(p, off) {
  const { R } = p; ground(p, { side: N[2], road: '#18244c' }, 1, 6.5);
  for (let i = 60; i > 0; i--) { const Y0 = i - off, Y1 = Y0 + 1; if (Y0 < 6.5 || Y0 > 40) continue; const ya = sy(0, Y1), yb = sy(0, Y0), h = yb - ya, m = (ya + yb) / 2, id = ((i % 4) + 4) % 4; if (h < 2) continue;
    for (let j = -11; j < 11; j++) { const d = (j + (id % 2) * 0.5) * 0.62; if (d < -6.2 || d > 5.6) continue; const a = Math.round(X(d, m)), b = Math.round(X(d + 0.62, m)), q = hash(id, j); if (q < 0.5) R('#223262', a + 1, ya + 1, b - a - 1, h - 1); if (q < 0.17) R('#344c80', a + 1, ya + 1, b - a - 2, 1); if (h > 4) { R('#0e1636', a + 1, yb - 1, b - a - 1, 1); R('#0e1636', a, ya + 1, 1, h - 2); } }
    if (id % 2 === 0) { const t = h > 8 ? 2 : 1; R(N[1], 0, ya, Math.max(0, X(-7, ya)), t); R(N[1], X(7, ya), ya, 480, t); } }
  for (const s of [-1, 1]) for (const d of [8.6, 10.6, 12.8]) for (let y = 150; y < 270; y++) { const x = X(s * d, y); if (x > 0 && x < 480) R(N[1], x, y); }
}
// ---------- out of the city: poplars and wheat at sunrise ----------
export const ROW = 16, FIELDS = 32;
function poplar(p, X0, Y, seed) { const { R, E } = p, s = 30 / Y, x = sx(X0, Y), y = sy(0, Y), r = rng(seed), C = X0 < 0 ? ['#3c2850', '#5c3c64', '#94586c', '#f0a070'] : ['#3c2850', '#5c3c64', '#94586c', '#f0a070'], l = X0 < 0 ? 1 : -1; E('#8c5868', x - l * 14 * s, y, 22 * s, 2.4 * s); R(C[0], x - 2 * s, y - 24 * s, 4 * s, 24 * s); R(C[3], x + (l > 0 ? s : -2 * s), y - 24 * s, Math.max(1, s), 24 * s);
  for (let i = 0; i < 34; i++) { const t = i / 33, w = Math.sin(Math.pow(t, 0.75) * 3.1) * 11 + 1, a = (r() - 0.5) * w * 1.3, b = -18 - t * 92, c = 3.6 + r() * 2.6; E(C[0], x + (a - l) * s, y + (b + 1.5) * s, (c + 1.4) * s, (c + 2.4) * s); E(C[1], x + a * s, y + b * s, c * s, (c + 1) * s); if (a * l > -2) { E(C[2], x + (a + l * 1.6) * s, y + (b - 1) * s, c * 0.62 * s, c * 0.8 * s); if (a * l > 1) R(C[3], x + (a + l * c * 0.8) * s, y + (b - 2) * s, Math.max(1, 1.4 * s), Math.max(1, 4 * s)); } } }
function field(p, off) { for (let k = 7; k >= 0; k--) { const Y = k * ROW - off; for (const s of [-1, 1]) { const y = Y + (s > 0 ? 4 : 0); if (y > 10 && y < 110) poplar(lens(p, 1, 0, 0, haze(y), '#e8a888'), s * 8.4, y, 5 + s); } for (const d of [12, 4]) { const y = Y + d; if (y > 9.4 && y < 60) for (const s of [-1, 1]) { const q = 30 / y, x = sx(s * 7, y), b = sy(0, y); p.R('#4c3048', x - q, b - 13 * q, Math.max(1, 2.4 * q), 13 * q); p.R('#f0b080', x - q, b - 13 * q, Math.max(1, 2.4 * q), 1); } } } }
function dirt(p, off) {
  const { R } = p; ground(p, { side: '#c88058', road: '#a87068' }, 0, 6.2); for (let y = 130; y < 270; y++) { const t = (y - HY) / 142; for (const s of [-1, 1]) { const a = X(s * 6.2, y), e = Math.max(1, 9 * t); R('#8c5868', s < 0 ? a - e : a, y, e, 1); for (const d of [1.1, 3.3]) { const w = Math.max(1, 0.45 * 48 * t); R('#8c5868', X(s * d, y) - w / 2, y, w, 1); } } }
  for (let i = 60; i > 0; i--) { const Y = i - off; if (Y < 6.8 || Y > 50) continue; const y = sy(0, Y), id = i % 4, h = Math.max(1, Math.round(14 / Y)); for (let j = -24; j < 24; j++) { const d = j * 0.9 + hash(id, j) * 0.7, q = hash(j, id + 9); if (Math.abs(d) > 6.7) { const x = X(d, y); if (x < -6 || x > 486) continue; const g = Math.max(1, Math.round(20 / Y)); R(q < 0.4 ? '#f0b068' : q < 0.7 ? '#a86458' : '#e09860', x, y - g * 2, g, g * 2 + 1); if (q < 0.25) R('#ffdc94', x, y - g * 2, g, 1); } else if (q < 0.26) R(q < 0.12 ? '#c88c78' : '#8c5868', X(d, y), y, Math.max(1, 0.4 * F / Y), h); } }
}
// ---------- skies ----------
export function nightSky(p) { const { R } = p; sky(p); eiffel(p); for (let x = 0; x < 480; x++) { const h = 4 + Math.abs(Math.sin(x * 0.21) * 3 + Math.sin(x * 0.53) * 2.4); R('#1c3a60', x, 131 - h, 1, h + 12); R('#4c7c94', x, 131 - h); } }
export function dawnSky(p) {
  const { R, E } = p, C = ['#4c4880', '#7c5c94', '#b8708c', '#e88c80', '#ffb47c', '#ffd890', '#fff0b8']; for (let y = 0; y < 140; y++) { const q = Math.min(5.99, y / 130 * 6), i = Math.floor(q); R(mixc(C[i], C[i + 1], Math.round((q - i) * 5) / 5), 0, y, 480, 1); }
  for (const [x, y, w] of [[90, 34, 150], [150, 42, 90], [330, 26, 120], [400, 56, 150], [350, 64, 80], [60, 78, 110], [210, 70, 70]]) for (let i = 0; i < 6; i++) { const l = w * (1 - Math.abs(i - 2.5) / 4), o = ((i * 37 + w) % 13) - 6; R(i < 2 ? '#8c6494' : i < 4 ? '#d07c88' : '#ffc890', x - l / 2 + o, y + i, l, 1); }
  for (let i = 6; i > 0; i--) E('#ffe8a0', 240, 128, 40 + i * 13, 40 + i * 9, 0.08); for (let v = -42; v < 4; v++) { const h = Math.round(Math.sqrt(42 * 42 - v * v)); R(v < -20 ? '#fffbe0' : v < -6 ? '#fff4c0' : '#ffe898', 240 - h, 128 + v, h * 2, 1); }
  for (let x = 0; x < 480; x++) { const a = 9 + Math.sin(x * 0.017 + 1) * 6 + Math.sin(x * 0.041) * 3, b = 4 + Math.sin(x * 0.028 + 4) * 3 + Math.sin(x * 0.19) * 1; R('#d88c84', x, Math.round(131 - a), 1, 24); R('#b06c78', x, Math.round(132 - b), 1, 20); }
}
// ---------- the Marne: the whole line of taxis arrives ----------
export function marne(p) {
  const { R, E, c } = p; dawnSky(p); const im = c.getImageData(0, 60, 480, 80); c.putImageData(im, 0, 24); for (let y = 0; y < 26; y++) R(['#4c4880', '#64508c', '#7c5c94', '#9c6890'][Math.floor(y / 6.6)], 0, y, 480, 1);
  // hills, a village with a steeple, then the river with the sun on it
  for (let x = 0; x < 480; x++) { const a = 12 + Math.sin(x * 0.013 + 2) * 9 + Math.sin(x * 0.05) * 2, b = 5 + Math.sin(x * 0.02 + 5) * 4; R('#c07c84', x, Math.round(104 - a), 1, 40); R('#9c6078', x, Math.round(108 - b), 1, 30); R('#dc9484', x, Math.round(104 - a)); } for (const [x, w, h] of [[352, 13, 8], [367, 10, 10], [390, 14, 9], [406, 11, 7]]) { R('#74486c', x, 106 - h, w, h + 3); for (let i = 0; i < 5; i++) R('#b8606c', x - 1 + i, 106 - h - i, w + 2 - i * 2, 1); R('#ffd890', x + 3, 108 - h + 1, 2, 2); } R('#74486c', 381, 84, 7, 24); for (let i = 0; i < 11; i++) R('#5c3c64', 384 - Math.ceil(i / 3), 73 + i, Math.ceil(i / 3) * 2 + 1, 1);
  for (let y = 109; y < 131; y++) { const t = (y - 109) / 22; R(t < 0.15 ? '#74486c' : mixc('#f0a888', '#8c6494', Math.round(t * 5) / 5), 0, y, 480, 1); } const r = rng(4); for (let i = 0; i < 46; i++) { const y = 113 + Math.floor(r() * 17); R(r() < 0.5 ? '#ffd8a0' : '#b8788c', r() * 480, y, 6 + r() * 20, 1); } for (let y = 112; y < 131; y += 2) { const w = 16 + r() * 34; R('#fff4c0', 240 - w / 2 + r() * 8 - 4, y, w, 1); }
  // the near bank: wheat stubble in rows, and the road the taxis use
  R('#5c3c5c', 0, 131, 480, 2); for (let y = 133; y < 270; y++) { const t = (y - 133) / 137; R(['#d08c60', '#c88058', '#b87054', '#a86458', '#945858'][Math.min(4, Math.floor(t * 5))], 0, y, 480, 1); } for (let i = 0; i < 520; i++) { const y = 135 + Math.floor(Math.pow(r(), 1.3) * 132), k = 1 + (y - 133) / 50; if (y > 176 && y < 216) continue; R(r() < 0.5 ? '#f0b068' : r() < 0.5 ? '#ffd488' : '#8c5060', r() * 480, y, 1 + k, 1 + (r() < 0.4 ? 1 : 0)); }
  R('#945c60', 0, 180, 480, 34); R('#f0b880', 0, 179, 480, 1); R('#74485c', 0, 213, 480, 2); for (const y of [189, 191, 203, 205]) R('#7c4c5c', 0, y, 480, 1); for (let i = 0; i < 90; i++) R(r() < 0.5 ? '#b07868' : '#7c4c5c', r() * 480, 181 + r() * 31, 3 + r() * 7, 1); void E;
}
export function sideTaxi(p, x, y, turn) {
  const { R, E } = p, I = '#1c1020', B = (c, a, b, w, h) => { R(I, x + a - 1, y + b - 1, w + 2, h + 2); R(c, x + a, y + b, w, h); };
  B('#c83840', 2, -15, 62, 8); R('#ff8c70', x + 2, y - 15, 62, 1); R('#8c2438', x + 2, y - 9, 62, 2); B('#8c2438', 4, -34, 28, 19); R('#d85048', x + 4, y - 34, 28, 1); B('#ffd488', 7, -31, 10, 9); B('#ffd488', 20, -31, 9, 9); for (const a of [9, 21]) { R('#c89070', x + a, y - 26, 6, 4); R('#c83848', x + a, y - 30, 6, 3); R('#2c4888', x + a - 1, y - 23, 8, 1); } B('#30243c', 2, -37, 32, 2); R('#ffd8a0', x + 2, y - 37, 32, 1); B('#785848', 6, -43, 10, 5); B('#5c6450', 18, -42, 11, 4); R('#e8c8a0', x + 6, y - 43, 10, 1);
  B('#c83840', 46, -20, 17, 6); for (let i = 0; i < 5; i++) R('#e86058', x + 46 + i, y - 21 - (4 - i > 2 ? 1 : 0), 17 - i, 1); B('#ffe8b0', 64, -18, 3, 4); R(I, x + 40, y - 26, 1, 8); R(I, x + 37, y - 26, 5, 1); B('#2c4878', 34, -24, 5, 9); R('#f0c098', x + 35, y - 30, 5, 6); R('#30243c', x + 34, y - 32, 6, 3); R('#30243c', x + 39, y - 30, 3, 1);
  for (const w of [12, 54]) { E(I, x + w, y - 7, 8.6, 8.6); E('#b8a078', x + w, y - 7, 6.2, 6.2); E('#5c3848', x + w, y - 7, 5, 5); for (let i = 0; i < 4; i++) { const a = turn * 0.39 + i * 0.785; for (let q = -5; q <= 5; q++) R('#d8b888', x + w + Math.cos(a) * q, y - 7 + Math.sin(a) * q); } R(I, x + w - 1, y - 8, 2, 2); for (let i = -9; i < 10; i++) R('#8c2438', x + w + i, y - 17 + Math.round(i * i * 0.05), 1, 2); }
}
// ---------- things on the road, one picture for each distance ----------
const INK = '#080c1c';
function cart(p) { // from behind: a market cart heaped with cabbages and carrots, its driver in a blue smock. Pixels at 8 meters, ground at 0.
  const { R, E } = p, B = (c, x, y, w, h) => { R(INK, x - 1, y - 1, w + 2, h + 2); R(c, x, y, w, h); }, r = rng(4); for (let i = 4; i > 0; i--) E('#04081a', 0, -1, 40 + i * 4, 4 + i, 0.24);
  B('#5c4450', -8, -74, 16, 40); for (const s of [-1, 1]) { R(INK, s * 7 - 3, -86, 6, 10); R('#6c5460', s * 7 - 2, -85, 4, 9); }        // the horse in front: its back and ears
  for (const s of [-1, 1]) { const x = s < 0 ? -46 : 38; B('#6c4430', x, -52, 8, 52); R('#b88050', x + (s < 0 ? 7 : 0), -50, 1, 48); for (let y = -48; y < -2; y += 8) R('#3c2830', x + 1, y, 6, 1); B('#8c98a8', x + 2, -29, 4, 5); } B('#4c3038', -36, -26, 72, 4);
  E(INK, 0, -92, 13, 12); E('#3c5c94', 0, -84, 12, 14); R('#6c94c8', -11, -90, 2, 14); E('#d8a080', 0, -101, 6, 6); B('#2c2840', -8, -109, 16, 5); R('#5c5880', -8, -109, 16, 1);
  const V = []; for (let i = 0; i < 26; i++) { const a = (r() - 0.5) * 68; V.push([a, -56 - (1 - Math.abs(a) / 36) * 22 * r(), r() < 0.7]); } V.sort((a, b) => a[1] - b[1]); for (const [x, y, g] of V) { if (g) { E(INK, x, y, 8, 7.4); E('#2c6844', x, y, 7, 6.4); E('#5ca058', x - 1, y - 1.4, 5, 4.2); E('#b8d880', x - 1.4, y - 2.6, 2.4, 1.6); } else { E(INK, x, y, 6, 4.6); E('#e07830', x, y, 5, 3.6); R('#ffb868', x - 3, y - 2, 5, 1); R('#5ca058', x + 3, y - 4, 4, 2); } }
  B('#8c5c3c', -38, -55, 76, 27); for (const y of [-55, -46, -37]) { R('#c89060', -38, y, 76, 1); R('#5c3830', -38, y + 7, 76, 2); } for (const x of [-38, -14, 10, 34]) { R('#6c4430', x, -55, 4, 27); R('#d8a878', x, -55, 1, 27); } B('#ffcc70', -31, -24, 7, 9); R('#fff4c8', -29, -22, 3, 4); for (let i = 3; i > 0; i--) E('#ffb860', -28, -20, 5 + i * 5, 5 + i * 5, 0.12);
}
function hole(p) { const { R, E } = p, r = rng(9); E('#e0a078', 0, 0, 45, 15); E('#74485c', 0, 1, 41, 12.6); E('#3c2440', 0, 2, 34, 9.6); E('#241430', 0, 4, 26, 6.4); for (let i = 0; i < 26; i++) { const a = r() * 6.28, k = 1 + r() * 0.25; E('#5c3850', Math.cos(a) * 43 * k, Math.sin(a) * 14 * k, 2.4 + r() * 3, 2 + r() * 1.6); R('#ffc890', Math.cos(a) * 43 * k - 2, Math.sin(a) * 14 * k - 2, 3, 1); } }
// people who shout the news. who: 0 a newspaper boy, 1 a woman in a long dress, 2 a baker. arm: up or down
function person(p, who, arm) {
  const cells = new Map(), q = (c, a, b, w, h) => { for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) cells.set((a + i) + ',' + (b + j), c); }, S = '#f4cca4', D = '#d89c78', I = '#1c1828';
  const [m, l, d] = [['#b88848', '#e8c078', '#7c5838'], ['#8c4c8c', '#c480b8', '#5c2c64'], ['#d8d4d0', '#fff8ec', '#9c98a8']][who];
  if (who === 1) { for (let i = 0; i < 14; i++) { const w = 3 + Math.round(i * 0.3); q(m, -w, -14 + i, w * 2, 1); q(d, -w, -14 + i, 2, 1); q(l, w - 2, -14 + i, 1, 1); } } else { q('#3c4468', -3, -11, 3, 9); q('#5c6890', 1, -11, 3, 9); q(I, -3, -2, 4, 2); q(I, 1, -2, 5, 2); }
  q(m, -4, -24, 8, 13); q(d, -4, -24, 2, 13); q(l, 3, -23, 1, 11); if (who === 2) q('#fff8ec', -2, -16, 5, 10); if (who === 0) { q('#f0ece0', -7, -18, 6, 8); q('#8c98ac', -6, -16, 4, 1); q('#8c98ac', -6, -14, 4, 1); q(d, -4, -21, 3, 4); }
  if (arm) { q(m, 4, -26, 2, 4); q(l, 6, -32, 2, 7); q(S, 6, -35, 2, 3); if (who === 0) { q('#fff8ec', 4, -42, 8, 7); q(I, 5, -41, 6, 1); q('#8c98ac', 5, -39, 6, 1); q('#8c98ac', 5, -37, 4, 1); } } else { q(m, 4, -23, 2, 7); q(S, 5, -17, 2, 2); if (who === 0) { q('#fff8ec', 4, -25, 8, 7); q(I, 5, -24, 6, 1); q('#8c98ac', 5, -22, 6, 1); } }
  q(D, -1, -26, 4, 2); q(S, -2, -32, 6, 6); q(D, -2, -32, 2, 6); q(I, 2, -31, 1, 2); q('#a83c44', 2, -28, 2, arm ? 2 : 1);
  if (who === 0) { q('#5c6488', -3, -35, 7, 3); q('#8c98c0', -3, -35, 7, 1); q('#3c4468', 2, -33, 4, 1); } else if (who === 1) { q('#5c3828', -3, -33, 2, 7); q('#f0dca0', -5, -34, 12, 2); q('#fff4c8', -5, -34, 12, 1); q('#f0dca0', -2, -37, 6, 3); q('#d84860', -2, -35, 6, 1); } else { q('#fff8ec', -3, -38, 8, 5); q('#c8c8d0', -3, -38, 2, 5); q('#c8c8d0', -2, -34, 6, 1); q('#5c3828', 2, -29, 3, 1); }
  const { R } = p; for (const k of cells.keys()) { const [a, b] = k.split(',').map(Number); for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!cells.has((a + u) + ',' + (b + v))) R(INK, a + u, b + v); } for (const [k, c] of cells) { const [a, b] = k.split(',').map(Number); R(c, a, b); }
}
export const DEPTHS = Array.from({ length: 27 }, (_, i) => +(8 * Math.pow(1.098, i)).toFixed(2));
const at = (p, Y, base, H) => lens(p, base / Y, VX, sy(0, Y), haze(Y) * 0.8, H);
const THINGS = { taxi: (p, Y) => farTaxi(plain(p, Y), 0, 140 * Y / (F * EYE)), cart: (p, Y) => cart(at(p, Y, 8)), hole: (p, Y) => hole(at(p, Y, 8, '#e8a888')) };
for (const [n, wave] of [['man0', 0], ['man1', 1]]) THINGS[n] = (p, Y) => { const k = Math.min(1, 18 / Y); soldier(lens(p, k, VX, sy(0, Y), haze(Y)), 0, 0, !!wave, false); };
for (const who of [0, 1, 2]) for (const arm of [0, 1]) THINGS[`p${who}${arm}`] = (p, Y) => person(lens(p, Math.min(1, 18 / Y), VX, sy(0, Y), haze(Y)), who, arm);

// ---------- sheets ----------
const url = c => c.toDataURL('image/png');
function grid(n, cols, w, h, y0, paint) { const [c, , x] = cv(cols * w, Math.ceil(n / cols) * h); for (let i = 0; i < n; i++) { const [a, p] = cv(480, 270); paint(p, i); x.drawImage(a, 0, y0, w, h, (i % cols) * w, Math.floor(i / cols) * h, w, h); } return url(c); }
export const JOBS = {
  city: () => grid(CITY, 8, 480, TOP, 0, (p, i) => city(p, i * BLOCK / CITY)), road: () => grid(ROADS, 4, 480, ROADH, 130, (p, i) => road(p, i * STONES / ROADS)),
  field: () => grid(FIELDS, 8, 480, TOP, 0, (p, i) => field(p, i * ROW / FIELDS)), dirt: () => grid(ROADS, 4, 480, ROADH, 130, (p, i) => dirt(p, i * STONES / ROADS)),
  back: () => grid(3, 1, 480, 270, 0, (p, i) => [nightSky, dawnSky, marne][i](p)),
  things: () => {
    const list = []; for (const n in THINGS) DEPTHS.forEach((Y, i) => { const [c, p, x] = cv(480, 270); THINGS[n](p, Y); const d = x.getImageData(0, 0, 480, 270).data; let a = 480, b = 270, e = 0, f = 0; for (let y = 0; y < 270; y++) for (let q = 0; q < 480; q++) if (d[(y * 480 + q) * 4 + 3]) { a = Math.min(a, q); e = Math.max(e, q); b = Math.min(b, y); f = Math.max(f, y); } list.push({ k: n + '_' + i, c, a, b, w: e - a + 1, h: f - b + 1, ax: VX - a, ay: sy(0, Y) - b }); });
    for (let i = 0; i < 4; i++) { const [c, p] = cv(480, 270); sideTaxi(p, 20, 100, i); list.push({ k: 'st_' + i, c, a: 17, b: 50, w: 74, h: 56, ax: 3, ay: 50 }); }
    list.sort((a, b) => b.h - a.h); const [c, , x] = cv(1024, 1024), map = {}; let X0 = 0, Y0 = 0, H = 0; for (const o of list) { if (X0 + o.w + 1 > 1024) { X0 = 0; Y0 += H + 1; H = 0; } H = Math.max(H, o.h); x.drawImage(o.c, o.a, o.b, o.w, o.h, X0, Y0, o.w, o.h); map[o.k] = [X0, Y0, o.w, o.h, o.ax, o.ay]; X0 += o.w + 1; }
    const [c2, , x2] = cv(1024, Y0 + H); x2.drawImage(c, 0, 0); return url(c2) + '|' + JSON.stringify(map); },
};

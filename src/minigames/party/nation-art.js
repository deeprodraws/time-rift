// Run the Country (chapter 28): the main street of a new capital on the coast of West Africa, 1957.
//
// It is always a golden evening here: the sun sinks into the sea on the right, so every wall has a warm right side, a
// violet left side and a bright top edge. Walls, roofs and the red road are painted pixel by pixel from small color
// ramps. Every place has one picture for each step of its life (an empty plot, a small school, a big one), so a coin
// really does change the city. The hour of the day is one colored sheet over everything (see nation.js), and at dusk
// the lamps and windows glow.
import { canvasTex, sh, mixc, rgb, rng, LINE } from '../../fight/paint.js';
import { makePerson } from '../../core/people.js';

const O = LINE;
export const WORLD = 1480, BASE = 206, BW = 156, BH = 150;
export const X = { barracks: 92, police: 250, rivals: 408, statue: 548, house: 668, market: 790, school: 950, clinic: 1100, factory: 1250, farm: 1400 };
const hash = (x, y) => { let h = (Math.round(x) * 374761393 + Math.round(y) * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const noise = (x, y, s) => { x /= s; y /= s; const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v; };
const at = (ramp, i) => ramp[Math.max(0, Math.min(ramp.length - 1, Math.round(i)))];
const along = (ramp, t) => { t = Math.max(0, Math.min(0.9999, t)) * (ramp.length - 1); const i = Math.floor(t); return mixc(ramp[i], ramp[i + 1], Math.round((t - i) * 6) / 6); };
const SKY = ['#3a4a9c', '#5a62b4', '#8c78c0', '#c888b8', '#f49a9c', '#ffb884', '#ffdc9c', '#fff0c0'];
const HOT = '#fff0c0';
// walls: from the deep shade on the left to full evening sun on the right
const Y = ['#5c2f5c', '#8c4a60', '#c47858', '#eca858', '#ffd078', '#ffeca8'], W = ['#4e4078', '#7a6c9c', '#aca0bc', '#dccac8', '#fbe8d0', '#fffae8'], C = ['#54285a', '#863c60', '#bc5a5c', '#e88460', '#ffb07c', '#ffd8a4'], B = ['#28305c', '#3c4c80', '#5a70a0', '#8498b8', '#b8c0c8', '#f0dcc0'], G = ['#2c3450', '#46544c', '#6c7850', '#9ca060', '#ccc078', '#f4e4a0'], D = ['#282040', '#40365a', '#605274', '#847488', '#aa9a9c', '#d4c4b0'], S0 = ['#4a4070', '#6e6490', '#9a90ac', '#c8bcc0', '#ecdccc', '#fff6e0'];
const RED = ['#4a1c4c', '#7c2c50', '#b43e4c', '#e06048', '#ff8c50', '#ffc078'], TEAL = ['#1c3458', '#24586c', '#30867c', '#54b48c', '#94d898', '#dcf4b0'], TIN = ['#342c58', '#54507c', '#7c80a0', '#a8b0b8', '#dcd4c0', '#fff2cc'], NAVY = ['#1a1c40', '#283058', '#3c4a74', '#5c6c90', '#8c98a8', '#d8c8b0'], GREEN = ['#1c2c40', '#2c4844', '#466848', '#6c8c50', '#a0b460', '#e4dc88'];

// ---------- small parts ----------
const wall = (p, x, y, w, h, ramp, o = {}) => {
  p.R(O, x - 1, y - 1, w + 2, h + 2);
  for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) {
    let g = 1.5 + a / w * 2.3 + (noise(a + x * 3, b, 8) - 0.5) * 1.1 + (hash(a + x, b + y) < 0.04 ? -0.7 : 0); if (b < 7) g -= (7 - b) * 0.24; if (a < 3) g -= 0.8; if (a > w - 3) g += 0.9; if (o.brick && (b % 4 === 3 || (a + (Math.floor(b / 4) % 2) * 4) % 8 === 7)) g -= 0.8; if (o.stone && (b % 8 === 7 || (a + (Math.floor(b / 8) % 2) * 9) % 18 === 17)) g -= 0.9;
    let c = at(ramp, g); if (b > h - 9 && noise(a + x, b, 5) > 0.35 + (h - b) * 0.05) c = mixc(c, '#a84c3c', 0.4); p.R(c, x + a, y + b, 1, 1);      // red dust from the road
  }
};
const slabs = (p, x, y, w, ramp) => { const { R } = p; R(O, x - 1, y - 1, w + 2, 9); for (let a = 0; a < w; a++) { R(at(ramp, 2 + a / w * 2.4), x + a, y, 1, 5); R(at(ramp, 0.6 + a / w * 1.6), x + a, y + 5, 1, 2); } R(HOT, x + 2, y, w - 2, 1); p.A('#1a1040', 0.35, x + 4, y + 8, w - 8, 4); };
const roof = (p, x, y, w, h, ramp, k = 0.75) => {                              // tiles or tin sheets, lit from the right
  for (let b = 0; b < h; b++) { const i = (h - b) * k; p.R(O, x + i - 1, y + b, w - 2 * i + 2, 1); for (let a = Math.round(i); a < w - i; a++) { const row = Math.floor(b / 3), t = (a + (row % 2) * 3) % 6; p.R(at(ramp, 1.7 + a / w * 2 + (hash(Math.floor((a + (row % 2) * 3) / 6), row + x) - 0.5) * 1.3 - (b % 3 === 2 ? 0.9 : 0) - (t === 5 ? 0.6 : 0) + (b < 2 ? 1 : 0)), x + a, y + b, 1, 1); } }
  p.R(O, x - 1, y + h, w + 2, 1); p.R(HOT, x + h * k + 2, y, w - 2 * h * k - 3, 1); for (let a = w * 0.35; a < w - 1; a++) p.R(ramp[5], x + a, y + h - 1, 1, 1); p.A('#1a1040', 0.38, x + 4, y + h + 1, w - 8, 4);
};
const pane = (p, x, y, w, h, on = 1, shut = null) => {                         // a window: the evening sky in it, or a lamp behind it
  const { R } = p; if (shut) { for (const a of [x - 5, x + w + 2]) { R(O, a - 1, y - 1, 5, h + 2); for (let b = 0; b < h; b++) R(b % 2 ? shut[1] : shut[a > x ? 4 : 3], a, y + b, 3, 1); } } R(O, x - 2, y - 2, w + 4, h + 4); for (let b = 0; b < h; b++) R(on ? mixc('#fff4b8', '#ff9c40', b / h) : mixc('#7a6cb8', '#ff9c88', b / h * 0.8), x, y + b, w, 1); if (on) R('#fffce4', x + 1, y + 1, 2, 2); else { R('#d8c8f0', x + 1, y + 1, 1, h - 3); }
  R(O, x + Math.floor(w / 2), y, 1, h); R(O, x, y + Math.floor(h / 2), w, 1); R('#fff0d4', x - 3, y + h + 2, w + 6, 2); R('#7a5a80', x - 3, y + h + 3, w + 6, 1);
};
const door = (p, x, y, w, h, ramp, open) => { const { R } = p; R(O, x - 2, y - h - 2, w + 4, h + 2); for (let a = 0; a < w; a++) R(open ? '#ffca6c' : at(ramp, 1 + a / w * 2.4 - (a === Math.floor(w / 2) ? 1.5 : 0)), x + a, y - h, 1, h); if (open) { R('#fff4c4', x + 2, y - h + 2, w - 4, h - 4); } else { for (const b of [h - 4, h / 2 - 1]) { R(ramp[1], x + 2, y - b, w / 2 - 3, h / 3); R(ramp[1], x + w / 2 + 1, y - b, w / 2 - 3, h / 3); } R('#ffe07c', x + w / 2 + 2, y - h / 2, 2, 2); } };
const star = (p, x, y, r, c) => p.P(c, Array.from({ length: 10 }, (_, k) => { const a = -1.571 + k * 0.6283, q = k % 2 ? r * 0.42 : r; return [x + Math.cos(a) * q, y + Math.sin(a) * q]; }));
const flag = (p, x, y, h) => { const { R } = p; R(O, x - 1, y - h, 3, h); R('#fff0d4', x + 1, y - h, 1, h); R('#a898b8', x, y - h, 1, h); for (let a = 0; a < 26; a++) { const d = Math.round(Math.sin(a * 0.42) * 1.8), l = Math.cos(a * 0.42) * 0.3; R(O, x + 2 + a, y - h + d, 1, 17); R(sh('#e0343c', l), x + 2 + a, y - h + 1 + d, 1, 5); R(sh('#ffc83c', l), x + 2 + a, y - h + 6 + d, 1, 5); R(sh('#2c9a54', l), x + 2 + a, y - h + 11 + d, 1, 5); } R(O, x + 28, y - h - 1, 1, 15); star(p, x + 14, y - h + 8, 3.2, '#140c14'); p.E('#ffe07c', x + 0.5, y - h - 1, 2, 2); };
const bush = (p, x, y, s = 1) => { const { E, R } = p; E(O, x, y - 5 * s, 10 * s + 1, 6 * s + 1); E('#1c4450', x, y - 5 * s, 10 * s, 6 * s); for (let k = 0; k < 26 * s; k++) { const a = hash(k, x) * 6.28, d = hash(x, k) ** 0.5, bx = Math.cos(a) * 9 * s * d, by = Math.sin(a) * 5 * s * d; R(at(['#1c4450', '#2a6c50', '#4c9850', '#98c858', '#f4e078'], 1.4 + bx / (9 * s) * 1.4 - by / (5 * s) * 1.2), x + bx, y - 5 * s + by, 2, 1); } if (s >= 1) for (const [a, b] of [[-5, 6], [2, 8], [6, 4]]) { R('#ff5c84', x + a, y - b, 2, 2); R('#ffc0c8', x + a + 1, y - b, 1, 1); } };
// the round board that says what a place is for
const board = (p, x, y, kind) => {
  const { R, E } = p, bg = { school: '#2a5ab8', clinic: '#1f9a64', factory: '#e07828', farm: '#8a4828', market: '#c08a20' }[kind]; E(O, x, y, 13, 13); E('#ffe8b8', x, y, 11.8, 11.8); E('#d8a068', x, y + 2, 10.4, 9.4); E(bg, x, y, 9.8, 9.8); E(sh(bg, 0.7), x + 1, y - 4, 6, 3, 0.6);
  if (kind === 'school') { R('#fff', x - 6, y - 4, 5, 8); R('#fff', x + 1, y - 4, 5, 8); R('#a8c0e8', x - 1, y - 3, 2, 8); for (const k of [-2, 0, 2]) { R('#6a88c8', x - 5, y + k, 3, 1); R('#6a88c8', x + 2, y + k, 3, 1); } }
  if (kind === 'clinic') { R('#fff', x - 2, y - 7, 4, 14); R('#fff', x - 7, y - 2, 14, 4); }
  if (kind === 'factory') { for (let a = 0; a < 8; a++) R('#fff', x - 1.5 + Math.cos(a * 0.785) * 6.4, y - 1.5 + Math.sin(a * 0.785) * 6.4, 3, 3); E('#fff', x, y, 5.4, 5.4); E(bg, x, y, 2.4, 2.4); }
  if (kind === 'farm' || kind === 'market') { E('#ffb838', x, y + 0.5, 4, 6.6); R('#c06818', x - 2, y - 5, 1, 11); R('#c06818', x + 1, y - 5, 1, 11); R('#ffe8a0', x - 1, y - 4, 1, 7); R('#58a848', x - 1, y - 8, 3, 3); }
};
const post = (p, x, y, kind) => { p.R(O, x - 1, y - 20, 5, 20); p.R('#7a4a48', x, y - 20, 1, 20); p.R('#e8a868', x + 1, y - 20, 2, 20); board(p, x + 1, y - 28, kind); };
const shade = (p, x, y, w) => p.E('#2a1038', x - 8, y + 1, w / 2, 4, 0.4);

// ---------- the places, step by step ----------
function plot(p, kind) {                                                       // marked out with pegs and string, waiting for coins
  const { R, E, A } = p, y = BH - 2, r = rng(kind.length * 7); for (let b = 0; b < 9; b++) for (let a = 14; a < 142; a++) { const e = Math.abs(a - 78) / 64; if (e < 1 - (b < 3 ? (3 - b) * 0.05 : 0)) R(at(['#6c2c44', '#94403c', '#c06444', '#e88c54', '#ffc078'], 1.4 + noise(a, b * 3, 6) * 2 + a / 156), a, y - 8 + b, 1, 1); }
  for (let k = 0; k < 14; k++) { const x = 20 + r() * 112; R('#2a6c50', x, y - 9, 1, 4); R('#98c858', x + 1, y - 11, 1, 5); }
  for (const x of [24, 60, 96, 130]) { R(O, x - 1, y - 20, 5, 19); R('#9a5a48', x, y - 19, 1, 18); R('#ffc888', x + 1, y - 19, 2, 18); R('#ff5c58', x, y - 19, 3, 4); } for (let x = 26; x < 130; x++) { const u = ((x - 24) % 36) / 36; R('#fff4d8', x, y - 14 + Math.sin(u * 3.14) * 3, 1, 1); if (x % 9 === 0) { R(['#ff5c58', '#ffd040', '#58c070'][Math.floor(x / 9) % 3], x, y - 13 + Math.sin(u * 3.14) * 3, 3, 4); } }
  for (let k = 0; k < 4; k++) for (let a = 0; a < 5 - k; a++) { const x = 98 + a * 7 + k * 3; R(O, x, y - 7 - k * 5, 8, 6); R(at(C, 2 + ((a + k) % 3)), x + 1, y - 6 - k * 5, 6, 4); R(C[5], x + 2, y - 6 - k * 5, 5, 1); } post(p, 44, y, kind); bush(p, 12, y); A(HOT, 0.2, 16, y - 9, 124, 1); E(O, 0, 0, 0, 0);
}
function school(p, n) {
  if (!n) return plot(p, 'school'); const { R } = p, y = BH - 2, w = [0, 74, 112, 122][n], x = 78 - w / 2, h = n === 3 ? 74 : 42; shade(p, 78, y, w + 20);
  wall(p, x, y - h, w, h, Y); R(RED[1], x, y - 8, w, 8); for (let a = 0; a < w; a++) R(at(RED, 1 + a / w * 3), x + a, y - 8, 1, 6);
  const sills = f => { for (let k = 0; k < Math.floor(w / 24); k++) { const a = x + (w - Math.floor(w / 24) * 24) / 2 + k * 24 + 6; if (f || Math.abs(a + 6 - 78) > 13) pane(p, a, y - 33 - f * 35, 12, 15, (k + f) % 3 !== 1, TEAL); } }; sills(0); if (n === 3) { sills(1); slabs(p, x - 5, y - 42, w + 10, S0); for (let k = x - 3; k < x + w + 3; k += 6) { R(O, k, y - 51, 3, 9); R(at(W, 2 + (k - x) / w * 3), k, y - 51, 2, 9); } R(W[5], x - 4, y - 53, w + 8, 2); }
  roof(p, x - 8, y - h - 22, w + 16, 22, RED); door(p, 71, y, 15, 26, TEAL);
  if (n >= 2) { wall(p, 67, y - h - 44, 22, 24, W); R(O, 72, y - h - 38, 12, 13); R('#5a2c4c', 73, y - h - 37, 10, 12); p.E('#ffc030', 78, y - h - 30, 4, 4.6); R('#fff0a0', 79, y - h - 33, 1, 5); R('#a85c20', 73, y - h - 27, 10, 2); roof(p, 62, y - h - 55, 32, 11, RED, 1.1); }
  board(p, 78, y - h + (n >= 2 ? -10 : -8), 'school'); bush(p, x - 6, y, 0.9); bush(p, x + w + 7, y); if (n === 3) flag(p, x + 6, y - h - 10, 34);
}
function clinic(p, n) {
  if (!n) return plot(p, 'clinic'); const { R } = p, y = BH - 2, w = n === 1 ? 78 : 124, x = 78 - w / 2, h = 44; shade(p, 78, y, w + 20);
  if (n === 2) { wall(p, 44, y - 96, 68, 54, W); for (const b of [90, 66]) for (const a of [51, 72, 93]) pane(p, a, y - b, 12, 14, (a + b) % 5 !== 0); slabs(p, 38, y - 102, 80, TEAL); R(O, 48, y - 116, 2, 14); R(HOT, 49, y - 116, 1, 14); flag(p, 100, y - 101, 22); }
  wall(p, x, y - h, w, h, W); for (let a = 0; a < w; a++) R(at(TEAL, 1.2 + a / w * 3), x + a, y - 9, 1, 5); for (let k = x + 7; k < x + w - 14; k += 22) if (Math.abs(k + 6 - 78) > 16) pane(p, k, y - 33, 12, 15, k % 4 !== 1);
  slabs(p, x - 6, y - h - 6, w + 12, TEAL); R('#5a4a80', 60, y - 30, 36, 3); slabs(p, 57, y - 36, 42, TEAL); for (const a of [60, 93]) { R(O, a - 1, y - 28, 5, 28); R(W[2], a, y - 28, 1, 28); R(W[5], a + 1, y - 28, 2, 28); } door(p, 70, y, 17, 25, B, true); board(p, 78, y - h - 8, 'clinic'); bush(p, x - 6, y); bush(p, x + w + 7, y, 0.9);
}
function factory(p, n) {
  if (!n) return plot(p, 'factory'); const { R, P, E } = p, y = BH - 2, w = n === 1 ? 84 : 126, x = n === 1 ? 38 : 15; shade(p, x + w / 2, y, w + 20);
  for (const a of n === 1 ? [x + 62] : [x + 60, x + 106]) { for (let b = 0; b < 84; b++) { const s = b * 0.03; for (let k = 0; k < 13 + s * 2; k++) R(at(C, 0.8 + k / 13 * 4 - (b % 5 === 4 ? 0.9 : 0) + (hash(k + a, b) - 0.5)), a - s + k, y - 126 + b, 1, 1); R(O, a - s - 1, y - 126 + b, 1, 1); R(O, a + 13 + s, y - 126 + b, 1, 1); } for (const b of [122, 112]) { R(W[2], a, y - b, 6, 5); R(W[5], a + 6, y - b, 7, 5); } R(O, a - 2, y - 128, 17, 3); R(HOT, a + 4, y - 127, 10, 1); }
  wall(p, x, y - 44, w, 44, C, { brick: 1 }); for (let k = 0; k + 25 <= w + 1; k += w > 100 ? 25.2 : 28) { const q = x + k, ww = w > 100 ? 25 : 28; P(O, [[q - 1, y - 44], [q - 1, y - 71], [q + ww, y - 44]]); for (let b = 0; b < 24; b++) for (let a = 0; a < (b + 1) * (ww - 3) / 24; a++) R(a % 6 === 0 ? '#5a3c68' : mixc('#fff0b4', '#ff9858', b / 24 + noise(a + q, b, 5) * 0.3), q + a + 1, y - 68 + b, 1, 1); }
  slabs(p, x - 3, y - 46, w + 6, TIN); for (let k = x + 8; k < x + w - 12; k += 19) if (Math.abs(k + 5 - x - 38) > 24) pane(p, k, y - 32, 11, 12, k % 3 !== 1);
  R(O, x + 21, y - 33, 35, 33); for (let b = 0; b < 31; b++) R(mixc('#7a2c3c', '#ffb850', (b / 31) ** 1.4), x + 23, y - 31 + b, 31, 1); E('#ffe08c', x + 38, y - 9, 9, 7, 0.9); E(O, x + 34, y - 14, 7, 7); E('#8a4a50', x + 34, y - 14, 5, 5); E(O, x + 34, y - 14, 2, 2); R(O, x + 44, y - 21, 6, 21); R('#8a4a50', x + 45, y - 20, 2, 20); for (let b = 0; b < 8; b += 2) R('#b8a8b8', x + 23, y - 31 + b, 31, 1);
  board(p, x + 38, y - 42, 'factory'); for (let k = 0; k < 3; k++) { const a = x + w + (k % 2) * 12 - 4, b = y - 11 - (k > 1 ? 11 : 0); R(O, a, b, 12, 12); for (let q = 0; q < 10; q++) R(at(['#6c3448', '#a4604c', '#d8985c', '#ffd08c'], q / 3), a + 1 + q, b + 1, 1, 10); R('#6c3448', a + 1, b + 5, 10, 1); }
}
function cocoaTree(p, x, y, s, r) {
  const { R, E } = p, ry = [[-10, 32, 12], [11, 33, 12], [0, 42, 14], [-5, 25, 9], [7, 24, 9]]; R(O, x - 3, y - 28 * s, 7, 28 * s); R('#5a2c44', x - 2, y - 28 * s, 2, 28 * s); R('#a8604c', x, y - 28 * s, 2, 28 * s); R('#ffb878', x + 2, y - 28 * s, 1, 28 * s); for (const [a, b, c] of ry) E(O, x + a * s, y - b * s, c * s + 1, c * 0.75 * s + 1);
  for (const [a, b, c] of ry) { E('#1c4450', x + a * s, y - b * s, c * s, c * 0.75 * s); for (let k = 0; k < c * 7; k++) { const q = r() * 6.28, d = r() ** 0.5, u = Math.cos(q) * c * d * s, v = Math.sin(q) * c * 0.75 * d * s; R(at(['#1c4450', '#2a6c50', '#479350', '#90c454', '#f8e47c'], 1.2 + u / c * 1.7 - v / c * 1.9 + r() * 0.8), x + a * s + u, y - b * s + v, 3, 1); } }
  for (let k = 0; k < 6; k++) { const a = x - 3 + (k % 2) * 7 + (r() - 0.5) * 9, b = y - 7 * s - k * 3.6 * s; E(O, a, b, 3.4, 5); E(k % 3 ? '#e88820' : '#c83c34', a, b, 2.4, 4); E(k % 3 ? '#ffd050' : '#ff7c4c', a + 0.7, b - 0.6, 1.2, 2.8); }
}
function farm(p, n) {                                                          // n: 4, 5 or 6 fields. More cocoa, more rows of trees
  const { R, E } = p, y = BH - 2, r = rng(11); for (let b = 0; b < 12; b++) for (let a = 4; a < 152; a++) R(at(['#4c2040', '#743040', '#a04c40', '#cc7448'], 0.8 + noise(a, b * 3, 5) * 2 + a / 200), a, y - 11 + b, 1, 1);
  if (n > 4) for (const x of [28, 64, 100, 132]) cocoaTree(p, x, y - 10, 1.15, r); for (const x of [16, 46, 112, 141]) cocoaTree(p, x, y - 1, 1.22, r);
  // the drying table with beans
  shade(p, 80, y, 50); R(O, 54, y - 15, 50, 7); R('#ffd49c', 55, y - 14, 48, 2); R('#b87850', 55, y - 11, 48, 2); for (let k = 0; k < 70; k++) { const a = 56 + r() * 45; R(at(['#5a2434', '#8c4038', '#c4704c'], r() * 2.4 + a / 200), a, y - 16 + r() * 3, 2, 1); } for (const a of [57, 98]) { R(O, a - 1, y - 9, 4, 9); R('#c4704c', a, y - 9, 2, 8); } post(p, 79, y - 12, 'farm');
}
function market(p, lender) {
  const { R, E } = p, y = BH - 2; shade(p, 60, y, 112); wall(p, 14, y - 54, 92, 54, S0); roof(p, 6, y - 78, 108, 24, TIN); R(O, 29, y - 39, 62, 39); for (let b = 0; b < 37; b++) R(mixc('#3c2048', '#b8604c', b / 37), 31, y - 37 + b, 58, 1); E('#ffb860', 60, y - 32, 12, 7, 0.5); E('#fff0b0', 60, y - 33, 2.4, 2.4);
  for (let k = 0; k < 4; k++) for (let a = 0; a < 5 - k; a++) { const x = 39 + a * 10 + k * 5, b = y - 5 - k * 7; E(O, x, b, 7, 5.4); E(at(['#8c5050', '#b87c58', '#dca870', '#f8d494'], 0.9 + a * 0.5), x, b, 6, 4.4); E('#ffe8b0', x + 2, b - 2, 2.6, 1.2); R('#8c5050', x - 1, b - 5, 2, 2); }
  board(p, 60, y - 56, 'market'); R(O, 16, y - 28, 11, 28); for (let a = 0; a < 9; a++) R(at(RED, 1 + a / 4), 17 + a, y - 27, 1, 27);
  if (lender) {                                                                // a man from abroad with a small table and a strongbox
    for (let k = 0; k < 6; k++) { const q = k % 2 ? W : NAVY; R(O, 107 + k * 8, y - 45, 9, 12); R(q[3], 108 + k * 8, y - 44, 7, 7); R(q[5], 108 + k * 8, y - 44, 7, 1); E(q[4], 111.5 + k * 8, y - 36, 3.4, 2.6); } for (const a of [109, 152]) { R(O, a - 1, y - 36, 3, 36); R(HOT, a, y - 36, 1, 36); } R(O, 114, y - 14, 34, 14); for (let a = 0; a < 32; a++) R(at(C, 1 + a / 9), 115 + a, y - 13, 1, 12); R(HOT, 115, y - 13, 32, 1); R(O, 122, y - 24, 16, 11); for (let a = 0; a < 14; a++) R(at(B, 1 + a / 4), 123 + a, y - 23, 1, 9); R('#ffe07c', 129, y - 20, 3, 4);
  }
}
function rivals(p, shut) {
  const { R, A, E } = p, y = BH - 2; shade(p, 78, y, 112); wall(p, 30, y - 82, 96, 82, shut ? D : C); for (const x of [38, 57, 89, 108]) for (const b of [72, 32]) pane(p, x, y - b, 10, 17, !shut, shut ? null : TEAL); slabs(p, 24, y - 45, 108, shut ? D : S0);
  if (!shut) { for (let k = 27; k < 130; k += 6) { R(O, k, y - 55, 3, 10); R(at(W, 2 + k / 50), k, y - 55, 2, 10); } R(W[5], 25, y - 57, 106, 2); } door(p, 70, y, 17, 29, shut ? D : RED, !shut); slabs(p, 24, y - 90, 108, shut ? D : RED); if (!shut) { roof(p, 44, y - 102, 68, 12, RED, 1.2); }
  if (shut) { for (const [x, b] of [[34, 66], [53, 62], [85, 66], [104, 62], [34, 26], [53, 22], [85, 26], [104, 22], [66, 16], [66, 7]]) { R(O, x - 1, y - b - 1, 24, 6); for (let a = 0; a < 22; a++) R(at(['#6c3c48', '#a0685c', '#d0986c', '#f8cc90'], a / 7 + hash(a, b)), x + a, y - b, 1, 4); } A('#1a1040', 0.16, 30, y - 82, 96, 82); }
  else { R(O, 56, y - 83, 44, 17); R('#fff0cc', 57, y - 82, 42, 15); R('#fffbe8', 57, y - 82, 42, 2); for (const k of [65, 78, 91]) { E(RED[2], k, y - 76, 5, 4); p.P(RED[2], [[k - 3, y - 73], [k + 1, y - 73], [k - 3, y - 68]]); for (const q of [-3, 0, 3]) R('#fff0cc', k + q - 0.5, y - 77, 1, 2); } bush(p, 24, y); bush(p, 133, y); }      // three speech bubbles
}
function police(p, full) {
  const { R, E } = p, y = BH - 2; shade(p, 78, y, 118); wall(p, 22, y - 62, 112, 62, B, { stone: 1 }); slabs(p, 15, y - 70, 126, NAVY);
  for (const x of [32, 54, 104]) { R(O, x - 3, y - 49, 22, 26); for (let b = 0; b < 22; b++) R(full ? mixc('#ffe8a0', '#e87c3c', b / 22) : mixc('#1c1838', '#443868', b / 22), x - 1, y - 47 + b, 18, 1); if (full) { E('#4c2438', x + 8, y - 36, 4, 4.6); R('#2c1c40', x + 2, y - 32, 12, 7); } for (let k = 1; k < 17; k += 4) { R('#3c4c70', x + k - 1, y - 47, 1, 22); R('#d8dce0', x + k, y - 47, 1, 22); } R(B[5], x - 4, y - 23, 24, 2); }
  door(p, 78, y, 17, 30, NAVY); R(O, 78, y - 49, 17, 14); R('#24386c', 79, y - 48, 15, 12); star(p, 86.5, y - 41.5, 6, '#ffd75e'); E(O, 136, y - 82, 6, 6); E('#3c94ff', 136, y - 82, 4.8, 4.8); E('#d0f0ff', 137, y - 84, 2, 2); R(O, 135, y - 76, 3, 7); R(O, 17, y - 24, 4, 24); for (let b = 0; b < 24; b += 6) R(b % 12 ? '#fff0d0' : '#e84c50', 18, y - 24 + b, 2, 6);
}
function barracks(p) {
  const { R, E } = p, y = BH - 2; shade(p, 78, y, 140); wall(p, 10, y - 48, 136, 48, G); roof(p, 2, y - 72, 152, 24, GREEN); for (const x of [22, 42, 102, 122]) pane(p, x, y - 35, 12, 15, x !== 42, GREEN); door(p, 69, y, 18, 30, GREEN); R(O, 54, y - 76, 48, 18); for (let a = 0; a < 46; a++) R(at(GREEN, 1 + a / 18), 55 + a, y - 75, 1, 16); R(HOT, 57, y - 75, 44, 1); for (const k of [65, 78, 91]) star(p, k, y - 66.5, 5.4, '#ffd75e');
  for (const x of [4, 128]) for (let k = 0; k < 3; k++) for (let a = 0; a < 3 - k; a++) { const q = x + 4 + a * 9 + k * 4.5, b = y - 3 - k * 5; E(O, q, b, 6, 4); E(at(['#7c5454', '#b08864', '#dcbc84'], 0.6 + a * 0.6 + k * 0.3), q, b, 5, 3); E('#fff0b8', q + 1.6, b - 1.4, 2, 0.8); } flag(p, 120, y - 60, 30);
}
function plinth(p) {                                                           // the base for a statue that is not there yet
  const y = BH - 2, { R } = p; shade(p, 78, y, 76); wall(p, 42, y - 7, 72, 7, S0); wall(p, 52, y - 26, 52, 19, S0, { stone: 1 }); slabs(p, 49, y - 29, 58, S0); R(O, 64, y - 19, 28, 11); R('#e8b84c', 65, y - 18, 26, 9); R('#fff0a8', 66, y - 18, 25, 1); R('#8c5828', 69, y - 15, 18, 1); R('#8c5828', 69, y - 12, 12, 1); bush(p, 34, y, 0.9); bush(p, 122, y, 1);
}
function house(p) {                                                            // the government house on its terrace, with the flag of 1957
  const { R, A } = p, y = BH - 2, b = y - 17; shade(p, 78, y, 156); wall(p, 1, y - 17, 154, 17, S0, { stone: 1 }); R(HOT, 1, y - 17, 154, 1); wall(p, 14, b - 62, 128, 62, W); for (const x of [22, 41, 104, 123]) { pane(p, x, b - 53, 11, 16, x !== 41); pane(p, x, b - 25, 11, 17, x !== 104); } slabs(p, 8, b - 68, 140, RED);
  for (let k = 0; k < 140; k += 7) { R(O, 8 + k, b - 74, 4, 6); R(at(W, 2 + k / 50), 9 + k, b - 74, 2, 6); }
  wall(p, 52, b - 70, 52, 70, W); A('#2a1450', 0.45, 56, b - 58, 44, 58); door(p, 70, b, 16, 32, TEAL, true); for (const x of [55, 66, 86, 97]) { R(O, x - 1, b - 60, 8, 60); for (let a = 0; a < 6; a++) R(at(W, 1 + a), x + a - 0.5, b - 58, 1, 58); R(W[5], x - 1, b - 60, 8, 3); R(W[4], x - 1, b - 3, 8, 3); }
  p.P(O, [[44, b - 69], [78, b - 92], [112, b - 69]]); for (let k = 0; k < 19; k++) { const w = 3 + k * 1.52; for (let a = -w; a < w; a++) R(at(W, 2.4 + a / w * 1.8 + (k < 1 ? 1 : 0)), 78 + a, b - 89 + k, 1, 1); R(HOT, 78 + w - 1, b - 89 + k, 1, 1); } star(p, 78, b - 77, 6.4, '#1c1020'); slabs(p, 46, b - 70, 64, S0);
  for (let k = 0; k < 4; k++) { R(O, 54 - k * 4, y - 17 + k * 4, 48 + k * 8, 5); for (let a = 0; a < 46 + k * 8; a++) R(at(W, 2.6 + a / 30), 55 - k * 4 + a, y - 16 + k * 4, 1, 2); R(W[1], 55 - k * 4, y - 14 + k * 4, 46 + k * 8, 2); } flag(p, 77, b - 91, 36); bush(p, 10, b); bush(p, 146, b); bush(p, 28, y, 0.9); bush(p, 128, y, 0.9);
}

// ---------- behind and below ----------
const palmOf = (p, x, y, h, lean, s, seed) => {
  const { R } = p, r = rng(seed); let cx = x; for (let k = 0; k <= h; k++) { const t = k / h; cx = x + lean * t * t; const w = (5 - t * 1.8) * s; R(O, cx - w / 2 - 1, y - k, w + 2, 1); R(k % 4 === 0 ? '#5a2c44' : '#94584c', cx - w / 2, y - k, w, 1); R('#ffc080', cx + w / 2 - 1, y - k, 1, 1); }
  for (const pass of [0, 1]) for (let i = 0; i < 11; i++) { const a = -3.1 + i * 0.6 + r() * 0.12, L = (22 + r() * 6) * s; for (let k = 1; k <= 22; k++) { const t = k / 22, x1 = cx + Math.cos(a) * L * t, y1 = y - h + Math.sin(a) * L * t * 0.7 + 16 * s * t * t, w = (1 - t * 0.75) * 5 * s; if (!pass) R(O, x1 - 1, y1 - 1, 3, w + 2); else { R(at(['#1c4450', '#2a6c50', '#479350', '#90c454'], 1.2 + Math.cos(a) * 1.3 + (k % 3 ? 0 : -0.8)), x1, y1, 2, w); R(Math.cos(a) > -0.2 ? '#ffe880' : '#98c858', x1, y1, 1, 1); } } }
  for (const [a, b] of [[-4, 1], [1, 3], [4, 0]]) { p.E(O, cx + a, y - h + b, 3, 3); p.E('#a8604c', cx + a, y - h + b, 2, 2); R('#ffc080', cx + a, y - h + b - 1, 1, 1); }
};
const SUN = 470, SEA = 146;
function far(p, w) {                                                           // the sun over the sea, ships that wait for cocoa, towers of cloud
  const { R, A, E, c } = p, r = rng(3); for (let k = 0; k < SEA; k++) R(along(SKY, (k / SEA) ** 0.92), 0, k, w, 1); for (let i = 16; i > 0; i--) E('#ffe090', SUN, SEA - 18, 18 + i * 17, 12 + i * 10, 0.05);
  // clouds are heaps of puffs: violet below, rose in the middle, gold where the sun touches them
  const heap = (x, y, s, n) => { const puffs = Array.from({ length: n }, () => { const u = r() * 2 - 1; return [x + u * 46 * s, y - (1 - u * u) * r() * 42 * s, (7 + r() * 9) * s]; }).sort((a, b) => a[1] - b[1]); const side = Math.sign(SUN - x) || 1; for (const [a, b, q] of puffs) E('#8468b0', a, b + 2 * s, q + 1, q * 0.86); for (const [a, b, q] of puffs) { E('#c888b4', a, b, q, q * 0.8); E('#f8a8a0', a + side * q * 0.18, b - q * 0.16, q * 0.76, q * 0.58); E('#ffd8a4', a + side * q * 0.34, b - q * 0.3, q * 0.46, q * 0.34); E('#fff6d4', a + side * q * 0.46, b - q * 0.42, q * 0.2, q * 0.14); } for (let k = 0; k < 5; k++) E('#a878b4', x + (r() - 0.5) * 80 * s, y + 4 * s, (14 + r() * 14) * s, 2.4 * s, 0.9); };
  heap(70, 104, 1.25, 30); heap(214, 118, 0.8, 22); heap(330, 100, 1.1, 28); heap(590, 108, 1.2, 30); heap(420, 124, 0.5, 14);
  for (const [x, y, q] of [[150, 62, 60], [270, 52, 46], [500, 60, 70], [400, 70, 40], [640, 54, 50], [30, 56, 50]]) { E('#d88cb4', x, y, q, 2.4, 0.7); E('#ffc4a0', x + 6, y + 1, q * 0.7, 1.3, 0.8); }
  E('#fff4c8', SUN, SEA - 15, 23, 23, 0.6); E('#fffdea', SUN, SEA - 15, 18, 18);
  const src = c.getImageData(0, 0, w, SEA).data, im = c.getImageData(0, SEA, w, 206 - SEA), d = im.data, deep = rgb('#2c3c84'); for (let j = 0; j < 206 - SEA; j++) for (let x = 0; x < w; x++) { const wob = Math.round((noise(x * 0.3, j * 6, 4) - 0.5) * (3 + j * 0.8)), sx = Math.max(0, Math.min(w - 1, x + wob)), sy = Math.max(0, SEA - 2 - Math.round(j * 1.7)), s = (sy * w + sx) * 4, k = 0.62 - j / 130 + (noise(x * 0.25, j * 3, 5) - 0.5) * 0.5, glit = Math.abs(x - SUN) < 9 + j * 1.3 && noise(x * 0.35, j * 3.4, 3) > 0.46 + Math.abs(x - SUN) / 260, o = (j * w + x) * 4; for (let i = 0; i < 3; i++) d[o + i] = glit ? [255, 244, 196][i] : deep[i] * (1 - k) + src[s + i] * k; d[o + 3] = 255; } c.putImageData(im, 0, SEA); R('#ffe8b0', 0, SEA, w, 1);
  for (const [x, s] of [[150, 1], [392, 0.75], [596, 1.15]]) { const y = SEA + 5; p.P('#2c1c4c', [[x - 36 * s, y - 9 * s], [x + 40 * s, y - 10 * s], [x + 31 * s, y + 3 * s], [x - 31 * s, y + 3 * s]]); R('#8c3c60', x - 32 * s, y - 3 * s, 64 * s, 2); R('#ffc890', x - 34 * s, y - 10 * s, 73 * s, 1); R('#4c3470', x - 21 * s, y - 25 * s, 20 * s, 15 * s); R('#ffc890', x - 21 * s, y - 25 * s, 20 * s, 1); for (let k = 0; k < 3; k++) R('#fff0a8', x - 18 * s + k * 6 * s, y - 20 * s, 3 * s, 3 * s); R('#2c1c4c', x - 14 * s, y - 38 * s, 7 * s, 13 * s); R('#e05058', x - 14 * s, y - 35 * s, 7 * s, 4 * s); for (const k of [12, 28]) { R('#2c1c4c', x + k * s, y - 32 * s, 2, 23 * s); R('#2c1c4c', x + (k - 8) * s, y - 26 * s, 17 * s, 1); } A('#2c1c4c', 0.3, x - 30 * s, y + 4 * s, 60 * s, 4); }
}
function back(p, w) {                                                          // the older town behind: tin roofs, palms and towers against the light
  const { R, E, P } = p, r = rng(8);
  for (let l = 0; l < 2; l++) {
    const base = l ? '#5a3c7c' : '#9c68a0', lit = l ? '#ffb880' : '#ffd0a4'; for (let x = 0; x < w; x++) { const y = (l ? 176 : 160) + Math.sin(x * 0.013 + l) * 9 + Math.sin(x * 0.04) * 3; R(base, x, y, 1, 206 - y); R(lit, x, y, 1, 1); }
    for (let k = 0; k < (l ? 26 : 34); k++) { const x = r() * w, y = (l ? 174 : 160) + r() * 8, s = 8 + r() * 9; E(base, x, y, s, s * 0.8); E(lit, x + s * 0.3, y - s * 0.55, s * 0.5, s * 0.14, 0.8); }
    for (let x = -10; x < w; x += 20 + r() * 26) { const h = (l ? 28 : 44) + r() * 26, b = 22 + r() * 20, y = 206 - h, c = l ? ['#6c4484', '#7c4880', '#5c4488'][Math.floor(r() * 3)] : ['#a870a4', '#b87ca0', '#9c70ac'][Math.floor(r() * 3)]; R(sh(c, -1), x - 1, y - 1, b + 2, h + 1); for (let a = 0; a < b; a++) R(mixc(sh(c, -0.5), sh(c, 0.7), a / b), x + a, y, 1, h); R(lit, x + b - 1, y, 1, h); if (r() < 0.55) { P(sh(c, -0.7), [[x - 4, y], [x + b * 0.25, y - 9], [x + b * 0.8, y - 9], [x + b + 4, y]]); R(lit, x + b * 0.25, y - 9, b * 0.55, 1); } else { R(sh(c, -0.7), x - 2, y - 3, b + 4, 3); R(lit, x + 2, y - 3, b + 1, 1); } for (let a = x + 5; a < x + b - 5; a += 8) for (let q = y + 7; q < 200; q += 11) { const on = r() < 0.55; R(sh(c, -1.2), a - 1, q - 1, 6, 8); R(on ? '#ffd880' : sh(c, -0.4), a, q, 4, 6); if (on) R('#fff8d0', a, q, 2, 2); } if (r() < 0.3) palmOf(p, x + b + 4, 206, 58 + r() * 26, 6 - r() * 12, 0.7, Math.floor(r() * 99)); }
    if (!l) { R('#8c5c9c', 300, 98, 13, 108); R(lit, 312, 98, 1, 108); R('#8c5c9c', 296, 118, 21, 4); R(lit, 298, 118, 19, 1); E('#8c5c9c', 306.5, 97, 7, 8); E(lit, 309, 94, 2, 3); R('#8c5c9c', 306, 82, 2, 10); R('#8c5c9c', 698, 112, 23, 94); R(lit, 720, 112, 1, 94); P('#8c5c9c', [[695, 113], [709.5, 76], [724, 113]]); P(lit, [[709.5, 76], [724, 113], [720, 113]]); }
  }
}
function street(p, w) {                                                        // y 0 is the foot of the houses
  const { R, A, E } = p, r = rng(5); for (let x = 0; x < w; x++) for (let y = 0; y < 7; y++) R(y > 4 ? at(S0, 1 + noise(x, y, 6)) : at(S0, 3 + noise(x, y * 2, 7) * 1.6 - (x % 16 === 15 ? 1.4 : 0)), x, y, 1, 1); R(HOT, 0, 0, w, 1); R(O, 0, 7, w, 1);
  for (let y = 8; y < 64; y++) for (let x = 0; x < w; x++) { const n = noise(x, y * 3.2, 20), n2 = noise(x + 50, y * 4, 6), rut = Math.abs(y - 15 - Math.sin(x * 0.02) * 1.2) < 1.2 || Math.abs(y - 23 - Math.sin(x * 0.02 + 1) * 1.2) < 1.2, pool = noise(x * 0.5, y * 3, 17) > 0.74 && y > 10; R(pool ? along(SKY, 0.95 - (y - 10) / 26 + n2 * 0.15) : at(['#54203c', '#7c303c', '#a84840', '#d06c48', '#f49858', '#ffc478'], 1.1 + n * 2.3 + n2 * 1.1 - (rut ? 1.1 : 0) - (y < 11 ? 1 : 0) + (hash(x, y) > 0.96 ? 1.3 : 0)), x, y, 1, 1); }
  for (let k = 0; k < 90; k++) { const x = r() * w, y = 12 + r() * 14; R('#54203c', x, y + 1, 3, 1); R('#ffc478', x + 1, y, 2, 1); } for (let x = 180; x < w; x += 145) for (let k = 0; k < 16; k++) A('#3c1440', 0.28, x - k * 3.4, 8 + k, 7, 1); for (let k = 0; k < 40; k++) { const x = r() * w; R('#2a6c50', x, 4, 1, 4); R('#98c858', x + 1, 3, 1, 5); }
  void E;
}
export const FOLK = [
  { skin: '#7a4a30', robe: '#e8a030', top: '#2f8a5a', sash: '#d8382c', hat: 'band', hatCol: '#e8a030', collar: '#ffe49a' }, { skin: '#6a3e28', tunic: '#fff4e0', legs: '#4a5a88', hat: 'cap', hatCol: '#c8443c' }, { skin: '#8a5434', robe: '#8a4ac0', top: '#ffb0d0', hat: 'scarf', hatCol: '#ffb040', sash: '#ffd75e' },
  { skin: '#74462c', tunic: '#3a8ab8', legs: '#3a3a54', hat: 'brim', hatCol: '#d8b068', collar: '#fff' }, { skin: '#5e3826', robe: '#d84a5c', top: '#ffd040', hat: 'band', hatCol: '#3a5ab0', sash: '#3a5ab0' }, { skin: '#7e4e34', tunic: '#58a860', legs: '#c8b088', hat: 'cap', hatCol: '#fff4e0', old: true },
];
export const KEYS = FOLK.map((_, i) => 'nat_folk' + i);
export const KIDS = ['nat_kid0', 'nat_kid1', 'nat_kid2'];
const lots = { school: 4, clinic: 3, factory: 3 };
export const lotTex = (site, n) => ({ school: `nat_school${n.school}`, clinic: `nat_clinic${n.clinic}`, factory: `nat_factory${n.factory}`, farm: `nat_farm${n.farms > 4 ? 6 : 4}`, market: `nat_market${n.year >= 1959 && !n.lent || n.owe ? 1 : 0}`, rivals: `nat_rivals${n.banned ? 1 : 0}`, police: `nat_police${n.banned ? 1 : 0}`, barracks: 'nat_barracks', statue: 'nat_plinth', house: 'nat_house' })[site];

export function paintAll(S) {
  const T = (k, w, h, f) => canvasTex(S, 'nat_' + k, w, h, f);
  T('far', 680, 206, p => far(p, 680)); T('back', 980, 206, p => back(p, 980)); T('street', WORLD, 64, p => street(p, WORLD));
  const F = { school, clinic, factory }; for (const k in lots) for (let n = 0; n < lots[k]; n++) T(k + n, BW, BH, p => F[k](p, n));
  for (const n of [4, 6]) T('farm' + n, BW, BH, p => farm(p, n)); for (const n of [0, 1]) { T('market' + n, BW, BH, p => market(p, n)); T('rivals' + n, BW, BH, p => rivals(p, n)); T('police' + n, BW, BH, p => police(p, n)); }
  T('barracks', BW, BH, barracks); T('plinth', BW, BH, plinth); T('house', BW, BH, house); T('palm', 84, 150, p => palmOf(p, 36, 148, 108, 10, 1.2, 2)); T('palm2', 84, 130, p => palmOf(p, 46, 128, 88, -9, 1.1, 5));
  T('flags', 146, 22, ({ R, P }) => { for (let x = 0; x < 146; x++) R('#4c2a54', x, 2 + Math.sin(x / 146 * 3.14) * 10, 1, 1); for (let k = 0; k < 11; k++) { const x = 5 + k * 13, y = 3 + Math.sin((x + 4) / 146 * 3.14) * 10, c = ['#f04848', '#ffd048', '#38b068'][k % 3]; P(O, [[x - 1, y], [x + 10, y], [x + 4.5, y + 10]]); P(c, [[x, y], [x + 9, y], [x + 4.5, y + 8]]); R(sh(c, 0.9), x + 5, y, 3, 2); } });
T('lamp', 24, 88, ({ R, E }) => { R(O, 10, 14, 5, 74); R('#4c4478', 11, 15, 1, 73); R('#8c84b0', 12, 15, 1, 73); R('#ffd8a0', 13, 15, 1, 73); R(O, 7, 80, 11, 8); R('#4c4478', 8, 81, 5, 7); R('#c8a8b0', 13, 81, 4, 7); R(O, 3, 13, 19, 3); for (const x of [5, 19]) { E(O, x, 9, 5, 5.6); E('#ffe49c', x, 9, 3.8, 4.4); E('#ffffff', x - 0.5, 8, 1.6, 2); } E(O, 12, 4, 4.6, 4.6); E('#ffe49c', 12, 4, 3.6, 3.6); E('#fff', 12, 3, 1.4, 1.4); });
  T('coin', 13, 13, ({ E, R }) => { E(O, 6.5, 6.5, 6, 6); E('#e8a020', 6.5, 6.5, 5, 5); E('#ffd75e', 7, 6, 3.8, 3.8); R('#fff4b0', 8, 3, 2, 2); R('#c87818', 6, 4, 1, 5); });
  T('slot', 13, 13, ({ E }) => { E('#fff4d8', 6.5, 6.5, 6, 6); E('#2a1a40', 6.5, 6.5, 5, 5); E('#3e2c58', 6.5, 7, 3.8, 3.8); });
  T('heart', 11, 10, ({ R }) => { R(O, 1, 0, 4, 1); R(O, 6, 0, 4, 1); R(O, 0, 1, 11, 4); R(O, 1, 5, 9, 1); R(O, 2, 6, 7, 1); R(O, 3, 7, 5, 1); R(O, 4, 8, 3, 1); R(O, 5, 9, 1, 1); R('#fff', 2, 1, 2, 1); R('#fff', 7, 1, 2, 1); R('#fff', 1, 2, 9, 3); R('#fff', 2, 5, 7, 1); R('#fff', 3, 6, 5, 1); R('#fff', 4, 7, 3, 1); R('#fff', 5, 8, 1, 1); });
  T('helmet', 13, 10, ({ E, R }) => { E(O, 6.5, 6, 6, 5.6); R(O, 0, 6, 13, 3); E('#fff', 6.5, 6, 5, 4.6); R('#fff', 1, 7, 11, 1); R(O, 1, 9, 11, 1); });
  T('sign', 22, 34, ({ R }) => { R(O, 9, 12, 4, 22); R('#b88858', 10, 12, 2, 22); R(O, 0, 0, 22, 15); R('#fff4d8', 1, 1, 20, 13); R('#d8382c', 10, 3, 3, 6); R('#d8382c', 10, 11, 3, 2); });
  T('crate', 14, 10, ({ R }) => { R(O, 0, 0, 14, 10); R('#b88048', 1, 1, 12, 8); R('#d8a868', 1, 1, 12, 2); R('#7a5030', 6, 1, 1, 8); });
  FOLK.forEach((o, i) => makePerson(S, KEYS[i], o)); [['#7a4a30', '#fff4e0', '#c8443c'], ['#5e3826', '#fff4e0', '#c8443c'], ['#8a5434', '#fff4e0', '#c8443c']].forEach(([skin, tunic, legs], i) => makePerson(S, KIDS[i], { kid: true, skin, tunic, legs, hat: i === 1 ? 'band' : 'cap', hatCol: i === 1 ? '#c8443c' : '#2a1c18', hair: '#1e1418' }));
  makePerson(S, 'nat_soldier', { skin: '#6a3e28', tunic: '#6a7048', legs: '#5a6040', hat: 'cap', hatCol: '#a83a34', sash: '#3a2a22', boots: '#1e1418' }); makePerson(S, 'nat_lender', { skin: 'fair', tunic: '#3a4668', legs: '#3a4668', hat: 'brim', hatCol: '#4a4458', collar: '#fff' });
  makePerson(S, 'nat_speaker', { skin: '#5e3826', tunic: '#e8e0d0', legs: '#5a4a44', vest: '#8a3a4a', hat: 'cap', hatCol: '#1e1418', collar: '#c8443c' });
}

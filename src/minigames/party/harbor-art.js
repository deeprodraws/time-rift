// The pictures of Last Ship to Nagasaki. Everything here is painted in code; the ships and the cannon are Blender models made into
// pixel sprites (tools/blender/). Light plan: one huge low sun in the mouth of the bay, everything before it dark with thin warm
// edges. As the round goes on the sun sinks, and a night copy of each layer fades in, with only the windows still warm.
import { canvasTex, mixc, rng, LINE } from '../../fight/paint.js';
import { SHIPS, SIZES, HEADS } from './harbor-ships.js';
export const SUN = [250, 112, 43], SEA = 130, WALL = 226, CANNON = [184, 172], CW = 132, CH = 100;
export { SHIPS, SIZES, HEADS };
const WOOD = ['#e8a066', '#8a4c44', '#64343e', '#472638', '#2e1a30'], TILE = ['#f0b48c', '#6c6496', '#4c4880', '#383668', '#262450'], ROCK = ['#e8ac90', '#8a6488', '#694c78', '#4e3a68', '#352852'];
let LIT = [];                                              // lit windows of the layer being painted: they stay warm at night

function sky({ R, E }) {
  const C = ['#141338', '#221a4e', '#3a2464', '#5e3074', '#8c4078', '#c05a72', '#e88468', '#f8b070', '#fccc88'], r = rng(12), [sx, sy, sr] = SUN;
  for (let y = 0; y < SEA; y++) { const q = Math.min(7.99, y / SEA * 8), i = Math.floor(q); R(mixc(C[i], C[i + 1], Math.round((q - i) * 5) / 5), 0, y, 480, 1); }
  for (let i = 0; i < 90; i++) R(['#6a5ca8', '#a898e0', '#e8dcff'][Math.floor(r() * 3)], r() * 480, r() * r() * 70);
  // long thin clouds, lit from below
  for (const [x, y, w] of [[84, 58, 120], [150, 66, 70], [402, 50, 130], [346, 60, 66], [54, 84, 90], [438, 78, 90], [216, 82, 74], [300, 95, 84], [232, 107, 60], [128, 98, 70]]) {
    const hot = Math.abs(x - sx) < 110; E('#6a3470', x, y, w / 2, 2.6, 0.75); E(hot ? '#ffb47c' : '#d8687c', x + 4, y + 1.6, w / 2.3, 1.3, 0.9); E('#7a3c74', x - w * 0.2, y - 2, w / 5, 1.8, 0.7);
  }
}
// wooded hills on both sides, open in the middle where ships come in
function hills({ R, E }) {
  const [sx] = SUN, rows = [['#8a4a7c', '#f0a07c', x => 128 - Math.max(0, Math.abs(x - 262) - 26) * 0.2 - Math.sin(x * 0.05) * 4 - Math.sin(x * 0.021 + 2) * 5, 0], ['#5a3a70', '#d8808a', x => 132 - Math.max(0, Math.abs(x - 254) - 58) * 0.31 - Math.sin(x * 0.037 + 1) * 5 - Math.sin(x * 0.09) * 2, 1], ['#3c2c60', '#a8648c', x => 140 - Math.max(0, Math.abs(x - 258) - 104) * 0.44 - Math.sin(x * 0.045 + 4) * 4, 2]];
  for (const [col, rim, f, k] of rows) { const r = rng(5 + k); for (let x = 0; x < 480; x++) { let y = f(x); if (k) y -= (k === 2 ? 2.4 : 1.4) * Math.abs(Math.sin(x * (k === 2 ? 0.42 : 0.7) + Math.sin(x * 0.13) * 2)); y = Math.round(y); if (y >= SEA + 1) continue; R(col, x, y, 1, SEA + 2 - y);
    const face = Math.sign(sx - x) * (f(x + 3) - f(x - 3)) > -0.4; R(face ? rim : mixc(col, rim, 0.45), x, y); if (k && r() < 0.5) R(mixc(col, rim, 0.22), x, y + 2 + r() * (SEA - y) * 0.7, 1 + r() * 3, 1); if (r() < 0.06 * k) R(mixc(col, '#120a30', 0.4), x, y + 5 + r() * 16, 4, 2); } }
}
function water({ R, A }) {
  const r = rng(40), [sx] = SUN, C = ['#f0a070', '#c06c78', '#84487c', '#54387a', '#382c68', '#2a2458'];
  for (let y = SEA; y < WALL + 6; y++) { const q = Math.min(4.99, (y - SEA) / (WALL - SEA) * 5), i = Math.floor(q); R(mixc(C[i], C[i + 1], Math.round((q - i) * 5) / 5), 0, y, 480, 1); }
  // small waves, dark side and light side
  for (let i = 0; i < 420; i++) { const t = r() ** 0.7, y = SEA + 2 + t * (WALL - SEA), x = r() * 480, len = 2 + t * 13 * r(); A(i % 2 ? '#24204e' : (Math.abs(x - sx) < 130 ? '#f49c80' : '#9c6ca8'), i % 2 ? 0.35 : 0.5, x, y, len, 1); if (t > 0.5 && i % 3 === 0) A('#24204e', 0.3, x + 1, y + 1, len, 1); }
}
// a tiled roof seen from the front with turned-up corners, sun from the left or right
function roof(p, a, b, y, h, lift, side) {
  const { R } = p, m = (a + b) / 2, half = (b - a) / 2;
  for (let x = a; x < b; x++) { const u = Math.abs(x + 0.5 - m) / half, up = Math.round(lift * Math.max(0, u - 0.55) ** 2 * 5), t = Math.round(y + Math.max(0, (u - 0.62) / 0.38) * h * 0.86) - (u > 0.9 ? up : 0), e = y + h - up; if (e <= t) continue; R(LINE, x, t - 1, 1, e - t + 3);
    for (let yy = t; yy < e; yy++) { const g = ((x - m) * (0.75 + (yy - y) / h * 0.25)) % 3; let i = Math.abs(g) < 1 ? 3 : 2; if ((yy - y) % 4 === 3) i++; R(TILE[Math.min(4, i)], x, yy); } R(Math.sign(x - m) === side || u < 0.62 ? TILE[0] : TILE[1], x, t); R(TILE[1], x, e); }
  R(LINE, m - half * 0.6, y - 3, half * 1.2, 3); R(TILE[1], m - half * 0.6 + 1, y - 2, half * 1.2 - 2, 1);
}
function house(p, a, b, y, rh, wh, side, r, lit) {
  const { R } = p, w0 = y + rh + 1; R(LINE, a + 3, w0, b - a - 6, wh); R('#5c4470', a + 4, w0, b - a - 8, wh - 1); R('#3a2c56', a + 4, w0, b - a - 8, 3);
  for (let x = a + 6; x < b - 9; x += 8) { const on = r() < lit; if (on) LIT.push([x, w0 + 4, 6, wh - 5]); R(LINE, x - 1, w0 + 3, 8, wh - 4); for (let j = 0; j < wh - 5; j++) R(on ? mixc('#ffe6a4', '#f09850', j / wh) : '#33285a', x, w0 + 4 + j, 6, 1); R(on ? '#b05c3c' : '#221c44', x + 2, w0 + 4, 1, wh - 5); R(on ? '#b05c3c' : '#221c44', x, w0 + 6, 6, 1); } roof(p, a, b, y, rh, 3, side);
}
// fitted stones, as in Japanese castle walls: rough blocks, no two alike
function stones(p, x0, x1, y0, y1, size, seed, edge) {
  const { R } = p, r = rng(seed); R(LINE, x0, y0, x1 - x0, y1 - y0); let row = 0;
  for (let y = y0; y < y1; y += Math.round(size * 0.66), row++) for (let x = x0 - r() * size; x < x1;) { const w = size * (0.7 + r() * 0.8), a = Math.max(x0, Math.round(x)), b = Math.min(x1, Math.round(x + w - 1)), h = Math.min(y1 - y, Math.round(size * 0.66) - 1), k = r(); if (b > a) { const base = k < 0.3 ? 2 : 3; R(ROCK[base], a, y, b - a, h); R(ROCK[base - 1], a + 1, y, b - a - 2, 1); R(ROCK[4], a, y + h - 1, b - a, 1); if (size > 10) for (let i = 0; i < 5; i++) R(ROCK[base + (i % 2 ? 1 : -1)], a + 2 + r() * Math.max(1, b - a - 6), y + 2 + r() * (h - 4), 2 + r() * 3, 1); } x += w; }
  if (edge) R(ROCK[0], x0, y0, x1 - x0, 1);
}
// Deshima, the little walled island, tied to the town by one bridge
function deshima(p) {
  const { R, A, E } = p, r = rng(3), y = 172;
  for (let i = 5; i > 0; i--) E('#ffa860', 400, y - 10, 26 + i * 12, 7 + i * 4, 0.045);
  house(p, 372, 408, y - 32, 9, 13, -1, r, 0.6); house(p, 408, 450, y - 35, 10, 15, -1, r, 0.6); house(p, 346, 384, y - 24, 8, 12, -1, r, 0.9); house(p, 388, 428, y - 23, 8, 12, -1, r, 0.7);
  R(LINE, 382, y - 58, 1, 28); for (const [q, col] of [[0, '#e8743c'], [3, '#ffe0b8'], [6, '#5464a8']]) R(col, 383, y - 58 + q, 13, 3); // the Dutch flag over their island
  stones(p, 336, 446, y - 4, y + 9, 7, 8, true); R('#ffd8a8', 336, y - 4, 1, 12); R('#3a2850', 336, y - 7, 110, 3); R(TILE[1], 336, y - 8, 110, 1);
  for (let x = 446; x < 480; x++) { const h = Math.round(5 * Math.sin((x - 446) / 34 * Math.PI)); R(LINE, x, y - 6 - h, 1, 5); R(WOOD[1], x, y - 5 - h); R(WOOD[2], x, y - 4 - h, 1, 2); if (x % 5 === 0) R(WOOD[2], x, y - 11 - h, 1, 6); R(WOOD[0], x, y - 11 - h); if (x % 11 === 0) R('#2e1a30', x, y - 1 - h, 2, 12 + h); }
  for (let i = 0; i < 70; i++) { const x = 340 + r() * 104, j = r() * 24; A(i % 3 ? '#241c4c' : '#ffb070', i % 3 ? 0.4 : 0.55 * (1 - j / 26), x, y + 9 + j, 3 + r() * 8, 1); }
}
// the town climbs the hill on the left, up to a temple gate and its pagoda
function town(p) {
  const { R, A, E } = p, r = rng(21); for (let i = 5; i > 0; i--) E('#ff9c5c', 40, 150, 22 + i * 12, 8 + i * 6, 0.04);
  for (let k = 0; k < 3; k++) { const y = 66 + k * 14, h = 21 + k * 4; R(LINE, 44 - 9 - k, y + 6, 20 + k * 2, 10); R('#5a3c68', 45 - 9 - k, y + 6, 18 + k * 2, 9); LIT.push([39 - k, y + 9, 10, 5]); for (let q = 0; q < 3; q++) R(k ? '#ffc878' : '#e89058', 39 + q * 4 - k, y + 9, 2, 5); roof(p, 45 - h, 45 + h, y, 7, 5, 1); } R(LINE, 44, 48, 3, 17); R('#f0b48c', 45, 48, 1, 16); for (const y of [51, 54, 57, 60]) R(LINE, 42, y, 7, 1);
  house(p, -14, 28, 106, 8, 12, 1, r, 0.5); house(p, 62, 98, 112, 8, 11, 1, r, 0.6); house(p, 22, 66, 114, 9, 13, 1, r, 0.5); house(p, -10, 34, 132, 9, 14, 1, r, 0.6); house(p, 78, 116, 132, 8, 12, 1, r, 0.5); house(p, 34, 82, 134, 10, 14, 1, r, 0.6);
  stones(p, 0, 122, 158, 168, 8, 4, true); R('#ffd8a8', 121, 158, 1, 10); for (let i = 0; i < 60; i++) { const x = r() * 118, j = r() * 22; A(i % 3 ? '#241c4c' : '#ffa868', i % 3 ? 0.4 : 0.5 * (1 - j / 24), x, 168 + j, 3 + r() * 8, 1); }
}
function pine(p) { // a leaning pine at the right edge frames the bay
  const { R, E, P } = p, r = rng(9); P(LINE, [[480, 196], [466, 150], [470, 96], [452, 52], [457, 50], [476, 92], [474, 146], [484, 180]]); P('#4a2a40', [[480, 188], [468, 150], [472, 96], [455, 54], [457, 53], [474, 94], [472, 148], [482, 178]]); for (let y = 56; y < 180; y += 2) { const x = y < 96 ? 454 + (y - 54) * 0.42 : y < 150 ? 472 - (y - 96) * 0.07 : 468 + (y - 150) * 0.32; R('#d88468', x - 1, y, 1, 1 + (r() > 0.5)); }
  P(LINE, [[470, 90], [436, 80], [418, 84], [436, 77], [471, 84]]); P(LINE, [[474, 130], [448, 122], [474, 126]]);
  for (const [x, y, w, h] of [[456, 46, 34, 9], [476, 30, 26, 9], [424, 76, 25, 7], [446, 117, 19, 6], [484, 68, 24, 8]]) {
    E('#120e2a', x, y + 3, w, h * 0.75); const n = Math.round(w / 3.4);
    for (let row = 0; row < 3; row++) for (let i = 0; i <= n; i++) { const u = i / n * 2 - 1, k = 1 - row * 0.02, X = x + u * w * (0.72 + row * 0.12) * k, Y = y - h * 0.8 * Math.sqrt(Math.max(0, 1 - u * u)) * (1 - row * 0.42) + row * h * 0.42 + r() * 2, q = 4.4 + r() * 2.2; E('#120e2a', X, Y + 0.6, q + 1, 3.8); E(row ? '#28264c' : '#343660', X, Y, q, 2.9); E(row === 2 ? '#28264c' : '#484a74', X - 1, Y - 1, q * 0.66, 1.5); if (u < 0.45 && row < 2) R(u < -0.35 ? '#f0a07c' : '#a86c80', X - q * 0.7, Y - 2.6, q * 0.9, 1); if (u < -0.8) R('#f0a07c', X - q, Y - 1, 1, 2); }
  }
}
function lantern(p, x, y) { const { R, E, P } = p; for (let i = 7; i > 0; i--) E('#ffa850', x, y - 23, 5 + i * 5, 5 + i * 5, 0.055);
  R(LINE, x - 9, y - 6, 18, 7); R(ROCK[2], x - 8, y - 5, 16, 5); R(ROCK[1], x - 8, y - 5, 16, 1); R(LINE, x - 4, y - 16, 8, 11); R(ROCK[2], x - 3, y - 16, 6, 11); R(ROCK[1], x - 3, y - 16, 1, 11); R(LINE, x - 9, y - 19, 18, 4); R(ROCK[1], x - 8, y - 18, 16, 1); R(ROCK[3], x - 8, y - 17, 16, 1); R(LINE, x - 7, y - 29, 14, 10); R(ROCK[2], x - 6, y - 28, 12, 9); R('#ffb860', x - 4, y - 27, 8, 7); R('#fff0b8', x - 2, y - 26, 4, 5); P(LINE, [[x - 13, y - 28], [x - 5, y - 37], [x + 5, y - 37], [x + 13, y - 28]]); P(ROCK[2], [[x - 11, y - 29], [x - 4, y - 36], [x + 4, y - 36], [x + 11, y - 29]]); R(ROCK[0], x - 4, y - 36, 5, 1); R(ROCK[1], x - 10, y - 30, 20, 1); R(LINE, x - 2, y - 41, 4, 5); R(ROCK[1], x - 1, y - 40, 2, 3); }

function splash(p, x, y, k) { // k from 0 to 1: it shoots up, hangs, and falls back into a widening ring
  const { R, A, E } = p, r = rng(4), up = k < 0.35 ? (k / 0.35) ** 0.6 : 1 - ((k - 0.35) / 0.65) ** 2, wide = 0.45 + k * 0.75, C = ['#fffaf0', '#ffe2c0', '#e8a89c', '#a8708c'];
  E('#ffe2c0', x, y, 19 * wide, 4.4 * wide, 0.5 * (1 - k)); E('#54387a', x, y, 15 * wide, 3 * wide, 0.7 * (1 - k));
  for (const [dx, h, w, lean] of [[0, 44, 4.6, 0], [-5, 27, 3, -6], [6, 24, 3, 7], [-9, 14, 2.4, -7], [10, 13, 2.4, 8]]) for (let j = 0; j < h * up; j++) { const v = j / h, half = w * (1 - v) ** 0.55 * (0.85 + 0.15 * Math.sin(j * 1.3 + dx)), cx = x + dx + lean * v * v; for (let q = Math.ceil(-half); q <= half; q++) { const s = q / (half + 0.5); R(C[s < -0.35 ? 0 : s < 0.2 ? 1 : s < 0.7 ? 2 : 3], cx + q, y - j); } }
  for (let i = 0; i < (k < 0.9 ? 26 : 0); i++) { const a = -0.25 - r() * 2.6, q = (16 + r() * 24) * (0.4 + k * 0.8), fall = k * k * 26; R(C[Math.floor(r() * 2)], x + Math.cos(a) * q * 0.62, Math.min(y, y - 4 + Math.sin(a) * q + fall), 1, 1 + (r() > 0.6)); }
  for (const [w, a] of [[24, 0.55], [16, 0.95]]) for (let t = 0; t < 6.28; t += 0.04) if (Math.sin(t * 7 + w) > -0.6) A('#fff0d8', a * (1 - k * 0.8), x + Math.cos(t) * w * wide, y + 1 + Math.sin(t) * w * 0.24 * wide);
}
// the harbor wall: a low stone lip, then the paved walk the gunners stand on, slabs wider the nearer they are
function rampart(p) {
  const { R, A, E } = p, r = rng(14); stones(p, 0, 480, WALL, WALL + 11, 16, 14, true); R(LINE, 0, WALL + 11, 480, 1); let y = WALL + 12;
  for (const h of [6, 8, 10, 14]) { const k = (y - 150) / 90; for (let x = 0; x < 480; x++) { const q = (x - 250) / k + 5000 + h * 9, m = q % 34, d = Math.floor(q / 34) * 7 + h; for (let j = 0; j < h; j++) { const i = j === h - 1 || m < 1.1 ? 4 : j === 0 ? 2 : 3; R(i === 3 && d % 3 === 0 ? mixc(ROCK[3], ROCK[2], 0.4) : i === 3 && d % 5 === 1 ? mixc(ROCK[3], ROCK[4], 0.4) : ROCK[i], x, y + j); } } for (let i = 0; i < 60; i++) A(i % 2 ? ROCK[4] : ROCK[1], 0.35, r() * 480, y + 1 + r() * (h - 2), 2 + r() * 5, 1); y += h; }
  for (let i = 5; i > 0; i--) E('#ff9c5c', 250, WALL + 13, 60 + i * 34, 3 + i * 3, 0.05); A('#120c2c', 0.4, 0, WALL + 12, 480, 2); for (let i = 0; i < 4; i++) A('#1a1238', 0.13, 0, 252 + i * 5, 480, 30);
  for (let x = 0; x < 480; x++) if (Math.abs(x - 250) < 130 && r() < 0.6) R('#ffd8a8', x, WALL);
}

// the same picture after dark: cold and low, with the lit windows put back
function night(S, key, from) {
  if (S.textures.exists(key)) return key;
  const src = S.textures.get(from).getSourceImage(), lit = src.lit || [], t = S.textures.createCanvas(key, src.width, src.height), c = t.getContext(); c.drawImage(src, 0, 0);
  const d = c.getImageData(0, 0, src.width, src.height), a = d.data; for (let i = 0; i < a.length; i += 4) { const l = a[i] * 0.4 + a[i + 1] * 0.4 + a[i + 2] * 0.2; a[i] = l * 0.3 + a[i] * 0.1 + 6; a[i + 1] = l * 0.36 + a[i + 1] * 0.08 + 6; a[i + 2] = l * 0.55 + a[i + 2] * 0.22 + 20; } c.putImageData(d, 0, 0);
  for (const [x, y, w, h] of lit) c.drawImage(src, x, y, w, h, x, y, w, h); t.refresh(); return key;
}
const layer = (S, key, w, h, paint) => { if (S.textures.exists(key)) return key; LIT = []; canvasTex(S, key, w, h, paint); S.textures.get(key).getSourceImage().lit = LIT; return key; };
export const skyTex = S => canvasTex(S, 'harbor_sky', 480, 270, p => { sky(p); p.R('#54387a', 0, SEA, 480, 140); });
export function paintBack(S) {
  canvasTex(S, 'harbor_sky_n', 480, SEA + 2, ({ R, E }) => {
    const C = ['#070822', '#0b0d2e', '#11133c', '#1a1a4c', '#28235a', '#3c2f68', '#573f74'], r = rng(12); for (let y = 0; y < SEA + 2; y++) { const q = Math.min(5.99, y / SEA * 6), i = Math.floor(q); R(mixc(C[i], C[i + 1], Math.round((q - i) * 5) / 5), 0, y, 480, 1); }
    for (let i = 0; i < 230; i++) R(['#5a60ac', '#8890dc', '#d0d8ff'][Math.floor(r() * 3)], r() * 480, r() * r() * 112); for (let i = 0; i < 12; i++) { const x = r() * 480, y = 48 + r() * 50; R('#ffffff', x, y); for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) R('#6c78cc', x + a, y + b); }
    for (const [x, y, w] of [[84, 58, 120], [402, 50, 130], [438, 78, 90], [128, 98, 70], [300, 95, 84]]) { E('#1c1c4c', x, y, w / 2, 2.4, 0.8); E('#3c3a78', x + 4, y + 1.6, w / 2.4, 1, 0.8); }
  });
  canvasTex(S, 'harbor_sun', 280, 230, ({ E }) => { const x = 140, y = 115, r = SUN[2]; for (let i = 10; i > 0; i--) E('#ffb86c', x, y, r + i * 9, r + i * 7, 0.035); E('#ffd488', x, y, r, r); E('#ffe8a8', x, y - 2, r - 5, r - 6); E('#fff6d0', x, y - 5, r - 15, r - 16); });
  for (let k = 0; k < 3; k++) canvasTex(S, 'harbor_road_' + k, 200, WALL - SEA + 4, ({ A }) => { const r = rng(40 + k * 7); for (let y = 0; y < WALL - SEA + 4; y++) { const t = y / (WALL - SEA), w = 32 + Math.sin(y * 0.9 + k * 2) * 7 + t * 34, n = Math.round(9 - t * 4); for (let i = 0; i < n; i++) { const o = (r() + r() - 1) * w, len = 3 + r() * (6 + t * 16) * (1 - Math.abs(o) / w * 0.7); A(['#ffb478', '#ffd890', '#fff2c0'][Math.floor(r() * 3)], (1 - Math.abs(o) / w * 0.6) * (0.95 - t * 0.3), 100 + o - len / 2, y, len, 1); } } });
  layer(S, 'harbor_land', 480, WALL + 8, p => { hills(p); water(p); town(p); }); night(S, 'harbor_land_n', 'harbor_land');
  layer(S, 'harbor_isle', 480, 200, deshima); night(S, 'harbor_isle_n', 'harbor_isle');
}
export function paintFront(S) {
  layer(S, 'harbor_wall', 480, 270, rampart); night(S, 'harbor_wall_n', 'harbor_wall'); layer(S, 'harbor_pine', 480, 270, pine); night(S, 'harbor_pine_n', 'harbor_pine');
  canvasTex(S, 'harbor_lamp', 90, 90, p => lantern(p, 45, 68));
  for (let k = 0; k < 8; k++) canvasTex(S, 'harbor_splash_' + k, 72, 64, p => splash(p, 36, 54, k / 7));
  canvasTex(S, 'harbor_aim', 44, 20, ({ R }) => { for (const [col, g] of [[LINE, 1], ['#fff4d8', 0]]) { for (let t = 0; t < 6.28; t += 0.02) if (Math.abs(Math.sin(t * 2)) > 0.35) R(col, 21.5 + Math.cos(t) * 18 - g, 9.5 + Math.sin(t) * 6.5 - g, 1 + g * 2, 1 + g * 2); R(col, 21 - g, 9 - g, 2 + g * 2, 2 + g * 2); } });
  for (let k = 0; k < 3; k++) canvasTex(S, 'harbor_ball_' + k, 9, 9, ({ E }) => { const r = 4 - k; E(LINE, 4.5, 4.5, r + 0.4, r + 0.4); E('#4c4670', 4.5, 4.5, r - 0.6, r - 0.6); E('#e8b498', 4, 3.6, r * 0.35, r * 0.35); });
  canvasTex(S, 'harbor_gull', 9, 4, ({ R }) => { R('#3a2050', 4, 2); R('#3a2050', 2, 1, 2, 1); R('#3a2050', 5, 1, 2, 1); R('#3a2050', 0, 2, 2, 1); R('#3a2050', 7, 2, 2, 1); });
  canvasTex(S, 'harbor_glow', 40, 40, ({ E }) => { for (let i = 8; i > 0; i--) E('#ffa850', 20, 20, i * 2.4, i * 2.4, 0.07); });
  // the notice board: planks on two posts, with room for the banned ships
  canvasTex(S, 'harbor_board', 156, 70, ({ R }) => { for (const x of [12, 138]) { R(LINE, x, 54, 7, 16); R(WOOD[2], x + 1, 54, 5, 15); R(WOOD[1], x + 1, 54, 1, 15); } R(LINE, 0, 2, 156, 63); for (let y = 0; y < 5; y++) { R(['#7a4a48', '#6c4044', '#64383f', '#5e3640', '#54303c'][y], 1, 4 + y * 12, 154, 11); R('#a06a58', 1, 4 + y * 12, 154, 1); const r = rng(5 + y); for (let i = 0; i < 26; i++) R(y === 4 ? '#472638' : '#54303c', 2 + r() * 146, 6 + y * 12 + r() * 8, 4 + r() * 10, 1); } R(LINE, 0, 0, 156, 4); R(TILE[2], 1, 0, 154, 3); R(TILE[0], 1, 0, 154, 1); });
  canvasTex(S, 'harbor_x', 11, 11, ({ R }) => { for (const [o, col] of [[1, LINE], [0, '#ff4a40']]) for (let i = 0; i < 7; i++) { R(col, 2 + i - o, 2 + i - o, 1 + o * 2, 1 + o * 2); R(col, 8 - i - o, 2 + i - o, 1 + o * 2, 1 + o * 2); } });
}
// The sprites come as two files. Once they are here: name every ship picture, and make each one's broken mirror image for the water.
export function loadSprites(S, done) {
  if (S.textures.exists('harbor_mirror')) { done(); return; }
  const need = [['harbor_ships', 'nagasaki-ships'], ['harbor_gun', 'nagasaki-cannon']].filter(([k]) => !S.textures.exists(k)), go = () => {
    if (S.textures.exists('harbor_mirror')) { done(); return; } if (!S.textures.exists('harbor_ships') || !S.textures.exists('harbor_gun')) return;
    const tx = S.textures.get('harbor_ships'), src = tx.getSourceImage(), m = S.textures.createCanvas('harbor_mirror', src.width, src.height), c = m.getContext();
    for (const k in SHIPS) { const [x, y, w, h, , foot] = SHIPS[k], n = Math.floor(Math.min(h, foot) * 0.55); tx.add(k, 0, x, y, w, h); for (let j = 0; j < n; j++) { if (j % 4 === 3) continue; const dx = Math.round(Math.sin(j * 1.2) * (0.5 + j * 0.05)), sy = y + foot - 1 - Math.floor(j / 0.55); if (sy < y) break; c.globalAlpha = 0.85 * (1 - j / n); c.drawImage(src, x, sy, w - Math.abs(dx), 1, x + Math.max(0, dx), y + j, w - Math.abs(dx), 1); } m.add(k, 0, x, y, w, Math.max(1, n)); }
    c.globalAlpha = 1; m.refresh(); const g = S.textures.get('harbor_gun'); for (let i = 0; i < 17; i++) g.add('g' + i, 0, i * CW, 0, CW, CH); done();
  };
  if (!need.length) { go(); return; }
  need.forEach(([k, f]) => S.load.image(k, `assets/minigames/${f}.png`)); S.load.once('complete', go); S.load.start();
}
// the small pictures on the story pages: a trader and a missionary ship in the sun, then the cannon waiting for one
export function pageTex(S, i) {
  const key = 'harbor_page_' + i; if (S.textures.exists(key)) return key;
  const im = k => S.textures.get(k).getSourceImage(), t = S.textures.createCanvas(key, 120, 96), c = t.getContext(), ox = -190, oy = i ? -150 : -84; c.fillStyle = '#54387a'; c.fillRect(0, 0, 120, 96); t.refresh();
  // the pages open before the ships have loaded: the picture fills in when they are here
  loadSprites(S, () => { if (!S.textures.exists(key)) return; paintBack(S);
  c.drawImage(im('harbor_sky'), ox, oy); c.drawImage(im('harbor_sun'), SUN[0] - 140 + ox, SUN[1] - 115 + oy); c.drawImage(im('harbor_land'), ox, oy); c.drawImage(im('harbor_road_0'), SUN[0] - 100 + ox, SEA + oy);
  const ship = (k, x, y) => { const [a, b, w, h, mid, foot] = SHIPS[k]; c.drawImage(im('harbor_ships'), a, b, w, h, x - mid, y - foot, w, h); };
  if (i) { ship('mission_-30_3', 72, 56); c.drawImage(im('harbor_gun'), 8 * CW, 0, CW, CH, CANNON[0] + ox, 42, CW, CH); } else { ship('mission_0_2', 88, 62); ship('portugal_0_4', 42, 84); }
  t.refresh(); });
  return key;
}

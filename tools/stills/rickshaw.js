// One still picture for Monsoon Rickshaw (chapter 25, Kerala, India, around 2000). D judges it before anything is built.
// Light plan: a huge low sun in the last gap under the storm clouds. Everything facing it gets a hot rim, everything else is deep plum and teal, and the flooded street doubles it all.
import { canvasTex, painter, rng } from '../../src/fight/paint.js';
import { heroKey } from '../../src/core/skin.js';
import { sheetFor, heroFrame } from '../../src/core/heroanim.js';
import { paintPeople } from '../../src/core/people.js';
const INK = '#140c20', W = 480, H = 270, HZ = 142, ST = 184, SUN = [286, 128, 47];
const inside = (q, x, y) => { let k = false; for (let i = 0, j = q.length - 1; i < q.length; j = i++) { const [ax, ay] = q[i], [bx, by] = q[j]; if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) k = !k; } return k; };
// fills a shape dot by dot: f(x, y) gives the color
const shape = (p, q, f) => { const X = q.map(a => a[0]), Y = q.map(a => a[1]); for (let y = Math.floor(Math.min(...Y)); y <= Math.max(...Y); y++) for (let x = Math.floor(Math.min(...X)); x <= Math.max(...X); x++) if (inside(q, x + 0.5, y + 0.5)) { const c = f(x, y); if (c) p.R(c, x, y); } };
const line = (p, col, x0, y0, x1, y1, w = 1) => { const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); for (let i = 0; i <= n; i++) p.R(col, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, w, w); };

function sky(p) {
  const { R } = p, B = ['#2a2648', '#342a50', '#422e58', '#563460', '#74385c', '#a84c54', '#dc7446', '#f8a444', '#ffd07c'], at = [0, 26, 48, 66, 82, 97, 110, 122, 134];
  for (let y = 0; y < HZ + 4; y++) for (let x = 0; x < W; x++) { const d = Math.abs(x - SUN[0]) / 240, v = y - d * d * 34 + Math.sin(x * 0.021 + y * 0.05) * 3 + Math.sin(x * 0.057) * 1.6; let i = 0; while (i < 8 && v > at[i + 1]) i++; R(B[i], x, y); }
  for (let y = SUN[1] - SUN[2]; y < HZ + 4; y++) for (let x = SUN[0] - SUN[2]; x < SUN[0] + SUN[2]; x++) { const r = Math.hypot(x - SUN[0], y - SUN[1]); if (r < SUN[2]) R(r > SUN[2] - 3 ? '#ffd888' : y > 126 ? '#ffe8a4' : '#fff4cc', x, y); }
  // long flat storm clouds, dark on top, burning underneath
  // each bank is a heap of flat slabs that thin out at the ends: nearly black on top, plum below, and a hot broken edge where the sun gets under it
  const rnd = rng(7), bank = (cx, cy, w, n, th, [a, b, c, d]) => { for (let k = 0; k < n; k++) { const L = w * (1 - Math.abs(k - n * 0.62) / n * 0.9) * (0.75 + rnd() * 0.4), x0 = cx - L + (rnd() - 0.5) * w * 0.5, y0 = cy + k * th; for (let x = 0; x < L * 2; x++) { const u = Math.min(x, L * 2 - x), t = u < 5 ? 1 : u < 14 ? th - 1 : th + 1; R(k > n - 3 ? b : a, x0 + x, y0 - (t >> 1), 1, t); } if (k >= n - 2) for (let x = 6; x < L * 2 - 6; x++) { const near = 1 - Math.min(1, Math.abs(x0 + x - SUN[0]) / 260), on = Math.sin((x0 + x) * 0.07 + k * 2) + Math.sin((x0 + x) * 0.023) > 0.7 - near * 1.7; if (on) { R(c, x0 + x, y0 + (th >> 1), 1, k === n - 1 ? 2 : 1); if (near > 0.45 && k === n - 1) R(d, x0 + x, y0 + (th >> 1) + 1, 1, 1); } } } };
  const HI = ['#16142c', '#241c3a', '#7c3c58', '#c05c50'], MID = ['#1e1832', '#38244a', '#a84c50', '#f08c48'], LOW = ['#38223e', '#5c3048', '#e07844', '#ffc468'];
  bank(90, -4, 250, 6, 5, HI); bank(400, 0, 230, 6, 5, HI); bank(250, 26, 180, 4, 4, HI); bank(40, 40, 130, 4, 4, MID); bank(440, 44, 120, 4, 4, MID); bank(210, 56, 120, 3, 4, MID); bank(120, 76, 80, 3, 3, LOW); bank(372, 80, 74, 3, 3, LOW); bank(240, 90, 46, 2, 2, LOW);
  // rain falling far away, out of the darkest clouds
  for (let i = 0; i < 90; i++) { const x = rnd() < 0.5 ? rnd() * 190 : 352 + rnd() * 130, y = 60 + rnd() * 40; for (let j = 0; j < 22; j++) if (j % 7 < 5) R('#4c3458', x - j * 0.25, y + j, 1, 1); }
}
function palm(p, x, y, h, lean, s, C) {   // C: trunk, trunk light, leaf, leaf mid, leaf light
  const { R } = p; let tx = x, ty = y; for (let i = 0; i <= h; i++) { const u = i / h, X = x + lean * u * u, Y = y - i, w = Math.max(1, Math.round((3.4 - u * 1.6) * s)); R(C[0], X, Y, w + 1, 1); if (i % 5 < 3) R(C[1], X + w, Y, 1, 1); tx = X + 1; ty = Y; }
  for (const [a, l, dr] of [[-2.9, 1, 0.9], [-2.4, 1.05, 0.7], [-1.9, 0.9, 0.55], [-1.2, 0.85, 0.6], [-0.6, 0.95, 0.8], [-0.1, 0.9, 1], [3.5, 0.9, 1.1], [0.4, 0.62, 1.2]]) { const L = 30 * s * l; let X = tx, Y = ty; for (let i = 0; i < L; i++) { const u = i / L; X = tx + Math.cos(a) * i * 0.96 - u * u * 5 * s; Y = ty + Math.sin(a) * i * 0.8 + u * u * 22 * s * dr; const n = Math.round((3 + 8 * Math.sin(Math.min(1, u * 1.25) * Math.PI * 0.86)) * s); for (let j = 0; j < n; j++) if ((i + (j >> 1)) % 3 < 2) R(j === n - 1 ? C[3] : C[2], X - j * 0.35, Y + j, 1, 1); R(Math.cos(a) > 0 || Y < ty - 6 * s ? C[4] : C[3], X, Y, 1, 1); } }
  for (const [a, b] of [[-2, 2], [2, 3], [0, 4]]) { R(C[0], tx + a * s, ty + b * s, 3 * s, 3 * s); R(C[1], tx + a * s + 2 * s - 1, ty + b * s, 1, 1); }
}
function far(p) {
  const { R } = p, rnd = rng(3); for (let y = HZ; y < ST; y++) for (let x = 0; x < W; x++) { const d = Math.abs(x - SUN[0]) + Math.sin(y * 1.7) * 7, w = 40 - (y - HZ) * 0.35; R(d < w * 0.55 && (y % 3 || d < 9) ? '#ffe09c' : d < w ? (y % 2 ? '#f8a44c' : '#d87048') : (y * 7 + (x >> 4) * 5) % 9 < 2 ? '#a85458' : '#6c3c5c', x, y); }
  for (let x = 0; x < W; x++) { const h = 5 + Math.round(3 * Math.sin(x * 0.11) + 2 * Math.sin(x * 0.31)), near = Math.abs(x - SUN[0]) < 42; R(near ? '#9c4848' : '#5c3454', x, HZ - h, 1, h + 1); }
  for (const [x, h, l, s] of [[214, 30, -6, 0.42], [226, 22, 5, 0.36], [338, 34, 7, 0.46], [350, 24, -4, 0.38], [330, 20, -5, 0.32]]) palm(p, x, HZ, h, l, s, ['#6c3a50', '#e08850', '#5c3450', '#7c4050', '#f0a058']);
  // a boat going home, its long curved hull black against the light
  for (let x = -26; x <= 26; x++) { const u = x / 26, up = Math.round(u * u * u * u * 8); R('#3c2038', 268 + x, 157 - up, 1, 5 - Math.round(Math.abs(u) * 3)); R('#e88c4c', 268 + x, 156 - up, 1, 1); } for (const [a, b, w, h] of [[257, 145, 4, 7], [256, 151, 2, 5], [260, 151, 2, 5], [257, 141, 4, 4], [255, 141, 8, 1], [260, 146, 5, 2]]) R('#3c2038', a, b, w, h); R('#f0a058', 260, 142, 1, 9); line(p, '#3c2038', 263, 134, 268, 164); void rnd;
}
// a house seen from its corner: the front looks at us, the right side looks at the sun
function house(p, o) {
  const { R } = p, { x, y, w, h, d, rh } = o, k = 0.34, sx = x + w, e = 7, [a, b, c, dd] = o.wall, [s0, s1, s2] = o.side;
  shape(p, [[sx, y - h], [sx + d, y - h - d * k + 4], [sx + d, y - d * k], [sx, y]], (X, Y) => { const u = X - sx, v = Y + u * k; return u === 0 ? s2 : v > y - 6 ? s0 : v < y - h + 9 ? s0 : s1; });
  R(b, x, y - h, w, h); R(a, x, y - h, w, 9); R(c, x, y - 7, w, 1); R(a, x, y - 6, w, 6); for (let i = 0; i < w; i += 1) if ((i * 37 + 11) % 23 < 2) R(dd, x + i, y - 9 - (i * 13) % (h - 22), 2, 1); R(INK, x - 1, y - h, 1, h);
  o.front(p, x, y); if (o.right) o.right(p, sx, y, k);
  // tiled roof: rows of clay tiles, each with a dark lower lip
  const L = [x - e, y - h + 4], M = [sx + e - 2, y - h + 4], N = [sx + d + 5, y - h - d * k + 5], T0 = [x + 20, y - h - rh], T1 = [sx + d * 0.35 - 8, y - h - rh - 3];
  shape(p, [M, N, T1], (X, Y) => { const v = Y + (X - M[0]) * k * 0.9; const r = Math.floor(v) % 5; return r === 0 ? '#7c3030' : (X + (Math.floor(v / 5) % 2) * 2) % 5 === 0 ? '#b04c38' : r === 1 ? '#ffb464' : '#e07c48'; });
  shape(p, [L, M, T1, T0], (X, Y) => { const r = (Y + 500) % 5, q = (X + (Math.floor(Y / 5) % 2) * 3) % 6; return r === 4 ? '#2c1428' : q === 0 ? '#44202e' : r === 0 ? '#8c4440' : (X * 7 + Math.floor(Y / 5) * 13) % 17 < 3 ? '#542634' : '#6c3038'; });
  line(p, '#ffb060', T0[0], T0[1] - 1, T1[0], T1[1] - 1, 1); line(p, '#a04c40', T0[0], T0[1], T1[0], T1[1], 2); line(p, '#ffa458', T1[0], T1[1], M[0], M[1], 1); line(p, INK, L[0], L[1], M[0], M[1], 2); R('#8c4440', L[0], L[1] - 1, M[0] - L[0], 1); line(p, '#5c2430', M[0], M[1] + 1, N[0], N[1] + 1, 1);
}
const lampWin = (p, x, y, w, h, tv) => { const { R } = p; R(INK, x - 2, y - 2, w + 4, h + 4); R('#5c3828', x - 1, y - 1, w + 2, h + 2); R(tv ? '#5c9cc8' : '#f0a848', x, y, w, h); R(tv ? '#a8dcec' : '#ffd884', x + 1, y + 1, w - 2, h >> 1); for (let i = 3; i < w; i += 4) R('#3c2430', x + i, y, 1, h); R('#3c2430', x, y + (h >> 1), w, 1); R('#8c5c3c', x - 2, y + h + 1, w + 4, 1); };
// a satellite dish: a shallow bowl on a bent pipe, seen half from the side, with its little arm sticking out in front
function dish(p, x, y, s, t = 1) { const { R, E } = p, X = a => x + a * t * s; line(p, INK, x, y + 9, x, y - 4 * s, 3); line(p, '#8c7480', x + 1, y + 8, x + 1, y - 3 * s, 1); for (const [col, a, rx, ry, b] of [[INK, 0, 7, 10.4, 8], [INK, 3, 5.4, 10.4, 8], ['#5c5470', 0, 6, 9.4, 8], ['#f0dcc0', 3, 4.4, 9.4, 8], ['#b89c9c', 3.6, 3.2, 7.6, 8], ['#8c7888', 4.4, 1.9, 5, 8]]) E(col, X(a), y - b * s, rx * s, ry * s); line(p, INK, X(3), y - 1 * s, X(13), y - 7 * s, 2); line(p, INK, X(4), y - 14 * s, X(13), y - 8 * s, 1); R(INK, X(13) - 2, y - 9 * s - 1, 5, 5); R('#e8584c', X(13) - 1, y - 9 * s, 3, 3); }
function ground(p, x0, x1) {   // a wet garden running down into the water
  const { R } = p; for (let x = x0; x < x1; x++) { const u = Math.min(1, (x1 - x) / 26, 1), top = ST - Math.round(17 * Math.sqrt(Math.max(0, u))) + Math.round(Math.sin(x * 0.4)); for (let y = top; y < ST; y++) R(y === top ? '#e89850' : y < top + 3 ? '#8c5444' : (x * 5 + y * 11) % 13 < 2 ? '#74443c' : '#4c2c38', x, y); if (x % 3 === 0) { const h = 2 + (x * 7) % 5; for (let k = 0; k < h; k++) R(k === h - 1 ? '#f0b058' : '#3c4440', x + (k >> 1), top - k); } }
}
function town(p) {
  const { R, E } = p; ground(p, 96, 160); ground(p, 460, 500);
  palm(p, 132, 176, 104, 22, 1, ['#2c1a34', '#c86c48', '#1c2438', '#2c4448', '#e09450']); palm(p, 372, 172, 96, -14, 0.9, ['#2c1a34', '#c86c48', '#1c2438', '#2c4448', '#e09450']);
  // the family house: a deep veranda, lamps lit, somebody already watching TV
  house(p, { x: -14, y: ST - 1, w: 118, h: 58, d: 34, rh: 34, wall: ['#1c2c40', '#2c4c58', '#50787c', '#24404e'], side: ['#8c4840', '#d8804c', '#ffc474'], front(q, x, y) {
    lampWin(q, x + 26, y - 42, 17, 19, true); lampWin(q, x + 80, y - 42, 17, 19, false); q.R(INK, x + 53, y - 44, 18, 44); q.R('#6c3c2c', x + 54, y - 43, 16, 43); q.R('#f0b050', x + 56, y - 41, 12, 41); q.R('#ffdc90', x + 58, y - 39, 8, 24);
    // grandmother waiting in the doorway
    q.R('#3c2030', x + 59, y - 18, 7, 18); q.R('#3c2030', x + 58, y - 14, 9, 8); q.E('#3c2030', x + 62.5, y - 22, 3.4, 4); q.R('#e8944c', x + 65, y - 18, 1, 16);
    // veranda: lean-to roof on wooden posts, and three steps
    for (let i = 0; i < 9; i++) { q.R(i === 8 ? '#2c1428' : i % 3 === 2 ? '#3c1c2c' : i % 3 ? '#6c3038' : '#8c4440', x + 6 - i, y - 55 + i, 108 + i * 2, 1); } for (const a of [10, 47, 75, 110]) { q.R(INK, x + a - 1, y - 46, 5, 46); q.R('#5c3830', x + a, y - 46, 3, 46); q.R('#e0884c', x + a + 2, y - 46, 1, 42); q.R('#8c5c40', x + a - 1, y - 46, 5, 2); }
    q.R('#50445c', x + 4, y - 4, 112, 4); q.R('#8c7480', x + 4, y - 5, 112, 1); q.R('#3c3048', x + 48, y - 2, 28, 3);
  }, right(q, x, y) { q.R('#5c2c34', x + 11, y - 41, 11, 16); q.R('#ffb858', x + 12, y - 40, 9, 14); q.R('#5c2c34', x + 16, y - 40, 1, 14); } });
  dish(p, 74, 78, 1.15);
  // the shop: jeans, TVs and a phone booth, everything new from far away
  house(p, { x: 366, y: ST - 1, w: 100, h: 60, d: 40, rh: 30, wall: ['#2c2040', '#4c3054', '#7c5068', '#40284a'], side: ['#8c4840', '#d8804c', '#ffc474'], front(q, x, y) {
    q.R(INK, x + 5, y - 34, 90, 33); q.R('#c87c3c', x + 6, y - 33, 88, 32); q.R('#f8c064', x + 6, y - 33, 88, 17); q.R('#5c3430', x + 6, y - 14, 88, 2); q.R('#8c5438', x + 6, y - 12, 88, 11); q.R('#b0703f', x + 6, y - 12, 88, 1);
    // jeans on a line, then three TV sets
    for (const [a, c1, c2] of [[10, '#2c4c84', '#5480bc'], [21, '#243c6c', '#4468a4'], [32, '#345c94', '#6c98cc']]) { q.R(c1, x + a, y - 31, 8, 5); q.R(c1, x + a, y - 26, 3, 10); q.R(c1, x + a + 5, y - 26, 3, 10); q.R(c2, x + a, y - 31, 8, 1); q.R(c2, x + a, y - 26, 1, 10); } for (const [a, b] of [[46, 13], [62, 13], [78, 13]]) { q.R(INK, x + a, y - 27, b, 12); q.R('#3c3c50', x + a + 1, y - 26, b - 2, 10); q.R('#5cb0d0', x + a + 2, y - 25, b - 5, 7); q.R('#c8f0f4', x + a + 2, y - 25, 3, 2); q.R(a === 62 ? '#e8587c' : '#f8d068', x + a + 5, y - 22, 3, 4); }
    // painted board and a striped cloth roof
    q.R(INK, x + 12, y - 56, 76, 13); q.R('#246c6c', x + 13, y - 55, 74, 11); q.R('#4c9c90', x + 13, y - 55, 74, 1); const F = { C: '01110100001000001110', H: 0 }; void F; let X = x + 21; for (const g of ['111100100100111', '101101111101101', '111100110100111', '111010010010010', '101101101101111']) { for (let i = 0; i < 15; i++) if (g[i] === '1') q.R('#ffe8a4', X + (i % 3) * 3, y - 53 + Math.floor(i / 3) * 1.6, 3, 2); X += 13; }
    for (let i = 0; i < 98; i++) { const s = Math.floor(i / 7) % 2; for (let j = 0; j < 8; j++) q.R(j === 7 ? INK : s ? (j < 2 ? '#e87858' : '#b84848') : (j < 2 ? '#fff0c8' : '#c8a890'), x + 1 + i - (j >> 2), y - 42 + j, 1, 1); }
  }, right(q, x, y) { q.R('#5c2c34', x + 12, y - 42, 12, 18); q.R('#ffb858', x + 13, y - 41, 10, 16); } });
  dish(p, 420, 84, 0.95, -1);
  // the power line that will not last the night
  for (const [x, t] of [[176, 62], [352, 58]]) { R(INK, x - 1, t, 5, ST - t); R('#3c2840', x, t, 3, ST - t); R(x < SUN[0] ? '#d87c4c' : '#5c3c50', x + 2, t, 1, ST - t); R(INK, x - 9, t + 5, 21, 3); R('#5c3c48', x - 8, t + 5, 19, 1); for (const a of [-7, 0, 8]) R('#c8b8a8', x + a, t + 2, 2, 3); }
  const wire = (x0, y0, x1, y1, s) => { for (let i = 0; i <= 200; i++) { const u = i / 200; R('#201428', x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + Math.sin(u * Math.PI) * s, 1, 1); } }; wire(169, 64, 345, 60, 13); wire(184, 64, 360, 60, 17); wire(-4, 58, 169, 64, 9); wire(360, 60, 484, 44, 8);
  for (const [a, b] of [[0, 0], [1, -3], [3, -5], [2, -9], [-2, -2], [-4, -5], [5, 1], [6, 4], [-3, 3], [-5, 6]]) R(Math.abs(a) < 3 ? '#fffbe0' : '#8ce0f8', 352 + a, 58 + b, 2, 2); void E;
}
// the flooded street: the whole picture above, upside down, broken into ripples and darkened
function street(p, src) {
  const { R, c } = p, D = src.getImageData(0, 0, W, H).data, dst = c.createImageData(W, H - ST), O = dst.data; for (let y = 0; y < H - ST; y++) { const u = y / (H - ST), amp = 1 + u * 5; for (let x = 0; x < W; x++) { const wob = Math.round(Math.sin(y * 1.35 + Math.sin(x * 0.018) * 3) * amp + Math.sin(y * 0.55) * amp * 0.6), sx = Math.max(0, Math.min(W - 1, x + wob)), sy = Math.max(0, ST - 2 - Math.floor(y * 1.42) - (y % 3 === 0 ? 1 : 0)), i = (sy * W + sx) * 4, j = (y * W + x) * 4, f = 0.7 - u * 0.12; O[j] = D[i] * f + 14; O[j + 1] = D[i + 1] * f * 0.94 + 10; O[j + 2] = D[i + 2] * f + 26; O[j + 3] = 255; } } c.putImageData(dst, 0, ST);
  const rnd = rng(21); R('#8c6474', 0, ST, W, 1); R('#2c1c34', 0, ST - 1, W, 1); for (let i = 0; i < 80; i++) { const y = ST + 3 + Math.pow(rnd(), 0.8) * 80, x = rnd() * W, l = 6 + (y - ST) * 0.26 * rnd() * 2, hot = Math.abs(x - SUN[0]) < 70; R(hot ? '#ffd490' : '#8878a0', x, y, l, 1); R('#2c2040', x + 2, y + 1, l, 1); }
  for (let i = 0; i < 26; i++) { const y = ST + 8 + rnd() * 74, x = rnd() * W, r = 2 + (y - ST) * 0.06, col = Math.abs(x - SUN[0]) < 80 ? '#ffe4b0' : '#a498b8'; R(col, x - r, y, 2, 1); R(col, x + r - 1, y, 2, 1); R(col, x - r + 2, y - 1, r * 2 - 4, 1); R(col, x - r + 2, y + 1, r * 2 - 4, 1); if (i % 2) R('#f4ecf0', x, y - 2, 1, 2); }
}
function rickshaw(p, S, X, Y) {   // X, Y: where the back wheel meets the road
  const { R, E, P, c } = p, q = (a) => a.map(([x, y]) => [X + x, Y + y]), poly = (col, a) => P(col, q(a));
  const pic = (key, dx, dy, w, h, f) => { const t = S.textures.getFrame(key, f); c.drawImage(t.source.image, t.cutX, t.cutY, w || t.cutWidth, h || t.cutHeight, X + dx, Y + dy, w || t.cutWidth, h || t.cutHeight); };
  // light on the water in front, in hard steps
  for (const [col, a, l, w] of [['#ffb050', 0.2, 150, 21], ['#ffc868', 0.24, 116, 14], ['#fff0b0', 0.34, 76, 8]]) P(col, [[X + 70, Y - 20], [X + 70 + l, Y - 9], [X + 70 + l * 0.94, Y - 9 + w], [X + 70, Y - 14]], a);
  E('#160e24', X + 24, Y - 1, 46, 5);
  // inside, dark, with the far side lit
  poly(INK, [[-15, -46], [48, -47], [60, -22], [60, -8], [-15, -8]]); poly('#2c1c34', [[-12, -43], [46, -44], [55, -22], [-12, -22]]); poly('#e88c4c', [[-6, -38], [14, -38], [14, -25], [-6, -25]]); poly('#e88c4c', [[24, -38], [43, -38], [49, -25], [24, -25]]); poly('#ffc878', [[27, -36], [41, -36], [45, -29], [27, -29]]);
  // the worker in the back seat, you at the handlebar
  pic('rk_worker', -9, -42, 0, 26); const k = heroKey(S, 'knight', 0), sh = sheetFor(S, k), f = S.textures.getFrame(sh || k, sh ? heroFrame(6 % 8 === 6 ? 0 : 0, 0) : undefined); c.drawImage(f.source.image, f.cutX, f.cutY, f.cutWidth, Math.min(f.cutHeight, 27), X + 32 - (f.cutWidth >> 1), Y - 47, f.cutWidth, Math.min(f.cutHeight, 27));
  R('#3c2c40', X + 47, Y - 27, 6, 2); R('#a49cac', X + 46, Y - 28, 3, 2); 
  // black body with a yellow line, the open side, the round front
  poly(INK, [[-19, -25], [-4, -25], [2, -19], [22, -19], [27, -9], [40, -9], [47, -26], [60, -26], [67, -15], [67, -6], [58, -3], [-17, -3], [-21, -9]]); poly('#241c34', [[-17, -23], [-5, -23], [1, -17], [21, -17], [26, -7], [41, -7], [48, -24], [58, -24], [65, -14], [65, -7], [57, -5], [-16, -5], [-19, -10]]); poly('#3c3050', [[-17, -23], [-5, -23], [1, -17], [21, -17], [22, -15], [0, -15], [-7, -21], [-18, -21]]); poly('#f0b840', [[-18, -14], [22, -14], [23, -12], [-18, -12]]); poly('#ffe08c', [[-10, -14], [18, -14], [18, -13], [-10, -13]]); poly('#ec9850', [[57, -24], [59, -24], [66, -14], [66, -8], [64, -8], [64, -14]]); R('#5c4870', X + 27, Y - 8, 13, 1); poly('#4c3c60', [[49, -23], [53, -23], [47, -9], [43, -9]]);
  // yellow cloth roof on thin bars, and the glass in front
  poly(INK, [[-21, -44], [-17, -52], [44, -53], [52, -46], [50, -42], [-20, -41]]); poly('#c8842c', [[-19, -44], [-16, -50], [43, -51], [50, -46], [48, -43], [-18, -42]]); poly('#f0b840', [[-17, -46], [-15, -50], [43, -51], [48, -47]]); poly('#ffe08c', [[-12, -50], [43, -51], [45, -49], [-13, -49]]); for (let i = -10; i < 46; i += 9) R('#a8682c', X + i, Y - 46, 1, 4); for (let i = -18; i < 48; i += 3) R('#8c5024', X + i, Y - 42, 2, 1);
  line(p, INK, X - 18, Y - 42, X - 17, Y - 22, 3); line(p, '#f0b840', X - 17, Y - 42, X - 16, Y - 23, 1); line(p, INK, X + 19, Y - 42, X + 20, Y - 18, 3); line(p, '#7c6880', X + 20, Y - 42, X + 21, Y - 19, 1); line(p, INK, X + 49, Y - 44, X + 59, Y - 24, 3); line(p, '#ffc070', X + 51, Y - 44, X + 61, Y - 24, 1); line(p, '#e8d8d8', X + 47, Y - 40, X + 53, Y - 28, 1);
  // headlight
  E(INK, X + 66, Y - 17, 4.6, 4.6); E('#ffe8a0', X + 67, Y - 17, 3.4, 3.4); R('#fffdf0', X + 67, Y - 19, 2, 3); E('#ffd070', X + 68, Y - 17, 9, 8, 0.28);
  // the roof load: a TV in its box, a big suitcase, a radio, roped down
  const box = (x, y, w, h, a, b, d, s) => { R(INK, X + x - 1, Y + y - 1, w + 7, h + 2); R(a, X + x, Y + y, w, h); R(b, X + x, Y + y, w, 2); P(d, [[X + x + w, Y + y], [X + x + w + 5, Y + y - 2], [X + x + w + 5, Y + y + h - 2], [X + x + w, Y + y + h]]); P(s, [[X + x, Y + y], [X + x + 5, Y + y - 3], [X + x + w + 5, Y + y - 3], [X + x + w, Y + y]]); };
  box(-12, -73, 25, 20, '#a8784c', '#c09060', '#ffb868', '#e8b878'); R('#5c3828', X - 7, Y - 68, 14, 10); R('#e8c890', X - 6, Y - 67, 12, 8); R('#5c3828', X - 4, Y - 65, 8, 5); R('#c8603c', X + 9, Y - 59, 2, 3); box(19, -65, 21, 12, '#8c2c44', '#b84458', '#f08c60', '#d8606c'); R('#f0c060', X + 23, Y - 60, 2, 3); R('#f0c060', X + 33, Y - 60, 2, 3); R(INK, X + 26, Y - 69, 8, 2);
  for (const [a, b, d, e] of [[-14, -53, -4, -76], [-4, -76, 16, -77], [16, -53, 28, -68], [28, -68, 44, -52]]) line(p, '#e8d8b0', X + a, Y + b, X + d, Y + e, 1); R('#e8d8b0', X + 2, Y - 74, 1, 21); R('#e8d8b0', X + 30, Y - 66, 1, 13);
  // wheels, half under water, and the spray they throw
  for (const x of [2, 56]) { E(INK, X + x, Y - 4, 9, 9); E('#4c4054', X + x, Y - 4, 5.4, 5.4); E('#a898a8', X + x, Y - 4, 3, 3); R(INK, X + x - 1, Y - 5, 2, 2); } poly(INK, [[45, -9], [49, -14], [61, -14], [67, -8], [63, -7], [59, -11], [51, -11], [47, -7]]); poly('#3c3050', [[49, -13], [60, -13], [64, -9], [59, -12], [50, -12]]);
  const rnd = rng(5); for (const [x, n, w, h] of [[-6, 90, 44, 25], [50, 36, 18, 12]]) for (let i = 0; i < n; i++) { const u = rnd(), v = rnd(), a = x - u * w, b = -v * h * 1.35 * Math.sin(Math.min(1, u * 1.2 + 0.15) * Math.PI); R(v > 0.72 ? '#ffe4b4' : v > 0.36 ? '#c8b0c4' : '#8c7ca0', X + a, Y + 1 + b, u < 0.5 ? 2 : 1, u < 0.4 ? 2 : 1); }
  for (const [x, w, y] of [[-46, 40, 1], [-54, 60, 4], [-30, 98, 2], [6, 62, 5], [60, 16, 0]]) { R('#f4dcc8', X + x, Y + y, w, 1); R('#5c4870', X + x + 4, Y + y + 1, w, 1); }
}
export const still = S => {
  paintPeople(S, { rk_worker: { skin: 'brown', tunic: '#e8e0cc', legs: '#4a5a7a', hair: '#1a1418', moustache: '#1a1418', collar: '#ffffff' } });
  return canvasTex(S, 'still_rickshaw', W, H, o => {
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d', { willReadFrequently: true }); c.imageSmoothingEnabled = false; const p = painter(c), { R } = p;
    sky(p); far(p); town(p); street(p, c); rickshaw(p, S, 176, 240);
    // rain: thin and pale far away, longer and brighter close by, then dark leaves in the near corners
    const rnd = rng(11); for (let i = 0; i < 230; i++) { const x = rnd() * 520, y = rnd() * 270, n = i % 4 === 0, l = n ? 11 : 6, hot = Math.abs(x - SUN[0]) < 90; c.globalAlpha = n ? 0.6 : 0.4; for (let j = 0; j < l; j++) R(hot ? '#ffe8c0' : '#b0a8cc', x - j * 0.3, y + j); } c.globalAlpha = 1;
    for (const [x, y, a, l] of [[-6, 276, -0.5, 62], [-8, 262, -0.95, 50], [488, 276, -2.7, 70], [490, 258, -2.2, 52]]) for (let i = 0; i < l; i++) { const u = i / l, X = x + Math.cos(a) * i, Y = y + Math.sin(a) * i + u * u * 16, w = Math.round(13 * Math.sin(Math.min(1, u * 1.05) * Math.PI)); for (let j = -w; j <= w; j++) if ((i + Math.abs(j)) % 9 !== 0) R(j === 0 ? '#3c5454' : j < 0 ? '#1c2c38' : '#121c2c', X + j * 0.35, Y + j * 0.8, 1, 1); }
    o.c.drawImage(cv, 0, 0);
  });
};

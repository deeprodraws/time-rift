// One still picture for The Emperor's Rider (chapter 21, Japan in the 1870s). D judges it before anything is built. Light plan: a huge red
// sun coming up beside Mount Fuji, everything else in cool blue-green morning mist, with thin coral edges on whatever faces the sun.
import { canvasTex, mixc, rng, LINE } from '../../src/fight/paint.js';
import { heroKey } from '../../src/core/skin.js';
import { sheetFor, heroFrame } from '../../src/core/heroanim.js';
const SUN = [150, 128, 46], INK = '#0c1426', RIM = '#ffb898', HOT = '#ffe4c0';
const WOOD = ['#ffc8a0', '#a06a5c', '#6a4a54', '#443648', '#2c2838'], RED = ['#ffc0a0', '#e0604c', '#b03c44', '#7c2c40', '#50243c'];

function sky({ R, E }) {
  const C = ['#122844', '#1c3e5c', '#2c5a72', '#4a7c88', '#7c9e9c', '#b4b8a4', '#e8c4a0', '#fcd0a4', '#ffdcb4'], r = rng(5), [sx, sy, sr] = SUN;
  for (let y = 0; y < 200; y++) { const q = Math.min(7.99, y / 172 * 8), i = Math.floor(q); R(mixc(C[i], C[i + 1], Math.round((q - i) * 5) / 5), 0, y, 480, 1); }
  for (let i = 0; i < 46; i++) R(['#5c8498', '#a8c4c4', '#e8f0e0'][Math.floor(r() * 3)], r() * 480, r() * r() * 50);
  for (let i = 8; i > 0; i--) E('#ff9c78', sx, sy, sr + i * 10, sr + i * 8, 0.035);
  for (let y = -sr; y <= sr; y++) { const h = Math.round(Math.sqrt(sr * sr - y * y)); R(mixc('#e8443c', '#ff8a58', Math.round((y + sr) / (sr * 2) * 7) / 7), sx - h, sy + y, h * 2, 1); }
  // long flat clouds, the way old Japanese prints drew them
  for (const [x, y, w, h] of [[60, 60, 170, 5], [118, 66, 120, 4], [240, 40, 130, 5], [286, 46, 90, 4], [430, 74, 150, 6], [396, 81, 110, 4], [44, 112, 130, 5], [96, 118, 120, 4], [204, 104, 80, 3], [470, 36, 90, 4]]) { const near = Math.abs(x - sx) < 130; E('#36627a', x, y, w / 2, h / 2 + 0.6, 0.85); E(near ? '#ffc4a0' : '#86a4a4', x + 3, y + 1.4, w / 2.2, h / 3.2, 0.95); }
}
function fuji({ R, A }) {
  const cx = 316, top = 50, foot = 176, f = x => { const d = Math.abs(x - cx), t = Math.max(0, d - 10); return top + Math.min(foot - top, 126 * (1 - Math.exp(-t / 86)) * 1.16) - (d < 10 ? Math.abs(Math.sin(x * 0.55)) * 2.4 : 0); }, r = rng(3);
  const zig = x => 32 + Math.sin(x * 0.31) * 7 + Math.sin(x * 0.83 + 1) * 6 + Math.sin(x * 0.12) * 4;
  for (let x = 90; x < 480; x++) { const y = Math.round(f(x)), left = x < cx - 3 + Math.sin(x * 0.7) * 3; if (y >= foot) continue; const u = (x - cx) / 160;
    for (let yy = y; yy < foot; yy++) { const d = yy - top, ridge = Math.sin((x - cx) / (6 + d * 0.16) + 1) + Math.sin((x - cx) / (3 + d * 0.07)) * 0.6, snow = d < zig(x) + (ridge > 0.4 ? 9 : ridge < -0.6 ? -8 : 0), k = d / 126; let c;
      const lit = left ? ridge > -0.5 : ridge > 1.15; if (snow) c = lit ? (ridge > 0.7 && left ? '#fff0dc' : '#fcd4c0') : left ? '#a8b0bc' : ridge > 0 ? '#88a0b4' : '#7088a4'; else c = mixc(lit ? (left ? '#7c6c84' : '#46688a') : left ? '#4a5a7c' : '#325070', '#a8b4a8', Math.round(Math.max(0, k - 0.45) * 1.5 * 9) / 9); R(c, x, yy); } if (left) R(HOT, x, y); void u; }
  for (let i = 0; i < 7; i++) A('#e8ccb0', 0.09, 0, 150 + i * 4, 480, 30); void r;
}
function hills(p) {
  const { R, A, E } = p; for (const [col, rim, f, base] of [['#7c9c9c', '#ffd0ac', x => 164 - Math.sin(x * 0.021 + 0.6) * 6 - Math.sin(x * 0.05) * 3, 190], ['#4c7480', '#f0b098', x => 172 - Math.max(0, Math.abs(x - 210) - 90) * 0.1 - Math.sin(x * 0.034 + 2) * 5 - Math.abs(Math.sin(x * 0.5)) * 2, 196]]) { for (let x = 0; x < 480; x++) { const y = Math.round(f(x)); R(col, x, y, 1, base - y); R(mixc(col, rim, x < 300 ? 0.7 : 0.35), x, y); } for (let i = 0; i < 6; i++) A('#f0d0b4', 0.1, 0, base - 16 + i * 3, 480, 16); }
  void E;
}
function house(p, x, y, w, h) { // a farmhouse with a deep straw roof
  const { R } = p; R(INK, x + 5, y + h - 1, w - 10, 11); R('#2c4454', x + 6, y + h, w - 12, 9); for (let q = x + 9; q < x + w - 12; q += 9) { R('#ffc478', q, y + h + 2, 5, 6); R('#8c5444', q + 2, y + h + 2, 1, 6); }
  for (let j = 0; j < h; j++) { const k = j / h, a = Math.round(x + w * 0.22 * (1 - k)), b = Math.round(x + w - w * 0.22 * (1 - k)); R(INK, a - 1, y + j, b - a + 2, 1); for (let q = a; q < b; q++) R((q * 7 + j * 3) % 5 ? '#46606a' : '#3a5260', q, y + j); R(RIM, a, y + j, 2, 1); } R(RIM, x + w * 0.22, y, w * 0.56, 1); R(INK, x + w * 0.22 - 1, y - 3, w * 0.56 + 2, 3); R('#5c7074', x + w * 0.22, y - 2, w * 0.56, 1);
}
// flooded rice fields: low banks, and the sky and the sun lying in the water
function fields(p) {
  const { R, A, E } = p, r = rng(18), top = 186, bot = 216; for (let y = top; y < bot; y++) { const t = (y - top) / (bot - top); R(mixc('#e8c8a8', '#4c7c8c', Math.round(t * 6) / 6), 0, y, 480, 1); }
  for (let y = top; y < bot; y++) { const w = 40 - (y - top) * 0.5 + Math.sin(y * 1.9) * 7; for (let i = 0; i < 4; i++) { const o = (r() - 0.5) * w * 2; R(i % 2 ? '#ff8c60' : '#ffb488', SUN[0] + o, y, 5 + r() * 10, 1); } }
  // the banks between the fields bend a little and are broken by grass, so they never look like a fence
  for (const [y, a, k] of [[192, 0.6, 0.02], [199, 1, 0.014], [208, 1.6, 0.011]]) for (let x = 0; x < 480; x++) { const Y = Math.round(y + Math.sin(x * k + y) * a + Math.sin(x * 0.07 + y) * 0.7), h = 1 + (y > 195) + (r() < 0.4); R('#3c6460', x, Y, 1, h); if (r() < 0.45) R('#8c9c84', x, Y - 1); if (r() < 0.2) R('#2c5450', x, Y - 2, 1, 2); }
  for (let i = 0; i < 260; i++) { const row = 3 + Math.floor(r() * 5), y = 189 + row * 4, x = Math.round(r() * 96) * 5 + row; if (Math.abs(x - SUN[0]) < 34 && r() < 0.6) continue; R('#2c5a50', x, y - 2, 1, 3); if (r() < 0.5) R('#a8b478', x, y - 3); } void A; void E;
}
function road(p) {
  const { R, A } = p, r = rng(33); for (let y = 216; y < 270; y++) { const t = (y - 216) / 54; R(mixc('#a88474', '#4c4454', Math.round(t * 8) / 8), 0, y, 480, 1); }
  for (let x = 0; x < 480; x++) { const h = 2 + Math.abs(Math.sin(x * 0.8) + Math.sin(x * 0.37)) * 1.6; R('#24403c', x, 217 - h, 1, h + 1); if (x % 3 === 0) R('#c89878', x, 216 - h); }
  for (let i = 0; i < 190; i++) { const y = 220 + r() * 32, k = r(); A(k < 0.5 ? '#6c5458' : '#d8a488', 0.7, r() * 480, y, 2 + r() * 9, 1); } for (const y of [229, 240]) for (let x = 0; x < 480; x += 1) if (r() < 0.75) A('#5c4850', 0.75, x, y + Math.round(Math.sin(x * 0.05)), 1, 1);
}
// tall cedars along the old highway. Near ones are only a trunk: their tops are far above the picture.
function cedar(p, x, w, y0, y1, seed) {
  const { R, E } = p, r = rng(seed), C = ['#ffb898', '#8c5a5c', '#4c3c50', '#30304a', '#20243c']; R(INK, x - 1, y0, w + 2, y1 - y0); for (let y = y0; y < y1; y++) { const fl = Math.max(0, y - y1 + 9); for (let q = -Math.floor(fl / 2); q < w + Math.floor(fl / 2); q++) { const k = q / w; let i = k < 0.12 ? 0 : k < 0.3 ? 1 : k < 0.6 ? 2 : 3; if (((q * 5 + Math.floor((y + q * 9) / 13) * 3) % 7) === 0) i = Math.min(4, i + 1); R(C[i], x + q, y); } }
  for (const [y, len] of [[6, 44], [26, 52], [50, 40], [74, 27]]) for (const s of [-1, 1]) { const bx = x + (s > 0 ? w - 2 : 2), L = len * (0.8 + r() * 0.35);
    for (let k = 0; k < L; k++) R(INK, bx + s * k, y0 + y + k * k * 0.006, 1, 2);
    for (const [col, dy, q] of [[INK, 1.4, 1], [ '#16363e', 0.6, 0.8], ['#24504f', -0.8, 0.5], ['#3c6c60', -2, 0.2]]) for (let k = 5; k < L + 5; k += 2) { const X = bx + s * k, Y = y0 + y + k * k * 0.006, n = 2 + Math.round((1 - k / (L + 8)) * 3); for (let m = 0; m < n * q + 1; m++) { const hx = X + (r() - 0.5) * 7, hy = Y + (r() - 0.35) * 8 + dy; R(col, hx, hy, 2 + r() * 3, 1); R(col, hx + s, hy + 1, 2, 1); } } }
}
// a shrine gate: the emperor keeps the old faith, so it stays standing
function torii(p, x, y, s) {
  const { R } = p, w = Math.round(58 * s), h = Math.round(66 * s), t = Math.round(6 * s); for (const q of [0.14, 0.78]) { const X = Math.round(x + w * q); R(INK, X - 1, y - h + 8, t + 2, h - 8); R(RED[2], X, y - h + 8, t, h - 8); R(RED[0], X, y - h + 8, 1, h - 8); R(RED[1], X + 1, y - h + 8, 2, h - 8); R(RED[3], X + t - 1, y - h + 8, 1, h - 8); R(INK, X - 2, y - 7, t + 4, 7); R('#3c3c50', X - 1, y - 6, t + 2, 6); }
  R(INK, x + 1, y - h + 21, w - 2, 7); R(RED[2], x + 2, y - h + 22, w - 4, 5); R(RED[1], x + 2, y - h + 22, w - 4, 1); R(INK, x + w / 2 - 5, y - h + 8, 10, 14); R('#ffd89c', x + w / 2 - 4, y - h + 9, 8, 12); R('#7c2c40', x + w / 2 - 1, y - h + 11, 2, 8);
  for (let q = -4; q < w + 4; q++) { const u = Math.abs(q - w / 2) / (w / 2 + 4), up = Math.round(4 * u * u); R(INK, x + q, y - h - 1 - up, 1, 11); R('#2c3450', x + q, y - h - up, 1, 4); R(RIM, x + q, y - h - up); R(RED[2], x + q, y - h + 4 - up, 1, 5); R(RED[1], x + q, y - h + 4 - up); }
}
// a toll gate across the highway, with its little tiled roof and the plank that says what you must pay
function toll(p, x, y) {
  const { R, P } = p, post = (X, w, h) => { R(INK, X - 1, y - h, w + 2, h); R(WOOD[3], X, y - h, w, h); R(WOOD[0], X, y - h, 1, h); R(WOOD[1], X + 1, y - h, 1, h); R(WOOD[4], X + w - 1, y - h, 1, h); };
  post(x + 4, 6, 62); post(x + 66, 6, 62); for (const yy of [16, 29, 42]) { R(INK, x + 10, y - yy - 1, 56, 6); R(WOOD[2], x + 10, y - yy, 56, 4); R(WOOD[1], x + 10, y - yy, 56, 1); } for (let q = 15; q < 64; q += 7) { R(INK, x + q - 1, y - 48, 5, 46); R(WOOD[3], x + q, y - 47, 3, 44); R(WOOD[1], x + q, y - 47, 1, 44); P(INK, [[x + q - 1, y - 47], [x + q + 1.5, y - 53], [x + q + 4, y - 47]]); P(WOOD[1], [[x + q, y - 47], [x + q + 1.5, y - 51], [x + q + 3, y - 47]]); }
  for (let j = 0; j < 11; j++) { const g = Math.round(j * 0.9); R(INK, x - 3 - g, y - 74 + j, 82 + g * 2, 2); for (let q = -2 - g; q < 78 + g; q++) R((q + 40) % 4 === 0 ? '#22344c' : j < 2 ? '#7c94a0' : '#3c5468', x + q, y - 74 + j); R(RIM, x - 2 - g, y - 74 + j, 2, 1); } R(INK, x - 4, y - 77, 84, 4); R('#5c7484', x - 3, y - 76, 82, 2); R(RIM, x - 3, y - 76, 60, 1);
  R(INK, x + 24, y - 62, 28, 19); R(WOOD[1], x + 25, y - 61, 26, 17); R(WOOD[0], x + 25, y - 61, 26, 1); for (const q of [31, 38, 45]) { R('#3c2838', x + q - 2, y - 56, 5, 7); R('#ffd878', x + q - 1, y - 55, 3, 5); R('#3c2838', x + q, y - 53); }
}
// ---------- the horse ----------
// Every pixel belongs to one part and gets one tone of that part's ramp; the sun behind on the left gives it a bright edge.
const COAT = ['#c88468', '#8c5048', '#643a44', '#46303e', '#302638'], FAR = ['#6c4450', '#4c3444', '#3a2c3e', '#2c2438', '#221e32'], HAIR = ['#e8907c', '#4c3448', '#2c2440', '#201c36', '#181830'], SOCK = ['#ffe8d0', '#d8c4bc', '#a89ca8', '#7c7890', '#5c5c78'];
function body(s) {
  const px = new Map(), set = (x, y, c, n) => px.set(x + ',' + y, [c, n]); let part = 0;
  const limb = (C, ax, ay, ar, bx, by, br, bias = 0) => { part++; [ax, ay, ar, bx, by, br] = [ax, ay, ar, bx, by, br].map(v => v * s); const vx = bx - ax, vy = by - ay, L = vx * vx + vy * vy || 1, m = Math.max(ar, br) + 1;
    for (let y = Math.floor(Math.min(ay, by) - m); y <= Math.max(ay, by) + m; y++) for (let x = Math.floor(Math.min(ax, bx) - m); x <= Math.max(ax, bx) + m; x++) { const t = Math.max(0, Math.min(1, ((x - ax) * vx + (y - ay) * vy) / L)), rr = ar + (br - ar) * t + 0.2, u = (x - ax - vx * t) / rr, v = (y - ay - vy * t) / rr; if (u * u + v * v > 1) continue; const k = -0.4 * u - 0.75 * v + 0.5 * Math.sqrt(1 - u * u - v * v) + bias; set(x, y, C[k > 0.86 ? 1 : k > 0.42 ? 2 : k > 0 ? 3 : 4], part); } };
  const oval = (C, x, y, rx, ry, bias = 0) => { part++; [x, y, rx, ry] = [x, y, rx, ry].map(v => v * s); for (let yy = Math.floor(y - ry); yy <= y + ry; yy++) for (let xx = Math.floor(x - rx); xx <= x + rx; xx++) { const u = (xx - x) / (rx + 0.2), v = (yy - y) / (ry + 0.2); if (u * u + v * v > 1) continue; const k = -0.35 * u - 0.75 * v + 0.5 * Math.sqrt(1 - u * u - v * v) + bias; set(xx, yy, C[k > 0.86 ? 1 : k > 0.42 ? 2 : k > 0 ? 3 : 4], part); } };
  const dot = (c, x, y) => set(Math.round(x * s), Math.round(y * s), c, ++part); return { px, limb, oval, dot };
}
// joints of one leg, from the top down: [x, y] four times, then the hoof
function leg(b, C, j, thick, white) { const [a, k, h, f, t] = j; b.limb(C, a[0], a[1], thick, k[0], k[1], thick * 0.62); b.limb(C, k[0], k[1], thick * 0.6, h[0], h[1], 2.1); b.limb(white ? SOCK : C, h[0], h[1], 1.7, f[0], f[1], 1.3); b.limb(HAIR, f[0], f[1], 1.1, t[0], t[1], 1.5); }
export function horse(p, x, y, s, dir = 1) {
  const b = body(s), { R } = p;
  leg(b, FAR, [[12, -23], [23, -21], [32, -17], [39, -11], [43, -10]], 4.6); leg(b, FAR, [[-13, -24], [-14, -14], [-22, -9], [-25, -1], [-28, 1]], 6);
  for (const [ax, ay, bx, by, w] of [[-24, -33, -34, -35, 3], [-33, -35, -44, -31, 3.2], [-43, -31, -53, -30, 2.2], [-34, -34, -45, -27, 2.4], [-44, -27, -50, -23, 1.3]]) b.limb(HAIR, ax, ay, w, bx, by, w * 0.7);
  b.oval(COAT, -15, -28.5, 10.5, 9.6); b.oval(COAT, 12, -28, 9.5, 9.4); b.limb(COAT, -13, -28.5, 8.8, 12, -28, 8.6);
  leg(b, COAT, [[-17, -26], [-20, -16], [-29, -11], [-36, -4], [-40, -3]], 7.2, true); leg(b, COAT, [[12, -23], [20, -15], [30, -13], [38, -7], [42, -5]], 5.2, true);
  b.limb(COAT, 13, -31, 7.6, 28, -43, 4.4); b.limb(COAT, 27, -44, 4.5, 33, -41, 4); b.limb(COAT, 32, -41.5, 3.7, 41, -36, 2.4); b.limb(COAT, 27, -47, 1.6, 26, -52, 0.8);
  for (let i = 0; i < 8; i++) { const t = i / 7, X = 9 + t * 17, Y = -39 - t * 10; b.limb(HAIR, X, Y + 1, 2, X - 8 - (i % 3) * 2, Y - 1 + (i % 2) * 2, 0.9); } b.limb(HAIR, 27, -49, 1.7, 33, -46, 1);
  b.dot('#fff0dc', 34, -43); b.dot(INK, 35, -43); b.dot(INK, 41, -37);
  draw(p, b.px, x, y, dir); return { R };
}
function draw({ R }, px, x, y, dir) {
  const has = (a, b) => px.has(a + ',' + b), pts = [...px].map(([k, v]) => [...k.split(',').map(Number), ...v]); for (const [a, b] of pts) for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!has(a + u, b + v)) R(INK, x + (a + u) * dir, y + b + v);
  for (const [a, b, c, n] of pts) { const up = px.get(a + ',' + (b - 1)), lf = px.get((a - 1) + ',' + b); let col = c; if (!up && b < -16) col = RIM; else if (!lf && b < -4) col = '#d88470'; else if ((up && up[1] !== n && up[1] < n) || (lf && lf[1] !== n && lf[1] < n)) col = mixc(c, '#ffb898', 0.16); R(col, x + a * dir, y + b); }
}
function rider(S, p, x, y, s) {
  const { R, c } = p, key = heroKey(S, 'knight', 0), sheet = sheetFor(S, key), f = S.textures.getFrame(sheet || key, sheet ? heroFrame(0, 0) : undefined);
  // the emperor's banner on the rider's back: a gold flower on white silk with a red edge
  const bx = x - 12, by = y - 94; for (let i = 0; i < 52; i++) { R(INK, bx + Math.round(i * 0.1) - 1, by + i, 4, 1); R(i % 9 ? WOOD[1] : '#ffd878', bx + Math.round(i * 0.1), by + i, 2, 1); }
  for (let q = 0; q < 34; q++) { const w = Math.round(Math.sin(q * 0.3 + 0.5) * (1 + q * 0.09)), h = 22 - Math.round(q * 0.1); R(INK, bx - 1 - q, by + w + 1, 1, h + 2); for (let j = 0; j < h; j++) { const e = j < 2 || j > h - 3 || q > 31, fold = Math.cos(q * 0.3 + 0.5) > 0.35; const d = Math.hypot(q - 16, j - h / 2 + 0.5), pet = Math.abs(Math.sin(Math.atan2(j - h / 2 + 0.5, q - 16) * 4)); R(e ? (fold ? '#b03c44' : '#e0604c') : d < 1.6 ? '#c8843c' : d < 4.6 + pet * 2.4 ? (pet < 0.22 ? '#d89c48' : '#ffd878') : fold ? '#d8ccc4' : '#fff4e4', bx - 1 - q, by + w + 2 + j); } }
  // cloth and saddle
  const q = v => Math.round(v * s); for (let j = 0; j < q(13); j++) { const w = q(11) - Math.round(j * 0.12); R(INK, x - w - 1, y - q(37) + j, w * 2 + 1, 1); R(j > q(13) - 4 && j < q(13) - 1 ? '#ffd078' : j < 2 ? RED[1] : RED[2], x - w, y - q(37) + j, w * 2 - 1, 1); }
  const cut = 6, w = f.cutWidth, h = f.cutHeight - cut; c.imageSmoothingEnabled = false; c.drawImage(f.source.image, f.cutX, f.cutY, w, h, Math.round(x - w / 2), y - q(36) - h + 1, w, h);
  const L = [[x - 1, y - q(36)], [x + 6, y - q(28)], [x + 3, y - q(20)]]; for (const [k, col] of [[4, INK], [3, null]]) for (let i = 0; i < 2; i++) { const [a, b] = [L[i], L[i + 1]]; for (let t = 0; t <= 1; t += 0.07) { const X = Math.round(a[0] + (b[0] - a[0]) * t), Y = Math.round(a[1] + (b[1] - a[1]) * t); R(col || (i ? '#8c9cb4' : '#b8c4d4'), X - (k >> 1), Y, k + (col ? 1 : 0), 2); } } R(INK, x, y - q(20), 10, 6); R('#5c6c88', x + 1, y - q(20) + 1, 8, 3); R('#c8d4e0', x + 1, y - q(20) + 1, 5, 1);
}
export const still = S => canvasTex(S, 'still_rider', 480, 270, p => {
  const { R, A, E } = p, r = rng(4); sky(p); fuji(p); hills(p); house(p, 34, 166, 46, 11); house(p, 82, 170, 34, 9); house(p, 412, 168, 44, 11); fields(p); road(p);
  torii(p, 58, 224, 1.06); cedar(p, 8, 17, 0, 226, 3); cedar(p, 455, 19, 0, 227, 8);
  toll(p, 350, 238); for (let i = 0; i < 6; i++) A(INK, 0.07, 340 + i * 4, 236 + i, 100, 4);
  // the gate just behind is already down: planks in the air, dust on the road
  const X = 222, Y = 246; for (let i = 0; i < 4; i++) E(INK, X + 4, Y + 1, 46 - i * 8, 4 - i * 0.6, 0.2);
  for (const [col, n, up, a] of [['#7c6470', 46, 0, 0.5], ['#b08c88', 42, 2, 0.6], ['#e8bca0', 26, 4, 0.7]]) for (let i = 0; i < n; i++) { const t = r(), x = 190 - t * 96, q = 1.5 + (1 - Math.abs(t - 0.35)) * 4 * r(); E(col, x, 246 - up - r() * (5 + t * 9), q, q * 0.7, a * (1 - t * 0.7)); }
  horse(p, X, Y, 1); rider(S, p, X - 1, Y, 1);
  // tall grass close to the eye, dark against the road
  for (let x = 0; x < 480; x++) { const h = 5 + Math.abs(Math.sin(x * 0.31) * 5 + Math.sin(x * 0.77) * 4) + (x < 110 || x > 390 ? 5 : 0); R('#122430', x, 270 - h, 1, h); if (r() < 0.22) { const g = 3 + r() * 6; R('#122430', x, 270 - h - g, 1, g); R('#c88474', x, 270 - h - g, 1, 2); } } void HOT; void LINE;
});

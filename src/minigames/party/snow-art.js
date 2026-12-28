// A winter evening in Peter the Great's new city (chapter 14): the frozen Neva, the
// new palaces, the square and the canal below it, and everything that moves there.
//
// The place has three levels. The palace street is at the back, a granite step above
// the square; the canal ice is in front, a quay wall below it. snow.js uses the same
// numbers for walking, so what looks like a wall is one.
import { canvasTex, sh as shade, mixc as blend, rgb as parts, rng, LINE } from '../../fight/paint.js';
import { makePerson } from '../../core/people.js';
const RGB = new Map(), MIX = new Map(), SH = new Map();
const rgb = h => { let v = RGB.get(h); if (!v) RGB.set(h, v = parts(h)); return v; };
const sh = (h, k) => { const q = h + k; let v = SH.get(q); if (!v) SH.set(q, v = shade(h, k)); return v; };
const mixc = (a, b, t) => { t = Math.round(t * 12) / 12; const q = a + b + t; let v = MIX.get(q); if (!v) MIX.set(q, v = blend(a, b, t)); return v; };

export const STREET = { y0: 98, y1: 128 }, SQUARE = { y0: 138, y1: 205 }, ICE = { y0: 218, y1: 242 };
export const TRACK = [122, 238];                          // where the runners of each kind of sleigh go
export const UP = [118, 362], DOWN = [172, 316], STEP_W = 15;      // the stairs, up to the street and down to the ice
export const BRIDGE = { x0: 24, x1: 70 };
export const WALLS = [[100, 176], [200, 160], [282, 186], [388, 170]];
export const STALLS = [[19, 172], [461, 192]];
export const LAMPS = [[52, 143], [186, 141], [294, 141], [430, 143]];

const hash = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const noise = (x, y, s) => { x /= s; y /= s; const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v; };
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

const SNOW = ['#5a6cab', '#7488c2', '#8fa4d6', '#aebfe6', '#cbd6f2', '#e6ebfa', '#fff5e8'];
const STONE = ['#4c4470', '#625a88', '#79719e', '#948cb4', '#b2abca'];
const FROST = ['#2f5f92', '#3f78aa', '#5794be', '#7ab2d0', '#a9d4e2', '#e4f6f6'];

// Things that stand on the ground get their dark outline here, once they are painted.
function inked(S, key, w, h, paint) {
  if (S.textures.exists(key)) return key;
  return canvasTex(S, key, w, h, p => {
    paint(p);
    const im = p.c.getImageData(0, 0, w, h), d = im.data, o = [];
    const on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 200;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!on(x, y) && (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1))) o.push([x, y]);
    for (const [x, y] of o) p.R(LINE, x, y);
  });
}
// a line of dots from one point to another
const seg = (p, col, x0, y0, x1, y1, w = 1) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) p.R(col, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, w, w); };
// a bank of snow lying along the top of something
const cap = (p, x, y, w, h = 3, r = rng(x + y)) => { for (let i = 0; i < w; i++) { const e = Math.min(i, w - 1 - i), k = Math.round(Math.min(h, 1 + e * 0.8) * (0.75 + 0.35 * Math.sin((x + i) / 3.1))); p.R('#f4f4ff', x + i, y - k, 1, k); p.R('#b4c2ea', x + i, y, 1, 1 + (r() < 0.2 ? 1 : 0)); } };

// ---------- the city ----------
function windowAt(p, x, y, w, h, lit) {
  p.R('#fff4e2', x - 1, y - 1, w + 2, h + 2);
  p.R(lit ? '#ffb84a' : '#4a5a92', x, y, w, h); p.R(lit ? '#ffe9a0' : '#7a90c4', x, y, w, Math.ceil(h * 0.45));
  p.R(lit ? '#a85a34' : '#33406e', x + Math.floor(w / 2), y, 1, h); p.R('#eef0ff', x - 1, y + h + 1, w + 2, 1);
}
// A front in Peter's new style: a plaster wall in a sweet color, white columns, a roof under snow.
function palace(p, x, w, top, base, col, o = {}) {
  const { R, A, P } = p, r = rng(x * 3 + w), dark = sh(col, -1.1), hi = sh(col, 0.7), mid = Math.round((top + base) / 2) + 1;
  R(LINE, x - 1, top - 1, w + 2, base - top + 1); R(col, x, top, w, base - top); R(hi, x, top, Math.round(w * 0.3), base - top); A(dark, 0.55, x + w * 0.72, top, w * 0.28, base - top);
  // roof
  P(LINE, [[x + 3, top - 9], [x + w - 3, top - 9], [x + w + 3, top], [x - 3, top]]); P('#5f6a9e', [[x + 4, top - 8], [x + w - 4, top - 8], [x + w + 2, top], [x - 2, top]]);
  P('#e8ecfc', [[x + 4, top - 8], [x + w - 4, top - 8], [x + w - 1, top - 3], [x + 1, top - 3]]); for (let i = 4; i < w - 4; i += 3) if (r() < 0.5) R('#e8ecfc', x + i, top - 3, 2, 1 + r() * 2);
  R('#fff8ea', x - 2, top, w + 4, 2); R(dark, x, top + 2, w, 1); R('#fff8ea', x, mid - 1, w, 1); R(dark, x, mid, w, 1);
  const n = o.n || Math.round(w / 13), step = w / n;
  for (let i = 0; i < n; i++) { const cx = Math.round(x + step * (i + 0.5)); windowAt(p, cx - 2, top + 5, 5, mid - top - 9, r() < 0.62); if (!(o.door && Math.abs(cx - x - w / 2) < 8)) windowAt(p, cx - 2, mid + 3, 5, base - mid - 9, r() < 0.7); }
  for (let i = 0; i <= n; i++) { const cx = Math.round(x + step * i) - 1; R('#fff8ea', cx, top + 2, 2, base - top - 5); R('#b8a8c8', cx + 2, top + 3, 1, base - top - 6); R('#fffdf4', cx - 1, top + 2, 4, 1); }
  R('#8d84ac', x - 1, base - 4, w + 2, 4); R('#c8c0dc', x - 1, base - 4, w + 2, 1);
  for (const c of o.stacks || []) { R(LINE, x + c - 1, top - 15, 6, 9); R('#a8645c', x + c, top - 14, 4, 8); R('#d08c78', x + c, top - 14, 1, 8); R('#f4f4ff', x + c - 1, top - 16, 6, 2); }
}
function fir(p, x, y, s, k = 0) {
  const { P, R, E } = p; E('#2a2c62', x + s * 0.3, y, s * 0.55, s * 0.12, 0.4); R('#3a2438', x - 1, y - s * 0.2, 3, s * 0.22);
  for (let i = 0; i < 4; i++) {
    const b = y - s * 0.14 - i * s * 0.29, w = s * (0.46 - i * 0.09), h = s * 0.42;
    P(LINE, [[x, b - h - 1], [x + w + 1, b + 1], [x - w - 1, b + 1]]); P(sh('#2e6458', k - 0.7), [[x, b - h], [x + w, b], [x - w, b]]); P(sh('#3f8068', k), [[x, b - h], [x + w * 0.1, b], [x - w, b]]);
    P(k ? '#8fa2d2' : '#eaf0ff', [[x, b - h], [x + w * 0.3, b - h * 0.42], [x - w * 0.1, b - h * 0.5], [x - w * 0.8, b - h * 0.1], [x - w * 0.4, b - h * 0.5]]);
  }
}
// a ship of the new navy, waiting in the ice. done: planked, else only its ribs
function ship(p, x, y, s, done) {
  const { P, R } = p, m = s * 0.9;
  for (const [dx, h] of done ? [[-0.42, 0.8], [0.05, 1], [0.48, 0.72]] : [[-0.1, 0.55]]) { const X = Math.round(x + dx * s), H = Math.round(h * m); R('#4a3048', X, y - 5 - H, 1, H); if (done) for (const q of [0.35, 0.68]) { R('#4a3048', X - s * 0.17, y - 5 - H * q, s * 0.34, 1); R('#f0ecff', X - s * 0.17, y - 6 - H * q, s * 0.34, 1); } seg(p, '#7a5a78', X, y - 5 - H, X - s * 0.28, y - 6); seg(p, '#7a5a78', X, y - 5 - H, X + s * 0.28, y - 6); }
  P(LINE, [[x - s * 0.82, y - 11], [x - s * 0.6, y - 7], [x + s * 0.62, y - 7], [x + s * 0.95, y - 11], [x + s * 0.66, y + 2], [x - s * 0.66, y + 2]]);
  P(done ? '#7a4a44' : '#3a2438', [[x - s * 0.78, y - 9], [x - s * 0.6, y - 6], [x + s * 0.62, y - 6], [x + s * 0.88, y - 9], [x + s * 0.64, y + 1], [x - s * 0.64, y + 1]]);
  if (done) { R('#e0a45a', x - s * 0.66, y - 5, s * 1.32, 1); R('#f0e0c8', x - s * 0.62, y - 3, s * 1.26, 1); for (let i = -4; i < 5; i++) R('#2a1830', x + i * s * 0.13, y - 3, 2, 1); } else for (let i = -5; i < 6; i++) { R('#d8965a', x + i * s * 0.12, y - 8 + Math.abs(i) * 0.3, 1, 9); }
  R('#f0f2ff', x - s * 0.74, y - 8, s * 0.2, 1); R('#f0f2ff', x + s * 0.5, y - 8, s * 0.3, 1); p.E('#dfe8fa', x, y + 2, s * 0.8, 2.4); p.E('#8aa0d0', x + 3, y + 4, s * 0.8, 1.4, 0.6);
}

function city(p, r) {
  const { R, A, E, P } = p, W = 480;
  const sky = ['#34407c', '#4c5398', '#7569ae', '#a87fb8', '#dc97ac', '#f9b796', '#ffdc9c'];
  for (let y = 0; y < 100; y++) { const q = Math.min(5.99, y / 74 * 6), i = Math.floor(q); R(mixc(sky[i], sky[i + 1], q - i), 0, y, W, 1); }
  E('#ffe6b0', 18, 66, 44, 26, 0.14); E('#ffe9b8', 18, 66, 28, 18, 0.2); E('#fff2cc', 18, 66, 9, 9);
  for (const [x, y, w] of [[34, 40, 60], [90, 54, 50], [6, 26, 40], [412, 30, 60], [462, 44, 50], [342, 48, 44]]) { E('#c98cb4', x, y + 1, w / 2, 2.4, 0.6); E('#ffc9a8', x - 3, y, w / 2.5, 1.5, 0.8); }
  for (let i = 0; i < 16; i++) R('#dfe4ff', r() * W, r() * 22, 1, 1);
  // the far bank: low roofs, bare woods, the fortress with its golden spire
  for (let x = 0; x < W; x++) { const h = 3 + noise(x, 2, 7) * 5 + (x > 330 ? 5 : 0); R('#7c6ca4', x, 73 - h, 1, h + 2); if (x % 2) R('#9484b8', x, 73 - h, 1, 1); }
  P('#a8707c', [[14, 67], [118, 67], [124, 74], [8, 74]]); P('#c98c8c', [[14, 67], [70, 67], [66, 74], [8, 74]]); R('#f4ecff', 14, 66, 104, 1); for (let i = 0; i < 9; i++) R('#7a4c68', 18 + i * 12, 69, 2, 2);
  R('#f0c878', 48, 58, 30, 9); R('#fff0c8', 48, 58, 9, 9); R('#c8926a', 72, 58, 6, 9); P('#6878ac', [[46, 58], [52, 54], [74, 54], [80, 58]]); R('#eef0ff', 52, 54, 22, 1); for (let i = 0; i < 4; i++) R('#7a5a7a', 51 + i * 7, 61, 2, 4);
  R('#f4d088', 59, 45, 9, 13); R('#fff2cc', 59, 45, 3, 13); R('#c8926a', 66, 45, 2, 13); R('#7a5a7a', 63, 49, 2, 4); R('#fff8ea', 58, 45, 11, 1); P('#c88a30', [[59, 45], [61, 40], [66, 40], [68, 45]]);
  P('#8a5a28', [[63.5, 8], [67, 41], [60, 41]]); P('#e8a83a', [[63.5, 9], [66, 41], [61, 41]]); P('#fff0a8', [[63, 10], [64, 10], [63, 41], [61, 41]]); R('#ffe48a', 62, 7, 4, 1); R('#ffe48a', 63, 5, 2, 4);
  // the frozen Neva
  for (let y = 74; y < 100; y++) for (let x = 0; x < 150; x++) { const n = noise(x * 0.5, y * 2.2, 5), k = (y - 74) / 26; let c = mixc('#e8b4b4', '#8fa6d8', k); if (n > 0.62) c = mixc(c, '#ffffff', 0.4); else if (n < 0.3) c = mixc(c, '#5a72b4', 0.35); if (Math.abs(x - 24 - k * 8) < 9 - k * 3 && n > 0.36) c = '#ffe4b0'; R(c, x, y); }
  ship(p, 112, 86, 24, true); ship(p, 30, 83, 15, false);
  // the new street of palaces
  for (const [x, w, y, c] of [[134, 40, 66, '#8878b0'], [322, 40, 62, '#8a78b0'], [200, 24, 56, '#9080b4']]) { R(c, x, y, w, 40); P(sh(c, 0.4), [[x - 2, y], [x + w / 2, y - 7], [x + w + 2, y]]); P('#dfe2fa', [[x + 3, y - 2], [x + w / 2, y - 7], [x + w - 3, y - 2]]); }
  palace(p, 150, 58, 62, 99, '#7fb8a4', { stacks: [8, 44], n: 4 });
  palace(p, 206, 118, 58, 99, '#e6b050', { stacks: [14, 98], n: 9, door: true });
  // the portico, with steps and a warm open door
  P(LINE, [[265, 42], [293, 57], [237, 57]]); P('#fff2dc', [[265, 43], [291, 56], [239, 56]]); P('#e6b050', [[265, 46], [284, 55], [246, 55]]); P('#f4f4ff', [[265, 42], [293, 56], [289, 56], [265, 45], [241, 56], [237, 56]]); E('#fff6d8', 265, 52, 3, 2.4);
  R('#f8ecdc', 240, 57, 50, 3); R('#c0a8c4', 240, 60, 50, 1); R('#a86a44', 241, 61, 48, 38); R('#c8844c', 241, 61, 48, 9); for (const x of [250, 262, 274]) windowAt(p, x, 64, 6, 10, true); R('#7a4430', 259, 79, 13, 20); R('#ffcf6a', 260, 80, 11, 19); R('#fff0b0', 263, 82, 5, 17); for (const x of [241, 254, 273, 286]) { R('#fff8ea', x, 60, 4, 39); R('#d0bcd4', x + 3, 60, 1, 39); R('#fffdf4', x - 1, 60, 6, 2); R('#e8dcec', x - 1, 96, 6, 3); }
  // the next palace is still being built
  palace(p, 350, 52, 64, 99, '#d88a94', { stacks: [10], n: 4 });
  R(LINE, 402, 58, 78, 41); R('#a8584c', 403, 66, 77, 33); for (let y = 66; y < 99; y += 2) for (let x = 403 + (y % 4 ? 2 : 0); x < 480; x += 5) R(hash(x, y) > 0.5 ? '#c4705c' : '#8c4648', x, y, 4, 1); for (let x = 403; x < 480; x++) { const h = noise(x, 5, 6) * 9; R(x % 5 ? '#c4705c' : '#a8584c', x, 66 - h, 1, h); R('#f4f4ff', x, 65 - h, 1, 2); }
  for (let i = 0; i < 5; i++) { R('#4a2c4a', 409 + i * 15, 70, 7, 10); R('#4a2c4a', 409 + i * 15, 85, 7, 11); R('#e8d8dc', 408 + i * 15, 80, 9, 1); }
  for (const x of [401, 419, 437, 455, 473]) { R('#6a4038', x, 48, 2, 51); R('#e0a868', x, 48, 1, 51); } for (const y of [62, 81]) { R('#6a4038', 398, y, 82, 3); R('#e0a868', 398, y, 82, 1); for (let x = 398; x < 480; x += 7) if (hash(x, y) > 0.3) R('#f4f4ff', x, y - 1, 6, 1); } seg(p, '#b87c50', 402, 98, 418, 82); seg(p, '#b87c50', 456, 80, 472, 63); seg(p, '#b87c50', 438, 98, 454, 82);
  // the crane
  R('#5a3840', 424, 24, 4, 40); R('#d89a5c', 424, 24, 1, 40); seg(p, '#5a3840', 400, 24, 474, 34, 3); seg(p, '#e0a868', 400, 24, 474, 34); seg(p, '#8a6a78', 426, 18, 402, 25); seg(p, '#8a6a78', 426, 18, 470, 34); R('#5a3840', 425, 17, 2, 8); R('#7a6a94', 468, 34, 9, 7); R('#f4f4ff', 468, 33, 9, 1);
  fir(p, 143, 100, 34); fir(p, 336, 100, 40); fir(p, 345, 101, 25);
  // the river rail
  R('#5a4c7c', 0, 92, 134, 2); R('#e8ecff', 0, 91, 134, 1); for (let x = 3; x < 134; x += 6) R('#5a4c7c', x, 93, 1, 6); for (let x = 0; x < 140; x += 32) { R('#8d84ac', x, 89, 5, 11); R('#c8c0dc', x, 89, 1, 11); R('#fbfbff', x - 1, 87, 7, 2); }
}

// How far a spot is outside the swept paving: 0 and less is bare stone.
const PATHS = [[118, 138, 190, 168], [362, 138, 292, 168], [172, 206, 200, 178], [316, 206, 284, 178], [30, 170, 170, 172], [310, 174, 450, 186], [47, 200, 60, 172]];
export function swept(x, y) {
  let b = (Math.hypot((x - 240) / 80, (y - 172) / 25) - 1) * 30;
  for (const [a, c, d, e] of PATHS) { const vx = d - a, vy = e - c, t = clamp(((x - a) * vx + (y - c) * vy) / (vx * vx + vy * vy), 0, 1); b = Math.min(b, Math.hypot(x - a - vx * t, (y - c - vy * t) * 1.5) - 9); }
  return b + (noise(x, y, 11) - 0.5) * 8 + (noise(x, y, 4) - 0.5) * 2;
}
// the last sun comes in low from the left, between the houses
const beam = (x, y) => { const s = x - (y - 100) * 1.5; return s > -140 && s < 58 ? 1 : s > 326 - 6 && s < 346 ? 0.8 : 0; };

function ground(p, r) {
  const { R, A, E, P, c } = p, W = 480, H = 270;
  const im = c.getImageData(0, 0, W, H), d = im.data, put = (x, y, hex) => { const q = (y * W + x) * 4, v = rgb(hex); d[q] = v[0]; d[q + 1] = v[1]; d[q + 2] = v[2]; d[q + 3] = 255; };
  const snowAt = (x, y, lv) => { const n = noise(x, y * 1.7, 24) * 0.5 + noise(x + 70, y * 1.7, 8) * 0.32 + noise(x, y, 3) * 0.18, b = beam(x + (noise(x, y, 7) - 0.5) * 12, y), i = clamp(Math.floor(n * 3.6 + 1.1 + lv + b * 1.5), 0, 6); return b && i > 2 ? mixc(SNOW[i], '#ffd2a0', i > 4 ? 0.34 : 0.25) : SNOW[i]; };
  // the paving: rings around a pale compass star, straight rows on the paths
  const cobble = (x, y, lv) => {
    const dx = x - 240, dy = (y - 172) * 3.2, e = Math.hypot(dx / 80, (y - 172) / 25) * 13, ring = e < 13.4, b = beam(x, y);
    let u, v, seam, star = 0;
    if (ring) {
      v = Math.floor(e); const t = Math.atan2(dy, dx) / 6.2832 + 0.5, a = t * Math.max(6, v * 6) + (v % 2) * 0.5, k = Math.abs(((t * 8 + 0.5) % 1) - 0.5) * 2, long = Math.round(t * 8) % 2 ? 6 : 9.5;
      u = Math.floor(a); seam = e - v < 0.24 || a - u < 0.12; if (e < long && k < 0.9 * (1 - e / long)) star = ((t * 8 + 0.5) % 1) > 0.5 ? 2 : 1; if (v === 11) star = 3;
    } else { v = Math.floor(y / 4); const a = (x + (v % 2) * 4) / 8; u = Math.floor(a); seam = y % 4 === 0 || a - u < 0.13; }
    const h = hash(u + 40, v + 9); let col = star === 1 ? '#c6b6d4' : star === 2 ? '#a08ab4' : star === 3 ? (seam ? STONE[1] : '#b2a0c8') : seam ? STONE[0] : STONE[clamp(Math.floor(1.7 + h * 1.5 + lv), 0, 4)];
    return b ? mixc(col, '#f0a878', 0.33) : col;
  };
  const granite = (x, y, y0, h, lv) => { const j = Math.floor((y - y0) / 5), a = (x + (j % 2) * 9) / 18, u = Math.floor(a), seam = (y - y0) % 5 === 0 || a - u < 0.07; return seam ? '#3c3460' : STONE[clamp(Math.floor(lv + hash(u, j + y0) * 1.5 + noise(x, y, 3) * 0.8), 0, 4)]; };
  for (let x = 0; x < W; x++) {
    const lip0 = 126 + noise(x, 1, 9) * 3, lip1 = 204 + noise(x, 2, 9) * 3, shore = 243 + noise(x, 8, 12) * 5;
    for (let y = 99; y < H; y++) {
      if (y < 128) {                                       // the palace street
        const road = y > 110 && y < 126, rut = [116, 117, 123, 124].includes(y) && noise(x, y, 6) > 0.22;
        let k = snowAt(x, y, y < 108 ? -0.5 : road ? -0.15 : 0.5); if (rut) k = SNOW[1]; else if (road && [118, 125].includes(y)) k = SNOW[5]; else if (road && noise(x * 0.4, y, 4) > 0.66) k = SNOW[2];
        if (y >= lip0) k = y < lip0 + 1 ? SNOW[6] : SNOW[5];
        if (y < 103 && x > 150 && x < 402) k = SNOW[0]; put(x, y, k);
      } else if (y < 138) {
        const drip = 2 + noise(x, 4, 3) * 4; put(x, y, y < 128 + drip * 0.6 ? SNOW[5] : y < 128 + drip ? SNOW[3] : granite(x, y, 128, 10, 1.5));
      } else if (y < 206) {                                // the square
        const q = swept(x, y); let k;
        if (q < 0) { k = cobble(x, y, 0.2); if (q > -2.5 && noise(x, y, 2) > 0.5) k = snowAt(x, y, -0.3); } else k = snowAt(x, y, q < 2.4 ? 1.5 : q < 4 ? 0.7 : 0.25);
        if (y < 142 + noise(x, 6, 6) * 4) k = mixc(k, '#3a3f86', 0.45);
        if (y >= lip1) k = SNOW[6]; put(x, y, k);
      } else if (y < 218) {
        const drip = 2 + noise(x, 14, 3) * 5; put(x, y, y < 206 + drip * 0.5 ? SNOW[5] : y < 206 + drip ? SNOW[3] : granite(x, y, 206, 12, 0.7));
      } else if (y < shore) {                              // the canal ice
        const n = noise(x * 0.45, y * 1.6, 7), crack = Math.abs(noise(x * 0.8, y * 1.8, 13) - 0.5) < 0.017, dust = noise(x, y * 2.4, 11), b = beam(x, y);
        let k = FROST[clamp(Math.floor(1 + n * 2.6 + (y < 223 ? -1 : 0)), 0, 5)]; if (b) k = mixc(k, '#ffc89a', 0.4); if (dust > 0.62) k = SNOW[3]; if (dust > 0.7) k = SNOW[4];
        if (crack) k = FROST[5]; if ([232, 233, 239, 240].includes(y) && noise(x, y, 5) > 0.24) k = SNOW[5]; if ([234, 241].includes(y)) k = FROST[1];
        if (y < 220 + noise(x, 3, 5) * 2.6) k = SNOW[2]; put(x, y, k);
      } else { put(x, y, y < shore + 2 ? SNOW[5] : SNOW[clamp(Math.floor(2.4 - (y - 246) / 12 + noise(x, y * 2, 9) * 1.6), 0, 4)]); }
    }
  }
  c.putImageData(im, 0, 0);
  // light from the palace windows and the open door lies on the street
  for (const [x, w] of [[162, 7], [177, 7], [215, 6], [228, 6], [300, 6], [314, 6], [358, 6], [384, 6]]) P('#ffc870', [[x - w, 101], [x + w, 101], [x + w + 7, 110], [x - w + 2, 110]], 0.3);
  P('#ffd880', [[257, 100], [274, 100], [286, 116], [252, 116]], 0.45); for (let i = 0; i < 3; i++) { R('#e4def0', 252 - i * 3, 98 + i * 2, 27 + i * 6, 1); R('#8d84ac', 252 - i * 3, 99 + i * 2, 27 + i * 6, 1); }
  // icicles
  for (let i = 0; i < 60; i++) { const x = r() * W, l = 2 + r() * 4, low = i % 2; R('#dff2ff', x, low ? 211 : 131, 1, l); }
  // the stairs
  const stairs = (sx, y0, n, h, w) => {
    P('#241f46', [[sx - w - 1, y0 - 1], [sx + w + 1, y0 - 1], [sx + w + 5, y0 + n * h + 2], [sx - w - 5, y0 + n * h + 2]]);
    for (let i = 0; i < n; i++) { const y = y0 + i * h, o = i * 1.1; R('#a79fc8', sx - w - o, y, w * 2 + o * 2, h - 1); R('#f6f4ff', sx - w - o, y, w * 2 + o * 2, 1); R('#4c4470', sx - w - o, y + h - 1, w * 2 + o * 2, 1); for (const q of [-1, 1]) { const l = 4 + r() * 6; R('#fbfbff', q < 0 ? sx - w - o : sx + w + o - l, y, l, h - 1.4); } }
    for (const q of [-1, 1]) { const x = sx + q * (w + 6), y = y0 + n * h; E(LINE, x, y - 3, 4.6, 5.4); E('#8d84ac', x, y - 2.6, 3.6, 4.4); E('#fbfbff', x - 0.4, y - 6, 3.4, 2.6); R('#c8c0dc', x - 3, y - 4, 1, 4); }
  };
  for (const x of UP) stairs(x, 127, 4, 3.6, STEP_W); for (const x of DOWN) stairs(x, 205, 5, 3.6, STEP_W);
  // long blue shadows, away from the sun
  const cast = (x, y, l, w) => P('#3a4a9a', [[x - w, y], [x + w, y], [x + l + w, y + l * 0.42], [x + l - w, y + l * 0.42]], 0.3);
  for (const [x, y] of LAMPS) cast(x, y, 46, 1); for (const [x, y] of WALLS) cast(x, y, 20, 17); for (const [x, y] of STALLS) cast(x, y, 24, 14);
  // little drifts, twigs and old footprints
  for (let i = 0; i < 90; i++) { const x = 8 + r() * 464, y = 146 + r() * 54; if (swept(x, y) < 6) continue; const q = r(), w = 4 + r() * 7; if (q < 0.6) { E(SNOW[2], x + 1, y + 1.4, w, 2); E(SNOW[5], x, y, w, 1.8); R(SNOW[6], x - w * 0.6, y - 1, w * 0.8, 1); } else if (q < 0.72) { seg(p, '#6a5078', x, y, x + 5, y - 3); R('#6a5078', x + 3, y - 4, 1, 3); } else for (let k = 0; k < 6; k++) { R(SNOW[1], x + k * 5, y + (k % 2) * 3, 2, 1); } }
  for (let y = 246; y < H; y += 2) A('#1c1e54', (y - 246) / 24 * 0.4, 0, y, W, 2);
}
export function landTex(S) { return canvasTex(S, 'snow_land', 480, 270, p => { const r = rng(17); city(p, r); ground(p, r); }); }

// ---------- the sleighs ----------
// A trotting horse, facing right. x, y: under its belly, on the ground. f: 0 to 3
function horse(p, x, y, f, coat, mane, tack) {
  const { P, E, R } = p, d = sh(coat, -1.1), l = sh(coat, 0.9), up = f % 2, b = y - 15 - up;
  const leg = (lx, k, col) => { const a = [5, 1, -4, 0][(f + k) % 4], lift = (f + k) % 4 === 3 ? 3 : 0, kx = lx + a * 0.4 + (lift ? 3 : 0); seg(p, col, lx, b + 4, kx, y - 7, 3); seg(p, col, kx, y - 7, lx + a, y - 2 - lift, 2); R('#2a1a30', lx + a, y - 2 - lift, 3, 2); };
  leg(x - 10, 1, d); leg(x + 8, 3, d);
  P(mane, [[x - 12, b - 5], [x - 19, b - 1 - up], [x - 22, b + 9], [x - 17, b + 5], [x - 13, b + 1]]);
  E(coat, x, b, 14, 6.5); E(l, x - 2, b - 3, 10, 2.4); E(d, x + 1, b + 4.5, 10, 2);
  P(coat, [[x + 5, b - 4], [x + 13, b - 16], [x + 19, b - 14], [x + 14, b + 3]]); P(l, [[x + 11, b - 10], [x + 15, b - 15], [x + 17, b - 13], [x + 13, b - 4]]);
  P(coat, [[x + 13, b - 18], [x + 18, b - 18], [x + 26, b - 10], [x + 24, b - 7], [x + 15, b - 11]]); R(l, x + 17, b - 16, 4, 1); R(coat, x + 14, b - 20, 2, 3); R('#1a1024', x + 19, b - 14, 2, 2); R('#4a3040', x + 24, b - 10, 1, 1);
  P(mane, [[x + 13, b - 19], [x + 9, b - 14 + up], [x + 2, b - 5], [x + 7, b - 5], [x + 13, b - 14]]);
  leg(x - 7, 3, coat); leg(x + 11, 1, coat);
  if (tack) { seg(p, tack, x + 8, b - 8, x + 14, b + 2, 2); seg(p, tack, x - 14, b - 1, x + 12, b - 1); R(tack, x + 1, b - 6, 2, 12); seg(p, tack, x + 21, b - 14, x + 19, b - 9); }
}
export const SLEIGH_W = 118, SLEIGH_H = 56;      // the ground is 4 above the bottom, the middle at 59
// The Western carriage: a closed blue coach with glass windows and gold, two white horses.
function carriage(S, f) {
  inked(S, 'snow_sl0_' + f, SLEIGH_W, SLEIGH_H, p => {
    const { P, E, R } = p, y = 52, u = f % 2 ? 1 : 0, B = '#3b78d0', D = '#23468e', L = '#7ab4f4', G = '#ffd05a', g = '#c0842e';
    horse(p, 90, y - 3, f + 2, '#d8d4ea', '#a8a4cc', '#2f5fb0'); horse(p, 86, y, f, '#f8f4fa', '#c8c0e0', '#2f5fb0');
    for (const [x, q] of [[103, 0], [107, -3]]) { P('#3b78d0', [[x - 3, y - 35 + q - u], [x - 2, y - 45 + q], [x + 2, y - 47 + q], [x + 1, y - 36 + q - u]]); R('#9ad0ff', x - 1, y - 46 + q, 2, 6); }
    // runners, curling up at both ends
    seg(p, g, 6, y - 1, 60, y - 1, 2); R(G, 6, y - 1, 54, 1); for (const [a, b] of [[62, y - 3], [64, y - 6], [64, y - 9], [62, y - 11], [4, y - 3], [2, y - 6]]) R(G, a, b, 2, 3); for (const x of [15, 47]) { seg(p, g, x, y - 9, x - 3, y - 2, 2); seg(p, g, x, y - 9, x + 4, y - 2, 2); }
    // the coach body, bow-shaped below
    const j = u; P(D, [[8, y - 33 - j], [50, y - 33 - j], [53, y - 24 - j], [48, y - 11 - j], [39, y - 7 - j], [18, y - 7 - j], [9, y - 12 - j], [5, y - 24 - j]]); P(B, [[8, y - 33 - j], [48, y - 33 - j], [50, y - 24 - j], [45, y - 12 - j], [37, y - 9 - j], [18, y - 9 - j], [10, y - 13 - j], [6, y - 24 - j]]); P(L, [[8, y - 20 - j], [15, y - 20 - j], [17, y - 11 - j], [12, y - 13 - j]]);
    R(G, 5, y - 21 - j, 48, 1); R(g, 6, y - 20 - j, 46, 1); seg(p, G, 12, y - 11 - j, 20, y - 8 - j); seg(p, G, 20, y - 8 - j, 38, y - 8 - j); seg(p, G, 38, y - 8 - j, 46, y - 11 - j);
    for (const [x, w] of [[12, 5], [25, 8], [41, 5]]) { R(G, x - 1, y - 31 - j, w + 2, 9); R('#ffb648', x, y - 30 - j, w, 7); R('#ffe9a4', x, y - 30 - j, w, 3); }
    E('#f4f0f8', 29, y - 26 - j, 2.8, 2.8); R('#ffd0a8', 29, y - 27 - j, 2, 3); R('#c2407a', 26, y - 24 - j, 6, 1);
    R(G, 22, y - 21 - j, 1, 12); R(G, 36, y - 21 - j, 1, 12); E(G, 29, y - 15 - j, 3.6, 3.4); E('#e84a5a', 29, y - 15 - j, 1.8, 1.8);
    P(D, [[5, y - 34 - j], [53, y - 34 - j], [47, y - 40 - j], [11, y - 40 - j]]); P('#fbfbff', [[6, y - 36 - j], [51, y - 36 - j], [46, y - 42 - j], [12, y - 42 - j]]); R('#b8c6ee', 7, y - 36 - j, 44, 1); R(G, 4, y - 34 - j, 50, 2); for (const x of [6, 29, 51]) { R(G, x - 1, y - 45 - j, 2, 4); R('#fff0b0', x - 1, y - 45 - j, 1, 1); }
    // the driver, in a three-cornered hat
    P(D, [[52, y - 18 - j], [64, y - 18 - j], [62, y - 10 - j], [52, y - 10 - j]]); R(G, 52, y - 18 - j, 12, 1); P('#2a4f96', [[54, y - 30 - j], [62, y - 30 - j], [65, y - 18 - j], [53, y - 18 - j]]); R('#5a8ad8', 55, y - 29 - j, 2, 10); R('#fff4e2', 60, y - 29 - j, 2, 5); seg(p, '#2a4f96', 61, y - 27 - j, 67, y - 23 - j, 3); R('#fff4e2', 68, y - 23 - j, 2, 3);
    E('#ffcfa6', 59, y - 33 - j, 3.8, 3.8); R('#e8e4f4', 54, y - 35 - j, 3, 5); R('#1a1024', 60, y - 34 - j, 1, 2); P('#2c2448', [[52, y - 36 - j], [66, y - 36 - j], [63, y - 41 - j], [55, y - 41 - j]]); seg(p, G, 52, y - 36 - j, 65, y - 36 - j);
    seg(p, '#4a3458', 70, y - 21 - j, 98, y - 22 - u);
  });
}
// The troika: three brown horses side by side, the middle one under a painted arch with
// bells, and an open red sledge full of fur.
function troika(S, f) {
  inked(S, 'snow_sl1_' + f, SLEIGH_W, SLEIGH_H, p => {
    const { P, E, R } = p, y = 52, u = f % 2 ? 1 : 0, B = '#d23a3a', D = '#8a2038', L = '#f47a5a', G = '#ffc84a';
    horse(p, 92, y - 6, f + 1, '#7a4a3a', '#2e1a2a', '#e04a3a'); horse(p, 89, y - 3, f + 3, '#b8703e', '#3a2030', '#e04a3a');
    // the arch
    for (let i = 0; i <= 44; i++) { const a = Math.PI * (1 - i / 44), cx = 97 + Math.cos(a) * 11, cy = y - 24 - Math.sin(a) * 22 - u; R(D, cx - 2, cy - 1, 5, 4); }
    for (let i = 0; i <= 44; i++) { const a = Math.PI * (1 - i / 44), cx = 97 + Math.cos(a) * 11, cy = y - 24 - Math.sin(a) * 22 - u; R(i % 8 < 3 ? G : i % 8 < 5 ? '#4aa868' : B, cx - 1, cy, 3, 2); }
    for (const x of [92, 97, 102]) { const q = x === 97 ? 0 : 2; R('#c8862a', x, y - 43 + q - u, 1, 2); E(G, x + 0.5 + (f % 2 ? 1 : 0), y - 39 + q - u, 2, 2.2); R('#fff4b0', x, y - 41 + q - u, 1, 1); }
    horse(p, 85, y, f, '#96583a', '#2e1a2a', '#e04a3a');
    // the sledge: low and open, with a high curled back
    seg(p, '#5a2c34', 6, y - 1, 62, y - 1, 2); R('#c88a5a', 6, y - 1, 56, 1); for (const [a, b] of [[62, y - 3], [65, y - 6], [66, y - 10], [64, y - 13]]) R('#c88a5a', a, b, 3, 4); for (const x of [14, 30, 46]) seg(p, '#7a3c38', x, y - 9, x, y - 2, 2);
    const j = u; P(D, [[1, y - 32 - j], [9, y - 34 - j], [14, y - 21 - j], [44, y - 19 - j], [58, y - 23 - j], [63, y - 21 - j], [57, y - 6 - j], [10, y - 6 - j], [4, y - 14 - j]]); P(B, [[3, y - 31 - j], [8, y - 32 - j], [13, y - 19 - j], [44, y - 17 - j], [58, y - 21 - j], [61, y - 20 - j], [55, y - 9 - j], [11, y - 9 - j], [6, y - 15 - j]]); P(L, [[4, y - 30 - j], [7, y - 31 - j], [11, y - 19 - j], [8, y - 17 - j]]);
    E(G, 5, y - 33 - j, 3.4, 3); E(D, 5, y - 33 - j, 1.6, 1.4); seg(p, G, 13, y - 19 - j, 44, y - 17 - j); seg(p, G, 44, y - 17 - j, 60, y - 21 - j); R(G, 11, y - 8 - j, 45, 1);
    for (const x of [18, 30, 42]) { E('#4aa868', x - 3, y - 12 - j, 2, 1.4); E('#4aa868', x + 4, y - 12 - j, 2, 1.4); E('#fff0d0', x + 0.5, y - 13 - j, 2.6, 2.4); E('#ffb030', x + 0.5, y - 13 - j, 1.2, 1.2); }
    // two passengers under a fur rug
    const sit = (x, coat, hat, beard) => { P(coat, [[x - 5, y - 28 - j], [x + 4, y - 28 - j], [x + 6, y - 18 - j], [x - 6, y - 18 - j]]); R(sh(coat, 0.8), x - 4, y - 27 - j, 2, 8); E('#ffc89c', x, y - 31 - j, 3.8, 3.8); if (beard) { E(beard, x + 1, y - 28.6 - j, 3.6, 2.8); R('#ffc89c', x - 1, y - 32 - j, 5, 2); } R('#1a1024', x + 2, y - 32 - j, 1, 2); E(hat, x, y - 36 - j, 4.8, 3); R(sh(hat, 0.8), x - 4, y - 37 - j, 4, 1); R('#8a5a3a', x - 5, y - 35 - j, 10, 2); };
    sit(21, '#4a7a5a', '#3a7a5a', null); sit(34, '#7a4a7a', '#8a3a4a', '#c8b8b0'); P('#6a4434', [[14, y - 23 - j], [41, y - 22 - j], [43, y - 17 - j], [14, y - 19 - j]]); for (let x = 14; x < 42; x += 3) { R('#a87850', x, y - 23 - j + (x % 2), 2, 2); R('#e0b888', x + 1, y - 21 - j, 1, 1); }
    sit(52, '#a85a34', '#5a3428', '#7a4028'); seg(p, '#a85a34', 55, y - 26 - j, 62, y - 22 - j, 3); R('#5a3428', 63, y - 22 - j, 3, 3); seg(p, '#4a2438', 66, y - 21 - j, 96, y - 21 - u);
  });
}

// ---------- things in the square ----------
export function propTex(S) {
  for (let f = 0; f < 4; f++) { carriage(S, f); troika(S, f); }
  // a low wall of packed snow, to hide behind
  canvasTex(S, 'snow_wall', 42, 24, p => {
    const { E, R, P } = p, r = rng(5); E('#2a3480', 23, 20, 19, 4, 0.45); P(LINE, [[2, 21], [2, 10], [6, 4], [36, 4], [40, 10], [40, 21]]); P('#7f95d0', [[3, 20], [3, 10], [7, 5], [35, 5], [39, 10], [39, 20]]); P('#a9bbe8', [[3, 18], [3, 10], [7, 5], [30, 5], [31, 18]]);
    for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) { const x = 4 + i * 6.4 + (j % 2) * 3 - 1, y = 9 + j * 4; if (x > 36) continue; R('#6076ba', x, y + 3, 6, 1); R('#6076ba', x + 5, y, 1, 3); R(i + j < 5 ? '#dfe7fb' : '#a4b6e4', x, y, 4, 1); }
    P('#f8f8ff', [[2, 10], [5, 3], [12, 1], [20, 3], [29, 1], [37, 3], [40, 10], [34, 8], [26, 9], [18, 7], [9, 9]]); P('#ffe6cc', [[4, 7], [7, 3], [12, 2], [17, 4], [10, 6]]); for (const [x, y] of [[33, 3], [27, 3]]) { E(LINE, x, y, 3.6, 3.4); E('#c4d2f4', x, y, 2.6, 2.4); E('#ffffff', x - 0.6, y - 0.7, 1.6, 1.4); }
  });
  const stall = (key, a, b, goods) => inked(S, key, 48, 50, p => {
    const { R, P, E } = p, r = rng(goods.length + 3); for (const x of [5, 40]) { R('#7a4a38', x, 14, 3, 33); R('#c08858', x, 14, 1, 33); } R('#5a3444', 7, 18, 34, 14); R('#ffb85a', 9, 18, 30, 10, 0.5);
    R('#8a5438', 3, 32, 42, 14); R('#c88a58', 3, 32, 42, 2); for (let x = 3; x < 45; x += 7) { R('#6a3c34', x + 6, 34, 1, 12); R('#a86c46', x, 34, 2, 12); }
    goods.forEach((g, i) => { const x = 8 + i * 5.4; E(sh(g, -0.8), x, 30, 3, 2.8); E(g, x - 0.5, 29.4, 2.5, 2.2); R(sh(g, 1.6), x - 1, 28, 1, 1); });
    for (let i = 0; i < 6; i++) { const c = i % 2 ? a : b; P(c, [[5 + i * 6.4, 8], [11.4 + i * 6.4, 8], [9.4 + i * 7.6, 20], [1.8 + i * 7.6, 20]]); E(sh(c, -0.5), 5.4 + i * 7.6, 20, 3.8, 2.6); }
    P('#f8f8ff', [[3, 10], [7, 3], [16, 5], [26, 2], [36, 4], [44, 10], [38, 12], [30, 9], [20, 12], [11, 10]]); P('#b8c6ee', [[30, 9], [38, 12], [44, 10], [40, 8]]); for (const x of [10, 38]) { R('#7a5a3a', x, 20, 1, 3); R('#ffd868', x - 1, 23, 3, 4); R('#fff6c8', x, 24, 1, 2); }
  });
  stall('snow_stall0', '#e8584a', '#fff0dc', ['#e8b050', '#e8b050', '#d88a3a', '#e8c878', '#d88a3a', '#e8b050', '#c87a34']); stall('snow_stall1', '#3f9a88', '#fff0dc', ['#e84a4a', '#e84a4a', '#8ab84a', '#ffb03a', '#ffb03a', '#e84a4a', '#8ab84a']);
  inked(S, 'snow_lamp', 14, 44, p => { const { R, P } = p; R('#3a3260', 6, 12, 2, 30); R('#7a70a8', 6, 12, 1, 30); R('#3a3260', 4, 39, 6, 4); R('#7a70a8', 4, 39, 5, 1); R('#3a3260', 4, 25, 6, 1); P('#ffb84a', [[3, 4], [11, 4], [9, 13], [5, 13]]); P('#fff2b8', [[4, 4], [9, 4], [8, 11], [5, 11]]); R('#3a3260', 2, 3, 10, 1); R('#fbfbff', 3, 1, 8, 2); });
  canvasTex(S, 'snow_glow', 96, 72, p => { for (let i = 9; i > 0; i--) p.E('#ffb45a', 48, 36, i * 5.2, i * 3.9, 0.04); });
  // the bridge over the canal; the sleighs glide underneath
  canvasTex(S, 'snow_bridge', 62, 80, p => {
    const { R, A, P } = p, W = BRIDGE.x1 - BRIDGE.x0; A('#101a4a', 0.5, W + 8, 28, 8, 38); R(LINE, 7, 0, W + 2, 80);
    for (let y = 0; y < 80; y++) for (let x = 0; x < W; x++) { const n = noise(x, y * 1.4, 7), rut = Math.abs(x - 14) < 2 || Math.abs(x - 31) < 2; R(SNOW[clamp(Math.floor(2 + n * 3 - (rut ? 1.4 : 0)), 0, 5)], 8 + x, y); }
    for (const x of [5, W + 4]) { R(LINE, x - 1, 0, 8, 80); R('#79719e', x, 1, 6, 79); R('#b2abca', x, 1, 1, 79); for (let y = 2; y < 80; y += 8) { R('#f8f8ff', x, y, 6, 5); R('#4c4470', x, y + 6, 6, 1); } }
  });
  // the great rolling snowball
  for (let f = 0; f < 4; f++) canvasTex(S, 'snow_big_' + f, 46, 46, p => {
    const { E, R } = p, r = rng(9); E(LINE, 23, 23, 22, 22); E('#7288ca', 23, 23, 21, 21); E('#a2b4e6', 21, 21, 18.5, 18.5); E('#d4def8', 18.5, 18, 14, 14); E('#fff6ea', 15, 14, 8, 7);
    for (let i = 0; i < 26; i++) { const a = r() * 6.28 + f * 1.57, m = Math.sqrt(r()) * 18, x = 23 + Math.cos(a) * m, y = 23 + Math.sin(a) * m; E(x + y < 40 ? '#b4c4ee' : '#5c70b4', x, y, 1.5 + r() * 2.4, 1 + r() * 1.2); if (i % 6 === 0) { R('#6a5078', x, y, 4, 1); } }
  });
  canvasTex(S, 'snow_ball', 9, 9, p => { p.E(LINE, 4.5, 4.5, 4.5, 4.5); p.E('#b4c6f2', 4.5, 4.5, 3.5, 3.5); p.E('#ffffff', 4, 4, 2.6, 2.6); });
  canvasTex(S, 'snow_foot', 6, 3, p => { p.R('#5a6cab', 0, 0, 2, 2); p.R('#5a6cab', 4, 1, 2, 2); });
  canvasTex(S, 'snow_splat', 18, 10, p => { p.E('#7488c2', 9.5, 5.6, 7, 3.6); p.E('#f4f6ff', 9, 4.6, 6.4, 3); p.E('#c4d2f4', 9.4, 5, 3.2, 1.6); for (const [x, y] of [[1, 3], [16, 2], [14, 8], [3, 8], [9, 0]]) p.R('#f4f6ff', x, y, 2, 1); });
  canvasTex(S, 'snow_rut', 6, 26, p => { for (let y = 0; y < 26; y++) p.R(y < 2 ? '#f4f6ff' : y > 23 ? '#5a6cab' : '#8fa4d6', 0, y, 6, 1); for (let y = 4; y < 22; y += 5) p.R('#7488c2', (y * 3) % 4, y, 3, 1); });
  canvasTex(S, 'snow_lane', 24, 34, p => { p.P('#ff8a4a', [[4, 9], [12, 17], [4, 25], [0, 25], [8, 17], [0, 9]]); p.R('#ff8a4a', 0, 0, 14, 1); p.R('#ff8a4a', 0, 33, 14, 1); });
  // falling snow, a sheet that slides
  canvasTex(S, 'snow_fall', 160, 160, p => { const r = rng(21); for (let i = 0; i < 34; i++) { const s = r() < 0.25 ? 2 : 1; p.A('#ffffff', s > 1 ? 0.75 : 0.55, r() * 158, r() * 158, s, s); } });
  // the kind of sleigh a color stands for: the two boards
  for (const [i, a, b, d] of [[0, '#3b78d0', '#8ac0ff', '#1d3a7a'], [1, '#c8343c', '#ff9478', '#701a34']]) { const w = i ? 104 : 86, h = i ? 14 : 27; canvasTex(S, 'snow_board' + i, w, h, p => { p.R(LINE, 1, 0, w - 2, h); p.R(LINE, 0, 1, w, h - 2); p.R(a, 1, 1, w - 2, h - 2); p.R(b, 1, 1, w - 2, 1); p.R(d, 1, h - 2, w - 2, 1); }); }
  canvasTex(S, 'snow_note', 312, 30, p => { p.A('#120a18', 0.35, 2, 3, 310, 27); p.R(LINE, 1, 0, 310, 28); p.R(LINE, 0, 1, 312, 26); p.R('#f6e8c6', 1, 1, 310, 26); p.R('#fff8e2', 1, 1, 310, 1); });
  // a skater, far off on the river
  for (const f of [0, 1]) canvasTex(S, 'snow_skate' + f, 7, 9, p => { p.R('#4a2c50', 3, 0, 2, 2); p.R(['#8a3a4a', '#3a5a8a'][f], 2, 2, 3, 4); p.R('#4a2c50', 1 + f * 3, 6, 1, 3); p.R('#4a2c50', 4 - f * 2, 6, 1, 2); });
  canvasTex(S, 'snow_block', 12, 24, p => { p.R('#8a6a78', 5, 0, 1, 14); p.R(LINE, 0, 14, 12, 9); p.R('#c8c0dc', 1, 15, 10, 7); p.R('#948cb4', 8, 15, 3, 7); p.R('#8a6a78', 5, 14, 1, 8); });
  canvasTex(S, 'snow_near', 56, 46, p => { const q = { ...p, E() {} }; fir(q, 42, 50, 44, -1.6); fir(q, 16, 52, 30, -1.6); });
  // the people of the city, wrapped up for the cold
  const furs = { hat: 'fur', skin: 'fair', boots: '#4a2c34' };
  [{ ...furs, robe: '#a83a4a', hatCol: '#7a4a38', beard: '#8a5a3a', trim: '#e8d0b0' }, { skin: 'pale', robe: '#3a6ab0', hat: 'brim', hatCol: '#2c2448', hair: '#e8e4f4', trim: '#ffd75e' }, { skin: 'pale', robe: '#d8788a', hat: 'scarf', hatCol: '#fff0dc', trim: '#fff0dc' }, { ...furs, robe: '#4a7a5a', hatCol: '#5a3a4a', trim: '#e8d0b0', moustache: '#5a3428' },
    { skin: 'fair', robe: '#8a5a9a', hat: 'scarf', hatCol: '#e84a4a', trim: '#ffd75e' }, { ...furs, tunic: '#d8903a', hatCol: '#7a4a38', kid: true, legs: '#4a3a5a' }, { ...furs, robe: '#7a5a48', hatCol: '#4a3a3a', beard: '#d8d0d8', trim: '#c8a888' }, { skin: 'pale', tunic: '#4a9ab0', hat: 'scarf', hatCol: '#ffd75e', kid: true, legs: '#4a3a5a' }].forEach((o, i) => makePerson(S, 'snow_p' + i, o));
}

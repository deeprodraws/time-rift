// The coffeehouse (chapter 11): the room itself, the people in it and everything on the tables.
//
// The room is a map of heights. Places are given as x and depth d (how far into the room, the
// y somebody would have on the plain floor); UP(x, d) says how high the floor is there, and a
// thing is drawn at y = d - UP. The gallery is high, the marble floor in the middle is sunken,
// and the stairs climb sideways from one to the other. coffee.js walks on the same function.
import { canvasTex, sh as shade, mixc, rgb as parts, rng, LINE } from '../../fight/paint.js';
import { makePerson } from '../../core/people.js';

export const HIGH = 22, LOW = 8, WALL = 106, FRONT = 156, STAIR_A = 150, STAIR_B = 192, RAIL = 64;
export const PIT = { x: 240, d: 198, w: 114, h: 31 };
export const inPit = (x, d) => { const a = Math.abs(x - PIT.x), b = Math.abs(d - PIT.d); return a < PIT.w && b < PIT.h && (a - PIT.w + 30) / 30 + (b - PIT.h + 17) / 17 < 1; };
export const UP = (x, d) => (d < FRONT && x < STAIR_B ? (x < STAIR_A ? HIGH : Math.max(0, HIGH - Math.floor((x - STAIR_A) / 7) * 3.7)) : inPit(x, d) ? -LOW : 0);
// where thinkers sit: x, depth. The place a waiter stands to serve is a little beside it.
export const SEATS = [[104, 115], [335, 119], [34, 186], [446, 176], [240, 191], [383, 234]];
export const COUNTER = { x: 250, w: 54, d: 128 }, FIRE = [402, 113], HEARTH = { x: 402, w: 36, d: 118 };
export const RUGS = [[198, 129, 104, 21, '#8e2434', '#e8b04a'], [364, 126, 60, 32, '#2f5a6a', '#e8b04a'], [6, 166, 56, 44, '#7a3a2c', '#d8c08a']];
export const onRug = (x, d) => RUGS.some(r => x > r[0] && x < r[0] + r[2] && d > r[1] && d < r[1] + r[3]) || (d < FRONT && x < STAIR_B);

const hash = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const SH = new Map(), sh = (h, k) => { const q = h + k; let v = SH.get(q); if (!v) SH.set(q, v = shade(h, k)); return v; };
const BOOKS = ['#8e2f34', '#a8543a', '#3f6a5a', '#38557e', '#c08a3e', '#6a3a62', '#7a5a34', '#d8c090', '#2f4a48'];
const PANES = [[101, 42, 42, 40], [313, 42, 43, 50], [441, 14, 38, 76]];      // the tall windows: x, y, w, h

// Lamps and fire: x, y, reach, strength, color. The whole picture is lit from these.
const LIGHTS = [[402, 116, 150, 1.05, 0], [250, 92, 104, 0.72, 0], [240, 190, 128, 0.95, 0], [46, 84, 74, 0.62, 0], [122, 92, 62, 0.5, 0], [97, 232, 74, 0.6, 0], [383, 232, 74, 0.55, 0], [30, 186, 70, 0.6, 0], [452, 186, 72, 0.5, 0], [172, 84, 58, 0.5, 0], [335, 112, 50, 0.4, 0], [24, 240, 56, 0.4, 0], [456, 240, 56, 0.4, 0], [460, 104, 60, 0.4, 1], [335, 138, 44, 0.35, 1], [122, 116, 34, 0.25, 1]];
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function light(c, W, H) {
  const im = c.getImageData(0, 0, W, H), d = im.data, warm = new Float32Array(W * H), cold = new Float32Array(W * H);
  for (const [lx, ly, r, k, blue] of LIGHTS) {
    const to = blue ? cold : warm, ry = r * 0.72;
    for (let y = Math.max(0, Math.floor(ly - ry)); y < Math.min(H, ly + ry); y++) for (let x = Math.max(0, lx - r); x < Math.min(W, lx + r); x++) { const e = ((x - lx) / r) ** 2 + ((y - ly) / ry) ** 2; if (e < 1) to[y * W + x] += k * (1 - e) * (1 - e); }
  }
  for (let y = 0, i = 0, q = 0; y < H; y++) for (let x = 0; x < W; x++, i++, q += 4) {
    if (!d[q + 3]) continue;
    const dot = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16, a = Math.min(8, Math.floor(warm[i] * 7 + dot)) / 7, b = Math.min(6, Math.floor(cold[i] * 7 + dot)) / 7;
    d[q] = d[q] * (0.52 + a * 0.66 + b * 0.1); d[q + 1] = d[q + 1] * (0.44 + a * 0.56 + b * 0.3); d[q + 2] = d[q + 2] * (0.62 + a * 0.3 + b * 0.66);
  }
  c.putImageData(im, 0, 0);
}

// a color as one number, the way a picture stores it
const whole = h => { const [r, g, b] = parts(h); return ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0; };

export function roomTex(S) {
  return canvasTex(S, 'cof_room', 480, 270, (p, W, H) => {
    const { R, A, E, P, c } = p, r = rng(17);
    const frame = (x, y, w, h, col = '#c8923e') => { R(LINE, x - 1, y - 1, w + 2, h + 2); R(sh(col, -0.4), x, y, w, h); R(col, x, y, w - 1, h - 1); R(sh(col, 0.9), x, y, w - 1, 1); R(sh(col, 0.6), x, y, 1, h - 1); R(LINE, x + 3, y + 3, w - 6, h - 6); };
    // ---- the back wall: plum damask over mahogany panels, beams above
    R('#7c3550', 0, 0, W, WALL);
    for (let y = 8; y < 84; y += 14) for (let x = (y / 14 | 0) % 2 * 9 - 4; x < W; x += 18) { E('#95465e', x + 4, y + 5, 3, 5); R('#7c3550', x + 3, y + 3, 2, 4); R('#a8586a', x + 3.5, y - 1, 1, 3); R('#95465e', x - 1, y + 8, 2, 2); R('#95465e', x + 8, y + 8, 2, 2); }
    R('#4a2a24', 0, 0, W, 9); R('#6e4230', 0, 0, W, 6); R('#8a5a3c', 0, 5, W, 1); for (let x = 12; x < W; x += 58) { R('#3a201e', x, 0, 13, 14); R('#7a4a34', x + 1, 0, 10, 12); R('#a06a44', x + 1, 0, 2, 12); }
    const panel = (x0, x1, y, h) => { R('#3a1c1c', x0, y, x1 - x0, h); R('#a8683e', x0, y, x1 - x0, 2); R('#d89a58', x0, y, x1 - x0, 1); for (let x = x0 + 2; x < x1 - 6; x += 20) { const w = Math.min(17, x1 - x - 2); R('#6e3a28', x, y + 4, w, h - 5); R('#8e5034', x + 1, y + 5, w - 2, 1); R('#8e5034', x + 1, y + 5, 1, h - 8); R('#54281f', x + 3, y + 7, w - 6, h - 11); R('#7c4430', x + 3, y + h - 4, w - 6, 1); } };
    panel(0, STAIR_A, 66, 18); panel(STAIR_A, W, 84, 22);
    // ---- the library on the gallery, and its ladder on wheels
    R(LINE, 0, 8, 91, 76); R('#54301f', 0, 9, 90, 75); R('#8a5230', 0, 9, 90, 3); R('#b87a44', 0, 9, 90, 1);
    for (let k = 0; k < 5; k++) {
      const y = 25 + k * 14.4; R('#22121a', 2, y - 11, 85, 11); let x = 3;
      while (x < 85) { const q = r(), w = 2 + Math.floor(r() * 3), h = 7 + Math.floor(r() * 4), col = BOOKS[Math.floor(r() * BOOKS.length)];
        if (q < 0.05) { E('#d8c8a8', x + 4, y - 5, 3.4, 4); R('#b8a484', x + 2, y - 2, 5, 2); x += 9; } else if (q < 0.1) { for (let i = 0; i < 3; i++) R(BOOKS[(i * 3 + k) % 9], x, y - 2 - i * 2, 9 - i, 2); x += 10; } else if (q < 0.15) { P(col, [[x, y - h], [x + w, y - h], [x + w + 4, y], [x + 4, y]]); x += w + 5; }
        else { R(col, x, y - h, w, h); R(sh(col, 0.8), x, y - h, 1, h); R(sh(col, -0.5), x + w - 1, y - h, 1, h); if (w > 2) { R('#f0cc78', x + 1, y - h + 2, w - 2, 1); R('#f0cc78', x + 1, y - 3, w - 2, 1); } x += w; } }
      R('#8a5230', 0, y, 90, 3); R('#c08048', 0, y, 90, 1); R('#3a201a', 0, y + 2, 90, 1);
    }
    for (const x of [0, 43, 87]) { R('#7a4629', x, 9, 4, 75); R('#b87a44', x, 9, 1, 75); }
    for (const x of [66, 80]) { R(LINE, x - 1, 10, 4, 73); R('#d8a860', x, 10, 2, 72); } for (let y = 15; y < 80; y += 8) { R(LINE, 67, y - 1, 14, 4); R('#e8bc74', 67, y, 14, 2); } E(LINE, 67, 82, 3, 3); E(LINE, 81, 82, 3, 3); E('#c8923e', 67, 82, 1.6, 1.6); E('#c8923e', 81, 82, 1.6, 1.6);
    // ---- the long clock beside the stairs, and a lamp
    R(LINE, 158, 44, 24, 62); R('#6a3a22', 159, 44, 22, 61); R('#96582f', 160, 44, 2, 61); P('#8a5230', [[158, 49], [170, 41], [182, 49]]); E('#c8923e', 170, 57, 8, 8); E('#fff2d0', 170, 57, 6.4, 6.4); R(LINE, 170, 52, 1, 6); R(LINE, 170, 57, 4, 1); R('#2a1418', 164, 69, 12, 28); R('#d8a044', 169.5, 70, 1, 17); E('#ffd75e', 170, 88, 3.4, 3.4); R('#54301f', 158, 100, 24, 6);
    // ---- the coffee shelves: copper pots, jars and cups
    R('#3a1c1c', 196, 40, 108, 66); R('#5a3022', 198, 40, 104, 64);
    const pot = (x, y, s) => { E(LINE, x, y - s * 0.55, s * 0.62 + 1, s * 0.58 + 1); R(LINE, x - s * 0.36 - 1, y - s * 1.24, s * 0.72 + 2, s * 0.5); E('#b85c2c', x, y - s * 0.55, s * 0.62, s * 0.58); R('#d87c3c', x - s * 0.34, y - s * 1.18, s * 0.68, s * 0.42); E('#e8954c', x - s * 0.16, y - s * 0.62, s * 0.34, s * 0.4); E('#ffd49a', x - s * 0.24, y - s * 0.74, s * 0.12, s * 0.2); R(LINE, x + s * 0.55, y - s * 0.95, s * 0.5, 2); R('#4a2a20', x + s * 0.6, y - s * 0.92, s * 0.5, 1); R('#ffcf8a', x - s * 0.14, y - s * 1.36, 2, 2); };
    for (const y of [58, 76, 93]) { R('#2a1418', 199, y - 14, 102, 14); R('#a8683e', 198, y, 104, 3); R('#e0a460', 198, y, 104, 1); R('#3a1c1a', 198, y + 3, 104, 2); }
    [207, 222, 238, 256, 273, 290].forEach((x, i) => pot(x, 58, 9 + (i % 3)));
    [205, 215, 284, 295].forEach((x, i) => { R(LINE, x - 4, 64, 9, 12); R(['#e8dcc4', '#5a86a8', '#e8dcc4', '#6a9a72'][i], x - 3, 65, 7, 11); R('#fff8e8', x - 3, 65, 2, 10); R('#8a5230', x - 3, 64, 7, 2); R('#c8543e', x - 1, 69, 3, 3); });
    for (let x = 226; x < 276; x += 8) { R('#fff4e0', x, 71, 6, 4); R('#c8b8a8', x + 4, 71, 2, 4); R('#5a86c8', x, 72, 6, 1); R('#c8b8a8', x - 0.5, 75, 7, 1); }
    // ---- the fireplace, and the portrait over it
    R(LINE, 362, 0, 80, 113); R('#8a7a82', 366, 0, 72, 60); for (let y = 0; y < 60; y += 7) for (let x = 366 - (y / 7 % 2) * 7; x < 438; x += 14) { const a = Math.max(366, x), w = Math.min(438, x + 13) - a; R(mixc('#a08c8c', '#7c6a78', hash(x, y)), a, y, w, 6); R('#bca8a0', a, y, w, 1); }
    frame(382, 4, 40, 42); R('#3a4a44', 385, 7, 34, 36); E('#5a6a54', 402, 27, 14, 15); E('#7a2a3a', 402, 44, 13, 11); R('#3a4a44', 385, 43, 34, 1); E('#f0c8a0', 402, 26, 5.4, 7); E('#e8e4dc', 402, 20, 7.6, 5); R('#e8e4dc', 394.5, 20, 4, 14); R('#e8e4dc', 406, 20, 4, 14); R('#c8c0c4', 397.5, 22, 1, 12); R('#5a2a2a', 400, 26, 1, 1); R('#5a2a2a', 404, 26, 1, 1); R('#fff', 400, 34, 5, 6); R('#c8923e', 385, 43, 34, 3);
    R(LINE, 360, 57, 84, 9); R('#d8c4b0', 361, 58, 82, 6); R('#fff0d8', 361, 58, 82, 2); R('#a08878', 361, 63, 82, 1);
    R('#b8a498', 366, 66, 72, 46); R('#dccab8', 366, 66, 72, 2); for (const x of [367, 425]) { R('#ccb8a8', x, 68, 12, 44); R('#efe0cc', x, 68, 2, 44); R('#8a7470', x + 11, 68, 1, 44); R('#a08c84', x + 4, 74, 5, 32); R('#8a7470', x + 4, 74, 1, 32); }
    E(LINE, 402, 88, 21, 17); R(LINE, 381, 88, 42, 24); E('#2a1016', 402, 89, 19, 16); R('#2a1016', 383, 89, 38, 23); for (let y = 78; y < 110; y += 6) for (let x = 385 + (y % 4) * 2; x < 420; x += 9) R('#4a1e1e', x, y, 7, 4); E('#ff8a3a', 402, 112, 17, 14, 0.35); R('#1a0a10', 381, 111, 42, 2);
    R('#8a7470', 358, 112, 88, 5); R('#c4b0a0', 358, 112, 88, 2);
    for (const x of [368, 435]) { R('#c8923e', x - 2, 55, 5, 3); R('#e8bc5a', x, 46, 1, 9); R('#fff4d8', x - 1, 44, 3, 6); }
    // ---- small pictures and lamps between things
    for (const x of [150, 308, 359]) { R('#8a5a28', x - 1, 60, 3, 9); R('#e8b84a', x - 3, 59, 7, 2); R('#fff4d8', x - 1, 53, 3, 6); }
    // ---- the plank floor, all of it, then what lies higher and lower
    const WOOD = ['#8a5232', '#96603a', '#a26a40', '#ad7446', '#925a36'];
    const TONES = new Map(), tones = tone => { let t = TONES.get(tone); if (!t) TONES.set(tone, t = WOOD.map(col => [0.55, -0.75, 0, -0.28, 0.35].map(k => { const v = k ? sh(col, k) : col; return whole(tone ? sh(v, tone) : v); }))); return t; };
    const plank = (y0, y1, x0, x1, tone, up) => {
      const im = c.createImageData(x1 - x0, y1 - y0), out = new Uint32Array(im.data.buffer), T = tones(tone); let o = 0;
      for (let y = y0; y < y1; y++) { const row = Math.floor((y + up) / 9), f = (y + up) % 9; for (let x = x0; x < x1; x++) { const end = (x + row * 37) % 62; if (!end || x === x0) board = T[Math.floor(hash(Math.floor((x + row * 37) / 62), row) * 5)]; out[o++] = board[end === 0 || f === 8 ? 1 : f === 0 ? 0 : f > 1 && f < 8 && hash(x >> 3, y) > 0.86 ? 3 : f > 1 && f < 6 && hash((x + 9) >> 4, y + 50) > 0.92 ? 4 : 2]; } }
      c.putImageData(im, x0, y0);
    };
    let board = null;
    plank(WALL, H, 0, W, 0, 0);
    // the marble floor: far edge steps down, near edge hides it
    const M = [['#f4e6cc', '#e6d2b4'], ['#5a4258', '#4a3450']];
    const px = PIT.x - PIT.w, py = PIT.d - PIT.h, floor = c.getImageData(px, py, PIT.w * 2, PIT.h * 2 + 1), tile = new Uint32Array(floor.data.buffer), NUM = new Map(), no = h => { let v = NUM.get(h); if (!v) NUM.set(h, v = whole(h)); return v; };
    for (let y = py; y < PIT.d + PIT.h + 1; y++) for (let x = px; x < PIT.x + PIT.w; x++) {
      if (!inPit(x, y)) continue;
      const d = y - LOW; let col;
      if (!inPit(x, d)) { const k = [1, 2, 3, 4, 5, 6, 7, 8].findIndex(q => !inPit(x, y - q)); col = ['#f0c078', '#c88a50', '#7a4432', '#6a3a2c', '#e0ac68', '#b87c48', '#6a3a2c', '#54281f'][Math.max(0, k)]; }
      else { const u = Math.floor((x - 240) / 13 + (d - 198) / 8 + 100), v = Math.floor((x - 240) / 13 - (d - 198) / 8 + 100), t = (u + v) & 1, q = ((x - 240) / 13 + (d - 198) / 8 + 100) % 1; col = M[t][hash(u, v) > 0.5 ? 1 : 0]; if (q < 0.1) col = t ? '#6e5468' : '#fffaf0'; else if (q > 0.92) col = t ? '#38243e' : '#c4ac94'; else if (hash(x >> 2, (y + x) >> 1) > 0.95) col = sh(col, t ? 0.3 : -0.2); }
      tile[(y - py) * PIT.w * 2 + x - px] = no(col);
    }
    c.putImageData(floor, px, py);
    // long soft shine on the polish, under lamps and windows
    for (const [x, w, a] of [[170, 10, 0.13], [188, 4, 0.1], [236, 16, 0.16], [262, 5, 0.12], [300, 12, 0.15], [318, 4, 0.1]]) for (let y = 178; y < 238; y++) if (inPit(x, y) && inPit(x, y - 10)) A(x > 290 ? '#ffd8a0' : '#fff2d8', a * (1 - (y - 170) / 90), x - w / 2 + ((y >> 2) & 1), y, w, 1);
    for (let x = PIT.x - PIT.w; x < PIT.x + PIT.w; x++) for (let y = PIT.d - PIT.h - 1; y < PIT.d + PIT.h; y++) if (!inPit(x, y) && (inPit(x, y + 1) || inPit(x, y - 1) || inPit(x + 1, y) || inPit(x - 1, y))) { R(inPit(x, y - 1) ? '#ffd890' : '#e8b05c', x, y); if (inPit(x, y - 1)) { R('#c08040', x, y + 1); R('#6a3a2a', x, y + 2); } }
    // carpets
    for (const [x, y, w, h, a, b] of RUGS) {
      for (let j = y; j < y + h; j += 2) { R('#e8d8b0', x - 2, j, 2, 1); R('#e8d8b0', x + w, j, 2, 1); }
      A('#1c0c1c', 0.4, x - 1, y + h, w + 3, 2); R(sh(a, -0.5), x, y, w, h); R(b, x + 2, y + 2, w - 4, h - 4); R(a, x + 3, y + 3, w - 6, h - 6); R(sh(a, -0.35), x + 6, y + 6, w - 12, h - 12);
      for (let i = x + 5; i < x + w - 5; i += 5) { R(b, i, y + 4, 2, 1); R(b, i, y + h - 5, 2, 1); } const cx = x + w / 2, cy = y + h / 2, q = Math.min(w, h * 1.8) * 0.3;
      P(b, [[cx - q, cy], [cx, cy - q * 0.5], [cx + q, cy], [cx, cy + q * 0.5]]); P(a, [[cx - q + 3, cy], [cx, cy - q * 0.5 + 2], [cx + q - 3, cy], [cx, cy + q * 0.5 - 2]]); E('#f4e0b0', cx, cy, 2.4, 1.6);
      for (const s of [-1, 1]) { E(b, cx + s * (w / 2 - 11), cy, 3, 2.6); E(sh(a, 0.5), cx + s * (w / 2 - 11), cy, 1.6, 1.4); }
    }
    // the gallery: its floor, a long runner carpet, and the carved front below the edge
    const top = WALL - HIGH, lip = FRONT - HIGH;
    plank(top, lip, 0, STAIR_A, 0.18, HIGH); R('#3f6a54', 6, 112, 138, 14); R('#e0b050', 6, 113, 138, 1); R('#e0b050', 6, 124, 138, 1); for (let x = 12; x < 142; x += 9) { P('#7ab088', [[x, 119], [x + 3, 116.5], [x + 6, 119], [x + 3, 121.5]]); }
    R('#ffd890', 0, lip - 2, STAIR_A, 1); R('#c88a4c', 0, lip - 1, STAIR_A, 2); R('#4a2420', 0, lip + 1, STAIR_A, 1);
    R('#5a2e22', 0, lip + 2, STAIR_A, HIGH - 2);
    for (let x = 3; x < STAIR_A - 8; x += 21) { R('#7e4630', x, lip + 3, 18, HIGH - 5); R('#a8683e', x, lip + 3, 18, 1); R('#a8683e', x, lip + 3, 1, HIGH - 5); E('#33161a', x + 9, lip + 11, 6.4, 6); R('#33161a', x + 2.6, lip + 11, 13, 7); E('#e8b04a', x + 9, lip + 14, 2.6, 2.6); E('#8a4a24', x + 9, lip + 14, 1.2, 1.2); R('#c8904a', x + 8, lip + 3, 3, 2); }
    R('#3a1a18', 0, FRONT - 2, STAIR_A, 2);
    // the stairs, one step at a time
    for (let k = 0; k < 6; k++) { const x = STAIR_A + k * 7, u = HIGH - k * 3.7, y0 = Math.round(WALL - u), y1 = Math.round(FRONT - u); for (let y = y0; y < y1; y++) { const f = (y - y0) % 10; R(f === 9 ? '#8a5636' : '#c08a54', x, y, 7, 1); } R('#f0c480', x, y0, 1, y1 - y0); R('#9a6238', x + 5, y0, 2, y1 - y0); R('#5a2e26', x + 7, y0 + 4, 1, y1 - y0); R('#3f6a54', x, y0 + 28, 7, 14); R('#6a9a78', x, y0 + 28, 1, 14); R('#28483c', x + 5, y0 + 28, 2, 14); R('#e0b050', x, y0 + 29, 7, 1); R('#e0b050', x, y0 + 40, 7, 1); R('#ffd890', x, y1 - 1, 7, 1); R('#6e3a28', x, y1, 7, FRONT - y1); R('#96583a', x, y1 + 1, 1, FRONT - y1 - 1); R('#4a2420', x, FRONT - 1, 7, 1); }
    // shade under the gallery, under the back wall, and along the bottom of the room
    for (let y = 0; y < 10; y++) { A('#1c0c24', 0.5 * (1 - y / 10), 0, FRONT + y, STAIR_B - 4, 1); A('#1c0c24', 0.42 * (1 - y / 10), STAIR_B, WALL + y, W - STAIR_B, 1); A('#1c0c24', 0.42 * (1 - y / 10), 0, top + y, STAIR_A, 1); }
    // spilled beans, papers and a dropped glove or two keep the floor alive
    for (let i = 0; i < 46; i++) { const x = r() * W, y = 160 + r() * 90; if (inPit(x, y) || inPit(x, y - 9) || inPit(x, y + 3)) continue; const q = r(); if (q < 0.7) { R('#4a2418', x, y, 2, 1); R('#7a4a30', x, y - 1, 1, 1); } else { P('#f0e2c0', [[x, y], [x + 7, y - 2], [x + 9, y + 2], [x + 2, y + 4]]); R('#9a8468', x + 2, y, 4, 1); R('#9a8468', x + 3, y + 2, 4, 1); } }
    light(c, W, H);
    // things that glow are painted after the light
    for (const [x, y] of [[150, 51], [308, 51], [359, 51], [368, 43], [435, 43]]) { E('#ffb84a', x + 0.5, y, 2, 3); R('#fff6c8', x, y - 1, 1, 3); }
    // the windows: frames in the room, glass cut out so the street shows through
    for (const [x, y, w, h] of PANES) {
      R(LINE, x - 6, y - 6, w + 12, h + 8); R('#7a4a34', x - 5, y - 5, w + 10, h + 6); R('#b87c50', x - 5, y - 5, w + 10, 1); R('#b87c50', x - 5, y - 5, 1, h + 6); R('#4a2a26', x - 1, y - 1, w + 2, h + 2);
      c.clearRect(x, y, w, h);
      for (let i = 1; i < 3; i++) R('#6a4236', x + Math.round(w * i / 3), y, 2, h); for (let j = 12; j < h; j += 13) R('#6a4236', x, y + j, w, 2);
      for (const s of [0, 1]) for (let i = 0; i < 6; i++) { const q = s ? x + w + 2 - i : x - 3 + i, l = h + 2 - i * 3; R(['#4a1828', '#7a2438', '#a83448', '#8a2a3e', '#5a1c2e', '#4a1828'][i], q, y - 4, 1, l); }
      R('#d8a44a', x - 7, y - 6, w + 14, 2); R('#e8c89a', x - 5, y + h, w + 10, 2); R('#8a5a40', x - 5, y + h + 2, w + 10, 2);
    }
  });
}

// ---------- outside ----------
function outside(S) {
  canvasTex(S, 'cof_street', 480, 96, p => {
    const { R, E, P } = p, r = rng(5);
    for (let y = 0; y < 96; y++) R(mixc('#1c2450', '#5a6ca0', Math.floor(y / 12) / 8), 0, y, 480, 1);
    for (let x = 0; x < 480; x += 34) { const h = 34 + r() * 30, y = 82 - h, col = mixc('#2c3560', '#3c4470', r()); R(col, x, y, 33, h); P(sh(col, -0.4), [[x - 2, y], [x + 16, y - 13], [x + 35, y]]); R(sh(col, -0.4), x + 24, y - 14, 5, 11); for (let j = y + 6; j < 74; j += 13) for (let i = x + 5; i < x + 28; i += 10) { const on = r() < 0.55; R('#141a38', i - 1, j - 1, 7, 9); R(on ? '#ffc860' : '#48588a', i, j, 5, 7); if (on) R('#fff0b0', i, j, 2, 3); R('#141a38', i + 2, j, 1, 7); } }
    R('#2a3258', 0, 82, 480, 14); for (let i = 0; i < 90; i++) R('#6a7ab0', r() * 480, 83 + r() * 12, 4 + r() * 8, 1);
    for (const x of [124, 330, 462]) { R('#10142a', x, 40, 2, 48); E('#ffc860', x + 1, 38, 9, 9, 0.25); R('#fff0b0', x - 1, 35, 4, 6); }
  });
  canvasTex(S, 'cof_rain', 64, 64, p => { const r = rng(9); for (let i = 0; i < 26; i++) { const x = r() * 64, y = r() * 58, l = 4 + r() * 5; for (let k = 0; k < l; k++) p.A('#c8dcff', 0.5, x - k * 0.3, y + k); } });
  canvasTex(S, 'cof_carriage', 78, 40, p => {
    const { R, E, P } = p;
    P('#0e1024', [[2, 18], [8, 11], [18, 10], [28, 13], [31, 20], [30, 27], [9, 27]]); P('#0e1024', [[6, 16], [1, 6], [6, 2], [11, 7], [13, 14]]); P('#3a3244', [[4, 14], [2, 7], [6, 4], [9, 8], [11, 14]]); E('#3a3244', 18, 18, 10, 5.5); E('#5a4c5c', 17, 16, 8, 2.6); for (const x of [9, 14, 24, 28]) R('#241f34', x, 23, 2, 13);
    R('#0e1024', 30, 20, 12, 2); P('#0e1024', [[38, 4], [70, 4], [74, 14], [70, 28], [42, 28], [36, 14]]); P('#7a2438', [[39, 6], [69, 6], [72, 14], [69, 26], [43, 26], [38, 14]]); R('#c8923e', 40, 16, 31, 1); R('#ffd070', 46, 8, 9, 7); R('#ffd070', 59, 8, 9, 7); R('#4a1828', 50, 9, 3, 6);
    for (const x of [44, 67]) { E('#0e1024', x, 31, 8, 8); E('#c8923e', x, 31, 6, 6); E('#241f34', x, 31, 4.6, 4.6); R('#c8923e', x - 5, 30.5, 10, 1); R('#c8923e', x - 0.5, 26, 1, 10); }
    R('#ffe48a', 36, 7, 3, 4); R('#0e1024', 38, -2, 6, 8);
  });
}

// ---------- furniture and props ----------
export function propTex(S) {
  outside(S);
  canvasTex(S, 'cof_table', 58, 26, ({ R, A, E }) => {
    A('#120a18', 0.35, 3, 21, 54, 4); R(LINE, 6, 12, 46, 12); R(LINE, 1, 5, 56, 9); R(LINE, 3, 4, 52, 11);
    R('#6e3a28', 7, 13, 44, 10); R('#8a4e34', 7, 13, 2, 10); R('#4a2420', 49, 13, 2, 10); R('#9a5c38', 2, 6, 54, 7); R('#c4814a', 3, 5, 52, 6); R('#e2a462', 3, 5, 52, 1); R('#d89454', 6, 7, 20, 1); R('#a8683e', 30, 9, 18, 1); R('#5a2e24', 2, 12, 54, 1);
  });
  canvasTex(S, 'cof_round', 62, 28, ({ R, A, E }) => { E('#120a18', 31, 21, 30, 6, 0.35); E(LINE, 31, 13, 31, 11); R(LINE, 5, 13, 52, 11); E(LINE, 31, 21, 26, 6); E('#7e2436', 31, 14, 29, 9.6); R('#7e2436', 6, 14, 50, 8); E('#7e2436', 31, 21, 25, 5); for (let x = 7; x < 56; x += 6) R('#5e1a2c', x, 17, 2, 7); E('#b03a4a', 31, 11.5, 29, 8.4); E('#c85058', 27, 10, 22, 5.4); });
  // a table where nobody famous sits
  canvasTex(S, 'cof_chess', 66, 42, ({ R, E, A }) => { E('#120a18', 33, 37, 32, 5, 0.35); E(LINE, 33, 24, 30, 11); E('#8a5232', 33, 23, 28, 9.4); E('#b4744a', 31, 21.6, 25, 7.4); R(LINE, 28, 31, 10, 9); R('#6e3a28', 29, 31, 8, 8); for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) R((i + j) % 2 ? '#f0dcb0' : '#4a2a2a', 20 + i * 4, 16 + j * 3, 4, 3); for (const [x, c] of [[22, '#fff4d8'], [30, '#2a1820'], [38, '#fff4d8'], [41, '#2a1820']]) { R(LINE, x - 1, 11, 4, 8); R(c, x, 12, 2, 6); } R('#fff4e0', 48, 17, 6, 4); R('#5a2a18', 49, 17, 4, 1); });
  // the counter with its copper boiler
  canvasTex(S, 'cof_counter', 116, 56, ({ R, A, E }) => {
    A('#120a18', 0.4, 2, 52, 113, 4); R(LINE, 2, 28, 112, 26); R(LINE, 0, 23, 116, 9);
    R('#6e3426', 3, 31, 110, 22); for (let x = 5; x < 108; x += 18) { R('#8e4a30', x, 34, 15, 17); R('#b06a40', x, 34, 15, 1); R('#b06a40', x, 34, 1, 17); R('#54281f', x + 3, 37, 9, 11); }
    R('#a8683e', 1, 24, 114, 7); R('#e8b070', 1, 24, 114, 2); R('#ffd8a0', 1, 24, 114, 1); R('#54281f', 1, 30, 114, 1); R('#e8b84a', 1, 32, 114, 1);
    const pot = (x, y, s) => { E(LINE, x, y - s * 0.5, s * 0.6 + 1.2, s * 0.52 + 1); R(LINE, x - s * 0.3 - 1, y - s * 1.3, s * 0.6 + 2, s); E('#b85c2c', x, y - s * 0.5, s * 0.6, s * 0.52); R('#d87c3c', x - s * 0.3, y - s * 1.24, s * 0.6, s * 0.8); E('#f0a058', x - s * 0.2, y - s * 0.56, s * 0.26, s * 0.36); R('#ffe0b0', x - s * 0.22, y - s * 1.1, 2, s * 0.8); R(LINE, x - s * 0.95, y - s * 0.9, s * 0.4, 2); R(LINE, x + s * 0.45, y - s * 1, s * 0.5, 2); R('#ffcf8a', x - 1, y - s * 1.45, 2, 2); };
    pot(15, 26, 17);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4 - i; j++) { const x = 55 + j * 7 + i * 3.5, y = 21 - i * 4; R(LINE, x - 1, y - 1, 8, 5); R('#fff4e0', x, y, 6, 3); R('#c8b8b0', x + 4, y, 2, 3); R('#5a86c8', x, y + 1, 6, 1); }
    R(LINE, 86, 9, 22, 17); R('#c8923e', 87, 10, 20, 15); R('#ffe08a', 87, 10, 20, 2); R('#8a5a24', 87, 23, 20, 2); R('#6a3f1c', 90, 14, 14, 6); R('#ffd75e', 92, 15, 3, 3); R('#ffd75e', 97, 15, 3, 3); R('#fff2b0', 92, 15, 1, 1); R('#fff2b0', 97, 15, 1, 1);
  });
  canvasTex(S, 'cof_rail', 68, 22, ({ R, E }) => { R(LINE, 0, 2, 68, 5); R('#c88a4c', 0, 3, 67, 3); R('#ffd890', 0, 3, 67, 1); for (let x = 2; x < 60; x += 7) { R(LINE, x - 1, 6, 5, 15); R('#a8683e', x, 7, 3, 13); E('#c88a4c', x + 1.5, 13, 2.4, 3.4); R('#ffd890', x, 11, 1, 3); } R(LINE, 60, 0, 8, 22); R('#a8683e', 61, 1, 6, 20); R('#ffd890', 61, 1, 1, 20); E('#e8b84a', 64, 2, 3, 3); });
  // the handrail that goes down with the stairs
  canvasTex(S, 'cof_banister', 50, 48, ({ R, E }) => { const y = x => 6 + x * HIGH / 42; for (let x = 4; x < 42; x += 6) { R(LINE, x - 1, y(x), 5, 19); R('#a8683e', x, y(x) + 1, 3, 17); R('#e8a860', x, y(x) + 3, 1, 12); } for (let x = 0; x < 46; x++) { R(LINE, x, y(x) - 2, 1, 6); R('#c88a4c', x, y(x) - 1, 1, 3); R('#ffd890', x, y(x) - 1, 1, 1); } for (const x of [0, 43]) { R(LINE, x, y(x) - 5, 7, 24 - (x ? 3 : 0)); R('#a8683e', x + 1, y(x) - 4, 5, 22 - (x ? 3 : 0)); R('#ffd890', x + 1, y(x) - 4, 1, 20); E(LINE, x + 3.5, y(x) - 5, 4, 4); E('#e8b84a', x + 3.5, y(x) - 5, 3, 3); R('#fff2b0', x + 2, y(x) - 7, 1, 1); } });
  // what stays on the tray
  ['#5a86c8', '#c8545a', '#4a9a72', '#c8923e'].forEach((col, i) => canvasTex(S, 'cof_cup_' + i, 13, 8, ({ R }) => { R(LINE, 1, 0, 10, 7); R(LINE, 0, 5, 13, 3); R(LINE, 10, 1, 3, 4); R('#fff8ec', 2, 1, 8, 4); R('#cfc0c4', 8, 1, 2, 4); R(col, 2, 2, 8, 1); R('#fff8ec', 11, 2, 1, 2); R('#efe4dc', 1, 6, 11, 1); R('#ffffff', 2, 1, 2, 1); }));
  canvasTex(S, 'cof_tip', 11, 5, ({ R }) => { R(LINE, 1, 0, 9, 5); R(LINE, 0, 1, 11, 3); R('#ffcf4a', 1, 1, 9, 2); R('#fff2a8', 2, 1, 4, 1); R('#c8862a', 1, 3, 9, 1); });
  canvasTex(S, 'cof_full', 15, 10, ({ R }) => { R(LINE, 1, 1, 12, 8); R(LINE, 0, 7, 15, 3); R(LINE, 12, 2, 3, 5); R('#ffffff', 2, 2, 10, 5); R('#c4b4cc', 10, 2, 2, 5); R('#ffffff', 2, 2, 2, 5); R('#5a2a18', 3, 2, 8, 1); R('#ffffff', 13, 3, 1, 3); R('#dfe8f4', 1, 8, 13, 1); });
  canvasTex(S, 'cof_tray', 24, 6, ({ R }) => { R(LINE, 1, 0, 22, 6); R(LINE, 0, 1, 24, 3); R('#c8d4e4', 1, 1, 22, 2); R('#ffffff', 3, 1, 9, 1); R('#8494b0', 2, 3, 20, 2); });
  canvasTex(S, 'cof_coin', 9, 9, ({ E, R }) => { E(LINE, 4.5, 4.5, 4.5, 4.5); E('#ffcf4a', 4.5, 4.5, 3.5, 3.5); E('#fff2a8', 3.6, 3.6, 1.8, 1.8); R('#c8862a', 5, 3, 1, 4); });
  canvasTex(S, 'cof_puddle', 34, 13, ({ E }) => { E('#3a1810', 15, 7, 13, 5, 0.85); E('#3a1810', 26, 5, 6, 3, 0.85); E('#3a1810', 6, 9, 5, 2.6, 0.85); E('#6a3420', 14, 6, 9, 3, 0.9); E('#c88a5a', 11, 5, 3, 1, 0.8); });
  // the cup on the head, and what runs down
  canvasTex(S, 'cof_drip', 26, 26, ({ R, E }) => { R(LINE, 6, 0, 13, 9); R('#fff8ec', 7, 1, 11, 7); R('#cfc0c4', 15, 1, 3, 7); R('#5a86c8', 7, 5, 11, 1); R('#4a2014', 4, 8, 18, 3); R('#7a3e22', 6, 8, 12, 1); for (const [x, h] of [[4, 11], [7, 5], [10, 3], [15, 4], [19, 7], [21, 13]]) { R('#4a2014', x, 10, 2, h); E('#4a2014', x + 1, 10 + h, 1.6, 2); R('#a86a40', x, 11, 1, 2); } });
  canvasTex(S, 'cof_fume', 21, 13, ({ R }) => { R(LINE, 0, 0, 21, 11); R('#fff8e2', 1, 1, 19, 9); R(LINE, 9, 10, 3, 3); R('#fff8e2', 10, 9, 1, 3); R('#c83a3a', 4, 3, 2, 3); R('#c83a3a', 4, 7, 2, 1); R('#7a3fc0', 8, 3, 1, 5); R('#7a3fc0', 11, 3, 1, 5); R('#7a3fc0', 7, 4, 6, 1); R('#7a3fc0', 7, 6, 6, 1); R('#c83a3a', 15, 3, 2, 3); R('#c83a3a', 15, 7, 2, 1); });
  canvasTex(S, 'cof_steam', 5, 5, ({ E }) => E('#ffffff', 2.5, 2.5, 2.5, 2.5, 0.6));
  canvasTex(S, 'cof_paw', 11, 9, ({ E }) => { for (const [x, y, a, b] of [[5.5, 6, 3.4, 2.6], [1.8, 3.6, 1.6, 1.8], [4.2, 1.8, 1.5, 1.8], [7.2, 1.8, 1.5, 1.8], [9.4, 3.8, 1.5, 1.8]]) E('#ffffff', x, y, a, b); });
  canvasTex(S, 'cof_glow', 128, 88, p => { for (let i = 11; i > 0; i--) p.E('#ffa84a', 64, 44, i * 5.8, i * 4, 0.045); });
  for (let f = 0; f < 4; f++) canvasTex(S, 'cof_flame_' + f, 36, 30, ({ R, E, P }) => {
    const w = [[-2, 1, 2], [1, -2, 0], [2, 2, -2], [-1, 0, 1]][f]; const tongue = (x, h, b, col) => P(col, [[x - b, 26], [x - b * 0.8, 26 - h * 0.45], [x + w[Math.abs(Math.round(x)) % 3], 26 - h], [x + b * 0.7, 26 - h * 0.5], [x + b, 26]]);
    tongue(9, 15 + w[0], 6, '#e8482a'); tongue(18, 24 + w[1], 8, '#e8482a'); tongue(27, 16 + w[2], 6, '#e8482a'); tongue(10, 10 + w[1], 4, '#ff9a3a'); tongue(18, 18 + w[2], 6, '#ff9a3a'); tongue(26, 11 + w[0], 4, '#ff9a3a'); tongue(18, 11 + w[0], 3.6, '#ffe48a'); tongue(12, 6, 2, '#ffe48a'); tongue(24, 6, 2, '#ffe48a');
    R('#3a1a18', 3, 25, 30, 4); R('#8a4a2a', 4, 25, 28, 1); E('#ffb05a', 5, 27, 2, 2); E('#ffb05a', 31, 27, 2, 2);
  });
  // the dog who has stolen a wig
  for (let f = 0; f < 4; f++) canvasTex(S, 'cof_dog_' + f, 46, 30, ({ R, E, P }) => {
    const b = [0, -2, -1, 1][f], legs = [[[11, 4], [15, -3], [27, 5], [31, -3]], [[12, -5], [15, -2], [26, -4], [29, 0]], [[12, 0], [16, 5], [26, -5], [30, 3]], [[10, 5], [13, 0], [28, 0], [33, 6]]][f], fur = '#d8904a', dark = '#8a4a2a', pale = '#fff0d8';
    const ink = (x, y, w, h) => R(LINE, x - 1, y - 1, w + 2, h + 2), body = o => { E(o ? LINE : fur, 20, 15 + b, o ? 12.4 : 11.2, o ? 7 : 5.8); E(o ? LINE : fur, 32, 10 + b, o ? 8 : 6.8, o ? 7.2 : 6); };
    P(LINE, [[10, 14 + b], [2, 4 + b], [5, 2 + b], [13, 10 + b]]); P(pale, [[10, 12 + b], [4, 5 + b], [5, 4 + b], [12, 10 + b]]);
    for (const [x, k] of legs) { ink(x + k * 0.4, 19 + b, 3, 8 - b); } for (const [i, [x, k]] of legs.entries()) { R(i % 2 ? dark : fur, x + k * 0.4, 18 + b, 3, 7 - b); R(pale, x + k * 0.4, 25, 4, 2); }
    body(1); body(0); E('#f0b06a', 18, 12 + b, 8, 2.6); E(pale, 25, 18 + b, 5, 3); E(dark, 16, 15 + b, 4, 3); E(LINE, 28, 11 + b, 4, 6.4); E(dark, 28, 11 + b, 2.8, 5.2); R(LINE, 33, 8 + b, 2, 3); R('#fff', 33, 8 + b, 1, 1);
    E(LINE, 39, 13 + b, 4.6, 3.8); E(pale, 38, 12.6 + b, 3.6, 2.8); R(LINE, 41, 10 + b, 3, 2); E(LINE, 40, 20 + b, 5.6, 6.4); E('#f4f0f8', 40, 20 + b, 4.4, 5.2); for (const [x, y] of [[37, 17], [41, 18], [38, 21], [42, 22], [39, 24]]) { E('#c4bcd4', x + 0.6, y + b + 0.6, 1.7, 1.5); E('#ffffff', x, y + b, 1.2, 1); } R('#4a5ac8', 38, 25 + b, 5, 1);
  });
}

// ---------- who sits here ----------
const wig = (col, long) => (P, E, o, back) => { E(col, 11.5, 6, 7, 5.6, false, 10); P(col, 4, 8, 3, long ? 11 : 6); P(col, 17, 8, 3, long ? 11 : 6); if (long) { P(col, 3, 12, 3, 6); P(col, 18, 12, 3, 6); } const d = '#8a86a4'; for (const y of long ? [9, 12, 15] : [9, 12]) { P(d, 4, y, 2, 1, true); P(d, 18, y, 2, 1, true); } P(d, 11, 2, 1, 5, true); P('#ffffff', 8, 3, 2, 1, true); if (back) P(col, 6, 9, 12, long ? 9 : 6); };
const loose = (col, y1, bald) => (P, E, o, back) => { E(col, 11.5, 6.6, 6.6, 5.2, false, 9); P(col, 5, 8, 2, y1); P(col, 17, 8, 2, y1); if (bald && !back) { E('#faba95', 11.5, 6.2, 4, 4.2, true, 9); P('#e89a78', 13, 4, 2, 5, true); P('#ffe4cc', 9, 4, 2, 2, true); } if (back) P(col, 6, 9, 12, y1); };
const ruff = (P, E) => { P('#ffffff', 5, 16, 14, 2, true); for (let x = 5; x < 19; x += 2) P('#b8b8d0', x, 17, 1, 1, true); };
const WHO = {
  Locke: { skin: 'pale', robe: '#7a4a34', collar: '#ffffff', hair: '#b8aca8', hat: loose('#b8aca8', 9, true), item: 'scroll' },
  Smith: { skin: 'fair', tunic: '#3f6ea8', vest: '#e8c060', legs: '#e8dcc4', collar: '#ffffff', hair: '#e8e4ee', hat: wig('#e8e4ee', false) },
  Diderot: { skin: 'fair', robe: '#b8343c', trim: '#e8b84a', collar: '#fff4e0', hair: '#6a3a22', hat: loose('#7a4426', 3) },
  Wollstonecraft: { skin: 'pale', robe: '#4a9a86', sash: '#ffffff', collar: '#ffffff', hair: '#7a3a20', tresses: '#7a3a20', hat: (P, E) => { E('#fff8f0', 11.5, 4.6, 6.4, 4.8, false, 8); P('#e8788a', 6, 7, 12, 2, true); P('#ffb0b8', 7, 7, 3, 1, true); P('#7a3a20', 6, 9, 2, 3); P('#7a3a20', 16, 9, 2, 3); } },
  Newton: { skin: 'pale', robe: '#6a4a9a', collar: '#ffffff', trim: '#c8a8f0', hair: '#f4f0f8', hat: wig('#f4f0f8', true) },
  Descartes: { skin: 'tan', robe: '#343048', collar: '#ffffff', hair: '#241a22', moustache: '#241a22', beard: '#241a22', hat: loose('#2c2028', 9) },
  Bacon: { skin: 'fair', robe: '#3a5a44', trim: '#e8b84a', beard: '#8a5230', beard2: 1, hair: '#8a5230', hat: (P) => { P('#241e30', 8, -1, 8, 9); P('#4a4464', 9, 0, 1, 7, true); P('#e8b84a', 8, 6, 8, 1, true); P('#241e30', 4, 8, 16, 2); }, item: ruff },
  Copernicus: { skin: 'tan', robe: '#c8482e', collar: '#2a1c28', hair: '#2a1c20', hat: (P, E, o, back) => { E('#2e2026', 11.5, 7, 7, 5.6, false, 10); P('#2e2026', 4, 8, 3, 7); P('#2e2026', 17, 8, 3, 7); P('#5a4450', 8, 4, 3, 1, true); if (back) P('#2e2026', 6, 9, 12, 6); } },
  Harvey: { skin: 'fair', robe: '#2a3a5a', collar: '#ffffff', beard: '#c8c4cc', moustache: '#c8c4cc', beard2: 1, hair: '#c8c4cc', hat: (P, E, o, back, h) => { E('#1e1a28', 11.5, 6.4, 6, 4.4, false, 8); P('#4a4660', 8, 4, 3, 1, true); h.locks(); } },
  Galileo: { skin: 'tan', robe: '#8a6a2e', collar: '#fff4e0', beard: '#a8a0a0', beard2: 1, moustache: '#a8a0a0', hair: '#a8a0a0', hat: loose('#a8a0a0', 4, true) },
};
export const nameOf = full => full.split(' ')[/^Galileo/.test(full) ? 0 : full.split(' ').length - 1];
// What each keeps on the table, painted on a strip 56 wide that lies over the table top.
const PROPS = {
  Locke: ({ R, P }) => { P(LINE, [[4, 19], [16, 15], [20, 20], [8, 24]]); P('#fff4d8', [[6, 19], [15, 16], [18, 20], [9, 23]]); R('#a88a6a', 9, 19, 6, 1); R(LINE, 40, 15, 8, 8); R('#3a4a7a', 41, 16, 6, 6); P('#ffffff', [[44, 16], [50, 4], [53, 5], [46, 16]]); },
  Smith: ({ R, E }) => { for (const [x, n] of [[3, 3], [10, 5], [42, 4], [49, 2]]) for (let i = 0; i < n; i++) { R(LINE, x - 1, 20 - i * 2, 8, 4); R('#ffcf4a', x, 21 - i * 2, 6, 2); R('#fff2a8', x, 21 - i * 2, 2, 1); }},
  Diderot: ({ R }) => { [['#8e2f34', 0], ['#38557e', 2], ['#c08a3e', -1], ['#3f6a5a', 1], ['#6a3a62', 0]].forEach(([c, o], i) => { R(LINE, 1 + o, 19 - i * 4, 15, 5); R(c, 2 + o, 20 - i * 4, 13, 3); R('#fff0d0', 12 + o, 20 - i * 4, 3, 3); }); [['#3f6a5a', 1], ['#a8543a', -1], ['#38557e', 0]].forEach(([c, o], i) => { R(LINE, 41 + o, 19 - i * 4, 14, 5); R(c, 42 + o, 20 - i * 4, 12, 3); R('#fff0d0', 42 + o, 20 - i * 4, 3, 3); }); },
  Wollstonecraft: ({ R, E, P }) => { R(LINE, 2, 17, 17, 6); R('#fff8e8', 3, 17, 7, 5); R('#fff8e8', 11, 17, 7, 5); R('#b8a898', 4, 19, 5, 1); R('#b8a898', 12, 19, 5, 1); R(LINE, 43, 14, 8, 9); R('#5a86c8', 44, 15, 6, 7); for (const [x, y, c] of [[43, 9, '#ff8aa0'], [48, 6, '#ffd75e'], [52, 10, '#ff8aa0']]) { R('#3f7a4a', x, y, 1, 6); E(LINE, x, y, 3.4, 3.4); E(c, x, y, 2.4, 2.4); } },
  Newton: ({ R, E, P }) => { E(LINE, 10, 17, 6, 6); E('#d8343c', 10, 17, 5, 5); E('#ff8a7a', 8.4, 15, 1.8, 1.6); R('#5a3420', 10, 10, 1, 3); E('#5ab04a', 13, 11, 2.6, 1.4); P(LINE, [[46, 9], [55, 23], [37, 23]]); P('#c8ecff', [[46, 11], [53, 22], [39, 22]]); P('#8ac0f0', [[46, 11], [53, 22], [46, 22]]); ['#ff6a5a', '#ffd75e', '#6ad07a', '#6a8aff'].forEach((c, i) => R(c, 30 + i, 21 - i, 8 - i, 1)); },
  Descartes: ({ R, P }) => { P(LINE, [[2, 18], [17, 15], [21, 22], [6, 25]]); P('#fff4d8', [[4, 18], [16, 16], [19, 21], [7, 24]]); R('#c83a3a', 8, 20, 9, 1); R('#38557e', 11, 17, 1, 6); P(LINE, [[46, 5], [49, 5], [54, 23], [51, 23], [47, 11], [43, 23], [40, 23]]); P('#ffd75e', [[47, 7], [48, 7], [53, 22], [52, 22], [47.5, 9], [42, 22], [41, 22]]); },
  Bacon: ({ R, E, P }) => { E(LINE, 9, 13, 7, 7); E('#ffd75e', 9, 13, 6, 6); E('#c8ecff', 9, 13, 4.4, 4.4); E('#ffffff', 7.6, 11.6, 1.6, 1.6); P(LINE, [[12, 18], [15, 16], [21, 23], [17, 24]]); R(LINE, 39, 14, 15, 9); R('#7a5230', 40, 15, 13, 7); R('#fff4d8', 41, 16, 5, 5); R('#fff4d8', 47, 16, 5, 5); R('#a88a6a', 42, 18, 3, 1); R('#a88a6a', 48, 18, 3, 1); },
  Copernicus: ({ R, E }) => { R(LINE, 44, 14, 3, 9); R('#c8923e', 45, 14, 1, 8); R(LINE, 40, 21, 11, 3); R('#c8923e', 41, 21, 9, 1); E('#ffd75e', 45.5, 10, 10, 4); E('#5a2e30', 45.5, 10, 9, 3); E(LINE, 45.5, 9, 4.6, 4.6); E('#ffb83a', 45.5, 9, 3.6, 3.6); E('#fff2a8', 44.4, 8, 1.4, 1.4); E(LINE, 36.5, 11, 2.8, 2.8); E('#6aa8f0', 36.5, 11, 1.8, 1.8); E(LINE, 54, 8, 2.4, 2.4); E('#e8785a', 54, 8, 1.4, 1.4); E(LINE, 9, 16, 7, 7); E('#4a86b8', 9, 16, 6, 6); E('#6ab06a', 7, 14, 3, 2.4); E('#6ab06a', 11, 18, 2.6, 2); R('#a0d4f0', 6, 12, 2, 1); },
  Harvey: ({ R, E, P }) => { R(LINE, 2, 13, 17, 10); R('#fff4d8', 3, 14, 15, 8); E('#d8343c', 8.6, 17, 2.4, 2.2); E('#d8343c', 12.4, 17, 2.4, 2.2); P('#d8343c', [[6.4, 18], [14.6, 18], [10.5, 22]]); R(LINE, 42, 9, 11, 14); R('#c8ecff', 43, 10, 9, 12); R('#c83a4a', 43, 15, 9, 7); R('#ffffff', 44, 11, 1, 9); R('#8a5230', 43, 8, 9, 3); },
  Galileo: ({ R, P }) => { P(LINE, [[34, 12], [51, 0], [56, 5], [38, 17]]); P('#c8923e', [[36, 13], [51, 2], [54, 5], [38, 15]]); P('#ffe08a', [[36, 12.5], [51, 2], [52, 3], [37, 14]]); P('#8a5a24', [[43, 7], [46, 5], [49, 9], [46, 11]]); R(LINE, 44, 12, 3, 11); R('#6e3a28', 45, 12, 1, 10); R(LINE, 40, 21, 11, 3); R(LINE, 4, 16, 13, 7); R('#38557e', 5, 17, 11, 5); R('#ffd75e', 7, 18, 1, 1); R('#ffd75e', 10, 20, 1, 1); R('#ffd75e', 13, 18, 1, 1); },
};
export function peopleTex(S, names) {
  names.forEach((full, i) => {
    const n = nameOf(full), all = Object.keys(WHO), who = WHO[n] ? n : all[i % all.length];
    makePerson(S, 'cof_p_' + n, WHO[who]);
    canvasTex(S, 'cof_t_' + n, 58, 26, PROPS[who]);
  });
  const g = { skin: 'fair', legs: '#e8dcc4' };
  makePerson(S, 'cof_barista', { skin: 'tan', tunic: '#f4ead8', vest: '#8a2a3a', hat: 'cap', hatCol: '#fff8ec', moustache: '#4a2418' });
  makePerson(S, 'cof_g0', { ...g, tunic: '#8a3f5a', collar: '#fff', hat: wig('#e0d8e0', false) }); makePerson(S, 'cof_g1', { ...g, tunic: '#4a6a4a', hat: 'brim', hatCol: '#3a2a3a', moustache: '#6a3a22' });
  makePerson(S, 'cof_g2', { ...g, robe: '#c07a3a', collar: '#fff', hair: '#5a2a1a', tresses: '#5a2a1a' }); makePerson(S, 'cof_g3', { ...g, tunic: '#38557e', collar: '#fff', hat: wig('#d0c8d4', true) });
  makePerson(S, 'cof_bald', { ...g, tunic: '#6a4a9a', collar: '#fff', hat: (P, E, o, back) => { E('#faba95', 11.5, 8, 5, 5, true, 9); P('#ffe4cc', 9, 5, 2, 2, true); P('#e89a78', 15, 6, 1, 4, true); P('#6a5a5a', 6, 9, 1, 4); P('#6a5a5a', 17, 9, 1, 4); if (back) P('#faba95', 7, 10, 10, 6, true); }, moustache: '#8a8088' });
}

// The picture behind the title card: the whole room with everybody in it.
export function titleTex(S) {
  const names = Object.keys(WHO);
  roomTex(S); propTex(S); peopleTex(S, names);
  return canvasTex(S, 'cof_title', 480, 270, p => {
    const im = (k, x, y) => { const s = S.textures.get(k).getSourceImage(); p.c.drawImage(s, Math.round(x - s.width / 2), Math.round(y - s.height)); };
    im('cof_street', 240, 96); im('cof_room', 240, 270); im('cof_barista', 232, 108); im('cof_counter', 250, 129); im('cof_flame_1', FIRE[0], FIRE[1] - 1);
    SEATS.forEach(([x, d], i) => { const y = d - UP(x, d), n = nameOf(names[i % names.length]); im('cof_p_' + n, x, y + 1); im(i === 4 ? 'cof_round' : 'cof_table', x, y + 15); im('cof_t_' + n, x, y + 2); });
  });
}

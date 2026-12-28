// The land of the canal race (chapter 1): fields that step down from the river to a
// Sumerian city. Every terrace is TH tall: a brick wall, a field, a canal, a dyke.
import { canvasTex, sh as shade, mixc as blend, rgb as parts, rng, LINE } from '../../fight/paint.js';
import { makePerson } from '../../core/people.js';
// The ground is painted pixel by pixel from a few colors, so each color is worked out once.
const RGB = new Map(), MIX = new Map(), SH = new Map();
const rgb = h => { let v = RGB.get(h); if (!v) RGB.set(h, v = parts(h)); return v; };
const mixc = (a, b, t) => { let m = MIX.get(a); if (!m) MIX.set(a, m = new Map()); let n = m.get(b); if (!n) m.set(b, n = new Map()); let v = n.get(t); if (!v) { v = blend(a, b, t); if (n.size < 64) n.set(t, v); } return v; };
const sh = (h, k) => { let m = SH.get(h); if (!m) SH.set(h, m = new Map()); let v = m.get(k); if (!v) { v = shade(h, k); if (m.size < 64) m.set(k, v); } return v; };

export const TOP = 84, TH = 150, WALL = 30, CANAL = 111, CANAL_H = 15;      // heights inside one terrace
export const GATES = [108, 243, 378], MOUNDS = [[175, 76], [311, 76]], GATE_Y = 141;
export const BANK = y => 42 + 3 * Math.sin(y / 19) + 2 * Math.sin(y / 7);   // the river runs down the left side

const hash = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const noise = (x, y, s) => { x /= s; y /= s; const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v; };
const DRY = ['#8a5640', '#a66c48', '#c28654', '#d6a066', '#e8bc80'], LUSH = ['#3a6640', '#4e8446', '#6aa04e', '#90be5e', '#badb7c'];
const BRICK = ['#5c3238', '#7e4640', '#a4624a', '#c6865a', '#e2ac74', '#f6d09a'], WATER = ['#1f5480', '#2b709c', '#3f94b4', '#6cc0c8', '#b4e8dc', '#f4fff2'];

// One terrace, painted at height oy of a picture. lush: watered
function terrace(p, oy, H, seed, lush) {
  const { R, E, A, c } = p, W = 480, r = rng(seed * 31 + 5), im = c.getImageData(0, oy, W, H), d = im.data, G = lush ? LUSH : DRY;
  const put = (x, y, hex, k = 1) => { const q = (y * W + x) * 4, v = rgb(hex); for (let i = 0; i < 3; i++) d[q + i] = d[q + i] * (1 - k) + v[i] * k; d[q + 3] = 255; };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const n = noise(x + seed * 77, y * 1.6, 22) * 0.6 + noise(x, y + seed * 40, 6) * 0.4;
    if (y < WALL) {                                         // mud brick, with thicker piers
      const row = Math.floor(y / 5), bx = (x + (row % 2) * 6) % 12, pier = (x + 27) % 135 > 34 && (x + 27) % 135 < 76;
      let i = 2 + (pier ? 1 : 0) + (n - 0.5) * 2.2 + (hash(Math.floor((x + (row % 2) * 6) / 12) + seed, row) - 0.5) * 1.3 - y / WALL * 0.9;
      if (y % 5 === 4 || bx === 11) i -= 1.2; if (y < 3) i = 5 - (y > 1 ? 1.4 : 0); if ((x + 27) % 135 === 76 || (x + 27) % 135 === 77) i -= 2;
      put(x, y, BRICK[Math.max(0, Math.min(5, Math.round(i)))]);
    } else if (y < CANAL - 4) {                             // the field
      const fur = Math.sin((y + 2.5 * Math.sin(x / 37 + seed)) * 1.05), edge = Math.min(x - 50, 474 - x, y - WALL - 7, CANAL - 7 - y);
      let i = 1.1 + n * 2.6 + (edge > 0 ? fur * 0.75 : 0.5), col;
      if (edge < 0) col = ['#9a6c48', '#b88a5a', '#d0a670'][Math.max(0, Math.min(2, Math.floor(n * 3.4)))];     // the footpath round it
      else {
        const crack = Math.abs(noise(x + seed * 9, y * 1.4, 9) - 0.5);
        if (!lush && crack < 0.028) i = 0;
        col = G[Math.max(0, Math.min(4, Math.round(i)))]; if (lush && fur < -0.86) col = '#2f7896';           // water in the furrows
      }
      put(x, y, col); if (y < WALL + 9) put(x, y, '#2b1840', y < WALL + 4 ? 0.5 : 0.28);
    } else if (y < CANAL + CANAL_H) {                       // the canal: a brick edge, then the bed
      const b = y - CANAL; put(x, y, b < -2 ? BRICK[5] : b < 0 ? BRICK[3] : b < 3 ? '#4a2c34' : n > 0.55 ? '#7a5040' : '#6a4238');
    } else {                                                // the dyke
      const b = y - CANAL - CANAL_H, row = Math.floor(b / 6), j = (x + (row % 2) * 8) % 16; let i = 3.6 + (n - 0.5) * 2; if (b < 2) i = 5; if (b % 6 === 5 || j === 15) i -= 1.1; put(x, y, BRICK[Math.max(0, Math.min(5, Math.round(i)))]);
    }
  }
  // the river side
  for (let y = 0; y < H; y++) { const b = BANK(y + oy); for (let x = 0; x < b + 8; x++) put(x, y, x < b ? (noise(x, y * 0.4, 5) > 0.6 ? WATER[1] : WATER[0]) : x < b + 3 ? '#6a4238' : noise(x, y, 4) > 0.5 ? '#d8b478' : '#c09a62'); }
  c.putImageData(im, 0, oy);
  // dry slides under each gate of the terrace above
  for (const x of GATES) { R(LINE, x - 13, oy, 26, WALL + 5); R(BRICK[1], x - 12, oy, 24, WALL + 4); R('#5a3638', x - 8, oy, 16, WALL + 3); R('#754a42', x - 6, oy, 3, WALL + 3); R(BRICK[4], x - 12, oy, 2, WALL + 4); }
  // plants hanging over the wall, stones, tufts
  for (let i = 0; i < 13; i++) { const x = 60 + r() * 410; if (GATES.some(g => Math.abs(g - x) < 20)) continue; const l = 5 + r() * 13; for (let k = 0; k < l; k++) { R(k % 3 ? '#4a7a40' : '#86b454', x + Math.sin(k) * 1.5, oy + 1 + k, 3, 1); R('#345a3a', x + 2 + Math.sin(k) * 1.5, oy + 2 + k); } }
  for (let i = 0; i < 26; i++) { const x = 56 + r() * 415, y = oy + WALL + 9 + r() * 66; if (lush) { R(['#fff4c8', '#ff9a7a', '#ffd75e'][i % 3], x, y, 2, 2); R('#fffbe8', x, y); } else { E(LINE, x, y, 2.8, 2); E('#b08a70', x, y, 2, 1.3); } }
}
export const terraceTex = (S, v, lush) => canvasTex(S, `canal_t_${v}_${lush ? 1 : 0}`, 480, TH, p => terrace(p, 0, TH, v + 1, lush));

// The start: evening over the great river, desert hills, and the first, green terrace.
export function topTex(S) {
  return canvasTex(S, 'canal_top', 480, 270, (p, W) => {
    const { R, E, P, A } = p, r = rng(21), sky = ['#3f5a9c', '#6a74b4', '#a98cbc', '#e29aa0', '#ffb884', '#ffd992'];
    for (let y = 0; y < TOP + 6; y++) { const q = Math.min(4.99, y / 74 * 5), i = Math.floor(q); R(mixc(sky[i], sky[i + 1], Math.round((q - i) * 4) / 4), 0, y, W, 1); }
    E('#fff0b8', 420, 54, 30, 25, 0.16); E('#fff0b8', 420, 54, 20, 17, 0.28); E('#fffbe0', 420, 54, 11, 11);
    for (const [x, y, w] of [[40, 22, 60], [96, 30, 34], [440, 20, 50], [356, 34, 36], [20, 46, 40]]) { E('#ffc4a0', x, y, w / 2, 2.4, 0.8); E('#ffe6c0', x - 3, y - 1, w / 2.8, 1.4, 0.8); }
    for (let x = 0; x < W; x++) { const a = 62 + 5 * Math.sin(x / 47) + 3 * Math.sin(x / 19 + 1), b = 71 + 3 * Math.sin(x / 31 + 2) + 1.5 * Math.sin(x / 11); R('#b07a94', x, a, 1, 40); R('#cf98a0', x, a, 1, 1); R('#b87258', x, b, 1, 30); R('#e09c6c', x, b, 1, 1); }
    // far villages and palms on the horizon
    for (const x of [150, 172, 300, 326, 342]) { const h = 6 + r() * 5, w = 11 + r() * 8; R('#7e4640', x, 77 - h, w, h + 4); R('#d08e60', x, 77 - h, w * 0.5, h + 4); R('#f2c48a', x, 77 - h, w, 1); R('#4a2836', x + w * 0.4, 75, 2, 4); }
    for (let i = 0; i < 15; i++) { const x = 118 + r() * 350, h = 9 + r() * 7, y = 81; R('#5c3a3c', x, y - h, 1, h); for (const [a, b] of [[-4, 1], [-3, -1], [3, -1], [4, 1], [0, -2]]) { R('#3f6a48', x + Math.min(a, 0), y - h + b, Math.abs(a) + 1, 1); R('#7aa458', x + a, y - h + b); } }
    // the river, broad, coming from far away
    P('#3f94b4', [[60, 73], [112, 73], [150, 90], [0, 90], [0, 80]]); P('#2b709c', [[58, 77], [96, 77], [104, 90], [0, 90], [0, 83]]);
    for (let i = 0; i < 26; i++) R(i % 3 ? '#6cc0c8' : '#ffe6c0', r() * 120, 75 + r() * 12, 4 + r() * 9, 1);
    terrace(p, TOP, TH, 1, true); terrace(p, TOP + TH, 270 - TOP - TH, 2, false);
    // the bank of the river makes the first wall a low one
    R('#6cc0c8', 0, TOP - 1, W, 2); R('#2b709c', 0, TOP + 1, W, 5); for (let i = 0; i < 40; i++) R('#b4e8dc', r() * W, TOP + 1 + r() * 4, 5 + r() * 9, 1); R('#f6d09a', 48, TOP + 7, 432, 2);
  });
}

// The end: a paved square, a pool, and the ziggurat.
export function cityTex(S) {
  return canvasTex(S, 'canal_city', 480, 270, (p, W, H) => {
    const { R, E, P, A } = p, r = rng(6);
    terrace(p, 0, 40, 5, false);
    for (let y = 36; y < H; y++) for (let x = 0; x < W; x += 1) { const row = Math.floor(y / 9), k = Math.floor((x + (row % 2) * 11) / 22), n = hash(k + 9, row); let c = n < 0.3 ? '#c9935f' : n < 0.7 ? '#d8a66e' : '#e6ba80'; if (y % 9 === 8 || (x + (row % 2) * 11) % 22 === 21) c = '#a06e50'; else if (y % 9 === 0) c = '#f2ce96'; R(c, x, y); }
    for (let y = 36; y < 46; y++) A('#2b1840', 0.5 * (1 - (y - 36) / 10), 0, y, W, 1);
    for (let y = 36; y < H; y++) { const b = BANK(y); R('#1f5480', 0, y, b, 1); R('#6a4238', b, y, 3, 1); R('#f2ce96', b + 3, y, 3, 1); }
    // long pool under the last gates
    R(LINE, 60, 44, 180, 22); R('#f6d09a', 61, 45, 178, 20); R('#2a5ab0', 63, 47, 174, 16); R('#2b709c', 66, 50, 168, 11); for (let i = 0; i < 22; i++) R(i % 3 ? '#6cc0c8' : '#f4fff2', 68 + r() * 155, 51 + r() * 9, 4 + r() * 7, 1);
    // the ziggurat, three steps with a stair up the middle
    const Z = 366, base = 172; A('#24143c', 0.35, Z - 108, base - 6, 222, 14);
    const step = (y, w, h) => { R(LINE, Z - w - 1, y - h - 1, w * 2 + 2, h + 2); R('#c6865a', Z - w, y - h, w * 2, h); R('#e8b47c', Z - w, y - h, w, h); for (let i = 0; i < w * 2; i += 14) { R('#a4624a', Z - w + i + 11, y - h + 5, 3, h - 5); R('#ffdca4', Z - w + i, y - h + 5, 2, h - 5); } R('#fff0c0', Z - w, y - h, w * 2, 3); R('#2f5fc0', Z - w, y - h + 3, w * 2, 3); for (let i = 3; i < w * 2 - 4; i += 9) R('#ffd75e', Z - w + i, y - h + 3, 3, 3); for (let i = 0; i < w / 2; i++) R(i % 2 ? '#8c5040' : '#f6cc92', Z - w + 3 + r() * (w * 2 - 10), y - h + 9 + r() * (h - 11), 6, 1); A('#5c2a48', 0.22, Z + w * 0.45, y - h + 6, w * 0.55, h - 6); };
    step(base, 104, 42); step(base - 42, 74, 34); step(base - 76, 46, 28);
    R(LINE, Z - 23, base - 132, 46, 29); R('#2f5fc0', Z - 22, base - 131, 44, 27); R('#5a8ae8', Z - 22, base - 131, 20, 27); R('#ffd75e', Z - 24, base - 133, 48, 3); R('#fff0c0', Z - 24, base - 133, 48, 1); R(LINE, Z - 7, base - 122, 14, 18); R('#ffb04a', Z - 6, base - 121, 12, 17); R('#fff2b0', Z - 3, base - 116, 6, 12);
    for (let i = 0; i < 26; i++) { const y = base - i * 4, w = 17 - i * 0.28; R('#fff0c8', Z - w, y - 4, w * 2, 2); R('#a4624a', Z - w, y - 2, w * 2, 2); } for (const q of [-1, 1]) for (let i = 0; i < 26; i++) { const x = Z + q * (19 - i * 0.28); R(LINE, x - 2, base - i * 4 - 6, 4, 6); R(q < 0 ? '#ffdca4' : '#c6865a', x - 1, base - i * 4 - 6, 3, 5); }
    // town houses in the front corner
    for (const [x, y, w, h] of [[56, 268, 52, 34], [98, 276, 46, 30], [430, 272, 60, 36]]) { R(LINE, x - 1, y - h - 1, w + 2, h + 2); R('#cf9466', x, y - h, w, h); R('#efc48c', x, y - h, w * 0.5, h); R('#fff0c8', x, y - h, w, 3); R('#8c5040', x, y - h + 3, w, 1); R('#3a2030', x + w * 0.6, y - h + 10, 7, 9); R('#3a2030', x + 8, y - h + 12, 5, 5); }
    for (let y = 232; y < H; y += 2) A('#1c1236', (y - 232) / 38 * 0.4, 0, y, W, 2);
  });
}

// Moving water: the river at the side, the canal, and the slides, four frames each.
export function waterTex(S) {
  const flow = (key, W, H, fn) => { for (let f = 0; f < 4; f++) canvasTex(S, `${key}_${f}`, W, H, p => { const { c } = p, im = c.createImageData(W, H), d = im.data; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const k = fn(x, y, f); if (k < 0) continue; const v = rgb(WATER[Math.min(5, k)]), q = (y * W + x) * 4; d[q] = v[0]; d[q + 1] = v[1]; d[q + 2] = v[2]; d[q + 3] = 255; } c.putImageData(im, 0, 0); }); };
  // wrap: noise that joins up again after H, so the four frames loop
  const wrap = (x, y, s, H) => { const k = ((y % H) + H) % H, t = k / H; return noise(x, k + 400, s) * (1 - t) + noise(x, k + 400 - H, s) * t; };
  flow('canal_river', 48, TH, (x, y, f) => { const fall = y < WALL + 4, b = 39 + 2 * Math.sin(y / 9); if (x > b) return -1; const n = wrap(x * 1.4, y * 0.5 - f * 4, 5, 16), g = wrap(x, y * 1.6 - f * 4 + 30, 4, 16); if (fall) return n > 0.62 ? 5 : n > 0.42 ? 4 : 3; if (y < WALL + 14 && n > 0.5) return 5; return x > b - 2 ? 4 : g > 0.76 ? 4 : n > 0.6 ? 2 : n > 0.35 ? 1 : 0; });
  flow('canal_strip', 440, CANAL_H - 3, (x, y, f) => { const n = noise(x * 0.5 - f * 0.9, y * 1.6 + 20, 4), g = noise(x * 0.35 + f * 1.1 + 50, y * 2 + 9, 3); return y < 1 ? 4 : g > 0.75 ? 4 : n > 0.62 ? 3 : n > 0.4 ? 2 : 1; });
  flow('canal_slide', 24, 74, (x, y, f) => { const w = 7.5 + (y > 58 ? (y - 58) * 0.3 : 0); if (Math.abs(x - 11.5) > w) return -1; const n = wrap(x * 2.4, y * 0.5 - f * 5, 4, 20); if (y > 62) return n > 0.35 ? 5 : 4; return Math.abs(x - 11.5) > w - 1.5 ? 4 : n > 0.62 ? 5 : n > 0.42 ? 4 : n > 0.25 ? 3 : 2; });
  // the flood: a rolling front, and the sheet of water behind it
  for (let f = 0; f < 3; f++) canvasTex(S, 'canal_wave_' + f, 66, 86, p => { const { E, R, A } = p; for (let i = 0; i < 11; i++) { const y = 6 + i * 7.4, b = Math.sin(i * 1.7 + f * 2) * 4; E('#1f5480', 34 + b, y + 4, 24, 7); E('#3f94b4', 36 + b, y + 1, 22, 6); E('#6cc0c8', 42 + b, y - 1, 15, 4.4); } for (let i = 0; i < 24; i++) { const y = 3 + i * 3.4, b = Math.sin(i * 0.8 + f * 2) * 4; E('#f4fff2', 56 + b, y, 4.4, 3.4); E('#b4e8dc', 50 + b, y + 1.6, 4, 2.2); if (i % 3 === f) R('#ffffff', 61 + b, y - 2, 3, 2); } });
}

export function propTex(S) {
  // a sluice gate: posts, a sliding board, and a clay tablet. o: open
  const wedges = [[[1, 1], [5, 1], [9, 1], [3, 5], [8, 5], [1, 9], [6, 9]], [[1, 2], [3, 6], [6, 2], [8, 6], [10, 2], [5, 9]], [[2, 1], [2, 4], [2, 8], [7, 1], [7, 5], [10, 8]]];
  for (let i = 0; i < 3; i++) for (const o of [0, 1]) canvasTex(S, `canal_gate_${i}_${o}`, 46, 50, p => {
    const { R, E, P } = p, up = o ? 13 : 0;
    if (!o) { R(LINE, 9, 22, 28, 26); R('#8a5a3c', 10, 23, 26, 24); for (let k = 0; k < 4; k++) { R('#b8804e', 10 + k * 7, 23, 5, 24); R('#e0ac70', 10 + k * 7, 23, 1, 24); } R('#5c3a30', 10, 30, 26, 3); R('#5c3a30', 10, 41, 26, 3); R('#e8c080', 12, 31, 1, 1); R('#e8c080', 32, 31, 1, 1); }
    else { R(LINE, 9, 12, 28, 12); R('#b8804e', 10, 13, 26, 10); R('#e0ac70', 10, 13, 26, 1); }
    for (const x of [2, 36]) { R(LINE, x, 7, 8, 42); R('#a4624a', x + 1, 8, 6, 40); R('#d89a68', x + 1, 8, 2, 40); R('#f6d09a', x, 6, 8, 3); R('#2f5fc0', x + 1, 12, 6, 2); }
    // the tablet
    P(LINE, [[13, 0], [33, 0], [36, 3], [36, 17], [33, 20], [13, 20], [10, 17], [10, 3]]); P('#c08a5c', [[13, 1], [33, 1], [35, 3], [35, 16], [33, 19], [13, 19], [11, 16], [11, 3]]); P(o ? '#c8f0a0' : '#ecc890', [[14, 1], [32, 1], [34, 4], [34, 14], [31, 17], [14, 17], [12, 14], [12, 4]]); R('#fff0cc', 14, 1, 18, 1);
    for (const [x, y] of wedges[i]) { P('#7a3c30', [[15 + x, 3 + y], [19 + x, 3 + y], [17 + x, 6 + y]]); R('#7a3c30', 17 + x, 5 + y, 1, 3); }
  });
  canvasTex(S, 'canal_palm', 60, 84, p => {
    const { E, R, P } = p; E('#1c1236', 33, 80, 17, 3.4, 0.35);
    for (let y = 26; y < 80; y++) { const x = 29 + Math.sin((y - 26) / 34) * 4, w = 5 + (y > 72 ? (y - 72) * 0.6 : 0); R(LINE, x - 1, y, w + 2, 1); R('#8a5640', x, y, w, 1); R(y % 5 < 2 ? '#d69c68' : '#b0744c', x, y, 2, 1); if (y % 5 === 4) R('#5a3438', x, y, w, 1); }
    const F = [[-25, 10, -9], [25, 10, -9], [-21, 24, 0], [21, 24, 0], [-13, -7, -13], [13, -7, -13], [0, -15, -10]];
    for (const [q, col, o] of [[2, LINE, 0], [0, '#3c6e44', 0], [0, '#86b852', -1.6]]) for (const [dx, dy, lift] of F) for (let k = 0; k <= 26; k++) { const t = k / 26, x = 31 + dx * t, y = 25 + dy * t + lift * Math.sin(t * Math.PI) + o, h = (o ? 1.6 : 6) * (1 - t * 0.75); R(col, x - 1 - q / 2, y - q / 2, 2 + q, h + q); }
    for (const x of [25, 30, 35]) { E(LINE, x, 33, 4, 5); E('#b8502e', x, 33, 3, 4); E('#ff9a52', x - 1, 31.5, 1.4, 1.8); }
  });
  canvasTex(S, 'canal_crop', 34, 20, p => { const { R, A } = p, r = rng(4); A('#1c1236', 0.3, 2, 17, 31, 3); for (let i = 0; i < 24; i++) { const x = 2 + i * 1.3, h = 10 + r() * 6, k = i % 3; R(['#2f5c3c', '#4e8a44', '#7ab452'][k], x, 19 - h + 4, 1, h - 4); R(['#c8a03c', '#f0cc58', '#fff0a0'][k], x, 19 - h, 1, 5); if (i % 4 === 0) R('#a8d868', x + 1, 13, 2, 1); } });
  canvasTex(S, 'canal_hut', 58, 46, p => {
    const { R, E, P } = p; E('#1c1236', 31, 42, 26, 4, 0.35); P(LINE, [[2, 43], [2, 22], [10, 8], [29, 1], [48, 8], [56, 22], [56, 43]]); P('#c89a50', [[3, 42], [3, 22], [11, 9], [29, 2], [47, 9], [55, 22], [55, 42]]); P('#ecc874', [[3, 42], [3, 22], [11, 9], [29, 2], [24, 14], [20, 42]]); P('#94683c', [[55, 42], [55, 22], [47, 9], [38, 5], [44, 20], [45, 42]]);
    for (let i = 0; i < 8; i++) R(i % 2 ? '#a87a40' : '#ffe6a0', 6 + i * 6.4, 16 + Math.abs(i - 3.5) * 2, 1, 24); for (const y of [16, 27, 37]) { R('#7a5030', 4, y, 50, 2); R('#d8a860', 4, y, 24, 1); } P(LINE, [[20, 43], [20, 27], [24, 21], [32, 21], [36, 27], [36, 43]]); P('#3a2030', [[21, 43], [21, 27], [24, 22], [32, 22], [35, 27], [35, 43]]); R('#c84a30', 21, 24, 5, 12); R('#ff8a5a', 21, 24, 2, 12);
  });
  canvasTex(S, 'canal_house', 60, 50, p => { const { R, E } = p; E('#1c1236', 32, 46, 27, 4, 0.35); R(LINE, 3, 12, 54, 35); R('#cf9466', 4, 13, 52, 33); R('#efc48c', 4, 13, 24, 33); R('#a4624a', 48, 13, 8, 33); R('#fff0c8', 2, 11, 56, 3); R('#2f5fc0', 4, 15, 52, 2); R(LINE, 11, 0, 26, 12); R('#d8a06c', 12, 1, 24, 10); R('#f4cc94', 12, 1, 11, 10); R('#fff0c8', 11, 0, 26, 2); for (const x of [16, 27]) R('#3a2030', x, 4, 4, 5); R('#3a2030', 24, 27, 12, 19); R('#c84a30', 24, 27, 12, 5); R('#ff8a5a', 24, 27, 5, 4); for (const x of [10, 42]) { R(LINE, x - 1, 23, 8, 8); R('#ffc45a', x, 24, 6, 6); R(LINE, x + 2, 24, 1, 6); } for (let i = 0; i < 8; i++) R(i % 2 ? '#a4624a' : '#ffdca4', 7 + (i * 17) % 42, 20 + (i * 7) % 24, 5, 1); });
  // the high ground: a brick mound with steps, and the glow round it while a flood comes. Its middle is 42, 28.
  canvasTex(S, 'canal_mound', 84, 56, p => {
    const { R, A } = p, r = rng(12); A('#24143c', 0.36, 8, 36, 74, 15);
    R(LINE, 5, 5, 74, 44); R(BRICK[2], 6, 28, 72, 20); R(BRICK[4], 6, 6, 72, 22); R(BRICK[5], 6, 6, 72, 3); R(BRICK[5], 6, 6, 3, 22); R('#2f5fc0', 6, 28, 72, 3); for (let i = 0; i < 9; i++) R('#ffd75e', 9 + i * 8, 28, 3, 3); R(BRICK[1], 6, 46, 72, 2);
    for (let j = 0; j < 3; j++) for (let i = 0; i < 9; i++) R(BRICK[1], 8 + i * 8 + (j % 2) * 4, 33 + j * 5, 6, 1); for (let i = 0; i < 12; i++) R(i % 2 ? BRICK[3] : BRICK[5], 11 + r() * 58, 11 + r() * 14, 6, 1);
    R(LINE, 29, 27, 26, 23); for (let i = 0; i < 4; i++) { R(BRICK[5], 30, 28 + i * 5, 24, 3); R(BRICK[2], 30, 31 + i * 5, 24, 2); }
  });
  canvasTex(S, 'canal_glow', 92, 64, p => { const { A, c } = p; for (let i = 0; i < 6; i++) A('#ffe070', 0.17, i, i, 92 - i * 2, 60 - i * 2); A('#fffbd0', 1, 6, 6, 80, 48); c.clearRect(9, 9, 74, 42); });
  // an ox at rest and a pile of grain jars
  canvasTex(S, 'canal_ox', 40, 28, p => { const { R, E, P } = p; E('#1c1236', 20, 25, 16, 3, 0.35); for (const x of [8, 13, 23, 27]) { R(LINE, x - 1, 17, 5, 9); R('#c8a888', x, 17, 3, 8); } E(LINE, 18, 13, 14, 8); E('#e8d0b0', 18, 13, 13, 7); E('#fff4dc', 16, 10, 9, 3); E('#c8a888', 20, 17, 10, 3); E(LINE, 32, 11, 6, 6); E('#e8d0b0', 32, 11, 5, 5); R('#c88a78', 34, 13, 4, 3); R(LINE, 33, 9, 1, 2); P('#fff4dc', [[28, 6], [26, 0], [31, 5]]); P('#fff4dc', [[34, 5], [38, 0], [36, 6]]); R('#c84a30', 25, 7, 2, 10); });
  canvasTex(S, 'canal_jars', 34, 26, p => { const { E, R } = p; E('#1c1236', 18, 23, 15, 3, 0.35); for (const [x, y, s] of [[9, 15, 1], [24, 15, 1], [16, 17, 1.15]]) { E(LINE, x, y, 7.4 * s, 7.6 * s); R(LINE, x - 4, y - 11 * s, 8, 6); E('#b8623e', x, y, 6.4 * s, 6.6 * s); E('#e8965e', x - 2, y - 1.6, 3 * s, 4 * s); R('#d87e4e', x - 3, y - 10 * s, 6, 5); R('#ffc48a', x - 3, y - 10 * s, 6, 1); R('#2f5fc0', x - 5, y, 10, 2); } });
  canvasTex(S, 'canal_flag', 18, 46, p => { const { R, P } = p; R(LINE, 2, 0, 4, 46); R('#d8a860', 3, 1, 2, 44); P(LINE, [[5, 3], [18, 4], [14, 11], [18, 18], [5, 19]]); P('#2f5fc0', [[5, 4], [16, 5], [13, 11], [16, 17], [5, 18]]); P('#5a8ae8', [[5, 4], [16, 5], [15, 7], [5, 8]]); R('#ffd75e', 8, 9, 4, 4); });
  canvasTex(S, 'canal_sun', 13, 13, p => { const { E, R } = p; E(LINE, 6.5, 6.5, 6.5, 6.5); E('#ff9a3a', 6.5, 6.5, 5.4, 5.4); E('#ffe07a', 6, 5.6, 3.6, 3.4); });
  makePerson(S, 'canal_p0', { skin: 'brown', robe: '#f0e4cc', sash: '#2f5fc0', hat: 'bald' }); makePerson(S, 'canal_p1', { skin: 'tan', robe: '#2f6fb0', sash: '#ffd75e', hair: '#1e1a24', tresses: '#1e1a24' }); makePerson(S, 'canal_p2', { skin: 'brown', robe: '#c8522e', hat: 'band', hatCol: '#ffd75e', beard: '#1e1a24' }); makePerson(S, 'canal_p3', { skin: 'tan', tunic: '#e8c080', legs: '#8a5a3c', kid: true, hair: '#2a1c18' });
}

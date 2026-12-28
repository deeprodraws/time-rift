// The valley between two camps (chapter 1): the land itself and everything on it.
//
// The land has two levels. EDGE(x) is where the upper level ends, CLIFF pixels of
// rock hang below it, and the valley floor starts at BASE(x). camps.js uses the same
// functions for walking, so what looks like a cliff is one.
import { canvasTex, sh as shade, mixc as blend, rgb as parts, rng, LINE } from '../../fight/paint.js';
import { makePerson } from '../../core/people.js';
// The ground is painted pixel by pixel from a few colors, so each color is worked out once.
const RGB = new Map(), MIX = new Map(), SH = new Map();
const rgb = h => { let v = RGB.get(h); if (!v) RGB.set(h, v = parts(h)); return v; };
const mixc = (a, b, t) => { let m = MIX.get(a); if (!m) MIX.set(a, m = new Map()); let n = m.get(b); if (!n) m.set(b, n = new Map()); let v = n.get(t); if (!v) { v = blend(a, b, t); if (n.size < 64) n.set(t, v); } return v; };
const sh = (h, k) => { let m = SH.get(h); if (!m) SH.set(h, m = new Map()); let v = m.get(k); if (!v) { v = shade(h, k); if (m.size < 64) m.set(k, v); } return v; };

export const CLIFF = 27;
const smooth = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
export const EDGE = x => 89 + 57 * smooth(58, 116, Math.abs(x - 240)) + 1.6 * Math.sin(x / 13) + 1.1 * Math.sin(x / 5.3 + 1);
export const BASE = x => EDGE(x) + CLIFF;
export const STAIRS = [112, 368], STAIR_W = 15;
export const RIVER = y => 240 + 16 * Math.sin((y - 118) / 34);
export const RIVER_W = y => 14 + 2.4 * Math.sin(y / 11);
export const BRIDGE = { x0: 231, x1: 281, y0: 163, y1: 181 }, STONES = { y0: 219, y1: 236 };
export const FIRE = [62, 122], STORE = [418, 122];

// smooth noise, 0 to 1
const hash = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const noise = (x, y, s) => { x /= s; y /= s; const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v; };

const PATHS = [[112, 176, 150, 186], [150, 186, 232, 173], [280, 173, 330, 186], [330, 186, 368, 176], [150, 186, 180, 220], [180, 220, 224, 228], [256, 228, 300, 222], [300, 222, 330, 186], [112, 140, 96, 128], [96, 128, 62, 128], [368, 140, 386, 129], [386, 129, 418, 129]];
const pathAt = (x, y) => { let b = 99; for (const [a, c, d, e] of PATHS) { const vx = d - a, vy = e - c, t = Math.max(0, Math.min(1, ((x - a) * vx + (y - c) * vy) / (vx * vx + vy * vy))); b = Math.min(b, Math.hypot(x - a - vx * t, (y - c - vy * t) * 1.5)); } return b; };

export function landTex(S) {
  return canvasTex(S, 'camp_land', 480, 270, (p, W, H) => {
    const { R, A, E, P, c } = p, r = rng(11);
    // ---- far away: evening sky, snowy range, blue hills, a dark wood
    const sky = ['#5a5a9c', '#7d6aa8', '#a87cab', '#d391a0', '#f0ad8e', '#fbcf92', '#ffe6ac'];
    for (let y = 0; y < 92; y++) { const q = Math.min(5.99, y / 78 * 6), i = Math.floor(q); R(mixc(sky[i], sky[i + 1], Math.round((q - i) * 4) / 4), 0, y, W, 1); }
    E('#fff3c8', 118, 58, 26, 22, 0.16); E('#fff3c8', 118, 58, 17, 15, 0.25); E('#fff8dc', 118, 58, 9, 9);
    for (const [x, y, w] of [[30, 34, 46], [70, 40, 30], [404, 30, 52], [446, 37, 34], [330, 50, 40]]) { E('#f8c9a8', x, y, w / 2, 2.6, 0.75); E('#ffe2bc', x - 3, y - 1.2, w / 2.6, 1.6, 0.8); }
    const mount = (x, top, w, col) => { P(col, [[x, top], [x + w, 92], [x - w, 92]]); P(sh(col, -0.7), [[x, top], [x + w, 92], [x + w * 0.24, 92], [x + 4, top + 16]]); P('#fbe3d6', [[x, top], [x + w * 0.2, top + 9], [x + 3, top + 7], [x, top + 13], [x - 4, top + 8], [x - w * 0.18, top + 10]]); P('#c3a4c4', [[x, top], [x + w * 0.2, top + 9], [x + 4, top + 8]]); };
    mount(196, 44, 66, '#8d7bb0'); mount(300, 46, 62, '#8a78ae'); mount(246, 37, 60, '#7f6ea8'); mount(410, 54, 70, '#917fb2'); mount(30, 56, 60, '#a088b0');
    for (let x = 0; x < W; x++) { const y = 74 + 5 * Math.sin(x / 43) + 2.4 * Math.sin(x / 17 + 2); R('#6d719c', x, y, 1, 40); if (x % 3 === 0) R('#868bb0', x, y, 2, 1); }
    // the wood along the back of the upper level
    const tree = (x, y, s, col) => { R('#3a2a30', x - 1, y - s * 0.5, 2, s * 0.6); E(LINE, x, y - s, s * 0.72 + 1, s * 0.66 + 1); E(sh(col, -0.7), x, y - s, s * 0.72, s * 0.66); E(col, x - s * 0.12, y - s * 1.1, s * 0.56, s * 0.48); E(sh(col, 0.7), x - s * 0.26, y - s * 1.24, s * 0.3, s * 0.22); for (let i = 0; i < 5; i++) R(sh(col, 1.2), x - s * 0.5 + r() * s * 0.6, y - s * 1.45 + r() * s * 0.5, 2, 1); };
    for (let i = 0; i < 74; i++) { const x = (i * 6.7 + r() * 5) % W, k = x / W; tree(x, 88 + r() * 2, 6 + r() * 5, mixc('#3f6a4c', '#7a7a48', k + r() * 0.2)); }

    // ---- the ground, pixel by pixel
    const im = c.getImageData(0, 0, W, H), d = im.data, put = (x, y, hex, k = 1) => { const q = (y * W + x) * 4, v = rgb(hex); for (let i = 0; i < 3; i++) d[q + i] = d[q + i] * (1 - k) + v[i] * k; d[q + 3] = 255; };
    const WILD = ['#43663c', '#527a42', '#64904a', '#7ba653', '#97bb61'], DRY = ['#7f7a40', '#978c48', '#ae9f50', '#c4b45e', '#dcca74'];
    const DIRT = ['#80603f', '#977349', '#ae8957', '#c4a06a'], ROCK = ['#4b3440', '#66474a', '#835d53', '#a2775f', '#c39670', '#e2ba86'];
    for (let x = 0; x < W; x++) {
      const e = EDGE(x), b = e + CLIFF, slope = (EDGE(x + 3) - EDGE(x - 3)) / 6;      // + faces left (toward the sun), - faces right
      for (let y = 84; y < H; y++) {
        const n = noise(x, y * 1.5, 26) * 0.55 + noise(x + 90, y * 1.5, 9) * 0.3 + noise(x, y, 3) * 0.15;
        if (y < 90 + noise(x, 7, 8) * 4 && y < e) { if (y > 87) put(x, y, x < 240 ? WILD[0] : DRY[0], 0.75); continue; }
        const turf = lv => { const dry = smooth(190, 330, x + (noise(x, y, 18) - 0.5) * 90), i = Math.max(0, Math.min(4, Math.floor(n * 5.6 - 0.55 + lv))); return mixc(WILD[i], DRY[i], Math.round(dry * 5) / 5); };
        const pd = pathAt(x, y) + (noise(x, y, 6) - 0.5) * 8;
        if (y < e) {                                   // the upper level
          let col = turf(0.75); if (pd < 9) col = DIRT[pd < 6.5 ? Math.min(3, 2 + (n > 0.5)) : 1];
          if (y > e - 2) col = sh(turf(1.4), 0.5); else if (y > e - 4 && n > 0.45) col = turf(1.6);
          put(x, y, col);
        } else if (y < b) {                            // the rock face
          const t = (y - e) / CLIFF, crack = noise(x * 1.7, y * 0.45, 5), strata = noise(x * 0.3, y * 2.3 + noise(x, 0, 20) * 9, 5);
          let i = 2.7 + slope * 1.5 - t * 1.9 + (strata - 0.5) * 2.2; if (crack < 0.24) i -= 1.7; if (strata > 0.7) i += 0.6;
          put(x, y, ROCK[Math.max(0, Math.min(5, Math.round(i)))]);
          const hang = 3 + noise(x, 3, 3) * 6; if (y < e + hang) put(x, y, y < e + hang * 0.55 ? turf(0.3) : turf(-0.9));
          else if (noise(x, 40, 4) > 0.74 && y < e + 8 + noise(x, 9, 2) * 14) put(x, y, turf(-0.6 + (hash(x, y) > 0.6 ? 0.9 : 0)));
        } else {                                       // the valley floor
          let col = turf(0); if (pd < 11) col = DIRT[pd < 8 ? (n > 0.56 ? 3 : 2) : 1];
          const rx = RIVER(y), rw = RIVER_W(y), pool = Math.hypot((x - 240) / 36, (y - 124) / 11), off = Math.min(Math.abs(x - rx) - rw, (pool - 1) * 14);
          if (off < 6 + noise(x, y, 5) * 4) col = off < 2.6 ? '#b99a68' : off < 4.6 ? '#d3b67e' : mixc(col, '#8a9a55', 0.5);
          put(x, y, col);
          const cast = 5 + (slope < -0.25 ? 13 : 0) + noise(x, 1, 7) * 3; if (y < b + cast) put(x, y, '#2b2048', y < b + cast * 0.5 ? 0.52 : 0.32);
        }
      }
    }
    c.putImageData(im, 0, 0);
    // rubble along the foot of the cliff
    for (let i = 0; i < 74; i++) { const x = r() * W, y = BASE(x) + 1 + r() * 3, s = 1.5 + r() * 3.4; if (Math.abs(x - 240) < 24 || STAIRS.some(q => Math.abs(q - x) < 20)) continue; E(LINE, x, y, s + 1, s * 0.75 + 1); E('#835d53', x, y, s, s * 0.75); E('#c39670', x - s * 0.25, y - s * 0.28, s * 0.6, s * 0.36); }
    // stairs cut into the rock
    for (const sx of STAIRS) {
      const top = Math.round(EDGE(sx)) - 3, w = STAIR_W, n = 7, st = (CLIFF + 7) / n;
      R('#3a2834', sx - w - 3, top + 1, w * 2 + 6, CLIFF + 6);
      for (let i = 0; i < n; i++) { const y = top + i * st, o = Math.round(i * 0.4); R('#d9b98a', sx - w - o, y, w * 2 + o * 2, 3); R('#f2d9a8', sx - w - o, y, w * 2 + o * 2, 1); R('#8a6250', sx - w - o, y + 3, w * 2 + o * 2, st - 3); for (let k = 0; k < 3; k++) R('#b08c68', sx - w + r() * w * 2, y + 1, 3 + r() * 5, 1); R('#5a3d44', sx - w - o + r() * w * 1.8, y + 3, 1, st - 3); }
      for (const q of [-1, 1]) for (let i = 0; i < 4; i++) { const x = sx + q * (w + 4 + i * 0.4), y = top + 3 + i * 9.5; E(LINE, x, y, 5, 5.4); E('#8f6858', x, y, 4, 4.4); E('#cfa67c', x - 1, y - 1.4, 2.6, 2.2); }
    }
    // tufts, flowers and pebbles, only where there is grass
    for (let i = 0; i < 430; i++) {
      const x = r() * W, y = 96 + r() * 170, up = y < EDGE(x) - 5; if ((!up && y < BASE(x) + 9) || pathAt(x, y) < 13 || (!up && Math.abs(x - RIVER(y)) < RIVER_W(y) + 9) || Math.hypot(x - 240, (y - 124) * 3) < 48) continue;
      const k = smooth(190, 330, x), hi = mixc('#b4d672', '#f0dc88', k), lo = mixc('#3c5e38', '#7a7038', k), q = r();
      if (q < 0.62) { R(lo, x, y, 5, 1); R(hi, x, y - 2, 1, 2); R(hi, x + 2, y - 4, 1, 4); R(hi, x + 4, y - 3, 1, 3); }
      else if (q < 0.86) { const f = ['#fff4d8', '#ff9a8a', '#ffd75e', '#c9a8ff'][Math.floor(r() * 4)]; R(lo, x + 1, y, 1, 3); R(f, x, y - 1, 3, 1); R(f, x + 1, y - 2, 1, 3); R('#fff6c0', x + 1, y - 1); }
      else { E(LINE, x, y, 3.4, 2.4); E('#a08a80', x, y, 2.6, 1.7); R('#d8c4b0', x - 1, y - 1, 2, 1); }
    }
    // the sun comes from the left: long warm light over the left half, cool at the right
    for (let i = 0; i < 5; i++) A('#ffe0a0', 0.03, 0, 92, 60 + i * 55, H); for (let i = 0; i < 4; i++) A('#3a2468', 0.035, 330 + i * 42, 92, W, H);
    for (let y = 226; y < H; y += 2) A('#1c1236', (y - 226) / 44 * 0.42, 0, y, W, 2);
  });
}

// The water, in four frames: the fall, the pool and the river down to the bottom edge.
export const WATER_X = 196, WATER_Y = 84;
export function waterTex(S, f) {
  return canvasTex(S, 'camp_water_' + f, 88, 186, (p, W, H) => {
    const { c } = p, im = c.createImageData(W, H), d = im.data, C = ['#23597e', '#2f7698', '#4597ad', '#74bfc0', '#b9e6d8', '#f2fff0'];
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const x = i + WATER_X, y = j + WATER_Y, e = EDGE(x), b = 117; let k = -1;
      const fw = 10 + (y - e) * 0.09;
      if (y >= e - 5 && y < b + 2 && Math.abs(x - 240) < fw) {       // falling
        const n = noise(x * 2.1, (y - f * 3.5 + 200) * 0.36, 3); k = 2 + Math.floor(n * 4.2); if (Math.abs(x - 240) > fw - 2) k = 2; if (y < e + 2) k = Math.min(5, k + 1); if (y > b - 4) k = 5;
      } else if (y >= b - 1) {
        const pool = Math.hypot((x - 240) / 35, (y - 124) / 10), rx = RIVER(y), rw = RIVER_W(y), off = Math.max(1 - pool, (rw - Math.abs(x - rx)) / rw);
        if (off > 0 && (pool < 1 || y > 126)) {
          const flow = noise((x - rx) * 1.3 + 60, (y - f * 5) * 0.62 + 300, 5), glint = noise((x - rx) * 0.8 + 99, (y - f * 5) * 1.9 + 300, 4);
          k = off < 0.13 ? 3 : off < 0.24 ? 1 : off < 0.5 ? 1 : 0; if (flow > 0.6) k = Math.min(3, k + 1); if (glint > 0.77) k = 4; if (glint > 0.87) k = 5;
          if (y < b + 9 && Math.abs(x - 240) < 17 && noise(x, y + f * 7, 3) > 0.4) k = 5;
          if (off < 0.09 && noise(x, y - f * 4 + 200, 4) > 0.5) k = 5;
        }
      }
      if (k < 0) continue;
      const v = rgb(C[k]), q = (j * W + i) * 4; d[q] = v[0]; d[q + 1] = v[1]; d[q + 2] = v[2]; d[q + 3] = 255;
    }
    c.putImageData(im, 0, 0);
  });
}

const GLYPHS = {
  deer: ['x.x......x', '.xx.....x.', '..x....x..', '.xxxxxxx..', 'xx.xxxxx..', '...x...x..', '...x...x..', '..x....x..'],
  band: ['.x...x...x', 'xxx.xxx.xx', '.x...x...x', '.x...x...x', 'x.x.x.x.x.', '..........'],
  feet: ['.xx.......', '.xx...x...', '.xx.......', '..x..xx...', '.....xx...', '.x...xx...', '.....x....'],
  ring: ['..x.xx.x..', '.x......x.', 'x...xx...x', 'x...xx...x', '.x......x.', '..x.xx.x..'],
  sun: ['x...x...x.', '..xxxxx...', '..xxxxx...', 'x.xxxxx.x.', '..xxxxx...', '..xxxxx...', 'x...x...x.'],
  pot: ['..xxxxx...', '...xxx....', '.xxxxxxx..', '.x.x.x.x..', '.xxxxxxx..', '..xxxxx...'],
  dots: ['.x..x...x.', '...x..x...', '.x...xx.x.', '..xx...x..', 'x...x.x...', '..x...x.x.'],
  spear: ['.......xx.', '......xxx.', '.....xx...', '....x.....', '...x......', '..x.......', '.x........'],
  field: ['xxxxxxxxx.', 'x..x..x.x.', 'x..x..x.x.', 'xxxxxxxxx.', 'x...x...x.', 'xxxxxxxxx.'],
  hut: ['....x.....', '...xxx....', '..xxxxx...', '.xxxxxxx..', '..x...x...', '..x.x.x...', '..x.x.x...'],
  moon: ['...xxx....', '..xx......', '.xx.......', '.xx.....x.', '..xx...x..', '...xxxx...'],
  sprout: ['.xx...xx..', '..xx.xx...', '....x.....', '....x.....', '..xxxxx...', '.x.....x..'],
};
// The glyph on each stone, in the order of the facts in learn/ch1.js. Pictures, not answers.
export const MARKS = ['deer', 'band', 'ring', 'feet', 'feet', 'ring', 'sun', 'pot', 'dots', 'spear', 'field', 'hut', 'band', 'moon', 'sprout'];
export function stoneTex(S, mark, gold) {
  return canvasTex(S, `camp_stone_${mark}_${gold ? 1 : 0}`, 24, 22, p => {
    const { E, R, P } = p, a = gold ? ['#8a5a20', '#e0a83a', '#ffd968', '#fff2b0'] : ['#5a4a58', '#a08c8a', '#cbb8a8', '#f0e2cc'];
    P(LINE, [[5, 1], [17, 0], [23, 6], [23, 17], [18, 22], [5, 22], [0, 16], [1, 6]]); P(a[0], [[5, 2], [17, 1], [22, 6], [22, 17], [18, 21], [5, 21], [1, 16], [2, 6]]);
    P(a[1], [[5, 2], [17, 1], [22, 6], [22, 14], [17, 18], [5, 18], [1, 14], [2, 6]]); P(a[2], [[6, 2], [16, 1], [20, 6], [20, 13], [16, 16], [6, 16], [3, 12], [3, 6]]); R(a[3], 6, 2, 10, 1); R(a[3], 4, 4, 2, 2);
    const g = GLYPHS[mark] || GLYPHS.sun; g.forEach((row, j) => [...row].forEach((q, i) => { if (q === 'x') R(gold ? '#8a2a18' : '#a03a24', 7 + i, 5 + j); }));
  });
}

export function propTex(S) {
  // hide tent
  canvasTex(S, 'camp_tent', 50, 46, p => {
    const { P, R, E, A } = p; E('#1c1236', 27, 42, 23, 4, 0.35);
    R(LINE, 23, 0, 1, 12); R('#7a5236', 21, 1, 1, 9); R('#7a5236', 27, 0, 1, 10); R('#a87848', 25, 2, 1, 8);
    P(LINE, [[24, 5], [27, 5], [47, 43], [2, 43]]); P('#a9744a', [[24, 7], [26, 7], [45, 42], [4, 42]]); P('#cf9c64', [[24, 7], [25, 7], [20, 42], [4, 42]]); P('#e8bf82', [[24, 8], [24.5, 8], [9, 42], [4.5, 42]]);
    P('#7c5038', [[26, 9], [45, 42], [36, 42]]); P(LINE, [[22, 24], [27, 24], [32, 43], [15, 43]]); P('#3a2030', [[22, 26], [26, 26], [30, 42], [17, 42]]); P('#e8bf82', [[22, 25], [24, 25], [18, 42], [15, 42]]);
    for (const [x, y] of [[13, 30], [34, 26], [37, 35]]) { R('#8a3a28', x, y, 3, 1); R('#8a3a28', x + 1, y - 1, 1, 3); } for (let i = 0; i < 7; i++) R('#6e4632', 24 - i * 2.4, 13 + i * 4.2, 2, 1);
  });
  // round mud-brick house with a thatched roof
  canvasTex(S, 'camp_house', 56, 50, p => {
    const { P, R, E } = p; E('#1c1236', 30, 45, 25, 4, 0.35);
    R(LINE, 8, 24, 40, 22); E(LINE, 28, 44, 20, 5); R('#c99a68', 9, 24, 38, 20); E('#c99a68', 28, 43, 19, 4.4); R('#e8c08a', 10, 24, 11, 19); R('#f4d8a4', 10, 25, 4, 17); R('#99694c', 38, 24, 9, 20); R('#7c5040', 44, 24, 3, 19);
    for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) R(i > 3 ? '#7c5040' : '#b08058', 11 + i * 6 + (j % 2) * 3, 29 + j * 4, 4, 1);
    R(LINE, 23, 29, 11, 17); R('#3a2030', 24, 30, 9, 16); R('#8a5a38', 23, 28, 11, 2);
    P(LINE, [[28, 1], [55, 27], [50, 31], [6, 31], [1, 27]]); P('#c8963e', [[28, 3], [53, 27], [49, 30], [7, 30], [3, 27]]); P('#ecc868', [[28, 3], [28, 30], [7, 30], [3, 27]]); P('#fbe59a', [[27, 4], [12, 24], [5, 27]]); P('#96662e', [[29, 4], [53, 27], [49, 30], [41, 30]]);
    for (let i = 0; i < 22; i++) { const t = (i % 11) / 10, y = 9 + (i > 10 ? 12 : 4) + (i % 3); R(i % 2 ? '#a8783a' : '#ffeaa8', 28 + (t - 0.5) * (y - 3) * 1.8, y, 1, 4); }
  });
  // the grain store: the farmers' target
  canvasTex(S, 'camp_store', 48, 56, p => {
    const { P, R, E } = p; E('#1c1236', 26, 51, 21, 4, 0.4);
    E(LINE, 24, 38, 18, 15); R(LINE, 8, 20, 32, 20); E('#d8a470', 24, 38, 17, 14); R('#d8a470', 9, 20, 30, 20); E('#f0ca92', 17, 36, 9, 13); R('#f0ca92', 10, 20, 11, 18); R('#a87250', 34, 20, 5, 20); E('#a87250', 35, 38, 5, 11); E('#f8dca8', 14, 34, 3, 9);
    for (let i = 0; i < 6; i++) { P('#a03a24', [[9 + i * 5, 26], [14 + i * 5, 26], [11.5 + i * 5, 22]]); } R('#a03a24', 9, 28, 30, 1);
    E(LINE, 24, 38, 7.4, 7.4); E('#4a2a30', 24, 38, 6.4, 6.4); E('#e8b83e', 24, 42, 5.4, 3); E('#ffe48a', 23, 41, 3.4, 1.6);
    P(LINE, [[24, 0], [45, 20], [42, 24], [6, 24], [3, 20]]); P('#c8963e', [[24, 2], [43, 20], [41, 23], [7, 23], [5, 20]]); P('#ecc868', [[24, 2], [24, 23], [7, 23], [5, 20]]); P('#fbe59a', [[23, 3], [12, 17], [7, 20]]); P('#96662e', [[25, 3], [43, 20], [41, 23], [34, 23]]);
    for (let i = 0; i < 9; i++) R('#a8783a', 10 + i * 3.4, 17 + (i % 3), 1, 4);
  });
  // the hearth: the hunters' target. The flames are drawn on top.
  canvasTex(S, 'camp_hearth', 44, 20, p => {
    const { E, R } = p; E('#1c1236', 22, 11, 21, 8, 0.35); E('#4a3038', 22, 10, 17, 7); E('#ff9a3a', 22, 10, 11, 4.4, 0.55);
    for (let i = 0; i < 13; i++) { const a = i / 13 * 6.28, x = 22 + Math.cos(a) * 17, y = 10 + Math.sin(a) * 6.6; E(LINE, x, y, 4.2, 3.4); E('#80686e', x, y, 3.3, 2.6); E(Math.sin(a) < 0 ? '#ffba78' : '#b8a09a', x - 0.5, y - 0.9, 2, 1.1); }
    R(LINE, 13, 9, 18, 4); R('#6a4030', 14, 10, 16, 2); R('#ffb04a', 17, 10, 4, 1); R('#ff7a3a', 24, 11, 4, 1);
  });
  for (let f = 0; f < 4; f++) canvasTex(S, 'camp_flame_' + f, 22, 32, p => {
    const { P, E } = p, w = [0, 2, -1, -2][f], h = [2, 0, 4, 1][f];
    P('#e8482a', [[11 + w, h], [16, 11], [20, 21], [17, 30], [5, 30], [2, 21], [6, 14 - h]]); P('#ff8a2e', [[11 - w, h + 7], [15, 16], [17, 23], [15, 30], [7, 30], [5, 22], [8, 17]]); P('#ffd24a', [[11 + w * 0.6, h + 13], [14, 21], [14, 29], [8, 29], [7, 23]]); E('#fff6c8', 11, 27, 2.6, 3);
    P('#ff8a2e', [[3 + f, 9 - h], [5 + f, 12], [2 + f, 12]]);
  });
  // drying rack with hides
  canvasTex(S, 'camp_rack', 36, 28, p => {
    const { R, P, E } = p; E('#1c1236', 19, 25, 17, 3, 0.35); for (const x of [3, 31]) { R(LINE, x - 1, 1, 4, 25); R('#8a5a38', x, 2, 2, 23); R('#c08a54', x, 2, 1, 23); } R(LINE, 1, 4, 34, 4); R('#a06c42', 1, 5, 34, 2); R('#d09c62', 1, 5, 34, 1);
    P(LINE, [[7, 6], [18, 6], [17, 20], [13, 17], [9, 21]]); P('#c08858', [[8, 7], [17, 7], [16, 18], [13, 15], [10, 19]]); P('#e0ae78', [[8, 7], [11, 7], [11, 16], [10, 18]]); P(LINE, [[20, 6], [30, 6], [29, 18], [25, 15], [21, 19]]); P('#8a5444', [[21, 7], [29, 7], [28, 16], [25, 13], [22, 17]]); P('#ae7058', [[21, 7], [24, 7], [23, 15]]);
  });
  // oaks: leaves in lit clumps
  const oak = (key, col, seed) => canvasTex(S, key, 74, 82, p => {
    const { E, R, P } = p, r = rng(seed); E('#1c1236', 40, 76, 30, 5, 0.35);
    P(LINE, [[31, 40], [43, 40], [44, 68], [50, 78], [25, 78], [31, 68]]); P('#6a4438', [[32, 40], [42, 40], [43, 68], [47, 77], [28, 77], [32, 68]]); P('#a06e4e', [[32, 40], [36, 40], [36, 70], [31, 76], [33, 66]]); R('#4a2e34', 39, 50, 1, 18);
    const B = [[37, 26, 25, 21], [18, 34, 16, 13], [56, 34, 16, 13], [28, 16, 17, 13], [48, 17, 17, 14], [37, 42, 20, 10]];
    for (const [x, y, a, b] of B) E(LINE, x, y, a + 1.4, b + 1.4); for (const [x, y, a, b] of B) E(sh(col, -1.2), x, y, a, b); for (const [x, y, a, b] of B) E(sh(col, -0.3), x - 2, y - 3, a * 0.84, b * 0.78); for (const [x, y, a, b] of B) E(sh(col, 0.5), x - a * 0.26, y - b * 0.36, a * 0.52, b * 0.44);
    for (let i = 0; i < 120; i++) { const q = B[i % 6], t = r() * 6.28, m = Math.sqrt(r()) * 0.9, x = q[0] + Math.cos(t) * q[2] * m, y = q[1] + Math.sin(t) * q[3] * m, up = -(Math.cos(t) + Math.sin(t)) * m; R(sh(col, up > 0.3 ? 1.6 : up > -0.3 ? 0.4 : -1.7), x, y, 3, 1); R(sh(col, up > 0.3 ? 1.9 : up > -0.3 ? 0.1 : -1.4), x + 1, y - 1, 2, 1); }
  });
  oak('camp_oak', '#5c8a48', 5); oak('camp_oak2', '#a8924a', 9);
  canvasTex(S, 'camp_bush', 34, 24, p => { const { E, R } = p, r = rng(4); E('#1c1236', 18, 20, 15, 3.4, 0.35); const B = [[10, 14, 9, 7], [23, 14, 9, 7], [17, 10, 11, 8]]; for (const [x, y, a, b] of B) E(LINE, x, y, a + 1.2, b + 1.2); for (const [x, y, a, b] of B) E('#3c6640', x, y, a, b); for (const [x, y, a, b] of B) E('#639048', x - 2, y - 2, a * 0.7, b * 0.6); for (let i = 0; i < 13; i++) { R('#a8cc6a', 6 + r() * 18, 4 + r() * 10, 2, 1); } for (let i = 0; i < 7; i++) { const x = 6 + r() * 22, y = 7 + r() * 10; R('#7a1f38', x, y, 2, 2); R('#ff7a8a', x, y); } });
  canvasTex(S, 'camp_rock', 40, 30, p => { const { P, R, E } = p; E('#1c1236', 22, 26, 18, 4, 0.4); P(LINE, [[4, 26], [2, 15], [9, 4], [22, 0], [34, 7], [39, 20], [35, 28]]); P('#66474a', [[5, 25], [3, 15], [10, 5], [22, 1], [33, 8], [38, 20], [34, 27]]); P('#a2775f', [[5, 24], [3, 15], [10, 5], [22, 1], [28, 6], [22, 13], [20, 26]]); P('#dcb080', [[4, 15], [10, 5], [22, 1], [26, 5], [15, 9]]); R('#a03a24', 9, 13, 7, 2); R('#a03a24', 8, 11, 2, 2); R('#a03a24', 9, 15, 1, 4); R('#a03a24', 14, 15, 1, 4); R('#a03a24', 6, 9, 2, 1); });
  canvasTex(S, 'camp_reeds', 20, 26, p => { const { R } = p; for (let i = 0; i < 8; i++) { const x = 2 + i * 2.1, h = 12 + (i * 7) % 11; R('#2c4a3a', x + 1, 25 - h, 1, h); R('#7ba653', x, 25 - h + 2, 1, h - 2); if (i % 3 === 0) { R('#5a3428', x, 24 - h, 2, 5); R('#a06a48', x, 24 - h, 1, 4); } } });
  canvasTex(S, 'camp_wheat', 48, 20, p => { const { R } = p, r = rng(8); for (let j = 0; j < 3; j++) for (let i = 0; i < 24; i++) { const x = i * 2 + (j % 2), h = 10 + r() * 3, y = 13 + j * 3; R('#a8782e', x, y - h * 0.6, 1, h * 0.6); R(j === 2 ? '#f4cc5a' : '#d8a83e', x, y - h, 1, 5); R('#fff0a0', x, y - h, 1, 1 + (i % 2)); } });
  canvasTex(S, 'camp_bridge', 56, 26, p => {
    const { R } = p; p.A('#0e1c38', 0.4, 4, 21, 48, 5);
    for (let i = 0; i < 9; i++) { const x = 3 + i * 5.6, y = 3 + Math.abs(i - 4) * 0.4; R(LINE, x - 1, y - 1, 7, 20); R('#9a6a44', x, y, 5, 18); R('#cf9c66', x, y, 2, 18); R('#ecc48c', x, y, 5, 1); R('#5e3c30', x + 2, y + 6 + (i * 5) % 8, 2, 1); }
    for (const y of [1, 20]) { R(LINE, 0, y - 1, 56, 5); R('#7a4e38', 0, y, 56, 3); R('#c08a5a', 0, y, 56, 1); } for (const x of [1, 51]) for (const y of [0, 19]) { R(LINE, x, y - 1, 4, 7); R('#d8b078', x + 1, y, 2, 5); }
  });
  canvasTex(S, 'camp_step', 16, 11, p => { const { E } = p; E('#0e1c38', 8, 7, 8, 4, 0.5); E(LINE, 8, 5, 7.6, 4.6); E('#80686e', 8, 5.4, 6.6, 3.6); E('#d8c4b0', 7, 4, 5, 2.2); });
  // wild cattle, running: four frames
  for (let f = 0; f < 4; f++) canvasTex(S, 'camp_bull_' + f, 52, 38, p => {
    const { R, E, P } = p, a = [0, 1, 0, -1][f], L = [[13, 5 * a], [18, -4 * a], [32, 5 * a], [36, -5 * a]], up = f % 2 ? 1 : 0;
    E('#1c1236', 26, 35, 20, 3, 0.4);
    for (const [x, k] of L) { P(LINE, [[x - 1, 22], [x + 5, 22], [x + k + 4, 35], [x + k - 1, 35]]); P('#4a2c2c', [[x, 22], [x + 4, 22], [x + k + 3, 33], [x + k, 33]]); }
    P(LINE, [[5, 15 - up], [2, 26], [4, 26], [8, 18]]);
    E(LINE, 22, 18 - up, 16.4, 9.8); E(LINE, 33, 14 - up, 11, 10.6); E('#5e382e', 22, 18 - up, 15.2, 8.6); E('#5e382e', 33, 14 - up, 9.8, 9.4); E('#8a5640', 20, 14 - up, 12, 4.4); E('#8a5640', 32, 9 - up, 7, 4); E('#c08860', 31, 7 - up, 5, 1.6); R('#c08860', 10, 11 - up, 16, 1);
    P(LINE, [[37, 10 - up], [46, 13 - up], [50, 22 - up], [45, 25 - up], [37, 20 - up]]); P('#4a2c2c', [[38, 11 - up], [45, 14 - up], [49, 22 - up], [45, 24 - up], [38, 19 - up]]); R('#e8d0b0', 46, 21 - up, 3, 3); R('#ffffff', 43, 15 - up, 2, 1); R(LINE, 44, 15 - up, 1, 2);
    P(LINE, [[40, 12 - up], [44, 4 - up], [51, 2 - up], [47, 7 - up], [44, 14 - up]]); P('#fff0cc', [[41, 11 - up], [45, 5 - up], [50, 3 - up], [46, 7 - up], [43, 13 - up]]);
  });
  // leaves close to the eye, in the corners
  canvasTex(S, 'camp_near', 70, 44, p => { const { P, R } = p, r = rng(3); for (let i = 0; i < 17; i++) { const x = -4 + r() * 46, l = 17 + r() * 25, k = (r() - 0.3) * 22, w = 3 + r() * 3; P('#120a24', [[x - 1, 44], [x + k, 43 - l], [x + w + 1, 44]]); P(['#1f3034', '#263c38', '#2e4a3c'][i % 3], [[x, 44], [x + k, 45 - l], [x + w, 44]]); } });
  canvasTex(S, 'camp_glow', 120, 80, p => { for (let i = 10; i > 0; i--) p.E('#ffb45a', 60, 40, i * 6, i * 4, 0.045); });
  canvasTex(S, 'camp_target', 64, 26, p => { const { E, c } = p; E('#fff2b0', 32, 13, 31, 12); c.globalCompositeOperation = 'destination-out'; E('#000', 32, 13, 28.6, 10.2); c.globalCompositeOperation = 'source-over'; });
  // the people of the two camps
  const men = { skin: 'brown', legs: '#6b4630' };
  makePerson(S, 'camp_h0', { ...men, tunic: '#a0643a', hat: 'band', hatCol: '#d8482e', item: 'staff', beard: '#2a1c18' }); makePerson(S, 'camp_h1', { skin: 'tan', tunic: '#c08a54', hat: 'none', hair: '#3a2418', tresses: '#3a2418', legs: '#7a5236' }); makePerson(S, 'camp_h2', { ...men, tunic: '#8a5434', kid: true, hair: '#2a1c18' });
  makePerson(S, 'camp_f0', { skin: 'tan', robe: '#e8dcc0', sash: '#a03a24', hat: 'band', hatCol: '#a03a24', beard: '#3a2418' }); makePerson(S, 'camp_f1', { skin: 'brown', robe: '#3f7f96', sash: '#ffd968', hair: '#241818', tresses: '#241818' }); makePerson(S, 'camp_f2', { skin: 'tan', tunic: '#d8a43e', kid: true, hair: '#3a2418', legs: '#7a5236' });
}

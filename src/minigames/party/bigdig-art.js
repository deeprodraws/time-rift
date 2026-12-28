// The Big Dig (chapter 19): a cutaway of the hill in Panama, about 1910. The place, the steam
// shovels, the crates.
//
// The earth is four pictures of the same layers of rock: the front (what you dig), its lit edge,
// a shade, and the dark wall at the back of a tunnel. bigdig.js rubs small round holes out of the
// first three, each a little shifted, and that alone gives a tunnel a bright floor and a dark roof.
import { canvasTex, sh, mixc, rgb, rng, LINE } from '../../fight/paint.js';

export const CELL = 6, GW = 80, GH = 25, Y0 = 94, EY = 84, EHI = 186;     // the soil grid (80 x 25 cells from y 94), and where the earth pictures start
export const BED = 142, WATER = 128, HALFCUT = r => 84 - 9 * (r >> 1);     // the canal bed, the water line, half the width of the cut in row r
export const CUTROWS = 8, CW = 104, CH = 36;                              // rows in the way of a ship; the size of a crate
export const TEAM = ['#e0404c', '#46b060', '#4f86ec', '#f6b830'];
export const FW = 66, FH = 48, CX = 27, FEET = 44;                        // one picture of a steam shovel, and where it stands

// The ground before anybody digs: a dry canal bed left and right, and a hill with steps between.
export const surf0 = x => { const d = Math.min(x, 479 - x); return d < 92 ? BED : d < 112 ? 130 : d < 132 ? 118 : 104 + Math.round(2 * Math.sin(x / 17) + 1.6 * Math.sin(x / 7)); };

const hash = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const noise = (x, y, s) => { x /= s; y /= s; const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v; };
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const pack = (h, a = 255) => { const [r, g, b] = rgb(h); return (a << 24 | b << 16 | g << 8 | r) >>> 0; };

// ---------- the layers of rock: dark to light ----------
const ROCK = [
  ['#a83a3c', '#c64c40', '#dc6646', '#ec8454'],      // red clay
  ['#c87a34', '#e09a42', '#f0b655', '#fbd078'],      // golden sand
  ['#8a2f52', '#a83e5c', '#c25468', '#d87078'],      // wine-red clay
  ['#1f6a72', '#2c868a', '#43a29c', '#6cbcae'],      // blue-green shale
  ['#c06a5e', '#d88870', '#eaa686', '#f6c4a0'],      // pink sandstone
  ['#4a3c8e', '#5f50a8', '#7a6ac2', '#9a8cd8'],      // violet slate
  ['#24306e', '#2f4288', '#40589e', '#5a78b8'],      // deep blue rock
];
const EDGE = [122, 143, 160, 185, 205, 228, 999];
export function layerAt(x, y) {
  const s = y + 9 * Math.sin(x / 66 + 0.8) + 4 * Math.sin(x / 21) + (x > 318 - (y - 140) * 0.5 ? 9 : 0) + (x < 120 + (y - 140) * 0.35 ? -7 : 0) + noise(x, y, 9) * 5;
  let k = 0; while (s > EDGE[k]) k++;
  return [k, s];
}
export const dirtCol = (x, y) => parseInt(ROCK[layerAt(x, y)[0]][2 + (x & 1)].slice(1), 16);

export function earthTex(S) {
  if (S.textures.exists('bd_front')) return;
  const W = 480, H = EHI, F = new Uint32Array(W * H), L = new Uint32Array(W * H), B = new Uint32Array(W * H), D = new Uint32Array(W * H);
  const fr = ROCK.map(r => r.map(c => pack(c))), li = ROCK.map(r => r.map(c => pack(mixc(c, '#fff0b8', 0.5)))), ba = ROCK.map(r => r.map(c => pack(mixc(c, '#1e1244', 0.62)))), seam = ROCK.map(r => pack(mixc(r[0], '#2a1440', 0.45))), loam = ['#4a2a3c', '#5e3640', '#744648'].map(c => pack(c)), dark = pack('#120828', 135);
  const tops = Array.from({ length: W }, (_, x) => surf0(x));
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const wy = y + EY, deep = wy - tops[x]; if (deep < 0) continue;
    const i = y * W + x, [k, s] = layerAt(x, wy), n = noise(x, wy * 2.1, 11) * 0.55 + noise(x + 90, wy, 4) * 0.45, lam = Math.sin(s * 1.15 + noise(x, wy, 20) * 5) * 0.16;
    const v = clamp(Math.floor((n + lam) * 4.4 - 0.2), 0, 3), edge = k && s - EDGE[k - 1] < 1.3;
    F[i] = edge ? seam[k] : fr[k][v]; L[i] = li[k][Math.min(3, v + 1)]; B[i] = ba[k][noise(x, wy * 1.5, 7) > 0.55 ? Math.min(3, v + 1) : v]; D[i] = dark;
    if (deep < 5 + noise(x, 4, 6) * 5) F[i] = loam[Math.floor(n * 2.99)];
  }
  const put = (key, px, more) => canvasTex(S, key, W, H, p => { const im = p.c.getImageData(0, 0, W, H); new Uint32Array(im.data.buffer).set(px); p.c.putImageData(im, 0, 0); if (more) more(p); });
  put('bd_back', B, p => ribs(p)); put('bd_shade', D); put('bd_rim', L); put('bd_front', F, p => { buried(p); turf(p, tops); });
}
// Old timber and rock lines on the wall at the back of the tunnels.
function ribs(p) {
  const r = rng(5), { R, E } = p, wood = ['#24143c', '#5c3a5c', '#7c5468'];
  for (const [x, y, w] of [[84, 88, 34], [128, 76, 40], [178, 98, 36], [228, 78, 44], [296, 92, 38], [340, 72, 36], [380, 96, 40], [430, 80, 34], [20, 86, 36], [60, 130, 40], [140, 126, 44], [204, 132, 36], [262, 126, 40], [320, 132, 44], [390, 134, 36], [438, 128, 36], [10, 126, 30], [160, 48, 40], [220, 42, 44], [290, 46, 40]]) {      // old props that hold up the roof
    for (const a of [0, w - 4]) { R(wood[0], x + a - 1, y, 6, 32); R(wood[1], x + a, y, 4, 32); R(wood[2], x + a, y, 1, 32); } R(wood[0], x - 4, y - 1, w + 8, 7); R(wood[1], x - 3, y, w + 6, 5); R(wood[2], x - 3, y, w + 6, 1); R('#a890b8', x + 1, y + 2); R('#a890b8', x + w - 3, y + 2);
  }
  for (let i = 0; i < 46; i++) { const x = r() * 474, y = 60 + r() * 120, q = 1.5 + r() * 3; E('#1a0e34', x + 1, y + 1, q, q * 0.7); E('#6a5488', x, y, q, q * 0.7); E('#8c74a4', x - 0.6, y - 0.6, q * 0.5, q * 0.35); }
  for (let i = 0; i < 26; i++) { const x = r() * 474, y = 74 + r() * 106, c = ['#5ad8d0', '#e88ad0', '#ffd060'][i % 3]; R(c, x, y, 1, 3); R(c, x - 1, y + 1, 3, 1); }
  for (let i = 0; i < 80; i++) { const x = r() * 470, y = 64 + r() * 116; p.A('#0e0720', 0.45, x, y, 5 + r() * 9, 1); p.A('#c8a8f0', 0.1, x, y + 1, 4 + r() * 6, 1); }
}
function turf(p, tops) {
  const { R } = p;
  for (let x = 0; x < 480; x++) {
    const y = tops[x] - EY, bed = tops[x] === BED, h = hash(x, 3);
    if (bed) { R(h > 0.6 ? '#cfc4d8' : '#a89cb8', x, y, 1, 2); R('#7a6c90', x, y + 2, 1, 2); if (x % 7 < 4) R('#5a3040', x, y + 1, 1, 2); R('#eef0ff', x, y, 1, 1); continue; }      // a railway on the dry bed
    R('#1f5a44', x, y, 1, 5 + h * 3); R('#3a8a4a', x, y, 1, 3 + h * 2); R('#7cc24e', x, y, 1, 2); R('#c8e86a', x, y, 1, 1); if (h > 0.55) R('#5cae4c', x, y - 1 - h * 2, 1, 3);
    if (x && tops[x - 1] > tops[x] + 5) R('#e8a060', x, y + 4, 1, tops[x - 1] - tops[x] - 4); if (x < 479 && tops[x + 1] > tops[x] + 5) R('#5a2440', x, y + 4, 1, tops[x + 1] - tops[x] - 4);
  }
  const r = rng(12);      // roots hang down from the grass
  for (let i = 0; i < 30; i++) { let x = 96 + r() * 288, y = tops[Math.floor(x)] - EY + 4; for (let k = 0, n = 8 + r() * 14; k < n; k++) { R(k < 5 ? '#f0c890' : '#c89068', x, y, 1, 1); y++; x += r() < 0.4 ? (r() < 0.5 ? -1 : 1) : 0; } }
}
// Things that slept in the earth: shells, bones of a sea beast, crystals, gold, stones.
function buried(p) {
  const { R, E, P } = p, r = rng(31);
  for (let i = 0; i < 74; i++) {                                         // stones, lit from the left
    const x = r() * 480, y = 66 + r() * 116, w = 2.5 + r() * 5, h = w * (0.55 + r() * 0.25), c = ROCK[layerAt(x, y + EY)[0]];
    E(mixc(c[0], '#2a1440', 0.5), x + 1, y + 1, w, h); E(c[0], x, y, w, h); E(c[3], x - 0.8, y - 0.8, w * 0.72, h * 0.66); E(mixc(c[3], '#ffffff', 0.35), x - 1.4, y - 1.2, w * 0.35, h * 0.3);
  }
  const ammon = (x, y, q) => { E('#3a1c40', x + 1, y + 1, q + 1, q + 1); E('#f8dca8', x, y, q, q); for (let a = 0; a < 26; a++) { const t = a * 0.52, d = q * (1 - a / 27); R(a % 2 ? '#a86a58' : '#c88a64', x + Math.cos(t) * d * 0.94, y + Math.sin(t) * d * 0.94, 2, 2); } E('#a86a58', x, y, 1.4, 1.4); };
  ammon(286, 98, 9); ammon(28, 128, 7); ammon(446, 100, 6); ammon(208, 148, 6);
  const bones = (x, y, s) => {                                           // a long sea beast: skull, backbone, ribs, tail
    const b = '#fff0cc', d = '#b08a90', put = (a, q, w, h) => { R('#2a1440', x + a * s + 1, y + q + 1, w, h); R(b, x + a * s, y + q, w, h); };
    for (let k = 0; k < 26; k++) { const q = Math.round(2.4 * Math.sin(k / 5)); put(k * 2.6, q, 2, 2); if (k > 2 && k < 17) for (let j = 2; j < 9 - Math.abs(k - 9) * 0.6; j++) { if (k % 2) R(j > 6 ? d : b, x + (k * 2.6 - j * 0.25) * s, y + q + j, 1, 1); } }
    P(b, [[x - 2 * s, y - 3], [x - 9 * s, y - 4], [x - 20 * s, y + 1], [x - 9 * s, y + 3], [x - 2 * s, y + 4]]); R('#2a1440', x - 8 * s, y - 2, 2, 2); for (let k = 0; k < 4; k++) R('#2a1440', x - (11 + k * 2) * s, y + 1, 1, 1);
    P(b, [[x + 66 * s, y], [x + 75 * s, y - 5], [x + 72 * s, y + 1], [x + 75 * s, y + 6]]);
  };
  bones(120, 114, 1); bones(392, 146, -1);
  for (const [x, y, c] of [[24, 170, '#7af0e0'], [262, 172, '#ff9ae0'], [452, 168, '#7af0e0'], [352, 162, '#c0a0ff'], [108, 168, '#ff9ae0']]) for (const [a, h] of [[-5, 7], [0, 12], [5, 8], [9, 5]]) {      // crystals
    P(LINE, [[x + a - 3, y + 1], [x + a - 2, y - h + 1], [x + a, y - h - 3], [x + a + 3, y - h + 1], [x + a + 3, y + 1]]); P(c, [[x + a - 2, y], [x + a - 1, y - h + 2], [x + a, y - h - 1], [x + a + 2, y - h + 2], [x + a + 2, y]]); R('#ffffff', x + a - 1, y - h + 2, 1, h - 3);
  }
  for (const [x, y] of [[176, 82], [330, 118], [62, 108], [420, 130], [250, 134], [150, 160]]) { let a = x, b = y; for (let k = 0; k < 16; k++) { R('#8a4a2c', a, b + 1, 3, 1); R('#ffd84e', a, b, 3, 1); if (k % 4 === 0) R('#fffbd0', a, b - 1, 1, 1); a += 2; b += r() < 0.5 ? (r() < 0.5 ? -1 : 1) : 0; } }      // gold
}

// ---------- the small round holes, three shapes ----------
export function holeTex(S) { for (let i = 0; i < 3; i++) canvasTex(S, 'bd_hole' + i, 10, 10, p => { p.R('#ffffff', 2, 2, 6, 6); p.E('#ffffff', 5, 5, 4.6, 4.6); const r = rng(40 + i); for (let k = 0; k < 7; k++) p.R('#ffffff', r() < 0.5 ? 1 : 7, 1 + r() * 7, 2, 2); }); canvasTex(S, 'bd_block', 8, 8, p => p.R('#ffffff', 0, 0, 8, 8)); }

// ---------- the sky and the jungle far away: morning, noon, evening ----------
const DAY = [
  { sky: ['#5a86c8', '#8fb4dc', '#c8d0dc', '#fcd8b4', '#ffe9b0'], sun: [96, 88, '#fffbe0', '#fff0b0'], hills: ['#a8b8d0', '#7aa8b0', '#4a9088', '#2a7060'], lit: '#ffe6a8', cloud: ['#f4c8c0', '#fff4e0'] },
  { sky: ['#2f8ae0', '#4fa6ec', '#7ac4f4', '#a8dcf4', '#d4f0ec'], sun: [250, 60, '#ffffff', '#fffbd8'], hills: ['#9accd8', '#62b0a8', '#38966c', '#1f7450'], lit: '#d8f08a', cloud: ['#c4def0', '#ffffff'] },
  { sky: ['#5a3a94', '#a04a98', '#e0608a', '#ff8e66', '#ffc860'], sun: [392, 100, '#fff6c0', '#ffc070'], hills: ['#c0709c', '#8a5090', '#5a3f80', '#3a2f68'], lit: '#ffa878', cloud: ['#c85a90', '#ffb084'] },
];
export function skyTex(S, i) {
  return canvasTex(S, 'bd_sky' + i, 480, 152, (p, W) => {
    const { R, E, P } = p, d = DAY[i], C = d.sky, r = rng(9);
    for (let y = 0; y < 130; y++) { const q = clamp((y - 30) / 86 * 4, 0, 3.99), k = Math.floor(q); R(mixc(C[k], C[k + 1], Math.round((q - k) * 5) / 5), 0, y, W, 1); }
    const [sx, sy, s0, s1] = d.sun; E(s1, sx, sy, 34, 31, 0.18); E(s1, sx, sy, 23, 21, 0.3); E(s0, sx, sy, 12, 12);
    for (const [x, y, w] of [[60, 60, 46], [174, 72, 34], [330, 58, 52], [438, 76, 40], [250, 84, 26]]) { E(d.cloud[0], x, y + 2, w / 2, 4); E(d.cloud[1], x - 4, y, w / 2.6, 3.6); E(d.cloud[1], x + w * 0.16, y - 3, w / 5, 4); E(d.cloud[1], x - w * 0.18, y - 2, w / 6, 3.4); }
    d.hills.forEach((c, k) => {                                           // ridge behind ridge, the last one with the round heads of trees
      const top = x => [92 + 10 * Math.sin(x / 47 + 1) + 5 * Math.sin(x / 17), 104 + 7 * Math.sin(x / 38 + 3) + 3 * Math.sin(x / 13), 114 + 5 * Math.sin(x / 29) + 2 * Math.sin(x / 8), 124 + 3 * Math.sin(x / 21 + 2)][k];
      if (k < 2) for (let x = 0; x < W; x++) { const t = Math.round(top(x)); R(c, x, t, 1, 152 - t); if (top(x) < top(x - 1)) R(mixc(c, d.lit, 0.4), x, t, 1, 2); }
      else { for (let x = 0; x < W; x += 5 + r() * 5) { const t = top(x), q = 5 + r() * 5; E(sh(c, -0.6), x + 1, t + 2, q, q * 0.8); E(c, x, t, q, q * 0.8); E(mixc(c, d.lit, 0.35), x - 1.5, t - 1.8, q * 0.55, q * 0.38); if (r() < 0.3) { R(sh(c, -1), x, t - 9, 1, 9); for (const [a, b] of [[-5, 1], [-3, -1], [3, -1], [5, 1], [0, -2]]) { R(sh(c, -0.4), x + Math.min(0, a), t - 10 + b, Math.abs(a) + 1, 1); } } } R(c, 0, top(0) + 8, W, 152); }
      if (k < 3) for (let x = 0; x < W; x += 3) p.A(d.cloud[1], 0.16, x, top(x) + 11, 3, 5);
    });
    for (let x = 0; x < W; x++) if (hash(x, 8) > 0.35) { const h = hash(x, 9) * 9; R(hash(x, 4) > 0.5 ? sh(d.hills[3], -0.5) : mixc(d.hills[3], d.lit, 0.25), x, 138 - h, 1, h + 8); }
  });
}

// ---------- the steam shovel: five ways to point, two frames each ----------
export function digTex(S, i) {
  const key = 'bd_dig' + i; if (S.textures.exists(key)) return key;
  canvasTex(S, key, FW * 5, FH * 2, p => {
    for (let a = 0; a < 5; a++) for (let f = 0; f < 2; f++) { p.c.save(); p.c.translate(a * FW, f * FH); shovel(p, TEAM[i], a, f); p.c.restore(); }
  });
  const t = S.textures.get(key); for (let a = 0; a < 5; a++) for (let f = 0; f < 2; f++) t.add(a * 2 + f, 0, a * FW, f * FH, FW, FH);
  return key;
}
function shovel(p, col, a, f) {
  const { R, E, P } = p, x = CX, y = FEET, lo = sh(col, -1.1), hi = mixc(col, '#fff2c0', 0.5), F = f ? 1 : 0;
  // tracks
  P(LINE, [[x - 15, y - 7], [x - 12, y - 10], [x + 12, y - 10], [x + 15, y - 7], [x + 15, y - 3], [x + 12, y], [x - 12, y], [x - 15, y - 3]]); P('#6a6480', [[x - 14, y - 7], [x - 11, y - 9], [x + 11, y - 9], [x + 14, y - 7], [x + 14, y - 3], [x + 11, y - 1], [x - 11, y - 1], [x - 14, y - 3]]); R('#2c2440', x - 11, y - 7, 22, 4);
  for (let k = 0; k < 7; k++) { R('#b8b4cc', x - 13 + k * 4 + F * 2, y - 9, 2, 1); R('#3a3450', x - 13 + k * 4 + (1 - F) * 2, y - 2, 2, 1); } for (const w of [-9, -3, 3, 9]) { E('#b8b4cc', x + w, y - 5, 2.4, 2.4); E('#5a5474', x + w, y - 5, 1, 1); }
  // boiler house, chimney, and the open cab in front
  R(LINE, x - 15, y - 22, 14, 13); R(col, x - 14, y - 21, 12, 11); R(hi, x - 14, y - 21, 12, 2); R(lo, x - 14, y - 13, 12, 3); for (let k = 0; k < 3; k++) R(lo, x - 12 + k * 4, y - 18, 2, 4); R(hi, x - 14, y - 19, 1, 6);
  R(LINE, x - 13, y - 27, 6, 6); R('#5a5474', x - 12, y - 26, 4, 5); R('#9a94b4', x - 12, y - 26, 1, 5); R('#ffd75e', x - 12, y - 24, 4, 1); R(LINE, x - 14, y - 29, 8, 3); R('#8a84a4', x - 13, y - 28, 6, 1);
  R(LINE, x - 2, y - 18, 14, 9); R(col, x - 1, y - 17, 12, 7); R(hi, x - 1, y - 17, 12, 1); R(lo, x - 1, y - 12, 12, 2); R('#ffe98a', x + 7, y - 15, 3, 3); R('#fffbe0', x + 7, y - 15, 1, 1);
  // boom and bucket
  const g = [-90, -45, 0, 45, 90][a] + (F ? 9 : -7), q = g * Math.PI / 180, c = Math.cos(q), s = Math.sin(q), px = x + 11, py = y - 13, T = (u, v) => [px + u * c - v * s, py + u * s + v * c], poly = (co, pts) => P(co, pts.map(z => T(...z)));
  poly(LINE, [[-2, -3], [13, -2.5], [13, 2.5], [-2, 3]]); poly('#ffd75e', [[-1, -1.8], [13, -1.4], [13, 1.4], [-1, 1.8]]); poly('#b87a2c', [[-1, 0.5], [13, 0.4], [13, 1.4], [-1, 1.8]]); E(LINE, px, py, 3.4, 3.4); E('#d8d4e8', px, py, 2.2, 2.2);
  poly(LINE, [[10, -6.5], [18, -6.5], [23, -3], [23, 4], [17, 7], [10, 5]]); poly('#8a84a4', [[11, -5.2], [17.6, -5.2], [21, -2.4], [21, 3], [16.6, 5.8], [11, 4]]); poly('#d0cce4', [[11, -5.2], [17.6, -5.2], [21, -2.4], [11, -2.4]]);
  for (const v of [-4, 0, 4]) poly('#fffbe0', [[20, v - 1.4], [25, v], [20, v + 1.4]]);
}

// ---------- the crates and their pictures ----------
const O = LINE;
const book = (p, col) => { p.P(O, [[3, 4], [19, 2], [21, 18], [5, 21]]); p.P(col, [[4, 5], [18, 3], [20, 17], [6, 20]]); p.R('#fff4d8', 6, 19, 14, 1); };
const face = (p, skin, hair) => { const { R, E } = p; E(O, 12, 11, 7, 8); E(skin, 12, 11, 6, 7); R(hair, 7, 4, 10, 3); R(O, 9, 10, 1, 2); R(O, 14, 10, 1, 2); };
const isle = (p, pts, col = '#6cc05a') => { p.R('#2f86c8', 0, 0, 24, 24); for (let k = 0; k < 9; k++) p.R('#7ac8ec', (k * 11) % 21, (k * 7 + 2) % 23, 3, 1); p.P('#f6e0a0', pts.map(([x, y]) => [x + (x > 12 ? 1 : -1), y + (y > 12 ? 1.4 : -1)])); p.P(col, pts); };
const ICON = {
  // a ship from Europe before a barred way
  'Monroe Doctrine': p => { const { R, P, E } = p; R('#5ab0e0', 0, 0, 24, 24); R('#2f7ab8', 0, 17, 24, 7); P(O, [[2, 15], [17, 15], [14, 20], [5, 20]]); P('#a8643c', [[3, 16], [16, 16], [13, 19], [6, 19]]); R(O, 9, 3, 1, 13); P('#fff8e2', [[10, 3], [17, 8], [10, 13]]); P('#e8dcc0', [[8, 4], [3, 12], [8, 13]]); P('#ffffff', [[1, 4], [4, 1], [23, 20], [20, 23]]); P('#e03040', [[2, 4], [4, 2], [22, 20], [20, 22]]); },
  // a land with an arrow from sea to sea
  'Manifest destiny': p => { const { R, P } = p; R('#2f86c8', 0, 0, 24, 24); P('#fff0b0', [[2, 5], [9, 3], [17, 5], [23, 3], [20, 12], [17, 17], [18, 21], [11, 18], [5, 16], [2, 11]]); P('#8ac05a', [[3, 6], [9, 4], [17, 6], [21, 5], [19, 12], [16, 16], [11, 17], [5, 15], [3, 11]]); P(O, [[2, 11], [9, 5], [9, 9], [21, 9], [21, 13], [9, 13], [9, 17]]); P('#ffd040', [[4, 11], [8, 7], [8, 10], [20, 10], [20, 12], [8, 12], [8, 15]]); },
  // a gray warship by an island
  'Spanish-American War': p => { const { R, P, E } = p; R('#ffb870', 0, 0, 24, 14); R('#2f6aa8', 0, 14, 24, 10); P('#3a8a50', [[14, 14], [18, 9], [24, 7], [24, 14]]); P(O, [[0, 13], [20, 13], [17, 20], [2, 20]]); P('#a8b0c8', [[1, 14], [18, 14], [16, 19], [3, 19]]); R(O, 5, 6, 4, 8); R('#e0c060', 6, 7, 2, 7); R(O, 10, 8, 5, 6); R('#d8dcec', 11, 9, 3, 5); R(O, 14, 10, 8, 2); E('#fff0a0', 22, 10, 2, 2); R('#e03040', 1, 5, 1, 9); },
  // a ship between two walls
  'Panama Canal': p => { const { R, P } = p; R('#8ad0f0', 0, 0, 24, 24); P('#2f8a4a', [[0, 5], [6, 8], [6, 24], [0, 24]]); P('#2f8a4a', [[24, 5], [18, 8], [18, 24], [24, 24]]); R('#d8a070', 4, 10, 2, 14); R('#d8a070', 18, 10, 2, 14); R('#2f7ab8', 6, 17, 12, 7); P(O, [[7, 11], [17, 11], [15, 21], [9, 21]]); P('#e04848', [[8, 14], [16, 14], [14.4, 20], [9.6, 20]]); P('#fff8e2', [[8, 12], [16, 12], [16, 14], [8, 14]]); R(O, 10, 4, 4, 8); R('#ffd75e', 11, 5, 2, 7); },
  // a pen and a poem
  'Jose Marti': p => { const { R, P } = p; R('#e08a5a', 0, 0, 24, 24); P(O, [[2, 5], [16, 3], [18, 21], [4, 23]]); P('#fff8e2', [[3, 6], [15, 4], [17, 20], [5, 22]]); for (let k = 0; k < 5; k++) R('#8a7a9a', 6, 9 + k * 2.4, 6 + (k % 2) * 2, 1); P(O, [[22, 0], [24, 3], [13, 18], [11, 18], [12, 14]]); P('#7ae0d0', [[21.6, 2], [22.6, 3.6], [13, 16], [12.6, 14.6]]); R(O, 11, 17, 1, 3); },
  'Jose Enrique Rodo': p => { p.R('#5a4a9a', 0, 0, 24, 24); book(p, '#3aa08a'); p.P('#ffd75e', [[12, 6], [13.4, 10], [17, 10.6], [14, 13], [15, 17], [12, 14.6], [9, 17], [9.6, 13], [7, 10.6], [10.6, 10]]); },
  // round glasses and a big moustache
  'Theodore Roosevelt': p => { const { R, E } = p; R('#6ab0c8', 0, 0, 24, 24); R(O, 3, 18, 18, 6); R('#5a4a78', 4, 19, 16, 5); face(p, '#f6c49a', '#8a5434'); E(O, 9, 11, 3, 3); E('#e8f8ff', 9, 11, 2, 2); E(O, 15, 11, 3, 3); E('#e8f8ff', 15, 11, 2, 2); R('#8a5434', 8, 14, 8, 2); R('#ffffff', 10, 16, 4, 1); },
  // an old man with medals
  'Porfirio Diaz': p => { const { R } = p; R('#c85a4a', 0, 0, 24, 24); R(O, 2, 17, 20, 7); R('#2f4a7a', 3, 18, 18, 6); face(p, '#d8a070', '#f0f0f4'); R('#f8f8ff', 7, 14, 10, 2); R('#f8f8ff', 6, 15, 2, 2); R('#f8f8ff', 16, 15, 2, 2); R('#ffd75e', 3, 18, 4, 1); R('#ffd75e', 17, 18, 4, 1); R('#ffd75e', 6, 21, 2, 2); R('#ffd75e', 9, 21, 2, 2); R('#ff7a6a', 14, 21, 2, 2); },
  // a glass flask and a gear
  Cientificos: p => { const { R, P, E } = p; R('#3a5a8a', 0, 0, 24, 24); for (let a = 0; a < 8; a++) R('#ffd75e', 15 + Math.cos(a * 0.785) * 6.4, 7 + Math.sin(a * 0.785) * 6.4, 2, 2); E('#ffd75e', 16, 8, 5.6, 5.6); E('#3a5a8a', 16, 8, 2.4, 2.4); P(O, [[6, 4], [11, 4], [11, 11], [16, 21], [14, 23], [3, 23], [1, 21], [6, 11]]); P('#d8f4ff', [[7, 5], [10, 5], [10, 11], [14.6, 20.6], [13.6, 22], [3.4, 22], [2.4, 20.6], [7, 11]]); P('#5ae0a0', [[5, 16], [12, 16], [14.6, 20.6], [13.6, 22], [3.4, 22], [2.4, 20.6]]); R('#ffffff', 7, 18, 2, 2); },
  // a rider with a wide hat
  Rurales: p => { const { R, P, E } = p; R('#ffc070', 0, 0, 24, 24); P('#d8804a', [[0, 17], [8, 13], [16, 16], [24, 12], [24, 24], [0, 24]]); P(O, [[3, 13], [15, 13], [18, 8], [22, 8], [23, 12], [19, 14], [17, 18], [17, 23], [15, 23], [14, 18], [7, 18], [6, 23], [4, 23], [3, 18]]); P('#8a4a34', [[4, 14], [15, 14], [18, 9], [21, 9], [22, 11], [18, 13], [16, 17], [4, 17]]); R(O, 7, 5, 7, 9); R('#7a8a9a', 8, 7, 5, 6); E(O, 10.5, 4.6, 6.6, 2.2); E('#f8e0a0', 10.5, 4.4, 5.6, 1.4); R('#f8e0a0', 8, 1, 5, 3); R('#e03040', 8, 3, 5, 1); },
  // an island with a new flag on it
  'Puerto Rico': p => { isle(p, [[2, 13], [6, 10], [18, 10], [22, 13], [19, 18], [5, 18]]); const { R } = p; R(O, 10, 1, 1, 13); R(O, 11, 1, 11, 8); for (let k = 0; k < 6; k++) R(k % 2 ? '#fff8f0' : '#e03040', 11, 2 + k, 10, 1); R('#2f4a9a', 11, 2, 4, 3); },
  // a land with a strip torn off
  Colombia: p => { const { R, P } = p; R('#2f86c8', 0, 0, 24, 24); P('#fff0b0', [[9, 5], [16, 2], [23, 7], [23, 23], [10, 23], [8, 15]]); P('#f0b040', [[10, 6], [16, 3], [23, 8], [23, 23], [11, 23], [9, 15]]); P('#fff0b0', [[0, 8], [3, 6], [7, 9], [6, 13], [2, 12]]); P('#e05a5a', [[1, 8], [3, 7], [6, 9.4], [5, 12], [2, 11]]); for (let k = 0; k < 4; k++) R('#ffffff', 7 + (k % 2), 4 + k * 3, 1, 2); },
};
export const iconTex = (S, name) => canvasTex(S, 'bd_i_' + name, 28, 28, p => { p.R(LINE, 0, 0, 28, 28); p.R('#fff4d8', 1, 1, 26, 26); p.c.save(); p.c.translate(2, 2); p.c.beginPath(); p.c.rect(0, 0, 24, 24); p.c.clip(); (ICON[name] || ICON['Panama Canal'])(p); p.c.restore(); });

export function propTex(S) {
  holeTex(S);
  canvasTex(S, 'bd_crate', CW + 4, CH + 4, p => {
    const { R } = p; p.A('#12062a', 0.45, 3, 4, CW + 1, CH); R(LINE, 0, 0, CW + 1, CH + 1); R('#a85c30', 1, 1, CW - 1, CH - 1); for (let k = 0; k < 13; k++) { R('#d88c44', 1 + k * 8, 1, 7, CH - 1); R('#f4b468', 1 + k * 8, 1, 7, 1); R('#c0783a', 1 + k * 8 + (k * 3) % 5, 1, 1, CH - 1); }
    R(LINE, 3, 3, 98, 30); R('#fff6dc', 34, 4, 66, 28); R('#e8d4a8', 34, 30, 66, 2);
    for (const [x, y] of [[0, 0], [CW - 6, 0], [0, CH - 6], [CW - 6, CH - 6]]) { R(LINE, x, y, 7, 7); R('#8a94b8', x + 1, y + 1, 5, 5); R('#dce4f8', x + 1, y + 1, 5, 1); R('#fffbe0', x + 3, y + 3, 1, 1); }
  });
  canvasTex(S, 'bd_lid', CW + 2, 9, p => { const { R } = p; R(LINE, 0, 0, CW + 2, 9); for (let k = 0; k < 13; k++) { R('#e89c50', 1 + k * 8, 1, 7, 6); R('#ffcc80', 1 + k * 8, 1, 7, 1); } R('#8a94b8', 12, 1, 5, 7); R('#8a94b8', CW - 16, 1, 5, 7); });
  canvasTex(S, 'bd_hot', CW + 14, CH + 14, p => { p.A('#ffe060', 0.35, 0, 2, CW + 13, CH + 9); p.A('#ffe060', 0.6, 3, 4, CW + 7, CH + 5); p.R('#fff6b0', 4, 5, CW + 5, CH + 3); });
  canvasTex(S, 'bd_glow', 90, 90, p => { for (let k = 9; k > 0; k--) p.E('#ffcf7a', 45, 45, k * 5, k * 5, 0.055); });
  canvasTex(S, 'bd_note', 468, 18, p => { p.R(LINE, 1, 0, 466, 18); p.R(LINE, 0, 1, 468, 16); p.R('#fff6dc', 1, 1, 466, 16); p.R('#e0c894', 1, 15, 466, 2); });
  canvasTex(S, 'bd_lamp', 9, 16, p => { const { R } = p; R(LINE, 4, 0, 1, 5); R(LINE, 1, 4, 7, 2); R(LINE, 1, 6, 7, 8); R('#ffb040', 2, 6, 5, 7); R('#fff6c0', 3, 7, 3, 5); R('#8a84a4', 1, 13, 7, 2); });
  canvasTex(S, 'bd_chunk', 5, 5, p => { p.R('#ffffff', 1, 0, 3, 5); p.R('#ffffff', 0, 1, 5, 3); p.R('#b0a0c0', 3, 3, 2, 1); p.R('#b0a0c0', 2, 4, 2, 1); });
  // small treasures
  const T = [
    ({ R, E }) => { E(O, 7, 8, 6.5, 5); E('#ffc832', 7, 8, 5.4, 4); E(O, 7, 4, 4.6, 3.6); E('#ffe070', 7, 4, 3.6, 2.6); R(O, 4, 3, 2, 2); R(O, 8, 3, 2, 2); R('#fffbd0', 5, 7, 3, 1); R(O, 0, 11, 4, 2); R(O, 10, 11, 4, 2); },
    ({ R, P }) => { P(O, [[3, 0], [11, 0], [10, 4], [14, 8], [10, 13], [4, 13], [0, 8], [4, 4]]); P('#e87a4a', [[4, 1], [10, 1], [9, 4], [13, 8], [9.6, 12], [4.4, 12], [1, 8], [5, 4]]); R('#fff0c8', 2, 7, 10, 2); for (let k = 0; k < 4; k++) R('#6a2a4a', 3 + k * 3, 7 + (k % 2), 1, 1); R('#ffb890', 4, 1, 1, 10); },
    ({ P, R }) => { P(O, [[7, 0], [14, 12], [10, 13], [7, 11], [4, 13], [0, 12]]); P('#e8f0ff', [[7, 2], [12, 11], [9, 11.6], [7, 10], [5, 11.6], [2, 11]]); R('#a8b0d0', 8, 5, 2, 5); },
    ({ E, R }) => { E(O, 7, 7, 6.6, 6.6); E('#d8dcf0', 7, 7, 5.6, 5.6); E('#a0a8c8', 7, 7, 4, 4); R('#f8faff', 5, 4, 4, 6); R('#8088a8', 6, 5, 2, 4); },
    ({ E, R }) => { for (let a = 0; a < 8; a++) R(O, 5.5 + Math.cos(a * 0.785) * 5.5, 5.5 + Math.sin(a * 0.785) * 5.5, 3, 3); E(O, 7, 7, 5.4, 5.4); E('#e0743c', 7, 7, 4.4, 4.4); E('#ffa868', 6, 6, 2.6, 2.6); E(O, 7, 7, 1.6, 1.6); },
  ];
  T.forEach((f, i) => canvasTex(S, 'bd_t' + i, 14, 14, p => f(p)));
  for (let f = 0; f < 2; f++) for (let i = 0; i < 4; i++) canvasTex(S, `bd_man${i}_${f}`, 15, 21, p => {      // a digger of the canal: straw hat, work shirt, shovel
    const { R } = p, skin = ['#7a4a34', '#a86a48', '#d89a6a', '#6a3c30'][i], shirt = ['#f4f0e8', '#5a94d0', '#e8b060', '#d86a5a'][i], leg = ['#4a5a8a', '#6a4a40', '#4a5a6a', '#3f4a78'][i], x = 4;
    R(O, x - 1, 4, 8, 5); R(O, x - 1, 8, 8, 8); R(O, x - 1, 14, 8, 7); R(skin, x + 1, 4, 5, 4); R(sh(skin, -1), x + 1, 7, 5, 1); R(O, x + 2, 5, 1, 1); R(O, x + 4, 5, 1, 1);
    R(O, x - 3, 2, 12, 3); R(O, x, 0, 6, 3); R('#f6dc92', x - 2, 3, 10, 1); R('#f6dc92', x + 1, 1, 4, 2); R('#c84a4a', x + 1, 2, 4, 1);
    R(shirt, x, 9, 6, 6); R(sh(shirt, -0.8), x + 4, 9, 2, 6); R(leg, x, 15, 2, 5); R(leg, x + 4, 15, 2, 5); R('#4a3040', x + 2, 15, 2, 1);
    if (f) { R(O, x + 6, 2, 4, 9); R(shirt, x + 7, 6, 2, 4); R(skin, x + 7, 3, 2, 3); } else { R(O, x + 6, 9, 3, 6); R(shirt, x + 6, 9, 2, 4); R(skin, x + 6, 13, 2, 1); }
    R(O, x - 3, 8, 3, 6); R(shirt, x - 2, 9, 2, 3); R(skin, x - 2, 12, 2, 1); R('#b0784a', x - 4, 7, 1, 11); R(O, x - 4, 17, 2, 4); R('#c8d0e8', x - 4, 17, 1, 3);
  });
  canvasTex(S, 'bd_train', 150, 20, p => {
    const { R, E, P } = p, wheel = (x, q) => { E(O, x, 17, q + 1, q + 1); E('#c8c0dc', x, 17, q, q); E('#5a5474', x, 17, 1, 1); };
    for (let k = 0; k < 5; k++) { const x = k * 23 + 1; P(O, [[x, 7], [x + 21, 7], [x + 19, 16], [x + 2, 16]]); P(['#5a86b8', '#b85a5a'][k % 2], [[x + 1, 8], [x + 20, 8], [x + 18, 15], [x + 3, 15]]); R('#ffffff', x + 2, 8, 17, 1); E('#e08a4a', x + 10, 7, 8, 3.4); E('#f6b060', x + 8, 6, 5, 2); wheel(x + 6, 2); wheel(x + 15, 2); R(O, x + 21, 13, 3, 1); }
    const x = 116; R(O, x, 2, 11, 13); R('#d8404a', x + 1, 3, 9, 11); R('#ffe8a0', x + 3, 5, 5, 4); R(O, x - 1, 1, 13, 2); R(O, x + 10, 6, 19, 9); R('#3a4a78', x + 11, 7, 17, 7); R('#7a90c8', x + 11, 7, 17, 2); R('#ffd75e', x + 15, 7, 1, 7); R('#ffd75e', x + 21, 7, 1, 7); R(O, x + 22, 1, 5, 6); R('#5a6a98', x + 23, 2, 3, 5); R(O, x + 14, 4, 4, 3); R('#ffd75e', x + 15, 5, 2, 2); P(O, [[x + 28, 14], [x + 33, 19], [x + 26, 19]]); wheel(x + 4, 2); wheel(x + 14, 2); wheel(x + 22, 2);
  });
  canvasTex(S, 'bd_crane', 60, 58, p => {
    const { R, P } = p, bar = (a, b, c) => { P(O, [[a[0] - 1.4, a[1] - 1.4], [a[0] + 1.4, a[1] + 1.4], [b[0] + 1.4, b[1] + 1.4], [b[0] - 1.4, b[1] - 1.4]]); P(c, [[a[0] - 0.7, a[1] - 0.7], [a[0] + 0.7, a[1] + 0.7], [b[0] + 0.7, b[1] + 0.7], [b[0] - 0.7, b[1] - 0.7]]); };
    for (let k = 0; k < 6; k++) bar([18 + k * 6, 44 - k * 7.4], [27 + k * 5.6, 40 - k * 6], '#f0b040'); bar([15, 42], [54, 4], '#ffc850'); bar([24, 42], [55, 6], '#d88a30'); bar([8, 34], [54, 3], '#8a84a4');
    R(O, 4, 34, 24, 15); R('#3f8a78', 5, 35, 22, 13); R('#7cc8a8', 5, 35, 22, 2); R('#ffe8a0', 18, 38, 6, 5); R('#2a5a58', 5, 45, 22, 3); R(O, 7, 26, 5, 9); R('#7a7494', 8, 27, 3, 8); R(O, 1, 49, 30, 9); R('#5a5474', 2, 50, 28, 7); for (let k = 0; k < 4; k++) R('#b8b4cc', 4 + k * 7, 52, 3, 3);
  });
  canvasTex(S, 'bd_hook', 16, 34, p => { p.R(O, 7, 0, 1, 22); p.P(O, [[1, 21], [14, 21], [12, 33], [3, 33]]); p.P('#c87a4a', [[2.4, 22], [12.6, 22], [11, 32], [4, 32]]); p.R('#f0a868', 3, 22, 9, 2); });
  // plants and animals
  for (let i = 0; i < 2; i++) canvasTex(S, 'bd_palm' + i, 56, 58, p => {
    const { R } = p; for (let y = 0; y < 38; y++) { const x = 27 + Math.sin(y / 15) * (i ? -5 : 5); R(O, x - 1, 57 - y, 6, 1); R(y % 5 < 1 ? '#7a4a50' : '#b87a58', x, 57 - y, 4, 1); R('#e0a878', x, 57 - y, 1, 1); }
    const cx = 29 + Math.sin(37 / 15) * (i ? -5 : 5), cy = 20; for (let a = 0; a < 9; a++) { const q = -0.35 + a / 8 * (Math.PI + 0.7), d = a % 2; for (let k = 0; k < 24; k++) { const x = cx - Math.cos(q) * k, y = cy - Math.sin(q) * k * 0.7 + k * k * 0.024; R('#123c3a', x, y + 1, 2, 5 - k / 7); R(d ? '#2f8a4c' : '#4cae50', x, y, 2, 3.6 - k / 9); R(d ? '#6cc254' : '#b8e464', x, y, 2, 1); } } p.E('#6a3a3a', cx - 2, cy + 2, 2.6, 2.6); p.E('#8a4a3a', cx + 3, cy + 3, 2.6, 2.6);
  });
  canvasTex(S, 'bd_bush', 34, 20, p => { const { E, R, P } = p; for (const [x, y, q] of [[9, 13, 8], [24, 13, 9], [16, 9, 8]]) { E('#123c3a', x, y + 1, q + 1, q * 0.85); E('#2f8a4c', x, y, q, q * 0.75); E('#5cb850', x - 1.5, y - 1.5, q * 0.6, q * 0.4); } for (const [x, y, c] of [[8, 10, '#ff5a7a'], [20, 6, '#ffd040'], [27, 12, '#ff5a7a'], [14, 14, '#ff9ae0']]) { P(c, [[x - 2, y], [x, y - 3], [x + 2, y], [x, y + 2]]); R('#fff6c0', x, y - 1); } });
  for (let f = 0; f < 2; f++) canvasTex(S, 'bd_toucan' + f, 20, 16, p => {
    const { R, E, P } = p; E(O, 8, 9, 6, 5.4); E('#2a2a48', 8, 9, 5, 4.4); E('#fff6d0', 11, 8, 2.8, 3); R('#ff5a50', 9, 11, 3, 1); E(O, 11, 5, 3.6, 3.6); E('#2a2a48', 11, 5, 2.6, 2.6); R('#7ae0f0', 11, 4, 2, 2); R(O, 12, 4, 1, 1); P(O, [[13, 2], [20, 4], [19, 9], [13, 7]]); P('#ffb020', [[13.6, 3.2], [19, 5], [13.6, 6.4]]); P('#ff6a3a', [[17, 4.4], [19.4, 5], [18.6, 8], [17, 6]]); P(O, [[4, 9], [0, 14], [3, 14], [7, 11]]);
    if (f) { P(O, [[4, 8], [2, 0], [11, 6]]); P('#4a4a78', [[5, 7.6], [3.4, 2], [9.6, 6.4]]); } else { P('#4a4a78', [[4, 8], [9, 8], [5, 12]]); }
  });
  canvasTex(S, 'bd_monkey', 16, 26, p => { const { R, E } = p; R(O, 7, 0, 3, 9); R('#a8643c', 8, 0, 1, 9); E(O, 8, 13, 4.6, 5); E('#a8643c', 8, 13, 3.6, 4); E('#e8b080', 8, 14, 2, 2.6); E(O, 8, 20, 5, 4.6); E('#a8643c', 8, 20, 4, 3.6); E('#f4c898', 8, 21, 2.8, 2.4); R(O, 6, 20, 1, 1); R(O, 9, 20, 1, 1); R(O, 7, 22, 3, 1); R(O, 1, 13, 4, 3); R('#a8643c', 1, 14, 4, 1); R(O, 11, 13, 5, 3); R('#a8643c', 11, 14, 4, 1); R(O, 2, 19, 2, 3); R(O, 12, 19, 2, 3); });
  // the finish: gates, water, the ship
  canvasTex(S, 'bd_gate', 16, 30, p => { const { R } = p; R(O, 8, 0, 8, 30); R('#7a86b0', 9, 1, 6, 29); R('#c0ccec', 9, 1, 2, 29); for (let k = 0; k < 5; k++) R('#4a5480', 9, 4 + k * 6, 6, 1); R('#2f86c8', 0, 14, 8, 16); R('#c8f0ff', 0, 14, 8, 1); R('#5ab4e4', 1, 18, 5, 1); R('#5ab4e4', 3, 23, 4, 1); });
  canvasTex(S, 'bd_water', 480, 130, p => { for (let y = 0; y < 130; y++) p.R(mixc('#4cc0e0', '#2050a8', Math.min(1, y / 90)), 0, y, 480, 1); const r = rng(6); for (let k = 0; k < 260; k++) { const y = 3 + r() * 126; p.R(mixc('#a8ecf8', '#3a7cc8', y / 130), r() * 480, y, 4 + r() * 10, 1); } p.R('#ffffff', 0, 0, 480, 1); p.R('#b8f0fc', 0, 1, 480, 1); });
  canvasTex(S, 'bd_ship', 142, 62, p => {
    const { R, P, E } = p; P(O, [[1, 36], [141, 32], [132, 56], [124, 61], [12, 61], [5, 52]]); P('#28305e', [[3, 38], [138, 34], [131, 54], [10, 54]]); P('#4a5a98', [[3, 38], [138, 34], [137, 37], [4, 41]]); P('#d83c48', [[8, 54], [131, 54], [123, 60], [13, 60]]); R('#ffd75e', 10, 45, 120, 1); for (let k = 0; k < 14; k++) { R('#ffe8a0', 14 + k * 8, 48, 2, 2); }
    R(O, 26, 24, 84, 13); R('#fffaf0', 27, 25, 82, 11); R('#d8cce0', 27, 33, 82, 3); for (let k = 0; k < 13; k++) R('#5a7ab8', 30 + k * 6, 28, 3, 3); R(O, 36, 14, 62, 11); R('#fffaf0', 37, 15, 60, 9); for (let k = 0; k < 9; k++) R('#5a7ab8', 40 + k * 6, 18, 3, 3); R('#e8a040', 35, 13, 64, 2); R(O, 88, 7, 14, 8); R('#fffaf0', 89, 8, 12, 6); R('#5a7ab8', 95, 9, 5, 3);
    for (const x of [52, 72]) { R(O, x, 0, 10, 14); R('#ffb040', x + 1, 1, 8, 12); R('#ffe08a', x + 1, 1, 2, 12); R(O, x, 0, 10, 4); R('#3a3450', x + 1, 1, 8, 2); }
    for (const [x, y] of [[18, 6], [118, 4]]) R(O, x, y, 2, 32); const C = ['#e84050', '#ffd040', '#48b8e0', '#fff8f0', '#58c070']; for (let k = 0; k < 24; k++) { const x = 19 + k * 4.2, y = 7 + 6 * Math.sin(k / 23 * Math.PI) - k * 0.08; if (Math.abs(x - 62) > 26 || true) P(C[k % 5], [[x, y - 5], [x + 3.4, y - 5], [x + 1.7, y - 1]]); }
  });
}
export function paintAll(S) { for (let i = 0; i < 3; i++) skyTex(S, i); propTex(S); earthTex(S); for (let i = 0; i < 4; i++) digTex(S, i); }

// ---------- small pictures for the story pages, 116 by 92 ----------
export function pageTex(S, i) {
  return canvasTex(S, 'bd_page' + i, 116, 92, p => {
    const { R, P, E } = p; R(LINE, 1, 0, 114, 92); R(LINE, 0, 1, 116, 90); R('#e0a040', 1, 1, 114, 90); p.c.save(); p.c.beginPath(); p.c.rect(3, 3, 110, 86); p.c.clip();
    const sea = (c, d) => { R(c, 0, 0, 116, 92); for (let k = 0; k < 40; k++) R(d, 5 + (k * 37) % 104, 5 + (k * 23) % 82, 5, 1); };
    if (i === 0) {                                                       // the Americas, and a ship from Europe that is told to turn around
      sea('#2f86c0', '#6cbce0'); const N = [[4, 2], [56, 2], [60, 14], [50, 22], [46, 34], [40, 36], [36, 34], [32, 40], [40, 46], [46, 52], [40, 51], [28, 44], [18, 30], [8, 18]], A = [[46, 52], [56, 48], [70, 56], [80, 62], [74, 74], [64, 92], [52, 92], [48, 74], [42, 62]];
      for (const [m, c, d] of [[N, '#8ac05a', '#b8e070'], [A, '#f0b048', '#ffd880']]) { P('#fff0b0', m.map(([x, y]) => [x + (x > 40 ? 2 : -2), y + 1])); P(c, m); P(d, m.map(([x, y]) => [x * 0.8 + 8, y * 0.8 + (m === A ? 14 : 3)])); }
      P(O, [[80, 34], [110, 34], [104, 44], [86, 44]]); P('#a8643c', [[82, 35], [108, 35], [103, 43], [87, 43]]); R(O, 95, 10, 2, 25); P('#fff8e2', [[93, 12], [93, 31], [80, 31]]); P('#fff8e2', [[98, 14], [98, 31], [108, 31]]); P(O, [[60, 30], [74, 22], [74, 27], [79, 27], [79, 34], [74, 34], [74, 39]].map(([x, y]) => [138 - x, y])); P('#ff5a50', [[62, 30.5], [73, 24], [73, 28], [78, 28], [78, 33], [73, 33], [73, 37]].map(([x, y]) => [138 - x, y]));
    } else if (i === 1) {                                                // Cuba and Puerto Rico
      sea('#2f86c0', '#6cbce0'); const cuba = [[6, 38], [18, 28], [36, 28], [52, 38], [68, 46], [72, 54], [58, 54], [46, 44], [28, 38], [14, 42]]; P('#fff0b0', cuba.map(([x, y]) => [x + (x > 40 ? 2 : -2), y + (y > 40 ? 2 : -1)])); P('#6cc05a', cuba); P('#a8e070', [[18, 30], [35, 30], [50, 39], [36, 36]]); P('#fff0b0', [[92, 58], [109, 57], [110, 67], [92, 68]]); P('#6cc05a', [[94, 60], [107, 59], [108, 65], [94, 66]]);
      P(O, [[20, 66], [70, 66], [64, 80], [26, 80]]); P('#b0b8d0', [[22, 67], [68, 67], [63, 79], [27, 79]]); R('#d83c48', 27, 76, 36, 3); R(O, 34, 50, 8, 17); R('#f0c050', 35, 51, 6, 16); R(O, 46, 54, 12, 13); R('#f4f4ff', 47, 55, 10, 12); R(O, 58, 60, 15, 3); R(O, 10, 60, 16, 3); E('#e0e0f0', 36, 45, 6, 4, 0.7); E('#e0e0f0', 27, 41, 8, 5, 0.5);
    } else if (i === 2) {                                                // Mexico: a train before the hills, and farmers by the track
      for (let y = 0; y < 60; y++) R(mixc('#e0608a', '#ffd070', y / 56), 0, y, 116, 1); P('#a05a90', [[0, 50], [26, 22], [44, 40], [70, 18], [98, 44], [116, 32], [116, 62], [0, 62]]); P('#c878a0', [[26, 22], [34, 42], [18, 40]]); R('#e0a050', 0, 56, 116, 36); R('#f4c878', 0, 56, 116, 2);
      R(O, 0, 70, 116, 2); for (let k = 0; k < 14; k++) R('#8a4a3a', k * 9, 72, 5, 2); R(O, 8, 48, 18, 20); R('#d8404a', 9, 49, 16, 18); R('#ffe8a0', 13, 52, 8, 6); R(O, 25, 54, 38, 14); R('#2f4a7a', 26, 55, 36, 12); R('#7a90c8', 26, 55, 36, 3); R(O, 52, 42, 8, 13); R('#5a6a98', 53, 43, 6, 12); E('#fff4f0', 54, 34, 9, 6, 0.85); E('#fff4f0', 42, 27, 11, 7, 0.6); for (const x of [15, 32, 44, 56]) { E(O, x, 67, 5, 5); E('#d8d4e8', x, 67, 3.4, 3.4); E(O, x, 67, 1, 1); }
      for (const [x, c] of [[84, '#fff4e8'], [100, '#e87a5a']]) { R(O, x - 5, 60, 10, 24); R(c, x - 4, 64, 8, 12); R('#f0e0d0', x - 4, 76, 3, 7); R('#f0e0d0', x + 1, 76, 3, 7); E(O, x, 58, 4.4, 5); E('#a86a48', x, 59, 3.4, 4); E(O, x, 55.6, 10, 3); E('#f6dc92', x, 55, 9, 2); R(O, x - 4, 49, 8, 5); R('#f6dc92', x - 3, 50, 6, 5); }
    } else {                                                             // the land between two oceans, and the short way through
      sea('#2f86c0', '#6cbce0'); const L = [[0, 20], [22, 30], [40, 46], [58, 42], [76, 34], [92, 44], [116, 40], [116, 70], [98, 66], [80, 54], [62, 60], [42, 64], [22, 50], [0, 40]]; P('#fff0b0', L.map(([x, y], k) => [x, y + (k < 7 ? -2 : 2)])); P('#4caa58', L); P('#8ad468', L.map(([x, y]) => [x, (y - 48) * 0.6 + 45]));
      P('#1f5a9a', [[55, 40], [61, 40], [67, 62], [61, 62]]); P('#7ae0f8', [[56, 40], [60, 40], [66, 62], [62, 62]]); for (let k = 0; k < 9; k++) { R('#fff8e2', 40 + k * 2.6, 8 + k * 3.2, 3, 2); R('#fff8e2', 67 + k * 2.6, 62 + k * 2.6, 3, 2); }
      P(O, [[20, 10], [44, 10], [40, 18], [24, 18]]); P('#d83c48', [[22, 11], [42, 11], [39, 17], [25, 17]]); R(O, 28, 3, 8, 8); R('#ffd75e', 30, 3, 4, 8); P(O, [[86, 84], [94, 74], [94, 80], [100, 80], [100, 88], [94, 88]].map(([x, y]) => [186 - x, y - 1])); P('#ffd75e', [[88, 84], [93, 77], [93, 81], [99, 81], [99, 87], [93, 87]].map(([x, y]) => [186 - x, y - 1]));
    }
    p.c.restore();
  });
}

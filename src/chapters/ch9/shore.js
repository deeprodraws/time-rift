// The coast of Portugal, painted as one place: a fishing beach, a shipyard, a
// harbour village and the prince's tower on its stone terrace above the sea.
//
// The people, quests, shards and exits stay in the data. This file paints new
// ground over the old lawn, adds buildings, trees and work scenes, blocks the
// tiles they stand on, and moves a few things (mill sails, washing, a porter, a
// ploughman, sheep, smoke, surf).
//
// Palette: turf #849648, earth #b38557, sand #ecd8a8, lime wall #f2ead8, roof #c0623a. Light: #fff0c8 from the top left.

import { sh } from '../../core/paintkit.js';
import { paintLand, rgb, hash, noise, step, lineDist, roadMap } from '../../core/land.js';

const TURF = ['#566a34', '#64793a', '#738740', '#849648', '#97a552', '#aab260'].map(rgb), DRY = ['#98904c', '#aca058', '#c0b168', '#cfc07a'].map(rgb);
const EARTH = ['#94683f', '#a5784a', '#b38557', '#c39565', '#d2a878'].map(rgb), SAND = ['#cfb07c', '#dcc08c', '#e6ce9c', '#ecd8a8', '#f4e4bc'].map(rgb), WET = ['#9a7f5a', '#aa8e66', '#b89c72'].map(rgb);
const FLAG = ['#a89d88', '#b9ae98', '#c8bea8', '#d6cdb8'].map(rgb), SOIL = ['#5f4028', '#704c30', '#815a3a', '#926a46'].map(rgb), WHEAT = ['#a88636', '#c09c42', '#d6b452', '#e8cc6c', '#f4e08c'].map(rgb);
const ROCK = '#a89a82', SHADE = '#1a0c2a';

// bent paths: pier to tower, shipyard, village, mill
const ROADS = [
  [[150, 212], [215, 209], [270, 216], [330, 228], [400, 238], [452, 226], [457, 190], [457, 150]],
  [[240, 212], [212, 262], [206, 330], [232, 372], [300, 378], [352, 372], [420, 384], [500, 372], [546, 350], [552, 262]],
  [[452, 226], [520, 246], [584, 264], [650, 268]],
  [[552, 256], [584, 226], [577, 170], [588, 124], [640, 122]],
];
const FIELD = [218, 26, 336, 112], TERR = [336, 14, 576, 160];   // x0, y0, x1, y1
const STEPS = [416, 496];                                         // the wide stairs, left and right edge
// what throws a long shadow on the ground: [left, right, foot, height]
const TALL = [[398, 514, 112, 84], [592, 642, 104, 66], [596, 652, 206, 54], [464, 528, 318, 46], [594, 656, 302, 46], [596, 656, 398, 44], [222, 338, 350, 50]];

const inBox = (x, y, [a, b, c, d]) => x >= a && x < c && y >= b && y < d;
const lerp = (a, b, k) => [0, 1, 2].map(i => a[i] + (b[i] - a[i]) * k);

function ground(S) {
  if (S.textures.exists('c9_shoreland')) return 'c9_shoreland';   // painted once, then kept
  const W = S.map.width, H = S.map.height, ink = rgb(SHADE);
  const row = f => { const m = Array.from({ length: H }, (_, y) => f(y)); return y => m[y] ?? f(y); };   // one value per row, kept
  const near = roadMap(W, H, ROADS), coast = row(y => 138 + (noise(0, y, 34, 3) - 0.5) * 16 + (noise(5, y, 9, 4) - 0.5) * 5);
  const dune = row(y => 186 + (noise(9, y, 40, 5) - 0.5) * 26 + (noise(2, y, 8, 6) - 0.5) * 8);
  return paintLand(S, 'c9_shoreland', W, H, (x, y) => {
    const n = noise(x, y, 46, 1) * 0.5 + noise(x, y, 15, 2) * 0.32 + noise(x, y, 4, 3) * 0.18, r = hash(x, y, 7), sea = coast(y), top = dune(y);
    if (x >= 96 && x < 176 && y >= 192 && y < 224) return null;   // the pier
    if (x < sea) {   // clear shallows over the old water
      const d = sea - x; if (d > 136) return null;
      if (d < 2) return [244, 252, 250, 235];
      if (d < 4 || (d > 15 && d < 17 && noise(0, y, 12, 8) > 0.42)) return [214, 240, 238, 150];
      const k = Math.max(0, 1 - d / 60 + (n - 0.5) * 0.3);   // turquoise near the sand, deep blue farther out
      return [40 + 62 * k, 128 + 74 * k, 176 + 24 * k, Math.min(222, 560 * (1 - d / 136))];
    }
    let c, road = 99;
    if (x < top) {
      const d = x - sea;
      c = d < 9 + noise(1, y, 14, 9) * 6 ? step(WET, n, x, y) : step(SAND, 0.18 + n * 0.8, x, y);
      if (r > 0.992) c = rgb('#f8f0dc'); else if (r < 0.008) c = rgb('#a08a64');
      if (top - x < 3 && hash(x, y, 9) > 0.45) c = TURF[2];
    } else {
      road = near(x, y); if (road < 18) road += (noise(x, y, 9, 12) - 0.5) * 6;
      const dry = noise(x, y, 60, 21) * 0.7 + noise(x, y, 13, 22) * 0.3;
      c = dry > 0.6 ? step(DRY, (dry - 0.6) * 1.4 + n * 0.75, x, y) : step(TURF, 0.08 + n * 0.86, x, y);
      if (inBox(x, y, FIELD)) {
        if (y < 58) c = step(WHEAT, 0.1 + n * 0.5 + ((x * 3 + y) % 5) * 0.09, x, y);
        else { const f = y % 7; c = step(SOIL, f < 2 ? 0.05 + n * 0.25 : f < 4 ? 0.95 : 0.35 + n * 0.4, x, y); }
      }
      const paved = x > 372 && x < 540 && y > 104 + noise(x, 0, 20, 15) * 6 && y < 160;
      if (paved) {
        const row = Math.floor(y / 9), u = x + (row % 2) * 8 + Math.floor(hash(row, 0, 5) * 5), col = Math.floor(u / 15), tone = hash(col, row, 16);
        c = step(FLAG, 0.12 + tone * 0.55 + n * 0.3, x, y);
        if (y % 9 === 0 || u % 15 === 0) c = tone > 0.82 ? TURF[2] : rgb('#8b806c'); else if (y % 9 === 1) c = lerp(c, [255, 250, 230], 0.25);
      } else if (road < 10) {
        c = step(EARTH, 0.1 + n * 0.8 + (road < 5.5 && road > 3.5 ? -0.16 : 0), x, y);
        if (r > 0.985) c = rgb('#e4cfa4'); else if (r < 0.012) c = rgb('#7a5434');
      } else if (road < 12.5 && r > 0.4) c = DRY[1];
      if (road > 13 && !paved && !inBox(x, y, FIELD) && x - top > 4) {   // grass blades and small flowers
        const g = hash(x, Math.floor(y / 3), 31);
        if (g > 0.965) c = TURF[y % 3 ? 5 : 4]; else if (g < 0.03) c = TURF[1];
        const f = hash(x >> 1, y >> 1, 33), patch = f > 0.965 ? noise(x, y, 26, 34) : 0.5;
        if (patch > 0.66 && f > 0.965) c = rgb(hash(x >> 1, y >> 1, 35) > 0.5 ? '#f6ecc0' : '#d8788c'); else if (patch < 0.3 && f > 0.97) c = rgb('#e8b84a');
      }
    }
    // long shadows, all to the lower right
    let dark = 0;
    for (const [a, b, foot, h] of TALL) {
      const k = x - b; if (k >= 0 && k < h * 0.5 && y < foot + 5 + k * 0.25 && y > foot - h * 0.5 + k * 0.9) dark = Math.max(dark, 0.36 - k / h * 0.2);
      if (x >= a + 5 && x < b + 8 && y >= foot - 2 && y < foot + 7) dark = Math.max(dark, 0.32 * (1 - (y - foot) / 9));
    }
    // light on the high ground, shade under the terrace wall
    if (inBox(x, y, TERR)) c = lerp(c, [255, 244, 204], 0.09);
    if (x > 334 && x < 574 && y >= 176 && y < 188 && (x < STEPS[0] - 4 || x > STEPS[1] + 6)) dark = Math.max(dark, 0.42 * (1 - (y - 176) / 13));
    if (y < 20) dark = Math.max(dark, (20 - y) / 60);
    return dark ? lerp(c, ink, dark) : c;
  }, c => {
    const R = (col, x, y, w = 1, h = 1) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), w, h); };
    const A = (a, col, x, y, w, h) => { c.globalAlpha = a; R(col, x, y, w, h); c.globalAlpha = 1; };
    // a dry stone wall seen from the front: cap stones, then courses in shade
    const wall = (x0, x1, y, h) => {
      for (let j = 0; j < h; j += 5) for (let x = x0 - (j % 2 ? 5 : 0); x < x1;) {
        const w = 6 + Math.floor(hash(x, y + j, 41) * 6), a = Math.max(x0, x), b = Math.min(x1, x + w), k = hash(x, y + j, 42), hh = Math.min(5, h - j);
        if (b > a) { const col = sh(ROCK, (j ? 0.1 : 1.1) - j / h * 1.1 + (k - 0.5) * 0.9); R(sh(ROCK, -2), a, y + j, b - a, hh); R(col, a, y + j, Math.max(1, b - a - 1), hh - 1); R(sh(col, 0.8), a, y + j, Math.max(1, b - a - 1), 1); }
        x += w;
      }
      for (let x = x0; x < x1; x += 3) if (hash(x, y, 43) > 0.8) { R('#64793a', x, y + h - 3, 2, 3); R('#97a552', x, y + h - 4, 1, 2); }
    };
    // the terrace: front wall with wide steps, a low wall along its west side
    wall(TERR[0], STEPS[0], 158, 18); wall(STEPS[1], TERR[2], 158, 18);
    for (let y = 18; y < 158; y += 5) { const w = 7 + (hash(y, 1, 44) > 0.5 ? 1 : 0), col = sh(ROCK, 0.5 + hash(y, 2, 45) * 0.8); R(sh(ROCK, -2), TERR[0], y, w, 5); R(col, TERR[0], y, w - 1, 4); R(sh(col, 0.9), TERR[0], y, 2, 4); A(0.24, SHADE, TERR[0] + w, y + 1, 5, 5); }
    for (let i = 0; i < 5; i++) { R(i % 2 ? '#d6cdb8' : '#dfd7c4', STEPS[0], 158 + i * 4, STEPS[1] - STEPS[0], 3); R('#8b806c', STEPS[0], 161 + i * 4, STEPS[1] - STEPS[0], 1); }
    for (const x of [STEPS[0] - 5, STEPS[1]]) { R(sh(ROCK, -2), x, 154, 6, 26); R(sh(ROCK, 0.9), x, 154, 5, 24); R(sh(ROCK, 1.8), x, 154, 5, 3); }
    // the field wall, with a gap to walk through
    wall(208, 256, 112, 11); wall(288, 336, 112, 11);
    // walls closing the land to the north, east and south
    wall(180, 672, 4, 12); wall(190, 672, 402, 14);
    for (let y = 16; y < 402; y += 5) { const col = sh(ROCK, 0.2 + hash(y, 3, 46) * 0.8); R(sh(ROCK, -2), 659, y, 9, 5); R(col, 660, y, 7, 4); R(sh(col, 0.8), 660, y, 2, 4); }
    // wrack left by the tide, shells, a few stones in the turf
    for (let y = 16; y < 402; y += 3) { const x = coast(y) + 15 + noise(3, y, 20, 47) * 6; if (hash(y, 4, 48) > 0.45 && (y < 188 || y > 228)) R(hash(y, 5, 49) > 0.6 ? '#5a6a3a' : '#8a6a44', x, y, 2, 1); }
    for (let i = 0; i < 46; i++) {
      const x = 200 + Math.floor(hash(i, 1, 51) * 450), y = 180 + Math.floor(hash(i, 2, 52) * 214); if (ROADS.some(p => lineDist(x, y, p) < 16)) continue;
      const w = 3 + Math.floor(hash(i, 3, 53) * 4); A(0.25, SHADE, x + 1, y + 2, w + 2, 2); R('#8b806c', x, y, w, 3); R('#c8bea8', x, y - 1, w - 1, 2);
    }
    // the slip: two greased rails over logs, for sliding new hulls into the sea
    for (let i = 0; i < 8; i++) { const x = 138 + i * 10; A(0.25, SHADE, x + 1, 325, 5, 20); R('#6b4630', x, 323, 4, 20); R('#94683f', x, 323, 2, 19); }
    for (const y of [327, 336]) { A(0.3, SHADE, 134, y + 3, 82, 2); R('#7a5234', 134, y, 82, 3); R('#b98650', 134, y, 82, 1); }
  });
}

// [picture, x, foot y, blocked tiles from col, row to col, row]
const SET = [
  ['k_mill', 616, 106, 37, 5, 39, 6], ['k_chapel', 624, 208, 37, 11, 40, 12],
  ['k_cotA', 496, 320, 29, 18, 32, 19], ['k_cotB', 625, 304, 37, 17, 40, 18], ['k_cotC', 627, 400, 37, 23, 40, 24],
  ['k_well', 560, 338, 34, 20, 35, 20], ['k_oven', 446, 320, 27, 19, 28, 19], ['k_wash', 536, 398, 32, 24, 34, 24],
  ['k_racks', 172, 88, 10, 4, 12, 5], ['k_upboat', 172, 132, 9, 7, 11, 7], ['k_basket', 206, 106, 12, 6, 12, 6], ['k_basket', 158, 154],
  ['k_galley', 174, 396, 8, 23, 12, 24], ['k_cart', 300, 254, 17, 15, 20, 15], ['k_cargo', 200, 250, 11, 14, 13, 15],
  ['k_south', 536, 74, 32, 4, 34, 4], ['k_table', 534, 124, 32, 7, 34, 7],
  ['k_timber', 264, 398, 15, 24, 17, 24], ['k_saw', 372, 320, 22, 19, 24, 19], ['k_tar', 360, 398, 22, 24, 22, 24],
  ['k_pine', 376, 92, 23, 5, 23, 5], ['k_pine', 560, 104, 35, 6, 35, 6], ['k_pine', 352, 208, 21, 12, 22, 12], ['k_pine', 248, 176, 15, 10, 15, 10], ['k_pine', 428, 402],
  ['k_olive', 398, 346, 24, 21, 25, 21], ['k_olive', 446, 362, 27, 22, 28, 22], ['k_olive', 488, 364, 30, 22, 30, 22], ['k_olive', 338, 288, 20, 17, 21, 17],
  ['k_cyp', 586, 208, 36, 12, 36, 12], ['k_cyp', 654, 146, 40, 8, 40, 8], ['k_cyp', 654, 262, 40, 15, 40, 15], ['k_cyp', 366, 48], ['k_cyp', 526, 50, 32, 2, 33, 2],
  ['k_bush', 238, 24], ['k_bush', 330, 30], ['k_bush', 560, 26], ['k_bush', 654, 34], ['k_bush', 208, 408], ['k_bush', 316, 412], ['k_bush', 480, 412], ['k_bush', 580, 410], ['k_bush', 650, 352], ['k_bush', 344, 192], ['k_bush', 566, 192], ['k_bush', 520, 190],
];
// tiles blocked by painted walls
const WALLS = [[13, 7, 15, 7], [18, 7, 20, 7], [21, 1, 21, 10], [22, 10, 25, 10], [31, 10, 35, 10]];
// people and animals at work, walking to and fro (tiles)
const WALKS = [
  { sprite: 'k_ox', path: [[14, 4.4], [19, 4.4]], speed: 9, beat: 320, pause: 1600 },
  { sprite: 'k_plough', path: [[13.6, 4.9], [18.6, 4.9]], speed: 9, beat: 320, pause: 1600 },
  { sprite: 'k_porter', path: [[11, 12.4], [15, 12.6], [16, 14.6]], speed: 24, pause: 1500 },
  { sprite: 'k_woman', path: [[33, 20.4], [34, 17], [38, 16.4]], speed: 19, pause: 2600 },
  { sprite: 'k_kid', path: [[31, 21], [35, 21.8], [34.5, 23]], speed: 34, pause: 700 },
  { sprite: 'k_sheep', path: [[22.5, 16.2], [26, 15.8]], speed: 7, beat: 380, pause: 5200 },
  { sprite: 'k_sheep', path: [[25.5, 17.6], [23.6, 17.3]], speed: 6, beat: 380, pause: 6400 },
];
// people busy on one spot: [picture, x, foot y, face left]
const BUSY = [['k_fisher', 200, 90, 1], ['k_wright', 350, 314, 0], ['k_wright', 396, 318, 1], ['k_baker', 470, 324, 1], ['k_priest', 648, 214, 1], ['k_plough', 226, 60, 0]];

function surfLine(S) {
  if (S.textures.exists('c9_surf')) return 'c9_surf';
  return paintLand(S, 'c9_surf', 150, S.map.height, (x, y) => {
    if (y > 188 && y < 228) return null;
    const e = 132 + (noise(0, y, 34, 3) - 0.5) * 16 + (noise(5, y, 9, 4) - 0.5) * 5, d = x - e;
    if (d >= 0 && d < 2 + noise(2, y, 7, 61) * 2) return [250, 255, 252, 230];
    return d >= -4 && d < 0 && hash(x, y, 62) > 0.5 ? [226, 246, 244, 150] : null;
  });
}

export const PORTUGAL = {
  ground, set: SET, walls: WALLS, walks: WALKS, busy: BUSY, hens: [[470, 338], [482, 346], [456, 344]],
  spins: [{ key: 'k_sails', x: 616, y: 50, zy: 106.1, ms: 15000 }],
  sways: [{ key: 'k_skiff', x: 52, y: 60, to: { x: 34, y: 178 }, ms: 26000 }],
  under: [{ make: surfLine, to: { x: 6, alpha: 0.35 }, ms: 2300 }],
  smoke: [[360, 374], [456, 288], [518, 260]], fires: [[360, 392, 26]],
};

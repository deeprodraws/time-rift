// The six places of chapter 17. Each has its own light, ground, height and daily life.
//   Paris 1789      a clear summer morning: cream houses and blue roofs, a high street above the old town, the river
//   Mill town       a smoky orange dusk: chimneys to the sky, black cinder yards, a canal, brick rows
//   Berlin 1880s    a cool bright noon: the palace on its island, a moat, clipped gardens, the steel works
//   London 1908     a pearl and rose afternoon: the great square, fountains, the wide road
//   Sydney 1901     hot southern light: golden stone, gum trees, wool on the quay, the blue harbour
//   Station 1914    a red and gold evening: glass and iron, two tracks, flags and soldiers
import { land, pal, slab, cobble, dirt, rut, weave, grass, furrow, planks, water, mix, noise, hash, step } from '../../core/terrain.js';
import { masonry } from '../../core/height.js';
import { swell, wob, scatter, tuft } from '../ch3/worlds.js';
import { some, at, one, casts, surf, DECK, quay } from '../ch18/worlds.js';
import { GOODS as EAST } from '../ch4/goods.js';
import { GOODS as TOWN } from '../ch6/goods.js';
import { BUILDINGS as TOWNB } from '../ch6/buildings.js';
import { BUILDINGS as SHAHB } from '../ch15/buildings.js';
import { GOODS as SHAH } from '../ch15/goods.js';
import { GOODS as EMPIRE } from '../ch18/goods.js';
import { GOODS as WAR } from '../ch22/goods.js';
import { BUILDINGS as WARB } from '../ch22/buildings.js';
import { FOLK, GOODS } from './goods.js';
import { BUILDINGS } from './buildings.js';

const art = {
  ...GOODS, ...BUILDINGS, ...some(TOWN, 'q_barrels', 'q_bush', 'q_stfruit', 'q_stpots', 'q_stcloth', 'q_stbread', 'q_cart', 'q_net', 'q_sheep', 'q_wool'), ...some(TOWNB, 'c6_lamp'), ...some(SHAHB, 'c15_crates'), ...some(SHAH, 'y_rose', 'y_roseB'), ...some(EMPIRE, 'x_wash', 'x_fire', 'x_kegs', 'x_table', 'x_flagU'),
  ...some(WAR, 'z_cottonbales', 'z_flowers', 'z_motor', 'z_shovels', 'z_papers', 'z_board'), ...some(WARB, 'z_lamp'), ...some(EAST, 'v_duck'),
};
const folk = FOLK, EXTRA = ['r_horse', 'r_grey', 'n_dog'];
const put = (list, ...keys) => list.map(([c, r], i) => [keys[i % keys.length], c * 16 + 8, r * 16 + 16]);   // things standing on tiles that the map already closes
const cloudy = (a, b, c, h) => (x, y, n) => { const f = y / h + (noise(x, y * 3.4, 40, 8) - 0.5) * 0.16, w = noise(x, y * 3.6, 34, 91), s = mix(a, b, Math.max(0, Math.min(1, f))); return w > 0.58 ? mix(s, c, Math.min(1, (w - 0.58) * 6)) : s; };
// A line of far roofs. kind: how often each sort of top comes up. Returns, for every x, the top, the house it belongs to and where in it x falls
const roofs = (W, base, low, high, wide, seed, kinds) => {
  const T = new Int16Array(W), I = new Int16Array(W), U = new Int16Array(W), S = new Int16Array(W);
  for (let i = 0, x = -4; x < W; i++) {
    const w = Math.round(wide * (0.6 + hash(i, 1, seed) * 0.8)), h = low + hash(i, 2, seed) * (high - low), k = kinds[Math.floor(hash(i, 3, seed) * kinds.length)], c = Math.floor(w * (0.24 + hash(i, 4, seed) * 0.5));
    for (let u = 0; u < w; u++) { const X = x + u; if (X < 0 || X >= W) continue; const m = Math.abs(u + 0.5 - w / 2) / (w / 2); let t = h;
      if (k === '^') t += (1 - m) * w * 0.34; else if (k === 'n') t += m > 0.86 ? 2 : 6; else if (k === 'o') t += Math.sqrt(1 - m * m) * w * 0.42; else if (k === 'i') t += m < 0.2 ? 24 * (1 - m * 2) : 0; else if (k === '/') t += ((u % 14) / 14) * 8; else if (k === '|') t += Math.abs(u - c) < 3 ? 26 + hash(i, 6, seed) * 14 : 0;
      if (k !== '|' && u > w - 8 && u < w - 4) t += 5; T[X] = Math.round(base - t); I[X] = i; U[X] = u; S[X] = Math.round(base - h); }
    x += w;
  }
  return { T, I, U, S, seed };
};
// far to near: the last list is nearest. cols: [dark, middle, light, window]
const city = (L, cols, sky, x, y, n) => { for (let k = L.length - 1; k >= 0; k--) { const { T, I, U, S, seed } = L[k]; if (y < T[x]) continue; const C = cols[k], i = I[x], u = U[x], d = y - S[x], e = y - T[x]; if (d > 3 && k > 0 && u % 6 > 2 && u % 6 < 5 && d % 8 > 2 && d % 8 < 6) return hash(i * 9 + (u / 6 | 0), d / 8 | 0, seed) > 0.62 ? C[3] : C[0]; if (e === 0 || u === 0) return C[2]; return step(C.slice(0, 3), 0.3 + hash(i, 5, seed) * 0.4 + n * 0.2 + (d < 0 ? -0.16 : 0), x, y); } return sky(x, y, n); };
const ring = (x, y, a) => { const e = Math.min(x - a[0], a[2] - 1 - x, y - a[1], a[3] - 1 - y); return e; };   // how far inside a box
const bridge = (P, y, y0, y1, n, x) => { const e = Math.min(y - y0, y1 - 1 - y); return e < 3 ? P[e === 1 ? 4 : e ? 1 : 3] : e < 5 ? P[0] : step(P, 0.46 + n * 0.4 - ((x + (y >> 3) * 7) % 13 === 0 || y % 8 === 0 ? 0.3 : 0), x, y); };

// ------------------------------------------------------------ Paris, 1789 to 1794
const PS = pal('#9c8468', '#b89c78', '#d0b48c', '#e4cca4', '#f8e8c4'), PC = pal('#7c7270', '#948880', '#aca092', '#c4b8a4', '#e0d4bc'), PE = pal('#7c5c40', '#94704c', '#ac865c', '#c4a074', '#e0c094'), PG = pal('#4c743c', '#648c46', '#86a854', '#b0c46c', '#dce494'), PW = pal('#2c5a72', '#3a7084', '#588e98', '#8cb8b0', '#c0dccc', '#f8fff4');
const ps = slab(PS, 20, 12, pal('#a48a6c')[0]), pc = cobble(PC, pal('#6c6264')[0]), pe = dirt(PE), pg = grass(PG, { flowers: pal('#f8f0dc', '#f0c040', '#e0586a'), rare: 0.98 }), pw = water(PW), PLOOK = masonry(pal('#8c7458', '#a88c68', '#c2a47c', '#d8bc94', '#f0d8b0')), PTREAD = pal('#fff0d0', '#dcc49c', '#94806a');
const PRISE = [{ on: [[0, 6, 43, 13]], h: 2, look: PLOOK, tread: PTREAD, steps: [[13, 16], [33, 36]] }]; PRISE.sky = 96;
function paris(S) {
  const tall = casts(S, PARIS); if (S.textures.exists('lg_paris17')) return 'lg_paris17'; const W = S.map.width, sl = swell(W, S.map.height, 56, 7), R = [roofs(W, 96, 24, 46, 40, 5, '^^onni'), roofs(W, 97, 18, 34, 34, 12, '^n^^n^i'), roofs(W, 98, 8, 20, 30, 19, '^n^n')], SK = cloudy(...pal('#6cb0e4', '#fdeed0', '#ffffff'), 92), C = [pal('#9cb0d0', '#acbeda', '#c4d2e6', '#c4d2e6'), pal('#7488ac', '#8a9cbc', '#aab8d0', '#f4dca8'), pal('#54688c', '#6a7c9c', '#94a4bc', '#ffe0a0')], bed = pal('#6a4c34', '#8a6644', '#a88058'), fur = furrow(PE, 8);
  return land(S, 'lg_paris17', { rise: PRISE, tall,
    at(x, y, n, r, m) {
      if (y < 97) return city(R, C, SK, x, y, n); const s = sl(x, y);
      if (y < 224) { const a = y > 196 ? 1 : 0; return a && y < 200 ? PS[y === 197 ? 4 : 1] : a ? pc(x, y, n * 0.8 + 0.22 + s, r, m) : ps(x, y, n * 0.8 + 0.16 + s, r, m); }
      if (x >= 360 && x < 440 && y > 252) { const on = (y >= 320 && y < 352) || (y >= 448 && y < 480); if (on) return bridge(PS, y, y < 400 ? 320 : 448, y < 400 ? 352 : 480, n, x); if (x < 368 || x >= 432) return x === 361 || x === 433 ? PS[4] : x === 367 || x === 439 ? PS[0] : quay(PS, y, x, n); const d = Math.min(x - 368, 431 - x), under = (y >= 352 && y < 360) || (y >= 480 && y < 488); const c = d < 5 ? step(PS, 0.06 + n * 0.3, x, y) : surf(pw, PW[5], d - 4, x, y, n, r, m); return under ? mix(c, [26, 12, 42], 0.4) : c; }
      const g = ring(x, y, [18, 462, 206, 530]) + wob(x, y, 4); if (x < 210 && g > 0) { const b = ring(x, y, [104, 500, 200, 528]); return b > 0 ? fur(x, y, n, r) : pg(x, y, n * 0.8 + 0.12 + s, r, m); }
      for (const b of [[440, 312, 692, 330], [440, 440, 692, 460]]) { const e = ring(x, y, b); if (e >= 0) return e < 2 ? PS[e ? 1 : 4] : ps(x, y, n * 0.8 + 0.2 + s, r, m); }
      const sq = Math.hypot((x - 200) / 1.4, y - 384); if (sq < 74) { const k = sq % 24; return sq > 71 || k < 2 ? PS[1] : ps(x, y, n * 0.8 + 0.12 + s, r, m); }
      return pc(x, y, n * 0.84 + 0.1 + s, r, m);
    },
    then(t) { t.R('#5a4a44', 372, 224, 56, 32); for (let k = 0; k < 28; k++) { const h = Math.sqrt(1 - ((k - 13.5) / 14) ** 2) * 26; t.R('#241a30', 372 + k * 2, 254 - h, 2, h + 2); } t.R('#3a7084', 374, 250, 52, 6); scatter(26, 9, (x, y) => tuft(t, x, y, ['#4c743c', '#7a9c4c', '#a8c060', '#e0e494']), [20, 470, 100, 526]); scatter(50, 14, (x, y) => { t.R('#6c6264', x, y, 3, 1); t.R('#e0d4bc', x, y - 1, 2, 1); }, [18, 262, 350, 456]); },
  });
}
const PARIS = {
  ground: paris, folk, art, more: EXTRA, rise: PRISE, haze: [104, '#fff0d4', 0.26],
  set: [
    ['i_bastille', 152, 208], ['i_gate', 328, 176], ['i_belfry', 440, 208], ['i_lawyer', 520, 192], ['i_pamph', 632, 192], ['i_citizen', 504, 320], ['i_soldier', 632, 320], ['i_widow', 504, 448], ['i_school', 632, 448], ['i_fount', 88, 320], ['i_guill', 200, 384], ['i_potato', 120, 496], ['q_cart', 280, 512],
    ...put([[12, 16], [17, 16], [22, 23], [27, 23]], 'c6_lamp'), ...put([[2, 27], [3, 29], [2, 31], [5, 32]], 'i_lime', 'i_limeB', 'i_plane', 'i_limeB'),
    at('i_barric', 38, 21, 41, 21), at('i_press', 25, 8, 26, 8), one('c6_lamp', 32, 17), one('c6_lamp', 37, 17), at('q_stbread', 28, 22, 29, 22), at('q_stcloth', 31, 22, 32, 22), at('q_barrels', 1, 16, 3, 16), at('i_spuds', 9, 28, 11, 28), at('q_stfruit', 9, 17, 10, 17), at('q_barrels', 29, 31, 31, 31), one('i_lime', 34, 31), one('i_limeB', 39, 32), one('i_lime', 24, 7), one('y_rose', 16, 9), one('y_rose', 16, 11), at('i_boxes', 8, 21, 10, 21),
    ...[[116, 516], [168, 516], [140, 528]].map(([x, y]) => ['i_leafbed', x, y]), ['i_trico', 584, 126, { zy: 900 }], ['i_trico', 568, 252, { zy: 900 }], ['i_trico', 536, 380, { zy: 900 }], ['c15_crates', 690, 520], ['v_duck', 392, 408], ['v_duck', 412, 420],
  ],
  busy: [['i_sans', 238, 408, 1], ['i_sansB', 168, 424, 0], ['i_sans', 152, 398, 0], ['i_marketW', 466, 388, 0], ['i_baker', 526, 390, 1], ['i_guardP', 124, 226, 0], ['i_dame', 484, 214, 0], ['i_gent', 602, 214, 1], ['i_digger', 188, 502, 1], ['i_gosse', 134, 340, 0], ['i_sansB', 584, 366, 0], ['i_marketW', 238, 322, 1]],
  walks: [{ sprite: 'i_marketW', path: [[20, 20.6], [31, 20.6]], speed: 12, pause: 2800 }, { sprite: 'i_gent', path: [[27, 13.2], [41, 13.2]], speed: 11, pause: 3200 }, { sprite: 'i_sans', path: [[14.4, 13], [14.4, 19]], speed: 13, pause: 2600 }, { sprite: 'n_dog', path: [[9, 26], [19, 27.4]], speed: 20, pause: 3400 }],
  hens: [[60, 500], [84, 472]], front: [['i_limeB', 40, 566, { s: 2 }], ['i_lime', 668, 580, { s: 2 }]],
};

// ------------------------------------------------------------ a British mill town, the 1830s
const MC = pal('#3c343c', '#4c424a', '#60545a', '#7a6c6c', '#9c8c84'), MK = pal('#4e4852', '#605864', '#766c76', '#928686', '#b8a89c'), MT = pal('#5c4a40', '#74604e', '#8c765e', '#a89074', '#c8b094'), MW = pal('#28303c', '#343e4a', '#465460', '#64727a', '#8c948c', '#e8c898'), MB = pal('#5a4844', '#745c54', '#907468', '#ac9080', '#ccb09c');
const mc = dirt(MC), mk = cobble(MK, pal('#443e48')[0]), mt = dirt(MT), mw = water(MW, { calm: 0.78 }), MLOOK = masonry(pal('#4a3636', '#644844', '#805c52', '#9c7464', '#bc947c'), 12, 6), MTREAD = pal('#d8c0a8', '#a08c80', '#5a4c50');
const MRISE = [{ on: [[0, 6, 43, 13]], h: 1, look: MLOOK, tread: MTREAD, steps: [[9, 13], [23, 27], [35, 39]] }]; MRISE.sky = 96;
function millTown(S) {
  const tall = casts(S, MILL); if (S.textures.exists('lg_mill17')) return 'lg_mill17'; const W = S.map.width, sl = swell(W, S.map.height, 56, 17), R = [roofs(W, 98, 18, 34, 34, 25, '||/^|'), roofs(W, 98, 12, 26, 38, 32, '|/^|/n'), roofs(W, 99, 4, 14, 32, 39, '^/^^|')], SK = cloudy(...pal('#6a5468', '#f0a468', '#8a6a70'), 100), C = [pal('#a87870', '#b88474', '#cc9880', '#cc9880'), pal('#74525c', '#845e64', '#a07870', '#ffc070'), pal('#4a3644', '#5a4450', '#7a5e60', '#ffb860')];
  return land(S, 'lg_mill17', { rise: MRISE, tall,
    at(x, y, n, r, m) {
      if (y < 98) return city(R, C, SK, x, y, n); const s = sl(x, y);
      if (y < 228) { const p = Math.min(y - 206, 224 - y); if (p > -6) return mk(x, y, n * 0.8 + 0.16 + s, r, m); return rut(x - 60, y, x, 22) && y > 150 ? MC[0] : mc(x, y, n * 0.84 + 0.14 + s, r, m); }
      if (y >= 312 && y < 376) { const br = (x >= 144 && x < 192) || (x >= 512 && x < 560); if (br) { const e = Math.min(x % 512 === x && x < 200 ? x - 144 : x - 512, x < 200 ? 191 - x : 559 - x); return e < 3 ? MB[e === 1 ? 4 : e ? 1 : 3] : e < 5 ? MB[0] : step(MB, 0.44 + n * 0.4 - ((y + (x >> 3) * 5) % 12 === 0 || x % 8 === 0 ? 0.3 : 0), x, y); } if (y < 316 || y >= 370) return MB[y === 312 || y === 370 ? 4 : 2]; if (y < 332) return quay(MB, x, y, n); const d = Math.min(y - 332, 369 - y), sh = [144, 512].some(a => x >= a + 48 && x < a + 56); const c = surf(mw, MW[4], d, x, y, n, r, m, 0.04); return sh ? mix(c, [26, 12, 42], 0.36) : c; }
      if (y >= 288 && y < 312) return rut(y - 300, x, y, 10) ? MT[0] : mt(x, y, n * 0.8 + 0.14 + s, r, m);
      if (y >= 510 && y < 526 && x > 404) { const j = y - 510; return j === 3 || j === 12 ? MC[4] : j === 4 || j === 13 ? MC[0] : x % 9 < 4 ? step(MT, 0.25 + n * 0.4, x, y) : mc(x, y, n, r, m); }
      const c = Math.min(x - 440, 700 - x, y - 410, 508 - y) + wob(x, y, 9); if (c > 0) return mc(x, y, n * 0.84 + 0.14 + s, r, m);
      for (const b of [[74, 428, 398, 436], [74, 508, 398, 518]]) { const e = ring(x, y, b); if (e >= 0) return e < 1 ? MB[4] : step(MB, 0.6 + n * 0.3 - (x % 14 === 0 ? 0.3 : 0), x, y); }
      return mk(x, y, n * 0.84 + 0.1 + s, r, m);
    },
    then(t) { scatter(40, 9, (x, y) => t.E('#2c2834', x, y, 5 + (x % 5), 1.6, 0.5), [18, 388, 690, 500]); scatter(12, 21, (x, y) => { t.E('#5a6470', x, y, 9, 2.6, 0.85); t.R('#e0b088', x - 5, y - 1, 5, 1); }, [30, 240, 680, 290]); scatter(16, 23, (x, y) => { t.E('#5a6470', x, y, 10, 2.8, 0.85); t.R('#e0b088', x - 6, y - 1, 6, 1); }, [30, 382, 440, 412]); },
  });
}
const glows = (list, up, r = 34) => list.map(([c, y]) => [c * 16 + 8, y * 16 + 16 - up, { drop: up - 3, r }]), ML = [[8, 19], [12, 19], [31, 19], [35, 19], [3, 24], [26, 28], [33, 25]];
const MILL = {
  ground: millTown, folk, art, more: EXTRA, rise: MRISE, haze: [130, '#c87858', 0.3], smog: 1,
  set: [
    ['i_mill', 184, 224], ['i_stack', 328, 208], ['i_engine', 408, 224], ['i_gas', 496, 208], ['i_rowA', 600, 208], ['i_rowB', 152, 432], ['i_rowC', 328, 432], ['i_rowD', 152, 512], ['i_rowE', 328, 512], ['i_coal', 632, 512], ['i_rocket', 504, 526], ['i_coalcart', 648, 416], ['i_crane', 56, 288], ['i_crane', 664, 288, { flip: 1 }], ['i_boiler', 56, 528], ...put(ML, 'z_lamp'),
    at('z_cottonbales', 8, 17, 10, 17), at('i_cogs', 29, 26, 31, 26), at('q_barrels', 36, 26, 38, 26), at('i_milk', 25, 25, 26, 25), at('i_coal', 30, 7, 32, 7), at('i_boxes', 34, 7, 36, 7), at('i_cogs', 20, 8, 22, 8), at('z_shovels', 35, 31, 36, 31), at('q_barrels', 39, 6, 41, 6),
    ['i_boatA', 280, 360], ['i_boatB', 432, 364, { flip: 1 }], ['i_boatA', 640, 362, { flip: 1 }],
  ],
  busy: [['i_carter', 604, 418, 0], ['i_bargee', 336, 352, 1], ['i_stoker', 598, 508, 0], ['i_hand', 152, 246, 0], ['i_lass', 208, 244, 1], ['i_lassB', 268, 452, 0], ['i_urchin', 118, 454, 0], ['i_urchinB', 134, 450, 1], ['i_hand', 562, 226, 0], ['i_stoker', 444, 246, 1], ['i_lass', 372, 454, 1], ['i_urchin', 412, 520, 1]],
  walks: [{ sprite: 'r_horse', path: [[20, 18.8], [29, 18.8]], speed: 11, pause: 2600 }, { sprite: 'i_lassB', path: [[10, 23.4], [10, 15.4]], speed: 12, pause: 3000 }, { sprite: 'i_carter', path: [[33, 23.6], [33, 15.6]], speed: 11, pause: 3200 }, { sprite: 'i_hand', path: [[5, 15.6], [22, 15.6]], speed: 12, pause: 2600 }],
  smoke: [[264, 52, 0x6a5a62], [328, 12, 0x5a4c58], [456, 112, 0x8a7678], [544, 488, 0xd8ccc4], [128, 356, 0x7a6c70], [306, 432 - 74, 0x7a6c70], [560, 132, 0x7a6c70]], fires: [[328, 200, 22], [364, 214, 18], [478, 508, 14]], lamps: glows(ML, 45), front: [['i_cogs', 60, 566, { s: 2.6 }], ['i_boiler', 640, 574, { s: 2.2 }]],
};

// ------------------------------------------------------------ Berlin, the 1880s
const BS = pal('#8c8478', '#a49c8c', '#bcb4a0', '#d4ccb4', '#f0e8d0'), BC = pal('#6c6a74', '#827e86', '#9a969a', '#b4b0ac', '#d4cebf'), BG = pal('#3c6a48', '#50804e', '#70a05c', '#9cbe74', '#d0dc9c'), BW = pal('#24505e', '#326472', '#4c8488', '#7cacA4', '#acd0c0', '#f4fff4'), BR = pal('#a8684c', '#c07e58', '#d89a70');
const bs = slab(BS, 16, 16, pal('#989080')[0]), bc = cobble(BC, pal('#5c5a66')[0]), bg = grass(BG, { flowers: pal('#f8f4e8', '#f0c848'), rare: 0.985 }), bw = water(BW), BLOOK = masonry(pal('#6a6258', '#847a6c', '#a09482', '#bcae98', '#dcccb0')), BTREAD = pal('#f8f0dc', '#c8c0ac', '#7c766c');
const BRISE = [{ on: [[13, 6, 30, 15]], h: 1, look: BLOOK, tread: BTREAD, steps: [[19, 25]] }, { on: [[0, 6, 10, 13]], h: 1, look: BLOOK, tread: BTREAD, steps: [[3, 7]] }, { on: [[33, 6, 43, 13]], h: 1, look: BLOOK, tread: BTREAD, steps: [[36, 40]] }]; BRISE.sky = 96;
function berlin(S) {
  const tall = casts(S, BERLIN); if (S.textures.exists('lg_berlin17')) return 'lg_berlin17'; const W = S.map.width, sl = swell(W, S.map.height, 56, 27), R = [roofs(W, 97, 20, 40, 44, 45, 'onn^i'), roofs(W, 98, 16, 28, 36, 52, 'n^nn|'), roofs(W, 99, 6, 16, 30, 59, 'n^nn')], SK = cloudy(...pal('#5c9cd4', '#e4f0f4', '#ffffff'), 94), C = [pal('#9cb4d0', '#acc2da', '#c8d8e8', '#c8d8e8'), pal('#74889c', '#8898a8', '#a8b4bc', '#f8e0a8'), pal('#50606e', '#64727e', '#8c969c', '#ffdc98')];
  const beds = [[224, 384, 304, 464], [416, 384, 496, 464]];
  return land(S, 'lg_berlin17', { rise: BRISE, tall,
    at(x, y, n, r, m) {
      if (y < 98) return city(R, C, SK, x, y, n); const s = sl(x, y);
      const wet = (y < 304 && ((x >= 176 && x < 208) || (x >= 496 && x < 528))) || (y >= 272 && y < 304 && x >= 176 && x < 528);
      if (wet) { if (y >= 270 && x >= 336 && x < 384) { const e = Math.min(x - 336, 383 - x); return e < 3 ? BS[e === 1 ? 4 : e ? 1 : 3] : e < 5 ? BS[0] : step(BS, 0.5 + n * 0.4 - ((y + (x >> 3) * 5) % 12 === 0 || x % 8 === 0 ? 0.26 : 0), x, y); } const inside = x >= 208 && x < 496, d = inside ? Math.min(y - 272, 303 - y) : y < 272 ? Math.min(x < 300 ? x - 176 : x - 496, x < 300 ? 207 - x : 527 - x) : Math.min(303 - y, x < 300 ? x - 176 : 527 - x); if (d < 3) return BS[d ? 1 : 3]; return surf(bw, BW[5], d - 2, x, y, n, r, m, 0.03); }
      if (y < 272 && x >= 208 && x < 496) { const e = Math.min(x - 208, 495 - x, y > 208 ? 99 : 99), k = Math.hypot((x - 352 - 8) / 1.7, y - 232); if (e < 5) return BS[e === 0 ? 4 : e < 4 ? 3 : 0]; if (y > 206 && k < 34 && (k > 31 || (k < 20 && k > 17))) return BR[1]; return bs(x, y, n * 0.8 + 0.16 + s, r, m); }
      for (const b of beds) { const e = ring(x, y, b), cx = (b[0] + b[2]) / 2, k = Math.hypot(x - cx, y - 424); if (e >= 0) { if (e < 3) return BS[e ? 1 : 4]; if (Math.abs(x - cx) < 4 || Math.abs(y - 424) < 4) return k < 22 ? BR[1] : step(BR, 0.4 + n * 0.4, x, y); if (k < 22) return k > 19 ? BS[4] : bg(x, y, n * 0.7 + 0.2, r, m); return bg(x, y, n * 0.7 + 0.16 + ((x >> 3) % 2 ? 0.1 : 0), r, m); } }
      if (y > 476) { const p = Math.min(y - 496, 514 - y) + wob(x, y, 3); return p > 0 ? step(BR, 0.34 + n * 0.5, x, y) : bg(x, y, n * 0.8 + 0.12 + s, r, m); }
      if (y >= 304 && x >= 176 && x < 528) { const k = Math.abs(x - 360); if (k > 44 && k < 48) return BR[1]; return bs(x, y, n * 0.8 + 0.12 + s, r, m); }
      return bc(x, y, n * 0.84 + 0.12 + s, r, m);
    },
    then(t) { scatter(30, 9, (x, y) => tuft(t, x, y, ['#3c6a48', '#5c8a50', '#90b468', '#d0dc9c']), [20, 480, 690, 526]); for (const [a] of beds) for (let k = 0; k < 40; k++) { const u = hash(k, a, 4) * 6.28, q = 5 + hash(k, a, 5) * 11; t.R(['#d8443e', '#f8f0e0', '#f0b838'][k % 3], a + 40 + Math.cos(u) * q, 424 + Math.sin(u) * q, 2, 2); } },
  });
}
const BERLIN = {
  ground: berlin, folk, art, more: EXTRA, rise: BRISE, haze: [104, '#e8f4f8', 0.28],
  set: [
    ['i_palace', 360, 208], ['i_liberal', 88, 208], ['i_poster', 152, 208], ['i_prof', 616, 208], ['i_poster', 544, 208], ['i_meet', 88, 416], ['i_clerk', 616, 416], ['i_general', 360, 432], ['i_hammer', 79, 512], ['i_steel', 664, 512], ...put([[10, 14], [34, 14], [16, 16], [28, 16], [20, 20], [24, 20]], 'z_lamp'), ...put([[16, 26], [28, 26], [11, 31], [17, 32], [27, 32], [33, 31]], 'i_linden', 'i_linden', 'i_lime', 'i_linden', 'i_plane', 'i_lime'),
    ['i_hedgeH', 264, 384], ['i_hedgeH', 456, 384], ['i_hedgeH', 264, 480], ['i_hedgeH', 456, 480], ['i_hedgeV', 216, 466], ['i_hedgeV', 504, 466],
    one('i_linden', 1, 17), one('i_linden', 9, 21), one('i_linden', 42, 18), at('i_bench', 13, 21, 15, 21), at('i_bench', 29, 21, 31, 21), at('i_cab', 35, 20, 39, 20), at('q_barrels', 1, 28, 3, 28), at('q_stbread', 32, 27, 33, 27), at('i_milk', 40, 27, 41, 27), at('x_table', 3, 18, 5, 18), one('y_rose', 14, 12), one('y_rose', 29, 12), one('z_lamp', 12, 20), one('z_lamp', 32, 20), at('i_bedR', 20, 31, 23, 31),
    ['i_gala', 88, 326, { zy: 900 }], ['v_duck', 250, 292], ['v_duck', 274, 298], ['v_duck', 440, 294, { flip: 1 }],
  ],
  busy: [['i_prussian', 302, 226, 0], ['i_prussian', 418, 226, 1], ['i_steelman', 146, 516, 1], ['i_red', 48, 436, 0], ['i_red', 164, 452, 1], ['i_berliner', 236, 356, 0], ['i_frau', 466, 358, 1], ['i_kindB', 330, 462, 0], ['i_frau', 596, 226, 0], ['i_berliner', 62, 300, 0], ['i_steelman', 636, 524, 1], ['i_kindB', 404, 510, 1]],
  walks: [{ sprite: 'i_frau', path: [[18, 19.6], [28, 19.6]], speed: 12, pause: 2800 }, { sprite: 'i_prussian', path: [[23, 17.2], [23, 21.6]], speed: 13, pause: 2600 }, { sprite: 'i_berliner', path: [[38, 13], [38, 16.6], [35, 21.6]], speed: 11, pause: 3200 }, { sprite: 'n_dog', path: [[14, 30.4], [30, 30.4]], speed: 20, pause: 3200 }],
  smoke: [[88, 414, 0xc8ccd0], [26, 104, 0xa8a4a8]], fires: [[88, 494, 24]], front: [['i_limeB', 40, 570, { s: 2.1 }], ['i_linden', 670, 590, { s: 2 }]],
};

// ------------------------------------------------------------ London, 1908
const LS = pal('#80788a', '#988e9c', '#b0a6ac', '#cabeba', '#e8dcd0'), LC = pal('#5c586a', '#706a7a', '#88808c', '#a4989c', '#c8bab4'), LR = pal('#4c4858', '#5a5564', '#6a6472', '#807884', '#a0969a'), LW = pal('#345874', '#467088', '#6890a0', '#9cb8bc', '#ccdcd4', '#fffdf4'), LK = pal('#a47a70', '#bc9080', '#d4aa94');
const ls = slab(LS, 24, 16, pal('#8c8292')[0]), lc = slab(LC, 14, 9, pal('#585464')[0]), lr = cobble(LR, pal('#444050')[0]), lw = water(LW), LLOOK = masonry(pal('#5c566a', '#767082', '#928a96', '#b0a6aa', '#d0c4c0')), LTREAD = pal('#f4e8e0', '#c0b4b8', '#746c7c');
const LRISE = [{ on: [[0, 6, 43, 14]], h: 1, look: LLOOK, tread: LTREAD, steps: [[2, 5], [19, 25], [38, 41]] }]; LRISE.sky = 96;
function london(S) {
  const tall = casts(S, LONDON); if (S.textures.exists('lg_london17')) return 'lg_london17'; const W = S.map.width, sl = swell(W, S.map.height, 56, 37), R = [roofs(W, 97, 22, 44, 42, 65, 'oni^|'), roofs(W, 98, 16, 30, 32, 72, '^^n^i|'), roofs(W, 99, 6, 18, 28, 79, '^n^^')], SK = cloudy(...pal('#8c9cc4', '#fcdcc4', '#fff4e8'), 94), C = [pal('#bcaec4', '#ccbccc', '#e0d0d4', '#e0d0d4'), pal('#8c809c', '#9e90a4', '#bcacb4', '#ffe0a8'), pal('#625a78', '#746a84', '#988c9c', '#ffd898')];
  const bas = [[144, 304, 224, 368], [464, 304, 544, 368]];
  return land(S, 'lg_london17', { rise: LRISE, tall,
    at(x, y, n, r, m) {
      if (y < 98) return city(R, C, SK, x, y, n); const s = sl(x, y);
      if (y < 240) { if (y > 208 && y < 212) return LS[y === 209 ? 4 : 1]; return y >= 212 ? ls(x, y, n * 0.8 + 0.16 + s, r, m) : lc(x, y, n * 0.8 + 0.2 + s, r, m); }
      for (const b of bas) { const e = ring(x, y, b); if (e >= 0) return e < 7 ? (e === 0 ? LS[1] : e < 2 ? LS[4] : e < 6 ? step(LS, 0.62 + n * 0.3 - ((x + y) % 18 === 0 ? 0.2 : 0), x, y) : LS[0]) : y < b[1] + 14 ? step(LS, 0.1 + n * 0.3, x, y) : surf(lw, LW[5], e - 6, x, y, n, r, m, 0.02); if (e >= -3) return LS[e === -1 ? 0 : 2]; }
      if (y >= 464 && y < 512) { const e = Math.min(y - 464, 511 - y); if (e < 3) return LS[e === 0 ? 4 : e === 1 ? 2 : 0]; return rut(y - 480, x, y, 22) ? LR[0] : lr(x, y, n * 0.8 + 0.1 + s, r, m); }
      if (y >= 512) return lc(x, y, n * 0.8 + 0.2 + s, r, m);
      const k = Math.hypot((x - 360) / 1.3, y - 340); if (k < 66 && (k > 62 || (k > 46 && k < 48))) return LK[k > 62 ? 0 : 1]; const gx = (x - 360 + 960) % 96, gy = (y - 336 + 960) % 96; if (gx < 3 || gy < 3) return step(LK, 0.3 + n * 0.4, x, y);
      return ls(x, y, n * 0.84 + 0.12 + s, r, m);
    },
    then(t) { scatter(26, 9, (x, y) => t.E('#8c8496', x, y, 8 + (x % 7), 2, 0.4), [20, 260, 690, 450]); scatter(10, 17, (x, y) => { t.E('#9aa6bc', x, y, 11, 2.6, 0.7); t.R('#fbe4d4', x - 6, y - 1, 6, 1); }, [30, 474, 680, 506]); },
  });
}
const LL = [[18, 14], [26, 14], [16, 18], [28, 18], [16, 27], [28, 27], [8, 28], [36, 28]];
const LONDON = {
  ground: london, folk, art, more: EXTRA, rise: LRISE, haze: [110, '#ffe4d4', 0.34],
  set: [
    ['i_hall', 146, 208], ['i_middle', 408, 192], ['i_votes', 536, 192], ['i_painter', 648, 192], ['i_steeple', 276, 208], ['i_pillar', 40, 192], ['i_column', 360, 336], ['i_platform', 360, 432], ['i_news', 616, 336], ['i_cycles', 88, 400], ['i_bus', 656, 440], ...put(LL, 'i_lampL'), ...put([[3, 32], [15, 32], [33, 32], [41, 32]], 'i_plane', 'i_plane', 'y_roseB', 'y_rose'),
    ['i_jet', 184, 354], ['i_jet', 504, 354], at('i_bench', 6, 17, 8, 17), at('i_bench', 34, 25, 36, 25), at('i_bedR', 3, 20, 6, 20), ['i_cab', 570, 496, 33, 30, 38, 30], at('q_stfruit', 1, 26, 2, 26), at('i_bedR', 30, 17, 33, 17), at('z_flowers', 11, 24, 14, 24), one('y_rose', 15, 12), one('y_roseB', 19, 12), one('y_rose', 29, 11), one('i_lime', 37, 10), at('i_bedR', 21, 32, 24, 32), one('i_lampL', 42, 18), one('i_lampL', 1, 18),
    ['i_gala', 474, 126, { zy: 900 }],
  ],
  busy: [['i_suff', 310, 446, 0], ['i_suff', 404, 458, 1], ['i_suffB', 340, 462, 0], ['i_ladyL', 374, 460, 1], ['i_bobby', 276, 436, 0], ['i_clerkL', 446, 398, 1], ['i_ladyL', 128, 292, 0], ['i_kidL', 236, 372, 1], ['i_lad', 150, 510, 1], ['i_lad', 210, 502, 0], ['i_clerkL', 590, 366, 0], ['i_ladyL', 340, 214, 0], ['i_kidL', 536, 390, 0], ['i_bobby', 596, 226, 1]],
  walks: [{ sprite: 'i_clerkL', path: [[7, 13.2], [22, 13.2]], speed: 12, pause: 2800 }, { sprite: 'i_ladyL', path: [[12, 23.4], [12, 26.6], [30, 27.4]], speed: 11, pause: 3000 }, { sprite: 'i_suff', path: [[27, 13.2], [40, 13.2], [40, 18]], speed: 12, pause: 2600 }, { sprite: 'n_dog', path: [[30, 24], [37, 26.6]], speed: 20, pause: 3400 }],
  smoke: [[356, 104, 0xb8acb8], [588, 100, 0xb8acb8]], lamps: glows(LL, 49), front: [['i_lime', 40, 580, { s: 2 }], ['i_plane', 680, 590, { s: 2 }]],
};

// ------------------------------------------------------------ Sydney, 1901
const YS = pal('#b07c4c', '#c89460', '#dcac74', '#eec890', '#fff0c8'), YC = pal('#a07858', '#b48c68', '#c8a27c', '#dcba94', '#f4dcb8'), YG = pal('#7c8444', '#969a50', '#b4b45c', '#d8d07c', '#f4e8a8'), YE = pal('#a8683c', '#c07e4a', '#d4985e', '#e4b47c', '#f8d4a4'), YW = pal('#0c6c94', '#1484a8', '#34a4bc', '#74c8cc', '#b4e8dc', '#ffffff');
const ys = slab(YS, 18, 12, pal('#bc8a58')[0]), yc = cobble(YC, pal('#94704f')[0]), yg = grass(YG, { flowers: pal('#fff4d8', '#f0b838', '#e86a5a'), rare: 0.985 }), ye = dirt(YE), yw = water(YW), YLOOK = masonry(pal('#8c5c38', '#a8744a', '#c48e5c', '#dcaa74', '#f4cc98')), YTREAD = pal('#fff4d4', '#e4bc88', '#a87c54');
const YRISE = [{ on: [[0, 6, 20, 14]], h: 1, look: YLOOK, tread: YTREAD, steps: [[9, 12]], side: [{ at: 'e', rows: [9, 11], w: 2 }] }]; YRISE.sky = 96;
function sydney(S) {
  const tall = casts(S, SYDNEY); if (S.textures.exists('lg_sydney17')) return 'lg_sydney17'; const W = S.map.width, sl = swell(W, S.map.height, 56, 47), hillA = roofs(W, 78, 2, 8, 60, 85, 'oo^'), hillB = new Float32Array(W + 8).map((_, x) => 74 - noise(x, 3, 70, 8) * 26 - noise(x, 5, 14, 9) * 5), SK = cloudy(...pal('#2c94dc', '#d4f0f4', '#ffffff'), 60), HC = pal('#5c8a94', '#70a09c', '#90b8a4'), CT = pal('#c0845c', '#d8a070', '#f0c890', '#5a7a90'), near = roofs(W, 99, 4, 16, 34, 88, '^n^^o');
  return land(S, 'lg_sydney17', { rise: YRISE, tall,
    at(x, y, n, r, m) {
      if (y < 98) { const gap = x > 210 && x < 480; if (!gap && y >= near.T[x]) return city([near, near], [CT, CT], SK, x, y, n); const bay = Math.abs(x - 350) < 210; if (y >= 62 && (gap || bay) && y > 62 + wob(x, 2, 2)) return y < 64 ? YW[4] : surf(yw, YW[5], 97 - y, x, y, n * 0.9, r, m, 0.05); if (y >= hillB[x] - (Math.abs(x - 350) < 60 ? -22 : 0)) return step(HC, 0.35 + n * 0.5 + (hillB[x + 6] > hillB[x] ? 0.2 : 0), x, y); return SK(x, y, n); }
      const s = sl(x, y), wetR = x >= 416 && y >= 320, wetB = y >= 432;
      if (x >= 320 && x < 384 && y >= 430) return x < 323 || x > 380 ? YE[0] : DECK(x, y, n);
      if (wetR || wetB) { const top = wetB && x < 416 ? y - 432 : y - 320; if (top < 14) return top < 2 ? YS[4] : quay(YS, x, y, n); const d = Math.min(top - 14, x >= 416 && y < 432 ? x - 416 : 99); if (x >= 416 && x < 420 && y < 440) return YS[x < 418 ? 1 : 0]; const c = surf(yw, YW[5], d, x, y, n, r, m, 0.01); return x >= 384 && x < 392 && wetB ? mix(c, [26, 12, 60], 0.34) : c; }
      if (y < 240 && x < 336) { const p = Math.min(x - 128, 176 - x) + wob(y, x, 3), q = Math.min(y - 188, 212 - y) + wob(x, y, 4); if ((p > 0 && y > 188) || q > 0) return ye(x, y, n * 0.8 + 0.2 + s, r, m); return yg(x, y, n * 0.8 + 0.12 + s, r, m); }
      if ((x >= 416 && y >= 288) || (x >= 384 && y >= 352) || (y >= 390 && y < 432)) { const e = y >= 390 && x < 384 ? y - 390 : 9; return e < 2 ? YS[e ? 1 : 4] : ys(x, y, n * 0.8 + 0.16 + s, r, m); }
      const rd = Math.min(y - 300, 330 - y) + wob(x, y, 4); if (rd > 0 && x < 416) return rut(y - 304, x, y, 16) ? YE[r > 0.4 ? 1 : 0] : ye(x, y, n * 0.8 + 0.16 + s, r, m);
      return yc(x, y, n * 0.84 + 0.12 + s, r, m);
    },
    then(t) { scatter(40, 9, (x, y) => tuft(t, x, y, ['#7c8444', '#a0a050', '#d0c470', '#fbf0b4']), [18, 104, 330, 226]); for (const x of [40, 120, 200, 280, 460, 560, 660]) { const y = x < 400 ? 434 : 322; t.R('#5a3a30', x, y, 6, 8); t.R('#c89a68', x, y, 6, 2); t.R('#8a5a40', x + 1, y + 2, 2, 6); } },
  });
}
const SYDNEY = {
  ground: sydney, folk, art, more: EXTRA, rise: YRISE,
  set: [
    ['i_gov', 152, 192], ['i_wool', 504, 192], ['i_clock', 398, 208], ['i_dray', 648, 160], ['z_cottonbales', 600, 240], ['z_cottonbales', 88, 352], ['i_crane2', 264, 352], ['i_mail', 514, 500], ['i_arch', 176, 290], ['i_lampL', 320, 432, 19, 26, 19, 26], one('i_lampL', 24, 20), ...put([[2, 9], [17, 8], [19, 13], [3, 19], [41, 16], [2, 23]], 'i_gumA', 'i_gumB', 'i_gumC', 'i_gumC', 'i_gumA', 'i_gumB'),
    at('q_sheep', 1, 12, 2, 12), at('q_sheep', 4, 13, 5, 13, { flip: 1 }), one('i_gumB', 15, 13), one('i_gumA', 27, 7), at('i_wheat', 25, 15, 27, 15), at('i_boxes', 34, 16, 36, 16), at('i_netpots', 9, 25, 11, 25), at('q_net', 14, 26, 16, 26), at('q_barrels', 2, 26, 4, 26), at('i_trunks', 9, 22, 11, 22), at('q_stfruit', 14, 16, 15, 16), at('q_wool', 21, 21, 22, 21), at('i_boxes', 40, 12, 42, 12), one('y_roseB', 4, 7), one('y_roseB', 14, 9), at('q_sheep', 36, 7, 37, 7), at('z_cottonbales', 23, 16, 25, 16, {}),
    ['i_gala', 584, 116, { zy: 900 }], ['x_flagU', 320, 232], ['c15_crates', 684, 318],
  ],
  busy: [['i_wharfie', 294, 366, 1], ['i_wharfieB', 330, 470, 0], ['i_wharfie', 372, 486, 1], ['i_drover', 114, 226, 1], ['i_miss', 148, 316, 0], ['i_sirS', 210, 318, 1], ['i_kidS', 128, 324, 0], ['i_jack', 612, 314, 0], ['i_miss', 226, 214, 0], ['i_drover', 676, 174, 1], ['i_kidS', 246, 424, 0], ['i_wharfieB', 566, 244, 1], ['i_sirS', 450, 222, 0]],
  walks: [{ sprite: 'i_miss', path: [[7, 13.2], [18, 13.4]], speed: 11, pause: 3000 }, { sprite: 'i_wharfie', path: [[24, 17], [24, 23], [21.5, 25.6]], speed: 12, pause: 2600 }, { sprite: 'i_jack', path: [[31, 18.4], [40, 18.4]], speed: 12, pause: 2800 }, { sprite: 'r_grey', path: [[5, 18.6], [16, 18.6]], speed: 13, pause: 3400 }],
  smoke: [[502, 392, 0xd0ccd0], [532, 392, 0xd0ccd0]], front: [['i_gumA', 60, 590, { s: 2, tint: 0x90a0b0 }]],
};

// ------------------------------------------------------------ a railway station, August 1914
const TS = pal('#8c6a64', '#a4807a', '#bc968a', '#d4b09c', '#f4d4b4'), TB = pal('#5a4448', '#705654', '#886c64', '#a48678', '#c4a890'), TL = pal('#4a3c44', '#5e4c50', '#746060', '#907a72', '#b89c88'), TK = pal('#a8583c', '#c0704a', '#d88c60'), TSTEEL = pal('#f8e0c0', '#a0909c');
const ts = slab(TS, 20, 14, pal('#947068')[0]), tb = weave(TB, pal('#4e3c42')[0]), tl = cobble(TL, pal('#3c3038')[0]), TLOOK = masonry(pal('#6a4a44', '#865e52', '#a27664', '#c0947a', '#e0b898')), TTREAD = pal('#fff0d8', '#d4b49c', '#8a6a64');
const TRISE = [{ on: [[0, 6, 43, 12]], h: 1, look: TLOOK, tread: TTREAD, steps: [[3, 7], [16, 26], [34, 37]] }]; TRISE.sky = 96;
function station(S) {
  const tall = casts(S, STATION); if (S.textures.exists('lg_station17')) return 'lg_station17'; const W = S.map.width, sl = swell(W, S.map.height, 56, 57), R = [roofs(W, 97, 22, 42, 44, 95, 'o^ni|'), roofs(W, 98, 14, 28, 36, 102, '^n^|n'), roofs(W, 99, 6, 16, 30, 109, '^^n^')], SK = cloudy(...pal('#7a70a8', '#ffb878', '#ffdcb0'), 96), C = [pal('#c89098', '#d8a09c', '#ecb8a4', '#ecb8a4'), pal('#906474', '#a4747c', '#c4948c', '#ffe0a0'), pal('#604456', '#745462', '#987478', '#ffd088')];
  const track = (y, a, x, n, r, m) => { const j = y - a, H = a === 272 ? 48 : 32, cross = (x >= 96 && x < 144) || (x >= 560 && x < 608); if (cross) return j < 2 || j > H - 3 ? DECK(x, 1, n) : DECK(x, y, n); if (j < 6) return j < 1 ? TS[4] : j < 3 ? TS[3] : TS[0]; if (j < 10) return mix(TL[0], [20, 10, 30], 0.3); const q = H === 48 ? [20, 34] : [15, 25]; for (const k of q) { if (j === k || j === k + 1) return TSTEEL[j - k]; if (j === k + 2) return TL[0]; } if (j > q[0] - 5 && j < q[1] + 6 && x % 11 < 5) return step(pal('#4c342e', '#68483a', '#84604a'), 0.3 + hash(x / 11 | 0, a, 3) * 0.4 + n * 0.2, x, y); return j > H - 3 ? TS[1] : tl(x, y, n * 0.8 + 0.1, r, m); };
  return land(S, 'lg_station17', { rise: TRISE, tall,
    at(x, y, n, r, m) {
      if (y < 98) return city(R, C, SK, x, y, n); const s = sl(x, y);
      if (y < 216) return y > 200 && y < 203 ? TS[y === 201 ? 4 : 1] : ts(x, y, n * 0.8 + 0.18 + s, r, m);
      if (y >= 272 && y < 320) return track(y, 272, x, n, r, m); if (y >= 384 && y < 416) return track(y, 384, x, n, r, m);
      for (const e of [271 - y, y - 320, 383 - y, y - 416]) if (e >= 0 && e < 9) return e < 5 ? (e === 0 ? TS[4] : step(TS, 0.72 + n * 0.3 - (x % 16 === 0 ? 0.3 : 0), x, y)) : e < 7 ? pal('#f4e0b0')[0] : TS[1];
      if (y < 272 || (y >= 320 && y < 384)) { const k = (Math.abs(x - 352) + Math.abs(((y - (y < 272 ? 244 : 352)) * 1.6))) % 56; return k < 2 ? step(TK, 0.4 + n * 0.3, x, y) : tb(x, y, n * 0.8 + 0.16 + s, r, m); }
      return ts(x, y, n * 0.84 + 0.12 + s, r, m);
    },
    then(t) { scatter(60, 9, (x, y) => t.R(['#e84a5a', '#f8f0e8', '#f8c848', '#e88ab0'][Math.floor(x) % 4], x, y, 2, 1), [180, 324, 470, 340]); scatter(40, 19, (x, y) => t.R(['#e84a5a', '#f8f0e8', '#f8c848', '#e88ab0'][Math.floor(x) % 4], x, y, 2, 1), [60, 470, 260, 520]); },
  });
}
const TLA = [[10, 15], [30, 15], [12, 22], [28, 22], [16, 28], [26, 28]];
const STATION = {
  ground: station, folk, art, more: EXTRA, rise: TRISE, haze: [120, '#ffb890', 0.36],
  set: [
    ['i_station', 344, 208], ['i_family', 88, 192], ['i_diplo', 616, 192], ['i_water', 204, 160], ['i_signal', 504, 160], ['i_train', 328, 318], ['i_flower', 136, 480], ['i_board', 488, 368], ['i_army', 648, 496], ['i_wcrane', 56, 496], ...put(TLA, 'i_lampT').map(q => q[1] === 200 ? [q[0], 190, q[2]] : q),
    ['i_wagonA', 202, 412], ['i_wagonB', 304, 412], ['i_wagonA', 406, 412], at('i_trunks', 13, 15, 15, 15), at('i_bench', 27, 15, 29, 15), at('i_trunks', 16, 22, 18, 22), at('i_bench', 2, 22, 4, 22), at('i_boxes', 38, 21, 40, 21), at('i_boxes', 19, 31, 21, 31), at('x_kegs', 29, 28, 30, 28), at('i_bench', 40, 15, 42, 15), at('i_milk', 1, 15, 2, 15), at('z_flowers', 3, 26, 6, 26), at('q_stbread', 22, 28, 23, 28), one('i_autumn', 1, 12), one('i_autumn', 42, 12), one('y_rose', 14, 11), one('y_rose', 28, 11), at('i_trunks', 40, 26, 42, 26), one('i_lampT', 40, 22),
    ['i_gala', 196, 208, { zy: 900 }], ['i_gala', 510, 208, { zy: 900 }],
  ],
  busy: [['i_troop', 250, 336, 0], ['i_troopB', 286, 344, 1], ['i_troopC', 340, 338, 0], ['i_wifeT', 362, 342, 1], ['i_mother', 312, 352, 0], ['i_girlT', 160, 494, 0], ['i_porterT', 214, 252, 1], ['i_troop', 596, 508, 0], ['i_troopB', 572, 484, 0], ['i_wifeT', 446, 238, 0], ['i_girlT', 470, 246, 1], ['i_mother', 64, 226, 0], ['i_troopC', 420, 348, 1], ['i_porterT', 344, 470, 0]],
  walks: [{ sprite: 'i_porterT', path: [[11, 14.6], [24, 14.6]], speed: 12, pause: 2800 }, { sprite: 'i_troop', path: [[7, 21], [7, 15.6], [16, 15.6]], speed: 13, pause: 2600 }, { sprite: 'i_wifeT', path: [[18, 26.8], [33, 26.8]], speed: 11, pause: 3200 }, { sprite: 'i_troopB', path: [[33, 27.6], [33, 21.6]], speed: 12, pause: 2800 }],
  smoke: [[430, 258, 0xe8d8cc], [150, 96, 0xa08890]], lamps: [...TLA, [40, 22]].flatMap(([c, r]) => [-11, 11].map(d => [c * 16 + 8 + d, r * 16 - 32, { drop: 40, r: 24, halo: 7 }])), front: [['i_trunks', 50, 562, { s: 2.4 }], ['i_boxes', 660, 566, { s: 2.2 }]],
};

export const WORLDS = { paris: PARIS, mill: MILL, berlin: BERLIN, london: LONDON, sydney: SYDNEY, station: STATION };

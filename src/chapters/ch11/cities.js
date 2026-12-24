// Florence, London and Versailles. Three cities, three kinds of stone and light:
//   Florence    warm morning, honey stone, arched stores under the upper street, the river walled in
//   London      after rain: wet blue cobbles, dark brick, masts at the river stairs
//   Versailles  white gravel and clipped green, falling in terraces from the palace to the canal
import { sh } from '../../core/paintkit.js';
import { land, pal, slab, cobble, earth, grass, planks, water, weave, mix, inBox, hash, noise, castersOf, stamp } from '../../core/terrain.js';
import { masonry, bank } from '../../core/height.js';
import { FOLK, pick } from './goods.js';

const tall = (S, set, no = /none/) => castersOf(S, S.area.c11.decor.filter(d => !no.test(d[0])), set);
// a stone wall down both sides of the map
function wallSides({ R }, col, H, skip = () => false) { for (let y = 0; y < H; y += 8) for (const x of [0, 624]) { if (skip(x, y)) continue; const c = sh(col, hash(y, x, 5) - 0.3); R(sh(c, -1.6), x, y, 16, 8); R(c, x + 1, y, 14, 7); R(sh(c, 0.8), x + 1, y, 14, 1); if (y % 24 === 0) R(sh(c, 1), x + (x ? 0 : 9), y, 7, 6); } }
const rail = ({ R }, x0, x1, y, col, gaps) => { for (let x = x0; x < x1; x++) { if (gaps.some(g => x >= g[0] * 16 - 3 && x < g[1] * 16 + 19)) continue; R(sh(col, 0.9), x, y - 8, 1, 2); R(sh(col, -0.4), x, y - 1, 1, 2); const u = x % 6; if (u < 3) R(sh(col, u ? (u === 2 ? -0.7 : 0.2) : 0.7), x, y - 6, 1, 5); if (x % 48 < 5) R(sh(col, x % 48 < 1 ? 1 : x % 48 > 3 ? -0.6 : 0.3), x, y - 10, 1, 11); } };

// ------------------------------------------------------------ Florence
const FS = pal('#a8906c', '#b9a17c', '#c9b28c', '#d8c49e', '#e4d4b2'), FR = pal('#a06850', '#b2785c', '#c28a6a', '#d09c7a'), FD = pal('#7a6a5c')[0];
const fslab = slab(FS, 26, 15, pal('#8a7558')[0]), fbrick = weave(FR, pal('#8a5844')[0]), fstreet = slab(pal('#8c8276', '#9d9284', '#aea292', '#c0b4a2'), 17, 10, pal('#6c6258')[0]), arno = water(pal('#3f6a58', '#4b7a64', '#5a8a70', '#709c80', '#94b698', '#d4e4c8')), pier = planks(pal('#5a3e2c', '#7a583c', '#92694a', '#a87c58', '#bb9068'), 6);
const FSTONE = masonry(pal('#7a6248', '#a88c68', '#b89c76', '#c8ae88', '#d6be9a'), 16, 8), FSTEP = pal('#eee0c4', '#c0ab88', '#76624e');
const arches = (x, t, H, n) => {   // shops and stores in the arches under the upper street
  const u = x % 44 - 22, a = Math.abs(u), top = t - 15, d = top < 0 ? Math.hypot(u, top) : a; if (d >= 14) return FSTONE(x, t, H, n); if (d >= 11) return pal(top < 0 && Math.floor(Math.atan2(top, u) * 5) & 1 ? '#d8c4a0' : '#e8d8b8')[0];
  if (d >= 9.6) return [54, 36, 48]; const k = Math.floor(x / 44) % 4; if (k === 1) return t > 22 ? pal('#8a5a38', '#a87048')[x % 5 ? 1 : 0] : mix([240, 170, 90], [110, 62, 58], Math.min(1, d / 10)); if (k === 3) return pal('#5a4030', '#6e5038')[x % 4 ? 1 : 0]; return mix([64, 44, 56], [36, 24, 44], t / H);
};
const FRISE = [
  { on: [[0, 0, 39, 21]], h: 2, look: FSTONE, tread: FSTEP, steps: [[18, 21]] },
  { on: [[0, 0, 39, 10]], h: 2, look: arches, tread: FSTEP, steps: [[5, 7], [18, 21], [32, 34]] },
];
function florence(S) {
  return land(S, 'c11_florenceland', { rise: FRISE,
    at(x, y, n, r, m) {
      if (y >= 368) { if (y < 392 && x >= 288 && x < 352) return pier(x, y, n); return arno(x, y, n, r, m); }
      if (Math.abs(x - 320) < 22) return Math.abs(x - 320) > 19 ? FS[4] : fstreet(x, y, n, r);
      if (y > 206 && y < 238) return y < 209 || y > 235 ? FS[4] : fstreet(x, y, n, r);
      if (y < 176) { if (y > 150 && y < 154) return FR[1]; return y < 60 ? fstreet(x, y, n * 0.8, r) : fslab(x, y, n, r); }
      const gx = (x + 8) % 96, gy = (y - 238) % 58; if (y > 238 && (gx < 8 || gy < 7)) return FS[gx === 0 || gy === 0 ? 1 : 3];
      return y > 238 ? fbrick(x, y, n) : fslab(x, y, n, r);
    },
    tall: tall(S, FLORENCE.set, /easel/),
    then(t) {
      const { R, A, E } = t; wallSides(t, '#c0a47c', 368);
      for (const x of [292, 344]) for (const y of [374, 390]) { R('#3a2a2a', x, y - 6, 4, 14); R('#b08a60', x, y - 7, 2, 12); }
      for (let x = 24; x < 620; x += 56) if (Math.abs(x - 320) > 40) { E('#2a2430', x, 362, 3, 3); E('#8a8078', x, 361, 1.6, 1.6); }
      for (let i = 0; i < 40; i++) R(['#efe9da', '#c07a58', '#8a6a48'][i % 3], 330 + hash(i, 1, 71) * 80, 96 + hash(i, 2, 71) * 50, 2, 1);   // marble chips
      rail(t, 16, 624, 176, '#d8c4a0', [[5, 7], [18, 21], [32, 34]]); rail(t, 16, 624, 352, '#cdb692', [[18, 21]]);
    },
  });
}
export const FLORENCE = {
  ground: florence, folk: FOLK, art: pick('e_tuscan', 'e_frontB', 'e_tub'),
  rise: FRISE, haze: [120, '#fae0b8', 0.3], front: [['e_frontB', 320, 478, { k: 0.1, tint: 0x9a90b0 }]],
  set: [
    ['e_tuscan', 151, 34, 1, 0, 18, 1], ['e_tuscan', 489, 34, 21, 0, 38, 1], ['k_marble', 382, 124, 23, 7, 25, 7], ['k_lime', 292, 150, 17, 9, 18, 9],
    ['k_fountain', 328, 254, 19, 15, 21, 15], ['k_stallA', 216, 302, 11, 18, 16, 18], ['k_stallB', 400, 300, 24, 18, 26, 18], ['k_cloths', 580, 250, 34, 15, 38, 15, { zy: 240 }], ['k_cargo', 424, 346, 25, 21, 27, 21], ['k_cart', 152, 346, 8, 21, 11, 21], ['k_cyp', 40, 172, 2, 10, 2, 10], ['k_cyp', 408, 172, 25, 10, 25, 10], ['k_cyp', 600, 172, 37, 10, 37, 10],
    ['e_tub', 260, 172, 16, 10, 16, 10], ['e_tub', 372, 172, 23, 10, 23, 10], ['k_barge', 460, 412], ['k_barge', 180, 418, { flip: 1 }], ['k_rowboat', 380, 404], ['k_rowboat', 560, 420],
  ],
  tiles: { C: 'k_cyp' }, walls: [],
  busy: [['k_mason', 420, 130, 1], ['k_baker', 250, 306, 1], ['k_lady', 432, 306, 0], ['k_lady', 556, 264, 0]],
  walks: [
    { sprite: 'k_gent', path: [[12, 13.6], [17, 13.4], [27, 13.6]], speed: 18, pause: 2600 }, { sprite: 'k_porter', path: [[19.4, 21.6], [19.4, 17], [17.4, 14], [19.4, 11.6]], speed: 22, pause: 1800 },
    { sprite: 'k_kid', path: [[23, 13.4], [27, 14.6], [29, 13.6]], speed: 34, pause: 900 }, { sprite: 'k_mule', path: [[2, 14.2], [10, 14]], speed: 13, beat: 310, pause: 4200 },
  ],
  sways: [{ key: 'k_skiff', x: 90, y: 424, to: { x: 150 }, ms: 22000 }], smoke: [[190, 12], [560, 8]],
};

// ------------------------------------------------------------ London
const LC = pal('#4e5668', '#5c6476', '#6c7484', '#808894', '#98a0a8'), LS = pal('#747a88', '#848a96', '#969ca4', '#aab0b4');
const lcob = cobble(LC, pal('#3a4052')[0]), lslab = slab(LS, 20, 12, pal('#555b6c')[0]), lawn = grass(pal('#3f5a48', '#4c6a4e', '#5c7a56', '#728e64', '#90a87a')), thames = water(pal('#3a4a54', '#465862', '#546872', '#687c84', '#8a9ca0', '#c8d6d6')), stage = planks(pal('#443830', '#5e4c40', '#725e4e', '#887262', '#9c8674'), 7, false);
const LBRICK = weave(pal('#6e4440', '#80504a', '#905e54', '#a07062'), pal('#4e3438')[0]), LSTONE = masonry(pal('#434a5a', '#666e7e', '#78808e', '#8a929e', '#a0a8b0'), 15, 8), LSTEP = pal('#c4cad0', '#8c94a0', '#454c5e');
const lwall = (x, t, H, n) => t < 5 ? LS[t === 4 ? 0 : 3] : LBRICK(x, t, n);
const LRISE = [
  { on: [[0, 0, 39, 21]], h: 2, look: LSTONE, tread: LSTEP, steps: [[10, 15]] },
  { on: [[0, 0, 39, 13]], h: 1, look: lwall, tread: LSTEP, steps: [[3, 5], [13, 16], [19, 22], [31, 32]] },
  { on: [[15, 0, 17, 8]], h: 2, look: lwall, tread: LSTEP, steps: [[16, 17]] },
];
function london(S) {
  return land(S, 'c11_londonland', { rise: LRISE,
    at(x, y, n, r, m) {
      if (y >= 384 || (y >= 352 && (x < 160 || x >= 256))) return thames(x, y, n, r, m);
      if (y >= 352) return stage(x, y, n);
      if (y > 168 && y < 212) return y < 171 || y > 209 ? LS[3] : (Math.abs(Math.abs(y - 190) - 8) < 1.5 ? LC[0] : lcob(x, y, n, r, m));
      if (Math.abs(x - 320) < 18) return Math.abs(x - 320) > 15 ? LS[3] : lcob(x, y, n, r, m);
      if (inBox(x, y, [400, 250, 508, 340])) return x < 404 || x >= 504 || y < 254 || y >= 336 ? LS[3] : (Math.abs(x - 454) < 7 || Math.abs(y - 296) < 7) ? lslab(x, y, n, r) : lawn(x, y, n, r, m);   // a square with a green in it
      if (y < 168) return lslab(x, y, n, r);
      return (x > 250 || y < 300) && m > 0.3 ? lslab(x, y, n * 0.85, r) : lcob(x, y, n, r, m);
    },
    tall: tall(S, LONDON.set),
    then(t) {
      const { R, A, E } = t; wallSides(t, '#8a5e54', 352, (x, y) => !x && y >= 176 && y < 208);
      for (const [x, y, w] of [[240, 186, 18], [420, 196, 14], [100, 192, 16], [322, 270, 9], [200, 300, 15], [330, 330, 10], [540, 330, 15], [520, 188, 12]]) { E('#3f4c64', x, y, w, 4); E('#7a90ac', x - 2, y - 1, w * 0.7, 2.2); E('#c4d4e4', x - w * 0.3, y - 1.6, w * 0.25, 0.9); }   // rain water
      for (let x = 24; x < 620; x += 64) if (x < 150 || x > 262) { E('#242a38', x, 362, 3, 3); E('#8890a0', x, 361, 1.6, 1.6); }
      for (const x of [164, 206, 250]) { R('#2a2430', x, 386, 4, 12); R('#7e6856', x, 385, 2, 11); }
    },
  });
}
export const LONDON = {
  ground: london, folk: FOLK, art: pick('e_brick', 'e_frontL', 'e_ship', 'e_sedan', 'e_books', 'e_sheets', 'e_green'), more: ['k_fountain'],
  rise: LRISE, haze: [130, '#b4c0d4', 0.35], front: [['e_frontL', 320, 482, { k: 0.1, tint: 0x8890b0 }]],
  set: [
    ['e_brick', 320, 40, 1, 0, 38, 1], ['e_sheets', 560, 174, 33, 10, 36, 10], ['e_sedan', 376, 172, 22, 10, 24, 10], ['k_stallA', 170, 292, 8, 18, 13, 18], ['k_cargo', 90, 348, 4, 21, 7, 21], ['k_hoist', 300, 350, 16, 21, 18, 21],
    ['e_green', 428, 286, 26, 17, 26, 17], ['e_green', 484, 330, 30, 20, 30, 20], ['k_well', 270, 262, 16, 15, 17, 15], ['k_cart', 580, 346, 35, 21, 37, 21],
    ['e_ship', 420, 426], ['e_ship', 86, 432, { flip: 1 }], ['k_barge', 208, 396], ['k_barge', 540, 408], ['k_rowboat', 320, 420],
  ],
  tiles: { L: 'k_lamp', N: 'e_books', K: 'k_cargo' }, walls: [],
  busy: [['e_seller', 356, 214, 1], ['k_docker', 236, 366, 0], ['e_maid', 200, 296, 1], ['k_gent', 416, 178, 0]],
  walks: [
    { sprite: 'k_gent', path: [[8, 11.6], [18, 11.8], [30, 11.6]], speed: 19, pause: 2600 }, { sprite: 'k_mule', path: [[36, 12.6], [22, 12.6]], speed: 14, beat: 310, pause: 4200 },
    { sprite: 'k_docker', path: [[12, 22.4], [12, 19.6], [20, 19.4]], speed: 22, pause: 1700 }, { sprite: 'k_lady', path: [[25, 18.4], [28.4, 18.5], [28.4, 20.6]], speed: 15, pause: 3200 }, { sprite: 'k_kid', path: [[22, 13.4], [21, 16], [23, 18]], speed: 34, pause: 900 },
  ],
  sways: [{ key: 'k_skiff', x: 330, y: 436, to: { x: 250 }, ms: 22000 }], smoke: [[80, 6], [250, 2], [420, 6], [560, 2]],
};

// ------------------------------------------------------------ Versailles and Paris
const VG = pal('#c4b494', '#d2c4a4', '#dfd2b4', '#eae0c6', '#f4ecd8'), VL = pal('#4a6e3e', '#587e46', '#689050', '#7ca45e', '#98ba74');
const gravel = earth(VG), vlawn = grass(VL), vslab = slab(pal('#bcb4a8', '#cac2b4', '#d8d0c2', '#e6dfd0'), 20, 12, pal('#968c80')[0]), canal = water(pal('#33687c', '#3f788c', '#4e8a9c', '#669eac', '#8cbcc0', '#d8eeea')), box = pal('#33543a', '#44683f', '#5a7e48');
const VSTONE = masonry(pal('#948878', '#c8bca8', '#d6cab6', '#e2d8c4', '#eee6d4'), 18, 7), VSTEP = pal('#f6efe0', '#ccc0ac', '#867a6c');
const VRISE = [
  { on: [[0, 0, 39, 22]], h: 1, look: VSTONE, tread: VSTEP, steps: [[14, 25]] },
  { on: [[0, 0, 39, 15]], h: 1, look: VSTONE, tread: VSTEP, steps: [[2, 4], [11, 12], [17, 22], [31, 35]] },
  { on: [[0, 0, 39, 10]], h: 1, look: VSTONE, tread: VSTEP, steps: [[7, 9], [17, 22], [35, 37]] },
];
// beds cut like embroidery: dark box hedge scrolls over red earth and flowers
const BEDS = [[176, 206, 272, 254], [368, 206, 464, 254]], POOLS = [[204, 280, 260, 310], [396, 280, 452, 310]];
const scroll = (x, y, b, n) => { const cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2, u = Math.abs(x - cx), v = Math.abs(y - cy), e = Math.min(x - b[0], b[2] - 1 - x, y - b[1], b[3] - 1 - y); if (e < 3) return box[e]; if (e < 6) return VG[3]; const s = Math.sin(u * 0.2 + Math.sin(v * 0.24) * 2.2) + Math.cos(v * 0.3 - u * 0.05); if (Math.abs(s) < 0.32) return box[n > 0.5 ? 1 : 0]; return s > 0 ? (hash(x >> 1, y >> 1, 6) > 0.45 ? pal('#d85a6a', '#f0a0a8', '#f4e4c8')[Math.floor(hash(x >> 1, y >> 1, 7) * 3)] : pal('#6e9050')[0]) : (hash(x >> 1, y >> 1, 8) > 0.6 ? pal('#e8b848', '#8a6ac0')[(x >> 1) & 1] : pal('#c89470')[0]); };
function france(S) {
  return land(S, 'c11_franceland', { rise: VRISE,
    at(x, y, n, r, m) {
      if (y >= 368) return y < 384 && x >= 224 && x < 416 ? vslab(x, y, n, r) : canal(x, y, n, r, m);
      for (const b of BEDS) if (inBox(x, y, b)) return scroll(x, y, b, n);
      for (const b of POOLS) if (inBox(x, y, [b[0] - 4, b[1] - 4, b[2] + 4, b[3] + 4])) return inBox(x, y, b) ? (y < b[1] + 4 ? [96, 90, 104] : canal(x, y, n, r, m)) : VG[inBox(x, y, [b[0] - 1, b[1] - 1, b[2] + 1, b[3] + 1]) ? 0 : 4];
      if (y < 176) return y > 128 || (x > 176 && x < 464) ? (y > 136 && y < 139 ? VG[0] : gravel(x, y, n, r, m)) : Math.min(Math.abs(x - 104), Math.abs(x - 552)) < 22 ? gravel(x, y, n, r, m) : vlawn(x, y, n, r, m);
      if (Math.abs(x - 320) < 30 || (y > 188 && y < 200) || (y > 262 && y < 276) || (y > 334 && y < 368)) return gravel(x, y, n, r, m);
      if (x < 120 && y < 256) return vslab(x, y, n, r);
      if ((x > 470 && y > 250) || Math.abs(x - 190) < 9 || Math.abs(x - 552) < 26) return gravel(x, y, n, r, m);
      return Math.floor((x + y) / 14) % 2 ? vlawn(x, y, n, r, m) : vlawn(x, y, Math.min(1, n + 0.14), r, m);
    },
    tall: tall(S, FRANCE.set),
    then(t) {
      const { R, E, A } = t;
      for (let y = 0; y < 368; y++) for (const x of [0, 626]) for (let i = 0; i < 14; i++) { const v = hash(x + i, y, 4); R(['#2f4e36', '#3f6440', '#54784a', '#6e9058'][Math.min(3, Math.floor((i < 3 ? 2.2 : i > 10 ? 0 : 1) + v * 1.6))], x + i, y); }   // clipped hedges
      for (const [a, b, c] of [[2, 4, 0]]) for (const p of POOLS) { E('#f4fffc', (p[0] + p[2]) / 2, (p[1] + p[3]) / 2 + 2, 6, 2.4, 0.8); R('#dff4f4', (p[0] + p[2]) / 2 - 1, (p[1] + p[3]) / 2 - 8, 2, 10); }
      rail(t, 128, 626, 176, '#e2d8c4', [[7, 9], [17, 22], [35, 37]]); rail(t, 176, 626, 256, '#e2d8c4', [[11, 12], [17, 22], [31, 35]]); rail(t, 14, 626, 368, '#e2d8c4', [[14, 25]]);
    },
  });
}
export const FRANCE = {
  ground: france, folk: FOLK, more: ['e_green'], art: pick('e_green', 'e_tub', 'e_cone', 'e_sedan', 'e_books'),
  rise: VRISE, haze: [110, '#dce8f0', 0.32], front: [['e_cone', 40, 466], ['e_green', 100, 480], ['e_cone', 180, 466], ['e_cone', 460, 466], ['e_green', 540, 480], ['e_cone', 610, 466]],
  set: [
    ...[24, 60, 96, 136, 168, 470, 504, 540, 580, 616].map(x => ['e_green', x, 30 + (x % 3) * 2, Math.floor((x - 12) / 16), 0, Math.floor((x + 11) / 16), 1]),
    ['e_sedan', 440, 166, 26, 9, 28, 9, { zy: 150 }], ['e_books', 104, 300, 5, 18, 5, 18, { hide: '!paris', zy: 200 }],
    ...[[212, 172], [250, 172], [390, 172], [428, 172]].map(([x, y]) => ['e_tub', x, y, x >> 4, 10, x >> 4, 10]), ...[[262, 334], [378, 334], [270, 252], [370, 252]].map(([x, y]) => ['e_cone', x, y, x >> 4, (y - 1) >> 4, x >> 4, (y - 1) >> 4]),
    ['k_hedge', 500, 236, 30, 14, 31, 14], ['k_roses', 480, 206], ['k_hedge', 60, 340, 2, 20, 4, 21], ['k_table', 150, 230, 8, 14, 10, 14], ['k_cargo', 470, 362, 28, 22, 30, 22],
    ['k_barge', 320, 400], ['k_rowboat', 180, 412], ['k_rowboat', 480, 418, { flip: 1 }],
  ],
  tiles: { C: 'e_cone', F: 'k_fountain' }, walls: [[13, 11, 15, 12], [25, 11, 27, 12], [13, 17, 15, 18], [25, 17, 27, 18]],
  busy: [['e_gardener', 300, 250, 1], ['e_gardener', 474, 232, 1], ['k_gent', 470, 172, 1], ['k_gent', 136, 236, 0]],
  walks: [
    { sprite: 'k_lady', path: [[14, 9.6], [18.4, 10], [18.4, 14]], speed: 15, pause: 3200 }, { sprite: 'k_gent', path: [[31, 9.8], [21, 10], [21, 13.4]], speed: 17, pause: 2800 },
    { sprite: 'k_porter', path: [[20.4, 21.8], [20.4, 16.4]], speed: 21, pause: 2000 }, { sprite: 'k_kid', path: [[28, 20.6], [24, 21.6], [22, 19.6]], speed: 34, pause: 1000 },
  ],
  sways: [{ key: 'k_skiff', x: 80, y: 420, to: { x: 140 }, ms: 24000 }],
};

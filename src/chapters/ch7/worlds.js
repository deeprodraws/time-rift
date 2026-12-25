// The painted places of chapter 7. Each has its own light, ground and stone.
//   Timbuktu         clay streets on low terraces, gold sand all round, a caravan on the skyline
//   Malinke village  red earth and dry gold grass, a cleared field on a rise, round houses under a baobab
//   Kilwa            a white coral town on a sea wall above a pale beach and a green sea
//   Great Zimbabwe   cool high grass and grey granite, a hill of boulders above the great ring
import { land, pal, slab, cobble, dirt, earth, grass, planks, water, mix, hash, noise, step, castersOf, stamp } from '../../core/terrain.js';
import { masonry, bank } from '../../core/height.js';
import { roadMap } from '../../core/land.js';
import { FOLK, NEW, pick } from './goods.js';
import { BUILDINGS } from './buildings.js';
import { herd } from '../../core/herd.js';

const art = { ...pick(...NEW, 't_tree', 't_dugout', 't_fern', 't_mat'), ...BUILDINGS };
const tall = (S, set) => castersOf(S, S.area.c7.decor.filter(d => !/dhow|junk|shrub/.test(d[0])), set.filter(s => !/_far|dugout|rowboat|t_mat/.test(s[0])));
const scatter = (n, seed, f, [a, b, c, d]) => { for (let i = 0; i < n; i++) f(a + hash(i, 1, seed) * (c - a), b + hash(i, 2, seed) * (d - b), i); };
const sides = (t, S, keys, y0, y1, xs = [6, t.W - 6], gap = 19) => { for (let y = y0; y < y1; y += gap) for (const x of xs) stamp(t, S, keys[Math.floor(hash(x, y, 92) * keys.length)], x + (hash(y, x, 93) - 0.5) * 10, y + 8, hash(y, 4, 91) > 0.5); };
const row = (t, S, keys, y, a, b, gap, seed) => { for (let x = a; x < b; x += gap) stamp(t, S, keys[Math.floor(hash(x, y, seed) * keys.length)], x + (hash(x, 3, seed) - 0.5) * 9, y + (hash(x, 5, seed) - 0.5) * 5, hash(x, 6, seed) > 0.5); };
const ridges = (W, base, gap, big, seed) => [0, 1, 2].map(k => Array.from({ length: W + 8 }, (_, x) => base + k * gap + noise(x, k * 9, 64 - k * 14, seed) * big + noise(x, k * 9, 9, seed + 1) * 2));
const hills = (R, cols, sky, x, y, n, h) => { let k = 2; while (k >= 0 && y < R[k][x]) k--; if (k < 0) return mix(sky[0], sky[1], y / h); return step(cols[k], (R[k][x + 5] < R[k][x] ? 0.45 : 0.1) + n * 0.45, x, y); };

// ------------------------------------------------------------ Timbuktu
const SAND = pal('#c89a58', '#d6ac68', '#e2bf7e', '#ecd096', '#f6e2b2'), CLAY = pal('#a87448', '#b88656', '#c89a68', '#d8b080', '#e6c498'), PAVE = pal('#b8987a', '#c8aa8a', '#d8bc9c', '#e6ceae');
const dune = earth(SAND), clay = dirt(CLAY), court = slab(PAVE, 16, 10, pal('#8e6c54')[0]), rug = (x, y, n) => step(CLAY, 0.35 + n * 0.5, x, y);
const rippled = (x, y, n, r, m) => { const w = Math.sin((y + noise(x, y, 40, 5) * 34) / 3.1); return r > 0.99 ? SAND[4] : step(SAND, 0.3 + n * 0.3 + m * 0.2 + w * 0.12, x, y); };
const MUDBRICK = masonry(pal('#7a4c34', '#965f3e', '#b0764c', '#c68e60', '#dcac7c'), 10, 5), TTREAD = pal('#f2d6a4', '#c08c5c', '#6a4232');
const TRISE = [
  { on: [[0, 0, 43, 17]], h: 1, look: MUDBRICK, rough: 2, tread: TTREAD, steps: [[5, 7], [20, 22], [28, 31], [38, 40]] },
  { on: [[0, 0, 43, 8]], h: 1, look: MUDBRICK, rough: 2, tread: TTREAD, steps: [[4, 6], [11, 13], [31, 33], [37, 39]] },
];
TRISE.sky = 24;
const TSKY = [pal('#f2d49a', '#f8e0ac'), pal('#e8c080', '#f0d096', '#f6deaa'), pal('#d8a864', '#e2b878', '#eecb90')];
function timbuktu(S) {
  const W = S.map.width, R = ridges(W, 7, 5, 9, 41), near = roadMap(W, S.map.height, [[[0, 240], [690, 240]], [[352, 170], [352, 240]], [[464, 250], [464, 420]], [[40, 416], [664, 416]], [[88, 110], [88, 230]], [[170, 80], [196, 150], [196, 236]], [[510, 140], [520, 236]], [[606, 124], [606, 236]], [[96, 290], [88, 376], [96, 410]], [[344, 290], [344, 410]], [[632, 290], [632, 420]], [[186, 380], [186, 410]]]);
  return land(S, 'c7_timbuktuland', { rise: TRISE,
    at(x, y, n, r, m) {
      if (y < 24) return hills(R, TSKY, pal('#9cc8d8', '#f4e8c4'), x, y, n, 24);
      if (y >= 160 && y < 194 && x > 222 && x < 498) return y < 163 || y > 190 || x < 226 || x > 494 ? PAVE[0] : court(x, y, n, r, m);
      if (x > 482 && x < 640 && y > 366 && y < 400) { const i = x - 482, j = y - 366; return i < 3 || i > 154 || j < 3 || j > 30 ? pal('#e8b84a')[0] : (Math.abs(i % 16 - 8) + Math.abs(j % 14 - 7)) < 3 ? pal('#f0d080')[0] : step(pal('#8a2a2e', '#a8362e', '#bc4a38'), n, x, y); }   // the carpet before the Mansa
      const d = near(x, y) + (n - 0.5) * 9; if (d < 17) return clay(x, y, n * 0.9 + 0.1, r, m); if (d < 21 && r > 0.45) return CLAY[2];
      return m + n * 0.3 > 0.74 ? rug(x, y, n) : m < 0.42 || y > 440 ? rippled(x, y, n, r, m) : dune(x, y, n, r, m);
    },
    tall: tall(S, TIMBUKTU.set),
    then(t) {
      const { R, E, W } = t; stamp(t, S, 's_far', 352, 30); sides(t, S, ['k_palm', 'c7_shrub', 'k_palmB', 'c7_shrub'], 50, 214); sides(t, S, ['k_palmB', 'c7_shrub', 'k_palm', 'c7_shrub'], 268, 460); row(t, S, ['c7_shrub'], 476, 24, W, 38, 3);
      for (const [y, a, b] of [[236, 30, 660], [312, 130, 550], [246, 30, 660]]) for (let x = a; x < b; x += 13) { R('#a87448', x, y + Math.sin(x / 40) * 4, 2, 2); R('#a87448', x + 3, y + 2 + Math.sin(x / 40) * 4, 2, 1); }   // camel tracks
      scatter(50, 72, (x, y, i) => R(i % 3 ? '#b88850' : '#fbeccc', x, y, 2, 1), [24, 40, 680, 460]); for (const [x, y] of [[152, 296], [140, 302]]) E('#a07048', x, y, 13, 4, 0.5);
    },
  });
}
const TIMBUKTU = {
  ground: timbuktu, folk: FOLK, more: ['k_palm', 'k_palmB'], art, rise: TRISE, haze: [90, '#fbe8c0', 0.36], front: [['k_palm', 250, 512, { s: 1.4 }], ['k_palmB', 450, 514, { s: 1.4, flip: 1 }]],
  swap: { 'c7_clayhouse@37': 'b_clayB', 'c7_clayhouse@11': 'b_clayC', 'c7_clayhouse@21': 'b_clayD', 'c7_clayhouse2@5': 'b_clay2B', 'c7_clayhouse2@26': 'b_clay2C' }, drop: ['c7_shrub@3,18', 'c7_shrub@24,18', 'c7_shrub@9,9'],
  set: [
    ['s_books', 88, 224], ['s_books', 137, 224, null, null, null, null, { flip: 1 }], ['s_saltstall', 504, 224], ['s_cloth', 553, 224], ['s_grain', 246, 288], ['s_cloth', 284, 288],
    ['s_tent', 104, 464, 4, 28, 8, 28], ['s_tent', 552, 464, 32, 28, 36, 28, { flip: 1 }], ['c7_saltslabs', 160, 464, 9, 28, 10, 28], ['c7_baskets', 512, 464, 31, 28, 31, 28],
  ],
  tiles: { Q: ['k_palm', 'k_palmB'] }, walls: [],
  busy: [['s_scholar', 432, 176, 0], ['s_nomad', 200, 464, 1], ['s_trader', 590, 442, 1]],
  walks: [
    { sprite: 's_woman', path: [[6, 15.4], [18, 15.6], [28, 15.2]], speed: 17, pause: 2800 }, { sprite: 's_nomad', path: [[41, 15], [30, 14.8], [30, 19]], speed: 16, pause: 3200 }, { sprite: 's_scholar', path: [[24, 11.4], [21, 13.6], [21, 15]], speed: 13, pause: 4200 },
    { sprite: 's_woman2', path: [[6, 7.6], [6, 11.4], [12, 11.6]], speed: 17, pause: 3000 }, { sprite: 's_kid', path: [[14, 24.4], [19, 25], [16, 27]], speed: 34, pause: 900 }, { sprite: 'k_goat', path: [[16, 19.8], [19, 20]], speed: 7, beat: 340, pause: 5200 },
  ],
  hens: [[60, 380], [72, 388]], smoke: [[196, 300, 0xd8ccc0], [592, 62, 0xd8ccc0]],
};

// ------------------------------------------------------------ the Malinke village
const RED = pal('#94523a', '#aa6444', '#be7a52', '#d09266', '#e2ae82'), DRY = pal('#7a7c3a', '#949244', '#b0a452', '#cab868', '#e2d08a'), LUSH = pal('#4a6a36', '#5e8040', '#78964a', '#98ae58', '#bcc678');
const red = dirt(RED), dry = grass(DRY, { flowers: pal('#f0e0a0', '#e87a4a', '#fff4d0'), rare: 0.985 }), lush = grass(LUSH, { flowers: pal('#f0d060', '#f4f0e0', '#e8704a'), rare: 0.98 }), TILL = pal('#a06a48', '#b27c54', '#c08c62', '#cc9c70', '#dab088'), tilled = (x, y, n, r) => { const f = (y + noise(x, y, 46, 3) * 13) % 9; return r > 0.988 ? DRY[2] : f < 1.4 ? TILL[f < 0.7 ? 0 : 1] : step(TILL, 0.34 + n * 0.46 + (f < 3 ? 0.14 : 0), x, y); }, brook = water(pal('#33626a', '#3f7678', '#528c88', '#70a498', '#a0c4ac', '#f0f0d0'));
const VBANK = bank(pal('#6a382c', '#864a36', '#a26244', '#ba7c56', '#d29c74')), VTREAD = pal('#eac898', '#a87450', '#5a342c');
const VRISE = [
  { on: [[0, 0, 37, 9]], h: 1, look: VBANK, rough: 4, tread: VTREAD, steps: [[2, 4], [10, 12], [18, 22], [30, 32]] },
  { on: [[20, 0, 37, 1]], h: 1, look: VBANK, rough: 4, tread: VTREAD, steps: [[22, 23], [33, 35]] },
];
VRISE.sky = 20;
const VSKY = [pal('#a8b88c', '#b8c494'), pal('#94a668', '#a8b678', '#bcc488'), pal('#7c9050', '#90a05c', '#a8b26c')];
function village(S) {
  const W = S.map.width, R = ridges(W, 5, 5, 7, 23), near = roadMap(W, S.map.height, [[[330, 208], [608, 208]], [[364, 208], [364, 400]], [[330, 160], [340, 208], [200, 220], [150, 280]], [[408, 90], [470, 100], [536, 110], [500, 170], [500, 208]], [[376, 306], [500, 306], [552, 280]], [[376, 384], [540, 384]], [[364, 366], [300, 372]], [[190, 160], [190, 214]], [[56, 160], [60, 230], [130, 280], [120, 350]]]);
  const creek = y => 26 + Math.sin(y / 26) * 7;
  return land(S, 'c7_villageland', { rise: VRISE,
    at(x, y, n, r, m) {
      if (y < 20) return hills(R, VSKY, pal('#9cc4d0', '#f0e8c4'), x, y, n, 20);
      if (x > 14 && x < 304 && y > 18 && y < 160) { const e = Math.min(x - 14, 304 - x, y - 18, 164 - y) + (n - 0.5) * 8; if (e > 5) return m > 0.72 && n > 0.45 ? step(pal('#7a5a4c', '#8e6c5a', '#a48470'), n, x, y) : tilled(x, y, n, r); if (e > 1) return RED[1]; }   // cleared ground, dark where the scrub was burned
      const pond = Math.hypot((x - 78) / 46, (y - 366) / 15) + (n - 0.5) * 0.16; if (pond < 1 && x < 20) return brook(x, y, n, r, m);
      const d = near(x, y) + (n - 0.5) * 9; if (d < 14) return red(x, y, n, r, m); if (d < 18 && r > 0.4) return RED[2];
      if (Math.hypot((x - 480) / 1.7, (y - 330) / 0.9) < 72 + (n - 0.5) * 16 || Math.hypot((x - 168) / 1.6, y - 276) < 46 + (n - 0.5) * 14) return red(x, y, n * 0.8 + 0.12, r, m);
      return m + n * 0.3 > 0.7 ? lush(x, y, n, r, m) : dry(x, y, n, r, m);
    },
    tall: tall(S, VILLAGE.set),
    then(t) {
      const { R, E, W } = t; sides(t, S, ['s_acacia', 'c7_shrub', 'c7_tree', 'c7_shrub', 't_fern'], 40, 400, [4, W - 4], 23); row(t, S, ['c7_shrub', 't_fern', 'c7_shrub'], 412, 20, W, 30, 6);
      scatter(60, 62, (x, y, i) => R(i % 3 ? '#8a4c36' : '#f0d8a0', x, y, 2, 1), [30, 180, 590, 400]); scatter(40, 63, (x, y) => R('#e8d08a', x, y, 3, 1), [400, 300, 570, 390]); E('#5a3a34', 300, 366, 16, 4, 0.4);
    },
  });
}
const VILLAGE = {
  ground: village, folk: FOLK, more: ['k_palm'], art, rise: VRISE, haze: [80, '#f6ecc8', 0.32], front: [['s_acacia', 60, 448, { s: 1.4 }], ['v_millet', 250, 432, { s: 1.4 }], ['v_millet', 276, 436, { s: 1.4, flip: 1 }], ['c7_tree', 560, 448, { s: 1.4 }]],
  swap: { 'c7_hut@30': 'b_hutV2', 'c7_hut@34': 'b_hutV3', 'c7_hut@27': 'b_hutV4', 'c7_hut@33': 'b_hutV5', 'c7_granary@29': 'b_granB', 'c7_granary@33': 'b_granC' },
  set: [
    ['v_drum', 88, 272, 5, 16, 5, 16], ['v_mortar', 504, 320, 31, 19, 31, 19], ['v_screen', 432, 304, 27, 18, 27, 18], ['c7_pots', 376, 272, 23, 16, 23, 16], ['c7_baskets', 456, 80, 28, 4, 28, 4], ['c7_baskets', 392, 384, 24, 23, 24, 23],
    ...[[136, 368], [154, 370], [172, 367], [190, 370], [142, 386], [161, 388], [180, 386]].map(([x, y], i) => ['v_millet', x, y, ...(i < 4 ? [8 + i, 22, 8 + i, 22] : [8 + i - 4, 23, 8 + i - 4, 23]), { flip: i % 2 }]),
  ],
  tiles: {}, walls: [],
  busy: [['s_woman2', 524, 322, 1], ['v_farmer', 214, 374, 1], ['s_woman', 408, 90, 0]],
  walks: [
    { sprite: 's_woman', path: [[22.4, 14], [22.4, 23], [25.6, 23.8]], speed: 17, pause: 2800 }, { sprite: 's_woman2', path: [[35, 12.6], [24, 12.8], [21, 11.4]], speed: 18, pause: 2600 }, { sprite: 's_kid', path: [[12, 18], [16, 19], [13, 20.4]], speed: 34, pause: 800 },
    { sprite: 'k_goat', path: [[31, 20.2], [35, 20.4]], speed: 7, beat: 340, pause: 5200 },
  ],
  hens: [[424, 316], [452, 326], [410, 330]], smoke: [[404, 236, 0xc8bcb4], [292, 304, 0x8a8088]], fires: [[285, 346, 22]],
};

// ------------------------------------------------------------ Kilwa
const REEF = pal('#c0aa94', '#d2bea6', '#e2d0b8', '#efe0ca', '#faf0de'), BEACH = pal('#d8b888', '#e4ca9c', '#eed8b0', '#f6e6c6', '#fdf2da'), GARD = pal('#33684a', '#447c50', '#5e945a', '#80ae66', '#aac880');
const paving = slab(REEF, 15, 10, pal('#a08a7c')[0]), lane = cobble(REEF, pal('#a8927e')[0], 5), beach = earth(BEACH, { chip: [255, 250, 236] }), gard = grass(GARD, { flowers: pal('#f05a7a', '#f8e070', '#ffffff'), rare: 0.965 }), sea = water(pal('#16707e', '#1f8890', '#34a09e', '#5abcae', '#98dcc8', '#f8fff8')), KPIER = pal('#5a4438', '#7e604c', '#9a7a5c', '#b4926e', '#ccac88'), pier = planks(KPIER, 6);
const CORAL = masonry(pal('#a08c7e', '#bca894', '#d4c2ac', '#e6d6c0', '#f6ead6'), 12, 7), KTREAD = pal('#fff6e4', '#d0bca4', '#85706a');
const KRISE = [
  { on: [[0, 0, 39, 15]], h: 1, look: CORAL, tread: KTREAD, steps: [[3, 5], [17, 21], [25, 28], [35, 37]] },
  { on: [[0, 0, 39, 9]], h: 1, look: CORAL, tread: KTREAD, steps: [[8, 11], [14, 16], [27, 30]] },
];
KRISE.sky = 20;
const KSKY = [pal('#7ec4c8', '#8ecccc'), pal('#5a9a74', '#6aa87c', '#7eb688'), pal('#417e54', '#508e5a', '#66a066')];
function kilwa(S) {
  const W = S.map.width, R = ridges(W, 8, 4, 6, 57), near = roadMap(W, S.map.height, [[[20, 136], [620, 136]], [[168, 120], [168, 236]], [[472, 120], [472, 240]], [[20, 244], [620, 244]], [[88, 216], [88, 244]], [[328, 216], [328, 300]], [[248, 150], [248, 240]]]);
  return land(S, 'c7_kilwaland', { rise: KRISE,
    at(x, y, n, r, m) {
      if (y < 20) return hills(R, KSKY, pal('#7ec4dc', '#e4f4ec'), x, y, n, 20);
      if (x >= 304 && x < 336 && y >= 312 && y < 384) return x < 306 || x > 333 ? KPIER[0] : pier(x, y, n);
      const s = 320 + Math.sin(x / 38) * 2.5 + Math.sin(x / 11) * 1.2; if (y > s) return y < s + 3 ? [250, 255, 250] : y < s + 12 && r > 0.4 ? pal('#98dcc8')[0] : sea(x, y, n, r, m);
      if (y > 256) return y > s - 9 ? step(pal('#c0a074', '#ccae82', '#d8bc90'), n, x, y) : beach(x, y, n, r, m);
      const d = near(x, y) + (n - 0.5) * 5; if (d < 15) return lane(x, y, n * 0.8 + 0.2, r, m);
      if (d > 26 && (m + n * 0.3 > 0.6 || y < 44)) return gard(x, y, n, r, m);
      return m > 0.5 ? paving(x, y, n * 0.85, r, m) : beach(x, y, n * 0.8, r, m);
    },
    tall: tall(S, KILWA.set),
    then(t) {
      const { R, E, W } = t; stamp(t, S, 'w_far', 320, 32); sides(t, S, ['k_palm', 't_fern', 'k_palmB', 't_tree'], 40, 236, [6, W - 6], 21);
      scatter(50, 52, (x, y, i) => R(['#fff8ec', '#f0a890', '#c8a878'][i % 3], x, y, 2, 1), [16, 274, 624, 312]); for (let i = 0; i < 40; i++) R('#5a7a5a', 16 + i * 15.5, 311 + Math.sin(i) * 2, 5, 1);   // weed left by the tide
      for (const [x, y] of [[60, 400], [250, 350], [560, 408], [400, 408], [210, 396], [590, 344]]) { E('#5abcae', x, y, 16, 4, 0.5); E('#1f8890', x + 2, y + 1, 9, 2.4, 0.5); }
    },
  });
}
const KILWA = {
  ground: kilwa, folk: FOLK, more: ['k_palm', 'k_palmB', 'k_rowboat'], art, rise: KRISE, haze: [70, '#eafaf4', 0.32], front: [['k_rowboat', 220, 448, { s: 1.4 }], ['k_palm', 30, 452, { s: 1.4 }]],
  swap: { 'c7_coralhouse@20': 'b_coralB', 'c7_mudhut@31': 'b_hutK2', 'c7_mudhut@13': 'b_hutK3' },
  set: [
    ['s_cloth', 168, 208, 9, 12, 11, 12], ['w_jars', 440, 224, 26, 13, 28, 13], ['w_net', 200, 288, 11, 17, 13, 17], ['t_tree', 280, 100, 17, 5, 17, 5], ['k_palmB', 616, 100, 38, 5, 38, 5], ['t_dugout', 88, 300, 4, 18, 6, 18], ['k_rowboat', 250, 372], ['k_rowboat', 590, 360, null, null, null, null, { flip: 1 }],
  ],
  tiles: { Q: ['k_palm', 'k_palmB'] }, walls: [],
  busy: [['w_lady', 452, 242, 1], ['w_fisher', 236, 294, 1], ['w_captain', 296, 306, 0]],
  walks: [
    { sprite: 'w_lady', path: [[16, 8.4], [23, 8.6], [31, 8.2]], speed: 15, pause: 3400 }, { sprite: 'w_porter', path: [[27, 14.6], [27, 17.6], [21, 18.6]], speed: 19, pause: 2600 }, { sprite: 's_scholar', path: [[8, 8.4], [9, 13.8], [16, 14.4]], speed: 14, pause: 3800 },
    { sprite: 's_kid', path: [[29, 18.4], [33, 18.8], [30, 17.8]], speed: 34, pause: 900 }, { sprite: 'w_fisher', path: [[2, 18.8], [2, 16.8]], speed: 15, pause: 3600 },
  ],
  hens: [[560, 236]], smoke: [[506, 176, 0xd8d0cc]],
};

// ------------------------------------------------------------ Great Zimbabwe
const HIGH = pal('#4e6a48', '#647f50', '#7e965a', '#9cae6a', '#c0c888'), GRAN = pal('#7c7074', '#948688', '#ac9e9a', '#c4b8b0', '#dcd2c8'), DUST = pal('#a07058', '#b48468', '#c69a7c', '#d6b094', '#e6c8ae');
const high = grass(HIGH, { flowers: pal('#e8a0c0', '#f4e8a0', '#f8f4f0'), rare: 0.98 }), dust = dirt(DUST), granite = (x, y, n, r, m) => x < 500 && y < 130 && Math.abs(noise(x, y * 1.8, 60, 8) - 0.5) < 0.007 ? GRAN[0] : m > 0.78 && r > 0.4 ? HIGH[2] : step(GRAN, 0.24 + n * 0.5 + m * 0.2, x, y);
const CRAG = (x, t, H, n) => { const u = x + noise(x, 3, 20, 6) * 14, k = Math.floor(u / 17), v = u % 17; return v < 1 ? GRAN[0] : t < 2 ? GRAN[4] : step(GRAN, 0.82 - v / 26 - t / H * 0.3 + (n - 0.5) * 0.35 + hash(k, 2, 3) * 0.12, x, t); }, ZTREAD = pal('#ece4da', '#a89c98', '#5a4e58');
const ZRISE = [
  { on: [[0, 0, 30, 7]], h: 1, look: CRAG, rough: 5, tread: ZTREAD, steps: [[2, 4], [9, 11], [21, 23]] },
  { on: [[0, 0, 39, 1]], h: 1, look: CRAG, rough: 5, tread: ZTREAD, steps: [[6, 8], [24, 26], [35, 36]] },
];
ZRISE.sky = 18;
const ZSKY = [pal('#a8a4bc', '#b4b0c4'), pal('#8c9c94', '#9aaa9c', '#aab8a8'), pal('#74886c', '#869a78', '#9cac88')];
function zimbabwe(S) {
  const W = S.map.width, R = ridges(W, 5, 4, 8, 77), near = roadMap(W, S.map.height, [[[64, 360], [580, 360]], [[304, 272], [304, 360]], [[488, 272], [488, 360]], [[392, 250], [392, 360]], [[160, 140], [160, 210], [230, 270], [304, 290]], [[104, 324], [104, 360]], [[200, 420], [200, 360]], [[568, 296], [536, 360]], [[56, 140], [60, 260], [104, 330]]]);
  return land(S, 'c7_zimbabweland', { rise: ZRISE,
    at(x, y, n, r, m) {
      if (y < 18) return hills(R, ZSKY, pal('#9cb8dc', '#f0e4dc'), x, y, n, 18);
      const d = near(x, y) + (n - 0.5) * 9; if (d < 13) return dust(x, y, n, r, m); if (d < 17 && r > 0.45) return DUST[1];
      if (Math.hypot((x - 392) / 2.2, (y - 236) / 0.7) < 56 + (n - 0.5) * 16) return dust(x, y, n * 0.8 + 0.1, r, m);
      if (x < 500 && y < 130 ? m + n * 0.35 > 0.58 : m + n * 0.2 > 0.82) return granite(x, y, n, r, m);
      return high(x, y, n, r, m);
    },
    tall: tall(S, ZIMBABWE.set),
    then(t) {
      const { R, W } = t; sides(t, S, ['z_rock', 'c7_tree', 'z_euph', 'z_rockB', 's_acacia'], 40, 424, [4, W - 4], 26); row(t, S, ['z_rocks', 'c7_shrub', 'z_rock', 'c7_shrub'], 446, 24, W, 40, 8);
      scatter(50, 42, (x, y, i) => R(i % 2 ? '#c4b8b0' : '#7c7074', x, y, 2 + i % 2, 1), [24, 150, 616, 430]); scatter(26, 43, (x, y) => R('#dcd2c8', x, y, 2, 1), [150, 250, 240, 290]);   // chips from cutting stone
    },
  });
}
const ZIMBABWE = {
  ground: zimbabwe, folk: FOLK, more: [], art, rise: ZRISE, haze: [80, '#ece6f0', 0.34], front: [['z_rocks', 60, 474, { s: 1.4 }], ['z_euph', 330, 486, { s: 1.4 }], ['z_rock', 590, 476, { s: 1.4, flip: 1 }]],
  swap: { 'c7_hut@6': 'b_hutZ1', 'c7_hut@12': 'b_hutZ2', 'c7_hut@33': 'b_hutZ3', 'c7_hut@35': 'b_hutZ4', 'c7_stonewall@36': 'b_wallB' },
  set: [
    ['z_cut', 168, 288, 9, 17, 11, 17], ['z_kraal', 280, 432, 14, 26, 20, 26], ['z_goods', 360, 416, 21, 25, 23, 25], ['z_euph', 552, 144, 34, 8, 34, 8], ['z_rockB', 40, 288, 2, 17, 2, 17], ['z_euph', 584, 432, 36, 26, 36, 26], ['z_rocks', 540, 90, 33, 5, 34, 5],
    ...[[6, 1], [11, 1], [3, 2], [4, 2], [9, 2], [14, 2], [7, 3], [14, 3], [5, 4], [13, 4]].map(([c, q], i) => [['z_rock', 'z_rocks', 'z_rockB'][i % 3], c * 16 + 8, q * 16 + 16, c, q, c, q, { flip: i % 2 }]),   // boulders on the hill
  ],
  tiles: {}, walls: [],
  busy: [['z_mason', 196, 294, 1], ['z_guard', 368, 262, 0], ['z_guard', 418, 262, 1]],
  walks: [
    { sprite: 'z_woman', path: [[8, 21.6], [20, 21.8], [32, 21.6]], speed: 17, pause: 2800 }, { sprite: 'z_trader', path: [[18.4, 22], [18.4, 17.4], [15, 16.8]], speed: 17, pause: 3000 }, { sprite: 'z_mason', path: [[13, 17], [16, 18], [18, 16.4]], speed: 18, pause: 2600 },
    { sprite: 's_kid', path: [[8, 23.4], [6, 25], [9, 26]], speed: 33, pause: 900 }, { sprite: 'z_woman', path: [[4, 9.4], [4, 7], [10, 3.6]], speed: 15, pause: 3400 },
  ],
  hens: [[560, 382], [572, 388]], smoke: [[320, 118, 0xc8c0c4], [440, 120, 0xc8c0c4], [104, 260, 0xc8c0c4]],
};

// animals the chapter's own code moves about, from the shared herd
for (const w of [TIMBUKTU, VILLAGE, KILWA, ZIMBABWE]) w.art = { ...w.art, ...herd('c7_camel', 'c7_goat', 'c7_cow') };
export const WORLDS = { timbuktu: TIMBUKTU, village: VILLAGE, kilwa: KILWA, zimbabwe: ZIMBABWE };

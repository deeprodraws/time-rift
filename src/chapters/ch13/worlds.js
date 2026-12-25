// The painted places of chapter 13. Each has its own light, soil and stone.
//   Kongo      a royal hilltop above a wide brown river, red roads, morning mist
//   Benin      a great city of ridged red walls, the palace court above, gardens in the hollow
//   Kumasi     forest capital: the golden stool on a spur of the hill, a gold stream at the bottom
//   El Mina    a grey and quiet shore under a fort on black rock. No captives are drawn here, and no cheer
//   Palmares   free villages climbing a green mountainside behind palisades
import { BUILDINGS } from './buildings.js';
import { sh } from '../../core/paintkit.js';
import { land, pal, slab, cobble, dirt, earth, grass, planks, water, furrow, mix, inBox, hash, noise, step, fineAt, castersOf, stamp } from '../../core/terrain.js';
import { masonry, bank } from '../../core/height.js';
import { roadMap } from '../../core/land.js';
import { FOLK, pick } from './goods.js';

const gone = (k, keep = []) => Array.from({ length: 44 }, (_, x) => k + '@' + x).filter(s => !keep.includes(s));   // the old trees stood in straight lines
const tall = (S, set) => castersOf(S, S.area.c13.decor.filter(d => !/tree|palm|ship|canoe|bush|nets|fields/.test(d[0])), set);
const scatter = (n, seed, f, [a, b, c, d] = [30, 30, 674, 460]) => { for (let i = 0; i < n; i++) f(a + hash(i, 1, seed) * (c - a), b + hash(i, 2, seed) * (d - b), i); };
// forest closing the sides of the map, with openings for the roads
function forest(t, S, keys, open = [], top = true, end = 480) {
  if (top) for (let x = 6; x < t.W; x += 21) stamp(t, S, keys[Math.floor(hash(x, 1, 91) * keys.length)], x, 26 + hash(x, 2, 91) * 8, hash(x, 3, 91) > 0.5);
  for (let y = 44; y < end; y += 15) for (const x of [6, t.W - 6]) { if (open.some(o => (o[0] === 'w') === (x < 9) && y > o[1] && y < o[2])) continue; stamp(t, S, keys[Math.floor(hash(x, y, 92) * keys.length)], x + (hash(y, x, 93) - 0.5) * 12, y + 8, hash(y, 4, 91) > 0.5); }
}
const GREEN = pal('#3c5c34', '#4a6e3a', '#5c8244', '#749852', '#94b066'), DEEP = pal('#24442e', '#305636', '#406a3e', '#54804a', '#729a5c'), CLAY = pal('#8a4a32', '#9e583a', '#b26844', '#c47c54', '#d6946c'), SAND = pal('#cbb084', '#d8c096', '#e4cfa8', '#eedcba', '#f6e8ce');
const lush = grass(GREEN, { flowers: pal('#f0e0a0', '#e88a5a') }), deep = grass(DEEP, { flowers: pal('#d86a4a', '#a8c868') }), clay = dirt(CLAY), sand = earth(SAND);
const LATERITE = bank(pal('#5a2e2a', '#7a4030', '#96523a', '#b06a4a', '#c88864')), LOGS = pal('#c89c68', '#94683f', '#4a3024');

// ------------------------------------------------------------ Kongo
const river = water(pal('#4a5c4a', '#586a52', '#68795c', '#7e8c6a', '#9ea884', '#d8dcc0')), kpier = planks(pal('#4e382a', '#6c4e36', '#846044', '#9c7654', '#b48e68'), 6);
const PALM_WALL = (x, t, H, n) => x % 9 === 0 || t === 9 ? [74, 46, 38] : t < 4 ? [206, 172, 112] : step(pal('#8a6a40', '#a8844e', '#bc985c', '#d0ae70'), 0.1 + ((x * 3 + t * (Math.floor(x / 9) % 2 ? 2 : -2)) % 6 + 6) % 6 / 8 + n * 0.3, x, t);
const KRISE = [
  { on: [[0, 0, 43, 13]], h: 1, look: LATERITE, rough: 5, tread: LOGS, steps: [[9, 11], [20, 25], [30, 33], [39, 41]] },
  { on: [[0, 0, 43, 10]], h: 1, look: LATERITE, rough: 5, tread: LOGS, steps: [[6, 9], [19, 25], [33, 35]] },
  { on: [[15, 0, 28, 8]], h: 1, look: PALM_WALL, tread: LOGS, steps: [[20, 24]] },
];
const KROADS = [[[30, 208], [700, 206]], [[358, 130], [358, 352]], [[136, 146], [140, 206]], [[136, 156], [250, 166], [358, 164], [450, 166], [550, 156]], [[170, 206], [170, 290], [164, 360]], [[358, 300], [250, 318], [170, 330]], [[358, 320], [440, 336], [530, 352]], [[640, 206], [640, 300], [600, 330]], [[90, 292], [170, 300]]];
function kongo(S) {
  const near = roadMap(S.map.width, S.map.height, KROADS), shore = x => 384 + Math.sin(x / 40) * 4 + noise(x, 0, 18, 3) * 6;
  return land(S, 'c13_kongoland', { rise: KRISE,
    at(x, y, n, r, m) {
      if (x >= 144 && x < 192 && y >= 352 && y < 400) return x < 146 || x >= 190 ? pal('#4e382a')[0] : kpier(x, y, n);
      const e = shore(x); if (y > e) { const d = y - e; return d < 2 ? [226, 220, 190] : river(x, y, n, r, m); }
      if (y > 350 + noise(x, 2, 20, 6) * 12) return e - y < 6 ? mix(sand(x, y, n, r, m), [110, 86, 60], 0.45) : sand(x, y, n * 0.8, r, m);
      if (x > 236 && x < 484 && y < 146 + (n - 0.5) * 12 && y > 40) return clay(x, y, n * 0.85 + 0.12, r, m);   // the swept palace yard
      const d = near(x, y) + (n - 0.5) * 10; if (d < 12) return clay(x, y, n, r, m); if (d < 15 && r > 0.5) return CLAY[1];
      return m + n * 0.3 > 0.72 ? deep(x, y, n, r, m) : lush(x, y, n, r, m);
    },
    tall: tall(S, KONGO.set),
    then(t) { const { R, E } = t; forest(t, S, ['t_tree', 't_giant'], [['e', 175, 235]], false, 370); scatter(34, 61, (x, y) => { E('#7a4030', x, y + 1, 4, 2); E('#c07a52', x, y, 3, 1.4); }, [40, 200, 664, 340]); for (let i = 0; i < 26; i++) R(i % 2 ? '#8a7a5a' : '#f6e8ce', 30 + hash(i, 1, 5) * 640, 362 + hash(i, 2, 5) * 16, 3, 1); },
  });
}
const KONGO = {
  ground: kongo, folk: FOLK, more: ['t_tree', 't_giant'], art: pick('t_tree', 't_giant', 't_bush', 't_kongorow', 't_mat', 't_pots', 't_dugout', 't_fish', 't_reeds', 't_yam', 't_front', 't_fern'),
  rise: KRISE, haze: [130, '#f0e0c0', 0.38], drop: gone('c13_tree'), swap: { c13_bush: 't_bush' }, front: [['t_reeds', 40, 500], ['t_reeds', 66, 504], ['t_front', 250, 512], ['t_reeds', 420, 500], ['t_reeds', 448, 506], ['t_front', 640, 514]],
  set: [
    ['t_kongorow', 352, 38, 2, 1, 39, 1], ['t_giant', 214, 150, 13, 9, 13, 9], ['t_tree', 60, 156, 3, 9, 3, 9], ['t_mat', 480, 174, 29, 10, 31, 10], ['t_pots', 594, 176, 36, 10, 38, 10],
    ['t_yam', 250, 220, 14, 13, 16, 13], ['t_yam', 480, 220, 29, 13, 31, 13], ['t_yam', 60, 220, 3, 13, 4, 13],
    ['t_fish', 250, 372, 14, 22, 17, 22], ['t_dugout', 80, 380, 3, 23, 7, 23], ['t_fern', 420, 344], ['t_fern', 140, 260], ['t_fern', 560, 262], ['t_reeds', 220, 398], ['t_reeds', 360, 400], ['t_reeds', 640, 398], ['t_reeds', 30, 402], ['t_dugout', 380, 424],
  ],
  tiles: {}, walls: [],
  busy: [['t_woman', 520, 178, 1], ['t_fisher', 290, 374, 1], ['t_farmer', 230, 236, 0]],
  walks: [
    { sprite: 't_woman2', path: [[38, 12.4], [29, 12.6], [23, 12.4]], speed: 17, pause: 2600 }, { sprite: 't_farmer', path: [[4, 11.6], [12, 12.4], [18, 12.4]], speed: 17, pause: 3000 },
    { sprite: 'k_coastkid', path: [[11, 10.4], [15.6, 10.2]], speed: 33, pause: 1100 }, { sprite: 'k_goat', path: [[36, 12.8], [38, 13.2]], speed: 7, beat: 340, pause: 5000 },
  ],
  hens: [[560, 176], [574, 170], [110, 160]], smoke: [[552, 62], [616, 80]],
};

// ------------------------------------------------------------ Benin City
const BE = pal('#94503a', '#a65e42', '#b86e4e', '#ca825e', '#dc9c78'), BRICKY = (x, t, H, n) => t < 3 ? pal('#d08a68')[0] : t % 4 === 0 ? pal('#5e2a24')[0] : t % 4 === 1 ? step(pal('#a8543a', '#ba6446', '#cc7856'), n, x, t) : step(pal('#7e3a2c', '#924632', '#a4523a'), n, x, t);   // walls rubbed smooth in level ridges
const bearth = dirt(BE), court = slab(pal('#a8745a', '#b8846a', '#c8967a', '#d8aa8e'), 16, 10, pal('#7e4c3c')[0]), BSTEP = pal('#e0a888', '#b06e52', '#5e2e28'), plot = furrow(pal('#5e3228', '#74402f', '#8a5038'), 9, pal('#4a7a3a', '#6a9a48', '#94bc60'));
const BRISE = [
  { on: [[0, 0, 43, 18]], h: 2, look: BRICKY, tread: BSTEP, steps: [[6, 8], [20, 23], [36, 38]] },
  { on: [[14, 0, 30, 10]], h: 1, look: BRICKY, tread: BSTEP, steps: [[19, 28]] },
];
const BROADS = [[[0, 256], [704, 256]], [[352, 170], [352, 460]], [[110, 256], [110, 440]], [[110, 356], [600, 356]], [[600, 256], [600, 440]], [[110, 440], [600, 440]]];
const BPLOTS = [[144, 384, 208, 424], [400, 384, 470, 424], [490, 384, 570, 424]];
function benin(S) {
  const near = roadMap(S.map.width, S.map.height, BROADS);
  return land(S, 'c13_beninland', { rise: BRISE,
    at(x, y, n, r, m) {
      for (const b of BPLOTS) if (inBox(x, y, b)) return plot(x, y, n, r);
      if (x > 296 && x < 424 && y > 140 && y < 262) return x < 300 || x > 419 ? BE[4] : court(x, y, n, r);
      const d = near(x, y) + (n - 0.5) * 8;
      if (y < 300) return d < 18 && Math.abs(d - 9) < 1.4 ? BE[0] : bearth(x, y, n * 0.8 + (d < 18 ? 0.2 : 0.06), r, m);
      if (d < 14) return bearth(x, y, n, r, m); if (d < 17 && r > 0.5) return BE[1];
      return lush(x, y, n, r, m);
    },
    tall: tall(S, BENIN.set),
    then(t) { const { R, E } = t; forest(t, S, ['t_tree', 't_giant', 't_tree'], [['w', 215, 285], ['e', 215, 285]], false); scatter(60, 63, (x, y, i) => R(['#dc9c78', '#7e3a2c', '#c8b080'][i % 3], x, y, 2, 1), [40, 150, 664, 290]); for (const [x, y] of [[70, 200], [180, 196], [210, 190]]) { E('#3a2628', x, y, 8, 3); E('#6a4440', x - 2, y - 1, 4, 1); } },
  });
}
const BENIN = {
  ground: benin, folk: FOLK, more: ['t_tree', 't_giant'], art: pick('t_tree', 't_giant', 't_beninrow', 't_house', 't_mat', 't_pots', 't_yam', 't_front', 't_umbrella'),
  rise: BRISE, haze: [120, '#f4d0a8', 0.36], drop: gone('c13_tree'), front: [['t_front', 60, 514], ['t_front', 220, 518], ['t_front', 420, 516], ['t_front', 640, 514]],
  set: [
    ['t_beninrow', 352, 46, 2, 1, 39, 1], ['t_umbrella', 392, 162, 24, 9, 24, 9],
    ['t_house', 60, 370, 2, 20, 5, 22], ['b_red2', 210, 372, 11, 21, 15, 22], ['b_red3', 480, 372, 28, 21, 32, 22], ['b_red4', 660, 366, 39, 21, 41, 22], ['t_giant', 290, 392, 18, 24, 18, 24], ['t_tree', 420, 342, 26, 20, 26, 20], ['t_tree', 550, 384, 34, 23, 34, 23],
    ['t_mat', 520, 288, 31, 17, 33, 17], ['t_pots', 150, 292, 8, 17, 10, 17], ['t_pots', 620, 420, 37, 25, 39, 25], ['t_yam', 170, 432, 10, 26, 11, 26], ['t_yam', 440, 432, 27, 26, 28, 26],
  ],
  tiles: {}, walls: [],
  busy: [['t_smith', 108, 200, 0], ['t_cloth', 500, 292, 0], ['t_potter', 128, 294, 0], ['t_farmer', 520, 420, 1], ['t_guard', 320, 162, 0]],
  walks: [
    { sprite: 't_woman', path: [[4, 16], [18, 16.2], [30, 15.8]], speed: 18, pause: 2600 }, { sprite: 't_woman2', path: [[40, 16.2], [22, 16.4], [22, 21.6]], speed: 17, pause: 2800 }, { sprite: 't_cloth', path: [[27.4, 13.4], [24, 14.6]], speed: 14, pause: 4000 },
    { sprite: 'k_coastkid', path: [[24, 22.4], [30, 23.6], [24, 25.4]], speed: 34, pause: 900 }, { sprite: 'k_goat', path: [[14, 23.8], [16.4, 24]], speed: 7, beat: 340, pause: 5200 },
  ],
  hens: [[250, 384], [262, 376], [600, 380]], smoke: [[98, 72], [136, 66]], fires: [[97, 162, 26]],
};

// ------------------------------------------------------------ Kumasi
const KU = pal('#a08452', '#b29662', '#c4a874', '#d4bc8a', '#e4d0a4'), kearth = dirt(KU), stream = water(pal('#3a665c', '#487868', '#588a76', '#709c88', '#98b8a0', '#e8e4b0'));
const KBANK = bank(pal('#4a3a2e', '#665038', '#826848', '#9e845c', '#baa078')), DAIS = (x, t, H, n) => t < 3 ? [232, 210, 170] : t > H - 4 ? [150, 62, 44] : (x + t) % 14 < 2 || (x - t + 700) % 14 < 2 ? [196, 160, 118] : step(pal('#d0b48c', '#dcc29c', '#e6d0ae'), n, x, t);
const KURISE = [
  { on: [[0, 0, 43, 23]], h: 1, look: KBANK, rough: 5, tread: LOGS, steps: [[10, 12], [20, 21], [31, 33]] },
  { on: [[0, 0, 43, 16]], h: 1, look: KBANK, rough: 5, tread: LOGS, steps: [[2, 3], [12, 13], [20, 24], [32, 33], [41, 41]] },
  { on: [[0, 0, 43, 8], [19, 9, 25, 12]], h: 1, look: DAIS, tread: pal('#f0dcb8', '#b8986c', '#6a4e38'), steps: [[7, 9], [15, 17], [19, 25], [27, 29], [36, 38]] },
];
const KUROADS = [[[0, 256], [704, 256]], [[352, 40], [352, 120]], [[352, 120], [260, 134], [260, 250]], [[352, 120], [450, 134], [450, 250]], [[130, 130], [260, 134]], [[600, 130], [450, 134]], [[356, 250], [350, 320], [334, 370], [330, 420]], [[208, 256], [208, 380], [190, 410]], [[528, 256], [528, 390]], [[120, 384], [334, 376], [600, 384]]];
function kumasi(S) {
  const near = roadMap(S.map.width, S.map.height, KUROADS), sy = x => 436 + Math.sin(x / 50) * 9;
  return land(S, 'c13_kumasiland', { rise: KURISE,
    at(x, y, n, r, m) {
      const w = Math.abs(y - sy(x)); if (w < 9) return w > 7.4 ? KU[1] : r > 0.985 ? [250, 220, 110] : stream(x, y, n, r, m);
      if (y < 268 && Math.hypot((x - 352) / 1.5, (y - 214) / 0.9) < 78 + (n - 0.5) * 14) return kearth(x, y, n * 0.9 + 0.08, r, m);
      const d = near(x, y) + (n - 0.5) * 9; if (d < 13) return kearth(x, y, n, r, m); if (d < 16 && r > 0.5) return KU[1];
      return m + n * 0.3 > 0.55 || y > 390 ? deep(x, y, n, r, m) : lush(x, y, n, r, m);
    },
    tall: tall(S, KUMASI.set),
    then(t) { const { E, R } = t; forest(t, S, ['t_giant', 't_tree', 't_giant'], [['w', 215, 285], ['e', 215, 285]], false); for (const x of [318, 328, 338]) { E('#3a5a54', x, sy(x) + 1, 5, 3); E('#a89c80', x, sy(x), 4, 2.2); } scatter(30, 65, (x, y, i) => R(i % 2 ? '#e4d0a4' : '#8a6a40', x, y, 2, 1), [260, 160, 450, 264]); },
  });
}
const KUMASI = {
  ground: kumasi, folk: FOLK, more: ['t_tree', 't_giant'], art: pick('t_tree', 't_giant', 't_kumarow', 't_mat', 't_pots', 't_umbrella', 't_pan', 't_yam', 't_fern', 't_front', 't_bush'),
  rise: KURISE, haze: [120, '#e8e4b8', 0.34], drop: gone('c13_tree'), front: [['t_front', 90, 516], ['t_fern', 180, 496], ['t_front', 440, 516], ['t_fern', 560, 496], ['t_front', 650, 514]],
  set: [
    ['t_kumarow', 352, 38, 2, 1, 39, 1], ['t_umbrella', 328, 174, 20, 10, 20, 10], ['t_umbrella', 396, 174, 24, 10, 24, 10, { flip: 1 }],
    ['t_giant', 72, 176, 4, 10, 4, 10], ['t_giant', 360, 384, 22, 23, 22, 23], ['t_tree', 472, 432, 29, 26, 29, 26], ['t_mat', 500, 200, 30, 11, 32, 11], ['t_pots', 180, 240, 10, 14, 12, 14], ['t_mat', 600, 240, 36, 14, 38, 14],
    ['t_yam', 290, 366, 17, 22, 19, 22], ['t_yam', 440, 366, 26, 22, 28, 22], ['t_pan', 260, 426], ['t_pan', 560, 424], ['t_fern', 80, 420], ['t_fern', 620, 408], ['t_bush', 420, 420], ['t_tree', 60, 460, 3, 28, 3, 28],
  ],
  tiles: {}, walls: [[2, 27, 2, 27]],
  busy: [['t_farmer', 236, 428, 0], ['t_woman', 584, 426, 1], ['t_smith', 180, 182, 1], ['t_cloth', 176, 372, 0], ['t_guard', 280, 224, 0], ['t_guard', 424, 224, 1]],
  walks: [
    { sprite: 't_woman2', path: [[5, 15.8], [16, 15.6], [27, 15.8]], speed: 18, pause: 2600 }, { sprite: 't_woman', path: [[39, 16], [30, 15.8], [28.4, 10.6]], speed: 17, pause: 2800 },
    { sprite: 'k_coastkid', path: [[24, 18.4], [22, 20.6], [25, 21]], speed: 34, pause: 900 }, { sprite: 'k_goat', path: [[24.4, 25.2], [27, 25.5]], speed: 7, beat: 340, pause: 5200 },
  ],
  hens: [[560, 176], [572, 182], [150, 376]], smoke: [[130, 32], [480, 16], [600, 32], [166, 168]],
};

// ------------------------------------------------------------ El Mina
const EL = pal('#5c6450', '#6a735a', '#7a8266', '#8e9478', '#a6a88e'), EP = pal('#7a6e64', '#8a7e72', '#9c9082', '#aea294', '#c0b6a8'), ESA = pal('#a89c8c', '#b6ab9a', '#c4baa8', '#d2c9b8', '#e0d8ca');
const egrass = grass(EL), epath = dirt(EP), esand = earth(ESA), sea = water(pal('#33424e', '#3d4e5a', '#4a5c68', '#5c6e78', '#7e9096', '#ccd6d6')), jetty = planks(pal('#3e3634', '#544a46', '#665a54', '#7a6e66', '#8e8278'), 6), BLACKROCK = bank(pal('#2c2a34', '#3e3b46', '#524e58', '#68646c', '#827e84'));
const EFLAG = slab(pal('#6e6a70', '#7e7a7e', '#8e8a8c', '#a09c9c'), 20, 12, pal('#4a4650')[0]);
const ELRISE = [
  { on: [[0, 0, 43, 16]], h: 2, look: BLACKROCK, rough: 7, tread: pal('#b4aea8', '#7e7878', '#3a3640'), steps: [[5, 7], [20, 23], [35, 37]] },
  { on: [[0, 0, 43, 10]], h: 1, look: BLACKROCK, rough: 5, tread: pal('#c0bab2', '#8a8484', '#3e3a44'), steps: [[8, 10], [16, 25], [35, 37]] },
];
function elmina(S) {
  const near = roadMap(S.map.width, S.map.height, [[[0, 208], [240, 206], [352, 210]], [[352, 170], [352, 390]], [[352, 210], [480, 206], [590, 180]], [[100, 206], [104, 330]], [[480, 206], [590, 250], [590, 320]]]), shore = x => 380 + Math.sin(x / 46) * 5 + noise(x, 0, 18, 3) * 7;
  return land(S, 'c13_elminaland', { rise: ELRISE,
    at(x, y, n, r, m) {
      if (x >= 320 && x < 384 && y >= 352 && y < 402) return x < 323 || x >= 381 ? pal('#2e2830')[0] : jetty(x, y, n);
      const e = shore(x); if (y > e) { const d = y - e; return d < 2 || (d > 9 && d < 11 && fineAt(x, 9) > 0.45) || (d > 24 && d < 26 && fineAt(x, 31) > 0.6) ? [220, 226, 224] : sea(x, y, n, r, m); }
      if (y > 270) return e - y < 12 + noise(x, 4, 12, 4) * 6 ? mix(esand(x, y, n, r, m), [74, 74, 84], 0.42) : esand(x, y, n * 0.85, r, m);
      if (x > 184 && x < 536 && y > 150 && y < 178) return EFLAG(x, y, n, r);
      const d = near(x, y) + (n - 0.5) * 10; if (d < 12) return epath(x, y, n, r, m); if (d < 15 && r > 0.5) return EP[1];
      return egrass(x, y, n * 0.9, r, m);
    },
    tall: tall(S, ELMINA.set), dim: (x, y) => 0.05 + (y < 60 ? 0.1 : 0),
    then(t) { const { E, R } = t; forest(t, S, ['t_tree', 't_dry'], [['w', 170, 230]], true, 270); for (const [x, y, w] of [[40, 384, 20], [70, 396, 13], [664, 390, 22], [630, 402, 12], [250, 400, 11], [470, 398, 14]]) { E('#dce2e0', x, y + 5, w + 4, 5, 0.6); E('#26242e', x, y + 2, w, w * 0.45); E('#4c4852', x - 2, y - 1, w * 0.75, w * 0.3); E('#6e6a72', x - 4, y - 3, w * 0.35, w * 0.12); } scatter(40, 67, (x, y, i) => R(['#5a5048', '#e6e0d4', '#7a7a60'][i % 3], x, y, 3, 1), [40, 320, 664, 374]); },
  });
}
const ELMINA = {
  ground: elmina, folk: FOLK, more: ['t_tree', 't_dry'], art: pick('t_tree', 't_dry', 't_dugout', 't_fish'),
  rise: ELRISE, haze: [150, '#b8bcc8', 0.5], drop: gone('c13_palm'), front: [['k_palm', 60, 520, { tint: 0x5a6078 }], ['k_palmB', 640, 522, { tint: 0x5a6078 }], ['k_palm', 250, 530, { tint: 0x5a6078 }]],
  set: [
    ['k_palm', 90, 270, 5, 16, 5, 16], ['k_palmB', 634, 256, 39, 15, 39, 15], ['k_palm', 266, 368, 16, 22, 16, 22], ['k_palmB', 456, 368, 28, 22, 28, 22], ['k_palm', 610, 124, 38, 7, 38, 7], ['k_palmB', 110, 120, 6, 7, 6, 7], ['k_palm', 150, 170, 9, 10, 9, 10],
    ['t_fish', 162, 336, 8, 20, 11, 20], ['t_dry', 560, 160, 35, 9, 35, 9],
  ],
  tiles: {}, walls: [], busy: [['t_fisher', 228, 344, 0]], walks: [],
  sways: [{ key: 't_dugout', x: 520, y: 430, to: { x: 500, y: 433 }, ms: 5200 }],
};

// ------------------------------------------------------------ Palmares
const PE = pal('#7a5236', '#8e6242', '#a27450', '#b68862', '#ca9e78'), pearth = dirt(PE), pmilpa = furrow(pal('#5a3c2a', '#6e4a34', '#845c40'), 8, pal('#5a8a3c', '#7aaa4c', '#a4c866')), PCLIFF = bank(pal('#3c3a34', '#565044', '#706854', '#8c8268', '#a89e80'));
const PRISE = [
  { on: [[0, 0, 43, 17]], h: 2, look: PCLIFF, rough: 7, tread: LOGS, steps: [[5, 6], [20, 23], [38, 39]] },
  { on: [[0, 0, 43, 13]], h: 1, look: PCLIFF, rough: 6, tread: LOGS, steps: [[4, 5], [11, 12], [18, 25], [32, 33], [39, 40]] },
  { on: [[36, 0, 43, 6]], h: 1, look: PCLIFF, rough: 5, tread: LOGS, steps: [[38, 40]] },
];
PRISE.sky = 46;
const PROADS = [[[0, 336], [120, 344], [620, 344]], [[352, 130], [352, 344]], [[190, 204], [352, 216], [544, 204]], [[88, 280], [90, 344]], [[624, 280], [624, 344]], [[190, 204], [186, 250], [96, 272]], [[528, 210], [530, 250], [624, 272]], [[220, 344], [220, 424]], [[500, 344], [504, 424]], [[630, 110], [640, 200], [600, 210]], [[70, 90], [76, 210], [180, 204]]];
function palmares(S) {
  const near = roadMap(S.map.width, S.map.height, PROADS), W = S.map.width, ridge = [0, 1, 2].map(k => Array.from({ length: W + 6 }, (_, x) => 8 + k * 9 + noise(x, k * 9, 60 - k * 12, 5) * 26 + noise(x, k * 9, 9, 6) * 4));
  return land(S, 'c13_palmaresland', { rise: PRISE,
    at(x, y, n, r, m) {
      if (y < 46) { let k = 2; while (k >= 0 && y < ridge[k][x]) k--; if (k < 0) return mix([150, 196, 208], [236, 232, 204], y / 34); return step([pal('#7a9c98', '#8aaca0', '#a0beaa'), pal('#4a7460', '#5a866a', '#729c78'), pal('#2c5038', '#3a6442', '#50804e')][k], (ridge[k][x + 5] < ridge[k][x] ? 0.4 : 0.1) + n * 0.5, x, y); }
      if (inBox(x, y, [392, 240, 484, 286]) || inBox(x, y, [236, 240, 304, 286])) return pmilpa(x, y, n, r);
      const d = near(x, y) + (n - 0.5) * 11; if (d < 13) return pearth(x, y, n, r, m); if (d < 16 && r > 0.5) return PE[1];
      return m + n * 0.3 > 0.6 || y < 112 ? deep(x, y, n, r, m) : lush(x, y, n, r, m);
    },
    tall: tall(S, PALMARES.set),
    then(t) { const { E } = t; forest(t, S, ['t_giant', 't_tree', 't_tree'], [['w', 300, 360]], false); scatter(26, 69, (x, y) => { if (near(x, y) < 18) return; E('#4a463c', x + 1, y + 1, 5, 3); E('#968c74', x, y, 4, 2.2); }, [40, 60, 664, 440]); },
  });
}
const PALMARES = {
  ground: palmares, folk: FOLK, more: ['t_tree', 't_giant'], art: pick('t_tree', 't_giant', 't_bush', 't_fern', 't_mat', 't_pots', 't_front', 't_yam'),
  rise: PRISE, haze: [110, '#dcecd8', 0.4], drop: [...gone('c13_tree'), 'c13_fields@27'], front: [['t_front', 60, 514], ['t_fern', 160, 496], ['t_front', 280, 520], ['t_front', 440, 516], ['t_fern', 560, 496], ['t_front', 650, 514]],
  set: [
    ...[60, 130, 210, 290, 370, 450, 520].map((x, i) => [i % 2 ? 't_giant' : 't_tree', x, 78 + (i % 3) * 5, x >> 4, 4, x >> 4, 4]),
    ['t_giant', 88, 96, 5, 5, 5, 5], ['t_giant', 104, 434, 6, 26, 6, 26], ['t_tree', 344, 434, 21, 26, 21, 26], ['t_tree', 420, 452, 26, 27, 26, 27], ['t_giant', 664, 304, 41, 18, 41, 18], ['t_tree', 600, 440, 37, 26, 37, 26],
    ['t_mat', 400, 200, 24, 11, 25, 11], ['t_pots', 300, 188, 18, 10, 19, 11], ['t_yam', 250, 288, 14, 17, 16, 17], ['t_bush', 560, 420], ['t_bush', 280, 440], ['t_fern', 60, 390], ['t_fern', 160, 300], ['t_fern', 640, 380], ['t_fern', 440, 318],
  ],
  tiles: {}, walls: [],
  busy: [['t_farmer', 420, 262, 0], ['t_farmer', 456, 282, 1], ['t_woman', 286, 270, 0], ['t_woman2', 380, 206, 0], ['t_smith', 160, 210, 0]],
  walks: [
    { sprite: 't_guard', path: [[27, 13], [34, 13]], speed: 17, pause: 3000 }, { sprite: 't_guard', path: [[11, 13], [19, 13]], speed: 17, pause: 3400 }, { sprite: 't_woman', path: [[12, 21], [21, 21.4], [21.4, 15]], speed: 18, pause: 2600 },
    { sprite: 'k_coastkid', path: [[24, 21], [30, 21.8], [27, 23.4]], speed: 34, pause: 900 }, { sprite: 'k_goat', path: [[17, 24], [19, 24.6]], speed: 7, beat: 340, pause: 5200 },
  ],
  hens: [[250, 420], [262, 428], [470, 214]], smoke: [[186, 118], [280, 144], [456, 134], [218, 354], [504, 354]],
};
export const WORLDS = { kongo: KONGO, benin: BENIN, kumasi: KUMASI, elmina: ELMINA, palmares: PALMARES };
// the redrawn buildings stand in for the old ones. Kongo and Palmares no longer share a hut, and neighbours differ
Object.assign(KONGO.art, BUILDINGS); BENIN.art.t_house = BUILDINGS.t_house;
Object.assign(KONGO.swap, { c13_hut: 'b_hutk1', 'c13_hut@38': 'b_hutk2', 'c13_hut@5': 'b_hutk3', 'c13_hut@37': 'b_hutk4' });
KUMASI.swap = { 'c13_asantehouse@15': 'b_asante2', 'c13_asantehouse@30': 'b_asante3', 'c13_asantehouse@37': 'b_asante4', 'c13_asantehouse@37,22': 'b_asante6', 'c13_asantehouse@7': 'b_asante5' };
PALMARES.swap = { 'c13_hut@17': 'b_hutp2', 'c13_hut@28': 'b_hutp3', 'c13_hut@34': 'b_hutp4', 'c13_hut@13': 'b_hutp5', 'c13_hut@31': 'b_hutp6', 'c13_palisade@11': 'b_stakes2', 'c13_palisade@14': 'b_stakes3', 'c13_palisade@33': 'b_stakes3', 'c13_palisade@36': 'b_stakes2' };

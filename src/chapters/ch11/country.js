// Wittenberg, Durham and the north of England. Each climbs a hillside and has its own weather:
//   Wittenberg  late October: gold leaves, half-timbered fronts, wet cobbles down to the river
//   Durham      soft wet green, grey stone, a common with a brook at the bottom
//   the north   heather moor over gritstone, fields inside dry stone walls, cloth out to dry
import { sh } from '../../core/paintkit.js';
import { land, pal, slab, cobble, earth, grass, planks, water, furrow, mix, inBox, hash, noise, castersOf, stamp } from '../../core/terrain.js';
import { masonry, bank } from '../../core/height.js';
import { roadMap } from '../../core/land.js';
import { FOLK, GOODS, pick } from './goods.js';

const tall = (S, set, no = /none/) => castersOf(S, S.area.c11.decor.filter(d => !no.test(d[0])), set);
function sides(t, S, keys, skip = () => false) { for (let y = 40; y < t.H + 10; y += 17) for (const x of [1, t.W - 1]) if (!skip(x, y)) stamp(t, S, keys[Math.floor(hash(x, y, 92) * keys.length)], x + (hash(y, x, 93) - 0.5) * 6, y, x > 9); }
const scatter = (n, seed, f, box = [20, 30, 620, 440]) => { for (let i = 0; i < n; i++) f(box[0] + hash(i, 1, seed) * (box[2] - box[0]), box[1] + hash(i, 2, seed) * (box[3] - box[1]), i); };

// ------------------------------------------------------------ Wittenberg
const WG = pal('#57683a', '#677842', '#7a8a4c', '#919c58', '#aaae68'), WM = pal('#6e5642', '#80664e', '#93785c', '#a68c6e', '#b8a082'), WC = pal('#686470', '#78747e', '#8a868c', '#9e999a', '#b0aaa6');
const wgrass = grass(WG, { flowers: pal('#e0b050', '#c8703a') }), wmud = earth(WM), wcob = cobble(WC, pal('#4c4856')[0], { moss: WG[1] }), wslab = slab(pal('#8c847e', '#9e958c', '#b0a69a', '#c2b8aa'), 18, 12, pal('#645c5c')[0]), elbe = water(pal('#33525c', '#3d606a', '#4a707a', '#5c848c', '#7a9ea2', '#b8d0ce')), wharf = planks(pal('#4e382c', '#6c4e3a', '#806048', '#967458', '#aa8a6c'), 7, false);
const WSTEP = pal('#c8c0b4', '#948c88', '#4c4654'), WSTONE = masonry(pal('#4c4654', '#76707a', '#878088', '#98908f', '#aaa29c'), 13, 7), WBANK = bank(pal('#4a3c36', '#625044', '#7a6654', '#907c66', '#a89680'));
const WRISE = [
  { on: [[0, 0, 39, 22]], h: 1, look: WSTONE, tread: WSTEP, steps: [[16, 27]] },
  { on: [[0, 0, 39, 18]], h: 1, look: WBANK, rough: 5, tread: WSTEP, steps: [[10, 12], [19, 22], [29, 31]] },
  { on: [[0, 0, 39, 11]], h: 1, look: WSTONE, tread: WSTEP, steps: [[4, 4], [9, 10], [19, 25], [33, 35]] },
  { on: [[27, 0, 39, 8]], h: 1, look: WSTONE, tread: WSTEP, steps: [[31, 34]] },
];
const WROADS = [[[70, 208], [66, 272], [92, 282], [180, 296], [180, 330], [120, 352]], [[160, 208], [170, 296]], [[240, 288], [330, 296]], [[480, 300], [500, 344], [540, 352]], [[330, 190], [330, 380]]];
const MARKET = [368, 208, 608, 300];
function wittenberg(S) {
  const near = roadMap(S.map.width, S.map.height, WROADS);
  return land(S, 'c11_wittland', { rise: WRISE,
    at(x, y, n, r, m) {
      if (y >= 384 || (y >= 368 && (x < 256 || x >= 448))) return elbe(x, y, n, r, m);
      if (y >= 352 && x >= 256 && x < 448) return wharf(x, y, n);
      if (inBox(x, y, MARKET)) return x < 372 || x >= 604 || y < 211 || y > 296 ? WC[4] : wslab(x, y, n, r);
      if (y > 150 && y < 194) return y < 153 ? WC[4] : wcob(x, y, n, r, m);
      const d = near(x, y) + (n - 0.5) * 9;
      if (Math.abs(x - 336) < 17 && y > 190) return wcob(x, y, n, r, m);
      if (y < 152 && ((x > 34 && x < 252 && y > 120 + (n - 0.5) * 14) || (x > 280 && x < 420 && y > 104 + (n - 0.5) * 14) || (x > 440 && x < 610 && y > 88))) return wcob(x, y, n * 0.9, r, m);
      if (d < 11) return wmud(x, y, n, r, m);
      if (d < 14 && r > 0.5) return WM[1];
      return wgrass(x, y, n, r, m);
    },
    tall: tall(S, WITTENBERG.set),
    then(t) {
      const { R, A, E } = t;
      sides(t, S, ['e_gold', 'e_rust', 'e_gold'], (x, y) => y > 366 || (x < 9 && y > 150 && y < 220));
      scatter(150, 41, (x, y, i) => { if (y < 366) R(['#e4a63e', '#c8642e', '#f4ca62', '#94422a'][i % 4], x, y, 2, 1); });
      for (const [x, y] of [[272, 178], [420, 182], [330, 250], [330, 318], [120, 172]]) { E('#4a5a68', x, y, 12, 3); E('#8aa0ac', x - 2, y - 0.6, 7, 1.6); }
      for (const x of [262, 300, 380, 440]) { R('#3a2a2a', x, 372, 4, 14); R('#a07a56', x, 371, 2, 12); }
      R('#2a2034', 552, 306, 18, 14); R('#7a5638', 550, 305, 3, 15); R('#7a5638', 569, 305, 3, 15); R('#94704c', 549, 303, 24, 3); for (let i = 0; i < 5; i++) R('#8a8894', 555, 320 + i * 5, 14, 1);   // the old mine mouth and its rail
    },
  });
}
export const WITTENBERG = {
  ground: wittenberg, folk: FOLK, more: ['e_gold', 'e_rust'], art: pick('e_german', 'e_gold', 'e_rust', 'e_sheets', 'e_books', 'e_ore', 'e_wall'),
  rise: WRISE, haze: [120, '#ecdcc0', 0.28], front: [['e_rust', 30, 474], ['e_gold', 96, 470], ['e_gold', 210, 478], ['e_rust', 520, 474], ['e_gold', 590, 470]],
  set: [
    ['e_german', 320, 30, 1, 0, 38, 1], ['e_sheets', 290, 138, 16, 8, 18, 8], ['e_books', 440, 150, 26, 9, 28, 9],
    ['k_well', 470, 292, 28, 18, 30, 18], ['k_cart', 580, 296, 34, 18, 37, 18], ['e_ore', 500, 334, 30, 20, 32, 20], ['k_woodpile', 58, 344, 2, 21, 4, 21], ['k_cargo', 300, 366, 17, 22, 20, 22], ['k_timber', 180, 364, 9, 22, 12, 22], ['k_basket', 404, 206],
    ['e_gold', 40, 146, 2, 8, 2, 8], ['e_rust', 246, 206, 15, 12, 15, 12], ['e_gold', 30, 330, 1, 20, 2, 20], ['e_rust', 214, 356, 13, 21, 13, 21], ['e_gold', 420, 356, 26, 21, 26, 21], ['e_rust', 484, 150, 30, 9, 30, 9],
    ['k_barge', 440, 402], ['k_rowboat', 210, 418], ['k_barge', 80, 412, { flip: 1 }],
  ],
  tiles: { N: 'k_stallB', W: 'e_wall' }, walls: [[34, 19, 35, 19]],
  busy: [['e_printer', 322, 140, 1], ['e_miner', 520, 338, 1], ['k_porter', 330, 362, 0], ['e_seller', 456, 158, 1]],
  walks: [
    { sprite: 'k_porter', path: [[21, 21.8], [21, 16], [21, 11.4]], speed: 21, pause: 1800 }, { sprite: 'k_woman', path: [[25, 15.4], [30, 15.6], [36, 15.4]], speed: 17, pause: 2600 },
    { sprite: 'k_kid', path: [[12, 20.6], [15, 21.4], [18, 20.2]], speed: 34, pause: 900 }, { sprite: 'k_mule', path: [[3, 11.4], [15, 11.2]], speed: 13, beat: 310, pause: 4400 },
  ],
  hens: [[84, 352], [100, 346], [70, 290]], smoke: [[372, 40], [54, 190], [470, 6]],
};

// ------------------------------------------------------------ Durham
const EG = pal('#476038', '#557042', '#66824c', '#7c965a', '#98ac70'), EM = pal('#64543e', '#78664a', '#8c7a5a', '#a08e6c', '#b4a482'), WHEAT = pal('#9a8040', '#b2964c', '#c8ac5c', '#dcc274', '#ecd694');
const egrass = grass(EG, { flowers: pal('#f0ead0', '#d8c050') }), emud = earth(EM), ecob = cobble(pal('#6a6c74', '#7a7c82', '#8c8c90', '#a09e9e'), pal('#4e505a')[0], { moss: EG[1] }), brook = water(pal('#3a5a5e', '#466a6c', '#547c7c', '#6a9290', '#8cb0a8', '#c8dcd4'));
const ESTEP = pal('#c4c0b8', '#8e8c8c', '#4a4852'), ESTONE = masonry(pal('#4a4852', '#706e74', '#807e82', '#928e8e', '#a6a29c'), 11, 6), EBANK = bank(pal('#443a34', '#5a4e42', '#726454', '#8a7c68', '#a29680'));
const ERISE = [
  { on: [[0, 0, 39, 21]], h: 1, look: EBANK, rough: 5, tread: ESTEP, steps: [[5, 6], [13, 14], [19, 20], [29, 31]] },
  { on: [[0, 0, 39, 12]], h: 1, look: EBANK, rough: 4, tread: ESTEP, steps: [[8, 9], [19, 23], [32, 34]] },
  { on: [[0, 0, 39, 8]], h: 1, look: ESTONE, tread: ESTEP, steps: [[8, 10], [17, 22], [30, 34], [36, 39]] },
];
const EROADS = [[[16, 176], [630, 172]], [[328, 190], [328, 440]], [[150, 200], [140, 224]], [[330, 250], [270, 280]], [[330, 266], [420, 264], [540, 260], [540, 330]], [[540, 250], [540, 200]], [[90, 340], [330, 340], [560, 340], [540, 310]], [[490, 340], [490, 400]], [[230, 340], [230, 390]]];
const EFIELD = [32, 224, 224, 304], beck = x => 404 + Math.sin(x / 60) * 9 + noise(x, 0, 30, 3) * 8;
function england(S) {
  const near = roadMap(S.map.width, S.map.height, EROADS);
  return land(S, 'c11_durhamland', { rise: ERISE,
    at(x, y, n, r, m) {
      if (inBox(x, y, EFIELD)) { if (x < 36 || x >= 220 || y >= 300) return egrass(x, y, n, r, m); return hash(x, y >> 2, 3) > 0.93 ? WHEAT[4] : furrow(WHEAT, 6)(x, y, n, r); }
      const b = Math.abs(y - beck(x)); if (b < 9 && !(Math.abs(x - 328) < 14)) return b > 7.6 ? pal('#8a7c60')[0] : brook(x, y, n, r, m);
      if (Math.abs(x - 328) < 14 && b < 12) return Math.abs(x - 328) > 11 ? pal('#5e5c64')[0] : ecob(x, y, n + 0.2, r, m);   // a stone slab bridge
      if (y < 144 && y > 118 + (n - 0.5) * 12) return ecob(x, y, n, r, m);
      const d = near(x, y) + (n - 0.5) * 9; if (d < 11) return y < 190 && n > 0.42 ? ecob(x, y, n, r, m) : emud(x, y, n, r, m); if (d < 14 && r > 0.5) return EM[1];
      return egrass(x, y, n * (b < 20 ? 0.8 : 1), r, m);
    },
    tall: tall(S, ENGLAND.set),
    then(t) {
      const { R, A, E } = t;
      sides(t, S, ['e_green'], (x, y) => (x > 9 && y > 130 && y < 200) || (x < 9 && y > 80 && y < 135));
      for (let x = 20; x < 620; x += 23) { const y = beck(x) + (x % 2 ? 9 : -9); if (Math.abs(x - 328) < 24) continue; for (let k = 0; k < 4; k++) R(k % 2 ? '#98ac70' : '#476038', x + k * 2, y - 6 - (k % 2) * 2, 1, 7); if (x % 3 === 0) { E('#5a5862', x + 9, y + 1, 5, 3); E('#9a98a0', x + 8, y, 4, 2); } }
      scatter(40, 45, (x, y) => { A('#c8d8e0', 0.35, x, y, 5, 1); }, [30, 160, 610, 188]);
    },
  });
}
export const ENGLAND = {
  ground: england, folk: FOLK, more: ['e_green'], art: pick('e_durham', 'e_tower', 'e_green', 'e_pewter', 'e_rick', 'e_rock', 'e_wall', 'e_books'),
  rise: ERISE, haze: [110, '#c8d4d8', 0.4], front: [['e_green', 40, 474], ['k_bush', 120, 462], ['e_green', 236, 478], ['k_bush', 400, 462], ['e_green', 470, 476], ['e_green', 610, 472]],
  set: [
    ['e_durham', 320, 28, 1, 0, 38, 0], ['e_tower', 290, 66, 15, 2, 20, 3], ['e_pewter', 440, 136, 26, 8, 28, 8], ['k_table', 262, 136, 15, 8, 17, 8],
    ['k_cart', 430, 318, 25, 19, 28, 19], ['k_woodpile', 290, 272, 17, 16, 19, 16], ['k_well', 600, 270, 36, 16, 38, 16], ['e_green', 470, 234, 29, 14, 29, 14], ['e_green', 610, 232, 38, 14, 38, 14], ['k_basket', 214, 318],
    ['e_green', 110, 438, 6, 26, 7, 26], ['e_green', 420, 440, 26, 26, 26, 26], ['e_green', 580, 438, 36, 26, 36, 26], ['k_bush', 200, 382], ['k_bush', 560, 384], ['k_bush', 390, 230],
  ],
  tiles: { W: 'e_wall', h: 'e_rick', K: 'e_rock' }, walls: [[2, 25, 18, 25], [22, 25, 38, 25]],
  busy: [['e_maid', 416, 142, 0], ['e_farmer', 110, 270, 1], ['e_farmer', 180, 288, 0]],
  walks: [
    { sprite: 'k_sheep', path: [[24, 23.4], [27.6, 23.6]], speed: 7, beat: 380, pause: 5200 }, { sprite: 'k_sheep', path: [[34, 23.8], [36.5, 23.3]], speed: 6, beat: 380, pause: 6400 }, { sprite: 'k_sheep', path: [[9, 23.6], [11.6, 23.2]], speed: 6, beat: 380, pause: 5600 },
    { sprite: 'k_porter', path: [[37, 11.2], [21, 11.4], [21, 20.6]], speed: 20, pause: 2400 }, { sprite: 'k_kid', path: [[14, 8.4], [18, 8.6]], speed: 32, pause: 1200 },
  ],
  hens: [[266, 296], [284, 304], [590, 330]], smoke: [[106, 20], [252, 214], [432, 198], [576, 246]],
};

// ------------------------------------------------------------ the north of England
const YG = pal('#56683a', '#667844', '#7a8a50', '#929c60', '#acae78'), YH = pal('#4c3c4c', '#5e485a', '#745668', '#8e6880', '#ac849a'), YM = pal('#5e4e40', '#726050', '#887462', '#9e8a76', '#b2a08c'), YSOIL = pal('#4e3a2e', '#624a3a', '#785c48', '#8e7058');
const ygrass = grass(YG, { flowers: pal('#f0ead8') }), heath = grass(YH, { flowers: pal('#d890b8', '#c878a8') }), ymud = earth(YM), leek = furrow(YSOIL, 8, pal('#4e6e3a', '#6a8c48', '#8cac60')), stubble = furrow(pal('#8a7848', '#a08c56', '#b6a266', '#ccba7e'), 6);
const YSTEP = pal('#c0b6a4', '#8c8278', '#48424a'), GRIT = bank(pal('#3e3a40', '#565056', '#706860', '#8c8272', '#a89e8a')), DRY = masonry(pal('#454048', '#6c665f', '#7e776c', '#928a7c', '#a69e8e'), 9, 5);
const YRISE = [
  { on: [[0, 0, 39, 20]], h: 1, look: GRIT, rough: 5, tread: YSTEP, steps: [[2, 3], [19, 20], [30, 32]] },
  { on: [[0, 0, 39, 14]], h: 2, look: GRIT, rough: 6, tread: YSTEP, steps: [[6, 7], [18, 21], [32, 34]] },
  { on: [[0, 0, 39, 6]], h: 1, look: DRY, tread: YSTEP, steps: [[8, 10], [17, 21], [29, 31]] },
];
const YROADS = [[[16, 224], [624, 222]], [[320, 60], [320, 440]], [[150, 110], [150, 160], [90, 180], [90, 222]], [[480, 110], [480, 222]], [[112, 222], [112, 300], [180, 318], [320, 330]], [[530, 222], [530, 300], [450, 330], [320, 330]], [[500, 330], [500, 390], [320, 400]], [[40, 310], [40, 360], [130, 396], [320, 400]], [[570, 172], [570, 222]]];
const PF = [32, 32, 256, 112], QF = [384, 32, 592, 112], brookY = x => 428 + Math.sin(x / 44) * 5;
function yorkshire(S) {
  const near = roadMap(S.map.width, S.map.height, YROADS);
  return land(S, 'c11_northland', { rise: YRISE,
    at(x, y, n, r, m) {
      if (Math.abs(y - brookY(x)) < 8) return Math.abs(y - brookY(x)) > 6.8 ? YM[3] : brook(x, y, n, r, m);
      const d = near(x, y) + (n - 0.5) * 9; if (d < 10) return ymud(x, y, n, r, m);
      if (inBox(x, y, PF)) { const g = (x - 32) % 76; if (g < 3) return pal('#4a6a70')[0]; return (Math.floor((x - 32) / 76) % 2 ? leek : stubble)(x, y, n, r); }   // strips with drains cut between them
      if (inBox(x, y, QF)) return leek(x, y, n, r);
      if (d < 13 && r > 0.5) return YM[1];
      if (y < 34 + noise(x, 0, 30, 6) * 14 || (y > 270 && m + n * 0.3 > 0.72 + Math.max(0, (330 - y) / 150)) || (x > 590 && y < 330 && m + n * 0.4 > 0.6)) return heath(x, y, n, r, m);
      return ygrass(x, y, n, r, m);
    },
    tall: tall(S, YORKSHIRE.set, /loom/),
    then(t) {
      const { R, E } = t;
      for (let k = 0; k < 3; k++) for (let x = 0; x < 640; x++) { const h = 6 + k * 5 + noise(x, k * 7, 70, 5) * 9; R(['#a89ab0', '#85788e', '#6a5a70'][k], x, k * 6, 1, k === 2 ? 18 - h * 0.3 : 9); }   // moor tops far away
      sides(t, S, ['e_thorn'], (x, y) => x < 9 && y > 290 && y < 350);
      scatter(26, 47, (x, y) => { if (near(x, y) < 18 || inBox(x, y, PF) || inBox(x, y, QF)) return; E('#45414a', x + 1, y + 1, 5, 3); E('#8e887e', x, y, 4, 2.2); R('#b0a898', x - 2, y - 1, 3, 1); }, [30, 130, 610, 410]);
      for (const x of [312, 319, 326]) { E('#4a5a5c', x, brookY(x) + 1, 4, 3); E('#a09a8e', x, brookY(x), 3.4, 2.2); }
    },
  });
}
export const YORKSHIRE = {
  ground: yorkshire, folk: FOLK, more: ['e_thorn'], art: pick('e_thorn', 'e_tenter', 'e_rick', 'e_wall', 'e_rock'),
  rise: YRISE, haze: [110, '#c8c4d4', 0.35], front: [['e_thorn', 60, 462], ['e_rock', 130, 454], ['e_thorn', 260, 466], ['e_rock', 400, 456], ['e_thorn', 470, 464], ['e_thorn', 600, 462]],
  set: [
    ['e_tenter', 480, 268, 27, 16, 31, 16], ['e_tenter', 200, 396, 10, 24, 14, 24], ['k_cart', 440, 206, 26, 12, 29, 12], ['k_cargo', 330, 200, 20, 11, 20, 12],
    ['k_woodpile', 60, 204, 3, 12, 4, 12], ['k_basket', 500, 126], ['k_basket', 520, 130], ['e_thorn', 250, 176, 15, 10, 15, 10], ['e_thorn', 56, 287, 3, 17, 3, 17], ['e_thorn', 568, 286, 35, 17, 35, 17], ['e_thorn', 600, 384, 37, 23, 37, 23], ['e_thorn', 264, 400, 16, 24, 16, 24], ['e_thorn', 376, 400, 23, 24, 23, 24], ['e_thorn', 610, 270, 37, 16, 38, 16], ['e_rock', 260, 344, 16, 21, 16, 21], ['k_wash', 560, 330, 33, 20, 36, 20],
  ],
  tiles: { h: 'e_rick' }, walls: [],
  busy: [['e_farmer', 90, 90, 0], ['e_farmer', 450, 84, 1], ['k_woman', 500, 280, 1], ['e_maid', 236, 398, 0]],
  walks: [
    { sprite: 'k_sheep', path: [[12, 15], [15, 14.8]], speed: 7, beat: 380, pause: 5200 }, { sprite: 'k_sheep', path: [[22, 23.6], [25.4, 23.8]], speed: 6, beat: 380, pause: 6400 }, { sprite: 'k_sheep', path: [[34, 22.8], [36.4, 23]], speed: 6, beat: 380, pause: 4600 },
    { sprite: 'k_porter', path: [[24, 13.4], [13, 13.6], [7, 13.4], [7, 18]], speed: 20, pause: 2200 }, { sprite: 'k_mule', path: [[27, 14.2], [37, 14.2]], speed: 14, beat: 310, pause: 4200 },
  ],
  hens: [[222, 308], [240, 314], [70, 172]], smoke: [[62, 100], [190, 236], [414, 252], [544, 100]],
};

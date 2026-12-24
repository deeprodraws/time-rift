// The six places of chapter 20. Each has its own light, ground, height and daily life.
//   Istanbul 1826  a clear blue morning: the palace terrace above, drill yard and soup kettles below, the Bosporus
//   Istanbul 1908  a golden evening: railway and printing house on top, a tree-lined street, ferries
//   Cairo 1882     white noon: pyramids and al-Azhar on the terrace, cotton in rows down to the green Nile
//   Sudan 1898     a red sunset over tents and mud brick, millet along the river
//   Canton 1839    warm and damp: green hills, tiled halls, chests on the quay, a gunboat in the river
//   Beijing 1900   cold autumn: the red palace gate, golden ginkgo trees, a lake with a stone boat
import { land, pal, slab, cobble, earth, grass, planks, water, weave, mix, noise, hash, step } from '../../core/terrain.js';
import { masonry, bank } from '../../core/height.js';
import { swell, wob, ridges, scatter, tuft } from '../ch3/worlds.js';
import { some, at, one, casts, roads, surf, DECK, quay } from '../ch18/worlds.js';
import { GOODS as STEPPE } from '../ch3/goods.js';
import { GOODS as EAST } from '../ch4/goods.js';
import { GOODS as TRADE } from '../ch5/goods.js';
import { GOODS as FARMS } from '../ch6/goods.js';
import { GOODS as SAHEL } from '../ch7/goods.js';
import { GOODS as SPICE } from '../ch10/goods.js';
import { GOODS as SHAH } from '../ch15/goods.js';
import { BUILDINGS as SHAHB } from '../ch15/buildings.js';
import { BUILDINGS as EASTB } from '../ch4/buildings.js';
import { GOODS as EMPIRE } from '../ch18/goods.js';
import { GOODS as WAR } from '../ch22/goods.js';
import { FOLK, GOODS } from './goods.js';
import { BUILDINGS } from './buildings.js';

const art = {
  ...GOODS, ...BUILDINGS, ...some(STEPPE, 'm_camel', 'm_bales', 'm_saddles'), ...some(EAST, 'v_duck', 'v_plane', 'v_ginkgo', 'v_maple', 'v_pine', 'v_pineB', 'v_frontB', 'v_frontP', 'v_tea', 'v_lion'), ...some(EASTB, 'v_junk', 'v_stSoup', 'v_stTea'), ...some(TRADE, 'w_jars', 'w_bench', 'w_grain', 'w_frontJ', 'b5_dhow', 'w_reeds', 'b5_wheel'),
  ...some(FARMS, 'q_barrels', 'q_bush', 'q_horse', 'q_cart', 'q_net'), ...some(SAHEL, 't_dugout', 't_mat', 't_front', 'v_mortar', 'v_drum', 'z_rock', 'z_rocks'), ...some(SPICE, 'm_banyan', 'm_bamboo', 'm_sampan'), ...some(SHAH, 'y_cyp', 'y_cypB', 'y_rose', 'y_roseB', 'y_lotus', 'y_kayik', 'y_thorn', 'y_thornB', 'y_melons', 'y_rugA', 'y_rugC', 'y_peacock', 'y_far'),
  ...some(SHAHB, 'y_sebil', 'y_stSpice', 'y_stFruit', 'y_stCarpet', 'y_stPots', 'y_stSilver', 'c15_crates'), ...some(EMPIRE, 'x_fire', 'x_pole', 'x_wash', 'x_flagU'), ...some(WAR, 'z_engine', 'z_papers', 'z_cottonbales', 'z_donkey', 'z_motor', 'z_board'),
};
const folk = FOLK, EXTRA = ['k_palm', 'k_palmB', 'k_goat', 'k_fountain', 'k_lamp'], SKY = 64;
const put = (list, ...keys) => list.map(([c, r], i) => [keys[i % keys.length], c * 16 + 8, r * 16 + 16]);   // things standing on tiles that the map already closes
const solid = (k, x, y, c0, r0, c1, r1, o) => [k, x, y, c0, r0, c1, r1, o || {}];

// A far-off town along the sky: the top edge of its roofs for every x. mix: how many domes, towers and gables
const town = (W, seed, { base, vary, wide = 20, dome = 0, tower = 0, gable = 0 }) => {
  const top = new Float32Array(W + 8).fill(base); let x = 0, i = 0;
  while (x < W + 8) {
    const w = wide * 0.6 + hash(i, 1, seed) * wide, h = base - hash(i, 2, seed) * vary, k = hash(i, 3, seed), c = x + w / 2;
    for (let q = Math.floor(x); q < x + w && q < W + 8; q++) { let y = h; const u = Math.abs(q - c) / (w / 2); if (k < dome) y -= Math.sqrt(Math.max(0, 1 - (u / 0.8) ** 2)) * w * 0.36 + (u < 0.08 ? 3 : 0); else if (k < dome + gable) y -= Math.max(0, 1 - u) ** 1.4 * w * 0.34 - (u > 0.85 ? 1.6 : 0); else if (k < dome + gable + tower && q - x < 3) y -= 15 + (q - x > 0.7 && q - x < 2 ? 4 : 0); if (y < top[q]) top[q] = y; }
    x += w; i++;
  }
  return top;
};
// layers: [[top line, colours, windows]] far to near, over a sky that runs from one colour to the other
const skyline = (layers, sky, x, y, n, cloud) => {
  for (let k = layers.length - 1; k >= 0; k--) { const [T, c, win] = layers[k]; if (y >= T[x]) { if (win && y > T[x] + 3 && (x % 6) > 3 && (y % 6) > 3 && hash(x / 6 | 0, y / 6 | 0, k + 3) > 1 - win[1]) return win[0]; return step(c, 0.62 - (T[x + 4] < T[x] ? 0 : 0.26) + n * 0.4 - (y - T[x]) * 0.006, x, y); } }
  const f = y / SKY + (noise(x, y * 3.4, 40, 8) - 0.5) * 0.16, w = noise(x, y * 3.6, 34, 91); return cloud && w > 0.6 ? mix(mix(sky[0], sky[1], f), cloud, Math.min(1, (w - 0.6) * 6)) : mix(sky[0], sky[1], Math.max(0, Math.min(1, f)));
};

// ------------------------------------------------------------ Istanbul, 1826
const ISL = pal('#8a8a92', '#a4a4a8', '#c0beba', '#d8d4ca', '#f0ece0'), ICOB = pal('#6e6a74', '#88828a', '#a29a9e', '#bcb2ae', '#d8cec2'), IEARTH = pal('#9a7a58', '#b2906a', '#c8a880', '#dcc098', '#f0dab4'), IGR = pal('#347050', '#4a8a56', '#6aa860', '#98c878', '#ccE498'), ISEA = pal('#1f5a82', '#2c719a', '#4490b0', '#74b6c4', '#b0dcd8', '#f4fcfa');
const isl = slab(ISL, 16, 16, pal('#78787f')[0]), icob = cobble(ICOB), iearth = earth(IEARTH), igr = grass(IGR, { flowers: pal('#ffffff', '#f4d04a', '#e8586a'), rare: 0.98 }), isea = water(ISEA);
const ILOOK = masonry(pal('#6a6672', '#86808a', '#a49ca0', '#c0b6b2', '#dcd2c6')), ITREAD = pal('#fbf4e6', '#d4cabc', '#8e8688');
const IRISE = [{ on: [[0, 4, 43, 10]], h: 1, look: ILOOK, tread: ITREAD, steps: [[5, 7], [20, 24], [33, 35], [40, 41]] }]; IRISE.sky = SKY;
const IHILL = [pal('#8ab0c0', '#9cbec8', '#b4ced0'), pal('#6a98a0', '#7ca8a8', '#94bab0'), pal('#4c8272', '#5e967c', '#7cae8a')];
function istanbul(S) {
  const tall = casts(S, ISTANBUL); if (S.textures.exists('og_istanbul')) return 'og_istanbul'; const W = S.map.width, sl = swell(W, S.map.height, 56, 7), R = ridges(W, 24, 9, 14, 31), T1 = town(W, 5, { base: 48, vary: 9, dome: 0.34, tower: 0.3, gable: 0.2 }), T2 = town(W, 9, { base: 58, vary: 7, wide: 16, dome: 0.12, gable: 0.5 });
  const L = [[R[0], IHILL[0]], [T1, IHILL[1], [pal('#f4ecd4')[0], 0.3]], [T2, IHILL[2], [pal('#f0dcb4')[0], 0.3]]], SK = pal('#6cb0dc', '#e8f0e4'), CL = pal('#ffffff')[0];
  return land(S, 'og_istanbul', { rise: IRISE, tall,
    at(x, y, n, r, m) {
      if (y < SKY) return skyline(L, SK, x, y, n, CL); const s = sl(x, y);
      if (y >= 400) { if (x >= 320 && x < 368 && y < 464) return x < 322 || x > 365 ? pal('#3a2a28')[0] : DECK(y, x, n, r, m); if (y < 416) return y < 403 ? ISL[4] : quay(ISL, x, y, n); return surf(isea, ISEA[5], y - 415, x, y, n, r, m, 0.02); }
      if (y < 176) { const p = Math.min(Math.abs(x - 360) - 60, 0), g = noise(x, y, 30, 5) * 0.8 + n * 0.12; if (p < 0 || y > 150) return isl(x, y, n * 0.84 + 0.12 + s * 0.6, r, m); return g > 0.42 ? igr(x, y, n * 0.8 + 0.1 + s, r, m) : icob(x, y, n * 0.84 + 0.14 + s, r, m); }
      if (y < 258) { const e = Math.min(y - 192, 257 - y); return e >= 0 && e < 3 ? ISL[e ? 3 : 1] : icob(x, y, n * 0.86 + 0.1 + s + (Math.abs((y % 24) - 12) < 2 ? -0.1 : 0), r, m); }
      const yd = Math.min(x - 34, 254 - x, y - 270, 368 - y) + wob(x, y, 5); if (yd > 0) return iearth(x, y, n * 0.84 + 0.08 + s, r, m);
      const dr = Math.min(x - 464, 671 - x, y - 272, 367 - y); if (dr >= 0) return dr < 3 ? ISL[4] : dr < 5 ? ISL[1] : iearth(x, y, n * 0.76 + 0.2 + s, r, m);
      const gd = Math.min(x - 304, 415 - x, y - 272, 351 - y); if (gd >= 0) return gd < 3 ? ISL[4] : Math.abs(x - 360) < 7 || Math.abs(y - 312) < 6 ? isl(x, y, n * 0.8 + 0.16, r, m) : igr(x, y, n * 0.8 + 0.12 + s, r, m);
      return y > 378 ? isl(x, y, n * 0.84 + 0.12 + s, r, m) : icob(x, y, n * 0.86 + 0.12 + s, r, m);
    },
  });
}
const ISTANBUL = {
  ground: istanbul, folk, art, more: EXTRA, rise: IRISE, haze: [90, '#f0f8f4', 0.3],
  set: [
    ['o_palace', 360, 112], ['o_mosqueA', 136, 144], ['o_copper', 248, 128], ['o_greek', 536, 128], ['o_tax', 632, 128], ['o_oldbar', 152, 320], ['o_newbar', 568, 336], ['o_kettleB', 120, 352], ['o_kettleA', 200, 368], ['c15_crates', 88, 400], ...put([[15, 4], [29, 4], [3, 10], [13, 10], [25, 17], [19, 21]], 'y_cyp', 'y_cypB'),
    ...put([[31, 9], [35, 9], [39, 9]], 'y_stSpice', 'y_stCarpet', 'y_stSilver'), ...put([[20, 18], [24, 20]], 'y_rose', 'y_roseB'), ['k_fountain', 360, 324], ...put([[3, 20], [15, 20]], 'x_fire'), ...put([[30, 21], [40, 21]], 'o_flagO'), ['y_kayik', 504, 448, { zy: 2 }], ['y_kayik', 168, 464, { zy: 2 }],
    one('v_plane', 30, 5), one('y_cyp', 42, 6), one('y_cypB', 1, 7), at('w_bench', 26, 21, 27, 21), one('v_plane', 27, 18), at('z_papers', 41, 24, 42, 24), at('q_barrels', 24, 24, 25, 24), at('q_net', 13, 24, 15, 24), ['v_duck', 420, 440, { zy: 1 }], ['v_duck', 440, 448, { zy: 1 }], ['b5_dhow', 610, 470, { zy: 3 }], ['b5_dhow', 60, 452, { zy: 3 }], ['o_spears', 482, 300],
  ],
  busy: [['o_janis', 64, 336, 0], ['o_janisB', 222, 352, 1], ['o_janis', 110, 382, 0], ['o_nizam', 504, 356, 0], ['o_nizam', 532, 356, 0], ['o_nizam', 604, 356, 0], ['o_nizam', 632, 356, 0], ['o_efendi', 298, 166, 0], ['o_hanim', 516, 170, 1], ['o_hanimB', 656, 170, 1], ['o_porter', 400, 394, 1], ['o_kid', 332, 340, 0]],
  walks: [{ sprite: 'o_hanimB', path: [[10, 13.4], [28, 13.4]], speed: 13, pause: 2600 }, { sprite: 'o_porter', path: [[21, 26], [21, 22.6], [30, 23]], speed: 14, pause: 2400 }, { sprite: 'o_efendi', path: [[38, 14.6], [26, 14.6]], speed: 11, pause: 3200 }],
  smoke: [[200, 346, 0xe8e4e0], [60, 256, 0xd8d0cc], [124, 256, 0xd8d0cc]], fires: [[56, 328, 30], [248, 328, 30]], front: [['v_frontB', 40, 494, {}], ['v_frontB', 670, 496, { flip: 1 }]],
};

// ------------------------------------------------------------ Istanbul, 1908
const YSL = pal('#8a6e6a', '#a68a80', '#c2a898', '#dcc4ae', '#f8e4c8'), YCOB = pal('#6a5464', '#846a74', '#a08484', '#bca094', '#dcc2ac'), YGR = pal('#4a6a44', '#64844c', '#88a258', '#b8c474', '#ecdf9c'), YSEA = pal('#3c4a7a', '#54608c', '#7c7c9c', '#b49ca0', '#ecc4a4', '#fff2d4');
const ysl = slab(YSL, 16, 9, pal('#7c6260')[0], { worn: 1 }), ycob = cobble(YCOB), ygr = grass(YGR, { flowers: pal('#fff0d0', '#f4b04a', '#e8586a'), rare: 0.98 }), ysea = water(YSEA);
const YLOOK = masonry(pal('#5c4854', '#785e66', '#967a7a', '#b4968c', '#d8b8a2')), YTREAD = pal('#ffeed0', '#d8b8a0', '#8a6c70'), YHILL = [pal('#d89a8a', '#e0a890', '#ecb898'), pal('#a8708a', '#b87e8c', '#c89090'), pal('#6c4c74', '#7c5a7c', '#926c84')];
const YRISE = [{ on: [[0, 4, 43, 15]], h: 1, look: YLOOK, tread: YTREAD, steps: [[6, 8], [20, 24], [32, 34], [40, 41]] }, { on: [[0, 4, 43, 10]], h: 1, look: YLOOK, tread: YTREAD, steps: [[6, 8], [20, 24], [32, 36]] }]; YRISE.sky = SKY;
function istanbul08(S) {
  const tall = casts(S, YEAR08); if (S.textures.exists('og_year08')) return 'og_year08'; const W = S.map.width, sl = swell(W, S.map.height, 56, 17), T0 = town(W, 15, { base: 40, vary: 9, wide: 30, dome: 0.5, tower: 0.2 }), T1 = town(W, 25, { base: 50, vary: 9, dome: 0.26, tower: 0.34, gable: 0.2 }), T2 = town(W, 29, { base: 60, vary: 9, wide: 16, dome: 0.1, tower: 0.14, gable: 0.5 });
  const L = [[T0, YHILL[0]], [T1, YHILL[1], [pal('#ffe0a0')[0], 0.4]], [T2, YHILL[2], [pal('#ffd078')[0], 0.55]]], SK = pal('#e8908c', '#ffe2a4'), CL = pal('#ffd0a8')[0];
  return land(S, 'og_year08', { rise: YRISE, tall,
    at(x, y, n, r, m) {
      if (y < SKY) return skyline(L, SK, x, y, n, CL); const s = sl(x, y);
      if (y >= 416) return y < 432 ? (y < 419 ? YSL[4] : quay(YSL, x, y, n)) : surf(ysea, YSEA[5], y - 431, x, y, n, r, m, 0.02);
      if (y < 84) { const j = y - 68; if (j === 3 || j === 11) return pal('#ecd8c8')[0]; if (j === 4 || j === 12) return pal('#4c3c4c')[0]; if (j >= 0 && x % 11 < 5) return step(pal('#5a4040', '#765450', '#926c5c'), 0.3 + n * 0.5, x, y); return step(YCOB, n * 0.6, x, y); }
      if (y < 192) { if (x > 460 || Math.abs(x - 120) < 24 || y > 146) return ysl(x, y, n * 0.84 + 0.12 + s, r, m); const g = noise(x, y, 28, 5) * 0.8 + n * 0.12; return g > 0.42 ? ygr(x, y, n * 0.8 + 0.1 + s, r, m) : ycob(x, y, n * 0.84 + 0.12 + s, r, m); }
      if (y < 272) { const j = y - 212; if (j === 0 || j === 12) return pal('#e8d4c4')[0]; if (j === 1 || j === 13) return YCOB[0]; return y < 198 || y > 248 ? ysl(x, y, n * 0.84 + 0.12 + s, r, m) : ycob(x, y, n * 0.86 + 0.08 + s, r, m); }   // the tram runs down the street
      if (x >= 480 && x < 656 && y > 286 && y < 376) return ysl(x, y, n * 0.84 + 0.16 + s, r, m); const pk = Math.min(x - 400, 474 - x, y - 300, 378 - y) + wob(x, y, 4); if (pk > 0) return ygr(x, y, n * 0.8 + 0.1 + s, r, m);
      if (y > 382) return ysl(x, y, n * 0.86 + 0.1 + s, r, m); const g = noise(x, y, 30, 15) * 0.8 + n * 0.12; return g > 0.56 && x > 30 ? ygr(x, y, n * 0.8 + 0.1 + s, r, m) : ycob(x, y, n * 0.86 + 0.12 + s, r, m);
    },
  });
}
const YEAR08 = {
  ground: istanbul08, folk, art, more: EXTRA, rise: YRISE, haze: [110, '#ffd8a0', 0.34],
  set: [
    ['o_pressh', 120, 128], ['z_engine', 344, 82], solid('o_coach', 236, 82, 11, 4, 16, 4), ['o_station', 552, 112], ['o_lawyer', 648, 144], ['o_teach', 296, 160], ['o_mosqueB', 160, 368], ['o_paper', 360, 352], ['o_bar08', 568, 352], ...put([[13, 5], [27, 5], [41, 9]], 'x_pole'), ...put([[2, 9], [12, 9], [28, 9], [2, 17], [28, 18], [15, 19]], 'v_plane', 'y_cyp', 'v_plane'), ['y_sebil', 440, 368], ...put([[30, 22], [40, 22]], 'k_lamp'),
    ['y_kayik', 264, 464, { zy: 2 }], ['y_kayik', 552, 464, { zy: 2 }], ['b5_dhow', 400, 474, { zy: 3 }], at('z_board', 30, 9, 31, 9), at('z_papers', 3, 10, 4, 10), at('z_motor', 25, 12, 29, 12), one('k_lamp', 18, 12), one('k_lamp', 31, 12), one('k_lamp', 5, 12), one('k_lamp', 38, 12), ['o_flagO', 478, 118], ['o_flagO', 626, 118], at('y_stFruit', 1, 21, 3, 21), one('y_roseB', 4, 19), one('v_plane', 14, 25), at('w_bench', 25, 25, 27, 25), at('q_barrels', 35, 25, 36, 25), one('y_rose', 17, 21), one('q_bush', 26, 19),
  ],
  busy: [['o_fez', 322, 252, 0], ['o_flagger', 410, 250, 1], ['o_flagger', 300, 244, 0], ['o_lady08', 436, 252, 1], ['o_boy08', 372, 254, 0], ['o_sold08', 510, 372, 0], ['o_sold08', 626, 372, 1], ['o_railman', 584, 126, 0], ['o_railman', 614, 124, 1], ['o_fezB', 52, 366, 1], ['o_lady08', 80, 398, 0], ['o_fez', 424, 408, 0]],
  walks: [{ sprite: 'o_lady08', path: [[8, 14.4], [18, 14.4]], speed: 12, pause: 2800 }, { sprite: 'o_fezB', path: [[40, 14.2], [30, 14.2]], speed: 13, pause: 2600 }, { sprite: 'o_boy08', path: [[34, 17.6], [34, 14], [24, 14.6]], speed: 17, pause: 2200 }],
  smoke: [[374, 26, 0xf0dcd4], [40, 48, 0xd8b8b0], [188, 48, 0xd8b8b0]], lamps: [[296, 190], [504, 190], [88, 190], [616, 190], [488, 350], [648, 350]], front: [['v_frontB', 40, 494, { tint: 0x9a7088 }], ['v_frontB', 670, 496, { flip: 1, tint: 0x9a7088 }]],
};

// ------------------------------------------------------------ Cairo, 1882
const CSL = pal('#b89468', '#ceac7e', '#e2c698', '#f2dcb4', '#fff2d4'), CEARTH = pal('#b08458', '#c89c6c', '#dcb484', '#ecca9e', '#fae2be'), CGR = pal('#3a7a44', '#54964c', '#7ab458', '#aad070', '#dceca0'), CSOIL = pal('#6a4a34', '#86604a', '#a27a5c', '#bc9474'), CNILE = pal('#1c6470', '#2a7e84', '#429a94', '#76bca6', '#b4dcc0', '#f8fef4');
const csl = slab(CSL, 14, 9, pal('#a88458')[0], { worn: 1 }), cearth = earth(CEARTH), cgr = grass(CGR), cnile = water(CNILE), CLOOK = masonry(pal('#8a6440', '#a87e54', '#c49a6c', '#dcb88a', '#f4dab0')), CTREAD = pal('#fff6dc', '#e4c698', '#a07c54'), CHILL = [pal('#ecd4a8', '#f2deb4', '#f8e8c4'), pal('#dcb888', '#e4c498', '#eed2a8'), pal('#c49468', '#d0a478', '#deb68a')];
const CRISE = [{ on: [[0, 4, 34, 10]], h: 1, look: CLOOK, tread: CTREAD, steps: [[4, 4], [7, 10], [15, 15], [22, 26], [31, 33]] }]; CRISE.sky = SKY;
function cairo(S) {
  const tall = casts(S, CAIRO); if (S.textures.exists('og_cairo')) return 'og_cairo'; const W = S.map.width, sl = swell(W, S.map.height, 56, 27), R = ridges(W, 40, 6, 6, 41), T1 = town(W, 35, { base: 53, vary: 9, wide: 18, dome: 0.3, tower: 0.4 }), T2 = town(W, 39, { base: 61, vary: 6, wide: 14, dome: 0.1, tower: 0.1 }); for (let x = 0; x < 270; x++) { T1[x] = 60 + R[0][x] * 0.1; T2[x] = 62; }
  const L = [[R[0], CHILL[0]], [T1, CHILL[1], [pal('#a8784e')[0], 0.4]], [T2, CHILL[2], [pal('#8a5e42')[0], 0.4]]], SK = pal('#7cc0e0', '#fff4d4');
  return land(S, 'og_cairo', { rise: CRISE, tall,
    at(x, y, n, r, m) {
      if (y < SKY) return skyline(L, SK, x, y, n, null); const s = sl(x, y);
      if (x >= 556 && x < 646) { if (y >= 208 && y < 240 && x >= 552) return y < 211 || y > 236 ? CSL[y < 210 || y > 237 ? 0 : 4] : csl(x, y, n * 0.8 + 0.14, r, m); const w = wob(y, x, 2), d = Math.min(x - 558 - w, 643 + w - x); if (d < 0) return step(CSOIL, n * 0.6, x, y); return d < 3 ? CGR[1] : surf(cnile, CNILE[5], d - 2, x, y, n, r, m, 0.02); }
      if (y < 180) { const b = Math.min(x - 540, 700 - x); if (b > 0) return cgr(x, y, n * 0.8 + 0.1 + s, r, m); if (x < 272 && y < 142) return cearth(x, y, n * 0.8 + 0.2 + s, r, m); return csl(x, y, n * 0.84 + 0.14 + s, r, m); }
      if (y < 256) { const e = Math.min(y - 188, 255 - y) + wob(x, y, 3); return e > 0 ? (y > 204 && y < 246 ? csl(x, y, n * 0.84 + 0.1 + s, r, m) : cearth(x, y, n * 0.84 + 0.14 + s, r, m)) : cearth(x, y, n * 0.8 + 0.1 + s, r, m); }
      const f = Math.min(x - 288, 540 - x, y - 296, 444 - y); if (f > 0) { const a = (x - 288) % 84, d = (y - 296) % 50; if (a < 5 || d < 5) return a > 1 && a < 4 || d > 1 && d < 4 ? CNILE[3] : step(CSOIL, 0.5 + n * 0.5, x, y); const q = (y + (n > 0.6 ? 1 : 0)) % 9; return q < 3 ? step(CSOIL, n * 0.7, x, y) : hash(x >> 1, y >> 1, 8) > (q < 6 ? 0.66 : 0.9) ? pal('#ffffff', '#f0ecdc')[y & 1] : step(CGR, (q > 6 ? 0.2 : 0.5) + n * 0.35, x, y); }   // cotton in rows, watered by ditches
      const pl = Math.min(x - 64, 240 - x, 384 - y, y - 280); if (pl > 0) return csl(x, y, n * 0.8 + 0.18 + s, r, m); if (x < 262 && y > 262) { const g = Math.min(x - 14, 254 - x, y - 270, 452 - y) + wob(x, y, 9); if (g > 0 && Math.abs(x - 152) > 12) return cgr(x, y, n * 0.8 + 0.12 + s, r, m); } if (x > 646) return cgr(x, y, n * 0.8 + 0.1 + s, r, m); return cearth(x, y, n * 0.84 + 0.12 + s, r, m);
    },
    then(t) { scatter(26, 31, (x, y) => tuft(t, x, y, ['#7a8a48', '#a0b05c', '#ccd07c', '#f0ecb0']), [650, 90, 696, 460]); },
  });
}
const CAIRO = {
  ground: cairo, folk, art, more: EXTRA, rise: CRISE, haze: [70, '#fff4d4', 0.26],
  set: [
    ['o_pyr', 152, 98], ['o_azhar', 392, 112], ['o_merch', 248, 128], ['o_peas', 72, 176], ['o_vet', 248, 176], ['o_khedive', 152, 352], ['z_cottonbales', 424, 288], ['o_felucca', 600, 370], ...put([[31, 4], [33, 7]], 'o_bedA', 'o_bedB'), ...put([[41, 6], [17, 8], [3, 18], [41, 22], [2, 25], [16, 26], [33, 26]], 'k_palm', 'k_palmB'), one('y_rose', 15, 18), ['k_fountain', 472, 164], ['x_fire', 520, 160],
    ['b5_dhow', 598, 140], ['b5_dhow', 610, 456], ['w_reeds', 566, 290], ['w_reeds', 634, 420], ['w_reeds', 566, 120], ...[60, 170, 300, 420].map((y, i) => [i % 2 ? 'k_palm' : 'k_palmB', 698, y + 40]), ...[250, 330, 400, 470].map((y, i) => [i % 2 ? 'k_palmB' : 'k_palm', 4, y]), at('m_camel', 10, 8, 12, 8), at('b5_wheel', 28, 17, 31, 17, {}), at('m_bales', 19, 16, 20, 16), one('y_roseB', 4, 24), one('y_roseB', 14, 24), at('w_bench', 7, 26, 9, 26), at('y_stFruit', 26, 10, 28, 10, {}), one('q_bush', 42, 20),
  ],
  busy: [['o_talib', 340, 138, 0], ['o_talib', 354, 146, 1], ['o_shaykh', 446, 134, 1], ['o_picker', 326, 340, 0], ['o_picker', 410, 392, 1], ['o_picker', 480, 332, 0], ['o_fellah', 374, 430, 1], ['o_galab', 540, 346, 0], ['o_waterw', 680, 350, 1], ['o_touristE', 186, 122, 1], ['o_ckid', 110, 206, 0], ['o_ckid', 126, 212, 1]],
  walks: [{ sprite: 'o_galab', path: [[24, 15.4], [31, 15.4]], speed: 14, pause: 2600 }, { sprite: 'o_waterw', path: [[41, 25], [41, 15]], speed: 12, pause: 3000 }, { sprite: 'o_shaykh', path: [[4, 13.4], [18, 13.4]], speed: 11, pause: 3200 }],
  hens: [[60, 200], [270, 196]], front: [['t_front', 60, 494, {}], ['k_palm', 660, 520, { s: 1.4 }]],
};

// ------------------------------------------------------------ The Sudan, 1898
const DS = pal('#a85a34', '#c07040', '#d68a50', '#e8a668', '#f8c88c'), DR = pal('#9c5434', '#b46a42', '#cc8454', '#e0a06c', '#f4c090'), DSOIL = pal('#5c3a2e', '#784e3c', '#94664c', '#ae7e60'), DGR = pal('#5a7040', '#788a48', '#9ca854', '#c4c46c', '#ecdf94'), DNILE = pal('#5a3f6a', '#7a5278', '#a86c7c', '#dc967c', '#f8c48c', '#fff0c8');
const ds = earth(DS), dr = earth(DR), dgr = grass(DGR), dnile = water(DNILE), DLOOK = bank(pal('#6a3428', '#844434', '#a05a40', '#bc7650', '#d89668')), DTREAD = pal('#f8d0a0', '#c88a5c', '#7a4634'), DHILL = [pal('#e88a60', '#f09868', '#f8ac74'), pal('#c06050', '#cc7056', '#dc8460'), pal('#7e3c48', '#90484c', '#a65a54')];
const DRISE = [{ on: [[0, 4, 43, 11]], h: 1, look: DLOOK, rough: 3, tread: DTREAD, steps: [[4, 6], [13, 16], [20, 24], [30, 34], [39, 41]] }]; DRISE.sky = SKY;
function sudan(S) {
  const tall = casts(S, SUDAN); if (S.textures.exists('og_sudan')) return 'og_sudan'; const W = S.map.width, sl = swell(W, S.map.height, 60, 37), R = ridges(W, 34, 11, 12, 61), SK = pal('#c8486a', '#ffce78');
  const L = [[R[0], DHILL[0]], [R[1], DHILL[1]], [R[2], DHILL[2]]];
  return land(S, 'og_sudan', { rise: DRISE, tall,
    at(x, y, n, r, m) {
      if (y < SKY) { const d = Math.hypot(x - 500, y - 34); if (y < R[0][x] && d < 15) return pal('#fff4c8')[0]; if (y < R[0][x] && d < 24 && (x + y) % 2) return pal('#ffe09c')[0]; return skyline(L, SK, x, y, n, pal('#f0786c')[0]); } const s = sl(x, y);
      if (y > 396) { const d = y - 400 + wob(x, y, 4); if (d < 0) return step(DSOIL, n * 0.7, x, y); return surf(dnile, DNILE[5], d, x, y, n, r, m, 0.02); }
      if (y > 316) { const f = Math.min(x - 400, 676 - x, y - 326, 390 - y); if (f > 0) { const q = y % 11; return q < 4 ? step(DSOIL, 0.2 + n * 0.6, x, y) : (x + (y / 11 | 0) * 4) % 9 < 5 ? step(DGR, 0.3 + n * 0.5, x, y) : step(DSOIL, 0.4 + n * 0.6, x, y); } const g = noise(x, y, 26, 5) * 0.7 + n * 0.14 + (y - 330) / 220; return g > 0.62 ? dgr(x, y, n * 0.8 + 0.1 + s, r, m) : dr(x, y, n * 0.84 + 0.1 + s, r, m); }
      const p = Math.min(y - 200, 246 - y) + wob(x, y, 8); if (p > 0) return Math.abs((y - 208) % 20) < 2 ? step(DR, n * 0.4, x, y) : dr(x, y, n * 0.8 + 0.24 + s, r, m); const c = Math.min(x - 290, 430 - x, 184 - y) + wob(x, y, 6); if (c > 0 && y > 126) return dr(x, y, n * 0.7 + 0.34 + s, r, m);
      return ds(x, y, n * 0.84 + 0.08 + s + Math.sin((y + noise(x, y, 30, 3) * 40) / 5) * 0.05, r, m);
    },
    then(t) { scatter(46, 31, (x, y) => tuft(t, x, y, ['#7a5a38', '#a88448', '#d0b060', '#f4dc94']), [16, 80, 690, 392]); scatter(30, 9, (x, y) => { t.R('#7a4634', x, y, 3, 1); t.R('#d8a070', x + 1, y - 1, 2, 1); }, [16, 80, 690, 310]); },
  });
}
const SUDAN = {
  ground: sudan, folk, art, more: EXTRA, rise: DRISE, haze: [110, '#ff9a60', 0.32],
  set: [
    ['o_farm', 248, 128], ['o_judge', 360, 128], ['o_widow', 472, 128], ['m_camel', 232, 160], ['o_refug', 152, 320], ['o_treas', 568, 304], solid('m_camel', 472, 320, 28, 19, 30, 19, { flip: 1 }), ['o_feluccaB', 328, 446], ['o_feluccaB', 584, 462, { flip: 1 }], ...put([[12, 4], [6, 5], [34, 5], [9, 7], [37, 7], [4, 9], [32, 9], [39, 10]], 'o_tB', 'o_tA', 'o_tD', 'o_tB', 'o_tA', 'o_tC', 'o_tA', 'o_tD'), ...put([[18, 8], [26, 8]], 'o_flagM'), ...put([[41, 16], [2, 17], [24, 21], [15, 22], [3, 23], [41, 24]], 'k_palm', 'k_palmB'),
    ...put([[11, 17], [12, 17], [13, 17], [14, 17], [18, 17], [19, 17], [20, 17], [21, 17]], 'o_wall'), ...Array.from({ length: 21 }, (_, i) => [['z_rock', 'y_thornB', 'z_rocks', 'k_palm'][(i * 5 >> 1) % 4], i % 2 ? 4 : 700, 90 + i * 16]), at('o_spears', 28, 11, 29, 11, {}), at('q_horse', 24, 17, 25, 17), at('q_horse', 22, 16, 23, 16, { flip: 1 }), at('o_bin', 38, 19, 39, 19), one('v_drum', 19, 10), one('v_drum', 20, 10), one('y_thorn', 41, 8), one('y_thornB', 2, 11), at('m_saddles', 16, 11, 17, 11), one('v_mortar', 5, 21), one('y_thornB', 26, 23),
    ...Array.from({ length: 14 }, (_, i) => ['o_millet', 410 + (i % 7) * 38, 346 + (i / 7 | 0) * 32]), ['w_reeds', 220, 420], ['w_reeds', 440, 416], ['w_reeds', 680, 420], ['t_dugout', 150, 446, { zy: 1 }], ['b5_dhow', 60, 456], ['y_rugC', 330, 172, { flat: 1 }], ['y_rugA', 392, 176, { flat: 1 }],
  ],
  busy: [['o_ansar', 310, 158, 0], ['o_ansarB', 416, 158, 1], ['o_ansarF', 380, 266, 0], ['o_ansar', 404, 262, 0], ['o_ansarB', 424, 268, 1], ['o_sudw', 98, 352, 0], ['o_sudwB', 470, 158, 0], ['o_herder', 196, 172, 0], ['o_sudw', 520, 366, 1], ['o_skid', 130, 208, 0], ['o_skid', 146, 214, 1], ['o_ansarF', 604, 230, 1]],
  walks: [{ sprite: 'o_sudwB', path: [[21, 23.6], [16, 19.4], [16, 15.4]], speed: 12, pause: 2800 }, { sprite: 'o_ansarB', path: [[28, 14], [40, 14]], speed: 13, pause: 2600 }, { sprite: 'o_herder', path: [[4, 13.8], [14, 13.8]], speed: 12, pause: 3000 }],
  hens: [[110, 340], [530, 160]], fires: [], smoke: [[250, 62, 0xc89a90]], front: [['y_thorn', 50, 500, { s: 1.6, tint: 0x9a5048 }], ['k_palm', 670, 520, { s: 1.4, tint: 0x9a5048 }]],
};

// ------------------------------------------------------------ Canton, 1839
const GSL = pal('#667074', '#7e8a8a', '#9aa49e', '#b8beb0', '#dadccA'), GEARTH = pal('#7e6248', '#987a58', '#b2946c', '#caae84', '#e4cca4'), GGR = pal('#256448', '#38804e', '#569e56', '#88c06c', '#c4e090'), GRIV = pal('#36605a', '#48786a', '#66947c', '#98b694', '#ccdab4', '#f8fcec');
const gsl = slab(GSL, 16, 9, pal('#586266')[0], { worn: 1 }), gearth = earth(GEARTH), ggr = grass(GGR, { flowers: pal('#ffffff', '#f0a8c0', '#f4d04a'), rare: 0.982 }), griv = water(GRIV), GLOOK = masonry(pal('#4c5a5e', '#647276', '#808c8c', '#9ea8a2', '#c0c6b8')), GTREAD = pal('#f0f0dc', '#b8c0b2', '#68747a'), GHILL = [pal('#a8ccc4', '#b8d8cc', '#cae2d4'), pal('#78aca0', '#8abaa8', '#a0cab4'), pal('#458070', '#56937a', '#70a888')];
const GRISE = [{ on: [[0, 4, 43, 10]], h: 1, look: GLOOK, tread: GTREAD, steps: [[6, 8], [20, 24], [35, 37]] }]; GRISE.sky = SKY;
const GROAD = roads([[128, 128, 146, 176, 8], [576, 128, 592, 176, 8], [320, 128, 400, 184, 12], [0, 204, 704, 236, 12], [350, 236, 370, 340, 10], [546, 330, 560, 350, 12], [90, 336, 690, 370, 14]]);
function canton(S) {
  const tall = casts(S, CANTON); if (S.textures.exists('og_canton')) return 'og_canton'; const W = S.map.width, sl = swell(W, S.map.height, 56, 47), R = ridges(W, 26, 9, 18, 71), T2 = town(W, 45, { base: 61, vary: 7, wide: 18, gable: 0.85 });
  const L = [[R[0], GHILL[0]], [R[1], GHILL[1]], [R[2], GHILL[2]], [T2, pal('#3f5a62', '#50707a', '#688a8c'), [pal('#ffe0a0')[0], 0.3]]], SK = pal('#a0ccd4', '#f4f4dc'), CL = pal('#ffffff')[0];
  return land(S, 'og_canton', { rise: GRISE, tall,
    at(x, y, n, r, m) {
      if (y < SKY) return skyline(L, SK, x, y, n, CL); const s = sl(x, y);
      if (y >= 368) { if (x >= 304 && x < 352 && y < 432) return x < 306 || x > 349 ? pal('#2e2826')[0] : DECK(y, x, n, r, m); if (y < 384) return y < 371 ? GSL[4] : quay(GSL, x, y, n); return surf(griv, GRIV[5], y - 383, x, y, n, r, m, 0.02); }
      const p = GROAD(x, y) + wob(x, y, 4); if (p > 0) return p < 1.4 ? GSL[0] : gsl(x, y, n * 0.86 + 0.1 + s, r, m);
      const yd = Math.min(x - 58, 220 - x, y - 282, 344 - y) + wob(x, y, 5); if (yd > 0) return gearth(x, y, n * 0.84 + 0.12 + s, r, m);
      const g = noise(x, y, 32, 41) * 0.8 + n * 0.14; return g > 0.3 ? ggr(x, y, n * 0.8 + 0.1 + s, r, m) : gearth(x, y, n * 0.84 + 0.1 + s, r, m);
    },
    then(t) { scatter(60, 31, (x, y) => GROAD(x, y) > -4 || tuft(t, x, y, ['#256448', '#4c9054', '#88bc6c', '#d0e49c']), [16, 80, 690, 330]); },
  });
}
const CANTON = {
  ground: canton, folk, art, more: EXTRA, rise: GRISE, haze: [90, '#f0f8e8', 0.36],
  set: [
    ['o_yamen', 360, 128], ['o_schC', 136, 128], ['o_teaC', 584, 128], ['o_boatC', 248, 128], ['o_farmC', 488, 128], ['o_yard', 136, 336], ['o_hongs', 552, 336], ['o_opium', 648, 336], ['v_junk', 152, 462], ['o_gunboat', 536, 464], ...put([[3, 4], [14, 4], [30, 4], [41, 4], [41, 9], [3, 17], [24, 17], [14, 18]], 'v_pineB', 'v_plane', 'v_pineB', 'v_plane', 'v_maple', 'v_plane', 'v_plane', 'v_maple'), ...put([[17, 9], [27, 9]], 'o_lant'),
    ...Array.from({ length: 9 }, (_, i) => ['m_bamboo', i % 2 ? 4 : 700, 110 + i * 30]), at('v_stTea', 38, 10, 39, 10, {}), at('v_stSoup', 9, 16, 11, 16), at('v_tea', 32, 10, 34, 10), at('o_pit', 13, 20, 17, 20), at('q_barrels', 28, 21, 29, 21), at('o_bin', 24, 22, 26, 22), one('y_rose', 1, 10), one('q_bush', 4, 16), one('y_roseB', 28, 18), at('q_net', 13, 22, 14, 22, {}), one('m_bamboo', 1, 19), ['m_banyan', 360, 306, 21, 18, 23, 18], ['m_sampan', 262, 440, { zy: 2 }], ['m_sampan', 404, 462, { zy: 2, flip: 1 }], ['t_dugout', 420, 412, { zy: 2 }], ['v_duck', 236, 404, { zy: 1 }], ['v_duck', 250, 410, { zy: 1 }], ['y_lotus', 40, 400, { flat: 1 }],
  ],
  busy: [['o_guardC', 330, 144, 0], ['o_guardC', 392, 144, 1], ['o_guardC', 84, 346, 0], ['o_coolie', 192, 350, 1], ['o_coolie', 234, 340, 0], ['o_trader', 500, 350, 0], ['o_sailorB', 614, 356, 1], ['o_silkman', 540, 160, 1], ['o_wifeC', 204, 264, 1], ['o_kidC', 250, 262, 0], ['o_ladyC', 172, 160, 0], ['o_netman', 270, 362, 1]],
  walks: [{ sprite: 'o_coolie', path: [[20, 24], [20, 21.8], [12, 21.8]], speed: 15, pause: 2200 }, { sprite: 'o_wifeC', path: [[30, 13.6], [14, 13.6]], speed: 12, pause: 2800 }, { sprite: 'o_silkman', path: [[32, 14.2], [41, 14.2]], speed: 11, pause: 3200 }],
  hens: [[300, 262], [470, 268], [480, 274]], smoke: [[538, 380, 0x6a6470], [162, 240, 0xf0ece0]], front: [['v_frontP', 50, 492, {}], ['v_frontB', 660, 496, { flip: 1 }]],
};

// ------------------------------------------------------------ Beijing, 1900
const BSL = pal('#7a7480', '#948c94', '#aea6a8', '#c8c0bc', '#e4dcd2'), BMAR = pal('#a8a4ac', '#c4c0c2', '#dcd8d4', '#ece8e0', '#fffcf4'), BBR = pal('#6e6470', '#867a82', '#a09294', '#baaca8', '#d8c8bc'), BDUST = pal('#a08a70', '#b89f80', '#ceb692', '#e0caa6', '#f2e0c0'), BGR = pal('#5a7a4a', '#769252', '#9cac5c', '#c8c474', '#ece09c'), BLAKE = pal('#2f6a72', '#42828a', '#5e9c9c', '#90bcb0', '#c8dcc8', '#fafcf0');
const bsl = slab(BSL, 16, 16, pal('#6a6470')[0]), bmar = slab(BMAR, 16, 10, pal('#9a96a0')[0]), bbr = weave(BBR, pal('#5c5460')[0]), bdust = earth(BDUST), bgr = grass(BGR, { flowers: pal('#f4c040', '#e88a3a'), rare: 0.97 }), blake = water(BLAKE);
const BLOOK = masonry(pal('#5e4a50', '#7a6064', '#98797a', '#b69a94', '#d8c0b4')), BTREAD = pal('#fffaf0', '#d0c8c0', '#847a80'), BHILL = [pal('#a8b8d0', '#b8c6d8', '#cad4e0'), pal('#8494b0', '#94a4bc', '#a8b4c8')], BROOF = pal('#8a5a3a', '#b07a3c', '#d8a044');
const BRISE = [{ on: [[0, 4, 43, 10]], h: 1, look: BLOOK, tread: BTREAD, steps: [[5, 7], [19, 25], [36, 38]] }]; BRISE.sky = SKY;
const LEAF = pal('#f4c040', '#e8a030', '#f8dc78');
function beijing(S) {
  const tall = casts(S, BEIJING); if (S.textures.exists('og_beijing')) return 'og_beijing'; const W = S.map.width, sl = swell(W, S.map.height, 56, 57), R = ridges(W, 24, 12, 16, 81), T1 = town(W, 55, { base: 54, vary: 9, wide: 26, gable: 0.9 }), T2 = town(W, 59, { base: 62, vary: 6, wide: 18, gable: 0.9 });
  const L = [[R[0], BHILL[0]], [R[1], BHILL[1]], [T1, BROOF], [T2, pal('#5e5a6c', '#706a7a', '#88808a'), [pal('#ffe0a0')[0], 0.25]]], SK = pal('#88a8d0', '#fae8d0');
  return land(S, 'og_beijing', { rise: BRISE, tall,
    at(x, y, n, r, m) {
      if (y < SKY) return skyline(L, SK, x, y, n, pal('#ffffff')[0]); const s = sl(x, y);
      if (y < 176) { const c = Math.abs(x - 360); return c < 26 ? (c > 22 ? BMAR[4] : bmar(x, y, n * 0.8 + 0.16, r, m)) : bsl(x, y, n * 0.86 + 0.12 + s, r, m); }
      if (y < 252) { const e = Math.min(y - 190, 251 - y) + wob(x, y, 4); return e < 0 ? bbr(x, y, n * 0.8 + 0.1 + s, r, m) : Math.abs((y - 214) % 18) < 2 ? step(BDUST, n * 0.4, x, y) : bdust(x, y, n * 0.84 + 0.12 + s, r, m); }
      if (x >= 416 && x < 640 && y >= 304 && y < 416) { const q = Math.min(x - 416, 639 - x, y - 304, 415 - y); return q < 3 ? BMAR[4] : q < 5 ? BMAR[0] : surf(blake, BLAKE[5], q + 2, x, y, n, r, m, 0.02); }
      if (x >= 368 && x < 672 && y >= 272 && y < 448) { const q = Math.min(x - 368, 671 - x, y - 272, 447 - y); if (q < 3) return BMAR[q ? 4 : 1]; const pth = Math.min(x - 398, 658 - x, y - 288, 432 - y); if (pth > 0) return bmar(x, y, n * 0.8 + 0.12 + s, r, m); return hash(x >> 1, y >> 1, 12) > 0.93 ? LEAF[(x >> 1) % 3] : bgr(x, y, n * 0.8 + 0.1 + s, r, m); }
      if (x > 28 && x < 244 && y > 346 && y < 400) return bsl(x, y, n * 0.86 + 0.14 + s, r, m); const g = noise(x, y, 28, 51) * 0.8 + n * 0.12; if (g > 0.58) return hash(x >> 1, y >> 1, 12) > 0.94 ? LEAF[(x >> 1) % 3] : bgr(x, y, n * 0.8 + 0.1 + s, r, m); return bbr(x, y, n * 0.84 + 0.12 + s, r, m);
    },
    then(t) { for (const [cx, cy] of [[56, 90], [168, 90], [56, 436], [232, 452], [328, 452], [480, 90]]) scatter(26, cx, (x, y) => t.R(['#f4c040', '#e8a030', '#f8dc78'][x & 1 ? 0 : (y & 1) + 1], x, y, 2, 1), [cx - 34, cy - 14, cx + 34, cy + 16]); },
  });
}
const BEIJING = {
  ground: beijing, folk, art, more: EXTRA, rise: BRISE, haze: [80, '#f4ece8', 0.3],
  set: [
    ['o_wumen', 360, 112], ['o_legation', 600, 128], ['o_reform', 104, 144], ['o_yamenB', 136, 352], ['o_studB', 264, 432], ['o_marble', 536, 386], ...put([[3, 4], [10, 4], [3, 26], [14, 27], [20, 27]], 'v_ginkgo', 'v_ginkgo', 'v_ginkgo', 'y_roseB', 'v_ginkgo'), ...put([[13, 7], [31, 7]], 'o_lant'), ...put([[23, 17], [41, 17], [23, 27], [41, 27]], 'y_roseB', 'y_rose'),
    ...[[17, 10], [27, 10]].map(([c, r]) => one('v_lion', c, r)), at('o_rick', 28, 12, 31, 12), at('v_stSoup', 9, 15, 11, 15), at('o_exam', 17, 19, 20, 19), one('v_pine', 21, 23), one('o_lant', 15, 22), one('o_lant', 1, 22), ['y_lotus', 440, 404, { flat: 1 }], ['y_lotus', 622, 330, { flat: 1 }], ['v_duck', 470, 330, { zy: 1 }], ['v_duck', 488, 336, { zy: 1 }], ['y_peacock', 660, 330], ['o_flagQ', 232, 134], ['o_flagQ', 494, 134], at('z_papers', 5, 25, 6, 25), one('v_ginkgo', 32, 4), one('v_pineB', 42, 8),
  ],
  busy: [['o_official', 300, 160, 0], ['o_guardC', 330, 130, 0], ['o_guardC', 392, 130, 1], ['o_marine', 560, 146, 0], ['o_marine', 640, 146, 1], ['o_boxer', 462, 256, 1], ['o_boxerB', 504, 262, 1], ['o_ladyM', 570, 294, 0], ['o_ladyMB', 400, 380, 0], ['o_studyb', 296, 330, 1], ['o_kidC', 196, 266, 0], ['o_sweeper', 88, 420, 0]],
  walks: [{ sprite: 'o_ladyMB', path: [[25, 26.7], [38, 26.7]], speed: 11, pause: 3000 }, { sprite: 'o_coolie', path: [[8, 13.4], [24, 13.4]], speed: 15, pause: 2400 }, { sprite: 'o_studyb', path: [[21, 26], [21, 24.4], [10, 24.4]], speed: 12, pause: 2800 }],
  smoke: [[162, 226, 0xf4f0ec]], front: [['v_frontB', 40, 496, { tint: 0xb08a68 }], ['v_frontP', 660, 494, { flip: 1 }]],
};

export const WORLDS = { istanbul: ISTANBUL, istanbul08: YEAR08, cairo: CAIRO, sudan: SUDAN, canton: CANTON, beijing: BEIJING };

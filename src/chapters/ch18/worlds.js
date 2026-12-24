// The six places of chapter 18. Each has its own light, ground, height and daily life.
//   Batavia   a brick Dutch town beside its canal, villas on a green hill, volcanoes far off, a stone quay
//   Plassey   two camps in the rain, a brown river between them, the nawab's great tent up on its rise
//   Calcutta  white columns above a wide lawn, rice below, the brown Hooghly at the docks
//   Delhi     hot red dust, the fort and its bazaar on a terrace, barracks and a marble garden below
//   Natal     gold grass under blue mountains, a Zulu homestead and a Boer farm on two hills, a river between
//   Honolulu  green cliffs, a palace and a church, cane fields up on their terrace, white sand
import { land, pal, slab, cobble, earth, grass, planks, water, weave, mix, noise, hash, step, castersOf, shoreMap } from '../../core/terrain.js';
import { masonry, bank } from '../../core/height.js';
import { swell, wob, ridges, hills, scatter, tuft } from '../ch3/worlds.js';
import { GOODS as STEPPE } from '../ch3/goods.js';
import { GOODS as EAST } from '../ch4/goods.js';
import { GOODS as TRADE } from '../ch5/goods.js';
import { GOODS as FARMS } from '../ch6/goods.js';
import { GOODS as SAHEL } from '../ch7/goods.js';
import { GOODS as SPICE } from '../ch10/goods.js';
import { BUILDINGS as SHIPS } from '../ch10/buildings.js';
import { GOODS as SHAH } from '../ch15/goods.js';
import { BUILDINGS as SHAHB } from '../ch15/buildings.js';
import { FOLK, GOODS } from './goods.js';
import { BUILDINGS } from './buildings.js';

const some = (from, ...k) => Object.fromEntries(k.flatMap(n => { if (!from[n]) throw new Error('no picture ' + n); return from[n + '_w'] ? [[n, from[n]], [n + '_w', from[n + '_w']]] : [[n, from[n]]]; }));
const art = {
  ...GOODS, ...BUILDINGS, ...some(STEPPE, 'm_bales'), ...some(EAST, 'v_banana', 'v_buffalo', 'v_duck', 'v_plane', 'v_frontB'), ...some(TRADE, 'w_bull', 'w_jars', 'w_bench', 'b5_wayang', 'b5_dhow', 'w_reeds', 'w_stCloth', 'w_stFruit', 'w_stSpice', 'w_cloves', 'w_frontJ', 'w_rice'),
  ...some(FARMS, 'q_cow', 'q_horse', 'q_barrels', 'q_bush'), ...some(SAHEL, 't_bush', 't_dugout', 't_front', 's_acacia', 'c7_shrub', 'z_rock', 'z_rocks', 'z_euph', 'v_mortar'), ...some(SPICE, 'm_banyan', 'm_bamboo'), ...some(SHIPS, 'c10_dutchship'),
  ...some(SHAH, 'y_mango', 'y_mangoB', 'y_marig', 'y_roseB', 'y_cyp', 'y_cypB', 'y_lotus', 'y_kettle', 'y_cushions', 'y_thorn', 'y_peacock'), ...some(SHAHB, 'c15_elephant', 'y_stPots', 'y_stFruit'),
};
const folk = FOLK, EXTRA = ['k_palm', 'k_palmB', 'k_goat', 'k_fountain', 'k_lamp'];
const at = (k, c0, r0, c1, r1, o) => [k, (c0 + c1 + 1) * 8, (r1 + 1) * 16, c0, r0, c1, r1, o || {}], one = (k, c, r, o) => at(k, c, r, c, r, o);
const casts = (S, w) => castersOf(S, [], w.set.filter(s => !(s[7] && s[7].flat) && !/wire|dhow|ship|steamer|dugout|duck|lotus|buffalo|bush|shrub|flag|canoe/.test(s[0])));
// How far inside the nearest road a spot is. seg: [x0, y0, x1, y1, half width]
const roads = segs => (x, y) => { let best = -99; for (const [x0, y0, x1, y1, w] of segs) { const dx = Math.max(x0 - x, 0, x - x1), dy = Math.max(y0 - y, 0, y - y1), d = w - (dx && dy ? Math.hypot(dx, dy) : dx + dy); if (d > best) best = d; } return best; };
const fine = (x, y) => noise(x, y, 5, 19), tile = (S, x, y) => (S.rows[y >> 4] || '')[x >> 4];
// Water against a shore. d: distance out from land. F: foam.
const surf = (sea, F, d, x, y, n, r, m, calm = 0) => { if (d < 1.4 + n * 1.6) return F; const k = 8 + noise(x, y, 12, 61) * 5; if (d > k && d < k + 1.3 && fine(x, y) > 0.35) return F; return sea(x, y, Math.max(0, n * 0.86 + (d < 16 ? 0.16 * (1 - d / 16) : 0) - calm), r, m); };
// The shore as if the pier or the bridges were not there, so the water runs under them.
const shore = (S, r0, c0, c1) => shoreMap({ ...S, rows: S.rows.map((r, y) => y < r0 ? r : [...r].map((ch, x) => ((x >= c0 && x <= c1) || ch === 'X' ? '~' : ch)).join('')), map: S.map }, '~');
const river = S => shoreMap({ ...S, rows: S.rows.map(r => r.replace(/=/g, '~')), map: S.map }, '~');
const DECK = planks(pal('#543c30', '#74543e', '#947052', '#b28e68', '#ceb084'), 7, true), DARKW = pal('#3a2a28')[0];
const pier = (x, y, x0, x1, n, r, m) => (x - x0 < 2 || x1 - x < 2 ? DARKW : DECK(x, y, n, r, m));
const far = rows => S => { for (let r = 0; r < rows; r++) for (let c = 0; c < S.map.cols; c++) S.solid.add(c + ',' + r); };
// A flooded rice field: rows of green shoots standing in water that shines, with mud banks between the plots.
const PADW = pal('#2c5a5e', '#3a7072', '#528c88', '#86b4a8'), SHOOT = pal('#4a8a34', '#74b044', '#a8d060', '#d8ec8c'), MUDB = pal('#5a4630', '#7a5e40', '#9a7c56');
const paddy = (x, y, x0, y0, x1, y1, n) => { const q = Math.min(x - x0, x1 - x, y - y0, y1 - y) + wob(x, y, 2); if (q <= 0) return null; const u = (x - x0 + wob(y, x, 3)) % 58; if (q < 3 || u < 3) return step(MUDB, q < 1 ? 0 : 0.3 + n * 0.6, x, y); const a = Math.floor(x / 5), h = hash(a, y >> 3, 4), k = (y + (a % 2) * 3) % 8, l = x % 5; if (h > 0.08 && k < 6 && Math.abs(l - 2) <= (k < 3 ? 1.2 - k * 0.1 : 0.6)) return SHOOT[Math.min(3, Math.max(0, 3 - (k >> 1) + (l < 2 ? 0 : -1) + (n > 0.6 ? 1 : 0)))]; return step(PADW, n * 0.7 + (noise(x, y * 3, 12, 8) > 0.64 ? 0.4 : 0), x, y); };
const quay = (P, x, y, n) => (y % 6 === 0 || (x + (Math.floor(y / 6) % 2) * 9) % 18 === 0 ? P[0] : step(P, 0.16 + hash(Math.floor((x + (Math.floor(y / 6) % 2) * 9) / 18), Math.floor(y / 6), 5) * 0.4 + n * 0.2, x, y));

// ------------------------------------------------------------ Batavia
const BGR = pal('#1f5a44', '#2f7450', '#4a905a', '#78b068', '#b4d482'), BEARTH = pal('#8a4a38', '#a45e44', '#bc7a56', '#d29a72', '#e6bc94'), BBRICK = pal('#8a4438', '#a2543f', '#b8684a', '#cc805a', '#e0a07a'), BSAND = pal('#b8905e', '#d0aa74', '#e2c28e', '#f0d8aa', '#fbecc8'), BSEA = pal('#0c5668', '#126a7a', '#1e828a', '#3c9e9a', '#80c8b4', '#eefcf0'), BSTONE = pal('#5a5a66', '#767682', '#92929a', '#b0b0b0', '#d0cec4'), BCAN = pal('#1f4a52', '#2c6064', '#407c78', '#6a9e90', '#a4c8b0');
const bgr = grass(BGR, { flowers: pal('#ffffff', '#f07a5a', '#f6c840'), rare: 0.982 }), bearth = earth(BEARTH), bbrick = weave(BBRICK, pal('#6a343a')[0]), bsand = earth(BSAND), bsea = water(BSEA), bcan = water(BCAN);
const BSKY = [pal('#a8b8c8', '#b8c4cc', '#c8d0d0'), pal('#7a9ea4', '#8cb0ae', '#a4c0b4'), pal('#3f7a68', '#528c70', '#6ca07c')];
const BRISE = [{ on: [[0, 2, 43, 16]], h: 1, look: masonry(pal('#5a4448', '#7a5a54', '#966e60', '#b08870', '#ccac90')), tread: pal('#f0dcc0', '#c8a888', '#84685c'), steps: [[12, 14], [18, 22], [33, 36]] }, { on: [[31, 2, 43, 10]], h: 1, look: bank(pal('#5a4030', '#74543a', '#8e6c48', '#a8885c', '#c4a878')), rough: 3, tread: pal('#f4e8d0', '#ccb898', '#8a7458'), steps: [[35, 37]] }]; BRISE.sky = 32;
const BROAD = roads([[0, 224, 704, 224, 12], [310, 200, 346, 352, 10], [580, 120, 590, 220, 8], [430, 84, 440, 210, 7], [60, 214, 120, 250, 0]]);
function batavia(S) {
  const tall = casts(S, BATAVIA); if (S.textures.exists('x_batavia')) return 'x_batavia'; const W = S.map.width, sl = swell(W, S.map.height, 56, 3), edge = shore(S, 22, 19, 21), R = ridges(W, 12, 6, 9, 21).map((a, k) => a.map((v, x) => k ? v : v - Math.max(0, 15 - Math.abs(x - 470) * 0.2) - Math.max(0, 11 - Math.abs(x - 250) * 0.24)));
  return land(S, 'x_batavia', { rise: BRISE, tall,
    at(x, y, n, r, m) {
      if (y < 32) return hills(R, BSKY, pal('#f4dcc0', '#f8ecd4'), x, y, n, 32); const s = sl(x, y);
      if (y >= 352) { if (x >= 304 && x < 352 && y < 432) return pier(x, y, 304, 351, n, r, m); if (y < 368 && x >= 16 && x < 688) return y < 355 ? BSTONE[4] : quay(BSTONE, x, y, n); const e = edge(x, y); return surf(bsea, BSEA[5], Math.max(0.1, -e), x, y, n, r, m); }
      if (y > 286) return y > 344 ? BSTONE[y > 346 ? 3 : 1] : y > 318 + wob(x, y, 5) || BROAD(x, y) > 0 ? step(BSTONE, (x + (Math.floor(y / 8) % 2) * 8) % 16 < 1 || y % 8 === 0 ? 0.1 : 0.45 + n * 0.4, x, y) : bsand(x, y, n * 0.8 + 0.12 + s, r, m);
      if (x >= 172 && x < 212 && y < 194) { const cr = (y >= 96 && y < 112) || (y >= 160 && y < 176); if (cr) return y % 16 < 2 || y % 16 > 13 ? BBRICK[4] : bbrick(x, y, n, r, m); if (x < 176 || x >= 208) return step(BSTONE, y % 14 === 0 ? 0 : 0.7 + n * 0.2, x, y); if (x < 180 || y % 16 < 0) return BCAN[0]; return bcan(x, y, n * 0.9, r, m); }
      const br = Math.min(x - 30 + wob(y, x, 3), 356 - x + wob(y, x, 3), 200 - y + wob(x, y, 3)); if (br > 0) return br < 2 ? BBRICK[0] : bbrick(x, y, n * 0.8 + 0.12 + s * 0.6, r, m);
      const pd = paddy(x, y, 366, 86, 484, 116, n) || paddy(x, y, 70, 238, 236, 268, n); if (pd) return pd;
      const p = BROAD(x, y) + wob(x, y, 5); if (p > 0) return p < 1.4 ? BEARTH[0] : bearth(x, y, n * 0.84 + 0.08 + s, r, m);
      return bgr(x, y, n * 0.8 + 0.08 + s * 1.3, r, m);
    },
    then(t) { scatter(60, 31, (x, y) => BROAD(x, y) > 0 || (x < 360 && y < 204) || (x < 240 && y > 232) || (x > 364 && x < 488 && y < 120) || tuft(t, x, y, ['#2a6a4a', '#4a905a', '#84b868', '#c8e08c']), [10, 50, 694, 268]); },
  });
}
const BATAVIA = {
  ground: batavia, folk, art, more: EXTRA, rise: BRISE, haze: [60, '#f8e8d0', 0.34], after: far(2),
  set: [
    ['x_canalA', 88, 96], ['x_canalB', 296, 96], ['x_villa', 584, 128], at('x_pendopo', 23, 2, 29, 4), at('x_godown', 5, 18, 10, 20), at('x_chests', 7, 9, 9, 9), at('x_pepper', 25, 20, 27, 20),
    one('v_banana', 41, 2), one('k_palm', 23, 9), one('v_banana', 28, 9), one('t_bush', 31, 10), one('k_palmB', 42, 10), one('k_palmB', 3, 16), one('k_palm', 14, 16), ['k_palm', 656, 288], one('k_palmB', 36, 19), ['q_bush', 536, 190], ['q_bush', 632, 190],
    ['m_banyan', 690, 84], ['k_palm', 488, 60, 30, 2, 30, 3], ['k_palmB', 8, 150], ['k_palm', 10, 232], ['k_palmB', 696, 262], ['v_banana', 14, 268], ['k_palm', 698, 330], ['k_palmB', 8, 330], ['v_banana', 340, 88], ['k_palmB', 360, 70, 22, 2, 22, 3],
    at('b5_wayang', 25, 11, 28, 11), at('x_batik', 37, 16, 40, 16), at('w_jars', 16, 9, 18, 9), at('w_cloves', 23, 18, 26, 18), at('w_bench', 13, 8, 15, 8), one('v_mortar', 30, 15), at('x_net', 38, 20, 40, 20),
    ['c10_dutchship', 520, 452], ['b5_dhow', 120, 420], ['t_dugout', 226, 400], ['t_dugout', 400, 436], ['b5_dhow', 660, 414], ['v_duck', 192, 142, undefined, 0, 0, 0, { zy: 1 }], ['v_buffalo', 206, 266, 12, 15, 13, 16],
  ],
  busy: [['x_jfarmer', 132, 262, 0], ['x_sarong', 536, 154, 0], ['x_jbatik', 576, 270, 1], ['x_jwoman', 316, 162, 1], ['x_jkid', 392, 212, 0], ['x_jkid', 462, 214, 1], ['x_jfarmer', 452, 112, 1], ['x_jwoman', 384, 306, 1]],
  walks: [{ sprite: 'x_jporter', path: [[20, 15], [20, 25]], speed: 15, pause: 2400 }, { sprite: 'x_jporter', path: [[4, 10.6], [10, 10.6], [14, 10.6]], speed: 13, pause: 3200 }, { sprite: 'x_jwoman', path: [[38, 12.6], [32, 12.6]], speed: 12, pause: 3000 }],
  hens: [[496, 246], [508, 254], [482, 256]], front: [['v_frontB', 60, 476, {}], ['k_palm', 690, 500, { s: 1.4 }]],
};

// ------------------------------------------------------------ Plassey
const PGR = pal('#24503c', '#34664a', '#4c8056', '#709a62', '#a4bc7a'), PMUD = pal('#5a4638', '#745a44', '#8c7052', '#a48a68', '#c0aa86'), PRIV = pal('#4a5648', '#5e6a56', '#768064', '#949a7a', '#b8ba98', '#e8ead4'), PPAV = pal('#7a2a38', '#94383e', '#ac4a48', '#c4645a', '#dc8a74');
const pgr = grass(PGR, { flowers: pal('#f8f4d8', '#e8c84a'), rare: 0.986 }), pmud = earth(PMUD), priv = water(PRIV);
const PBANK = bank(pal('#3f3430', '#5a463a', '#745c48', '#8e765a', '#aa9474'));
const PRISE = [{ on: [[0, 1, 10, 8]], h: 1, look: PBANK, rough: 4, tread: pal('#d8c4a0', '#a48a6a', '#64503f'), steps: [[5, 8]] }, { on: [[30, 1, 43, 16]], h: 1, look: PBANK, rough: 4, tread: pal('#d8c4a0', '#a48a6a', '#64503f'), steps: [[35, 38]], side: [{ at: 'w', rows: [12, 14], w: 2 }] }];
const PROAD = roads([[0, 222, 90, 222, 10], [80, 236, 190, 244, 9], [180, 196, 250, 226, 9], [240, 184, 420, 196, 10], [410, 194, 480, 220, 9], [470, 216, 704, 222, 9], [120, 150, 136, 230, 6], [128, 366, 144, 380, 10], [136, 240, 146, 380, 6], [584, 230, 594, 330, 6], [548, 124, 560, 222, 8]]);
function plassey(S) {
  const tall = casts(S, PLASSEY); if (S.textures.exists('x_plassey')) return 'x_plassey'; const sl = swell(S.map.width, S.map.height, 56, 14), edge = river(S);
  return land(S, 'x_plassey', { rise: PRISE, tall,
    at(x, y, n, r, m) {
      const s = sl(x, y), e = edge(x, y) + wob(x, y, 5), c = tile(S, x, y);
      if (c === '=') return y % 16 < 0 ? DARKW : DECK(y, x, n, r, m);
      if (e < 0) return surf(priv, PRIV[4], -e + 1, x, y, n, r, m, 0.06); if (e < 7) return e < 1.2 ? PMUD[0] : step(PMUD, 0.2 + n * 0.3 + e * 0.05, x, y);
      if (x > 490 && x < 616 && y > 126 && y < 178) { const q = Math.min(x - 490, 616 - x, y - 126, 178 - y); return q < 2 ? pal('#e4b048')[0] : q < 5 ? PPAV[0] : (Math.abs(((x - 490) % 26) - 13) + Math.abs(((y - 126) % 26) - 13) < 4) ? pal('#e8c060')[0] : step(PPAV, 0.3 + n * 0.4, x, y); }
      const p = PROAD(x, y) + wob(x, y, 8); if (p > 0) { if (noise(x, y * 2, 13, 44) > 0.74) return step(PRIV.slice(2), 0.3 + n * 0.5, x, y); return p < 1.4 ? PMUD[0] : pmud(x, y, n * 0.84 + s, r, m); }
      const g = noise(x, y, 40, 27) * 0.7 + n * 0.2 + s; return g > 0.62 ? pmud(x, y, n * 0.6 + 0.1 + s, r, m) : pgr(x, y, n * 0.8 + 0.06 + s * 1.4, r, m);
    },
    then(t) { scatter(80, 31, (x, y) => PROAD(x, y) > 0 || edge(x, y) < 8 || (x > 484 && x < 620 && y > 120 && y < 190) || tuft(t, x, y, ['#2c5a40', '#4c8056', '#80a866', '#bcd088']), [16, 20, 690, 464]); },
  });
}
const PLASSEY = {
  ground: plassey, folk, art, more: EXTRA, rise: PRISE,
  set: [
    ['x_nawab', 552, 128], ['x_bank', 136, 368], at('x_cannon', 13, 10, 15, 10), at('x_cannon', 13, 18, 15, 18), at('x_cannon', 25, 10, 27, 10, { flip: 1 }), at('x_tentC', 3, 4, 6, 5), at('x_tentA', 8, 3, 10, 4), one('x_flagU', 7, 7), one('x_flagU', 13, 5), at('x_tentB', 11, 4, 12, 4), at('x_tentB', 1, 11, 3, 11), at('x_kegs', 12, 8, 13, 8), at('x_table', 10, 12, 12, 12), one('x_fire', 5, 11), at('x_tentB', 4, 17, 6, 17),
    one('y_mango', 27, 4), one('y_mangoB', 41, 4, {}), one('m_bamboo', 21, 6), ['m_banyan', 40, 300, 2, 17, 3, 18], one('y_mangoB', 20, 19), one('v_banana', 24, 21), one('m_bamboo', 19, 24), one('y_mango', 41, 24), one('y_mango', 2, 26), one('y_mangoB', 13, 26), one('y_mango', 27, 27), one('t_bush', 17, 4), one('w_reeds', 23, 9), one('w_reeds', 25, 18), one('w_reeds', 18, 22),
    one('x_flagN', 29, 9), one('x_flagN', 39, 9), one('x_flagN', 33, 18), at('x_tentG', 29, 19, 31, 19), at('x_tentY', 39, 18, 41, 18), at('x_tentY', 35, 21, 37, 21), at('x_tentG', 31, 23, 33, 23), at('x_tentG', 38, 26, 40, 26), ['c15_elephant', 662, 190, 40, 10, 42, 11], at('x_palanquin', 32, 15, 35, 15), at('y_kettle', 31, 21, 33, 21), at('q_horse', 34, 25, 35, 25), at('q_horse', 30, 26, 31, 26, { flip: 1 }), at('q_barrels', 13, 22, 14, 22), ['v_banana', 72, 366, 3, 22, 4, 22],
    ['y_mango', 14, 88], ['y_mangoB', 694, 98], ['y_mango', 698, 330], ['y_mangoB', 6, 420], ['y_mango', 300, 18], ['m_bamboo', 440, 26], ['y_mangoB', 664, 30], ['v_banana', 690, 200],
  ],
  busy: [['x_sepoy', 212, 128, 0], ['x_redcoat', 104, 142, 1], ['x_sepoy', 252, 316, 1], ['x_sepoy', 212, 316, 0], ['x_nguard', 500, 146, 0], ['x_nguard', 602, 146, 1], ['x_nserv', 518, 124, 0], ['x_bearer', 506, 254, 0], ['x_bearer', 582, 254, 1], ['x_nguard', 526, 326, 1], ['x_bearer', 540, 354, 1]],
  walks: [{ sprite: 'x_redcoat', path: [[14, 7], [18, 7], [18, 8.6]], speed: 13, pause: 2600 }, { sprite: 'x_nguard', path: [[32, 20.2], [40, 20.2]], speed: 14, pause: 2600 }, { sprite: 'x_sepoy', path: [[3, 14], [11, 15]], speed: 13, pause: 3400 }],
  hens: [[90, 384], [100, 392]], smoke: [[88, 160, 0xc8ccd0], [512, 316, 0xc8ccd0]], front: [['t_front', 60, 474, {}], ['v_frontB', 640, 480, { flip: 1 }]],
};

// ------------------------------------------------------------ Calcutta
const CGR = pal('#3a6a4a', '#4e8254', '#6c9c5e', '#96b872', '#c8d694'), CPAVE = pal('#a89c8c', '#beb2a0', '#d2c8b4', '#e4dcca', '#f6f0e0'), CEARTH = pal('#8c6850', '#a68062', '#bc9876', '#d2b28e', '#e6ceac'), CRIV = pal('#4a5c58', '#5c7068', '#748876', '#94a48a', '#bcc6a8', '#f2f4e4');
const cgr = grass(CGR, { flowers: pal('#ffffff', '#f4a0b8', '#f6d050'), rare: 0.984 }), cpave = slab(CPAVE, 18, 10, pal('#94877a')[0], { worn: 1 }), cearth = earth(CEARTH), criv = water(CRIV);
const CRISE = [{ on: [[0, 1, 43, 15]], h: 1, look: masonry(pal('#8a7a6c', '#a89684', '#c4b29c', '#dccdb6', '#f2e6d0')), tread: pal('#fffaee', '#d8cebc', '#988c7c'), steps: [[21, 25], [33, 35], [4, 6]] }, { on: [[15, 1, 28, 7]], h: 1, look: masonry(pal('#94887a', '#b4a896', '#d0c6b2', '#e6deca', '#fbf6e6')), tread: pal('#fffcf2', '#e0d8c8', '#a09484'), steps: [[20, 24]] }];
const CROAD = roads([[0, 222, 704, 222, 12], [336, 130, 384, 352, 11], [112, 128, 128, 222, 9], [592, 96, 608, 110, 10], [570, 196, 582, 222, 9], [630, 100, 640, 214, 8], [500, 100, 640, 108, 7], [490, 104, 498, 214, 8], [60, 148, 250, 156, 8], [330, 320, 660, 336, 12], [540, 240, 552, 330, 8]]);
function calcutta(S) {
  const tall = casts(S, CALCUTTA); if (S.textures.exists('x_calcutta')) return 'x_calcutta'; const sl = swell(S.map.width, S.map.height, 56, 24), edge = shore(S, 22, 19, 21);
  return land(S, 'x_calcutta', { rise: CRISE, tall,
    at(x, y, n, r, m) {
      const s = sl(x, y); if (y >= 352) { if (x >= 304 && x < 352 && y < 432) return pier(x, y, 304, 351, n, r, m); if (y < 368 && x >= 16 && x < 688) return y < 355 ? CPAVE[4] : quay(CPAVE, x, y, n); return surf(criv, CRIV[5], Math.max(0.1, -edge(x, y)), x, y, n, r, m, 0.05); }
      if (y > 268) { const pd = paddy(x, y, 28, 272, 180, 320, n); if (pd) return pd; if (x > 28 && x < 180 && y >= 320 && y < 336) return y < 323 ? CEARTH[4] : y > 333 ? CEARTH[0] : quay(CEARTH, x, y, n); if (y > 342) return cpave(x, y, n, r, m); }
      const p = CROAD(x, y) + wob(x, y, 2); if (p > 0) return p < 1.4 ? CPAVE[0] : y > 200 ? cearth(x, y, n * 0.8 + 0.14 + s, r, m) : cpave(x, y, n * 0.84 + 0.1 + s * 0.6, r, m);
      if (y < 128 && x > 244 && x < 460) return cpave(x, y, n * 0.84 + 0.14, r, m);
      if (y > 268 && x > 330 && y > 300 + wob(x, y, 6)) return cearth(x, y, n * 0.8 + 0.06 + s, r, m);
      return cgr(x, y, n * 0.8 + 0.08 + s * 1.2 + (y > 128 && y < 200 ? (Math.floor(x / 14) % 2 ? 0.07 : -0.05) : 0), r, m);
    },
    then(t) { scatter(46, 31, (x, y) => CROAD(x, y) > 0 || (x > 240 && x < 480) || (x < 186 && y > 264) || tuft(t, x, y, ['#3a6a4a', '#5e9058', '#98b870', '#d0dc98']), [10, 20, 694, 330]); },
  });
}
const CALCUTTA = {
  ground: calcutta, folk, art, more: EXTRA, rise: CRISE, haze: [60, '#e4ece8', 0.3],
  set: [
    ['x_gov', 360, 115], ['x_school', 120, 128], ['x_bungalow', 600, 96], ['x_chapel', 580, 192], at('x_dock', 36, 17, 40, 19), at('x_books', 24, 20, 26, 20), at('k_fountain', 22, 9, 22, 9),
    one('v_plane', 13, 2), one('v_plane', 31, 2), one('k_palm', 41, 8), one('k_palmB', 2, 10), one('y_roseB', 16, 10), one('y_roseB', 28, 10), one('k_palm', 13, 16), one('k_palmB', 30, 16), one('k_palm', 40, 16), one('v_banana', 15, 20),
    ['y_roseB', 286, 160, 17, 9, 18, 9], ['y_roseB', 434, 160, 26, 9, 27, 9], one('x_transit', 8, 15), at('x_palanquin', 30, 9, 33, 9), at('w_stCloth', 1, 11, 3, 11), at('m_bales', 30, 19, 32, 19), at('q_barrels', 17, 20, 18, 20), at('w_bench', 1, 8, 3, 8), one('v_banana', 33, 4),
    ['m_banyan', 24, 88, 1, 4, 1, 5], ['k_palmB', 690, 80], ['k_palm', 696, 170], ['k_palm', 8, 330], ['k_palmB', 698, 340], ['v_plane', 210, 56, 12, 3, 13, 3], ['v_banana', 690, 262],
    ['x_indiaman', 520, 452], ['b5_dhow', 110, 420], ['t_dugout', 222, 398], ['t_dugout', 660, 402], ['b5_dhow', 410, 414],
  ],
  busy: [['x_student', 64, 144, 0], ['x_student', 184, 144, 1], ['x_chain', 160, 254, 1], ['x_sari', 66, 212, 1], ['x_mem', 650, 116, 1], ['x_bale', 490, 336, 1], ['x_clerk', 268, 178, 0], ['x_bearer', 478, 162, 0], ['x_bearer', 548, 226, 1]],
  walks: [{ sprite: 'x_bale', path: [[20, 25], [20, 21], [30, 21]], speed: 15, pause: 2400 }, { sprite: 'x_clerk', path: [[17, 11.8], [27, 11.8]], speed: 12, pause: 3200 }, { sprite: 'x_sari', path: [[3, 13.4], [14, 13.4]], speed: 12, pause: 2800 }],
  hens: [[196, 322], [206, 330]], sways: [], front: [['v_frontB', 60, 476, {}], ['k_palm', 690, 500, { s: 1.4 }]],
};

// ------------------------------------------------------------ Delhi
const DPAVE = pal('#94503c', '#ac644a', '#c27a5a', '#d6946e', '#eab48c'), DDUST = pal('#a87850', '#c09062', '#d4a878', '#e6c296', '#f6deb6'), DGR = pal('#6a7038', '#868a44', '#a4a452', '#c4be6c', '#e2d898'), DMARB = pal('#b0a8a4', '#c8c0ba', '#dcd6ce', '#ece8e0', '#fbf9f2'), DPOOL = pal('#1e5c70', '#2a7486', '#42929c', '#74b6b4', '#c0e4dc');
const dpave = slab(DPAVE, 16, 9, pal('#7e4236')[0], { worn: 1 }), ddust = earth(DDUST), dgr = grass(DGR), dmarb = slab(DMARB, 14, 14, pal('#a49a96')[0]), dpool = water(DPOOL);
const DRISE = [{ on: [[0, 1, 43, 11]], h: 1, look: masonry(pal('#6a3430', '#8a463a', '#a65a46', '#c07458', '#dc9a78')), tread: pal('#f8d8b4', '#d09a74', '#844c3c'), steps: [[6, 8], [20, 26], [34, 37]] }, { on: [[28, 16, 40, 26]], h: 1, look: masonry(pal('#8a7c7c', '#aca09c', '#c8beb8', '#e0d8d0', '#f6f2ea')), tread: pal('#ffffff', '#dcd4cc', '#9a908c'), steps: [[33, 36]], side: [{ at: 'w', rows: [20, 22], w: 2 }] }];
const DROAD = roads([[0, 222, 704, 222, 11], [330, 200, 390, 222, 14], [140, 226, 160, 360, 9], [400, 226, 420, 340, 9], [400, 336, 440, 350, 8], [410, 340, 420, 450, 7], [416, 444, 670, 452, 7]]);
function delhi(S) {
  const tall = casts(S, DELHI); if (S.textures.exists('x_delhi')) return 'x_delhi'; const sl = swell(S.map.width, S.map.height, 56, 33);
  return land(S, 'x_delhi', { rise: DRISE, tall,
    at(x, y, n, r, m) {
      const s = sl(x, y); if (y < 194) { const e = 190 - y; const w = noise(x, y, 26, 7) * 0.6 + n * 0.3; return w > 0.62 && y > 60 ? mix(dpave(x, y, n * 0.8 + 0.1, r, m), DDUST[3], 0.5) : dpave(x, y, n * 0.84 + 0.08 + s * 0.6, r, m); }
      if (x >= 448 && x < 656 && y >= 256 && y < 432) {
        const u = x - 552, v = y - 362, q = Math.max(Math.abs(u) - 40, Math.abs(v) - 32); if (Math.abs(u) < 32 && v > -26 && v < 22) return Math.abs(Math.abs(u) - 31) < 1 || v < -24 ? DPOOL[0] : dpool(x, y, n * 0.9 + 0.1, r, m); if (q < 0) return Math.abs(q + 4) < 1 ? pal('#c85a4a')[0] : dmarb(x, y, n * 0.6 + 0.3, r, m);
        const path = Math.min(Math.abs(u) - 9, Math.abs(v) - 9), rim = Math.min(x - 448, 655 - x, 431 - y); if (path < 0 || rim < 12 || y < 304) return path > -1.5 && path < 0 ? pal('#c85a4a')[0] : dmarb(x, y, n * 0.6 + 0.26, r, m); const bed = Math.min(path, rim - 12); return bed < 2 ? DMARB[1] : hash(x >> 1, y >> 1, 9) > 0.93 ? pal('#f07a3a', '#f8c848', '#e84a6a')[Math.floor(hash(x >> 1, y >> 1, 4) * 3)] : step(pal('#3f7040', '#548a48', '#78a858', '#a4c878'), n * 0.7 + 0.1, x, y);
      }
      const p = DROAD(x, y) + wob(x, y, 6); if (p > 0) return p < 1.4 ? DDUST[0] : ddust(x, y, n * 0.8 + 0.2 + s, r, m);
      const yd = Math.min(x - 30, 330 - x, y - 270, 440 - y) + wob(x, y, 8); if (yd > 0) return ddust(x, y, n * 0.8 + 0.06 + s, r, m);
      const g = noise(x, y, 44, 41) * 0.7 + n * 0.2 + s; return g > 0.44 ? dgr(x, y, n * 0.84 + 0.06 + s, r, m) : ddust(x, y, n * 0.8 + 0.02 + s, r, m);
    },
    then(t) { scatter(56, 31, (x, y) => DROAD(x, y) > 0 || (x > 420 && y > 250 && y < 448) || tuft(t, x, y, ['#7a7838', '#a49a4c', '#ccc070', '#f0e4a0']), [16, 236, 690, 464]); scatter(24, 15, (x, y) => t.R(x % 3 > 1 ? '#f0a030' : '#e8482c', x, y, 2, 1), [300, 124, 420, 180]); },
  });
}
const DELHI = {
  ground: delhi, folk, art, more: EXTRA, rise: DRISE, haze: [70, '#fbd8b0', 0.32],
  set: [
    ['x_fort', 360, 118], ['x_havA', 112, 96, 4, 2, 9, 5], ['x_havB', 592, 92, 34, 2, 39, 4], ['x_barracks', 152, 352], ['x_marble', 552, 294, 31, 16, 37, 17, { fade: 1 }], one('x_pole', 3, 11), one('x_pole', 14, 11), one('x_pole', 30, 11), one('x_pole', 41, 11), ['x_wire176', 144, 148, undefined, 0, 0, 0, { zy: 1e5 }], ['x_wire256', 360, 148, undefined, 0, 0, 0, { zy: 1e5 }], ['x_wire176', 576, 148, undefined, 0, 0, 0, { zy: 1e5 }],
    at('x_rifles', 15, 22, 17, 22), at('x_cannon', 21, 25, 23, 25), one('x_flagN', 18, 19), at('x_bell', 3, 25, 5, 25), at('x_bell', 14, 25, 16, 25), at('x_kegs', 18, 23, 19, 23), one('x_fire', 9, 26), one('x_fire', 32, 9), one('x_fire', 40, 9), one('v_mortar', 36, 9),
    one('k_palmB', 2, 3), one('v_plane', 11, 3), one('v_plane', 33, 3), one('k_palm', 41, 3), one('y_mango', 25, 17), one('k_palmB', 26, 26), one('y_cyp', 29, 17), one('y_cyp', 40, 17), one('y_cypB', 29, 26), one('y_cypB', 40, 26), one('y_roseB', 31, 22), one('y_roseB', 38, 22),
    at('w_stSpice', 10, 9, 12, 9), at('y_stPots', 3, 8, 5, 8), at('w_stCloth', 27, 8, 29, 8), at('x_loom', 38, 11, 40, 11), at('w_jars', 16, 8, 17, 8), ['y_lotus', 552, 372, undefined, 0, 0, 0, { flat: 1 }], at('y_peacock', 38, 25, 39, 25), ['y_mango', 6, 300], ['y_mangoB', 696, 300], ['y_thorn', 380, 452, 23, 27, 24, 27], ['y_thorn', 8, 440], ['y_mango', 326, 330, 20, 20, 20, 20], ['y_mangoB', 698, 440],
  ],
  busy: [['x_rebel', 246, 318, 1], ['x_rebel', 96, 384, 0], ['x_rebel', 200, 398, 0], ['x_shop', 184, 140, 0], ['x_veil', 206, 178, 1], ['x_veil', 440, 146, 1], ['x_page', 494, 330, 0], ['x_page', 610, 330, 1], ['x_dkid', 84, 158, 0], ['x_rebel', 320, 134, 0], ['x_rebel', 400, 134, 1]],
  walks: [{ sprite: 'x_rebel', path: [[5, 23.4], [13, 23.4]], speed: 14, pause: 2400 }, { sprite: 'x_veil', path: [[9, 10.4], [18, 10.4]], speed: 12, pause: 3000 }, { sprite: 'x_shop', path: [[28, 13.6], [38, 13.6]], speed: 13, pause: 3000 }],
  hens: [[60, 366], [72, 372]], smoke: [[520, 134, 0x6a5a5c], [648, 134, 0x6a5a5c], [152, 408, 0xd8d0c8]], front: [['y_thorn', 60, 478, { s: 1.6 }], ['k_palm', 680, 500, { s: 1.4 }]],
};

// ------------------------------------------------------------ Natal
const NGR = pal('#8a7434', '#a88e40', '#c4aa52', '#dcc674', '#f2e2a4'), NGREEN = pal('#5a7038', '#748a42', '#94a452', '#b8c070', '#dcdc9c'), NRED = pal('#8e4a34', '#a85e40', '#c07850', '#d6966a', '#eab88c'), NRIV = pal('#2c5c6c', '#3a7480', '#549294', '#84b4a8', '#bcd8c4', '#f4fcf0');
const ngr = grass(NGR), ngreen = grass(NGREEN, { flowers: pal('#f07a4a', '#ffffff', '#f6d050'), rare: 0.985 }), nred = earth(NRED), nriv = water(NRIV);
const NSKY = [pal('#8498c0', '#94a8c8', '#a8bad0'), pal('#6a86a4', '#7c98ac', '#94acb4'), pal('#8a9870', '#a0a878', '#bab888')], NBANK = bank(pal('#6a4234', '#84543e', '#a06c4c', '#ba8a62', '#d4ac82'));
const NRISE = [{ on: [[0, 2, 20, 11]], h: 1, look: NBANK, rough: 4, tread: pal('#f0d8b0', '#c49a70', '#7a5440'), steps: [[5, 8], [13, 16]] }, { on: [[29, 2, 43, 8]], h: 1, look: NBANK, rough: 4, tread: pal('#f0d8b0', '#c49a70', '#7a5440'), steps: [[34, 36]] }]; NRISE.sky = 32;
const NROAD = roads([[0, 222, 120, 222, 11], [110, 200, 330, 212, 9], [320, 210, 430, 222, 9], [420, 216, 470, 246, 9], [460, 244, 600, 248, 9], [590, 220, 704, 226, 10], [556, 110, 574, 246, 7], [96, 100, 104, 214, 6], [100, 160, 220, 170, 7], [170, 340, 230, 372, 7], [200, 220, 212, 350, 6]]);
function natal(S) {
  const tall = casts(S, NATAL); if (S.textures.exists('x_natal')) return 'x_natal'; const W = S.map.width, sl = swell(W, S.map.height, 60, 43), edge = river(S), R = ridges(W, 6, 9, 10, 51).map((a, k) => k ? a : a.map((v, x) => 4 + Math.floor(noise(x, 3, 34, 8) * 5) * 3));
  return land(S, 'x_natal', { rise: NRISE, tall,
    at(x, y, n, r, m) {
      if (y < 32) return hills(R, NSKY, pal('#cfe0ec', '#f4ead0'), x, y, n, 32); const s = sl(x, y), e = edge(x, y) + wob(x, y, 4.5), c = tile(S, x, y);
      if (c === '=' && y > 190 && y < 256) return DECK(y, x, n, r, m); if (c === '=' && e < 4) { const a = hash(Math.floor(x / 9), Math.floor(y / 7), 4); if ((x % 9) > 1 && (y % 7) > 1 && a > 0.1) return step(pal('#8a8a8c', '#a8a8a4', '#c8c6bc'), 0.3 + a * 0.6, x, y); }
      if (e < 0) return surf(nriv, NRIV[5], -e + 0.4, x, y, n, r, m); if (e < 5) return e < 1.2 ? NRED[0] : step(NRED, 0.5 + n * 0.4, x, y);
      const p = NROAD(x, y) + wob(x, y, 7); if (p > 0) return p < 1.4 ? NRED[0] : nred(x, y, n * 0.84 + 0.08 + s, r, m);
      const yd = 1 - Math.hypot((x - 160) / 118, (y - 116) / 48) + wob(x, y, 0.1) * 0.6; if (yd > 0 && y < 192) return nred(x, y, n * 0.7 + 0.2 + s, r, m);
      const g = e < 40 ? 0.5 * (1 - e / 40) : 0, q = noise(x, y, 46, 51) * 0.7 + n * 0.14 + g + s; return q > 0.6 ? ngreen(x, y, n * 0.8 + 0.1 + s, r, m) : ngr(x, y, n * 0.8 + 0.08 + s * 1.3, r, m);
    },
    then(t) { scatter(110, 31, (x, y) => NROAD(x, y) > 0 || edge(x, y) < 7 || Math.hypot((x - 160) / 122, (y - 116) / 52) < 1 || tuft(t, x, y, ['#8a7434', '#b89c48', '#dcc674', '#fbf0b8']), [12, 40, 692, 464]); },
  });
}
const NATAL = {
  ground: natal, folk, art, more: EXTRA, rise: NRISE, haze: [64, '#e8ecec', 0.36], after: far(2),
  set: [
    ['x_hutA', 104, 96], ['x_hutB', 184, 80], ['x_hutC', 136, 160], ['x_shields', 72, 176], ['q_cow', 254, 94], ['q_cow', 284, 98, undefined, 0, 0, 0, { flip: 1 }], ['q_cow', 292, 160], ['q_cow', 322, 152, 19, 8, 20, 8], at('x_thorns', 14, 3, 17, 3), at('x_thorns', 15, 7, 18, 7), one('v_mortar', 4, 7), at('w_jars', 1, 5, 2, 5),
    ['x_farm', 568, 112], ['x_thorns', 528, 144], ['x_thorns', 608, 144], one('x_pole', 27, 11), one('x_pole', 40, 11), ['x_wire208', 544, 148, undefined, 0, 0, 0, { zy: 1e5 }], one('x_flagU', 40, 5), ['x_wagon', 168, 352], ['x_wagon', 264, 416], at('q_cow', 5, 20, 6, 20, { flip: 1 }), at('q_cow', 3, 24, 4, 24), at('q_cow', 10, 26, 11, 26), at('q_cow', 12, 27, 13, 27, { flip: 1 }), at('x_cannon', 30, 21, 32, 21), at('x_wash', 40, 7, 42, 7),
    at('x_bell', 34, 20, 36, 20), at('x_bell', 38, 23, 40, 23), at('x_bell', 32, 25, 34, 25), at('x_bell', 37, 17, 39, 17), at('x_kegs', 36, 24, 37, 24), one('x_fire', 36, 22), one('x_fire', 11, 23), at('x_sieve', 18, 18, 20, 18), at('q_barrels', 30, 5, 31, 5),
    one('c7_shrub', 29, 3), one('c7_shrub', 14, 11), one('z_rock', 37, 16), one('z_rocks', 4, 22), one('c7_shrub', 20, 27), one('z_rock', 22, 4), one('s_acacia', 25, 8), one('z_rock', 23, 10), one('s_acacia', 2, 16), one('z_rock', 41, 17), one('z_rock', 21, 19), one('z_euph', 5, 26), one('s_acacia', 28, 26), one('z_euph', 1, 9), ['s_acacia', 690, 90], ['s_acacia', 8, 380], ['z_euph', 694, 290], ['s_acacia', 696, 420], ['z_euph', 6, 118], ['z_rocks', 560, 456, 34, 27, 35, 27],
  ],
  busy: [['x_zulu', 218, 178, 1], ['x_zulu', 172, 180, 0], ['x_zwoman', 82, 128, 1], ['x_zkid', 154, 106, 0], ['x_zkid', 176, 110, 1], ['x_boerw', 636, 126, 0], ['x_boerm', 232, 362, 0], ['x_boerw', 158, 392, 1], ['x_tommy', 474, 354, 0], ['x_tommy', 574, 364, 1], ['x_tommy', 636, 394, 0]],
  walks: [{ sprite: 'x_zulu', path: [[2, 11], [12, 11]], speed: 14, pause: 2600 }, { sprite: 'x_tommy', path: [[33, 18.6], [40, 18.6]], speed: 14, pause: 2400 }, { sprite: 'x_boerm', path: [[4, 17.6], [13, 17.6]], speed: 12, pause: 3000 }],
  hens: [[516, 126], [530, 122], [106, 132]], smoke: [[664, 28, 0xe0dcd4], [186, 368, 0xe0dcd4], [586, 350, 0xe0dcd4]], front: [['z_euph', 40, 474, { s: 1.5 }], ['s_acacia', 660, 486, { s: 1.4 }]],
};

// ------------------------------------------------------------ Honolulu
const HGR = pal('#1f6e48', '#2f8a4e', '#4caa54', '#84c862', '#c8e884'), HSAND = pal('#d0ac7c', '#e2c496', '#f0dab0', '#faeccc', '#fffae6'), HSEA = pal('#0a6a90', '#1088a4', '#22a8b4', '#5cccc4', '#a8ecd8', '#ffffff'), HDEEP = pal('#0a4a7a', '#105e90', '#1a78a4', '#3898b8', '#80c8d0', '#f0fcfa'), HRED = pal('#7a3a30', '#944a38', '#ae6248', '#c87e5c', '#e0a27c'), HPATH = pal('#b89a78', '#ccb08c', '#dec6a2', '#eedab8', '#fbeed2');
const hgr = grass(HGR, { flowers: pal('#ffffff', '#f8d048', '#f06a7a'), rare: 0.98 }), hsand = earth(HSAND), hsea = water(HSEA), hdeep = water(HDEEP), hred = earth(HRED), hpath = earth(HPATH);
const HSKY = [pal('#4a8a8a', '#5c9c90', '#78b09a'), pal('#2f7a5c', '#408c60', '#5ca068'), pal('#2a7048', '#3c864e', '#589e58')];
const HRISE = [{ on: [[0, 2, 27, 11]], h: 1, look: masonry(pal('#3a3440', '#524a54', '#6a626a', '#86807f', '#a8a298')), tread: pal('#f4ecd8', '#c8bca4', '#80766c'), steps: [[5, 8], [20, 24]] }, { on: [[31, 2, 43, 10]], h: 1, look: bank(pal('#5a2c2a', '#743c32', '#90503e', '#aa6a4e', '#c48a68')), rough: 3, tread: pal('#f0d0a8', '#c08a64', '#74443a'), steps: [[33, 35]] }]; HRISE.sky = 32;
const HROAD = roads([[0, 222, 170, 222, 11], [160, 226, 300, 240, 9], [270, 246, 390, 252, 10], [380, 216, 560, 226, 9], [552, 190, 562, 226, 8], [550, 222, 690, 234, 8], [348, 126, 372, 250, 11], [108, 126, 120, 222, 9], [580, 232, 590, 350, 9], [214, 240, 230, 340, 8]]);
function honolulu(S) {
  const tall = casts(S, HONOLULU); if (S.textures.exists('x_honolulu')) return 'x_honolulu'; const W = S.map.width, sl = swell(W, S.map.height, 56, 53), edge = shore(S, 22, 13, 15), R = ridges(W, 2, 9, 12, 61);
  const ditch = (x, y) => y < 200 ? 3 - Math.abs(x - 474 - wob(y, 3, 3)) : 3 + Math.min(8, (y - 200) * 0.07) - Math.abs(x - 474 + Math.min(14, (y - 200) * 0.3) - wob(y, 3, 6));
  return land(S, 'x_honolulu', { rise: HRISE, tall,
    at(x, y, n, r, m) {
      if (y < 32) { const c = hills(R, HSKY, pal('#bfe4f0', '#e8f6ee'), x, y, n, 32); return y > R[0][x] && noise(x * 3, y * 0.5, 9, 4) > 0.66 ? mix(c, HGR[0], 0.4) : c; } const s = sl(x, y);
      if (x >= 208 && x < 256 && y >= 350 && y < 432) return pier(x, y, 208, 255, n, r, m);
      const e = edge(x, y) + (x > 190 && x < 270 ? 0 : wob(x, y, 5)); if (e < 0) return surf(y + wob(y, x, 14) + noise(x, y, 40, 9) * 26 > 412 ? hdeep : hsea, HSEA[5], -e, x, y, n, r, m);
      const d = ditch(x, y); if (d > 0 && y < 372) { if (tile(S, x, y) === '=' && y > 190 && y < 250) return DECK(y, x, n, r, m); return d < 1 ? HSEA[0] : hsea(x, y, n, r, m); } if (d > -2.5 && y < 330) return step(pal('#524a54', '#7a7278', '#a8a298'), n, x, y);
      if (y > 316 + wob(x, y, 6)) return e < 6 ? step(HSAND, 0.34 + n * 0.2, x, y) : hsand(x, y, n * 0.8 + 0.16 + s, r, m);
      if (x > 496 && y < 178) { const f = y % 9; return f < 2 ? HRED[0] : hred(x, y, n * 0.8 + (f > 5 ? 0.2 : 0.04) + s, r, m); }
      const p = HROAD(x, y) + wob(x, y, 4); if (p > 0) return p < 1.4 ? HPATH[0] : hpath(x, y, n * 0.8 + 0.14 + s, r, m);
      return hgr(x, y, n * 0.8 + 0.08 + s * 1.3, r, m);
    },
    then(t) { scatter(60, 31, (x, y) => HROAD(x, y) > 0 || x > 440 || tuft(t, x, y, ['#2a7a4a', '#4caa54', '#90d068', '#d8f090']), [10, 50, 694, 312]); scatter(50, 32, (x, y) => t.R(x % 3 > 1 ? '#f8d048' : '#f8a0b0', x, y, 2, 1), [40, 128, 420, 180]); },
  });
}
const HONOLULU = {
  ground: honolulu, folk, art, more: EXTRA, rise: HRISE, haze: [56, '#e0f4ee', 0.3], after: far(2),
  set: [
    ['x_palace', 360, 130], ['x_mission', 120, 128], ['x_mill', 586, 320], at('x_haleA', 6, 15, 9, 16), at('x_haleB', 14, 17, 16, 18), at('x_store', 22, 17, 26, 18), ...[[33, 3], [33, 4], [38, 3], [38, 4], [33, 8], [33, 9], [38, 8], [38, 9]].map(([c, r]) => ['x_cane', c * 16 + 8 + (r % 2) * 4 - 2, r * 16 + 15]),
    one('k_palm', 13, 3), one('v_banana', 30, 4), one('t_bush', 3, 10), one('k_palm', 41, 16), one('v_banana', 12, 17), one('k_palmB', 28, 17), one('k_palm', 20, 18), one('k_palmB', 7, 21), one('k_palm', 31, 21), ['y_roseB', 280, 194, 16, 11, 16, 11], one('y_roseB', 28, 11), one('k_palm', 1, 7), one('k_palmB', 14, 7),
    at('x_cut', 30, 19, 32, 19), at('x_cut', 40, 6, 42, 6), at('x_canoe', 1, 21, 5, 21), at('x_net', 9, 20, 11, 20), at('w_jars', 10, 16, 11, 16), ['k_palm', 8, 184], ['v_banana', 698, 260], ['k_palmB', 694, 330], ['k_palm', 8, 300], ['v_banana', 690, 190], one('t_bush', 25, 14), one('q_bush', 40, 14),
    ['x_steamer', 408, 466], ['x_canoe', 100, 416], ['b5_dhow', 620, 420], ['x_canoe', 560, 444],
  ],
  busy: [['x_cutter', 556, 74, 0], ['x_cutterB', 566, 152, 1], ['x_cutterB', 650, 124, 1], ['x_muu', 220, 262, 1], ['x_muuB', 290, 180, 1], ['x_hkid', 158, 290, 0], ['x_hkid', 270, 306, 1], ['x_hfisher', 206, 342, 1], ['x_docker', 446, 330, 1], ['x_muu', 60, 152, 0]],
  walks: [{ sprite: 'x_docker', path: [[14, 25], [14, 21.6], [22, 20.4]], speed: 15, pause: 2400 }, { sprite: 'x_cutter', path: [[34, 12.6], [38, 13.6], [38, 20.6]], speed: 14, pause: 2800 }, { sprite: 'x_muuB', path: [[10, 13.4], [19, 14.4]], speed: 11, pause: 3200 }],
  hens: [[84, 290], [94, 296]], smoke: [[628, 206, 0xb8b0b0], [418, 372, 0x9a96a0]], front: [['w_frontJ', 60, 476, {}], ['k_palm', 690, 500, { s: 1.4 }]],
};

export const WORLDS = { batavia: BATAVIA, plassey: PLASSEY, calcutta: CALCUTTA, delhi: DELHI, natal: NATAL, honolulu: HONOLULU };
export { some, at, one, casts, roads, tile, surf, shore, river, DECK, pier, far, quay };   // shared with chapter 22

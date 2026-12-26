// The six ports of chapter 2, around the year 1200. Each has its own light, ground, height and daily life.
//   Zenj            a white coral town on a terrace above a turquoise lagoon, green bush behind it
//   Hangzhou        grey roofs and willows by a jade canal, the examination hall up on its platform
//   Baghdad         golden brick and turquoise domes over the Tigris, rugs hung out along the square
//   Sind            red earth, cotton in bloom, a temple and a mosque that face each other across the road
//   Constantinople  three walls, one great dome, marble streets going down to the Golden Horn
//   Mali            red clay town on the edge of the Sahara, camels resting below it
import { land, pal, slab, cobble, earth, grass, planks, water, furrow, mix, noise, step, castersOf, shoreMap } from '../../core/terrain.js';
import { masonry, bank } from '../../core/height.js';
import { swell, wob, ridges, hills, scatter, tuft } from '../ch3/worlds.js';
import { GOODS as STEPPE } from '../ch3/goods.js';
import { GOODS as EAST } from '../ch4/goods.js';
import { GOODS as TRADE } from '../ch5/goods.js';
import { GOODS as KNIGHTS } from '../ch6/goods.js';
import { GOODS as SAHEL } from '../ch7/goods.js';
import { BUILDINGS as SAHELB } from '../ch7/buildings.js';
import { BUILDINGS as EASTB } from '../ch4/buildings.js';
import { GOODS as SPICE } from '../ch10/goods.js';
import { GOODS as SHAH } from '../ch15/goods.js';
import { FOLK, GOODS } from './goods.js';
import { BUILDINGS } from './buildings.js';

const some = (from, ...k) => Object.fromEntries(k.flatMap(n => { if (!from[n]) throw new Error('no picture ' + n); return from[n + '_w'] ? [[n, from[n]], [n + '_w', from[n + '_w']]] : [[n, from[n]]]; }));
const art = {
  ...GOODS, ...BUILDINGS, ...some(STEPPE, 'm_camel', 'm_bales', 'm_saddles', 'm_rock', 'm_willow', 'm_front'), ...some(EAST, 'v_pineB', 'v_cherry', 'v_cherryB', 'v_plane', 'v_buffalo', 'v_duck', 'v_notes', 'v_banana', 'v_frontB'), ...some(EASTB, 'v_junk'),
  ...some(TRADE, 'w_dhow', 'w_dhowR', 'b5_dhow', 'w_jars', 'w_grain', 'w_chests', 'w_bull', 'w_astro', 'w_leaves', 'w_reeds', 'w_bench', 'w_stSpice', 'w_stFruit'), ...some(KNIGHTS, 'q_barrels', 'q_net', 'q_furs', 'q_galley'),
  ...some(SAHEL, 't_dugout', 't_fish', 't_bush', 't_front', 'c7_bigtree', 'c7_saltslabs', 'c7_goldpile', 'c7_shrub', 's_acacia', 's_tent', 'v_mortar', 'v_drum'), ...some(SAHELB, 'c7_well'), ...some(SPICE, 'm_banyan'), ...some(SHAH, 'y_cyp', 'y_lotus', 'y_orange', 'y_marig', 'y_cushions', 'l_olive' in SHAH ? 'l_olive' : 'y_plane'),
};
const folk = { ...FOLK };
const EXTRA = ['k_palm', 'k_palmB', 'k_goat', 'k_fountain', 'k_lamp'];
const at = (k, c0, r0, c1, r1, o) => [k, (c0 + c1 + 1) * 8, (r1 + 1) * 16, c0, r0, c1, r1, o || {}];
const casts = (S, w) => castersOf(S, [], w.set.filter(s => !(s[7] && s[7].flat) && !/dhow|junk|galley|canalboat|quffa|duck|lotus|cotton|cwalls|dugout|bush|shrub/.test(s[0])));
// How far inside the nearest road a spot is. seg: [x0, y0, x1, y1, half width]
const roads = segs => (x, y) => { let best = -99; for (const [x0, y0, x1, y1, w] of segs) { const dx = Math.max(x0 - x, 0, x - x1), dy = Math.max(y0 - y, 0, y - y1), d = w - (dx && dy ? Math.hypot(dx, dy) : dx + dy); if (d > best) best = d; } return best; };
const fine = (x, y) => noise(x, y, 5, 19);
// Water against a shore. d: distance out from land. F: foam.
const surf = (sea, F, d, x, y, n, r, m, calm = 0) => { if (d < 2 + n * 2) return F; const k = 8 + noise(x, y, 12, 61) * 5; if (d > k && d < k + 1.3 && fine(x, y) > 0.35) return F; return sea(x, y, Math.max(0, n * 0.86 + (d < 16 ? 0.16 * (1 - d / 16) : 0) - calm), r, m); };
const tile8 = (x, y) => { const a = ((x % 16) + 16) % 16 - 7.5, b = ((y % 16) + 16) % 16 - 7.5; return Math.min((Math.abs(a) + Math.abs(b)) / 1.41, Math.max(Math.abs(a), Math.abs(b))); };
// The shore as if the pier were not there, so the water runs under it.
const shore = (S, r0, c0, c1) => shoreMap({ ...S, rows: S.rows.map((r, y) => y < r0 ? r : [...r].map((ch, x) => (x >= c0 && x <= c1 ? '~' : ch)).join('')), map: S.map }, '~');
const DECK = planks(pal('#543c30', '#74543e', '#947052', '#b28e68', '#ceb084'), 7, true), DARKW = pal('#3a2a28')[0];
const pier = (x, y, x0, x1, n, r, m) => (x - x0 < 2 || x1 - x < 2 ? DARKW : DECK(x, y, n, r, m));
// Hills painted along the very top of the map are far away, so nobody walks on them.
const far = rows => S => { for (let r = 0; r < rows; r++) for (let c = 0; c < S.map.cols; c++) S.solid.add(c + ',' + r); };

// ------------------------------------------------------------ Zenj
const ZSAND = pal('#c49a70', '#dcb88c', '#ecd0a6', '#f6e2c0', '#fff4dc'), ZEARTH = pal('#a86a48', '#c0845c', '#d49e74', '#e6ba92', '#f4d6b2'), ZPAVE = pal('#a89886', '#c4b4a0', '#dccdb8', '#eee2ce', '#fdf6e6'), ZGRASS = pal('#3a6e3c', '#528a46', '#74a052', '#9aba66', '#c8d48c'), ZSEA = pal('#0e6a84', '#14829a', '#24a0ae', '#54c0be', '#a0e4d2', '#fcfffa'), ZDEEP = pal('#0c4c74', '#125e88', '#1c7698', '#3a96ac', '#7cc4c8', '#f0faf6');
const zsand = earth(ZSAND), zearth = earth(ZEARTH), zpave = cobble(ZPAVE, pal('#8e7c6e')[0], 8), zgrass = grass(ZGRASS, { flowers: pal('#ffffff', '#f07a5a', '#f6c840'), rare: 0.985 }), zsea = water(ZSEA), zdeep = water(ZDEEP);
const CORALW = masonry(pal('#8a7464', '#ac9580', '#cab49c', '#e2cfb6', '#f8ead4')), ZBANK = bank(pal('#7a4a34', '#96603f', '#b07a50', '#c89868', '#e0b888'));
const ZRISE = [{ on: [[0, 0, 39, 17]], h: 1, look: CORALW, tread: pal('#fffaec', '#d8c8b0', '#94806e'), steps: [[7, 10], [17, 23], [30, 32]] }, { on: [[0, 0, 11, 1]], h: 1, look: ZBANK, rough: 3 }, { on: [[28, 0, 39, 1]], h: 1, look: ZBANK, rough: 3 }];
const ZROAD = roads([[40, 152, 600, 152, 11], [312, 152, 332, 288, 17], [160, 248, 490, 248, 9], [112, 152, 124, 288, 9], [232, 146, 408, 172, 8], [500, 152, 508, 288, 8]]);
function zenj(S) {
  const tall = casts(S, ZENJ); if (S.textures.exists('g2_zenj')) return 'g2_zenj'; const sl = swell(S.map.width, S.map.height, 56, 5), edge = shore(S, 20, 19, 24);
  return land(S, 'g2_zenj', { rise: ZRISE, tall,
    at(x, y, n, r, m) {
      const s = sl(x, y);
      if (y > 312) { if (x >= 304 && x < 336 && y > 312) return pier(x, y, 304, 335, n, r, m); if (y >= 368 && y < 384 && x >= 336 && x < 400) return y > 381 || x > 397 ? DARKW : DECK(x, y, n, r, m); }
      const e = edge(x, y) + (x > 290 && x < 410 && y > 326 ? 0 : wob(x, y, 5)); if (e < 0) { const deep = y + wob(y, x, 14) + noise(x, y, 40, 9) * 30 > 392; return surf(deep ? zdeep : zsea, ZSEA[5], -e, x, y, n, r, m); }
      if (y > 286) return e < 7 ? step(ZSAND, 0.36 + n * 0.2, x, y) : zsand(x, y, n * 0.8 + 0.14 + s, r, m);
      const p = ZROAD(x, y) + wob(x, y, 8); if (p > 0) return p < 1.4 ? ZPAVE[0] : zpave(x, y, n * 0.8 + 0.12 + s * 0.6, r, m);
      const g = m * 0.7 + noise(x, y, 46, 23) * 0.6 + s + (y < 60 ? 0.35 : 0) - (p > -10 ? 0.16 : 0) + n * 0.1; return g > 0.72 ? (g < 0.735 ? ZGRASS[0] : zgrass(x, y, n * 0.84 + 0.06 + s, r, m)) : y > 270 + wob(x, y, 8) ? zsand(x, y, n * 0.8 + 0.1, r, m) : zearth(x, y, n * 0.84 + 0.08 + s, r, m);
    },
    then(t) { scatter(46, 31, (x, y) => ZROAD(x, y) > 0 || tuft(t, x, y, ['#3a6e3c', '#62944a', '#94b85c', '#d0dc88']), [20, 20, 620, 280]); scatter(30, 12, (x, y) => { t.R('#c8987a', x, y, 3, 2); t.R('#fff8e8', x, y, 2, 1); }, [20, 306, 620, 318]); },
  });
}
const ZENJ = {
  ground: zenj, folk, art, more: EXTRA, rise: ZRISE, haze: [70, '#dff4ee', 0.34],
  set: [
    ['g2_zmosque', 320, 144], ['g2_zA', 88, 128], ['g2_zruler', 528, 128], ['g2_zclay', 80, 240], ['g2_zivory', 184, 208], ['g2_zschool', 552, 240],
    at('g2_sIvory', 14, 11, 16, 11), at('g2_sBowls', 20, 11, 22, 11), at('g2_sGems', 26, 11, 28, 11), at('w_chests', 29, 14, 30, 14),
    ['c7_bigtree', 36, 34], ['k_palm', 90, 34], ['k_palmB', 140, 30], ['k_palm', 186, 36], ['t_bush', 118, 38], ['t_bush', 164, 40], ['t_bush', 66, 40], ['k_palmB', 470, 34], ['k_palm', 512, 30], ['c7_bigtree', 590, 36], ['k_palm', 550, 38], ['t_bush', 490, 40], ['t_bush', 536, 42], ['t_bush', 460, 42],
    ['k_palm', 40, 144, 2, 8, 2, 8], ['k_palmB', 600, 144, 37, 8, 37, 8], at('g2_tusks', 13, 16, 15, 16), ['v_banana', 24, 270, 1, 16, 1, 16], at('t_bush', 9, 14, 10, 14), at('v_mortar', 4, 16, 5, 16), ['v_banana', 456, 100, 28, 5, 28, 5],
    ['k_palm', 256, 314, 15, 19, 15, 19], ['k_palmB', 470, 316, 29, 19, 29, 19], at('g2_boat', 2, 19, 6, 19), at('t_fish', 24, 19, 26, 19), at('m_bales', 34, 19, 36, 19),
    ['w_dhow', 244, 400], ['w_dhowR', 468, 372], ['b5_dhow', 584, 396], ['t_dugout', 80, 372],
  ],
  busy: [['g2_zwoman', 90, 266, 1], ['g2_zarab', 212, 262, 0], ['g2_zfisher', 432, 318, 1], ['g2_zwomanB', 462, 210, 1], ['g2_zfisher', 126, 318, 1], ['g2_zkid', 546, 254, 0], ['g2_zkid', 578, 256, 1]],
  walks: [{ sprite: 'g2_zporter', path: [[8, 9.6], [8, 16.5], [16, 16.8]], speed: 15, pause: 2400 }, { sprite: 'g2_zwomanB', path: [[31, 9.8], [31, 19.2], [33, 19.4]], speed: 12, pause: 3200 }],
  hens: [[110, 262], [122, 270], [100, 276]], smoke: [[104, 164, 0xe8e0d8]], front: [['t_front', 60, 474, {}], ['k_palm', 610, 490, { s: 1.4 }]],
};

// ------------------------------------------------------------ Hangzhou
const HSTONE = pal('#6e7880', '#87929a', '#a2acb0', '#bcc6c4', '#dce2da'), HMOSS = pal('#3a6450', '#4e7c58', '#6a9864', '#90b478', '#c0d49c'), HEARTH = pal('#8a7a68', '#a4937c', '#bcab90', '#d2c2a4', '#e8dcc0'), JADE = pal('#1c5e5c', '#26726c', '#36887c', '#58a490', '#96ccb0', '#eefaf0'), HMARB = pal('#98a0a4', '#b0b8b8', '#c8cec8', '#dee2d8', '#f6f6ea'), HSKY = [pal('#a0b8c4', '#aec4cc', '#c0d2d4'), pal('#7e9ea8', '#8eacb2', '#a2bcbc'), pal('#5a8480', '#6c948a', '#82a698')];
const hstone = slab(HSTONE, 16, 9, pal('#5c666e')[0], { worn: 1 }), hmoss = grass(HMOSS, { flowers: pal('#ffffff', '#f4a0b8'), rare: 0.985 }), hearth = earth(HEARTH), jade = water(JADE), hmarb = slab(HMARB, 14, 14, pal('#8a9296')[0], { worn: 1 }), HWALL = masonry(pal('#5c666e', '#78848a', '#96a0a2', '#b4bcb8', '#d6dad0'));
const HRISE = [{ on: [[11, 3, 28, 8]], h: 1, look: HWALL, tread: pal('#f8f8ec', '#bcc6c4', '#6e7880'), steps: [[16, 23]] }];
const HROAD = roads([[30, 144, 620, 144, 9], [300, 140, 340, 320, 14], [30, 248, 610, 248, 11], [170, 172, 470, 200, 14], [64, 136, 96, 250, 8], [544, 136, 576, 250, 8]]);
function hangzhou(S) {
  const tall = casts(S, HANGZHOU); if (S.textures.exists('g2_hangzhou')) return 'g2_hangzhou'; const W = S.map.width, sl = swell(W, S.map.height, 56, 6), R = ridges(W, 5, 8, 9, 37), edge = shoreMap(S, '~');
  return land(S, 'g2_hangzhou', { rise: HRISE, tall,
    at(x, y, n, r, m) {
      if (y < 32) return hills(R, HSKY, pal('#dce8ec', '#f2ece0'), x, y, n, 32); const s = sl(x, y), quay = x > 280 && x < 360, e = edge(x, y) + (quay ? 0 : wob(x, y, 2.4));
      if (quay && y > 304 && e > 0) return e < 2 ? HSTONE[0] : e < 6 ? step(HSTONE, 0.86 - n * 0.2, x, y) : hstone(x, y, n * 0.8 + 0.12, r, m);
      if (e < 0) { if (edge(x, y - 9) > 0 && !quay) return (y % 5 === 0 || (x + (y / 5 | 0) * 6) % 13 === 0) ? HSTONE[0] : step(HSTONE, 0.34 + n * 0.3, x, y); return surf(jade, JADE[4], -e, x, y, n, r, m, 0.12); }
      if (e < 7) return e < 1.5 ? HSTONE[0] : step(HSTONE, (Math.floor(x + wob(y, x, 2)) % 24 < 1) ? 0.1 : 0.72 - n * 0.24, x, y);
      if (y < 144 && y > 92 + wob(x, y, 7) && x >= 176 && x < 464) return hmarb(x, y, n * 0.8 + 0.12, r, m);
      const p = HROAD(x, y) + wob(x, y, 1.6); if (p > 0) return p < 1.2 ? HSTONE[0] : hstone(x, y, n * 0.84 + 0.06 + s * 0.6, r, m);
      const g = m * 0.7 + noise(x, y, 44, 27) * 0.6 + s + n * 0.1; return g > 0.56 ? hmoss(x, y, n * 0.84 + 0.06 + s, r, m) : hearth(x, y, n * 0.8 + 0.1 + s, r, m);
    },
    then(t) { scatter(50, 31, (x, y) => HROAD(x, y) > 0 || tuft(t, x, y, ['#3a6450', '#5e8c5e', '#8cb478', '#c4d89c']), [10, 140, 630, 296]); scatter(90, 45, (x, y) => t.R(x % 2 > 1 ? '#f8c8d4' : '#fce8ec', x, y, 2, 1), [380, 130, 620, 330]); scatter(40, 46, (x, y) => t.R('#f8c8d4', x, y, 2, 1), [20, 130, 200, 300]); },
  });
}
const HANGZHOU = {
  ground: hangzhou, folk, art, more: EXTRA, rise: HRISE, haze: [80, '#e8f0f0', 0.44], after: far(2),
  set: [
    ['v_pineB', 208, 74], ['v_pineB', 232, 66], ['v_pineB', 436, 74], ['v_pineB', 410, 66], ['g2_hexam', 320, 128], ['g2_hprint', 80, 128], ['g2_htea', 560, 128], ['g2_hpagoda', 50, 304, 2, 17, 2, 18],
    at('g2_sPorc', 11, 10, 13, 10), at('g2_sPrint', 16, 10, 18, 10), at('g2_sComp', 22, 10, 24, 10), at('g2_sTea', 27, 10, 29, 10),
    ['m_willow', 136, 304], ['v_cherry', 24, 238, 1, 14, 1, 14], ['m_willow', 424, 304], ['v_cherryB', 474, 304, 29, 18, 29, 18], ['m_willow', 616, 306, 38, 18, 38, 18], ['v_cherryB', 472, 112, 29, 6, 29, 6], ['v_cherry', 168, 110, 10, 6, 10, 6], ['v_pineB', 156, 64, 9, 3, 9, 3], ['v_pineB', 490, 60, 30, 3, 30, 3],
    ['v_notes', 52, 184, 2, 11, 4, 11], at('g2_barrow', 12, 18, 14, 18), at('g2_desk', 29, 13, 31, 13), at('w_bench', 36, 11, 38, 11), at('w_jars', 8, 10, 10, 10), ['y_cushions', 540, 296, 32, 18, 35, 18],
    ['v_junk', 440, 402], ['g2_canalboat', 120, 380], ['g2_canalboat', 590, 372, undefined, 0, 0, 0, { flip: 1 }], ['v_duck', 226, 346], ['v_duck', 250, 356], ['v_duck', 540, 336], ['y_lotus', 190, 392], ['y_lotus', 40, 346], ['y_lotus', 536, 404],
  ],
  busy: [['g2_hstudent', 512, 242, 1], ['g2_hclerk', 134, 214, 1], ['g2_hporter', 246, 306, 1], ['g2_hkid', 206, 270, 0], ['g2_hlady', 576, 204, 1], ['g2_hlady', 540, 282, 0]],
  walks: [{ sprite: 'g2_hstudent', path: [[15, 8.4], [23, 8.4]], speed: 12, pause: 3200 }, { sprite: 'g2_hporter', path: [[19, 14], [19, 21.6]], speed: 15, pause: 2600 }],
  sways: [{ key: 'g2_kite', x: 232, y: 226, to: { x: 244, y: 218, angle: 9 }, ms: 1900 }], front: [['v_frontB', 60, 476, {}], ['v_frontB', 600, 480, { flip: 1 }]],
};

// ------------------------------------------------------------ Baghdad
const BSTONE = pal('#a87c58', '#c49870', '#dab48a', '#ebcda6', '#fbe8c6'), BEARTH = pal('#a0744c', '#bc8e62', '#d2aa7c', '#e4c49a', '#f4dcb8'), BGR = pal('#5a7a3c', '#74944a', '#96b05c', '#bcca7c', '#e2e2a8'), BMARB = pal('#b8aca0', '#ccc2b2', '#e0d6c4', '#f0e8d6', '#fefaec'), TIG = pal('#175468', '#1f6a7c', '#2f8490', '#52a2a2', '#94ccbc', '#f2faec'), BWALL = masonry(pal('#8a5a3c', '#ac7850', '#ca9668', '#e0b486', '#f4d4a8'), 12, 6);
const bbrick = slab(BSTONE, 11, 6, pal('#90684a')[0], { worn: 1 }), bearth = earth(BEARTH), bgr = grass(BGR, { flowers: pal('#ffffff', '#f07a8a', '#f0c84a'), rare: 0.97 }), bmarb = slab(BMARB, 16, 16, pal('#a89a8c')[0], { worn: 1 }), tigris = water(TIG), BLUE = pal('#1f7a8a', '#38a0a8', '#f0c860');
const BRISE = [{ on: [[0, 0, 39, 17]], h: 1, look: BWALL, tread: pal('#fdf0d2', '#dab48a', '#90684a'), steps: [[3, 6], [16, 24], [31, 34]] }, { on: [[14, 3, 25, 8]], h: 1, look: BWALL, tread: pal('#fdf4e0', '#e0d6c4', '#a89a8c'), steps: [[16, 23]] }];
const BROAD = roads([[30, 232, 610, 232, 12], [272, 140, 368, 290, 12], [40, 144, 210, 144, 9], [430, 144, 610, 144, 9], [70, 140, 76, 290, 8], [560, 140, 572, 290, 8]]);
function baghdad(S) {
  const tall = casts(S, BAGHDAD); if (S.textures.exists('g2_baghdad')) return 'g2_baghdad'; const sl = swell(S.map.width, S.map.height, 60, 5), edge = shore(S, 20, 19, 21);
  return land(S, 'g2_baghdad', { rise: BRISE, tall,
    at(x, y, n, r, m) {
      const s = sl(x, y); if (y > 312 && x >= 304 && x < 352) return pier(x, y, 304, 351, n, r, m);
      const e = edge(x, y) + (x > 296 && x < 360 ? 0 : wob(x, y, 4)); if (e < 0) return surf(tigris, TIG[5], -e, x, y, n, r, m); if (y > 286) return e < 6 ? step(BEARTH, 0.24 + n * 0.2, x, y) : (x > 40 && x < 610 && y > 298) ? bbrick(x, y, n * 0.8 + 0.06, r, m) : bearth(x, y, n * 0.8 + 0.06, r, m);
      if (y < 144 && y > 92 + wob(x, y, 7) && x >= 224 && x < 416) return bmarb(x, y, n * 0.8 + 0.12, r, m);
      const q = Math.hypot(x - 320, (y - 214) * 1.12); if (q < 56) { const k = tile8(x, y); if (q > 52 || (q > 40 && q < 42)) return BLUE[0]; if (q > 42) return (Math.abs(((Math.atan2(y - 214, x - 320) * 11 + 99) % 2) - 1) < 0.5) ? BLUE[1] : BMARB[3]; return k < 1.8 ? BLUE[2] : k < 4 ? BLUE[(n > 0.6) + 0] : bmarb(x, y, n * 0.7 + 0.2, r, m); }
      const p = BROAD(x, y) + wob(x, y, 1.4); if (p > 0) return p < 1.3 ? BSTONE[0] : bbrick(x, y, n * 0.84 + 0.08 + s * 0.6, r, m);
      const g = m * 0.7 + noise(x, y, 40, 33) * 0.6 + s + n * 0.1; return g > 0.76 ? (g < 0.775 ? BGR[0] : bgr(x, y, n * 0.84 + 0.06 + s, r, m)) : bearth(x, y, n * 0.84 + 0.1 + s, r, m);
    },
    then(t) { scatter(34, 31, (x, y) => BROAD(x, y) > 0 || Math.hypot(x - 320, y - 214) < 66 || tuft(t, x, y, ['#5a7a3c', '#86a050', '#b4c070', '#e4dc9c']), [10, 20, 630, 280]); scatter(30, 12, (x, y) => { t.R('#a87c58', x, y, 3, 2); t.R('#fbe8c6', x, y, 2, 1); }, [20, 150, 620, 280]); },
  });
}
const BAGHDAD = {
  ground: baghdad, folk, art, more: EXTRA, rise: BRISE, haze: [70, '#ffe8bc', 0.36],
  set: [
    ['k_palm', 246, 60], ['k_palmB', 402, 62], ['k_palmB', 272, 48], ['k_palm', 376, 48], ['g2_bmosque', 320, 128], ['g2_bhospital', 88, 128], ['g2_bpalace', 552, 128], ['g2_btrans', 72, 224], ['g2_brugs', 568, 224],
    at('g2_rackA', 11, 9, 14, 9), at('g2_rackB', 24, 9, 27, 9), ['k_palm', 600, 144], ['k_palm', 188, 80, 11, 4, 11, 4], ['k_palmB', 206, 100, 12, 5, 12, 5], ['k_palmB', 440, 82, 27, 4, 27, 4], ['k_palm', 456, 104, 28, 5, 28, 5],
    at('w_astro', 35, 8, 36, 8), at('g2_loom', 2, 16, 4, 16), at('w_jars', 9, 12, 10, 12), at('w_bench', 9, 16, 11, 16), ['y_orange', 152, 200, 9, 10, 9, 10], ['y_orange', 200, 270, 12, 16, 12, 16], at('w_stFruit', 24, 16, 26, 16), at('m_camel', 28, 16, 30, 16), at('m_bales', 12, 19, 14, 19),
    ['k_palmB', 104, 318, 6, 19, 6, 19], ['k_palm', 24, 318, 1, 19, 1, 19], ['k_palm', 500, 316, 31, 19, 31, 19], ['k_palmB', 600, 318, 37, 19, 37, 19], ['w_reeds', 440, 336], ['w_reeds', 78, 338], ['w_reeds', 580, 338],
    ['g2_quffa', 264, 362], ['g2_quffa', 400, 356], ['w_dhow', 500, 400], ['w_dhowR', 130, 396], ['g2_quffa', 220, 398],
  ],
  busy: [['g2_bweaver', 88, 278, 1], ['g2_bnurse', 140, 146, 1], ['g2_bscribe', 182, 290, 1], ['g2_bguard', 506, 146, 0], ['g2_bboat', 366, 318, 0], ['g2_bscribe', 612, 146, 1]],
  walks: [{ sprite: 'g2_bweaver', path: [[10, 14.8], [18, 14.8]], speed: 13, pause: 2800 }, { sprite: 'g2_bboat', path: [[23, 15.2], [23.5, 18.4], [27, 19.2]], speed: 14, pause: 2600 }],
  front: [['k_palm', 60, 492, { s: 1.5 }], ['k_palmB', 610, 494, { s: 1.5 }]],
};

// ------------------------------------------------------------ Sind
const SEARTH2 = pal('#9a4e34', '#b46444', '#cc7e58', '#e09c74', '#f2be98'), SFIELD = pal('#7a4a32', '#96603f', '#b07850', '#c89468', '#deb28a'), SGR = pal('#46703a', '#5e8a42', '#80a650', '#a8c068', '#d8dc94'), SSTONE2 = pal('#a87858', '#c49470', '#dab08a', '#eccaa6', '#fce6c8'), IND = pal('#24646a', '#2f7a7a', '#45948a', '#6cb09a', '#a8d4b0', '#f4fae8');
const searth2 = earth(SEARTH2), sgr = grass(SGR, { flowers: pal('#fff6e0', '#f0a030', '#e8582c'), rare: 0.97 }), sstone2 = slab(SSTONE2, 15, 9, pal('#946648')[0], { worn: 1 }), indus = water(IND), sfield = furrow(SFIELD, 8), GHAT = masonry(pal('#8a5038', '#aa6c4c', '#c88862', '#e0a880', '#f6cca4'), 16, 8);
const SRISE2 = [{ on: [[0, 0, 39, 17]], h: 1, look: GHAT, tread: pal('#fde8cc', '#dab08a', '#946648'), steps: [[4, 10], [17, 22], [31, 34]] }, { on: [[2, 3, 11, 8]], h: 1, look: GHAT, tread: pal('#fde8cc', '#dab08a', '#946648'), steps: [[4, 11]] }];
const SROAD2 = roads([[30, 232, 610, 232, 11], [306, 60, 334, 290, 14], [200, 104, 610, 104, 9], [430, 146, 600, 146, 10], [90, 150, 110, 290, 10], [480, 140, 520, 290, 10], [200, 172, 430, 190, 10]]);
function sind(S) {
  const tall = casts(S, SIND); if (S.textures.exists('g2_sind')) return 'g2_sind'; const sl = swell(S.map.width, S.map.height, 56, 8), edge = shore(S, 20, 18, 21);
  return land(S, 'g2_sind', { rise: SRISE2, tall,
    at(x, y, n, r, m) {
      const s = sl(x, y), pr = x > 280 && x < 360; if (y > 312 && x >= 288 && x < 352) return pier(x, y, 288, 351, n, r, m);
      const e = edge(x, y) + (pr ? 0 : wob(x, y, 4)); if (e < 0) return surf(indus, IND[5], -e, x, y, n, r, m); if (y > 286) return y > 296 && y < 318 && ((x > 56 && x < 180) || pr) ? sstone2(x, y, n * 0.8 + 0.1, r, m) : e < 6 ? step(SEARTH2, 0.2 + n * 0.2, x, y) : searth2(x, y, n * 0.8 + 0.1 + s, r, m);
      if (y < 144 && y > 92 + wob(x, y, 7) && x >= 32 && x < 192) return sstone2(x, y, n * 0.8 + 0.12, r, m);
      if (x > 372 && x < 474 && y > 176 && y < 222) { const q = Math.min(x - 372, 474 - x, y - 176, 222 - y) + wob(x, y, 2); if (q > 0) return q < 2 ? SFIELD[0] : sfield(x, y, n * 0.8 + 0.1, r, m); }
      if (x > 128 && x < 262 && y > 252 && y < 286) { const q = Math.min(x - 128, 262 - x, y - 252, 286 - y) + wob(x, y, 2); if (q > 0) return q < 2 ? SFIELD[0] : sfield(x, y, n * 0.8 + 0.1, r, m); }
      const p = SROAD2(x, y) + wob(x, y, 5); if (p > 0) return p < 1.4 ? SEARTH2[1] : mix(searth2(x, y, n * 0.84 + 0.1 + s, r, m), SSTONE2[3], 0.42);
      const g = m * 0.7 + noise(x, y, 46, 41) * 0.6 + s + n * 0.1 + (y < 50 ? 0.12 : 0); return g > 0.66 ? (g < 0.675 ? SGR[0] : sgr(x, y, n * 0.84 + 0.06 + s, r, m)) : searth2(x, y, n * 0.84 + 0.08 + s, r, m);
    },
    then(t) { scatter(50, 31, (x, y) => tuft(t, x, y, ['#46703a', '#74984a', '#a8bc64', '#e0dc94']), [200, 10, 630, 280]); scatter(40, 14, (x, y) => t.R(x % 3 > 1 ? '#f0a030' : '#e8482c', x, y, 2, 1), [50, 134, 180, 170]); scatter(26, 15, (x, y) => t.R(x % 3 > 1 ? '#f0a030' : '#e8482c', x, y, 2, 1), [66, 296, 170, 318]); },
  });
}
const cotton = (x0, x1, ys, hole = []) => ys.flatMap((y, j) => Array.from({ length: Math.floor((x1 - x0) / 17) }, (_, i) => [(i + j) % 2 ? 'g2_cotton' : 'g2_cottonB', x0 + 9 + i * 17, y]).filter(q => !hole.some(h => Math.abs(q[1] - h) < 9)));
const SIND = {
  ground: sind, folk, art, more: EXTRA, rise: SRISE2, haze: [70, '#fbdcc0', 0.34],
  set: [
    ['v_plane', 60, 74], ['v_banana', 178, 60], ['k_palmB', 196, 44], ['t_bush', 88, 46], ['g2_stemple', 128, 128], ['g2_sschool', 256, 96], ['g2_sweave', 384, 96], ['g2_smosque', 512, 128], ['g2_sfarm', 80, 224], ['g2_stax', 560, 224],
    at('g2_sCotton', 13, 9, 15, 9), at('g2_sMath', 23, 9, 25, 9), at('w_stSpice', 27, 10, 29, 10), ['m_banyan', 594, 82, 36, 4, 37, 4], at('w_bull', 8, 11, 10, 11), ['v_banana', 24, 150, 1, 8, 1, 8], ['v_banana', 444, 92, 27, 4, 27, 4],
    ['y_marig', 48, 146], ['y_marig', 208, 146, 12, 8, 13, 8], ['k_palmB', 316, 56, 19, 3, 19, 3], ['k_palm', 24, 60, 1, 3, 1, 3], ['y_marig', 208, 204, 12, 12, 13, 12], ...cotton(376, 472, [190, 204, 218], [430]), ...cotton(132, 260, [266, 281], [196]),
    ['k_palm', 40, 318, 2, 19, 2, 19], ['k_palmB', 424, 318, 26, 19, 26, 19], ['k_palm', 592, 316, 36, 19, 36, 19], ['v_buffalo', 240, 356], ['v_buffalo', 284, 372, undefined, 0, 0, 0, { flip: 1 }], ['y_lotus', 120, 352], ['y_lotus', 70, 376], ['w_dhow', 440, 398], ['b5_dhow', 584, 366], at('m_bales', 23, 19, 24, 19), ['w_reeds', 24, 340], ['w_reeds', 612, 342],
  ],
  busy: [['g2_spicker', 430, 210, 0], ['g2_spickerB', 196, 280, 1], ['g2_spilgrim', 160, 142, 1], ['g2_spilgrim', 128, 318, 0], ['g2_ssoldier', 618, 240, 1], ['g2_skid', 266, 116, 1], ['g2_skid', 236, 118, 0]],
  walks: [{ sprite: 'g2_spilgrim', path: [[7, 10], [7, 16.6]], speed: 11, pause: 3400 }, { sprite: 'g2_spicker', path: [[28, 14.8], [33, 14.8], [33, 18.8]], speed: 13, pause: 2600 }],
  hens: [[112, 238], [122, 246]], smoke: [[100, 154, 0xe8dcd0]], front: [['t_front', 60, 474, {}], ['k_palm', 620, 492, { s: 1.4 }]],
};

// ------------------------------------------------------------ Constantinople
const CST = pal('#8c8288', '#a69a9c', '#c0b4b0', '#d8ccc4', '#f0e8dc'), CMAR = pal('#a8a0a8', '#c0b8bc', '#d6cecc', '#e8e2da', '#fcf8ee'), CROSE = pal('#a8686a', '#c08480', '#d49e94'), CGR = pal('#54704a', '#6c8854', '#8ca266', '#b0bc84', '#dadcb0'), CEARTH = pal('#94806c', '#ae9880', '#c4ae94', '#d8c4aa', '#ecdcc4'), HORN = pal('#143c68', '#1c4e7c', '#2a6690', '#4a88a8', '#8cbccc', '#f4fafa');
const cst = slab(CST, 15, 9, pal('#746a74')[0], { worn: 1 }), cmar = slab(CMAR, 16, 16, pal('#9890a0')[0], { worn: 1 }), cgr = grass(CGR, { flowers: pal('#ffffff', '#c87ab0'), rare: 0.98 }), cearth = earth(CEARTH), horn = water(HORN), CWALL = masonry(pal('#786c74', '#968a8c', '#b4a8a2', '#d0c4b8', '#eee4d4'));
const CRISE2 = [{ on: [[5, 0, 41, 15]], h: 1, look: CWALL, tread: pal('#fcf8ee', '#c0b4b0', '#746a74'), steps: [[7, 9], [18, 26], [34, 36]] }, { on: [[15, 3, 31, 8]], h: 1, look: CWALL, tread: pal('#fcf8ee', '#d6cecc', '#8c8288'), steps: [[20, 28]] }];
const CROAD2 = roads([[90, 232, 660, 232, 11], [340, 140, 380, 320, 13], [440, 140, 446, 170, 10], [250, 176, 480, 200, 10], [520, 150, 650, 150, 10], [130, 220, 144, 300, 8], [560, 220, 576, 300, 8], [150, 304, 660, 304, 9], [90, 100, 230, 104, 7], [92, 100, 98, 230, 6]]);
function constantinople(S) {
  const tall = casts(S, CONST); if (S.textures.exists('g2_const')) return 'g2_const'; const sl = swell(S.map.width, S.map.height, 60, 7), edge = shore(S, 20, 21, 23);
  return land(S, 'g2_const', { rise: CRISE2, tall,
    at(x, y, n, r, m) {
      const s = sl(x, y);
      if (x < 80) { if (x < 13) return x > 10 + n * 2 ? HORN[4] : horn(x, y, n * 0.8, r, m); return x > 21 && x < 32 || x > 44 && x < 60 ? cgr(x, y, n * 0.6 + s, r, m) : cearth(x, y, n * 0.6, r, m); }   // ditch and dry strips between the walls
      if (y > 312 && x >= 336 && x < 384) return pier(x, y, 336, 383, n, r, m); const pr = x > 326 && x < 394, e = edge(x, y) + (pr ? 0 : wob(x, y, 1.6));
      if (e < 0) { if (edge(x, y - 10) > 0 && !pr) return (y % 5 === 0 || (x + (y / 5 | 0) * 7) % 15 === 0) ? CST[0] : step(CST, 0.3 + n * 0.3, x, y); return surf(horn, HORN[5], -e, x, y, n, r, m); } if (e < 7 && y > 300) return e < 1.5 ? CST[0] : step(CST, x % 22 < 1 ? 0.1 : 0.8 - n * 0.2, x, y);
      if (y < 144 && y > 92 + wob(x, y, 7) && x >= 240 && x < 512) { const q = Math.min(x - 240, 511 - x); return q > 4 && q < 8 ? CROSE[1] : cmar(x, y, n * 0.8 + 0.1, r, m); }
      const c = Math.hypot(x - 360, (y - 232) * 1.1); if (c < 34) return c > 31 || (c > 20 && c < 22) ? CROSE[0] : c > 22 ? (Math.abs(((Math.atan2(y - 232, x - 360) * 7 + 99) % 2) - 1) < 0.5 ? CROSE[2] : CMAR[3]) : cmar(x, y, n * 0.6 + 0.3, r, m);
      const p = CROAD2(x, y) + wob(x, y, 1.6); if (p > 0) return p < 1.2 ? CST[0] : cst(x, y, n * 0.84 + 0.08 + s * 0.6, r, m);
      const g = m * 0.7 + noise(x, y, 44, 29) * 0.6 + s + n * 0.1; return g > 0.6 ? cgr(x, y, n * 0.84 + 0.06 + s, r, m) : cearth(x, y, n * 0.84 + 0.08 + s, r, m);
    },
    then(t) { scatter(40, 31, (x, y) => CROAD2(x, y) > 0 || tuft(t, x, y, ['#54704a', '#7c9458', '#acb87c', '#dcdca8']), [96, 20, 660, 296]); scatter(24, 12, (x, y) => { t.R('#8c8288', x, y, 3, 2); t.R('#f0e8dc', x, y, 2, 1); }, [96, 100, 650, 290]); },
  });
}
const CONST = {
  ground: constantinople, folk, art, more: EXTRA, rise: CRISE2, haze: [70, '#e4e8f8', 0.36],
  set: [
    ['g2_cwalls', 41, 414], ['y_cyp', 268, 62], ['y_cyp', 288, 54], ['y_cyp', 472, 54], ['y_cyp', 492, 62], ['g2_csophia', 376, 128], ['g2_cstamp', 592, 128], ['g2_cbarracks', 152, 224], ['g2_clow', 592, 224],
    at('g2_sRug', 17, 10, 19, 10), at('g2_sSpice', 22, 10, 24, 10), at('g2_sSilk', 27, 10, 29, 10), ['y_cyp', 104, 144], ['y_cyp', 648, 144], ['y_cyp', 136, 304], ['y_cyp', 216, 304], ['y_cyp', 504, 304], ['y_cyp', 600, 304],
    ['y_plane', 128, 92, 7, 5, 8, 5], ['y_cyp', 172, 88, 10, 5, 10, 5], ['y_cyp', 196, 100, 12, 6, 12, 6], ['y_plane', 220, 130, 13, 7, 13, 7], ['y_cyp', 520, 60, 32, 3, 32, 3], ['y_plane', 560, 34], ['y_cyp', 632, 36],
    at('g2_sIcon', 14, 15, 16, 15), at('g2_tetrarchs', 30, 13, 32, 13), at('q_furs', 39, 15, 41, 15), at('g2_fire', 25, 18, 26, 18), at('q_barrels', 28, 18, 30, 18), at('q_net', 9, 19, 10, 19), at('w_chests', 33, 18, 35, 18), at('w_jars', 18, 18, 19, 18),
    ['q_galley', 258, 402], ['w_dhow', 470, 400], ['b5_dhow', 610, 372],
  ],
  busy: [['g2_cmonk', 330, 142, 1], ['g2_clady', 466, 226, 0], ['g2_crower', 398, 318, 1], ['g2_cguard', 100, 236, 0], ['g2_cguard', 206, 236, 1], ['g2_csilk', 524, 256, 1]],
  walks: [{ sprite: 'g2_clady', path: [[17, 8.6], [26, 8.6]], speed: 11, pause: 3400 }, { sprite: 'g2_crower', path: [[22, 16.5], [22, 22]], speed: 15, pause: 2600 }, { sprite: 'g2_cmonk', path: [[14, 13.4], [24, 13.4]], speed: 11, pause: 3000 }],
  front: [['y_cyp', 540, 474, { s: 1.6 }], ['y_cyp', 620, 482, { s: 1.6 }]],
};

// ------------------------------------------------------------ Mali
const MCLAY = pal('#a85c38', '#c07648', '#d6925e', '#e8b07c', '#f8d2a2'), MSAND2 = pal('#c88a4c', '#dca464', '#ecc07e', '#f6d89c', '#fff0c4'), MGR = pal('#8a7a3a', '#a49446', '#c2ae58', '#dcc874', '#f4e4a0'), MPL = pal('#8e4a30', '#a86242', '#c07c56', '#d89a72', '#ecba94'), MWALL = bank(pal('#7e3f2a', '#9c5638', '#b86f4a', '#d08c62', '#e8b088')), MPLINTH = masonry(pal('#8a4a30', '#a86444', '#c4805a', '#dca078', '#f4c69c'), 14, 7);
const mclay = earth(MCLAY), msand2 = earth(MSAND2), mgr = grass(MGR, { rare: 0.998 }), mpl = slab(MPL, 13, 7, pal('#7e3f2a')[0], { worn: 1 });
const MRISE2 = [{ on: [[0, 0, 39, 16]], h: 1, look: MWALL, rough: 3, tread: pal('#fbdcb0', '#d6925e', '#8e4a30'), steps: [[7, 11], [16, 24], [29, 33]] }, { on: [[11, 3, 28, 8]], h: 1, look: MPLINTH, tread: pal('#fbdcb0', '#d89a72', '#8e4a30'), steps: [[15, 24]] }];
const MROAD2 = roads([[30, 208, 620, 208, 12], [290, 140, 350, 416, 14], [40, 144, 170, 144, 9], [480, 144, 610, 144, 9], [80, 140, 90, 270, 8], [540, 140, 570, 270, 8], [90, 360, 560, 360, 9]]);
function mali(S) {
  const tall = casts(S, MALI); if (S.textures.exists('g2_mali')) return 'g2_mali'; const sl = swell(S.map.width, S.map.height, 60, 11), dune = swell(S.map.width, S.map.height, 90, 17);
  return land(S, 'g2_mali', { rise: MRISE2, tall,
    at(x, y, n, r, m) {
      const s = sl(x, y); if (y < 144 && y > 100 + wob(x, y, 7) && x >= 176 && x < 464) return mpl(x, y, n * 0.8 + 0.12, r, m);
      const p = MROAD2(x, y) + wob(x, y, 7), lowr = y > 270; if (lowr) { const d = dune(x, y) * 1.5, rip = Math.sin((y + wob(x, y, 9) + x * 0.22) * 0.8) > 0.72 ? -0.13 : 0, g = m * 0.7 + noise(x, y, 40, 53) * 0.5 + d; return p > 0 ? msand2(x, y, n * 0.5 + 0.42, r, m) : g > 0.74 ? mgr(x, y, n * 0.84 + 0.04, r, m) : msand2(x, y, n * 0.7 + 0.1 + d + rip, r, m); }
      if (p > 0) return p < 1.4 ? MCLAY[1] : mix(mclay(x, y, n * 0.8 + 0.14 + s, r, m), MSAND2[3], 0.45); const g = m * 0.7 + noise(x, y, 44, 47) * 0.6 + s + n * 0.1; return g > 0.78 ? mgr(x, y, n * 0.84 + 0.06, r, m) : mclay(x, y, n * 0.84 + 0.08 + s, r, m);
    },
    then(t) { scatter(80, 31, (x, y) => tuft(t, x, y, ['#8a7a3a', '#b09c4a', '#d8bc64', '#f8e4a0']), [10, 150, 630, 408]); scatter(40, 12, (x, y) => { t.R('#8e4a30', x, y, 3, 2); t.R('#f8d2a2', x, y, 2, 1); }, [10, 140, 630, 400]); },
  });
}
const MALI = {
  ground: mali, folk, art, more: EXTRA, rise: MRISE2, haze: [80, '#ffdca8', 0.4],
  set: [
    ['s_acacia', 214, 58], ['k_palm', 252, 46], ['s_acacia', 424, 56], ['k_palmB', 392, 44], ['g2_mmosque', 320, 144], ['g2_mking', 80, 128], ['g2_mgold', 560, 128], ['g2_mforge', 80, 256], ['g2_mrest', 560, 256],
    at('g2_sSalt', 12, 10, 14, 10), at('g2_sGold', 18, 10, 20, 10), at('g2_sDates', 24, 10, 26, 10), at('g2_forge', 7, 18, 8, 18), ['s_acacia', 472, 318, 29, 19, 29, 19], ['c7_bigtree', 56, 382], ['s_acacia', 248, 384], ['s_acacia', 520, 400], ['k_palm', 160, 90, 9, 5, 9, 5], ['k_palmB', 480, 92, 30, 5, 30, 5], ['k_palm', 152, 230, 9, 13, 9, 13], ['c7_shrub', 470, 236, 29, 14, 29, 14],
    at('c7_well', 27, 14, 28, 14), at('g2_mudbricks', 29, 8, 30, 8), at('c7_saltslabs', 11, 12, 11, 12), ['c7_shrub', 200, 268, 12, 16, 12, 16],
    at('m_camel', 12, 18, 14, 19), at('m_camel', 15, 20, 17, 20, { flip: 1 }), at('m_saddles', 11, 20, 13, 20), at('s_tent', 34, 21, 38, 22), at('m_camel', 24, 22, 26, 23), at('m_bales', 21, 19, 23, 19), at('v_drum', 32, 19, 32, 19), ['c7_shrub', 600, 398, 37, 24, 37, 24], ['c7_shrub', 130, 404], ['m_rock', 420, 392, 26, 24, 26, 24], ['v_mortar', 604, 282, 37, 17, 37, 17],
  ],
  busy: [['g2_mbellows', 104, 306, 1], ['g2_mwoman', 470, 246, 1], ['g2_mkid', 496, 326, 1], ['g2_mkid', 462, 334, 0], ['g2_mwomanB', 512, 334, 1], ['g2_mdriver', 246, 318, 1], ['g2_mdriver', 540, 370, 0], ['g2_mmason', 502, 146, 1]],
  walks: [{ sprite: 'g2_mwoman', path: [[28, 15.6], [22, 15.6]], speed: 12, pause: 3000 }, { sprite: 'g2_mwomanB', path: [[9, 9.2], [9, 11.8], [16, 11.8]], speed: 12, pause: 3000 }],
  hens: [[150, 250], [164, 258], [596, 270]], smoke: [[126, 172, 0xd8ccc4], [126, 280, 0xd8ccc4]], fires: [[128, 296, 22]], front: [['m_front', 60, 476, { s: 1.4 }], ['m_front', 560, 480, { s: 1.4, flip: 1 }]],
};

export const WORLDS = { zenj: ZENJ, hangzhou: HANGZHOU, baghdad: BAGHDAD, sind: SIND, constantinople: CONST, mali: MALI };

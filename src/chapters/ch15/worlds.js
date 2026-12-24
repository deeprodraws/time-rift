// The painted places of chapter 15. Each has its own light, ground and height.
//   Panipat         a dusty April morning: Babur's camp on a bank above the guns, the Lodi elephants on the plain below
//   Constantinople  three levels going down to the sea: the mosque terrace, the bazaar street, the harbour
//   Isfahan         the shah's square, sunk between tiled arcades and the workshops
//   Mughal India    the Taj Mahal on its marble terrace, with its pool, lawns and a game board big enough to walk on
import { land, pal, slab, cobble, earth, grass, planks, water, mix, hash, noise, step, castersOf } from '../../core/terrain.js';
import { masonry, bank } from '../../core/height.js';
import { soft, swell, wob, ridges, hills, scatter, tuft } from '../ch3/worlds.js';
import { GOODS as STEPPE } from '../ch3/goods.js';
import { GOODS as TOWN } from '../ch6/goods.js';
import { GOODS as EAST } from '../ch4/goods.js';
import { FOLK as MINE, GOODS } from './goods.js';
import { BUILDINGS } from './buildings.js';

const some = (from, ...k) => Object.fromEntries(k.map(n => { if (!from[n]) throw new Error('no picture ' + n); return [n, from[n]]; }));
const art = {
  ...GOODS, ...BUILDINGS, ...some(STEPPE, 'm_camel', 'm_camel_w', 'm_bales', 'm_rock', 'm_fence', 'm_saddles', 'm_hearth'), ...some(TOWN, 'q_horse', 'q_horse_w', 'q_galley', 'q_cogC'), ...some(EAST, 'v_plane', 'v_duck', 'v_duck_w', 'v_cloth'),
};
const folk = { ...MINE };
const casts = (S, w) => castersOf(S, [], [...(w.set || []).filter(s => !/y_[im][NABC]$|rug|lotus|galley|cog|y_b[MLOS]|duck/.test(s[0])), ...(w.house || [])]);
// trees and other pictures where the map has their letter. A plan entry may ask for more blocked tiles: ['picture', ..., {wide: 1}]
const grow = (S, plan, w) => { if (w.own) return; w.own = w.set; const out = []; S.rows.forEach((r, y) => [...r].forEach((ch, x) => { const k = plan[ch]; if (!k || (plan.not || []).includes(x + ',' + y)) return; const edge = !x || x === r.length - 1; if (!y || y === S.rows.length - 1 || (edge && (!plan.edge || y % 2))) return;
  const o = k.find(q => typeof q === 'object') || {}, pics = k.filter(q => typeof q === 'string'), b = o.wide ? [x - 1, y, x + 1, y] : []; out.push([pics[Math.floor(hash(x, y, 78) * pics.length)], x * 16 + 8 + (edge || o.wide ? 0 : Math.round((hash(x, y, 5) - 0.5) * 4)), y * 16 + 16, ...b, { flip: !o.wide && hash(x, y, 79) > 0.5 }]); })); w.set = [...w.own, ...out]; };
const at = (k, c0, r0, c1, r1, o) => [k, (c0 + c1 + 1) * 8, (r1 + 1) * 16, c0, r0, c1, r1, o || {}];

// ------------------------------------------------------------ Panipat
const DUST = pal('#8c6a46', '#a88456', '#c29e6a', '#d8b884', '#ecd4a6'), STRAW = pal('#8a7638', '#a89048', '#c2aa5c', '#d8c47a', '#ece0a4'), CRACK = pal('#7c5a3e', '#a07c54', '#ba966a', '#ceae82', '#e2c89c'), PSKY = [pal('#a8a8b0', '#b8b4b4', '#c8c0b8'), pal('#a09a88', '#b0a890', '#c0b49a'), pal('#8a8a58', '#9e9a62', '#b2aa70')];
const dust = earth(DUST), straw = grass(STRAW, { rare: 0.999 }), plain = earth(CRACK), BANK = bank(pal('#5c3e30', '#7a5640', '#977050', '#b48c64', '#cca87c'));
const PRISE = [{ on: [[0, 0, 39, 20]], h: 1, look: BANK, rough: 4, tread: pal('#e0c294', '#b8925e', '#8a6844'), steps: [[5, 7], [18, 21], [32, 34]] }, { on: [[0, 0, 39, 9]], h: 1, look: BANK, rough: 3, tread: pal('#e0c294', '#b8925e', '#8a6844'), steps: [[6, 7], [18, 21], [31, 32]] }];
function panipat(S) {
  grow(S, { t: ['y_tentA', 'y_tentB', 'y_tentC', 'y_tentD', { wide: 1 }], Z: ['y_bMug'], '"': ['y_bLodi'], K: ['m_rock'], edge: 1, not: ['3,21'] }, PANIPAT); const tall = casts(S, PANIPAT); if (S.textures.exists('c15_panipatland')) return 'c15_panipatland'; const W = S.map.width, sl = swell(W, S.map.height, 70, 5), R = ridges(W, 4, 4, 6, 31), road = soft(S, ',', 'd,');
  return land(S, 'c15_panipatland', { rise: PRISE, tall,
    at(x, y, n, r, m) {
      if (y < 18) return hills(R, PSKY, pal('#b8d0e0', '#fbe8c8'), x, y, n, 18); const s = sl(x, y);
      if (y > 340) { const c = Math.abs(noise(x, y, 15, 41) - 0.5) < 0.018, foot = Math.hypot((x % 46) - 23 + wob(y, x, 9), ((y % 31) - 15) * 1.5) < 5 && hash(Math.floor(x / 46), Math.floor(y / 31), 4) > 0.45; return c || foot ? CRACK[foot ? 1 : 0] : m + s > 0.74 ? straw(x, y, n * 0.8, r, m) : plain(x, y, n * 0.9 + 0.06 + s, r, m); }
      const p = road(x, y) + wob(x, y, 0.34) + (n - 0.5) * 0.24, ring = Math.hypot((x - 312) / 1.7, y - 130) < 62 + n * 9; if (p > 0.5) { const e = (y > 220 && y < 260 ? Math.abs(y - 240) : Math.abs(x - 320)) % 13; return Math.abs(e - 6) < 1.2 && y > 215 ? DUST[1] : dust(x, y, n * 0.86 + 0.1 + s, r, m); }
      const g = m * 0.8 + s + n * 0.18 + (y < 160 ? 0.12 : 0) + Math.min(0, (Math.abs(x - 320) - 260) / 900); return g > 0.62 && !ring ? straw(x, y, n * 0.86 + 0.08, r, m) : dust(x, y, n * 0.82 + s + 0.05, r, m);
    },
    then(t) { scatter(80, 31, (x, y) => tuft(t, x, y, ['#8a7638', '#b89c4c', '#d8c070', '#f0e2a4']), [14, 26, 626, 462]); scatter(26, 33, (x, y) => { t.R('#7a5a40', x, y, 3, 2); t.R('#d8bc90', x, y, 2, 1); }, [20, 170, 620, 330]); },
  });
}
const PANIPAT = {
  ground: panipat, folk, art, more: [], rise: PRISE, haze: [110, '#f8e4c0', 0.42], house: [['c15_pavilion', 312, 112], ['c15_carts', 120, 208], ['c15_powder', 520, 224]],
  set: [
    at('y_tentC', 7, 6, 9, 6), at('y_tentD', 27, 7, 29, 7), at('y_tentB', 12, 7, 14, 7), at('y_tentA', 36, 6, 38, 6), at('y_drums', 23, 7, 25, 7), at('y_pots', 14, 9, 16, 9), at('y_shield', 23, 12, 24, 12), at('y_guns', 26, 9, 27, 9), at('m_bales', 1, 12, 3, 12), at('m_saddles', 11, 12, 13, 12),
    at('y_gabion', 5, 18, 8, 18), at('y_gabion', 31, 18, 34, 18), at('y_guns', 25, 12, 26, 12), ['q_horse', 560, 190, 34, 11, 35, 11], ['q_horse', 600, 194, 37, 11, 38, 11, { flip: 1 }], ['q_horse', 46, 142, 2, 8, 3, 8],
    ['y_thorn', 600, 288, 37, 17, 37, 17], ['y_thornB', 34, 304, 2, 18, 2, 18], ['y_thornB', 616, 420, 38, 25, 38, 25], ['y_thorn', 360, 66], ['m_rock', 290, 460], ['y_bMug', 236, 116], ['y_bMug', 388, 116],
  ],
  busy: [['y_cook', 268, 164, 1], ['y_spear', 262, 128, 0], ['y_spear', 366, 128, 1], ['y_groom', 580, 204, 1], ['y_lodi', 138, 446, 1], ['y_lodi', 240, 452, 0], ['y_lodi', 412, 450, 1], ['y_lodi', 508, 446, 1], ['y_mahout', 62, 440, 0], ['y_mahout', 344, 440, 1]],
  walks: [{ sprite: 'y_powder', path: [[31, 14.6], [14, 15], [26, 16]], speed: 20, pause: 2200 }, { sprite: 'y_spear', path: [[4, 19.5], [28, 19.6]], speed: 14, pause: 2600 }, { sprite: 'q_horse', path: [[22, 11.4], [35, 13.8]], speed: 17, pause: 3600 }],
  smoke: [[262, 122, 0xe8dccc], [284, 126, 0xf4e8d8], [100, 380, 0xd8b888], [316, 392, 0xd8b888], [540, 380, 0xd8b888]], fires: [[242, 156, 22]],
  front: [['y_frontD', 70, 486, { tint: 0xb09a80 }], ['y_frontD', 590, 488, { flip: 1, tint: 0xb09a80 }]],
};

// ------------------------------------------------------------ Constantinople
const TERR = pal('#b0a698', '#c4baaa', '#d6ccba', '#e6dcca', '#f6eedc'), STREET = pal('#7c7078', '#928688', '#a89c98', '#beb2a8', '#d4c8b8'), QUAY = pal('#86807e', '#9c968e', '#b2aa9c', '#c6bcaa', '#dcd2bc'), SEA = pal('#123c5c', '#1a5274', '#246c8c', '#3a8aa4', '#6ab4c0', '#e8f6f0'), GARD = pal('#3c5c38', '#547a46', '#729a56', '#98b86c', '#c8d890'), ISKY = [pal('#8a9cc0', '#9cacc8', '#b0bcd0'), pal('#8898a8', '#98a6b0', '#acb6b8'), pal('#7c8c74', '#90a080', '#a6b290')];
const terr = slab(TERR, 18, 11, pal('#988e88')[0], { worn: 1 }), street = cobble(STREET, pal('#62586a')[0], 6), quay = slab(QUAY, 24, 12, pal('#6e6868')[0], { worn: 1 }), sea = water(SEA), gard = grass(GARD, { flowers: pal('#ffffff', '#e8607a', '#f0c850'), rare: 0.97 }), deck = planks(pal('#5a4034', '#7a5a42', '#987454', '#b48e68', '#ccac84'), 7, true), LSTONE = masonry(pal('#5e5660', '#7c727a', '#968a8c', '#b0a49e', '#cabcae'));
const IRISE = [{ on: [[0, 0, 43, 18]], h: 1, look: LSTONE, tread: pal('#e6dcca', '#b0a698', '#7a7078'), steps: [[6, 7], [20, 23], [36, 37]] }, { on: [[0, 0, 43, 9]], h: 1, look: LSTONE, tread: pal('#f0e6d4', '#b8ae9e', '#7a7078'), steps: [[6, 7], [20, 24], [36, 37]] }];
function istanbul(S) {
  grow(S, { C: ['y_cyp', 'y_cypB'], H: ['y_cyp', 'y_plane', 'y_cypB'], edge: 1, not: ['32,5', '12,5'] }, ISTANBUL); const tall = casts(S, ISTANBUL); if (S.textures.exists('c15_istanbulland')) return 'c15_istanbulland'; const W = S.map.width, sl = swell(W, S.map.height, 60, 5), R = ridges(W, 3, 4, 7, 23), court = soft(S, 'm', '_,m');
  return land(S, 'c15_istanbulland', { rise: IRISE, tall,
    at(x, y, n, r, m) {
      if (y < 20) return hills(R, ISKY, pal('#8cc0e4', '#f8ecd8'), x, y, n, 20); const s = sl(x, y);
      if (y >= 368 || y > 352 && (x < 16 || x > 688)) { if (x > 320 && x < 368 && y < 432) { const e = Math.min(x - 320, 367 - x, 431 - y); return e < 2 ? pal('#3e2c2c')[0] : deck(x, y, n, r, m); } const e = y - 368 - (hash(x >> 3, 2, 3) * 2 | 0); if (e < 0) return QUAY[1]; if (e < 9) return e < 2 ? pal('#5c5a62')[0] : step(pal('#3c3c4c', '#4c4c5a', '#5e5e68', '#6e6c70'), 0.6 - e * 0.05 + n * 0.3 + (x % 19 === 0 || e === 5 ? -0.4 : 0), x, y); if (e < 12) return SEA[(x + (n * 9 | 0)) % 7 < 3 ? 5 : 4]; const sh = x > 316 && x < 374 && y < 440 ? 0.18 : 0; return sea(x, y, Math.max(0, n * 0.9 - (y - 380) / 460 - sh + 0.06), r, m); }
      if (y < 160) { const c = court(x, y) + wob(x, y, 0.02); if (c > 0.5) { const dx = Math.abs(x - 360) % 48, dy = Math.abs(y - 136); return c < 0.6 ? TERR[0] : Math.abs(dx - 24) + dy < 7 && Math.abs(dx - 24) + dy > 4 ? pal('#b87a64')[0] : terr(x, y, n * 0.8 + 0.14, r, m); } const walk = Math.min(Math.abs(y - 134 - wob(x, y, 4)), y > 112 ? Math.abs(x - 600) : 99, y > 100 ? Math.abs(x - 112) - 2 : 99); if (walk < 15 + n * 4) return terr(x, y, n * 0.72 + 0.06, r, m); return gard(x, y, n * 0.8 + 0.1 + s, r, m * 0.8); }
      if (y < 304) { const e = Math.abs(y - 240); if (e < 18) return e > 16 ? STREET[0] : Math.abs(e - 6) < 1 ? STREET[1] : street(x, y, n * 0.8 + 0.22, r, m); if (y > 256 && noise(x, y, 40, 12) + s > 0.66) return gard(x, y, n * 0.7, r, m); return street(x, y, n * 0.84 + 0.03 + s * 0.8, r, m); }
      return m + s < 0.24 ? QUAY[1] : quay(x, y, n * 0.86 + 0.06 + s * 0.5, r, m);
    },
    then(t) { for (let x = 26; x < 690; x += 46) if (Math.abs(x - 344) > 30) { t.R('#3a3440', x, 357, 8, 9); t.R('#7a7280', x, 355, 8, 3); t.R('#a8a0a4', x + 1, 355, 5, 1); } scatter(40, 21, (x, y) => tuft(t, x, y, ['#3c5c38', '#729a56', '#a4c074', '#d8e09c']), [20, 30, 680, 118]); for (const [x, y] of [[90, 330], [420, 338], [560, 328]]) for (let k = 0; k < 26; k++) t.R(k % 3 ? '#c8ac78' : '#8a7048', x + Math.cos(k / 4) * (9 - k * 0.2), y + Math.sin(k / 4) * (4 - k * 0.1), 2, 1); },
  });
}
const ISTANBUL = {
  ground: istanbul, folk, art, more: [], rise: IRISE, haze: [70, '#f8ecd8', 0.4], house: [['c15_aqueduct', 104, 96], ['c15_coffeehouse', 600, 112], ['c15_booth', 360, 224]],
  set: [
    ['y_mosque', 360, 112, 16, 4, 28, 6], ['y_konakB', 224, 100, 13, 4, 15, 5], ['y_konakA', 494, 100, 29, 4, 32, 5], at('y_fount', 15, 8, 18, 8), at('y_fount', 26, 8, 29, 8), at('y_kettle', 39, 9, 41, 9), at('y_kettle', 32, 9, 34, 9), at('y_rose', 3, 7, 4, 7), at('y_roseB', 6, 7, 7, 7), ['y_plane', 30, 142, 1, 8, 2, 8], ['y_judas', 204, 100],
    ...[[4, 'Spice'], [9, 'Ivory'], [15, 'Silver'], [28, 'Arms'], [34, 'Fur'], [39, 'Carpet']].map(([c, k]) => at('y_st' + k, c - 1, 11, c + 1, 11)),
    at('y_customs', 9, 18, 13, 18), at('y_sebil', 31, 18, 33, 18), at('y_stFruit', 15, 18, 17, 18), at('y_stPots', 39, 18, 41, 18), ['y_plane', 456, 304, 28, 18, 28, 18], ['y_plane', 80, 296, 4, 17, 5, 17], ['y_bOtt', 312, 304], ['y_bOtt', 392, 304], at('y_net', 6, 21, 9, 21), at('y_catch', 24, 21, 26, 21), at('m_bales', 33, 20, 35, 20), ['y_rugC', 640, 190, { flat: 1 }], ['q_galley', 160, 446], ['q_cogC', 540, 452],
  ],
  busy: [['y_drinker', 625, 156, 0], ['y_drinker', 512, 158, 0], ['y_waiter', 566, 134, 1], ['y_ladyB', 500, 312, 1], ['y_frank', 440, 344, 1], ['y_sailor', 92, 352, 0]],
  walks: [
    { sprite: 'y_hamal', path: [[12, 20.6], [21.4, 19.8], [21.6, 14.6], [38, 14.8]], speed: 19, pause: 2400 }, { sprite: 'y_lady', path: [[2, 14.3], [18, 14.5]], speed: 14, pause: 3200 }, { sprite: 'y_kid', path: [[17, 17], [25, 16.8], [20, 18]], speed: 34, pause: 900 }, { sprite: 'y_sailor', path: [[21, 25.6], [22, 20.6], [31, 21.2]], speed: 16, pause: 3000 }, { sprite: 'y_kayik', path: [[24, 27.6], [38, 28.2]], speed: 12, pause: 2600 },
  ],
  smoke: [[545, 10, 0xe8e0dc], [524, 32, 0xe8e0dc]], lamps: [[360, 178, { r: 30 }]], front: [['y_frontR', 60, 500, { tint: 0x9890a8 }], ['y_frontC', 676, 494, { tint: 0x8890a0 }]],
};

// ------------------------------------------------------------ Isfahan
const PAVE = pal('#a8845c', '#c09a6c', '#d4b080', '#e6c898', '#f6e0b8'), SOFTE = pal('#8c6a4a', '#a8845c', '#c09c70', '#d6b688', '#ead0a6'), LAWN = pal('#3e6236', '#567e44', '#76a054', '#9cc06c', '#d0dc94'), POOL = pal('#1a6a7a', '#23808e', '#2f9aa4', '#58b8b8', '#94d8cc', '#f0fcf4'), FSKYI = [pal('#b0a0a0', '#bcaea8', '#c8bcb0'), pal('#b4987c', '#c2a688', '#d0b698'), pal('#a08a60', '#b29a6c', '#c4ac7c')];
const pave = slab(PAVE, 16, 10, pal('#967250')[0], { worn: 1 }), softe = earth(SOFTE), lawn = grass(LAWN, { flowers: pal('#ffffff', '#e8506a', '#f0a030'), rare: 0.955 }), pool = water(POOL), BRICKW = (x, t, H, n) => t > 2 && t < 7 ? ((x + (t & 1)) % 8 < 3 ? pal('#2f9ea4')[0] : pal('#e8cfa0')[0]) : masonry(pal('#7a5438', '#a07850', '#b88e60', '#cca474', '#e0bc8c'), 9, 4)(x, t, H, n);
const SRISE = [{ on: [[0, 0, 41, 20]], h: 1, look: BRICKW, tread: pal('#f0d8ac', '#c09a6c', '#8a6848'), steps: [[2, 3], [8, 10], [19, 23], [31, 34], [38, 39]] }, { on: [[0, 0, 41, 9]], h: 1, look: BRICKW, tread: pal('#f0d8ac', '#c09a6c', '#8a6848'), steps: [[2, 3], [11, 13], [18, 24], [29, 31], [38, 39]] }];
function isfahan(S) {
  grow(S, { C: ['y_cyp', 'y_cypB'], J: ['y_rose', 'y_roseB'], edge: 0 }, ISFAHAN); const tall = casts(S, ISFAHAN); if (S.textures.exists('c15_isfahanland')) return 'c15_isfahanland'; const W = S.map.width, sl = swell(W, S.map.height, 60, 5), sq = soft(S, 'fl', 'd,gfl'), gr = soft(S, 'gl', 'd,gfl'), R = ridges(W, 4, 4, 6, 13);
  const inPool = (x, y) => Math.max(Math.min(x - 272, 415 - x, y - 194, 239 - y), y < 100 ? Math.min((x < 336 ? x - 32 : x - 592), (x < 336 ? 63 - x : 623 - x), y - 50, 94 - y) : -99);
  return land(S, 'c15_isfahanland', { rise: SRISE, tall,
    at(x, y, n, r, m) {
      if (y < 14) return hills(R, FSKYI, pal('#9cc8e0', '#fbecd0'), x, y, n, 14); const s = sl(x, y), p = inPool(x, y); if (p >= 0) return p < 3 ? pal('#f4ead6', '#d0c4b0')[p > 1.5 ? 1 : 0] : p < 5 ? POOL[0] : pool(x, y, n * 0.8 + 0.12, r, m); if (p > -4) return (Math.floor((x + y) / 4) % 2) ? pal('#2f8a9a')[0] : pal('#e8dcc0')[0];
      if (y > 176 && y < 336) { const q = sq(x, y); if (q > 0.5) { const bx = Math.min(x - 80, 591 - x), by = Math.min(y - 176, 335 - y), e = Math.min(bx, by); if (e > 5 && e < 11) return Math.abs(((x + y) % 14) - 7) < 3 ? pal('#3a94a0')[0] : PAVE[4]; if (Math.abs(x - 344) < 20 && y > 243) return Math.abs(Math.abs(x - 344) - 18) < 1.4 ? pal('#3a94a0')[0] : slab(PAVE, 10, 10, PAVE[1])(x, y, n * 0.6 + 0.4, r); return m + s < 0.2 ? softe(x, y, n, r, m) : pave(x, y, n * 0.84 + 0.08 + s * 0.6, r, m); } }
      if (y < 160 && gr(x, y) + wob(x, y, 0.05) > 0.5) return lawn(x, y, n * 0.86 + 0.1, r, m * 0.8); const way = Math.abs(y - 256) < 15 + n * 3 && (x < 84 || x > 588); if (way) return pave(x, y, n * 0.8 + 0.1, r, m);
      if (y > 352 && Math.abs(y - 372 - wob(x, y, 5)) > 14 && m + s > 0.78) return lawn(x, y, n * 0.7, r, m); return softe(x, y, n * 0.86 + s + (y < 80 ? 0.12 : 0.04), r, m);
    },
    then(t) { scatter(34, 23, (x, y) => tuft(t, x, y, ['#7a7a40', '#a49a54', '#c8b870', '#e8dca0']), [20, 360, 650, 456]); for (const [x, y] of [[300, 216], [388, 228], [46, 76], [606, 70]]) { t.E('#2c6a44', x, y, 5, 2); t.R('#f8b8d0', x - 1, y - 2, 3, 2); } scatter(30, 28, (x, y) => t.R(hash(x, y, 1) > 0.5 ? '#e8a4c4' : '#fcd8e4', x, y, 2, 1), [90, 180, 580, 330]); },
  });
}
const ISFAHAN = {
  ground: isfahan, folk, art, more: [], rise: SRISE, haze: [60, '#fbeed4', 0.36], house: [['c15_shops', 200, 144], ['c15_shops', 488, 144], ['c15_silkhouse', 152, 416], ['c15_loomhouse', 520, 416], ['c15_painters', 344, 432]],
  set: [
    ['y_shah', 344, 130, 18, 3, 24, 7], ['y_iN', 336, 18], ['y_iN', 336, 490], ['y_iA', 8, 240, { zy: 20 }], ['y_iA', 664, 240, { zy: 20 }], ['y_iB', 8, 464, { zy: 290 }], ['y_iB', 664, 464, { zy: 290 }], ['y_iTower', 14, 242], ['y_iTower', 658, 242], ['y_iTower', 14, 480], ['y_iTower', 658, 480],
    ['y_plane', 134, 62], ['y_judas', 170, 60], ['y_plane', 232, 60], ['y_judas', 450, 60], ['y_plane', 494, 62], ['y_plane', 548, 60], at('y_fount', 20, 13, 22, 13), at('y_ladder', 15, 9, 17, 9), at('y_tiles', 26, 9, 28, 9), ['y_orange', 118, 160, 7, 9, 7, 9], ['y_orange', 280, 160, 17, 9, 17, 9], ['y_orange', 568, 160, 35, 9, 35, 9],
    at('y_stFruit', 9, 18, 11, 18), at('y_stPots', 30, 18, 32, 18), at('y_melons', 9, 20, 11, 20), ['y_rugA', 440, 336, { flat: 1 }], ['y_rugB', 488, 334, { flat: 1 }], at('m_camel', 37, 11, 39, 11), at('m_bales', 35, 13, 36, 13), at('m_camel', 1, 18, 3, 18, { flip: 1 }), ['y_bSaf', 264, 266], ['y_bSaf', 424, 266],
    at('y_dye', 11, 28, 14, 28), at('y_skeins', 4, 27, 7, 27), at('y_cushions', 26, 27, 29, 27), ['y_plane', 256, 408, 15, 24, 16, 24], ['y_judas', 432, 410, 26, 24, 27, 24], ['y_plane', 616, 432, 38, 26, 38, 26], ['y_cyp', 40, 416, 2, 25, 2, 25], ['y_orange', 262, 446, 16, 27, 16, 27], ['y_orange', 408, 446, 25, 27, 25, 27],
  ],
  busy: [['y_tiler', 236, 164, 1], ['y_pwomanB', 146, 324, 1], ['y_pman', 206, 322, 0], ['y_camelman', 600, 214, 1], ['y_gardener', 42, 112, 0], ['y_pwoman', 500, 322, 1]],
  walks: [{ sprite: 'y_pwoman', path: [[8, 11.6], [16, 16.4], [12, 16.8]], speed: 15, pause: 3000 }, { sprite: 'y_pman', path: [[27, 11.4], [35, 16.6]], speed: 14, pause: 3400 }, { sprite: 'y_kidP', path: [[23, 17.5], [25, 18.5], [23, 19.6]], speed: 34, pause: 900 }, { sprite: 'm_camel', path: [[3, 15.6], [15, 15.4]], speed: 13, pause: 4200 }, { sprite: 'y_pwomanB', path: [[14, 22.6], [27, 22.4]], speed: 14, pause: 3000 }],
  hens: [[70, 450], [82, 456]], smoke: [[208, 420, 0xe8dcd0]], lamps: [[200, 132, { r: 26 }], [488, 132, { r: 26 }]], front: [['y_frontC', 34, 500, { tint: 0x8890a0 }], ['y_frontC', 640, 500, { tint: 0x8890a0, flip: 1 }]],
};

// ------------------------------------------------------------ Mughal India
const GREEN = pal('#2e5c34', '#427a40', '#5e9a4e', '#86bc64', '#c0dc8c'), SAND = pal('#96603c', '#b07a4e', '#c89464', '#deb080', '#f0cca0'), REDP = pal('#8a3e2c', '#a24e38', '#b86046', '#cc785a', '#e09878'), WHITE = pal('#c8bcc8', '#dad0d6', '#eae2e2', '#f6f0ec', '#fffcf6'), JUMNA = pal('#2c5c68', '#38707a', '#4a8890', '#6aa6a4', '#a0cabc', '#f4faee'), PLW = pal('#1c5a70', '#246e84', '#2f8698', '#4ea4b0', '#8accc8', '#f4fcf8'), GSKY = [pal('#b0aebc', '#beb8c0', '#ccc4c4'), pal('#a0a89c', '#aeb4a4', '#bec0ae'), pal('#8a9a70', '#9cac7c', '#b0bc8c')];
const green = grass(GREEN, { flowers: pal('#ffffff', '#f07a9a', '#f0b840'), rare: 0.975 }), sandy = earth(SAND), redp = slab(REDP, 14, 9, pal('#74322a')[0], { worn: 1 }), white = slab(WHITE, 16, 12, pal('#b4a8b8')[0], {}), jumna = water(JUMNA), plw = water(PLW);
const MRISE = [{ on: [[14, 0, 29, 10]], h: 1, look: (x, t, H, n) => t < 3 ? WHITE[4] : t > 11 ? REDP[t === 12 ? 4 : 1] : (x % 16 > 3 && x % 16 < 13 && t > 4) ? ((x % 16 < 5 || x % 16 > 11) ? WHITE[1] : pal('#b0a0b4')[0]) : WHITE[2], tread: pal('#fffaf4', '#dcd0d6', '#a898ac'), steps: [[17, 19], [25, 27]] }];
// a flower bed: leafy clumps, with blooms of all sizes that drift from one color to the next
const BLOOM = [pal('#c03a5c', '#f0708c', '#ffc0c8'), pal('#d0c0c0', '#fbf0e4', '#fff8c0'), pal('#d07a24', '#f6b03c', '#fff0a0'), pal('#8a5ab0', '#b88ad8', '#f0dcf8')];
const flowerbed = (x, y) => {
  for (let gy = Math.floor(y / 5) + 1; gy >= Math.floor(y / 5) - 1; gy--) for (let gx = Math.floor(x / 6) - 1; gx <= Math.floor(x / 6) + 1; gx++) {
    if (hash(gx, gy, 61) < 0.3) continue; const cx = gx * 6 + 1 + hash(gx, gy, 62) * 4, cy = gy * 5 + 1 + hash(gx, gy, 63) * 3, d = Math.hypot(x - cx, (y - cy) * 1.15), r = 1.2 + hash(gx, gy, 64) * 1.3; if (d > r) continue;
    const c = BLOOM[Math.floor(noise(gx * 9, gy * 9, 30, 66) * 5.2 + hash(gx, gy, 65) * 0.8) % 4]; return d < 0.7 ? c[2] : y > cy + 0.6 ? c[0] : c[1]; }
  const l = noise(x, y, 5, 67) + (hash(x, y, 68) - 0.5) * 0.35; return GREEN[l > 0.72 ? 3 : l > 0.5 ? 2 : l > 0.3 ? 1 : 0];
};
const beds = (x, y) => { const c = x < 352 ? 240 : 472; return Math.min(16 - Math.abs(x - c), y - 180, 300 - y); };
function mughal(S) {
  grow(S, { C: ['y_cyp'], J: ['y_rose', 'y_marig'], edge: 0 }, MUGHAL); const tall = casts(S, MUGHAL); if (S.textures.exists('c15_mughalland')) return 'c15_mughalland'; const W = S.map.width, sl = swell(W, S.map.height, 70, 5), R = ridges(W, 3, 3, 5, 43), court = soft(S, 'm', '.,mgls'), road = soft(S, ',', '.,mgls');
  return land(S, 'c15_mughalland', { rise: MRISE, tall,
    at(x, y, n, r, m) {
      if (y < 13) return hills(R, GSKY, pal('#a4cce4', '#fbecd8'), x, y, n, 13); if (y < 50) return y < 15 ? JUMNA[5] : jumna(x, y, n * 0.9 + 0.2 - y / 300, r, m); const s = sl(x, y);
      const p = Math.min(x - 336, 383 - x, y - 194, 287 - y); if (p >= 0) return p < 3 ? WHITE[p > 1.5 ? 0 : 4] : p < 5 ? PLW[0] : plw(x, y, n * 0.6 + 0.12, r, m); if (p > -9 && y > 176) return p > -2 ? WHITE[2] : ((x + y) % 12 < 2 && p < -3) ? REDP[2] : white(x, y, n * 0.7 + 0.2, r, m);
      if (court(x, y) + wob(x, y, 0.01) > 0.5) { const star = Math.abs(((x + 8) % 32) - 16) + Math.abs(((y + 8) % 32) - 16); return star < 6 && star > 3.4 ? REDP[2] : star < 1.6 ? pal('#4a8a8a')[0] : white(x, y, n * 0.7 + 0.22, r, m); }
      if (x > 520 && x < 664 && y > 188 && y < 242) { const e = Math.min(x - 520, 663 - x, 241 - y); return e < 2 ? REDP[4] : e > 4 && e < 7 ? WHITE[1] : redp(x, y, n * 0.8 + 0.12, r, m); }
      const b = beds(x, y); if (b > 0) { return b < 2 ? REDP[3] : b < 4 ? GREEN[(x + y) % 3 ? 1 : 2] : flowerbed(x, y); }
      const cross = Math.min(Math.abs(y - 246), 99), near = x > 236 && x < 492; if (near && cross < 7 && y > 190) return cross > 5 ? REDP[1] : redp(x, y, n * 0.8 + 0.2, r, m); const q = road(x, y) + wob(x, y, 0.14); if (q > 0.5) return sandy(x, y, n * 0.9 + 0.08 + s, r, m);
      if (y > 356 && y < 470 && x > 296 && x < 560) { const g = noise(x, y, 26, 8) + s; if (g > 0.58) return sandy(x, y, n * 0.9 + 0.1, r, m); return green(x, y, n * 0.7 + 0.2 + (Math.floor(x / 24) % 2) * 0.07, r, m); } if (y > 340 && x > 496 && Math.abs(y - 376 - wob(x, y, 6)) < 20) return sandy(x, y, n * 0.9, r, m);
      return green(x, y, n * 0.76 + 0.12 + s + (y < 330 && Math.floor((x + y) / 20) % 2 ? 0.05 : 0), r, m * 0.8);
    },
    then(t) {
      const i = S.textures.get('y_taj').getSourceImage(), c = t.c; c.save(); c.beginPath(); c.rect(341, 199, 38, 84); c.clip(); c.globalAlpha = 0.3; c.translate(360, 204); c.scale(0.55, -0.62); c.drawImage(i, -i.width / 2, -i.height); c.restore(); for (let y = 202; y < 282; y += 7) t.A('#1c5a70', 0.5, 342 + (y % 5), y, 32, 1);   // the tomb, upside down in its pool
      scatter(40, 33, (x, y) => tuft(t, x, y, ['#2e5c34', '#5e9a4e', '#98c870', '#d8e8a0']), [20, 74, 680, 456]);
    },
  });
}
const MUGHAL = {
  ground: mughal, folk, art, more: ['k_palm', 'k_palmB'], rise: MRISE, haze: [80, '#fcecd4', 0.4], house: [['c15_mpavilion', 584, 192], ['c15_icecart', 120, 112]],
  set: [
    ['y_mN', 352, 66], ['y_mN', 352, 490], ['y_mA', 8, 320, { zy: 20 }], ['y_mB', 8, 464, { zy: 330 }], ['y_mC', 696, 464, { zy: 20 }], ['y_mTower', 14, 80], ['y_mTower', 690, 80], ['y_mTower', 14, 480], ['y_mTower', 690, 480], ['y_mTower', 14, 322],
    ['y_taj', 360, 160, 18, 5, 26, 9], ['y_tmin', 248, 164, 15, 9, 15, 9], ['y_tmin', 472, 164, 29, 9, 29, 9], ['y_lotus', 360, 284], ['y_lotus', 358, 216, { flip: 1 }],
    at('y_inlay', 25, 13, 27, 13), at('y_blocks', 16, 13, 18, 13), at('y_cushions', 32, 17, 35, 17), ['y_royal', 624, 320, 37, 19, 40, 19], ...[[32, 'Cotton'], [35, 'Silver'], [38, 'Cotton']].map(([c, k]) => at('y_st' + k, c - 1, 22, c + 1, 22)), at('v_cloth', 36, 25, 39, 25),
    ['y_mango', 176, 128, 10, 7, 11, 7], ['y_mangoB', 48, 160, 2, 9, 3, 9], ['y_mango', 164, 234, 9, 14, 10, 14], ['y_mangoB', 40, 262, 2, 15, 2, 15], ['k_palm', 148, 300, 9, 18, 9, 18], ['k_palmB', 496, 128], ['y_mango', 488, 316, 30, 19, 30, 19], ['k_palm', 668, 300, 41, 18, 41, 18], ['y_mangoB', 40, 436, 2, 26, 3, 26], ['y_mango', 316, 448, 19, 27, 20, 27], ['y_mangoB', 590, 460, 36, 28, 37, 28], ['k_palmB', 666, 132], ['y_orange', 508, 212, 31, 12, 31, 12], ['y_orange', 676, 208, 42, 12, 42, 12],
  ],
  busy: [['y_carver', 284, 240, 1], ['y_mguard', 530, 206, 0], ['y_mguard', 640, 206, 1], ['y_sariB', 598, 398, 1], ['y_kidM', 580, 296, 0], ['y_mali', 214, 214, 0]],
  walks: [{ sprite: 'y_polo', path: [[21, 27], [27, 25.4], [22, 26]], speed: 46, pause: 500 }, { sprite: 'y_poloB', path: [[33, 27.6], [22, 24.8], [32, 24.6]], speed: 38, pause: 1500 }, { sprite: 'y_sari', path: [[4, 20.6], [18, 20.4]], speed: 14, pause: 3000 }, { sprite: 'y_runner', path: [[4.4, 7], [4.5, 19]], speed: 30, pause: 1800 }, { sprite: 'y_peacock', path: [[7, 11.4], [11, 12.4]], speed: 8, pause: 4200 }, { sprite: 'y_peacock', path: [[31, 6.2], [38, 5]], speed: 8, pause: 5200 }],
  front: [['y_frontM', 60, 492, { tint: 0x90a090 }], ['y_frontM', 650, 494, { flip: 1, tint: 0x90a090 }]],
};

export const WORLDS = { panipat: PANIPAT, istanbul: ISTANBUL, isfahan: ISFAHAN, mughal: MUGHAL };

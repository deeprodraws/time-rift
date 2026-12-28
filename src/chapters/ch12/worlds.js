// The painted places of chapter 12. Each has its own light, ground and stone.
//   Cuzco     Spanish walls on Inca stone, under terraces and snow peaks
//   Mexico    a new city on the ruins of the old one, out in the lake
//   Havana    a coral stone port stepping down to bright water
//   Spain     Seville on its brown river, and the hall at Valladolid
//   Brazil    gold hills of red earth above the sugar coast. No extra enslaved people are used as scenery
import { land, pal, slab, cobble, weave, dirt, earth, grass, planks, water, furrow, mix, inBox, hash, noise, step, castersOf, stamp } from '../../core/terrain.js';
import { masonry, bank } from '../../core/height.js';
import { roadMap } from '../../core/land.js';
import { FOLK, pick } from './goods.js';
import { BUILDINGS } from './buildings.js';
import { herd } from '../../core/herd.js';

const tall = (S, set) => castersOf(S, S.area.c12.decor.filter(d => !/galleon|canoe|llama/.test(d[0])), set);
const scatter = (n, seed, f, [a, b, c, d]) => { for (let i = 0; i < n; i++) f(a + hash(i, 1, seed) * (c - a), b + hash(i, 2, seed) * (d - b), i); };
const sides = (t, S, keys, y0, y1, skip = [], xs = [6, t.W - 6], gap = 17) => { for (let y = y0; y < y1; y += gap) for (const x of xs) { if (skip.some(o => (o[0] === 'w') === (x < 60) && y > o[1] && y < o[2])) continue; stamp(t, S, keys[Math.floor(hash(x, y, 92) * keys.length)], x + (hash(y, x, 93) - 0.5) * 10, y + 8, hash(y, 4, 91) > 0.5); } };
// far hills under the sky: rows of ridges, the farthest palest
const ridges = (W, base, gap, big, seed) => [0, 1, 2].map(k => Array.from({ length: W + 8 }, (_, x) => base + k * gap + noise(x, k * 9, 64 - k * 14, seed) * big + noise(x, k * 9, 9, seed + 1) * 4));
const hills = (R, cols, sky, x, y, n, h) => { let k = 2; while (k >= 0 && y < R[k][x]) k--; if (k < 0) return mix(sky[0], sky[1], y / h); return step(cols[k], (R[k][x + 5] < R[k][x] ? 0.45 : 0.1) + n * 0.45, x, y); };

// ------------------------------------------------------------ Cuzco
const ICHU = grass(pal('#7a7444', '#908850', '#a69c5e', '#bcb070', '#d4c88c'), { flowers: pal('#c8486a', '#f0e8c8') }), CSTONE = pal('#827c80', '#928c8c', '#a29c98', '#b4aea6', '#c8c2b6'), cstreet = cobble(CSTONE, pal('#5e5862')[0], 5), cplaza = slab(pal('#a89c8c', '#b8ac98', '#c6baa4', '#d4c8b2'), 18, 12, pal('#7a6e68')[0]), cearth = dirt(pal('#8a6a4c', '#9c7a58', '#ae8a66', '#c09c78', '#d2b08c'));
const INCA = masonry(pal('#5e5a64', '#74707a', '#8a868c', '#a09c9e', '#bab6b2'), 13, 8), TERRACE = masonry(pal('#5a5450', '#6e6860', '#847c70', '#9a9282', '#b0a896'), 9, 5), CSTEP = pal('#c8c2b8', '#928c8c', '#524e5a');
const CRISE = [
  { on: [[0, 0, 39, 17]], h: 1, look: INCA, tread: CSTEP, steps: [[4, 5], [18, 22], [34, 36]] },
  { on: [[0, 0, 39, 4]], h: 1, look: TERRACE, tread: CSTEP, steps: [[12, 13], [28, 29]] },
  { on: [[14, 9, 26, 10]], h: 1, look: INCA, tread: CSTEP, steps: [[17, 23]] },
];
CRISE.sky = 64;
function cuzco(S) {
  const W = S.map.width, near = roadMap(W, S.map.height, [[[0, 256], [640, 256]], [[330, 256], [330, 448]], [[330, 310], [130, 384]], [[330, 370], [560, 400]], [[80, 250], [90, 310]], [[560, 250], [560, 320]]]), R = ridges(W, 4, 12, 30, 41);
  return land(S, 'c12_cuzcoland', { rise: CRISE,
    at(x, y, n, r, m) {
      if (y < 64) { if (y > 40 && y > R[2][x]) { const b = (y + noise(x, 3, 40, 4) * 8) % 8; return b < 2 ? step(pal('#6e6860', '#847c70', '#9a9282'), n, x, y) : step(pal('#6a7c44', '#7e9050', '#96a45e'), n, x, y); } const c = hills(R, [pal('#9aa6b8', '#b0bcc8', '#e8eef2'), pal('#7c8898', '#98a4ae', '#f0f4f4'), pal('#6a7450', '#7e885c', '#989f6c')], [[122, 172, 206], [226, 232, 224]], x, y, n, 40); const k = y > R[1][x] ? 1 : 0; return y > R[k][x] && y < R[k][x] + 6 + n * 6 && y < R[2][x] ? [240, 246, 248] : c; }
      if (y < 96) return y < 80 && (x >> 5) % 3 !== 1 ? furrow(pal('#5a4434', '#6e5440', '#84664c'), 8, pal('#6a8a44', '#8aa454', '#b0c070'))(x, y, n, r) : ICHU(x, y, n, r, m);
      if (x > 212 && x < 442 && y > 172 && y < 288) return x < 216 || x > 437 || y > 284 ? CSTONE[0] : cplaza(x, y, n, r);
      if (x > 26 && x < 210 && y > 190 && y < 226) return r > 0.6 ? cearth(x, y, n, r, m) : ICHU(x, y, n, r, m);
      const d = near(x, y) + (n - 0.5) * 7; if (d < 16) return cstreet(x, y, n * 0.8 + 0.2, r, m);
      if (y < 288) return cstreet(x, y, n * 0.75, r, m);
      return d < 19 ? CSTONE[1] : m > 0.55 ? cearth(x, y, n, r, m) : ICHU(x, y, n, r, m);
    },
    tall: tall(S, CUZCO.set),
    then(t) { const { E, R } = t; scatter(26, 81, (x, y) => { E('#6a645e', x, y + 1, 4, 2); E('#b0aaa0', x, y, 3, 1.5); }, [30, 310, 610, 430]); scatter(30, 82, (x, y) => R('#7e8a50', x, y, 3, 1), [30, 100, 610, 280]); },
  });
}
const CUZCO = {
  ground: cuzco, folk: FOLK, art: pick('l_wall', 'l_quena', 'l_ichu', 'l_agave', 'l_mat', 'l_llama', 'l_llama_w', 'l_corn', 't_pots'),
  rise: CRISE, haze: [120, '#dce8f0', 0.34], drop: ['c12_llama@35'], front: [['l_ichu', 60, 462], ['l_agave', 110, 468], ['l_quena', 250, 484], ['l_ichu', 420, 464], ['l_agave', 480, 468], ['l_quena', 610, 486]],
  set: [
    ['l_mat', 480, 232, 28, 14, 31, 14, { flip: 1 }], ['t_pots', 560, 230, 34, 14, 35, 14], ['l_mat', 176, 300, 9, 18, 12, 18], ['l_quena', 590, 118, 36, 6, 37, 6], ['l_quena', 212, 356, 13, 21, 13, 21],
    ['l_corn', 420, 428, 25, 26, 27, 26], ['l_corn', 470, 428, 28, 26, 30, 26], ['l_ichu', 60, 420], ['l_agave', 240, 420], ['l_agave', 600, 330], ['l_ichu', 500, 352], ['l_ichu', 390, 330], ['c12_llama', 560, 424, 35, 25, 35, 25],
  ],
  tiles: { K: 'l_wall', C: 'l_quena', J: 'l_agave' }, walls: [],
  busy: [['l_market', 480, 218, 0], ['l_farmer', 446, 430, 1], ['l_market', 150, 304, 0]],
  walks: [
    { sprite: 'l_llama', path: [[2, 16], [16, 16.4], [36, 16]], speed: 17, beat: 300, pause: 2600 }, { sprite: 'l_herder', path: [[0.8, 16.2], [14.6, 16.6], [34.6, 16.2]], speed: 17, pause: 2700 },
    { sprite: 'l_market', path: [[30, 22.6], [21, 23], [20, 25.6]], speed: 17, pause: 3000 }, { sprite: 'l_kid', path: [[24, 19.4], [29, 19], [23, 22]], speed: 34, pause: 900 }, { sprite: 'l_llama', path: [[32, 24.6], [36.4, 24]], speed: 7, beat: 340, pause: 5200 },
  ],
  hens: [[210, 410], [80, 408]], smoke: [[150, 80], [520, 62], [130, 300]],
};

// ------------------------------------------------------------ Mexico City
const lake = water(pal('#4a7a80', '#56888c', '#66989a', '#7eaeaa', '#a4c8bc', '#ecf2e0')), mearth = dirt(pal('#a08c74', '#b09c82', '#c0ac92', '#d0bea4', '#e2d2b8')), mgrass = grass(pal('#5a7448', '#6c8854', '#809c62', '#98b074', '#b6c88e'), { flowers: pal('#e8703a', '#f0c850') }), mplaza = slab(pal('#b8a498', '#c6b2a4', '#d4c0b2', '#e2d0c2'), 16, 16, pal('#8a7470')[0]), logs = planks(pal('#4e3a30', '#6e5240', '#866650', '#9c7a60', '#b49074'), 6), TEZ = pal('#5e2e30', '#74383a', '#8a4644', '#9e5850', '#b8746a');
const OLDSTONE = masonry(TEZ, 12, 7), MSTEP = pal('#d8c8b8', '#a08c80', '#5a4448'), milpa = furrow(pal('#4e3c30', '#604a3a', '#765a46'), 8, pal('#5a9044', '#7aac54', '#a8cc70'));
const MRISE = [
  { on: [[7, 6, 41, 15]], h: 1, look: OLDSTONE, tread: MSTEP, steps: [[9, 11], [17, 22], [36, 38]], side: [{ at: 'w', rows: [14, 15], w: 1 }] },
  { on: [[13, 6, 27, 9]], h: 1, look: OLDSTONE, tread: MSTEP, steps: [[14, 25]] },
];
const PLOTS = [[8, 84, 44, 122], [50, 72, 84, 112], [12, 136, 60, 176], [10, 264, 50, 300], [58, 272, 84, 330], [14, 316, 48, 356]];
function mexico(S) {
  const W = S.map.width, near = roadMap(W, S.map.height, [[[96, 240], [672, 240]], [[320, 240], [320, 400]], [[600, 240], [600, 320], [672, 320]], [[160, 256], [168, 350], [320, 366]], [[320, 368], [460, 380]]]), R = ridges(W, 8, 9, 22, 57);
  const peak = x => Math.min(6 + Math.abs(x - 470) * 0.3, 9 + Math.abs(x - 560) * 0.42);
  return land(S, 'c12_mexicoland', { rise: MRISE,
    at(x, y, n, r, m) {
      if (y < 44) { const p = peak(x); if (y > p && y < R[1][x]) return y < p + 7 + n * 6 ? [240, 242, 240] : step(pal('#8e94a8', '#a0a6b6', '#b4b8c2'), (x > 470 && x < 515) || x > 560 ? n * 0.4 : 0.4 + n * 0.5, x, y); return hills(R, [pal('#a8b0be', '#b4bcc6', '#c2cace'), pal('#8a9ca0', '#98aaa8', '#a8b8b0'), pal('#6a8878', '#7a9884', '#8ea890')], [[146, 190, 212], [240, 230, 208]], x, y, n, 36); }
      if (y >= 224 && y < 256 && x < 112) return y < 227 || y > 252 ? pal('#4e3a30')[0] : logs(y, x, n);
      const e = 100 + noise(0, y, 20, 8) * 8 - (y < 84 || y > 396 ? 0 : 0);
      if (x < e || y < 84 + noise(x, 0, 18, 9) * 5 || y > 400) {
        for (const b of PLOTS) if (inBox(x, y, b)) return inBox(x, y, [b[0] + 2, b[1] + 2, b[2] - 2, b[3] - 3]) ? milpa(x, y, n, r) : y > b[3] - 4 ? pal('#4e3c30')[0] : pal('#7a9a58')[0];
        return y > 400 && y < 404 ? [226, 236, 226] : lake(x, y, n, r, m);
      }
      if (y > 384) return y < 387 ? TEZ[4] : (y - 387) % 7 < 1 || (x + ((y - 387) / 7 | 0) * 7) % 14 < 1 ? TEZ[0] : step(TEZ, 0.25 + n * 0.45, x, y);   // the stone edge of the island
      if (x > 212 && x < 420 && y > 150 && y < 226) return x < 216 || x > 415 || y > 222 ? TEZ[2] : mplaza(x, y, n, r);
      const d = near(x, y) + (n - 0.5) * 8; if (d < 15) return mearth(x, y, n, r, m); if (d < 18 && r > 0.5) return pal('#b09c82')[0];
      if (y < 256) return r > 0.93 ? TEZ[3] : mearth(x, y, n * 0.8, r, m);   // broken red plaster in the dust
      return mgrass(x, y, n, r, m);
    },
    tall: tall(S, MEXICO.set),
    then(t) { const { E, R } = t; scatter(46, 83, (x, y, i) => R(['#8a4644', '#3f8a8a', '#e2d2b8'][i % 3], x, y, 3, 2), [420, 160, 650, 250]); for (const [x, y, w] of [[90, 200, 6], [40, 384, 8], [200, 424, 9], [560, 430, 10]]) { E('#8ab468', x, y, w, 3); E('#c8dc98', x - 2, y - 1, w * 0.4, 1.4); } },
  });
}
const MEXICO = {
  ground: mexico, folk: FOLK, more: [], art: pick('l_agave', 'l_mat', 'l_rubble', 'l_corn', 't_pots', 't_tree', 't_reeds', 't_dugout', 't_bush'),
  rise: MRISE, haze: [110, '#f0ecd8', 0.3], front: [['t_reeds', 60, 462], ['t_reeds', 84, 468], ['t_reeds', 300, 466], ['t_reeds', 500, 462], ['t_reeds', 524, 470], ['t_reeds', 640, 464]],
  set: [
    ['k_marble', 420, 266, 24, 16, 27, 16], ['k_bricks', 470, 224, 28, 13, 30, 13], ['l_rubble', 540, 200, 32, 11, 35, 11], ['l_mat', 268, 332, 15, 20, 18, 20], ['t_pots', 384, 306, 23, 18, 25, 18], ['l_mat', 550, 384, 33, 23, 35, 23], ['l_agave', 180, 300], ['l_agave', 400, 372], ['l_corn', 240, 386, 14, 23, 16, 23],
    ['t_dugout', 60, 206], ['t_reeds', 92, 420], ['t_reeds', 380, 424], ['t_reeds', 100, 130],
  ],
  tiles: { Q: 't_tree' }, walls: [],
  busy: [['l_mason', 400, 172, 1], ['l_mason', 452, 226, 0], ['l_market', 550, 372, 0], ['l_farmer', 66, 100, 0]],
  walks: [
    { sprite: 'l_farmer', path: [[1, 15], [12, 15], [24, 14.6]], speed: 18, pause: 2600 }, { sprite: 'l_market', path: [[38, 19.6], [24, 21], [19.6, 23]], speed: 17, pause: 2800 }, { sprite: 'l_friar', path: [[15, 11.4], [22, 12.2]], speed: 13, pause: 4200 },
    { sprite: 'l_kid', path: [[21, 18.4], [17, 19.8], [20, 22]], speed: 34, pause: 900 },
  ],
  hens: [[330, 380], [342, 372]], smoke: [[190, 290], [470, 320]], sways: [{ key: 't_dugout', x: 520, y: 424, to: { x: 496, y: 426 }, ms: 5200 }],
};

// ------------------------------------------------------------ Havana
const CORAL = pal('#c0a884', '#ceb692', '#dac4a2', '#e6d4b4', '#f2e4ca'), hstreet = cobble(CORAL, pal('#987e66')[0], 5), hslab = slab(CORAL, 18, 11, pal('#a08868')[0]), hgrass = grass(pal('#3f7444', '#4f8a4c', '#64a058', '#80b668', '#a8cc84'), { flowers: pal('#f05a7a', '#f8e070') }), caribe = water(pal('#1e7a92', '#2a8ea2', '#3aa2b0', '#58bcc0', '#8cd8d0', '#f4fcf4')), pier = planks(pal('#5a4438', '#7a5e4a', '#947459', '#ac8a6c', '#c6a684'), 6);
const REEF = masonry(pal('#8e745e', '#a88c70', '#c0a484', '#d4ba98', '#e8d2b2'), 14, 8), HSTEP = pal('#f0e2c8', '#c0a484', '#6e5648');
const HRISE = [
  { on: [[0, 0, 39, 12]], h: 1, look: REEF, tread: HSTEP, steps: [[2, 5], [16, 21], [26, 28]] },
  { on: [[0, 0, 39, 7]], h: 1, look: REEF, tread: HSTEP, steps: [[6, 8], [16, 20], [27, 29], [34, 36]] },
  { on: [[0, 0, 39, 1]], h: 1, look: bank(pal('#6a5a44', '#86725a', '#a08c6e', '#bca888', '#d6c4a2')), rough: 5, tread: HSTEP, steps: [[10, 11], [36, 38]] },
];
function havana(S) {
  const near = roadMap(S.map.width, S.map.height, [[[20, 118], [620, 118]], [[296, 110], [300, 256]], [[60, 200], [580, 196]], [[120, 118], [70, 256]], [[460, 118], [440, 256]], [[176, 20], [180, 60]], [[600, 20], [590, 60]]]);
  return land(S, 'c12_havanaland', { rise: HRISE,
    at(x, y, n, r, m) {
      if (y >= 256 && y < 400 && ((x >= 48 && x < 96) || (x >= 416 && x < 464))) return [48, 94, 416, 462].some(k => x >= k && x < k + 2) ? pal('#5a4438')[0] : pier(x, y, n);
      if (y > 279) return y < 282 ? [240, 250, 244] : y < 288 && r > 0.6 ? pal('#8cd8d0')[0] : caribe(x, y, n, r, m);
      if (y > 262) { const k = Math.floor((y - 262) / 6); return y < 265 ? CORAL[4] : (y - 262) % 6 < 1 || (x + k * 8) % 16 < 1 ? pal('#7e6450')[0] : step(pal('#94785e', '#a88c70', '#bca082'), n * 0.8 - (y > 274 ? 0.3 : 0), x, y); }
      if (y > 246) return y < 249 ? CORAL[0] : hslab(x, y, n, r);
      if (y < 46 + noise(x, 1, 14, 5) * 6) return hgrass(x, y, n, r, m);
      const d = near(x, y) + (n - 0.5) * 6; if (d < 15) return hslab(x, y, n * 0.8 + 0.2, r); if (m > 0.72 && y > 60) return hgrass(x, y, n, r, m);
      return hstreet(x, y, n * 0.8, r, m);
    },
    tall: tall(S, HAVANA.set),
    then(t) { const { E, R } = t; sides(t, S, ['k_palm', 'k_palmB', 't_tree'], 60, 250); scatter(28, 85, (x, y) => R('#8aa860', x, y, 3, 1), [30, 60, 610, 240]); for (const [x, y] of [[140, 300], [560, 310], [600, 380], [30, 420], [500, 430]]) { E('#58bcc0', x, y, 16, 5, 0.6); E('#2a7a8a', x + 3, y + 1, 9, 2.6, 0.5); } },
  });
}
const HAVANA = {
  ground: havana, folk: FOLK, more: ['t_tree'], art: pick('l_havrow', 'l_tub', 'l_mat', 't_tree', 't_bush', 't_front', 'l_agave'),
  rise: HRISE, haze: [100, '#f8ecd4', 0.3], front: [['k_palm', 200, 480], ['k_palmB', 620, 484], ['k_barge', 520, 462]],
  set: [
    ['l_havrow', 320, 24, 1, 0, 38, 0], ['k_palm', 200, 34, 12, 1, 12, 1], ['k_palmB', 408, 34, 25, 1, 25, 1], ['k_palm', 568, 34, 35, 1, 35, 1],
    ['k_stallA', 200, 176, 10, 10, 14, 10], ['k_fishstall', 90, 178, 4, 10, 6, 10], ['l_tub', 180, 122, 11, 7, 11, 7], ['l_tub', 380, 122, 23, 7, 23, 7], ['l_mat', 100, 238, 5, 14, 7, 14], ['t_bush', 560, 116], ['l_agave', 40, 124],
    ['k_rowboat', 120, 330], ['k_rowboat', 500, 320, null, null, null, null, { flip: 1 }],
  ].map(s => s.filter(v => v !== null)),
  tiles: {}, walls: [],
  busy: [['l_market', 210, 160, 0], ['l_porter', 176, 212, 1], ['l_farmer', 80, 164, 0], ['l_lady', 440, 164, 1]],
  walks: [
    { sprite: 'l_porter', path: [[4, 20], [4, 15], [13, 15], [17, 15]], speed: 20, pause: 2400 }, { sprite: 'l_lady', path: [[32, 8.8], [22, 9.4], [12, 9]], speed: 16, pause: 3000 }, { sprite: 'l_friar', path: [[10, 3.4], [31, 3.2]], speed: 14, pause: 4000 },
    { sprite: 'l_kid', path: [[24, 9], [27, 11.4], [21, 11.4]], speed: 34, pause: 900 }, { sprite: 'k_goat', path: [[8, 1], [16, 1.2]], speed: 7, beat: 340, pause: 5200 },
  ],
  hens: [[240, 190], [252, 184]], smoke: [[110, 60], [470, 60]],
};

// ------------------------------------------------------------ Seville and Valladolid
const ALB = pal('#c49a5c', '#d2aa6c', '#deba7e', '#e8ca94', '#f2dcb0'), sand = dirt(ALB), sherr = weave(pal('#a86044', '#b86e50', '#c67e5e', '#d49072'), pal('#7e4636')[0]), sstone = slab(pal('#b8a890', '#c6b69e', '#d4c4ac', '#e2d4be'), 18, 12, pal('#8a7a68')[0]), sgrass = grass(pal('#6a7440', '#7e884c', '#949c5c', '#acb070', '#c6c88e'), { flowers: pal('#d6432e', '#f0e0a0') }), guad = water(pal('#5a6e58', '#6a7e64', '#7c9072', '#94a684', '#b4c09c', '#f0ecd0'));
const BRICK = (x, t, H, n) => t < 3 ? pal('#ecd8b4')[0] : t % 4 === 0 || (x + (t >> 2) * 5) % 10 === 0 ? pal('#7e4434')[0] : step(pal('#a85a40', '#b86a4c', '#c87e5c'), n, x, t), SSTEP = pal('#f0e0c0', '#c49a78', '#6e4638');
const SRISE = [
  { on: [[0, 0, 41, 16]], h: 1, look: BRICK, tread: SSTEP, steps: [[8, 10], [15, 17], [22, 24], [30, 35]] },
  { on: [[0, 0, 41, 10]], h: 1, look: BRICK, tread: SSTEP, steps: [[7, 9], [18, 22], [31, 35]] },
  { on: [[0, 0, 41, 3]], h: 1, look: BRICK, tread: SSTEP, steps: [[13, 15], [25, 26]] },
];
function spain(S) {
  const near = roadMap(S.map.width, S.map.height, [[[30, 210], [400, 206], [420, 330]], [[136, 150], [150, 330]], [[320, 150], [320, 206]], [[264, 206], [264, 310]], [[420, 326], [660, 330]], [[448, 320], [448, 448]], [[530, 150], [530, 330]], [[400, 100], [416, 206]]]);
  return land(S, 'c12_spainland', { rise: SRISE,
    at(x, y, n, r, m) {
      if (x >= 128 && x < 176 && y >= 320 && y < 432) return x < 130 || x > 173 ? pal('#5a4438')[0] : pier(x, y, n);
      if (x < 414 && y > 326) {
        if (y < 348 || x > 406) { const k = Math.floor((y - 326) / 6); return y < 329 ? pal('#ecd8b4')[0] : (y - 326) % 6 < 1 || (x + k * 8) % 16 < 1 ? pal('#74584a')[0] : step(pal('#94785e', '#a88c70', '#bca082'), n * 0.7, x, y); }
        return y < 350 ? [240, 240, 220] : guad(x, y, n, r, m);
      }
      if (x > 446 && x < 626 && y > 188 && y < 272) return x < 450 || x > 621 || y > 268 ? pal('#8a7a68')[0] : sstone(x, y, n, r);
      if (y < 52) return m > 0.45 ? sgrass(x, y, n, r, m) : sand(x, y, n, r, m);
      const d = near(x, y) + (n - 0.5) * 7;
      if (x < 410) { if (y > 300) return sstone(x, y, n * 0.85, r); return d < 15 ? sherr(x, y, n, r) : sand(x, y, n, r, m); }
      if (d < 14) return sand(x, y, n, r, m); if (d < 17) return ALB[0];
      return sgrass(x, y, n, r, m);
    },
    tall: tall(S, SPAIN.set),
    then(t) { const { R } = t; sides(t, S, ['l_cypress', 'l_olive', 'l_cypress'], 70, 330); sides(t, S, ['l_cypress', 'l_olive'], 340, 440, [], [t.W - 6]); scatter(40, 87, (x, y, i) => R(i % 2 ? '#f2dcb0' : '#a87e48', x, y, 2, 1), [30, 100, 400, 300]); },
  });
}
const SPAIN = {
  ground: spain, folk: FOLK, art: pick('l_sevrow', 'l_giralda', 'l_cypress', 'l_olive', 'l_orange', 'l_tub', 'l_agave'),
  rise: SRISE, haze: [110, '#f8e4c0', 0.32], drop: ['c12_crates@4'], front: [['l_cypress', 500, 478], ['l_olive', 620, 476], ['l_orange', 560, 480], ['k_barge', 60, 462]],
  set: [
    ['l_giralda', 200, 62, 11, 0, 13, 2], ['l_sevrow', 336, 26, 1, 0, 40, 0], ['c12_crates', 72, 318, 3, 19, 5, 19],
    ['l_orange', 216, 160, 13, 9, 13, 9], ['l_orange', 392, 160, 24, 9, 24, 9], ['l_orange', 40, 170, 2, 10, 2, 10], ['l_orange', 216, 256, 13, 15, 13, 15], ['l_orange', 312, 256, 19, 15, 19, 15], ['l_olive', 470, 400, 29, 24, 29, 24], ['l_olive', 600, 412, 37, 25, 37, 25], ['l_olive', 530, 420, 33, 25, 33, 25],
    ['k_stallA', 146, 250, 6, 15, 11, 15], ['k_hoist', 376, 336, 22, 20, 24, 20, { fade: 1 }], ['l_agave', 640, 420], ['l_agave', 660, 200], ['k_rowboat', 60, 390], ['l_cypress', 446, 186, 27, 11, 27, 11], ['l_cypress', 630, 186, 39, 11, 39, 11],
  ],
  tiles: { J: 'l_tub' }, walls: [],
  busy: [['l_market', 150, 234, 0], ['l_porter', 100, 316, 1], ['l_farmer', 550, 416, 0]],
  walks: [
    { sprite: 'l_porter', path: [[9, 24], [9, 19], [18, 19]], speed: 20, pause: 2400 }, { sprite: 'l_lady', path: [[3, 13.6], [16, 13], [24, 13.4]], speed: 16, pause: 2800 }, { sprite: 'l_friar', path: [[29, 19], [38, 19.4]], speed: 14, pause: 4000 },
    { sprite: 'l_kid', path: [[17, 14.2], [22, 14.6], [17, 13]], speed: 34, pause: 900 }, { sprite: 'k_goat', path: [[30, 26], [34, 26.4]], speed: 7, beat: 340, pause: 5200 },
  ],
  hens: [[580, 390], [592, 396]], smoke: [[330, 60]],
};

// ------------------------------------------------------------ Brazil
const TERRA = pal('#94442f', '#a8523a', '#ba6448', '#cc7a5a', '#dc9676'), red = dirt(TERRA), bgrass = grass(pal('#2c6638', '#3a7a40', '#4e904a', '#6aa85a', '#94c278'), { flowers: pal('#f0508a', '#f8d850') }), creek = water(pal('#5a7a64', '#6a8c70', '#7ea07e', '#9ab692', '#c0d0a8', '#f8f0c8')), atl = water(pal('#1f6e88', '#2a829a', '#3a96a8', '#58b0b8', '#90d0c8', '#f4fbf2')), beach = earth(pal('#d8bc8c', '#e4cc9e', '#eed8b0', '#f6e4c4', '#fcf0d8'));
const REDBANK = bank(pal('#5e2a28', '#7e3a30', '#9c4c3a', '#b8624a', '#d28466')), BLOG = pal('#c89c68', '#94683f', '#4a3024');
const BRISE = [
  { on: [[0, 0, 41, 21]], h: 1, look: REDBANK, rough: 5, tread: BLOG, steps: [[14, 17], [27, 29], [34, 36]] },
  { on: [[0, 0, 41, 12]], h: 2, look: REDBANK, rough: 7, tread: BLOG, steps: [[14, 17], [21, 22], [38, 39]] },
];
BRISE.sky = 48;
function brazil(S) {
  const W = S.map.width, near = roadMap(W, S.map.height, [[[0, 80], [250, 80]], [[256, 50], [256, 408]], [[256, 304], [620, 304]], [[256, 80], [340, 122], [470, 122], [620, 122]], [[620, 122], [628, 304]], [[470, 264], [470, 304]], [[256, 344], [130, 346]], [[560, 304], [570, 352], [600, 404]], [[450, 304], [452, 380], [580, 396]], [[256, 128], [360, 200], [360, 300]]]), R = ridges(W, 6, 10, 26, 71), sy = x => 159 + Math.sin(x / 38) * 3, shore = x => 408 + Math.sin(x / 44) * 4 + noise(x, 0, 18, 3) * 6;
  return land(S, 'c12_brazilland', { rise: BRISE,
    at(x, y, n, r, m) {
      if (y < 48) return hills(R, [pal('#84a8a8', '#94b6ae', '#a8c4b8'), pal('#4e7e6a', '#5e9074', '#76a484'), pal('#2c5c3c', '#3a7046', '#528650')], [[150, 200, 216], [246, 234, 204]], x, y, n, 40);
      if (x >= 576 && x < 624 && y >= 396) return x < 578 || x > 621 ? pal('#5a4438')[0] : pier(x, y, n);
      const e = shore(x); if (y > e) { const d = y - e; return d < 3 || (d > 10 && d < 12 && n > 0.4) ? [246, 250, 240] : atl(x, y, n, r, m); }
      if (y > 392 + noise(x, 2, 22, 6) * 8) return beach(x, y, n, r, m);
      if (x >= 224 && x < 272 && y > 140 && y < 180) return pier(y, x, n);
      const w = Math.abs(y - sy(x)), end = x > 484 ? (x - 484) * 1.1 : 0; if (x < 504 && w < 15 - end) return w > 12.5 - end ? TERRA[0] : r > 0.988 ? [250, 222, 110] : creek(x, y, n, r, m);
      if (x < 504 && w < 27 - end + n * 5) return mix(red(x, y, n, r, m), [236, 206, 160], 0.45);
      if (x > 14 && x < 146 && ((y > 50 && y < 62) || (y > 96 && y < 128))) return red(x, y, n * 0.8, r, m);   // diggings
      const d = near(x, y) + (n - 0.5) * 11; if (d < 13) return red(x, y, n, r, m); if (d < 16 && r > 0.5) return TERRA[1];
      return bgrass(x, y, n, r, m);
    },
    tall: tall(S, BRAZIL.set),
    then(t) { const { E } = t; for (const [x0, y0, x1, y1] of [[34, 250, 98, 288], [310, 246, 358, 256], [34, 378, 98, 388], [324, 330, 460, 336]]) for (let y = y0; y <= y1; y += 9) for (let x = x0; x <= x1; x += 17) stamp(t, S, 'l_cane', x + (y % 2) * 6, y, hash(x, y, 8) > 0.5); sides(t, S, ['t_giant', 't_tree', 't_tree'], 70, 392, [['w', 58, 112]]); for (let x = 552; x < 650; x += 22) stamp(t, S, 't_tree', x, 66); for (const [x, y] of [[40, 116], [84, 108], [120, 120]]) { E('#5e2a28', x, y, 9, 4); E('#8a4030', x - 1, y - 1, 6, 2); } for (const [x, y, w] of [[496, 158, 12], [508, 170, 9], [486, 176, 8]]) { E('#4a4244', x, y + 2, w, w * 0.5); E('#8a7e78', x - 1, y - 1, w * 0.8, w * 0.38); E('#b4a89c', x - 3, y - 2, w * 0.35, w * 0.16); } },
  });
}
const BRAZIL = {
  ground: brazil, folk: FOLK, more: ['t_giant'], art: pick('l_cane', 'l_loaf', 't_tree', 't_giant', 't_bush', 't_fern', 't_front', 't_pan', 't_dugout', 'l_sluice', 'l_barrow', 't_pots', 'l_mat'),
  rise: BRISE, haze: [110, '#f0ecd0', 0.36], drop: ['c12_dyewood@36', 'c12_dyewood@39', 'c12_sugarloaf@22'], front: [['k_palm', 60, 536], ['k_palmB', 330, 540], ['t_front', 180, 552], ['k_palm', 480, 538]],
  set: [
    ['l_sluice', 100, 136, 4, 7, 7, 7], ['l_barrow', 190, 138, 11, 7, 12, 7], ['t_giant', 370, 98, 22, 5, 22, 5], ['t_tree', 340, 70, 21, 3, 21, 3], ['t_giant', 550, 196, 34, 11, 34, 11], ['c12_dyewood', 592, 200, 36, 11, 37, 11],
    ['t_tree', 60, 258, 3, 15, 3, 15], ['t_giant', 370, 292, 23, 17, 23, 17], ['t_tree', 570, 280, 35, 16, 35, 16], ['l_loaf', 288, 352, 17, 21, 18, 21], ['c12_dyewood', 620, 350, 38, 21, 39, 21], ['t_pots', 440, 350, 26, 21, 28, 21],
    ['k_palm', 120, 406, 7, 25, 7, 25], ['k_palmB', 330, 408, 20, 25, 20, 25], ['k_palm', 500, 406, 31, 25, 31, 25], ['t_dugout', 400, 404, 22, 25, 27, 25], ['t_fern', 300, 220], ['t_fern', 420, 214], ['t_bush', 660, 260], ['t_fern', 540, 380], ['t_bush', 300, 330], ['k_barge', 160, 456],
  ],
  tiles: {}, walls: [[31, 9, 31, 10]],
  busy: [['l_muleteer', 200, 142, 1], ['l_market', 440, 334, 0]],
  walks: [
    { sprite: 'l_muleteer', path: [[2, 4.6], [14.6, 4.8], [15.6, 12]], speed: 18, pause: 2600 }, { sprite: 'l_friar', path: [[28, 18.4], [36, 18.6]], speed: 14, pause: 4000 }, { sprite: 'l_porter', path: [[37, 27], [37, 24.4], [30, 23.6]], speed: 20, pause: 2400 },
    { sprite: 'l_kid', path: [[20, 18.4], [25, 19.2]], speed: 34, pause: 1000 }, { sprite: 'k_goat', path: [[18, 6], [20.6, 6.4]], speed: 7, beat: 340, pause: 5200 },
  ],
  hens: [[590, 118], [602, 124], [520, 330]], smoke: [[590, 40]],
};
CUZCO.art = { ...CUZCO.art, ...herd('c12_llama') };   // the old llama, redrawn
export const WORLDS = { cuzco: CUZCO, mexico: MEXICO, havana: HAVANA, spain: SPAIN, brazil: BRAZIL };
// the redrawn buildings stand in for the old ones, and each city gets its own houses in place of one shared house
Object.assign(CUZCO.art, BUILDINGS);
CUZCO.swap = { c12_casa: 'b_casacuz' }; MEXICO.swap = { c12_casa: 'b_casamex', 'c12_casa@28': 'b_casamex2' }; HAVANA.swap = { c12_casa: 'b_casahav', 'c12_casa@28': 'b_casahav2' }; SPAIN.swap = { c12_casa: 'b_casasev' }; BRAZIL.swap = { c12_casa: 'b_casabra' };

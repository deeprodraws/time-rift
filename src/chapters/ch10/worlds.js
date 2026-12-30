// The painted places of chapter 10. Each has its own light, ground and stone.
//   Harbor      a Portuguese shipyard: golden stone streets going down to a cold blue Atlantic
//   Hispaniola  red earth, maize and palms, where the first Spanish houses stand beside older ones
//   Potosi      a cold brown town under the great red silver mountain
//   Mine        cut rock, pit props and threads of silver, lit by torches
//   Macao       grey granite steps under banyans, Portuguese arcades beside glazed Chinese roofs
import { land, pal, slab, cobble, dirt, earth, grass, planks, water, furrow, mix, hash, noise, step, castersOf, stamp } from '../../core/terrain.js';
import { masonry, bank } from '../../core/height.js';
import { roadMap } from '../../core/land.js';
import { FOLK, NEW, pick } from './goods.js';
import { BUILDINGS } from './buildings.js';
import { herd } from '../../core/herd.js';

const tall = (S, set) => castersOf(S, S.area.c10.decor.filter(d => !/caravel|junk|dutch/.test(d[0])), set.filter(s => !/hull|caravel|sampan|rowboat|_row|dugout/.test(s[0])));
const scatter = (n, seed, f, [a, b, c, d]) => { for (let i = 0; i < n; i++) f(a + hash(i, 1, seed) * (c - a), b + hash(i, 2, seed) * (d - b), i); };
const sides = (t, S, keys, y0, y1, xs = [6, t.W - 6], gap = 17) => { for (let y = y0; y < y1; y += gap) for (const x of xs) stamp(t, S, keys[Math.floor(hash(x, y, 92) * keys.length)], x + (hash(y, x, 93) - 0.5) * 10, y + 8, hash(y, 4, 91) > 0.5); };
const ridges = (W, base, gap, big, seed) => [0, 1, 2].map(k => Array.from({ length: W + 8 }, (_, x) => base + k * gap + noise(x, k * 9, 64 - k * 14, seed) * big + noise(x, k * 9, 9, seed + 1) * 4));
const hills = (R, cols, sky, x, y, n, h) => { let k = 2; while (k >= 0 && y < R[k][x]) k--; if (k < 0) return mix(sky[0], sky[1], y / h); return step(cols[k], (R[k][x + 5] < R[k][x] ? 0.45 : 0.1) + n * 0.45, x, y); };
const PIER = pal('#5a4438', '#7a5e4a', '#947459', '#ac8a6c', '#c6a684'), pier = planks(PIER, 6);
const jetty = (x, y, n, a, b) => x < a + 2 || x >= b - 2 ? PIER[0] : pier(x, y, n);
// the stone front of a quay, wet and green at the foot
const quay = (p, joint) => (x, y, n, top) => { const k = Math.floor((y - top) / 6), v = y - top; return v < 3 ? p[4] : v % 6 < 1 || (x + k * 8) % 16 < 1 ? joint : v > 11 ? step(pal('#4a5a4c', '#5e6e54', '#76825e'), n, x, y) : step(p.slice(0, 4), n * 0.8 - v * 0.02, x, y); };
const ripples = (t, cols, list) => { for (const [x, y] of list) { t.E(cols[0], x, y, 16, 5, 0.5); t.E(cols[1], x + 3, y + 1, 9, 2.6, 0.45); } };

// ------------------------------------------------------------ the Portuguese harbor
const LIOZ = pal('#b49a74', '#c6ac84', '#d6be96', '#e4d0aa', '#f2e2c2'), hcob = cobble(LIOZ, pal('#8c7256')[0], 5), hslab = slab(pal('#a89880', '#baaa90', '#cabca2', '#dacdb4'), 18, 11, pal('#7e6e60')[0]), hsand = earth(pal('#b08a60', '#c09a6c', '#d0ac7c', '#dcbc8e', '#ead0a6')), hgrass = grass(pal('#66763e', '#7c8a48', '#949e56', '#b0b46a', '#cfcc8c'), { flowers: pal('#d6432e', '#f0c840', '#f4f0e0') }), atlantic = water(pal('#1d4f7a', '#276090', '#3474a2', '#4a8cb4', '#74b0cc', '#eef8f6'));
const HFACE = masonry(pal('#8a7460', '#a48c72', '#bca488', '#d2bc9e', '#e8d6b8'), 14, 8), HTREAD = pal('#f2e4c8', '#bca488', '#6a5648');
const HRISE = [
  { on: [[0, 0, 43, 13]], h: 1, look: HFACE, tread: HTREAD, steps: [[4, 6], [20, 24], [33, 35]] },
  { on: [[0, 0, 43, 8]], h: 1, look: HFACE, tread: HTREAD, steps: [[6, 8], [17, 20], [28, 30], [39, 41]] },
];
function harbor(S) {
  const W = S.map.width, near = roadMap(W, S.map.height, [[[20, 124], [690, 124]], [[336, 150], [360, 330]], [[116, 150], [84, 320]], [[660, 150], [560, 230], [630, 320]], [[30, 190], [680, 186]], [[20, 290], [690, 290]]]), wall = quay(LIOZ, pal('#74604e')[0]);
  return land(S, 'c10_harborland', { rise: HRISE,
    at(x, y, n, r, m) {
      if (y >= 322 && ((x >= 48 && x < 96) || (x >= 608 && x < 656)) && y < 452) return jetty(x, y, n, x < 100 ? 48 : 608, x < 100 ? 96 : 656);
      if (x >= 318 && x < 402 && y >= 316 && y < 338) return jetty(x, y, n, 318, 402);
      if (x > 124 && x < 280 && y > 320 && y < 412) { const e = (y - 330) * 0.12; if (x > 130 + e && x < 274 - e) return (x + 6) % 24 < 5 ? step(pal('#6a4a34', '#8a6444', '#a87c54'), n, x, y) : y > 372 ? mix(pier(y, x, n), [30, 80, 120], Math.min(0.75, (y - 372) / 46)) : pier(y, x, n); }   // the slipway runs down under the water
      if (y > 337) return y < 340 ? [238, 248, 246] : y < 346 && r > 0.6 ? pal('#74b0cc')[0] : atlantic(x, y, n, r, m);
      if (y > 319) return wall(x, y, n, 320);
      if (y > 304) return y < 307 ? LIOZ[0] : hslab(x, y, n, r);
      const d = near(x, y) + (n - 0.5) * 8;
      if (y < 98) return y > 44 && d < 34 && m > 0.5 ? hsand(x, y, n, r, m) : hgrass(x, y, n, r, m);
      if (d < 17) return hcob(x, y, n * 0.8 + 0.2, r, m); if (y < 144) return hcob(x, y, n * 0.7, r, m);
      return y > 236 ? (m > 0.62 ? hsand(x, y, n, r, m) : hslab(x, y, n * 0.85, r)) : m > 0.7 ? hgrass(x, y, n, r, m) : hsand(x, y, n, r, m);
    },
    tall: tall(S, HARBOR.set),
    then(t) {
      const { R, E } = t; sides(t, S, ['h_cork', 'k_cyp', 'h_cork', 'k_olive'], 60, 312);
      scatter(60, 82, (x, y, i) => R(i % 3 ? '#c89a5c' : '#e4c48c', x, y, 3 + i % 3, 1), [30, 170, 300, 310]); scatter(24, 83, (x, y) => R('#7e6e60', x, y, 2, 1), [30, 160, 680, 310]);   // shavings from the saws
      E('#5a4a48', 304, 286, 14, 4, 0.4); ripples(t, ['#4a8cb4', '#276090'], [[120, 440], [460, 420], [560, 380], [500, 460], [24, 390], [300, 440]]);
    },
  });
}
const HARBOR = {
  ground: harbor, folk: FOLK, more: ['k_cyp', 'k_olive'], art: { ...pick(...NEW), ...BUILDINGS },
  rise: HRISE, haze: [96, '#f4ecd8', 0.32], front: [['k_rowboat', 520, 474, { s: 1.4 }], ['h_cork', 40, 500], ['h_masts', 210, 494, { s: 1.4 }]],
  set: [
    ['h_row', 352, 26, 1, 0, 42, 0], ['h_cork', 104, 34], ['k_cyp', 216, 34], ['h_cork', 392, 34], ['k_cyp', 536, 34], ['h_cork', 648, 34],
    ['h_hull', 202, 404], ['h_masts', 440, 208, 25, 12, 29, 12], ['h_frame', 600, 222, 36, 13, 39, 13], ['k_saw', 60, 176, 2, 10, 4, 10], ['k_tar', 304, 286, 18, 17, 19, 17], ['k_ropeposts', 608, 270, 35, 16, 41, 16], ['k_fishstall', 88, 272, 4, 16, 6, 16],
    ['k_timber', 296, 178, 17, 10, 19, 10], ['k_rowboat', 470, 396], ['k_skiff', 560, 440], ['k_rowboat', 24, 420, { flip: 1 }],
  ],
  tiles: {}, walls: [],
  busy: [['h_shipwright', 142, 366, 0], ['h_shipwright', 266, 372, 1], ['h_fishwife', 118, 268, 1], ['h_sawyer', 86, 184, 1]],
  walks: [
    { sprite: 'h_sailor', path: [[4, 25], [4, 19], [9, 18]], speed: 20, pause: 2400 }, { sprite: 'h_priest', path: [[12, 8], [24, 7.9]], speed: 13, pause: 4200 }, { sprite: 'k_lady', path: [[22, 7.7], [35, 7.8]], speed: 16, pause: 3200 },
    { sprite: 'h_sawyer', path: [[29, 13], [29, 10], [19, 11.4]], speed: 18, pause: 2600 }, { sprite: 'l_kid', path: [[27, 18.6], [32, 19], [29, 16]], speed: 34, pause: 900 }, { sprite: 'h_sailor', path: [[39, 24], [39, 19], [33, 18.6]], speed: 19, pause: 3000 },
  ],
  hens: [[470, 124]], smoke: [[494, 22, 0xb8b0b0], [304, 262, 0x6a6068]], fires: [[304, 280, 22]],
};

// ------------------------------------------------------------ Hispaniola
const RED = pal('#8e4c34', '#a45c3e', '#b87048', '#cc8658', '#e0a474'), ired = dirt(RED), ISLE = pal('#2f6a3c', '#3f8044', '#58964e', '#78b05c', '#a4ca78'), igrass = grass(ISLE, { flowers: pal('#f05a7a', '#f8e070', '#f4f0f0'), rare: 0.975 }), BEACH = pal('#d0b080', '#dec294', '#ead2a8', '#f2dfbc', '#faedd2'), isand = earth(BEACH, { chip: [255, 246, 226] }), lagoon = water(pal('#1a8296', '#2696a4', '#3cacb0', '#62c6c0', '#9ce0d2', '#f6fdf6')), mound = furrow(pal('#74402e', '#8e5038', '#a86446', '#bc7a56'), 9);
const IRISE = [
  { on: [[0, 0, 39, 11]], h: 1, look: bank(pal('#5e3428', '#7a4432', '#965840', '#b06c4c', '#cc8a64')), rough: 4, tread: pal('#d8b080', '#96603e', '#4a2c26'), steps: [[7, 9], [18, 21], [34, 37]] },
  { on: [[18, 0, 39, 2]], h: 1, look: bank(pal('#5e3428', '#7a4432', '#965840', '#b06c4c', '#cc8a64')), rough: 4, tread: pal('#d8b080', '#96603e', '#4a2c26'), steps: [[19, 20], [32, 34]] },
];
IRISE.sky = 30;
const CORN = [[3, 3, 5, 3], [12, 3, 4, 1], [31, 6, 6, 3]];
function hispaniola(S) {
  const W = S.map.width, near = roadMap(W, S.map.height, [[[312, 44], [312, 350]], [[48, 226], [640, 226]], [[168, 184], [160, 226]], [[440, 184], [440, 200], [320, 226]], [[248, 118], [312, 140]], [[416, 102], [312, 130]], [[90, 168], [140, 200]], [[72, 310], [150, 330], [312, 320]]]), R3 = ridges(W, 2, 9, 12, 52);
  return land(S, 'c10_hispland', { rise: IRISE,
    at(x, y, n, r, m) {
      if (y < 30) return hills(R3, [pal('#7ab0b4', '#8cc0bc'), pal('#4a8a7a', '#5a9c80'), pal('#2f6a4a', '#3f7e50', '#549658')], [[142, 208, 226], [222, 240, 232]], x, y, n, 30);
      if (y >= 350 && x >= 288 && x < 352 && y < 464) return jetty(x, y, n, 288, 352);
      const shore = 382 + noise(x, 2, 26, 6) * 8; if (y > shore) return y < shore + 2 ? [246, 253, 246] : y < shore + 9 ? step(pal('#9ce0d2', '#b8ecdc'), n, x, y) : lagoon(x, y, n, r, m); if (y > shore - 7) return step(pal('#b89468', '#c8a678'), n, x, y);
      if (y > 334 + noise(x, 1, 30, 4) * 10) return isand(x, y, n, r, m);
      for (const [a, b, w, h] of CORN) if (x >= a * 16 - 3 && x < (a + w) * 16 + 3 && y >= b * 16 - 2 && y < (b + h) * 16 + 2) return mound(x, y, n, r);
      if (x > 466 && x < 606 && y > 258 && y < 334) return r > 0.93 ? ISLE[1] : ired(x, y, n, r, m);   // cropped to the roots by the sheep
      const d = near(x, y) + (n - 0.5) * 9; if (d < 14) return ired(x, y, n, r, m); if (d < 18) return r > 0.5 ? RED[1] : ISLE[2];
      return m > 0.82 ? ired(x, y, n, r, m) : igrass(x, y, n, r, m);
    },
    tall: tall(S, HISP.set),
    then(t) {
      sides(t, S, ['k_palm', 't_tree', 'k_palmB', 't_tree'], 40, 200); sides(t, S, ['k_palm', 't_tree', 'k_palmB'], 250, 350, [6]); sides(t, S, ['t_tree', 'k_palmB'], 250, 350, [t.W - 4]);
      for (const [a, b, w, h] of CORN) for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) stamp(t, S, 'i_maize', (a + i) * 16 + 8 + (hash(i, j, 5) - 0.5) * 4, (b + j) * 16 + 15, hash(i, j, 6) > 0.5);
      scatter(22, 61, (x, y) => t.R('#f4ead2', x, y, 2, 1), [20, 345, 620, 378]); ripples(t, ['#62c6c0', '#2696a4'], [[80, 430], [180, 460], [240, 420], [400, 440], [600, 420]]);
    },
  });
}
const HISP = {
  ground: hispaniola, folk: FOLK, more: ['k_palm', 'k_palmB', 't_tree'], art: pick('t_tree', 't_bush', 't_fern', 't_front', 't_dugout', 't_pots', 't_mat', 'i_maize'),
  rise: IRISE, haze: [90, '#e4f4ec', 0.3], front: [['k_palm', 60, 510], ['k_palmB', 600, 508], ['t_front', 180, 506]],
  set: [
    ['k_palm', 216, 66], ['k_palmB', 488, 66], ['k_palm', 40, 82], ['k_palmB', 568, 98], ['k_palm', 584, 162], ['k_palmB', 40, 258],
    ['t_dugout', 92, 366, 4, 22, 7, 22], ['k_racks', 58, 350, 2, 21, 5, 21], ['t_pots', 208, 302, 12, 18, 14, 18], ['t_mat', 240, 268, 14, 16, 16, 16], ['k_cargo', 440, 350, 26, 21, 29, 21], ['k_timber', 384, 190, 23, 11, 25, 11], ['t_bush', 100, 246], ['t_fern', 420, 260], ['t_bush', 620, 196], ['t_fern', 336, 180],
    ['c10_caravel', 500, 478, { fade: 1 }], ['k_rowboat', 220, 440],
  ],
  tiles: { W: 'k_fence' }, walls: [],
  busy: [['i_planter', 100, 92, 0], ['i_planter', 548, 134, 1], ['h_sailor', 352, 188, 0]],
  walks: [
    { sprite: 'i_planter', path: [[3, 14], [15, 14], [16, 19.4]], speed: 18, pause: 2600 }, { sprite: 'h_sailor', path: [[19, 27], [19, 21], [24, 20]], speed: 20, pause: 2200 }, { sprite: 'h_priest', path: [[22, 13.4], [35, 13.6]], speed: 14, pause: 3800 },
    { sprite: 'l_kid', path: [[11, 14.6], [6, 15.2], [12, 16.6]], speed: 34, pause: 900 }, { sprite: 'k_goat', path: [[21, 9], [21, 6.6]], speed: 7, beat: 340, pause: 5000 },
  ],
  hens: [[330, 196], [344, 190], [190, 246]], smoke: [[80, 118]],
};

// ------------------------------------------------------------ Potosi
const DUST = pal('#865a4a', '#9c6e56', '#b08462', '#c29a72', '#d6b48a'), pdust = dirt(DUST, { chip: [226, 210, 180] }), proad = dirt(pal('#a8826a', '#b8947a', '#c8a68a', '#d6b89c', '#e6ceb4')), puna = grass(pal('#8a7a48', '#a08e54', '#b8a464', '#ccba7a', '#e2d49a')), pstone = cobble(pal('#7e7078', '#92848a', '#a6989a', '#baaeac'), pal('#5a4c56')[0], 5);
const PFACE = masonry(pal('#5c4a4c', '#745e5a', '#8e766c', '#a68e80', '#c2aa98'), 11, 6), PTREAD = pal('#dcc4a8', '#8e766c', '#483a40');
const PRISE = [
  { on: [[0, 0, 39, 21]], h: 1, look: PFACE, tread: PTREAD, steps: [[4, 5], [13, 16], [25, 27], [36, 37]] },
  { on: [[0, 0, 39, 14]], h: 1, look: PFACE, tread: PTREAD, steps: [[8, 10], [18, 22], [33, 35]] },
  { on: [[0, 0, 39, 7]], h: 1, look: PFACE, tread: PTREAD, steps: [[2, 4], [18, 23], [34, 36]] },
];
PRISE.sky = 96;
const CERRO = pal('#5a2c34', '#7a3c3a', '#9c5040', '#b8684a', '#d08a5e', '#e8b07c');
function potosi(S) {
  const W = S.map.width, near = roadMap(W, S.map.height, [[[328, 90], [328, 330]], [[10, 336], [630, 336]], [[60, 224], [328, 236]], [[600, 216], [328, 236]], [[136, 440], [230, 340]], [[500, 440], [420, 340]], [[328, 330], [330, 430]]]), far = ridges(W, 46, 12, 26, 33);
  const edge = Array.from({ length: 100 }, (_, y) => 12 + Math.pow(Math.max(0, y - 5) / 91, 1.25) * 262 + noise(y, 1, 9, 7) * 12);
  const trail = y => 328 + Math.sin(y / 6.4) * (6 + (y - 14) * 0.95);
  return land(S, 'c10_potosiland', { rise: PRISE,
    at(x, y, n, r, m) {
      if (y < 96) {
        const u = (x - 328) / edge[y];
        if (y >= 5 + noise(x, 4, 6, 3) * 3 && Math.abs(u) < 1) {   // the silver mountain
          if (y > 16 && y < 88 && Math.abs(x - trail(y)) < 1.4) return CERRO[5];
          const gully = noise(u * 34 + 40, y / 9, 4, 12), band = noise(x / 5, y - u * u * 14, 7, 5); return step(CERRO, 0.62 - u * 0.36 + (gully - 0.5) * 0.62 + (band - 0.5) * 0.26 - (y > 84 ? (y - 84) * 0.012 : 0), x, y);
        }
        for (const k of [1, 0]) if (y > far[k][x]) return y < far[k][x] + 5 + n * 6 ? [236, 238, 244] : step(k ? pal('#8a7480', '#9c8890', '#b09ca0') : pal('#9aa0b4', '#aeb4c4', '#c4c8d4'), (far[k][x + 5] < far[k][x] ? 0.55 : 0.1) + n * 0.4, x, y);
        return mix([108, 152, 200], [238, 226, 214], y / 84);
      }
      const d = near(x, y) + (n - 0.5) * 8; if (Math.abs(x - 328) < 30 && y < 128) return pstone(x, y, n, r, m);
      if (y > 316 && y < 354) return d < 20 ? proad(x, y, n, r, m) : pdust(x, y, n, r, m); if (d < 15) return proad(x, y, n, r, m);
      if (y > 268 && y < 304 && x > 372 && x < 520) return pstone(x, y, n, r, m);
      return m > 0.6 ? puna(x, y, n, r, m) : pdust(x, y, n, r, m);
    },
    tall: tall(S, POTOSI.set),
    then(t) {
      const { R, E } = t; for (const [x, y] of [[286, 56], [352, 42], [390, 70], [312, 30], [250, 80], [420, 86], [344, 72]]) { R('#2a1626', x, y, 4, 4); R('#e8b07c', x - 1, y - 1, 6, 1); R('#f8c860', x + 1, y + 2, 1, 1); }   // old workings all over the hill, each with a light
      E('#6e6a80', 262, 160, 40, 7, 0.4); scatter(50, 44, (x, y, i) => R(i % 4 ? '#8a8498' : '#dfe4ee', x, y, 2, 1), [220, 120, 420, 170]); scatter(26, 46, (x, y, i) => Math.abs(x - 136) > 46 && Math.abs(x - 504) > 46 && stamp(t, S, 'l_ichu', x, y, i % 2), [30, 400, 610, 440]); scatter(12, 47, (x, y, i) => stamp(t, S, 'l_ichu', x, y, i % 2), [30, 120, 270, 128]);
    },
  });
}
const POTOSI = {
  ground: potosi, folk: FOLK, art: pick('p_rock', 'l_wall', 'l_ichu', 'l_mat', 'l_llama', 'p_props', 'p_basket', 'l_quena'),
  rise: PRISE, haze: [120, '#e8d4c8', 0.24], front: [['p_rock', 90, 476, { s: 1.6 }], ['l_ichu', 330, 470, { s: 1.6 }], ['p_rock', 560, 478, { s: 1.6 }]],
  set: [
    ['p_props', 416, 178, 25, 10, 27, 10], ['p_basket', 196, 160, 11, 9, 13, 9], ['l_mat', 92, 306, 4, 18, 7, 18], ['l_mat', 400, 402, 23, 24, 26, 24], ['k_well', 200, 390, 12, 23, 12, 23], ['l_quena', 590, 262], ['l_quena', 40, 232], ['p_basket', 556, 160, 34, 9, 35, 9],
  ],
  tiles: { K: ['p_rock', 'l_wall', 'p_rock', 'l_ichu'] }, walls: [],
  busy: [['p_miner', 238, 158, 0], ['l_market', 92, 292, 0], ['l_market', 412, 388, 1]],
  walks: [
    { sprite: 'l_muleteer', path: [[2, 20.2], [37, 20.4]], speed: 17, pause: 2600 }, { sprite: 'l_llama', path: [[0.6, 20.6], [35.4, 20.7]], speed: 17, beat: 300, pause: 2600 }, { sprite: 'l_llama', path: [[-1, 20.3], [33.6, 20.4]], speed: 17, beat: 320, pause: 2600 },
    { sprite: 'p_carrier', path: [[20, 6.6], [20, 10.6], [17, 11.6]], speed: 18, pause: 2200 }, { sprite: 'p_carrier', path: [[21, 14], [21, 19], [24, 19.6]], speed: 18, pause: 2800 }, { sprite: 'l_kid', path: [[14, 23.4], [20, 24.4], [16, 25.4]], speed: 34, pause: 900 },
  ],
  hens: [[260, 400], [272, 394]], smoke: [[476, 218, 0x9a90a0], [476, 212, 0x8a8094], [150, 392], [100, 160]],
};

// ------------------------------------------------------------ inside the mountain
const ROCK = pal('#1c1626', '#2a2236', '#3a3046', '#4c4058', '#62546c'), FACE = pal('#3a2c3e', '#54404c', '#6e5458', '#886a66', '#a68478'), SILVER = pal('#8a94b0', '#b8c4d8', '#eef4fc'), mfloor = earth(pal('#4e3c40', '#634c4a', '#785e56', '#8e7264', '#a88a78'), { chip: [150, 160, 184] });
function mine(S) {
  const W = S.map.width, H = S.map.height, open = (x, y) => { const c = (S.rows[Math.floor(y / 16)] || '')[Math.floor(x / 16)]; return c !== undefined && c !== 'M'; };
  return land(S, 'c10_mineland', {
    at(x, y, n, r) {
      const vein = Math.abs(noise(x + y * 0.5, y, 26, 14) - 0.5) < 0.03 + n * 0.03 && noise(x, y, 44, 23) > 0.6, wx = (noise(x, y, 7, 3) - 0.5) * 6, wy = (noise(x, y, 7, 5) - 0.5) * 5;
      if (open(x, y) && (open(x + wx, y + wy) || open(x, y - 6))) {
        let e = 0; for (let k = 1; k < 9; k++) if (!open(x, y - k)) { e = (9 - k) / 9; break; } const c = mfloor(x, y, n, r, n); return mix(c, ROCK[0], Math.min(0.7, e * 0.6 + (!open(x - 4, y) ? 0.25 : 0) + (!open(x + 5, y) ? 0.2 : 0)));
      }
      let d = 99; for (let k = 1; k < 24; k++) if (open(x, y + k)) { d = k; break; }
      if (d < 21 - n * 5) { if (vein) return SILVER[r > 0.7 ? 2 : r > 0.3 ? 1 : 0]; const c = noise(x, y, 6, 8), crack = Math.abs(noise(x, y * 0.6, 11, 9) - 0.5) < 0.03; return crack ? FACE[0] : step(FACE, 0.2 + d / 26 + (c - 0.5) * 0.7, x, y); }   // the rock face you look at
      let q = 99; for (const [a, b] of [[4, 0], [-4, 0], [0, -4], [8, 0], [-8, 0], [0, -9]]) if (open(x + a, y + b)) q = Math.min(q, Math.abs(a + b));
      if (vein && r > 0.35) return SILVER[r > 0.85 ? 1 : 0]; return step(ROCK, (q < 5 ? 0.52 : q < 10 ? 0.34 : 0.14) + (noise(x, y, 9, 2) - 0.5) * 0.9 + (r > 0.97 ? 0.3 : 0), x, y);
    },
    then(t) {
      const { R, E, A } = t; for (let y = 60; y < H; y += 9) { const x = 292 + (hash(y, 1, 2) - 0.5) * 4; R('#4a342c', x - 17, y, 34, 4); R('#8a6448', x - 17, y, 34, 2); R('#a87c58', x - 15, y, 12, 1); }   // boards laid over the mud of the main tunnel
      scatter(120, 51, (x, y, i) => { if (!open(x, y) || !open(x + 4, y + 3)) return; R(i % 5 ? '#4a3a40' : '#b8c4d8', x, y, 3, 2); R(i % 5 ? '#94786a' : '#eef4fc', x, y, 2, 1); }, [48, 60, W - 48, H - 20]);
      for (const [x, y] of [[132, 210], [420, 214], [200, 326], [480, 86], [66, 150]]) { E('#2c3a58', x, y, 13, 4, 0.8); E('#6a86b0', x - 3, y - 1, 6, 1.4, 0.7); } A('#fff0c8', 0.16, 256, H - 20, 48, 20); A('#fff0c8', 0.2, 256, H - 9, 48, 9);
    },
  });
}
const MINE = {
  ground: mine, folk: FOLK, art: pick('p_ladder', 'p_basket', 'p_props'),
  set: [['p_ladder', 206, 68], ['p_ladder', 440, 196], ['p_ladder', 132, 308], ['p_ladder', 72, 68], ['p_props', 400, 78, { zy: 66 }], ['p_basket', 160, 200, { zy: 194 }], ['p_basket', 384, 312, { zy: 308 }]],
  tiles: {}, walls: [],
  busy: [['p_miner', 236, 78, 1], ['p_miner', 344, 318, 0]],
  walks: [{ sprite: 'p_carrier', path: [[18, 12.6], [8, 12.7]], speed: 18, pause: 2600 }, { sprite: 'p_carrier', path: [[19, 19.4], [27, 19.6]], speed: 17, pause: 3000 }],
};

// ------------------------------------------------------------ Macao
const GRAN = pal('#8a8488', '#9c9698', '#aea8a6', '#c0bab4', '#d6d0c6'), mslab = slab(GRAN, 20, 12, pal('#66606a')[0]), mbrick = slab(pal('#9a8478', '#ac9688', '#bca898', '#ccbaa8'), 9, 6, pal('#786460')[0]), mearth = dirt(pal('#8e7460', '#a0866e', '#b2987e', '#c4ac90', '#d8c4a8')), mgrass = grass(pal('#3a6a4a', '#4c7e52', '#64945c', '#84ae6e', '#acca8e'), { flowers: pal('#f08aa4', '#f8f0f0', '#f0c850') }), pearl = water(pal('#2c6a6c', '#387e7a', '#4a928a', '#68aa9a', '#98c8b2', '#f0faf0'));
const MFACE = masonry(pal('#58525e', '#706a74', '#8a848a', '#a49ea0', '#beb8b4'), 16, 8), MTREAD = pal('#e0dad0', '#9c9698', '#4e4854');
const MRISE = [
  { on: [[0, 0, 41, 16]], h: 1, look: MFACE, tread: MTREAD, steps: [[7, 10], [18, 24], [34, 36]] },
  { on: [[0, 0, 41, 8]], h: 1, look: MFACE, tread: MTREAD, steps: [[6, 8], [18, 24], [32, 34]] },
];
MRISE.sky = 22;
function macao(S) {
  const W = S.map.width, near = roadMap(W, S.map.height, [[[336, 120], [344, 336]], [[20, 126], [650, 126]], [[120, 130], [140, 336]], [[540, 130], [560, 336]], [[20, 214], [650, 218]], [[20, 304], [650, 304]]]), wall = quay(GRAN, pal('#54505c')[0]), R3 = ridges(W, 0, 6, 10, 77);
  return land(S, 'c10_macaoland', { rise: MRISE,
    at(x, y, n, r, m) {
      if (y < 22) return hills(R3, [pal('#a8c0c0', '#b8ccc8'), pal('#86a8a4', '#98b8b0'), pal('#6a9488', '#7ca494')], [[236, 214, 196], [246, 236, 220]], x, y, n, 22);
      if (y >= 338 && ((x >= 80 && x < 128) || (x >= 544 && x < 592)) && y < 452) return jetty(x, y, n, x < 200 ? 80 : 544, x < 200 ? 128 : 592);
      if (y > 353) return y < 356 ? [240, 250, 240] : y < 362 && r > 0.6 ? pal('#98c8b2')[0] : pearl(x, y, n, r, m);
      if (y > 335) return wall(x, y, n, 336);
      if (y > 320) return y < 323 ? GRAN[0] : mslab(x, y, n, r);
      const d = near(x, y) + (n - 0.5) * 5;
      if (y < 60) return mgrass(x, y, n, r, m);
      if (Math.hypot((x - 344) / 1.5, y - 214) < 42) { const a = Math.hypot((x - 344) / 1.5, y - 214); return a > 40 || (a > 26 && a < 28) ? pal('#6a5a60')[0] : a > 28 ? mbrick(x, y, n, r) : mslab(x, y, n * 0.6 + 0.4, r); }   // the round paving where the lanterns stand
      if (d < 16) return mslab(x, y, n * 0.8 + 0.2, r); if (d < 18) return pal('#6a5a60')[0];
      if (y < 144) return mbrick(x, y, n, r);
      return m > 0.64 ? mgrass(x, y, n, r, m) : m > 0.56 ? mearth(x, y, n, r, m) : mbrick(x, y, n, r);
    },
    tall: tall(S, MACAO.set),
    then(t) {
      sides(t, S, ['m_bamboo', 'm_bamboo', 't_bush', 'k_pine'], 60, 330); for (let c = 72; c < 640; c += 18) if (c < 268 || c > 392) stamp(t, S, 'm_wall', c, 48);
      scatter(30, 72, (x, y) => t.R('#7c9a5c', x, y, 3, 1), [30, 150, 640, 320]); scatter(30, 74, (x, y) => t.R('#f0a4b4', x, y, 2, 1), [40, 60, 640, 250]); ripples(t, ['#68aa9a', '#387e7a'], [[30, 400], [180, 450], [330, 380], [510, 440], [640, 390], [340, 460]]);
    },
  });
}
const MACAO = {
  ground: macao, folk: FOLK, more: ['k_pine'], art: { ...pick(...NEW), ...pick('t_bush'), ...BUILDINGS },
  rise: MRISE, haze: [80, '#f6e6d6', 0.36], front: [['m_bamboo', 60, 496, { s: 1.4 }], ['m_sampan', 330, 474, { s: 1.4 }], ['m_bamboo', 610, 498, { s: 1.4, flip: 1 }]],
  set: [
    ['m_row', 336, 26], ['m_silk', 440, 192, 26, 11, 29, 11], ['m_banyan', 88, 240, 4, 14, 6, 14, { fade: 1 }], ['m_jars', 560, 176, 34, 10, 36, 10], ['m_chests', 296, 318, 17, 19, 19, 19], ['m_chests', 616, 254, 37, 15, 39, 15], ['k_cloths', 430, 316, 25, 19, 28, 19], ['m_sampan', 172, 394], ['m_sampan', 632, 420, { flip: 1 }],
  ],
  tiles: { C: 'm_bamboo', N: 'm_stand' }, walls: [[4, 2, 16, 2], [24, 2, 39, 2]],
  busy: [['m_cook', 236, 172, 1], ['m_cook', 524, 206, 1], ['m_lady', 402, 196, 0]],
  walks: [
    { sprite: 'm_porter', path: [[6, 25], [6, 20], [12, 18.6]], speed: 20, pause: 2400 }, { sprite: 'm_lady', path: [[9, 11.6], [18, 11.8]], speed: 15, pause: 3200 }, { sprite: 'm_scholar', path: [[14, 7.8], [28, 8]], speed: 13, pause: 4200 },
    { sprite: 'm_kid', path: [[19, 15], [26, 15.6], [30, 14.6]], speed: 34, pause: 900 }, { sprite: 'm_fisher', path: [[35, 26], [35, 19.6], [30, 18.6]], speed: 18, pause: 2800 },
  ],
  hens: [[210, 250], [222, 244]], smoke: [[190, 128, 0xe8e0d8]], sways: [{ key: 'm_sampan', x: 330, y: 466, to: { x: 300, y: 468 }, ms: 6200 }],
};
// animals the chapter's own code moves about, from the shared herd
HISP.art = { ...HISP.art, ...herd('c10_sheep') };
export const WORLDS = { harbor: HARBOR, hispaniola: HISP, potosi: POTOSI, mine: MINE, macao: MACAO };
// each village and town gets its own houses in place of one shared house
HISP.swap = { 'c10_casa@27': 'b_casaB', 'c10_hut@9': 'b_hutB', 'c10_hut@5': 'b_hutC' };
POTOSI.swap = { 'c10_adobe@13': 'b_adC', 'c10_adobe@29': 'b_adB', 'c10_adobe@31': 'b_adE' };

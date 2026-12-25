// The coast of east Africa, visited by the Ming treasure fleet: a turquoise harbour, white
// sand with bales and porcelain laid out to trade, red paths, gold grass, a giant baobab and a pool.

import { sh } from '../../core/paintkit.js';
import { leaves } from '../../core/town.js';
import { bank, masonry } from '../../core/height.js';
import { land, pal, dirt, earth, grass, water, planks, mix, hash, noise, step, fineAt } from '../../core/terrain.js';
import { roadMap } from '../../core/land.js';

const GOLD = pal('#a07c3a', '#b48e44', '#c8a252', '#d8b664', '#e6c97c'), GREEN = pal('#6c7a38', '#808c42', '#96a04e', '#acb260'), RED = pal('#9a5836', '#ae683e', '#c07a4a', '#d08e5c', '#dca070'), SAND = pal('#e0cc9c', '#ecd9ac', '#f4e6c0', '#fbf1d4');
const SEA = pal('#1f6a92', '#2680a0', '#3198ac', '#48b0b8', '#74ccc4', '#cdf0e6'), WOOD = pal('#5a3e2c', '#7a583c', '#92694a', '#a87c58', '#bb9068');
const veld = grass(GOLD), lush = grass(GREEN), path = dirt(RED), sand = earth(SAND, { chip: pal('#ffffff')[0] }), deck = planks(WOOD, 7, false), sea = water(SEA, { calm: 0.75, lift: (x, y) => (y - 74) / 210 });
const ROADS = [[[50, 246], [110, 262], [200, 246], [330, 226], [440, 232], [530, 214]], [[142, 304], [180, 262]], [[218, 372], [250, 330], [240, 250]], [[290, 300], [300, 250]], [[440, 232], [470, 330], [540, 366]], [[330, 226], [336, 170], [330, 140]], [[250, 340], [360, 400], [500, 410], [600, 380]]];
const POOL = [576, 372, 44, 19];

// the long wharf stands on posts over the beach, and a granite hill looks over the pool (solid, so no animal can be lost on it)
const posts = (x, t, H, n) => { const u = (x - 72) % 27; return u < 5 ? WOOD[u < 1 ? 1 : u < 3 ? 3 : 0] : t < 5 ? WOOD[0] : mix([70, 48, 58], [150, 118, 92], t / H + (n - 0.5) * 0.3); };
const RISE = [
  { on: [[4, 7, 39, 8]], h: 1, look: posts, tread: pal('#c8a478', '#94704c', '#4a3428'), steps: [[6, 8], [21, 23], [37, 38]] },
  { on: [[35, 18, 41, 19]], h: 2, look: bank(pal('#5e3a36', '#80503f', '#a0684c', '#bc8260', '#d8a27c')), rough: 7, tread: WOOD },
];
function ground(S) {
  const near = roadMap(S.map.width, S.map.height, ROADS), W = S.map.width;
  const dune = Array.from({ length: W }, (_, x) => 206 + Math.sin(x / 64) * 7 + noise(x, 0, 18, 3) * 10);
  return land(S, 'c9_africaland', { rise: RISE,
    at(x, y, n, r, m) {
      if (y < 112) return y > 106 && (x < 64 || x >= 640) ? [240, 252, 246] : sea(x, y, n, r, m);
      if (y < 148 && x >= 64 && x < 640) return y < 115 ? WOOD[4] : y > 141 ? WOOD[0] : deck(x, y, n);
      if (y < dune[x]) return (x < 64 || x >= 640) && y < 124 ? mix(sand(x, y, n, r, m), [150, 130, 90], 0.3) : sand(x, y, n, r, m);
      const pd = Math.hypot((x - POOL[0]) / POOL[2], (y - POOL[1]) / POOL[3]) + (n - 0.5) * 0.3;
      if (pd < 0.82) return r > 0.988 ? [214, 238, 230] : step(pal('#2f6a78', '#3f8088', '#589a98', '#7ab4a8'), 0.2 + m * 0.5 + (y < POOL[1] ? 0.25 : 0), x, y);
      if (pd < 1.05) return mix(path(x, y, n, r, m), [70, 44, 40], 0.4); if (pd < 1.7 + (n - 0.5)) return lush(x, y, n, r, m);
      const d = near(x, y) + (n - 0.5) * 14; if (d < 11) return path(x, y, n, r, m); if (d < 14 && r > 0.45) return RED[2];
      if (y < dune[x] + 9 && r > (y - dune[x]) / 9) return sand(x, y, n, r, m);
      return m * 0.8 + n * 0.3 > 0.68 ? lush(x, y, n, r, m) : veld(x, y, n, r, m);
    },
    tall: [[118, 166, 286, 40], [198, 246, 350, 40], [268, 314, 286, 40], [430, 478, 382, 100], [364, 408, 272, 30], [476, 520, 352, 30], [572, 616, 272, 30]],
    then({ R, A, E }) {
      for (let x = 72; x < 640; x += 54) { R('#3a2a2a', x, 106, 5, 12); R('#a07a56', x, 105, 3, 11); R('#d0b088', x, 104, 5, 2); }
      for (let i = 0; i < 40; i++) { const x = 20 + hash(i, 1, 95) * 660, y = 158 + hash(i, 2, 95) * 40; R(['#ffffff', '#d8a890', '#b89c6c'][i % 3], x, y, 2, 1); }
      for (let i = 0; i < 70; i++) { const x = 20 + hash(i, 3, 95) * 660, y = 226 + hash(i, 4, 95) * 200; if (Math.hypot((x - POOL[0]) / 50, (y - POOL[1]) / 26) < 1) continue; const g = i % 4 ? ['#a07c3a', '#ecd48c'] : ['#6c7a38', '#acb260']; A('#1a0c2a', 0.18, x - 2, y, 9, 2); for (let k = -2; k < 4; k++) { R(g[0], x + k, y - 4 - (k & 1) * 2, 1, 6); R(g[1], x + k, y - 5 - (k & 1) * 2, 1, 2); } }
      // rounded boulders piled on the hill
      for (const [x, y, w, h] of [[590, 300, 22, 13], [628, 294, 26, 17], [656, 304, 16, 10], [606, 311, 18, 10], [640, 314, 20, 9], [574, 314, 12, 7]]) { E('#5a3838', x + 2, y + 2, w, h); E('#a06a50', x, y, w - 1, h - 1); E('#c48e6c', x - w * 0.18, y - h * 0.24, w * 0.7, h * 0.62); E('#e2b48e', x - w * 0.32, y - h * 0.48, w * 0.36, h * 0.26); R('#6e4440', x + w * 0.2, y - h * 0.3, 1, h); }
      for (let i = 0; i < 12; i++) { const x = 40 + hash(i, 5, 95) * 620, y = 230 + hash(i, 6, 95) * 190; E('#7a4a38', x, y + 1, 5, 2.6); E('#b07858', x - 1, y, 4, 2); R('#d8a480', x - 3, y - 2, 4, 1); }
      for (let i = 0; i < 16; i++) { const a = i * 0.42, x = POOL[0] + Math.cos(a) * 43, y = POOL[1] + Math.sin(a) * 18; if (hash(i, 7, 95) > 0.35) for (let k = 0; k < 4; k++) { R('#4f6a34', x + k * 2, y - 7 - (k % 2) * 3, 1, 8 + (k % 2) * 3); R('#a8b85c', x + k * 2, y - 8 - (k % 2) * 3, 1, 3); } }
    },
  });
}

const baobab = p => {   // a giant, bottle-shaped trunk under a small crown
  const { R, E, cast } = p, c = '#a8866c'; cast(18, 116, 72, 6);
  const arm = (x, y, a, l, w) => { for (let i = 0; i < l; i++) { const k = Math.max(2, w * (1 - i / l * 0.7)); for (let j = 0; j < k; j++) R(sh(c, j < k / 3 ? 0.6 : j > k * 0.66 ? -0.9 : 0), x + j - k / 2, y, 1, 2); x += Math.cos(a); y += Math.sin(a); a += (hash(i, l, 3) - 0.5) * 0.1; } return [x, y]; };
  const tips = [[-2.7, 34, 9], [-2.2, 34, 9], [-1.75, 32, 9], [-1.3, 34, 10], [-0.85, 35, 9], [-0.42, 32, 9]].map(([a, l, w], i) => arm(38 + i * 6, 52, a, l, w));
  for (let y = 46; y < 116; y++) { const t = (y - 46) / 70, half = 17 + Math.sin(Math.min(1, t * 1.25) * Math.PI * 0.62) * 8 + (t > 0.9 ? (t - 0.9) * 50 : 0); for (let i = -Math.round(half); i < half; i++) { const u = i / half, f = Math.sin(i * 0.9 + Math.sin(y / 11) * 1.4); R(sh(c, -u * 0.95 - 0.1 + (f > 0.75 ? -0.7 : f < -0.8 ? 0.4 : 0) + (hash(i, y, 5) - 0.5) * 0.35), 54 + i, y, 1, 1); } }
  E('#3a2430', 50, 88, 4, 7); const g = ['#4c6030', '#637838', '#7e9244', '#9cae56', '#bcc874'];
  leaves(R, [...tips.map(([x, y], i) => [x, y, 14, 7 + (i % 2)]), [54, 16, 16, 7], [36, 22, 11, 6], [74, 22, 11, 6]], g, 4);
};
const hut = (col, w) => p => {   // round clay house, painted band, neat thatch
  const { R, A, E } = p, cx = 28; p.cast(6, 50, 42, 4);
  for (let i = -18; i < 18; i++) { const e = 3 * Math.sqrt(1 - (i / 18.5) ** 2); R(sh('#c8906a', -i / 18 * 0.8 + 0.1), cx + i, 26, 1, 21 + e); R(sh(col, -i / 18 * 0.8), cx + i, 34 + e * 0.6, 1, 4); if ((i + 40) % 6 < 3) R('#f4e6cc', cx + i, 35 + e * 0.6, 1, 2); }
  R('#2a1a20', cx - 6, 32, 11, 17); A('#ffb050', 0.25, cx - 5, 42, 9, 6); R('#7a4a34', cx - 7, 31, 13, 2);
  p.thatch('#d0ac62', 2, 6, 52, 23, { peak: 0.45 }); E('#8a6638', 28, 6, 4, 3); if (w) { E('#a8482e', 48, 46, 5, 5); E('#d87a50', 46.5, 44, 2, 2); }
};
const scrub = s => p => leaves(p.R, [[8, 17, 8, 8], [17, 14, 8, 9], [12, 8, 7, 7]], s ? ['#55602c', '#6c7a38', '#8a9446', '#aab05c'] : ['#48582e', '#5e7036', '#7c8c44', '#9cac58'], 5 + s);
const china = p => { const { R, E } = p; p.cast(2, 24, 50, 3); for (let y = 6; y < 23; y++) for (let x = 2; x < 54; x++) R(x < 4 || x > 51 || y < 8 || y > 20 ? '#e0b85a' : (x + y) % 6 ? '#a83a34' : '#8c2c2c', x, y); for (const [x, y, w] of [[11, 9, 4], [22, 8, 4], [33, 10, 4]]) { E('#f4f2ea', x, y + 2, w, 5); R('#f4f2ea', x - 2, y - 5, 4, 4); E('#4a78b8', x, y + 2, w - 1.4, 1.6); R('#4a78b8', x - 2, y - 2, 4, 1); R('#ffffff', x - 2, y, 1, 4); } for (const [x, y] of [[44, 11], [16, 17], [28, 18], [40, 18]]) { E('#e8e4da', x, y, 5, 2.4); E('#5a86c0', x, y, 3.2, 1.4); E('#f4f2ea', x, y, 1.6, 0.7); } };
const trade = p => { const { R, E } = p; p.cast(2, 24, 46, 3); for (let y = 8; y < 22; y++) for (let x = 2; x < 48; x++) R((x >> 1) % 4 === 0 ? '#8a6a3c' : '#c0a064', x, y); for (const [x, c] of [[9, '#c8562e'], [20, '#e0a83a'], [31, '#7a4a30']]) { E('#8a5a34', x, 14, 5, 4); E(c, x, 12, 4.4, 2.6); E(sh(c, 0.9), x - 1, 11, 2, 1); } for (let i = 0; i < 9; i++) { const y = 16 - Math.round(Math.sin(i / 9 * 1.6) * 7); R('#f4ead0', 37 + i, y, 1, 3); R('#cbbd9c', 37 + i, y + 3, 1, 1); } };
const pot = f => p => { const { R, E } = p; p.cast(3, 26, 20, 3); for (const x of [5, 12, 19]) { E('#6a6068', x, 24, 3, 2); } E('#e8702a', 12, 22, 6, 3); E('#ffd060', 12 + f, 21, 3, 2.4); R('#f09038', 7 + f * 9, 17, 2, 4); E('#5a4038', 12, 14, 8, 6.4); E('#8a6450', 9, 12, 3, 2.6); R('#3a2830', 5, 8, 14, 2); E('#e0c890', 12, 8, 6, 1.4); };
function surf(S) { return land(S, 'c9_africsurf', { at: (x, y) => (y > 98 && y < 112 && (x < 64 || x >= 640) ? (Math.abs(y - 103) < 1.6 && fineAt(x, 60) > 0.35) : y > 86 && y < 106 && y % 4 === 0 && fineAt(x * 0.8, y * 9) > 0.66) ? [240, 254, 248, 200] : null }); }

export const AFRICA = {
  ground,
  art: { c9_baobab: [108, 120, baobab], c9_ahutA: [58, 54, hut('#a8482e', 1)], c9_ahutB: [58, 54, hut('#3f6a7a', 0)], c9_scrubA: [26, 27, scrub(0)], c9_scrubB: [26, 27, scrub(1)], c9_china: [58, 27, china], c9_trade: [52, 27, trade], c9_apot: [26, 30, pot(0)], c9_apot_w: [26, 30, pot(1)] },
  swap: { 'c9_hut@8': 'b_coralA', 'c9_hut@13': 'b_coralC' },
  set: [
    ['c9_baobab', 454, 384, 27, 22, 29, 23, { fade: 1 }], ['b_coralB', 292, 290, 17, 17, 19, 17],
    ['c9_apot', 200, 296, 12, 17, 12, 18], ['c9_china', 236, 180, 13, 10, 16, 10], ['c9_trade', 168, 206, 9, 12, 11, 12], ['k_basket', 268, 300], ['k_basket', 118, 380], ['k_upboat', 648, 166, 39, 10, 41, 10], ['k_woodpile', 250, 392, 14, 23, 16, 24],
  ],
  tiles: { T: ['c9_scrubA', 'c9_scrubB'], W: 'k_fence' }, behind: S => S.c9.herd,
  walls: [[33, 22, 38, 23], [35, 18, 41, 19]],
  rise: RISE, haze: [90, '#d8f0ee', 0.4], front: [['c9_scrubA', 30, 460], ['c9_scrubB', 56, 464], ['c9_scrubB', 210, 462], ['c9_scrubA', 330, 464], ['c9_scrubB', 352, 460], ['c9_scrubA', 520, 462], ['c9_scrubB', 660, 462]],
  busy: [['k_potter', 262, 168, 1, 'halted'], ['k_coastwoman', 226, 302, 1], ['k_coastman', 150, 220, 0], ['k_coastwoman', 268, 392, 0]],
  walks: [
    { sprite: 'k_docker', path: [[27, 7.8], [23, 7.9], [23, 11]], speed: 23, pause: 1500, hide: 'halted' },
    { sprite: 'k_docker', path: [[31, 7.8], [20, 7.8]], speed: 24, pause: 1900, hide: 'halted' },
    { sprite: 'k_coastkid', path: [[10, 20], [15.4, 19], [15, 16]], speed: 34, pause: 1000 },
    { sprite: 'k_goat', path: [[5, 18.6], [6.4, 19.8]], speed: 7, beat: 340, pause: 4600 },
    { sprite: 'k_goat', path: [[16.6, 21.4], [18.4, 22.4]], speed: 7, beat: 340, pause: 5400 },
    { sprite: 'k_coastman', path: [[24, 13.4], [15, 14.4], [12, 14.6]], speed: 14, pause: 3400 },
  ],
  under: [{ make: surf, to: { x: 6, alpha: 0.3 }, ms: 2400 }],
  smoke: [[200, 268]], fires: [[200, 290, 18]],
};

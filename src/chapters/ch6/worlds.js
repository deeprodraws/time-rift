// The painted places of chapter 6. Each has its own light, ground and height.
//   London          grey river light and autumn trees, muddy lanes stepping down from Westminster to the wharf
//   England 1100s   fresh spring green, strip fields on the rise, a thatched port below, the hermit's wood on its bank
//   Constantinople  a rosy smoky evening, a marble terrace over the city, the sea wall with its water gates
//   Russia          golden birches and dark firs, a log fort on the river bluff
//   Amiens          pale spring sun, the cathedral on its terrace, vines on the slope below
import { land, pal, slab, cobble, dirt, earth, grass, planks, water, mix, hash, noise, step, castersOf, stamp } from '../../core/terrain.js';
import { masonry, bank } from '../../core/height.js';
import { roadMap } from '../../core/land.js';
import { FOLK, NEW, pick } from './goods.js';
import { BUILDINGS } from './buildings.js';

const art = { ...pick(...NEW, 'l_cypress', 'l_olive', 'e_rick', 'e_rock'), ...BUILDINGS };
const tall = (S, set) => castersOf(S, S.area.c6.decor.filter(d => !/none|fire/.test(d[0])), set.filter(s => !/sheep|coffins|rowboat/.test(s[0])));
const scatter = (n, seed, f, [a, b, c, d]) => { for (let i = 0; i < n; i++) f(a + hash(i, 1, seed) * (c - a), b + hash(i, 2, seed) * (d - b), i); };
const sides = (t, S, keys, y0, y1, xs = [6, t.W - 6], gap = 21) => { for (let y = y0; y < y1; y += gap) for (const x of xs) stamp(t, S, keys[Math.floor(hash(x, y, 92) * keys.length)], x + (hash(y, x, 93) - 0.5) * 10, y + 8, hash(y, 4, 91) > 0.5); };
const row = (t, S, keys, y, a, b, gap, seed) => { for (let x = a; x < b; x += gap) stamp(t, S, keys[Math.floor(hash(x, y, seed) * keys.length)], x + (hash(x, 3, seed) - 0.5) * 9, y + (hash(x, 5, seed) - 0.5) * 5, hash(x, 6, seed) > 0.5); };
const ridges = (W, base, gap, big, seed) => [0, 1, 2].map(k => Array.from({ length: W + 8 }, (_, x) => base + k * gap + noise(x, k * 9, 64 - k * 14, seed) * big + noise(x, k * 9, 9, seed + 1) * 2));
const hills = (R, cols, sky, x, y, n, h) => { let k = 2; while (k >= 0 && y < R[k][x]) k--; if (k < 0) return mix(sky[0], sky[1], y / h); return step(cols[k], (R[k][x + 5] < R[k][x] ? 0.45 : 0.1) + n * 0.45, x, y); };
// trees and other single things that stand on their map letter, everywhere but on the border
const grow = plan => S => S.rows.forEach((r, y) => [...r].forEach((ch, x) => { const k = plan[ch]; if (!k || !x || !y || x === r.length - 1 || y === S.rows.length - 1 || (plan.not || []).includes(x + ',' + y)) return; S.layer.add(S.add.image(x * 16 + 8 + Math.round((hash(x, y, 5) - 0.5) * 5), y * 16 + 16, k[Math.floor(hash(x, y, 78) * k.length)]).setOrigin(0.5, 1).setFlipX(hash(x, y, 79) > 0.5)); }));
// a city wall seen from above: a walk of flat stones with teeth along its inner edge
const wallTop = (p, red) => (x, y, n) => { const u = x; if (u > 11) return y % 12 < 7 ? p[u === 12 ? 4 : 2] : p[0]; return y % 9 === 0 || (u + Math.floor(y / 9) * 5) % 10 === 0 ? p[0] : step(red && Math.floor(y / 9) % 3 === 0 ? red : p, 0.35 + n * 0.5, x, y); };
// a slow wander for the edges of ground patches, so that no border runs ruler straight
const wob = (x, y, k) => (noise(x, y, 26, 71) - 0.5) * k * 2 + (noise(x, y, 7, 72) - 0.5) * k * 0.7;
const edge = (x, W) => Math.min(x, W - 1 - x);

// ------------------------------------------------------------ London
const MUD = pal('#6a5248', '#806456', '#967a66', '#ac9078', '#c4aa8e'), STONES = pal('#76706e', '#8a8480', '#a09890', '#b6aca0', '#ccc2b2'), GREEN = pal('#465a36', '#5a703e', '#748848', '#92a058', '#b4b86c'), THAMES = pal('#34504e', '#42625c', '#54766a', '#6c8e7a', '#8eaa8e', '#dce4cc'), DOCK = pal('#4a3a34', '#6c5446', '#866a56', '#a08268', '#b89a7c');
const mud = dirt(MUD), lane = cobble(STONES, pal('#5e5654')[0], 5), green = grass(GREEN, { flowers: pal('#e8a04a', '#d8643a', '#f0dc9a'), rare: 0.975 }), thames = water(THAMES), dock = planks(DOCK, 6), flags = slab(STONES, 15, 9, pal('#5e5654')[0], { moss: pal('#6e7a50')[0] });
const LFACE = masonry(pal('#5c5658', '#78706e', '#8e8680', '#a49a90', '#bcb0a2'), 12, 7), LTREAD = pal('#d8cebc', '#a0968a', '#5a5054'), LWALL = pal('#6a6466', '#8a8280', '#a29a94', '#b8b0a6', '#d0c8ba');
const LRISE = [
  { on: [[0, 0, 45, 21]], h: 1, look: LFACE, tread: LTREAD, steps: [[4, 7], [13, 16], [20, 25], [31, 34], [39, 42]] },
  { on: [[0, 0, 45, 8]], h: 1, look: LFACE, rough: 2, tread: LTREAD, steps: [[9, 13], [21, 24], [33, 36]] },
];
LRISE.sky = 22;
function london(S) {
  const W = S.map.width, near = roadMap(W, S.map.height, [[[376, 20], [376, 420]], [[10, 170], [726, 170]], [[0, 226], [726, 232]], [[20, 300], [726, 300]], [[20, 345], [716, 345]], [[184, 112], [184, 170]], [[552, 112], [552, 170]], [[24, 128], [716, 128]], [[504, 240], [504, 300]]]);
  return land(S, 'c6_londonland', { rise: LRISE,
    at(x, y, n, r, m) {
      if (y < 22) return mix([176, 186, 200], [240, 222, 196], y / 22);
      if (y >= 432) return y < 435 ? THAMES[0] : thames(x, y, n, r, m);
      const e = edge(x, W); if (e < 14 && !(x < 20 && y > 206 && y < 242)) return wallTop(LWALL)(e, y, n);
      if (y >= 416) return x >= 224 && x < 480 ? (y > 429 ? DOCK[0] : dock(x, y, n)) : y < 419 ? LWALL[4] : LFACE(x, y - 416, 16, n);
      if (y > 366) return x > 226 && x < 520 && y > 384 && m + n * 0.2 > 0.42 ? dock(x, y, n) : flags(x, y, n * 0.8, r, m);
      const d = near(x, y) + (n - 0.5) * 6 + wob(x, y, 7); if (d < 13) return lane(x, y, n * 0.8 + 0.12, r, m); if (d < 17 && r > 0.4) return MUD[1];
      if (y < 146) return green(x, y, n, r, m);
      return m + n * 0.3 + wob(x, y, 0.1) > 0.8 ? green(x, y, n, r, m) : mud(x, y, n, r, m);
    },
    tall: tall(S, LONDON.set),
    then(t) {
      const { R, E, W } = t; stamp(t, S, 'q_lonfar', W / 2, 30); sides(t, S, ['q_bushA', 'q_bush'], 40, 130, [24, W - 24], 34);
      scatter(80, 21, (x, y, i) => R(['#dc9038', '#b8642c', '#f4c258'][i % 3], x, y, 2, 1), [20, 30, W - 20, 200]);   // fallen leaves
      for (const [x, y, a] of [[300, 262, 15], [440, 322, 12], [640, 212, 16], [120, 318, 11], [560, 392, 13]]) { E('#54686e', x, y, a, 4, 0.7); E('#a8c0c4', x - 3, y - 1, a * 0.5, 1.4, 0.6); }   // puddles
      for (const x of [214, 494, 640, 90]) { R('#3a3034', x, 410, 5, 8); R('#8a8480', x, 408, 5, 3); }
      scatter(40, 23, (x, y) => R('#e0c078', x, y, 3, 1), [40, 190, 220, 286]);
    },
  });
}
const LONDON = {
  ground: london, folk: FOLK, more: ['k_rowboat'], art, rise: LRISE, haze: [96, '#e8dccc', 0.34], front: [['k_rowboat', 130, 522, { s: 1.4 }], ['k_rowboat', 640, 524, { s: 1.4, flip: 1 }]],
  swap: { 'c6_shop@13': 'b_shopB', 'c6_shop@31': 'b_shopC', 'c6_shop@40': 'b_shopD', 'c6_house@17': 'b_lonB', 'c6_house@26': 'b_lonC' },
  set: [
    ['q_wool', 272, 416, 16, 25, 17, 25], ['q_barrels', 624, 416, 38, 25, 39, 25], ['q_cart', 160, 400, 8, 24, 11, 24], ['q_ale', 120, 272], ['q_ale', 152, 272, null, null, null, null, { flip: 1 }], ['q_barrels', 696, 304, 43, 18, 43, 18], ['k_rowboat', 584, 474], ['k_rowboat', 90, 468, null, null, null, null, { flip: 1 }],
    ['q_coffins', 552, 304, null, null, null, null, { hide: '!plague' }], ['q_coffins', 420, 304, null, null, null, null, { hide: '!plague', flip: 1 }],
  ],
  after: grow({ P: ['q_oak', 'q_oakB'], N: ['q_stbread', 'q_stfruit', 'q_stfish', 'q_stpots', 'q_stcloth'], not: ['7,16', '9,16'] }), tiles: {}, walls: [],
  busy: [['q_guard', 28, 206, 0], ['q_guard', 28, 262, 0], ['q_porter', 440, 402, 1], ['q_woman2', 176, 214, 1, 'plague'], ['q_mourner', 566, 322, 1, '!plague']],
  walks: [
    { sprite: 'q_porter', path: [[23, 24.6], [23, 17.6], [30, 17.8]], speed: 19, pause: 2200, hide: 'plague' }, { sprite: 'q_woman', path: [[2, 13.6], [14, 13.8], [17, 17.6]], speed: 16, pause: 3000, hide: 'plague' }, { sprite: 'q_kid', path: [[16.6, 12.4], [20, 13.4], [18, 11.4]], speed: 34, pause: 800, hide: 'plague' },
    { sprite: 'q_monk', path: [[36, 8.2], [35, 10], [27, 10.2]], speed: 14, pause: 3600 }, { sprite: 'q_man', path: [[44, 14.6], [36, 14.4], [36, 21]], speed: 17, pause: 2600 }, { sprite: 'q_mourner', path: [[40, 17.6], [24, 17.8], [23, 11]], speed: 10, pause: 4000, hide: '!plague' }, { sprite: 'k_pig', path: [[19, 19.2], [23.6, 19.4]], speed: 9, beat: 260, pause: 2600 },
  ],
  sways: [{ key: 'q_cog', x: 312, y: 508, to: { y: 510 }, ms: 2300 }, { key: 'q_cogB', x: 472, y: 509, to: { y: 507 }, ms: 2700 }],
  hens: [[664, 216], [676, 224]], smoke: [[103, 256, 0xb8b0b0], [456, 136, 0xb8b0b0], [544, 136, 0xb8b0b0], [296, 262, 0xb8b0b0], [404, 260, 0xb8b0b0]],
};

// ------------------------------------------------------------ England in Godric's day
const MEAD = pal('#3e6a3a', '#528244', '#6c9c4c', '#8eb65a', '#b8d478'), LOAM = pal('#7a5a42', '#90704e', '#a8875e', '#bc9e72', '#d2b88c'), SEA = pal('#2c5a74', '#3a708a', '#4f8a9e', '#6ca6b0', '#98c6c4', '#f4fcf4'), CORN = pal('#8a6a30', '#b08a3c', '#cca64a', '#e4c464', '#f6e090'), SOD = pal('#5e4232', '#74523c', '#8c664a', '#a27c5a');
const mead = grass(MEAD, { flowers: pal('#ffffff', '#f8e060', '#e890b0', '#a8b8f0'), rare: 0.965 }), loam = dirt(LOAM), sea = water(SEA), ESTONE = pal('#8c8478', '#a0968a', '#b4aa9a', '#c8beac', '#dcd2be'), yard = cobble(ESTONE, pal('#7c6c58')[0], 5);
const EBANK = bank(pal('#5e4636', '#785a42', '#947254', '#ae8c68', '#c8a880')), ETREAD = pal('#e0cca0', '#a48660', '#5a4234');
const ERISE = [{ on: [[0, 0, 39, 7], [32, 8, 39, 18]], h: 1, look: EBANK, rough: 4, tread: ETREAD, steps: [[4, 6], [9, 11], [34, 36]], side: [{ at: 'w', rows: [9, 10], w: 2 }] }];
ERISE.sky = 20;
const ESKY = [pal('#a4bcc4', '#b0c8c8'), pal('#84ac84', '#94ba8a', '#a8c898'), pal('#5e9054', '#70a05e', '#88b46c')];
function england(S) {
  const W = S.map.width, R = ridges(W, 5, 5, 7, 31), near = roadMap(W, S.map.height, [[[20, 120], [420, 120], [600, 116]], [[328, 20], [328, 120]], [[88, 96], [88, 150], [170, 156], [190, 190]], [[168, 120], [168, 156]], [[30, 168], [90, 156]], [[250, 70], [250, 120]], [[552, 100], [552, 190], [568, 230], [560, 320], [480, 340]], [[552, 160], [480, 160], [470, 180]], [[88, 280], [120, 310], [190, 300]], [[600, 140], [560, 200]]]);
  return land(S, 'c6_englandland', { rise: ERISE,
    at(x, y, n, r, m) {
      if (y < 20) return hills(R, ESKY, pal('#8cc0e0', '#eaf0d8'), x, y, n, 20);
      const s = 368 + Math.sin(x / 34) * 2; if (y >= 352) { if (x >= 128 && x < 480) return y < 368 ? y > 365 ? DOCK[0] : dock(x, y, n) : sea(x, y, n, r, m); if (y > s) return y < s + 3 ? SEA[5] : sea(x, y, n, r, m); return y > s - 7 ? step(LOAM, 0.3 + n * 0.5, x, y) : y < 356 ? mead(x, y, n, r, m) : step(ESTONE, n, x, y); }
      if (x > 30 && x < 160 && y > 30 && y < 97) {   // three strips: autumn corn, green spring corn, and one left to rest
        const w = x + noise(x, y, 30, 3) * 6, k = Math.floor((w - 32) / 43); if (Math.abs(w - 32 - k * 43) < 3) return mead(x, y, n, r, m); if (k === 0) return y % 7 < 1 ? CORN[0] : step(CORN, 0.2 + n * 0.5 + hash(x, y >> 2, 4) * 0.35, x, y); if (k === 1) return w % 6 < 2 ? SOD[1] : step(MEAD, 0.4 + n * 0.5 + (y % 5 === 0 ? 0.2 : 0), x, y); return w % 8 < 1.4 ? SOD[0] : r > 0.95 ? MEAD[2] : step(SOD, 0.3 + n * 0.7, x, y);
      }
      const d = near(x, y) + (n - 0.5) * 7 + wob(x, y, 6); if (d < 13) return loam(x, y, n, r, m); if (d < 17 && r > 0.4) return LOAM[1];
      if (x > 140 && x < 524 && y > 144) { const q = Math.min(x - 172, 492 - x, y - 140) + (n - 0.5) * 8 + wob(x, y, 20); if (q > 4) return m + n * 0.2 > 0.4 ? yard(x, y, n * 0.8 + 0.1, r, m) : loam(x, y, n, r, m); if (q > 0 && r > 0.5) return LOAM[2]; }
      return mead(x, y, n, r, m);
    },
    tall: tall(S, ENGLAND.set),
    then(t) {
      const { R, E, W } = t; sides(t, S, ['q_elm', 'q_bush', 'q_ash', 'q_may', 'q_elm'], 40, 336, [4, W - 4], 22);
      stamp(t, S, 'q_sheaves', 58, 56);
      scatter(60, 25, (x, y, i) => R(['#ffffff', '#f8e060', '#e890b0'][i % 3], x, y, 2, 2), [510, 30, 620, 300]); scatter(30, 26, (x, y) => R('#8a7058', x, y, 2, 1), [180, 200, 480, 340]);
      for (const [x, y] of [[60, 420], [540, 400], [600, 430], [440, 424]]) { E('#6ca6b0', x, y, 14, 3, 0.5); } E('#4a7a8a', 306, 262, 12, 4, 0.6);
    },
  });
}
const ENGLAND = {
  ground: england, folk: FOLK, more: ['k_rowboat', 'k_fence'], art, rise: ERISE, haze: [80, '#eef4e4', 0.32], front: [['q_frontG', 40, 474, { s: 1.4 }], ['k_rowboat', 480, 456, { s: 1.4 }]],
  swap: { c6_house: 'b_engA', 'c6_house@27': 'b_engB' },
  set: [
    ['q_stcloth', 212, 256, 12, 15, 13, 15], ['q_stfruit', 264, 256, 16, 15, 16, 15], ['e_rick', 136, 64, 8, 3, 8, 3], ['e_rick', 156, 64, 9, 3, 9, 3], ['q_skeps', 104, 208, 5, 12, 7, 12], ['q_net', 456, 352, 27, 21, 29, 21], ['q_barrels', 408, 224, 24, 13, 26, 13], ['q_sheep', 60, 222], ['q_sheep', 118, 252], ['q_sheep', 96, 330, null, null, null, null, { flip: 1 }], ['q_sheep', 480, 90], ['k_rowboat', 90, 396],
  ],
  after: grow({ T: ['q_elm', 'q_ash', 'q_may'], P: ['q_ash', 'q_elm', 'q_may'] }), tiles: { W: 'k_fence' }, walls: [],
  busy: [['q_reaper', 118, 84, 1], ['q_porter', 292, 350, 0]],
  walks: [
    { sprite: 'q_shepherd', path: [[4, 11.4], [7, 14], [7, 20]], speed: 14, pause: 3600 }, { sprite: 'q_woman', path: [[12, 11.8], [16, 12.4], [24, 12.2]], speed: 17, pause: 2800 }, { sprite: 'q_porter', path: [[14, 20.4], [14, 18], [18, 15]], speed: 19, pause: 2400 }, { sprite: 'q_kid2', path: [[21, 16.4], [24, 14.8], [22, 18]], speed: 34, pause: 900 },
    { sprite: 'q_cow', path: [[14, 5.6], [10.6, 5.2]], speed: 7, beat: 380, pause: 5200 }, { sprite: 'q_sheep', path: [[23, 5.6], [29, 6]], speed: 8, beat: 300, pause: 4000 }, { sprite: 'q_monk', path: [[33, 10], [35, 11.4]], speed: 11, pause: 4600 },
  ],
  sways: [{ key: 'q_cogC', x: 216, y: 446, to: { y: 448 }, ms: 2300 }, { key: 'q_cog', x: 344, y: 447, to: { y: 445 }, ms: 2700 }],
  hens: [[112, 116], [122, 122], [232, 196]], smoke: [[303, 96, 0xd8d0c8], [359, 96, 0xd8d0c8], [88, 30, 0xd8d0c8]],
};

// ------------------------------------------------------------ Constantinople
const MARB = pal('#b8a0a0', '#ccb4ac', '#dec8ba', '#ecdaca', '#f8ecdc'), PAVE = pal('#8e7476', '#a48884', '#b89c92', '#ccb0a2', '#dec6b4'), DUSTY = pal('#9a7468', '#b08a78', '#c49e88', '#d6b49a', '#e6cab0'), BOS = pal('#2f4c78', '#3d6290', '#5580a8', '#7aa0ba', '#b8b8c4', '#fce8d8');
const marble = slab(MARB, 18, 11, pal('#94787c')[0], { worn: 1 }), street = slab(PAVE, 14, 8, pal('#70565c')[0]), dusty = dirt(DUSTY), bos = water(BOS), garden = grass(pal('#3e5a44', '#507050', '#6c8a58', '#8ea468', '#b4bc80'), { flowers: pal('#e85a7a', '#f8e0a0', '#ffffff'), rare: 0.96 });
const CWALL = pal('#8a6e6c', '#a48882', '#bea298', '#d4baaa', '#ead4c0'), CRED = pal('#7a3e3a', '#944c42', '#ac5e4e', '#c0745e'), stoneC = masonry(CWALL, 11, 5), brickC = masonry(pal('#6e3634', '#8c463e', '#a45648', '#b86a56', '#ca8068'), 7, 3);
const CFACE = (x, t, H, n) => (t % 12 < 5 ? brickC : stoneC)(x, t, H, n), CTREAD = pal('#fff0dc', '#cbb0a2', '#7a5c62');
const CRISE = [
  { on: [[0, 0, 39, 21]], h: 1, look: CFACE, tread: CTREAD, steps: [[2, 5], [8, 10], [33, 36]] },
  { on: [[0, 0, 39, 8]], h: 1, look: CFACE, tread: CTREAD, steps: [[9, 15], [21, 25], [28, 32]] },
];
CRISE.sky = 20;
function constantinople(S) {
  const W = S.map.width, near = roadMap(W, S.map.height, [[[20, 184], [620, 184]], [[56, 184], [56, 340]], [[296, 184], [296, 320]], [[392, 184], [392, 340]], [[600, 184], [600, 340]], [[20, 328], [620, 328]]]);
  return land(S, 'c6_constantinopleland', { rise: CRISE,
    at(x, y, n, r, m) {
      if (y < 20) return mix([150, 130, 170], [250, 200, 160], y / 20);
      if (y >= 384) return y < 387 ? BOS[0] : bos(x, y, n, r, m);
      if (y >= 368) { const pier = (x >= 32 && x < 192) || (x >= 480 && x < 624); return pier ? (y > 381 ? DOCK[0] : dock(x, y, n)) : y < 371 ? CWALL[4] : CFACE(x, y - 368, 16, n); }
      const e = edge(x, W); if (e < 14) return wallTop(CWALL, CRED)(e, y, n);
      if (y < 160) {
        const q = Math.hypot((x - 200) / 1.5, (y - 146) * 1.5); if (q < 24 && y > 142) return q > 20 ? pal('#8a3f4e')[0] : q < 9 ? step(pal('#7a3444', '#9a4a58', '#b0606a'), n, x, y) : MARB[3 + (hash(x >> 2, y >> 2, 3) > 0.6)];   // round floor of purple stone before the church
        const gx = x + wob(x, y, 16); if ((gx < 76 || gx > 346) && y < 116 + wob(y, x, 8) && m + n * 0.25 > 0.62 && !(gx > 424 && y > 90)) return garden(x, y, n, r, m); return marble(x, y, n * 0.86, r, m);
      }
      const c = Math.hypot((x - 344) / 1.35, y - 236); if (c < 50) { const a = Math.atan2(y - 236, (x - 344) / 1.35), k = Math.floor((a + 3.2) * 16 / 6.28); return c > 47 || (c > 34 && c < 36) ? pal('#7a4a5a')[0] : c > 36 ? step(k % 2 ? MARB : pal('#94566a', '#a8687a', '#bc7e8a', '#d09aa0'), 0.35 + n * 0.5, x, y) : c > 20 ? step(MARB, 0.4 + n * 0.5, x, y) : step(pal('#5a7a86', '#6e909a', '#86a6aa'), n, x, y); }   // the ring of coloured stone around the column
      const d = near(x, y) + (n - 0.5) * 5 + wob(x, y, 12); if (d < 17) return street(x, y, n * 0.8 + 0.1, r, m); return m + n * 0.25 > 0.66 ? dusty(x, y, n, r, m) : m + wob(x, y, 0.1) < 0.34 ? garden(x, y, n, r, m) : r > 0.992 ? PAVE[0] : street(x, y, n * 0.7, r, m);
    },
    tall: tall(S, CONSTANTINOPLE.set),
    then(t) {
      const { R, E, W } = t; stamp(t, S, 'q_confar', W / 2, 30); sides(t, S, ['q_bush', 'l_cypress'], 40, 130, [22, W - 22], 40);
      scatter(70, 27, (x, y, i) => R(['#dfae44', '#35549e', '#e4d6bc', '#a83a44'][i % 4], x, y, 2, 2), [440, 116, 540, 132]); scatter(90, 28, (x, y, i) => R(i % 3 ? '#6a4e52' : '#f0dcc4', x, y, 2 + i % 2, 1), [20, 180, 620, 340]);
      for (const [x, y, a] of [[552, 262, 34], [236, 262, 28], [488, 230, 26], [350, 100, 24]]) E('#3a2630', x, y, a, 7, 0.3);   // soot
      for (const [x, y] of [[250, 410], [330, 428], [420, 404], [180, 436]]) E('#d8a0a0', x, y, 18, 2.4, 0.4);
    },
  });
}
const CONSTANTINOPLE = {
  ground: constantinople, folk: FOLK, more: ['k_rowboat'], art, rise: CRISE, haze: [90, '#f4c8b0', 0.34], front: [['k_rowboat', 300, 462, { s: 1.4 }]],
  swap: { 'c6_byzhouse@34': 'b_byzC', 'c6_byzhouse@28': 'b_byzB' },
  set: [
    ['q_loot', 488, 224, 29, 13, 31, 13], ['q_ruin', 232, 256, 13, 15, 15, 15], ['q_ruin', 352, 96, 20, 5, 23, 5, { flip: 1 }], ['q_well', 328, 304, 19, 18, 21, 18], ['q_stpots', 144, 288, 8, 17, 9, 17], ['l_olive', 616, 96, 37, 5, 38, 5], ['l_olive', 40, 128, 1, 7, 3, 7], ['q_barrels', 152, 384], ['k_rowboat', 200, 420], ['q_stcloth', 192, 224, 11, 13, 12, 13], ['q_ruin', 416, 352, 24, 21, 27, 21, { flip: 1 }], ['q_barrels', 272, 352, 16, 21, 17, 21], ['l_olive', 504, 272, 30, 16, 32, 16], ['q_bush', 128, 224, 7, 13, 8, 13], ['q_net', 176, 352, 10, 21, 12, 21],
  ],
  after: grow({ C: ['l_cypress'], not: ['3,9'] }), tiles: {}, walls: [],
  busy: [['q_byzman', 164, 292, 1], ['q_byzwoman', 290, 306, 0]],
  walks: [
    { sprite: 'q_byzwoman', path: [[5, 13], [10, 13.6], [11, 16.6]], speed: 15, pause: 3400 }, { sprite: 'q_byzman', path: [[21, 13.4], [21, 16], [22.6, 19.4]], speed: 16, pause: 3000 }, { sprite: 'q_monk', path: [[20, 8.2], [26, 8.4]], speed: 12, pause: 4200 }, { sprite: 'q_porter', path: [[6, 23.2], [10, 23.2]], speed: 17, pause: 2600 },
  ],
  sways: [{ key: 'q_galley', x: 76, y: 446, to: { y: 448 }, ms: 2500 }, { key: 'q_cogC', x: 572, y: 447, to: { y: 445 }, ms: 2800 }],
  hens: [[432, 300]], smoke: [[566, 186, 0x4a3c48], [556, 192, 0x5a4a54], [300, 26, 0x4a3c48], [440, 22, 0x4a3c48], [60, 24, 0x5a4a54]],
};

// ------------------------------------------------------------ Russia under the Tatars
const TAIGA = pal('#5a5a36', '#70703e', '#8a864a', '#a89c58', '#c8b870'), RMUD = pal('#5e4a42', '#74594c', '#8c6e5a', '#a4866c', '#bea284'), RIVER = pal('#2c4860', '#395c74', '#4c7488', '#6890a0', '#94b4bc', '#e8f0f0'), RSAND = pal('#94806c', '#a8927a', '#bca68a', '#d0ba9c');
const taiga = grass(TAIGA, { flowers: pal('#dc9038', '#c85a34', '#ecd272'), rare: 0.97 }), rmud = dirt(RMUD), river = water(RIVER), shingle = earth(RSAND), moss = grass(pal('#465c44', '#58704a', '#6e8652', '#8a9c60', '#aab478'));
const RBANK = bank(pal('#4a3a3a', '#64504a', '#7e665a', '#9a806e', '#b89c86')), RTREAD = pal('#d0ac7c', '#946e4c', '#4c3630');
const RRISE = [
  { on: [[0, 0, 39, 21]], h: 1, look: RBANK, rough: 4, tread: RTREAD, steps: [[3, 6], [19, 22], [31, 33]] },
  { on: [[0, 0, 39, 11]], h: 1, look: RBANK, rough: 4, tread: RTREAD, steps: [[9, 11], [24, 28], [34, 36]] },
];
RRISE.sky = 22;
const RSKY = [pal('#8c98a8', '#9aa6b0'), pal('#6c7e84', '#7c8e8c', '#929c90'), pal('#8a7a48', '#a48c4c', '#c0a45a')];
function rus(S) {
  const W = S.map.width, R = ridges(W, 6, 5, 7, 47), near = roadMap(W, S.map.height, [[[16, 218], [624, 218]], [[168, 160], [168, 218]], [[424, 176], [424, 218]], [[568, 176], [568, 218]], [[372, 178], [580, 178]], [[72, 218], [88, 280], [88, 372]], [[248, 218], [248, 300], [330, 320], [336, 370]], [[488, 320], [470, 270], [430, 218]], [[88, 290], [248, 300]], [[520, 320], [516, 372]]]);
  return land(S, 'c6_rusland', { rise: RRISE,
    at(x, y, n, r, m) {
      if (y < 22) return hills(R, RSKY, pal('#8ea0bc', '#e8d4bc'), x, y, n, 22);
      const s = 382 + Math.sin(x / 30) * 3; if (y > s) return y < s + 3 ? RIVER[5] : river(x, y, n, r, m); if (y >= 368) return y > s - 5 ? RSAND[0] : shingle(x, y, n, r, m);
      const d = near(x, y) + (n - 0.5) * 10; if (d < 13) return (y % 7 < 1 && d < 9 && m > 0.55) ? RMUD[0] : rmud(x, y, n, r, m); if (d < 17 && r > 0.4) return RMUD[1];
      if (Math.hypot((x - 568) / 1.7, y - 172) < 30 + (n - 0.5) * 12) return rmud(x, y, n * 0.8 + 0.15, r, m);
      return m + n * 0.3 > 0.66 ? moss(x, y, n, r, m) : taiga(x, y, n, r, m);
    },
    tall: tall(S, RUS.set),
    then(t) {
      const { R, E, W } = t; stamp(t, S, 'q_rusfar', W / 2, 26); row(t, S, ['q_firB', 'q_fir', 'q_firB'], 34, 10, W, 24, 5); sides(t, S, ['q_fir', 'q_birch', 'q_firB', 'q_birchB'], 50, 350, [4, W - 4], 20);
      scatter(150, 29, (x, y, i) => R(['#ecd272', '#dc9038', '#d0ac44'][i % 3], x, y, 2, 1), [16, 40, 624, 350]); scatter(24, 30, (x, y) => { R('#8a8480', x, y, 4, 2); R('#b8b0a8', x, y, 3, 1); }, [16, 370, 624, 380]);
      for (const [x, y] of [[180, 220], [470, 222], [330, 216]]) { E('#54686e', x, y, 13, 3, 0.7); E('#a8c0c4', x - 2, y - 1, 7, 1, 0.6); }
    },
  });
}
const RUS = {
  ground: rus, folk: FOLK, more: ['k_rowboat', 'k_woodpile'], art, rise: RRISE, haze: [90, '#dcd4d8', 0.36], front: [['q_fir', 250, 476, { s: 1.5 }], ['q_birch', 600, 478, { s: 1.4 }], ['q_firB', 280, 470, { s: 1.4 }]],
  swap: { 'c6_izba@15': 'b_izbaB', 'c6_izba@30': 'b_izbaC' },
  set: [
    ['q_icons', 260, 144, 15, 8, 17, 8], ['q_furs', 376, 256, 22, 15, 24, 15], ['q_cart', 376, 320, 22, 19, 24, 19], ['q_horse', 548, 304, 33, 18, 35, 18], ['q_horse', 576, 330, 35, 20, 36, 20, { flip: 1 }], ['k_woodpile', 160, 288, 9, 17, 10, 17], ['q_barrels', 328, 160, 19, 9, 21, 9], ['k_rowboat', 380, 410], ['q_net', 230, 382],
  ],
  after: grow({ T: ['q_birch', 'q_fir', 'q_birchB', 'q_firB', 'q_birch'] }), tiles: { Z: 'q_tug' }, walls: [],
  busy: [['q_rusman', 146, 294, 0], ['q_rider', 520, 306, 0]],
  walks: [
    { sprite: 'q_ruswoman', path: [[7, 18.6], [12, 18.4], [18, 19]], speed: 16, pause: 3000 }, { sprite: 'q_rusman', path: [[2, 13.4], [14, 13.6], [29, 13.4]], speed: 18, pause: 2800 }, { sprite: 'q_rider', path: [[32, 13.4], [37, 13.6]], speed: 14, pause: 3800 }, { sprite: 'q_monk', path: [[12, 10.4], [16, 10.8]], speed: 11, pause: 4400 }, { sprite: 'q_kid', path: [[8, 20], [12, 20.6], [10, 19.4]], speed: 33, pause: 900 },
  ],
  sways: [{ key: 'q_river', x: 88, y: 446, to: { y: 447 }, ms: 2400 }],
  hens: [[196, 300], [208, 306]], smoke: [[88, 208, 0xc8c4c8], [248, 222, 0xc8c4c8], [488, 242, 0xc8c4c8], [568, 100, 0xc8c4c8], [360, 100, 0x8a8088]],
};

// ------------------------------------------------------------ Amiens and the schools of Paris
const PRE = pal('#4c7a4a', '#629450', '#80ae5c', '#a2c670', '#c8de90'), CHALK = pal('#b8a07c', '#ccb48e', '#dcc8a2', '#eadab8', '#f6ead0'), PARVIS = pal('#c4b494', '#d4c4a4', '#e2d4b6', '#eee2c8', '#f8f0dc');
const pre = grass(PRE, { flowers: pal('#f4a8c0', '#ffffff', '#f8e070', '#a8a8f0'), rare: 0.96 }), chalk = dirt(CHALK), parvis = slab(PARVIS, 16, 10, pal('#a89878')[0]), vineSoil = dirt(pal('#8a6a50', '#a08060', '#b49674', '#c8ac8a'));
const FFACE = masonry(pal('#94826a', '#b09c80', '#c6b294', '#d8c6a8', '#ecdcc0'), 12, 7), FTREAD = pal('#fff6e0', '#d0bc98', '#847058'), FBANK = bank(pal('#6e5c44', '#8a7454', '#a68e68', '#c0a880', '#d8c49c'));
const FRISE = [
  { on: [[0, 0, 35, 19]], h: 1, look: FBANK, rough: 3, tread: FTREAD, steps: [[6, 9], [17, 20], [28, 31]] },
  { on: [[0, 0, 35, 11]], h: 1, look: FFACE, tread: FTREAD, steps: [[4, 7], [16, 20], [27, 29], [33, 35]] },
];
FRISE.sky = 20;
const FSKY = [pal('#a8b8d4', '#b8c4dc'), pal('#94b0a8', '#a4c0ac', '#b8ccb4'), pal('#74a068', '#88b272', '#a0c480')];
function france(S) {
  const W = S.map.width, R = ridges(W, 5, 5, 6, 61), near = roadMap(W, S.map.height, [[[16, 218], [576, 218]], [[104, 150], [92, 200]], [[296, 176], [296, 218]], [[40, 178], [170, 178]], [[400, 186], [540, 186]], [[296, 218], [296, 340]], [[128, 312], [128, 344]], [[128, 316], [420, 318], [512, 316]], [[472, 318], [472, 344]], [[20, 350], [556, 350]]]);
  return land(S, 'c6_franceland', { rise: FRISE,
    at(x, y, n, r, m) {
      if (y < 20) return hills(R, FSKY, pal('#9cc4ec', '#f6ece4'), x, y, n, 20);
      if (x > 170 && x < 420 && y > 28 && y < 194) { const e = Math.min(x - 170, 420 - x); return e < 2 ? PARVIS[0] : e < 6 ? PARVIS[4] : parvis(x, y, n * 0.86, r, m); }
      const d = near(x, y) + (n - 0.5) * 8; if (d < 12) return chalk(x, y, n, r, m); if (d < 16 && r > 0.4) return CHALK[1];
      if (y > 336 && y < 406 && ((x > 40 && x < 206) || (x > 372 && x < 484))) return vineSoil(x, y, n, r, m);
      return pre(x, y, n, r, m);
    },
    tall: tall(S, FRANCE.set),
    then(t) {
      const { R, W } = t; stamp(t, S, 'q_frfar', W / 2, 26); sides(t, S, ['q_ash', 'q_may', 'q_elm', 'q_bush'], 40, 180, [4, W - 4], 22); sides(t, S, ['q_ash', 'q_may', 'q_bush'], 240, 400, [4, W - 4], 24); row(t, S, ['q_bush', 'q_may', 'q_ash', 'q_bush'], 418, 20, W, 30, 6);
      scatter(110, 31, (x, y, i) => R(i % 3 ? '#fbd8dc' : '#f2a8bc', x, y, 2, 1), [16, 40, 560, 400]); scatter(60, 32, (x, y, i) => R(i % 2 ? '#fff8e4' : '#b8a684', x, y, 2 + i % 2, 1), [340, 150, 420, 190]);   // chips from the masons' yard
    },
  });
}
const FRANCE = {
  ground: france, folk: FOLK, more: [], art, rise: FRISE, haze: [84, '#f4f0f4', 0.32], front: [['q_may', 60, 440, { s: 1.4 }], ['q_frontG', 330, 440, { s: 1.4 }]],
  swap: { c6_house: 'b_frA', 'c6_house@32': 'b_frB', 'c6_house@26': 'b_frC', 'c6_house@31': 'b_frD', 'c6_house@8': 'b_frE' },
  set: [
    ['q_stones', 392, 176, 23, 10, 25, 10], ['q_carve', 376, 192, 22, 11, 24, 11], ['q_desk', 350, 256, 21, 15, 22, 15], ['q_panel', 352, 304, 21, 18, 22, 18], ['q_cart', 256, 256, 14, 15, 17, 15], ['q_barrels', 200, 304, 11, 18, 13, 18],
    ...[72, 120, 168].flatMap(x => [368, 400].map(y => ['q_vine', x, y, (x - 24) >> 4, (y >> 4) - 1, (x + 20) >> 4, (y >> 4) - 1])), ['q_vine', 408, 368, 24, 22, 26, 22], ['q_vine', 456, 368, 27, 22, 29, 22], ['q_vine', 408, 400, 24, 24, 26, 24], ['q_vine', 456, 400, 27, 24, 29, 24],
  ],
  after: grow({ T: ['q_may', 'q_ash'], C: ['q_may'] }), tiles: {}, walls: [],
  busy: [['q_mason', 344, 190, 0], ['q_reaper', 226, 366, 1]],
  walks: [
    { sprite: 'q_student', path: [[2, 11], [10, 11.2]], speed: 14, pause: 3600 }, { sprite: 'q_frwoman', path: [[2, 14], [14, 13.8], [31, 14.8]], speed: 17, pause: 3000 }, { sprite: 'q_mason', path: [[25, 11.2], [26, 13.4], [19, 13.6]], speed: 18, pause: 2400 }, { sprite: 'q_kid2', path: [[14, 17], [18, 17.4], [16, 18.6]], speed: 34, pause: 900 }, { sprite: 'q_monk', path: [[13, 10.9], [20, 11.2]], speed: 11, pause: 4400 }, { sprite: 'q_reaper', path: [[4, 21.2], [13, 21.4]], speed: 14, pause: 3400 },
  ],
  hens: [[500, 254], [510, 260]], smoke: [[473, 94, 0xd8d4d8], [441, 230, 0xd8d4d8], [150, 236, 0xd8d4d8]],
};

export const WORLDS = { london: LONDON, england: ENGLAND, constantinople: CONSTANTINOPLE, rus: RUS, france: FRANCE };

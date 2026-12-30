// Malacca, 1600s: the Dutch captain's chart table in the fort. Orders come in for goods; the player sails the ship to the coast that makes them.
// Facts: Stearns, 8th ed., chapter 16. 16.1: the zones of the Asian trading network, spices from Ceylon and the islands at the eastern end of
// Indonesia, the Straits of Malacca as a narrow point. 16.2: Malacca taken from the Portuguese (1641 in the chapter timeline), the Dutch hold on
// cloves, nutmeg and mace, the English and India's cotton cloth, profit from carrying goods between Asian ports. 16.2.1: cinnamon in Ceylon.
// Made up: the captain's looks, the room, the ships and their orange pennants. Coastlines are drawn by hand from plain geography.
import { paintTable, paintBust, strips, BRASS } from '../place.js';
import { rng, LINE } from '../../../fight/paint.js';

const LAND = [
  [[50, 45], [50, 27], [54, 26.6], [57, 27], [57.4, 25.6], [61.5, 25.1], [66.5, 25.4], [67.3, 24], [68.2, 23.6], [70.2, 22.9], [69, 22.3], [70.3, 20.9], [72.2, 21.2], [72.6, 22.2], [72.8, 20.5], [72.8, 19], [73.3, 17], [73.9, 15.4], [74.8, 13], [75.8, 11.2], [76.4, 9.5], [77.5, 8.1], [78.2, 8.9], [79, 9.4], [79.9, 10.4], [79.9, 12], [80.3, 13.4], [80.1, 15], [81, 15.9], [82.3, 16.7], [84.2, 18.4], [86.4, 19.9], [87, 21.3], [88.2, 21.7], [90, 22], [91.6, 22.6], [92.2, 21], [93.5, 19.7], [94.3, 18], [94.3, 16.1], [95.5, 15.8], [97, 17], [97.6, 15.5], [98.6, 13], [98.6, 11], [98.3, 8.6], [99.5, 7], [100.3, 5.8], [100.8, 3.9], [101.4, 2.7], [102.6, 2.1], [103.6, 1.4], [104.3, 1.6], [103.6, 3.4], [103.3, 5], [102.2, 6.2], [101, 6.9], [100.3, 8.4], [99.3, 9.4], [99.4, 11.2], [100, 12.8], [100.1, 13.4], [101, 13.4], [102.3, 12.1], [103.4, 10.7], [104.8, 10], [104.9, 8.7], [106.5, 9.7], [107.3, 10.5], [109, 11.5], [109.3, 13.2], [108.7, 15.4], [107, 16.9], [105.8, 18.6], [106.5, 20.2], [108, 21.6], [109.8, 21.5], [110, 20.4], [110.6, 21.2], [112, 21.8], [113.6, 22.3], [114.4, 22.6], [116.6, 23.2], [118, 24.5], [119.5, 25.6], [120.5, 27.5], [121.8, 29], [122, 30.5], [121.9, 31.7], [120.5, 33.5], [119.5, 35], [122, 37], [122, 45]],
  [[125, 45], [126, 37], [126.4, 34.4], [129, 35.2], [129.5, 37], [130, 45]], [[130, 33.6], [131, 33.8], [131.8, 32.8], [131, 31.2], [130.2, 31.6], [129.8, 32.8]], [[131, 34], [134, 34.8], [136, 33.5], [138.5, 34.7], [140.8, 35.5], [141, 45], [132, 45]], [[132.5, 33.8], [134.5, 34.2], [134, 33.3], [132.8, 32.8]],
  [[79.7, 9.8], [80.8, 9.4], [82, 7.4], [81.4, 6.1], [80.4, 5.8], [79.7, 7]],
  [[95.3, 5.6], [97.5, 5.2], [98.7, 3.7], [100.3, 2.5], [102, 0.6], [103.6, -0.9], [104.6, -2], [106, -3.1], [105.8, -5.6], [104.6, -5.8], [102.3, -4], [101, -2.3], [100.3, -0.8], [98.8, 1.6], [97, 3.3]],
  [[105.2, -6.7], [106, -5.9], [107, -5.95], [108.5, -6.6], [110.5, -6.9], [111, -6.4], [112.6, -6.9], [114.5, -7.8], [114.4, -8.7], [112, -8.3], [110, -8.1], [108, -7.8], [106.4, -7.4]],
  [[115, -8.1], [119, -8.2], [119, -9], [115.2, -8.9]], [[119.9, -8.3], [122.9, -8.1], [122.7, -8.9], [120, -9]], [[123.5, -10.2], [125, -8.9], [127.3, -8.3], [126, -9.4], [124.4, -10.5]],
  [[109, 1.5], [110, 1.8], [111.2, 2.6], [113.2, 3.3], [115, 5], [116.8, 6.9], [117.8, 6.2], [119, 5.2], [117.9, 4.1], [118, 2.2], [118.9, 1], [117.5, 0.6], [116.5, -1.6], [116.3, -3.3], [114.6, -4.1], [112, -3.4], [110.2, -2.9], [110, -1.4], [109, 0.3]],
  [[120, 1.4], [123.2, 1.2], [125.2, 1.8], [124.4, 0.3], [121.5, 0.4], [120.5, 0.2], [120.4, -0.7], [121.5, -0.8], [123.4, -0.6], [122.2, -1.7], [121.6, -2.1], [122.5, -3.4], [122.9, -4.7], [121.6, -4.9], [121.2, -3], [120.5, -2.9], [120.5, -5.6], [119.4, -5.6], [119.4, -3.5], [118.8, -2.8], [119.6, -0.6]],
  // the Spice Islands, drawn a little larger than they are
  [[127.3, 2.1], [128.2, 2.3], [128, 1.2], [129, 1.5], [128.6, 0.4], [128.5, -0.9], [127.6, -0.6], [127.4, 0.8]], [[126, -2.9], [127.4, -2.9], [127.1, -3.9], [126.1, -3.8]], [[127.9, -2.9], [129.5, -2.5], [131, -3.2], [130.8, -3.9], [129.2, -3.7], [128, -3.8]], [[129.4, -4.5], [130.2, -4.5], [130.2, -5.2], [129.4, -5.2]],
  [[131, -0.8], [132.5, -0.3], [134.1, -0.8], [134.6, -3], [135.8, -3.2], [137.8, -1.6], [141, -2.6], [150, -4], [150, -9], [141, -9], [139, -8], [138, -5.6], [135.5, -4.4], [133, -4], [133.5, -2.5], [132, -2.3]],
  [[120.6, 18.5], [122.2, 18.4], [121.6, 15.8], [122, 14.2], [124, 12.7], [123.2, 13.1], [121, 13.7], [120.3, 14.8], [119.9, 16.2]], [[122, 11.9], [123.2, 11.5], [123.2, 9.2], [122.2, 10.3]], [[124.2, 12.5], [125.5, 12.3], [125.4, 10.2], [124.3, 10.6]], [[122, 7], [123.4, 8.6], [125.4, 9.6], [126.5, 7.8], [125.6, 5.6], [124, 6.4]], [[117.2, 8.4], [119.4, 11.3], [119.6, 10.4], [117.8, 8.3]],
  [[108.7, 19.4], [110.2, 20.1], [111, 19.5], [109.6, 18.2]], [[120, 23.2], [121.5, 25.3], [122, 24.8], [120.9, 21.9]],
];
const CHART = {
  key: 'asia1641', box: [58, 143, -12, 32], flat: 10, land: LAND,
  ink: { land: '#c0a472', own: '#d8bc84', coast: '#4a3428', edge: '#8a6a4a', sea: '#c4c29c', near: '#8a9c8c', line: '#b0b490' },
  zones: {
    india: [[[66, 40], [89, 40], [88.8, 21], [82, 15], [80.3, 10], [78.6, 8.7], [77.5, 7.5], [70, 20], [66, 24]]],
    ceylon: [[[79.3, 10], [82.5, 9.6], [82.5, 5], [79.3, 5]]],
    china: [[[100, 40], [123, 40], [123, 27], [118, 23], [112, 21], [108, 21.4], [104, 23.4], [99, 26]]],
    spice: [[[125.6, 3], [129.6, 3], [130.9, -1.5], [131.4, -5.6], [125.6, -5.6]]],
  },
  hills: [[86, 28.4], [81, 30], [92, 28], [97, 26], [99, 1], [102, -2.6], [114, 1.6], [121, 17], [136, -4.4]],
  extra: ({ R, A }, at) => {
    // rhumb lines from a compass, as on old sea charts: only over the sea paper, thin
    const [cx, cy] = at(89, 1);
    for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8; for (let k = 9; k < 60; k += 3) A('#7a5c44', 0.4, cx + Math.cos(a) * k, cy + Math.sin(a) * k * 0.8, 2, 1); }
    R('#7a5c44', cx - 7, cy, 15, 1); R('#7a5c44', cx, cy - 6, 1, 13); for (let i = 0; i < 4; i++) { R('#a8483a', cx - i, cy - 6 + i, i, 1); R('#4a3428', cx + 1, cy - 6 + i, i, 1); }
    // the two Dutch forts
    for (const [a, b] of [[102.4, 2.3], [106.8, -6.2]]) { const [x, y] = at(a, b); R('#3c2420', x - 2, y - 2, 5, 5); R('#e08038', x - 1, y - 1, 3, 3); R('#ffd090', x - 1, y - 1); }
  },
};

// ---------- the room: a whitewashed fort by the harbor, late in the afternoon ----------
const STONE = ['#e8cf9c', '#c8a878', '#a4845f', '#7c6350', '#5a4844'];
function paintFort(p) {
  const { R, A, E, P } = p, r = rng(3), lit = (x, y) => { const d = Math.hypot((x - 372) / 2.1, y - 66); return d < 38 ? 0 : d < 74 ? 1 : d < 118 ? 2 : 3; };
  // big cut stones, each a little different
  strips(0, 480, 0, 94, (x, y) => STONE[lit(x, y)], R);
  for (let j = 0; j < 7; j++) for (let x = -(j % 2) * 24, y = 28 + j * 11; x < 480; x += 46) {
    const k = lit(x + 22, y + 5); R(STONE[k + 1], x, y, 46, 1); R(STONE[k + 1], x, y, 1, 11); R(STONE[Math.max(0, k - 1)], x + 1, y + 1, 44, 1);
    if (r() < 0.35) A(STONE[k + 1], 0.5, x + 4 + r() * 24, y + 3 + r() * 5, 8 + r() * 8, 1);
  }
  // a deep arched window: the harbor, gold light on the water, two ships at anchor
  P(LINE, [[318, 94], [318, 50], [326, 38], [342, 30], [402, 30], [418, 38], [426, 50], [426, 94]]); P('#7c6350', [[319, 94], [319, 51], [327, 39], [343, 31], [401, 31], [417, 39], [425, 51], [425, 94]]); P('#f4deae', [[319, 94], [319, 51], [327, 39], [331, 39], [327, 51], [327, 94]]);
  const inside = [[328, 86], [328, 52], [334, 42], [346, 34], [398, 34], [410, 42], [416, 52], [416, 86]];
  P('#f0b070', inside); for (const [y, c] of [[34, '#e8a068'], [42, '#f0b070'], [52, '#f8c884'], [59, '#fcdc9c']]) R(c, y < 40 ? 346 : y < 50 ? 334 : 328, y, y < 40 ? 52 : y < 50 ? 76 : 88, 10);
  E('#fff4cc', 384, 58, 6, 6); P('#a87c74', [[328, 66], [336, 61], [346, 63], [356, 58], [368, 64], [372, 66]]); P('#8c6468', [[396, 66], [404, 61], [416, 59], [416, 66]]);
  R('#7a9a90', 328, 66, 88, 20); R('#5c827e', 328, 74, 88, 12); for (const [x, y, w] of [[376, 67, 16], [379, 69, 11], [375, 72, 18], [381, 75, 8], [377, 79, 14], [340, 70, 7], [352, 77, 9], [402, 72, 8]]) R('#ffe4a0', x, y, w, 1);
  const ship = (x, y, k) => { R('#4a3038', x, y, 20 * k, 4); R('#4a3038', x - 2, y - 3, 5, 4); R('#6c4844', x, y, 20 * k, 1); for (const [m, h] of [[4, 17], [11, 21], [17, 15]]) { R('#4a3038', x + m * k, y - h, 1, h); R('#d8b48c', x + m * k - 3, y - h + 4, 6, 2); R('#4a3038', x + m * k - 4, y - h + 3, 8, 1); } };
  ship(344, 70, 1); ship(396, 68, 0.7);
  P('#3c4a38', [[416, 86], [416, 60], [412, 74], [408, 86]]); for (const q of [[[416, 58], [402, 54], [394, 60], [406, 58]], [[416, 57], [406, 47], [398, 48], [410, 53]], [[416, 60], [406, 62], [400, 70], [412, 64]]]) P('#4c6040', q);
  R('#f4deae', 326, 86, 92, 3); R('#a4845f', 326, 89, 92, 5); R(LINE, 326, 88, 92, 1);
  // sacks and barrels waiting for a ship, and a brass scale for weighing spice
  const barrel = (x, y) => { E(LINE, x + 9, y + 12, 11, 14); E('#6c4430', x + 9, y + 12, 10, 13); R('#8c5c3c', x + 4, y + 1, 4, 22); R('#4c3028', x + 14, y + 2, 3, 20); R('#38302c', x, y + 6, 19, 2); R('#38302c', x, y + 17, 19, 2); R('#7a6c5c', x + 3, y + 6, 6, 1); R('#7a6c5c', x + 3, y + 17, 6, 1); };
  barrel(8, 69); barrel(29, 69);
  const sack = (x, y, c, d, l) => { P(LINE, [[x - 1, y + 26], [x - 2, y + 12], [x + 4, y + 3], [x + 6, y - 1], [x + 16, y - 1], [x + 18, y + 3], [x + 24, y + 12], [x + 23, y + 26]]); P(c, [[x, y + 26], [x - 1, y + 12], [x + 5, y + 4], [x + 7, y], [x + 15, y], [x + 17, y + 4], [x + 23, y + 12], [x + 22, y + 26]]); P(l, [[x + 13, y + 5], [x + 17, y + 5], [x + 22, y + 13], [x + 21, y + 22], [x + 17, y + 12]]); P(d, [[x, y + 26], [x - 1, y + 12], [x + 4, y + 6], [x + 4, y + 26]]); R('#5a3828', x + 6, y + 3, 11, 1); };
  sack(54, 69, '#a08058', '#705440', '#c8a878'); sack(80, 73, '#947450', '#66503c', '#b89868');
  R(LINE, 244, 44, 3, 50); R(BRASS[2], 245, 45, 1, 49); R(LINE, 222, 47, 47, 3); R(BRASS[1], 223, 48, 45, 1); E(BRASS[1], 245.5, 46, 3, 3); R(BRASS[0], 245, 44, 2, 1);
  for (const x of [225, 265]) { for (let i = 0; i < 17; i++) { R('#5a3c2c', x - Math.round(i * 0.5), 50 + i); R('#5a3c2c', x + Math.round(i * 0.5), 50 + i); } P(LINE, [[x - 11, 66], [x + 12, 66], [x + 7, 72], [x - 6, 72]]); P(BRASS[2], [[x - 10, 67], [x + 11, 67], [x + 6, 71], [x - 5, 71]]); R(BRASS[1], x - 1, 67, 11, 1); R(BRASS[0], x + 4, 67, 5, 1); }
  E('#7a4a30', 225, 65, 5, 3); E('#9a6444', 227, 64, 3, 2); R(LINE, 238, 91, 15, 3); R(BRASS[2], 239, 91, 13, 2);
  paintTable(p, { wood: ['#b07c4c', '#946040', '#744834', '#54342c', '#3a2424', '#241820'], near: (x, y) => { const d = Math.hypot((x - 330) / 1.9, y - 130); return d < 74 ? 0 : d < 112 ? 1 : d < 150 ? 2 : 3; }, edge: '#dca864', seed: 11, board: 44 });
}
// the sun from the window lies over the table, everything else is a soft shade
function paintSun({ A }) {
  strips(0, 520, 100, 290, (x, y) => { const k = (y - 104) * 0.62, l = 338 - k * 1.35, w = 98 + k * 0.5, bar = Math.abs(x - (l + w / 2)) < 2; return x > l && x < l + w && !bar ? 'w' : x < 60 || y > 262 ? 'd' : 's'; }, (c, x, y, w) => A(c === 'w' ? '#ffd890' : '#2a1430', c === 'w' ? 0.13 : c === 'd' ? 0.3 : 0.16, x, y, w));
}

// ---------- the captain ----------
const CAPTAIN = {
  skin: '#dca682', hair: '#b08a4c', brow: '#94703c', flip: true, wide: true,
  body: (p, part, sh) => {
    const c = '#34303e';
    part(p, 84, 60, ({ P, R }, cut) => {
      P(c, [[7, 60], [10, 49], [20, 43], [34, 39], [50, 39], [64, 43], [74, 49], [77, 60]]); cut(); P(sh(c, 0.7), [[7, 60], [10, 49], [20, 43], [30, 41], [18, 47], [13, 60]]); P(sh(c, -1), [[56, 41], [80, 48], [80, 60], [62, 60]]);
      P('#c87034', [[14, 60], [50, 42], [58, 42], [26, 60]]); P('#e89a54', [[14, 60], [50, 42], [52, 42], [18, 60]]); for (let y = 50; y < 60; y += 4) R('#8a8490', 43, y, 2, 2);
    });
    part(p, 84, 60, ({ P, R }, cut) => { P('#e4dcc8', [[30, 36], [54, 36], [66, 43], [60, 50], [46, 47], [42, 50], [38, 47], [24, 50], [18, 43]]); cut(); P('#b0a4a4', [[46, 36], [70, 36], [70, 52], [54, 52], [48, 46]]); R('#8c7c80', 42, 38, 1, 12); for (let x = 20; x < 64; x += 4) R('#c8bcb0', x, 47, 2, 1); });
  },
  top: (p, part, sh, mood) => {
    const h = '#b08a4c', d = sh(h, -1), l = sh(h, 0.8), up = mood === 'glad' ? 1 : 0;
    part(p, 84, 60, ({ P }, cut) => { P(h, [[26, 12], [32, 12], [32, 22], [31, 32], [28, 37], [24, 35]]); cut(); P(l, [[25, 14], [28, 12], [27, 30], [24, 34]]); });
    part(p, 84, 60, ({ P }, cut) => { P(d, [[52, 12], [59, 12], [61, 34], [57, 37], [53, 31]]); cut(); P(sh(h, -0.3), [[52, 12], [56, 12], [56, 32], [53, 31]]); });
    p.P(h, [[34, 31 - up], [40, 29], [45, 29], [51, 31 - up], [50, 32 - up], [44, 31], [40, 31], [35, 32 - up]]); p.R(l, 36, 30, 4); p.R(d, 45, 30, 4);
    part(p, 84, 60, ({ P }, cut) => { P(h, [[39, 35], [46, 35], [45, 41], [42, 44], [40, 41]]); cut(); P(d, [[43, 35], [48, 35], [44, 45], [42, 45]]); }, null);
    const f = '#2c2630';
    part(p, 84, 60, ({ P, R }, cut) => { P(f, [[29, 11], [31, 2], [35, 0], [49, 0], [53, 2], [55, 11]]); P(f, [[14, 13], [20, 9], [64, 9], [70, 13], [62, 16], [22, 16]]); cut(); P(sh(f, 1), [[30, 10], [32, 2], [36, 1], [36, 9]]); R('#c87034', 28, 7, 28, 3); R('#e89a54', 29, 7, 9, 3); P(sh(f, 0.8), [[14, 13], [20, 9], [28, 10], [22, 13]]); P(sh(f, -1), [[24, 14], [70, 12], [64, 18], [22, 18]]); });
  },
};

// ---------- a small trading ship, seen from the side, 36 x 38 ----------
function paintShip({ R, P, A }) {
  const sail = (x, y, w, h) => { P(LINE, [[x - 1, y - 1], [x + w + 1, y - 1], [x + w + 3, y + h / 2], [x + w, y + h + 1], [x - 1, y + h + 1], [x + 1, y + h / 2]]); P('#e4d0a4', [[x, y], [x + w, y], [x + w + 2, y + h / 2], [x + w - 1, y + h], [x, y + h], [x + 2, y + h / 2]]); R('#f8eccc', x, y, w, 1); R('#b8a080', x + 1, y + h - 1, w - 2, 1); R('#c8b48c', x + 2, y + 1, 1, h - 2); };
  A('#e8f0dc', 0.8, 1, 35, 31, 1); A('#5c7468', 0.7, 3, 36, 28, 1);
  P(LINE, [[1, 21], [7, 21], [8, 26], [25, 26], [30, 23], [34, 23], [31, 32], [28, 36], [6, 36], [3, 32]]); P('#7c4c34', [[2, 22], [6, 22], [7, 27], [25, 27], [30, 24], [33, 24], [30, 32], [27, 35], [7, 35], [4, 32]]); P('#543430', [[4, 31], [31, 30], [27, 35], [7, 35]]); R('#c08850', 7, 27, 19, 1); R('#c08850', 2, 22, 4, 1); R('#d8a860', 5, 30, 24, 1); for (const x of [10, 15, 20]) R('#2a1a20', x, 28, 2, 2); R('#ffd890', 3, 25, 2, 2);
  for (const [x, y] of [[8, 7], [17, 2], [26, 8]]) R(LINE, x, y, 2, 25 - y + 2); R(LINE, 30, 21, 6, 1);
  sail(4, 10, 7, 9); sail(12, 5, 9, 7); sail(12, 14, 9, 9); sail(23, 11, 6, 9);
  P('#e08038', [[18, 1], [26, 2], [18, 5]]); R('#ffc080', 18, 1, 5, 1);
}
const ship = (name, stand) => ({ name, bare: true, paint: paintShip, stand });

export const SCENE = {
  kind: 'place', title: 'Sail for Goods',
  goal: 'Malacca, 1600s. Sail to the coast that makes each thing.',
  ask: d => `Buyers want ${d.name}. Where do we sail?`,
  nudge: 'Sail to one of the four named coasts first.',
  map: CHART,
  room: { key: 'malacca', paint: paintFort, light: paintSun },
  man: { key: 'captain', paint: (p, mood) => paintBust(p, CAPTAIN, mood) },
  signs: [{ name: 'Malacca', sub: 'we are here', label: [186, 211], pin: [246, 191] }],
  hand: [178, 108], startAt: [243, 198], reach: [116, 372, 124, 228],
  // the labels lie beside the chart, each with a thread to its coast
  spots: [
    { name: 'India', sub: 'cotton cloth', col: ['#5a3a24', '#c07a3c', '#f0c080', '#ffe8b8'], zone: 'india', plate: true, tags: false, box: [112, 104, 78, 72], label: [52, 118], pin: [165, 128], slots: [[146, 172]] },
    { name: 'Ceylon', sub: 'cinnamon', col: ['#5a2c24', '#a8503c', '#f0a888', '#ffd8b8'], zone: 'ceylon', plate: true, tags: false, box: [180, 164, 40, 44], label: [48, 184], pin: [180, 176], slots: [[204, 190]] },
    { name: 'China', sub: 'porcelain', col: ['#26344e', '#4c70a0', '#a8c0e0', '#e4f0ff'], zone: 'china', plate: true, tags: false, box: [252, 100, 90, 52], label: [424, 114], pin: [286, 118], slots: [[308, 146]] },
    { name: 'Spice Islands', sub: 'nutmeg, cloves', col: ['#26402c', '#4c7c4c', '#a8d8a0', '#e4ffd8'], zone: 'spice', plate: true, tags: false, box: [298, 164, 66, 66], label: [428, 190], pin: [326, 206], slots: [[318, 190]] },
  ],
  pieces: {
    bowls: { ...ship('fine white bowls', [262, 214]), wash: [['china', 2]] }, shirts: { ...ship('light shirts', [216, 212]), wash: [['india', 0]] },
    bark: { ...ship('a sweet spice', [234, 228]), wash: [['ceylon', 1]] }, nut: { ...ship('a costly spice', [288, 226]), wash: [['spice', 3]] },
  },
  items: [
    // 16.1: China excelled in producing paper, porcelain, and silk textiles
    { piece: 'bowls', spot: 2, clue: '"Thin white bowls, baked from fine clay. Rich families love them."', why: 'Porcelain is fine white pottery. China made it, and silk and paper too.' },
    // 16.1: India, with its superb cotton textiles. 16.2: the English kept to the coasts of India and the cotton cloth trade
    { piece: 'shirts', spot: 0, clue: '"The thread for these shirts comes from a plant with white fluff."', why: 'India made superb cotton cloth. English traders went there for it too.' },
    // 16.2.1: the Dutch felt compelled to conquer the coastal areas of Ceylon to control cinnamon, which grew in the forests of the southwest
    { piece: 'bark', spot: 1, clue: '"It is tree bark, dried into little brown rolls."', why: 'Cinnamon grew in Ceylon\'s forests. The Dutch took the coast to control it.' },
    // 16.2: they forcibly removed and at times executed island peoples who grew these spices without Dutch supervision and sold them to rivals
    { piece: 'nut', spot: 3, grave: true, clue: '"A small brown nut. In Europe it is a treasure, sold in slices."', why: 'To control this spice, the Dutch drove islanders from home and killed some.' },
  ],
  // 16.2: the greatest profits in the long run came from working peacefully inside the Asian trading system, and from carrying goods for others
  end: 'In the end, carrying goods between Asia\'s ports paid best.',
  learn: ['The Dutch took Malacca from Portugal in 1641. It guards the narrow strait between the mainland and the islands.'],
};

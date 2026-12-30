// The Soviet Union, 1941 to 1942: a factory director in a railway office at night, with the war map on the table.
// First the factories leave for the east, then three more things that broke the invasion, in the order they happened.
// Facts: Stearns, 8th ed., chapter 24, section 24.3.1 and Map 24.1 (land held by the Axis in 1941 and 1942): industry moved across the Ural Mountains
// away from capture and air attack; Nazi cruelty and the partisans; the oil fields of Baku; the German army destroyed at Stalingrad; the winter.
// Made up: the director's looks, the office, the pieces. Coasts, rivers and mountains are plain geography, the front lines are drawn after Map 24.1.
import { paintTable, paintBust, strips, BRASS } from '../place.js';
import { rng, LINE, mixc } from '../../../fight/paint.js';

const HELD = ['#3a1c22', '#7c4040', '#e0a090', '#ffd0b8'], SOVIET = ['#243448', '#4c6c8c', '#a4c4dc', '#e0f2ff'];
const RIVERS = [ // Volga, Don, Dnieper, Ural
  [[33, 57], [36, 56.8], [38.5, 58.2], [41, 57.6], [44, 56.3], [47, 56], [49, 55.7], [49.6, 53.4], [48, 53.2], [46, 51.6], [45, 50], [44.7, 48.6], [46.5, 47.3], [48, 46]],
  [[39, 53.6], [39.2, 51.5], [41.5, 49.8], [43.6, 48.9], [42, 47.6], [39.5, 47.2]], [[32, 55], [30.5, 53.5], [30.7, 50.4], [33, 49], [35, 48.4], [34.4, 47.4], [32.4, 46.6]], [[59, 54], [58.6, 51.6], [54, 51.4], [51.4, 51.3], [51.6, 49], [51.8, 47]],
];
const MAP = {
  key: 'ussr1941', box: [18, 88, 38.8, 61.2], flat: 52,
  land: [[[-20, 20], [130, 20], [130, 80], [-20, 80]]],
  water: [
    [[10, 60.2], [17.5, 60.5], [19, 61.2], [21, 63], [21.3, 61.5], [21.4, 60.7], [22.9, 59.8], [25, 60.2], [28.5, 60.6], [30, 59.9], [28, 59.5], [25, 59.5], [23.5, 59.2], [23.5, 58.7], [24.4, 58.3], [24.4, 57.2], [23.5, 57], [21.7, 57.6], [21, 56.8], [21, 55.3], [19.6, 54.4], [18.7, 54.4], [18.4, 54.8], [14, 54], [10, 54.3]],
    [[31, 61.7], [33, 61.7], [32.9, 60], [31.2, 59.9], [30.6, 61]],
    [[28, 41.9], [27.8, 43], [28.7, 44.3], [29.7, 45.2], [30.8, 46.5], [32, 46.5], [33.4, 46.1], [32.6, 45.4], [33.5, 44.6], [35.2, 44.9], [36.6, 45.2], [37.3, 44.7], [38.9, 44.2], [41.4, 42.4], [41.5, 41.5], [39.5, 41], [36.2, 41.4], [35, 42], [32.5, 41.8], [29.2, 41.2]],
    [[35, 46.2], [36.8, 46.7], [39.2, 47.2], [38, 46.4], [37.7, 45.6], [36.6, 45.5], [35, 45.5]],
    [[47, 45], [48.9, 46.5], [51.5, 47], [53, 46.6], [53, 45.2], [51, 44.6], [50.3, 44.4], [51.2, 43.2], [52.6, 42.2], [52.8, 41], [53.7, 40], [53.8, 36], [49, 36], [49, 39], [50.4, 40.3], [49.2, 41], [48, 42.5], [47.3, 43.6]],
    [[58.3, 45], [59.5, 46.4], [61.5, 46.7], [61, 45], [60, 43.8], [58.5, 43.9]],
  ],
  ink: { land: '#c8c0a4', own: '#d0c8ac', coast: '#3c4048', edge: '#c0b89c', sea: '#8ca0a8', near: '#5c7480', line: '#7c929c' },
  zones: {
    west: [[[0, 59.6], [28, 59.7], [29.9, 59.6], [31.5, 58.6], [32, 57.5], [34, 56.5], [36.4, 56.3], [36.2, 55], [37.6, 54], [37.4, 52], [37, 50], [38.3, 48.5], [39.2, 47.3], [37, 45.6], [36.6, 44.8], [33, 44], [28, 41.9], [0, 41]]],
    spike: [[[37.4, 52], [39.3, 51.6], [41, 50], [44.7, 49], [44.8, 48.3], [42.6, 46.8], [43.2, 44.6], [42.4, 43.3], [40, 43.4], [36.9, 44.8], [37, 45.6], [39.2, 47.3], [38.3, 48.5], [37, 50]]],
    east: [[[59.8, 70], [59.8, 60], [59, 56], [58.4, 53], [59, 51], [60.5, 47.5], [64, 44], [64, 30], [120, 30], [120, 70]]],
    baku: [[[46.4, 41.8], [51, 41.6], [51, 36], [46.4, 36]]],
  },
  hills: [[60.4, 60.6], [59.6, 59.4], [60, 58.2], [59.2, 57.1], [59.4, 56], [58.8, 54.9], [59, 53.8], [58.2, 52.7], [58.6, 51.6], [41, 43.1], [43.4, 42.7], [45.6, 42.2], [84, 49.6], [80, 45.4], [77, 43]],
  extra: ({ R, A }, at) => {
    const line = (l, put) => { for (let i = 0; i + 1 < l.length; i++) { const [a, b] = at(...l[i]), [c, d] = at(...l[i + 1]), n = Math.max(Math.abs(c - a), Math.abs(d - b), 1); for (let j = 0; j < n; j++) put(Math.round(a + (c - a) * j / n), Math.round(b + (d - b) * j / n), j); } };
    for (const l of RIVERS) line(l, (x, y) => R('#6c8c9c', x, y));
    // the railway to the east, and a few pine woods
    line([[37.6, 55.7], [44, 55.9], [49, 55], [55, 55.6], [60.5, 56.8], [68, 56], [76, 55], [88, 55.4]], (x, y, j) => { R('#3c3840', x, y); if (x % 3 === 0) R('#3c3840', x, y - 1, 1, 3); });
    const r = rng(6); for (let i = 0; i < 46; i++) { const [x, y] = at(27 + r() * 58, 56.6 + r() * 4); if (Math.abs(x - 262) < 14) continue; R('#5c7468', x, y - 3, 1, 1); R('#5c7468', x - 1, y - 2, 3, 1); R('#48605c', x - 1, y - 1, 3, 1); R('#5c4c44', x, y, 1, 1); }
    for (const [a, b] of [[37.6, 55.75], [44.6, 48.7], [49.9, 40.4]]) { const [x, y] = at(a, b); R('#241c28', x - 2, y - 2, 5, 5); R('#e8e0c8', x - 1, y - 1, 3, 3); }
  },
};

// ---------- the room: a railway office on a winter night, a stove at one end, one lamp, the yard outside ----------
const PAINTED = ['#84908c', '#66747a', '#4c5a66', '#364452', '#26303e'];
function paintStation(p) {
  const { R, A, E, P } = p, r = rng(12), lit = (x, y) => { const a = Math.hypot((x - 222) / 1.9, y - 70), b = Math.hypot((x - 34) / 1.2, y - 84); return a < 40 ? 0 : a < 64 ? 1 : a < 94 || b < 40 ? 2 : 3; };
  strips(0, 480, 0, 94, (x, y) => PAINTED[lit(x, y)], R); strips(0, 480, 68, 94, (x, y) => ['#4c6c64', '#3c5854', '#2c4448', '#20323c'][lit(x, y)], R); R('#1c2832', 0, 67, 480, 1);
  for (let i = 0; i < 26; i++) { const x = r() * 480, y = 36 + r() * 28; A(PAINTED[4], 0.4, x, y, 1, 3 + r() * 6); A(PAINTED[4], 0.4, x + 1, y + 4, 4, 1); }
  // a long window on the yard: snow, an engine under steam, flat cars with machines roped under canvas
  R(LINE, 268, 34, 204, 56); R('#5c4c48', 269, 35, 202, 54); R('#7c6a60', 269, 35, 202, 1); R('#182238', 274, 38, 192, 47); R('#202e48', 274, 38, 192, 14);
  P('#101828', [[274, 66], [292, 60], [292, 50], [318, 50], [318, 58], [340, 58], [340, 44], [344, 44], [344, 58], [372, 58], [372, 52], [404, 52], [404, 62], [466, 60], [466, 72], [274, 72]]); for (const [x, y] of [[298, 54], [306, 54], [378, 56], [390, 56]]) R('#7c6440', x, y, 3, 3);
  for (const x of [330, 428]) { R('#0c1220', x, 40, 2, 38); R('#0c1220', x - 4, 40, 10, 2); P('#40506c', [[x - 4, 42], [x + 6, 42], [x + 17, 78], [x - 15, 78]], 0.55); P('#7c8494', [[x - 2, 42], [x + 4, 42], [x + 9, 78], [x - 7, 78]], 0.4); R('#ffe4a8', x - 2, 42, 6, 1); }
  R('#8c9cb4', 274, 74, 192, 11); R('#b8c4d0', 274, 74, 192, 2); for (const x of [322, 420]) R('#e4e4dc', x, 75, 22, 4); R('#202838', 274, 79, 192, 1); R('#5c6c84', 274, 80, 192, 1);
  { const x = 280, k = '#141a28', h = '#4c5a70'; for (const [a, b, c] of [[312, 42, 9], [322, 40, 8], [300, 43, 8], [334, 42, 6]]) { E('#3c4a64', a, b + 1, c, c * 0.6); E('#5c6c88', a - 1, b, c * 0.7, c * 0.4); }
    R(k, x, 54, 14, 20); R(k, x - 2, 52, 18, 3); R('#e8a850', x + 3, 57, 7, 6); R(k, x + 13, 60, 32, 12); R(h, x + 14, 60, 30, 1); E(k, x + 45, 66, 5, 6.5); R(k, x + 36, 50, 5, 11); R(k, x + 34, 49, 9, 2); R(k, x + 22, 56, 6, 5); R('#ffe8a8', x + 48, 63, 3, 3); for (const a of [18, 28, 38]) { E(k, x + a, 75, 5, 5); E('#3c485c', x + a, 75, 3, 3); } E(k, x + 6, 76, 3.4, 3.4); R('#8c3438', x + 14, 71, 34, 1);
    for (const [c, w] of [[340, 38], [384, 38], [428, 38]]) { R(k, c, 71, w, 4); R(h, c, 71, w, 1); for (const a of [6, w - 7]) E(k, c + a, 76, 3, 3); R(k, c - 4, 73, 5, 1); }
    P(k, [[343, 71], [345, 60], [352, 56], [366, 57], [372, 63], [374, 71]]); P('#48543c', [[345, 70], [347, 61], [353, 57], [365, 58], [370, 63], [372, 70]]); P('#6c7850', [[347, 61], [353, 57], [359, 57], [354, 63], [351, 70], [346, 70]]); for (const a of [352, 363]) R('#1c2028', a, 58, 1, 13); for (const [a, b, w] of [[353, 56, 12]]) R('#dce4e8', a, b, w, 1);
    R(k, 387, 58, 14, 13); R('#5c5048', 388, 59, 12, 11); R('#7c6c5c', 388, 59, 12, 1); for (const a of [391, 395]) R('#3c3434', a, 60, 1, 10); R('#dce4e8', 387, 57, 14, 1); E(k, 411, 63, 8, 8); E('#606c7c', 411, 63, 6.5, 6.5); E(k, 411, 63, 3, 3); for (let i = 0; i < 8; i++) R(k, 411 + Math.cos(i * 0.785) * 8 - 1, 63 + Math.sin(i * 0.785) * 8 - 1, 2, 2);
    P(k, [[431, 71], [433, 59], [444, 55], [458, 58], [462, 71]]); P('#48543c', [[433, 70], [435, 60], [444, 56], [457, 59], [460, 70]]); P('#6c7850', [[435, 60], [444, 56], [448, 57], [442, 63], [440, 70], [434, 70]]); R('#1c2028', 446, 57, 1, 14); R('#dce4e8', 440, 55, 9, 1); }
  for (let i = 0; i < 70; i++) R(r() < 0.4 ? '#e8f0f4' : '#8c9cb4', 275 + r() * 190, 39 + r() * 45); for (const x of [336, 402]) { R('#5c4c48', x, 38, 3, 47); R('#7c6a60', x, 38, 1, 47); }
  for (const [x, w] of [[274, 16], [339, 11], [405, 14], [386, 15], [452, 14]]) R('#c8d4dc', x, 83, w, 2); R('#dce4e8', 266, 87, 208, 2); R(LINE, 266, 89, 208, 1);
  // an iron stove with its pipe, coal, a wall telephone, a clock
  R(LINE, 28, 28, 9, 34); R('#2c2c38', 29, 28, 7, 34); R('#4c4c5c', 29, 28, 2, 34); P(LINE, [[12, 94], [14, 66], [20, 61], [46, 61], [52, 66], [54, 94]]); P('#30303c', [[13, 93], [15, 67], [21, 62], [45, 62], [51, 67], [53, 93]]); P('#4c4c5c', [[21, 62], [45, 62], [48, 65], [18, 65]]); R('#1c1c28', 16, 69, 35, 1);
  R(LINE, 22, 73, 23, 15); R('#c85c2c', 23, 74, 21, 13); R('#f09c40', 25, 78, 17, 9); R('#ffd878', 28, 82, 11, 5); for (const x of [27, 32, 37]) R('#30303c', x, 74, 2, 13); A('#f08c40', 0.18, 10, 88, 60, 6); P(LINE, [[60, 94], [58, 82], [80, 82], [78, 94]]); P('#4c5058', [[61, 93], [59, 83], [79, 83], [77, 93]]); for (const [x, y] of [[62, 80], [67, 78], [72, 80], [66, 81]]) { R('#14141c', x, y, 6, 4); R('#4c4c5c', x + 1, y, 2, 1); }
  R(LINE, 82, 42, 16, 24); R('#4c3830', 83, 43, 14, 22); R('#6c5444', 83, 43, 14, 1); R(BRASS[2], 85, 45, 3, 3); R(BRASS[2], 92, 45, 3, 3); R('#14141c', 86, 51, 8, 5); R('#38383c', 87, 52, 6, 1); R('#14141c', 80, 47, 3, 11); R('#14141c', 79, 46, 4, 3); R('#14141c', 79, 57, 4, 3); R('#14141c', 85, 60, 10, 3);
  E(LINE, 196, 50, 10, 10); E('#5c5c64', 196, 50, 9, 9); E('#dcd8c4', 196, 50, 7.4, 7.4); R(LINE, 195, 45, 1, 6); R(LINE, 195, 50, 5, 1); for (const [x, y] of [[195, 43], [202, 50], [195, 56], [189, 50]]) R(LINE, x, y);
  paintTable(p, { wood: ['#8c705c', '#70584c', '#564440', '#3e3238', '#2a242e', '#1a1822'], near: (x, y) => { const d = Math.hypot((x - 240) / 1.8, y - 150); return d < 76 ? 0 : d < 110 ? 1 : d < 142 ? 2 : 3; }, edge: '#a8886c', seed: 19, board: 33 });
}
const nightShade = ({ A }) => strips(0, 520, 94, 290, (x, y) => { const d = Math.hypot((x - 260) / 1.95, (y - 164) * 1.06); return d < 96 ? 0 : d < 110 ? 0.1 : d < 124 ? 0.22 : d < 138 ? 0.33 : 0.44; }, (a, x, y, w) => A('#080c1c', a, x, y, w));
const bulb = { key: 'lamp_station', w: 60, h: 46, at: [210, 32], paint: ({ R, E, P }) => { // a plain enamel shade on a wire
  for (let i = 3; i > 0; i--) E('#ffe0a0', 30, 27, 12 + i * 5, 5 + i * 4, 0.08);
  R(LINE, 29, 0, 2, 10); P(LINE, [[26, 9], [34, 9], [37, 15], [52, 23], [52, 26], [8, 26], [8, 23], [23, 15]]); P('#a8b0ac', [[27, 10], [33, 10], [36, 16], [50, 23], [50, 24], [10, 24], [10, 23], [24, 16]]); P('#d8dcd0', [[27, 10], [29, 10], [28, 16], [18, 24], [10, 24], [10, 23], [24, 16]]); P('#6c7880', [[32, 10], [33, 10], [36, 16], [50, 23], [50, 24], [40, 24]]); R('#38404c', 9, 25, 42, 1);
  E('#fff0b8', 30, 28, 5, 4); E('#ffffff', 29.5, 27.5, 3, 2.4);
} };

// ---------- the director: tired, gray at the temples, a cloth cap and a coat with a dark fur collar ----------
const DIRECTOR = {
  skin: '#d8a484', hair: '#5c4c44', brow: '#4c3c38', old: true, wide: true,
  body: (p, part, sh) => {
    const c = '#4a4a58', f = '#3c2e30';
    part(p, 84, 60, ({ P, R }, cut) => { P(c, [[4, 60], [8, 49], [18, 42], [34, 38], [50, 38], [66, 42], [76, 49], [80, 60]]); cut(); P(sh(c, 0.7), [[4, 60], [8, 49], [18, 42], [28, 40], [14, 48], [10, 60]]); P(sh(c, -1), [[58, 40], [84, 48], [84, 60], [64, 60]]); R(sh(c, -1.6), 42, 46, 1, 14); for (const y of [50, 57]) { R('#1c1c28', 46, y, 3, 3); R('#7c7c8c', 46, y, 1, 1); } P('#7c5c4c', [[37, 36], [48, 36], [44, 46], [41, 46]]); P('#a87c60', [[37, 36], [41, 36], [42, 45], [41, 46]]); });
    part(p, 84, 60, ({ P, R }, cut) => { P(f, [[31, 35], [36, 38], [42, 48], [49, 38], [54, 35], [62, 41], [58, 48], [46, 55], [42, 56], [38, 55], [26, 48], [22, 41]]); cut(); P(sh(f, 1), [[31, 35], [22, 41], [26, 48], [30, 44], [30, 39]]); P(sh(f, -1), [[54, 35], [62, 41], [58, 48], [46, 55], [52, 44]]); for (let i = 0; i < 26; i++) R(i % 3 ? sh(f, 0.9) : sh(f, -1.2), 23 + (i * 17) % 38, 36 + (i * 7) % 18, 1, 2); });
  },
  top: (p, part, sh, mood) => {
    const h = '#6c5c54', k = '#38384a', up = mood === 'glad' ? 1 : 0;
    p.R(h, 30, 14, 2, 9); p.R(sh(h, 1), 30, 15, 1, 6); p.R(sh(h, -1), 53, 14, 2, 9);
    for (let i = 0; i < 16; i++) p.R('#a87c68', 34 + (i * 5) % 17, 33 + (i * 3) % 5, 1, 1);
    p.P('#54443c', [[35, 32 - up], [39, 29], [46, 29], [50, 32 - up], [46, 32], [39, 32]]); p.R('#7c685c', 38, 29, 4);
    part(p, 84, 60, ({ P, R }, cut) => { P(k, [[25, 11], [26, 5], [34, 1], [50, 1], [59, 5], [60, 11], [56, 15], [29, 15]]); cut(); P(sh(k, 1.1), [[26, 9], [28, 5], [35, 2], [44, 2], [33, 6], [30, 12]]); P(sh(k, -1), [[50, 0], [62, 4], [62, 14], [54, 12]]); R(sh(k, -1), 28, 11, 32, 1); });
    part(p, 84, 60, ({ P }) => { P('#1c1c28', [[29, 14], [56, 14], [54, 18], [44, 17], [31, 18]]); P('#4c4c60', [[30, 14], [44, 14], [42, 15], [31, 16]]); });
  },
};

// ---------- the pieces ----------
const train = ({ R, P, A, E }) => { // a whole workshop on a flat car: brick walls, a saw-tooth roof, a chimney, a machine under canvas
  A('#101020', 0.4, 0, 35, 35, 2); R('#241c24', 0, 35, 36, 1); for (let x = 1; x < 36; x += 4) R('#6c5444', x, 36, 2, 1);
  for (const x of [5, 12, 23, 30]) { E(LINE, x, 32, 3.4, 3.4); E('#7c8490', x, 32, 2, 2); R(LINE, x - 1, 31, 1, 1); } R(LINE, 0, 25, 36, 5); R('#7c5440', 1, 26, 34, 2); R('#a8745c', 1, 26, 34, 1); R('#4c3438', 1, 28, 34, 1);
  R(LINE, 2, 12, 21, 14); R('#a05c48', 3, 14, 19, 11); R('#c47c5c', 3, 14, 3, 11); R('#743c3c', 18, 14, 4, 11); for (let y = 16; y < 25; y += 3) R('#844840', 6, y, 12, 1); for (const x of [5, 10, 15]) { R(LINE, x, 17, 4, 5); R('#ffd890', x + 1, 18, 2, 3); }
  P(LINE, [[1, 14], [1, 12], [8, 6], [8, 12], [15, 6], [15, 12], [22, 6], [24, 14]]); P('#4c5868', [[3, 13], [7, 9], [7, 13], [14, 9], [14, 13], [21, 9], [22, 13]]); P('#a8c4d0', [[7, 9], [8, 9], [8, 13], [7, 13]]); R('#a8c4d0', 14, 9, 1, 4);
  R(LINE, 24, 2, 5, 24); R('#a05c48', 25, 3, 3, 22); R('#c47c5c', 25, 3, 1, 22); R('#e4d8c0', 25, 5, 3, 2); P(LINE, [[28, 26], [29, 18], [33, 16], [36, 20], [36, 26]]); P('#5c6848', [[29, 25], [30, 19], [33, 17], [35, 20], [35, 25]]); R('#8c9868', 30, 18, 3, 1); R('#2c3028', 32, 17, 1, 8);
};
const fighter = (p, x, coat, hat, dy = 0) => {
  const { R } = p, d = mixc(coat, '#181028', 0.4), l = mixc(coat, '#ffe8b8', 0.3), y = dy;
  R(LINE, x - 1, 12 + y, 9, 12); R(LINE, x, 23 + y, 7, 6); R('#3c3438', x + 1, 23 + y, 2, 5); R('#2c262c', x + 4, 23 + y, 2, 5); R('#1c161c', x + 1, 27 + y, 3, 2); R('#1c161c', x + 4, 27 + y, 3, 2); R(coat, x, 13 + y, 7, 10); R(l, x, 13 + y, 2, 10); R(d, x + 5, 13 + y, 2, 10); R('#2a1c1c', x, 19 + y, 7, 1); R(BRASS[2], x + 3, 19 + y);
  R(LINE, x, 6 + y, 7, 7); R('#e0a880', x + 1, 8 + y, 5, 4); R('#a86c54', x + 4, 9 + y, 2, 3); R('#2a1a20', x + 2, 9 + y); R('#2a1a20', x + 4, 9 + y); hat(R, x, y);
};
const furHat = (R, x, y) => { R(LINE, x - 1, 4 + y, 9, 5); R('#6c5444', x, 5 + y, 7, 3); R('#947860', x, 5 + y, 3, 1); R('#6c5444', x, 8 + y, 1, 2); R('#4c3834', x + 6, 7 + y, 1, 3); }, scarf = (R, x, y) => { R(LINE, x, 5 + y, 7, 4); R('#a04444', x + 1, 6 + y, 5, 2); R('#cc7060', x + 1, 6 + y, 2, 1); R('#a04444', x, 8 + y, 1, 4); R('#742c34', x + 6, 8 + y, 1, 4); R('#742c34', x + 1, 12 + y, 5, 1); };
const rifle = (R, x, y, h) => { R(LINE, x - 1, y, 3, h); R('#4c5060', x, y + 1, 1, 6); R('#8c5c3c', x, y + 7, 1, h - 8); };
const partisans = p => { p.A('#20121a', 0.45, 3, 28, 22, 2); fighter(p, 5, '#5c5444', furHat); rifle(p.R, 3, 2, 21); fighter(p, 15, '#4c5c64', scarf, 0); rifle(p.R, 24, 4, 20); };
const tank = ({ R, P, A, E }) => {
  A('#20121a', 0.45, 1, 28, 27, 2); P(LINE, [[0, 23], [3, 19], [25, 19], [28, 23], [25, 29], [3, 29]]); P('#30343a', [[1, 23], [4, 20], [24, 20], [27, 23], [24, 28], [4, 28]]); for (const x of [6, 11, 16, 21]) { E(LINE, x + 0.5, 24.5, 3, 3); E('#6c7c5c', x + 0.5, 24.5, 2.2, 2.2); }
  P(LINE, [[2, 20], [6, 14], [23, 14], [27, 20]]); P('#5c7048', [[4, 19], [7, 15], [22, 15], [25, 19]]); R('#8ca06c', 7, 15, 15, 1); R('#445438', 4, 19, 21, 1); P(LINE, [[8, 15], [10, 7], [19, 7], [22, 15]]); P('#5c7048', [[10, 14], [11, 8], [18, 8], [20, 14]]); P('#8ca06c', [[10, 14], [11, 8], [14, 8], [12, 14]]); R(LINE, 19, 9, 17, 4); R('#5c7048', 20, 10, 15, 2); R('#8ca06c', 20, 10, 15, 1); R(LINE, 13, 5, 5, 3); R('#445438', 14, 6, 3, 1);
};
const soldiers = p => { // two soldiers in white snow coats, one with a red flag
  const { R, P, A } = p; A('#20121a', 0.45, 3, 28, 22, 2); fighter(p, 15, '#c8ccd0', furHat); rifle(R, 24, 4, 20); fighter(p, 5, '#c8ccd0', furHat); R(LINE, 2, -1, 3, 30); R(BRASS[1], 3, 0, 1, 28);
  P(LINE, [[4, 0], [11, -1], [17, 1], [16, 5], [17, 7], [11, 5], [4, 6]]); P('#b03838', [[5, 1], [11, 0], [16, 2], [15, 5], [11, 4], [5, 5]]); R('#dc6c5c', 5, 1, 4, 1);
};

export const SCENE = {
  kind: 'place', title: 'Factories Go East',
  goal: 'The Soviet Union, 1941. Germany has invaded.',
  ask: d => d.name,
  nudge: 'Push it to one of the four named places first.',
  keepOrder: true,
  map: MAP,
  room: { key: 'station1941', paint: paintStation, light: nightShade, lamp: bulb },
  man: { key: 'director', paint: (p, mood) => paintBust(p, DIRECTOR, mood) },
  washes: [['west', HELD]],
  signs: [{ name: 'Moscow', sub: 'the capital', label: [54, 112], pin: [184, 128] }],
  startAt: [284, 204], reach: [112, 372, 134, 228],
  spots: [
    { name: 'Occupied land', sub: 'German-held', col: HELD, zone: 'west', plate: true, tags: false, box: [106, 100, 74, 72], label: [52, 158], pin: [146, 152], slots: [[144, 164]] },
    { name: 'Stalingrad', sub: 'a big city', col: SOVIET, plate: true, tags: false, box: [188, 146, 42, 42], label: [50, 204], pin: [210, 173], slots: [[208, 180]] },
    { name: 'The Urals', sub: 'high mountains', col: SOVIET, zone: 'east', plate: true, tags: false, box: [262, 100, 108, 76], label: [424, 116], pin: [264, 128], slots: [[296, 148]] },
    { name: 'Baku', sub: 'oil fields', col: SOVIET, zone: 'baku', plate: true, tags: false, box: [212, 192, 44, 40], label: [428, 200], pin: [229, 221], slots: [[232, 224]] },
  ],
  pieces: {
    train: { name: '1941. Where should this factory go?', bare: true, paint: train, wash: [['east', SOVIET]] },
    partisans: { name: 'Fighters without uniforms. Where do they strike?', paint: partisans },
    tank: { name: '1942. What must our tanks guard?', paint: tank, wash: [['baku', SOVIET]] },
    soldiers: { name: 'Winter, 1942. Which place must we hold?', paint: soldiers },
  },
  items: [
    // 24.3.1: Stalin ordered Soviet industry relocated across the Ural Mountains, to shield it from capture and German aerial attacks
    { piece: 'train', grave: true, spot: 2, clue: '"German bombers can reach us here. Put mountains between us."', why: 'Stalin had factories moved over the Ural Mountains, away from the bombers.' },
    // 24.3.1: mass killings and harsh treatment roused resistance by tens, then hundreds of thousands of partisans, who fought behind German lines
    { piece: 'partisans', grave: true, spot: 0, clue: '"They do not wait at the front. They hit the German army from behind."', why: 'These were partisans. Nazi cruelty made hundreds of thousands join.' },
    // 24.3.1: a second time failed to capture key cities and, perhaps as critically, the great Baku oil fields
    { piece: 'tank', grave: true, spot: 3, wash: [['spike', HELD]], clue: '"Tanks and planes need fuel. Hitler\'s army is coming to take ours."', why: 'The Germans wanted Baku\'s great oil fields, but they never took them.' },
    // 24.3.1, Map 24.1: the failed attempt to take Stalingrad ended in the destruction of an entire German army, a decisive turning point
    { piece: 'soldiers', grave: true, spot: 1, wash: [['spike', HELD]], clue: '"See how far east the German land now reaches. Stop them at its tip."', why: 'Germany lost a whole army at Stalingrad. The war in the east turned.' },
  ],
  // 24.3.1: "appalling losses", the sacrifices and resilience of Russian soldiers, many of them women
  grave: true,
  end: 'The invasion failed. It cost a terrible number of Soviet lives.',
  // 24.3.1: the harsh winter caught the German forces unprepared, while the Russians used terrain and weather they knew well
  learn: ['Winter helped too. The German army was not ready for the cold. The Russians knew their land and weather well.'],
};

// Batavia, 1750s: an old mapmaker of the Dutch East India Company shows, on his own map, how the Company took the island of Java.
// The story runs in order, from the weak first years to the end of the sultan's kingdom.
// Facts: Stearns, 8th ed., chapter 18, section 18.1.1 "Prototype: The Dutch Advance on Java" and Map 18.2 (Batavia 1619, the land behind it 1677,
// the Javanese kingdoms left in the south middle); 16.2.1 for coffee in the highlands of western Java; 18.1.4 for the tall houses along canals.
// Made up: the mapmaker's looks and room, and the pieces (chest, flag, coffee sack, little palace). Map drawn by hand after Map 18.2.
import { paintTable, paintBust, strips, BRASS } from '../place.js';
import { rng, LINE } from '../../../fight/paint.js';

const JAVA = [[105.2, -6.8], [105.55, -6.45], [105.85, -6.1], [106.05, -5.88], [106.35, -5.98], [106.7, -6.05], [107, -5.93], [107.3, -5.97], [107.7, -6.2], [108.2, -6.25], [108.4, -6.45], [108.6, -6.75], [109, -6.85], [109.7, -6.87], [110.4, -6.93], [110.7, -6.75], [110.75, -6.45], [111, -6.4], [111.4, -6.65], [112, -6.85], [112.5, -6.87], [112.75, -7.2], [112.85, -7.6], [113.5, -7.75], [114, -7.65], [114.45, -7.75], [114.4, -8.2], [114.6, -8.75], [114.3, -8.6], [113.5, -8.45], [112.7, -8.4], [111.7, -8.35], [111, -8.25], [110.3, -8.05], [109.4, -7.75], [108.8, -7.7], [108.3, -7.8], [107.7, -7.65], [107, -7.45], [106.5, -7.4], [106.4, -7], [106, -6.85]];
const COMPANY = ['#6a3a1c', '#d08038', '#f4c080', '#ffe8b0'], SULTAN = ['#3c2450', '#7c5490', '#d0a8dc', '#f0dcff'];
const MAP = {
  key: 'java1750', box: [104.7, 115.3, -9.3, -4.4], flat: 7,
  land: [JAVA, [[112.7, -7.05], [113, -6.88], [114.1, -6.93], [113.7, -7.2], [112.9, -7.2]], [[114.5, -8.1], [115, -8.05], [115.5, -8.2], [116, -8.4], [115.2, -8.85], [114.75, -8.4]], [[104, -4], [105.8, -4], [105.9, -5], [105.75, -5.8], [105.2, -5.5], [104.6, -5.85], [104, -5.5]]],
  ink: { land: '#bfc09c', own: '#c8c6a0', coast: '#38404a', edge: '#8a9080', sea: '#a8bcbc', near: '#6c8890', line: '#94acb0' },
  zones: {
    port: [[[106.3, -5.7], [108.3, -5.9], [108.3, -6.55], [107.4, -6.5], [106.3, -6.6]]],
    hills: [[[106.3, -6.6], [107.4, -6.5], [108.3, -6.55], [108.3, -8], [106.2, -7.6]]],
    rest: [[[108.3, -6], [111, -6.2], [115, -7], [115, -9], [111.7, -8.6], [111.7, -7.55], [110.9, -7.2], [109.6, -7.25], [109.1, -7.45], [108.9, -8], [108.3, -8]]],
    middle: [[[108.9, -8], [109.1, -7.45], [109.6, -7.25], [110.9, -7.2], [111.7, -7.55], [111.7, -8.6], [110, -8.4]]],
  },
  hills: [[106.75, -6.85], [107.25, -7.05], [107.8, -7.1], [107.5, -7.35], [109.2, -7.25], [110.4, -7.35], [111.2, -7.6], [112.6, -7.75], [113.6, -8], [114.2, -8.05], [115.2, -8.3], [105.2, -5.1]],
  extra: ({ R }, at) => { const [x, y] = at(106.8, -6.12); R('#241c28', x - 3, y - 3, 7, 6); R('#d08038', x - 2, y - 2, 5, 4); R('#ffe8b0', x - 2, y - 2, 2, 1); R('#241c28', x - 2, y - 5, 1, 2); R('#241c28', x + 2, y - 5, 1, 2); },
};

// ---------- the room: a mapmaker's shop over a canal, a cool gray morning in the rains ----------
const PLASTER = ['#c4ccc4', '#a0aca8', '#7c8a8c', '#5c6a72', '#424e5a'];
function paintShop(p) {
  const { R, A, E, P } = p, r = rng(9), lit = (x, y) => { const d = Math.hypot((x - 300) / 2.4, y - 62); return d < 34 ? 0 : d < 58 ? 1 : d < 84 ? 2 : 3; };
  strips(0, 480, 0, 94, (x, y) => PLASTER[lit(x, y)], R);
  for (let i = 0; i < 40; i++) { const x = r() * 480, y = 36 + r() * 40; A(PLASTER[4], 0.18, x, y, 4 + r() * 14, 1); }
  strips(0, 480, 82, 94, (x, y) => ['#5a7078', '#4a5e6a', '#3c4e5a', '#303e4a'][lit(x, y)], R); R('#26303c', 0, 81, 480, 1); for (let x = 4; x < 480; x += 26) R('#26303c', x, 82, 1, 12);
  for (const x of [204, 414]) { R(LINE, x - 1, 28, 10, 66); R('#54443c', x, 28, 8, 66); R('#746054', x, 28, 2, 66); R('#3a3030', x + 6, 28, 2, 66); }
  // the wide window: tall brick houses with stepped gables along a canal, as in Amsterdam, but palms stand behind them
  R(LINE, 228, 32, 146, 58); R('#d4d8cc', 229, 33, 144, 56); R('#8c9894', 229, 87, 144, 2); R('#a8bcc0', 234, 34, 134, 50); R('#bccccb', 234, 34, 134, 10); R('#98aeb4', 234, 50, 134, 10);
  for (const [x, y, k] of [[258, 45, 1], [306, 42, 1.1], [347, 47, 0.9]]) { R('#4c6660', x, y, 2, 30); for (const [a, b] of [[-9, 4], [-11, -1], [-6, -5], [6, -5], [11, -1], [9, 5]]) P('#5c7a6c', [[x, y - 1], [x + a * k * 0.6, y + b * k - 3], [x + a * k, y + b * k + 1], [x + 1, y + 2]]); }
  const house = (x, w, top, c, d, l) => { P(d, [[x, 74], [x, top + 9], [x + 3, top + 9], [x + 3, top + 6], [x + 6, top + 6], [x + 6, top + 3], [x + w - 6, top + 3], [x + w - 6, top + 6], [x + w - 3, top + 6], [x + w - 3, top + 9], [x + w, top + 9], [x + w, 74]]); R(c, x + 1, top + 10, w - 4, 74 - top - 10); R(l, x, top + 9, 3, 1); R(l, x + 3, top + 6, 3, 1); R(l, x + 6, top + 3, w - 12, 1);
    for (let y = top + 13; y < 68; y += 9) for (let i = x + 3; i < x + w - 5; i += 6) { R('#e0e0d0', i, y, 4, 6); R('#38505c', i + 1, y + 1, 2, 4); } R('#3a2c30', x + (w >> 1) - 2, 67, 4, 7); };
  house(234, 21, 48, '#9c6858', '#744a48', '#e4dccc'); house(255, 19, 43, '#a87c60', '#7c564c', '#e4dccc'); house(280, 23, 46, '#8c5c54', '#684446', '#e4dccc'); house(303, 18, 51, '#a8846c', '#80604f', '#e4dccc'); house(327, 21, 44, '#986456', '#704848', '#e4dccc'); house(348, 20, 50, '#a47a62', '#7a564e', '#e4dccc');
  R('#8c8c80', 234, 74, 134, 2); R('#5c7c80', 234, 76, 134, 8); for (const [x, y, w] of [[238, 78, 12], [262, 80, 18], [292, 78, 9], [312, 81, 20], [345, 79, 14]]) R('#8cacac', x, y, w, 1);
  P('#3c3038', [[286, 78], [308, 78], [305, 82], [289, 82]]); R('#6c5848', 286, 78, 22, 1); P('#4c3c40', [[292, 78], [293, 74], [301, 74], [302, 78]]);
  for (let i = 0; i < 46; i++) A('#e0ecec', 0.5, 236 + r() * 128, 35 + r() * 44, 1, 3);
  R('#d4d8cc', 277, 34, 3, 52); R('#d4d8cc', 322, 34, 3, 52); R('#d4d8cc', 234, 57, 134, 2); R('#8c9894', 279, 34, 1, 52); R('#8c9894', 324, 34, 1, 52); R('#8c9894', 234, 58, 134, 1);
  // a globe in a wooden ring, rolled maps in a rack, a framed chart
  E(LINE, 48, 60, 23, 23); E('#5c7c88', 48, 60, 22, 22); E('#7c9ca0', 51, 57, 18, 17); E('#a4bcb4', 56, 52, 8, 7); P('#a89c74', [[40, 45], [52, 42], [57, 48], [50, 55], [52, 62], [44, 70], [40, 60], [34, 54]]); P('#c0b48c', [[48, 44], [53, 44], [56, 48], [50, 52]]); P('#a89c74', [[60, 60], [66, 58], [66, 68], [60, 72]]);
  R(LINE, 22, 60, 53, 4); R('#8c5c40', 23, 61, 51, 2); R('#b07c54', 40, 61, 34, 1); R(LINE, 45, 82, 7, 12); R('#6c4838', 46, 82, 5, 12); R(LINE, 34, 90, 29, 4); R('#8c5c40', 35, 91, 27, 2);
  R(LINE, 424, 38, 56, 56); R('#4c4040', 425, 39, 55, 55); for (let j = 0; j < 3; j++) { R('#2a262e', 428, 42 + j * 17, 52, 14); for (let i = 0; i < 7; i++) { const x = 433 + i * 8, y = 50 + j * 17 + (r() < 0.5 ? 1 : 0); E('#84806c', x, y + 1, 4, 4); E('#b4b094', x - 0.5, y + 0.5, 3, 3); R('#3a3434', x - 1, y, 2, 2); } }
  R(LINE, 383, 40, 27, 34); R('#6c5040', 384, 41, 25, 32); R('#ccc8a8', 386, 43, 21, 28); P('#8c9c88', [[389, 46], [398, 47], [402, 54], [396, 60], [398, 67], [391, 66], [388, 56]]); R('#4c4c50', 396, 53, 2, 2);
  paintTable(p, { wood: ['#9c8468', '#806a56', '#645248', '#4a3e3c', '#342e32', '#221e26'], near: (x, y) => { const d = Math.hypot((x - 296) / 1.7, y - 118); return d < 76 ? 0 : d < 116 ? 1 : d < 160 ? 2 : 3; }, edge: '#b8a488', seed: 13, board: 52 });
  // his tools: an ink pot with a quill, a brass compass
  E('#141018', 432, 214, 13, 5, 0.4); P(LINE, [[418, 204], [438, 204], [441, 215], [415, 215]]); P('#4c6474', [[419, 205], [437, 205], [440, 214], [416, 214]]); P('#7c98a4', [[419, 205], [424, 205], [421, 214], [416, 214]]); E(LINE, 428, 204, 8, 3); E('#1c1a28', 428, 204, 6, 2);
  P(LINE, [[427, 205], [444, 168], [452, 160], [451, 173], [441, 188], [430, 205]]); P('#e0e0d4', [[428, 203], [445, 169], [451, 162], [450, 172], [440, 186]]); P('#a4acac', [[440, 186], [450, 172], [451, 162], [446, 176]]);
  P(LINE, [[42, 152], [47, 152], [64, 200], [60, 200], [45, 162], [32, 202], [28, 202]]); P(BRASS[1], [[43, 153], [45, 153], [31, 201], [29, 201]]); P(BRASS[2], [[45, 153], [46, 153], [63, 199], [61, 199]]); E(LINE, 45, 152, 4, 4); E(BRASS[0], 44.5, 151.5, 2.6, 2.6);
}
const shade = ({ A }) => strips(0, 520, 100, 290, (x, y) => { const d = Math.hypot((x - 300) / 2, (y - 150) * 1.1); return d < 92 ? 0 : d < 112 ? 0.1 : d < 132 ? 0.2 : 0.3; }, (a, x, y, w) => A('#101828', a, x, y, w));

// ---------- the mapmaker: old, thin, gray beard, a flat black cap, round glasses ----------
const MAKER = {
  skin: '#dcae90', hair: '#a4a4a0', brow: '#8c8c8c', old: true, flip: true,
  body: (p, part, sh) => {
    const c = '#4a6858';
    part(p, 84, 60, ({ P, R }, cut) => { P(c, [[11, 60], [14, 50], [23, 44], [36, 39], [48, 39], [61, 44], [70, 50], [73, 60]]); cut(); P(sh(c, 0.7), [[11, 60], [14, 50], [23, 44], [32, 42], [20, 49], [17, 60]]); P(sh(c, -1), [[54, 41], [76, 48], [76, 60], [60, 60]]); P(sh(c, -1.8), [[41, 44], [44, 44], [43, 60], [41, 60]]); for (let y = 48; y < 60; y += 5) R('#c8b880', 38, y, 2, 2); });
    part(p, 84, 60, ({ P }, cut) => { P('#e0e0d8', [[33, 36], [51, 36], [56, 43], [48, 47], [42, 42], [36, 47], [28, 43]]); cut(); P('#a8acb4', [[46, 36], [60, 36], [60, 48], [48, 48], [44, 42]]); });
  },
  top: (p, part, sh, mood) => {
    const h = '#a4a4a0', d = sh(h, -1), l = sh(h, 0.8), up = mood === 'glad' ? 1 : 0;
    part(p, 84, 60, ({ P }, cut) => { P(h, [[28, 13], [32, 13], [32, 21], [30, 26], [27, 24]]); P(h, [[52, 13], [56, 13], [57, 24], [54, 27], [52, 21]]); cut(); P(d, [[52, 12], [58, 12], [58, 28], [53, 28]]); });
    part(p, 84, 60, ({ P, R }, cut) => { P(h, [[32, 28], [35, 32], [38, 35], [46, 35], [49, 32], [52, 28], [52, 36], [47, 44], [42, 47], [37, 44], [32, 36]]); cut(); P(d, [[46, 34], [54, 28], [54, 40], [44, 48], [43, 40]]); for (const [x, y] of [[35, 35], [38, 39], [41, 41]]) R(l, x, y, 1, 4); }, null);
    p.P(h, [[35, 31 - up], [40, 29], [45, 29], [50, 31 - up], [49, 32 - up], [44, 31], [40, 31], [36, 32 - up]]); p.R(l, 37, 30, 4);
    for (const x of [33, 44]) { p.R('#4a4038', x + 1, 21, 5); p.R('#4a4038', x + 1, 26, 5); p.R('#4a4038', x, 22, 1, 4); p.R('#4a4038', x + 6, 22, 1, 4); } p.R('#4a4038', 40, 23, 4);
    const f = '#2c2a36'; part(p, 84, 60, ({ P }, cut) => { P(f, [[27, 14], [26, 8], [31, 4], [44, 3], [55, 5], [59, 9], [57, 14]]); cut(); P(sh(f, 1.1), [[27, 9], [31, 5], [42, 4], [34, 8], [29, 13]]); P(sh(f, -1), [[48, 3], [62, 4], [62, 16], [52, 16]]); });
  },
};

// ---------- the pieces, on their wooden blocks ----------
const chest = ({ R, P, A }) => {
  A('#20121a', 0.45, 4, 28, 20, 2); P(LINE, [[4, 14], [8, 9], [22, 9], [25, 14], [25, 29], [4, 29]]); P('#5c3c34', [[5, 14], [9, 10], [21, 10], [24, 14]]); R('#3a2428', 6, 13, 17, 3);
  for (const [x, y] of [[7, 13], [11, 12], [15, 12], [19, 13], [9, 14], [13, 14], [17, 14], [21, 14]]) { R('#d8dce0', x, y, 3, 2); R('#8c94a0', x, y + 1, 3, 1); R('#ffffff', x, y); }
  R('#8c5c40', 5, 17, 19, 11); R('#b07c54', 5, 17, 19, 1); R('#643f34', 19, 18, 5, 10); R('#543430', 5, 22, 19, 1); for (const x of [7, 20]) { R(BRASS[2], x, 17, 2, 11); R(BRASS[1], x, 17, 1, 11); } R(LINE, 12, 19, 5, 5); R(BRASS[1], 13, 20, 3, 3); R(LINE, 14, 21, 1, 2);
};
const flag = ({ R, P, A }) => {
  A('#20121a', 0.45, 6, 28, 14, 2); R(LINE, 10, 0, 4, 29); R(BRASS[1], 11, 1, 1, 27); R(BRASS[2], 12, 1, 1, 27); E2(R, 8, 26);
  P(LINE, [[13, 2], [24, 1], [35, 3], [33, 10], [35, 17], [24, 15], [13, 17]]); P('#d08038', [[14, 3], [24, 2], [34, 4], [32, 10], [34, 16], [24, 14], [14, 16]]); R('#f4e4c0', 14, 7, 19, 4); P('#f4b468', [[14, 3], [20, 2], [20, 7], [14, 7]]); A('#181028', 0.25, 24, 2, 3, 13); A('#fff0c8', 0.25, 28, 3, 3, 12);
};
const E2 = (R, x, y) => { R(LINE, x - 1, y - 1, 10, 4); R(BRASS[2], x, y, 8, 2); R(BRASS[1], x, y, 5, 1); };
const coffee = ({ R, P, A }) => {
  A('#20121a', 0.45, 3, 28, 22, 2); P(LINE, [[4, 29], [3, 20], [7, 14], [18, 14], [22, 20], [21, 29]]); P('#b09468', [[5, 28], [4, 20], [8, 15], [17, 15], [21, 20], [20, 28]]); P('#cdb486', [[5, 26], [4, 20], [8, 15], [11, 15], [7, 21], [7, 28]]); P('#846a4c', [[17, 16], [21, 20], [20, 28], [16, 28]]);
  P(LINE, [[6, 15], [8, 11], [17, 11], [19, 15]]); P('#4a2c24', [[7, 15], [9, 12], [16, 12], [18, 15]]); for (const [x, y] of [[9, 13], [12, 12], [15, 13], [11, 14], [14, 14]]) { R('#7c4c34', x, y, 2, 1); }
  // a green branch with red berries
  R(LINE, 24, 5, 1, 24); R('#5c4430', 25, 5, 1, 24); for (const [x, y, s] of [[25, 6, 1], [25, 12, 1], [25, 18, 1], [25, 9, -1], [25, 15, -1]]) { P(LINE, [[x, y + 3], [x + s * 4, y - 2], [x + s * 10, y - 1], [x + s * 6, y + 4]]); P('#4c7850', [[x, y + 2], [x + s * 4, y - 1], [x + s * 9, y - 1], [x + s * 6, y + 3]]); R('#80a870', Math.min(x + s * 3, x + s * 7), y, 4, 1); }
  for (const [x, y] of [[27, 10], [26, 16], [23, 13], [28, 21]]) { R(LINE, x - 1, y - 1, 4, 4); R('#c0403c', x, y, 2, 2); R('#f09080', x, y); }
};
const palace = ({ R, P, A }) => { // an open hall under a steep roof
  A('#20121a', 0.45, 2, 28, 24, 2); R(LINE, 3, 25, 22, 4); R('#b0a898', 4, 26, 20, 2); R('#d8d0bc', 4, 26, 14, 1); R('#2a1c2c', 6, 18, 16, 8); for (const x of [5, 10, 16, 21]) { R(LINE, x - 1, 17, 4, 9); R('#a06c44', x, 17, 1, 8); R('#6c4434', x + 1, 17, 1, 8); }
  P(LINE, [[0, 19], [5, 12], [9, 11], [12, 3], [16, 3], [19, 11], [23, 12], [28, 19]]); P('#6c4680', [[2, 18], [6, 13], [22, 13], [26, 18]]); P('#8c649c', [[2, 18], [6, 13], [12, 13], [9, 18]]); P('#6c4680', [[10, 12], [13, 4], [15, 4], [18, 12]]); P('#8c649c', [[10, 12], [13, 4], [14, 4], [13, 12]]); R('#4c3060', 2, 18, 24, 1); R(BRASS[1], 13, 0, 2, 4); R(BRASS[0], 13, 0);
};

export const SCENE = {
  kind: 'place', title: 'How Java Was Taken',
  goal: 'Batavia, 1750s. Show how the Company took Java.',
  ask: d => d.name,
  nudge: 'Push it to one of the three named lands first.',
  keepOrder: true,
  map: MAP,
  room: { key: 'mapshop', paint: paintShop, light: shade },
  man: { key: 'mapmaker', paint: (p, mood) => paintBust(p, MAKER, mood) },
  // the sultans of Mataram ruled most of Java when the Dutch came; the far west was another kingdom (Banten on Map 18.2) and stays plain
  washes: [['port', 2], ['hills', 2], ['rest', 2], ['middle', 2]],
  names: [['Java Sea', 316, 130, '#3c5460'], ['Java', 312, 184, '#f4e8ff']],
  startAt: [222, 160], reach: [112, 372, 130, 228],
  spots: [
    { name: 'Batavia', sub: 'our port', col: COMPANY, zone: 'port', plate: true, tags: false, box: [112, 100, 82, 54], label: [58, 116], pin: [160, 143], slots: [[160, 150]] },
    { name: 'The hills', sub: 'cool, high land', col: COMPANY, zone: 'hills', plate: true, tags: false, box: [146, 156, 62, 44], label: [56, 211], pin: [172, 172], slots: [[176, 182]] },
    { name: 'Mataram', sub: 'the sultan\'s land', col: SULTAN, zone: 'middle', plate: true, tags: false, box: [212, 164, 78, 60], label: [420, 122], pin: [264, 178], slots: [[234, 194], [262, 200]] },
  ],
  pieces: {
    chest: { name: '1620s. This silver is a payment. Who gets it?', paint: chest, wash: [['middle', 2]] },
    flag: { name: '1670s. Which land shall we ask for?', paint: flag, wash: [['port', 0]] },
    coffee: { name: '1700s. Where shall we grow coffee?', paint: coffee, wash: [['hills', 1]] },
    palace: { name: '1750s. What can the sultan keep?', paint: palace, wash: [['rest', 0], ['middle', 2]] },
  },
  items: [
    // 18.1.1: in the early years "it was a struggle just to survive"; the Dutch became vassals of, and paid tribute to, the sultans of Mataram, who ruled most of Java
    { piece: 'chest', spot: 2, clue: '"We were weak then. We had to please the king of most of Java."', why: 'A sultan is a king. The Dutch paid Mataram\'s sultan to be allowed to trade.' },
    // 18.1.1: in the 1670s they backed the side that won the throne of Mataram, and demanded the territories around Batavia as the price
    { piece: 'flag', spot: 0, clue: '"We helped a prince win the throne. He owes us the land at our door."', why: 'The Dutch joined a war for Mataram\'s throne. Their price was this land.' },
    // 16.2.1: slowly inland from Batavia into the highlands of western Java, "ideal for growing coffee", in great demand in Europe
    { piece: 'coffee', spot: 1, clue: '"All Europe wants coffee. It grows best up high, not by the sea."', why: 'The Dutch moved inland to these hills. They were ideal for coffee.' },
    // 18.1.1: each succession dispute cost more territory; by the mid-1700s only the south central portions were left; the 1750s division of the kingdom
    { piece: 'palace', spot: 2, grave: true, clue: '"Each war cost him land. Only the south, in the middle, is left."', why: 'In the 1750s the Dutch split his kingdom. Now they controlled all of Java.' },
  ],
  grave: true,
  end: 'They came to trade. They ended up ruling the island.',
  // 18.1: profits, not empires, were the chief concern of the directors; 18.1.1: more and more territory ceded with each intervention
  learn: ['The Company was a Dutch trading business. Its bosses at home wanted profit, not land, but each war in Java brought it more land.'],
};

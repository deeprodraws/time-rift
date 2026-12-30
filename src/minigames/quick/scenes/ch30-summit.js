// Chapter 30, area "summit": Paris, 2016. The Summit Chair groups the delegates at the climate table; the Dutch Delegate looks on.
// Every fact is from the textbook (Stearns, 8th ed.), 30.7 "Intensification of Environmental Change":
//   "Melting of the polar ice caps ... began to raise sea levels, threatening island groups"; "Rapid melting of glaciers in the Himalayas threatened
//   established water supplies for India and China"; "Several countries, particularly big oil or coal producers like Russia, the United States, and
//   Saudi Arabia, objected to sweeping measures"; "China, France, and other nations made major commitments to reduce reliance on coal and to limit,
//   and ultimately even ban, gasoline-fueled automobiles"; the pact "in Paris, in 2016, was signed by 196 nations"; "Each country pledged to establish
//   relevant targets"; "No enforcement mechanisms were established"; no more than 1.5 degrees Celsius; the Netherlands, 26 percent below sea level,
//   "experimented with new ways to control tide surges by creating protective basins".
// Made up: the three groups on the seating plan, the delegates' exact words, the hall and the models.
import { paintTable } from '../place.js';
import { rng, LINE } from '../../../fight/paint.js';
import { person } from './place-person.js';

const CHAIR = { skin: '#e6b698', hair: '#8c8a90', brow: '#6c6670', coat: '#32405e', shirt: '#e4e2e0', light: 1, old: 1, head: 'bob', glasses: '#4a4450', wear: 'suit', pin: '#c8a050' };
const DUTCH = { skin: '#eebc9a', hair: '#c49a58', coat: '#a85834', shirt: '#e4e2e0', light: -1, thin: 1, head: 'part', wear: 'jacket' };
// a painter that draws somewhere else, so that a bust can be part of the room
const moved = ({ R, A, E, P }, x, y) => ({ R: (c, a, b, w = 1, h = 1) => R(c, a + x, b + y, w, Math.min(h, 94 - y - b)), A: (c, k, a, b, w, h) => A(c, k, a + x, b + y, w, h), E: (c, a, b, i, j, k) => E(c, a + x, b + y, i, j, k), P: (c, pts, k) => P(c, pts.map(([a, b]) => [a + x, b + y]), k) });

// ---------- a big modern hall in the evening, lit by a screen ----------
const HALL = ['#5c7480', '#465c6c', '#344858', '#283846', '#1e2a38', '#161e2c'], TOP = ['#8a8478', '#746e68', '#5c5858', '#464449', '#34343c', '#24242e'];
function room(p) {
  const { R, A, P, E } = p, r = rng(30);
  // tall wooden fins on the wall, brightest beside the screen
  for (let x = 0; x < 480; x += 8) { const d = Math.abs(x - 238), k = d < 90 ? 1 : d < 140 ? 2 : d < 190 ? 3 : 4; R(HALL[k + 1], x, 34, 8, 60); R(HALL[k], x, 34, 3, 60); R(HALL[k - 1], x < 240 ? x + 2 : x, 34, 1, 60); }
  R(HALL[4], 0, 34, 480, 3); for (const x of [40, 110, 366, 436]) { R('#e8dcb0', x, 35, 12, 1); R('#8c8874', x - 2, 36, 16, 1); P('#7c8c8c', [[x, 37], [x + 12, 37], [x + 22, 62], [x - 10, 62]], 0.22); }
  // the screen: the Earth, and a line that climbs
  R(LINE, 180, 36, 120, 52); R('#6c7c84', 181, 37, 118, 50); R('#12303e', 184, 40, 112, 44); R('#18404e', 184, 40, 112, 22);
  E('#0e2430', 212, 62, 19, 19); E('#2c6c84', 212, 62, 18, 18); E('#4490a0', 210, 60, 15, 15); E('#3a7c90', 212, 62, 13, 13);
  P('#6c9c70', [[200, 50], [210, 46], [216, 50], [212, 56], [207, 58], [204, 64], [199, 58]]); P('#6c9c70', [[208, 65], [214, 66], [213, 73], [209, 78], [207, 70]]); P('#6c9c70', [[219, 52], [227, 54], [229, 63], [224, 72], [219, 66], [221, 60]]); R('#dce8e4', 206, 44, 12, 2); R('#dce8e4', 207, 79, 10, 1);
  R('#4c7c88', 240, 46, 1, 33); R('#4c7c88', 240, 78, 50, 1); for (const y of [54, 62, 70]) R('#24505c', 241, y, 49, 1);
  const line = [74, 73, 74, 71, 72, 69, 70, 66, 67, 62, 60, 55, 50]; for (let i = 0; i + 1 < line.length; i++) for (let j = 0; j < 4; j++) { const y = Math.round(line[i] + (line[i + 1] - line[i]) * j / 4); R(i > 8 ? '#f08c54' : '#e4c068', 242 + i * 4 + j, y, 1, 2); }
  // rows of delegates far back in the dark, only shapes with small desk lamps
  for (const [x0, x1] of [[4, 104], [384, 478]]) for (let x = x0; x < x1; x += 19) { const y = 64 + (x * 7) % 4, c = ['#2c3a4a', '#343c4c', '#2a3444'][(x * 3) % 3]; E(LINE, x + 6, y + 4, 5, 6); E('#5c5458', x + 6, y + 4, 4, 5); R('#241f2a', x + 3, y - 1, 7, 3); P(LINE, [[x - 3, 90], [x - 1, y + 13], [x + 4, y + 9], [x + 9, y + 9], [x + 14, y + 13], [x + 16, 90]]); P(c, [[x - 2, 90], [x, y + 14], [x + 4, y + 10], [x + 9, y + 10], [x + 13, y + 14], [x + 15, 90]]); R('#8c9498', x + 6, y + 11, 1, 5); }
  R(LINE, 0, 83, 106, 11); R('#4c4a4e', 0, 84, 105, 10); R('#6c6864', 0, 84, 105, 1); R(LINE, 382, 83, 98, 11); R('#4c4a4e', 383, 84, 97, 10); R('#6c6864', 383, 84, 97, 1); for (const x of [12, 50, 88, 398, 436, 468]) { R('#c8c4b4', x - 4, 87, 9, 4); R('#7c7a78', x - 2, 88, 5, 1); }
  person(moved(p, 304, 34), 'calm', DUTCH);
  paintTable(p, { wood: TOP, near: (x, y) => { const d = Math.hypot((x - 240) / 1.7, y - 165); return d < 104 ? 0 : d < 136 ? 1 : 2; }, edge: '#9c988c', seed: 9, board: 120 });
}

// ---------- the seating plan: a big card with three blocks of seats around the Earth ----------
const COLS = [['#1e3c4c', '#2c5a6c', '#9cd0dc', '#d8f0f4'], ['#4c3020', '#70482c', '#ecbc84', '#ffe4c0'], ['#24402c', '#386040', '#a8d8a0', '#dcf4d4']];
const BLOCKS = [[18, 108, 134, 108], [328, 108, 134, 108], [158, 99, 164, 51]];
function plan(p) {
  const { R, A, P, E } = p, oct = k => [[24 + k, 97 + k], [456 - k, 97 + k], [466 - k, 107 + k], [472 - k, 220 - k], [452 - k, 235 - k], [28 + k, 235 - k], [8 + k, 220 - k], [14 + k, 107 + k]];
  P('#12101c', oct(0).map(([x, y]) => [x + 3, y + 4]), 0.5); P(LINE, oct(-1)); P('#c0b8a4', oct(0)); P('#dcd6c4', oct(1)); P('#c8c2b0', oct(3)); P('#8c887c', oct(6)); P('#c8c2b0', oct(7));
  // the Earth in the middle
  E('#a8a494', 240, 192, 66, 32); E('#8c887c', 240, 192, 60, 28); E('#3c6c80', 240, 192, 58, 26.6); E('#5088a0', 238, 190, 52, 23); E('#447890', 240, 192, 48, 21);
  P('#6c9468', [[200, 180], [216, 172], [234, 172], [232, 180], [222, 184], [220, 190], [212, 192], [204, 188]]); P('#6c9468', [[220, 194], [234, 196], [232, 206], [224, 214], [218, 204]]); P('#6c9468', [[246, 174], [262, 170], [284, 178], [290, 188], [276, 194], [268, 188], [256, 186], [248, 182]]); P('#6c9468', [[246, 188], [262, 190], [264, 200], [256, 210], [250, 200]]); P('#6c9468', [[274, 202], [286, 201], [284, 207], [276, 208]]); R('#dce4dc', 222, 166, 36, 2); R('#dce4dc', 226, 216, 28, 2);
  // the blocks, each with a row of little chairs behind and in front
  BLOCKS.forEach(([x, y, w, h], i) => {
    const [d, m, l] = COLS[i]; P('#5c5850', [[x + 2, y + 3], [x + w + 2, y + 3], [x + w + 2, y + h + 3], [x + 2, y + h + 3]], 0.5); R(LINE, x - 1, y - 1, w + 2, h + 2); R(m, x, y, w, h); R(l, x, y, w, 1); R(d, x + 3, y + 3, w - 6, h - 6);
    if (i < 2) { R(m, x + 8, y + 34, w - 16, 1); for (let k = 0; k < 7; k++) { const a = x + 10 + k * 17; R(LINE, a, y + 94, 11, 9); R(m, a + 1, y + 95, 9, 7); R(l, a + 1, y + 95, 9, 1); R(d, a + 3, y + 98, 5, 3); } }
  });
}
// the lights of the hall are low: the corners stay dark
function light({ A }) { for (let y = 0; y < 290; y += 2) { const at = x => { const d = Math.hypot((x - 260) / 1.9, (y - 168) * 1.1); return d < 116 ? 0 : d < 130 ? 0.12 : 0.26; }; for (let x = 0, a = 0, c = at(0); x < 520; ) { x += 2; const n = x < 520 ? at(x) : -1; if (n !== c) { if (c > 0) A('#0a0c1c', c, a, y, x - a, 2); a = x; c = n; } } } }

// ---------- the models ---------- 36 x 38, on the block's top at about y 28
const MODELS = {
  // a small island with a palm, waves all around it
  island({ R, P, E }) {
    E(LINE, 14, 23, 15, 7); E('#2c6884', 14, 23, 14, 6); E('#4c90a8', 14, 22, 11, 4); P(LINE, [[4, 23], [9, 17], [19, 17], [25, 23]]); P('#d0b47c', [[5, 22], [10, 18], [18, 18], [23, 22]]); P('#a88c5c', [[15, 18], [18, 18], [23, 22], [17, 22]]); R('#d8ecec', 2, 24, 6, 1); R('#d8ecec', 10, 26, 7, 1); R('#d8ecec', 20, 24, 6, 1);
    for (let i = 0; i < 12; i++) { const x = 12 + Math.round(i * i * 0.025); R(LINE, x - 1, 18 - i, 4, 1); R('#8c6844', x, 18 - i, 2, 1); } for (const [dx, dy] of [[-1, 0], [1, 0], [-1, 1], [1, 1]]) for (let i = 0; i < (dy ? 7 : 10); i++) { const x = 15 + dx * i, y = 6 + Math.round(i * i * (dy ? 0.13 : 0.05)) - (dy ? 0 : 1); R(LINE, x, y - 1, 1, 4); } for (const [dx, dy] of [[-1, 0], [1, 0], [-1, 1], [1, 1]]) for (let i = 0; i < (dy ? 6 : 9); i++) { const x = 15 + dx * i, y = 6 + Math.round(i * i * (dy ? 0.13 : 0.05)) - (dy ? 0 : 1); R(dx < 0 ? '#7cac68' : '#4c7c50', x, y, 1, 2); }
  },
  // snowy mountains with a river running down
  ice({ R, P }) {
    P(LINE, [[-1, 29], [9, 4], [13, 9], [18, 1], [31, 29]]); P('#6c7888', [[1, 28], [9, 6], [13, 11], [18, 3], [29, 28]]); P('#98a4ac', [[1, 28], [9, 6], [11, 9], [8, 28]]); P('#98a4ac', [[13, 11], [18, 3], [18, 14], [14, 24]]); P('#e8f0f0', [[6, 14], [9, 6], [12, 10], [11, 15], [9, 12]]); P('#e8f0f0', [[14, 11], [18, 3], [23, 14], [20, 12], [18, 16], [16, 12]]); P('#b0c4d0', [[18, 4], [23, 14], [20, 12], [18, 14]]);
    P('#3c84a4', [[15, 16], [17, 16], [16, 20], [19, 24], [18, 29], [11, 29], [14, 24], [13, 20]]); P('#7cbccc', [[15, 16], [16, 16], [15, 20], [16, 24], [14, 29], [12, 29], [15, 24], [14, 20]]);
  },
  // an oil pump and two barrels
  oil({ R, P }) {
    P(LINE, [[9, 29], [13, 9], [16, 9], [21, 29]]); P('#78808a', [[10, 28], [14, 10], [15, 10], [13, 28]]); P('#545c68', [[15, 10], [16, 10], [20, 28], [17, 28]]); R('#78808a', 12, 19, 6, 1);
    P(LINE, [[0, 11], [1, 4], [5, 4], [26, 8], [26, 13], [5, 10], [4, 14]]); P('#b0543c', [[1, 11], [2, 5], [5, 5], [25, 9], [25, 12], [5, 9], [3, 12]]); R('#d8785c', 3, 5, 6, 1); R(LINE, 1, 13, 1, 15); R(LINE, 22, 11, 6, 9); R('#545c68', 23, 12, 4, 7); R('#78808a', 23, 12, 1, 7);
    for (const [x, y] of [[21, 20], [2, 21]]) { R(LINE, x - 1, y - 1, 8, 10); R('#34506c', x, y, 6, 8); R('#5c7c98', x, y, 2, 8); R('#c8b078', x, y + 3, 6, 1); }
  },
  // an electric car at its plug, a wind turbine behind it
  clean({ R, P, E }) {
    R(LINE, 5, 8, 3, 21); R('#d8dcd8', 6, 9, 1, 19); P(LINE, [[6, 7], [4, -1], [8, -1], [9, 7]]); P(LINE, [[6, 6], [16, 10], [15, 13], [5, 10]]); P(LINE, [[8, 7], [-1, 15], [-1, 11], [5, 6]]); P('#e8ece4', [[6, 7], [5, 0], [7, 0], [8, 7]]); P('#c8d0cc', [[7, 7], [15, 11], [14, 12], [6, 9]]); P('#e8ece4', [[7, 8], [0, 13], [0, 12], [5, 7]]); R('#8c9898', 6, 7, 2, 2);
    P(LINE, [[8, 27], [8, 20], [13, 19], [16, 14], [25, 14], [28, 20], [31, 21], [31, 27]]); P('#5c9c88', [[9, 26], [9, 21], [14, 20], [17, 15], [24, 15], [27, 21], [30, 22], [30, 26]]); P('#90c8ac', [[9, 21], [14, 20], [17, 15], [24, 15], [24, 16], [18, 16], [15, 21], [9, 22]]); R('#24404c', 18, 17, 3, 4); R('#24404c', 22, 17, 3, 4); R('#3c7468', 9, 25, 21, 1); for (const x of [13, 26]) { E(LINE, x, 27, 3.4, 3.4); E('#a8a8a4', x, 27, 1.6, 1.6); }
  },
};
const spot = (i, name, sub, label, slots) => ({ name, sub, col: COLS[i], box: BLOCKS[i], label, slots });

export const SCENE = {
  kind: 'place', title: 'The Climate Table',
  goal: 'Paris, 2016. Listen to each country, then find its group.',
  ask: d => `Climate talks, Paris, 2016. ${d.name}: which group?`,
  nudge: 'Push it onto one of the three groups first.',
  room: { key: 'summit30', paint: room, light }, board: { key: 'summit30', paint: plan }, weights: false,
  man: { key: 'chair30', at: [92, 34], paint: (p, mood) => person(p, mood, CHAIR) }, hand: [170, 116], startAt: [240, 200],
  spots: [
    spot(0, 'In danger now', 'losing land or water', [85, 118], [[32, 170], [92, 200]]),
    spot(1, 'Against big cuts', 'afraid to lose money', [395, 118], [[342, 180], [410, 200]]),
    spot(2, 'Already changing', 'cleaner power and cars', [256, 109], [[176, 144], [250, 144]]),
  ],
  pieces: {
    island: { name: 'Island nation', paint: MODELS.island }, india: { name: 'India', paint: MODELS.ice },
    oil: { name: 'Saudi Arabia', paint: MODELS.oil }, france: { name: 'France', paint: MODELS.clean },
  },
  items: [
    { piece: 'island', spot: 0, clue: '"The ice at the poles is melting. The sea is rising over our beaches."', why: 'Warmer air melts polar ice. The rising sea threatens islands and coasts.' },
    { piece: 'india', spot: 0, clue: '"Our rivers need mountain ice, and that ice is melting too fast."', why: 'Ice in the Himalaya mountains supplies water to India and China.' },
    { piece: 'oil', spot: 1, clue: '"We sell oil. If the world burns much less, who will pay us?"', why: 'Big oil and coal producers objected. The United States was another one.' },
    { piece: 'france', spot: 2, clue: '"We promise to burn less coal. One day we will ban gasoline cars."', why: 'France promised change. China did too, but still sold coal plants abroad.' },
  ],
  end: '196 countries signed! But nobody is punished for missing a goal.',
  learn: ['Each country set its own goal, to keep warming under 1.5 degrees Celsius.\nThe Dutch, partly below sea level, build basins to hold back storm tides.'],
};

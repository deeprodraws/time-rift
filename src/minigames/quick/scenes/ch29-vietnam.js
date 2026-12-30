// Chapter 29, area "vietnam": General Vo Nguyen Giap tells the story of the war on a map, in the order it happened.
// Every fact is from the textbook (Stearns, 8th ed.), 29.4.2 and 29.4.3:
//   "By August 1945, the Viet Minh were in control of Hanoi, where Ho Chi Minh proclaimed the establishment of the independent nation of Vietnam."
//   "With British assistance, the French reoccupied Saigon and much of South and Central Vietnam." They "clung to the fortified towns" while the Viet Minh
//   "gained control of much of the Vietnamese countryside". 1954: "capturing the giant fortress they had built at Dien Bien Phu in the mountain highlands near
//   the Laotian border"; it "gave the Viet Minh control of northern Vietnam". Divided at the 17th parallel in 1954 "due to the pressure of the great powers and
//   over the objection of the Vietnamese communists"; promised elections "never materialized". "nearly 60,000 American lives and millions of Vietnamese
//   casualties"; the United States backed the south; "The communists united Vietnam under a single government" in 1975.
// Giap is the Viet Minh's general in the book. He only tells what it says happened. Made up: the wooden models, the hut and his uniform.
// Coasts, borders and rivers are plain geography, drawn by hand (compare Map 29.4).
import { paintTable } from '../place.js';
import { rng, LINE } from '../../../fight/paint.js';
import { person } from './place-person.js';

const LAND = [
  [[130, 32], [121.8, 31], [121.9, 29], [121, 28], [119.6, 26], [118.6, 24.6], [117, 23.4], [115, 22.7], [114.2, 22.3], [113.5, 22.1], [112, 21.7], [110.6, 21.3], [110.4, 20.4], [109.9, 20.3], [109.8, 21.4], [109, 21.6], [108.2, 21.6], [107.4, 21.2], [106.8, 20.8], [106.6, 20.2], [106, 19.9], [105.7, 19], [105.9, 18.5], [106.5, 17.9], [107.1, 16.9], [108.2, 16.1], [108.9, 15.2], [109.2, 13.9], [109.4, 12.8], [109.2, 11.8], [108.8, 11.3], [107.9, 10.7], [107.1, 10.4], [106.7, 10.4], [106.6, 9.7], [106.2, 9.4], [105.4, 8.8], [104.8, 8.6], [104.9, 9.9], [104.5, 10.4], [103.6, 10.6], [103, 11.3], [102.6, 12.1], [102, 12.6], [101, 12.7], [100.9, 13.4], [100.2, 13.4], [100, 12.6], [99.5, 11.4], [99.2, 10.3], [99.3, 9.3], [100, 9], [100.3, 8.4], [100.6, 7], [100, 5], [98.3, 8], [98.6, 10], [98.7, 11.7], [98, 13.8], [97.6, 16.2], [96.9, 17.2], [95.4, 15.8], [94.3, 16], [94.4, 18.3], [93.5, 20], [92, 21.3], [90.5, 22.5], [88, 21.6], [80, 20], [80, 32]],
  [[108.7, 19.2], [109.3, 19.9], [110.5, 20.1], [111, 19.6], [110.4, 18.7], [109.5, 18.2], [108.7, 18.6]],                       // Hainan
  [[120.2, 23], [120.8, 22], [121.5, 24], [121.8, 25.2], [121, 25], [120.2, 23.8]],                                               // Taiwan
  [[120.3, 16.2], [120.6, 18.4], [122.1, 18.4], [122.2, 16.4], [121.5, 14.8], [123.6, 13], [124, 12.6], [122, 13.6], [120.7, 13.8], [120.2, 14.8]], [[117.2, 8.4], [118.4, 9.6], [119.5, 11.2], [119.4, 10.4], [118, 8.8]], [[120.4, 13.4], [121.4, 13.2], [121.2, 12.3]],
];
const WEST = [[102.2, 22.4], [102.9, 21.6], [103.2, 20.8], [104.6, 20.4], [104, 19.4], [105.2, 18.6], [105.7, 18.1], [106.6, 16.9], [107.4, 16], [107.5, 14.7], [107.4, 13.6], [107.5, 12.4], [106.3, 11.7], [106, 11], [105, 10.9], [104.4, 10.4]];
const NORTH = [[108.2, 21.4], [106.7, 22], [106.6, 22.9], [105.3, 23.3], [104, 22.5], [102.5, 22.6], [102.2, 22.4]];
const LETTERS = { L: '10000100001000010000100001000011111', A: '01110100011000111111100011000110001', O: '01110100011000110001100011000101110', S: '01111100001000001110000010000111110', C: '01111100001000010000100001000001111', H: '10001100011000111111100011000110001', I: '11111001000010000100001000010011111', N: '10001110011010110011100011000110001' };
const VIETNAM = {
  key: 'vietnam1954', flat: 15, box: [92, 122, 8, 26], land: LAND,
  zones: {
    north: [[...NORTH, ...WEST.slice(1, 7), [106.1, 17.5], [108, 17.5], [108.8, 20]]],
    hills: [[[104, 22.5], [102.5, 22.6], [102.2, 22.4], [102.9, 21.6], [103.2, 20.8], [104.4, 20.5], [104.9, 21.2], [104.4, 21.9]]],
    south: [[[106.6, 16.5], ...WEST.slice(8), [104.2, 8], [107, 8.6], [110.4, 11], [110.4, 16.5]]],
    middle: [[[105.9, 17.5], [106.6, 16.9], [107, 16.5], [110, 16.5], [110, 17.5]]],
  },
  lines: [WEST, NORTH, [[102.2, 22.4], [101.2, 21.4], [100.2, 20.4], [101, 19.6], [101, 17.6], [102.2, 18.1], [104, 18.2], [104.8, 16.4], [105.6, 14.6], [105.2, 14.3]], [[107.5, 14.6], [106, 14], [105.2, 14.3], [103, 14.3], [102.4, 13.4], [102.8, 11.8]], [[100.2, 20.4], [98.8, 19.8], [97.6, 18.4], [98.8, 16.4], [98.4, 15], [99.4, 13], [99.4, 11.6]], [[101.2, 21.4], [99.4, 22.2], [98.6, 24], [97.6, 25], [98.6, 27]]],
  hills: [[102.6, 23.3], [101, 22.6], [103.6, 19.6], [99.2, 19.4], [98.4, 21.4], [99.8, 24.4], [107.4, 24.9], [111.2, 24.8], [114.6, 24.9]],
  ink: { land: '#a9a07c', own: '#c6ba88', coast: '#3e3c34', edge: '#74684c', sea: '#90a69c', near: '#66807a', line: '#81988e' },
  extra({ R }, at) {
    // the Red River and the Mekong
    for (const l of [[[104, 22.4], [105, 21.4], [105.9, 21], [106.5, 20.3]], [[101, 21.6], [100.6, 20.2], [102, 18.2], [104.4, 17.6], [105, 16], [106, 13.8], [105.2, 11.8], [106.4, 9.9]]]) for (let i = 0; i + 1 < l.length; i++) { const [a, b] = at(...l[i]), [c, d] = at(...l[i + 1]), n = Math.max(Math.abs(c - a), Math.abs(d - b)); for (let j = 0; j <= n; j++) R('#5f8088', Math.round(a + (c - a) * j / n), Math.round(b + (d - b) * j / n)); }
    const write = (s, x, y) => [...s].forEach((ch, k) => [...LETTERS[ch]].forEach((v, i) => { if (v === '1') R('#5c5040', x + k * 7 + i % 5, y + Math.floor(i / 5)); }));
    write('LAOS', at(100.9, 0)[0], at(0, 18.9)[1] + 4); write('CHINA', at(107.6, 0)[0], at(0, 24)[1]);
    for (const c of [[103, 21.4], [105.85, 21.05], [106.7, 10.8]]) { const [x, y] = at(...c); R(LINE, x - 2, y - 2, 5, 5); R('#b84838', x - 1, y - 1, 3, 3); R('#e89070', x - 1, y - 1); }
  },
};

// ---------- a bamboo hut in the northern mountains, a misty morning ----------
const BAMBOO = ['#b8a670', '#94834f', '#706238', '#4c4430', '#2e2c26'], PLANK = ['#8c7a5c', '#75644c', '#5f503e', '#4a3e34', '#362e2a', '#252022'];
function pole(R, x, y, h, w = 6) { R(LINE, x - 1, y, w + 2, h); R(BAMBOO[1], x, y, w, h); R(BAMBOO[0], x + w - 2, y, 1, h); R(BAMBOO[3], x, y, 2, h); for (let j = y + 9; j < y + h; j += 17) { R(BAMBOO[3], x, j, w, 1); R(BAMBOO[0], x + 1, j + 1, w - 1, 1); } }
function room(p) {
  const { R, A, P, E } = p, r = rng(29);
  // sky and mist, then ridges that get darker as they come nearer
  R('#a8b4a8', 0, 34, 480, 60); R('#b8c0ae', 0, 44, 480, 50); R('#c8cab4', 300, 38, 120, 24); R('#d4d2b8', 330, 42, 60, 14);
  const ridge = (c, lit, base, amp, k, ph) => { for (let x = 0; x < 480; x++) { const f = Math.sin(x * k + ph) * amp + Math.sin(x * k * 2.7 + ph * 3) * amp * 0.45, y = Math.round(base + f), up = Math.cos(x * k + ph) * amp * k + Math.cos(x * k * 2.7 + ph * 3) * amp * 1.2 * k < 0; R(c, x, y, 1, 94 - y); if (lit && !up) R(lit, x, y, 1, 3 + (x * 7) % 4); } };
  ridge('#94a49a', '#a2b0a2', 57, 7, 0.028, 1); for (let x = 0; x < 480; x += 3) R('#b0baa8', x, 68 + (x * 5) % 3, 3, 4);
  ridge('#748a7e', '#84988a', 69, 7, 0.036, 3.4); for (let x = 0; x < 480; x += 4) R('#9cab9c', x, 78 + (x * 3) % 3, 4, 3);
  ridge('#546c5c', '#668068', 82, 4, 0.05, 0.6);
  // houses on stilts at the edge of the forest
  for (const [x, y] of [[84, 72], [396, 70], [420, 74]]) { P(LINE, [[x - 2, y + 7], [x + 5, y - 3], [x + 16, y - 3], [x + 23, y + 7]]); P('#8c7c54', [[x, y + 6], [x + 6, y - 2], [x + 15, y - 2], [x + 21, y + 6]]); P('#6c6044', [[x, y + 6], [x + 6, y - 2], [x + 8, y - 2], [x + 5, y + 6]]); R('#4c4434', x + 3, y + 7, 15, 5); R('#2c2a24', x + 9, y + 8, 3, 4); for (const d of [3, 10, 17]) R('#3c382c', x + d, y + 12, 1, 7); }
  for (let i = 0; i < 70; i++) { const x = r() * 480, y = 84 + r() * 6, h = 3 + r() * 6; R(r() < 0.4 ? '#5c7858' : '#3c5444', x, y, 2 + r() * 3, h); }
  for (const [x, d] of [[142, 1], [360, -1], [452, -1]]) for (const [dx, dy, l] of [[0, 0, 13], [2, 5, 12], [-1, 11, 10]]) for (let i = 0; i < l; i++) { const y = 62 + dy + Math.round(i * i * 0.07); R('#3c5a44', x + dx + i * d, y, 1, 2); R('#4c6e50', x + dx - i * d, y + 1, 1, 2); }
  for (const x of [142, 360, 452]) R('#4a4a34', x, 62, 2, 32);
  // the roof's edge of palm leaves, and the posts that carry it
  R('#4c4430', 0, 30, 480, 9); for (let x = 0; x < 480; x += 3) { const h = 3 + (x * 13) % 7; R(['#6c6040', '#5a5036', '#807048'][(x / 3) % 3], x, 34, 3, h + 3); R('#3a3426', x + 2, 36, 1, h); }
  R(LINE, 0, 34, 480, 1); for (const x of [30, 300, 440]) pole(R, x, 34, 60, 7);
  // a woven screen on the left, with a canteen and a rolled mat
  R(LINE, 38, 44, 38, 50); for (let y = 45; y < 94; y += 4) for (let x = 39; x < 75; x += 6) { const o = (x / 6 + y / 4 | 0) % 2; R(o ? BAMBOO[1] : BAMBOO[2], x, y, 6, 3); R(o ? BAMBOO[0] : BAMBOO[1], x, y, 5, 1); }
  R('#5c4c38', 57, 44, 1, 14); E(LINE, 57, 66, 9, 9); E('#5e6848', 57, 66, 8, 8); E('#7c865c', 59, 64, 5, 5); E('#5e6848', 58, 66, 4, 4); R(LINE, 54, 55, 7, 4); R('#94948c', 55, 56, 5, 2);
  // rough planks
  paintTable(p, { wood: PLANK, near: (x, y) => (Math.hypot((x - 300) / 2.1, y - 96) < 72 ? 0 : Math.hypot((x - 300) / 2.1, y - 96) < 120 ? 1 : 2), edge: BAMBOO[1], seed: 7, board: 48 });
  // a tin cup, a compass, a pair of field glasses, papers held down by a stone
  E(LINE, 48, 152, 13, 6); E('#34302c', 48, 151, 11, 4); R(LINE, 37, 132, 22, 19); R('#8c9488', 38, 133, 20, 17); R('#b4bcac', 50, 133, 5, 17); R('#64706a', 38, 133, 4, 17); E(LINE, 48, 133, 11, 4.4); E('#b4bcac', 48, 133, 10, 3.6); E('#5c4830', 48, 133.6, 8, 2.6); R(LINE, 30, 137, 8, 9); R('#8c9488', 31, 138, 7, 7); R(PLANK[2], 33, 140, 5, 3);
  E(LINE, 58, 205, 17, 12); E('#a08848', 58, 204, 16, 11); E('#c8b068', 59, 203, 14, 9); E('#dcd4b8', 58, 204, 12, 7.6); for (const [x, y] of [[58, 198], [58, 209], [48, 204], [67, 204]]) R('#4a4440', x, y, 1, 2); P('#a83c30', [[57, 204], [62, 199], [60, 205]]); P('#3c4048', [[57, 203], [54, 209], [60, 205]]);
  P(LINE, [[400, 178], [452, 172], [462, 214], [408, 221]]); P('#c4b890', [[401, 179], [451, 173], [461, 213], [409, 220]]); for (let i = 0; i < 9; i++) for (let k = 0; k < 36 - (i * 13) % 15; k++) R('#7c7258', 408 + k + i * 0.9, 184 + i * 4 - Math.round(k * 0.12)); E(LINE, 448, 184, 9, 7); E('#6c6c64', 448, 183, 8, 6); E('#8c8c80', 450, 181, 5, 3);
  for (const y of [120, 126]) { R(LINE, 402, y + 4, 56, 9); R('#b0a47c', 403, y + 5, 54, 7); R('#d0c498', 403, y + 5, 54, 2); R('#7c7050', 403, y + 10, 54, 2); E(LINE, 458, y + 8, 3, 4.6); E('#8c8060', 458, y + 8, 2, 3.4); } R('#8c4034', 426, 124, 4, 15);
}

// ---------- the carved wooden models ---------- 36 x 38, on the block's top at about y 28
const tricolor = (R, x, y) => { R(LINE, x - 2, y - 1, 3, 27 - y + 2); R('#a8884c', x - 1, y, 1, 27 - y); R(LINE, x, y - 1, 14, 10); R('#3c5488', x + 1, y, 4, 8); R('#dcd6c8', x + 5, y, 4, 8); R('#a84040', x + 9, y, 4, 8); };
const MODELS = {
  // a speaker's stand with a microphone
  free({ R, P }) {
    P(LINE, [[5, 13], [22, 13], [20, 29], [7, 29]]); P('#9c3c34', [[6, 14], [21, 14], [19, 28], [8, 28]]); P('#c05c48', [[6, 14], [10, 14], [11, 28], [8, 28]]); P('#702c2c', [[17, 14], [21, 14], [19, 28], [16, 28]]); R(LINE, 3, 10, 21, 4); R('#b08858', 4, 11, 19, 2); R('#d0a870', 4, 11, 19, 1);
    R(LINE, 12, 3, 3, 8); R('#8c9494', 13, 4, 1, 7); R(LINE, 10, 0, 7, 6); R('#a8b0b0', 11, 1, 5, 4); R('#dce0d8', 11, 1, 2, 2); R('#5c6468', 14, 3, 2, 2); R('#e8dcb8', 6, 8, 5, 3); R('#e8dcb8', 17, 9, 5, 2);
  },
  // a gray troop ship
  ship({ R, P }) {
    tricolor(R, 21, 1); P(LINE, [[-1, 19], [31, 17], [27, 29], [4, 29]]); P('#74828a', [[1, 20], [29, 18], [26, 28], [5, 28]]); P('#98a6aa', [[1, 20], [29, 18], [29, 20], [2, 22]]); P('#6c3a34', [[4, 26], [27, 26], [26, 28], [5, 28]]); for (const x of [7, 12, 17, 22]) R('#2c3440', x, 23, 2, 1);
    R(LINE, 5, 12, 16, 8); R('#a4aeac', 6, 13, 14, 6); R('#c8ccc0', 6, 13, 14, 1); for (const x of [8, 12, 16]) R('#3c4854', x, 15, 2, 2); R(LINE, 9, 4, 7, 9); R('#94603c', 10, 5, 5, 8); R('#2c2a30', 10, 5, 5, 2); R('#b87c50', 10, 7, 1, 5);
  },
  // a low fort of earth and sandbags
  fort({ R, P }) {
    tricolor(R, 15, 0); P(LINE, [[-1, 29], [3, 17], [25, 17], [30, 29]]); P('#84745a', [[1, 28], [4, 18], [24, 18], [28, 28]]); P('#a49474', [[1, 28], [4, 18], [9, 18], [8, 28]]); P('#645644', [[21, 18], [24, 18], [28, 28], [22, 28]]);
    R(LINE, 7, 13, 15, 6); R('#94846a', 8, 14, 13, 4); R('#b4a484', 8, 14, 13, 1); R('#1c1820', 8, 21, 13, 3); R('#5c4e40', 8, 24, 13, 1); for (let x = 1; x < 28; x += 6) { R(LINE, x - 1, 25, 7, 5); R('#a89468', x, 26, 5, 3); R('#c8b484', x, 26, 4, 1); }
  },
  // a striped post with a bar across the road
  line({ R }) {
    R(LINE, 3, 6, 6, 23); for (let i = 0; i < 7; i++) { R(i % 2 ? '#dcd6c4' : '#a84038', 4, 7 + i * 3, 4, 3); R(i % 2 ? '#a8a498' : '#743034', 7, 7 + i * 3, 1, 3); } R(LINE, 7, 12, 25, 6); for (let i = 0; i < 6; i++) { R(i % 2 ? '#dcd6c4' : '#a84038', 8 + i * 4, 13, Math.min(4, 31 - 8 - i * 4), 4); R(i % 2 ? '#a8a498' : '#743034', 8 + i * 4, 16, Math.min(4, 31 - 8 - i * 4), 1); }
    R(LINE, 22, 17, 5, 12); R('#7c6248', 23, 18, 3, 10); R('#9c8060', 23, 18, 1, 10); R(LINE, 2, 3, 8, 4); R('#8c8c84', 3, 4, 6, 2);
  },
};
// he nods but never smiles: this is a war
const GIAP = { skin: '#c89068', hair: '#241c22', coat: '#6c704c', light: 1, thin: 1, head: 'pith', hat: '#747850', wear: 'field', pin: '#a08a50' };
const RED = ['#5a2c2c', '#a4584a', '#ecb090', '#ffe0c0'], VIOLET = ['#3c2c4c', '#80648c', '#ccb0d8', '#f0e0fa'], GOLD = ['#6a5428', '#d0a850', '#f0dca0', '#fff0c0'];

export const SCENE = {
  kind: 'place', title: 'A Country Cut in Two',
  goal: 'Vietnam, 1945 to 1954. General Giap tells how his country was split.',
  ask: d => `General Giap's war map. ${d.name}: where?`,
  nudge: 'Push it to one of the four labels first, with the arrow keys.',
  map: VIETNAM, weights: false,
  room: { key: 'vietnam1954', paint: room }, man: { key: 'giap54', at: [198, 34], paint: (p, mood) => person(p, mood === 'glad' ? 'calm' : mood, GIAP) },
  hand: [240, 112], startAt: [152, 222], reach: [16, 456, 126, 228],
  spots: [
    { name: 'Hanoi', sub: 'northern city', plate: true, tags: false, zone: 'north', col: RED, box: [230, 94, 146, 56], label: [330, 126], slots: [[262, 138]] },
    { name: 'Saigon', sub: 'southern city', plate: true, tags: false, zone: 'south', col: VIOLET, box: [212, 188, 164, 46], label: [334, 202], slots: [[240, 215]] },
    { name: 'Dien Bien Phu', sub: 'by Laos', plate: true, tags: false, zone: 'hills', col: RED, box: [98, 94, 130, 56], label: [152, 126], slots: [[207, 137]] },
    { name: 'The middle', plate: true, tags: false, zone: 'middle', col: GOLD, box: [98, 152, 278, 34], label: [312, 170], slots: [[243, 171]] },
  ],
  pieces: {
    free: { name: 'Independence, 1945', wash: [['north', RED]], paint: MODELS.free },
    ship: { name: 'The French return', wash: [['south', VIOLET]], paint: MODELS.ship },
    fort: { name: 'The big battle, 1954', wash: [['hills', RED]], paint: MODELS.fort },
    line: { name: 'The border, 1954', wash: [['middle', GOLD]], paint: MODELS.line },
  },
  keepOrder: true,
  items: [
    { piece: 'free', spot: 0, clue: '"Our leader Ho Chi Minh declared Vietnam free, in the big northern city."', why: 'Hanoi, 1945. But France, the old ruler, wanted Vietnam back.' },
    { piece: 'ship', spot: 1, clue: '"With British help, France came back and took the big city in the south."', why: 'France held the towns. Giap\'s side won much of the countryside.' },
    { piece: 'fort', spot: 2, clue: '"France built a giant fort in the mountains near Laos. We captured it."', why: 'Losing Dien Bien Phu cost France the war. The north became independent.' },
    { piece: 'line', spot: 3, clue: '"We objected, but powerful countries split us. They cut halfway down."', why: 'A communist north, and a separate south. The promised vote never came.' },
  ],
  end: 'Next came war with the United States, until 1975.',
  learn: ['Millions of Vietnamese were killed or hurt. Nearly 60,000 Americans died.\nIn 1975 the communists united Vietnam.'],
};

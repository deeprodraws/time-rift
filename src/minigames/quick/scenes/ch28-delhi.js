// Chapter 28, Delhi: the planning office of free India. Every fact is from D's textbook (Stearns, 8th ed., 28.2.3), noted beside it.
// The Planning Clerk checks reports against the record book before they go into the files.
import { sh, rng } from '../../../fight/paint.js';
import { wear, hair, deskLamp } from './stamp-wear.js';

// ---------- a high government office on a hot, dusty afternoon ----------
function office(p) {
  const { R, P, E } = p, rnd = rng(28), wall = '#b39a70', wood = '#5f3f30', D = '#1a1220';
  R(wall, 0, 0, 480, 150); R('#7f7a5c', 0, 106, 480, 40); R(sh(wall, 0.5), 0, 104, 480, 1); R(D, 0, 105, 480, 1);
  for (let i = 0; i < 24; i++) R(sh(wall, -0.18), rnd() * 480, 40 + rnd() * 60, 5 + rnd() * 16, 1);
  // two tall arched windows with open shutters: the round parliament house behind trees
  const view = (x0, w) => {
    const c = p.c; c.save(); c.beginPath(); c.rect(x0, 30, w, 114); c.clip();
    [['#a8b4b0', 30, 22], ['#c4c0a4', 52, 14], ['#dcc690', 66, 14], ['#e8cf94', 80, 14]].forEach(([k, y, h]) => R(k, 84, y, 150, h));
    R('#6e4438', 100, 74, 124, 32); R('#d09a70', 101, 75, 122, 30); R('#e8bc8c', 101, 75, 122, 2); R('#a8694e', 101, 80, 122, 2);   // the round house: a ring of columns
    for (let x = 104; x < 222; x += 7) { R('#5c3a38', x, 83, 4, 18); R('#e8bc8c', x + 4, 83, 1, 18); } P('#a8694e', [[190, 75], [223, 75], [223, 105], [206, 105]], 0.45); R('#a8694e', 98, 101, 128, 5);
    P('#8c5a48', [[132, 74], [192, 74], [184, 66], [140, 66]]); R('#d09a70', 142, 65, 40, 2); P('#d09a70', [[134, 73], [168, 73], [164, 67], [140, 67]]);
    R('#c0a468', 84, 106, 150, 38); R('#a88c58', 84, 118, 150, 1); R('#d8bc80', 84, 110, 150, 2); P('#d8c494', [[148, 106], [172, 106], [196, 144], [122, 144]]);
    [[96, 98, 15], [112, 103, 10], [218, 100, 14], [204, 105, 9]].forEach(([x, y, r]) => { R('#4a3430', x - 1, y, 3, 22); E('#2f4038', x, y, r, r * 0.8); E('#4f6a48', x - 2, y - 2, r - 3, r * 0.6); E('#78885a', x - 4, y - 4, r * 0.4, r * 0.28); });
    c.restore();
  };
  [[88, 58], [168, 58]].forEach(([x, w]) => {
    R(D, x - 5, 30, w + 10, 114); R(sh(wood, 0.3), x - 4, 30, w + 8, 114); R(sh(wood, 1), x - 4, 30, 1, 114); view(x, w); R(D, x, 30, 1, 114); R(D, x + w - 1, 30, 1, 114);
    R(wood, x, 56, w, 3); R(sh(wood, 0.7), x, 56, w, 1); R(wood, x + w / 2 - 1, 30, 3, 114); R(sh(wood, 0.7), x + w / 2 - 1, 30, 1, 114);
  });
  // a chart of the plan: bars that climb, and a map of railways would not fit, so just bars
  R(D, 366, 38, 48, 50); R('#d8c8a0', 367, 39, 46, 48); R('#6a5040', 372, 82, 36, 1); R('#6a5040', 372, 44, 1, 38); [[375, 9], [383, 15], [391, 22], [399, 32]].forEach(([x, h], i) => { R(['#5f7f78', '#b0683f', '#5f7f78', '#b0683f'][i], x, 82 - h, 6, h); R('#e8b880', x, 82 - h, 1, h); }); R('#a03a34', 389, 38, 2, 2);
  // shelves of files wrapped in red and white cloth
  R(D, 424, 30, 56, 114); R('#3c2a28', 426, 30, 54, 114); [50, 72, 94, 116, 138].forEach((y, j) => { R(sh(wood, 0.6), 426, y, 54, 3); R(D, 426, y + 3, 54, 1); for (let x = 429, i = 0; x < 472; x += 15, i++) { const n = 9 + (i * 3 + j * 5) % 6, c = (i + j) % 3 ? '#c4b48c' : '#a04a3c'; R(D, x - 1, y - n - 1, 15, n + 1); R(c, x, y - n, 13, n); R(sh(c, 0.6), x, y - n, 13, 1); R(sh(c, -0.8), x + 9, y - n + 1, 4, n - 1); R((i + j) % 3 ? '#a04a3c' : '#d8c8a0', x + 5, y - n, 2, n); } });
  // a typewriter and a telephone on the side table
  R(D, 358, 124, 66, 20); R('#7c523a', 359, 125, 64, 19); R('#a87450', 359, 125, 64, 2);
  R(D, 362, 101, 32, 24); R('#d8d0bc', 368, 96, 20, 9); R('#3f4650', 363, 105, 30, 6); R('#6d7884', 363, 105, 30, 1); R('#2c313c', 363, 111, 30, 13); for (let y = 0; y < 3; y++) for (let x = 0; x < 7; x++) R('#c8c0ac', 366 + x * 4, 113 + y * 4, 2, 2);
  P(D, [[400, 125], [420, 125], [416, 112], [404, 112]]); P('#3a3440', [[402, 124], [418, 124], [415, 113], [405, 113]]); E('#b8b0a4', 410, 118, 4, 4); E('#3a3440', 410, 118, 2, 2); R(D, 398, 107, 24, 5); R('#4a4452', 399, 107, 22, 3); R('#7c7688', 399, 107, 10, 1);
}

const K = '#3a2628', M = '#7d5c4a', L = '#ab8c66';
const works = ({ R, P }) => {          // a state steel works and a small shop, side by side
  R(K, 0, 53, 72, 1); P(K, [[2, 53], [2, 32], [12, 25], [12, 32], [22, 25], [22, 32], [32, 25], [32, 53]]); R(M, 4, 35, 26, 18); [6, 14, 22].forEach(x => R(L, x, 39, 5, 5)); [[6, 8], [24, 4]].forEach(([x, y]) => { R(K, x, y, 5, 28); R(M, x + 1, y + 4, 2, 22); }); P(L, [[8, 7], [14, 2], [20, 4], [12, 9]]);
  R(K, 42, 28, 28, 25); R(M, 44, 32, 24, 19); P(K, [[40, 34], [72, 34], [69, 27], [43, 27]]); for (let x = 44; x < 68; x += 8) P(L, [[x, 33], [x + 4, 33], [x + 4, 28], [x + 1, 28]]); R(L, 46, 38, 11, 9); R(K, 60, 38, 7, 15);
};
const coins = ({ R, P, E }) => {       // coins from two sides, one factory between them
  R(K, 0, 55, 72, 1); P(K, [[22, 55], [22, 30], [31, 23], [31, 30], [40, 23], [40, 30], [49, 23], [49, 55]]); R(M, 24, 33, 23, 21); [27, 33, 39].forEach(x => R(L, x, 36, 4, 4)); R(K, 32, 44, 7, 11); R(K, 25, 10, 5, 20); R(M, 26, 12, 2, 16);
  [9, 62].forEach((x, i) => { const s = i ? -1 : 1; E(K, x, 15, 9, 9); E(L, x, 15, 7.5, 7.5); E(M, x, 15, 5, 5); E(L, x, 15, 4, 4); R(K, x, 12, 1, 7); for (let y = 0; y < 3; y++) { E(K, x, 50 - y * 6, 8, 4); E(L, x, 49 - y * 6, 7, 3); } R(K, x + (s > 0 ? 3 : -6), 28, 5, 2); P(K, [[x + 8 * s, 25], [x + 8 * s, 33], [x + 12 * s, 29]]); });
};
const wheat = ({ R, P, E }) => {       // a tall full field beside a thin small one
  R(K, 0, 48, 72, 1); for (let i = 0; i < 6; i++) { const x = 5 + i * 6; R(K, x, 20 + i % 2 * 2, 1, 28); for (let q = 0; q < 5; q++) { E(M, x - 1, 14 + i % 2 * 2 + q * 3, 2, 2); E(L, x + 2, 13 + i % 2 * 2 + q * 3, 2, 2); } } R(K, 41, 8, 1, 47); [48, 56, 64].forEach(x => { R(K, x, 36, 1, 12); E(M, x, 34, 2, 3); });
  R(K, 8, 50, 25, 7); R(L, 10, 51, 21, 5); R(K, 18, 51, 2, 5); R(L, 47, 53, 16, 1);
};
const box = ({ R, P }) => {            // a ballot box, and a soldier's cap left outside on the ground
  R(K, 0, 54, 72, 1); R(K, 8, 27, 38, 27); R(M, 10, 31, 34, 21); R(L, 8, 27, 38, 2); R(K, 18, 28, 18, 2); P(K, [[19, 5], [34, 3], [36, 27], [21, 27]]); P(L, [[20, 6], [33, 4], [35, 27], [22, 27]]); R(M, 23, 11, 8, 1); R(M, 23, 15, 8, 1); R(K, 26, 19, 2, 2); R(K, 28, 21, 2, 1); R(K, 30, 17, 1, 3); R(L, 21, 37, 12, 9); R(K, 26, 40, 2, 4);
  P(K, [[51, 45], [53, 38], [60, 36], [68, 38], [70, 45]]); P(M, [[53, 44], [55, 39], [60, 38], [66, 39], [68, 44]]); R(K, 53, 45, 15, 5); R(L, 59, 46, 3, 3); P(K, [[50, 50], [65, 50], [62, 54], [50, 53]]);
};
const scale = ({ R, P }) => {          // a level balance over a law book
  R(K, 35, 6, 2, 34); R(K, 12, 11, 48, 2); R(K, 33, 4, 6, 5); [[14], [58]].forEach(([x]) => { P(M, [[x, 13], [x + 1, 13], [x + 9, 29], [x + 8, 29]]); P(M, [[x, 13], [x + 1, 13], [x - 7, 29], [x - 8, 29]]); P(K, [[x - 10, 29], [x + 11, 29], [x + 6, 35], [x - 5, 35]]); R(L, x - 7, 30, 13, 1); });
  P(K, [[14, 42], [58, 42], [62, 55], [10, 55]]); P(L, [[16, 43], [35, 43], [35, 52], [13, 52]]); P(L, [[37, 43], [56, 43], [59, 52], [37, 52]]); [46, 49].forEach(y => { R(M, 19, y, 13, 1); R(M, 40, y, 14, 1); });
};
const light = ({ R, P, E }) => {       // power lines reach a village house with a lit window
  R(K, 0, 52, 72, 1); [[10, 8], [34, 14]].forEach(([x, y]) => { R(K, x, y, 2, 52 - y); R(K, x - 6, y + 3, 14, 2); R(M, x - 5, y + 1, 1, 2); R(M, x + 6, y + 1, 1, 2); }); for (let x = 16; x < 50; x++) { const q = (x - 16) / 34; R(M, x, 10 + Math.round(q * 12 + 14 * q * (1 - q)), 1, 1); }
  P(K, [[42, 30], [72, 30], [64, 18], [50, 18]]); R(L, 45, 30, 25, 22); R(K, 45, 30, 1, 22); R(K, 69, 30, 1, 22); R(K, 60, 37, 7, 15); R(K, 48, 34, 9, 9); R('#e8c878', 49, 35, 7, 7); R(K, 52, 35, 1, 7); [[14, 46], [22, 49], [28, 45]].forEach(([x, y]) => R(M, x, y, 5, 1));
};

const PEOPLE = [
  { skin: '#a8744e', robe: '#cfc4a8', trim: '#8a7a60', body: wear('band'), hat: hair('white'), hatC: '#ddd6c4', hair: '#8f8a8c', old: 1, specs: true, palms: 1 },   // a senior official
  { skin: '#b98258', robe: '#7a3f4a', cloth: '#4f7f78', trim: '#d0a04c', body: wear('sari'), hat: hair('bun'), hair: '#221a22', slim: 1, palms: 1, short: 1 },      // an economist
  { skin: '#8f5e40', robe: '#b8aa8c', trim: '#6a5a48', body: wear('shirt'), hat: hair('turban'), hatC: '#c07a40', beard: 'thin', hair: '#2a2024', big: 1, wide: 1, palms: 1 },   // a farmer from the north
  { skin: '#b27c55', robe: '#59657a', trim: '#8f3f3a', body: wear('suit'), hat: hair('side'), hair: '#241c24', palms: 1 },                                         // a young engineer
];

export const SCENE = {
  kind: 'stamp',
  title: 'A plan for free India',
  goal: 'Help the Planning Clerk: does the report match the record?',
  count: 4,
  items: [
    { // 28.2.3: Nehru's "more moderate mix of state and private initiatives"
      book: 'Nehru, India\'s leader, uses state plans and private business.', pic: works,
      good: 'Private business has a place in our plan.', bad: 'Private business is not allowed in India.',
      why: 'Nehru mixed the two: the state led some work, and private owners built too.' },
    { // 28.2.3: "encouraged foreign investment from countries in both of the rival blocs in the Cold War"
      book: 'India takes money from both rivals: the U.S. side and the Soviet side.', pic: coins,
      good: 'Both sides may invest in India.', bad: 'Only the Soviet side may invest here.',
      why: 'In the Cold War the two sides were rivals. India welcomed money from both.' },
    { // 28.2.3: the Green Revolution "greatly favored cultivators with the resources to invest in new seeds and fertilizers"; the gap between rich and poor grew
      book: 'New seeds grow more food, but only some farmers can pay for them.', pic: wheat,
      good: 'The new seeds help richer farmers most.', bad: 'The new seeds help all farmers equally.',
      why: 'This was the Green Revolution: more food, but a wider gap in the villages.' },
    { // 28.2.3: "the Indians have managed to preserve civilian rule"; the military defended secular democracy; free elections
      book: 'India holds free elections. The army does not rule.', pic: box,
      good: 'Voters choose who leads India.', bad: 'Army generals choose who leads India.',
      why: 'Many new nations fell to army rule. India kept its elected leaders.' },
    { // 28.2.3: "India also took the huge step of abolishing the traditional caste system, though its remnants would continue"
      book: 'Caste ranked people by birth. Free India has ended it by law.', pic: scale,
      good: 'The law no longer ranks us by birth.', bad: 'The law still ranks us by birth.',
      why: 'The law ended caste, but parts of it lived on in daily life.' },
    { // 28.2.3: industrial and agrarian growth generated revenue for literacy, village development, village electrification
      book: 'Farms and factories earn money. It pays for power in villages.', pic: light,
      good: 'Growth can bring light to villages.', bad: 'Growth pays only for big cities.',
      why: 'Growth paid for village power, and for teaching people to read.' },
  ],
  learn: ['India grew and stayed free, but as many as half its people gained little.'],     // 28.2.3: "as much as 50 percent of India's people have gained little"
  end: 'The reports are filed. The plan can move ahead.',
  scene: {
    key: 'delhi28', back: office, people: PEOPLE, lamp: deskLamp('#a8843c'),
    desk: '#7a4a30', cover: '#8a3a34', sleeve: '#d0c6ae', cuff: '#9a8f7c', seal: '#7a5238', ink: '#3f4a8a', word: 'FILED', yes: 'File it', no: 'Return it',
  },
};

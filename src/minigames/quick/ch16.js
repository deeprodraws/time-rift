import { SCENE as malacca } from './scenes/ch16-malacca.js';
// Quick moments of chapter 16. Every fact is from D's textbook (Stearns, 8th ed., ch 16), section noted beside it.
import { sh, rng } from '../../fight/paint.js';

// ---------- the exam hall in Beijing at night, seen from behind the examiner's desk ----------
// Through the door: the walled exam compound with its rows of small cubicles and a watchtower (16.3.1 and figure 16.4).
function hall(p) {
  const { R, P } = p, rnd = rng(16), wall = '#7d6350', red = '#7a2e2a', wood = '#4a2c28';
  R(wall, 0, 0, 480, 150); R(sh(wall, -0.5), 0, 112, 480, 2); R('#5a4240', 0, 114, 480, 30); R(sh(wall, 0.4), 0, 111, 480, 1);
  for (let i = 0; i < 26; i++) R(sh(wall, -0.25), rnd() * 480, 44 + rnd() * 62, 6 + rnd() * 16, 1);
  // the doorway and the night outside
  R('#2c3a5c', 88, 30, 128, 114); R('#38486c', 88, 62, 128, 20); R('#46587a', 88, 74, 128, 12);
  [[104, 48], [121, 57], [196, 46], [186, 60], [150, 44]].forEach(([x, y]) => R('#b9c4d8', x, y));
  R('#1c2238', 158, 52, 24, 40); P('#1c2238', [[150, 53], [190, 53], [178, 44], [162, 44]]); R('#33405e', 150, 52, 30, 1); R('#e8a850', 164, 59, 4, 5); R('#e8a850', 172, 59, 4, 5); R('#101426', 156, 70, 28, 2);  // the watchtower
  [[84, 6, 9], [94, 8, 12], [107, 11, 16]].forEach(([y, h, w], k) => {
    R('#4e5e80', 88, y, 128, 2); R('#232a44', 88, y + 2, 128, h);
    for (let x = 90 + k; x < 214; x += w) { R('#12162a', x + 1, y + 3, w - 3, h - 2); if ((x * 7 + k) % 5 < 2) { R('#c87c38', x + 2, y + 4, w - 5, h - 4); R('#3a2030', x + (w >> 1), y + h - 3, 2, 4); } }
  });
  R('#2a3350', 88, 119, 128, 25); P('#3c4868', [[128, 119], [150, 119], [170, 144], [96, 144]]);
  // the door frame and two red pillars
  R(wood, 86, 30, 5, 114); R(wood, 213, 30, 5, 114); R(sh(wood, 0.6), 86, 30, 1, 114); R(wood, 86, 30, 132, 9); R(sh(wood, 0.6), 86, 39, 132, 1);
  for (let x = 92; x < 212; x += 10) { R(sh(wood, 0.5), x, 40, 1, 7); } R(wood, 90, 47, 124, 2);
  [66, 218].forEach(x => { R('#1a0f18', x - 1, 0, 21, 144); R(red, x, 0, 19, 144); R(sh(red, 0.7), x + 1, 0, 3, 144); R(sh(red, 0.25), x + 4, 0, 3, 144); R(sh(red, -0.8), x + 12, 0, 4, 144); R(sh(red, -1.6), x + 16, 0, 3, 144); });
  // the wall on the right: a paper window and a shelf of finished exams
  R('#1a0f18', 356, 38, 60, 60); R(wood, 357, 39, 58, 58); R('#6d7590', 360, 42, 52, 52); R('#7e86a0', 360, 42, 52, 16);
  for (let x = 368; x < 412; x += 9) R(wood, x, 42, 2, 52); for (let y = 51; y < 94; y += 11) R(wood, 360, y, 52, 2);
  R('#1a0f18', 426, 36, 54, 108); R('#3c2424', 428, 38, 52, 106);
  [58, 80, 102, 124].forEach((y, j) => { R(sh(wood, 0.8), 428, y, 52, 3); R('#1a0f18', 428, y + 3, 52, 2); for (let x = 431, i = 0; x < 474; x += 14, i++) { const n = 3 + (i * 5 + j * 3) % 4; for (let q = 0; q < n; q++) { R(q % 2 ? '#b9a27c' : '#d4bf94', x + (q % 3 === 1 ? 1 : 0), y - 2 - q * 2, 11, 2); } } });
}

// ---------- ink pictures for the left page (72 x 58), like a printed book ----------
const K = '#3a2628', M = '#7d5c4a', L = '#ab8c66';
const plow = ({ R, P, E }) => {        // a farmer in a straw hat, and the walls he will win
  R(L, 0, 50, 72, 1); for (let x = 2; x < 70; x += 9) R(M, x, 53 + x % 3, 5, 1);
  R(K, 40, 30, 32, 1); R(L, 41, 31, 31, 19); for (let x = 40; x < 72; x += 6) R(K, x, 27, 4, 3); P(K, [[46, 21], [70, 21], [64, 14], [52, 14]]); R(M, 50, 22, 16, 6); R(K, 54, 40, 8, 10);
  P(K, [[6, 22], [28, 22], [17, 14]]); R(L, 13, 22, 9, 7); R(K, 15, 25, 1, 1); R(K, 19, 25, 1, 1); P(M, [[10, 30], [25, 30], [27, 42], [8, 42]]); R(K, 10, 30, 15, 1); R(K, 17, 31, 1, 11); R(K, 11, 42, 4, 8); R(K, 20, 42, 4, 8); R(K, 31, 18, 1, 32); R(K, 27, 16, 5, 2); R(M, 25, 32, 6, 2);
};
const junk = ({ R, P }) => {           // a great ship and two more behind it
  P(K, [[8, 40], [62, 40], [66, 33], [58, 50], [15, 50]]); P(M, [[13, 42], [58, 42], [55, 47], [17, 47]]); R(K, 6, 36, 10, 5); R(K, 56, 34, 10, 6);
  [[20, 12, 13], [36, 5, 16], [53, 15, 10]].forEach(([x, y, w]) => { R(K, x, y - 3, 1, 43 - y); P(L, [[x - w / 2, y + 2], [x + w / 2, y], [x + w / 2 + 1, 34], [x - w / 2 - 1, 34]]); for (let q = y + 5; q < 35; q += 5) R(K, x - w / 2, q, w + 1, 1); });
  for (let y = 0; y < 3; y++) for (let x = y * 5; x < 70; x += 14) { R(M, x, 52 + y * 2, 7, 1); }
};
const maize = ({ R, P, E }) => {       // a maize plant and sweet potatoes in the ground
  R(K, 24, 8, 2, 36); [[24, 18, -1], [26, 14, 1], [24, 30, -1], [26, 26, 1]].forEach(([x, y, s]) => { P(M, [[x, y], [x + s * 12, y - 7], [x + s * 18, y + 4], [x + s * 11, y - 3], [x, y + 4]]); });
  P(L, [[28, 18], [33, 14], [36, 18], [35, 31], [30, 33], [28, 28]]); for (let y = 18; y < 31; y += 2) R(K, 29 + y % 4 / 2, y, 5, 1); P(K, [[22, 8], [28, 8], [25, 1]]);
  R(K, 0, 44, 72, 1); P(M, [[42, 44], [48, 34], [54, 44]]); P(M, [[50, 44], [58, 32], [64, 44]]); R(K, 53, 36, 1, 8);
  E(K, 48, 51, 7, 4); E(L, 47, 50, 6, 3); E(K, 62, 50, 6, 4); E(L, 61, 49, 5, 3); for (let x = 3; x < 40; x += 8) R(L, x, 50 + x % 5, 4, 1);
};
const hat = ({ R, P, E }) => {         // a high official's seat with his winged cap above it
  R(K, 8, 15, 20, 3); R(K, 44, 15, 20, 3); P(K, [[24, 22], [48, 22], [48, 13], [45, 12], [43, 5], [29, 5], [27, 12], [24, 13]]); R(L, 34, 14, 4, 4); R(L, 28, 11, 14, 1);
  R(K, 16, 32, 40, 3); R(M, 18, 35, 36, 3); R(K, 18, 38, 3, 16); R(K, 51, 38, 3, 16); R(K, 14, 53, 44, 2); P(L, [[24, 31], [48, 31], [46, 27], [26, 27]]); R(M, 21, 44, 30, 1);
};
const port = ({ R, P }) => {           // two harbor gates on the shore, a foreign ship between them
  R(M, 0, 40, 72, 1); [[2, 0], [50, 0]].forEach(([x]) => { R(L, x, 24, 20, 16); R(K, x, 24, 20, 1); R(K, x + 7, 30, 6, 10); P(K, [[x - 2, 24], [x + 22, 24], [x + 16, 17], [x + 4, 17]]); });
  P(K, [[26, 42], [46, 42], [43, 49], [29, 49]]); R(K, 35, 10, 1, 32); P(L, [[29, 16], [43, 16], [42, 27], [30, 27]]); P(L, [[28, 29], [45, 29], [43, 38], [29, 38]]); R(K, 29, 16, 14, 1); R(K, 28, 29, 17, 1); R(K, 36, 8, 7, 3); for (let x = 2; x < 68; x += 13) R(M, x, 52 + x % 4, 8, 1);
};
const chair = ({ R, P }) => {          // a closed sedan chair on two poles, one bearer at each end
  R(K, 2, 34, 68, 2); R(L, 25, 17, 22, 29); R(K, 25, 17, 1, 29); R(K, 46, 17, 1, 29); R(K, 25, 45, 22, 2); P(K, [[21, 17], [51, 17], [42, 9], [30, 9]]); R(K, 35, 6, 2, 3); R(M, 30, 22, 12, 10); R(K, 30, 22, 12, 1); R(K, 35, 22, 1, 10);
  [9, 61].forEach(x => { P(K, [[x - 6, 23], [x + 7, 23], [x + 1, 18], [x, 18]]); R(L, x - 2, 23, 5, 5); R(M, x - 4, 28, 9, 13); R(K, x - 4, 28, 1, 13); R(K, x - 3, 41, 3, 10); R(K, x + 2, 41, 3, 10); }); R(M, 0, 52, 72, 1);
};

const PEOPLE = [
  { skin: '#d9a477', robe: '#4c6178', trim: '#26303f', hat: 'square' },                                   // young, blue-grey
  { skin: '#cf9566', robe: '#6d5a3a', trim: '#3a2c26', hat: 'soft', beard: 'goatee', wide: 1 },           // brown robe
  { skin: '#deb088', robe: '#8d8878', trim: '#3c3f4c', hat: 'knot', hatC: '#46546c', beard: 'thin' },      // pale robe, own hair
  { skin: '#cc976c', robe: '#4f6650', trim: '#28332e', hat: 'square', beard: 'long', beardC: '#a8a2a4', old: 1 },   // an old man still trying
];

export const QUICK = {
  exam: {
    kind: 'stamp',
    title: 'The Ming exam',
    goal: 'Help the Chief Examiner: does the paper agree with the book?',
    count: 4,
    items: [
      { // 16.3.1: the peasant leader who expelled the Mongols became the Hongwu emperor, first of the Ming rulers
        book: 'Hongwu was a peasant. He drove out the Mongols and became emperor.', pic: plow,
        good: 'The emperor Hongwu was born a peasant.', bad: 'The emperor Hongwu was born a prince.',
        why: 'Hongwu was a peasant who drove out the Mongols and began the Ming.' },
      { // 16.4: "Between 1405 and 1433, the admiral Zheng He ... led seven major expeditions overseas"
        book: 'Admiral Zheng He led seven great voyages from 1405 to 1433.', pic: junk,
        good: 'Zheng He crossed the sea many times.', bad: 'Zheng He went to sea only once.',
        why: 'Admiral Zheng He led seven great voyages overseas.' },
      { // 16.3: maize, sweet potatoes and peanuts grew on poorer soil without irrigation, and fed a growing population
        book: 'Corn and sweet potatoes from the Americas grow even in poor soil.', pic: maize,
        good: 'Poor soil can still grow corn from the Americas.', bad: 'Corn from the Americas needs the richest soil.',
        why: 'New crops grew in poor soil, so China could feed many more people.' },
      { // 16.3.1: those who passed the imperial exams were eligible for the highest posts in the realm
        book: 'Pass the top exam, and you can get the highest jobs in China.', pic: hat,
        good: 'Passing the top exam can lead to a high office.', bad: 'Passing the top exam leads only to low jobs.',
        why: 'The people who passed the top exam could get the highest jobs in China.' },
      { // 16.3: Macao and Canton, the only two places where Europeans were officially allowed to do business in Ming China
        book: 'Europeans may trade at only two ports: Macao and Canton.', pic: port,
        good: 'Most of our ports are closed to Europeans.', bad: 'Europeans may trade at every port in China.',
        why: 'Ming China let Europeans trade only at Macao and Canton.' },
      { // 16.3.1: scholar-gentry households with members in government service were exempted from land taxes
        book: 'Families with a member in government pay no land tax.', pic: chair,
        good: 'An official\'s family is free from land tax.', bad: 'An official\'s family pays extra land tax.',
        why: 'Families with a member in government paid no land tax.' },
    ],
    learn: ['In Ming China, exams were the way to the highest government jobs.'],
    end: 'They passed! Now they are officials of the Ming.',
    scene: {
      key: 'ming', back: hall, people: PEOPLE, reward: { robe: '#8e2a2c', trim: '#c79a4a', hat: 'official', hatC: '#221c28', badge: true },
      desk: '#6a3a2a', cover: '#2f3f58', sleeve: '#34405e', cuff: '#b9ad98', seal: '#6f8a78', ink: '#a8242a', word: 'PASS', yes: 'Stamp it', no: 'Send it back',
    },
  },
};
if (malacca) QUICK.malacca = malacca;

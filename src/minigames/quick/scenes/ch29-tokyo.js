// Chapter 29, Tokyo, 1950: a reform office in the occupation years. Every fact is from D's textbook (Stearns, 8th ed., 29.1.1), noted beside it.
// The Reform Office Clerk checks notices about the new laws before they are pinned up for everyone.
import { sh, rng } from '../../../fight/paint.js';
import { wear, hair, deskLamp } from './stamp-wear.js';

// ---------- a plain office on a rainy evening, the city being built again outside ----------
function office(p) {
  const { R, P, E } = p, rnd = rng(29), wall = '#8d958c', wood = '#6a5246', D = '#141420';
  R(wall, 0, 0, 480, 150); R(sh(wood, 0.1), 0, 104, 480, 42); R(sh(wood, 0.9), 0, 104, 480, 1); R(D, 0, 103, 480, 1); for (let x = 6; x < 480; x += 18) { R(sh(wood, -0.9), x, 106, 1, 38); R(sh(wood, 0.45), x + 1, 106, 1, 38); }
  for (let i = 0; i < 18; i++) R(sh(wall, -0.2), rnd() * 480, 40 + rnd() * 58, 5 + rnd() * 14, 1);
  // one wide window
  [['#4a5870', 30, 16], ['#5c6c84', 46, 14], ['#74849a', 60, 14], ['#909cac', 74, 14]].forEach(([c, y, h]) => R(c, 82, y, 152, h));
  [[84, 78, 20], [106, 72, 16], [140, 76, 26], [196, 74, 18], [216, 79, 18]].forEach(([x, y, w]) => { R('#5a687e', x, y, w, 40); for (let q = x + 3; q < x + w - 3; q += 6) R('#74849a', q, y + 5, 2, 3); });
  // a new building in its scaffold, with a crane
  R('#38445a', 166, 60, 30, 60); R('#7c8896', 168, 74, 26, 46); for (let y = 74; y < 118; y += 11) { R('#38445a', 164, y, 34, 2); R('#a8b0b4', 164, y, 34, 1); for (let x = 171; x < 192; x += 8) R('#2c364c', x, y + 4, 4, 5); } for (let x = 164; x < 199; x += 8) R('#c0a47c', x, 58, 1, 62); R('#c0a47c', 162, 66, 38, 1); R('#c0a47c', 162, 87, 38, 1);
  R('#2c364c', 150, 42, 3, 74); R('#2c364c', 136, 46, 56, 2); P('#2c364c', [[151, 40], [153, 40], [188, 46], [186, 46]]); R('#2c364c', 186, 48, 1, 10); R('#2c364c', 184, 58, 5, 3); R('#2c364c', 137, 48, 7, 5);
  // low houses with tiled roofs, some windows already lit
  const home = (x, y, w, h, lit) => { P(D, [[x - 5, y + 1], [x + w + 5, y + 1], [x + w - 1, y - 10], [x + 1, y - 10]]); P('#4c566a', [[x - 3, y], [x + w + 3, y], [x + w - 2, y - 9], [x + 2, y - 9]]); R('#74809a', x + 2, y - 9, w - 4, 1); for (let q = x; q < x + w; q += 4) R('#39435a', q, y - 7, 1, 7); R(D, x - 1, y, w + 2, h + 1); R('#6a5a54', x, y, w, h); R('#83706a', x, y + 1, 1, h); for (let q = x + 4; q < x + w - 6; q += 11) { const on = lit; R(D, q - 1, y + 3, 9, 8); R(on ? '#eab864' : '#4a5468', q, y + 4, 7, 6); R(D, q + 3, y + 4, 1, 6); } };
  home(90, 106, 32, 14, 1); home(130, 109, 28, 14, 0); home(200, 107, 34, 14, 1); home(82, 126, 40, 18, 0); home(130, 129, 44, 16, 1); home(184, 127, 48, 18, 1);
  for (let i = 0; i < 70; i++) { const x = 84 + rnd() * 146, y = 34 + rnd() * 100; R('#a4b2c0', x, y, 1, 4); }   // rain
  [82, 119, 156, 193, 230].forEach(x => { R(D, x - 1, 30, 6, 114); R(wood, x, 30, 4, 114); R(sh(wood, 0.8), x, 30, 1, 114); }); R(D, 82, 63, 152, 4); R(wood, 82, 64, 152, 2); R(D, 78, 30, 4, 114); R(D, 235, 30, 1, 114);
  // notice board, clock
  R(D, 364, 38, 66, 52); R('#6a4e3c', 365, 39, 64, 50); R('#a88a64', 368, 42, 58, 44); [[371, 45, 16, 22], [390, 44, 15, 17], [408, 46, 15, 24], [373, 70, 20, 13], [397, 65, 9, 17], [410, 73, 13, 10]].forEach(([x, y, w, h], i) => { R('#6d5644', x + 1, y + 1, w, h); R(i % 3 === 1 ? '#c8d0c0' : '#dcd4bc', x, y, w, h); for (let q = y + 4; q < y + h - 2; q += 3) R('#75706c', x + 2, q, w - 5 - (q * 5) % 5, 1); R('#b04438', x + (w >> 1), y, 2, 2); });
  E(D, 455, 54, 14, 14); E('#6a5246', 455, 54, 13, 13); E('#d8d4c4', 455, 54, 10, 10); R(D, 455, 47, 1, 8); R(D, 455, 54, 6, 1);
  // steel cabinet and a telephone
  R(D, 433, 78, 47, 66); R('#66747a', 434, 79, 46, 65); R('#93a0a0', 434, 79, 46, 2); R('#93a0a0', 434, 79, 1, 65); [100, 122].forEach(y => { R(D, 434, y, 46, 1); R('#7f8d90', 434, y + 1, 46, 1); }); [89, 111, 133].forEach(y => { R(D, 449, y - 2, 17, 5); R('#c8c4b0', 450, y - 1, 15, 3); R('#3c464c', 453, y + 5, 9, 2); });
  R(D, 366, 118, 60, 26); R('#7a5c48', 367, 119, 58, 25); R('#a07c5c', 367, 119, 58, 2);
  P(D, [[372, 119], [396, 119], [391, 104], [377, 104]]); P('#2e2c38', [[374, 118], [394, 118], [390, 105], [378, 105]]); E('#b4b0a8', 384, 112, 5, 5); E('#2e2c38', 384, 112, 2, 2); R(D, 369, 98, 30, 6); R('#454252', 370, 98, 28, 4); R('#7c788a', 370, 98, 13, 1);
  [0, 1, 2, 3].forEach(i => { R(D, 403, 114 - i * 4, 20, 5); R(['#c8bc98', '#8a9a94', '#c8bc98', '#b0806a'][i], 404 + i % 2, 115 - i * 4, 18, 3); });
}

const K = '#3a2628', M = '#7d5c4a', L = '#ab8c66';
const fields = ({ R, P }) => {         // one big holding cut into small plots, a small house on it
  P(K, [[2, 24], [70, 24], [70, 56], [2, 56]]); [[4, 26], [27, 26], [50, 26], [4, 42], [27, 42], [50, 42]].forEach(([x, y], i) => { const w = i % 3 === 2 ? 18 : 21; R(i % 2 ? L : M, x, y, w, i < 3 ? 14 : 12); for (let q = x + 2; q < x + w - 1; q += 4) for (let r = y + 3; r < y + 11; r += 4) { R(K, q, r, 1, 2); } });
  P(K, [[23, 12], [49, 12], [44, 4], [28, 4]]); R(L, 27, 12, 18, 10); R(K, 27, 12, 1, 10); R(K, 44, 12, 1, 10); R(K, 33, 14, 6, 8); R(K, 25, 22, 22, 2);
};
const vote = ({ R, P, E }) => {        // a woman by a ballot box
  R(K, 0, 55, 72, 1); E(K, 20, 12, 7, 7); R(L, 16, 11, 9, 9); R(K, 15, 8, 10, 4); E(K, 14, 16, 3, 4); P(K, [[13, 21], [27, 21], [32, 55], [8, 55]]); P(M, [[15, 23], [26, 23], [30, 53], [11, 53]]); P(L, [[17, 21], [24, 21], [20, 29]]); P(K, [[24, 24], [42, 30], [42, 34], [24, 32]]); R(L, 40, 23, 9, 12); R(K, 40, 23, 9, 1); R(M, 42, 26, 5, 1); R(M, 42, 29, 5, 1);
  R(K, 38, 35, 28, 20); R(M, 40, 38, 24, 15); R(L, 38, 35, 28, 1); R(K, 44, 36, 14, 1);
};
const diet = ({ R, P }) => {           // the parliament house, tall, and a small empty throne below
  R(K, 0, 45, 72, 2); R(K, 6, 26, 60, 19); R(L, 8, 28, 56, 17); R(K, 27, 14, 18, 31); R(L, 29, 16, 14, 29); P(K, [[26, 14], [46, 14], [42, 8], [40, 8], [36, 2], [32, 8], [30, 8]]); for (let x = 11; x < 62; x += 6) if (x < 25 || x > 45) { R(M, x, 31, 3, 11); } [31, 35, 39].forEach(x => R(K, x, 25, 2, 20)); R(M, 29, 21, 14, 2); [48, 51, 54].forEach((y, i) => R(M, 22 - i * 4, y, 28 + i * 8, 1));
};
const pair = ({ R, P, E }) => {        // a wife and a husband on the same level
  R(K, 4, 51, 64, 4); R(L, 6, 52, 60, 1); const one = (x, w) => { E(K, x, 14, 7, 7); R(L, x - 4, 12, 9, 9); R(K, x - 5, 9, 10, 4); if (w) { E(K, x, 6, 4, 3); } R(L, x - 2, 20, 5, 4); P(K, [[x - 10, 23], [x + 11, 23], [x + 12, 51], [x - 11, 51]]); P(M, [[x - 8, 25], [x + 9, 25], [x + 10, 50], [x - 9, 50]]); P(L, [[x - 4, 23], [x + 5, 23], [x + 1, 34]]); R(K, x, 34, 1, 17); }; one(21, 1); one(51, 0); R(K, 34, 34, 5, 2); R(K, 34, 39, 5, 2);
};
const swords = ({ R, P, E }) => {      // a helmet left on the ground, grass growing around it
  R(K, 0, 50, 72, 1); E(K, 36, 33, 23, 21); R(L, 0, 0, 0, 0); E(M, 36, 34, 21, 19); E(L, 29, 25, 9, 8); P(K, [[7, 42], [65, 42], [69, 48], [3, 48]]); P(M, [[9, 43], [63, 43], [66, 46], [6, 46]]); p2(R);
};
function p2(R) { [[2, 38], [8, 44], [62, 40], [68, 36], [20, 46], [44, 45], [54, 46]].forEach(([x, y]) => { R('#3a2628', x, y, 1, 50 - y); R('#3a2628', x + 2, y + 3, 1, 47 - y); R('#3a2628', x - 2, y + 4, 1, 46 - y); }); [[8, 41], [62, 37]].forEach(([x, y]) => { R('#ab8c66', x - 2, y, 5, 3); R('#3a2628', x, y + 1, 1, 1); }); for (let x = 3; x < 70; x += 9) R('#7d5c4a', x, 53 + x % 3, 5, 1); }
const union = ({ R, P, E }) => {       // workers behind one banner, a factory behind them
  P(K, [[40, 34], [40, 20], [50, 27], [50, 20], [60, 27], [60, 20], [70, 27], [70, 34]]); R(K, 62, 6, 4, 18); R(K, 4, 6, 1, 32); R(K, 36, 6, 1, 32); R(K, 4, 7, 33, 13); R(L, 6, 9, 29, 9); R(M, 9, 11, 22, 2); R(M, 9, 14, 16, 2);
  [[9, 34], [24, 32], [39, 35], [54, 33], [66, 36]].forEach(([x, y], i) => { P(K, [[x - 8, 57], [x - 7, y + 9], [x + 7, y + 9], [x + 8, 57]]); P(i % 2 ? M : L, [[x - 6, 57], [x - 5, y + 11], [x + 5, y + 11], [x + 6, 57]]); E(K, x, y + 3, 5, 6); R(L, x - 3, y + 2, 6, 5); R(K, x - 5, y - 1, 11, 2); });
};

const PEOPLE = [
  { skin: '#d8aa80', robe: '#4c5468', trim: '#7c4038', body: wear('suit'), hat: hair('side'), hair: '#241c26', specs: true, still: 1 },           // an office man
  { skin: '#e0b48c', robe: '#8fa0a4', trim: '#e0d8c4', body: wear('blouse'), hat: hair('bun'), hair: '#2a1e28', slim: 1, still: 1 },             // a teacher
  { skin: '#c08a5e', robe: '#5a5c50', trim: '#34343c', hat: hair('bald'), hair: '#a8a2a6', old: 1, wide: 1 },                                   // an old farmer in his own robe
  { skin: '#d09c70', robe: '#5f7488', trim: '#3c4654', body: wear('shirt'), hat: hair('cap'), hatC: '#7a6048', hair: '#241c22', still: 1, big: 1 },   // a factory worker
];

export const SCENE = {
  kind: 'stamp',
  title: 'New laws for Japan',
  goal: 'Help the Reform Clerk: does the notice match the new law?',
  count: 4,
  items: [
    { // 29.1.1: "breaking up landed estates for the benefit of small farmers"
      book: 'Big estates are split up. The land goes to small farmers.', pic: fields,
      good: 'Small farmers can now own their land.', bad: 'All the land stays with big landlords.',
      why: 'Farmers who once rented fields could now own them.' },
    { // 29.1.1: "giving women the vote"
      book: 'Women in Japan now have the vote.', pic: vote,
      good: 'Mothers and daughters can vote now.', bad: 'Only fathers and sons can vote now.',
      why: 'After the war, women in Japan won the right to vote.' },
    { // 29.1.1: parliament the supreme government body; the emperor "merely a symbolic figurehead, without political power"
      book: 'Parliament is the highest power. The emperor is only a symbol.', pic: diet,
      good: 'The emperor no longer rules Japan.', bad: 'The emperor gives parliament orders.',
      why: 'The new constitution, Japan\'s basic law, put parliament on top.' },
    { // 29.1.1: "gender equality in marriage"
      book: 'Husband and wife have equal rights in marriage.', pic: pair,
      good: 'A wife has the same rights as her husband.', bad: 'A wife has fewer rights than her husband.',
      why: 'The new constitution promised equal rights in marriage.' },
    { // 29.1.1: "Military forces with 'war potential' were abolished forever"
      book: 'Japan gives up forces that can make war, forever.', pic: swords,
      good: 'Japan will not build a new war fleet.', bad: 'Japan will soon build a new war fleet.',
      why: 'After the war, many people in Japan did not want an army again.' },
    { // 29.1.1: "encouraging labor unions"; "collective bargaining rights"
      book: 'Workers may join together in a union and bargain for pay.', pic: union,
      good: 'Workers may ask for better pay together.', bad: 'Workers may not ask for pay as a group.',
      why: 'A union is a group of workers who speak to the boss together.' },
  ],
  learn: ['After 1945, U.S. forces ran Japan until 1952 and pushed for these new laws.'],   // 29.1.1
  end: 'The notices go up. Everyone can read the new laws.',
  scene: {
    key: 'tokyo29', back: office, people: PEOPLE, lamp: deskLamp('#3f6654'),
    desk: '#5c5a50', cover: '#3c4a44', sleeve: '#4a4e5c', cuff: '#d0ccc0', seal: '#8f8a80', ink: '#b0302c', word: 'VALID', yes: 'Approve it', no: 'Hand it back',
  },
};

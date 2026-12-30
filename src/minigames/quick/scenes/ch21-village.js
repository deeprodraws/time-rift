// A Russian village in the winter after 1861. The zemstvo doctor helps farmers who cannot read check what the new laws give them.
// Facts: textbook (Stearns, 8th ed.) 21.1.3, PDF pages 621 to 623 (emancipation, redemption money, the nobles' land, zemstvos, doctors working for them, peasants often illiterate).
import { sh, rng } from '../../../fight/paint.js';
import { coat, shawl, smock, short, bald, scarf, furhat, flatcap, sleeve, handStamp, inkTin } from './wear.js';

// ---------- the log house: a clay stove with its fire on the left, blue snow outside the small window ----------
function cabin(p) {
  const { R, P, E } = p, rnd = rng(21), log = '#8a6246', clay = '#c4b4a0';
  for (let y = 24, i = 0; y < 146; y += 15, i++) { R(log, 0, y, 480, 15); R(sh(log, 0.55), 0, y + 1, 480, 2); R(sh(log, -0.7), 0, y + 10, 480, 3); R('#2c1a20', 0, y + 13, 480, 2); for (let k = 0; k < 9; k++) R(sh(log, -0.35), rnd() * 480, y + 4 + rnd() * 5, 12 + rnd() * 40, 1); for (let k = 0; k < 2; k++) { const x = 180 + rnd() * 280; E(sh(log, -0.9), x, y + 7, 4, 2.5); E(sh(log, -0.3), x, y + 7, 2, 1); } }
  // the stove
  R('#1c1218', 0, 28, 176, 118); R(clay, 0, 30, 174, 116); R(sh(clay, 0.4), 0, 30, 174, 2); R(sh(clay, -0.8), 158, 32, 16, 114); R(sh(clay, -0.4), 142, 32, 16, 114); R('#1c1218', 0, 56, 186, 8); R(clay, 0, 57, 185, 6); R(sh(clay, 0.6), 0, 57, 185, 1); R(sh(clay, -0.9), 0, 61, 185, 2);
  P('#1c1218', [[60, 126], [60, 92], [67, 80], [80, 73], [96, 71], [112, 73], [125, 80], [132, 92], [132, 126]]); P('#4a2024', [[63, 126], [63, 93], [70, 82], [82, 76], [96, 74], [110, 76], [122, 82], [129, 93], [129, 126]]); P('#7c3024', [[70, 126], [70, 98], [78, 87], [96, 82], [114, 87], [122, 98], [122, 126]]);
  R('#3c2428', 70, 117, 52, 7); R('#6c4434', 74, 114, 44, 5); R('#e88838', 76, 118, 40, 2);
  P('#d8642c', [[76, 116], [80, 102], [84, 107], [90, 90], [97, 101], [102, 93], [108, 107], [112, 101], [116, 116]]); P('#f4a444', [[82, 116], [86, 108], [91, 98], [97, 109], [102, 101], [107, 116]]); P('#ffe4a0', [[88, 116], [92, 107], [96, 113], [101, 108], [103, 116]]);
  R('#1c1218', 48, 125, 96, 6); R(sh(clay, 0.3), 48, 126, 96, 4); [[14, 38], [34, 36], [152, 40]].forEach(([x, y]) => { const c = '#8c5038'; P('#1c1218', [[x - 1, y + 1], [x + 15, y + 1], [x + 17, y + 11], [x + 12, y + 19], [x + 2, y + 19], [x - 3, y + 11]]); P(c, [[x, y + 2], [x + 14, y + 2], [x + 16, y + 11], [x + 11, y + 18], [x + 3, y + 18], [x - 2, y + 11]]); P(sh(c, -0.9), [[x + 10, y + 2], [x + 14, y + 2], [x + 16, y + 11], [x + 11, y + 18], [x + 8, y + 18]]); R(sh(c, 0.7), x, y + 2, 9, 1); });
  // a shelf of medicine
  R('#1c1218', 192, 66, 62, 6); R('#6c4632', 193, 67, 60, 4); R('#a07454', 193, 67, 60, 1); [[196, 13, '#5c7c74'], [206, 17, '#8c6c44'], [215, 11, '#b8b4a4'], [226, 16, '#4c6478'], [236, 12, '#8c6c44'], [245, 15, '#5c7c74']].forEach(([x, h, c]) => { R('#1c1218', x - 1, 66 - h, 8, h); R(c, x, 67 - h, 6, h - 1); R(sh(c, 0.8), x, 67 - h, 1, h - 1); R('#1c1218', x + 1, 63 - h, 4, 4); R('#c4a478', x + 2, 64 - h, 2, 3); R('#ded4bc', x, 72 - h, 6, 4); });
  // the window: evening snow, two log houses, a road
  R('#1c1218', 356, 36, 98, 80); R('#7a4e38', 358, 38, 94, 76); R('#a87050', 358, 38, 94, 2); R('#5c7098', 366, 46, 78, 60); R('#7c90b0', 366, 60, 78, 14); R('#a4b0c4', 366, 72, 78, 34);
  P('#c8d0dc', [[366, 80], [388, 76], [420, 79], [444, 75], [444, 106], [366, 106]]); P('#7c8cac', [[396, 84], [404, 84], [424, 106], [388, 106]]);
  [[370, 74, 24], [416, 71, 26]].forEach(([x, y, w]) => { R('#4a3a44', x, y, w, 15); for (let q = y + 3; q < y + 15; q += 4) R('#342a38', x, q, w, 1); P('#e0e6ec', [[x - 3, y + 1], [x + w / 2, y - 11], [x + w + 3, y + 1]]); P('#a4b0c8', [[x + w / 2, y - 11], [x + w + 3, y + 1], [x + w / 2 + 4, y + 1]]); R('#f0b458', x + w / 2 - 3, y + 4, 5, 5); });
  [[398, 60, 22], [404, 58, 25], [440, 56, 26]].forEach(([x, y, h]) => { R('#3c3444', x, y, 1, h); for (let i = 0; i < 3; i++) { R('#3c3444', x - 3 + i, y + 4 + i * 4, 3, 1); R('#3c3444', x + 1, y + 6 + i * 4, 3, 1); } }); for (let i = 0; i < 26; i++) R('#e8eef4', 367 + rnd() * 76, 47 + rnd() * 57, 1, 1);
  R('#7a4e38', 403, 46, 4, 60); R('#7a4e38', 366, 74, 78, 3); R('#e0e6ec', 366, 104, 78, 2); R('#a87050', 354, 114, 102, 4);
  // a bench along the wall, a coat on a peg
  R('#1c1218', 190, 125, 290, 9); R('#6c4632', 190, 126, 290, 7); R('#a07454', 190, 126, 290, 1); R('#1c1218', 462, 48, 8, 4); P('#1c1218', [[459, 52], [480, 52], [480, 118], [456, 118]]); P('#5c5248', [[460, 53], [480, 53], [480, 117], [457, 117]]); P('#7c7060', [[460, 53], [464, 53], [461, 117], [457, 117]]);
}
// a table under a linen cloth with a red stitched border
function cloth(p, part, { sh }) {
  const { R, P } = p, c = '#a89c8c', red = '#a03c34', rnd = rng(9); R(c, 0, 0, 480, 130); R(sh(c, 0.8), 0, 0, 480, 1); for (let i = 0; i < 150; i++) R(sh(c, i % 2 ? -0.2 : 0.2), rnd() * 480, 2 + rnd() * 90, i % 3 ? 5 : 1, i % 3 ? 1 : 4);
  [[60, 0.4], [206, -0.5], [207, 0.4], [394, -0.5], [395, 0.4]].forEach(([x, k]) => R(sh(c, k), x, 1, 1, 94)); R(red, 0, 5, 480, 1); R(red, 0, 83, 480, 1); R(red, 0, 93, 480, 1);
  for (let x = 0; x < 480; x += 16) { [[0, 3], [1, 2], [1, 4], [2, 1], [2, 5], [3, 0], [3, 3], [3, 6], [4, 1], [4, 5], [5, 2], [5, 4], [6, 3]].forEach(([a, b]) => R(red, x + a + 1, 85 + b, 1, 1)); R(red, x + 11, 86, 2, 5); R(red, x + 9, 88, 6, 1); }
  R(sh(c, -0.9), 0, 95, 480, 6); R('#1c1218', 0, 101, 480, 1); R('#4c3028', 0, 102, 480, 28);
}
// the doctor's bottles and a rolled bandage
function bottles(p, part, f, { sh }) {
  const one = (x, y, w, h, c) => part(p, 40, 72, ({ R }, cut) => { R(c, x, y, w, h); R(c, x + w / 2 - 2, y - 7, 4, 8); R('#a88460', x + w / 2 - 2, y - 10, 4, 4); cut(); R(sh(c, -0.8), x + w - 3, y - 7, 3, h + 8); R(sh(c, 0.9), x + 1, y + 1, 1, h - 3); R('#d8ccb0', x, y + h * 0.35, w, h * 0.35); R('#6c5c58', x + 2, y + h * 0.45, w - 4, 1); });
  one(18, 36, 13, 31, '#54746c'); one(6, 46, 11, 22, '#8c6438'); part(p, 40, 72, ({ R, E }, cut) => { R('#d4ccbc', 25, 59, 12, 10); cut(); R('#ece6d8', 25, 59, 12, 2); R('#a49c94', 25, 66, 12, 3); E('#a49c94', 31, 64, 2, 2); });
}
// the printed law: one wide sheet with a heavy frame and a red wax seal
function law(p) {
  const { R, E, P } = p, a = '#dccfb0', k = '#4a3836'; R('#150c18', 0, 0, 196, 84); R('#8c7a60', 1, 2, 194, 81); R(a, 1, 1, 192, 79); R('#ece2c6', 1, 1, 192, 1); R('#c0b08c', 1, 77, 192, 3); R('#c0b08c', 96, 2, 1, 76); R('#ece2c6', 97, 2, 1, 76);
  R(k, 5, 4, 184, 1); R(k, 5, 75, 184, 1); R(k, 5, 4, 1, 72); R(k, 188, 4, 1, 72); R('#a08c74', 7, 6, 180, 1); R('#a08c74', 7, 73, 180, 1); [[5, 4], [184, 4], [5, 71], [184, 71]].forEach(([x, y]) => R(k, x, y, 5, 5)); R('#a08c74', 101, 12, 1, 56);
  E('#6c1c20', 92, 71, 8, 8); E('#a83830', 91, 70, 7, 7); E('#6c1c20', 91, 70, 4, 4); R('#d06c58', 87, 65, 4, 1);
}
const rough = (p, part, { folded }) => {       // coarse brown paper, creased
  const { R } = p, r = rng(3); R('#5c4838', 0, 1, 166, 81); R('#cdb68c', 0, 0, 165, 80); R('#e0cca4', 0, 0, 165, 1); R('#a48c64', 1, 78, 164, 2); R('#a48c64', 163, 1, 2, 79); for (let i = 0; i < 60; i++) R(i % 2 ? '#c0a87c' : '#d8c298', 2 + r() * 156, 2 + r() * 74, 2 + r() * 6, 1); R('#b89c70', 82, 1, 1, 77); R('#dcc89c', 83, 1, 1, 77); R('#b89c70', 1, 52, 162, 1);
  if (folded) [[24, 118], [18, 130], [40, 86]].forEach(([x, n], i) => { for (let q = x; q < x + n;) { const k = 5 + Math.floor(r() * 12); R('#4c3830', q, 14 + i * 12, k, 2); q += k + 5; } });
};

// ---------- ink pictures ----------
const K = '#3a2a2c', M = '#806654', G = '#b49c7c';
const freed = ({ R, P, E }) => {          // a farmer walks away from the lord's gate
  R(M, 2, 53, 68, 1); R(K, 4, 14, 7, 39); R(K, 29, 14, 7, 39); R(G, 5, 17, 4, 36); R(G, 30, 17, 4, 36); P(K, [[1, 14], [39, 14], [30, 5], [10, 5]]); for (let x = 13; x < 28; x += 4) R(M, x, 19, 1, 34); R(M, 11, 22, 18, 1);
  E(K, 54, 20, 5, 5); P(K, [[48, 18], [60, 18], [58, 12], [50, 12]]); E(G, 54, 22, 3, 3); P(M, [[48, 27], [60, 27], [62, 43], [46, 43]]); R(K, 48, 27, 12, 1); P(K, [[48, 43], [53, 43], [51, 53], [47, 53]]); P(K, [[56, 43], [60, 43], [64, 53], [60, 53]]); P(K, [[59, 29], [67, 38], [65, 40], [58, 33]]);
};
const pays = ({ R, P, E }) => {           // a village behind its fence, and coins to pay before the gate opens
  [[6, 24], [28, 20]].forEach(([x, y]) => { R(G, x, y, 17, 17); for (let q = y + 3; q < y + 17; q += 4) R(M, x, q, 17, 1); P(K, [[x - 3, y + 1], [x + 20, y + 1], [x + 8.5, y - 10]]); R(K, x + 6, y + 6, 5, 5); });
  for (let x = 2; x < 50; x += 6) { R(K, x, 36, 3, 16); P(K, [[x, 36], [x + 3, 36], [x + 1.5, 33]]); } R(K, 2, 40, 48, 2); R(K, 2, 47, 48, 2); R(M, 2, 53, 68, 1); for (let i = 0; i < 6; i++) { E(K, 60, 49 - i * 5, 9, 4); E(G, 60, 48 - i * 5, 8, 3); }
};
const fields = ({ R, P, E }) => {         // tall grain by the great house, thin grain by the hut
  R(K, 35, 4, 2, 50); R(G, 7, 9, 22, 13); P(K, [[4, 10], [32, 10], [26, 3], [10, 3]]); for (let x = 10; x < 28; x += 5) R(K, x, 13, 2, 9); R(K, 4, 22, 28, 1); for (let x = 4; x < 33; x += 4) { R(M, x, 30, 1, 22); P(K, [[x - 1, 33], [x + 0.5, 25], [x + 2, 33]]); R(K, x - 1, 36, 3, 1); }
  R(G, 48, 13, 12, 9); P(K, [[45, 14], [63, 14], [54, 6]]); R(K, 52, 17, 3, 5); R(K, 42, 22, 26, 1); [[42, 42], [52, 45], [62, 41]].forEach(([x, y]) => { R(M, x, y, 1, 52 - y); P(K, [[x - 1, y + 2], [x + 0.5, y - 3], [x + 2, y + 2]]); }); [[46, 50], [57, 49], [66, 51]].forEach(([x, y]) => E(M, x, y, 2, 1.5)); R(M, 2, 53, 68, 1);
};
const council = ({ R, P, E }) => {        // a road leading to the village school
  P(G, [[30, 32], [41, 32], [60, 56], [6, 56]]); P(K, [[30, 32], [31, 32], [8, 56], [6, 56]]); P(K, [[40, 32], [41, 32], [60, 56], [58, 56]]); [[34, 36], [33, 43], [32, 50]].forEach(([x, y]) => R(M, x, y, 4, 3)); R(M, 1, 32, 70, 1); R(G, 20, 15, 32, 17); R(K, 20, 15, 32, 1); P(K, [[16, 16], [56, 16], [48, 6], [24, 6]]); R(K, 34, 1, 5, 6); R(G, 35, 3, 3, 3); R(K, 33, 22, 7, 10); [24, 44].forEach(x => { R(K, x, 20, 6, 7); R('#ece2c6', x + 1, 21, 4, 5); }); [6, 64].forEach(x => { R(K, x, 20, 1, 12); P(M, [[x - 4, 27], [x + 5, 27], [x + 0.5, 9]]); });
};

const PEOPLE = [
  { skin: '#cc9a78', hair: '#5c3c28', robe: '#6c5440', trim: '#4a3830', hat: furhat('#5c4638'), body: smock({ cloth: '#a04c3c', trim: '#c49c5c', belt: '#3c2c2c', over: '#75593f' }), beard: 'long', wide: 1 },    // a farmer with a big beard
  { skin: '#d8a88a', hair: '#6c4630', robe: '#5c6470', trim: '#4a3830', hat: scarf('#a44438', '#e0c490'), body: shawl({ dress: '#54606c', shawl: '#8c7c68', edge: '#a44438' }), drop: 5 },                          // a farmer's wife
  { skin: '#c69474', hair: '#b4aca8', robe: '#7c7058', trim: '#4a3830', hat: bald(), body: smock({ cloth: '#b4a88c', trim: '#8c4438', belt: '#54403a' }), beard: 'long', beardC: '#b4aca8', old: 1, drop: 3 },        // the oldest man of the village
  { skin: '#d6a684', hair: '#8c5c34', robe: '#4c5c58', trim: '#4a3830', hat: flatcap('#3c4450'), body: smock({ cloth: '#566a64', trim: '#a88c54', belt: '#6c3830' }), drop: 8 },                                         // a young man
  { skin: '#ca9a7e', hair: '#9c9490', robe: '#4c4654', trim: '#4a3830', hat: scarf('#5c5a70'), body: shawl({ dress: '#5c4c48', shawl: '#54505e' }), old: 1, drop: 10 },                                                   // a grandmother
];

export const SCENE = {
  kind: 'stamp', title: 'After the serfs were freed', count: 4, keepOrder: true,      // in order: the first page explains what a serf was
  goal: 'Help the village doctor: does it match the tsar\'s laws?',
  items: [
    { // 21.1.3: the serfs were emancipated in 1861, legally free in the eyes of the law
      book: 'Serfs are farmers bound to a lord. In 1861 the tsar sets them free.', pic: freed,
      good: 'By law, we no longer belong to a lord.', bad: 'By law, we still belong to our lord.',
      why: 'In 1861 the tsar, the emperor of Russia, freed the serfs.' },
    { // 21.1.3: still tied to their villages until they could pay for the land; peasants thought the land already belonged to them
      book: 'You may not leave the village until you have paid for your land.', pic: pays,
      good: 'We are free, but we cannot just move away.', bad: 'We are free, so we can move away today.',
      why: 'Freed farmers had to pay for land they felt was already theirs.' },
    { // 21.1.3: aristocrats retained part of the land, including the most fertile holdings; the serfs got most of it
      book: 'Farmers get most of the land. Nobles keep the part with the best soil.', pic: fields,
      good: 'The nobles still have the best fields.', bad: 'The best fields are ours now.',
      why: 'The nobles, Russia\'s top families, kept the richest soil.' },
    { // 21.1.3: zemstvos had a voice in regulating roads, schools and other regional policies, but no influence on national policy
      book: 'Our local council, the zemstvo, looks after roads and schools, no more.', pic: council,
      good: 'Our council can mend the village road.', bad: 'Our council can make laws for all Russia.',
      why: 'The zemstvo helped close to home. The tsar kept the real power.' },
  ],
  learn: ['The serfs were free, but most stayed poor and tied to their village.'],
  end: 'Now the village knows what the new laws really say.',
  scene: {
    key: 'izba', back: cabin, people: PEOPLE, deskArt: cloth, lamp: bottles, lampAt: { x: 26, y: 98 }, page: law, turn: 'slide', paper: rough,
    light: { x: 96, y: 104,
      back: [[34, 1.25, 1.14, 1], [62, 1.16, 1.02, 0.86], [96, 1.06, 0.93, 0.82], [140, 0.96, 0.85, 0.8], [190, 0.85, 0.77, 0.79], [240, 0.75, 0.71, 0.79], [300, 0.67, 0.67, 0.8], [999, 0.62, 0.65, 0.82]],
      desk: [[70, 1.2, 1.05, 0.86], [115, 1.1, 0.96, 0.82], [165, 0.99, 0.87, 0.79], [220, 0.87, 0.79, 0.78], [290, 0.75, 0.7, 0.77], [360, 0.66, 0.64, 0.76], [999, 0.58, 0.58, 0.74]] },
    armArt: sleeve('#4a5644', '#cfc6b4', '#8c7450'), sealArt: handStamp('#7c5236', '#2c5444'), padArt: inkTin('#6c6460', '#2c5444'), ink: '#2c5444',
    calm: true, word: 'RIGHT', yes: 'It is right', no: 'Give it back',
  },
};

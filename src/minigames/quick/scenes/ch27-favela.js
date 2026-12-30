// Chapter 27, Rio de Janeiro: a favela's music show. Every fact is from D's textbook (Stearns, 8th ed., ch 27), section beside it.
// The person at the table is the Samba Drummer. Neighbors bring cards to read out between the songs.
import { sh, rng } from '../../../fight/paint.js';
import { wear, hair, deskLamp } from './stamp-wear.js';

// a small brick house on the hill: one lit side, one dark side
function house(p, x, y, w, h, c, lit) {
  const { R } = p; R('#1b1428', x - 1, y - 1, w + 2, h + 2); R(c, x, y, w, h); R(sh(c, -0.9), x + Math.round(w * 0.62), y, Math.ceil(w * 0.38), h); R(sh(c, 0.6), x, y, Math.round(w * 0.62), 1); R(sh(c, -1.3), x, y + h - 1, w, 1);
  for (let i = 0; i < Math.floor(w / 9); i++) { const on = (i + lit) % 3 !== 0, xx = x + 3 + i * 9; R('#1b1428', xx, y + 4, 5, 6); R(on ? '#f0b054' : '#3a3454', xx + 1, y + 5, 3, 4); if (on) R('#ffe0a0', xx + 1, y + 5, 1, 2); }
}
// ---------- a bare concrete room high on the hill, open to the evening ----------
function room(p) {
  const { R, P, E } = p, rnd = rng(27), wall = '#6d8984';
  R(wall, 0, 0, 480, 150); R(sh(wall, -0.35), 0, 108, 480, 36); R(sh(wall, 0.35), 0, 107, 480, 1);
  for (let i = 0; i < 22; i++) R(sh(wall, -0.22), rnd() * 480, 40 + rnd() * 64, 5 + rnd() * 14, 1);
  // the wide opening: evening sky, the bay with its steep round hill, and houses climbing the slope
  [['#4a3a6c', 30, 14], ['#6c4676', 44, 11], ['#98567a', 55, 10], ['#c86e6a', 65, 9], ['#e8925e', 74, 8], ['#f4b870', 82, 8]].forEach(([c, y, h]) => R(c, 84, y, 148, h));
  R('#5f5a80', 84, 90, 148, 14); for (let i = 0; i < 9; i++) R('#d08a74', 90 + i * 9, 91 + (i * 5) % 10, 8, 1);
  P('#3c3458', [[96, 91], [102, 74], [109, 62], [116, 59], [122, 64], [129, 80], [134, 91]]); P('#574a72', [[96, 91], [102, 74], [109, 62], [113, 60], [108, 74], [107, 91]]); P('#3c3458', [[128, 91], [142, 82], [160, 86], [172, 91]]);
  P('#2f2a48', [[84, 122], [130, 110], [160, 92], [196, 70], [232, 54], [232, 144], [84, 144]]);
  const B = ['#b0644a', '#c08058', '#7d8f9c', '#a85a52', '#c0a070', '#6f8a78'];
  [[213, 56, 18, 13, 0], [192, 67, 20, 13, 1], [214, 72, 18, 14, 4], [172, 81, 20, 13, 3], [194, 84, 20, 14, 2], [216, 90, 16, 15, 1], [150, 94, 22, 13, 5], [174, 98, 20, 14, 0], [196, 102, 20, 14, 4], [217, 108, 15, 16, 3], [124, 107, 24, 14, 1], [150, 111, 22, 15, 3], [174, 115, 21, 15, 2], [197, 119, 20, 16, 0], [94, 118, 27, 14, 4], [122, 124, 26, 16, 0], [150, 129, 22, 14, 1], [174, 133, 21, 12, 5], [84, 135, 36, 10, 2], [197, 137, 34, 8, 3]].forEach(([x, y, w, h, k], i) => house(p, x, y, w, h, B[k], i));
  [[199, 63], [180, 77], [158, 90], [202, 98], [132, 103]].forEach(([x, y]) => { R('#1b1428', x, y - 1, 8, 5); R('#5f8cb0', x + 1, y, 6, 3); R('#8fb4cc', x + 1, y, 3, 1); });   // blue water tanks
  for (let x = 84; x < 232; x++) { const q = (x - 84) / 148; R('#1b1428', x, 48 + Math.round(30 * q * (1 - q)) + Math.round(q * 6), 1, 1); R('#1b1428', x, 54 + Math.round(34 * q * (1 - q)) + Math.round(q * 4), 1, 1); }
  // concrete frame of the opening
  [[80, 5], [231, 5]].forEach(([x, w]) => { R('#1a1424', x - 1, 30, w + 2, 114); R('#a39a94', x, 30, w, 114); R('#c9beb0', x, 30, 1, 114); R('#6d6672', x + w - 1, 30, 1, 114); }); R('#a39a94', 80, 34, 156, 5); R('#6d6672', 80, 38, 156, 1);
  // a string of small bulbs
  for (let i = 0; i < 9; i++) { const x = 92 + i * 16, y = 41 + [0, 3, 5, 6, 6, 6, 5, 3, 0][i]; R('#1a1424', x, y, 1, 2); R(['#f0b054', '#e07a58', '#8fc49a'][i % 3], x - 1, y + 2, 3, 3); R('#fff0c0', x - 1, y + 2, 1, 1); }
  // right: drums on a shelf, a radio on a crate
  R('#1a1424', 366, 90, 112, 6); R('#9a6a44', 367, 91, 111, 3); R('#5e3c30', 367, 94, 111, 1); [374, 466].forEach(x => { R('#1a1424', x, 96, 4, 9); R('#7c5038', x + 1, 96, 2, 8); });
  const drum = (x, y, w, h, c) => { R('#1a1424', x - 1, y - 1, w + 2, h + 2); R(c, x, y, w, h); R(sh(c, 0.7), x + 1, y, 3, h); R(sh(c, -0.9), x + Math.round(w * 0.65), y, Math.ceil(w * 0.35), h); R('#e6dcc8', x, y, w, 3); R('#c8c4c0', x, y + 4, w, 2); R('#c8c4c0', x, y + h - 4, w, 2); for (let i = 4; i < w - 2; i += 8) R('#ded8cc', x + i, y + 6, 1, h - 10); };
  drum(374, 54, 34, 35, '#c0544a'); drum(414, 66, 24, 23, '#d0a04c'); drum(444, 60, 30, 29, '#4c78a0');
  R('#1a1424', 384, 113, 74, 31); R('#4c4654', 385, 114, 72, 30); R('#7a7484', 385, 114, 72, 1); E('#1a1424', 402, 131, 11, 11); E('#6d6776', 402, 131, 8, 8); E('#37323f', 402, 131, 4, 4); R('#e8b860', 420, 119, 32, 6); R('#b04a3a', 436, 119, 1, 6); [422, 432, 442].forEach(x => { R('#a8a2ac', x, 131, 6, 6); R('#1a1424', x + 2, 131, 1, 3); });
}

const K = '#3a2628', M = '#7d5c4a', L = '#ab8c66';
const tango = ({ R }) => {             // a squeeze box over a street of small houses
  R(K, 0, 52, 72, 1); [[2, 34, 15], [18, 38, 13], [42, 36, 14], [57, 32, 14]].forEach(([x, y, w]) => { R(M, x, y, w, 52 - y); R(K, x, y, w, 1); R(L, x + 3, y + 5, 3, 4); R(K, x + w - 6, y + 8, 4, 52 - y - 8); });
  R(K, 13, 7, 9, 22); R(L, 15, 9, 5, 18); R(K, 50, 7, 9, 22); R(L, 52, 9, 5, 18); for (let i = 0; i < 7; i++) { R(i % 2 ? M : L, 22 + i * 4, 9 + (i % 2), 4, 18 - (i % 2) * 2); R(K, 22 + i * 4, 8 + (i % 2), 1, 20 - (i % 2) * 2); } [12, 17, 22].forEach(y => { R(K, 17, y, 2, 2); R(K, 54, y, 2, 2); });
};
const samba = ({ R, P, E }) => {       // a big drum, a small one and a stick
  E(K, 28, 17, 21, 7); R(K, 7, 17, 42, 28); E(K, 28, 45, 21, 7); R(M, 9, 20, 38, 25); E(M, 28, 45, 19, 5); E(L, 28, 17, 19, 5); for (let x = 11; x < 46; x += 8) R(K, x, 24, 1, 22); R(L, 9, 27, 38, 2);
  E(K, 58, 37, 11, 4); R(K, 47, 37, 22, 13); E(K, 58, 50, 11, 4); R(L, 49, 40, 18, 10); E(L, 58, 37, 9, 2); P(K, [[34, 12], [58, 2], [59, 4], [35, 15]]); E(K, 34, 14, 4, 3);
};
const macondo = ({ R, P, E }) => {     // an open book with a tiny town growing out of it
  P(K, [[4, 40], [34, 45], [66, 40], [66, 52], [36, 57], [4, 52]]); P(L, [[6, 41], [34, 46], [34, 55], [6, 51]]); P(L, [[64, 41], [37, 46], [37, 55], [64, 51]]); [45, 48].forEach(y => { R(M, 11, y, 17, 1); R(M, 43, y, 16, 1); });
  [[14, 28, 10], [27, 24, 13], [43, 29, 11]].forEach(([x, y, w]) => { R(M, x, y, w, 15); P(K, [[x - 2, y], [x + w + 2, y], [x + w / 2, y - 7]]); R(K, x + (w >> 1) - 1, y + 7, 3, 8); }); R(K, 59, 21, 2, 21); [[60, 16, 7, 6], [55, 20, 5, 4], [65, 20, 5, 4]].forEach(a => E(M, ...a)); [[10, 10], [30, 6], [47, 11]].forEach(([x, y]) => { R(K, x, y, 1, 5); R(K, x - 2, y + 2, 5, 1); });
};
const pipe = ({ R, P }) => {           // houses on a slope with one water pipe up to them
  P(L, [[0, 56], [72, 26], [72, 58], [0, 58]]); [[6, 38], [26, 28], [47, 17]].forEach(([x, y]) => { R(K, x, y, 17, 16); R(M, x + 1, y + 1, 15, 14); R(L, x + 3, y + 4, 4, 4); R(K, x + 10, y + 6, 4, 9); R(K, x - 1, y, 19, 1); });
  P(K, [[0, 57], [66, 29], [66, 32], [0, 58]]); R(K, 66, 12, 3, 20); R(K, 61, 12, 8, 3); R(K, 60, 14, 3, 3); R(M, 61, 19, 1, 3); R(M, 61, 24, 1, 2);
};
const ballot = ({ R, P }) => {         // a ballot box and a paper
  R(K, 12, 27, 48, 28); R(M, 14, 31, 44, 22); R(L, 12, 27, 48, 2); R(K, 26, 28, 20, 2); P(K, [[27, 6], [44, 4], [46, 27], [29, 27]]); P(L, [[28, 7], [43, 5], [45, 27], [30, 27]]); R(M, 32, 12, 9, 1); R(M, 32, 16, 9, 1); R(K, 35, 19, 2, 2); R(K, 37, 21, 2, 1); R(K, 39, 17, 1, 3); R(L, 31, 37, 10, 9); R(K, 35, 40, 2, 4);
};
const easel = ({ R, P, E }) => {       // a painting of a hill and a palm on an easel
  P(K, [[18, 57], [21, 57], [33, 8], [30, 8]]); P(K, [[51, 57], [54, 57], [42, 8], [39, 8]]); R(K, 35, 2, 2, 8); R(K, 10, 9, 52, 36); R(L, 12, 11, 48, 32); E(M, 48, 18, 4, 4); P(M, [[12, 43], [20, 31], [28, 27], [37, 34], [48, 31], [60, 38], [60, 43]]); R(K, 24, 21, 1, 20); [[17, 21], [20, 18], [25, 18], [28, 21]].forEach(([x, y]) => R(K, x, y, 5, 1)); R(K, 14, 45, 44, 2);
};

const PEOPLE = [
  { skin: '#8a5a3e', robe: '#c9b04a', trim: '#4f7a5a', body: wear('tee'), hat: hair('curls'), hair: '#221820' },                               // a young drummer
  { skin: '#b57d56', robe: '#a8564c', trim: '#e0c890', body: wear('blouse'), hat: hair('long'), hair: '#33201e', slim: 1, short: 1 },         // a teacher
  { skin: '#6e4632', robe: '#c4c0b4', trim: '#6a6470', body: wear('shirt'), hat: hair('short'), hair: '#a39ca0', old: 1, wide: 1, big: 1, beard: 'thin', short: 1 }, // an old musician
  { skin: '#cf9a70', robe: '#4c7a94', trim: '#d8d0bc', body: wear('tee'), hat: hair('cap'), hatC: '#59506a', hair: '#3a2420', stripe: '#d0c8b4' },  // a builder
];

export const SCENE = {
  kind: 'stamp',
  title: 'The hilltop radio show',
  goal: 'Help the Samba Drummer: does the card match the notebook?',
  count: 4,
  items: [
    { // 27.4.3: the tango began in the music halls of lower-class working districts of Buenos Aires and became an international craze
      book: 'Tango began in poor working districts of Buenos Aires, Argentina.', pic: tango,
      good: 'Working people gave us the tango.', bad: 'The tango began in rich palaces.',
      why: 'Tango came from the poor side of Buenos Aires, then swept the world.' },
    { // 27.4.3: "The African-influenced Brazilian samba and the Caribbean salsa have spread widely"
      book: 'Samba is dance music from Brazil. It has African roots.', pic: samba,
      good: 'Africa helped shape our samba.', bad: 'Samba has nothing to do with Africa.',
      why: 'Samba mixes African roots with Brazil, and it spread around the world.' },
    { // 27.4.3: Garcia Marquez, One Hundred Years of Solitude: a family in a mythical town called Macondo; "magical realism"
      book: 'García Márquez wrote a novel about Macondo, a made-up town.', pic: macondo,
      good: 'You can visit Macondo only in a book.', bad: 'You can take a bus to Macondo.',
      why: 'Writers mixed magic with real history. It is called magical realism.' },
    { // 27.4.2: favelas; "community cooperation and action within them have secured basic urban services"
      book: 'Neighbors in the favelas worked together and won city services.', pic: pipe,
      good: 'We got services by working together.', bad: 'The city did it all without our help.',
      why: 'Favelas are poor hill neighborhoods. People there won services as a team.' },
    { // 27.4.1: no vote for women anywhere in Latin America until Ecuador in 1929; Brazil and Cuba in 1932
      book: 'Women won the vote in Ecuador in 1929, and in Brazil in 1932.', pic: ballot,
      good: 'Ecuador gave women the vote first.', bad: 'Brazil gave women the vote first.',
      why: 'Ecuador was first in Latin America to give women the vote.' },
    { // 27.4.3: 1922 Modern Art Week in Sao Paulo, a search for a national artistic expression that reflected Brazilian realities
      book: 'In 1922, artists in São Paulo wanted art that showed the real Brazil.', pic: easel,
      good: 'In 1922 they made art about Brazil.', bad: 'In 1922 they made art to forget Brazil.',
      why: 'Their Modern Art Week looked for a style that was Brazil\'s own.' },
  ],
  learn: ['Latin America\'s music and books mix many peoples, and reached the world.'],
  end: 'The cards are ready. Turn up the drums!',
  scene: {
    key: 'favela', back: room, people: PEOPLE, lamp: deskLamp('#b0544a'),
    desk: '#7c6a5c', cover: '#2f6a5c', sleeve: '#c8bca4', cuff: '#a8845c', seal: '#c08a4c', ink: '#2f6f5a', word: 'RADIO', yes: 'Read it out', no: 'Fix it first',
  },
};

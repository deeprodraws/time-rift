// The newspaper office in Rio de Janeiro, November 1889. People bring stories, and the front page must be true.
// Facts: textbook (Stearns, 8th ed.) chapter 19, PDF page 575 (end of slavery, abolitionists black and white, runaways, the coup of 1889)
// and page 578 ("while legal equality came with abolition, their economic condition changed slowly").
import { sh, rng } from '../../../fight/paint.js';
import { coat, shawl, smock, short, straw, bun, kepi, bald, sleeve, handStamp, inkTin } from './wear.js';

// ---------- the printing shop: open shutters on the bay in the evening sun, a hand press, type cases, wet pages on a line ----------
function shop(p) {
  const { R, P, E } = p, rnd = rng(19), wall = '#b08a5c', wood = '#5a3a2c', iron = '#34343e';
  R(wall, 0, 0, 480, 150); for (let i = 0; i < 40; i++) R(sh(wall, i % 3 ? -0.25 : 0.25), rnd() * 480, 40 + rnd() * 70, 8 + rnd() * 22, 1); R(sh(wall, -0.9), 0, 112, 480, 38); R(sh(wall, -1.4), 0, 111, 480, 2);
  P(sh(wall, -0.4), [[430, 34], [480, 34], [480, 62], [456, 58]]);
  // the open window
  R('#1c1218', 54, 28, 152, 112); R(wood, 56, 30, 148, 110); R('#f0b468', 61, 30, 138, 90); R('#f4c880', 61, 58, 138, 18); R('#e89c5c', 61, 30, 138, 14);
  E('#fff0c0', 92, 66, 7, 7);
  P('#a8705c', [[61, 82], [72, 74], [90, 78], [108, 70], [126, 78], [199, 78], [199, 90], [61, 90]]);
  P('#6c4a58', [[138, 88], [142, 66], [147, 53], [152, 47], [158, 48], [163, 58], [167, 72], [172, 88]]); P('#8c5e60', [[138, 88], [142, 66], [147, 53], [152, 47], [152, 60], [148, 74], [148, 88]]);      // the steep rock at the mouth of the bay
  P('#6c4a58', [[166, 88], [174, 76], [186, 74], [199, 80], [199, 88]]);
  R('#c88858', 61, 87, 138, 20); for (let i = 0; i < 24; i++) R(i % 2 ? '#e8b070' : '#a86c50', 62 + rnd() * 122, 88 + rnd() * 17, 5 + rnd() * 10, 1); for (let i = 0; i < 8; i++) R('#fbe0a0', 86 + rnd() * 6, 88 + i * 2, 7 + rnd() * 6, 1);
  R('#4a3040', 118, 90, 15, 3); R('#4a3040', 125, 78, 1, 12); P('#f0d4a0', [[126, 79], [133, 88], [126, 88]]);                                                     // a small sailing boat
  [[61, 26, 104], [87, 20, 108], [107, 30, 103], [137, 22, 107], [159, 40, 102]].forEach(([x, w, y], i) => { const c = ['#c49a74', '#a87860', '#b88a68', '#9c6c58', '#c49a74'][i]; R(c, x, y, w, 36); R('#8c4434', x, y - 3, w, 4); R('#b45c40', x, y - 3, w, 1); for (let q = x + 4; q < x + w - 4; q += 8) R('#5a3438', q, y + 6, 3, 6); });
  [[184, 70], [72, 78]].forEach(([x, y]) => { R('#3c2c34', x, y, 2, 36); [[-13, 5], [-9, -4], [0, -8], [10, -4], [14, 5]].forEach(([a, b]) => P('#3e4438', [[x, y], [x + a, y + b], [x + a * 0.9, y + b + 3], [x + 1, y + 3]])); });
  R(wood, 127, 30, 4, 90); R(wood, 56, 120, 148, 5); R(sh(wood, 0.8), 56, 120, 148, 1);
  [[30, 28], [204, 28]].forEach(([x], i) => { R('#1c1218', x, 28, 26, 100); R('#4c6458', x + 1, 29, 24, 98); R('#6c8470', x + 1, 29, 1, 98); for (let y = 35; y < 122; y += 5) { R(i ? '#38483f' : '#5c7464', x + 4, y, 18, 3); R('#2c3a34', x + 4, y + 3, 18, 1); } R('#4c6458', x + 4, 76, 18, 4); });
  // wet pages drying on a line
  P('#4a3028', [[236, 45], [360, 50], [480, 43], [480, 44], [360, 51], [236, 46]]);
  [[244, 46], [372, 50], [404, 48], [436, 46]].forEach(([x, y], i) => { R('#1c1218', x - 1, y - 1, 26, 34); R('#e2cfa4', x, y, 24, 32); R('#c4ac7c', x + 18, y, 6, 32); R('#4a3a38', x + 3, y + 3, 16, 3); for (let q = y + 9; q < y + 29; q += 3) { R('#8c7860', x + 3, q, 7, 1); R('#8c7860', x + 12, q, 7, 1); } if (i % 2) R('#6a5850', x + 12, y + 9, 7, 8); R(wood, x + 3, y - 3, 2, 5); R(wood, x + 18, y - 3, 2, 5); });
  // the iron hand press
  R('#16121c', 368, 72, 7, 68); R('#16121c', 440, 72, 7, 68); P('#16121c', [[364, 80], [364, 72], [380, 62], [436, 62], [450, 72], [450, 80]]); R(iron, 369, 78, 5, 62); R(iron, 441, 78, 5, 62); P(iron, [[366, 79], [366, 73], [381, 64], [435, 64], [448, 73], [448, 79]]); P('#5a5862', [[366, 74], [381, 64], [435, 64], [437, 66], [382, 66], [367, 77]]); R('#a8843c', 398, 68, 18, 6); R('#d0ac5c', 398, 68, 12, 1);
  R('#5a5862', 369, 80, 1, 60); R('#5a5862', 441, 80, 1, 60); R(iron, 402, 79, 10, 20); R('#5a5862', 402, 79, 2, 20); R('#16121c', 380, 98, 56, 9); R(iron, 381, 99, 54, 7); R('#5a5862', 381, 99, 54, 1); P(iron, [[408, 86], [366, 92], [354, 90], [354, 94], [366, 96], [408, 91]]); R(wood, 346, 89, 14, 6); R(sh(wood, 0.8), 346, 89, 14, 1);
  R('#16121c', 350, 116, 116, 9); R('#5a4a44', 351, 117, 114, 7); R('#e2cfa4', 384, 113, 46, 4); R('#c4ac7c', 418, 113, 12, 4);
  // drawers of metal type under the window
  R('#1c1218', 0, 122, 230, 28); R(wood, 0, 124, 230, 26); R(sh(wood, 0.8), 0, 124, 230, 1); for (let x = 4; x < 226; x += 32) { R(sh(wood, -0.8), x, 129, 28, 12); R(sh(wood, 0.3), x + 1, 130, 26, 10); R('#c49c50', x + 11, 133, 7, 3); }
}
// the stone where pages are put together: grey, chipped, with old ink on it
function stone(p, part, { sh }) {
  const { R, E } = p, c = '#8e8478', rnd = rng(5); R(c, 0, 0, 480, 130); R(sh(c, 1), 0, 0, 480, 2);
  for (let i = 0; i < 120; i++) R(sh(c, i % 3 ? -0.25 : 0.3), rnd() * 480, 4 + rnd() * 86, 1 + rnd() * 5, 1); [[236, 82, 30, 3], [398, 26, 22, 5], [330, 20, 16, 2], [224, 18, 9, 4]].forEach(([x, y, a, b]) => { E(sh(c, -0.7), x, y, a, b); E(sh(c, -1.1), x + 3, y, a * 0.6, b * 0.6); });
  R(sh(c, 0.7), 0, 93, 480, 2); R(sh(c, -1), 0, 95, 480, 6); R('#1c1218', 0, 101, 480, 1); R('#4e342a', 0, 102, 480, 28);
}
// a brass oil lamp with a glass chimney
function lamp(p, part, f, { sh }) {
  part(p, 40, 72, ({ R, E, P }, cut) => { P('#a8843c', [[8, 70], [32, 70], [27, 64], [13, 64]]); R('#a8843c', 18, 56, 4, 9); E('#a8843c', 20, 50, 11, 8); R('#a8843c', 14, 38, 12, 5); cut(); P('#d8b868', [[9, 47], [14, 43], [18, 43], [12, 52]]); R('#6c4c30', 24, 38, 3, 34); E('#6c4c30', 27, 53, 5, 6); });
  const { R } = p; R('#d8c8a0', 14, 14, 1, 24); R('#b09c7c', 25, 14, 1, 24); R('#d8c8a0', 15, 8, 1, 7); R('#b09c7c', 24, 8, 1, 7); R('#d8c8a0', 15, 7, 10, 1); R('#f0943c', 18, 27, 5, 9); R('#ffd078', 19, 23 + f, 3, 11 - f); R('#fff0c0', 20, 28, 1, 6);
}
// the reporter's pad: two loose sheets under a clip
function pad(p, part) {
  const { R } = p; [[0, 98], [99, 97]].forEach(([x, w], s) => { R('#1c1218', x, 2, w, 82); R('#74482e', x + 1, 3, w - 2, 80); R('#a06a40', x + 1, 3, w - 2, 1); R('#4c2c24', x + 1, 80, w - 2, 3);
    R('#9c8258', x + 5, 5, w - 9, 74); R('#e8d6aa', x + 4, 4, w - 9, 73); R('#f6e8c4', x + 4, 4, w - 9, 1); R('#cdb684', x + w - 8, 5, 3, 72); if (s) for (let y = 16; y < 74; y += 12) R('#d4bf90', x + 5, y, w - 13, 1); R('#1c1218', x + 36, 0, 26, 6); R('#8c8a90', x + 37, 0, 24, 5); R('#c0bec0', x + 37, 0, 24, 1); });
}
// a proof: the story as it would look in the paper
const proof = (p, part, { folded }) => {
  const { R } = p; R('#7c684c', 0, 1, 166, 81); R('#ecdcb4', 0, 0, 165, 80); R('#f8ecca', 0, 0, 165, 1); R('#ccb888', 1, 78, 164, 2); R('#ccb888', 163, 1, 2, 79);
  R('#3c2c34', 6, 4, 153, 2); R('#3c2c34', 6, 7, 153, 1); const r = rng(8); for (const x of [6, 46]) for (let y = 53; y < 75; y += 3) R('#b09c78', x, y, 26 + r() * 10, 1);
  if (folded) [[24, 118], [38, 90]].forEach(([x, n], i) => { for (let q = x; q < x + n;) { const k = 6 + Math.floor(r() * 12); R('#4a3a3c', q, 18 + i * 13, k, 4); q += k + 4; } });
};
const paperRoll = (p, part) => part(p, 60, 20, ({ R }, cut) => { R('#ecdcb4', 3, 2, 54, 16); cut(); R('#f8ecca', 3, 2, 54, 1); R('#ccb888', 3, 14, 54, 4); R('#3c2c34', 9, 5, 42, 3); for (let y = 10; y < 14; y += 2) { R('#a08c70', 9, y, 18, 1); R('#a08c70', 31, y, 20, 1); } });

// ---------- ink pictures ----------
const K = '#3a2a30', M = '#806258', G = '#bc9c74';
const chain = ({ R, P, E }) => {          // a chain broken in two under a rising sun
  E(G, 36, 27, 13, 13); for (let i = 0; i < 9; i++) { const a = Math.PI * (1 + i / 8); P(G, [[36 + Math.cos(a) * 17, 27 + Math.sin(a) * 17], [36 + Math.cos(a - 0.06) * 26, 27 + Math.sin(a - 0.06) * 26], [36 + Math.cos(a + 0.06) * 26, 27 + Math.sin(a + 0.06) * 26]]); }
  P('#e8d6aa', [[8, 28], [64, 28], [64, 44], [8, 44]]); R(M, 6, 28, 60, 1); const link = (x, y, w) => { E(K, x, y, w, 5); E('#e8d6aa', x, y, w - 3, 2.4); }; [[8, 41, 8], [21, 41, 8], [51, 41, 8], [64, 41, 8]].forEach(q => link(...q)); P(K, [[28, 37], [33, 33], [34, 35], [30, 40]]); P(K, [[44, 44], [39, 49], [38, 47], [42, 42]]); R(M, 6, 53, 60, 1);
};
const crowd = ({ R, P, E }) => {          // many people meeting under a banner
  R(K, 8, 4, 2, 34); R(K, 62, 4, 2, 34); R(G, 10, 5, 52, 14); R(K, 10, 5, 52, 1); R(K, 10, 18, 52, 1); [[15, 14], [32, 8], [43, 14]].forEach(([x, w]) => R(M, x, 10, w, 3));
  [[8, 38, M], [22, 35, K], [36, 37, G], [50, 35, M], [64, 38, K]].forEach(([x, y, c]) => { E(K, x, y, 5, 5); E(c, x, y + 1, 4, 4); P(K, [[x - 7, 54], [x - 5, y + 6], [x + 5, y + 6], [x + 7, 54]]); }); [[15, 43, G], [29, 42, M], [43, 43, K], [57, 42, G]].forEach(([x, y, c]) => { E(K, x, y, 5, 5); E(c, x, y + 1, 4, 4); P(M, [[x - 7, 56], [x - 5, y + 6], [x + 5, y + 6], [x + 7, 56]]); });
};
const crown = ({ R, P }) => {             // an empty throne on its steps, the crown set down beside it
  R(K, 19, 6, 24, 34); R(G, 21, 9, 20, 22); P(K, [[19, 7], [43, 7], [31, 1]]); R(M, 21, 31, 20, 4); R(K, 15, 24, 4, 18); R(K, 43, 24, 4, 18); R(K, 15, 40, 32, 3); R(G, 11, 43, 48, 5); R(K, 11, 43, 48, 1); R(G, 5, 49, 62, 5); R(K, 5, 48, 62, 1); R(K, 5, 54, 62, 1);
  P(K, [[50, 42], [48, 32], [53, 36], [57, 30], [61, 36], [66, 32], [64, 42]]); R(G, 51, 38, 12, 2);
};
const hut = ({ R, P, E }) => {            // the planter's great house on the hill, a worker's small hut below it
  P(G, [[24, 34], [40, 24], [72, 24], [72, 54], [4, 54]]); R(M, 40, 24, 32, 1); R('#e8d6aa', 42, 10, 28, 14); R(K, 42, 23, 28, 1); P(K, [[39, 11], [72, 11], [67, 4], [44, 4]]); for (let x = 45; x < 69; x += 6) R(K, x, 14, 3, 6);
  R(M, 7, 38, 20, 13); P(K, [[3, 39], [31, 39], [22, 29], [12, 29]]); R(K, 14, 42, 5, 9); [[36, 48], [46, 44], [56, 49], [48, 53], [62, 41], [66, 52]].forEach(([x, y]) => { E(K, x, y, 4, 3); E(M, x - 1, y - 1, 2, 1); }); R(K, 2, 52, 68, 1);
};

const PEOPLE = [
  { skin: '#c08a64', hair: '#241c22', robe: '#34405c', trim: '#c8a452', hat: kepi('#34405c', '#a83c34', '#c8a452'), body: coat({ coat: '#34405c', high: '#a83c34', buttons: '#d0ac5c', gold: '#c49c48' }), beard: 'thin' },      // an army officer
  { skin: '#7c4e38', hair: '#1e181e', robe: '#5c4a42', trim: '#3a2a28', hat: short('curl'), body: coat({ coat: '#4c4650', shirt: '#e2d6c0', vest: '#8a6a48', tie: 'bow', tieC: '#7a2e30' }), beard: 'thin' },                       // a writer against slavery
  { skin: '#8e5c42', hair: '#241a1e', robe: '#c4a878', trim: '#8c4434', hat: bun(), body: shawl({ dress: '#c8b48c', shawl: '#a4523c', edge: '#d8b060' }), drop: 5 },                                                          // a woman who works in the city
  { skin: '#cf9c74', hair: '#5a4034', robe: '#b8a888', trim: '#6a5848', hat: straw('#d0b070', '#7a4030'), body: smock({ cloth: '#b4a484', trim: '#94805f', over: '#6c5844' }), wide: 1 },                                  // a farm worker from Italy
  { skin: '#a8704e', hair: '#a49c98', robe: '#6a7060', trim: '#3a2a28', hat: bald(), body: coat({ coat: '#6e6a54', shirt: '#dccfb4', tie: 'long', tieC: '#34343e' }), beard: 'goatee', old: 1 },                             // an old teacher
];

export const SCENE = {
  kind: 'stamp', title: 'Rio, 1889: the front page', count: 4,
  goal: 'Print only true news: does it match the reporter\'s notes?',
  items: [
    { // 19.3 (Brazil): slavery ended in 1888; the last nation in the Western Hemisphere to abolish it
      book: '1888: Brazil is the last country in the Americas to end slavery.', pic: chain,
      good: 'Brazil was late to end slavery.', bad: 'Brazil was the first to end slavery.',
      why: 'In 1888 Brazil became the last country in the Americas to end slavery.' },
    { // same: the agitation by abolitionists (both black and white), and slaves who began to resist and run away in large numbers
      book: 'Many enslaved people resisted and ran away. Others spoke up for them.', pic: crowd,
      good: 'Enslaved people fought for their own freedom.', bad: 'Enslaved people only waited to be freed.',
      why: 'People who resisted, and people who spoke up, helped to end slavery.' },
    { // same: in 1889 a nearly bloodless military coup deposed the emperor and established a republic
      book: '1889: The army removes the emperor, Pedro II. There is almost no fighting.', pic: crown,
      good: 'The emperor fell almost without a fight.', bad: 'The emperor beat the army in a long war.',
      why: 'In 1889 the army removed the emperor, and Brazil became a republic.' },
    { // 19.4.2: legal equality came with abolition, but the economic condition of former slaves changed slowly
      book: 'The law now calls freed people equal, but most are still poor.', pic: hut,
      good: 'Equal by law does not yet mean a better life.', bad: 'Freedom made the freed people rich at once.',
      why: 'The law changed in a day. The lives of freed people changed slowly.' },
  ],
  learn: ['The emperor\'s rule leaned on slave owners. It fell soon after slavery.'],
  end: 'Print it! Tomorrow all of Rio reads the truth.',
  scene: {
    key: 'rio', back: shop, people: PEOPLE, deskArt: stone, lamp, lampAt: { x: 34, y: 96 }, page: pad, turn: 'slide', paper: proof, gift: paperRoll,
    light: { x: 110, y: 70,
      back: [[60, 1.14, 1.1, 1], [110, 1.08, 1.02, 0.93], [160, 1, 0.93, 0.87], [215, 0.9, 0.82, 0.82], [280, 0.8, 0.72, 0.78], [340, 0.71, 0.64, 0.74], [999, 0.62, 0.57, 0.7]],
      desk: [[130, 1.18, 1.07, 0.92], [180, 1.08, 0.98, 0.88], [240, 0.96, 0.87, 0.84], [310, 0.84, 0.76, 0.79], [380, 0.74, 0.67, 0.75], [999, 0.66, 0.59, 0.7]] },
    armArt: sleeve('#d6cab4', '#5a4a48'), sealArt: handStamp('#6c3a30', '#2e2830'), padArt: inkTin('#7c7468', '#2e2830'), ink: '#2e2830',
    calm: true, word: 'PRINT', yes: 'Print it', no: 'Do not print',
  },
};

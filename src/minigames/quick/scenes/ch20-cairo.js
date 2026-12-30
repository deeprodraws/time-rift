// The khedive's treasury in Cairo, in the 1870s. People bring letters, and only the honest ones may go into the khedive's file.
// Facts: textbook (Stearns, 8th ed.) 20.2.2, PDF pages 599 and 600 (cotton, hungry peasants, one export, loans, the Suez Canal of 1869).
import { sh, rng } from '../../../fight/paint.js';
import { coat, shawl, smock, fez, turban, topHat, scarf, sleeve, handStamp, inkTin } from './wear.js';

// ---------- the treasury: a cool striped stone room, a lattice window on the bright city, a wall map of the canal ----------
function treasury(p) {
  const { R, P, E } = p, rnd = rng(20), a = '#c8b48e', b = '#a8705a', wood = '#5c3c2c';
  for (let y = 28, i = 0; y < 112; y += 12, i++) { const c = i % 2 ? b : a; R(c, 0, y, 480, 12); R(sh(c, -0.5), 0, y + 11, 480, 1); R(sh(c, 0.35), 0, y, 480, 1); for (let x = (i % 2) * 17; x < 480; x += 36) R(sh(c, -0.45), x, y, 1, 12); }
  // a band of blue tiles along the foot of the wall
  R('#1c1420', 0, 111, 480, 1); R('#3c7480', 0, 112, 480, 34); for (let x = 0; x < 480; x += 14) for (let y = 114; y < 142; y += 14) { P('#5a96a0', [[x + 7, y], [x + 13, y + 6.5], [x + 7, y + 13], [x + 1, y + 6.5]]); R('#d8c898', x + 6, y + 5, 3, 3); R('#2c5864', x, y - 1, 14, 1); }
  // the big arched window: domes and minarets in the noon sun
  P('#1c1420', [[56, 140], [56, 62], [66, 44], [88, 32], [126, 24], [164, 32], [186, 44], [196, 62], [196, 140]]); P(sh(a, 0.6), [[59, 140], [59, 63], [69, 46], [90, 35], [126, 27], [162, 35], [183, 46], [193, 63], [193, 140]]); P('#1c1420', [[66, 128], [66, 65], [75, 50], [94, 40], [126, 33], [158, 40], [177, 50], [186, 65], [186, 128]]);
  P('#9cc0cc', [[67, 127], [67, 65], [76, 51], [94, 41], [126, 34], [158, 41], [176, 51], [185, 65], [185, 127]]); R('#b8d0cc', 67, 78, 118, 14); R('#d4d8c0', 67, 90, 118, 20);
  P('#d8c49c', [[67, 100], [92, 92], [112, 97], [140, 90], [164, 96], [185, 91], [185, 110], [67, 110]]);
  const min = (x, y, c) => { R(c, x, y, 7, 112 - y); R(sh(c, -0.8), x + 4, y, 3, 112 - y); [y + 10, y + 26].forEach(q => { R(sh(c, 0.4), x - 2, q, 11, 2); R(sh(c, -0.9), x - 2, q + 2, 11, 1); }); P(c, [[x, y + 1], [x + 3.5, y - 11], [x + 7, y + 1]]); R('#8c6c3c', x + 3, y - 14, 1, 4); };
  min(88, 62, '#c4a47c'); min(158, 56, '#c4a47c'); const dome = (x, y, r, c) => { E(c, x, y, r, r * 1.05); R(c, x - r, y, r * 2, 26); R(sh(c, -0.8), x + r * 0.35, y, r * 0.65, 26); P(sh(c, -0.8), [[x + r * 0.4, y - r * 0.9], [x + r * 0.8, y - r * 0.5], [x + r, y + 1], [x + r * 0.4, y + 1]]); R(sh(c, -1.1), x - r - 1, y + 2, r * 2 + 2, 2); R('#8c6c3c', x, y - r - 6, 1, 6); };
  dome(124, 82, 15, '#cfae84'); dome(103, 94, 8, '#b8946c'); dome(147, 95, 8, '#b8946c');
  [[67, 24, 106], [88, 20, 110], [106, 34, 107], [138, 22, 111], [158, 28, 105]].forEach(([x, w, y], i) => { const c = ['#c09c74', '#a88460', '#b8926c', '#9c7858', '#b8926c'][i]; R(c, x, y, w - (x + w > 185 ? x + w - 185 : 0), 128 - y); R(sh(c, 0.6), x, y, w - (x + w > 185 ? x + w - 185 : 0), 1); for (let q = x + 4; q < Math.min(x + w, 182) - 3; q += 8) R('#5c4440', q, y + 6, 3, 5); });
  // turned-wood lattice in the lower half, folded back on both sides
  [[67, 20], [165, 20]].forEach(([x, w]) => { R(wood, x, 70, w, 58); for (let y = 73; y < 126; y += 5) for (let q = x + 2; q < x + w - 2; q += 5) R('#c8b890', q, y, 3, 3); for (let y = 72; y < 127; y += 10) for (let q = x + 4; q < x + w - 2; q += 10) R(wood, q, y + 1, 2, 2); R(sh(wood, 0.8), x, 70, w, 1); R(sh(wood, 0.8), x, 70, 1, 58); });
  R(wood, 60, 126, 132, 5); R(sh(wood, 0.9), 60, 126, 132, 1);
  // shelves of old account books
  R('#1c1420', 220, 40, 38, 72); R('#4a3028', 222, 42, 34, 70); [62, 86, 110].forEach((y, j) => { R(sh(wood, 0.5), 222, y, 34, 3); for (let x = 224, i = 0; x < 253; i++) { const w = 4 + (i + j) % 3, h = 13 + (i * 5 + j) % 5, c = ['#7a3a34', '#3e5c5c', '#8a6a3c', '#54445c'][(i + j) % 4]; R(c, x, y - h, w, h); R(sh(c, 0.6), x, y - h, 1, h); R('#c8a85c', x, y - h + 3, w, 1); x += w + 1; } });
  // the map: two seas, and the canal between them
  R('#1c1420', 356, 40, 104, 68); R(wood, 358, 42, 100, 64); R(sh(wood, 0.8), 358, 42, 100, 1); R('#dcc898', 361, 45, 94, 58);
  P('#6c98a0', [[361, 45], [455, 45], [455, 57], [436, 61], [418, 59], [404, 63], [388, 58], [372, 60], [361, 57]]); P('#6c98a0', [[424, 79], [429, 79], [440, 92], [446, 103], [432, 103], [428, 92]]); P('#6c98a0', [[434, 83], [447, 78], [449, 80], [438, 88]]);
  for (let y = 59; y < 80; y += 4) R('#a8342c', 423 + (y > 70 ? 1 : 0), y, 2, 3); R('#8c7450', 392, 62, 1, 40); [[392, 62, -8], [392, 62, 8]].forEach(([x, y, d]) => P('#a4b07c', [[x, y + 14], [x + d, y - 2], [x + d / 2, y - 3], [x + 1, y + 13]])); R('#6c98a0', 391, 72, 2, 31); R('#3c2a30', 389, 73, 5, 5); R('#c4ac78', 361, 101, 94, 2);
  // an iron money chest, open and nearly empty
  R('#1c1420', 268, 114, 72, 30); R('#54505c', 270, 116, 68, 28); R('#7c7884', 270, 116, 68, 1); R('#3c3844', 270, 124, 68, 2); [276, 302, 328].forEach(x => R('#a8843c', x, 116, 4, 28));
}
// a low table, its edge inlaid with shell and dark wood
function inlaid(p, part, { sh }) {
  const { R, P } = p, c = '#6c3e2c', rnd = rng(6); R(c, 0, 0, 480, 130); for (let i = 0; i < 60; i++) R(sh(c, i % 2 ? -0.4 : 0.25), rnd() * 480, 12 + rnd() * 72, 14 + rnd() * 40, 1);
  const band = (y, h) => { R('#2c1c20', 0, y, 480, h); const s = h - 2; for (let x = 0; x < 480; x += s * 2) { P('#d8ccb0', [[x + s, y + 1], [x + s * 2, y + 1 + s / 2], [x + s, y + 1 + s], [x, y + 1 + s / 2]]); R('#a8584c', x + s - 1, y + s / 2, 3, 3); } R('#c09c58', 0, y, 480, 1); R('#8c6c3c', 0, y + h - 1, 480, 1); };
  R(sh(c, 1), 0, 0, 480, 1); band(1, 9); R(sh(c, -0.9), 0, 10, 480, 2); band(82, 10); R(sh(c, -1.2), 0, 95, 480, 35); R(sh(c, 0.5), 0, 94, 480, 1); R('#1c1420', 0, 101, 480, 1);
}
// brass scales for weighing coins: the empty pan hangs high
function scales(p, part, f, { sh }) {
  part(p, 40, 72, ({ R, P, E }, cut) => {
    const b = '#b48c44'; E(b, 20, 68, 11, 4); R(b, 19, 22, 3, 46); E(b, 20, 20, 3, 3); P(b, [[3, 33], [20, 23], [37, 17], [37, 19], [21, 26], [3, 35]]); R(b, 3, 35, 1, 17); R(b, 0, 51, 13, 3); R(b, 36, 19, 1, 15); R(b, 27, 33, 13, 3); cut(); R('#e4c47c', 19, 22, 1, 44); R('#e4c47c', 0, 51, 9, 1); R('#e4c47c', 27, 33, 9, 1); R('#74542c', 24, 66, 10, 6); });
  part(p, 40, 72, ({ R }, cut) => { R('#d8b050', 3, 45, 8, 6); cut(); R('#f4dc90', 3, 45, 8, 1); R('#9c7430', 3, 47, 8, 1); R('#9c7430', 3, 50, 8, 1); });
}
// the account book: green leather, gold corners, ruled in columns
function ledger(p) {
  const { R, P } = p, pg = '#ead8ac'; R('#150c18', 0, 2, 196, 82); R('#2c5448', 1, 3, 194, 80); R('#4c7c68', 1, 3, 194, 1); R('#183830', 1, 80, 194, 3); [[1, 3, 1], [195, 3, -1]].forEach(([x, y, d]) => P('#c8a050', [[x, y], [x + 12 * d, y], [x, y + 12]]));
  [4, 98].forEach((x, s) => { R('#98805c', x, 2, 94, 78); R(pg, x + (s ? 0 : 1), 1, 93, 75); R('#f8ecc8', x + (s ? 0 : 1), 1, 93, 1); R('#c8b080', s ? x : x + 87, 1, 7, 75); R('#98805c', s ? x : x + 92, 1, 2, 75); R('#3c7480', x + 7, 4, 78, 3); for (let q = x + 9; q < x + 82; q += 6) R('#c8a050', q, 5, 3, 1); R('#b8604c', x + 7, 73, 78, 1); });
  [98 + 7, 98 + 87].forEach(x => R('#c89c80', x, 8, 1, 64));
}
const letter = (p, part, { folded }) => {      // good European letter paper with a wax seal
  const { R, E } = p; R('#7c7068', 0, 1, 166, 81); R('#e4e0d0', 0, 0, 165, 80); R('#f6f2e4', 0, 0, 165, 1); R('#c0b8a4', 1, 78, 164, 2); R('#c0b8a4', 163, 1, 2, 79); R('#d2ccba', 55, 1, 1, 77); R('#d2ccba', 110, 1, 1, 77); E('#7c2028', 18, 65, 8, 8); E('#a83438', 17, 64, 7, 7); E('#7c2028', 17, 64, 4, 4); R('#cc6058', 13, 59, 4, 1);
  if (folded) [[24, 118], [18, 130], [40, 86]].forEach(([x, n], i) => { const r = rng(i + 13); for (let q = x; q < x + n;) { const k = 5 + Math.floor(r() * 14); R('#4a4456', q, 14 + i * 12, k, 2); q += k + 4; } });
};
const folder = (p, part) => part(p, 60, 20, ({ R }, cut) => { R('#e4e0d0', 5, 2, 50, 6); R('#8c4438', 2, 5, 56, 13); cut(); R('#b86450', 2, 5, 56, 1); R('#642c2c', 2, 14, 56, 4); R('#d8b868', 28, 5, 4, 13); });

// ---------- ink pictures ----------
const K = '#2e2a38', M = '#7c6a60', G = '#bca47c';
const cotton = ({ R, P, E }) => {         // the landlord's full bales, the farmer's empty bowl
  R(M, 2, 52, 68, 1); [[6, 36], [22, 36], [14, 21]].forEach(([x, y]) => { R(K, x, y, 16, 16); R(G, x + 1, y + 1, 14, 14); R(K, x + 4, y, 2, 16); R(K, x + 10, y, 2, 16); }); [[10, 20], [18, 18], [26, 20]].forEach(([x, y]) => E('#f8ecc8', x, y, 4, 3));
  R(K, 44, 7, 1, 45); E(M, 59, 46, 10, 6); R('#ead8ac', 48, 38, 22, 7); E(K, 59, 45, 10, 3); E(G, 59, 45, 8, 1.8); R(K, 55, 51, 8, 2);
};
const loan = ({ R, P, E }) => {           // coins go one way, cotton comes back the other
  R(M, 2, 52, 68, 1); for (let i = 0; i < 5; i++) { E(K, 12, 47 - i * 5, 9, 4); E(G, 12, 46 - i * 5, 8, 3); } R(K, 50, 30, 20, 21); R(G, 51, 31, 18, 19); R(K, 55, 30, 2, 21); R(K, 63, 30, 2, 21); E('#f8ecc8', 56, 29, 5, 3); E('#f8ecc8', 64, 29, 5, 3);
  R(K, 22, 14, 24, 3); P(K, [[44, 9], [53, 15.5], [44, 22]]); R(M, 27, 40, 20, 3); P(M, [[29, 35], [21, 41.5], [29, 48]]);
};
const canal = ({ R, P }) => {             // a steamship between two sand banks
  R(G, 0, 38, 72, 18); P('#ead8ac', [[27, 38], [45, 38], [66, 56], [6, 56]]); for (let y = 42; y < 55; y += 4) { R(M, 28 - y / 3, y, 10, 1); R(M, 38 + y / 5, y + 2, 9, 1); } P(K, [[22, 26], [50, 26], [46, 43], [26, 43]]); R(M, 26, 30, 20, 2); R('#ead8ac', 28, 19, 16, 7); R(K, 28, 19, 16, 1); for (let x = 30; x < 43; x += 4) R(K, x, 22, 2, 2); R(K, 33, 7, 6, 12); R(G, 33, 9, 6, 2); [[41, 5, 8], [47, 3, 10]].forEach(([x, y, w]) => R(M, x, y, w, 2)); R(K, 24, 12, 1, 14); R(K, 47, 12, 1, 14); R(M, 0, 38, 25, 1); R(M, 47, 38, 25, 1);
};
const price = ({ R, P, E }) => {          // the price line falls, over a single cotton plant
  R(K, 8, 6, 1, 46); R(K, 8, 51, 60, 1); P(K, [[9, 18], [22, 11], [34, 20], [44, 16], [62, 42], [59, 44], [43, 20], [34, 24], [22, 15], [9, 22]]); P(K, [[66, 48], [55, 46], [64, 37]]); R(M, 25, 32, 1, 19); P(M, [[25, 44], [17, 40], [19, 46]]); P(M, [[26, 41], [34, 36], [32, 43]]); [[25, 31], [18, 37], [33, 34]].forEach(([x, y]) => { E(K, x, y, 5, 4); E('#f8ecc8', x, y - 1, 4, 3); });
};

const PEOPLE = [
  { skin: '#b87c54', hair: '#241c20', robe: '#3c4454', trim: '#2a2430', hat: fez('#9c3430'), body: coat({ coat: '#39404e', high: '#39404e', buttons: '#c8a050' }), beard: 'thin' },                        // a treasury clerk
  { skin: '#d8a88c', hair: '#8a7468', robe: '#5c5864', trim: '#2a2430', hat: topHat('#5a5660', '#34303c'), body: coat({ coat: '#4e4a58', shirt: '#e8e2d4', vest: '#9c8c70', tie: 'long', tieC: '#5a2c38' }), beard: 'thin', beardC: '#8a7468', wide: 1 },   // a banker from Europe
  { skin: '#a46a44', hair: '#2c2224', robe: '#5c7484', trim: '#2a2430', hat: turban('#dcd2bc', '#8c4a3c'), body: smock({ cloth: '#5a7486', trim: '#48606e' }), beard: 'long', beardC: '#8c8484', old: 1 },   // a farmer
  { skin: '#ac7048', hair: '#241c20', robe: '#4c4450', trim: '#2a2430', hat: scarf('#3e3848'), body: shawl({ dress: '#5c4450', shawl: '#443c4c', edge: '#8c5c50' }), drop: 5 },                             // a farmer's wife
  { skin: '#bc8058', hair: '#201a20', robe: '#5a4a3a', trim: '#2a2430', hat: fez('#883030'), body: smock({ cloth: '#d0c2a0', trim: '#a8946c', belt: '#8c4438', over: '#5e4a56' }), wide: 1, beard: 'goatee' },    // a cotton merchant
];

export const SCENE = {
  kind: 'stamp', title: 'The khedive\'s treasury', count: 4,
  goal: 'Help Egypt\'s treasurer: does the letter match his book?',
  items: [
    { // 20.2.2: cotton production increased and the landlord class grew fat, the great majority of the peasants went hungry
      book: 'Cotton made the big landowners rich. Most farmers go hungry.', pic: cotton,
      good: 'Only a few people grow rich from cotton.', bad: 'Cotton has made the farmers rich.',
      why: 'Egypt sold more cotton, but most of its farmers went hungry.' },
    { // 20.2.2: financiers lent money because they wanted continued access to Egypt's cheap cotton (and later a share in the canal)
      book: 'Europe\'s bankers lend our ruler money. They want our cheap cotton.', pic: loan,
      good: 'The bankers hope to gain from these loans.', bad: 'The bankers lend only to be kind.',
      why: 'The khedive, Egypt\'s ruler, sank into debt. Europe\'s bankers gained.' },
    { // 20.2.2: completed in 1869, a vital commercial and military link between the European powers and their empires in Asia and East Africa
      book: 'Since 1869 the Suez Canal links Europe to its colonies in Asia.', pic: canal,
      good: 'Europe\'s rulers care a lot about our canal.', bad: 'Europe has no use for our canal.',
      why: 'Europe\'s powers all wanted control of the canal, the way to their colonies.' },
    { // 20.2.2: dependent on a single export, vulnerable to sharp fluctuations in demand and price on the European markets
      book: 'We sell almost only cotton. Buyers in Europe decide its price.', pic: price,
      good: 'A low cotton price would hurt Egypt.', bad: 'Egypt is safe if the cotton price falls.',
      why: 'Egypt lived from one crop, so a low price in Europe hurt everyone.' },
  ],
  learn: ['Cotton, loans and the canal gave Europe more and more power in Egypt.'],
  end: 'The file is honest. Now the khedive can see who gains.',
  scene: {
    key: 'cairo', back: treasury, people: PEOPLE, deskArt: inlaid, lamp: scales, lampAt: { x: 34, y: 97 }, page: ledger, paper: letter, gift: folder,
    light: { x: 126, y: 70,
      back: [[66, 1.2, 1.18, 1.1], [100, 1.06, 1.05, 1.02], [140, 0.94, 0.94, 0.97], [190, 0.84, 0.85, 0.92], [250, 0.75, 0.77, 0.87], [310, 0.68, 0.7, 0.83], [999, 0.62, 0.64, 0.8]],
      desk: [[110, 1.22, 1.18, 1.08], [150, 1.1, 1.07, 1.01], [210, 0.96, 0.94, 0.95], [280, 0.84, 0.83, 0.89], [350, 0.74, 0.74, 0.84], [999, 0.66, 0.67, 0.8]] },
    armArt: sleeve('#2f4c50', '#dcd2bc', '#c8a050'), sealArt: handStamp('#b48c44', '#7a2430'), padArt: inkTin('#b48c44', '#7a2430'), ink: '#7a2430',
    calm: true, word: 'FILED', yes: 'File it', no: 'Send it back',
  },
};

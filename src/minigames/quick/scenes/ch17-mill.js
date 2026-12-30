// The cotton mill (Britain, about the 1830s). You write a report on the mill, and the workers and owners bring their statements.
// Facts: textbook (Stearns, 8th ed.) 17.3, PDF page 505 (steam, factories, child labor, wages, smoke, limits on child labor by the 1830s).
import { sh, rng } from '../../../fight/paint.js';
import { coat, shawl, short, flatcap, topHat, mobcap, bald, sleeve, handStamp, inkTin } from './wear.js';

// ---------- the mill office: a tall window on the smoky town, and a glass wall over the weaving floor ----------
function office(p) {
  const { R, P, E } = p, rnd = rng(17), wall = '#8d9088', wood = '#4e4038', iron = '#3c4450';
  R(wall, 0, 0, 480, 150); for (let y = 36; y < 140; y += 8) { R(sh(wall, -0.35), 0, y, 480, 1); for (let x = (y / 8 % 2) * 9; x < 480; x += 18) R(sh(wall, -0.35), x, y, 1, 8); }
  for (let i = 0; i < 30; i++) R(sh(wall, 0.25), rnd() * 30 * 16, 36 + Math.floor(rnd() * 12) * 8 + 1, 15, 6);
  // the window: grey sky, brick mills, three chimneys
  R('#171420', 19, 28, 120, 100); R(wood, 21, 30, 116, 96); R('#aab2b4', 25, 30, 108, 92); R('#bcc2be', 25, 78, 108, 20); R('#9aa3a8', 25, 30, 108, 20);
  const brick = '#74584e'; [[34, 62], [66, 52], [112, 58]].forEach(([x, y], i) => {
    const s = ['#7d858c', '#6c747e', '#8b9296'][i]; [[0, -4, 6, 3], [7, -9, 9, 5], [18, -13, 12, 6], [32, -17, 13, 6], [46, -21, 12, 5]].forEach(([dx, dy, rx, ry]) => { if (x + dx + rx < 134) E(s, x + dx + 3, y + dy + 1, rx, ry); });
    P(brick, [[x, y], [x + 6, y], [x + 8, 100], [x - 2, 100]]); P(sh(brick, -0.8), [[x + 4, y], [x + 6, y], [x + 8, 100], [x + 4, 100]]); R(sh(brick, -1.2), x - 1, y, 8, 2); });
  [[25, 88, 40], [68, 82, 40], [104, 90, 29]].forEach(([x, y, w], i) => { const b = sh(brick, i === 1 ? -0.3 : 0); R(b, x, y, w, 122 - y); R(sh(b, -0.8), x, y, w, 2); for (let a = x + 3; a < x + w - 4; a += 7) for (let q = y + 6; q < 120; q += 9) { R('#3a3440', a, q, 4, 5); if ((a + q) % 4 === 0) R('#c0a878', a, q, 4, 5); } });
  R(wood, 77, 30, 4, 92); R(wood, 25, 62, 108, 3); R(wood, 25, 93, 108, 3); R(sh(wood, 0.8), 77, 30, 1, 92); R(sh(wood, 0.8), 25, 62, 108, 1); R(sh(wood, 0.8), 25, 93, 108, 1); R(sh(wood, 0.6), 17, 126, 124, 5); R(sh(wood, -0.8), 17, 130, 124, 2);
  // the glass wall over the weaving floor
  R('#171420', 162, 28, 304, 92); R('#5f6a70', 166, 30, 296, 86); R('#6f7b80', 166, 58, 296, 20);
  [[200, 1], [262, 2], [330, 3], [396, 4], [440, 5]].forEach(([x], i) => { R('#8b979a', x - 8, 48, 14, 20); R('#5f6a70', x - 2, 48, 1, 20); R('#5f6a70', x - 8, 57, 14, 1); });    // far windows
  R(iron, 166, 40, 296, 3); R(sh(iron, 0.9), 166, 40, 296, 1);                                       // the shaft that turns every loom
  for (let j = 0; j < 2; j++) for (let i = 0; i < 7 - j; i++) {                                      // looms in two rows, each on its own belt
    const s = j ? 1.35 : 1, w = 26 * s, h = 13 * s, x = (j ? 172 : 170) + i * (j ? 51 : 43), y = j ? 95 : 80, c = j ? '#39414c' : '#4b555e';
    R(sh(c, 0.4), x + w * 0.7, 43, 2, y - 40); R('#2c323c', x + w * 0.7 - 2, 37, 6, 9);
    R(c, x, y, w, h); R(sh(c, 0.9), x, y, w, 1); R('#c9c6b8', x + 3, y + 3, w - 7, h * 0.45); R('#a4a49c', x + 3, y + 3 + h * 0.3, w - 7, 2); R(sh(c, -0.9), x, y + h, 3, 5 * s); R(sh(c, -0.9), x + w - 3, y + h, 3, 5 * s); R(sh(c, 0.5), x, y - 5, 2, 5); R(sh(c, 0.5), x + w - 2, y - 5, 2, 5); R(sh(c, 0.5), x, y - 6, w, 2);
    if ((i + j) % 2) { const a = x + w + 5; R('#2e2c38', a, y - 4, 6 * s, 17 * s); R('#a88a74', a + 1, y - 9, 4, 5); R(j ? '#7c6458' : '#6e6a70', a, y - 4, 6 * s, 6 * s); }      // a weaver
  }
  [222, 316, 408].forEach(x => { R(iron, x, 30, 5, 86); R(sh(iron, 0.8), x, 30, 1, 86); R(sh(iron, 0.4), x - 2, 43, 9, 3); });
  [162, 258, 362, 462].forEach(x => { R(wood, x, 28, 5, 92); R(sh(wood, 0.7), x, 28, 1, 92); }); R(wood, 162, 116, 305, 6); R(sh(wood, 0.7), 162, 116, 305, 1);
  R('#5c5a56', 0, 132, 480, 12); R(sh('#5c5a56', 0.6), 0, 132, 480, 1);
}
// a sloping clerk's desk: green leather set in oak
function clerkDesk(p, part, { sh }) {
  const { R } = p, oak = '#7a5a3e', hide = '#3f5548', rnd = rng(4);
  R(oak, 0, 0, 480, 130); R(sh(oak, 1), 0, 0, 480, 1); R(sh(oak, 0.5), 0, 1, 480, 1); for (let i = 0; i < 24; i++) R(sh(oak, -0.5), rnd() * 480, i % 2 ? 3 + rnd() * 3 : 89 + rnd() * 5, 20 + rnd() * 40, 1);
  R(sh(oak, -1.2), 0, 8, 480, 80); R(hide, 0, 9, 480, 78); R('#b49a5c', 0, 11, 480, 1); R('#b49a5c', 0, 84, 480, 1); for (let i = 0; i < 70; i++) R(sh(hide, i % 2 ? 0.25 : -0.3), rnd() * 480, 14 + rnd() * 68, 2 + rnd() * 5, 1);
  R(sh(oak, 0.5), 0, 95, 480, 2); R(sh(oak, -1), 0, 97, 480, 33); R('#150c18', 0, 102, 480, 1);
}
// bobbins of cotton thread in a tray
function bobbins(p, part, f, { sh }) {
  const one = (x, y, c) => part(p, 40, 72, ({ R }, cut) => { R('#7a5236', x, y, 10, 3); R('#7a5236', x, y + 21, 10, 3); R(c, x + 1, y + 3, 8, 18); R('#7a5236', x + 3, y - 3, 4, 3); cut(); R(sh(c, -0.9), x + 6, y + 3, 4, 18); for (let q = y + 5; q < y + 21; q += 3) R(sh(c, -0.4), x + 1, q, 8, 1); R(sh('#7a5236', 0.8), x, y, 6, 1); });
  one(20, 32, '#c9c4b2'); one(8, 40, '#e0dac8'); one(26, 44, '#d4ceba');
}
// a ruled notebook with a red margin
function notebook(p, part, { sh }) {
  const { R } = p, pg = '#e0d8c0', d = '#bfb498';
  R('#150c18', 0, 2, 196, 82); R('#54302e', 1, 3, 194, 80); R('#7a4a42', 1, 3, 194, 1); [[0, 2], [185, 2], [0, 73], [185, 73]].forEach(([x, y]) => R('#a8874c', x + 1, y + 1, 10, 10));
  [4, 99].forEach((x, s) => { R('#8d8068', x, 2, 92, 79); R(pg, x, 1, 92, 77); R('#f2ecd8', x, 1, 92, 1); R(d, s ? x : x + 86, 1, 6, 77); R('#8d8068', s ? x : x + 90, 1, 2, 77); for (let y = 13; y < 76; y += 10) R('#b9bcb4', x + (s ? 7 : 2), y, 82, 1); });
}
const report = (p, part, { folded }) => {      // cheap grey-white paper, folded once
  const { R } = p; R('#6d6a66', 0, 1, 166, 81); R('#dcd8cc', 0, 0, 165, 80); R('#f0ede2', 0, 0, 165, 1); R('#f0ede2', 0, 0, 1, 80); R('#b8b4a6', 1, 78, 164, 2); R('#b8b4a6', 163, 1, 2, 79); R('#c8c4b6', 1, 40, 162, 1); R('#eae6da', 1, 41, 162, 1);
  if (folded) [[24, 118], [18, 130], [40, 86]].forEach(([x, n], i) => { const r = rng(i + 3); for (let q = x; q < x + n;) { const k = 5 + Math.floor(r() * 14); R('#4c4a54', q, 16 + i * 11, k, 2); q += k + 4; } });
};

// ---------- pencil pictures ----------
const K = '#33303c', M = '#7c7880', G = '#b0aa9e';
const engine = ({ R, P, E }) => {       // one big wheel, its belts, and the looms it turns
  R(M, 0, 52, 72, 1); E(K, 17, 32, 16, 16); E('#e0d8c0', 17, 32, 13, 13); R(K, 16, 18, 2, 28); R(K, 3, 31, 28, 2); E(K, 17, 32, 3, 3); R(G, 6, 46, 22, 6); R(K, 6, 46, 22, 1);
  P(K, [[17, 16], [66, 7], [66, 9], [18, 18]]); [44, 62].forEach(x => { R(K, x, 8, 1, 26); R(K, x + 3, 9, 1, 25); }); [37, 56].forEach(x => { R(K, x, 34, 15, 2); R(G, x + 1, 36, 13, 9); R(M, x + 1, 40, 13, 1); R(K, x, 45, 2, 7); R(K, x + 13, 45, 2, 7); });
};
const child = ({ R, P, E }) => {        // a child beside a tall loom
  R(M, 0, 53, 72, 1); R(K, 30, 4, 38, 3); R(K, 30, 4, 3, 49); R(K, 65, 4, 3, 49); R(G, 33, 16, 32, 20); for (let x = 35; x < 65; x += 3) R(M, x, 7, 1, 29); R(K, 33, 36, 32, 3); R(K, 33, 15, 32, 2); R(M, 33, 45, 32, 2);
  E(K, 15, 26, 5, 5); E(G, 15, 28, 4, 4); P(K, [[9, 25], [21, 25], [19, 21], [11, 21]]); R(K, 13, 28, 1, 1); R(K, 17, 28, 1, 1); P(M, [[11, 33], [20, 33], [22, 45], [9, 45]]); R(K, 11, 33, 9, 1); P(K, [[19, 34], [31, 31], [31, 33], [20, 37]]); R(K, 11, 45, 3, 8); R(K, 17, 45, 3, 8);
};
const pay = ({ R, E }) => {             // three weeks of pay: each pile of coins is smaller
  R(M, 2, 51, 68, 1); [[14, 8], [36, 5], [58, 2]].forEach(([x, n]) => { for (let i = 0; i < n; i++) { const y = 48 - i * 5; E(K, x, y, 10, 4); E(G, x, y - 1, 9, 3); E(M, x, y - 1, 5, 1.5); } });
};
const smoke = ({ R, P, E }) => {        // chimneys smoking over small houses, the sun only half seen
  E(G, 54, 13, 9, 9); [[14, 22], [32, 16], [50, 25]].forEach(([x, y]) => { [[2, -3, 5, 3], [9, -7, 8, 4], [19, -10, 9, 4]].forEach(([a, b, c, d]) => E(M, x + a, y + b, c, d)); P(K, [[x, y], [x + 4, y], [x + 6, 40], [x - 2, 40]]); });
  R(K, 4, 36, 64, 16); for (let x = 7; x < 64; x += 7) { R(G, x, 40, 3, 4); R(G, x, 47, 3, 4); } R(M, 0, 53, 72, 1);
};

const PEOPLE = [
  { skin: '#c99a7c', hair: '#4a3226', robe: '#5c5148', trim: '#3a3230', hat: flatcap('#5b5650'), body: coat({ coat: '#565049', shirt: '#b9b3a4', vest: '#6e5a48', tie: 'scarf', tieC: '#8a4238', buttons: '#2c2830' }), beard: 'thin' },      // a weaver
  { skin: '#d8ab8e', hair: '#6a4630', robe: '#59606e', trim: '#3a3230', hat: mobcap('#d2cec2'), body: shawl({ dress: '#4c5564', shawl: '#7c5a50', edge: '#a08468' }), drop: 5 },                                                     // a spinner
  { skin: '#d3a488', hair: '#a8a0a0', robe: '#34323e', trim: '#3a3230', hat: topHat('#2b2833', '#4a3e4c'), body: coat({ coat: '#34323e', shirt: '#dcd8cc', vest: '#7a6a44', tie: 'bow', tieC: '#ded8cc' }), wide: 1, old: 1 },         // the mill owner
  { skin: '#dcae90', hair: '#7c4c2c', robe: '#6a6256', trim: '#3a3230', hat: short('curl'), body: coat({ coat: '#6e6a62', shirt: '#c4beae', apron: '#8c8272' }), drop: 13 },                                                          // a boy from the spinning room
  { skin: '#bf8f72', hair: '#8e8488', robe: '#3e4c54', trim: '#3a3230', hat: bald(), body: coat({ coat: '#3f4c56', shirt: '#cdc8ba', vest: '#54483e', tie: 'long', tieC: '#5a3038' }), beard: 'goatee', old: 1 },                        // the engineer
];

export const SCENE = {
  kind: 'stamp', title: 'The mill report', count: 4,
  goal: 'Write a true report: does the paper match your notes?',
  items: [
    { // 17.3: steam power required factory units, grouping a large number of workers near the engine itself
      book: 'One steam engine turns every machine. Workers must be near it.', pic: engine,
      good: 'We must leave home to work beside the engine.', bad: 'The steam engine lets us weave at home.',
      why: 'Steam engines brought work out of the home and into the factory.' },
    { // 17.3: early factories seemed to require cheap labor, and child labor played a substantial role; by the 1830s it prompted concern and legal limits
      book: 'Machines cost a lot, so owners want cheap workers. Many are children.', pic: child,
      good: 'Children work here because they cost less.', bad: 'Only grown-ups work in this mill.',
      why: 'Many children worked in mills. From the 1830s, laws began to limit it.' },
    { // 17.3: the pace of work went up, wages tended to drop
      book: 'The machines set a faster pace, but the pay is going down.', pic: pay,
      good: 'We work faster now, and we earn less.', bad: 'We work faster now, so we earn more.',
      why: 'In the first factories, work got faster while pay often fell.' },
    { // 17.3: smoke could choke the air; a permanent haze blocked sunlight and promoted diseases like rickets, a bone deformity
      book: 'Smoke hides the sun all day. Children here get weak bones.', pic: smoke,
      good: 'The smoke in this city makes people ill.', bad: 'The smoke in this city does no harm.',
      why: 'Factory smoke blocked the sunlight, and that caused a bone disease.' },
  ],
  learn: ['Factories made far more cloth, but the first workers paid a high price.'],
  end: 'A true report. Now people far from the mill will know.',
  scene: {
    key: 'mill', back: office, people: PEOPLE, deskArt: clerkDesk, lamp: bobbins, lampAt: { x: 40, y: 98 }, page: notebook, paper: report,
    light: { x: 80, y: 70,
      back: [[70, 1.16, 1.17, 1.15], [110, 1.07, 1.08, 1.08], [150, 0.99, 1, 1.03], [200, 0.9, 0.92, 0.97], [260, 0.81, 0.84, 0.91], [330, 0.73, 0.76, 0.85], [999, 0.66, 0.69, 0.8]],
      desk: [[130, 1.12, 1.12, 1.1], [180, 1.03, 1.03, 1.03], [240, 0.94, 0.95, 0.98], [310, 0.85, 0.87, 0.92], [380, 0.77, 0.79, 0.87], [999, 0.7, 0.72, 0.82]] },
    armArt: sleeve('#3b3a48', '#d5d2c8', '#a8987a'), sealArt: handStamp('#8a5a38', '#2c4a7a'), padArt: inkTin('#6c7480', '#2c4a7a'), ink: '#2c4a7a',
    calm: true, word: 'TRUE', yes: 'Add to report', no: 'Send it back',
  },
};

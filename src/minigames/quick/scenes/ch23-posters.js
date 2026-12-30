// The office of a foreign newspaper at night, in the late 1930s. Colleagues bring claims they saw on posters or heard, and the reporter's photo files show the truth.
// Facts: textbook (Stearns, 8th ed.) 23.4 and 23.5.1, PDF pages 725 to 727 (the Nazi vote, attacks on Jews, Ethiopia 1935, Guernica 1937).
// The hateful lies themselves are never shown as a paper to stamp, only named and rejected in the reason line.
import { sh, rng } from '../../../fight/paint.js';
import { coat, short, bald, bob, bun, fedora, flatcap, sleeve, handStamp, inkTin } from './wear.js';

// ---------- the news office: rain on the window, bare red banners across the street, a wall map, a radio, a typewriter ----------
function newsroom(p) {
  const { R, P, E } = p, rnd = rng(23), wall = '#56605c', wood = '#4a3430';
  R(wall, 0, 0, 480, 150); for (let x = 0; x < 480; x += 12) R(sh(wall, -0.25), x, 30, 1, 70); R('#3c3032', 0, 100, 480, 50); R('#6c4c40', 0, 99, 480, 2); for (let x = 6; x < 480; x += 34) { R('#2c2228', x, 106, 28, 1); R('#2c2228', x, 106, 1, 34); R('#54403c', x + 27, 107, 1, 34); }
  // the window: wet street, stone building with long banners, a cone of lamplight
  R('#16101a', 74, 28, 150, 100); R(wood, 76, 30, 146, 96); R('#28304a', 81, 30, 136, 90); R('#343e5a', 81, 60, 136, 30);
  R('#3c4058', 96, 38, 88, 82); R('#4c5068', 96, 38, 88, 2); R('#2c3048', 172, 40, 12, 80); for (let x = 101; x < 170; x += 14) for (let y = 45; y < 104; y += 15) { R('#20243a', x, y, 6, 9); if ((x + y) % 5 === 0) R('#c89c54', x, y, 6, 9); } R('#2c3048', 81, 56, 15, 64); R('#242a40', 184, 50, 33, 70); for (let y = 58; y < 110; y += 14) for (let x = 189; x < 214; x += 9) R((x + y) % 4 ? '#1a1e32' : '#b0884c', x, y, 4, 7);
  [108, 136, 164].forEach(x => { R('#1a1626', x - 1, 40, 10, 58); R('#8c2c30', x, 41, 8, 56); R('#6c2028', x + 5, 41, 3, 56); R('#ac4440', x, 41, 1, 56); });
  R('#242a3e', 81, 112, 136, 8); [[90, 14], [128, 9], [150, 20], [196, 12]].forEach(([x, w]) => R('#7c6c5c', x, 114 + x % 3, w, 1)); R('#16121e', 199, 74, 2, 40); R('#16121e', 193, 73, 10, 2); P('#6c6450', [[192, 76], [198, 76], [208, 113], [182, 113]], 0.5); R('#ffe0a0', 192, 75, 6, 2);
  for (let i = 0; i < 70; i++) { const x = 82 + rnd() * 133, y = 31 + rnd() * 84; R('#7484a0', x, y, 1, 3); if (i % 3 === 0) R('#7484a0', x - 1, y + 3, 1, 2); }
  R(wood, 147, 30, 4, 90); R(wood, 81, 68, 136, 3); R('#74584c', 147, 30, 1, 90); R('#74584c', 81, 68, 136, 1); R(wood, 70, 120, 158, 6); R('#74584c', 70, 120, 158, 1);
  // the wall map with pins and thread
  R('#16101a', 348, 38, 118, 60); R('#8c7c60', 350, 40, 114, 56); R('#6c8088', 351, 41, 112, 54);
  P('#b0a078', [[372, 41], [463, 41], [463, 82], [440, 78], [432, 84], [424, 76], [416, 70], [408, 66], [396, 68], [390, 76], [372, 80], [364, 74], [366, 64], [380, 60], [376, 52]]); P('#b0a078', [[404, 66], [410, 68], [420, 80], [416, 83], [408, 74]]); P('#b0a078', [[364, 95], [366, 87], [392, 82], [404, 88], [430, 90], [463, 86], [463, 95]]); P('#b0a078', [[356, 62], [358, 48], [364, 44], [366, 56], [364, 62]]);
  [[[396, 41], [394, 66]], [[420, 41], [418, 70]], [[380, 60], [396, 62]], [[420, 56], [462, 54]]].forEach(([[a, b], [c, d]]) => P('#8c7c5c', [[a, b], [a + 1, b], [c + 1, d + 1], [c, d + 1]])); R('#8c7c5c', 420, 56, 43, 1);
  [[376, 70], [408, 52], [412, 74], [446, 93]].forEach(([x, y]) => { R('#16101a', x - 1, y - 1, 4, 4); R('#d04c40', x, y, 2, 2); });
  // pinned photographs
  [[236, 42, 22, 17], [234, 66, 18, 22]].forEach(([x, y, w, h], i) => { R('#16101a', x - 1, y - 1, w + 2, h + 2); R('#d4ccb8', x, y, w, h); R('#5c5a5c', x + 2, y + 2, w - 4, h - 4); R('#8c8880', x + 2, y + 2, w - 4, (h - 4) / 2); R('#34323a', x + 5 + i, y + h / 2 - 1, 5, h / 2 - 1); R('#d04c40', x + w / 2, y - 1, 2, 2); });
  // a side table with a radio and a typewriter
  R('#16101a', 352, 126, 128, 24); R('#5c4038', 352, 128, 128, 22); R('#8c6450', 352, 128, 128, 1);
  P('#16101a', [[358, 128], [358, 110], [364, 103], [390, 103], [396, 110], [396, 128]]); P('#7c5038', [[360, 127], [360, 111], [365, 105], [389, 105], [394, 111], [394, 127]]); P('#a4704c', [[360, 111], [365, 105], [380, 105], [366, 107], [361, 114]]); E('#2c2028', 371, 115, 7, 7); for (let y = 110; y < 121; y += 3) R('#94785c', 366, y, 11, 1); R('#e0b060', 382, 110, 9, 5); R('#2c2028', 386, 110, 1, 5); R('#2c2028', 383, 119, 3, 3); R('#2c2028', 388, 119, 3, 3);
  R('#d8d0bc', 418, 100, 28, 14); R('#a89c8c', 440, 100, 6, 14); for (let y = 103; y < 111; y += 3) R('#5c5458', 421, y, 16, 1); R('#16101a', 408, 111, 48, 6); R('#4c4c58', 409, 112, 46, 3); P('#16101a', [[412, 116], [452, 116], [458, 128], [406, 128]]); P('#34343e', [[414, 117], [450, 117], [455, 127], [409, 127]]); for (let y = 0; y < 3; y++) for (let x = 0; x < 9; x++) R('#b8b0a4', 415 - y * 1.5 + x * (4 + y * 0.3), 118 + y * 3, 2, 2);
}
// a scratched steel desk with a green blotter
function desk(p, part, { sh }) {
  const { R, E } = p, c = '#4c4a50', rnd = rng(12); R(c, 0, 0, 480, 130); R(sh(c, 1.2), 0, 0, 480, 1); R(sh(c, 0.5), 0, 1, 480, 2); for (let i = 0; i < 50; i++) R(sh(c, i % 2 ? 0.35 : -0.35), rnd() * 480, 5 + rnd() * 86, 6 + rnd() * 24, 1);
  R('#1c1620', 208, 7, 194, 84); R('#38504c', 210, 8, 190, 82); R('#4c6860', 210, 8, 190, 1); R('#6c4438', 210, 8, 9, 82); R('#6c4438', 391, 8, 9, 82); R('#94644c', 210, 8, 9, 1); for (let i = 0; i < 30; i++) R(i % 2 ? '#304440' : '#445c56', 222 + rnd() * 150, 12 + rnd() * 74, 3 + rnd() * 14, 1);
  E(sh(c, -0.9), 448, 20, 13, 5); E('#1c1620', 448, 17, 11, 4.5); E('#d0c4ac', 448, 14, 11, 4.5); E('#3c2420', 448, 14, 9, 3); R(sh(c, 0.6), 0, 93, 480, 2); R(sh(c, -1), 0, 95, 480, 35); R('#16101a', 0, 101, 480, 1);
}
// a desk lamp with a green glass shade
function lamp(p, part, f) {
  part(p, 40, 72, ({ R, P, E }, cut) => { E('#a8843c', 20, 67, 12, 4); R('#a8843c', 19, 30, 3, 36); cut(); R('#e0c070', 19, 30, 1, 34); E('#d8b45c', 16, 66, 5, 1.5); R('#6c4c2c', 25, 66, 8, 6); });
  part(p, 40, 72, ({ P }, cut) => { P('#3c7c5c', [[8, 16], [32, 16], [38, 28], [2, 28]]); cut(); P('#64a878', [[8, 16], [18, 16], [14, 28], [2, 28]]); P('#28583f', [[28, 16], [33, 16], [39, 29], [30, 29]]); }); p.R(f ? '#f0d898' : '#fff0c0', 5, 28, 30, 2); p.R('#e0b868', 9, 30, 22, 1);
}
// a photo print and its typed note, clipped in a file
function file(p) {
  const { R } = p; R('#16101a', 0, 0, 197, 85); R('#a4845c', 1, 2, 194, 81); R('#c4a478', 1, 2, 194, 1); R('#806244', 1, 79, 194, 4);
  R('#6c5038', 7, 6, 84, 71); R('#e4dcc8', 5, 4, 84, 70); R('#f6f0e0', 5, 4, 84, 1); R('#b4a890', 5, 72, 84, 2); R('#b4a890', 87, 5, 2, 69);
  R('#6c5038', 102, 5, 89, 73); R('#ece2c6', 100, 3, 89, 73); R('#faf4e0', 100, 3, 89, 1); R('#c4b490', 100, 74, 89, 2); R('#c4b490', 187, 4, 2, 72); R('#16101a', 38, 0, 14, 9); R('#a0a0a8', 39, 0, 12, 8); R('#d4d4d8', 39, 0, 12, 1);
}
const claim = (p, part, { folded }) => {       // a cheap printed handbill
  const { R } = p, r = rng(6); R('#54443c', 0, 1, 166, 81); R('#d8c8a4', 0, 0, 165, 80); R('#ecdcb8', 0, 0, 165, 1); R('#b09c78', 1, 78, 164, 2); R('#b09c78', 163, 1, 2, 79); R('#a03834', 5, 5, 154, 3); R('#a03834', 5, 73, 86, 2); for (let i = 0; i < 30; i++) R(i % 2 ? '#ccba94' : '#e2d2ae', 3 + r() * 150, 10 + r() * 60, 3 + r() * 7, 1);
  if (folded) [[24, 118], [36, 94]].forEach(([x, n], i) => { for (let q = x; q < x + n;) { const k = 7 + Math.floor(r() * 12); R('#4a3438', q, 19 + i * 14, k, 5); q += k + 5; } });
};
const paperRoll = (p, part) => part(p, 60, 20, ({ R }, cut) => { R('#d8d0bc', 3, 2, 54, 16); cut(); R('#ece6d4', 3, 2, 54, 1); R('#a89c88', 3, 14, 54, 4); R('#2c2630', 8, 4, 44, 4); R('#6c6668', 8, 10, 13, 4); for (let y = 10; y < 14; y += 2) R('#8c847c', 24, y, 28, 1); });

// ---------- black and white photographs (72 x 58, painted to the edge) ----------
const g = ['#1e1c24', '#3c3a42', '#625f64', '#8e8a88', '#b8b2a8', '#dcd6c8'];
const votes = ({ R, P, E }) => {          // counting the votes: a box, and many different piles
  R(g[2], 0, 0, 72, 58); R(g[3], 0, 0, 72, 22); R(g[4], 46, 4, 20, 16); R(g[3], 55, 4, 2, 16); R(g[1], 0, 38, 72, 20); R(g[3], 0, 38, 72, 1); [[14, 13], [36, 12]].forEach(([x, y]) => { E(g[4], x, y, 5, 6); E(g[1], x, y - 4, 5, 3); P(g[0], [[x - 10, 38], [x - 8, y + 9], [x - 3, y + 6], [x + 3, y + 6], [x + 8, y + 9], [x + 10, 38]]); P(g[5], [[x - 2, y + 6], [x + 2, y + 6], [x, y + 13]]); });
  R(g[0], 44, 25, 24, 21); R(g[4], 45, 26, 22, 19); R(g[5], 45, 26, 22, 2); R(g[3], 61, 28, 6, 17); R(g[0], 50, 27, 11, 2); R(g[5], 52, 20, 7, 7); [[4, 5], [16, 3], [28, 4]].forEach(([x, n]) => { for (let i = 0; i < n; i++) { R(g[5], x + i % 2, 50 - i * 2, 9, 1); R(g[2], x + i % 2, 51 - i * 2, 9, 1); } });
};
const shop = ({ R, P }) => {              // a family's shop, its window broken and its door nailed shut
  R(g[3], 0, 0, 72, 58); for (let y = 3; y < 48; y += 5) R(g[2], 0, y, 72, 1); R(g[1], 4, 6, 64, 8); R(g[2], 4, 6, 64, 1); R(g[0], 5, 17, 38, 27); P(g[4], [[6, 18], [17, 18], [12, 24], [14, 30], [6, 37]]); P(g[4], [[42, 18], [31, 18], [36, 23], [33, 27], [42, 34]]); P(g[3], [[6, 43], [6, 40], [15, 36], [20, 43]]); P(g[3], [[30, 43], [38, 38], [42, 43]]); R(g[1], 20, 34, 8, 9);
  R(g[0], 48, 17, 17, 32); R(g[2], 50, 19, 13, 30); P(g[4], [[46, 24], [67, 32], [67, 36], [46, 28]]); P(g[4], [[46, 42], [67, 33], [67, 37], [46, 46]]); R(g[2], 0, 48, 72, 10); R(g[4], 0, 48, 72, 1); [[10, 51], [17, 54], [26, 50], [31, 54], [38, 52]].forEach(([x, y]) => P(g[5], [[x, y], [x + 5, y + 1], [x + 2, y + 3]]));
};
const ruins = ({ R, P, E }) => {          // burnt walls of a town, planes far above
  R(g[4], 0, 0, 72, 58); R(g[3], 0, 24, 72, 34); [[44, 26, 13, 8], [54, 15, 13, 8], [63, 6, 12, 7]].forEach(([x, y, a, b]) => { E(g[2], x, y, a, b); E(g[3], x - 3, y - 2, a - 5, b - 3); }); [[8, 8], [20, 5], [32, 9]].forEach(([x, y]) => { R(g[0], x - 5, y, 11, 1); R(g[0], x, y - 2, 1, 7); R(g[0], x - 2, y + 4, 5, 1); });
  P(g[1], [[2, 52], [2, 22], [6, 27], [10, 20], [15, 30], [22, 27], [24, 52]]); P(g[2], [[2, 52], [2, 22], [6, 27], [8, 24], [8, 52]]); [[10, 32], [17, 33], [10, 42], [17, 42]].forEach(([x, y]) => R(g[4], x, y, 4, 6)); P(g[0], [[42, 52], [42, 30], [47, 24], [52, 34], [58, 28], [63, 38], [68, 36], [68, 52]]); [[46, 36], [55, 38], [46, 45], [61, 44]].forEach(([x, y]) => R(g[3], x, y, 4, 5));
  R(g[2], 0, 50, 72, 8); for (let i = 0; i < 16; i++) P(i % 3 ? g[1] : g[4], [[i * 5 - 2, 56], [i * 5 + 1, 48 + (i * 7) % 5], [i * 5 + 5, 57]]);
};
const invade = ({ R, P, E }) => {         // tanks and soldiers cross a dry plain toward round highland houses
  R(g[5], 0, 0, 72, 58); P(g[4], [[0, 24], [12, 12], [22, 12], [30, 20], [44, 8], [58, 8], [72, 20], [72, 34], [0, 34]]); P(g[3], [[44, 8], [58, 8], [72, 20], [72, 34], [54, 30]]); R(g[3], 0, 30, 72, 28); R(g[4], 0, 30, 72, 2);
  [[54, 27], [65, 30]].forEach(([x, y]) => { R(g[4], x - 5, y, 10, 7); R(g[2], x + 1, y, 4, 7); P(g[1], [[x - 7, y + 1], [x + 7, y + 1], [x, y - 7]]); R(g[0], x - 1, y + 2, 3, 5); });
  P(g[0], [[4, 50], [2, 44], [6, 39], [28, 39], [34, 44], [31, 50]]); R(g[2], 6, 40, 21, 3); E(g[1], 17, 36, 7, 5); R(g[0], 22, 34, 16, 2); for (let x = 7; x < 31; x += 6) E(g[3], x, 47, 2, 2); for (let i = 0; i < 5; i++) { const x = 38 + i * 7, y = 42 + (i % 2) * 4; E(g[1], x, y, 2, 2); R(g[0], x - 1, y + 2, 4, 6); R(g[0], x + 2, y - 4, 1, 8); } R(g[2], 0, 53, 72, 1);
};
const glasses = base => (p, part, tools) => { base(p, part, tools); const { R } = p, c = '#2a2028'; [33, 46].forEach(x => { R(c, x, 26, 9, 1); R(c, x, 33, 9, 1); R(c, x, 27, 1, 6); R(c, x + 8, 27, 1, 6); }); R(c, 42, 28, 4, 1); };

const PEOPLE = [
  { skin: '#d4a285', hair: '#5c3828', robe: '#4c5a6c', trim: '#2a2430', hat: bob(), body: coat({ coat: '#4c5c70', shirt: '#d8d2c4', tie: 'scarf', tieC: '#a4804c' }), drop: 5 },                                     // a reporter
  { skin: '#c89478', hair: '#2c2224', robe: '#6c5c4c', trim: '#2a2430', hat: fedora('#6c5c50', '#342a30'), body: coat({ coat: '#746450', shirt: '#ccc6b8', tie: 'long', tieC: '#6c2c34' }), beard: 'thin' },             // a photographer
  { skin: '#cc9c84', hair: '#a09a98', robe: '#54505c', trim: '#2a2430', hat: glasses(bald()), body: coat({ coat: '#c8c0b0', shirt: '#c8c0b0', vest: '#4c4854', tie: 'bow', tieC: '#34303c', buttons: '#8c8474' }), old: 1, wide: 1 },   // the editor
  { skin: '#d8a688', hair: '#8c5030', robe: '#5c5c50', trim: '#2a2430', hat: flatcap('#6c6450'), body: coat({ coat: '#5c5c50', shirt: '#b4ac9c', vest: '#745c48', tie: 'scarf', tieC: '#4c6470' }), drop: 9 },          // a messenger
  { skin: '#b98262', hair: '#241c20', robe: '#6c3c44', trim: '#2a2430', hat: glasses(bun()), body: coat({ coat: '#6c3e46', shirt: '#d4ccbc' }), drop: 4 },                                                               // a translator
];

export const SCENE = {
  kind: 'stamp', title: 'Fact or propaganda?', count: 4,
  goal: 'Check each claim against the photo file: fact or lie?',
  items: [
    { // 23.4: the Nazis never won a majority vote in a free election, though they won the largest single slice in 1932
      book: 'Hitler\'s Nazi party never won more than half the votes in a free election.', pic: votes,
      good: 'Most voters did not choose Hitler\'s party.', bad: 'Most voters freely chose Hitler\'s party.',
      why: 'The Nazis were the biggest party in 1932, but never had a majority.' },
    { // 23.4: Jews were made a scapegoat; their property was attacked and seized, and increasing numbers were sent to concentration camps
      book: 'Germany: Nazis attack Jews, take what they own and send many to camps.', pic: shop,
      good: 'Jewish people in Germany are in danger.', bad: 'Jewish people in Germany are safe.',
      why: 'The Nazis blamed Jews for Germany\'s problems. That was a lie.' },
    { // 23.5.1: German and Italian planes bombarded Guernica for three hours; it burned for three days and more than 1,500 people were killed
      book: 'Spain, 1937: German and Italian planes bomb the town of Guernica.', pic: ruins,
      good: 'Foreign planes bombed a town in Spain.', bad: 'No foreign planes ever bombed Spain.',
      why: 'Guernica burned for three days. More than 1,500 people were killed.' },
    { // 23.5.1: in 1935 Mussolini attacked Ethiopia, planning to avenge Italy's failure to conquer it in the 1890s; the Italians won their new colony
      book: '1935: Italy\'s ruler Mussolini sends an army into Ethiopia.', pic: invade,
      good: 'Italy started the war with Ethiopia.', bad: 'Ethiopia started the war with Italy.',
      why: 'Mussolini attacked Ethiopia, and made it a colony of Italy.' },
  ],
  learn: ['Propaganda is a message made to win people over, even with lies.'],
  end: 'The newspaper prints the facts, not the propaganda.',
  scene: {
    key: 'press', back: newsroom, people: PEOPLE, deskArt: desk, lamp, lampAt: { x: 36, y: 100 }, page: file, turn: 'slide', paper: claim, gift: paperRoll,
    light: { x: 36, y: 112,
      back: [[26, 1.7, 1.55, 1.15], [50, 1.45, 1.33, 1.04], [80, 1.22, 1.14, 0.98], [115, 1.06, 1.01, 0.95], [160, 0.95, 0.93, 0.95], [220, 0.86, 0.87, 0.94], [290, 0.79, 0.81, 0.92], [360, 0.72, 0.75, 0.9], [999, 0.66, 0.7, 0.88]],
      desk: [[80, 1.2, 1.1, 0.88], [140, 1.09, 1.01, 0.86], [200, 0.98, 0.93, 0.86], [270, 0.87, 0.84, 0.85], [340, 0.76, 0.75, 0.83], [999, 0.66, 0.67, 0.8]] },
    armArt: sleeve('#54463c', '#d4ccbc', '#2c2228'), sealArt: handStamp('#5c3830', '#24506c'), padArt: inkTin('#5c6068', '#24506c'), ink: '#24506c',
    calm: true, word: 'FACT', yes: 'Fact: print it', no: 'Lie: stop it',
  },
};

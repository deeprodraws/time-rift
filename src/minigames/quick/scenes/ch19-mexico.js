// Mexico, 1857: a Liberal lawyer has the new constitution on his table. Four people speak; the player puts each figure on the side it belongs to.
// Facts: Stearns, 8th ed., chapter 19. 19.2.2: what Liberals and Conservatives wanted. 19.3.3: Benito Juarez, La Reforma, the constitution of 1857
// (privileges of army and church cut, church property and shared village land put on sale), the civil war, and the call to Napoleon III of France.
// Made up: the four speakers and their words (each says one thing the book says that side believed), the office, the drawings on the paper.
import { paintTable, paintBust, strips } from '../place.js';
import { rng, LINE, mixc } from '../../../fight/paint.js';

// ---------- the paper on the table: the new laws, with three small prints ----------
const INKD = '#4a3430', PAPR = '#e8d8b0', PAPD = '#cdb888';
function paintLaws(p) {
  const { R, A, E, P } = p, r = rng(21);
  P('#8c7452', [[119, 100], [361, 100], [377, 231], [103, 231]]); P(PAPR, [[120, 101], [360, 101], [375, 229], [105, 229]]); P('#f6ecca', [[120, 101], [360, 101], [360, 102], [120, 102]]);
  for (const [k, c] of [[5, PAPD], [7, INKD]]) { const a = 120 + k, b = 360 - k; for (let y = 101 + k; y < 229 - k; y++) { const s = (y - 101) / 128 * 15; R(c, a - s, y); R(c, b + s, y); } R(c, a - k * 0.12, 101 + k, 240 - 2 * k, 1); R(c, 105 + k * 1.12, 228 - k, 270 - 2.2 * k, 1); }
  for (let i = 0; i < 60; i++) A('#a08860', 0.25, 122 + r() * 236, 110 + r() * 112, 2 + r() * 5, 1);
  // print 1: a church with two bell towers and a dome
  const fr = x => { R(INKD, x, 128, 62, 48); R('#d8c494', x + 1, 129, 60, 46); };
  fr(138); { const x = 138, G = '#b09a70';
    for (let y = 131; y < 160; y += 3) R('#c4ae80', x + 3, y, 56, 1);
    E(INKD, x + 31, 148, 9, 10); E('#e8d8b0', x + 31, 148, 8, 9); R(G, x + 33, 140, 6, 14); R(INKD, x + 30, 133, 2, 7); R(INKD, x + 28, 135, 6, 1);
    R(INKD, x + 19, 150, 25, 24); R('#e8d8b0', x + 20, 151, 23, 23); R(G, x + 36, 151, 7, 23); for (const t of [12, 42]) { R(INKD, x + t, 141, 10, 33); R('#e8d8b0', x + t + 1, 142, 8, 32); R(G, x + t + 6, 142, 3, 32); P(INKD, [[x + t, 141], [x + t + 5, 133], [x + t + 10, 141]]); R(INKD, x + t + 3, 145, 4, 6); R(INKD, x + t + 4, 154, 2, 5); }
    R(INKD, x + 28, 162, 8, 12); E(INKD, x + 32, 162, 4, 3); E(INKD, x + 32, 156, 3, 3); R(INKD, x + 2, 174, 58, 1); }
  fr(209); { const x = 209; for (let y = 131; y < 156; y += 3) R('#c4ae80', x + 3, y, 56, 1);
    // a field gun, a flag and a drum
    P(INKD, [[x + 12, 156], [x + 42, 147], [x + 44, 153], [x + 14, 163]]); P('#a48c64', [[x + 14, 157], [x + 41, 149], [x + 42, 151], [x + 14, 160]]); P(INKD, [[x + 20, 160], [x + 4, 173], [x + 7, 174], [x + 26, 163]]);
    E(INKD, x + 26, 165, 9.5, 9.5); E('#d8c494', x + 26, 165, 7, 7); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4; for (let k = -7; k <= 7; k++) R(INKD, x + 26 + Math.cos(a) * k, 165 + Math.sin(a) * k); } E(INKD, x + 26, 165, 2.4, 2.4);
    R(INKD, x + 51, 133, 1, 41); P(INKD, [[x + 51, 133], [x + 40, 135], [x + 43, 139], [x + 40, 144], [x + 51, 143]]); R(INKD, x + 42, 163, 13, 11); R('#e8d8b0', x + 43, 165, 11, 7); for (let i = 0; i < 4; i++) R(INKD, x + 44 + i * 3, 165 + (i % 2) * 3, 1, 4); R(INKD, x + 2, 174, 58, 1); }
  fr(280); { const x = 280; for (let y = 131; y < 146; y += 3) R('#c4ae80', x + 3, y, 56, 1);
    // hills, a few houses, plowed rows and corn
    P('#b09a70', [[x + 1, 153], [x + 14, 141], [x + 24, 149], [x + 40, 138], [x + 61, 152], [x + 61, 156], [x + 1, 156]]); for (const [a, b] of [[8, 148], [20, 150], [30, 147]]) { R(INKD, x + a, b, 9, 8); R('#e8d8b0', x + a + 1, b + 1, 7, 6); P(INKD, [[x + a - 1, b], [x + a + 4, b - 4], [x + a + 10, b]]); R(INKD, x + a + 4, b + 3, 2, 4); }
    for (let i = -5; i < 7; i++) P(INKD, [[x + 31 + i * 3, 157], [x + 32 + i * 3, 157], [x + 33 + i * 9, 174], [x + 31 + i * 9, 174]].map(([a, b]) => [Math.max(x + 1, Math.min(x + 61, a)), b]));
    for (const [a, b] of [[48, 156], [54, 160], [42, 160], [50, 167]]) { R(INKD, x + a, b - 9, 1, 10); P(INKD, [[x + a, b - 3], [x + a - 4, b - 7], [x + a, b - 5]]); P(INKD, [[x + a, b - 5], [x + a + 4, b - 9], [x + a, b - 7]]); } }
  // lines of print below, and a red wax seal
  for (let j = 0; j < 4; j++) for (let x = 134 - j * 1.5; x < 344 + j;) { const w = 4 + r() * 13; if (x + w < 346 + j) R('#8c7458', x, 196 + j * 6, w, 2); x += w + 3; }
  E('#5c1c20', 344, 212, 9, 8); E('#a83434', 343, 211, 8, 7); E('#cc5c4c', 341, 209, 4, 3); E('#8c2828', 344, 212, 4, 3.4);
}

// ---------- the room: a lawyer's office on the square, noon ----------
const LIME = ['#f4e8cc', '#dcc8a4', '#b89e84', '#8c7470', '#64525c'];
function paintOffice(p) {
  const { R, A, E, P } = p, r = rng(4), lit = (x, y) => { const d = Math.hypot((x - 356) / 2.2, y - 70); return d < 46 ? 0 : d < 78 ? 1 : d < 122 ? 2 : 3; };
  strips(0, 480, 0, 94, (x, y) => LIME[lit(x, y)], R); for (let i = 0; i < 50; i++) { const x = r() * 480, y = 36 + r() * 34; A(LIME[lit(x, y) + 1], 0.6, x, y, 5 + r() * 12, 1); }
  strips(0, 480, 74, 94, (x, y) => ['#c46848', '#a4523e', '#7e3e3a', '#5a2e36'][lit(x, y)], R); strips(0, 480, 73, 74, (x, y) => ['#7e3e3a', '#7e3e3a', '#5a2e36', '#40222c'][lit(x, y)], R);
  // an open double door: white light, the square, a church
  R(LINE, 292, 28, 126, 66); R('#8c5c40', 293, 28, 124, 66); R('#b07c54', 293, 28, 3, 66); R('#64402f', 413, 28, 4, 66); R('#6cb0d0', 300, 28, 110, 40); R('#8cc4d8', 300, 44, 110, 14); R('#b0d8dc', 300, 56, 110, 12);
  for (const [x, y, w] of [[304, 41, 22], [308, 39, 12], [380, 47, 24], [386, 45, 12]]) R('#e4f0ec', x, y, w, 2);
  P('#7c9c98', [[300, 66], [316, 57], [330, 63], [346, 55], [410, 66], [410, 68], [300, 68]]); R('#e8d4a0', 300, 68, 110, 26); R('#f4e8c0', 300, 74, 110, 5); R('#d0b484', 300, 90, 110, 4);
  const wall = '#f0d8ac', dim = '#c8987c', deep = '#94686c'; // the church
  E(deep, 352, 53, 10, 10); E(wall, 351, 53, 9, 9); E(dim, 355, 53, 6, 9); E(wall, 350, 53, 6, 9); R(deep, 351, 38, 2, 6); R(deep, 349, 40, 6, 1); R(wall, 336, 54, 32, 24); R(dim, 358, 54, 10, 24); R(deep, 336, 53, 32, 1); R(deep, 336, 60, 32, 1);
  for (const x of [327, 365]) { R(wall, x, 44, 11, 34); R(dim, x + 7, 44, 4, 34); R(deep, x - 1, 43, 13, 1); R(deep, x - 1, 55, 13, 1); E(dim, x + 5.5, 42, 5, 4); E(wall, x + 4.5, 41.5, 3.5, 3); R(deep, x + 5, 35, 1, 5); R(deep, x + 3, 46, 4, 8); R('#d8a848', x + 4, 48, 2, 3); R(deep, x + 4, 61, 2, 5); }
  R(deep, 347, 66, 10, 12); E(deep, 352, 66, 5, 4); R('#64404c', 349, 67, 6, 11); E(deep, 352, 57, 2.4, 2);
  R('#d8b088', 300, 62, 24, 16); R('#b07c64', 300, 61, 25, 2); for (const x of [303, 311, 318]) R('#7c5458', x, 67, 4, 6); R('#d8a078', 380, 62, 30, 16); R('#a86c5c', 379, 61, 31, 2); for (const x of [384, 393, 402]) R('#7c5458', x, 67, 4, 7);
  A('#7c5458', 0.5, 326, 78, 60, 2); R('#4c6448', 392, 56, 2, 26); for (const [x, y, a] of [[393, 52, 8], [388, 56, 5], [399, 56, 5]]) { E('#4c6c48', x, y, a, a * 0.7); E('#789858', x - 1, y - 1, a * 0.6, a * 0.4); }
  for (const [x, c] of [[313, '#7c3c40'], [318, '#40506c'], [376, '#8c6c48']]) { R('#4c3038', x, 77, 2, 2); R(c, x - 1, 79, 4, 5); R('#4c3038', x, 84, 2, 3); A('#7c5458', 0.5, x + 2, 86, 6, 1); }
  // the two leaves of the door, folded back
  for (const [x, w] of [[270, 22], [418, 22]]) { R(LINE, x, 30, w, 64); R('#5c7a70', x + 1, 30, w - 2, 63); R(x < 300 ? '#7c9c88' : '#48625e', x + 1, 30, 2, 63); for (const y of [38, 62]) { R('#3c5450', x + 5, y, w - 9, 20); R('#6c8c7c', x + 6, y + 1, w - 11, 18); } }
  // a tall shelf of law books, a jug, and a dark beam
  R(LINE, 8, 34, 84, 60); R('#4a3030', 9, 35, 82, 59); for (let j = 0; j < 3; j++) {
    const y = 36 + j * 19; R('#2a1c24', 12, y, 76, 16); R('#6c4838', 9, y + 16, 82, 3); R('#8c6048', 9, y + 16, 82, 1);
    for (let x = 14; x < 82;) { const w = 4 + Math.floor(r() * 4), h = 11 + Math.floor(r() * 4), c = ['#7c3c38', '#5c4a38', '#3c5458', '#84704c', '#583850'][Math.floor(r() * 5)]; if (r() < 0.12) { x += 5; continue; } R(c, x, y + 16 - h, w, h); R(mixc(c, '#fff0d0', 0.3), x, y + 16 - h, 1, h); R('#c8a058', x + 1, y + 19 - h, w - 1, 1); R('#c8a058', x + 1, y + 12, w - 1, 1); x += w + 1; }
  }
  P(LINE, [[220, 94], [214, 84], [215, 72], [222, 66], [221, 60], [236, 60], [235, 66], [242, 72], [243, 84], [237, 94]]); P('#a85c40', [[221, 93], [215, 84], [216, 73], [223, 67], [222, 61], [235, 61], [234, 67], [241, 73], [242, 84], [236, 93]]); P('#d48c5c', [[230, 68], [237, 72], [239, 82], [235, 88], [234, 76]]); P('#7c4038', [[221, 93], [215, 84], [216, 73], [223, 67], [220, 78], [224, 93]]); for (let x = 217; x < 241; x += 4) R('#f0d8ac', x, 77 + (x % 8 ? 1 : 0), 2, 1); R(LINE, 222, 61, 13, 1);
  paintTable(p, { wood: ['#c08450', '#a46c44', '#80523a', '#5c3c34', '#40282c', '#281a24'], near: (x, y) => { const d = Math.hypot((x - 330) / 2, y - 120); return d < 72 ? 0 : d < 120 ? 1 : d < 165 ? 2 : 3; }, edge: '#e4b474', seed: 17, board: 60 });
}
// noon sun through the open door: one hard bright shape on the table
const noon = ({ A }) => strips(0, 520, 100, 290, (x, y) => { const k = (y - 104) * 0.5; return x > 318 - k * 0.5 && x < 432 + k * 0.1 && y < 214 ? 1 : 2; }, (c, x, y, w) => A(c === 1 ? '#fff0b8' : '#2c1638', c === 1 ? 0.12 : 0.15, x, y, w));

// ---------- the lawyer ----------
const LAWYER = {
  skin: '#b87c58', hair: '#241a20', flip: true, wide: true,
  body: (p, part, sh) => {
    const c = '#3a3a4e';
    part(p, 84, 60, ({ P, R }, cut) => {
      P(c, [[8, 60], [11, 50], [20, 43], [34, 38], [50, 38], [64, 43], [73, 50], [76, 60]]); cut(); P(sh(c, 0.8), [[8, 60], [11, 50], [20, 43], [31, 40], [18, 48], [14, 60]]); P(sh(c, -1), [[56, 40], [80, 48], [80, 60], [62, 60]]);
      P('#e4dcc8', [[35, 36], [49, 36], [46, 60], [38, 60]]); P('#b4a8a4', [[44, 36], [50, 36], [46, 60], [43, 60]]); P('#7c5a4a', [[36, 48], [48, 48], [47, 60], [37, 60]]); R('#d8a850', 42, 52, 1, 1); R('#d8a850', 42, 57, 1, 1);
    });
    part(p, 84, 60, ({ P }, cut) => { P(c, [[33, 37], [27, 42], [30, 48], [27, 50], [38, 60], [40, 58], [35, 44]]); cut(); P(sh(c, 1.2), [[33, 37], [27, 42], [30, 48], [27, 50], [31, 54], [33, 48], [31, 42]]); }); part(p, 84, 60, ({ P }) => P(sh(c, -0.4), [[51, 37], [57, 42], [54, 48], [57, 50], [46, 60], [44, 58], [49, 44]]));
    part(p, 84, 60, ({ P, R }) => { P('#1e1a26', [[35, 40], [41, 42], [41, 45], [35, 47]]); P('#1e1a26', [[49, 40], [43, 42], [43, 45], [49, 47]]); R('#3c3648', 41, 42, 2, 3); });
  },
  top: (p, part, sh, mood) => {
    const h = '#241a20', up = mood === 'glad' ? 1 : 0;
    part(p, 84, 60, ({ P, R }, cut) => { P(h, [[28, 24], [28, 11], [32, 5], [40, 3], [50, 4], [56, 9], [57, 25], [54, 25], [54, 17], [51, 12], [40, 11], [34, 14], [31, 18], [31, 25]]); cut(); P(sh(h, 1.6), [[32, 7], [39, 4], [46, 5], [36, 8], [31, 13]]); R(sh(h, 1.2), 40, 6, 9, 1); });
    p.P(h, [[34, 32 - up], [39, 29], [46, 29], [51, 32 - up], [46, 31], [39, 31]]);
  },
};

// ---------- the figures: painted wood, about five heads tall, on a block ----------
const TAN = ['#c88c64', '#8c5844'], shade = c => mixc(c, '#181028', 0.4), light = c => mixc(c, '#ffe8b8', 0.35);
const face = (R, y, s = TAN) => { R(LINE, 9, y - 1, 7, 7); R(s[0], 10, y, 5, 5); R(s[1], 13, y + 1, 2, 4); R('#2a1a20', 11, y + 2); R('#2a1a20', 13, y + 2); };
const suit = (p, coat, legs, vest) => {
  const { R, A } = p; A('#20121a', 0.45, 5, 28, 17, 2); R(LINE, 6, 11, 13, 11); R(LINE, 8, 21, 9, 8);
  R(legs, 9, 21, 3, 7); R(shade(legs), 13, 21, 3, 7); R('#241a20', 8, 27, 4, 2); R('#241a20', 13, 27, 4, 2); R(coat, 7, 12, 11, 9); R(light(coat), 7, 12, 2, 8); R(shade(coat), 15, 12, 3, 9); if (vest) { R(vest, 11, 12, 3, 8); R('#ece0c8', 11, 11, 3, 2); }
};
const juarez = p => { suit(p, '#34344a', '#2c2a38', '#ece0c8'); const { R } = p; face(R, 5); R('#1c141c', 9, 3, 7, 3); R('#1c141c', 9, 5, 1, 2); R('#1c141c', 11, 13, 3, 1); R(LINE, 19, 13, 7, 9); R('#a83c3c', 20, 14, 5, 7); R('#d87060', 20, 14, 1, 7); R('#ece0c8', 24, 15, 1, 6); }; // a law book under his arm
const bishop = p => {
  const { R, P, A } = p; A('#20121a', 0.45, 4, 28, 18, 2); P(LINE, [[8, 11], [17, 11], [20, 29], [5, 29]]); P('#6c4078', [[9, 12], [16, 12], [19, 28], [6, 28]]); P('#9468a0', [[9, 12], [11, 12], [9, 28], [6, 28]]); P('#48285c', [[15, 12], [16, 12], [19, 28], [15, 28]]); R('#ece0c8', 9, 12, 7, 5); R('#b8a8a4', 13, 12, 3, 5); R('#d8a850', 12, 13, 1, 5); R('#d8a850', 11, 14, 3, 1);
  face(R, 5, ['#dca888', '#a87060']); P(LINE, [[8, 6], [8, 1], [12, -3], [16, 1], [16, 6]]); P('#ece0c8', [[9, 5], [9, 2], [12, -1], [15, 2], [15, 5]]); R('#d8a850', 12, 0, 1, 5); R('#d8a850', 9, 4, 6, 1); R(LINE, 21, 3, 3, 26); R('#d8a850', 22, 4, 1, 24); R(LINE, 20, 0, 7, 5); R('#d8a850', 21, 1, 5, 1); R('#d8a850', 25, 1, 1, 3); R('#d8a850', 23, 3, 2, 1);
};
const officer = p => { suit(p, '#38507c', '#8c3438', null); const { R } = p; R('#d8b060', 11, 12, 1, 9); R('#d8b060', 14, 12, 1, 9); R('#d8b060', 6, 12, 3, 2); R('#d8b060', 16, 12, 3, 2); R('#a83c3c', 7, 19, 11, 2); face(R, 6, ['#d8a07c', '#a06850']); R(LINE, 8, 1, 9, 6); R('#38507c', 9, 2, 7, 3); R('#5c78a4', 9, 2, 2, 3); R('#d8b060', 9, 5, 7, 1); R('#2a1a20', 10, 10, 5, 1); R(LINE, 20, 15, 3, 14); R('#c8ccd4', 21, 18, 1, 10); R('#d8b060', 19, 16, 5, 1); };
const student = p => { suit(p, '#5c7c58', '#6c5c4c', '#ece0c8'); const { R } = p; face(R, 5); R('#2a1a1c', 9, 3, 7, 3); R('#2a1a1c', 9, 5, 1, 3); R('#2a1a1c', 14, 4, 2, 3); R('#a83c3c', 11, 12, 3, 1); for (const [y, c] of [[15, '#a86c3c'], [18, '#3c5470'], [21, '#8c3c44']]) { R(LINE, 18, y - 1, 11, 4); R(c, 19, y, 9, 2); R('#ece0c8', 27, y, 1, 2); } R(TAN[0], 17, 22, 3, 2); };
const baker = p => { suit(p, '#d8ccb4', '#7c6450', null); const { R, P, E } = p; R('#f4ecd8', 9, 14, 7, 12); R('#c0b09c', 14, 14, 2, 12); face(R, 5, ['#b87850', '#7c4c3c']); R('#f0e4cc', 9, 2, 7, 3); R('#bcac9c', 13, 2, 3, 3); R('#a83c3c', 9, 4, 7, 1); P(LINE, [[17, 17], [32, 17], [30, 23], [19, 23]]); P('#a87c4c', [[18, 18], [31, 18], [29, 22], [20, 22]]); for (const x of [21, 25, 29]) { E(LINE, x, 16, 3, 3); E('#d8a058', x, 16, 2, 2); R('#f4d090', x - 1, 15, 2, 1); } };
const elder = p => { // an old lady in a dark skirt, a fringed shawl over her hair, a rosary in her hand
  const { R, P, A } = p; A('#20121a', 0.45, 3, 28, 20, 2); P(LINE, [[8, 16], [17, 16], [21, 29], [4, 29]]); P('#443450', [[9, 17], [16, 17], [20, 28], [5, 28]]); P('#6c5474', [[9, 17], [11, 17], [8, 28], [5, 28]]); R('#8c3c44', 5, 26, 15, 1);
  P(LINE, [[8, 5], [10, 2], [15, 2], [17, 5], [18, 11], [21, 21], [16, 23], [9, 23], [4, 21], [7, 11]]); P('#7c4c54', [[9, 6], [11, 3], [14, 3], [16, 6], [17, 12], [20, 20], [16, 22], [9, 22], [5, 20], [8, 12]]); P('#a8747c', [[9, 6], [11, 3], [12, 3], [10, 12], [8, 21], [5, 20], [8, 12]]); P('#543040', [[15, 6], [16, 6], [17, 12], [20, 20], [16, 22]]); for (let x = 6; x < 20; x += 2) R('#e0b890', x, 22);
  R('#c08c6c', 10, 6, 5, 5); R('#8c5c4c', 13, 7, 2, 4); R('#d8d0c8', 10, 5, 5, 1); R('#2a1a20', 11, 8); R('#2a1a20', 13, 8); R('#c08c6c', 11, 16, 4, 2); for (const [x, y] of [[12, 18], [12, 20], [14, 18], [14, 20], [13, 21]]) R('#f0d8a0', x, y); R('#f0d8a0', 13, 22, 1, 3);
};

export const SCENE = {
  kind: 'place', title: 'Old Ways or New Laws',
  goal: 'Mexico, 1857. Put each person on the right side.',
  ask: d => `${d.who}: which side?`,
  map: { key: 'mexico1857', zones: {}, land: [] },
  board: { key: 'mexico1857', paint: paintLaws },
  room: { key: 'lawoffice', paint: paintOffice, light: noon },
  weights: false,
  man: { key: 'lawyer', paint: (p, mood) => paintBust(p, LAWYER, mood) },
  names: [['Mexico\'s new laws, 1857', 240, 118], ['Church', 169, 185], ['Army', 240, 185], ['Land', 311, 185]],
  startAt: [240, 214],
  spots: [
    { name: 'Liberals', sub: 'one law for all', col: ['#24443c', '#3c6c5c', '#a4d8bc', '#dcfff0'] },
    { name: 'Conservatives', sub: 'keep old ways', col: ['#4a2430', '#84384a', '#ecaab4', '#ffd8dc'] },
  ],
  pieces: {
    juarez: { name: 'Ju\u00e1rez, leader', paint: juarez }, bishop: { name: 'Bishop', paint: bishop },
    elder: { name: 'Grandma', who: 'The grandmother', paint: elder }, officer: { name: 'Officer', who: 'The officer', paint: officer },
    student: { name: 'Student', who: 'The student', paint: student }, baker: { name: 'Baker', who: 'The baker', paint: baker },
  },
  known: [['juarez', 0], ['bishop', 1]],
  items: [
    // 19.2.2: they wanted to maintain aspects of colonial society and strove to keep the Catholic Iberian heritage alive
    { piece: 'elder', spot: 1, clue: '"Spain gave us our faith and our customs. Why throw them out?"', why: 'Conservatives wanted to keep the Catholic, Spanish way of life.' },
    // 19.3.3: the old privileges of the church and the army; military and clerical privileges were curtailed in 1857
    { piece: 'officer', spot: 1, clue: '"The army has always had special rights. I mean to keep mine."', why: 'The new laws of 1857 cut the special rights of the army and the Church.' },
    // 19.2.2: Liberals stressed the rights of the individual and attacked the society of groups; to Conservatives, groups were like parts of one body
    { piece: 'student', spot: 0, clue: '"Born rich or poor, each person should have the same rights."', why: 'Liberals cared about each person\'s rights, not about old groups and ranks.' },
    // 19.3.3: a secular society based on the rule of law, without the old privileges of church and army
    { piece: 'baker', spot: 0, clue: '"If a priest breaks the law, judge him just like you judge me."', why: 'Liberals wanted no special rights for priests or soldiers.' },
  ],
  // 19.3.3: civil war erupted; losing ground, the Conservatives convinced Napoleon III of France to intervene
  grave: true,
  end: 'The two sides went to war. The Conservatives called in France.',
  // 19.3.3: shared Indian lands had to be sold; speculators and big landowners often bought them, and peasants and Indians lost what land they had
  learn: ['The new laws also made villages sell land they shared. Rich buyers took much of it, and many farmers were left with none.'],
};

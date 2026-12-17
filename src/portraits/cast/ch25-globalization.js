// Chapter 25's faces (globalization, about 1945-2013): Kerala, the United
// Nations, factories and ports, Seattle and the wider world.
// Framing and emotions come from rig.js. moods: how a line starts -> which face
// (else neutral).
import { BLACK, BROWN, GREY, GINGER, FAIR, GOLD, tunic, hairCap } from '../cast16.js';

const BLACK2 = ['#0c0810', '#1c1420', '#3a2c38', '#64525e'];
// a three step ramp [shadow, main, light] from the walking sprite's colour
const mix = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
const R = c => [mix(c, '#24103c', 0.34), c, mix(c, '#fff4dc', 0.24)];
// draw several things in one slot
const all = (...fs) => (a, b) => { for (const f of fs) if (f) f(a, b); };
const WHITE = ['#6c5c70', '#b8acb8', '#e4dcd8', '#fffaf0'];
const SALT = ['#241c28', '#4a3e4a', '#7a6c74', '#aca0a4'];
const AUBURN = ['#401814', '#782c1c', '#a84824', '#d87840'];
const DKBROWN = ['#1c0c10', '#3a1e1c', '#5c342a', '#8a5a44'];
const WOOD = ['#4c2c18', '#8a5434', '#c08c54'];
const STEEL = ['#4a4660', '#8c88a4', '#e4e0f0'];
const PAPER = ['#c8b080', '#f4ead0', '#fffaf0'];
const INKL = '#6c5c70';

// ---------------------------------------------------------------- clothes
// an open necked shirt or plain top
const shirt = (col, o = {}) => B => {
  const t = R(col);
  tunic(B, t);
  B.B(o.neck || t[2], [[33, 64], [45, 72], [57, 64], [62, 70], [50, 76], [45, 73], [40, 76], [29, 70]]);
  B.L(t[0], [[45, 74], [45, 92]]);
  for (const y of [79, 86]) B.O(t[0], 48, y, 1);
};
// a round necked T shirt or jumper
const tee = (col, trim) => B => { const t = R(col); tunic(B, t); B.L(trim || t[0], [[34, 65], [40, 71], [48, 72], [56, 65]], 3); };
// jacket, lapels, shirt front; o: tie, bow, vest, shirt
const suit = (col, o = {}) => B => {
  const t = R(col);
  tunic(B, t);
  B.B(o.shirt || '#fff8ea', [[34, 66], [44, 63], [56, 66], [50, 80], [46, 92], [41, 80]]);
  if (o.vest) { B.P(o.vest, [[34, 70], [45, 82], [56, 70], [54, 92], [37, 92]]); B.O(GOLD, 45, 85, 1.2); }
  B.P(t[0], [[30, 66], [37, 65], [45, 84], [45, 92], [39, 92], [33, 76]]);
  B.P(t[2], [[62, 66], [54, 65], [47, 84], [47, 92], [53, 92], [60, 76]]);
  if (o.tie) { B.L(o.tie, [[41, 68], [45, 71], [49, 68]], 3); B.L(o.tie, [[45, 71], [45, 82]], 4, 3); }
  if (o.bow) { B.P(o.bow, [[37, 67], [45, 70], [37, 74]]); B.P(o.bow, [[54, 67], [45, 70], [54, 74]]); B.O(o.bow, 45, 70, 2); }
  if (o.pin) B.O(o.pin, 62, 74, 2);
  if (o.hanky) B.P('#fff8ea', [[58, 80], [63, 76], [66, 80]]);
};
// a soldier's or worker's buttoned jacket with two breast pockets
const field = (col, o = {}) => B => {
  const t = R(col);
  tunic(B, t);
  B.B(o.collar || t[2], [[33, 64], [45, 70], [58, 64], [61, 72], [45, 75], [30, 72]]);
  B.L(t[0], [[46, 75], [46, 92]]);
  for (const y of [79, 85]) B.O(o.button || GOLD, 49, y, 1.4);
  for (const x of [22, 56]) { B.L(t[0], [[x, 77], [x + 13, 77]], 3); B.O(o.button || GOLD, x + 6, 77, 1.1); }
  if (o.tabs) { B.L(o.tabs, [[33, 68], [38, 71]], 3); B.L(o.tabs, [[58, 68], [53, 71]], 3); }
};
const overalls = (col, under) => B => {
  const t = R(col), u = R(under || '#d8d0c0');
  tunic(B, u);
  B.L(u[0], [[35, 66], [45, 71], [56, 66]], 2);
  B.P(t[1], [[28, 92], [30, 77], [62, 77], [64, 92]]);
  B.L(t[0], [[30, 77], [62, 77]], 2);
  B.L(t[1], [[31, 78], [24, 66]], 5); B.L(t[1], [[60, 78], [66, 67]], 5);
  B.O(GOLD, 32, 79, 1.6); B.O(GOLD, 60, 79, 1.6);
  B.L(t[0], [[40, 82], [52, 82]]);
};
const apron = (col, bib = '#f0ead8') => B => {
  const t = R(col), a = R(bib);
  tunic(B, t);
  B.L(t[2], [[35, 66], [45, 72], [56, 66]], 3);
  B.L(a[0], [[34, 65], [33, 76]], 3); B.L(a[0], [[57, 65], [59, 76]], 3);
  B.P(a[1], [[30, 92], [31, 75], [61, 75], [64, 92]]);
  B.L(a[0], [[31, 75], [61, 75]], 2);
};
// a woman's dress or blouse with a collar
const dress = (col, o = {}) => B => {
  const t = R(col);
  tunic(B, t);
  if (o.yoke) B.B(o.yoke, [[30, 66], [46, 64], [62, 66], [56, 76], [46, 80], [35, 76]]);
  B.L(o.collar || t[2], [[34, 65], [40, 73], [46, 75], [53, 72], [57, 65]], 3);
  if (o.brooch) B.O(o.brooch, 46, 76, 2.4);
  if (o.sash) B.L(o.sash, [[18, 85], [46, 89], [76, 83]], 5);
  if (o.beads) for (let i = 0; i < 9; i++) { const x = 33 + i * 3, y = 69 + Math.sin(i / 8 * Math.PI) * 9; B.O(o.beads, x, y, 1.4); }
};
// a cloth drawn from one hip over the far shoulder
const sari = (col, under, edge = GOLD) => B => {
  const t = R(col), u = R(under || col);
  tunic(B, u);
  B.L(u[0], [[35, 66], [45, 74], [56, 66]], 2);
  B.B(t[1], [[12, 92], [16, 74], [28, 65], [38, 66], [52, 80], [64, 92]]);
  B.B(t[2], [[18, 80], [24, 70], [34, 70], [30, 78]]);
  B.L(edge, [[37, 66], [48, 77], [64, 91]], 3);
  B.L(t[0], [[22, 72], [40, 92]]);
};
// a neckerchief knotted at the throat
const scarfNeck = col => B => { const t = R(col); B.P(t[1], [[32, 64], [58, 64], [52, 71], [46, 78], [40, 70]]); B.O(t[0], 45, 68, 3); B.L(t[2], [[36, 65], [44, 70]]); };
// a strap, sash or bandolier across the chest
const band = (col, edge) => B => { B.L(col, [[20, 72], [62, 92]], 7); if (edge) for (let i = 0; i < 6; i++) B.D(edge, 25 + i * 6, 73 + i * 3, 2, 2); };
const hivis = (col = '#f4a02a') => B => {
  const t = R(col);
  B.P(t[1], [[18, 92], [22, 70], [33, 66], [40, 92]]); B.P(t[1], [[74, 92], [70, 70], [57, 66], [52, 92]]);
  B.L('#e4f0e8', [[20, 82], [38, 82]], 4); B.L('#e4f0e8', [[54, 82], [73, 82]], 4);
};
const steth = B => { B.L('#2a2a34', [[34, 66], [32, 78], [38, 84], [44, 80]], 2); B.L('#2a2a34', [[57, 66], [60, 76]], 2); B.O('#e4e0f0', 60, 78, 3); B.O('#4a4660', 60, 78, 1.4); };
const badge = (col, x = 63, y = 75) => B => { B.P('#fffaf0', [[x - 4, y - 3], [x + 5, y - 3], [x + 5, y + 5], [x - 4, y + 5]]); B.L(col, [[x - 3, y - 1], [x + 3, y - 1]], 2); B.L('#6c5c70', [[x - 2, y + 2], [x + 3, y + 2]]); };

// ---------------------------------------------------------------- face marks
const freckles = H => { for (const [x, y] of [[52, 49], [55, 47], [57, 50], [31, 48], [33, 50], [46, 47]]) H.D('#a85848', x, y); };
const creases = H => { H.L('#7c3c40', [[47, 49], [52, 54], [52, 59]]); H.L('#7c3c40', [[59, 39], [63, 37]]); };
const bags = H => { H.L('#8c4448', [[47, 46], [52, 47], [57, 45]]); H.L('#8c4448', [[30, 46], [35, 46]]); };
const smudge = H => { H.L('#8c5a50', [[52, 50], [58, 48]], 3, 1); H.L('#8c5a50', [[34, 27], [41, 26]], 2, 1); };
const bindi = H => H.D('#c8262c', 42, 31, 3, 3);
// a heavy drooping moustache (use with moustache: 'big')
const stache = (H, h) => { H.L(h[1], [[41, 52], [33, 55], [29, 62]], 4, 2); H.L(h[1], [[43, 52], [52, 54], [56, 61]], 4, 2); H.L(h[2], [[44, 51], [50, 52]]); };
// short hair that follows the skull and goes round the back of the ear
const neat = (H, h) => {
  hairCap(H, h, 26);
  H.B(h[1], [[56, 22], [65, 24], [68, 33], [66, 39], [63, 35], [60, 36], [59, 41], [57, 37], [57, 28]]);
  H.B(h[1], [[65, 34], [70, 37], [70, 48], [66, 55], [62, 54], [66, 50], [68, 42]]);
};
// clipped close to the skull
const crop = (H, h) => {
  H.B(h[1], [[26, 34], [26, 24], [33, 17], [45, 15], [58, 17], [66, 24], [69, 36], [67, 46], [64, 40], [61, 36], [59, 27], [47, 23], [34, 24], [29, 28]]);
  H.L(h[2], [[35, 19], [46, 17], [57, 20]]);
};
// combed to one side from a parting
const parted = (H, h) => {
  neat(H, h);
  H.B(h[1], [[25, 30], [25, 18], [36, 10], [52, 11], [64, 17], [68, 28], [56, 23], [44, 27], [34, 27], [29, 32]]);
  H.L(h[0], [[52, 16], [49, 21]]);
  H.L(h[2], [[30, 20], [40, 14], [50, 14]], 2); H.L(h[3], [[58, 15], [64, 20]]);
};
// oiled straight back
const slick = (H, h) => {
  neat(H, h);
  H.B(h[1], [[27, 28], [29, 17], [40, 11], [55, 11], [65, 19], [67, 28], [56, 23], [44, 22], [33, 24]]);
  H.L(h[2], [[32, 22], [42, 15], [58, 15]], 2); H.L(h[3], [[36, 19], [48, 14]]); H.L(h[0], [[34, 25], [46, 19], [64, 22]]);
};
// thick hair swept up and back
const waves = (H, h) => {
  neat(H, h);
  H.B(h[1], [[23, 34], [21, 20], [30, 9], [44, 6], [52, 9], [62, 8], [70, 18], [72, 32], [66, 30], [58, 23], [46, 21], [33, 24], [28, 33]]);
  H.L(h[2], [[26, 22], [34, 12], [46, 11]], 3, 1); H.L(h[2], [[44, 18], [56, 12], [66, 18]], 3, 1); H.L(h[0], [[30, 25], [44, 17], [60, 19]]);
};
const curly = (H, h) => {
  H.B(h[1], [[25, 36], [23, 22], [34, 13], [52, 12], [66, 20], [70, 36], [66, 46], [60, 36], [58, 26], [44, 22], [32, 26], [29, 34]]);
  for (const [x, y] of [[26, 22], [32, 14], [41, 11], [51, 11], [60, 14], [67, 22], [69, 31], [68, 41], [33, 23]]) { H.O(h[1], x, y, 5); H.O(h[2], x + 1, y - 2, 1.8); }
};
// close natural coils
const coils = (H, h) => {
  H.B(h[1], [[25, 34], [24, 22], [33, 13], [45, 10], [57, 13], [66, 21], [70, 36], [66, 44], [61, 35], [59, 26], [46, 23], [33, 25], [29, 32]]);
  for (let x = 30; x <= 64; x += 6) { H.D(h[2], x, 17 + Math.abs(x - 46) / 5, 2, 2); H.D(h[0], x + 3, 20 + Math.abs(x - 46) / 6, 2, 2); }
};
const messy = (H, h) => {
  hairCap(H, h, 30);
  H.B(h[1], [[60, 24], [70, 34], [68, 48], [64, 42], [62, 34]]);
  H.B(h[1], [[26, 26], [30, 14], [34, 9], [40, 13], [47, 7], [53, 12], [62, 10], [62, 16], [69, 20], [58, 22], [44, 22], [34, 28], [32, 34]]);
  H.L(h[2], [[34, 18], [44, 13]], 2); H.L(h[2], [[50, 15], [60, 16]], 2);
};
// the hair left round a bald head (use with bald: true)
const fringe = (H, h) => {
  H.B(h[1], [[58, 24], [65, 26], [69, 33], [69, 43], [66, 46], [65, 39], [61, 36], [58, 30]]);
  H.onFace(h[1], [[0, 26], [30, 28], [27, 34], [29, 40], [25, 43], [0, 44]]);
  H.L(h[2], [[63, 29], [67, 37]]);
};
const shine = H => H.L('#ffe4c4', [[45, 15], [53, 17], [57, 21]], 3, 1);
// a receding head with a few combed strands (use with bald: true)
const thin = (H, h) => { fringe(H, h); shine(H); };

// ---------------------------------------------------------------- women's hair (back: and hat:)
const longBack = (H, h) => { H.B(h[1], [[22, 30], [28, 14], [44, 8], [64, 12], [74, 28], [77, 50], [80, 70], [66, 78], [56, 60], [24, 58]]); H.L(h[2], [[72, 34], [74, 56], [76, 68]], 2); H.L(h[0], [[66, 50], [68, 70]], 2); };
const bobBack = (H, h) => { H.B(h[1], [[23, 30], [30, 14], [46, 9], [64, 14], [73, 30], [74, 48], [70, 58], [60, 55], [56, 46], [28, 50], [22, 52]]); H.L(h[2], [[70, 34], [70, 50]], 2); };
// soft hair over the brow, swept from a side parting
const front = (H, h) => {
  H.B(h[1], [[24, 38], [23, 22], [34, 12], [52, 11], [66, 20], [70, 34], [68, 46], [63, 40], [60, 28], [48, 23], [36, 27], [29, 30], [27, 38]]);
  H.L(h[2], [[31, 20], [42, 14], [56, 15]], 2); H.L(h[0], [[54, 13], [46, 22], [34, 28]]);
};
const bangs = (H, h) => {
  H.B(h[1], [[24, 40], [23, 22], [34, 12], [52, 11], [66, 20], [70, 34], [68, 48], [62, 40], [60, 29], [50, 28], [40, 29], [30, 29], [27, 40]]);
  H.L(h[2], [[31, 19], [44, 14], [60, 17]], 2); for (const x of [34, 41, 48, 55]) H.L(h[0], [[x, 24], [x - 1, 28]]);
};
const bun = (H, h) => { H.O(h[1], 63, 15, 10, 9); H.O(h[2], 65, 12, 4, 3); H.L(h[0], [[57, 17], [68, 20]]); front(H, h); };
// drawn tightly back into a low knot
const pulled = (H, h) => { H.O(h[1], 70, 50, 8, 9); H.L(h[2], [[69, 45], [74, 52]], 2); neat(H, h); H.L(h[0], [[44, 17], [44, 22]]); };
const tail = (H, h) => { H.B(h[1], [[56, 14], [70, 10], [80, 24], [82, 50], [74, 62], [72, 40], [66, 24]]); H.L(h[2], [[72, 18], [77, 34], [76, 50]], 2); };
// two plaits over the shoulders
const braids = (col = '#c8262c') => B => {
  for (const [x, d] of [[26, -1], [67, 1]]) {
    for (let i = 0; i < 6; i++) B.O(i % 2 ? '#1c1020' : '#34202c', x + d * (i % 2), 59 + i * 4.6, 4.2, 3.4);
    B.L(col, [[x - 4, 84], [x + 4, 84]], 3);
  }
};

// ---------------------------------------------------------------- headwear
// Each is made wide enough for the whole head, pulled down, and clears the hair above its brim.
// what shows under a hat: behind the ear and a little at the far temple
const nape = (H, h) => {
  H.B(h[1], [[58, 23], [66, 24], [69, 34], [66, 39], [62, 35], [60, 37], [58, 41], [57, 30]]);
  H.B(h[1], [[65, 36], [70, 38], [69, 48], [65, 52], [66, 45]]);
  H.B(h[1], [[26, 25], [31, 26], [28, 32], [29, 39], [26, 34]]);
};
const hat = draw => (H0, h) => { nape(H0, h); const H = H0.fit(); H.cut(23); draw(H, h); };
const flatCap = col => hat(H => {
  const c = R(col);
  H.B(c[1], [[21, 26], [24, 14], [38, 9], [56, 10], [70, 17], [70, 28], [54, 24], [36, 23]]);
  H.B(c[2], [[40, 11], [56, 12], [66, 17], [50, 17]]);
  H.L(c[0], [[30, 22], [46, 19], [68, 26]], 2);
  H.B(c[0], [[12, 27], [22, 21], [40, 20], [46, 24], [30, 25], [16, 30]]);
});
// a soft cloth cap with a short peak (army, party, schoolboy)
const softCap = (col, star) => hat(H => {
  const c = R(col);
  H.B(c[1], [[24, 26], [26, 14], [36, 9], [54, 9], [66, 15], [68, 27], [46, 23]]);
  H.B(c[2], [[42, 11], [54, 11], [63, 16], [50, 15]]);
  H.L(c[0], [[25, 23], [44, 20], [67, 24]], 3);
  H.B(c[0], [[14, 30], [24, 23], [44, 22], [46, 26], [30, 27], [18, 33]]);
  if (star) { H.O(star, 40, 17, 3.4); H.D('#ffd25a', 39, 16, 2, 2); }
});
const ballcap = col => hat(H => {
  const c = R(col);
  H.B(c[1], [[23, 27], [24, 14], [35, 7], [54, 7], [66, 14], [68, 27], [46, 22]]);
  H.B(c[2], [[42, 9], [55, 10], [63, 16], [52, 14]]);
  H.L(c[0], [[45, 8], [42, 22]]); H.O(c[0], 46, 7, 3, 2);
  H.B(c[0], [[6, 30], [16, 23], [32, 21], [46, 23], [42, 26], [24, 27], [10, 33]]);
});
const beanie = col => hat(H => {
  const c = R(col);
  H.B(c[1], [[23, 29], [24, 15], [35, 6], [54, 6], [66, 15], [69, 30], [46, 23]]);
  H.B(c[2], [[42, 9], [55, 10], [62, 16], [50, 14]]);
  H.L(c[0], [[24, 26], [44, 21], [68, 27]], 6);
  for (let x = 28; x < 66; x += 6) H.L(c[2], [[x, 20 + Math.abs(x - 46) / 6], [x, 25 + Math.abs(x - 46) / 6]]);
});
const hardhat = col => hat(H => {
  const c = R(col);
  H.B(c[1], [[23, 27], [25, 13], [36, 6], [55, 6], [66, 13], [69, 27], [46, 23]]);
  H.B(c[2], [[46, 9], [56, 10], [63, 17], [53, 16]]);
  H.L(c[2], [[41, 6], [43, 22]], 3);
  H.B(c[0], [[12, 29], [22, 23], [44, 21], [66, 23], [76, 29], [64, 28], [44, 25], [24, 28]]);
});
// a folded counter cap
const paperCap = (col, stripe) => hat(H => {
  const c = R(col);
  H.P(c[1], [[23, 26], [30, 9], [62, 8], [69, 26], [46, 22]]);
  H.P(c[2], [[46, 11], [60, 11], [64, 20], [50, 18]]);
  H.L(stripe || c[0], [[25, 23], [45, 19], [68, 23]], 3);
});
const nurseCap = (mark = '#c8262c') => (H, h) => {
  H.P('#f8f4ec', [[28, 23], [31, 10], [60, 9], [65, 23], [46, 19]]);
  H.L('#b8acb8', [[29, 22], [45, 18], [64, 22]]);
  H.L(mark, [[41, 14], [49, 14]], 3); H.L(mark, [[45, 10], [45, 18]], 3);
};
// a kerchief framing the face, tied or falling behind (female)
const headscarf = (col, trim) => (H, h) => {
  const c = R(col);
  H.L(h[1], [[31, 30], [42, 24], [58, 27]], 6, 4);
  H.cut(23);
  H.B(c[1], [[21, 40], [20, 20], [32, 9], [50, 6], [65, 12], [74, 28], [76, 52], [70, 66], [58, 70], [60, 58], [64, 44], [61, 29], [44, 23], [31, 27], [27, 38], [28, 46], [24, 48]]);
  H.L(c[2], [[30, 14], [50, 10], [66, 18], [71, 32]], 3);
  H.L(trim || c[0], [[26, 40], [30, 27], [44, 22], [62, 27], [65, 44], [60, 64]], 3);
  H.B(c[0], [[62, 56], [76, 58], [78, 74], [68, 68]]);
};
// a cloth tied round the brow
const headband = col => (H, h) => { const c = R(col); H.L(c[1], [[25, 29], [34, 24], [50, 23], [66, 30]], 5); H.L(c[2], [[36, 22], [52, 22]]); H.B(c[1], [[65, 28], [76, 24], [74, 32], [78, 40], [66, 34]]); };
const headset = H => { H.L('#2a2630', [[35, 14], [50, 9], [62, 16], [65, 40]], 3); H.O('#2a2630', 65, 44, 5.5, 7); H.O('#6c6880', 65, 44, 2.4, 3.4); H.L('#2a2630', [[63, 49], [58, 58], [50, 58]], 2); H.O('#2a2630', 49, 58, 2.6); };
// a cloth mask over nose and mouth
const facemask = (col = '#dce8ec') => H => {
  const c = R(col);
  H.L(c[0], [[31, 49], [27, 43]]); H.L(c[0], [[54, 49], [62, 43]]);
  H.B(c[1], [[31, 48], [41, 45], [54, 48], [53, 60], [43, 65], [33, 59]]);
  H.B(c[2], [[43, 48], [52, 50], [51, 56], [44, 55]]);
  H.L(c[0], [[34, 53], [50, 53]]); H.L(c[0], [[35, 58], [48, 58]]);
};

// ---------------------------------------------------------------- things, held low on the far side
const fist = (B, x, y) => { B.O('#96483c', x, y, 5.5, 5); B.O('#d0865c', x, y - 1, 4.5, 3.6); for (const d of [-2, 1]) B.L('#96483c', [[x - 4, y + d], [x + 1, y + d]]); };
const book = col => B => {
  const c = R(col);
  B.P(c[0], [[58, 68], [83, 64], [86, 86], [61, 90]]);
  B.P(c[1], [[61, 70], [81, 67], [83, 84], [63, 87]]);
  B.L(PAPER[1], [[83, 66], [86, 84]], 3);
  B.L(GOLD, [[66, 74], [77, 72]], 2); B.L(GOLD, [[67, 79], [76, 78]]);
};
const paper = (head = '#2a1224') => B => {
  B.P(PAPER[1], [[55, 68], [83, 64], [86, 86], [58, 90]]);
  B.L(head, [[59, 71], [79, 68]], 3);
  for (const d of [76, 80]) { B.L(INKL, [[59, d], [69, d - 1]]); B.L(INKL, [[72, d - 2], [82, d - 3]]); }
};
const scroll = (ribbon = '#b8243c') => B => {
  B.L(PAPER[0], [[60, 84], [80, 64]], 11); B.L(PAPER[1], [[62, 81], [78, 65]], 6);
  B.O(PAPER[0], 80, 64, 5); B.O(PAPER[1], 80, 64, 2.4);
  B.L(ribbon, [[68, 70], [74, 78]], 3); B.O(ribbon, 75, 80, 3);
};
const clip = B => {
  B.P(WOOD[1], [[58, 66], [81, 64], [83, 90], [60, 92]]);
  B.P(PAPER[2], [[61, 70], [78, 68], [80, 88], [63, 90]]);
  B.P(STEEL[1], [[65, 62], [74, 61], [75, 69], [66, 70]]);
  for (const y of [74, 78, 82]) B.L(INKL, [[64, y], [75, y - 1]]);
};
const folder = (col = '#c89048') => B => { const c = R(col); B.P(c[0], [[56, 68], [66, 66], [69, 69], [84, 67], [86, 88], [58, 90]]); B.P(PAPER[2], [[60, 68], [82, 66], [83, 74], [61, 76]]); B.P(c[1], [[57, 74], [84, 71], [86, 88], [58, 90]]); B.L(c[2], [[60, 77], [80, 75]], 2); };
const mic = B => { B.L(STEEL[0], [[76, 92], [72, 72]], 4); B.O(STEEL[0], 70, 66, 8, 9); B.O(STEEL[1], 70, 65, 6, 7); for (const y of [62, 66, 70]) B.L(STEEL[0], [[65, y], [75, y]]); B.D(STEEL[2], 68, 61, 2, 2); fist(B, 74, 80); };
// the ring-and-spring studio microphone
const ringMic = B => { B.L(STEEL[0], [[74, 92], [74, 76]], 4); B.O(STEEL[0], 74, 66, 10, 12); B.O(STEEL[1], 74, 66, 8, 10); for (const y of [61, 65, 69]) B.L(STEEL[0], [[68, y], [80, y]], 2); B.L(STEEL[2], [[70, 58], [69, 64]], 2); B.L('#2a2630', [[66, 76], [82, 76]], 3); };
const wrench = B => { B.L(STEEL[0], [[66, 90], [78, 66]], 7); B.L(STEEL[1], [[66, 89], [78, 66]], 4); B.O(STEEL[1], 80, 62, 7.5); B.P('#2a1224', [[79, 62], [82, 52], [89, 57]]); B.L(STEEL[2], [[68, 84], [76, 68]]); fist(B, 69, 82); };
const hammer = B => { B.L(WOOD[1], [[66, 90], [76, 64]], 5); B.P(STEEL[0], [[66, 58], [70, 52], [87, 60], [84, 69]]); B.L(STEEL[2], [[71, 55], [83, 61]], 2); fist(B, 69, 80); };
const sack = (col = '#b89a68') => B => { const c = R(col); B.B(c[1], [[56, 92], [58, 68], [66, 62], [80, 60], [89, 72], [89, 92]]); B.B(c[2], [[66, 68], [78, 65], [84, 74], [72, 76]]); B.L(c[0], [[64, 62], [76, 60]], 4); B.L(c[0], [[68, 80], [72, 90]]); };
const crate = (col = '#b07c44', mark) => B => { const c = R(col); B.P(c[1], [[56, 68], [86, 66], [88, 92], [58, 92]]); B.L(c[0], [[57, 70], [86, 68]], 3); B.L(c[0], [[60, 72], [85, 90]], 2); B.L(c[0], [[85, 70], [62, 90]], 2); if (mark) { B.P(mark, [[67, 76], [77, 75], [78, 83], [68, 84]]); } };
const briefcase = (col = '#5c3428') => B => { const c = R(col); B.L(c[0], [[66, 72], [68, 65], [76, 65], [78, 72]], 3); B.P(c[1], [[56, 72], [87, 70], [88, 90], [57, 92]]); B.L(c[2], [[58, 74], [85, 72]], 2); B.O(GOLD, 72, 78, 2.4); };
const phone = (col = '#2a2a34') => B => { B.P(col, [[68, 64], [80, 63], [82, 86], [70, 87]]); B.P('#8cd0f0', [[70, 67], [78, 66], [79, 80], [72, 81]]); B.L(STEEL[1], [[76, 63], [78, 54]], 2); fist(B, 75, 83); };
const cup = (col = '#c8262c') => B => { B.P('#f4ecd8', [[64, 68], [80, 68], [77, 86], [67, 86]]); B.P(col, [[65, 73], [79, 73], [78, 80], [66, 80]]); B.L('#8a7c88', [[63, 67], [81, 67]], 3); B.L('#e4dcd8', [[70, 68], [72, 61], [70, 56]], 2); fist(B, 74, 82); };
const burger = B => { B.O('#c8843c', 72, 78, 12, 7); B.L('#4c8a34', [[61, 80], [83, 80]], 3); B.L('#7c3020', [[61, 83], [83, 83]], 4); B.O('#d89850', 72, 87, 11, 4); for (const x of [68, 73, 78]) B.D('#fff0c0', x, 74, 2, 1); };
const placard = (col, mark = '#fff8ea') => B => { B.L(WOOD[1], [[77, 92], [77, 64]], 4); const c = R(col); B.P(c[1], [[62, 48], [88, 46], [88, 68], [64, 70]]); B.L(mark, [[66, 55], [84, 53]], 3); B.L(mark, [[68, 62], [82, 61]], 2); fist(B, 77, 78); };
const photo = B => { B.P('#5c3428', [[60, 66], [82, 64], [84, 88], [62, 90]]); B.P('#e8dcc0', [[63, 69], [79, 67], [81, 85], [65, 87]]); B.O('#6c5c70', 72, 74, 4.4); B.B('#4a3e4a', [[66, 86], [68, 80], [76, 79], [80, 85]]); };
const board = B => { B.P('#1c6a3a', [[58, 68], [86, 66], [87, 86], [59, 88]]); for (const y of [72, 79]) B.L('#ffd25a', [[62, y], [72, y - 1], [76, y + 3], [84, y + 2]]); B.P('#1c1420', [[64, 74], [73, 73], [73, 80], [64, 81]]); B.P('#1c1420', [[77, 69], [83, 69], [83, 74], [77, 74]]); };
const toy = B => { B.O('#c8843c', 72, 68, 8); B.O('#c8843c', 65, 61, 3.6); B.O('#c8843c', 79, 61, 3.6); B.O('#f4d8a8', 72, 71, 4, 3); B.D('#2a1224', 68, 66, 2, 2); B.D('#2a1224', 75, 66, 2, 2); B.D('#2a1224', 71, 69, 2, 2); B.B('#d84a7a', [[62, 90], [64, 76], [80, 76], [83, 90]]); };
const tank = B => { B.L('#2a6ab0', [[76, 90], [76, 62]], 14); B.L('#6aa8e0', [[72, 88], [72, 64]], 3); B.O('#2a6ab0', 76, 62, 7, 5); B.L(STEEL[1], [[76, 58], [76, 52]], 4); B.L(STEEL[2], [[71, 52], [81, 52]], 3); B.L('#e4e0f0', [[74, 54], [60, 62], [54, 76]]); };
const dishCable = B => { B.B(STEEL[1], [[58, 66], [70, 58], [86, 66], [86, 80], [72, 86]]); B.B(STEEL[2], [[64, 66], [72, 62], [82, 69], [74, 78]]); B.L(STEEL[0], [[73, 72], [62, 60]], 2); B.O('#c8262c', 61, 59, 3); B.L('#2a2630', [[76, 84], [70, 92], [56, 86]], 3); };
// pull a held thing in from the right edge so it is not cut off
const left = (item, d = 5) => B => {
  const m = ([x, y]) => [x - d, y], pts = p => p.map(m);
  item({ P: (c, p) => B.P(c, pts(p)), B: (c, p) => B.B(c, pts(p)), L: (c, p, ...w) => B.L(c, pts(p), ...w), O: (c, x, y, ...r) => B.O(c, x - d, y, ...r), D: (c, x, y, ...r) => B.D(c, x - d, y, ...r) });
};

// ---------------------------------------------------------------- the cast
export default {
  // ------------------------------------------------------------ Kerala
  'Gulf Worker': { skin: 'brown', jaw: 'square', nose: 'straight', hair: BLACK, moustache: 'big', hat: parted, body: all(shirt('#e8e0cc'), band('#6c4c34')), item: briefcase(), moods: { "Home looks different every t": "surprised", "You heard them. Now the engi": "happy", "The signals are flowing. The": "happy", "Three sets, three more homes": "happy" } },
  'TV Shop Owner': { skin: 'brown', jaw: 'wide', nose: 'broad', hair: BLACK, bald: true, moustache: true, hat: thin, body: shirt('#3a7aa8'), item: left(s => { s.P('#2a2a34', [[55, 66], [87, 64], [88, 88], [57, 90]]); s.P('#8cd0f0', [[59, 69], [79, 68], [79, 84], [60, 85]]); s.O('#e4e0f0', 83, 72, 2); s.O('#e4e0f0', 83, 79, 2); s.L('#2a2a34', [[70, 65], [62, 54]]); s.L('#2a2a34', [[70, 65], [80, 54]]); }), moods: { "One satellite dish and the w": "happy" } },
  'Young Rider': { skin: 'deep', jaw: 'narrow', nose: 'small', hair: BLACK, female: true, eyeW: 11, earring: '#ffd25a', back: (H, h) => H.B(h[1], [[56, 20], [72, 22], [82, 40], [78, 60], [68, 54], [66, 36]]), hat: front, body: dress('#d84a7a', { yoke: '#f4d03f', collar: '#ffd25a' }), item: left(s => { s.L('#2a2630', [[62, 68], [88, 66]], 4); s.L(STEEL[1], [[74, 68], [70, 92]], 5); s.O('#c8262c', 76, 70, 8, 6); s.O('#fff0b0', 79, 69, 3); s.O('#2a2630', 63, 68, 3); }), moods: { "Look at this motorbike. Chet": "happy", "Jeans, cars, a new bike. Eve": "happy", "Chetu. Say it right and peop": "happy" } },
  'Woman at the Well': { skin: 'deep', jaw: 'gaunt', nose: 'broad', hair: SALT, female: true, old: true, earring: '#ffd25a', hat: all(bun, bindi), body: sari('#e8a02e', '#2a6a5a', '#2a6a5a'), item: s => { s.O('#8a5434', 74, 80, 13, 11); s.O('#c08c54', 77, 76, 5); s.P('#8a5434', [[68, 62], [80, 62], [78, 72], [70, 72]]); s.O('#4c2c18', 74, 62, 7, 2.6); s.O('#8cd0f0', 74, 62, 4.6, 1.6); }, moods: { "Not everything new is welcom": "worried", "A global soft drink, and a l": "worried", "Opposition surfaced too. A l": "angry", "Our water came first. We wil": "angry" } },
  'Satellite Engineer': { skin: 'brown', jaw: 'long', nose: 'long', hair: BLACK, glasses: '#2a2028', hat: ballcap('#c83a34'), body: shirt('#2a4a6a'), item: left(dishCable), moods: { "Jet planes, satellites, phon": "happy", "Busy aligning dishes. Talk t": "worried" } },
  'Courier': { skin: 'brown', jaw: 'soft', nose: 'small', hair: BLACK, moustache: true, hat: all(messy, headband('#c8a44a')), body: all(shirt('#f4f1e8'), band('#c8a44a')), item: left(sack('#c8a878')), moods: { "Boxes from everywhere land o": "happy" } },
  'Pageant Organizer': { skin: 'brown', jaw: 'round', nose: 'straight', hair: BLACK, female: true, earring: '#ffd25a', hat: all(bun, bindi), body: sari('#6a3f86', '#f4f1e8'), item: clip, moods: { "Hindu nationalists objected:": "worried", "So we tried a compromise. Tr": "worried", "Those who wanted the pageant": "sad", "You passed. That is more tha": "happy" } },
  'Dish Installer': { skin: 'deep', jaw: 'square', nose: 'broad', hair: BLACK, moustache: true, hat: ballcap('#22202e'), body: tee('#5a8a4a'), item: left(wrench), moods: { "Three channels clear. Japane": "happy" } },
  // ------------------------------------------------------------ United Nations
  'UN Delegate': { skin: 'tan', jaw: 'long', nose: 'straight', hair: SALT, old: true, hat: parted, body: all(suit('#2a3a5a', { tie: '#6aa8e0' }), badge('#6aa8e0')), item: scroll('#6aa8e0'), moods: { "Well sorted. Now the declara": "happy", "The words are out in the wor": "worried" } },
  'IMF Official': { skin: 'light', jaw: 'square', nose: 'long', hair: BROWN, glasses: '#8a7a5a', hat: slick, body: suit('#22202e', { tie: '#6a1a2a', hanky: true }), item: briefcase('#2a2a34'), moods: { "We help steady currencies an": "worried" } },
  'World Bank Officer': { skin: 'rosy', jaw: 'narrow', nose: 'straight', hair: FAIR, female: true, earring: '#e4e0f0', hat: bun, body: suit('#3a4a5a', { shirt: '#fff8ea' }), item: book('#2a5a4a'), moods: { "First we paid to rebuild aft": "happy", "Loans are never free. Many b": "worried" } },
  'Trade Official': { skin: 'tan', jaw: 'wide', nose: 'broad', hair: BLACK, moustache: true, hat: crop, body: suit('#4a3a3a', { tie: '#d8a040' }), item: clip, moods: { "Fewer tariffs, more goods cr": "happy", "Open trade made some regions": "worried" } },
  'Archivist': { skin: 'light', jaw: 'gaunt', nose: 'hooked', hair: WHITE, old: true, beard: 'full', glasses: '#8a7a5a', hat: parted, body: all(suit('#6a5a4a', { vest: '#8a3a3a', bow: '#3a2a22' })), item: folder(), moods: { "My folders are all mixed up.": "worried", "Thank you. Order in the arch": "happy" } },
  'Security Council Aide': { skin: 'rosy', jaw: 'soft', nose: 'small', hair: DKBROWN, female: true, hat: all(tail, front), body: all(suit('#22202e'), s => { s.L('#c8262c', [[38, 68], [48, 80], [56, 68]], 2); }, badge('#c8262c', 48, 82)), item: folder('#3a5a8a'), moods: { "Between 1945 and 2013 the UN": "worried", "Peacekeepers can calm a war.": "worried" } },
  'Rights Advocate': { skin: 'brown', jaw: 'long', nose: 'straight', hair: BLACK, female: true, glasses: '#4c2c18', hat: headscarf('#f4f0e8'), body: dress('#2a6a8a', { collar: '#ffd25a' }), item: book('#c8262c'), moods: { "A right on paper is a promis": "worried" } },
  'Conference Organizer': { skin: 'deep', jaw: 'round', nose: 'broad', hair: BLACK, female: true, earring: '#f4d03f', hat: headscarf('#2a6a5a', '#f4d03f'), body: dress('#c8622e', { yoke: '#f4d03f', beads: '#2a6a5a' }), item: scroll('#2a6a5a'), moods: { "We did not agree on everythi": "happy" } },
  'Youth Delegate': { skin: 'tan', jaw: 'soft', nose: 'small', hair: DKBROWN, female: true, child: true, eyeW: 11, hat: all(tail, front), body: all(tee('#e8a02e', '#fff8ea'), badge('#6aa8e0', 30, 75)), item: book('#6a4a8a'), moods: { "The United States alone did ": "worried", "Child labor fell, and more c": "happy", "Good answer. Keep the pin.": "happy", "Rates of child marriage bega": "happy" } },
  'Document Runner': { skin: 'light', jaw: 'narrow', nose: 'long', hair: GINGER, hat: all(messy, freckles), body: all(shirt('#f4f0e8'), band('#3a5a8a')), item: paper('#2a5a8a'), moods: { "Paper, paper, paper. The wor": "happy" } },
  // ------------------------------------------------------------ the firms
  'Company Executive': { skin: 'rosy', jaw: 'wide', nose: 'hooked', hair: GREY, old: true, hat: slick, body: suit('#2a2a3a', { tie: '#6a2a3a', pin: '#ffd25a', hanky: true }), item: phone(), moods: { "Welcome to the age of multin": "happy", "Every container to the right": "happy", "Here, a bonus. It was in the": "happy" } },
  'Car Worker': { skin: 'tan', jaw: 'square', nose: 'broad', hair: BLACK, moustache: 'big', stubble: true, hat: all(ballcap('#3a5a8a'), smudge), body: overalls('#3a5a8a'), item: s => { s.O('#2a2630', 74, 77, 13); s.O('#8c88a4', 74, 77, 6); s.O('#4a4660', 74, 77, 2.6); }, moods: { "Japan's foreign investment r": "worried" } },
  'Circuit Board Maker': { skin: 'tan', jaw: 'narrow', nose: 'small', hair: BLACK, female: true, glasses: '#3a2a30', hat: all(front, paperCap('#d8ecf4', '#5a8ab0')), back: bobBack, body: shirt('#5a8ab0'), item: board, moods: { "Small fingers, fine wires, l": "worried" } },
  'Phone Operator': { skin: 'brown', jaw: 'soft', nose: 'straight', hair: BLACK, female: true, earring: '#e4e0f0', back: longBack, hat: all(front, headset, bindi), body: dress('#f4f0e8', { collar: '#3a5a8a' }), moods: { "Hello, how can I help you? I": "happy", "Night shift here is daytime ": "sad" } },
  'Dock Dispatcher': { skin: 'light', jaw: 'wide', nose: 'long', hair: BROWN, beard: 'jaw', moustache: true, hat: hardhat('#f4d03f'), body: all(shirt('#e8a02e'), hivis('#f4d03f')), item: clip, moods: { "Containers are coming fast. ": "worried", "Firms chase cheap wages. Job": "worried", "Too busy. See the executive ": "angry" } },
  'Factory Worker from Mexico': { skin: 'tan', jaw: 'round', nose: 'straight', hair: BLACK, female: true, earring: '#ffd25a', back: longBack, hat: all(front, headband('#2a8a8a')), body: apron('#c8622e', '#f0ead8'), item: s => { s.P('#2a6ab0', [[60, 72], [84, 70], [85, 88], [62, 90]]); s.P('#6aa8e0', [[60, 68], [83, 66], [84, 73], [60, 75]]); s.L(STEEL[0], [[66, 68], [72, 62], [78, 66]], 2); }, moods: { "Our wages are barely a tenth": "sad", "Many of us are women, and we": "worried", "Right. Here, from my lunch t": "happy", "Will our skills lead to bett": "worried" } },
  'Crane Loader': { skin: 'deep', jaw: 'wide', nose: 'broad', hair: BLACK, beard: 'jaw', hat: hardhat('#f4f0e8'), body: all(tee('#3a3a44'), hivis()), item: crate('#b07c44', '#2a5a8a'), moods: { "Engines from Japan, parts fr": "happy" } },
  // ------------------------------------------------------------ Seattle and culture
  'March Volunteer': { skin: 'light', jaw: 'soft', nose: 'small', hair: GINGER, female: true, back: longBack, hat: all(front, beanie('#c83a34'), freckles), body: all(tee('#3a6a4a'), badge('#c83a34', 30, 76)), item: clip, moods: { "Seattle, December 1999. The ": "happy", "You see how far it spread. T": "happy", "Environmentalists and unions": "worried", "Take this. Someone dropped i": "happy" } },
  'Tokyo Visitor': { skin: 'rosy', jaw: 'round', nose: 'small', hair: BLACK, glasses: '#2a2028', hat: parted, body: suit('#2a2a3a', { tie: '#c8262c' }), item: burger, moods: { "In Japan they call it makado": "happy", "Fast food, eaten with chopst": "happy" } },
  'Hong Kong Student': { skin: 'rosy', jaw: 'narrow', nose: 'small', hair: BLACK, female: true, eyeW: 11, hat: all(tail, bangs), body: tee('#8a3a3a', '#fff8ea'), item: cup(), moods: { "The food is not always the p": "happy", "Each place made the chain a ": "happy" } },
  'Fry Cook': { skin: 'brown', jaw: 'round', nose: 'long', hair: BLACK, moustache: true, hat: paperCap('#f4f0e8', '#c83a34'), body: apron('#f4f0e8', '#c83a34'), item: burger, moods: { "In India we added vegetarian": "happy", "Order up! One burger, made t": "happy" } },
  'History Writer': { skin: 'light', jaw: 'long', nose: 'hooked', hair: DKBROWN, beard: 'goatee', glasses: '#4c3a48', hat: curly, body: all(tee('#5a4a6a'), s => s.L('#3a2a4a', [[30, 66], [34, 92]], 5)), item: book('#8a5434'), moods: { "Ask the volunteer in the mid": "happy" } },
  'Sea Turtle Marcher': { skin: 'light', jaw: 'round', nose: 'straight', hair: BROWN, female: true, hat: all(hat(H => { H.B('#2f6a3a', [[21, 31], [21, 17], [31, 7], [46, 4], [62, 8], [70, 18], [70, 31], [58, 25], [44, 23], [30, 26]]); H.B('#4a9a5a', [[31, 10], [46, 6], [62, 10], [67, 19], [46, 18], [26, 20]]); for (const [x, y] of [[37, 12], [48, 10], [58, 13], [43, 17], [54, 18], [31, 18], [64, 19]]) { H.O('#7aba6a', x, y, 3.6, 2.6); H.O('#2f6a3a', x, y, 1.2); } })), body: all(dress('#4a9a5a', { yoke: '#7aba6a' }), s => { for (const [x, y] of [[30, 82], [42, 86], [54, 83]]) s.O('#2f6a3a', x, y, 4, 3); }), item: placard('#2f6a3a'), moods: { "Over 500 of us dressed as se": "happy", "The law made shrimp boats us": "angry", "Trade rules versus nature ru": "worried" } },
  'José Bové': { skin: 'light', jaw: 'round', nose: 'broad', hair: BROWN, moustache: 'big', thick: true, hat: all(messy, stache, creases), body: all(field('#6a6a4a', { button: '#3a3a2a' }), scarfNeck('#8a5434')), item: s => { s.B('#c8a44a', [[58, 80], [62, 70], [80, 67], [88, 74], [85, 86], [64, 88]]); s.L('#f4e0a0', [[62, 73], [80, 70]], 2); for (const [x, y] of [[68, 78], [77, 76], [73, 83]]) s.O('#a88440', x, y, 2.2); }, moods: { "The US had put a heavy tarif": "angry", "I do not want mercy. I want ": "happy" } },
  'Steelworker': { skin: 'tan', jaw: 'wide', nose: 'broad', hair: BROWN, beard: 'full', thick: true, hat: hardhat('#2a4a8a'), body: all(shirt('#2a4a8a'), hivis('#c83a34')), item: placard('#c83a34'), moods: { "Steelworkers and longshoremen joined the mar": "angry", "The people will never be div": "happy" } },
  'Guest Worker': { skin: 'tan', jaw: 'long', nose: 'hooked', hair: SALT, old: true, moustache: 'big', hat: all(flatCap('#5a6a4a'), bags), body: suit('#7a6a4a', { shirt: '#d8d0c0' }), item: briefcase('#8a5434'), moods: { "Now many of us travel back a": "worried", "Japan, whose people barely g": "worried" } },
  'Street Reporter': { skin: 'brown', jaw: 'narrow', nose: 'straight', hair: BLACK, female: true, earring: '#f4d03f', hat: coils, body: dress('#c83a34', { collar: '#fff8ea' }), item: mic, moods: { "Global culture runs every wa": "happy", "Quick, for my story. Which c": "happy", "Nice. You can keep my lucky ": "happy", "World Cup soccer and the Oly": "happy" } },
  'March Marshal': { skin: 'deep', jaw: 'square', nose: 'broad', hair: BLACK, beard: 'goatee', moustache: true, hat: beanie('#22202e'), body: all(tee('#3a3a44'), hivis('#f4d03f')), item: placard('#2a4a8a'), moods: { "Teamsters and Turtles Togeth": "happy" } },
  // ------------------------------------------------------------ rising giants
  'Chinese Foreman': { skin: 'rosy', jaw: 'wide', nose: 'small', hair: BLACK, hat: hardhat('#e86a2e'), body: field('#3a5a8a', { button: '#e4e0f0' }), item: clip, moods: { "By the 1990s our output grow": "happy", "Now we build. Fetch three lo": "happy", "In 2003 China used half the ": "worried" } },
  'Toy Factory Worker': { skin: 'rosy', jaw: 'soft', nose: 'small', hair: BLACK, female: true, hat: all(bangs, paperCap('#f4f0e8', '#d84a7a')), back: bobBack, body: apron('#d8d0c8', '#f4f0e8'), item: toy, moods: { "Many of us came from village": "sad", "Cheap labor built this. We a": "worried" } },
  'Phone Seller': { skin: 'rosy', jaw: 'long', nose: 'straight', hair: BLACK, female: true, earring: '#e4e0f0', hat: all(tail, bangs), back: longBack, body: tee('#2a7a8a', '#fff8ea'), item: phone('#c8262c'), moods: { "Toys were the start. Now we ": "happy", "New phone? Made right here.": "happy" } },
  'Woman in a Mask': { skin: 'rosy', jaw: 'narrow', nose: 'straight', hair: BLACK, female: true, back: longBack, hat: all(front, facemask()), body: dress('#5a6a8a', {}), moods: { "The air here is thick. Peopl": "worried", "By 2000 China was second in ": "worried", "Chinese cities were choked b": "sad", "Growth first, clean air late": "worried" } },
  'Export Trader': { skin: 'tan', jaw: 'long', nose: 'hooked', hair: SALT, beard: 'jaw', moustache: true, hat: slick, body: suit('#22202e', { tie: '#2a8a4a' }), item: phone(), moods: { "Goods from three rising gian": "happy" } },
  'Cement Mixer': { skin: 'tan', jaw: 'square', nose: 'long', hair: BLACK, stubble: true, thick: true, hat: all(hardhat('#f4d03f'), smudge), body: tee('#6a6a72'), item: left(sack('#a8a4a8')), moods: { "Mix, pour, set. Again and ag": "happy" } },
  'Brazilian Engineer': { skin: 'brown', jaw: 'soft', nose: 'broad', hair: BLACK, beard: 'jaw', moustache: true, glasses: '#2a2028', hat: curly, body: shirt('#2a8a4a', { neck: '#f4d03f' }), item: board, moods: { "By 1990, 22 percent of Brazi": "happy", "We still imported microchips": "worried" } },
  'Indian Programmer': { skin: 'brown', jaw: 'narrow', nose: 'long', hair: BLACK, female: true, glasses: '#8a3a4a', earring: '#ffd25a', back: longBack, hat: all(front, bindi), body: sari('#3a4a8a', '#f4f0e8'), item: s => { s.P('#8c88a4', [[60, 64], [86, 62], [87, 80], [61, 82]]); s.P('#1c3a5a', [[63, 67], [83, 65], [84, 77], [64, 79]]); s.L('#7af08a', [[66, 70], [76, 69]]); s.L('#7af08a', [[68, 74], [80, 73]]); s.P('#c8c2d0', [[54, 82], [88, 80], [85, 90], [56, 92]]); }, moods: { "Our middle class is 80 milli": "happy", "English and high-tech skills": "happy", "Correct. Compiled and shippe": "happy", "Sales calls for the whole En": "happy" } },
  'Tokyo Banker': { skin: 'rosy', jaw: 'square', nose: 'small', hair: GREY, old: true, glasses: '#4c3a48', hat: parted, body: suit('#2a2a3a', { tie: '#3a5a8a' }), item: briefcase('#1c1420'), moods: { "A world recession began in 2": "worried", "Japan's growth slowed from t": "sad", "After 2008 the rich nations'": "sad" } },
  // ------------------------------------------------------------ problems without borders
  'Summit Delegate': { skin: 'light', jaw: 'long', nose: 'straight', hair: FAIR, beard: 'full', moustache: true, hat: waves, body: suit('#5a5a3a', { tie: '#8a5434' }), item: scroll('#2a8a4a'), moods: { "Disease, rights and pollutio": "worried", "Some valves shut, some still": "happy", "This one fell from the sky. ": "happy" } },
  'WHO Officer': { skin: 'deep', jaw: 'narrow', nose: 'straight', hair: BLACK, female: true, glasses: '#2a2028', earring: '#e4e0f0', hat: pulled, body: all(shirt('#f4f0e8', { neck: '#6aa8e0' }), badge('#6aa8e0')), item: clip, moods: { "In 2003 SARS broke out in Ea": "worried", "A germ can cross the world i": "worried" } },
  'Clinic Nurse': { skin: 'tan', jaw: 'round', nose: 'small', hair: BLACK, female: true, hat: all(bun, nurseCap()), body: all(shirt('#5aa8a0'), steth), item: clip, moods: { "People live longer almost ev": "happy", "AIDS is worst in parts of Af": "worried" } },
  'Rights Worker': { skin: 'light', jaw: 'soft', nose: 'long', hair: AUBURN, female: true, back: longBack, hat: front, body: all(tee('#f4d03f', '#3a3a44'), badge('#2a2a34', 30, 76)), item: book('#3a3a44'), moods: { "By the 1990s online petition": "happy", "By the 1990s rape was recogn": "sad" } },
  'Atmosphere Scientist': { skin: 'rosy', jaw: 'gaunt', nose: 'long', hair: WHITE, old: true, glasses: '#6a5a3a', hat: messy, body: suit('#f4f0e8', { shirt: '#8ab0d0', tie: '#3a5a8a' }), item: clip, moods: { "These pipes feed the world's": "worried", "One sky. Every smokestack sh": "worried" } },
  'Oxygen Peddler': { skin: 'tan', jaw: 'gaunt', nose: 'broad', hair: BLACK, moustache: 'big', old: true, hat: ballcap('#5a3a22'), body: shirt('#7a5a3a'), item: tank, moods: { "Mexico City, the 1980s. The ": "worried", "By 2012 vehicle controls had": "happy", "In 1980s Mexico City polluti": "worried" } },
  'Plant Survivor': { skin: 'rosy', jaw: 'narrow', nose: 'hooked', hair: FAIR, female: true, old: true, hat: all(headscarf('#8aa088'), bags, creases), body: dress('#5a6a5a', {}), item: photo, moods: { "April 1986, Chernobyl in the": "sad", "The land around the plant is": "sad", "In April 1986 a reactor at C": "sad", "Oil spills fouled Alaska, Ma": "worried" } },
  'Construction Worker': { skin: 'brown', jaw: 'long', nose: 'broad', hair: BLACK, moustache: true, stubble: true, hat: hardhat('#f4d03f'), body: all(shirt('#2a5a8a'), hivis()), item: hammer, moods: { "The pay is low and few of us": "sad", "Two faces of globalization: ": "worried" } },
  'Population Expert': { skin: 'tan', jaw: 'long', nose: 'straight', hair: SALT, female: true, glasses: '#6a3a5a', earring: '#d84a7a', hat: pulled, body: suit('#6a3a5a', { shirt: '#f4e8f0' }), item: paper('#6a3a5a'), moods: { "Many older nations now face ": "worried", "Fewer babies, longer lives. ": "happy" } },
  'Climate Negotiator': { skin: 'rosy', jaw: 'square', nose: 'straight', hair: BLACK, hat: slick, body: all(suit('#3a4a3a', { tie: '#6a8a3a' }), badge('#2a8a4a')), item: scroll('#2a8a4a'), moods: { "The United States opposed th": "worried", "One last question before the": "happy", "Exactly. Take this one too.": "happy", "Some deals work. Others take": "worried" } },
  // ------------------------------------------------------------ townspeople
  'Grandmother': { skin: 'deep', jaw: 'soft', nose: 'long', hair: WHITE, female: true, old: true, earring: '#ffd25a', hat: all(pulled, creases), body: sari('#d8c8a8', '#2a6a5a', '#8a3a2a'), moods: { "My son works in the Gulf. Hi": "sad" } },
  'Teenage Cousin': { skin: 'brown', jaw: 'round', nose: 'small', hair: BLACK, female: true, child: true, eyeW: 11, hat: front, body: all(dress('#f4a03a', { collar: '#fff8ea' }), braids('#d84a7a')), moods: { "He brought me blue jeans. Gr": "happy" } },
  'College Student': { skin: 'brown', jaw: 'soft', nose: 'straight', hair: DKBROWN, female: true, back: longBack, hat: all(front, bindi), body: all(dress('#3a8a8a', { collar: '#f4d03f' }), band('#8a5434')), item: book('#c8622e'), moods: { "I want to see the world and ": "happy" } },
  'Shop Assistant': { skin: 'brown', jaw: 'narrow', nose: 'broad', hair: BLACK, hat: waves, body: shirt('#c8a040'), item: s => { s.P('#d84a7a', [[62, 66], [84, 64], [85, 86], [63, 88]]); s.O('#2a2630', 73, 76, 9); s.O('#e4e0f0', 73, 76, 2.6); s.L('#8c88a4', [[68, 72], [71, 70]]); }, moods: { "In the 1990s everyone wanted": "happy", "The music shows play songs f": "happy" } },
  'Plant Worker': { skin: 'brown', jaw: 'square', nose: 'long', hair: BLACK, moustache: true, hat: softCap('#c83a34'), body: overalls('#c83a34', '#f4f0e8'), item: crate('#c83a34', '#fff8ea'), moods: { "The pay is steady and I need": "sad", "The company is foreign. If c": "worried" } },
  'Office Manager': { skin: 'brown', jaw: 'wide', nose: 'straight', hair: SALT, female: true, glasses: '#c89828', earring: '#ffd25a', back: bobBack, hat: all(front, bindi), body: suit('#4a3a6a', { shirt: '#f4f0e8', pin: '#ffd25a' }), item: folder('#2a6a5a'), moods: { "If wages go up here, the boa": "worried", "If wages go up here, the com": "worried" } },
  'Parts Buyer': { skin: 'tan', jaw: 'round', nose: 'hooked', hair: DKBROWN, bald: true, beard: 'jaw', moustache: true, hat: fringe, body: shirt('#8a5a7a'), item: clip, moods: { "My list has parts from many ": "worried" } },
  'Shift Manager': { skin: 'brown', jaw: 'long', nose: 'small', hair: BLACK, beard: 'goatee', hat: ballcap('#8a1e2a'), body: suit('#8a1e2a', { tie: '#f4d03f' }), item: clip, moods: { "The menu changes from place ": "happy" } },
  'Young Customer': { skin: 'rosy', jaw: 'soft', nose: 'small', hair: DKBROWN, child: true, eyeW: 11, hat: all(messy, freckles), body: tee('#3a8ac8', '#f4f0e8'), item: cup('#f4a02a'), moods: { "It is not really about the f": "happy" } },
  'Shop Owner': { skin: 'rosy', jaw: 'wide', nose: 'broad', hair: GREY, old: true, moustache: true, hat: thin, bald: true, body: apron('#3a5a6a', '#f0ead8'), item: left(s => { s.L('#c08c54', [[60, 90], [82, 58]], 2); s.L('#c08c54', [[66, 92], [88, 60]], 2); s.O('#f4f0e8', 70, 80, 13, 9); s.O('#c8262c', 70, 77, 9, 4); }), moods: { "Years ago nobody here asked ": "happy" } },
  'Trade Delegate': { skin: 'rosy', jaw: 'long', nose: 'long', hair: BROWN, hat: waves, body: all(suit('#3a5a8a', { bow: '#c8262c' }), badge('#c8262c')), item: folder('#22202e'), moods: { "I can hear the crowd outside": "worried" } },
  'Record Seller': { skin: 'deep', jaw: 'long', nose: 'broad', hair: BLACK, beard: 'goatee', hat: all(coils, headband('#f4d03f')), body: shirt('#8a3a8a', { neck: '#f4d03f' }), item: s => { s.O('#1c1420', 74, 75, 14); s.O('#c8262c', 74, 75, 5); s.O('#f4ead0', 74, 75, 1.6); s.L('#6c6880', [[64, 70], [68, 65]], 2); }, moods: { "I sell music from Argentina,": "happy" } },
  'Language Teacher': { skin: 'tan', jaw: 'narrow', nose: 'long', hair: AUBURN, female: true, glasses: '#3a5a3a', hat: bun, body: dress('#5a7a4a', { brooch: '#ffd25a' }), item: book('#c89028'), moods: { "My students came from many l": "happy" } },
  'Assembly Worker': { skin: 'rosy', jaw: 'gaunt', nose: 'small', hair: BLACK, female: true, hat: all(pulled, facemask('#c8e0d8')), body: apron('#5a6a5a', '#d8e4d8'), item: toy, moods: { "We make toys I never had as ": "sad" } },
  'Line Boss': { skin: 'rosy', jaw: 'square', nose: 'broad', hair: SALT, stubble: true, thick: true, old: true, hat: crop, body: all(field('#4a5a6a', { button: '#c8c2d0' }), badge('#c8262c', 30, 74)), item: s => { s.O(STEEL[1], 74, 76, 11); s.O('#fffaf0', 74, 76, 8.5); s.L('#2a1224', [[74, 76], [74, 70]]); s.L('#c8262c', [[74, 76], [79, 78]]); s.L(STEEL[0], [[74, 65], [74, 61]], 4); }, moods: { "Foreign buyers want it cheap": "angry" } },
  'Young Manager': { skin: 'rosy', jaw: 'narrow', nose: 'straight', hair: BLACK, glasses: '#2a5a8a', hat: waves, body: suit('#4a6a8a', { tie: '#c8262c' }), item: phone(), moods: { "My father worked in a state ": "happy", "They say the next step is to": "happy" } },
  'Conference Host': { skin: 'light', jaw: 'soft', nose: 'hooked', hair: GREY, female: true, old: true, earring: '#e4e0f0', back: bobBack, hat: front, body: suit('#2a5a6a', { shirt: '#f4f0e8', pin: '#c8262c' }), item: ringMic, moods: { "Every nation agrees that the": "happy" } },
  'Treaty Writer': { skin: 'rosy', jaw: 'round', nose: 'long', hair: GINGER, female: true, glasses: '#6a3a2a', hat: all(pulled, freckles), body: suit('#4a5a3a', { shirt: '#f4ecd8' }), item: s => { paper('#2a5a3a')(s); s.L('#1c1420', [[64, 88], [82, 66]], 3); }, moods: { "The ozone agreement worked. ": "happy" } },
  'Vaccine Nurse': { skin: 'deep', jaw: 'soft', nose: 'small', hair: BLACK, female: true, earring: '#ffd25a', hat: all(coils, nurseCap('#2a6ab0')), body: all(shirt('#e8f0f4', { neck: '#5aa8a0' }), steth), item: s => { s.L('#e4e0f0', [[62, 86], [80, 66]], 7); s.L('#8cd0f0', [[66, 82], [74, 73]], 4); s.L(STEEL[0], [[80, 66], [86, 59]], 2); s.L('#c8262c', [[60, 89], [64, 84]], 4); fist(s, 70, 80); }, moods: { "In 2003 SARS spread from Eas": "worried", "We also treat AIDS. New medi": "happy", "In 2003 SARS broke out in Ea": "worried" } },
  'Electrician': { skin: 'brown', jaw: 'wide', nose: 'hooked', hair: BLACK, beard: 'full', moustache: true, hat: hardhat('#f4f0e8'), body: overalls('#3a6a8a', '#d8d0c0'), item: s => { for (let r = 12; r > 4; r -= 3.5) for (let i = 0; i < 18; i++) { const a = i / 18 * 6.29, b = (i + 1) / 18 * 6.29; s.L('#e8702a', [[73 + Math.cos(a) * r, 77 + Math.sin(a) * r], [73 + Math.cos(b) * r, 77 + Math.sin(b) * r]], 2); } fist(s, 73, 66); }, moods: { "I helped build this place, b": "sad" } }
};

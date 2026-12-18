// Chapter 27's faces (Latin America, 1940s-2000s): Mexico City, Guatemala,
// Cuba, Chile and Brazil.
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
// a long plain gown, cassock or thawb with a slit neck
const robe = (col, trim) => B => {
  const t = R(col);
  tunic(B, t);
  B.L(trim || t[0], [[34, 65], [45, 70], [56, 65]], 3);
  B.L(t[0], [[45, 70], [45, 92]], 2);
  for (const y of [76, 82]) B.O(trim || t[2], 48, y, 1);
};
// a neckerchief knotted at the throat
const scarfNeck = col => B => { const t = R(col); B.P(t[1], [[32, 64], [58, 64], [52, 71], [46, 78], [40, 70]]); B.O(t[0], 45, 68, 3); B.L(t[2], [[36, 65], [44, 70]]); };
// a strap, sash or bandolier across the chest
const band = (col, edge) => B => { B.L(col, [[20, 72], [62, 92]], 7); if (edge) for (let i = 0; i < 6; i++) B.D(edge, 25 + i * 6, 73 + i * 3, 2, 2); };
const badge = (col, x = 63, y = 75) => B => { B.P('#fffaf0', [[x - 4, y - 3], [x + 5, y - 3], [x + 5, y + 5], [x - 4, y + 5]]); B.L(col, [[x - 3, y - 1], [x + 3, y - 1]], 2); B.L('#6c5c70', [[x - 2, y + 2], [x + 3, y + 2]]); };

// ---------------------------------------------------------------- face marks
const freckles = H => { for (const [x, y] of [[52, 49], [55, 47], [57, 50], [31, 48], [33, 50], [46, 47]]) H.D('#a85848', x, y); };
const creases = H => { H.L('#7c3c40', [[47, 49], [52, 54], [52, 59]]); H.L('#7c3c40', [[59, 39], [63, 37]]); };
const bags = H => { H.L('#8c4448', [[47, 46], [52, 47], [57, 45]]); H.L('#8c4448', [[30, 46], [35, 46]]); };
const mole = (x, y) => H => H.D('#4a2030', x, y, 2, 2);
const smudge = H => { H.L('#8c5a50', [[52, 50], [58, 48]], 3, 1); H.L('#8c5a50', [[34, 27], [41, 26]], 2, 1); };
const scar = H => H.L('#8c4448', [[54, 47], [59, 55]]);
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
// felt or straw hat with a brim and a dented crown
const fedora = (col, ribbon = '#2a2230') => hat(H => {
  const c = R(col);
  H.B(c[1], [[26, 26], [27, 10], [35, 6], [45, 10], [55, 6], [63, 10], [65, 26]]);
  H.L(c[0], [[45, 10], [46, 17]], 2);
  H.L(c[2], [[31, 9], [36, 8]], 2); H.L(c[2], [[53, 9], [60, 10]], 2);
  H.P(ribbon, [[26, 18], [65, 17], [65, 24], [26, 25]]);
  H.B(c[0], [[12, 27], [18, 22], [30, 26], [46, 24], [62, 25], [74, 21], [80, 26], [66, 30], [46, 28], [26, 31]]);
});
const bowler = (col, ribbon = '#2a2230') => hat(H => {
  const c = R(col);
  H.B(c[1], [[25, 26], [27, 11], [37, 5], [52, 5], [63, 11], [66, 26]]);
  H.B(c[2], [[46, 8], [55, 9], [61, 15], [54, 14]]);
  H.L(ribbon, [[27, 22], [45, 20], [64, 22]], 4);
  H.B(c[0], [[14, 27], [22, 24], [30, 26], [46, 24], [64, 26], [72, 22], [77, 25], [68, 30], [46, 28], [28, 30]]);
});
// a very wide brimmed hat with a tall crown
const sombrero = (col, ribbon) => hat(H => {
  const c = R(col);
  H.B(c[1], [[28, 24], [33, 6], [45, 2], [57, 6], [63, 24]]);
  H.B(c[2], [[46, 5], [55, 8], [59, 18], [50, 15]]);
  H.P(ribbon || c[0], [[30, 17], [61, 16], [62, 23], [29, 24]]);
  H.B(c[0], [[10, 24], [16, 18], [26, 23], [46, 21], [66, 23], [74, 17], [80, 23], [70, 31], [46, 29], [20, 31]]);
  H.B(c[1], [[15, 24], [28, 25], [46, 23], [64, 25], [76, 23], [66, 28], [46, 26], [25, 28]]);
  if (ribbon) for (const x of [17, 28, 63, 73]) H.D(ribbon, x, 25, 3, 2);
});
const beret = (col, star) => hat(H => {
  const c = R(col);
  H.B(c[1], [[19, 25], [17, 13], [30, 6], [52, 4], [70, 8], [77, 18], [68, 25], [46, 21], [28, 24]]);
  H.B(c[2], [[42, 7], [58, 7], [70, 13], [54, 12]]);
  H.L(c[0], [[21, 25], [34, 22], [48, 20], [68, 25]], 3);
  if (star) H.P(star, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => [41 + Math.sin(i * Math.PI / 5) * (i % 2 ? 2.4 : 6), 14 - Math.cos(i * Math.PI / 5) * (i % 2 ? 2.4 : 6)]));
});
const ballcap = col => hat(H => {
  const c = R(col);
  H.B(c[1], [[23, 27], [24, 14], [35, 7], [54, 7], [66, 14], [68, 27], [46, 22]]);
  H.B(c[2], [[42, 9], [55, 10], [63, 16], [52, 14]]);
  H.L(c[0], [[45, 8], [42, 22]]); H.O(c[0], 46, 7, 3, 2);
  H.B(c[0], [[6, 30], [16, 23], [32, 21], [46, 23], [42, 26], [24, 27], [10, 33]]);
});
const helmet = col => hat(H => {
  const c = R(col);
  H.B(c[1], [[20, 30], [22, 14], [34, 5], [57, 5], [69, 14], [72, 34], [62, 30], [58, 25], [44, 23], [28, 26]]);
  H.B(c[2], [[42, 8], [56, 8], [65, 16], [52, 14]]);
  H.L(c[0], [[21, 29], [30, 23], [46, 21], [62, 26], [72, 33]], 3);
});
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
// a shawl drawn up over head and shoulders
const hood = (col, trim) => (H, h) => {
  const c = R(col);
  H.L(h[1], [[31, 30], [42, 24], [58, 27]], 7, 4);
  H.cut(23);
  H.B(c[1], [[19, 46], [19, 20], [32, 8], [50, 5], [66, 12], [76, 30], [80, 60], [86, 80], [62, 78], [50, 72], [62, 56], [63, 30], [44, 23], [30, 27], [26, 42], [30, 58], [42, 72], [26, 76], [20, 62]]);
  H.L(c[2], [[28, 14], [48, 9], [66, 17], [73, 34]], 3);
  H.L(trim || c[0], [[30, 58], [27, 42], [31, 28], [44, 23], [62, 29], [64, 46], [58, 62]], 2);
};
// a cloth tied round the brow
const headband = col => (H, h) => { const c = R(col); H.L(c[1], [[25, 29], [34, 24], [50, 23], [66, 30]], 5); H.L(c[2], [[36, 22], [52, 22]]); H.B(c[1], [[65, 28], [76, 24], [74, 32], [78, 40], [66, 34]]); };
const flower = (col, x = 62, y = 20) => H => { for (let i = 0; i < 5; i++) H.O(col, x + Math.cos(i * 1.26) * 4.4, y + Math.sin(i * 1.26) * 4.4, 3.4); H.O('#ffd25a', x, y, 2.6); };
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
const brush = col => B => { B.L(WOOD[1], [[66, 88], [80, 64]], 4); B.L(STEEL[1], [[79, 66], [82, 61]], 6); B.L(col, [[82, 61], [86, 53]], 7, 2); fist(B, 70, 80); };
const paintPot = col => B => { B.P(STEEL[1], [[60, 72], [82, 72], [79, 90], [63, 90]]); B.O(STEEL[0], 71, 72, 11, 3.6); B.O(col, 71, 72, 9, 2.6); B.L(col, [[75, 72], [76, 82]], 3); B.L(STEEL[0], [[61, 71], [71, 62], [81, 71]]); };
const wrench = B => { B.L(STEEL[0], [[66, 90], [78, 66]], 7); B.L(STEEL[1], [[66, 89], [78, 66]], 4); B.O(STEEL[1], 80, 62, 7.5); B.P('#2a1224', [[79, 62], [82, 52], [89, 57]]); B.L(STEEL[2], [[68, 84], [76, 68]]); fist(B, 69, 82); };
const hammer = B => { B.L(WOOD[1], [[66, 90], [76, 64]], 5); B.P(STEEL[0], [[66, 58], [70, 52], [87, 60], [84, 69]]); B.L(STEEL[2], [[71, 55], [83, 61]], 2); fist(B, 69, 80); };
const rifle = B => { B.L(WOOD[0], [[71, 92], [80, 66]], 8); B.L(WOOD[1], [[72, 90], [80, 68]], 3); B.L(STEEL[0], [[79, 70], [84, 50]], 4); B.L(STEEL[2], [[82, 58], [85, 46]], 2, 1); B.O(GOLD, 75, 80, 2.4); };
const stick = (top) => B => { B.L(WOOD[0], [[74, 92], [79, 52]], 5); B.L(WOOD[2], [[74, 90], [78, 56]]); if (top) B.O(top, 79, 51, 4); fist(B, 76, 74); };
const cane = B => { for (const [x, d] of [[72, 0], [79, 4], [85, -2]]) { B.L('#8a9a34', [[x - 4, 92], [x, 52 + d]], 5); for (let y = 60; y < 88; y += 9) B.L('#4c6420', [[x - 6 + (92 - y) / 10, y], [x + (92 - y) / 10, y + 1]]); B.L('#b8c858', [[x, 54 + d], [x + 5, 46 + d]], 3, 1); } fist(B, 72, 80); };
const sack = (col = '#b89a68') => B => { const c = R(col); B.B(c[1], [[56, 92], [58, 68], [66, 62], [80, 60], [89, 72], [89, 92]]); B.B(c[2], [[66, 68], [78, 65], [84, 74], [72, 76]]); B.L(c[0], [[64, 62], [76, 60]], 4); B.L(c[0], [[68, 80], [72, 90]]); };
const tray = (...cols) => B => { B.B(WOOD[1], [[50, 80], [88, 76], [86, 88], [56, 92]]); B.L(WOOD[2], [[52, 80], [86, 77]], 2); cols.forEach((c, i) => { B.O(c, 58 + i * 10, 77 - i, 5); B.D('#ffffff', 56 + i * 10, 74 - i, 2, 2); }); };
const crate = (col = '#b07c44', mark) => B => { const c = R(col); B.P(c[1], [[56, 68], [86, 66], [88, 92], [58, 92]]); B.L(c[0], [[57, 70], [86, 68]], 3); B.L(c[0], [[60, 72], [85, 90]], 2); B.L(c[0], [[85, 70], [62, 90]], 2); if (mark) { B.P(mark, [[67, 76], [77, 75], [78, 83], [68, 84]]); } };
const cup = (col = '#c8262c') => B => { B.P('#f4ecd8', [[64, 68], [80, 68], [77, 86], [67, 86]]); B.P(col, [[65, 73], [79, 73], [78, 80], [66, 80]]); B.L('#8a7c88', [[63, 67], [81, 67]], 3); B.L('#e4dcd8', [[70, 68], [72, 61], [70, 56]], 2); fist(B, 74, 82); };
const placard = (col, mark = '#fff8ea') => B => { B.L(WOOD[1], [[77, 92], [77, 64]], 4); const c = R(col); B.P(c[1], [[62, 48], [88, 46], [88, 68], [64, 70]]); B.L(mark, [[66, 55], [84, 53]], 3); B.L(mark, [[68, 62], [82, 61]], 2); fist(B, 77, 78); };
const camera = B => { B.P('#2a2630', [[56, 70], [84, 68], [85, 88], [57, 90]]); B.P('#6c6880', [[62, 64], [74, 63], [75, 70], [63, 71]]); B.O('#8c88a4', 70, 79, 7.5); B.O('#2a3a6a', 70, 79, 4.6); B.D('#ffffff', 68, 76, 2, 2); B.O('#e4e0f0', 80, 73, 2.4); };
const drum = B => { B.P('#c8262c', [[54, 74], [86, 72], [84, 92], [56, 92]]); B.O('#f4ead0', 70, 73, 16, 6); for (let x = 56; x < 84; x += 9) B.L('#f4d03f', [[x, 78], [x + 5, 92]], 2); B.L(WOOD[2], [[56, 56], [68, 72]], 3); B.L(WOOD[2], [[86, 54], [74, 71]], 3); };
const bouquet = B => { B.P('#6a9a4a', [[66, 90], [60, 70], [84, 68], [74, 90]]); for (const [x, y, c] of [[62, 68, '#e8602a'], [72, 63, '#c8262c'], [82, 68, '#f4d03f'], [70, 73, '#d84a7a'], [80, 77, '#fff8ea']]) { B.O(c, x, y, 5); B.D('#ffd25a', x - 1, y - 1, 2, 2); } B.P('#e8dcc0', [[62, 78], [82, 77], [73, 92], [68, 92]]); };
const basket = (...cols) => B => { cols.forEach((c, i) => B.O(c, 62 + i * 9, 73 - (i % 2) * 3, 6)); B.P('#a8783c', [[54, 74], [88, 72], [84, 92], [60, 92]]); B.L('#d0a860', [[55, 76], [87, 74]], 3); for (let x = 62; x < 84; x += 6) B.L('#6c4820', [[x, 78], [x + 1, 92]]); };
const cloth = (a, b, c) => B => { [a, b, c].forEach((col, i) => B.L(col, [[58, 74 + i * 6], [88, 70 + i * 6]], 6)); B.L('#f4ead0', [[58, 77], [88, 73]]); for (let x = 60; x < 87; x += 5) B.L(a, [[x, 89], [x, 93]]); };
const photo = B => { B.P('#5c3428', [[60, 66], [82, 64], [84, 88], [62, 90]]); B.P('#e8dcc0', [[63, 69], [79, 67], [81, 85], [65, 87]]); B.O('#6c5c70', 72, 74, 4.4); B.B('#4a3e4a', [[66, 86], [68, 80], [76, 79], [80, 85]]); };
// pull a held thing in from the right edge so it is not cut off
const left = (item, d = 5) => B => {
  const m = ([x, y]) => [x - d, y], pts = p => p.map(m);
  item({ P: (c, p) => B.P(c, pts(p)), B: (c, p) => B.B(c, pts(p)), L: (c, p, ...w) => B.L(c, pts(p), ...w), O: (c, x, y, ...r) => B.O(c, x - d, y, ...r), D: (c, x, y, ...r) => B.D(c, x - d, y, ...r) });
};

// ---------------------------------------------------------------- the cast
export default {
  // ------------------------------------------------------------ Mexico
  'Muralist': { skin: 'tan', jaw: 'wide', nose: 'broad', hair: BLACK, moustache: 'big', thick: true, hat: all(stache, sombrero('#e8d090', '#c8602e')), body: all(shirt('#5a7ab8'), s => { s.O('#c8262c', 30, 80, 3); s.O('#f4d03f', 56, 84, 2.4); }, scarfNeck('#d84a7a')), item: left(brush('#c8262c')), moods: { "Welcome to Mexico City, the ": "happy", "Murals are grand, but costly": "sad", "Now you have heard Mexico. F": "happy", "Paint on the scaffold. Now g": "happy", "Take this. It fell out of th": "surprised" } },
  'Party Official': { skin: 'tan', jaw: 'round', nose: 'long', hair: SALT, bald: true, moustache: true, old: true, hat: all(thin, shine), body: suit('#3a3a44', { tie: '#2a8a4a', pin: '#c8262c', hanky: true }), item: book('#8a1e2a'), moods: { "Stability, my friend. Althou": "happy", "Corruption? Nonsense. Well, ": "worried" } },
  'Woman from 1968': { skin: 'tan', jaw: 'long', nose: 'straight', hair: SALT, female: true, glasses: '#4c3a48', earring: '#e4e0f0', back: longBack, hat: all(front, creases), body: dress('#c8a060', { collar: '#3a3a44' }), item: photo, moods: { "In 1968 I was a student. We ": "sad", "A one-party state can keep o": "angry", "In 1968 Mexico's one-party g": "sad", "We remember them every year.": "sad" } },
  'Visitor from Chiapas': { skin: 'brown', jaw: 'square', nose: 'broad', hair: BLACK, thick: true, hat: all(softCap('#3a3a44'), facemask('#c8262c')), body: all(shirt('#3a3a44'), band('#14141a', '#ffd25a'), scarfNeck('#c8262c')), item: stick(), moods: { "On January 1, 1994, the day ": "angry", "Zapata led the peasants in 1": "angry" } },
  'Paint Vendor': { skin: 'brown', jaw: 'round', nose: 'broad', hair: BLACK, female: true, earring: '#ffd25a', hat: front, back: longBack, body: all(dress('#c8407a', { yoke: '#f0ead8', sash: '#2a8a8a', beads: '#ffd25a' }), braids('#f4d03f')), item: tray('#c8262c', '#f4a02a', '#2a4ab0'), moods: { "Paint pots, bright as the ma": "happy", "Marigold, terracotta, cobalt": "happy" } },
  'Voter, July 2000': { skin: 'light', jaw: 'soft', nose: 'small', hair: DKBROWN, female: true, eyeW: 11, earring: '#ffd25a', back: bobBack, hat: all(front, flower('#ffd25a')), body: dress('#2a8a8a', { collar: '#fff8ea' }), item: paper('#2a5a8a'), moods: { "We did it! Vicente Fox of th": "happy", "He promised to clean up corr": "happy", "NAFTA tied us closer to the ": "worried" } },
  'Young Painter': { skin: 'brown', jaw: 'narrow', nose: 'small', hair: BLACK, child: true, eyeW: 11, hat: all(softCap('#c8602e'), smudge), body: shirt('#e8e0d0'), item: paintPot('#2a6ab0'), moods: { "Posters are cheap and quick,": "happy", "Bravo! Have a glowing chip o": "happy", "One day I will paint a whole": "happy" } },
  // ------------------------------------------------------------ Guatemala
  'Jacobo Arbenz': { skin: 'light', jaw: 'long', nose: 'long', hair: FAIR, hat: slick, body: suit('#4a5a4a', { tie: '#8a3a2a' }), item: scroll('#2a6ab0'), moods: { "A few own the land, and the ": "worried", "Now my hardest choice. Big e": "worried", "We gave unused land to the p": "worried", "In 1954 it will invade with ": "sad" } },
  'Coffee Seller': { skin: 'tan', jaw: 'round', nose: 'straight', hair: BLACK, female: true, earring: '#ffd25a', hat: all(bun, flower('#d84a7a')), body: all(dress('#e8602a', { yoke: '#f0ead8', sash: '#2a8a4a' })), item: basket('#8a2a1c', '#a8382c', '#6a1e14'), moods: { "One year coffee sells high a": "sad", "Run my stall for a season an": "happy", "You felt it. Prices made in ": "sad" } },
  'Campesino': { skin: 'brown', jaw: 'gaunt', nose: 'hooked', hair: BLACK, stubble: true, old: true, hat: sombrero('#d8c080', '#c8262c'), body: all(shirt('#e8e0c8'), band('#c8262c')), item: stick(), moods: { "I never went to school, but ": "worried", "You know your causes. Take t": "happy", "Land to the people who work ": "happy" } },
  'Village Teacher': { skin: 'tan', jaw: 'narrow', nose: 'straight', hair: DKBROWN, moustache: true, glasses: '#3a2a30', hat: flatCap('#5a4a3a'), body: suit('#7a4a3a', { shirt: '#f0ead8', tie: '#3a5a4a' }), item: book('#2a5a8a'), moods: { "In 1944 workers and the midd": "happy", "Land reform, better rights f": "happy", "Arbenz goes further than Aré": "worried" } },
  'United Fruit Foreman': { skin: 'rosy', jaw: 'wide', nose: 'broad', hair: GINGER, moustache: true, stubble: true, thick: true, hat: sombrero('#f4ecd8', '#3a3a44'), body: all(field('#e8e0c8', { button: '#8a7c58' }), scarfNeck('#3a5a3a')), item: s => { for (const [a, b] of [[64, 62], [70, 60], [76, 62], [82, 66]]) { s.L('#f4d03f', [[72, 84], [a, b + 8], [a + 2, b]], 6, 3); s.L('#8a6a14', [[a + 2, b], [a + 3, b - 3]], 2); } s.O('#6c4c14', 72, 85, 4); }, moods: { "Now Arbenz wants almost half": "angry", "Arbenz's 1953 move to take u": "angry", "Our ships, our railways, our": "happy" } },
  'Pablo Neruda': { skin: 'light', jaw: 'wide', nose: 'hooked', hair: DKBROWN, old: true, brow: '#5c3428', hat: all(flatCap('#5a4a3a'), bags, creases, mole(54, 52)), body: suit('#3a3a52', { tie: '#8a2a2a' }), item: s => { book('#2a6a5a')(s); }, lidded: true, moods: { "Governments that serve the c": "angry", "Chilean poet Pablo Neruda's ": "angry", "Before 1933 the United State": "sad" } },
  'Weaver': { skin: 'brown', jaw: 'soft', nose: 'broad', hair: BLACK, female: true, earring: '#ffd25a', hat: all(front, headband('#c8262c')), body: all(dress('#2a4fa8', { yoke: '#c8262c', sash: '#d84a7a', beads: '#ffd25a' }), braids('#2a8a4a')), item: left(cloth('#c8262c', '#f4d03f', '#2a8a4a')), moods: { "Later, soldiers will come to": "worried", "After 1954 military governme": "sad" } },
  // ------------------------------------------------------------ Cuba
  'Fidel Castro': { skin: 'light', jaw: 'square', nose: 'straight', hair: BLACK, beard: 'full', moustache: true, thick: true, hat: softCap('#5a6a3a'), body: all(field('#5a6a3a', { button: '#3a3a2a' }), band('#4c2c18')), item: rifle, moods: { "In 1959 Castro's rebels took": "happy", "But we will not allow opposi": "angry", "Cuba's revolution greatly im": "happy" } },
  'Che Guevara': { skin: 'light', jaw: 'narrow', nose: 'straight', hair: DKBROWN, beard: 'wisp', moustache: true, thick: true, back: (H, h) => H.B(h[1], [[22, 30], [34, 14], [60, 14], [74, 30], [78, 52], [74, 64], [66, 56], [60, 40], [28, 34], [26, 48], [21, 46]]), hat: all(neat, beret('#2a2a2a', '#ffd25a'), (H, h) => { H.onFace(h[1], [[90, 34], [62, 35], [60, 46], [62, 54], [90, 52]]); H.B(h[1], [[36, 61], [44, 63], [51, 60], [48, 66], [41, 67]]); }), body: field('#6a6a44', { button: '#3a3a2a' }), item: book('#8a3a2a'), moods: { "One day I will try the same ": "angry" } },
  'Bearded Rebel': { skin: 'tan', jaw: 'wide', nose: 'broad', hair: BROWN, beard: 'long', moustache: 'big', back: (H, h) => H.B(h[1], [[22, 30], [34, 14], [60, 14], [74, 30], [76, 54], [66, 60], [60, 40], [28, 34], [26, 50], [21, 48]]), hat: all(headband('#c8262c'), neat, headband('#c8262c'), scar), body: all(field('#5a6a3a'), band('#6c4420', '#ffd25a')), item: rifle, moods: { "They call us the barbudos, t": "happy", "No shaving until we win. Tha": "happy" } },
  'Poster Printer': { skin: 'brown', jaw: 'long', nose: 'straight', hair: BLACK, beard: 'goatee', glasses: '#2a2028', hat: all(softCap('#c89828'), smudge), body: apron('#3a4a6a', '#d84a7a'), item: left(placard('#c8262c')), moods: { "A mural takes years. A print": "happy", "Press at the press, posters ": "happy", "That famous Che poster? Draw": "happy" } },
  'Volunteer Teacher': { skin: 'tan', jaw: 'soft', nose: 'small', hair: DKBROWN, female: true, eyeW: 11, back: longBack, hat: all(front, beret('#c8262c')), body: all(field('#e8e0d0', { button: '#8a7c58', collar: '#8a9a6a' })), item: s => { s.B('#2a5a3a', [[64, 70], [80, 68], [82, 86], [66, 88]]); s.B('#ffd25a', [[68, 73], [77, 72], [78, 81], [69, 82]]); s.L(STEEL[0], [[66, 70], [72, 60], [80, 69]], 2); }, moods: { "The countryside was always l": "happy", "Supplies in, families coming": "happy", "Go and tell Fidel the school": "happy" } },
  'Cane Cutter': { skin: 'deep', jaw: 'square', nose: 'broad', hair: BLACK, stubble: true, thick: true, hat: sombrero('#d8c080', '#6c4420'), body: shirt('#e8e0c8', { neck: '#c8b890' }), item: left(cane), moods: { "Sugar, sugar, sugar. When th": "sad", "Cuba never escaped its depen": "sad", "The cane cuts your hands. We": "worried" } },
  'Farm Family': { skin: 'brown', jaw: 'round', nose: 'straight', hair: BLACK, female: true, hat: headscarf('#d8a028'), body: all(dress('#8ac0a0', { sash: '#c8602e' })), item: s => { s.B('#d84a7a', [[60, 92], [62, 74], [86, 72], [88, 92]]); s.O('#d68c5a', 74, 68, 8); s.B('#1c1420', [[66, 66], [70, 59], [80, 59], [83, 67], [76, 63]]); s.D('#2a1224', 70, 68, 2, 2); s.D('#2a1224', 76, 68, 2, 2); s.L('#96483c', [[71, 73], [76, 73]]); }, moods: { "Our children never had a sch": "happy", "The cities had doctors. We h": "happy" } },
  'Old Planter': { skin: 'rosy', jaw: 'wide', nose: 'hooked', hair: GREY, moustache: 'big', old: true, hat: all(stache, fedora('#f4ecd8', '#14141a')), body: suit('#f4ecd8', { bow: '#22202e', shirt: '#ffffff' }), item: stick('#ffd25a'), moods: { "Foreign properties taken, fa": "angry", "Hmph. You are right. Take th": "sad", "In 1961 exiles landed with A": "angry" } },
  // ------------------------------------------------------------ Chile
  'Salvador Allende': { skin: 'light', jaw: 'round', nose: 'straight', hair: SALT, moustache: true, glasses: '#14101a', thick: true, old: true, hat: waves, body: suit('#3a3a44', { tie: '#c8262c' }), item: ringMic, moods: { "And I keep to the constituti": "happy", "Hear the worker, the lady wi": "worried", "The United States is doing a": "worried" } },
  'Factory Worker': { skin: 'tan', jaw: 'square', nose: 'long', hair: BLACK, moustache: true, stubble: true, hat: flatCap('#3a3a44'), body: all(overalls('#3a5a8a', '#d8d0c0'), scarfNeck('#c8262c')), item: hammer, moods: { "We run the factory now! Popu": "happy", "But the radicals say Allende": "worried", "United. Never defeated. We h": "angry" } },
  'Worried Shopper': { skin: 'light', jaw: 'long', nose: 'straight', hair: AUBURN, female: true, earring: '#e4e0f0', back: bobBack, hat: all(front, bags), body: dress('#8a5a7a', { collar: '#ffffff', brooch: '#ffd25a' }), item: basket('#e4e0f0'), moods: { "The buses do not run. Our mo": "worried", "Castro came to visit, you kn": "angry", "Allende's programs, and the ": "sad", "Every morning I turn on the ": "worried" } },
  'Soldier': { skin: 'tan', jaw: 'long', nose: 'small', hair: BLACK, hat: helmet('#4a5048'), body: all(field('#4a5048', { button: '#2a2a24' }), band('#2a2a24')), item: rifle, moods: { "Everyone knows a coup is com": "worried", "In the late summer of 1973 C": "worried", "The palace has fallen. Curfe": "sad" } },
  'Radio Announcer': { skin: 'light', jaw: 'soft', nose: 'long', hair: DKBROWN, moustache: true, glasses: '#8a7a5a', hat: all(parted, headset), body: suit('#7a4a3a', { shirt: '#ffffff', tie: '#3a3a5a' }), item: ringMic, moods: { "Good morning, Chile. Every d": "happy", "September 11, 1973. The mili": "worried" } },
  'Parish Priest': { skin: 'tan', jaw: 'round', nose: 'broad', hair: GREY, bald: true, old: true, hat: fringe, body: all(robe('#2a2a2a'), s => s.P('#ffffff', [[40, 65], [50, 65], [49, 70], [41, 70]])), item: book('#22202e'), moods: { "Across the region, countries": "sad", "What followed here was almos": "sad", "Democracy came back in 1990.": "happy", "Under General Pinochet about": "sad", "In El Salvador, Archbishop R": "sad" } },
  'Foreign Reporter': { skin: 'rosy', jaw: 'narrow', nose: 'hooked', hair: GINGER, hat: all(fedora('#5a5444', '#22202e'), freckles), body: all(field('#a89a7a', { button: '#5c4830' }), badge('#c8262c')), item: camera, moods: { "Sharp work. The generals all": "happy", "In 1998 Pinochet was arreste": "happy" } },
  // ------------------------------------------------------------ Brazil and the region today
  'Community Organizer': { skin: 'deep', jaw: 'round', nose: 'broad', hair: BLACK, female: true, earring: '#ffd25a', hat: headscarf('#2a8a8a', '#f4d03f'), body: dress('#e8602a', { yoke: '#ffd25a', collar: '#f0ead8' }), item: clip, moods: { "So people built these hillsi": "happy", "Nobody pipes water up here, ": "worried", "Alone? Pump it full, fit the": "worried", "Water on the hill! Working t": "happy" } },
  'Samba Drummer': { skin: 'deep', jaw: 'long', nose: 'broad', hair: BLACK, beard: 'goatee', moustache: true, hat: fedora('#f4f0e8', '#2a8a4a'), body: tee('#ffffff', '#2a8a4a'), item: drum, moods: { "Samba is Brazilian, with dee": "happy", "Catch each beat in the right": "happy", "Our music went around the wo": "happy" } },
  'Workers Party Activist': { skin: 'tan', jaw: 'wide', nose: 'broad', hair: SALT, bald: true, beard: 'full', moustache: true, hat: thin, body: all(shirt('#c8262c'), s => { s.O('#ffd25a', 62, 76, 2); s.O('#ffd25a', 62, 76, 4.4, 1.4); }), item: mic, moods: { "In 2002 Brazil elected Lula,": "happy", "His policies began to shrink": "happy", "Later Dilma Rousseff became ": "happy" } },
  'Book Lover': { skin: 'light', jaw: 'narrow', nose: 'small', hair: AUBURN, female: true, glasses: '#4c3a48', eyeW: 11, hat: all(curly, freckles), body: dress('#4aa88a', { collar: '#fff8ea' }), item: book('#d8a028'), moods: { "I am reading One Hundred Yea": "happy", "Writers call it magical real": "surprised", "In the 1960s writers like Jo": "happy" } },
  'Street Vendor': { skin: 'brown', jaw: 'wide', nose: 'hooked', hair: BLACK, female: true, old: true, earring: '#ffd25a', hat: all(bowler('#3a3a2a', '#14141a')), body: all(dress('#c8262c', { yoke: '#2a4fa8', beads: '#ffd25a' }), braids('#f4d03f')), item: tray('#f4a02a', '#8ac028', '#c8262c'), moods: { "In Peru, Bolivia and Ecuador": "happy", "In Argentina it took 15 bill": "worried" } },
  'Dancer': { skin: 'brown', jaw: 'soft', nose: 'small', hair: BLACK, female: true, eyeW: 11, earring: '#ffd25a', back: longBack, hat: all(front, flower('#ffffff', 63, 22)), body: dress('#d84a7a', { yoke: '#ffd25a', sash: '#2a8a8a', beads: '#ffd25a' }), moods: { "We dance in the square every": "happy" } },
  'Kid with a Wrench': { skin: 'brown', jaw: 'round', nose: 'small', hair: BLACK, child: true, eyeW: 11, hat: all(ballcap('#2a8a8a'), freckles), body: tee('#d8a028', '#f4f0e8'), item: wrench, moods: { "I fix pipes and I know my hi": "happy", "No way! OK, you win this shi": "surprised", "Righty tighty, lefty loosey.": "happy" } },
  // ------------------------------------------------------------ townspeople
  'Government Clerk': { skin: 'tan', jaw: 'narrow', nose: 'small', hair: GREY, glasses: '#6a5a3a', old: true, hat: parted, body: suit('#5a5a62', { bow: '#3a3a44' }), item: folder(), moods: { "I have worked here under man": "worried" } },
  'News Photographer': { skin: 'tan', jaw: 'square', nose: 'long', hair: BLACK, beard: 'jaw', hat: curly, body: all(shirt('#8a8a5a'), band('#2a2a24')), item: camera, moods: { "People danced in the streets": "happy" } },
  'Flower Seller': { skin: 'brown', jaw: 'gaunt', nose: 'long', hair: GREY, female: true, old: true, hat: hood('#4a5a8a', '#f0ead8'), body: dress('#6a3a5a', {}), item: bouquet, moods: { "I leave flowers here for my ": "sad" } },
  'Estate Owner': { skin: 'rosy', jaw: 'long', nose: 'long', hair: BROWN, moustache: true, hat: slick, body: all(suit('#d8c8a0', { tie: '#6a1a2a', shirt: '#ffffff' })), item: cup('#3a5a3a'), moods: { "My grandfather cleared this ": "angry" } },
  'Farm Mother': { skin: 'brown', jaw: 'narrow', nose: 'broad', hair: BLACK, female: true, hat: all(pulled, creases), body: all(dress('#c8b890', { yoke: '#a8483a' })), item: left(sack('#b89a68')), moods: { "We were told we may get a fi": "happy" } },
  'Young Weaver': { skin: 'brown', jaw: 'round', nose: 'small', hair: BLACK, female: true, child: true, eyeW: 11, hat: all(front, headband('#f4d03f')), body: all(dress('#c8262c', { yoke: '#2a4fa8' }), braids('#f4d03f')), item: cloth('#2a4fa8', '#f4d03f', '#c8262c'), moods: { "Red, blue, yellow. Each vill": "happy" } },
  'Dock Loader': { skin: 'deep', jaw: 'wide', nose: 'broad', hair: BLACK, beard: 'jaw', moustache: true, hat: headband('#c8262c'), back: (H, h) => H.B(h[1], [[24, 30], [34, 14], [54, 13], [68, 26], [70, 46], [60, 40], [30, 32]]), body: tee('#8a7a5a'), item: crate('#b07c44', '#f4d03f'), moods: { "The ship leaves tonight, so ": "worried" } },
  'Shipping Clerk': { skin: 'rosy', jaw: 'soft', nose: 'small', hair: BLACK, glasses: '#2a2028', hat: slick, body: all(suit('#e8e0c8', { bow: '#3a5a3a', shirt: '#ffffff' })), item: clip, moods: { "If the land law stands, ther": "worried" } },
  'Teenage Teacher': { skin: 'tan', jaw: 'round', nose: 'straight', hair: BROWN, female: true, child: true, eyeW: 11, hat: all(tail, bangs), body: all(field('#8a9a6a'), scarfNeck('#c8262c')), item: book('#e8602a'), moods: { "I am still young, yet I teac": "happy" } },
  'Adult Student': { skin: 'deep', jaw: 'gaunt', nose: 'broad', hair: WHITE, old: true, beard: 'jaw', moustache: true, hat: crop, body: shirt('#a8b8c8'), item: s => { paper('#4c3a2a')(s); s.L('#d8a028', [[62, 89], [80, 66]], 4); }, moods: { "Today I wrote my own name. T": "happy" } },
  'Farm Wife': { skin: 'tan', jaw: 'wide', nose: 'small', hair: DKBROWN, female: true, hat: all(front, headscarf('#c8602e')), body: apron('#5a6a8a', '#e8e0d0'), item: basket('#f4ecd8', '#f4e0c0', '#f4ecd8'), moods: { "A doctor came last week, the": "happy" } },
  'Storekeeper': { skin: 'tan', jaw: 'long', nose: 'hooked', hair: SALT, female: true, old: true, glasses: '#8a7a5a', hat: bun, body: apron('#8a4a5a', '#d8d0c0'), item: s => { s.P('#c8262c', [[62, 68], [80, 66], [82, 88], [64, 90]]); s.L('#e4e0f0', [[63, 70], [80, 68]], 3); s.P('#f4ead0', [[65, 75], [79, 74], [80, 83], [66, 84]]); }, moods: { "Goods from the north have st": "worried", "Most of my goods come from t": "worried" } },
  'Tired Rebel': { skin: 'light', jaw: 'gaunt', nose: 'long', hair: BROWN, beard: 'full', moustache: true, hat: all(messy, bags), body: all(field('#4a5a34', { button: '#2a2a1a' }), band('#8c6c50')), item: left(sack('#6a6a44')), moods: { "Two years in the hills. My m": "sad" } },
  'Presidential Aide': { skin: 'light', jaw: 'narrow', nose: 'straight', hair: BLACK, glasses: '#4c3a48', hat: parted, body: suit('#22304a', { tie: '#c8262c' }), item: folder('#8a1e2a'), moods: { "The president will not leave": "worried" } },
  'Law Student': { skin: 'light', jaw: 'soft', nose: 'straight', hair: BLACK, female: true, back: longBack, hat: front, body: all(tee('#d8d0c0', '#3a3a44'), s => { s.L('#3a3a6a', [[16, 78], [24, 68], [34, 65]], 7); s.L('#3a3a6a', [[76, 80], [68, 70], [57, 65]], 7); }), item: book('#6a1a2a'), moods: { "We sang in the street last n": "happy" } },
  'Worried Father': { skin: 'light', jaw: 'square', nose: 'broad', hair: GREY, beard: 'jaw', moustache: true, old: true, hat: flatCap('#2a2a34'), body: all(shirt('#5a4a3a'), scarfNeck('#8a8a7a')), item: photo, moods: { "I have lived long enough to ": "worried" } },
  'Shop Owner': { skin: 'rosy', jaw: 'round', nose: 'broad', hair: DKBROWN, bald: true, moustache: 'big', hat: all(thin, stache), body: apron('#6a3a3a', '#e8e4d8'), item: left(s => { s.L(STEEL[1], [[74, 82], [83, 66]], 4); s.O(STEEL[1], 84, 62, 6); s.O('#2a1224', 84, 62, 2.6); s.O(GOLD, 74, 83, 4); fist(s, 74, 78); }), moods: { "I could not open today. There was no": "worried", "I could not open today. There is no ": "worried" } },
  'Union Member': { skin: 'tan', jaw: 'round', nose: 'straight', hair: BLACK, female: true, hat: all(front, headscarf('#c8262c')), body: overalls('#3a5a8a', '#c8b8a0'), item: left(wrench), moods: { "We run the plant ourselves n": "happy" } },
  'Seamstress': { skin: 'brown', jaw: 'long', nose: 'long', hair: SALT, female: true, glasses: '#4c3a48', hat: bun, body: all(dress('#3a7a8a', {}), s => { s.L('#f4d03f', [[35, 66], [30, 80], [34, 92]], 3); s.L('#f4d03f', [[57, 66], [62, 80]], 3); }), item: left(cloth('#d84a7a', '#8ac0a0', '#d8a028')), moods: { "My husband built this room f": "happy" } },
  'Shopkeeper': { skin: 'brown', jaw: 'wide', nose: 'broad', hair: BLACK, moustache: true, hat: curly, body: apron('#d8a028', '#2a6a5a'), item: basket('#f4a02a', '#8ac028'), moods: { "I know every child on this h": "happy" } },
  'Volunteer Tutor': { skin: 'brown', jaw: 'narrow', nose: 'small', hair: BLACK, female: true, glasses: '#c8262c', eyeW: 11, hat: coils, body: tee('#f4d03f', '#2a8a8a'), item: book('#2a8a8a'), moods: { "My mother never learned to r": "happy" } },
  'Pupil': { skin: 'deep', jaw: 'soft', nose: 'small', hair: BLACK, child: true, female: true, eyeW: 11, hat: all(H => { for (const x of [28, 66]) { H.O('#1c1420', x, 17, 8); H.O('#d84a7a', x + (x < 45 ? 5 : -5), 21, 3); } }, coils), body: dress('#f4f0e8', { collar: '#2a4fa8' }), item: s => { s.P('#2a3a2a', [[62, 68], [84, 66], [85, 86], [63, 88]]); s.L('#f4ead0', [[66, 73], [72, 80]]); s.L('#f4ead0', [[72, 73], [66, 80]]); s.L('#f4ead0', [[75, 76], [81, 76]]); }, moods: { "I like numbers best. You nee": "happy" } },
  'Costume Maker': { skin: 'deep', jaw: 'wide', nose: 'small', hair: BLACK, female: true, earring: '#f4d03f', hat: all(coils, headband('#2a8a8a')), body: dress('#8a3a8a', { beads: '#ffd25a' }), item: left(s => { for (const [a, b, c] of [[64, 54, '#c8262c'], [72, 48, '#f4d03f'], [80, 50, '#2a8a8a'], [86, 58, '#d84a7a']]) { s.L(c, [[74, 82], [a, b + 6], [a - 1, b]], 3, 7); } s.O('#ffd25a', 74, 82, 7, 5); fist(s, 72, 86); }), moods: { "Feathers, beads and glue, al": "happy" } },
  'Meeting Leader': { skin: 'brown', jaw: 'square', nose: 'hooked', hair: SALT, beard: 'goatee', moustache: true, old: true, hat: crop, body: shirt('#2a7a4a', { neck: '#f4f0e8' }), item: paper('#2a7a4a'), moods: { "Tonight we vote. Street ligh": "happy" } },
  'Choir Leader': { skin: 'deep', jaw: 'long', nose: 'straight', hair: GREY, female: true, old: true, earring: '#e4e0f0', hat: coils, body: all(robe('#6a2a5a', '#ffd25a'), s => { s.L('#f4f0e8', [[34, 66], [40, 92]], 5); s.L('#f4f0e8', [[57, 66], [52, 92]], 5); }), item: book('#1c1420'), moods: { "Our church is small and loud": "happy" } }
};

// Chapter 30's faces (power and conflict since 1989): the Paris climate summit,
// Berlin, Moscow, Guatemala and New York.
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
// East Asian robe with crossed collar, and an optional waistcoat
const wrap = (col, vest) => B => {
  const t = R(col);
  tunic(B, t);
  if (vest) { const v = R(vest); B.B(v[1], [[16, 92], [22, 72], [34, 67], [38, 92]]); B.B(v[1], [[76, 92], [68, 71], [56, 67], [52, 92]]); }
  B.L('#efe2d4', [[34, 66], [46, 80], [52, 92]], 4);
  B.L(t[0], [[58, 66], [46, 80]], 3);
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
const hivis = (col = '#f4a02a') => B => {
  const t = R(col);
  B.P(t[1], [[18, 92], [22, 70], [33, 66], [40, 92]]); B.P(t[1], [[74, 92], [70, 70], [57, 66], [52, 92]]);
  B.L('#e4f0e8', [[20, 82], [38, 82]], 4); B.L('#e4f0e8', [[54, 82], [73, 82]], 4);
};
const badge = (col, x = 63, y = 75) => B => { B.P('#fffaf0', [[x - 4, y - 3], [x + 5, y - 3], [x + 5, y + 5], [x - 4, y + 5]]); B.L(col, [[x - 3, y - 1], [x + 3, y - 1]], 2); B.L('#6c5c70', [[x - 2, y + 2], [x + 3, y + 2]]); };

// ---------------------------------------------------------------- face marks
const freckles = H => { for (const [x, y] of [[52, 49], [55, 47], [57, 50], [31, 48], [33, 50], [46, 47]]) H.D('#a85848', x, y); };
const creases = H => { H.L('#7c3c40', [[47, 49], [52, 54], [52, 59]]); H.L('#7c3c40', [[59, 39], [63, 37]]); };
const bags = H => { H.L('#8c4448', [[47, 46], [52, 47], [57, 45]]); H.L('#8c4448', [[30, 46], [35, 46]]); };
const smudge = H => { H.L('#8c5a50', [[52, 50], [58, 48]], 3, 1); H.L('#8c5a50', [[34, 27], [41, 26]], 2, 1); };
const scar = H => H.L('#8c4448', [[54, 47], [59, 55]]);
// a heavy drooping moustache (use with moustache: 'big')
const stache = (H, h) => { H.L(h[1], [[41, 52], [33, 55], [29, 62]], 4, 2); H.L(h[1], [[43, 52], [52, 54], [56, 61]], 4, 2); H.L(h[2], [[44, 51], [50, 52]]); };
const birthmark = H => { H.B('#a8404c', [[45, 18], [52, 17], [56, 21], [53, 24], [50, 22], [48, 26], [45, 23]]); };

// ---------------------------------------------------------------- hair (goes in the hat slot)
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
// fur cap with the ear flaps tied up
const ushanka = col => hat(H => {
  const c = R(col);
  H.B(c[1], [[22, 26], [23, 12], [34, 5], [57, 5], [69, 13], [69, 27], [46, 23]]);
  H.B(c[2], [[28, 11], [46, 7], [64, 13], [46, 14]]);
  H.B(c[0], [[20, 20], [44, 16], [71, 21], [70, 29], [45, 25], [21, 28]]);
  for (let x = 25; x < 68; x += 6) H.D(c[2], x, 20 + (x % 4), 2, 2);
  H.B(c[0], [[62, 20], [73, 24], [74, 40], [68, 42], [65, 30]]);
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
const helmet = col => hat(H => {
  const c = R(col);
  H.B(c[1], [[20, 30], [22, 14], [34, 5], [57, 5], [69, 14], [72, 34], [62, 30], [58, 25], [44, 23], [28, 26]]);
  H.B(c[2], [[42, 8], [56, 8], [65, 16], [52, 14]]);
  H.L(c[0], [[21, 29], [30, 23], [46, 21], [62, 26], [72, 33]], 3);
});
const fireHat = hat(H => {
  H.B('#2a2630', [[22, 27], [25, 13], [36, 6], [56, 6], [67, 14], [69, 26], [80, 36], [68, 36], [58, 26], [44, 23]]);
  H.L('#f2d040', [[24, 23], [44, 19], [68, 25]], 3);
  H.P('#c8262c', [[33, 7], [48, 7], [46, 18], [40, 21], [34, 17]]); H.O(GOLD, 41, 13, 2.6);
  H.L('#4a4660', [[46, 6], [60, 9], [68, 18]], 2);
  H.B('#1c1a24', [[14, 30], [24, 23], [44, 22], [48, 26], [28, 27]]);
});
// a folded counter cap
const paperCap = (col, stripe) => hat(H => {
  const c = R(col);
  H.P(c[1], [[23, 26], [30, 9], [62, 8], [69, 26], [46, 22]]);
  H.P(c[2], [[46, 11], [60, 11], [64, 20], [50, 18]]);
  H.L(stripe || c[0], [[25, 23], [45, 19], [68, 23]], 3);
});
// a small round cap on top of the head (keeps the hair)
const skullcap = (col, button) => (H, h) => {
  const c = R(col);
  H.B(c[1], [[27, 23], [31, 13], [40, 9], [52, 9], [62, 15], [64, 23], [46, 19]]);
  H.L(c[0], [[28, 22], [45, 18], [63, 22]], 3);
  H.O(button || c[0], 46, 9, 3, 2.4);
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
// a shawl drawn up over head and shoulders
const hood = (col, trim) => (H, h) => {
  const c = R(col);
  H.L(h[1], [[31, 30], [42, 24], [58, 27]], 7, 4);
  H.cut(23);
  H.B(c[1], [[19, 46], [19, 20], [32, 8], [50, 5], [66, 12], [76, 30], [80, 60], [86, 80], [62, 78], [50, 72], [62, 56], [63, 30], [44, 23], [30, 27], [26, 42], [30, 58], [42, 72], [26, 76], [20, 62]]);
  H.L(c[2], [[28, 14], [48, 9], [66, 17], [73, 34]], 3);
  H.L(trim || c[0], [[30, 58], [27, 42], [31, 28], [44, 23], [62, 29], [64, 46], [58, 62]], 2);
};
// a white head cloth held by a black cord
const ghutra = (col = '#f4f2ec', cord = '#1c1420') => (H, h) => {
  const c = R(col);
  H.cut(23);
  H.B(c[1], [[22, 34], [22, 18], [34, 9], [52, 8], [68, 16], [76, 40], [82, 74], [66, 80], [60, 60], [63, 32], [56, 27], [44, 25], [30, 28], [26, 36]]);
  H.L(c[0], [[68, 34], [72, 60], [70, 76]], 2); H.L(c[2], [[30, 15], [50, 11], [66, 19]], 2);
  H.L(cord, [[23, 21], [44, 15], [70, 22]], 4); H.L(cord, [[24, 16], [44, 11], [68, 17]], 2);
};
// a cloth tied round the brow
const headband = col => (H, h) => { const c = R(col); H.L(c[1], [[25, 29], [34, 24], [50, 23], [66, 30]], 5); H.L(c[2], [[36, 22], [52, 22]]); H.B(c[1], [[65, 28], [76, 24], [74, 32], [78, 40], [66, 34]]); };
const flower = (col, x = 62, y = 20) => H => { for (let i = 0; i < 5; i++) H.O(col, x + Math.cos(i * 1.26) * 4.4, y + Math.sin(i * 1.26) * 4.4, 3.4); H.O('#ffd25a', x, y, 2.6); };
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
const paintPot = col => B => { B.P(STEEL[1], [[60, 72], [82, 72], [79, 90], [63, 90]]); B.O(STEEL[0], 71, 72, 11, 3.6); B.O(col, 71, 72, 9, 2.6); B.L(col, [[75, 72], [76, 82]], 3); B.L(STEEL[0], [[61, 71], [71, 62], [81, 71]]); };
const hammer = B => { B.L(WOOD[1], [[66, 90], [76, 64]], 5); B.P(STEEL[0], [[66, 58], [70, 52], [87, 60], [84, 69]]); B.L(STEEL[2], [[71, 55], [83, 61]], 2); fist(B, 69, 80); };
const stick = (top) => B => { B.L(WOOD[0], [[74, 92], [79, 52]], 5); B.L(WOOD[2], [[74, 90], [78, 56]]); if (top) B.O(top, 79, 51, 4); fist(B, 76, 74); };
// a long handled farm tool: fork or hoe
const fork = B => { B.L(WOOD[1], [[72, 92], [78, 58]], 5); B.L(STEEL[1], [[70, 56], [86, 60]], 3); for (const x of [70, 78, 86]) B.L(STEEL[1], [[x, x / 4 + 38], [x + 1, x / 4 + 26]], 2); fist(B, 75, 76); };
const tray = (...cols) => B => { B.B(WOOD[1], [[50, 80], [88, 76], [86, 88], [56, 92]]); B.L(WOOD[2], [[52, 80], [86, 77]], 2); cols.forEach((c, i) => { B.O(c, 58 + i * 10, 77 - i, 5); B.D('#ffffff', 56 + i * 10, 74 - i, 2, 2); }); };
const crate = (col = '#b07c44', mark) => B => { const c = R(col); B.P(c[1], [[56, 68], [86, 66], [88, 92], [58, 92]]); B.L(c[0], [[57, 70], [86, 68]], 3); B.L(c[0], [[60, 72], [85, 90]], 2); B.L(c[0], [[85, 70], [62, 90]], 2); if (mark) { B.P(mark, [[67, 76], [77, 75], [78, 83], [68, 84]]); } };
const cup = (col = '#c8262c') => B => { B.P('#f4ecd8', [[64, 68], [80, 68], [77, 86], [67, 86]]); B.P(col, [[65, 73], [79, 73], [78, 80], [66, 80]]); B.L('#8a7c88', [[63, 67], [81, 67]], 3); B.L('#e4dcd8', [[70, 68], [72, 61], [70, 56]], 2); fist(B, 74, 82); };
const burger = B => { B.O('#c8843c', 72, 78, 12, 7); B.L('#4c8a34', [[61, 80], [83, 80]], 3); B.L('#7c3020', [[61, 83], [83, 83]], 4); B.O('#d89850', 72, 87, 11, 4); for (const x of [68, 73, 78]) B.D('#fff0c0', x, 74, 2, 1); };
const placard = (col, mark = '#fff8ea') => B => { B.L(WOOD[1], [[77, 92], [77, 64]], 4); const c = R(col); B.P(c[1], [[62, 48], [88, 46], [88, 68], [64, 70]]); B.L(mark, [[66, 55], [84, 53]], 3); B.L(mark, [[68, 62], [82, 61]], 2); fist(B, 77, 78); };
const sign = col => B => { const c = R(col); B.P(c[0], [[52, 70], [88, 68], [88, 90], [54, 92]]); B.P(c[2], [[55, 73], [86, 71], [86, 87], [56, 89]]); B.L(c[0], [[60, 78], [80, 76]], 3); B.L(c[0], [[62, 84], [76, 83]], 2); };
const basket = (...cols) => B => { cols.forEach((c, i) => B.O(c, 62 + i * 9, 73 - (i % 2) * 3, 6)); B.P('#a8783c', [[54, 74], [88, 72], [84, 92], [60, 92]]); B.L('#d0a860', [[55, 76], [87, 74]], 3); for (let x = 62; x < 84; x += 6) B.L('#6c4820', [[x, 78], [x + 1, 92]]); };
const photo = B => { B.P('#5c3428', [[60, 66], [82, 64], [84, 88], [62, 90]]); B.P('#e8dcc0', [[63, 69], [79, 67], [81, 85], [65, 87]]); B.O('#6c5c70', 72, 74, 4.4); B.B('#4a3e4a', [[66, 86], [68, 80], [76, 79], [80, 85]]); };
const candle = B => { B.L('#f4ead0', [[72, 90], [73, 68]], 7); B.O('#ffd25a', 73, 61, 3.6, 6); B.O('#fff8ea', 73, 63, 1.6, 3); fist(B, 72, 80); };
// pull a held thing in from the right edge so it is not cut off
const left = (item, d = 5) => B => {
  const m = ([x, y]) => [x - d, y], pts = p => p.map(m);
  item({ P: (c, p) => B.P(c, pts(p)), B: (c, p) => B.B(c, pts(p)), L: (c, p, ...w) => B.L(c, pts(p), ...w), O: (c, x, y, ...r) => B.O(c, x - d, y, ...r), D: (c, x, y, ...r) => B.D(c, x - d, y, ...r) });
};

// ---------------------------------------------------------------- the cast
export default {
  // ------------------------------------------------------------ Paris, 2016
  'Summit Chair': { skin: 'light', jaw: 'long', nose: 'long', hair: GREY, glasses: '#8a8a8a', old: true, hat: parted, body: all(suit('#2a3a5a', { tie: '#4a8a5a' }), badge('#2a8a4a')), item: left(s => { s.L(WOOD[1], [[70, 86], [82, 66]], 5); s.L(WOOD[0], [[74, 61], [88, 71]], 11); s.L(WOOD[2], [[76, 60], [86, 67]], 2); fist(s, 72, 82); }, 10), moods: { "Welcome to Paris, 2016. Dele": "happy", "Good. Now step through the r": "happy", "Start with Berlin. Take this": "happy" } },
  'Climate Scientist': { skin: 'brown', jaw: 'narrow', nose: 'straight', hair: BLACK, female: true, glasses: '#2a1c18', earring: '#8cd0f0', hat: all(pulled), body: all(suit('#f4f2ec', { shirt: '#4aa88a' })), item: s => { s.P(PAPER[2], [[58, 66], [86, 64], [87, 88], [59, 90]]); s.L('#6c5c70', [[62, 70], [62, 86], [84, 84]]); s.L('#c8262c', [[63, 83], [68, 80], [71, 82], [76, 75], [79, 76], [84, 68]], 2); }, moods: { "Homes, factories and cars bu": "worried", "Glaciers in the Himalayas ar": "worried" } },
  'Island Delegate': { skin: 'deep', jaw: 'round', nose: 'broad', hair: BLACK, female: true, earring: '#f4f2ec', back: longBack, hat: all(front, flower('#fff8ea', 63, 22)), body: dress('#2a8a8a', { yoke: '#f4f2ec', beads: '#f4d8a8' }), item: scroll('#2a8a8a'), moods: { "For island nations like mine": "worried", "Storms, hurricanes and typho": "worried", "My island is only a little h": "sad", "I want my children to grow u": "sad" } },
  'Dutch Delegate': { skin: 'light', jaw: 'square', nose: 'long', hair: FAIR, hat: waves, body: all(suit('#e8702a', { tie: '#2a3a5a' }), badge('#2a5a8a')), item: s => { s.P('#2a6ab0', [[56, 78], [88, 76], [88, 92], [58, 92]]); s.L('#8cd0f0', [[58, 80], [66, 78], [72, 81], [80, 78], [88, 80]], 2); s.P('#a8a4b8', [[68, 92], [72, 70], [78, 70], [82, 92]]); s.L(STEEL[2], [[72, 71], [78, 71]], 2); }, moods: { "Try it on my model. Build th": "happy", "The Netherlands builds prote": "happy" } },
  'U.S. Delegate': { skin: 'rosy', jaw: 'wide', nose: 'straight', hair: BROWN, hat: parted, body: suit('#2a2a3a', { tie: '#2a3a8a', pin: '#c8262c' }), item: folder('#22304a'), moods: { "We will sign. But back home,": "worried", "Some new nationalist movemen": "worried" } },
  'Chinese Delegate': { skin: 'tan', jaw: 'round', nose: 'small', hair: BLACK, glasses: '#4c3a48', hat: slick, body: suit('#3a3a44', { tie: '#c8262c' }), item: book('#c8262c'), moods: { "China is working to clean th": "worried", "We plan to cut coal, and one": "happy" } },
  'Saudi Delegate': { skin: 'tan', jaw: 'long', nose: 'hooked', hair: BLACK, beard: 'jaw', moustache: true, thick: true, hat: ghutra(), body: all(robe('#f4f2ec', '#c8b888'), s => { s.B('#5a3a22', [[8, 92], [14, 74], [28, 66], [32, 92]]); s.B('#5a3a22', [[84, 92], [76, 72], [63, 65], [60, 92]]); s.L(GOLD, [[30, 66], [33, 92]], 2); s.L(GOLD, [[62, 66], [59, 92]], 2); }), item: scroll('#2a6a4a'), moods: { "My country lives on oil. Swe": "worried" } },
  'German Delegate': { skin: 'light', jaw: 'soft', nose: 'broad', hair: FAIR, female: true, earring: '#e4e0f0', back: bobBack, hat: front, body: suit('#5a6a88', { shirt: '#2a2a3a' }), item: paper('#5a6a88'), moods: { "Germany pushes hard for the ": "worried", "We speak loudly for the clim": "worried" } },
  'Reporter': { skin: 'tan', jaw: 'soft', nose: 'straight', hair: DKBROWN, female: true, earring: '#ffd25a', back: longBack, hat: front, body: all(field('#a89a7a', { button: '#5c4830' }), badge('#c8262c', 30, 74)), item: mic, moods: { "Quick, before my live shot. ": "happy", "Sharp. Here, this fell on my": "happy", "Kyoto in 1997, now Paris. Th": "surprised" } },
  // ------------------------------------------------------------ 1989: Europe
  'West Berliner': { skin: 'light', jaw: 'narrow', nose: 'straight', hair: GINGER, hat: all(beanie('#c8262c'), freckles), body: all(suit('#5a4a6a', { shirt: '#e8e0d0' }), scarfNeck('#3a8a6a')), item: hammer, moods: { "Berlin, 1989! The border is ": "happy", "East Germany has thrown out ": "surprised", "Now let's open the Wall for ": "happy", "Look at that. You can see st": "happy" } },
  'Visitor from Poland': { skin: 'rosy', jaw: 'square', nose: 'broad', hair: BROWN, moustache: 'big', hat: all(parted, stache), body: all(suit('#6a5a4a', { shirt: '#e8e4d8' }), badge('#c8262c')), item: left(placard('#fff8ea', '#c8262c')), moods: { "Solidarity leads us now. It ": "happy", "A free market brings prices ": "worried" } },
  'Visitor from Hungary': { skin: 'light', jaw: 'long', nose: 'straight', hair: DKBROWN, female: true, hat: headscarf('#c8262c', '#f4f2ec'), body: dress('#4a6a4a', { yoke: '#e8e0d0', brooch: '#c8262c' }), item: book('#8a5434'), moods: { "Hungary changed leaders in 1": "happy", "Hungary installed a noncommu": "happy" } },
  'Visitor from Prague': { skin: 'light', jaw: 'narrow', nose: 'long', hair: BROWN, beard: 'jaw', moustache: true, glasses: '#4c3a48', hat: curly, body: all(tee('#c8c0b0'), s => { const t = R('#3a3a44'); s.P(t[1], [[12, 92], [18, 72], [34, 66], [40, 92]]); s.P(t[1], [[80, 92], [74, 72], [57, 66], [52, 92]]); }), item: book('#3a6a8a'), moods: { "Czechoslovakia has a new gov": "happy", "Mass demonstrations did it, ": "happy" } },
  'Visitor from Bulgaria': { skin: 'light', jaw: 'wide', nose: 'hooked', hair: BLACK, stubble: true, thick: true, hat: ushanka('#4a3a2a'), body: all(wrap('#5a5a4a'), s => s.L('#5c3428', [[34, 66], [46, 80]], 5)), item: scroll('#2a8a4a'), moods: { "This year the pressure came ": "worried", "The Communist Party still ke": "sad" } },
  'Border Guard': { skin: 'light', jaw: 'square', nose: 'small', hair: FAIR, hat: helmet('#5a6650'), body: all(field('#5a6650', { button: '#c8c2d0', tabs: '#c8c2d0' }), band('#2a2a24')), item: s => { s.P('#2a3a5a', [[64, 68], [80, 67], [81, 86], [65, 87]]); s.O(GOLD, 72, 76, 3); s.L('#c8c2d0', [[68, 82], [77, 81]]); fist(s, 66, 85); }, moods: { "Two weeks ago I would have s": "worried", "Correct. Pass, and take this": "happy", "The gate stays open now. Nob": "worried" } },
  // ------------------------------------------------------------ the Soviet Union
  'Mikhail Gorbachev': { skin: 'rosy', jaw: 'round', nose: 'straight', hair: GREY, bald: true, old: true, hat: all(fringe, birthmark), body: suit('#3a3a44', { tie: '#5a3a5a', pin: '#c8262c' }), item: book('#8a1e2a'), moods: { "Glasnost means openness, the": "happy", "Some ask why I let an Americ": "happy", "Radicals want faster reform,": "worried" } },
  'Collective Farmer': { skin: 'rosy', jaw: 'wide', nose: 'broad', hair: BROWN, beard: 'full', moustache: 'big', old: true, hat: ushanka('#5a4a3a'), body: wrap('#6a5a3a'), item: left(fork), moods: { "Under perestroika I can leas": "happy", "Will the big planning office": "worried", "The shops are still empty so": "sad" } },
  'Factory Economist': { skin: 'light', jaw: 'narrow', nose: 'long', hair: AUBURN, female: true, glasses: '#3a2a22', hat: bun, body: suit('#6a4a5a', { shirt: '#f4f0e8' }), item: s => { s.P(PAPER[2], [[58, 68], [84, 66], [85, 90], [59, 92]]); [[64, 8], [70, 14], [76, 11], [81, 18]].forEach(([x, h]) => s.L('#3a6a8a', [[x, 87], [x, 87 - h]], 4)); }, moods: { "But the central plan still r": "worried", "Gorbachev wants fewer tanks ": "happy" } },
  'Restaurant Cook': { skin: 'light', jaw: 'round', nose: 'small', hair: GINGER, hat: all(paperCap('#f2d040', '#c8262c'), freckles), body: apron('#c8262c', '#f4f0e8'), item: burger, moods: { "Fourteen years of talks befo": "happy", "We set up a grill outside. O": "happy", "Flip at the grill, then pass": "happy", "People came to taste the Wes": "happy" } },
  'Boris Yeltsin': { skin: 'rosy', jaw: 'wide', nose: 'broad', hair: WHITE, old: true, thick: true, brow: '#8a7c88', hat: all(waves, creases), body: suit('#4a4a54', { tie: '#3a5ab0' }), item: ringMic, moods: { "The people are coming out to": "happy", "The coup has failed. The peo": "happy", "The 1991 coup failed against": "angry" } },
  'Latvian Visitor': { skin: 'light', jaw: 'long', nose: 'straight', hair: FAIR, female: true, eyeW: 11, back: longBack, hat: all(front, beanie('#7a2a3a')), body: all(dress('#7a2a3a', { yoke: '#f4f2ec', brooch: '#e4e0f0' })), item: left(s => { s.L(WOOD[1], [[70, 92], [70, 52]], 4); s.P('#8a2a3a', [[70, 52], [89, 50], [89, 68], [70, 70]]); s.L('#f4f2ec', [[70, 61], [89, 59]], 5); fist(s, 70, 80); }), moods: { "Fifty years we stayed quiet.": "sad", "The coup failed, and it open": "happy", "After the failed August 1991": "happy" } },
  'Babushka': { skin: 'rosy', jaw: 'round', nose: 'broad', hair: WHITE, female: true, old: true, hat: headscarf('#c84a6a', '#f4d03f'), body: dress('#4a3a5a', { collar: '#e8e0d0' }), item: paintPot('#c8262c'), moods: { "Sit, sit. My grandson studie": "happy", "Clever child. Take this, I f": "happy", "In my day we queued for brea": "sad" } },
  // ------------------------------------------------------------ Guatemala
  'Rights Activist': { skin: 'brown', jaw: 'soft', nose: 'straight', hair: BLACK, female: true, earring: '#ffd25a', hat: all(front, bags), back: longBack, body: all(dress('#2a4fa8', { yoke: '#c8262c', beads: '#ffd25a' })), item: photo, moods: { "Guatemala City, 1998. Our ci": "sad", "In the 1980s we said it plai": "angry", "The families still have stor": "sad", "That telex reaches Americas ": "happy", "Three families. Listen, then": "worried" } },
  'Church Investigator': { skin: 'tan', jaw: 'narrow', nose: 'long', hair: DKBROWN, moustache: true, glasses: '#4c3a48', hat: parted, body: all(shirt('#e8e0d0'), s => { s.L('#6c4420', [[34, 66], [45, 84], [56, 66]], 1); s.L(WOOD[1], [[45, 80], [45, 90]], 2); s.L(WOOD[1], [[42, 83], [48, 83]], 2); }), item: folder('#8a5434'), moods: { "More than a million people w": "sad" } },
  'First-time Voter': { skin: 'tan', jaw: 'round', nose: 'small', hair: BLACK, female: true, child: false, eyeW: 11, hat: all(tail, bangs), body: dress('#e8602a', { yoke: '#f0ead8' }), item: s => { s.P('#d8d0c0', [[58, 76], [86, 74], [87, 92], [60, 92]]); s.P(PAPER[2], [[66, 62], [78, 61], [80, 76], [68, 77]]); s.L('#2a4fa8', [[69, 68], [72, 72], [77, 64]], 2); s.L('#2a1c18', [[62, 76], [82, 75]], 2); }, moods: { "Across Latin America and bey": "happy", "Help me sort the countries. ": "happy" } },
  'Bishop Gerardi': { skin: 'tan', jaw: 'wide', nose: 'broad', hair: WHITE, old: true, glasses: '#3a2a30', hat: all(crop, skullcap('#8a2a5a')), body: all(robe('#2a2a2a', '#8a2a5a'), s => { s.P('#ffffff', [[40, 65], [50, 65], [49, 70], [41, 70]]); s.L(GOLD, [[34, 68], [45, 82], [57, 68]], 1); s.L(GOLD, [[45, 80], [45, 90]], 3); s.L(GOLD, [[41, 83], [49, 83]], 3); }), item: book('#8a2a5a'), moods: { "Our report finds that 90 per": "sad", "The truth is a kind of peace": "happy", "Peace was signed in 1996. No": "worried" } },
  'Traveler': { skin: 'tan', jaw: 'long', nose: 'long', hair: DKBROWN, beard: 'full', moustache: true, hat: fedora('#7a6a4a', '#5a3a22'), body: all(shirt('#6a7a5a'), band('#8a5434')), item: stick(), moods: { "You see it too. Here, a ston": "happy" } },
  // ------------------------------------------------------------ after September 2001
  'New Yorker': { skin: 'deep', jaw: 'square', nose: 'broad', hair: BLACK, beard: 'goatee', moustache: true, hat: beanie('#2a2a34'), body: all(tee('#d8d0c8'), s => { const t = R('#3a5a8a'); s.P(t[1], [[10, 92], [16, 72], [34, 65], [40, 92]]); s.P(t[1], [[82, 92], [76, 72], [57, 65], [52, 92]]); }), item: cup('#2a5a8a'), moods: { "New York. On September 11, 2": "sad", "The world changed that morni": "sad", "On September 11, 2001, Islam": "sad", "Back to Paris now. The last ": "happy" } },
  'Firefighter': { skin: 'light', jaw: 'square', nose: 'straight', hair: DKBROWN, moustache: 'big', stubble: true, thick: true, hat: all(stache, fireHat, smudge), body: all(field('#3a3a30', { button: '#8c88a4' }), s => { s.L('#f2d040', [[16, 80], [40, 80]], 4); s.L('#f2d040', [[52, 80], [78, 80]], 4); }), moods: { "About 3,000 people were kill": "sad", "The attacks led to a War on ": "angry", "We keep his boots by the doo": "sad", "That morning, everyone else ": "sad" } },
  'Army Veteran': { skin: 'tan', jaw: 'wide', nose: 'hooked', hair: BLACK, stubble: true, hat: all(crop, scar), body: all(field('#6a6a4a', { button: '#3a3a2a' }), s => { s.L('#c8c2d0', [[36, 66], [45, 80], [55, 66]], 1); s.P('#e4e0f0', [[43, 79], [48, 79], [48, 86], [43, 86]]); }), item: left(s => { s.L(STEEL[1], [[68, 92], [72, 60]], 3); s.P('#c8262c', [[72, 60], [89, 62], [88, 76], [70, 74]]); s.L('#fff8ea', [[72, 66], [88, 68]], 3); s.P('#2a3a8a', [[72, 61], [80, 62], [79, 68], [71, 67]]); fist(s, 69, 82); }), moods: { "The first response was Afgha": "worried", "I left a flag on the fence. ": "sad", "We won the first part of the": "sad" } },
  'Marcher': { skin: 'tan', jaw: 'long', nose: 'straight', hair: AUBURN, female: true, back: longBack, hat: all(front, headband('#2a8a8a')), body: dress('#8a3a5a', { yoke: '#e8e0d0' }), item: placard('#f4f2ec', '#2a1224'), moods: { "February 2003. Millions of u": "angry", "Iraq is accused of building ": "worried", "In 2003 the U.S. invaded Ira": "angry", "The war came anyway. Britain": "sad", "Grab a sign if you want one.": "happy" } },
  'Bank Clerk': { skin: 'rosy', jaw: 'soft', nose: 'small', hair: BROWN, stubble: true, hat: all(messy, bags), body: suit('#2a2a34', { tie: '#c8262c' }), item: crate('#c8a870'), moods: { "Then it all fell. Look at th": "worried", "The 2008 recession began wit": "sad", "I'm boxing up my desk. Ask t": "sad" } },
  'Laid-off Worker': { skin: 'brown', jaw: 'gaunt', nose: 'broad', hair: SALT, stubble: true, hat: all(softCap('#5a5a64'), bags, creases), body: shirt('#6a6a74'), item: cup('#8a7a6a'), moods: { "I lost my job in the crash. ": "sad", "Factories use more machines,": "worried", "After 2008 recovery was slow": "sad", "In 2013 the top 1 percent he": "angry" } },
  // ------------------------------------------------------------ townspeople
  'Visitor': { skin: 'light', jaw: 'round', nose: 'small', hair: BROWN, female: true, eyeW: 11, hat: all(front, headscarf('#3a5ab0', '#f4f2ec')), body: dress('#3a6a8a', { yoke: '#f4f2ec' }), item: s => { s.P(PAPER[1], [[56, 70], [66, 66], [76, 70], [86, 66], [88, 86], [78, 90], [68, 86], [58, 90]]); s.L(INKL, [[66, 67], [68, 86]]); s.L(INKL, [[76, 70], [78, 89]]); s.L('#c8262c', [[60, 84], [66, 76], [74, 80], [82, 72]], 2); }, moods: { "So much happened so fast. He": "surprised", "Thanks. The neighbor by the ": "happy", "First time in the city. It l": "worried" } },
  'Street Vendor': { skin: 'tan', jaw: 'wide', nose: 'long', hair: BLACK, moustache: 'big', hat: ballcap('#2a7ab0'), body: apron('#f4f2ec', '#2a7ab0'), item: cup('#2a7ab0'), moods: { "Coffee? It's on me if you kn": "happy", "Smart. Coffee's on me, and t": "happy", "Hot coffee, fresh pretzels!": "happy" } },
  'Woman by the Window': { skin: 'light', jaw: 'gaunt', nose: 'straight', hair: GREY, female: true, old: true, back: bobBack, hat: front, body: all(dress('#8a6a8a', {}), s => { const t = R('#c8a8a0'); s.P(t[1], [[10, 92], [18, 72], [32, 65], [40, 92]]); s.P(t[1], [[82, 92], [74, 72], [58, 65], [52, 92]]); }), moods: { "My sister lives a short walk": "worried", "Listen to that noise outside": "worried" } },
  'Old Factory Worker': { skin: 'rosy', jaw: 'square', nose: 'broad', hair: WHITE, old: true, moustache: 'big', hat: flatCap('#6a6a70'), body: overalls('#4a5a6a', '#c8b8a0'), item: stick(), moods: { "Our factory made gray smoke ": "sad", "Go and see the Wall for me. ": "happy" } },
  'First Customer': { skin: 'light', jaw: 'long', nose: 'hooked', hair: BLACK, glasses: '#2a2028', hat: ushanka('#3a2a22'), body: all(suit('#5a4a3a', { shirt: '#d8d0c0' }), scarfNeck('#8a2a3a')), item: burger, moods: { "I waited for hours, and I ke": "happy" } },
  'Counter Worker': { skin: 'light', jaw: 'soft', nose: 'small', hair: FAIR, female: true, eyeW: 11, back: bobBack, hat: all(front, paperCap('#c8262c', '#f2d040')), body: all(shirt('#c8262c', { neck: '#f2d040' }), badge('#c8262c', 30, 74)), item: tray('#c8843c', '#c8262c'), moods: { "They taught us to smile at e": "happy" } },
  'Factory Planner': { skin: 'rosy', jaw: 'round', nose: 'long', hair: SALT, bald: true, glasses: '#8a7a5a', old: true, hat: thin, body: suit('#5a5a52', { tie: '#6a3a2a', vest: '#7a7a6a' }), item: clip, moods: { "We still send orders to ever": "worried", "Gorbachev wants them to deci": "worried" } },
  'Grandmother': { skin: 'light', jaw: 'narrow', nose: 'long', hair: GREY, female: true, old: true, glasses: '#6a5a3a', hat: hood('#8a6a4a', '#d8b888'), body: dress('#5a6a5a', { brooch: '#c8262c' }), item: basket('#8a5434', '#a87048'), moods: { "I have lived through many le": "sad", "I want bread in the shop and": "worried" } },
  'Young Soldier': { skin: 'light', jaw: 'soft', nose: 'small', hair: FAIR, child: false, eyeW: 11, hat: all(ushanka('#5a6650'), H => H.O('#c8262c', 45, 16, 3)), body: field('#5a6650', { tabs: '#c8262c' }), moods: { "I had orders to come here. T": "worried", "I have decided that I will n": "happy" } },
  'Night Guard': { skin: 'tan', jaw: 'wide', nose: 'broad', hair: DKBROWN, beard: 'full', moustache: true, hat: all(softCap('#3a3440'), bags), body: all(tee('#6a3a4a'), hivis('#f4a02a')), item: s => { s.B('#3a3448', [[68, 68], [80, 68], [83, 86], [65, 86]]); s.B('#ffd25a', [[70, 71], [78, 71], [80, 82], [68, 82]]); s.L('#8c88a4', [[68, 68], [74, 58], [80, 68]]); }, moods: { "We have piled up benches and": "worried" } },
  'Parish Priest': { skin: 'tan', jaw: 'long', nose: 'straight', hair: BLACK, hat: parted, body: all(robe('#f4ecd8', '#8a2a5a'), s => { s.L('#8a2a5a', [[34, 66], [39, 92]], 5); s.L('#8a2a5a', [[57, 66], [52, 92]], 5); }), item: candle, moods: { "Families came to us one by o": "sad" } },
  'Mother with a Photo': { skin: 'brown', jaw: 'gaunt', nose: 'broad', hair: SALT, female: true, old: true, hat: hood('#c8262c', '#ffd25a'), body: dress('#2a4fa8', { beads: '#ffd25a' }), item: photo, moods: { "My son went to a meeting and": "sad" } },
  'Case Worker': { skin: 'tan', jaw: 'round', nose: 'small', hair: DKBROWN, female: true, glasses: '#8a3a4a', hat: bun, body: dress('#4a7a6a', { collar: '#f4f0e8' }), item: folder(), moods: { "Each folder is a person. Whe": "sad", "Without friends abroad, I th": "worried" } },
  'Village Grandfather': { skin: 'brown', jaw: 'gaunt', nose: 'hooked', hair: WHITE, old: true, beard: 'jaw', moustache: true, hat: sombrero('#d8c080', '#c8262c'), body: all(shirt('#e8e0c8'), band('#c8262c', '#ffd25a')), item: stick(), moods: { "Soldiers came, and we walked": "sad", "This is a kind house. It is ": "happy" } },
  'Loan Officer': { skin: 'rosy', jaw: 'round', nose: 'long', hair: GINGER, female: true, earring: '#ffd25a', back: bobBack, hat: front, body: suit('#3a4a6a', { shirt: '#f4f0e8', pin: '#ffd25a' }), item: paper('#c8262c'), moods: { "We gave home loans to almost": "happy", "Now the prices are falling, ": "worried" } },
  'Shopkeeper': { skin: 'brown', jaw: 'long', nose: 'hooked', hair: BLACK, beard: 'full', moustache: true, hat: skullcap('#f4f0e8'), body: apron('#3a6a5a', '#d8c8a0'), item: crate('#b07c44', '#c8262c'), moods: { "I came from far away to open": "happy", "After the attacks, some peop": "sad" } },
  'Business Reporter': { skin: 'deep', jaw: 'narrow', nose: 'straight', hair: BLACK, female: true, glasses: '#c89828', hat: coils, body: suit('#a89a7a', { shirt: '#f4f0e8' }), item: mic, moods: { "A bad loan here can close a ": "worried" } }
};

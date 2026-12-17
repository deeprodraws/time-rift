// Chapter 23's faces (between the wars, 1914-1939): New York, Mexico, Russia,
// China, the Depression and the rise of the strongmen.
// Framing and emotions come from rig.js. moods: how a line starts -> which face
// (else neutral).
import { BLACK, BROWN, GREY, GINGER, FAIR, GOLD, tunic, hairCap } from '../cast16.js';

const BLACK2 = ['#0c0810', '#1c1420', '#3a2c38', '#64525e'];
// a three step ramp [shadow, main, light] from the walking sprite's colour
const mix = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
const R = c => [mix(c, '#24103c', 0.34), c, mix(c, '#fff4dc', 0.24)];
// draw several things in one slot
const all = (...fs) => (a, b) => { for (const f of fs) if (f) f(a, b); };
const SILVER = ['#5a5068', '#9c94a8', '#c8c2d0', '#f0ecf4'];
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
// standing collar with knot buttons
const mandarin = col => B => {
  const t = R(col);
  tunic(B, t);
  B.B(t[0], [[34, 62], [45, 68], [57, 62], [59, 68], [46, 73], [33, 68]]);
  B.L(t[2], [[46, 72], [46, 92]]);
  for (const y of [76, 82, 88]) B.L(t[2], [[43, y], [49, y]], 2);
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
const brows = col => H => { H.L(col, [[47, 32], [54, 31], [61, 33]], 4, 2); H.L(col, [[29, 33], [34, 31], [39, 33]], 3, 2); };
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
const curly = (H, h) => {
  H.B(h[1], [[25, 36], [23, 22], [34, 13], [52, 12], [66, 20], [70, 36], [66, 46], [60, 36], [58, 26], [44, 22], [32, 26], [29, 34]]);
  for (const [x, y] of [[26, 22], [32, 14], [41, 11], [51, 11], [60, 14], [67, 22], [69, 31], [68, 41], [33, 23]]) { H.O(h[1], x, y, 5); H.O(h[2], x + 1, y - 2, 1.8); }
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
// drawn tightly back into a low knot
const pulled = (H, h) => { H.O(h[1], 70, 50, 8, 9); H.L(h[2], [[69, 45], [74, 52]], 2); neat(H, h); H.L(h[0], [[44, 17], [44, 22]]); };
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
const newsCap = col => hat(H => {
  const c = R(col);
  H.B(c[1], [[17, 26], [18, 14], [32, 6], [54, 5], [70, 11], [76, 24], [68, 29], [52, 24], [32, 23]]);
  H.B(c[2], [[36, 8], [54, 7], [68, 13], [50, 13]]);
  H.L(c[0], [[45, 8], [30, 22]]); H.L(c[0], [[45, 8], [52, 23]]); H.L(c[0], [[45, 8], [72, 23]]);
  H.O(c[0], 45, 7, 3, 2);
  H.B(c[0], [[10, 28], [20, 21], [40, 21], [46, 25], [28, 25], [14, 31]]);
});
// officer's or guard's peaked cap
const peaked = (col, trim = '#c8262c', pin = GOLD) => hat(H => {
  const c = R(col);
  H.B(c[1], [[20, 17], [29, 7], [52, 5], [71, 13], [67, 22], [46, 18], [28, 22]]);
  H.L(c[2], [[30, 10], [50, 8], [66, 13]], 2);
  H.P(trim, [[25, 19], [44, 16], [67, 21], [67, 27], [45, 23], [26, 27]]);
  H.B('#1c1424', [[17, 30], [26, 24], [44, 22], [50, 25], [36, 28], [22, 33]]);
  H.O(pin, 40, 20, 3);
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
// the close bell hat of the 1920s
const cloche = (col, ribbon) => hat(H => {
  const c = R(col);
  H.B(c[1], [[20, 31], [20, 17], [30, 8], [46, 5], [61, 9], [70, 18], [73, 38], [64, 33], [58, 26], [42, 25], [28, 27]]);
  H.B(c[2], [[40, 8], [56, 9], [65, 17], [50, 14]]);
  H.P(ribbon, [[22, 19], [44, 15], [69, 20], [70, 26], [44, 21], [21, 26]]);
  H.O(ribbon, 63, 24, 5); H.O(c[2], 63, 24, 2);
});
// a round fur hat
const furHat = col => hat(H => {
  const c = R(col);
  H.B(c[1], [[21, 27], [19, 12], [28, 4], [46, 2], [63, 5], [72, 14], [70, 28], [46, 23]]);
  for (let x = 25; x < 68; x += 7) for (let y = 8; y < 21; y += 6) H.D(c[(x + y) % 2 ? 0 : 2], x + (y % 5), y, 2, 2);
  H.L(c[0], [[22, 26], [44, 22], [69, 27]], 3);
});
// the pointed felt cap of the Red Army
const budenovka = col => hat(H => {
  const c = R(col);
  H.B(c[1], [[23, 27], [26, 15], [38, 10], [45, 1], [50, 10], [63, 14], [68, 27], [46, 23]]);
  H.P(c[0], [[62, 22], [72, 27], [72, 46], [65, 44], [63, 30]]);
  H.L(c[0], [[24, 24], [44, 20], [67, 25]], 3);
  H.B(c[0], [[15, 30], [25, 23], [44, 22], [46, 26], [30, 27], [19, 33]]);
  H.P('#c8262c', [[41, 10], [44, 15], [49, 15], [45, 18], [47, 23], [41, 20], [35, 23], [37, 18], [33, 15], [39, 15]]);
});
// a woven straw cone
const kasa = col => hat(H => {
  const c = R(col);
  H.B(c[1], [[11, 29], [27, 17], [43, 3], [49, 3], [64, 17], [79, 29], [60, 26], [45, 25], [28, 26]]);
  H.B(c[2], [[47, 7], [62, 18], [74, 27], [58, 22]]);
  for (const x of [18, 31, 46, 61, 72]) H.L(c[0], [[46, 5], [x, 26]]);
  H.L(c[0], [[13, 29], [31, 25], [46, 24], [61, 25], [77, 29]], 2);
});
const beret = (col, star) => hat(H => {
  const c = R(col);
  H.B(c[1], [[19, 25], [17, 13], [30, 6], [52, 4], [70, 8], [77, 18], [68, 25], [46, 21], [28, 24]]);
  H.B(c[2], [[42, 7], [58, 7], [70, 13], [54, 12]]);
  H.L(c[0], [[21, 25], [34, 22], [48, 20], [68, 25]], 3);
  if (star) H.P(star, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => [41 + Math.sin(i * Math.PI / 5) * (i % 2 ? 2.4 : 6), 14 - Math.cos(i * Math.PI / 5) * (i % 2 ? 2.4 : 6)]));
});
const hardhat = col => hat(H => {
  const c = R(col);
  H.B(c[1], [[23, 27], [25, 13], [36, 6], [55, 6], [66, 13], [69, 27], [46, 23]]);
  H.B(c[2], [[46, 9], [56, 10], [63, 17], [53, 16]]);
  H.L(c[2], [[41, 6], [43, 22]], 3);
  H.B(c[0], [[12, 29], [22, 23], [44, 21], [66, 23], [76, 29], [64, 28], [44, 25], [24, 28]]);
});
const toque = (col = '#f8f4ec') => hat(H => {
  const c = R(col);
  H.P(c[1], [[27, 25], [27, 12], [64, 12], [65, 25]]);
  H.O(c[1], 31, 11, 11, 9); H.O(c[1], 46, 8, 13, 8); H.O(c[1], 60, 11, 11, 9);
  H.O(c[2], 50, 5, 6, 3);
  for (const x of [36, 45, 55]) H.L(c[0], [[x, 14], [x, 20]]);
  H.L(c[0], [[27, 24], [45, 21], [65, 24]], 2);
});
// a folded counter cap
const paperCap = (col, stripe) => hat(H => {
  const c = R(col);
  H.P(c[1], [[23, 26], [30, 9], [62, 8], [69, 26], [46, 22]]);
  H.P(c[2], [[46, 11], [60, 11], [64, 20], [50, 18]]);
  H.L(stripe || c[0], [[25, 23], [45, 19], [68, 23]], 3);
});
const fez = (col, tassel = '#22141c') => hat(H => {
  const c = R(col);
  H.P(c[1], [[26, 27], [30, 7], [60, 5], [66, 28], [54, 24], [40, 23]]);
  H.P(c[2], [[49, 8], [57, 8], [62, 22], [55, 21]]);
  H.L(c[0], [[26, 26], [40, 23], [54, 24], [66, 28]], 2);
  H.L(tassel, [[46, 7], [62, 8], [70, 17], [70, 28]], 2);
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
// a cloth tied round the brow
const headband = col => (H, h) => { const c = R(col); H.L(c[1], [[25, 29], [34, 24], [50, 23], [66, 30]], 5); H.L(c[2], [[36, 22], [52, 22]]); H.B(c[1], [[65, 28], [76, 24], [74, 32], [78, 40], [66, 34]]); };
const flower = (col, x = 62, y = 20) => H => { for (let i = 0; i < 5; i++) H.O(col, x + Math.cos(i * 1.26) * 4.4, y + Math.sin(i * 1.26) * 4.4, 3.4); H.O('#ffd25a', x, y, 2.6); };
const headset = H => { H.L('#2a2630', [[35, 14], [50, 9], [62, 16], [65, 40]], 3); H.O('#2a2630', 65, 44, 5.5, 7); H.O('#6c6880', 65, 44, 2.4, 3.4); H.L('#2a2630', [[63, 49], [58, 58], [50, 58]], 2); H.O('#2a2630', 49, 58, 2.6); };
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
// the ring-and-spring studio microphone
const ringMic = B => { B.L(STEEL[0], [[74, 92], [74, 76]], 4); B.O(STEEL[0], 74, 66, 10, 12); B.O(STEEL[1], 74, 66, 8, 10); for (const y of [61, 65, 69]) B.L(STEEL[0], [[68, y], [80, y]], 2); B.L(STEEL[2], [[70, 58], [69, 64]], 2); B.L('#2a2630', [[66, 76], [82, 76]], 3); };
const trumpet = B => { B.L('#a86c18', [[48, 82], [76, 70]], 5); B.P('#d89828', [[72, 68], [87, 58], [88, 80], [74, 73]]); B.L('#ffd25a', [[50, 80], [74, 69]], 2); B.L('#fff0b0', [[84, 62], [86, 76]], 2); for (const x of [57, 62, 67]) { B.L('#d89828', [[x, 77 - (x - 57) / 3], [x - 1, 71 - (x - 57) / 3]], 2); B.O('#fff0b0', x - 1, 70 - (x - 57) / 3, 1.6); } fist(B, 61, 80); };
const palette = B => { B.B('#c08c54', [[55, 78], [64, 68], [80, 66], [88, 76], [80, 90], [64, 90]]); for (const [x, y, c] of [[64, 74, '#c8262c'], [72, 71, '#2a6ab0'], [80, 74, '#f4d03f'], [80, 82, '#2a8a4a']]) B.O(c, x, y, 3.2); B.O('#4c2c18', 69, 82, 3); };
const brush = col => B => { B.L(WOOD[1], [[66, 88], [80, 64]], 4); B.L(STEEL[1], [[79, 66], [82, 61]], 6); B.L(col, [[82, 61], [86, 53]], 7, 2); fist(B, 70, 80); };
const paintPot = col => B => { B.P(STEEL[1], [[60, 72], [82, 72], [79, 90], [63, 90]]); B.O(STEEL[0], 71, 72, 11, 3.6); B.O(col, 71, 72, 9, 2.6); B.L(col, [[75, 72], [76, 82]], 3); B.L(STEEL[0], [[61, 71], [71, 62], [81, 71]]); };
const wrench = B => { B.L(STEEL[0], [[66, 90], [78, 66]], 7); B.L(STEEL[1], [[66, 89], [78, 66]], 4); B.O(STEEL[1], 80, 62, 7.5); B.P('#2a1224', [[79, 62], [82, 52], [89, 57]]); B.L(STEEL[2], [[68, 84], [76, 68]]); fist(B, 69, 82); };
const hammer = B => { B.L(WOOD[1], [[66, 90], [76, 64]], 5); B.P(STEEL[0], [[66, 58], [70, 52], [87, 60], [84, 69]]); B.L(STEEL[2], [[71, 55], [83, 61]], 2); fist(B, 69, 80); };
const rifle = B => { B.L(WOOD[0], [[71, 92], [80, 66]], 8); B.L(WOOD[1], [[72, 90], [80, 68]], 3); B.L(STEEL[0], [[79, 70], [84, 50]], 4); B.L(STEEL[2], [[82, 58], [85, 46]], 2, 1); B.O(GOLD, 75, 80, 2.4); };
const stick = (top) => B => { B.L(WOOD[0], [[74, 92], [79, 52]], 5); B.L(WOOD[2], [[74, 90], [78, 56]]); if (top) B.O(top, 79, 51, 4); fist(B, 76, 74); };
// a long handled farm tool: fork or hoe
const fork = B => { B.L(WOOD[1], [[72, 92], [78, 58]], 5); B.L(STEEL[1], [[70, 56], [86, 60]], 3); for (const x of [70, 78, 86]) B.L(STEEL[1], [[x, x / 4 + 38], [x + 1, x / 4 + 26]], 2); fist(B, 75, 76); };
const sack = (col = '#b89a68') => B => { const c = R(col); B.B(c[1], [[56, 92], [58, 68], [66, 62], [80, 60], [89, 72], [89, 92]]); B.B(c[2], [[66, 68], [78, 65], [84, 74], [72, 76]]); B.L(c[0], [[64, 62], [76, 60]], 4); B.L(c[0], [[68, 80], [72, 90]]); };
const tray = (...cols) => B => { B.B(WOOD[1], [[50, 80], [88, 76], [86, 88], [56, 92]]); B.L(WOOD[2], [[52, 80], [86, 77]], 2); cols.forEach((c, i) => { B.O(c, 58 + i * 10, 77 - i, 5); B.D('#ffffff', 56 + i * 10, 74 - i, 2, 2); }); };
const crate = (col = '#b07c44', mark) => B => { const c = R(col); B.P(c[1], [[56, 68], [86, 66], [88, 92], [58, 92]]); B.L(c[0], [[57, 70], [86, 68]], 3); B.L(c[0], [[60, 72], [85, 90]], 2); B.L(c[0], [[85, 70], [62, 90]], 2); if (mark) { B.P(mark, [[67, 76], [77, 75], [78, 83], [68, 84]]); } };
const placard = (col, mark = '#fff8ea') => B => { B.L(WOOD[1], [[77, 92], [77, 64]], 4); const c = R(col); B.P(c[1], [[62, 48], [88, 46], [88, 68], [64, 70]]); B.L(mark, [[66, 55], [84, 53]], 3); B.L(mark, [[68, 62], [82, 61]], 2); fist(B, 77, 78); };
const camera = B => { B.P('#2a2630', [[56, 70], [84, 68], [85, 88], [57, 90]]); B.P('#6c6880', [[62, 64], [74, 63], [75, 70], [63, 71]]); B.O('#8c88a4', 70, 79, 7.5); B.O('#2a3a6a', 70, 79, 4.6); B.D('#ffffff', 68, 76, 2, 2); B.O('#e4e0f0', 80, 73, 2.4); };
const guitar = B => { B.L(WOOD[0], [[60, 84], [86, 56]], 5); B.P(WOOD[0], [[82, 52], [89, 52], [89, 62], [85, 62]]); B.O('#c8843c', 56, 86, 14, 11); B.O('#d89850', 66, 77, 9, 8); B.O('#3a1e1c', 62, 81, 4); B.L('#f4ead0', [[52, 90], [85, 57]]); };
const basket = (...cols) => B => { cols.forEach((c, i) => B.O(c, 62 + i * 9, 73 - (i % 2) * 3, 6)); B.P('#a8783c', [[54, 74], [88, 72], [84, 92], [60, 92]]); B.L('#d0a860', [[55, 76], [87, 74]], 3); for (let x = 62; x < 84; x += 6) B.L('#6c4820', [[x, 78], [x + 1, 92]]); };
const ticket = (col = '#f4d03f') => B => { B.P(col, [[60, 70], [85, 66], [87, 78], [62, 82]]); B.L('#8a2a3a', [[66, 73], [80, 71]], 2); B.L('#8a2a3a', [[68, 77], [78, 76]]); fist(B, 66, 81); };
const survey = B => { B.L('#f4ecd8', [[72, 92], [82, 46]], 5); for (let i = 0; i < 4; i++) B.L('#c8262c', [[73.5 + i * 2.2, 86 - i * 10], [74.5 + i * 2.2, 81 - i * 10]], 5); fist(B, 75, 76); };
// pull a held thing in from the right edge so it is not cut off
const left = (item, d = 5) => B => {
  const m = ([x, y]) => [x - d, y], pts = p => p.map(m);
  item({ P: (c, p) => B.P(c, pts(p)), B: (c, p) => B.B(c, pts(p)), L: (c, p, ...w) => B.L(c, pts(p), ...w), O: (c, x, y, ...r) => B.O(c, x - d, y, ...r), D: (c, x, y, ...r) => B.D(c, x - d, y, ...r) });
};

// ---------------------------------------------------------------- the cast
export default {
  // ------------------------------------------------------------ New York, 1920s
  'Radio Host': { skin: 'light', jaw: 'long', nose: 'straight', hair: DKBROWN, hat: all(slick, creases), body: suit('#3a3a52', { vest: '#8a2a3a', bow: '#8a2a3a' }), item: ringMic, moods: { "You're on the air! New York,": "happy", "Meet the jazz player, the mo": "happy", "You heard them all. Now the ": "happy", "Speed and sameness, that's t": "happy" } },
  'Jazz Trumpeter': { skin: 'deep', jaw: 'round', nose: 'broad', hair: BLACK, moustache: true, hat: fedora('#3a3a44', '#c8262c'), body: suit('#2a2a3a', { bow: '#c8262c' }), item: left(trumpet), moods: { "This music was born in the A": "happy", "America sends its new sounds": "happy", "Three of my best records. Th": "worried", "Listen. That's the sound of ": "happy" } },
  'Modern Young Woman': { skin: 'light', jaw: 'soft', nose: 'small', hair: BLACK, female: true, eyeW: 11, earring: '#f4d03f', back: bobBack, hat: all(bangs, cloche('#22202e', '#f4d03f')), body: dress('#2fa89a', { collar: '#f4d03f', beads: '#fff8ea' }), moods: { "I go to nightclubs, I smoke ": "happy", "And now women vote in German": "happy", "Some people call us shocking": "happy" } },
  'European Painter': { skin: 'rosy', jaw: 'narrow', nose: 'hooked', hair: BROWN, beard: 'goatee', moustache: true, hat: beret('#22202e'), body: all(shirt('#5a3a5a'), scarfNeck('#c8262c')), item: left(brush('#2a6ab0')), moods: { "Science broke things up too.": "surprised", "Old rules in art, science an": "worried" } },
  'Ford Worker': { skin: 'light', jaw: 'square', nose: 'broad', hair: GINGER, stubble: true, thick: true, hat: all(flatCap('#3a3a44'), smudge), body: overalls('#4a5a7a'), item: left(wrench), moods: { "Come help on the line! Since": "happy" } },
  'US Senator': { skin: 'rosy', jaw: 'wide', nose: 'long', hair: SILVER, old: true, moustache: true, hat: fedora('#22202e'), body: suit('#2a2a34', { vest: '#4a4a58', bow: '#22202e' }), item: book('#6a3a2a'), moods: { "We said no to the Treaty of ": "angry", "They say there are communist": "worried" } },
  'Movie Palace Usher': { skin: 'tan', jaw: 'soft', nose: 'straight', hair: BLACK, hat: peaked('#8a1e2a', '#ffd25a'), body: field('#8a1e2a', { collar: '#ffd25a' }), item: ticket(), moods: { "By 1920 Hollywood was the fi": "happy", "Right! Here's your ticket. I": "happy" } },
  // ------------------------------------------------------------ Mexico
  'Zapatista Farmer': { skin: 'tan', jaw: 'square', nose: 'broad', hair: BLACK, moustache: 'big', thick: true, hat: all(stache, sombrero('#c8a860', '#5a3a22')), body: all(shirt('#f0ead8'), band('#6c4420', '#ffd25a'), scarfNeck('#c8262c')), item: rifle, moods: { "In Morelos the sugar estates": "angry", "Talk to the printer, the sol": "happy", "The land is ours again, and ": "happy", "Take this shard. It grew out": "happy" } },
  'Printer': { skin: 'tan', jaw: 'long', nose: 'long', hair: SALT, moustache: true, glasses: '#4c3a48', hat: all(flatCap('#3a3a44'), smudge), body: apron('#5a4a3a', '#3a3440'), item: paper(), moods: { "So Madero called for revolt.": "worried", "Huerta had the landowners, t": "angry" } },
  'Soldadera': { skin: 'tan', jaw: 'round', nose: 'straight', hair: BLACK, female: true, back: longBack, hat: all(front, sombrero('#b09060', '#8a2a2a')), body: all(dress('#7a4a3a', { yoke: '#f0ead8' }), band('#4c2c18', '#ffd25a'), braids()), item: rifle, moods: { "Up north Pancho Villa leads ": "surprised", "A train is a moving town in ": "happy" } },
  "Obregón's Officer": { skin: 'tan', jaw: 'square', nose: 'straight', hair: BLACK, moustache: true, hat: peaked('#6a6a48', '#3a2a22'), body: all(field('#6a6a48'), band('#6c4420')), moods: { "The United States seized Ver": "angry" } },
  'Muralist': { skin: 'tan', jaw: 'wide', nose: 'broad', hair: BLACK, eyeW: 11, hat: fedora('#5a4a3a', '#d8a040'), body: all(shirt('#3a5a7a'), s => { s.O('#c8262c', 28, 78, 3); s.O('#f4d03f', 38, 84, 2.4); s.O('#2a8a4a', 56, 80, 2.6); }), item: palette, moods: { "The new government pays arti": "happy", "Murals for everyone, not jus": "happy", "Talk to people around the pl": "happy" } },
  'Land Officer': { skin: 'tan', jaw: 'narrow', nose: 'straight', hair: DKBROWN, moustache: true, glasses: '#3a2a30', hat: fedora('#3a3a44'), body: suit('#2a2a34', { tie: '#2a6a4a' }), item: survey, moods: { "It's the 1930s and President": "happy", "The ejido is marked. These f": "happy" } },
  'Corrido Singer': { skin: 'tan', jaw: 'soft', nose: 'straight', hair: BLACK, moustache: true, hat: sombrero('#22202e', '#ffd25a'), body: all(suit('#22202e', { bow: '#c8262c' }), s => { for (const x of [22, 27, 64, 69]) s.O('#ffd25a', x, 78, 1.4); }), item: left(guitar), moods: { "I sing corridos, ballads abo": "happy", "Bravo! Here, a shard for you": "happy", "Not everyone loved the revol": "sad" } },
  // ------------------------------------------------------------ Russia
  'Woman in the Bread Line': { skin: 'rosy', jaw: 'gaunt', nose: 'straight', hair: BROWN, female: true, hat: all(hood('#8a5a4a'), bags), body: dress('#4a4a5a', { sash: '#3a2a22' }), item: basket('#a8783c'), moods: { "St. Petersburg, March 1917. ": "angry", "Soldiers would not shoot us.": "happy", "In March 1917 strikes and fo": "angry", "Land for the peasants, bread": "worried", "This bright stone was frozen": "happy" } },
  'Provisional Minister': { skin: 'rosy', jaw: 'long', nose: 'long', hair: AUBURN, bald: true, moustache: true, glasses: '#6a5a3a', hat: all(thin, shine), body: suit('#22202e', { tie: '#4a4a5a', vest: '#3a3440' }), item: folder('#7a3a2a'), moods: { "So the war goes on, and land": "worried", "The soldiers are deserting a": "worried" } },
  'Bolshevik Organizer': { skin: 'light', jaw: 'narrow', nose: 'hooked', hair: DKBROWN, beard: 'goatee', moustache: true, hat: flatCap('#22202e'), body: all(suit('#3a3a3a', { shirt: '#b8b0a8' }), badge('#c8262c')), item: paper('#c8262c'), moods: { "So much happened so fast. Pu": "worried", "We made a hard peace with Ge": "sad" } },
  'Red Army Soldier': { skin: 'light', jaw: 'square', nose: 'small', hair: FAIR, hat: budenovka('#6a6a4a'), body: all(field('#6a6a4a', { tabs: '#c8262c' }), band('#4c2c18')), item: rifle, moods: { "Trotsky built our Red Army. ": "happy", "We won. The land went to the": "happy" } },
  'Peasant Trader': { skin: 'light', jaw: 'wide', nose: 'broad', hair: BROWN, beard: 'full', old: true, hat: furHat('#5a3a2a'), body: all(wrap('#7a5a3a'), band('#c8262c')), item: left(sack()), moods: { "The war wrecked everything. ": "sad", "Here's a sack. The stalls ar": "happy", "Food production is back on i": "happy", "Times are hard. Ask the man ": "worried" } },
  'Moscow Shop Clerk': { skin: 'light', jaw: 'round', nose: 'small', hair: FAIR, female: true, back: bobBack, hat: all(front, paperCap('#e8e4dc', '#c8262c')), body: dress('#5a5a62', { collar: '#fff8ea', brooch: '#c8262c' }), item: crate('#b07c44'), moods: { "I work at GUM, the state sto": "happy", "We call ourselves workers of": "worried", "Lenin died in 1924. Stalin, ": "sad" } },
  'Literacy Teacher': { skin: 'rosy', jaw: 'soft', nose: 'straight', hair: AUBURN, female: true, glasses: '#4c3a48', hat: headscarf('#c8262c'), body: dress('#3a4a5a', { collar: '#fff8ea' }), item: book('#2a4a8a'), moods: { "In the mid-1920s everyone is": "happy", "Excellent, comrade student! ": "happy", "Teaching people to read is t": "happy" } },
  // ------------------------------------------------------------ China
  'May Fourth Student': { skin: 'light', jaw: 'soft', nose: 'small', hair: BLACK, hat: all(softCap('#22202e'), brows('#1c1020')), body: all(mandarin('#2a3a5a'), band('#f0ead8')), item: left(placard('#f0ead8', '#c8262c')), moods: { "May 4, 1919! At Versailles t": "angry", "We march, we strike, we boyc": "angry", "The communists survived, and": "worried", "Take this shard. May it ligh": "happy" } },
  "Warlord's Guard": { skin: 'light', jaw: 'wide', nose: 'broad', hair: BLACK, stubble: true, thick: true, hat: peaked('#5a5a48', '#8a2a2a', '#c8c2d0'), body: all(field('#5a5a48'), band('#4c2c18', '#ffd25a')), item: rifle, moods: { "Yuan Shikai wanted to be emp": "worried", "Move along. Students make my": "angry" } },
  'Coastal Merchant': { skin: 'light', jaw: 'round', nose: 'small', hair: SALT, moustache: true, old: true, hat: skullcap('#22202e', '#c8262c'), body: wrap('#2f5a5a', '#22202e'), item: tray('#ffd25a', '#ffd25a', '#c8c2d0'), moods: { "We bankers and merchants of ": "happy", "Money talks, even in a revol": "happy" } },
  'Tenant Farmer': { skin: 'tan', jaw: 'gaunt', nose: 'straight', hair: BLACK, stubble: true, hat: all(kasa('#c8a860'), creases), body: mandarin('#3a5a7a'), item: left(fork), moods: { "Those clever men in the citi": "angry", "Peasants were 90 percent of ": "sad", "A young man called Mao liste": "happy" } },
  'Professor Li Dazhao': { skin: 'light', jaw: 'square', nose: 'straight', hair: BLACK, bald: false, moustache: 'big', glasses: '#2a2028', thick: true, hat: all(neat, stache), body: wrap('#3a3a44'), item: book('#8a2a2a'), moods: { "Summer 1921. Leaders meet in": "worried", "All three arrived unseen. Th": "happy" } },
  'Whampoa Cadet': { skin: 'light', jaw: 'narrow', nose: 'straight', hair: BLACK, hat: softCap('#5a6a4a', '#e8e4f0'), body: all(field('#5a6a4a'), band('#6c4420')), item: rifle, moods: { "Then in 1927 in Shanghai he ": "sad", "Chiang is master of China in": "worried" } },
  'Long March Veteran': { skin: 'tan', jaw: 'long', nose: 'broad', hair: SALT, old: true, hat: all(softCap('#5a6a6a', '#c8262c'), scar, bags), body: all(field('#5a6a6a', { tabs: '#c8262c', button: '#3a3a44' }), band('#8c6c50')), item: stick(), moods: { "Mountains, rivers, hunger. L": "worried", "The march made Mao our leade": "happy" } },
  // ------------------------------------------------------------ the Depression
  'Ruined Broker': { skin: 'rosy', jaw: 'soft', nose: 'straight', hair: BROWN, stubble: true, hat: all(messy, bags), body: suit('#2a2a34', { tie: '#8a2a3a' }), item: paper('#c8262c'), moods: { "October 1929. The New York s": "sad", "The banks had bet on stocks ": "sad", "In October 1929 the New York": "sad", "My last good investment. A s": "sad" } },
  'Struggling Farmer': { skin: 'light', jaw: 'long', nose: 'hooked', hair: FAIR, old: true, stubble: true, hat: fedora('#a8905a', '#6a4a2a'), body: overalls('#5a6a8a', '#b8583c'), item: left(fork), moods: { "Now everyone grows too much.": "sad", "Farmers in Europe and North ": "worried", "My children left for the cit": "sad" } },
  'German Worker': { skin: 'rosy', jaw: 'square', nose: 'long', hair: BROWN, moustache: true, hat: all(flatCap('#3a3a3a'), bags), body: all(shirt('#4a4a44'), scarfNeck('#5a5a62')), item: paper(), moods: { "American banks called back t": "angry", "Six million Germans have no ": "sad", "Production fell by up to a t": "sad" } },
  'Brazilian Coffee Grower': { skin: 'tan', jaw: 'wide', nose: 'broad', hair: BLACK, moustache: 'big', hat: fedora('#e8dcc0', '#5a3a22'), body: all(shirt('#f0ead8'), scarfNeck('#8a4a2a')), item: sack('#a88a5a'), moods: { "Brazil lives by selling coff": "sad", "Places that sell cheap crops": "worried", "Japan is hurting too. Its si": "sad" } },
  'Scandinavian Official': { skin: 'rosy', jaw: 'long', nose: 'straight', hair: FAIR, bald: true, beard: 'jaw', glasses: '#8a7a5a', hat: thin, body: suit('#2a3a5a', { tie: '#6a8ab8' }), item: folder('#3a5a8a'), moods: { "We give people insurance aga": "happy" } },
  'Worried Mayor': { skin: 'light', jaw: 'wide', nose: 'broad', hair: GREY, moustache: true, old: true, hat: fedora('#3a3a44'), body: all(suit('#3a3a44', { vest: '#5a4a5a', tie: '#2a2a34' }), band('#c89828')), moods: { "It's 1931 and you're in char": "worried", "Some leaders raise tariffs a": "worried", "President Hoover raised tari": "sad", "Hear from the people on the ": "worried" } },
  'New Deal Foreman': { skin: 'tan', jaw: 'square', nose: 'straight', hair: DKBROWN, stubble: true, hat: hardhat('#c8a040'), body: all(shirt('#7a6a4a'), scarfNeck('#c8262c')), item: hammer, moods: { "Roosevelt's New Deal put us ": "happy", "Beams up! Social Security, u": "happy", "Stand at the brake lever to ": "worried", "Talk to folks around here fi": "happy" } },
  'Newsboy': { skin: 'light', jaw: 'round', nose: 'small', hair: GINGER, child: true, eyeW: 11, hat: all(newsCap('#5a5a62'), freckles, smudge), body: all(shirt('#6a5a4a'), band('#4c2c18')), item: paper(), moods: { "Times are tough, but Hollywo": "happy", "Swell! Here's a shiny thing ": "happy", "Extra! Extra! Still no work ": "happy" } },
  'Foreign Reporter': { skin: 'light', jaw: 'narrow', nose: 'long', hair: AUBURN, glasses: '#4c3a48', hat: fedora('#6a5a4a', '#22202e'), body: suit('#8a7a5a', { tie: '#5a2a2a' }), item: camera, moods: { "Welcome to the City of Banne": "worried", "Hard times made people liste": "worried", "Now my real job. Help me che": "happy", "You can tell a fact from a s": "happy", "Here. Every shard counts now": "happy" } },
  // ------------------------------------------------------------ strongmen
  'Italian Veteran': { skin: 'tan', jaw: 'square', nose: 'hooked', hair: BLACK, moustache: true, thick: true, hat: all(fez('#2a2630'), scar), body: all(field('#5a5a48'), badge('#2a8a4a', 30, 74)), item: stick(), moods: { "After the war, Mussolini gat": "happy", "In 1935 we attacked Ethiopia": "angry" } },
  'German Shopkeeper': { skin: 'rosy', jaw: 'round', nose: 'broad', hair: DKBROWN, bald: true, beard: 'full', old: true, hat: fringe, body: apron('#5a4a3a', '#e0dcd0'), item: book('#3a3a44'), moods: { "The Nazis never won a majori": "worried", "By 1933 Hitler was in power,": "sad", "Hitler blamed Germany's Jews": "sad" } },
  'Spanish Refugee': { skin: 'tan', jaw: 'narrow', nose: 'long', hair: BLACK, female: true, eyeW: 11, hat: all(hood('#22202e'), bags), body: dress('#3a3a4a', { sash: '#7a3a2a' }), item: left(sack('#8c6c50')), moods: { "In 1936 General Franco's arm": "worried", "German and Italian planes bo": "sad", "Spain's civil war began in 1": "sad", "Picasso painted Guernica in ": "sad" } },
  'Japanese Officer': { skin: 'light', jaw: 'long', nose: 'small', hair: BLACK, moustache: true, glasses: '#c89828', hat: peaked('#6a6a48', '#c8262c'), body: all(field('#6a6a48', { tabs: '#c8262c' }), band('#4c2c18')), moods: { "Since then the generals have": "angry" } },
  'Soviet Planner': { skin: 'light', jaw: 'wide', nose: 'straight', hair: BLACK, bald: true, stubble: true, glasses: '#2a2028', hat: thin, body: mandarin('#6a6a5a'), item: clip, moods: { "Comrade Stalin's five-year p": "happy", "Peasants are forced onto col": "worried", "Do not write down that I men": "worried" } },
  'Brazilian Clerk': { skin: 'brown', jaw: 'soft', nose: 'broad', hair: BLACK, moustache: true, glasses: '#3a2a30', hat: parted, body: suit('#2a2a34', { tie: '#2a8a4a' }), item: folder(), moods: { "It copied ideas from Mussoli": "worried", "Later Vargas joined the Alli": "worried" } },
  'Argentine Worker': { skin: 'tan', jaw: 'round', nose: 'long', hair: DKBROWN, moustache: 'big', hat: flatCap('#3a3a44'), body: overalls('#5a6a8a', '#e8e4dc'), item: hammer, moods: { "In Argentina, Colonel Perón ": "happy", "Bien! For you, from the desc": "happy", "Evita Perón speaks for the p": "happy" } },
  // ------------------------------------------------------------ townspeople
  'Stock Trader': { skin: 'rosy', jaw: 'round', nose: 'small', hair: GINGER, hat: all(parted, freckles), body: suit('#3a4a3a', { bow: '#d8a040', hanky: true }), item: paper('#2a8a4a'), moods: { "Everyone is buying shares. T": "happy", "Our banks lend money to Euro": "happy" } },
  'Lift Operator': { skin: 'deep', jaw: 'long', nose: 'straight', hair: BLACK, hat: peaked('#3a4a7a', '#ffd25a'), body: field('#3a4a7a', { collar: '#ffd25a' }), moods: { "Steel and other new material": "happy" } },
  'Sound Engineer': { skin: 'light', jaw: 'narrow', nose: 'long', hair: FAIR, glasses: '#4c3a48', hat: all(neat, headset), body: all(shirt('#d8d0c0'), band('#4c2c18')), item: ringMic, moods: { "Big companies now pay for re": "happy" } },
  'Dancer': { skin: 'brown', jaw: 'narrow', nose: 'small', hair: BLACK, female: true, eyeW: 11, earring: '#ffd25a', back: bobBack, hat: all(bangs, headband('#8a1e2a'), flower('#e8c060', 61, 18)), body: dress('#e8c060', { beads: '#8a1e2a', sash: '#22202e' }), moods: { "A new dance arrives every fe": "happy", "My grandmother says ladies s": "happy" } },
  'Band Leader': { skin: 'deep', jaw: 'square', nose: 'broad', hair: SALT, old: true, hat: slick, body: suit('#f0ead8', { bow: '#1c1420', shirt: '#ffffff' }), item: s => { s.L('#f4ecd8', [[68, 84], [86, 56]], 2); fist(s, 70, 82); }, moods: { "Our music travels now. Audie": "happy" } },
  'Ticket Boy': { skin: 'tan', jaw: 'soft', nose: 'small', hair: BLACK, child: true, hat: all(messy, skullcap('#8a1e2a', '#ffd25a')), body: field('#8a3a2a'), item: ticket('#e8a060'), moods: { "Folks come twice a week. For": "happy" } },
  'Film Fan': { skin: 'rosy', jaw: 'round', nose: 'small', hair: GINGER, female: true, back: bobBack, hat: all(front, beret('#3a6a8a')), body: dress('#a84a6a', { collar: '#fff8ea' }), item: ticket(), moods: { "People in Paris and Berlin w": "happy", "People in other countries wa": "happy" } },
  'Estate Worker': { skin: 'brown', jaw: 'long', nose: 'broad', hair: SALT, old: true, moustache: true, hat: sombrero('#b89860', '#6c4420'), body: shirt('#d8d0b8'), item: stick(), moods: { "The owner's family sits in f": "sad" } },
  'Railroad Man': { skin: 'tan', jaw: 'wide', nose: 'straight', hair: BLACK, moustache: 'big', hat: softCap('#4a5a7a'), body: all(overalls('#4a5a7a', '#c8c0b0'), scarfNeck('#c8262c')), item: s => { s.B('#3a3448', [[68, 68], [80, 68], [83, 86], [65, 86]]); s.B('#ffd25a', [[70, 71], [78, 71], [80, 82], [68, 82]]); s.L('#8c88a4', [[68, 68], [74, 58], [80, 68]]); }, moods: { "A train can carry men, horse": "happy" } },
  'Camp Cook': { skin: 'brown', jaw: 'wide', nose: 'broad', hair: SALT, female: true, old: true, hat: headscarf('#d8a040'), body: dress('#8a3a3a', { yoke: '#e8e0d0' }), item: paintPot('#c8843c'), moods: { "There are no army kitchens h": "happy" } },
  'Typesetter': { skin: 'tan', jaw: 'narrow', nose: 'long', hair: BLACK, glasses: '#3a2a30', hat: all(parted, smudge), body: apron('#d8d0c0', '#5a4a3a'), item: book('#2a6a5a'), moods: { "The government is building s": "happy" } },
  'Old Believer': { skin: 'rosy', jaw: 'soft', nose: 'long', hair: WHITE, female: true, old: true, hat: all(hood('#4a3a5a', '#d8b04a'), bags), body: dress('#3a2a3a', {}), item: s => { s.L('#c89828', [[72, 86], [72, 62]], 4); s.L('#c89828', [[65, 68], [79, 68]], 3); s.L('#c89828', [[68, 80], [76, 77]], 2); fist(s, 72, 82); }, moods: { "The young ones learn at scho": "sad", "Many of us who kept the fait": "sad" } },
  'Liberal Deputy': { skin: 'light', jaw: 'soft', nose: 'straight', hair: BROWN, beard: 'jaw', moustache: true, hat: all(slick), body: suit('#4a3a4a', { tie: '#8a6a2a', vest: '#c8b888' }), item: scroll(), moods: { "The peasants keep asking for": "worried" } },
  'Palace Guard': { skin: 'light', jaw: 'long', nose: 'broad', hair: FAIR, stubble: true, hat: all(furHat('#3a3640'), bags), body: all(field('#5a5a50'), band('#c8262c')), item: rifle, moods: { "Nobody wants to go back to t": "worried" } },
  'Baker': { skin: 'rosy', jaw: 'wide', nose: 'broad', hair: AUBURN, moustache: 'big', hat: toque(), body: apron('#8a7a6a'), item: s => { s.B('#a86828', [[54, 80], [62, 70], [82, 66], [86, 74], [70, 84], [58, 86]]); for (const x of [64, 71, 78]) s.L('#f4c878', [[x, 72], [x + 4, 78]], 2); }, moods: { "The line forms before dawn. ": "worried" } },
  'Factory Delegate': { skin: 'light', jaw: 'square', nose: 'hooked', hair: DKBROWN, stubble: true, hat: flatCap('#6a3a34'), body: all(shirt('#4a4a52'), band('#c8262c')), item: hammer, moods: { "Every factory sends someone ": "happy" } },
  'Party Organizer': { skin: 'rosy', jaw: 'gaunt', nose: 'straight', hair: BLACK, female: true, glasses: '#2a2028', hat: pulled, body: all(field('#3a3440', { button: '#8c88a4' }), badge('#c8262c', 30, 74)), item: folder('#8a2a2a'), moods: { "We expect workers in Germany": "happy" } },
  'Young Lecturer': { skin: 'light', jaw: 'narrow', nose: 'small', hair: BLACK, glasses: '#8a7a5a', hat: parted, body: all(wrap('#5a5a72'), scarfNeck('#d8d0c0')), item: book('#3a5a3a'), moods: { "Professor Li says the whole ": "worried" } },
  'Student Writer': { skin: 'light', jaw: 'soft', nose: 'small', hair: BLACK, female: true, eyeW: 11, back: bobBack, hat: bangs, body: all(mandarin('#8ab0c8')), item: s => { paper()(s); s.L('#4c2c18', [[64, 88], [80, 64]], 3); s.L('#1c1020', [[80, 64], [83, 59]], 4, 1); }, moods: { "My family chose a husband fo": "angry", "We want foot-binding to end,": "happy", "We want foot-binding to end.": "happy" } },
  'Staff Officer': { skin: 'light', jaw: 'round', nose: 'straight', hair: SALT, moustache: true, old: true, hat: peaked('#4a5a7a', '#ffd25a'), body: all(field('#4a5a7a', { tabs: '#ffd25a' }), s => { for (const y of [73, 77]) s.L('#ffd25a', [[18, y], [30, y - 3]], 2); }), moods: { "Chiang Kai-shek can beat som": "worried" } },
  'Tea Seller': { skin: 'tan', jaw: 'gaunt', nose: 'small', hair: GREY, old: true, beard: 'goatee', hat: skullcap('#5a3a2a'), body: wrap('#6a5a4a'), item: s => { s.O('#a85a34', 72, 80, 11, 8); s.L('#a85a34', [[61, 80], [54, 72]], 4, 2); s.L('#7c3c20', [[65, 72], [72, 66], [80, 72]], 2); s.O('#c88050', 75, 77, 3); }, moods: { "People whisper at the back t": "worried" } },
  'Dock Worker': { skin: 'tan', jaw: 'square', nose: 'broad', hair: BLACK, stubble: true, thick: true, hat: headband('#d8d0c0'), back: (H, h) => H.B(h[1], [[24, 30], [34, 14], [54, 13], [68, 26], [70, 46], [60, 40], [30, 32]]), body: all(shirt('#6a7a8a'), band('#c8a860')), item: left(sack('#8c7450')), moods: { "We carry cargo all day for very little. Now ": "sad", "We carry cargo all day for very little. The ": "happy" } },
  'Kitchen Helper': { skin: 'rosy', jaw: 'round', nose: 'small', hair: BROWN, female: true, hat: all(front, headscarf('#e8e4dc', '#5a8ab0')), body: apron('#6a7a5a'), item: s => { s.O('#8c88a4', 72, 80, 12, 8); s.O('#c8843c', 72, 75, 10, 3); s.L('#8c5434', [[76, 75], [86, 60]], 4); }, moods: { "Last year some of these men ": "sad", "We give out soup and bread. ": "worried" } },
  'Man Without Work': { skin: 'light', jaw: 'gaunt', nose: 'long', hair: DKBROWN, stubble: true, hat: all(fedora('#3a3a42'), bags), body: all(suit('#4a4a52', { shirt: '#b8b0a0' }), s => s.L('#2a2a32', [[20, 82], [30, 88]], 2)), item: placard('#d8c8a0', '#3a2a22'), moods: { "I look every morning. Every ": "sad" } },
  'Mother of Three': { skin: 'tan', jaw: 'long', nose: 'straight', hair: BROWN, female: true, hat: all(pulled, bags, creases), body: apron('#8a6a7a', '#d8c8b0'), item: basket('#c8c0b0', '#8a6a4a'), moods: { "We built this from scraps af": "sad" } },
  'Farmer Without Land': { skin: 'brown', jaw: 'round', nose: 'broad', hair: BLACK, beard: 'jaw', moustache: true, hat: fedora('#d8c080', '#8a3a2a'), body: overalls('#6a5a4a', '#e8e0c8'), moods: { "I borrowed for a tractor whe": "sad", "The more we all grew, the le": "sad" } },
  'Nervous Clerk': { skin: 'rosy', jaw: 'narrow', nose: 'small', hair: FAIR, glasses: '#4c3a48', hat: slick, body: suit('#5a5a62', { tie: '#22202e' }), item: s => { s.B('#8a2a3a', [[66, 80], [82, 80], [84, 90], [64, 90]]); s.L('#5c3428', [[74, 80], [74, 68]], 6); s.O('#8a5434', 74, 66, 5); fist(s, 74, 74); }, moods: { "I stamp whatever they send m": "worried", "Trade unions are banned. Oth": "worried" } },
  'Poster Painter': { skin: 'light', jaw: 'soft', nose: 'hooked', hair: AUBURN, hat: all(curly, smudge), body: all(apron('#3a4a6a', '#c8c0b0'), s => { s.O('#c8262c', 38, 82, 3.4); s.O('#2a2028', 52, 86, 2.6); }), item: brush('#c8262c'), moods: { "They tell me what to paint. ": "worried" } },
  'Woman of the Army': { skin: 'brown', jaw: 'narrow', nose: 'straight', hair: BLACK, female: true, hat: all(front, headband('#c8262c')), back: longBack, body: all(dress('#5a6a4a', { yoke: '#e8e0d0' }), band('#4c2c18', '#ffd25a')), item: rifle, moods: { "Many women travel with this ": "happy" } },
  'Grandmother': { skin: 'light', jaw: 'round', nose: 'broad', hair: GREY, female: true, old: true, hat: headscarf('#d8b04a', '#8a3a3a'), body: all(dress('#5a3a3a', { sash: '#3a2a22' }), scarfNeck('#a8485c')), moods: { "The young ones learn at scho": "sad", "Many of us who kept the fait": "sad" } }
};

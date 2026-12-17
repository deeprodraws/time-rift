// Chapter 8's faces (the Americas: Aztec Tenochtitlan around 1510, the Mexica
// marsh, Toltec Tula and Inca Cuzco with its road). Framing and emotions come
// from rig.js, shared clothes and hair from cast16.js. Dress follows the
// textbook: tilmas and huipils, feathered warrior helmets, the Inca's red
// fringe and gold ear spools. moods: how a line starts -> which face (else neutral).
import { BLACK, BROWN, GREY, GOLD, tunic, hairCap, short, shaggy, sleek, bun } from '../cast16.js';

const WHITE = ['#6c5c70', '#b8acb8', '#e4dcd8', '#fffaf0'];
const SALT = ['#241c28', '#4a3e4a', '#7a6c74', '#aca0a4'];   // dark going grey
const WOOD = ['#4c2c18', '#8a5434', '#c08c54'];
const BRASS = ['#8c5c24', '#d89c3c', '#f8d478'];
const PAPER = ['#c8b080', '#f4ead0', '#fffaf0'];

// cloth ramps [shadow, main, light]
const COTTON = ['#b8a8a8', '#f1ece0', '#fffaf0'];
const RED = ['#801c24', '#b8312a', '#d85040'];
const TURQ = ['#1c5c64', '#2f9aa0', '#58c8c0'];
const BLUE = ['#28486c', '#3f6fa8', '#6090c8'];
const YELLOW = ['#b08418', '#f4d03f', '#fff0a0'];
const GREEN = ['#0c4c34', '#1c8c5c', '#48c088'];
const PURPLE = ['#54245c', '#8e3fa8', '#ac60c4'];
const MAROON = ['#4c1420', '#7a1f2b', '#9c3840'];
const OCHRE = ['#a84c14', '#e8802e', '#f8ac54'];
const EARTH = ['#5c4028', '#8c6840', '#b89060'];
const DUN = ['#6c5a48', '#a08c70', '#c8b498'];
const PINK = ['#8c2c54', '#c8587c', '#e888a4'];
const INDIGO = ['#141c3c', '#28407c', '#4c68a8'];
const BLACKCLOTH = ['#100c18', '#24202c', '#423c50'];
const MOSS = ['#3c4c20', '#68803a', '#90a85c'];
const LEATHER = ['#382014', '#5a3a22', '#7c5434'];

// ---------------------------------------------------------------- clothes
// the tilma: a square cloak knotted at one shoulder, a woven border at the neck and hem
const tilma = (t, edge = GOLD, knot) => B => {
  tunic(B, t);
  B.B(t[0], [[56, 66], [66, 66], [72, 75], [62, 72]]);
  B.L(edge, [[30, 66], [45, 73], [59, 66]], 3);
  B.L(edge, [[16, 89], [46, 92], [78, 87]], 3);
  B.O(knot || t[2], 66, 71, 3.4); B.O(t[0], 66, 71, 1.5);
};
// the huipil: a long woven blouse with a square neck and bands of pattern
const huipil = (t, trim, band) => B => {
  tunic(B, t);
  B.L(trim, [[33, 66], [34, 74], [57, 74], [58, 66]], 3);
  B.L(trim, [[17, 89], [46, 92], [76, 88]], 4);
  if (band) for (const [x, y] of [[26, 80], [34, 84], [58, 84], [66, 80]]) B.P(band, [[x, y - 3], [x + 3, y], [x, y + 3], [x - 3, y]]);
};
// the Inca tunic: a checkered band of tocapu squares
const unku = (t, a, b) => B => {
  tunic(B, t);
  B.L(a, [[34, 66], [45, 77], [56, 66]], 3);
  for (let i = 0; i < 8; i++) B.P(i % 2 ? a : b, [[19 + i * 7, 83], [26 + i * 7, 83], [26 + i * 7, 89], [19 + i * 7, 89]]);
};
// the Inca woman's dress: a shawl pinned at the chest with a tupu
const lliclla = (t, sh, pin = BRASS[2]) => B => {
  tunic(B, t);
  B.B(sh[0], [[8, 92], [13, 74], [30, 66], [42, 70], [38, 92]]); B.B(sh[0], [[84, 92], [78, 74], [62, 66], [50, 70], [54, 92]]);
  B.B(sh[1], [[14, 92], [18, 76], [31, 68], [38, 72], [33, 92]]); B.B(sh[1], [[78, 92], [74, 76], [61, 68], [54, 72], [57, 92]]);
  B.L(pin, [[40, 70], [46, 82]], 2); B.O(pin, 40, 70, 3.2); B.O(sh[2], 40, 70, 1.4);
  B.L(t[0], [[22, 88], [70, 88]], 2);
};
// a spotted pelt over the chest
const pelt = (t, spot = '#2a1c14') => B => {
  tunic(B, t);
  for (const [x, y] of [[22, 78], [32, 72], [42, 82], [52, 74], [62, 80], [72, 76], [28, 86], [48, 88], [58, 86], [68, 88]]) { B.O(spot, x, y, 2.6, 1.9); B.D(t[2], x - 1, y - 2, 2, 1); }
  B.L(t[0], [[34, 66], [45, 76], [56, 66]], 3);
};
// a quilted cotton coat, which was the warrior's armour
const quilt = (t, trim) => B => {
  tunic(B, t);
  for (let x = 20; x < 76; x += 8) { B.L(t[0], [[x, 70], [x + 8, 92]]); B.L(t[0], [[x + 8, 70], [x, 92]]); }
  B.L(trim, [[32, 66], [45, 74], [58, 66]], 4);
  B.L(trim, [[15, 89], [46, 92], [76, 87]], 3);
};
// a suit of feathers in scalloped rows
const featherSuit = (t, tip) => B => {
  tunic(B, t);
  for (let y = 72; y < 92; y += 5) for (let x = 16 + (y % 10 ? 4 : 0); x < 78; x += 8) { B.L(tip, [[x, y], [x + 4, y + 3], [x + 8, y]], 2); }
  B.L(t[0], [[34, 66], [45, 75], [56, 66]], 3);
};
// the butterfly breastplate of a Toltec warrior
const butterfly = (t, wing) => B => {
  tunic(B, t);
  B.P(wing[1], [[46, 78], [30, 70], [26, 80], [40, 84]]); B.P(wing[1], [[46, 78], [62, 70], [66, 80], [52, 84]]);
  B.P(wing[2], [[46, 84], [32, 90], [38, 92], [46, 88]]); B.P(wing[2], [[46, 84], [60, 90], [54, 92], [46, 88]]);
  B.L(wing[0], [[46, 74], [46, 90]], 3); B.L(t[0], [[34, 66], [45, 72], [56, 66]], 3);
};
const robe = (t, edge) => B => { tunic(B, t); B.L(edge, [[34, 66], [45, 76], [56, 66]], 3); B.L(edge, [[18, 90], [46, 92], [74, 90]], 2); };
// a shawl or mantle laid over one shoulder
const shawl = (B, t) => { B.B(t[0], [[10, 92], [15, 74], [32, 66], [40, 70], [34, 92]]); B.B(t[1], [[16, 92], [20, 74], [32, 68], [36, 72], [29, 92]]); B.L(t[2], [[22, 76], [30, 70]], 2); };
const strap = (B, col) => { B.L(col, [[20, 68], [66, 92]], 5); B.L(col, [[68, 68], [30, 92]], 4); };
const beads = (B, cols, r = 2.4, drop = 14) => { for (let i = 0; i < 11; i++) B.O(cols[i % cols.length], 30 + i * 3.1, 69 + Math.sin(i / 10 * Math.PI) * drop, r); };
const collar = (B, cols) => { for (let i = 0; i < 9; i++) B.O(cols[i % cols.length], 29 + i * 4, 67 + Math.sin(i / 8 * Math.PI) * 9, 3.2); };

// ---------------------------------------------------------------- face marks
const stripe = (H, col) => { H.onFace(col, [[20, 45], [35, 45], [35, 49], [20, 49]]); H.onFace(col, [[51, 43], [70, 42], [70, 48], [51, 48]]); };
const dust = H => { for (const [x, y] of [[52, 46], [56, 50], [34, 48], [48, 54], [58, 44]]) H.D('#b8b0a8', x, y, 2, 2); };
const mud = H => { H.L('#4c3020', [[50, 48], [58, 44]], 3, 1); H.L('#4c3020', [[32, 49], [35, 52]], 2); H.D('#4c3020', 47, 54, 3, 2); };
const scar = H => H.L('#e8c8b8', [[56, 40], [58, 46], [55, 52]]);
const bags = (H, col) => { H.L(col, [[47, 46], [52, 47], [57, 45]]); H.L(col, [[30, 46], [35, 46]]); };
const spool = (H, c = GOLD) => { H.O('#8c5c24', 64, 46, 5); H.O(c, 64, 46, 4); H.O('#fff0a0', 63, 45, 1.6); };
const plug = H => { H.O(GOLD, 41, 60, 2.2); };

// ---------------------------------------------------------------- hair
// what shows under a hat: the back of the head behind the ear and a little at the far temple
const nape = (H, h) => {
  H.B(h[1], [[58, 23], [66, 24], [69, 34], [66, 39], [62, 35], [60, 37], [58, 41], [57, 30]]);
  H.B(h[1], [[65, 36], [70, 38], [69, 48], [65, 52], [66, 45]]);
  H.B(h[1], [[26, 25], [31, 26], [28, 32], [29, 39], [26, 34]]);
};
// short hair that follows the skull and goes round the back of the ear
const neat = (H, h) => {
  hairCap(H, h, 26);
  H.B(h[1], [[56, 22], [65, 24], [68, 33], [66, 39], [63, 35], [60, 36], [59, 41], [57, 37], [57, 28]]);
  H.B(h[1], [[65, 34], [70, 37], [70, 48], [66, 55], [62, 54], [66, 50], [68, 42]]);
};
// the Aztec man's cut: a straight blunt fringe across the brow
const bowl = (H, h) => {
  neat(H, h);
  H.B(h[1], [[27, 24], [44, 21], [64, 24], [64, 28], [44, 25], [27, 29]]);
};
// a woman's hair plaited and wound round the head in two horns
const horns = (H, h, band) => {
  neat(H, h);
  H.L(h[1], [[32, 25], [29, 15], [36, 9]], 8, 4); H.L(h[1], [[58, 24], [60, 14], [53, 9]], 8, 4);
  H.L(h[2], [[31, 22], [30, 15]], 2); H.L(h[2], [[59, 21], [60, 15]], 2);
  H.L(band, [[26, 27], [34, 20], [46, 17], [58, 20], [66, 27]], 3);
};
// long hair hanging behind, with a centre part
const fall = (H, h) => H.B(h[1], [[24, 24], [44, 9], [66, 15], [75, 34], [76, 62], [66, 72], [58, 54], [28, 54]]);
const loose = (H, h) => {   // long straight hair framing the face
  H.B(h[1], [[23, 40], [22, 22], [32, 12], [46, 9], [61, 12], [70, 24], [71, 46], [66, 58], [62, 40], [59, 29], [45, 24], [32, 28], [28, 42]]);
  H.L(h[0], [[45, 11], [44, 24]]); H.L(h[2], [[31, 19], [41, 13]], 2); H.L(h[2], [[52, 13], [64, 21]], 2);
};
const tail = (H, h, tie = '#c8262c') => { neat(H, h); H.L(h[1], [[64, 28], [73, 36], [72, 54]], 6, 3); H.L(tie, [[70, 45], [75, 46]], 3); };
const bandOn = (col, w = 4) => (H, h) => { H.L(col, [[25, 29], [44, 22], [66, 28]], w); };

// ---------------------------------------------------------------- headwear
// Each is made wide enough for the whole head, pulled down, and clears the hair above its brim.
const hat = draw => (H0, h) => { const H = H0.fit(1.14, 1.5); H.cut(23); draw(H, h); };
const under = fn => (H, h) => { nape(H, h); fn(H, h); };
const feather = (H, c, x, y, dx, dy, w = 5) => { H.L(c[0], [[x, y], [x + dx, y + dy]], w, 2); H.L(c[1], [[x, y], [x + dx * 0.9, y + dy * 0.9]], w - 2, 1); };
// a feathered headband worn over the hair
const wreath = (c, plumes) => (H, h) => {
  bowl(H, h);
  H.L(c[1], [[25, 29], [44, 22], [66, 28]], 4); H.L(c[2], [[26, 27], [44, 20], [65, 26]]);
  plumes.forEach(([x, y, dx, dy, col]) => feather(H, col, x, y + 3, dx, dy, 5));
};
// the turquoise diadem of a noble, pointed in front
const diadem = (c = TURQ) => hat(H => {
  H.B(c[1], [[24, 27], [25, 19], [46, 14], [66, 19], [67, 27], [46, 23]]);
  H.P(c[1], [[34, 21], [46, 3], [58, 21]]); H.P(c[2], [[41, 17], [46, 7], [52, 17]]);
  H.L(c[0], [[25, 25], [46, 19], [66, 25]], 2);
  for (const [x, y] of [[32, 22], [40, 19], [52, 19], [60, 22]]) H.D('#fff0a0', x, y, 2, 2);
  H.O(GOLD, 46, 15, 3);
});
// the Great Speaker's tall fan of quetzal plumes above a gold diadem
const quetzal = hat(H => {
  for (const [dx, dy, col] of [[-25, -8, GREEN], [-17, -16, TURQ], [-8, -21, GREEN], [3, -22, TURQ], [14, -20, GREEN], [23, -14, TURQ], [29, -5, GREEN]]) feather(H, col, 46, 21, dx, dy, 7);
  H.B(GREEN[1], [[24, 27], [26, 19], [46, 15], [66, 19], [68, 27], [46, 23]]);
  H.L(GOLD, [[24, 24], [46, 18], [68, 24]], 4);
  H.O(TURQ[1], 46, 19, 4); H.O('#fff0a0', 45, 18, 1.6);
});
// the jaguar knight's helmet: the head of the beast with a face looking from its jaws
const jaguarHelm = hat(H => {
  H.O('#d8962c', 28, 12, 5); H.O('#d8962c', 64, 13, 5); H.O('#2a1c14', 28, 12, 2); H.O('#2a1c14', 64, 13, 2);
  H.B('#d8962c', [[22, 30], [22, 14], [34, 6], [48, 3], [62, 7], [70, 16], [69, 30], [58, 24], [44, 22], [32, 24]]);
  H.B('#f0b84c', [[40, 6], [54, 7], [62, 14], [48, 12]]);
  for (const [x, y] of [[30, 12], [38, 8], [47, 12], [56, 10], [64, 18], [27, 21], [37, 17], [57, 17]]) H.O('#2a1c14', x, y, 2.4, 1.8);
  H.L('#2a1c14', [[24, 26], [44, 21], [67, 26]], 2);
  for (let x = 28; x < 66; x += 7) H.P('#fffaf0', [[x, 23], [x + 3, 23], [x + 1.5, 28]]);
});
// the eagle knight's helmet: feathered crown and a hooked beak above the brow
const eagleHelm = hat(H => {
  for (const [dx, dy] of [[-22, -12], [-12, -18], [0, -20], [12, -18], [22, -12]]) feather(H, ['#fffaf0', '#f4e4c0'], 46, 22, dx, dy, 7);
  H.B('#8c5c24', [[22, 30], [23, 16], [46, 11], [68, 16], [69, 30], [58, 24], [44, 22], [32, 24]]);
  for (let x = 26; x < 66; x += 6) H.L('#c88c3c', [[x, 17 + Math.abs(x - 46) / 7], [x + 3, 23]], 2);
  H.B('#f4b030', [[36, 21], [46, 20], [56, 21], [50, 29], [46, 31], [42, 29]]);
  H.L('#a86c18', [[46, 21], [46, 30]]);
});
// a broad feather headdress of many colours
const plumes = (cols) => hat(H => {
  cols.forEach((col, i) => feather(H, col, 46, 22, -26 + i * 52 / (cols.length - 1), -9 - Math.sin(i / (cols.length - 1) * Math.PI) * 11, 6));
  H.B('#8c5c24', [[24, 28], [26, 20], [46, 17], [66, 20], [68, 28], [46, 24]]);
  H.L(GOLD, [[25, 25], [46, 20], [67, 25]], 3);
});
const flowers = (cols) => (H, h) => {
  neat(H, h);
  [[28, 26], [34, 20], [42, 17], [50, 17], [58, 20], [64, 26]].forEach(([x, y], i) => { H.O(cols[i % cols.length], x, y, 3.6); H.O('#fff0a0', x, y, 1.4); });
  H.L(GREEN[0], [[26, 27], [46, 21], [66, 27]]);
};
// priest's matted hair, falling past the shoulders, a paper crown on top
const matted = (H, h) => {
  H.B(h[1], [[22, 40], [21, 22], [31, 11], [46, 8], [62, 12], [71, 24], [74, 52], [70, 70], [64, 52], [60, 30], [46, 24], [33, 28], [28, 44]]);
  for (const [a, b] of [[28, 22], [38, 16], [56, 16], [66, 24]]) H.L(h[0], [[a, b], [a - 2, b + 12]], 2);
  H.L(h[2], [[34, 14], [46, 11], [58, 14]], 2);
};
// a wound cloth headwrap
const wrapCloth = (t, band) => hat(H => {
  H.B(t[0], [[22, 30], [21, 17], [31, 8], [46, 5], [62, 8], [70, 18], [68, 31], [58, 26], [44, 24], [30, 26]]);
  H.B(t[1], [[28, 11], [46, 6], [62, 10], [69, 19], [65, 27], [57, 20], [44, 15]]);
  H.B(t[2], [[48, 8], [60, 10], [66, 16], [56, 14]]);
  H.L(t[0], [[22, 25], [34, 14], [48, 13], [62, 21], [68, 28]]);
  if (band) H.L(band, [[23, 28], [33, 22], [46, 20], [58, 23], [68, 28]], 2);
});
// the Inca headband with its wound cord and, for the Inca himself, a red fringe at the brow
const llautu = (c, fringe) => hat(H => {
  H.B(c[1], [[24, 27], [25, 17], [46, 12], [67, 17], [68, 27], [46, 23]]);
  H.L(c[0], [[25, 22], [46, 16], [67, 22]], 2); H.L(c[2], [[26, 25], [46, 19], [66, 25]], 2);
  if (fringe) { H.B(fringe, [[34, 20], [58, 20], [57, 33], [49, 31], [42, 33], [35, 31]]); for (const x of [38, 44, 50, 55]) H.L('#e86858', [[x, 22], [x, 31]]); H.O(GOLD, 46, 19, 3); }
});
// the chullo: a knitted cap with earflaps and a tassel
const chullo = (c, stripeCol) => hat(H => {
  H.B(c[1], [[24, 28], [25, 15], [34, 8], [46, 6], [58, 8], [67, 15], [68, 28], [46, 23]]);
  H.B(c[2], [[44, 8], [56, 9], [63, 15], [52, 13]]);
  H.L(stripeCol, [[25, 21], [46, 16], [67, 21]], 3); H.L(c[0], [[25, 25], [46, 20], [67, 25]], 2);
  H.B(c[1], [[22, 24], [28, 24], [29, 42], [24, 46], [21, 36]]); H.L(stripeCol, [[22, 36], [28, 36]], 2);
  H.B(c[1], [[62, 24], [68, 24], [70, 36], [66, 46], [62, 42]]); H.L(stripeCol, [[62, 36], [69, 36]], 2);
  H.O(stripeCol, 46, 6, 3);
});
// a woven reed hat with a wide brim
const reedHat = hat(H => {
  H.B('#c8a460', [[28, 24], [30, 11], [38, 6], [52, 6], [60, 11], [63, 24]]);
  H.B('#e8c880', [[44, 8], [53, 9], [58, 15], [48, 14]]);
  H.B('#c8a460', [[10, 27], [24, 20], [45, 17], [68, 20], [82, 27], [66, 29], [45, 26], [24, 29]]);
  H.L('#8c6830', [[14, 27], [30, 25], [45, 24], [62, 25], [78, 27]]);
  H.L('#e8c880', [[16, 25], [32, 20], [52, 18], [72, 22]], 2);
});

// ---------------------------------------------------------------- things
const lift = (n, draw) => (B, H) => {
  const up = pts => pts.map(([x, y]) => [x, y - n]);
  draw({ P: (c, p) => B.P(c, up(p)), B: (c, p) => B.B(c, up(p)), L: (c, p, a, b) => B.L(c, up(p), a, b),
    O: (c, x, y, rx, ry) => B.O(c, x, y - n, rx, ry), D: (c, x, y, w, h) => B.D(c, x, y - n, w, h) }, H);
};
const hand = (B, x, y, ramp) => { B.O(ramp[0], x, y, 5.5, 5); B.O(ramp[1], x, y - 1, 4.5, 3.6); for (const d of [-2, 1]) B.L(ramp[0], [[x - 4, y + d], [x + 1, y + d]]); };
const DEEP = ['#6a3430', '#a8603c'], BRWN = ['#96483c', '#d68c5a'], TANH = ['#aa5e48', '#e8a870'];
// a folded painted book
const codex = (B, x = 54, y = 70) => {
  B.P('#8c5c30', [[x, y], [x + 30, y - 3], [x + 33, y + 20], [x + 3, y + 23]]);
  B.P(PAPER[1], [[x + 3, y + 3], [x + 28, y], [x + 30, y + 17], [x + 5, y + 20]]);
  B.L('#c8262c', [[x + 7, y + 8], [x + 13, y + 6], [x + 14, y + 12]], 2); B.O('#2f9aa0', x + 22, y + 9, 3.4); B.L('#2a1c14', [[x + 9, y + 15], [x + 26, y + 13]], 2);
};
// the cords of the quipu
const quipu = (B, x = 54) => {
  B.L(WOOD[1], [[x, 70], [x + 32, 68]], 3);
  [['#c8262c', 4], ['#f4d03f', 9], ['#fffaf0', 14], ['#2f9aa0', 19], ['#c8262c', 24], ['#fffaf0', 29]].forEach(([col, d], i) => {
    B.L(col, [[x + d, 70], [x + d - 1, 82 + (i % 3) * 3]], 2); for (const k of [1, 2]) B.O(col, x + d - 1, 74 + k * 4 + (i % 2), 1.8);
  });
};
const spear = (B, x = 76) => { B.L(WOOD[1], [[x, 92], [x + 4, 40]], 4); B.P('#2a1c14', [[x + 1, 42], [x + 4, 28], [x + 8, 42]]); B.L('#6c6070', [[x + 4, 30], [x + 4, 40]]); };
const macuahuitl = (B, x = 74) => {
  B.L(WOOD[1], [[x, 92], [x + 2, 56]], 6); B.L(WOOD[2], [[x - 1, 90], [x + 1, 58]]);
  for (let y = 56; y < 84; y += 5) { B.P('#2a1c14', [[x - 3, y], [x - 8, y + 2], [x - 3, y + 4]]); B.P('#2a1c14', [[x + 7, y], [x + 12, y + 2], [x + 7, y + 4]]); }
  hand(B, x + 2, 86, BRWN);
};
const bundleOn = (B, col) => { B.B(col[1], [[56, 72], [70, 66], [86, 72], [88, 88], [72, 92], [58, 88]]); B.L(col[0], [[58, 78], [86, 78]], 2); B.L(col[0], [[72, 68], [72, 91]], 2); };
const staff = (B, x, top) => { B.L(WOOD[0], [[x, 92], [x + 3, 46]], 5); B.L(WOOD[2], [[x, 90], [x + 2.6, 52]]); if (top) top(B, x + 3, 45); };
const flower = (B, x = 70) => { B.L(GREEN[1], [[x, 92], [x + 4, 66]], 3); for (let i = 0; i < 6; i++) B.O(i % 2 ? '#e8a8c8' : '#f4d03f', x + 4 + Math.cos(i * 1.05) * 6, 62 + Math.sin(i * 1.05) * 6, 3.6); B.O('#c8262c', x + 4, 62, 2.6); };
const conch = (B, x = 70, y = 80) => { B.B('#f4d8b8', [[x - 12, y + 2], [x, y - 8], [x + 12, y], [x + 8, y + 10], [x - 4, y + 10]]); B.L('#c88c70', [[x - 10, y + 3], [x + 8, y]], 2); B.L('#c88c70', [[x - 6, y + 7], [x + 8, y + 5]], 2); B.O('#a8603c', x - 12, y + 2, 3); };

// ---------------------------------------------------------------- the cast
export default {
  // ------------------------------------------------------------ Tenochtitlan
  'Tribute Steward': {
    skin: 'tan', jaw: 'square', nose: 'straight', hair: BLACK, thick: true,
    body: tilma(TURQ, GOLD),
    hat: under(wreath(COTTON, [[34, 19, -4, -16, RED], [40, 18, 0, -18, GREEN]])),
    item: lift(4, B => { codex(B, 54, 72); hand(B, 58, 90, TANH); }),
    moods: {
      "Welcome to Tenochtitlan, ": 'happy',
      "All three loads, safe in ": 'happy',
      "Here. This fell into my c": 'worried'
    }
  },
  'Storekeeper': {
    skin: 'brown', jaw: 'round', nose: 'small', hair: BLACK, stubble: true,
    body: tilma(EARTH, '#c8262c'),
    hat: (H, h) => { tail(H, h, '#2f9aa0'); bandOn('#e8dcc0', 3)(H, h); },
    item: lift(8, B => { bundleOn(B, MOSS); hand(B, 62, 88, BRWN); }),
    moods: {}
  },
  'Zookeeper': {
    skin: 'deep', jaw: 'wide', nose: 'broad', hair: BLACK, brow: '#140c18',
    body: tilma(GREEN, YELLOW[1]),
    hat: under(wreath(GREEN, [[32, 20, -7, -14, RED], [40, 19, -2, -17, YELLOW], [49, 18, 4, -16, BLUE]])),
    moods: {}
  },
  'Calpulli Elder': {
    skin: 'tan', jaw: 'gaunt', nose: 'long', hair: GREY, old: true, lidded: true, thick: true,
    body: tilma(COTTON, '#c8262c'),
    hat: (H, h) => { bowl(H, h); H.L('#c8262c', [[25, 29], [44, 22], [66, 28]], 3); },
    item: B => staff(B, 74, null),
    moods: {}
  },
  'Calpulli Schoolmaster': {
    skin: 'brown', jaw: 'narrow', nose: 'straight', hair: BLACK, thick: true, iris: '#3c2418',
    body: tilma(BLUE, '#f4d03f'),
    hat: (H, h) => { tail(H, h, '#f4d03f'); },
    item: lift(4, B => { codex(B, 56, 70); hand(B, 60, 88, BRWN); }),
    moods: {}
  },
  'Healer': {
    skin: 'brown', jaw: 'soft', nose: 'small', hair: SALT, female: true, old: true, earring: GOLD,
    body: huipil(GREEN, '#f1ece0', '#f4d03f'),
    hat: (H, h) => horns(H, h, '#c8587c'),
    item: lift(6, B => {   // a bunch of herbs
      for (const [dx, c] of [[-6, GREEN[1]], [0, MOSS[2]], [6, GREEN[2]]]) B.L(c, [[72, 90], [72 + dx, 64]], 4, 1);
      B.L('#c8262c', [[66, 82], [78, 82]], 3); hand(B, 72, 88, BRWN);
    }),
    moods: {}
  },
  'Scribe': {
    skin: 'tan', jaw: 'narrow', nose: 'long', hair: BLACK, lidded: true, glasses: null,
    body: tilma(COTTON, '#2a1c14', '#c8262c'),
    hat: (H, h) => { bowl(H, h); H.L('#c8262c', [[25, 29], [44, 22], [66, 28]], 3); H.L('#2a1c14', [[52, 51], [58, 47]], 3, 1); },
    item: lift(2, B => { codex(B, 52, 72); B.L(WOOD[1], [[24, 90], [34, 62]], 3); B.L('#2a1c14', [[34, 62], [36, 56]], 4, 1); hand(B, 28, 84, TANH); }),
    moods: {
      "The rulers had the histor": 'sad'
    }
  },
  'Laborer': {
    skin: 'deep', jaw: 'square', nose: 'broad', hair: BLACK, stubble: true, thick: true,
    body: B => { tunic(B, DUN); strap(B, '#6c4428'); },
    hat: (H, h) => { shaggy(H, h); H.L('#a08c70', [[25, 28], [44, 21], [66, 27]], 3); },
    moods: {
      "I belong to no land-holdi": 'sad',
      "Low, yes. But still above": 'sad'
    }
  },
  'Mother at the Metate': {
    skin: 'brown', jaw: 'round', nose: 'broad', hair: BLACK, female: true, earring: '#58c8c0',
    body: huipil(RED, '#f1ece0', '#f4d03f'),
    hat: (H, h) => horns(H, h, '#f4d03f'),
    item: lift(6, B => {   // the grinding stone
      B.P('#6c6070', [[50, 84], [86, 82], [90, 92], [46, 92]]); B.P('#a89cac', [[52, 84], [84, 82], [86, 86], [54, 88]]);
      B.L('#8c8294', [[56, 90], [82, 89]], 2);
      B.O('#e8c880', 66, 80, 6, 2.6); B.L('#8c8294', [[58, 80], [78, 78]], 5, 4); hand(B, 56, 80, BRWN);
    }),
    moods: {
      "No wheel, no mill, no ani": 'sad',
      "Smooth as river sand! You": 'happy',
      "Thirty or forty hours a w": 'sad'
    }
  },
  'Weaving Teacher': {
    skin: 'tan', jaw: 'long', nose: 'straight', hair: GREY, female: true, old: true, lidded: true,
    body: huipil(PURPLE, '#f4d03f', '#fffaf0'),
    back: fall,
    hat: (H, h) => { neat(H, h); H.L('#c8262c', [[26, 27], [46, 20], [66, 27]], 3); H.O(h[1], 45, 14, 8, 5); },
    item: lift(0, B => {   // a spindle with thread
      B.L(WOOD[1], [[70, 90], [74, 52]], 3); B.B('#f4d03f', [[66, 78], [74, 72], [82, 80], [74, 86]]); B.L('#fffaf0', [[74, 52], [60, 60]]);
    }),
    moods: {
      "Weaving is the most honor": 'happy'
    }
  },
  'Young Weaver': {
    skin: 'brown', jaw: 'round', nose: 'small', hair: BLACK, female: true, child: true, eyeW: 11,
    body: huipil(YELLOW, '#c8262c', '#2f9aa0'),
    hat: (H, h) => { neat(H, h); H.O(h[1], 28, 22, 5, 5); H.O(h[1], 61, 22, 5, 5); H.L('#c8262c', [[27, 24], [32, 26]], 3); H.L('#c8262c', [[58, 24], [62, 26]], 3); },
    moods: {
      "My grandmother says my we": 'happy'
    }
  },
  'Priest of Tlaloc': {
    skin: 'tan', jaw: 'gaunt', nose: 'hooked', hair: BLACK, thick: true, lidded: true,
    body: B => { robe(BLUE, '#fffaf0')(B); collar(B, ['#2f9aa0', '#fffaf0']); },
    back: (H, h) => H.B(h[1], [[22, 30], [44, 8], [68, 16], [74, 42], [76, 68], [66, 74], [60, 54], [26, 54]]),
    hat: (H, h) => { matted(H, h); H.L('#2c58a8', [[52, 52], [60, 48]], 3, 1); H.L('#2c58a8', [[31, 50], [34, 53]], 2, 1); H.L('#fffaf0', [[25, 26], [44, 20], [66, 26]], 4); },
    moods: {
      "Something has torn a hole": 'worried'
    }
  },
  'Priest of Huitzilopochtli': {
    skin: 'deep', jaw: 'square', nose: 'broad', hair: BLACK, thick: true,
    body: B => { robe(BLACKCLOTH, '#c8262c')(B); B.O('#c8262c', 46, 80, 5); B.O('#f4d03f', 46, 80, 2.4); },
    back: (H, h) => H.B(h[1], [[22, 30], [44, 8], [68, 16], [74, 42], [74, 66], [64, 72], [60, 54], [26, 54]]),
    hat: (H, h) => { matted(H, h); stripe(H, '#c8262c'); feather(H, BLUE, 34, 22, -6, -12, 5); feather(H, TURQ, 42, 20, -2, -14, 5); H.L('#fffaf0', [[25, 27], [44, 21], [66, 27]], 4); },
    moods: {
      "We believe the world has ": 'worried',
      "And now the great stone c": 'worried'
    }
  },
  'Poet from Texcoco': {
    skin: 'tan', jaw: 'soft', nose: 'small', hair: BROWN, iris: '#3c2418',
    body: B => { tilma(TURQ, '#fffaf0')(B); },
    hat: flowers(['#e8a8c8', '#f4d03f', '#fffaf0']),
    item: lift(2, B => { flower(B, 66); hand(B, 66, 88, TANH); }),
    moods: {
      "\"Do flowers go to the lan": 'sad',
      "A true singer! Take this ": 'happy',
      "The song falls flat. Come": 'worried'
    }
  },
  'Jaguar Knight': {
    skin: 'brown', jaw: 'wide', nose: 'broad', hair: BLACK, thick: true,
    body: pelt(['#a8701c', '#d8962c', '#f0b84c']),
    hat: under(jaguarHelm),
    item: B => macuahuitl(B, 78),
    moods: {
      "A warrior who cannot answ": 'angry',
      "Fast and sharp. You may w": 'happy',
      "Too slow! Back to the end": 'angry'
    }
  },
  'Eagle Knight': {
    skin: 'tan', jaw: 'square', nose: 'hooked', hair: BLACK, thick: true,
    body: featherSuit(['#8c5c24', '#c8944c', '#e8c070'], '#fffaf0'),
    hat: under(eagleHelm),
    item: B => spear(B, 76),
    moods: {
      "Captives go to the temple": 'angry'
    }
  },
  'Noble': {
    skin: 'light', jaw: 'long', nose: 'straight', hair: BLACK, lidded: true,
    body: B => { tilma(MAROON, GOLD, '#58c8c0')(B); collar(B, ['#2f9aa0', '#f4d03f', '#2f9aa0', '#fffaf0']); },
    hat: under((H, h) => { diadem()(H, h); const F = H.fit(1.14, 1.5); F.O('#58c8c0', 64, 46, 4.5); F.O('#fffaf0', 63, 45, 1.6); }),
    moods: {
      "My servant knows where ev": 'happy'
    }
  },
  'House Servant': {
    skin: 'brown', jaw: 'narrow', nose: 'small', hair: BLACK, eyeW: 11,
    body: B => { tunic(B, ['#8a7c6c', '#bcae98', '#dcd0bc']); },
    hat: (H, h) => { shaggy(H, h); },
    item: lift(10, B => {   // a jug for watering
      B.B('#a8501c', [[52, 74], [66, 74], [72, 84], [70, 92], [48, 92], [46, 82]]); B.L('#d8802c', [[52, 78], [50, 90]], 3);
      B.L('#a8501c', [[66, 76], [80, 68], [86, 70]], 4); hand(B, 56, 88, BRWN);
    }),
    moods: {
      "The master wants the roof": 'worried'
    }
  },
  'Palace Courtier': {
    skin: 'tan', jaw: 'narrow', nose: 'long', hair: BLACK, lidded: true,
    body: B => { tilma(COTTON, '#2f9aa0')(B); beads(B, ['#58c8c0', '#fff0a0'], 2.2, 10); },
    hat: (H, h) => { tail(H, h, '#2f9aa0'); H.L('#2f9aa0', [[25, 29], [44, 22], [66, 28]], 3); feather(H, GREEN, 56, 18, 4, -14, 5); },
    moods: {}
  },
  'Moctezuma II': {
    skin: 'brown', jaw: 'soft', nose: 'straight', hair: BLACK, beard: 'wisp', moustache: true, lidded: true,
    body: B => { tilma(GREEN, GOLD, '#58c8c0')(B); collar(B, ['#58c8c0', '#f4d03f', '#2f9aa0', '#fffaf0']); B.L(GOLD, [[20, 84], [46, 90], [72, 82]], 4); },
    hat: under((H, h) => { quetzal(H, h); const F = H.fit(1.14, 1.5); F.O(GOLD, 64, 46, 4.4); F.O('#58c8c0', 64, 46, 2.4); }),
    moods: {
      "And now time itself shake": 'worried'
    }
  },
  'Prime Minister': {
    skin: 'tan', jaw: 'wide', nose: 'broad', hair: SALT, thick: true,
    body: B => { tilma(['#6c1c24', '#a82c34', '#d0504c'], '#fffaf0')(B); B.L('#fffaf0', [[24, 78], [64, 78]], 2); },
    hat: under((H, h) => { wreath(RED, [[40, 18, -3, -15, GREEN]])(H, h); const F = H.fit(1.14, 1.5); F.O(GOLD, 46, 20, 4.4); F.O('#58c8c0', 46, 20, 2); }),
    moods: {
      "In theory. In practice, t": 'worried'
    }
  },
  'Cacao Trader': {
    skin: 'deep', jaw: 'round', nose: 'broad', hair: BLACK,
    body: tilma(['#4c2c18', '#7c4a2c', '#a8744c'], '#f4d03f'),
    hat: (H, h) => { bowl(H, h); H.L('#7c4a2c', [[25, 29], [44, 22], [66, 28]], 3); },
    item: lift(8, B => {   // heaped cacao pods
      for (const [x, y] of [[58, 84], [68, 80], [78, 84], [64, 88], [74, 89]]) { B.O('#8c3418', x, y, 6.5, 4.4); B.L('#c8582c', [[x - 5, y], [x + 5, y]], 1.5); }
      hand(B, 54, 90, DEEP);
    }),
    moods: {
      "Cacao beans! Sometimes we": 'happy'
    }
  },
  'Feather Seller': {
    skin: 'brown', jaw: 'narrow', nose: 'small', hair: BLACK, eyeW: 11,
    body: tilma(['#6c3418', '#a85824', '#d08438'], '#2f9aa0'),
    hat: under(plumes([RED, YELLOW, GREEN, BLUE, TURQ, RED, YELLOW])),
    item: lift(0, B => {   // a bundle of long plumes
      for (const [dx, c] of [[-10, GREEN], [-4, BLUE], [2, RED], [8, YELLOW]]) feather(B, c, 66 + dx, 84, dx * 0.8, -26, 6);
      hand(B, 68, 86, BRWN);
    }),
    moods: {}
  },
  'Cloth Seller': {
    skin: 'tan', jaw: 'soft', nose: 'small', hair: BLACK, female: true,
    body: huipil(['#7c1c40', '#b83458', '#e0607c'], '#f4d03f', '#fffaf0'),
    hat: under(wrapCloth(YELLOW, '#c8262c')),
    item: lift(4, B => {   // folded mantles
      [[MAROON, 84], [TURQ, 78], [OCHRE, 72]].forEach(([c, y], i) => { B.P(c[1], [[56 + i, y], [84 - i, y - 2], [85 - i, y + 5], [57 + i, y + 7]]); B.L(c[2], [[56 + i, y + 6], [84 - i, y + 4]], 2); });
      hand(B, 58, 90, TANH);
    }),
    moods: {
      "Mantles, fine textiles, e": 'happy'
    }
  },
  'Chocolate Seller': {
    skin: 'deep', jaw: 'wide', nose: 'broad', hair: BLACK, female: true, earring: GOLD,
    body: huipil(OCHRE, '#fffaf0', '#7a1f2b'),
    hat: (H, h) => horns(H, h, '#2f9aa0'),
    item: lift(8, B => {   // a frothing gourd cup
      B.B('#5c2c14', [[54, 74], [78, 74], [76, 88], [66, 92], [56, 88]]); B.O('#c8905c', 66, 74, 12, 3.4); B.O('#f4ead0', 64, 72, 8, 2.2);
      B.L('#2f9aa0', [[56, 82], [76, 82]], 2); hand(B, 56, 88, DEEP);
    }),
    moods: {
      "Chocolate! Frothy, bitter": 'happy'
    }
  },
  'Pochteca Merchant': {
    skin: 'brown', jaw: 'long', nose: 'long', hair: BLACK, moustache: true, iris: '#3c2418',
    body: B => { tunic(B, EARTH); strap(B, '#e8dcc0'); },
    hat: (H, h) => { tail(H, h, '#e8dcc0'); H.L('#e8dcc0', [[25, 29], [44, 22], [66, 28]], 3); },
    item: lift(0, B => { B.L(WOOD[1], [[76, 92], [86, 46]], 4); B.B('#8c6c48', [[70, 56], [76, 47], [88, 50], [89, 66], [80, 71], [70, 66]]); B.L('#4c3020', [[72, 58], [87, 62]], 2); hand(B, 78, 84, BRWN); }),
    moods: {
      "We have our own patron go": 'worried',
      "A merchant sees everythin": 'worried'
    }
  },
  'Market Inspector': {
    skin: 'tan', jaw: 'square', nose: 'straight', hair: BLACK, thick: true,
    body: tilma(OCHRE, '#fffaf0'),
    hat: (H, h) => { bowl(H, h); H.L('#2f9aa0', [[25, 29], [44, 22], [66, 28]], 4); feather(H, GREEN, 30, 20, -8, -10, 5); },
    item: B => staff(B, 76, (b, x, y) => { b.O('#c8262c', x, y, 4, 5); b.O('#fffaf0', x, y, 1.6); }),
    moods: {
      "The judge by the dais is ": 'happy'
    }
  },
  'Market Judge': {
    skin: 'brown', jaw: 'gaunt', nose: 'hooked', hair: SALT, old: true, thick: true,
    body: B => { tilma(INDIGO, GOLD, '#58c8c0')(B); },
    hat: under((H, h) => { diadem(BLUE)(H, h); const F = H.fit(1.14, 1.5); F.O(GOLD, 64, 46, 4.4); feather(F, GREEN, 56, 12, 6, -10, 5); }),
    moods: {
      "A fair ruling! You may ju": 'happy',
      "Overruled. Think it over ": 'angry'
    }
  },

  // ------------------------------------------------------------ the floating gardens
  'Chinampa Farmer': {
    skin: 'brown', jaw: 'round', nose: 'broad', hair: BLACK, stubble: true,
    body: tilma(['#5c4a24', '#8c7438', '#b89c58'], '#c8262c'),
    hat: reedHat,
    moods: {
      "A new chinampa! The water": 'happy',
      "Four crops in one year! T": 'happy',
      "More than 20,000 acres of": 'happy'
    }
  },
  'Cane Cutter': {
    skin: 'deep', jaw: 'long', nose: 'straight', hair: BLACK, eyeW: 11,
    body: B => { tunic(B, MOSS); B.L('#e8dcc0', [[20, 88], [70, 90]], 3); },
    hat: (H, h) => { short(H, h); H.L('#68803a', [[25, 28], [44, 21], [66, 27]], 3); for (const x of [34, 42, 50]) H.L('#90a85c', [[x, 20], [x + 3, 8]], 3, 1); },
    item: lift(0, B => { B.L('#a8903c', [[70, 92], [76, 44]], 4); B.L('#a8903c', [[78, 92], [84, 48]], 4); B.L('#6c6070', [[60, 66], [74, 56]], 5); hand(B, 72, 84, DEEP); }),
    moods: {}
  },
  'Weed Puller': {
    skin: 'tan', jaw: 'wide', nose: 'small', hair: BROWN,
    body: B => { tunic(B, GREEN); B.L(GREEN[2], [[22, 80], [30, 86]], 2); B.L(GREEN[0], [[60, 78], [66, 86]], 2); },
    hat: (H, h) => { shaggy(H, h); for (const [x, y, dx] of [[34, 16, -6], [48, 13, 2], [58, 17, 7]]) H.L('#68803a', [[x, y + 4], [x + dx, y - 6]], 3, 1); },
    moods: {}
  },
  'Mud Digger': {
    skin: 'deep', jaw: 'square', nose: 'broad', hair: BLACK, stubble: true, thick: true,
    body: B => { tunic(B, ['#4c3c30', '#7c6450', '#a08868']); for (const [x, y] of [[26, 80], [60, 84], [40, 88]]) B.O('#3c2c20', x, y, 4, 2.6); },
    hat: (H, h) => { short(H, h); mud(H); },
    moods: {}
  },
  'Willow Grower': {
    skin: 'brown', jaw: 'soft', nose: 'long', hair: GREY, old: true, lidded: true,
    body: tilma(MOSS, '#e8dcc0'),
    hat: under(wrapCloth(COTTON, '#68803a')),
    item: lift(2, B => { B.L(WOOD[1], [[72, 92], [76, 62]], 3); for (const [dx, dy] of [[-8, -4], [-2, -9], [6, -6], [10, 0]]) B.L(MOSS[2], [[76, 62], [76 + dx, 62 + dy]], 3, 1); hand(B, 73, 86, BRWN); }),
    moods: {}
  },
  'Calpulli Land Officer': {
    skin: 'tan', jaw: 'narrow', nose: 'long', hair: BLACK, lidded: true,
    body: tilma(BLUE, '#f4d03f'),
    hat: (H, h) => { tail(H, h, '#3f6fa8'); bandOn('#3f6fa8', 3)(H, h); },
    item: lift(0, B => {   // a measuring cord
      B.L(WOOD[1], [[70, 92], [80, 56]], 4); B.L('#e8dcc0', [[70, 70], [58, 76], [62, 86], [70, 80]], 2);
      for (const [x, y] of [[58, 76], [62, 86]]) B.O('#c8262c', x, y, 2);
      hand(B, 72, 86, TANH);
    }),
    moods: {}
  },
  'Market Woman': {
    skin: 'tan', jaw: 'round', nose: 'small', hair: BLACK, female: true,
    body: huipil(['#a84c14', '#e8802e', '#f8ac54'], '#fffaf0', '#2f9aa0'),
    hat: (H, h) => { neat(H, h); H.L(h[1], [[27, 28], [24, 44], [28, 60]], 6, 3); H.L('#2f9aa0', [[26, 27], [44, 21], [66, 27]], 3); },
    item: lift(6, B => {   // a basket of beans
      B.B('#c89c50', [[54, 78], [88, 78], [84, 90], [72, 93], [58, 90]]); for (const y of [83, 88]) B.L('#8c6830', [[57, y], [86, y]]);
      for (const [x, y] of [[60, 76], [68, 73], [76, 74], [83, 77], [72, 77]]) B.O('#8c3418', x, y, 3.4, 2.6);
      hand(B, 58, 88, TANH);
    }),
    moods: {}
  },
  'Farm Boy': {
    skin: 'brown', jaw: 'round', nose: 'broad', hair: BLACK, child: true, eyeW: 11,
    body: B => { tunic(B, COTTON); B.L('#8c6840', [[24, 86], [68, 88]], 3); },
    hat: (H, h) => { shaggy(H, h); H.L('#c8262c', [[27, 28], [44, 22], [64, 28]], 3); },
    moods: {}
  },

  // ------------------------------------------------------------ the marsh of Lake Texcoco
  'Mexica Elder': {
    skin: 'deep', jaw: 'gaunt', nose: 'long', hair: GREY, old: true, lidded: true,
    body: B => { tunic(B, DUN); shawl(B, EARTH); },
    back: fall,
    hat: (H, h) => { sleek(H, h); H.L('#fffaf0', [[25, 28], [44, 22], [66, 28]], 3); },
    item: B => staff(B, 74, (b, x, y) => { b.L('#fffaf0', [[x, y], [x - 4, y + 10]], 3, 1); b.L('#c8262c', [[x, y], [x + 4, y + 9]], 3, 1); }),
    moods: {
      "You come from the future?": 'surprised',
      "For a hundred years we ha": 'sad',
      "Our legend says the wande": 'surprised',
      "Follow the eagle! Stay cl": 'surprised',
      "On the marshy island! An ": 'happy',
      "Two small islands in a sw": 'sad'
    }
  },
  'Storyteller': {
    skin: 'tan', jaw: 'soft', nose: 'hooked', hair: SALT, beard: 'wisp', moustache: true, old: true,
    body: tilma(PURPLE, '#f4d03f'),
    hat: (H, h) => { tail(H, h, '#f4d03f'); },
    item: lift(0, B => {   // a painted skin hide he points at
      B.B('#d8b078', [[56, 66], [76, 62], [90, 70], [88, 90], [66, 92], [56, 84]]); B.L('#c8262c', [[62, 72], [70, 78], [64, 84]], 2);
      B.O('#2f9aa0', 78, 76, 4); B.L('#2a1c14', [[70, 86], [84, 82]], 2); hand(B, 60, 86, TANH);
    }),
    moods: {
      "Some say we are heirs of ": 'happy'
    }
  },
  'Mexica Warrior': {
    skin: 'brown', jaw: 'square', nose: 'straight', hair: BLACK, thick: true,
    body: quilt(['#a8987c', '#d8cab0', '#f4ead0'], '#c8262c'),
    hat: (H, h) => { shaggy(H, h); H.L('#fffaf0', [[25, 28], [44, 22], [66, 28]], 3); feather(H, RED, 36, 18, -8, -10, 5); stripe(H, '#2a1c14'); },
    item: B => spear(B, 78),
    moods: {
      "The lake cities hate us. ": 'angry'
    }
  },
  'Chichimec Migrant': {
    skin: 'tan', jaw: 'long', nose: 'broad', hair: BROWN, stubble: true, thick: true,
    body: B => { pelt(['#6c5238', '#9c7a54', '#c0a070'], '#3c2c20')(B); },
    hat: (H, h) => { loose(H, h); H.L('#e8dcc0', [[26, 29], [44, 23], [64, 28]], 3); for (const [x, y] of [[50, 49], [55, 52], [44, 55]]) H.D('#fffaf0', x, y, 2, 2); },
    item: B => { B.L(WOOD[0], [[12, 92], [10, 40]], 3); B.L('#e8dcc0', [[10, 40], [24, 66], [10, 92]], 1); },
    moods: {}
  },
  'Lakeside Farmer': {
    skin: 'tan', jaw: 'round', nose: 'broad', hair: BLACK,
    body: B => { tunic(B, ['#6c6c3c', '#9c9c58', '#c0c078']); B.L('#e8dcc0', [[22, 70], [32, 92]], 4); },
    hat: (H, h) => { short(H, h); H.L('#e8dcc0', [[25, 29], [44, 22], [66, 28]], 4); },
    moods: {
      "We speak Nahuatl, the old": 'angry'
    }
  },
  'Mexica Child': {
    skin: 'deep', jaw: 'round', nose: 'small', hair: BLACK, child: true, eyeW: 11,
    body: B => { tunic(B, ['#8a7c6c', '#bcae98', '#dcd0bc']); },
    hat: (H, h) => { bowl(H, h); },
    moods: {
      "Are we there yet?": 'sad'
    }
  },

  // ------------------------------------------------------------ Tula of the Toltecs
  'Toltec Priest': {
    skin: 'light', jaw: 'long', nose: 'hooked', hair: GREY, beard: 'jaw', moustache: true, old: true, lidded: true,
    body: B => { butterfly(['#8c5c24', '#d89c3c', '#f8d478'], ['#8c5c24', '#2f9aa0', '#58c8c0'])(B); collar(B, ['#58c8c0', '#fff0a0']); },
    hat: under(plumes([GREEN, TURQ, GREEN, TURQ, GREEN])),
    moods: {
      "Our temple roof stands on": 'happy',
      "Push them back into their": 'worried',
      "All four warriors stand a": 'happy',
      "War and sacrifice, warrio": 'sad'
    }
  },
  'Obsidian Trader': {
    skin: 'deep', jaw: 'wide', nose: 'broad', hair: BLACK, thick: true,
    body: B => { tunic(B, LEATHER); strap(B, '#c8a064'); },
    hat: (H, h) => { bun(H, h); H.L('#2a1c14', [[25, 29], [44, 22], [66, 28]], 3); },
    item: lift(6, B => {   // black volcanic glass
      B.P('#14101c', [[56, 84], [64, 66], [72, 84]]); B.P('#14101c', [[70, 86], [78, 70], [86, 88]]); B.L('#6c6894', [[62, 72], [61, 80]], 2); B.L('#6c6894', [[77, 76], [76, 84]], 2);
      B.L('#2f9aa0', [[52, 90], [90, 90]], 4); hand(B, 60, 90, DEEP);
    }),
    moods: {
      "Turquoise for obsidian. B": 'happy'
    }
  },
  'Toltec Warrior': {
    skin: 'tan', jaw: 'square', nose: 'hooked', hair: BLACK, thick: true,
    body: butterfly(['#4c4034', '#7c6850', '#a8946c'], ['#2a1c14', '#c8262c', '#f4d03f']),
    hat: under(wreath(['#2c58a8', '#3f6fa8', '#6090c8'], [[36, 19, -8, -12, YELLOW], [44, 18, 0, -16, YELLOW], [52, 19, 7, -12, YELLOW]])),
    item: B => { B.L(WOOD[1], [[70, 92], [76, 52]], 4); B.L('#c8262c', [[76, 52], [82, 46]], 5, 1); B.L(WOOD[1], [[60, 54], [88, 60]], 3); hand(B, 72, 86, BRWN); },
    moods: {
      "Our gods want war and sac": 'angry'
    }
  },
  'Sculptor': {
    skin: 'brown', jaw: 'wide', nose: 'broad', hair: SALT, thick: true, stubble: true,
    body: B => { tunic(B, DUN); B.P('#4c4034', [[26, 78], [64, 78], [68, 92], [22, 92]]); },
    hat: (H, h) => { short(H, h); H.L('#e8e0d0', [[25, 29], [44, 22], [66, 28]], 5); dust(H); },
    item: lift(4, B => {   // chisel and mallet
      B.L(WOOD[1], [[70, 92], [76, 62]], 4); B.O(WOOD[0], 76, 60, 6, 4.4); B.L('#8c88a4', [[60, 88], [54, 74]], 3); B.L(WOOD[1], [[60, 90], [58, 80]], 4); hand(B, 66, 88, BRWN);
    }),
    moods: {
      "I carved those warrior co": 'surprised'
    }
  },
  'Lookout': {
    skin: 'deep', jaw: 'gaunt', nose: 'long', hair: BLACK, eyeW: 11, iris: '#3c1c10',
    body: butterfly(['#4c3c28', '#7c6844', '#a88c5c'], ['#4c3c28', '#8c5c24', '#d89c3c']),
    hat: (H, h) => { bun(H, h); H.L('#c8262c', [[25, 29], [44, 22], [66, 28]], 3); },
    moods: {
      "I watch the north. We cam": 'worried',
      "The columns stand, but I ": 'sad',
      "About 1150, the stories w": 'sad'
    }
  },

  // ------------------------------------------------------------ Cuzco of the Inca
  'Huayna Capac': {
    skin: 'brown', jaw: 'soft', nose: 'straight', hair: BLACK, lidded: true, iris: '#2a1224',
    body: B => { unku(['#6c1c24', '#a82c34', '#d0504c'], GOLD, '#2a1c14')(B); B.O(GOLD, 46, 78, 6); B.O('#fff0a0', 46, 78, 3); },
    hat: under((H, h) => { llautu(['#28202c', '#4c3c58', '#6c5c80'], '#c8262c')(H, h); const F = H.fit(1.14, 1.5); F.O('#8c5c24', 64, 46, 5.4); F.O(GOLD, 64, 46, 4.4); F.O('#fff0a0', 63, 45, 1.6); }),
    moods: {
      "Take this. Something in t": 'worried',
      "Between nine and thirteen": 'happy'
    }
  },
  'Priest of the Sun': {
    skin: 'tan', jaw: 'long', nose: 'straight', hair: GREY, old: true, lidded: true,
    body: B => { unku(COTTON, GOLD, '#fff0a0')(B); B.O(GOLD, 46, 78, 7); B.O('#fff0a0', 46, 78, 4); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; B.L(GOLD, [[46 + Math.cos(a) * 8, 78 + Math.sin(a) * 8], [46 + Math.cos(a) * 11, 78 + Math.sin(a) * 11]], 2); } },
    hat: under(hat(H => {
      H.B('#fffaf0', [[24, 27], [26, 18], [46, 14], [66, 18], [68, 27], [46, 23]]);
      H.L(GOLD, [[25, 24], [46, 18], [67, 24]], 3);
      H.O(GOLD, 46, 12, 9); H.O('#fff0a0', 46, 12, 6.4); H.O(GOLD, 46, 12, 2.6);
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; H.L(GOLD, [[46 + Math.cos(a) * 9, 12 + Math.sin(a) * 9], [46 + Math.cos(a) * 13, 12 + Math.sin(a) * 12]], 2); }
    })),
    moods: {}
  },
  'Mummy Attendant': {
    skin: 'tan', jaw: 'gaunt', nose: 'long', hair: GREY, old: true, lidded: true, stubble: false,
    body: B => { unku(DUN, '#e8dcc0', '#6c5a48')(B); B.L('#e8dcc0', [[22, 70], [66, 92]], 3); B.L('#e8dcc0', [[68, 72], [26, 92]], 3); },
    hat: under(wrapCloth(['#6c5a48', '#a08c70', '#c8b498'], '#e8dcc0')),
    item: lift(0, B => {   // a wrapped mummy bundle
      B.B('#d8cab0', [[60, 66], [72, 58], [84, 66], [86, 88], [72, 94], [60, 88]]);
      for (const y of [68, 74, 80, 86]) B.L('#a08c70', [[60, y], [86, y + 2]], 2);
      B.O('#e8dcc0', 72, 61, 6, 5); B.O('#6c5a48', 69, 61, 1.2); B.O('#6c5a48', 75, 61, 1.2);
    }),
    moods: {
      "The cult of the dead weig": 'worried'
    }
  },
  'Priest of Viracocha': {
    skin: 'light', jaw: 'wide', nose: 'hooked', hair: WHITE, beard: 'full', moustache: true, old: true,
    body: B => { robe(COTTON, '#2f9aa0')(B); },
    hat: under(wrapCloth(['#6c8c9c', '#a8c8d4', '#d4eaf0'], '#2f9aa0')),
    moods: {
      "Viracocha smiles on you. ": 'happy',
      "Viracocha frowns. Think b": 'worried'
    }
  },
  'Virgin of the Sun': {
    skin: 'tan', jaw: 'soft', nose: 'small', hair: BLACK, female: true, earring: GOLD,
    body: lliclla(['#6c1c24', '#a82c34', '#d0504c'], ['#e8dcc0', '#fffaf0', '#fffaf0']),
    back: fall,
    hat: (H, h) => { sleek(H, h); H.L(GOLD, [[25, 28], [44, 21], [66, 27]], 3); H.L('#c8262c', [[44, 21], [44, 26]], 2); },
    moods: {}
  },
  'Inca Noble': {
    skin: 'brown', jaw: 'square', nose: 'hooked', hair: BLACK, thick: true,
    body: B => { unku(['#28407c', '#3f6fa8', '#6090c8'], '#f4d03f', '#2a1c14')(B); },
    hat: under((H, h) => { llautu(['#6c5018', '#c89c28', '#f4d03f'])(H, h); const F = H.fit(1.14, 1.5); F.O('#8c5c24', 64, 46, 6.4); F.O(GOLD, 64, 46, 5.4); F.O('#fff0a0', 63, 45, 2); feather(F, YELLOW, 52, 14, 4, -12, 5); }),
    moods: {
      "Admire my ear spools. Onl": 'happy'
    }
  },
  'Yana': {
    skin: 'deep', jaw: 'round', nose: 'small', hair: BLACK, eyeW: 11,
    body: unku(['#4c3c30', '#7c6450', '#a08868'], '#a08868', '#4c3c30'),
    hat: (H, h) => { shaggy(H, h); H.L('#c8b498', [[26, 29], [44, 23], [64, 28]], 3); },
    moods: {
      "I was taken from my ayllu": 'sad'
    }
  },
  'The Coya': {
    skin: 'tan', jaw: 'narrow', nose: 'long', hair: BLACK, female: true, lidded: true, earring: GOLD,
    body: lliclla(['#28407c', '#3f6fa8', '#6090c8'], ['#6c1c24', '#a82c34', '#d0504c'], GOLD),
    back: fall,
    hat: under(hat(H => {
      H.B(PURPLE[1], [[24, 27], [25, 17], [46, 11], [67, 17], [68, 27], [46, 23]]);
      H.L(GOLD, [[25, 23], [46, 17], [67, 23]], 3); H.L(PURPLE[2], [[26, 19], [46, 13], [66, 19]], 2);
      for (const x of [34, 46, 58]) { H.O(GOLD, x, 15 + Math.abs(x - 46) / 6, 2.6); H.O('#58c8c0', x, 15 + Math.abs(x - 46) / 6, 1.2); }
    })),
    moods: {
      "Women and men work side b": 'sad'
    }
  },
  'Quipu Keeper': {
    skin: 'tan', jaw: 'narrow', nose: 'straight', hair: BLACK, lidded: true, iris: '#3c2418',
    body: unku(['#3c2418', '#7c4428', '#a8683c'], '#f4d03f', '#2a1c14'),
    hat: (H, h) => { sleek(H, h); H.L('#f4d03f', [[25, 28], [44, 22], [66, 27]], 3); },
    item: lift(2, B => { quipu(B, 54); hand(B, 56, 76, TANH); }),
    moods: {
      "Every knot in its place! ": 'happy'
    }
  },
  'Curaca': {
    skin: 'brown', jaw: 'wide', nose: 'straight', hair: SALT, old: false, thick: true, stubble: true,
    body: B => { unku(['#3c4c20', '#68803a', '#90a85c'], '#fffaf0', '#2a1c14')(B); shawl(B, ['#7c1c40', '#b83458', '#e0607c']); },
    hat: under(llautu(['#3c4c20', '#68803a', '#90a85c'])),
    moods: {
      "My son speaks better Quec": 'happy'
    }
  },
  "Curaca's Son": {
    skin: 'tan', jaw: 'round', nose: 'broad', hair: BLACK, child: true, eyeW: 11,
    body: unku(['#7c1c40', '#b83458', '#e0607c'], '#fffaf0', '#2a1c14'),
    hat: chullo(['#6c1830', '#a8283c', '#d0504c'], '#f4d03f'),
    moods: {}
  },
  'Colonist': {
    skin: 'deep', jaw: 'square', nose: 'small', hair: BLACK, stubble: true,
    body: unku(['#18386c', '#2c5ca8', '#5088cc'], '#fffaf0', '#2c5ca8'),
    hat: chullo(['#18386c', '#2c5ca8', '#5088cc'], '#fffaf0'),
    item: lift(0, B => { B.L(WOOD[1], [[72, 92], [78, 50]], 4); bundleOn(B, ['#8c6840', '#b89060', '#d8c090']); }),
    moods: {
      "I am a Quechua speaker fr": 'sad'
    }
  },
  'Ayllu Woman': {
    skin: 'brown', jaw: 'round', nose: 'broad', hair: BLACK, female: true, earring: GOLD,
    body: lliclla(['#0c4c34', '#1c8c5c', '#48c088'], ['#7c1c40', '#b83458', '#e0607c']),
    back: fall,
    hat: (H, h) => { neat(H, h); H.L('#f4d03f', [[26, 28], [44, 21], [66, 27]], 3); H.L('#c8262c', [[27, 31], [44, 25], [64, 30]], 2); },
    moods: {}
  },
  'Huaca Keeper': {
    skin: 'tan', jaw: 'gaunt', nose: 'hooked', hair: GREY, old: true, lidded: true, thick: true,
    body: B => { unku(COTTON, '#8c5c24', '#c8b498')(B); },
    back: (H, h) => H.B(h[1], [[22, 30], [44, 8], [68, 16], [74, 42], [76, 66], [66, 72], [60, 54], [26, 54]]),
    hat: (H, h) => { loose(H, h); H.L('#8c5c24', [[25, 28], [44, 21], [66, 27]], 3); },
    item: lift(0, B => {   // a sacred stone wrapped in cord
      B.B('#a8a4bc', [[62, 74], [72, 66], [84, 72], [86, 86], [74, 92], [62, 86]]); B.L('#6c6884', [[62, 78], [86, 80]], 2); B.L('#e8dcc0', [[66, 70], [80, 90]], 2); B.D('#fff', 68, 72, 2, 2);
      hand(B, 60, 86, TANH);
    }),
    moods: {}
  },
  'Tambo Keeper': {
    skin: 'deep', jaw: 'wide', nose: 'broad', hair: BLACK, thick: true,
    body: unku(['#6c3418', '#a85824', '#d08438'], '#fffaf0', '#2a1c14'),
    hat: chullo(['#6c3418', '#d89c3c', '#f4c864'], '#c8262c'),
    item: lift(0, B => {   // the way station's sack of maize
      B.B('#d8b878', [[56, 70], [70, 64], [86, 70], [88, 90], [72, 94], [58, 90]]); B.L('#8c6830', [[58, 72], [86, 72]], 3);
      for (const [x, y] of [[66, 80], [76, 84], [70, 88]]) B.O('#f4d03f', x, y, 2.6, 1.8);
    }),
    moods: {
      "A tambo: inn, storehouse ": 'happy',
      "Our runners carry message": 'worried',
      "Each tambo passes it on t": 'happy',
      "Run! The next tambo is up": 'happy',
      "This tambo also feeds the": 'worried',
      "The census arrived in tim": 'happy'
    }
  },
  'Relay Runner': {
    skin: 'tan', jaw: 'narrow', nose: 'straight', hair: BLACK, eyeW: 11,
    body: B => { tunic(B, ['#7c1c24', '#b8312a', '#d85040']); B.L('#fffaf0', [[22, 82], [70, 82]], 3); },
    hat: under(wreath(['#8c1c24', '#c8262c', '#e85850'], [[36, 20, -6, -15, YELLOW], [44, 18, 0, -18, RED], [52, 20, 6, -15, YELLOW]])),
    item: lift(2, B => { conch(B, 70, 80); hand(B, 62, 88, TANH); }),
    moods: {
      "Fastest runner on this mo": 'happy',
      "The rope bridge sways, bu": 'worried'
    }
  },
  'Stonemason': {
    skin: 'brown', jaw: 'square', nose: 'broad', hair: BLACK, thick: true, stubble: true,
    body: B => { unku(DUN, '#6c5a48', '#a08c70')(B); },
    hat: under(wrapCloth(['#6c6a74', '#a8a4b0', '#d0ccd8'], '#6c5a48')),
    item: lift(0, B => { B.L(WOOD[1], [[70, 92], [76, 64]], 4); B.P('#6c6a74', [[64, 60], [88, 56], [90, 68], [66, 72]]); B.L('#c8c4d0', [[66, 62], [87, 58]], 2); hand(B, 72, 86, BRWN); }),
    moods: {
      "No mortar. Not a speck. W": 'happy',
      "Perfect fit. Like my ston": 'happy',
      "A gap! Back to the quarry": 'angry'
    }
  },
  'Mita Worker': {
    skin: 'tan', jaw: 'long', nose: 'small', hair: BLACK, eyeW: 11,
    body: unku(['#5c5448', '#8c8472', '#b4ac98'], '#8c8472', '#5c5448'),
    hat: chullo(['#4c3c30', '#7c6450', '#a08868'], '#c8b498'),
    item: lift(0, B => { B.L('#a08868', [[56, 72], [70, 66], [86, 74]], 4); B.L('#a08868', [[60, 80], [86, 84]], 3); hand(B, 60, 86, TANH); }),
    moods: {
      "This is my community's tu": 'worried',
      "The Incas do not take tri": 'worried',
      "Lands for the people, lan": 'sad'
    }
  },
  'Old Soldier': {
    skin: 'tan', jaw: 'gaunt', nose: 'hooked', hair: SALT, old: true, thick: true,
    body: B => { quilt(['#7c6850', '#a89070', '#c8b494'], '#8c1c24')(B); },
    hat: under(hat(H => {   // a helmet of wood bound with cloth
      H.B('#6c4a28', [[25, 27], [26, 14], [34, 8], [46, 6], [58, 8], [66, 14], [67, 27], [46, 22]]);
      H.B('#8c6438', [[44, 8], [56, 9], [62, 15], [50, 13]]);
      H.L('#c8262c', [[25, 22], [46, 17], [67, 22]], 4); H.L('#e8dcc0', [[26, 26], [46, 21], [66, 26]], 2);
    })),
    item: B => { B.L(WOOD[1], [[8, 92], [14, 44]], 4); B.P('#6c6070', [[8, 46], [14, 32], [20, 46]]); hand(B, 12, 80, TANH); },
    moods: {
      "The Araucanians fought us": 'worried'
    }
  },
  'Bridge Keeper': {
    skin: 'brown', jaw: 'round', nose: 'long', hair: BLACK, stubble: true,
    body: B => { tunic(B, MOSS); B.L('#c8a460', [[18, 84], [70, 90]], 5); B.L('#c8a460', [[20, 90], [68, 84]], 3); },
    hat: reedHat,
    item: lift(0, B => { for (let i = 0; i < 5; i++) B.L(i % 2 ? '#c8a460' : '#a8843c', [[56, 88 - i * 2], [88, 70 - i * 2]], 3); hand(B, 62, 86, BRWN); }),
    moods: {}
  },
  'Terrace Farmer': {
    skin: 'deep', jaw: 'wide', nose: 'broad', hair: BLACK, eyeW: 11,
    body: unku(['#4c5424', '#788038', '#9ca850'], '#e8dcc0', '#4c5424'),
    hat: under(wrapCloth(['#28486c', '#3f6fa8', '#6090c8'], '#fffaf0')),
    item: lift(0, B => { B.L(WOOD[1], [[72, 92], [80, 44]], 4); B.P('#a89cac', [[70, 44], [90, 40], [88, 52], [72, 54]]); hand(B, 74, 84, DEEP); }),
    moods: {}
  },
  // ---- townsfolk
  'Shrine Keeper': {
    skin: 'brown', jaw: 'gaunt', nose: 'hooked', hair: WHITE, old: true, lidded: true, earring: GOLD,
    body: tilma(['#a89478', '#d8c4a4', '#f4e4c4'], TURQ[1]),
    hat: (H, h) => { loose(H, h); bandOn('#3fae8a', 6)(H, h); },
    item: B => feather(B, GREEN, 74, 88, 8, -22, 8),
    moods: { 'We honor many': 'worried' }
  },
  'Young Teacher': {
    skin: 'tan', jaw: 'narrow', nose: 'straight', hair: BLACK, child: true,
    body: tilma(COTTON, BLUE[1], true),
    hat: (H, h) => { short(H, h); bandOn(OCHRE[1], 5)(H, h); },
    item: B => codex(B, 56, 72), brow: '#160c1c',
    moods: { 'The Mexica': 'happy' }
  },
  'Tortilla Maker': {
    skin: 'tan', jaw: 'round', nose: 'broad', hair: BLACK, female: true,
    body: huipil(COTTON, GREEN[1], RED[1]),
    hat: (H, h) => { bun(H, h); horns(H, h, GOLD); },
    item: B => { B.O('#8c5c34', 72, 86, 15, 7); for (const y of [83, 79, 75]) B.O('#f0d090', 72, y, 10, 3.6); B.L('#c89850', [[66, 76], [78, 75]], 1); },
    moods: { 'Maize is a fine': 'sad' }
  },
  'Chinampa Grower': {
    skin: 'brown', jaw: 'square', nose: 'broad', hair: BLACK, stubble: true, thick: true,
    body: tilma(DUN, EARTH[1]),
    hat: (H, h) => { shaggy(H, h); bandOn(GREEN[1], 5)(H, h); },
    item: B => staff(B, 76, (b, x) => hand(b, x - 2, 77, BRWN)),
    moods: { 'My raised lake': 'happy' }
  },
  'Grandmother': {
    skin: 'brown', jaw: 'soft', nose: 'hooked', hair: WHITE, female: true, old: true, lidded: true,
    body: huipil(DUN, BLUE[1], COTTON[1]),
    hat: (H, h) => { bun(H, h); },
    back: (H, h) => H.B(h[1], [[24, 26], [44, 12], [66, 18], [73, 40], [70, 62], [60, 58], [30, 54]]),
    moods: { 'My son was': 'sad' }
  },
  'Feather Artist': {
    skin: 'tan', jaw: 'soft', nose: 'small', hair: BLACK, earring: GOLD, eyeW: 11,
    body: B => { tilma(COTTON, PURPLE[1], true)(B); collar(B, [TURQ[1], RED[1], YELLOW[1]]); },
    hat: (H, h) => { short(H, h); wreath(TURQ, [[32, 22, -8, -12, RED], [56, 19, 11, -11, YELLOW]])(H, h); },
    item: B => { for (const [c, dx] of [[RED, -10], [YELLOW, -2], [TURQ, 6], [GREEN, 13]]) feather(B, c, 74, 90, dx, -18, 6); },
    moods: { 'Peoples who': 'happy' }
  },
  'Eldest Daughter': {
    skin: 'brown', jaw: 'round', nose: 'small', hair: BLACK, female: true, child: true, eyeW: 11,
    body: huipil(COTTON, RED[1], YELLOW[1]),
    hat: (H, h) => { bun(H, h); horns(H, h, RED[1]); },
    item: B => bundleOn(B, ['#b8a8a8', '#f1ece0']), brow: '#160c1c',
    moods: { 'Father says': 'worried' }
  },
  'Temple Servant': {
    skin: 'tan', jaw: 'narrow', nose: 'long', hair: BLACK, lidded: true,
    body: robe(INDIGO, BLUE[2]),
    hat: (H, h) => { loose(H, h); bandOn(COTTON[1], 4)(H, h); },
    item: B => staff(B, 76, (b, x) => hand(b, x - 2, 77, TANH)),
    moods: { 'Offerings from': 'happy' }
  },
  'Night Priest': {
    skin: 'tan', jaw: 'gaunt', nose: 'hooked', hair: BLACK, thick: true,
    body: robe(['#100c18', '#2a2030', '#48384c'], RED[1]),
    hat: (H, h) => { matted(H, h); },
    item: B => collar(B, [GOLD, RED[1]]), earring: GOLD,
    moods: { 'We believe the': 'happy' }
  },
  'Palace Attendant': {
    skin: 'tan', jaw: 'long', nose: 'straight', hair: BLACK,
    body: tilma(['#a8988c', '#d8cfbc', '#f4ecdc'], TURQ[1], true),
    hat: (H, h) => { neat(H, h); plumes([TURQ, TURQ])(H, h); },
    item: B => flower(B, 72),
    moods: { 'Tenochtitlan': 'happy' }
  },
  'Young Eagle Warrior': {
    skin: 'brown', jaw: 'square', nose: 'small', hair: BLACK, child: true,
    body: featherSuit(EARTH, '#d8c498'),
    hat: eagleHelm,
    item: B => spear(B), brow: '#160c1c',
    moods: { 'The Mexica': 'happy' }
  },
  'Lady of the House': {
    skin: 'tan', jaw: 'narrow', nose: 'small', hair: BLACK, female: true, earring: GOLD,
    body: B => { huipil(['#1c5c64', '#2f9aa0', '#58c8c0'], GOLD, PURPLE[1])(B); collar(B, [GOLD, GREEN[2]]); },
    hat: (H, h) => { bun(H, h); horns(H, h, TURQ[2]); },
    moods: {}
  },
  'Tribute Counter': {
    skin: 'tan', jaw: 'wide', nose: 'broad', hair: GREY, moustache: true,
    body: tilma(COTTON, RED[1]),
    hat: (H, h) => { neat(H, h); bandOn(BLUE[1], 5)(H, h); },
    item: B => { codex(B, 56, 72); B.L(WOOD[1], [[24, 90], [34, 66]], 2); B.O('#2a1224', 34, 66, 2); hand(B, 28, 84, TANH); },
    moods: { 'The ruler': 'happy' }
  },
  'Bird Keeper': {
    skin: 'brown', jaw: 'round', nose: 'hooked', hair: BLACK, child: true, eyeW: 11,
    body: robe(['#38243c', '#5a3a5a', '#7c587c'], GOLD),
    hat: (H, h) => { short(H, h); feather(H, RED, 58, 18, 14, -10, 7); bandOn(GOLD, 3)(H, h); },
    item: B => { B.O(GREEN[1], 72, 76, 9, 11); B.O(YELLOW[1], 72, 68, 6); B.D('#2a1224', 70, 66, 2, 2); B.P('#e8802e', [[66, 68], [61, 71], [67, 72]]); B.L(GREEN[2], [[76, 74], [80, 88]], 4, 1); hand(B, 72, 88, BRWN); }, brow: '#160c1c',
    moods: { 'No beasts here': 'happy' }
  },
  'Mexica Mother': {
    skin: 'brown', jaw: 'soft', nose: 'broad', hair: BLACK, female: true,
    body: huipil(COTTON, RED[1], TURQ[1]),
    hat: (H, h) => { bun(H, h); horns(H, h, RED[1]); },
    item: B => { for (const [x, y] of [[68, 80], [78, 82]]) { B.O(GREEN[1], x, y + 4, 4, 10); B.O(YELLOW[1], x + 1, y, 3.5, 9); B.D(YELLOW[2], x, y - 4, 2, 2); B.D(YELLOW[0], x + 1, y + 1, 2, 2); } },
    moods: { 'This is poor,': 'sad' }
  },
  'Fisher': {
    skin: 'tan', jaw: 'wide', nose: 'small', hair: BLACK, stubble: true, moustache: 'big',
    body: tilma(COTTON, BLUE[1]),
    hat: (H, h) => { shaggy(H, h); bandOn(BLUE[1], 4)(H, h); },
    item: B => { B.L(WOOD[1], [[80, 92], [78, 56]], 3); B.O('#5c6c8c', 72, 76, 12, 5); B.P('#5c6c8c', [[83, 76], [90, 70], [89, 83]]); B.D('#fffaf0', 64, 74, 2, 2); },
    moods: { 'Since Tula': 'happy' }
  },
  'Clan Elder': {
    skin: 'tan', jaw: 'long', nose: 'long', hair: WHITE, old: true, lidded: true, earring: GOLD,
    body: B => { tilma(['#a8885c', '#c9b48a', '#e8d8b0'], OCHRE[1], true)(B); collar(B, [GREEN[2]]); },
    hat: (H, h) => { loose(H, h); },
    item: B => staff(B, 76, (b, x) => hand(b, x - 2, 77, TANH)),
    moods: { 'Our clans, the': 'happy' }
  },
  'Temple Attendant': {
    skin: 'tan', jaw: 'soft', nose: 'broad', hair: BLACK,
    body: B => { robe(['#3c2418', '#5a3a2a', '#7c5844'], GOLD)(B); collar(B, [TURQ[1], TURQ[2]]); },
    hat: (H, h) => { sleek(H, h); plumes([RED, MAROON])(H, h); },
    item: B => staff(B, 14, (b, x) => hand(b, x - 2, 77, TANH)),
    moods: { 'Our pyramid': 'happy' }
  },
  'Visiting Trader': {
    skin: 'brown', jaw: 'square', nose: 'hooked', hair: BLACK, beard: 'goatee', moustache: true,
    body: B => { tilma(['#806848', '#a8906a', '#c8b08c'], TURQ[1])(B); strap(B, LEATHER[1]); },
    hat: (H, h) => { neat(H, h); bandOn(TURQ[1], 5)(H, h); },
    item: B => { B.P('#10101c', [[64, 80], [72, 64], [80, 78], [74, 90]]); B.P('#585874', [[68, 78], [72, 68], [73, 80]]); hand(B, 74, 88, BRWN); },
    moods: { 'Far to the': 'happy' }
  },
  'Temple Priest': {
    skin: 'tan', jaw: 'gaunt', nose: 'hooked', hair: GREY, old: true, earring: GOLD,
    body: B => { robe(['#a87c18', '#e8b830', '#fff080'], RED[1])(B); },
    hat: llautu(YELLOW, RED[1]),
    item: B => { B.O(GOLD, 72, 78, 13); B.O('#fff0a0', 72, 78, 8); B.D('#8c5c24', 68, 75, 2, 2); B.D('#8c5c24', 75, 75, 2, 2); B.L('#8c5c24', [[68, 82], [76, 82]], 1); },
    moods: { 'The high priest': 'happy' }
  },
  'Cloth Maker': {
    skin: 'tan', jaw: 'soft', nose: 'straight', hair: SALT, female: true, old: true,
    body: lliclla(BLUE, ['#b8a8a8', '#f1ece0', '#fffaf0']),
    hat: (H, h) => { bun(H, h); bandOn(RED[1], 3)(H, h); },
    back: (H, h) => H.B(h[1], [[24, 26], [44, 12], [66, 18], [73, 40], [72, 66], [62, 62], [30, 54]]), item: B => { B.L(WOOD[1], [[76, 92], [72, 60]], 3); B.O('#b8312a', 73, 68, 6, 8); hand(B, 75, 84, TANH); },
    moods: { 'Every household': 'happy' }
  },
  'Nobleman': {
    skin: 'tan', jaw: 'square', nose: 'long', hair: BLACK, thick: true, earring: GOLD,
    body: B => { unku(BLUE, GOLD, RED[1])(B); },
    hat: llautu(YELLOW, GOLD),
    item: B => staff(B, 76, (b, x) => hand(b, x - 2, 77, TANH)),
    moods: { 'A dead Inca': 'happy' }
  },
  'Record Keeper': {
    skin: 'brown', jaw: 'narrow', nose: 'straight', hair: GREY, moustache: true, lidded: true,
    body: unku(['#a87c28', '#d8a43a', '#f4cc68'], '#2a2030', RED[1]),
    hat: llautu(BLACKCLOTH, RED[1]),
    item: B => quipu(B, 58),
    moods: { 'We count people': 'happy' }
  },
  'Metal and Stone Worker': {
    skin: 'brown', jaw: 'wide', nose: 'broad', hair: BLACK, stubble: true, moustache: 'big',
    body: tilma(['#806848', '#a8906a', '#c8b08c'], EARTH[0]),
    hat: llautu(EARTH, EARTH[2]),
    item: B => { B.L(WOOD[1], [[62, 92], [74, 66]], 4); B.P('#d89c3c', [[66, 64], [80, 58], [86, 68], [72, 74]]); B.L('#f8d478', [[70, 64], [80, 61]], 2); hand(B, 64, 87, BRWN); },
    moods: { 'Our smiths': 'happy' }
  },
  'Store Clerk': {
    skin: 'brown', jaw: 'round', nose: 'small', hair: BLACK, child: true,
    body: unku(EARTH, RED[1], YELLOW[1]),
    hat: llautu(RED, YELLOW[1]),
    item: B => quipu(B, 56), brow: '#160c1c',
    moods: { 'The state gives': 'happy' }
  },
  'Traveling Elder': {
    skin: 'brown', jaw: 'gaunt', nose: 'long', hair: WHITE, old: true, beard: 'wisp', lidded: true,
    body: B => { tilma(MOSS, EARTH[1], true)(B); strap(B, LEATHER[1]); },
    hat: (H, h) => { loose(H, h); bandOn(EARTH[1], 4)(H, h); },
    item: B => staff(B, 76, (b, x) => hand(b, x - 2, 77, BRWN)),
    moods: { 'When our lord\'s': 'sad' }
  },
  'Garrison Soldier': {
    skin: 'brown', jaw: 'square', nose: 'broad', hair: GREY, old: true, thick: true,
    body: B => { unku(MAROON, GOLD, RED[1])(B); },
    hat: llautu(YELLOW, YELLOW[1]),
    item: B => spear(B),
    moods: { 'The empire has': 'happy' }
  },
  'Way Station Keeper': {
    skin: 'tan', jaw: 'wide', nose: 'straight', hair: BLACK, moustache: true,
    body: unku(['#3c4c6c', '#5a6a8a', '#7c8cac'], COTTON[1], RED[1]),
    hat: llautu(YELLOW, TURQ[1]),
    item: B => bundleOn(B, ['#8a6a3a', '#c89c58']),
    moods: { 'We pray at': 'happy' }
  }
  // ---- end townsfolk
};

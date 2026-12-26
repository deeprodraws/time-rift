// Chapter 10's faces (the world economy: Prince Henry's Portuguese harbor,
// Hispaniola, the silver mountain of Potosi and Ming Macao). Framing and
// emotions come from rig.js, shared clothes and hair from cast16.js.
// moods: how a line starts -> which face (else neutral).
import { BLACK, BROWN, GREY, GINGER, FAIR, GOLD, tunic, wrapRobe, plain, doublet, armour, habit, hairCap, short, shaggy, sleek, bun, topknot, tonsure } from '../cast16.js';

const WHITE = ['#6c5c70', '#b8acb8', '#e4dcd8', '#fffaf0'];
const SALT = ['#241c28', '#4a3e4a', '#7a6c74', '#aca0a4'];   // dark going grey
const WOOD = ['#4c2c18', '#8a5434', '#c08c54'];
const STEEL = ['#4a4660', '#8c88a4', '#e4e0f0'];
const BRASS = ['#8c5c24', '#d89c3c', '#f8d478'];
const PAPER = ['#c8b080', '#f4ead0', '#fffaf0'];

// cloth ramps [shadow, main, light]
const LINEN = ['#b8a8a8', '#f1ece0', '#fffaf0'];
const RED = ['#801c24', '#b8312a', '#d85040'];
const SCARLET = ['#9c1420', '#d8302c', '#f06450'];
const TEAL = ['#1c4c44', '#2f7d6d', '#48a48c'];
const BLUE = ['#28486c', '#3f6fa8', '#6090c8'];
const NAVY = ['#141c3c', '#1f3f6f', '#345c94'];
const PURPLE = ['#54245c', '#8e3fa8', '#ac60c4'];
const PLUM = ['#342044', '#5a3a6a', '#7a5890'];
const MAROON = ['#4c1420', '#7a1f2b', '#9c3840'];
const OCHRE = ['#a84c14', '#e8802e', '#f8ac54'];
const YELLOW = ['#b08418', '#f4d03f', '#fff0a0'];
const GREEN = ['#3c5424', '#6a8a3a', '#8cac54'];
const FOREST = ['#1c3c24', '#2c6440', '#48905c'];
const EARTH = ['#5c4028', '#8c6840', '#b89060'];
const GREYWOOL = ['#585460', '#8c8894', '#b8b4c0'];
const BLACKCLOTH = ['#100c18', '#24202c', '#423c50'];
const LEATHER = ['#382014', '#5a3a22', '#7c5434'];
const FUR = ['#6c5440', '#a08868', '#d0bc98'];

// ---------------------------------------------------------------- clothes
// a long robe with a V neck and a trimmed front
const gown = (t, trim = GOLD) => B => {
  tunic(B, t);
  B.L(trim, [[34, 65], [45, 74], [56, 65]], 4);
  B.L(trim, [[45, 74], [45, 92]], 2);
};
// a collar of fur laid round the shoulders
const furred = (t, fur = FUR) => B => {
  tunic(B, t);
  B.B(fur[0], [[10, 92], [14, 74], [30, 65], [46, 72], [62, 65], [78, 74], [82, 92], [72, 82], [46, 78], [20, 82]]);
  B.B(fur[1], [[14, 90], [18, 76], [31, 68], [46, 74], [60, 68], [74, 76], [78, 90], [70, 82], [46, 80], [22, 82]]);
  for (const [x, y] of [[20, 78], [30, 71], [46, 76], [60, 71], [72, 78]]) B.D(fur[2], x, y, 3, 2);
};
// the Ming official's robe with a square of rank on the chest
const official = (t, square = GOLD, collar = '#f1ece0') => B => {
  tunic(B, t);
  B.L(collar, [[33, 66], [45, 72], [57, 66]], 3);
  B.P(square, [[33, 76], [57, 76], [57, 90], [33, 90]]); B.P(t[1], [[36, 79], [54, 79], [54, 87], [36, 87]]);
  B.O(square, 45, 83, 4); B.O(t[0], 45, 83, 1.8);
  B.L('#2a1224', [[18, 82], [74, 82]], 1);
};
const apron = (B, col) => B.P(col, [[28, 78], [62, 78], [66, 92], [24, 92]]);
const cordBelt = (B, col = '#e8dcc0') => { B.L(col, [[18, 84], [46, 90], [74, 82]], 4); B.L(col, [[50, 88], [52, 92]], 2); };
const shawl = (B, t) => { B.B(t[0], [[10, 92], [15, 74], [32, 66], [40, 70], [34, 92]]); B.B(t[1], [[16, 92], [20, 74], [32, 68], [36, 72], [29, 92]]); B.L(t[2], [[22, 76], [30, 70]], 2); };
const beads = (B, cols, r = 2.4, drop = 14) => { for (let i = 0; i < 11; i++) B.O(cols[i % cols.length], 30 + i * 3.1, 69 + Math.sin(i / 10 * Math.PI) * drop, r); };
// the Pacific kapa cloth: beaten bark, printed in bands
const kapa = (t, ink = '#3c2418') => B => {
  tunic(B, t);
  for (let x = 20; x < 76; x += 8) B.P(ink, [[x, 84], [x + 4, 80], [x + 8, 84], [x + 4, 88]]);
  B.L(ink, [[16, 90], [46, 92], [78, 88]], 2); B.L(ink, [[34, 66], [45, 74], [56, 66]], 2);
};
// the royal feather cape, red with a band of yellow
const featherCape = (red = '#c8262c', band = '#f4d03f') => B => {
  tunic(B, ['#5c4028', '#a07c50', '#c8a470']);
  B.B('#7a1018', [[6, 92], [10, 74], [26, 64], [46, 70], [66, 64], [82, 74], [86, 92], [62, 84], [46, 88], [28, 84]]);
  B.B(red, [[12, 92], [16, 76], [28, 67], [46, 72], [64, 67], [76, 76], [80, 92], [62, 84], [46, 87], [30, 84]]);
  B.B(band, [[10, 80], [18, 70], [30, 66], [46, 72], [62, 66], [74, 70], [82, 80], [70, 76], [46, 82], [22, 76]]);
  for (let x = 14; x < 80; x += 6) B.D('#fffaf0', x, x < 30 || x > 62 ? 82 : 86, 2, 3);
};
// the Maori cloak: flax, hung with tassels along the hem
const korowai = (t, tuft = '#e8dcc0') => B => {
  tunic(B, t);
  B.L(t[0], [[34, 66], [45, 76], [56, 66]], 3);
  for (let x = 16; x < 78; x += 5) B.L(tuft, [[x, 84 + (x % 10 ? 2 : 0)], [x - 1, 92]], 3, 1);
  B.L(t[0], [[14, 84], [46, 88], [78, 82]], 2);
};
const lei = (B, cols, y = 68) => { for (let i = 0; i < 10; i++) { const x = 26 + i * 4.4; B.O(cols[i % cols.length], x, y + Math.sin(i / 9 * Math.PI) * 11, 3); } };

// ---------------------------------------------------------------- face marks
const bags = (H, col) => { H.L(col, [[47, 46], [52, 47], [57, 45]]); H.L(col, [[30, 46], [35, 46]]); };
const dust = H => { for (const [x, y] of [[52, 46], [56, 50], [34, 48], [48, 54], [58, 44]]) H.D('#b8b0a8', x, y, 2, 2); };
const tattooLines = (H, col = '#2c3858') => {   // bands of ink across cheek and chin
  H.onFace(col, [[50, 46], [62, 44], [62, 46], [50, 48]]); H.onFace(col, [[50, 50], [64, 48], [64, 50], [50, 52]]);
  H.onFace(col, [[24, 48], [34, 48], [34, 50], [24, 50]]);
};
const moko = (H, col = '#2c3858') => {     // curling lines of the Maori face
  H.onFace(col, [[34, 62], [50, 63], [52, 66], [32, 66]]);
  H.L(col, [[51, 47], [57, 46], [60, 50], [56, 53]], 1.4); H.L(col, [[53, 52], [58, 56]], 1.4);
  H.L(col, [[28, 48], [33, 47], [34, 51]], 1.4);
  H.L(col, [[40, 25], [44, 29], [48, 25]], 1.4);
  H.L(col, [[40, 61], [41, 58]], 1.4); H.L(col, [[46, 61], [46, 58]], 1.4);
};

// ---------------------------------------------------------------- hair
const nape = (H, h) => {
  H.B(h[1], [[58, 23], [66, 24], [69, 34], [66, 39], [62, 35], [60, 37], [58, 41], [57, 30]]);
  H.B(h[1], [[65, 36], [70, 38], [69, 48], [65, 52], [66, 45]]);
  H.B(h[1], [[26, 25], [31, 26], [28, 32], [29, 39], [26, 34]]);
};
const neat = (H, h) => {
  hairCap(H, h, 26);
  H.B(h[1], [[56, 22], [65, 24], [68, 33], [66, 39], [63, 35], [60, 36], [59, 41], [57, 37], [57, 28]]);
  H.B(h[1], [[65, 34], [70, 37], [70, 48], [66, 55], [62, 54], [66, 50], [68, 42]]);
};
const bob = (H, h) => {   // a rounded page-boy cut that stops under the ear
  H.B(h[1], [[22, 40], [21, 22], [32, 11], [46, 8], [62, 11], [71, 22], [72, 46], [67, 56], [62, 44], [59, 29], [46, 23], [32, 27], [28, 44]]);
  H.L(h[2], [[30, 20], [42, 13]], 2); H.L(h[2], [[52, 12], [64, 20]], 2);
  H.B(h[1], [[27, 24], [44, 21], [64, 24], [64, 28], [44, 25], [27, 29]]);
};
const fall = (H, h) => H.B(h[1], [[24, 24], [44, 9], [66, 15], [75, 34], [76, 62], [66, 72], [58, 54], [28, 54]]);
const curls = (H, h) => {   // a mop of loose curls
  neat(H, h);
  for (const [x, y] of [[26, 27], [28, 20], [34, 14], [42, 11], [50, 11], [58, 14], [64, 19], [67, 26]]) H.O(h[1], x, y, 4.4);
  for (const [x, y] of [[33, 16], [41, 13], [50, 14], [58, 17]]) H.D(h[2], x, y, 2, 2);
};
const flowing = (H, h) => {   // long loose hair that blows back
  H.B(h[1], [[22, 40], [21, 22], [32, 11], [46, 8], [62, 11], [71, 22], [76, 46], [74, 68], [66, 60], [62, 40], [59, 29], [46, 23], [32, 27], [28, 42]]);
  H.L(h[2], [[30, 20], [42, 13]], 2); H.L(h[2], [[52, 12], [66, 24]], 2); H.L(h[0], [[66, 34], [70, 56]]);
};
const bandOn = (col, w = 4) => (H, h) => { H.L(col, [[25, 29], [44, 22], [66, 28]], w); };

// ---------------------------------------------------------------- headwear
const hat = draw => (H0, h) => { const H = H0.fit(1.14, 1.5); H.cut(23); draw(H, h); };
const under = fn => (H, h) => { nape(H, h); fn(H, h); };
// the chaperon: a hood worn as a rolled hat, its long tail hanging
const chaperon = (c, tail = true) => hat(H => {
  if (tail) { H.B(c[0], [[62, 20], [74, 30], [80, 52], [78, 70], [71, 62], [69, 40], [64, 28]]); H.L(c[1], [[72, 32], [76, 56]], 2); }
  H.B(c[1], [[24, 28], [24, 15], [34, 8], [50, 6], [63, 10], [68, 20], [68, 29], [46, 23]]);
  H.B(c[2], [[40, 9], [54, 8], [62, 14], [50, 13]]);
  H.B(c[0], [[20, 30], [21, 22], [32, 17], [46, 16], [62, 18], [71, 24], [71, 31], [58, 25], [44, 23], [30, 26]]);
  H.L(c[2], [[24, 24], [36, 19], [52, 18], [66, 22]], 2);
});
// a flat soft cap tipped to one side
const beret = (c, plume) => hat(H => {
  H.B(c[1], [[22, 28], [24, 17], [38, 11], [58, 8], [74, 13], [78, 23], [66, 26], [46, 23]]);
  H.B(c[2], [[42, 11], [58, 10], [70, 15], [54, 15]]);
  H.L(c[0], [[23, 26], [38, 22], [56, 21], [68, 25]], 3);
  if (plume) { H.L(plume, [[64, 14], [76, 6], [84, 9]], 5, 1); }
});
// a close skull cap
const skull = (c, band) => (H, h) => {
  H.B(c[1], [[25, 29], [26, 17], [36, 11], [50, 10], [62, 14], [66, 22], [64, 29], [52, 25], [36, 25]]);
  H.B(c[2], [[40, 12], [54, 12], [61, 17], [48, 15]]);
  H.L(band || c[0], [[25, 28], [36, 24], [52, 24], [64, 28]], 3);
};
// the red sock cap of the Catalan sailor, its end flopped over
const barretina = hat(H => {
  H.B('#a8181c', [[24, 28], [26, 14], [38, 6], [58, 4], [76, 10], [86, 22], [88, 36], [80, 40], [78, 28], [66, 24], [66, 28], [46, 23]]);
  H.B('#d8302c', [[38, 8], [58, 6], [74, 12], [58, 14]]);
  H.L('#6c0c14', [[25, 25], [44, 20], [66, 25]], 3);
  H.L('#f06450', [[70, 16], [82, 26]], 2);
});
// a wound turban with a jewel
const turban = (t, gem) => hat(H => {
  H.B(t[0], [[21, 30], [19, 17], [29, 7], [46, 3], [63, 7], [72, 18], [69, 31], [58, 26], [44, 24], [30, 26]]);
  H.B(t[1], [[29, 10], [46, 4], [62, 8], [70, 18], [66, 27], [58, 21], [46, 14]]);
  H.B(t[2], [[48, 6], [60, 8], [67, 15], [58, 12]]);
  H.L(t[0], [[22, 24], [34, 13], [48, 12], [62, 21], [68, 28]]);
  H.L(t[0], [[27, 11], [40, 8], [54, 11], [69, 21]]);
  if (gem) { H.O(GOLD, 44, 19, 3.6); H.O(gem, 44, 19, 2); }
});
// a nun's veil over a white coif that frames the face
const veil = (black, coif = '#f4eee4') => (H, h) => {
  H.B(black[0], [[19, 64], [18, 24], [30, 9], [46, 5], [64, 9], [74, 24], [75, 64], [66, 70], [62, 40], [60, 30], [46, 24], [32, 30], [28, 42], [26, 68]]);
  H.B(black[1], [[28, 12], [46, 6], [62, 11], [70, 22], [58, 16], [42, 14]]);
  H.B(coif, [[26, 31], [27, 22], [46, 18], [64, 22], [66, 31], [46, 26]]);
  H.L(coif, [[24, 32], [24, 46], [28, 58], [34, 64]], 4); H.L(coif, [[66, 32], [67, 46], [62, 58], [56, 65]], 4);
  H.L('#cfc6c0', [[27, 29], [46, 24], [65, 29]]);
};
// the plain linen coif of a market woman
const coif = (col = '#f1ece0', sh = '#b8a8a8') => (H, h) => {
  H.B(sh, [[20, 56], [20, 22], [32, 10], [46, 7], [62, 10], [72, 22], [73, 56], [64, 60], [61, 34], [46, 25], [32, 32], [28, 58]]);
  H.B(col, [[22, 54], [22, 24], [33, 12], [46, 9], [60, 12], [70, 24], [71, 54], [64, 56], [60, 32], [46, 24], [32, 30], [28, 56]]);
  H.L(sh, [[28, 20], [46, 14], [64, 20]], 2); H.L(sh, [[24, 40], [26, 52]]); H.L(sh, [[68, 40], [67, 52]]);
};
// laurel leaves round the brow
const laurel = (H, h) => {
  neat(H, h);
  [[27, 30], [29, 25], [33, 21], [39, 18], [46, 17], [53, 18], [59, 21], [63, 25], [66, 30]].forEach(([x, y], i) => { H.O(i % 2 ? '#3c7c34' : '#5ca048', x, y, 3.6, 2.4); H.D('#a8d878', x - 1, y - 1, 2, 1); });
  H.L('#2c5c28', [[26, 31], [46, 20], [67, 31]]);
};
// the tall brimless cap of a Byzantine envoy, ringed with pearls
const skiadion = hat(H => {
  H.P('#6c2c8c', [[28, 24], [30, 2], [62, 2], [64, 24]]); H.P('#a060c8', [[48, 4], [60, 4], [62, 20], [50, 20]]);
  H.B(GOLD, [[24, 28], [25, 18], [46, 15], [67, 18], [68, 28], [46, 23]]);
  for (const x of [30, 38, 46, 54, 62]) H.O('#fffaf0', x, x === 46 ? 21 : 22 - (x === 30 || x === 62 ? 0 : 1), 2.2);
  H.L('#fff0a0', [[30, 5], [60, 5]], 2);
});
// an iron kettle hat with a broad brim
const kettle = hat(H => {
  H.B(STEEL[1], [[28, 22], [30, 10], [40, 4], [52, 4], [60, 10], [63, 22]]);
  H.B(STEEL[2], [[44, 6], [52, 6], [58, 12], [48, 12]]);
  H.B(STEEL[0], [[8, 28], [22, 20], [45, 17], [70, 20], [84, 28], [68, 30], [45, 26], [22, 30]]);
  H.L(STEEL[2], [[12, 26], [30, 20], [52, 19], [76, 23]], 2);
  H.L(STEEL[0], [[45, 4], [45, 18]]);
});
// the sallet: a helm with a long tail guarding the neck
const sallet = hat(H => {
  H.B(STEEL[0], [[58, 22], [70, 28], [76, 46], [72, 58], [64, 52], [62, 34]]);
  H.B(STEEL[1], [[24, 28], [26, 12], [38, 5], [54, 5], [64, 12], [68, 28], [46, 23]]);
  H.B(STEEL[2], [[42, 7], [54, 7], [62, 13], [50, 13]]);
  H.L(STEEL[0], [[24, 26], [46, 20], [68, 26]], 3); H.L(STEEL[2], [[25, 25], [46, 19], [67, 25]]);
  H.L(STEEL[0], [[46, 5], [46, 20]]);
  H.L('#b8312a', [[60, 8], [70, 0]], 4, 1);
});
// the Ming soldier's iron helm: red plume and a neck guard
const mingHelm = hat(H => {
  H.B('#4a4660', [[58, 22], [69, 28], [74, 46], [70, 58], [62, 52], [62, 34]]);
  for (let y = 30; y < 54; y += 5) H.L('#8c88a4', [[63, y], [71, y + 1]]);
  H.B('#6c6884', [[24, 28], [26, 12], [38, 5], [48, 3], [58, 6], [67, 14], [68, 28], [46, 23]]);
  H.B('#a8a4bc', [[44, 6], [54, 7], [62, 13], [50, 13]]);
  H.L('#c8262c', [[24, 26], [46, 20], [68, 26]], 3);
  H.L('#4a4660', [[46, 3], [46, 20]]);
  H.B('#c8262c', [[44, 5], [40, 2], [50, 1], [56, 4], [50, 6]]); H.L('#f06450', [[44, 3], [51, 2]]);
});
// the black gauze cap of a Ming official, two short wings behind
const gauze = (wing = '#14101a') => hat(H => {
  H.B(wing, [[60, 14], [76, 12], [80, 17], [66, 22]]); H.B(wing, [[30, 14], [14, 12], [10, 17], [26, 22]]);
  H.B('#1c1424', [[25, 28], [26, 12], [36, 6], [56, 6], [66, 12], [67, 28], [46, 23]]);
  H.B('#34283c', [[38, 8], [52, 8], [60, 14], [44, 13]]);
  H.L('#c8a438', [[25, 25], [46, 20], [67, 25]], 3);
  H.O('#c8a438', 46, 13, 3);
});
// a scholar's square scarf-cap, wrapped and knotted
const fangjin = (c) => hat(H => {
  H.P(c[1], [[26, 25], [27, 5], [65, 5], [66, 25]]); H.P(c[2], [[44, 6], [62, 6], [64, 22], [46, 20]]);
  H.L(c[0], [[27, 12], [65, 12]], 2); H.L(c[0], [[46, 5], [46, 23]]);
  H.L(c[0], [[27, 24], [46, 20], [66, 24]], 3);
});
// a rounded scholar's cap with two ribbons hanging behind
const ribbonCap = c => hat(H => {
  H.L(c[0], [[64, 20], [72, 44], [70, 60]], 4, 3); H.L(c[0], [[62, 22], [68, 46]], 3, 2);
  H.B(c[1], [[25, 27], [26, 13], [36, 6], [56, 6], [66, 13], [67, 27], [46, 22]]);
  H.B(c[2], [[40, 8], [56, 8], [62, 14], [48, 13]]);
  H.L(c[0], [[25, 25], [46, 19], [67, 25]], 3); H.O('#c8a438', 46, 12, 3);
});
// the conical bamboo sun hat of the Ming gardener, tied under the chin
const dou = hat(H => {
  H.P('#c8a460', [[-2, 28], [46, -2], [94, 28], [46, 25]]);
  H.P('#e8c880', [[46, 0], [72, 14], [56, 20], [46, 14]]);
  for (let i = 0; i < 6; i++) H.L('#8c6830', [[46, -1], [4 + i * 16, 27]]);
  H.L('#8c6830', [[4, 27], [88, 27]], 2);
});
// a straw hat: round crown, wide brim
const straw = hat(H => {
  H.B('#c8a460', [[28, 24], [30, 11], [38, 6], [52, 6], [60, 11], [63, 24]]);
  H.B('#e8c880', [[44, 8], [53, 9], [58, 15], [48, 14]]);
  H.L('#8c6830', [[29, 18], [45, 15], [62, 18]], 3);
  H.B('#c8a460', [[10, 27], [24, 20], [45, 17], [68, 20], [82, 27], [66, 29], [45, 26], [24, 29]]);
  H.L('#8c6830', [[14, 27], [30, 25], [45, 24], [62, 25], [78, 27]]);
});
// the Hawaiian mahiole: a plaited helmet with a high crest of red feathers
const mahiole = (crest = '#c8262c', edge = '#f4d03f') => hat(H => {
  H.B('#5c3c20', [[24, 28], [25, 16], [36, 9], [56, 9], [66, 16], [67, 28], [46, 23]]);
  H.B('#7a1018', [[26, 22], [26, 12], [36, 4], [46, 0], [56, 4], [66, 12], [66, 22], [56, 14], [46, 11], [36, 14]]);
  H.B(crest, [[30, 20], [31, 12], [38, 5], [46, 2], [54, 5], [61, 12], [62, 20], [54, 12], [46, 9], [38, 12]]);
  H.L(edge, [[27, 26], [46, 20], [66, 26]], 3);
  H.L(edge, [[31, 14], [38, 7], [46, 4], [54, 7], [61, 14]], 2);
  for (const x of [34, 40, 46, 52, 58]) H.D('#fffaf0', x, 7 + Math.abs(x - 46) * 0.3, 2, 2);
});
// feathers and ferns worn as a band
const fernBand = (col, plumes = []) => (H, h) => {
  H.L(col, [[25, 29], [44, 22], [66, 28]], 4);
  for (const [x, y, dx, dy, c] of plumes) { H.L(c[0], [[x, y], [x + dx, y + dy]], 5, 2); H.L(c[1], [[x, y], [x + dx * 0.9, y + dy * 0.9]], 3, 1); }
};
const huia = (H, h) => {   // a topknot with the white-tipped feather of the huia
  H.O(h[1], 48, 9, 8, 6.5); H.O(h[2], 50, 7, 3, 2);
  neat(H, h);
  H.L('#fffaf0', [[52, 8], [58, -1]], 4, 1); H.L('#14101a', [[52, 10], [56, 3]], 3, 1);
  H.L('#2f7d6d', [[26, 28], [44, 21], [66, 27]], 3);
};

// ---------------------------------------------------------------- things
const lift = (n, draw) => (B, H) => {
  const up = pts => pts.map(([x, y]) => [x, y - n]);
  draw({ P: (c, p) => B.P(c, up(p)), B: (c, p) => B.B(c, up(p)), L: (c, p, a, b) => B.L(c, up(p), a, b),
    O: (c, x, y, rx, ry) => B.O(c, x, y - n, rx, ry), D: (c, x, y, w, h) => B.D(c, x, y - n, w, h) }, H);
};
const hand = (B, x, y, ramp) => { B.O(ramp[0], x, y, 5.5, 5); B.O(ramp[1], x, y - 1, 4.5, 3.6); for (const d of [-2, 1]) B.L(ramp[0], [[x - 4, y + d], [x + 1, y + d]]); };
const DEEP = ['#6a3430', '#a8603c'], BRWN = ['#96483c', '#d68c5a'], TANH = ['#aa5e48', '#e8a870'], LIGHT = ['#bc7058', '#f2bc90'], ROSY = ['#c46c60', '#f6b69c'];
const scroll = (B, x, y, ribbon = '#b8243c') => {
  B.L(PAPER[0], [[x, y + 18], [x + 24, y]], 11); B.L(PAPER[1], [[x + 2, y + 15], [x + 22, y]], 6);
  B.O(PAPER[0], x + 24, y, 5); B.O(PAPER[1], x + 24, y, 2.4);
  B.L(ribbon, [[x + 10, y + 7], [x + 16, y + 15]], 3); B.O(ribbon, x + 17, y + 17, 3.6);
};
const book = (B, c, x = 60, y = 70) => {
  B.P(c[0], [[x, y], [x + 26, y - 4], [x + 29, y + 17], [x + 3, y + 21]]);
  B.P(c[1], [[x + 3, y + 2], [x + 24, y - 1], [x + 26, y + 15], [x + 5, y + 18]]);
  B.L(PAPER[1], [[x + 26, y - 2], [x + 29, y + 15]], 3);
  B.O(GOLD, x + 14, y + 8, 4); B.O(c[0], x + 14, y + 8, 2);
};
const staff = (B, x, top) => { B.L(WOOD[0], [[x, 92], [x + 3, 46]], 5); B.L(WOOD[2], [[x, 90], [x + 2.6, 52]]); if (top) top(B, x + 3, 45); };
const coin = (B, x, y) => { B.O(BRASS[0], x, y, 4, 3); B.O(BRASS[1], x, y - 1, 3, 2); B.D(BRASS[2], x - 1, y - 2, 2, 1); };
const compass = (B, x = 70, y = 80) => {
  B.O(BRASS[0], x, y, 13); B.O(BRASS[1], x, y, 11); B.O('#f4ead0', x, y, 8.6);
  for (const a of [0, 1, 2, 3]) { const r = a * Math.PI / 2; B.L('#2a1224', [[x, y], [x + Math.cos(r) * 7, y + Math.sin(r) * 7]]); }
  B.L('#c8262c', [[x, y], [x + 4, y - 6]], 3, 1); B.L('#3a3a4a', [[x, y], [x - 4, y + 6]], 3, 1); B.O(GOLD, x, y, 1.6);
};
const quill = (B, x = 24) => { B.L('#f1ece0', [[x + 3, 90], [x - 3, 62]], 5, 1); B.L('#c8b8a8', [[x + 3, 90], [x - 3, 64]]); };
const flask = (B, x = 72, y = 78) => {
  B.L('#a8d8e8', [[x, y - 10], [x, y - 22]], 6);
  B.O('#a8d8e8', x, y, 12, 11); B.B('#e0b040', [[x - 10, y], [x, y - 2], [x + 10, y], [x + 8, y + 8], [x, y + 10], [x - 8, y + 8]]);
  B.L('#ffffff', [[x - 7, y - 6], [x - 8, y]], 2); B.L(WOOD[1], [[x - 4, y - 23], [x + 4, y - 23]], 4);
};
const spear = (B, x = 76, tip = '#6c6070') => { B.L(WOOD[1], [[x, 92], [x + 4, 40]], 4); B.P(tip, [[x + 1, 42], [x + 4, 28], [x + 8, 42]]); };
const paddle = (B, x = 74) => { B.L(WOOD[1], [[x, 92], [x + 3, 50]], 4); B.B(WOOD[2], [[x - 4, 50], [x + 3, 36], [x + 10, 50], [x + 3, 58]]); B.L(WOOD[0], [[x + 3, 38], [x + 3, 56]]); };
const sword = (B, x = 78) => { B.L(STEEL[1], [[x, 76], [x + 4, 34]], 6, 3); B.L(STEEL[2], [[x, 74], [x + 3.6, 38]], 2); B.L(BRASS[1], [[x - 8, 74], [x + 8, 78]], 5); B.L(LEATHER[1], [[x, 78], [x - 2, 90]], 5); B.O(BRASS[1], x - 2, 91, 3); };


// ---------------------------------------------------------------- more headwear
// the morion: an iron helmet with a high comb and a turned brim
const morion = hat(H => {
  H.B(STEEL[0], [[10, 28], [24, 20], [46, 17], [68, 20], [84, 28], [70, 31], [46, 26], [22, 31]]);
  H.B(STEEL[1], [[27, 24], [29, 12], [38, 6], [46, 4], [54, 6], [63, 12], [65, 24], [46, 20]]);
  H.B(STEEL[2], [[40, 8], [48, 6], [58, 11], [46, 12]]);
  H.B(STEEL[1], [[44, 2], [47, -1], [50, 2], [50, 12], [43, 12]]);
  H.L(STEEL[0], [[14, 27], [30, 22], [60, 22], [80, 27]], 2); H.O(BRASS[1], 30, 22, 1.6); H.O(BRASS[1], 62, 22, 1.6);
});
// a wide felt hat with a low crown, brim flopping
const sombrero = (c, band) => hat(H => {
  H.B(c[1], [[28, 24], [29, 12], [38, 7], [54, 7], [63, 12], [64, 24]]);
  H.B(c[2], [[42, 9], [54, 9], [60, 14], [48, 13]]);
  H.L(band, [[29, 19], [46, 16], [63, 19]], 4);
  H.B(c[1], [[4, 26], [16, 19], [45, 16], [74, 19], [88, 26], [72, 31], [45, 27], [18, 31]]);
  H.L(c[2], [[10, 25], [30, 19], [58, 18], [82, 23]], 2); H.L(c[0], [[12, 28], [45, 25], [78, 28]]);
});
// a square cap with three ridges
const biretta = hat(H => {
  H.B('#14101a', [[26, 25], [27, 12], [37, 6], [55, 6], [65, 12], [66, 25], [46, 21]]);
  for (const x of [38, 46, 54]) H.L('#34283c', [[x, 7], [x + (x - 46) * 0.3, 20]], 2);
  H.L('#1c1424', [[26, 23], [46, 18], [66, 23]], 3); H.O('#34283c', 46, 5, 3);
});
// a cap that carries a candle stub on its brow
const candleCap = (c, flame = true) => (H, h) => {
  H.B(c[1], [[25, 28], [26, 15], [36, 9], [56, 9], [66, 15], [67, 28], [46, 23]]);
  H.B(c[2], [[42, 11], [56, 11], [62, 17], [50, 15]]);
  H.L(c[0], [[25, 26], [46, 20], [67, 26]], 3);
  H.P('#f4ead0', [[40, 14], [46, 12], [46, 20], [40, 21]]); H.P('#c8b890', [[42, 12], [47, 11], [47, 16]]);
  H.L('#2a1224', [[44, 12], [44, 9]]);
  if (flame) { H.B('#ff9028', [[41, 9], [44, 1], [47, 9], [44, 11]]); H.B('#ffe060', [[43, 8], [44, 4], [45, 8]]); }
};
// a knitted sailor's cap
const knit = (c, stripe) => (H, h) => {
  H.B(c[1], [[24, 28], [25, 14], [34, 8], [46, 6], [58, 8], [67, 14], [68, 28], [46, 23]]);
  H.B(c[2], [[44, 8], [58, 9], [63, 15], [52, 13]]);
  H.L(stripe, [[25, 20], [46, 15], [67, 20]], 3); H.L(c[0], [[25, 25], [46, 20], [67, 25]], 3);
  H.O(stripe, 46, 6, 3);
};
const bandana = (col, dot) => (H, h) => {
  H.B(col, [[22, 30], [22, 17], [34, 9], [58, 9], [70, 17], [70, 30], [58, 25], [44, 23], [32, 26]]);
  for (const [x, y] of [[32, 15], [42, 12], [52, 13], [60, 17], [28, 22], [64, 24], [48, 18]]) H.D(dot, x, y, 2, 2);
  H.L(col, [[64, 24], [76, 32], [78, 42]], 4, 2);
};
const goldNose = H => { H.O(GOLD, 40, 49, 2.4); };
const mudDab = H => { H.L('#4c3020', [[50, 48], [58, 44]], 3, 1); H.D('#4c3020', 47, 54, 3, 2); };
// the Andean knitted cap with earflaps and a tassel
const chullo = (c, stripeCol) => hat(H => {
  H.B(c[1], [[24, 28], [25, 15], [34, 8], [46, 6], [58, 8], [67, 15], [68, 28], [46, 23]]);
  H.B(c[2], [[44, 8], [56, 9], [63, 15], [52, 13]]);
  H.L(stripeCol, [[25, 21], [46, 16], [67, 21]], 3); H.L(c[0], [[25, 25], [46, 20], [67, 25]], 2);
  H.B(c[1], [[22, 24], [28, 24], [29, 42], [24, 46], [21, 36]]); H.L(stripeCol, [[22, 36], [28, 36]], 2);
  H.B(c[1], [[62, 24], [68, 24], [70, 36], [66, 46], [62, 42]]); H.L(stripeCol, [[62, 36], [69, 36]], 2);
  H.O(stripeCol, 46, 6, 3);
});

// ---------------------------------------------------------------- the cast
// ---- townsfolk items
const sombreroFolk = (c, band = '#8c2838') => hat(H => {
  H.B(c[1], [[28, 24], [30, 10], [39, 4], [52, 4], [61, 10], [63, 24]]);
  H.L(band, [[29, 19], [45, 16], [62, 19]], 4);
  H.B(c[1], [[9, 27], [22, 20], [45, 18], [69, 20], [82, 27], [66, 29], [45, 25], [24, 29]]);
  H.L(c[2], [[16, 25], [30, 21], [52, 20], [74, 24]], 2);
  H.L(c[0], [[16, 28], [30, 26], [45, 23], [62, 25], [76, 28]]);
});
const unkuFolk = (t, band) => B => { tunic(B, t); B.L(band, [[18, 84], [46, 90], [74, 82]], 7); for (let x = 24; x < 70; x += 8) B.P(t[0], [[x, 85], [x + 4, 84], [x + 4, 89], [x, 90]]); B.L(band, [[34, 66], [46, 76], [58, 66]], 3); };
const wrap = (t, trim, knot = [56, 4]) => hat(H => {
  H.B(t[0], [[21, 29], [19, 16], [29, 6], [46, 2], [63, 6], [72, 17], [70, 31], [58, 25], [44, 23], [30, 25]]);
  H.B(t[1], [[27, 9], [46, 3], [63, 7], [71, 17], [66, 26], [56, 20], [40, 16]]);
  H.O(t[1], knot[0], knot[1] + 2, 9, 5.5); H.O(t[2], knot[0] + 2, knot[1], 5, 2.6);
  H.L(t[0], [[knot[0] - 6, knot[1] + 5], [knot[0] + 6, knot[1] + 1]], 2);
  H.L(t[0], [[22, 21], [38, 12], [58, 13], [68, 23]]);
  H.L(trim, [[21, 27], [32, 21], [46, 20], [60, 23], [70, 29]], 3);
});
const lliclla = (t, sh, pin = BRASS[2]) => B => {
  tunic(B, t);
  B.B(sh[0], [[8, 92], [13, 74], [30, 66], [42, 70], [38, 92]]); B.B(sh[0], [[84, 92], [78, 74], [62, 66], [50, 70], [54, 92]]);
  B.B(sh[1], [[14, 92], [18, 76], [31, 68], [38, 72], [33, 92]]); B.B(sh[1], [[78, 92], [74, 76], [61, 68], [54, 72], [57, 92]]);
  B.L(pin, [[40, 70], [46, 82]], 2); B.O(pin, 40, 70, 3.2); B.O(sh[2], 40, 70, 1.4);
  B.L(t[0], [[22, 88], [70, 88]], 2);
};
const tallHat = (c, band = '#f4ead0') => hat(H => {
  H.B(c[1], [[30, 24], [33, 2], [57, 1], [61, 24]]); H.B(c[2], [[36, 4], [46, 3], [52, 12], [40, 10]]);
  H.L(band, [[31, 19], [46, 17], [60, 19]], 4); H.B(c[0], [[14, 27], [30, 21], [60, 21], [78, 27], [60, 29], [44, 27], [28, 30]]);
});
const strap = (B, col) => { B.L(col, [[20, 68], [66, 92]], 5); B.L(col, [[68, 68], [30, 92]], 4); };
const ruff = (B, col = '#fffaf0') => { for (let i = 0; i < 9; i++) B.O(col, 24 + i * 5.5, 70 + (i % 2) * 2, 3.8, 3.2); };

export default {
  // ------------------------------------------------------------ the Portuguese harbor
  'Prince Henry the Navigator': {
    skin: 'light', jaw: 'wide', nose: 'straight', hair: BROWN, beard: 'jaw', thick: true, lidded: true, iris: '#2c5080',
    body: B => { furred(['#14101a', '#2c2430', '#483c54'], ['#4c3c30', '#7c6850', '#a89478'])(B); B.L(GOLD, [[34, 68], [45, 78], [56, 68]], 2); B.O('#c8262c', 45, 80, 3); },
    hat: under(chaperon(['#0c0814', '#1c1424', '#342844'])),
    item: lift(4, B => { compass(B, 70, 80); hand(B, 60, 90, LIGHT); }),
    moods: {
      "She is ready, and so is h": 'happy',
      "Sail south. And keep goin": 'happy',
      "You saw 1498? Then my cap": 'surprised',
      "I will not live to see it": 'sad',
      "Take whichever pier you l": 'happy'
    }
  },
  'Shipwright': {
    skin: 'tan', jaw: 'wide', nose: 'broad', hair: BROWN, beard: 'jaw', thick: true,
    body: B => { plain(['#4c4034', '#7c6c58', '#a8947c'], '#c8b8a8')(B); apron(B, '#5a3a22'); },
    hat: under(hat(H => {
      H.B('#e8dcc0', [[22, 30], [22, 16], [34, 8], [58, 8], [70, 16], [70, 30], [58, 25], [44, 23], [32, 26]]);
      H.B('#fffaf0', [[40, 10], [56, 10], [64, 16], [50, 14]]);
      H.L('#b8a888', [[24, 24], [46, 18], [68, 24]], 2); H.B('#e8dcc0', [[64, 22], [76, 28], [76, 38], [68, 32]]);
    })),
    item: lift(0, B => { B.L(WOOD[1], [[70, 92], [76, 60]], 4); B.P('#8c88a4', [[68, 56], [88, 52], [88, 62], [72, 66]]); hand(B, 72, 86, TANH); }),
    moods: {
      "For the Atlantic we build": 'angry',
      "Round hull, deep keel. Sh": 'happy'
    }
  },
  'Sailmaker': {
    skin: 'tan', jaw: 'narrow', nose: 'long', hair: BLACK, moustache: true, lidded: true,
    body: B => { plain(['#8a7c6c', '#d8ccb0', '#f4ead0'], '#8c6840')(B); apron(B, '#b8a888'); },
    hat: under(hat(H => {   // a canvas cap sewn by its owner
      H.B('#d8ccb0', [[25, 28], [26, 14], [36, 8], [56, 8], [66, 14], [67, 28], [46, 23]]);
      H.B('#f4ead0', [[42, 10], [56, 10], [62, 16], [50, 14]]);
      H.L('#8c6840', [[26, 22], [46, 17], [66, 22]], 2); H.L('#8c6840', [[27, 26], [46, 21], [66, 26]], 1);
    })),
    item: lift(2, B => {   // a bolt of canvas and a sailmaker's needle
      B.B('#e8dcc0', [[54, 74], [86, 66], [88, 90], [56, 94]]); B.L('#c8b890', [[56, 80], [86, 74]]); B.L('#c8b890', [[56, 86], [86, 80]]);
      B.L(STEEL[2], [[50, 70], [64, 58]], 2); B.O('#2a1224', 50, 70, 1.4); hand(B, 56, 90, TANH);
    }),
    moods: {
      "Watch the wind. The sails": 'happy'
    }
  },
  'Chartmaker': {
    skin: 'light', jaw: 'narrow', nose: 'small', hair: BROWN, glasses: '#6c4420', eyeW: 8, iris: '#2c5080',
    body: B => { gown(['#1c3c5c', '#2c5c8c', '#4c80b4'], '#c8b8a8')(B); },
    hat: (H, h) => { sleek(H, h); beret(['#14181c', '#2c3040', '#4c5468'])(H, h); },
    item: lift(2, B => { scroll(B, 52, 70, '#2f7d6d'); B.L('#2a1224', [[76, 66], [86, 62]], 2); hand(B, 58, 88, LIGHT); }),
    moods: {
      "Carry them carefully to t": 'worried',
      "Every voyage brings back ": 'happy',
      "Some sailors still fear t": 'angry'
    }
  },
  'Gunsmith': {
    skin: 'brown', jaw: 'wide', nose: 'broad', hair: BLACK, stubble: true, thick: true,
    body: B => { tunic(B, ['#3c3c48', '#5c5c70', '#80809a']); apron(B, '#382014'); B.L('#c8a064', [[24, 70], [60, 92]], 3); },
    hat: (H, h) => { short(H, h); knit(['#382014', '#5a3a22', '#7c5434'], '#8c88a4')(H, h); H.D('#2a2430', 52, 49, 3, 2); H.D('#2a2430', 36, 53, 2, 2); },
    item: lift(0, B => {   // a short matchlock gun
      B.L(WOOD[1], [[56, 82], [88, 70]], 7); B.L(STEEL[0], [[60, 76], [90, 66]], 4); B.L(STEEL[2], [[62, 75], [88, 67]], 1);
      B.O(BRASS[1], 66, 82, 3); hand(B, 62, 86, BRWN);
    }),
    moods: {
      "Our guns are not very acc": 'happy',
      "With guns on her decks, n": 'happy'
    }
  },
  'Quartermaster': {
    skin: 'rosy', jaw: 'round', nose: 'straight', hair: GINGER, moustache: 'big', thick: true,
    body: B => { doublet(['#3c1424', '#6c2038', '#94384c'])(B); B.L(LEATHER[1], [[22, 70], [66, 92]], 5); B.O(BRASS[1], 50, 84, 3); B.L(BRASS[1], [[50, 84], [52, 92]], 2); },
    hat: under(knit(['#5c1420', '#8c2030', '#b43c48'], '#f4ead0')),
    item: lift(4, B => { book(B, ['#3c2418', '#6c4428'], 58, 70); hand(B, 62, 90, ROSY); }),
    moods: {
      "Everything is aboard. Now": 'happy',
      "A fine ship. Fine as any ": 'happy'
    }
  },
  'Boatswain': {
    skin: 'tan', jaw: 'square', nose: 'hooked', hair: BLACK, thick: true, moustache: 'big', earring: GOLD,
    body: B => { plain(['#3c4048', '#5c6470', '#8890a0'], '#f1ece0')(B); B.L(GOLD, [[34, 68], [44, 80], [48, 84]], 2); B.O(GOLD, 49, 85, 3.2); },
    hat: under(bandana('#c8262c', '#fffaf0')),
    moods: {
      "But mind this. Some exped": 'worried',
      "Three bachelors signed on": 'happy',
      "Still short. Try the sail": 'angry',
      "Crew is ready. Now we wai": 'happy'
    }
  },
  'Young Sailor': {
    skin: 'rosy', jaw: 'round', nose: 'small', hair: FAIR, eyeW: 11,
    body: B => { tunic(B, ['#8a7c6c', '#f1ece0', '#fffaf0']); for (let y = 74; y < 92; y += 6) B.L('#c8262c', [[16, y], [76, y + 1]], 2); },
    hat: (H, h) => { curls(H, h); H.L('#3f6fa8', [[24, 29], [44, 22], [67, 28]], 3); },
    moods: {
      "A berth on the prince's c": 'happy',
      "See you aboard.": 'happy',
      "I want to see what lies p": 'happy'
    }
  },
  'Deckhand': {
    skin: 'deep', jaw: 'wide', nose: 'broad', hair: BLACK, bald: true, thick: true, earring: GOLD,
    body: B => { tunic(B, ['#4c3c30', '#8c6c4c', '#b8946c']); B.L('#e8dcc0', [[20, 86], [70, 90]], 4); },
    hat: bandana('#2c58a8', '#fffaf0'),
    moods: {
      "Months at sea, maybe year": 'happy',
      "I will be the first one u": 'happy'
    }
  },
  'Married Sailor': {
    skin: 'tan', jaw: 'soft', nose: 'small', hair: BROWN, stubble: true,
    body: B => { plain(['#28365c', '#3f5c8c', '#6080b4'], '#e8dcc0')(B); },
    hat: under(knit(['#28365c', '#3f5c8c', '#6080b4'], '#f4ead0')),
    item: lift(0, B => { B.P('#f1ece0', [[60, 72], [84, 68], [86, 88], [62, 92]]); B.L('#2a1224', [[66, 78], [80, 75]]); B.L('#2a1224', [[66, 83], [80, 80]]); B.O('#c8262c', 72, 90, 3); hand(B, 58, 86, TANH); }),
    moods: {
      "Sail for a year or more? ": 'worried',
      "No. I would miss them too": 'sad',
      "My family needs me here.": 'sad'
    }
  },
  'Fisherman': {
    skin: 'brown', jaw: 'gaunt', nose: 'long', hair: SALT, stubble: true, lidded: true,
    body: B => { tunic(B, ['#3c4c38', '#5c7450', '#7c9c6c']); B.L('#e8dcc0', [[24, 70], [32, 92]], 4); },
    hat: under(hat(H => {   // a tarred hat with the brim turned down behind
      H.B('#2c2418', [[26, 26], [27, 12], [38, 6], [56, 6], [65, 12], [66, 26], [46, 22]]);
      H.B('#4c4030', [[42, 8], [56, 8], [62, 14], [50, 13]]);
      H.B('#2c2418', [[12, 28], [26, 22], [46, 20], [66, 22], [80, 30], [66, 32], [46, 28], [26, 31]]);
      H.L('#6c5c44', [[16, 28], [32, 24], [60, 24], [76, 29]], 2);
    })),
    item: lift(0, B => { B.B('#c8b890', [[54, 66], [70, 58], [88, 68], [86, 90], [68, 92], [56, 84]]); for (let i = 0; i < 4; i++) { B.L('#8c7850', [[56 + i * 8, 62 + i], [58 + i * 7, 90]]); B.L('#8c7850', [[54, 70 + i * 6], [88, 70 + i * 6]]); } hand(B, 56, 86, BRWN); }),
    moods: {
      "I just married last sprin": 'sad',
      "Better you ask someone wi": 'sad',
      "Good luck out there.": 'happy'
    }
  },
  'Nervous Bachelor': {
    skin: 'rosy', jaw: 'narrow', nose: 'long', hair: GINGER, eyeW: 11,
    body: B => { plain(['#6c5440', '#a88860', '#cca878'], '#e8dcc0')(B); },
    hat: (H, h) => { shaggy(H, h); H.L('#8c6840', [[25, 28], [44, 22], [66, 27]], 2); },
    moods: {
      "Me? Sail out where you ca": 'surprised',
      "Unless... you seem to kno": 'worried',
      "You really do know your b": 'happy',
      "Hmm. I will stay on dry l": 'worried',
      "No edge of the world. You": 'worried',
      "Some say the ocean ends i": 'worried'
    }
  },
  'Venetian Galley Captain': {
    skin: 'rosy', jaw: 'long', nose: 'long', hair: BLACK, beard: 'jaw', moustache: true, lidded: true, iris: '#3c6c4c',
    body: B => { gown(SCARLET, '#fffaf0')(B); B.L(GOLD, [[22, 78], [46, 84], [70, 78]], 3); B.O(GOLD, 46, 84, 3); },
    hat: under(beret(['#8c1420', '#c8262c', '#e85850'], '#fffaf0')),
    item: B => sword(B, 80),
    moods: {
      "Genoa and Venice have the": 'angry',
      "If your caravels reach th": 'angry'
    }
  },
  'Old Sailor': {
    skin: 'tan', jaw: 'gaunt', nose: 'hooked', hair: WHITE, beard: 'full', moustache: true, old: true, lidded: true, earring: GOLD,
    body: B => { tunic(B, ['#3c3c48', '#5c5c70', '#80809a']); B.L('#c8a064', [[22, 70], [66, 92]], 4); },
    hat: under(bandana('#2c58a8', '#f1ece0')),
    item: lift(0, B => { B.L(WOOD[0], [[56, 70], [64, 66], [72, 70]], 3); B.O('#4c3020', 72, 70, 4.4, 5); B.L('#6c6070', [[72, 66], [74, 58]], 2, 1); hand(B, 60, 84, TANH); }),
    moods: {
      "Since 1434 we push farthe": 'happy',
      "We came back with slaves,": 'sad'
    }
  },
  'Tired Sailor': {
    skin: 'brown', jaw: 'round', nose: 'broad', hair: BLACK, stubble: true, lidded: true, rimOk: true,
    body: B => { tunic(B, ['#5c5448', '#8c8472', '#b4ac98']); B.L('#c8a064', [[24, 72], [36, 92]], 4); },
    hat: (H, h) => { shaggy(H, h); bags(H, '#6c3430'); },
    moods: {
      "Scurvy on the last voyage": 'sad',
      "One man said he was tired": 'sad',
      "Bring lemons if you have ": 'sad'
    }
  },
  'Vasco da Gama': {
    skin: 'light', jaw: 'square', nose: 'hooked', hair: BLACK, beard: 'long', moustache: 'big', thick: true,
    body: B => { doublet(['#4c1018', '#8c1c28', '#b0303c'])(B); B.L(GOLD, [[26, 72], [38, 84], [52, 84], [66, 72]], 2); },
    hat: under((H, h) => { sleek(H, h); beret(['#0c0814', '#1c1424', '#342844'], null)(H, h); H.fit(1.14, 1.5).O(GOLD, 62, 20, 3); }),
    item: lift(2, B => { scroll(B, 52, 70, GOLD); hand(B, 58, 88, LIGHT); }),
    moods: {
      "Vasco da Gama. After Colu": 'happy',
      "We thought the Hindu temp": 'worried',
      "Some gold saved us. We ca": 'happy',
      "Every year now a Portugue": 'happy'
    }
  },

  // ------------------------------------------------------------ Hispaniola
  'Christopher Columbus': {
    skin: 'light', jaw: 'long', nose: 'hooked', hair: GINGER, iris: '#2c5080', thick: true,
    body: B => { doublet(['#3c1424', '#6c2038', '#94384c'])(B); B.L(GOLD, [[24, 82], [46, 88], [70, 80]], 3); },
    hat: (H, h) => { sleek(H, h); H.L(h[2], [[60, 36], [67, 48]], 2); },
    item: lift(2, B => { scroll(B, 52, 70, '#c8262c'); hand(B, 58, 88, ROSY); }),
    moods: {
      "Christopher Columbus, a c": 'happy',
      "The earth is round, so we": 'happy',
      "And Espanola is a wonder!": 'happy',
      "You doubt me? Test me on ": 'angry',
      "Well answered. Take this ": 'happy',
      "Not quite. Come back when": 'worried'
    }
  },
  'Dockmaster': {
    skin: 'brown', jaw: 'square', nose: 'broad', hair: BROWN, stubble: true, thick: true,
    body: B => { tunic(B, ['#4c4034', '#7c6c58', '#a8947c']); B.L(LEATHER[1], [[22, 70], [66, 92]], 5); },
    hat: under(straw),
    item: lift(4, B => { book(B, ['#3c2418', '#6c4428'], 56, 70); hand(B, 60, 90, BRWN); }),
    moods: {
      "Every crate on the right ": 'happy',
      "Busy, busy. The admiral w": 'happy',
      "Corn goes out, horses com": 'happy'
    }
  },
  'Islander': {
    skin: 'brown', jaw: 'round', nose: 'broad', hair: BLACK, eyeW: 11,
    body: B => { kapa(['#e8dcc0', '#f8f0dc', '#fffaf0'], '#c8262c')(B); B.O(GOLD, 46, 78, 5); B.O('#fff0a0', 46, 78, 2.4); },
    hat: (H, h) => { neat(H, h); H.B(h[1], [[27, 24], [44, 21], [64, 24], [64, 28], [44, 25], [27, 29]]); H.L('#c8262c', [[25, 29], [44, 22], [66, 28]], 4); for (const [x, y, dx, dy, c] of [[34, 22, -5, -12, ['#2f9aa0', '#58c8c0']], [44, 20, 0, -15, ['#c8262c', '#e85850']], [55, 22, 5, -12, ['#2f9aa0', '#58c8c0']]]) { H.L(c[0], [[x, y], [x + dx, y + dy]], 5, 2); H.L(c[1], [[x, y], [x + dx * 0.9, y + dy * 0.9]], 3, 1); } },
    moods: {
      "Since the ships came, a s": 'sad',
      "Our people never met thes": 'sad',
      "More than half of the peo": 'sad',
      "The newcomers did not mea": 'sad'
    }
  },
  'Spanish Shepherd': {
    skin: 'tan', jaw: 'gaunt', nose: 'long', hair: BLACK, stubble: true, lidded: true,
    body: B => { furred(['#5c4a30', '#8c7448', '#b89c68'], ['#e8dcc0', '#f4ead0', '#fffaf0'])(B); },
    hat: under(hat(H => {   // a round felt cap with a turned brim
      H.B('#3c2c20', [[25, 28], [26, 12], [36, 6], [56, 6], [66, 12], [67, 28], [46, 23]]);
      H.B('#5c4430', [[42, 8], [56, 8], [62, 14], [50, 13]]);
      H.L('#2a1c14', [[25, 26], [46, 20], [67, 26]], 4);
    })),
    item: lift(0, B => { B.L(WOOD[1], [[72, 92], [76, 48]], 4); B.L(WOOD[1], [[76, 48], [84, 42], [88, 50]], 4); hand(B, 73, 84, TANH); }),
    moods: {
      "My sheep crop the grass r": 'worried',
      "Rain washes the bare soil": 'sad',
      "More sheep every year. Le": 'sad'
    }
  },
  'Settler Cook': {
    skin: 'rosy', jaw: 'wide', nose: 'broad', hair: BROWN, moustache: 'big', thick: true,
    body: B => { plain(['#8c6840', '#c8a470', '#e8cc98'], '#f1ece0')(B); apron(B, '#f1ece0'); },
    hat: under(hat(H => {   // a floppy white cook's cap
      H.B('#f1ece0', [[24, 28], [22, 14], [34, 4], [58, 4], [70, 14], [68, 28], [46, 23]]);
      H.B('#fffaf0', [[40, 6], [58, 6], [64, 14], [48, 12]]);
      H.L('#b8a8a8', [[25, 25], [46, 20], [67, 25]], 3);
    })),
    item: lift(4, B => {   // a pot of corn porridge with a ladle
      B.B('#2a2430', [[54, 78], [88, 78], [84, 92], [58, 92]]); B.O('#4c4458', 71, 78, 17, 3.4); B.O('#e8c050', 71, 78, 14, 2.4);
      B.L(WOOD[1], [[60, 66], [76, 78]], 3); B.O(WOOD[2], 60, 66, 3.4); hand(B, 56, 92, ROSY);
    }),
    moods: {
      "Corn porridge. Try it. Be": 'happy'
    }
  },
  "Ship's Boy": {
    skin: 'tan', jaw: 'round', nose: 'small', hair: BROWN, child: true, eyeW: 11,
    body: B => { tunic(B, ['#8a7c6c', '#e8e0d0', '#fffaf0']); B.L('#3f6fa8', [[16, 80], [76, 82]], 2); B.L('#3f6fa8', [[16, 88], [76, 89]], 2); },
    hat: knit(['#28486c', '#3f6fa8', '#6090c8'], '#f4ead0'),
    item: lift(0, B => { B.B('#8a5434', [[54, 76], [76, 76], [74, 92], [56, 92]]); B.L('#4c2c18', [[54, 82], [76, 82]], 2); B.L('#4c2c18', [[54, 88], [75, 88]], 2); B.L('#6c6070', [[54, 76], [65, 66], [76, 76]], 2); }),
    moods: {
      "One day I will sail my ow": 'happy'
    }
  },
  'Missionary': {
    skin: 'light', jaw: 'soft', nose: 'straight', hair: BROWN, lidded: true, iris: '#3c2418',
    body: B => { habit(['#e8e0d0', '#f4eee4', '#fffaf0'])(B); B.B('#14101a', [[8, 92], [14, 74], [32, 66], [46, 70], [60, 66], [78, 74], [84, 92], [66, 86], [46, 90], [26, 86]]); B.L('#4c4458', [[16, 86], [76, 86]], 1); },
    hat: tonsure,
    item: lift(0, B => { B.L(WOOD[0], [[72, 92], [72, 52]], 5); B.L(WOOD[0], [[62, 62], [82, 62]], 5); B.L(WOOD[2], [[72, 90], [72, 54]]); hand(B, 72, 86, LIGHT); }),
    moods: {
      "The admiral's letter prom": 'worried'
    }
  },
  'Francisco Pizarro': {
    skin: 'light', jaw: 'gaunt', nose: 'hooked', hair: SALT, beard: 'goatee', moustache: true, lidded: true, old: true, thick: true,
    body: B => { doublet(['#14101a', '#2c2430', '#483c54'])(B); B.L(GOLD, [[22, 78], [46, 86], [70, 76]], 3); },
    hat: under(morion),
    item: B => sword(B, 80),
    moods: {
      "Balboa started the first ": 'happy',
      "Go and see for yourself. ": 'happy',
      "Sharp. Here, take this. I": 'happy',
      "Think it over and ask me ": 'angry',
      "Gold. That is why we came": 'happy'
    }
  },

  // ------------------------------------------------------------ Potosi
  'Mine Overseer': {
    skin: 'rosy', jaw: 'square', nose: 'straight', hair: BLACK, moustache: 'big', beard: 'goatee', thick: true,
    body: B => { doublet(['#3c3424', '#6c5c38', '#94804c'])(B); B.L('#14101a', [[18, 86], [74, 86]], 3); },
    hat: under(sombrero(['#2c2230', '#4c3c54', '#6c5a7c'], '#c8262c')),
    item: lift(0, B => { B.L(LEATHER[1], [[74, 92], [86, 70], [80, 56], [88, 46]], 3); hand(B, 75, 86, ROSY); }),
    moods: {
      "This is the silver mountai": 'happy',
      "We need every pair of han": 'angry',
      "Good loads. Take them to ": 'happy',
      "5 loads, I said. The mine": 'angry',
      "The mountain never stops ": 'happy'
    }
  },
  'Mita Worker': {
    skin: 'tan', jaw: 'long', nose: 'small', hair: BLACK, eyeW: 11, lidded: true,
    body: B => { tunic(B, ['#4c3c30', '#7c6450', '#a08868']); B.L('#8c5434', [[20, 84], [70, 88]], 3); for (const [x, y] of [[28, 78], [60, 80]]) B.O('#3c2c20', x, y, 3.4, 2); },
    hat: chullo(['#6c3418', '#a85824', '#d08438'], '#e8dcc0'),
    moods: {
      "My village had to send me": 'sad',
      "The Spanish brought it ba": 'sad',
      "When my stint ends I go h": 'sad'
    }
  },
  'Miner': {
    skin: 'deep', jaw: 'square', nose: 'broad', hair: BLACK, stubble: true, thick: true,
    body: B => { tunic(B, ['#4c3c30', '#7c6450', '#a08868']); for (const [x, y] of [[26, 80], [60, 86], [40, 90]]) B.O('#3c2c20', x, y, 4, 2.6); },
    hat: (H, h) => { short(H, h); candleCap(['#2c2418', '#4c4030', '#6c5c44'])(H, h); mudDab(H); },
    item: lift(0, B => { B.L(WOOD[1], [[76, 92], [82, 56]], 4); B.P('#8c88a4', [[74, 52], [92, 48], [90, 58], [76, 62]]); hand(B, 78, 86, DEEP); }),
    moods: {
      "Dark, deep and dangerous.": 'worried',
      "The ore is in the dead en": 'worried',
      "Keep that torch burning. ": 'worried'
    }
  },
  'Village Elder': {
    skin: 'brown', jaw: 'gaunt', nose: 'hooked', hair: GREY, old: true, lidded: true,
    body: B => { tunic(B, ['#5c4a24', '#8c7438', '#b89c58']); shawl(B, ['#7c1c40', '#b83458', '#e0607c']); B.L('#f4d03f', [[36, 66], [46, 76], [56, 66]], 3); },
    back: (H, h) => H.B(h[1], [[22, 30], [44, 8], [68, 16], [74, 42], [76, 66], [66, 72], [60, 54], [26, 54]]),
    hat: (H, h) => { sleek(H, h); H.L('#c8262c', [[25, 28], [44, 22], [66, 27]], 3); H.L('#f4d03f', [[26, 31], [44, 25], [64, 30]], 2); },
    item: B => staff(B, 76, (b, x, y) => { b.O(BRASS[1], x, y, 4, 5); }),
    moods: {
      "The Inca once called on o": 'sad',
      "Every year the mountain a": 'sad'
    }
  },
  'Royal Assayer': {
    skin: 'light', jaw: 'narrow', nose: 'long', hair: BLACK, beard: 'goatee', moustache: true, glasses: '#2a1c14', eyeW: 8, lidded: true,
    body: B => { gown(BLACKCLOTH, '#c8b8a8')(B); B.B('#f1ece0', [[30, 66], [38, 62], [46, 66], [54, 62], [62, 66], [54, 72], [46, 69], [38, 72]]); },
    hat: (H, h) => { sleek(H, h); beret(['#0c0814', '#1c1824', '#342c44'])(H, h); },
    item: lift(6, B => {   // a brass balance and a bar of silver
      B.L(BRASS[1], [[72, 92], [72, 66]], 4); B.L(BRASS[1], [[58, 72], [88, 66]], 3); B.O(BRASS[2], 72, 66, 3);
      for (const [x, y, d] of [[59, 72, 84], [87, 67, 78]]) { B.L(BRASS[0], [[x, y], [x - 5, d]]); B.L(BRASS[0], [[x, y], [x + 5, d]]); B.B(BRASS[1], [[x - 7, d], [x + 7, d], [x + 4, d + 5], [x - 4, d + 5]]); }
      B.P('#e4e4f4', [[80, 77], [92, 75], [91, 79], [79, 81]]); hand(B, 72, 88, LIGHT);
    }),
    moods: {
      "Five loads. I melt them d": 'happy',
      "Here is your share. Oh, a": 'happy',
      "Silver is the world's mon": 'happy'
    }
  },
  'Worried Mother': {
    skin: 'brown', jaw: 'round', nose: 'broad', hair: BLACK, female: true, eyeW: 11,
    body: B => { tunic(B, ['#28407c', '#3f6fa8', '#6090c8']); B.B('#7c1c40', [[8, 92], [14, 74], [32, 66], [46, 70], [60, 66], [78, 74], [84, 92], [66, 84], [46, 88], [26, 84]]); B.L('#f4d03f', [[18, 86], [72, 86]], 2); B.O(GOLD, 46, 72, 3); },
    back: fall,
    hat: (H, h) => { neat(H, h); H.L(h[1], [[27, 28], [24, 44], [28, 62]], 6, 3); H.L('#f4d03f', [[26, 28], [44, 21], [66, 27]], 3); H.L('#c8262c', [[27, 31], [44, 25], [64, 30]], 2); },
    item: lift(2, B => { B.B('#c8a064', [[56, 74], [78, 72], [84, 90], [60, 94]]); B.L('#7c1c40', [[58, 80], [80, 78]], 3); B.O('#d8a070', 70, 74, 7, 5); hand(B, 56, 90, BRWN); }),
    moods: {
      "My son went into the moun": 'sad',
      "People back in Spain wear": 'angry',
      "Bring my son back up into": 'sad'
    }
  },
  'Spanish Soldier': {
    skin: 'tan', jaw: 'square', nose: 'straight', hair: BLACK, moustache: true, stubble: true,
    body: B => { armour(['#3c4054', '#7c809c', '#c0c4dc'])(B); B.L('#c8262c', [[16, 80], [74, 80]], 3); },
    hat: under(morion),
    item: B => { B.L(WOOD[1], [[80, 92], [78, 28]], 4); B.L(STEEL[0], [[78, 30], [78, 16]], 4); B.P(STEEL[2], [[75, 24], [78, 14], [81, 24]]); },
    moods: {
      "This silver pays for the ": 'happy',
      "They say Spain will not k": 'worried'
    }
  },
  'Silver Carrier': {
    skin: 'brown', jaw: 'wide', nose: 'broad', hair: BLACK, moustache: true, thick: true,
    body: B => { tunic(B, ['#7c1c40', '#b83458', '#e0607c']); B.P('#2c2418', [[34, 66], [56, 66], [46, 92]]); B.L('#f4d03f', [[18, 86], [74, 86]], 3); for (const x of [26, 40, 52, 66]) B.L('#28407c', [[x, 74], [x + 2, 90]], 2); },
    hat: under(sombrero(['#6c5018', '#c89c28', '#f4d03f'], '#7c1c40')),
    item: lift(2, B => { B.P('#b8bcd0', [[52, 82], [86, 76], [88, 86], [54, 92]]); B.P('#eceef8', [[52, 82], [86, 76], [86, 78], [52, 84]]); B.L('#6c708c', [[56, 88], [84, 84]]); B.L('#8c5434', [[50, 94], [90, 88]], 2); hand(B, 56, 90, BRWN); }),
    moods: {
      "My mules carry the bars d": 'happy',
      "But plenty goes across th": 'happy',
      "Once you have your bars, ": 'happy',
      "Silver greases every whee": 'happy'
    }
  },
  'Old Miner': {
    skin: 'deep', jaw: 'long', nose: 'long', hair: WHITE, old: true, lidded: true, stubble: true,
    body: B => { tunic(B, ['#5c5448', '#8c8472', '#b4ac98']); for (const [x, y] of [[28, 80], [62, 84]]) B.O('#3c2c20', x, y, 4, 2.6); },
    hat: (H, h) => { sleek(H, h); candleCap(['#4c4038', '#6c5c50', '#8c7c6c'], false)(H, h); },
    item: lift(0, B => { B.L(WOOD[1], [[72, 92], [78, 50]], 4); hand(B, 74, 84, DEEP); B.L('#c8b890', [[56, 94], [90, 90]], 3); }),
    moods: {
      "Twenty years in this moun": 'sad',
      "Up top they count the sil": 'sad'
    }
  },

  // ------------------------------------------------------------ Macao
  'Portuguese Captain': {
    skin: 'tan', jaw: 'square', nose: 'long', hair: BROWN, beard: 'jaw', moustache: 'big', thick: true,
    body: B => { armour(['#5c1828', '#8c2838', '#b84450'])(B); },
    hat: under(sombrero(['#14101a', '#2c2430', '#483c54'], '#f4ead0')),
    item: B => sword(B, 80),
    moods: {
      "Welcome to Macao. Portuga": 'happy',
      "The Ming government is to": 'worried'
    }
  },
  'Ming Official': {
    skin: 'light', jaw: 'long', nose: 'long', hair: BLACK, beard: 'wisp', moustache: true, lidded: true,
    body: official(['#1c3c5c', '#2c5c8c', '#4c80b4'], '#f4d03f'),
    hat: under(gauze('#14181c')),
    item: lift(0, B => { B.P(PAPER[1], [[58, 66], [82, 64], [84, 88], [60, 90]]); B.L('#2a1224', [[64, 72], [78, 71]]); B.L('#2a1224', [[64, 78], [78, 77]]); B.O('#c8262c', 72, 84, 3); hand(B, 62, 88, LIGHT); }),
    moods: {
      "The Emperor has no need t": 'happy',
      "We copied a few of their ": 'happy'
    }
  },
  'Farmer': {
    skin: 'tan', jaw: 'round', nose: 'broad', hair: BLACK, stubble: true, old: true,
    body: B => { plain(['#4c5424', '#788038', '#9ca850'], '#c8a064')(B); },
    hat: under(dou),
    item: lift(0, B => { for (const [x, y, dx] of [[60, 56, -3], [68, 50, 0], [77, 52, 3], [84, 58, 5]]) { B.L('#c8a040', [[73, 92], [x, y]], 3, 2); B.O('#f4d860', x + dx * 0.3, y - 2, 2.4, 4); } hand(B, 72, 86, TANH); }),
    moods: {
      "Tax day comes, and they w": 'angry',
      "The rich get richer with ": 'angry',
      "Merchants want silver eve": 'sad'
    }
  },
  'Porcelain Merchant': {
    skin: 'light', jaw: 'round', nose: 'small', hair: BLACK, moustache: true,
    body: B => { wrapRobe(['#1c4c44', '#2f7d6d', '#48a48c'])(B); B.L(GOLD, [[30, 74], [46, 84], [62, 74]], 2); },
    hat: under(skull(['#14101a', '#2c2438', '#4c405c'], '#c8a438')),
    item: lift(8, B => {   // a blue and white vase
      B.B('#f4f8ff', [[68, 62], [80, 62], [77, 68], [86, 77], [84, 88], [74, 92], [64, 88], [62, 77], [71, 68]]);
      B.L('#2c58a8', [[65, 79], [74, 82], [84, 79]], 2); B.L('#2c58a8', [[66, 86], [83, 86]]); B.L('#2c58a8', [[68, 72], [73, 70], [78, 72]]);
      B.D('#ffffff', 68, 75, 2, 3); hand(B, 74, 90, LIGHT);
    }),
    moods: {
      "Fine porcelain! The Europ": 'happy',
      "Silver bars from Potosi! ": 'happy',
      "Another try? The orders w": 'worried',
      "Every order right! The bu": 'happy',
      "China earns big profits f": 'happy'
    }
  },
  'Jesuit Priest': {
    skin: 'light', jaw: 'long', nose: 'long', hair: BROWN, beard: 'jaw', moustache: true, lidded: true, iris: '#2c5080',
    body: B => { habit(['#14101a', '#2a2234', '#453a54'])(B); B.L('#fffaf0', [[36, 66], [46, 72], [56, 66]], 3); B.L(GOLD, [[46, 78], [46, 90]], 1); },
    hat: under(biretta),
    item: lift(2, B => { book(B, ['#14101a', '#2a2234'], 58, 70); B.L(GOLD, [[64, 78], [76, 76]], 2); hand(B, 62, 90, LIGHT); }),
    moods: {
      "My friends in Europe laug": 'worried'
    }
  },
  'Dutch Company Agent': {
    skin: 'rosy', jaw: 'long', nose: 'long', hair: FAIR, moustache: true, beard: 'goatee', iris: '#2c5080', thick: true,
    body: B => { doublet(['#14101a', '#24201c', '#40342c'])(B); B.L('#e8701c', [[20, 70], [66, 92]], 5); B.B('#f1ece0', [[26, 66], [36, 62], [46, 67], [56, 62], [66, 66], [56, 73], [46, 70], [36, 73]]); },
    hat: (H, h) => { sleek(H, h); hat(H => { H.B('#1c1424', [[29, 24], [32, 3], [56, 2], [60, 24]]); H.P('#e8701c', [[30, 17], [59, 17], [60, 22], [29, 22]]); H.B('#2c2038', [[14, 27], [30, 21], [58, 21], [76, 27], [58, 29], [44, 27], [28, 30]]); })(H, h); },
    item: lift(4, B => { book(B, ['#e8701c', '#f4a050'], 56, 70); B.L('#14101a', [[62, 78], [76, 76]], 2); hand(B, 60, 90, ROSY); }),
    moods: {
      "The Dutch East India Comp": 'happy',
      "We can raise armies and c": 'happy',
      "In Japan, only we Dutch a": 'happy',
      "Ha! You could work for th": 'happy',
      "No, no. Study the map and": 'worried',
      "Portugal had these waters": 'happy'
    }
  },
  'Spanish Sailor': {
    skin: 'tan', jaw: 'round', nose: 'straight', hair: BLACK, moustache: true, earring: GOLD,
    body: B => { plain(['#8a6c4c', '#d8b078', '#f0d098'], '#e8dcc0')(B); B.L('#c8262c', [[18, 84], [46, 90], [74, 82]], 5); },
    hat: under(knit(['#a8181c', '#d8302c', '#f06450'], '#fffaf0')),
    item: lift(4, B => { B.B('#5a3a22', [[62, 78], [80, 76], [84, 88], [70, 92], [58, 88]]); B.L(GOLD, [[64, 78], [76, 74]], 2); for (const [x, y] of [[66, 86], [74, 87]]) coin(B, x, y); hand(B, 56, 90, TANH); }),
    moods: {
      "Silver from Potosi, shipp": 'happy',
      "We claimed the Philippine": 'happy',
      "The silver comes in, the ": 'happy'
    }
  },
  'Coastal Navy Captain': {
    skin: 'tan', jaw: 'square', nose: 'broad', hair: BLACK, moustache: 'big', beard: 'wisp', thick: true,
    body: B => { armour(['#1c3c5c', '#2c5c8c', '#4c80b4'])(B); },
    hat: under((H, h) => { mingHelm(H, h); }),
    item: lift(0, B => { B.L(WOOD[1], [[78, 92], [76, 40]], 4); B.P('#2c5c8c', [[76, 38], [92, 42], [90, 56], [76, 54]]); B.O('#f4d03f', 83, 47, 3); }),
    moods: {
      "My war junks patrol this ": 'angry',
      "China gave up its great s": 'sad'
    }
  },
  // ---- townsfolk
  'Household Steward': {
    skin: 'tan', jaw: 'long', nose: 'long', hair: WHITE, old: true, lidded: true, beard: 'jaw', moustache: true,
    body: B => { official(['#3c3c4c', '#5a5a6a', '#7c7c8c'], BRASS[1])(B); },
    hat: under(ribbonCap(['#24242c', '#3a3a44', '#585864'])),
    item: B => staff(B, 77, (b, x) => hand(b, x - 2, 77, TANH)),
    moods: { 'My lord hopes': 'happy' }
  },
  'Chart Apprentice': {
    skin: 'light', jaw: 'narrow', nose: 'straight', hair: FAIR, child: true, eyeW: 11,
    body: furred(['#24405c', '#3f5a7a', '#5c7c9c']),
    hat: under(beret(['#14141c', '#2a2a3a', '#484860'])),
    item: B => compass(B, 70, 80), brow: '#160c1c',
    moods: { 'Norse sailors': 'happy' }
  },
  'Forge Hand': {
    skin: 'brown', jaw: 'square', nose: 'broad', hair: BLACK, moustache: true, thick: true, stubble: true,
    body: B => { tunic(B, ['#2c201c', '#4a3a32', '#6c5a50']); apron(B, '#382014'); },
    hat: knit(['#2c2828', '#5a5050', '#7c7272']),
    item: B => { B.L(WOOD[1], [[76, 94], [74, 62]], 5); B.P(STEEL[1], [[64, 54], [86, 52], [86, 66], [64, 68]]); hand(B, 75, 84, BRWN); },
    moods: { 'Our first': 'worried' }
  },
  'Rope and Canvas Worker': {
    skin: 'tan', jaw: 'round', nose: 'small', hair: BLACK, female: true,
    body: B => { tunic(B, ['#3c5a6a', '#5a7a8a', '#7c9cac']); apron(B, '#d8c8a0'); },
    hat: under(wrap(['#b8a888', '#e8dcc0', '#fffaf0'], '#8c6c44', [34, 6])),
    item: B => { B.B('#f4ead0', [[58, 74], [86, 68], [90, 92], [60, 92]]); B.L('#c8b890', [[66, 74], [70, 92]], 1); B.L('#c8b890', [[78, 71], [82, 92]], 1); hand(B, 62, 84, TANH); },
    moods: { 'Atlantic ships': 'happy' }
  },
  'Stores Clerk': {
    skin: 'tan', jaw: 'wide', nose: 'broad', hair: BROWN, moustache: 'big',
    body: B => { tunic(B, ['#48301c', '#6a4a2a', '#8c6844']); B.L('#e8dcc0', [[34, 66], [45, 74], [56, 66]], 4); },
    hat: under(beret(['#60481c', '#8a6a3a', '#ac8c58'])),
    item: B => book(B, ['#801c24', '#b8312a'], 58, 72),
    moods: { 'Wheat, fruit': 'happy' }
  },
  'Taino Mother': {
    skin: 'brown', jaw: 'soft', nose: 'broad', hair: BLACK, female: true, earring: GOLD,
    body: B => { tunic(B, ['#a8885c', '#c9a870', '#e8cc98']); B.L('#d6432e', [[18, 84], [46, 90], [74, 82]], 6); beads(B, ['#f4ead0', '#3fae8a'], 2.6, 13); },
    hat: (H, h) => { bob(H, h); bandOn('#d6432e', 3)(H, h); },
    back: fall,
    moods: { 'We farmed these': 'worried' }
  },
  'Settler': {
    skin: 'tan', jaw: 'square', nose: 'straight', hair: BROWN, beard: 'jaw', moustache: true, stubble: true,
    body: B => tunic(B, ['#605440', '#8a7a5a', '#ac9c7c']),
    hat: sombreroFolk(['#3c2c20', '#5a4630', '#7c644c']),
    item: B => { B.L(WOOD[1], [[78, 92], [76, 52]], 4); B.L(WOOD[1], [[76, 54], [76, 46], [82, 44], [85, 50]], 3); hand(B, 78, 82, TANH); },
    moods: { 'Spain will not': 'happy' }
  },
  'Resting Sailor': {
    skin: 'tan', jaw: 'narrow', nose: 'small', hair: BLACK, child: true, lidded: true,
    body: B => tunic(B, ['#b8b0a0', '#e8e0d0', '#fffaf0']),
    hat: knit(['#28486c', '#3f6fa8', '#6090c8']),
    brow: '#160c1c',
    moods: { 'Our caravel\'s': 'happy' }
  },
  'Grieving Islander': {
    skin: 'brown', jaw: 'gaunt', nose: 'straight', hair: BLACK, lidded: true,
    body: B => { kapa(['#806848', '#a8906a', '#c8b08c'])(B); beads(B, ['#f4ead0'], 2.4, 14); },
    hat: (H, h) => { bob(H, h); },
    moods: { 'Our bodies had': 'sad' }
  },
  'Taino Farmer': {
    skin: 'brown', jaw: 'wide', nose: 'broad', hair: BLACK, thick: true,
    body: B => { tunic(B, ['#a8885c', '#c9a870', '#e8cc98']); B.L('#d6432e', [[24, 68], [62, 92]], 5); },
    hat: (H, h) => { bob(H, h); fernBand('#2c6440', [[60, 22, 12, -12, GREEN]])(H, h); },
    item: B => { B.L(WOOD[1], [[80, 94], [72, 58]], 4); hand(B, 77, 82, BRWN); }, earring: GOLD,
    moods: { 'Our maize and': 'happy' }
  },
  'Young Miner': {
    skin: 'brown', jaw: 'round', nose: 'hooked', hair: BLACK, child: true,
    body: B => { tunic(B, ['#785030', '#a8784a', '#c89c6c']); strap(B, LEATHER[1]); },
    hat: chullo(['#801c24', '#b8312a', '#d85040'], '#e8c450'),
    item: B => { B.L(WOOD[1], [[78, 94], [72, 60]], 4); B.L(STEEL[1], [[62, 64], [72, 58], [86, 62]], 6, 3); hand(B, 76, 84, BRWN); }, brow: '#160c1c',
    moods: { 'Some of us are': 'happy' }
  },
  'Andean Woman': {
    skin: 'brown', jaw: 'soft', nose: 'hooked', hair: BLACK, female: true,
    body: lliclla(['#28486c', '#3f6aa8', '#6090c8'], ['#801c24', '#d6432e', '#f06450']),
    hat: sombreroFolk(['#24140c', '#3a2a22', '#5c4438'], '#e8c450'),
    back: fall,
    moods: { 'We were made to': 'sad' }
  },
  'Mestizo Farmer': {
    skin: 'tan', jaw: 'long', nose: 'straight', hair: BROWN, stubble: true,
    body: B => tunic(B, ['#585848', '#7a7a6a', '#9c9c8c']),
    hat: straw,
    item: B => { B.O('#d8a43a', 72, 82, 6, 12); B.L('#6a8a3a', [[66, 92], [70, 72]], 3); B.L('#6a8a3a', [[79, 92], [75, 72]], 3); },
    moods: { 'I have a': 'happy' }
  },
  'Food Seller': {
    skin: 'tan', jaw: 'wide', nose: 'broad', hair: BLACK, moustache: 'big',
    body: B => { tunic(B, ['#60442c', '#8a6a4a', '#ac8c68']); apron(B, '#e8dcc0'); },
    hat: sombreroFolk(['#5c4c34', '#8a7a5a', '#ac9c7c'], '#b8312a'),
    item: B => { B.B(WOOD[1], [[58, 80], [88, 78], [83, 92], [63, 92]]); for (const [x, c] of [[65, '#e0a850'], [74, '#b8312a'], [82, '#e0a850']]) B.O(c, x, 79, 5, 4); },
    moods: { 'A city of': 'happy' }
  },
  'Assay Clerk': {
    skin: 'light', jaw: 'narrow', nose: 'long', hair: BROWN, moustache: true, eyeW: 9,
    body: official(['#141c2c', '#2a3a4a', '#485868'], STEEL[1]),
    hat: under(ribbonCap(['#14121c', '#22202e', '#404058'])),
    item: B => { B.L(BRASS[1], [[72, 92], [72, 66]], 3); B.L(BRASS[1], [[60, 70], [84, 66]], 3); for (const [x, y] of [[61, 80], [83, 76]]) { B.L(BRASS[0], [[x, y - 10], [x, y]], 1); B.O(BRASS[2], x, y, 6, 3); } }, glasses: '#4a4660',
    moods: { 'Spain ships': 'worried' }
  },
  'Village Curaca': {
    skin: 'brown', jaw: 'square', nose: 'hooked', hair: GREY, old: true, thick: true, earring: GOLD,
    body: unkuFolk(['#801c24', '#b8312a', '#d85040'], '#e8c450'),
    hat: chullo(['#b08418', '#e8c450', '#fff0a0'], '#b8312a'),
    item: B => staff(B, 77, (b, x) => hand(b, x - 2, 77, BRWN)),
    moods: { 'Smallpox and': 'sad' }
  },
  'Crown Clerk': {
    skin: 'light', jaw: 'soft', nose: 'straight', hair: BLACK, moustache: 'big',
    body: B => { official(['#781c18', '#a8302a', '#c85044'], GOLD)(B); ruff(B); },
    hat: under(beret(['#14121c', '#22202e', '#404058'], '#e8b84a')),
    item: B => { for (let i = 0; i < 3; i++) B.O(STEEL[1 + (i % 2)], 72, 89 - i * 5, 11, 3.6); hand(B, 60, 88, LIGHT); },
    moods: { 'Under mercantili': 'happy' }
  },
  'Visiting Trader': {
    skin: 'tan', jaw: 'gaunt', nose: 'hooked', hair: BLACK, moustache: 'big',
    body: B => { tunic(B, ['#b8b0a0', '#e8e0d0', '#fffaf0']); B.L('#7a2f3a', [[18, 84], [46, 90], [74, 82]], 7); },
    hat: (H, h) => { sleek(H, h); bandana(['#801c24', '#b8312a', '#d85040'], '#f4ead0')(H, h); },
    item: B => { B.B(STEEL[1], [[62, 76], [82, 74], [84, 90], [64, 92]]); B.L(STEEL[2], [[65, 79], [80, 77]], 3); hand(B, 62, 86, TANH); }, earring: GOLD,
    moods: { 'Europeans rule': 'happy' }
  },
  'Dutch Visitor': {
    skin: 'rosy', jaw: 'long', nose: 'long', hair: FAIR, beard: 'goatee', moustache: true,
    body: B => { tunic(B, BLACKCLOTH); B.B('#fffaf0', [[26, 66], [46, 70], [66, 66], [62, 78], [46, 72], [30, 80]]); },
    hat: tallHat(['#14121c', '#22202e', '#404058']),
    item: B => book(B, ['#4c2c18', '#8a5434'], 58, 74),
    moods: { 'In Japan the': 'happy' }
  },
  'Customs Clerk': {
    skin: 'light', jaw: 'round', nose: 'broad', hair: GREY, moustache: true,
    body: wrapRobe(['#4c1420', '#7a1f2b', '#9c3840']),
    hat: under(gauze()),
    item: B => scroll(B, 58, 72, '#f4d03f'),
    moods: { 'Asia has not': 'happy' }
  },
  'Shopkeeper': {
    skin: 'tan', jaw: 'round', nose: 'small', hair: BLACK, moustache: 'big',
    body: wrapRobe(['#1c3c74', '#2f5aa8', '#4c7cc8']),
    hat: under(fangjin(['#14121c', '#22202e', '#404058'])),
    item: B => { B.B('#f1ece0', [[66, 66], [76, 66], [74, 72], [82, 82], [78, 92], [64, 92], [60, 82], [68, 72]]); B.L('#3f6fa8', [[63, 80], [79, 80]], 4); B.O('#3f6fa8', 71, 87, 2.4); },
    moods: { 'Buyers abroad': 'happy' }
  }
  // ---- end townsfolk
};

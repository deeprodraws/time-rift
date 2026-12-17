// Chapter 12's faces (early Latin America: Cuzco, Mexico City, Havana,
// Seville and the gold mines of Brazil). Framing and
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


const GHOST = ['#5c6c8c', '#a8b8d0', '#dce6f4'];
const GHOSTHAIR = ['#8c9cb8', '#c8d4e4', '#e8eef8', '#ffffff'];
// a powdered court wig, side curls rolled over the ears
const wig = (c = ['#a8a0b0', '#e8e4ec', '#ffffff']) => (H, h) => {
  H.B(c[0], [[21, 38], [22, 19], [32, 10], [46, 7], [60, 10], [70, 19], [71, 38], [68, 50], [63, 40], [61, 29], [46, 23], [32, 29], [29, 40], [25, 50]]);
  H.B(c[1], [[24, 34], [25, 21], [34, 13], [46, 10], [58, 13], [67, 21], [68, 34], [60, 27], [46, 22], [34, 27]]);
  H.L(c[2], [[30, 17], [46, 12], [62, 17]], 2);
  for (const [x, y] of [[22, 40], [23, 47], [70, 40], [69, 47]]) H.O(c[1], x, y, 3.6, 3.4);
  for (const [x, y] of [[23, 42], [69, 42]]) H.D(c[2], x, y, 2, 2);
  H.L(c[0], [[27, 28], [46, 22], [64, 27]], 2);
};
// a three cornered hat
const tricorn = (c, trim) => hat(H => {
  H.B(c[1], [[27, 24], [29, 13], [46, 9], [63, 13], [65, 24]]);
  H.B(c[0], [[6, 26], [22, 15], [46, 11], [70, 15], [86, 26], [68, 30], [46, 25], [24, 30]]);
  H.L(trim, [[8, 26], [24, 17], [46, 13], [68, 17], [84, 26]], 2); H.L(c[2], [[30, 14], [46, 11], [62, 14]], 2);
});
// a tall plain hat with a buckle, the Puritan crown
const tallHat = (c, band = '#f4ead0') => hat(H => {
  H.B(c[1], [[30, 24], [33, 2], [57, 1], [61, 24]]); H.B(c[2], [[36, 4], [46, 3], [52, 12], [40, 10]]);
  H.L(band, [[31, 19], [46, 17], [60, 19]], 4); H.B(c[0], [[14, 27], [30, 21], [60, 21], [78, 27], [60, 29], [44, 27], [28, 30]]);
});
// a low flat cap of a working man
const flatCap = c => (H, h) => {
  H.B(c[1], [[24, 29], [25, 17], [36, 11], [56, 11], [67, 17], [68, 29], [46, 24]]);
  H.B(c[2], [[42, 12], [58, 12], [64, 18], [50, 16]]);
  H.B(c[0], [[22, 30], [24, 25], [46, 20], [68, 25], [72, 30], [60, 28], [46, 24], [32, 28]]);
};
// a woman's linen cap tied under the chin
const mobCap = (col = '#f4eee4', sh = '#b8a8a8') => (H, h) => {
  H.B(h[1], [[26, 36], [26, 24], [34, 18], [46, 16], [58, 18], [66, 24], [66, 36], [60, 28], [46, 24], [32, 28]]);
  H.B(col, [[24, 30], [25, 18], [35, 9], [57, 9], [67, 18], [68, 30], [58, 24], [46, 21], [34, 24]]);
  H.B('#fffaf0', [[36, 11], [50, 9], [60, 13], [48, 15]]);
  H.L(sh, [[26, 24], [46, 19], [67, 24]], 2);
  H.B(col, [[22, 24], [27, 24], [27, 36], [22, 34]]); H.B(col, [[65, 24], [70, 24], [70, 34], [65, 36]]);
};
// the black cap and ruff of a scholar
const ruff = (B, col = '#fffaf0') => { for (let i = 0; i < 9; i++) B.O(col, 24 + i * 5.5, 70 + (i % 2) * 2, 3.8, 3.2); };
// a streak of ghostly mist at the hem of the face
const pallor = H => { H.L('#dce6f4', [[30, 36], [38, 34]], 1); };

// ---------------------------------------------------------------- the cast
// ---- townsfolk items
const twBasket = B => { B.B(WOOD[1], [[56, 78], [88, 76], [83, 92], [61, 92]]); B.L(WOOD[2], [[57, 79], [87, 77]], 4); for (const x of [63, 70, 77]) B.L(WOOD[0], [[x, 82], [x + 1, 91]], 2); };
const twRope = B => { for (const [r, c] of [[11, '#8c6c44'], [7, '#c8a870'], [3, '#8c6c44']]) { const q = []; for (let i = 0; i <= 12; i++) q.push([72 + Math.cos(i / 12 * 6.3) * r, 80 + Math.sin(i / 12 * 6.3) * r * 0.8]); B.L(c, q, 3); } };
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
const strap = (B, col) => { B.L(col, [[20, 68], [66, 92]], 5); B.L(col, [[68, 68], [30, 92]], 4); };

export default {
  // ------------------------------------------------------------ Cuzco
  'Mancio Serra de Leguizamon': {
    skin: 'tan', jaw: 'gaunt', nose: 'hooked', hair: WHITE, beard: 'full', moustache: true, old: true, lidded: true, rimOk: true,
    body: B => { plain(['#d8d0c4', '#f1ece0', '#fffaf0'], '#b8a8a8')(B); B.B('#8c1c28', [[6, 92], [8, 80], [24, 74], [30, 92]]); B.B('#8c1c28', [[84, 92], [82, 80], [66, 74], [60, 92]]); },
    hat: under(hat(H => {   // a linen nightcap
      H.B('#f1ece0', [[25, 28], [26, 12], [36, 6], [56, 6], [66, 12], [67, 28], [46, 23]]);
      H.B('#fffaf0', [[42, 8], [56, 8], [62, 14], [50, 13]]); H.L('#b8a8a8', [[25, 25], [46, 19], [67, 25]], 2);
      H.B('#f1ece0', [[62, 14], [74, 22], [76, 38], [70, 30]]); H.O('#f1ece0', 76, 40, 3);
    })),
    item: lift(2, B => { B.B('#c8a064', [[56, 78], [84, 78], [82, 92], [58, 92]]); B.O(GOLD, 70, 78, 10, 3); B.O('#fff0a0', 70, 78, 7, 2); hand(B, 56, 92, TANH); }),
    moods: {
      "September 1589. I am dyin": 'sad',
      "I was the first Spaniard ": 'worried',
      "That disk has come back t": 'worried',
      "And now guilt keeps me aw": 'sad',
      "It is written. The last o": 'happy',
      "Everything my Indian work": 'sad'
    }
  },
  'Priest': {
    skin: 'rosy', jaw: 'round', nose: 'broad', hair: BROWN, thick: true, lidded: true,
    body: B => { habit(['#14101a', '#2a2234', '#453a54'])(B); B.L('#fffaf0', [[36, 66], [46, 72], [56, 66]], 3); },
    hat: tonsure,
    item: lift(0, B => { B.L(WOOD[0], [[72, 92], [72, 52]], 5); B.L(WOOD[0], [[62, 62], [82, 62]], 5); B.L(WOOD[2], [[72, 90], [72, 54]]); hand(B, 72, 86, ROSY); }),
    moods: {
      "Pray for him. And help th": 'sad'
    }
  },
  'The Notary': {
    skin: 'light', jaw: 'narrow', nose: 'long', hair: BLACK, moustache: true, beard: 'wisp', glasses: '#6c4420', eyeW: 9, lidded: true,
    body: B => { gown(['#14101a', '#24202c', '#423c50'], '#f4f4f8')(B); ruff(B, '#f4f4f8'); },
    hat: under(beret(['#14101a', '#2c2430', '#483c54'])),
    item: lift(2, B => { B.P('#f4ead0', [[54, 72], [82, 68], [84, 90], [56, 94]]); for (const y of [78, 83, 88]) B.L('#2a1224', [[60, y], [78, y - 1]]); B.O('#c8262c', 74, 90, 3); quill(B, 80); hand(B, 56, 92, LIGHT); }),
    moods: {
      "But this will is differen": 'worried',
      "The rift is open. Go back": 'worried',
      "All four memories! Now he": 'happy',
      "It is signed and sealed. ": 'happy'
    }
  },
  'Guaman Poma de Ayala': {
    skin: 'tan', jaw: 'long', nose: 'straight', hair: SALT, moustache: true, old: true, lidded: true, thick: true,
    body: B => { tunic(B, ['#7c1c40', '#b83458', '#e0607c']); B.L('#f4d03f', [[18, 80], [74, 80]], 3); for (const x of [28, 40, 52, 64]) B.L('#2f7d6d', [[x, 84], [x + 2, 92]], 3); },
    hat: (H, h) => { sleek(H, h); H.L('#2c58a8', [[25, 28], [44, 22], [66, 27]], 3); H.L('#f4d03f', [[26, 31], [44, 25], [64, 30]], 1); },
    item: lift(2, B => { B.P('#f4ead0', [[54, 70], [84, 66], [86, 92], [56, 94]]); B.O('#c8262c', 64, 80, 4); B.B('#2f7d6d', [[70, 74], [80, 74], [80, 84], [70, 84]]); quill(B, 80); hand(B, 56, 92, TANH); }),
    moods: {
      "At the quicksilver mines ": 'angry',
      "Good. You listen better t": 'happy',
      "And they are not even pai": 'angry'
    }
  },
  'Andean Cacique': {
    skin: 'brown', jaw: 'square', nose: 'hooked', hair: BLACK, thick: true, lidded: true, earring: GOLD,
    body: B => { tunic(B, ['#8c1c28', '#c8262c', '#e85850']); B.L('#f4d03f', [[16, 74], [74, 86]], 4); B.L('#14101a', [[16, 82], [74, 94]], 2); B.O(GOLD, 46, 80, 5); },
    hat: (H, h) => { short(H, h); H.L('#f4d03f', [[25, 27], [44, 21], [66, 26]], 4); H.L('#c8262c', [[25, 30], [44, 24], [66, 29]], 2); H.L('#c8262c', [[62, 22], [72, 28], [72, 38]], 4); },
    item: lift(0, B => { B.L(WOOD[0], [[74, 92], [76, 50]], 4); B.O(GOLD, 76, 48, 4.6, 5.6); hand(B, 75, 86, BRWN); }),
    moods: {
      "I am a cacique, a noble o": 'angry',
      "Many of our people leave ": 'sad'
    }
  },
  'Mita Worker': {
    skin: 'tan', jaw: 'long', nose: 'small', hair: BLACK, eyeW: 11, lidded: true,
    body: B => { tunic(B, ['#4c3c30', '#7c6450', '#a08868']); B.L('#8c5434', [[20, 84], [70, 88]], 3); for (const [x, y] of [[28, 78], [60, 80]]) B.O('#3c2c20', x, y, 3.4, 2); },
    hat: chullo(['#28486c', '#3f6fa8', '#6090c8'], '#e8dcc0'),
    item: lift(0, B => { for (const [x, y] of [[62, 88], [70, 84], [78, 90]]) B.O('#6a8a3a', x, y, 5, 3.4); B.L('#3c5424', [[62, 88], [78, 90]]); hand(B, 56, 92, TANH); }),
    moods: {
      "The mita is calling my vi": 'sad',
      "Some go to the mercury mo": 'sad'
    }
  },
  'Tupac Amaru II': {
    skin: 'tan', jaw: 'square', nose: 'straight', hair: BLACK, moustache: true, thick: true, brow: true, iris: '#3c2418',
    body: B => { doublet(['#7c1c40', '#b83458', '#e0607c'])(B); B.L('#f4d03f', [[22, 70], [64, 92]], 3); B.B('#f4d03f', [[28, 66], [38, 62], [46, 68], [54, 62], [64, 66]]); },
    hat: under(hat(H => {   // a Spanish style hat worn with the llautu of the Inca
      H.B('#14101a', [[28, 24], [30, 7], [40, 2], [54, 2], [62, 7], [64, 24]]);
      H.L('#c8262c', [[29, 19], [46, 16], [63, 19]], 4); H.B('#14101a', [[12, 28], [28, 21], [64, 21], [80, 28], [64, 30], [46, 27], [28, 30]]);
      H.L('#f4d03f', [[16, 28], [46, 24], [76, 28]], 1); H.B('#c8262c', [[44, 10], [50, 6], [54, 18], [46, 18]]);
    })),
    item: lift(0, B => { B.L('#f4d03f', [[74, 92], [76, 52]], 4); B.O('#f4d03f', 76, 50, 4); B.P('#b83458', [[74, 54], [92, 56], [88, 70], [74, 66]]); hand(B, 75, 88, TANH); }),
    moods: {
      "More than 70,000 Indians,": 'angry',
      "They will capture me and ": 'sad',
      "It fails because the Creo": 'sad'
    }
  },
  'Creole Gentleman': {
    skin: 'rosy', jaw: 'long', nose: 'straight', hair: BLACK, moustache: true, beard: 'goatee', lidded: true, iris: '#3c2418',
    body: B => { doublet(['#14301c', '#245238', '#3c7850'])(B); B.L(GOLD, [[24, 76], [46, 84], [68, 76]], 3); B.B('#f4ead0', [[28, 66], [38, 62], [46, 67], [54, 62], [64, 66], [54, 72], [46, 70], [38, 72]]); },
    hat: under(tricorn(['#14301c', '#245238', '#3c7850'], '#f4d03f')),
    item: lift(0, B => { B.L(WOOD[1], [[76, 92], [78, 56]], 3); B.O(GOLD, 78, 54, 3.4); hand(B, 76, 88, ROSY); }),
    moods: {
      "I was born here in Peru, ": 'angry'
    }
  },
  'Weaver': {
    skin: 'brown', jaw: 'soft', nose: 'broad', hair: BLACK, female: true, eyeW: 11,
    body: B => { tunic(B, ['#2c58a8', '#3f6fa8', '#6090c8']); B.B('#7c1c40', [[8, 92], [14, 74], [32, 66], [46, 70], [60, 66], [78, 74], [84, 92], [66, 84], [46, 88], [26, 84]]); B.L('#f4d03f', [[18, 86], [72, 86]], 2); B.O('#e8dcc0', 46, 72, 3); },
    back: fall,
    hat: (H, h) => { neat(H, h); H.L(h[1], [[27, 28], [24, 46], [28, 64]], 6, 3); H.L('#c8262c', [[27, 62], [29, 68]], 3); hat(H => { H.B('#e8dcc0', [[20, 26], [28, 14], [64, 14], [72, 26], [60, 22], [46, 19], [32, 22]]); H.L('#c8262c', [[24, 24], [46, 17], [68, 24]], 2); })(H, h); },
    item: lift(2, B => { B.B('#e8dcc0', [[56, 76], [84, 76], [82, 92], [58, 92]]); for (const x of [62, 68, 74, 80]) B.L(x % 12 ? '#c8262c' : '#2c58a8', [[x, 78], [x, 92]], 2); hand(B, 54, 92, BRWN); }),
    moods: {
      "So many sheep in the vall": 'happy'
    }
  },

  // ------------------------------------------------------------ Mexico
  'Aztec Poet': {
    skin: 'brown', jaw: 'narrow', nose: 'hooked', hair: BLACK, old: true, lidded: true, iris: '#3c2418',
    body: B => { kapa(['#e8dcc0', '#f8f0dc', '#fffaf0'], '#2c58a8')(B); B.O('#2f9aa0', 46, 76, 5); B.O('#58c8c0', 46, 75, 2.6); },
    hat: (H, h) => { sleek(H, h); H.L('#2f9aa0', [[25, 28], [44, 22], [66, 27]], 4); for (const [x, y, dx, dy, c] of [[34, 22, -4, -9, '#2f9aa0'], [46, 20, 0, -11, '#c8262c'], [58, 22, 4, -9, '#2f9aa0']]) H.L(c, [[x, y], [x + dx, y + dy]], 4, 2); },
    item: lift(2, B => { B.B('#c8a064', [[58, 82], [82, 82], [80, 94], [60, 94]]); B.L('#6c4428', [[58, 82], [82, 82]], 2); B.L('#f4d03f', [[62, 88], [78, 88]], 2); hand(B, 56, 92, BRWN); }),
    moods: {
      "This was Tenochtitlan, th": 'sad',
      "Disease, starvation and b": 'sad',
      "We are crushed to the gro": 'sad',
      "Where once we saw beauty ": 'sad'
    }
  },
  'Indian Ally': {
    skin: 'tan', jaw: 'wide', nose: 'broad', hair: BLACK, thick: true, brow: true,
    body: B => { tunic(B, ['#3c5424', '#5c7c3c', '#84a858']); B.L('#c8262c', [[16, 76], [74, 88]], 4); },
    hat: (H, h) => { short(H, h); H.L('#c8262c', [[25, 28], [44, 22], [66, 27]], 4); for (const [x, y, dx, dy] of [[32, 22, -2, -9], [44, 20, 0, -11], [56, 22, 3, -9]]) H.L('#f4ead0', [[x, y], [x + dx, y + dy]], 4, 2); },
    item: lift(0, B => { B.L(WOOD[1], [[72, 92], [76, 40]], 4); B.P('#2a2430', [[74, 42], [78, 32], [80, 44]]); B.L('#f4ead0', [[74, 52], [78, 52]], 3); hand(B, 73, 86, TANH); }),
    moods: {
      "The Aztecs ruled over my ": 'angry',
      "Were we wise? Ask me agai": 'worried'
    }
  },
  'Town Planner': {
    skin: 'light', jaw: 'narrow', nose: 'long', hair: BROWN, moustache: true, beard: 'goatee', glasses: '#6c4420', eyeW: 9,
    body: B => { doublet(['#28365c', '#3f5c8c', '#6080b4'])(B); B.B('#f4ead0', [[28, 66], [38, 62], [46, 67], [54, 62], [64, 66], [54, 72], [46, 70], [38, 72]]); },
    hat: under(beret(['#28365c', '#3f5c8c', '#6080b4'])),
    item: lift(2, B => { B.P('#f4ead0', [[54, 70], [86, 66], [88, 92], [56, 94]]); for (const x of [64, 72, 80]) B.L('#2a1224', [[x, 70], [x, 92]]); for (const y of [76, 82, 88]) B.L('#2a1224', [[58, y], [86, y - 2]]); hand(B, 56, 92, LIGHT); }),
    moods: {
      "Spanish towns here are no": 'happy',
      "A proper Spanish city, bu": 'happy',
      "Every new town gets the s": 'happy'
    }
  },
  'Old Captain of Cortes': {
    skin: 'tan', jaw: 'square', nose: 'hooked', hair: SALT, beard: 'long', moustache: 'big', old: true, thick: true, lidded: true,
    body: B => { armour(['#3c4054', '#7c809c', '#c0c4dc'])(B); B.L('#c8262c', [[16, 78], [74, 78]], 3); },
    hat: under(morion),
    item: B => sword(B, 80),
    moods: {
      "\"God in heaven, the king ": 'happy'
    }
  },
  'Fray Bernardino de Sahagun': {
    skin: 'light', jaw: 'soft', nose: 'straight', hair: GREY, old: true, lidded: true, glasses: '#4c3c30', iris: '#3c6c8c',
    body: B => { habit(['#4c3c30', '#6c5a48', '#948068'])(B); cordBelt(B, '#e8dcc0'); },
    hat: tonsure,
    item: lift(2, B => { book(B, ['#4c3820', '#8c6840'], 56, 70); B.L('#f4d03f', [[62, 78], [76, 76]], 2); quill(B, 80); hand(B, 62, 90, LIGHT); }),
    moods: {
      "A careful mind. Here, thi": 'happy',
      "Not every churchman agree": 'angry'
    }
  },
  'Nahua Mother': {
    skin: 'brown', jaw: 'round', nose: 'broad', hair: BLACK, female: true, eyeW: 11, lidded: true,
    body: B => { kapa(['#e8dcc0', '#f8f0dc', '#fffaf0'], '#c8262c')(B); },
    back: fall,
    hat: (H, h) => { neat(H, h); H.L(h[1], [[27, 28], [24, 46], [28, 62]], 6, 3); H.L('#c8262c', [[26, 28], [44, 22], [66, 28]], 4); H.L('#f4d03f', [[27, 31], [44, 25], [64, 30]], 1); },
    item: lift(4, B => { B.B('#c8262c', [[54, 74], [84, 74], [82, 94], [56, 94]]); B.O('#d8a070', 69, 74, 7, 6); B.D('#2a1224', 66, 74, 2, 2); B.D('#2a1224', 72, 74, 2, 2); B.L('#f4d03f', [[56, 86], [82, 86]], 2); }),
    moods: {
      "Smallpox, influenza, meas": 'sad',
      "Central Mexico had perhap": 'sad',
      "Now their cattle, sheep a": 'sad',
      "In Peru it is the same. T": 'sad'
    }
  },
  'Manila Galleon Merchant': {
    skin: 'light', jaw: 'round', nose: 'small', hair: BLACK, moustache: true, beard: 'wisp', lidded: true, eyeW: 9,
    body: B => { wrapRobe(['#7a1428', '#b02038', '#d4485c'])(B); B.L(GOLD, [[30, 76], [46, 86], [62, 76]], 2); },
    hat: under(skull(['#14101a', '#2c2438', '#4c405c'], '#c8a438')),
    item: lift(4, B => { B.B('#2f7d6d', [[54, 74], [86, 72], [86, 92], [56, 94]]); B.L('#f4d03f', [[54, 82], [86, 80]], 2); B.L('#f4d03f', [[70, 72], [70, 94]], 2); B.O('#e85850', 70, 82, 3); hand(B, 54, 92, LIGHT); }),
    moods: {
      "Two great galleons a year": 'happy',
      "Silk from China, silver f": 'happy',
      "Safe aboard? Good. My par": 'happy'
    }
  },
  'Sor Juana Ines de la Cruz': {
    skin: 'light', jaw: 'soft', nose: 'small', hair: BLACK, female: true, lidded: true, iris: '#3c2418',
    body: B => { habit(['#14101a', '#2a2234', '#453a54'])(B); B.B('#fffaf0', [[34, 66], [46, 78], [58, 66], [54, 64], [46, 70], [38, 64]]); B.O('#c8262c', 46, 82, 3); },
    hat: (H, h) => { veil('#14101a', '#fffaf0')(H, h); },
    item: lift(2, B => { book(B, ['#7a1428', '#b02038'], 54, 70); B.L(GOLD, [[60, 78], [74, 76]], 1); quill(B, 80); hand(B, 60, 90, LIGHT); }),
    moods: {
      "Here, a woman who writes ": 'sad',
      "Schools in Mexico City an": 'happy'
    }
  },
  'Mestiza Shopkeeper': {
    skin: 'tan', jaw: 'round', nose: 'small', hair: BROWN, female: true, eyeW: 10,
    body: B => { plain(['#5c1c34', '#8c3454', '#b45878'], '#fffaf0')(B); apron(B, '#f4ead0'); B.L('#f4d03f', [[34, 68], [46, 76], [58, 68]], 2); },
    hat: (H, h) => { bun(H, h); H.L('#2f7d6d', [[25, 28], [44, 22], [66, 27]], 3); H.O('#e85850', 62, 14, 2.4); },
    item: lift(2, B => { B.B('#8c5434', [[54, 80], [84, 80], [82, 94], [56, 94]]); for (const [x, c] of [[62, '#c8262c'], [70, '#f4d03f'], [78, '#2f7d6d']]) B.O(c, x, 80, 4, 3); hand(B, 54, 92, TANH); }),
    moods: {
      "People are ranked by birt": 'worried',
      "The castas grow every yea": 'happy'
    }
  },

  // ------------------------------------------------------------ Havana
  'Admiral of the Fleet': {
    skin: 'tan', jaw: 'square', nose: 'long', hair: SALT, beard: 'jaw', moustache: 'big', old: true, thick: true, lidded: true,
    body: B => { doublet(['#14204c', '#243c7c', '#4062a8'])(B); B.L(GOLD, [[18, 72], [66, 92]], 5); B.B('#f4ead0', [[28, 66], [38, 62], [46, 67], [54, 62], [64, 66], [54, 72], [46, 70], [38, 72]]); B.O(GOLD, 20, 74, 3); B.O(GOLD, 68, 80, 3); },
    hat: under(tricorn(['#14181c', '#243c7c', '#4c5468'], '#f4d03f')),
    item: lift(2, B => { compass(B, 72, 80); hand(B, 60, 92, TANH); }),
    moods: {
      "You carry silk from the M": 'happy',
      "Silk is stowed, silver is": 'happy',
      "Home safe, every galleon!": 'happy',
      "You would make a fine nav": 'happy'
    }
  },
  'Harbor Master': {
    skin: 'brown', jaw: 'wide', nose: 'broad', hair: BLACK, stubble: true, thick: true,
    body: B => { plain(['#3c4048', '#5c6470', '#8890a0'], '#e8dcc0')(B); B.L(GOLD, [[22, 72], [34, 92]], 3); },
    hat: under(sombrero(['#4c4038', '#8c7c60', '#c8b890'], '#2c58a8')),
    item: lift(0, B => { B.L(WOOD[1], [[78, 92], [78, 54]], 4); B.P('#f4ead0', [[78, 56], [92, 58], [90, 68], [78, 66]]); B.O('#c8262c', 85, 62, 3); hand(B, 78, 86, BRWN); }),
    moods: {}
  },
  'Smuggler': {
    skin: 'tan', jaw: 'gaunt', nose: 'hooked', hair: BLACK, stubble: true, lidded: true, brow: true, earring: GOLD,
    body: B => { tunic(B, ['#14101a', '#2a2430', '#463e54']); B.B('#14101a', [[10, 92], [12, 74], [30, 66], [46, 72], [30, 92]]); B.L('#8c1c28', [[34, 66], [46, 74], [58, 66]], 3); },
    hat: under(hat(H => {   // a hat pulled low over the brow
      H.B('#14101a', [[26, 26], [28, 10], [38, 5], [56, 5], [65, 10], [66, 26], [46, 22]]); H.B('#14101a', [[10, 30], [24, 24], [46, 21], [68, 24], [82, 30], [66, 33], [46, 30], [24, 33]]);
      H.L('#8c1c28', [[28, 20], [46, 16], [64, 20]], 3); H.L('#3c3448', [[14, 30], [46, 27], [78, 30]], 1);
    })),
    item: lift(2, B => { B.B('#5a3a22', [[56, 76], [82, 74], [86, 92], [60, 94]]); B.L('#2a1c14', [[58, 82], [84, 80]], 2); B.L('#2a1c14', [[60, 88], [86, 86]], 2); hand(B, 56, 92, TANH); }),
    moods: {
      "Shh. Only Spaniards may t": 'worried',
      "You saw nothing.": 'angry'
    }
  },
  'Old Sailor': {
    skin: 'brown', jaw: 'gaunt', nose: 'long', hair: WHITE, beard: 'full', old: true, lidded: true, earring: GOLD,
    body: B => { tunic(B, ['#3c3c48', '#5c5c70', '#80809a']); B.L('#c8a064', [[22, 70], [66, 92]], 4); },
    hat: under(bandana('#2c58a8', '#f1ece0')),
    item: lift(0, B => { B.L(WOOD[0], [[56, 70], [64, 66], [72, 70]], 3); B.O('#4c3020', 72, 70, 4.4, 5); hand(B, 60, 84, BRWN); }),
    moods: {
      "It was 1627. The Dutch to": 'sad',
      "Stay close to the convoy.": 'worried'
    }
  },
  'Bourbon Official': {
    skin: 'rosy', jaw: 'long', nose: 'straight', hair: BROWN, lidded: true, iris: '#2c5080',
    body: B => { doublet(['#1c3c8c', '#2c58b8', '#5c84d8'])(B); B.L('#fffaf0', [[18, 72], [66, 92]], 4); B.O(GOLD, 20, 74, 3); },
    hat: wig(['#8c8498', '#d0c8d8', '#f4f0f8']),
    item: lift(2, B => { B.P('#f4ead0', [[56, 68], [84, 66], [86, 90], [58, 92]]); for (const y of [74, 80]) B.L('#2a1224', [[62, y], [80, y - 1]]); B.O('#c8262c', 74, 86, 3.4); B.L('#1c3c8c', [[56, 70], [84, 68]], 2); hand(B, 56, 92, ROSY); }),
    moods: {
      "The old convoys ended in ": 'happy'
    }
  },
  'Sailor from Cartagena': {
    skin: 'deep', jaw: 'round', nose: 'broad', hair: BLACK, stubble: true, thick: true,
    body: B => { plain(['#8a6c4c', '#d8b078', '#f0d098'], '#e8dcc0')(B); B.L('#2c58a8', [[18, 84], [46, 90], [74, 82]], 5); },
    hat: under(knit(['#8c1420', '#c8262c', '#e85850'], '#f4ead0')),
    item: lift(0, B => { B.P('#b8bcd0', [[56, 80], [84, 76], [88, 86], [60, 92]]); B.P('#eceef8', [[56, 80], [84, 76], [84, 78], [56, 82]]); B.L('#6c708c', [[60, 88], [86, 82]]); hand(B, 56, 90, DEEP); }),
    moods: {
      "I came up from Cartagena ": 'happy',
      "Silver from Peru, silver ": 'happy'
    }
  },
  'Fort Soldier': {
    skin: 'tan', jaw: 'square', nose: 'straight', hair: BROWN, moustache: true, stubble: true,
    body: B => { armour(['#3c3c48', '#5c5c70', '#80809a'])(B); B.L('#f4d03f', [[16, 74], [64, 92]], 4); },
    hat: under(morion),
    item: B => { B.L(WOOD[1], [[80, 92], [78, 28]], 4); B.L(STEEL[0], [[78, 30], [78, 16]], 4); B.P(STEEL[2], [[75, 24], [78, 14], [81, 24]]); },
    moods: {}
  },
  'Guild Merchant': {
    skin: 'light', jaw: 'round', nose: 'broad', hair: SALT, beard: 'jaw', moustache: true, thick: true, lidded: true,
    body: B => { furred(['#14101a', '#2a2234', '#453a54'], ['#4c3c30', '#7c6850', '#a89478'])(B); B.O(GOLD, 46, 82, 3); B.L('#f4d03f', [[20, 80], [32, 76]], 2); },
    hat: under(chaperon(['#0c0814', '#1c1424', '#342844'], false)),
    item: lift(2, B => { for (const [x, y] of [[60, 88], [68, 84], [76, 88], [64, 80], [72, 78]]) coin(B, x, y); hand(B, 54, 92, LIGHT); }),
    moods: {
      "We control the goods sent": 'happy'
    }
  },

  // ------------------------------------------------------------ Seville
  'Board of Trade Official': {
    skin: 'tan', jaw: 'long', nose: 'long', hair: BLACK, beard: 'goatee', moustache: true, lidded: true, brow: true,
    body: B => { gown(['#14101a', '#24202c', '#423c50'], '#f4f4f8')(B); ruff(B); },
    hat: under(skull(['#14101a', '#24202c', '#423c50'])),
    item: lift(2, B => { B.P('#f4ead0', [[54, 68], [84, 66], [86, 92], [56, 94]]); for (const y of [74, 80, 86]) B.L('#2a1224', [[60, y], [80, y - 1]]); B.O('#c8262c', 76, 90, 3); hand(B, 54, 92, TANH); }),
    moods: {
      "The fleet is in from Hava": 'happy'
    }
  },
  'Dock Clerk': {
    skin: 'rosy', jaw: 'narrow', nose: 'small', hair: GINGER, glasses: '#2a1c14', eyeW: 9, thick: false,
    body: B => { plain(['#4c4034', '#7c6c58', '#a8947c'], '#e8dcc0')(B); B.L('#14101a', [[20, 70], [60, 92]], 3); },
    hat: (H, h) => { bob(H, h); },
    item: lift(2, B => { book(B, ['#2c4a28', '#4c7c48'], 54, 70); B.L(GOLD, [[60, 78], [74, 76]], 1); quill(B, 80); hand(B, 58, 90, ROSY); }),
    moods: {
      "So much silver, and yet p": 'worried'
    }
  },
  'Bartolome de Las Casas': {
    skin: 'light', jaw: 'gaunt', nose: 'hooked', hair: WHITE, old: true, lidded: true, iris: '#3c6c8c', brow: true,
    body: B => { habit(['#e8e0d0', '#f4eee4', '#fffaf0'])(B); B.B('#14101a', [[8, 92], [14, 74], [32, 66], [46, 70], [60, 66], [78, 74], [84, 92], [66, 86], [46, 90], [26, 86]]); },
    hat: tonsure,
    item: lift(2, B => { book(B, ['#14101a', '#3c3448'], 54, 70); B.L(GOLD, [[60, 78], [74, 76]], 2); hand(B, 60, 90, LIGHT); }),
    moods: {
      "I was a conqueror once, a": 'sad',
      "For years I have fought t": 'angry',
      "Sepulveda says the conque": 'angry',
      "\"The Indians are our brot": 'happy',
      "The results are mixed. Hi": 'sad'
    }
  },
  'Juan Gines de Sepulveda': {
    skin: 'rosy', jaw: 'wide', nose: 'broad', hair: BLACK, beard: 'jaw', moustache: true, thick: true, lidded: true,
    body: B => { gown(['#5c1428', '#8c1c38', '#b0344c'], '#f4f4f8')(B); ruff(B); },
    hat: under(beret(['#14101a', '#2c2430', '#483c54'])),
    item: lift(2, B => { book(B, ['#3c2418', '#6c4428'], 54, 70); B.L(GOLD, [[60, 78], [74, 76]], 2); hand(B, 60, 90, ROSY); }),
    moods: {
      "Some peoples were born to": 'angry',
      "My book censored? Hmph. T": 'angry'
    }
  },
  'Royal Judge': {
    skin: 'light', jaw: 'square', nose: 'straight', hair: GREY, beard: 'full', old: true, lidded: true, thick: true,
    body: B => { gown(['#14101a', '#24202c', '#423c50'], '#fffaf0')(B); B.B('#fffaf0', [[30, 66], [46, 80], [62, 66], [58, 64], [46, 72], [34, 64]]); B.L(GOLD, [[24, 80], [46, 88], [68, 80]], 2); },
    hat: under(hat(H => {   // a stiff black judge's cap
      H.B('#14101a', [[24, 26], [26, 10], [38, 4], [54, 4], [66, 10], [68, 26], [46, 22]]); H.B('#3c3448', [[40, 6], [54, 6], [60, 12], [48, 11]]);
      H.L('#f4d03f', [[24, 24], [46, 18], [68, 24]], 2);
    })),
    item: lift(0, B => { B.L(WOOD[0], [[74, 92], [74, 56]], 3); B.L(BRASS[1], [[62, 64], [86, 62]], 2); B.O(BRASS[1], 64, 72, 5, 2.6); B.O(BRASS[1], 84, 70, 5, 2.6); B.L(BRASS[0], [[64, 64], [64, 72]]); B.L(BRASS[0], [[84, 62], [84, 70]]); hand(B, 74, 88, LIGHT); }),
    moods: {
      "The king wants to know if": 'worried'
    }
  },
  'Veteran of Granada': {
    skin: 'tan', jaw: 'square', nose: 'hooked', hair: SALT, beard: 'goatee', moustache: 'big', old: true, thick: true, lidded: true,
    body: B => { armour(['#3c4054', '#7c809c', '#c0c4dc'])(B); B.B('#c8262c', [[20, 92], [24, 76], [46, 80], [68, 76], [72, 92]]); B.L('#f4d03f', [[46, 78], [46, 92]], 3); },
    hat: under(sallet),
    item: B => sword(B, 80),
    moods: {
      "1492! I was there when Gr": 'happy',
      "That same year Their Maje": 'happy'
    }
  },
  'Departing Family': {
    skin: 'light', jaw: 'soft', nose: 'long', hair: BLACK, female: true, lidded: true, iris: '#3c2418',
    body: B => { tunic(B, ['#3c3c48', '#5c5c70', '#80809a']); B.B('#2c58a8', [[8, 92], [14, 74], [32, 66], [46, 70], [60, 66], [78, 74], [84, 92], [66, 84], [46, 88], [26, 84]]); B.L('#f4eee4', [[34, 68], [46, 76], [58, 68]], 2); },
    hat: (H, h) => { veil('#2c58a8', '#f4eee4')(H, h); },
    item: lift(4, B => { B.B('#8c5434', [[54, 76], [86, 76], [86, 94], [54, 94]]); B.L('#5a3a22', [[54, 84], [86, 84]], 2); B.L('#c8a064', [[70, 76], [70, 94]], 2); B.O(GOLD, 70, 84, 2.4); }),
    moods: {
      "In 1492 the crown ordered": 'sad',
      "As many as 200,000 people": 'sad',
      "We will start again somew": 'worried'
    }
  },
  'Sancho de Moncada': {
    skin: 'tan', jaw: 'gaunt', nose: 'long', hair: BLACK, beard: 'goatee', moustache: true, lidded: true, brow: true,
    body: B => { gown(['#14101a', '#24202c', '#423c50'], '#f4f4f8')(B); ruff(B, '#f4f4f8'); },
    hat: under(tallHat(['#14101a', '#2a2234', '#453a54'], '#14101a')),
    item: lift(2, B => { B.O('#a8d8f0', 72, 80, 9); B.O('#2f7d6d', 70, 78, 4); B.O('#c8a064', 76, 84, 3); B.L('#14101a', [[62, 80], [82, 80]], 1); B.L(BRASS[1], [[72, 70], [72, 92]], 2); hand(B, 60, 92, TANH); }),
    moods: {
      "I have written it plainly": 'angry',
      "You know the map better t": 'happy',
      "Silver came in, and silve": 'sad'
    }
  },
  'Spanish Settler': {
    skin: 'rosy', jaw: 'round', nose: 'small', hair: BROWN, female: true, eyeW: 10,
    body: B => { plain(['#3c5c4c', '#5c8c74', '#84b49c'], '#fffaf0')(B); B.B('#7c1c40', [[8, 92], [14, 78], [32, 70], [46, 76], [34, 92]]); },
    hat: (H, h) => { bun(H, h); H.O('#fffaf0', 36, 18, 2.4); H.L('#8c3a4c', [[25, 28], [44, 22], [66, 27]], 3); },
    item: lift(2, B => { B.B('#8c5434', [[56, 78], [86, 78], [84, 94], [58, 94]]); B.L('#4c2c18', [[56, 84], [86, 84]], 2); B.O(GOLD, 71, 84, 2.4); hand(B, 54, 92, ROSY); }),
    moods: {
      "I sail for the Indies nex": 'happy',
      "The road west goes to Lis": 'happy'
    }
  },

  // ------------------------------------------------------------ Brazil
  'Paulista': {
    skin: 'brown', jaw: 'wide', nose: 'broad', hair: BLACK, stubble: true, thick: true, lidded: true,
    body: B => { tunic(B, ['#5c4a24', '#8c7438', '#b89c58']); B.L('#5a3a22', [[20, 72], [60, 92]], 5); B.L('#e8dcc0', [[22, 76], [30, 92]], 3); },
    hat: under(sombrero(['#4c3c20', '#8c7438', '#b89c58'], '#5a3a22')),
    item: lift(0, B => { B.O('#c8a064', 72, 84, 11, 4); B.O('#6c5a3c', 72, 83, 8, 2.4); B.D('#f4d03f', 68, 83, 2, 2); B.D('#f4d03f', 74, 84, 2, 2); hand(B, 58, 92, BRWN); }),
    moods: {
      "In 1695, gold! Here in th": 'happy',
      "Gold! Now take it to the ": 'happy'
    }
  },
  'Royal Tax Collector': {
    skin: 'light', jaw: 'long', nose: 'long', hair: BLACK, moustache: true, lidded: true, brow: true,
    body: B => { doublet(['#14301c', '#245238', '#3c7850'])(B); B.B('#f4ead0', [[28, 66], [38, 62], [46, 67], [54, 62], [64, 66], [54, 72], [46, 70], [38, 72]]); },
    hat: wig(['#8c8498', '#d0c8d8', '#f4f0f8']),
    item: lift(0, B => { B.L(BRASS[1], [[56, 76], [86, 72]], 3); B.O(BRASS[2], 71, 74, 3); for (const [x, y] of [[58, 76, 84], [86, 72, 80]]) { B.L(BRASS[0], [[x, y], [x - 4, 86]]); B.L(BRASS[0], [[x, y], [x + 4, 86]]); B.B(BRASS[1], [[x - 6, 86], [x + 6, 86], [x + 3, 91], [x - 3, 91]]); } hand(B, 70, 92, LIGHT); }),
    moods: {
      "Do not complain. The gove": 'angry',
      "Strange, this was in the ": 'surprised'
    }
  },
  'Tiradentes': {
    skin: 'brown', jaw: 'long', nose: 'straight', hair: BROWN, beard: 'full', moustache: true, thick: true, iris: '#3c2418',
    body: B => { plain(['#5c1c1c', '#8c3028', '#b4503c'], '#f4ead0')(B); B.B('#14101a', [[10, 92], [14, 74], [30, 66], [36, 92]]); },
    hat: (H, h) => { flowing(H, h); H.L('#2c58a8', [[25, 28], [44, 22], [66, 27]], 3); },
    item: lift(2, B => { B.P('#f4ead0', [[56, 70], [84, 66], [86, 90], [58, 92]]); for (const y of [76, 82]) B.L('#2a1224', [[62, y], [80, y - 1]]); B.O('#2f7d6d', 72, 87, 3); hand(B, 56, 92, BRWN); }),
    moods: {
      "A few officials, thinkers": 'angry',
      "They call me Tiradentes. ": 'worried',
      "Shh. Later. Pay your taxe": 'worried',
      "Take this memory of it. S": 'sad'
    }
  },
  'Church Builder': {
    skin: 'tan', jaw: 'round', nose: 'broad', hair: BROWN, moustache: true, beard: 'wisp', thick: true,
    body: B => { plain(['#4c5424', '#788038', '#9ca850'], '#e8dcc0')(B); apron(B, '#d8d0c4'); },
    hat: under(hat(H => {
      H.B('#e8dcc0', [[24, 28], [26, 12], [36, 6], [56, 6], [66, 12], [68, 28], [46, 23]]);
      H.B('#fffaf0', [[42, 8], [58, 8], [64, 14], [50, 13]]); H.L('#b8a888', [[24, 25], [46, 19], [68, 25]], 2);
    })),
    item: lift(0, B => { B.L(WOOD[1], [[62, 88], [74, 70]], 5); B.L(STEEL[2], [[74, 70], [82, 64]], 3); B.B(GOLD, [[68, 78], [88, 74], [88, 92], [68, 94]]); B.L('#fff0a0', [[70, 80], [86, 77]], 2); hand(B, 60, 90, TANH); }),
    moods: {
      "Gold pays for churches he": 'happy',
      "See the gold on that alta": 'happy'
    }
  },
  'Enslaved Miner': {
    skin: 'deep', jaw: 'square', nose: 'broad', hair: BLACK, thick: true, lidded: true, stubble: true,
    body: B => { tunic(B, ['#5c5448', '#8c8472', '#b4ac98']); B.P('#3c3830', [[20, 76], [28, 74], [26, 86], [20, 84]]); },
    hat: (H, h) => { short(H, h); H.L('#e8dcc0', [[25, 29], [44, 23], [66, 28]], 3); },
    item: lift(0, B => { B.O('#8c5434', 72, 86, 14, 5); B.O('#6c8ca8', 72, 85, 11, 3.4); B.D('#fff0a0', 68, 85, 2, 2); B.D('#fff0a0', 76, 86, 2, 2); hand(B, 56, 92, DEEP); }),
    moods: {
      "I wash gold all day for m": 'sad',
      "By 1775 more than half th": 'sad',
      "The water is cold. The wo": 'sad'
    }
  },
  'Jesuit Father': {
    skin: 'rosy', jaw: 'narrow', nose: 'long', hair: BROWN, beard: 'jaw', moustache: true, lidded: true, iris: '#2c5080',
    body: B => { habit(['#14101a', '#2a2234', '#453a54'])(B); B.L('#fffaf0', [[36, 66], [46, 72], [56, 66]], 3); B.O(GOLD, 46, 88, 3); },
    hat: under(biretta),
    item: lift(2, B => { book(B, ['#14101a', '#2a2234'], 56, 70); B.L(GOLD, [[62, 78], [76, 76]], 2); hand(B, 62, 90, ROSY); }),
    moods: {
      "Here is a puzzle for you,": 'happy',
      "Well reasoned. Take this,": 'happy',
      "Pombal will drive us out ": 'worried'
    }
  },
  'Enslaved Mill Worker': {
    skin: 'deep', jaw: 'wide', nose: 'broad', hair: BLACK, thick: true, brow: true,
    body: B => { tunic(B, ['#8a7c6c', '#d8ccb0', '#f4ead0']); B.L('#8c5434', [[24, 70], [34, 92]], 4); },
    hat: (H, h) => { short(H, h); H.B('#c8262c', [[24, 30], [24, 18], [34, 10], [58, 10], [68, 18], [68, 30], [58, 25], [44, 23], [32, 26]]); H.L('#8c1420', [[25, 26], [46, 20], [67, 26]], 2); },
    item: lift(0, B => { for (const [x, dx] of [[60, -3], [70, 0], [80, 3]]) { B.L('#6a8a3a', [[x, 92], [x + dx, 50]], 4); B.L('#3c5424', [[x, 74], [x + dx + 2, 74]], 1); } hand(B, 62, 92, DEEP); }),
    moods: {
      "About 7,000 Africans are ": 'sad',
      "The mill never stops in t": 'sad'
    }
  },
  'Sugar Planter': {
    skin: 'rosy', jaw: 'round', nose: 'broad', hair: GINGER, moustache: true, beard: 'jaw', thick: true, iris: '#2c5080',
    body: B => { plain(['#d8d0c4', '#f1ece0', '#fffaf0'], '#b8a8a8')(B); B.L('#c8262c', [[16, 84], [76, 84]], 4); B.B('#f4ead0', [[30, 66], [46, 72], [62, 66]]); },
    hat: under(sombrero(['#c8b890', '#e8dcc0', '#fffaf0'], '#8c1420')),
    item: lift(2, B => { B.L(WOOD[1], [[72, 92], [76, 64]], 3); B.O(GOLD, 76, 62, 3.4); B.B('#f4ead0', [[56, 80], [78, 80], [76, 92], [58, 92]]); hand(B, 58, 92, ROSY); }),
    moods: {
      "About 150 sugar plantatio": 'happy'
    }
  },
  'Dyewood Trader': {
    skin: 'tan', jaw: 'narrow', nose: 'hooked', hair: BLACK, moustache: true, lidded: true, earring: GOLD,
    body: B => { plain(['#7a1428', '#b02038', '#d4485c'], '#fffaf0')(B); B.L('#fffaf0', [[34, 70], [46, 78], [58, 70]], 2); },
    hat: under(beret(['#8c1420', '#c8262c', '#e85850'], '#fffaf0')),
    item: lift(0, B => { B.L('#8c1c28', [[56, 92], [84, 60]], 7); B.L('#c8262c', [[58, 90], [84, 62]], 3); B.O('#5c0c18', 85, 59, 4.2); B.O('#d8503c', 85, 58, 2.4); hand(B, 58, 90, TANH); }),
    moods: {
      "The red dye sells well in": 'happy'
    }
  },
  'Portuguese Sailor': {
    skin: 'rosy', jaw: 'wide', nose: 'broad', hair: BROWN, stubble: true, thick: true,
    body: B => { tunic(B, ['#28486c', '#3f6fa8', '#6090c8']); for (let y = 74; y < 92; y += 6) B.L('#f4ead0', [[16, y], [76, y + 1]], 2); },
    hat: under(barretina),
    item: lift(0, B => { paddle(B, 76); hand(B, 74, 86, ROSY); }),
    moods: {}
  },
  // ---- townsfolk
  'Cathedral Priest': {
    skin: 'light', jaw: 'round', nose: 'hooked', hair: GREY, old: true, bald: true,
    body: B => { habit(['#3c2c20', '#5a4a3a', '#7c6a58'])(B); B.L(BRASS[1], [[46, 74], [46, 90]], 4); B.L(BRASS[1], [[40, 79], [52, 79]], 3); },
    hat: tonsure,
    moods: { 'In Spanish': 'happy' }
  },
  'Andean Noble': {
    skin: 'brown', jaw: 'long', nose: 'hooked', hair: BLACK, earring: GOLD, thick: true,
    body: B => { unkuFolk(['#1c4c3c', '#2f6a5a', '#4c8c78'], '#e8c450')(B); ruff(B); },
    hat: (H, h) => { bob(H, h); beret(['#24140c', '#3a2a22', '#5c4438'], '#e8c450')(H, h); },
    item: B => staff(B, 77, (b, x) => hand(b, x - 2, 77, BRWN)),
    moods: { 'The Spanish': 'worried' }
  },
  'Household Clerk': {
    skin: 'tan', jaw: 'narrow', nose: 'straight', hair: BLACK, moustache: true, lidded: true,
    body: B => tunic(B, ['#54381c', '#7a5a3a', '#9c7c58']),
    hat: under(beret(['#24140c', '#3a2a22', '#5c4438'])),
    item: B => { book(B, ['#4c2c18', '#8a5434'], 58, 72); quill(B); },
    moods: { 'Early conquerors': 'happy' }
  },
  'Creole Lady': {
    skin: 'light', jaw: 'narrow', nose: 'small', hair: BROWN, female: true, earring: GOLD,
    body: B => { tunic(B, ['#1c2444', '#2a3a6a', '#48588c']); ruff(B); },
    hat: veil(['#14121c', '#22202e', '#404058']),
    moods: { 'Spain rules us': 'angry' }
  },
  'Mission Friar': {
    skin: 'light', jaw: 'gaunt', nose: 'long', hair: SALT, old: true, beard: 'jaw', moustache: true, bald: true,
    body: B => { habit(['#48403c', '#6a6058', '#8c8278'])(B); cordBelt(B); },
    hat: tonsure,
    item: lift(6, B => book(B, ['#801c24', '#b8312a'], 58, 80)),
    moods: { 'Friars baptized': 'happy' }
  },
  'Old Soldier': {
    skin: 'tan', jaw: 'square', nose: 'broad', hair: WHITE, old: true, beard: 'full', thick: true,
    body: armour(['#24242c', '#3a3a44', '#585864']),
    hat: morion,
    item: B => sword(B),
    moods: { 'Spain had': 'worried' }
  },
  'Mestiza Mother': {
    skin: 'tan', jaw: 'soft', nose: 'small', hair: BLACK, female: true, earring: GOLD,
    body: lliclla(['#54285c', '#7a4a8a', '#9c6cac'], ['#1c6448', '#2f8a6a', '#4cac8c']),
    hat: under(wrap(['#b08418', '#e8c450', '#fff0a0'], '#2f8a6a', [34, 6])),
    back: fall, item: twBasket,
    moods: { 'Wheat, cattle': 'happy' }
  },
  'Fleet Sailor': {
    skin: 'tan', jaw: 'wide', nose: 'broad', hair: WHITE, old: true, beard: 'jaw', moustache: true,
    body: B => { tunic(B, ['#807868', '#a8a090', '#c8c0b0']); strap(B, LEATHER[1]); },
    hat: knit(['#585460', '#8a8478', '#aca89c']),
    item: twRope,
    moods: { 'Spain learned': 'happy' }
  },
  'Merchant of the Guild': {
    skin: 'light', jaw: 'round', nose: 'long', hair: BROWN, moustache: 'big',
    body: furred(['#301824', '#4a2a3a', '#6c4858'], GOLD),
    hat: under(beret(['#14121c', '#22202e', '#404058'], '#e8b84a')),
    item: B => book(B, ['#1c3c24', '#2c6440'], 58, 72),
    moods: { 'A few merchant': 'worried' }
  },
  'Dockside Mother': {
    skin: 'deep', jaw: 'soft', nose: 'broad', hair: BLACK, female: true, earring: GOLD,
    body: B => { tunic(B, ['#801c24', '#b8312a', '#d85040']); B.L('#e8c450', [[34, 66], [45, 76], [56, 66]], 4); },
    hat: under(wrap(['#28486c', '#3f6aa8', '#6090c8'], '#e8c450', [58, 4])),
    moods: { 'African men and': 'sad' }
  },
  'Fort Gunner': {
    skin: 'tan', jaw: 'square', nose: 'straight', hair: BROWN, moustache: 'big', stubble: true,
    body: B => { armour(['#781c18', '#b8312a', '#d85040'])(B); strap(B, '#e8c450'); },
    hat: morion,
    item: B => { B.L(WOOD[1], [[86, 94], [76, 68]], 7); B.L('#4a4660', [[78, 74], [68, 44]], 5); B.L('#8c88a4', [[76, 66], [69, 46]], 2); hand(B, 81, 82, TANH); },
    moods: { 'English, French': 'worried' }
  },
  'Trade Clerk': {
    skin: 'light', jaw: 'long', nose: 'long', hair: BLACK, beard: 'goatee', eyeW: 9,
    body: official(['#3c3c2c', '#5c5c44', '#7c7c60'], BRASS[1]),
    hat: under(ribbonCap(['#4c1420', '#7a1f2b', '#9c3840'])),
    item: B => scroll(B, 58, 70), glasses: '#4a4660',
    moods: { 'All legal cargo': 'happy' }
  },
  'Lawyer': {
    skin: 'tan', jaw: 'narrow', nose: 'hooked', hair: BLACK, moustache: 'big',
    body: B => { tunic(B, BLACKCLOTH); B.B('#f4f1e8', [[30, 65], [46, 70], [62, 65], [56, 74], [46, 72], [36, 74]]); },
    hat: biretta,
    item: B => quill(B),
    moods: { 'Our officials': 'happy' }
  },
  'Planter': {
    skin: 'rosy', jaw: 'wide', nose: 'small', hair: GINGER, moustache: 'big',
    body: B => { tunic(B, ['#c0b4a8', '#f4f1e8', '#fffaf0']); B.L('#7a6a52', [[24, 70], [34, 92]], 7); B.L('#7a6a52', [[66, 70], [58, 92]], 7); },
    hat: sombreroFolk(['#b8a888', '#e8dcc0', '#fffaf0'], '#801c24'),
    item: B => book(B, ['#4c2c18', '#8a5434'], 58, 74),
    moods: { 'Brazil was the': 'happy' }
  },
  'Mill Worker': {
    skin: 'deep', jaw: 'square', nose: 'broad', hair: BLACK, thick: true, stubble: true,
    body: B => tunic(B, ['#b8b0a0', '#e8e0d0', '#fffaf0']),
    hat: (H, h) => { curls(H, h); bandOn('#d6432e', 5)(H, h); },
    item: B => { for (const x of [66, 73, 80]) { B.L('#6a8a3a', [[x - 2, 94], [x + 4, 56]], 5); for (const y of [66, 78]) B.D('#c8d480', x, y, 5, 2); } hand(B, 72, 85, DEEP); },
    moods: { 'Cane must be': 'sad' }
  }
  // ---- end townsfolk
};

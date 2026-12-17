// Chapter 11's faces (the transformation of the West: Wittenberg, Florence,
// England, London, Versailles and the Yorkshire cloth towns). Framing and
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
const twCup = B => { B.B('#8c4c2c', [[63, 74], [81, 73], [77, 86], [67, 86]]); B.L('#d89060', [[64, 75], [80, 74]], 3); B.O('#d68c5a', 72, 86, 6, 4); };
const sombreroFolk = (c, band = '#8c2838') => hat(H => {
  H.B(c[1], [[28, 24], [30, 10], [39, 4], [52, 4], [61, 10], [63, 24]]);
  H.L(band, [[29, 19], [45, 16], [62, 19]], 4);
  H.B(c[1], [[9, 27], [22, 20], [45, 18], [69, 20], [82, 27], [66, 29], [45, 25], [24, 29]]);
  H.L(c[2], [[16, 25], [30, 21], [52, 20], [74, 24]], 2);
  H.L(c[0], [[16, 28], [30, 26], [45, 23], [62, 25], [76, 28]]);
});

export default {
  // ------------------------------------------------------------ Wittenberg
  'Martin Luther': {
    skin: 'rosy', jaw: 'round', nose: 'broad', hair: SALT, thick: true, lidded: true, iris: '#3c2418',
    body: B => { habit(['#14101a', '#2a2234', '#453a54'])(B); B.L('#fffaf0', [[36, 66], [46, 72], [56, 66]], 3); },
    hat: tonsure,
    item: lift(2, B => { book(B, ['#3c2418', '#6c4428'], 56, 70); B.L(GOLD, [[62, 80], [76, 78]], 2); hand(B, 62, 90, ROSY); }),
    moods: {
      "It is 1517. A papal repre": 'worried',
      "God cannot be bought. Onl": 'angry',
      "All four! The whole town ": 'happy',
      "Monks should leave the mo": 'angry',
      "Take this. It fell out of": 'surprised',
      "I never wanted to break C": 'sad'
    }
  },
  'Printer': {
    skin: 'tan', jaw: 'wide', nose: 'broad', hair: BROWN, stubble: true, thick: true,
    body: B => { plain(['#4c4034', '#7c6c58', '#a8947c'], '#c8b8a8')(B); apron(B, '#2a2430'); },
    hat: (H, h) => { short(H, h); flatCap(['#2a2430', '#3c3448', '#58506c'])(H, h); H.D('#14101a', 56, 52, 3, 2); H.D('#14101a', 33, 55, 2, 2); },
    item: lift(0, B => { for (let i = 0; i < 5; i++) B.P(i % 2 ? '#c8c4d8' : '#e4e0f0', [[56 + i * 6, 72], [62 + i * 6, 72], [62 + i * 6, 88], [56 + i * 6, 88]]); B.L('#14101a', [[56, 72], [86, 72]], 1); hand(B, 56, 90, TANH); }),
    moods: {
      "Movable type! Little meta": 'happy',
      "Fresh off the press. Mind": 'happy'
    }
  },
  'German Prince': {
    skin: 'light', jaw: 'long', nose: 'long', hair: GINGER, beard: 'jaw', thick: true, iris: '#2c5080',
    body: B => { furred(['#5c1428', '#8c1c38', '#b0344c'], ['#6c5440', '#a08868', '#d0bc98'])(B); B.L(GOLD, [[30, 68], [46, 80], [62, 68]], 3); B.O('#2f7d6d', 46, 82, 3); },
    hat: under(beret(['#5c1428', '#8c1c38', '#b0344c'], '#fffaf0')),
    item: B => sword(B, 80),
    moods: {
      "A monk against the pope? ": 'surprised',
      "Luther wants the state to": 'happy',
      "Good. Luther has a friend": 'happy',
      "Independence from the emp": 'happy'
    }
  },
  'Peasant': {
    skin: 'tan', jaw: 'square', nose: 'broad', hair: BROWN, stubble: true,
    body: B => { tunic(B, ['#4c4034', '#7c6c58', '#a8947c']); B.L('#c8a064', [[22, 74], [60, 92]], 3); },
    hat: (H, h) => { shaggy(H, h); H.L('#5a3a22', [[25, 25], [46, 19], [67, 25]], 5); H.B('#5a3a22', [[27, 22], [34, 12], [58, 12], [65, 22], [46, 19]]); },
    item: lift(0, B => { B.L(WOOD[1], [[76, 92], [78, 44]], 4); for (const x of [72, 78, 84]) B.L(STEEL[1], [[78, 46], [x, 36]], 2); hand(B, 77, 84, TANH); }),
    moods: {
      "Luther says the pope's au": 'angry',
      "We will rise up. Luther i": 'angry',
      "A paper from the town? Re": 'worried'
    }
  },
  'Townsman': {
    skin: 'rosy', jaw: 'round', nose: 'small', hair: BROWN, moustache: true,
    body: B => { doublet(['#28365c', '#3f5c8c', '#6080b4'])(B); },
    hat: under(flatCap(['#14181c', '#2c3040', '#4c5468'])),
    item: lift(2, B => { B.B('#6c4428', [[56, 78], [80, 78], [78, 92], [58, 92]]); B.O(GOLD, 68, 85, 3); B.L('#3c2418', [[56, 78], [68, 72], [80, 78]], 2); }),
    moods: {
      "So a man who makes money ": 'happy'
    }
  },
  'Monk': {
    skin: 'tan', jaw: 'soft', nose: 'straight', hair: SALT, old: true, lidded: true,
    body: B => { habit(['#4c3820', '#7c5c34', '#a8844c'])(B); cordBelt(B, '#e8dcc0'); },
    hat: tonsure,
    item: lift(0, B => { B.L(WOOD[0], [[60, 84], [60, 76]], 2); for (let i = 0; i < 6; i++) B.O(WOOD[1], 64 + i * 3.4, 86 - Math.sin(i * 0.5) * 3, 2.4); hand(B, 62, 90, TANH); }),
    moods: {
      "Luther says monasticism i": 'worried',
      "I have prayed here twenty": 'worried',
      "Brother Martin was a monk": 'surprised'
    }
  },
  'Student': {
    skin: 'light', jaw: 'narrow', nose: 'small', hair: BLACK, eyeW: 10, iris: '#2c5080',
    body: B => { gown(['#14181c', '#24303c', '#3c4c5c'], '#c8c4d8')(B); },
    hat: bob,
    item: lift(2, B => { book(B, ['#2c5080', '#4c78b0'], 56, 70); hand(B, 62, 90, LIGHT); }),
    moods: {
      "Now the pope has rebuffed": 'happy'
    }
  },
  'Engaged Couple': {
    skin: 'rosy', jaw: 'soft', nose: 'small', hair: FAIR, female: true,
    body: B => { plain(['#6c3050', '#a84c78', '#d070a0'], '#fffaf0')(B); B.L('#f1ece0', [[34, 70], [46, 78], [58, 70]], 2); },
    back: fall,
    hat: (H, h) => { neat(H, h); H.L(h[1], [[27, 28], [25, 46], [28, 62]], 6, 3); H.O('#fffaf0', 36, 18, 2.4); H.O('#e85850', 44, 15, 2.2); H.O('#fffaf0', 52, 16, 2.4); H.O('#e85850', 60, 21, 2.2); },
    item: lift(2, B => { B.O('#fffaf0', 70, 82, 4); B.O('#e85850', 78, 84, 4); B.O('#ff9028', 72, 90, 3.6); B.L('#3c5424', [[70, 90], [70, 96]], 2); }),
    moods: {
      "Protestant preachers say ": 'happy'
    }
  },
  'Echo: Calvinist': {
    skin: 'light', jaw: 'gaunt', nose: 'long', hair: GHOSTHAIR, beard: 'jaw', old: true, lidded: true, iris: '#8cb4e0',
    body: B => { gown(['#54607c', '#8896b4', '#c0cce0'], '#f4f8ff')(B); ruff(B, '#f4f8ff'); },
    hat: under(tallHat(['#3c4864', '#6c7c9c', '#9cacc8'], '#dce6f4')),
    item: lift(2, B => { book(B, ['#54607c', '#8896b4'], 58, 70); B.L('#dce6f4', [[64, 78], [76, 76]], 2); hand(B, 62, 90, GHOST); }),
    moods: {}
  },
  'Echo: Jesuit': {
    skin: 'light', jaw: 'narrow', nose: 'straight', hair: GHOSTHAIR, beard: 'goatee', moustache: true, lidded: true, iris: '#8cb4e0',
    body: B => { habit(['#3c4864', '#6c7c9c', '#9cacc8'])(B); B.L('#f4f8ff', [[36, 66], [46, 72], [56, 66]], 3); B.O('#dce6f4', 46, 86, 3); B.L('#dce6f4', [[46, 78], [46, 92]], 1); },
    hat: under(biretta),
    item: lift(0, B => { book(B, ['#3c4864', '#8896b4'], 58, 70); hand(B, 62, 90, GHOST); }),
    moods: {}
  },
  'Miner': {
    skin: 'brown', jaw: 'wide', nose: 'broad', hair: BLACK, stubble: true, thick: true,
    body: B => { tunic(B, ['#4c3c30', '#7c6450', '#a08868']); B.L('#c8a064', [[22, 74], [62, 92]], 3); for (const [x, y] of [[28, 82], [60, 86]]) B.O('#3c2c20', x, y, 4, 2.6); },
    hat: (H, h) => { short(H, h); candleCap(['#2c2418', '#4c4030', '#6c5c44'])(H, h); mudDab(H); },
    item: lift(0, B => { B.L(WOOD[1], [[76, 92], [82, 56]], 4); B.P('#8c88a4', [[74, 52], [92, 48], [90, 58], [76, 62]]); hand(B, 78, 86, BRWN); }),
    moods: {
      "Ideas from trade with Asi": 'happy'
    }
  },

  // ------------------------------------------------------------ Florence
  'Ruler of Florence': {
    skin: 'tan', jaw: 'long', nose: 'hooked', hair: BLACK, lidded: true, thick: true, iris: '#3c2418',
    body: B => { gown(['#7a1428', '#b02038', '#d4485c'], GOLD)(B); B.L(GOLD, [[22, 80], [46, 88], [70, 78]], 3); B.O(GOLD, 46, 70, 3); },
    hat: under(hat(H => {   // the red cap of a Florentine
      H.B('#8c1420', [[24, 28], [24, 14], [34, 7], [56, 7], [66, 14], [68, 28], [46, 23]]);
      H.B('#c83040', [[40, 9], [56, 9], [62, 15], [50, 13]]);
      H.L('#5c0c18', [[24, 24], [46, 18], [68, 24]], 3); H.B('#5c0c18', [[62, 16], [76, 20], [78, 34], [70, 28]]);
    })),
    item: lift(0, B => { scroll(B, 52, 70, GOLD); hand(B, 58, 88, TANH); }),
    moods: {
      "Welcome to Florence. I do": 'happy',
      "All three delivered. That": 'happy',
      "Here. It glowed in my let": 'happy'
    }
  },
  "Ruler's Secretary": {
    skin: 'light', jaw: 'narrow', nose: 'long', hair: BROWN, glasses: '#6c4420', lidded: true,
    body: B => { plain(['#14181c', '#2c3040', '#4c5468'], '#c8c4d8')(B); },
    hat: (H, h) => { bob(H, h); },
    item: lift(2, B => { for (let i = 0; i < 3; i++) B.P(i % 2 ? '#f4ead0' : '#fffaf0', [[54 + i * 4, 74 - i * 2], [78 + i * 4, 72 - i * 2], [80 + i * 4, 90 - i * 2], [56 + i * 4, 92 - i * 2]]); B.O('#c8262c', 72, 84, 3); quill(B, 90); hand(B, 56, 92, LIGHT); }),
    moods: {
      "So many letters. Diplomac": 'worried'
    }
  },
  'Ambassador from Venice': {
    skin: 'rosy', jaw: 'long', nose: 'straight', hair: GINGER, beard: 'jaw', moustache: true, thick: true, iris: '#2c5080',
    body: B => { gown(['#1c3c5c', '#2c5c8c', '#4c80b4'], '#f4ead0')(B); },
    hat: under(chaperon(['#1c3c5c', '#2c5c8c', '#4c80b4'], false)),
    moods: {}
  },
  'Ambassador from Milan': {
    skin: 'tan', jaw: 'wide', nose: 'broad', hair: BLACK, moustache: 'big', lidded: true,
    body: B => { doublet(['#3c1c4c', '#5c2c78', '#8048a0'])(B); B.L(GOLD, [[30, 68], [46, 78], [62, 68]], 2); },
    hat: under(beret(['#3c1c4c', '#5c2c78', '#8048a0'], '#fffaf0')),
    moods: {
      "Wars between the city-sta": 'worried'
    }
  },
  'Ambassador from Rome': {
    skin: 'light', jaw: 'soft', nose: 'hooked', hair: SALT, old: true, stubble: false, lidded: true,
    body: B => { gown(['#7a1428', '#b02038', '#d4485c'], '#fffaf0')(B); B.B('#fffaf0', [[28, 70], [46, 82], [64, 70], [60, 66], [46, 74], [32, 66]]); },
    hat: under(skull(['#7a1428', '#b02038', '#d4485c'], '#7a1428')),
    item: lift(0, B => { B.L(GOLD, [[74, 92], [74, 56]], 3); B.L(GOLD, [[68, 64], [80, 64]], 3); B.L(GOLD, [[70, 58], [78, 58]], 3); hand(B, 74, 88, LIGHT); }),
    moods: {}
  },
  'Army Captain': {
    skin: 'tan', jaw: 'square', nose: 'straight', hair: BLACK, moustache: 'big', beard: 'goatee', thick: true,
    body: B => { armour(['#3c1424', '#6c2038', '#94384c'])(B); B.L('#f4d03f', [[16, 82], [74, 82]], 3); },
    hat: under(sallet),
    item: B => sword(B, 80),
    moods: {}
  },
  'Leonardo da Vinci': {
    skin: 'light', jaw: 'long', nose: 'straight', hair: GREY, beard: 'long', moustache: true, old: true, lidded: true, iris: '#3c6c8c',
    body: B => { gown(['#5c1c34', '#9c3858', '#c4607c'], '#e8dcc0')(B); },
    back: (H, h) => H.B(h[1], [[20, 36], [24, 12], [46, 6], [68, 12], [72, 36], [74, 60], [64, 70], [58, 56], [30, 56], [24, 68], [18, 56]]),
    hat: (H, h) => { sleek(H, h); beret(['#5c1c34', '#9c3858', '#c4607c'])(H, h); },
    item: lift(2, B => { B.P('#f4ead0', [[54, 72], [82, 68], [84, 90], [56, 94]]); B.L('#6c4420', [[58, 78], [78, 75]]); B.O('#8c6840', 68, 84, 5, 4); B.L('#6c4420', [[64, 80], [72, 88]]); quill(B, 78); hand(B, 58, 92, LIGHT); }),
    moods: {
      "Real. Alive. Not a flat s": 'happy',
      "Take this, from my desk. ": 'happy'
    }
  },
  'Michelangelo': {
    skin: 'rosy', jaw: 'square', nose: 'broad', hair: BLACK, beard: 'full', moustache: true, thick: true, lidded: true,
    body: B => { plain(['#6c6460', '#b8b0a8', '#e4dcd4'], '#e8dcc0')(B); apron(B, '#d8d0c4'); for (const [x, y] of [[30, 82], [52, 88], [40, 90]]) B.D('#fffaf0', x, y, 3, 2); },
    hat: under(hat(H => {   // a paper hat of a stone cutter, dusted white
      H.B('#e8e0d0', [[26, 26], [27, 12], [38, 6], [56, 6], [65, 12], [66, 26], [46, 22]]);
      H.B('#fffaf0', [[42, 8], [56, 8], [62, 14], [50, 13]]); H.L('#b8b0a0', [[26, 24], [46, 19], [66, 24]], 2);
    })),
    item: lift(0, B => { B.L(WOOD[1], [[62, 86], [76, 70]], 5); B.L(STEEL[2], [[76, 70], [86, 62]], 3); B.B('#e4dcd4', [[66, 70], [88, 66], [90, 92], [68, 94]]); hand(B, 62, 88, ROSY); }),
    moods: {
      "Look at this statue. The ": 'happy'
    }
  },
  'Niccolo Machiavelli': {
    skin: 'light', jaw: 'narrow', nose: 'long', hair: BLACK, moustache: true, lidded: true, iris: '#3c2418', brow: true,
    body: B => { gown(['#14181c', '#24303c', '#3c4c5c'], '#c8c4d8')(B); B.L('#8c1c28', [[34, 66], [46, 76], [58, 66]], 2); },
    hat: under(beret(['#8c1420', '#c83040', '#e85850'])),
    item: lift(2, B => { book(B, ['#14181c', '#3c4c5c'], 58, 70); B.L(GOLD, [[62, 78], [76, 76]], 1); hand(B, 62, 90, LIGHT); }),
    moods: {
      "A realist after my own he": 'happy',
      "Wishful thinking. Try aga": 'angry'
    }
  },
  'Echo of Petrarch': {
    skin: 'light', jaw: 'narrow', nose: 'long', hair: GHOSTHAIR, old: true, lidded: true, iris: '#8cb4e0', moustache: 'big',
    body: B => { gown(['#54607c', '#8896b4', '#c0cce0'], '#f4f8ff')(B); },
    hat: under(laurel),
    item: lift(2, B => { scroll(B, 52, 70, '#dce6f4'); hand(B, 58, 88, GHOST); }),
    moods: {
      "That is humanism. Humanki": 'happy'
    }
  },
  'Echo of Boccaccio': {
    skin: 'light', jaw: 'round', nose: 'small', hair: GHOSTHAIR, beard: 'wisp', moustache: true, iris: '#8cb4e0',
    body: B => { doublet(['#54607c', '#8896b4', '#c0cce0'])(B); },
    hat: under(chaperon(['#6c7c9c', '#a8b8d0', '#dce6f4'], false)),
    item: lift(2, B => { quill(B, 76); hand(B, 66, 90, GHOST); }),
    moods: {
      "I write in Italian, not o": 'happy'
    }
  },
  'Banker': {
    skin: 'rosy', jaw: 'round', nose: 'broad', hair: SALT, beard: 'jaw', moustache: true, thick: true,
    body: B => { furred(['#1c3c24', '#2c6440', '#48905c'], ['#4c3c30', '#7c6850', '#a89478'])(B); B.O(GOLD, 46, 82, 3); },
    hat: under(chaperon(['#14301c', '#245238', '#3c7850'], true)),
    item: lift(2, B => { for (const [x, y] of [[60, 88], [68, 84], [76, 88], [64, 80], [72, 78]]) coin(B, x, y); hand(B, 56, 92, ROSY); }),
    moods: {}
  },

  // ------------------------------------------------------------ Durham, England
  'Schoolmaster': {
    skin: 'light', jaw: 'narrow', nose: 'long', hair: GREY, beard: 'wisp', old: true, glasses: '#6c4420', lidded: true,
    body: B => { gown(['#14101a', '#24202c', '#423c50'], '#f4f4f8')(B); ruff(B); },
    hat: under(skull(['#14101a', '#24202c', '#423c50'])),
    item: lift(2, B => { book(B, ['#4c3c30', '#7c6850'], 56, 70); B.L(WOOD[1], [[84, 92], [78, 52]], 3); hand(B, 62, 90, LIGHT); }),
    moods: {
      "Five primers are scattere": 'worried',
      "Five books for the school": 'worried',
      "Five books! Printing and ": 'happy',
      "By 1630, nearly half of D": 'happy'
    }
  },
  "Queen's Herald": {
    skin: 'rosy', jaw: 'square', nose: 'straight', hair: GINGER, moustache: 'big', thick: true, iris: '#2c5080',
    body: B => { doublet(['#7a1428', '#b02038', '#d4485c'])(B); B.P('#f4d03f', [[28, 72], [62, 72], [62, 90], [28, 90]]); B.P('#2c5c8c', [[32, 76], [58, 76], [58, 86], [32, 86]]); B.O('#f4d03f', 45, 81, 3); },
    hat: under(beret(['#14301c', '#2c6440', '#48905c'], '#fffaf0')),
    item: lift(0, B => { B.L('#dcc080', [[74, 92], [76, 44]], 4); B.L(GOLD, [[76, 46], [78, 56]], 2); B.P('#b02038', [[74, 46], [92, 50], [88, 62], [74, 58]]); hand(B, 75, 86, ROSY); }),
    moods: {
      "God save Queen Elizabeth ": 'happy'
    }
  },
  'Player': {
    skin: 'tan', jaw: 'long', nose: 'hooked', hair: BLACK, moustache: true, beard: 'goatee', earring: GOLD, brow: true,
    body: B => { doublet(['#4c1c4c', '#8c3a8c', '#b86cb8'])(B); B.L('#f4d03f', [[18, 76], [72, 92]], 4); },
    hat: under(beret(['#4c1c4c', '#8c3a8c', '#b86cb8'], '#e85850')),
    item: lift(0, B => { B.B('#f4ead0', [[56, 70], [80, 68], [80, 84], [68, 94], [56, 84]]); B.L('#14101a', [[62, 76], [74, 76]], 2); B.L('#14101a', [[62, 82], [74, 82]], 2); hand(B, 56, 90, TANH); }),
    moods: {
      "Our company plays classic": 'happy'
    }
  },
  'Farmer': {
    skin: 'rosy', jaw: 'wide', nose: 'broad', hair: BROWN, stubble: true, thick: true,
    body: B => { plain(['#5c4a24', '#8c7438', '#b89c58'], '#e8dcc0')(B); },
    hat: under(hat(H => {   // a felt hat with a rounded crown
      H.B('#5c4a30', [[26, 26], [27, 11], [38, 5], [56, 5], [65, 11], [66, 26], [46, 22]]);
      H.B('#8c7450', [[42, 7], [56, 7], [62, 13], [50, 12]]);
      H.B('#5c4a30', [[10, 28], [26, 21], [46, 19], [66, 21], [82, 28], [66, 31], [46, 27], [26, 31]]);
    })),
    item: lift(0, B => { B.B('#b8bcd0', [[56, 76], [84, 76], [80, 92], [60, 92]]); B.O('#eceef8', 70, 76, 14, 3); B.L('#6c708c', [[62, 84], [78, 84]], 2); hand(B, 58, 90, ROSY); }),
    moods: {
      "My grandfather slept on t": 'happy',
      "A fine row of pewter in t": 'happy'
    }
  },
  'Beggar': {
    skin: 'brown', jaw: 'gaunt', nose: 'long', hair: SALT, stubble: true, old: true, lidded: true, rimOk: true,
    body: B => { tunic(B, ['#4c4840', '#6c685c', '#8c887c']); B.P('#3c3830', [[20, 76], [28, 74], [26, 86], [20, 84]]); B.P('#7c685c', [[58, 80], [68, 78], [66, 90], [58, 88]]); },
    hat: (H, h) => { shaggy(H, h); bags(H, '#4c3028'); },
    item: lift(0, B => { B.B('#6c5c44', [[56, 80], [78, 80], [74, 92], [60, 92]]); B.L('#8c7c60', [[56, 80], [78, 80]], 2); hand(B, 56, 88, BRWN); }),
    moods: {
      "Prices went up and up. I ": 'sad',
      "People say the poor are l": 'angry',
      "More of us on the roads e": 'sad'
    }
  },
  'Old Widow': {
    skin: 'light', jaw: 'gaunt', nose: 'hooked', hair: GREY, female: true, old: true, lidded: true,
    body: B => { tunic(B, ['#14101a', '#2a2430', '#463e54']); shawl(B, ['#3c3444', '#5c5470', '#7c7494']); },
    hat: mobCap('#d8d0c4', '#8c8478'),
    moods: {
      "My neighbors say I am a w": 'sad',
      "When the village has a ba": 'sad'
    }
  },
  'Leveler': {
    skin: 'tan', jaw: 'square', nose: 'straight', hair: BROWN, thick: true, iris: '#3c2418', brow: true,
    body: B => { plain(['#4c5424', '#788038', '#9ca850'], '#e8dcc0')(B); B.L('#e8701c', [[20, 70], [66, 92]], 4); },
    hat: (H, h) => { shaggy(H, h); H.L('#e8701c', [[25, 27], [44, 21], [66, 26]], 3); },
    item: lift(0, B => { B.P('#f4ead0', [[58, 66], [84, 64], [86, 92], [60, 94]]); for (const y of [72, 78, 84]) B.L('#2a1224', [[63, y], [80, y - 1]]); B.L('#2a1224', [[64, 89], [72, 88]], 2); hand(B, 62, 90, TANH); }),
    moods: {
      "It is 1648. We Levelers w": 'angry',
      "Three more! With them we ": 'happy',
      "Not quite. Think it throu": 'worried',
      "Equality! Today a petitio": 'happy'
    }
  },
  'Apprentice': {
    skin: 'rosy', jaw: 'round', nose: 'small', hair: FAIR, eyeW: 11, child: false,
    body: B => { tunic(B, ['#7c6c58', '#a8947c', '#d0bc98']); apron(B, '#e8dcc0'); },
    hat: (H, h) => { curls(H, h); flatCap(['#3c3028', '#5c4a3c', '#7c6a58'])(H, h); },
    moods: {
      "Sign? Gladly. My master v": 'happy',
      "My name is on it. My mast": 'worried'
    }
  },
  'Laborer': {
    skin: 'brown', jaw: 'wide', nose: 'broad', hair: BLACK, stubble: true, thick: true,
    body: B => { tunic(B, ['#5c5448', '#8c8472', '#b4ac98']); B.L('#c8a064', [[24, 70], [34, 92]], 4); B.L('#c8a064', [[68, 70], [58, 92]], 4); },
    hat: (H, h) => { short(H, h); H.L('#e8dcc0', [[25, 29], [44, 23], [66, 28]], 3); },
    item: lift(0, B => { B.L(WOOD[1], [[76, 92], [82, 50]], 4); B.P('#8c88a4', [[74, 46], [92, 44], [90, 56], [76, 56]]); hand(B, 78, 86, BRWN); }),
    moods: {
      "I own no land, so I work ": 'angry',
      "A man with no property. T": 'sad'
    }
  },
  'Weaver Widow': {
    skin: 'tan', jaw: 'soft', nose: 'small', hair: BROWN, female: true, lidded: true,
    body: B => { tunic(B, ['#28365c', '#3f5c8c', '#6080b4']); B.L('#f4eee4', [[32, 66], [46, 74], [60, 66]], 4); },
    hat: mobCap('#f4eee4', '#b8a8a8'),
    item: lift(2, B => { B.O('#e8dcc0', 70, 82, 8); B.L('#c8b890', [[64, 78], [76, 86]]); B.L('#c8b890', [[62, 84], [78, 80]]); hand(B, 62, 90, TANH); }),
    moods: {
      "My husband died in the wa": 'sad'
    }
  },
  'Agitator': {
    skin: 'rosy', jaw: 'gaunt', nose: 'hooked', hair: GINGER, moustache: true, beard: 'goatee', brow: true, iris: '#2c5080',
    body: B => { tunic(B, ['#5c1c1c', '#8c3028', '#b4503c']); B.L('#f4ead0', [[34, 66], [46, 74], [58, 66]], 3); },
    hat: (H, h) => { shaggy(H, h); H.B('#14101a', [[26, 22], [32, 12], [56, 12], [66, 22], [46, 19]]); },
    item: lift(0, B => { B.L(WOOD[1], [[72, 92], [76, 54]], 4); B.P(STEEL[1], [[74, 56], [92, 48], [90, 60], [76, 64]]); hand(B, 73, 86, ROSY); }),
    moods: {
      "We should cut off all the": 'angry',
      "Ahem. I mean that in a po": 'surprised'
    }
  },
  "Parliament's Soldier": {
    skin: 'tan', jaw: 'square', nose: 'straight', hair: BROWN, stubble: true,
    body: B => { armour(['#3c3c48', '#5c5c70', '#80809a'])(B); B.L('#e8701c', [[16, 70], [64, 92]], 5); },
    hat: under(morion),
    item: B => { B.L(WOOD[1], [[80, 92], [78, 28]], 4); B.L(STEEL[0], [[78, 30], [78, 16]], 4); B.P(STEEL[2], [[75, 24], [78, 14], [81, 24]]); },
    moods: {
      "The civil war has been ra": 'worried',
      "And Parliament against th": 'worried'
    }
  },
  'Pamphlet Seller': {
    skin: 'brown', jaw: 'long', nose: 'straight', hair: BLACK, moustache: true, eyeW: 10,
    body: B => { plain(['#4c3c30', '#7c6450', '#a08868'], '#e8dcc0')(B); B.L('#8c5434', [[22, 70], [56, 92]], 4); },
    hat: under(flatCap(['#5c1c1c', '#8c3028', '#b4503c'])),
    item: lift(0, B => { for (let i = 0; i < 4; i++) B.P(i % 2 ? '#f4ead0' : '#fffaf0', [[54 + i * 6, 70 + i], [66 + i * 6, 68 + i], [68 + i * 6, 90], [56 + i * 6, 92]]); B.L('#14101a', [[56, 78], [70, 76]]); hand(B, 56, 92, BRWN); }),
    moods: {
      "Pamphlets! In 1615 Joseph": 'happy',
      "In 1640 two women, signin": 'happy',
      "Sharp! Take this with the": 'happy',
      "Read all about it! Everyo": 'happy'
    }
  },

  // ------------------------------------------------------------ London
  'Newsletter Printer': {
    skin: 'light', jaw: 'round', nose: 'broad', hair: BROWN, moustache: true, thick: true,
    body: B => { plain(['#3c4048', '#5c6470', '#8890a0'], '#e8dcc0')(B); apron(B, '#e8e4dc'); B.D('#14101a', 30, 84, 3, 2); },
    hat: under(tricorn(['#2c2430', '#483c54', '#6c5a7c'], '#c8a438')),
    item: lift(0, B => { B.P('#f4ead0', [[56, 66], [84, 66], [86, 92], [58, 92]]); B.L('#14101a', [[62, 72], [80, 72]], 2); for (const y of [78, 83, 88]) B.L('#4c4458', [[62, y], [80, y]]); hand(B, 60, 92, LIGHT); }),
    moods: {
      "Newsletters! A new invent": 'happy',
      "Why ask a cunning man wit": 'happy',
      "All five! The owners will": 'happy',
      "People believe they can c": 'happy'
    }
  },
  'Cunning Man': {
    skin: 'tan', jaw: 'gaunt', nose: 'hooked', hair: SALT, beard: 'long', old: true, lidded: true, brow: true,
    body: B => { furred(['#3c2c4c', '#5c4a78', '#7c6a9c'], ['#4c4038', '#6c5c50', '#8c7c6c'])(B); B.O(GOLD, 38, 80, 2.6); B.O('#f4d03f', 54, 84, 2.6); },
    hat: under(hat(H => {
      H.B('#2c2038', [[27, 24], [31, 4], [46, -2], [61, 4], [64, 24]]); H.B('#4c3a60', [[38, 6], [48, 4], [54, 12], [42, 12]]);
      H.B('#2c2038', [[12, 28], [28, 21], [62, 21], [80, 28], [62, 30], [44, 27], [28, 30]]); H.O(GOLD, 38, 14, 2); H.O(GOLD, 52, 9, 2);
    })),
    item: lift(0, B => { B.L(WOOD[1], [[56, 92], [90, 62]], 3); B.L(WOOD[1], [[90, 62], [92, 54]], 2); B.L(WOOD[1], [[90, 62], [96, 62]], 2); hand(B, 62, 88, TANH); }),
    moods: {
      "That printer stole my tra": 'angry'
    }
  },
  'Isaac Newton': {
    skin: 'light', jaw: 'long', nose: 'long', hair: BROWN, lidded: true, iris: '#3c6c8c', brow: true,
    body: B => { gown(['#14181c', '#24303c', '#3c4c5c'], '#f1ece0')(B); },
    hat: wig(['#6c5c70', '#a8a0b0', '#e4dcd8']),
    item: lift(2, B => { B.O('#fffaf0', 72, 80, 9); B.O('#a8b8d0', 72, 80, 6); B.L('#14181c', [[66, 80], [78, 80]]); B.O('#c8262c', 72, 74, 2.4); hand(B, 62, 92, LIGHT); }),
    moods: {}
  },
  'Astronomer': {
    skin: 'tan', jaw: 'soft', nose: 'long', hair: GREY, beard: 'full', old: true, lidded: true, iris: '#3c2418',
    body: B => { gown(['#14204c', '#243c7c', '#4062a8'], '#f4d03f')(B); for (const [x, y] of [[30, 82], [60, 78], [40, 90]]) B.D('#f4d03f', x, y, 2, 2); },
    hat: under(skull(['#14204c', '#243c7c', '#4062a8'], '#f4d03f')),
    item: lift(0, B => { B.L(BRASS[1], [[50, 90], [90, 60]], 7); B.L(BRASS[2], [[52, 88], [88, 61]], 2); B.O(BRASS[0], 90, 60, 5, 5); B.O('#a8d8f0', 91, 60, 3); hand(B, 58, 90, TANH); }),
    moods: {
      "There! The planets go rou": 'happy'
    }
  },
  'Astrologer': {
    skin: 'rosy', jaw: 'narrow', nose: 'long', hair: BLACK, beard: 'goatee', moustache: true, brow: true, lidded: true,
    body: B => { gown(['#3c1c4c', '#5c2c78', '#8048a0'], '#f4d03f')(B); for (const [x, y] of [[28, 80], [62, 84]]) { B.D('#f4d03f', x, y, 3, 3); } },
    hat: under(hat(H => {   // a pointed cap sewn with stars
      H.B('#3c1c4c', [[28, 25], [34, 8], [44, 1], [52, 8], [62, 25], [46, 21]]); H.B('#5c2c78', [[38, 12], [44, 0], [48, 12]]);
      for (const [x, y] of [[40, 14], [48, 12], [46, 6], [52, 18]]) H.D('#f4d03f', x, y, 2, 2);
      H.L('#8048a0', [[27, 24], [46, 19], [62, 24]], 3);
    })),
    item: lift(0, B => { B.O('#f4ead0', 72, 78, 11); B.O('#f4ead0', 72, 78, 7); B.L('#3c1c4c', [[72, 70], [72, 86]]); B.L('#3c1c4c', [[64, 78], [80, 78]]); B.L('#3c1c4c', [[66, 72], [78, 84]]); hand(B, 60, 90, ROSY); }),
    moods: {
      "Horoscopes! Even the grea": 'happy',
      "His father abandoned them": 'sad'
    }
  },
  'Lecturer': {
    skin: 'brown', jaw: 'square', nose: 'straight', hair: BLACK, moustache: true, lidded: true, brow: true,
    body: B => { gown(['#14101a', '#2a2234', '#453a54'], '#f4f4f8')(B); },
    hat: wig(['#8c8498', '#d0c8d8', '#f4f0f8']),
    item: lift(2, B => { B.L(WOOD[1], [[84, 92], [80, 50]], 3); book(B, ['#2c5080', '#4c78b0'], 56, 72); hand(B, 62, 92, BRWN); }),
    moods: {
      "Welcome to the institute!": 'happy'
    }
  },
  'Physician': {
    skin: 'light', jaw: 'narrow', nose: 'hooked', hair: BLACK, beard: 'goatee', moustache: true, lidded: true,
    body: B => { gown(['#14101a', '#24202c', '#423c50'], '#f4f4f8')(B); B.B('#14101a', [[10, 92], [14, 72], [32, 66], [46, 70], [60, 66], [78, 72], [82, 92], [60, 88], [46, 92], [32, 88]]); B.B('#f4f4f8', [[34, 66], [46, 78], [58, 66], [54, 64], [46, 70], [38, 64]]); },
    hat: under(tallHat(['#14101a', '#2a2234', '#453a54'], '#14101a')),
    item: lift(2, B => { flask(B, 72, 80); hand(B, 62, 92, LIGHT); }),
    moods: {}
  },
  'Popular Healer': {
    skin: 'tan', jaw: 'round', nose: 'broad', hair: GREY, female: true, old: true, lidded: true,
    body: B => { tunic(B, ['#3c5424', '#5c7c3c', '#84a858']); shawl(B, ['#5c4a24', '#8c7438', '#b89c58']); },
    hat: (H, h) => { mobCap('#e8dcc0', '#a89880')(H, h); },
    item: lift(0, B => { for (const [x, dx] of [[60, -4], [68, 0], [76, 4]]) { B.L('#5c7c3c', [[x, 92], [x + dx, 66]], 2); B.O('#9cc868', x + dx, 66, 3, 4); } B.B('#8c5434', [[58, 82], [82, 82], [80, 94], [60, 94]]); hand(B, 56, 90, TANH); }),
    moods: {
      "The doctors call my herbs": 'angry'
    }
  },
  'Reader of Descartes': {
    skin: 'rosy', jaw: 'narrow', nose: 'straight', hair: BROWN, moustache: true, beard: 'wisp', iris: '#2c5080', eyeW: 10,
    body: B => { doublet(['#3c1424', '#6c2038', '#94384c'])(B); B.B('#f4ead0', [[28, 66], [38, 62], [46, 66], [54, 62], [64, 66], [54, 72], [46, 70], [38, 72]]); },
    hat: (H, h) => { flowing(H, h); },
    item: lift(2, B => { book(B, ['#3c2418', '#6c4428'], 56, 70); hand(B, 62, 90, ROSY); }),
    moods: {
      "This old schoolman says t": 'worried',
      "We won! Human reason can ": 'happy',
      "Here. I doubted this was ": 'happy',
      "I doubt, therefore I argu": 'happy'
    }
  },
  'Old Schoolman': {
    skin: 'light', jaw: 'long', nose: 'long', hair: WHITE, beard: 'long', old: true, lidded: true, brow: true,
    body: B => { habit(['#3c3c48', '#5c5c70', '#80809a'])(B); },
    hat: under(skull(['#14101a', '#2a2234', '#453a54'])),
    item: lift(0, B => { B.L(WOOD[1], [[72, 92], [76, 46]], 4); hand(B, 73, 86, LIGHT); book(B, ['#4c3c30', '#7c6850'], 54, 76); }),
    moods: {
      "The ancients were wise. W": 'angry'
    }
  },
  'Insurance Agent': {
    skin: 'tan', jaw: 'round', nose: 'small', hair: BLACK, moustache: true, glasses: '#2a1c14', eyeW: 9,
    body: B => { doublet(['#1c4c44', '#2f7d6d', '#48a48c'])(B); B.B('#f4ead0', [[30, 66], [46, 72], [62, 66], [58, 63], [46, 68], [34, 63]]); },
    hat: wig(['#8c8498', '#d0c8d8', '#f4f0f8']),
    item: lift(0, B => { B.P('#f4ead0', [[56, 68], [84, 66], [84, 92], [58, 92]]); B.L('#2a1224', [[62, 74], [78, 73]]); B.L('#2a1224', [[62, 80], [78, 79]]); B.O('#c8262c', 72, 86, 3.2); hand(B, 58, 90, TANH); }),
    moods: {}
  },
  'Magistrate': {
    skin: 'rosy', jaw: 'wide', nose: 'broad', hair: BROWN, thick: true, lidded: true,
    body: B => { gown(['#7a1428', '#9c2038', '#c4384c'], '#f4f4f8')(B); B.B('#f4f4f8', [[34, 66], [46, 80], [58, 66], [54, 64], [46, 72], [38, 64]]); },
    hat: wig(['#8c8498', '#d0c8d8', '#f4f0f8']),
    item: lift(0, B => { B.L(WOOD[0], [[60, 88], [76, 72]], 6); B.B(WOOD[1], [[70, 66], [86, 70], [82, 80], [66, 76]]); hand(B, 62, 90, ROSY); }),
    moods: {
      "Another witchcraft accusa": 'surprised',
      "Such claims are irrationa": 'angry'
    }
  },
  'John Locke': {
    skin: 'light', jaw: 'narrow', nose: 'long', hair: BROWN, lidded: true, iris: '#3c6c8c', brow: true,
    body: B => { plain(['#3c3028', '#5c4a3c', '#84705c'], '#f4ead0')(B); },
    hat: wig(['#6c5c70', '#a89cb0', '#e4dce8']),
    item: lift(2, B => { book(B, ['#2c4a28', '#4c7c48'], 56, 70); quill(B, 88); hand(B, 62, 90, LIGHT); }),
    moods: {}
  },
  'Deist Gentleman': {
    skin: 'rosy', jaw: 'soft', nose: 'straight', hair: GINGER, moustache: false, iris: '#2c5080',
    body: B => { doublet(['#1c3c5c', '#2c5c8c', '#4c80b4'])(B); B.B('#f4ead0', [[30, 66], [46, 74], [62, 66], [58, 63], [46, 69], [34, 63]]); },
    hat: under(tricorn(['#14181c', '#2c3040', '#4c5468'], '#c8c4d8')),
    item: lift(0, B => { B.O('#dcc080', 72, 82, 9); B.O('#fffaf0', 72, 82, 7); B.L('#14101a', [[72, 82], [72, 76]]); B.L('#14101a', [[72, 82], [77, 84]]); B.L('#8c6840', [[72, 73], [72, 66]], 2); hand(B, 62, 92, ROSY); }),
    moods: {}
  },
  'Bookseller': {
    skin: 'tan', jaw: 'wide', nose: 'broad', hair: SALT, beard: 'jaw', stubble: false, moustache: true, old: true,
    body: B => { plain(['#5c4a24', '#8c7438', '#b89c58'], '#e8dcc0')(B); apron(B, '#e8dcc0'); },
    hat: under(skull(['#5c1c1c', '#8c3028', '#b4503c'])),
    item: lift(2, B => { for (let i = 0; i < 3; i++) book(B, [['#2c5080', '#4c78b0'], ['#7a1428', '#b02038'], ['#2c4a28', '#4c7c48']][i], 52 + i * 8, 70 - i * 2); hand(B, 56, 92, TANH); }),
    moods: {
      "Easy manuals on the new s": 'happy',
      "The excitement has spread": 'happy'
    }
  },

  // ------------------------------------------------------------ Versailles, France
  'King Louis XIV': {
    skin: 'light', jaw: 'long', nose: 'hooked', hair: BLACK, moustache: true, lidded: true, thick: true, iris: '#3c2418',
    body: B => { furred(['#1c3c8c', '#2c58b8', '#5c84d8'], ['#e8dcc0', '#f4ead0', '#fffaf0'])(B); for (const [x, y] of [[28, 84], [46, 86], [64, 84]]) B.O('#f4d03f', x, y, 3); B.L(GOLD, [[24, 76], [70, 76]], 3); },
    hat: wig(['#14101a', '#2c2430', '#4c4458']),
    item: lift(0, B => { B.L(GOLD, [[74, 92], [76, 50]], 5); B.O(GOLD, 76, 48, 5); B.O('#c8262c', 76, 48, 2.4); hand(B, 75, 88, LIGHT); }),
    moods: {
      "I am the state. No parlia": 'angry',
      "Nobles with castles and a": 'angry',
      "All three are coming! Whi": 'happy',
      "Your king is also patron ": 'happy'
    }
  },
  'Chamberlain': {
    skin: 'light', jaw: 'narrow', nose: 'long', hair: GREY, moustache: true, old: true, lidded: true,
    body: B => { gown(['#14204c', '#243c7c', '#4062a8'], GOLD)(B); B.L(GOLD, [[30, 66], [46, 72], [62, 66]], 3); },
    hat: wig(['#8c8498', '#d0c8d8', '#f4f0f8']),
    item: lift(2, B => { B.P('#f4ead0', [[56, 72], [82, 70], [82, 92], [58, 94]]); B.O('#c8262c', 70, 82, 4); B.L('#c8262c', [[70, 82], [66, 92]], 2); hand(B, 56, 92, LIGHT); }),
    moods: {}
  },
  'Duke': {
    skin: 'rosy', jaw: 'square', nose: 'straight', hair: BROWN, moustache: 'big', thick: true,
    body: B => { doublet(['#14301c', '#245238', '#3c7850'])(B); B.L(GOLD, [[20, 72], [66, 92]], 4); },
    hat: under(tricorn(['#14301c', '#245238', '#3c7850'], '#f4d03f')),
    item: B => sword(B, 80),
    moods: {}
  },
  'Countess': {
    skin: 'light', jaw: 'soft', nose: 'small', hair: FAIR, female: true, iris: '#3c6c8c',
    body: B => { gown(['#6c3050', '#a84c78', '#d070a0'], '#fffaf0')(B); for (let i = 0; i < 7; i++) B.O('#fffaf0', 28 + i * 6.5, 70, 2); },
    hat: (H, h) => { neat(H, h); for (const [x, y] of [[26, 26], [30, 16], [38, 10], [48, 8], [58, 10], [64, 17], [68, 26]]) H.O('#e8e4ec', x, y, 4.2); H.O('#fffaf0', 46, 7, 3); H.B(h[1], [[27, 36], [30, 34], [31, 60], [26, 58]]); },
    item: lift(2, B => { B.B('#fffaf0', [[54, 84], [70, 70], [86, 84], [70, 92]]); B.L('#d070a0', [[58, 82], [70, 74], [82, 82]]); B.L('#e8e4ec', [[56, 86], [70, 76]]); hand(B, 56, 90, LIGHT); }),
    moods: {
      "To Versailles! Where else": 'happy'
    }
  },
  'Marquis': {
    skin: 'tan', jaw: 'narrow', nose: 'long', hair: BLACK, moustache: true, beard: 'goatee', lidded: true,
    body: B => { doublet(['#4c1c4c', '#7c2c78', '#a458a0'])(B); B.L('#f4d03f', [[24, 70], [60, 92]], 3); },
    hat: wig(['#6c5c70', '#a8a0b0', '#e4dcd8']),
    item: lift(0, B => { B.L('#dcc080', [[74, 92], [78, 52]], 3); B.O(GOLD, 78, 50, 3.4); hand(B, 74, 88, TANH); }),
    moods: {
      "The king never calls the ": 'worried'
    }
  },
  "King's Minister": {
    skin: 'light', jaw: 'long', nose: 'long', hair: SALT, lidded: true, brow: true, old: true,
    body: B => { gown(['#14101a', '#24202c', '#423c50'], '#f4f4f8')(B); B.B('#f4f4f8', [[34, 66], [46, 78], [58, 66], [54, 64], [46, 72], [38, 64]]); },
    hat: wig(['#6c5c70', '#a8a0b0', '#e4dcd8']),
    item: lift(2, B => { for (const [x, y] of [[60, 88], [68, 84], [76, 88], [64, 80]]) coin(B, x, y); book(B, ['#14101a', '#3c3448'], 66, 76); hand(B, 56, 92, LIGHT); }),
    moods: {
      "Exactly. France first, al": 'happy',
      "No. Money must not leak o": 'angry'
    }
  },
  'Academy Member': {
    skin: 'tan', jaw: 'soft', nose: 'straight', hair: BROWN, moustache: false, glasses: '#6c4420', eyeW: 9,
    body: B => { gown(['#1c4c44', '#2f7d6d', '#48a48c'], GOLD)(B); },
    hat: (H, h) => { flowing(H, h); },
    item: lift(2, B => { B.O('#a8d8f0', 72, 78, 9); B.O('#fffaf0', 72, 78, 5); B.L('#2f7d6d', [[64, 86], [80, 70]], 2); hand(B, 62, 92, TANH); }),
    moods: {}
  },
  'Army Officer': {
    skin: 'rosy', jaw: 'square', nose: 'straight', hair: BROWN, moustache: 'big', thick: true,
    body: B => { doublet(['#1c3c8c', '#2c58b8', '#5c84d8'])(B); B.L('#fffaf0', [[18, 72], [66, 92]], 5); B.O(GOLD, 20, 74, 3); B.O(GOLD, 70, 78, 3); },
    hat: under(tricorn(['#14181c', '#2c3040', '#4c5468'], '#fffaf0')),
    item: B => sword(B, 80),
    moods: {}
  },
  "King's Official": {
    skin: 'tan', jaw: 'narrow', nose: 'hooked', hair: BLACK, moustache: true, lidded: true, glasses: false,
    body: B => { plain(['#14101a', '#24202c', '#423c50'], '#f4f4f8')(B); B.B('#f4f4f8', [[34, 66], [46, 78], [58, 66], [54, 64], [46, 72], [38, 64]]); },
    hat: wig(['#8c8498', '#d0c8d8', '#f4f0f8']),
    item: lift(2, B => { B.P('#f4ead0', [[56, 68], [82, 66], [84, 90], [58, 92]]); B.L('#2a1224', [[62, 74], [78, 73]]); B.L('#2a1224', [[62, 80], [78, 79]]); B.O('#c8262c', 74, 86, 3.4); hand(B, 56, 92, TANH); }),
    moods: {}
  },
  'Armenian Workman': {
    skin: 'tan', jaw: 'wide', nose: 'hooked', hair: BLACK, beard: 'full', moustache: true, thick: true, brow: true,
    body: B => { tunic(B, ['#5c1c34', '#8c3454', '#b45878']); B.L('#f4d03f', [[18, 82], [74, 82]], 3); },
    hat: under(hat(H => {   // a brimless felt cap with a rolled edge
      H.B('#3c2c20', [[24, 28], [26, 12], [36, 6], [56, 6], [66, 12], [68, 28], [46, 23]]);
      H.B('#5c4430', [[42, 8], [58, 8], [64, 14], [50, 13]]); H.L('#2a1c14', [[24, 26], [46, 19], [68, 26]], 4);
    })),
    item: lift(0, B => { B.B('#f4ead0', [[54, 72], [84, 68], [88, 92], [58, 94]]); for (const [x, y] of [[64, 78], [74, 76], [68, 86], [78, 84]]) B.O('#2c58a8', x, y, 3); hand(B, 56, 92, TANH); }),
    moods: {
      "Europeans love the cotton": 'happy'
    }
  },
  'French Protestant': {
    skin: 'light', jaw: 'gaunt', nose: 'long', hair: BROWN, beard: 'jaw', lidded: true, iris: '#3c6c8c',
    body: B => { plain(['#14101a', '#24202c', '#423c50'], '#f4f4f8')(B); B.B('#f4f4f8', [[30, 66], [46, 80], [62, 66], [58, 64], [46, 72], [34, 64]]); },
    hat: under(tallHat(['#14101a', '#2a2234', '#453a54'], '#14101a')),
    item: lift(2, B => { book(B, ['#14101a', '#3c3448'], 58, 70); hand(B, 62, 90, LIGHT); }),
    moods: {
      "The Edict of Nantes in 15": 'worried',
      "Still, France stays mainl": 'sad'
    }
  },
  'Coffeehouse Debater': {
    skin: 'brown', jaw: 'round', nose: 'broad', hair: BLACK, moustache: true, brow: true, thick: true,
    body: B => { doublet(['#5c4a24', '#8c7438', '#b89c58'])(B); },
    hat: (H, h) => { wig(['#6c5c70', '#a8a0b0', '#e4dcd8'])(H, h); },
    item: lift(2, B => { B.B('#f1ece0', [[58, 80], [80, 80], [76, 92], [62, 92]]); B.O('#4c2c18', 69, 80, 11, 3); B.L('#f1ece0', [[80, 82], [88, 84], [82, 90]], 2); hand(B, 56, 92, BRWN); }),
    moods: {
      "It is the 1770s! In the c": 'happy',
      "This fellow says reason i": 'angry',
      "Reason wins! Humans are g": 'happy',
      "Another coffee! With suga": 'happy'
    }
  },
  'Denis Diderot': {
    skin: 'light', jaw: 'round', nose: 'broad', hair: GREY, lidded: true, thick: true, iris: '#3c2418',
    body: B => { gown(['#4c3c30', '#7c6850', '#a89478'], '#e8dcc0')(B); },
    hat: wig(['#6c5c70', '#a8a0b0', '#e4dcd8']),
    item: lift(2, B => { for (let i = 0; i < 3; i++) B.B(['#7a1428', '#2c5080', '#3c2418'][i], [[52 + i * 8, 68 - i * 2], [64 + i * 8, 66 - i * 2], [64 + i * 8, 92], [52 + i * 8, 92]]); B.L(GOLD, [[54, 78], [78, 74]], 2); hand(B, 56, 92, LIGHT); }),
    moods: {
      "An Encyclopedie in a pers": 'happy'
    }
  },
  'Madame de Beaumere': {
    skin: 'light', jaw: 'long', nose: 'long', hair: SALT, female: true, lidded: true, iris: '#3c6c8c',
    body: B => { gown(['#1c4c44', '#2f7d6d', '#48a48c'], '#fffaf0')(B); for (let i = 0; i < 8; i++) B.O('#fffaf0', 26 + i * 5.5, 70, 2.2); },
    hat: (H, h) => { neat(H, h); for (const [x, y] of [[26, 26], [30, 15], [40, 8], [52, 8], [62, 14], [68, 26]]) H.O('#e8e4ec', x, y, 4.6); H.O('#2f7d6d', 46, 5, 3); H.L('#f4d03f', [[36, 10], [56, 10]], 1); },
    item: lift(2, B => { B.P('#f4ead0', [[56, 72], [82, 70], [84, 92], [58, 94]]); B.L('#2a1224', [[62, 78], [78, 77]]); quill(B, 80); hand(B, 58, 92, LIGHT); }),
    moods: {}
  },
  'Young Mother': {
    skin: 'rosy', jaw: 'round', nose: 'small', hair: BROWN, female: true, eyeW: 10,
    body: B => { plain(['#28407c', '#3f6fa8', '#6090c8'], '#fffaf0')(B); B.L('#fffaf0', [[34, 70], [46, 80], [58, 70]], 3); },
    hat: (H, h) => { bun(H, h); H.L('#fffaf0', [[25, 28], [44, 22], [66, 27]], 3); },
    item: lift(4, B => { B.B('#fffaf0', [[54, 76], [84, 76], [82, 94], [56, 94]]); B.O('#e8a870', 70, 76, 7, 6); B.D('#2a1224', 67, 76, 2, 2); B.D('#2a1224', 73, 76, 2, 2); B.L('#8cb4e0', [[58, 86], [80, 86]], 2); }),
    moods: {
      "My mother wrapped every b": 'worried',
      "I let mine kick and play.": 'happy'
    }
  },
  'Novel Reader': {
    skin: 'light', jaw: 'narrow', nose: 'small', hair: BLACK, female: true, eyeW: 11,
    body: B => { plain(['#6c3050', '#a84c78', '#d070a0'], '#fffaf0')(B); B.L('#fffaf0', [[34, 70], [46, 78], [58, 70]], 2); },
    back: fall,
    hat: (H, h) => { neat(H, h); H.L(h[1], [[27, 28], [25, 46], [28, 62]], 6, 3); H.B('#d070a0', [[26, 28], [30, 22], [46, 19], [62, 22], [66, 28], [46, 24]]); },
    item: lift(2, B => { book(B, ['#7a1428', '#b02038'], 54, 70); B.L(GOLD, [[60, 76], [74, 75]], 1); hand(B, 60, 90, LIGHT); }),
    moods: {
      "Have you read Pamela, by ": 'happy',
      "My parents wanted me to m": 'angry'
    }
  },
  'Grocer': {
    skin: 'brown', jaw: 'wide', nose: 'broad', hair: BLACK, moustache: true, thick: true,
    body: B => { plain(['#4c5424', '#788038', '#9ca850'], '#f4ead0')(B); apron(B, '#f4ead0'); },
    hat: under(flatCap(['#5c1c1c', '#8c3028', '#b4503c'])),
    item: lift(2, B => { B.B('#8c5434', [[54, 78], [82, 78], [80, 94], [56, 94]]); B.O('#fffaf0', 68, 78, 14, 3); B.O('#f4ead0', 68, 78, 11, 2); B.L('#4c2c18', [[56, 86], [80, 86]], 2); hand(B, 54, 92, BRWN); }),
    moods: {
      "Coffee! Tea! Refined suga": 'happy',
      "And cotton cloth, so poor": 'worried'
    }
  },
  'Circus Acrobat': {
    skin: 'tan', jaw: 'narrow', nose: 'small', hair: BLACK, eyeW: 11, moustache: true,
    body: B => { tunic(B, ['#7a1428', '#b02038', '#d4485c']); for (let x = 14; x < 80; x += 12) B.P('#f4d03f', [[x, 70], [x + 6, 70], [x + 8, 92], [x + 2, 92]]); B.L('#2c58a8', [[34, 66], [46, 76], [58, 66]], 3); },
    hat: (H, h) => { short(H, h); H.L('#c8262c', [[25, 27], [44, 21], [66, 26]], 4); },
    item: lift(0, B => { for (const [x, y, c] of [[64, 62, '#c8262c'], [74, 54, '#f4d03f'], [84, 64, '#2c58a8']]) { B.O(c, x, y, 5); B.L('#fffaf0', [[x - 3, y - 2], [x + 2, y - 3]]); } hand(B, 60, 92, TANH); }),
    moods: {
      "The circus! A French idea": 'happy'
    }
  },
  'Criminologist': {
    skin: 'light', jaw: 'long', nose: 'straight', hair: GINGER, glasses: '#6c4420', eyeW: 9, lidded: true,
    body: B => { gown(['#14101a', '#24202c', '#423c50'], '#f4f4f8')(B); },
    hat: wig(['#8c8498', '#d0c8d8', '#f4f0f8']),
    item: lift(2, B => { B.P('#f4ead0', [[56, 68], [82, 66], [84, 92], [58, 94]]); for (const y of [74, 80, 86]) B.L('#2a1224', [[62, y], [78, y - 1]]); hand(B, 56, 92, LIGHT); }),
    moods: {}
  },

  // ------------------------------------------------------------ Yorkshire
  'Cloth Merchant': {
    skin: 'rosy', jaw: 'round', nose: 'broad', hair: BROWN, moustache: true, beard: 'jaw', thick: true,
    body: B => { furred(['#5c1c34', '#8c3454', '#b45878'], ['#6c5440', '#a08868', '#d0bc98'])(B); B.O(GOLD, 46, 82, 3); },
    hat: under(tricorn(['#3c2418', '#5c3c28', '#7c5438'], '#c8a438')),
    item: lift(2, B => { B.B('#e8dcc0', [[54, 74], [84, 70], [88, 92], [58, 94]]); B.O('#f4ead0', 70, 82, 8, 7); B.L('#b8a888', [[56, 80], [86, 76]]); hand(B, 56, 92, ROSY); }),
    moods: {
      "Every family is working. ": 'happy',
      "Take this. My accounts ar": 'happy'
    }
  },
  'Manufacturer': {
    skin: 'light', jaw: 'long', nose: 'long', hair: BLACK, lidded: true, brow: true, iris: '#2c5080',
    body: B => { doublet(['#1c3c5c', '#2c5c8c', '#4c80b4'])(B); B.B('#f4ead0', [[30, 66], [46, 74], [62, 66], [58, 63], [46, 69], [34, 63]]); B.L(GOLD, [[30, 80], [60, 80]], 2); },
    hat: under(tricorn(['#14181c', '#2c3040', '#4c5468'], '#c8c4d8')),
    item: lift(2, B => { B.B('#14101a', [[56, 76], [82, 76], [82, 92], [58, 92]]); B.O(GOLD, 69, 84, 3); B.L('#f4ead0', [[60, 80], [78, 80]], 1); hand(B, 56, 92, LIGHT); }),
    moods: {
      "It is 1736 and sales are ": 'worried'
    }
  },
  'Dismissed Weaver': {
    skin: 'tan', jaw: 'gaunt', nose: 'broad', hair: SALT, stubble: true, old: true, lidded: true, rimOk: true,
    body: B => { tunic(B, ['#4c4840', '#6c685c', '#8c887c']); B.P('#3c3830', [[56, 78], [66, 76], [64, 88], [56, 86]]); },
    hat: (H, h) => { sleek(H, h); bags(H, '#4c3028'); },
    item: lift(0, B => { B.L('#c8b890', [[58, 72], [64, 92]], 2); B.L('#c8b890', [[70, 70], [76, 92]], 2); B.L('#c8b890', [[82, 72], [88, 90]], 2); hand(B, 60, 90, TANH); }),
    moods: {
      "Turned off. That is the w": 'sad',
      "I suppose I will find wor": 'sad'
    }
  },
  'John Kay': {
    skin: 'rosy', jaw: 'square', nose: 'straight', hair: BROWN, thick: true, iris: '#2c5080', brow: true,
    body: B => { plain(['#4c5424', '#788038', '#9ca850'], '#f4ead0')(B); },
    hat: (H, h) => { shaggy(H, h); H.L('#5a3a22', [[25, 27], [44, 21], [66, 26]], 3); },
    item: lift(0, B => { B.B(WOOD[1], [[54, 78], [88, 74], [88, 84], [54, 88]]); B.L('#f4ead0', [[58, 82], [86, 78]], 2); B.P(STEEL[1], [[84, 74], [92, 76], [90, 82], [84, 80]]); hand(B, 56, 90, ROSY); }),
    moods: {
      "It works! One weaver can ": 'happy',
      "Something shiny fell out ": 'happy',
      "Next they will mechanize ": 'worried'
    }
  },
  'Farm Reformer': {
    skin: 'tan', jaw: 'wide', nose: 'straight', hair: GREY, beard: 'jaw', old: true, thick: true,
    body: B => { plain(['#3c5424', '#5c7c3c', '#84a858'], '#e8dcc0')(B); },
    hat: under(tricorn(['#4c4038', '#6c5c50', '#8c7c6c'], '#c8b890')),
    item: lift(0, B => { B.L(WOOD[1], [[74, 92], [76, 42]], 4); B.L(STEEL[1], [[76, 44], [92, 40]], 3); B.L(STEEL[2], [[78, 43], [90, 40]], 1); hand(B, 75, 86, TANH); }),
    moods: {
      "For centuries a third of ": 'angry',
      "In the Netherlands they e": 'happy'
    }
  },
  'Potato Farmer': {
    skin: 'brown', jaw: 'round', nose: 'broad', hair: BROWN, stubble: true, thick: true,
    body: B => { tunic(B, ['#5c4a24', '#8c7438', '#b89c58']); B.L('#e8dcc0', [[22, 70], [30, 92]], 4); },
    hat: under(straw),
    item: lift(0, B => { for (const [x, y] of [[62, 86], [72, 82], [80, 88], [68, 92]]) B.O('#a8844c', x, y, 6, 4.6); B.D('#d8b878', 70, 80, 2, 2); hand(B, 56, 90, BRWN); }),
    moods: {
      "Clever. Have a potato. An": 'happy',
      "Bah. Go dig some more and": 'angry',
      "More food, more babies su": 'happy'
    }
  },
  'Methodist Preacher': {
    skin: 'light', jaw: 'narrow', nose: 'long', hair: GREY, old: true, lidded: true,
    body: B => { plain(['#14101a', '#24202c', '#423c50'], '#f4f4f8')(B); B.L('#f4f4f8', [[40, 66], [40, 80]], 3); B.L('#f4f4f8', [[52, 66], [52, 80]], 3); },
    hat: (H, h) => { flowing(H, h); },
    item: lift(2, B => { book(B, ['#14101a', '#3c3448'], 56, 70); B.L(GOLD, [[62, 78], [76, 76]], 2); hand(B, 62, 90, LIGHT); }),
    moods: {
      "Brothers and sisters, com": 'happy'
    }
  },
  'Young Couple': {
    skin: 'rosy', jaw: 'round', nose: 'small', hair: GINGER, female: true, eyeW: 11, iris: '#3c6c4c',
    body: B => { tunic(B, ['#3c5424', '#5c7c3c', '#84a858']); B.L('#f4eee4', [[32, 66], [46, 76], [60, 66]], 4); },
    hat: (H, h) => { bun(H, h); H.L('#e8701c', [[25, 28], [44, 22], [66, 27]], 3); },
    item: lift(2, B => { B.O('#f4d03f', 72, 84, 4); B.O('#b02038', 80, 86, 4); B.L('#3c5424', [[72, 80], [76, 74]], 2); }),
    moods: {
      "We could marry young, bec": 'happy'
    }
  },
  'Spinner': {
    skin: 'tan', jaw: 'soft', nose: 'small', hair: BLACK, female: true, lidded: true,
    body: B => { tunic(B, ['#7a1428', '#9c2038', '#c4384c']); shawl(B, ['#5c4a24', '#8c7438', '#b89c58']); },
    hat: mobCap('#e8dcc0', '#a89880'),
    item: lift(0, B => { B.O('#d8c8a8', 72, 80, 9); B.L(WOOD[1], [[72, 80], [72, 92]], 2); B.L('#fffaf0', [[72, 74], [60, 64]], 1); B.L(WOOD[1], [[64, 90], [80, 90]], 2); hand(B, 60, 90, TANH); }),
    moods: {
      "Spin in the morning, milk": 'worried'
    }
  },
  'Weaver': {
    skin: 'light', jaw: 'long', nose: 'long', hair: BROWN, moustache: false, beard: 'wisp', lidded: true,
    body: B => { plain(['#3c4048', '#5c6470', '#8890a0'], '#e8dcc0')(B); },
    hat: under(flatCap(['#28365c', '#3f5c8c', '#6080b4'])),
    item: lift(0, B => { B.B(WOOD[1], [[54, 84], [88, 80], [88, 88], [54, 92]]); for (let x = 58; x < 86; x += 5) B.L('#f4ead0', [[x, 78], [x, 90]], 1); hand(B, 56, 90, LIGHT); }),
    moods: {}
  },
  "Weaver's Daughter": {
    skin: 'light', jaw: 'round', nose: 'small', hair: FAIR, female: true, child: true, eyeW: 11,
    body: B => { tunic(B, ['#3f6fa8', '#6090c8', '#8cb4e0']); apron(B, '#f4eee4'); },
    back: fall,
    hat: (H, h) => { neat(H, h); H.L(h[1], [[27, 28], [25, 48], [28, 66]], 5, 3); H.L('#c8262c', [[27, 62], [29, 66]], 3); H.L('#c8262c', [[25, 28], [44, 21], [66, 27]], 3); },
    item: lift(2, B => { B.B('#e8dcc0', [[58, 82], [76, 80], [78, 92], [60, 94]]); B.L('#8c7850', [[60, 80], [60, 94]], 1); B.L('#8c7850', [[66, 80], [66, 94]], 1); B.L('#8c7850', [[72, 80], [72, 94]], 1); }),
    moods: {
      "I card the wool while Fat": 'happy'
    }
  },
  'Old Weaver': {
    skin: 'tan', jaw: 'gaunt', nose: 'hooked', hair: WHITE, beard: 'full', old: true, lidded: true,
    body: B => { tunic(B, ['#5c5448', '#8c8472', '#b4ac98']); B.L('#c8a064', [[24, 72], [34, 92]], 4); },
    hat: under(skull(['#4c4038', '#6c5c50', '#8c7c6c'])),
    item: lift(0, B => { B.L(WOOD[0], [[72, 92], [78, 50]], 4); hand(B, 74, 84, TANH); B.L('#c8b890', [[56, 92], [90, 88]], 3); }),
    moods: {}
  },
  // ---- townsfolk
  'Indulgence Seller': {
    skin: 'rosy', jaw: 'round', nose: 'hooked', hair: BROWN, lidded: true,
    body: B => { furred(['#501830', '#7a2a4a', '#9c4868'])(B); B.L(GOLD, [[30, 68], [46, 84], [62, 68]], 3); },
    hat: under(beret(['#801c24', '#b8312a', '#d85040'], '#f4d03f')),
    item: B => { B.B(LEATHER[1], [[62, 76], [70, 70], [82, 76], [80, 92], [66, 92]]); B.O(GOLD, 72, 84, 4); },
    moods: {}
  },
  'Witch-Hunter': {
    skin: 'light', jaw: 'gaunt', nose: 'long', hair: BLACK, beard: 'goatee', moustache: true, thick: true, eyeW: 9,
    body: B => { tunic(B, BLACKCLOTH); B.B('#fffaf0', [[30, 65], [46, 70], [62, 65], [58, 76], [46, 72], [34, 76]]); },
    hat: tallHat(['#14101a', '#24202c', '#423c50'], '#5a4a3a'),
    item: B => book(B, ['#2a1c18', '#4c3228'], 58, 72),
    moods: {}
  },
  'Lutheran Pastor': {
    skin: 'light', jaw: 'long', nose: 'straight', hair: GREY, old: true,
    body: B => { tunic(B, BLACKCLOTH); B.L('#fffaf0', [[40, 68], [42, 80]], 6); B.L('#fffaf0', [[52, 68], [50, 80]], 6); },
    hat: bob,
    item: lift(8, B => book(B, ['#4c1420', '#7a1f2b'], 58, 82)),
    moods: { 'Here we teach': 'worried' }
  },
  'Printer\'s Apprentice': {
    skin: 'light', jaw: 'soft', nose: 'small', hair: GINGER, child: true, eyeW: 11,
    body: B => { tunic(B, ['#806848', '#a8906a', '#c8b08c']); apron(B, '#3a3448'); B.O('#24202c', 40, 84, 3); },
    hat: under(beret(['#24202c', '#3a3448', '#585470'])),
    item: B => { B.L(WOOD[1], [[76, 92], [73, 72]], 5); B.O(LEATHER[1], 72, 68, 11, 8); B.O('#24202c', 72, 64, 8, 4); hand(B, 75, 85, LIGHT); }, brow: '#160c1c',
    moods: { 'Luther uses our': 'happy' }
  },
  'Castle Captain': {
    skin: 'tan', jaw: 'square', nose: 'broad', hair: BLACK, moustache: 'big', thick: true,
    body: armour(['#781c18', '#b8312a', '#d85040']),
    hat: morion,
    item: B => spear(B),
    moods: { 'Luther posted': 'worried' }
  },
  'Peasant Mother': {
    skin: 'rosy', jaw: 'wide', nose: 'broad', hair: BROWN, female: true,
    body: B => { tunic(B, ['#684c5c', '#8a6a7a', '#ac8c9c']); apron(B, '#d8c8a0'); },
    hat: coif('#f1ece0'),
    item: B => { B.O('#a86828', 72, 84, 12, 8); B.O('#e0a850', 71, 82, 9, 5); },
    moods: { 'We grow mostly': 'happy' }
  },
  'Young Wife': {
    skin: 'light', jaw: 'narrow', nose: 'small', hair: FAIR, female: true, eyeW: 11,
    body: B => { tunic(B, ['#584054', '#7a5a6a', '#9c7c8c']); B.L('#f1ece0', [[30, 66], [46, 78], [62, 66]], 5); },
    hat: (H, h) => { bun(H, h); mobCap('#fffaf0', '#c8c0c0')(H, h); },
    item: lift(8, B => book(B, ['#2c2418', '#4c3c28'], 58, 82)),
    moods: { 'Protestants': 'happy' }
  },
  'Old Monk': {
    skin: 'light', jaw: 'gaunt', nose: 'hooked', hair: WHITE, old: true, lidded: true, bald: true,
    body: B => { habit(['#1c1c24', '#2a2a32', '#484850'])(B); cordBelt(B, '#5a4a3a'); },
    hat: tonsure,
    item: lift(6, B => book(B, ['#4c2c18', '#8a5434'], 58, 80)),
    moods: { 'Luther says': 'sad' }
  },
  'Cathedral Canon': {
    skin: 'light', jaw: 'round', nose: 'broad', hair: GREY, old: true,
    body: B => { furred(['#2c1c3c', '#4a3060', '#685080'], WHITE[2])(B); },
    hat: biretta,
    moods: { 'Renaissance': 'happy' }
  },
  'Court Secretary': {
    skin: 'light', jaw: 'narrow', nose: 'long', hair: BROWN, beard: 'goatee', moustache: true,
    body: official(['#1c3c30', '#2f5a4a', '#4c7c68'], BRASS[1]),
    hat: under(beret(['#14101a', '#1e1a24', '#3c3448'])),
    item: B => { B.P(PAPER[1], [[58, 76], [86, 72], [88, 88], [60, 92]]); B.L(PAPER[0], [[58, 76], [74, 85], [86, 72]], 2); B.O(RED[1], 74, 85, 3); hand(B, 60, 86, LIGHT); },
    moods: { 'A city prince': 'happy' }
  },
  'Sculptor\'s Apprentice': {
    skin: 'tan', jaw: 'square', nose: 'straight', hair: BLACK, child: true,
    body: B => { tunic(B, ['#807868', '#a8a090', '#c8c0b0']); apron(B, '#7c5434'); },
    hat: (H, h) => { curls(H, h); },
    item: B => { B.B('#e8e4ec', [[66, 92], [68, 80], [64, 70], [72, 62], [80, 70], [76, 80], [82, 92]]); B.L('#a8a4bc', [[69, 71], [76, 71]], 1); hand(B, 62, 88, TANH); }, brow: '#160c1c',
    moods: { 'My master': 'happy' }
  },
  'Merchant': {
    skin: 'light', jaw: 'wide', nose: 'hooked', hair: BROWN, moustache: 'big',
    body: B => { tunic(B, ['#24381c', '#3f5a3a', '#5c7c58']); doublet(['#8c6c38', '#c8a870', '#e8cc98'])(B); },
    hat: tricorn(['#14141c', '#2a2a3a', '#484860'], '#8a5a2a'),
    item: B => { B.O('#f4ead0', 72, 82, 12, 9); B.L('#c8b890', [[62, 80], [82, 84]], 1); B.L('#c8b890', [[64, 87], [80, 77]], 1); },
    moods: { 'Silver from the': 'happy' }
  },
  'Gentlewoman': {
    skin: 'light', jaw: 'soft', nose: 'small', hair: BROWN, female: true, earring: GOLD,
    body: B => { tunic(B, ['#1c5c5c', '#3f8a8a', '#60acac']); ruff(B); },
    hat: (H, h) => { bun(H, h); tallHat(['#14101a', '#1e1a24', '#3c3448'], '#e8e0d0')(H, h); },
    back: fall,
    moods: { 'A writer named': 'angry' }
  },
  'Actor': {
    skin: 'rosy', jaw: 'narrow', nose: 'straight', hair: GINGER, beard: 'goatee', moustache: true,
    body: B => { doublet(['#a87c20', '#d8a83a', '#f4cc68'])(B); ruff(B); },
    hat: under(beret(['#28486c', '#3f6ab8', '#6090d8'], '#f4ead0')),
    item: B => scroll(B, 58, 70), earring: GOLD,
    moods: { 'Writers like': 'happy' }
  },
  'Home Spinner': {
    skin: 'light', jaw: 'round', nose: 'small', hair: BROWN, lidded: true,
    body: B => { tunic(B, ['#48382c', '#6a5a4a', '#8c7c68']); },
    hat: under(beret(['#24202c', '#3a3448', '#585470'])),
    item: B => { B.L(WOOD[1], [[76, 92], [72, 60]], 3); B.O('#f4ead0', 73, 68, 8, 10); B.L('#c8b890', [[66, 66], [80, 70]], 1); hand(B, 75, 84, LIGHT); },
    moods: { 'A merchant': 'happy' }
  },
  'Smallholder': {
    skin: 'tan', jaw: 'square', nose: 'broad', hair: GINGER, beard: 'jaw', moustache: true,
    body: B => tunic(B, ['#54442c', '#7a6a50', '#9c8c70']),
    hat: sombreroFolk(['#60481c', '#8a6a3a', '#ac8c58']),
    item: B => { B.L(WOOD[1], [[78, 92], [70, 60]], 5); B.P(STEEL[1], [[62, 54], [76, 50], [78, 64], [66, 68]]); hand(B, 75, 82, TANH); },
    moods: { 'In 1649 they': 'angry' }
  },
  'Day Laborer': {
    skin: 'tan', jaw: 'gaunt', nose: 'straight', hair: BLACK, stubble: true, lidded: true,
    body: B => tunic(B, ['#54483a', '#7a6a5a', '#9c8c7c']),
    hat: (H, h) => { shaggy(H, h); bandOn('#b8312a', 4)(H, h); },
    item: B => { B.L(WOOD[1], [[80, 94], [72, 56]], 5); B.L(WOOD[2], [[68, 58], [77, 54]], 4); hand(B, 76, 80, TANH); },
    moods: { 'We have no land': 'worried' }
  },
  'Palace Chamberlain': {
    skin: 'light', jaw: 'long', nose: 'long', hair: GREY, old: true,
    body: B => { furred(['#481820', '#6a2a3a', '#8c4858'], GOLD)(B); ruff(B); },
    hat: wig(),
    item: B => { B.P(PAPER[1], [[60, 76], [84, 74], [86, 90], [62, 92]]); B.O(RED[1], 73, 83, 4); hand(B, 62, 86, LIGHT); },
    moods: { 'King Louis': 'happy' }
  },
  'Old Noble': {
    skin: 'light', jaw: 'gaunt', nose: 'hooked', hair: GREY, old: true, lidded: true,
    body: B => { doublet(['#8c3c68', '#b85a8a', '#d880ac'])(B); B.B('#fffaf0', [[36, 66], [46, 70], [56, 66], [50, 84], [46, 86], [42, 84]]); },
    hat: wig(['#8c6c38', '#c8a060', '#e8c890']),
    item: B => sword(B),
    moods: { 'The king now': 'angry' }
  },
  'Royal Minister': {
    skin: 'light', jaw: 'narrow', nose: 'straight', hair: BLACK, eyeW: 9,
    body: B => { tunic(B, BLACKCLOTH); B.B('#fffaf0', [[34, 65], [46, 70], [58, 65], [52, 82], [46, 74], [40, 82]]); },
    hat: wig(['#24140c', '#3a2a22', '#5c4438']),
    item: lift(6, B => book(B, ['#801c24', '#b8312a'], 58, 80)),
    moods: { 'We follow': 'happy' }
  },
  'Academician': {
    skin: 'light', jaw: 'soft', nose: 'long', hair: BROWN,
    body: official(['#1c2c4c', '#2a3a5a', '#48587c'], STEEL[2]),
    hat: wig(),
    item: B => { B.L(BRASS[0], [[58, 92], [84, 62]], 9); B.L(BRASS[1], [[60, 89], [84, 62]], 6); B.L(BRASS[2], [[70, 76], [74, 71]], 8); hand(B, 64, 85, LIGHT); }, glasses: '#8c5c24',
    moods: { 'The crown pays': 'happy' }
  },
  'Coffee Drinker': {
    skin: 'rosy', jaw: 'wide', nose: 'broad', hair: BROWN, moustache: true,
    body: B => { tunic(B, ['#502018', '#7a3a2a', '#9c5844']); doublet(['#b8a888', '#e8dcc0', '#fffaf0'])(B); B.L('#7a3a2a', [[16, 92], [26, 70]], 10); B.L('#7a3a2a', [[76, 92], [68, 70]], 10); },
    hat: tricorn(['#14141c', '#2a2a3a', '#484860'], '#d8d0c0'),
    item: twCup,
    moods: { 'Coffee and': 'happy' }
  },
  'Cloth Manufacturer': {
    skin: 'light', jaw: 'round', nose: 'straight', hair: GREY, moustache: true, thick: true,
    body: B => { tunic(B, ['#38243c', '#5a3a5a', '#7c587c']); B.B('#e8dcc0', [[34, 66], [46, 76], [58, 66], [54, 92], [40, 92]]); B.L(GOLD, [[46, 78], [46, 92]], 2); },
    hat: tricorn(['#14101a', '#1e1a24', '#3c3448'], '#d8d0c0'),
    item: B => scroll(B, 60, 72, '#3f6fa8'),
    moods: { 'I put wool out': 'happy' }
  },
  'Chapel Preacher': {
    skin: 'tan', jaw: 'long', nose: 'hooked', hair: BLACK, lidded: true,
    body: B => { tunic(B, ['#2c2420', '#48403c', '#68605c']); B.L('#fffaf0', [[34, 66], [46, 78], [58, 66]], 5); },
    hat: sleek,
    item: B => staff(B, 77, (b, x) => hand(b, x - 2, 77, TANH)),
    moods: { 'After the': 'happy' }
  }
  // ---- end townsfolk
};

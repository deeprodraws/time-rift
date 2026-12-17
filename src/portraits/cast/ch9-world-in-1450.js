// Chapter 9's faces (the world in 1450: Genoa and its mapmakers, Zheng He's
// Ming fleet, plague-struck France, Florence, Prince Henry's Portugal and
// Polynesian Hawaii). Framing and emotions come from rig.js, shared clothes and
// hair from cast16.js. moods: how a line starts -> which face (else neutral).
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

// ---------------------------------------------------------------- the cast
// ---- townsfolk items
const sombreroFolk = (c, band = '#8c2838') => hat(H => {
  H.B(c[1], [[28, 24], [30, 10], [39, 4], [52, 4], [61, 10], [63, 24]]);
  H.L(band, [[29, 19], [45, 16], [62, 19]], 4);
  H.B(c[1], [[9, 27], [22, 20], [45, 18], [69, 20], [82, 27], [66, 29], [45, 25], [24, 29]]);
  H.L(c[2], [[16, 25], [30, 21], [52, 20], [74, 24]], 2);
  H.L(c[0], [[16, 28], [30, 26], [45, 23], [62, 25], [76, 28]]);
});
const knit = (c, stripe) => (H, h) => {
  H.B(c[1], [[24, 28], [25, 14], [34, 8], [46, 6], [58, 8], [67, 14], [68, 28], [46, 23]]);
  H.B(c[2], [[44, 8], [58, 9], [63, 15], [52, 13]]);
  H.L(stripe, [[25, 20], [46, 15], [67, 20]], 3); H.L(c[0], [[25, 25], [46, 20], [67, 25]], 3);
  H.O(stripe, 46, 6, 3);
};
const strap = (B, col) => { B.L(col, [[20, 68], [66, 92]], 5); B.L(col, [[68, 68], [30, 92]], 4); };
const collar = (B, cols) => { for (let i = 0; i < 9; i++) B.O(cols[i % cols.length], 29 + i * 4, 67 + Math.sin(i / 8 * Math.PI) * 9, 3.2); };

export default {
  // ------------------------------------------------------------ Genoa
  'Master Mapmaker': {
    skin: 'light', jaw: 'narrow', nose: 'long', hair: BROWN, beard: 'goatee', moustache: true, lidded: true, iris: '#2c5080',
    body: gown(PLUM, '#f4c864'),
    hat: (H, h) => { sleek(H, h); skull(['#2a1c14', '#4c3624', '#6c5038'])(H, h); },
    item: lift(2, B => { scroll(B, 56, 68, '#2f7d6d'); hand(B, 62, 86, LIGHT); }),
    moods: {
      "Visitors! Good. I make ma": 'happy',
      "But the world is changing": 'worried',
      "Five pieces of news: the ": 'happy',
      "European ships can now ma": 'happy'
    }
  },
  'City Tax Collector': {
    skin: 'rosy', jaw: 'round', nose: 'straight', hair: GINGER, stubble: true, thick: true,
    body: B => { doublet(['#1c3c24', '#2c6440', '#48905c'])(B); B.L(BRASS[1], [[16, 84], [46, 90], [76, 82]], 4); },
    hat: under(beret(['#5c1420', '#8c2030', '#b43c48'], '#f4ead0')),
    item: lift(4, B => { book(B, ['#3c2418', '#6c4428'], 56, 70); coin(B, 58, 70); hand(B, 62, 90, ROSY); }),
    moods: {
      "Bring back spices and I w": 'happy'
    }
  },
  'Knight in Armor': {
    skin: 'tan', jaw: 'square', nose: 'hooked', hair: BLACK, thick: true, moustache: true,
    body: armour(['#3c4054', '#7c809c', '#c0c4dc']),
    hat: under(sallet),
    item: B => sword(B, 78),
    moods: {
      "A tournament tomorrow! Jo": 'happy',
      "Could you help me up the ": 'happy'
    }
  },
  'Wool Merchant': {
    skin: 'light', jaw: 'wide', nose: 'broad', hair: BROWN, thick: true, eyeW: 11,
    body: furred(['#28486c', '#3f6fa8', '#6090c8'], FUR),
    hat: under(chaperon(['#1c3c5c', '#2c5c8c', '#4c80b4'])),
    item: lift(4, B => {   // a bolt of wool
      B.L('#d8ccb0', [[58, 92], [86, 68]], 16); B.L('#f1ece0', [[58, 88], [84, 66]], 4); B.O('#c8b890', 86, 68, 8, 8); B.O('#f1ece0', 86, 68, 3);
      hand(B, 62, 88, LIGHT);
    }),
    moods: {
      "Neatly sorted. And look h": 'worried',
      "Take this. It rolled out ": 'happy',
      "If we could reach the spi": 'happy'
    }
  },
  'Compass Maker': {
    skin: 'tan', jaw: 'narrow', nose: 'small', hair: SALT, glasses: '#8c6c28', old: true, eyeW: 8, iris: '#2a1224',
    body: B => { plain(['#4c4034', '#7c6c58', '#a8947c'])(B); apron(B, '#382014'); },
    hat: (H, h) => { neat(H, h); skull(['#3c2418', '#6c4428', '#8c6038'])(H, h); },
    item: lift(6, B => { compass(B, 70, 80); hand(B, 60, 90, TANH); }),
    moods: {
      "A sailor's sense of order": 'happy',
      "Wrong way. Even a needle ": 'angry'
    }
  },
  'Venetian Trader': {
    skin: 'rosy', jaw: 'long', nose: 'long', hair: BROWN, lidded: true, iris: '#3c6c4c',
    body: B => { gown(SCARLET, '#fffaf0')(B); B.L(GOLD, [[22, 78], [46, 84], [70, 78]], 3); },
    hat: under(chaperon(['#8c1420', '#c8262c', '#e85850'], false)),
    item: lift(0, B => { B.L(WOOD[1], [[66, 92], [72, 50]], 4); B.O(BRASS[1], 72, 50, 5); B.O(BRASS[2], 71, 49, 2); }),
    moods: {
      "In 1291 the Muslims took ": 'angry'
    }
  },
  'Christopher Columbus': {
    skin: 'light', jaw: 'long', nose: 'hooked', hair: GINGER, iris: '#2c5080', thick: true,
    body: B => { doublet(['#3c1424', '#6c2038', '#94384c'])(B); B.L(GOLD, [[24, 82], [46, 88], [70, 80]], 3); },
    hat: (H, h) => { sleek(H, h); H.L(h[2], [[60, 36], [67, 48]], 2); },
    item: lift(2, B => { scroll(B, 52, 70, '#c8262c'); hand(B, 58, 88, ROSY); }),
    moods: {
      "Christopher Columbus, of ": 'worried',
      "A seafarer should chase g": 'happy',
      "Glory, my friend. Some fi": 'happy'
    }
  },
  'The Elder Vivaldi': {
    skin: 'tan', jaw: 'gaunt', nose: 'hooked', hair: WHITE, beard: 'long', moustache: true, old: true, lidded: true,
    body: B => { gown(['#1c2430', '#34404c', '#4c5c6c'], '#c8b8a8')(B); },
    hat: under(skull(['#14181c', '#24303c', '#3c4c5c'], '#8c8894')),
    item: lift(4, B => { book(B, ['#3c2418', '#7c4a2c'], 58, 70); hand(B, 60, 90, TANH); }),
    moods: {
      "Is it still 1291? This ha": 'surprised',
      "Today we take two galleys": 'happy',
      "Wish us luck, stranger. H": 'happy'
    }
  },
  'The Younger Vivaldi': {
    skin: 'tan', jaw: 'soft', nose: 'small', hair: BLACK, eyeW: 11,
    body: B => { doublet(['#1c2430', '#34404c', '#4c5c6c'])(B); },
    hat: (H, h) => { bob(H, h); },
    moods: {
      "My brother does the talki": 'worried'
    }
  },
  'Harbor Watchman': {
    skin: 'brown', jaw: 'square', nose: 'broad', hair: BLACK, stubble: true, thick: true,
    body: B => { tunic(B, ['#3c4048', '#5c6470', '#8890a0']); B.L('#c8a064', [[22, 70], [66, 92]], 5); },
    hat: under(hat(H => {   // a leather watch cap with a nose-guard-less brim
      H.B('#5a3a22', [[24, 28], [25, 14], [36, 7], [56, 7], [66, 14], [67, 28], [46, 23]]);
      H.B('#7c5434', [[42, 9], [56, 9], [62, 15], [50, 14]]);
      H.L('#382014', [[24, 26], [46, 20], [68, 26]], 4);
    })),
    item: lift(0, B => {   // a harbour lantern
      B.L('#4a4660', [[72, 56], [72, 62]], 3); B.P('#4a4660', [[62, 62], [82, 62], [80, 90], [64, 90]]);
      B.P('#f4d03f', [[65, 66], [79, 66], [78, 86], [66, 86]]); B.O('#fff0a0', 72, 76, 4); B.L('#4a4660', [[72, 62], [72, 90]], 1);
      hand(B, 58, 86, BRWN);
    }),
    moods: {
      "The Vivaldi galleys went ": 'worried',
      "They led the way into the": 'sad'
    }
  },
  'Galley Oarsman': {
    skin: 'tan', jaw: 'wide', nose: 'broad', hair: BLACK, bald: true, thick: true, stubble: true,
    body: B => { tunic(B, ['#8a7c6c', '#bcae98', '#dcd0bc']); B.L('#8c6840', [[20, 84], [70, 90]], 4); },
    hat: hat(H => {   // the red cap of a galley rower
      H.B('#a8181c', [[24, 28], [25, 14], [36, 7], [56, 7], [66, 14], [67, 28], [46, 23]]);
      H.B('#d8302c', [[42, 9], [56, 9], [62, 15], [50, 14]]);
      H.L('#6c0c14', [[24, 26], [46, 20], [68, 26]], 3);
    }),
    item: lift(0, B => { B.L(WOOD[1], [[8, 92], [8, 60]], 6); B.B(WOOD[2], [[2, 56], [8, 46], [14, 56], [8, 64]]); hand(B, 8, 80, TANH); }),
    moods: {}
  },
  'Envoy from Constantinople': {
    skin: 'light', jaw: 'soft', nose: 'straight', hair: BLACK, beard: 'long', moustache: true, lidded: true,
    body: B => { gown(PURPLE, '#fff0a0')(B); beads(B, ['#fffaf0', GOLD], 2.2, 10); },
    hat: under(skiadion),
    item: lift(2, B => { scroll(B, 54, 70, GOLD); hand(B, 60, 88, LIGHT); }),
    moods: {
      "Westerners gape at my cit": 'happy',
      "But the Ottoman Turks gro": 'worried'
    }
  },

  // ------------------------------------------------------------ Zheng He's fleet
  'Admiral Zheng He': {
    skin: 'tan', jaw: 'wide', nose: 'straight', hair: BLACK, lidded: true, thick: true,
    body: official(['#801c24', '#b8312a', '#d85040'], GOLD),
    hat: under(gauze('#1c1424')),
    item: lift(0, B => { B.L(WOOD[1], [[70, 92], [72, 56]], 4); B.P('#8c2838', [[62, 46], [84, 44], [86, 62], [64, 64]]); B.O(GOLD, 74, 54, 4); }),
    moods: {
      "I am Zheng He, admiral of": 'happy',
      "The local ruler has sent ": 'happy',
      "One giraffe, two ostriche": 'happy',
      "Splendid. At court they w": 'happy',
      "Something shimmers down t": 'surprised'
    }
  },
  'Court Messenger': {
    skin: 'light', jaw: 'narrow', nose: 'small', hair: BLACK, eyeW: 11,
    body: B => { wrapRobe(['#c89020', '#f4c030', '#fff0a0'])(B); },
    hat: (H, h) => { topknot(H, h); H.L('#1c1424', [[25, 28], [44, 21], [66, 27]], 4); },
    item: lift(2, B => { scroll(B, 54, 70, '#c8262c'); hand(B, 60, 88, LIGHT); }),
    moods: {
      "It is 1433. By order of t": 'sad',
      "Exactly so. Here, the las": 'happy',
      "No, that is not why. Thin": 'angry',
      "The bureaucrats opposed t": 'sad',
      "Chinese merchants will ke": 'sad'
    }
  },
  'Ming Trader': {
    skin: 'light', jaw: 'round', nose: 'small', hair: BLACK, moustache: true,
    body: wrapRobe(BLUE),
    hat: under(skull(['#14101a', '#2c2438', '#4c405c'], '#c8a438')),
    item: lift(8, B => {   // a blue and white porcelain jar
      B.B('#f4f8ff', [[66, 66], [80, 66], [86, 78], [84, 90], [73, 94], [62, 90], [60, 78]]);
      B.L('#2c58a8', [[63, 74], [83, 74]], 2); B.L('#2c58a8', [[64, 84], [82, 84]], 2);
      B.L('#2c58a8', [[68, 78], [73, 81], [78, 78]], 2); B.O('#2c58a8', 73, 66, 7, 2); hand(B, 62, 90, LIGHT);
    }),
    moods: {
      "Chinaware and copper coin": 'happy',
      "The first fleet left in 1": 'happy',
      "Porcelain! Copper! Do not": 'happy'
    }
  },
  'Ming Navigator': {
    skin: 'tan', jaw: 'gaunt', nose: 'straight', hair: GREY, beard: 'wisp', moustache: true, old: true, lidded: true,
    body: wrapRobe(['#1c4c44', '#2f7d6d', '#48a48c']),
    hat: under(fangjin(['#14181c', '#2c3c44', '#4c6470'])),
    item: lift(8, B => {   // a floating needle compass
      B.B(LEATHER[1], [[54, 80], [88, 78], [83, 89], [72, 92], [60, 89]]);
      B.O(BRASS[0], 71, 79, 17, 8); B.O(BRASS[2], 71, 78, 15, 6.5); B.O('#6cb8d8', 71, 78, 10, 4);
      B.L('#c8262c', [[64, 80], [72, 77.5]], 3, 2); hand(B, 63, 89, LIGHT);
    }),
    moods: {
      "A true navigator. Take th": 'happy',
      "Off course! Try again.": 'angry'
    }
  },
  "Ship's Gardener": {
    skin: 'tan', jaw: 'soft', nose: 'broad', hair: BLACK, stubble: true,
    body: B => { plain(['#4c5424', '#788038', '#9ca850'], '#c8a064')(B); },
    hat: under(dou),
    item: lift(6, B => {   // a pot of ginger shoots
      B.B('#a8501c', [[58, 78], [84, 78], [80, 92], [62, 92]]); B.L('#d8802c', [[58, 80], [84, 80]], 3);
      for (const [dx, h] of [[-8, 18], [-2, 24], [5, 20], [11, 14]]) B.L('#5ca048', [[71 + dx * 0.4, 78], [71 + dx, 78 - h]], 3, 1);
      hand(B, 58, 90, TANH);
    }),
    moods: {
      "Yes, I am a gardener. On ": 'happy',
      "The sailors complain abou": 'sad'
    }
  },
  'Ming Soldier': {
    skin: 'light', jaw: 'square', nose: 'small', hair: BLACK, stubble: true,
    body: B => { armour(['#5c1420', '#8c2030', '#b43c48'])(B); },
    hat: under(mingHelm),
    item: B => spear(B, 78, '#a8a4bc'),
    moods: {
      "Gifts in one hand, well-a": 'angry'
    }
  },
  'Confucian Official': {
    skin: 'light', jaw: 'long', nose: 'long', hair: BLACK, beard: 'wisp', moustache: true, lidded: true, thick: true,
    body: wrapRobe(['#1c3c24', '#2c6440', '#48905c']),
    hat: under(ribbonCap(['#1c1424', '#3c2c54', '#5c4880'])),
    item: lift(4, B => { book(B, ['#28486c', '#3f6fa8'], 58, 70); hand(B, 60, 90, LIGHT); }),
    moods: {
      "Write about the admiral i": 'angry',
      "Trade fleets! Eunuchs in ": 'happy',
      "Mark my words. These voya": 'worried'
    }
  },
  'Local Ruler': {
    skin: 'deep', jaw: 'wide', nose: 'broad', hair: BLACK, beard: 'goatee', moustache: 'big', thick: true, earring: GOLD,
    body: B => { gown(['#6c1c40', '#b83458', '#e0607c'], GOLD)(B); beads(B, [GOLD, '#48b8b0'], 2.4, 12); },
    hat: under(turban(['#1c4c3c', '#2c8058', '#54ac74'], '#c8262c')),
    item: lift(0, B => { B.L(BRASS[1], [[72, 92], [72, 48]], 5); B.O(BRASS[2], 72, 46, 6); B.O('#c8262c', 72, 46, 2.6); }),
    moods: {
      "The Chinese bring gifts. ": 'worried',
      "So yes, I send tribute to": 'worried'
    }
  },

  // ------------------------------------------------------------ France in the plague year
  'Sister of the Hotel-Dieu': {
    skin: 'light', jaw: 'soft', nose: 'small', hair: BROWN, female: true,
    body: B => { habit(BLACKCLOTH)(B); B.P('#f4eee4', [[36, 66], [54, 66], [52, 76], [38, 76]]); B.L('#c8b8a8', [[45, 70], [45, 90]], 1); },
    hat: veil(['#0c0814', '#24202c']),
    item: lift(4, B => {   // a bowl and cloth for the sick
      B.B('#a8501c', [[56, 80], [84, 80], [80, 92], [60, 92]]); B.O('#f4ead0', 70, 80, 14, 3.4); B.O('#c8a060', 70, 79, 11, 2.4);
      hand(B, 58, 92, ROSY);
    }),
    moods: {
      "The sick fill every bed i": 'worried',
      "Will you help? Carry brot": 'worried',
      "Every bed fed. So many of": 'sad',
      "Take the news to your map": 'sad',
      "Five beds. The broth is i": 'worried',
      "Rest when you can. We can": 'sad'
    }
  },
  'Sister at the Hearth': {
    skin: 'tan', jaw: 'round', nose: 'broad', hair: SALT, female: true, old: true, lidded: true,
    body: B => { habit(['#3c3c48', '#5c5c70', '#80809a'])(B); apron(B, '#e8e0d0'); },
    hat: veil(['#2c2c38', '#4c4c60'], '#e8e0d0'),
    item: lift(0, B => {   // a pot hung over the fire
      B.B('#2a2430', [[54, 76], [88, 76], [84, 92], [58, 92]]); B.O('#4c4458', 71, 76, 17, 3.4); B.L('#6c6480', [[56, 86], [86, 86]]);
      B.O('#e8501c', 62, 92, 5, 3); B.O('#ffb030', 78, 92, 5, 3);
    }),
    moods: {
      "Every bed has had its bro": 'happy',
      "Here, a tray of broth bow": 'worried'
    }
  },
  'Jean de Venette': {
    skin: 'light', jaw: 'long', nose: 'straight', hair: BROWN, lidded: true, iris: '#2c5080',
    body: B => { habit(['#5a3a22', '#7c5434', '#a07848'])(B); B.B('#f1ece0', [[8, 92], [14, 74], [32, 66], [46, 70], [60, 66], [78, 74], [84, 92], [66, 86], [46, 90], [26, 86]]); B.L('#b8a8a8', [[46, 72], [46, 90]], 1); B.L('#d8ccc0', [[16, 86], [76, 86]], 2); },
    hat: tonsure,
    item: lift(2, B => { book(B, ['#3c2418', '#6c4428'], 56, 70); hand(B, 60, 90, LIGHT); }),
    moods: {
      "I am Jean de Venette, a m": 'sad',
      "A Muslim scholar named Ib": 'surprised',
      "There is no famine this y": 'sad'
    }
  },
  'Ibn al-Wardi': {
    skin: 'tan', jaw: 'narrow', nose: 'hooked', hair: SALT, beard: 'full', moustache: true, old: true, lidded: true,
    body: B => { gown(['#1c4c44', '#2f7d6d', '#48a48c'], '#f1ece0')(B); },
    hat: under(turban(LINEN)),
    item: lift(4, B => { scroll(B, 54, 70, '#2f7d6d'); hand(B, 60, 88, TANH); }),
    moods: {
      "I am Ibn al-Wardi, a Musl": 'sad',
      "It struck India. It destr": 'sad'
    }
  },
  'Daring Friar': {
    skin: 'tan', jaw: 'wide', nose: 'broad', hair: GINGER, stubble: true, thick: true,
    body: B => { habit(['#4c3420', '#7c5434', '#a07848'])(B); cordBelt(B); },
    hat: tonsure,
    item: lift(8, B => {   // a flask of something stronger than water
      B.B('#4c7c38', [[60, 74], [66, 66], [72, 74], [76, 88], [64, 92], [56, 88]]); B.L('#a8d878', [[62, 76], [60, 86]], 2); B.O('#8a5434', 66, 65, 2.6, 4); hand(B, 56, 90, BRWN);
    }),
    moods: {
      "The timid priests have ru": 'angry',
      "A healthy man who visits ": 'worried',
      "Pray for us. Then wash yo": 'happy'
    }
  },
  'Market Seller': {
    skin: 'rosy', jaw: 'round', nose: 'small', hair: BROWN, female: true,
    body: B => { plain(['#8c6840', '#b8884c', '#d8b078'], '#f1ece0')(B); apron(B, '#f1ece0'); },
    hat: coif('#f1ece0', '#b8a8a8'),
    item: lift(6, B => {   // a basket of turnips and onions
      B.B('#c89c50', [[54, 78], [88, 78], [84, 90], [72, 93], [58, 90]]); for (const y of [83, 88]) B.L('#8c6830', [[57, y], [86, y]]);
      for (const [x, y, c] of [[60, 76, '#e8e0d8'], [68, 73, '#c07090'], [77, 75, '#e8e0d8'], [83, 77, '#d8a840']]) { B.O(c, x, y, 4.2, 3.4); B.L('#5ca048', [[x, y - 3], [x, y - 8]], 2); }
      hand(B, 58, 88, ROSY);
    }),
    moods: {
      "Twice the price! Everythi": 'happy',
      "Strange, is it not? There": 'sad'
    }
  },
  'Schoolmaster': {
    skin: 'light', jaw: 'gaunt', nose: 'long', hair: SALT, glasses: '#2a1c14', old: true, eyeW: 8, lidded: true,
    body: B => { gown(BLACKCLOTH, '#c8b8a8')(B); },
    hat: (H, h) => { sleek(H, h); skull(['#0c0814', '#24202c', '#423c50'])(H, h); },
    item: lift(0, B => { B.L(WOOD[1], [[74, 92], [66, 40]], 3); B.L(WOOD[1], [[66, 40], [62, 36]], 3); hand(B, 73, 84, LIGHT); }),
    moods: {
      "Who will teach the childr": 'sad',
      "Top of the class! Not tha": 'happy',
      "Wrong. Back to your slate": 'angry',
      "Come back tomorrow. Bring": 'sad'
    }
  },
  'Town Doctor': {
    skin: 'light', jaw: 'long', nose: 'hooked', hair: BLACK, beard: 'jaw', moustache: true, lidded: true,
    body: B => { gown(['#14181c', '#2c3c44', '#486068'], '#e8e0d0')(B); B.B('#14181c', [[24, 66], [34, 62], [46, 68], [58, 62], [68, 66], [62, 74], [46, 72], [30, 74]]); },
    hat: under(chaperon(['#6c1420', '#a82430', '#d0504c'], false)),
    item: lift(4, B => { flask(B, 72, 80); hand(B, 62, 90, LIGHT); }),
    moods: {
      "The doctors call this sic": 'worried',
      "I say it passes from the ": 'worried'
    }
  },
  'Angry Peasant': {
    skin: 'rosy', jaw: 'square', nose: 'broad', hair: FAIR, stubble: true, thick: true,
    body: B => { tunic(B, ['#4c4034', '#7c6c58', '#a8947c']); B.L('#382014', [[24, 70], [60, 92]], 4); },
    hat: under(hat(H => {   // a rough hood pulled up
      H.B('#5c4a30', [[18, 54], [20, 20], [30, 8], [46, 4], [62, 8], [72, 20], [74, 54], [64, 58], [62, 28], [46, 22], [30, 28], [28, 58]]);
      H.B('#7c6642', [[32, 10], [46, 5], [60, 10], [68, 20], [56, 14], [42, 12]]);
      H.L('#382014', [[26, 30], [30, 20], [46, 17], [62, 20], [66, 30]], 2);
    })),
    item: lift(0, B => {   // a pitchfork
      B.L(WOOD[1], [[76, 92], [80, 50]], 4); B.L('#6c6070', [[72, 48], [88, 46]], 3); for (const x of [72, 80, 88]) B.L('#6c6070', [[x, 48], [x, 34]], 3, 1);
      hand(B, 77, 82, ROSY);
    }),
    moods: {
      "So many dead, and still t": 'angry',
      "We are striking! Peasants": 'angry',
      "Down with the dues!": 'angry'
    }
  },

  // ------------------------------------------------------------ Florence
  'Filippo Brunelleschi': {
    skin: 'light', jaw: 'long', nose: 'straight', hair: BROWN, thick: true, iris: '#3c2418',
    body: B => { gown(['#6c1420', '#a82430', '#d0504c'], '#f1ece0')(B); },
    hat: under(chaperon(['#8c1420', '#c8262c', '#e85850'])),
    item: lift(4, B => {   // the model of a great dome
      B.B('#d8b078', [[56, 90], [60, 74], [72, 62], [84, 74], [88, 90]]); B.B('#e8c898', [[60, 88], [64, 76], [72, 66], [78, 76]]);
      for (const a of [-8, 0, 8]) B.L('#a8784c', [[72, 63], [72 + a * 1.6, 88]]);
      B.L('#a8784c', [[56, 90], [88, 90]], 3); B.O('#f1ece0', 72, 60, 3); hand(B, 56, 90, LIGHT);
    }),
    moods: {
      "Until me. No wooden scaff": 'happy',
      "Eight ribs, all in place!": 'happy',
      "Rebirth. That is what the": 'happy',
      "Architecture is turning a": 'happy'
    }
  },
  'Young Giotto': {
    skin: 'tan', jaw: 'round', nose: 'small', hair: BROWN, child: true, eyeW: 11,
    body: B => { tunic(B, ['#8a7c6c', '#bcae98', '#dcd0bc']); B.L('#8c6840', [[20, 86], [70, 90]], 3); },
    hat: (H, h) => { curls(H, h); },
    item: lift(4, B => {   // a chalk drawing of a sheep on a flat stone
      B.P('#8c8894', [[48, 74], [88, 70], [90, 92], [50, 94]]); B.P('#b8b4c0', [[51, 76], [86, 73], [87, 90], [52, 92]]);
      B.O('#fffaf0', 68, 82, 9, 6); B.O('#fffaf0', 78, 80, 4, 4); B.L('#fffaf0', [[62, 86], [62, 91]], 2); B.L('#fffaf0', [[72, 86], [72, 91]], 2);
      hand(B, 52, 90, BRWN);
    }),
    moods: {
      "Shh! My master Cimabue is": 'happy',
      "You found it! So did Cima": 'happy',
      "Nature and people. That i": 'happy'
    }
  },
  'Cimabue': {
    skin: 'light', jaw: 'gaunt', nose: 'long', hair: WHITE, beard: 'long', old: true, lidded: true, thick: true,
    body: B => { gown(['#1c3c5c', '#2c5c8c', '#4c80b4'], '#c8b8a8')(B); },
    hat: under(chaperon(['#14181c', '#2c3040', '#4c5468'], false)),
    item: lift(2, B => {   // a painter's palette and brush
      B.B('#8a5434', [[54, 70], [76, 66], [88, 76], [80, 90], [62, 92], [52, 82]]); B.O('#2a1c14', 64, 80, 2.4);
      for (const [x, y, c] of [[62, 72, '#c8262c'], [72, 70, '#2c58a8'], [80, 78, '#f4d03f'], [76, 86, '#2f7d6d']]) B.O(c, x, y, 3.4, 2.6);
      hand(B, 58, 88, LIGHT);
    }),
    moods: {
      "A fly! On my painting! Ge": 'happy',
      "That apprentice will be t": 'worried'
    }
  },
  'Francesco Petrarch': {
    skin: 'light', jaw: 'narrow', nose: 'straight', hair: BROWN, lidded: true, iris: '#3c2418',
    body: B => { gown(['#801c24', '#b8312a', '#d85040'], '#f4ead0')(B); B.L('#f4ead0', [[18, 84], [74, 84]], 2); },
    hat: laurel,
    item: lift(2, B => { book(B, ['#1c3c5c', '#2c5c8c'], 56, 70); hand(B, 60, 90, LIGHT); }),
    moods: {
      "I am Petrarch, a writer. ": 'happy',
      "Splendid. A personal achi": 'happy',
      "Not quite. Even great wri": 'worried'
    }
  },
  'Florentine Banker': {
    skin: 'rosy', jaw: 'wide', nose: 'broad', hair: SALT, moustache: true, thick: true, old: true,
    body: furred(['#3c1424', '#6c2038', '#94384c'], ['#4c3c30', '#7c6850', '#a89478']),
    hat: under(chaperon(['#14181c', '#2c2438', '#4c405c'])),
    item: lift(6, B => { for (const [x, y] of [[58, 86], [66, 82], [74, 86], [82, 82], [62, 90], [78, 90]]) coin(B, x, y); hand(B, 54, 90, ROSY); }),
    moods: {}
  },
  'Florentine Painter': {
    skin: 'tan', jaw: 'soft', nose: 'small', hair: BLACK, lidded: true, eyeW: 11,
    body: B => { plain(['#8c6840', '#b89060', '#d8b890'], '#f1ece0')(B); for (const [x, y, c] of [[26, 82, '#c8262c'], [60, 86, '#2c58a8'], [36, 90, '#f4d03f']]) B.O(c, x, y, 3.4, 2.4); },
    hat: (H, h) => { flowing(H, h); beret(['#1c3c5c', '#2c5c8c', '#4c80b4'])(H, h); },
    item: lift(0, B => { B.L(WOOD[1], [[70, 92], [80, 54]], 3); B.L('#c8262c', [[80, 54], [84, 46]], 4, 1); hand(B, 72, 86, TANH); }),
    moods: {
      "Painters now show citysca": 'happy'
    }
  },
  'Stonemason': {
    skin: 'brown', jaw: 'square', nose: 'broad', hair: BROWN, stubble: true, thick: true,
    body: B => { tunic(B, ['#6c6a74', '#a8a4b0', '#d0ccd8']); apron(B, '#4c4034'); },
    hat: (H, h) => { short(H, h); skull(['#5a3a22', '#7c5434', '#a07848'])(H, h); dust(H); },
    item: lift(0, B => { B.L(WOOD[1], [[70, 92], [76, 64]], 4); B.P('#6c6a74', [[64, 60], [88, 56], [90, 68], [66, 72]]); B.L('#c8c4d0', [[66, 62], [87, 58]], 2); hand(B, 72, 86, BRWN); }),
    moods: {
      "Pointed Gothic arches are": 'happy',
      "And the statues! So real ": 'happy'
    }
  },
  'Traveler from the North': {
    skin: 'rosy', jaw: 'long', nose: 'broad', hair: FAIR, stubble: true, iris: '#2c5080',
    body: B => { furred(['#3c4c38', '#5c7450', '#7c9c6c'], ['#6c6a74', '#a8a4b0', '#d8d4e0'])(B); },
    hat: under(hat(H => {   // a fur hat
      H.B('#8c8894', [[22, 30], [22, 14], [32, 6], [46, 3], [60, 6], [70, 14], [70, 30], [58, 26], [46, 24], [34, 26]]);
      for (const [x, y] of [[26, 14], [34, 8], [44, 6], [54, 7], [62, 11], [68, 18], [28, 24], [66, 26]]) H.L('#d8d4e0', [[x, y], [x + 2, y + 5]], 2, 1);
    })),
    item: B => staff(B, 78, null),
    moods: {
      "Back home, nobody has hea": 'sad',
      "Even here it is for the r": 'sad'
    }
  },

  // ------------------------------------------------------------ Portugal
  'Prince Henry': {
    skin: 'light', jaw: 'wide', nose: 'straight', hair: BROWN, beard: 'jaw', thick: true, lidded: true, iris: '#2c5080',
    body: B => { furred(['#14101a', '#2c2430', '#483c54'], ['#4c3c30', '#7c6850', '#a89478'])(B); B.L(GOLD, [[34, 68], [45, 78], [56, 68]], 2); B.O('#c8262c', 45, 80, 3); },
    hat: under(chaperon(['#0c0814', '#1c1424', '#342844'])),
    item: lift(4, B => { compass(B, 70, 80); hand(B, 60, 90, LIGHT); }),
    moods: {
      "A new ship, a new way to ": 'happy'
    }
  },
  "Henry's Clerk": {
    skin: 'light', jaw: 'narrow', nose: 'small', hair: BLACK, eyeW: 11, lidded: true,
    body: B => { doublet(['#28365c', '#3f5c8c', '#6080b4'])(B); },
    hat: (H, h) => { bob(H, h); skull(['#14181c', '#24303c', '#3c4c5c'])(H, h); },
    item: lift(0, B => { B.P(PAPER[1], [[6, 76], [28, 72], [32, 90], [10, 92]]); for (const y of [80, 84, 88]) B.L('#2a1224', [[11, y], [26, y - 3]]); quill(B, 34); hand(B, 30, 86, LIGHT); }),
    moods: {}
  },
  'Shipwright': {
    skin: 'tan', jaw: 'wide', nose: 'broad', hair: BROWN, beard: 'jaw', thick: true,
    body: B => { plain(['#4c4034', '#7c6c58', '#a8947c'], '#c8b8a8')(B); apron(B, '#5a3a22'); },
    hat: under(hat(H => {   // a headcloth knotted at the brow
      H.B('#e8dcc0', [[22, 30], [22, 16], [34, 8], [58, 8], [70, 16], [70, 30], [58, 25], [44, 23], [32, 26]]);
      H.B('#fffaf0', [[40, 10], [56, 10], [64, 16], [50, 14]]);
      H.L('#b8a888', [[24, 24], [46, 18], [68, 24]], 2); H.B('#e8dcc0', [[64, 22], [76, 28], [76, 38], [68, 32]]);
    })),
    item: lift(0, B => { B.L(WOOD[1], [[70, 92], [76, 60]], 4); B.P('#8c88a4', [[68, 56], [88, 52], [88, 62], [72, 66]]); hand(B, 72, 86, TANH); }),
    moods: {
      "You think like a shipwrig": 'happy',
      "That would sink us. Try a": 'angry'
    }
  },
  "Ship's Navigator": {
    skin: 'tan', jaw: 'gaunt', nose: 'long', hair: BLACK, stubble: true, lidded: true,
    body: B => { plain(['#1c3c5c', '#2c5c8c', '#4c80b4'], '#e8dcc0')(B); B.L('#c8a064', [[22, 72], [66, 92]], 4); },
    hat: under(barretina),
    item: lift(2, B => {   // a wooden quadrant
      B.P(WOOD[1], [[58, 90], [58, 60], [88, 90]]); B.P(WOOD[2], [[62, 85], [62, 68], [80, 85]]);
      B.L('#2a1224', [[58, 60], [64, 80]]); B.O(BRASS[1], 64, 80, 2.4); for (const [x, y] of [[64, 70], [72, 78], [76, 84]]) B.D('#2a1224', x, y, 2, 2);
      hand(B, 58, 90, TANH);
    }),
    moods: {
      "We learned of both throug": 'happy',
      "The Azores! Land ho! By 1": 'happy'
    }
  },
  'Barcelona Captain': {
    skin: 'rosy', jaw: 'square', nose: 'hooked', hair: BLACK, moustache: 'big', beard: 'goatee', thick: true,
    body: B => { doublet(['#3c1424', '#6c2038', '#94384c'])(B); B.L(GOLD, [[18, 84], [46, 90], [74, 82]], 5); B.O(GOLD, 46, 90, 3); },
    hat: under(barretina),
    item: B => sword(B, 80),
    moods: {}
  },
  'Genoese Sailor': {
    skin: 'tan', jaw: 'round', nose: 'small', hair: BLACK, earring: GOLD, eyeW: 11,
    body: B => { tunic(B, ['#8a7c6c', '#e8e0d0', '#fffaf0']); for (let y = 74; y < 92; y += 6) B.L('#3f6fa8', [[16, y], [76, y + 1]], 2); },
    hat: (H, h) => { curls(H, h); H.L('#c8262c', [[24, 28], [44, 21], [67, 27]], 4); H.L('#c8262c', [[64, 27], [76, 36], [74, 46]], 3, 1); },
    moods: {}
  },
  'Castilian Envoy': {
    skin: 'light', jaw: 'narrow', nose: 'long', hair: BLACK, beard: 'goatee', moustache: true, lidded: true,
    body: B => { doublet(['#0c0814', '#1c1824', '#342c44'])(B); B.L('#c8262c', [[30, 70], [46, 78], [62, 70]], 2); B.B('#f1ece0', [[30, 66], [38, 62], [46, 66], [54, 62], [62, 66], [54, 72], [46, 69], [38, 72]]); },
    hat: under(beret(['#0c0814', '#1c1824', '#342c44'], '#c8262c')),
    item: lift(2, B => { scroll(B, 54, 70, '#c8262c'); hand(B, 60, 88, LIGHT); }),
    moods: {}
  },
  'Island Colonist': {
    skin: 'brown', jaw: 'round', nose: 'broad', hair: BROWN, stubble: true,
    body: B => { tunic(B, ['#6c5a3c', '#a08c60', '#c8b484']); B.L('#4c3020', [[24, 70], [62, 92]], 4); },
    hat: under(straw),
    item: lift(0, B => {   // a sack of seed
      B.B('#d8b878', [[56, 70], [70, 64], [86, 70], [88, 90], [72, 94], [58, 90]]); B.L('#8c6830', [[58, 72], [86, 72]], 3);
      for (const [x, y] of [[68, 82], [78, 84], [72, 88]]) B.O('#f4d03f', x, y, 2.4, 1.8);
    }),
    moods: {
      "The prince granted me lan": 'happy'
    }
  },

  // ------------------------------------------------------------ Hawaii
  'Hawaiian Chief': {
    skin: 'brown', jaw: 'wide', nose: 'broad', hair: BLACK, thick: true, moustache: 'big', stubble: true,
    body: featherCape('#c8262c', '#f4d03f'),
    hat: under(mahiole('#c8262c', '#f4d03f')),
    item: B => { B.L(WOOD[1], [[8, 92], [14, 50]], 5); B.O('#fffaf0', 14, 46, 6); for (const dx of [-5, 0, 5]) B.L('#c8262c', [[14 + dx * 0.4, 44], [14 + dx, 30]], 5, 1); hand(B, 11, 80, BRWN); },
    moods: {
      "Strangers! You did not co": 'surprised',
      "Our kingdoms fight one an": 'worried'
    }
  },
  'Fisher': {
    skin: 'deep', jaw: 'long', nose: 'broad', hair: BLACK, stubble: true,
    body: B => { kapa(['#a07c50', '#d8b888', '#f0d8b0'], '#6c3c1c')(B); },
    hat: (H, h) => { shaggy(H, h); H.L('#fffaf0', [[25, 28], [44, 21], [66, 27]], 3); },
    item: lift(0, B => {   // a casting net with shell weights
      B.B('#c8b890', [[54, 66], [70, 58], [88, 68], [86, 90], [68, 92], [56, 84]]);
      for (let i = 0; i < 4; i++) { B.L('#8c7850', [[56 + i * 8, 62 + i], [58 + i * 7, 90]]); B.L('#8c7850', [[54, 70 + i * 6], [88, 70 + i * 6]]); }
      for (const [x, y] of [[58, 90], [68, 91], [78, 90]]) B.O('#fffaf0', x, y, 2.4);
    }),
    moods: {}
  },
  'Farmer': {
    skin: 'brown', jaw: 'round', nose: 'broad', hair: BLACK,
    body: B => { kapa(['#c8a470', '#e8cc98', '#f8e8c0'], '#8c5c2c')(B); },
    hat: (H, h) => { short(H, h); fernBand('#3c7c34')(H, h); },
    item: lift(0, B => {   // heart shaped taro leaves
      for (const [x, y, a] of [[64, 68, -6], [76, 62, 0], [86, 70, 6]]) { B.L('#3c7c34', [[72, 92], [x, y + 8]], 3); B.B('#5ca048', [[x - 8, y], [x, y - 8], [x + 8, y], [x, y + 10]]); B.L('#8cc860', [[x, y - 6], [x, y + 6]]); }
      hand(B, 70, 90, BRWN);
    }),
    moods: {}
  },
  'Highland Hunter': {
    skin: 'deep', jaw: 'square', nose: 'straight', hair: BLACK, thick: true, eyeW: 11,
    body: B => { kapa(['#5c4028', '#8c6840', '#b89060'], '#2a1c14')(B); },
    hat: (H, h) => { flowing(H, h); fernBand('#3c7c34', [[30, 22, -8, -12, ['#c8a028', '#f4d03f']], [40, 20, -4, -15, ['#c8a028', '#f4d03f']], [52, 21, 6, -14, ['#c8a028', '#f4d03f']]])(H, h); },
    item: B => spear(B, 78, '#8c6840'),
    moods: {
      "The highlands are cold an": 'happy'
    }
  },
  "Noble's Guard": {
    skin: 'brown', jaw: 'square', nose: 'broad', hair: BLACK, thick: true, stubble: true,
    body: B => { kapa(['#8c3c1c', '#c8582c', '#e88050'], '#2a1c14')(B); },
    hat: under(mahiole('#f4d03f', '#c8262c')),
    item: lift(0, B => { B.L(WOOD[1], [[72, 92], [78, 44]], 5); for (let y = 48; y < 78; y += 6) { B.P('#fffaf0', [[75, y], [68, y + 3], [76, y + 5]]); B.P('#fffaf0', [[79, y], [87, y + 3], [78, y + 5]]); } hand(B, 74, 84, BRWN); }),
    moods: {
      "These lands are kept for ": 'angry'
    }
  },
  'Priest': {
    skin: 'tan', jaw: 'gaunt', nose: 'long', hair: SALT, old: true, lidded: true, thick: true,
    body: B => { kapa(['#c8c0a8', '#f0e8d0', '#fffaf0'], '#8c6840')(B); lei(B, ['#3c7c34', '#5ca048'], 66); },
    hat: (H, h) => { flowing(H, h); H.L('#fffaf0', [[24, 29], [44, 21], [67, 28]], 5); H.L('#3c7c34', [[25, 26], [44, 19], [66, 25]], 2); },
    item: B => staff(B, 76, (b, x, y) => { b.P('#fffaf0', [[x, y], [x + 12, y - 4], [x + 12, y + 8], [x, y + 6]]); b.L('#c8262c', [[x + 2, y + 1], [x + 10, y - 1]], 2); }),
    moods: {
      "The gods favor this islan": 'worried'
    }
  },
  'Keeper of Genealogies': {
    skin: 'brown', jaw: 'soft', nose: 'broad', hair: WHITE, beard: 'full', moustache: true, old: true, lidded: true,
    body: B => { kapa(['#a8845c', '#d8b888', '#f0d8b0'], '#5c3c1c')(B); lei(B, ['#f1ece0', '#e8a8c8'], 66); },
    hat: (H, h) => { flowing(H, h); H.L('#e8a8c8', [[24, 29], [44, 21], [67, 28]], 4); },
    item: lift(2, B => {   // a long cord of knots that remembers the names
      B.L(WOOD[1], [[54, 66], [86, 64]], 3);
      for (const [x, c] of [[58, '#c8262c'], [64, '#f1ece0'], [70, '#c8262c'], [76, '#f1ece0'], [82, '#c8262c']]) { B.L(c, [[x, 66], [x - 1, 86]], 2); for (const y of [74, 80]) B.O(c, x - 0.6, y, 1.8); }
      hand(B, 56, 76, BRWN);
    }),
    moods: {
      "We have no writing. So we": 'sad'
    }
  },
  'Net Weaver': {
    skin: 'brown', jaw: 'soft', nose: 'small', hair: BLACK, female: true, earring: '#fffaf0',
    body: B => { kapa(['#7c1c40', '#b83458', '#e0607c'], '#fffaf0')(B); lei(B, ['#fffaf0', '#f4d03f'], 66); },
    back: fall,
    hat: (H, h) => { sleek(H, h); for (const [x, y, c] of [[30, 24, '#fffaf0'], [38, 20, '#f4d03f'], [48, 19, '#fffaf0'], [58, 21, '#f4d03f']]) { H.O(c, x, y, 3.4); H.O('#c8262c', x, y, 1.2); } },
    item: lift(2, B => {   // a half made net on its frame
      B.L(WOOD[1], [[52, 92], [56, 62]], 3); B.L(WOOD[1], [[88, 92], [84, 62]], 3);
      for (let i = 0; i < 5; i++) B.L('#c8b890', [[56 + i * 7, 64], [55 + i * 8, 90]]);
      for (let j = 0; j < 4; j++) B.L('#c8b890', [[56, 70 + j * 6], [86, 70 + j * 6]]);
      hand(B, 60, 88, BRWN);
    }),
    moods: {}
  },
  'Warrior': {
    skin: 'tan', jaw: 'wide', nose: 'hooked', hair: BLACK, thick: true,
    body: B => { kapa(['#2c2c3c', '#4c4c64', '#6c6c88'], '#c8262c')(B); B.L('#c8262c', [[24, 70], [64, 92]], 4); },
    hat: (H, h) => { shaggy(H, h); H.L('#c8262c', [[25, 28], [44, 21], [66, 27]], 4); tattooLines(H, '#2c2c48'); },
    item: B => {   // a club studded with sharks' teeth
      B.B(WOOD[1], [[66, 92], [80, 40], [88, 44], [84, 62], [74, 92]]);
      for (let y = 44; y < 80; y += 6) { B.P('#fffaf0', [[85, y], [92, y + 2], [85, y + 4]]); }
      hand(B, 72, 84, TANH);
    },
    moods: {
      "The island is split into ": 'angry'
    }
  },
  'Old Voyager': {
    skin: 'deep', jaw: 'gaunt', nose: 'long', hair: WHITE, old: true, lidded: true, thick: true, rimOk: true,
    body: B => { kapa(['#4c5c70', '#7c90a8', '#a8bcd0'], '#2a1c14')(B); },
    hat: (H, h) => { flowing(H, h); H.L('#a8bcd0', [[24, 29], [44, 21], [67, 28]], 4); tattooLines(H, '#1c2438'); },
    item: B => paddle(B, 74),
    moods: {
      "Canoes still cross now an": 'sad',
      "The sea is wide. It is ea": 'sad'
    }
  },
  'Maori Carver': {
    skin: 'tan', jaw: 'wide', nose: 'broad', hair: BLACK, thick: true, rimOk: true,
    body: korowai(['#5c4a24', '#8c7438', '#b89c58']),
    hat: (H, h) => { huia(H, h); moko(H); },
    item: lift(0, B => {   // a carving adze and a half-finished post
      B.L(WOOD[1], [[70, 92], [76, 56]], 4); B.P('#2f7d6d', [[66, 52], [90, 48], [90, 58], [70, 62]]); B.L('#8cc8a8', [[68, 53], [89, 50]], 2);
      hand(B, 72, 86, TANH);
    }),
    moods: {
      "Greetings. I fell through": 'happy',
      "So we carve. Our art is t": 'happy',
      "Our war leaders and pries": 'worried'
    }
  },
  // ---- townsfolk
  'Sail Maker': {
    skin: 'tan', jaw: 'square', nose: 'broad', hair: BROWN, beard: 'jaw', moustache: true,
    body: B => { tunic(B, ['#60442c', '#8a6a4a', '#ac8c68']); apron(B, '#d8c8a0'); },
    hat: (H, h) => { short(H, h); bandOn('#b8312a', 5)(H, h); },
    item: B => { B.L(WOOD[1], [[76, 92], [72, 64]], 4); B.P(STEEL[1], [[62, 62], [76, 58], [76, 68], [64, 72]]); hand(B, 75, 85, TANH); },
    moods: { 'Sailors here': 'happy' }
  },
  'Merchant': {
    skin: 'light', jaw: 'round', nose: 'hooked', hair: GINGER, moustache: 'big',
    body: furred(['#48381c', '#6a5a3a', '#8c7c58']),
    hat: under(beret(['#24442c', '#3f6a4a', '#5c8c68'])),
    item: B => scroll(B, 58, 72),
    moods: { 'We send our': 'happy' }
  },
  'Sailor\'s Cousin': {
    skin: 'brown', jaw: 'soft', nose: 'small', hair: BLACK, child: true, eyeW: 11,
    body: B => tunic(B, ['#a8885c', '#c9b48a', '#e8d8b0']),
    hat: knit(BLUE, '#f1ece0'),
    item: B => paddle(B, 76), brow: '#160c1c',
    moods: { 'The Ottoman': 'worried' }
  },
  'Old Tutor': {
    skin: 'light', jaw: 'long', nose: 'long', hair: WHITE, old: true, beard: 'long', moustache: true,
    body: furred(['#2c2838', '#4a4458', '#6c6478'], WHITE[2]),
    hat: under(beret(['#14121c', '#22202e', '#404058'])),
    item: lift(6, B => book(B, ['#801c24', '#b8312a'], 58, 80)), glasses: '#4a4660',
    moods: { 'Since the': 'worried' }
  },
  'Returned Traveler': {
    skin: 'rosy', jaw: 'gaunt', nose: 'straight', hair: GINGER, beard: 'full', moustache: true,
    body: B => { tunic(B, ['#3c4c30', '#5a6a4a', '#7c8c68']); strap(B, LEATHER[1]); },
    hat: sombreroFolk(['#3c2c20', '#5a4630', '#7c644c']),
    item: B => staff(B, 77, (b, x) => hand(b, x - 2, 77, ROSY)),
    moods: { 'Indian and': 'happy' }
  },
  'Treasury Clerk': {
    skin: 'light', jaw: 'narrow', nose: 'straight', hair: BROWN, moustache: true, eyeW: 9,
    body: official(['#3c2c20', '#5a4a3a', '#7c6a58'], BRASS[1]),
    hat: under(ribbonCap(['#24242c', '#3a3a44', '#585864'])),
    item: B => { book(B, ['#1c3c24', '#2c6440'], 58, 72); coin(B, 30, 82); coin(B, 34, 87); },
    moods: { 'Europe pays for': 'worried' }
  },
  'Cargo Keeper': {
    skin: 'tan', jaw: 'wide', nose: 'small', hair: BLACK, moustache: true,
    body: B => tunic(B, BLUE),
    hat: straw,
    item: B => { B.B('#f1ece0', [[64, 68], [76, 68], [74, 74], [84, 82], [78, 92], [62, 92], [56, 82], [66, 74]]); B.L('#3f6fa8', [[60, 80], [80, 80]], 3); B.L('#3f6fa8', [[62, 86], [78, 86]], 2); },
    moods: { 'The first great': 'happy' }
  },
  'Ship\'s Secretary': {
    skin: 'light', jaw: 'soft', nose: 'straight', hair: BLACK, beard: 'jaw',
    body: wrapRobe(['#1c4c3c', '#2f7a5a', '#48a078']),
    hat: under(gauze()),
    item: B => { book(B, ['#28486c', '#3f6fa8'], 58, 74); quill(B); },
    moods: { 'The Ming first': 'happy' }
  },
  'Town Merchant': {
    skin: 'deep', jaw: 'round', nose: 'broad', hair: BLACK, beard: 'full', moustache: true,
    body: B => { tunic(B, ['#a8945c', '#e8d8a0', '#fff0c8']); B.L(RED[1], [[18, 86], [46, 91], [72, 84]], 6); B.L(GOLD, [[34, 66], [45, 76], [56, 66]], 3); },
    hat: under(turban(LINEN, GOLD)),
    moods: { 'Merchants from': 'happy' }
  },
  'Parish Clerk': {
    skin: 'light', jaw: 'long', nose: 'hooked', hair: BROWN, lidded: true, bald: true,
    body: B => { habit(['#48402c', '#6a5a46', '#8c7c66'])(B); cordBelt(B); },
    hat: tonsure,
    item: B => staff(B, 77, (b, x) => hand(b, x - 2, 77, LIGHT)),
    moods: { 'Between 1348': 'sad' }
  },
  'Young Scholar': {
    skin: 'rosy', jaw: 'soft', nose: 'small', hair: FAIR, child: true, eyeW: 11,
    body: furred(['#28486c', '#3f6fa8', '#6090c8']),
    hat: bob,
    item: lift(8, B => book(B, ['#4c2c18', '#8a5434'], 58, 82)), brow: '#160c1c',
    moods: { 'Hunger came': 'worried' }
  },
  'Dome Worker': {
    skin: 'tan', jaw: 'square', nose: 'broad', hair: BROWN, beard: 'jaw', moustache: true, stubble: true,
    body: B => { tunic(B, ['#807868', '#a8a090', '#c8c0b0']); apron(B, '#5a5048'); },
    hat: under(skull(['#b8ac94', '#e8e0cc', '#fffaf0'])),
    item: B => { B.L(WOOD[1], [[78, 92], [74, 74]], 4); B.P(STEEL[1], [[62, 68], [80, 62], [76, 76]]); hand(B, 77, 86, TANH); },
    moods: { 'Brunelleschi': 'worried' }
  },
  'Bank Clerk': {
    skin: 'light', jaw: 'narrow', nose: 'long', hair: BLACK,
    body: official(NAVY, GOLD),
    hat: under(beret(['#14121c', '#22202e', '#404058'])),
    item: B => { for (let i = 0; i < 3; i++) coin(B, 70, 90 - i * 4); for (let i = 0; i < 2; i++) coin(B, 80, 90 - i * 4); hand(B, 62, 88, LIGHT); },
    moods: { 'Even the Church': 'happy' }
  },
  'Paint Grinder': {
    skin: 'rosy', jaw: 'round', nose: 'small', hair: BROWN,
    body: B => { tunic(B, ['#60481c', '#8a6a3a', '#ac8c58']); apron(B, '#3f5a3a'); B.O('#b8312a', 40, 84, 3); B.O('#3f6fa8', 52, 88, 3); },
    hat: under(beret(['#24442c', '#3f6a4a', '#5c8c68'])),
    item: B => { B.L(WOOD[1], [[76, 92], [72, 62]], 3); B.L(STEEL[1], [[72, 66], [71, 60]], 5); B.P('#d8302c', [[68, 60], [70, 50], [75, 58]]); hand(B, 75, 84, ROSY); },
    moods: { 'We study how to': 'happy' }
  },
  'Art Patron': {
    skin: 'light', jaw: 'soft', nose: 'hooked', hair: BLACK, female: true, earring: GOLD,
    body: furred(['#54245c', '#7a3f8a', '#9c60ac']),
    hat: (H, h) => { bun(H, h); bandOn(GOLD, 3)(H, h); H.O('#b8312a', 44, 19, 3); },
    back: fall, item: B => collar(B, [GOLD, '#fffaf0']),
    moods: { 'We look to': 'happy' }
  },
  'Chart Student': {
    skin: 'light', jaw: 'wide', nose: 'straight', hair: GREY, beard: 'jaw', moustache: true,
    body: official(['#24405c', '#3f5a7a', '#5c7c9c'], '#f4d03f'),
    hat: under(beret(['#4c1420', '#7a2a3a', '#9c4854'], '#f4ead0')),
    item: B => scroll(B, 58, 72), glasses: '#8c5c24',
    moods: { 'Better maps and': 'happy' }
  },
  'Pilot': {
    skin: 'tan', jaw: 'gaunt', nose: 'long', hair: BROWN, beard: 'full', moustache: true, lidded: true,
    body: B => { tunic(B, NAVY); strap(B, LEATHER[1]); },
    hat: knit(MAROON, '#e8dcc0'),
    item: B => compass(B, 72, 80),
    moods: { 'Portugal took': 'happy' }
  },
  'Chief\'s Attendant': {
    skin: 'brown', jaw: 'long', nose: 'broad', hair: WHITE, old: true, beard: 'jaw', moustache: true,
    body: B => { kapa(['#a8885c', '#c9a870', '#e8cc98'])(B); lei(B, ['#e8d8a0', '#f4ead0']); },
    hat: flowing,
    moods: { 'The first': 'happy' }
  },
  'Cloth Beater': {
    skin: 'brown', jaw: 'round', nose: 'small', hair: BLACK, female: true,
    body: B => { kapa(['#a89860', '#d8c890', '#f4e8b8'])(B); },
    hat: (H, h) => { curls(H, h); },
    back: fall, item: B => { B.L(WOOD[1], [[78, 92], [70, 64]], 8); B.L(WOOD[2], [[76, 86], [69, 65]], 2); hand(B, 76, 84, BRWN); },
    moods: { 'We keep our': 'happy' }
  }
  // ---- end townsfolk
};

// Chapter 21's faces: Russia and Japan. Framing and emotions come from rig.js,
// shared clothes and hair from cast16.js. moods: how a line starts -> which face
// (else neutral). Clothes follow each walking sprite and the textbook's years.
import { SKINS, INK } from '../rig.js';
import { BLACK, BROWN, GREY, GINGER, FAIR, GOLD, tunic, wrapRobe, plain, hairCap, short, shaggy, bun } from '../cast16.js';
import { folk } from '../townsfolk-late.js';

const SILVER = '#d0ccdc';
const WHITE = ['#6c5c70', '#b8acb8', '#e4dcd8', '#fffaf0'];
const AUBURN = ['#401814', '#782c1c', '#a84824', '#d87840'];
const SANDY = ['#4c3020', '#8c6438', '#c09458', '#e8c888'];

// uniform and cloth ramps: shadow, main, light
const ARMY = ['#243830', '#3f5a48', '#5c7c64'];
const KHAKI = ['#5c4c38', '#8a7a5a', '#aa9a74'];
const NAVY = ['#141c34', '#2a3a5a', '#485c84'];
const BLACKCLOTH = ['#100c18', '#22202e', '#3c3850'];
const CREAM = ['#a89878', '#dcccaa', '#f4ead0'];

// ---------------------------------------------------------------- clothes
// A coat open over a shirt, with lapels and buttons.
const coat = (t, neck = '#fff8ea', button = GOLD) => B => {
  tunic(B, t);
  B.B(neck, [[34, 66], [44, 63], [56, 66], [50, 80], [46, 92], [41, 80]]);
  B.P(t[0], [[30, 66], [37, 65], [45, 84], [45, 92], [39, 92], [33, 76]]);
  B.P(t[2], [[62, 66], [54, 65], [47, 84], [47, 92], [53, 92], [60, 76]]);
  for (const y of [79, 86]) { B.O(button, 33, y, 1.6); B.O(button, 61, y, 1.6); }
};
// A uniform: standing collar and a row of buttons, epaulettes for officers.
const uniform = (t, collar, epaulettes, button = GOLD) => B => {
  tunic(B, t);
  B.L(t[0], [[46, 76], [46, 92]], 2);
  for (const y of [79, 85, 91]) B.O(button, 46, y, 1.6);
  B.B(collar, [[33, 64], [45, 70], [58, 64], [59, 71], [45, 76], [32, 71]]);
  if (epaulettes) for (const x of [16, 73]) { B.O(epaulettes, x, 72, 7, 3); for (let i = -5; i <= 5; i += 2.5) B.L(epaulettes, [[x + i, 73], [x + i, 78]]); }
};
// robe with an open waistcoat over it
const vested = (robe, vest, edge = GOLD) => B => {
  wrapRobe(robe)(B);
  B.B(vest[0], [[14, 92], [20, 73], [33, 66], [38, 80], [36, 92]]);
  B.B(vest[1], [[20, 92], [23, 75], [32, 69], [35, 82], [33, 92]]);
  B.B(vest[0], [[78, 92], [72, 73], [58, 66], [52, 80], [54, 92]]);
  B.B(vest[1], [[72, 92], [69, 75], [60, 69], [55, 82], [57, 92]]);
  B.L(edge, [[33, 67], [38, 80], [36, 92]]); B.L(edge, [[58, 67], [52, 80], [54, 92]]);
};
// the stiff winged shoulders samurai wore on formal days
const winged = (robe, wing, edge) => B => {
  wrapRobe(robe)(B);
  B.P(wing[0], [[2, 74], [34, 66], [41, 92], [16, 92]]);
  B.P(wing[1], [[7, 74], [32, 68], [37, 92], [20, 92]]);
  B.P(wing[0], [[88, 74], [57, 66], [51, 92], [74, 92]]);
  B.P(wing[1], [[83, 74], [59, 68], [55, 92], [70, 92]]);
  if (edge) { B.L(edge, [[4, 75], [33, 67]], 2); B.L(edge, [[86, 75], [58, 67]], 2); }
};
const sashBelt = (B, col, y = 88) => B.L(col, [[18, y - 1], [46, y + 1], [74, y - 1]], 6);
const tie = (B, col) => { B.L(col, [[40, 68], [45, 72], [50, 68]], 3); B.L(col, [[45, 72], [45, 82]], 4, 2); };
const cross = (B, col) => { B.L('#4c3020', [[36, 68], [45, 82], [55, 68]]); B.L(col, [[45, 80], [45, 90]], 3); B.L(col, [[41, 83], [49, 83]], 3); };
const watch = B => { B.L(GOLD, [[34, 80], [46, 88], [60, 80]], 2); B.O('#8c6420', 34, 81, 6); B.O(GOLD, 34, 81, 4.8); B.O('#fff8ea', 34, 81, 3.2); B.L(INK, [[34, 81], [34, 78.5]]); B.L(INK, [[34, 81], [36, 82]]); };

// ---------------------------------------------------------------- hair
// short hair that follows the skull and goes round the back of the ear
const neat = (H, h) => {
  hairCap(H, h, 26);
  H.B(h[1], [[56, 22], [65, 24], [68, 33], [66, 39], [63, 35], [60, 36], [59, 41], [57, 37], [57, 28]]);
  H.B(h[1], [[65, 34], [70, 37], [70, 48], [66, 55], [62, 54], [66, 50], [68, 42]]);
};
const sideburn = (H, h, low = 50) => H.B(h[1], [[58, 25], [63, 29], [63, low - 6], [61, low], [59, low - 4], [60, 35]]);
// brushed straight back off a high forehead
const sweptBack = (H, h) => {
  H.B(h[1], [[25, 34], [23, 18], [34, 8], [52, 6], [66, 15], [70, 30], [68, 40], [64, 37], [60, 39], [59, 29], [54, 23], [44, 21], [33, 23], [29, 34]]);
  H.L(h[2], [[30, 20], [40, 11], [58, 12]], 3, 1); H.L(h[2], [[36, 21], [48, 15], [65, 21]], 2, 1);
  H.L(h[0], [[31, 24], [46, 18], [62, 24], [67, 35]]); H.L(h[3], [[40, 18], [47, 10], [56, 9]]); H.L(h[0], [[36, 20], [33, 11]], 2);
};
// the folded topknot lying forward along the crown
const topknot = (H, h, tie = '#f4ead0') => {
  H.B(h[1], [[58, 24], [68, 30], [69, 46], [63, 48], [60, 34]]);
  hairCap(H, h, 26);
  H.L(h[1], [[56, 15], [50, 6], [38, 6]], 7, 4); H.L(h[2], [[52, 8], [41, 5]], 2);
  H.L(tie, [[58, 17], [52, 12]], 3);
};
// shaved crown, hair kept at the sides and tied over the top
const shavedKnot = (H, h) => {
  H.B('#dc9874', [[26, 30], [31, 15], [46, 10], [60, 15], [64, 28], [46, 23]]);
  H.L('#f2bc90', [[35, 16], [46, 13], [55, 15]], 2);
  H.B(h[1], [[55, 16], [66, 24], [70, 44], [63, 49], [60, 32]]);
  H.B(h[1], [[25, 30], [31, 25], [29, 36], [30, 42], [25, 40]]);
  H.L(h[1], [[63, 22], [60, 9], [51, 6]], 5, 4); H.L(h[1], [[57, 8], [46, 8], [37, 11]], 7, 5); H.L(h[2], [[52, 6], [42, 9]], 2); H.L('#c8262c', [[60, 13], [55, 6]], 3);
};
const womanBack = (H, h) => H.B(h[1], [[24, 22], [60, 18], [71, 36], [68, 58], [58, 62], [28, 52]]);
const womanHair = (H, h) => { bun(H, h); H.L(h[1], [[44, 15], [32, 22], [28, 36]], 4, 2); H.L(h[1], [[44, 15], [58, 22], [62, 38], [61, 50]], 5, 2); H.L(h[2], [[34, 19], [44, 15], [56, 19]], 2); };

// ---------------------------------------------------------------- face marks
const lines = (H, col) => { H.L(col, [[47, 49], [52, 54], [52, 60]]); H.L(col, [[59, 39], [63, 37]]); };
const freckles = (H, col) => { for (const [x, y] of [[52, 49], [55, 47], [57, 50], [31, 48], [33, 50]]) H.D(col, x, y); };
const mole = (H, x, y) => H.D('#4a2030', x, y, 2, 2);
const soot = H => { H.L('#6e4a44', [[52, 49], [58, 47]], 2); H.L('#6e4a44', [[53, 52], [57, 51]]); H.L('#6e4a44', [[47, 28], [55, 27]], 2); };
const plaster = H => { H.L('#e8cc98', [[52, 48], [58, 53]], 4); H.L('#e8cc98', [[58, 48], [52, 53]], 4); H.D('#a88858', 54, 50, 2, 2); };

// ---------------------------------------------------------------- headwear
// Russian officers' and soldiers' cap: a wide flat top, a band and a short peak.
const forage = (c, band, badge, visor = true) => H => {
  H = H.fit();
  H.cut(23);
  H.B(c[1], [[24, 22], [16, 12], [27, 6], [46, 4], [64, 6], [76, 13], [67, 22]]);
  H.L(c[2], [[24, 9], [46, 6], [68, 10]], 2);
  H.L(c[0], [[18, 13], [30, 18], [60, 18], [74, 14]], 2);
  H.P(band, [[24, 17], [66, 17], [67, 25], [23, 25]]);
  if (visor) { H.B('#14101a', [[19, 27], [27, 22], [45, 21], [52, 23], [36, 25], [23, 29]]); H.L('#5c5470', [[24, 26], [34, 23], [44, 22]]); }
  if (badge) { H.O(badge, 40, 21, 3); H.D('#fff2b0', 39, 20, 2, 1); }
};
// A working man's soft cap, puffed to one side.
const workCap = c => H => {
  H = H.fit();
  H.cut(23);
  H.B(c[1], [[22, 25], [22, 14], [34, 7], [52, 7], [70, 12], [74, 21], [66, 26]]);
  H.B(c[2], [[46, 9], [60, 10], [70, 17], [56, 15]]);
  H.L(c[0], [[23, 23], [44, 19], [67, 24]], 4);
  H.B(c[0], [[18, 28], [26, 23], [44, 22], [48, 25], [34, 27], [22, 31]]);
  H.L(c[0], [[46, 8], [44, 18]]);
};
// Round fur hat.
const furHat = c => H => {
  H = H.fit();
  H.cut(23);
  H.B(c[1], [[21, 26], [18, 14], [27, 5], [45, 2], [63, 5], [72, 14], [70, 27], [46, 23]]);
  H.B(c[2], [[34, 5], [50, 3], [62, 8], [46, 9]]);
  for (let x = 23; x < 68; x += 5) for (let y = 8; y < 23; y += 5) H.D((x + y) % 2 ? c[2] : c[0], x + (y % 3), y, 2, 2);
  H.L(c[0], [[21, 24], [36, 22], [54, 22], [70, 25]], 3);
};
// Tall silk hat of the 1800s.
const topHat = (c, band) => H => {
  H = H.fit();
  H.cut(23);
  H.P(c[1], [[26, 25], [23, 5], [68, 4], [65, 25]]);
  H.P(c[2], [[55, 6], [65, 6], [63, 19], [55, 19]]);
  H.P(band, [[25, 16], [66, 15], [65, 22], [26, 23]]);
  H.B(c[0], [[13, 28], [26, 21], [46, 20], [65, 20], [77, 25], [65, 29], [46, 26], [26, 30]]);
};
// Round hard felt hat with a curled brim.
const bowler = (c, band) => H => {
  H = H.fit();
  H.cut(23);
  H.B(c[1], [[25, 25], [26, 13], [34, 6], [46, 4], [58, 6], [65, 13], [66, 25]]);
  H.B(c[2], [[47, 7], [57, 9], [62, 16], [54, 13]]);
  H.L(band, [[26, 21], [44, 19], [65, 21]], 4);
  H.B(c[0], [[16, 25], [23, 23], [44, 22], [68, 22], [75, 23], [72, 28], [46, 27], [22, 29]]);
  H.L(c[2], [[18, 25], [30, 24], [60, 23], [73, 23]]);
};
// Sailor's round cap with a tally band and two ribbons behind.
const sailorCap = H => {
  H = H.fit();
  H.cut(23);
  H.L('#14101a', [[66, 22], [74, 34], [72, 44]], 4, 2);
  H.L('#14101a', [[64, 24], [68, 38], [64, 46]], 4, 2);
  H.B(NAVY[1], [[22, 22], [17, 13], [30, 7], [48, 6], [66, 8], [75, 15], [68, 23]]);
  H.L('#f4f1e8', [[20, 13], [32, 9], [50, 8], [70, 11]], 2);
  H.P('#14101a', [[24, 18], [66, 18], [67, 25], [23, 25]]);
  for (let x = 30; x < 54; x += 4) H.D(GOLD, x, 21, 2, 2);
};
// Japanese army cap of the 1880s: taller and straighter, with a peak.
const kepi = (c, band) => H => {
  H = H.fit();
  H.cut(23);
  H.B(c[1], [[25, 24], [24, 10], [30, 6], [46, 5], [62, 7], [67, 12], [66, 24]]);
  H.L(c[2], [[28, 9], [46, 7], [63, 10]], 2);
  H.P(band, [[24, 16], [67, 16], [67, 21], [24, 21]]);
  H.P(c[0], [[24, 21], [67, 21], [67, 25], [23, 25]]);
  H.B('#14101a', [[19, 27], [27, 22], [45, 21], [52, 23], [36, 25], [23, 29]]);
  H.L('#5c5470', [[24, 26], [34, 23], [44, 22]]);
  H.O(GOLD, 40, 13, 3.4); H.D('#fff2b0', 39, 11, 2, 2);
};
// US naval officer of the 1850s: a cocked hat worn side to side, gold laced.
const cocked = H => {
  H = H.fit();
  H.cut(23);
  H.B('#1c2444', [[25, 25], [26, 14], [46, 10], [64, 14], [65, 25]]);
  H.B('#14182e', [[10, 26], [19, 16], [30, 8], [45, 3], [59, 8], [71, 16], [79, 25], [63, 21], [46, 17], [28, 21]]);
  H.L(GOLD, [[11, 26], [28, 20], [46, 16], [63, 20], [78, 25]], 2);
  H.L(GOLD, [[25, 24], [46, 23], [65, 24]], 3);
  H.O('#14101a', 34, 14, 4.5); H.O(GOLD, 34, 14, 2.4);
};
// A kerchief tied under the chin, as village and factory women wore.
const kerchiefBack = c => (H, h) => H.B(c[0], [[22, 34], [28, 12], [46, 7], [64, 12], [74, 32], [72, 58], [80, 72], [62, 66], [46, 56], [34, 40]]);
const kerchief = (c, dot) => (H, h) => {
  hairCap(H, h, 27);
  H.B(c[1], [[22, 46], [21, 26], [29, 13], [46, 8], [61, 12], [70, 26], [70, 52], [65, 62], [54, 68], [55, 63], [62, 53], [64, 42], [58, 28], [46, 23], [34, 24], [28, 32], [26, 45]]);
  H.L(c[2], [[30, 15], [46, 11], [60, 16]], 3);
  H.L(c[0], [[28, 29], [36, 23], [46, 21], [58, 25], [64, 38]]);
  if (dot) for (const [x, y] of [[33, 17], [46, 16], [57, 19], [65, 30], [25, 32], [66, 44], [40, 12]]) H.D(dot, x, y, 2, 2);
  H.L(c[1], [[24, 42], [27, 54], [37, 66]], 5, 4); H.L(c[0], [[23, 46], [26, 55], [35, 66]]);
  H.B(c[1], [[36, 65], [45, 63], [54, 65], [45, 70]]);
  H.L(c[1], [[44, 68], [37, 77]], 5, 2); H.L(c[0], [[46, 68], [51, 78]], 5, 2);
};
// Japanese mill girls wrapped a towel over their hair, knotted at the back.
const towel = c => (H, h) => {
  womanHair(H, h);
  H.O(c[1], 68, 22, 7, 5);
  H.L(c[1], [[70, 20], [78, 14]], 5, 2); H.L(c[0], [[70, 25], [77, 32]], 5, 2);
  H.B(c[1], [[23, 34], [22, 20], [32, 10], [48, 7], [62, 11], [70, 24], [68, 32], [58, 24], [44, 21], [32, 24]]);
  H.L(c[2], [[30, 14], [46, 10], [61, 15]], 3);
  H.L(c[0], [[26, 29], [34, 23], [46, 20], [58, 22], [68, 29]]);
  for (let x = 30; x < 64; x += 8) H.L('#2a3a6a', [[x, 14], [x + 3, 19]]);
};
// Tall black court cap, lacquered gauze.
const eboshi = H => {
  H = H.fit();
  H.cut(23);
  H.B('#1a1018', [[25, 26], [27, 12], [33, 1], [42, -1], [56, -1], [62, 4], [62, 14], [65, 26], [46, 23]]);
  H.L('#48405c', [[60, 4], [61, 22]], 2);
  H.L('#48405c', [[34, 8], [44, 3], [55, 4]], 3);
  H.L('#48405c', [[46, 4], [42, 20]]);
  H.L('#f4ead0', [[26, 23], [44, 21], [64, 23]], 2);
  H.L('#f4ead0', [[63, 23], [66, 42], [56, 62]]);
};
// The folded eboshi, its peak bent over to one side.
const foldedCap = H => {
  H = H.fit();
  H.cut(23);
  H.B('#1a1018', [[25, 26], [25, 14], [34, 8], [46, 8], [56, 2], [70, 3], [75, 14], [66, 14], [65, 26], [46, 23]]);
  H.L('#48405c', [[30, 14], [46, 10], [62, 7]], 3);
  H.L('#48405c', [[57, 6], [66, 14]]);
  H.L('#8c2838', [[26, 23], [44, 21], [64, 23]], 3);
};
// A court crown with its tail standing behind.
const courtCrown = H => {
  H = H.fit();
  H.cut(23);
  H.L('#1a1018', [[56, 16], [64, 2], [73, 6], [72, 20]], 8, 5);
  H.L('#48405c', [[60, 12], [66, 4], [71, 8]], 2);
  H.B('#1a1018', [[25, 26], [25, 14], [34, 9], [52, 8], [63, 12], [66, 26], [46, 23]]);
  H.L('#48405c', [[30, 14], [46, 11], [58, 14]], 3);
  H.L(GOLD, [[26, 23], [44, 20], [64, 23]], 3);
  H.O(GOLD, 42, 15, 3.4); H.O('#4a2a5a', 42, 15, 1.6);
};
// A wide conical straw hat.
const strawHat = H => {
  H = H.fit();
  H.cut(22);
  H.P('#a8843c', [[9, 27], [44, 1], [79, 26], [65, 25], [46, 23], [24, 25]]);
  H.P('#d8c08a', [[11, 25], [44, 2], [52, 21], [26, 23]]);
  H.P('#f0dca8', [[44, 3], [76, 25], [57, 19]]);
  for (const x of [21, 33, 57, 68]) H.L('#8c6830', [[44, 3], [x, 23]]);
};
// A twisted towel tied round the head.
const headband = (H, h) => {
  shaggy(H, h);
  H.L('#f4ead0', [[23, 29], [34, 22], [50, 20], [68, 28]], 7);
  H.L('#a89878', [[26, 30], [36, 24], [50, 23], [66, 30]]);
  for (let x = 30; x < 62; x += 8) H.L('#2a3a6a', [[x, x < 40 ? 22 : 18], [x + 3, x < 40 ? 26 : 22]], 2);
  H.O('#f4ead0', 67, 29, 4); H.L('#f4ead0', [[68, 29], [77, 36]], 4, 2); H.L('#c8b8a0', [[67, 31], [70, 42]], 4, 2);
};

// ---------------------------------------------------------------- things held
// The bottom of the picture hides low things, so most are held a little higher.
const lift = (item, dy = 6) => B => {
  const up = pts => pts.map(([x, y]) => [x, y - dy]);
  item({ P: (c, p) => B.P(c, up(p)), B: (c, p) => B.B(c, up(p)), L: (c, p, a, b) => B.L(c, up(p), a, b),
    O: (c, x, y, rx, ry) => B.O(c, x, y - dy, rx, ry), D: (c, x, y, w, h) => B.D(c, x, y - dy, w, h) });
};
// a closed fist, in the holder's own skin
const fist = (B, skin, x, y) => {
  const s = SKINS[skin];
  B.O(s[0], x, y, 6.6, 5.4); B.O(s[2], x, y - 0.4, 5.6, 4.4); B.O(s[3], x + 1.6, y - 2, 2.6, 1.6);
  for (const d of [-2, 1.4]) B.L(s[0], [[x - 5, y + d], [x + 1, y + d]]);
};
const holding = (item, skin, x, y, dy) => lift(B => { item(B); fist(B, skin, x, y); }, dy);
const book = (cover, mark) => B => {
  B.P(cover[0], [[58, 69], [86, 66], [89, 91], [61, 93]]);
  B.P(cover[1], [[61, 71], [83, 69], [85, 87], [63, 89]]);
  B.L('#f4ead0', [[86, 68], [88, 90]], 3);
  B.L(mark, [[66, 76], [79, 75]], 2); B.L(mark, [[67, 81], [78, 80]]);
};
const openBook = (cover, picture) => B => {
  B.P(cover, [[2, 69], [21, 72], [42, 67], [43, 88], [22, 93], [4, 90]]);
  B.P('#fff4e0', [[5, 71], [21, 74], [21, 89], [6, 87]]);
  B.P('#f4e4c4', [[23, 74], [39, 70], [40, 85], [23, 89]]);
  picture(B);
  B.L('#aa5e48', [[2, 86], [12, 90]], 5);
};
const paperRoll = seal => B => {
  B.L('#c8b080', [[58, 90], [85, 69]], 11);
  B.L('#f4ead0', [[60, 87], [83, 69]], 6);
  B.L(seal, [[69, 77], [74, 84]], 4); B.O(seal, 75, 86, 4); B.L(seal, [[75, 88], [72, 92]], 3); B.L(seal, [[76, 88], [80, 92]], 3);
};
const sabre = B => {
  B.L('#4c1824', [[78, 78], [72, 93]], 7);
  B.L(GOLD, [[68, 74], [88, 82]], 4);
  B.L(SILVER, [[79, 76], [83, 66]], 6);
  B.O(GOLD, 84, 63, 4); B.D('#fff2b0', 82, 61, 2, 2);
  B.L(GOLD, [[68, 75], [72, 64], [82, 61]], 2);
};
const musket = B => { B.L('#6c4420', [[68, 92], [80, 66]], 7); B.L('#48424c', [[79, 70], [86, 42]], 4); B.L(SILVER, [[80, 68], [86, 44]]); for (const y of [72, 82]) B.L(GOLD, [[70, y], [83, y + 3]], 2); };
const cane = B => { B.L('#2a1810', [[77, 93], [78, 68]], 6); B.L('#8c5434', [[77, 90], [78, 70]]); B.O(GOLD, 78, 65, 5); B.D('#fff2b0', 76, 62, 2, 2); };
const shovel = (B, load) => {
  B.L('#8a5230', [[58, 93], [78, 66]], 5);
  B.P('#6c6880', [[70, 62], [80, 52], [90, 62], [80, 72]]); B.P('#b0acc4', [[73, 62], [80, 55], [85, 60], [77, 68]]);
  if (load) for (const [x, y] of [[77, 55], [83, 58], [81, 51], [86, 64]]) B.O('#1c1a26', x, y, 3.4, 3);
};
const sack = tie => B => {
  B.B('#d8c08a', [[60, 72], [68, 66], [70, 60], [78, 62], [78, 67], [88, 76], [89, 92], [62, 92]]);
  B.B('#f0dcaa', [[66, 74], [74, 70], [80, 76], [70, 82]]);
  B.L('#a8905c', [[78, 78], [82, 90]], 3);
  B.L(tie, [[68, 66], [79, 68]], 4);
};
const coins = B => {
  B.B('#6c4420', [[62, 78], [70, 68], [80, 68], [88, 78], [89, 92], [62, 92]]);
  B.L('#c9a870', [[68, 72], [82, 72]], 3);
  for (const [x, y] of [[66, 66], [75, 62], [84, 66]]) { B.O('#8c6420', x, y + 1.5, 5, 3.6); B.O(GOLD, x, y, 5, 3.4); B.D('#fff2b0', x - 2, y - 1, 3, 1); }
  B.O(GOLD, 75, 82, 4); B.O('#8c6420', 75, 82, 1.6);
};

export default {
  // ------------------------------------------------------------ The Crimea, 1856
  'Russian Colonel': {
    skin: 'light', jaw: 'square', nose: 'straight', hair: BROWN, moustache: 'big', thick: true, lidded: true,
    body: B => { uniform(ARMY, '#c8262c', GOLD)(B); B.L(GOLD, [[20, 74], [62, 92]], 6); B.L('#fff2b0', [[22, 74], [58, 89]]); },
    hat: (H, h) => { neat(H, h); sideburn(H, h, 52); forage(ARMY, '#c8262c', GOLD)(H); },
    item: holding(sabre, 'light', 76, 83, 5),
    moods: { 'So the rift drops strang': 'sad', 'It began in 1853, when T': 'worried', 'We fought in our own bac': 'sad', 'So you see it. The West ': 'sad', 'The new tsar, Alexander ': 'worried', 'The road east leads to t': 'worried' }
  },
  'Staff Officer': {
    skin: 'rosy', jaw: 'narrow', nose: 'long', hair: BLACK, moustache: true, glasses: '#8a6a2a', iris: '#2c5080',
    body: uniform(['#1c3028', '#34503c', '#506c54'], '#c8262c', SILVER),
    hat: (H, h) => { neat(H, h); forage(['#1c3028', '#34503c', '#506c54'], '#c9a23a', SILVER)(H); },
    item: holding(B => { B.P('#f4ead0', [[3, 70], [36, 66], [39, 90], [6, 93]]); B.L('#3a6a9a', [[7, 80], [15, 76], [22, 84], [36, 76]], 2); B.L('#c8262c', [[10, 87], [18, 83], [28, 86], [33, 72]], 2); for (const [x, y] of [[13, 73], [28, 74]]) B.O('#c8262c', x, y, 2); B.L('#c8b080', [[3, 70], [6, 93]], 6); }, 'rosy', 6, 86, 6),
    moods: { "I keep the army's maps a": 'happy', 'Sharp eyes. The colonel ': 'happy', 'Before this war Russia c': 'sad', 'Papers, papers. See the ': 'worried' }
  },
  'Gunner': {
    skin: 'tan', jaw: 'wide', nose: 'broad', hair: ['#201018', '#3c2420', '#64402c', '#94684c'], beard: 'full', thick: true,
    body: B => { uniform(KHAKI, '#c8262c', null, '#d0ccdc')(B); B.L('#3a2418', [[20, 74], [50, 92]], 6); },
    hat: (H, h) => { neat(H, h); forage(KHAKI, '#6c5c40', null, false)(H); },
    item: holding(B => { B.O('#14101a', 73, 72, 13, 13); B.O('#3a3848', 74, 71, 11, 11); B.O('#585670', 77, 68, 6, 6); B.O('#b0acc4', 79, 65, 2.4, 2); }, 'tan', 67, 82, 3),
    moods: { 'Their cannons shoot fart': 'worried', 'Each side has lost about': 'sad', 'My cannon is older than ': 'happy' }
  },
  'Supply Sergeant': {
    skin: 'rosy', jaw: 'round', nose: 'small', hair: GINGER, moustache: 'big', eyeW: 9,
    body: B => { uniform(KHAKI, '#3f5a48', null)(B); sashBelt(B, '#5a3622'); },
    hat: (H, h) => { shaggy(H, h); forage(ARMY, '#243830', null, false)(H); freckles(H, '#c46c60'); },
    item: lift(B => { B.P('#8c5c34', [[2, 72], [34, 72], [34, 93], [2, 93]]); B.P('#b07c48', [[4, 74], [32, 74], [32, 91], [4, 91]]); B.L('#6c4420', [[4, 75], [32, 90]], 3); B.L('#6c4420', [[2, 72], [34, 72]], 4); B.P('#f4ead0', [[10, 66], [28, 64], [30, 82], [12, 84]]); for (const y of [70, 74, 78]) { B.L('#8c6c8c', [[14, y], [20, y]]); B.L(INK, [[23, y - 2], [23, y + 1]]); B.L(INK, [[25, y - 2], [25, y + 1]]); } }, 7),
    moods: { 'Britain and France have ': 'worried', 'And we are the ones figh': 'angry', 'Count the crates. Then c': 'sad' }
  },
  'Young Soldier': {
    skin: 'light', jaw: 'soft', nose: 'small', hair: SANDY, eyeW: 12, iris: '#2c5080',
    body: B => { uniform(['#6c5c44', '#9a8a6a', '#baaa88'], '#8c6c50', null, '#6c4420')(B); B.L('#f4ead0', [[20, 74], [56, 92]], 5); },
    hat: (H, h) => { shaggy(H, h); forage(['#6c5c44', '#9a8a6a', '#baaa88'], '#5c4c38', null, false)(H); freckles(H, '#bc7058'); },
    item: holding(musket, 'light', 71, 83, 4),
    moods: { 'Back home I am a serf. I': 'sad', 'We have only a few facto': 'worried', 'If I get home, it is bac': 'sad' }
  },
  'Old Officer': {
    skin: 'light', jaw: 'gaunt', nose: 'hooked', hair: WHITE, beard: 'full', old: true, brow: '#b8acb8', thick: true, lidded: true,
    body: B => { uniform(['#2a2a3a', '#4a4a5a', '#686878'], '#c9a23a', null)(B); for (const [x, col] of [[60, '#c8262c'], [70, '#2f5fa8']]) { B.L(col, [[x, 74], [x, 81]], 5); B.O(GOLD, x, 83, 3.2); } },
    hat: (H, h) => { neat(H, h); forage(['#2a2a3a', '#4a4a5a', '#686878'], '#1c1c28', SILVER)(H); lines(H, '#8c4448'); },
    item: holding(B => { B.L('#2a1810', [[14, 93], [13, 68]], 7); B.L('#8c5434', [[13, 90], [12, 70]]); B.O(GOLD, 13, 65, 6, 5); B.D('#fff2b0', 10, 62, 3, 2); }, 'light', 13, 77, 4),
    moods: { 'I remember 1825. Army of': 'sad', 'They failed. Tsar Nichol': 'sad', 'Do you know the words of': 'happy', 'I was young in 1825. I k': 'worried' }
  },
  "Tsar's Diplomat": {
    skin: 'light', jaw: 'long', nose: 'long', hair: GREY, moustache: true, lidded: true, eyeW: 9,
    body: B => { coat(BLACKCLOTH)(B); B.L('#2f5fa8', [[20, 74], [58, 92]], 8); B.L('#5088cc', [[22, 73], [58, 90]], 2); B.O(GOLD, 68, 79, 5); B.O('#fff8ea', 68, 79, 2.2); tie(B, '#fff8ea'); },
    hat: (H, h) => { neat(H, h); sideburn(H, h, 54); topHat(BLACKCLOTH, '#100c14')(H); },
    item: holding(paperRoll('#b8242c'), 'light', 65, 88, 7),
    moods: { 'After Napoleon fell, Tsa': 'happy', 'In truth the alliance di': 'happy', 'Tsar Nicholas said Russi': 'worried' }
  },
  'Censor': {
    skin: 'light', jaw: 'narrow', nose: 'hooked', hair: BLACK, beard: 'jaw', moustache: true, glasses: '#48424c', eyeW: 8, thick: true,
    body: B => { coat(['#1a1a28', '#2a2a3a', '#444458'], '#fff8ea', '#8c88a0')(B); tie(B, '#14101a'); },
    hat: (H, h) => { neat(H, h); bowler(['#100c14', '#1e1e26', '#403c50'], '#000000')(H); },
    item: holding(B => { B.P('#d8d0c0', [[3, 66], [34, 70], [31, 92], [2, 89]]); B.L(INK, [[7, 71], [29, 74]], 3); for (const y of [78, 82, 86]) { B.L('#8c8478', [[6, y - 1], [17, y]]); B.L('#8c8478', [[20, y], [29, y + 1]]); } B.L('#c8262c', [[7, 77], [28, 88]], 3); B.L('#c8262c', [[28, 77], [8, 87]], 3); }, 'light', 6, 85, 6),
    moods: { 'I check the newspapers a': 'angry', 'Critics of the tsar do t': 'happy', 'Europe had waves of revo': 'happy' }
  },
  'Polish Conscript': {
    skin: 'rosy', jaw: 'long', nose: 'straight', hair: FAIR, moustache: 'big', iris: '#2c6c50',
    body: B => { plain(['#54544a', '#7a7a6a', '#98988a'], '#54544a')(B); cross(B, GOLD); },
    hat: (H, h) => { shaggy(H, h); workCap(['#4c1824', '#7a2a2a', '#a44440'])(H); },
    item: holding(B => shovel(B, false), 'rosy', 65, 83, 4),
    moods: { 'I am from Poland. Russia': 'sad', 'We rose up in 1830 and 1': 'angry', 'Catholics, under an Orth': 'angry' }
  },
  'Army Doctor': {
    skin: 'light', jaw: 'round', nose: 'straight', hair: BROWN, beard: 'jaw', moustache: true, iris: '#4c2818',
    body: B => { plain(['#a8a0a0', '#e8e4dc', '#fffdf4'], '#c8262c')(B); B.L('#c8262c', [[64, 76], [64, 88]], 4); B.L('#c8262c', [[58, 82], [70, 82]], 4); },
    hat: (H, h) => { neat(H, h); forage(['#a8a0a0', '#e8e4dc', '#fffdf4'], '#c8262c', null, false)(H); },
    item: holding(openBook('#2a4a3a', B => { for (const y of [77, 81, 85]) { B.L('#8c6c8c', [[9, y - 1], [18, y]]); B.L('#8c6c8c', [[26, y], [36, y - 2]]); } }), 'light', 7, 87, 6),
    moods: { 'Between patients I read ': 'happy', 'Our rulers are proud of ': 'worried', 'Poetry does not close a ': 'sad' }
  },
  'Visiting Landlord': {
    skin: 'rosy', jaw: 'wide', nose: 'broad', hair: ['#3c1c14', '#8a4a28', '#b87440', '#e0a868'], beard: 'long', moustache: 'big', lidded: true, eyeW: 8,
    body: B => { vested(['#3c1c28', '#5a2a3a', '#7c4050'], ['#5c4418', '#8a6c2a'])(B); B.L(GOLD, [[34, 82], [46, 88], [58, 82]], 2); },
    hat: (H, h) => { neat(H, h); furHat(['#3c2410', '#6a4424', '#946838'])(H); },
    item: holding(B => { for (const [x, y] of [[65, 58], [72, 50], [80, 48], [88, 55]]) { B.L('#a8843c', [[77, 92], [x, y + 8]], 3); for (let i = 0; i < 4; i++) { const t = y + i * 4; B.L('#8c6830', [[x, t + 3], [x - 4, t - 1]], 4, 2); B.L('#f0d070', [[x, t + 3], [x + 4, t - 1]], 4, 2); } B.L('#f0d070', [[x, y + 1], [x, y - 4]], 3, 1); } B.L('#8a2a2a', [[71, 75], [84, 76]], 6); }, 'rosy', 77, 82, 4),
    moods: { 'The West pays well for m': 'happy', 'Improve my farming metho': 'happy', 'You look clever. Tell me': 'happy', 'With the grain money I b': 'happy' }
  },

  // ------------------------------------------------------------ A Russian village, 1861
  'Village Elder': {
    skin: 'tan', jaw: 'long', nose: 'broad', hair: WHITE, beard: 'long', moustache: 'big', old: true, brow: '#e4dcd8', thick: true,
    body: B => { plain(['#5c4c38', '#8a7a5a', '#aa9a74'], '#c8262c')(B); sashBelt(B, '#c8262c', 90); },
    hat: (H, h) => { shaggy(H, h); furHat(['#3c302c', '#6a5a4a', '#948270'])(H); lines(H, '#7c3c40'); },
    item: holding(B => { B.L('#4c2c18', [[78, 93], [80, 46]], 7); B.L('#8c5434', [[77, 90], [79, 50]], 2); B.O('#4c2c18', 79, 44, 7, 6); B.O('#8c5434', 81, 42, 3, 2); }, 'tan', 79, 76, 3),
    moods: { 'Welcome, strangers. It i': 'happy', 'But it is no gift. We mu': 'sad', 'A payment is due at the ': 'worried', 'Paid, for now. The money': 'sad', 'We always thought this l': 'happy', 'The doctor at the zemstv': 'worried', 'We still work our small ': 'sad' }
  },
  'Peasant Woman': {
    skin: 'rosy', jaw: 'wide', nose: 'small', hair: BROWN, female: true,
    body: B => { plain(['#7c2c24', '#b8503a', '#d87454'], '#f4ead0')(B); B.P('#f4ead0', [[34, 84], [58, 84], [62, 92], [30, 92]]); B.L('#c8262c', [[34, 85], [58, 85]], 2); },
    back: kerchiefBack(['#b09c6c', '#e8d8a8', '#fff4d0']),
    hat: kerchief(['#b09c6c', '#e8d8a8', '#fff4d0'], '#c8463a'),
    item: lift(B => { for (const [x, y] of [[10, 76], [18, 73], [27, 76], [15, 80], [23, 80]]) { B.O('#8c5c34', x, y, 5.5, 4.6); B.O('#c89858', x + 1, y - 1, 3.4, 2.6); B.D('#6c4420', x, y); } B.B('#a8743a', [[2, 79], [34, 79], [30, 93], [7, 93]]); B.L('#8a5a2a', [[2, 80], [34, 80]], 4); for (const x of [10, 18, 26]) B.L('#6c4420', [[x, 83], [x, 93]], 2); }, 7),
    moods: { 'For the payment? Here. I': 'sad', 'You have them all. You a': 'happy', 'More babies in the villa': 'happy', 'More mouths, the same sm': 'worried', 'Potatoes for breakfast. ': 'happy' }
  },
  'Noble Landlord': {
    skin: 'light', jaw: 'narrow', nose: 'straight', hair: BLACK, moustache: true, lidded: true, iris: '#2c5080',
    body: B => { coat(NAVY)(B); B.L(GOLD, [[20, 74], [60, 92]], 7); tie(B, '#f4ead0'); B.O(GOLD, 45, 74, 3); },
    hat: (H, h) => { neat(H, h); sideburn(H, h, 52); topHat(['#1c1410', '#2a2420', '#4c4038'], '#c9a23a')(H); H.L('#8c4448', [[34, 62], [47, 63]]); },
    item: holding(B => { B.P('#f4ead0', [[57, 67], [86, 64], [89, 89], [60, 92]]); B.P('#8cb060', [[62, 71], [73, 70], [74, 80], [63, 81]]); B.P('#e8c860', [[75, 70], [83, 69], [84, 79], [76, 80]]); B.L('#6c4420', [[63, 85], [82, 83]]); B.O('#b8242c', 80, 87, 4); }, 'light', 61, 86, 6),
    moods: { 'Yes, the serfs are free.': 'happy', 'The tsar has no wish to ': 'happy', 'The freed serfs got no n': 'happy' }
  },
  'Zemstvo Doctor': {
    skin: 'light', jaw: 'soft', nose: 'long', hair: BROWN, beard: 'full', glasses: '#c8a050', iris: '#4c2818',
    body: B => { coat(['#2c2c34', '#4a4a52', '#686872'])(B); tie(B, '#2a3a5a'); B.L('#14101a', [[30, 68], [28, 80], [36, 88]], 2); B.O(SILVER, 37, 89, 3.6); },
    hat: (H, h) => { neat(H, h); bowler(['#1c1410', '#2a2420', '#4c443c'], '#5a3a22')(H); },
    item: lift(B => { B.L('#2a1810', [[68, 72], [70, 64], [81, 64], [83, 72]], 4); B.B('#3a2418', [[60, 74], [66, 69], [84, 69], [89, 76], [89, 93], [60, 93]]); B.B('#5a3a22', [[63, 76], [68, 73], [82, 73], [86, 78], [86, 90], [63, 90]]); B.L('#2a1810', [[61, 76], [88, 76]], 3); B.O(GOLD, 74, 76, 3); }, 7),
    moods: { 'I sit on the zemstvo, ou': 'happy', "But the big choices are ": 'worried', 'So you see how he ruled.': 'worried', 'We on the zemstvo get a ': 'sad', 'Many of us doctors work ': 'worried', 'I am busy with a fever c': 'worried' }
  },
  'Soldier on Leave': {
    skin: 'tan', jaw: 'square', nose: 'small', hair: BLACK, moustache: true, stubble: true,
    body: B => { uniform(ARMY, '#c8262c', null, '#d0ccdc')(B); sashBelt(B, '#5a3622'); },
    hat: (H, h) => { short(H, h); sideburn(H, h, 46); forage(ARMY, '#c8262c', null)(H); },
    item: lift(B => { B.L('#6c5c4c', [[2, 90], [16, 72], [34, 70]], 15, 14); B.L('#9a8a72', [[4, 86], [16, 70], [32, 66]], 4); B.L('#3a2418', [[8, 72], [18, 84]], 3); B.L('#3a2418', [[24, 62], [27, 78]], 3); B.O('#8a94a0', 15, 87, 6, 5); B.O('#c8c8d8', 15, 85, 4, 2); }, 1),
    moods: { 'The army is changing sin': 'happy', 'I learned new skills in ': 'happy', 'Left, right, left, right': 'surprised' }
  },
  'Schoolteacher': {
    skin: 'light', jaw: 'soft', nose: 'straight', hair: AUBURN, female: true, glasses: '#8a6a2a', iris: '#2c5080',
    body: B => { plain(['#24304c', '#3a4a6a', '#546890'], '#fff8ea')(B); B.B('#fffaf0', [[31, 64], [45, 70], [59, 64], [60, 71], [45, 77], [30, 71]]); B.O('#b8242c', 45, 75, 3); },
    back: womanBack,
    hat: womanHair,
    item: lift(B => { B.L('#6c4420', [[18, 90], [18, 93]], 10); B.O('#2c58a8', 18, 77, 14, 14); B.O('#5088cc', 21, 73, 7, 6); B.B('#4c9c4c', [[8, 70], [16, 66], [20, 74], [13, 78]]); B.B('#4c9c4c', [[19, 79], [28, 76], [28, 84], [21, 88]]); B.L(GOLD, [[5, 72], [7, 87], [19, 93], [31, 85]], 2); }, 4),
    moods: { 'The state now pays for s': 'happy', 'A few women even reach h': 'happy', 'Geography lesson! Tell m': 'happy', 'Sit up straight. Yes, yo': 'angry' }
  },
  'Angry Peasant': {
    skin: 'tan', jaw: 'square', nose: 'hooked', hair: ['#2a1418', '#5a3a22', '#84583a', '#b08458'], beard: 'full', moustache: 'big', thick: true,
    body: B => { plain(['#786444', '#a8946a', '#c8b48c'], '#8a2a2a')(B); sashBelt(B, '#8a2a2a', 90); B.L('#8a2a2a', [[45, 72], [45, 84]], 2); },
    hat: (H, h) => { shaggy(H, h); workCap(['#4c3c30', '#6a5a4a', '#8c7c68'])(H); },
    item: holding(B => { B.L('#8a5230', [[70, 93], [78, 56]], 5); B.L('#c89050', [[70, 90], [77, 60]]); B.L('#8a5230', [[66, 52], [89, 58]], 5); for (const x of [68, 75, 82, 88]) B.L('#6c4420', [[x, 55], [x - 2, 44]], 3); }, 'tan', 73, 77, 3),
    moods: { 'Pay for our own land? We': 'angry', 'Mark my words. Our hopes': 'angry', 'Tell me what causes what': 'angry', 'Some villages seize the ': 'worried' }
  },
  'Law Clerk': {
    skin: 'light', jaw: 'narrow', nose: 'long', hair: BLACK, moustache: true, eyeW: 11,
    body: uniform(['#22223a', '#3a3a52', '#56566e'], '#2f7a5a', null, '#d0ccdc'),
    hat: (H, h) => { neat(H, h); forage(['#22223a', '#3a3a52', '#56566e'], '#2f7a5a', SILVER)(H); mole(H, 55, 52); },
    item: holding(B => { const c = [['#8c2838', '#b0404c'], ['#2f5a4a', '#48806c'], ['#5a3a22', '#846044']]; [66, 75, 84].forEach((y, i) => { B.P(c[i][0], [[58 + i, y], [88 - i, y - 2], [88 - i, y + 7], [58 + i, y + 9]]); B.L('#f4ead0', [[61 + i, y + 5], [86 - i, y + 3]], 3); B.L(c[i][1], [[61 + i, y + 1], [85 - i, y]]); }); B.P('#f4ead0', [[62, 60], [83, 57], [86, 65], [64, 67]]); for (const y of [61, 63]) B.L('#8c6c8c', [[67, y], [81, y - 2]]); }, 'light', 61, 82, 3),
    moods: { 'New law codes. Now that ': 'happy', 'Free, but with strings. ': 'worried', 'Paper, paper, paper. Ref': 'sad' }
  },
  'Young Peasant': {
    skin: 'rosy', jaw: 'round', nose: 'straight', hair: SANDY, eyeW: 12, iris: '#2c6c50',
    body: B => { plain(['#988460', '#c8b88a', '#e4d4ac'], '#c8262c')(B); B.L('#c8262c', [[45, 72], [45, 84]], 3); sashBelt(B, '#c8262c', 90); },
    hat: (H, h) => { shaggy(H, h); H.B(h[1], [[24, 26], [31, 28], [28, 34], [31, 40], [25, 38]]); workCap(['#3c2c20', '#5a4630', '#7c6444'])(H); freckles(H, '#c46c60'); },
    item: holding(B => { B.L('#6c4420', [[58, 93], [82, 64]], 6); B.B('#b83430', [[64, 58], [73, 52], [87, 55], [90, 68], [82, 77], [68, 75], [62, 68]]); B.B('#e8705c', [[68, 58], [76, 55], [84, 60], [72, 64]]); B.P('#b83430', [[74, 54], [68, 44], [76, 48], [78, 53]]); B.P('#e8705c', [[78, 53], [86, 43], [86, 50], [82, 55]]); B.L('#6c1c20', [[72, 53], [83, 55]], 3); for (const [x, y] of [[70, 66], [80, 70], [83, 63], [75, 61]]) B.D('#f4ead0', x, y, 2, 2); }, 'rosy', 68, 81, 4),
    moods: { 'I am off to the city to ': 'happy', 'Russia needs workers who': 'happy', 'East along the road, the': 'happy' }
  },

  // ------------------------------------------------------------ St. Petersburg, 1906
  'Railway Engineer': {
    skin: 'light', jaw: 'square', nose: 'straight', hair: BROWN, moustache: 'big', iris: '#4c2818',
    body: uniform(NAVY, '#c9a23a', null),
    hat: (H, h) => { neat(H, h); sideburn(H, h, 50); forage(NAVY, '#22202e', GOLD)(H); },
    item: holding(B => { B.L('#6c6880', [[61, 93], [77, 70]], 9); B.L(SILVER, [[62, 91], [76, 71]], 2); B.O('#8884a0', 80, 65, 9.5); B.P('#2a3a5a', [[79, 64], [81, 52], [90, 55], [86, 66]]); B.O('#b0acc4', 76, 66, 3); }, 'light', 67, 83, 4),
    moods: { 'Welcome to St. Petersbur': 'happy', 'Since the 1870s we have ': 'happy', 'My engine is hungry. Bri': 'worried', 'Steam again! Now help me': 'happy', 'Full steam! Railways nee': 'happy', 'Trains also carry our gr': 'happy', 'There is a striking work': 'worried', 'The line to the Pacific ': 'worried' }
  },
  'Coal Heaver': {
    skin: 'tan', jaw: 'wide', nose: 'broad', hair: BLACK, beard: 'jaw', moustache: true, thick: true,
    body: B => { plain(['#2e2a36', '#4a4450', '#66606c'], '#2e2a36')(B); B.L('#8c7458', [[24, 70], [28, 92]], 5); B.L('#8c7458', [[66, 70], [62, 92]], 5); },
    hat: (H, h) => { short(H, h); workCap(['#16141e', '#2a2a36', '#444454'])(H); soot(H); },
    item: holding(B => shovel(B, true), 'tan', 66, 82, 4),
    moods: { 'Coal for the engine? Tak': 'happy', 'You have your coal alrea': 'happy', 'I came from the village ': 'sad', 'The factories are huge a': 'angry', 'Shovel, lift, carry. At ': 'happy' }
  },
  'Finance Clerk': {
    skin: 'light', jaw: 'soft', nose: 'small', hair: ['#321a20', '#4c2c28', '#74483c', '#a87858'], moustache: true, glasses: '#8a6a2a', eyeW: 9,
    body: B => { coat(BLACKCLOTH, '#fff8ea', '#8c88a0')(B); tie(B, '#7a2f3a'); },
    hat: (H, h) => { neat(H, h); bowler(['#100c14', '#1e1e26', '#403c50'], '#2f5a4a')(H); },
    item: holding(B => { B.P('#2f5a4a', [[3, 70], [34, 67], [37, 90], [6, 93]]); B.P('#fff4e0', [[7, 72], [32, 70], [33, 86], [9, 88]]); B.L('#8c6c8c', [[11, 84], [15, 80], [20, 82], [28, 74]], 2); B.L('#b8242c', [[24, 74], [29, 73], [29, 79]], 2); }, 'light', 6, 87, 6),
    moods: { 'I served Count Witte, fi': 'happy', 'He invited foreigners to': 'happy', 'We are fourth in the wor': 'worried' }
  },
  'Factory Woman': {
    skin: 'light', jaw: 'round', nose: 'long', hair: ['#201018', '#4c3428', '#74543c', '#a8805c'], female: true, iris: '#4c2818',
    body: B => { plain(['#44505c', '#6a7a8a', '#8c9cac'], '#e8e4dc')(B); B.P('#e8e4dc', [[34, 82], [58, 82], [63, 92], [29, 92]]); B.L('#a8a0a0', [[34, 83], [58, 83]], 2); },
    back: kerchiefBack(['#7c141c', '#c8262c', '#e85c50']),
    hat: kerchief(['#7c141c', '#c8262c', '#e85c50'], null),
    item: holding(B => { B.L('#c89050', [[66, 62], [88, 62]], 6); B.B('#2f5fa8', [[68, 64], [86, 64], [88, 74], [85, 84], [69, 84], [66, 74]]); for (const y of [68, 72, 76, 80]) B.L('#7c9cd8', [[68, y + 1], [86, y - 2]]); B.L('#1c3460', [[68, 83], [86, 80]], 2); B.L('#c89050', [[66, 85], [88, 85]], 6); B.L('#8c6438', [[66, 87], [88, 87]], 2); B.L('#2f5fa8', [[68, 74], [58, 86], [52, 93]], 2); }, 'light', 77, 87, 5),
    moods: { 'At some factories they f': 'angry', 'Sit down because you fee': 'sad', 'I have no money, but I h': 'happy', 'Do not make me laugh. I ': 'sad' }
  },
  'British Factory Owner': {
    skin: 'rosy', jaw: 'wide', nose: 'straight', hair: ['#5c3418', '#a8602c', '#cc8c48', '#f0c080'], moustache: 'big', lidded: true, iris: '#2c5080',
    body: B => { coat(['#3c3020', '#5a4a3a', '#7c6850'])(B); tie(B, '#2f5a4a'); watch(B); },
    hat: (H, h) => { neat(H, h); H.B(h[1], [[57, 27], [63, 29], [63, 50], [57, 58], [52, 56], [57, 48], [58, 38]]); topHat(['#1c1410', '#2a2420', '#4c4038'], '#5a4a3a')(H); },
    item: holding(cane, 'rosy', 78, 78, 3),
    moods: { 'Splendid country for bus': 'happy', 'Frankly, many factories ': 'worried', 'Russia has no large, con': 'happy' }
  },
  'Striking Worker': {
    skin: 'rosy', jaw: 'long', nose: 'hooked', hair: BLACK, moustache: 'big', stubble: true, thick: true,
    body: B => { plain(['#3c3c48', '#5a5a6a', '#787888'], '#3c3c48')(B); B.L('#c8262c', [[34, 68], [45, 80], [56, 68]], 5); sashBelt(B, '#c8262c', 91); },
    hat: (H, h) => { shaggy(H, h); workCap(['#22222c', '#3a3a44', '#56566a'])(H); },
    item: holding(B => { B.L('#6c4420', [[11, 93], [9, 46]], 5); B.B('#c8262c', [[9, 49], [18, 46], [28, 50], [27, 68], [18, 65], [10, 70]]); B.L('#e8443a', [[11, 50], [18, 48], [26, 52]], 3); B.L('#f4ead0', [[12, 58], [19, 56], [25, 60]], 3); B.L('#7a1a1e', [[11, 66], [18, 62], [26, 65]], 2); B.O(GOLD, 9, 45, 3); }, 'rosy', 10, 80, 4),
    moods: { 'We lost the war with Jap': 'angry', 'So many names and groups': 'worried', 'You know them all. First': 'happy', 'Keep this. And keep your': 'worried', 'Our strikes are illegal.': 'angry', 'The engineer needs a han': 'happy' }
  },
  'Radical Student': {
    skin: 'light', jaw: 'narrow', nose: 'small', hair: ['#14080c', '#321c20', '#584038', '#886c60'], glasses: '#48424c', eyeW: 11,
    body: B => { uniform(['#1a1a28', '#2a2a3a', '#444458'], '#c8262c', null)(B); B.L('#c8262c', [[52, 74], [60, 92]], 7, 5); },
    hat: (H, h) => { shaggy(H, h); H.B(h[1], [[60, 24], [72, 34], [70, 56], [66, 50], [68, 58], [62, 50], [60, 34]]); forage(NAVY, '#22202e', SILVER)(H); },
    item: holding(B => { for (const [dx, dy, col] of [[5, -6, '#d8ccb0'], [-1, -1, '#f4ead0']]) { B.P(col, [[7 + dx, 72 + dy], [30 + dx, 70 + dy], [33 + dx, 93], [10 + dx, 93]]); } B.L('#c8262c', [[11, 76], [26, 75]], 4); for (const y of [81, 85, 89]) B.L('#8c6c8c', [[12, y], [28, y - 1]]); }, 'light', 9, 88, 6),
    moods: { 'We are the intelligentsi': 'happy', 'Some radicals are anarch': 'worried', 'Others follow Marx. Leni': 'happy', 'His group is the Bolshev': 'surprised', 'In 1881 a terrorist bomb': 'sad' }
  },
  'Duma Deputy': {
    skin: 'light', jaw: 'round', nose: 'long', hair: ['#4a3c4c', '#726478', '#a0949c', '#d0c8c8'], beard: 'full', old: true, thick: true,
    body: B => { coat(BLACKCLOTH)(B); tie(B, '#14101a'); B.O('#fff8ea', 66, 77, 3.6); B.O('#c8262c', 66, 77, 1.6); },
    hat: (H, h) => { neat(H, h); topHat(['#100c14', '#1e1e26', '#403c50'], '#3a3a52')(H); },
    item: holding(paperRoll('#2f5fa8'), 'light', 65, 88, 7),
    moods: { 'I sit in the Duma, our n': 'happy', 'But Tsar Nicholas II can': 'sad', 'A parliament that cannot': 'sad' }
  },
  'Prosperous Farmer': {
    skin: 'tan', jaw: 'wide', nose: 'small', hair: ['#2a1418', '#6a4028', '#9c6c40', '#cc9c64'], beard: 'long', moustache: 'big', eyeW: 9,
    body: B => { vested(['#243830', '#3f5a4a', '#5c7c68'], ['#5c4418', '#8a6c2a'])(B); sashBelt(B, '#c9a23a', 90); },
    hat: (H, h) => { neat(H, h); furHat(['#1c1010', '#3a2a22', '#5c463a'])(H); },
    item: lift(B => { B.B('#c8a860', [[60, 72], [68, 66], [66, 60], [74, 62], [80, 58], [79, 67], [88, 76], [89, 92], [62, 92]]); B.B('#e8cc88', [[65, 74], [73, 70], [79, 76], [70, 82]]); for (const [x, y] of [[69, 62], [73, 64], [77, 61], [72, 60], [76, 66], [68, 66]]) B.O('#f8dc70', x, y, 2.2, 1.8); B.L('#8c2838', [[66, 68], [80, 69]], 4); B.L('#8c6830', [[75, 74], [75, 88]], 2); for (const y of [76, 80, 84]) { B.L('#8c6830', [[75, y + 3], [70, y]], 3, 1); B.L('#8c6830', [[75, y + 3], [80, y]], 3, 1); } }, 6),
    moods: { 'Minister Stolypin has ch': 'happy', 'I can buy and sell land ': 'happy', 'My neighbors do not like': 'happy' }
  },
  'Bookseller': {
    skin: 'rosy', jaw: 'gaunt', nose: 'long', hair: GREY, beard: 'jaw', moustache: true, old: true, glasses: '#8a6a2a', iris: '#2c6c50',
    body: B => { vested(['#3c241c', '#6a4a3a', '#8c6854'], ['#24403c', '#386058'])(B); tie(B, '#8c2838'); },
    hat: (H, h) => { neat(H, h); bowler(['#241810', '#3a2a22', '#5c4434'], '#8c6438')(H); },
    item: holding(B => { const c = [['#8c2838', '#b0404c'], ['#2a3a6a', '#44589c'], ['#2f5a4a', '#48806c'], ['#8c6420', '#c9a23a']]; [60, 68, 76, 84].forEach((y, i) => { const d = i % 2 ? 3 : 0; B.P(c[i][0], [[2 + d, y + 2], [30 + d, y], [30 + d, y + 8], [2 + d, y + 10]]); B.L('#f4ead0', [[4 + d, y + 7], [29 + d, y + 5]], 2); B.L(c[i][1], [[4 + d, y + 3], [28 + d, y + 1]]); }); }, 'rosy', 6, 91, 7),
    moods: { 'Russian novels are brill': 'happy', 'Turgenev prefers modern,': 'happy', 'A word game? I sell word': 'happy', 'So many new readers sinc': 'happy' }
  },
  'Wounded Sailor': {
    skin: 'rosy', jaw: 'square', nose: 'broad', hair: ['#321a20', '#6c4024', '#98643c', '#c89864'], moustache: true, stubble: true, iris: '#2c5080',
    body: B => { plain(['#a8a0a8', '#f1ece0', '#fffdf4'], '#2f5fa8')(B); B.B('#2f5fa8', [[18, 76], [32, 65], [45, 82], [58, 65], [74, 76], [62, 84], [45, 92], [30, 84]]); B.L('#f1ece0', [[24, 76], [33, 70], [45, 86], [58, 70], [68, 76]]); for (const y of [88, 91]) B.L('#2f5fa8', [[12, y], [28, y]]); },
    hat: (H, h) => { short(H, h); sideburn(H, h, 46); sailorCap(H); plaster(H); },
    item: holding(B => { B.L('#8a5230', [[68, 66], [77, 84], [79, 93]], 4); B.L('#8a5230', [[88, 68], [79, 84], [77, 93]], 4); B.L('#c89050', [[69, 75], [86, 76]], 3); B.L('#8c7c68', [[66, 65], [90, 68]], 8); B.L('#e8dcc0', [[67, 63], [89, 66]], 4); }, 'rosy', 78, 76, 3),
    moods: { 'I was in the war against': 'sad', 'Then our Baltic fleet sa': 'sad', 'Nobody expected Japan to': 'surprised' }
  },

  // ------------------------------------------------------------ Edo Bay, 1853
  "Shogun's Official": {
    skin: 'light', jaw: 'long', nose: 'straight', hair: BLACK, lidded: true, eyeW: 9,
    body: winged(['#1a1a28', '#2a2a3a', '#444458'], ['#3c4a5a', '#5a6a7a'], '#f4ead0'),
    hat: (H, h) => { neat(H, h); sideburn(H, h, 46); eboshi(H); },
    item: holding(B => { B.P('#f4f1e8', [[14, 88], [1, 66], [12, 60], [25, 60], [36, 66]]); for (const x of [4, 12, 22, 33]) B.L('#c8b080', [[14, 88], [x, x === 4 || x === 33 ? 67 : 61]]); B.O('#c8262c', 19, 69, 5); B.L('#4c2c18', [[14, 89], [12, 93]], 4); }, 'light', 13, 90, 7),
    moods: { 'It is 1853. American war': 'worried', 'He threatens to bombard ': 'worried', 'Hear three voices in tow': 'worried', 'Three voices, three answ': 'happy', 'You have seen them up cl': 'sad', 'Our whole system depende': 'sad', 'Westerners living here w': 'sad', 'Hear the teacher, the Du': 'worried' }
  },
  'Terakoya Teacher': {
    skin: 'tan', jaw: 'round', nose: 'small', hair: WHITE, beard: 'jaw', old: true, bald: true, brow: '#b8acb8', thick: true,
    body: wrapRobe(['#4c3c30', '#6a5a4a', '#8c7c68']),
    hat: (H, h) => { H.B(h[1], [[60, 26], [68, 30], [69, 46], [63, 44], [61, 34]]); H.B(h[1], [[25, 27], [30, 29], [28, 36], [29, 41], [25, 38]]); H.L('#f8c890', [[44, 15], [53, 17], [57, 21]], 3, 1); lines(H, '#7c3c40'); },
    item: holding(B => { B.L('#8c5434', [[74, 93], [79, 62]], 7); B.L('#c89050', [[73, 90], [78, 64]], 2); B.L(GOLD, [[79, 63], [80, 59]], 9); B.B('#e8e0d0', [[74, 58], [77, 48], [86, 40], [87, 52], [85, 59]]); B.B('#14101a', [[78, 49], [86, 40], [86, 50]]); }, 'tan', 76, 79, 4),
    moods: { 'This is a terakoya, a sc': 'happy', 'More of our people can r': 'happy', 'Brushes down! No, not yo': 'angry' }
  },
  'Dutch Studies Scholar': {
    skin: 'light', jaw: 'soft', nose: 'long', hair: ['#14080c', '#2a1820', '#4c3440', '#7a6068'], glasses: '#c8a050', eyeW: 11,
    body: B => { wrapRobe(['#24404c', '#3a5a6a', '#548090'])(B); for (const [x, y] of [[16, 80], [26, 88], [68, 82], [76, 90]]) B.O('#a8c8d0', x, y, 1.8); },
    hat: (H, h) => topknot(H, h),
    item: holding(openBook('#6c3418', B => { B.O('#e8a870', 13, 77, 3); B.L('#c8262c', [[13, 80], [13, 86]], 3); B.L('#8c6c8c', [[9, 81], [17, 81]]); for (const y of [76, 80, 84]) B.L('#8c6c8c', [[26, y], [36, y - 2]]); }), 'light', 7, 88, 6),
    moods: { 'Some of us kept up our D': 'happy', 'Their anatomy books beat': 'happy', 'When I meet a student of': 'sad' }
  },
  'National Studies Scholar': {
    skin: 'light', jaw: 'narrow', nose: 'hooked', hair: BLACK, moustache: true, lidded: true, thick: true,
    body: vested(['#c8b8a8', '#f1ece0', '#fffaf0'], ['#7c141c', '#a8242a']),
    hat: (H, h) => { neat(H, h); foldedCap(H); },
    item: holding(B => { B.P('#f4ead0', [[6, 68], [30, 66], [33, 90], [9, 93]]); B.L('#8a2a2a', [[6, 68], [31, 66]], 6); B.L('#8a2a2a', [[9, 93], [33, 90]], 6); B.O('#c8262c', 19, 78, 6); for (const a of [0, 1, 2, 3, 4, 5, 6, 7]) B.L('#c8262c', [[19, 78], [19 + Math.cos(a * 0.785) * 9, 78 + Math.sin(a * 0.785) * 9]]); }, 'light', 6, 82, 6),
    moods: { 'Japan has its own greatn': 'happy', 'Our land is the source o': 'happy', 'In all matters Japan exc': 'happy' }
  },
  'Daimyo': {
    skin: 'light', jaw: 'wide', nose: 'broad', hair: BLACK, moustache: 'big', thick: true, lidded: true, eyeW: 8,
    body: winged(['#2c1438', '#4a2a5a', '#6c447c'], ['#8c6420', '#c9a23a'], '#f4d870'),
    hat: (H, h) => { neat(H, h); sideburn(H, h, 50); courtCrown(H); },
    item: holding(B => { B.L('#4c1824', [[74, 93], [77, 72]], 6); B.O('#4c1824', 77, 60, 12, 14); B.O('#2a2434', 77, 60, 9.5, 11.5); B.O('#c8262c', 77, 58, 4.5); B.L(GOLD, [[77, 46], [77, 74]], 2); B.L(GOLD, [[68, 72], [86, 72]], 3); }, 'light', 75, 81, 4),
    moods: { 'I am a daimyo, a lord of': 'angry', 'We lords pushed back so ': 'surprised', 'Things were fine as they': 'happy' }
  },
  'Young Samurai': {
    skin: 'tan', jaw: 'square', nose: 'straight', hair: BLACK, thick: true,
    body: B => { wrapRobe(['#24304c', '#3a4a6a', '#546890'])(B); sashBelt(B, '#c8262c', 90); for (const x of [20, 70]) { B.O('#f4ead0', x, 77, 3.4); B.O('#3a4a6a', x, 77, 1.4); } },
    hat: (H, h) => { topknot(H, h, '#c8262c'); mole(H, 34, 52); },
    item: holding(B => { B.L('#14101a', [[72, 93], [78, 78]], 8); B.L(GOLD, [[72, 76], [85, 81]], 5); B.L('#2a2a44', [[79, 75], [86, 54]], 8); for (const [x, y] of [[80, 72], [82, 66], [84, 60]]) B.L('#f4ead0', [[x - 2, y - 1], [x + 2, y + 1]], 2); B.O(GOLD, 86, 53, 4); }, 'tan', 73, 88, 6),
    moods: { 'The shogun pays us samur': 'worried', 'Some of us see a chance ': 'happy', 'You like dates? So do I.': 'happy', 'The budget reform of 184': 'worried' }
  },
  'Soy Sauce Merchant': {
    skin: 'light', jaw: 'round', nose: 'broad', hair: BLACK, moustache: true, eyeW: 9,
    body: B => { wrapRobe(['#5c4018', '#7a5a2a', '#9c7c40'])(B); sashBelt(B, '#2f4a7a', 90); B.L('#2f4a7a', [[20, 76], [30, 90]], 2); },
    hat: (H, h) => { shavedKnot(H, h); H.L('#c46c60', [[52, 50], [56, 49]]); },
    item: lift(B => { B.B('#a8743a', [[1, 72], [8, 66], [28, 66], [35, 72], [33, 93], [3, 93]]); B.B('#c89050', [[6, 72], [11, 69], [24, 69], [28, 74], [26, 93], [8, 93]]); B.L('#6c4420', [[2, 75], [34, 75]], 3); B.L('#6c4420', [[3, 90], [33, 90]], 3); B.O('#f4ead0', 18, 83, 8, 6.5); for (const y of [80, 83, 86]) B.L('#8c2838', [[14, y], [22, y]], 2); }, 7),
    moods: { 'Business grows. Big merc': 'happy', "Yet the shogun's taxes s": 'happy', 'A merchant knows where e': 'happy', 'Soy sauce! Makes anythin': 'happy' }
  },
  'Farmer': {
    skin: 'brown', jaw: 'gaunt', nose: 'broad', hair: BLACK, stubble: true, old: true,
    body: B => { wrapRobe(['#48543c', '#6a7a4a', '#8c9c64'])(B); sashBelt(B, '#4a4458', 90); },
    hat: (H, h) => { short(H, h); strawHat(H); },
    item: holding(B => { B.L('#8a5230', [[66, 93], [80, 56]], 5); B.L('#c89050', [[66, 90], [79, 58]]); B.P('#48424c', [[76, 50], [89, 54], [86, 72], [76, 68], [80, 58]]); B.L(SILVER, [[86, 70], [77, 67]], 2); }, 'brown', 69, 83, 4),
    moods: { 'Times are hard in the fi': 'sad', 'We are not rising agains': 'angry', 'The officials put the ri': 'worried' }
  },
  'American Officer': {
    skin: 'rosy', jaw: 'long', nose: 'straight', hair: ['#4c2414', '#8a5a32', '#b88450', '#e0b47c'], beard: 'jaw', moustache: 'big', iris: '#2c5080', thick: true,
    body: B => { uniform(['#0c1430', '#1e2a4a', '#384c78'], '#c9a23a', GOLD)(B); for (const y of [79, 86]) { B.O(GOLD, 33, y, 1.8); B.O(GOLD, 59, y, 1.8); } },
    hat: (H, h) => { neat(H, h); sideburn(H, h, 52); cocked(H); },
    item: holding(B => { B.L('#8c6420', [[2, 90], [16, 80]], 10); B.L(GOLD, [[14, 81], [29, 71]], 8); B.L('#fff2b0', [[4, 86], [26, 70]]); for (const [x, y] of [[14, 81], [29, 71]]) B.L('#6c4420', [[x - 3, y - 4], [x + 3, y + 4]], 3); B.O('#9cd8f0', 30, 70, 2.4, 3.4); }, 'rosy', 9, 87, 2),
    moods: { 'Compliments of Commodore': 'happy', 'Our warships make the ar': 'angry', 'We will be back next yea': 'happy' }
  },
  'Harbor Boatman': {
    skin: 'deep', jaw: 'wide', nose: 'hooked', hair: ['#14080c', '#2a1820', '#4c3440', '#7a6068'], stubble: true, eyeW: 9, thick: true,
    body: B => { wrapRobe(['#24405c', '#3a5a7a', '#54789c'])(B); for (const [x, y] of [[18, 82], [26, 89], [66, 80], [73, 89]]) { B.D('#c8d8f0', x, y, 3, 1); B.D('#c8d8f0', x + 1, y - 1, 1, 3); } },
    hat: (H, h) => { headband(H, h); },
    item: holding(B => { B.L('#a8824a', [[66, 93], [84, 46]], 5); B.L('#e8c88c', [[66, 90], [82, 48]]); B.L('#c9a26a', [[80, 56], [87, 36]], 9, 11); B.L('#8c6438', [[82, 52], [87, 38]]); }, 'deep', 71, 80, 4),
    moods: { 'You want a close look at': 'happy', 'Back on dry land. Tell t': 'happy', 'Back in 1791 a book said': 'worried', 'The official said to hea': 'happy', 'Big ships. Very big ship': 'surprised' }
  },

  // ------------------------------------------------------------ Tokyo, 1890
  'Fukuzawa Yukichi': {
    skin: 'light', jaw: 'long', nose: 'broad', hair: ['#1c141c', '#3a3038', '#6c626c', '#a89ca4'], brow: '#2a1c24', thick: true,
    body: B => { vested(['#2a2a34', '#3a3a44', '#585864'], ['#14101a', '#22202e'], '#585068')(B); for (const x of [30, 62]) { B.O('#f4ead0', x, 77, 3); B.O('#22202e', x, 77, 1.2); } B.L('#f4ead0', [[36, 83], [45, 86], [56, 83]], 2); },
    hat: (H, h) => { sweptBack(H, h); H.L('#bc7058', [[37, 64], [48, 65]]); },
    item: holding(book(['#6c3418', '#8c5434'], '#f4ead0'), 'light', 62, 86, 6),
    moods: { 'I am Fukuzawa Yukichi. I': 'happy', 'Our old Confucian school': 'worried', 'Look around Tokyo. Start': 'happy', 'Now, a question I like t': 'happy', 'Well reasoned. Both stat': 'happy', 'Conservatives are cross ': 'sad', 'I did not like everythin': 'worried' }
  },
  'Ministry Official': {
    skin: 'light', jaw: 'narrow', nose: 'small', hair: BLACK, moustache: true, lidded: true, eyeW: 9,
    body: B => { coat(BLACKCLOTH)(B); tie(B, '#14101a'); B.L(GOLD, [[20, 75], [58, 92]], 6); B.O(GOLD, 68, 79, 4); B.O('#c8262c', 68, 79, 1.8); },
    hat: (H, h) => { neat(H, h); topHat(BLACKCLOTH, '#100c14')(H); H.L(INK, [[34, 53], [39, 51]], 2); H.L(INK, [[46, 51], [52, 53]], 2); },
    item: holding(B => { B.P('#22304a', [[2, 68], [34, 65], [37, 91], [5, 93]]); B.P('#fff4e0', [[6, 71], [31, 69], [33, 87], [8, 89]]); for (const y of [83, 86]) B.L('#8c6c8c', [[11, y], [29, y - 2]]); B.O('#6c6880', 19, 76, 5); B.O('#fff4e0', 19, 76, 2); for (let i = 0; i < 8; i++) B.L('#6c6880', [[19 + Math.cos(i * 0.785) * 4, 76 + Math.sin(i * 0.785) * 4], [19 + Math.cos(i * 0.785) * 7, 76 + Math.sin(i * 0.785) * 7]], 2); }, 'light', 6, 85, 6),
    moods: { 'The Ministry of Industry': 'happy', 'But Japan is poor in coa': 'worried', 'Three bales of silk for ': 'happy', 'The bales are aboard, bu': 'worried', 'Loaded. That silk will h': 'happy', 'We abolished the guilds ': 'happy', 'We use foreign advisors,': 'happy' }
  },
  'Silk Mill Girl': {
    skin: 'light', jaw: 'round', nose: 'small', hair: BLACK, female: true, eyeW: 11,
    body: B => { wrapRobe(['#3c5470', '#5a7a9a', '#7c9cbc'])(B); B.L('#c8262c', [[24, 70], [40, 92]], 4); B.L('#c8262c', [[66, 70], [52, 92]], 4); for (const [x, y] of [[16, 82], [30, 80], [62, 84], [74, 80]]) B.D('#c8d8f0', x, y, 2, 4); },
    back: womanBack,
    hat: towel(['#a8a0b0', '#f1ece0', '#fffaf0']),
    item: holding(B => { [[62, 82], [66, 72], [62, 62]].forEach(([x, y], i) => { const w = i === 2 ? 20 : 24; B.B('#c8b880', [[x, y], [x + 4, y - 5], [x + w - 2, y - 5], [x + w + 2, y], [x + w - 2, y + 5], [x + 4, y + 5]]); B.L('#f8f4e4', [[x + 3, y - 1], [x + w - 2, y - 1]], 6); B.L('#ffffff', [[x + 5, y - 3], [x + w - 5, y - 3]]); for (const dx of [7, w - 7]) B.L('#c8262c', [[x + dx, y - 5], [x + dx, y + 5]], 3); }); }, 'light', 62, 82, 4),
    moods: { 'Silk for the steamer? Ta': 'worried', 'You have the bales alrea': 'worried', 'My family farms. They so': 'sad', 'Most of our silk goes to': 'sad', 'They say Japan is growin': 'sad' }
  },
  'Former Samurai': {
    skin: 'tan', jaw: 'gaunt', nose: 'long', hair: ['#4a3c4c', '#8a848c', '#c9c9c9', '#f0ecec'], beard: 'wisp', moustache: true, old: true, brow: '#5c4858', thick: true, lidded: true,
    body: B => { wrapRobe(['#3c3c40', '#5a5a5a', '#787878'])(B); sashBelt(B, '#3a3a44', 90); B.L('#787878', [[18, 80], [24, 92]], 2); },
    hat: (H, h) => { topknot(H, h, '#3a3a44'); lines(H, '#7c3c40'); },
    item: holding(B => { B.P('#5a3622', [[1, 68], [38, 66], [39, 89], [3, 92]]); B.P('#2a1810', [[4, 72], [35, 70], [36, 85], [6, 87]]); B.L('#8c5434', [[4, 76], [35, 74]], 2); for (let x = 9; x < 35; x += 6) { B.L('#c9a870', [[x, 71], [x + 1, 86]]); B.O('#e8b84a', x, 73, 2.2, 1.6); for (const y of [80, 83]) B.O('#c8262c', x + 1, y, 2.2, 1.6); } }, 'tan', 7, 88, 6),
    moods: { 'I was a samurai. Then th': 'sad', 'I have lived through all': 'worried', 'Just so. Some samurai ro': 'sad', 'I became a clerk. Others': 'sad', 'The Ministry man is look': 'happy' }
  },
  'Mitsubishi Manager': {
    skin: 'tan', jaw: 'square', nose: 'broad', hair: BLACK, moustache: 'big', thick: true, eyeW: 9,
    body: B => { coat(['#22223a', '#3a3a52', '#56566e'])(B); tie(B, '#8c2838'); watch(B); },
    hat: (H, h) => { neat(H, h); sideburn(H, h, 48); bowler(['#100c14', '#1e1e26', '#403c50'], '#8c2838')(H); },
    item: holding(B => { B.L('#14101a', [[72, 64], [72, 74]], 6); B.L('#c8262c', [[72, 63], [72, 66]], 6); B.L('#14101a', [[82, 66], [82, 74]], 6); B.L('#c8262c', [[82, 65], [82, 68]], 6); B.P('#f4ead0', [[64, 72], [86, 72], [86, 78], [64, 78]]); for (const x of [68, 73, 78, 83]) B.D('#2a3a5a', x, 74, 2, 2); B.P('#2a2a34', [[55, 77], [89, 76], [84, 87], [62, 87]]); B.L('#c8262c', [[62, 86], [84, 86]], 3); }, 'tan', 63, 89, 7),
    moods: { 'Our founder, Iwasaki Yat': 'happy', 'The government gave him ': 'happy', 'Huge industrial combines': 'happy' }
  },
  'Shibusawa Eiichi': {
    skin: 'light', jaw: 'round', nose: 'straight', hair: ['#140c18', '#2a1c2a', '#4c3844', '#7a6470'], iris: '#2c1810', eyeW: 11,
    body: B => { coat(['#2c2018', '#4a3a2a', '#6c5844'])(B); tie(B, '#1c3428'); B.L(GOLD, [[34, 84], [45, 89], [57, 83]], 2); B.O(GOLD, 45, 89, 2.4); },
    hat: (H, h) => { neat(H, h); bowler(['#1c1410', '#2a2420', '#4c443c'], '#22202e')(H); },
    item: lift(coins, 7),
    moods: { 'I was born a peasant. I ': 'happy', 'In 1873 I turned to bank': 'happy', 'A banker thinks in cause': 'happy' }
  },
  'Diet Member': {
    skin: 'tan', jaw: 'wide', nose: 'long', hair: ['#1c141c', '#3a3a3a', '#64606a', '#948c94'], beard: 'full', glasses: '#48424c', eyeW: 9,
    body: B => { coat(BLACKCLOTH)(B); tie(B, '#14101a'); B.O('#8c6420', 66, 78, 5); for (let i = 0; i < 8; i++) B.L(GOLD, [[66, 78], [66 + Math.cos(i * 0.785) * 5, 78 + Math.sin(i * 0.785) * 5]], 2); B.O('#6a3a8a', 66, 78, 2); },
    hat: (H, h) => { neat(H, h); topHat(['#100c14', '#1e1e26', '#403c50'], '#5a3a6a')(H); },
    item: holding(B => { B.P('#f4ead0', [[5, 68], [33, 66], [35, 91], [7, 93]]); B.L('#c8b080', [[4, 68], [34, 66]], 6); B.L('#c8b080', [[6, 92], [36, 91]], 6); for (const y of [74, 78, 82]) B.L('#4a3040', [[10, y], [30, y - 1]]); B.O('#b8242c', 23, 86, 4); }, 'tan', 6, 81, 5),
    moods: { 'The constitution was iss': 'happy', 'We may pass laws and app': 'worried', 'Only about 5 percent of ': 'happy' }
  },
  'Primary Teacher': {
    skin: 'light', jaw: 'narrow', nose: 'straight', hair: ['#140c18', '#2a1c2a', '#4c3844', '#7a6470'], female: true,
    body: B => { wrapRobe(['#4c1c38', '#7a3a5a', '#9c5478'])(B); B.P('#e8dcc0', [[16, 84], [76, 84], [78, 92], [14, 92]]); B.L('#a89878', [[16, 85], [76, 85]], 2); },
    back: womanBack,
    hat: (H, h) => { womanHair(H, h); H.L('#e8dcc0', [[54, 14], [68, 18]], 3); H.O('#c8262c', 63, 16, 3); },
    item: holding(B => { B.P('#8a5434', [[57, 64], [87, 62], [89, 88], [59, 90]]); B.P('#2a3a34', [[61, 68], [83, 66], [85, 84], [63, 86]]); B.L('#f4f1e8', [[65, 72], [67, 70], [67, 77]]); B.L('#f4f1e8', [[71, 71], [74, 70], [74, 73], [71, 76], [75, 76]]); B.L('#f4f1e8', [[78, 69], [82, 69], [79, 72], [82, 74], [78, 75]]); B.L('#f4f1e8', [[66, 81], [80, 79]]); }, 'light', 60, 86, 6),
    moods: { 'There are primary school': 'happy', 'In the 1870s hundreds of': 'worried', 'Foreign books on moralit': 'worried' }
  },
  'Modern Student': {
    skin: 'tan', jaw: 'soft', nose: 'small', hair: BLACK, eyeW: 12,
    body: uniform(BLACKCLOTH, '#c9a23a', null),
    hat: (H, h) => { neat(H, h); H.L(h[1], [[34, 24], [30, 31]], 4, 1); forage(BLACKCLOTH, '#1a1018', GOLD)(H); H.L('#f4ead0', [[26, 24], [44, 22], [64, 24]]); },
    item: holding(B => { B.L('#4c2c18', [[78, 60], [78, 52], [85, 50], [88, 56]], 4); B.L('#14101a', [[78, 58], [73, 93]], 3); B.B('#2a2a3c', [[78, 61], [85, 76], [78, 90], [72, 92], [70, 76]]); B.L('#54547c', [[78, 63], [76, 89]], 2); B.L(SILVER, [[73, 76], [83, 77]], 2); }, 'tan', 75, 82, 4),
    moods: { 'Like my haircut? Western': 'happy', 'I brush my teeth, I use ': 'happy', 'My father hates my hair.': 'worried' }
  },
  'Army Officer': {
    skin: 'tan', jaw: 'square', nose: 'long', hair: BLACK, moustache: true, thick: true, lidded: true,
    body: B => { uniform(NAVY, '#c8262c', GOLD)(B); for (const y of [80, 86]) B.L(GOLD, [[34, y], [58, y]], 2); },
    hat: (H, h) => { short(H, h); sideburn(H, h, 44); kepi(NAVY, '#c8262c')(H); },
    item: holding(sabre, 'tan', 76, 83, 5),
    moods: { 'Our army rests on callin': 'happy', 'Western advisors helped ': 'happy', 'Attention! Tell me the m': 'angry' }
  },

  // townsfolk
  'War Office Clerk': folk('light narrow small black gl', 'vest #2a2a3a #5a6a7a', 'eboshi #1a1018', 'paper', { 'Russia prided itself on ': 'worried' }),
  'Orderly': folk('light soft broad fair jawbeard', 'apron #c8c4bc #e8e4dc', 'cap #e8e4dc #c8262c', 'book #3f6a5a', { 'Disease strikes men here': 'worried' }),
  'Peasant Recruit': folk('light round broad brown wide', 'uni #9a8a6a #5a5468', 'flat #9a8a6a', 'musket', { 'Serfs are taken as soldi': 'sad' }),
  'Infantry Soldier': folk('tan square straight brown bigmo', 'uni #5a6a44 #5a3622', 'peaked #5a6a44 #c8262c', 'musket', { 'Our rifles load slowly a': 'worried' }),
  'Supply Clerk': folk('light wide long ginger mo gl', 'uni #8a7a4c #5a3622', 'flat #5a6a44', 'ledger #5a3a22'),
  'Village Woman': folk('light round small fair f', 'apron #b8503a #f1ece0', 'scarf #e8d8a8 #b8503a', 'basket #c8262c', { 'Our men are at the war a': 'worried' }),
  'Old Peasant': folk('tan gaunt hooked white long mo old', 'bands #8a7a5a #c8262c', 'papakha #6a5a4a', 'staff'),
  'Peasant Wife': folk('rosy wide broad brown f', 'drape #7a4a6a #f1ece0', 'scarf+braid #c8463a #e8d8a8', 'bread', { 'We are free now, but we ': 'happy' }),
  'Nobleman': folk('light long long dark bigmo lid', 'coat #2a3a5a #e8b84a', 'top #2a2420 #e8b84a', 'cane'),
  'Zemstvo Teacher': folk('light narrow straight auburn f gl', 'round #3a4a6a #ffffff', 'bun', 'book #8a3a2a'),
  'Well-off Peasant': folk('tan round broad brown full mo', 'vest #7a5a2a #3f5a4a', 'papakha #3a2a22', 'sack'),
  'Winter Craftsman': folk('tan long hooked dark jawbeard stubble', 'plain #6a7a4a #c8b890', 'papakha #8a7a5c', 'hammer'),
  'Old Man': folk('tan soft straight grey full mo old bald', 'bands #6a5a6a #c8b890', 'balding', 'cane', { 'My father could be bough': 'sad' }),
  'Metal Worker': folk('tan square broad black full thick stubble', 'apron #4a4450 #6a4a30', 'flat #2a2a36', 'hammer', { 'Count Witte pushed railw': 'worried' }),
  'Young Organizer': folk('light narrow long black gl thick', 'coat #3a3a52 #c8262c', 'peaked #3a3a52 #2f7a5a', 'paper'),
  'Retainer': folk('tan square hooked black thick', 'wrap #34406a #e8e0d0', 'topknot', 'sword', { 'Many samurai are in debt': 'worried' }),
  'Rice Dealer': folk('light wide small black bigmo lid', 'wrap #7a5a2a #2f4a7a', 'topknot', 'sack', { 'Trade has grown inside J': 'happy' }),
  'Shogunate Official': folk('light long long grey goatee old lid', 'vest #3a2a44 #8a8a9a', 'eboshi #241830', 'fan #efe2d4'),
  'Ferryman': folk('tan round broad black stubble mo', 'wrap #3a5a7a #e8dcc0', 'band+shaggy #f1ece0', 'oar'),
  'Government Official': folk('light soft straight black mo', 'coat #2a2832 #e8b84a', 'part', 'medal'),
  'Silk Reeler': folk('light soft small black f wide', 'apron #5a7a9a #e8e0d0', 'scarf #f1ece0 #c8262c', 'silk')
};

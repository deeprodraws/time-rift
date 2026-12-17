// Chapter 19's faces, Latin America 1810-1920. Framing and emotions come from
// rig.js, shared clothes and hair from cast16.js.
// moods: how a line starts -> which face (else neutral).
import { INK } from '../rig.js';
import { BLACK, BROWN, GREY, GINGER, FAIR, GOLD, tunic, plain, drape, habit, hairCap, short, shaggy, bun, sleek } from '../cast16.js';
import { folk } from '../townsfolk-late.js';

const SILVER = '#d0ccdc';
const WHITE = ['#6c5c70', '#b8acb8', '#e4dcd8', '#fffaf0'];
const SALT = ['#2c2030', '#584858', '#8c7c84', '#c4b8b4'];
const AUBURN = ['#401814', '#782c1c', '#a84824', '#d87840'];
const WOOD = '#8a5434', DARKWOOD = '#4c3020', IRON = '#6c6880', PAPER = '#fff4e0', SHADE = '#8c6c8c';

// ---------------------------------------------------------------- clothes
// A coat open over a shirt, with lapels and buttons.
const coat = (t, neck = '#fff8ea', button = GOLD) => B => {
  tunic(B, t);
  B.B(neck, [[34, 66], [44, 63], [56, 66], [50, 80], [46, 92], [41, 80]]);
  B.P(t[0], [[30, 66], [37, 65], [45, 84], [45, 92], [39, 92], [33, 76]]);
  B.P(t[2], [[62, 66], [54, 65], [47, 84], [47, 92], [53, 92], [60, 76]]);
  for (const y of [79, 86]) { B.O(button, 33, y, 1.6); B.O(button, 61, y, 1.6); }
};
const neckcloth = (B, col, fold) => {
  B.B(col, [[36, 62], [45, 66], [55, 62], [56, 70], [46, 73], [36, 70]]);
  B.B(col, [[41, 70], [50, 70], [52, 82], [46, 86], [40, 80]]);
  B.L(fold, [[45, 73], [45, 82]], 2); B.L(fold, [[37, 68], [45, 71], [54, 68]]);
};
const bowtie = (B, col) => { B.P(col, [[36, 66], [45, 70], [36, 75]]); B.P(col, [[55, 66], [46, 70], [55, 75]]); B.O(col, 45.5, 70.5, 2.6); };
// officer's jacket: high collar, frogging, gold fringed epaulettes
const uniform = (t, collar, braid = GOLD, fringe = true) => B => {
  tunic(B, t);
  B.B(collar, [[33, 62], [45, 70], [58, 62], [61, 72], [45, 78], [31, 72]]);
  B.L(braid, [[34, 66], [45, 75], [58, 66]], 2);
  for (const y of [80, 85, 90]) { B.L(braid, [[36, y], [55, y]]); B.O(braid, 46, y, 1.5); }
  if (fringe) for (const x of [17, 73]) { B.O(GOLD, x, 73, 8, 4); B.O('#c89830', x, 74, 6, 2); for (let i = -6; i <= 6; i += 3) B.L(GOLD, [[x + i, 76], [x + i, 82]], 2); }
};
const poncho = (t, s1, s2) => B => {
  B.B(t[0], [[2, 92], [8, 78], [26, 66], [45, 63], [66, 66], [82, 78], [88, 92]]);
  B.B(t[1], [[12, 92], [18, 76], [32, 66], [56, 66], [72, 74], [80, 92]]);
  B.L(s1, [[12, 82], [30, 79], [45, 87], [62, 79], [80, 82]], 4);
  B.L(s2, [[10, 89], [30, 86], [45, 93], [62, 86], [82, 89]], 2);
  B.L(t[0], [[37, 66], [45, 76], [55, 66]], 3);
};
const apron = (t, a) => B => {
  plain(t)(B);
  B.P(a[0], [[24, 78], [66, 78], [72, 92], [18, 92]]);
  B.P(a[1], [[27, 80], [63, 80], [67, 92], [23, 92]]);
  B.L(a[0], [[28, 79], [35, 66]], 3); B.L(a[0], [[62, 79], [56, 66]], 3);
};
// a fine shawl or rebozo over both shoulders, with a fringe
const rebozo = (dress, shawl, stripe) => B => {
  tunic(B, dress);
  B.L('#efe2d4', [[35, 66], [45, 75], [56, 66]], 3);
  B.B(shawl[0], [[5, 92], [10, 75], [28, 65], [40, 75], [42, 92]]);
  B.B(shawl[0], [[86, 92], [79, 74], [61, 65], [50, 77], [48, 92]]);
  B.B(shawl[1], [[11, 92], [15, 77], [28, 68], [36, 78], [37, 92]]);
  B.B(shawl[1], [[80, 92], [74, 76], [61, 68], [54, 80], [53, 92]]);
  for (const x of [13, 21, 29]) { B.L(stripe, [[x, 74], [x + 8, 92]], 2); B.L(stripe, [[92 - x, 74], [84 - x, 92]], 2); }
};

// ---------------------------------------------------------------- hair and face marks
// short hair that follows the skull and goes round the back of the ear
const neat = (H, h, low = 26) => {
  hairCap(H, h, low);
  H.B(h[1], [[56, 22], [65, 24], [68, 33], [66, 39], [63, 35], [60, 36], [59, 41], [57, 37], [57, 28]]);
  H.B(h[1], [[65, 34], [70, 37], [70, 48], [66, 55], [62, 54], [66, 50], [68, 42]]);
};
const sideburn = (H, h, low = 52) => H.B(h[1], [[58, 25], [64, 29], [63, low - 6], [60, low], [57, low - 4], [59, 35]]);
// thick curls built from overlapping knots, hugging the skull
const curls = (H, h) => {
  hairCap(H, h, 25);
  for (const [x, y, r] of [[27, 25, 5], [31, 18, 6], [40, 14, 6], [50, 13, 6], [59, 17, 6], [65, 24, 6], [67, 33, 5]]) H.O(h[1], x, y, r, r - 0.5);
  for (const [x, y] of [[33, 16], [43, 11], [53, 11], [61, 16], [66, 24]]) H.L(h[2], [[x - 2, y + 1], [x, y - 1], [x + 2, y]]);
};
// short cropped hair with a little texture
const cropped = (H, h) => {
  H.B(h[1], [[25, 36], [25, 23], [32, 15], [44, 11], [56, 13], [65, 21], [68, 34], [66, 42], [62, 36], [59, 27], [46, 23], [34, 24], [28, 29]]);
  for (let x = 30; x < 64; x += 4) for (let y = 14; y < 23; y += 4) H.D(h[2], x + (y % 8 ? 2 : 0), y + (x > 56 || x < 34 ? 4 : 0), 2, 1);
};
// white hair ringing a bare crown
const fringeHair = (H, h) => {
  H.B(h[2], [[55, 17], [66, 24], [71, 36], [69, 50], [64, 55], [65, 47], [60, 37], [59, 27]]);
  H.B(h[2], [[31, 18], [27, 24], [24, 36], [26, 47], [29, 40], [30, 30], [34, 24]]);
  H.L(h[3], [[60, 21], [68, 33], [68, 46]]); H.L(h[3], [[30, 22], [26, 36]]);
  H.L(h[1], [[62, 30], [65, 42]]);
};
const freckles = (H, col) => { for (const [x, y] of [[52, 49], [55, 47], [57, 50], [31, 48], [33, 50], [46, 47]]) H.D(col, x, y); };
const lines = (H, col) => { H.L(col, [[47, 49], [52, 54], [52, 60]]); H.L(col, [[59, 39], [63, 37]]); };
const mole = (H, x, y) => H.D('#4a2030', x, y, 2, 2);

// ---------------------------------------------------------------- headwear
// Every hat but the small caps starts with H.cut(23): it clears the hair above
// the brim, so nothing pokes out round the crown. Crowns span the whole head.
// side to side two cornered hat
const bicorneWide = (c, trim) => H => {
  H.cut(23);
  H.B(c[1], [[11, 31], [18, 18], [31, 9], [46, 6], [60, 9], [73, 18], [82, 31], [66, 26], [46, 23], [28, 27]]);
  H.L(trim, [[13, 29], [28, 25], [46, 21], [66, 24], [80, 29]], 2);
  H.L(c[2], [[30, 12], [46, 9], [60, 12]], 2);
  H.O('#c8262c', 46, 13, 3.5); H.O(PAPER, 46, 13, 1.5);
};
// lower hat worn point forward
const bicorneFore = (c, trim) => H => {
  H.cut(23);
  H.B(c[1], [[13, 27], [25, 15], [42, 10], [58, 11], [69, 18], [75, 33], [64, 28], [46, 24], [28, 27]]);
  H.L(trim, [[15, 26], [30, 24], [46, 21], [62, 24], [74, 31]], 3);
  H.L(c[2], [[30, 15], [44, 12], [58, 13]], 2);
  H.O('#48a0d8', 58, 17, 3.5); H.O(PAPER, 58, 17, 1.5);
};
const topHat = (c, band, top = 7, flare = 0) => H => {
  H.cut(23);
  H.P(c[1], [[26, 25], [25 - flare, top], [66 + flare, top - 1], [65, 25]]);
  H.P(c[2], [[55, top + 1], [63 + flare, top], [62, 19], [55, 19]]);
  H.P(band, [[25, 17], [66, 16], [65, 22], [26, 23]]);
  H.B(c[0], [[11, 28], [26, 22], [46, 21], [66, 21], [80, 26], [66, 29], [46, 26], [25, 30]]);
};
// wide brimmed straw or felt hat; crown height and brim width differ per owner
const sombrero = (c, band, top = 5, w = 0) => H => {
  H.cut(23);
  H.B(c[1], [[25, 25], [27, top + 7], [35, top], [52, top - 1], [63, top + 5], [66, 25]]);
  H.B(c[2], [[48, top + 1], [58, top + 3], [62, 16], [50, 14]]);
  H.P(band, [[25, 18], [66, 17], [66, 23], [25, 24]]);
  H.B(c[1], [[8 - w, 24], [20, 23], [44, 21], [68, 22], [82 + w, 20], [76 + w, 29], [58, 27], [42, 26], [26, 28], [11 - w, 29]]);
  H.L(c[2], [[13 - w, 25], [30, 23], [52, 22], [78 + w, 22]], 2);
  H.L(c[0], [[11 - w, 29], [26, 28], [44, 26], [62, 28], [76 + w, 29]]);
};
// flat stiff brim, low round crown, worn with a chin cord
const flatHat = (c, band) => H => {
  H.cut(23);
  H.B(c[1], [[25, 24], [26, 13], [38, 8], [55, 8], [65, 12], [66, 24]]);
  H.L(band, [[25, 19], [45, 17], [66, 19]], 3);
  H.P(c[1], [[9, 22], [82, 20], [83, 26], [10, 28]]);
  H.L(c[2], [[11, 23], [80, 21]]);
  H.L('#c8b080', [[61, 27], [59, 52], [50, 68]]);
};
const boater = (c, band) => H => {
  H.cut(23);
  H.P(c[1], [[25, 25], [26, 9], [65, 8], [66, 24]]);
  H.P(c[2], [[31, 10], [60, 9], [61, 12], [32, 13]]);
  H.P(band, [[25, 16], [66, 15], [66, 22], [25, 23]]);
  H.P(c[1], [[12, 23], [80, 21], [82, 27], [14, 29]]);
  H.L(c[0], [[14, 28], [80, 26]]);
};
// soft dented felt hat
const fedora = (c, band) => H => {
  H.cut(23);
  H.B(c[1], [[25, 25], [26, 11], [35, 6], [45, 10], [55, 6], [65, 11], [66, 24]]);
  H.L(c[0], [[45, 10], [46, 16]], 2);
  H.P(band, [[25, 18], [66, 17], [66, 23], [25, 24]]);
  H.B(c[1], [[13, 30], [24, 23], [44, 21], [66, 20], [79, 22], [72, 28], [56, 26], [40, 25], [23, 30]]);
  H.L(c[2], [[19, 27], [32, 22], [52, 22], [76, 22]]);
};
const kepi = (c, band, braid) => H => {
  H.cut(23);
  H.P(c[1], [[25, 25], [28, 9], [56, 7], [66, 12], [66, 26]]);
  H.B(c[2], [[33, 8], [55, 7], [63, 11], [46, 13]]);
  H.P(band, [[25, 18], [66, 17], [66, 25], [25, 25]]);
  H.B('#14101a', [[18, 29], [28, 24], [46, 24], [50, 27], [34, 29], [22, 32]]);
  if (braid) { H.L(braid, [[26, 22], [46, 21], [65, 22]], 2); H.L(braid, [[45, 9], [45, 16]], 2); }
  H.O(GOLD, 40, 14, 2.5);
};
// soft cloth forage cap with the bag falling to one side
const forage = (c, band, tassel) => H => {
  H.cut(23);
  H.B(c[1], [[24, 27], [26, 14], [40, 9], [56, 10], [70, 17], [75, 30], [70, 36], [66, 24], [46, 21]]);
  H.B(c[2], [[42, 10], [55, 11], [66, 17], [50, 15]]);
  H.L(band, [[26, 25], [44, 22], [66, 26]], 5);
  if (tassel) { H.L(tassel, [[72, 31], [75, 40]], 2); H.O(tassel, 75, 42, 3); }
};
// tall military shako with a brass plate and plume
const shako = (c, plumeCol) => H => {
  H.cut(23);
  H.P(c[1], [[25, 26], [23, 7], [67, 5], [66, 26]]);
  H.P(c[2], [[55, 7], [64, 6], [64, 21], [56, 21]]);
  H.L(c[0], [[23, 8], [67, 6]], 3);
  H.L('#c8262c', [[25, 24], [45, 20], [66, 24]], 3);
  H.B(GOLD, [[38, 11], [46, 10], [47, 17], [42, 20], [37, 17]]);
  H.B('#14101a', [[18, 30], [28, 25], [46, 24], [50, 27], [34, 29], [22, 32]]);
  H.O(plumeCol, 63, 6, 4, 5);
};
const peaked = (crown, band) => H => {
  H.cut(23);
  H.B(crown, [[20, 19], [29, 9], [52, 7], [70, 14], [67, 23], [46, 20], [26, 24]]);
  H.L(band, [[26, 24], [44, 21], [65, 24]], 6);
  H.B('#14101a', [[19, 29], [28, 25], [44, 24], [50, 26], [36, 29], [24, 32]]);
  H.O(GOLD, 40, 20, 3); H.L(GOLD, [[28, 27], [44, 23], [63, 28]]);
};
// flat cloth cap pulled forward
const flatCap = (c, fleck) => H => {
  H.cut(23);
  H.B(c[1], [[21, 27], [24, 16], [38, 11], [54, 11], [66, 17], [69, 29], [58, 24], [40, 22]]);
  H.B(c[2], [[36, 13], [52, 12], [62, 17], [46, 17]]);
  H.B(c[0], [[14, 30], [22, 24], [40, 21], [42, 24], [28, 27], [18, 32]]);
  if (fleck) for (const [x, y] of [[32, 18], [42, 15], [54, 18], [62, 23], [48, 20]]) H.D(fleck, x, y, 2, 1);
};
// priest's square cap with three ridges
const biretta = H => {
  H.P('#14101a', [[28, 24], [29, 11], [62, 10], [63, 24]]);
  H.B('#2c2438', [[31, 12], [33, 6], [41, 12]]); H.B('#2c2438', [[42, 11], [47, 4], [54, 11]]); H.B('#2c2438', [[53, 11], [61, 7], [62, 13]]);
  H.L('#453a54', [[30, 13], [61, 12]]);
  H.O('#7c2c6c', 47, 6, 2.5);
  H.L('#7c2c6c', [[28, 23], [46, 21], [63, 23]], 2);
};
// a kerchief tied over the whole head
const kerchief = (c, dot) => H => {
  H.B(c[1], [[24, 31], [25, 17], [37, 10], [53, 10], [65, 17], [68, 32], [56, 24], [42, 21], [31, 25]]);
  H.B(c[2], [[44, 11], [56, 13], [62, 19], [50, 16]]);
  H.L(c[0], [[24, 30], [34, 22], [50, 20], [67, 30]], 3);
  H.B(c[1], [[65, 27], [76, 30], [72, 34], [79, 43], [68, 40], [65, 34]]);
  if (dot) for (const [x, y] of [[32, 18], [42, 14], [54, 16], [61, 23], [46, 19], [72, 36]]) H.D(dot, x, y, 2, 2);
};

// ---------------------------------------------------------------- things
const openBook = (B, cover, x = 4, y = 74) => {
  B.P(cover, [[x, y], [x + 16, y + 5], [x + 32, y - 2], [x + 33, y + 16], [x + 17, y + 20], [x + 1, y + 16]]);
  B.P(PAPER, [[x + 3, y + 2], [x + 16, y + 7], [x + 16, y + 17], [x + 3, y + 13]]);
  B.P('#efe2d4', [[x + 17, y + 7], [x + 30, y + 1], [x + 30, y + 13], [x + 17, y + 17]]);
  for (let i = 0; i < 3; i++) { B.L(SHADE, [[x + 5, y + 6 + i * 3], [x + 14, y + 9 + i * 3]]); B.L(SHADE, [[x + 19, y + 9 + i * 3], [x + 28, y + 5 + i * 3]]); }
};

export default {
  // ------------------------------------------------------------ Mexico, 1810
  'Father Hidalgo': {
    moods: { "Now I am calling on the ": 'angry', "So you have heard the ne": 'happy', "Revolutions in North Ame": 'surprised', "Take this. It fell out o": 'happy', "The road east leads on t": 'happy' },
    skin: 'light', jaw: 'long', nose: 'long', hair: WHITE, bald: true, old: true, brow: '#b8acb8', thick: true, iris: '#3c5830',
    body: B => { habit(['#14101a', '#2a2434', '#453c54'])(B); B.P(PAPER, [[39, 66], [44, 68], [42, 75], [37, 72]]); B.P(PAPER, [[52, 66], [47, 68], [49, 75], [54, 72]]); },
    hat: (H, h) => { fringeHair(H, h); H.L('#dc9874', [[38, 20], [48, 19], [55, 22]]); H.L('#ffdcb0', [[47, 14], [54, 17]], 2); },
    item: B => { B.L(WOOD, [[77, 92], [77, 44]], 3); B.O(GOLD, 77, 43, 3); B.P('#2c5ca8', [[63, 49], [87, 47], [86, 80], [75, 74], [64, 81]]); B.O(GOLD, 75, 62, 8, 11); B.O('#c8463a', 75, 62, 5, 8); B.B('#48a890', [[72, 57], [75, 55], [78, 57], [80, 69], [70, 69]]); B.O('#f2bc90', 75, 57, 2); B.L(GOLD, [[63, 49], [87, 47]], 2); }
  },
  'Creole Plotter': {
    moods: { "Between us, many Creoles": 'worried' },
    skin: 'light', jaw: 'narrow', nose: 'straight', hair: BROWN, moustache: true,
    body: B => { coat(['#1c3428', '#32584a', '#4c7c68'])(B); neckcloth(B, PAPER, '#c8b0b4'); },
    hat: (H, h) => { neat(H, h); sideburn(H, h, 55); topHat(['#24161c', '#3c2a26', '#5c443c'], GOLD, 7, 4)(H); },
    item: B => { B.B(GOLD, [[68, 86], [84, 86], [86, 92], [66, 92]]); B.P('#fff8ea', [[72, 66], [80, 66], [80, 86], [72, 86]]); B.L('#c8b0b4', [[78, 70], [78, 84]], 2); B.B('#f8922c', [[76, 52], [80, 60], [76, 66], [72, 60]]); B.B('#ffe066', [[76, 57], [78, 61], [76, 65], [74, 61]]); B.L(GOLD, [[66, 88], [62, 82], [68, 80]], 2); }
  },
  'Sailor from the Caribbean': {
    moods: { "News from St. Domingue, ": 'surprised', "France, England and Spai": 'sad', "Planters call Haiti a ni": 'worried' },
    skin: 'deep', jaw: 'square', nose: 'broad', hair: BLACK, stubble: true, earring: GOLD, thick: true,
    body: B => { tunic(B, ['#8c7c90', '#d8d0d4', '#fff8ea']); for (const y of [72, 80, 88]) B.L('#2c4c88', [[14, y + 3], [30, y - 1], [45, y + 3], [62, y - 1], [78, y + 3]], 3); B.B('#b0283a', [[34, 65], [45, 71], [57, 65], [51, 77], [46, 74], [39, 78]]); },
    hat: (H, h) => { cropped(H, h); kerchief(['#6c1428', '#b0283a', '#d84c54'], '#f8dc88')(H); },
    item: B => { B.L('#2a2434', [[76, 56], [76, 86]], 5); B.L(IRON, [[77, 58], [77, 84]], 2); B.L('#2a2434', [[68, 63], [85, 63]], 4); B.L('#2a2434', [[63, 76], [68, 86], [76, 89], [84, 86], [88, 76]], 5); B.P('#2a2434', [[60, 77], [66, 71], [69, 80]]); B.P('#2a2434', [[88, 71], [88, 80], [82, 78]]); B.L('#c89050', [[76, 52], [68, 58], [78, 70], [70, 80]], 2); B.O('#2a2434', 76, 54, 4); B.O('#d8d0d4', 76, 54, 1.5); }
  },
  'Student': {
    moods: { "From 1775 to 1783 the co": 'happy', "The Creole elites turned": 'worried' },
    skin: 'rosy', jaw: 'soft', nose: 'small', hair: AUBURN, eyeW: 11, iris: '#3c5830',
    body: B => { coat(['#3c1424', '#6c2c40', '#944458'])(B); neckcloth(B, '#48a890', '#207060'); },
    hat: (H, h) => { shaggy(H, h); H.L(h[1], [[52, 17], [40, 22], [33, 31]], 6, 2); H.L(h[2], [[50, 16], [40, 20]], 2); freckles(H, '#c46c60'); },
    item: B => { for (const [y, c, d] of [[84, '#2c5ca8', 0], [77, '#a85824', 3], [70, '#3c7048', -1]]) { B.P(c, [[4 + d, y], [30 + d, y - 2], [31 + d, y + 6], [5 + d, y + 8]]); B.L(PAPER, [[7 + d, y + 5], [29 + d, y + 3]], 2); B.L(GOLD, [[11 + d, y], [11 + d, y + 7]]); } B.L('#fff8ea', [[18, 70], [13, 58], [6, 50]], 5, 1); B.L(SHADE, [[19, 71], [9, 53]]); }
  },
  'Royal Official': {
    moods: { "Terrible news. In 1808 t": 'worried', "A central junta rules in": 'worried', "In Caracas, Bogota and M": 'angry' },
    skin: 'rosy', jaw: 'wide', nose: 'hooked', hair: GREY, old: true, lidded: true,
    body: B => { uniform(['#4c1018', '#7c1c2c', '#a43040'], '#1c1c38')(B); B.L(PAPER, [[18, 76], [50, 92]], 7); B.L('#2c5ca8', [[18, 76], [50, 92]], 3); },
    hat: (H, h) => { neat(H, h); sideburn(H, h, 56); H.B(h[2], [[57, 45], [62, 46], [61, 56], [54, 60], [56, 53]]); bicorneWide(['#14101a', '#2c2434', '#4a4058'], GOLD)(H); H.L('#c46c60', [[34, 64], [45, 68], [55, 62]]); },
    item: B => { B.P(PAPER, [[62, 62], [85, 60], [87, 86], [64, 90]]); B.L('#c89050', [[61, 62], [86, 59]], 5); B.L('#c89050', [[63, 90], [88, 86]], 5); for (const y of [68, 72, 76]) B.L(SHADE, [[66, y], [82, y - 2]]); B.L('#c8262c', [[75, 82], [72, 92]], 3); B.L('#c8262c', [[77, 82], [81, 91]], 3); B.O('#a81c24', 76, 82, 4.5); B.O(GOLD, 76, 82, 1.5); }
  },
  'Mestizo Farmer': {
    moods: { "New taxes, new rules, ev": 'angry', "Rich or poor, everybody ": 'worried', "You have been listening.": 'happy', "Father Hidalgo asked us ": 'happy', "That is it. Here, it was": 'happy' },
    skin: 'brown', jaw: 'gaunt', nose: 'broad', hair: BLACK, moustache: 'big', stubble: true,
    body: B => { plain(['#8c7c90', '#e0d4c8', '#fff8ea'], '#a89890')(B); B.B('#a8341c', [[58, 66], [74, 70], [66, 92], [52, 92]]); for (const x of [58, 63, 68]) B.L(GOLD, [[x + 4, 70], [x - 3, 92]]); },
    hat: (H, h) => { short(H, h); sombrero(['#8c6830', '#d8ac58', '#f4d488'], '#a8341c', 3)(H); lines(H, '#96483c'); },
    item: B => { B.L(WOOD, [[10, 92], [20, 52]], 4); B.P(IRON, [[12, 52], [30, 50], [31, 58], [22, 60]]); B.L(SILVER, [[13, 53], [29, 51]]); B.B('#f4c838', [[24, 72], [31, 70], [34, 86], [29, 90], [23, 84]]); for (let y = 74; y < 86; y += 4) B.L('#c8901c', [[24, y], [32, y - 1]]); B.L('#5c8c30', [[24, 92], [22, 76]], 5, 1); B.L('#5c8c30', [[30, 92], [38, 74]], 5, 1); }
  },
  'Townswoman': {
    moods: { "Do not think this is onl": 'angry', "Some take up arms. Some ": 'happy', "When this is over, I won": 'worried' },
    skin: 'tan', jaw: 'round', nose: 'small', hair: BLACK, female: true, earring: GOLD,
    body: rebozo(['#8c7c90', '#e8dcd0', '#fff8ea'], ['#18387c', '#2c5ca8'], '#88b4e4'),
    back: (H, h) => H.B('#18387c', [[26, 20], [64, 18], [76, 40], [74, 72], [58, 68], [24, 54]]),
    hat: (H, h) => { hairCap(H, h, 27); H.L(h[1], [[60, 30], [66, 50], [62, 70]], 8, 4); H.L('#c8262c', [[60, 62], [66, 66]], 3); H.B('#2c5ca8', [[20, 38], [23, 18], [38, 8], [56, 8], [69, 18], [73, 44], [66, 58], [65, 30], [52, 18], [36, 18], [27, 27], [24, 42]]); H.L('#88b4e4', [[25, 24], [38, 13], [55, 13], [68, 24]], 2); },
    item: B => { B.P('#d8b060', [[62, 74], [87, 74], [84, 90], [66, 90]]); for (const y of [79, 85]) B.L('#8c6830', [[64, y], [85, y]]); B.L('#8c6830', [[64, 74], [74, 61], [85, 74]], 3); B.B('#c87c38', [[64, 74], [69, 66], [77, 70], [76, 76]]); B.P(PAPER, [[76, 66], [86, 68], [83, 76], [74, 74]]); B.O('#c8262c', 80, 71, 2); }
  },
  // ------------------------------------------------------------ the Andes, 1817
  'Jose de San Martin': {
    moods: { "We march soon. Carry thr": 'happy', "The mules are loaded. Ov": 'happy', "This was caught on my te": 'happy' },
    skin: 'tan', jaw: 'square', nose: 'long', hair: BLACK, thick: true,
    body: uniform(['#141c40', '#243468', '#3c5090'], '#b0283a'),
    hat: (H, h) => { neat(H, h); sideburn(H, h, 59); H.B(h[1], [[57, 46], [62, 48], [57, 59], [50, 61], [55, 54]]); bicorneFore(['#14101a', '#2a2434', '#4a4058'], GOLD)(H); H.L('#aa5e48', [[38, 63], [48, 63]]); },
    item: B => { B.L(SILVER, [[72, 70], [80, 62], [85, 48], [86, 34]], 5, 2); B.L('#fff8ea', [[75, 66], [82, 56], [84, 44]]); B.L(GOLD, [[66, 68], [78, 76]], 4); B.L('#2a1224', [[72, 72], [66, 84]], 6); B.L(GOLD, [[76, 74], [74, 84], [68, 86]], 2); B.O(GOLD, 65, 86, 3); }
  },
  'Quartermaster': {
    moods: { "For the mules? Here are ": 'happy', "Three packs, tied down t": 'happy' },
    skin: 'tan', jaw: 'wide', nose: 'straight', hair: SALT, moustache: 'big', old: true,
    body: B => { uniform(['#2c241c', '#54463a', '#746450'], '#243468', '#c8a064', false)(B); B.L(DARKWOOD, [[58, 66], [32, 92]], 6); },
    hat: (H, h) => { short(H, h); forage(['#141c40', '#243468', '#3c5090'], '#b0283a', GOLD)(H); },
    item: B => { B.B('#8c6c40', [[4, 66], [28, 62], [33, 88], [8, 92]]); B.B('#a8845a', [[7, 69], [26, 65], [30, 85], [10, 88]]); B.L(DARKWOOD, [[12, 67], [16, 90]], 3); B.L(DARKWOOD, [[23, 64], [27, 87]], 3); B.L(PAPER, [[5, 65], [27, 61]], 8); B.L('#c8b0b4', [[6, 67], [27, 63]], 2); B.O(GOLD, 14, 77, 2); B.O(GOLD, 25, 75, 2); }
  },
  'Army Scout': {
    moods: { "The general needs someon": 'worried', "You brought them down in": 'happy', "Here. I found it glowing": 'surprised', "Help the general with hi": 'worried', "The pass east leads down": 'happy' },
    skin: 'tan', jaw: 'gaunt', nose: 'hooked', hair: BROWN, moustache: true, stubble: true, iris: '#2c2418',
    body: poncho(['#4c1c14', '#8c3424', '#b05038'], '#d8ac58', '#18303c'),
    hat: (H, h) => { shaggy(H, h); sombrero(['#2c1c14', '#5a4030', '#80604c'], '#d8ac58', 8, -3)(H); H.L('#aa5e48', [[50, 45], [57, 51]]); },
    item: B => { B.L(DARKWOOD, [[63, 88], [72, 78]], 9); B.L('#c9963a', [[70, 80], [80, 68]], 7); B.L('#f4d27a', [[78, 70], [86, 60]], 9); B.L(GOLD, [[71, 77], [75, 81]], 3); B.L('#8a6420', [[80, 64], [86, 69]], 3); B.O('#9cd8f0', 85, 60, 3); B.D('#ffffff', 84, 58, 2, 2); }
  },
  'Porteno Merchant': {
    moods: { "I am a porteno, a man of": 'angry', "We chose to rule ourselv": 'happy', "United Provinces, we cal": 'worried' },
    skin: 'light', jaw: 'round', nose: 'long', hair: BROWN, moustache: true, beard: 'goatee',
    body: B => { coat(['#141c34', '#2a3a5c', '#405480'], '#f4d8a0')(B); B.L(GOLD, [[30, 82], [42, 88], [52, 82]], 2); neckcloth(B, PAPER, '#c8b0b4'); },
    hat: (H, h) => { neat(H, h); topHat(['#14101a', '#241c2c', '#453a54'], '#48a0d8', 4)(H); },
    item: B => { B.B('#8a5434', [[64, 64], [82, 62], [86, 70], [86, 88], [80, 92], [66, 92], [62, 84], [62, 72]]); B.L('#b07848', [[68, 66], [67, 90]], 4); B.L('#3c3448', [[62, 70], [86, 69]], 3); B.L('#3c3448', [[62, 84], [86, 83]], 3); B.P(PAPER, [[69, 73], [80, 72], [80, 80], [69, 81]]); B.L('#c8262c', [[71, 75], [78, 78]], 2); }
  },
  'Messenger from the North': {
    moods: { "You know why things turn": 'happy', "Good head on you. Here, ": 'happy', "No. Think about it and a": 'worried' },
    skin: 'brown', jaw: 'narrow', nose: 'straight', hair: BLACK, eyeW: 11,
    body: B => { plain(['#6c2c14', '#b8582a', '#d87840'])(B); B.L('#f4c838', [[20, 84], [45, 90], [72, 82]], 5); B.L(DARKWOOD, [[24, 68], [66, 90]], 5); },
    hat: (H, h) => { curls(H, h); sideburn(H, h, 46); sombrero(['#8c7444', '#c9ac78', '#e8d4a4'], '#2c5ca8', 6, -6)(H); sweat(H); },
    item: B => { B.B('#6c4428', [[62, 74], [86, 72], [88, 90], [64, 92]]); B.B('#8a5c38', [[62, 74], [86, 72], [80, 82], [68, 83]]); B.O(GOLD, 74, 81, 2.5); B.P(PAPER, [[66, 62], [82, 58], [85, 73], [69, 75]]); B.L('#c8b080', [[66, 62], [76, 69], [82, 58]]); B.O('#b8312a', 76, 69, 3); }
  },
  'Chilean Patriot': {
    moods: { "We Chileans have been wa": 'happy', "Odd, is it not? The rich": 'surprised', "Cuba and Puerto Rico sta": 'worried' },
    skin: 'light', jaw: 'long', nose: 'broad', hair: BROWN, stubble: true, thick: true, iris: '#2c5080',
    body: B => { uniform(['#18305c', '#2c5ca8', '#4880cc'], '#b0283a', PAPER, false)(B); B.L(PAPER, [[20, 72], [52, 92]], 5); },
    hat: (H, h) => { short(H, h); sideburn(H, h, 52); shako(['#14101a', '#2a2434', '#453c54'], '#e85c50')(H); },
    item: B => { B.L('#6c4420', [[5, 92], [11, 76]], 7); B.L('#4a4660', [[10, 79], [15, 56]], 4); B.L(SILVER, [[11, 78], [16, 58]]); B.L(SILVER, [[15, 56], [18, 42]], 3, 1); B.L(GOLD, [[7, 81], [14, 84]], 3); B.P('#2c5ca8', [[16, 62], [27, 64], [26, 72], [14, 70]]); B.P('#e85c50', [[14, 70], [26, 72], [24, 79], [12, 77]]); B.O(PAPER, 21, 67, 2); }
  },
  'Traveler from Rio': {
    moods: { "In Brazil we got a king ": 'surprised', "British ships protected ": 'happy', "Our ports are open to wo": 'happy' },
    skin: 'brown', jaw: 'soft', nose: 'long', hair: BLACK, moustache: true, beard: 'jaw',
    body: B => { coat(['#1c3c28', '#2f6a4a', '#48906c'], '#f8ecd0')(B); bowtie(B, '#c89830'); },
    hat: (H, h) => { neat(H, h); boater(['#a88c50', '#e8d498', '#fff0c0'], '#2f6a4a')(H); },
    item: B => { B.L(DARKWOOD, [[68, 76], [70, 66], [80, 66], [82, 76]], 4); B.B('#8c2838', [[61, 76], [88, 74], [88, 92], [62, 92]]); B.L('#d8ac58', [[68, 76], [68, 92]], 3); B.L('#d8ac58', [[81, 75], [82, 92]], 3); B.P('#48a890', [[71, 80], [78, 79], [79, 86], [72, 87]]); B.O(GOLD, 75, 76, 2); }
  },
  // ------------------------------------------------------------ Mexico, 1867
  'Benito Juarez': {
    moods: { "I have read them. I cann": 'sad', "For the good of my count": 'angry' },
    skin: 'brown', jaw: 'wide', nose: 'straight', hair: BLACK, lidded: true, thick: true, eyeW: 9,
    body: B => { coat(['#0c0a12', '#1e1c28', '#38344a'], '#fff8ea', SILVER)(B); B.B(PAPER, [[34, 63], [42, 68], [38, 74]]); B.B(PAPER, [[57, 63], [49, 68], [54, 74]]); bowtie(B, '#14101a'); },
    hat: (H, h) => { neat(H, h, 27); H.L('#d68c5a', [[37, 15], [41, 24]], 1); H.L(h[1], [[42, 17], [55, 20], [63, 30]], 5, 3); H.L(h[2], [[44, 15], [56, 17], [63, 24]], 2); H.L('#96483c', [[37, 63], [50, 63]]); H.L('#96483c', [[48, 51], [52, 57]]); },
    item: B => { B.P('#5a1c20', [[62, 62], [84, 59], [88, 89], [66, 92]]); B.P(PAPER, [[84, 60], [87, 62], [90, 88], [88, 89]]); B.L(GOLD, [[65, 67], [83, 64]], 2); B.L(GOLD, [[68, 86], [86, 83]], 2); B.O(GOLD, 75, 75, 5); B.O('#5a1c20', 75, 75, 2.5); B.L('#2f8a4a', [[79, 61], [83, 92]], 3); }
  },
  'Envoy from Europe': {
    moods: { "Pleas for mercy, with ro": 'worried', "Empress Carlota is trave": 'sad' },
    skin: 'rosy', jaw: 'long', nose: 'small', hair: FAIR, moustache: 'big', glasses: '#c8a040', iris: '#2c5080', eyeW: 9,
    body: B => { coat(['#1c1430', '#3a2a4a', '#58446c'])(B); neckcloth(B, PAPER, '#c8b0b4'); B.L('#b0283a', [[62, 72], [58, 84]], 4); B.O(GOLD, 57, 86, 3); },
    hat: (H, h) => { neat(H, h); sideburn(H, h, 57); H.B(h[1], [[56, 45], [63, 47], [62, 58], [52, 61], [56, 52]]); topHat(['#14101a', '#2a2434', '#453c54'], '#7a2f6a', 9)(H); },
    item: B => { for (const [dx, dy] of [[0, 0], [2, -6], [-1, -12]]) { B.P(PAPER, [[6 + dx, 78 + dy], [30 + dx, 76 + dy], [32 + dx, 88 + dy], [8 + dx, 90 + dy]]); B.L('#c8b080', [[6 + dx, 78 + dy], [19 + dx, 84 + dy], [30 + dx, 76 + dy]]); } B.L('#7a2f6a', [[17, 66], [20, 90]], 3); B.O('#a81c24', 18, 72, 4); B.O(GOLD, 18, 72, 1.5); }
  },
  'Liberal Lawyer': {
    moods: { "Our revolt, La Reforma, ": 'happy', "You know both sides now.": 'happy', "Here. I kept it as a pap": 'happy', "We liberals dream of a s": 'happy' },
    skin: 'tan', jaw: 'narrow', nose: 'long', hair: BLACK, moustache: true, glasses: '#4c3020',
    body: B => { coat(['#20243c', '#3a3e5c', '#545a80'])(B); bowtie(B, '#b0283a'); },
    hat: (H, h) => { curls(H, h); sideburn(H, h, 54); },
    item: B => { B.L('#c89050', [[18, 92], [18, 58]], 4); B.L(GOLD, [[5, 62], [31, 58]], 3); B.O(GOLD, 18, 56, 3); for (const [x, y] of [[6, 62], [30, 58]]) { B.L('#c8a040', [[x, y], [x - 4, y + 14]]); B.L('#c8a040', [[x, y], [x + 5, y + 13]]); B.B(GOLD, [[x - 6, y + 14], [x + 7, y + 13], [x + 3, y + 19], [x - 3, y + 19]]); } }
  },
  'Conservative Priest': {
    moods: { "The liberals attacked th": 'angry', "And then the emperor the": 'surprised' },
    skin: 'rosy', jaw: 'round', nose: 'broad', hair: GREY, old: true, lidded: true,
    body: B => { tunic(B, ['#0c0a12', '#1e1c28', '#38344a']); B.P(PAPER, [[37, 64], [45, 68], [55, 64], [55, 70], [45, 74], [37, 70]]); B.L('#7c2c6c', [[45, 76], [45, 92]], 2); for (const y of [79, 85, 91]) B.O('#c05cac', 45, y, 1.4); B.L('#7c2c6c', [[18, 80], [45, 86], [74, 80]], 5); },
    hat: (H, h) => { neat(H, h); sideburn(H, h, 47); biretta(H); H.L('#c46c60', [[36, 65], [45, 69], [54, 64]]); },
    item: B => { B.P('#14101a', [[64, 66], [85, 64], [87, 90], [66, 92]]); B.P(PAPER, [[85, 65], [88, 67], [90, 88], [87, 90]]); B.L(GOLD, [[75, 69], [76, 86]], 4); B.L(GOLD, [[69, 75], [82, 74]], 4); for (let i = 0; i < 6; i++) B.O('#c89050', 63 - i * 1.6, 70 + i * 4, 1.8); }
  },
  'Old Soldier': {
    moods: { "Then came war with the U": 'sad', "An old soldier remembers": 'happy', "Half the land gone, but ": 'sad', "Ha! Sharper than my serg": 'happy', "Wrong. Come back and try": 'worried' },
    skin: 'tan', jaw: 'square', nose: 'broad', hair: WHITE, beard: 'full', old: true, thick: true,
    body: B => { uniform(['#1c3424', '#3a5a3a', '#54784c'], '#8c2838', '#c8a064', false)(B); B.L('#b0283a', [[58, 76], [58, 82]], 5); B.L('#2f8a4a', [[64, 76], [64, 82]], 4); B.O(GOLD, 61, 86, 4); },
    hat: (H, h) => { short(H, h); sideburn(H, h, 52); forage(['#1c3424', '#3a5a3a', '#54784c'], '#8c2838')(H); H.L('#f2bc90', [[50, 45], [58, 56]]); H.L('#1c3424', [[50, 12], [54, 17]], 2); },
    item: B => { B.P('#a8341c', [[4, 74], [32, 73], [30, 90], [6, 91]]); B.O('#efe2d4', 18, 73, 14, 5); B.O('#c8b0b4', 18, 73, 10, 3); B.L(GOLD, [[4, 77], [18, 80], [32, 76]], 2); B.L(GOLD, [[6, 89], [18, 92], [30, 88]], 2); B.L(PAPER, [[5, 78], [11, 89], [18, 81], [25, 89], [31, 77]]); B.L(WOOD, [[6, 62], [22, 72]], 3); B.L(WOOD, [[28, 60], [14, 72]], 3); B.O('#c89050', 6, 62, 2); B.O('#c89050', 28, 60, 2); }
  },
  'Landless Peasant': {
    moods: { "The reform laws made our": 'sad', "Speculators and big land": 'sad', "They wanted a nation of ": 'angry' },
    skin: 'deep', jaw: 'gaunt', nose: 'straight', hair: BLACK, stubble: true,
    body: B => { plain(['#8c7c78', '#c8b8a0', '#e8dcc0'], '#8c7058')(B); B.P('#8c7058', [[60, 76], [70, 74], [72, 84], [62, 86]]); B.L(DARKWOOD, [[61, 79], [70, 78]]); B.L('#7a5232', [[20, 72], [52, 92]], 4); },
    hat: (H, h) => { shaggy(H, h); sombrero(['#6c5434', '#a88c58', '#c8b080'], '#5a3c24', 8, -2)(H); H.P('#6c5434', [[68, 23], [72, 30], [75, 22]]); H.L('#e8c878', [[9, 29], [3, 34]]); H.L('#e8c878', [[16, 29], [13, 35]]); },
    item: B => { B.L(DARKWOOD, [[70, 92], [72, 76]], 6); B.L(IRON, [[72, 76], [84, 70], [86, 58], [78, 50], [66, 52]], 6, 1); B.L(SILVER, [[74, 73], [83, 68], [84, 59], [77, 52]]); B.L(GOLD, [[68, 77], [77, 78]], 3); }
  },
  'Maximilian': {
    moods: { "I am Maximilian von Habs": 'happy', "They were not. I tried t": 'sad', "When the French troops w": 'sad' },
    skin: 'light', jaw: 'soft', nose: 'long', hair: FAIR, moustache: 'big', iris: '#2c5080', eyeW: 9,
    body: B => { uniform(['#141c40', '#243468', '#3c5090'], '#b0283a')(B); B.L('#f4c838', [[18, 74], [54, 92]], 6); },
    hat: (H, h) => {
      // long forked side whiskers over a bare chin
      H.B(h[1], [[57, 46], [62, 48], [66, 62], [59, 74], [57, 65], [49, 72], [46, 61], [54, 58]]);
      H.B(h[1], [[31, 50], [35, 58], [42, 61], [39, 72], [34, 65], [28, 68], [29, 58]]);
      H.L(h[2], [[60, 54], [58, 68]]); H.L(h[2], [[52, 62], [50, 68]]); H.L(h[2], [[33, 58], [37, 68]]);
      H.B(h[1], [[25, 36], [27, 24], [38, 15], [52, 14], [65, 22], [68, 36], [66, 44], [62, 35], [58, 26], [50, 21], [40, 24], [32, 29], [28, 33]]);
      H.L(h[2], [[50, 17], [38, 21], [31, 28]], 2); H.L(h[2], [[53, 17], [63, 25]], 2); H.L(h[0], [[51, 16], [50, 22]]);
    },
    item: B => { B.B('#8c1c28', [[60, 82], [88, 80], [90, 92], [60, 92]]); B.O(GOLD, 61, 90, 2); B.O(GOLD, 87, 89, 2); B.P(GOLD, [[64, 82], [62, 66], [69, 74], [75, 60], [81, 73], [87, 65], [85, 81]]); B.L('#c89830', [[65, 79], [84, 78]], 3); B.O('#c8262c', 75, 75, 2.5); B.O('#48a0d8', 68, 77, 1.5); B.O('#48a0d8', 81, 76, 1.5); B.L(GOLD, [[75, 60], [75, 55]], 2); B.L(GOLD, [[72, 57], [78, 57]], 2); }
  },
  'Republican Soldier': {
    moods: { "The French landed in 186": 'angry', "Now the French are gone,": 'angry', "Hundreds of thousands di": 'sad' },
    skin: 'brown', jaw: 'round', nose: 'small', hair: BLACK, moustache: true,
    body: B => { uniform(['#24304c', '#3a4a6a', '#546890'], '#b0283a', PAPER, false)(B); B.B('#a8341c', [[10, 74], [24, 68], [34, 92], [18, 92]]); B.L(GOLD, [[14, 76], [26, 92]], 2); },
    hat: (H, h) => { short(H, h); H.B('#e8dcc0', [[54, 18], [70, 22], [74, 50], [66, 60], [62, 44], [62, 28]]); H.L('#c8b0b4', [[68, 26], [69, 52]]); kepi(['#24304c', '#3a4a6a', '#546890'], '#b0283a')(H); },
    item: B => { B.L(WOOD, [[76, 92], [76, 40]], 4); B.L(SILVER, [[76, 40], [76, 30]], 3, 1); B.P('#2f8a4a', [[58, 42], [65, 44], [65, 62], [58, 60]]); B.P(PAPER, [[65, 44], [71, 43], [71, 61], [65, 62]]); B.P('#c8262c', [[71, 43], [76, 45], [76, 63], [71, 61]]); B.O('#8a6420', 68, 53, 2.5); }
  },
  // ------------------------------------------------------------ Buenos Aires, 1890
  'Port Master': {
    moods: { "Welcome to Buenos Aires,": 'happy', "Loaded! Our foreign trad": 'happy', "Take this for your troub": 'happy', "The money collected at t": 'worried' },
    skin: 'rosy', jaw: 'wide', nose: 'broad', hair: BROWN, beard: 'full', thick: true,
    body: B => { coat(['#10182c', '#22305a', '#38487c'], '#fff8ea')(B); bowtie(B, '#14101a'); B.L(GOLD, [[10, 80], [22, 74]], 4); B.L(GOLD, [[80, 80], [68, 73]], 4); },
    hat: (H, h) => { neat(H, h); peaked('#22305a', '#14101a')(H); H.L(GOLD, [[24, 17], [44, 10], [67, 16]]); },
    item: B => { B.L('#c9963a', [[64, 84], [88, 66]], 5); B.P('#c9963a', [[76, 66], [88, 54], [92, 76], [84, 78]]); B.L('#f4d27a', [[77, 66], [87, 56]], 3); B.L('#8a6420', [[88, 55], [91, 75]], 3); B.O(DARKWOOD, 65, 84, 3.5); B.L('#c8a064', [[68, 82], [72, 92], [80, 74]], 2); }
  },
  "Ship's Mate": {
    moods: { "Three crates in the cold": 'happy' },
    skin: 'light', jaw: 'square', nose: 'small', hair: GINGER, beard: 'jaw', iris: '#2c5080',
    body: B => { tunic(B, ['#14243c', '#24406c', '#386098']); B.B('#14243c', [[31, 62], [45, 70], [60, 62], [63, 70], [45, 79], [28, 70]]); for (const y of [80, 86]) B.L('#386098', [[20, y], [36, y + 3]]); },
    hat: (H, h) => { short(H, h); sideburn(H, h, 50); H.cut(23); H.B('#14243c', [[24, 28], [25, 15], [38, 8], [55, 9], [68, 16], [70, 31], [46, 23]]); H.B('#24406c', [[40, 10], [56, 11], [65, 18], [48, 15]]); H.L('#386098', [[24, 27], [36, 22], [52, 21], [69, 29]], 6); for (let x = 28; x < 68; x += 5) H.D('#14243c', x, x < 36 ? 23 : x < 58 ? 20 : 24, 1, 4); freckles(H, '#bc7058'); },
    item: B => { for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2, b = (i + 1) / 24 * Math.PI * 2; B.L(Math.floor((i + 1.5) / 3) % 2 ? '#c8262c' : PAPER, [[74 + Math.cos(a) * 12, 76 + Math.sin(a) * 12], [74 + Math.cos(b) * 12, 76 + Math.sin(b) * 12]], 7); } B.L('#c8a064', [[64, 66], [58, 74], [62, 90], [76, 92]], 2); }
  },
  'Rancher': {
    moods: { "Best beef on the pampas.": 'happy', "The pampas are rolling p": 'happy' },
    skin: 'tan', jaw: 'wide', nose: 'long', hair: SALT, moustache: 'big', old: true,
    body: B => { coat(['#3c2818', '#7a5a3a', '#9c7c54'], '#e8dcc0', SILVER)(B); B.L('#b0283a', [[36, 66], [45, 72], [56, 66]], 5); B.L('#b0283a', [[45, 72], [42, 84]], 5, 2); },
    hat: (H, h) => { neat(H, h); sideburn(H, h, 54); sombrero(['#5a3c24', '#a8805a', '#c8a47c'], '#3a2418', 9, -5)(H); },
    item: B => { B.L(DARKWOOD, [[62, 92], [72, 78]], 7); B.L(IRON, [[70, 80], [79, 66]], 4); B.L('#a8341c', [[74, 58], [88, 56], [89, 70], [75, 72], [74, 58]], 3); B.L('#e8701c', [[78, 68], [78, 61], [84, 60], [85, 66], [78, 68]], 2); }
  },
  'British Merchant': {
    moods: { "Every nation here has it": 'happy', "Splendid. A fine cargo, ": 'happy', "A little bonus, as we sa": 'worried', "Help the port master fir": 'angry', "More than half the forei": 'happy' },
    skin: 'rosy', jaw: 'long', nose: 'straight', hair: GINGER, iris: '#2c5080', lidded: true,
    body: B => { coat(['#34323e', '#56545f', '#74727e'])(B); neckcloth(B, '#2c5ca8', '#18387c'); B.L(GOLD, [[60, 78], [52, 84]], 2); },
    hat: (H, h) => {
      neat(H, h); sideburn(H, h, 56);
      H.B(h[1], [[57, 44], [63, 47], [64, 58], [55, 63], [50, 55], [56, 52]]); H.B(h[1], [[30, 46], [33, 54], [38, 59], [30, 61], [26, 50]]);
      topHat(['#3c3a46', '#6c6a76', '#94929c'], '#2a2434', 5)(H);
    },
    item: B => { B.O(SILVER, 17, 88, 15, 4); B.O(PAPER, 17, 87, 12, 3); B.B('#fff8ea', [[7, 70], [27, 70], [24, 82], [17, 86], [10, 82]]); B.L('#2c5ca8', [[8, 75], [26, 75]], 3); B.L('#fff8ea', [[26, 72], [33, 74], [31, 80], [24, 81]], 3); B.O('#8c4c24', 17, 71, 9, 2.5); B.L('#e8e4f0', [[14, 66], [17, 61], [14, 56]]); B.L('#e8e4f0', [[21, 65], [24, 60], [22, 56]]); }
  },
  'Gaucho': {
    moods: { "Now immigrants pour in a": 'sad', "The liberals in the city": 'angry' },
    skin: 'tan', jaw: 'gaunt', nose: 'long', hair: BLACK, beard: 'long', moustache: 'big', thick: true,
    body: poncho(['#2c1c18', '#5a3c2c', '#7c5840'], '#e8dcc0', '#b0283a'),
    back: (H, h) => H.B(h[1], [[52, 18], [68, 26], [73, 46], [70, 64], [60, 60], [58, 36]]),
    hat: (H, h) => { sleek(H, h); flatHat(['#0c0a12', '#221c2a', '#453c54'], '#b0283a')(H); lines(H, '#aa5e48'); },
    item: B => { B.L('#8c6c40', [[64, 92], [70, 72], [70, 58]], 2); B.L('#8c6c40', [[70, 72], [84, 66], [86, 56]], 2); B.L('#8c6c40', [[70, 72], [86, 82]], 2); for (const [x, y] of [[70, 56], [86, 54], [85, 83]]) { B.O('#6c4420', x, y, 6); B.O('#a87c48', x + 1.5, y - 2, 2.5); B.L(DARKWOOD, [[x - 5, y], [x + 5, y]]); } }
  },
  'Schoolteacher': {
    moods: { "I teach because of Domin": 'happy', "Do you know where things": 'happy', "Most teachers are women.": 'happy', "Top of the class! Here y": 'happy', "Not that one. Study the ": 'worried' },
    skin: 'light', jaw: 'narrow', nose: 'straight', hair: BROWN, female: true, glasses: '#6c4420',
    body: B => { tunic(B, ['#1c2844', '#3a4a6a', '#546890']); B.B(PAPER, [[31, 64], [45, 69], [60, 64], [62, 73], [53, 72], [45, 79], [37, 72], [29, 73]]); B.O('#c8262c', 45, 74, 2.8); B.L('#1c2844', [[45, 80], [45, 92]]); },
    back: (H, h) => H.B(h[1], [[52, 16], [70, 24], [72, 44], [62, 50], [58, 30]]),
    hat: (H, h) => { H.O(h[1], 57, 13, 12, 8); H.O(h[2], 60, 10, 5, 2.5); H.L(h[0], [[48, 14], [57, 18], [68, 15]]); hairCap(H, h, 27); H.L(h[2], [[43, 16], [33, 22], [28, 30]], 2); H.L(h[1], [[62, 34], [66, 44], [63, 52]], 3, 1); },
    item: B => { B.P(WOOD, [[58, 68], [87, 64], [90, 88], [61, 92]]); B.P('#243438', [[62, 71], [84, 68], [86, 85], [64, 88]]); B.L(PAPER, [[66, 78], [69, 73], [72, 78]]); B.L(PAPER, [[67, 76], [71, 76]]); B.L(PAPER, [[75, 72], [75, 78], [78, 77], [78, 74], [75, 74]]); B.L(PAPER, [[67, 84], [81, 82]]); B.L('#fff8ea', [[81, 92], [88, 80]], 4); }
  },
  'Italian Harvester': {
    moods: { "They call us golondrinas": 'happy', "The seasons are opposite": 'happy', "Italians, Germans, Russi": 'surprised' },
    skin: 'tan', jaw: 'round', nose: 'long', hair: BLACK, moustache: 'big', stubble: true,
    body: B => { apron(['#4c3424', '#8a6a4a', '#a88860'], ['#2c2c3c', '#48485c'])(B); B.B('#b0283a', [[35, 65], [45, 70], [56, 65], [52, 75], [46, 73], [40, 77]]); },
    hat: (H, h) => { curls(H, h); flatCap(['#3c3024', '#6c5c48', '#8c7c64'], '#a89878')(H); },
    item: B => { for (let i = 0; i < 7; i++) { const x = 4 + i * 5; B.L('#c8901c', [[18, 92], [16 + (x - 16) * 0.3, 78], [x, 62]], 2); B.O('#f4c838', x, 60, 2.6, 6); B.L('#f8dc88', [[x, 54], [x + (i - 3), 48]]); } B.L('#a8341c', [[9, 80], [26, 80]], 4); }
  },
  'Old Unitarian': {
    moods: { "He made us display a slo": 'angry', "Why did it all happen? T": 'happy', "Exactly so. Take it.": 'happy', "No, no. Come back when y": 'worried' },
    skin: 'light', jaw: 'soft', nose: 'hooked', hair: WHITE, old: true, brow: '#e4dcd8', thick: true,
    body: B => { coat(['#14101a', '#2a2434', '#453c54'])(B); neckcloth(B, '#88c8f0', '#4890c8'); },
    hat: (H, h) => {
      H.B(h[2], [[56, 18], [66, 24], [71, 36], [70, 52], [63, 55], [65, 46], [61, 34], [58, 26]]);
      H.B(h[2], [[24, 38], [25, 24], [36, 14], [52, 13], [64, 20], [62, 27], [50, 19], [38, 22], [31, 30], [28, 42]]);
      H.L(h[3], [[30, 24], [40, 16], [54, 17], [62, 23]], 2); H.L(h[3], [[66, 32], [68, 48]]);
      H.B(h[2], [[57, 45], [62, 46], [61, 58], [52, 62], [55, 54]]);
      H.P('#f2bc90', [[33, 25], [40, 20], [50, 19], [57, 25], [46, 23]]);
    },
    item: B => { B.L('#2a1224', [[72, 92], [75, 62]], 4); B.L(SILVER, [[75, 62], [74, 54], [80, 50], [85, 56]], 6, 5); B.L('#ffffff', [[75, 57], [80, 52]]); B.L('#88c8f0', [[72, 66], [66, 76]], 4, 2); B.L('#88c8f0', [[77, 66], [83, 78]], 4, 2); B.O('#88c8f0', 74, 65, 4); B.O(PAPER, 74, 65, 1.5); }
  },
  'Tango Player': {
    moods: { "Listen. Spanish music, A": 'happy', "We call it the tango. It": 'happy', "Rich people say this cit": 'angry' },
    skin: 'brown', jaw: 'long', nose: 'straight', hair: BLACK, moustache: true, lidded: true,
    body: B => { coat(['#0c0a12', '#221c2a', '#3c344c'])(B); B.B(PAPER, [[34, 63], [45, 68], [56, 63], [57, 72], [46, 78], [34, 72]]); B.P('#b0283a', [[38, 68], [53, 68], [50, 78], [41, 78]]); },
    hat: (H, h) => { neat(H, h); sideburn(H, h, 52); fedora(['#14101a', '#2a2434', '#4a4058'], '#b0283a')(H); mole(H, 53, 52); },
    item: B => { B.L(DARKWOOD, [[60, 92], [84, 52]], 6); B.L('#c89050', [[62, 89], [83, 54]], 2); B.P('#2a1224', [[81, 48], [89, 52], [86, 60], [79, 56]]); for (const [x, y] of [[81, 50], [87, 54]]) B.O(GOLD, x, y, 1.5); B.O('#b8743a', 66, 82, 13, 12); B.O('#d8984c', 68, 79, 8, 7); B.O('#2a1224', 67, 80, 4); B.L(PAPER, [[61, 90], [82, 54]]); }
  },
  // ------------------------------------------------------------ Rio de Janeiro, 1888
  'Dom Pedro II': {
    moods: { "Coffee built this empire": 'happy', "Three sacks on the wharf": 'happy', "Take this. The army offi": 'worried', "They say Brazil, for all": 'happy' },
    skin: 'rosy', jaw: 'square', nose: 'straight', hair: WHITE, beard: 'long', moustache: 'big', old: true, iris: '#2c5080', brow: '#b8acb8', thick: true,
    body: B => { coat(['#0c0a12', '#221c2a', '#3c344c'])(B); B.L('#2f8a4a', [[18, 74], [56, 92]], 8); B.L('#f4c838', [[18, 74], [56, 92]], 2); B.O(GOLD, 64, 79, 5); B.O('#c8262c', 64, 79, 2); },
    hat: (H, h) => {
      H.B(h[2], [[26, 40], [25, 24], [35, 14], [50, 11], [63, 17], [69, 30], [68, 48], [62, 50], [63, 36], [56, 24], [42, 20], [32, 26], [29, 38]]);
      H.L(h[3], [[34, 19], [46, 14], [60, 19], [66, 30]], 2); H.L(h[1], [[40, 20], [33, 28]]);
    },
    item: B => { B.L(GOLD, [[76, 88], [76, 92]], 3); B.L(GOLD, [[68, 92], [86, 92]], 3); B.O('#2c6ca8', 76, 74, 13); B.B('#5c9c48', [[68, 68], [74, 65], [76, 72], [72, 76], [75, 82], [70, 80]]); B.B('#5c9c48', [[79, 68], [86, 72], [83, 78], [78, 75]]); B.L('#9cd8f0', [[68, 66], [75, 63]], 2); B.L(GOLD, [[64, 68], [66, 80], [76, 89], [87, 82]], 2); }
  },
  'Coffee Planter': {
    moods: { "Coffee for the wharf? Ta": 'happy', "Some of us are modernizi": 'angry' },
    skin: 'light', jaw: 'round', nose: 'hooked', hair: BLACK, moustache: 'big', beard: 'goatee',
    body: B => { coat(['#8c7c90', '#e0d8d0', '#fffaf0'], '#88b4e4', '#c8a064')(B); bowtie(B, '#14101a'); B.L(GOLD, [[30, 80], [40, 87], [46, 82]], 2); },
    hat: (H, h) => { neat(H, h); sideburn(H, h, 52); sombrero(['#a89878', '#eee4c4', '#fffaf0'], '#3a2418', 6, -2)(H); },
    item: B => { B.L('#7c5030', [[82, 92], [76, 70], [64, 54]], 3); for (const [x, y, dx, dy] of [[66, 57, 10, -8], [70, 62, -10, 6], [74, 68, 13, -6], [78, 78, -12, 3], [79, 82, 9, -5]]) B.B('#3f7a4a', [[x, y], [x + dx * 0.5 - dy * 0.3, y + dy * 0.5 + dx * 0.3], [x + dx, y + dy], [x + dx * 0.5 + dy * 0.3, y + dy * 0.5 - dx * 0.3]]); for (const [x, y] of [[66, 59], [69, 57], [73, 67], [76, 65], [77, 73], [74, 71], [80, 83]]) { B.O('#c8262c', x, y, 2.5); B.D('#ffb0a0', x, y - 1); } }
  },
  'Immigrant Worker': {
    moods: { "More than two-thirds wen": 'worried' },
    skin: 'rosy', jaw: 'long', nose: 'small', hair: BROWN, stubble: true, iris: '#3c5830',
    body: B => { plain(['#6c2c14', '#b8582a', '#d87840'], '#e8dcc0')(B); B.L('#3a3a46', [[24, 70], [32, 92]], 5); B.L('#3a3a46', [[64, 70], [58, 92]], 5); },
    hat: (H, h) => { shaggy(H, h); sideburn(H, h, 45); H.cut(23); H.B('#2a2a36', [[21, 26], [22, 12], [36, 5], [54, 5], [68, 13], [70, 28], [56, 21], [38, 20]]); H.B('#48485c', [[34, 7], [52, 7], [62, 13], [46, 12]]); H.L('#14101a', [[23, 24], [42, 19], [68, 26]], 3); H.B('#2a2a36', [[17, 30], [24, 23], [40, 20], [44, 23], [30, 26], [22, 32]]); H.D(SILVER, 47, 6, 3, 2); },
    item: B => { B.B('#8c6830', [[3, 76], [34, 76], [30, 90], [8, 92]]); B.P('#d8ac58', [[5, 77], [32, 77], [29, 88], [9, 89]]); for (let x = 9; x < 31; x += 5) B.L('#8c6830', [[x, 77], [x, 89]]); for (const [x, y] of [[8, 74], [13, 71], [18, 74], [23, 70], [28, 74], [16, 68], [21, 75], [31, 76]]) { B.O('#c8262c', x, y, 3); B.D('#ffb0a0', x, y - 2); } }
  },
  'Wharf Porter': {
    moods: { "Three sacks, ready for t": 'happy' },
    skin: 'deep', jaw: 'wide', nose: 'broad', hair: BLACK, moustache: true,
    body: B => { tunic(B, ['#8c7c90', '#d8d0c4', '#f8f0e0']); B.B('#3c2418', [[36, 66], [45, 78], [55, 66], [46, 70]]); B.L('#8c6c8c', [[24, 76], [30, 92]], 2); },
    hat: (H, h) => { cropped(H, h); H.L('#2f5fa8', [[25, 27], [36, 21], [52, 20], [67, 28]], 5); H.L('#88b4e4', [[28, 25], [42, 19], [56, 20]]); },
    item: B => { B.B('#8c6c40', [[58, 66], [63, 58], [78, 53], [90, 56], [87, 66], [92, 80], [84, 84], [68, 82], [60, 86], [62, 76]]); B.B('#c9a870', [[61, 66], [66, 60], [78, 56], [86, 59], [84, 67], [88, 78], [80, 80], [68, 79], [64, 81], [65, 74]]); B.L('#e8cc94', [[68, 61], [80, 58]], 2); B.L('#8c6c40', [[63, 67], [85, 64]]); for (let x = 66; x < 86; x += 4) B.L('#5a3622', [[x, 63], [x + 1, 66]]); B.L('#a8341c', [[68, 70], [82, 68]], 2); B.L('#a8341c', [[70, 75], [80, 74]], 2); B.L('#8c4a34', [[56, 92], [68, 82]], 8); B.O('#8c4a34', 70, 81, 4); B.L('#6a3430', [[68, 79], [73, 81]]); }
  },
  'Abolitionist': {
    moods: { "The slave trade from Afr": 'sad', "We abolitionists, black ": 'angry', "This year, 1888, it ends": 'happy', "Do you know where each t": 'angry', "Yes. Take this, and reme": 'happy', "No. Look again and come ": 'worried' },
    skin: 'deep', jaw: 'long', nose: 'straight', hair: SALT, beard: 'full', glasses: '#c8a040',
    body: B => { coat(['#1c1430', '#3a2a4a', '#58446c'])(B); neckcloth(B, PAPER, '#c8b0b4'); },
    hat: (H, h) => { curls(H, h); sideburn(H, h, 50); H.L('#a8603c', [[44, 16], [40, 24]], 1); },
    item: B => { const link = (x, y, rx, ry) => { for (let i = 0; i < 12; i++) { const a = i / 12 * 6.29, b = (i + 1) / 12 * 6.29; B.L(IRON, [[x + Math.cos(a) * rx, y + Math.sin(a) * ry], [x + Math.cos(b) * rx, y + Math.sin(b) * ry]], 3); } B.L(SILVER, [[x - rx * 0.5, y - ry], [x + rx * 0.5, y - ry]]); }; link(8, 87, 6, 4); link(15, 80, 4, 6); link(21, 72, 6, 4); link(33, 62, 4, 6); B.L(IRON, [[26, 69], [28, 63]], 3); B.L(GOLD, [[24, 63], [20, 58]], 2); B.L(GOLD, [[28, 60], [28, 54]], 2); }
  },
  'Army Officer': {
    moods: { "You see it too. The crow": 'worried', "A republic is coming. He": 'happy' },
    skin: 'tan', jaw: 'narrow', nose: 'hooked', hair: BLACK, moustache: 'big', beard: 'goatee', thick: true,
    body: uniform(['#10182c', '#22305a', '#38487c'], '#b0283a'),
    hat: (H, h) => { neat(H, h); kepi(['#10182c', '#22305a', '#38487c'], '#b0283a', GOLD)(H); H.B('#e8e4f0', [[44, 10], [43, 4], [48, 2], [56, 3], [60, 9], [55, 8], [52, 11]]); H.L('#b8acb8', [[49, 4], [52, 9]]); H.L(GOLD, [[44, 10], [52, 11]], 2); },
    item: B => { B.L('#2a2434', [[68, 76], [72, 68]], 9); B.L('#2a2434', [[82, 74], [84, 66]], 9); B.L('#453c54', [[70, 74], [83, 72]], 5); for (const [x, y] of [[66, 82], [83, 80]]) { B.O('#1c1824', x, y, 7); B.O('#453c54', x, y - 1, 5); B.O('#9cd8f0', x + 1, y - 1, 3); B.D('#ffffff', x, y - 3, 2, 2); } B.L(DARKWOOD, [[61, 80], [52, 68], [56, 62]], 2); }
  },
  'Old Courtier': {
    moods: { "He told the boy to lead ": 'happy', "Pedro I ruled like an au": 'sad' },
    skin: 'light', jaw: 'gaunt', nose: 'long', hair: WHITE, old: true, lidded: true, brow: '#b8acb8',
    body: B => { uniform(['#1c3424', '#2f6a4a', '#48906c'], '#1c3424', GOLD, false)(B); B.L(GOLD, [[28, 68], [34, 84], [30, 92]], 3); B.L(GOLD, [[62, 68], [56, 84], [60, 92]], 3); B.B(PAPER, [[36, 66], [45, 70], [55, 66], [52, 80], [46, 84], [39, 79]]); for (const y of [73, 78]) B.L('#c8b0b4', [[40, y], [45, y + 3], [51, y]]); },
    back: (H, h) => { H.B(h[2], [[58, 24], [70, 32], [72, 52], [70, 66], [64, 58], [60, 44]]); H.B('#14101a', [[68, 56], [80, 52], [76, 60], [82, 68], [70, 62]]); },
    hat: (H, h) => {
      neat(H, h);
      H.cut(23); H.B('#22202e', [[20, 28], [23, 17], [36, 11], [46, 16], [57, 10], [68, 16], [74, 30], [60, 24], [46, 24], [30, 25]]);
      for (let x = 24; x <= 68; x += 4) H.O(PAPER, x, x < 36 ? 16 - (x - 24) * 0.45 : x < 48 ? 11 + (x - 36) * 0.4 : x < 58 ? 15 - (x - 48) * 0.6 : 9 + (x - 58) * 0.7, 2.4);
      H.L(GOLD, [[22, 27], [40, 22], [56, 22], [72, 29]], 2);
    },
    item: B => { B.L('#c8262c', [[13, 92], [15, 66], [22, 58]], 4); for (let i = 0; i < 14; i++) { const a = i / 14 * 6.29, b = (i + 1) / 14 * 6.29; B.L(GOLD, [[20 + Math.cos(a) * 8, 62 + Math.sin(a) * 8], [20 + Math.cos(b) * 8, 62 + Math.sin(b) * 8]], 3); } B.L(GOLD, [[20, 70], [20, 90]], 5); B.L('#c89830', [[20, 83], [28, 83]], 4); B.L('#c89830', [[20, 89], [28, 89]], 4); B.L('#fff2b0', [[19, 72], [19, 86]]); }
  },
  'Novelist': {
    moods: { "We write in a new way no": 'happy', "Brazil had 10 million pe": 'worried' },
    skin: 'brown', jaw: 'soft', nose: 'broad', hair: SALT, beard: 'full', glasses: '#2a2434', eyeW: 9,
    body: B => { coat(['#2c2018', '#4a3a2a', '#6c5840'])(B); bowtie(B, '#7c1c30'); },
    hat: (H, h) => { curls(H, h); H.L(h[1], [[44, 13], [33, 20], [28, 28]], 5, 2); },
    item: B => { B.B('#1c2440', [[62, 80], [78, 80], [80, 90], [60, 90]]); B.L(SILVER, [[64, 80], [76, 80]], 3); B.L('#fff8ea', [[70, 80], [76, 62], [86, 44]], 4, 3); B.B('#fff8ea', [[74, 64], [72, 52], [78, 42], [88, 36], [87, 50], [82, 60]]); B.L('#c8b0b4', [[72, 74], [86, 38]]); for (const y of [48, 54, 60]) B.L('#c8b0b4', [[81, y - 3], [86, y - 7]]); }
  },
  // ------------------------------------------------------------ Panama, 1914
  'Canal Engineer': {
    moods: { "Welcome to the Panama Ca": 'happy', "President Theodore Roose": 'happy', "You heard them out? Fair": 'happy', "This turned up in the la": 'surprised' },
    skin: 'rosy', jaw: 'square', nose: 'straight', hair: FAIR, moustache: true, iris: '#2c5080', stubble: true,
    body: B => { plain(['#8c7c50', '#c9b88a', '#e8dcb0'], '#fff8ea')(B); for (const x of [22, 56]) { B.P('#a89868', [[x, 78], [x + 14, 77], [x + 14, 90], [x, 90]]); B.L('#8c7c50', [[x, 81], [x + 14, 80]], 2); } bowtie(B, '#5a3622'); },
    hat: (H, h) => { neat(H, h); H.cut(23); H.B('#8c7444', [[24, 28], [25, 13], [37, 7], [55, 7], [66, 14], [68, 28]]); H.B('#c9ac78', [[28, 14], [39, 8], [54, 8], [64, 15], [64, 24], [30, 24]]); H.L('#5a3622', [[25, 23], [45, 20], [67, 23]], 4); H.B('#c9ac78', [[9, 29], [24, 22], [46, 22], [68, 20], [83, 26], [68, 29], [46, 26], [26, 30]]); H.L('#e8d4a4', [[14, 27], [30, 23], [78, 24]]); sweat(H); },
    item: B => { B.P('#2f5fa8', [[60, 66], [86, 62], [90, 86], [64, 92]]); B.L('#88b4e4', [[60, 66], [64, 92]], 6); B.L('#88b4e4', [[86, 62], [90, 86]], 6); B.L('#e8f0fc', [[66, 74], [84, 71]]); B.L('#e8f0fc', [[68, 84], [73, 78], [79, 84], [86, 76]]); B.L('#e8f0fc', [[75, 68], [77, 88]]); }
  },
  'Cuban Exile': {
    moods: { "In 1898 the United State": 'angry', "Puerto Rico got no indep": 'sad' },
    skin: 'tan', jaw: 'narrow', nose: 'small', hair: BLACK, moustache: 'big', eyeW: 11,
    body: B => { coat(['#8c7c90', '#e8e0d4', '#fffaf0'], '#c8d8f0', '#8c6c8c')(B); bowtie(B, '#14101a'); },
    hat: (H, h) => { neat(H, h); H.L(h[1], [[38, 19], [31, 25], [28, 31]], 4, 2); boater(['#a88c50', '#f0dca0', '#fff0c0'], '#14101a')(H); },
    item: B => { B.L(WOOD, [[13, 92], [13, 50]], 3); B.O(GOLD, 13, 49, 2.5); B.P('#2c5ca8', [[14, 53], [38, 56], [37, 74], [14, 71]]); B.L(PAPER, [[15, 57], [37, 60]], 3); B.L(PAPER, [[15, 67], [37, 70]], 3); B.P('#c8262c', [[14, 53], [27, 63], [14, 71]]); B.O(PAPER, 18, 62, 2); }
  },
  'Colombian Clerk': {
    moods: { "Panama was part of Colom": 'worried', "So the United States bac": 'angry', "A new country, made to o": 'angry' },
    skin: 'brown', jaw: 'round', nose: 'straight', hair: BLACK, glasses: '#8a6a2a',
    body: B => { coat(['#20243c', '#3a3a52', '#545470'])(B); B.P(PAPER, [[34, 63], [45, 68], [56, 63], [55, 71], [45, 74], [35, 71]]); B.L('#2f6a4a', [[45, 70], [45, 86]], 4, 2); B.P('#e8e0d4', [[68, 80], [84, 84], [82, 92], [66, 92]]); },
    hat: (H, h) => { neat(H, h, 27); H.L('#e8a870', [[50, 16], [46, 25]], 1); H.L(h[2], [[47, 17], [36, 20], [29, 29]], 2); H.L('#c9963a', [[58, 34], [74, 28]], 3); H.L(PAPER, [[72, 29], [76, 27]], 2); },
    item: B => { B.P('#c8a064', [[4, 78], [28, 74], [31, 90], [7, 92]]); B.P(PAPER, [[7, 75], [27, 72], [28, 80], [8, 83]]); B.P('#d8b478', [[4, 80], [29, 77], [31, 90], [7, 92]]); B.O('#5a3622', 20, 62, 5); B.L(DARKWOOD, [[20, 64], [20, 72]], 6); B.P('#2a1224', [[13, 71], [27, 70], [28, 76], [14, 77]]); B.L('#a81c24', [[12, 86], [24, 84]], 3); }
  },
  'Reader from Uruguay': {
    moods: { "Have you read Ariel? Jos": 'happy', "Machines are fine. But a": 'angry' },
    skin: 'light', jaw: 'long', nose: 'hooked', hair: BROWN, moustache: true, beard: 'jaw', lidded: true,
    body: B => { coat(['#3c1424', '#5a2a3a', '#7c4050'])(B); neckcloth(B, '#d8ac58', '#8c6420'); },
    hat: (H, h) => { sleek(H, h); H.L(h[1], [[52, 15], [38, 17], [29, 27], [28, 37]], 7, 2); H.L(h[2], [[50, 13], [38, 15], [30, 23]], 2); },
    item: B => openBook(B, '#1c4c5c', 3, 71)
  },
  'Reporter': {
    moods: { "Match each name to what ": 'happy', "Good work. Tell the engi": 'happy' },
    skin: 'rosy', jaw: 'gaunt', nose: 'small', hair: AUBURN, eyeW: 11, iris: '#3c5830',
    body: B => { coat(['#3c3424', '#6a5a3a', '#8c7c54'], '#f8ecd0', '#4a3418')(B); bowtie(B, '#2c5ca8'); },
    hat: (H, h) => { shaggy(H, h); fedora(['#2c2418', '#5a4a3a', '#7c6850'], '#241810')(H); H.P(PAPER, [[53, 5], [64, 3], [65, 17], [55, 18]]); H.L('#c8262c', [[56, 8], [62, 7]], 2); H.L(SHADE, [[57, 12], [62, 11]]); freckles(H, '#c46c60'); },
    item: B => { B.P('#14101a', [[60, 68], [86, 66], [88, 90], [62, 92]]); B.P('#2a2434', [[63, 61], [76, 60], [77, 67], [64, 68]]); B.O(IRON, 74, 79, 9); B.O('#2a2434', 74, 79, 7); B.O('#2c6ca8', 74, 79, 4.5); B.D('#ffffff', 72, 76, 2, 2); B.O(GOLD, 63, 72, 2); B.L(DARKWOOD, [[60, 70], [52, 66]], 3); }
  },
  'Mexican Rail Worker': {
    moods: { "His advisors, the cienti": 'angry', "Know your words? Tell me": 'happy', "Mexico's exports doubled": 'angry', "That is the one. Catch!": 'happy', "Nope. Ask me again later": 'worried' },
    skin: 'brown', jaw: 'square', nose: 'long', hair: BLACK, moustache: 'big', thick: true,
    body: B => { apron(['#34445c', '#5a6a7a', '#788c9c'], ['#24385c', '#385484'])(B); B.B('#a8341c', [[34, 65], [45, 70], [57, 65], [52, 76], [46, 73], [40, 77]]); for (const x of [30, 60]) B.O(GOLD, x, 80, 1.8); },
    hat: (H, h) => { neat(H, h); sideburn(H, h, 50); sombrero(['#4c3c30', '#8c7458', '#ac9474'], '#2a2434', 2, 2)(H); H.L('#6e3040', [[51, 44], [57, 49]]); },
    item: B => { B.L(WOOD, [[58, 92], [78, 60]], 5); B.P(IRON, [[65, 52], [72, 47], [91, 65], [84, 71]]); B.L(SILVER, [[72, 48], [90, 65]], 2); B.P('#3a3448', [[62, 50], [66, 48], [69, 55], [65, 57]]); B.L('#4a4660', [[82, 92], [85, 78]], 5); B.L('#4a4660', [[80, 78], [90, 77]], 4); }
  },

  // townsfolk
  'Church Sexton': folk('light wide broad grey old stubble', 'robe #2a2832 #7a2f6a', 'skull #2a2832 #7a2f6a', 'keys'),
  'Creole Mother': folk('light soft straight dark f ear', 'dress #3a5a4a #ffd25a', 'mantilla #2a2430 #8a7a94', 'beads #e8e0d0', { 'We read about liberty an': 'sad' }),
  'Village Weaver': folk('tan wide small black f', 'drape #7a2f5a #e8b84a', 'scarf+long #2f5fa8 #e8b84a', 'spindle'),
  'Tax Clerk': folk('light narrow long grey gl lid', 'uni #7a2030 #ffd25a', 'bicorn #2a2430 #ffd25a', 'ledger #2f5a3a', { 'The kings of the last ce': 'worried' }),
  'Young Reader': folk('light round small brown child wide', 'coat #5a2a3a #3f6a8a', 'shaggy', 'book #2f5a7a'),
  'Mestizo Father': folk('brown square broad black bigmo', 'bands #f1ece0 #b8312a', 'wide #d8b868 #b8312a', 'hoe'),
  'Home From Sea': folk('deep narrow broad black stubble ear', 'bands #e8e4d8 #2f4a7a', 'band+coils #b8312a', 'rope'),
  'Cautious Lawyer': folk('tan long straight dark mo gl', 'coat #3a3a52 #22202e', 'part', 'scroll #3a3a52', { 'Mexico starts life as a ': 'happy' }),
  'Staff Officer': folk('tan square long black bigmo thick', 'uni #5a4a3a #c9a870', 'kepi #22305a #ffd25a', 'paper', { 'Peru\'s upper class is wa': 'worried' }),
  'Mountain Scout': folk('tan gaunt hooked black stubble mo', 'vest #c9a870 #7a3a2a', 'wide #5a4636 #c9a870', 'spyglass', { 'In the north Bolivar has': 'sad' }),
  'Chilean Volunteer': folk('tan soft straight brown mo', 'uni #2f5fa8 #b8312a', 'kepi #22202e #f4f1e8', 'musket', { 'Soldiers come from many ': 'sad', 'Winning the war is one j': 'worried' }),
  'Liberal Minister': folk('light square hooked dark jawbeard mo lid', 'coat #3a3a52 #b8312a', 'swept', 'scroll #b8312a'),
  'Conservative Lady': folk('light long long grey f old lid', 'dress #2f6a4a #ffd25a', 'mantilla #e8e0d0 #a89878', 'fan #2a2430'),
  'Old Veteran': folk('tan wide broad white full mo old', 'uni #3a5a3a #b8312a', 'kepi #3a5a3a #b8312a', 'medal', { 'Santa Anna led us more t': 'sad' }),
  'Village Woman': folk('brown round broad black f', 'apron #e8dcc0 #b8602c', 'loose+braid #c9a870', 'basket #e8c450', { 'On paper the old castes ': 'sad' }),
  'Young Woman Teacher': folk('rosy narrow small auburn f wide', 'round #3a4a6a #ffffff', 'bun', 'chalk'),
  'Chaplain': folk('light gaunt long brown lid', 'habit #2a2832', 'tonsure', 'cross', { 'The new nations quarrel ': 'worried' }),
  'Shopkeeper': folk('light round broad black full mo', 'apron #5a2a3a #d8d0c0', 'balding', 'box #3f6a5a', { 'Juarez fell from office ': 'sad', 'After him General Diaz w': 'happy' }),
  'Customs Officer': folk('light square straight brown jawbeard mo', 'uni #22305a #ffd25a', 'peaked #22305a #e8e0d0', 'ledger #7a2a2a', { 'The duties collected her': 'happy' }),
  'Porteno Lady': folk('rosy narrow straight black f ear', 'dress #2a3a5a #e8a0b8', 'flower+bun #c8262c #ffd25a', 'fan #c8262c'),
  'Young Writer': folk('brown narrow small black goatee mo wide', 'coat #4a3a2a #7a2f3a', 'curly', 'pen'),
  'Old Gaucho': folk('tan gaunt hooked grey long bigmo old', 'vest #b8312a #f1ece0', 'brim+long #2a2630 #b8312a', 'rope', { 'Rosas ruled from 1829 to': 'angry' }),
  'Italian Mother': folk('light wide long dark f ear', 'apron #8a6a4a #d8d0c0', 'scarf #5a4a3a #c8262c', 'bread', { 'We came for work and lan': 'happy' }),
  'Hatmaker': folk('tan narrow straight dark mo', 'apron #b8582a #6a4024', 'cap #3a3a46 #c9a870', 'box #a8844c', { 'Cheap foreign goods pour': 'sad', 'A country that sells onl': 'sad' }),
  'Coffee Broker': folk('light soft broad brown bigmo', 'coat #f1ece0 #2f5fa8', 'boater #e8d8a0 #5a3622', 'cane'),
  'Free Black Woman': folk('deep soft small black f ear', 'dress #2f6a4a #f4f1e8', 'wrap #f4f1e8 #c8262c', 'basket #e8a030', { 'Some buy their freedom o': 'happy' }),
  'Journalist': folk('rosy long long ginger gl stubble', 'coat #6a5a3a #3a2a22', 'bowler #5a4a3a', 'pen'),
  'Literary Critic': folk('light gaunt hooked black goatee mo gl lid', 'coat #3a2a4a #b8312a', 'slick', 'book #2a6a5a'),
  'Railway Laborer': folk('brown wide broad black bigmo stubble', 'vest #5a6a7a #c8b890', 'straw #c9a870', 'hammer'),
  'Palace Courtier': folk('rosy soft straight white lid', 'uni #2f6a4a #ffd25a', 'wig', 'medal #3f6fa8', { 'Brazil became independen': 'worried', 'The monarchy fell in 188': 'sad' }),
  'Fazenda Worker': folk('deep square broad black jawbeard', 'plain #b8582a #7a5a3a', 'straw #b89858', 'sack', { 'Coffee brought more ensl': 'sad' })
};

// a bead of sweat from a hard ride or the tropics
function sweat(H) { H.B('#9cd8f0', [[72, 34], [75, 40], [72, 43], [69, 40]]); H.D('#ffffff', 71, 39); }

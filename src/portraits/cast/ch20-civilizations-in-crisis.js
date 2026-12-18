// Chapter 20's faces. Framing and emotions come from rig.js, shared clothes and
// hair from cast16.js. moods: how a line starts -> which face (else neutral).
import { BLACK, BROWN, GREY, GINGER, FAIR, GOLD, tunic, wrapRobe, plain, drape, habit, hairCap } from '../cast16.js';
import { folk } from '../townsfolk-late.js';

const SILVER = '#d0ccdc';
const WHITE = ['#6c5c70', '#b8acb8', '#e4dcd8', '#fffaf0'];
const SALT = ['#241c28', '#4a3e4a', '#7a6c74', '#aca0a4'];   // dark going grey
const AUBURN = ['#401814', '#782c1c', '#a84824', '#d87840'];
const RED = ['#6c141c', '#b0282c', '#dc5444'];
const CLOTH = ['#a89ca8', '#e8e0d4', '#fffaf0'];
const WOOD = ['#4c2c18', '#8a5434', '#c08c54'];
const STEEL = ['#4a4660', '#8c88a4', '#e4e0f0'];

// ---------------------------------------------------------------- clothes
// A European coat open over a shirt, with lapels and buttons.
const coat = (t, neck = '#fff8ea', button = GOLD) => B => {
  tunic(B, t);
  B.B(neck, [[34, 66], [44, 63], [56, 66], [50, 80], [46, 92], [41, 80]]);
  B.P(t[0], [[30, 66], [37, 65], [45, 84], [45, 92], [39, 92], [33, 76]]);
  B.P(t[2], [[62, 66], [54, 65], [47, 84], [47, 92], [53, 92], [60, 76]]);
  for (const y of [79, 86]) { B.O(button, 33, y, 1.6); B.O(button, 61, y, 1.6); }
};
// standing collar and a row of buttons
const uniform = (t, collar, braid = GOLD) => B => {
  tunic(B, t);
  B.B(collar, [[33, 64], [45, 70], [58, 64], [59, 71], [45, 77], [32, 71]]);
  B.L(t[0], [[46, 76], [46, 92]]);
  for (const y of [80, 86, 91]) B.O(braid, 49, y, 1.5);
  B.L(braid, [[14, 76], [27, 69]], 4); B.L(braid, [[77, 76], [63, 69]], 4);
};
// a long robe with an open waistcoat over it
const vested = (robe, vest, trim = GOLD) => B => {
  wrapRobe(robe)(B);
  B.B(vest[0], [[14, 92], [20, 73], [33, 66], [38, 80], [36, 92]]);
  B.B(vest[1], [[20, 92], [23, 75], [32, 69], [35, 82], [33, 92]]);
  B.B(vest[0], [[78, 92], [72, 73], [58, 66], [52, 80], [54, 92]]);
  B.B(vest[1], [[72, 92], [69, 75], [60, 69], [55, 82], [57, 92]]);
  B.L(trim, [[33, 67], [38, 80], [36, 92]]); B.L(trim, [[58, 67], [52, 80], [54, 92]]);
};
const sash = (B, col, gold) => { B.L(col, [[18, 80], [44, 90], [74, 82]], 7); if (gold) B.L(gold, [[20, 80], [44, 89], [72, 82]], 1); };
// the patched white smock of the Mahdi's followers
const jibba = (patch, other) => B => {
  tunic(B, ['#a89890', '#e8e0d0', '#fffaf0']);
  B.L(patch, [[33, 66], [45, 71], [57, 66]], 3);
  B.P(patch, [[22, 76], [33, 74], [34, 85], [23, 87]]);
  B.P(other, [[57, 78], [69, 76], [70, 88], [58, 89]]);
  B.P(patch, [[40, 80], [50, 80], [50, 90], [40, 90]]);
};
// a Qing official's robe with the rank badge on the chest
const mandarin = (t, badge, bird) => B => {
  tunic(B, t);
  B.L(GOLD, [[35, 66], [45, 71], [56, 66]], 3);
  B.L(t[0], [[45, 71], [30, 78], [22, 92]], 2);
  B.P(GOLD, [[37, 74], [59, 74], [59, 92], [37, 92]]);
  B.P(badge, [[39, 76], [57, 76], [57, 90], [39, 90]]);
  B.B(bird, [[43, 85], [47, 79], [50, 82], [55, 79], [52, 86], [47, 88]]);
  B.O('#c8262c', 53, 78, 1.6);
};
const beads = (B, col, n = 13, r = 2) => { for (let i = 0; i < n; i++) B.O(col, 28 + i * 34 / (n - 1), 69 + Math.sin(i / (n - 1) * Math.PI) * 15, r); };

// ---------------------------------------------------------------- face marks
const lines = (H, col) => { H.L(col, [[47, 49], [52, 54], [52, 60]]); H.L(col, [[59, 39], [63, 37]]); };
const mole = (H, x, y) => H.D('#3c1824', x, y, 2, 2);
const bags = (H, col) => { H.L(col, [[47, 46], [52, 47], [57, 45]]); H.L(col, [[30, 46], [35, 46]]); };
const scar = (H, x, y) => H.L('#e8a890', [[x, y], [x + 5, y + 7]], 2, 1);
const smudge = (H, x, y) => { H.O('#3c3450', x, y, 2.4, 1.4); H.D('#3c3450', x + 3, y - 2, 2, 1); };

// ---------------------------------------------------------------- hair
// short hair that follows the skull and goes round the back of the ear
const neat = (H, h) => {
  hairCap(H, h, 26);
  H.B(h[1], [[56, 22], [65, 24], [68, 33], [66, 39], [63, 35], [60, 36], [59, 41], [57, 37], [57, 28]]);
  H.B(h[1], [[65, 34], [70, 37], [70, 48], [66, 55], [62, 54], [66, 50], [68, 42]]);
};
// what shows under a hat: the back of the head behind the ear and a wisp at the far temple
const nape = (H, h) => {
  H.B(h[1], [[58, 23], [66, 24], [69, 34], [66, 39], [62, 35], [60, 37], [58, 41], [57, 30]]);
  H.B(h[1], [[65, 36], [70, 38], [69, 48], [65, 52], [66, 45]]);
  H.B(h[1], [[25, 25], [31, 26], [28, 32], [29, 39], [25, 34]]);
};
// a shaved forehead with the queue hanging from the back (bare or under a hat)
const queue = (H, h) => {
  H.L(h[1], [[64, 40], [72, 56], [71, 72], [74, 86]], 7, 4);
  for (const y of [58, 66, 74]) H.L(h[0], [[68, y], [75, y + 2]]);
};

// ---------------------------------------------------------------- headwear
// Each clears the hair above its brim first, so nothing pokes out round it.
const turban = (t, band) => H => {
  H.cut(24);
  H.B(t[0], [[22, 31], [20, 18], [30, 8], [46, 4], [62, 8], [70, 18], [69, 31], [58, 26], [44, 24], [32, 26]]);
  H.B(t[1], [[30, 11], [46, 5], [62, 9], [69, 18], [66, 28], [58, 22], [46, 15]]);
  H.B(t[2], [[48, 7], [60, 9], [66, 15], [58, 13]]);
  H.L(t[0], [[22, 25], [34, 14], [48, 13], [62, 22], [68, 29]]);
  H.L(t[0], [[27, 12], [40, 9], [54, 12], [68, 21]]);
  if (band) H.L(band, [[23, 29], [33, 23], [46, 21], [58, 24], [68, 29]], 2);
};
// the hanging end of a turban
const turbanTail = (H, t) => { H.B(t[0], [[62, 22], [72, 30], [74, 52], [68, 60], [64, 40]]); H.L(t[1], [[68, 30], [70, 50]], 2); };
// the sultan's great turban with a red core, a jewel and an egret plume
const kavuk = H => {
  H.cut(24);
  H.B(CLOTH[0], [[17, 29], [15, 16], [27, 6], [44, 3], [62, 6], [75, 17], [72, 30], [58, 25], [44, 23], [30, 25]]);
  H.B(CLOTH[1], [[24, 9], [44, 4], [63, 8], [73, 18], [70, 26], [58, 17], [44, 13], [22, 20]]);
  H.L(CLOTH[0], [[18, 24], [30, 14], [46, 17], [66, 28]]); H.L(CLOTH[0], [[24, 10], [46, 9], [72, 22]]);
  H.B(RED[1], [[37, 11], [40, 3], [52, 3], [55, 11], [46, 14]]);
  H.L('#fff8ea', [[34, 17], [26, 10], [24, 2]], 4, 1); H.L('#c8b0b4', [[36, 17], [31, 9], [32, 2]], 2, 1);
  H.O(GOLD, 37, 18, 4.5); H.O('#d6432e', 37, 18, 2.4);
};
const fez = (t, tassel = '#22141c') => (H, h) => {
  nape(H, h);
  H.cut(24);
  H.P(t[1], [[26, 27], [31, 5], [60, 4], [67, 28], [54, 24], [40, 23]]);
  H.P(t[2], [[49, 6], [58, 6], [63, 22], [55, 21]]);
  H.P(t[0], [[31, 5], [60, 4], [61, 8], [30, 9]]);
  H.L(tassel, [[46, 5], [62, 6], [69, 14], [69, 28]], 2);
  H.L(tassel, [[69, 24], [70, 33]], 4, 3);
};
const topHat = (c, band) => (H, h) => {
  nape(H, h);
  H.cut(23);
  H.P(c[1], [[27, 25], [25, 3], [67, 2], [65, 25]]);
  H.P(c[2], [[54, 4], [64, 4], [63, 18], [54, 18]]);
  H.P(band, [[26, 16], [66, 15], [65, 22], [27, 23]]);
  H.B(c[0], [[11, 28], [26, 21], [46, 20], [66, 20], [81, 25], [66, 29], [46, 26], [25, 30]]);
};
// a traveller's wide felt hat
const brimHat = (c, band) => (H, h) => {
  nape(H, h);
  H.cut(23);
  H.B(c[1], [[26, 25], [26, 11], [36, 5], [46, 6], [57, 5], [66, 11], [66, 25]]);
  H.L(c[0], [[37, 8], [46, 10], [56, 8]], 2);
  H.P(band, [[26, 18], [66, 17], [66, 23], [26, 24]]);
  H.B(c[1], [[8, 29], [22, 22], [44, 21], [66, 20], [84, 22], [72, 29], [56, 26], [40, 25], [22, 29]]);
  H.L(c[2], [[14, 26], [30, 22], [52, 22], [80, 22]], 2);
};
const pith = (H, h) => {
  nape(H, h);
  H.cut(23);
  H.B('#d8d0b8', [[19, 29], [23, 15], [34, 7], [46, 6], [58, 8], [68, 16], [74, 31], [58, 24], [42, 22], [30, 24]]);
  H.B('#f4f0e0', [[44, 7], [57, 9], [66, 16], [50, 13]]);
  H.L('#a88c5c', [[25, 21], [40, 16], [54, 16], [69, 23]], 3);
  H.L('#8c8470', [[19, 29], [30, 24], [42, 22], [58, 24], [74, 31]], 2);
  H.P(GOLD, [[43, 7], [45, 2], [48, 7]]);
  H.O(GOLD, 37, 14, 3);
};
// Prussian spiked helmet
const spikedHelmet = (H, h) => {
  nape(H, h);
  H.cut(23);
  H.B('#241c2c', [[24, 27], [26, 13], [38, 7], [52, 7], [64, 13], [68, 28], [52, 23], [36, 23]]);
  H.L('#544c68', [[48, 9], [60, 13], [64, 22]], 3);
  H.P(GOLD, [[43, 8], [46, 1], [49, 8]]); H.L(GOLD, [[40, 8], [52, 8]], 2);
  H.B(GOLD, [[34, 14], [39, 12], [42, 16], [38, 22], [34, 19]]);
  H.B('#14101c', [[20, 29], [28, 23], [44, 22], [52, 24], [36, 27], [24, 31]]);
  H.L(GOLD, [[27, 25], [45, 21], [67, 27]], 2);
};
// a soft cloth cap, pulled down to the brows
const lowCap = (t, band) => (H, h) => {
  nape(H, h);
  H.cut(24);
  H.B(t[1], [[24, 28], [24, 17], [34, 9], [48, 8], [62, 12], [68, 20], [67, 29], [54, 24], [38, 24]]);
  H.B(t[2], [[46, 10], [60, 13], [65, 19], [52, 15]]);
  H.L(band || t[0], [[24, 27], [36, 23], [52, 22], [67, 28]], 4);
};
// a small knitted skullcap: the hair still shows round it
const skullcap = (H, t) => {
  H.B(t[1], [[29, 22], [31, 14], [44, 9], [58, 13], [62, 23], [52, 19], [38, 19]]);
  H.L(t[2], [[36, 14], [46, 11], [56, 14]], 2); H.L(t[0], [[29, 21], [45, 17], [62, 22]], 2);
};
// the Qing official's winter hat: turned-up brim, red fringe, a button on top
const qingHat = (brim, button = GOLD) => H => {
  H.cut(23);
  H.B(RED[1], [[28, 20], [32, 10], [45, 7], [58, 10], [63, 20], [46, 17]]);
  for (const x of [32, 38, 52, 58]) H.L(RED[0], [[45, 9], [x, 18]]);
  H.L(GOLD, [[45, 8], [45, 4]], 3); H.O(button, 45, 3.5, 3); H.D('#ffffff', 44, 2);
  H.B(brim[1], [[18, 17], [30, 19], [45, 16], [60, 17], [75, 13], [70, 29], [57, 25], [44, 23], [32, 25], [21, 30]]);
  H.L(brim[2], [[20, 20], [32, 21], [46, 18], [62, 19], [73, 16]], 2);
};
// a soldier's pointed bamboo hat
const bambooHat = (t, knob) => (H, h) => {
  nape(H, h);
  H.cut(24);
  H.P(t[1], [[8, 31], [45, 2], [82, 28], [62, 26], [45, 23], [28, 27]]);
  H.P(t[2], [[45, 3], [80, 27], [54, 22]]);
  for (const x of [20, 34, 57, 70]) H.L(t[0], [[45, 4], [x, 27]]);
  H.L(t[0], [[8, 31], [28, 27], [45, 23], [62, 26], [82, 28]], 2);
  if (knob) { H.O(knob, 45, 4, 4, 3); H.L(knob, [[45, 5], [54, 13], [52, 18]], 4, 1); }
  H.L('#4c3020', [[61, 29], [58, 56], [46, 68]]);
};
// a headcloth falling to the shoulders (veil or keffiyeh)
const veil = (H, t) => {
  H.B(t[1], [[22, 40], [22, 22], [33, 12], [48, 10], [62, 14], [71, 28], [74, 52], [80, 68], [66, 72], [62, 48], [60, 28], [46, 24], [32, 26], [27, 34]]);
  H.L(t[2], [[32, 16], [46, 13], [60, 18], [67, 30]], 3);
  H.L(t[0], [[62, 30], [66, 48], [72, 66]], 2);
  H.L(t[0], [[27, 32], [35, 25], [47, 23], [60, 27]], 2);
};
const headband = (H, col, dark) => { H.L(col, [[25, 30], [34, 23], [47, 21], [59, 23], [67, 29]], 6); H.L(dark, [[26, 33], [35, 26], [47, 24], [59, 26], [66, 31]]); H.L(col, [[65, 28], [76, 36], [75, 46]], 4, 1); H.L(col, [[65, 29], [72, 44]], 3, 1); };

// ---------------------------------------------------------------- things they carry
const book = (B, x, y, col, clasp = GOLD) => {
  B.P(col, [[x, y], [x + 22, y - 3], [x + 24, y + 15], [x + 2, y + 18]]);
  B.P('#fff4e0', [[x + 21, y - 1], [x + 25, y], [x + 26, y + 15], [x + 23, y + 15]]);
  B.L(clasp, [[x + 3, y + 3], [x + 19, y + 1]], 2); B.L(clasp, [[x + 5, y + 14], [x + 21, y + 12]], 2); B.O(clasp, x + 12, y + 8, 3);
};
const paper = (B, x, y, ink = '#6c5c70') => {
  B.P('#f4ead0', [[x, y], [x + 24, y - 4], [x + 27, y + 16], [x + 3, y + 20]]);
  for (const d of [4, 8, 12]) B.L(ink, [[x + 3, y + d], [x + 22, y + d - 3]]);
};
const rolled = (B, x, y, col = '#f4ead0', tie = '#b8312a') => {
  B.L(col, [[x, y + 18], [x + 22, y - 4]], 9); B.L('#c8b080', [[x + 3, y + 19], [x + 25, y - 3]], 2);
  B.L(tie, [[x + 8, y + 3], [x + 17, y + 12]], 4); B.O(tie, x + 16, y + 13, 3);
};
// a sabre: hilt low on one side, blade running down out of the picture
const hilt = (B, x, guard = GOLD) => {
  B.L(STEEL[1], [[x + 6, 77], [x - 2, 92]], 5); B.L(guard, [[x + 8, 72], [x + 13, 60]], 5);
  B.L(guard, [[x - 1, 72], [x + 14, 79]], 4); B.L(guard, [[x + 1, 70], [x + 4, 60], [x + 13, 60]], 2); B.O(guard, x + 13, 59, 3);
};
const musket = (B, x = 72) => {
  B.L(WOOD[1], [[x, 92], [x + 7, 70]], 8); B.L(STEEL[1], [[x + 6, 74], [x + 13, 44]], 4);
  B.L(STEEL[2], [[x + 7, 72], [x + 13, 46]]); B.L(GOLD, [[x + 3, 72], [x + 11, 74]], 3); B.L(STEEL[0], [[x + 2, 76], [x - 2, 80]], 3);
};
const spear = (B, x, tassel) => {
  B.L(WOOD[1], [[x - 4, 92], [x + 6, 26]], 4); B.B(STEEL[1], [[x + 4, 28], [x + 3, 18], [x + 9, 6], [x + 11, 18], [x + 9, 29]]); B.L(STEEL[2], [[x + 9, 8], [x + 7, 27]]);
  if (tassel) { B.L(tassel, [[x + 6, 31], [x + 1, 44]], 5, 1); B.L(tassel, [[x + 7, 31], [x + 12, 42]], 4, 1); }
};
const staff = (B, x, top) => { B.L(WOOD[1], [[x + 4, 92], [x, 52]], 5); B.L(WOOD[2], [[x + 3, 88], [x, 56]]); B.O(top || WOOD[2], x, 50, 4.5); };
const purse = (B, x, y, col = '#8a5a2a') => {
  B.B(col, [[x + 6, y], [x + 16, y], [x + 22, y + 12], [x + 19, y + 20], [x + 3, y + 20], [x, y + 12]]);
  B.L(GOLD, [[x + 5, y + 2], [x + 17, y + 2]], 3); B.O(GOLD, x + 11, y + 12, 4); B.O('#fff2b0', x + 10, y + 11, 1.4);
  B.O(GOLD, x + 23, y + 18, 3);
};
const ring = (B, col, x, y, rx, ry, w = 2) => { for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, b = (i + 1) / 16 * Math.PI * 2; B.L(col, [[x + Math.cos(a) * rx, y + Math.sin(a) * ry], [x + Math.cos(b) * rx, y + Math.sin(b) * ry]], w); } };
const roundFan = (B, col, deco) => { B.L(WOOD[1], [[22, 92], [19, 78]], 3); B.O(GOLD, 17, 68, 13, 14); B.O(col, 17, 68, 11, 12); B.L('#6c4420', [[9, 76], [15, 69], [17, 64], [24, 60]], 2, 1); B.L('#6c4420', [[15, 69], [23, 71]]); for (const [x, y] of [[13, 63], [23, 61], [22, 72], [18, 66]]) { B.O(deco, x, y, 2.4); B.D('#ffd25a', x, y); } };

export default {
  // ------------------------------------------------------------ Istanbul, 1826
  'Sultan Mahmud II': {
    skin: 'light', jaw: 'long', nose: 'hooked', hair: BLACK, beard: 'full', moustache: 'big', thick: true, lidded: true,
    body: B => { vested(['#3c0c18', '#7a1e2a', '#a83440'], ['#14101e', '#2a2a3a'])(B); sash(B, '#c8982c', '#fff2b0'); },
    hat: (H, h) => { nape(H, h); kavuk(H); },
    item: B => hilt(B, 68),
    moods: { 'I will not repeat his mi': 'angry', 'New arms are waiting on ': 'worried', 'Three crates in the barr': 'happy', 'Now for the Janissaries.': 'surprised', 'It is done. The Janissar': 'happy', 'Now I can reform in earn': 'happy', 'Three crates of arms, fr': 'worried', 'Speak to my agent, just ': 'happy', 'The Western powers have ': 'worried' }
  },
  'European Advisor': {
    skin: 'rosy', jaw: 'narrow', nose: 'long', hair: AUBURN, moustache: true, iris: '#2c5080', brow: '#782c1c',
    body: coat(['#141c40', '#2a3a6a', '#44589c']),
    hat: brimHat(['#14101c', '#2a2636', '#4a4458'], '#b0303a'),
    item: B => { B.L('#6c4420', [[6, 90], [22, 74]], 10); B.L(GOLD, [[21, 75], [31, 65]], 7); B.L(GOLD, [[9, 87], [12, 84]], 11); B.O('#9cd8f0', 31, 65, 3); },
    moods: { 'You have the crates. Off': 'happy', 'The sultan hired men lik': 'happy', 'Europe\'s armies have lea': 'worried', 'Later the sultan will wa': 'happy' }
  },
  "Sultan's Agent": {
    skin: 'tan', jaw: 'gaunt', nose: 'straight', hair: BLACK, moustache: true, lidded: true, eyeW: 9, brow: '#140c18',
    body: B => { wrapRobe(['#1c2c20', '#3a4a3a', '#586c54'])(B); sash(B, '#7a2f3a'); },
    hat: (H, h) => { nape(H, h); turban(['#a8946c', '#e8dcc0', '#fff8ea'])(H); scar(H, 55, 48); },
    item: B => rolled(B, 5, 70, '#f4ead0', '#2f6a5a'),
    moods: { 'The sultan has ordered u': 'worried', 'His men must drill in se': 'worried', 'You have it. Go and tell': 'happy', 'The mutiny began when th': 'surprised' }
  },
  'Janissary': {
    skin: 'tan', jaw: 'square', nose: 'broad', hair: BROWN, moustache: 'big', stubble: true, thick: true,
    body: B => { plain(['#701420', '#b0282c', '#dc5444'], GOLD)(B); sash(B, '#2a3a6a', GOLD); },
    back: H => { H.B(CLOTH[0], [[50, 4], [70, 8], [80, 30], [84, 62], [72, 66], [66, 40], [62, 22]]); H.L(CLOTH[1], [[66, 14], [76, 34], [78, 60]], 4); },
    hat: (H, h) => { nape(H, h); H.cut(24); H.P(CLOTH[1], [[28, 24], [31, 4], [44, 1], [60, 4], [66, 25]]); H.L(CLOTH[0], [[34, 6], [36, 21]], 3); H.B(GOLD, [[24, 28], [26, 19], [45, 16], [66, 19], [69, 29], [46, 24]]); H.L('#c8901c', [[26, 26], [45, 21], [67, 26]]); H.P('#c8901c', [[34, 9], [41, 8], [40, 18], [35, 18]]); H.P('#fff2b0', [[36, 10], [39, 10], [39, 16], [36, 16]]); },
    item: B => { B.B('#a8602c', [[2, 70], [34, 70], [31, 84], [24, 91], [12, 91], [5, 84]]); B.L('#f0b060', [[5, 75], [8, 86]], 3); B.L('#6c3418', [[0, 70], [36, 70]], 5); ring(B, '#6c3418', 18, 70, 13, 9); },
    moods: { 'We Janissaries have long': 'angry', 'We toppled Sultan Selim ': 'surprised', 'These kettles are huge. ': 'angry' }
  },
  'Landowner (Ayan)': {
    skin: 'light', jaw: 'wide', nose: 'broad', hair: BROWN, beard: 'full', lidded: true, eyeW: 9, earring: null,
    body: B => { vested(['#323c1c', '#5a6a3a', '#7c8c54'], ['#5c4418', '#8a6a2a'])(B); sash(B, '#7a2f3a', GOLD); },
    hat: (H, h) => { nape(H, h); turban(['#8c6420', '#d8a83c', '#f4d878'], '#7a2f3a')(H); },
    item: B => purse(B, 6, 68),
    moods: { 'I am one of the ayan, th': 'happy', 'A strong sultan is bad f': 'happy' }
  },
  'Religious Scholar': {
    skin: 'brown', jaw: 'gaunt', nose: 'straight', hair: WHITE, beard: 'long', old: true, brow: '#e4dcd8',
    body: drape(['#a89880', '#d8ccb4', '#f4ead8'], ['#2c4438', '#44645c']),
    hat: (H, h) => { nape(H, h); turban(CLOTH)(H); },
    item: B => book(B, 62, 70, '#1c4c3c'),
    moods: { 'The sultan listens polit': 'angry', 'Do you know the words of': 'happy', 'Some want change like Eu': 'worried' }
  },
  'Guild Artisan': {
    skin: 'tan', jaw: 'round', nose: 'long', hair: BLACK, moustache: true, stubble: true, thick: true,
    body: B => { plain(['#4c3828', '#8a6a4a', '#aa8a64'])(B); B.P('#5c3820', [[28, 76], [64, 76], [68, 92], [24, 92]]); B.L('#3c2010', [[30, 76], [34, 66]], 3); B.L('#3c2010', [[62, 76], [58, 66]], 3); },
    hat: lowCap(['#4c141c', '#7a2f3a', '#a04854']),
    item: (B, H) => { B.L(WOOD[1], [[78, 92], [78, 62]], 6); B.P(STEEL[1], [[66, 54], [86, 52], [87, 64], [68, 66]]); B.L(STEEL[2], [[68, 56], [84, 54]], 2); H.L('#7c3c40', [[53, 50], [57, 52]], 2, 1); },
    moods: { 'Goods made in Europe pou': 'worried', 'We artisans of the guild': 'angry', 'Handmade, every piece. N': 'worried' }
  },
  'Christian Merchant': {
    skin: 'light', jaw: 'soft', nose: 'long', hair: BROWN, moustache: true, glasses: '#6c4420', eyeW: 8,
    body: B => { vested(['#14203c', '#2a3a5a', '#44587c'], ['#14101a', '#22202e'], SILVER)(B); sash(B, '#b0282c'); },
    hat: (H, h) => { lowCap(['#14101a', '#2a2636', '#48425c'], '#7a2f3a')(H, h); H.L(h[1], [[60, 30], [64, 44]], 4, 2); },
    item: B => { book(B, 4, 70, '#5a2a1e'); B.L('#e8f0fc', [[24, 88], [34, 68]], 3, 1); },
    moods: { 'And in Greece a revolt b': 'worried', 'Serbia rose up in 1804. ': 'worried' }
  },
  // one name, two old soldiers: a wrapped headcloth and a plain coat suit both
  'Old Soldier': {
    skin: 'tan', jaw: 'long', nose: 'broad', hair: GREY, beard: 'jaw', moustache: 'big', old: true, thick: true,
    body: B => { tunic(B, ['#2c3048', '#4c5474', '#6c7898']); B.L('#c9b48a', [[34, 65], [50, 78], [56, 92]], 4); B.L('#6c4428', [[20, 72], [52, 92]], 5); },
    hat: (H, h) => { nape(H, h); turban(['#8c7c60', '#c9c0a8', '#e8e0c8'])(H); H.L('#8c7c60', [[64, 26], [74, 36]], 4, 1); scar(H, 29, 45); },
    item: B => musket(B, 70),
    moods: { 'I fought the Russians. T': 'sad', 'Before my time, the Aust': 'worried', 'Ideas of nations spread ': 'worried', 'They took Nanjing in 185': 'sad', 'So the scholar-gentry ra': 'sad', 'The Taipings promised la': 'worried' }
  },
  'Officer of the New Army': {
    skin: 'light', jaw: 'narrow', nose: 'straight', hair: BLACK, moustache: true, thick: true,
    body: B => { uniform(['#14204c', '#243c7c', '#3c5cac'], '#b0282c')(B); B.L('#fff4e0', [[22, 73], [58, 92]], 5); },
    hat: (H, h) => { nape(H, h); H.cut(24); H.B(RED[1], [[24, 28], [23, 14], [38, 5], [56, 5], [68, 14], [68, 29], [52, 23], [38, 23]]); H.B(RED[2], [[46, 7], [58, 8], [65, 15], [52, 12]]); H.L('#14204c', [[24, 27], [36, 22], [52, 21], [68, 28]], 5); H.O(GOLD, 40, 18, 3); H.L(GOLD, [[58, 8], [68, 4], [74, 12]], 2); },
    item: B => hilt(B, 8),
    moods: { 'Three crates, and not on': 'happy' }
  },

  // ------------------------------------------------------------ Istanbul, 1908
  'Young Turk Officer': {
    skin: 'tan', jaw: 'square', nose: 'straight', hair: BLACK, moustache: 'big', thick: true,
    body: B => { uniform(['#222c1c', '#3a4a3a', '#586c50'], '#b0282c')(B); B.L('#4c2c18', [[22, 71], [58, 92]], 4); },
    hat: fez(RED),
    item: B => hilt(B, 68),
    moods: { 'We are the Ottoman Socie': 'happy', 'Sultan Abdul Hamid threw': 'angry', 'Our secret press has tra': 'worried', 'The soldiers are with us': 'happy', 'Take this. Then see the ': 'happy', 'The constitution is back': 'happy', 'One thing we will not do': 'worried', 'Before 1908 every plot o': 'sad' }
  },
  'Secret Printer': {
    skin: 'light', jaw: 'round', nose: 'small', hair: BROWN, moustache: true, stubble: true, eyeW: 11,
    body: B => { tunic(B, ['#b8a89c', '#e8e2d0', '#fffaf0']); B.B('#22202e', [[18, 92], [22, 75], [33, 68], [40, 92]]); B.B('#22202e', [[74, 92], [70, 75], [58, 68], [50, 92]]); },
    hat: (H, h) => { fez(['#701420', '#a8342c', '#cc5444'])(H, h); smudge(H, 55, 50); },
    item: B => { paper(B, 4, 72, '#2a1c2a'); paper(B, 7, 68, '#2a1c2a'); B.O('#f2bc90', 30, 87, 4.5); B.O('#3c3450', 31, 86, 2); },
    moods: { 'For the barracks? Here a': 'worried', 'Deliver those first. My ': 'worried', 'Our hidden presses print': 'happy', 'The police would dearly ': 'worried', 'Ink on my hands again. I': 'sad' }
  },
  'Newspaper Editor': {
    skin: 'rosy', jaw: 'soft', nose: 'hooked', hair: SALT, beard: 'goatee', moustache: true, glasses: '#8a6a2a', eyeW: 9,
    body: B => { coat(['#14101a', '#22202e', '#3c3a50'])(B); B.L('#7a2f3a', [[45, 68], [44, 80]], 4, 2); },
    hat: fez(['#5c1420', '#8c242c', '#b04448']),
    item: B => { B.P('#e8e0c8', [[58, 70], [86, 66], [89, 92], [61, 92]]); B.L('#2a1224', [[63, 74], [82, 71]], 3); for (const y of [80, 84, 88]) { B.L('#6c5c70', [[64, y], [72, y - 1]]); B.L('#6c5c70', [[75, y - 1], [85, y - 2]]); } },
    moods: { 'Under Abdul Hamid I coul': 'happy', 'It still stands. For now': 'happy', 'Come back when the offic': 'worried' }
  },
  'Telegraph Clerk': {
    skin: 'tan', jaw: 'narrow', nose: 'small', hair: BLACK, eyeW: 12,
    body: uniform(['#141c3c', '#2a3a6a', '#46589c'], '#d8a83c', SILVER),
    hat: (H, h) => { fez(RED, '#14101a')(H, h); H.L('#c8b080', [[66, 40], [74, 30]], 3); },
    item: B => { B.P(WOOD[1], [[2, 80], [34, 76], [35, 88], [4, 92]]); B.L(GOLD, [[7, 78], [28, 74]], 3); B.O('#22202e', 28, 71, 4, 3); B.O(GOLD, 10, 79, 2.5); B.P('#fff4e0', [[3, 58], [13, 57], [16, 78], [6, 79]]); for (const [x, y, w] of [[7, 61, 2], [8, 65, 4], [9, 69, 2], [10, 73, 4]]) B.D('#2a1224', x, y, w, 2); },
    moods: { 'State post and telegraph': 'happy', 'Dot, dot, dash. Sorry, I': 'surprised' }
  },
  'German Advisor': {
    skin: 'rosy', jaw: 'square', nose: 'long', hair: FAIR, moustache: 'big', iris: '#2c5080', brow: '#a87c38', lidded: true,
    body: B => { uniform(['#1c2c4c', '#3a4a6a', '#586c94'], '#b0282c', SILVER)(B); B.P('#22202e', [[55, 77], [61, 77], [60, 83], [64, 82], [64, 88], [60, 87], [61, 92], [55, 92], [56, 87], [52, 88], [52, 82], [56, 83]]); },
    hat: (H, h) => { spikedHelmet(H, h); scar(H, 54, 49); },
    item: B => { for (const x of [8, 24]) { B.L('#22202e', [[x, 86], [x + 2, 70]], 11, 9); B.L('#6c6880', [[x - 2, 84], [x, 72]], 2); B.O('#9cd8f0', x + 2, 70, 4, 2.5); } B.L(GOLD, [[9, 78], [25, 78]], 4); },
    moods: { 'Abdul Hamid ruled as a d': 'happy', 'Left, right, left. No, y': 'angry' }
  },
  'Schoolteacher': {
    skin: 'light', jaw: 'soft', nose: 'small', hair: BROWN, female: true,
    body: B => { plain(['#341c44', '#5a3a6a', '#7c5890'])(B); B.O(GOLD, 45, 76, 2.5); },
    back: H => { H.B('#c4b490', [[24, 24], [60, 14], [74, 36], [76, 68], [56, 74], [28, 58]]); },
    hat: (H, h) => { hairCap(H, h, 27); veil(H, ['#c4b490', '#e8dcc0', '#fff8ea']); H.L(h[1], [[31, 28], [39, 24], [52, 24]], 4, 2); },
    item: B => { B.P(WOOD[1], [[58, 72], [86, 68], [88, 90], [60, 92]]); B.P('#2c3844', [[61, 75], [83, 71], [85, 87], [63, 89]]); B.L('#e8f0fc', [[66, 80], [70, 77], [73, 80], [78, 76]]); B.L('#e8f0fc', [[66, 85], [80, 83]]); },
    moods: { 'Debated. So far women ha': 'worried', 'The officers have promis': 'happy' }
  },
  'Leader from Damascus': {
    skin: 'brown', jaw: 'long', nose: 'hooked', hair: BLACK, beard: 'full', thick: true,
    body: vested(['#a89c90', '#e8e2d0', '#fffaf0'], ['#3c2c1c', '#5a4630']),
    back: H => { H.B('#c8bcc0', [[24, 22], [62, 14], [76, 40], [80, 72], [58, 70], [26, 44]]); },
    hat: H => { H.cut(23); veil(H, ['#c8bcc0', '#f4f1e8', '#ffffff']); H.L('#1c1424', [[23, 25], [34, 18], [48, 17], [62, 20], [70, 28]], 4); H.L('#1c1424', [[24, 20], [36, 13], [50, 12], [63, 16], [69, 22]], 3); },
    item: B => beads(B, '#c8781c', 15, 2.2),
    moods: { 'We Arabs of Beirut and D': 'happy', 'I am starting to think t': 'worried', 'Most Arabs resented Turk': 'worried' }
  },
  'Weaver': {
    skin: 'brown', jaw: 'gaunt', nose: 'broad', hair: BROWN, beard: 'jaw', old: true,
    body: plain(['#6c5034', '#a8845a', '#c8a478'], '#5a4630'),
    hat: (H, h) => { nape(H, h); H.cut(25); H.B('#e8dcc0', [[25, 28], [25, 18], [34, 10], [50, 9], [63, 14], [66, 28], [46, 23]]); H.L('#a8946c', [[26, 22], [44, 15], [64, 22]]); H.L('#7a2f3a', [[25, 26], [45, 21], [66, 26]], 3); },
    item: B => { B.P('#c8463a', [[56, 74], [86, 66], [89, 84], [59, 92]]); B.L('#f4ead0', [[57, 79], [87, 71]], 3); B.L('#2c6470', [[58, 85], [88, 77]], 3); B.B(WOOD[2], [[4, 80], [18, 74], [32, 72], [20, 80], [10, 85]]); B.L('#c8463a', [[13, 80], [24, 75]], 2); },
    moods: { 'In 1838 a treaty with th': 'angry', 'The reforms were kind to': 'sad' }
  },
  'British Envoy': {
    skin: 'light', jaw: 'long', nose: 'long', hair: GINGER, moustache: true, lidded: true, iris: '#2c5080', brow: '#9c4824',
    body: B => { coat(['#14101a', '#22202e', '#3c3a50'])(B); B.L('#4c4c6c', [[45, 68], [45, 80]], 5, 2); },
    hat: (H, h) => { topHat(['#14101a', '#2a2636', '#4a4458'], '#4c2c48')(H, h); ring(H, GOLD, 52, 41, 7, 6, 1); H.L(GOLD, [[58, 44], [62, 58], [57, 66]]); },
    item: B => { B.P('#f4ead0', [[4, 74], [30, 70], [32, 88], [7, 92]]); B.L('#c8b080', [[4, 74], [18, 82], [30, 70]]); B.O('#b8312a', 18, 82, 4); B.L('#b8312a', [[18, 84], [16, 92]], 3); },
    moods: { 'Britain keeps propping u': 'worried', 'Do you know why things h': 'happy', 'Almost two centuries of ': 'surprised' }
  },
  'Soldier': {
    skin: 'tan', jaw: 'round', nose: 'broad', hair: BROWN, stubble: true, eyeW: 11,
    body: B => { uniform(['#4c4024', '#84703c', '#aa9458'], '#6c5c34', SILVER)(B); B.L('#4c2c18', [[70, 70], [36, 92]], 6); for (const x of [50, 58]) B.P('#3c2010', [[x, 80], [x + 6, 78], [x + 7, 85], [x + 1, 87]]); },
    hat: (H, h) => { nape(H, h); H.cut(24); H.B('#241c24', [[24, 29], [23, 13], [34, 6], [56, 6], [68, 13], [68, 29], [54, 23], [38, 23]]); for (const [x, y] of [[28, 14], [36, 10], [45, 9], [54, 10], [62, 15], [32, 18], [50, 16], [58, 20], [42, 17], [27, 23]]) H.O('#4c4050', x, y, 2.2, 1.6); },
    item: B => musket(B, 8),
    moods: { 'We have read every page.': 'happy' }
  },

  // ------------------------------------------------------------ Cairo, 1882
  'Muhammad Abduh': {
    skin: 'tan', jaw: 'soft', nose: 'straight', hair: SALT, beard: 'full', moustache: true, eyeW: 11,
    body: B => { habit(['#1c1c30', '#3a3a52', '#585874'])(B); B.L('#d8ccc0', [[36, 66], [45, 78], [55, 66]], 4); },
    hat: (H, h) => { nape(H, h); H.cut(24); H.B(RED[1], [[30, 16], [34, 6], [56, 6], [60, 16]]); turban(CLOTH)(H); H.B(RED[1], [[37, 9], [41, 4], [51, 4], [55, 9], [46, 11]]); },
    item: B => book(B, 62, 70, '#6c2038'),
    moods: { 'Welcome to al-Azhar, Cai': 'happy', 'But first see why Egypt ': 'worried', 'Islamic civilization onc': 'happy' }
  },
  'Revivalist Scholar': {
    skin: 'deep', jaw: 'narrow', nose: 'hooked', hair: WHITE, beard: 'long', old: true, thick: true, brow: '#e4dcd8',
    body: B => { habit(['#2c1c14', '#4a3a2a', '#6a5844'])(B); beads(B, '#c89050', 11, 1.8); },
    hat: (H, h) => { nape(H, h); turban(['#144838', '#2f6a5a', '#4c9478'])(H); },
    item: B => staff(B, 76),
    moods: { 'And we must wage holy wa': 'angry' }
  },
  'Soldier of Muhammad Ali': {
    skin: 'brown', jaw: 'wide', nose: 'hooked', hair: GREY, beard: 'full', moustache: 'big', old: true,
    body: B => { uniform(['#a89c90', '#e8e2d0', '#fffaf0'], '#8a2a2a')(B); B.L('#8a2a2a', [[20, 74], [56, 92]], 6); },
    hat: (H, h) => { fez(['#4c1018', '#8a2a2a', '#a84844'])(H, h); scar(H, 30, 26); },
    item: B => musket(B, 70),
    moods: { 'In 1798 Napoleon landed ': 'surprised', 'Then Muhammad Ali took p': 'happy', 'Murad, the Mamluk leader': 'happy', 'Muhammad Ali\'s army took': 'sad' }
  },
  'Cotton Farmer': {
    skin: 'deep', jaw: 'square', nose: 'small', hair: BLACK, moustache: true, stubble: true,
    body: plain(['#44607c', '#6a8aa8', '#94b0c8'], '#44607c'),
    hat: (H, h) => { nape(H, h); H.cut(25); H.B('#c8b490', [[25, 29], [25, 17], [34, 10], [52, 9], [64, 15], [67, 29], [46, 23]]); H.L('#a8946c', [[30, 16], [46, 12], [62, 18]], 2); H.L('#e8dcc0', [[25, 27], [45, 22], [66, 27]], 3); },
    item: B => { B.L('#5c3420', [[20, 92], [16, 66]], 3); B.L('#5c3420', [[18, 78], [6, 68]], 2); B.L('#5c3420', [[17, 74], [28, 66]], 2); for (const [x, y] of [[16, 62], [6, 66], [29, 64], [21, 77]]) { B.O('#3a6a3a', x, y + 4, 4, 2); B.O('#f4f1e8', x - 2, y, 3.6); B.O('#f4f1e8', x + 2, y + 1, 3.6); B.O('#ffffff', x, y - 2, 3); } },
    moods: { 'For the treasurer\'s boat': 'happy', 'Cotton, cotton, cotton. ': 'angry', 'The landlords grow fat a': 'sad', 'If the price of cotton d': 'worried' }
  },
  "Khedive's Treasurer": {
    skin: 'light', jaw: 'wide', nose: 'small', hair: BLACK, moustache: true, glasses: '#c8982c', eyeW: 8, lidded: true,
    body: B => { coat(['#14101a', '#22202e', '#3c3a50'])(B); B.L('#22202e', [[41, 68], [50, 68]], 4); B.L(GOLD, [[62, 82], [70, 88]]); },
    hat: (H, h) => { fez(RED)(H, h); bags(H, '#bc7058'); },
    item: B => { book(B, 4, 70, '#2c4438'); B.L('#e8f0fc', [[24, 90], [36, 70]], 3, 1); },
    moods: { 'Three bales on the boat ': 'worried', 'We owe the financiers of': 'worried', 'You think ruling Egypt i': 'happy', 'Keep the treasury, the a': 'worried', 'Not bad. Go and tell the': 'happy' }
  },
  'Ahmad Arabi': {
    skin: 'brown', jaw: 'wide', nose: 'broad', hair: BLACK, moustache: 'big', thick: true,
    body: B => { uniform(['#141c3c', '#2a3a6a', '#46589c'], '#d8a83c')(B); B.L(GOLD, [[56, 76], [66, 84], [74, 80]], 2); B.O(GOLD, 30, 82, 3.5); },
    hat: fez(['#70101c', '#b8242c', '#e04c44']),
    item: B => hilt(B, 68),
    moods: { 'So you have seen it. Deb': 'worried', 'The khedive tried to sav': 'angry', 'I am Ahmad Arabi, a smal': 'happy', 'The officer corps is run': 'angry', 'South of here lies the S': 'worried' }
  },
  'French Banker': {
    skin: 'rosy', jaw: 'round', nose: 'hooked', hair: BROWN, moustache: 'big', beard: 'goatee', eyeW: 9,
    body: B => { coat(['#32323c', '#50505c', '#74747e'])(B); B.L('#6c2038', [[45, 68], [45, 80]], 5, 2); B.O(GOLD, 45, 73, 1.5); },
    hat: topHat(['#22222a', '#42424c', '#64646e'], '#14101a'),
    item: B => purse(B, 6, 68, '#2c4c3c'),
    moods: { 'We lend because we want ': 'happy' }
  },
  'Canal Pilot': {
    skin: 'brown', jaw: 'long', nose: 'straight', hair: BLACK, beard: 'jaw', thick: true, earring: GOLD,
    body: B => { uniform(['#a89c90', '#f4f1e8', '#ffffff'], '#2a3a6a')(B); },
    hat: (H, h) => { nape(H, h); H.cut(23); H.B('#2a3a6a', [[22, 22], [28, 9], [46, 6], [66, 9], [72, 20], [66, 25], [46, 20], [28, 25]]); H.L('#14204c', [[26, 24], [45, 20], [66, 24]], 6); H.B('#14101a', [[20, 29], [28, 24], [44, 23], [50, 25], [36, 28], [24, 32]]); H.O(GOLD, 40, 19, 3); },
    item: B => { ring(B, WOOD[1], 18, 79, 13, 13, 4); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; B.L(WOOD[2], [[18, 79], [18 + Math.cos(a) * 17, 79 + Math.sin(a) * 17]], 2); } B.O(GOLD, 18, 79, 4); },
    moods: { 'The Suez Canal was finis': 'happy', 'Which thing belongs to w': 'surprised', 'I steer ships between tw': 'happy' }
  },
  'British Consul': {
    skin: 'rosy', jaw: 'gaunt', nose: 'long', hair: FAIR, moustache: 'big', iris: '#2c5080', brow: '#a87c38', lidded: true,
    body: B => { uniform(['#701420', '#b0282c', '#dc5444'], '#d8a83c')(B); B.L('#fff4e0', [[22, 73], [58, 92]], 5); },
    hat: pith,
    item: B => hilt(B, 68),
    moods: {}
  },
  'Boatman': {
    skin: 'deep', jaw: 'round', nose: 'broad', hair: BLACK, moustache: true, beard: 'goatee', earring: GOLD,
    body: B => { plain(['#2c4448', '#4c7478', '#70989c'], '#c9b48a')(B); for (const x of [24, 34, 58, 68]) B.L('#e8dcc0', [[x, 74], [x, 92]], 2); },
    hat: (H, h) => { nape(H, h); H.cut(24); H.B('#8a5a34', [[25, 29], [25, 16], [35, 9], [54, 9], [65, 16], [67, 29], [46, 23]]); H.L('#aa7a4c', [[34, 13], [54, 13]], 3); H.L('#d8a83c', [[24, 27], [36, 22], [52, 21], [67, 27]], 5); },
    item: B => { B.L(WOOD[1], [[60, 92], [80, 54]], 5); B.B(WOOD[2], [[76, 58], [78, 40], [86, 32], [88, 46], [82, 62]]); B.L(WOOD[0], [[80, 56], [84, 40]]); },
    moods: { 'Three bales, bound for E': 'happy' }
  },

  // ------------------------------------------------------------ the Sudan, 1898
  'Khalifa Abdallahi': {
    skin: 'deep', jaw: 'long', nose: 'straight', hair: BLACK, beard: 'full', moustache: true, thick: true, lidded: true,
    body: B => { jibba('#2f6a5a', '#8a2a2a')(B); sash(B, '#144838'); },
    back: H => turbanTail(H, CLOTH),
    hat: (H, h) => { nape(H, h); turban(CLOTH, '#2f6a5a')(H); },
    item: B => { B.L(STEEL[1], [[74, 92], [80, 40]], 7, 4); B.L(STEEL[2], [[76, 76], [80, 42]]); B.L('#6c2c1c', [[73, 92], [74, 80]], 7); B.L(GOLD, [[66, 78], [84, 80]], 4); },
    moods: { 'We have built a strong s': 'worried', 'You understand us now. W': 'happy', 'You have listened well. ': 'happy', 'For nearly ten years our': 'angry' }
  },
  'Boat Builder': {
    skin: 'deep', jaw: 'wide', nose: 'small', hair: SALT, beard: 'jaw', moustache: true,
    body: plain(['#a89c90', '#e8e0d0', '#fffaf0'], '#a88c5c'),
    hat: (H, h) => { nape(H, h); H.B(CLOTH[1], [[25, 28], [27, 16], [37, 9], [52, 9], [63, 15], [67, 28], [54, 22], [38, 22]]); H.L(CLOTH[2], [[36, 13], [46, 10], [57, 14]], 2); H.L(CLOTH[0], [[26, 26], [38, 21], [54, 21], [66, 26]], 2); },
    item: B => { B.L(WOOD[1], [[76, 92], [78, 60]], 6); B.P(WOOD[2], [[64, 52], [86, 50], [88, 66], [66, 68]]); B.L(WOOD[0], [[66, 56], [86, 54]]); },
    moods: { 'Muhammad Ahmad was a boa': 'happy', 'So people took him for t': 'surprised', 'A boat builder\'s son who': 'happy' }
  },
  'Camel Herder': {
    skin: 'deep', jaw: 'gaunt', nose: 'hooked', hair: BLACK, beard: 'goatee', moustache: true, eyeW: 9,
    body: drape(['#8c6c44', '#c9b48a', '#e4d4ac'], ['#5c3420', '#8a5434']),
    back: H => turbanTail(H, ['#a8905c', '#e8dcc0', '#fff8ea']),
    hat: (H, h) => { nape(H, h); turban(['#a8905c', '#d8c498', '#f4e4bc'])(H); },
    item: B => { B.L('#4c2c18', [[62, 66], [72, 72], [84, 66]], 3); B.B('#8a5434', [[68, 70], [78, 70], [87, 80], [84, 91], [64, 91], [61, 80]]); B.L('#c08c54', [[66, 80], [68, 88]], 3); B.L('#4c2c18', [[69, 71], [78, 71]], 4); },
    moods: { 'Then in the 1870s Egypt ': 'angry', 'My camel does not care w': 'happy' }
  },
  'River Farmer': {
    skin: 'deep', jaw: 'round', nose: 'broad', hair: BLACK, eyeW: 11,
    body: plain(['#586c40', '#8a9a6a', '#aab888'], '#e8dcc0'),
    hat: (H, h) => { hairCap(H, h, 27); for (const [x, y] of [[30, 22], [36, 18], [44, 17], [54, 18], [60, 23], [63, 32], [50, 20]]) H.O(h[2], x, y, 1.6); skullcap(H, ['#a89c90', '#f4f1e8', '#ffffff']); },
    item: B => { B.L(WOOD[1], [[74, 92], [80, 48]], 5); B.P(STEEL[1], [[64, 44], [84, 46], [82, 54], [68, 62]]); B.L(STEEL[2], [[66, 46], [82, 48]], 2); },
    moods: { 'They were corrupt, and t': 'angry', 'The river gives, and the': 'sad' }
  },
  'Mahdist Judge': {
    skin: 'brown', jaw: 'soft', nose: 'long', hair: WHITE, beard: 'long', old: true, lidded: true, brow: '#e4dcd8',
    body: B => { jibba('#2f6a5a', '#2a3a6a')(B); B.B('#144838', [[10, 92], [17, 74], [30, 67], [34, 92]]); B.B('#144838', [[80, 92], [75, 74], [62, 67], [58, 92]]); },
    hat: (H, h) => { nape(H, h); turban(['#144838', '#2f6a5a', '#4c9478'], '#f4f1e8')(H); },
    item: B => book(B, 62, 70, '#8a5434'),
    moods: { 'Sharp eyes. Tell the Kha': 'happy' }
  },
  'Mahdist Horseman': {
    skin: 'brown', jaw: 'square', nose: 'straight', hair: BLACK, beard: 'jaw', moustache: true, thick: true,
    body: B => { jibba('#8a2a2a', '#2f6a5a')(B); sash(B, '#b0282c'); },
    back: H => turbanTail(H, RED),
    hat: (H, h) => { nape(H, h); turban(RED)(H); scar(H, 54, 47); },
    item: B => spear(B, 76, '#b0282c'),
    moods: { 'The Mahdi fought like a ': 'happy', 'They say the British bri': 'worried', 'When did it all happen? ': 'surprised', 'My horse is brave. I hav': 'worried' }
  },
  'Sufi Student': {
    skin: 'brown', jaw: 'narrow', nose: 'small', hair: BLACK, eyeW: 12,
    body: B => { habit(['#3c4828', '#6a7a5a', '#8a9a74'])(B); B.P('#c9b48a', [[20, 78], [30, 76], [31, 86], [21, 87]]); beads(B, '#c89050', 17, 1.3); },
    hat: (H, h) => { nape(H, h); H.cut(25); H.B(CLOTH[1], [[26, 28], [26, 17], [36, 9], [52, 9], [63, 15], [66, 28], [46, 22]]); H.L(CLOTH[0], [[28, 22], [45, 16], [64, 22]]); H.L(CLOTH[0], [[34, 13], [46, 10], [58, 14]]); },
    item: B => { B.B(WOOD[2], [[64, 64], [71, 58], [75, 63], [86, 62], [86, 90], [66, 92]]); B.L(WOOD[0], [[64, 64], [66, 92]], 2); for (const y of [70, 75, 80, 85]) B.L('#2a1224', [[69, y], [74, y - 2], [78, y], [83, y - 2]]); },
    moods: { 'People here looked for t': 'happy', 'At one point his success': 'surprised' }
  },
  'Egyptian Prisoner': {
    skin: 'tan', jaw: 'long', nose: 'long', hair: SALT, moustache: true, stubble: true, lidded: true,
    body: B => { plain(['#54545c', '#8a8a94', '#aaaab4'], '#54545c')(B); B.P('#6c6c78', [[20, 80], [32, 78], [33, 90], [21, 91]]); },
    hat: (H, h) => { fez(['#4c181c', '#7c2c2c', '#944844'], '#4c3c3c')(H, h); bags(H, '#aa5e48'); H.L('#4c181c', [[38, 8], [42, 16]], 2); },
    item: B => { paper(B, 58, 72, '#6c5c70'); B.L('#6c4420', [[58, 84], [88, 76]], 3); },
    moods: { 'Most foreigners here wer': 'surprised', 'The Mahdi called us Egyp': 'angry', 'Khartoum was the center ': 'worried' }
  },

  // ------------------------------------------------------------ Canton, 1839
  'Lin Zexu': {
    skin: 'light', jaw: 'round', nose: 'straight', hair: BLACK, beard: 'long', moustache: true, thick: true, eyeW: 9,
    body: B => { mandarin(['#14204c', '#2a3a6a', '#44589c'], '#1c3c50', '#fff8ea')(B); beads(B, '#c8463a', 17, 1.6); },
    back: queue,
    hat: (H, h) => { nape(H, h); qingHat(['#14101a', '#2c2434', '#4c4058'], '#d8303c')(H); },
    item: B => { rolled(B, 3, 70, '#f8dc88', '#b8312a'); },
    moods: { 'I asked the foreign merc': 'angry', 'Good. Every chest will b': 'happy', 'The merchants are furiou': 'angry', 'So that is how the trade': 'sad', 'If it goes badly, I expe': 'worried', 'Edicts against opium go ': 'angry' }
  },
  'Warehouse Guard': {
    skin: 'tan', jaw: 'wide', nose: 'broad', hair: BLACK, stubble: true, thick: true,
    body: B => { plain(['#1c2c4c', '#3a4a6a', '#586c94'], '#14204c')(B); B.O('#f4f1e8', 46, 82, 9); ring(B, '#b0282c', 46, 82, 6, 6, 2); B.L('#b0282c', [[46, 78], [46, 86]], 2); },
    back: queue,
    hat: bambooHat(['#8a6a2c', '#c9a860', '#e8d088']),
    item: B => { ring(B, STEEL[1], 76, 66, 8, 8, 3); for (const [x, y] of [[70, 86], [78, 89], [86, 84]]) { B.L(GOLD, [[76, 73], [x, y]], 3); B.L(GOLD, [[x, y], [x + 4, y - 2]], 3); } },
    moods: { 'By order of Commissioner': 'angry', 'Each chest weighs 133 po': 'surprised', 'When we chased the deale': 'worried' }
  },
  'River Pilot': {
    skin: 'brown', jaw: 'gaunt', nose: 'broad', hair: GREY, moustache: true, beard: 'wisp', old: true,
    body: B => { wrapRobe(['#3c4854', '#5a6a7a', '#7c8c9c'])(B); B.L('#c89050', [[20, 72], [40, 92]], 3); },
    hat: bambooHat(['#a8884c', '#d8c08a', '#f0dcac']),
    item: B => { B.L(WOOD[1], [[58, 62], [80, 92]], 6); B.L(WOOD[2], [[52, 58], [66, 58]], 5); ring(B, '#c89050', 76, 78, 9, 6, 3); ring(B, '#c89050', 76, 82, 9, 6, 3); },
    moods: { 'I have steered every kin': 'happy', 'A sharp watch. Go and te': 'happy', 'European and other forei': 'happy' }
  },
  'Comprador': {
    skin: 'light', jaw: 'soft', nose: 'small', hair: BLACK, moustache: true, lidded: true,
    body: B => { wrapRobe(['#4c3818', '#7a5a2a', '#a48040'])(B); sash(B, '#d8a83c', '#fff2b0'); },
    back: queue,
    hat: (H, h) => { nape(H, h); H.cut(25); H.B('#1c1424', [[26, 28], [27, 16], [36, 9], [54, 9], [63, 16], [65, 28], [46, 23]]); H.L('#44345c', [[45, 9], [34, 21]]); H.L('#44345c', [[45, 9], [57, 21]]); H.O('#c8262c', 45, 8, 4); H.L(GOLD, [[26, 27], [45, 22], [65, 27]], 2); },
    item: B => { B.P(WOOD[1], [[2, 72], [36, 68], [38, 88], [4, 92]]); B.P('#fff4e0', [[5, 75], [33, 72], [35, 85], [7, 89]]); for (let i = 0; i < 5; i++) { B.L(WOOD[0], [[9 + i * 6, 74], [11 + i * 6, 88]]); for (const d of [0, 6, 10]) B.O('#5c1c14', 9.5 + i * 6 + d / 7, 76 + d - i * 0.6, 2.6, 1.8); } },
    moods: { 'We compradors handle the': 'happy', 'Under the late Ming, tra': 'happy' }
  },
  'Tea Merchant': {
    skin: 'tan', jaw: 'round', nose: 'long', hair: BLACK, eyeW: 9, old: true,
    body: wrapRobe(['#144838', '#2f6a5a', '#4c9478']),
    back: queue,
    hat: (H, h) => { nape(H, h); H.cut(25); H.B('#2a1c24', [[25, 29], [26, 17], [36, 11], [54, 11], [64, 17], [66, 29], [46, 23]]); H.L('#4c3c48', [[34, 15], [52, 14]], 3); H.L('#c8262c', [[26, 27], [45, 22], [65, 27]], 3); H.O('#2a1c24', 45, 10, 3); },
    item: B => { B.P('#7c3424', [[58, 72], [86, 68], [88, 90], [60, 92]]); B.L(GOLD, [[59, 74], [85, 70]], 2); B.L(GOLD, [[60, 89], [86, 87]], 2); B.O('#e8f0fc', 73, 80, 7); B.L('#2c6c34', [[70, 83], [73, 77], [77, 78]], 2); },
    moods: { 'Then they found opium, r': 'worried', 'Do you know the words of': 'happy', 'Tea, porcelain, silk. Ho': 'happy' }
  },
  'British Merchant': {
    skin: 'rosy', jaw: 'wide', nose: 'straight', hair: GINGER, moustache: true, beard: 'jaw', iris: '#2c5080', brow: '#9c4824',
    body: B => { coat(['#141c34', '#2a3a5a', '#44587c'])(B); B.P('#c8982c', [[38, 74], [54, 74], [50, 92], [42, 92]]); for (const y of [78, 85]) B.O('#fff2b0', 46, y, 1.3); },
    hat: topHat(['#3c2418', '#5c3c28', '#80583c'], '#22140c'),
    item: B => purse(B, 62, 68, '#6c3c20'),
    moods: { 'About 4,500 chests a yea': 'happy', 'Or it was, until this Co': 'angry' }
  },
  'Tired Official': {
    skin: 'light', jaw: 'long', nose: 'small', hair: BLACK, moustache: true, lidded: true, eyeW: 8,
    body: mandarin(['#341444', '#5a2a6a', '#7c4890'], '#1c2c4c', '#e8c474'),
    back: queue,
    hat: (H, h) => { nape(H, h); qingHat(['#241c30', '#3c3048', '#5c4c68'], '#48b8b0')(H); bags(H, '#9c5c78'); },
    item: B => roundFan(B, '#f4f1e8', '#2f5fa8'),
    moods: { 'By last year about one p': 'worried', 'I should be at my desk r': 'surprised', 'Opium dens have spread t': 'worried' }
  },
  'Exam Candidate': {
    skin: 'light', jaw: 'narrow', nose: 'straight', hair: BLACK, eyeW: 12,
    body: wrapRobe(['#44507c', '#6a7a9a', '#94a4c0']),
    back: queue,
    hat: (H, h) => { nape(H, h); H.cut(25); H.B('#22202e', [[27, 28], [28, 16], [38, 9], [52, 9], [62, 16], [64, 28], [46, 23]]); H.L('#44405c', [[36, 13], [52, 13]], 3); H.O('#c8262c', 45, 8, 3); H.L(h[1], [[60, 28], [61, 36]], 3, 1); },
    item: B => { B.L(WOOD[2], [[68, 92], [80, 56]], 4); B.L(GOLD, [[78, 62], [80, 56]], 5); B.L('#14101a', [[80, 57], [84, 44]], 7, 1); paper(B, 4, 74); },
    moods: { 'The exams are rotten wit': 'angry', 'One merchant\'s son won h': 'sad' }
  },
  'War Junk Captain': {
    skin: 'tan', jaw: 'square', nose: 'hooked', hair: SALT, moustache: 'big', thick: true,
    body: B => { plain(['#1c2c4c', '#3a4a6a', '#586c94'], '#b0282c')(B); B.L('#6c4428', [[18, 74], [56, 92]], 6); B.O(GOLD, 36, 83, 3.5); },
    back: queue,
    hat: (H, h) => { nape(H, h); qingHat(['#1c1c26', '#3a3a46', '#5c5c6c'], '#e4e0f0')(H); scar(H, 55, 44); },
    item: B => { B.B(STEEL[1], [[70, 76], [74, 50], [86, 30], [84, 56], [79, 78]]); B.L(STEEL[2], [[74, 70], [78, 50], [85, 34]]); B.L(GOLD, [[68, 76], [83, 80]], 4); B.L('#6c2c1c', [[75, 80], [72, 92]], 5); },
    moods: { 'My war junk is old. The ': 'sad', 'We treat these Europeans': 'worried', 'England has 7 million pe': 'worried' }
  },
  "Lin's Guard": {
    skin: 'light', jaw: 'round', nose: 'broad', hair: BLACK, moustache: true, beard: 'goatee', eyeW: 9,
    body: B => { plain(['#701420', '#a8342c', '#d0504c'], '#14204c')(B); B.L('#14204c', [[30, 68], [34, 92]], 4); B.L('#14204c', [[62, 68], [58, 92]], 4); for (const y of [78, 85]) B.L(GOLD, [[34, y], [58, y]], 2); },
    back: queue,
    hat: bambooHat(['#3c2418', '#6c4428', '#946c40'], '#d8303c'),
    item: B => spear(B, 76, '#d8303c'),
    moods: { 'Three chests, ready to b': 'happy' }
  },

  // ------------------------------------------------------------ Beijing, 1900
  'Reform Official': {
    skin: 'light', jaw: 'narrow', nose: 'long', hair: BLACK, moustache: true, glasses: '#6c4420', eyeW: 9,
    body: wrapRobe(['#1c2c4c', '#3a4a6a', '#586c94']),
    back: queue,
    hat: (H, h) => { nape(H, h); H.cut(25); H.B('#22202e', [[26, 28], [28, 16], [38, 10], [52, 10], [62, 15], [65, 28], [46, 23]]); H.L('#44405c', [[34, 15], [52, 13]], 3); H.L('#14101a', [[26, 27], [45, 22], [65, 27]], 4); H.O('#48b8b0', 43, 21, 2); },
    item: B => rolled(B, 4, 70),
    moods: { 'Quietly, please. In 1898': 'worried', 'My friends were executed': 'worried', 'Hear three voices of thi': 'happy', 'You know the names that ': 'sad', 'Your rift is in the impe': 'happy', 'You have heard them. Now': 'happy', 'The court resists every ': 'sad' }
  },
  'Boxer': {
    skin: 'tan', jaw: 'square', nose: 'small', hair: BLACK, thick: true, eyeW: 11,
    body: B => { plain(['#701420', '#b0282c', '#dc5444'], GOLD)(B); sash(B, '#d8a83c', '#fff2b0'); B.P('#f8dc88', [[53, 70], [63, 71], [61, 80], [52, 79]]); B.L('#b0282c', [[55, 73], [60, 74]]); B.L('#b0282c', [[55, 76], [59, 77]]); },
    back: queue,
    hat: (H, h) => { nape(H, h); H.cut(23); H.B(RED[1], [[24, 30], [24, 17], [35, 10], [52, 9], [64, 15], [68, 30], [55, 24], [44, 22], [32, 24]]); H.L(RED[2], [[32, 16], [48, 11], [62, 18]], 3); H.L(RED[0], [[25, 27], [45, 17], [66, 25]]); H.O(RED[1], 67, 28, 5, 4); H.L(RED[1], [[68, 28], [78, 32], [80, 44]], 5, 1); H.L(RED[1], [[68, 30], [74, 42]], 4, 1); },
    item: B => { B.B(STEEL[1], [[6, 74], [4, 52], [10, 34], [18, 46], [15, 74]]); B.L(STEEL[2], [[8, 68], [7, 52], [11, 40]], 2); B.L(GOLD, [[2, 75], [20, 75]], 4); B.L('#6c2c1c', [[11, 78], [12, 92]], 5); B.L('#d8303c', [[12, 90], [22, 84]], 4, 1); },
    moods: { 'We will drive every fore': 'angry', 'There are people in the ': 'worried', 'Out with the foreigners!': 'surprised' }
  },
  'Student': {
    skin: 'light', jaw: 'soft', nose: 'straight', hair: BLACK, eyeW: 11,
    body: B => { uniform(['#14141c', '#22262e', '#3c4450'], '#fff4e0', SILVER)(B); },
    hat: (H, h) => { hairCap(H, h, 26); H.B(h[1], [[56, 22], [65, 24], [68, 33], [66, 39], [63, 35], [59, 36], [57, 28]]); for (const [a, b] of [[[34, 18], [30, 10]], [[42, 16], [41, 7]], [[50, 16], [53, 8]], [[57, 19], [64, 12]]]) H.L(h[1], [a, b], 6, 1); H.L(h[1], [[36, 20], [31, 28]], 4, 1); H.L(h[2], [[40, 17], [54, 18]], 2); },
    item: B => book(B, 62, 70, '#2a5a8c', '#f4f1e8'),
    moods: { 'See? No queue. The Manch': 'happy', 'We listen to men like Su': 'happy', 'Secret societies like th': 'worried' }
  },
  'Old Examiner': {
    skin: 'rosy', jaw: 'gaunt', nose: 'hooked', hair: WHITE, beard: 'long', moustache: true, old: true, glasses: '#8a6a2a', eyeW: 8, brow: '#e4dcd8',
    body: mandarin(['#5c1420', '#8c2430', '#b04448'], '#14204c', '#fff8ea'),
    back: queue,
    hat: (H, h) => { nape(H, h); qingHat(['#14101a', '#2c2434', '#4c4058'], '#3c7cc4')(H); },
    item: B => { rolled(B, 2, 68); rolled(B, 8, 72, '#f4ead0', '#2a3a6a'); },
    moods: { 'A test? At last, someone': 'happy', 'No cheat sheets. I have ': 'angry', 'Passed, and honestly too': 'happy', 'The Manchus kept the exa': 'worried' }
  },
  'Empress Dowager Cixi': {
    skin: 'light', jaw: 'soft', nose: 'straight', hair: BLACK, female: true, lidded: true, old: false, earring: '#fff8ea', iris: '#1c1020',
    body: B => { vested(['#a87820', '#e8b84a', '#f8dc88'], ['#7c1c1c', '#b8312a'])(B); B.L('#2f6a5a', [[33, 66], [45, 74], [58, 66]], 5); beads(B, '#fff8ea', 19, 1.7); },
    back: (H, h) => { H.B(h[1], [[52, 26], [68, 30], [70, 50], [62, 60], [58, 44]]); },
    hat: (H, h) => {
      hairCap(H, h, 27);
      H.L(h[2], [[45, 15], [44, 24]]);
      H.B('#14101c', [[9, 17], [16, 7], [34, 11], [46, 13], [58, 10], [76, 4], [84, 14], [74, 22], [58, 20], [45, 22], [30, 21], [16, 24]]);
      H.L('#383050', [[14, 12], [32, 15], [46, 17], [60, 14], [78, 9]], 2);
      for (const [x, y, c, r] of [[45, 12, '#d8303c', 7], [20, 14, '#f2a0b4', 5], [70, 11, '#f2a0b4', 5]]) { H.O(c, x, y, r, r - 1); H.O('#fff0f0', x + 1, y - 1, r * 0.45); H.O(GOLD, x, y, 1.6); }
      for (const x of [31, 59]) { H.O('#fff8ea', x, 17, 2.2); H.O('#48b8b0', x + (x < 45 ? -5 : 5), 16, 2); }
      H.L(GOLD, [[12, 20], [9, 34]]); H.L(GOLD, [[80, 16], [82, 36]]);
      for (const [x, y] of [[9, 35], [9, 40], [82, 37], [82, 42]]) H.O('#c8262c', x, y, 2);
    },
    item: B => { roundFan(B, '#f8ecd0', '#d8607c'); B.L(GOLD, [[22, 86], [30, 82], [36, 74]], 3, 1); },
    moods: { 'Money was raised for mod': 'angry', 'It does not sail. That i': 'happy' }
  },
  'Flood Refugee': {
    skin: 'brown', jaw: 'narrow', nose: 'small', hair: BLACK, female: true, eyeW: 10,
    body: B => { wrapRobe(['#4c4038', '#7a6a5a', '#9c8c78'])(B); B.P('#54607c', [[58, 76], [70, 75], [71, 86], [59, 87]]); B.L('#4c3020', [[62, 68], [30, 92]], 5); },
    back: (H, h) => { H.O(h[1], 66, 50, 9, 9); H.L(h[1], [[60, 40], [68, 48]], 8); },
    hat: (H, h) => { nape(H, h); H.cut(24); H.B('#b8a070', [[10, 30], [18, 22], [32, 10], [45, 6], [60, 10], [74, 22], [82, 29], [64, 27], [45, 23], [28, 27]]); H.B('#d8c494', [[45, 7], [59, 11], [72, 22], [52, 15]]); for (const x of [22, 34, 58, 70]) H.L('#8a7444', [[45, 8], [x, 26]]); H.L('#8a7444', [[11, 30], [28, 27], [45, 23], [64, 27], [81, 29]], 2); H.P('#3d3462', [[74, 29], [79, 23], [83, 31]]); H.L('#8a7444', [[73, 29], [78, 23]]); H.L(h[1], [[31, 27], [26, 36], [28, 48]], 3, 1); H.L('#c8b490', [[56, 14], [63, 20]], 3); },
    item: B => { B.L(WOOD[1], [[4, 62], [34, 90]], 4); B.B('#54607c', [[2, 56], [14, 50], [26, 58], [22, 74], [8, 74]]); B.L('#8490ac', [[6, 58], [14, 66], [22, 60]], 2); B.L('#c9b48a', [[10, 56], [20, 72]], 3); B.B('#8490ac', [[11, 52], [8, 42], [15, 47], [21, 41], [19, 52]]); B.O('#3c4460', 15, 51, 3); },
    moods: { 'I am from Shandong. Nobo': 'sad', 'Now the roads are full o': 'worried', 'Bandits everywhere. The ': 'worried' }
  },
  'Foreign Ambassador': {
    skin: 'rosy', jaw: 'long', nose: 'long', hair: SALT, beard: 'full', moustache: true, lidded: true, iris: '#2c5080',
    body: B => { coat(['#14101a', '#22202e', '#3c3a50'])(B); B.L('#b0282c', [[20, 71], [56, 92]], 9); B.L('#fff4e0', [[22, 71], [58, 92]], 2); B.O(GOLD, 66, 80, 4.5); B.O('#b0282c', 66, 80, 2); },
    hat: topHat(['#14101a', '#2a2636', '#4a4458'], '#b0282c'),
    item: B => { paper(B, 3, 72, '#6c5c70'); B.O('#b8312a', 24, 87, 4.5); B.L('#2a3a6a', [[22, 88], [18, 92]], 3); },
    moods: { 'China was forced to acce': 'angry', 'Britain, France, Germany': 'worried', 'Do you know why things f': 'surprised' }
  },
  'Provincial Governor': {
    skin: 'tan', jaw: 'wide', nose: 'straight', hair: GREY, moustache: 'big', beard: 'goatee', old: true, thick: true,
    body: B => { mandarin(['#123c3c', '#2a5a5a', '#447c78'], '#14204c', '#e8c474')(B); beads(B, '#c89050', 15, 2); },
    back: queue,
    hat: (H, h) => { nape(H, h); qingHat(['#14101a', '#2c2434', '#4c4058'], '#e86c5c')(H); },
    item: B => { B.P('#d8ecf4', [[2, 68], [34, 64], [37, 90], [5, 92]]); B.P('#22304a', [[7, 76], [22, 74], [22, 70], [27, 69], [28, 82], [8, 84]]); B.P('#22304a', [[10, 70], [13, 70], [13, 76], [10, 76]]); for (const x of [11, 18, 25]) B.O('#6c2c1c', x, 84, 3); B.L('#22304a', [[5, 88], [35, 85]], 2); },
    moods: { 'We provincial leaders be': 'happy', 'Even so, in 1894 and 189': 'sad' }
  },

  // townsfolk
  'Palace Clerk': folk('tan narrow hooked black mo', 'uni #2a3a6a #ffd25a', 'fez #b8303c', 'scroll', { 'Rival ministers, scholar': 'worried' }),
  'Coppersmith': folk('tan wide broad dark bigmo stubble', 'apron #8a6a4a #5a3a22', 'cap #7a2f3a #c9a860', 'pot #c8743c'),
  'Greek Merchant': folk('light round long dark bigmo', 'vest #22202e #2a3a5a', 'cap #22202e #b8312a', 'ledger #7a2a2a'),
  'Provincial Landlord': folk('tan soft broad brown full mo lid', 'vest #8a6a2a #5a6a3a', 'turban #e8b84a #5a6a3a', 'purse', { 'Much of the tax we gathe': 'worried', 'The peasants pay in full': 'happy' }),
  'Mosque Scholar': folk('tan long straight white long mo old', 'robe #e8e2d0 #5a7a5a', 'turban #f4f1e8 #b8b0a0', 'book #2f5a3a', { 'Some of my colleagues fe': 'worried' }),
  'Janissary Elder': folk('tan square hooked grey bigmo old thick', 'uni #b8303c #ffd25a', 'bork #f0ece0 #d8a838', 'musket'),
  'New Recruit': folk('tan round small black stubble wide', 'uni #5a4a3a #c9c0a8', 'turban #c9c0a8 #7a6a52', 'staff', { 'Russia and Austria have ': 'sad' }),
  'German Engineer': folk('rosy square straight fair bigmo', 'uni #3a4a6a #b8312a', 'helmet', 'spanner', { 'European money built muc': 'worried' }),
  'Typesetter': folk('tan gaunt long black mo gl', 'vest #2a2632 #e8e2d0', 'fez #a8242c', 'paper'),
  'Law Clerk': folk('tan soft small brown wide', 'coat #2a3a6a #2f7a5a', 'fez #8a2030', 'book #7a2a2a'),
  'Girls\' School Teacher': folk('tan narrow straight dark f gl', 'plain #5a3a6a #e8dcc0', 'scarf+long #e8dcc0 #5a3a6a', 'book #2f6a5a', { 'Reformers argue that a n': 'worried' }),
  'Assistant Editor': folk('light long straight brown jawbeard mo', 'coat #2a2632 #b8312a', 'fez #b8403c', 'paper'),
  'Young Officer': folk('tan square straight black mo thick', 'uni #3a4a3a #ffd25a', 'fez #9c2430', 'sword', { 'We lost more wars in the': 'sad', 'We cannot bring ourselve': 'worried' }),
  'Old Imam': folk('tan gaunt hooked grey full mo old lid', 'robe #d8ccb0 #3f5a4a', 'turban #efe9da #2f6a5a', 'beads #5a3a22'),
  'Desert Guide': folk('deep long hooked black jawbeard', 'drape #c9b48a #7a5a3a', 'scarf+bare #e8dcc0 #3f5aa8', 'staff', { 'In 1798 the French crush': 'angry' }),
  'Al-Azhar Scholar': folk('brown soft straight white long mo old gl', 'robe #4a3a2a #c9a860', 'turban #2f6a5a #f4f1e8', 'scroll #2f6a5a'),
  'Cotton Dealer': folk('light wide broad brown bigmo lid', 'coat #3a3a3a #7a2f3a', 'fez #7a1c28', 'purse', { 'Cotton made landlords ri': 'happy', 'Egypt sells one great cr': 'happy' }),
  'Cloth Seller': folk('tan round hooked dark full mo', 'bands #a8845a #2f5fa8', 'skull #e8dcc0 #7a5a3a', 'cloth #2f8a7a'),
  'Peasant Farmer': folk('brown square broad black bigmo stubble', 'round #6a8aa8 #e8dcc0', 'skull #c8a070 #7a5a3a', 'plant #fffaf0', { 'Muhammad Ali taxed us ha': 'worried' }),
  'Army Veteran': folk('brown gaunt broad grey jawbeard mo old', 'uni #d8d0c0 #8a2a2a', 'fez #8a2a2a', 'medal', { 'Colonel Arabi rose in 18': 'angry' }),
  'Palace Treasurer': folk('tan wide long salt goatee mo lid', 'coat #2a2632 #e8b84a', 'fez #c0343c', 'keys', { 'The Suez Canal opened in': 'sad', 'Lenders now check our ac': 'worried' }),
  'Herdsman': folk('deep wide broad black full mo', 'plain #a8905c #5a4630', 'turban #d8c8a0 #7a5a3a', 'crook', { 'Egyptian officials took ': 'worried' }),
  'Sufi Disciple': folk('brown narrow small black goatee wide', 'habit #6a7a5a', 'skull #f4f1e8 #6a7a5a', 'beads #8a5a32'),
  'Mounted Fighter': folk('deep square straight black full mo thick', 'drape #efe9da #c8262c', 'turban #c8262c #f4f1e8', 'spear', { 'In 1883 we beat an army ': 'happy' }),
  'Religious Judge': folk('deep long long white long mo old', 'vest #2f6a5a #efe9da', 'turban #2f6a5a #e8c474', 'book #7a2a2a'),
  'Sudanese Widow': folk('brown soft small black f', 'drape #a8845a #7a3a2a', 'scarf+long #6a4a7a #e8dcc0', 'cloth #c8b890', { 'War took many men from t': 'worried' }),
  'River Boatman': folk('deep round broad black jawbeard stubble', 'vest #e8dcc0 #c8c0a8', 'skull #f4f1e8 #2f5fa8', 'oar'),
  'Quran Teacher': folk('tan long straight grey full mo gl', 'robe #3f6a7a #e8dcc0', 'turban #f4f1e8 #3f6a7a', 'slate'),
  'Young Spearman': folk('brown narrow broad black wide', 'plain #5a4a3a #c9c0a8', 'band+coils #c8262c', 'spear'),
  'Traveling Trader': folk('tan long hooked auburn bigmo ear', 'drape #3f5a7a #e8b84a', 'cap #7a2f3a #e8b84a', 'sack'),
  'Grain Keeper': folk('deep soft small salt goatee old', 'bands #8a9a6a #e8dcc0', 'skull #f4f1e8 #c8262c', 'sheaf'),
  'Treasury Scribe': folk('tan round straight brown gl lid', 'uni #34507a #c9ccd6', 'fez #a82c34', 'pen', { 'Every new state needs re': 'sad' }),
  'Displaced Mother': folk('light gaunt small black f', 'drape #7a6a5a #5a5046', 'straw+long #b8a070', 'sack', { 'In North Africa the Fren': 'happy' }),
  'Canton Official': folk('light wide straight dark bigmo lid', 'vest #5a2a6a #3a2a4a', 'qing #2c2434 #e8403c', 'fan #e8dcc0', { 'The emperor sent Commiss': 'angry', 'The war that followed sh': 'worried' }),
  'Failed Candidate': folk('light gaunt long black stubble wide', 'robe #6a7a9a #d8d0c0', 'skull #22202e #6a7a9a', 'brush', { 'Rich families now buy de': 'happy' }),
  'Junk Captain': folk('tan square broad black bigmo thick', 'wrap #3a4a6a #c8b890', 'qing #3a3a46 #e8c450', 'sword', { 'After the war of 1839 to': 'worried' }),
  'Village Woman': folk('brown round small black f', 'wrap #6a8aa8 #e8dcc0', 'scarf #e8dcc0 #8a6a4a', 'plant #fffaf0'),
  'British Trader': folk('rosy long hooked ginger bigmo', 'coat #2a3a5a #c9a860', 'top #2a2a3a #8a8a94', 'purse'),
  'Chinese Go-Between': folk('light soft broad black goatee mo', 'vest #7a5a2a #2a3a5a', 'skull #22202e #c8262c', 'ledger #7a2a2a'),
  'Foreign Envoy': folk('rosy square straight brown full mo', 'uni #2a2832 #ffd25a', 'bicorn #22202e #ffd25a', 'scroll'),
  'Reformer': folk('light narrow straight black gl thick', 'wrap #3a4a6a #e8e0d0', 'skull #22202e #e8c450', 'scroll #3f6fa8'),
  'Senior Examiner': folk('light long long white long mo old lid', 'robe #8c2028 #ffd25a', 'qing #241c2c #3f6fc8', 'scroll'),
  'Returned Student': folk('light soft small black gl wide', 'uni #2c3040 #c9ccd6', 'part', 'book #7a5a2a')
};

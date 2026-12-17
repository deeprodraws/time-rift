// Chapter 13's faces (Atlantic Africa: the courts of Kongo and Benin, Kumasi of the
// Asante, the El Mina fort on the Gold Coast and the free kingdom of Palmares).
// Framing and emotions come from rig.js, shared clothes and hair from cast16.js.
// moods: how a line starts -> which face (else neutral).
import { tonsure, topknot, sleek, short, shaggy, bun, cap } from '../cast16.js';
import { BLACK, BROWN, GREY, GINGER, FAIR, GOLD, tunic, wrapRobe, plain, drape, doublet, armour, habit, hairCap } from '../cast16.js';
import { folk } from '../townsfolk-late.js';

const WHITE = ['#6c5c70', '#b8acb8', '#e4dcd8', '#fffaf0'];
const SALT = ['#241c28', '#4a3e4a', '#7a6c74', '#aca0a4'];   // dark going grey
const WOOD = ['#4c2c18', '#8a5434', '#c08c54'];
const STEEL = ['#4a4660', '#8c88a4', '#e4e0f0'];
const PAPER = ['#c8b080', '#f4ead0', '#fffaf0'];
const BRASS = ['#8c5c24', '#d89c3c', '#f8d478'];
const INKLINE = '#6c5c70';

// cloth ramps [shadow, main, light]
const LINEN = ['#b8a8a8', '#f1ece0', '#fffaf0'];
const RED = ['#801c24', '#b8312a', '#d85040'];
const TEAL = ['#1c4c44', '#2f7d6d', '#48a48c'];
const BLUE = ['#28486c', '#3f6fa8', '#6090c8'];
const NAVY = ['#141c3c', '#1f3f6f', '#345c94'];
const PURPLE = ['#54245c', '#8e3fa8', '#ac60c4'];
const PLUM = ['#342044', '#5a3a6a', '#7a5890'];
const MAROON = ['#4c1420', '#7a1f2b', '#9c3840'];
const OCHRE = ['#a84c14', '#e8802e', '#f8ac54'];
const RUST = ['#70341c', '#b5652b', '#d0884c'];
const YELLOW = ['#b08418', '#f4d03f', '#fff0a0'];
const GREEN = ['#3c5424', '#6a8a3a', '#8cac54'];
const LEATHER = ['#382014', '#5a3a22', '#7c5434'];
const BLACKCLOTH = ['#100c18', '#24202c', '#423c50'];

// ---------------------------------------------------------------- clothes
// a long robe with a plain round neck and a trimmed front
const gown = (t, trim = GOLD) => B => {
  tunic(B, t);
  B.L(trim, [[34, 65], [45, 72], [56, 65]], 4);
  B.L(trim, [[45, 73], [45, 92]], 3);
};
// bands of woven pattern on the upper sleeves (the honorific tiraz)
const tiraz = (B, col = GOLD) => { B.L(col, [[13, 80], [27, 74]], 4); B.L(col, [[78, 80], [64, 74]], 4); };
const beads = (B, cols, r = 2.4, drop = 14) => { for (let i = 0; i < 11; i++) B.O(cols[i % cols.length], 30 + i * 3.1, 69 + Math.sin(i / 10 * Math.PI) * drop, r); };
// a shawl or mantle laid over one shoulder
const shawl = (B, t) => { B.B(t[0], [[10, 92], [15, 74], [32, 66], [40, 70], [34, 92]]); B.B(t[1], [[16, 92], [20, 74], [32, 68], [36, 72], [29, 92]]); B.L(t[2], [[22, 76], [30, 70]], 2); };

// ---------------------------------------------------------------- face marks
const bags = (H, col) => { H.L(col, [[47, 46], [52, 47], [57, 45]]); H.L(col, [[30, 46], [35, 46]]); };
const tilak = (H, col = '#c8262c') => H.L(col, [[43, 25], [43, 31]], 3);
const inkSmudge = H => { H.L('#48405c', [[52, 51], [58, 47]], 3, 1); };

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
// close tight curls: a rounded head of hair with a bumpy edge
const coils = (H, h) => {
  neat(H, h);
  for (const [x, y] of [[25, 27], [27, 21], [31, 17], [36, 14], [42, 12], [48, 12], [54, 14], [59, 17], [64, 21], [67, 27], [68, 33]]) H.O(h[1], x, y, 3.6);
  for (const [x, y] of [[33, 18], [40, 15], [47, 17], [55, 19], [37, 21], [61, 25]]) H.D(h[2], x, y, 2, 1);
};
// a woman's long hair hanging behind
const fall = (H, h) => H.B(h[1], [[24, 24], [44, 9], [66, 15], [75, 34], [76, 62], [66, 72], [58, 54], [28, 54]]);
const fringe = (H, h) => {
  H.B(h[1], [[58, 24], [65, 26], [69, 33], [69, 43], [66, 46], [65, 39], [61, 36], [58, 30]]);
  H.onFace(h[1], [[0, 26], [30, 28], [27, 34], [29, 40], [25, 43], [0, 44]]);
};

// ---------------------------------------------------------------- headwear
// Each is made wide enough for the whole head, pulled down, and clears the hair above its brim.
// (sits a little higher than rig's default, so a raised eyebrow still shows under the brim)
const hat = draw => (H0, h) => { const H = H0.fit(1.14, 1.5); H.cut(23); draw(H, h); };
const under = fn => (H, h) => { nape(H, h); fn(H, h); };
// a round sewn cap with a worked band
const roundCap = (c, band, stitch) => hat(H => {
  H.B(c[1], [[25, 27], [26, 15], [34, 8], [45, 6], [57, 8], [64, 15], [66, 27], [46, 23]]);
  H.B(c[2], [[47, 9], [56, 10], [62, 17], [52, 14]]);
  H.L(band, [[25, 24], [36, 20], [52, 20], [66, 25]], 5);
  if (stitch) for (const x of [31, 38, 46, 54, 61]) H.D(stitch, x, x < 34 || x > 58 ? 22 : 19, 2, 2);
});
// a turban: cloth wound round the whole head
const turban = (t, stripe) => hat(H => {
  H.B(t[0], [[21, 30], [19, 17], [29, 7], [46, 3], [63, 7], [72, 18], [69, 31], [58, 26], [44, 24], [30, 26]]);
  H.B(t[1], [[29, 10], [46, 4], [62, 8], [70, 18], [66, 27], [58, 21], [46, 14]]);
  H.B(t[2], [[48, 6], [60, 8], [67, 15], [58, 12]]);
  H.L(t[0], [[22, 24], [34, 13], [48, 12], [62, 21], [68, 28]]);
  H.L(t[0], [[27, 11], [40, 8], [54, 11], [69, 21]]);
  if (stripe) H.L(stripe, [[23, 28], [33, 22], [46, 20], [58, 23], [68, 28]], 2);
});
// a low, wide turban wound flat
const flatTurban = (t, stripe) => hat(H => {
  H.B(t[1], [[17, 26], [19, 15], [30, 9], [46, 7], [62, 9], [72, 16], [73, 27], [58, 25], [44, 24], [28, 25]]);
  H.B(t[2], [[40, 9], [58, 10], [68, 16], [52, 13]]);
  H.L(t[0], [[19, 22], [34, 16], [52, 15], [71, 22]], 2);
  H.L(t[0], [[22, 15], [40, 10], [60, 13]]);
  if (stripe) H.L(stripe, [[19, 25], [32, 21], [46, 19], [60, 21], [72, 25]], 3);
});
// the loose end of a turban hanging behind the ear
const tail = (H, t) => { H.B(t[0], [[68, 20], [75, 30], [77, 46], [71, 50], [69, 38]]); H.L(t[1], [[72, 30], [74, 45]], 2); };
// a woman's wrapped cloth with a tied knot on top
const wrap = (t, trim, knot = [56, 4]) => hat(H => {
  H.B(t[0], [[21, 29], [19, 16], [29, 6], [46, 2], [63, 6], [72, 17], [70, 31], [58, 25], [44, 23], [30, 25]]);
  H.B(t[1], [[27, 9], [46, 3], [63, 7], [71, 17], [66, 26], [56, 20], [40, 16]]);
  H.O(t[1], knot[0], knot[1] + 2, 9, 5.5); H.O(t[2], knot[0] + 2, knot[1], 5, 2.6);
  H.L(t[0], [[knot[0] - 6, knot[1] + 5], [knot[0] + 6, knot[1] + 1]], 2);
  H.L(t[0], [[22, 21], [38, 12], [58, 13], [68, 23]]);
  H.L(trim, [[21, 27], [32, 21], [46, 20], [60, 23], [70, 29]], 3);
});
// ---------------------------------------------------------------- things
// raises a held thing by n, since the picture ends a little above the bottom of the body
const lift = (n, draw) => (B, H) => {
  const up = pts => pts.map(([x, y]) => [x, y - n]);
  draw({ P: (c, p) => B.P(c, up(p)), B: (c, p) => B.B(c, up(p)), L: (c, p, a, b) => B.L(c, up(p), a, b),
    O: (c, x, y, rx, ry) => B.O(c, x, y - n, rx, ry), D: (c, x, y, w, h) => B.D(c, x, y - n, w, h) }, H);
};
// a hand closed round something
const hand = (B, x, y, ramp) => { B.O(ramp[0], x, y, 5.5, 5); B.O(ramp[1], x, y - 1, 4.5, 3.6); for (const d of [-2, 1]) B.L(ramp[0], [[x - 4, y + d], [x + 1, y + d]]); };
const DEEP = ['#6a3430', '#a8603c'], BRWN = ['#96483c', '#d68c5a'], TANH = ['#aa5e48', '#e8a870'], LIGHT = ['#bc7058', '#f2bc90'];
// a rolled document with a ribbon and seal
const scroll = (B, x, y, ribbon = '#b8243c') => {
  B.L(PAPER[0], [[x, y + 18], [x + 24, y]], 11); B.L(PAPER[1], [[x + 2, y + 15], [x + 22, y]], 6);
  B.O(PAPER[0], x + 24, y, 5); B.O(PAPER[1], x + 24, y, 2.4);
  B.L(ribbon, [[x + 10, y + 7], [x + 16, y + 15]], 3); B.O(ribbon, x + 17, y + 17, 3.6); B.D('#e88c8c', x + 16, y + 15, 2, 1);
};
// a thick bound book held against the chest
const book = (B, c, x = 60, y = 70) => {
  B.P(c[0], [[x, y], [x + 26, y - 4], [x + 29, y + 17], [x + 3, y + 21]]);
  B.P(c[1], [[x + 3, y + 2], [x + 24, y - 1], [x + 26, y + 15], [x + 5, y + 18]]);
  B.L(PAPER[1], [[x + 26, y - 2], [x + 29, y + 15]], 3);
  B.O(GOLD, x + 14, y + 8, 4); B.O(c[0], x + 14, y + 8, 2);
  B.L(GOLD, [[x + 6, y + 3], [x + 8, y + 16]]);
};
const staff = (B, x, skin, top) => { B.L(WOOD[0], [[x, 92], [x + 3, 46]], 5); B.L(WOOD[2], [[x, 90], [x + 2.6, 52]]); if (top) top(B, x + 3, 45); hand(B, x + 1, 77, skin); };
// a curved elephant tusk
const tusk = B => {
  B.L('#b8a488', [[86, 92], [82, 78], [73, 66], [60, 58]], 11, 2);
  B.L('#fff8ea', [[84, 90], [80, 77], [72, 66], [62, 59]], 6, 1);
  B.L(GOLD, [[78, 85], [89, 82]], 3);
};
// a tray held out, with whatever is heaped on it
const tray = (B, x, y) => { B.B(WOOD[0], [[x, y], [x + 16, y - 3], [x + 32, y], [x + 28, y + 6], [x + 4, y + 6]]); B.L(WOOD[2], [[x + 2, y], [x + 30, y]], 2); };
const gem = (B, x, y, c, l) => { B.P(c, [[x - 4, y], [x, y - 5], [x + 4, y], [x, y + 4]]); B.P(l, [[x - 2, y - 1], [x, y - 4], [x + 2, y - 1]]); B.D('#ffffff', x - 1, y - 2); };
const coin = (B, x, y) => { B.O(BRASS[0], x, y, 4, 3); B.O(BRASS[1], x, y - 1, 3, 2); B.D(BRASS[2], x - 1, y - 2, 2, 1); };

// ---------------------------------------------------------------- Atlantic Africa
const shade = (hex, f) => '#' + [1, 3, 5].map(i => Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) * f)).toString(16).padStart(2, '0')).join('');
const KENTE = (a, b, c, d) => B => {
  tunic(B, Array.isArray(a) ? a : [shade(a, 0.55), a, shade(a, 1.3)]);
  for (const x of [14, 30, 46]) B.L(b, [[x, 92], [x + 14, 67]], 5);
  for (const x of [20, 36, 52]) B.L(c, [[x, 92], [x + 14, 68]], 2);
  B.L(d, [[10, 86], [80, 86]], 2);
};
const RAFFIA = ['#8a6a2c', '#c8a050', '#ecd088'];
const INDIGO = ['#141c48', '#243478', '#4054a8'];
const ORANGE = ['#8c3c10', '#d8681c', '#f49c48'];
const CREAM = ['#a8987c', '#e8dcc0', '#fffaf0'];
const CORAL = '#d8402c';
const dots = (H, col, pts) => { for (const [x, y] of pts) H.D(col, x, y, 2, 2); };
// a woven cap, the diamond pattern picked out in dark fibre
const rafCap = (c, band, feather) => hat(H => {
  H.B(c[1], [[25, 27], [26, 15], [34, 8], [45, 6], [57, 8], [64, 15], [66, 27], [46, 23]]);
  H.B(c[2], [[47, 9], [56, 10], [62, 17], [52, 14]]);
  dots(H, c[0], [[32, 14], [40, 11], [48, 10], [56, 12], [36, 18], [44, 15], [52, 16], [60, 18]]);
  H.L(band, [[25, 24], [36, 20], [52, 20], [66, 25]], 5);
  if (feather) { H.L(feather, [[58, 11], [68, 4], [75, 8]], 4, 1); H.L('#fffaf0', [[60, 10], [69, 5]]); }
});
// a tall coral bead crown, the lattice worked in red
const coralCap = hat(H => {
  H.B('#a82c20', [[26, 26], [27, 10], [36, 2], [47, 0], [58, 3], [64, 11], [66, 26], [46, 23]]);
  H.B('#d8402c', [[44, 3], [56, 5], [62, 13], [52, 11]]);
  for (const [x, y] of [[33, 8], [41, 5], [49, 6], [57, 9], [31, 15], [39, 12], [47, 13], [55, 15], [62, 18], [35, 21], [44, 19], [53, 21]]) H.D('#fff0d8', x, y, 2, 2);
  H.L('#fff0d8', [[26, 24], [36, 21], [52, 21], [66, 25]], 4);
  H.L(GOLD, [[26, 27], [44, 23], [66, 27]], 2);
});
const strawHat = hat(H => {
  H.P('#c89c50', [[10, 29], [44, 1], [80, 28], [46, 24]]);
  H.P('#e8c474', [[44, 2], [78, 27], [52, 22]]);
  for (const x of [20, 32, 56, 68]) H.L('#8c6830', [[44, 3], [x, 27]]);
});
const brimHatP = (c, trim, feather) => hat(H => {
  H.B(c[0], [[28, 24], [30, 9], [44, 5], [60, 9], [63, 24]]);
  H.B(c[1], [[10, 28], [26, 21], [62, 20], [80, 27], [62, 31], [44, 28], [26, 31]]);
  H.L(trim, [[29, 20], [45, 17], [62, 20]], 3);
  if (feather) H.L(feather, [[58, 18], [72, 6], [84, 12]], 5, 1);
});
const beretP = (c, feather) => hat(H => {
  H.B(c[1], [[22, 27], [24, 14], [38, 8], [56, 8], [70, 14], [76, 24], [60, 25], [44, 23]]);
  H.B(c[2], [[40, 10], [58, 10], [66, 15], [52, 14]]);
  H.L(c[0], [[24, 26], [44, 22], [66, 26]], 3);
  if (feather) H.L(feather, [[56, 11], [72, 2], [80, 8]], 4, 1);
});
const morion = hat(H => {
  H.B('#6c6884', [[24, 26], [27, 13], [38, 6], [46, 3], [56, 7], [64, 14], [67, 26], [46, 23]]);
  H.L('#a8a4bc', [[46, 4], [46, 20]], 2);
  H.B('#8c88a4', [[44, 3], [56, 1], [60, 6], [48, 7]]);
  H.B('#8c88a4', [[10, 28], [26, 21], [62, 20], [80, 27], [62, 30], [44, 25], [26, 30]]);
  H.L('#e4e0f0', [[14, 27], [30, 22], [60, 21]], 2);
});
const skull = c => hat(H => {
  H.B(c[1], [[26, 27], [27, 15], [37, 8], [46, 6], [56, 8], [64, 15], [66, 27], [46, 23]]);
  H.B(c[2], [[40, 9], [54, 9], [60, 14], [48, 13]]);
  H.L(c[0], [[26, 25], [44, 21], [66, 25]], 2);
});
const band = (col, extra) => (H, h) => { H.L(col, [[25, 28], [44, 21], [66, 27]], 5); if (extra) H.L(extra, [[25, 31], [44, 24], [66, 30]]); };
// a big curled wig
const wig = (H, h) => {
  H.cut(23);
  H.B(h[1], [[20, 52], [20, 20], [32, 8], [48, 5], [64, 9], [72, 22], [72, 52], [66, 66], [62, 40], [58, 28], [44, 23], [32, 28], [28, 42], [24, 66]]);
  for (const [x, y] of [[24, 28], [23, 40], [24, 52], [28, 62], [70, 30], [71, 44], [70, 56], [66, 64], [30, 14], [40, 8], [52, 7], [62, 11]]) H.O(h[2], x, y, 3.4);
  H.B(h[1], [[28, 24], [34, 17], [46, 15], [58, 17], [64, 24], [60, 22], [46, 20], [32, 22]]);
};
const ruff = B => { B.B('#fffaf0', [[28, 64], [36, 60], [46, 66], [54, 60], [63, 64], [56, 74], [46, 70], [36, 74]]); B.L('#c8b0b4', [[32, 66], [40, 72], [46, 69], [52, 72], [60, 66]]); };
const cross = (B, col = GOLD, x = 46, y = 80) => { B.L(col, [[x, y - 5], [x, y + 6]], 3); B.L(col, [[x - 4, y - 1], [x + 4, y - 1]], 3); };
const spear = B => { B.L(WOOD[1], [[82, 92], [80, 40]], 3); B.P('#8c88a4', [[76, 42], [80, 28], [84, 42]]); B.L('#e4e0f0', [[80, 30], [80, 41]]); };
const drumP = B => { B.O(WOOD[0], 70, 82, 14, 10); B.O(WOOD[1], 70, 80, 13, 7); B.O('#e8dcc0', 70, 76, 12, 4); B.L('#c8262c', [[58, 86], [82, 86]], 2); };

// ---------------------------------------------------------------- the cast
export default {
  // ------------------------------------------------------------ Kongo
  'King Nzinga Mvemba': {
    skin: 'deep', jaw: 'square', nose: 'straight', hair: BLACK, beard: 'jaw', thick: true,
    body: B => { doublet(['#4c1018', '#8c1c28', '#b0303c'])(B); beads(B, [GOLD], 2.2, 9); },
    hat: under(rafCap(RAFFIA, GOLD)),
    item: B => cross(B, GOLD, 46, 86),
    moods: { 'So you have heard': 'sad', 'I will try to end': 'angry', 'It reached': 'happy', 'So I will only': 'sad' }
  },
  'Portuguese advisor': {
    skin: 'light', jaw: 'long', nose: 'long', hair: BROWN, beard: 'goatee', moustache: true, lidded: true,
    body: B => { doublet(['#1c3424', '#2c5c3c', '#488058'])(B); ruff(B); },
    hat: (H, h) => { sleek(H, h); beretP(['#14101a', '#2c2430', '#483c50'], '#fffaf0')(H, h); },
    moods: { 'The king wants': 'worried' }
  },
  'Missionary': {
    skin: 'rosy', jaw: 'narrow', nose: 'straight', hair: GREY, stubble: true, old: true,
    body: habit(['#3c2418', '#6c4428', '#8c6038']),
    hat: tonsure,
    item: B => cross(B, '#e8b860', 46, 84),
    moods: { 'But some of the same': 'sad', 'We came to convert': 'neutral' }
  },
  'Kongo ambassador': {
    skin: 'brown', jaw: 'soft', nose: 'straight', hair: BLACK, moustache: true, eyeW: 11,
    body: B => { doublet(['#18304c', '#2c5080', '#4878b0'])(B); ruff(B); },
    hat: under(rafCap(['#4c2c18', '#8a5434', '#c08c54'], '#1c3c70', '#c8262c')),
    item: B => scroll(B, 64, 66, '#c8262c'),
    moods: { 'But to sail': 'worried' }
  },
  'Mother from the river towns': {
    skin: 'deep', jaw: 'soft', nose: 'small', hair: BLACK, female: true, earring: GOLD,
    body: gown(INDIGO, '#e8dcc0'),
    hat: wrap(INDIGO, '#e8dcc0', [54, 6]),
    moods: { 'My son': 'sad', 'The king listened': 'happy', 'Thank': 'happy', 'The king\'s own': 'angry', 'I wait': 'sad' }
  },
  'Kongo boatman': {
    skin: 'deep', jaw: 'wide', nose: 'broad', hair: BLACK, stubble: true, thick: true,
    body: B => { tunic(B, ['#3c342c', '#6c6050', '#948870']); B.L('#4c3020', [[14, 78], [44, 90]], 4); },
    hat: (H, h) => { short(H, h); band('#c8a050')(H, h); },
    item: B => { B.L(WOOD[1], [[78, 92], [72, 44]], 4); B.B(WOOD[2], [[66, 44], [76, 38], [80, 52], [70, 58]]); },
    moods: { 'It is on its way': 'happy', 'Past that': 'worried' }
  },
  'Portuguese captain': {
    skin: 'tan', jaw: 'square', nose: 'long', hair: BROWN, beard: 'jaw', moustache: 'big', thick: true,
    body: armour(['#5c1828', '#8c2838', '#b84450']),
    hat: (H, h) => { sleek(H, h); brimHatP(['#241c30', '#3c3048'], '#c8262c', '#fffaf0')(H, h); },
    moods: { 'Every message': 'angry', 'The plantations': 'angry' }
  },
  'Court drummer': {
    skin: 'deep', jaw: 'round', nose: 'broad', hair: BLACK, eyeW: 11,
    body: KENTE(['#6c1c20', '#a83028', '#d0582c'], GOLD, '#1c4c3c', '#fffaf0'),
    hat: (H, h) => { coils(H, h); H.L('#f4c864', [[25, 28], [44, 21], [66, 27]], 3); },
    item: drumP,
    moods: { 'The king holds': 'happy' }
  },
  'Child': {
    skin: 'deep', jaw: 'round', nose: 'small', hair: BLACK, child: true, eyeW: 11,
    body: B => { tunic(B, ['#8c5418', '#d89c3c', '#f4c864']); },
    hat: (H, h) => { coils(H, h); },
    moods: { 'The guards': 'happy' }
  },
  'Farmer': {
    skin: 'brown', jaw: 'gaunt', nose: 'broad', hair: GREY, stubble: true, old: true, thick: true,
    body: plain(['#4c5424', '#788038', '#9ca850'], '#c8a064'),
    hat: strawHat,
    item: B => { B.L('#6c4420', [[78, 92], [70, 52]], 4); B.L('#a8a4bc', [[62, 52], [78, 50]], 4); }
  },
  'Royal guard': {
    skin: 'deep', jaw: 'square', nose: 'broad', hair: BLACK, thick: true,
    body: B => { tunic(B, ['#4c2c18', '#8a5434', '#c08c54']); B.L('#f1ece0', [[22, 70], [66, 90]], 5); B.L('#f1ece0', [[66, 70], [24, 90]], 5); B.O(GOLD, 46, 80, 3); },
    hat: under(rafCap(['#3c2410', '#6c4420', '#98683c'], '#c8262c', '#d84c3c')),
    item: spear
  },
  // ------------------------------------------------------------ Benin
  'Ruler of Benin': {
    skin: 'deep', jaw: 'long', nose: 'straight', hair: BLACK, lidded: true, thick: true,
    body: B => { gown(['#801c24', '#b8312a', '#d85040'], '#fff0d8')(B); },
    hat: under(coralCap),
    item: B => { beads(B, [CORAL], 3, 5); beads(B, [CORAL, '#fff0d8'], 2.4, 11); },
    moods: { 'You come from Kongo': 'sad', 'A Portuguese soldier': 'happy', 'Later rulers': 'worried', 'These newcomers': 'neutral' }
  },
  'Master bronze caster': {
    skin: 'deep', jaw: 'wide', nose: 'broad', hair: GREY, beard: 'wisp', old: true, thick: true,
    body: B => { tunic(B, ['#3c2c24', '#6c5444', '#907868']); B.P('#8c5c24', [[26, 80], [64, 80], [68, 92], [22, 92]]); },
    hat: (H, h) => { hairCap(H, h, 28); H.L('#efe2d4', [[25, 28], [44, 21], [66, 27]], 5); },
    item: B => { B.P(BRASS[0], [[64, 70], [86, 68], [88, 90], [66, 92]]); B.P(BRASS[1], [[67, 73], [84, 71], [85, 87], [68, 89]]); B.O(BRASS[2], 76, 79, 4); },
    moods: { 'Fine work': 'happy' }
  },
  'Bronze caster': {
    skin: 'brown', jaw: 'soft', nose: 'small', hair: BLACK, eyeW: 11,
    body: wrapRobe(['#4c3418', '#8c6c3c', '#b89860']),
    hat: (H, h) => { neat(H, h); H.L('#c8262c', [[25, 28], [44, 21], [66, 27]], 4); },
    item: B => { B.B(BRASS[1], [[10, 74], [18, 70], [24, 78], [20, 90], [12, 90]]); B.O(BRASS[2], 17, 74, 3); }
  },
  'Portuguese trader': {
    skin: 'rosy', jaw: 'round', nose: 'long', hair: GINGER, moustache: true, iris: '#2c5080',
    body: doublet(['#5c4418', '#a07c28', '#d0a844']),
    hat: (H, h) => { shaggy(H, h); skull(['#3c1824', '#6c2c3c', '#984c5c'])(H, h); },
    moods: { 'The king here': 'worried', 'Our ships': 'happy' }
  },
  'Portuguese soldier': {
    skin: 'tan', jaw: 'square', nose: 'broad', hair: BLACK, stubble: true, thick: true,
    body: armour(['#3c4054', '#68708c', '#98a0bc']),
    hat: morion,
    moods: { 'The casters keep': 'worried' }
  },
  'Pepper seller': {
    skin: 'brown', jaw: 'wide', nose: 'broad', hair: BLACK, female: true, earring: GOLD,
    body: drape(ORANGE, ['#1c4c3c', '#2c7c58']),
    hat: wrap(['#8c2828', '#d84c3c', '#f08060'], GOLD),
    item: B => { B.B('#a87c48', [[62, 78], [84, 78], [80, 90], [66, 90]]); for (const [x, y] of [[66, 76], [72, 74], [78, 75], [70, 78], [76, 78]]) B.O('#d8402c', x, y, 3); }
  },
  'Cloth seller': {
    skin: 'deep', jaw: 'soft', nose: 'small', hair: BLACK, female: true, earring: '#48b8b0',
    body: B => { gown(TEAL, GOLD)(B); shawl(B, ['#3c1c58', '#6c3c98', '#9c68c8']); },
    back: fall,
    hat: (H, h) => { bun(H, h); H.L('#f4d03f', [[44, 16], [44, 24]]); },
    moods: { 'Textiles': 'happy' }
  },
  'Ivory carver': {
    skin: 'deep', jaw: 'gaunt', nose: 'broad', hair: SALT, old: true, lidded: true, glasses: '#4c3020', eyeW: 9,
    body: B => { tunic(B, ['#584438', '#8c7058', '#ac9070']); B.L('#4c3020', [[24, 68], [40, 92]], 4); },
    hat: skull(['#4c1420', '#8c2838', '#c04858']),
    item: tusk
  },
  'Elder of the city': {
    skin: 'deep', jaw: 'gaunt', nose: 'hooked', hair: WHITE, beard: 'wisp', moustache: true, old: true, bald: true,
    body: B => { gown(['#8c5418', '#d89c3c', '#f4c864'], '#fffaf0')(B); },
    hat: (H, h) => { H.L(h[1], [[27, 30], [30, 24], [38, 26]], 2); },
    item: B => { beads(B, [CORAL], 2.6, 6); staff(B, 80, DEEP, null); }
  },
  'Courtier': {
    skin: 'deep', jaw: 'narrow', nose: 'long', hair: BLACK, lidded: true,
    body: gown(NAVY, '#fffaf0'),
    hat: under(rafCap(['#6c1c20', '#a83028', '#d85040'], '#fffaf0')),
    item: B => beads(B, [CORAL, '#fff0d8'], 2.6, 6)
  },
  'Foundry worker': {
    skin: 'brown', jaw: 'round', nose: 'broad', hair: BLACK, thick: true, stubble: true,
    body: B => { tunic(B, ['#242018', '#44402c', '#6c6448']); B.L('#fd7c28', [[56, 82], [70, 78]], 3, 1); },
    hat: (H, h) => { short(H, h); H.L('#a89870', [[25, 28], [44, 21], [66, 27]], 5); },
    moods: { 'We melt': 'angry' }
  },
  // ------------------------------------------------------------ the Asante
  'Osei Tutu': {
    skin: 'deep', jaw: 'square', nose: 'straight', hair: BLACK, thick: true, beard: 'jaw',
    body: KENTE('#c89418', '#d8301c', '#1c5c34', '#1a1a20'),
    hat: under(rafCap(['#6c4420', '#c89418', '#f4d868'], '#1a1a20')),
    item: B => { beads(B, [GOLD], 3.2, 5); B.O(GOLD, 46, 84, 5); B.O('#f8d478', 45, 82, 2); },
    moods: { 'There are at least': 'worried', 'That is kente': 'happy', 'But be warned': 'sad' }
  },
  'Council elder': {
    skin: 'deep', jaw: 'long', nose: 'hooked', hair: WHITE, beard: 'long', old: true, lidded: true,
    body: KENTE('#1c4c3c', '#f4c838', '#a82c20', '#1a1a20'),
    hat: under(roundCap(['#4c1c20', '#783030', '#a04c40'], GOLD)),
    item: B => staff(B, 78, DEEP, (b, x, y) => b.O(GOLD, x, y - 2, 4)),
    moods: { 'Clans are traced': 'happy' }
  },
  'Kente weaver': {
    skin: 'brown', jaw: 'soft', nose: 'small', hair: BLACK, thick: true,
    body: B => { tunic(B, ['#4c3418', '#a8783c', '#d8a860']); B.L('#1c4c3c', [[16, 76], [74, 76]], 3); },
    hat: (H, h) => { neat(H, h); H.L('#a82c20', [[25, 28], [44, 21], [66, 27]], 4); },
    item: B => { for (const [i, c] of ['#f4c838', '#d8301c', '#1c5c34', '#1a1a20', '#2c58a8', '#f4c838'].entries()) B.L(c, [[60 + i * 4.5, 92], [64 + i * 4, 70]], 3); },
    moods: { 'Cloth for the asantehene': 'happy' }
  },
  'Chief of the western towns': {
    skin: 'deep', jaw: 'wide', nose: 'broad', hair: GREY, moustache: 'big', old: true, thick: true,
    body: KENTE('#1c2c58', '#f4c838', '#d8301c', '#fffaf0'),
    hat: skull(['#14101a', '#2c2430', '#483c50']),
    moods: { 'The Oyoko want': 'angry' }
  },
  'Chief of the eastern towns': {
    skin: 'brown', jaw: 'long', nose: 'straight', hair: BLACK, beard: 'full', lidded: true,
    body: KENTE('#6c1c20', '#f4d868', '#1c5c34', '#1a1a20'),
    hat: (H, h) => { coils(H, h); H.L('#c89418', [[25, 28], [44, 21], [66, 27]], 3); },
    item: B => beads(B, [GOLD, '#48b8b0'], 2.4, 7)
  },
  'Chief of the southern towns': {
    skin: 'deep', jaw: 'round', nose: 'small', hair: BLACK, eyeW: 11,
    body: KENTE('#1c5c34', '#d8301c', '#f4c838', '#1a1a20'),
    hat: (H, h) => { H.cut(23); neat(H, h); H.L('#f4c838', [[25, 28], [44, 21], [66, 27]], 4); H.L('#d8301c', [[25, 31], [44, 24], [66, 30]]); },
    moods: { 'If my clan': 'happy' }
  },
  'Chief of the gold towns': {
    skin: 'deep', jaw: 'square', nose: 'straight', hair: SALT, beard: 'goatee', moustache: true, thick: true,
    body: KENTE('#8c4c10', '#1a1a20', '#f4d868', '#d8301c'),
    hat: under(rafCap(['#6c4420', '#c89418', '#f4d868'], '#1a1a20')),
    item: B => { B.O(GOLD, 20, 80, 6); B.O('#fff0a0', 18, 78, 2); beads(B, [GOLD], 2.2, 5); }
  },
  'Kola trader': {
    skin: 'tan', jaw: 'narrow', nose: 'hooked', hair: BLACK, beard: 'jaw', moustache: true,
    body: B => { gown(WHITE.slice(1), '#c8a064')(B); },
    hat: turban(['#a8a4bc', '#f1ece0', '#fffaf0'], '#2c58a8'),
    item: B => { B.B('#a87c48', [[62, 76], [86, 76], [82, 90], [66, 90]]); for (const [x, y] of [[67, 75], [73, 73], [79, 74], [71, 77], [77, 77]]) B.O('#c86c4c', x, y, 3); }
  },
  'Dutch trader': {
    skin: 'rosy', jaw: 'round', nose: 'long', hair: FAIR, moustache: 'big', iris: '#2c5080',
    body: B => { doublet(['#14101a', '#2c2430', '#483c50'])(B); ruff(B); },
    hat: (H, h) => { shaggy(H, h); brimHatP(['#14101a', '#2c2430'], '#c89418')(H, h); },
    moods: { 'Gold is still': 'worried' }
  },
  'Yam festival dancer': {
    skin: 'deep', jaw: 'soft', nose: 'small', hair: BLACK, female: true, earring: GOLD,
    body: B => { drape(['#a82c20', '#d8402c', '#f06c4c'], ['#c89418', '#f4d868'])(B); beads(B, [GOLD, '#48b8b0', CORAL], 2.4, 8); },
    hat: (H, h) => { bun(H, h); H.L('#f4d03f', [[25, 28], [44, 21], [66, 27]], 3); H.L('#fffaf0', [[56, 10], [66, 2]], 3, 1); },
    moods: { 'The annual': 'happy' }
  },
  'Goldsmith': {
    skin: 'brown', jaw: 'gaunt', nose: 'straight', hair: GREY, lidded: true, old: true,
    body: B => { tunic(B, ['#34281c', '#5c4830', '#887050']); B.L(GOLD, [[34, 66], [46, 74], [58, 66]], 2); },
    hat: skull(['#241c14', '#40342c', '#5c4c40']),
    item: B => { B.P('#6c4420', [[8, 80], [32, 78], [34, 90], [10, 92]]); B.O(GOLD, 14, 78, 4); B.O('#fff0a0', 13, 77, 1.6); B.L(GOLD, [[20, 80], [30, 80]], 3); }
  },
  // ------------------------------------------------------------ El Mina
  'A voice in the rift: Baquaqua': {
    skin: 'deep', jaw: 'narrow', nose: 'straight', hair: BLACK, eyeW: 11, stubble: true,
    body: plain(CREAM.map((c, i) => c), '#8c6c8c'),
    hat: skull(['#8c8498', '#d8d0dc', '#fffaf0']),
    moods: { 'Travelers': 'worried', '"O the': 'sad', 'We do not know': 'sad', 'Now they can': 'sad' },
    floats: false
  },
  'A voice in the rift: Equiano': {
    skin: 'deep', jaw: 'soft', nose: 'straight', hair: BLACK, lidded: true,
    body: B => { doublet(['#18304c', '#2c5080', '#4878b0'])(B); B.B('#fffaf0', [[34, 64], [46, 72], [58, 64], [52, 76], [40, 76]]); },
    hat: (H, h) => { neat(H, h); },
    moods: { 'When I was carried': 'sad', 'I am Olaudah': 'neutral', 'The jetty': 'worried' }
  },
  'Dutch company agent': {
    skin: 'rosy', jaw: 'gaunt', nose: 'long', hair: GINGER, beard: 'goatee', moustache: 'big', lidded: true, glasses: '#4c3020', eyeW: 9,
    body: B => { doublet(['#24201c', '#40342c', '#5c4c40'])(B); ruff(B); },
    hat: (H, h) => { sleek(H, h); skull(['#14101a', '#2c2430', '#483c50'])(H, h); },
    moods: { 'You ask good': 'happy' }
  },
  'English company agent': {
    skin: 'light', jaw: 'long', nose: 'straight', hair: ['#4c3020', '#8a5434', '#c08c54', '#e8c898'], moustache: true,
    body: B => { doublet(['#4c1018', '#a02830', '#d04850'])(B); B.L(GOLD, [[32, 66], [46, 92]], 2); },
    hat: wig,
    moods: { 'In negotiations': 'angry' }
  },
  'Gold Coast merchant': {
    skin: 'deep', jaw: 'wide', nose: 'broad', hair: BLACK, moustache: true, thick: true, earring: GOLD,
    body: KENTE('#6c3c18', '#e8802e', '#f4d868', '#1a1a20'),
    hat: (H, h) => { coils(H, h); },
    item: B => { B.L('#6c4420', [[70, 92], [86, 70]], 3); B.L(GOLD, [[60, 70], [90, 66]], 2); B.O(GOLD, 62, 78, 5, 2.4); B.O(GOLD, 88, 74, 5, 2.4); }
  },
  'Sick company clerk': {
    skin: 'rosy', jaw: 'narrow', nose: 'long', hair: FAIR, stubble: true, eyeW: 9,
    body: doublet(['#44403c', '#78746c', '#a8a498']),
    hat: (H, h) => { sleek(H, h); },
    moods: { 'Fever again': 'sad', 'But at least': 'sad' }
  },
  'Fisher': {
    skin: 'deep', jaw: 'round', nose: 'broad', hair: GREY, stubble: true, old: true,
    body: B => { tunic(B, ['#1c3c50', '#2c6470', '#48908c']); },
    hat: strawHat,
    item: B => { B.B('#9cd8f0', [[62, 82], [74, 74], [84, 80], [74, 90]]); B.P('#9cd8f0', [[82, 80], [90, 74], [90, 88]]); B.O('#2a1224', 68, 80, 1.6); }
  },
  // ------------------------------------------------------------ Palmares
  'Zumbi, king of Palmares': {
    skin: 'deep', jaw: 'square', nose: 'straight', hair: BLACK, thick: true, beard: 'jaw',
    body: B => { tunic(B, ['#4c3418', '#8c6c3c', '#b89860']); B.L('#2a1224', [[18, 68], [70, 92]], 5); for (const x of [30, 42, 54]) B.O(GOLD, x, 70 + (x - 18) * 0.42, 2); },
    hat: (H, h) => { coils(H, h); H.L('#c8262c', [[25, 28], [44, 21], [66, 27]], 4); },
    item: spear,
    moods: { 'The villages hold': 'happy', 'I know they will': 'sad', 'Go well': 'happy', 'Watch the roads': 'angry' }
  },
  'Elder from Angola': {
    skin: 'brown', jaw: 'gaunt', nose: 'broad', hair: WHITE, beard: 'wisp', old: true, bald: true,
    body: B => { tunic(B, CREAM); B.L('#a82c20', [[16, 74], [74, 74]], 3); },
    hat: (H, h) => { H.L(h[1], [[27, 30], [30, 24], [38, 26]], 2); },
    item: B => staff(B, 80, BRWN, null),
    moods: { 'Will you answer': 'happy' }
  },
  'Lookout': {
    skin: 'deep', jaw: 'narrow', nose: 'small', hair: BLACK, eyeW: 11,
    body: B => { tunic(B, ['#243c24', '#44683c', '#6c9458']); },
    hat: (H, h) => { neat(H, h); H.L('#f4c838', [[25, 28], [44, 21], [66, 27]], 3); },
    item: B => { B.B('#e8dcc0', [[66, 66], [82, 60], [88, 72], [72, 80]]); B.L('#b8a888', [[72, 80], [66, 88]], 3, 1); }
  },
  'Runaway, just arrived': {
    skin: 'brown', jaw: 'narrow', nose: 'small', hair: BLACK, eyeW: 11,
    body: B => { tunic(B, ['#4c4034', '#8a7c64', '#b0a488']); B.L('#4c4034', [[30, 72], [38, 80]], 2); B.L('#4c4034', [[56, 76], [62, 84]], 2); },
    hat: (H, h) => { shaggy(H, h); },
    moods: { 'I ran': 'worried', 'People were running': 'sad' }
  },
  'Mother of Palmares': {
    skin: 'brown', jaw: 'soft', nose: 'small', hair: SALT, female: true, old: true,
    body: gown(['#7c4418', '#c87824', '#e8a838'], '#fffaf0'),
    hat: wrap(['#a89418', '#f4d03f', '#fff0a0'], '#c8262c', [50, 6]),
    moods: { 'My children': 'happy' }
  },
  'Man from Bahia': {
    skin: 'brown', jaw: 'round', nose: 'broad', hair: BLACK, moustache: true, stubble: true,
    body: B => { plain(['#a8987c', '#e8dcc0', '#fffaf0'], '#8c6c8c')(B); for (let i = 0; i < 9; i++) B.O(i % 3 ? '#fffaf0' : '#c8262c', 30 + i * 3.3, 70 + Math.sin(i / 8 * Math.PI) * 12, 1.8); },
    hat: (H, h) => { short(H, h); brimHatP(['#c8a064', '#e8c474'], '#6c4420')(H, h); }
  },
  'Child of Palmares': {
    skin: 'deep', jaw: 'round', nose: 'small', hair: BLACK, child: true, eyeW: 11,
    body: B => { tunic(B, ['#1c4c44', '#2f7d6d', '#48a48c']); },
    hat: (H, h) => { short(H, h); },
    moods: { 'Zumbi is': 'happy' }
  },

  // townsfolk
  'Kongo Courtier': folk('deep square broad black goatee', 'round #c8402a #f08a5a', 'cap #f08a5a #c8262c', 'chain'),
  'Church Teacher': folk('light long long brown old gl', 'habit #5a4a3a', 'hood #5a4a3a', 'cross'),
  'Cloth Maker': folk('deep round broad black', 'drape #3f5aa8 #d6432e', 'balding', 'shuttle #f0c040'),
  'River Trader': folk('deep wide broad black full mo', 'robe #e8e0d0 #3f5aa8', 'wrap+bare #3f5aa8 #f0c040', 'gold'),
  'Kongo Grandmother': folk('deep soft small white f old', 'dress #c9883a #b8312a', 'scarf #3f5aa8 #f4d03f', 'beads', { 'The ships want mostly yo': 'sad', 'Whole families are broke': 'sad' }),
  'Kongo Farmer': folk('deep gaunt broad black stubble', 'plain #8a7a5a #5a4630', 'wrap+bare #e8d8b0 #7a5a3a', 'hoe', { 'Small states here quarre': 'sad' }),
  'Palace Elder': folk('deep long straight white long old bald lid', 'robe #f1ece0 #b8312a', 'cap #b8312a #ffd25a', 'staff'),
  'Young Caster': folk('brown narrow small black wide', 'apron #8a5a3a #6a4024', 'band #5a3a2a', 'hammer', { 'African metalworkers, we': 'happy' }),
  'Court Official': folk('light narrow hooked brown thick', 'vest #7a2a2a #e8e0d0', 'tricorn #22202e #c9ccd6', 'scroll'),
  'Asante Soldier': folk('deep square broad black jawbeard', 'armor #b8312a #ffd25a', 'band+crop #e8c450', 'musket'),
  'Family Elder': folk('deep wide broad white full mo old bald', 'drape #2f8a4a #f0c040', 'bald', 'staff', { 'Some servants in a house': 'sad' }),
  'Apprentice Weaver': folk('deep round small black child wide', 'drape #3f5aa8 #f0c040', 'crop', 'spindle'),
  'Market Woman': folk('deep wide small black f ear', 'drape #3f7a5a #e8c450', 'wrap #e8c450 #b8312a', 'basket #d8402c'),
  'Fort Clerk': folk('rosy narrow long ginger goatee mo gl', 'round #2a2838 #ffffff', 'brim+long #22202e #4a4458', 'book #5a3a22', { 'Between 1501 and 1867 ab': 'angry' }),
  'Palmares Mother': folk('brown round broad black f', 'plain #d6432e #3f5aa8', 'scarf #f4f1e8 #3f5aa8', '', { 'There were far fewer wom': 'sad' }),
  'Healer': folk('brown gaunt straight grey f old ear', 'drape #6a7a4a #c8a050', 'wrap #7a3a5a #e8c474', 'plant #c8d880'),
  'Palmares Farmer': folk('brown square broad black mo stubble', 'vest #5a6a3a #c8b890', 'straw #d8b868', 'hoe'),
  'Woodcarver': folk('deep soft broad salt goatee', 'plain #e8dcc0 #7a5a3a', 'cap #b8312a #e8dcc0', 'tusk', { 'In Suriname others who e': 'happy' }),
  'Newcomer': folk('deep gaunt small black wide', 'plain #a8a090 #7a6a52', 'none', '', { 'I survived the Middle Pa': 'sad' }),
  'Store Keeper': folk('brown long straight black mo', 'robe #e8e0d0 #3f5aa8', 'skull #3f5aa8 #f4d03f', 'keys', { 'Sugar, mines, docks, kit': 'sad' })
};

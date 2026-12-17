// Chapter 15's faces (the gunpowder empires: Babur at Panipat, Ottoman Istanbul, Safavid Isfahan and the Mughal court of Shah Jahan). Framing and emotions come from rig.js, shared clothes and hair
// from cast16.js.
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

// ---------------------------------------------------------------- the gunpowder empires
const FURDARK = ['#14101a', '#3c3240', '#6c5c70'];
const SILKW = ['#a8a4bc', '#f1ece0', '#fffaf0'];
const dotsP = (H, col, pts) => { for (const [x, y] of pts) H.D(col, x, y, 2, 2); };
const ruff = B => { B.B('#fffaf0', [[28, 64], [36, 60], [46, 66], [54, 60], [63, 64], [56, 74], [46, 70], [36, 74]]); B.L('#c8b0b4', [[32, 66], [40, 72], [46, 69], [52, 72], [60, 66]]); };
// a jewel and a tall feather pinned on the front of a turban
const jewel = (base, gem = '#c8262c', plume = '#fffaf0') => (H0, h) => {
  base(H0, h);
  const H = H0.fit(1.14, 1.5);
  H.L(plume, [[36, 16], [32, 8], [38, 3]], 4, 1);
  H.B(GOLD, [[30, 20], [36, 15], [42, 20], [36, 26]]);
  H.O(gem, 36, 20, 2.6); H.D('#ffffff', 35, 18, 1, 1);
};
// the tall felt cap of the Janissaries, a flap down the back and a spoon holder in front
const bork = hat(H => {
  H.B('#d8d0dc', [[60, 14], [72, 24], [76, 52], [66, 56], [62, 32]]);
  H.L('#a8a4bc', [[66, 28], [70, 50]], 1);
  H.B('#f1ece0', [[26, 24], [28, 8], [40, 1], [56, 3], [64, 12], [66, 24], [46, 21]]);
  H.B('#fffaf0', [[42, 3], [56, 5], [62, 13], [50, 11]]);
  H.L('#a82830', [[26, 22], [46, 19], [66, 22]], 3);
  H.B(BRASS[1], [[28, 20], [32, 8], [38, 12], [34, 22]]);
  H.L(BRASS[2], [[31, 12], [34, 19]]);
});
// a tall red cap wrapped in a great white cloth, worn by Ottoman officials and scholars
const kavuk = (cloth, band) => hat(H => {
  H.B('#a82830', [[28, 20], [29, 2], [46, -1], [62, 3], [64, 20]]);
  H.B('#d04850', [[44, 1], [58, 4], [61, 14], [48, 11]]);
  H.B(cloth[1], [[18, 29], [19, 18], [30, 14], [46, 12], [62, 14], [72, 18], [74, 29], [58, 25], [46, 24], [32, 25]]);
  H.B(cloth[2], [[40, 14], [60, 15], [70, 20], [52, 19]]);
  H.L(cloth[0], [[20, 22], [36, 17], [56, 17], [72, 23]]);
  H.L(cloth[0], [[22, 27], [38, 22], [58, 22], [73, 28]]);
  if (band) H.L(band, [[19, 28], [32, 23], [46, 21], [60, 23], [73, 28]], 2);
});
// the red baton rising out of a Safavid turban, twelve folds for the twelve imams
const baton = (cloth) => hat(H => {
  H.B('#a82830', [[38, 20], [38, 1], [52, 0], [54, 20]]);
  H.L('#d04850', [[42, 1], [42, 18]], 2);
  for (const y of [5, 10, 15]) H.L('#6c1420', [[38, y], [53, y]]);
  H.B(cloth[1], [[20, 31], [19, 19], [29, 12], [46, 10], [62, 12], [72, 19], [70, 31], [58, 26], [44, 24], [30, 26]]);
  H.B(cloth[2], [[34, 13], [58, 13], [68, 19], [48, 16]]);
  H.L(cloth[0], [[21, 24], [34, 17], [50, 16], [64, 21], [69, 28]]);
});
// a round steel cap with a spike, and mail hanging at the neck
const khud = (steel = ['#4a4660', '#8c88a4', '#e4e0f0']) => hat(H => {
  H.B('#8c88a4', [[58, 20], [70, 26], [74, 44], [66, 52], [62, 50], [63, 36], [60, 28]]);
  for (let y = 28; y < 50; y += 4) for (let x = 63 + (y % 8 ? 2 : 0); x < 72; x += 4) H.D('#c8c4dc', x, y, 2, 2);
  H.B(steel[1], [[24, 26], [26, 13], [36, 6], [46, 3], [56, 6], [65, 13], [67, 26], [46, 23]]);
  H.B(steel[2], [[44, 5], [56, 8], [62, 15], [50, 12]]);
  H.L(GOLD, [[25, 24], [38, 20], [52, 20], [66, 24]], 3);
  H.L(steel[1], [[46, 4], [46, -1]], 3, 1);
});
const brimP = (c, trim, feather, h) => hat(H => {
  H.B(c[0], [[28, 24], [30, 9], [44, 5], [60, 9], [63, 24]]);
  H.B(c[1], [[10, 28], [26, 21], [62, 20], [80, 27], [62, 31], [44, 28], [26, 31]]);
  H.L(trim, [[29, 20], [45, 17], [62, 20]], 3);
  if (feather) H.L(feather, [[58, 18], [70, 8], [82, 12]], 5, 1);
});
const furTop = (c, fur) => hat(H => {
  H.B(c[1], [[26, 24], [27, 8], [38, 2], [50, 2], [62, 8], [65, 24], [46, 21]]);
  H.B(c[2], [[44, 4], [56, 6], [61, 14], [49, 11]]);
  H.B(fur[1], [[19, 29], [20, 17], [30, 14], [46, 12], [62, 14], [72, 17], [74, 29], [58, 25], [46, 24], [32, 25]]);
  for (const [x, y] of [[24, 19], [32, 16], [40, 15], [49, 14], [57, 15], [65, 17], [70, 23], [26, 25]]) H.L(fur[2], [[x, y], [x + 2, y + 4]], 2, 1);
});
const skullC = c => hat(H => {
  H.B(c[1], [[26, 27], [27, 15], [37, 8], [46, 6], [56, 8], [64, 15], [66, 27], [46, 23]]);
  H.B(c[2], [[40, 9], [54, 9], [60, 14], [48, 13]]);
  H.L(c[0], [[26, 25], [44, 21], [66, 25]], 2);
  dotsP(H, c[2], [[34, 17], [42, 14], [50, 14]]);
});
const headcloth = (c, tied) => hat(H => {
  H.B(c[1], [[22, 30], [20, 17], [30, 9], [46, 6], [62, 9], [72, 17], [70, 30], [58, 25], [44, 23], [30, 25]]);
  H.B(c[2], [[34, 10], [54, 9], [66, 15], [48, 14]]);
  H.L(c[0], [[22, 22], [38, 14], [56, 14], [70, 22]]);
  H.L(c[0], [[22, 27], [40, 21], [58, 21], [70, 27]], 2);
  if (tied) { H.B(c[1], [[64, 18], [78, 22], [82, 36], [76, 36], [72, 28], [66, 26]]); H.L(c[0], [[72, 24], [78, 34]]); }
});
const veilCap = (t, trim) => (H0, h) => {   // a woman's small cap with a sheer veil falling behind
  const H = H0.fit(1.14, 1.5); H.cut(23);
  H.B(t[0], [[56, 16], [72, 24], [78, 52], [74, 76], [62, 70], [62, 34]]);
  H.B(t[1], [[24, 28], [26, 12], [38, 6], [48, 6], [60, 10], [66, 20], [66, 28], [46, 23]]);
  H.B(t[2], [[40, 8], [54, 9], [61, 15], [48, 13]]);
  H.L(trim, [[25, 25], [44, 20], [66, 25]], 3);
  H.O(trim, 40, 8, 2.4);
};
const robe = (t, sash, collar = GOLD) => B => {
  wrapRobe(t)(B);
  B.L(collar, [[34, 66], [46, 80], [52, 92]], 2);
  B.L(sash, [[16, 87], [46, 91], [76, 86]], 6);
};
const vestOver = (t, vest, trim = GOLD) => B => {
  tunic(B, t);
  B.B(vest[0], [[22, 92], [26, 72], [38, 66], [46, 74], [54, 66], [66, 72], [70, 92]]);
  B.B(vest[1], [[30, 92], [32, 76], [42, 72], [48, 76], [60, 72], [62, 92]]);
  B.L(trim, [[46, 74], [46, 92]], 2);
  for (const y of [78, 84]) { B.O(trim, 41, y, 1.4); B.O(trim, 51, y, 1.4); }
};
const sashP = (B, col) => B.L(col, [[14, 88], [46, 92], [78, 87]], 6);
const hand2 = (B, x, y) => hand(B, x, y, TANH);

// ---------------------------------------------------------------- the cast
export default {
  // ------------------------------------------------------------ Panipat
  'Babur, the Tiger': {
    skin: 'tan', jaw: 'wide', nose: 'straight', hair: BLACK, beard: 'jaw', moustache: 'big', thick: true, lidded: true,
    body: B => { armour(['#14283c', '#284c70', '#4078a4'])(B); B.L(GOLD, [[14, 80], [34, 74]], 3); },
    hat: under(furTop(['#143c24', '#2c6c3c', '#48a05c'], ['#3c2a1c', '#a08058', '#d8c090'])),
    item: B => { B.B('#e8dcc0', [[62, 68], [84, 64], [86, 88], [64, 92]]); B.L('#8c6c8c', [[66, 74], [82, 72]]); B.L('#8c6c8c', [[66, 80], [82, 78]]); },
    moods: { 'I am Babur': 'neutral', 'I am 44': 'worried', 'Four cannon': 'angry', 'The roar and fire': 'happy', 'Delhi is ours': 'happy', 'I write': 'happy' }
  },
  'Leatherworker': {
    skin: 'brown', jaw: 'square', nose: 'broad', hair: BLACK, stubble: true, thick: true,
    body: B => { tunic(B, ['#4c3418', '#8a6a3c', '#b89860']); B.P('#5c3a22', [[26, 78], [64, 78], [68, 92], [22, 92]]); B.L('#2a1224', [[28, 78], [36, 66]], 3); },
    hat: (H, h) => { short(H, h); H.L('#a89870', [[25, 29], [44, 22], [66, 28]], 5); },
    item: B => { for (const [i, y] of [70, 76, 82].entries()) B.L('#8c5c34', [[62 + i, y], [88, y - 6 + i * 2]], 4); },
    moods: { 'You have enough': 'neutral', 'Leather and iron': 'happy', 'The Tiger': 'worried' }
  },
  'Gunner from Kabul': {
    skin: 'tan', jaw: 'round', nose: 'broad', hair: BLACK, moustache: true, stubble: true,
    body: B => { tunic(B, ['#3c342c', '#6c6050', '#948870']); B.L('#a82830', [[16, 88], [76, 86]], 5); },
    hat: under(furTop(['#2c2c34', '#54545c', '#7c7c88'], FURDARK)),
    item: B => { B.L('#2a1224', [[8, 92], [20, 62]], 6); B.O('#4a4660', 20, 60, 5); },
    moods: { 'We hauled': 'sad', 'Did you hear': 'happy' }
  },
  'Scout': {
    skin: 'brown', jaw: 'narrow', nose: 'hooked', hair: BLACK, eyeW: 11, stubble: true,
    body: B => { tunic(B, ['#584438', '#a08868', '#c8b088']); B.L('#4c3020', [[16, 70], [64, 92]], 4); },
    hat: headcloth(['#8c7050', '#d0b890', '#f0e0b8'], true),
    moods: { 'I rode': 'worried', 'More than': 'worried', 'You know the words': 'happy', 'For nearly': 'happy' }
  },
  'Humayan': {
    skin: 'tan', jaw: 'soft', nose: 'straight', hair: BLACK, moustache: true, eyeW: 11,
    body: robe(['#6c1c40', '#b8386c', '#e0689c'], '#f4d868', '#fffaf0'),
    hat: under(jewel(turban(['#8c3c58', '#e8a0b8', '#fff0f4'], '#f4d868'), '#48b8b0', '#fffaf0')),
    moods: { 'I am Humayan': 'happy', 'Father is': 'worried', 'They say': 'worried', 'Delhi': 'happy' }
  },
  "Babur's Scribe": {
    skin: 'light', jaw: 'narrow', nose: 'long', hair: BROWN, beard: 'goatee', glasses: '#4c3020', eyeW: 9, lidded: true,
    body: robe(['#2c2c58', '#444490', '#6868bc'], '#c8c4dc'),
    hat: under(turban(['#a8a4bc', '#f1ece0', '#fffaf0'], '#2c58a8')),
    item: B => { B.P('#fff4e0', [[6, 76], [30, 72], [32, 90], [8, 92]]); for (const y of [80, 84, 88]) B.L('#2a1224', [[10, y], [26, y - 3]]); B.L('#6c4420', [[30, 90], [36, 72]], 3); B.L('#2a1224', [[36, 72], [38, 66]], 3, 1); },
    moods: { 'I will write': 'worried' }
  },
  'Old Companion': {
    skin: 'tan', jaw: 'gaunt', nose: 'hooked', hair: WHITE, beard: 'long', old: true, lidded: true,
    body: armour(['#3c342c', '#6c6050', '#948870']),
    hat: turban(['#8c8498', '#d8d0dc', '#fffaf0'], '#a82830'),
    moods: { 'We were driven': 'sad', 'He wanted': 'sad' }
  },
  'Musketeer': {
    skin: 'light', jaw: 'long', nose: 'broad', hair: BROWN, moustache: 'big', thick: true,
    body: B => { tunic(B, ['#4c1420', '#8c2838', '#b84450']); B.L('#e8dcc0', [[18, 68], [66, 90]], 4); for (const x of [30, 38, 46, 54]) B.D('#f4d868', x, 72 + (x - 18) * 0.45, 2, 4); },
    hat: khud(),
    item: B => { B.L('#6c4420', [[80, 92], [70, 36]], 4); B.L('#2a1224', [[66, 38], [74, 34]], 5); },
    moods: { 'Load, aim': 'angry' }
  },
  // ------------------------------------------------------------ Istanbul
  'Market Inspector': {
    skin: 'tan', jaw: 'long', nose: 'long', hair: GREY, beard: 'jaw', moustache: true, lidded: true, glasses: '#4c3020', eyeW: 9,
    body: vestOver(['#2c4c3c', '#48806c', '#70a890'], ['#14283c', '#284c70']),
    hat: under(kavuk(SILKW, '#c8262c')),
    item: B => { B.L('#6c4420', [[70, 76], [84, 76]], 2); B.L('#c8a064', [[77, 76], [77, 66]], 2); B.O(BRASS[1], 70, 84, 6, 3); B.O(BRASS[1], 85, 84, 6, 3); B.L('#c8a064', [[70, 78], [70, 82]]); B.L('#c8a064', [[85, 78], [85, 82]]); },
    moods: { 'Every false': 'happy', 'Odd thing': 'worried' }
  },
  'Spice Seller': {
    skin: 'brown', jaw: 'wide', nose: 'broad', hair: BLACK, moustache: true, thick: true, earring: GOLD,
    body: robe(['#8c3c10', '#d8681c', '#f49c48'], '#6c1420', '#fff0a0'),
    hat: turban(['#a83c10', '#e8802e', '#f8b468'], '#fff0a0'),
    item: B => { B.B('#a87c48', [[62, 78], [86, 78], [82, 90], [66, 90]]); for (const [x, y, c] of [[67, 76, '#d8402c'], [74, 74, '#f4c838'], [81, 76, '#8c4c24'], [71, 78, '#6c8c2c']]) B.O(c, x, y, 3.4); },
    moods: { 'Pepper and cloves': 'happy', 'Spices from': 'happy' }
  },
  'Ivory Seller': {
    skin: 'deep', jaw: 'round', nose: 'broad', hair: BLACK, moustache: true, earring: GOLD,
    body: drape(['#1c4c3c', '#2c8058', '#54ac74'], ['#f1ece0', '#fffaf0']),
    hat: skullC(['#6c1420', '#b8242c', '#e04c40']),
    item: tusk,
    moods: { 'Ivory from': 'happy', 'All the way': 'happy' }
  },
  'Russian Trader': {
    skin: 'rosy', jaw: 'round', nose: 'small', hair: GINGER, beard: 'full', thick: true,
    body: robe(['#3c2418', '#6c4428', '#8c6038'], '#c0a070', '#c0a070'),
    hat: furTop(['#3c2a1c', '#6a4c34', '#a07c58'], ['#6c5c4c', '#d8ccb8', '#fffaf0']),
    item: B => { B.B('#6c4a34', [[56, 74], [78, 70], [86, 80], [78, 92], [60, 90]]); B.L('#c8a064', [[62, 78], [80, 76]]); },
    moods: { 'Forest products': 'happy' }
  },
  'Carpet Seller': {
    skin: 'tan', jaw: 'narrow', nose: 'hooked', hair: BLACK, beard: 'goatee', moustache: true,
    body: robe(['#18304c', '#2c5080', '#4878b0'], '#c8262c'),
    hat: skullC(['#6c4420', '#c89050', '#f0c880']),
    item: B => { B.B('#a82830', [[2, 74], [26, 66], [34, 86], [10, 94]]); B.L('#f4d868', [[8, 76], [28, 70]], 2); B.L('#2c5080', [[10, 84], [30, 78]], 2); B.O('#f4d868', 18, 80, 2.4); },
    moods: { 'Fine carpets': 'happy', 'The Persians': 'happy' }
  },
  'Jewish Merchant': {
    skin: 'light', jaw: 'long', nose: 'hooked', hair: GREY, beard: 'long', old: true, lidded: true,
    body: vestOver(['#6c6044', '#a8986c', '#d0c098'], ['#14283c', '#284c70']),
    hat: under(turban(['#142848', '#24448c', '#4068bc'], '#8c88a4')),
    item: B => { B.B('#8a5434', [[60, 76], [84, 72], [86, 90], [62, 92]]); B.O(GOLD, 70, 82, 3.4); B.O(GOLD, 78, 84, 3.4); },
    moods: { 'My cousins': 'happy', 'We are dhimmis': 'neutral' }
  },
  'Janissary': {
    skin: 'light', jaw: 'square', nose: 'straight', hair: BROWN, moustache: 'big', thick: true,
    body: B => { tunic(B, ['#14283c', '#284c70', '#4078a4']); B.L(GOLD, [[34, 66], [46, 80], [58, 66]], 2); B.L('#a82830', [[16, 87], [76, 86]], 6); B.O(BRASS[1], 46, 87, 4); },
    hat: bork,
    item: B => { B.L('#6c4420', [[82, 92], [72, 38]], 4); B.L('#2a1224', [[68, 40], [76, 36]], 5); },
    moods: { 'I was taken': 'sad', 'The sultan\'s recruiters': 'neutral', 'Think you know': 'happy', 'Change the army': 'angry' }
  },
  'Coffeehouse Poet': {
    skin: 'tan', jaw: 'soft', nose: 'small', hair: BLACK, moustache: true, beard: 'goatee', lidded: true,
    body: vestOver(['#6c3c58', '#a8688c', '#d098b8'], ['#14283c', '#3c5c84'], '#f4d868'),
    hat: under(flatTurban(['#6c3c58', '#a8688c', '#d098b8'], '#f4d868')),
    item: B => { B.B('#fffaf0', [[66, 82], [82, 82], [80, 90], [68, 90]]); B.L('#6c3c20', [[68, 84], [80, 84]], 2); B.L('#fffaf0', [[72, 80], [74, 74]], 1); },
    moods: { 'Come into': 'happy', 'And smoke': 'happy', 'We write': 'happy' }
  },
  'Guild Officer': {
    skin: 'brown', jaw: 'wide', nose: 'broad', hair: GREY, beard: 'full', old: true, thick: true,
    body: robe(['#3c2418', '#6c4428', '#8c6038'], '#c89050', '#e8c474'),
    hat: turban(['#2c4c3c', '#48806c', '#70a890'], '#c8a064'),
    item: B => { B.L('#6c4420', [[78, 92], [78, 60]], 4); B.O(BRASS[1], 78, 58, 4); B.L(BRASS[2], [[74, 58], [82, 58]]); }
  },
  'Chronicler': {
    skin: 'light', jaw: 'narrow', nose: 'long', hair: SALT, beard: 'wisp', old: true, glasses: '#4c3020', eyeW: 9, lidded: true,
    body: robe(['#3c2858', '#6c4c98', '#9878c8'], '#fffaf0'),
    hat: under(kavuk(['#6c5c70', '#d8d0dc', '#fffaf0'], '#8c6c24')),
    item: B => book(B, ['#4c1420', '#8c2838'], 58, 70),
    moods: { 'The Suleymaniye': 'happy', 'I once saw': 'happy', 'A chronicler': 'neutral' }
  },
  'Galley Captain': {
    skin: 'tan', jaw: 'square', nose: 'hooked', hair: BLACK, moustache: 'big', beard: 'jaw', thick: true,
    body: B => { vestOver(['#6c1420', '#a82830', '#d04850'], ['#14283c', '#284c70'])(B); sashP(B, '#f4d868'); },
    hat: (H, h) => { headcloth(['#1c4c80', '#3c80b8', '#78b4dc'], true)(H, h); },
    item: B => { B.L('#6c4420', [[8, 92], [20, 58]], 4); B.B('#c8c4dc', [[14, 56], [26, 52], [28, 62], [18, 64]]); },
    moods: { 'But in 1571': 'sad', 'Ramming': 'happy' }
  },
  'Old Wall Guard': {
    skin: 'tan', jaw: 'gaunt', nose: 'broad', hair: GREY, moustache: 'big', old: true, thick: true,
    body: armour(['#44382c', '#6a5a4a', '#8c7c68']),
    hat: khud(['#3c3a4c', '#6c6884', '#a8a4bc']),
    item: B => { B.L('#6c4420', [[8, 92], [18, 48]], 4); B.P('#a8a4bc', [[14, 48], [18, 36], [22, 48]]); },
    moods: { 'My grandfather': 'neutral', 'A gun so big': 'surprised' }
  },
  "Grand Vizier's Clerk": {
    skin: 'light', jaw: 'round', nose: 'small', hair: BROWN, moustache: true, eyeW: 11, lidded: true,
    body: robe(['#18304c', '#2c5080', '#4878b0'], '#c8c4dc'),
    hat: under(kavuk(['#6c7c90', '#d0e0e8', '#fffaf0'], '#2c58a8')),
    item: B => { B.P('#fff4e0', [[60, 74], [82, 72], [84, 90], [62, 92]]); B.L('#2a1224', [[64, 80], [80, 78]]); B.L('#2a1224', [[64, 85], [80, 83]]); B.O('#c8262c', 80, 90, 3); },
    moods: { 'I wonder': 'worried', 'Princes': 'worried' }
  },
  // ------------------------------------------------------------ Isfahan
  'Shah Abbas the Great': {
    skin: 'tan', jaw: 'long', nose: 'hooked', hair: BLACK, moustache: 'big', thick: true, lidded: true, earring: '#fffaf0',
    body: B => { robe(['#4c1c58', '#8e3fa8', '#ac60c4'], GOLD, '#fff0a0')(B); beads(B, ['#fffaf0', GOLD], 2.2, 7); },
    hat: under(jewel(turban(['#8c1c24', '#c8262c', '#e85c4c'], GOLD), '#48b8b0', '#fffaf0')),
    moods: { 'I am Abbas': 'happy', 'My workshops': 'happy', 'A carpet worthy': 'happy', 'East from here': 'neutral' }
  },
  'Silk Weaver': {
    skin: 'tan', jaw: 'soft', nose: 'small', hair: BLACK, female: true, earring: GOLD,
    body: robe(['#3c1858', '#6c3c98', '#9c68c8'], '#f4d868', '#fffaf0'),
    hat: wrap(['#c8a020', '#f8d048', '#fff4a8'], '#8c2838', [48, 5]),
    item: B => { B.L('#fff0a0', [[66, 92], [74, 70]], 3); B.L('#f4c838', [[74, 92], [82, 72]], 3); B.L('#c8262c', [[82, 92], [88, 74]], 3); },
    moods: { 'Silk for': 'happy', 'The shah\'s': 'happy' }
  },
  'Carpet Master': {
    skin: 'tan', jaw: 'wide', nose: 'straight', hair: GREY, beard: 'full', old: true, thick: true, lidded: true,
    body: robe(['#18304c', '#2c5080', '#4878b0'], '#c8262c'),
    hat: under(turban(['#8c3c10', '#d89c3c', '#f4c864'], '#2c5080')),
    item: B => { B.B('#a82830', [[58, 78], [84, 72], [88, 92], [62, 94]]); for (const [x, y, c] of [[68, 82, '#f4d868'], [76, 80, '#2c5080'], [74, 88, '#f4d868'], [82, 86, '#1c6c58']]) B.D(c, x, y, 4, 3); },
    moods: { 'Beautiful': 'happy' }
  },
  'Slave Regiment Officer': {
    skin: 'light', jaw: 'square', nose: 'straight', hair: BROWN, moustache: 'big', thick: true,
    body: armour(['#4c1420', '#8c2838', '#b84450']),
    hat: baton(['#6c1420', '#e8e4d8', '#fffaf0']),
    item: B => { B.L('#2a1224', [[82, 92], [80, 56]], 4); B.L(GOLD, [[76, 72], [86, 74]], 3); },
    moods: { 'I was captured': 'sad', 'Now I lead': 'neutral' }
  },
  'Sherley Brother': {
    skin: 'rosy', jaw: 'long', nose: 'straight', hair: BROWN, beard: 'goatee', moustache: true, iris: '#2c5080',
    body: B => { doublet(['#3c1424', '#6c2038', '#94384c'])(B); ruff(B); },
    hat: (H, h) => { sleek(H, h); brimP(['#24201c', '#40342c'], GOLD, '#fffaf0')(H, h); },
    item: B => { B.L('#6c4420', [[8, 92], [20, 62]], 5); B.O('#4a4660', 20, 60, 6); B.O('#8c88a4', 18, 58, 2.4); },
    moods: { 'My brother': 'happy', 'Test yourself': 'happy', 'Persians had': 'happy' }
  },
  'Miniature Painter': {
    skin: 'tan', jaw: 'narrow', nose: 'long', hair: BLACK, beard: 'wisp', moustache: true, glasses: '#4c3020', eyeW: 9, lidded: true,
    body: robe(['#1c4c44', '#2f7d6d', '#48a48c'], '#fff0a0'),
    hat: under(turban(['#243c64', '#3c64a8', '#6c94d0'], '#f4d868')),
    item: B => { B.P('#fff4e0', [[60, 70], [84, 68], [86, 90], [62, 92]]); B.B('#d8a878', [[68, 76], [74, 72], [78, 78], [72, 84]]); B.L('#c8262c', [[64, 88], [82, 86]], 2); B.L('#2a1224', [[88, 82], [78, 70]], 2, 1); },
    moods: { 'Hold your breath': 'worried' }
  },
  'Mullah': {
    skin: 'tan', jaw: 'gaunt', nose: 'straight', hair: WHITE, beard: 'long', old: true, lidded: true,
    body: B => { habit(['#141c3c', '#243478', '#4054a8'])(B); },
    hat: under(turban(['#14101a', '#2c2430', '#4c4258'], '#8c88a4')),
    item: B => book(B, ['#143c24', '#2c6c3c'], 58, 70),
    moods: { 'Look at the tiles': 'happy' }
  },
  'English Merchant': {
    skin: 'rosy', jaw: 'wide', nose: 'broad', hair: GINGER, beard: 'full', thick: true, iris: '#2c5080',
    body: B => { doublet(['#14283c', '#284c70', '#4078a4'])(B); B.B('#fffaf0', [[32, 66], [46, 74], [60, 66], [54, 72], [46, 70], [38, 72]]); },
    hat: (H, h) => { shaggy(H, h); H.B('#241c30', [[26, 24], [28, 4], [44, 2], [62, 4], [64, 24]]); H.B('#3c3048', [[16, 28], [30, 21], [62, 21], [78, 28], [44, 29]]); H.L('#c89418', [[28, 20], [46, 17], [63, 20]], 3); },
    item: B => { B.B('#8a5434', [[62, 74], [88, 70], [90, 90], [64, 92]]); B.L('#c8a064', [[64, 80], [88, 76]], 2); },
    moods: { 'The shah wants': 'happy', 'Silk and carpets': 'happy' }
  },
  'Woman Trader': {
    skin: 'brown', jaw: 'round', nose: 'small', hair: BLACK, female: true, earring: GOLD,
    body: B => { robe(['#8c1c40', '#d83c6c', '#f870a0'], '#f4d868', '#fffaf0')(B); beads(B, [GOLD, '#48b8b0'], 2.2, 8); },
    back: fall,
    hat: veilCap(['#28486c', '#3f6fa8', '#6090c8'], GOLD),
    moods: { 'Travelers stare': 'happy', 'I trade': 'happy', 'Most women': 'sad' }
  },
  'Gardener': {
    skin: 'brown', jaw: 'round', nose: 'broad', hair: GREY, old: true, stubble: true,
    body: B => { tunic(B, ['#3c5424', '#6a8a3a', '#8cac54']); B.L('#c8a064', [[16, 88], [74, 86]], 5); },
    hat: (H, h) => { H.cut(23); H.P('#c89c50', [[12, 30], [44, 2], [78, 28], [46, 24]]); H.P('#e8c474', [[44, 3], [76, 27], [52, 22]]); for (const x of [22, 34, 56, 68]) H.L('#8c6830', [[44, 4], [x, 27]]); },
    item: B => { B.L('#6c4420', [[78, 92], [70, 52]], 3); B.O('#d8402c', 66, 62, 4); B.O('#f06c8c', 74, 58, 3.4); B.L('#3c5424', [[70, 52], [66, 62]]); },
    moods: { 'Mind the roses': 'happy', 'Cool, green': 'happy' }
  },
  'Rest House Keeper': {
    skin: 'tan', jaw: 'round', nose: 'broad', hair: BLACK, moustache: true, thick: true, stubble: true,
    body: robe(['#584438', '#8c7058', '#ac9070'], '#8c2838', '#fff0a0'),
    hat: skullC(['#6c1c20', '#a83028', '#d0582c']),
    item: B => { B.B('#c8a064', [[64, 74], [74, 70], [78, 90], [66, 92]]); B.L('#6c4420', [[66, 70], [74, 66]], 3); B.B('#48b8b0', [[72, 74], [84, 78], [80, 90], [72, 88]]); },
    moods: { 'More travelers': 'happy', 'The eastern road': 'happy' }
  },
  // ------------------------------------------------------------ the Mughal court
  'Shah Jahan': {
    skin: 'tan', jaw: 'soft', nose: 'hooked', hair: BLACK, beard: 'jaw', moustache: true, lidded: true, earring: '#fffaf0',
    body: B => { robe(['#b8a888', '#f1ece0', '#fffaf0'], '#c8262c', GOLD)(B); beads(B, ['#fffaf0', '#c8262c', '#48b8b0'], 3, 8); },
    hat: under(jewel(turban(['#8c6c24', '#f4d868', '#fff4a8'], '#c8262c'), '#c8262c', '#fffaf0')),
    moods: { 'Welcome to my court': 'happy', 'Cold, sweet': 'happy', 'And take this': 'happy', 'I built the Taj': 'sad', 'I planned a tomb': 'sad' }
  },
  'Steward': {
    skin: 'brown', jaw: 'long', nose: 'long', hair: GREY, beard: 'jaw', moustache: true, lidded: true, old: true,
    body: robe(['#6c4420', '#a87830', '#d8a850'], '#6c1420', '#fff0a0'),
    hat: under(turban(['#142848', '#24448c', '#4068bc'], '#f4d868')),
    item: B => { B.L('#6c4420', [[8, 92], [18, 52]], 4); B.O(GOLD, 18, 50, 4); },
    moods: { 'Carry them': 'worried', 'Three ices': 'happy', 'Hurry': 'worried' }
  },
  'Ice Runner': {
    skin: 'brown', jaw: 'narrow', nose: 'small', hair: BLACK, eyeW: 11,
    body: B => { tunic(B, ['#8c8070', '#d8ccb0', '#fffaf0']); B.L('#4c3020', [[16, 70], [30, 92]], 4); },
    hat: (H, h) => { neat(H, h); H.L('#48b8b0', [[25, 28], [44, 21], [66, 27]], 4); },
    item: B => { B.B('#c8a064', [[60, 76], [84, 76], [80, 92], [64, 92]]); B.B('#e4f4fc', [[62, 76], [72, 70], [82, 76], [72, 80]]); B.L('#ffffff', [[66, 74], [72, 72]]); },
    moods: { 'Scented': 'happy', 'You still': 'worried' }
  },
  'Court Lady': {
    skin: 'tan', jaw: 'soft', nose: 'small', hair: BLACK, female: true, earring: GOLD,
    body: B => { robe(['#5c1c40', '#a83c78', '#d870a8'], GOLD, '#fff0a0')(B); beads(B, [GOLD, '#c8262c'], 2.4, 9); },
    back: fall,
    hat: veilCap(['#e8c8dc', '#8c3c78', '#c070a8'], GOLD),
    moods: { 'You beat me': 'surprised', 'A game': 'happy', 'Fetch the emperor': 'worried', 'Another game': 'happy' }
  },
  'Palace Dancer': {
    skin: 'brown', jaw: 'narrow', nose: 'small', hair: BLACK, female: true, earring: GOLD, eyeW: 11,
    body: B => { drape(['#0c6c5c', '#1c9c7c', '#48c4a4'], ['#8c1c40', '#c8386c'])(B); beads(B, [GOLD, '#c8262c', '#fffaf0'], 2.6, 7); },
    back: fall,
    hat: (H, h) => { bun(H, h); H.L(GOLD, [[25, 28], [44, 21], [66, 27]], 3); H.O('#c8262c', 38, 22, 2.4); H.O(GOLD, 26, 30, 2); },
    moods: { 'Today I am': 'happy' }
  },
  'Cotton Seller': {
    skin: 'brown', jaw: 'wide', nose: 'broad', hair: BLACK, moustache: true, thick: true, earring: GOLD,
    body: B => { plain(['#a8a4bc', '#f1ece0', '#fffaf0'], '#c8262c')(B); B.L('#c8262c', [[14, 86], [78, 84]], 4); },
    hat: turban(['#a8a4bc', '#f8f4e8', '#ffffff'], '#c8262c'),
    item: B => { B.B('#fffaf0', [[58, 72], [74, 66], [88, 72], [90, 86], [76, 92], [60, 86]]); B.B('#fffaf0', [[66, 66], [74, 60], [82, 66]]); B.L('#c8b0b4', [[64, 76], [82, 74]]); },
    moods: { 'Indian cotton': 'happy', 'They even use': 'happy' }
  },
  'Polo Player': {
    skin: 'tan', jaw: 'square', nose: 'straight', hair: BLACK, moustache: true, thick: true, eyeW: 11,
    body: B => { tunic(B, ['#8c1c24', '#d8302c', '#f06c4c']); B.L('#fffaf0', [[30, 66], [46, 78], [62, 66]], 3); B.L('#14283c', [[16, 84], [76, 84]], 4); },
    hat: (H, h) => { H.cut(23); short(H, h); H.L('#fffaf0', [[25, 29], [44, 22], [66, 28]], 5); H.L('#2c5080', [[25, 31], [44, 24], [66, 30]], 2); },
    item: B => { B.L('#c89050', [[86, 92], [76, 30]], 3); B.B('#6c4420', [[68, 26], [82, 22], [84, 32], [72, 34]]); },
    moods: { 'Polo was': 'happy', 'Elephant fights': 'happy', 'Next match': 'happy' }
  },
  'Francois Bernier': {
    skin: 'rosy', jaw: 'long', nose: 'long', hair: ['#4c3020', '#8a5434', '#a87c48', '#d8b078'], moustache: true, iris: '#2c5080', lidded: true,
    body: B => { plain(['#241c14', '#40342c', '#5c4c40'], '#fffaf0')(B); B.B('#fffaf0', [[34, 64], [46, 72], [58, 64], [52, 76], [40, 76]]); },
    hat: (H, h) => { H.cut(23); H.B(h[1], [[20, 52], [20, 22], [32, 10], [48, 8], [64, 12], [72, 24], [72, 54], [68, 64], [62, 40], [58, 28], [44, 23], [32, 28], [28, 42], [24, 66]]); for (const [x, y] of [[23, 40], [24, 54], [70, 42], [70, 56]]) H.O(h[2], x, y, 3.4); },
    item: B => { B.P('#fff4e0', [[6, 76], [30, 72], [32, 90], [8, 92]]); for (const y of [80, 84, 88]) B.L('#2a1224', [[10, y], [26, y - 3]]); B.L('#e8f0fc', [[32, 90], [38, 72]], 3, 1); },
    moods: { 'I am Francois': 'happy', 'But I see': 'sad', 'I write': 'happy' }
  },
  'Old Courtier': {
    skin: 'brown', jaw: 'gaunt', nose: 'hooked', hair: WHITE, beard: 'long', old: true, lidded: true,
    body: robe(['#3c342c', '#6c6050', '#948870'], '#8c6c24', '#f4d868'),
    hat: under(turban(['#8c8498', '#e8e4f0', '#fffaf0'], '#8c6c24')),
    item: B => staff(B, 80, BRWN, null),
    moods: { 'As a boy': 'happy', 'He could not': 'happy', 'He even': 'sad', 'And he banned': 'sad' }
  },
  'Rajput Prince': {
    skin: 'brown', jaw: 'square', nose: 'straight', hair: BLACK, moustache: 'big', thick: true, earring: '#fffaf0', lidded: true,
    body: B => { robe(['#8c3c10', '#e8802e', '#f8b468'], '#fffaf0', '#fff0a0')(B); beads(B, ['#fffaf0'], 2.4, 7); },
    hat: under(flatTurban(['#6c1420', '#c8262c', '#e85c4c'], GOLD)),
    item: B => { B.L('#2a1224', [[82, 92], [70, 52]], 4); B.L(GOLD, [[66, 66], [84, 68]], 3); B.L('#c8c4dc', [[70, 54], [64, 40]], 3, 1); },
    moods: { 'My family': 'happy', 'We hold': 'neutral' }
  },
  'Marble Inlayer': {
    skin: 'tan', jaw: 'round', nose: 'straight', hair: GREY, beard: 'goatee', old: true, glasses: '#4c3020', eyeW: 9,
    body: B => { tunic(B, ['#a8a4bc', '#e8e4f0', '#fffaf0']); B.P('#6c5c70', [[26, 80], [64, 80], [68, 92], [22, 92]]); },
    hat: skullC(['#a8a4bc', '#f1ece0', '#fffaf0']),
    item: B => { B.P('#d8d0dc', [[60, 74], [86, 72], [88, 90], [62, 92]]); B.O('#c8262c', 68, 80, 3); B.O('#2c5080', 76, 84, 3); B.O('#1c9c7c', 82, 78, 2.6); B.L('#a8a4bc', [[10, 90], [24, 70]], 4); },
    moods: { 'Persian builders': 'neutral', 'Domes, arches': 'happy' }
  },
  'Portuguese Envoy': {
    skin: 'light', jaw: 'long', nose: 'long', hair: BROWN, moustache: true, beard: 'goatee', lidded: true,
    body: B => { doublet(['#4c1018', '#8c1c28', '#b0303c'])(B); ruff(B); },
    hat: (H, h) => { sleek(H, h); brimP(['#14101a', '#2c2430'], '#c8262c', '#fffaf0')(H, h); },
    item: B => scroll(B, 62, 66, '#c8262c'),
    moods: { 'The Mughal army': 'sad', 'Our ships': 'worried', 'We bring': 'worried' }
  },
  'Court Painter': {
    skin: 'tan', jaw: 'narrow', nose: 'small', hair: BLACK, moustache: true, beard: 'goatee', lidded: true, eyeW: 9,
    body: B => { robe(['#1c4c44', '#2f7d6d', '#48a48c'], '#8c2838', '#fff0a0')(B); B.O('#c8262c', 28, 86, 2); B.O('#2c58a8', 34, 90, 2); },
    hat: under(turban(['#4c1c58', '#8e3fa8', '#c088d8'], '#f4d868')),
    item: B => { B.P('#fff4e0', [[58, 68], [84, 66], [86, 90], [60, 92]]); B.P('#e8c474', [[62, 71], [82, 69], [83, 87], [63, 89]]); B.O('#c8262c', 70, 78, 3.4); B.O('#2c58a8', 78, 82, 3); B.L('#6c4420', [[88, 90], [80, 72]], 2, 1); },
    moods: { 'See the Europeans': 'happy', 'Jahangir': 'happy' }
  },

  // townsfolk
  'Camp Scholar': folk('tan narrow hooked grey full mo old', 'robe #3f3a6a #c9a860', 'turban #e8e0d4 #3f3a6a', 'pen', { 'Three great Muslim empir': 'happy', 'Each rose in lands broke': 'sad' }),
  'Guild Craftsman': folk('tan wide broad black full mo', 'apron #7a5a3a #e8b84a', 'turban #7a2f3a #e8b84a', 'hammer'),
  'Shopkeeper': folk('tan round straight dark f ear', 'drape #d6432e #2f7a5a', 'scarf #e8b84a #2f5fa8', 'scroll #2f7a5a', { 'Shah Abbas laid out a gr': 'happy' }),
  'Carpet Merchant': folk('tan soft hooked black bigmo thick', 'robe #7a2f3a #e8b84a', 'turban #efe6d8 #7a2f3a', 'cloth #a8303c'),
  'Silk Official': folk('light long straight auburn mo', 'armor #2f5fa8 #c8262c', 'turban #f4f1e8 #c8262c', 'silk'),
  'Loom Worker': folk('tan narrow small black f wide', 'wrap #3fb5a8 #f4f1e8', 'scarf+long #f4f1e8 #3fb5a8', 'shuttle #e8607c'),
  'Rajput Noble': folk('brown square straight black bigmo ear', 'coat #e8802e #f4d03f', 'pagri #c8262c #f4d03f', 'sword', { 'Akbar married into Rajpu': 'worried' })
};

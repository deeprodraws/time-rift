// Chapter 5's faces (the Muslim world: coffee in the Yemeni hills, Abbasid
// Baghdad, the Delhi sultanate and the spread of Islam to Southeast Asia).
// Framing and emotions come from rig.js, shared clothes and hair from cast16.js.
// moods: how a line starts -> which face (else neutral).
import { tonsure, topknot, sleek, short, shaggy, bun, cap } from '../cast16.js';
import { BLACK, BROWN, GREY, GINGER, FAIR, GOLD, tunic, wrapRobe, plain, drape, armour, habit, hairCap } from '../cast16.js';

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
// the Song official's black cap with its two long stiff wings
const futou = hat(H => {
  H.L('#14101a', [[28, 15], [6, 13]], 4); H.L('#14101a', [[62, 15], [78, 13]], 4);
  H.O('#14101a', 6, 13, 3, 2.4); H.O('#14101a', 78, 13, 3, 2.4);
  H.B('#1c1424', [[25, 27], [26, 14], [33, 9], [57, 9], [64, 14], [66, 27], [46, 23]]);
  H.B('#2c2038', [[34, 10], [36, 2], [56, 2], [58, 10]]);
  H.L('#48385c', [[38, 4], [53, 4]], 2);
  H.L('#48385c', [[26, 22], [44, 19], [64, 22]], 2);
});
// the scholar's tall square gauze cap
const scholarCap = hat(H => {
  H.P('#1c2030', [[28, 25], [29, 3], [61, 1], [64, 25]]);
  H.P('#343c54', [[46, 3], [59, 2], [61, 20], [48, 20]]);
  H.L('#0c0c18', [[37, 3], [37, 21]], 2);
  H.B('#1c2030', [[24, 28], [25, 19], [45, 17], [65, 19], [67, 28], [46, 23]]);
  H.L('#e8e4f0', [[26, 26], [45, 22], [65, 26]], 2);
});
// a soft black cap tied at the back, two short tails hanging
const softCap = (c) => hat(H => {
  H.B(c[1], [[24, 28], [25, 16], [34, 9], [48, 6], [62, 10], [67, 18], [67, 28], [46, 23]]);
  H.B(c[2], [[36, 10], [50, 8], [60, 12], [46, 13]]);
  H.L(c[0], [[25, 25], [44, 20], [66, 25]], 4);
  H.B(c[0], [[64, 18], [76, 22], [78, 34], [72, 32], [70, 26], [64, 24]]);
});
// a wide low hat of woven bamboo, lacquered yellow
const brimHat = hat(H => {
  H.B('#c79a2e', [[28, 24], [30, 10], [38, 5], [52, 5], [60, 10], [63, 24]]);
  H.B('#f4d468', [[44, 7], [53, 8], [58, 14], [48, 13]]);
  H.L('#b0303a', [[29, 18], [45, 15], [62, 18]], 4);
  H.B('#c79a2e', [[6, 27], [20, 19], [45, 16], [70, 19], [84, 27], [68, 29], [45, 25], [22, 29]]);
  H.L('#f4d468', [[12, 25], [28, 19], [50, 17], [74, 23]], 2);
  H.L('#8c6420', [[14, 27], [30, 25], [45, 23], [62, 25], [78, 27]]);
});
// the Song soldier's iron helmet: a knob and red tassel, lacquered flaps at the neck
const songHelmet = hat(H => {
  H.B('#4a4660', [[58, 20], [67, 26], [70, 44], [63, 46], [60, 34]]);
  H.L('#8c88a4', [[61, 29], [68, 32]]); H.L('#8c88a4', [[62, 37], [69, 39]]);
  H.L('#c8262c', [[63, 45], [70, 43]], 2);
  H.B('#6c6884', [[23, 27], [26, 13], [36, 6], [46, 4], [58, 7], [66, 15], [68, 27], [46, 23]]);
  H.B('#a8a4bc', [[46, 7], [56, 9], [62, 16], [52, 13]]);
  H.L(GOLD, [[24, 25], [36, 21], [52, 20], [67, 25]], 3);
  H.L('#4a4660', [[45, 5], [45, 19]], 2);
  H.O(GOLD, 45, 4, 3, 2.4);
  H.B('#c8262c', [[45, 3], [48, -1], [58, 0], [55, 4], [50, 2]]);
});
// the Byzantine conical helmet with a curtain of mail at the neck
const mailHelmet = hat(H => {
  H.B('#6c6884', [[58, 20], [70, 26], [74, 44], [68, 56], [62, 54], [63, 40], [60, 30]]);
  for (let y = 27; y < 52; y += 4) for (let x = 63 + (y % 8 ? 2 : 0); x < 72; x += 4) H.D('#b8b4cc', x, y, 2, 2);
  H.B('#8c88a4', [[24, 26], [28, 14], [38, 6], [45, -1], [52, 6], [62, 14], [67, 26], [46, 23]]);
  H.B('#c8c4dc', [[46, 3], [53, 9], [60, 16], [50, 13]]);
  H.L(BRASS[1], [[24, 25], [36, 21], [52, 20], [66, 24]], 4);
  H.L('#4a4660', [[45, 0], [43, 19]]);
});
// the steppe cap of the Seljuks: a tall felt crown in a thick band of fur
const sharbush = hat(H => {
  H.B('#8c2838', [[27, 22], [29, 10], [38, 4], [45, -1], [53, 4], [61, 10], [64, 22]]);
  H.B('#b04450', [[46, 2], [54, 7], [59, 16], [49, 14]]);
  H.P(GOLD, [[42, 8], [47, 8], [46, 16], [43, 16]]); H.O('#48b8b0', 44, 12, 2);
  H.B('#6a4a2a', [[19, 29], [20, 18], [30, 15], [44, 14], [60, 15], [70, 19], [71, 30], [58, 25], [44, 23], [30, 25]]);
  for (const [x, y] of [[24, 21], [31, 18], [39, 19], [48, 17], [56, 19], [64, 21], [68, 26]]) H.L('#a08058', [[x, y], [x + 3, y + 3]], 2, 1);
});
// a tall court cap with an embroidered band
const tallCap = (c, band, gem = '#b8243c') => hat(H => {
  H.P(c[1], [[26, 25], [29, 3], [46, 0], [62, 3], [65, 25]]);
  H.P(c[2], [[50, 3], [60, 5], [62, 17], [52, 17]]);
  H.L(c[0], [[29, 5], [46, 2], [62, 5]], 3);
  H.L(band, [[26, 22], [38, 18], [54, 18], [65, 22]], 6);
  H.O(gem, 42, 19, 3); H.D('#ffd8d0', 41, 18);
});
// a felt cap with a rolled band
const feltCap = (c, roll) => hat(H => {
  H.B(c[1], [[25, 26], [27, 13], [36, 7], [52, 6], [62, 11], [68, 8], [73, 13], [66, 18], [66, 27]]);
  H.B(c[2], [[40, 9], [53, 9], [61, 15], [50, 13]]);
  H.L(roll[0], [[24, 26], [36, 21], [52, 21], [67, 26]], 7);
  H.L(roll[1], [[25, 25], [36, 20], [52, 20], [66, 25]], 3);
});
// a high rounded cap stitched in zigzags
const zigzagCap = (c, stitch) => hat(H => {
  H.B(c[1], [[24, 27], [24, 12], [31, 3], [45, -1], [59, 3], [66, 12], [67, 27], [46, 23]]);
  H.B(c[2], [[46, 2], [57, 5], [63, 13], [52, 10]]);
  for (let x = 26; x < 62; x += 8) { H.L(stitch, [[x, 20], [x + 4, 13]], 2); H.L(stitch, [[x + 4, 13], [x + 8, 20]], 2); }
  H.L(c[0], [[25, 24], [40, 20], [54, 20], [66, 25]], 4);
});
// a full cap bound with a striped cloth
const boundCap = c => hat(H => {
  H.B(c[1], [[26, 24], [23, 13], [32, 6], [46, 8], [60, 4], [69, 12], [66, 24], [46, 21]]);
  H.B(c[2], [[50, 8], [60, 7], [65, 13], [55, 12]]);
  H.B('#e8dcc0', [[22, 28], [23, 19], [36, 15], [54, 15], [68, 20], [69, 29], [46, 23]]);
  H.L('#3f6fa8', [[24, 22], [36, 18], [54, 18], [67, 23]], 2);
  H.L('#8c2838', [[24, 25], [36, 21], [54, 21], [68, 26]]);
});
// a merchant's soft cap that folds over to one side
const foldCap = c => hat(H => {
  H.B(c[1], [[25, 26], [24, 14], [34, 6], [50, 4], [66, 9], [78, 20], [80, 34], [72, 36], [68, 24], [66, 27], [46, 23]]);
  H.B(c[2], [[36, 8], [50, 6], [64, 11], [50, 12]]);
  H.L(c[0], [[62, 14], [72, 24], [75, 34]], 2);
  H.L(GOLD, [[25, 24], [40, 20], [54, 20], [66, 25]], 4);
});
// the tall fur cap of Rus'
const furHat = hat(H => {
  H.B('#8c2838', [[28, 20], [32, 6], [46, 2], [58, 6], [63, 20]]);
  H.L(GOLD, [[45, 3], [45, 15]], 2);
  H.B('#8a6a4a', [[20, 29], [20, 16], [30, 12], [46, 13], [62, 12], [71, 17], [70, 30], [56, 24], [34, 24]]);
  for (const [x, y] of [[23, 18], [30, 15], [38, 17], [47, 16], [55, 17], [63, 15], [68, 21], [25, 24]]) H.L('#c0a070', [[x, y], [x + 2, y + 4]], 2, 1);
});
// a monk's black hood over the head, falling to the shoulders
const cowl = (H, h) => {
  H.cut(24);
  H.B('#181420', [[18, 62], [19, 20], [30, 8], [46, 4], [64, 9], [74, 24], [76, 46], [80, 68], [66, 72], [60, 56], [61, 28], [44, 23], [30, 26], [25, 38], [27, 58]]);
  H.B('#2c2838', [[32, 9], [46, 5], [62, 10], [71, 22], [58, 16], [42, 13]]);
  H.L('#48405c', [[24, 34], [30, 24], [44, 21], [60, 25], [63, 40], [65, 58]], 2);
  H.L('#c89c38', [[44, 9], [44, 17]], 2); H.L('#c89c38', [[40, 13], [48, 13]], 2);
};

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

// ---------------------------------------------------------------- the steppe
const FELT = ['#4a4038', '#8a7a64', '#b8a888'];
const FUR = ['#4c3a2c', '#8a6a4a', '#c0a070'];
const SNOW = ['#8c8498', '#d8d0dc', '#fffaf0'];
const IRON = ['#4a4660', '#8c88a4', '#e4e0f0'];
const bagsUnder = (H, col = '#6c5c70') => { H.L(col, [[47, 46], [52, 47], [57, 45]]); H.L(col, [[30, 46], [35, 46]]); };
// the Mongol deel: a wrap robe closed at the side, with a sash and a bright collar band
const deel = (t, sash = RED[1], collar = GOLD) => B => {
  wrapRobe(t)(B);
  B.L(collar, [[34, 66], [46, 80], [52, 92]], 2);
  B.L(sash, [[16, 87], [46, 91], [76, 86]], 6);
};
// a felt cap with a turned up brim of fur and a knob on top
const steppeHat = (c, fur, knob = RED[1]) => hat(H => {
  H.B(c[1], [[27, 22], [28, 11], [37, 4], [46, 1], [55, 4], [63, 11], [65, 22], [46, 20]]);
  H.B(c[2], [[47, 4], [56, 7], [61, 14], [52, 12]]);
  H.O(knob, 46, 2, 3, 2.6);
  H.B(fur[1], [[19, 29], [20, 18], [30, 15], [46, 14], [62, 15], [72, 18], [74, 28], [58, 25], [46, 24], [32, 25]]);
  for (const [x, y] of [[23, 20], [31, 17], [40, 17], [49, 16], [57, 17], [65, 18], [70, 23], [26, 25]]) H.L(fur[2], [[x, y], [x + 2, y + 4]], 2, 1);
});
// a rounded cap of boiled leather with a flap behind
const leatherCap = (c, trim = GOLD) => hat(H => {
  H.B(c[1], [[26, 26], [26, 14], [35, 7], [48, 5], [60, 9], [66, 18], [68, 27], [46, 23]]);
  H.B(c[2], [[40, 8], [52, 7], [60, 12], [49, 12]]);
  H.L(trim, [[26, 23], [38, 19], [54, 19], [67, 24]], 3);
  H.B(c[0], [[62, 22], [72, 28], [73, 40], [67, 38]]);
});
// the tall bark headdress a Mongol lady wore, with its crest of feathers
const boqta = (c, band) => hat(H => {
  H.L('#5c4434', [[44, 7], [40, 2]], 3); H.L('#fffaf0', [[46, 6], [47, 1]], 3);
  H.P(c[1], [[31, 25], [34, 5], [58, 5], [62, 25]]);
  H.P(c[2], [[50, 6], [57, 6], [59, 20], [52, 20]]);
  H.L(c[0], [[34, 6], [46, 4], [58, 6]], 3);
  H.L(band, [[31, 22], [46, 19], [62, 22]], 5);
  H.O('#48b8b0', 46, 20, 2.6);
});
// a hair braid hanging at the ear on each side, tied with bright cord
const sidebraid = (H, h, tie = '#c8262c') => {
  H.L(h[1], [[66, 36], [70, 50], [68, 66], [70, 78]], 7, 4);
  for (const y of [47, 55, 63]) H.L(h[0], [[65, y], [72, y + 3]]);
  H.L(tie, [[67, 72], [73, 71]], 3);
  H.L(h[1], [[27, 32], [20, 46], [20, 60]], 5, 3);
  H.L(tie, [[17, 58], [23, 57]], 2);
};
const bow = B => {
  B.L(WOOD[1], [[78, 48], [86, 66], [78, 90]], 4); B.L(WOOD[2], [[79, 51], [85, 66]]);
  B.L('#fffaf0', [[78, 48], [78, 90]]);
  hand(B, 82, 70, TANH);
};
const sabre = B => {
  B.L(STEEL[0], [[80, 72], [86, 38]], 7, 3); B.L(STEEL[2], [[80, 70], [85, 42]], 2, 1);
  B.L(BRASS[1], [[72, 72], [88, 76]], 5); B.L(LEATHER[1], [[80, 75], [77, 88]], 5);
  hand(B, 78, 82, TANH);
};
const pen = B => { B.L(WOOD[1], [[22, 90], [32, 66]], 3); B.L('#2a1224', [[32, 66], [35, 60]], 4, 1); hand(B, 26, 82, LIGHT); };
const WHITEROBE = ['#a89c84', '#e8dcc0', '#fffaf0'];
const GREYBLUE = ['#38485c', '#586c88', '#8098b4'];
const BONE = ['#a89478', '#e8dcc0', '#fffaf0'];

// ---------------------------------------------------------------- hats and things for the Muslim world
const GREYCLOTH = ['#3c3c44', '#6a6a76', '#9898a8'];
const HEMP = ['#6c5c44', '#a89870', '#d0c298'];
const INDIGO = ['#141c3c', '#243c6c', '#3c5c9c'];
const BLACKISH = ['#0c0814', '#24202c', '#4c4660'];
const SOOT = '#2c2428';
const sweatband = (H, col = '#f1ece0') => { H.L(col, [[26, 25], [36, 20], [52, 19], [66, 24]], 4); H.L(col, [[66, 24], [72, 29], [70, 36]], 3); };
const rough = (H, h, cloth = '#8a7a64') => { neat(H, h); sweatband(H, cloth); };
const shaven = (H, skin) => { H.B(skin, [[32, 17], [37, 10], [45, 8], [53, 10], [59, 17], [52, 14], [45, 13], [38, 14]]); };
// the tall black lambskin cap of Persia
const lambCap = (band = GOLD) => hat(H => {
  H.B('#241c28', [[25, 26], [26, 12], [34, 4], [46, 1], [58, 4], [66, 12], [67, 26], [46, 22]]);
  for (const [x, y] of [[30, 10], [38, 5], [48, 4], [57, 6], [63, 12], [34, 16], [44, 11], [54, 12], [61, 18], [31, 22]]) H.O('#463a50', x, y, 3.4, 3);
  H.D('#7a6c80', 42, 6, 3, 2); H.D('#7a6c80', 56, 9, 3, 2);
  H.L(band, [[25, 25], [38, 21], [54, 21], [67, 25]], 3);
});
// the Mevlevi dervish's tall felt hat
const sikke = (c = ['#4a3420', '#8a6a4a', '#b8946a']) => hat(H => {
  H.P(c[1], [[29, 25], [30, 2], [62, 2], [64, 25]]);
  H.P(c[2], [[50, 3], [60, 3], [62, 20], [52, 20]]);
  H.L(c[0], [[30, 4], [46, 3], [62, 4]], 2);
  H.L(c[0], [[29, 22], [46, 19], [64, 22]], 3);
});
// a Javanese batik cap with a bump behind
const blangkon = (c = ['#3c2a18', '#6c4a2c', '#a07c4c']) => hat(H => {
  H.O(c[1], 68, 22, 8, 8); H.O(c[0], 70, 24, 4, 5);
  H.B(c[1], [[26, 26], [27, 13], [38, 6], [54, 6], [64, 13], [67, 26], [46, 22]]);
  H.B(c[2], [[40, 8], [54, 8], [62, 14], [48, 12]]);
  H.L('#e8b84a', [[26, 23], [38, 19], [54, 19], [67, 24]], 3);
  for (const x of [34, 42, 50, 58]) H.D(c[0], x, 14 + (x % 3), 3, 2);
});
// the folded headcloth of the Malay court
const tanjak = (c, gold = '#f4d03f') => hat(H => {
  H.B(c[1], [[24, 27], [26, 15], [36, 9], [46, 8], [54, 2], [61, 9], [67, 20], [67, 28], [46, 23]]);
  H.B(c[2], [[36, 11], [48, 9], [58, 11], [46, 15]]);
  H.L(c[0], [[30, 20], [44, 11], [56, 4]], 2);
  H.L(gold, [[25, 25], [38, 21], [54, 21], [67, 25]], 3);
  for (const x of [32, 42, 52, 62]) H.D(gold, x, 22 - (x > 55 ? 1 : 0), 2, 2);
});
const oud = B => {
  B.L(WOOD[1], [[70, 70], [86, 40]], 4); B.L(WOOD[0], [[84, 42], [90, 38]], 4);
  B.O(WOOD[0], 70, 80, 13, 11); B.O('#c8904c', 69, 79, 11, 9); B.O(WOOD[0], 69, 79, 3);
  B.L('#fffaf0', [[69, 80], [85, 41]]);
  hand(B, 60, 84, LIGHT); hand(B, 78, 58, LIGHT);
};
const rug = B => {
  B.L('#8c2838', [[60, 92], [82, 62]], 17);
  B.L('#f4c864', [[57, 85], [72, 96]], 3); B.L('#f4c864', [[72, 65], [86, 76]], 3);
  B.L('#28486c', [[64, 75], [80, 87]], 4);
  B.O('#c8b080', 82, 62, 8.5); B.O('#8c2838', 82, 62, 5.5); B.O('#f4c864', 82, 62, 2.4);
  hand(B, 66, 83, TANH);
};
const jug = B => { B.B('#a8603c', [[62, 70], [74, 70], [78, 80], [76, 92], [60, 92], [58, 80]]); B.L('#d89050', [[62, 74], [62, 88]], 3); B.O('#a8603c', 68, 69, 5, 2.4); B.L('#fffaf0', [[78, 74], [88, 72]], 3); hand(B, 74, 88, TANH); };
const tray2 = (B, items) => { B.B(BRASS[1], [[54, 82], [88, 80], [84, 90], [58, 91]]); B.L(BRASS[2], [[56, 82], [86, 80]], 2); items(B); };
const sackb = (B, c) => { B.B(c[0], [[56, 70], [66, 64], [78, 68], [86, 82], [82, 94], [60, 94], [54, 82]]); B.B(c[1], [[60, 74], [68, 68], [78, 72], [80, 84], [74, 90], [62, 88]]); B.L(c[0], [[62, 66], [76, 66]], 3); B.D('#2c2420', 68, 78, 2, 3); };
const kris = B => { B.L('#4a4660', [[80, 90], [76, 74], [82, 62], [78, 48]], 4, 2); B.L('#e4e0f0', [[80, 88], [77, 74], [82, 62], [79, 50]]); B.L(BRASS[1], [[72, 88], [88, 90]], 4); B.L(WOOD[0], [[80, 90], [80, 96]], 5); hand(B, 80, 90, TANH); };

// ---------------------------------------------------------------- the cast
// ---- townsfolk items
const twBasket = B => { B.B(WOOD[1], [[56, 78], [88, 76], [83, 92], [61, 92]]); B.L(WOOD[2], [[57, 79], [87, 77]], 4); for (const x of [63, 70, 77]) B.L(WOOD[0], [[x, 82], [x + 1, 91]], 2); };
const twRope = B => { for (const [r, c] of [[11, '#8c6c44'], [7, '#c8a870'], [3, '#8c6c44']]) { const q = []; for (let i = 0; i <= 12; i++) q.push([72 + Math.cos(i / 12 * 6.3) * r, 80 + Math.sin(i / 12 * 6.3) * r * 0.8]); B.L(c, q, 3); } };
const twCloth = B => { B.B('#b8312a', [[54, 80], [86, 75], [90, 92], [58, 92]]); B.L('#f4d03f', [[56, 83], [87, 79]], 3); B.L('#f1ece0', [[58, 89], [89, 86]], 2); };
const WHITEY = ['#b8a8a8', '#f1ece0', '#fffaf0'];
const purseFolk = B => { B.B('#7c5434', [[62, 76], [69, 70], [76, 70], [83, 77], [81, 92], [64, 92]]); B.L('#382014', [[64, 76], [80, 76]], 3); B.O('#ffd25a', 72, 85, 3.4); };
const twTray = (B, cols) => { B.B(BRASS[1], [[54, 82], [88, 80], [84, 90], [58, 91]]); B.L(BRASS[2], [[56, 82], [86, 80]], 2); cols.forEach((c, i) => B.O(c, 63 + i * 9, 80, 4.5, 3.5)); };

export default {
  // ------------------------------------------------------------ coffee in the Yemeni hills
  'Sufi from Morocco': {
    skin: 'brown', jaw: 'narrow', nose: 'hooked', hair: BLACK, beard: 'full', moustache: true, iris: '#2a1224',
    body: B => { habit(['#5c4c40', '#8a7a6a', '#ac9c88'])(B); B.L(LEATHER[1], [[68, 68], [32, 92]], 5); },
    hat: under((H, h) => { turban(LINEN, '#2f7d6d')(H, h); tail(H.fit(1.14, 1.5), LINEN); }),
    item: lift(2, B => { B.L(WOOD[1], [[14, 94], [20, 48]], 4); B.O(BRASS[1], 20, 47, 3); hand(B, 16, 80, BRWN); }),
    moods: { 'I am a Sufi': 'happy', 'There I saw': 'surprised', 'So I tried': 'surprised', 'Some tell': 'happy' }
  },
  'The Healer': {
    skin: 'deep', jaw: 'soft', nose: 'small', hair: BLACK, stubble: true, beard: 'wisp', lidded: true,
    body: B => { plain(['#4c4438', '#7c7060', '#a89c84'], '#c8b8a8')(B); B.P('#8c5434', [[20, 78], [30, 76], [32, 86], [22, 88]]); },
    hat: (H, h) => rough(H, h, '#a89c84'),
    item: lift(4, B => { B.B(WOOD[0], [[58, 76], [86, 74], [82, 90], [64, 92]]); B.O('#3c2418', 72, 76, 14, 3.4); for (const x of [64, 72, 80]) B.O('#8c1c1c', x, 74, 2.6); hand(B, 58, 88, DEEP); }),
    moods: { 'They threw me': 'sad', 'I boiled': 'happy', 'Quiz time': 'happy', 'Sharp as': 'happy', 'Wrong.': 'angry', 'Exiled one': 'happy' }
  },
  'Stern Religious Leader': {
    skin: 'tan', jaw: 'gaunt', nose: 'long', hair: WHITE, beard: 'long', moustache: true, old: true, thick: true, lidded: true,
    body: B => { gown(BLACKCLOTH, '#c8b8a8')(B); B.L('#f1ece0', [[30, 68], [46, 76], [60, 68]], 3); },
    hat: under((H, h) => { turban(LINEN, '#14101a')(H, h); tail(H.fit(1.14, 1.5), LINEN); }),
    moods: { 'A strange black': 'angry', 'Hmph.': 'angry', 'Aha!': 'angry', 'I tried to ban': 'sad', 'I am watching': 'angry' }
  },
  'Dhow Captain': {
    skin: 'deep', jaw: 'long', nose: 'broad', hair: SALT, beard: 'jaw', moustache: 'big', thick: true,
    body: B => { plain(BLUE, '#f1ece0')(B); B.L('#c8262c', [[20, 84], [46, 90], [74, 82]], 7); },
    hat: under((H, h) => { flatTurban(['#801c24', '#b8312a', '#d85040'], '#f4c864')(H, h); tail(H.fit(1.14, 1.5), RED); }),
    moods: { 'My dhow is swift': 'happy', 'Ready? Then': 'happy' }
  },
  'Porter': {
    skin: 'brown', jaw: 'wide', nose: 'broad', hair: BLACK, stubble: true, eyeW: 11, thick: true,
    body: B => { plain(['#4c4438', '#7c7060', '#a89c84'])(B); B.D('#3c5c54', 22, 82, 10, 5); },
    hat: (H, h) => rough(H, h, '#c8b8a8'),
    item: lift(2, B => sackb(B, ['#a88c58', '#d8c088'])),
    moods: { 'Sacks of coffee': 'surprised', 'Every hour': 'surprised' }
  },
  'Pilgrim': {
    skin: 'tan', jaw: 'round', nose: 'small', hair: GREY, beard: 'full', old: true, lidded: true,
    body: B => { plain(LINEN, '#f1ece0')(B); shawl(B, ['#b8a890', '#fffaf0', '#e8dcc0']); },
    hat: under((H, h) => { flatTurban(['#a89c84', '#f1ece0', '#fffaf0'])(H, h); }),
    moods: { 'I am going on': 'happy', 'From there': 'happy' }
  },
  'Grain Merchant': {
    skin: 'tan', jaw: 'round', nose: 'small', hair: BROWN, moustache: true, beard: 'goatee',
    body: B => { gown(['#3c5424', '#6a8a3a', '#8cac54'], '#f4d03f')(B); B.L(BRASS[1], [[20, 86], [46, 91], [72, 84]], 5); },
    hat: under(foldCap(['#7c4418', '#c87824', '#e8a838'])),
    moods: { 'Prices are up': 'angry', 'Now the slave': 'worried' }
  },
  'Angry Rioter': {
    skin: 'tan', jaw: 'square', nose: 'broad', hair: BLACK, stubble: true, thick: true,
    body: B => { plain(['#4c4438', '#7c7060', '#a89c84'])(B); B.P('#8c5434', [[60, 80], [72, 78], [74, 88], [62, 90]]); },
    hat: (H, h) => rough(H, h, '#c8262c'),
    moods: { 'Bread costs': 'angry', 'Huh.': 'surprised', 'See?': 'angry', 'Home is nice': 'happy' }
  },
  'Peasant in the City': {
    skin: 'brown', jaw: 'gaunt', nose: 'long', hair: BLACK, stubble: true, lidded: true,
    body: B => { plain(['#5c4c40', '#8a7a6a', '#ac9c88'])(B); shawl(B, ['#3c4c54', '#6a7e84', '#98aeb4']); },
    hat: (H, h) => rough(H, h, '#a89c84'),
    moods: { 'My village': 'sad', 'Now I sleep': 'sad' }
  },
  'Slave Woman': {
    skin: 'deep', jaw: 'soft', nose: 'small', hair: BLACK, female: true, earring: GOLD, eyeW: 11,
    body: B => { gown(TEAL, '#f4d03f')(B); beads(B, ['#c8262c', GOLD], 2, 9); },
    hat: under(wrap(['#a87c28', '#e8b84a', '#fff0a0'], '#c8262c', [40, 3])),
    moods: { 'His free wife': 'worried' }
  },
  'Jewish Merchant': {
    skin: 'light', jaw: 'long', nose: 'hooked', hair: BROWN, beard: 'full', moustache: true, lidded: true,
    body: B => { gown(NAVY, '#f1ece0')(B); shawl(B, ['#b8b0c8', '#f1ece0', '#3f6fa8']); },
    hat: under(roundCap(['#14283c', '#285078', '#4c80b0'], '#f1ece0')),
    moods: { 'Muslims, Jews': 'happy', 'Ships sail': 'happy' }
  },
  'Rug Seller': {
    skin: 'tan', jaw: 'wide', nose: 'broad', hair: BLACK, moustache: 'big', beard: 'goatee',
    body: B => { plain(['#a84c14', '#e8802e', '#f8ac54'], '#f1ece0')(B); B.L('#28486c', [[20, 84], [46, 90], [74, 82]], 6); },
    hat: under(feltCap(RED, [RED[0], '#f4d03f'])),
    item: lift(4, rug),
    moods: { 'Persian rugs': 'happy', 'Quiz for a': 'happy', 'Bravo!': 'happy', 'Wrong!': 'angry', 'These rugs': 'happy' }
  },
  'River Boatman': {
    skin: 'brown', jaw: 'gaunt', nose: 'long', hair: SALT, stubble: true, old: true,
    body: plain(['#1c3c50', '#2c6470', '#48908c']),
    hat: under(flatTurban(['#3c4c54', '#6a7e84', '#98aeb4'], '#c8b8a8')),
    moods: { 'The palace is': 'neutral', 'If their light': 'worried' }
  },
  'Farmer': {
    skin: 'tan', jaw: 'round', nose: 'broad', hair: BLACK, stubble: true, thick: true,
    body: plain(['#6c5c24', '#a8903c', '#d0bc68']),
    hat: (H, h) => rough(H, h, '#f1ece0'),
    moods: { 'Look at my fields': 'sad', 'Green!': 'happy', 'Now if only': 'worried' }
  },
  'Tax Collector': {
    skin: 'light', jaw: 'round', nose: 'small', hair: BROWN, moustache: true, beard: 'wisp',
    body: B => { gown(MAROON, '#f4d03f')(B); B.O('#f4d03f', 28, 80, 2.6); B.O('#f4d03f', 62, 82, 2.6); },
    hat: under(turban(['#4c1420', '#7a1f2b', '#a84050'], '#f4d03f')),
    item: lift(6, B => { B.B('#8c5c24', [[62, 74], [72, 68], [82, 74], [86, 88], [76, 94], [62, 90]]); B.L('#f4d03f', [[66, 71], [78, 71]], 3); B.O(BRASS[2], 74, 82, 4); hand(B, 62, 90, LIGHT); }),
    moods: { 'Then the peasants': 'sad', 'Hm. Maybe': 'worried', 'Wrong. I will': 'angry', 'Peasants gone': 'sad' }
  },
  'Vagabond': {
    skin: 'tan', jaw: 'gaunt', nose: 'hooked', hair: BLACK, stubble: true, beard: 'wisp',
    body: B => { plain(GREYCLOTH, '#c8b8a8')(B); B.P('#8c5434', [[22, 76], [32, 74], [34, 84], [24, 86]]); },
    hat: (H, h) => rough(H, h, '#8c8498'),
    moods: { 'I was a farmer': 'sad', 'Others joined': 'angry' }
  },
  'Old Woman': {
    skin: 'brown', jaw: 'round', nose: 'broad', hair: GREY, female: true, old: true, lidded: true,
    body: B => { drape(['#6c4c10', '#a8803c', '#d8b060'], ['#3c2a60', '#5c48a0'])(B); },
    hat: under(wrap(['#a87c28', '#e8b84a', '#fff0a0'], '#8c6c8c', [46, 3])),
    moods: { 'The rich ladies': 'worried' }
  },
  'Firdawsi': {
    skin: 'light', jaw: 'long', nose: 'straight', hair: SALT, beard: 'full', moustache: true, old: true, lidded: true,
    body: B => { gown(PLUM, '#f4d03f')(B); tiraz(B, '#f4d03f'); },
    hat: under(lambCap('#f4d03f')),
    item: lift(5, B => book(B, ['#541844', '#8c2c74'], 58, 69)),
    moods: { 'I am Firdawsi': 'happy', 'It is long': 'happy', 'A fine memory': 'happy', 'Wrong. Clearly': 'angry', 'Arabic is for': 'angry' }
  },
  'Musician': {
    skin: 'tan', jaw: 'soft', nose: 'small', hair: BLACK, eyeW: 11,
    body: B => { gown(TEAL, '#f1ece0')(B); },
    hat: under(roundCap(['#6c1830', '#a8283c', '#d0504c'], '#f4d03f')),
    item: oud,
    moods: { 'I play while': 'happy' }
  },
  'Omar Khayyam': {
    skin: 'light', jaw: 'round', nose: 'broad', hair: BROWN, beard: 'full', moustache: true, lidded: true, thick: true,
    body: B => { gown(MAROON, '#f4d03f')(B); B.L(BRASS[1], [[20, 86], [46, 91], [72, 84]], 5); },
    hat: under(turban(['#14283c', '#285078', '#4c80b0'], '#f1ece0')),
    item: jug,
    moods: { '"A jug of wine': 'happy', 'I am a scientist': 'sad', 'Enjoy today': 'happy' }
  },
  'Scholar of the Ulama': {
    skin: 'tan', jaw: 'narrow', nose: 'long', hair: GREY, beard: 'long', moustache: true, thick: true, lidded: true,
    body: B => { gown(['#241c28', '#3a3238', '#5a5258'], '#c8b8a8')(B); },
    hat: under((H, h) => { turban(LINEN, '#241c28')(H, h); tail(H.fit(1.14, 1.5), LINEN); }),
    moods: { 'We religious': 'worried', 'The Crusades': 'angry' }
  },
  'al-Ghazali': {
    skin: 'brown', jaw: 'soft', nose: 'straight', hair: SALT, beard: 'jaw', moustache: true, lidded: true,
    body: B => { gown(['#243c3c', '#3a6464', '#5c9490'], '#f1ece0')(B); },
    hat: under((H, h) => { flatTurban(['#14283c', '#285078', '#4c80b0'], '#f1ece0')(H, h); tail(H.fit(1.14, 1.5), BLUE); }),
    item: lift(5, B => book(B, ['#1c4c3c', '#2c8058'], 58, 69)),
    moods: { 'The ulama to': 'worried', 'Answer this': 'happy', 'Well reasoned': 'happy', 'Hmm.': 'worried', 'Faith and reason': 'happy' }
  },
  'Sufi Dervish': {
    skin: 'tan', jaw: 'round', nose: 'small', hair: BLACK, beard: 'wisp', stubble: true,
    body: B => {
      habit(['#44382c', '#6a5a4a', '#8c7c68'])(B);
      B.P('#8c5434', [[20, 78], [29, 76], [31, 86], [22, 88]]); B.P('#3c5c54', [[60, 82], [70, 80], [72, 90], [62, 92]]);
    },
    hat: under(sikke(['#2c3c24', '#4c6c3c', '#74986c'])),
    moods: { 'We Sufis are': 'happy', 'Some of us whirl': 'surprised' }
  },
  'Crusader Visitor': {
    skin: 'rosy', jaw: 'wide', nose: 'broad', hair: GINGER, beard: 'jaw', stubble: true, iris: '#2c5080',
    body: B => { armour(IRON)(B); B.P('#f1ece0', [[28, 74], [62, 74], [66, 92], [24, 92]]); B.L('#c8262c', [[45, 72], [45, 92]], 5); B.L('#c8262c', [[34, 80], [56, 80]], 5); },
    hat: under(mailHelmet),
    item: sabre,
    moods: { 'I came from': 'happy', 'Our King Richard': 'happy', 'You know the world': 'happy', 'Wrong. My map': 'worried', 'Muslim princes': 'angry' }
  },
  'al-Biruni': {
    skin: 'tan', jaw: 'long', nose: 'long', hair: BLACK, moustache: true, beard: 'goatee', lidded: true,
    body: B => { gown(['#3c5424', '#6a8a3a', '#8cac54'], '#f1ece0')(B); },
    hat: under(turban(['#6c1830', '#a8283c', '#d0504c'], '#f4d03f')),
    item: lift(6, B => { B.L(BRASS[1], [[56, 70], [88, 66]], 3); B.O(BRASS[2], 72, 68, 3); for (const x of [58, 86]) { B.L(BRASS[0], [[x, x < 70 ? 70 : 66], [x - 4, 82]]); B.L(BRASS[0], [[x, x < 70 ? 70 : 66], [x + 4, 82]]); B.B(BRASS[1], [[x - 6, 82], [x + 6, 82], [x + 3, 86], [x - 3, 86]]); } B.O('#837c80', 58, 79, 4, 3); hand(B, 72, 88, BRWN); }),
    moods: { 'I am al-Biruni': 'happy', 'Do you know how': 'happy' }
  },
  'Chess Player': {
    skin: 'light', jaw: 'narrow', nose: 'straight', hair: BROWN, beard: 'jaw', moustache: true, lidded: true,
    body: gown(['#241c28', '#463a64', '#6a5c8c'], '#c8b8a8'),
    hat: under(roundCap(PURPLE, '#f4d03f')),
    item: lift(8, B => { B.P('#8a5434', [[54, 80], [86, 76], [88, 90], [58, 94]]); for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) if ((r + c) % 2) B.P('#f1ece0', [[56 + c * 7.4, 82 + r * 3.4 - c * 0.8], [62 + c * 7.4, 81 + r * 3.4 - c * 0.8], [62 + c * 7.4, 85 + r * 3.4 - c * 0.8], [56 + c * 7.4, 86 + r * 3.4 - c * 0.8]]); B.L('#2a1224', [[70, 78], [70, 70]], 4); B.O('#2a1224', 70, 68, 3); hand(B, 58, 92, LIGHT); }),
    moods: { 'I have been waiting': 'worried' }
  },
  'Sultan Aibak': {
    skin: 'tan', jaw: 'square', nose: 'broad', hair: BLACK, beard: 'full', moustache: 'big', thick: true, lidded: true,
    body: B => { gown(TEAL, '#f4d03f')(B); tiraz(B); B.L(BRASS[1], [[20, 86], [46, 91], [72, 84]], 6); },
    hat: under(tallCap(['#6c4c10', '#c89c38', '#f4d03f'], '#1c4c44', '#c8262c')),
    moods: { 'Now I rule': 'worried', 'My archers': 'worried', 'The walls held': 'happy' }
  },
  'Archer Captain': {
    skin: 'tan', jaw: 'long', nose: 'hooked', hair: BLACK, moustache: true, stubble: true,
    body: B => { armour(NAVY)(B); B.L(RED[1], [[18, 86], [46, 91], [74, 84]], 5); },
    hat: under(leatherCap(['#202c40', '#3c5070', '#5c78a0'], '#c0c0cc')),
    item: bow,
    moods: { 'Three bundles!': 'happy', 'Not a spy': 'angry', 'Arrows!': 'angry', 'Quiet day': 'sad' }
  },
  'Kabir': {
    skin: 'brown', jaw: 'gaunt', nose: 'long', hair: WHITE, beard: 'long', old: true, lidded: true,
    body: B => { plain(LINEN, '#c8b8a8')(B); shawl(B, ['#3c5c54', '#6c8c80', '#a0c0b4']); },
    hat: under(roundCap(LINEN, '#3f6fa8', '#8c6c8c')),
    item: lift(4, B => { B.L(WOOD[1], [[58, 70], [86, 70]], 3); for (const y of [74, 78, 82, 86]) B.L('#c8262c', [[60, y], [84, y - 1]]); B.L('#2f7d6d', [[60, 78], [84, 82]]); hand(B, 62, 90, BRWN); }),
    moods: { 'I am Kabir': 'happy', 'Hindu or Muslim': 'happy', 'Here, a riddle': 'happy', 'A sharp mind': 'happy', 'Tangled.': 'sad', 'Not temple': 'happy' }
  },
  'Mira Bai': {
    skin: 'brown', jaw: 'soft', nose: 'small', hair: BLACK, female: true, earring: GOLD, eyeW: 11,
    body: B => { drape(['#a8203c', '#d84c6c', '#f88098'], ['#c87824', '#e8a838'])(B); beads(B, [GOLD, '#fffaf0'], 2.2, 11); },
    hat: under((H, h) => { wrap(['#a8203c', '#d84c6c', '#f88098'], GOLD, [56, 3])(H, h); }),
    item: lift(3, oud),
    moods: { 'I am Mira Bai': 'happy', 'We sing in': 'happy', 'Sing loudly': 'happy' }
  },
  'Brahman Priest': {
    skin: 'brown', jaw: 'narrow', nose: 'straight', hair: BLACK, bald: true, beard: 'wisp', moustache: true, brow: '#4a3e4a',
    body: B => { drape(['#d8d0c0', '#f1ece0', '#fffaf0'], ['#c8b890', '#e8d8a8'])(B); B.L('#f1ece0', [[30, 66], [60, 90]], 2); },
    hat: (H, h) => { shaven(H, '#d68c5a'); H.O(h[1], 46, 8, 5, 4.5); H.L('#edaf78', [[50, 14], [56, 18], [58, 23]], 3, 1); H.L('#c8262c', [[43, 24], [43, 30]], 3); },
    moods: { 'These newcomers': 'worried', 'Still, their': 'angry' }
  },
  'Sufi of the Tomb': {
    skin: 'tan', jaw: 'round', nose: 'broad', hair: WHITE, beard: 'long', old: true, lidded: true,
    body: habit(['#1c4c34', '#2f7d5a', '#58b890']),
    hat: under((H, h) => { turban(['#1c4c34', '#2f7d5a', '#58b890'], '#f1ece0')(H, h); tail(H.fit(1.14, 1.5), ['#1c4c34', '#2f7d5a']); }),
    moods: { 'This is the tomb': 'neutral', 'We Sufis brought': 'happy' }
  },
  'Hindu Clerk': {
    skin: 'brown', jaw: 'narrow', nose: 'small', hair: BLACK, moustache: true, eyeW: 11,
    body: B => { gown(LINEN, '#c87824')(B); B.L('#c87824', [[22, 86], [46, 91], [70, 84]], 4); },
    hat: under((H, h) => { flatTurban(['#a84c14', '#e8802e', '#f8ac54'], '#f1ece0')(H, h); tilak(H); }),
    item: lift(4, B => book(B, ['#3c2418', '#6c4428'], 58, 69)),
    moods: { 'They even put': 'happy' }
  },
  'Pan Seller': {
    skin: 'brown', jaw: 'wide', nose: 'broad', hair: BLACK, moustache: 'big', stubble: true,
    body: B => { plain(['#6c4c10', '#a8803c', '#d8b060'], '#c8262c')(B); },
    hat: under(wrap(['#c87824', '#e8a838', '#fff0a0'], '#c8262c', [54, 3])),
    item: lift(8, B => tray2(B, b => { for (const [x, y] of [[62, 78], [70, 75], [78, 77], [84, 80]]) { b.B('#4c8c34', [[x - 4, y], [x, y - 5], [x + 4, y], [x, y + 4]]); b.L('#2c5c1c', [[x - 3, y], [x + 3, y]]); } hand(b, 58, 90, BRWN); })),
    moods: { 'Pan!': 'happy', 'They came': 'happy', 'Ha!': 'happy', 'Wrong!': 'angry', 'Red lips': 'happy' }
  },
  'Persian Newcomer': {
    skin: 'light', jaw: 'gaunt', nose: 'long', hair: BROWN, beard: 'full', lidded: true, stubble: false,
    body: B => { gown(['#5c4c40', '#8a7a6a', '#ac9c88'], '#c8b8a8')(B); B.D('#c8b8a8', 22, 80, 10, 4); },
    hat: under(foldCap(['#241c28', '#463a64', '#6a5c8c'])),
    moods: { 'I am a scholar': 'sad', 'We swell': 'neutral' }
  },
  "Widow's Neighbor": {
    skin: 'brown', jaw: 'round', nose: 'small', hair: GREY, female: true, old: true,
    body: B => { drape(['#541844', '#8c2c74', '#b8509c'], ['#3c2a60', '#5c48a0'])(B); },
    hat: under(wrap(['#541844', '#8c2c74', '#b8509c'], '#f4d03f', [44, 3])),
    moods: { 'Some newcomers': 'worried', 'A few high-caste': 'sad' }
  },
  'Port Master of Sumatra': {
    skin: 'tan', jaw: 'wide', nose: 'broad', hair: BLACK, moustache: true, thick: true,
    body: B => { gown(['#7c4418', '#c87824', '#e8a838'], '#7a1f2b')(B); B.L('#7a1f2b', [[20, 86], [46, 91], [72, 84]], 6); },
    hat: under(tanjak(['#7a1f2b', '#b8312a', '#d85040'])),
    moods: { 'Shrivijaya, the': 'sad', 'They bring their': 'worried', 'Decided!': 'happy', 'Hmm, that does': 'worried' }
  },
  'Gujarati Merchant': {
    skin: 'brown', jaw: 'round', nose: 'broad', hair: BLACK, moustache: true, beard: 'goatee',
    body: B => { gown(['#3c5424', '#6a8a3a', '#8cac54'], '#fff2b0')(B); B.L('#fffaf0', [[28, 68], [38, 82], [46, 84], [54, 82], [64, 68]], 3); for (const x of [34, 42, 50, 58]) B.O('#fffaf0', x, 78 + Math.abs(x - 46) * -0.2, 2); },
    hat: under(turban(['#2c3c64', '#4c6ca0', '#80a0d0'], '#c8262c')),
    moods: { 'I sail from': 'happy' }
  },
  'Sufi Teacher': {
    skin: 'tan', jaw: 'soft', nose: 'long', hair: GREY, beard: 'full', old: true, lidded: true,
    body: habit(['#241c28', '#3a3238', '#5a5258']),
    hat: under(roundCap(LINEN, '#2f7d6d', '#8c6c8c')),
    moods: { 'People here believe': 'happy' }
  },
  "Sultan's Minister of Malacca": {
    skin: 'tan', jaw: 'long', nose: 'hooked', hair: BLACK, moustache: true, beard: 'goatee',
    body: B => { gown(PURPLE, GOLD)(B); B.L(GOLD, [[20, 86], [46, 91], [72, 84]], 5); },
    hat: under(tanjak(['#3c2a60', '#5c48a0', '#8474c8'])),
    moods: { 'Exactly.': 'happy', 'Not quite.': 'worried' }
  },
  'Malay Trader': {
    skin: 'brown', jaw: 'narrow', nose: 'small', hair: BLACK, moustache: true, eyeW: 11,
    body: B => { plain(['#1c4c44', '#2f7d6d', '#58b8a0'], '#f1ece0')(B); B.L('#c87824', [[20, 86], [46, 91], [72, 84]], 6); },
    hat: under(roundCap(BLACKISH, '#8c6c8c')),
    moods: { 'If my partner': 'happy' }
  },
  'Ruler of Demak': {
    skin: 'tan', jaw: 'square', nose: 'straight', hair: BLACK, moustache: true, beard: 'goatee', lidded: true,
    body: B => { gown(['#6c1018', '#b8312a', '#d85040'], '#f4d03f')(B); tiraz(B, '#f4d03f'); },
    hat: under((H, h) => { flatTurban(['#1c4c34', '#2f7d5a', '#58b890'], '#f4d03f')(H, h); }),
    item: kris,
    moods: { 'Demak is': 'happy', 'Settled!': 'happy', 'The carpenters': 'worried' }
  },
  'Carpenter': {
    skin: 'brown', jaw: 'wide', nose: 'broad', hair: BLACK, stubble: true, thick: true,
    body: B => { plain(['#5c4434', '#8a6a4a', '#c0a070'])(B); B.D('#c8a064', 24, 78, 8, 4); B.D('#c8a064', 58, 84, 7, 4); },
    hat: (H, h) => rough(H, h, '#f1ece0'),
    item: lift(2, B => { B.L(WOOD[1], [[74, 92], [80, 62]], 5); B.P(IRON[1], [[66, 50], [88, 54], [86, 64], [68, 62]]); hand(B, 75, 82, BRWN); }),
    moods: { 'The first mosque': 'worried' }
  },
  'Puppet Master': {
    skin: 'tan', jaw: 'round', nose: 'small', hair: GREY, moustache: true, lidded: true,
    body: B => { gown(['#3c2a18', '#6c4a2c', '#a07c4c'], '#e8b84a')(B); for (const [x, y] of [[26, 76], [38, 84], [56, 78], [64, 88]]) B.O('#e8b84a', x, y, 2); },
    hat: under(blangkon()),
    item: lift(2, B => { B.L(WOOD[2], [[80, 94], [78, 56]], 2); B.B('#8c5c24', [[66, 52], [72, 46], [82, 48], [88, 56], [82, 66], [70, 64]]); for (const [x, y] of [[72, 54], [78, 52], [82, 58], [76, 60]]) B.D('#f4d03f', x, y, 2, 2); B.L('#8c5c24', [[84, 62], [90, 70]], 2); hand(B, 79, 84, TANH); }),
    moods: { 'My shadow puppets': 'happy', 'The puppets want': 'happy' }
  },
  'Balinese Priest': {
    skin: 'tan', jaw: 'narrow', nose: 'straight', hair: WHITE, beard: 'wisp', old: true, lidded: true,
    body: B => { drape(LINEN, ['#e8b84a', '#f4d03f'])(B); },
    hat: under((H, h) => { flatTurban(['#c8c0b4', '#f1ece0', '#fffaf0'])(H, h); const F = H.fit(1.14, 1.5); F.O('#fffaf0', 62, 14, 4, 3); F.O('#f4d03f', 62, 14, 1.6); F.O('#fffaf0', 30, 14, 4, 3); }),
    moods: { 'Islam? It has': 'angry', 'You are welcome': 'happy', 'Still Hindu': 'happy' }
  },
  'Clove Grower': {
    skin: 'deep', jaw: 'round', nose: 'broad', hair: BLACK, moustache: true, eyeW: 11,
    body: B => { plain(['#70341c', '#b5652b', '#d0884c'], '#c8262c')(B); beads(B, ['#8c4020', '#f1ece0', '#5c2414'], 2.4, 12); },
    hat: (H, h) => { coils(H, h); H.L('#c8262c', [[25, 28], [34, 22], [46, 20], [58, 22], [67, 29]], 4); },
    item: lift(2, B => { B.L(WOOD[1], [[76, 92], [74, 52]], 3); for (const [x, y] of [[66, 56], [72, 50], [80, 54], [84, 62], [68, 66], [78, 68]]) { B.L('#2c5c1c', [[75, 70], [x, y]], 2); B.O('#8c3c1c', x, y, 3, 2.4); } hand(B, 76, 84, DEEP); }),
    moods: { 'The Spice Islands!': 'happy', 'Welcome, friend': 'happy', 'Wrong. Have a clove': 'happy' }
  },
  'Wood Trader': {
    skin: 'brown', jaw: 'long', nose: 'long', hair: SALT, beard: 'jaw', stubble: false, moustache: true,
    body: B => { plain(['#38483c', '#5c7058', '#88a084'])(B); B.L(WOOD[1], [[22, 70], [66, 92]], 6); },
    hat: under(brimHat),
    moods: { 'Smell that?': 'happy' }
  },
  'Sufi Elder': {
    skin: 'brown', jaw: 'long', nose: 'straight', hair: WHITE, beard: 'long', moustache: true, old: true, lidded: true,
    body: habit(['#1c4c44', '#2f7d6d', '#58b8a0']),
    hat: under((H, h) => { turban(['#1c4c44', '#2f7d6d', '#58b8a0'], '#f1ece0')(H, h); tail(H.fit(1.14, 1.5), ['#1c4c44', '#2f7d6d']); }),
    moods: { 'Welcome to our lodge': 'happy', 'Four berries, and': 'happy', 'My brothers are': 'worried', 'Oh no.': 'worried', 'He did not ban': 'happy', 'May your nights': 'happy' }
  },
  'Whirling Dervish': {
    skin: 'brown', jaw: 'round', nose: 'broad', hair: BLACK, beard: 'jaw', eyeW: 11,
    body: B => { wrapRobe(LINEN)(B); B.B('#14101a', [[6, 92], [12, 74], [28, 66], [34, 92]]); B.B('#14101a', [[86, 92], [78, 74], [62, 66], [56, 92]]); },
    hat: under(sikke()),
    moods: { 'Round and round': 'happy', 'Quick, a question': 'worried', 'Wonderful!': 'happy', 'Wrong!': 'worried', 'Wheeee.': 'happy' }
  },
  'Sleepy Monk': {
    skin: 'tan', jaw: 'soft', nose: 'small', hair: BROWN, stubble: true, lidded: true,
    body: habit(['#44382c', '#6a5a4a', '#8c7c68']),
    hat: under((H, h) => { bagsUnder(H); roundCap(['#6c5c44', '#a89870', '#d0c298'], '#8c6c44')(H, h); }),
    moods: { 'Zzz...': 'sad', 'I have never been': 'surprised' }
  },
  'The Caliph': {
    skin: 'light', jaw: 'soft', nose: 'straight', hair: BROWN, beard: 'jaw', lidded: true, eyeW: 11,
    body: B => { gown(BLACKCLOTH)(B); tiraz(B); B.O('#48b8b0', 46, 84, 3); },
    hat: under((H, h) => { turban(['#0c0814', '#24202c', '#4c4660'], '#c89c38')(H, h); const F = H.fit(1.14, 1.5); tail(F, ['#0c0814', '#4c4660']); F.O('#f4d03f', 42, 18, 3.4); F.O('#e4e0f0', 42, 18, 1.6); }),
    moods: { 'I am the caliph': 'happy', 'Do I command': 'sad', "My grandfather's": 'worried' }
  },
  'The Buyid Sultan': {
    skin: 'light', jaw: 'wide', nose: 'hooked', hair: BLACK, beard: 'full', moustache: 'big', thick: true,
    body: B => { gown(['#1c3c50', '#2c6470', '#48908c'], '#f4d03f')(B); tiraz(B); B.L(BRASS[1], [[20, 86], [46, 91], [72, 84]], 6); },
    hat: under(sharbush),
    moods: { 'We Buyids': 'happy', 'Clever.': 'happy', 'No. Even': 'angry', 'Enjoy my city': 'angry' }
  },
  'Ibn Khaldun': {
    skin: 'deep', jaw: 'narrow', nose: 'long', hair: SALT, beard: 'jaw', moustache: true, lidded: true, iris: '#2a1224',
    body: B => { gown(LINEN, '#8c6c4c')(B); shawl(B, ['#6c5c44', '#a89870', '#d0c298']); },
    hat: under((H, h) => { turban(LINEN, '#8c6c4c')(H, h); tail(H.fit(1.14, 1.5), LINEN); }),
    item: lift(4, B => { B.P(PAPER[1], [[58, 70], [84, 66], [86, 90], [60, 92]]); B.L(WOOD[1], [[56, 70], [86, 66]], 4); for (const y of [75, 80, 85]) B.L('#2a1224', [[62, y + 1], [80, y - 1]]); hand(B, 62, 88, DEEP); }),
    moods: { 'I have a theory': 'happy', 'A born historian': 'happy', 'Hmm. More research': 'worried', 'Strong, weak': 'happy' }
  },
  'al-Razi': {
    skin: 'light', jaw: 'long', nose: 'straight', hair: GREY, beard: 'long', old: true, thick: true,
    body: B => { gown(['#6c4c10', '#a8803c', '#d8b060'], '#f1ece0')(B); },
    hat: under(roundCap(INDIGO, '#f1ece0', '#c8262c')),
    item: lift(6, B => { B.O('#a8d8e8', 74, 79, 11, 10); B.L('#a8d8e8', [[74, 72], [74, 60]], 5); B.B('#3c8c34', [[65, 80], [74, 78], [83, 80], [80, 88], [74, 90], [68, 88]]); hand(B, 73, 90, LIGHT); }),
    moods: { 'I am al-Razi': 'happy', 'Help me sort': 'happy', 'Eight or more': 'happy', 'Not quite.': 'worried', 'Animal, vegetable': 'happy' }
  },
  'Chief Physician': {
    skin: 'brown', jaw: 'round', nose: 'small', hair: WHITE, beard: 'full', old: true,
    body: B => { gown(LINEN, '#2f7d6d')(B); tiraz(B, '#2f7d6d'); },
    hat: under(turban(['#a8a0a8', '#f1ece0', '#fffaf0'], '#2f7d6d')),
    moods: { 'Welcome to the hospital': 'happy', 'Passed!': 'happy', 'Failed.': 'angry', 'A crusader king': 'happy' }
  },
  'Indian Physician': {
    skin: 'brown', jaw: 'narrow', nose: 'hooked', hair: BLACK, moustache: true, beard: 'wisp',
    body: B => { gown(['#a84c14', '#e8802e', '#f8ac54'], '#f1ece0')(B); },
    hat: under((H, h) => { flatTurban(['#a8a0a8', '#f1ece0', '#fffaf0'], '#c87824')(H, h); tilak(H); }),
    item: lift(6, B => { B.B(STEEL[0], [[60, 80], [84, 80], [80, 92], [64, 92]]); B.L(STEEL[2], [[62, 82], [82, 82]], 2); B.L(WOOD[1], [[72, 82], [84, 62]], 4); hand(B, 62, 90, BRWN); }),
    moods: { 'I came from India': 'happy', 'Next we will': 'happy' }
  },
  'Patient': {
    skin: 'tan', jaw: 'round', nose: 'broad', hair: BROWN, stubble: true,
    body: B => { plain(LINEN, '#c8b8a8')(B); B.L('#8c8498', [[18, 80], [30, 92]], 3); },
    hat: (H, h) => {   // a bandage round the head
      neat(H, h);
      H.B('#e8e0d0', [[24, 30], [26, 16], [46, 11], [64, 16], [68, 30], [46, 25]]); H.L('#c8b8a8', [[24, 24], [44, 19], [66, 24]], 2); H.L('#c8b8a8', [[30, 14], [60, 22]], 2);
    },
    moods: { 'I came in with': 'happy' }
  },
  // ---- townsfolk
  'Sailor\'s Wife': {
    skin: 'tan', jaw: 'soft', nose: 'straight', hair: BLACK, female: true, earring: GOLD,
    body: gown(['#48386c', '#6a5a8a', '#8c7cac'], '#c9b48a'),
    hat: under(wrap(['#a8885c', '#c9b48a', '#e8d8b0'], '#6a5a8a', [32, 6])),
    back: fall,
    moods: { 'My husband': 'worried' }
  },
  'Spice Merchant': {
    skin: 'tan', jaw: 'round', nose: 'hooked', hair: BLACK, beard: 'full', moustache: true,
    body: B => { gown(['#5c3820', '#8a5a36', '#ac7c54'], '#b8242c')(B); B.L('#b8242c', [[18, 86], [46, 91], [72, 84]], 6); },
    hat: under(turban(LINEN, '#8a5a36')),
    item: B => twTray(B, ['#b8242c', '#e8b84a', '#6a8a3a']),
    moods: { 'A trader from': 'happy' }
  },
  'Prayer Leader': {
    skin: 'tan', jaw: 'long', nose: 'long', hair: WHITE, old: true, beard: 'long', moustache: true,
    body: B => { gown(BLACKCLOTH, '#f1ece0')(B); B.L('#f1ece0', [[34, 66], [40, 92]], 6); B.L('#f1ece0', [[58, 66], [54, 92]], 6); },
    hat: under(turban(WHITEY, '')),
    item: lift(8, B => book(B, ['#1c4c34', '#2f7a5a'], 58, 82)),
    moods: { 'Muslims pray,': 'happy' }
  },
  'Daughter of the House': {
    skin: 'light', jaw: 'narrow', nose: 'small', hair: BLACK, female: true, eyeW: 11,
    body: gown(['#44183c', '#6a2a5a', '#8c4878'], '#e8b84a'),
    hat: under(wrap(['#181824', '#2a2a3a', '#484860'], '#e8b84a', [52, 3])),
    back: fall, earring: GOLD,
    moods: { 'Elite women are': 'worried' }
  },
  'Carpenter\'s Wife': {
    skin: 'brown', jaw: 'round', nose: 'broad', hair: SALT, female: true, old: true,
    body: wrapRobe(RUST),
    hat: under(wrap(['#1c4c44', '#2f7d6d', '#48a48c'], '#e8dcc0', [36, 5])),
    back: fall,
    moods: { 'My grandmother': 'sad' }
  },
  'Law Scholar': {
    skin: 'brown', jaw: 'narrow', nose: 'hooked', hair: SALT, beard: 'long', moustache: true, thick: true,
    body: gown(GREYBLUE, '#f1ece0'),
    hat: under(flatTurban(LINEN, '#3f6fa8')),
    item: B => scroll(B, 58, 72),
    moods: { 'Sunni and Shi\'a': 'worried' }
  },
  'Jewish Neighbor': {
    skin: 'light', jaw: 'soft', nose: 'long', hair: BROWN, beard: 'jaw', moustache: true,
    body: B => { gown(['#24243c', '#3a3a52', '#585874'], '#c79a2e')(B); },
    hat: under(roundCap(['#181824', '#2a2a3a', '#48485c'], '#c79a2e')),
    item: B => scroll(B, 60, 70, '#3f6fa8'),
    moods: { 'Jews and': 'happy' }
  },
  'Cloth Seller': {
    skin: 'brown', jaw: 'soft', nose: 'broad', hair: BLACK, female: true, earring: GOLD,
    body: gown(RED, '#e8c860'),
    hat: under(wrap(['#b8983c', '#e8c860', '#fff0b0'], '#b8242c', [58, 5])),
    back: fall, item: twCloth,
    moods: { 'Even while the': 'happy' }
  },
  'Old Merchant': {
    skin: 'tan', jaw: 'gaunt', nose: 'hooked', hair: WHITE, old: true, lidded: true, beard: 'jaw', moustache: true,
    body: gown(['#1c4c44', '#2f7d6d', '#48a48c'], '#c9b48a'),
    hat: under(turban(['#a84c14', '#d0782c', '#f0a050'], '#f1ece0')),
    item: purseFolk,
    moods: { 'The Seljuks are': 'worried' }
  },
  'Clerk from India': {
    skin: 'brown', jaw: 'narrow', nose: 'straight', hair: BLACK, moustache: 'big',
    body: B => { wrapRobe(['#b8ac94', '#f1ece0', '#fffaf0'])(B); B.L('#b8242c', [[18, 86], [46, 91], [72, 84]], 6); },
    hat: under(boundCap(['#a87c28', '#e8b84a', '#fff0a0'])),
    item: B => scroll(B, 58, 72), earring: GOLD,
    moods: { 'Here in': 'happy' }
  },
  'Young Physician': {
    skin: 'brown', jaw: 'soft', nose: 'small', hair: BLACK, beard: 'jaw',
    body: B => { wrapRobe(LINEN)(B); B.L('#2f7a5a', [[18, 86], [46, 91], [72, 84]], 6); },
    hat: under(turban(['#1c4c34', '#2f7a5a', '#48a078'], '#f1ece0')),
    item: lift(6, B => book(B, ['#801c24', '#b8312a'], 58, 80)),
    moods: { 'Before I could': 'happy' }
  },
  'Teacher of Law': {
    skin: 'light', jaw: 'square', nose: 'hooked', hair: GREY, beard: 'full', moustache: true, thick: true,
    body: gown(PLUM, '#e8b84a'),
    hat: under(turban(['#8c8494', '#d8d4e0', '#fffaf0'], '#54245c')),
    moods: { 'Some of us fear': 'worried' }
  },
  'Translator': {
    skin: 'light', jaw: 'long', nose: 'long', hair: BROWN, beard: 'goatee', moustache: true, eyeW: 9,
    body: gown(['#243c3c', '#3a6464', '#5c9490'], '#f1ece0'),
    hat: under(softCap(['#4c1420', '#7a1f2b', '#9c3840'])),
    item: B => { scroll(B, 56, 74); B.L('#f1ece0', [[24, 90], [34, 68]], 3, 1); hand(B, 28, 84, TANH); },
    moods: { 'Greek, Persian': 'happy' }
  },
  'Chemist\'s Helper': {
    skin: 'tan', jaw: 'round', nose: 'small', hair: BLACK, child: true, eyeW: 11,
    body: B => tunic(B, ['#605470', '#80749c', '#a098bc']),
    hat: (H, h) => { shaggy(H, h); H.L('#c9b48a', [[25, 27], [44, 21], [67, 27]], 4); },
    item: B => { B.O('#2f9aa0', 72, 82, 10); B.O('#a8e8e0', 69, 79, 3); B.L('#2f9aa0', [[72, 74], [72, 64]], 5); B.L('#e8dcc0', [[68, 64], [76, 64]], 3); }, brow: '#160c1c',
    moods: { 'My master sorts': 'happy' }
  },
  'Bookseller': {
    skin: 'brown', jaw: 'wide', nose: 'broad', hair: BLACK, moustache: 'big',
    body: gown(['#5c2438', '#8c3c54', '#ac5c74'], '#e8c860'),
    hat: under(flatTurban(['#8c5c24', '#c89040', '#e8bc70'], '#4c1420')),
    item: B => { for (const [c, y] of [['#1c4c34', 86], ['#801c24', 80], ['#28486c', 74]]) { B.P(c, [[56, y], [84, y - 3], [86, y + 4], [58, y + 7]]); B.L(PAPER[1], [[60, y + 4], [84, y + 1]], 2); } },
    moods: { 'Persian rugs': 'happy' }
  },
  'Traveling Student': {
    skin: 'deep', jaw: 'narrow', nose: 'broad', hair: BLACK, eyeW: 11,
    body: B => { gown(['#2c5044', '#4a7a6a', '#6c9c8c'], '#f4d03f')(B); B.L(LEATHER[1], [[68, 68], [30, 92]], 5); },
    hat: under(wrap(['#a84c14', '#e8802e', '#f8ac54'], '#f4d03f', [44, 3])),
    moods: { 'Through Spain': 'happy' }
  },
  'Turkic Horseman': {
    skin: 'tan', jaw: 'wide', nose: 'small', hair: BLACK, moustache: 'big', lidded: true,
    body: armour(['#24381c', '#3a5a2a', '#587c44']),
    hat: under(mailHelmet),
    item: bow,
    moods: { 'Our rulers came': 'happy' }
  },
  'Newly Muslim Weaver': {
    skin: 'brown', jaw: 'long', nose: 'straight', hair: BLACK, moustache: true, stubble: true,
    body: B => tunic(B, ['#605440', '#8a7a5a', '#ac9c7c']),
    hat: under(roundCap(['#b8ac94', '#e7dfcc', '#fffaf0'], '#2f7a5a')),
    item: twCloth,
    moods: { 'My whole': 'happy' }
  },
  'Imam': {
    skin: 'brown', jaw: 'soft', nose: 'straight', hair: GREY, old: true, beard: 'jaw', moustache: true,
    body: B => { gown(['#1c4c34', '#2f7a5a', '#48a078'], '#f1ece0')(B); },
    hat: under(turban(WHITEY, '')),
    moods: { 'Our scholars': 'worried' }
  },
  'Shrine Keeper': {
    skin: 'brown', jaw: 'gaunt', nose: 'long', hair: WHITE, old: true, lidded: true, beard: 'long',
    body: B => { wrapRobe(['#3c2c20', '#5a4a3a', '#7c6a58'])(B); beads(B, ['#2f9aa0', '#c8a256'], 2.4, 18); },
    hat: under(roundCap(['#1c4c2c', '#2f7a4a', '#48a068'], '#e8dcc0')),
    item: B => staff(B, 76, DEEP),
    moods: { 'Sufi lodges': 'happy' }
  },
  'Temple Priest': {
    skin: 'brown', jaw: 'long', nose: 'straight', hair: BLACK, bald: true,
    body: B => { drape(['#c8b890', '#f4ead0', '#fffaf0'], ['#a85818', '#e8802e'])(B); beads(B, ['#6a3420', '#8c4828'], 2.6, 14); },
    item: lift(8, B => book(B, ['#a84c14', '#e8802e'], 58, 82)), earring: GOLD,
    moods: { 'Devotion to': 'happy' }
  },
  'Market Woman': {
    skin: 'tan', jaw: 'wide', nose: 'broad', hair: BROWN, female: true,
    body: B => { wrapRobe(OCHRE)(B); B.L('#28486c', [[14, 84], [30, 70]], 5); },
    hat: under(wrap(['#1c2c5c', '#2f4a8a', '#4c6cac'], '#f4d03f', [48, 2])),
    back: fall, item: twBasket,
    moods: { 'Women run much': 'happy' }
  },
  'Island Sailor': {
    skin: 'deep', jaw: 'square', nose: 'broad', hair: BLACK, moustache: true, thick: true,
    body: B => { tunic(B, ['#b8ac94', '#e7dfcc', '#fffaf0']); B.L('#2a4f7a', [[18, 86], [46, 91], [72, 84]], 6); },
    hat: (H, h) => { coils(H, h); H.L('#b8242c', [[24, 29], [44, 22], [67, 28]], 5); H.L('#b8242c', [[66, 27], [76, 36]], 3, 1); },
    item: twRope,
    moods: { 'Our ports sit': 'happy' }
  }
  // ---- end townsfolk
};

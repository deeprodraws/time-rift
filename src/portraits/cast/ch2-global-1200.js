// Chapter 2's faces (the global system around 1200 C.E.: the Zenj coast, Song
// Hangzhou, Abbasid Baghdad, Sind, Byzantine Constantinople and Mali). Framing
// and emotions come from rig.js, shared clothes and hair from cast16.js.
// moods: how a line starts -> which face (else neutral).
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
// a dhow with its triangle sail
const dhow = B => {
  B.L(WOOD[1], [[19, 82], [19, 56]], 3);
  B.P('#fff8ea', [[8, 58], [34, 78], [13, 79]]); B.L('#c8b0a0', [[11, 64], [27, 76]]);
  B.L(WOOD[0], [[6, 55], [36, 79]], 2);
  B.B(WOOD[1], [[2, 80], [10, 82], [28, 82], [37, 78], [31, 90], [9, 90]]);
  B.L(WOOD[2], [[6, 83], [32, 82]], 2); B.L(WOOD[0], [[9, 87], [30, 87]]);
};

// ---------------------------------------------------------------- the cast
export default {
  // ------------------------------------------------------------ the Zenj coast
  'Town Official': {
    skin: 'deep', jaw: 'square', nose: 'straight', hair: BLACK, beard: 'jaw', moustache: true, thick: true,
    body: B => { gown(LINEN)(B); shawl(B, BLUE); },
    hat: under(roundCap(RED, GOLD, '#801c24')),
    item: lift(3, B => { scroll(B, 56, 68, '#2f7d6d'); hand(B, 63, 85, DEEP); }),
    moods: {
      'Welcome to the Zenj coas': 'happy',
      'Ships come here from Ara': 'happy',
      'A sharp visitor is a wel': 'happy',
      'Very good. Take this ble': 'happy',
      'Not quite. Walk the mark': 'worried',
      'Our language is Swahili.': 'happy'
    }
  },
  'Ivory Merchant': {
    skin: 'brown', jaw: 'wide', nose: 'broad', hair: BLACK, beard: 'full', moustache: true,
    body: B => { gown(TEAL, '#fff2b0')(B); B.L(GOLD, [[18, 84], [46, 91], [74, 82]], 6); },
    hat: under(turban(LINEN, '#c89c38')),
    item: B => tusk(B),
    moods: {
      'Ivory! The finest tusks ': 'happy',
      'Buyers in China want ivo': 'happy',
      'Take this tusk east to H': 'happy',
      'The porcelain merchant h': 'worried',
      'Porcelain from China! Lo': 'surprised',
      'A deal is a deal. Here, ': 'happy',
      'Gold, ivory and precious': 'happy'
    }
  },
  'Gem Seller': {
    skin: 'deep', jaw: 'soft', nose: 'small', hair: BLACK, female: true, earring: GOLD,
    body: B => { gown(PURPLE)(B); beads(B, [GOLD, '#48b8b0'], 2.2, 11); },
    hat: under(wrap(YELLOW, '#8e3fa8', [50, 2])),
    item: lift(8, B => {
      tray(B, 54, 82);
      gem(B, 61, 79, '#b8243c', '#e86070'); gem(B, 71, 77, '#2c8c70', '#60d0a8'); gem(B, 80, 79, '#2c58a8', '#70a0e8');
      coin(B, 66, 82); coin(B, 76, 82);
    }),
    moods: {
      'Precious stones! Gold! T': 'happy',
      'Ships from Arabia, Persi': 'happy'
    }
  },
  'Dhow Captain': {
    skin: 'brown', jaw: 'long', nose: 'long', hair: SALT, beard: 'full', moustache: 'big', thick: true,
    body: B => { plain(BLUE, '#f1ece0')(B); B.L('#c8262c', [[20, 84], [46, 90], [74, 82]], 7); },
    hat: under((H, h) => { turban(RED, '#f4c864')(H, h); tail(H.fit(1.14, 1.5), RED); }),
    item: lift(6, B => dhow(B)),
    moods: {
      'That is my dhow out ther': 'happy',
      'Our sail is a triangle, ': 'happy',
      'Walk to the end of the p': 'happy',
      'Welcome aboard! Steer wi': 'happy',
      'Watch the wind arrow. Sa': 'worried',
      'Rift wisps float on the ': 'worried'
    }
  },
  'Trader from the Interior': {
    skin: 'deep', jaw: 'long', nose: 'broad', hair: BLACK,
    body: B => { plain(RUST, '#f4d03f')(B); B.L(YELLOW[1], [[20, 84], [46, 90], [72, 82]], 6); beads(B, ['#f1ece0', '#2c58a8', '#f1ece0', '#b8243c'], 2.2, 13); },
    hat: (H, h) => {   // hair braided in close rows
      neat(H, h);
      for (const x of [30, 37, 44, 51, 58]) H.L(h[2], [[x, x > 50 ? 26 : 24], [x + 4, 18], [x + 9, x > 50 ? 20 : 15]]);
    },
    item: B => {   // his carrying pole and bundle
      B.L(WOOD[1], [[66, 92], [84, 50]], 5);
      B.B('#8c6c48', [[70, 56], [76, 47], [88, 50], [89, 66], [80, 71], [70, 66]]);
      B.B('#c8a064', [[74, 54], [80, 50], [85, 55], [77, 60]]);
      B.L('#4c3020', [[72, 58], [87, 62]], 2); B.L('#4c3020', [[81, 48], [78, 70]], 2);
      hand(B, 71, 82, DEEP);
    },
    moods: {
      'Here on the coast they m': 'happy',
      'Ivory and gold come down': 'sad'
    }
  },
  'Grandmother': {
    skin: 'deep', jaw: 'round', nose: 'broad', hair: GREY, female: true, old: true, earring: GOLD, lidded: true,
    body: B => { drape(['#8c2c14', '#d9532b', '#f07c48'], ['#1c4c44', '#2f7d6d'])(B); beads(B, ['#f1ece0'], 2.2, 10); },
    hat: under(wrap(TEAL, '#f4c864', [36, 4])),
    item: lift(6, B => {   // a bowl of food, still warm
      B.B(WOOD[0], [[55, 76], [87, 74], [82, 87], [72, 90], [61, 87]]);
      B.B(WOOD[1], [[59, 79], [83, 78], [79, 85], [72, 87], [64, 85]]);
      B.B('#f4ead0', [[57, 76], [62, 70], [72, 67], [81, 70], [85, 75], [72, 78]]);
      for (const [x, y] of [[65, 72], [73, 70], [79, 73]]) B.O('#c8682c', x, y, 3, 2);
      B.L(BRASS[1], [[57, 76], [86, 74]], 2);
      hand(B, 61, 87, DEEP);
    }),
    moods: {
      'In my family, everything': 'happy',
      'You look like a travelle': 'happy',
      'Good child. Here, take t': 'happy',
      'Hmm. Sit down and think ': 'worried',
      'My grandson speaks Arabi': 'happy'
    }
  },
  'Kid': {
    skin: 'deep', jaw: 'round', nose: 'small', hair: BLACK, child: true, eyeW: 11,
    body: B => { plain(YELLOW, '#3f6fa8')(B); B.L('#3f6fa8', [[20, 86], [46, 91], [72, 84]], 5); },
    hat: (H, h) => coils(H, h),
    item: lift(5, B => {   // his writing board
      B.B(WOOD[1], [[58, 66], [67, 63], [68, 58], [75, 57], [76, 63], [84, 64], [88, 90], [63, 92]]);
      B.P(WOOD[2], [[62, 69], [82, 67], [84, 87], [65, 89]]);
      for (const y of [73, 78, 83]) B.L('#2a1224', [[66, y], [70, y - 2], [73, y], [80, y - 2]]);
      B.O(WOOD[0], 72, 61, 1.6);
      hand(B, 65, 87, DEEP);
    }),
    moods: {
      'Did you know Swahili mea': 'happy',
      'My teacher says that mak': 'happy'
    }
  },

  // ------------------------------------------------------------ Hangzhou, Southern Song
  'Chief Examiner': {
    skin: 'light', jaw: 'gaunt', nose: 'straight', hair: WHITE, beard: 'long', moustache: true, old: true, thick: true, lidded: true,
    body: B => { wrapRobe(MAROON)(B); B.L(GOLD, [[33, 66], [46, 80], [59, 66]], 2); },
    hat: under(futou),
    item: lift(4, B => {   // an answer paper and his red marking brush
      B.P(PAPER[1], [[4, 70], [24, 66], [28, 90], [8, 92]]);
      for (const x of [9, 14, 19]) B.L('#2a1224', [[x, 72], [x + 3, 87]]);
      B.O('#c8262c', 22, 70, 2.4);
      B.L(WOOD[1], [[25, 92], [34, 68]], 3); B.L('#c8262c', [[34, 68], [37, 61]], 5, 1);
      hand(B, 29, 82, LIGHT);
    }),
    moods: {
      'Halt. This is the examin': 'angry',
      'Just learning to read ta': 'surprised',
      'Hm. Not bad for a sailor': 'happy',
      'Fail. Go home and read s': 'angry',
      'The Song emperors trust ': 'happy'
    }
  },
  'Porcelain Merchant': {
    skin: 'light', jaw: 'round', nose: 'small', hair: BLACK, moustache: true,
    body: wrapRobe(BLUE),
    hat: under(softCap(['#14101a', '#2a2434', '#48405c'])),
    item: lift(6, B => {   // a sea-green celadon vase
      B.B('#4c9480', [[68, 62], [80, 62], [77, 68], [86, 77], [84, 88], [74, 92], [64, 88], [62, 77], [71, 68]]);
      B.B('#80c4a8', [[70, 72], [68, 78], [69, 86], [65, 80], [66, 75]]);
      B.L('#b8e8cc', [[68, 62], [80, 62]], 3);
      B.L('#2c6458', [[65, 79], [74, 82], [84, 79]]);
      B.D('#ffffff', 68, 75, 2, 3);
      hand(B, 74, 89, LIGHT);
    }),
    moods: {
      'Is that ivory from the Z': 'surprised',
      'Carry it gently. Foreign': 'worried',
      'Porcelain! Silk! Merchan': 'happy',
      'Your ivory sold in an ho': 'happy'
    }
  },
  'Printer': {
    skin: 'light', jaw: 'square', nose: 'broad', hair: BLACK, stubble: true, thick: true,
    body: B => { plain(['#38383f', '#5a5a66', '#7a7a88'])(B); B.P('#2a2a3a', [[28, 78], [64, 78], [68, 92], [24, 92]]); B.L('#2a2a3a', [[30, 79], [36, 66]], 3); },
    hat: (H, h) => {   // topknot held by an inky cloth band
      H.O(h[1], 48, 9, 8, 6.5); H.O(h[2], 50, 7, 3, 2);
      neat(H, h);
      H.L('#3f6fa8', [[42, 14], [55, 14]], 3);
      H.L('#c8b8a8', [[26, 27], [34, 21], [46, 19], [58, 21], [66, 28]], 4);
      inkSmudge(H);
    },
    item: lift(8, B => {   // a tray of moveable type
      B.P(WOOD[0], [[52, 72], [88, 68], [89, 90], [54, 92]]);
      for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
        const x = 56 + c * 8, y = 74 + r * 5.6 - c * 0.8;
        B.P('#d8b890', [[x, y], [x + 6, y - 0.6], [x + 6, y + 4], [x, y + 4.6]]);
        B.L('#2a1224', [[x + 1, y + 2], [x + 4, y + 1.6]]); B.D('#2a1224', x + 2, y + 1, 1, 3);
      }
      hand(B, 57, 89, LIGHT);
    }),
    moods: {
      'Moveable type! Each char': 'happy',
      'The trouble is we have t': 'worried'
    }
  },
  'Compass Seller': {
    skin: 'light', jaw: 'wide', nose: 'straight', hair: BLACK, eyeW: 11,
    body: wrapRobe(TEAL),
    hat: under(brimHat),
    item: lift(8, B => {   // a floating needle compass: a fish of iron in a bowl, directions round the rim
      B.B(LEATHER[1], [[54, 80], [88, 78], [83, 89], [72, 92], [60, 89]]);
      B.O(BRASS[0], 71, 79, 17, 8); B.O(BRASS[2], 71, 78, 15, 6.5); B.O('#6cb8d8', 71, 78, 10, 4);
      B.L('#c8262c', [[64, 80], [72, 77.5]], 3, 2); B.L(STEEL[0], [[72, 77.5], [79, 76]], 2, 1);
      for (const [x, y] of [[71, 72.5], [58, 79], [84, 77], [71, 84]]) B.D('#2a1224', x, y, 2, 2);
      hand(B, 63, 89, LIGHT);
    }),
    moods: {
      'Compasses! Ship captains': 'happy',
      'Also kites, wheelbarrows': 'happy',
      'Gunpowder is not for sal': 'worried'
    }
  },
  'Tea Seller': {
    skin: 'light', jaw: 'soft', nose: 'small', hair: BLACK, iris: '#3c2418',
    body: B => { wrapRobe(RUST)(B); B.P('#e8dcc0', [[26, 82], [62, 82], [66, 92], [22, 92]]); },
    hat: (H, h) => {   // topknot wrapped in blue cloth
      neat(H, h);
      H.B('#28486c', [[36, 18], [38, 7], [47, 3], [57, 7], [58, 18], [47, 15]]);
      H.B('#3f6fa8', [[42, 8], [48, 5], [55, 9], [49, 12]]);
      H.L('#28486c', [[55, 13], [66, 15], [70, 24]], 4, 2);
      H.L('#f1ece0', [[38, 16], [47, 14], [57, 16]], 2);
    },
    item: lift(9, B => {   // a tall pale glazed tea ewer
      B.B('#e4f0f0', [[10, 70], [22, 70], [20, 74], [27, 80], [25, 90], [8, 90], [6, 80], [13, 74]]);
      B.L('#ffffff', [[10, 79], [10, 87]], 3);
      B.L('#a8c4cc', [[24, 80], [31, 74], [34, 65]], 4, 2);
      B.L('#a8c4cc', [[9, 77], [3, 78], [4, 85], [8, 86]], 3);
      B.O(BRASS[1], 16, 69, 7, 3); B.O(BRASS[2], 16, 66, 2.4);
      B.L(BRASS[1], [[7, 81], [26, 81]]);
      hand(B, 17, 89, LIGHT);
    }),
    moods: {
      'Tea, friend? Foreign mer': 'happy',
      'The Daoists say to live ': 'happy'
    }
  },
  'Scholar-Official': {
    skin: 'light', jaw: 'narrow', nose: 'long', hair: BLACK, moustache: true, beard: 'goatee', lidded: true,
    body: B => { wrapRobe(NAVY)(B); },
    hat: under(scholarCap),
    item: lift(4, B => {   // a thread bound volume of the classics
      B.P('#28486c', [[58, 68], [86, 65], [88, 90], [60, 92]]);
      B.P(PAPER[1], [[63, 70], [70, 69], [71, 82], [64, 83]]); B.L('#2a1224', [[66.5, 72], [67.5, 80]], 2);
      B.L('#f1ece0', [[81, 66], [83, 91]]);
      for (const y of [69, 75, 81, 87]) B.L('#f1ece0', [[81, y], [87, y - 1]]);
      hand(B, 63, 88, LIGHT);
    }),
    moods: {
      'I passed the exams on my': 'happy',
      'Shall we test you the wa': 'happy',
      'Excellent reasoning. You': 'happy',
      'Hm. The exam hall would ': 'worried',
      'Even the great Confucian': 'happy'
    }
  },
  'Worried Guard': {
    skin: 'light', jaw: 'long', nose: 'broad', hair: BLACK, stubble: true, eyeW: 11, iris: '#3c2418',
    body: B => {
      armour(MAROON)(B);
      for (const y of [80, 85, 90]) for (let x = 33; x < 62; x += 7) B.L('#6c6880', [[x, y], [x + 3, y + 2], [x + 6, y]]);
    },
    hat: under((H, h) => { songHelmet(H, h); H.L('#4c3020', [[60, 30], [59, 48], [50, 62], [41, 66]], 1.5); }),
    item: B => {   // a straight sword, point up
      B.L(STEEL[0], [[78, 74], [83, 36]], 8, 4); B.L(STEEL[2], [[78, 72], [82.6, 40]], 3, 1);
      B.L(BRASS[1], [[70, 72], [86, 76]], 5);
      B.L(LEATHER[1], [[78, 75], [75, 88]], 5); B.O(BRASS[1], 74.5, 89, 3.6);
      hand(B, 77, 81, LIGHT);
    },
    moods: {
      'You came by sea? Good. T': 'worried',
      'The Jurchens took our no': 'sad',
      'And now travellers talk ': 'worried'
    }
  },
  'Buddhist Monk': {
    skin: 'tan', jaw: 'round', nose: 'broad', hair: SALT, bald: true, old: true, lidded: true, brow: '#4a3e4a',
    body: B => {
      wrapRobe(['#24242c', '#3a3a44', '#585864'])(B);
      B.B('#8a6a2c', [[56, 68], [70, 68], [80, 80], [82, 92], [44, 92], [50, 78]]);
      B.L('#c79a2e', [[58, 70], [48, 92]], 2); B.L('#c79a2e', [[68, 70], [64, 92]], 2); B.L('#c79a2e', [[50, 80], [81, 80]], 2);
      beads(B, [WOOD[1]], 3, 17);
    },
    hat: H => { H.B('#e8a870', [[32, 17], [37, 10], [45, 8], [53, 10], [59, 17], [52, 14], [45, 13], [38, 14]]); H.L('#f8c890', [[45, 13], [54, 16], [58, 22]], 3, 1); for (const [x, y] of [[40, 17], [46, 19], [52, 22]]) H.D('#aa5e48', x, y, 2, 2); },
    item: B => staff(B, 11, TANH, (b, x, y) => {   // the ringed monk's staff
      for (let i = 0; i < 16; i++) b.L(BRASS[1], [[x + Math.cos(i / 16 * 6.29) * 7, y + Math.sin(i / 16 * 6.29) * 8], [x + Math.cos((i + 1) / 16 * 6.29) * 7, y + Math.sin((i + 1) / 16 * 6.29) * 8]], 3);
      b.L(BRASS[1], [[x, y + 8], [x, y - 11]], 3); b.O(BRASS[2], x, y - 11, 3);
      b.O(BRASS[2], x - 7, y + 4, 2.4); b.O(BRASS[2], x + 7, y + 4, 2.4);
    }),
    moods: {
      'Buddhism came to China f': 'happy',
      'Confucius tells you how ': 'happy'
    }
  },

  // ------------------------------------------------------------ Baghdad, the Abbasid capital
  'The Caliph': {
    skin: 'tan', jaw: 'soft', nose: 'straight', hair: BROWN, beard: 'long', moustache: true, lidded: true,
    body: B => { gown(BLACKCLOTH)(B); tiraz(B); },
    hat: under((H, h) => { turban(['#0c0814', '#24202c', '#4c4660'], '#c89c38')(H, h); const F = H.fit(1.14, 1.5); tail(F, ['#0c0814', '#4c4660']); F.O(GOLD, 42, 18, 3.4); F.O('#e4e0f0', 42, 18, 1.6); }),
    item: B => staff(B, 74, TANH, (b, x, y) => { b.O(BRASS[1], x, y, 6, 7); b.O(BRASS[2], x - 2, y - 2, 2.4); b.L(BRASS[0], [[x - 6, y + 6], [x + 6, y + 7]], 3); }),
    moods: {
      'I am the caliph, ruler o': 'happy',
      'In truth the Seljuk sult': 'sad',
      'Please do not tell him I': 'worried'
    }
  },
  'Seljuk Sultan': {
    skin: 'tan', jaw: 'wide', nose: 'broad', hair: BLACK, moustache: 'big', beard: 'goatee', thick: true, eyeW: 9,
    body: B => {
      gown(TEAL)(B); tiraz(B);
      B.L(BRASS[1], [[20, 86], [46, 91], [72, 84]], 6); B.O(BRASS[2], 46, 90, 3);
    },
    back: (H, h) => H.B(h[1], [[60, 30], [70, 36], [72, 56], [66, 66], [62, 52]]),
    hat: under(sharbush),
    item: B => {   // a sheathed sabre, hilt up
      B.L('#4c1420', [[68, 92], [80, 70]], 9); B.L(BRASS[1], [[69, 90], [79, 72]], 2);
      B.L(BRASS[1], [[73, 64], [88, 73]], 5);
      B.L(LEATHER[1], [[81, 68], [85, 58]], 6); B.O(BRASS[1], 86, 56, 4); B.O(BRASS[2], 85, 54, 2);
      hand(B, 76, 81, TANH);
    },
    moods: {
      'We Seljuks are Turks. We': 'happy',
      'Hah. You would make a de': 'happy',
      'No. Go and learn your ma': 'angry',
      'The caliph prays. I rule': 'happy'
    }
  },
  'Hospital Doctor': {
    skin: 'tan', jaw: 'long', nose: 'straight', hair: SALT, beard: 'full', moustache: true, old: true,
    body: B => { gown(LINEN, '#3f6fa8')(B); tiraz(B, '#3f6fa8'); },
    hat: under((H, h) => { turban(BLUE, '#f1ece0')(H, h); tail(H.fit(1.14, 1.5), BLUE); }),
    item: lift(6, B => {   // the physician's glass flask
      B.L('#a8d8e8', [[74, 70], [74, 58]], 7);
      B.O('#a8d8e8', 74, 79, 13, 12);
      B.B('#e0b040', [[63, 79], [74, 77], [85, 79], [82, 87], [74, 90], [66, 87]]);
      B.L('#ffffff', [[66, 74], [65, 80]], 3); B.D('#ffffff', 72, 61, 2, 6);
      B.L(WOOD[1], [[70, 56], [78, 56]], 4);
      hand(B, 73, 90, TANH);
    }),
    moods: {
      'Welcome to the hospital ': 'happy',
      'We test things here. Exp': 'happy',
      'Healthy mind. Keep it th': 'happy',
      'Your timeline needs medi': 'worried',
      'Wash your hands before y': 'happy'
    }
  },
  'Scholar of the Stars': {
    skin: 'brown', jaw: 'gaunt', nose: 'long', hair: WHITE, beard: 'long', moustache: true, old: true,
    body: B => { gown(BLUE, '#f1ece0')(B); tiraz(B, '#f4c864'); },
    hat: under((H, h) => { flatTurban(LINEN, '#3f6fa8')(H, h); tail(H.fit(1.14, 1.5), LINEN); }),
    item: lift(7, B => {   // a brass astrolabe
      const x = 73, y = 79;
      B.L(BRASS[0], [[x - 3, y - 14], [x, y - 20], [x + 3, y - 14]], 3);
      B.O(BRASS[0], x, y, 14); B.O(BRASS[1], x, y, 12); B.O(BRASS[2], x - 3, y - 4, 5);
      for (let i = 0; i < 20; i++) B.L(BRASS[0], [[x + Math.cos(i / 20 * 6.29) * 8, y + 2 + Math.sin(i / 20 * 6.29) * 7], [x + Math.cos((i + 1) / 20 * 6.29) * 8, y + 2 + Math.sin((i + 1) / 20 * 6.29) * 7]]);
      B.L('#2a1224', [[x - 9, y + 6], [x + 9, y - 6]], 2); B.O(BRASS[2], x, y, 2.4);
      hand(B, 66, 89, BRWN);
    }),
    moods: {
      'Is that a scroll from In': 'surprised',
      'With these I can finish ': 'happy',
      'The Christians in the We': 'happy',
      'I work on trigonometry, ': 'happy',
      'But writing large number': 'sad',
      'With Indian numbers my s': 'happy'
    }
  },
  'Rug Maker': {
    skin: 'tan', jaw: 'round', nose: 'broad', hair: BLACK, beard: 'full', moustache: 'big',
    body: B => { plain(RED, '#f1ece0')(B); B.P('#2a2a3a', [[14, 92], [20, 73], [33, 66], [38, 92]]); B.P('#2a2a3a', [[78, 92], [72, 73], [58, 66], [54, 92]]); },
    hat: under(roundCap(LINEN, '#8c6c8c', '#3f6fa8')),
    item: lift(4, B => {   // a rolled knotted rug
      B.L('#8c2838', [[60, 92], [82, 62]], 17);
      B.L('#f4c864', [[57, 85], [72, 96]], 3); B.L('#f4c864', [[72, 65], [86, 76]], 3);
      B.L('#28486c', [[64, 75], [80, 87]], 4);
      B.O('#c8b080', 82, 62, 8.5); B.O('#8c2838', 82, 62, 5.5); B.O('#f4c864', 82, 62, 2.4);
      for (const x of [56, 60, 64]) B.L('#f4ead0', [[x, 88], [x - 4, 92]], 2);
      hand(B, 66, 83, TANH);
    }),
    moods: {
      'My rugs sell from Venice': 'happy',
      'My neighbors are a Jewis': 'happy'
    }
  },
  'Tapestry Merchant': {
    skin: 'light', jaw: 'square', nose: 'straight', hair: BROWN, beard: 'long', moustache: true, iris: '#3c2418',
    body: B => { gown(PLUM, '#f4c864')(B); shawl(B, ['#b8a890', '#e8dcc0', '#3f6fa8']); },
    hat: under(boundCap(['#161c30', '#2a3454', '#465480'])),
    item: lift(6, B => {   // a patterned hanging on its rod
      B.P('#2f6a5a', [[58, 65], [88, 63], [89, 90], [60, 92]]);
      B.P('#f4ead0', [[62, 69], [85, 67], [86, 86], [64, 88]]);
      B.B('#b8312a', [[74, 69], [83, 77], [74, 86], [66, 78]]); B.B(GOLD, [[74, 73], [79, 77], [74, 82], [70, 78]]); B.O('#28486c', 74.5, 77.5, 2);
      B.L(WOOD[1], [[55, 65], [90, 62]], 4);
      for (let x = 62; x < 88; x += 5) B.L('#c89c38', [[x, 90], [x, 92]], 2);
      hand(B, 63, 85, LIGHT);
    }),
    moods: {
      'My cousin works with Mus': 'happy'
    }
  },
  'Textile Trader': {
    skin: 'tan', jaw: 'narrow', nose: 'long', hair: BROWN, beard: 'jaw', moustache: true,
    body: B => { plain(GREEN)(B); B.L(BRASS[1], [[35, 66], [45, 80], [55, 66]]); B.L(BRASS[2], [[45, 79], [45, 89]], 3); B.L(BRASS[2], [[41, 83], [49, 83]], 3); },
    hat: (H, h) => {   // a hooded headcloth, olive wool
      H.cut(24);
      H.B('#38481c', [[18, 62], [20, 19], [31, 8], [47, 4], [63, 9], [73, 23], [74, 46], [78, 64], [64, 68], [59, 54], [61, 28], [44, 23], [30, 26], [25, 38], [27, 58]]);
      H.B('#5c7430', [[30, 10], [47, 5], [62, 10], [70, 22], [58, 17], [41, 13]]);
      H.L('#8cac54', [[24, 34], [30, 24], [44, 21], [60, 25], [63, 40], [66, 58]], 2);
    },
    item: lift(0, B => {   // bolts of cloth
      [['#b8312a', '#d85040', 82], ['#3f6fa8', '#6090c8', 73], ['#e8b84a', '#fff0a0', 64]].forEach(([c, l, y], i) => {
        B.L(c, [[4 + i * 2, y + 3], [30 + i, y]], 10); B.L(l, [[5 + i * 2, y], [29 + i, y - 2.6]], 2);
        B.O(l, 30 + i, y, 4, 5); B.O(c, 30 + i, y, 1.8, 2.4);
      });
      hand(B, 14, 88, TANH);
    }),
    moods: {
      'Silk Road merchants come': 'happy',
      'Two questions, and if yo': 'happy',
      'Sharp! Fair winds to you': 'happy',
      'Ah, a pity. Try again la': 'sad',
      'Muslim, Jewish and Chris': 'happy'
    }
  },
  'Translator': {
    skin: 'light', jaw: 'narrow', nose: 'small', hair: BROWN, eyeW: 11, iris: '#3c6c4c',
    body: B => { gown(['#5c4420', '#8a6a3a', '#ac8c54'], '#f1ece0')(B); },
    hat: under((H, h) => {   // two cloths crossed over each other
      turban(['#a87c28', '#e8b84a', '#fff0a0'])(H, h);
      const F = H.fit(1.14, 1.5); F.L('#8a5434', [[23, 26], [40, 16], [62, 9]], 3); F.L('#8a5434', [[68, 25], [52, 14], [30, 11]], 3);
    }),
    item: lift(3, (B, H) => {   // an open book and the quill he copies with
      B.P('#5a1c24', [[2, 75], [18, 80], [35, 73], [36, 88], [19, 93], [4, 90]]);
      B.P(PAPER[1], [[4, 73], [18, 78], [18, 90], [6, 87]]); B.P(PAPER[2], [[18, 78], [33, 71], [34, 85], [18, 90]]);
      for (const y of [78, 82]) { B.L(INKLINE, [[7, y], [15, y + 3]]); B.L(INKLINE, [[21, y + 2], [31, y - 3]]); }
      B.L('#f1ece0', [[27, 78], [27, 62]], 5, 1); B.L('#8c6c8c', [[27, 80], [27, 64]]);
      hand(B, 27, 81, LIGHT);
    }),
    moods: {
      'Jewish and Muslim schola': 'happy',
      'One day those books will': 'happy'
    }
  },

  // ------------------------------------------------------------ Sind, the Delhi sultanate
  'Hindu Holy Man': {
    skin: 'brown', jaw: 'long', nose: 'straight', hair: SALT, beard: 'long', moustache: true, old: true,
    body: B => { drape(OCHRE.slice(), [OCHRE[0], OCHRE[2]])(B); beads(B, ['#5c2c18', '#8a4424'], 2.8, 15); },
    back: (H, h) => H.B(h[1], [[23, 24], [44, 8], [68, 16], [76, 36], [78, 62], [68, 70], [60, 54], [26, 50]]),
    hat: (H, h) => {   // long hair coiled up, with marks of devotion
      H.O(h[1], 47, 9, 10, 7); H.O(h[2], 49, 6, 4, 2); H.L(h[0], [[39, 11], [55, 9]]);
      neat(H, h);
      H.L(h[0], [[45, 14], [44, 23]]); H.L(h[2], [[30, 21], [40, 16]], 2); H.L(h[2], [[52, 16], [62, 23]], 2);
      H.L(h[2], [[65, 30], [70, 42], [71, 55]], 2); H.L(h[0], [[62, 36], [65, 48], [65, 58]]); H.L(h[0], [[70, 34], [74, 48], [74, 60]]);
      for (const y of [25, 27.5]) H.L('#f1ece0', [[37, y + 0.5], [50, y]]);
      H.O('#c8262c', 43, 27, 1.6);
    },
    item: B => {   // the one string lute he sings to
      B.L(WOOD[1], [[72, 82], [83, 36]], 4); B.L(WOOD[2], [[74, 74], [82, 40]]);
      B.O(WOOD[0], 72, 82, 12, 10); B.O(WOOD[1], 70, 80, 9, 7.5); B.O('#e8dcc0', 70, 82, 5, 4);
      B.L('#fffaf0', [[70, 84], [81, 40]]);
      B.O(BRASS[1], 83, 38, 3); B.L(WOOD[0], [[78, 41], [88, 43]], 3);
      hand(B, 77, 66, BRWN);
    },
    moods: {
      'Listen. I sing the sacre': 'happy',
      'The Sufi saint across th': 'happy',
      'You listen well. The son': 'happy',
      'Philosophy, poetry, musi': 'happy'
    }
  },
  'Sufi Saint': {
    skin: 'tan', jaw: 'soft', nose: 'small', hair: WHITE, beard: 'full', moustache: true, old: true,
    body: B => {   // a patched wool cloak
      habit(['#44382c', '#6a5a4a', '#8c7c68'])(B);
      B.P('#8c5434', [[20, 78], [29, 76], [31, 86], [22, 88]]); B.P('#3c5c54', [[60, 82], [70, 80], [72, 90], [62, 92]]);
      for (const [x, y] of [[20, 78], [29, 86], [60, 82], [70, 90]]) B.D('#e8dcc0', x, y, 2, 1);
    },
    hat: under((H, h) => { turban(TEAL)(H, h); tail(H.fit(1.14, 1.5), TEAL); }),
    item: lift(6, B => {   // a frame drum
      B.O(WOOD[0], 73, 77, 15); B.O(WOOD[2], 73, 77, 13); B.O('#f4ead0', 73, 77, 11); B.O('#fffaf0', 70, 73, 4.5);
      for (const [x, y] of [[73, 64], [85, 72], [83, 86], [63, 86], [61, 72]]) B.O(BRASS[1], x, y, 2);
      hand(B, 66, 89, TANH);
    }),
    moods: {
      'We Sufis teach with poet': 'happy',
      'You listen well. The son': 'happy',
      'A song travels further t': 'happy'
    }
  },
  'Turkish Official': {
    skin: 'tan', jaw: 'square', nose: 'long', hair: BLACK, moustache: 'big', stubble: true,
    body: B => { gown(MAROON)(B); tiraz(B); B.L(LEATHER[0], [[20, 86], [46, 91], [72, 84]], 5); },
    back: (H, h) => H.B(h[1], [[60, 30], [70, 36], [71, 52], [64, 58], [61, 44]]),
    hat: under((H, h) => { turban(LINEN, '#7a1f2b')(H, h); const F = H.fit(1.14, 1.5); F.P(RED[1], [[40, 7], [44, -1], [50, -1], [52, 7]]); F.P(RED[2], [[45, 0], [49, 0], [50, 6], [46, 6]]); }),
    item: lift(5, B => {   // the tax register and the sultan's seal
      book(B, ['#3c2418', '#6c4428'], 56, 70);
      B.L('#c8262c', [[60, 68], [63, 92]], 4); B.O(BRASS[1], 63, 84, 4); B.O(BRASS[2], 62, 83, 1.6);
      hand(B, 61, 90, TANH);
    }),
    moods: {
      'This land belongs to the': 'happy',
      'Funny thing, though. We ': 'surprised'
    }
  },
  'Cotton Seller': {
    skin: 'brown', jaw: 'wide', nose: 'broad', hair: BLACK, moustache: 'big',
    body: B => { plain(LINEN, '#b8312a')(B); B.L('#b8312a', [[22, 84], [46, 90], [72, 82]], 5); },
    hat: under((H, h) => { flatTurban(RED, '#f4c864')(H, h); tail(H.fit(1.14, 1.5), RED); }),
    item: lift(6, B => {   // folded cotton cloth and an open boll
      [['#c8d4e8', 84], ['#f1ece0', 77], ['#e8a8a0', 70]].forEach(([c, y], i) => {
        B.P(c, [[54 + i, y], [86 - i, y - 3], [87 - i, y + 5], [55 + i, y + 8]]);
        B.L('#8c6c8c', [[55 + i, y + 7], [86 - i, y + 4]]);
      });
      B.L(WOOD[1], [[81, 70], [83, 60]], 3);
      for (const [x, y] of [[79, 58], [85, 56], [83, 62]]) B.O('#fffaf0', x, y, 4.4);
      B.L('#5c8c30', [[78, 63], [82, 66], [88, 62]], 3);
      hand(B, 60, 88, BRWN);
    }),
    moods: {
      'Fine cotton cloth, for t': 'happy',
      'Feel that. Softer than a': 'happy'
    }
  },
  'Mathematician': {
    skin: 'brown', jaw: 'soft', nose: 'long', hair: BLACK, iris: '#2a1224', eyeW: 11,
    body: B => { gown(YELLOW, '#c8262c')(B); shawl(B, LINEN); B.L('#c8262c', [[24, 86], [46, 91], [74, 82]], 5); },
    hat: (H, h) => {   // shaved back to a tied tuft, the mark of a learned man
      neat(H, h);
      H.O(h[1], 61, 17, 7, 6); H.O(h[2], 63, 15, 3, 2);
      H.L(h[0], [[55, 16], [59, 23]], 2);
      H.L(h[2], [[30, 22], [40, 16], [52, 16]], 2);
      H.L('#c8262c', [[43, 26], [43, 31]], 3);
    },
    item: lift(6, B => {   // a scroll of numbers
      B.P(PAPER[1], [[56, 68], [86, 65], [88, 90], [58, 92]]);
      B.L(PAPER[0], [[55, 68], [87, 65]], 6); B.L(PAPER[0], [[57, 92], [89, 89]], 6);
      B.L('#2a1224', [[62, 73], [65, 72], [65, 77]], 1.6);                                   // 1
      B.L('#2a1224', [[69, 72], [73, 71], [69, 76], [74, 75]], 1.6);                           // 2
      B.L('#2a1224', [[77, 71], [82, 70], [78, 73], [82, 74], [77, 76]], 1.6);                 // 3
      B.L('#2a1224', [[63, 80], [63, 83], [68, 83]], 1.6); B.L('#2a1224', [[67, 79], [67, 86]], 1.6);  // 4
      B.L('#2a1224', [[72, 81], [75, 79], [77, 82], [75, 85], [72, 83], [72, 81]], 1.6);        // 0
      B.O('#c8262c', 82, 82, 2.4);
      hand(B, 58, 86, BRWN);
    }),
    moods: {
      'A traveller! Have you se': 'surprised',
      'The scholars of Baghdad ': 'happy',
      'Numbers travel faster th': 'happy'
    }
  },
  'Villager': {
    skin: 'brown', jaw: 'gaunt', nose: 'straight', hair: SALT, stubble: true, moustache: true, old: true,
    body: B => { plain(LINEN, '#c8b8a8')(B); shawl(B, ['#5c4434', '#8c6c50', '#c8a064']); },
    hat: under((H, h) => { turban(['#a87c28', '#e8b84a', '#fff0a0'], '#c8262c')(H, h); tail(H.fit(1.14, 1.5), ['#a87c28', '#e8b84a']); }),
    item: lift(2, B => {   // a sheaf of grain and a sickle
      for (const [x, y] of [[62, 58], [68, 52], [75, 50], [82, 54]]) { B.L('#c8a040', [[73, 92], [x, y]], 3, 2); B.O('#f4d860', x, y, 3, 5.5); B.L('#a87c28', [[x, y - 4], [x, y + 3]]); }
      B.L('#8c5424', [[66, 78], [80, 78]], 4);
      B.L(STEEL[1], [[84, 82], [89, 72], [86, 63], [79, 61]], 4, 1); B.L(WOOD[1], [[84, 80], [81, 92]], 5);
      hand(B, 72, 84, BRWN);
    }),
    moods: {
      'The old people say the s': 'worried'
    }
  },

  // ------------------------------------------------------------ Constantinople
  'Chief of the Office of Stamps': {
    skin: 'light', jaw: 'wide', nose: 'long', hair: BROWN, beard: 'full', moustache: 'big', thick: true, iris: '#3c2418',
    body: B => {
      gown(PLUM)(B);
      B.L('#c89c38', [[18, 76], [34, 70], [45, 80], [58, 70], [76, 76]], 6);
      for (const [x, y] of [[22, 75], [32, 72], [45, 80], [60, 71], [72, 75]]) B.O('#b8243c', x, y, 1.8);
    },
    hat: under(tallCap(['#8c5c24', '#e8b84a', '#fff0a0'], '#5a3a6a')),
    item: lift(5, B => {   // the great stamp, red from use
      B.O(WOOD[0], 74, 62, 8, 7); B.O(WOOD[2], 72, 60, 3);
      B.L(WOOD[1], [[74, 66], [74, 78]], 8);
      B.P(BRASS[1], [[62, 76], [86, 76], [87, 84], [61, 84]]); B.P('#c8262c', [[61, 84], [87, 84], [86, 90], [62, 90]]);
      B.L(BRASS[2], [[63, 78], [85, 78]], 2);
      hand(B, 73, 71, LIGHT);
    }),
    moods: {
      'A visitor! You wish to t': 'surprised',
      'Some people call our way': 'happy',
      'Three stamps! In the rig': 'happy',
      'The empire sits between ': 'happy'
    }
  },
  // Two clerks share this name; the face is the one in blue at the first desk.
  'Clerk': {
    skin: 'light', jaw: 'narrow', nose: 'small', hair: GINGER, eyeW: 11, lidded: true,
    body: B => { gown(BLUE, '#e8dcc0')(B); },
    hat: under(roundCap(['#181828', '#2a2a3a', '#484864'], '#8c6c8c')),
    item: lift(4, (B, H) => {   // a wax tablet, a stylus and ink on his fingers
      B.P(WOOD[0], [[6, 70], [30, 67], [33, 90], [9, 92]]);
      B.P('#2c2420', [[10, 74], [27, 72], [29, 86], [12, 88]]);
      for (const y of [77, 81]) B.L('#c8a064', [[13, y], [19, y - 2], [25, y]]);
      B.L(BRASS[1], [[29, 88], [33, 68]], 3, 1);
      hand(B, 30, 84, LIGHT);
    }),
    moods: {
      'Correct. Stamp!': 'happy',
      'Incorrect. Please queue ': 'angry',
      'Next!': 'angry',
      'The second stamp. Answer': 'happy',
      'I have stamped four hund': 'sad'
    }
  },
  'Icon Painter': {
    skin: 'light', jaw: 'gaunt', nose: 'straight', hair: BROWN, beard: 'long', moustache: true, iris: '#2c5080',
    body: B => { habit(BLACKCLOTH)(B); },
    hat: cowl,
    item: lift(5, B => {   // a gold panel with a saint, still wet
      B.P(WOOD[0], [[58, 62], [87, 60], [89, 90], [60, 92]]);
      B.P('#e8b84a', [[61, 65], [85, 63], [86, 87], [63, 89]]);
      B.O('#fff0a0', 73, 72, 8);
      B.B('#8c2838', [[64, 88], [66, 80], [73, 77], [81, 79], [84, 87]]);
      B.O('#5c3428', 73, 72, 5, 5.5); B.O('#f2bc90', 73, 73, 3.4, 4.4);
      B.D('#2a1224', 71, 72, 1, 1); B.D('#2a1224', 74, 72, 1, 1);
      B.L(WOOD[1], [[56, 92], [60, 70]], 3); B.L('#c8262c', [[60, 70], [61, 64]], 4, 1);
      hand(B, 60, 83, LIGHT);
    }),
    moods: {
      'Icons. Holy pictures of ': 'happy',
      'Since the split with Rom': 'sad'
    }
  },
  'Fleet Sailor': {
    skin: 'tan', jaw: 'square', nose: 'broad', hair: BLACK, beard: 'jaw', moustache: true, thick: true, stubble: true,
    body: B => { plain(RED, '#e8dcc0')(B); B.L(LEATHER[1], [[24, 68], [52, 92]], 6); },
    hat: under(feltCap(BLUE, [BLUE[0], '#e8dcc0'])),
    item: lift(8, B => {   // the bronze nozzle that throws Greek fire
      B.L(BRASS[0], [[58, 92], [80, 70]], 11); B.L(BRASS[2], [[58, 88], [77, 69]], 2);
      B.L(BRASS[1], [[77, 73], [82, 68]], 15);
      B.B('#e8501c', [[80, 68], [78, 56], [82, 60], [84, 46], [87, 58], [89, 52], [89, 70], [84, 72]]);
      B.B('#ffb030', [[82, 68], [82, 60], [85, 55], [88, 65], [84, 70]]);
      B.O('#fff0a0', 83.5, 67, 2.4);
      hand(B, 65, 85, TANH);
    }),
    moods: {
      'See those warships? They': 'happy',
      'Want to try your luck ag': 'happy',
      'Ha! You would survive on': 'happy',
      'Overboard! Try again lat': 'angry',
      'Walls on land, fire at s': 'happy'
    }
  },
  'Venetian Merchant': {
    skin: 'rosy', jaw: 'long', nose: 'long', hair: BROWN, lidded: true, iris: '#3c6c4c',
    body: B => { gown(RED)(B); B.P('#7a1f2b', [[6, 92], [12, 74], [32, 66], [34, 92]]); B.L(GOLD, [[32, 67], [34, 92]], 2); B.O(GOLD, 32, 70, 3.4); },
    back: (H, h) => H.B(h[1], [[58, 28], [70, 34], [74, 54], [68, 62], [60, 54]]),
    hat: under(foldCap(MAROON)),
    item: lift(5, B => {   // a merchant's balance, heavier on his side
      B.L(BRASS[1], [[74, 92], [74, 62]], 4); B.L(BRASS[1], [[60, 69], [88, 61]], 3); B.O(BRASS[2], 74, 61, 3);
      for (const [x, y, d] of [[61, 69, 80], [85, 63, 72]]) {
        B.L(BRASS[0], [[x, y], [x - 5, d]]); B.L(BRASS[0], [[x, y], [x + 5, d]]);
        B.B(BRASS[1], [[x - 7, d], [x + 7, d], [x + 4, d + 5], [x - 4, d + 5]]);
      }
      coin(B, 59, 79); coin(B, 63, 80);
      hand(B, 74, 84, LIGHT);
    }),
    moods: {
      'Venice used to belong to': 'happy',
      'Between you and me, I wo': 'happy'
    }
  },
  'Market Seller': {
    skin: 'tan', jaw: 'round', nose: 'straight', hair: BLACK, moustache: 'big', stubble: true,
    body: B => { plain(['#b08418', '#e8b84a', '#fff0a0'], '#70341c')(B); B.P('#70341c', [[26, 82], [64, 82], [68, 92], [22, 92]]); },
    hat: under(feltCap(RED, [RED[0], RED[2]])),
    item: lift(8, B => {   // an amphora
      B.L('#8c4424', [[13, 72], [4, 68], [5, 79], [9, 81]], 3); B.L('#8c4424', [[23, 72], [32, 68], [31, 79], [27, 81]], 3);
      B.B('#c8743c', [[13, 63], [23, 63], [21, 72], [30, 80], [27, 89], [18, 93], [9, 89], [6, 80], [15, 72]]);
      B.B('#e89c5c', [[13, 77], [10, 82], [12, 88], [8, 84], [9, 79]]);
      B.L('#8c4424', [[11, 63], [25, 63]], 4);
      B.L('#f4ead0', [[9, 80], [18, 83], [27, 80]], 2);
      hand(B, 21, 88, TANH);
    }),
    moods: {
      'Carpets, linen, silk, in': 'happy',
      'Europe, Asia and Africa ': 'happy'
    }
  },
  "Visitor from Rus'": {
    skin: 'rosy', jaw: 'wide', nose: 'broad', hair: FAIR, beard: 'long', moustache: 'big', thick: true, iris: '#2c5080',
    body: B => {
      plain(LEATHER, '#c8262c')(B);
      B.L('#8a6a4a', [[14, 80], [30, 66], [40, 70]], 9); B.L('#8a6a4a', [[78, 80], [62, 66], [52, 70]], 9);
      for (const x of [18, 26, 66, 74]) B.L('#c0a070', [[x, x < 45 ? 74 : 72], [x + 3, x < 45 ? 70 : 76]], 2);
    },
    hat: under(furHat),
    item: lift(4, B => {   // a bundle of pelts
      [['#5c3c28', '#8c6440', 0], ['#7c7480', '#b8b0bc', 7], ['#8c4c24', '#c87c3c', 14]].forEach(([c, l, d]) => {
        B.B(c, [[62 + d, 62], [68 + d, 60], [74 + d, 70], [74 + d, 88], [70 + d, 84], [68 + d, 92], [64 + d, 86], [62 + d, 74]]);
        B.L(l, [[66 + d, 66], [69 + d, 82]], 3);
      });
      B.L(WOOD[0], [[61, 74], [89, 72]], 4);
      hand(B, 66, 82, ['#c46c60', '#f6b69c']);
    }),
    moods: {
      'Our prince Vladimir made': 'happy',
      'We even copied their bur': 'happy'
    }
  },
  'Wall Guard': {
    skin: 'light', jaw: 'square', nose: 'straight', hair: BLACK, stubble: true, thick: true,
    body: armour(BLUE),
    hat: under(mailHelmet),
    item: lift(0, B => {   // a long kite shield bearing a cross
      B.B(STEEL[0], [[2, 62], [17, 56], [33, 62], [31, 76], [18, 94], [6, 78]]);
      B.B('#b8312a', [[6, 65], [17, 60], [29, 65], [27, 75], [18, 89], [9, 76]]);
      B.L(BRASS[2], [[18, 62], [18, 86]], 4); B.L(BRASS[2], [[8, 70], [28, 70]], 4);
      B.O(STEEL[2], 18, 70, 3);
    }),
    moods: {
      'Fine. Stamp!': 'happy',
      'Wrong. The walls have he': 'angry',
      'Three rows of walls. Nob': 'happy'
    }
  },

  // ------------------------------------------------------------ Mali
  'Imam': {
    skin: 'deep', jaw: 'long', nose: 'straight', hair: WHITE, beard: 'full', moustache: true, old: true,
    body: B => { gown(LINEN, '#c8b8a8')(B); shawl(B, ['#2c6458', '#48907c', '#80c4a8']); },
    hat: under((H, h) => {
      turban(LINEN, '#c8b8a8')(H, h); tail(H.fit(1.14, 1.5), LINEN);
      const F = H.fit(1.14, 1.5);
      F.B(LINEN[1], [[30, 11], [34, 2], [46, -1], [58, 2], [62, 11], [46, 9]]);
      F.L(LINEN[0], [[31, 9], [46, 4], [61, 9]], 2);
    }),
    item: lift(5, B => { book(B, ['#1c4c3c', '#2c8058'], 58, 69); hand(B, 62, 87, DEEP); }),
    moods: {
      'Welcome to the mosque. I': 'happy',
      'Our king is seen as divi': 'happy'
    }
  },
  'Gold Trader': {
    skin: 'deep', jaw: 'wide', nose: 'small', hair: BLACK, earring: GOLD, lidded: true,
    body: B => { gown(TEAL)(B); B.L(BRASS[1], [[28, 68], [38, 80], [46, 82], [55, 80], [64, 68]], 4); B.O(BRASS[2], 46, 83, 4); },
    hat: under(zigzagCap(['#8c5c24', '#e8b84a', '#fff0a0'], '#2f7d6d')),
    item: lift(8, B => {   // nuggets and gold dust on a tray
      tray(B, 54, 83);
      for (const [x, y, r] of [[62, 80, 5], [72, 77, 6.5], [81, 80, 4.5], [68, 82, 4], [77, 82, 4]]) { B.O(BRASS[0], x, y, r, r * 0.75); B.O(BRASS[1], x - 0.5, y - 1, r * 0.75, r * 0.5); B.D(BRASS[2], x - 2, y - 3, 2, 2); }
      hand(B, 60, 89, DEEP);
    }),
    moods: {
      'Salt! From the desert! H': 'surprised',
      'Gold, straight from the ': 'worried',
      'The caravans take our go': 'happy'
    }
  },
  'Salt Trader': {
    skin: 'brown', jaw: 'gaunt', nose: 'long', hair: BLACK, stubble: true, iris: '#3c1c10',
    body: B => { gown(BLUE, '#e8dcc0')(B); B.B(NAVY[1], [[24, 68], [34, 76], [46, 79], [58, 75], [66, 68], [62, 82], [46, 88], [30, 82]]); B.L(NAVY[2], [[30, 74], [46, 82], [62, 74]], 2); },
    hat: under((H, h) => {   // the desert wrap: indigo cloth round the head and under the chin
      H.L(NAVY[0], [[62, 26], [65, 46], [58, 62], [46, 70], [34, 66]], 7, 5);
      turban(NAVY)(H, h);
    }),
    item: lift(5, B => {   // a slab of Saharan salt
      B.P('#c8c4d4', [[55, 70], [82, 62], [89, 67], [89, 86], [62, 94], [55, 88]]);
      B.P('#fffaff', [[55, 70], [82, 62], [89, 67], [62, 75]]); B.P('#e4e0ec', [[55, 70], [62, 75], [62, 94], [55, 88]]);
      B.L('#a8a4b8', [[66, 80], [72, 78], [75, 84]]); B.L('#a8a4b8', [[79, 70], [82, 78], [87, 77]]);
      B.L(WOOD[1], [[66, 72], [70, 92]], 3); B.L(WOOD[1], [[78, 69], [82, 89]], 3);
      hand(B, 62, 86, BRWN);
    }),
    moods: {
      'This salt crossed the Sa': 'happy',
      'Pay me back with a good ': 'happy'
    }
  },
  'Blacksmith': {
    skin: 'deep', jaw: 'square', nose: 'broad', hair: BLACK, beard: 'goatee', moustache: true, thick: true,
    body: B => {
      B.B(DEEP[0], [[2, 92], [8, 74], [24, 66], [44, 63], [66, 66], [82, 75], [88, 92]]);
      B.B('#8c4a34', [[8, 92], [13, 76], [26, 69], [66, 69], [77, 77], [82, 92]]);
      B.B(LEATHER[1], [[26, 66], [36, 66], [42, 76], [52, 76], [56, 66], [66, 68], [70, 92], [22, 92]]);
      B.L(LEATHER[2], [[36, 68], [42, 76], [52, 76], [56, 68]], 2);
      B.L(BRASS[1], [[12, 80], [22, 76]], 4);
    },
    hat: (H, h) => { coils(H, h); H.L('#c8682c', [[25, 28], [34, 22], [46, 20], [58, 22], [67, 29]], 4); },
    item: B => {   // the forge hammer
      B.L(WOOD[1], [[72, 92], [80, 62]], 6); B.L(WOOD[2], [[71, 90], [78, 66]]);
      B.P('#4a4660', [[66, 50], [89, 57], [86, 70], [63, 63]]); B.P('#8c88a4', [[66, 50], [89, 57], [88, 61], [65, 54]]);
      B.L('#e4e0f0', [[68, 53], [83, 57]], 2);
      hand(B, 75, 80, DEEP);
    },
    moods: {
      'Iron, fire, hammer. Blac': 'happy',
      'Strong. Good metal in yo': 'happy',
      'Soft. Back in the fire w': 'angry',
      'Clang. Clang. Sorry, did': 'surprised'
    }
  },
  'Griot': {
    skin: 'deep', jaw: 'narrow', nose: 'broad', hair: GREY, beard: 'goatee', moustache: true, old: true,
    body: B => { gown(RED, '#f4d03f')(B); beads(B, ['#f1ece0', '#5c2c18'], 2, 9); },
    hat: under(roundCap(YELLOW, '#b8312a', '#2f7d6d')),
    item: lift(6, B => {   // the kora: a great gourd with a long neck and many strings
      B.L(WOOD[1], [[19, 82], [13, 40]], 5);
      B.O(WOOD[0], 19, 81, 17, 13); B.O('#c8904c', 18, 80, 14, 10.5); B.O('#f4ead0', 18, 80, 8, 6.5);
      for (const d of [-4, 0, 4]) B.L('#fffaf0', [[13.5, 45], [18 + d, 85]]);
      B.L(WOOD[0], [[14, 80], [23, 80]], 2);
      for (const [x, y] of [[8, 74], [6, 82], [10, 89]]) B.D(BRASS[2], x, y, 2, 2);
      hand(B, 28, 85, DEEP);
    }),
    moods: {
      'I am a griot. I keep the': 'happy',
      'Shall I sing of Sundiata': 'happy',
      'Then hear it. Sundiata, ': 'happy',
      'You were not listening. ': 'angry',
      'A people without a griot': 'sad'
    }
  },
  'Dates Seller': {
    skin: 'deep', jaw: 'round', nose: 'small', hair: BLACK, female: true, earring: GOLD, eyeW: 11,
    body: B => { drape(OCHRE.slice(), [PURPLE[0], PURPLE[1]])(B); beads(B, [GOLD], 2, 8); },
    back: H => H.B(PURPLE[0], [[20, 30], [44, 14], [68, 20], [76, 40], [80, 68], [66, 74], [44, 70], [22, 70], [18, 50]]),
    hat: under(wrap(PURPLE, '#f4d03f', [62, 7])),
    item: lift(7, B => {   // a basket heaped with dates
      for (const [x, y] of [[60, 76], [66, 71], [73, 69], [80, 72], [85, 77], [69, 76], [77, 76]]) { B.O('#5c2414', x, y, 4, 5); B.O('#8c4020', x - 1, y - 1, 2.4, 3); B.D('#d89050', x - 2, y - 3, 1, 2); }
      B.B('#c89c50', [[54, 78], [89, 78], [84, 90], [72, 93], [59, 90]]);
      for (const y of [83, 88]) B.L('#8c6830', [[57, y], [87, y]]);
      for (let x = 60; x < 86; x += 6) B.L('#8c6830', [[x, 80], [x + 2, 90]]);
      B.L('#f4d890', [[54, 78], [89, 78]], 3);
      hand(B, 60, 89, DEEP);
    }),
    moods: {
      'Dates! Sweet desert date': 'happy',
      'Try one. First one is fr': 'happy'
    }
  },
  'Traveller from Later': {
    skin: 'tan', jaw: 'soft', nose: 'straight', hair: BROWN, beard: 'jaw', moustache: true, iris: '#3c2418', eyeW: 11,
    body: B => { habit(['#5c4c40', '#8a7a6a', '#ac9c88'])(B); B.L(LEATHER[1], [[68, 68], [32, 92]], 5); },
    hat: under((H, h) => { flatTurban(LINEN, '#8a7a6a')(H, h); tail(H.fit(1.14, 1.5), LINEN); }),
    item: lift(6, B => {   // an hourglass, running the wrong way
      B.P('#cfe8f4', [[64, 66], [84, 64], [76, 77], [84, 89], [65, 91], [73, 78]]);
      B.P('#e8b84a', [[68, 69], [80, 68], [74.5, 75]]); B.P('#e8b84a', [[68, 88], [81, 86], [75, 83]]);
      B.L('#e8b84a', [[74.5, 74], [74.8, 84]]);
      B.L(WOOD[1], [[61, 65], [87, 62]], 5); B.L(WOOD[1], [[62, 92], [87, 89]], 5);
      hand(B, 67, 83, TANH);
    }),
    moods: {
      'I am... from later. The ': 'worried',
      'In my time a famous Musl': 'happy',
      'Do not ask me how I know': 'worried'
    }
  }
};

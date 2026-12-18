// Chapter 4's faces (East Asia under the Mongols and after: Yuan Dadu, the Ming
// founder's China, Kamakura Japan and Tran Vietnam). Framing and emotions come
// from rig.js, shared clothes and hair from cast16.js.
// moods: how a line starts -> which face (else neutral).
import { tonsure, kamishimo, chonmage, topknot, short, bun } from '../cast16.js';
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

// ---------------------------------------------------------------- Yuan, Ming, Kamakura and Tran dress
const GREYCLOTH = ['#3c3c44', '#6a6a76', '#9898a8'];
const HEMP = ['#6c5c44', '#a89870', '#d0c298'];
const INDIGO = ['#141c3c', '#243c6c', '#3c5c9c'];
const BLACKISH = ['#0c0814', '#24202c', '#4c4660'];
const SAND = ['#8a6a2c', '#c8a050', '#f0d078'];
const SOOT = '#2c2428';
// the Ming round-collared robe with a square rank badge on the chest
const ming = (t, badge = '#e8b84a', bird = '#3f6fa8') => B => {
  tunic(B, t);
  B.L(t[2], [[32, 67], [45, 75], [58, 67]], 4);
  B.P(badge, [[34, 78], [57, 78], [57, 91], [34, 91]]);
  B.O(bird, 45.5, 84, 6, 4); B.L('#f1ece0', [[41, 82], [50, 86]], 2);
};
// a wide cone of woven straw
const strawHat = (c, cord = '#8c2838') => hat(H => {
  H.B(c[1], [[8, 30], [26, 18], [35, 8], [46, 3], [57, 8], [66, 18], [84, 30], [66, 31], [46, 27], [26, 31]]);
  H.B(c[2], [[44, 6], [56, 9], [66, 17], [54, 14]]);
  for (let x = 14; x < 80; x += 10) H.L(c[0], [[x, 29], [46 + (x - 46) * 0.3, 9]]);
  H.L(cord, [[26, 29], [24, 40]], 2); H.L(cord, [[66, 29], [68, 40]], 2);
});
// the Ming official's round black gauze cap with two short flat wings
const wusha = (c, band = GOLD) => hat(H => {
  H.L(c[0], [[64, 17], [80, 15]], 4); H.L(c[0], [[28, 17], [12, 15]], 4);
  H.B(c[1], [[26, 26], [27, 13], [36, 6], [48, 4], [60, 7], [66, 15], [67, 26], [46, 22]]);
  H.B(c[2], [[40, 8], [53, 7], [61, 12], [50, 12]]);
  H.L(band, [[26, 24], [38, 19], [54, 19], [67, 25]], 3);
});
// the emperor's flat board crown hung with strings of beads
const mianguan = hat(H => {
  H.B('#14101a', [[27, 24], [29, 13], [46, 10], [63, 13], [65, 24], [46, 21]]);
  H.L(GOLD, [[27, 22], [46, 18], [65, 22]], 3);
  H.P('#1c1424', [[17, 15], [46, 10], [75, 15], [73, 20], [46, 17], [19, 20]]);
  H.L('#48405c', [[20, 16], [46, 11], [72, 16]]);
  for (let x = 22; x <= 70; x += 6) { H.L('#e4e0f0', [[x, 20], [x, 26]]); H.D('#c8262c', x - 1, 26, 2, 2); }
});
// the Japanese eboshi: a soft black lacquered cap, tied under the chin
const eboshi = c => hat(H => {
  H.B(c[1], [[28, 25], [28, 12], [36, 5], [50, 2], [62, 6], [70, 14], [68, 26], [46, 22]]);
  H.B(c[2], [[44, 5], [58, 6], [66, 14], [52, 12]]);
  H.L(c[0], [[30, 22], [46, 19], [66, 23]], 3);
  H.L('#c8262c', [[67, 24], [70, 34], [66, 42]], 1.5);
});
// a samurai helmet: a domed bowl, flared neck guards and a pair of golden horns
const kabuto = c => hat(H => {
  H.B(c[0], [[60, 22], [72, 28], [77, 46], [67, 52], [62, 40]]);
  H.B(c[0], [[27, 25], [17, 30], [14, 47], [24, 49], [28, 38]]);
  for (const y of [34, 41]) { H.L(c[2], [[62, y], [72, y + 4]]); H.L(c[2], [[24, y], [17, y + 4]]); }
  H.B(c[1], [[24, 26], [26, 13], [36, 6], [46, 4], [56, 6], [66, 13], [68, 26], [46, 22]]);
  H.B(c[2], [[46, 6], [56, 8], [62, 14], [52, 12]]);
  H.L(GOLD, [[25, 24], [38, 20], [54, 20], [67, 24]], 3);
  H.L(GOLD, [[42, 8], [32, 1]], 3); H.L(GOLD, [[50, 8], [60, 1]], 3);
});
// a headband twisted round the brow and knotted at the side
const sweatband = (H, col = '#f1ece0') => { H.L(col, [[26, 25], [36, 20], [52, 19], [66, 24]], 4); H.L(col, [[66, 24], [72, 29], [70, 36]], 3); };
// the headcloth and a bundle of rough hair
const rough = (H, h, cloth = '#8a7a64') => { neat(H, h); sweatband(H, cloth); };
const shaven = (H, skin) => { H.B(skin, [[32, 17], [37, 10], [45, 8], [53, 10], [59, 17], [52, 14], [45, 13], [38, 14]]); };
const pipa = B => {
  B.L(WOOD[1], [[76, 82], [84, 40]], 4); B.L(WOOD[0], [[82, 42], [88, 38]], 4);
  B.O(WOOD[0], 76, 80, 11, 10); B.O('#c8904c', 75, 79, 9, 8);
  B.L('#fffaf0', [[75, 80], [84, 42]]); B.L('#fffaf0', [[78, 80], [85, 43]]);
  hand(B, 71, 84, LIGHT); hand(B, 80, 62, LIGHT);
};
const katana = B => {
  B.L('#e4e0f0', [[78, 90], [84, 44]], 4, 2); B.L('#8c88a4', [[79, 90], [85, 46]], 1);
  B.L(BRASS[1], [[72, 86], [86, 90]], 4); B.L('#24202c', [[78, 90], [76, 96]], 5);
  hand(B, 77, 88, LIGHT);
};
const hammer = B => {
  B.L(WOOD[1], [[74, 92], [80, 64]], 5); B.P('#4a4660', [[68, 52], [88, 58], [86, 70], [66, 64]]); B.L('#8c88a4', [[69, 54], [86, 59]], 2);
  hand(B, 75, 82, BRWN);
};
const sack = (B, c) => { B.B(c[0], [[56, 70], [66, 64], [78, 68], [86, 82], [82, 94], [60, 94], [54, 82]]); B.B(c[1], [[60, 74], [68, 68], [78, 72], [80, 84], [74, 90], [62, 88]]); B.L(c[0], [[62, 66], [76, 66]], 3); B.D('#2c2420', 68, 78, 2, 3); };
const torch = B => { B.L(WOOD[1], [[78, 92], [82, 56]], 4); B.B('#e8501c', [[78, 56], [78, 46], [82, 50], [83, 38], [88, 50], [88, 58], [83, 62]]); B.B('#ffb030', [[80, 56], [82, 46], [85, 53], [83, 59]]); hand(B, 79, 80, BRWN); };
const vasebox = lift(8, B => { B.B('#c8a064', [[56, 80], [88, 78], [84, 92], [60, 94]]); B.L('#8c6830', [[58, 84], [86, 82]]); for (const x of [64, 74, 82]) B.O(BRASS[1], x, 77, 3.4, 2.4); hand(B, 58, 90, LIGHT); });

// ---------------------------------------------------------------- the cast
// ---- townsfolk items
const EARTHY = ['#54442c', '#7a6a50', '#9c8c70'];
const SHAVE = '#d0865c';
const apronFolk = (B, col) => B.P(col, [[28, 78], [62, 78], [66, 92], [24, 92]]);
const spear = B => { B.L(WOOD[1], [[82, 95], [80, 44]], 4); B.P('#8c88a4', [[76, 50], [80, 34], [84, 50]]); B.L('#e4e0f0', [[80, 38], [80, 48]]); };

export default {
  // ------------------------------------------------------------ Dadu under the Yuan
  'Registrar of Persons': {
    skin: 'light', jaw: 'narrow', nose: 'small', hair: BLACK, lidded: true, eyeW: 11,
    body: B => { wrapRobe(['#243c5c', '#3c6490', '#6090c0'])(B); B.P('#e8dcc0', [[34, 80], [52, 80], [52, 92], [30, 92]]); },
    hat: under(softCap(['#14101a', '#2a2434', '#48405c'])),
    item: lift(4, B => { B.P(PAPER[1], [[58, 70], [84, 66], [86, 90], [60, 92]]); for (const y of [74, 79, 84]) B.L('#2a1224', [[62, y + 1], [80, y - 1]]); B.O('#c8262c', 80, 86, 2.6); hand(B, 62, 88, LIGHT); }),
    moods: { 'Last come': 'happy', 'Rank is about': 'happy' }
  },
  'Palace Guard': {
    skin: 'tan', jaw: 'square', nose: 'broad', hair: BLACK, stubble: true, thick: true,
    body: B => { armour(['#6c1830', '#a8283c', '#d0504c'])(B); },
    hat: under(leatherCap(['#202c40', '#3c5070', '#5c78a0'], '#c0c0cc')),
    moods: { 'Only Mongols': 'angry', 'Lady Chabi': 'neutral', "The Lady's guest": 'happy' }
  },
  'Inner Gate Guard': {
    skin: 'light', jaw: 'long', nose: 'straight', hair: BLACK, moustache: true, lidded: true,
    body: armour(NAVY),
    hat: under(mailHelmet),
    moods: { 'Southerners stay': 'angry', 'Papers say': 'neutral' }
  },
  'Theater Manager': {
    skin: 'light', jaw: 'round', nose: 'broad', hair: BROWN, moustache: true, beard: 'wisp', eyeW: 11,
    body: B => { gown(PURPLE, '#f4d03f')(B); shawl(B, ['#b8a890', '#e8dcc0', '#c8262c']); },
    hat: under(roundCap(PLUM, '#f4d03f', '#c8262c')),
    moods: { 'Disaster!': 'worried', 'Under the Song': 'angry', 'The whole cast': 'happy', 'Still missing': 'worried', 'Poetry and essays': 'happy' }
  },
  'Marco Polo': {
    skin: 'rosy', jaw: 'long', nose: 'long', hair: BROWN, moustache: true, beard: 'wisp', iris: '#3c6c4c',
    body: B => { gown(['#14283c', '#285078', '#4c80b0'], '#f4d03f')(B); shawl(B, MAROON); },
    hat: under(foldCap(MAROON)),
    item: lift(5, B => book(B, ['#3c2418', '#8c5c24'], 58, 69)),
    moods: { 'Marco Polo': 'happy', 'Palaces roofed': 'surprised', 'I am writing': 'happy', 'Mark my words': 'happy' }
  },
  'Money Changer': {
    skin: 'tan', jaw: 'wide', nose: 'small', hair: BLACK, moustache: true, beard: 'goatee',
    body: B => { gown(OCHRE.slice(), '#f4d03f')(B); B.L(BRASS[1], [[20, 86], [46, 91], [72, 84]], 5); },
    hat: under(foldCap(GREEN)),
    item: vasebox,
    moods: { 'Paper money': 'happy', 'The Mongols love': 'happy', 'Coins are': 'happy' }
  },
  'Potter': {
    skin: 'tan', jaw: 'round', nose: 'broad', hair: BLACK, stubble: true,
    body: B => { plain(['#70341c', '#b5652b', '#d0884c'])(B); B.P('#c8a064', [[26, 80], [64, 80], [68, 92], [22, 92]]); B.D('#8c5c24', 32, 84, 6, 4); },
    hat: under(softCap(['#5c4434', '#8a6a4a', '#c0a070'])),
    item: lift(6, B => { B.B('#c8743c', [[66, 66], [80, 66], [78, 72], [88, 80], [86, 90], [74, 94], [62, 90], [60, 80], [68, 72]]); B.L('#e8a060', [[64, 80], [64, 88]], 3); B.L('#8c4424', [[62, 80], [86, 80]], 2); hand(B, 60, 90, TANH); }),
    moods: { 'When the Mongols': 'worried', 'So here I am': 'happy' }
  },
  'Nestorian Christian': {
    skin: 'tan', jaw: 'narrow', nose: 'long', hair: BROWN, beard: 'full', moustache: true,
    body: B => { habit(LINEN)(B); B.L('#c8262c', [[46, 74], [46, 92]], 3); B.L('#c8262c', [[39, 82], [53, 82]], 3); },
    hat: cowl,
    moods: { 'I am a Nestorian': 'happy', 'Buddhists, Daoists': 'happy' }
  },
  'Daoist Priest': {
    skin: 'light', jaw: 'gaunt', nose: 'straight', hair: GREY, beard: 'long', old: true, lidded: true,
    body: B => { wrapRobe(['#6c4c10', '#b8903c', '#e0c070'])(B); B.L('#243c6c', [[34, 66], [46, 80]], 3); },
    hat: (H, h) => { neat(H, h); H.O(h[1], 47, 10, 8, 6); H.B('#14101a', [[38, 11], [41, 3], [53, 3], [56, 11], [47, 13]]); H.L(GOLD, [[34, 10], [60, 8]], 2); },
    moods: { 'The Khan keeps': 'happy', 'Then he does': 'happy' }
  },
  'Buddhist Monk': {
    skin: 'tan', jaw: 'round', nose: 'broad', hair: SALT, bald: true, old: true, lidded: true, brow: '#4a3e4a',
    body: B => { wrapRobe(['#6c3c14', '#b5652b', '#e8a060'])(B); beads(B, [WOOD[1]], 3, 17); },
    hat: H => { shaven(H, '#e8a870'); H.L('#f8c890', [[45, 13], [54, 16], [58, 22]], 3, 1); for (const [x, y] of [[40, 17], [46, 19], [52, 22]]) H.D('#aa5e48', x, y, 2, 2); },
    moods: { "Lady Chabi, the Khan's": 'happy', 'The peasants love': 'happy', 'Confucius rules': 'happy' }
  },
  'Persian Astronomer': {
    skin: 'tan', jaw: 'narrow', nose: 'long', hair: WHITE, beard: 'full', moustache: true, old: true, iris: '#2c5080',
    body: B => { gown(NAVY, '#f4c864')(B); tiraz(B, '#f4c864'); },
    hat: under((H, h) => { flatTurban(['#14283c', '#285078', '#4c80b0'], '#f1ece0')(H, h); tail(H.fit(1.14, 1.5), BLUE); }),
    item: lift(7, B => {
      const x = 73, y = 79;
      B.O(BRASS[0], x, y, 14); B.O(BRASS[1], x, y, 12); B.O(BRASS[2], x - 3, y - 4, 5);
      for (let i = 0; i < 20; i++) B.L(BRASS[0], [[x + Math.cos(i / 20 * 6.29) * 8, y + 2 + Math.sin(i / 20 * 6.29) * 7], [x + Math.cos((i + 1) / 20 * 6.29) * 8, y + 2 + Math.sin((i + 1) / 20 * 6.29) * 7]]);
      B.L('#2a1224', [[x - 9, y + 6], [x + 9, y - 6]], 2); B.O(BRASS[2], x, y, 2.4); hand(B, 66, 89, BRWN);
    }),
    moods: { 'Ah, a visitor!': 'happy', 'Perfect sightings': 'happy', 'Here, a shard': 'happy', 'The stars do not': 'happy' }
  },
  'Muslim Doctor': {
    skin: 'brown', jaw: 'soft', nose: 'straight', hair: BLACK, beard: 'jaw', moustache: true, eyeW: 11,
    body: B => { gown(['#3c5424', '#6a8a3a', '#8cac54'], '#f1ece0')(B); B.L('#f1ece0', [[18, 86], [46, 91], [74, 84]], 4); },
    hat: under(turban(TEAL, '#f1ece0')),
    item: lift(6, B => { B.O('#a8d8e8', 74, 79, 12, 11); B.L('#a8d8e8', [[74, 70], [74, 60]], 6); B.B('#c8262c', [[64, 80], [74, 78], [84, 80], [80, 88], [74, 90], [68, 88]]); B.L('#ffffff', [[66, 74], [65, 80]], 3); hand(B, 73, 90, BRWN); }),
    moods: { 'A sound': 'happy', 'Wrong. Rest': 'worried', 'Muslims sit': 'neutral' }
  },
  'Muslim Architect': {
    skin: 'tan', jaw: 'square', nose: 'straight', hair: BROWN, beard: 'full', thick: true,
    body: B => { gown(BLUE, '#e8dcc0')(B); B.L(LEATHER[1], [[20, 88], [46, 92], [74, 86]], 4); },
    hat: under((H, h) => { turban(['#a84c14', '#e8802e', '#f8ac54'], '#f1ece0')(H, h); }),
    item: lift(4, B => { B.L(BRASS[1], [[60, 64], [84, 90]], 3); B.L(BRASS[1], [[84, 64], [60, 90]], 3); B.L(BRASS[2], [[60, 90], [84, 90]], 3); B.O(BRASS[2], 72, 77, 3); hand(B, 62, 88, TANH); }),
    moods: { 'You like the imperial': 'happy', 'I also drew': 'happy', 'Every beam': 'happy' }
  },
  'Chinese Clerk': {
    skin: 'light', jaw: 'narrow', nose: 'small', hair: BLACK, moustache: true, eyeW: 11,
    body: wrapRobe(['#2c3c24', '#4c6c3c', '#74986c']),
    hat: under(softCap(['#24202c', '#3c3848', '#585470'])),
    item: lift(3, B => pen(B)),
    moods: { 'I keep records': 'worried', 'Mongols may not': 'sad', 'We Chinese run': 'worried' }
  },
  'Chief Censor': {
    skin: 'light', jaw: 'gaunt', nose: 'long', hair: SALT, moustache: true, beard: 'goatee', thick: true, lidded: true,
    body: B => { wrapRobe(['#10281c', '#1c4c34', '#2c7850'])(B); B.L(GOLD, [[33, 66], [46, 80], [59, 66]], 2); },
    hat: under(futou),
    moods: { 'The censors bureau': 'angry', 'My censors patrol': 'angry', 'I am not watching': 'happy' }
  },
  'Unemployed Scholar': {
    skin: 'light', jaw: 'long', nose: 'long', hair: BROWN, stubble: true, lidded: true, old: false,
    body: B => { wrapRobe(GREYCLOTH)(B); B.P('#8c6c44', [[20, 76], [28, 74], [30, 84], [22, 86]]); B.P('#3c5c54', [[60, 82], [70, 80], [72, 90], [62, 92]]); },
    hat: under(scholarCap),
    moods: { 'The examination hall': 'sad', 'His Confucian': 'sad', 'I still study': 'happy', 'Correct.': 'happy', 'Wrong!': 'angry', 'Barbarians in': 'angry' }
  },
  'Mongol Elder': {
    skin: 'tan', jaw: 'gaunt', nose: 'hooked', hair: WHITE, beard: 'wisp', old: true, lidded: true, thick: true,
    body: deel(['#44382c', '#6a5a4a', '#8c7c68'], '#8a6a4a', '#c0a070'),
    hat: under(steppeHat(FELT, FUR, '#6a5a4a')),
    moods: { 'The Khan sleeps': 'surprised', 'He uses the': 'worried' }
  },
  'Mongol Huntress': {
    skin: 'tan', jaw: 'round', nose: 'small', hair: BLACK, female: true, earring: '#48b8b0',
    body: deel(['#3c5424', '#6a8a3a', '#8cac54'], '#c8262c', '#f1ece0'),
    hat: (H, h) => { neat(H, h); sidebraid(H, h, '#48b8b0'); leatherCap(['#3a2418', '#6c4428', '#8c6440'], '#c0a070')(H, h); },
    moods: { 'Bind my feet': 'angry', 'We Mongol women': 'happy', 'Tomorrow we hunt': 'happy' }
  },
  "The Khan's Kinswoman": {
    skin: 'light', jaw: 'wide', nose: 'straight', hair: BROWN, female: true, thick: true,
    body: B => { deel(['#7a1f2b', '#b8312a', '#d85040'], GOLD, '#f4d03f')(B); B.B(IRON[1], [[8, 82], [22, 70], [30, 80], [18, 90]]); },
    hat: (H, h) => { neat(H, h); sidebraid(H, h, '#f4d03f'); H.L('#c8262c', [[26, 25], [36, 20], [52, 19], [66, 24]], 4); },
    moods: { 'I am the daughter': 'happy', 'Suitors line up': 'happy', 'You are no suitor': 'happy', 'You threw me': 'angry', 'Again tomorrow': 'angry' }
  },
  "The Khan's Son": {
    skin: 'tan', jaw: 'soft', nose: 'small', hair: BLACK, child: true, eyeW: 11,
    body: B => { gown(['#a84c14', '#e8802e', '#f8ac54'], '#7a1f2b')(B); },
    hat: under(tallCap(['#6c4c10', '#c89c38', '#f4d03f'], '#7a1f2b', '#48b8b0')),
    moods: { 'My father wants': 'worried', 'Also I am not': 'happy' }
  },
  'Confucian Tutor': {
    skin: 'light', jaw: 'long', nose: 'long', hair: SALT, beard: 'long', moustache: true, old: true, lidded: true,
    body: wrapRobe(['#4c1420', '#7a1f2b', '#a84050']),
    hat: under(roundCap(['#1c2030', '#2c3450', '#48567c'], '#f1ece0')),
    moods: { 'The Khan admires': 'neutral', 'So he builds': 'worried' }
  },
  'Court Musician': {
    skin: 'light', jaw: 'soft', nose: 'small', hair: BLACK, eyeW: 11,
    body: B => { wrapRobe(['#6c1830', '#a8283c', '#d0504c'])(B); B.L(GOLD, [[33, 66], [46, 80], [59, 66]], 2); },
    hat: under(softCap(['#6c4c10', '#a8803c', '#d8b060'])),
    item: pipa,
    moods: { 'The Khan brought': 'happy', 'The Mongol lords': 'happy' }
  },
  'Kubilai Khan': {
    skin: 'light', jaw: 'wide', nose: 'broad', hair: BLACK, beard: 'goatee', moustache: 'big', lidded: true, thick: true,
    body: B => { deel(WHITEROBE, '#c8262c', '#c89c38')(B); tiraz(B, '#c89c38'); },
    hat: under(steppeHat(['#a89c84', '#e8dcc0', '#fffaf0'], ['#2c2820', '#5c5048', '#a89c8c'], '#c8262c')),
    moods: { 'I am Kubilai': 'happy', 'I took the Song': 'happy', 'Something is pulling': 'worried', 'Japan sank': 'angry', 'I have not learned': 'sad' }
  },
  'Famous Actor': {
    skin: 'light', jaw: 'soft', nose: 'small', hair: BLACK, eyeW: 11, earring: GOLD,
    body: B => { gown(PURPLE, '#f4d03f')(B); shawl(B, ['#b8243c', '#e04c5c', '#f8808c']); beads(B, [GOLD], 2.2, 10); },
    hat: under(tallCap(['#8c1c3c', '#d84c78', '#f8808c'], '#f4d03f', '#48b8b0')),
    moods: { 'Me? Lost?': 'happy', 'Darling': 'happy', 'The play!': 'surprised', 'Is that the time': 'happy' }
  },
  'Actor': {
    skin: 'tan', jaw: 'round', nose: 'broad', hair: BROWN, moustache: true,
    body: B => { gown(YELLOW, '#c8262c')(B); B.L('#c8262c', [[22, 86], [46, 91], [72, 84]], 5); },
    hat: under(softCap(['#8c1c1c', '#c8262c', '#e86058'])),
    moods: { 'Tonight, the Romance': 'happy', 'The old scholars': 'happy', 'I play the maid': 'happy' }
  },
  'Lady Chabi': {
    skin: 'light', jaw: 'soft', nose: 'straight', hair: BLACK, female: true, earring: GOLD, lidded: true,
    body: B => { deel(['#1c4c44', '#2f7d6d', '#58b8a0'], '#f4d03f', '#f4d03f')(B); beads(B, ['#48b8b0', GOLD], 2, 9); },
    back: (H, h) => H.B(h[1], [[24, 26], [44, 12], [66, 18], [74, 40], [72, 62], [62, 60], [30, 54]]),
    hat: under(boqta(['#5c1c34', '#a83458', '#d06080'], '#f4c864')),
    moods: { 'I am Chabi': 'happy', 'The general wants': 'angry', 'Herd them back': 'neutral', 'Well done': 'happy', 'And you are my guest': 'happy', 'Harsh treatment': 'angry' }
  },
  'Mongol General': {
    skin: 'tan', jaw: 'square', nose: 'hooked', hair: GREY, beard: 'jaw', moustache: 'big', thick: true,
    body: B => { armour(['#241c28', '#4a3e4a', '#7a6c74'])(B); B.L(GOLD, [[18, 86], [46, 91], [74, 84]], 5); },
    hat: under(steppeHat(['#6c1830', '#a8283c', '#d0504c'], FUR, GOLD)),
    moods: { 'Grass!': 'angry', 'The Lady has': 'sad' }
  },
  'Farmer': {
    skin: 'tan', jaw: 'round', nose: 'broad', hair: BLACK, stubble: true,
    body: plain(['#3c4c54', '#6a7e84', '#98aeb4']),
    hat: strawHat(SAND),
    moods: { 'The Khan lowered': 'happy', 'Funny.': 'happy' }
  },
  'Granary Keeper': {
    skin: 'tan', jaw: 'long', nose: 'straight', hair: GREY, moustache: true, old: true, lidded: true,
    body: wrapRobe(['#6c4c10', '#a8803c', '#d8b060']),
    hat: under(roundCap(['#5c4434', '#8a6a4a', '#c0a070'], '#c0a070')),
    moods: { 'Rats are': 'angry' }
  },
  'Village Teacher': {
    skin: 'light', jaw: 'narrow', nose: 'long', hair: BLACK, moustache: true, beard: 'goatee', eyeW: 11,
    body: wrapRobe(['#4c1c54', '#7a3c8c', '#a060b4']),
    hat: under(softCap(['#3c3c44', '#6a6a76', '#9898a8'])),
    item: lift(3, B => { B.L(WOOD[1], [[80, 92], [70, 52]], 3); B.L(WOOD[0], [[66, 52], [74, 52]], 3); hand(B, 78, 82, LIGHT); }),
    moods: { "The Khan's advisors": 'happy', 'The scholars hate': 'angry', 'Excellent!': 'happy', 'Hmm.': 'worried', 'Repeat after me': 'happy' }
  },
  'Mongol Cavalryman': {
    skin: 'brown', jaw: 'wide', nose: 'broad', hair: BLACK, moustache: 'big', stubble: true,
    body: B => { armour(LEATHER)(B); },
    hat: under(feltCap(['#202c40', '#3c5070', '#5c78a0'], ['#202c40', '#c0c0cc'])),
    moods: { 'These are my': 'happy' }
  },
  'Abbot': {
    skin: 'tan', jaw: 'round', nose: 'small', hair: WHITE, bald: true, old: true, lidded: true, brow: '#a8a0a8',
    body: B => { wrapRobe(['#6c1c14', '#a8381c', '#d86840'])(B); B.L(GOLD, [[20, 78], [30, 90]], 3); beads(B, [WOOD[1], '#fff2b0'], 2.6, 15); },
    hat: H => { shaven(H, '#e8a870'); H.L('#f8c890', [[45, 13], [54, 16], [58, 22]], 3, 1); },
    moods: { 'These are the 1350s': 'worried', 'Famine in the': 'sad', 'Our old novice': 'happy' }
  },
  'Zhu, a young monk': {
    skin: 'brown', jaw: 'wide', nose: 'broad', hair: BLACK, bald: true, thick: true, eyeW: 11,
    body: B => { wrapRobe(['#4c4030', '#7c6c50', '#a89878'])(B); B.P('#8c5434', [[22, 78], [32, 76], [34, 86], [24, 88]]); B.P('#6c7c5c', [[58, 82], [70, 80], [72, 90], [60, 92]]); },
    hat: H => { shaven(H, '#d68c5a'); H.L('#edaf78', [[45, 13], [54, 16], [58, 22]], 3, 1); },
    moods: { 'In 1344': 'sad', 'Since then': 'sad', 'The village down': 'worried', 'You fed them': 'happy', 'I cannot sweep': 'angry', 'Do not tell': 'worried' }
  },
  'Hungry Villager': {
    skin: 'tan', jaw: 'gaunt', nose: 'long', hair: BLACK, stubble: true, lidded: true,
    body: B => { plain(['#4c4438', '#7c7060', '#a89c84'], '#c8b8a8')(B); B.P('#c8b098', [[20, 76], [28, 74], [30, 84], [22, 86]]); },
    hat: (H, h) => rough(H, h, '#a89c84'),
    moods: { 'Taxes up': 'angry', 'Our elder waits': 'sad', 'Rice!': 'surprised', 'The new emperor': 'happy' }
  },
  'Village Elder': {
    skin: 'brown', jaw: 'round', nose: 'broad', hair: WHITE, beard: 'wisp', moustache: true, old: true, lidded: true,
    body: B => { plain(['#5c4c40', '#8a7a6a', '#ac9c88'], '#f1ece0')(B); shawl(B, ['#3c5c54', '#6c8c80', '#a0c0b4']); },
    hat: under(roundCap(['#3c4c54', '#6a7e84', '#98aeb4'], '#c8b8a8')),
    moods: { 'Rice! You carried': 'happy', 'Three sacks!': 'happy', 'Take this strange': 'surprised', 'We need three': 'worried', 'The granary is full': 'happy' }
  },
  'Road Mender': {
    skin: 'brown', jaw: 'square', nose: 'broad', hair: BLACK, thick: true,
    body: B => { plain(['#38383f', '#5a5a66', '#7a7a88'])(B); B.D('#8c6c44', 30, 82, 8, 5); },
    hat: (H, h) => rough(H, h, '#c8b8a8'),
    item: lift(2, B => { B.L(WOOD[1], [[72, 92], [82, 56]], 4); B.P(IRON[1], [[76, 50], [90, 54], [86, 62], [76, 58]]); hand(B, 74, 82, BRWN); }),
    moods: { 'Forced labor': 'angry', 'The tax farmers': 'worried', 'The emperor lowered': 'happy' }
  },
  'Tax Official': {
    skin: 'light', jaw: 'round', nose: 'small', hair: BROWN, moustache: true, lidded: true,
    body: B => { wrapRobe(['#5c1c34', '#a83458', '#d06080'])(B); B.O('#f4d03f', 30, 80, 2.6); B.O('#f4d03f', 36, 84, 2.6); },
    hat: under(futou),
    moods: { 'Graft?': 'happy', 'Since Lady Chabi': 'worried' }
  },
  'Storehouse Clerk': {
    skin: 'tan', jaw: 'narrow', nose: 'small', hair: BLACK, moustache: true, eyeW: 11,
    body: wrapRobe(['#4c4030', '#7c6c50', '#a89878']),
    hat: under(roundCap(['#24202c', '#3c3848', '#585470'], '#8c6c8c')),
    moods: { 'That makes three': 'worried', 'My master skims': 'worried', 'I cannot hand': 'worried', 'You already have': 'worried', 'The master never': 'happy' }
  },
  'White Lotus Preacher': {
    skin: 'light', jaw: 'long', nose: 'straight', hair: WHITE, beard: 'wisp', old: true, brow: '#a8a0a8',
    body: B => { wrapRobe(LINEN)(B); B.L(RED[1], [[18, 87], [46, 91], [74, 86]], 4); },
    hat: under(roundCap(LINEN, '#c8262c', '#f4d03f')),
    item: lift(4, B => { for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28; B.O('#fffaf0', 72 + Math.cos(a) * 7, 78 + Math.sin(a) * 7, 4, 2.6); } B.O('#f4d03f', 72, 78, 4); hand(B, 62, 90, LIGHT); }),
    moods: { 'The White Lotus': 'angry', 'Our masters': 'happy', 'Probably': 'happy' }
  },
  'Rebel Leader': {
    skin: 'tan', jaw: 'square', nose: 'broad', hair: BLACK, beard: 'full', thick: true,
    body: B => { armour(['#6c1018', '#b8312a', '#d85040'])(B); },
    hat: under(turban(RED, '#f4d03f')),
    moods: { 'I will overthrow': 'angry' }
  },
  'Other Rebel Leader': {
    skin: 'brown', jaw: 'wide', nose: 'hooked', hair: BROWN, beard: 'jaw', stubble: true,
    body: B => { plain(['#6c1018', '#b8312a', '#d85040'], '#e8dcc0')(B); B.L(LEATHER[1], [[24, 68], [60, 92]], 5); },
    hat: under(flatTurban(RED, '#f4d03f')),
    moods: { 'No, I will!': 'angry', 'Rebels always': 'sad' }
  },
  'Boatman': {
    skin: 'tan', jaw: 'gaunt', nose: 'broad', hair: GREY, stubble: true, old: true,
    body: plain(['#1c3c50', '#2c6470', '#48908c']),
    hat: strawHat(['#6c5c44', '#a89870', '#d0c298']),
    moods: { 'Pirates on': 'worried' }
  },
  'The Hongwu Emperor': {
    skin: 'light', jaw: 'long', nose: 'broad', hair: BLACK, beard: 'full', moustache: 'big', thick: true, lidded: true, iris: '#2a1224',
    body: B => { gown(YELLOW, '#c8262c')(B); B.L('#c8262c', [[18, 76], [34, 70], [45, 80], [58, 70], [76, 76]], 5); B.O('#c8262c', 46, 86, 5); B.O(GOLD, 46, 86, 2.6); },
    hat: under(mianguan),
    moods: { 'Every trace': 'angry', 'Tear down': 'angry', 'Good. Land': 'happy', 'I abolished': 'happy', 'I also had': 'angry' }
  },
  'Empress Ma': {
    skin: 'light', jaw: 'soft', nose: 'small', hair: BLACK, female: true, earring: '#48b8b0',
    body: B => { gown(RED, GOLD)(B); beads(B, [GOLD, '#f1ece0'], 2.2, 12); },
    hat: under(tallCap(['#8c6c10', '#d8a838', '#fff0a0'], '#c8262c', '#48b8b0')),
    moods: { 'My husband scolded': 'worried', 'I told him': 'happy', 'He also decreed': 'happy' }
  },
  'Nervous Official': {
    skin: 'light', jaw: 'narrow', nose: 'small', hair: BLACK, moustache: true, eyeW: 11,
    body: ming(['#6c1018', '#b8312a', '#d85040'], '#e8dcc0', '#243c6c'),
    hat: under(wusha(BLACKISH)),
    moods: { 'Have you heard?': 'worried', 'Many do not survive': 'worried' }
  },
  'Ming Examiner': {
    skin: 'light', jaw: 'gaunt', nose: 'long', hair: SALT, beard: 'goatee', old: true, lidded: true, moustache: true,
    body: ming(['#1c3c50', '#2c6470', '#48908c'], '#f4d03f', '#c8262c'),
    hat: under(wusha(['#1c1424', '#2c2038', '#48385c'], '#c8262c')),
    moods: { 'The examination hall': 'happy', 'You pass!': 'happy', 'You fail.': 'angry' }
  },
  'Silk Weaver': {
    skin: 'light', jaw: 'round', nose: 'small', hair: BLACK, female: true, earring: GOLD, eyeW: 11,
    body: B => { gown(['#54245c', '#8e3fa8', '#ac60c4'], '#f1ece0')(B); B.L('#f4d03f', [[22, 86], [46, 91], [70, 84]], 4); },
    hat: under(wrap(['#1c4c44', '#2f7d6d', '#58b8a0'], '#f4d03f', [40, 3])),
    moods: { 'Silk and cotton!': 'happy' }
  },
  'Dike Builder': {
    skin: 'brown', jaw: 'wide', nose: 'broad', hair: BLACK, stubble: true, thick: true,
    body: B => { plain(['#4c4438', '#7c7060', '#a89c84'])(B); B.D('#6a7e84', 22, 84, 12, 6); },
    hat: strawHat(['#8a6a2c', '#c8a050', '#f0d078'], '#3f6fa8'),
    moods: { 'Dikes and irrigation': 'happy', 'Hongwu grew up': 'sad' }
  },
  'Exiled Prince': {
    skin: 'light', jaw: 'soft', nose: 'straight', hair: BROWN, moustache: true, lidded: true,
    body: B => { ming(['#541844', '#8c2c74', '#b8509c'], '#f4d03f', '#c8262c')(B); },
    hat: under(wusha(['#241c34', '#463a64', '#6a5c8c'], '#f4d03f')),
    moods: { 'I am a relative': 'sad', 'No plots': 'sad' }
  },

  // ------------------------------------------------------------ Kamakura Japan
  'Fort Steward': {
    skin: 'light', jaw: 'square', nose: 'straight', hair: BLACK, moustache: true, lidded: true,
    body: kamishimo(['#243c5c', '#3c6490', '#6090c0'], ['#14283c', '#285078']),
    hat: under(eboshi(['#0c0814', '#24202c', '#4c4660'])),
    moods: { 'Welcome to the house': 'happy', 'The emperor sits': 'angry', 'All five!': 'happy', 'A fort that can': 'angry' }
  },
  'Lord of the House': {
    skin: 'light', jaw: 'wide', nose: 'hooked', hair: GREY, moustache: 'big', beard: 'goatee', thick: true, lidded: true,
    body: B => { kamishimo(['#4c1420', '#7a1f2b', '#a84050'], ['#241c28', '#463a64'])(B); B.O(GOLD, 22, 80, 3); },
    hat: under(eboshi(['#0c0814', '#1c1824', '#3c3850'])),
    moods: { 'I am lord here': 'angry', 'First, the custom': 'neutral', 'You out-shouted': 'happy', 'A samurai who': 'sad' }
  },
  "Neighbor's Champion": {
    skin: 'tan', jaw: 'long', nose: 'broad', hair: BLACK, moustache: 'big', thick: true,
    body: B => { armour(['#241c28', '#44445c', '#686888'])(B); B.L('#c8262c', [[18, 86], [46, 91], [74, 84]], 5); },
    hat: under(kabuto(['#241c28', '#44445c', '#8c88a4'])),
    moods: { 'I am...': 'surprised', 'Prove you know': 'angry', 'My ears': 'worried' }
  },
  'Old Warrior': {
    skin: 'light', jaw: 'gaunt', nose: 'hooked', hair: WHITE, moustache: true, old: true, lidded: true,
    body: kamishimo(['#44382c', '#6a5a4a', '#8c7c68'], ['#2c2838', '#48405c']),
    hat: (H, h) => { chonmage(H, h, '#f2bc90'); H.L('#bc7058', [[56, 36], [60, 46]]); },
    moods: { "In my grandfather's": 'neutral', 'Now these youngsters': 'angry' }
  },
  'Young Samurai': {
    skin: 'light', jaw: 'narrow', nose: 'straight', hair: BLACK, eyeW: 11,
    body: kamishimo(['#2c3c24', '#4c6c3c', '#74986c'], ['#1c2c18', '#3c5430']),
    hat: (H, h) => chonmage(H, h, '#f2bc90'),
    item: katana,
    moods: { 'I have not used': 'happy' }
  },
  'Swordsmith': {
    skin: 'tan', jaw: 'square', nose: 'broad', hair: BLACK, stubble: true, thick: true,
    body: B => { plain(['#3c4c54', '#6a7e84', '#98aeb4'], '#e8dcc0')(B); B.D(SOOT, 24, 78, 10, 5); B.D(SOOT, 58, 86, 9, 4); },
    hat: (H, h) => { neat(H, h); sweatband(H, '#f1ece0'); },
    item: hammer,
    moods: { 'Mongol leather armor': 'angry', 'Bring charcoal': 'happy' }
  },
  'Serf': {
    skin: 'brown', jaw: 'round', nose: 'broad', hair: BLACK, stubble: true,
    body: B => { plain(['#4c4438', '#7c7060', '#a89c84'])(B); },
    hat: (H, h) => rough(H, h, '#c8b8a8'),
    item: lift(2, B => sack(B, ['#a88c58', '#d8c088'])),
    moods: { 'Rice for the granary': 'happy', 'I am bound': 'sad', 'I may carry': 'happy' }
  },
  'Charcoal Burner': {
    skin: 'brown', jaw: 'gaunt', nose: 'long', hair: BLACK, lidded: true, stubble: true,
    body: B => { plain(['#241c28', '#3a3238', '#5a5258'])(B); B.D(SOOT, 24, 80, 12, 6); },
    hat: under((H, h) => { bagsUnder(H, '#3a3238'); H.D(SOOT, 52, 52, 4, 3); H.D(SOOT, 30, 56, 3, 3); softCap(['#14101a', '#2a2434', '#48405c'])(H, h); }),
    item: lift(2, B => sack(B, ['#241c28', '#4a4250'])),
    moods: { 'Charcoal for the forge': 'happy', 'Smoke in my eyes': 'happy' }
  },
  'Hay Cutter': {
    skin: 'tan', jaw: 'long', nose: 'small', hair: BROWN, eyeW: 11,
    body: plain(['#5c6c34', '#8a9c4c', '#b4c47c']),
    hat: strawHat(['#8a7a3c', '#d0b860', '#f4e48c'], '#6c8c3c'),
    moods: { 'Hay for the stables': 'happy', 'The samurai ride': 'sad' }
  },
  'Fletcher': {
    skin: 'light', jaw: 'narrow', nose: 'long', hair: BLACK, beard: 'wisp', moustache: true,
    body: B => { plain(['#4c3418', '#8a6a34', '#c0a060'])(B); },
    hat: under(roundCap(['#3c3c44', '#6a6a76', '#9898a8'], '#8c6c44')),
    item: lift(2, B => { for (const x of [64, 70, 76, 82]) { B.L(WOOD[2], [[x, 90], [x + 2, 52]], 2); B.B('#c8262c', [[x - 1, 56], [x + 3, 52], [x + 5, 60]]); } B.L(LEATHER[1], [[62, 82], [86, 80]], 4); hand(B, 72, 84, LIGHT); }),
    moods: { 'A bundle of arrows': 'happy', 'The longbow': 'angry' }
  },
  'Rope Maker': {
    skin: 'tan', jaw: 'soft', nose: 'broad', hair: GREY, old: true, moustache: true,
    body: plain(['#6c5c44', '#a89870', '#d0c298']),
    hat: (H, h) => { neat(H, h); H.cut(24); H.B('#f1ece0', [[22, 28], [24, 15], [46, 9], [66, 16], [68, 28], [46, 23]]); H.L('#b8a890', [[26, 24], [46, 20], [66, 24]], 2); H.L('#f1ece0', [[66, 22], [74, 30], [72, 44]], 4); },
    item: lift(2, B => { for (let i = 0; i < 4; i++) B.O(['#c8a064', '#a88040'][i % 2], 68, 76 + i * 5 - 14, 9 - i, 5); B.L('#8c6830', [[60, 76], [86, 76]]); hand(B, 62, 86, TANH); }),
    moods: { 'Rope for the well': 'happy', 'Rope holds': 'happy' }
  },
  'Pilgrim': {
    skin: 'tan', jaw: 'round', nose: 'small', hair: GREY, female: true, old: true, lidded: true,
    body: B => { plain(LINEN, '#c8b8a8')(B); beads(B, [WOOD[1], '#f1ece0'], 2.4, 14); },
    hat: strawHat(['#a89870', '#d8c898', '#fff0c0'], '#3f6fa8'),
    moods: { 'We follow': 'happy', 'Faith can': 'happy', 'Next year': 'happy', 'My husband': 'happy' }
  },
  'Zen Monk': {
    skin: 'light', jaw: 'gaunt', nose: 'straight', hair: SALT, bald: true, old: true, lidded: true, brow: '#8a7c88',
    body: B => { wrapRobe(['#10101c', '#242430', '#44445c'])(B); B.B('#6c4c10', [[20, 70], [32, 66], [40, 80], [30, 92]]); B.L(GOLD, [[24, 72], [34, 90]]); },
    hat: H => { shaven(H, '#f2bc90'); H.L('#ffdcb0', [[45, 13], [54, 16], [58, 22]], 3, 1); },
    moods: { 'Your mind is clear': 'happy', 'A falling leaf': 'happy' }
  },
  'Confused Messenger': {
    skin: 'tan', jaw: 'round', nose: 'small', hair: BLACK, eyeW: 11,
    body: B => { plain(['#6c1018', '#b8312a', '#d85040'], '#e8dcc0')(B); B.L('#e8dcc0', [[22, 70], [64, 91]], 5); },
    hat: under(eboshi(['#241c34', '#463a64', '#6a5c8c'])),
    item: lift(4, B => { B.L(LEATHER[1], [[64, 92], [86, 62]], 9); B.O('#e8dcc0', 86, 62, 5, 4); B.O(LEATHER[0], 86, 62, 2.6); hand(B, 68, 86, TANH); }),
    moods: { 'I carry a message': 'surprised', 'No, wait.': 'worried', 'Who actually': 'worried', 'Yoritomo was': 'worried' }
  },
  'Fleeing Courtier': {
    skin: 'rosy', jaw: 'soft', nose: 'small', hair: BLACK, lidded: true, moustache: true,
    body: B => { gown(['#54245c', '#8e3fa8', '#ac60c4'], '#f1ece0')(B); B.L('#f4d03f', [[14, 80], [30, 74]], 4); B.L('#e04c5c', [[16, 84], [30, 78]], 4); B.L('#48b8b0', [[14, 88], [28, 82]], 4); },
    hat: under(eboshi(['#0c0814', '#1c1824', '#3c3850'])),
    moods: { 'A warlord named': 'worried', 'The emperor refused': 'worried', 'I packed only': 'sad' }
  },

  // ------------------------------------------------------------ Tran Vietnam
  'Tran General': {
    skin: 'tan', jaw: 'square', nose: 'straight', hair: BLACK, moustache: true, beard: 'jaw', thick: true, iris: '#2a1224',
    body: B => { armour(['#4c1420', '#8c2838', '#b84858'])(B); B.L('#f4d03f', [[18, 86], [46, 91], [74, 84]], 5); },
    hat: under(songHelmet),
    moods: { 'It is 1285': 'worried', 'So we abandon': 'angry', 'Take this torch': 'angry', 'You lost your torch': 'angry', 'They are still strong': 'neutral', 'Look at them': 'happy', 'They break and run': 'happy', 'We won, but': 'sad' }
  },
  'Tran King': {
    skin: 'tan', jaw: 'soft', nose: 'straight', hair: BLACK, moustache: true, lidded: true, eyeW: 11,
    body: B => { gown(['#a84c14', '#e8802e', '#f8ac54'], '#7a1f2b')(B); tiraz(B, '#7a1f2b'); },
    hat: under(tallCap(['#6c4c10', '#c89c38', '#f4d03f'], '#c8262c', '#48b8b0')),
    moods: { 'My Tran dynasty': 'happy', 'We left our palace': 'worried', 'To end the war': 'sad', 'For a few years': 'happy', 'We call ourselves': 'happy' }
  },
  'Confucian Official': {
    skin: 'tan', jaw: 'narrow', nose: 'long', hair: GREY, beard: 'goatee', moustache: true, lidded: true,
    body: wrapRobe(['#243c3c', '#3a6464', '#5c9490']),
    hat: under(turban(BLACKISH, '#f4d03f')),
    moods: { 'But in the villages': 'worried', 'The Chinese way': 'worried' }
  },
  'Chinese Visitor': {
    skin: 'light', jaw: 'wide', nose: 'long', hair: BLACK, beard: 'jaw', moustache: true, thick: true,
    body: B => { wrapRobe(['#4c1420', '#8c2838', '#b84858'])(B); B.L(GOLD, [[33, 66], [46, 80], [59, 66]], 2); B.L(GOLD, [[20, 84], [46, 90], [72, 82]], 4); },
    hat: under(feltCap(PURPLE, [PURPLE[0], GOLD])),
    moods: { 'So this is': 'happy', 'The roof is': 'happy' }
  },
  'Market Woman': {
    skin: 'brown', jaw: 'round', nose: 'broad', hair: BLACK, female: true, eyeW: 11,
    body: B => { plain(['#4c3418', '#8a6a34', '#c0a060'], '#f1ece0')(B); B.L('#241c28', [[20, 86], [46, 91], [72, 84]], 5); },
    hat: strawHat(['#a89870', '#d8c898', '#fff0c0'], '#c8262c'),
    moods: { 'Who runs the market': 'happy', 'The Mongols will not': 'happy' }
  },
  'Ho Xuan Huong': {
    skin: 'light', jaw: 'soft', nose: 'small', hair: BLACK, female: true, earring: GOLD, eyeW: 11, lidded: true,
    body: B => { gown(['#3c2a60', '#5c48a0', '#8474c8'], '#f1ece0')(B); beads(B, ['#f1ece0'], 2, 8); },
    hat: under(wrap(BLACKISH, '#c8262c', [54, 3])),
    moods: { 'I am a poet': 'happy', 'The Confucian officials': 'happy' }
  },
  'Village Notable': {
    skin: 'tan', jaw: 'wide', nose: 'broad', hair: BLACK, moustache: true, beard: 'goatee',
    body: B => { gown(['#4c4438', '#7c7060', '#a89c84'], '#f4d03f')(B); shawl(B, ['#14283c', '#285078', '#4c80b0']); },
    hat: under(turban(BLACKISH, null)),
    moods: { 'Burn the fields': 'surprised', 'Better ash': 'sad' }
  },
  'Hill Trader': {
    skin: 'deep', jaw: 'long', nose: 'broad', hair: BLACK, thick: true, earring: '#48b8b0',
    body: B => { plain(['#241c28', '#463a64', '#6a5c8c'], '#c8262c')(B); beads(B, ['#c8262c', '#f1ece0', '#2c58a8'], 2.4, 12); },
    hat: (H, h) => { neat(H, h); H.L('#c8262c', [[26, 25], [36, 20], [52, 19], [66, 24]], 4); for (const [x, y, c] of [[34, 15, '#2f7d6d'], [42, 11, '#f4d03f'], [50, 10, '#c8262c'], [58, 13, '#2f7d6d']]) { H.L(c, [[x, y + 7], [x + 2, y]], 3, 1); } },
    moods: { 'Lowlanders do not': 'angry' }
  },
  'Cham Envoy': {
    skin: 'brown', jaw: 'narrow', nose: 'hooked', hair: BLACK, moustache: true, lidded: true,
    body: B => { gown(['#1c4c44', '#2f7d6d', '#58b8a0'], '#f4d03f')(B); B.L('#c8262c', [[22, 70], [64, 91]], 6); B.L(GOLD, [[22, 70], [64, 91]], 2); },
    hat: under(tallCap(['#6c4c10', '#c89c38', '#f4d03f'], '#1c4c44', '#c8262c')),
    moods: { 'But the Vietnamese': 'worried', 'After us': 'worried' }
  },
  'Tran Soldier': {
    skin: 'tan', jaw: 'round', nose: 'small', hair: BLACK, eyeW: 11,
    body: B => { armour(['#6c1018', '#b8312a', '#d85040'])(B); },
    hat: under(leatherCap(['#3a2418', '#6c4428', '#8c6440'], '#c8262c')),
    moods: { 'Today Mongols': 'sad', 'If my mother': 'worried' }
  },
  'Tran Examiner': {
    skin: 'tan', jaw: 'long', nose: 'straight', hair: GREY, beard: 'long', old: true, moustache: true,
    body: wrapRobe(['#10281c', '#1c4c34', '#2c7850']),
    hat: under(turban(['#14101a', '#2c2434', '#4c4660'], '#8c6c8c')),
    moods: { 'Two questions': 'happy', 'A worthy': 'happy', 'Not this year': 'sad' }
  },
  // ---- townsfolk
  'Court Attendant': {
    skin: 'light', jaw: 'soft', nose: 'small', hair: BLACK, eyeW: 11,
    body: B => { gown(['#7a1c1c', '#a8302a', '#c85044'], GOLD)(B); B.L(GOLD, [[18, 86], [46, 91], [72, 84]], 5); },
    hat: under(wusha(['#181420', '#2c2838', '#48405c'])),
    moods: { 'Lady Chabi': 'worried' }
  },
  'Hall Guard': {
    skin: 'brown', jaw: 'square', nose: 'broad', hair: BLACK, moustache: 'big', thick: true,
    body: armour(['#4c1c18', '#7a2f2a', '#9c4840']),
    hat: furHat,
    item: spear,
    moods: { 'Mongols hold': 'angry' }
  },
  'Herder\'s Daughter': {
    skin: 'brown', jaw: 'round', nose: 'small', hair: BLACK, female: true,
    body: B => { deel(['#245030', '#3f7a4a', '#5c9c68'], '#e8b84a', '#e8b84a')(B); },
    hat: under(steppeHat(['#8c2838', '#b8312a', '#d85040'], FUR, '#e8b84a')),
    back: (H, h) => sidebraid(H, h), item: bow,
    moods: { 'Our khan moved': 'happy' }
  },
  'Old Horseman': {
    skin: 'brown', jaw: 'gaunt', nose: 'hooked', hair: WHITE, old: true, lidded: true, beard: 'wisp', moustache: true, thick: true,
    body: deel(['#54321c', '#7a4a2a', '#9c6840'], '#e8b84a', '#c0a070'),
    hat: under(steppeHat(FELT, FUR, '#8c2838')),
    moods: { 'Those ships': 'happy' }
  },
  'Grandmother': {
    skin: 'tan', jaw: 'soft', nose: 'broad', hair: WHITE, female: true, old: true, lidded: true,
    body: wrapRobe(['#b8ac94', '#e7dfcc', '#fffaf0']),
    hat: under(wrap(LINEN, '#8c7c68', [46, 4])),
    back: fall, item: B => staff(B, 76, DEEP),
    moods: { 'In my youth a': 'sad' }
  },
  'Ritual Scholar': {
    skin: 'light', jaw: 'long', nose: 'long', hair: BLACK, beard: 'goatee', moustache: true,
    body: wrapRobe(['#48586c', '#6a7a8a', '#8c9cac']),
    hat: under(futou),
    item: lift(6, B => book(B, ['#1c3c6c', '#2f5a9c'], 58, 80)),
    moods: { 'Kubilai': 'happy' }
  },
  'Herbalist': {
    skin: 'tan', jaw: 'narrow', nose: 'small', hair: SALT, old: true, beard: 'jaw', moustache: true,
    body: B => { wrapRobe(GREEN)(B); B.L(LEATHER[1], [[66, 68], [32, 92]], 4); },
    hat: under(softCap(['#2c4420', '#4a6a2a', '#6a8a3a'])),
    item: B => { B.B(WOOD[1], [[62, 78], [84, 76], [80, 92], [66, 92]]); for (const [x, y] of [[67, 74], [73, 71], [79, 74]]) { B.L(GREEN[1], [[73, 80], [x, y]], 2); B.O(GREEN[2], x, y, 3, 2); } },
    moods: { 'Persian': 'happy' }
  },
  'Junior Clerk': {
    skin: 'tan', jaw: 'narrow', nose: 'straight', hair: BLACK, child: true, eyeW: 11,
    body: wrapRobe(BLUE),
    hat: under(futou),
    item: B => scroll(B, 58, 70), brow: '#160c1c',
    moods: {}
  },
  'Playwright\'s Wife': {
    skin: 'light', jaw: 'narrow', nose: 'small', hair: BLACK, female: true,
    body: gown(['#5a2430', '#8a3a4a', '#ac5868'], '#e8b84a'),
    hat: bun,
    back: fall, item: pipa,
    moods: { 'The exams are': 'happy' }
  },
  'Silk Trader': {
    skin: 'tan', jaw: 'round', nose: 'broad', hair: BLACK, moustache: 'big',
    body: gown(['#1c4c3c', '#2f7a5a', '#48a078'], '#e8b84a'),
    hat: under(roundCap(['#181824', '#2a2a3a', '#48485c'], '#e8b84a')),
    item: B => { B.B('#c8587c', [[56, 80], [84, 72], [90, 84], [62, 92]]); B.L('#f0a0b8', [[60, 82], [84, 75]], 3); B.L('#8c2c54', [[62, 90], [88, 82]], 2); },
    moods: { 'The Mongols': 'happy' }
  },
  'Out-of-Work Scholar': {
    skin: 'light', jaw: 'gaunt', nose: 'long', hair: WHITE, old: true, beard: 'long', moustache: true, lidded: true,
    body: wrapRobe(['#2c3c5c', '#4a5a7a', '#6a7a9c']),
    hat: under(scholarCap),
    item: lift(8, B => book(B, ['#4c2c18', '#8a5434'], 58, 82)),
    moods: { 'We scholar-gentr': 'sad' }
  },
  'Grandfather': {
    skin: 'tan', jaw: 'narrow', nose: 'hooked', hair: WHITE, old: true, lidded: true, beard: 'long', thick: true,
    body: wrapRobe(['#54483a', '#7a6a52', '#9c8a70']),
    hat: under(roundCap(['#24242c', '#3a3a44', '#585864'], '#8c7c68')),
    item: B => staff(B, 74, DEEP),
    moods: { 'Mongols on top,': 'worried' }
  },
  'Lacquer Maker': {
    skin: 'tan', jaw: 'square', nose: 'broad', hair: BLACK, stubble: true, moustache: true,
    body: B => { tunic(B, ['#806848', '#a8906a', '#c8b08c']); apronFolk(B, '#5a4630'); },
    hat: (H, h) => { neat(H, h); H.L('#3f6fa8', [[25, 28], [44, 22], [67, 28]], 5); },
    item: B => { B.O('#4c1010', 72, 82, 12, 9); B.O('#b8242c', 72, 80, 10, 5); B.L('#f06450', [[65, 79], [74, 77]], 2); },
    moods: { 'Mongol rulers': 'happy' }
  },
  'Grain Counter': {
    skin: 'tan', jaw: 'wide', nose: 'straight', hair: BROWN, beard: 'full', moustache: true,
    body: B => tunic(B, ['#605038', '#8a7a5a', '#ac9c7c']),
    hat: under(roundCap(['#382818', '#5a4630', '#7c6848'], '#c8a870')),
    item: B => scroll(B, 56, 72, '#3f6fa8'),
    moods: {}
  },
  'Farm Wife': {
    skin: 'tan', jaw: 'round', nose: 'broad', hair: BLACK, female: true,
    body: wrapRobe(BLUE),
    hat: under(wrap(LINEN, '#e8b84a', [58, 6])),
    item: lift(2, B => { B.B(WOOD[1], [[56, 80], [86, 78], [81, 92], [61, 92]]); B.B('#e8c860', [[60, 80], [66, 72], [76, 74], [82, 79]]); }),
    moods: { 'Northern fields': 'happy' }
  },
  'Schoolmaster': {
    skin: 'light', jaw: 'long', nose: 'straight', hair: SALT, moustache: true, thick: true,
    body: wrapRobe(['#3c4c30', '#5a6a4a', '#7c8c68']),
    hat: under(futou),
    item: B => { book(B, ['#801c24', '#b8312a'], 56, 72); },
    moods: { 'Kubilai ordered': 'worried' }
  },
  'Old Monk': {
    skin: 'tan', jaw: 'round', nose: 'broad', hair: WHITE, old: true, lidded: true, bald: true, beard: 'goatee',
    body: B => { drape(OCHRE, ['#5a2418', '#8a3a2a'])(B); beads(B, [WOOD[0], WOOD[1]], 2.6, 16); },
    moods: { 'The boy who': 'happy' }
  },
  'Tired Mother': {
    skin: 'tan', jaw: 'gaunt', nose: 'straight', hair: BLACK, female: true, lidded: true,
    body: wrapRobe(['#3c5470', '#5a7490', '#7c94ac']),
    hat: (H, h) => { bun(H, h); H.L('#b8a8a8', [[26, 27], [44, 21], [66, 27]], 3); H.L(h[1], [[28, 26], [24, 40], [26, 48]], 2, 1); },
    back: fall,
    moods: { 'Under the last': 'sad' }
  },
  'Young Farmer': {
    skin: 'tan', jaw: 'square', nose: 'small', hair: BLACK, child: true,
    body: B => tunic(B, ['#54483a', '#7a6a52', '#9c8a70']),
    hat: strawHat(['#8c6c28', '#c8a048', '#f0d478'], '#3a2a22'),
    brow: '#160c1c',
    moods: { 'My cousins ran': 'worried' }
  },
  'Widow': {
    skin: 'light', jaw: 'long', nose: 'long', hair: GREY, female: true, old: true, lidded: true,
    body: wrapRobe(['#a8a4b0', '#d8d4dc', '#f4f0f8']),
    hat: (H, h) => { bun(H, h); H.L('#f4f0f8', [[25, 28], [44, 20], [66, 27]], 5); H.L('#f4f0f8', [[64, 26], [74, 44]], 4, 2); },
    back: fall,
    moods: { 'Revolts first': 'sad' }
  },
  'Village Healer': {
    skin: 'brown', jaw: 'soft', nose: 'small', hair: GREY, female: true, old: true,
    body: B => { wrapRobe(EARTHY)(B); beads(B, ['#8cac54', '#c8a256'], 2.4, 13); },
    hat: under(wrap(['#2c4420', '#4a6a2a', '#6a8a3a'], '#c8a256', [34, 6])),
    back: fall,
    moods: { 'Sickness moves': 'worried' }
  },
  'Nervous Bookkeeper': {
    skin: 'light', jaw: 'narrow', nose: 'long', hair: BLACK, moustache: true, eyeW: 11,
    body: wrapRobe(['#1c4c3c', '#2f7a5a', '#48a078']),
    hat: under(scholarCap),
    item: B => { B.P(WOOD[0], [[54, 78], [88, 74], [90, 88], [56, 92]]); for (let x = 60; x < 88; x += 7) { B.L(PAPER[0], [[x, 77], [x + 1, 90]], 1); B.O('#2a1224', x, 80, 2); B.O('#2a1224', x + 1, 86, 2); } },
    moods: { 'The later Yuan': 'worried' }
  },
  'Exam Candidate': {
    skin: 'light', jaw: 'soft', nose: 'straight', hair: BLACK, child: true, lidded: true,
    body: wrapRobe(['#b8b4c8', '#e4e0f0', '#fffaf0']),
    hat: under(softCap(['#10101c', '#242438', '#404058'])),
    item: pen, brow: '#160c1c',
    moods: {}
  },
  'Sworn Retainer': {
    skin: 'tan', jaw: 'square', nose: 'straight', hair: BLACK, thick: true,
    body: kamishimo(['#28486c', '#3d6fb8', '#6090c8'], ['#1c2c4c', '#2c4470']),
    hat: (H, h) => chonmage(H, h, SHAVE),
    item: katana,
    moods: { 'A bushi warrior': 'angry' }
  },
  'Lord\'s Wife': {
    skin: 'light', jaw: 'narrow', nose: 'small', hair: BLACK, female: true,
    body: gown(['#245840', '#3f8a6a', '#5cac8c'], '#f4f1e8'),
    hat: fringe,
    back: (H, h) => H.B(h[1], [[24, 24], [44, 9], [66, 15], [74, 40], [72, 88], [60, 90], [56, 54], [28, 54]]),
    moods: { 'Women of': 'happy' }
  },
  'Rice Keeper': {
    skin: 'tan', jaw: 'wide', nose: 'broad', hair: SALT, moustache: true,
    body: wrapRobe(['#24242c', '#3a3a4a', '#585868']),
    hat: under(eboshi(['#10101c', '#242438', '#48486c'])),
    item: B => sack(B, ['#c8a870', '#e8d0a0']),
    moods: { 'The lord': 'worried' }
  },
  'Apprentice Smith': {
    skin: 'brown', jaw: 'round', nose: 'broad', hair: BLACK, child: true,
    body: B => { tunic(B, ['#3c2c20', '#5a4a3a', '#7c6a58']); apronFolk(B, '#382014'); },
    hat: (H, h) => { short(H, h); sweatband(H, '#f4f1e8'); },
    item: hammer, brow: '#160c1c',
    moods: { 'The master': 'happy' }
  },
  'Armor Keeper': {
    skin: 'tan', jaw: 'long', nose: 'hooked', hair: WHITE, old: true, beard: 'jaw', moustache: true, thick: true,
    body: armour(['#44241c', '#6a3a2a', '#8c5444']),
    hat: (H, h) => chonmage(H, h, SHAVE),
    item: bow,
    moods: { 'Yoritomo feared': 'worried' }
  },
  'Loyal Steward': {
    skin: 'tan', jaw: 'soft', nose: 'straight', hair: BLACK, moustache: true,
    body: wrapRobe(NAVY),
    hat: under(wusha(['#4c1420', '#7a1f2b', '#9c3840'])),
    item: B => scroll(B, 58, 70, '#e8b84a'),
    moods: { 'Winning did not': 'happy' }
  },
  'Palace Lookout': {
    skin: 'tan', jaw: 'gaunt', nose: 'small', hair: BLACK, stubble: true,
    body: B => tunic(B, ['#44241c', '#6a3a2a', '#8c5444']),
    hat: strawHat(['#6c5420', '#a88838', '#d8b860']),
    item: spear,
    moods: { 'Heat, rain and': 'happy' }
  },
  'Village Mother': {
    skin: 'tan', jaw: 'round', nose: 'small', hair: BLACK, female: true,
    body: B => { wrapRobe(['#54321c', '#7a4a2a', '#9c6840'])(B); B.L('#2a2a34', [[18, 84], [46, 90], [74, 82]], 5); },
    hat: strawHat(['#a88c48', '#e0c478', '#fff0b0'], '#b8312a'),
    back: fall, item: lift(3, B => tray(B, 56, 84)),
    moods: { 'Vietnamese': 'happy' }
  },
  'Old Fighter': {
    skin: 'brown', jaw: 'square', nose: 'hooked', hair: WHITE, old: true, moustache: 'big', thick: true,
    body: B => { tunic(B, ['#54483a', '#7a6a52', '#9c8a70']); B.L(LEATHER[1], [[20, 70], [64, 92]], 5); },
    hat: (H, h) => { neat(H, h); H.L('#3a3a44', [[25, 28], [44, 22], [67, 28]], 6); H.L('#3a3a44', [[66, 28], [74, 40]], 3, 1); },
    moods: { 'Village leaders': 'happy' }
  },
  'Temple Keeper': {
    skin: 'brown', jaw: 'soft', nose: 'broad', hair: BLACK, moustache: 'big',
    body: B => { drape(RED, ['#1c4c34', '#2f7a5a'])(B); },
    hat: under(turban(['#a87c28', '#e8b84a', '#fff0a0'], '#b8312a')),
    earring: GOLD,
    moods: { 'We Chams built': 'happy' }
  },
  'Young Cham': {
    skin: 'brown', jaw: 'round', nose: 'small', hair: BLACK, child: true, eyeW: 11,
    body: B => { tunic(B, RED); B.L(GOLD, [[34, 66], [46, 80], [58, 66]], 3); },
    hat: (H, h) => { topknot(H, h); H.L('#e8b84a', [[25, 28], [44, 22], [66, 28]], 4); },
    brow: '#160c1c',
    moods: { 'The Vietnamese': 'worried' }
  }
  // ---- end townsfolk
};

// Chapter 3's faces (the Mongol empire: the steppe in 1206, Khwarazm, Karakorum,
// the Russian lands, and travellers on the Silk Road). Framing and emotions come
// from rig.js, shared clothes and hair from cast16.js.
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

// ---------------------------------------------------------------- the cast
export default {
  // ------------------------------------------------------------ the steppe, 1206
  'Herd boy': {
    skin: 'tan', jaw: 'round', nose: 'small', hair: BLACK, child: true, eyeW: 11,
    body: deel(['#7c3c14', '#b5652b', '#d0884c'], '#3f6fa8', '#f1ece0'),
    hat: (H, h) => { neat(H, h); H.O(h[1], 46, 12, 5, 4.5); H.L(RED[1], [[41, 15], [51, 15]], 2); },
    moods: { 'You walked here': 'surprised', 'Mongol boys': 'happy', 'Press R': 'happy', 'Ride for days': 'happy' }
  },
  "Temujin's mother": {
    skin: 'tan', jaw: 'soft', nose: 'straight', hair: SALT, female: true, old: true, earring: GOLD, lidded: true,
    body: B => { deel(MAROON, '#e8b84a', '#f4d03f')(B); beads(B, ['#48b8b0', GOLD], 2, 9); },
    back: (H, h) => H.B(h[1], [[24, 26], [44, 12], [66, 18], [74, 40], [72, 62], [62, 60], [30, 54]]),
    hat: under(boqta(['#4c1420', '#8c2838', '#c04858'], '#f4c864')),
    moods: { 'His father': 'sad', 'In 1182': 'worried', 'Women here': 'angry' }
  },
  'Old herder': {
    skin: 'tan', jaw: 'gaunt', nose: 'hooked', hair: WHITE, stubble: true, old: true, lidded: true, thick: true,
    body: deel(['#44382c', '#6a5a4a', '#8c7c68'], '#8a6a4a', '#c0a070'),
    hat: under(steppeHat(FELT, FUR, '#6a5a4a')),
    moods: { 'Soon after': 'sad', 'Now everyone': 'happy' }
  },
  'Herder': {
    skin: 'brown', jaw: 'wide', nose: 'broad', hair: BLACK, moustache: 'big',
    body: deel(['#1c4c44', '#2f7d6d', '#48a48c'], YELLOW[1], '#f1ece0'),
    hat: (H, h) => { neat(H, h); sidebraid(H, h, '#f4d03f'); feltCap(FELT, [FELT[0], FELT[2]])(H, h); },
    moods: { 'Our tents': 'happy', 'When we move': 'happy', 'The ponies': 'happy' }
  },
  'Messenger': {
    skin: 'light', jaw: 'narrow', nose: 'small', hair: BROWN, eyeW: 11, stubble: true,
    body: B => { deel(NAVY, '#c8262c', '#e8dcc0')(B); B.L('#e8dcc0', [[20, 70], [66, 91]], 5); B.L('#e8dcc0', [[66, 70], [24, 91]], 5); },
    hat: under(leatherCap(LEATHER, '#c8262c')),
    moods: { 'News from the east': 'surprised', 'The khan beat': 'worried', 'Chinggis Khan is dead': 'sad', 'A kuriltai': 'worried' }
  },
  'Temujin': {
    skin: 'tan', jaw: 'square', nose: 'straight', hair: BLACK, thick: true, moustache: true, beard: 'goatee',
    body: B => { deel(BLUE, GOLD, '#f4d03f')(B); B.L(BRASS[1], [[16, 76], [28, 72]], 4); },
    hat: under(steppeHat(['#14101a', '#2a2434', '#48405c'], FUR, '#c8262c')),
    moods: { 'You are the stranger': 'surprised', 'I have beaten': 'happy', 'They came': 'happy', 'Bring me': 'angry' }
  },
  'Kuriltai elder': {
    skin: 'tan', jaw: 'long', nose: 'long', hair: WHITE, beard: 'long', old: true, lidded: true, moustache: true,
    body: B => { deel(PLUM, '#8e3fa8', '#f1ece0')(B); beads(B, [WOOD[1], '#f1ece0'], 2.4, 13); },
    hat: under(tallCap(['#2c2838', '#5a3a6a', '#7a5890'], '#f1ece0', '#48b8b0')),
    moods: { 'Get these wrong': 'worried', 'The chiefs bang': 'happy', 'In 1206': 'happy', 'The chiefs look': 'worried', 'If a leader': 'angry' }
  },
  'Chinggis Khan': {
    skin: 'light', jaw: 'wide', nose: 'long', hair: GREY, beard: 'long', moustache: 'big', thick: true, lidded: true, iris: '#2c6c4c',
    body: B => { deel(['#4c1420', '#7a1f2b', '#9c3840'], GOLD, '#f4d03f')(B); B.L(BRASS[1], [[14, 79], [26, 74]], 4); B.L(BRASS[1], [[78, 79], [66, 74]], 4); },
    hat: under(steppeHat(['#2c1c10', '#6a4a2a', '#8a6a4a'], ['#2c2820', '#5c5048', '#a89c8c'], GOLD)),
    moods: { 'Khagan. Hm.': 'happy', 'I sent a caravan': 'angry', 'Welcome to Karakorum': 'happy', 'The Daoist says': 'happy', 'Good. Muslim': 'happy', 'My wars': 'happy' }
  },
  'Chief of the hunters': {
    skin: 'brown', jaw: 'long', nose: 'broad', hair: BLACK, moustache: 'big', beard: 'wisp',
    body: deel(OCHRE.slice(), '#2f7d6d', '#f1ece0'),
    hat: (H, h) => { neat(H, h); sidebraid(H, h); feltCap(RED, [RED[0], '#f4d03f'])(H, h); },
    moods: { 'Three antelope': 'happy', 'Good. My clan': 'happy', 'No. Think': 'angry', 'Who are you': 'angry' }
  },
  'Chief of the river clans': {
    skin: 'tan', jaw: 'round', nose: 'small', hair: BROWN, stubble: true, lidded: true,
    body: deel(['#3c5424', '#6a8a3a', '#8cac54'], '#c89c38', '#f1ece0'),
    hat: under(roundCap(['#3c5424', '#6a8a3a', '#8cac54'], '#8c6c8c', '#c8d4a0')),
    moods: { 'Fine. My riders': 'happy', 'Ha. You would': 'happy', 'Busy. Very busy': 'happy' }
  },
  'Chief of the far camps': {
    skin: 'light', jaw: 'gaunt', nose: 'hooked', hair: BROWN, beard: 'jaw', brow: '#3c2418', iris: '#3c2418',
    body: deel(['#54245c', '#8e3fa8', '#ac60c4'], '#f4d03f', '#e8dcc0'),
    hat: under(steppeHat(['#1c1424', '#3a2c48', '#5c4a70'], ['#8c8498', '#d8d0dc', '#fffaf0'], '#f4d03f')),
    moods: { 'You rode all': 'surprised', 'Brave, then': 'happy', 'Silly, then': 'happy', 'The raiders': 'worried' }
  },
  'Chief': {
    skin: 'deep', jaw: 'wide', nose: 'broad', hair: BLACK, beard: 'full', thick: true,
    body: deel(['#70341c', '#b5652b', '#d0884c'], '#2f7d6d', '#f4d03f'),
    hat: (H, h) => { neat(H, h); sidebraid(H, h, '#48b8b0'); feltCap(TEAL, [TEAL[0], '#f4d03f'])(H, h); },
    moods: { 'Chinggis Khan!': 'happy' }
  },
  'Jebe the Arrow': {
    skin: 'brown', jaw: 'narrow', nose: 'hooked', hair: BLACK, moustache: 'big', beard: 'wisp', iris: '#2a1224',
    body: B => { armour(LEATHER)(B); B.L(RED[1], [[18, 86], [46, 91], [74, 84]], 5); },
    hat: under(leatherCap(['#3a2418', '#6c4428', '#8c6440'], '#c0a070')),
    item: bow,
    moods: { 'They call me': 'happy', 'Instead of killing': 'happy', 'Here, take a short': 'happy', 'You hit three': 'happy', 'Ha! The khan': 'happy', 'Shoot from': 'angry' }
  },
  'Tumen commander': {
    skin: 'light', jaw: 'square', nose: 'straight', hair: SALT, beard: 'jaw', thick: true, lidded: true, old: true,
    body: B => { armour(NAVY)(B); B.L(RED[1], [[18, 86], [46, 91], [74, 84]], 5); },
    hat: under(mailHelmet),
    moods: { 'You are the rider': 'happy', 'The shah of': 'angry', 'He was frozen': 'angry' }
  },
  'Chinese artisan': {
    skin: 'light', jaw: 'soft', nose: 'small', hair: BLACK, eyeW: 11,
    body: B => { wrapRobe(['#3c4c54', '#6a7e84', '#98aeb4'])(B); B.P('#5a3a22', [[28, 78], [62, 78], [66, 92], [24, 92]]); },
    hat: under(softCap(['#14101a', '#2a2434', '#48405c'])),
    moods: { 'I was a craftsman': 'sad', 'Very well': 'happy', 'No. I will wait': 'angry' }
  },
  'Chinese carpenter': {
    skin: 'tan', jaw: 'square', nose: 'broad', hair: BLACK, moustache: true, beard: 'goatee', thick: true,
    body: B => { wrapRobe(['#5c3c1c', '#9c6c34', '#c8a064'])(B); B.L(WOOD[2], [[60, 66], [74, 92]], 3); },
    hat: under(brimHat),
    moods: { 'A ram, you say': 'happy', 'Very well': 'happy', 'No. I will wait': 'angry' }
  },
  'Chinese engineer': {
    skin: 'light', jaw: 'long', nose: 'long', hair: BLACK, lidded: true, stubble: true,
    body: B => { wrapRobe(['#4c1420', '#8c2838', '#b84858'])(B); B.D('#1c1c24', 30, 80, 6, 4); B.D('#1c1c24', 60, 86, 5, 3); },
    hat: (H, h) => { H.O(h[1], 48, 9, 8, 6.5); H.O(h[2], 50, 7, 3, 2); neat(H, h); H.L('#c8262c', [[42, 14], [55, 14]], 3); inkSmudge(H); },
    moods: { 'Rockets are': 'happy', 'Very well': 'happy', 'No. I will wait': 'angry' }
  },
  'Siege workshop': {
    skin: 'light', jaw: 'gaunt', nose: 'straight', hair: WHITE, beard: 'long', old: true, brow: '#8a7c88',
    body: B => { wrapRobe(['#243c3c', '#3a6464', '#5c9490'])(B); B.P('#5a3a22', [[26, 80], [64, 80], [68, 92], [22, 92]]); },
    hat: under(roundCap(['#242430', '#3a3a50', '#5a5a78'], '#8c6c8c', '#c8b0a0')),
    moods: { 'All three of us': 'happy', 'Stand back': 'angry', 'The defenders ran': 'happy', 'The tower is down': 'surprised' }
  },
  'Muslim scholar': {
    skin: 'brown', jaw: 'long', nose: 'hooked', hair: WHITE, beard: 'full', moustache: true, old: true,
    body: B => { gown(['#5c4c40', '#8a7a6a', '#ac9c88'], '#f1ece0')(B); },
    hat: under((H, h) => { turban(LINEN, '#3f6fa8')(H, h); tail(H.fit(1.14, 1.5), LINEN); }),
    item: lift(4, B => book(B, ['#1c4c3c', '#2c8058'], 58, 69)),
    moods: { 'Peace.': 'worried', 'You see?': 'happy', 'Hm. Even': 'worried' }
  },
  'Weaver': {
    skin: 'tan', jaw: 'soft', nose: 'small', hair: BLACK, female: true, earring: '#48b8b0', eyeW: 11,
    body: B => { gown(PURPLE)(B); beads(B, [GOLD, '#48b8b0'], 2.2, 11); },
    hat: under(wrap(['#9c3840', '#d05060', '#f08088'], '#f4d03f', [54, 3])),
    moods: { 'The soldiers took': 'worried', 'Some of us': 'worried', 'I have never': 'happy' }
  },
  'Weaver from Khwarazm': {
    skin: 'brown', jaw: 'round', nose: 'broad', hair: BROWN, female: true, earring: GOLD,
    body: B => { gown(TEAL, '#f4d03f')(B); beads(B, ['#f1ece0', RED[1]], 2.2, 10); },
    hat: under(wrap(['#1c4c44', '#2f7d6d', '#58b8a0'], '#f1ece0', [38, 4])),
    moods: { 'You again': 'happy', 'Under Mongol rule': 'happy' }
  },
  'Merchant of Samarkand': {
    skin: 'tan', jaw: 'wide', nose: 'broad', hair: BROWN, beard: 'full', moustache: true, thick: true,
    body: B => { gown(['#3c5424', '#6a8a3a', '#8cac54'], '#f4d03f')(B); shawl(B, ['#b8a890', '#e8dcc0', '#c8262c']); },
    hat: under(turban(['#14283c', '#285078', '#4c80b0'], '#f4d03f')),
    moods: { 'Khwarazm sits': 'happy', 'And the shah': 'sad' }
  },
  'Merchant of the east': {
    skin: 'brown', jaw: 'long', nose: 'straight', hair: BLACK, moustache: true, beard: 'jaw',
    body: B => { gown(['#7c4418', '#c87824', '#e8a838'], '#fff2b0')(B); B.L(BRASS[1], [[20, 86], [46, 91], [72, 84]], 5); },
    hat: under((H, h) => { flatTurban(['#801c24', '#b8312a', '#d85040'], '#f4c864')(H, h); tail(H.fit(1.14, 1.5), RED); }),
    item: lift(8, B => { B.O(BRASS[0], 70, 82, 15, 6); B.O(BRASS[1], 70, 81, 14, 5); B.O(BRASS[2], 66, 79, 7, 2); hand(B, 58, 86, BRWN); }),
    moods: { 'A Muslim historian': 'happy', 'Let us test': 'happy', 'Bandits still': 'worried', 'Go! West!': 'surprised', 'The rest stations': 'happy' }
  },
  'Muhammad Shah': {
    skin: 'tan', jaw: 'soft', nose: 'long', hair: BLACK, moustache: true, beard: 'jaw', lidded: true,
    body: B => { gown(PURPLE, GOLD)(B); tiraz(B); B.L(BRASS[1], [[28, 68], [38, 80], [46, 82], [55, 80], [64, 68]], 4); },
    hat: under(tallCap(['#5c1c34', '#a83458', '#d06080'], '#f4d03f', '#48b8b0')),
    moods: { 'I am not running': 'worried', 'Yes I ignored': 'sad', 'Excuse me': 'worried' }
  },
  'Mongol engineer': {
    skin: 'light', jaw: 'wide', nose: 'broad', hair: BLACK, stubble: true, thick: true,
    body: B => { deel(['#38383f', '#5a5a66', '#7a7a88'], '#c8262c', '#c0c0cc')(B); B.D('#1c1c24', 28, 82, 6, 4); },
    hat: (H, h) => { neat(H, h); feltCap(FELT, [FELT[0], '#e8dcc0'])(H, h); },
    moods: { 'Both gates': 'happy', "The khan's revenge": 'sad', 'Khwarazm is finished': 'sad' }
  },
  'Confucian scholar': {
    skin: 'light', jaw: 'narrow', nose: 'long', hair: SALT, moustache: true, beard: 'goatee', lidded: true,
    body: wrapRobe(['#2c3c24', '#4c6c3c', '#74986c']),
    hat: under(scholarCap),
    moods: { 'The khan sent': 'angry', 'Lead me': 'happy', 'I think I will': 'worried' }
  },
  'Muslim engineer': {
    skin: 'brown', jaw: 'square', nose: 'straight', hair: BLACK, beard: 'jaw', moustache: true, eyeW: 11,
    body: B => { gown(['#1c4c44', '#2f7d6d', '#48a48c'], '#f1ece0')(B); B.L(LEATHER[1], [[24, 68], [60, 92]], 5); },
    hat: under(turban(['#a87c28', '#e8b84a', '#fff0a0'], '#1c4c44')),
    item: lift(2, B => { B.L(WOOD[1], [[70, 90], [84, 56]], 4); B.L(BRASS[1], [[62, 62], [90, 58]], 3); B.O(BRASS[2], 76, 60, 4); hand(B, 72, 82, BRWN); }),
    moods: { 'Siege engines': 'happy', 'The khan sent': 'angry', 'Lead me': 'happy', 'I think I will': 'worried' }
  },
  'Daoist holy man': {
    skin: 'tan', jaw: 'gaunt', nose: 'straight', hair: WHITE, beard: 'long', moustache: true, old: true, lidded: true,
    body: B => { wrapRobe(GREYBLUE)(B); B.L('#e8dcc0', [[30, 74], [46, 82], [62, 74]], 2); },
    hat: (H, h) => {   // grey hair coiled up and pinned with a long wooden pin
      H.O(h[1], 47, 9, 9, 7); H.O(h[2], 49, 6, 4, 2);
      neat(H, h);
      H.L(WOOD[1], [[34, 10], [60, 6]], 3); H.L('#e8dcc0', [[44, 15], [54, 17]], 2);
    },
    moods: { 'An elixir': 'happy', 'The khan sent': 'angry', 'Lead me': 'happy', 'I think I will': 'worried' }
  },
  'Policeman': {
    skin: 'tan', jaw: 'square', nose: 'broad', hair: BLACK, stubble: true, thick: true,
    body: B => { deel(['#6c1830', '#a8283c', '#d0504c'], '#c0c0cc', '#e8dcc0')(B); B.B(IRON[1], [[18, 76], [32, 68], [34, 80], [22, 84]]); B.B(IRON[1], [[74, 76], [60, 68], [58, 80], [70, 84]]); },
    hat: under(leatherCap(['#202c40', '#3c5070', '#5c78a0'], '#c0c0cc')),
    item: lift(2, B => { B.L(WOOD[1], [[78, 92], [80, 54]], 5); B.P(IRON[1], [[74, 52], [80, 38], [86, 52]]); B.L(IRON[2], [[80, 42], [80, 52]]); hand(B, 79, 76, TANH); }),
    moods: { 'Speaking of which': 'surprised', 'You caught him': 'happy', 'Quiet day': 'happy', 'The thief went': 'angry' }
  },
  'Scribe': {
    skin: 'light', jaw: 'narrow', nose: 'small', hair: BROWN, eyeW: 11, lidded: true,
    body: gown(['#242c4c', '#3c4c7c', '#5c70a8'], '#e8dcc0'),
    hat: under(softCap(['#1c1428', '#3a2c48', '#5c4a70'])),
    item: lift(3, B => pen(B)),
    moods: { 'The khan had': 'happy', 'Now I write': 'worried', 'Perfect': 'happy', 'A blot': 'sad' }
  },
  'Shaman': {
    skin: 'brown', jaw: 'round', nose: 'broad', hair: GREY, beard: 'wisp', old: true, lidded: true,
    body: B => { deel(['#241c28', '#4a3e4a', '#7a6c74'], '#c8262c', '#48b8b0')(B); beads(B, [BONE[0], '#48b8b0'], 2.6, 15); },
    hat: (H, h) => { neat(H, h); H.cut(24); H.B('#5c4434', [[24, 28], [26, 16], [46, 10], [64, 16], [66, 28], [46, 23]]); for (const x of [30, 38, 46, 54, 62]) H.L(x % 16 ? '#48b8b0' : '#fffaf0', [[x, 14 - (x % 3)], [x - 1, 4 + (x % 5)]], 2, 1); },
    moods: { 'But here every': 'happy' }
  },
  'Ogedei Khan': {
    skin: 'tan', jaw: 'round', nose: 'broad', hair: BLACK, beard: 'goatee', moustache: 'big', lidded: true, thick: true,
    body: B => { deel(['#a84c14', '#e8802e', '#f8ac54'], '#7a1f2b', '#fff2b0')(B); tiraz(B, '#7a1f2b'); },
    hat: under(steppeHat(['#7c4418', '#c87824', '#e8a838'], ['#8c8498', '#d8d0dc', '#fffaf0'], '#48b8b0')),
    moods: { 'I am Ogedei': 'happy', 'My brothers': 'happy', 'The empire is splitting': 'worried', 'No. Diplomats': 'angry' }
  },
  'Batu': {
    skin: 'light', jaw: 'wide', nose: 'straight', hair: BROWN, beard: 'jaw', thick: true, iris: '#2c5080',
    body: B => { deel(['#28486c', '#3f6fa8', '#6090c8'], '#f1ece0', '#f4d03f')(B); shawl(B, ['#8c8498', '#d8d0dc', '#fffaf0']); },
    hat: under(steppeHat(['#14283c', '#28486c', '#4c78a8'], ['#8c8498', '#d8d0dc', '#fffaf0'], '#f4d03f')),
    moods: { 'I am Batu': 'happy', 'We like winter': 'happy', 'Ryazan': 'angry', 'Novgorod submits': 'happy', 'Feel that': 'worried', 'We pull back': 'angry', 'Look at this mud': 'angry', 'Winter, 1240': 'happy', "Kiev's ruler": 'angry', 'Ogedei is dead': 'sad', 'Me? I will': 'happy' }
  },
  'Alexander Nevsky': {
    skin: 'rosy', jaw: 'square', nose: 'straight', hair: FAIR, beard: 'jaw', iris: '#2c5080',
    body: B => { armour(['#5a1c24', '#a83040', '#d05060'])(B); B.L(GOLD, [[34, 68], [46, 78], [58, 68]], 2); B.L(GOLD, [[46, 78], [46, 92]], 2); },
    hat: under(mailHelmet),
    moods: { 'So I will': 'angry', 'That is not': 'angry', 'The chronicles': 'happy' }
  },
  'Village priest': {
    skin: 'rosy', jaw: 'long', nose: 'long', hair: GREY, beard: 'long', moustache: true, old: true,
    body: B => { habit(['#242430', '#44445c', '#686888'])(B); B.L(GOLD, [[46, 74], [46, 92]], 2); B.L(GOLD, [[40, 82], [52, 82]], 2); },
    hat: under(hat(H => { H.P('#14101a', [[28, 25], [30, 4], [62, 4], [64, 25]]); H.P('#2c2434', [[50, 5], [60, 5], [62, 20], [52, 20]]); H.L('#48405c', [[28, 22], [46, 19], [64, 22]], 3); })),
    moods: { 'The Tatars have': 'happy', 'Our chronicler': 'sad', 'Ryazan': 'sad', 'Pray for Russia': 'sad' }
  },
  'Townswoman': {
    skin: 'rosy', jaw: 'soft', nose: 'small', hair: GINGER, female: true, eyeW: 11,
    body: B => { gown(['#5c3c1c', '#9c6c34', '#c8a064'], '#f1ece0')(B); B.P('#e8dcc0', [[26, 82], [64, 82], [68, 92], [22, 92]]); },
    hat: under(wrap(['#a89c8c', '#e8dcd0', '#fffaf0'], '#3f6fa8', [52, 4])),
    moods: { 'A pilgrim told': 'surprised', 'Your khan is not': 'happy' }
  },
  'Priest of Saint Sophia': {
    skin: 'light', jaw: 'gaunt', nose: 'straight', hair: WHITE, beard: 'full', old: true, lidded: true,
    body: B => { habit(PLUM)(B); B.L(GOLD, [[34, 66], [46, 80], [58, 66]], 4); B.L(GOLD, [[46, 80], [46, 92]], 3); },
    hat: cowl,
    moods: { 'Kiev had': 'sad', 'Remember Kiev': 'sad', 'Ring the bells': 'sad' }
  },
  'King Bela of Hungary': {
    skin: 'rosy', jaw: 'wide', nose: 'long', hair: BROWN, beard: 'full', moustache: 'big', thick: true,
    body: B => { gown(['#4c1420', '#8c2838', '#b84858'], GOLD)(B); shawl(B, ['#8c8498', '#d8d0dc', '#fffaf0']); },
    hat: under(hat(H => { H.B(BRASS[1], [[26, 24], [28, 10], [36, 12], [40, 4], [46, 11], [52, 4], [56, 12], [64, 10], [66, 24], [46, 21]]); H.L(BRASS[2], [[28, 12], [36, 14], [46, 12]], 2); H.L('#7a1f2b', [[26, 22], [46, 19], [66, 22]], 4); H.O('#48b8b0', 46, 21, 2.4); })),
    moods: { 'Mongol envoys': 'surprised', 'I dismiss': 'angry', 'Still here': 'angry' }
  },
  'Mongol envoy': {
    skin: 'rosy', jaw: 'round', nose: 'broad', hair: GINGER, beard: 'jaw', iris: '#3c6c4c', eyeW: 11,
    body: deel(['#1c4c44', '#2f7d6d', '#48a48c'], '#c8262c', '#f4d03f'),
    hat: under(steppeHat(['#242430', '#44445c', '#686888'], FUR, '#c8262c')),
    moods: { 'Yes, I am': 'worried', 'The kings': 'worried' }
  },
  'Messenger from Karakorum': {
    skin: 'deep', jaw: 'narrow', nose: 'long', hair: BLACK, stubble: true, eyeW: 11,
    body: B => { deel(['#801c24', '#b8312a', '#d85040'], '#f1ece0', '#f4d03f')(B); B.L('#e8dcc0', [[22, 70], [64, 91]], 5); },
    hat: under(leatherCap(['#3c2418', '#6c4428', '#8c6440'], '#f4d03f')),
    moods: { 'Batu! Batu!': 'surprised', 'Every prince': 'worried', 'Europe is spared': 'surprised' }
  },
  'Innkeeper of the west': {
    skin: 'tan', jaw: 'round', nose: 'small', hair: BROWN, moustache: 'big', beard: 'wisp', eyeW: 11,
    body: B => { plain(['#5c4c40', '#8a7a6a', '#ac9c88'], '#f1ece0')(B); B.P('#f1ece0', [[26, 80], [64, 80], [68, 92], [22, 92]]); B.L('#c8b8a8', [[30, 84], [60, 84]]); },
    hat: under(foldCap(['#2c3c24', '#4c6c3c', '#74986c'])),
    moods: { 'A golden platter': 'surprised', 'The Mongol peace': 'happy', 'Merchants from all': 'happy' }
  },
  'Kubilai Khan': {
    skin: 'light', jaw: 'wide', nose: 'broad', hair: BLACK, beard: 'goatee', moustache: 'big', lidded: true, thick: true,
    body: B => { deel(WHITEROBE, '#c8262c', '#c89c38')(B); tiraz(B, '#c89c38'); },
    hat: under(steppeHat(['#a89c84', '#e8dcc0', '#fffaf0'], ['#2c2820', '#5c5048', '#a89c8c'], '#c8262c')),
    moods: { 'I am Kubilai': 'happy', 'Well answered': 'happy', 'No. My Confucian': 'angry', 'Twice we sailed': 'sad' }
  },
  'Marco Polo': {
    skin: 'rosy', jaw: 'long', nose: 'long', hair: BROWN, moustache: true, beard: 'wisp', iris: '#3c6c4c',
    body: B => { gown(['#14283c', '#285078', '#4c80b0'], '#f4d03f')(B); shawl(B, MAROON); },
    hat: under(foldCap(MAROON)),
    item: lift(5, B => book(B, ['#3c2418', '#8c5c24'], 58, 69)),
    moods: { 'Marco Polo': 'happy', 'Bravo': 'happy', 'Hm. You would': 'angry', 'Europeans are': 'happy' }
  },
  'Friar Piano Carpini': {
    skin: 'light', jaw: 'round', nose: 'small', hair: GREY, old: true, lidded: true,
    body: B => { habit(['#44382c', '#6a5a4a', '#8c7c68'])(B); B.L('#e8dcc0', [[18, 87], [46, 91], [74, 86]], 4); B.O('#e8dcc0', 46, 92, 2.6); },
    hat: tonsure,
    moods: { 'I came to protest': 'sad', 'I will put you': 'happy', 'No, no.': 'worried', 'The Mongols are': 'surprised' }
  },
  'Baibars': {
    skin: 'tan', jaw: 'square', nose: 'hooked', hair: BLACK, beard: 'full', moustache: 'big', thick: true, iris: '#2a1224',
    body: B => { gown(['#7c1c20', '#b8312a', '#d85040'], '#f4d03f')(B); B.L(BRASS[1], [[20, 86], [46, 91], [72, 84]], 6); },
    hat: under((H, h) => { turban(['#a87c28', '#e8b84a', '#fff0a0'], '#c8262c')(H, h); tail(H.fit(1.14, 1.5), ['#a87c28', '#e8b84a']); }),
    item: sabre,
    moods: { 'I am Baibars': 'angry', 'In 1260': 'happy', 'Ha!': 'happy', 'Wrong.': 'angry', 'Egypt stands': 'happy' }
  },
  'Hulegu': {
    skin: 'light', jaw: 'wide', nose: 'straight', hair: BLACK, beard: 'jaw', moustache: true, thick: true, lidded: true,
    body: B => { deel(['#1c4c44', '#2f7d6d', '#48a48c'], GOLD, '#f4d03f')(B); tiraz(B); },
    hat: under(steppeHat(['#242430', '#44445c', '#686888'], ['#4c3a2c', '#8a6a4a', '#c0a070'], '#48b8b0')),
    moods: { 'Then the Mamluks': 'angry' }
  },
  'Ibn Battuta': {
    skin: 'brown', jaw: 'narrow', nose: 'long', hair: BLACK, beard: 'jaw', moustache: true, eyeW: 11,
    body: B => { gown(['#243c3c', '#3a6464', '#5c9490'], '#f1ece0')(B); B.L(LEATHER[1], [[68, 68], [30, 92]], 5); B.L(BRASS[1], [[56, 74], [44, 88]]); },
    hat: under((H, h) => { turban(LINEN, '#2f7d6d')(H, h); tail(H.fit(1.14, 1.5), LINEN); }),
    moods: { 'Ibn Battuta': 'happy', 'A fellow': 'happy', 'Hm. Even I': 'worried' }
  },
  'Sick cavalryman': {
    skin: 'tan', jaw: 'gaunt', nose: 'broad', hair: BLACK, stubble: true, lidded: true,
    body: B => { deel(['#38383f', '#5a5a66', '#7a7a88'], '#8a6a4a', '#c0c0cc')(B); },
    hat: under((H, h) => { bagsUnder(H); leatherCap(['#3a3a40', '#5c5c66', '#80808c'], '#a8a4b8')(H, h); }),
    moods: { 'Stay back': 'worried', 'The same roads': 'sad', 'Look. The rats': 'worried', 'It devastated': 'sad' }
  },
  // ---- townsfolk
  'A rival raider': {
    skin: 'tan', jaw: 'square', nose: 'broad', hair: BLACK, stubble: true, thick: true, moustache: true,
    body: B => { tunic(B, LEATHER); B.L(RED[1], [[18, 86], [46, 90], [72, 84]], 5); },
    hat: under(leatherCap(['#181018', '#2a1c18', '#5a4438'], '#8c6c44')),
    moods: {}
  },
  'A city defender': {
    skin: 'tan', jaw: 'wide', nose: 'straight', hair: BLACK, beard: 'full', thick: true,
    body: armour(TEAL),
    hat: under(turban(LINEN, TEAL[1])),
    moods: {}
  },
  'A drunk brawler': {
    skin: 'rosy', jaw: 'round', nose: 'broad', hair: BROWN, stubble: true, lidded: true,
    body: B => { tunic(B, ['#2c1c14', '#5a3a2a', '#7c5438']); B.L('#e8dcc0', [[34, 66], [44, 82], [56, 66]], 3); },
    hat: (H, h) => { shaggy(H, h); H.L('#e8dcc0', [[25, 27], [44, 21], [67, 27]], 4); H.D('#b8312a', 55, 22, 3, 2); },
    moods: {}
  },
  'Horse thief': {
    skin: 'tan', jaw: 'narrow', nose: 'hooked', hair: BLACK, beard: 'goatee', moustache: true, lidded: true, eyeW: 9,
    body: B => { tunic(B, ['#2c2420', '#4a3a30', '#6a584c']); B.L('#8c6c44', [[16, 90], [30, 76], [62, 72], [78, 84]], 4); },
    hat: under(steppeHat(['#2c1c14', '#4a3228', '#6c4c3c'], ['#241c20', '#443840', '#6c5c64'], '#6a4a34')),
    moods: { 'You ride the': 'worried' }
  },
  'A Russian soldier': {
    skin: 'light', jaw: 'square', nose: 'straight', hair: FAIR, beard: 'full', thick: true,
    body: B => { armour(MAROON)(B); B.L(GOLD, [[34, 66], [45, 72], [56, 66]], 3); },
    hat: under(mailHelmet),
    moods: {}
  },
  'A bandit': {
    skin: 'brown', jaw: 'gaunt', nose: 'long', hair: BLACK, moustache: 'big', stubble: true,
    body: B => { tunic(B, ['#44243c', '#5a3a4a', '#7c5868']); B.B('#2a2a3a', [[24, 70], [44, 82], [66, 70], [62, 64], [45, 74], [30, 64]]); },
    hat: (H, h) => { sleek(H, h); H.L('#801c24', [[25, 29], [44, 21], [67, 28]], 6); H.L('#b8312a', [[66, 28], [76, 36]], 4, 1); },
    moods: {}
  },
  'Caravan Trader': {
    skin: 'tan', jaw: 'round', nose: 'hooked', hair: BLACK, beard: 'jaw', moustache: true,
    body: B => { gown(['#1c4c3c', '#2f7a5a', '#48a078'], '#b8242c')(B); B.L('#b8242c', [[18, 86], [46, 91], [72, 84]], 6); },
    hat: under(turban(['#a87c28', '#e8b84a', '#fff0a0'], '#2f7a5a')),
    item: lift(4, B => { B.B(WOOD[1], [[58, 82], [88, 80], [84, 92], [62, 94]]); for (const [x, c] of [[64, '#b8242c'], [72, '#ffd25a'], [80, '#3f6fa8']]) B.O(c, x, 80, 4, 3); }),
    moods: { 'Mongol rule': 'happy' }
  },
  'Station Keeper': {
    skin: 'brown', jaw: 'wide', nose: 'broad', hair: SALT, female: true, old: true, lidded: true, earring: GOLD,
    body: deel(['#6c2c20', '#a8503a', '#c87058'], '#3f86b5', '#e8b84a'),
    hat: under(wrap(['#a87c28', '#e8b84a', '#fff0a0'], '#3f86b5', [32, 6])),
    back: fall,
    moods: { 'Our khans took': 'happy' }
  }
  // ---- end townsfolk
};

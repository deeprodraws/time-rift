// Chapter 7's faces (African civilizations: Mali and Timbuktu, the savanna villages,
// the Swahili coast at Kilwa and Great Zimbabwe). Framing and emotions come from
// rig.js, shared clothes and hair from cast16.js.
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

// ---------------------------------------------------------------- hats and things for Africa
const KENTE = ['#7c1c20', '#d89c3c', '#2f7d5a'];
const INDIGO = ['#141c3c', '#243c6c', '#3c5c9c'];
const HIDE = ['#5c3c1c', '#9c6c34', '#c8a064'];
const LEOPARD = ['#7a4c14', '#d89c3c', '#2a1c2a'];
const headband = (col, feather) => hat(H => {
  H.L(col, [[24, 24], [36, 19], [52, 19], [68, 24]], 5);
  if (feather) { H.L(feather, [[58, 19], [64, 10], [67, 5]], 4, 1); H.L('#c8262c', [[52, 19], [57, 11], [59, 6]], 3, 1); }
});
const kofia = (c, band) => roundCap(c, band, '#8c6c44');
// a wide cotton wrap with a long kanga stripe
const cloth = (t, stripe) => B => { drape(t, stripe)(B); B.L(stripe, [[16, 92], [24, 76]], 3); };
const spear = B => { B.L(WOOD[1], [[82, 95], [80, 44]], 4); B.P(STEEL[1], [[76, 50], [80, 34], [84, 50]]); B.L(STEEL[2], [[80, 44], [80, 38]]); hand(B, 81, 78, DEEP); };
const hoe = skin => B => { B.L(WOOD[1], [[80, 95], [76, 46]], 4); B.P(IRON[1], [[64, 46], [78, 44], [78, 54], [68, 56]]); hand(B, 78, 80, skin); };
const hammerI = B => { B.L(WOOD[1], [[76, 94], [74, 58]], 5); B.P(IRON[1], [[64, 48], [84, 46], [84, 60], [64, 62]]); B.L(IRON[2], [[66, 50], [82, 49]], 2); hand(B, 75, 82, DEEP); };
const purse = B => { B.B(HIDE[1], [[62, 74], [72, 70], [82, 76], [80, 92], [66, 94]]); B.L(HIDE[0], [[64, 76], [80, 76]], 3); for (const [x, y] of [[70, 86], [76, 84]]) { B.O(BRASS[1], x, y, 4, 3); B.D(BRASS[2], x - 1, y - 2, 2, 1); } hand(B, 62, 90, BRWN); };
const kora = B => { B.O(WOOD[1], 68, 84, 15, 12); B.O('#e8dcc0', 68, 84, 10, 8); B.L(WOOD[0], [[72, 74], [84, 40]], 4); for (const x of [67, 71, 75]) B.L(PAPER[1], [[x, 80], [x + 8, 52]]); hand(B, 62, 82, BRWN); };
const planks = B => { for (let i = 0; i < 3; i++) B.P(['#3c2418', '#5a3a22', '#7a4c24'][i], [[56 + i * 2, 90 - i * 8], [84 + i * 2, 86 - i * 8], [86 + i * 2, 92 - i * 8], [58 + i * 2, 96 - i * 8]]); B.L(GOLD, [[58, 80], [84, 76]], 2); hand(B, 58, 92, TANH); };
const saltBlock = B => { B.P(SNOW[1], [[56, 76], [76, 70], [88, 78], [84, 92], [62, 94]]); B.P(SNOW[2], [[58, 77], [76, 72], [84, 78], [66, 82]]); B.L(SNOW[0], [[62, 90], [84, 88]], 2); hand(B, 58, 90, TANH); };
const board = B => { B.P(WOOD[0], [[56, 66], [84, 64], [86, 92], [58, 94]]); B.P('#f4ead0', [[59, 69], [82, 67], [83, 89], [60, 91]]); for (const y of [74, 79, 84]) B.L('#2a1224', [[62, y + 1], [80, y - 1]]); hand(B, 58, 90, DEEP); };
const chisel = B => { B.P(IRON[1], [[62, 82], [74, 70], [80, 76], [68, 88]]); B.L(WOOD[1], [[74, 72], [86, 60]], 5); B.P(STEEL[0], [[56, 92], [70, 88], [74, 95], [58, 96]]); hand(B, 80, 70, BRWN); };
const stoneBird = B => { B.B('#8a8a94', [[58, 90], [62, 74], [72, 66], [80, 70], [78, 78], [70, 82], [74, 92]]); B.P('#8a8a94', [[78, 70], [86, 66], [80, 74]]); B.L('#b8b8c4', [[62, 76], [72, 68]], 2); B.D('#2a1c2a', 76, 70, 2, 2); hand(B, 62, 90, DEEP); };
const staffT = (B, top) => { B.L(WOOD[1], [[12, 94], [18, 44]], 4); B.L(WOOD[2], [[13, 90], [17, 48]]); if (top) top(B); hand(B, 15, 76, DEEP); };
const beadStrings = B => { B.L(GOLD, [[22, 66], [34, 80], [46, 84], [58, 80], [70, 66]], 3); for (const [x, y, c] of [[30, 76, '#c8262c'], [38, 82, '#2c58a8'], [46, 84, '#f4d03f'], [54, 82, '#2f7d6d'], [62, 76, '#c8262c']]) B.O(c, x, y, 2.6); };
const goldCollar = B => { B.L(GOLD, [[24, 68], [34, 78], [46, 82], [58, 78], [68, 68]], 4); B.L(BRASS[2], [[28, 70], [36, 78]], 1); };

// ---------------------------------------------------------------- the cast
// ---- townsfolk items
const twBasket = B => { B.B(WOOD[1], [[56, 78], [88, 76], [83, 92], [61, 92]]); B.L(WOOD[2], [[57, 79], [87, 77]], 4); for (const x of [63, 70, 77]) B.L(WOOD[0], [[x, 82], [x + 1, 91]], 2); };
const twPot = B => { B.B('#8c4428', [[64, 68], [76, 68], [75, 73], [84, 80], [79, 92], [61, 92], [56, 80], [65, 73]]); B.L('#c87448', [[63, 68], [77, 68]], 3); B.L('#e8b080', [[61, 81], [80, 80]], 2); };
const twRope = B => { for (const [r, c] of [[11, '#8c6c44'], [7, '#c8a870'], [3, '#8c6c44']]) { const q = []; for (let i = 0; i <= 12; i++) q.push([72 + Math.cos(i / 12 * 6.3) * r, 80 + Math.sin(i / 12 * 6.3) * r * 0.8]); B.L(c, q, 3); } };
const twCloth = B => { B.B('#b8312a', [[54, 80], [86, 75], [90, 92], [58, 92]]); B.L('#f4d03f', [[56, 83], [87, 79]], 3); B.L('#f1ece0', [[58, 89], [89, 86]], 2); };
const WHITEY = ['#b8a8a8', '#f1ece0', '#fffaf0'];
const apronFolk = (B, col) => B.P(col, [[28, 78], [62, 78], [66, 92], [24, 92]]);
const purseFolk = B => { B.B('#7c5434', [[62, 76], [69, 70], [76, 70], [83, 77], [81, 92], [64, 92]]); B.L('#382014', [[64, 76], [80, 76]], 3); B.O('#ffd25a', 72, 85, 3.4); };
const sackb = (B, c) => { B.B(c[0], [[56, 70], [66, 64], [78, 68], [86, 82], [82, 94], [60, 94], [54, 82]]); B.B(c[1], [[60, 74], [68, 68], [78, 72], [80, 84], [74, 90], [62, 88]]); B.L(c[0], [[62, 66], [76, 66]], 3); B.D('#2c2420', 68, 78, 2, 3); };

export default {
  // ------------------------------------------------------------ Mali
  'Mansa Musa': {
    skin: 'deep', jaw: 'wide', nose: 'broad', hair: BLACK, beard: 'jaw', moustache: true, thick: true, earring: GOLD,
    body: B => { gown(['#8c5c14', '#d89c3c', '#f4d03f'], '#c8262c')(B); shawl(B, ['#6c1018', '#b8312a', '#d85040']); goldCollar(B); },
    hat: under(turban(['#a87c28', '#e8b84a', '#fff0a0'], '#c8262c')),
    moods: { 'I am Mansa': 'happy', 'In 1324': 'happy', 'I gave so much': 'happy', 'But something': 'worried', 'The tears in the air': 'worried', 'My city is full': 'happy' }
  },
  "The Mansa's Chamberlain": {
    skin: 'brown', jaw: 'narrow', nose: 'long', hair: SALT, beard: 'goatee', old: true, lidded: true,
    body: B => { gown(LINEN, '#2c58a8')(B); B.L('#2c58a8', [[20, 86], [46, 91], [72, 84]], 4); },
    hat: under(flatTurban(LINEN, '#2c58a8')),
    item: B => staffT(B, null),
    moods: { 'Well, you just did': 'surprised', 'Approach the mansa': 'worried' }
  },
  'Royal Guard': {
    skin: 'deep', jaw: 'square', nose: 'broad', hair: BLACK, stubble: true, thick: true,
    body: B => { armour(['#3c2418', '#5a3a22', '#7c5434'])(B); B.L('#c8262c', [[20, 88], [46, 92], [72, 86]], 5); },
    hat: under(leatherCap(['#3c2418', '#5a3a22', '#7c5434'], '#c8262c')),
    item: spear,
    moods: { "The king's iron": 'angry' }
  },
  'Garrison Soldier': {
    skin: 'brown', jaw: 'long', nose: 'hooked', hair: BLACK, stubble: true, moustache: true,
    body: B => { plain(['#14283c', '#285078', '#4c80b0'], '#e8dcc0')(B); B.L(LEATHER[1], [[68, 66], [30, 92]], 5); },
    hat: under(leatherCap(['#4c3a2c', '#8a6a4a', '#c0a070'], '#f4d03f')),
    moods: { 'The west gate': 'happy', 'Merchants need': 'worried' }
  },
  'Ishak al-Sahili': {
    skin: 'tan', jaw: 'long', nose: 'hooked', hair: BROWN, beard: 'full', moustache: true, lidded: true, iris: '#3c5c4c',
    body: B => { gown(['#1c4c44', '#2f7d6d', '#58b8a0'], '#f4d03f')(B); shawl(B, LINEN); },
    hat: under(turban(LINEN, '#2c58a8')),
    item: lift(5, B => book(B, ['#3c2418', '#8c5c24'], 58, 69)),
    moods: { 'Ishak': 'happy', 'But the rains': 'worried', 'Perfect patches': 'happy', 'Clay, wood': 'happy' }
  },
  'Sankore Librarian': {
    skin: 'brown', jaw: 'gaunt', nose: 'long', hair: WHITE, beard: 'wisp', old: true, lidded: true, glasses: '#c8a040',
    body: B => { gown(['#4c3a2c', '#8a6a4a', '#c0a070'], '#e8dcc0')(B); },
    hat: under(flatTurban(['#c8c0b4', '#f1ece0', '#fffaf0'], '#8c6c44')),
    item: lift(5, B => book(B, ['#3c1824', '#8c2c44'], 58, 69)),
    moods: { 'And four of my books': 'sad', 'All four!': 'happy', 'Still missing': 'worried', 'Shh.': 'angry' }
  },
  'Muslim Jurist': {
    skin: 'tan', jaw: 'gaunt', nose: 'straight', hair: GREY, beard: 'long', old: true, lidded: true, brow: '#8a7c88',
    body: B => { gown(['#14101a', '#2c2434', '#4c4660'], '#c8b8a8')(B); },
    hat: under(turban(['#b8acb8', '#f1ece0', '#fffaf0'], null)),
    moods: { 'A sound answer': 'happy', 'No. Study': 'angry', 'Some of us': 'worried' }
  },
  'Student': {
    skin: 'deep', jaw: 'round', nose: 'small', hair: BLACK, child: true, eyeW: 11,
    body: plain(['#6c4c10', '#a8803c', '#d8b060']),
    hat: short,
    item: board,
    moods: { 'I came all': 'happy' }
  },
  'Bookseller': {
    skin: 'brown', jaw: 'round', nose: 'broad', hair: BLACK, moustache: 'big', beard: 'goatee',
    body: B => { gown(['#7c1c20', '#b8312a', '#d85040'], '#f4d03f')(B); },
    hat: under(kofia(['#c8c0b4', '#f1ece0', '#fffaf0'], '#2f7d5a')),
    item: lift(2, planks),
    moods: { 'Books!': 'happy', 'Gold buys you': 'happy' }
  },
  'Salt Trader': {
    skin: 'tan', jaw: 'square', nose: 'long', hair: BLACK, beard: 'jaw', stubble: true, thick: true, lidded: true,
    body: B => { wrapRobe(INDIGO)(B); B.L('#f1ece0', [[34, 66], [46, 80], [52, 92]], 2); },
    hat: under(turban(INDIGO, '#f1ece0')),
    item: lift(4, saltBlock),
    moods: { 'I bring salt': 'happy', 'Salt for gold': 'happy' }
  },
  'Juula Merchant': {
    skin: 'deep', jaw: 'soft', nose: 'small', hair: BLACK, beard: 'goatee', moustache: true, eyeW: 11,
    body: B => { gown(OCHRE, '#f1ece0')(B); B.L(BRASS[1], [[20, 86], [46, 91], [72, 84]], 4); },
    hat: under(flatTurban(LINEN, '#d89c3c')),
    item: lift(4, purse),
    moods: { 'We juula': 'happy', 'You would make': 'happy', 'No, no.': 'angry', 'My partners': 'happy' }
  },
  'Market Woman': {
    skin: 'deep', jaw: 'round', nose: 'broad', hair: BLACK, female: true, eyeW: 11, earring: GOLD,
    body: B => { cloth(['#7c1c20', '#d89c3c', '#f4d03f'], '#2f7d5a')(B); beadStrings(B); },
    hat: under(wrap(['#a84c14', '#e8802e', '#f8ac54'], '#f4d03f', [38, 3])),
    item: lift(4, B => { tray(B, 54, 84); for (const [x, y, c] of [[62, 80, '#8c4c24'], [70, 78, '#c8262c'], [78, 80, '#f4d03f']]) B.O(c, x, y, 4, 3.4); hand(B, 56, 88, DEEP); }),
    moods: { 'Visitors from': 'happy', 'Some families': 'happy', 'Kola': 'happy' }
  },
  'Ibn Battuta': {
    skin: 'tan', jaw: 'narrow', nose: 'hooked', hair: BLACK, beard: 'goatee', moustache: true, iris: '#2a1224',
    body: B => { gown(['#1c3c50', '#2c6470', '#48908c'], '#f4d03f')(B); shawl(B, LINEN); },
    hat: under((H, h) => { turban(LINEN, '#a87c28')(H, h); tail(H.fit(1.14, 1.5), LINEN); }),
    item: lift(5, B => book(B, ['#1c3c50', '#2c6470'], 58, 69)),
    moods: { 'Abdallah': 'happy', 'Honestly': 'worried', 'But I will write': 'happy', 'Good reasoning': 'happy', 'Hmm. Not quite': 'worried', 'I mean to see': 'happy' }
  },

  // ------------------------------------------------------------ the savanna villages
  'Village Elder': {
    skin: 'deep', jaw: 'wide', nose: 'broad', hair: WHITE, beard: 'wisp', old: true, thick: true,
    body: B => { plain(HIDE, '#e8dcc0')(B); beadStrings(B); },
    hat: short,
    item: B => staffT(B, b => { b.O(BRASS[1], 17, 46, 3); }),
    moods: { 'Welcome': 'happy', 'We won!': 'happy', 'The rain is here': 'happy', 'All planted': 'happy', 'Take this. It was': 'surprised' }
  },
  'Neighbor': {
    skin: 'brown', jaw: 'square', nose: 'broad', hair: BLACK, stubble: true, thick: true,
    body: plain(['#7c1c20', '#b8312a', '#d85040'], '#e8dcc0'),
    hat: shaggy,
    item: hoe(BRWN),
    moods: { 'Ha!': 'happy', 'Fine, you won': 'sad' }
  },
  'Farmer': {
    skin: 'deep', jaw: 'long', nose: 'small', hair: BLACK, stubble: true,
    body: plain(['#6c5c24', '#a8903c', '#d0bc68'], '#e8dcc0'),
    hat: under(brimHat),
    moods: { 'Rice down': 'happy', 'We feed': 'happy', 'Drought': 'worried' }
  },
  'Griot': {
    skin: 'brown', jaw: 'long', nose: 'straight', hair: GREY, beard: 'wisp', moustache: true, lidded: true, earring: GOLD,
    body: B => { gown(['#7c1c20', '#d89c3c', '#2f7d5a'], '#f4d03f')(B); B.L('#2c58a8', [[20, 80], [46, 86], [72, 78]], 4); B.L('#f1ece0', [[26, 72], [34, 90]], 2); B.L('#f1ece0', [[62, 72], [58, 90]], 2); },
    hat: under(feltCap(RED, [RED[0], '#f4d03f'])),
    item: kora,
    moods: { 'I am a griot': 'happy', 'Sit, and hear': 'happy', 'Sumaworo was': 'angry', 'The armies met': 'worried', 'And so, as we sing': 'happy', 'Our stories are': 'sad' }
  },
  'Child': {
    skin: 'deep', jaw: 'round', nose: 'small', hair: BLACK, child: true, eyeW: 11,
    body: plain(['#2c58a8', '#3c6490', '#6090c0'], '#e8dcc0'),
    hat: (H, h) => { hairCap(H, h, 30); },
    moods: { 'Tell the part': 'happy', 'When I grow': 'happy' }
  },
  'Blacksmith': {
    skin: 'deep', jaw: 'wide', nose: 'broad', hair: BLACK, beard: 'full', thick: true, stubble: true,
    body: B => { plain(['#3c3c44', '#5a5a66', '#7a7a88'], '#c8b8a8')(B); B.P('#4c3a2c', [[28, 76], [62, 76], [66, 92], [24, 92]]); B.D('#14101a', 34, 84, 8, 5); },
    hat: under(headband('#c8262c')),
    item: hammerI,
    moods: { 'Wrong.': 'angry', 'You listen like': 'happy', 'Let us see': 'happy' }
  },
  'Hunter': {
    skin: 'brown', jaw: 'narrow', nose: 'long', hair: BLACK, stubble: true, lidded: true,
    body: B => { plain(HIDE, '#c8b8a8')(B); B.L(LEATHER[1], [[68, 66], [28, 92]], 5); },
    hat: under(leatherCap(['#3c2418', '#5a3a22', '#7c5434'], '#f1ece0')),
    item: B => { B.L(WOOD[1], [[82, 94], [78, 40]], 3); B.L(WOOD[1], [[82, 94], [70, 40]], 1); B.L('#e8dcc0', [[78, 40], [70, 40]]); hand(B, 80, 74, BRWN); },
    moods: { 'The hoe feeds': 'happy' }
  },
  'Mother': {
    skin: 'deep', jaw: 'soft', nose: 'broad', hair: BLACK, female: true, eyeW: 11,
    body: B => { cloth(['#243c5c', '#3c6490', '#6090c0'], '#f4d03f')(B); },
    hat: under(wrap(['#c8c0b4', '#f1ece0', '#fffaf0'], '#c8262c', [50, 3])),
    moods: { 'More hands': 'happy' }
  },

  // ------------------------------------------------------------ the Swahili coast
  'Officer of the Chinese Fleet': {
    skin: 'light', jaw: 'narrow', nose: 'small', hair: BLACK, beard: 'goatee', moustache: true, lidded: true,
    body: B => { gown(['#6c1018', '#b8312a', '#d85040'], '#f4d03f')(B); B.L(GOLD, [[24, 70], [46, 84], [68, 70]], 5); },
    hat: under(futou),
    moods: { 'You there!': 'angry', 'We are here': 'worried', 'Every last tusk': 'happy', 'Home to China': 'sad' }
  },
  'Kilwa Guide': {
    skin: 'brown', jaw: 'soft', nose: 'straight', hair: BLACK, moustache: true, eyeW: 11,
    body: B => { gown(LINEN, '#2f7d5a')(B); },
    hat: under(kofia(['#c8c0b4', '#f1ece0', '#fffaf0'], '#2c58a8')),
    moods: { 'Welcome to Kilwa': 'happy', 'About thirty': 'happy', 'Mosques, tombs': 'happy', 'Swahili means': 'happy' }
  },
  'Sultan of Kilwa': {
    skin: 'brown', jaw: 'long', nose: 'hooked', hair: GREY, beard: 'jaw', moustache: true, lidded: true, earring: GOLD,
    body: B => { gown(['#2c1448', '#541844', '#8c2c74'], '#f4d03f')(B); shawl(B, ['#8c5c14', '#d89c3c', '#f4d03f']); goldCollar(B); },
    hat: under((H, h) => { turban(['#c8c0b4', '#f1ece0', '#fffaf0'], '#d89c3c')(H, h); tail(H.fit(1.14, 1.5), ['#c8c0b4', '#f1ece0']); }),
    moods: { 'I am the sultan': 'happy', 'That is why': 'happy', 'No. The sultan': 'angry', 'Clever.': 'happy' }
  },
  'Imam': {
    skin: 'tan', jaw: 'gaunt', nose: 'long', hair: WHITE, beard: 'long', old: true, lidded: true, thick: true,
    body: B => { gown(LINEN, '#8c6c44')(B); },
    hat: under(turban(['#b8acb8', '#f1ece0', '#fffaf0'], '#2f7d5a')),
    moods: { 'Islam is': 'happy', 'The mosque at': 'happy' }
  },
  'Swahili Teacher': {
    skin: 'brown', jaw: 'narrow', nose: 'small', hair: BLACK, female: true, glasses: '#8c6c44', lidded: true,
    body: B => { cloth(['#1c4c44', '#2f7d6d', '#58b8a0'], '#f4d03f')(B); },
    hat: under(wrap(['#3c5424', '#6a8a3a', '#8cac54'], '#f1ece0', [58, 3])),
    item: lift(4, board),
    moods: { 'Swahili is': 'happy', 'Very good!': 'happy', 'Not quite': 'worried', 'A language is': 'happy' }
  },
  'Swahili Mother': {
    skin: 'deep', jaw: 'round', nose: 'broad', hair: BLACK, female: true, eyeW: 11, earring: GOLD,
    body: B => { cloth(['#a84c14', '#e8802e', '#f8ac54'], '#c8262c')(B); beadStrings(B); },
    hat: under(wrap(['#541844', '#8c2c74', '#b8509c'], '#f4d03f', [46, 3])),
    moods: { 'My children': 'happy', 'Swahili culture': 'happy' }
  },
  'Fisherman': {
    skin: 'deep', jaw: 'gaunt', nose: 'broad', hair: GREY, stubble: true, thick: true,
    body: plain(['#3c4c54', '#6a7e84', '#98aeb4'], '#c8b8a8'),
    hat: under(kofia(['#3c4c54', '#6a7e84', '#98aeb4'], '#c8b8a8')),
    item: B => { B.B('#8c9cb0', [[56, 84], [66, 76], [80, 78], [84, 86], [76, 93], [60, 92]]); B.D('#14101a', 62, 82, 2, 2); B.L('#d8e0f0', [[62, 86], [78, 84]]); hand(B, 56, 90, DEEP); },
    moods: { 'The rich live': 'sad', 'They pray': 'sad' }
  },
  'Arab Sailor': {
    skin: 'tan', jaw: 'square', nose: 'hooked', hair: BLACK, beard: 'jaw', moustache: true, thick: true,
    body: B => { plain(['#6c1018', '#b8312a', '#d85040'], '#f1ece0')(B); B.L('#f1ece0', [[20, 76], [70, 90]], 3); },
    hat: under(turban(['#a84c14', '#e8802e', '#f8ac54'], '#f1ece0')),
    moods: { 'Our dhows': 'happy', 'The Chinese came': 'happy' }
  },

  // ------------------------------------------------------------ Great Zimbabwe
  'Shona Elder': {
    skin: 'deep', jaw: 'soft', nose: 'broad', hair: WHITE, beard: 'wisp', old: true, lidded: true,
    body: B => { plain(HIDE, '#e8dcc0')(B); shawl(B, LEOPARD); beadStrings(B); },
    hat: short,
    item: B => staffT(B, null),
    moods: { 'Welcome to Great': 'happy', 'Zimbabwe means': 'happy' }
  },
  'Stonemason': {
    skin: 'brown', jaw: 'wide', nose: 'broad', hair: BLACK, thick: true, stubble: true, eyeW: 11,
    body: B => { plain(['#5c5c64', '#8a8a94', '#b8b8c4'], '#c8c0b4')(B); B.D('#c8c0b4', 30, 82, 10, 5); B.D('#c8c0b4', 52, 88, 8, 4); },
    hat: under(headband('#f1ece0')),
    item: chisel,
    moods: { 'These walls': 'happy', 'A wall with no mortar': 'happy', 'In the far future': 'sad' }
  },
  'Spirit Medium': {
    skin: 'deep', jaw: 'narrow', nose: 'long', hair: BLACK, lidded: true, brow: '#4c3844', eyeW: 11,
    body: B => { cloth(['#141c3c', '#243c6c', '#3c5c9c'], '#f1ece0')(B); shawl(B, ['#14101a', '#3a3238', '#5a5258']); beadStrings(B); },
    hat: under(headband('#f1ece0', '#2f7d5a')),
    item: lift(2, stoneBird),
    moods: { 'The bird of God': 'happy', 'Three carvings': 'worried', 'All three birds': 'happy', 'Still missing': 'worried' }
  },
  'The Mwene Mutapa': {
    skin: 'deep', jaw: 'wide', nose: 'broad', hair: BLACK, beard: 'jaw', thick: true, earring: GOLD,
    body: B => { gown(['#7c1c20', '#b8312a', '#d85040'], '#f4d03f')(B); shawl(B, LEOPARD); goldCollar(B); },
    hat: under(headband('#f4d03f', '#fffaf0')),
    moods: { 'I am the Mwene': 'happy', 'Wrong. Even': 'angry', 'A good sense': 'happy', 'Gold from my mines': 'happy' }
  },
  'Trader from Sofala': {
    skin: 'tan', jaw: 'round', nose: 'straight', hair: BLACK, moustache: true, beard: 'wisp', eyeW: 11,
    body: B => { gown(['#14283c', '#285078', '#4c80b0'], '#f1ece0')(B); },
    hat: under(kofia(['#541844', '#8c2c74', '#b8509c'], '#f4d03f')),
    item: lift(4, B => { for (const [x, c] of [[64, '#c8262c'], [72, '#2c58a8'], [80, '#f4d03f']]) { B.L(c, [[x, 66], [x, 86]], 3); for (let y = 68; y < 86; y += 4) B.O(c, x, y, 2.4); } hand(B, 70, 90, TANH); }),
    moods: { 'I come up': 'happy', 'Dig anywhere': 'happy' }
  },
  'Cattle Herder': {
    skin: 'deep', jaw: 'long', nose: 'long', hair: BLACK, stubble: true, lidded: true,
    body: B => { plain(HIDE, '#c8b8a8')(B); B.D('#f1ece0', 30, 82, 6, 3); B.D('#14101a', 54, 86, 6, 3); },
    hat: under(headband('#c8262c')),
    item: B => staffT(B, null),
    moods: { 'Some of the old': 'worried', "A man's wealth": 'happy' }
  },
  // ---- townsfolk
  'Mosque Teacher': {
    skin: 'deep', jaw: 'long', nose: 'straight', hair: BLACK, beard: 'jaw', moustache: true,
    body: gown(INDIGO, '#f1ece0'),
    hat: under(turban(WHITEY, '')),
    item: lift(8, B => book(B, ['#4c2c18', '#8a5434'], 58, 82)),
    moods: { 'Islam teaches': 'happy' }
  },
  'Young Scholar': {
    skin: 'deep', jaw: 'soft', nose: 'small', hair: BLACK, child: true, eyeW: 11,
    body: gown(['#a8945c', '#d8c8a0', '#f4e8c8'], '#2f7a5a'),
    hat: under(kofia(WHITEY, '#2f7a5a')),
    item: B => scroll(B, 58, 72), brow: '#160c1c',
    moods: { 'Far to the': 'happy' }
  },
  'Cotton Spinner': {
    skin: 'deep', jaw: 'round', nose: 'broad', hair: BLACK, female: true, earring: GOLD,
    body: wrapRobe(['#1c4c84', '#2f7ab8', '#4c9cd8']),
    hat: under(wrap(['#b89018', '#f4d03f', '#fff0a0'], '#b8312a', [56, 2])),
    item: B => { B.L(WOOD[1], [[76, 92], [70, 62]], 3); B.O('#fffaf0', 71, 68, 7, 9); B.L('#c8b8b8', [[65, 66], [77, 70]], 1); hand(B, 75, 84, DEEP); },
    moods: { 'Ghana grew': 'happy' }
  },
  'Copyist': {
    skin: 'deep', jaw: 'gaunt', nose: 'long', hair: WHITE, old: true, lidded: true, beard: 'long',
    body: gown(WHITEY, '#2f5a7a'),
    hat: under(kofia(WHITEY, '#8c6c44')),
    item: B => { book(B, ['#801c24', '#b8312a'], 56, 72); B.L('#f1ece0', [[24, 90], [32, 68]], 3, 1); hand(B, 28, 84, DEEP); },
    moods: { 'Arabic lets a': 'happy' }
  },
  'Grandmother': {
    skin: 'deep', jaw: 'soft', nose: 'broad', hair: WHITE, female: true, old: true, earring: GOLD,
    body: wrapRobe(['#a84814', '#e86a2a', '#f89050']),
    hat: under(wrap(['#1c2454', '#2f3f7a', '#4c609c'], '#f4f1e8', [32, 4])),
    item: B => { B.O('#a8702c', 74, 84, 12, 9); B.O('#a8702c', 72, 72, 6); B.L('#e0a850', [[66, 82], [72, 78]], 3); },
    moods: { 'We pray as': 'happy' }
  },
  'Porter': {
    skin: 'deep', jaw: 'square', nose: 'broad', hair: BLACK, stubble: true, thick: true,
    body: B => tunic(B, ['#a0805c', '#c8a878', '#e8cc9c']),
    hat: (H, h) => { neat(H, h); H.L('#f1ece0', [[25, 28], [44, 22], [67, 28]], 5); },
    item: B => { saltBlock(B); },
    moods: { 'Mali sits in': 'happy' }
  },
  'Trader\'s Wife': {
    skin: 'deep', jaw: 'narrow', nose: 'small', hair: BLACK, female: true, earring: GOLD,
    body: B => { wrapRobe(['#9c2418', '#d6432e', '#f06c50'])(B); goldCollar(B); },
    hat: under(wrap(['#b88418', '#e8b84a', '#fff0a0'], '#2f3f7a', [44, 5])),
    item: twCloth,
    moods: { 'Travelers say': 'happy' }
  },
  'Court Official': {
    skin: 'deep', jaw: 'wide', nose: 'straight', hair: BLACK, moustache: 'big',
    body: gown(['#1c3c54', '#2f5a7a', '#4c7c9c'], GOLD),
    hat: under(turban(WHITEY, GOLD)),
    item: B => staffT(B, (b, x, y) => b.O(GOLD, x, y, 5)),
    moods: { 'Islam strengthen': 'happy' }
  },
  'Freed Man': {
    skin: 'deep', jaw: 'gaunt', nose: 'straight', hair: BLACK, beard: 'jaw', lidded: true,
    body: B => tunic(B, ['#48603c', '#6a8a5a', '#8cac78']),
    hat: (H, h) => coils(H, h),
    item: hoe(DEEP),
    moods: { 'I was taken': 'sad' }
  },
  'Pavilion Guard': {
    skin: 'deep', jaw: 'square', nose: 'small', hair: BLACK, moustache: true, thick: true,
    body: B => { armour(RED)(B); B.L(GOLD, [[34, 66], [45, 73], [56, 66]], 3); },
    hat: under(turban(['#24243c', '#3a3a52', '#585874'], GOLD)),
    item: spear,
    moods: { 'Sundiata is': 'angry' }
  },
  'Grain Keeper': {
    skin: 'deep', jaw: 'wide', nose: 'broad', hair: GREY, beard: 'full', moustache: true,
    body: B => tunic(B, ['#605434', '#8a7a52', '#ac9c70']),
    hat: under(softCap(['#8c6c28', '#c8a256', '#e8cc88'])),
    item: B => sackb(B, ['#c8a870', '#e8d0a0']),
    moods: { 'Our soils are': 'worried' }
  },
  'Young Mother': {
    skin: 'deep', jaw: 'soft', nose: 'small', hair: BLACK, female: true, eyeW: 11,
    body: B => { wrapRobe(['#1c6444', '#2f9a6a', '#4cbc8c'])(B); beads(B, ['#f4d03f', '#d6432e'], 2.4, 12); },
    hat: under(wrap(['#5c1c5c', '#8c3484', '#b054a8'], '#f4d03f', [58, 7])),
    back: fall,
    moods: { 'What we grow': 'happy' }
  },
  'Seed Keeper': {
    skin: 'deep', jaw: 'long', nose: 'broad', hair: WHITE, old: true, lidded: true, beard: 'goatee', moustache: true,
    body: drape(OCHRE, ['#4c2c18', '#7c5434']),
    hat: under(kofia(['#b8a888', '#e8dcc0', '#fffaf0'], '#8c2838')),
    item: B => staff(B, 76, DEEP),
    moods: { 'Bantu speakers': 'happy' }
  },
  'Kinsman': {
    skin: 'deep', jaw: 'round', nose: 'straight', hair: BLACK, moustache: true,
    body: B => { tunic(B, ['#a0805c', '#c8a878', '#e8cc9c']); beadStrings(B); },
    hat: (H, h) => { neat(H, h); H.L('#b8312a', [[25, 28], [44, 22], [67, 28]], 4); },
    item: hoe(DEEP),
    moods: {}
  },
  'Diviner': {
    skin: 'deep', jaw: 'gaunt', nose: 'hooked', hair: SALT, female: true, old: true,
    body: B => { wrapRobe(WHITEY)(B); beads(B, ['#b8312a', '#f4ead0'], 2.8, 18); },
    hat: under(wrap(WHITEY, '#b8312a', [46, 2])),
    item: B => { B.L(WOOD[1], [[76, 92], [74, 70]], 4); B.O('#a8702c', 73, 66, 8, 9); B.L('#f4ead0', [[66, 66], [80, 66]], 2); hand(B, 75, 83, DEEP); }, earring: GOLD,
    moods: { 'Many peoples': 'happy' }
  },
  'Basket Weaver': {
    skin: 'brown', jaw: 'round', nose: 'small', hair: BLACK, female: true,
    body: wrapRobe(['#54642c', '#748a3c', '#94ac58']),
    hat: under(wrap(['#a84c14', '#e8802e', '#f8ac54'], '#1c4c44', [34, 8])),
    back: fall, item: twBasket,
    moods: { 'Not every': 'happy' }
  },
  'Old Hunter': {
    skin: 'deep', jaw: 'narrow', nose: 'broad', hair: WHITE, old: true, stubble: true, thick: true,
    body: B => { tunic(B, ['#806848', '#a8906a', '#c8b08c']); B.L(LEATHER[1], [[20, 68], [66, 92]], 5); beads(B, ['#f4ead0'], 2, 10); },
    hat: under(softCap(['#5c4420', '#8a6a3a', '#ac8c58'])),
    item: bow,
    moods: { 'In the forest': 'worried' }
  },
  'Young Woman': {
    skin: 'deep', jaw: 'narrow', nose: 'small', hair: BLACK, female: true, child: true, earring: GOLD, eyeW: 11,
    body: wrapRobe(['#8c2c54', '#c8587c', '#e888a4']),
    hat: (H, h) => { coils(H, h); H.L('#f4d03f', [[25, 27], [44, 20], [66, 27]], 3); H.O(h[1], 46, 9, 9, 7); },
    brow: '#160c1c',
    moods: { 'A trader told': 'happy' }
  },
  'Smith\'s Apprentice': {
    skin: 'deep', jaw: 'square', nose: 'broad', hair: BLACK,
    body: B => { tunic(B, ['#2c201c', '#4a3a30', '#6c5a4c']); apronFolk(B, '#7c5434'); },
    hat: under(softCap(['#241c1c', '#3a3030', '#584c48'])),
    item: hammerI,
    moods: { 'Iron tools': 'happy' }
  },
  'Mosque Keeper': {
    skin: 'brown', jaw: 'long', nose: 'long', hair: WHITE, old: true, beard: 'jaw', moustache: true,
    body: gown(WHITEY, '#2f7a5a'),
    hat: under(turban(WHITEY, '#2f7a5a')),
    item: lift(6, B => book(B, ['#1c4c34', '#2f7a5a'], 58, 80)),
    moods: { 'Merchants': 'happy' }
  },
  'Palace Steward': {
    skin: 'brown', jaw: 'soft', nose: 'hooked', hair: BLACK, beard: 'jaw', moustache: true,
    body: B => { gown(WHITEY, GOLD)(B); B.L(GOLD, [[18, 86], [46, 91], [72, 84]], 4); },
    hat: under(kofia(['#b8a888', '#e8dcc0', '#fffaf0'], '#801c24')),
    item: B => scroll(B, 58, 70),
    moods: { 'Kilwa is one of': 'happy' }
  },
  'Ivory Merchant': {
    skin: 'brown', jaw: 'round', nose: 'broad', hair: BLACK, moustache: 'big',
    body: gown(['#a8945c', '#d8c8a0', '#f4e8c8'], '#801c24'),
    hat: under(kofia(WHITEY, '#1c4c84')),
    item: tusk,
    moods: { 'Sailors use the': 'happy' }
  },
  'Lady of the House': {
    skin: 'brown', jaw: 'narrow', nose: 'straight', hair: BLACK, female: true, earring: GOLD,
    body: B => { gown(['#54245c', '#7a3f8a', '#9c60ac'], GOLD)(B); goldCollar(B); },
    hat: under(wrap(['#1c7048', '#2fa66a', '#50c888'], '#f4f1e8', [52, 1])),
    back: fall,
    moods: { 'Porcelain set': 'happy' }
  },
  'Boat Builder': {
    skin: 'deep', jaw: 'wide', nose: 'broad', hair: BLACK, beard: 'jaw', thick: true,
    body: B => { tunic(B, ['#a0805c', '#c8a878', '#e8cc9c']); B.L(LEATHER[1], [[14, 72], [44, 92]], 6); },
    hat: (H, h) => { neat(H, h); H.L('#d6432e', [[25, 28], [44, 22], [67, 28]], 5); H.L('#d6432e', [[66, 28], [75, 38]], 3, 1); },
    item: planks,
    moods: { 'Beyond the': 'happy' }
  },
  'Net Mender': {
    skin: 'deep', jaw: 'long', nose: 'small', hair: BLACK, stubble: true,
    body: B => tunic(B, ['#28486c', '#3f6fa8', '#6090c8']),
    hat: (H, h) => { short(H, h); H.L('#f1ece0', [[25, 27], [44, 20], [66, 27]], 6); },
    item: B => { for (let i = 0; i < 5; i++) { B.L('#c9b48a', [[56 + i * 6, 74], [66 + i * 6, 92]], 1.5); B.L('#c9b48a', [[86 - i * 6, 74], [76 - i * 6, 92]], 1.5); } B.L('#8c6c44', [[56, 75], [86, 73]], 3); },
    moods: { 'We speak a': 'happy' }
  },
  'Dock Worker': {
    skin: 'deep', jaw: 'square', nose: 'straight', hair: BLACK, moustache: true, stubble: true, lidded: true,
    body: B => tunic(B, ['#54483a', '#7a6a52', '#9c8a70']),
    hat: (H, h) => coils(H, h),
    item: twRope,
    moods: { 'Gold, iron and': 'happy' }
  },
  'Keeper of the Court': {
    skin: 'deep', jaw: 'wide', nose: 'hooked', hair: WHITE, old: true, beard: 'full',
    body: B => { drape(['#5c3820', '#8a5a36', '#ac7c54'], ['#801c24', '#b8312a'])(B); goldCollar(B); },
    hat: under(kofia(['#b8a888', '#e8dcc0', '#fffaf0'], '#4c1420')),
    item: B => staffT(B, (b, x, y) => { b.O('#8a8a94', x, y, 5, 6); b.O('#c0c0cc', x - 1, y - 2, 2); }),
    moods: { 'Zimbabwe means': 'happy' }
  },
  'Wall Builder': {
    skin: 'deep', jaw: 'square', nose: 'broad', hair: BLACK, beard: 'jaw', moustache: true, thick: true,
    body: B => tunic(B, ['#605440', '#8a7a62', '#ac9c84']),
    hat: (H, h) => { neat(H, h); H.L('#5a4a3a', [[25, 28], [44, 22], [67, 28]], 5); },
    item: B => { for (const [x, y] of [[66, 86], [80, 85], [73, 76]]) { B.O('#6c6874', x, y, 8, 6); B.O('#a8a4b0', x - 1, y - 2, 5, 3); } },
    moods: { 'Stone building': 'happy' }
  },
  'Herder\'s Wife': {
    skin: 'deep', jaw: 'gaunt', nose: 'straight', hair: BLACK, female: true, bald: true,
    body: B => { tunic(B, ['#60442c', '#8a6a4a', '#ac8c68']); beads(B, ['#d6432e', '#f4ead0', '#2f5a7a'], 2.6, 15); },
    item: B => staff(B, 76, DEEP), earring: GOLD,
    moods: { 'So many cattle': 'worried' }
  },
  'Gold Washer': {
    skin: 'deep', jaw: 'round', nose: 'small', hair: BLACK, child: true, eyeW: 11,
    body: B => tunic(B, ['#806848', '#a8906a', '#c8b08c']),
    hat: (H, h) => coils(H, h),
    item: B => { B.B('#5c3c20', [[56, 80], [88, 79], [80, 90], [64, 90]]); for (const [x, y] of [[66, 81], [73, 83], [79, 81]]) B.O(GOLD, x, y, 2.6, 2); hand(B, 60, 85, DEEP); }, brow: '#160c1c',
    moods: { 'Gold from the': 'happy' }
  },
  'Potter': {
    skin: 'brown', jaw: 'soft', nose: 'broad', hair: GREY, female: true, old: true, lidded: true,
    body: B => { wrapRobe(['#5c3820', '#8a5a36', '#ac7c54'])(B); },
    hat: under(wrap(['#1c2c5c', '#2f4a8a', '#4c6cac'], '#e8dcc0', [58, 4])),
    item: twPot,
    moods: { 'Far north and': 'happy' }
  },
  'Traveling Trader': {
    skin: 'brown', jaw: 'narrow', nose: 'long', hair: BLACK, beard: 'goatee', moustache: true,
    body: B => { gown(['#a8885c', '#c9b48a', '#e8d8b0'], '#3f6fa8')(B); B.L(LEATHER[1], [[68, 68], [30, 92]], 5); },
    hat: under(flatTurban(['#28486c', '#3f6fa8', '#6090c8'], '#f1ece0')),
    item: purseFolk,
    moods: { 'In Benin, near': 'happy' }
  }
  // ---- end townsfolk
};

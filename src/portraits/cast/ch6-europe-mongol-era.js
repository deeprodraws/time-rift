// Chapter 6's faces (Europe in the Mongol era: London and its guilds, Parliament,
// Godric the peddler, Constantinople in 1204, Moscow under the Tatars, and the
// cathedrals and schools of France). Framing and emotions come from rig.js,
// shared clothes and hair from cast16.js.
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

// ---------------------------------------------------------------- hats and things for medieval Europe
const GREYCLOTH = ['#3c3c44', '#6a6a76', '#9898a8'];
const HEMP = ['#6c5c44', '#a89870', '#d0c298'];
const INDIGO = ['#141c3c', '#243c6c', '#3c5c9c'];
const BLACKISH = ['#0c0814', '#24202c', '#4c4660'];
const SABLE = ['#2c2018', '#4c3a2c', '#7a6048'];
const sweatband = (H, col = '#f1ece0') => { H.L(col, [[26, 25], [36, 20], [52, 19], [66, 24]], 4); H.L(col, [[66, 24], [72, 29], [70, 36]], 3); };
const rough = (H, h, cloth = '#8a7a64') => { neat(H, h); sweatband(H, cloth); };
// a hood drawn up over the head and lying on the shoulders
const hood = (c) => (H, h) => {
  H.cut(24);
  H.B(c[0], [[18, 62], [19, 20], [30, 8], [46, 4], [64, 9], [74, 24], [76, 46], [80, 68], [66, 72], [60, 56], [61, 28], [44, 23], [30, 26], [25, 38], [27, 58]]);
  H.B(c[1], [[32, 9], [46, 5], [62, 10], [71, 22], [58, 16], [42, 13]]);
  H.L(c[2], [[24, 34], [30, 24], [44, 21], [60, 25], [63, 40], [65, 58]], 2);
};
// the chaperon: a hood wound on the head with its long tail hanging
const chaperon = (c, band) => under((H, h) => { turban(c, band)(H, h); tail(H.fit(1.14, 1.5), c); });
// a wide iron hat, the kettle helmet
const kettle = c => hat(H => {
  H.B(c[0], [[8, 29], [22, 21], [46, 17], [70, 21], [84, 29], [66, 31], [46, 27], [26, 31]]);
  H.B(c[1], [[28, 23], [30, 9], [40, 3], [52, 3], [62, 9], [64, 23], [46, 20]]);
  H.B(c[2], [[46, 5], [56, 7], [61, 14], [52, 12]]);
  for (const x of [14, 30, 62, 76]) H.D(c[2], x, 26, 2, 2);
  H.L(c[0], [[29, 22], [46, 19], [64, 22]], 2);
});
// the gold cap of the Moscow princes, banded with sable
const monomakh = hat(H => {
  H.B('#c89c38', [[28, 22], [30, 10], [38, 4], [46, 2], [54, 4], [62, 10], [64, 22], [46, 20]]);
  H.B('#f4d03f', [[46, 5], [56, 7], [61, 14], [52, 12]]);
  H.L('#c8262c', [[46, 4], [46, 12]], 2); H.L('#c8262c', [[42, 8], [50, 8]], 2); H.D('#fffaf0', 45, 0, 2, 3);
  H.B(SABLE[1], [[21, 29], [22, 19], [34, 16], [46, 15], [58, 16], [69, 19], [70, 29], [57, 25], [46, 24], [34, 25]]);
  for (const [x, y] of [[26, 21], [36, 18], [47, 17], [57, 18], [66, 21]]) H.L(SABLE[2], [[x, y], [x + 2, y + 4]], 2, 1);
  H.O('#c8262c', 46, 21, 2.4); H.O('#48b8b0', 36, 22, 1.8); H.O('#48b8b0', 57, 22, 1.8);
});
// the monk's fringe of hair round a bare crown
const fringeHair = (H, h) => {
  H.B(h[1], [[25, 34], [27, 27], [34, 28], [30, 33], [28, 37]]);
  H.B(h[1], [[58, 24], [67, 27], [68, 44], [62, 42], [62, 32]]);
  H.L(h[1], [[29, 27], [40, 22], [52, 22], [62, 27]], 4);
};
// a Dominican or Benedictine habit with its white tunic or scapular
const scapular = (t, white = '#f1ece0') => B => { habit(t)(B); B.P(white, [[36, 66], [54, 66], [56, 92], [34, 92]]); B.L('#c8b8a8', [[45, 70], [45, 92]]); };
const quill = B => { B.L('#f1ece0', [[24, 90], [34, 62]], 4, 1); B.L('#c8b8a8', [[26, 88], [34, 66]]); B.L('#2a1224', [[34, 62], [36, 58]], 2); hand(B, 26, 84, LIGHT); };
const shovel = B => { B.L(WOOD[1], [[78, 92], [70, 54]], 5); B.P(IRON[1], [[62, 48], [78, 44], [80, 56], [66, 60]]); hand(B, 75, 80, LIGHT); };
const goblet = B => { B.O(BRASS[1], 72, 72, 8, 5); B.L(BRASS[1], [[72, 76], [72, 86]], 4); B.L(BRASS[1], [[66, 88], [78, 88]], 4); B.O('#8c1c1c', 72, 71, 6, 3); hand(B, 72, 82, LIGHT); };
const clock = B => { B.O(BRASS[0], 72, 78, 15); B.O(BRASS[1], 72, 78, 13); B.O('#f1ece0', 72, 78, 10); for (let i = 0; i < 12; i++) B.D('#2a1224', 72 + Math.cos(i / 12 * 6.28) * 8, 78 + Math.sin(i / 12 * 6.28) * 8, 1, 1); B.L('#2a1224', [[72, 78], [72, 70]], 2); B.L('#2a1224', [[72, 78], [78, 80]], 2); hand(B, 60, 90, LIGHT); };
const glassesTray = B => { B.B(WOOD[0], [[54, 82], [88, 80], [84, 90], [58, 91]]); for (const x of [62, 76]) { B.O('#a8d8e8', x, 77, 4); B.O('#a8d8e8', x + 7, 77, 4); B.L(BRASS[1], [[x + 3, 77], [x + 4, 77]]); } hand(B, 58, 90, LIGHT); };
const sword = B => { B.L(STEEL[0], [[80, 72], [84, 36]], 6, 3); B.L(STEEL[2], [[80, 70], [83, 40]], 2, 1); B.L(BRASS[1], [[72, 72], [88, 74]], 5); B.L(LEATHER[1], [[80, 75], [79, 88]], 5); hand(B, 79, 82, LIGHT); };
const fursack = B => { for (const [c, d] of [['#5c3c28', 0], ['#9c9aa8', 8], ['#8c4c24', 16]]) { B.B(c, [[58 + d, 66], [64 + d, 62], [70 + d, 72], [70 + d, 90], [66 + d, 86], [64 + d, 94], [60 + d, 88], [58 + d, 76]]); } B.L(WOOD[0], [[57, 76], [86, 74]], 3); hand(B, 62, 84, LIGHT); };
const staff2 = (B, top) => { B.L(WOOD[1], [[12, 94], [18, 44]], 4); B.L(WOOD[2], [[13, 90], [17, 48]]); if (top) top(B); hand(B, 15, 76, LIGHT); };
const palette = B => { B.B(WOOD[2], [[54, 74], [70, 68], [84, 74], [80, 88], [64, 92], [56, 86]]); for (const [x, y, c] of [[62, 76, '#c8262c'], [70, 74, '#2c58a8'], [77, 78, '#f4d03f'], [66, 84, '#2f7d6d']]) B.O(c, x, y, 2.6); B.L(WOOD[0], [[82, 90], [88, 60]], 3); B.L('#c8262c', [[88, 60], [89, 55]], 4, 1); hand(B, 62, 88, LIGHT); };
const trowel = B => { B.L(WOOD[1], [[76, 90], [74, 66]], 5); B.P(IRON[1], [[67, 68], [74, 46], [81, 68]]); hand(B, 75, 80, LIGHT); };
const lightHatBook = lift(5, B => book(B, ['#3c2418', '#8c5c24'], 58, 69));

// ---------------------------------------------------------------- the cast
// ---- townsfolk items
const twBasket = B => { B.B(WOOD[1], [[56, 78], [88, 76], [83, 92], [61, 92]]); B.L(WOOD[2], [[57, 79], [87, 77]], 4); for (const x of [63, 70, 77]) B.L(WOOD[0], [[x, 82], [x + 1, 91]], 2); };
const twPot = B => { B.B('#8c4428', [[64, 68], [76, 68], [75, 73], [84, 80], [79, 92], [61, 92], [56, 80], [65, 73]]); B.L('#c87448', [[63, 68], [77, 68]], 3); B.L('#e8b080', [[61, 81], [80, 80]], 2); };
const twRope = B => { for (const [r, c] of [[11, '#8c6c44'], [7, '#c8a870'], [3, '#8c6c44']]) { const q = []; for (let i = 0; i <= 12; i++) q.push([72 + Math.cos(i / 12 * 6.3) * r, 80 + Math.sin(i / 12 * 6.3) * r * 0.8]); B.L(c, q, 3); } };
const twCloth = B => { B.B('#b8312a', [[54, 80], [86, 75], [90, 92], [58, 92]]); B.L('#f4d03f', [[56, 83], [87, 79]], 3); B.L('#f1ece0', [[58, 89], [89, 86]], 2); };
const apronFolk = (B, col) => B.P(col, [[28, 78], [62, 78], [66, 92], [24, 92]]);
const furredTrim = t => B => { tunic(B, t); B.L(FUR[1], [[32, 66], [45, 80], [60, 66]], 7); B.L(FUR[2], [[34, 67], [45, 78], [58, 67]], 2); };
const brimFolk = c => hat(H => {
  H.B(c[1], [[27, 25], [29, 12], [39, 6], [52, 6], [62, 12], [64, 25]]);
  H.B(c[0], [[12, 27], [26, 20], [46, 18], [66, 20], [80, 27], [64, 28], [45, 25], [26, 29]]);
  H.L(c[2], [[18, 25], [30, 21], [50, 20], [72, 24]], 2);
});
const wimpleFolk = col => hat(H => {
  H.B(col, [[21, 58], [20, 22], [30, 10], [46, 6], [62, 10], [72, 24], [74, 62], [66, 70], [60, 58], [62, 30], [46, 23], [30, 27], [26, 40], [30, 58]]);
  H.B(col, [[30, 60], [44, 66], [60, 56], [68, 68], [46, 76], [26, 68]]);
  H.L('#fffaf0', [[28, 16], [46, 10], [62, 14], [69, 26]], 2);
  H.L('#6c5c70', [[27, 38], [31, 25], [46, 22], [61, 29], [63, 46]], 1);
});
const furCapFolk = c => hat(H => {
  H.B(c[1], [[27, 23], [28, 11], [37, 4], [52, 4], [62, 11], [64, 23]]);
  H.B(c[2], [[44, 6], [54, 7], [59, 14], [48, 13]]);
  H.B(FUR[1], [[21, 28], [22, 19], [34, 16], [46, 15], [60, 17], [70, 21], [70, 30], [58, 25], [44, 23], [30, 25]]);
  H.L(FUR[2], [[26, 21], [46, 18], [66, 22]], 2);
});
const purseFolk = B => { B.B('#7c5434', [[62, 76], [69, 70], [76, 70], [83, 77], [81, 92], [64, 92]]); B.L('#382014', [[64, 76], [80, 76]], 3); B.O('#ffd25a', 72, 85, 3.4); };
const strawHat = (c, cord = '#8c2838') => hat(H => {
  H.B(c[1], [[8, 30], [26, 18], [35, 8], [46, 3], [57, 8], [66, 18], [84, 30], [66, 31], [46, 27], [26, 31]]);
  H.B(c[2], [[44, 6], [56, 9], [66, 17], [54, 14]]);
  for (let x = 14; x < 80; x += 10) H.L(c[0], [[x, 29], [46 + (x - 46) * 0.3, 9]]);
  H.L(cord, [[26, 29], [24, 40]], 2); H.L(cord, [[66, 29], [68, 40]], 2);
});
const sackb = (B, c) => { B.B(c[0], [[56, 70], [66, 64], [78, 68], [86, 82], [82, 94], [60, 94], [54, 82]]); B.B(c[1], [[60, 74], [68, 68], [78, 72], [80, 84], [74, 90], [62, 88]]); B.L(c[0], [[62, 66], [76, 66]], 3); B.D('#2c2420', 68, 78, 2, 3); };
const twTray = (B, cols) => { B.B(BRASS[1], [[54, 82], [88, 80], [84, 90], [58, 91]]); B.L(BRASS[2], [[56, 82], [86, 80]], 2); cols.forEach((c, i) => B.O(c, 63 + i * 9, 80, 4.5, 3.5)); };
const twSpade = B => { B.L(WOOD[1], [[74, 94], [74, 64]], 4); B.P(STEEL[1], [[68, 66], [68, 56], [74, 50], [80, 56], [80, 66]]); B.L(STEEL[2], [[71, 63], [71, 57]], 2); };
const twSheaf = B => { for (let i = -3; i <= 3; i++) { B.L('#a87c28', [[73, 92], [73 + i * 4, 66 + Math.abs(i)]], 2); B.O('#f4d468', 73 + i * 4, 64 + Math.abs(i), 2.2, 4.5); } B.L('#8c5c24', [[67, 82], [79, 82]], 4); };

export default {
  // ------------------------------------------------------------ London
  "Warden of the Clothiers' Guild": {
    skin: 'light', jaw: 'wide', nose: 'broad', hair: GREY, beard: 'jaw', old: true, thick: true,
    body: B => { gown(['#241c28', '#463a64', '#6a5c8c'], '#f4d03f')(B); B.L(GOLD, [[24, 70], [34, 84], [46, 88], [58, 84], [68, 70]], 4); },
    hat: chaperon(['#14283c', '#285078', '#4c80b0'], '#f4d03f'),
    moods: { 'Welcome to London': 'happy', 'Four bales, four': 'happy', 'Here, this fell': 'surprised' }
  },
  "Ship's Mate": {
    skin: 'rosy', jaw: 'square', nose: 'broad', hair: GINGER, beard: 'jaw', stubble: true, thick: true,
    body: B => { plain(['#1c3c50', '#2c6470', '#48908c'], '#f1ece0')(B); B.L('#c8262c', [[20, 84], [46, 90], [74, 82]], 6); },
    hat: under(roundCap(['#3c5424', '#6a8a3a', '#8cac54'], '#f1ece0')),
    moods: { 'The bales for': 'angry', 'Wool from the': 'happy' }
  },
  'Clothier': {
    skin: 'light', jaw: 'round', nose: 'small', hair: BROWN, moustache: true,
    body: B => { gown(['#3c5424', '#6a8a3a', '#8cac54'], '#f1ece0')(B); B.P('#e8dcc0', [[28, 78], [62, 78], [66, 92], [24, 92]]); },
    hat: chaperon(['#6c1018', '#b8312a', '#d85040'], '#e8dcc0'),
    moods: { 'The greedy one': 'angry', 'Fewer of us': 'happy' }
  },
  'Apprentice': {
    skin: 'rosy', jaw: 'round', nose: 'small', hair: FAIR, child: true, eyeW: 11,
    body: B => { plain(['#8a7a6a', '#c8b8a0', '#e8dcc8'])(B); B.P('#8c6c44', [[28, 78], [62, 78], [66, 92], [24, 92]]); },
    hat: (H, h) => { shaggy(H, h); },
    moods: { 'It also makes': 'sad' }
  },
  "King's Officer": {
    skin: 'light', jaw: 'narrow', nose: 'long', hair: BLACK, beard: 'goatee', moustache: true, lidded: true,
    body: B => { gown(['#4c1420', '#7a1f2b', '#a84050'], '#f4d03f')(B); B.L(GOLD, [[20, 86], [46, 91], [72, 84]], 4); },
    hat: under(foldCap(['#241c34', '#463a64', '#6a5c8c'])),
    item: lift(4, B => { B.P(PAPER[1], [[58, 70], [84, 66], [86, 90], [60, 92]]); for (const y of [75, 80, 85]) B.L('#2a1224', [[62, y + 1], [80, y - 1]]); B.O('#c8262c', 80, 88, 3); hand(B, 62, 88, LIGHT); }),
    moods: { 'The king needs': 'angry', 'Lords and Commons': 'happy', 'This will pay': 'worried' }
  },
  'Lord in Parliament': {
    skin: 'rosy', jaw: 'long', nose: 'hooked', hair: GREY, beard: 'long', old: true, thick: true,
    body: B => { gown(MAROON, '#f4d03f')(B); shawl(B, ['#8c8498', '#f1ece0', '#fffaf0']); B.L('#fffaf0', [[16, 80], [28, 74]], 4); },
    hat: under(roundCap(['#4c1420', '#7a1f2b', '#a84050'], '#f1ece0', '#2a1224')),
    moods: { 'In 1215': 'angry', 'Well answered': 'happy', 'Wrong. Study': 'angry' }
  },
  'Member of the Commons': {
    skin: 'light', jaw: 'round', nose: 'broad', hair: BROWN, beard: 'jaw',
    body: gown(['#243c3c', '#3a6464', '#5c9490'], '#e8dcc0'),
    hat: under(feltCap(BLUE, [BLUE[0], '#e8dcc0'])),
    moods: { 'Sensible answers': 'happy', 'Hmm.': 'angry', 'Nobody asks': 'sad' }
  },
  'Clockmaker': {
    skin: 'rosy', jaw: 'narrow', nose: 'long', hair: SALT, moustache: true, lidded: true, old: true,
    body: B => { plain(['#5c4c40', '#8a7a6a', '#ac9c88'])(B); B.P('#8c6c44', [[28, 78], [62, 78], [66, 92], [24, 92]]); },
    hat: under(roundCap(LINEN, '#c8b8a8', '#8c6c8c')),
    item: lift(2, clock),
    moods: { 'A mechanical clock': 'happy', 'It keeps perfect': 'happy', 'Tick, tock': 'happy' }
  },
  'Eyeglass Seller': {
    skin: 'light', jaw: 'round', nose: 'small', hair: GINGER, glasses: '#c8a040', eyeW: 11,
    body: B => { gown(['#243c5c', '#3c6490', '#6090c0'], '#f1ece0')(B); },
    hat: under(roundCap(['#6c4c10', '#a8803c', '#d8b060'], '#f1ece0')),
    item: lift(8, glassesTray),
    moods: { 'Eyeglasses!': 'happy', 'Sharp eyes!': 'happy', 'Blurry.': 'sad', 'Two lenses': 'happy' }
  },
  'London Merchant': {
    skin: 'rosy', jaw: 'wide', nose: 'broad', hair: BROWN, beard: 'full', moustache: 'big', thick: true,
    body: B => { gown(PLUM, '#f4d03f')(B); shawl(B, ['#8a6a4a', '#c0a070', '#e8dcc0']); B.L(GOLD, [[24, 70], [34, 84], [46, 88], [58, 84], [68, 70]], 3); },
    hat: under(foldCap(['#1c4c34', '#2f7d5a', '#58b890'])),
    moods: { 'Invest, wait': 'happy' }
  },
  'Banker': {
    skin: 'light', jaw: 'gaunt', nose: 'hooked', hair: SALT, beard: 'goatee', lidded: true, old: true,
    body: B => { gown(['#14101a', '#2c2434', '#4c4660'], '#c8b8a8')(B); },
    hat: under(roundCap(['#14101a', '#2c2434', '#4c4660'], '#8c6c8c')),
    item: lift(8, B => { B.B('#8c5c24', [[62, 76], [72, 70], [82, 76], [86, 90], [76, 95], [62, 91]]); B.L('#f4d03f', [[66, 73], [78, 73]], 3); for (const [x, y] of [[70, 84], [77, 81]]) { B.O(BRASS[1], x, y, 4, 3); B.D(BRASS[2], x - 1, y - 2, 2, 1); } hand(B, 62, 90, LIGHT); }),
    moods: { 'The Church used': 'worried' }
  },
  'Ale Wife': {
    skin: 'rosy', jaw: 'round', nose: 'broad', hair: GINGER, female: true, eyeW: 11,
    body: B => { gown(['#6c4c10', '#a8803c', '#d8b060'], '#f1ece0')(B); B.P('#f1ece0', [[26, 80], [64, 80], [68, 92], [22, 92]]); },
    hat: under(wrap(['#c8c0b4', '#f1ece0', '#fffaf0'], '#8c6c8c', [48, 3])),
    item: lift(4, goblet),
    moods: { 'Women run plenty': 'happy', "But the men's": 'angry' }
  },
  'Runaway Serf': {
    skin: 'rosy', jaw: 'gaunt', nose: 'long', hair: BROWN, stubble: true, lidded: true,
    body: plain(['#4c4438', '#7c7060', '#a89c84'], '#c8b8a8'),
    hat: hood(['#4c4438', '#7c7060', '#a89c84']),
    moods: { 'Shh.': 'worried', 'Two hundred days': 'worried' }
  },
  'Sailor': {
    skin: 'tan', jaw: 'square', nose: 'broad', hair: BLACK, beard: 'jaw', stubble: true, thick: true,
    body: B => { plain(['#14283c', '#285078', '#4c80b0'], '#f1ece0')(B); B.L('#f1ece0', [[20, 76], [70, 90]], 3); B.L('#f1ece0', [[20, 84], [70, 96]], 3); },
    hat: under(roundCap(['#6c1018', '#b8312a', '#d85040'], '#f1ece0')),
    item: lift(8, B => { B.O(BRASS[0], 72, 82, 12); B.O(BRASS[1], 72, 82, 10); B.O('#f1ece0', 72, 82, 8); B.L('#c8262c', [[72, 82], [72, 75]], 3, 1); B.L('#2a1224', [[72, 82], [72, 89]], 2, 1); hand(B, 62, 90, LIGHT); }),
    moods: { 'See this needle': 'happy', 'With it the': 'happy', 'In a storm': 'worried' }
  },
  'Geoffrey Chaucer': {
    skin: 'light', jaw: 'round', nose: 'broad', hair: GREY, beard: 'wisp', moustache: true, lidded: true, iris: '#2c5080',
    body: B => { gown(['#1c2c1c', '#2c4c34', '#4c7c54'], '#f4d03f')(B); B.P('#e8dcc0', [[60, 76], [72, 74], [74, 84], [62, 86]]); },
    hat: chaperon(['#14101a', '#2c2434', '#4c4660'], null),
    item: lightHatBook,
    moods: { 'I write stories': 'happy', 'Some are pious': 'happy', 'A tale for': 'happy', 'A fine tale': 'happy', 'Write in the': 'happy' }
  },
  'John Wycliffe': {
    skin: 'light', jaw: 'gaunt', nose: 'long', hair: WHITE, beard: 'long', old: true, thick: true, lidded: true,
    body: scapular(['#2c2c34', '#4a4a58', '#6c6c80'], '#d8d0c0'),
    hat: under(roundCap(BLACKISH, '#8c8498')),
    item: lift(5, B => book(B, ['#1c4c3c', '#2c8058'], 58, 69)),
    moods: { 'The clergy have': 'angry' }
  },
  'Gravedigger': {
    skin: 'light', jaw: 'long', nose: 'broad', hair: BLACK, stubble: true, lidded: true,
    body: plain(['#241c28', '#3a3238', '#5a5258'], '#8a7a6a'),
    hat: hood(['#241c28', '#3a3238', '#5a5258']),
    item: shovel,
    moods: { 'The plague came': 'sad', 'We dig pits': 'sad', 'Some blame': 'worried' }
  },
  'Fleeing Mother': {
    skin: 'rosy', jaw: 'soft', nose: 'small', hair: BROWN, female: true, eyeW: 11,
    body: B => { gown(['#5c3c1c', '#9c6c34', '#c8a064'], '#f1ece0')(B); },
    hat: under(wrap(['#c8c0b4', '#f1ece0', '#fffaf0'], '#8c6c44', [40, 3])),
    moods: { 'We are leaving': 'worried', 'Some say pray': 'sad', 'Come with us': 'worried' }
  },
  'Weaver': {
    skin: 'light', jaw: 'narrow', nose: 'long', hair: BLACK, stubble: true, thick: true,
    body: B => { plain(['#3c4c54', '#6a7e84', '#98aeb4'], '#e8dcc0')(B); B.L('#c8262c', [[22, 84], [46, 90], [72, 82]], 4); },
    hat: under(roundCap(LINEN, '#c8b8a8', '#8c6c8c')),
    moods: { 'Half the weavers': 'sad', 'So I want': 'angry', 'Pay me fairly': 'angry' }
  },
  'Rebel of 1381': {
    skin: 'rosy', jaw: 'wide', nose: 'broad', hair: BROWN, stubble: true, thick: true,
    body: plain(['#4c4438', '#7c7060', '#a89c84']),
    hat: hood(['#6c1018', '#b8312a', '#d85040']),
    item: lift(2, B => { B.L(WOOD[1], [[80, 94], [78, 44]], 4); for (const x of [72, 78, 84]) B.L(IRON[1], [[x, 54], [x, 38]], 2); B.L(IRON[1], [[72, 54], [84, 54]], 3); hand(B, 79, 78, LIGHT); }),
    moods: { 'It is 1381': 'angry', 'So why should': 'angry', 'They will crush': 'sad' }
  },
  'Landlord': {
    skin: 'rosy', jaw: 'square', nose: 'hooked', hair: GREY, beard: 'jaw', thick: true,
    body: B => { gown(['#1c3c50', '#2c6470', '#48908c'], '#f4d03f')(B); shawl(B, SABLE); },
    hat: chaperon(['#6c4c10', '#a8803c', '#d8b060'], '#f4d03f'),
    moods: { 'My peasants owe': 'angry', 'You have heard': 'worried', 'Done.': 'happy', 'They will never': 'angry', 'Money rent.': 'sad' }
  },
  'Peasant': {
    skin: 'light', jaw: 'soft', nose: 'broad', hair: BROWN, stubble: true,
    body: plain(['#6c5c44', '#a89870', '#d0c298']),
    hat: under(brimHat),
    moods: { 'A money rent': 'happy', 'Work for the lord': 'angry', 'I asked.': 'sad' }
  },
  'Engaged Couple': {
    skin: 'rosy', jaw: 'soft', nose: 'small', hair: FAIR, female: true, eyeW: 11,
    body: B => { gown(['#243c5c', '#3c6490', '#6090c0'], '#f1ece0')(B); beads(B, ['#f1ece0'], 2, 8); },
    hat: under(wrap(['#c8c0b4', '#f1ece0', '#fffaf0'], '#3f6fa8', [56, 3])),
    moods: { 'We are marrying': 'happy', 'Our parents will': 'happy' }
  },
  'Godric the Peddler': {
    skin: 'rosy', jaw: 'round', nose: 'small', hair: FAIR, eyeW: 11, iris: '#2c5080',
    body: B => { plain(['#6c4c10', '#a8803c', '#d8b060'], '#f1ece0')(B); B.L(LEATHER[1], [[68, 66], [30, 92]], 5); },
    hat: under(feltCap(GREEN, [GREEN[0], '#e8dcc0'])),
    moods: { 'Hello, stranger': 'happy', 'I buy cheap': 'happy', 'Three loads!': 'happy', 'And yet.': 'worried', 'My merchant friends': 'sad', 'They laughed': 'sad', 'Thank you.': 'happy', 'I want to give': 'worried', 'He said yes!': 'happy' }
  },
  "Godric's Father": {
    skin: 'light', jaw: 'gaunt', nose: 'long', hair: SALT, stubble: true, old: true, lidded: true,
    body: plain(['#5c4c40', '#8a7a6a', '#ac9c88']),
    hat: under(roundCap(HEMP, '#8c6c44', '#c8b8a8')),
    moods: { 'Godric wants to': 'surprised', 'Tell him he': 'happy', 'A peddler': 'happy' }
  },
  'Feasting Merchant': {
    skin: 'rosy', jaw: 'wide', nose: 'broad', hair: BROWN, beard: 'full', moustache: 'big', thick: true,
    body: B => { gown(['#7c1c20', '#b8312a', '#d85040'], '#f4d03f')(B); B.L(GOLD, [[24, 70], [34, 84], [46, 88], [58, 84], [68, 70]], 4); },
    hat: under(foldCap(['#7c4418', '#c87824', '#e8a838'])),
    item: lift(4, goblet),
    moods: { 'Godric wants us': 'happy', 'Leave us': 'angry' }
  },
  'Crooked Merchant': {
    skin: 'light', jaw: 'narrow', nose: 'hooked', hair: BLACK, moustache: true, beard: 'wisp', lidded: true,
    body: gown(['#1c3c50', '#2c6470', '#48908c'], '#c8b8a8'),
    hat: under(roundCap(BLACKISH, '#8c6c8c')),
    moods: { 'Stealing?': 'happy', 'Go away.': 'angry' }
  },
  'Reginald of Durham': {
    skin: 'light', jaw: 'long', nose: 'straight', hair: GREY, bald: true, lidded: true,
    body: habit(['#14101a', '#2c2434', '#4c4660']),
    hat: fringeHair,
    item: lightHatBook,
    moods: { 'I am a clergyman': 'happy', 'He is a merchant': 'happy', 'Well done.': 'happy', 'Not quite.': 'worried', 'Can a man': 'worried' }
  },
  'Poor Widow': {
    skin: 'rosy', jaw: 'round', nose: 'small', hair: GREY, female: true, old: true,
    body: B => { plain(['#3c3c44', '#5a5a66', '#7a7a88'], '#c8b8a8')(B); B.P('#8c6c44', [[20, 78], [29, 76], [31, 86], [22, 88]]); },
    hat: under(wrap(['#3c3c44', '#6a6a76', '#9898a8'], '#8c8498', [44, 3])),
    moods: { 'Bless you,': 'happy' }
  },
  'Beggar': {
    skin: 'light', jaw: 'gaunt', nose: 'hooked', hair: BROWN, stubble: true, lidded: true,
    body: B => { plain(['#4c4438', '#6a5a4a', '#8c7c68'])(B); B.P('#8c6c44', [[20, 78], [29, 76], [31, 86], [22, 88]]); B.P('#3c5c54', [[60, 82], [70, 80], [72, 90], [62, 92]]); },
    hat: hood(['#4c4438', '#6a5a4a', '#8c7c68']),
    moods: { 'Alms for the poor': 'sad' }
  },
  'Old Laborer': {
    skin: 'tan', jaw: 'wide', nose: 'broad', hair: WHITE, old: true, stubble: true,
    body: plain(['#6c5c24', '#a8903c', '#d0bc68']),
    hat: under(brimHat),
    moods: { 'A merchant giving': 'surprised' }
  },
  'Godric the Hermit': {
    skin: 'light', jaw: 'gaunt', nose: 'long', hair: WHITE, beard: 'long', old: true, lidded: true, brow: '#8a7c88',
    body: B => { habit(['#6c5c44', '#a89870', '#d0c298'])(B); B.L('#6c5c44', [[20, 86], [46, 90], [72, 84]], 4); },
    hat: hood(['#6c5c44', '#a89870', '#d0c298']),
    item: B => staff2(B, b => { b.L(WOOD[1], [[10, 54], [26, 54]], 3); }),
    moods: { 'My goods are': 'happy', 'Take this.': 'happy', 'Peace be': 'happy' }
  },

  // ------------------------------------------------------------ Constantinople in 1204
  'Orthodox Priest': {
    skin: 'light', jaw: 'long', nose: 'long', hair: SALT, beard: 'full', moustache: true, lidded: true,
    body: B => { habit(['#241c28', '#463a64', '#6a5c8c'])(B); B.L(GOLD, [[46, 74], [46, 92]], 3); B.L(GOLD, [[39, 82], [53, 82]], 3); },
    hat: under(hat(H => { H.P('#14101a', [[28, 25], [30, 4], [62, 4], [64, 25]]); H.P('#2c2434', [[50, 5], [60, 5], [62, 20], [52, 20]]); H.L('#48405c', [[28, 22], [46, 19], [64, 22]], 3); })),
    moods: { 'It is 1204': 'angry', 'They tore tiles': 'sad', 'Find all five': 'worried', 'All five!': 'happy', 'This raid': 'sad', 'Christ the Redeemer': 'happy' }
  },
  'Byzantine Official': {
    skin: 'tan', jaw: 'narrow', nose: 'long', hair: BLACK, beard: 'goatee', moustache: true, lidded: true,
    body: B => { gown(['#541844', '#8c2c74', '#b8509c'], '#f4d03f')(B); B.L(GOLD, [[24, 70], [46, 84], [68, 70]], 5); },
    hat: under(tallCap(['#6c4c10', '#c89c38', '#f4d03f'], '#541844', '#f1ece0')),
    moods: { 'Our empire was': 'sad', 'Clever.': 'happy', 'Wrong. Even': 'angry', 'East of us': 'worried' }
  },
  'Crusader': {
    skin: 'rosy', jaw: 'square', nose: 'broad', hair: FAIR, beard: 'jaw', stubble: true,
    body: B => { armour(IRON)(B); B.P('#f1ece0', [[28, 74], [62, 74], [66, 92], [24, 92]]); B.L('#c8262c', [[45, 72], [45, 92]], 5); B.L('#c8262c', [[34, 80], [56, 80]], 5); },
    hat: under(mailHelmet),
    moods: { 'Then the Byzantines': 'angry', 'Religious fervor': 'sad' }
  },
  'Catholic Merchant': {
    skin: 'light', jaw: 'round', nose: 'broad', hair: BROWN, beard: 'full',
    body: B => { gown(['#243c3c', '#3a6464', '#5c9490'], '#e8dcc0')(B); },
    hat: under(foldCap(['#14283c', '#285078', '#4c80b0'])),
    moods: { 'I am a Catholic': 'worried', 'Now the crusaders': 'sad' }
  },
  'Venetian Merchant': {
    skin: 'rosy', jaw: 'long', nose: 'long', hair: BROWN, moustache: true, lidded: true,
    body: B => { gown(['#14283c', '#285078', '#4c80b0'], '#f4d03f')(B); shawl(B, MAROON); },
    hat: under(foldCap(['#801c24', '#b8312a', '#d85040'])),
    moods: { 'My galley sails': 'happy', 'Up the Black Sea': 'happy' }
  },
  'Byzantine Scholar': {
    skin: 'light', jaw: 'narrow', nose: 'straight', hair: SALT, beard: 'long', old: true,
    body: B => { gown(PURPLE, '#f4d03f')(B); },
    hat: under(tallCap(['#241c34', '#463a64', '#6a5c8c'], '#f1ece0', '#c8262c')),
    item: lightHatBook,
    moods: { 'Even as the empire': 'sad', 'Books burn': 'sad' }
  },

  // ------------------------------------------------------------ Moscow under the Tatars
  'Tribute Collector': {
    skin: 'light', jaw: 'wide', nose: 'small', hair: BLACK, moustache: true, stubble: true,
    body: B => { plain(LEATHER, '#c8b8a8')(B); B.L('#8a6a4a', [[14, 80], [30, 66], [40, 70]], 9); B.L('#8a6a4a', [[78, 80], [62, 66], [52, 70]], 9); },
    hat: under(furHat),
    item: lift(2, fursack),
    moods: { 'The Tatars want': 'angry', 'Moscow collects': 'worried', 'That is the tribute': 'happy' }
  },
  'Prince of Moscow': {
    skin: 'rosy', jaw: 'soft', nose: 'straight', hair: BROWN, beard: 'jaw', lidded: true,
    body: B => { gown(['#541844', '#8c2c74', '#b8509c'], '#f4d03f')(B); shawl(B, SABLE); },
    hat: under(monomakh),
    moods: { 'The tribute is paid': 'happy', 'One day, my heirs': 'happy', 'Moscow will lead': 'happy' }
  },
  'Icon Painter': {
    skin: 'light', jaw: 'gaunt', nose: 'straight', hair: BROWN, beard: 'full', moustache: true, iris: '#2c5080',
    body: B => { plain(['#5c3c1c', '#9c6c34', '#c8a064'], '#e8dcc0')(B); B.P('#e8dcc0', [[28, 78], [62, 78], [66, 92], [24, 92]]); B.D('#c8262c', 34, 84, 5, 4); B.D('#2c58a8', 52, 86, 5, 4); },
    hat: (H, h) => rough(H, h, '#c8262c'),
    item: lift(5, B => { B.P(WOOD[0], [[58, 62], [87, 60], [89, 90], [60, 92]]); B.P('#e8b84a', [[61, 65], [85, 63], [86, 87], [63, 89]]); B.O('#fff0a0', 73, 72, 8); B.O('#5c3428', 73, 72, 5, 5.5); B.O('#f2bc90', 73, 73, 3.4, 4.4); hand(B, 60, 83, LIGHT); }),
    moods: { 'Icons, portraits': 'happy', 'A perfect halo': 'happy' }
  },
  'Monk Chronicler': {
    skin: 'light', jaw: 'round', nose: 'small', hair: GREY, bald: true, old: true, lidded: true,
    body: habit(['#14101a', '#2c2434', '#4c4660']),
    hat: fringeHair,
    item: lift(3, quill),
    moods: { 'Between 1237': 'sad', 'In my chronicle': 'angry' }
  },
  'Tatar Official': {
    skin: 'tan', jaw: 'wide', nose: 'broad', hair: BLACK, moustache: 'big', stubble: true, thick: true,
    body: B => { deel(['#6c1018', '#b8312a', '#d85040'], GOLD, '#f4d03f')(B); },
    hat: under(steppeHat(['#241c28', '#463a64', '#6a5c8c'], FUR, '#c8262c')),
    moods: { 'You Russians keep': 'neutral', 'My khan will': 'worried' }
  },
  'Russian Noble': {
    skin: 'rosy', jaw: 'soft', nose: 'straight', hair: FAIR, beard: 'wisp', moustache: true, iris: '#2c5080',
    body: B => { deel(['#14283c', '#285078', '#4c80b0'], '#f4d03f', '#f4d03f')(B); shawl(B, SABLE); },
    hat: under(steppeHat(['#7c1c20', '#b8312a', '#d85040'], SABLE, GOLD)),
    moods: { 'Like my coat?': 'happy', 'Some of us': 'worried' }
  },
  'Central Asian Trader': {
    skin: 'brown', jaw: 'narrow', nose: 'long', hair: BLACK, beard: 'jaw', moustache: true,
    body: B => { gown(['#1c4c44', '#2f7d6d', '#58b8a0'], '#f4d03f')(B); B.L(BRASS[1], [[20, 86], [46, 91], [72, 84]], 5); },
    hat: under(turban(['#a87c28', '#e8b84a', '#fff0a0'], '#1c4c44')),
    moods: { 'Trade in western': 'sad' }
  },
  'Polish Traveller': {
    skin: 'rosy', jaw: 'round', nose: 'broad', hair: GINGER, moustache: 'big', iris: '#3c6c4c',
    body: B => { gown(['#3c5424', '#6a8a3a', '#8cac54'], '#e8dcc0')(B); B.L(LEATHER[1], [[20, 86], [46, 91], [72, 84]], 5); },
    hat: under((H, h) => { feltCap(RED, [RED[0], '#f1ece0'])(H, h); H.L('#fffaf0', [[62, 14], [70, 9], [74, 5]], 3, 1); }),
    moods: { 'Now Poland is': 'happy' }
  },
  'Trapper': {
    skin: 'rosy', jaw: 'wide', nose: 'broad', hair: BROWN, beard: 'full', thick: true,
    body: B => { plain(LEATHER, '#c8b8a8')(B); B.L('#8a6a4a', [[14, 80], [30, 66], [40, 70]], 9); B.L('#8a6a4a', [[78, 80], [62, 66], [52, 70]], 9); },
    hat: under(roundCap(['#4c3a2c', '#8a6a4a', '#c0a070'], '#7a6048', '#c0a070')),
    item: lift(2, fursack),
    moods: { 'The Tatars want': 'angry', 'Tribute. Always': 'angry', 'A fine fur.': 'happy' }
  },

  // ------------------------------------------------------------ France and learning
  'Master Mason': {
    skin: 'light', jaw: 'square', nose: 'broad', hair: GREY, beard: 'jaw', stubble: true, thick: true,
    body: B => { plain(['#5c4c40', '#8a7a6a', '#ac9c88'])(B); B.P('#8c6c44', [[28, 76], [62, 76], [66, 92], [24, 92]]); B.D('#c8c0b4', 30, 82, 8, 4); },
    hat: under(roundCap(LINEN, '#c8b8a8', '#8c6c8c')),
    item: trowel,
    moods: { 'Notre-Dame of Amiens': 'happy', 'The buttress holds': 'happy', 'Eighty cathedrals': 'happy' }
  },
  'Thomas Aquinas': {
    skin: 'rosy', jaw: 'wide', nose: 'broad', hair: BLACK, bald: true, thick: true, lidded: true,
    body: scapular(['#14101a', '#2c2434', '#4c4660']),
    hat: fringeHair,
    item: lightHatBook,
    moods: { 'I am Thomas': 'happy', 'Reason and faith': 'happy', 'Reason has failed': 'worried', 'Some critics': 'happy' }
  },
  'Scholastic Debater': {
    skin: 'light', jaw: 'narrow', nose: 'long', hair: BROWN, beard: 'goatee',
    body: B => { gown(['#243c3c', '#3a6464', '#5c9490'], '#e8dcc0')(B); },
    hat: under(tallCap(['#14283c', '#285078', '#4c80b0'], '#f1ece0', '#c8262c')),
    moods: { 'Scholasticism!': 'happy', 'Out-argue me': 'angry', 'You won.': 'happy', 'Next question': 'worried' }
  },
  'Student': {
    skin: 'rosy', jaw: 'round', nose: 'small', hair: BROWN, child: true, eyeW: 11,
    body: plain(['#3c4c54', '#6a7e84', '#98aeb4']),
    hat: (H, h) => { sleek(H, h); },
    item: lift(2, B => book(B, ['#3c2418', '#8c5c24'], 56, 66)),
    moods: { 'My teacher makes': 'worried', 'I am on page': 'sad' }
  },
  'Christine de Pisan': {
    skin: 'light', jaw: 'soft', nose: 'small', hair: BLACK, female: true, earring: GOLD, lidded: true,
    body: B => { gown(['#14283c', '#285078', '#4c80b0'], '#f1ece0')(B); beads(B, ['#f1ece0'], 2, 8); },
    hat: under(wrap(BLACKISH, '#f1ece0', [38, 3])),
    item: lightHatBook,
    moods: { 'I am an Italian woman': 'happy', 'Courtly love': 'happy' }
  },
  'Royal Official': {
    skin: 'light', jaw: 'round', nose: 'small', hair: BROWN, moustache: true, lidded: true,
    body: B => { gown(['#14283c', '#285078', '#4c80b0'], '#f4d03f')(B); for (const [x, y] of [[34, 80], [46, 84], [58, 80]]) B.O('#f4d03f', x, y, 2.4); },
    hat: under(foldCap(['#141c3c', '#243c6c', '#3c5c9c'])),
    moods: { 'He also hires': 'worried' }
  },
  'Mercenary': {
    skin: 'rosy', jaw: 'square', nose: 'broad', hair: BLACK, stubble: true, thick: true,
    body: B => { armour(['#5c4c40', '#8a7a6a', '#ac9c88'])(B); B.D('#bc7058', 24, 82, 3, 6); },
    hat: under(kettle(IRON)),
    item: sword,
    moods: { 'I fight for': 'happy', 'They say a long': 'happy' }
  },
  'Italian Painter': {
    skin: 'light', jaw: 'long', nose: 'straight', hair: BLACK, beard: 'wisp', moustache: true, lidded: true,
    body: B => { gown(['#a84c14', '#e8802e', '#f8ac54'], '#f1ece0')(B); B.D('#2c58a8', 28, 82, 7, 4); B.D('#c8262c', 58, 86, 6, 4); },
    hat: under(foldCap(['#1c4c34', '#2f7d5a', '#58b890'])),
    item: palette,
    moods: { 'In Italy': 'happy', 'Petrarch reads': 'happy' }
  },
  'Pilgrim': {
    skin: 'rosy', jaw: 'round', nose: 'broad', hair: GREY, old: true, moustache: true,
    body: B => { habit(['#44382c', '#6a5a4a', '#8c7c68'])(B); B.O('#f1ece0', 46, 76, 5, 4); B.L('#c8b8a8', [[41, 76], [51, 76]]); },
    hat: under(brimHat),
    item: B => staff2(B, b => { b.O(BRASS[1], 17, 48, 3); b.O(BRASS[2], 17, 48, 1.4); }),
    moods: { 'I come to pray': 'happy', 'Pilgrimages to': 'happy' }
  },
  // ---- townsfolk
  'Greedy Clothier': {
    skin: 'rosy', jaw: 'round', nose: 'hooked', hair: BLACK, moustache: 'big',
    body: B => { furredTrim(['#38183c', '#5a2a5a', '#7c4a7c'])(B); B.L(GOLD, [[30, 68], [46, 84], [62, 68]], 3); },
    hat: under(roundCap(['#a87c28', '#e8b84a', '#fff0a0'], '#5a2a5a')),
    item: purseFolk,
    moods: {}
  },
  'Crusader Looter': {
    skin: 'light', jaw: 'square', nose: 'broad', hair: GINGER, beard: 'full', thick: true,
    body: B => { armour(['#c0b4a0', '#e8dcc8', '#fffaf0'])(B); B.L(RED[1], [[45, 76], [45, 92]], 5); B.L(RED[1], [[36, 82], [56, 82]], 5); },
    hat: under(kettle(['#585c6c', '#9aa2ae', '#d0d8e4'])),
    item: B => sackb(B, ['#8a6a3a', '#b89058']),
    moods: {}
  },
  'Parliament Clerk': {
    skin: 'light', jaw: 'narrow', nose: 'long', hair: BROWN, moustache: true,
    body: B => { gown(RED, GOLD)(B); },
    hat: under(roundCap(['#10101c', '#1e1a24', '#3c3448'], '#e8b84a')),
    item: B => scroll(B, 58, 70),
    moods: {}
  },
  'Town Delegate': {
    skin: 'tan', jaw: 'square', nose: 'straight', hair: BROWN, beard: 'jaw', moustache: true,
    body: B => tunic(B, ['#3c4c30', '#5a6a4a', '#7c8c68']),
    hat: under(chaperon(['#24341c', '#3a4a3a', '#586858'], '#24341c')),
    item: B => scroll(B, 60, 72, '#3f6fa8'),
    moods: { 'France and': 'happy' }
  },
  'Parish Priest': {
    skin: 'tan', jaw: 'soft', nose: 'straight', hair: BROWN, beard: 'long', moustache: true,
    body: B => { gown(BLACKCLOTH, GOLD)(B); B.L(GOLD, [[46, 78], [46, 92]], 4); B.L(GOLD, [[40, 82], [52, 82]], 3); },
    hat: under(tallCap(['#10101c', '#1e1a24', '#3c3448'], GOLD, '#ffd25a')),
    moods: { 'Christians here': 'happy' }
  },
  'Church Visitor': {
    skin: 'tan', jaw: 'long', nose: 'long', hair: GINGER, beard: 'full', moustache: true, lidded: true,
    body: B => { tunic(B, ['#48402c', '#6a5a40', '#8c7c5c']); B.L('#f1ece0', [[18, 86], [46, 91], [72, 84]], 5); },
    hat: brimFolk(['#3c3020', '#5a4a30', '#7c6844']),
    item: B => staff(B, 76, LIGHT),
    moods: { 'In Bohemia, Jan': 'worried' }
  },
  'Guild Elder': {
    skin: 'light', jaw: 'wide', nose: 'broad', hair: GREY, old: true, moustache: true,
    body: gown(['#1c4c3c', '#2f7a5a', '#48a078'], GOLD),
    hat: under(softCap(['#10101c', '#1e1a24', '#3c3448'])),
    item: B => book(B, ['#4c2c18', '#8a5434'], 58, 72),
    moods: {}
  },
  'Young Mother': {
    skin: 'light', jaw: 'soft', nose: 'small', hair: FAIR, female: true, eyeW: 11,
    body: gown(['#3c3c5c', '#5a5a7a', '#7c7c9c'], '#d8d0c0'),
    hat: under(wimpleFolk('#d8d0c0')),
    moods: { 'I married in my': 'happy' }
  },
  'Old Widow': {
    skin: 'light', jaw: 'gaunt', nose: 'hooked', hair: GREY, female: true, old: true, lidded: true,
    body: gown(BLACKCLOTH, '#8c8894'),
    hat: under(wimpleFolk('#8c8894')),
    moods: { 'When prices or': 'worried' }
  },
  'Dockworker': {
    skin: 'brown', jaw: 'square', nose: 'broad', hair: BLACK, moustache: true, thick: true, stubble: true,
    body: B => { tunic(B, ['#60481c', '#8a6a3a', '#ac8c58']); B.L('#4a3a2a', [[14, 70], [40, 92]], 7); },
    hat: (H, h) => { short(H, h); H.L('#b8312a', [[24, 28], [44, 22], [67, 28]], 5); },
    item: twRope,
    moods: { 'There are more': 'happy' }
  },
  'Cloth Dyer': {
    skin: 'tan', jaw: 'round', nose: 'broad', hair: BROWN, female: true,
    body: B => { tunic(B, ['#2c4884', '#3f6ab8', '#6090d8']); apronFolk(B, '#54245c'); },
    hat: under(wrap(['#2c4884', '#3f6ab8', '#6090d8'], '#e8e0d0', [34, 6])),
    item: B => { for (const [c, x] of [['#b8312a', 64], ['#3f6ab8', 76], ['#f4d03f', 70]]) B.O(c, x, x === 70 ? 76 : 84, 7); },
    moods: {}
  },
  'Spice Seller': {
    skin: 'light', jaw: 'narrow', nose: 'hooked', hair: BLACK, beard: 'goatee', moustache: true,
    body: gown(['#4c1c14', '#8c3420', '#b85438'], '#e8c860'),
    hat: under(flatTurban(['#1c4c3c', '#2f7a5a', '#48a078'], '#e8b84a')),
    item: B => twTray(B, ['#1c1018', '#a8502c', '#e8b84a']),
    moods: { 'Italian ships': 'happy' }
  },
  'Goldsmith\'s Boy': {
    skin: 'light', jaw: 'round', nose: 'small', hair: GINGER, child: true, eyeW: 11,
    body: B => { tunic(B, ['#806848', '#a8906a', '#c8b08c']); apronFolk(B, '#5a4630'); },
    hat: (H, h) => { shaggy(H, h); H.L('#3f6ab8', [[25, 27], [44, 21], [67, 27]], 5); },
    item: B => { B.O(BRASS[0], 72, 80, 9); B.O(BRASS[2], 72, 79, 6); B.O(BRASS[0], 72, 80, 3); hand(B, 72, 89, LIGHT); }, brow: '#160c1c',
    moods: { 'Have you heard': 'happy' }
  },
  'Copyist': {
    skin: 'tan', jaw: 'long', nose: 'long', hair: BROWN, child: true, lidded: true,
    body: gown(PLUM, '#e8dcc0'),
    hat: under(softCap(['#24202c', '#3a3440', '#585064'])),
    item: quill, brow: '#160c1c',
    moods: { 'Contacts with': 'happy' }
  },
  'Farm Woman': {
    skin: 'rosy', jaw: 'wide', nose: 'broad', hair: GINGER, female: true,
    body: B => { tunic(B, ['#54642c', '#748a3c', '#94ac58']); apronFolk(B, '#d8c8a0'); },
    hat: (H, h) => { bun(H, h); H.L('#f1ece0', [[25, 27], [44, 20], [66, 27]], 8); H.L('#f1ece0', [[64, 27], [73, 42]], 4, 2); },
    back: fall, item: twBasket,
    moods: {}
  },
  'Guild Brother': {
    skin: 'rosy', jaw: 'round', nose: 'small', hair: BROWN, beard: 'jaw', moustache: true,
    body: gown(RED, GOLD),
    hat: under(softCap(['#1c4c3c', '#2f7a5a', '#48a078'])),
    item: goblet,
    moods: { 'Merchant guilds': 'happy' }
  },
  'Alewife': {
    skin: 'rosy', jaw: 'soft', nose: 'broad', hair: FAIR, female: true,
    body: B => { tunic(B, ['#60481c', '#8a6a3a', '#ac8c58']); apronFolk(B, '#f1ece0'); },
    hat: under(wimpleFolk('#f1ece0')),
    item: B => { B.B(WOOD[1], [[64, 70], [80, 70], [82, 92], [62, 92]]); B.L(WOOD[0], [[63, 77], [81, 77]], 3); B.O('#fff0c0', 72, 70, 9, 4); B.L(WOOD[1], [[82, 74], [88, 80], [81, 86]], 3); },
    moods: { 'Some folk say': 'worried' }
  },
  'Serf': {
    skin: 'tan', jaw: 'gaunt', nose: 'broad', hair: BROWN, stubble: true, beard: 'jaw', lidded: true,
    body: B => tunic(B, ['#54442c', '#7a6a50', '#9c8c70']),
    hat: (H, h) => shaggy(H, h),
    item: twSpade,
    moods: { 'A serf may not': 'worried' }
  },
  'Village Priest': {
    skin: 'light', jaw: 'round', nose: 'broad', hair: GREY, old: true, bald: true,
    body: B => { habit(['#24242c', '#3c3c48', '#5c5c68'])(B); B.L(WOOD[2], [[46, 76], [46, 90]], 3); B.L(WOOD[2], [[40, 80], [52, 80]], 3); },
    hat: tonsure,
    moods: { 'Christian folk': 'happy' }
  },
  'Forest Hermit': {
    skin: 'tan', jaw: 'gaunt', nose: 'hooked', hair: WHITE, old: true, beard: 'long', moustache: true, lidded: true, thick: true,
    body: habit(['#48402c', '#6a5a40', '#8c7c5c']),
    hat: (H, h) => shaggy(H, h),
    item: B => staff(B, 76, DEEP), back: fall,
    moods: { 'Every so often': 'worried' }
  },
  'Church Deacon': {
    skin: 'light', jaw: 'soft', nose: 'straight', hair: BROWN, child: true, lidded: true,
    body: B => { gown(['#8c5c14', '#c8902c', '#e8bc58'], '#f1ece0')(B); B.L('#801c24', [[30, 68], [62, 92]], 5); },
    hat: short,
    item: B => { B.L(BRASS[1], [[74, 70], [72, 58]], 2); B.O(BRASS[0], 75, 78, 8); B.O(BRASS[2], 73, 76, 3); hand(B, 74, 69, LIGHT); }, brow: '#160c1c',
    moods: {}
  },
  'Silk Weaver': {
    skin: 'light', jaw: 'narrow', nose: 'small', hair: BLACK, female: true, earring: GOLD,
    body: gown(['#1c4c5c', '#2f7a8c', '#4c9cac'], '#e8b84a'),
    hat: under(wrap(['#5c1c3c', '#8c2c54', '#b04c74'], '#e8b84a', [36, 4])),
    back: fall, item: twCloth,
    moods: { 'The empire will': 'happy' }
  },
  'Widow': {
    skin: 'light', jaw: 'long', nose: 'straight', hair: SALT, female: true, lidded: true,
    body: wrapRobe(['#48402c', '#6a6050', '#8c8270']),
    hat: under(wrap(['#48402c', '#6a6050', '#8c8270'], '#c8c0b0', [56, 7])),
    moods: { 'Long before': 'sad' }
  },
  'Old Teacher': {
    skin: 'tan', jaw: 'long', nose: 'long', hair: WHITE, old: true, beard: 'long', moustache: true,
    body: gown(['#1c4444', '#2f6a6a', '#4c8c8c'], '#e8b84a'),
    hat: under(turban(LINEN, '#2f6a6a')),
    item: lift(6, B => book(B, ['#801c24', '#b8312a'], 58, 80)),
    moods: { 'Small kingdoms': 'worried' }
  },
  'Palace Steward': {
    skin: 'light', jaw: 'wide', nose: 'straight', hair: BROWN, beard: 'full', moustache: true,
    body: furredTrim(['#1c3454', '#2f5a8a', '#4c7cac']),
    hat: under(furCapFolk(['#1c4c34', '#2f7a5a', '#48a078'])),
    moods: {}
  },
  'Trapper\'s Wife': {
    skin: 'rosy', jaw: 'square', nose: 'small', hair: GINGER, female: true,
    body: B => { tunic(B, ['#54321c', '#7a4a2a', '#9c6840']); B.B(FUR[1], [[14, 74], [32, 66], [45, 74], [58, 66], [76, 74], [66, 80], [45, 80], [24, 82]]); },
    hat: under(furCapFolk(['#54321c', '#7a4a2a', '#9c6840'])),
    back: fall,
    moods: { 'Before the': 'sad' }
  },
  'Potter': {
    skin: 'tan', jaw: 'square', nose: 'broad', hair: SALT, stubble: true, moustache: true,
    body: B => { tunic(B, ['#605040', '#8c7458', '#ac9474']); apronFolk(B, '#8c4428'); },
    hat: (H, h) => { neat(H, h); H.L('#8a6a3a', [[25, 28], [44, 22], [67, 28]], 4); },
    item: twPot,
    moods: { 'In the west of': 'sad' }
  },
  'Grandmother': {
    skin: 'light', jaw: 'round', nose: 'hooked', hair: WHITE, female: true, old: true, lidded: true,
    body: B => { tunic(B, ['#5c2c2c', '#804444', '#a06464']); shawl(B, ['#48386c', '#6a5a8a', '#8c7cac']); },
    hat: under(wrap(['#1c4c34', '#2f7a5a', '#48a078'], '#e8b84a', [46, 6])),
    moods: { 'The khan leaves': 'worried' }
  },
  'Tatar Scribe': {
    skin: 'brown', jaw: 'narrow', nose: 'small', hair: BLACK, beard: 'goatee', moustache: true,
    body: deel(['#38243c', '#5a3a5a', '#7c587c'], '#e8b84a', '#c0a070'),
    hat: under(steppeHat(['#1c3454', '#2f5a8a', '#4c7cac'], FUR, '#e8b84a')),
    item: pen,
    moods: { 'We pushed into': 'happy' }
  },
  'Visitor': {
    skin: 'light', jaw: 'long', nose: 'long', hair: FAIR, moustache: true, eyeW: 11,
    body: B => { gown(['#3c5424', '#5c7c34', '#80a050'], '#f1ece0')(B); B.L(LEATHER[1], [[26, 68], [66, 92]], 5); },
    hat: brimFolk(['#4c1420', '#7a1f2b', '#9c3840']),
    moods: { 'This Gothic': 'surprised' }
  },
  'Young Theologian': {
    skin: 'light', jaw: 'round', nose: 'straight', hair: BROWN, bald: true, child: true,
    body: B => { tunic(B, ['#c0b4a8', '#f1ece0', '#fffaf0']); B.B('#1e1a24', [[10, 92], [16, 74], [32, 67], [40, 92]]); B.B('#1e1a24', [[82, 92], [76, 74], [58, 67], [52, 92]]); },
    hat: tonsure,
    item: lift(8, B => book(B, ['#4c2c18', '#8a5434'], 58, 82)), brow: '#160c1c',
    moods: { 'Brother Thomas': 'happy' }
  },
  'Young Wife': {
    skin: 'rosy', jaw: 'narrow', nose: 'small', hair: BROWN, female: true, eyeW: 11,
    body: gown(['#54284c', '#7a4a6a', '#9c6c8c'], GOLD),
    hat: (H, h) => { bun(H, h); H.L(GOLD, [[25, 27], [44, 21], [66, 27]], 3); H.L('#c8262c', [[60, 14], [68, 22]], 3); },
    back: fall,
    moods: { 'In romances a': 'happy' }
  },
  'Young Poet': {
    skin: 'light', jaw: 'narrow', nose: 'long', hair: BLACK, beard: 'goatee', eyeW: 11,
    body: B => { tunic(B, ['#5c3820', '#8a5a36', '#ac7c54']); B.L('#f1ece0', [[34, 66], [45, 74], [56, 66]], 4); },
    hat: (H, h) => { sleek(H, h); roundCap(['#801c24', '#b8312a', '#d85040'], '#801c24')(H, h); H.L('#f1ece0', [[62, 14], [76, 4]], 4, 1); },
    item: quill,
    moods: { 'Dante wrote his': 'happy' }
  },
  'Plowman': {
    skin: 'tan', jaw: 'wide', nose: 'broad', hair: BROWN, beard: 'jaw', moustache: true,
    body: B => tunic(B, ['#605440', '#8a7a5a', '#ac9c7c']),
    hat: strawHat(['#8c6c28', '#c9a860', '#f0d890'], '#5a3a22'),
    item: twSheaf,
    moods: { 'In 1358 French': 'angry' }
  },
  'Tax Clerk': {
    skin: 'light', jaw: 'long', nose: 'straight', hair: BLACK, moustache: 'big', eyeW: 9,
    body: B => { gown(['#243484', '#3f5ab8', '#6080d8'], GOLD)(B); },
    hat: under(boundCap(['#10101c', '#1e1a24', '#3c3448'])),
    item: purseFolk,
    moods: { 'Our kings are': 'happy' }
  },
  'Traveler from Italy': {
    skin: 'tan', jaw: 'soft', nose: 'hooked', hair: BLACK, beard: 'full', moustache: true,
    body: B => { gown(['#1c4c3c', '#2f7a5a', '#48a078'], '#e8b84a')(B); B.L(LEATHER[1], [[68, 68], [30, 92]], 5); },
    hat: under(chaperon(['#a87c28', '#e8b84a', '#fff0a0'], '#b8312a')),
    item: purseFolk,
    moods: { 'At home our': 'happy' }
  }
  // ---- end townsfolk
};

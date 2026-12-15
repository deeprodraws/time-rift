// Faces for the Feudal Japan story chapter (the Heian court at Kyoto, a shoen estate, Kamakura and the wall at Hakata Bay). Framing and emotions come from rig.js, shared clothes and hair
// from cast16.js.
// moods: how a line starts -> which face (else neutral).
import { tonsure, topknot, sleek, short, shaggy, bun, cap } from '../cast16.js';
import { BLACK, BROWN, GREY, GINGER, FAIR, GOLD, tunic, wrapRobe, plain, drape, doublet, kamishimo, armour, habit, hairCap } from '../cast16.js';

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

// ---------------------------------------------------------------- Heian and Kamakura Japan
const SILKJ = ['#a8a4bc', '#f1ece0', '#fffaf0'];
// the stiff black court cap; its tail stands up at the back, and highest for the emperor
const kanmuri = (c, tail = 6) => hat(H => {
  H.L(c[1], [[60, 14], [68, 6 - tail * 0.2], [72, 6 - tail]], 6, 3);
  H.B(c[1], [[25, 27], [27, 12], [36, 6], [48, 5], [60, 8], [66, 16], [66, 27], [46, 23]]);
  H.B(c[2], [[44, 7], [56, 8], [62, 14], [50, 12]]);
  H.L(c[2], [[26, 24], [46, 19], [66, 24]], 2);
  H.O(GOLD, 45, 6, 2.4);
});
// the soft tall cap of a noble at home, bent over and tied under the chin
const eboshi = (c, cord = '#c8262c') => hat(H => {
  H.B(c[1], [[26, 26], [27, 12], [34, 3], [48, 1], [62, 8], [66, 18], [66, 26], [46, 22]]);
  H.B(c[2], [[36, 4], [48, 3], [58, 9], [46, 9]]);
  H.L(c[0], [[38, 3], [52, 6], [64, 16]], 2);
  H.L(cord, [[64, 22], [70, 38]], 1);
});
const sedge = hat(H => {
  H.P('#c8a850', [[8, 30], [44, 3], [82, 28], [46, 24]]);
  H.P('#e8d078', [[44, 4], [80, 27], [52, 22]]);
  for (const x of [20, 32, 56, 68]) H.L('#8c7430', [[44, 5], [x, 28]]);
});
const steppeCap = hat(H => {
  H.B('#a82830', [[27, 22], [28, 10], [37, 4], [46, 2], [55, 4], [63, 10], [65, 22], [46, 20]]);
  H.B('#d04850', [[47, 4], [56, 7], [61, 14], [52, 12]]);
  H.O('#f4d868', 46, 2, 3, 2.6);
  H.B('#6a4a2a', [[19, 29], [20, 18], [30, 15], [46, 14], [62, 15], [72, 18], [74, 28], [58, 25], [46, 24], [32, 25]]);
  for (const [x, y] of [[23, 20], [31, 17], [40, 17], [49, 16], [57, 17], [65, 18], [70, 23], [26, 25]]) H.L('#c0a070', [[x, y], [x + 2, y + 4]], 2, 1);
});
const layers = (cols, trim = '#fffaf0') => B => {
  tunic(B, cols[0]);
  for (const [i, c] of cols.slice(1).entries()) B.L(c, [[32 - i * 2, 66], [46, 82 + i * 2], [54 + i * 2, 92]], 4);
  B.L(trim, [[34, 66], [46, 80], [52, 92]], 2);
  B.L(cols[0][0], [[58, 66], [46, 80]], 3);
};
const sleeves = (B, t) => { B.B(t[1], [[0, 92], [2, 72], [18, 70], [24, 92]]); B.B(t[1], [[88, 92], [86, 72], [70, 70], [64, 92]]); B.L(t[2], [[4, 76], [18, 74]], 2); B.L(t[2], [[84, 76], [70, 74]], 2); };
const shaku = B => { B.B('#c89050', [[74, 58], [80, 56], [82, 90], [76, 92]]); B.L('#e8b860', [[77, 60], [79, 88]]); };
const sword = B => { B.L('#2a1224', [[8, 92], [22, 62]], 5); B.L(GOLD, [[14, 76], [24, 80]], 3); B.L('#c8262c', [[18, 70], [22, 62]], 5); };

// ---------------------------------------------------------------- the cast
export default {
  'Fujiwara Regent': {
    skin: 'light', jaw: 'long', nose: 'small', hair: BLACK, moustache: true, lidded: true, eyeW: 11,
    body: B => { layers([['#241c3c', '#44386c', '#6c5c9c'], '#8e3fa8', '#fffaf0'], '#c8b0d8')(B); B.L('#fff0a0', [[20, 82], [30, 76]], 2); },
    hat: under(kanmuri(['#0c0c14', '#24242c', '#48485c'], 4)),
    item: shaku,
    moods: { 'I am a Fujiwara': 'happy', 'Every emperor': 'happy', 'The emperor performs': 'neutral' }
  },
  'Lady Murasaki': {
    skin: 'light', jaw: 'soft', nose: 'small', hair: BLACK, female: true, lidded: true,
    body: B => { layers([['#6c1420', '#b8242c', '#e0584c'], '#f4a030', '#3c8c4c', '#fffaf0'], '#fff0a0')(B); },
    back: (H, h) => H.B(h[1], [[22, 26], [44, 8], [68, 16], [78, 40], [80, 70], [82, 92], [60, 92], [60, 54], [30, 54]]),
    hat: (H, h) => { sleek(H, h); H.L(GOLD, [[38, 16], [48, 14]], 2); H.O('#c8262c', 38, 16, 2); },
    item: B => { B.L('#fff4e0', [[6, 78], [30, 70]], 8); B.L('#e8dcc0', [[8, 76], [28, 69]], 4); B.O('#c8262c', 30, 70, 3.6); },
    moods: { 'I am called': 'happy', 'The wind': 'worried', 'All three': 'happy', 'We court ladies': 'happy', 'Read it': 'happy' }
  },
  'Farmer': {
    skin: 'brown', jaw: 'gaunt', nose: 'broad', hair: GREY, stubble: true, old: true, thick: true,
    body: B => { tunic(B, ['#3c342c', '#6c6050', '#948870']); B.L('#c8a064', [[18, 84], [74, 82]], 4); },
    hat: sedge,
    item: B => { for (const [i, x] of [64, 70, 76, 82].entries()) { B.L('#c8a850', [[x, 92], [x - 3 + i, 62]], 3, 1); B.O('#e8d078', x - 3 + i, 60, 2.6, 4); } },
    moods: { 'Rift wisps': 'worried', 'The fields are': 'happy', 'Here. It glows': 'happy', 'Two wisps': 'worried' }
  },
  'Samurai': {
    skin: 'tan', jaw: 'square', nose: 'broad', hair: BLACK, moustache: true, thick: true, stubble: true,
    body: B => { armour(['#3c1424', '#7a1f2b', '#a84050'])(B); B.P('#1c2c3c', [[2, 78], [18, 68], [26, 76], [10, 90]]); B.P('#1c2c3c', [[86, 78], [70, 68], [62, 76], [78, 90]]); },
    hat: (H, h) => { topknot(H, h); H.L('#fffaf0', [[26, 28], [44, 22], [66, 28]], 3); },
    item: B => { B.L('#2a1224', [[84, 92], [86, 34]], 2); B.L('#c8c4dc', [[82, 40], [86, 34], [90, 44]], 1); },
    moods: { 'I am bushi': 'angry', 'Loyalty': 'neutral' }
  },
  'Zen Monk': {
    skin: 'tan', jaw: 'round', nose: 'small', hair: GREY, bald: true, old: true, lidded: true,
    body: B => { wrapRobe(['#242028', '#46404c', '#6c6474'])(B); B.P('#c8802c', [[30, 70], [58, 66], [64, 92], [34, 92]]); B.L('#8c4c14', [[38, 72], [42, 90]], 1); B.L('#8c4c14', [[50, 70], [54, 90]], 1); },
    hat: (H, h) => { H.L(h[2], [[34, 22], [46, 19], [58, 22]], 1); },
    item: B => { for (let i = 0; i < 11; i++) B.O('#6c4420', 30 + i * 3.4, 72 + Math.sin(i / 10 * Math.PI) * 10, 1.9); },
    moods: { 'Sit': 'neutral', 'Zen came': 'happy', 'Rake': 'happy' }
  },
  'Mongol Envoy': {
    skin: 'tan', jaw: 'wide', nose: 'small', hair: BLACK, moustache: true, beard: 'goatee', lidded: true, thick: true, eyeW: 9,
    body: B => { wrapRobe(['#143c24', '#2c6c3c', '#48a05c'])(B); B.L(GOLD, [[34, 66], [46, 80], [52, 92]], 2); B.L('#a82830', [[16, 87], [46, 91], [76, 86]], 6); },
    hat: under(steppeCap),
    item: B => { B.L('#c8a064', [[8, 92], [24, 66]], 7); B.O('#f4d468', 26, 64, 5); B.O('#c8262c', 8, 91, 3.6); },
    moods: { 'I carry': 'angry', 'Japan will': 'angry', 'The Khan': 'happy' }
  },
  'Wall Mason': {
    skin: 'brown', jaw: 'wide', nose: 'broad', hair: BLACK, stubble: true, thick: true,
    body: B => { tunic(B, ['#44402c', '#74704c', '#9c9870']); B.P('#4c3418', [[26, 80], [64, 80], [68, 92], [22, 92]]); },
    hat: (H, h) => { short(H, h); H.L('#fffaf0', [[25, 28], [44, 21], [66, 27]], 5); H.L('#d8d0dc', [[64, 26], [74, 34]], 3, 1); },
    item: B => { B.P('#8c8498', [[60, 76], [84, 72], [86, 90], [62, 92]]); B.P('#b8b0c4', [[62, 77], [82, 74], [83, 82], [63, 85]]); B.L('#6c6480', [[62, 86], [84, 84]]); },
    moods: { 'Four good': 'happy', 'Let their horses': 'happy', 'We are four': 'worried', 'Still short': 'worried' }
  },
  'The Emperor': {
    skin: 'light', jaw: 'narrow', nose: 'small', hair: BLACK, lidded: true, eyeW: 11,
    body: B => { layers([['#a87818', '#e8b83c', '#fff0a0'], '#8e3fa8', '#fffaf0'], '#c8262c')(B); B.O('#c8262c', 46, 88, 3.4); },
    hat: under(kanmuri(['#0c0c14', '#24242c', '#48485c'], 4)),
    item: shaku,
    moods: { 'I am the Son': 'neutral', 'Yet my treasury': 'sad', 'He refused': 'surprised', 'So it is true': 'sad', 'Poetry': 'sad', 'The estate lies': 'neutral' }
  },
  'Estate Lord': {
    skin: 'tan', jaw: 'wide', nose: 'broad', hair: GREY, beard: 'jaw', moustache: 'big', thick: true, old: true,
    body: B => { layers([['#14283c', '#285078', '#4880b0'], '#3c8c4c', '#fffaf0'], '#8c6c24')(B); B.P('#8c6c24', [[14, 86], [76, 84], [78, 92], [12, 92]]); },
    hat: under(eboshi(['#0c0c14', '#24242c', '#48485c'])),
    item: B => { B.P('#fff4e0', [[60, 70], [84, 68], [86, 90], [62, 92]]); B.O('#c8262c', 78, 84, 4); B.L('#2a1224', [[64, 76], [80, 74]]); B.L('#2a1224', [[64, 82], [76, 80]]); },
    moods: { 'A tax order': 'angry', 'See this charter': 'happy', 'Welcome to my': 'happy', 'The more land': 'happy' }
  },
  'Hojo Tokimune': {
    skin: 'light', jaw: 'square', nose: 'straight', hair: BLACK, moustache: true, thick: true, lidded: true,
    body: B => { kamishimo(['#142c3c', '#284c60', '#4c7c94'], ['#3c2c5c', '#6c58a0'])(B); B.O('#fffaf0', 46, 78, 3); },
    hat: under(eboshi(['#0c0c14', '#24242c', '#48485c'], '#fff0a0')),
    item: sword,
    moods: { 'I am Hojo': 'neutral', 'The shogun': 'angry', 'The wall stands': 'happy', 'And still I': 'sad', 'I am busy': 'angry' }
  }
};

// Chapter 14's faces (the rise of Russia: Ivan III's Moscow, the Cossack steppe, a serf village, Peter's St Petersburg and Catherine's court). Framing and emotions come from rig.js, shared clothes and hair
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

// ---------------------------------------------------------------- Russia
const FURBROWN = ['#3c2a1c', '#6a4c34', '#a07c58'];
const beretP = (c, feather) => hat(H => {
  H.B(c[1], [[22, 27], [24, 14], [38, 8], [56, 8], [70, 14], [76, 24], [60, 25], [44, 23]]);
  H.B(c[2], [[40, 10], [58, 10], [66, 15], [52, 14]]);
  H.L(c[0], [[24, 26], [44, 22], [66, 26]], 3);
  if (feather) H.L(feather, [[56, 11], [72, 2], [80, 8]], 4, 1);
});
const ruff = B => { B.B('#fffaf0', [[28, 64], [36, 60], [46, 66], [54, 60], [63, 64], [56, 74], [46, 70], [36, 74]]); B.L('#c8b0b4', [[32, 66], [40, 72], [46, 69], [52, 72], [60, 66]]); };
// the fur band round the brim of a Russian hat
const furBand = (H, fur, y = 26, top = 16) => {
  H.B(fur[1], [[19, y + 3], [20, top + 2], [30, top - 1], [46, top - 2], [62, top - 1], [72, top + 2], [74, y + 2], [58, y - 3], [46, y - 4], [32, y - 3]]);
  for (const [x, yy] of [[24, top + 4], [31, top + 1], [39, top + 1], [48, top], [57, top + 1], [65, top + 2], [70, top + 7], [26, y - 3]]) H.L(fur[2], [[x, yy], [x + 2, yy + 4]], 2, 1);
};
// the tall fur hat of the boyars
const gorlatka = (c, fur = FURBROWN) => hat(H => {
  H.B(c[1], [[27, 22], [28, 3], [44, 0], [60, 3], [64, 22]]);
  H.B(c[2], [[44, 2], [58, 4], [61, 14], [48, 12]]);
  H.L(c[0], [[29, 4], [44, 1], [60, 4]], 2);
  furBand(H, fur, 27, 17);
});
// the Cossack's tall fur cap with its coloured cloth top
const kolpak = (top, fur, lace = GOLD) => hat(H => {
  H.B(top[1], [[29, 18], [32, 6], [44, 3], [58, 6], [64, 18]]);
  H.B(top[2], [[44, 4], [56, 6], [59, 12], [48, 10]]);
  H.L(lace, [[30, 7], [60, 15]], 2); H.L(lace, [[44, 4], [46, 17]]);
  furBand(H, fur, 27, 14);
});
// a fur trimmed round cap
const furCap = (c, fur, band) => hat(H => {
  H.B(c[1], [[26, 24], [27, 12], [36, 6], [46, 5], [58, 7], [65, 13], [66, 24]]);
  H.B(c[2], [[44, 7], [56, 8], [62, 14], [50, 12]]);
  if (band) H.L(band, [[27, 18], [46, 14], [65, 18]], 2);
  furBand(H, fur, 27, 18);
});
// the Tsar's cap of state: a gold dome ringed with sable, a cross on top
const monomakh = (gold = ['#a87818', '#e8b83c', '#fff0a0']) => hat(H => {
  H.B(gold[1], [[28, 20], [30, 8], [38, 3], [46, 0], [54, 3], [62, 8], [64, 20]]);
  H.B(gold[2], [[46, 2], [56, 5], [60, 12], [50, 10]]);
  H.L(gold[0], [[34, 6], [38, 18]], 1); H.L(gold[0], [[56, 6], [54, 18]], 1);
  H.L('#c8262c', [[46, 1], [46, 20]], 2);
  for (const [x, y] of [[36, 12], [46, 9], [56, 12], [46, 15]]) H.O('#c8262c', x, y, 1.8);
  furBand(H, FURBROWN, 28, 17);
});
// a tall black priest's hat; the veil falls behind the shoulders for a monk
const kamilavka = (col, veil) => hat(H => {
  if (veil) H.B('#14101a', [[60, 10], [76, 24], [80, 56], [82, 80], [66, 78], [64, 40], [62, 24]]);
  H.P(col[1], [[27, 24], [28, 4], [62, 4], [65, 24], [46, 21]]);
  H.P(col[2], [[46, 5], [60, 5], [62, 18], [48, 17]]);
  H.L(col[0], [[27, 5], [46, 3], [63, 5]], 3);
  H.L(col[0], [[26, 23], [46, 20], [66, 23]], 2);
});
// a soft felt skullcap or peasant cap
const felt = (c, tall) => hat(H => {
  const t = tall ? 5 : 0;
  H.B(c[1], [[26, 26], [27, 14 - t], [38, 7 - t], [48, 6 - t], [60, 9], [66, 17], [67, 26], [46, 22]]);
  H.B(c[2], [[42, 9], [56, 10], [62, 16], [48, 14]]);
  H.L(c[0], [[26, 24], [46, 20], [67, 24]], 2);
});
// a three cornered hat, its edges turned up and bound in braid
const tricorn = (c, trim, plume) => hat(H => {
  H.B(c[1], [[6, 24], [24, 9], [46, 12], [68, 9], [84, 24], [66, 21], [46, 18], [26, 21]]);
  H.B(c[2], [[24, 10], [46, 13], [66, 10], [46, 15]]);
  H.L(trim, [[7, 24], [24, 10], [46, 13], [68, 10], [83, 24]], 2);
  if (plume) H.L(plume, [[56, 12], [72, 4], [82, 9]], 5, 1);
});
// powdered hair worn high, rolled curls over each ear and a ribbon tail
const powder = (h, bow = '#14101a', tall = 0) => H => {
  H.cut(23);
  H.B(h[2], [[22, 52], [20, 28], [28, 14 - tall], [46, 8 - tall], [64, 14 - tall], [72, 30], [70, 50], [64, 40], [60, 30], [46, 23], [32, 30], [26, 42]]);
  for (const [x, y] of [[23, 34], [24, 44], [69, 36], [70, 46]]) H.O(h[3], x, y, 3.6, 3);
  for (const [x, y] of [[32, 14 - tall], [42, 9 - tall], [52, 9 - tall], [62, 14 - tall]]) H.O(h[3], x, y, 4);
  H.B(h[2], [[68, 32], [78, 40], [76, 62], [70, 60]]);
  H.O(bow, 76, 44, 3);
  H.B(h[2], [[27, 24], [34, 18], [46, 16], [58, 18], [64, 24], [60, 22], [46, 21], [32, 23]]);
};
const POWDER = ['#8c8498', '#d8d0dc', '#f4f0f8', '#fffaf8'];
const BROWNWIG = ['#321a20', '#6a4430', '#98683c', '#c8985c'];
const crownP = hair => (H, h) => {
  powder(hair, '#c8262c', 2)(H);
  H.B(GOLD, [[34, 16], [34, 6], [38, 10], [42, 3], [46, 9], [50, 3], [54, 10], [58, 6], [58, 16], [46, 18]]);
  H.L('#a87818', [[34, 16], [58, 16]], 2);
  for (const x of [38, 46, 54]) H.O('#c8262c', x, 14, 1.6);
};
const uniform = (t, lace = GOLD) => B => {
  tunic(B, t);
  B.L(lace, [[44, 66], [44, 92]], 2);
  for (const y of [72, 78, 84]) { B.O(lace, 40, y, 1.6); B.O(lace, 49, y, 1.6); }
  B.P(lace, [[10, 76], [24, 70], [30, 76], [14, 82]]); B.P(lace, [[78, 76], [64, 70], [58, 76], [74, 82]]);
  B.L('#f1ece0', [[24, 68], [60, 92]], 4);
  B.B('#fffaf0', [[34, 64], [46, 70], [56, 64], [52, 72], [40, 72]]);
};
const kaftan = (t, lace = GOLD, fur) => B => {
  tunic(B, t);
  for (const y of [74, 80, 86]) { B.L(lace, [[36, y], [54, y]], 2); B.O(lace, 36, y, 1.4); B.O(lace, 54, y, 1.4); }
  B.L(t[0], [[45, 68], [45, 92]], 2);
  if (fur) { B.B(fur[1], [[22, 74], [24, 66], [36, 62], [46, 70], [56, 62], [68, 66], [70, 74], [58, 72], [46, 78], [34, 72]]); for (const x of [28, 36, 56, 64]) B.L(fur[2], [[x, 66], [x + 2, 71]], 2, 1); }
};
const sarafan = (t, blouse) => B => { tunic(B, blouse); B.B(t[0], [[14, 92], [20, 76], [30, 74], [46, 80], [60, 74], [70, 76], [76, 92]]); B.B(t[1], [[20, 92], [24, 78], [32, 76], [46, 82], [58, 76], [66, 78], [70, 92]]); B.L(GOLD, [[24, 80], [30, 92]], 2); B.L(GOLD, [[66, 80], [60, 92]], 2); };
const holy = (B, col = GOLD, x = 46, y = 82) => { B.L(col, [[x, y - 6], [x, y + 7]], 3); B.L(col, [[x - 4, y - 2], [x + 4, y - 2]], 3); B.L(col, [[x - 3, y + 3], [x + 3, y + 1]], 2); };
const forelock = (H, h) => { H.L(h[1], [[44, 13], [58, 11], [68, 22], [70, 42]], 6, 2); H.L(h[2], [[46, 13], [58, 12]], 1); };

// ---------------------------------------------------------------- the cast
export default {
  // ------------------------------------------------------------ Moscow
  'Ivan III, the Great': {
    skin: 'light', jaw: 'long', nose: 'hooked', hair: BROWN, beard: 'full', thick: true, lidded: true,
    body: kaftan(['#6c1420', '#a82830', '#d04850'], GOLD, ['#3c2a1c', '#ece4d8', '#fffaf0']),
    hat: under(monomakh()),
    item: B => { B.O(GOLD, 46, 86, 4); B.O('#c8262c', 46, 86, 2); },
    moods: { 'In 1480': 'happy', 'Gold domes': 'happy', 'Under the Mongols': 'angry' }
  },
  'Italian Architect': {
    skin: 'tan', jaw: 'long', nose: 'long', hair: BROWN, beard: 'goatee', moustache: true, lidded: true, eyeW: 9,
    body: doublet(['#241c3c', '#44386c', '#6c5c9c']),
    hat: (H, h) => { sleek(H, h); beretP(['#4c1420', '#8c2838', '#c04858'])(H, h); },
    item: B => { scroll(B, 60, 66, '#8c2838'); B.L('#c8a064', [[28, 86], [36, 74]], 3); B.L('#c8a064', [[44, 86], [36, 74]], 3); B.O('#fff0a0', 36, 73, 2.4); },
    moods: { 'Five domes': 'happy' }
  },
  'Boyar': {
    skin: 'light', jaw: 'wide', nose: 'broad', hair: BLACK, beard: 'long', thick: true,
    body: kaftan(['#1c3c24', '#2c6c3c', '#48a05c'], GOLD, ['#3c2a1c', '#8a6a4a', '#c0a070']),
    hat: gorlatka(['#3c1824', '#6c2c3c', '#a04c5c']),
    moods: { 'You stare': 'angry', 'The tsar gives': 'angry' }
  },
  'Old Muscovite': {
    skin: 'tan', jaw: 'gaunt', nose: 'hooked', hair: WHITE, beard: 'long', old: true, lidded: true,
    body: plain(['#44382c', '#6a5a4a', '#8c7c68'], '#c0a070'),
    hat: under(felt(['#2c241c', '#5c4c3c', '#8a7860'])),
    moods: { 'When I was young': 'sad', 'Free of': 'happy' }
  },
  'Orthodox Priest': {
    skin: 'light', jaw: 'soft', nose: 'straight', hair: BROWN, beard: 'full',
    body: habit(['#241c3c', '#3c3058', '#5c4c84']),
    back: (H, h) => H.B(h[1], [[24, 30], [20, 52], [24, 72], [34, 66], [30, 40]]),
    hat: kamilavka(['#4c2060', '#6c3488', '#9458b0']),
    item: B => holy(B, GOLD, 46, 82),
    moods: { 'In the Mongol times': 'sad', 'God keep': 'happy' }
  },
  'Icon Painter': {
    skin: 'tan', jaw: 'narrow', nose: 'small', hair: BROWN, beard: 'goatee', moustache: true, lidded: true, eyeW: 9,
    body: B => { tunic(B, ['#8c7c58', '#d0c098', '#f0e4c0']); B.P('#6c4a28', [[26, 78], [64, 78], [68, 92], [22, 92]]); B.O('#4c8ca8', 34, 84, 2); B.O('#c8262c', 50, 86, 2); },
    hat: (H, h) => { shaggy(H, h); H.L('#8c2838', [[25, 28], [44, 21], [66, 27]], 3); },
    item: B => { B.P('#6c4420', [[62, 66], [86, 66], [86, 92], [62, 92]]); B.P(GOLD, [[64, 68], [84, 68], [84, 90], [64, 90]]); B.O('#d8a878', 74, 78, 5, 7); B.O('#c8262c', 74, 69, 2); },
    moods: { 'Flat gold': 'happy' }
  },
  'Moscow Townswoman': {
    skin: 'rosy', jaw: 'round', nose: 'small', hair: BROWN, female: true,
    body: sarafan(['#6c1420', '#a82830', '#d04850'], ['#b8a8a8', '#f1ece0', '#fffaf0']),
    hat: wrap(['#2c486c', '#4c78a8', '#80a8d0'], '#fffaf0', [52, 6]),
    moods: { 'Trade is down': 'worried', 'Bread': 'happy' }
  },
  'English Merchant': {
    skin: 'rosy', jaw: 'long', nose: 'straight', hair: BROWN, beard: 'goatee', moustache: true,
    body: B => { doublet(['#3c1424', '#6c2038', '#94384c'])(B); ruff(B); },
    hat: (H0, h) => { sleek(H0, h); const H = H0.fit(1.14, 1.5); H.cut(23); H.B('#24382c', [[26, 26], [28, 14], [46, 11], [62, 14], [66, 26]]); H.B('#345040', [[16, 28], [30, 21], [62, 21], [74, 27], [46, 28]]); H.L('#fffaf0', [[58, 18], [70, 8], [80, 12]], 5, 1); },
    item: B => { B.B('#6c4a34', [[62, 76], [88, 72], [86, 90], [64, 90]]); B.L('#c8a064', [[64, 80], [86, 78]], 2); },
    moods: { 'Good day': 'happy', 'Sable': 'happy' }
  },
  'Kremlin Guard': {
    skin: 'tan', jaw: 'square', nose: 'broad', hair: GINGER, moustache: 'big', thick: true,
    body: kaftan(['#6c1420', '#b8242c', '#e04c40'], '#f4d868'),
    hat: furCap(['#4c1420', '#8c2838', '#c04858'], ['#3c2a1c', '#ece4d8', '#fffaf0'], GOLD),
    item: B => { B.L('#6c4420', [[82, 92], [80, 38]], 3); B.B('#a8a4bc', [[72, 40], [82, 36], [92, 48], [82, 62], [80, 50]]); B.L('#e4e0f0', [[80, 40], [86, 50]]); }
  },
  // ------------------------------------------------------------ the steppe
  'Ivan IV, the Terrible': {
    skin: 'light', jaw: 'gaunt', nose: 'hooked', hair: ['#321a20', '#5c3428', '#8a5434', '#b88050'], beard: 'long', lidded: true, thick: true, old: true,
    body: kaftan(['#141c3c', '#1f3f6f', '#345c94'], GOLD, ['#140c18', '#4a3a34', '#8a7a6a']),
    hat: under(monomakh(['#5c4410', '#b8902c', '#e8c860'])),
    item: B => { B.L('#6c4420', [[8, 92], [18, 62]], 5); B.B('#e8c860', [[10, 62], [18, 56], [24, 62], [16, 68]]); },
    moods: { 'I suspected': 'angry', 'Peasants turned': 'happy', 'And remember': 'happy', 'The Cossacks will': 'happy' }
  },
  'Runaway Peasant': {
    skin: 'light', jaw: 'narrow', nose: 'small', hair: BROWN, stubble: true, eyeW: 11,
    body: B => { tunic(B, ['#4c4034', '#8a7c64', '#b0a488']); B.P('#6c5c44', [[28, 70], [36, 76], [26, 80]]); B.L('#d8c8a8', [[56, 80], [64, 86]], 2); },
    hat: (H, h) => { shaggy(H, h); },
    moods: { 'We fled': 'worried', 'The Cossacks take': 'worried', 'Free land': 'happy', 'Shh': 'angry', 'Lead on': 'happy' }
  },
  'Cossack Chief': {
    skin: 'tan', jaw: 'square', nose: 'straight', hair: GREY, moustache: 'big', old: true, thick: true, earring: GOLD,
    body: kaftan(['#14283c', '#284c70', '#4078a4'], '#c8c4dc'),
    hat: kolpak(['#8c1c24', '#c8262c', '#e85c4c'], ['#14101a', '#3c3240', '#6c5c70']),
    item: B => { B.L('#6c4420', [[8, 92], [16, 58]], 5); B.O(GOLD, 17, 56, 5); B.O('#fff0a0', 15, 54, 2); },
    moods: { 'Three new': 'happy', 'Ride well': 'happy' }
  },
  'Cossack Rider': {
    skin: 'tan', jaw: 'round', nose: 'broad', hair: BLACK, moustache: true, eyeW: 11,
    body: B => { kaftan(['#14283c', '#2c4c3c', '#487c58'], '#e8dcc0')(B); B.L('#6c4420', [[18, 70], [66, 92]], 4); },
    hat: kolpak(['#143c24', '#2c6c3c', '#48a05c'], ['#14101a', '#3c3240', '#6c5c70'], '#e8dcc0'),
    moods: { 'We took': 'happy' }
  },
  'Cossack Scout': {
    skin: 'brown', jaw: 'narrow', nose: 'hooked', hair: BLACK, bald: true, moustache: 'big', earring: GOLD, eyeW: 11,
    body: B => { tunic(B, ['#3c2418', '#6c4428', '#8c6038']); B.L('#c8a064', [[12, 74], [30, 70]], 3); B.L('#c8a064', [[78, 74], [60, 70]], 3); },
    hat: forelock,
    item: B => { B.L('#2a1224', [[80, 92], [66, 48]], 3); B.B('#4a4660', [[60, 46], [68, 42], [70, 50], [64, 54]]); },
    moods: { 'Those are': 'happy', 'West, south': 'happy', 'Want to ride': 'happy' }
  },
  'Muslim Leader': {
    skin: 'tan', jaw: 'narrow', nose: 'hooked', hair: BLACK, beard: 'jaw', moustache: true, lidded: true, thick: true,
    body: B => { kaftan(['#103c34', '#1c6c58', '#30a084'], GOLD)(B); beads(B, [GOLD, '#48b8b0'], 2.2, 6); },
    hat: under(furCap(['#6c1c2c', '#a83448', '#d85c70'], ['#4c3a2c', '#a08058', '#d8c090'], GOLD)),
    moods: { 'You came': 'happy', 'On the Qur': 'neutral' }
  },
  // ------------------------------------------------------------ the village
  'Village Elder': {
    skin: 'tan', jaw: 'gaunt', nose: 'broad', hair: WHITE, beard: 'long', old: true, lidded: true,
    body: B => { tunic(B, ['#4c4034', '#8a7c64', '#b0a488']); B.L('#c8262c', [[30, 76], [60, 76]], 2); B.L('#c8262c', [[40, 70], [40, 90]], 2); },
    hat: under(furCap(FURBROWN, ['#6c5c4c', '#b8a888', '#e8dcc0'])),
    item: B => staff(B, 80, TANH, null),
    moods: { 'Our grandfathers': 'sad', 'In 1649': 'sad', 'And news': 'happy', 'You did the work': 'angry' }
  },
  "Landlord's Steward": {
    skin: 'rosy', jaw: 'round', nose: 'broad', hair: GINGER, moustache: 'big', thick: true,
    body: kaftan(['#1c2c3c', '#34506c', '#5c80a0'], '#c8c4dc'),
    hat: (H, h) => { shaggy(H, h); H.B('#1c2418', [[24, 26], [27, 15], [46, 12], [64, 15], [66, 26], [46, 22]]); H.L('#241c14', [[18, 27], [44, 24], [70, 27]], 4); },
    item: B => { B.L('#4c2c18', [[78, 92], [84, 66], [92, 58]], 4, 2); },
    moods: { 'You there': 'angry', 'Four. Good': 'happy', 'Seven sheaves': 'happy', 'Get back': 'angry', 'Serfs owe': 'angry' }
  },
  'Old Believer': {
    skin: 'light', jaw: 'long', nose: 'long', hair: GREY, beard: 'long', old: true,
    body: B => { tunic(B, ['#14101a', '#2c2430', '#4c4258']); B.L('#8c2838', [[22, 74], [66, 74]], 2); },
    hat: under(felt(['#14101a', '#2c2430', '#4c4258'], true)),
    item: B => { B.L('#6c4420', [[46, 72], [46, 90]], 3); B.L('#6c4420', [[40, 78], [52, 78]], 3); },
    moods: { 'Tsar Alexis': 'angry', 'We will not': 'sad', 'In Siberia': 'happy' }
  },
  'Tax Collector': {
    skin: 'light', jaw: 'narrow', nose: 'long', hair: GREY, glasses: '#4c3020', eyeW: 9, lidded: true,
    body: kaftan(['#2c2c24', '#54543c', '#7c7c58'], '#c0a070'),
    hat: (H, h) => { sleek(H, h); H.B('#241c14', [[28, 24], [29, 7], [62, 7], [65, 24], [46, 21]]); H.L('#54442c', [[28, 22], [46, 19], [65, 22]], 3); },
    item: B => { B.P('#6c3424', [[6, 74], [30, 72], [32, 92], [8, 92]]); B.P('#fff4e0', [[10, 76], [28, 75], [29, 89], [11, 90]]); B.O(GOLD, 70, 82, 5, 4); B.O('#fff0a0', 69, 81, 2, 1.6); },
    moods: { 'Do not look': 'angry' }
  },
  'Serf': {
    skin: 'tan', jaw: 'wide', nose: 'broad', hair: BROWN, stubble: true, thick: true, old: true,
    body: B => { tunic(B, ['#584438', '#8c7058', '#ac9070']); B.L('#4c3020', [[24, 68], [40, 92]], 4); B.L('#6c5440', [[60, 76], [70, 86]], 2); },
    hat: (H, h) => { short(H, h); H.L('#a89870', [[25, 29], [44, 22], [66, 28]], 5); },
    moods: { 'Can I read': 'sad' }
  },
  'Serf Woman': {
    skin: 'rosy', jaw: 'soft', nose: 'small', hair: BROWN, female: true, old: true,
    body: sarafan(['#44382c', '#6a5a4a', '#8c7c68'], ['#a8987c', '#e8dcc0', '#fffaf0']),
    hat: wrap(['#6c4a28', '#a8783c', '#d0a060'], '#8c2838', [46, 8]),
    moods: { 'Serfs can': 'sad' }
  },
  'Serf Boy': {
    skin: 'rosy', jaw: 'round', nose: 'small', hair: FAIR, child: true, eyeW: 11,
    body: B => { tunic(B, ['#8c6c48', '#c8a878', '#e8d0a0']); },
    hat: (H, h) => { shaggy(H, h); },
    moods: { 'Mother says': 'worried' }
  },
  'Angry Serf': {
    skin: 'tan', jaw: 'square', nose: 'broad', hair: GINGER, stubble: true, thick: true,
    body: B => { tunic(B, ['#4c2c24', '#8a5440', '#b07860']); B.L('#c8c0a8', [[22, 70], [30, 74]], 3); },
    hat: (H, h) => { shaggy(H, h); H.L('#d8c8a8', [[25, 28], [44, 21], [66, 27]], 3); },
    moods: { 'The tsar is good': 'angry', 'One day': 'angry' }
  },
  // ------------------------------------------------------------ Petersburg
  'Peter the Great': {
    skin: 'light', jaw: 'round', nose: 'broad', hair: ['#1c1010', '#3c2418', '#5c3c28', '#8a6a4a'], moustache: true, thick: true, iris: '#2c2c3c',
    body: uniform(['#14381c', '#24602c', '#3c8c4c']),
    hat: (H, h) => { hairCap(H, h, 28); H.B(h[1], [[60, 22], [70, 30], [72, 54], [66, 60], [64, 40]]); H.B(h[1], [[24, 28], [20, 42], [22, 56], [28, 48]]); H.O(h[2], 22, 52, 3); H.O(h[2], 69, 58, 3); },
    item: B => { B.L('#6c4420', [[6, 92], [16, 62]], 4); B.B('#6c88a8', [[12, 62], [22, 56], [24, 64], [14, 68]]); },
    moods: { 'I am Peter': 'happy', 'I went to the West': 'happy', 'My nobles still': 'angry', 'Clean chins': 'happy', 'We fought': 'happy', 'Russia must': 'angry' }
  },
  'Mathematics Teacher': {
    skin: 'rosy', jaw: 'narrow', nose: 'long', hair: GREY, glasses: '#4c3020', eyeW: 9, old: true, lidded: true,
    body: plain(['#241c14', '#40342c', '#5c4c40'], '#fffaf0'),
    hat: (H, h) => { sleek(H, h); H.B('#241c14', [[28, 20], [30, 10], [58, 10], [62, 20], [46, 18]]); H.L('#5c4c40', [[28, 20], [46, 17], [62, 20]], 3); },
    item: B => { B.L('#c8a064', [[10, 92], [22, 66]], 3); B.L('#c8a064', [[34, 92], [22, 66]], 3); B.O(GOLD, 22, 65, 2.6); B.P('#fff4e0', [[60, 76], [84, 72], [86, 90], [62, 92]]); B.L('#2a1224', [[66, 80], [80, 78]]); B.L('#2a1224', [[66, 86], [80, 84]]); },
    moods: { 'No certificate': 'angry', 'Remember your sums': 'happy' }
  },
  'Western Shipwright': {
    skin: 'rosy', jaw: 'wide', nose: 'broad', hair: ['#5c2420', '#b0582c', '#d88844', '#f0b868'], beard: 'jaw', thick: true,
    body: B => { tunic(B, ['#8c8070', '#d8ccb0', '#fffaf0']); B.L('#4c3020', [[16, 70], [30, 92]], 4); B.L('#4c3020', [[74, 70], [60, 92]], 4); },
    hat: (H, h) => { shaggy(H, h); H.B('#b0283a', [[24, 28], [27, 12], [46, 6], [64, 13], [68, 28], [50, 22], [34, 23]]); H.B('#d84c54', [[32, 13], [50, 8], [58, 14]]); H.L('#6c1428', [[25, 27], [44, 21], [66, 27]], 3); },
    item: B => { B.L('#6c4420', [[78, 92], [70, 58]], 4); B.B('#a8a4bc', [[60, 54], [72, 54], [74, 62], [62, 62]]); },
    moods: { 'The tsar worked': 'happy' }
  },
  'Russian Sailor': {
    skin: 'rosy', jaw: 'round', nose: 'broad', hair: FAIR, stubble: true, eyeW: 11,
    body: B => { tunic(B, ['#14283c', '#284c70', '#4078a4']); for (const y of [72, 78, 84]) B.L('#f1ece0', [[18, y + 2], [72, y + 2]], 2); B.B('#2c5080', [[28, 66], [46, 78], [62, 66], [56, 64], [46, 70], [36, 64]]); },
    hat: (H, h) => { short(H, h); H.B('#1c2438', [[24, 26], [26, 14], [46, 10], [66, 14], [68, 26], [46, 22]]); H.L('#f1ece0', [[25, 24], [46, 19], [67, 24]], 3); H.L('#c8262c', [[64, 24], [72, 36]], 2, 1); },
    moods: { "Russia's first": 'happy', 'And the port': 'happy' }
  },
  'Secret Police Officer': {
    skin: 'light', jaw: 'gaunt', nose: 'hooked', hair: BLACK, lidded: true, thick: true, eyeW: 9,
    body: B => { kaftan(['#0c0c14', '#24242c', '#44444c'], '#8c8498')(B); B.L('#a8a4bc', [[30, 66], [46, 78], [62, 66]], 2); },
    hat: (H, h) => { sleek(H, h); tricorn(['#0c0c14', '#24242c', '#44444c'], '#a8a4bc')(H, h); },
    item: B => { B.L('#2a1224', [[80, 92], [82, 62]], 5); B.O('#fff0a0', 82, 62, 3); },
    moods: { 'The Chancery': 'angry', 'Move along': 'angry' }
  },
  'Noblewoman': {
    skin: 'light', jaw: 'soft', nose: 'small', hair: ['#321a20', '#5c3428', '#8a5434', '#b88050'], female: true, earring: '#fffaf0',
    body: B => { gown(['#1c4c3c', '#2c8058', '#54ac74'], '#fffaf0')(B); B.B('#fffaf0', [[30, 66], [38, 62], [46, 68], [54, 62], [62, 66], [54, 74], [46, 72], [38, 74]]); },
    hat: (H, h) => { bun(H, h); H.L('#d8402c', [[44, 14], [56, 12]], 3); H.O('#fffaf0', 70, 14, 2); },
    moods: { 'At weddings': 'happy', 'Now women': 'happy' }
  },
  'Noble in a Wig': {
    skin: 'light', jaw: 'long', nose: 'long', hair: BROWNWIG, moustache: true, iris: '#2c5080', eyeW: 9,
    body: B => { doublet(['#6c1420', '#a82830', '#d04850'])(B); ruff(B); },
    hat: (H, h) => { powder(h, '#14101a', 2)(H); },
    moods: { 'Ballet': 'happy', 'And scientific': 'happy' }
  },
  'Western Merchant': {
    skin: 'rosy', jaw: 'wide', nose: 'broad', hair: ['#4c3020', '#8a5434', '#a87c48', '#d8b078'], beard: 'goatee', thick: true,
    body: B => { kaftan(['#3c3424', '#6c5c38', '#94804c'], '#e8dcc0')(B); B.B('#fffaf0', [[34, 64], [46, 72], [58, 64], [52, 74], [40, 74]]); },
    hat: (H, h) => { shaggy(H, h); tricorn(['#24201c', '#40342c', '#5c4c40'], GOLD)(H, h); },
    item: B => { B.B('#c8a064', [[64, 72], [88, 74], [88, 92], [64, 92]]); B.L('#8a5434', [[64, 78], [88, 80]], 2); for (const x of [70, 76, 82]) B.O('#e8c474', x, 72, 3, 2); }
  },
  'Grumbling Priest': {
    skin: 'tan', jaw: 'gaunt', nose: 'hooked', hair: GREY, beard: 'long', old: true, thick: true,
    body: habit(['#0c0c14', '#24242c', '#44444c']),
    hat: kamilavka(['#0c0c14', '#24242c', '#48485c'], true),
    item: B => holy(B, '#c8c4dc', 46, 84),
    moods: { 'A priest once': 'angry', 'Beards cut': 'angry' }
  },
  // ------------------------------------------------------------ the court
  'Catherine the Great': {
    skin: 'light', jaw: 'soft', nose: 'straight', hair: POWDER, female: true, earring: '#fffaf0', lidded: true,
    body: B => { gown(['#14385c', '#24609c', '#4888cc'], '#fffaf0')(B); B.L('#d8a020', [[16, 74], [72, 92]], 5); B.O('#c8262c', 58, 88, 3); },
    hat: crownP(POWDER),
    item: B => beads(B, ['#fffaf0'], 2.2, 7),
    moods: { 'I am Catherine': 'happy', 'I read': 'happy', 'You have seen': 'happy', 'And that rift': 'angry', 'Russia is': 'happy' }
  },
  'French Philosopher': {
    skin: 'light', jaw: 'narrow', nose: 'hooked', hair: POWDER, glasses: '#4c3020', eyeW: 9, lidded: true, old: true,
    body: B => { plain(['#14101a', '#2c2430', '#483c50'], '#fffaf0')(B); B.B('#fffaf0', [[36, 66], [46, 76], [56, 66], [52, 82], [40, 82]]); },
    hat: (H, h) => { H.cut(23); for (const [x, y] of [[23, 34], [24, 44], [69, 36], [70, 46]]) H.O(h[2], x, y, 3.8, 3.2); felt(['#4c1420', '#8c2838', '#c04858'])(H, h); },
    item: B => { B.P('#4c1c20', [[56, 70], [84, 66], [86, 88], [58, 92]]); B.P('#e8dcc0', [[59, 73], [82, 69], [83, 86], [60, 89]]); B.L('#2a1224', [[62, 78], [78, 75]]); },
    moods: { 'An enlightened': 'happy', 'But what does': 'worried', 'She set up': 'sad' }
  },
  'Radishchev': {
    skin: 'light', jaw: 'long', nose: 'straight', hair: ['#241a14', '#4c3828', '#7c5c40', '#a88868'], lidded: true, thick: true,
    body: plain(['#1c2430', '#34445c', '#586c88'], '#fffaf0'),
    hat: (H, h) => { neat(H, h); H.B(h[1], [[60, 22], [70, 30], [72, 54], [66, 60], [64, 40]]); },
    item: B => { B.P('#fff4e0', [[56, 74], [82, 70], [84, 90], [58, 92]]); B.L('#2a1224', [[62, 78], [78, 76]]); B.L('#2a1224', [[62, 84], [78, 82]]); },
    moods: { 'I have seen': 'sad', 'After the French': 'sad', 'I am Radishchev': 'angry' }
  },
  'Emelian Pugachev': {
    skin: 'tan', jaw: 'square', nose: 'broad', hair: BLACK, beard: 'full', thick: true, lidded: true,
    body: B => { kaftan(['#4c1420', '#8c2838', '#b84450'], '#c8c4dc')(B); B.L('#2a1224', [[16, 70], [68, 92]], 4); B.O(GOLD, 42, 80, 3); },
    hat: kolpak(['#1c1c44', '#34348c', '#5c5cc0'], ['#14101a', '#3c3240', '#6c5c70']),
    item: B => { B.L('#6c4420', [[8, 92], [18, 60]], 4); B.O('#c8c4dc', 18, 58, 4); },
    moods: { 'I am Pugachev': 'angry', 'I promised': 'happy', 'The peasants still': 'sad' }
  },
  'General': {
    skin: 'tan', jaw: 'square', nose: 'straight', hair: POWDER, moustache: 'big', thick: true, old: true,
    body: uniform(['#1c3424', '#2c5c3c', '#488058'], GOLD),
    hat: (H, h) => { sleek(H, h); tricorn(['#14101a', '#2c2430', '#483c50'], GOLD, '#fffaf0')(H, h); },
    item: B => { B.O('#c8262c', 22, 82, 3); B.O(GOLD, 22, 82, 1.6); },
    moods: { 'We beat': 'happy', 'The Black Sea': 'happy' }
  },
  'Envoy to Poland': {
    skin: 'tan', jaw: 'long', nose: 'long', hair: ['#14101a', '#2c2430', '#483c50', '#6c5c70'], moustache: true, lidded: true, eyeW: 9,
    body: kaftan(['#3c1424', '#6c2038', '#94384c'], '#e8dcc0', ['#3c2a1c', '#ece4d8', '#fffaf0']),
    hat: (H, h) => { powder(h, '#6c2038', 0)(H); },
    item: B => scroll(B, 62, 66, '#c8262c'),
    moods: { 'In Poland': 'angry', 'By 1795': 'sad' }
  },
  'Explorer': {
    skin: 'tan', jaw: 'wide', nose: 'broad', hair: BROWN, stubble: true, thick: true,
    body: B => { tunic(B, ['#3c2a1c', '#6a4c34', '#a07c58']); B.B('#ece4d8', [[18, 72], [26, 66], [38, 62], [46, 70], [54, 62], [66, 66], [74, 72], [60, 74], [46, 80], [32, 74]]); for (const x of [26, 34, 58, 66]) B.L('#fffaf0', [[x, 66], [x + 2, 71]], 2, 1); },
    hat: furCap(['#3c2a1c', '#6a4c34', '#a07c58'], ['#6c5c4c', '#d8ccb8', '#fffaf0']),
    item: B => { B.B('#3c2418', [[62, 74], [84, 70], [88, 82], [80, 92], [64, 90]]); B.L('#5c3c28', [[66, 78], [82, 76]]); },
    moods: { 'I am back': 'happy', 'Some of our': 'happy' }
  },
  'Courtier': {
    skin: 'rosy', jaw: 'round', nose: 'small', hair: ['#8c6c28', '#c8a448', '#e8d078', '#f8e8a8'], eyeW: 11, lidded: true,
    body: B => { doublet(['#2c4c6c', '#5c84b0', '#8cb4d8'])(B); B.L(GOLD, [[26, 70], [34, 92]], 2); B.L(GOLD, [[64, 70], [56, 92]], 2); },
    hat: (H, h) => { powder(h, '#2c2430', -3)(H); },
    moods: { 'The empress likes': 'happy' }
  },
  'Lady of the Court': {
    skin: 'rosy', jaw: 'narrow', nose: 'small', hair: POWDER, female: true, earring: '#fffaf0',
    body: B => { gown(['#8c3c58', '#d06c8c', '#f0a0b8'], '#fffaf0')(B); B.B('#fffaf0', [[28, 66], [36, 62], [46, 68], [56, 62], [64, 66], [56, 76], [46, 72], [36, 76]]); },
    hat: (H, h) => { powder(h, '#d06c8c', 3)(H); H.L('#fffaf0', [[54, 12], [64, 6], [72, 10]], 4, 1); H.O('#fffaf0', 36, 13, 2); },
    item: B => beads(B, ['#fffaf0'], 1.8, 8),
    moods: { 'Some landlords': 'worried' }
  },

  // townsfolk
  'Palace Secretary': folk('rosy narrow long fair gl', 'coat #a8487a #ffd25a', 'wig', 'book #3c4c7c', { 'Ivan the Great married t': 'happy' }),
  'Cathedral Deacon': folk('light long straight grey full mo lid', 'robe #2a2430 #5a4a6a', 'kamilavka+long #241c2c', 'cross'),
  'Tower Guard': folk('tan square broad dark bigmo thick', 'armor #b8312a #ffd25a', 'boyar+crop #3a3438 #6a4a30', 'axe', { 'After Ivan the Terrible ': 'sad' }),
  'Young Clerk': folk('light soft small brown goatee', 'robe #3f5a3a #ffd25a', 'boyar #6a4628 #8a6438', 'book #7a2a2a', { 'The Romanov family will ': 'worried' }),
  'Boyar Wife': folk('rosy round small auburn f ear lid', 'dress #d88aa8 #ffffff', 'flower+bun #ffd25a #c8262c', 'beads #ffd25a', { 'Tsar Ivan the Fourth had': 'sad' }),
  'Moscow Woman': folk('light round straight brown f', 'drape #3f6aa8 #c8a050', 'scarf #d84a3a #ffd25a', 'bread'),
  'Fur Trader': folk('rosy wide broad ginger bigmo', 'coat #2c2838 #8a5434', 'brim #22202e #7a5a3a', 'sack'),
  'Cossack Captain': folk('tan square hooked black bigmo thick', 'coat #3f5a8a #b8312a', 'papakha #2a2228', 'sword'),
  'Lord\'s Steward': folk('light narrow hooked dark mo lid', 'coat #3a4a3a #c9a860', 'cap #2c2a3a #8a7a5a', 'ledger #5a3a22', { 'Laws now let the master ': 'worried' }),
  'Peasant Boy': folk('tan round small fair child wide', 'round #c8b898 #b8312a', 'shaggy', 'bread', { 'Grandmother says peasant': 'sad' }),
  'Barn Keeper': folk('tan wide broad brown full mo', 'bands #e0d8c8 #b8312a', 'cap #6a5a4a #9a8a6a', 'sickle', { 'Most winters are hard he': 'sad' }),
  'Village Spinner': folk('light soft small fair f wide', 'apron #5a6a9a #ece6da', 'scarf+long #ece6da #b8312a', 'spindle', { 'We spin and carve at hom': 'sad' }),
  'Old Widow': folk('tan gaunt hooked grey f old lid', 'drape #b8463a #e8e0d0', 'scarf #e8c860 #7a5a3a', 'sheaf', { 'Pugachev promised an end': 'angry' }),
  'Service Noble': folk('light square straight auburn mo', 'coat #3f6a5a #ffd25a', 'tricorn #2a2430 #ffd25a', 'medal'),
  'Foreign Craftsman': folk('tan long long black goatee mo', 'apron #3f5a7a #8a5a3a', 'flat #7a2a3a', 'ruler'),
  'Navy Officer': folk('tan square straight brown jawbeard', 'uni #3f6aa8 #e8e0d0', 'bicorn #22202e #ffd25a', 'spyglass', { 'Peter built Russia its f': 'worried' }),
  'Court Lady': folk('rosy narrow small white f ear', 'dress #8ab0d8 #ffffff', 'updo', 'fan #ffd8e0', { 'Ballet came to us from t': 'sad', 'Christmas trees are a cu': 'happy' }),
  'Old Noble': folk('light wide hooked grey long mo old thick', 'robe #6a2a5a #c9a860', 'boyar #3a2a22 #6a4a30', 'staff'),
  'Visiting Thinker': folk('rosy gaunt long grey gl lid', 'coat #7a5a3a #f4f1e8', 'swept', 'paper', { 'She joined Prussia and A': 'sad' })
};

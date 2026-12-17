// Chapter 16's faces. Each has their own jaw, nose, headwear and one item that
// belongs to their job. Framing and emotions come from rig.js.

import { folk } from './townsfolk-late.js';
// ---------------------------------------------------------------- hair ramps
const BLACK = ['#140c18', '#2a1c2a', '#4c3844', '#7a6470'];
const BROWN = ['#321a20', '#5c3428', '#8a5434', '#b88050'];
const GREY = ['#4a3c4c', '#8a7c88', '#b8acb0', '#e4dcd8'];
const GINGER = ['#5c2420', '#9c4824', '#d0742c', '#f0a850'];
const FAIR = ['#6c4828', '#a87c38', '#d8b050', '#f8dc88'];
const GOLD = '#ffd25a';

// ---------------------------------------------------------------- clothes
// t is a ramp [shadow, main, light]
const tunic = (B, t) => {
  B.B(t[0], [[6, 92], [10, 76], [24, 66], [44, 63], [64, 66], [78, 75], [84, 92]]);
  B.B(t[1], [[16, 92], [18, 74], [30, 66], [52, 65], [70, 70], [80, 82], [80, 92]]);
  B.P(t[2], [[62, 68], [73, 74], [77, 84], [69, 78]]);
};
// East Asian wrap collar
const wrapRobe = t => B => {
  tunic(B, t);
  B.L('#efe2d4', [[34, 66], [46, 80], [52, 92]], 4);
  B.L(t[0], [[58, 66], [46, 80]], 3);
};
const plain = (t, collar = '#efe2d4') => B => { tunic(B, t); B.L(collar, [[35, 66], [45, 74], [56, 66]], 3); };
const doublet = t => B => {
  tunic(B, t);
  B.L(t[0], [[45, 72], [45, 92]], 2);
  for (const y of [76, 82]) B.O(GOLD, 48, y, 1.5);
  B.B('#c8b0b4', [[30, 66], [38, 62], [46, 66], [54, 62], [61, 67], [54, 74], [46, 70], [38, 74]]);
  B.B('#fff8ea', [[32, 65], [39, 63], [46, 67], [53, 63], [59, 66], [53, 71], [46, 68], [39, 71]]);
};
const armour = t => B => {
  tunic(B, t);
  B.B('#6c6880', [[22, 92], [24, 74], [36, 68], [46, 74], [56, 68], [68, 74], [70, 92]]);
  B.B('#a8a4bc', [[30, 92], [32, 76], [44, 74], [60, 74], [64, 92]]);
  B.L('#e4e0f0', [[56, 76], [59, 90]], 3);
  B.L('#4a4660', [[46, 74], [46, 92]]);
  for (const x of [28, 64]) B.O(GOLD, x, 76, 2);
};
const drape = (t, sash) => B => {
  tunic(B, t);
  B.B(sash[0], [[10, 92], [20, 72], [36, 66], [60, 92]]);
  B.B(sash[1], [[18, 92], [26, 72], [36, 68], [54, 92]]);
  B.L(GOLD, [[37, 67], [58, 92]], 2);
};
// samurai shoulders stick out like wings
const kamishimo = (robe, wing) => B => {
  wrapRobe(robe)(B);
  B.P(wing[0], [[2, 76], [34, 66], [40, 92], [16, 92]]);
  B.P(wing[1], [[6, 75], [32, 68], [36, 92], [20, 92]]);
  B.P(wing[0], [[86, 76], [57, 66], [52, 92], [74, 92]]);
  B.P(wing[1], [[82, 75], [58, 68], [56, 92], [72, 92]]);
  B.O('#efe2d4', 22, 80, 3);
};
const habit = t => B => {
  B.B(t[0], [[24, 68], [28, 52], [40, 62], [58, 54], [66, 68]]);   // hood lying back
  tunic(B, t);
  B.B(t[0], [[28, 66], [44, 80], [62, 66], [56, 64], [45, 72], [34, 64]]);
};

// ---------------------------------------------------------------- headwear
const turban = (t, band) => H => {
  H.cut(26);
  H.B(t[0], [[22, 31], [20, 18], [30, 8], [46, 4], [62, 8], [70, 18], [67, 31], [56, 27], [44, 25], [32, 27]]);
  H.B(t[1], [[30, 11], [46, 5], [62, 9], [69, 18], [66, 28], [58, 22], [46, 15]]);
  H.B(t[2], [[48, 7], [60, 9], [66, 15], [58, 13]]);
  H.L(t[0], [[22, 25], [34, 14], [48, 13], [62, 22], [67, 29]]);
  H.L(t[0], [[27, 12], [40, 9], [54, 12], [68, 21]]);
  if (band) H.L(band, [[23, 30], [33, 23], [46, 21], [58, 24], [66, 30]], 2);
};
const cap = (t, band) => H => {
  H.B(t[1], [[26, 29], [28, 17], [44, 12], [60, 17], [63, 29], [52, 25], [36, 25]]);
  H.B(t[2], [[44, 13], [57, 17], [59, 22], [46, 17]]);
  H.L(band || t[0], [[26, 28], [36, 24], [52, 24], [63, 28]], 3);
};
const hairCap = (H, h, low = 28) => {
  H.B(h[1], [[24, 38], [24, 22], [36, 13], [52, 13], [66, 22], [67, 40], [62, 38], [59, 27], [46, 23], [34, 24], [28, low + 2]]);
  H.L(h[2], [[34, 19], [46, 16], [58, 19]], 2);
  H.L(h[0], [[28, 24], [38, 19], [50, 19]]);
};
const short = (H, h) => hairCap(H, h);
const shaggy = (H, h) => { hairCap(H, h, 30); H.B(h[1], [[60, 24], [70, 34], [68, 48], [64, 44], [62, 34]]); H.L(h[1], [[34, 22], [31, 30]], 3, 1); H.L(h[1], [[44, 21], [40, 28]], 3, 1); };
const topknot = (H, h) => { H.O(h[1], 52, 8, 7, 6); H.O(h[2], 54, 6, 3, 2); H.L('#c8262c', [[46, 13], [58, 13]], 2); hairCap(H, h, 26); };
const chonmage = (H, h, shaved) => {
  H.B(shaved, [[28, 27], [36, 17], [50, 15], [62, 22], [62, 30], [46, 24]]);
  H.B(h[1], [[56, 18], [66, 24], [68, 44], [62, 46], [60, 32]]);
  H.L(h[1], [[62, 22], [54, 12], [40, 13]], 5, 3);
  H.L('#efe2d4', [[60, 19], [56, 15]], 3);
};
const bun = (H, h) => { H.O(h[1], 62, 16, 9, 8); H.O(h[2], 64, 13, 4, 2); hairCap(H, h, 27); };
const tonsure = (H, h) => {
  H.B(h[1], [[25, 36], [27, 27], [34, 28], [30, 34], [28, 42]]);
  H.B(h[1], [[58, 24], [67, 27], [68, 44], [62, 42], [62, 32]]);
  H.L(h[1], [[29, 27], [40, 22], [52, 22], [62, 27]], 4);
};
const sleek = (H, h) => { hairCap(H, h, 26); H.B(h[1], [[60, 26], [68, 30], [70, 54], [63, 52], [61, 36]]); };

// ---------------------------------------------------------------- the cast
export const CAST16 = {
  'Vasco da Gama': {
    skin: 'light', jaw: 'square', nose: 'hooked', hair: BLACK, beard: 'long', moustache: 'big', thick: true,
    body: B => { doublet(['#4c1018', '#8c1c28', '#b0303c'])(B); B.L(GOLD, [[26, 72], [38, 84], [52, 84], [66, 72]], 2); },
    hat: (H, h) => { sleek(H, h); H.B('#14101a', [[18, 26], [24, 13], [44, 8], [66, 13], [72, 24], [56, 22], [34, 22]]); H.L('#2c2430', [[30, 14], [46, 11], [62, 15]], 3); H.O(GOLD, 60, 20, 3); }
  },
  'Arab Merchant': {
    skin: 'tan', jaw: 'long', nose: 'hooked', hair: BLACK, beard: 'full', thick: true,
    body: plain(['#1c3c50', '#2c6470', '#48908c']),
    hat: H => { H.B('#d8ccc0', [[62, 24], [72, 34], [74, 62], [66, 70], [64, 44]]); H.B('#c8b0b4', [[22, 40], [24, 26], [30, 30], [28, 52]]); turban(['#8c6c8c', '#efe2d4', '#fff8ea'], '#c8463a')(H); },
    item: B => { B.B('#48b8b0', [[10, 74], [22, 74], [20, 82], [17, 84], [17, 88], [22, 90], [10, 90], [15, 88], [15, 84], [12, 82]]); B.L('#d8fff0', [[13, 76], [14, 81]], 2); B.L(GOLD, [[10, 74], [22, 74]]); }
  },
  'Indian Weaver': {
    skin: 'brown', jaw: 'soft', nose: 'small', hair: BLACK, female: true, earring: GOLD,
    body: drape(['#3c2a60', '#5c48a0', '#8474c8'], ['#0c6c5c', '#1c9c7c']),
    back: (H, h) => H.B(h[1], [[26, 20], [62, 18], [72, 40], [70, 68], [56, 66], [28, 56]]),
    hat: (H, h) => { bun(H, h); H.L(GOLD, [[44, 16], [44, 24]]); H.O('#c8262c', 42, 29, 1.6); },
    item: B => { B.L('#8a5434', [[76, 58], [70, 92]], 3); B.O('#fff8ea', 74, 68, 6, 9); B.L('#c8b0b4', [[70, 64], [78, 68]]); B.L('#c8b0b4', [[70, 70], [78, 74]]); }
  },
  'Chinese Trader': {
    skin: 'light', jaw: 'wide', nose: 'small', hair: BLACK, moustache: true, beard: 'goatee',
    body: wrapRobe(['#6c1830', '#a8283c', '#d0504c']),
    hat: (H, h) => { hairCap(H, h, 26); H.B('#24182c', [[24, 28], [27, 16], [44, 11], [61, 16], [65, 28], [52, 23], [36, 23]]); H.O('#c8262c', 44, 10, 3.5); H.L(GOLD, [[26, 27], [44, 22], [63, 27]]); },
    item: B => { B.B('#e8f0fc', [[70, 72], [86, 72], [83, 84], [78, 87], [73, 84]]); B.L('#2c58a8', [[71, 76], [85, 76]], 2); B.L('#2c58a8', [[75, 80], [78, 83], [81, 80]]); }
  },
  'Spice Seller': {
    skin: 'brown', jaw: 'wide', nose: 'broad', hair: GREY, old: true, female: true, earring: GOLD,
    body: drape(['#7c4418', '#c87824', '#e8a838'], ['#7c1c40', '#b83458']),
    hat: (H, h) => { hairCap(H, h, 28); H.B('#b83458', [[20, 40], [24, 16], [44, 9], [64, 16], [72, 44], [66, 60], [64, 30], [46, 20], [30, 26], [25, 44]]); H.L(GOLD, [[27, 28], [44, 19], [63, 27]]); },
    item: B => { B.B('#c8a064', [[68, 74], [86, 74], [88, 92], [66, 92]]); B.B('#a8341c', [[70, 75], [77, 68], [85, 75], [77, 78]]); B.O('#e85c24', 75, 72, 2); }
  },
  'Pilot from Malindi': {
    skin: 'deep', jaw: 'long', nose: 'broad', hair: GREY, beard: 'jaw', old: true, earring: GOLD,
    body: plain(['#18386c', '#2c5ca8', '#5088cc']),
    hat: turban(['#8c5424', '#d89c3c', '#f4c864'], '#2c5ca8'),
    item: B => { B.L('#8a5434', [[20, 66], [14, 84]]); B.P('#c89050', [[6, 80], [20, 78], [22, 90], [8, 92]]); B.L('#6c4420', [[10, 84], [18, 83]]); B.O(GOLD, 14, 85, 1.5); }
  },
  "Da Gama's Sailor": {
    skin: 'rosy', jaw: 'round', nose: 'broad', hair: GINGER, stubble: true,
    body: B => { tunic(B, ['#6c5440', '#a88860', '#cca878']); B.L('#6c3428', [[32, 68], [45, 78], [58, 68]], 3); },
    hat: (H, h) => { shaggy(H, h); H.B('#b0283a', [[24, 28], [27, 13], [46, 8], [64, 14], [68, 28], [50, 22], [34, 23]]); H.L('#d84c54', [[32, 14], [52, 11]], 2); H.L('#6c1428', [[25, 27], [44, 21], [66, 27]], 3); },
    item: B => { const cols = ['#48b8b0', '#c8463a', GOLD]; for (let i = 0; i < 9; i++) B.O(cols[i % 3], 24 + i * 5.2, 70 + Math.sin(i / 8 * Math.PI) * 13, 2.6); }
  },
  'Ivory Trader': {
    skin: 'deep', jaw: 'wide', nose: 'broad', hair: BLACK, moustache: true, beard: 'goatee', earring: GOLD,
    body: drape(['#6c1c20', '#a83028', '#d0582c'], ['#3c2418', '#6c4428']),
    hat: cap(['#1c4c3c', '#2c8058', '#54ac74'], GOLD),
    item: B => { B.L('#c8b0b4', [[82, 92], [80, 74], [72, 62], [62, 58]], 9, 2); B.L('#fff8ea', [[81, 90], [79, 74], [71, 63], [63, 59]], 5, 1); B.L(GOLD, [[76, 82], [87, 80]], 3); }
  },
  'Portuguese Captain': {
    skin: 'tan', jaw: 'square', nose: 'long', hair: BROWN, beard: 'jaw', moustache: 'big', thick: true,
    body: armour(['#5c1828', '#8c2838', '#b84450']),
    hat: (H, h) => { sleek(H, h); H.B('#6c6880', [[25, 28], [28, 14], [44, 7], [60, 14], [65, 28]]); H.L('#a8a4bc', [[34, 14], [46, 9], [58, 14]], 3); H.B('#8884a0', [[16, 27], [30, 24], [46, 27], [62, 23], [76, 26], [64, 32], [46, 32], [28, 33]]); H.L('#e4e0f0', [[46, 8], [46, 24]], 2); H.L('#c8463a', [[60, 14], [70, 6], [80, 8]], 4, 1); }
  },
  'Dock Hand': {
    skin: 'brown', jaw: 'square', nose: 'broad', hair: BLACK, stubble: true, thick: true,
    body: B => { tunic(B, ['#584438', '#8c7058', '#ac9070']); B.L('#4c3020', [[24, 68], [40, 92]], 4); },
    hat: (H, h) => { short(H, h); H.L('#d8a050', [[25, 29], [44, 22], [66, 28]], 5); H.L('#a87030', [[25, 31], [44, 24], [66, 30]]); },
    item: B => { for (const r of [13, 9, 5]) for (let i = 0; i < 20; i++) B.L(r === 9 ? '#a87c48' : '#c89c60', [[74 + Math.cos(i / 20 * 6.29) * r, 80 + Math.sin(i / 20 * 6.29) * r * 0.8], [74 + Math.cos((i + 1) / 20 * 6.29) * r, 80 + Math.sin((i + 1) / 20 * 6.29) * r * 0.8]], 3); }
  },
  'Factory Clerk': {
    skin: 'rosy', jaw: 'narrow', nose: 'long', hair: FAIR, glasses: '#6c4420', eyeW: 8,
    body: doublet(['#2c3424', '#4c5c38', '#6c8050']),
    hat: (H, h) => { sleek(H, h); cap(['#241c14', '#40342c', '#5c4c40'])(H); },
    item: B => { B.P('#7c3424', [[8, 74], [28, 72], [30, 92], [10, 92]]); B.P('#fff4e0', [[12, 76], [26, 75], [27, 90], [13, 90]]); for (const y of [79, 83, 87]) B.L('#8c6c8c', [[14, y], [24, y - 1]]); B.L('#e8f0fc', [[27, 88], [34, 74]], 3, 1); }
  },
  'Dutch Captain': {
    skin: 'rosy', jaw: 'gaunt', nose: 'long', hair: GINGER, beard: 'goatee', moustache: 'big', lidded: true, floats: true,
    body: doublet(['#24201c', '#40342c', '#5c4c40']),
    hat: (H, h) => { sleek(H, h); H.B('#1c1424', [[29, 24], [32, 3], [56, 2], [60, 24]]); H.P('#e8701c', [[30, 17], [59, 17], [60, 22], [29, 22]]); H.B('#2c2038', [[14, 27], [30, 21], [58, 21], [76, 27], [58, 29], [44, 27], [28, 30]]); },
    item: (B, H) => { H.L('#6c3c20', [[36, 58], [24, 64], [18, 62]], 3); H.B('#8a5434', [[14, 56], [22, 56], [21, 64], [15, 64]]); H.O('#d0ccdc', 17, 50, 3); H.O('#e8e4f0', 14, 43, 2); }
  },
  'Francis Xavier': {
    skin: 'light', jaw: 'narrow', nose: 'straight', hair: BROWN, beard: 'jaw', moustache: true,
    body: habit(['#140c18', '#2a2234', '#453a54']),
    hat: tonsure,
    item: B => { B.L('#6c4420', [[46, 72], [46, 90]], 4); B.L('#6c4420', [[39, 78], [53, 78]], 4); B.L('#c89050', [[46, 73], [46, 89]]); B.L('#c89050', [[40, 78], [52, 78]]); }
  },
  'Spanish Friar': {
    skin: 'tan', jaw: 'wide', nose: 'broad', hair: BLACK, stubble: true, old: true,
    body: habit(['#3c2418', '#6c4428', '#8c6038']),
    hat: tonsure,
    item: B => { for (let i = 0; i < 11; i++) B.O('#c89050', 30 + i * 3.4, 70 + Math.sin(i / 10 * Math.PI) * 14, 1.8); B.L('#e8b860', [[47, 84], [47, 92]], 2); B.L('#e8b860', [[43, 87], [51, 87]], 2); }
  },
  'Junk Captain': {
    skin: 'tan', jaw: 'square', nose: 'broad', hair: BLACK, moustache: 'big', beard: 'goatee', thick: true,
    body: plain(['#18303c', '#285060', '#3c7080'], '#c8a064'),
    hat: (H, h) => { topknot(H, h); H.L('#c8262c', [[25, 29], [44, 23], [65, 28]], 4); H.L('#c8262c', [[64, 28], [76, 36]], 3, 1); },
    item: B => { B.L('#6c4420', [[6, 92], [24, 70]], 6); B.L('#d8922c', [[18, 76], [24, 70]], 7); B.O('#9cd8f0', 25, 68, 3); }
  },
  'Cinnamon Peeler': {
    skin: 'brown', jaw: 'gaunt', nose: 'straight', hair: BLACK, moustache: true,
    body: B => { tunic(B, ['#584438', '#efe2d4', '#fff8ea']); B.L('#c8463a', [[20, 70], [34, 92]], 5); },
    hat: (H, h) => { sleek(H, h); bun(H, h); },
    item: B => { B.L('#7c3c1c', [[62, 92], [80, 66]], 5); B.L('#a85c28', [[68, 92], [84, 68]], 5); B.L('#c87c38', [[74, 92], [87, 72]], 5); for (const [x, y] of [[80, 66], [84, 68], [87, 72]]) B.O('#f4c890', x, y, 2); }
  },
  'English Trader': {
    skin: 'rosy', jaw: 'long', nose: 'straight', hair: BROWN, moustache: true, beard: 'goatee',
    body: doublet(['#3c1424', '#6c2038', '#94384c']),
    hat: (H, h) => { sleek(H, h); H.B('#24382c', [[24, 27], [28, 10], [46, 7], [62, 11], [66, 27]]); H.B('#345040', [[16, 29], [32, 22], [60, 22], [74, 28], [46, 30]]); H.L('#fff8ea', [[58, 20], [72, 8], [84, 12]], 5, 1); },
    item: B => { B.B('#c8463a', [[68, 76], [86, 74], [87, 88], [69, 90]]); B.L('#f4c864', [[69, 80], [86, 78]], 2); B.L('#f4c864', [[69, 85], [86, 83]], 2); }
  },
  'Matteo Ricci': {
    skin: 'light', jaw: 'long', nose: 'long', hair: BROWN, beard: 'long', moustache: true, iris: '#2c5080',
    body: wrapRobe(['#1c2c38', '#2c4454', '#446074']),
    hat: (H, h) => { sleek(H, h); H.P('#161c28', [[28, 24], [31, 7], [59, 6], [63, 24]]); H.P('#2c3848', [[34, 8], [56, 7], [59, 18], [35, 19]]); H.B('#161c28', [[6, 26], [22, 21], [68, 20], [86, 25], [68, 27], [46, 24], [22, 28]]); H.L(GOLD, [[31, 21], [46, 19], [61, 20]]); },
    item: B => { B.O('#d8922c', 16, 80, 10); B.O('#fff4e0', 16, 80, 7); B.L('#2a1224', [[16, 80], [16, 75]]); B.L('#2a1224', [[16, 80], [20, 82]]); B.O(GOLD, 16, 69, 2); }
  },
  'Palace Eunuch': {
    skin: 'light', jaw: 'soft', nose: 'small', hair: BLACK, lidded: true,
    body: plain(['#123c38', '#1c6458', '#30907c'], '#f4c864'),
    hat: (H, h) => { hairCap(H, h, 26); H.B('#1c1424', [[25, 28], [27, 16], [44, 12], [62, 16], [65, 28], [46, 23]]); H.B('#2c2038', [[38, 14], [40, 2], [56, 2], [60, 15]]); H.L(GOLD, [[27, 26], [45, 21], [64, 26]], 2); },
    item: B => { B.P('#8c2838', [[66, 74], [86, 74], [86, 92], [66, 92]]); B.L(GOLD, [[76, 74], [76, 92]], 3); B.L(GOLD, [[66, 82], [86, 82]], 3); B.L(GOLD, [[72, 68], [76, 74], [80, 68]], 2); }
  },
  'Chief Examiner': {
    skin: 'tan', jaw: 'gaunt', nose: 'straight', hair: GREY, beard: 'long', moustache: 'big', old: true, thick: true,
    body: wrapRobe(['#18142c', '#30284c', '#4c4070']),
    hat: (H, h) => { hairCap(H, h, 26); H.P('#1c1424', [[26, 27], [28, 8], [62, 8], [65, 27]]); H.L('#40304c', [[29, 12], [61, 12]], 3); H.L('#40304c', [[24, 8], [66, 8]], 4); H.O('#48b8b0', 44, 19, 3); },
    item: B => { B.L('#8a5434', [[70, 92], [82, 66]], 4); B.L('#2a1224', [[82, 66], [85, 58]], 6, 1); }
  },
  'Exam Candidate': {
    skin: 'light', jaw: 'narrow', nose: 'small', hair: BLACK, eyeW: 11,
    body: wrapRobe(['#6c7c90', '#a8bcc8', '#d0e0e8']),
    hat: (H, h) => { topknot(H, h); H.L(h[1], [[30, 26], [27, 40], [30, 46]], 2, 1); },
    item: B => { B.P('#fff4e0', [[6, 78], [30, 74], [32, 90], [8, 92]]); for (const y of [80, 84, 88]) B.L('#2a1224', [[10, y], [26, y - 3]]); B.O('#2a1224', 34, 86, 2.5); }
  },
  'Hill Farmer': {
    skin: 'tan', jaw: 'round', nose: 'broad', hair: BLACK, old: true, stubble: true,
    body: plain(['#4c5424', '#788038', '#9ca850'], '#c8a064'),
    hat: (H, h) => { short(H, h); H.P('#c89c50', [[12, 30], [44, 2], [78, 28], [46, 24]]); H.P('#e8c474', [[44, 3], [76, 27], [52, 22]]); for (const x of [22, 34, 56, 68]) H.L('#8c6830', [[44, 4], [x, 27]]); },
    item: B => { B.B('#f4c838', [[72, 68], [80, 66], [82, 84], [76, 90], [70, 84]]); for (let y = 71; y < 86; y += 4) B.L('#c8901c', [[72, y], [80, y - 1]]); B.L('#5c8c30', [[70, 92], [68, 76]], 5, 1); B.L('#5c8c30', [[78, 92], [86, 72]], 5, 1); }
  },
  'Silver Merchant': {
    skin: 'light', jaw: 'wide', nose: 'straight', hair: BLACK, moustache: true, lidded: true,
    body: wrapRobe(['#4c2850', '#784080', '#a064a8']),
    hat: cap(['#1c1424', '#342844', '#544468'], GOLD),
    item: B => { B.B('#8c8ca8', [[64, 80], [72, 76], [78, 82], [84, 76], [88, 82], [82, 90], [68, 90]]); B.B('#e4e4f4', [[70, 79], [76, 84], [82, 80], [80, 86], [70, 86]]); B.D('#ffffff', 72, 80, 2, 2); }
  },
  'Storyteller': {
    skin: 'tan', jaw: 'gaunt', nose: 'hooked', hair: GREY, beard: 'wisp', moustache: true, old: true,
    body: wrapRobe(['#6c3418', '#a85824', '#d08438']),
    hat: (H, h) => { sleek(H, h); cap(['#3c2418', '#6c4428', '#8c6038'])(H); },
    item: B => { B.P('#fff4e0', [[6, 76], [34, 68], [38, 80], [10, 90]]); B.L('#8c2838', [[6, 74], [11, 92]], 4); B.L('#8c2838', [[34, 66], [39, 82]], 4); B.L('#8c6c8c', [[14, 80], [30, 75]]); }
  },
  'Scholar-Gentry Official': {
    skin: 'light', jaw: 'round', nose: 'small', hair: BLACK, moustache: true, beard: 'goatee', lidded: true,
    body: wrapRobe(['#18386c', '#24549c', '#3c7cc4']),
    hat: (H, h) => { hairCap(H, h, 26); H.B('#1c1424', [[27, 27], [29, 11], [44, 7], [60, 11], [64, 27], [46, 22]]); H.B('#2c2038', [[62, 16], [84, 12], [86, 20], [64, 24]]); H.B('#2c2038', [[30, 16], [8, 12], [6, 20], [28, 24]]); },
    item: B => { B.B('#fff4e0', [[4, 78], [16, 66], [30, 76], [18, 88]]); for (const [x, y] of [[8, 74], [16, 68], [25, 74]]) B.L('#8a5434', [[18, 88], [x, y]]); B.L('#5c8c30', [[8, 77], [16, 72], [26, 77]], 2); }
  },
  "Shogun's Magistrate": {
    skin: 'light', jaw: 'square', nose: 'straight', hair: BLACK, thick: true, lidded: true,
    body: kamishimo(['#2c3440', '#4c5866', '#6c7c8c'], ['#48586c', '#72849a']),
    hat: (H, h) => chonmage(H, h, '#c89480'),
    item: B => { B.L('#2a1224', [[62, 92], [82, 70]], 7); B.L(GOLD, [[64, 89], [80, 72]]); }
  },
  'Dutch Merchant': {
    skin: 'rosy', jaw: 'round', nose: 'long', hair: FAIR, moustache: true, iris: '#2c5080',
    body: doublet(['#3c3424', '#6c5c38', '#94804c']),
    hat: (H, h) => { shaggy(H, h); H.B('#241c30', [[28, 24], [30, 9], [58, 8], [62, 24]]); H.B('#3c3048', [[12, 28], [30, 20], [60, 20], [78, 26], [60, 29], [44, 26], [26, 30]]); },
    item: B => { B.P('#8a5434', [[68, 76], [86, 74], [87, 90], [69, 92]]); B.L(GOLD, [[68, 82], [87, 80]], 2); B.O(GOLD, 77, 81, 2.5); }
  },
  'Old Samurai': {
    skin: 'tan', jaw: 'gaunt', nose: 'hooked', hair: GREY, beard: 'wisp', moustache: 'big', old: true, thick: true,
    body: kamishimo(['#2c2420', '#4c4038', '#6c5c50'], ['#3c1c24', '#64303c']),
    hat: (H, h) => { chonmage(H, h, '#b87c5c'); H.L('#d8685c', [[53, 46], [60, 55]]); },
    item: B => { B.L('#2a1224', [[6, 92], [20, 62]], 5); B.L(GOLD, [[14, 76], [23, 80]], 3); B.L('#c8463a', [[16, 71], [20, 63]], 5); }
  },
  'Gunsmith': {
    skin: 'tan', jaw: 'wide', nose: 'broad', hair: BLACK, stubble: true, thick: true,
    body: B => { wrapRobe(['#282430', '#48424c', '#68606c'])(B); B.P('#6c4428', [[26, 80], [64, 80], [68, 92], [22, 92]]); B.L('#4c2c18', [[28, 80], [36, 66]], 3); },
    hat: (H, h) => { short(H, h); H.L('#efe2d4', [[25, 29], [44, 22], [66, 28]], 6); H.L('#c8b0b4', [[25, 31], [44, 24], [66, 30]]); H.L('#efe2d4', [[64, 27], [76, 34]], 4, 1); },
    item: (B, H) => { B.L('#4a4660', [[72, 92], [84, 58]], 6); B.L('#a8a4bc', [[72, 90], [83, 60]], 2); B.O('#2a1224', 84, 58, 2); H.L('#6c4c50', [[52, 51], [57, 49]], 2, 1); }
  },
  "Daimyo's Retainer": {
    skin: 'tan', jaw: 'round', nose: 'small', hair: BLACK, stubble: true,
    body: kamishimo(['#1c3430', '#2c544c', '#44786c'], ['#20282c', '#384448']),
    hat: (H, h) => chonmage(H, h, '#c89480'),
    item: B => { B.L('#6c4420', [[80, 92], [72, 56]], 3); B.B('#c8262c', [[58, 50], [78, 46], [82, 62], [62, 66]]); B.O('#fff8ea', 70, 56, 5); }
  },
  'Japanese Doctor': {
    skin: 'light', jaw: 'soft', nose: 'small', hair: BLACK, glasses: '#4c3020', eyeW: 9, female: false,
    body: wrapRobe(['#3c4c38', '#5c7450', '#7c9c6c']),
    hat: (H, h) => { sleek(H, h); H.O(h[1], 56, 11, 6, 5); },
    item: B => { B.P('#2c5080', [[6, 74], [30, 72], [32, 90], [8, 92]]); B.P('#fff4e0', [[10, 76], [28, 75], [29, 87], [11, 88]]); B.L('#8c6c8c', [[19, 76], [20, 87]]); B.O('#c8463a', 15, 81, 2.5); }
  },
  'Chinese Ship Captain': {
    skin: 'tan', jaw: 'long', nose: 'straight', hair: GREY, moustache: 'big', beard: 'wisp', old: true,
    body: wrapRobe(['#4c1c20', '#783030', '#a04c40']),
    hat: (H, h) => { hairCap(H, h, 26); H.L(h[1], [[64, 30], [72, 46], [70, 70]], 7, 3); H.B('#1c2838', [[23, 28], [27, 14], [46, 10], [62, 15], [67, 28], [46, 23]]); H.L('#c8463a', [[25, 27], [45, 21], [65, 27]], 2); H.O('#c8463a', 45, 10, 3); },
    item: B => { B.L('#6c4420', [[8, 90], [30, 76]], 7); B.L(GOLD, [[8, 90], [13, 87]], 8); B.L(GOLD, [[27, 78], [32, 75]], 8); B.O('#9cd8f0', 32, 75, 3); }
  },
  'Lacquer Seller': {
    skin: 'light', jaw: 'soft', nose: 'small', hair: BLACK, female: true,
    body: wrapRobe(['#2c2c58', '#444490', '#6868bc']),
    hat: (H, h) => { bun(H, h); H.L('#c8262c', [[56, 12], [72, 18]], 2); H.O(GOLD, 73, 18, 2); },
    item: B => { B.B('#8c1c20', [[66, 74], [88, 74], [84, 86], [77, 89], [70, 86]]); B.L('#2a1224', [[67, 74], [87, 74]], 3); B.L(GOLD, [[70, 79], [77, 82], [84, 79]]); }
  },

  // townsfolk
  'Arab Glass Seller': folk('tan long hooked black full mo', 'vest #7a2f3a #e8dcc0', 'turban #efe6d8 #7a2f3a', 'glass'),
  'Cloth Seller': folk('brown soft small black bigmo', 'plain #f4f1e8 #e8dcc0', 'pagri #e8802e #2f7a5a', 'cloth #d8602c'),
  'East African Trader': folk('deep wide broad black jawbeard', 'drape #e8dcc0 #d6432e', 'cap #2f6a5a #e8c450', 'tusk'),
  'Old Pilot': folk('brown gaunt straight white long mo old', 'robe #f1ece0 #2f5fa8', 'turban #2f5fa8 #f1ece0', 'scroll #2f5fa8'),
  'Town Elder': folk('brown round broad grey bigmo old', 'drape #f1ece0 #d8a838', 'pagri #c8262c #ffd25a', 'staff'),
  'Fort Commander': folk('light square hooked black full mo thick', 'armor #5a1e22 #ffd25a', 'morion', 'sword'),
  'Sentry': folk('light narrow straight ginger stubble', 'round #8a6a4a #e8dcc0', 'cap #b8312a #e8dcc0', 'spear'),
  'Old Gunner': folk('rosy wide long grey jawbeard mo old', 'armor #5a3a3a #c9ccd6', 'flat #6a6270', 'rope'),
  'Malay Villager': folk('tan round broad black wide', 'bands #6a7a4a #e8c450', 'straw #d8c08a', 'hoe'),
  'Warehouse Keeper': folk('light soft small brown mo gl', 'round #34303e #ffffff', 'brim #22202e #7a2a3a', 'ledger'),
  'Mission Friar': folk('light round long brown jawbeard mo', 'habit #6a4a32', 'tonsure', 'book #3a2a22'),
  'Dock Worker': folk('brown square broad black stubble thick', 'vest #a8845a #c8b890', 'band+shaggy #c8262c', 'sack'),
  'Lookout': folk('rosy gaunt small fair wide', 'bands #8a6a4a #b8312a', 'cap #3f5a8a #e8dcc0', 'spyglass'),
  'Captured Englishman': folk('rosy long straight auburn goatee mo', 'coat #5a2a3a #c8b890', 'brim #3a2a22 #8a7a5a'),
  'Temple Storyteller': folk('tan soft small white long mo old', 'wrap #5a7a5a #d8c8a0', 'skull #5a3a22 #e8c474', 'fan #e8c474'),
  'Porcelain Maker': folk('light narrow small black', 'apron #6a5a4a #a89878', 'topknot', 'pot #d8e8f8'),
  'Exam Proctor': folk('light square straight dark goatee mo lid thick', 'round #a8242a #ffd25a', 'ming #241c2c', 'scroll'),
  'Young Official': folk('light soft straight black mo', 'round #2a3a6a #ffd25a', 'ming #34283c', 'fan #f4ead0'),
  'Retainer': folk('light long hooked black thick', 'wrap #3a4a6a #c8262c', 'topknot', 'sword'),
  'Temple Scholar': folk('light gaunt long black old gl bald', 'wrap #4a5a6a #d8d0c0', 'bald', 'box #5a3a22'),
  'Chinese Shopkeeper': folk('light wide broad black bigmo', 'wrap #3a4a6a #c8b890', 'skull #2c2a3a #c8262c', 'purse'),
  'Town Magistrate': folk('light long long grey goatee mo lid', 'vest #2a2a3a #7a6a5a', 'eboshi #1a1018', 'fan #c8b890'),
  'Dutch Clerk': folk('rosy round small fair gl', 'coat #2a3a2a #e8e0d0', 'brim+long #22202e #5a6a4a', 'ledger #7a2a2a')
};

// Shared by the other chapters' faces (cast/*.js).
export { BLACK, BROWN, GREY, GINGER, FAIR, GOLD, tunic, wrapRobe, plain, doublet, armour, drape, kamishimo, habit, turban, cap, hairCap, short, shaggy, topknot, chonmage, bun, tonsure, sleek };

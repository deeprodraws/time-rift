// Chapter 18's faces. Framing and emotions come from rig.js, shared clothes and
// hair from cast16.js. moods: how a line starts -> which face (else neutral).
import { SKINS, INK } from '../rig.js';
import { BLACK, BROWN, GREY, GINGER, FAIR, GOLD, tunic, wrapRobe, plain, armour, drape, turban, cap, hairCap, short, shaggy, bun } from '../cast16.js';
import { folk } from '../townsfolk-late.js';

const SILVER = '#d0ccdc';
const AUBURN = ['#401814', '#782c1c', '#a84824', '#d87840'];
const WHITE = ['#6c5c70', '#b8acb8', '#e4dcd8', '#fffaf0'];

// ---------------------------------------------------------------- clothes
// A European coat open over a shirt, with lapels and buttons.
const coat = (t, neck = '#fff8ea', button = GOLD) => B => {
  tunic(B, t);
  B.B(neck, [[34, 66], [44, 63], [56, 66], [50, 80], [46, 92], [41, 80]]);
  B.P(t[0], [[30, 66], [37, 65], [45, 84], [45, 92], [39, 92], [33, 76]]);
  B.P(t[2], [[62, 66], [54, 65], [47, 84], [47, 92], [53, 92], [60, 76]]);
  for (const y of [79, 86]) { B.O(button, 33, y, 1.6); B.O(button, 61, y, 1.6); }
};
// A soldier's jacket: standing collar, brass buttons, two white cross belts.
const military = (t, collar, belts = true) => B => {
  tunic(B, t);
  if (belts) { B.L('#fff4e0', [[22, 73], [56, 92]], 5); B.L('#fff4e0', [[70, 73], [34, 92]], 5); B.O(GOLD, 45, 85, 3.2); }
  B.B(collar, [[33, 64], [45, 70], [58, 64], [59, 71], [45, 77], [32, 71]]);
  for (const y of [79, 89]) B.O(GOLD, 46, y, 1.5);
};
// robe with an open waistcoat over it
const vested = (robe, vest) => B => {
  wrapRobe(robe)(B);
  B.B(vest[0], [[14, 92], [20, 73], [33, 66], [38, 80], [36, 92]]);
  B.B(vest[1], [[20, 92], [23, 75], [32, 69], [35, 82], [33, 92]]);
  B.B(vest[0], [[78, 92], [72, 73], [58, 66], [52, 80], [54, 92]]);
  B.B(vest[1], [[72, 92], [69, 75], [60, 69], [55, 82], [57, 92]]);
  B.L(GOLD, [[33, 67], [38, 80], [36, 92]]); B.L(GOLD, [[58, 67], [52, 80], [54, 92]]);
};
const tie = (B, col) => { B.L(col, [[40, 68], [45, 72], [50, 68]], 3); B.L(col, [[45, 72], [43, 80]], 4, 2); B.L(col, [[45, 72], [49, 79]], 3, 2); };
const pearls = (B, n = 13) => { for (let i = 0; i < n; i++) B.O('#fff8ea', 27 + i * 36 / (n - 1), 69 + Math.sin(i / (n - 1) * Math.PI) * 13, 2); };

// ---------------------------------------------------------------- face marks
const freckles = (H, col) => { for (const [x, y] of [[52, 49], [55, 47], [57, 50], [31, 48], [33, 50], [46, 47]]) H.D(col, x, y); };
const lines = (H, col) => { H.L(col, [[47, 49], [52, 54], [52, 60]]); H.L(col, [[59, 39], [63, 37]]); };
const mole = (H, x, y) => H.D('#4a2030', x, y, 2, 2);
const sideburn = (H, h, low = 50) => H.B(h[1], [[58, 25], [63, 29], [63, low - 6], [61, low], [59, low - 4], [60, 35]]);
const sweat = (H, x, y) => { H.B('#9cd8f0', [[x, y - 4], [x + 3, y + 2], [x, y + 4], [x - 3, y + 2]]); H.D('#ffffff', x - 1, y + 1); };
const thinMoustache = (H, col) => { H.L(col, [[35, 54], [39, 52], [42, 52]], 1); H.L(col, [[43, 52], [47, 51], [51, 54]], 2, 1); };

// ---------------------------------------------------------------- headwear
// short hair that follows the skull and goes round the back of the ear
const neat = (H, h) => {
  hairCap(H, h, 26);
  H.B(h[1], [[56, 22], [65, 24], [68, 33], [66, 39], [63, 35], [60, 36], [59, 41], [57, 37], [57, 28]]);
  H.B(h[1], [[65, 34], [70, 37], [70, 48], [66, 55], [62, 54], [66, 50], [68, 42]]);
};
// three cornered hat of the 1750s
const tricorn = (c, trim) => H => {
  H = H.fit();
  H.cut(24);
  H.B(c[1], [[27, 24], [29, 11], [44, 6], [59, 10], [63, 23]]);
  H.P(c[0], [[11, 18], [30, 22], [46, 17], [62, 21], [79, 14], [71, 28], [55, 26], [44, 29], [33, 26], [19, 28]]);
  H.L(trim, [[11, 18], [30, 22], [46, 17], [62, 21], [79, 14]], 2);
  H.L(c[2], [[34, 10], [46, 8], [56, 11]], 2);
};
// tall hat of the 1800s
const topHat = (c, band) => H => {
  H = H.fit();
  H.cut(23);
  H.P(c[1], [[26, 25], [23, 6], [68, 5], [65, 25]]);
  H.P(c[2], [[55, 7], [65, 7], [63, 19], [55, 19]]);
  H.P(band, [[25, 16], [66, 15], [65, 22], [26, 23]]);
  H.B(c[0], [[11, 28], [26, 21], [46, 20], [66, 20], [81, 25], [66, 29], [46, 26], [25, 30]]);
};
// white pith helmet with a brass spike
const sunHelmet = (c, band) => H => {
  H = H.fit();
  H.cut(23);
  H.B(c[1], [[19, 29], [24, 16], [34, 9], [46, 8], [58, 10], [67, 17], [73, 31], [58, 24], [42, 22], [30, 24]]);
  H.B(c[2], [[44, 9], [57, 11], [65, 17], [50, 14]]);
  H.L(band, [[25, 21], [40, 16], [54, 16], [68, 23]], 3);
  H.L(c[0], [[19, 29], [30, 24], [42, 22], [58, 24], [73, 31]], 2);
  H.P(GOLD, [[43, 9], [45, 5], [47, 9]]);
  H.O(GOLD, 37, 14, 3);
};
// wide soft felt or straw hat
const slouch = (c, band) => H => {
  H = H.fit();
  H.cut(23);
  H.B(c[1], [[27, 24], [28, 10], [38, 5], [45, 9], [53, 5], [62, 11], [63, 24]]);
  H.L(c[0], [[45, 9], [46, 16]], 2);
  H.P(band, [[27, 18], [63, 18], [63, 24], [27, 24]]);
  H.B(c[1], [[8, 29], [22, 22], [44, 21], [66, 20], [84, 22], [72, 29], [56, 26], [40, 25], [22, 29]]);
  H.L(c[2], [[14, 26], [30, 22], [52, 22], [80, 22]], 2);
  H.L(c[0], [[9, 30], [24, 29], [44, 25], [70, 29]]);
};
// a knitted cap with a turned-up edge
const watchCap = c => H => {
  H = H.fit();
  H.cut(23);
  H.B(c[1], [[24, 27], [25, 14], [38, 7], [55, 8], [68, 15], [70, 30], [46, 22]]);
  H.B(c[2], [[46, 9], [58, 11], [66, 17], [52, 15]]);
  H.L(c[0], [[24, 27], [36, 22], [52, 21], [69, 29]], 6);
  for (let x = 28; x < 66; x += 5) H.D(c[2], x, x < 36 ? 23 : x < 56 ? 20 : 23, 1, 3);
};
// naval officer's peaked cap
const peaked = H => {
  H = H.fit();
  H.cut(23);
  H.B('#f1ece0', [[21, 18], [30, 8], [52, 6], [70, 14], [66, 22], [46, 18], [28, 22]]);
  H.L('#22304a', [[26, 23], [44, 19], [65, 23]], 6);
  H.B('#14101a', [[20, 28], [28, 24], [44, 23], [50, 25], [36, 28], [24, 31]]);
  H.O(GOLD, 40, 19, 3); H.L(GOLD, [[28, 26], [44, 22], [63, 27]]);
};
// a Javanese headcloth: fitted, patterned, knotted behind
const blangkon = (c, dot) => H => {
  H = H.fit();
  H.cut(24);
  H.O(c[1], 67, 31, 5, 4);
  H.B(c[1], [[24, 30], [25, 17], [36, 10], [52, 10], [64, 18], [67, 31], [55, 25], [44, 22], [32, 24]]);
  H.L(c[2], [[30, 16], [44, 12], [58, 16]], 2);
  H.L(c[0], [[25, 28], [40, 18], [62, 26]], 2);
  for (const [x, y] of [[32, 18], [40, 14], [50, 13], [58, 18], [46, 18], [54, 23], [36, 21], [63, 25]]) H.D(dot, x, y, 2, 1);
};
// a jewel and an upright feather pinned on a turban
const plume = (H, feather, jewel = '#48b8b0') => {
  H.L(feather, [[40, 16], [39, 9], [46, 7]], 5, 1);
  H.L('#fff8ea', [[41, 15], [41, 10]]);
  H.O(GOLD, 40, 18, 4); H.O(jewel, 40, 18, 2);
};
// the sprigged ring of hair Zulu married men wore
const isicoco = (H, ring = '#201420', shine = '#5c4858') => {
  H.L(ring, [[29, 20], [36, 12], [48, 10], [58, 14], [61, 21]], 6, 6);
  H.L(shine, [[36, 11], [47, 9], [56, 12]], 2);
};

export default {
  // ------------------------------------------------------------ Batavia, 1750s
  'Company Agent': {
    skin: 'light', jaw: 'wide', nose: 'straight', hair: FAIR, lidded: true, eyeW: 9,
    body: coat(['#141c34', '#22304a', '#3c5080']),
    hat: (H, h) => { neat(H, h); tricorn(['#14101a', '#2c2430', '#4a4050'], GOLD)(H); H.L('#bc7058', [[38, 63], [48, 63]]); },
    item: B => { B.P('#5a2a1e', [[60, 72], [86, 68], [88, 90], [62, 92]]); B.P('#fff4e0', [[63, 74], [83, 71], [84, 86], [65, 89]]); for (const y of [77, 81, 85]) B.L('#8c6c8c', [[67, y], [80, y - 2]]); B.L(SILVER, [[84, 90], [72, 64]], 2, 1); },
    moods: { 'Welcome to Batavia, head': 'happy', 'The directors at home wa': 'worried', 'And yet here we are, mas': 'surprised', 'You have heard all three': 'happy', 'So now you know. We neve': 'worried', 'Take this. It fell out o': 'happy' }
  },
  'Mataram Courtier': {
    skin: 'brown', jaw: 'soft', nose: 'small', hair: BLACK, lidded: true, moustache: true, earring: GOLD,
    body: vested(['#3c2018', '#6a3a2a', '#8c5440'], ['#8c6420', '#c9a23a']),
    hat: blangkon(['#20142c', '#3a2a4a', '#5c487c'], '#c9a23a'),
    item: B => { B.B('#2f5fa8', [[4, 74], [10, 62], [22, 58], [32, 64], [18, 80]]); for (const p of [[6, 72], [12, 63], [22, 60], [30, 64]]) B.L('#f4f1e8', [[18, 80], p]); B.L('#8a5230', [[18, 80], [14, 92]], 3); },
    moods: { 'The sultans of Mataram o': 'sad', 'Then our princes fought ': 'sad', 'Every quarrel over the t': 'worried' }
  },
  'Company Soldier': {
    skin: 'brown', jaw: 'square', nose: 'broad', hair: BLACK, thick: true,
    body: B => { military(['#1c3460', '#2f5fa8', '#5088cc'], '#f1ece0', false)(B); B.L('#c8262c', [[20, 72], [52, 92]], 7); B.L('#801c28', [[18, 76], [46, 92]], 2); },
    hat: (H, h) => { short(H, h); sideburn(H, h, 44); H.L('#c8262c', [[25, 28], [36, 21], [50, 19], [66, 27]], 7); H.L('#e85c50', [[30, 22], [46, 17], [60, 21]], 2); H.B('#c8262c', [[64, 24], [76, 28], [74, 40], [68, 34]]); H.L('#bc6c48', [[55, 46], [60, 52]]); },
    item: B => { B.L('#6c4420', [[70, 92], [79, 68]], 7); B.L('#6c6880', [[78, 72], [85, 46]], 4); B.L(SILVER, [[79, 68], [85, 48]]); B.O(GOLD, 76, 76, 2.5); },
    moods: { 'It is our order and disc': 'happy', 'March, drill, march agai': 'sad' }
  },
  'Letter Clerk': {
    skin: 'light', jaw: 'narrow', nose: 'long', hair: BROWN, eyeW: 11,
    body: coat(['#3c2c24', '#5a4a3a', '#7c6850'], '#fff8ea', SILVER),
    hat: (H, h) => { neat(H, h); H.L(h[1], [[66, 44], [74, 56], [72, 66]], 6, 2); H.L(INK, [[64, 48], [72, 46]], 3); tricorn(['#241810', '#3a2a22', '#5c4434'], '#c8a064')(H); freckles(H, '#bc7058'); H.L('#fff8ea', [[62, 40], [73, 22], [82, 12]], 4, 1); },
    item: B => { B.P('#f4ead0', [[5, 76], [32, 72], [34, 90], [8, 92]]); B.L('#c8b080', [[5, 76], [20, 84], [32, 72]]); B.O('#b8312a', 20, 84, 3.5); },
    moods: { 'A letter home takes mont': 'sad', 'So our commanders do as ': 'worried', 'I am still waiting for a': 'sad' }
  },
  'Company Mapmaker': {
    skin: 'rosy', jaw: 'soft', nose: 'hooked', hair: GREY, beard: 'full', old: true, glasses: '#8a6a2a', iris: '#2c5080',
    body: coat(['#1c3428', '#3a5a4a', '#587c68'], '#fff8ea', SILVER),
    hat: (H, h) => { H.cut(25); H.B(h[1], [[57, 24], [68, 30], [70, 50], [62, 46], [60, 34]]); H.B(h[1], [[24, 26], [30, 28], [28, 36], [30, 43], [26, 42], [23, 33]]); H.B('#22202e', [[20, 28], [23, 14], [40, 8], [60, 9], [72, 20], [68, 30], [56, 24], [38, 22]]); H.B('#3c3850', [[30, 13], [46, 10], [62, 14], [48, 15]]); H.O('#c8262c', 44, 9, 3); },
    item: B => { B.L('#c8a878', [[6, 90], [34, 68]], 12); B.L('#f4ead0', [[7, 88], [33, 68]], 8); B.L('#7a9a6a', [[14, 82], [20, 80], [24, 75]], 3); B.L('#3a6a9a', [[12, 86], [30, 72]]); B.O('#8a6a4a', 34, 68, 5.5); B.O('#e8d8a8', 34, 68, 2.5); },
    moods: { 'Every few years I paint ': 'surprised', 'Help me set the story st': 'worried', 'Neatly done. Go and tell': 'happy' }
  },
  'Dutch Merchant': {
    skin: 'rosy', jaw: 'wide', nose: 'broad', hair: WHITE, moustache: true, eyeW: 8, brow: '#a87c48',
    body: coat(['#4c1824', '#7a2f3a', '#a04854']),
    hat: (H, h) => { neat(H, h); H.O(h[2], 63, 33, 4.5, 2.6); H.O(h[3], 62, 32, 2, 1); tricorn(['#14101a', '#2c2430', '#4a4050'], SILVER)(H); H.L('#c46c60', [[40, 63], [46, 66], [54, 61]]); },
    item: B => { B.B('#7a5a2a', [[68, 76], [72, 70], [80, 70], [84, 76], [88, 86], [80, 92], [68, 90], [64, 84]]); B.L(GOLD, [[69, 75], [83, 75]], 3); B.O(GOLD, 74, 83, 3.5); B.O('#fff2b0', 73, 82, 1.2); },
    moods: { 'We built a little Hollan': 'happy', 'It was a mistake. Half m': 'worried', 'I am moving to a villa o': 'worried', 'All three chests at the ': 'happy', 'Open rooms catch the bre': 'happy', 'I wear a sarong at home ': 'happy' }
  },
  'Porter': {
    skin: 'tan', jaw: 'long', nose: 'broad', hair: BLACK, stubble: true, old: true,
    body: plain(['#8c7458', '#c9b48a', '#e4d4ac'], '#8c6c50'),
    hat: (H, h) => { short(H, h); H.L('#f1ece0', [[24, 29], [36, 21], [52, 20], [66, 27]], 8); H.L('#c8b0b4', [[26, 30], [44, 23], [66, 31]]); H.B('#f1ece0', [[62, 24], [74, 24], [70, 34]]); },
    item: B => { B.B('#4c2c18', [[56, 62], [86, 56], [90, 80], [60, 84]]); B.P('#7a4a2a', [[59, 64], [85, 59], [87, 77], [62, 81]]); B.L('#2a2a34', [[58, 70], [88, 64]], 3); B.L('#2a2a34', [[68, 61], [71, 82]], 2); B.L('#2a2a34', [[79, 59], [82, 80]], 2); B.O(GOLD, 74, 68, 2.5); B.L('#aa5e48', [[62, 92], [66, 82], [72, 79]], 7, 5); },
    moods: { 'For the villa? Here, tak': 'worried', 'The Dutch work hard in t': 'happy' }
  },
  "Merchant's Wife": {
    skin: 'tan', jaw: 'round', nose: 'small', hair: BLACK, female: true, earring: GOLD,
    body: B => { tunic(B, ['#c8b8a8', '#f1ece0', '#fffaf0']); B.L('#c9a23a', [[34, 65], [45, 80], [45, 92]], 3); B.L('#c9a23a', [[57, 65], [45, 80]], 3); B.L('#2f6a5a', [[14, 78], [28, 70], [62, 92]], 9); B.L('#48907c', [[16, 76], [28, 69], [58, 88]], 2); B.O(GOLD, 45, 80, 3); },
    back: (H, h) => { H.O(h[1], 66, 48, 10, 11); H.O(h[2], 68, 44, 4, 3); },
    hat: (H, h) => { hairCap(H, h, 26); H.L(GOLD, [[60, 44], [76, 38]], 2); for (const [x, y] of [[64, 24], [69, 30], [70, 38]]) { H.O('#fff8ea', x, y, 3.4); H.O(GOLD, x, y, 1.2); } },
    item: B => { B.L('#2c6c34', [[76, 92], [74, 70]], 2); B.L('#2c6c34', [[76, 92], [84, 76]], 2); B.L('#4c9c4c', [[76, 84], [68, 80]], 4, 1); for (const [x, y, r] of [[73, 68, 6], [84, 74, 5]]) { B.O('#b8243c', x, y, r); B.O('#e85c6c', x + 1, y - 1, r * 0.5); B.O('#801c2c', x, y, 1.4); } },
    moods: { 'All three chests are her': 'happy', 'He eats our food and has': 'happy', 'Mind the roses. I plante': 'worried' }
  },
  'Javanese Noble': {
    skin: 'tan', jaw: 'long', nose: 'straight', hair: BLACK, moustache: true, eyeW: 9, lidded: true,
    body: B => { vested(['#20142c', '#3a2a5a', '#5c4884'], ['#8c6420', '#c9a23a'])(B); B.L('#c8262c', [[24, 90], [66, 84]], 5); },
    hat: H => { blangkon(['#241418', '#4c2c28', '#74483c'], '#e8dcc0')(H); H.L(GOLD, [[26, 28], [36, 24], [52, 23], [64, 29]], 2); H.O(GOLD, 42, 23, 2.6); },
    item: B => { B.L('#8c6420', [[72, 92], [76, 78]], 8); B.L('#6c3c20', [[76, 78], [78, 66], [86, 60]], 8, 5); B.L(GOLD, [[68, 80], [84, 82]], 4); B.O('#c8262c', 76, 81, 2); B.D('#c89050', 78, 66, 2, 4); },
    moods: { 'The Dutch sit at the ver': 'sad', 'At the highest level, ea': 'worried', 'Do you know the words fo': 'happy' }
  },
  'Royal Messenger': {
    skin: 'brown', jaw: 'narrow', nose: 'small', hair: BLACK, eyeW: 12,
    body: B => { plain(['#7c3418', '#b8582a', '#d87c40'], '#f4c864')(B); B.L('#4c3020', [[22, 70], [62, 92]], 5); },
    hat: (H, h) => { shaggy(H, h); H.L(GOLD, [[25, 29], [36, 22], [50, 20], [66, 27]], 6); H.L(GOLD, [[64, 26], [78, 30]], 4, 1); sweat(H, 24, 36); },
    item: B => { B.L('#c8b080', [[58, 90], [86, 70]], 10); B.L('#f4ead0', [[60, 87], [84, 70]], 6); B.L('#b8312a', [[70, 76], [76, 85]], 4); B.O('#b8312a', 75, 85, 3); },
    moods: { 'News from the south! Sul': 'surprised', 'The Dutch have ordered t': 'worried', 'I have run all the way. ': 'worried' }
  },

  // ------------------------------------------------------------ Plassey, 1757
  'Robert Clive': {
    skin: 'rosy', jaw: 'wide', nose: 'long', hair: WHITE, brow: '#5c3428', thick: true, lidded: true,
    body: B => { coat(['#6c141c', '#b8242c', '#dc4844'])(B); B.L('#8c6c24', [[20, 73], [60, 92]], 8); B.L(GOLD, [[20, 72], [60, 91]], 5); },
    hat: (H, h) => { neat(H, h); H.O(h[2], 63, 34, 5, 2.8); H.O(h[3], 62, 33, 2.4, 1); H.L(h[0], [[59, 36], [67, 35]]); H.L(INK, [[66, 52], [74, 62]], 5, 2); tricorn(['#14101a', '#2c2430', '#4a4050'], GOLD)(H); H.L('#c46c60', [[37, 64], [48, 65]]); mole(H, 56, 55); },
    item: B => { B.L('#2a1224', [[74, 92], [78, 80]], 9); B.L('#4c2c18', [[78, 78], [81, 64]], 6); for (const y of [68, 72, 76]) B.L(GOLD, [[76, y], [83, y + 1]]); B.L(GOLD, [[67, 75], [88, 82]], 4); B.L(GOLD, [[69, 75], [69, 66], [75, 61], [81, 62]], 2); B.O(GOLD, 82, 61, 4.5); B.D('#fff2b0', 80, 59, 2, 2); },
    moods: { 'Now the prize is Bengal,': 'worried', 'A battle is won before i': 'happy', 'You have seen how it wor': 'happy', 'June 23, 1757. His allie': 'happy', 'Bengal and Bihar are our': 'happy', 'They will call it a vict': 'happy' }
  },
  'Sepoy': {
    skin: 'brown', jaw: 'round', nose: 'straight', hair: BLACK, moustache: true,
    body: military(['#6c141c', '#b8242c', '#dc4844'], '#22304a'),
    hat: H => { turban(['#141c34', '#22304a', '#3c5484'], '#f1ece0')(H); H.O(GOLD, 42, 19, 3); },
    item: B => { B.L('#6c4420', [[8, 92], [18, 68]], 7); B.L('#6c6880', [[17, 72], [24, 46]], 4); B.L(SILVER, [[18, 68], [24, 48]]); B.O(GOLD, 14, 78, 2.5); },
    moods: { 'The French thought of it': 'happy', 'Better weapons and brigh': 'happy' }
  },
  "Clive's Spy": {
    skin: 'tan', jaw: 'gaunt', nose: 'hooked', hair: BLACK, moustache: 'big', stubble: true, lidded: true, eyeW: 8,
    body: B => { wrapRobe(['#26262e', '#4a4a52', '#66666e'])(B); B.B('#3a3a44', [[20, 72], [36, 66], [46, 78], [58, 66], [72, 74], [64, 92], [28, 92]]); },
    back: H => H.B('#26262e', [[20, 26], [40, 8], [64, 12], [76, 34], [76, 66], [60, 70], [28, 60]]),
    hat: H => { H.B('#3a3a44', [[21, 42], [20, 22], [32, 9], [50, 6], [66, 14], [74, 32], [72, 60], [64, 62], [63, 40], [56, 25], [42, 22], [30, 25], [26, 34]]); H.L('#5c5c68', [[30, 14], [50, 9], [66, 18]], 2); H.L('#26262e', [[27, 33], [32, 26], [44, 23], [57, 27], [63, 40], [63, 58]], 3); },
    item: B => { B.B('#6e3040', [[6, 80], [16, 76], [26, 80], [28, 92], [6, 92]]); B.P('#f4ead0', [[8, 70], [28, 66], [32, 80], [12, 85]]); B.L('#c8b080', [[9, 71], [22, 76], [28, 66]]); B.O('#4c1824', 22, 76, 2.5); B.L('#aa5e48', [[10, 88], [22, 82]], 5, 3); },
    moods: { 'For months I have told C': 'happy', 'The nawab\'s own best spy': 'happy', 'You never saw me. I was ': 'worried' }
  },
  'Hindu Banker': {
    skin: 'brown', jaw: 'round', nose: 'broad', hair: BLACK, moustache: 'big', old: true, earring: GOLD,
    body: B => { vested(['#c8b8a8', '#f1ece0', '#fffaf0'], ['#8c5424', '#c98a3a'])(B); B.L(GOLD, [[30, 70], [46, 86], [62, 70]], 2); },
    hat: H => { turban(['#801c28', '#c8262c', '#e85c50'], GOLD)(H); H.L('#c8262c', [[64, 24], [74, 34], [72, 50]], 6, 2); H.L('#fff4e0', [[43, 26], [44, 31]], 2); H.D('#c8262c', 43, 29, 2, 3); },
    item: B => { B.B('#8c6438', [[64, 80], [70, 70], [80, 70], [86, 80], [88, 90], [64, 92]]); B.L('#4c3020', [[70, 74], [80, 74]], 3); for (const [x, y] of [[68, 70], [75, 66], [82, 69]]) { B.O(GOLD, x, y, 4, 3); B.D('#fff2b0', x - 1, y - 1, 2, 1); } },
    moods: { 'The nawab owes us money,': 'angry', 'So we are paying for Cli': 'happy', 'A loan to Clive is the b': 'angry' }
  },
  'Siraj ud-daula': {
    skin: 'tan', jaw: 'soft', nose: 'straight', hair: BLACK, eyeW: 12, earring: '#fff8ea',
    body: B => { vested(['#14483c', '#2f7a5a', '#4ca078'], ['#8c6420', '#e0b040'])(B); pearls(B); B.O('#c8262c', 45, 83, 3.4); },
    hat: (H, h) => { sideburn(H, h, 46); turban(['#8c6c8c', '#efe2d4', '#fff8ea'], GOLD)(H); plume(H, '#2f7a5a', '#c8262c'); for (const x of [28, 34, 52, 60]) H.O('#fff8ea', x, x < 40 ? 24 : 24, 1.4); thinMoustache(H, h[1]); },
    item: B => { B.L(SILVER, [[10, 92], [6, 70], [14, 56]], 5, 1); B.L(GOLD, [[4, 82], [20, 78]], 4); B.L(GOLD, [[12, 82], [14, 92]], 5); B.O('#48b8b0', 12, 81, 2.2); },
    moods: { 'I am Siraj ud-daula, naw': 'worried', 'If these British win, th': 'worried', 'My generals are loyal. A': 'worried' }
  },
  "The Nawab's General": {
    skin: 'tan', jaw: 'square', nose: 'hooked', hair: BLACK, beard: 'jaw', thick: true,
    body: armour(['#30143c', '#5a2a6a', '#80448c']),
    hat: (H, h) => { sideburn(H, h); turban(['#8c6420', '#c9a23a', '#f4d870'], '#5a2a6a')(H); H.L(SILVER, [[44, 9], [44, 4]], 3, 1); H.O(SILVER, 44, 9, 3); H.L('#aa5e48', [[52, 29], [58, 37]]); },
    item: B => { B.O('#4c2c18', 75, 79, 13, 13); B.O('#8c5434', 75, 79, 11, 11); for (const [x, y] of [[70, 74], [80, 74], [70, 84], [80, 84]]) { B.O(GOLD, x, y, 2.4); B.D('#fff2b0', x - 1, y - 1); } },
    moods: { 'Loyal? Me? Completely. I': 'happy', '...Out of interest, how ': 'surprised', 'I shall watch the battle': 'worried' }
  },
  'French Officer': {
    skin: 'light', jaw: 'narrow', nose: 'long', hair: BLACK, moustache: true, iris: '#2c5080',
    body: B => { coat(['#b8acb8', '#f1ece0', '#fffaf0'], '#2f5fa8', GOLD)(B); B.P('#2f5fa8', [[30, 66], [37, 65], [45, 84], [45, 92], [39, 92], [33, 76]]); B.P('#4c7cc4', [[62, 66], [54, 65], [47, 84], [47, 92], [53, 92], [60, 76]]); B.B(SILVER, [[37, 68], [46, 71], [54, 68], [46, 76]]); B.O(GOLD, 74, 71, 7, 3); },
    hat: (H, h) => { neat(H, h); H.L(h[1], [[65, 46], [73, 58]], 6, 3); H.L('#2f5fa8', [[64, 48], [72, 46]], 3); tricorn(['#14101a', '#22202e', '#3c3850'], '#f1ece0')(H); H.O('#f1ece0', 62, 16, 4); H.O('#2f5fa8', 62, 16, 1.8); },
    item: B => { B.L('#4c2c18', [[6, 92], [20, 78]], 9); B.L('#8c5434', [[18, 80], [31, 67]], 7); for (const [x, y] of [[18, 80], [31, 67]]) B.L(GOLD, [[x - 3, y - 3], [x + 3, y + 3]], 3); B.O('#9cd8f0', 33, 65, 3); },
    moods: { 'We French command some o': 'happy', 'In Europe, in the Caribb': 'worried', 'You look clever. Tell me': 'happy', 'If Clive wins here, he b': 'worried' }
  },

  // ------------------------------------------------------------ Calcutta, 1830s
  'Thomas Macaulay': {
    skin: 'light', jaw: 'round', nose: 'straight', hair: BROWN, lidded: true, thick: true,
    body: B => { coat(['#14101a', '#2c2838', '#46425c'], '#fff8ea', '#8c88a0')(B); B.B('#fff8ea', [[34, 62], [45, 69], [56, 62], [53, 74], [45, 78], [37, 74]]); B.L('#c8b0b4', [[45, 70], [45, 77]]); },
    hat: (H, h) => { neat(H, h); sideburn(H, h, 52); topHat(['#14101a', '#22202e', '#453a54'], '#7a2f3a')(H); H.L('#bc7058', [[38, 63], [47, 62]]); },
    item: B => { B.P('#5a1c24', [[58, 68], [86, 64], [89, 90], [61, 92]]); B.P('#8c2838', [[61, 70], [84, 67], [86, 86], [64, 89]]); B.L(GOLD, [[63, 74], [83, 71]], 2); B.L(GOLD, [[64, 83], [84, 80]], 2); B.O(GOLD, 73, 77, 2.4); },
    moods: { 'Thomas Babington Macaula': 'happy', 'My books are on the dock': 'happy', 'Three books on the schoo': 'happy', 'English is now the langu': 'happy', 'We hope to turn out Engl': 'happy' }
  },
  'Dock Porter': {
    skin: 'deep', jaw: 'square', nose: 'broad', hair: BLACK, moustache: 'big', thick: true,
    body: B => { plain(['#a89878', '#e8dcc0', '#fff8e0'], '#7a6a52')(B); B.L('#4c3020', [[20, 72], [52, 92]], 4); },
    hat: (H, h) => { short(H, h); turban(['#7c3418', '#b8582a', '#e08844'])(H); H.B('#b8582a', [[62, 26], [76, 36], [70, 52], [65, 38]]); },
    item: B => { const c = [['#8c2838', '#b0404c'], ['#2f5a4a', '#48806c'], ['#2a3a6a', '#44589c']]; [68, 76, 84].forEach((y, i) => { B.P(c[i][0], [[61 + i, y], [87 - i, y - 1], [87 - i, y + 7], [61 + i, y + 8]]); B.L('#f4ead0', [[63 + i, y + 5], [85 - i, y + 4]], 2); B.L(c[i][1], [[63 + i, y + 1], [85 - i, y]]); }); B.L('#c8a064', [[74, 66], [75, 92]], 2); },
    moods: { 'Mister Macaulay\'s books?': 'happy', 'Indian ports like this o': 'happy' }
  },
  'Schoolmaster': {
    skin: 'brown', jaw: 'long', nose: 'long', hair: GREY, beard: 'full', old: true, glasses: '#c8a050',
    body: vested(['#c8b8a8', '#f1ece0', '#fffaf0'], ['#24304c', '#3a4a6a']),
    hat: turban(['#8c6c8c', '#efe2d4', '#fff8ea'], '#3a4a6a'),
    item: B => { B.P('#8a5230', [[3, 68], [33, 65], [35, 90], [5, 92]]); B.P('#3a3a46', [[6, 71], [30, 69], [32, 86], [8, 88]]); B.L('#f4f1e8', [[10, 76], [16, 72], [16, 82]]); B.L('#f4f1e8', [[21, 76], [27, 75]]); B.L('#f4f1e8', [[21, 80], [27, 79]]); },
    moods: { 'Three English books. Mis': 'happy', 'Ah, the books. Now, clas': 'happy', 'Full marks. You may take': 'happy', 'No lessons without books': 'worried', 'Be punctual. Exercise. R': 'worried' }
  },
  'Ram Mohan Roy': {
    skin: 'tan', jaw: 'wide', nose: 'straight', hair: BLACK, moustache: true, iris: '#4c2818',
    body: B => { wrapRobe(['#3c2418', '#5a3a2a', '#7c5440'])(B); B.L('#8c6420', [[14, 92], [22, 74], [34, 66]], 12); B.L('#c9a23a', [[16, 92], [24, 74], [34, 67]], 8); B.L('#801c28', [[20, 90], [28, 73], [35, 69]], 2); },
    hat: (H, h) => { H.B(h[1], [[56, 26], [66, 26], [70, 50], [64, 58], [58, 48], [60, 36]]); sideburn(H, h); H.B('#8c6c8c', [[17, 27], [22, 15], [42, 7], [62, 9], [74, 21], [72, 30], [58, 24], [42, 21], [28, 25]]); H.B('#efe2d4', [[20, 23], [28, 13], [46, 9], [62, 12], [72, 22], [58, 19], [40, 17]]); H.L('#fff8ea', [[30, 13], [48, 10], [62, 13]], 2); H.L('#8c6c8c', [[24, 22], [46, 15], [70, 25]]); H.L('#c9a23a', [[20, 26], [42, 20], [58, 23], [71, 29]], 2); },
    item: B => { B.P('#2a3a2c', [[61, 70], [86, 68], [88, 90], [63, 92]]); B.P('#3c5c44', [[64, 72], [83, 70], [85, 87], [66, 89]]); B.L('#f4ead0', [[85, 70], [87, 89]], 3); B.L(GOLD, [[68, 77], [80, 76]], 2); B.L('#aa5e48', [[58, 92], [64, 84], [70, 84]], 6, 4); },
    moods: { 'Sati is the burning of a': 'sad', 'Do you know the words of': 'happy', 'A custom is not right ju': 'angry' }
  },
  'Old Company Clerk': {
    skin: 'light', jaw: 'gaunt', nose: 'hooked', hair: WHITE, beard: 'jaw', old: true, eyeW: 8, bald: true,
    body: coat(['#2c2c20', '#4a4a3a', '#686850'], '#e8e0d0', SILVER),
    hat: (H, h) => {   // bald on top, short white hair at the sides
      H.B(h[1], [[25, 27], [30, 29], [28, 35], [29, 40], [26, 38], [24, 33]]);
      H.B(h[1], [[62, 24], [66, 30], [66, 36], [62, 35], [60, 29]]);
      H.L(h[2], [[26, 30], [27, 36]]); H.L(h[2], [[63, 27], [64, 33]]);
      H.L('#fff0d8', [[44, 15], [53, 17], [57, 21]], 3, 1); H.O('#bc7058', 36, 19, 1.5); H.L('#bc7058', [[38, 27], [50, 25]]);
    },
    item: B => { B.P('#3c2418', [[3, 74], [34, 68], [37, 90], [6, 92]]); B.P('#fff4e0', [[6, 76], [20, 73], [22, 88], [8, 89]]); B.P('#f4e4c4', [[21, 73], [32, 71], [34, 86], [23, 88]]); B.L('#4c3020', [[20, 73], [22, 89]], 2); for (const y of [79, 82, 85]) { B.L('#8c6c8c', [[9, y], [18, y - 1]]); B.L('#8c6c8c', [[24, y - 1], [30, y - 2]]); } },
    moods: { 'They cheated the Company': 'sad', 'English novelists made f': 'happy' }
  },
  'Company Judge': {
    skin: 'rosy', jaw: 'long', nose: 'straight', hair: WHITE, old: true, brow: '#8a7c88', thick: true, lidded: true,
    body: B => { tunic(B, ['#100c14', '#1e1e26', '#383844']); B.L('#b8312a', [[30, 66], [38, 92]], 6); B.L('#b8312a', [[60, 66], [54, 92]], 6); B.P('#fffaf0', [[39, 65], [45, 69], [42, 86], [36, 84]]); B.P('#fffaf0', [[47, 69], [53, 65], [56, 84], [49, 86]]); },
    back: (H, h) => H.B(h[1], [[20, 24], [44, 8], [70, 20], [76, 52], [70, 66], [58, 56], [26, 56], [18, 48]]),
    hat: (H, h) => { H.B(h[2], [[23, 34], [24, 18], [36, 10], [54, 10], [66, 20], [70, 40], [62, 40], [59, 27], [44, 23], [30, 26], [28, 34]]); for (const [x, y] of [[24, 34], [23, 43], [24, 52], [66, 30], [69, 39], [70, 48], [68, 57], [63, 62]]) { H.O(h[2], x, y, 5, 4.4); H.L(h[1], [[x - 4, y + 1], [x, y + 3], [x + 3, y]]); } for (const x of [32, 41, 50, 59]) { H.L(h[1], [[x - 3, 17], [x, 14], [x + 3, 17]]); H.L(h[3], [[x - 3, 21], [x, 19], [x + 3, 21]]); } },
    item: B => { B.L('#4c2414', [[76, 92], [72, 72]], 5); B.L('#8c4c24', [[62, 74], [84, 66]], 11); B.L('#c87c38', [[63, 71], [81, 65]], 2); B.L(GOLD, [[67, 66], [71, 78]], 2); B.L(GOLD, [[76, 63], [80, 75]], 2); },
    moods: { 'Lord Cornwallis cleaned ': 'happy', 'He tidied the courts and': 'worried', 'Order in my court. And i': 'angry' }
  },
  'Evangelical Missionary': {
    skin: 'light', jaw: 'narrow', nose: 'straight', hair: GINGER, iris: '#3c6c4c', eyeW: 11,
    body: B => { tunic(B, ['#14101a', '#22202e', '#3c3850']); B.B('#fffaf0', [[34, 63], [45, 69], [56, 63], [55, 70], [45, 74], [35, 70]]); B.P('#fffaf0', [[40, 71], [44, 72], [42, 82], [37, 80]]); B.P('#fffaf0', [[46, 72], [50, 71], [53, 80], [48, 82]]); },
    hat: (H, h) => { neat(H, h); sideburn(H, h, 54); topHat(['#14101a', '#22202e', '#3c3850'], '#100c14')(H); freckles(H, '#bc7058'); },
    item: B => { B.P('#3c2418', [[60, 70], [86, 68], [88, 90], [62, 92]]); B.P('#6c4428', [[63, 72], [84, 70], [85, 87], [65, 89]]); B.L(GOLD, [[74, 73], [75, 86]], 3); B.L(GOLD, [[68, 78], [81, 77]], 3); },
    moods: { 'For years the Company wo': 'sad', 'We Evangelicals led the ': 'happy', 'Schools first, I say. Ev': 'happy' }
  },
  'Utilitarian Thinker': {
    skin: 'rosy', jaw: 'gaunt', nose: 'small', hair: AUBURN, moustache: 'big', glasses: '#4c4458', iris: '#2c5080',
    body: B => { coat(['#1c3420', '#3a5a3a', '#5a805a'], '#f4e4c4')(B); tie(B, '#c8463a'); },
    hat: (H, h) => { shaggy(H, h); topHat(['#2c1c14', '#5a4a3a', '#7c6850'], '#22202e')(H); },
    item: B => { B.L('#4c3020', [[2, 91], [38, 91]], 3); B.P('#2a2a34', [[6, 76], [26, 76], [26, 86], [6, 86]]); B.P('#8c2838', [[24, 68], [35, 68], [35, 86], [24, 86]]); B.L('#2a2a34', [[11, 76], [10, 66]], 5); B.L(GOLD, [[7, 66], [14, 66]], 2); B.L(GOLD, [[6, 80], [26, 80]], 2); for (const x of [11, 21, 31]) { B.O('#48424c', x, 87, 4.2); B.O(GOLD, x, 87, 1.4); } },
    moods: { 'We also think British wa': 'happy', 'Railways! Telegraph line': 'surprised' }
  },
  'Company Resident': {
    skin: 'light', jaw: 'square', nose: 'long', hair: BLACK, moustache: true, lidded: true, eyeW: 9,
    body: B => { military(['#141c34', '#22304a', '#3c5080'], '#c8262c', false)(B); B.L(GOLD, [[32, 72], [45, 78], [59, 72]], 2); for (const x of [17, 73]) B.O(GOLD, x, 73, 6, 3); },
    hat: (H, h) => { neat(H, h); sideburn(H, h, 54); topHat(['#141c34', '#22304a', '#3c5080'], GOLD)(H); H.L('#bc7058', [[55, 45], [59, 50]]); },
    item: B => { B.P('#fff4e0', [[60, 68], [84, 64], [88, 88], [64, 92]]); for (const y of [72, 76, 80]) B.L('#8c6c8c', [[65, y], [82, y - 3]]); B.O('#b8242c', 75, 86, 4.5); B.L('#b8242c', [[75, 88], [72, 92]], 3); B.L('#b8242c', [[76, 88], [81, 92]], 3); },
    moods: { 'Where does each thing be': 'happy', 'A prince may do as he li': 'happy' }
  },
  'Land Surveyor': {
    skin: 'rosy', jaw: 'round', nose: 'straight', hair: BROWN, stubble: true, iris: '#2c5080',
    body: B => { coat(['#8c7458', '#c9b48a', '#e4d4ac'], '#e8e0d0', '#6c4420')(B); B.L('#6c4420', [[24, 70], [50, 92]], 4); },
    hat: (H, h) => { shaggy(H, h); slouch(['#8c7c58', '#e8dcc0', '#fff8e0'], '#7a6a52')(H); freckles(H, '#c46c60'); },
    item: B => { B.L('#c8262c', [[84, 92], [78, 56]], 5); B.L('#fff4e0', [[82, 82], [80, 72]], 5); B.O(GOLD, 78, 55, 3); for (const [rx, ry, col] of [[14, 11, '#6c6880'], [9, 7, '#d0ccdc']]) for (let i = 0; i < 14; i += 1) { const a = i / 14 * 6.29, b = (i + 0.7) / 14 * 6.29; B.L(col, [[71 + Math.cos(a) * rx, 80 + Math.sin(a) * ry], [71 + Math.cos(b) * rx, 80 + Math.sin(b) * ry]], i % 2 ? 4 : 2); } },
    moods: { 'We are measuring every f': 'happy', 'Hold the end of this cha': 'worried' }
  },

  // ------------------------------------------------------------ Delhi, 1857
  'Rebel Sepoy': {
    skin: 'brown', jaw: 'wide', nose: 'long', hair: BLACK, beard: 'full', thick: true, iris: '#3c1c10',
    body: B => { military(['#6c141c', '#b8242c', '#dc4844'], '#f1ece0', false)(B); B.L('#c9a23a', [[18, 76], [66, 92]], 7); },
    hat: H => { turban(['#8c6c8c', '#efe2d4', '#fff8ea'], '#b8242c')(H); },
    item: B => { B.L('#6c4420', [[70, 92], [80, 66]], 7); B.L('#48424c', [[79, 70], [86, 44]], 4); B.L(SILVER, [[80, 68], [86, 46]]); for (const y of [72, 84]) B.L(GOLD, [[71, y], [84, y + 3]], 2); B.P('#f4ead0', [[58, 72], [64, 70], [68, 82], [62, 84]]); B.L('#8c6c5c', [[60, 75], [66, 73]]); },
    moods: { 'The new Enfield rifles c': 'angry', 'Cow fat pollutes a high-': 'angry', 'Men who refused the rifl': 'angry', 'You have heard them. The': 'worried', 'We hold Delhi today. I d': 'worried' }
  },
  'Angry Prince': {
    skin: 'tan', jaw: 'narrow', nose: 'hooked', hair: BLACK, moustache: 'big', thick: true, earring: '#48b8b0',
    body: B => { vested(['#4c143c', '#7a2f6a', '#a04c8c'], ['#8c6420', '#e0b040'])(B); B.L('#c8262c', [[31, 68], [45, 82], [60, 68]], 3); B.O(GOLD, 45, 82, 4); B.O('#48b8b0', 45, 82, 2); },
    hat: (H, h) => { sideburn(H, h, 54); turban(['#801c28', '#c8262c', '#e85c50'], GOLD)(H); plume(H, '#f4d870'); },
    item: B => { B.L(SILVER, [[14, 76], [6, 62], [8, 44]], 6, 1); B.L('#ffffff', [[11, 68], [7, 56]]); B.L(GOLD, [[6, 80], [22, 72]], 4); B.L('#801c28', [[15, 78], [20, 92]], 6); B.O('#aa5e48', 17, 82, 4.5); },
    moods: { 'The British put an advis': 'angry', 'So I have thrown my advi': 'happy', 'My domain is mine again.': 'worried' }
  },
  'Out-of-Work Weaver': {
    skin: 'deep', jaw: 'gaunt', nose: 'small', hair: BLACK, moustache: true, stubble: true, eyeW: 11,
    body: B => { plain(['#a89878', '#d8ccb0', '#f4ead0'], '#8c7c60')(B); B.L('#8c7c60', [[20, 78], [26, 88]], 2); },
    hat: H => { turban(['#8c4818', '#e8802e', '#f8ac54'])(H); H.L('#c86c24', [[64, 24], [74, 40], [70, 56]], 6, 2); lines(H, '#4a2030'); },
    item: B => { B.B('#8c5434', [[2, 80], [12, 72], [30, 74], [36, 80], [28, 86], [12, 86]]); B.B('#2a1c14', [[11, 78], [27, 78], [26, 82], [13, 82]]); B.L('#f4f1e8', [[13, 80], [25, 80]], 3); B.L('#2f5fa8', [[25, 80], [32, 70], [28, 66]], 1); B.L('#aa5e48', [[8, 92], [12, 86]], 6, 5); },
    moods: { 'I worked with my hands u': 'sad', 'This is not one rising w': 'worried', 'I would rather have my l': 'sad' }
  },
  'Sikh Soldier': {
    skin: 'tan', jaw: 'square', nose: 'straight', hair: BLACK, beard: 'long', moustache: 'big', thick: true,
    body: B => { military(['#8c6420', '#c9a23a', '#f4d870'], '#b8242c', false)(B); B.L('#b8242c', [[18, 74], [58, 92]], 7); B.O(SILVER, 24, 77, 3); },
    hat: H => { turban(['#1c3460', '#2f5fa8', '#5088cc'])(H); H.L('#1c3460', [[25, 28], [40, 14], [58, 10]], 3); H.L('#5088cc', [[44, 9], [56, 8], [66, 13]], 5, 2); const ring = []; for (let i = 0; i <= 14; i++) ring.push([43 + Math.cos(i / 14 * 6.29) * 7, 14 + Math.sin(i / 14 * 6.29) * 4]); for (let i = 0; i < 14; i++) H.L(SILVER, [ring[i], ring[i + 1]], 2); },
    item: B => { B.L(SILVER, [[78, 74], [84, 60], [80, 46]], 5, 1); B.L(GOLD, [[70, 72], [86, 80]], 4); B.L('#4c1824', [[78, 76], [74, 92]], 6); B.O(GOLD, 78, 76, 3); },
    moods: { 'My regiment comes from t': 'happy', 'With us, and fresh troop': 'angry', 'The British like to recr': 'happy' }
  },
  'Court Scribe': {
    skin: 'tan', jaw: 'soft', nose: 'long', hair: BROWN, beard: 'jaw', old: true, glasses: '#8a6a2a', eyeW: 9,
    body: vested(['#a89878', '#e8dcc0', '#fff8e0'], ['#1c4438', '#2f6a5a']),
    hat: H => { turban(['#143c30', '#2f6a5a', '#4c9080'], GOLD)(H); H.L('#fff8ea', [[62, 44], [72, 28], [80, 18]], 4, 1); H.L(INK, [[62, 44], [59, 49]]); },
    item: B => { B.P('#f4ead0', [[56, 74], [84, 68], [88, 86], [60, 92]]); B.L('#c8b080', [[56, 74], [60, 92]], 4); B.L('#c8b080', [[84, 68], [88, 86]], 4); for (const y of [78, 82, 86]) B.L('#2a1224', [[63, y], [82, y - 4]]); B.O('#24304c', 16, 85, 8, 6); B.O('#4a5c8c', 14, 83, 3, 2); B.L('#8a6a2a', [[11, 79], [21, 79]], 3); },
    moods: { 'I write down what I see,': 'worried', 'I will show you four thi': 'happy', 'A clear head in a confus': 'happy', 'Hear the prince, the wea': 'happy', 'The British will name th': 'worried' }
  },
  'British Officer': {
    skin: 'rosy', jaw: 'square', nose: 'small', hair: FAIR, moustache: 'big', iris: '#2c5080', lidded: true,
    body: B => { military(['#6c141c', '#b8242c', '#dc4844'], '#c9a23a', false)(B); B.L('#f1ece0', [[18, 77], [70, 92]], 6); for (const x of [16, 74]) B.O(GOLD, x, 74, 6, 3); },
    hat: (H, h) => { short(H, h); sideburn(H, h, 52); sunHelmet(['#b0a488', '#f1ece0', '#fffdf4'], '#c9b48a')(H); },
    item: B => { for (const x of [66, 79]) { B.L('#2a1224', [[x, 89], [x + 3, 72]], 11); B.O('#9cd8f0', x + 3, 72, 3.6); B.D('#ffffff', x + 2, 70, 2, 1); B.L(GOLD, [[x - 4, 81], [x + 6, 83]], 2); } B.L('#48424c', [[72, 82], [78, 83]], 4); },
    moods: { 'For some weeks this summ': 'worried', 'By now our Indian soldie': 'worried', 'How good is your sense o': 'happy', 'We are waiting for reinf': 'angry' }
  },
  'The Mughal Emperor': {
    skin: 'light', jaw: 'gaunt', nose: 'hooked', hair: WHITE, beard: 'long', old: true,
    body: B => { vested(['#c8b8a8', '#f1ece0', '#fffaf0'], ['#8c6420', '#c9a23a'])(B); pearls(B, 11); B.L('#fff8ea', [[30, 68], [44, 92], [60, 68]], 2); },
    hat: H => {
      const s = SKINS.light;
      H.O(s[2], 33, 41, 5.5, 4); H.O(s[3], 52, 41, 7.5, 4.5);
      H.L(s[0], [[28, 41], [33, 43], [38, 41]]); H.L(s[0], [[45, 41], [52, 44], [59, 41]], 2);
      H.L(s[1], [[47, 37], [52, 36], [57, 37]]); H.L(s[1], [[46, 46], [52, 47], [58, 46]]);
      H.B('#8c6c8c', [[23, 29], [26, 13], [44, 7], [62, 12], [67, 30], [46, 24]]);
      H.B('#f1ece0', [[30, 16], [44, 9], [60, 14], [64, 26], [46, 19]]);
      H.L(GOLD, [[23, 28], [34, 23], [46, 22], [57, 24], [67, 29]], 4);
      for (const x of [28, 36, 54, 62]) H.O('#fff8ea', x, x < 30 || x > 58 ? 27 : 24, 1.4);
      plume(H, '#fff8ea', '#2f7a5a');
    },
    item: B => { B.L('#4c2c18', [[14, 92], [14, 62]], 5); B.L('#8c5434', [[13, 90], [13, 64]]); B.O(GOLD, 14, 59, 5); B.O('#2f7a5a', 14, 59, 2); B.L('#d0865c', [[8, 76], [18, 76]], 6, 5); },
    moods: { 'I am the Mughal emperor.': 'sad', 'Once my family ruled a g': 'sad', 'I can hear the fountain,': 'happy' }
  },
  'Young Clerk': {
    skin: 'brown', jaw: 'narrow', nose: 'straight', hair: BLACK, eyeW: 11,
    body: B => { coat(['#14101a', '#22202e', '#3c3850'], '#fff8ea', '#8c88a0')(B); tie(B, '#2a1c3c'); B.P('#fff8ea', [[34, 64], [44, 69], [38, 74]]); B.P('#fff8ea', [[56, 64], [46, 69], [53, 74]]); },
    hat: (H, h) => { short(H, h); H.B('#14101a', [[27, 27], [29, 13], [46, 9], [61, 14], [64, 27], [46, 22]]); H.L('#3c3850', [[33, 14], [46, 11], [58, 15]], 2); },
    item: B => { B.P('#2a3a6a', [[5, 72], [29, 70], [31, 90], [7, 92]]); B.P('#44589c', [[8, 74], [26, 73], [28, 86], [10, 88]]); B.L('#f4ead0', [[11, 82], [14, 76], [17, 82]]); B.L('#f4ead0', [[12, 80], [16, 80]]); B.L('#f4ead0', [[20, 76], [20, 82], [23, 82]]); B.L(GOLD, [[30, 90], [37, 70]], 3, 1); },
    moods: { 'I learned English in a W': 'worried', 'But from one end of Indi': 'happy', 'Too modern for my grandf': 'sad' }
  },

  // ------------------------------------------------------------ Natal, 1879
  'Zulu Commander': {
    skin: 'deep', jaw: 'square', nose: 'broad', hair: BLACK, thick: true, beard: 'goatee',
    body: B => { tunic(B, ['#3a1c14', '#7a4a2a', '#9c6c40']); for (let i = 0; i < 9; i++) B.L(i % 2 ? '#e4dcd8' : '#fffaf0', [[27 + i * 4.5, 66 + Math.sin(i / 8 * Math.PI) * 6], [26 + i * 4.8, 78 + Math.sin(i / 8 * Math.PI) * 10]], 4, 1); },
    hat: (H, h) => {
      short(H, h); isicoco(H);
      for (const [x, y, tx, ty] of [[36, 18, 30, 8], [46, 16, 46, 6], [56, 18, 65, 9]]) { H.L('#2a2234', [[x, y], [tx, ty]], 7, 3); H.L('#fff8ea', [[(x + tx) / 2, (y + ty) / 2], [tx, ty]], 4, 2); }
      H.L('#d89c3c', [[24, 29], [34, 23], [46, 21], [58, 23], [67, 30]], 7);
      for (const [x, y] of [[28, 27], [34, 22], [41, 24], [48, 20], [55, 23], [61, 25], [65, 30]]) H.D('#3a1c14', x, y, 2, 2);
      for (const [x, y] of [[62, 46], [66, 52], [70, 44]]) { H.L('#7a4a2a', [[64, 28], [x + 1, 36], [x, y]], 3, 1); H.D('#e4dcd8', x, y, 2, 2); }
    },
    item: B => { B.L('#8a5230', [[79, 92], [86, 46]], 3); B.P('#d0ccdc', [[82, 50], [86, 34], [89, 50], [85, 54]]); B.B('#f1ece0', [[0, 68], [11, 54], [23, 66], [23, 84], [12, 96], [1, 86]]); for (const [x, y] of [[6, 66], [16, 76], [8, 84], [17, 64]]) B.O('#3a2418', x, y, 4, 3); B.L('#6c4420', [[11, 52], [12, 92]], 3); for (const y of [64, 71, 78, 85]) B.L('#3a2418', [[8, y], [15, y + 2]], 2); },
    moods: { 'On January 22 our impis ': 'angry', 'More than 20,000 of us, ': 'happy', 'But we lost far more men': 'sad', 'Our elder keeps the memo': 'happy', 'You know who is who in t': 'happy', 'Take this. It shines lik': 'happy', 'Shaka built this kingdom': 'happy' }
  },
  'Zulu Elder': {
    skin: 'deep', jaw: 'long', nose: 'broad', hair: GREY, beard: 'full', old: true,
    body: B => { drape(['#4c2c18', '#8a5a32', '#ac7c48'], ['#801c28', '#c8262c'])(B); for (let i = 0; i < 11; i++) B.O(['#f1ece0', '#2f5fa8', '#c8262c'][i % 3], 28 + i * 3.4, 69 + Math.sin(i / 10 * Math.PI) * 9, 2); },
    hat: (H, h) => { short(H, h); isicoco(H, '#4a3c4c', '#c8bcc0'); H.L(h[1], [[27, 30], [34, 24], [46, 23], [58, 26], [64, 31]], 3); H.L('#efe2d4', [[58, 20], [68, 12], [73, 9]], 5, 1); lines(H, '#4a2030'); },
    item: B => { B.L('#4c2c18', [[72, 92], [76, 60]], 7); B.L('#8c5434', [[71, 90], [75, 62]], 2); B.O('#4c2c18', 77, 56, 7, 6); B.O('#8c5434', 79, 54, 3, 2); B.L('#c8262c', [[72, 66], [81, 67]], 3); B.L('#6a3430', [[66, 84], [78, 78]], 7, 5); },
    moods: { 'Zulu, Boer and British. ': 'worried', 'Here is our land on a ma': 'worried', 'Well held. Go and tell t': 'happy', 'Our impis are like the d': 'happy' }
  },
  'British Soldier': {
    skin: 'rosy', jaw: 'round', nose: 'straight', hair: GINGER, moustache: true, eyeW: 11,
    body: military(['#6c141c', '#b8242c', '#dc4844'], '#f1ece0'),
    hat: (H, h) => { short(H, h); sunHelmet(['#a89878', '#e4d8c0', '#fff8e8'], '#8c7458')(H); freckles(H, '#c46c60'); H.L('#f1ece0', [[26, 30], [36, 25], [44, 25]], 4); H.O('#b8242c', 31, 28, 2.4, 1.8); },
    item: B => { B.L('#6c4420', [[68, 92], [78, 68]], 7); B.L('#48424c', [[77, 72], [83, 52]], 4); B.L(SILVER, [[82, 56], [87, 36]], 3, 1); B.O(GOLD, 74, 80, 2.5); },
    moods: { 'I was at Rorke\'s Drift. ': 'worried', 'Some 3,000 Zulus came th': 'surprised', 'Ulundi is the Zulu capit': 'worried' }
  },
  'Boer Farmer': {
    skin: 'light', jaw: 'wide', nose: 'broad', hair: BROWN, beard: 'long', old: true, iris: '#2c5080', thick: true,
    body: B => { coat(['#4c4030', '#7a6a52', '#9c8c70'], '#e8e0d0', '#3a2a22')(B); B.L('#6c4420', [[20, 74], [62, 92]], 6); for (let i = 0; i < 6; i++) B.L(GOLD, [[25 + i * 6.4, 73 + i * 3], [27 + i * 6.4, 79 + i * 3]], 2); },
    hat: (H, h) => { neat(H, h); slouch(['#3c2818', '#7a5a3a', '#a07c54'], '#3a2a22')(H); },
    item: B => { for (const r of [12, 8.5]) for (let i = 0; i < 18; i++) B.L(r === 12 ? '#4c3020' : '#8c5c34', [[76 + Math.cos(i / 18 * 6.29) * r, 79 + Math.sin(i / 18 * 6.29) * r * 0.85], [76 + Math.cos((i + 1) / 18 * 6.29) * r, 79 + Math.sin((i + 1) / 18 * 6.29) * r * 0.85]], 3); B.L('#8a5434', [[72, 92], [88, 56]], 4); B.L('#c89050', [[88, 56], [82, 48], [70, 52]], 2, 1); },
    moods: { 'We Boers come from the D': 'angry', 'So we left. The Great Tr': 'angry', 'In the 1850s we founded ': 'happy', 'The veld is rolling gras': 'worried' }
  },
  'Army Engineer': {
    skin: 'light', jaw: 'long', nose: 'straight', hair: BROWN, beard: 'jaw', moustache: true, eyeW: 9, glasses: '#48424c',
    body: B => { military(['#141c34', '#22304a', '#3c5080'], '#b8242c', false)(B); B.L('#6c4420', [[68, 72], [26, 92]], 5); },
    hat: (H, h) => { short(H, h); sideburn(H, h, 50); sunHelmet(['#8c7458', '#c9b48a', '#e8d8b0'], '#b8242c')(H); },
    item: B => { B.L('#6c6880', [[6, 94], [22, 74]], 8); B.L(SILVER, [[7, 92], [21, 74]], 2); B.O('#8884a0', 25, 70, 9); B.P('#3c5080', [[24, 68], [28, 58], [36, 62], [31, 71]]); B.O(SILVER, 21, 68, 2.5); },
    moods: { 'Steamships, railways, te': 'happy', 'Breech-loading rifles fi': 'worried', 'Since the Suez Canal ope': 'happy' }
  },
  'Xhosa Herder': {
    skin: 'brown', jaw: 'long', nose: 'small', hair: BLACK, eyeW: 11, earring: '#f1ece0',
    body: B => { drape(['#7c3418', '#b8582a', '#dc8044'], ['#a84824', '#cc6c34'])(B); B.L('#2a1224', [[16, 82], [40, 92]], 2); for (let i = 0; i < 13; i++) B.O(i % 2 ? '#2f5fa8' : '#f1ece0', 27 + i * 3, 68 + Math.sin(i / 12 * Math.PI) * 7, 1.8); },
    hat: (H, h) => { short(H, h); H.L('#f1ece0', [[25, 29], [36, 22], [50, 20], [65, 27]], 5); for (let x = 30; x < 62; x += 6) H.D('#2f5fa8', x, x < 36 ? 24 : x < 56 ? 20 : 23, 2, 2); H.L('#c8262c', [[64, 27], [74, 34]], 3, 1); H.L('#f1ece0', [[60, 50], [62, 58]], 2); },
    item: B => { B.L('#4c2c18', [[74, 92], [76, 54]], 5); B.L('#8c5434', [[76, 56], [75, 46], [66, 45], [64, 54]], 5, 3); B.L('#c89050', [[73, 90], [75, 58]]); B.L('#96483c', [[68, 82], [80, 78]], 6, 5); },
    moods: { 'The Zulu and my own peop': 'happy', 'The Boers want the land ': 'angry', 'Count the cattle if you ': 'happy' }
  },
  'Khoikhoi Wagon Hand': {
    skin: 'tan', jaw: 'narrow', nose: 'broad', hair: BLACK, lidded: true, old: true,
    body: B => { coat(['#8c7458', '#c9b48a', '#e4d4ac'], '#7a5440', '#3a2a22')(B); },
    hat: (H, h) => { short(H, h); for (const [x, y] of [[62, 27], [65, 33], [27, 31]]) H.O(h[1], x, y, 2.4, 2); slouch(['#8c6830', '#c9a860', '#e8cc88'], '#7a5a3a')(H); H.L('#aa5e48', [[47, 47], [57, 45]]); },
    item: B => { for (const x of [8, 26]) B.L('#c89050', [[x - 5, 74], [x - 5, 86], [x, 90], [x + 5, 85], [x + 5, 72]], 3); B.L('#4c2c18', [[0, 71], [8, 74], [17, 68], [26, 72], [35, 65]], 9, 9); B.L('#8c5434', [[1, 69], [8, 71], [17, 65], [26, 69], [34, 63]], 2); B.O(SILVER, 17, 74, 3.6); B.O('#4c2c18', 17, 74, 1.6); },
    moods: { 'The Boers made slaves of': 'sad', 'British missionaries cam': 'happy', 'I mind the oxen. The oxe': 'happy' }
  },
  'Diamond Prospector': {
    skin: 'rosy', jaw: 'long', nose: 'hooked', hair: BROWN, beard: 'full', eyeW: 12, iris: '#2c6c50',
    body: B => { plain(['#7c3418', '#b8582a', '#d87c40'], '#f4e4c4')(B); B.L('#4a4458', [[28, 68], [30, 92]], 5); B.L('#4a4458', [[62, 68], [60, 92]], 5); },
    hat: (H, h) => { shaggy(H, h); slouch(['#2c2014', '#5a4630', '#846c4c'], '#22202e')(H); H.P('#846c4c', [[50, 10], [56, 12], [54, 16]]); for (const [x, y] of [[55, 49], [34, 45]]) H.O('#c46c60', x, y, 2, 1.4); },
    item: B => { B.L('#8a5434', [[72, 92], [82, 56]], 5); B.L('#8884a0', [[68, 54], [80, 52], [89, 62]], 6, 2); B.P('#9cd8f0', [[8, 76], [13, 70], [21, 70], [26, 76], [17, 88]]); B.P('#e8f8ff', [[13, 76], [17, 70], [21, 76], [17, 86]]); },
    moods: { 'Diamonds! Found in the O': 'surprised', 'The Boers kept us Britis': 'happy', 'Tell me where things bel': 'happy', 'If you find a shiny ston': 'angry' }
  },
  'Cape Merchant': {
    skin: 'tan', jaw: 'wide', nose: 'long', hair: BLACK, moustache: 'big', lidded: true,
    body: B => { coat(['#20281c', '#3a4a3a', '#586c54'], '#fff8ea')(B); tie(B, '#c9a23a'); B.L(GOLD, [[34, 84], [44, 89], [56, 83]], 2); },
    hat: (H, h) => { neat(H, h); sideburn(H, h, 54); topHat(['#1c100c', '#3a2a22', '#5c4434'], '#c9a23a')(H); H.L('#aa5e48', [[36, 63], [48, 64], [56, 58]]); },
    item: B => { B.P('#8c5434', [[62, 74], [88, 70], [89, 90], [64, 92]]); B.L('#4c2c18', [[62, 74], [88, 70]], 3); B.L('#4c2c18', [[64, 90], [88, 72]], 2); B.L('#4c2c18', [[63, 76], [88, 89]], 2); B.B('#c8463a', [[64, 73], [70, 65], [78, 72]]); B.B('#48b8b0', [[74, 72], [80, 63], [87, 70]]); },
    moods: { 'Some say colonies are a ': 'worried', 'More people can vote now': 'happy' }
  },

  // ------------------------------------------------------------ Honolulu, 1893
  'American Planter': {
    skin: 'rosy', jaw: 'square', nose: 'broad', hair: GREY, beard: 'jaw', moustache: 'big', old: true,
    body: B => { coat(['#b0a8a0', '#f1ece0', '#fffdf4'], '#fff8ea', '#c9a23a')(B); tie(B, '#22202e'); },
    hat: (H, h) => { neat(H, h); slouch(['#a89878', '#e8dcc0', '#fff8e8'], '#22202e')(H); H.L('#e49480', [[55, 45], [59, 46]], 2); },
    item: B => { for (const [a, b] of [[[70, 92], [76, 52]], [[77, 92], [85, 56]], [[64, 92], [66, 60]]]) { B.L('#6a7a2a', [a, b], 6); B.L('#b8a83a', [a, b], 3); B.L('#4c5c20', [[b[0] - 3, b[1] + 12], [b[0] + 3, b[1] + 13]], 2); B.L('#3f8a3a', [b, [b[0] + 4, b[1] - 9]], 4, 1); } B.L('#c9a870', [[62, 80], [84, 82]], 3); },
    moods: { 'Sugar. That is what thes': 'happy', 'Too few Hawaiians are le': 'worried', 'Good. Here is the secret': 'happy', 'Our annexation committee': 'happy', 'First we got treaties fo': 'happy' }
  },
  'Japanese Field Worker': {
    skin: 'tan', jaw: 'round', nose: 'small', hair: BLACK, stubble: true, eyeW: 9,
    body: B => { wrapRobe(['#20283c', '#3a4a6a', '#54689c'])(B); for (const [x, y] of [[20, 76], [28, 86], [66, 80], [72, 88]]) { B.D('#c8d8f0', x, y, 3, 1); B.D('#c8d8f0', x + 1, y - 1, 1, 3); } B.L('#f1ece0', [[36, 66], [42, 76]], 2); },
    hat: (H, h) => { short(H, h); H.P('#a8843c', [[6, 30], [44, 7], [84, 28], [64, 26], [46, 23], [26, 26]]); H.P('#d8c08a', [[8, 28], [44, 8], [50, 22], [27, 24]]); H.P('#f0dca8', [[44, 9], [80, 27], [56, 21]]); for (const x of [20, 34, 56, 70]) H.L('#8c6830', [[44, 9], [x, 24]]); H.L('#8c2838', [[60, 26], [58, 44], [50, 60]], 2); },
    item: B => { B.L('#6c4420', [[74, 92], [76, 78]], 6); B.B('#8884a0', [[73, 78], [72, 58], [78, 48], [86, 50], [80, 58], [80, 78]]); B.L('#e4e0f0', [[74, 74], [74, 60], [79, 50]], 2); B.L('#aa5e48', [[68, 84], [80, 82]], 6, 5); },
    moods: { 'Cane for the mill? Take ': 'worried', 'Your arms are full. The ': 'happy' }
  },
  'Mission Teacher': {
    skin: 'light', jaw: 'soft', nose: 'straight', hair: AUBURN, female: true, iris: '#2c5080',
    body: B => { tunic(B, ['#22202e', '#3a3a52', '#56567c']); B.B('#fffaf0', [[30, 66], [45, 70], [60, 66], [64, 74], [52, 78], [45, 73], [38, 78], [26, 74]]); B.O('#c9a23a', 45, 75, 3); },
    back: (H, h) => H.B(h[1], [[24, 22], [60, 18], [72, 36], [70, 62], [58, 62], [28, 54]]),
    hat: (H, h) => { bun(H, h); H.L(h[1], [[44, 15], [32, 22], [27, 36]], 4, 2); H.L(h[1], [[44, 15], [58, 22], [62, 38], [60, 50]], 5, 2); H.L(h[2], [[34, 19], [44, 15], [56, 19]], 2); },
    item: B => { B.P('#8a5230', [[58, 70], [86, 68], [88, 90], [60, 92]]); B.P('#3a3a46', [[61, 73], [83, 71], [85, 87], [63, 89]]); B.L('#f4f1e8', [[65, 84], [68, 76], [71, 84]]); B.L('#f4f1e8', [[66, 81], [70, 81]]); B.L('#f4f1e8', [[75, 76], [75, 84], [80, 82], [75, 80], [80, 77], [75, 76]]); },
    moods: { 'Class, the empires hold ': 'happy', 'In the other, Europeans ': 'happy', 'Top of the class. I keep': 'happy', 'Our school is busy just ': 'worried', 'By 1831 the mission scho': 'happy' }
  },
  'Hawaiian Court Lady': {
    skin: 'brown', jaw: 'wide', nose: 'small', hair: BLACK, female: true, earring: GOLD, eyeW: 11,
    body: B => { tunic(B, ['#4c141c', '#7a2f3a', '#a04854']); B.L(GOLD, [[30, 66], [45, 74], [60, 66]], 3); for (let i = 0; i < 12; i++) { const x = 20 + i * 4.6, y = 72 + Math.sin(i / 11 * Math.PI) * 14; B.O('#e88c24', x, y, 3.6); B.O(i % 3 ? '#ffd75e' : '#c8262c', x, y - 1, 1.6); } },
    back: (H, h) => H.B(h[1], [[24, 22], [50, 12], [68, 24], [76, 60], [70, 80], [58, 66], [27, 54]]),
    hat: (H, h) => { bun(H, h); H.L(h[1], [[44, 14], [30, 24], [27, 38]], 5, 2); H.L(h[1], [[44, 14], [60, 24], [63, 44]], 5, 3); H.L(h[2], [[34, 18], [46, 14], [57, 19]], 2); for (const [x, y] of [[58, 18], [65, 24], [68, 32]]) { for (const [dx, dy] of [[-3, 0], [3, 0], [0, -3], [0, 3]]) H.O('#fff8ea', x + dx * 0.8, y + dy * 0.8, 2.2); H.O(GOLD, x, y, 1.6); } },
    item: B => { B.L('#6c3c20', [[82, 92], [82, 62]], 4); for (const [x, y] of [[76, 56], [82, 50], [87, 58], [82, 60], [77, 64]]) { B.L('#8c2028', [[82, 62], [x, y]], 6, 4); B.O(GOLD, x, y, 2); } B.L(GOLD, [[79, 66], [86, 66]], 3); },
    moods: { 'Kamehameha joined these ': 'happy', 'Two strong queens, Keopu': 'happy', 'Our last monarchs write ': 'sad' }
  },
  'Hawaiian Elder': {
    skin: 'brown', jaw: 'round', nose: 'broad', hair: WHITE, beard: 'full', old: true, bald: true,
    body: B => { drape(['#8c6420', '#c9a23a', '#e8c860'], ['#8c3c20', '#b8582a'])(B); for (const [x, y] of [[18, 86], [27, 80], [30, 90], [40, 85]]) B.P('#f4d8a0', [[x, y - 3], [x + 3, y], [x, y + 3], [x - 3, y]]); for (let i = 0; i < 12; i++) B.O(i % 2 ? '#2c6c34' : '#4c9c4c', 26 + i * 3.6, 68 + Math.sin(i / 11 * Math.PI) * 16, 3, 2.4); },
    hat: (H, h) => { H.B(h[1], [[58, 24], [67, 28], [69, 46], [62, 44], [60, 34]]); H.B(h[2], [[25, 36], [27, 28], [32, 28], [28, 42]]); H.L('#edaf78', [[44, 15], [53, 17], [57, 21]], 3, 1); lines(H, '#6e3040'); },
    item: B => { B.L('#4c2c18', [[78, 92], [80, 50]], 6); B.L('#8c5434', [[77, 90], [79, 52]], 2); B.O('#4c2c18', 80, 48, 5, 6); B.O('#8c5434', 81, 46, 2, 2.5); B.L('#96483c', [[70, 82], [83, 76]], 7, 5); },
    moods: { 'Before the foreign ships': 'sad', 'Their sicknesses did tha': 'sad', 'Do you know why things h': 'worried', 'We are still here. Remem': 'happy' }
  },
  'New England Missionary': {
    skin: 'light', jaw: 'gaunt', nose: 'long', hair: BROWN, eyeW: 8, thick: true, old: true,
    body: B => { coat(['#14101a', '#22202e', '#3c3850'], '#fff8ea', '#8c88a0')(B); tie(B, '#14101a'); },
    hat: (H, h) => { neat(H, h); topHat(['#14101a', '#22202e', '#3c3850'], '#100c14')(H); H.B(h[1], [[57, 27], [62, 30], [62, 48], [58, 60], [48, 68], [38, 68], [31, 59], [29, 51], [33, 53], [36, 60], [43, 63], [52, 60], [56, 52], [57, 40]]); H.L(h[2], [[36, 63], [46, 65], [55, 58]]); },
    item: B => { B.P('#2c1c14', [[3, 72], [29, 70], [31, 90], [5, 92]]); B.P('#4c3020', [[6, 74], [26, 73], [27, 87], [8, 88]]); B.L('#f4ead0', [[29, 72], [31, 89]], 3); B.L(GOLD, [[11, 78], [22, 77]], 2); B.L(GOLD, [[12, 82], [21, 81]]); },
    moods: { 'We Protestants came from': 'happy', 'We also asked the women ': 'worried', 'Some mission families le': 'worried' }
  },
  'Maori Traveler': {
    skin: 'brown', jaw: 'square', nose: 'straight', hair: BLACK, thick: true, earring: '#3f8a5a',
    body: B => {
      tunic(B, ['#3c3020', '#5a4a32', '#7c6c48']);
      B.B('#f1ece0', [[34, 65], [45, 74], [57, 65], [55, 63], [45, 68], [36, 63]]);
      for (const [x, y] of [[16, 80], [23, 74], [28, 86], [36, 78], [58, 80], [66, 73], [70, 87], [76, 80]]) B.L('#e4dcc8', [[x, y], [x + 1, y + 8]], 2, 1);
      B.L('#22202e', [[36, 65], [45, 77], [56, 65]]);
      B.P('#3f8a5a', [[42, 76], [49, 76], [48, 90], [43, 90]]); B.L('#8cd8a0', [[44, 79], [44, 87]]);
    },
    hat: (H, h) => { neat(H, h); H.O(h[1], 52, 12, 8, 6); H.L(h[2], [[47, 11], [56, 10]], 2); H.L('#c8262c', [[46, 14], [59, 14]], 2); for (const [a, b] of [[[55, 12], [67, 9]], [[57, 15], [73, 15]]]) { H.L('#14101a', [a, b], 5, 3); H.L('#fff8ea', [[b[0] - 4, b[1] + 2], b], 4, 2); } },
    item: B => { B.L('#4c2414', [[8, 94], [22, 56]], 6); B.L('#8c4c24', [[8, 92], [21, 58]], 2); B.B('#6c3418', [[18, 58], [21, 46], [28, 44], [27, 56]]); B.O('#d8f0d8', 24, 50, 2); B.L('#c8262c', [[16, 66], [23, 69]], 4); for (const x of [15, 20, 25]) B.L('#fff8ea', [[x + 1, 68], [x - 3, 76]], 2, 1); },
    moods: { 'I am Maori, from New Zea': 'sad', 'In the 1850s British far': 'angry', 'Then we learned their la': 'happy', 'Our prophets promised ch': 'worried' }
  },
  'U.S. Naval Officer': {
    skin: 'light', jaw: 'square', nose: 'straight', hair: BLACK, moustache: true, iris: '#2c5080', eyeW: 9,
    body: B => { military(['#0c1430', '#22304a', '#3c5484'], '#c9a23a', false)(B); for (const y of [79, 86]) { B.O(GOLD, 32, y, 1.8); B.O(GOLD, 60, y, 1.8); } for (const x of [16, 74]) B.O(GOLD, x, 73, 7, 3); },
    hat: (H, h) => { short(H, h); sideburn(H, h, 46); peaked(H); },
    item: B => { const cx = 76, cy = 79; for (let i = 0; i < 8; i++) { const a = i / 8 * 6.29; B.L('#8c5434', [[cx, cy], [cx + Math.cos(a) * 13, cy + Math.sin(a) * 13]], 3); B.O('#c89050', cx + Math.cos(a) * 13, cy + Math.sin(a) * 13, 2); } for (let i = 0; i < 20; i++) B.L('#6c4420', [[cx + Math.cos(i / 20 * 6.29) * 8.5, cy + Math.sin(i / 20 * 6.29) * 8.5], [cx + Math.cos((i + 1) / 20 * 6.29) * 8.5, cy + Math.sin((i + 1) / 20 * 6.29) * 8.5]], 3); B.O(GOLD, cx, cy, 3); },
    moods: { 'By 1887 the United State': 'happy', 'Steam has replaced sail ': 'happy' }
  },
  'Well-Traveled Sailor': {
    skin: 'tan', jaw: 'long', nose: 'broad', hair: BROWN, beard: 'jaw', stubble: true, earring: GOLD,
    body: B => { tunic(B, ['#b0a8a0', '#f1ece0', '#fffdf4']); B.B('#22304a', [[20, 74], [33, 64], [45, 82], [58, 64], [72, 74], [62, 82], [45, 90], [30, 82]]); B.L('#f1ece0', [[25, 74], [33, 68], [45, 86], [58, 68], [67, 74]]); tie(B, '#14101a'); },
    hat: (H, h) => { shaggy(H, h); watchCap(['#141c34', '#22304a', '#3c5484'])(H); H.L('#aa5e48', [[46, 46], [56, 50]]); },
    item: B => { B.B('#8c8468', [[64, 70], [80, 64], [90, 72], [88, 92], [66, 92]]); B.B('#b0a888', [[68, 72], [79, 68], [84, 74], [82, 92], [70, 92]]); B.O('#6c6450', 76, 67, 9, 4); B.L('#c9a870', [[64, 72], [76, 62], [88, 70]], 3); },
    moods: { 'I have been to the Congo': 'worried', 'Villagers who miss their': 'sad', 'People in many countries': 'happy' }
  },
  'Old Whaler': {
    skin: 'rosy', jaw: 'wide', nose: 'hooked', hair: WHITE, beard: 'long', moustache: 'big', old: true, thick: true,
    body: B => { plain(['#2c3848', '#4a5a6a', '#687c90'], '#8c2838')(B); for (let x = 22; x < 70; x += 7) B.L('#3a4a5c', [[x, 82], [x + 1, 92]], 2); },
    hat: (H, h) => { H.B(h[1], [[58, 24], [68, 30], [70, 48], [62, 46]]); watchCap(['#3c2418', '#5a3a22', '#846044'])(H); H.L('#94404c', [[29, 33], [35, 28]], 2); },
    item: B => { B.L('#4c2c18', [[72, 92], [83, 44]], 5); B.L('#8c5434', [[71, 90], [81, 48]]); B.L('#6c6880', [[82, 48], [86, 30]], 3); B.P(SILVER, [[86, 22], [90, 36], [86, 33], [81, 37]]); B.L('#c9a870', [[77, 66], [84, 68]], 4); B.L('#c9a870', [[76, 70], [83, 72]], 3); },
    moods: { 'Whalers like me made the': 'happy', 'The Hawaiians call forei': 'happy', 'Captain Cook came here f': 'surprised' }
  },
  // thanks you at the sugar mill when the cane is in
  'Mill Hand': {
    skin: 'light', jaw: 'soft', nose: 'broad', hair: BLACK, lidded: true, thick: true,
    body: B => { plain(['#243c3c', '#3c5c5c', '#587c7c'], '#243c3c')(B); for (const y of [74, 82, 90]) { B.L('#c8b0a0', [[39, y], [52, y]], 2); B.O('#c8b0a0', 39, y, 1.8); B.O('#c8b0a0', 52, y, 1.8); } },
    hat: (H, h) => { H.B(h[1], [[58, 24], [68, 30], [70, 52], [63, 50], [61, 36]]); H.L(h[1], [[66, 44], [74, 60], [70, 76]], 7, 3); H.L('#c8262c', [[69, 74], [72, 80]], 3, 1); H.B('#4c3c34', [[24, 28], [27, 13], [46, 8], [63, 14], [67, 30], [46, 23]]); H.L('#7c6454', [[32, 14], [46, 11], [60, 16]], 2); H.L('#2c201c', [[25, 27], [44, 21], [66, 28]], 3); },
    item: B => { const cx = 15, cy = 79; for (let i = 0; i < 10; i++) { const a = i / 10 * 6.29; B.L('#6c6880', [[cx + Math.cos(a) * 8, cy + Math.sin(a) * 8], [cx + Math.cos(a) * 14, cy + Math.sin(a) * 14]], 5, 4); } B.O('#8884a0', cx, cy, 10.5); B.O('#b0acc4', cx - 1, cy - 1, 7); B.O('#48424c', cx, cy, 3); },
    moods: { 'That is three bundles in': 'happy' }
  },

  // townsfolk
  'Company Clerk': folk('light narrow small brown gl', 'coat #5a4a3a #f4f1e8', 'tricorn+long #3a2a22 #8a7a5a', 'paper'),
  'Javanese Merchant': folk('brown round broad black mo', 'coat #7a2f3a #c98a3a', 'band #c98a3a', 'purse'),
  'Household Manager': folk('brown soft small black f ear', 'robe #2f6a5a #ffd25a', 'bun', 'keys'),
  'Court Messenger': folk('brown narrow straight black wide', 'wrap #b8582a #ffd25a', 'band+shaggy #ffd25a', 'scroll', { 'After the Mughal emperor': 'sad' }),
  'Banker\'s Son': folk('brown square straight black goatee mo', 'vest #c98a3a #f1ece0', 'pagri #c8262c #ffd25a', 'purse', { 'Great bankers here had g': 'happy' }),
  'Retired Company Man': folk('light gaunt long white full mo old bald gl', 'coat #4a4a3a #ffffff', 'bald', 'ledger #5a3a22', { 'Many of us once grew ric': 'happy' }),
  'British Judge': folk('rosy long hooked white old lid', 'round #26242e #b8312a', 'wig', 'scroll #b8312a'),
  'English Teacher': folk('brown long straight grey full mo gl', 'vest #3a4a6a #f1ece0', 'turban #f1ece0 #3a4a6a', 'slate'),
  'Evangelical Preacher': folk('light gaunt straight brown thick', 'coat #2a2632 #f4f1e8', 'brim #22202e #3a3440', 'cross'),
  'Lady of the Court': folk('brown round broad black f ear', 'drape #7a2f3a #ffd25a', 'flower+long #e8607c #ffd25a', 'lei', { 'In 1857 a great rebellio': 'happy' }),
  'Indian Officer': folk('brown square hooked black full mo thick', 'uni #b8242c #ffd25a', 'turban #f1ece0 #22304a', 'medal', { 'The anger ran deeper tha': 'worried' }),
  'Zulu Grandmother': folk('deep wide broad white f old lid', 'drape #8a5a32 #c8262c', 'isicholo+bare #b8443a #f1ece0', 'beads #f1ece0'),
  'Herder': folk('deep narrow broad black goatee', 'drape #b8582a #f1ece0', 'band+coils #f1ece0', 'crook', { 'Missionaries and officia': 'worried' }),
  'Palace Attendant': folk('brown wide broad grey old bald stubble', 'drape #c9a23a #b8582a', 'bald', 'lei'),
  'Plantation Worker': folk('tan round small black stubble', 'plain #3a4a6a #c8b890', 'straw #d8c08a', 'sickle')
};

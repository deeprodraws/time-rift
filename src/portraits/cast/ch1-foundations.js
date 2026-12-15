// Chapter 1's faces (Foundations: the Pecos River shelter, Lascaux, an early
// farming village and a city of Mesopotamia). Framing and emotions come from
// rig.js, shared clothes and hair from cast16.js. moods: how a line starts ->
// which face (else neutral).
import { SKINS } from '../rig.js';
import { BLACK, BROWN, GREY, GOLD, tunic, drape, hairCap } from '../cast16.js';

const WHITE = ['#6c5c70', '#b8acb8', '#e4dcd8', '#fffaf0'];
const SALT = ['#241c28', '#4a3e4a', '#7a6c74', '#aca0a4'];   // dark going grey
const WOOD = ['#4c2c18', '#8a5434', '#c08c54'];
const STONE = ['#4a4450', '#837c80', '#c0b8b0'];
const CLAY = ['#7c3c24', '#b8704a', '#dc9c6c'];
const TABLET = ['#8c6444', '#c49c6c', '#e4c898'];
const BONE = ['#a89478', '#e8dcc0', '#fffaf0'];
const WHEAT = ['#a87c28', '#d8ac40', '#f8e07c'];
const BRONZE = ['#6c3c18', '#c07c30', '#f0bc60'];
const WOOL = ['#b8a890', '#e8dcc8', '#fffaf0'];
const ARM = { light: ['#bc7058', '#f2bc90'], tan: ['#aa5e48', '#e8a870'], brown: ['#96483c', '#bc6c48'], deep: ['#6a3430', '#a8603c'] };

// ---------------------------------------------------------------- clothes
// t is a ramp [shadow, main, light]
// sewn hide: a slit neck laced with a thong
const hide = (t, lace = '#3c2418') => B => {
  tunic(B, t);
  B.P(t[0], [[37, 64], [54, 64], [46, 80]]);
  for (const y of [68, 73]) { B.L(lace, [[41, y], [50, y + 3]]); B.L(lace, [[50, y], [41, y + 3]]); }
  for (let y = 74; y < 92; y += 4) { B.L(t[0], [[22, y], [26, y + 1]]); B.L(t[0], [[68, y + 1], [72, y]]); }
};
// rows of fur tufts over the shoulders
const fur = (B, f) => {
  B.B(f[0], [[5, 92], [9, 77], [22, 67], [36, 65], [40, 76], [30, 92]]);
  B.B(f[0], [[85, 92], [81, 76], [68, 67], [56, 65], [52, 76], [62, 92]]);
  for (const [x, y] of [[13, 80], [22, 73], [32, 69], [18, 86], [27, 80], [59, 69], [69, 73], [78, 80], [64, 80], [73, 86]]) { B.L(f[1], [[x, y], [x - 2, y + 5]], 4, 1); B.D(f[2], x, y, 2, 1); }
};
// a woven cloak thrown over one shoulder and held with a bone pin
const cloak = (under, c) => B => {
  tunic(B, under);
  B.B(c[1], [[6, 92], [12, 74], [28, 65], [40, 66], [64, 92]]);
  B.P(c[2], [[13, 76], [26, 68], [32, 68], [18, 80]]);
  B.L(c[0], [[40, 66], [64, 92]], 3); B.L(c[0], [[24, 74], [40, 92]]);
  B.L(BONE[1], [[28, 68], [40, 76]], 3); B.O(BONE[2], 28, 68, 2.4);
};
const neckline = (t, col) => B => { tunic(B, t); B.L(col, [[35, 65], [45, 73], [56, 65]], 3); };
const beads = (B, cols, y = 67, sag = 11, n = 9) => { for (let i = 0; i < n; i++) B.O(cols[i % cols.length], 32 + i * (27 / (n - 1)), y + Math.sin(i / (n - 1) * Math.PI) * sag, 2.2); };
const sash = (B, c) => { B.L(c[0], [[18, 82], [46, 90], [76, 80]], 7); B.L(c[1], [[18, 81], [46, 89], [76, 79]], 4); };
// the Mesopotamian wrap: one bare-looking shoulder, fringe along the edge
const fringed = (under, c, fringe = GOLD) => B => {
  tunic(B, under);
  B.B(c[1], [[12, 92], [16, 76], [28, 66], [40, 68], [70, 92]]);
  B.P(c[2], [[18, 78], [28, 69], [33, 69], [22, 83]]);
  B.L(c[0], [[40, 68], [70, 92]], 3);
  for (let i = 0; i < 8; i++) B.L(fringe, [[41 + i * 3.8, 68 + i * 3.1], [38 + i * 3.8, 73 + i * 3.1]], 2);
};

// ---------------------------------------------------------------- hair
// a short crop that follows the skull and goes round the back of the ear
const crop = (H, h) => {
  hairCap(H, h, 26);
  H.B(h[1], [[56, 22], [65, 24], [68, 33], [66, 39], [63, 35], [60, 36], [59, 41], [57, 37], [57, 28]]);
  H.B(h[1], [[65, 34], [70, 37], [70, 48], [66, 55], [62, 54], [66, 50], [68, 42]]);
};
// what shows under a hat
const nape = (H, h) => {
  H.B(h[1], [[58, 23], [66, 24], [69, 34], [66, 39], [62, 35], [60, 37], [58, 41], [57, 30]]);
  H.B(h[1], [[65, 36], [70, 38], [69, 48], [65, 52], [66, 45]]);
  H.B(h[1], [[26, 25], [31, 26], [28, 32], [29, 39], [26, 34]]);
};
// parted hair with volume, framing the face
const parted = (H, h, drop = 0) => {
  H.B(h[1], [[23, 38 + drop], [22, 22], [32, 12], [46, 9], [61, 12], [70, 24], [70, 42], [66, 52 + drop], [62, 40], [59, 29], [45, 24], [32, 28], [28, 39]]);
  H.L(h[0], [[45, 11], [44, 24]]); H.L(h[2], [[30, 20], [41, 13]], 2); H.L(h[2], [[52, 13], [64, 21]], 2);
};
const curtain = (H, h) => H.B(h[1], [[23, 24], [44, 8], [66, 14], [75, 34], [77, 60], [80, 78], [66, 76], [55, 58], [27, 54]]);
const braid = (H, h, tie) => {
  H.L(h[1], [[65, 44], [71, 58], [68, 70], [70, 82]], 10, 5);
  for (const y of [55, 62, 69]) H.L(h[0], [[65, y], [73, y + 3]]);
  H.L(tie, [[66, 76], [73, 75]], 4);
};
const shine = (H, col) => H.L(col, [[45, 15], [54, 17], [58, 22]], 3, 1);
// rounds off the top of a bald head
const dome = (H, skin) => {
  H.B(skin[0], [[34, 15], [39, 10], [46, 8.5], [52, 10], [56, 14], [46, 13]]);
  H.B(skin[1], [[35, 16], [40, 11], [46, 9.5], [51, 11], [55, 15], [46, 17]]);
};
const fringe = (H, h) => {
  H.B(h[1], [[58, 24], [65, 26], [69, 33], [69, 43], [66, 46], [65, 39], [61, 36], [58, 30]]);
  H.onFace(h[1], [[0, 26], [30, 28], [27, 34], [29, 40], [25, 43], [0, 44]]);
  H.L(h[2], [[63, 29], [67, 37]]);
};

// ---------------------------------------------------------------- headwear
// Each is made wide enough for the whole head, pulled down (only a little, so raised
// brows still show), and clears the hair above its brim.
// a headband sits above the brows
const band = (H, col, pts, w) => H.L(col, pts.map(([x, y]) => [x, y - 3]), w);
const hat = draw => (H0, h) => { const H = H0.fit(1.14, 1); H.cut(23); draw(H, h); };
// a felt cap with a turned band
const feltCap = (c, band) => hat(H => {
  H.B(c[1], [[23, 27], [24, 14], [35, 6], [52, 5], [65, 12], [68, 27], [46, 23]]);
  H.B(c[2], [[40, 8], [53, 7], [62, 13], [49, 13]]);
  H.L(band, [[23, 26], [36, 22], [52, 21], [68, 26]], 5);
});
// a cloth wrapped over the head; `fall` is how far the far side hangs
const kerchief = (H, c) => {
  H.cut(23);
  H.B(c[1], [[21, 35], [19, 18], [30, 8], [47, 4], [64, 8], [74, 20], [74, 36], [68, 44], [63, 36], [61, 27], [44, 23], [30, 26], [25, 38]]);
  H.B(c[2], [[38, 7], [56, 7], [68, 15], [54, 13]]);
  H.L(c[0], [[30, 16], [46, 12], [62, 17], [70, 30]], 2);
};

// ---------------------------------------------------------------- face marks
const lines = (H, col) => { H.L(col, [[47, 49], [52, 54], [52, 60]]); H.L(col, [[59, 39], [63, 37]]); };
const smudge = (H, col, x, y) => { H.L(col, [[x, y], [x + 6, y - 2]], 3, 1); };
// dark eye paint, worn in Mesopotamia by men and women
const kohl = H => { H.L('#1c1020', [[57, 41], [63, 40]], 2, 1); H.L('#1c1020', [[29, 41], [25, 40]], 2, 1); };

// ---------------------------------------------------------------- things
// a hand closed round something
const fist = (B, x, y, skin) => { B.O(skin[0], x, y, 5.5, 5); B.O(skin[1], x, y - 1, 4.5, 3.6); for (const d of [-2, 1]) B.L(skin[0], [[x - 4, y + d], [x + 1, y + d]]); };
const spear = (B, x, skin) => {
  B.L(WOOD[0], [[x - 2, 92], [x + 6, 46]], 4); B.L(WOOD[2], [[x - 1, 90], [x + 6, 50]]);
  B.P(STONE[0], [[x + 2, 50], [x + 7, 30], [x + 11, 50]]); B.P(STONE[2], [[x + 7, 32], [x + 9, 48], [x + 6, 47]]);
  B.L('#c86a3a', [[x + 3, 52], [x + 9, 50]], 4);
  fist(B, x + 1, 76, skin);
};
// a clay tablet covered in wedges
const tablet = (B, x, y, w = 24, h = 22) => {
  B.B(TABLET[1], [[x, y + 3], [x + 4, y], [x + w - 4, y - 1], [x + w, y + 3], [x + w + 1, y + h - 3], [x + w - 4, y + h], [x + 4, y + h + 1], [x, y + h - 2]]);
  B.L(TABLET[2], [[x + 4, y + 2], [x + w - 4, y + 1]], 2);
  for (let r = 0; r < 3; r++) for (let i = 0; i < 4; i++) {
    const u = x + 4 + i * 5 + (r % 2), v = y + 6 + r * 6;
    B.P(TABLET[0], [[u, v], [u + 3, v], [u + 1, v + 2]]); B.L(TABLET[0], [[u + 1, v], [u + 1, v + 4]]);
  }
};
const stalks = (B, x, y, heads) => { for (const [u, v] of heads) { B.L(WHEAT[0], [[x, y], [u, v]], 3, 2); B.O(WHEAT[1], u, v, 3.2, 5); B.D(WHEAT[2], u - 1, v - 3, 2, 3); B.L(WHEAT[0], [[u, v - 3], [u, v + 3]]); } };
// a round-bellied jar with a narrow neck and a dark open mouth
const pot = (B, x, y, c = CLAY) => {
  B.B(c[1], [[x - 7, y - 16], [x + 7, y - 16], [x + 5, y - 9], [x + 13, y - 2], [x + 12, y + 8], [x + 6, y + 14], [x - 6, y + 14], [x - 12, y + 8], [x - 13, y - 2], [x - 5, y - 9]]);
  B.L(c[2], [[x - 9, y - 2], [x - 9, y + 5], [x - 5, y + 9]], 3);
  B.O(c[2], x, y - 16, 9, 3.4); B.O(c[0], x, y - 16, 6, 1.8);
  B.L(c[0], [[x - 11, y - 1], [x - 5, y + 2], [x, y - 1], [x + 5, y + 2], [x + 11, y - 1]], 2);
};
const basket = (B, x, y) => {
  B.P(WOOD[1], [[x - 14, y], [x + 14, y], [x + 10, y + 16], [x - 10, y + 16]]);
  for (const d of [4, 9, 14]) B.L(WOOD[0], [[x - 12, y + d], [x + 12, y + d]]);
  for (let i = -9; i <= 9; i += 6) B.L(WOOD[2], [[x + i, y + 2], [x + i * 0.8, y + 15]]);
  B.L(WOOD[2], [[x - 14, y], [x + 14, y]], 3);
};
const tray = (B, x, y) => { B.P(WOOD[1], [[x - 18, y], [x + 18, y - 3], [x + 18, y + 3], [x - 17, y + 6]]); B.L(WOOD[2], [[x - 17, y], [x + 17, y - 3]], 2); };
const loaf = (B, x, y) => { B.O('#a8682c', x, y, 9, 5); B.O('#e0a850', x, y - 1, 7.5, 3.8); B.D('#8c5424', x - 3, y - 2, 2, 1); B.D('#8c5424', x + 2, y, 2, 1); B.D('#f8d488', x + 1, y - 3, 2, 1); };

// the same brushes, holding a thing a little higher (negative: lower)
const lift = (B, n) => {
  const up = pts => pts.map(([x, y]) => [x, y - n]);
  return { P: (c, p) => B.P(c, up(p)), B: (c, p) => B.B(c, up(p)), L: (c, p, a, b) => B.L(c, up(p), a, b), O: (c, x, y, rx, ry) => B.O(c, x, y - n, rx, ry), D: (c, x, y, w, h) => B.D(c, x, y - n, w, h) };
};

// and the same, moved sideways
const shift = (B, n) => {
  const by = pts => pts.map(([x, y]) => [x + n, y]);
  return { P: (c, p) => B.P(c, by(p)), B: (c, p) => B.B(c, by(p)), L: (c, p, a, b) => B.L(c, by(p), a, b), O: (c, x, y, rx, ry) => B.O(c, x + n, y, rx, ry), D: (c, x, y, w, h) => B.D(c, x + n, y, w, h) };
};

// ---------------------------------------------------------------- the cast
export default {
  // ------------------------------------------------------------ Rock shelter by the Pecos River
  'Firekeeper': {
    skin: 'brown', jaw: 'round', nose: 'broad', hair: BLACK, thick: true,
    body: B => { hide(['#5c4230', '#8a6a46', '#ac8c64'])(B); sash(B, ['#8c4424', '#c86a3a']); beads(B, [BONE[1], '#c86a3a'], 66, 9, 9); },
    back: (H, h) => H.B(h[1], [[56, 26], [70, 36], [73, 56], [70, 70], [62, 66], [60, 50]]),
    hat: (H, h) => { crop(H, h); H.L(h[2], [[32, 19], [44, 15]], 2); H.L(h[2], [[52, 15], [62, 21]], 2); H.L('#96483c', [[50, 50], [55, 49]], 2, 1); },
    item: B => {   // the yucca stalk, twirled in a board until it glows
      B.P(WOOD[1], [[56, 84], [90, 78], [90, 86], [58, 92]]); B.L(WOOD[2], [[58, 84], [88, 79]], 2);
      B.L('#c8a860', [[74, 82], [80, 52]], 4); B.L('#f0dc98', [[74, 78], [79, 56]]);
      B.B('#e85c24', [[66, 82], [68, 74], [71, 78], [74, 70], [78, 79], [81, 75], [82, 82]]); B.B('#ffd25a', [[70, 82], [73, 76], [76, 81]]);
      fist(B, 78, 64, ARM.brown);
    },
    moods: {
      'Twirl the yucca stalk fa': 'happy',
      'Fire keeps us warm, cook': 'happy',
      'The fire went out in the': 'worried',
      'You did it! Warmth AND d': 'happy',
      'And the best part: the s': 'happy',
      'Several of these yucca f': 'happy'
    }
  },
  'Gatherer': {
    skin: 'tan', jaw: 'soft', nose: 'straight', hair: BROWN, female: true, iris: '#3c2418', eyeW: 11,
    body: B => { neckline(['#7a5c3c', '#a8845a', '#c4a478'], '#6a8a3a')(B); beads(B, ['#c8463a', BONE[1], '#6a8a3a'], 68, 12, 11); },
    back: curtain,
    hat: (H, h) => { parted(H, h); band(H, '#6a8a3a', [[23, 27], [33, 19], [46, 16], [60, 19], [70, 29]], 3); for (const [x, y] of [[62, 16], [66, 21]]) { H.O('#c8262c', x, y, 2.6); H.D('#f88c78', x - 1, y - 1); } },
    item: B0 => {   // a basket of berries, nuts and seed heads
      const B = lift(B0, 6);
      stalks(B, 20, 80, [[8, 66], [15, 62]]);
      for (const [x, y, c] of [[10, 76, '#8c2850'], [17, 73, '#c8262c'], [24, 75, '#8c2850'], [29, 77, '#a8743c'], [21, 78, '#c8262c'], [13, 79, '#a8743c']]) { B.O(c, x, y, 4); B.D('#ffffff', x - 1, y - 2); }
      basket(B, 19, 78);
    },
    moods: {
      'The hunters get all the ': 'happy',
      'Women here pick the seed': 'happy',
      'I left three baskets out': 'worried',
      'All three! Do not tell t': 'happy',
      'I know every seed on thi': 'happy'
    }
  },
  'Toolmaker': {
    skin: 'deep', jaw: 'square', nose: 'broad', hair: BLACK, beard: 'full', moustache: true, thick: true,
    body: B => { hide(['#4c3424', '#7a5a3a', '#9c7c54'])(B); B.L('#3c2418', [[66, 68], [34, 92]], 5); B.L('#8a5434', [[65, 68], [33, 92]], 2); },
    hat: (H, h) => { crop(H, h); H.L('#d8a860', [[24, 29], [44, 23], [66, 28]], 3); H.L(h[2], [[34, 18], [46, 15]], 2); },
    item: B => {   // a flint blade he is knapping, and the hammerstone
      B.P(STONE[0], [[66, 76], [72, 52], [82, 62], [80, 80], [72, 84]]);
      B.P(STONE[1], [[69, 74], [73, 56], [78, 66], [74, 78]]); B.L(STONE[2], [[72, 58], [73, 74]], 2);
      fist(B, 73, 81, ARM.deep);
      B.O(STONE[0], 17, 77, 9, 8); B.O(STONE[1], 16, 75, 7, 6); B.O(STONE[2], 13, 72, 2.4);
      fist(B, 18, 84, ARM.deep);
    },
    moods: {
      'Apes use tools. A stick ': 'happy',
      'Only human beings CONSTR': 'angry',
      'A sharp mind. Sharper th': 'happy',
      'Hm. Your mind needs more': 'sad',
      'This scraper took me all': 'happy'
    }
  },
  'Hunter': {
    skin: 'brown', jaw: 'long', nose: 'hooked', hair: BLACK, iris: '#2a1008', thick: true,
    body: B => { hide(['#44301e', '#6e5236', '#8c6c4c'])(B); fur(B, ['#5c4438', '#8c6c54', '#c4a484']); for (const x of [38, 45, 52]) B.P(BONE[1], [[x - 2, 70], [x + 2, 70], [x, 79]]); B.L('#3c2418', [[34, 65], [45, 71], [56, 65]], 2); },
    back: (H, h) => H.B(h[1], [[56, 24], [70, 32], [75, 56], [70, 68], [60, 60]]),
    hat: (H, h) => { crop(H, h); band(H, '#c86a3a', [[23, 30], [34, 24], [46, 22], [58, 24], [68, 30]], 5); band(H, '#8c4424', [[23, 31], [46, 24], [68, 31]], 1); H.L('#c86a3a', [[66, 30], [76, 44]], 4, 2); H.L('#a83028', [[50, 46], [58, 45]], 2); H.L('#a83028', [[51, 49], [58, 48]], 2); },
    item: B => spear(B, 76, ARM.brown),
    moods: {
      'Animals are circling the': 'worried',
      'Without fire you are jus': 'worried',
      'You drove them all off w': 'happy',
      'You have fire now. Walk ': 'happy',
      'The hunt is the center o': 'happy'
    }
  },
  'Elder': {
    skin: 'tan', jaw: 'gaunt', nose: 'long', hair: WHITE, beard: 'long', moustache: 'big', old: true, lidded: true, brow: '#b8acb8',
    body: B => { hide(['#54463a', '#7a6a52', '#9c8c70'])(B); fur(B, ['#6c5c50', '#a8947c', '#e4d4bc']); sash(B, ['#70301c', '#a8503a']); },
    back: (H, h) => H.B(h[1], [[24, 24], [44, 9], [66, 15], [74, 34], [76, 56], [80, 72], [66, 74], [56, 62], [30, 54]]),
    hat: (H, h) => {
      parted(H, h, 6);
      H.B(h[1], [[58, 30], [68, 32], [72, 50], [74, 62], [64, 64], [58, 52], [58, 40]]);   // hair over the ear
      H.L(h[1], [[70, 60], [74, 76]], 5, 1); H.L(h[1], [[75, 62], [83, 72]], 4, 1);
      H.L(h[0], [[61, 34], [64, 48], [68, 60]]); H.L(h[2], [[68, 36], [72, 52], [75, 66]], 2);
      H.L(h[2], [[30, 18], [42, 12]], 3); H.L(h[2], [[52, 13], [66, 24], [69, 40]], 3);
      band(H, '#8c3c24', [[23, 30], [33, 23], [46, 21], [60, 24], [69, 31]], 3);
      H.O('#48b8b0', 44, 18, 3);
    },
    item: B => {   // a tall walking staff with a carved knob
      B.L(WOOD[0], [[78, 92], [80, 34]], 6); B.L(WOOD[2], [[77, 90], [79, 40]]);
      B.O(WOOD[0], 80, 32, 6); B.O(WOOD[1], 79, 31, 4.4); B.L('#a8503a', [[76, 42], [84, 41]], 4);
      fist(B, 79, 72, ARM.tan);
    },
    moods: {
      'The sky is splitting ope': 'surprised',
      'Welcome, traveler. You a': 'happy',
      'We are a band of about 3': 'worried',
      'There is not enough game': 'sad',
      'So some of us will move ': 'sad',
      'The rift waits to the ea': 'worried'
    }
  },
  'Kid': {
    skin: 'brown', jaw: 'round', nose: 'small', hair: BLACK, child: true, eyeW: 11, iris: '#2a1008',
    body: B => { hide(['#7a5c3c', '#a8845a', '#c4a478'])(B); beads(B, [BONE[1], '#48b8b0'], 67, 9, 7); },
    hat: (H, h) => {
      hairCap(H, h, 30);
      H.B(h[1], [[60, 24], [70, 34], [68, 48], [64, 44], [62, 34]]);
      H.L(h[1], [[32, 20], [28, 30]], 5, 1); H.L(h[1], [[42, 19], [37, 28]], 5, 1); H.L(h[1], [[52, 19], [49, 27]], 5, 1);
      H.L(h[1], [[46, 14], [43, 5]], 5, 1); H.L(h[1], [[50, 14], [56, 7]], 4, 1);   // a tuft that will not lie flat
      H.L('#96483c', [[51, 51], [55, 50]], 2, 1);
    },
    item: B0 => {   // Rock
      const B = lift(B0, 5);
      B.B(STONE[0], [[58, 76], [66, 66], [80, 68], [87, 78], [80, 88], [64, 87]]);
      B.B(STONE[1], [[61, 74], [68, 68], [78, 70], [73, 78], [64, 80]]);
      B.D(STONE[2], 66, 71, 4, 2);
      for (const x of [69, 76]) { B.O('#fffaf0', x, 77, 2.6); B.D('#2a1224', x, 77, 2, 2); }
      B.L('#2a1224', [[70, 82], [73, 83], [76, 82]]);
      fist(B, 68, 88, ARM.brown);
    },
    moods: {
      'I made a tool! It is a r': 'happy',
      'Grandma says people walk': 'surprised'
    }
  },

  // ------------------------------------------------------------ Lascaux
  'Cave Painter': {
    skin: 'tan', jaw: 'long', nose: 'long', hair: BROWN, beard: 'jaw', moustache: true, iris: '#3c2418',
    body: B => { hide(['#60381c', '#8a5a3a', '#ac7c54'])(B); fur(B, ['#4c3420', '#7c5c3c', '#b09064']); beads(B, [BONE[2]], 68, 12, 7); },
    back: (H, h) => H.B(h[1], [[54, 22], [72, 32], [78, 58], [72, 70], [60, 62]]),
    hat: (H, h) => {
      crop(H, h);
      H.B(h[1], [[60, 24], [70, 34], [70, 52], [64, 48], [62, 34]]);
      band(H, '#d8a040', [[23, 30], [34, 23], [46, 21], [58, 23], [69, 30]], 5); band(H, '#a87028', [[23, 31], [46, 24], [69, 31]], 1);
      smudge(H, '#b8341c', 49, 49); smudge(H, '#b8341c', 50, 52); H.L('#b8341c', [[31, 49], [34, 48]], 2);
    },
    item: B0 => {   // a shell of red ochre and a chewed-twig brush
      const B = lift(B0, 3);
      B.B(BONE[1], [[4, 76], [30, 76], [26, 86], [17, 89], [8, 86]]); B.L(BONE[0], [[6, 80], [17, 89], [28, 80]]); B.L(BONE[0], [[17, 78], [17, 87]]);
      B.O('#8c2014', 17, 76, 12, 3.6); B.O('#c8461c', 17, 75, 9, 2.4);
      B.L(WOOD[1], [[74, 92], [82, 60]], 4); B.L(WOOD[2], [[74, 90], [81, 63]]);
      B.B('#8c2014', [[78, 62], [80, 50], [85, 48], [87, 55], [85, 63]]); B.L('#c8461c', [[82, 53], [83, 60]], 2);
      fist(B, 76, 80, ARM.tan);
    },
    moods: {
      'Shh. Do you hear it? The': 'worried',
      'Something is tearing at ': 'worried',
      'Look at them, all lit up': 'happy',
      'The hunt is everything t': 'happy',
      'One of my animals is mis': 'sad',
      'You understand time bett': 'happy',
      'That is not the order of': 'worried',
      'Light all eight lamps. Y': 'worried',
      'If you see a big red ani': 'worried'
    }
  },
  'Apprentice': {
    skin: 'light', jaw: 'soft', nose: 'small', hair: BROWN, female: true, child: true, eyeW: 11, iris: '#2c5080',
    body: B => { hide(['#6c5034', '#9a7a52', '#bc9c70'])(B); beads(B, [BONE[1], '#c8461c'], 67, 10, 9); },
    back: (H, h) => H.B(h[1], [[22, 26], [44, 9], [68, 18], [76, 40], [74, 58], [62, 56], [26, 48]]),
    hat: (H, h) => {
      parted(H, h);
      H.O(h[1], 60, 14, 8, 6); H.L(h[2], [[57, 11], [63, 10]], 2); H.L('#c8461c', [[55, 17], [65, 17]], 3);   // a knot tied up out of the paint
      H.O('#c8461c', 54, 50, 2, 1.6); H.D('#c8461c', 57, 52, 2, 2);   // and paint where it got anyway
    },
    item: B0 => {   // her bowl of red earth
      const B = lift(B0, 3);
      B.B(STONE[1], [[58, 76], [88, 76], [84, 87], [73, 91], [62, 87]]); B.L(STONE[2], [[62, 80], [66, 87]], 2);
      B.O('#8c2014', 73, 76, 14, 4); B.O('#c8461c', 72, 75, 10, 2.6);
      B.L('#f2bc90', [[57, 87], [66, 84]], 7, 5); B.O('#c8461c', 65, 83, 2);
    },
    moods: {
      'I mix the red paint from': 'sad',
      'Someday people will come': 'happy'
    }
  },

  // ------------------------------------------------------------ The first village
  'Seed-Keeper': {
    skin: 'brown', jaw: 'narrow', nose: 'straight', hair: BLACK, female: true, old: true, iris: '#2a1008', earring: BONE[1],
    body: B => { neckline(['#48602a', '#6a8a3a', '#8cac54'], '#d8a040')(B); beads(B, ['#d8a040', '#8c3c24'], 70, 10, 9); },
    back: (H, h) => H.B('#a88c58', [[54, 20], [74, 30], [80, 60], [76, 76], [64, 70], [60, 48]]),
    hat: (H, h) => {
      H.L(h[1], [[29, 33], [40, 24], [60, 29]], 6, 4);
      kerchief(H, ['#a88c58', '#d8c08a', '#f0e0b0']);
      H.L('#d8a040', [[24, 33], [32, 25], [45, 22], [60, 26], [65, 36]], 3);
      H.L(h[2], [[33, 27], [41, 24], [52, 25]], 2);
    },
    item: B0 => {   // a leather pouch of seed grain
      const B = lift(B0, 3);
      B.B('#8a5434', [[6, 80], [11, 72], [27, 72], [33, 82], [28, 92], [10, 92]]); B.L('#a87048', [[11, 81], [13, 88]], 3);
      B.O('#f4d860', 19, 72, 9, 4); for (const [x, y] of [[14, 71], [18, 69], [22, 72], [25, 70], [19, 73]]) B.D('#a87c28', x, y, 2, 2);
      B.L('#3c2418', [[10, 76], [29, 76]], 3);
      stalks(B, 27, 90, [[34, 68], [38, 76]]);
      fist(B, 28, 87, ARM.brown);
    },
    moods: {
      'For generations my famil': 'happy',
      'Then we noticed: drop th': 'surprised',
      'Women likely made the fi': 'happy',
      'Look at that harvest! Br': 'happy',
      'Barley, wheat, more barl': 'happy'
    }
  },
  'Herder': {
    skin: 'tan', jaw: 'wide', nose: 'broad', hair: BLACK, moustache: 'big', stubble: true, thick: true,
    body: B => { hide(['#60461e', '#8a6a3a', '#ac8c54'])(B); fur(B, WOOL); },
    hat: (H, h) => { nape(H, h); hat(H2 => {
      H2.B('#8c1c24', [[25, 22], [28, 10], [38, 4], [52, 4], [63, 11], [66, 22]]);
      H2.B('#b8242c', [[33, 8], [50, 5], [62, 12], [62, 22], [44, 20]]);
      H2.O(GOLD, 45, 5, 3, 2);
      H2.B('#7a5a38', [[20, 21], [33, 17], [50, 16], [70, 21], [71, 29], [52, 25], [36, 25], [21, 29]]);
      for (const x of [25, 32, 40, 48, 56, 63]) { H2.L('#a08058', [[x, 19], [x + 3, 23]], 3, 1); }
    })(H, h); },
    item: B0 => {   // one of the goats, who has not agreed to be tamed
      const B = lift(B0, -3);
      B.B('#c8b8a0', [[58, 92], [62, 74], [78, 74], [84, 92]]);
      B.B('#e8dcc8', [[58, 60], [66, 53], [78, 54], [82, 64], [78, 76], [66, 80], [56, 74], [54, 66]]);
      B.L('#8a7a62', [[68, 55], [66, 46], [60, 43]], 4, 2); B.L('#8a7a62', [[75, 55], [78, 46], [84, 43]], 4, 2);
      B.L('#c8b8a0', [[78, 62], [88, 68]], 5, 2);
      for (const x of [63, 74]) { B.O('#f4d860', x, 64, 2.8); B.L('#2a1224', [[x - 2, 64], [x + 2, 64]], 2); }
      B.O('#e4a898', 58, 72, 4, 3); B.D('#6c3c40', 56, 71, 2, 1); B.D('#6c3c40', 60, 71, 2, 1);
      B.L('#b8a890', [[63, 79], [61, 87]], 4, 1);
      B.L('#e8a870', [[50, 90], [66, 87]], 7, 6);
    },
    moods: {
      'We are taming goats. Wel': 'worried',
      'Four of them got out. Wa': 'worried',
      'All four! Domestic anima': 'happy',
      'They run from you. So wa': 'worried',
      'That one is called Barle': 'happy'
    }
  },
  'Hunter Who Refuses': {
    skin: 'deep', jaw: 'gaunt', nose: 'straight', hair: BLACK, beard: 'goatee', moustache: 'big', thick: true, lidded: true,
    body: B => { hide(['#342820', '#5a4a3a', '#7c6a54'])(B); sash(B, ['#70301c', '#a8503a']); for (const x of [36, 43, 50, 57]) B.P(BONE[2], [[x - 2, 68], [x + 2, 69], [x - 1, 77]]); B.L('#3c2418', [[32, 66], [46, 70], [60, 66]], 2); },
    back: (H, h) => H.B(h[1], [[56, 22], [70, 30], [76, 52], [70, 66], [60, 56]]),
    hat: (H, h) => {
      crop(H, h);
      H.O(h[1], 50, 9, 9, 7); H.L(h[2], [[46, 7], [54, 6]], 2); H.L('#a8503a', [[42, 14], [58, 14]], 4);   // a warrior's knot
      H.L('#4a2030', [[52, 29], [58, 36]]);
    },
    item: B => {   // the bow he will not trade for a plough
      B.L('#e8e0d0', [[74, 34], [68, 92]]);
      B.L(WOOD[0], [[74, 34], [84, 46], [86, 62], [78, 74], [80, 84], [70, 92]], 6, 4); B.L(WOOD[2], [[76, 38], [83, 48], [84, 60]]);
      B.L('#a8503a', [[76, 70], [82, 75]], 5);
      fist(B, 79, 79, ARM.deep);
    },
    moods: {
      'Farming? No thanks. You ': 'angry',
      'Crowded villages bring d': 'worried',
      'Think farming is so grea': 'angry',
      'Fine. You know the costs': 'sad',
      'Ha! You do not even know': 'happy',
      'When things got bad, we ': 'happy'
    }
  },
  'Potter': {
    skin: 'brown', jaw: 'wide', nose: 'broad', hair: BLACK, female: true, earring: '#48b8b0',
    body: B => { neckline(['#8c4c2c', '#b8704a', '#d49068'], '#e8d8b0')(B); B.P('#7a5a44', [[30, 78], [62, 78], [68, 92], [24, 92]]); B.L('#7a5a44', [[32, 80], [30, 68]], 3); },
    hat: (H, h) => {
      H.L(h[1], [[26, 35], [38, 24], [58, 27]], 7, 4);
      H.cut(23);
      // the knot and its two tails sit at the back
      H.L('#c8b48c', [[66, 20], [80, 14]], 7, 2); H.L('#c8b48c', [[68, 24], [82, 30]], 7, 2);
      H.B('#e8d8b0', [[21, 34], [19, 18], [30, 8], [47, 4], [64, 8], [73, 18], [70, 32], [61, 27], [44, 23], [30, 26], [25, 36]]);
      H.B('#fff4d8', [[38, 7], [56, 7], [67, 15], [54, 13]]);
      H.L('#b8704a', [[22, 26], [34, 18], [50, 16], [66, 21]], 3); H.L('#c8b48c', [[30, 13], [46, 9], [62, 12]]);
      H.O('#c8b48c', 69, 21, 4);
      H.L(h[2], [[34, 27], [43, 24], [52, 25]], 2);
      smudge(H, '#8c5c48', 51, 51);
    },
    item: B => { pot(B, 74, 75); B.L('#96483c', [[50, 89], [64, 84]], 7, 6); fist(B, 65, 82, ARM.brown); },
    moods: {
      'I build pots by rolling ': 'happy',
      'Pots store the harvest. ': 'happy'
    }
  },
  'Granary Keeper': {
    skin: 'tan', jaw: 'round', nose: 'hooked', hair: BROWN, moustache: true, old: true, iris: '#3c2418',
    body: B => { neckline(['#806c30', '#a8904a', '#c8b068'], '#5a4630')(B); B.L('#5a4630', [[20, 70], [64, 92]], 5); B.L(BONE[1], [[36, 68], [45, 78]]); B.O(STONE[0], 46, 80, 3.6, 5); B.D(STONE[2], 45, 77, 2, 3); },
    hat: (H, h) => { nape(H, h); feltCap(['#b8a880', '#e8d8b0', '#fff4d8'], '#a8904a')(H, h); },
    item: B => {   // a bulging sack of grain
      B.B('#a88c60', [[60, 70], [66, 64], [78, 64], [82, 70], [90, 84], [86, 92], [58, 92], [54, 84]]);
      B.B('#c8ac7c', [[60, 74], [68, 70], [68, 86], [58, 86]]);
      B.O('#f4d860', 72, 65, 9, 4); for (const [x, y] of [[67, 63], [72, 62], [77, 65], [73, 67]]) B.D('#a87c28', x, y, 2, 2);
      B.L('#6c5434', [[62, 69], [82, 69]], 3);
      stalks(B, 80, 68, [[85, 55], [77, 53]]);
      B.L('#e8a870', [[52, 86], [64, 82]], 7, 6);
    },
    moods: {
      'Grain for the granary? W': 'happy',
      'It also means everyone f': 'worried',
      'You chased off the raide': 'happy',
      'RAIDERS! They are going ': 'surprised',
      'The granary is empty. Ta': 'sad',
      'With a surplus, people c': 'happy'
    }
  },
  'Baker': {
    skin: 'light', jaw: 'round', nose: 'small', hair: GREY, female: true, old: true, iris: '#2c5080',
    body: B => { neckline(['#a89870', '#d8c8a0', '#f0e4c4'], '#8a5434')(B); B.P('#fffaf0', [[32, 74], [60, 74], [66, 92], [26, 92]]); B.L('#fffaf0', [[34, 76], [30, 67]], 3); B.L('#fffaf0', [[58, 76], [62, 67]], 3); },
    hat: (H, h) => {
      H.L(h[1], [[25, 36], [36, 24], [56, 25], [64, 36]], 7, 5);
      H.cut(22);
      H.L('#c86a3a', [[67, 18], [77, 24], [78, 36]], 8, 3); H.L('#8c4424', [[68, 20], [72, 32]], 5, 2);   // the knot's two ends
      H.B('#c86a3a', [[21, 30], [19, 18], [28, 9], [45, 5], [62, 9], [72, 19], [73, 32], [62, 26], [44, 22], [30, 25]]);
      H.B('#e89060', [[30, 11], [46, 7], [61, 11], [69, 19], [52, 15], [34, 16]]);
      H.O('#c86a3a', 66, 16, 5);
      band(H, '#8c4424', [[23, 27], [34, 21], [48, 19], [62, 22], [72, 29]], 3);
      for (const [x, y] of [[31, 17], [42, 13], [54, 13], [62, 18]]) H.D('#fff4d8', x, y, 2, 2);
      H.L(h[2], [[32, 27], [42, 24], [54, 26]], 2); H.L(h[2], [[52, 23], [62, 29], [65, 36]]); H.L(h[0], [[40, 25], [34, 30]]);
      H.O('#fffaf0', 53, 51, 3, 2); H.O('#fffaf0', 33, 28, 2, 1.4);   // flour
    },
    item: B0 => { const B = lift(B0, 3); loaf(B, 12, 74); loaf(B, 27, 72); loaf(B, 20, 68); tray(B, 20, 80); B.L('#f2bc90', [[36, 90], [27, 84]], 7, 6); },
    moods: {
      'People were baking bread': 'happy',
      'Now I bake bread every d': 'happy'
    }
  },

  // ------------------------------------------------------------ City between the rivers
  'Canal Overseer': {
    skin: 'tan', jaw: 'square', nose: 'long', hair: BLACK, beard: 'long', moustache: true, thick: true,
    body: B => { fringed(['#b8ac98', '#e7dfcc', '#fffaf0'], ['#c8bca4', '#e7dfcc', '#fffaf0'], '#a89878')(B); sash(B, ['#285878', '#3f88a8']); },
    hat: (H, h) => {
      crop(H, h);
      band(H, '#3f88a8', [[23, 30], [34, 23], [46, 21], [58, 23], [69, 30]], 4); band(H, '#8cc8d8', [[30, 24], [46, 20], [58, 22]], 1);
      for (const x of [61, 66]) H.L(h[2], [[x, 38], [x + 2, 50]]);
    },
    item: B => {   // a surveyor's rod and a coil of measuring cord
      B.L(WOOD[1], [[78, 92], [82, 38]], 5);
      for (let y = 44; y < 90; y += 8) B.L('#f4eedc', [[78.5 + (92 - y) / 14, y], [81.5 + (92 - y) / 14, y - 3]], 3);
      fist(B, 79, 76, ARM.tan);
      for (const r of [11, 7]) for (let i = 0; i < 16; i++) lift(B, 5).L(r === 11 ? '#a87c48' : '#c89c60', [[17 + Math.cos(i / 16 * 6.29) * r, 80 + Math.sin(i / 16 * 6.29) * r * 0.8], [17 + Math.cos((i + 1) / 16 * 6.29) * r, 80 + Math.sin((i + 1) / 16 * 6.29) * r * 0.8]], 3);
    },
    moods: {
      'Five villages share thes': 'worried',
      'That is why irrigation n': 'worried',
      'Show me you understand. ': 'happy',
      "Hammurabi's law says: if": 'happy'
    }
  },
  'Scribe Teacher': {
    skin: 'tan', jaw: 'long', nose: 'hooked', hair: BLACK, bald: true, beard: 'full', moustache: true, iris: '#2a1008',
    body: B => { fringed(['#4a2c50', '#6a3f6f', '#8c5c90'], ['#3c2444', '#54325c', '#74507c'])(B); },
    hat: (H, h) => { dome(H, SKINS.tan.slice(2)); fringe(H, h); shine(H, '#f8c890'); kohl(H); H.L('#aa5e48', [[36, 24], [44, 22], [53, 24]]); },
    item: B => {
      tablet(B, 4, 61, 26, 23);
      B.L(WOOD[0], [[72, 90], [84, 58]], 5); B.L('#e8d8a0', [[73, 87], [83, 60]], 2); B.P('#e8d8a0', [[82, 57], [88, 52], [86, 60]]);
      fist(B, 75, 80, ARM.tan);
    },
    moods: {
      'Another student? Sit. We': 'angry',
      'Writing takes years to m': 'angry',
      'Show me what writing and': 'happy',
      'Because of writing, know': 'happy'
    }
  },
  'Judge': {
    skin: 'brown', jaw: 'wide', nose: 'long', hair: BLACK, beard: 'long', moustache: 'big', old: true, thick: true, lidded: true, iris: '#2a1008',
    body: B => { fringed(['#1c3c60', '#2f5a8a', '#4c7cac'], ['#a87c28', '#e8b84a', '#f8d878'], '#fff2b0')(B); },
    back: (H, h) => H.O(h[1], 67, 44, 9, 12),
    hat: (H, h) => {
      crop(H, h);
      for (const [x, y] of [[65, 38], [69, 44], [66, 50], [71, 50]]) { H.O(h[1], x, y, 3.4); H.D(h[2], x - 1, y - 2, 2, 1); }
      band(H, '#e8b84a', [[23, 30], [34, 23], [46, 21], [58, 23], [69, 30]], 5); band(H, '#fff2b0', [[30, 24], [46, 20], [58, 22]], 1);
    },
    item: B => {   // the law code carved on black stone
      B.B('#1c1820', [[60, 92], [61, 62], [66, 54], [76, 51], [84, 57], [88, 70], [89, 92]]);
      B.L('#4c4454', [[64, 66], [65, 88]], 3);
      B.L('#c8b8a0', [[68, 61], [80, 60]]);
      for (let r = 0; r < 5; r++) for (let i = 0; i < 5; i++) B.D('#c8b8a0', 67 + i * 4 + (r % 2), 67 + r * 5, 2, 2);
      B.L('#bc6c48', [[52, 88], [63, 83]], 7, 6);
    },
    moods: {
      'This is a court of King ': 'happy',
      'The code is carved on a ': 'worried',
      'Spoken like a true judge': 'happy',
      'No, no. The code is the ': 'angry',
      'Strict rules, harsh puni': 'worried'
    }
  },
  'Merchant': {
    skin: 'tan', jaw: 'wide', nose: 'hooked', hair: BLACK, moustache: 'big', iris: '#3c2418', earring: GOLD,
    body: B => { fringed(['#8c4420', '#c86a3a', '#e48c58'], ['#a85428', '#d87c48', '#f0a070'])(B); beads(B, [GOLD, '#48b8b0'], 66, 9, 9); },
    hat: (H, h) => { nape(H, h); feltCap(['#285878', '#3f88a8', '#68acc4'], GOLD)(H, h); H.L('#285878', [[30, 14], [45, 10], [62, 14]], 2); H.O('#285878', 46, 6, 4, 2.6); H.O(GOLD, 41, 24, 2.6); },
    item: B0 => {   // a balance: silver against barley
      const B = shift(lift(B0, 5), -6);
      B.L(WOOD[1], [[73, 92], [73, 62]], 4); B.L(BRONZE[1], [[59, 66], [87, 62]], 3); B.O(BRONZE[2], 73, 63, 3);
      for (const [x, y] of [[61, 66], [85, 63]]) {
        B.L(BRONZE[0], [[x, y], [x - 6, y + 13]]); B.L(BRONZE[0], [[x, y], [x + 6, y + 13]]);
        B.B(BRONZE[1], [[x - 7, y + 13], [x + 7, y + 13], [x + 4, y + 18], [x - 4, y + 18]]);
      }
      B.O('#d0ccdc', 61, 77, 4, 2.4); B.O(WHEAT[1], 85, 74, 4.4, 2.6);
      fist(B, 73, 85, ARM.tan);
    },
    moods: {
      'A city cannot feed itsel': 'happy',
      'People are suspicious of': 'angry',
      'You know your way around': 'happy',
      'You would get lost on th': 'happy',
      'Writing helps me keep re': 'happy'
    }
  },
  'Priest': {
    skin: 'light', jaw: 'soft', nose: 'straight', hair: BLACK, bald: true, iris: '#2a1008', eyeW: 11,
    body: B => { fringed(['#b8ac98', '#f1ece0', '#fffaf0'], ['#c8bca4', '#e7dfcc', '#fffaf0'], '#e8b84a')(B); B.L('#a87c28', [[30, 66], [45, 76], [60, 66]], 7); B.L('#e8b84a', [[31, 66], [45, 75], [59, 66]], 4); for (const x of [38, 45, 52]) B.O('#2c5ca8', x, x === 45 ? 74 : 71, 1.8); },
    hat: H => { dome(H, SKINS.light.slice(2)); shine(H, '#ffdcb0'); kohl(H); },   // Sumerian priests shaved their heads
    item: B => {   // an offering of dates and barley
      stalks(B, 73, 76, [[64, 62], [70, 56], [79, 57], [85, 63]]);
      for (const [x, y] of [[66, 73], [73, 71], [80, 73]]) { B.O('#6c3418', x, y, 4, 3); B.D('#c07c4c', x - 1, y - 2, 2, 1); }
      B.B(BRONZE[1], [[58, 75], [88, 75], [83, 83], [76, 85], [76, 89], [81, 92], [65, 92], [70, 89], [70, 85], [63, 83]]);
      B.L(BRONZE[2], [[60, 76], [86, 76]], 2);
      B.L('#f2bc90', [[53, 89], [67, 85]], 7, 6);
    },
    moods: {
      'We honor many gods and g': 'happy',
      'A surplus of grain lets ': 'happy',
      'The gods are pleased. Mo': 'happy',
      'The gods are not pleased': 'angry',
      'Every farming society ma': 'happy'
    }
  },
  'Bronze Smith': {
    skin: 'deep', jaw: 'wide', nose: 'broad', hair: BLACK, moustache: 'big', stubble: true, thick: true,
    body: B => { hide(['#44301e', '#6e5236', '#8c6c4c'])(B); B.B('#8c5424', [[24, 92], [28, 72], [38, 66], [40, 92]]); B.B('#8c5424', [[68, 92], [63, 72], [53, 66], [51, 92]]); B.L('#c87a3a', [[34, 70], [34, 90]], 5); B.L('#c87a3a', [[58, 70], [58, 90]], 5); },
    hat: (H, h) => { crop(H, h); band(H, '#c87a3a', [[23, 30], [34, 23], [46, 21], [58, 23], [69, 30]], 5); band(H, '#8c5424', [[23, 31], [46, 24], [69, 31]], 1); smudge(H, '#4a2030', 49, 49); H.D('#f8b860', 58, 45, 2, 2); },
    item: B => {   // a new bronze axe head, and the hammer
      B.L(WOOD[1], [[71, 92], [79, 62]], 5);
      B.B(BRONZE[1], [[70, 57], [80, 58], [86, 50], [91, 58], [88, 72], [83, 66], [72, 66]]);
      B.L(BRONZE[2], [[86, 54], [89, 60], [87, 68]], 3); B.L(BRONZE[0], [[78, 58], [78, 66]], 3);
      fist(B, 74, 80, ARM.deep);
      B.L(WOOD[0], [[18, 92], [16, 70]], 5); B.P(STONE[0], [[5, 66], [27, 63], [28, 74], [6, 77]]); B.L(STONE[2], [[8, 68], [25, 66]], 2);
      fist(B, 17, 84, ARM.deep);
    },
    moods: {
      'Tin plus copper. Melt th': 'happy',
      'Do you know what came be': 'happy',
      'Good. You know your ages': 'happy',
      'Wrong order. Go cool off': 'angry',
      'The wheel is a fine inve': 'happy'
    }
  },
  'Sulking Student': {
    skin: 'light', jaw: 'round', nose: 'broad', hair: BROWN, child: true, eyeW: 11, iris: '#3c2418',
    body: neckline(['#9c845c', '#c9b48a', '#e4d4ac'], '#7a6a52'),
    hat: (H, h) => {
      hairCap(H, h, 29);
      H.B(h[1], [[60, 24], [69, 33], [68, 47], [63, 44], [61, 34]]);
      for (const [x, y] of [[30, 22], [38, 17], [47, 15], [56, 17], [63, 23]]) { H.O(h[1], x, y, 5); H.L(h[2], [[x - 2, y - 2], [x + 2, y - 3]]); }
      // date pits, still stuck from the cage
      for (const [x, y] of [[36, 17], [57, 20], [52, 13]]) { H.O('#a8743c', x, y, 2.4, 1.6); H.D('#e8c488', x - 1, y - 1, 2, 1); }
      H.L('#bc7058', [[50, 47], [56, 49]]);
    },
    item: B0 => {   // the tablet with the two wedges mixed up
      const B = lift(B0, 6);
      tablet(B, 56, 68, 26, 21);
      B.L('#c8262c', [[70, 70], [82, 84]], 3); B.L('#c8262c', [[82, 70], [70, 84]], 3);
      B.L('#f2bc90', [[52, 88], [62, 84]], 6, 5);
    },
    moods: {
      'I spent all morning in t': 'sad',
      'Only some children, most': 'sad'
    }
  },

  // ------------------------------------------------------------ Indoors, the village
  'Grandfather': {
    skin: 'light', jaw: 'round', nose: 'broad', hair: GREY, beard: 'full', moustache: 'big', old: true, bald: true, iris: '#4c2c18', brow: '#b8acb0',
    body: cloak(['#54463a', '#7a6a52', '#9c8c70'], ['#70301c', '#a8503a', '#c87458']),
    hat: (H, h) => { dome(H, SKINS.light.slice(2)); fringe(H, h); shine(H, '#ffdcb0'); H.L(h[2], [[30, 32], [34, 29], [39, 31]], 3, 1); H.L(h[2], [[47, 30], [54, 28], [61, 32]], 4, 1); },
    item: B0 => {   // a warm bowl of porridge
      const B = shift(B0, -4);
      for (const x of [68, 78]) B.L('#e4e0f0', [[x, 72], [x - 3, 66], [x + 1, 60]], 2, 1);
      B.B(CLAY[1], [[58, 75], [88, 75], [84, 87], [73, 91], [62, 87]]); B.L(CLAY[2], [[62, 80], [66, 87]], 2); B.L(CLAY[0], [[60, 81], [86, 81]]);
      B.O(WHEAT[2], 73, 75, 14, 4); B.O(WHEAT[1], 72, 74, 8, 2);
      B.L(WOOD[2], [[76, 74], [86, 64]], 4);
      B.L('#f2bc90', [[53, 87], [66, 84]], 7, 6);
    },
    moods: {
      'My grandparents followed': 'happy',
      'Farming began around the': 'happy'
    }
  },
  'Mother': {
    skin: 'brown', jaw: 'round', nose: 'small', hair: BLACK, female: true, iris: '#2a1008', earring: '#c8463a',
    body: cloak(['#7a5c3c', '#a8845a', '#c4a478'], ['#48602a', '#6a8a3a', '#8cac54']),
    hat: (H, h) => { parted(H, h); band(H, '#6a8a3a', [[23, 27], [33, 19], [46, 16], [60, 19], [70, 29]], 4); braid(H, h, '#6a8a3a'); },
    item: B => {   // the baby in its wrap
      B.B('#c8a878', [[2, 84], [6, 70], [18, 62], [30, 68], [38, 84], [30, 92], [8, 92]]);
      B.O('#bc6c48', 19, 73, 8, 7.5); B.O('#d68c5a', 20, 74, 6, 5);
      B.L('#2a1c2a', [[13, 68], [19, 66], [26, 69]], 3, 2);
      for (const x of [17, 23]) B.L('#2a1224', [[x - 2, 73], [x, 74], [x + 2, 73]]);
      B.L('#6e3040', [[19, 78], [22, 78]]);
      B.B('#e4c894', [[4, 80], [14, 82], [28, 80], [36, 86], [28, 92], [8, 92]]); B.L('#a87c48', [[8, 82], [30, 90]], 3);
      fist(B, 31, 86, ARM.brown);
    },
    moods: {
      'Farm families usually wa': 'happy',
      'Not too many, though. Ev': 'worried'
    }
  },
  'Stone Grinder': {
    skin: 'tan', jaw: 'long', nose: 'broad', hair: SALT, beard: 'jaw', moustache: 'big', old: true, stubble: true,
    body: B => { cloak(['#4c3424', '#7a5a3a', '#9c7c54'], ['#4c4438', '#706450', '#90846c'])(B); },
    hat: (H, h) => { crop(H, h); band(H, BONE[0], [[23, 30], [34, 23], [46, 21], [58, 23], [69, 30]], 4); H.L(h[2], [[32, 18], [46, 15], [58, 19]], 2); lines(H, '#aa5e48'); },
    item: B => {   // a polished stone axe
      B.L(WOOD[1], [[70, 92], [80, 54]], 6); B.L(WOOD[2], [[70, 89], [78, 60]]);
      B.B(STONE[0], [[68, 56], [74, 49], [88, 52], [91, 62], [83, 66], [70, 62]]);
      B.B(STONE[1], [[72, 55], [78, 51], [87, 54], [88, 59], [78, 59]]); B.L(STONE[2], [[78, 53], [86, 55]], 2);
      B.L('#c8a878', [[74, 52], [80, 66]], 3); B.L('#c8a878', [[80, 51], [74, 65]], 3);
      fist(B, 74, 80, ARM.tan);
    },
    moods: {
      'This is the New Stone Ag': 'happy',
      'Hoes, sickles, grinding ': 'happy'
    }
  },

  // ------------------------------------------------------------ Indoors, the city
  'Neighbor': {
    skin: 'tan', jaw: 'long', nose: 'small', hair: BROWN, moustache: true, beard: 'goatee', lidded: true, iris: '#3c2418',
    body: B => { neckline(['#8c4420', '#c86a3a', '#e48c58'], '#f4ead0')(B); sash(B, ['#285878', '#3f88a8']); },
    hat: (H, h) => { nape(H, h); hat(H2 => {
      H2.B('#3f88a8', [[22, 27], [23, 16], [32, 9], [50, 8], [68, 15], [69, 27], [46, 23]]);
      H2.B('#68acc4', [[36, 11], [50, 10], [63, 15], [48, 15]]);
      H2.L('#285878', [[22, 25], [36, 20], [52, 20], [69, 26]], 4);
      H2.L('#285878', [[66, 24], [74, 34], [73, 44]], 5, 2);
    })(H, h); },
    item: B => {   // a water jar
      pot(B, 16, 76, ['#7c4c2c', '#b07c4c', '#e4bc88']); B.L('#b07c4c', [[10, 63], [3, 68], [5, 76]], 4);
      B.O('#48a8c8', 16, 60, 5, 1.4); fist(B, 25, 82, ARM.tan);
    },
    moods: {
      'Even in a great city, mo': 'happy'
    }
  },
  'Weaver': {
    skin: 'light', jaw: 'narrow', nose: 'long', hair: BLACK, female: true, iris: '#2a1008', earring: GOLD, eyeW: 11,
    body: B => { drape(['#8c4c2c', '#b8704a', '#d49068'], ['#285878', '#3f88a8'])(B); },
    back: (H, h) => H.B('#c8b48c', [[56, 18], [74, 28], [79, 56], [86, 78], [68, 76], [60, 52]]),
    hat: (H, h) => {
      H.L(h[1], [[29, 33], [40, 24], [60, 29]], 6, 4);
      kerchief(H, ['#b09c74', '#e8d8b0', '#fff4d8']);
      for (const [x, y] of [[29, 19], [38, 15], [48, 14], [58, 16], [67, 22]]) { H.L('#3f88a8', [[x, y], [x + 3, y + 3]], 2); H.L('#c8463a', [[x + 3, y], [x, y + 3]], 2); }
      H.L('#3f88a8', [[22, 30], [32, 22], [46, 21], [62, 25], [68, 36]], 2);
      H.L(h[2], [[33, 27], [41, 24], [52, 25]], 2); kohl(H);
    },
    item: B => {   // wool on the distaff and a spindle of spun thread
      B.L(WOOD[1], [[13, 92], [13, 62]], 4);
      for (const [x, y] of [[13, 60], [8, 65], [19, 65], [13, 68]]) { B.O(WOOL[1], x, y, 6, 5); B.D(WOOL[2], x - 3, y - 3, 3, 2); }
      B.L('#fffaf0', [[18, 68], [31, 74]]);
      B.L(WOOD[0], [[31, 68], [31, 90]], 3); B.O('#3f88a8', 31, 79, 4.4, 7); B.L('#68acc4', [[29, 76], [33, 78]]); B.O(CLAY[1], 31, 87, 6, 2.4);
      fist(B, 14, 82, ARM.light);
    },
    moods: {
      'A city has enough spare ': 'happy',
      'The wheel came into use ': 'happy'
    }
  },
  'Tax Collector': {
    skin: 'light', jaw: 'wide', nose: 'hooked', hair: BLACK, beard: 'full', moustache: 'big', thick: true, lidded: true, iris: '#2a1008', eyeW: 9,
    body: B => { fringed(['#b8ac98', '#e7dfcc', '#fffaf0'], ['#285878', '#3f88a8', '#68acc4'])(B); beads(B, [GOLD], 66, 8, 9); B.O(STONE[0], 46, 79, 3.6, 5); B.D(STONE[2], 45, 76, 2, 3); },
    back: (H, h) => H.O(h[1], 67, 46, 8, 11),
    hat: (H, h) => {
      crop(H, h);
      H.L(h[2], [[32, 18], [44, 15], [56, 18]], 2);
      for (const y of [42, 48, 54]) H.L(h[2], [[65, y], [71, y - 2]]);
      band(H, '#a8341c', [[23, 30], [34, 23], [46, 21], [58, 23], [69, 30]], 3);
    },
    item: B0 => {   // the city's share: a measuring jar heaped with grain
      const B = shift(B0, -4);
      B.O(WHEAT[1], 73, 68, 14, 7); for (const [x, y] of [[65, 66], [71, 63], [78, 65], [82, 69], [74, 68]]) B.D(WHEAT[0], x, y, 2, 2);
      B.B(CLAY[1], [[58, 69], [88, 69], [85, 90], [61, 90]]); B.L(CLAY[2], [[62, 72], [64, 87]], 3);
      B.L(CLAY[0], [[59, 70], [87, 70]], 3); for (const y of [76, 82]) B.L(CLAY[0], [[62, y], [70, y]]);
      B.L('#f2bc90', [[53, 87], [65, 82]], 7, 6);
    },
    moods: {
      'A civilization needs a f': 'worried',
      'A small group of familie': 'worried'
    }
  },
  'Record Keeper': {
    skin: 'brown', jaw: 'gaunt', nose: 'long', hair: GREY, bald: true, beard: 'goatee', moustache: true, old: true, iris: '#2a1008',
    body: B => { neckline(['#4a2c50', '#6a3f6f', '#8c5c90'], '#e8b84a')(B); B.L('#3c2444', [[62, 68], [56, 92]], 4); },
    hat: (H, h) => {
      dome(H, SKINS.brown.slice(2)); shine(H, '#edaf78'); fringe(H, h);
      H.L(h[2], [[30, 32], [34, 29], [39, 31]], 3, 1); H.L(h[2], [[47, 30], [54, 28], [61, 32]], 3, 1);
    },
    item: B0 => {   // a basket of filed tablets
      const B = shift(lift(B0, -6), -3);
      for (const [x, y] of [[59, 56], [75, 59], [66, 63]]) { B.P(TABLET[0], [[x - 1, y - 2], [x + 15, y - 2], [x + 15, y + 16], [x - 1, y + 16]]); tablet(B, x, y, 13, 16); }
      basket(B, 73, 76);
      B.L('#bc6c48', [[52, 90], [64, 84]], 7, 6);
    },
    moods: {
      'Cuneiform started around': 'happy',
      'Later, great traditions ': 'happy'
    }
  },
  'Caravan Keeper': {
    skin: 'deep', jaw: 'square', nose: 'hooked', hair: BLACK, moustache: 'big', beard: 'jaw', thick: true, iris: '#2a1008',
    body: B => { fur(B, ['#6c5444', '#a8886c', '#d8c0a0']); neckline(['#8c4420', '#c86a3a', '#e48c58'], '#f4ead0')(B); B.L('#6c4420', [[68, 68], [30, 92]], 5); B.L('#a87048', [[67, 68], [29, 92]], 2); },
    hat: (H, h) => { nape(H, h); hat(H2 => {   // a cloth wound against the sun, its tail loose
      H2.B('#285878', [[22, 29], [20, 17], [30, 8], [47, 4], [63, 8], [71, 18], [69, 30], [46, 23]]);
      H2.B('#3f88a8', [[30, 11], [47, 5], [62, 9], [69, 18], [66, 26], [56, 19], [44, 14]]);
      H2.B('#68acc4', [[48, 7], [60, 9], [66, 15], [57, 12]]);
      H2.L('#285878', [[24, 22], [36, 14], [52, 14], [68, 24]]); H2.L('#c86a3a', [[23, 27], [34, 21], [48, 20], [68, 27]], 3);
      H2.B('#285878', [[66, 22], [76, 32], [78, 52], [71, 50], [68, 36]]); H2.L('#68acc4', [[72, 32], [75, 48]], 2);
    })(H, h); },
    item: B0 => {   // a slab of salt tied with cord, and a copper ingot
      const B = lift(B0, 4);
      B.P('#c8c0d4', [[4, 66], [24, 62], [30, 86], [10, 92]]); B.P('#f4f0fc', [[7, 68], [22, 65], [25, 75], [10, 80]]);
      for (const [x, y] of [[12, 72], [19, 70], [16, 84]]) B.D('#ffffff', x, y, 2, 2);
      B.L('#8c5424', [[7, 78], [27, 74]], 3);
      fist(B, 22, 86, ARM.deep);
      B.P('#8c3c18', [[61, 69], [67, 72], [75, 73], [83, 71], [88, 68], [85, 77], [85, 83], [89, 91], [82, 88], [74, 87], [66, 89], [61, 92], [64, 83], [64, 76]]);   // cast in the shape of a stretched hide
      B.P('#d0743c', [[65, 73], [74, 76], [84, 73], [82, 79], [83, 85], [74, 83], [65, 87], [67, 80]]); B.L('#f8b070', [[68, 76], [74, 78], [81, 76]], 2);
      fist(B, 68, 89, ARM.deep);
    },
    moods: {
      'Villages make most of wh': 'happy',
      'Coined money comes later': 'happy'
    }
  }
};

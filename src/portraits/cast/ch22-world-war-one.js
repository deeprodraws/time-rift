// Chapter 22's faces (World War I, 1914-1919). Framing and emotions come from
// rig.js, shared clothes and hair from cast16.js. moods: how a line starts ->
// which face (else neutral).
import { BLACK, BROWN, GREY, GINGER, FAIR, GOLD, tunic, wrapRobe, drape, hairCap } from '../cast16.js';
import { folk } from '../townsfolk-late.js';

const SILVER = '#d0ccdc';
const WHITE = ['#6c5c70', '#b8acb8', '#e4dcd8', '#fffaf0'];
const AUBURN = ['#401814', '#782c1c', '#a84824', '#d87840'];
const SALT = ['#241c28', '#4a3e4a', '#7a6c74', '#aca0a4'];   // dark going grey
const WOOD = ['#4c2c18', '#8a5434', '#c08c54'];
const STEEL = ['#4a4660', '#8c88a4', '#e4e0f0'];
const PAPER = ['#c8b080', '#f4ead0', '#fffaf0'];
const INKLINE = '#6c5c70';

// ---------------------------------------------------------------- clothes
// t is a ramp [shadow, main, light]
// a European coat open over a shirt, with lapels and buttons
const coat = (t, neck = '#fff8ea', button = GOLD) => B => {
  tunic(B, t);
  B.B(neck, [[34, 66], [44, 63], [56, 66], [50, 80], [46, 92], [41, 80]]);
  B.P(t[0], [[30, 66], [37, 65], [45, 84], [45, 92], [39, 92], [33, 76]]);
  B.P(t[2], [[62, 66], [54, 65], [47, 84], [47, 92], [53, 92], [60, 76]]);
  for (const y of [79, 86]) { B.O(button, 33, y, 1.6); B.O(button, 61, y, 1.6); }
};
const tie = (B, col) => { B.L(col, [[40, 68], [45, 72], [50, 68]], 3); B.L(col, [[45, 72], [45, 82]], 4, 3); };
const bowTie = (B, col) => { B.P(col, [[37, 68], [45, 71], [37, 75]]); B.P(col, [[54, 68], [45, 71], [54, 75]]); B.O(col, 45, 71, 2); };
// a soldier's jacket: folded collar, buttons and two breast pockets
const field = (t, collar, button = GOLD) => B => {
  tunic(B, t);
  B.B(collar, [[33, 64], [45, 70], [58, 64], [61, 72], [45, 76], [30, 72]]);
  B.L(t[0], [[46, 76], [46, 92]]);
  for (const y of [80, 86, 91]) B.O(button, 49, y, 1.5);
  for (const x of [20, 58]) { B.L(t[0], [[x, 79], [x + 14, 79]], 3); B.O(button, x + 7, 79, 1.2); }
};
const belt = (B, col = '#4c2c18') => B.L(col, [[22, 74], [58, 92]], 5);
// a Sam Browne style strap and a standing collar
const officer = (t, collar) => B => { field(t, collar)(B); B.L('#6c4420', [[68, 70], [28, 92]], 4); };
const sash = (B, col, edge = GOLD) => { B.L(col, [[20, 74], [62, 92]], 8); B.L(edge, [[22, 72], [64, 89]], 1); };
// an Egyptian galabiya: a long plain robe with a slit neck
const galabiya = (t, trim) => B => {
  tunic(B, t);
  B.L(trim, [[34, 65], [45, 71], [56, 65]], 3);
  B.L(t[0], [[45, 71], [45, 86]], 2);
  for (const y of [75, 80]) B.O(trim, 48, y, 1);
};

// ---------------------------------------------------------------- face marks
const freckles = (H, col) => { for (const [x, y] of [[52, 49], [55, 47], [57, 50], [31, 48], [33, 50], [46, 47]]) H.D(col, x, y); };
const lines = (H, col) => { H.L(col, [[47, 49], [52, 54], [52, 60]]); H.L(col, [[59, 39], [63, 37]]); };
const bags = (H, col) => { H.L(col, [[47, 46], [52, 47], [57, 45]]); H.L(col, [[30, 46], [35, 46]]); };
const mole = (H, x, y) => H.D('#4a2030', x, y, 2, 2);
const brows = (H, col) => { H.L(col, [[47, 32], [54, 31], [61, 33]], 4, 2); H.L(col, [[29, 33], [34, 31], [39, 33]], 3, 2); };

// ---------------------------------------------------------------- hair
// short hair that follows the skull and goes round the back of the ear
const neat = (H, h) => {
  hairCap(H, h, 26);
  H.B(h[1], [[56, 22], [65, 24], [68, 33], [66, 39], [63, 35], [60, 36], [59, 41], [57, 37], [57, 28]]);
  H.B(h[1], [[65, 34], [70, 37], [70, 48], [66, 55], [62, 54], [66, 50], [68, 42]]);
};
// what shows under a hat: the back of the head behind the ear and a little at the far temple
const nape = (H, h) => {
  H.B(h[1], [[58, 23], [66, 24], [69, 34], [66, 39], [62, 35], [60, 37], [58, 41], [57, 30]]);
  H.B(h[1], [[65, 36], [70, 38], [69, 48], [65, 52], [66, 45]]);
  H.B(h[1], [[26, 25], [31, 26], [28, 32], [29, 39], [26, 34]]);
};
// the fringe left round a bald head: above and behind the ear, never a loop round it
const fringe = (H, h) => {
  H.B(h[1], [[58, 24], [65, 26], [69, 33], [69, 43], [66, 46], [65, 39], [61, 36], [58, 30]]);
  H.onFace(h[1], [[0, 26], [30, 28], [27, 34], [29, 40], [25, 43], [0, 44]]);   // runs off the edge of the head
  H.L(h[2], [[63, 29], [67, 37]]);
};
const shine = (H, col) => H.L(col, [[45, 15], [54, 17], [58, 22]], 3, 1);

// ---------------------------------------------------------------- headwear
// Each is made wide enough for the whole head, pulled down, and clears the hair above its brim.
const hat = draw => (H0, h) => { const H = H0.fit(); H.cut(23); draw(H, h); };
const flatCap = c => hat(H => {
  H.B(c[1], [[21, 26], [24, 14], [38, 9], [56, 10], [70, 17], [70, 28], [54, 24], [36, 23]]);
  H.B(c[2], [[40, 11], [56, 12], [66, 17], [50, 17]]);
  H.L(c[0], [[30, 22], [46, 19], [68, 26]], 2);
  H.B(c[0], [[12, 27], [22, 21], [40, 20], [46, 24], [30, 25], [16, 30]]);
});
// the big soft eight-panel cap a newsboy wears
const newsCap = c => hat(H => {
  H.B(c[1], [[17, 26], [18, 14], [32, 6], [54, 5], [70, 11], [76, 24], [68, 29], [52, 24], [32, 23]]);
  H.B(c[2], [[36, 8], [54, 7], [68, 13], [50, 13]]);
  H.L(c[0], [[45, 8], [30, 22]]); H.L(c[0], [[45, 8], [52, 23]]); H.L(c[0], [[45, 8], [72, 23]]);
  H.O(c[0], 45, 7, 3, 2);
  H.B(c[0], [[10, 28], [20, 21], [40, 21], [46, 25], [28, 25], [14, 31]]);
});
// officer's peaked cap
const peaked = (c, band, badge = GOLD) => hat(H => {
  H.B(c[1], [[20, 17], [29, 7], [52, 5], [71, 13], [67, 22], [46, 18], [28, 22]]);
  H.L(c[2], [[30, 10], [50, 8], [66, 13]], 2);
  H.P(band, [[25, 19], [44, 16], [67, 21], [67, 27], [45, 23], [26, 27]]);
  H.B('#1c1424', [[17, 30], [26, 24], [44, 22], [50, 25], [36, 28], [22, 33]]);
  H.O(badge, 40, 20, 3);
});
const bowler = (c, band) => hat(H => {
  H.B(c[1], [[25, 26], [27, 11], [37, 5], [52, 5], [63, 11], [66, 26]]);
  H.B(c[2], [[46, 8], [55, 9], [61, 15], [54, 14]]);
  H.L(band, [[27, 22], [45, 20], [64, 22]], 4);
  H.B(c[0], [[14, 27], [22, 24], [30, 26], [46, 24], [64, 26], [72, 22], [77, 25], [68, 30], [46, 28], [28, 30]]);
});
// felt hat with a dent in the crown
const homburg = (c, band) => hat(H => {
  H.B(c[1], [[26, 26], [27, 10], [35, 6], [45, 10], [55, 6], [63, 10], [65, 26]]);
  H.L(c[0], [[45, 10], [46, 17]], 2);
  H.L(c[2], [[31, 9], [36, 8]], 2); H.L(c[2], [[53, 9], [60, 10]], 2);
  H.P(band, [[26, 18], [65, 17], [65, 24], [26, 25]]);
  H.B(c[0], [[12, 27], [18, 22], [30, 26], [46, 24], [62, 25], [74, 21], [80, 26], [66, 30], [46, 28], [26, 31]]);
});
const topHat = (c, band) => hat(H => {
  H.P(c[1], [[27, 25], [25, 3], [67, 2], [65, 25]]);
  H.P(c[2], [[54, 4], [64, 4], [63, 18], [54, 18]]);
  H.P(band, [[26, 16], [66, 15], [65, 22], [27, 23]]);
  H.B(c[0], [[11, 28], [26, 21], [46, 20], [66, 20], [81, 25], [66, 29], [46, 26], [25, 30]]);
});
// the British steel helmet: a shallow bowl with a wide flat brim
const brodie = hat(H => {
  H.B('#7c7448', [[24, 26], [27, 14], [36, 8], [56, 8], [65, 14], [68, 26]]);
  H.B('#9c9460', [[42, 10], [55, 10], [62, 16], [50, 15]]);
  H.B('#565034', [[8, 28], [22, 22], [46, 21], [70, 21], [84, 27], [70, 30], [46, 27], [22, 31]]);
  H.L('#9c9460', [[14, 26], [30, 22], [54, 22], [76, 25]], 2);
});
// the French helmet, with its raised crest
const adrian = hat(H => {
  H.B('#4c6894', [[23, 26], [26, 13], [37, 8], [55, 8], [65, 14], [68, 26], [46, 23]]);
  H.B('#7090bc', [[46, 11], [56, 11], [63, 17], [52, 16]]);
  H.B('#384c74', [[31, 10], [36, 3], [52, 2], [60, 9], [52, 7], [40, 8]]);
  H.B('#384c74', [[14, 30], [24, 23], [44, 22], [64, 23], [75, 30], [62, 28], [44, 26], [26, 28]]);
  H.O(GOLD, 40, 18, 3); H.L('#2c3c5c', [[28, 24], [44, 21], [66, 24]]);
});
// the German steel helmet of 1916, covering the temples and the neck
const stahlhelm = hat((H, h) => {
  H.B('#5c6650', [[22, 27], [25, 13], [37, 5], [55, 6], [66, 14], [69, 27], [75, 42], [62, 40], [60, 27], [44, 23], [30, 25], [24, 31]]);
  H.B('#7c886c', [[40, 8], [55, 8], [64, 15], [50, 14]]);
  H.L('#3c4434', [[22, 27], [32, 22], [46, 21], [60, 25], [63, 39], [75, 42]], 2);
  H.O('#3c4434', 62, 22, 2.4); H.D('#aab498', 61, 21);
});
// a round red felt cap: the soldier's chechia and the townsman's tarboosh
const fez = (c, tassel = '#22141c', top = 3) => hat((H, h) => {
  H.P(c[1], [[25, 27], [30, top + 2], [60, top], [66, 28], [54, 24], [40, 23]]);
  H.P(c[2], [[49, top + 3], [57, top + 3], [62, 22], [55, 21]]);
  H.P(c[0], [[30, top + 2], [60, top], [61, top + 4], [30, top + 6]]);
  H.L(c[0], [[25, 27], [40, 23], [54, 24], [66, 28]], 2);
  H.L(tassel, [[46, top + 2], [62, top + 3], [70, top + 12], [70, 26]], 2);
  H.L(tassel, [[70, 23], [71, 32]], 4, 3);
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
const turbanTail = (H, t) => { H.B(t[0], [[66, 22], [74, 30], [76, 43], [71, 47], [68, 38]]); H.L(t[1], [[71, 30], [73, 42]], 2); };

// ---------------------------------------------------------------- things
// a folded newspaper with a headline
const paper = (B, x, y, w = 26, h = 18) => {
  B.P(PAPER[1], [[x, y], [x + w, y - 3], [x + w + 2, y + h - 3], [x + 2, y + h]]);
  B.L('#2a1224', [[x + 4, y + 3], [x + w - 4, y]], 3);
  for (const d of [8, 12]) { B.L(INKLINE, [[x + 4, y + d], [x + w / 2 - 2, y + d - 2]]); B.L(INKLINE, [[x + w / 2 + 2, y + d - 2], [x + w - 3, y + d - 4]]); }
};
// a thick book held against the chest
const book = (B, c, x = 60, y = 70) => {
  B.P(c[0], [[x, y], [x + 26, y - 4], [x + 29, y + 17], [x + 3, y + 21]]);
  B.P(c[1], [[x + 3, y + 2], [x + 24, y - 1], [x + 26, y + 15], [x + 5, y + 18]]);
  B.L(PAPER[1], [[x + 26, y - 2], [x + 29, y + 15]], 3);
  B.L(GOLD, [[x + 8, y + 6], [x + 20, y + 4]], 2); B.L(GOLD, [[x + 9, y + 11], [x + 19, y + 10]]);
};
// a rolled document with a wax seal on a ribbon
const scroll = (B, x, y, ribbon = '#b8243c') => {
  B.L(PAPER[0], [[x, y + 18], [x + 24, y]], 11); B.L(PAPER[1], [[x + 2, y + 15], [x + 22, y]], 6);
  B.O(PAPER[0], x + 24, y, 5); B.O(PAPER[1], x + 24, y, 2.4);
  B.L(ribbon, [[x + 10, y + 7], [x + 16, y + 15]], 3); B.O(ribbon, x + 17, y + 17, 3.6); B.D('#e88c8c', x + 16, y + 15, 2, 1);
};
// a rifle held upright by the shoulder, bayonet fixed
const rifle = (B, x = 74) => {
  B.L(WOOD[0], [[x - 3, 92], [x + 6, 66]], 8); B.L(WOOD[1], [[x - 2, 90], [x + 6, 68]], 3);
  B.L(STEEL[0], [[x + 5, 70], [x + 11, 50]], 4); B.L(STEEL[2], [[x + 8, 60], [x + 13, 38]], 2, 1);
  B.O(GOLD, x + 1, 80, 2.4);
};
// a walking stick with a curved handle
const cane = (B, x = 76) => { B.L(WOOD[0], [[x, 92], [x + 3, 60]], 5); B.L(WOOD[1], [[x + 3, 62], [x + 3, 54], [x - 6, 54], [x - 7, 61]], 4, 3); B.L(WOOD[2], [[x, 90], [x + 2, 64]]); fist(B, x + 2, 73, ['#aa5e48', '#d0865c']); };
// a hand closed round a stick
const fist = (B, x, y, skin) => { B.O(skin[0], x, y, 5.5, 5); B.O(skin[1], x, y - 1, 4.5, 3.6); for (const d of [-2, 1]) B.L(skin[0], [[x - 4, y + d], [x + 1, y + d]]); };
const redCross = (B, x, y) => { B.O('#fffaf0', x, y, 6); B.L('#c8262c', [[x - 4, y], [x + 4, y]], 3); B.L('#c8262c', [[x, y - 4], [x, y + 4]], 3); };

// ---------------------------------------------------------------- the cast
const GANDHI = {
  skin: 'brown', jaw: 'narrow', nose: 'long', hair: SALT, bald: true, moustache: true, glasses: '#4c3a48', old: true,
  body: B => {   // a homespun shawl over one shoulder
    drape(['#a89ca8', '#e8e0d4', '#fffaf0'], ['#c8b8a8', '#f4eee0'])(B);
    B.L('#c8b8a8', [[36, 72], [52, 92]]); B.L('#c8b8a8', [[62, 68], [70, 92]]);
  },
  hat: (H, h) => {
    H.B(h[2], [[62, 30], [66, 33], [66, 39], [63, 36]]); H.B(h[2], [[26, 31], [28, 33], [27, 38], [25, 35]]);
    shine(H, '#edaf78');
  },
  item: B => { B.L(WOOD[0], [[76, 92], [80, 46]], 5); B.L(WOOD[2], [[76, 90], [79, 50]]); fist(B, 78, 74, ['#96483c', '#bc6c48']); },
  moods: {
    'India gave soldiers and ': 'sad',
    'My answer to broken prom': 'happy',
    'You walked without strik': 'happy',
    'Take this. I have no use': 'happy',
    'Cloth we spin ourselves ': 'happy',
    'Three bundles of our own': 'happy'
  }
};

export default {
  // ------------------------------------------------------------ Sarajevo, July 1914
  'Newspaper Editor': {
    skin: 'light', jaw: 'wide', nose: 'broad', hair: BROWN, moustache: 'big', glasses: '#4c3a48', thick: true,
    body: B => { coat(['#3c2c24', '#5a4a3a', '#7c6850'])(B); bowTie(B, '#2a1c3c'); },
    hat: (H, h) => { nape(H, h); flatCap(['#2c2838', '#4a4458', '#6c6680'])(H, h); },
    item: B => { paper(B, 56, 70, 28, 20); B.L('#e8a870', [[54, 90], [60, 84]], 7, 5); },
    moods: {
      'Sarajevo, July 1914. A S': 'surprised',
      'He was heir to the Austr': 'worried',
      'Two camps, and both arme': 'worried',
      'All aboard with the news': 'worried',
      'Take this glowing stone.': 'happy',
      'East of here the war has': 'worried',
      'All three bundles are on': 'happy'
    }
  },
  'Old Admiral': {
    skin: 'rosy', jaw: 'square', nose: 'long', hair: GREY, beard: 'full', old: true, thick: true,
    body: B => {
      tunic(B, ['#101830', '#1e2a4a', '#344470']);
      B.L(GOLD, [[33, 65], [45, 72], [58, 65]], 4);
      for (const y of [80, 87]) { B.O(GOLD, 34, y, 2); B.O(GOLD, 57, y, 2); }
      for (const x of [16, 75]) { B.O(GOLD, x, 73, 7, 3.6); B.L('#c89c38', [[x - 5, 76], [x + 5, 76]], 2); }
    },
    hat: (H, h) => { nape(H, h); peaked(['#c8c0c8', '#f1ece0', '#fffaf0'], '#1e2a4a')(H, h); },
    item: B => {   // a model of a Dreadnought
      B.P('#4a4660', [[54, 80], [88, 77], [84, 87], [60, 88]]);
      B.L('#c8262c', [[60, 87], [84, 86]], 2);
      B.P('#8c88a4', [[62, 75], [81, 73], [81, 79], [62, 80]]);
      for (const x of [68, 74]) { B.L('#6c6880', [[x, 74], [x, 65]], 4); B.L('#22141c', [[x - 2, 65], [x + 2, 65]], 2); }
      B.L('#e4e0f0', [[62, 75], [53, 72]], 2); B.L('#e4e0f0', [[81, 74], [89, 70]], 2);
    },
    moods: {
      'Germany built a navy to ': 'worried',
      'The greatest arms race i': 'surprised',
      'Ships, guns, bigger armi': 'worried'
    }
  },
  'Striking Worker': {
    skin: 'tan', jaw: 'square', nose: 'broad', hair: BLACK, moustache: true, stubble: true, thick: true,
    body: B => {
      tunic(B, ['#44444c', '#6a6a72', '#8c8c94']);
      B.B('#c8262c', [[31, 63], [45, 69], [60, 63], [57, 72], [45, 76], [34, 72]]);
      B.P('#801c28', [[42, 72], [50, 72], [52, 86], [46, 82], [41, 86]]);
      B.L('#4a3a30', [[22, 70], [28, 92]], 5); B.L('#4a3a30', [[70, 70], [64, 92]], 5);
    },
    hat: (H, h) => { nape(H, h); flatCap(['#3c2c1c', '#5a4630', '#7c6444'])(H, h); },
    item: B => { B.L(WOOD[1], [[72, 92], [80, 62]], 5); B.P(STEEL[0], [[68, 54], [90, 60], [87, 70], [66, 64]]); B.L(STEEL[1], [[69, 57], [87, 62]], 3); fist(B, 75, 81, ['#aa5e48', '#e8a870']); },
    moods: {
      'Strikes, unions, sociali': 'happy',
      'So leaders wave the flag': 'angry',
      'Funny how there is alway': 'angry'
    }
  },
  'Colonial Clerk': {
    skin: 'light', jaw: 'narrow', nose: 'small', hair: GINGER, eyeW: 11,
    body: B => { coat(['#22222c', '#3a3a44', '#56565c'])(B); tie(B, '#7a2f3a'); },
    hat: (H, h) => { nape(H, h); bowler(['#14101a', '#2a2a34', '#48485c'], '#7a2f3a')(H, h); freckles(H, '#bc7058'); },
    item: B => {   // a globe with the colonies colored in
      B.L(WOOD[1], [[72, 86], [72, 92]], 4); B.L(WOOD[0], [[62, 91], [83, 91]], 3);
      B.O('#3f6fa8', 72, 74, 13); B.O('#6c9cd0', 68, 70, 5);
      B.B('#c8463a', [[64, 69], [71, 66], [73, 72], [69, 77]]); B.B('#e0b040', [[74, 74], [82, 72], [80, 82], [75, 83]]); B.B('#4c8c4c', [[66, 79], [71, 80], [69, 85]]);
      B.L(GOLD, [[80, 62], [86, 70], [86, 79], [80, 86], [72, 88]], 2);
    },
    moods: {
      'So France and Germany qu': 'worried',
      'Loud, warlike national p': 'worried'
    }
  },
  'Old Diplomat': {
    skin: 'light', jaw: 'long', nose: 'hooked', hair: WHITE, beard: 'long', moustache: 'big', old: true, bald: true, iris: '#2c5080',
    body: B => {
      coat(['#181828', '#2a2a3a', '#444458'], '#fff8ea', SILVER)(B);
      sash(B, '#c8262c');
      B.O(GOLD, 70, 80, 5); B.O('#48b8b0', 70, 80, 2.4); B.O(SILVER, 63, 88, 3.6);
    },
    hat: (H, h) => { fringe(H, h); shine(H, '#ffdcb0'); brows(H, h[2]); },
    item: B => scroll(B, 4, 66),
    moods: {
      'Since the 1890s two alli': 'worried',
      'Austria holds a blank ch': 'worried'
    }
  },
  'Newsboy': {
    skin: 'tan', jaw: 'round', nose: 'small', hair: BROWN, child: true, eyeW: 11,
    body: B => {
      tunic(B, ['#30402c', '#4a5a44', '#68785c']);
      B.L('#f1ece0', [[35, 66], [45, 73], [56, 66]], 4);
      B.L('#6c4420', [[20, 70], [62, 92]], 6);
    },
    hat: (H, h) => { nape(H, h); newsCap(['#1c1c2c', '#343450', '#505074'])(H, h); freckles(H, '#aa5e48'); },
    item: B => {
      paper(B, 54, 66, 28, 12); paper(B, 56, 76, 28, 14);
      B.L('#8a5434', [[68, 62], [72, 92]], 2); B.L('#e8a870', [[52, 88], [62, 82]], 6, 5);
    },
    moods: {
      'Here are the bundles. Th': 'happy',
      'Get those where they bel': 'worried',
      'Test me! What do the wor': 'happy',
      'Correct! A deal is a dea': 'happy',
      'Not quite. Ask me again.': 'sad',
      'Extra! Extra! Some say a': 'worried'
    }
  },

  // ------------------------------------------------------------ Western Front, 1916
  'British Sergeant': {
    skin: 'rosy', jaw: 'wide', nose: 'straight', hair: BROWN, moustache: 'big', stubble: true, thick: true,
    body: B => {
      field(['#5c5030', '#8a7a4a', '#ac9c68'], '#7a6a3c')(B);
      for (const x of [15, 77]) for (const y of [77, 82, 87]) B.L('#f1ece0', [[x - 5, y], [x, y + 3], [x + 5, y]], 2);   // three stripes
    },
    hat: (H, h) => { nape(H, h); brodie(H, h); H.L('#4c3020', [[60, 29], [58, 48], [48, 62], [40, 65]], 2); },
    item: B => rifle(B, 66),
    moods: {
      'Then everyone dug.': 'worried',
      'Crates dry, messages thr': 'sad',
      'Keep this. I dug it out': 'happy',
      'The French runner needs ': 'worried',
      'Rats, lice, cold rain.': 'sad',
      'Three crates, safe under': 'happy'
    }
  },
  'Quartermaster': {
    skin: 'light', jaw: 'round', nose: 'broad', hair: AUBURN, beard: 'full', moustache: true, old: true,
    body: B => { field(['#4c402c', '#7a6a48', '#9c8c64'], '#5a4a34')(B); belt(B); },
    hat: (H, h) => { nape(H, h); peaked(['#4c4c2c', '#6a6a42', '#8a8a5c'], '#8a5434')(H, h); },
    item: B => {   // a supply crate
      B.P('#8a6a44', [[58, 68], [88, 66], [89, 90], [60, 92]]);
      B.P('#ac8c5c', [[58, 68], [88, 66], [88, 71], [58, 73]]);
      B.L('#4c3020', [[60, 75], [87, 88]], 3); B.L('#4c3020', [[87, 74], [61, 90]], 3);
      B.L('#4c3020', [[59, 73], [88, 71]]);
      B.L('#e8a870', [[54, 84], [63, 82]], 7, 6);
    },
    moods: {
      'The crates. Boots, bread': 'worried',
      'Get those where they bel': 'worried',
      'Quick question for a qui': 'happy',
      'Right. Here, extra ratio': 'happy',
      'Not quite. Ask me again.': 'sad',
      'By the Marne the Germans': 'worried'
    }
  },
  'French Runner': {
    skin: 'light', jaw: 'gaunt', nose: 'long', hair: BLACK, moustache: true, stubble: true, iris: '#4c2c18', eyeW: 11,
    body: B => {
      tunic(B, ['#3c5478', '#5a7aa8', '#7c9cc8']);
      B.L('#4c6894', [[33, 65], [45, 72], [58, 65]], 5);
      for (const y of [78, 85]) { B.O(SILVER, 36, y, 1.6); B.O(SILVER, 56, y, 1.6); }
      B.L('#6c4420', [[22, 70], [64, 90]], 4);
    },
    hat: (H, h) => { nape(H, h); adrian(H, h); H.L('#4c3020', [[60, 28], [58, 48], [46, 63]], 2); },
    item: B => {   // the message satchel
      B.P(WOOD[1], [[58, 74], [86, 71], [88, 92], [60, 92]]);
      B.B(WOOD[0], [[57, 73], [87, 69], [86, 80], [72, 84], [59, 82]]);
      B.O(GOLD, 72, 80, 2.4);
      B.P(PAPER[1], [[63, 63], [78, 61], [80, 71], [65, 73]]); B.L(PAPER[0], [[63, 63], [72, 69], [78, 61]]); B.O('#b8243c', 72, 68, 2);
    },
    moods: {
      'Three messages must cros': 'worried',
      'Cab drivers from Paris o': 'sad'
    }
  },
  'German Soldier': {
    skin: 'light', jaw: 'narrow', nose: 'straight', hair: FAIR, stubble: true, iris: '#2c5080', eyeW: 11,
    body: B => { field(['#3c483c', '#5a6a5a', '#7a8a74'], '#3c483c', SILVER)(B); B.L('#c8262c', [[34, 70], [40, 73]], 2); },
    hat: (H, h) => { nape(H, h); stahlhelm(H, h); bags(H, '#bc7058'); },
    item: B => {   // his gas mask
      B.L('#283028', [[60, 66], [68, 70]], 3); B.L('#283028', [[90, 64], [82, 70]], 3);
      B.B('#48544a', [[62, 70], [74, 64], [86, 69], [87, 80], [80, 88], [69, 88], [62, 80]]);
      B.B('#7a8a74', [[65, 70], [74, 66], [82, 69], [74, 72]]);
      for (const x of [68, 81]) { B.O('#283028', x, 74, 5); B.O('#9cd8f0', x, 74, 3); B.D('#ffffff', x - 1, 72, 2, 1); }
      B.O('#283028', 74, 85, 7, 6); B.O('#8c8ca8', 74, 84, 5, 4); for (const x of [72, 75]) B.D('#283028', x, 83, 1, 3);
    },
    moods: {
      'The front is a cage.': 'sad',
      'At home they cheer.': 'angry',
      'Few generals understand ': 'worried'
    }
  },
  'West African Soldier': {
    skin: 'deep', jaw: 'long', nose: 'broad', hair: BLACK, thick: true,
    body: B => {
      field(['#7a6030', '#a88a50', '#ccae70'], '#8a7040')(B);
      B.L('#801c28', [[20, 84], [46, 90], [72, 82]], 9); B.L('#c8262c', [[20, 83], [46, 89], [72, 81]], 6);
    },
    hat: (H, h) => { nape(H, h); fez(['#801c24', '#b8312a', '#d85040'], '#22141c', 4)(H, h); },
    item: B => rifle(B, 70),
    moods: {
      'France brought many of u': 'sad',
      'Here I learned that the ': 'surprised'
    }
  },
  'Canadian Soldier': {
    skin: 'tan', jaw: 'square', nose: 'straight', hair: BROWN, iris: '#2c5080', lidded: true,
    body: B => {
      field(['#4c4830', '#7a7248', '#9c9464'], '#5a5434')(B);
      for (const x of [34, 58]) B.O(GOLD, x, 70, 2);
      B.L('#8a7a54', [[24, 68], [30, 92]], 6); B.L('#8a7a54', [[68, 68], [62, 92]], 6);
    },
    hat: (H, h) => { nape(H, h); peaked(['#4c4c2c', '#6a6a42', '#8a8a5c'], '#c8262c')(H, h); },
    item: B => {   // the entrenching spade
      B.L(WOOD[1], [[72, 92], [82, 60]], 5); B.L(WOOD[2], [[72, 90], [81, 63]]);
      B.B(STEEL[0], [[76, 48], [89, 52], [88, 64], [80, 68], [73, 58]]); B.L(STEEL[1], [[79, 52], [86, 55]], 3);
      fist(B, 75, 81, ['#aa5e48', '#e8a870']);
    },
    moods: {
      'Canada, Australia, New Z': 'happy',
      'In the east it is worse.': 'sad',
      'Italy joined our side': 'worried'
    }
  },

  // ------------------------------------------------------------ British home front, 1917
  'Munitions Worker': {
    skin: 'light', jaw: 'soft', nose: 'small', hair: AUBURN, female: true, iris: '#3c6c4c',
    body: B => {
      tunic(B, ['#303c5c', '#4a5a80', '#6878a0']);
      B.B('#f1ece0', [[34, 64], [45, 72], [57, 64], [55, 62], [45, 68], [36, 62]]);
      B.L('#8a5a32', [[18, 84], [46, 90], [74, 82]], 6);
      for (const x of [28, 62]) B.O(GOLD, x, 76, 2);
    },
    back: (H, h) => H.B(h[1], [[56, 30], [70, 36], [73, 52], [68, 60], [60, 52]]),
    hat: (H, h) => {
      nape(H, h); H.cut(23);
      H.B('#c8c0ac', [[20, 30], [18, 17], [29, 7], [46, 3], [64, 7], [76, 19], [74, 34], [66, 40], [62, 27], [44, 23], [30, 26]]);
      H.B('#e7dfcc', [[26, 12], [44, 5], [62, 9], [73, 20], [70, 30], [58, 20], [40, 17], [24, 21]]);
      H.B('#fffaf0', [[46, 7], [60, 10], [68, 17], [54, 13]]);
      H.L('#8c8470', [[22, 28], [32, 22], [46, 21], [60, 24], [67, 33]], 4);
      for (const x of [30, 40, 50, 60]) H.L('#a89c88', [[x, x > 55 ? 20 : 19], [x + 2, 10]]);
    },
    item: B => {   // a big spanner
      B.L(STEEL[0], [[66, 92], [80, 66]], 7); B.L(STEEL[2], [[67, 89], [78, 69]], 2);
      B.O(STEEL[0], 81, 61, 9); B.O(STEEL[1], 80, 60, 6);
      B.P(STEEL[0], [[78, 52], [85, 49], [83, 60], [79, 60]]); B.P('#303c5c', [[80, 51], [86, 49], [83, 59], [81, 59]]);
      fist(B, 71, 82, ['#bc7058', '#f2bc90']);
    },
    moods: {
      'Britain, 1917. With the ': 'worried',
      'Well run. Better pay': 'happy',
      'Here, it was in the swee': 'happy',
      'The man from the ministr': 'worried',
      'Shorter hems, smoking in': 'happy',
      'The wagon is loaded.': 'happy'
    }
  },
  'Shell Filler': {
    skin: 'tan', jaw: 'long', nose: 'straight', hair: SALT, beard: 'jaw', moustache: true, thick: true,
    body: B => {
      tunic(B, ['#4c2c24', '#7a4a3a', '#9c6c54']);
      B.L('#e8dcc0', [[35, 66], [45, 73], [56, 66]], 3);
      B.P('#3a3a44', [[30, 76], [62, 76], [66, 92], [26, 92]]); B.L('#3a3a44', [[32, 77], [34, 66]], 3); B.L('#3a3a44', [[60, 77], [58, 66]], 3);
    },
    hat: (H, h) => { nape(H, h); hat(H2 => {
      H2.B('#2a2a34', [[23, 27], [24, 13], [36, 7], [56, 7], [68, 14], [69, 30], [46, 23]]);
      H2.B('#48485c', [[42, 9], [56, 9], [64, 15], [50, 14]]);
      H2.L('#14101a', [[23, 26], [36, 22], [52, 21], [69, 28]], 4);
      H2.L('#48485c', [[45, 8], [46, 20]]);
    })(H, h); },
    item: B => {   // an artillery shell
      B.L(GOLD, [[72, 92], [75, 66]], 15); B.L('#fff2b0', [[69, 90], [72, 68]], 3);
      B.B('#8c8c74', [[68, 66], [70, 55], [77, 45], [82, 55], [83, 68]]); B.L('#c8c8ac', [[72, 62], [76, 50]], 2);
      B.L('#8c5424', [[67, 70], [83, 72]], 3); B.L('#e8a870', [[63, 85], [75, 84]], 7, 6);
    },
    moods: {
      'The shells. Do not drop ': 'worried',
      'Get those where they bel': 'worried',
      'Union chiefs now sit on ': 'angry',
      'In Russia and Germany': 'worried'
    }
  },
  'Suffrage Campaigner': {
    skin: 'rosy', jaw: 'narrow', nose: 'straight', hair: BROWN, female: true, iris: '#3c6c4c',
    body: B => {
      tunic(B, ['#442860', '#6a3f86', '#8c5cac']);
      B.B('#f1ece0', [[33, 64], [45, 70], [58, 64], [56, 72], [45, 78], [35, 72]]);
      B.L('#f1ece0', [[72, 74], [34, 92]], 8); B.L('#2a5a4a', [[72, 74], [34, 92]], 2);
      B.O('#2a5a4a', 45, 74, 4); B.O(GOLD, 45, 74, 2);
    },
    back: (H, h) => { H.O(h[1], 64, 46, 10, 13); H.O(h[2], 67, 42, 3, 4); },
    hat: (H, h) => {
      nape(H, h);
      H.B(h[1], [[25, 26], [33, 24], [28, 34], [31, 44], [25, 39]]);
      hat(H2 => {
        H2.B('#2a5a4a', [[26, 25], [28, 10], [40, 5], [54, 5], [64, 11], [66, 25]]);
        H2.B('#428470', [[44, 8], [55, 8], [62, 14], [52, 13]]);
        H2.P('#f1ece0', [[27, 17], [65, 17], [65, 23], [27, 23]]);
        H2.B('#1c4034', [[4, 30], [14, 22], [46, 20], [74, 18], [90, 24], [76, 30], [46, 27], [18, 32]]);
        H2.L('#428470', [[10, 27], [30, 22], [56, 21], [84, 23]], 2);
        for (const [x, y] of [[60, 18], [66, 16], [64, 22]]) H2.O('#f1ece0', x, y, 3.4);
        H2.O(GOLD, 63, 19, 2);
      })(H, h);
    },
    item: B => {   // a ballot paper, marked
      B.P(PAPER[1], [[6, 70], [30, 66], [33, 90], [9, 92]]);
      B.L(PAPER[0], [[8, 72], [29, 68]], 2);
      B.P('#2a1224', [[11, 74], [26, 72], [27, 87], [12, 89]]); B.P(PAPER[2], [[13, 76], [24, 74], [25, 85], [14, 87]]);
      B.L('#6a3f86', [[14, 80], [19, 85], [28, 70]], 3);
    },
    moods: {
      'We fought for the vote': 'happy',
      'In Germany, women march ': 'worried',
      'The new woman is coming.': 'happy'
    }
  },
  'War Nurse': {
    skin: 'light', jaw: 'round', nose: 'small', hair: BLACK, female: true, iris: '#4c2c18', lidded: true,
    body: B => {
      tunic(B, ['#8ca0bc', '#b4c8e0', '#d8e8f8']);
      B.P('#fffaf0', [[30, 74], [62, 74], [68, 92], [24, 92]]);
      B.L('#fffaf0', [[32, 76], [28, 66]], 4); B.L('#fffaf0', [[60, 76], [64, 66]], 4);
      B.L('#c8262c', [[33, 65], [45, 71], [58, 65]], 4);
      redCross(B, 46, 82);
    },
    hat: (H, h) => {
      H.cut(23);
      H.B('#fffaf0', [[18, 34], [21, 16], [33, 7], [50, 4], [66, 9], [76, 24], [80, 52], [86, 72], [70, 70], [63, 52], [61, 27], [44, 23], [30, 26], [24, 38]]);
      H.B('#dce4f4', [[64, 16], [74, 30], [78, 54], [84, 70], [74, 66], [68, 48], [65, 30]]);
      H.L('#a8b4cc', [[21, 30], [32, 23], [46, 21], [60, 25], [63, 40], [68, 58]], 2);
      H.L('#c8262c', [[42, 9], [42, 19]], 4); H.L('#c8262c', [[37, 14], [47, 14]], 4);
      H.L(h[1], [[33, 27], [42, 24], [52, 25]], 3); bags(H, '#bc7058');
    },
    item: B => {   // a brown medicine bottle
      B.L('#6c3418', [[15, 92], [15, 70]], 15); B.L('#a85c28', [[11, 90], [11, 72]], 3);
      B.L('#6c3418', [[15, 70], [15, 64]], 7); B.L(STEEL[2], [[11, 62], [19, 62]], 4);
      B.P(PAPER[1], [[9, 75], [22, 75], [22, 85], [9, 85]]); B.L('#c8262c', [[15, 77], [15, 83]], 2); B.L('#c8262c', [[12, 80], [19, 80]], 2);
      B.L('#f2bc90', [[10, 88], [24, 86]], 7, 5);
    },
    moods: {
      'I nursed at the front.': 'sad',
      'Good. Take this, and tak': 'happy',
      'Not quite. Ask me again.': 'worried',
      'This is total war.': 'sad'
    }
  },
  'Man from the Ministry': {
    skin: 'light', jaw: 'gaunt', nose: 'long', hair: GREY, moustache: true, bald: true, glasses: '#8c8c9c', old: true, lidded: true, eyeW: 9,
    body: B => { coat(['#14101a', '#22202e', '#3c3850'])(B); tie(B, '#4a4a5a'); B.L(GOLD, [[30, 82], [40, 87]]); },
    hat: (H, h) => {
      fringe(H, h); shine(H, '#ffdcb0');
      H.L(h[2], [[36, 17], [48, 13], [60, 18]], 2);   // three hairs combed across are a thing of the past
    },
    item: B => {   // the censor's stamp
      B.O(WOOD[0], 75, 62, 7, 6); B.O(WOOD[2], 73, 60, 2.4);
      B.L(WOOD[1], [[75, 66], [75, 77]], 7);
      B.P(WOOD[0], [[64, 76], [86, 76], [86, 83], [64, 83]]); B.P('#c8262c', [[64, 83], [86, 83], [85, 88], [65, 88]]);
      fist(B, 74, 72, ['#bc7058', '#f2bc90']);
    },
    moods: {
      'We ration food, run the ': 'happy',
      'Splendid. In Germany': 'happy'
    }
  },

  // ------------------------------------------------------------ Paris, 1919
  'Conference Clerk': {
    skin: 'rosy', jaw: 'soft', nose: 'straight', hair: BLACK, glasses: '#6c4420', iris: '#4c2c18',
    body: B => { coat(['#2c2c34', '#46464e', '#64646c'])(B); tie(B, '#2a5a4a'); },
    hat: (H, h) => { nape(H, h); homburg(['#1c1c26', '#32323e', '#50505c'], '#14101a')(H, h); },
    item: B => {   // an armful of files
      [['#8c5434', 82], ['#3f6a5a', 75], ['#8c2838', 68]].forEach(([c, y], i) => {
        B.P(c, [[54 + i, y], [86 - i, y - 3], [87 - i, y + 5], [55 + i, y + 8]]);
        B.L(PAPER[1], [[57 + i, y + 6], [84 - i, y + 3]], 2);
      });
      B.L('#f6b69c', [[52, 88], [62, 84]], 6, 5);
    },
    moods: {
      'Paris, 1919. The guns st': 'sad',
      'You heard the big three.': 'happy',
      'So many promises, so few': 'sad',
      'This fell out of the tre': 'happy',
      'The next stop is India.': 'worried'
    }
  },
  'President Wilson': {
    skin: 'light', jaw: 'long', nose: 'straight', hair: GREY, glasses: '#c8a050', iris: '#2c5080', eyeW: 9, old: true,
    body: B => { coat(['#181826', '#2a2a3a', '#444458'])(B); B.L('#fff8ea', [[34, 63], [41, 70]], 4); B.L('#fff8ea', [[56, 63], [49, 70]], 4); tie(B, '#3c3850'); },
    hat: (H, h) => { nape(H, h); topHat(['#14101a', '#22202e', '#46425c'], '#5a5a6a')(H, h); },
    item: B => {   // his Fourteen Points
      B.P(PAPER[1], [[5, 66], [30, 63], [33, 89], [8, 92]]);
      B.L(PAPER[0], [[5, 66], [30, 63]], 5); B.L(PAPER[0], [[8, 91], [33, 88]], 5);
      for (let i = 0; i < 4; i++) { const y = 72 + i * 5; B.O('#2a1224', 10 + i * 0.4, y, 1); B.L(INKLINE, [[13, y], [28, y - 2]]); }
      B.L('#f2bc90', [[27, 82], [38, 84]], 6, 5);
    },
    moods: {
      'I call for self-determin': 'happy',
      'Peoples such as the Pole': 'worried'
    }
  },
  'Georges Clemenceau': {
    skin: 'light', jaw: 'wide', nose: 'broad', hair: WHITE, moustache: 'big', bald: true, old: true, thick: true, iris: '#3c2418',
    body: B => { coat(['#241e24', '#3a3438', '#565058'])(B); bowTie(B, '#14101a'); B.O('#c8262c', 70, 76, 2.4); },
    hat: (H, h) => {
      fringe(H, h); shine(H, '#ffdcb0'); brows(H, h[2]);
      // the walrus moustache hangs past the corners of the mouth
      H.L(h[2], [[38, 52], [31, 55], [27, 61]], 5, 2); H.L(h[2], [[45, 52], [53, 54], [58, 60]], 5, 2);
    },
    item: B => cane(B, 76),
    moods: {
      'France suffered most.': 'angry',
      'Mark my words.': 'angry'
    }
  },
  'David Lloyd George': {
    skin: 'rosy', jaw: 'square', nose: 'small', hair: WHITE, moustache: 'big', old: true, iris: '#2c5080', brow: '#8a7c88',
    body: B => { coat(['#26343e', '#3a4a5a', '#56687c'])(B); tie(B, '#8c2838'); B.L(SILVER, [[30, 84], [38, 89]]); },
    hat: (H, h) => {   // his mane of white hair, swept back
      H.B(h[1], [[24, 36], [23, 21], [33, 12], [48, 9], [63, 12], [72, 23], [74, 40], [71, 49], [66, 50], [68, 40], [62, 36], [58, 28], [44, 25], [32, 27], [28, 35]]);
      H.L(h[2], [[30, 18], [46, 13], [62, 17], [70, 28]], 3); H.L(h[2], [[34, 23], [50, 19], [64, 27]], 2);
      H.L(h[0], [[30, 23], [42, 17], [58, 20]]); H.L(h[3], [[36, 14], [50, 12]], 2);
    },
    item: B => book(B, ['#1c3428', '#3a5a4a'], 58, 70),
    moods: {
      'My voters want Germany t': 'worried',
      'I try to stand between': 'worried',
      'Our empire, I should add': 'angry'
    }
  },
  'German Delegate': {
    skin: 'light', jaw: 'gaunt', nose: 'straight', hair: SALT, moustache: true, lidded: true, iris: '#2c5080', eyeW: 9,
    body: B => { coat(['#242428', '#3a3a3a', '#58585c'])(B); B.L('#fff8ea', [[34, 63], [41, 70]], 4); B.L('#fff8ea', [[56, 63], [49, 70]], 4); tie(B, '#14101a'); },
    hat: (H, h) => { nape(H, h); homburg(['#3c3c44', '#5c5c66', '#80808c'], '#22202e')(H, h); bags(H, '#bc7058'); },
    item: B => {   // the treaty, sealed in red
      book(B, ['#d0c8b8', '#f1ece0'], 58, 69);
      B.L('#2a1224', [[66, 74], [80, 72]], 2); B.O('#b8243c', 74, 82, 5); B.O('#801c2c', 74, 82, 2); B.L('#b8243c', [[74, 85], [70, 92]], 3); B.L('#b8243c', [[75, 85], [80, 92]], 3);
    },
    moods: {
      'We came in by the servan': 'sad',
      'A dictated peace.': 'angry',
      'Austria-Hungary is gone.': 'sad'
    }
  },
  'Prince Feisal': {
    skin: 'tan', jaw: 'narrow', nose: 'long', hair: BLACK, beard: 'goatee', moustache: true, iris: '#3c1c10',
    body: B => {
      tunic(B, ['#30243c', '#4a3a5a', '#685480']);
      B.B('#f1ece0', [[34, 64], [45, 70], [57, 64], [52, 82], [45, 92], [39, 82]]);
      B.L(GOLD, [[34, 66], [40, 80], [40, 92]], 4); B.L(GOLD, [[57, 66], [51, 80], [51, 92]], 4);
    },
    hat: H => {   // a white headcloth held by a gold cord
      H.cut(23);
      H.B('#c8b8c0', [[60, 16], [74, 26], [80, 58], [84, 82], [68, 78], [62, 56], [60, 30]]);
      H.B('#c8b8c0', [[23, 28], [30, 26], [26, 46], [24, 64], [15, 70], [19, 44]]);
      H.B('#f1ece0', [[19, 34], [21, 17], [33, 8], [48, 5], [64, 10], [74, 24], [76, 50], [80, 74], [70, 68], [64, 50], [61, 27], [44, 23], [30, 26], [24, 40], [20, 54]]);
      H.L('#fffaf0', [[30, 13], [48, 9], [64, 14]], 3);
      H.L('#c8b8c0', [[68, 28], [72, 50], [78, 68]], 2);
      H.L('#c89c38', [[22, 24], [32, 18], [46, 16], [60, 19], [72, 27]], 5);
      H.L(GOLD, [[22, 23], [32, 17], [46, 15], [60, 18], [72, 26]], 2);
      for (const x of [34, 48, 62]) H.D('#2a1224', x, x < 40 ? 17 : x < 55 ? 15 : 19, 2, 3);
    },
    item: B => {   // the letter with the British promise
      B.P(PAPER[1], [[4, 70], [32, 66], [35, 87], [7, 91]]);
      B.L(PAPER[0], [[4, 70], [20, 80], [32, 66]], 2); B.O('#b8243c', 20, 80, 3.6); B.D('#e88c8c', 19, 78, 2, 1);
      B.L('#e8a870', [[26, 90], [36, 82]], 7, 5);
    },
    moods: {
      'Britain promised Arabs i': 'sad',
      'Now Britain and France r': 'angry',
      'My British friend Lawren': 'worried'
    }
  },
  'Ho Chi Minh': {
    skin: 'tan', jaw: 'gaunt', nose: 'small', hair: BLACK, eyeW: 11, iris: '#22101c',
    body: B => { coat(['#26263c', '#3a3a52', '#56566c'])(B); tie(B, '#14101a'); },
    hat: (H, h) => {
      neat(H, h);
      hat(H2 => {
        H2.B('#3a2a22', [[24, 27], [26, 12], [39, 7], [55, 8], [66, 15], [68, 27], [46, 23]]);
        H2.B('#5c4434', [[42, 9], [55, 10], [63, 16], [50, 15]]);
        H2.L('#1c100c', [[24, 25], [40, 20], [66, 26]], 3);
        H2.B('#1c100c', [[12, 28], [24, 22], [40, 21], [44, 25], [28, 26], [15, 31]]);
      })(H, h);
    },
    item: B => scroll(B, 56, 68, '#3f6fa8'),
    moods: {
      'I am young and from Viet': 'sad',
      'If they will not listen ': 'angry'
    }
  },
  'Chinese Delegate': {
    skin: 'light', jaw: 'soft', nose: 'straight', hair: BLACK, moustache: true, lidded: true,
    body: B => {
      wrapRobe(['#1c4438', '#2f6a5a', '#48907c'])(B);
      for (const [x, y] of [[50, 79], [53, 85]]) { B.L(GOLD, [[x - 4, y], [x + 4, y]], 2); B.O(GOLD, x, y, 1.6); }
    },
    hat: (H, h) => {
      nape(H, h);
      hat(H2 => {
        H2.B('#1c1424', [[24, 27], [26, 14], [38, 7], [54, 7], [65, 14], [67, 28], [46, 23]]);
        H2.B('#3c3450', [[42, 9], [54, 9], [61, 15], [50, 14]]);
        H2.L('#3c3450', [[25, 25], [40, 20], [66, 26]], 4);
        H2.O('#c8262c', 45, 7, 4, 3);
      })(H, h);
    },
    item: B => {   // a map of the Shandong peninsula
      B.P(PAPER[1], [[4, 68], [34, 65], [36, 89], [6, 92]]);
      B.L(PAPER[0], [[4, 68], [6, 92]], 5); B.L(PAPER[0], [[34, 65], [36, 89]], 5);
      B.P('#8cb4d8', [[9, 70], [31, 68], [32, 86], [10, 89]]);
      B.B('#c8a064', [[9, 77], [16, 75], [23, 71], [30, 73], [25, 78], [22, 82], [14, 86], [9, 85]]);
      B.O('#c8262c', 22, 76, 2);
      B.L('#f2bc90', [[29, 85], [39, 82]], 6, 5);
    },
    moods: {
      'Japan seized German hold': 'worried',
      'Japan asked for a mild l': 'sad'
    }
  },
  'Zionist Delegate': {
    skin: 'light', jaw: 'wide', nose: 'straight', hair: BROWN, beard: 'full', moustache: true, glasses: '#4c3a48', iris: '#2c5080',
    body: B => { coat(['#1c1c2c', '#2a2a3a', '#444458'])(B); },
    hat: (H, h) => { nape(H, h); homburg(['#14101a', '#22202e', '#3c3850'], '#100c14')(H, h); },
    item: B => scroll(B, 58, 68, '#3f6fa8'),
    moods: {
      'Attacks on Jews in Russi': 'sad',
      'In 1917 the Balfour Decl': 'happy',
      'Both we and the Arabs': 'worried'
    }
  },
  'W. E. B. Du Bois': {
    skin: 'brown', jaw: 'long', nose: 'straight', hair: SALT, bald: true, moustache: true, beard: 'goatee', thick: true,
    body: B => { coat(['#241e24', '#3a3438', '#565058'])(B); B.L('#fff8ea', [[34, 63], [41, 70]], 4); B.L('#fff8ea', [[56, 63], [49, 70]], 4); tie(B, '#7a2f3a'); },
    hat: (H, h) => { fringe(H, h); shine(H, '#edaf78'); },
    item: B => {   // his magazine
      B.P('#8c2838', [[58, 66], [86, 63], [89, 90], [61, 92]]);
      B.P('#f4ead0', [[61, 70], [84, 67], [85, 74], [62, 77]]); B.L('#2a1224', [[65, 74], [81, 71]], 2);
      B.O('#e0b040', 74, 83, 6); B.O('#3c2418', 74, 82, 3);
      B.L('#d68c5a', [[55, 84], [65, 82]], 7, 5);
    },
    moods: {
      'Pan-African meetings gat': 'angry',
      'Unity for all Africa is ': 'worried'
    }
  },
  'Léopold Senghor': {
    skin: 'deep', jaw: 'round', nose: 'broad', hair: BLACK, glasses: '#c8a050', eyeW: 11,
    body: B => { coat(['#3c304c', '#5a4a6a', '#7a688c'])(B); bowTie(B, '#e0b040'); },
    hat: (H, h) => {   // a beret
      nape(H, h);
      hat(H2 => {
        H2.B('#1c1824', [[18, 25], [16, 16], [28, 7], [48, 4], [68, 9], [78, 19], [72, 28], [56, 23], [34, 23]]);
        H2.B('#38344c', [[34, 8], [50, 6], [68, 11], [52, 13]]);
        H2.L('#100c14', [[22, 25], [40, 21], [56, 22], [70, 27]], 3);
        H2.L('#1c1824', [[46, 5], [48, 0]], 3, 2);
      })(H, h);
    },
    item: B => {   // a notebook of poems and a pen
      book(B, ['#1c3c50', '#2c6470'], 4, 72);
      B.L('#2a1224', [[30, 90], [39, 68]], 4); B.L(GOLD, [[38, 71], [41, 64]], 3, 1);
      B.L('#8c4a34', [[27, 86], [39, 84]], 6, 5);
    },
    moods: {
      'In the years to come I w': 'happy',
      'Africa had its own stren': 'happy',
      'You time travellers arri': 'surprised'
    }
  },

  // ------------------------------------------------------------ Bombay, 1919
  'Mohandas Gandhi': GANDHI,
  'Gandhi': GANDHI,   // the same man, named short when the cloth is delivered
  'Spinner': {
    skin: 'brown', jaw: 'soft', nose: 'straight', hair: BLACK, female: true, earring: GOLD,
    body: B => {
      drape(['#8c3c14', '#d6732e', '#f09c50'], ['#1c4438', '#2f6a5a'])(B);
      B.L('#f4d03f', [[35, 65], [45, 72], [56, 65]], 3);
    },
    back: (H, h) => H.B(h[1], [[24, 24], [40, 10], [62, 12], [74, 30], [72, 52], [60, 56], [28, 50]]),
    hat: (H, h) => {   // parted hair and a braid over the shoulder, with jasmine
      H.B(h[1], [[23, 38], [22, 22], [32, 12], [46, 9], [61, 12], [70, 24], [69, 42], [63, 40], [59, 29], [45, 24], [32, 28], [28, 39]]);
      H.L(h[0], [[45, 11], [44, 24]]); H.L(h[2], [[30, 20], [40, 13]], 2); H.L(h[2], [[52, 13], [63, 20]], 2);
      H.L(h[1], [[65, 44], [70, 58], [66, 70], [67, 80]], 9, 5);
      for (const y of [56, 63, 70]) H.L(h[0], [[64, y], [72, y + 3]]);
      for (const [x, y] of [[66, 46], [70, 49], [68, 53], [72, 54]]) { H.O('#fffaf0', x, y, 2.6); H.D(GOLD, x, y); }
      H.O('#c8262c', 43, 29, 1.6);
    },
    item: B => {   // the spinning wheel
      const cx = 16, cy = 76;
      for (let i = 0; i < 8; i++) { const a = i / 8 * 6.29; B.L(WOOD[2], [[cx, cy], [cx + Math.cos(a) * 13, cy + Math.sin(a) * 13]]); }
      for (let i = 0; i < 20; i++) B.L(WOOD[1], [[cx + Math.cos(i / 20 * 6.29) * 13, cy + Math.sin(i / 20 * 6.29) * 13], [cx + Math.cos((i + 1) / 20 * 6.29) * 13, cy + Math.sin((i + 1) / 20 * 6.29) * 13]], 3);
      B.O(WOOD[0], cx, cy, 3);
      B.L('#fffaf0', [[18, 63], [36, 72]]); B.O('#f4eedc', 36, 73, 4, 6); B.L(WOOD[0], [[36, 64], [36, 84]], 2);
    },
    moods: {
      'Bundles of our own cloth': 'happy',
      'Get those where they bel': 'worried',
      'Women do the spinning': 'happy'
    }
  },
  'Congress Lawyer': {
    skin: 'tan', jaw: 'square', nose: 'straight', hair: BLACK, moustache: true, thick: true,
    body: B => { coat(['#181826', '#2a2a3a', '#444458'])(B); B.P('#fff8ea', [[36, 62], [45, 70], [41, 76]]); B.P('#fff8ea', [[55, 62], [46, 70], [50, 76]]); tie(B, '#14101a'); },
    hat: (H, h) => {   // a white homespun cap
      nape(H, h);
      hat(H2 => {
        H2.P('#f4eedc', [[23, 27], [29, 11], [57, 7], [69, 27], [52, 23], [36, 23]]);
        H2.P('#fffaf0', [[30, 12], [56, 9], [59, 15], [29, 18]]);
        H2.L('#c8b8a8', [[29, 14], [42, 11], [57, 12]], 2);
        H2.L('#c8b8a8', [[23, 26], [36, 22], [52, 22], [69, 26]], 4);
        H2.L('#fffaf0', [[24, 24], [36, 20], [52, 20], [68, 24]], 2);
      })(H, h);
    },
    item: B => book(B, ['#5a1c24', '#8c2838'], 58, 70),
    moods: {
      'The Congress Party began': 'worried',
      'Lead the march.': 'worried',
      'In 1919 Britain gave ref': 'angry'
    }
  },
  'Indian Peasant': {
    skin: 'brown', jaw: 'gaunt', nose: 'broad', hair: BLACK, moustache: 'big', stubble: true, old: true,
    body: B => { tunic(B, ['#94784c', '#c9b48a', '#e4d4ac']); B.L('#8c6c48', [[35, 65], [45, 74], [45, 86]], 2); B.L('#8c6c48', [[35, 65], [45, 70], [56, 65]], 2); },
    hat: (H, h) => {
      nape(H, h); turban(['#801c28', '#c8262c', '#e85c50'])(H, h);
      turbanTail(H, ['#801c28', '#c8262c']);
    },
    item: B => {   // a thin sheaf of wheat
      for (const [x, y] of [[62, 56], [68, 50], [76, 48], [84, 52], [88, 60]]) { B.L('#c8a040', [[75, 92], [x, y]], 3, 2); B.O('#f4d860', x, y, 3.4, 5.5); B.L('#a87c28', [[x, y - 4], [x, y + 3]]); }
      B.L('#8c5424', [[68, 80], [82, 80]], 4); B.L('#96483c', [[64, 86], [78, 84]], 7, 6);
    },
    moods: {
      'They capped the price of': 'sad',
      'My bosses in the war fac': 'angry',
      'I walked many miles to s': 'happy'
    }
  },
  'Indian Businessman': {
    skin: 'tan', jaw: 'wide', nose: 'long', hair: BLACK, beard: 'jaw', moustache: true, earring: GOLD, lidded: true,
    body: B => {
      wrapRobe(['#1c3c5c', '#2f5a7a', '#48809c'])(B);
      B.B('#c89c38', [[14, 92], [20, 73], [33, 66], [38, 80], [36, 92]]); B.B('#c89c38', [[78, 92], [72, 73], [58, 66], [52, 80], [54, 92]]);
      B.L(GOLD, [[33, 67], [38, 80], [36, 92]], 2); B.L(GOLD, [[58, 67], [52, 80], [54, 92]], 2);
    },
    hat: (H, h) => { nape(H, h); turban(['#a84c14', '#e8802e', '#f8ac54'], GOLD)(H, h); H.O(GOLD, 42, 20, 3); },
    item: B => {   // account book and coins
      B.P('#8c2838', [[56, 74], [84, 70], [87, 88], [59, 92]]);
      B.P(PAPER[1], [[59, 75], [82, 72], [84, 84], [61, 87]]); B.L(PAPER[0], [[70, 74], [72, 86]], 2);
      for (const y of [78, 81]) { B.L(INKLINE, [[62, y + 1], [68, y]]); B.L(INKLINE, [[74, y], [81, y - 1]]); }
      for (const y of [88, 85, 82]) { B.O(GOLD, 84, y, 5, 2.4); B.D('#fff2b0', 81, y - 1, 3, 1); }
    },
    moods: {
      'British rules favor Brit': 'angry',
      'We call it the drain': 'worried',
      'I help pay for the Congr': 'happy'
    }
  },
  'Rabindranath Tagore': {
    skin: 'tan', jaw: 'long', nose: 'long', hair: WHITE, beard: 'long', moustache: 'big', old: true, iris: '#3c2418', lidded: true,
    body: B => { wrapRobe(['#54486c', '#7a6a8a', '#9c8cac'])(B); },
    back: (H, h) => H.B(h[1], [[24, 24], [44, 10], [66, 16], [74, 34], [76, 56], [82, 76], [68, 78], [56, 68], [30, 56]]),
    hat: (H, h) => {   // long white hair, parted
      H.B(h[1], [[23, 40], [22, 23], [32, 12], [46, 9], [62, 13], [72, 25], [75, 46], [79, 70], [70, 72], [66, 56], [62, 36], [56, 27], [44, 24], [32, 28], [28, 38]]);
      H.L(h[2], [[30, 19], [42, 13]], 3); H.L(h[2], [[50, 13], [65, 22], [70, 40], [73, 62]], 3);
      H.L(h[0], [[46, 11], [44, 24]]); H.L(h[0], [[66, 40], [70, 58], [72, 68]]);
    },
    item: B => book(B, ['#6c3418', '#a85824'], 58, 70),
    moods: {
      "Europe's war shows what ": 'sad',
      'Why should the West be o': 'surprised',
      'A poet may win a great p': 'happy'
    }
  },
  "Tilak's Follower": {
    skin: 'brown', jaw: 'round', nose: 'broad', hair: BLACK, moustache: 'big', thick: true,
    body: B => { wrapRobe(['#a84c14', '#e8802e', '#f8ac54'])(B); for (let i = 0; i < 12; i++) B.O(i % 2 ? '#f4d03f' : '#e85c24', 28 + i * 3.2, 68 + Math.sin(i / 11 * Math.PI) * 10, 2.4); },
    hat: (H, h) => { nape(H, h); turban(['#a89ca8', '#f4eedc', '#fffaf0'])(H, h); H.L('#c8262c', [[43, 26], [43, 31]], 3); },
    item: B => {   // a festival drum
      B.P('#8c3c20', [[60, 70], [84, 66], [88, 86], [64, 90]]);
      B.O('#e8dcc0', 62, 80, 5, 10.5); B.O('#c8b080', 62, 80, 2.4, 5); B.O('#e8dcc0', 86, 76, 4, 10);
      for (const [a, b] of [[[63, 70], [80, 87]], [[76, 68], [66, 89]], [[72, 69], [87, 85]]]) B.L(GOLD, [a, b]);
      B.L(WOOD[2], [[68, 62], [80, 74]], 4, 2); B.L('#96483c', [[64, 62], [74, 66]], 6, 5);
    },
    moods: {
      'B. G. Tilak built a mass': 'happy',
      'But Muslims and others f': 'worried'
    }
  },

  // ------------------------------------------------------------ Cairo, 1919
  'Hamida Khalil': {
    skin: 'tan', jaw: 'soft', nose: 'straight', hair: BLACK, female: true, iris: '#3c1c10', eyeW: 11,
    body: B => {
      tunic(B, ['#181840', '#2a2a5a', '#44447c']);
      B.B('#f1ece0', [[33, 63], [45, 69], [58, 63], [56, 71], [45, 76], [35, 71]]);
      B.L('#c8262c', [[18, 84], [46, 90], [74, 82]], 7);
    },
    back: (H, h) => H.B(h[1], [[23, 24], [44, 8], [66, 14], [76, 34], [78, 62], [66, 70], [58, 54], [27, 52]]),
    hat: (H, h) => {   // unveiled: thick hair pinned back with a red ribbon
      H.B(h[1], [[23, 36], [22, 21], [33, 11], [48, 8], [63, 12], [72, 24], [72, 44], [65, 40], [60, 29], [46, 24], [34, 27], [28, 37]]);
      H.L(h[2], [[30, 18], [44, 12], [58, 14]], 3); H.L(h[2], [[50, 18], [66, 28]], 2);
      H.O(h[1], 72, 50, 9, 12); H.O(h[2], 74, 46, 3, 4);
      H.L('#c8262c', [[70, 40], [78, 39]], 5); H.L('#c8262c', [[75, 41], [81, 50]], 4, 2);
    },
    item: B => {   // the flag of national unity
      B.L(WOOD[1], [[5, 92], [3, 52]], 4);
      B.B('#2f7a4a', [[4, 52], [14, 55], [26, 52], [25, 71], [14, 73], [5, 71]]);
      B.O('#fffaf0', 13, 62, 6.5); B.O('#2f7a4a', 16, 61, 5.5); B.L('#fffaf0', [[15, 62], [21, 62]], 2); B.L('#fffaf0', [[18, 59], [18, 65]], 2);
      fist(B, 5, 80, ['#aa5e48', '#e8a870']);
    },
    moods: {
      'Cairo, 1919. I work with': 'happy',
      'Find out why everyone is': 'angry',
      'Now you know why we rose': 'sad',
      'Take this through your r': 'sad',
      'Women who march will not': 'happy'
    }
  },
  'Egyptian Peasant': {
    skin: 'brown', jaw: 'square', nose: 'long', hair: BLACK, beard: 'jaw', moustache: true, thick: true,
    body: galabiya(['#3c4c6c', '#5a6a8a', '#7c8cac'], '#2c3450'),
    hat: (H, h) => { nape(H, h); turban(['#a89ca8', '#f1ece0', '#fffaf0'])(H, h); H.L('#6c4c50', [[52, 29], [58, 36]]); },
    item: B => {   // a field hoe
      B.L(WOOD[1], [[66, 92], [80, 50]], 5); B.L(WOOD[2], [[66, 90], [78, 56]]);
      B.B(STEEL[0], [[76, 46], [83, 48], [90, 62], [84, 66], [78, 56]]); B.L(STEEL[1], [[80, 50], [86, 61]], 3);
      fist(B, 70, 80, ['#6e3040', '#bc6c48']);
    },
    moods: {
      'The army took our animal': 'angry',
      'Most of us are left with': 'sad',
      'Without my donkey': 'worried'
    }
  },
  'Bread Seller': {
    skin: 'tan', jaw: 'wide', nose: 'broad', hair: GREY, moustache: 'big', old: true,
    body: galabiya(['#8c6c40', '#c9a870', '#e4c894'], '#6c4420'),
    hat: (H, h) => { nape(H, h); fez(['#801c24', '#b8312a', '#d85040'], '#22141c', 7)(H, h); },
    item: B => {   // a board of flat bread
      B.P(WOOD[1], [[50, 80], [90, 74], [90, 80], [52, 86]]);
      for (const [x, y] of [[60, 76], [76, 74], [68, 69], [82, 68]]) { B.O('#b87830', x, y, 9, 5); B.O('#e8b860', x, y - 1, 7, 3.6); B.D('#8c5424', x - 2, y - 1, 2, 1); B.D('#8c5424', x + 2, y, 2, 1); }
      B.L('#e8a870', [[52, 92], [60, 84]], 7, 6);
    },
    moods: {
      'Bread, cloth, lamp oil': 'worried',
      'Some people have starved': 'sad',
      'Cotton jobs came with th': 'sad'
    }
  },
  'Egyptian Journalist': {
    skin: 'light', jaw: 'narrow', nose: 'hooked', hair: BLACK, moustache: true, glasses: '#4c3a48', iris: '#3c2418',
    body: B => { coat(['#22222c', '#3a3a44', '#56565c'])(B); tie(B, '#3f6fa8'); },
    hat: (H, h) => { nape(H, h); fez(['#70141c', '#a0242c', '#c84048'], '#14101a', 1)(H, h); },
    item: B => {   // today's paper and a pen
      paper(B, 5, 68, 27, 21);
      B.L('#2a1224', [[32, 88], [38, 68]], 4); B.L(STEEL[2], [[37.5, 69], [39, 64]], 2, 1);
      B.L('#f2bc90', [[27, 85], [39, 83]], 6, 5);
    },
    moods: {
      '1906, Dinshawai.': 'sad',
      'After that, many swore': 'angry',
      'In India lawyers lead.': 'happy'
    }
  },
  "Sa'd Zaghlul": {
    skin: 'tan', jaw: 'long', nose: 'broad', hair: GREY, moustache: 'big', old: true, thick: true,
    body: B => { coat(['#14101a', '#22202e', '#3c3850'])(B); tie(B, '#3c3850'); sash(B, '#c89c38', '#fff2b0'); },
    hat: (H, h) => { nape(H, h); fez(['#801c24', '#b8312a', '#d85040'], '#22141c', 3)(H, h); bags(H, '#aa5e48'); },
    item: B => cane(B, 76),
    moods: {
      'We asked to send a deleg': 'angry',
      'Our Wafd Party now speak': 'happy'
    }
  },
  'Australian Soldier': {
    skin: 'rosy', jaw: 'square', nose: 'small', hair: FAIR, iris: '#2c5080', thick: true,
    body: B => { field(['#5c5030', '#8a7a4a', '#ac9c68'], '#6a5a3a', '#4c3020')(B); belt(B); },
    hat: (H, h) => {   // slouch hat, one side pinned up
      nape(H, h);
      hat(H2 => {
        H2.B('#8a7040', [[25, 27], [27, 10], [38, 5], [45, 9], [53, 5], [63, 11], [66, 27]]);
        H2.L('#6a5430', [[45, 9], [46, 16]], 2);
        H2.P('#3a5a2a', [[25, 18], [66, 17], [66, 24], [25, 25]]);
        H2.B('#8a7040', [[7, 30], [22, 22], [44, 22], [62, 23], [66, 28], [44, 27], [22, 31]]);
        H2.L('#b09460', [[12, 28], [30, 23], [52, 23]], 2);
        H2.B('#6a5430', [[58, 27], [66, 8], [76, 4], [78, 16], [70, 30]]);
        H2.L('#b09460', [[67, 10], [75, 6]], 2);
        H2.O(GOLD, 70, 16, 4.4); H2.O('#8c5424', 70, 16, 1.6);
      })(H, h);
      freckles(H, '#c46c60');
    },
    item: B => {   // a water canteen
      B.L('#6c4420', [[58, 62], [74, 72], [90, 62]], 3);
      B.O('#6c6450', 74, 80, 12, 11); B.O('#8c8468', 72, 78, 9, 8); B.O('#b0a888', 69, 75, 3);
      B.L('#4c4434', [[74, 68], [74, 64]], 6); B.L(STEEL[2], [[71, 63], [77, 63]], 3);
    },
    moods: {
      'Egypt was our base.': 'sad',
      'My country is a British ': 'happy'
    }
  },
  'Turkish Veteran': {
    skin: 'tan', jaw: 'wide', nose: 'hooked', hair: SALT, beard: 'jaw', moustache: 'big', old: true, stubble: true,
    body: B => {
      field(['#44402c', '#6a6448', '#8c8664'], '#4a4434', '#3a2a22')(B);
      B.L('#3a2a22', [[18, 82], [46, 90], [74, 80]], 7);
      B.L('#c8262c', [[62, 74], [68, 73]], 3); B.O(GOLD, 65, 79, 3);
    },
    hat: (H, h) => {
      nape(H, h); fez(['#5c1420', '#8c2830', '#b04448'], '#14101a', 6)(H, h);
      H.L('#aa5e48', [[48, 45], [58, 50]]); lines(H, '#aa5e48');
    },
    item: B => {   // the crutch he came home with
      B.L(WOOD[1], [[70, 92], [78, 62]], 4); B.L(WOOD[1], [[82, 92], [82, 62]], 4);
      B.L(WOOD[0], [[72, 61], [88, 61]], 7); B.L(WOOD[2], [[73, 59], [86, 59]], 2);
      B.L(WOOD[0], [[74, 76], [82, 76]], 4); fist(B, 74, 77, ['#aa5e48', '#e8a870']);
    },
    moods: {
      'The Ottoman Empire is go': 'sad',
      'By 1923 we had a republi': 'happy'
    }
  },
  'Armenian Refugee': {
    skin: 'light', jaw: 'narrow', nose: 'long', hair: BLACK, female: true, iris: '#3c2418', eyeW: 11,
    body: B => {
      tunic(B, ['#3c2428', '#5a3a3a', '#7c5450']);
      B.L('#c8b0a0', [[35, 66], [45, 76], [56, 66]], 2);
      B.L('#3a2a22', [[18, 84], [46, 90], [74, 82]], 5);
    },
    back: (H, h) => H.B('#54382c', [[22, 26], [44, 8], [68, 14], [78, 36], [80, 70], [66, 80], [56, 58], [22, 56]]),
    hat: (H, h) => {   // a woollen headscarf wrapped round
      H.L(h[1], [[31, 30], [42, 24], [58, 27]], 6, 4);
      H.cut(23);
      H.B('#7a5a4a', [[20, 42], [20, 20], [32, 9], [50, 6], [65, 12], [74, 28], [73, 52], [62, 66], [50, 73], [52, 66], [62, 52], [62, 28], [44, 23], [30, 27], [26, 40], [30, 56], [40, 68], [30, 66], [22, 56]]);
      H.L('#9c7864', [[30, 14], [50, 10], [66, 18], [71, 32]], 3);
      H.L('#54382c', [[24, 40], [30, 26], [44, 21], [62, 26], [66, 44], [60, 60]], 2);
      bags(H, '#bc7058');
    },
    item: B => {   // all she could carry, tied in a cloth
      B.B('#8c6c50', [[56, 82], [60, 68], [72, 66], [86, 70], [89, 88], [74, 92], [60, 92]]);
      B.B('#ac8c6c', [[62, 72], [72, 69], [78, 74], [66, 80]]);
      B.L('#8c6c50', [[72, 68], [66, 58]], 6, 2); B.L('#8c6c50', [[72, 68], [80, 57]], 6, 2); B.O('#54382c', 72, 68, 4);
      B.L('#6c4c34', [[58, 82], [72, 70], [86, 84]]);
      B.L('#f2bc90', [[54, 86], [66, 84]], 6, 5);
    },
    moods: {
      'In 1915 the Young Turk l': 'sad',
      'As many as a million Arm': 'sad',
      'Most of us had been loya': 'sad'
    }
  },

  // townsfolk
  'Clockmaker': folk('light long long grey goatee mo old gl', 'apron #3a3a44 #6a5a4a', 'balding', 'keys'),
  'Young Student': folk('tan narrow straight black wide', 'coat #4a5a44 #b8312a', 'cap #2a2a3a #e8c450', 'book #7a2a2a', { 'The Ottomans are losing ': 'worried' }),
  'Baker': folk('tan round broad brown bigmo', 'apron #c9a870 #e8e4dc', 'fez #b8303c', 'bread', { 'Generals drew up war pla': 'worried' }),
  'Shipyard Hand': folk('tan square broad brown mo stubble', 'vest #6a6a72 #c8b890', 'flat #5a4630', 'hammer'),
  'City Official': folk('light wide long white full mo old bald lid', 'coat #2a2a3a #c8262c', 'bald', 'scroll'),
  'Typesetter': folk('light narrow small brown mo gl', 'apron #5a4a3a #3a3440', 'flat #4a4458', 'paper', { 'Newspapers now reach mil': 'happy' }),
  'Coffee Seller': folk('tan soft hooked black full mo', 'vest #e8b84a #2f5a7a', 'pagri #e8802e #f4eedc', 'tray', { 'Europe fought few big wa': 'worried' }),
  'Country Visitor': folk('brown gaunt straight dark bigmo', 'wrap #c9b48a #7a5a3a', 'turban #c8262c #e8c450', 'staff'),
  'Bosnian Mother': folk('tan soft straight dark f', 'vest #2a2a5a #f4f1e8', 'scarf+long #3a2a4a #c8262c', 'beads'),
  'Old Sergeant': folk('light square broad grey bigmo old thick', 'uni #8a7a4a #6a5a3a', 'brodie #6a6a42', 'medal', { 'Machine guns and heavy a': 'worried' }),
  'German Traveler': folk('rosy long straight fair mo', 'uni #5a6a5a #4a5048', 'helmet', 'musket', { 'Germany fears being caug': 'worried' }),
  'Field Nurse': folk('rosy round small auburn f', 'apron #8ab0d8 #f4f4f8', 'veil #f4f4f8 #c8262c', 'box #e8e4dc', { 'Shellfire causes terribl': 'sad' }),
  'Shop Steward': folk('tan wide broad brown full mo', 'coat #7a4a3a #c8262c', 'flat #3a3a44', 'paper', { 'The government now runs ': 'worried' }),
  'Junior Delegate': folk('light soft small black wide gl', 'coat #3a3a3a #3f5a8a', 'part', 'book #2a3a5a', { 'Germany is made to take ': 'worried', 'Austria-Hungary is broke': 'sad' }),
  'Indian Clerk': folk('brown narrow straight black mo gl', 'coat #26242e #f4f1e8', 'cap #22202e #c9a860', 'scroll'),
  'Young Barrister': folk('tan long hooked black mo lid', 'coat #2a2a3a #7a2f3a', 'fez #f0e8d4', 'book #5a3a22', { 'The Rowlatt Act curbed r': 'happy' }),
  'Indian Merchant': folk('brown wide broad salt jawbeard mo', 'vest #c9a860 #2f5a7a', 'pagri #c8363c #ffd25a', 'purse', { 'War orders gave Indian i': 'worried' }),
  'Soldier\'s Wife': folk('brown soft small black f ear', 'drape #c9b48a #c8262c', 'scarf+long #c8262c #e8c450', 'paper', { 'Great numbers of Indian ': 'worried' }),
  'Village Migrant': folk('brown narrow broad black f wide', 'drape #5a7a6a #c9b48a', 'scarf+braid #e8802e #f4eedc', 'sack'),
  'Admirer of Tagore': folk('tan long long white long mo old', 'robe #7a6a8a #d8d0c0', 'long', 'book #c8a050'),
  'Admirer of Tilak': folk('brown square hooked black bigmo thick', 'drape #e8802e #f4eedc', 'pagri #f4eedc #c8262c', 'scroll', { 'Tilak turned Hindu festi': 'angry' }),
  'Schoolmaster': folk('tan gaunt straight grey goatee mo old gl', 'coat #3a3a44 #5a3a22', 'fez #8a1c28', 'book #3c5c48'),
  'Egyptian Clerk': folk('tan round straight dark mo', 'coat #3c3448 #2f7a5a', 'fez #c0303c', 'ledger #3f5a8a', { 'In the war Britain decla': 'worried', 'Egyptians asked to plead': 'angry' }),
  'Fellah Farmer': folk('brown long broad black full mo stubble', 'round #5a6a8a #e8dcc0', 'turban #efe9da #c8b890', 'hoe'),
  'Working Woman': folk('tan square straight black f', 'apron #2a2a5a #8a7a6a', 'scarf #c8262c #3a2a4a', 'basket #f4d03f', { 'War brought factory jobs': 'worried', 'In 1919 poor women march': 'happy' }),
  'Woman Teacher': folk('light long long brown f gl lid', 'round #34303e #ffffff', 'bun', 'chalk', { 'Veiled women of good fam': 'happy' }),
  'Cotton Trader': folk('light soft hooked black goatee mo', 'coat #2f5a7a #e8b84a', 'pagri #2f7a5a #e8c450', 'sack', { 'The war made a boom in c': 'worried' }),
  'Returned Laborer': folk('deep gaunt broad black stubble', 'uni #a88a50 #c8262c', 'fez #a8242c', 'sack', { 'The British took men and': 'worried' }),
  'Pan-African Visitor': folk('brown long straight salt goatee mo gl bald', 'coat #3a3438 #7a2f3a', 'bald', 'book #7a2a2a', { 'Africans fought and labo': 'worried' }),
  'Village Mother': folk('brown gaunt small grey f old', 'drape #8a4a5a #c9b48a', 'scarf #d8c8a8 #7a5a3a', 'pot #b86838', { 'Great landlords own more': 'angry' }),
  'Arab Visitor': folk('tan narrow hooked black jawbeard mo thick', 'vest #c9a860 #4a3a5a', 'scarf+bare #f4f1e8 #2a2430', 'scroll #e8b84a'),
  'Zionist Traveler': folk('light long long brown long mo', 'coat #2a2a3a #3f5a8a', 'brim #2a1224 #4a4458', 'scroll #3f6fa8', { 'Arabs who live there obj': 'worried' }),
  'Law Student': folk('brown soft small black wide', 'coat #5a6a4c #2f4a7a', 'part', 'book #2a3a5a'),
  'Mosque Caretaker': folk('tan wide broad grey full mo old', 'robe #2e2a34 #e8b84a', 'fez #a8303c', 'keys')
};

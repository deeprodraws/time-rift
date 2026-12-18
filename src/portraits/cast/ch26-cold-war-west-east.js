// Chapter 26's faces (the Cold War in the West and East, 1945-1970s).
// Framing and emotions come from rig.js. Each file builds its cast from the same small
// set of clothes, hair and hat helpers. moods: how a line starts -> which face (else neutral).

// ---------------------------------------------------------------- colour
const mix = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
const R = c => [mix(c, '#24102c', 0.38), c, mix(c, '#fff4d8', 0.26)];   // shadow, main, light
const BLACK = ['#140c18', '#2a1c2a', '#4c3844', '#7a6470'];
const BROWN = ['#321a20', '#5c3428', '#8a5434', '#b88050'];
const DARK = ['#20101a', '#40262a', '#684440', '#946c5c'];
const GREY = ['#4a3c4c', '#8a7c88', '#b8acb0', '#e4dcd8'];
const WHITE = ['#6c5c70', '#b8acb8', '#e4dcd8', '#fffaf0'];
const SALT = ['#241c28', '#4a3e4a', '#7a6c74', '#aca0a4'];
const GINGER = ['#5c2420', '#9c4824', '#d0742c', '#f0a850'];
const AUBURN = ['#401814', '#782c1c', '#a84824', '#d87840'];
const FAIR = ['#6c4828', '#a87c38', '#d8b050', '#f8dc88'];
const GOLD = '#ffd25a', CREAM = '#f1ece0', RED = '#c8302c', WOOD = R('#8a5434'), STEEL = ['#4a4660', '#8c88a4', '#e4e0f0'], PAPER = ['#c8b080', '#f4ead0'];

// ---------------------------------------------------------------- clothes
const base = (B, c) => {
  const t = R(c);
  B.B(t[0], [[6, 92], [10, 76], [24, 66], [44, 63], [64, 66], [78, 75], [84, 92]]);
  B.B(t[1], [[16, 92], [18, 74], [30, 66], [52, 65], [70, 70], [80, 82], [80, 92]]);
  B.P(t[2], [[62, 68], [73, 74], [77, 84], [69, 78]]);
  return t;
};
const wear = (c, more) => B => { const t = base(B, c); if (more) more(B, t); };
const neck = (col, w = 3) => (B) => B.L(col, [[34, 65], [45, 73], [57, 65]], w);
const suit = (c, tie, shirt = '#fff8ea') => wear(c, (B, t) => {
  B.B(shirt, [[34, 65], [45, 63], [57, 65], [51, 79], [46, 90], [40, 79]]);
  B.P(t[0], [[30, 66], [37, 65], [45, 84], [45, 92], [39, 92], [33, 76]]);
  B.P(t[2], [[62, 66], [55, 65], [47, 84], [47, 92], [53, 92], [60, 76]]);
  if (tie) { B.L(tie, [[41, 68], [45, 72], [50, 68]], 3); B.L(tie, [[45, 72], [45, 83]], 4, 3); }
});
const bowtie = col => B => { B.P(col, [[36, 67], [45, 71], [36, 76]]); B.P(col, [[55, 67], [45, 71], [55, 76]]); B.O(col, 45, 71, 2.2); B.D(CREAM, 39, 70); B.D(CREAM, 51, 72); };
const uniform = (c, collar, button = GOLD) => wear(c, (B, t) => {
  B.B(collar || t[0], [[33, 64], [45, 70], [58, 64], [61, 72], [45, 76], [30, 72]]);
  B.L(t[0], [[45, 76], [45, 92]]);
  for (const y of [80, 86, 91]) B.O(button, 48, y, 1.4);
  for (const x of [20, 56]) { B.L(t[0], [[x, 80], [x + 13, 80]], 3); B.O(button, x + 6, 80, 1.1); }
});
const shirt = (c, col) => wear(c, (B, t) => {
  B.B(col || t[2], [[32, 64], [42, 67], [45, 76], [33, 73]]); B.B(col || t[2], [[59, 64], [49, 67], [46, 76], [58, 73]]);
  B.L(t[0], [[45, 76], [45, 92]]);
  for (const y of [81, 88]) B.O(CREAM, 48, y, 1);
});
const crew = (c, trim) => wear(c, (B, t) => neck(trim || t[0], 4)(B));
const jumper = c => wear(c, (B, t) => { neck(t[0], 6)(B); for (const x of [20, 28, 62, 70]) B.L(t[0], [[x, 76], [x, 92]]); });
const wrapr = (c, trim = CREAM) => wear(c, (B, t) => { B.L(trim, [[34, 66], [46, 80], [52, 92]], 4); B.L(t[0], [[58, 66], [46, 80]], 3); });
const mao = c => wear(c, (B, t) => {
  B.B(t[0], [[33, 63], [45, 69], [58, 63], [60, 70], [46, 74], [31, 70]]); B.L(t[2], [[34, 65], [43, 71]], 2); B.L(t[2], [[57, 65], [48, 71]], 2);
  B.L(t[0], [[45, 72], [45, 92]]);
  for (const y of [77, 83, 89]) B.O(t[0], 48, y, 1.6);
  for (const x of [20, 56]) { B.L(t[0], [[x, 81], [x + 13, 81]], 2); B.L(t[0], [[x, 81], [x, 90], [x + 13, 90], [x + 13, 81]]); }
});
const sari = (c, over) => wear(c, (B) => {
  const s = R(over);
  neck(CREAM, 2)(B);
  B.B(s[0], [[10, 92], [20, 72], [36, 66], [60, 92]]); B.B(s[1], [[18, 92], [26, 72], [36, 68], [54, 92]]);
  B.L(GOLD, [[37, 67], [58, 92]], 2);
});
const dress = (c, col = CREAM) => wear(c, (B, t) => {
  B.B(col, [[32, 65], [39, 63], [45, 69], [44, 75], [34, 72]]); B.B(col, [[59, 65], [52, 63], [46, 69], [47, 75], [57, 72]]);
  for (const y of [79, 86]) B.O(t[0], 45, y, 1.5);
});
const apron = (c, a) => wear(c, (B, t) => { const r = R(a); neck(t[0], 4)(B); B.P(r[1], [[30, 78], [60, 78], [64, 92], [26, 92]]); B.L(r[0], [[32, 78], [30, 66]], 3); B.L(r[0], [[58, 78], [61, 67]], 3); B.L(r[2], [[31, 80], [59, 80]], 2); });
const overall = (c, under) => wear(under, (B, t) => { const r = R(c); neck(t[0], 3)(B); B.P(r[1], [[28, 77], [62, 77], [68, 92], [22, 92]]); B.L(r[1], [[31, 79], [25, 66]], 6); B.L(r[1], [[59, 79], [66, 68]], 6); B.O(GOLD, 31, 79, 2); B.O(GOLD, 59, 79, 2); B.L(r[0], [[36, 85], [54, 85]]); });
const sailorTop = (c, col) => wear(c, B => { B.B(col, [[20, 68], [34, 64], [45, 80], [57, 64], [70, 68], [64, 78], [46, 90], [28, 78]]); B.L(mix(col, '#ffffff', 0.55), [[24, 71], [45, 85], [66, 71]]); B.P('#14101c', [[42, 80], [49, 80], [52, 92], [40, 92]]); });
const collarFur = (c, fur) => wear(c, (B, t) => { const r = R(fur); B.B(r[1], [[20, 70], [31, 62], [45, 74], [59, 62], [72, 70], [62, 80], [46, 83], [30, 80]]); B.L(r[2], [[25, 71], [33, 67]], 3); B.L(r[2], [[60, 67], [68, 71]], 3); B.L(t[0], [[45, 82], [45, 92]], 2); });
const shawl = (c, over) => wear(c, B => { const s = R(over); B.B(s[1], [[8, 92], [14, 74], [30, 65], [46, 80], [62, 65], [76, 74], [84, 92], [56, 92], [46, 84], [34, 92]]); B.L(s[2], [[60, 68], [50, 82]], 2); B.L(s[0], [[30, 68], [44, 83], [46, 92]], 2); });
const kente = (c, a, b) => wear(c, B => {
  const s = R(a);
  B.B(s[1], [[8, 92], [14, 74], [30, 65], [48, 92]]); B.B(s[1], [[40, 92], [66, 67], [80, 80], [84, 92]]);
  for (const [x, y] of [[14, 80], [22, 73], [20, 88], [30, 84], [66, 76], [74, 86], [58, 86]]) { B.L(b, [[x, y], [x + 7, y + 3]], 3); B.D(GOLD, x + 2, y - 2, 3, 2); }
  neck(GOLD, 2)(B);
});
// extra bits laid over any body
const both = (...fs) => (B, H) => { for (const f of fs) if (f) f(B, H); };
const sashb = col => B => { B.L(col, [[20, 74], [62, 92]], 7); B.L(GOLD, [[22, 72], [64, 89]]); };
const strap = col => B => B.L(col, [[68, 70], [30, 92]], 4);
const armband = col => B => { B.L(col, [[11, 82], [23, 87]], 8); B.D(GOLD, 16, 83, 3, 3); };
const pin = (col, x = 30, y = 80) => B => { B.O(GOLD, x, y, 3.4); B.O(col, x, y, 2.2); };
const scarfn = col => B => { B.B(col, [[31, 63], [45, 69], [60, 63], [56, 72], [45, 76], [35, 72]]); B.P(R(col)[0], [[42, 73], [50, 73], [52, 86], [46, 82], [41, 86]]); };
const medals = B => { for (const [x, c] of [[58, RED], [65, '#3a6aa8'], [72, '#3a8a4a']]) { B.L(c, [[x, 75], [x, 80]], 4); B.O(GOLD, x, 82, 2.4); } };

// ---------------------------------------------------------------- hair
const hairCap = (H, h, low = 28) => {
  H.B(h[1], [[24, 38], [24, 22], [36, 13], [52, 13], [66, 22], [67, 40], [62, 38], [59, 27], [46, 23], [34, 24], [28, low + 2]]);
  H.L(h[2], [[34, 19], [46, 16], [58, 19]], 2); H.L(h[0], [[28, 24], [38, 19], [50, 19]]);
};
const backHead = (H, h) => H.B(h[1], [[58, 23], [66, 25], [69, 34], [69, 47], [64, 52], [66, 42], [62, 36], [58, 38], [56, 28]]);
const top = (hat, back, bald) => ({ hat, back, bald });
const short = top((H, h) => { hairCap(H, h, 26); backHead(H, h); });
const parted = top((H, h) => { hairCap(H, h, 27); backHead(H, h); H.L(h[0], [[52, 14], [49, 24]], 2); H.B(h[1], [[26, 30], [30, 18], [50, 15], [44, 24], [34, 25]]); H.L(h[2], [[30, 23], [42, 18]], 2); });
const swept = top((H, h) => { H.B(h[1], [[25, 34], [25, 19], [34, 10], [50, 9], [62, 15], [68, 26], [68, 40], [62, 37], [59, 25], [46, 21], [33, 22], [28, 30]]); H.L(h[2], [[30, 20], [44, 13], [60, 17]], 2); H.L(h[0], [[33, 17], [48, 12], [64, 24]]); backHead(H, h); });
const messy = top((H, h) => { hairCap(H, h, 29); backHead(H, h); H.B(h[1], [[28, 20], [27, 12], [36, 14], [40, 8], [47, 13], [56, 9], [58, 16], [67, 17], [62, 24]]); H.L(h[1], [[38, 21], [33, 30]], 3, 1); H.L(h[1], [[48, 21], [43, 27]], 3, 1); });
const crop = top((H, h) => { H.B(h[1], [[27, 31], [27, 22], [36, 15], [50, 14], [62, 20], [66, 30], [66, 39], [62, 36], [59, 26], [46, 23], [34, 24]]); for (let x = 31; x < 62; x += 4) { H.D(h[2], x, 19); H.D(h[0], x + 2, 21); } });
const curls = top((H, h) => { hairCap(H, h, 26); backHead(H, h); for (const [x, y, r] of [[28, 22, 5], [34, 15, 6], [43, 12, 6], [53, 13, 6], [61, 18, 6], [66, 27, 5], [67, 36, 4]]) { H.O(h[1], x, y, r); H.O(h[2], x + 1, y - 2, r / 2.4); } });
// balding: thin on top, hair round the sides
const fringeh = (H, h) => {
  H.B(h[1], [[58, 24], [65, 26], [69, 33], [69, 44], [66, 47], [65, 39], [61, 36], [58, 30]]);
  H.onFace(h[1], [[0, 26], [30, 28], [27, 34], [29, 40], [25, 43], [0, 44]]); H.L(h[2], [[63, 29], [67, 37]]);
};
const bald = top((H, h) => { fringeh(H, h); H.L('#fff0d0', [[47, 16], [55, 18]], 2, 1); }, null, true);
const thin = top((H, h) => { fringeh(H, h); H.B(h[1], [[27, 29], [30, 18], [40, 11], [54, 10], [63, 16], [67, 27], [60, 22], [50, 15], [39, 17], [32, 24]]); H.L(h[2], [[35, 15], [46, 12], [57, 14]]); }, null, true);
// women's styles
const locks = (len, wide = 0) => (H, h) => {
  H.B(h[0], [[24 - wide, 30], [30, 14], [46, 9], [62, 14], [71 + wide, 30], [74 + wide, len], [62, len + 4], [56, 50], [34, 44], [26, 52], [20 - wide, len - 4]]);
  H.L(h[1], [[68 + wide, 32], [70 + wide, len - 2]], 3, 1); H.L(h[1], [[24 - wide, 34], [23 - wide, len - 8]], 2, 1);
};
const front = (H, h) => { hairCap(H, h, 27); H.B(h[1], [[58, 24], [66, 24], [69, 40], [65, 47], [62, 34]]); H.B(h[1], [[26, 34], [28, 22], [42, 18], [34, 25], [30, 30]]); };
const long = top(front, locks(68));
const bob = top((H, h) => { front(H, h); H.B(h[1], [[30, 20], [44, 17], [58, 23], [52, 27], [42, 23], [30, 30]]); }, locks(54, 1));
const waves = top((H, h) => { front(H, h); for (const [x, y] of [[32, 17], [43, 13], [55, 14], [65, 22], [69, 34]]) { H.O(h[1], x, y, 6, 5); H.L(h[2], [[x - 3, y - 1], [x, y - 3], [x + 3, y - 1]]); } }, locks(56, 2));
const bun = top((H, h) => { H.O(h[1], 63, 14, 9, 8); H.O(h[2], 65, 11, 4, 2); front(H, h); });
const rolls = top((H, h) => { front(H, h); H.O(h[1], 34, 15, 9, 6); H.O(h[1], 54, 13, 11, 7); H.L(h[2], [[29, 14], [34, 11], [40, 14]], 2); H.L(h[2], [[47, 12], [55, 8], [63, 12]], 2); H.O(h[0], 35, 17, 3, 2); H.O(h[0], 55, 16, 4, 2); }, locks(55));
const braids = top((H, h) => { front(H, h); H.L(h[0], [[47, 14], [44, 23]], 2); for (let y = 46; y < 76; y += 6) { H.O(h[1], 68, y, 4.6, 3.8); H.O(h[2], 69, y - 1, 2, 1.4); } H.L(RED, [[65, 77], [72, 77]], 3); }, (H, h) => { for (let y = 46; y < 70; y += 6) H.O(h[0], 24, y, 3.6, 3.4); H.L(RED, [[21, 70], [27, 70]], 3); });
const pony = top((H, h) => { front(H, h); H.L(RED, [[62, 20], [68, 26]], 3); }, (H, h) => { H.B(h[1], [[60, 18], [76, 22], [80, 40], [75, 58], [70, 44], [62, 34]]); H.L(h[2], [[72, 27], [76, 46]], 2); });
const tight = top((H, h) => { hairCap(H, h, 26); backHead(H, h); for (let x = 28; x < 64; x += 4) for (let y = 16; y < 23; y += 4) H.D(h[2], x + (y % 8) / 2, y); });
const puff = top((H, h) => { for (const [x, y, r] of [[28, 26, 8], [33, 16, 10], [45, 12, 11], [58, 15, 11], [67, 26, 9], [69, 38, 6]]) H.O(h[1], x, y, r); for (const [x, y] of [[34, 11], [46, 7], [59, 10], [68, 22], [27, 22], [52, 14], [40, 16]]) H.O(h[2], x, y, 2); });

// ---------------------------------------------------------------- headwear
// fit makes a hat wide enough for the whole head, pulls it down and cuts the hair above the brim
const hat = (draw, hairUnder = true) => top((H0, h) => { if (hairUnder) { const H = H0; H.B(h[1], [[58, 23], [66, 25], [69, 35], [68, 48], [64, 51], [65, 41], [61, 36], [58, 38], [56, 28]]); H.onFace(h[1], [[0, 26], [31, 27], [28, 33], [28, 36], [0, 36]]); } const H = H0.fit(); H.cut(23); draw(H, h); });
const flatcap = c => { const t = R(c); return hat(H => {
  H.B(t[1], [[21, 26], [24, 14], [38, 9], [56, 10], [70, 17], [70, 28], [54, 24], [36, 23]]); H.B(t[2], [[40, 11], [56, 12], [66, 17], [50, 17]]);
  H.L(t[0], [[30, 22], [46, 19], [68, 26]], 2); H.B(t[0], [[12, 27], [22, 21], [40, 20], [46, 24], [30, 25], [16, 30]]);
}); };
const peaked = (c, band, badge = GOLD) => { const t = R(c); return hat(H => {
  H.B(t[1], [[20, 17], [29, 7], [52, 5], [71, 13], [67, 22], [46, 18], [28, 22]]); H.L(t[2], [[30, 10], [50, 8], [66, 13]], 2);
  H.P(band, [[25, 19], [44, 16], [67, 21], [67, 27], [45, 23], [26, 27]]); H.B('#1c1424', [[17, 30], [26, 24], [44, 22], [50, 25], [36, 28], [22, 33]]); H.O(badge, 40, 20, 3);
}); };
const sidecap = (c, badge = GOLD) => { const t = R(c); return hat(H => {
  H.B(t[1], [[23, 27], [25, 15], [36, 9], [52, 11], [68, 14], [69, 26], [46, 23]]); H.L(t[0], [[28, 16], [46, 13], [66, 17]], 3); H.L(t[2], [[25, 23], [44, 20], [68, 23]], 2); H.O(badge, 36, 19, 2.6);
}); };
const brimmed = (c, band) => { const t = R(c); return hat(H => {
  H.B(t[1], [[26, 26], [27, 10], [35, 6], [45, 10], [55, 6], [63, 10], [65, 26]]); H.L(t[0], [[45, 10], [46, 17]], 2); H.L(t[2], [[53, 9], [60, 10]], 2);
  H.P(band, [[26, 18], [65, 17], [65, 24], [26, 25]]); H.B(t[0], [[12, 27], [18, 22], [30, 26], [46, 24], [62, 25], [74, 21], [80, 26], [66, 30], [46, 28], [26, 31]]);
}); };
const womanhat = (c, band) => { const t = R(c); return top((H0, h) => { front(H0, h); const H = H0.fit(); H.cut(23); H.B(t[1], [[27, 25], [29, 12], [44, 7], [60, 11], [65, 25]]); H.B(t[2], [[46, 9], [56, 11], [61, 17], [52, 15]]); H.L(band, [[28, 21], [45, 19], [64, 21]], 4); H.B(t[0], [[12, 28], [24, 23], [46, 22], [68, 23], [80, 28], [66, 29], [46, 26], [26, 30]]); H.O(band, 62, 19, 3.6); }, locks(52)); };
const beret = (c, badge) => { const t = R(c); return hat(H => {
  H.B(t[1], [[22, 27], [18, 17], [30, 9], [50, 7], [68, 11], [76, 19], [68, 26], [46, 22]]); H.B(t[2], [[36, 10], [52, 9], [66, 14], [50, 14]]); H.L(t[0], [[22, 26], [44, 21], [68, 26]], 3); H.L(t[0], [[48, 8], [50, 4]], 2); if (badge) H.O(badge, 34, 20, 2.8);
}); };
const tin = c => { const t = R(c); return hat(H => {
  H.B(t[1], [[24, 26], [27, 14], [36, 8], [56, 8], [65, 14], [68, 26]]); H.B(t[2], [[42, 10], [55, 10], [62, 16], [50, 15]]);
  H.B(t[0], [[8, 28], [22, 22], [46, 21], [70, 21], [84, 27], [70, 30], [46, 27], [22, 31]]); H.L(t[2], [[14, 26], [30, 22], [54, 22], [76, 25]], 2);
}); };
// round steel helmet (American or Soviet), covering to the ears
const steel = (c, star) => { const t = R(c); return hat(H => {
  H.B(t[1], [[21, 29], [22, 16], [33, 7], [53, 6], [67, 14], [71, 30], [58, 26], [44, 23], [30, 25]]); H.B(t[2], [[38, 9], [53, 9], [63, 16], [50, 15]]);
  H.L(t[0], [[21, 29], [32, 23], [46, 22], [60, 25], [71, 30]], 2); if (star) { H.O(RED, 40, 16, 3.4); H.D(GOLD, 39, 15, 2, 2); }
}); };
const chin = col => H => H.L(col, [[61, 28], [59, 47], [48, 63], [40, 65]], 2);
const hardhat = c => { const t = R(c); return hat(H => {
  H.B(t[1], [[23, 26], [26, 12], [38, 6], [54, 6], [66, 13], [69, 26]]); H.B(t[2], [[44, 8], [55, 9], [63, 16], [53, 15]]); H.L(t[0], [[45, 6], [44, 23]], 4); H.L(t[0], [[17, 27], [30, 23], [46, 22], [64, 24], [75, 28]], 4);
}); };
const ushanka = (c, star) => { const t = R(c); return hat(H => {
  H.B(t[1], [[22, 24], [23, 11], [33, 4], [54, 3], [67, 9], [70, 23], [46, 20]]); H.B(t[2], [[36, 6], [53, 6], [63, 12], [46, 11]]);
  H.B(t[0], [[18, 28], [19, 17], [44, 15], [71, 18], [73, 28], [46, 24]]);
  for (let x = 23; x < 70; x += 6) H.L(t[2], [[x, 24], [x + 2, 19]]);
  H.L(t[0], [[28, 13], [45, 5], [62, 12]]); H.L('#22141c', [[45, 5], [42, 1]]); H.L('#22141c', [[45, 5], [49, 2]]);
  if (star) { H.O(RED, 40, 20, 3.6); H.D(GOLD, 39, 19, 2, 2); }
}); };
const maocap = (c, star) => { const t = R(c); return hat(H => {
  H.B(t[1], [[24, 24], [24, 12], [36, 7], [56, 7], [68, 13], [68, 25], [46, 21]]); H.B(t[2], [[40, 9], [56, 9], [64, 15], [50, 14]]); H.L(t[0], [[24, 22], [44, 19], [68, 24]], 4); H.B(t[0], [[15, 28], [26, 22], [44, 21], [48, 26], [32, 27], [19, 31]]); if (star) { H.O(RED, 40, 15, 3.6); H.D(GOLD, 39, 14, 2, 2); }
}); };
const sailorcap = (c, ribbon) => { const t = R(c); return hat(H => {
  H.B(t[1], [[17, 17], [30, 8], [54, 6], [73, 14], [66, 23], [46, 20], [26, 23]]); H.L(t[2], [[24, 14], [48, 9], [68, 14]], 2); H.P(ribbon, [[25, 19], [45, 17], [67, 21], [67, 27], [45, 23], [26, 26]]); H.L(GOLD, [[32, 22], [44, 21]]);
}); };
const nursecap = (cross = RED) => top((H, h) => { front(H, h); H.B('#fffaf0', [[25, 27], [28, 10], [44, 5], [60, 9], [66, 26], [52, 20], [38, 20]]); H.B('#d8d4e4', [[54, 10], [61, 12], [66, 25], [58, 20]]); H.L(cross, [[40, 13], [48, 13]], 3); H.L(cross, [[44, 9], [44, 17]], 3); }, locks(52));
const pith = c => { const t = R(c); return hat(H => {
  H.B(t[1], [[22, 25], [26, 11], [38, 5], [54, 5], [66, 12], [70, 25]]); H.B(t[2], [[40, 7], [54, 8], [63, 15], [50, 13]]); H.L(t[0], [[24, 20], [46, 17], [68, 20]], 3); H.B(t[0], [[11, 30], [22, 22], [46, 21], [70, 22], [82, 29], [68, 29], [46, 26], [24, 30]]); H.O(RED, 40, 14, 3.6); H.D(GOLD, 39, 13, 2, 2);
}); };
const straw = (c = '#d8b060') => { const t = R(c); return hat(H => {
  H.B(t[1], [[26, 25], [30, 10], [44, 7], [58, 10], [64, 25]]); H.L(t[0], [[28, 20], [45, 18], [63, 20]], 4); H.B(t[1], [[7, 28], [22, 21], [46, 20], [70, 21], [85, 27], [70, 30], [46, 26], [22, 31]]); H.L(t[2], [[14, 27], [30, 23], [60, 23], [78, 27]], 2); for (let x = 32; x < 62; x += 5) H.L(t[2], [[x, 11], [x + 2, 16]]);
}); };
const kasa = (c = '#d8b460') => { const t = R(c); return hat(H => {
  H.P(t[1], [[5, 29], [42, 2], [50, 2], [86, 28], [46, 24]]); H.P(t[2], [[46, 3], [50, 3], [80, 25], [62, 23]]); for (const x of [16, 30, 62, 74]) H.L(t[0], [[46, 4], [x, 25]]); H.L(t[0], [[6, 29], [46, 24], [85, 28]], 2);
}); };
const flyer = c => { const t = R(c); return top(H0 => { const H = H0.fit(1.1, 2); H.cut(24);
  H.B(t[1], [[22, 31], [23, 16], [36, 7], [54, 7], [68, 17], [72, 38], [70, 54], [63, 56], [64, 40], [60, 27], [44, 23], [30, 26], [26, 34]]); H.L(t[2], [[36, 10], [54, 10], [64, 18]], 2); H.L(t[0], [[45, 8], [44, 23]]);
  for (const x of [34, 53]) { H.O('#c8b890', x, 18, 8, 5.4); H.O('#5a90b0', x, 18, 5.4, 3.6); H.D('#e8f8ff', x - 2, 16, 3, 2); } H.L(t[0], [[42, 18], [45, 18]], 3); H.L(t[0], [[61, 48], [52, 62], [42, 66]], 2);
}); };
// cloth headscarf: falls behind the shoulders, covers crown and ear
const scarf = (c, fringeHair = true) => { const t = R(c); return top((H, h) => {
  if (fringeHair) H.B(h[1], [[28, 34], [30, 21], [46, 18], [62, 24], [62, 34], [56, 27], [44, 24], [34, 27]]);
  H.B(t[1], [[23, 37], [22, 20], [33, 10], [50, 8], [64, 14], [72, 30], [72, 52], [62, 68], [52, 72], [62, 52], [62, 34], [56, 24], [44, 20], [32, 22], [27, 32]]);
  H.B(t[2], [[34, 12], [50, 10], [62, 16], [50, 16]]); H.L(t[0], [[28, 29], [34, 21], [46, 19], [58, 24], [63, 36], [62, 52]], 2); H.L(t[0], [[67, 28], [68, 50], [58, 68]]);
}, H => H.B(t[0], [[20, 34], [28, 12], [48, 6], [68, 14], [76, 34], [78, 66], [66, 74], [30, 68], [18, 60]])); };
const veil = c => scarf(c, false);
// tall tied head wrap
const wrap = (c, stripe = GOLD) => { const t = R(c); return hat(H => {
  H.B(t[1], [[22, 30], [18, 17], [26, 6], [44, 1], [62, 4], [74, 14], [70, 29], [56, 25], [44, 23], [30, 26]]); H.B(t[2], [[42, 4], [60, 6], [69, 14], [56, 12]]); H.L(t[0], [[22, 22], [40, 10], [68, 18]], 2); H.L(t[0], [[30, 9], [52, 16], [70, 25]], 2); H.L(stripe, [[23, 27], [36, 22], [50, 22], [68, 27]], 2); H.B(t[1], [[50, 4], [58, -2], [66, 2], [60, 8]]);
}, false); };
const turban = (c, tail) => { const t = R(c); return hat((H) => {
  H.B(t[0], [[21, 30], [19, 17], [29, 7], [46, 3], [63, 7], [72, 18], [69, 31], [58, 26], [44, 24], [30, 26]]); H.B(t[1], [[29, 10], [46, 4], [62, 8], [70, 18], [66, 27], [58, 21], [46, 14]]); H.B(t[2], [[48, 6], [60, 8], [67, 15], [58, 12]]); H.L(t[0], [[22, 24], [34, 13], [48, 12], [62, 21], [68, 28]]); H.L(t[0], [[27, 11], [40, 8], [54, 11], [69, 21]]);
  if (tail) { H.B(t[0], [[66, 22], [73, 30], [73, 48], [71, 66], [65, 68], [68, 48], [66, 34]]); H.L(t[1], [[70, 30], [70, 50], [68, 64]], 2); }
}); };
const crown = (c, shape) => { const t = R(c); return top((H, h) => { hairCap(H, h, 25); backHead(H, h); H.B(t[1], shape); H.L(t[0], [[28, 23], [44, 19], [64, 23]], 3); H.L(t[2], [[34, 13], [46, 10], [56, 12]], 2); }); };
const kufi = c => crown(c, [[27, 24], [28, 13], [38, 8], [54, 8], [63, 13], [65, 24], [46, 20]]);
const karakul = c => { const t = R(c); return top((H, h) => { backHead(H, h); H.cut(24); H.B(t[1], [[25, 27], [26, 8], [36, 4], [56, 3], [67, 10], [67, 28], [46, 23]]); for (let x = 29; x < 65; x += 5) for (let y = 8; y < 22; y += 5) H.O(t[2], x + (y % 10 ? 2 : 0), y, 1.6); H.L(t[0], [[26, 26], [46, 22], [66, 27]], 2); }); };
const gandhicap = c => top((H, h) => { backHead(H, h); H.B(h[1], [[26, 26], [31, 27], [29, 38], [26, 34]]); H.B(c, [[24, 26], [28, 14], [38, 12], [52, 7], [64, 11], [67, 27], [46, 21]]); H.L(mix(c, '#5a4a6c', 0.35), [[28, 17], [44, 16], [60, 10]], 2); H.L(mix(c, '#5a4a6c', 0.45), [[25, 25], [45, 20], [66, 26]], 2); });
const bandana = c => { const t = R(c); return top((H, h) => { hairCap(H, h, 27); backHead(H, h); H.L(t[1], [[24, 26], [34, 21], [48, 20], [66, 27]], 6); H.L(t[2], [[34, 19], [50, 19]], 2); H.B(t[0], [[64, 25], [74, 27], [70, 32], [76, 37], [66, 33]]); }); };

// ---------------------------------------------------------------- face marks and things worn on the face
const mark = (...fs) => (H, h) => { for (const f of fs) f(H, h); };
const freckles = H => { for (const [x, y] of [[52, 49], [55, 47], [57, 50], [31, 48], [33, 50], [46, 47]]) H.D('#aa5e48', x, y); };
const lines = H => { for (const p of [[[47, 49], [52, 54], [52, 60]], [[59, 39], [63, 37]], [[36, 24], [50, 23]]]) H.L('#8c4448', p); };
const bags = H => { H.L('#8c4448', [[47, 46], [52, 47], [57, 45]]); H.L('#8c4448', [[30, 46], [35, 46]]); };
const mole = H => H.D('#4a2030', 52, 55, 2, 2);
const scar = H => { H.L('#8c4448', [[55, 44], [59, 55]]); H.D('#ffd8c0', 57, 49, 1, 2); };
const soot = H => { H.L('#4a3844', [[52, 50], [58, 47]], 3, 1); H.L('#4a3844', [[31, 49], [34, 51]], 2); };
const bushy = col => (H) => { H.L(col, [[46, 33], [53, 31], [61, 33]], 4, 2); H.L(col, [[29, 33], [34, 31], [39, 33]], 3, 2); };
const shades = col => H => { for (const [x, r] of [[52, 7.5], [33, 5.5]]) H.B('rgba(40,48,80,0.42)', [[x - r, 37], [x + r, 37], [x + r - 1, 45], [x, 48], [x - r + 1, 45]]); for (const [x, r] of [[52, 7.5], [33, 5.5]]) H.L(col, [[x - r, 37], [x + r, 37], [x + r - 1, 46], [x, 48], [x - r + 1, 46], [x - r, 37]]); H.L(col, [[39, 37], [45, 37]], 2); H.L(col, [[59, 38], [65, 40]]); };
const pincenez = col => H => { for (const [x, r] of [[52, 6], [34, 4.5]]) { const p = []; for (let i = 0; i <= 14; i++) p.push([x + Math.cos(i / 14 * 6.283) * r, 41 + Math.sin(i / 14 * 6.283) * (r - 1.4)]); for (let i = 0; i < 14; i++) H.L(col, [p[i], p[i + 1]]); } H.L(col, [[39, 40], [46, 39]]); H.L(col, [[57, 44], [66, 62], [70, 74]]); };
const headset = H => { H.L('#22202e', [[30, 14], [50, 8], [66, 18], [68, 36]], 3); H.O('#22202e', 65, 43, 6, 8); H.O('#6c6880', 66, 42, 3, 5); H.L('#22202e', [[63, 50], [54, 63], [47, 63]], 2); H.O('#22202e', 46, 63, 3, 2); };
const lipEnd = H => H.L('#6c2c34', [[35, 54], [39, 56], [36, 58]], 2);   // the lips closed round it
const pipe = (col = '#5c3428', corn) => (B, H) => { const c = corn ? '#d8a848' : col; H.L('#22141c', [[38, 56], [30, 61], [25, 62]], 3); H.P(R(c)[1], [[19, 56], [28, 56], [27, 66], [21, 66]]); H.L(R(c)[0], [[19, 56], [28, 56]], 2); H.L(R(c)[2], [[22, 58], [22, 64]]); H.D('#ff8a3a', 23, 55, 2, 1); lipEnd(H); };
const cigar = (B, H) => { H.L('#6c3c20', [[38, 56], [21, 60]], 5, 4); H.L('#a86c3c', [[36, 55], [23, 58]], 1); H.L(GOLD, [[31, 55], [32, 60]], 2); H.O('#d8d0cc', 20, 60, 2.6); H.D('#ff8a3a', 19, 60, 2, 2); lipEnd(H); };
const holder = (B, H) => { H.L('#22141c', [[38, 56], [25, 52]], 2); H.L('#fffaf0', [[25, 52], [15, 49]], 3); H.D('#ff8a3a', 13, 47, 3, 3); lipEnd(H); };

// ---------------------------------------------------------------- things held
const fist = (B, x, y) => { B.O('#8c4a38', x, y, 5.5, 5); B.O('#dc9874', x, y - 1, 4.4, 3.6); B.L('#8c4a38', [[x - 4, y], [x + 1, y]]); };
const paper = B => { B.P(PAPER[1], [[55, 70], [83, 66], [86, 88], [58, 92]]); B.L('#2a1224', [[59, 73], [79, 70]], 3); for (const d of [78, 82, 86]) B.L('#6c5c70', [[60, d], [80, d - 3]]); };
const book = c => B => { const t = R(c); B.P(t[0], [[59, 71], [83, 67], [86, 88], [62, 92]]); B.P(t[1], [[62, 73], [81, 70], [83, 86], [64, 89]]); B.L(PAPER[1], [[84, 69], [87, 86]], 2); B.L(GOLD, [[67, 77], [78, 75]], 2); B.L(GOLD, [[68, 82], [77, 81]]); };
const scroll = B => { B.L(PAPER[0], [[60, 90], [82, 70]], 10); B.L(PAPER[1], [[62, 87], [80, 70]], 6); B.O(PAPER[0], 82, 70, 5); B.O(PAPER[1], 82, 70, 2.4); B.L(RED, [[68, 77], [74, 85]], 3); };
const mapsheet = B => { B.P(PAPER[1], [[52, 72], [85, 66], [86, 87], [55, 92]]); B.L('#6c9cd0', [[58, 74], [66, 82], [63, 90]], 2); B.B('#c8a860', [[68, 72], [80, 70], [82, 80], [72, 83]]); B.L(RED, [[62, 86], [70, 76], [80, 84]]); B.O(RED, 75, 75, 2); };
const wrench = B => { B.L(STEEL[0], [[66, 92], [77, 68]], 6); B.L(STEEL[1], [[67, 89], [77, 69]], 3); B.O(STEEL[0], 79, 64, 7); B.O(STEEL[1], 79, 64, 4.6); B.P(INK_, [[79, 63], [81, 54], [87, 60]]); fist(B, 71, 81); };
const hammer = B => { B.L(WOOD[0], [[68, 92], [77, 62]], 5); B.L(WOOD[2], [[69, 88], [76, 64]]); B.P(STEEL[0], [[66, 56], [88, 62], [85, 71], [64, 65]]); B.L(STEEL[2], [[68, 59], [85, 64]], 2); fist(B, 72, 80); };
const staff = B => { B.L(WOOD[0], [[76, 92], [80, 40]], 5); B.L(WOOD[2], [[76, 90], [79, 44]]); fist(B, 78, 74); };
const rifle = B => { B.L(WOOD[0], [[69, 92], [79, 64]], 8); B.L(WOOD[1], [[70, 90], [78, 68]], 3); B.L(STEEL[0], [[78, 68], [84, 44]], 4); B.L(STEEL[2], [[82, 54], [85, 40]], 1); fist(B, 73, 82); };
const sword = B => { B.L(STEEL[2], [[78, 72], [84, 44]], 4, 1); B.L(GOLD, [[70, 70], [86, 75]], 3); B.L('#4a2030', [[78, 73], [74, 90]], 5); fist(B, 76, 82); };
const basket = fruit => B => { const t = R('#b0783a'); for (const [x, y] of [[62, 74], [70, 71], [78, 74], [70, 77]]) { B.O(R(fruit)[0], x, y, 5.6); B.O(fruit, x, y - 1, 4.4); } B.P(t[1], [[54, 78], [86, 76], [82, 92], [60, 92]]); B.L(t[2], [[54, 78], [86, 76]], 3); for (const d of [83, 88]) B.L(t[0], [[57, d], [84, d - 2]]); };
const sack = c => B => { const t = R(c); B.B(t[1], [[56, 92], [56, 76], [65, 68], [76, 68], [86, 77], [86, 92]]); B.B(t[0], [[64, 68], [61, 60], [70, 64], [79, 60], [76, 68]]); B.L(WOOD[0], [[63, 68], [77, 68]], 3); B.L(t[2], [[79, 77], [81, 88]], 3); };
const jar = c => B => { const t = R(c); B.B(t[0], [[60, 92], [57, 80], [64, 71], [66, 64], [76, 64], [78, 71], [85, 80], [82, 92]]); B.B(t[1], [[63, 90], [61, 80], [68, 73], [76, 73], [81, 82], [78, 90]]); B.L(t[2], [[65, 79], [66, 86]], 3); B.L(t[2], [[65, 65], [77, 65]], 3); };
const pot = c => B => { const t = R(c); B.B(t[1], [[58, 76], [82, 75], [79, 92], [62, 92]]); B.L(t[2], [[57, 76], [83, 75]], 4); B.L(t[0], [[81, 79], [87, 82], [80, 88]], 3); B.L(t[2], [[64, 80], [65, 88]], 2); B.L('#e4e0f0', [[65, 70], [68, 64], [65, 59]]); B.L('#e4e0f0', [[74, 70], [77, 65], [75, 61]]); };
const tray = fill => B => { B.P(WOOD[0], [[48, 82], [87, 78], [87, 85], [50, 90]]); B.L(WOOD[2], [[49, 82], [86, 78]], 2); fill(B); };
const loaves = B => { for (const [x, y] of [[59, 78], [73, 76]]) { B.O('#8a4a20', x, y, 8, 5); B.O('#d89048', x, y - 1, 6.6, 3.6); B.L('#f8d088', [[x - 3, y - 2], [x, y - 3]]); } };
const cups = B => { for (const x of [58, 70, 80]) { B.P(CREAM, [[x - 4, 71], [x + 4, 71], [x + 3, 80], [x - 3, 80]]); B.L('#8a5434', [[x - 3, 72], [x + 3, 72]], 2); } };
const milk = B => { B.P('#e8f0fc', [[64, 70], [76, 70], [78, 92], [62, 92]]); B.P('#e8f0fc', [[67, 62], [73, 62], [74, 71], [66, 71]]); B.L(STEEL[1], [[66, 62], [74, 62]], 3); B.L('#8ab0d8', [[66, 76], [66, 88]], 2); };
const flag = c => B => { B.L(WOOD[0], [[78, 92], [78, 46]], 3); B.B(c, [[78, 47], [86, 49], [87, 62], [78, 63]]); B.B(R(c)[2], [[60, 50], [70, 45], [78, 47], [78, 63], [68, 61], [60, 65]]); fist(B, 78, 80); };
const placard = c => B => { B.L(WOOD[0], [[76, 92], [78, 66]], 4); B.P(CREAM, [[58, 52], [87, 56], [86, 72], [57, 69]]); B.L(c, [[62, 58], [82, 61]], 3); B.L(c, [[62, 64], [76, 66]], 2); fist(B, 76, 81); };
const phone = B => { B.P('#22202e', [[60, 74], [84, 72], [86, 92], [58, 92]]); B.O('#6c6880', 66, 82, 4); B.O('#6c6880', 66, 82, 1.6); B.P(STEEL[1], [[73, 77], [82, 76], [82, 86], [74, 87]]); for (const y of [79, 82, 85]) B.L(STEEL[0], [[74, y], [81, y - 1]]); B.L(STEEL[0], [[78, 73], [86, 52]]); };
const steth = B => { B.L('#2a2440', [[34, 66], [32, 78], [38, 86], [44, 84]], 2); B.L('#2a2440', [[58, 66], [61, 78], [55, 85], [44, 84]], 2); B.O(STEEL[2], 56, 87, 4); B.O(STEEL[0], 56, 87, 2); };
const camera = B => { B.P('#22202e', [[58, 74], [84, 71], [85, 89], [60, 91]]); B.O(STEEL[1], 71, 82, 7); B.O('#3a5a8a', 71, 82, 4); B.D('#e8f8ff', 69, 80, 2, 2); B.P(STEEL[2], [[62, 70], [70, 69], [70, 74], [62, 75]]); };
const lamp = B => { B.O('#4a4660', 74, 78, 11); B.O('#fff0a0', 73, 77, 8); B.O('#fffaf0', 71, 75, 3.5); B.L(STEEL[0], [[74, 89], [74, 92]], 5); };
const flower = c => B => { B.L('#3a7a3a', [[30, 90], [28, 78]], 2); for (const [x, y] of [[24, 76], [31, 74], [30, 81], [24, 82]]) B.O(c, x, y, 3.6); B.O(GOLD, 27, 78, 2.8); };
const shoe = B => { B.B('#5a3020', [[56, 80], [66, 72], [72, 78], [86, 80], [87, 90], [57, 90]]); B.L('#22141c', [[57, 90], [87, 90]], 3); B.L('#a86c4c', [[62, 78], [68, 77]], 2); B.L(CREAM, [[67, 76], [72, 80]]); };
const ballotbox = B => { B.P(WOOD[0], [[55, 74], [86, 72], [86, 92], [57, 92]]); B.P(WOOD[1], [[58, 78], [83, 76], [83, 92], [60, 92]]); B.L('#22141c', [[64, 74], [77, 73]], 3); B.P(PAPER[1], [[67, 62], [76, 63], [75, 73], [66, 73]]); };
const candle = B => { B.P(CREAM, [[68, 66], [75, 66], [75, 86], [68, 86]]); B.O('#ff9a3a', 71, 60, 4, 6); B.O('#fff0a0', 71, 62, 2, 3); B.L(GOLD, [[60, 87], [83, 87]], 4); fist(B, 71, 83); };
const record = B => { B.O('#14101a', 72, 80, 14); B.O('#3a3448', 72, 80, 10); B.O('#14101a', 72, 80, 8); B.O(RED, 72, 80, 4.6); B.D(CREAM, 71, 79, 2, 2); B.L('#8c88a4', [[62, 72], [66, 69]], 2); };
const brush = B => { B.L(WOOD[1], [[66, 92], [78, 66]], 4); B.L(STEEL[1], [[77, 68], [80, 63]], 5); B.L(RED, [[80, 63], [83, 55]], 7, 2); fist(B, 70, 82); };
const wheat = B => { for (const [x, y] of [[68, 56], [76, 52], [83, 60]]) { B.L('#a87c38', [[72, 92], [x, y]], 2); for (const d of [0, 5, 10]) { B.O('#e8c050', x - 2.6, y + d, 2.6, 3); B.O('#f8dc88', x + 2.6, y + d, 2.6, 3); } } fist(B, 72, 82); };
const branch = c => B => { B.L(WOOD[0], [[70, 92], [78, 62]], 3); for (const [x, y] of [[72, 64], [82, 60], [76, 54], [84, 70], [70, 72]]) B.O(c, x, y, 6, 4); fist(B, 72, 84); };
const carpet = B => { B.L('#8a1e2a', [[52, 92], [85, 66]], 15); for (const d of [0, 1, 2, 3]) B.L(GOLD, [[55 + d * 8, 84 - d * 6], [61 + d * 8, 92 - d * 6]], 2); B.O('#8a1e2a', 85, 66, 7.4); B.O('#2a5a7a', 85, 66, 4); B.O(GOLD, 85, 66, 1.8); };
const ladder = B => { B.L(WOOD[1], [[62, 92], [74, 56]], 3); B.L(WOOD[1], [[76, 92], [87, 58]], 3); for (const d of [0, 1, 2, 3]) B.L(WOOD[2], [[64 + d * 3, 86 - d * 8], [78 + d * 3, 87 - d * 8]], 2); };
const mask = B => { B.B('#3a3a48', [[56, 70], [70, 62], [85, 70], [82, 92], [60, 92]]); B.P('#14101a', [[62, 74], [80, 74], [79, 80], [63, 80]]); B.L('#6a8ac0', [[65, 76], [73, 76]], 2); B.L('#8c88a4', [[60, 71], [70, 65], [81, 71]], 2); };
const INK_ = '#2a1224';

const wispy = (H, h) => { H.B(h[1], [[37, 62], [44, 63], [51, 61], [49, 68], [45, 78], [42, 72]]); H.L(h[2], [[42, 65], [44, 73]]); };
// a white coat open over a shirt
const lab_ = () => B => { suit('#e8ecf4', null, '#b8c8e0')(B); B.L('#8c88a4', [[20, 82], [31, 82]], 2); };

// name -> face: skin, jaw, nose, hair, body, headwear or hairstyle, thing held, extras
const P = (skin, jaw, nose, hair, body, t, item, o = {}) => {
  const { face, ...rest } = o;
  return { skin, jaw, nose, hair, body, hat: face ? mark(t.hat, face) : t.hat, back: t.back, bald: t.bald, item, ...rest };
};
// shorthand extras
const F = { female: true }, OLD = { old: true };

// ---------------------------------------------------------------- the cast
const CAST = {
  // Germany and Western Europe, 1945-55
  'Rebuilding Officer': P('light', 'square', 'straight', BROWN, both(uniform('#6a6a48', '#5a5a3a'), strap('#6c4420')), peaked('#6a6a48', '#8a4a3a'), scroll, { moustache: true, thick: true }),
  'Refugee': P('light', 'gaunt', 'long', SALT, both(wrapr('#6a5a4a', '#a89880')), scarf('#8a7a68'), sack('#7a6a5a'), { female: true, face: bags }),
  'Hungry Mother': P('light', 'narrow', 'small', DARK, both(dress('#7a5a5a', '#c8b8a8'), sashb('#5a4a3a')), scarf('#a8907a'), jar('#c8c0c8'), { female: true, face: H => { H.L('#8c4448', [[50, 50], [56, 55]]); H.L('#8c4448', [[30, 45], [36, 46]]); } }),
  'Rail Worker': P('tan', 'wide', 'broad', BLACK, overall('#3a4458', '#7a6a5a'), flatcap('#2a2a3a'), hammer, { moustache: 'big', stubble: true, face: soot }),
  'Dutch Sailor': P('rosy', 'long', 'hooked', FAIR, sailorTop('#2a3a5a', '#3a4c74'), beret('#2a3a5a', '#e87a2a'), staff, { beard: 'jaw', iris: '#2c5080' }),
  'Boy in the Rubble': P('light', 'round', 'small', BROWN, both(jumper('#6a5a48'), B => B.P('#a89068', [[18, 80], [28, 78], [30, 88], [20, 90]])), flatcap('#5a4a3a'), null, { child: true, eyeW: 11, face: mark(soot, freckles) }),
  'Airlift Officer': P('light', 'square', 'long', DARK, collarFur('#6a5038', '#c8b090'), sidecap('#5a6a4a', '#e4e0f0'), mapsheet, { iris: '#2c5080', face: headset }),
  'British Diplomat': P('rosy', 'long', 'long', GREY, suit('#2a2a3a', '#6a2a3a'), brimmed('#2a2a34', '#5a5a6a'), book('#6a2a2a'), { old: true, moustache: true }),
  'Marshall Plan Official': P('light', 'wide', 'straight', BROWN, both(suit('#5a6a5a', '#2a3a7a'), pin('#2a3a7a')), brimmed('#8a7a5a', '#3a2a22'), scroll, { glasses: '#6a4a2a', eyeW: 11 }),
  'Bank Clerk': P('light', 'narrow', 'hooked', BLACK, both(suit('#3a3a44', null), bowtie('#3a5a3a')), parted, tray(B => { for (const y of [66, 71, 76]) { B.P('#a8c890', [[58, y], [80, y - 2], [81, y + 3], [59, y + 5]]); B.O('#5a8a5a', 70, y + 1, 2); } }), { glasses: '#c8a040' }),
  'Mapmaker': P('tan', 'soft', 'straight', AUBURN, shirt('#5a5a48', '#c8c0a0'), bun, mapsheet, { female: true, glasses: '#8a4a2a' }),
  'Berlin Girl': P('light', 'round', 'small', ['#7a5030', '#b0804a', '#d8ac6a', '#f8d898'], dress('#a85a5a'), braids, null, { female: true, child: true, eyeW: 11, iris: '#2c5080' }),
  'Soviet Soldier': P('light', 'wide', 'broad', FAIR, both(uniform('#6a6a4a', '#8a2a2a'), medals), peaked('#6a6a4a', '#b8312a', '#e8383c'), rifle, { stubble: true, thick: true }),
  'Christian Democrat Mayor': P('rosy', 'round', 'broad', GREY, both(suit('#3a3a4a', '#4a2a5a'), B => { B.L(GOLD, [[26, 68], [45, 86], [66, 68]], 4); B.O(GOLD, 45, 87, 6); B.O('#c8262c', 45, 87, 2.6); }), bald, scroll, { moustache: true, old: true }),
  'Clinic Nurse': P('tan', 'soft', 'straight', BLACK, both(dress('#c8d4e4', '#fffaf0'), steth, pin(RED, 62, 82)), nursecap(RED), null, { female: true }),
  'Government Planner': P('light', 'long', 'straight', DARK, suit('#5a6a7a', '#c86a2a'), swept, mapsheet, { glasses: '#22202e' }),
  'Parent of Five': P('rosy', 'wide', 'small', ['#40201a', '#7a4a2a', '#a86c3c', '#d89c60'], apron('#5aa0a0', '#e8a8a0'), waves, pot('#8a9ab8'), { female: true }),
  'Common Market Official': P('light', 'narrow', 'long', BLACK, both(uniform('#2a3a5a', '#1e2a44'), armband('#3a5aa8')), peaked('#2a3a5a', '#1c2038'), book('#8a2a2a'), { moustache: true }),
  'French Veteran': P('tan', 'gaunt', 'hooked', GREY, both(jumper('#5a5a48'), medals), beret('#3a3a3a', GOLD), staff, { moustache: 'big', old: true, face: scar }),
  'Canal Pilot': P('tan', 'square', 'long', BLACK, shirt('#a8946a'), beret('#7a2a3a', GOLD), phone, { stubble: true, face: lines }),
  'Guest Worker': P('tan', 'long', 'hooked', BLACK, overall('#4a6a8a', '#b8a890'), flatcap('#3a3a44'), hammer, { moustache: 'big', thick: true, stubble: true }),
  'Schoolgirl': P('light', 'soft', 'small', ['#6c4828', '#a87c38', '#d8b060', '#f8dc90'], dress('#c8504a'), pony, book('#3a4a7a'), { female: true, child: true, eyeW: 11, face: freckles }),
  'Student Leader': P('light', 'long', 'straight', GINGER, jumper('#5a4a3a'), messy, placard(RED), { beard: 'full', iris: '#3a6a5a' }),
  'Civil Rights Marcher': P('brown', 'square', 'broad', BLACK, suit('#6a6a4a', '#2a2a3a'), crop, placard('#22202e'), { moustache: true, iris: '#2a1810' }),
  'Feminist Writer': P('light', 'narrow', 'straight', AUBURN, both(crew('#8a5aa8', '#f1ece0'), B => B.L(GOLD, [[36, 68], [45, 82], [54, 68]])), bob, book('#5a2a7a'), { female: true, earring: GOLD }),
  'Student Against the War': P('tan', 'soft', 'broad', ['#32201a', '#5a3a22', '#8a6038', '#b88c58'], both(uniform('#7a8a5a', '#5a6a42', '#8a8a70'), B => { B.O('#fffaf0', 30, 80, 6); B.L(INK_, [[30, 74], [30, 86]]); B.L(INK_, [[30, 80], [26, 84]]); B.L(INK_, [[30, 80], [34, 84]]); }), top((H, h) => { long.hat(H, h); H.L('#f4d84a', [[24, 28], [40, 22], [56, 22], [68, 29]], 4); H.O(RED, 58, 24, 2.4); }, long.back), flower('#f1ece0'), { beard: 'goatee', moustache: true }),
  'Bookseller': P('light', 'round', 'long', GREY, both(jumper('#6a3a3a'), bowtie('#c8a040')), thin, book('#2a5a5a'), { glasses: '#8a6a3a', old: true, beard: 'jaw' }),
  'Shopper at the TV Window': P('rosy', 'square', 'small', DARK, suit('#3a5a8a', '#c8303a'), parted, sack('#c8a868'), { eyeW: 11, thick: true }),
  'Green Activist': P('tan', 'long', 'small', FAIR, jumper('#4a8a4a'), long, branch('#4c9a48'), { female: true, face: freckles, iris: '#3a6a3a' }),
  'Beatles Fan': P('tan', 'round', 'straight', BLACK, both(suit('#22202e', '#22202e'), pin(RED)), top((H, h) => { H.B(h[1], [[23, 38], [22, 20], [33, 10], [50, 8], [64, 13], [71, 26], [70, 48], [62, 50], [60, 32], [52, 30], [42, 33], [30, 31], [28, 40]]); H.L(h[2], [[30, 17], [46, 12], [62, 19]], 2); for (const x of [34, 42, 50]) H.L(h[0], [[x, 20], [x - 1, 30]]); }), record, { eyeW: 11 }),
  'Café Owner': P('light', 'wide', 'hooked', BLACK, apron('#f4eee0', '#c8504a'), bald, cups, { moustache: 'big' }),

  // East of the Curtain
  'East Berlin Teacher': P('light', 'long', 'long', DARK, dress('#6a6a6a', '#e8e4dc'), bun, book('#8a2a2a'), { female: true, glasses: '#22202e' }),
  'Old Striker': P('light', 'gaunt', 'broad', GREY, overall('#5a5a62', '#7a7468'), flatcap('#3a3a44'), hammer, { moustache: true, old: true, face: scar }),
  'Hungarian Refugee': P('light', 'square', 'hooked', DARK, both(collarFur('#5a4a3a', '#7a6a58'), sashb('#b8312a')), flatcap('#4a4a3a'), scroll, { stubble: true, face: bags }),
  'Party Member': P('light', 'soft', 'broad', BLACK, both(suit('#3a3a3a', '#b8312a'), pin('#b8312a')), brimmed('#2a2a2a', '#4a4a4a'), book('#a8262c'), { glasses: '#22202e' }),
  'State Planner': P('light', 'wide', 'long', GREY, suit('#5a5a5a', '#6a2a2a'), bald, scroll, { glasses: '#4c3a48', thick: true }),
  'Young Athlete': P('light', 'square', 'small', ['#6c4828', '#a87c38', '#d8b060', '#f8dc90'], both(wear('#c8262c', B => { B.L('#f1ece0', [[34, 65], [45, 74], [57, 65]], 5); B.L('#f1ece0', [[45, 74], [45, 92]], 2); }), B => { B.L('#3a6aa8', [[36, 68], [58, 86]], 3); B.O(GOLD, 59, 88, 5); }), pony, null, { female: true, iris: '#2c5080' }),
  'Border Guard': P('light', 'long', 'straight', FAIR, uniform('#5a6052', '#3a4034', '#c8c4d0'), steel('#4a5044'), rifle, { lidded: true, iris: '#4a6078', face: chin('#2a2c1a') }),
  'West Berliner': P('light', 'soft', 'long', ['#7a5030', '#b0804a', '#d0a466', '#f0d090'], suit('#4a6a9a', '#8a3a2a'), parted, flower('#d86a8a'), { iris: '#2c5080' }),
  'Rocket Engineer': P('light', 'square', 'long', DARK, both(lab_()), swept, B => { B.L('#c8c4d8', [[70, 90], [79, 62]], 7); B.P(RED, [[76, 62], [84, 50], [84, 65]]); B.P(RED, [[65, 92], [70, 80], [73, 92]]); B.P(RED, [[76, 92], [74, 80], [82, 86]]); B.O('#3a5a8a', 76, 72, 2.4); }, { glasses: '#4c3a48', face: lines }),
  'Party Delegate': P('rosy', 'wide', 'broad', WHITE, both(suit('#3a3a3a', '#b8312a'), medals, pin('#b8312a', 26, 74)), bald, paper, { old: true, face: mole }),
  'Young Reader': P('light', 'gaunt', 'straight', ['#321a20', '#6a5a4a', '#8a7a60', '#b0a080'], jumper('#4a4a3a'), messy, book('#6a5a3a'), { beard: 'full', glasses: '#4c3a48' }),
  'Woman Doctor': P('light', 'long', 'straight', DARK, both(lab_(), steth), rolls, book('#3a5a8a'), { female: true, face: bags }),
  'Archivist': P('light', 'narrow', 'hooked', ['#4a3c4c', '#9a929a', '#c0bac0', '#e8e4e4'], both(suit('#5a4a5a', null), bowtie('#3a3a4a')), thin, scroll, { glasses: '#c8a040', old: true, moustache: true }),
  'Farm Volunteer': P('tan', 'wide', 'straight', ['#32201a', '#6a5a4a', '#8a7a60', '#b0a080'], collarFur('#6a5a3a', '#8a7460'), ushanka('#6a5040', true), wheat, { beard: 'full', thick: true }),
  'Soviet Sailor': P('light', 'square', 'small', BROWN, sailorTop('#1e2a4a', '#e8e4f0'), sailorcap('#f1ece0', '#1c1a28'), scroll, { iris: '#3a5a8a', face: chin('#1c1a28') }),
  'Poster Painter': P('light', 'round', 'long', BLACK, apron('#8a6a4a', '#b8b0a0'), beret('#3a3a5a'), brush, { moustache: true, beard: 'goatee', face: H => { H.L(RED, [[53, 50], [58, 48]], 2); H.D('#3a6aa8', 32, 48, 3, 2); } }),
  'Grandmother': P('rosy', 'round', 'broad', WHITE, both(wrapr('#4a3a4a', '#8a6a7a'), B => { B.L(GOLD, [[45, 74], [45, 88]], 3); B.L(GOLD, [[40, 79], [50, 79]], 3); }), scarf('#c8504a'), book('#2a2030'), { female: true, old: true }),
  'Factory Worker': P('tan', 'long', 'broad', BLACK, overall('#5a5a52', '#6a6458'), ushanka('#4a4a44'), hammer, { stubble: true, face: soot }),
  'Seamstress': P('light', 'soft', 'small', BROWN, both(dress('#8a6a7a', '#e8dcc0'), B => { B.L('#e8c040', [[32, 67], [34, 80], [40, 86]], 2); B.L('#e8c040', [[58, 67], [58, 82]], 2); }), bun, tray(B => { B.O('#a83a5a', 62, 76, 5); B.O('#3a6a8a', 74, 75, 5); B.L(STEEL[2], [[78, 60], [72, 78]], 1); }), { female: true }),
  'Church Helper': P('light', 'square', 'long', ['#32201a', '#6a5a4a', '#8a7a60', '#b0a080'], both(crew('#5a5a62', '#8a8690'), B => { B.L('#c8a040', [[45, 76], [45, 88]], 2); B.L('#c8a040', [[41, 80], [49, 80]], 2); }), flatcap('#4a4442'), pot('#7a7880'), { beard: 'full', old: true }),
  'Displaced Man': P('tan', 'gaunt', 'straight', DARK, both(collarFur('#6a5a4a', '#5a4a42'), strap('#3a2a1a')), brimmed('#5a4a3a', '#2a1c18'), sack('#6a6a5a'), { stubble: true, face: bags }),
  'Bridge Welder': P('light', 'wide', 'small', GINGER, overall('#3a4458', '#8a5a4a'), top((H, h) => { flatcap('#2a2a3a').hat(H, h); const s = H.fit(); for (const x of [34, 52]) { s.O('#8c88a4', x, 20, 7, 5); s.O('#22303c', x, 20, 4.6, 3.2); s.D('#a8e8f8', x - 2, 18, 2, 2); } }), wrench, { stubble: true, face: soot }),
  'Schoolboy': P('light', 'soft', 'small', BLACK, dress('#4a5a6a'), parted, book('#8a5a2a'), { child: true, eyeW: 11, glasses: '#4c3a48' }),
  'Flight Controller': P('tan', 'long', 'straight', BROWN, shirt('#7a8458', '#98a070'), sidecap('#5a6a4a'), phone, { face: headset, stubble: true }),
  'Supply Officer': P('rosy', 'round', 'small', FAIR, uniform('#6a7452', '#5a6444'), peaked('#6a7452', '#4a4a30'), sack('#c0a060'), { glasses: '#4c3a48', face: freckles }),
  'Night Loader': P('light', 'square', 'broad', DARK, jumper('#5a4a42'), brimmed('#4a4048', '#2a2028'), sack('#a89070'), { stubble: true, thick: true, face: bags }),
  'Young Mother': P('light', 'soft', 'straight', ['#5c3420', '#8a5430', '#b87c44', '#e0ac6c'], dress('#5a6a7a', '#d8d4e0'), scarf('#8a5a5a'), milk, { female: true }),
  'Bank Manager': P('rosy', 'wide', 'long', GREY, both(suit('#2a2a30', '#8a6a2a'), B => { B.L(GOLD, [[26, 84], [34, 89], [40, 86]]); B.O(GOLD, 26, 84, 2.4); }), bald, tray(B => { for (const [x, y] of [[60, 77], [68, 76], [76, 75]]) for (let i = 0; i < 4; i++) { B.O('#a87c20', x, y - i * 3, 4.4, 2.2); B.O(GOLD, x, y - i * 3 - 1, 4, 1.6); } }), { old: true, moustache: 'big' }),
  'Off-Duty Soldier': P('light', 'narrow', 'small', ['#4c3018', '#7a5830', '#a88048', '#d0ac6c'], uniform('#6a6a4a', '#5a5a3a'), sidecap('#6a6a4a', '#e8383c'), pot('#6a8a6a'), { iris: '#3a5a4a', face: mole }),
  'Proud Tenant': P('light', 'round', 'straight', BLACK, dress('#e8a8a0', '#fffaf0'), rolls, pot('#d86a4a'), { female: true, earring: '#f1ece0' }),
  'Small Boy': P('rosy', 'wide', 'small', GINGER, jumper('#c8504a'), messy, null, { rimOk: true, child: true, eyeW: 11, iris: '#3a6a3a' }),
  'Waiting Patient': P('light', 'long', 'hooked', WHITE, suit('#6a8aa8', '#5a3a2a'), brimmed('#8a7a5a', '#4a3a2a'), staff, { old: true, glasses: '#4c3a48' }),
  'Road Planner': P('tan', 'square', 'straight', SALT, both(jumper('#7a5a3a')), crop, mapsheet, { beard: 'jaw', moustache: true }),
  'Trade Delegate': P('light', 'soft', 'broad', BROWN, both(suit('#3a4a5a', '#3a8a5a'), pin(GOLD)), thin, wheat, { glasses: '#8a6a3a' }),
  'Kitchen Worker': P('brown', 'round', 'hooked', BLACK, apron('#4a6a8a', '#e8e4dc'), top((H, h) => { backHead(H, h); crown('#f1ece0', [[27, 24], [27, 10], [40, 6], [58, 8], [64, 24], [46, 20]]).hat(H, h); }), pot('#9a9aa8'), { moustache: true }),
  'Shop Assistant': P('light', 'narrow', 'small', FAIR, both(dress('#3a8a8a'), pin(RED, 62, 82)), bob, paper, { female: true, eyeW: 11 }),
  'History Student': P('light', 'narrow', 'long', BLACK, crew('#2a2a32', '#f1ece0'), long, book('#8a3a2a'), { glasses: '#22202e', stubble: true }),
  'Night Speaker': P('tan', 'gaunt', 'hooked', DARK, both(jumper('#3a3a3a'), scarfn('#b8312a')), curls, paper, { moustache: true, beard: 'goatee', thick: true }),
  'Shop Clerk': P('light', 'round', 'broad', BROWN, both(shirt('#d8d4cc'), bowtie('#3a5a8a')), swept, record, { eyeW: 11, moustache: true }),
  'Waitress and Writer': P('light', 'long', 'small', BLACK, apron('#8a5aa8', '#f1ece0'), pony, cups, { female: true, glasses: '#8a3a4a' }),
  'Record Collector': P('brown', 'soft', 'straight', BLACK, both(shirt('#a8503a', '#f4d84a')), puff, record, {}),
  'Retired Tailor': P('light', 'gaunt', 'long', WHITE, both(suit('#4a5a6a', '#8a2a3a'), B => { B.L('#e8c040', [[30, 66], [36, 92]], 4); B.L('#e8c040', [[60, 66], [56, 92]], 4); }), thin, null, { old: true, glasses: '#8c6a40' }),
  'Quiet Neighbor': P('light', 'narrow', 'straight', SALT, dress('#6a6a72', '#b8b4bc'), bun, null, { female: true, face: mark(lines, bags) }),
  'Swimming Champion': P('tan', 'square', 'straight', AUBURN, both(wear('#2a4a8a', B => { B.L('#f1ece0', [[34, 65], [45, 74], [57, 65]], 4); B.L('#c8262c', [[18, 80], [72, 80]], 4); }), B => { B.L(RED, [[36, 68], [46, 82], [56, 68]], 2); B.O(GOLD, 46, 85, 5); B.O('#c89c38', 46, 85, 2); }), top((H, h) => { H.B('#e8e4f0', [[24, 34], [24, 19], [34, 10], [50, 8], [62, 13], [69, 25], [69, 40], [62, 36], [59, 26], [46, 22], [32, 24], [28, 30]]); H.L(RED, [[30, 17], [46, 12], [62, 18]], 3); }), null, { female: true }),
  'Pensioner': P('light', 'wide', 'broad', WHITE, shawl('#6a6a66', '#8a7a6a'), brimmed('#4a4a4a', '#2a2a2a'), staff, { old: true, moustache: 'big' }),
  'Machine Worker': P('rosy', 'square', 'hooked', BROWN, overall('#4a5a5a', '#8a8478'), flatcap('#3a3a44'), wrench, { moustache: true, thick: true, face: soot }),
  'Shoe Seller': P('light', 'long', 'broad', BLACK, apron('#5a4a3a', '#8a6a4a'), parted, shoe, { moustache: 'big', face: lines }),
  'Shop Manager': P('light', 'round', 'straight', DARK, both(suit('#3a3a3a', '#5a5a6a'), pin('#b8312a')), thin, paper, { glasses: '#22202e', stubble: true }),
  'Grocer': P('rosy', 'wide', 'small', GINGER, apron('#5a5a5a', '#d8d4c0'), bald, basket('#7aaa58'), { moustache: true }),
  'Candle Keeper': P('light', 'gaunt', 'hooked', WHITE, dress('#2a2434', '#8a8298'), veil('#3a3248'), candle, { female: true, old: true }),
  'Tomb Guard': P('light', 'square', 'straight', FAIR, uniform('#4a3a3a', '#8a2a2a'), ushanka('#5a4a3a', true), rifle, { lidded: true, iris: '#3a5a8a' }),
  'Tired Engineer': P('tan', 'narrow', 'long', AUBURN, dress('#5a4a5a', '#c8c0b0'), scarf('#e8dcc0'), pot('#8a9a9a'), { female: true, face: bags }),
  'Hospital Doctor': P('tan', 'round', 'broad', BLACK, both(lab_(), steth), top((H, h) => { backHead(H, h); crown('#f1ece0', [[25, 24], [27, 9], [44, 5], [60, 8], [66, 23], [46, 19]]).hat(H, h); H.L(RED, [[39, 12], [47, 12]], 2); H.L(RED, [[43, 9], [43, 16]], 2); }), null, { moustache: true, glasses: '#4c3a48', face: bags })
};

// ---------------------------------------------------------------- which face with which line
const MOODS = {
  'Rebuilding Officer': { '1945. The war is over, b': 'worried', 'Many in France and Germa': 'sad', 'After 1945 ruined bridge': 'sad', 'The train is across. Bre': 'happy' },
  'Refugee': { 'Hundreds of thousands of': 'sad', 'Forced foreign labor and': 'sad', 'Some of us will go home.': 'sad' },
  'Hungry Mother': { 'There is no milk in the ': 'sad', 'My children eat one meal': 'sad', 'With transport wrecked, ': 'sad' },
  'Rail Worker': { 'Downed bridges and broke': 'worried' },
  'Dutch Sailor': { 'I just came back from In': 'worried', 'When the British returne': 'worried' },
  'Airlift Officer': { 'Germany was split into f': 'worried', 'Three planeloads in the ': 'happy' },
  'Bank Clerk': { 'The Western powers backe': 'worried', 'Good money is a strong w': 'happy' },
  'Soviet Soldier': { 'This is our zone. The wa': 'worried' },
  'Christian Democrat Mayor': { 'Welcome to the new Weste': 'worried', 'Christian Democratic par': 'worried' },
  'French Veteran': { 'The fighting nearly caus': 'worried', 'France fought hard to ke': 'worried', 'France had already lost ': 'sad' },
  'Schoolgirl': { 'We have a test tomorrow.': 'worried', 'Thank you! Now I will pa': 'happy' },
  'Student Leader': { 'In the 1960s students at': 'worried' },
  'Civil Rights Marcher': { 'Officials expected troub': 'happy', 'Equal rights, now. Not s': 'angry' },
  'Feminist Writer': { 'Women are almost half of': 'worried' },
  'Student Against the War': { 'The Vietnam War set off ': 'worried' },
  'Shopper at the TV Window': { 'Look at the news! The So': 'surprised', 'In the Cuban missile cri': 'worried' },
  'Green Activist': { 'In the 1970s some of us ': 'sad' },
  'Old Striker': { 'Soviet tanks rolled in a': 'angry' },
  'Hungarian Refugee': { 'In 1956 Hungary tried to': 'angry', 'In 1956 a new Hungarian ': 'angry' },
  'Young Athlete': { 'Faster, higher, stronger': 'happy' },
  'Border Guard': { 'Papers. Keep moving. Do ': 'worried' },
  'West Berliner': { 'The Berlin Wall split fa': 'sad' },
  'Rocket Engineer': { 'Beep, beep, beep. Sputni': 'happy' },
  'Party Delegate': { 'In 1956 Khrushchev gave ': 'sad', 'In 1956 Nikita Khrushche': 'worried' },
  'Young Reader': { 'I am reading Solzhenitsy': 'sad', 'Soviet art had to follow': 'sad' },
  'Soviet Sailor': { 'In 1962 I sailed missile': 'worried', 'We turned around and the': 'worried', 'In 1962 the Soviet Union': 'worried' },
  'Factory Worker': { 'In some regions a quarte': 'sad' },
  'Church Helper': { 'We give soup to anyone w': 'worried' },
  'Night Loader': { 'We unload at night as we': 'worried' },
  'Young Mother': { 'The planes never seem to': 'sad' },
  'Off-Duty Soldier': { 'My town at home was burn': 'sad' },
  'Proud Tenant': { 'Hot water from the tap! ': 'surprised' },
  'Quiet Neighbor': { 'Speak softly, the walls ': 'sad' }
};

for (const name in CAST) CAST[name].moods = MOODS[name] || {};
export default CAST;

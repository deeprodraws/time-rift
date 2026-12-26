// The Lantern Keeper who reads out your deeds in the Codex: hooded robe, long
// white beard, a book of verses under one arm and a lantern on a hooked staff.
// Each part is filled row by row, lit from the top left, and laid over the last
// with its own dark edge. Hands are plain mitts, with no fingers drawn.

const W = 58, H = 60, LINE = '#0d0716';
const ROBE = ['#2a1440', '#43206a', '#5f3390', '#7d4bb4', '#a478da'];
const LINING = ['#160a24', '#1f1034', '#2a1644', '#2a1644', '#341c54'];
const GOLD = ['#6e3414', '#a8601c', '#dc9428', '#f8c850', '#fff0a0'];
const BEARD = ['#77789a', '#a0a4c0', '#ced2e2', '#eef0f8', '#ffffff'];
const SKIN = ['#8e4a3a', '#bc7452', '#e2a076', '#f6c094', '#ffdcb4'];
const WOOD = ['#2e1810', '#4e2c18', '#744422', '#9a6232', '#c48c50'];
const BOOK = ['#4a1220', '#741c2c', '#9a2c38', '#bc4650', '#dc7470'];

export function keeperTex(scene) {
  const key = 'prog_keeper';
  if (scene.textures.exists(key)) return key;
  const tex = scene.textures.createCanvas(key, W, H), c = tex.getContext();
  const dot = (col, x, y, w = 1, h = 1) => { c.fillStyle = col; c.fillRect(x, y, w, h); };

  // rows: [y, left, right] corners, straight lines between them. lit moves the
  // bright side (0 left, 1 right), edge: false leaves the dark line out.
  const part = (ramp, rows, { lit = 0.28, edge = true, floor = 0 } = {}) => {
    const spans = [];
    for (let i = 0; i < rows.length - 1; i++) {
      const [y0, l0, r0] = rows[i], [y1, l1, r1] = rows[i + 1];
      for (let y = y0; y < y1 || (y === y1 && i === rows.length - 2); y++) {
        const t = y1 === y0 ? 0 : (y - y0) / (y1 - y0);
        spans.push([y, Math.round(l0 + (l1 - l0) * t), Math.round(r0 + (r1 - r0) * t)]);
      }
    }
    if (edge) spans.forEach(([y, l, r]) => { dot(LINE, l - 1, y, r - l + 3, 1); dot(LINE, l, y - 1, r - l + 1, 3); });
    const top = spans[0][0], tall = spans.length;
    spans.forEach(([y, l, r]) => {
      for (let x = l; x <= r; x++) {
        const across = (x + 0.5 - l) / (r - l + 1), down = (y - top) / tall;
        const v = 3.7 - Math.abs(across - lit) * 3.6 - down * 0.9;
        dot(ramp[Math.max(floor, Math.min(4, Math.round(v)))], x, y);
      }
    });
  };
  // a fold in cloth: a dark line with a lit one beside it
  const fold = (x0, y0, x1, y1) => {
    for (let y = y0; y <= y1; y++) { const x = Math.round(x0 + (x1 - x0) * (y - y0) / (y1 - y0)); dot(ROBE[0], x, y); dot(ROBE[3], x + 1, y); }
  };

  // staff, with the crook the lantern hangs from
  part(WOOD, [[9, 44, 45], [58, 44, 45]]);
  part(WOOD, [[4, 46, 50], [5, 45, 52], [6, 44, 46], [8, 44, 45]]);
  part(WOOD, [[6, 51, 52], [8, 51, 52]]);
  [18, 29, 44, 52].forEach(y => dot(WOOD[0], 44, y, 2, 1));

  // shoes, then the robe
  part(WOOD, [[54, 14, 21], [57, 11, 22]], { lit: 0.2 });
  part(WOOD, [[54, 28, 35], [57, 27, 38]], { lit: 0.2 });
  part(ROBE, [[25, 14, 36], [34, 13, 37], [46, 10, 39], [54, 8, 41]]);
  fold(16, 38, 13, 52); fold(33, 40, 36, 52); fold(12, 45, 10, 52);
  part(GOLD, [[53, 8, 41], [55, 8, 41]], { edge: false });
  for (let x = 10; x < 41; x += 4) dot(GOLD[0], x, 54, 1, 1);
  // the front panel, with a little flame sewn on it
  part(ROBE, [[36, 20, 29], [52, 19, 30]], { lit: 0.4 });
  dot(GOLD[2], 19, 37, 1, 15); dot(GOLD[1], 30, 37, 1, 15); dot(GOLD[2], 19, 52, 12, 1);
  dot(GOLD[2], 24, 42, 2, 1); dot(GOLD[3], 23, 43, 4, 1); dot(GOLD[3], 22, 44, 6, 3); dot(GOLD[4], 24, 44, 2, 3); dot(GOLD[1], 23, 47, 4, 1); dot(GOLD[3], 24, 41, 1, 1);
  // belt
  part(GOLD, [[35, 13, 36], [36, 13, 36]]);
  dot(LINE, 22, 34, 6, 1); part(GOLD, [[34, 23, 26], [37, 23, 26]]); dot(BOOK[3], 24, 35, 2, 2);

  // the arm that holds the staff
  part(ROBE, [[25, 33, 40], [30, 35, 43], [35, 37, 45], [39, 38, 44]], { lit: 0.4 });
  fold(37, 29, 40, 37);
  part(GOLD, [[33, 43, 45], [38, 42, 45]], { lit: 0.5 });
  part(SKIN, [[32, 43, 47], [36, 43, 47]], { lit: 0.4 });
  // the arm tucked round the book
  part(BOOK, [[33, 3, 12], [45, 3, 12]], { lit: 0.35 });
  dot('#f4ead0', 3, 44, 10, 1); dot('#cdbb94', 3, 45, 10, 1); dot(GOLD[3], 6, 36, 3, 1); dot(GOLD[3], 5, 37, 5, 2); dot(GOLD[2], 6, 39, 3, 1); dot(GOLD[4], 7, 37, 1, 1);
  dot(BOOK[0], 3, 33, 1, 11);
  part(ROBE, [[25, 9, 17], [31, 6, 16], [37, 6, 17], [43, 10, 18]], { lit: 0.25 });
  fold(12, 29, 11, 39);
  part(GOLD, [[41, 8, 17], [43, 10, 18]], { lit: 0.25 });
  part(SKIN, [[42, 6, 9], [44, 7, 10]]);

  // shoulder cape with a gold hem
  part(ROBE, [[21, 15, 35], [25, 9, 41], [29, 8, 42]], { lit: 0.25 });
  part(GOLD, [[29, 8, 42], [30, 8, 42]], { edge: false });
  dot(LINE, 8, 31, 35, 1);

  // hood, its dark inside, the face
  part(ROBE, [[1, 23, 26], [3, 19, 30], [6, 15, 34], [11, 13, 37], [18, 12, 38], [24, 14, 36]], { lit: 0.25 });
  fold(16, 8, 14, 21);
  part(GOLD, [[6, 21, 29], [9, 18, 32], [13, 16, 34], [22, 16, 34]], { lit: 0.3 });
  part(LINING, [[8, 21, 29], [11, 19, 31], [22, 18, 32]], { edge: false });
  part(SKIN, [[10, 21, 29], [12, 19, 31], [20, 19, 31]], { lit: 0.42, floor: 1 });
  dot(SKIN[1], 20, 10, 11, 1);
  // beard and moustache
  part(BEARD, [[18, 18, 32], [23, 17, 33], [29, 19, 31], [35, 22, 28], [39, 24, 26]], { lit: 0.35 });
  [[21, 24, 23, 34], [28, 23, 27, 35], [25, 26, 25, 37]].forEach(([x0, y0, x1, y1]) => {
    for (let y = y0; y <= y1; y++) dot(BEARD[1], Math.round(x0 + (x1 - x0) * (y - y0) / (y1 - y0)), y);
  });
  part(SKIN, [[17, 21, 29], [19, 22, 28]], { edge: false, floor: 1 });
  dot(BEARD[3], 20, 18, 5, 2); dot(BEARD[3], 26, 18, 5, 2); dot(BEARD[4], 21, 18, 3, 1); dot(BEARD[1], 19, 20, 4, 1); dot(BEARD[1], 28, 20, 4, 1);
  dot('#7a2c34', 23, 20, 5, 1); dot('#c8645c', 24, 21, 3, 1);           // a smile under it
  // brows, eyes, cheeks, nose
  dot(BEARD[3], 20, 12, 4, 1); dot(BEARD[2], 19, 13, 2, 1); dot(BEARD[3], 27, 12, 4, 1); dot(BEARD[2], 30, 13, 2, 1);
  [21, 27].forEach(x => { dot('#ffffff', x, 14, 3, 2); dot('#3a1c4e', x + 1, 14, 2, 2); dot('#ffffff', x + 1, 14, 1, 1); });
  dot('#ee8a70', 20, 16, 2, 1); dot('#ee8a70', 29, 16, 2, 1);
  dot(SKIN[4], 25, 14, 1, 2); dot(SKIN[3], 24, 16, 3, 1); dot(SKIN[1], 24, 17, 4, 1); dot(SKIN[1], 27, 16, 1, 1);

  // lantern on its ring
  dot(LINE, 50, 8, 4, 4); dot(GOLD[2], 51, 9, 2, 2);
  part(GOLD, [[12, 50, 53], [14, 47, 56]], { lit: 0.35 });
  part(GOLD, [[15, 48, 55], [25, 48, 55]], { lit: 0.35 });
  dot('#ff9c30', 49, 16, 6, 9); dot('#ffd05a', 50, 17, 4, 7); dot('#fff6c0', 51, 18, 2, 5); dot('#ffffff', 51, 20, 2, 2);
  dot(GOLD[0], 49, 16, 6, 1);
  part(GOLD, [[25, 47, 56], [26, 47, 56]], { lit: 0.35 });
  tex.refresh();
  return key;
}

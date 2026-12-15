// Dialogue portrait test: the Market Master of Calicut (chapter 16).
// Round, warm shape; one big turban; a reed pen behind the ear. Three quarter
// view facing the text, light from the upper right. See docs/portrait-guide.md.
// paint(c, mood) draws an 88x88 bust with a clear background.

import { poly, oval, curve, stroke } from '../core/anime.js';

export const SIZE = 88;
export const MOODS = ['neutral', 'happy', 'worried', 'angry', 'surprised', 'sad'];

const INK = '#2a1224';
const SKIN = ['#6e3040', '#96483c', '#bc6c48', '#d68c5a', '#edaf78'];
const CLOTH = ['#8c6c8c', '#c8b0b4', '#efe2d4', '#fff8ea'];
const RED = ['#5e1a3c', '#94283a', '#c8463a', '#e8704a'];
const HAIR = ['#321a2c', '#56343c', '#8a6e70', '#c4b0a8'];
const GOLD = ['#8a5024', '#d8922c', '#ffd25a'];

//             head tilt, shift   shoulders  brows: inner, outer height
const FACE = {
  neutral:   { tilt: 0,  dx: 0,  dy: 0,  up: 0, inner: 0,  outer: 0,  eyes: 'open',   mouth: 'soft' },
  happy:     { tilt: -7, dx: 1,  dy: -1, up: 1, inner: -2, outer: -1, eyes: 'smile',  mouth: 'grin' },
  worried:   { tilt: 8,  dx: -1, dy: 3,  up: 5, inner: -6, outer: 2,  eyes: 'aside',  mouth: 'crooked' },
  angry:     { tilt: -2, dx: -2, dy: 3,  up: 2, inner: 4,  outer: -2, eyes: 'narrow', mouth: 'bared' },
  surprised: { tilt: 3,  dx: 2,  dy: -3, up: 2, inner: -5, outer: -4, eyes: 'wide',   mouth: 'open' },
  sad:       { tilt: 9,  dx: -1, dy: 5,  up: -2, inner: -3, outer: 3, eyes: 'down',   mouth: 'frown' }
};

export function paint(c, mood = 'neutral') {
  const f = FACE[mood];
  const a = f.tilt * Math.PI / 180, cos = Math.cos(a), sin = Math.sin(a);
  // everything on the head turns about the base of the neck
  const H = ([x, y]) => [44 + (x - 44) * cos - (y - 64) * sin + f.dx, 64 + (x - 44) * sin + (y - 64) * cos + f.dy];
  const S = ([x, y]) => [x, y - (y < 84 ? f.up : 0)];
  const P = (col, pts, map = H) => poly(c, col, pts.map(map));
  const B = (col, pts, map = H) => poly(c, col, curve(pts, true).map(map));
  const L = (col, pts, w0 = 1, w1 = w0, map = H) => stroke(c, col, curve(pts).map(map), w0, w1);
  const O = (col, x, y, rx, ry) => { const [px, py] = H([x, y]); oval(c, col, px, py, rx, ry); };
  const dot = (col, x, y, w = 1, h = 1) => { const [px, py] = H([x, y]); c.fillStyle = col; c.fillRect(Math.round(px), Math.round(py), w, h); };

  // ---- shoulders, tunic and shawl
  B(CLOTH[1], [[6, 90], [10, 76], [24, 66], [44, 63], [64, 66], [78, 75], [84, 90]], S);
  B(CLOTH[2], [[34, 90], [36, 70], [52, 65], [70, 70], [80, 80], [82, 90]], S);
  P(CLOTH[3], [[64, 68], [74, 74], [78, 82], [72, 80]], S);
  P(CLOTH[0], [[10, 90], [14, 78], [20, 90]], S);
  B(RED[1], [[8, 90], [14, 74], [28, 65], [38, 66], [36, 76], [42, 90]], S);
  B(RED[2], [[18, 90], [20, 74], [30, 67], [37, 68], [34, 78], [39, 90]], S);
  L(RED[0], [[24, 70], [27, 80], [26, 90]], 1, 1, S);
  L(GOLD[1], [[37, 67], [35, 77], [41, 90]], 2, 2, S);

  // ---- neck
  B(SKIN[1], [[35, 52], [56, 52], [55, 68], [46, 74], [37, 66]]);
  P(SKIN[0], [[36, 56], [55, 56], [52, 62], [42, 66], [37, 62]]);
  L(CLOTH[0], [[35, 66], [45, 75], [56, 66]], 2);

  // ---- ear (behind the cheek)
  B(SKIN[2], [[60, 37], [67, 36], [69, 43], [65, 51], [60, 50]]);
  L(SKIN[0], [[63, 40], [66, 42], [64, 47]]);
  O(GOLD[1], 65, 53, 2.6, 2.6); dot(GOLD[2], 65, 52);

  // ---- face
  B(SKIN[3], [[27, 28], [44, 22], [61, 28], [63, 40], [62, 51], [55, 61], [44, 65], [33, 61], [28, 52], [29, 44], [26, 38]]);
  B(SKIN[2], [[27, 28], [33, 28], [31, 38], [33, 46], [31, 52], [36, 60], [33, 61], [28, 52], [29, 44], [26, 38]]);
  B(SKIN[2], [[28, 27], [44, 23], [62, 28], [61, 33], [46, 31], [30, 33]]);   // turban shadow
  B(SKIN[4], [[52, 43], [59, 43], [60, 48], [54, 49]]);                       // cheekbone
  if (mood === 'happy' || mood === 'angry') {
    const flush = mood === 'happy' ? '#d8685c' : '#c4503c';
    O(flush, 55, 48, 4, 2.4); O(flush, 32, 48, 2.4, 2);
  }

  // ---- beard along the jaw, grey at the chin
  B(HAIR[1], [[62, 45], [62, 52], [56, 62], [45, 68], [34, 63], [28, 52], [31, 52], [35, 58], [40, 61], [47, 62], [54, 58], [59, 51]]);
  B(HAIR[2], [[36, 61], [45, 64], [52, 62], [45, 68], [38, 66]]);
  L(HAIR[3], [[40, 64], [44, 66]]); L(HAIR[3], [[47, 64], [50, 63]]);
  L(HAIR[0], [[61, 48], [58, 55], [52, 61]]);

  // ---- mouth
  const lip = SKIN[0];
  if (f.mouth === 'soft') { L(lip, [[35, 55], [41, 57], [49, 55]]); L(SKIN[2], [[39, 59], [45, 59]]); }
  if (f.mouth === 'grin') {
    B(INK, [[33, 53], [42, 55], [51, 52], [47, 60], [41, 62], [36, 59]]);
    P('#fff4e0', [[35, 54], [42, 56], [49, 54], [47, 57], [42, 58], [37, 57]]);
    B('#b84854', [[38, 60], [42, 59], [46, 60], [42, 61]]);
  }
  if (f.mouth === 'crooked') {   // a nervous grimace
    B(INK, [[36, 56], [42, 54], [49, 56], [47, 59], [42, 58], [37, 60]]);
    P('#fff4e0', [[38, 56], [46, 56], [45, 57], [38, 58]]);
  }
  if (f.mouth === 'bared') {
    P(INK, [[34, 55], [39, 53], [48, 54], [51, 59], [34, 60]]);
    P('#fff4e0', [[36, 55], [47, 55], [48, 58], [36, 58]]);
    L(HAIR[1], [[36, 57], [48, 57]]);
    for (const x of [39, 43]) dot(HAIR[2], x, 55, 1, 3);
  }
  if (f.mouth === 'open') { B(INK, [[38, 54], [43, 52], [47, 55], [46, 61], [41, 62], [38, 59]]); B('#b84854', [[40, 60], [43, 58], [45, 60], [42, 61]]); P('#fff4e0', [[40, 54], [45, 54], [44, 55], [40, 55]]); }
  if (f.mouth === 'frown') { L(lip, [[35, 59], [39, 56], [44, 56], [48, 59]]); L(SKIN[2], [[40, 61], [44, 61]]); }
  // moustache sits above the mouth and lifts or droops with it
  const m = f.mouth === 'grin' ? -1 : f.mouth === 'frown' ? 1 : 0;
  B(HAIR[1], [[32, 54 + m], [37, 51], [41, 52], [46, 50], [52, 53 + m], [46, 53], [41, 54], [37, 53]]);
  L(HAIR[3], [[43, 52], [47, 52]]);

  // ---- nose, pointing the way he faces
  B(SKIN[2], [[41, 37], [43, 43], [44, 48], [41, 51], [36, 50], [35, 47], [39, 43]]);
  L(SKIN[4], [[42, 38], [41, 43], [38, 47]], 1);
  L(SKIN[0], [[35, 48], [37, 50], [41, 51], [44, 49]]);
  dot(SKIN[4], 37, 47, 2, 1);

  // ---- eyes: near one wide, far one narrow
  const eye = (x, w, near) => {
    const y = 41;
    if (f.eyes === 'smile') { L(INK, [[x - w / 2, y + 1], [x, y - 2], [x + w / 2, y + 1]], 2, 2); L(SKIN[1], [[x - w / 2, y + 3], [x, y + 2], [x + w / 2, y + 3]]); return; }
    const top = { open: -2, aside: -3, narrow: -1, wide: -3, down: 0 }[f.eyes];
    const bot = f.eyes === 'narrow' ? 1 : 2;
    B('#fff4e0', [[x - w / 2, y], [x, y + top], [x + w / 2, y], [x, y + bot]]);
    const look = f.eyes === 'aside' ? (near ? 2 : 1) : -1;
    const down = f.eyes === 'down' ? 1 : 0;
    if (f.eyes === 'wide') { dot(INK, x - 1, y - 1, 2, 2); }
    else {
      const [px, py] = H([x + look, y + down]);
      c.fillStyle = INK; c.fillRect(Math.round(px) - 1, Math.round(py) - (f.eyes === 'narrow' || down ? 0 : 1), near ? 3 : 2, f.eyes === 'narrow' || down ? 2 : 3);
      if (!down) dot('#ffffff', x + look, y - 1);
    }
    L(INK, [[x - w / 2 - 1, y + (f.eyes === 'down' ? 1 : 0)], [x, y + top - 0.5], [x + w / 2 + (near ? 1 : 0), y]], 1);   // upper lid
    L(SKIN[1], [[x - w / 2 + 1, y + bot + 1], [x + w / 2 - 1, y + bot + 1]]);
    if (f.eyes === 'down') L(SKIN[2], [[x - w / 2, y - 2], [x, y - 3], [x + w / 2, y - 2]]);
  };
  eye(52, 10, true);
  eye(33, 7, false);

  // ---- brows carry the mood: thick, grey-flecked
  L(HAIR[1], [[46, 34 + f.inner], [53, 32 + (f.inner + f.outer) / 2 - 1], [60, 34 + f.outer]], 3, 2);
  L(HAIR[1], [[39, 34 + f.inner], [34, 32 + (f.inner + f.outer) / 2 - 1], [28, 34 + f.outer]], 3, 1);
  L(HAIR[2], [[50, 32 + (f.inner + f.outer) / 2], [56, 32 + (f.inner + f.outer) / 2]]);
  if (mood === 'angry') { L(SKIN[0], [[42, 33], [43, 37]]); L(SKIN[0], [[46, 34], [45, 37]]); }
  if (mood === 'surprised' || mood === 'worried') L(SKIN[1], [[34, 27], [44, 25], [54, 27]]);

  // ---- turban: big, wound in bands, with a tail down the near side
  B(RED[1], [[64, 24], [72, 30], [73, 46], [69, 58], [66, 46], [63, 34]]);
  L(RED[2], [[67, 30], [70, 40], [69, 52]], 2, 1);
  B(RED[1], [[22, 31], [20, 18], [30, 7], [46, 3], [62, 7], [70, 17], [67, 31], [56, 27], [44, 25], [32, 27]]);
  B(RED[2], [[32, 10], [46, 4], [62, 8], [69, 17], [66, 28], [58, 22], [46, 15]]);
  B(RED[3], [[48, 6], [60, 8], [66, 15], [58, 13]]);
  B(RED[2], [[23, 27], [30, 16], [44, 17], [58, 24], [44, 22], [32, 24]]);
  L(RED[0], [[22, 25], [34, 14], [48, 13], [62, 22], [67, 29]], 1);
  L(RED[0], [[27, 12], [40, 9], [54, 12], [68, 21]], 1);
  L(GOLD[1], [[23, 30], [33, 23], [46, 21], [58, 24], [66, 30]], 2);
  L(GOLD[2], [[46, 20], [58, 23], [65, 28]], 1);

  // ---- reed pen tucked behind the ear, over the turban's tail
  L('#6c4420', [[62, 39], [72, 29], [82, 17]], 3, 3);
  L('#d8a85c', [[63, 38], [72, 29], [81, 18]], 1);
  P(INK, [[81, 17], [86, 12], [84, 19]]);

  if (mood === 'worried') { B('#9cd8f0', [[23, 31], [26, 37], [23, 40], [20, 37]]); dot('#ffffff', 22, 36); }

  outline(c);
}

// one ink pixel round the whole figure
function outline(c) {
  const img = c.getImageData(0, 0, SIZE, SIZE), d = img.data, solid = i => d[i * 4 + 3] > 0;
  const edge = [];
  for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) {
    const i = y * SIZE + x;
    if (solid(i)) continue;
    if ((x > 0 && solid(i - 1)) || (x < SIZE - 1 && solid(i + 1)) || (y > 0 && solid(i - SIZE)) || (y < SIZE - 1 && solid(i + SIZE))) edge.push([x, y]);
  }
  c.fillStyle = INK;
  for (const [x, y] of edge) c.fillRect(x, y, 1, 1);
}

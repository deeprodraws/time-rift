// The shared part of a dialogue portrait: head turn, emotions, shading, outline.
// Each character in cast16.js supplies their own jaw, nose, skin, hair, hat,
// clothes and one signature item. Same framing as the Market Master.

import { poly, oval, curve, stroke } from '../core/anime.js';

export const SIZE = 88;
export const INK = '#2a1224';
const HEADROOM = 5;

export const SKINS = {
  deep:  ['#4a2030', '#6a3430', '#8c4a34', '#a8603c', '#c47c4c'],
  brown: ['#6e3040', '#96483c', '#bc6c48', '#d68c5a', '#edaf78'],
  tan:   ['#7c3c40', '#aa5e48', '#d0865c', '#e8a870', '#f8c890'],
  light: ['#8c4448', '#bc7058', '#dc9874', '#f2bc90', '#ffdcb0'],
  rosy:  ['#94404c', '#c46c60', '#e49480', '#f6b69c', '#ffd8c0']
};

const JAWS = {
  round:  [[27, 28], [44, 22], [61, 28], [63, 40], [62, 51], [55, 61], [44, 65], [33, 61], [28, 52], [29, 44], [26, 38]],
  square: [[27, 28], [44, 23], [62, 28], [63, 42], [62, 56], [55, 63], [36, 64], [29, 57], [28, 45], [26, 38]],
  long:   [[28, 26], [44, 21], [60, 27], [61, 42], [58, 56], [50, 66], [40, 68], [33, 62], [29, 49], [27, 38]],
  narrow: [[28, 28], [44, 23], [60, 28], [61, 40], [56, 53], [46, 63], [39, 65], [33, 58], [29, 46], [27, 37]],
  soft:   [[29, 28], [44, 23], [60, 28], [61, 40], [58, 52], [50, 60], [42, 63], [35, 59], [30, 50], [28, 39]],
  wide:   [[24, 29], [44, 23], [65, 29], [67, 43], [64, 55], [54, 63], [41, 64], [30, 60], [24, 50], [23, 39]],
  gaunt:  [[28, 27], [44, 22], [61, 27], [62, 39], [56, 49], [55, 58], [45, 65], [36, 62], [34, 51], [28, 43], [27, 36]]
};

const NOSES = {
  straight: { body: [[41, 37], [43, 44], [43, 48], [40, 50], [36, 49], [39, 44]], ridge: [[42, 38], [40, 44], [37, 47]], under: [[36, 49], [40, 50], [43, 48]] },
  hooked:   { body: [[41, 36], [43, 40], [41, 46], [43, 50], [38, 52], [34, 49], [36, 43]], ridge: [[42, 37], [36, 43], [35, 48]], under: [[35, 49], [38, 52], [43, 49]] },
  broad:    { body: [[41, 39], [43, 45], [46, 49], [41, 52], [35, 51], [34, 48], [39, 46]], ridge: [[42, 40], [40, 45], [37, 48]], under: [[34, 50], [40, 52], [46, 49]] },
  small:    { body: [[41, 41], [42, 46], [41, 48], [38, 48], [39, 45]], ridge: [[41, 42], [39, 46]], under: [[38, 48], [41, 49]] },
  long:     { body: [[41, 36], [43, 44], [43, 51], [40, 53], [35, 52], [38, 44]], ridge: [[42, 37], [39, 45], [36, 50]], under: [[35, 52], [40, 53], [43, 51]] }
};

export const MOODS = ['neutral', 'happy', 'worried', 'angry', 'surprised', 'sad'];
const FACE = {
  neutral:   { tilt: 0,  dx: 0,  dy: 0,  up: 0, inner: 0,  outer: 0,  eyes: 'open',   mouth: 'soft' },
  happy:     { tilt: -7, dx: 1,  dy: -1, up: 1, inner: -2, outer: -1, eyes: 'smile',  mouth: 'grin' },
  worried:   { tilt: 8,  dx: -1, dy: 3,  up: 5, inner: -6, outer: 2,  eyes: 'aside',  mouth: 'crooked' },
  angry:     { tilt: -2, dx: -2, dy: 3,  up: 2, inner: 4,  outer: -2, eyes: 'narrow', mouth: 'bared' },
  surprised: { tilt: 3,  dx: 2,  dy: -3, up: 2, inner: -5, outer: -4, eyes: 'wide',   mouth: 'open' },
  sad:       { tilt: 9,  dx: -1, dy: 5,  up: -2, inner: -3, outer: 3, eyes: 'down',   mouth: 'frown' }
};

// Brushes that turn with the head (H) or lift with the shoulders (S).
function brushes(c, f, k = 1) {   // k < 1: a child
  const a = f.tilt * Math.PI / 180, cos = Math.cos(a), sin = Math.sin(a);
  const H = ([x, y]) => [44 + ((x - 44) * cos - (y - 64) * sin) * k + f.dx, 64 + (1 - k) * 36 + ((x - 44) * sin + (y - 64) * cos) * k + f.dy];
  const S = ([x, y]) => [44 + (x - 44) * k, 92 + (y - (y < 84 ? f.up : 0) - 92) * k];
  const set = (ctx, map) => ({
    P: (col, pts) => poly(ctx, col, pts.map(map)),
    B: (col, pts) => poly(ctx, col, curve(pts, true).map(map)),
    L: (col, pts, w0 = 1, w1 = w0) => stroke(ctx, col, (pts.length > 2 ? curve(pts) : pts).map(map), w0, w1),
    O: (col, x, y, rx, ry = rx) => { const [px, py] = map([x, y]); oval(ctx, col, px, py, rx, ry); },
    D: (col, x, y, w = 1, h = 1) => { const [px, py] = map([x, y]); ctx.fillStyle = col; ctx.fillRect(Math.round(px), Math.round(py), w, h); },
    // clear everything above a hat's brim, so hair never pokes out round the hat
    // the brushes for a hat: wide enough for the whole head and pulled down onto it
    fit: (w = 1.14, n = 3) => set(ctx, p => map([45 + (p[0] - 45) * w, p[1] + n])),
    cut: y => { ctx.save(); ctx.globalCompositeOperation = 'destination-out'; poly(ctx, '#000', [[-30, -40], [118, -40], [118, y], [-30, y]].map(map)); ctx.restore(); }
  });
  // A hat keeps its fit on the head, but whatever hangs far past the head or
  // towers above it is drawn in closer, so no hat swamps its wearer.
  const hat = ([x, y]) => { const d = x - 45, w = Math.abs(d); return H([w > 19 ? 45 + Math.sign(d) * (19 + (w - 19) * 0.45) : x, y < 19 ? 19 + (y - 19) * 0.65 : y]); };
  // Held things are drawn in from the right edge so the picture never cuts them off.
  const held = ([x, y]) => S([x > 76 ? 76 + (x - 76) * 0.6 : x, y]);
  return { head: set(c, H), body: set(c, S), hat: set(c, hat), held: set(c, held), on: ctx => set(ctx, H) };
}

// spec: { skin, jaw, nose, hair: ramp, brow, eyeW, female, old, beard,
//         back(b), body(b), hat(b), item(b, head) }
export function paint(c, spec, mood = 'neutral') {
  const f = FACE[mood], k = brushes(c, f, spec.child ? 0.84 : 1), H = k.head;
  const skin = SKINS[spec.skin], hair = spec.hair || ['#1c1020', '#34202c', '#5c4048', '#8c7070'];
  let jaw = JAWS[spec.jaw || 'round'];
  // A bald head needs its own crown: the jaw shapes stop flat where hair would start.
  if (spec.bald) jaw = [jaw[0], [jaw[0][0] + 3, 19], [35, 12], [45, 10], [56, 12], [jaw[2][0] - 2, 19], ...jaw.slice(2)].filter(p => p !== jaw[1]);

  c.save();
  c.translate(0, HEADROOM);   // so tall hats stay in the picture when the head lifts
  if (spec.back) spec.back(H, hair);
  spec.body(k.body);

  // neck
  H.B(skin[1], [[36, 52], [55, 52], [54, 68], [46, 73], [38, 66]]);
  H.P(skin[0], [[37, 55], [54, 55], [52, 62], [43, 66], [38, 62]]);
  // ear
  H.B(skin[2], [[60, 37], [66, 36], [68, 43], [64, 51], [60, 50]]);
  H.L(skin[0], [[62, 40], [65, 42], [63, 47]]);
  if (spec.earring) H.O(spec.earring, 64, 53, 2.6);

  // face, shaded on its own sheet so shadows never spill off it
  const sheet = document.createElement('canvas');
  sheet.width = sheet.height = SIZE;
  const fc = sheet.getContext('2d', { willReadFrequently: true }), F = k.on(fc);
  F.B(skin[3], jaw);
  fc.globalCompositeOperation = 'source-atop';
  F.B(skin[2], [[18, 20], [32, 24], [30, 40], [33, 48], [31, 54], [38, 64], [42, 72], [18, 72]]);   // turned away side
  F.B(skin[2], spec.bald ? [[24, 8], [34, 11], [27, 22], [28, 36], [22, 36]] : [[22, 18], [44, 20], [68, 26], [68, 32], [46, 31], [22, 34]]);   // under hat or hair
  F.B(skin[4], [[51, 43], [60, 42], [60, 49], [53, 50]]);                                         // cheekbone
  if (mood === 'happy' || mood === 'angry' || spec.female) {
    const flush = mood === 'angry' ? '#c4503c' : '#d8685c';
    F.O(flush, 55, 48, 3.6, 2.2); F.O(flush, 32, 48, 2.2, 1.8);
  }
  if (spec.old) { F.L(skin[1], [[48, 50], [52, 55], [50, 59]]); F.L(skin[1], [[33, 50], [32, 56]]); F.L(skin[1], [[36, 27], [52, 26]]); F.L(skin[1], [[59, 40], [62, 39]]); F.L(skin[1], [[59, 43], [62, 45]]); }
  if (spec.stubble) { fc.globalCompositeOperation = 'source-atop'; for (let x = 23; x < 68; x += 2) for (let y = 53; y < 66; y += 2) if ((x + y) % 4 === 0 && (y > 56 || x < 33 || x > 54)) F.D(skin[1], x, y); }
  // The hat or hair is drawn first, on its own layer, and the face is trimmed to it:
  // skin may never reach past the end of the hat or hair, and the beard, which
  // follows the face, can not either. Below the brim the face eases back out.
  const hat = spec.hat ? hatLayer(spec, hair, f) : null;
  if (hat && !spec.bald) trimFace(sheet, hat.data, hat.bottom);   // a bald crown is its own shape
  c.drawImage(sheet, 0, 0);

  // Paint that can only land on the face. Facial hair drawn with it reaches the
  // edge exactly: draw the outer side well past the head.
  H.onFace = (col, pts) => {
    const part = document.createElement('canvas');
    part.width = part.height = SIZE;
    const pc = part.getContext('2d', { willReadFrequently: true });
    k.on(pc).P(col, pts);
    pc.globalCompositeOperation = 'destination-in';
    pc.drawImage(sheet, 0, 0);
    c.drawImage(part, 0, 0);
  };

  const beard = spec.beard;
  if (beard === 'full' || beard === 'long' || beard === 'jaw') {
    const drop = beard === 'long' ? 14 : beard === 'full' ? 5 : 2, thin = beard === 'jaw';
    const inner = thin ? [[58, 46], [56, 57], [46, 63], [34, 60], [31, 50]] : [[58, 46], [56, 54], [48, 60], [36, 56], [32, 49]];
    H.onFace(hair[1], [[90, 39], [60, 39], ...inner, [27, 45], [-2, 45], [-2, 92], [90, 92]]);
    // hanging below the chin
    const chin = Math.max(...jaw.map(p => p[1]));
    const low = jaw.filter(p => p[1] >= 55), d = thin ? drop : 2;   // along the jaw, so no skin shows under the edge
    H.P(hair[1], [...low.map(([x, y]) => [x, y + d]), ...low.slice().reverse().map(([x, y]) => [x, y - 3])]);
    if (!thin) {   // one mass from cheek to cheek, narrowing to its end below the chin
      H.B(hair[1], [[31, 53], [33, chin - 2], [39, chin + drop - 1], [44, chin + drop + 1], [49, chin + drop - 2], [56, chin - 2], [59, 50], [53, 58], [44, 61], [36, 58]]);
      H.L(hair[2], [[38, chin - 3], [43, chin + drop - 2]]); H.L(hair[2], [[50, chin - 4], [46, chin + drop - 3]]);
    }
  } else if (beard === 'goatee') {
    const chin = Math.max(...jaw.map(p => p[1]));   // sits on the chin, not on the neck
    H.B(hair[1], [[36, chin - 6], [43, chin - 4], [50, chin - 6], [47, chin + 2], [43, chin + 4], [39, chin + 2]]);
  } else if (beard === 'wisp') {
    const chin = Math.max(...jaw.map(p => p[1]));   // a thin tuft growing from the chin
    H.B(hair[2], [[36, chin - 5], [43, chin - 3], [50, chin - 5], [46, chin + 1], [44, chin + 7], [42, chin + 8], [40, chin + 1]]);
    H.L(hair[3], [[43, chin - 2], [43, chin + 5]]);
  }

  mouth(H, f.mouth, skin, spec);
  if (spec.moustache || beard === 'full' || beard === 'long' || beard === 'jaw') {
    const m = f.mouth === 'grin' ? -1 : f.mouth === 'frown' ? 1 : 0, big = spec.moustache === 'big' ? 2 : 0;
    const lip = [[32 - big, 54 + m + big], [37, 51], [41, 52], [46, 50], [52 + big, 53 + m + big], [46, 53], [41, 54], [37, 53]];
    if (big) H.B(hair[1], lip); else H.onFace(hair[1], lip);   // only a big one may stick out past the face
    H.L(hair[2], [[43, 52], [47, 52]]);
  }

  const n = NOSES[spec.nose || 'straight'];
  H.B(skin[2], n.body);
  H.L(skin[4], n.ridge);
  H.L(skin[0], n.under);

  const w = spec.eyeW || 10;
  eye(H, f, skin, 52, w, true, spec);
  eye(H, f, skin, 33, w - 3, false, spec);

  const brow = spec.brow || hair[1], thick = spec.female ? 1 : spec.thick ? 4 : 2;
  H.L(brow, [[46, 34 + f.inner], [53, 32 + (f.inner + f.outer) / 2 - 1], [60, 34 + f.outer]], thick, Math.max(1, thick - 1));
  H.L(brow, [[39, 34 + f.inner], [34, 32 + (f.inner + f.outer) / 2 - 1], [28, 34 + f.outer]], thick, 1);
  if (mood === 'angry') { H.L(skin[0], [[42, 33], [43, 37]]); H.L(skin[0], [[46, 34], [45, 37]]); }
  if (mood === 'surprised' || mood === 'worried') H.L(skin[1], [[34, 27], [44, 25], [54, 27]]);
  if (spec.glasses) {
    for (const [x, r] of [[52, 7], [33, 5.5]]) {
      const ring = []; for (let i = 0; i <= 16; i++) ring.push([x + Math.cos(i / 16 * Math.PI * 2) * r, 41 + Math.sin(i / 16 * Math.PI * 2) * (r - 1)]);
      for (let i = 0; i < 16; i++) H.L(spec.glasses, [ring[i], ring[i + 1]]);
    }
    H.L(spec.glasses, [[38, 40], [45, 40]]); H.L(spec.glasses, [[59, 40], [65, 41]]);
  }

  if (hat) {
    c.drawImage(hat.layer, 0, 0);
    hat.onFace.forEach(([col, pts]) => H.onFace(col, pts));   // facial hair the hat asked for
  }
  if (spec.item) {
    // What the body holds never crosses the face: it is painted on its own
    // sheet, the face is cut out of it, then it goes on. Pipes and the like
    // that belong on the face use H, the second brush.
    const layer = document.createElement('canvas');
    layer.width = layer.height = SIZE;
    const lc = layer.getContext('2d', { willReadFrequently: true });
    lc.translate(0, HEADROOM);
    spec.item(brushes(lc, f, spec.child ? 0.84 : 1).held, H);
    lc.setTransform(1, 0, 0, 1, 0, 0);
    lc.globalCompositeOperation = 'destination-out';
    lc.drawImage(sheet, 0, HEADROOM);
    c.drawImage(layer, 0, -HEADROOM);
  }
  if (mood === 'worried') { H.B('#9cd8f0', [[23, 31], [26, 37], [23, 40], [20, 37]]); H.D('#ffffff', 22, 36); }
  c.restore();
  outline(c);
}

export const hatFit = { spill: 0 };   // for tools/faces-check: pixels trimmed off the face
function hatLayer(spec, hair, f) {
  const layer = document.createElement('canvas');
  layer.width = layer.height = SIZE;
  const lc = layer.getContext('2d', { willReadFrequently: true });
  lc.translate(0, HEADROOM);
  const hb = brushes(lc, f, spec.child ? 0.84 : 1).hat, onFace = [];
  hb.onFace = (col, pts) => onFace.push([col, pts]);   // replayed once the face is final
  spec.hat(hb, hair);
  lc.setTransform(1, 0, 0, 1, 0, 0);
  const data = lc.getImageData(0, 0, SIZE, SIZE).data;
  // the brim: the lowest rows above the eyes where the hat is wide (hanging locks and ties do not count)
  let bottom = -1;
  for (let y = 0; y <= 46; y++) { const [a, z] = rowSpan(data, y); if (a >= 0 && z - a >= 28) bottom = y; }
  return { layer, data, bottom, onFace };
}

function rowSpan(d, y) { let a = -1, z = -1; for (let x = 0; x < SIZE; x++) if (d[(y * SIZE + x) * 4 + 3] > 0) { if (a < 0) a = x; z = x; } return [a, z]; }

function trimFace(sheet, hd, bottom) {
  if (bottom < 0) return;
  const sc = sheet.getContext('2d', { willReadFrequently: true });
  const img = sc.getImageData(0, 0, SIZE, SIZE), fd = img.data;
  const [ba, bz] = rowSpan(hd, bottom);
  let cut = 0;
  for (let y = 0; y < SIZE; y++) {   // y is a row of the sheet, which sits HEADROOM higher than the picture
    const py = y + HEADROOM;
    let lo, hi;
    if (py <= bottom) { [lo, hi] = rowSpan(hd, py); if (lo < 0 || hi - lo < 28) continue; }   // only the brim rows, not the rounded crown above them
    else { const e = py - bottom; if (e > 50) break; lo = ba - e / 4; hi = bz + e / 4; }
    for (let x = 0; x < SIZE; x++) {
      if ((x < lo || x > hi) && fd[(y * SIZE + x) * 4 + 3] > 0) { fd[(y * SIZE + x) * 4 + 3] = 0; cut++; }
    }
  }
  hatFit.spill = cut;
  if (!cut) return;
  // trimming can leave a few pixels of cheek cut off from the rest: drop them
  const lab = new Int32Array(SIZE * SIZE), size = [0];
  for (let i = 0; i < SIZE * SIZE; i++) {
    if (lab[i] || !fd[i * 4 + 3]) continue;
    const id = size.length; size.push(0);
    const st = [i]; lab[i] = id;
    while (st.length) {
      const q = st.pop(); size[id]++;
      const x = q % SIZE, y = (q - x) / SIZE;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const u = x + dx, v = y + dy;
        if (u < 0 || v < 0 || u >= SIZE || v >= SIZE) continue;
        const j = v * SIZE + u;
        if (!lab[j] && fd[j * 4 + 3]) { lab[j] = id; st.push(j); }
      }
    }
  }
  const main = size.indexOf(Math.max(...size.slice(1)));
  for (let i = 0; i < SIZE * SIZE; i++) if (lab[i] && lab[i] !== main) fd[i * 4 + 3] = 0;
  sc.putImageData(img, 0, 0);
}

function mouth(H, kind, skin, spec) {
  const lip = spec.female ? '#a83448' : skin[0];
  if (kind === 'soft') {
    H.L(lip, [[36, 55], [42, 57], [49, 55]], spec.female ? 2 : 1);
    H.L(spec.female ? '#d86870' : skin[2], [[39, 59], [45, 59]]);
  }
  if (kind === 'grin') {
    H.B(INK, [[34, 53], [42, 55], [50, 52], [47, 60], [41, 62], [36, 59]]);
    H.P('#fff4e0', [[36, 54], [42, 56], [48, 54], [46, 57], [42, 58], [38, 57]]);
    H.B('#b84854', [[38, 60], [42, 59], [46, 60], [42, 61]]);
  }
  if (kind === 'crooked') {
    H.B(INK, [[36, 56], [42, 54], [49, 56], [47, 59], [42, 58], [37, 60]]);
    H.P('#fff4e0', [[38, 56], [46, 56], [45, 57], [38, 58]]);
  }
  if (kind === 'bared') {
    H.P(INK, [[34, 55], [39, 53], [48, 54], [51, 59], [34, 60]]);
    H.P('#fff4e0', [[36, 55], [47, 55], [48, 58], [36, 58]]);
    H.L('#8a6e70', [[36, 57], [48, 57]]);
  }
  if (kind === 'open') { H.B(INK, [[38, 54], [43, 52], [47, 55], [46, 61], [41, 62], [38, 59]]); H.B('#b84854', [[40, 60], [43, 58], [45, 60], [42, 61]]); }
  if (kind === 'frown') { H.L(lip, [[35, 59], [39, 56], [44, 56], [48, 59]]); H.L(skin[2], [[40, 61], [44, 61]]); }
}

function eye(H, f, skin, x, w, near, spec) {
  const y = 41;
  if (f.eyes === 'smile') { H.L(INK, [[x - w / 2, y + 1], [x, y - 2], [x + w / 2, y + 1]], 2); H.L(skin[1], [[x - w / 2, y + 3], [x, y + 2], [x + w / 2, y + 3]]); return; }
  const top = { open: -2, aside: -3, narrow: -1, wide: -3, down: 0 }[f.eyes] * (spec.lidded ? 0.5 : 1);
  const bot = f.eyes === 'narrow' ? 1 : 2;
  H.B('#fff4e0', [[x - w / 2, y], [x, y + top], [x + w / 2, y], [x, y + bot]]);
  if (f.eyes === 'wide') H.D(INK, x - 1, y - 1, 2, 2);
  else {
    const look = f.eyes === 'aside' ? (near ? 2 : 1) : -1, low = f.eyes === 'down' || f.eyes === 'narrow';
    H.D(spec.iris || INK, x + look - 1, y + (f.eyes === 'down' ? 1 : 0) - (low ? 0 : 1), near ? 3 : 2, low ? 2 : 3);
    if (f.eyes !== 'down') H.D('#ffffff', x + look, y - 1);
  }
  H.L(INK, [[x - w / 2 - 1, y + (f.eyes === 'down' ? 1 : 0)], [x, y + top - 0.5], [x + w / 2 + (near ? 1 : 0), y]]);
  if (spec.female && near) H.L(INK, [[x + w / 2, y], [x + w / 2 + 3, y - 2]]);
  H.L(skin[1], [[x - w / 2 + 1, y + bot + 1], [x + w / 2 - 1, y + bot + 1]]);
  if (f.eyes === 'down') H.L(skin[2], [[x - w / 2, y - 2], [x, y - 3], [x + w / 2, y - 2]]);
}

// one ink pixel round the whole figure
function outline(c) {
  const d = c.getImageData(0, 0, SIZE, SIZE).data, solid = i => d[i * 4 + 3] > 0;
  const edge = [];
  for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) {
    const i = y * SIZE + x;
    if (solid(i)) continue;
    if ((x > 0 && solid(i - 1)) || (x < SIZE - 1 && solid(i + 1)) || (y > 0 && solid(i - SIZE)) || (y < SIZE - 1 && solid(i + SIZE))) edge.push([x, y]);
  }
  c.fillStyle = INK;
  for (const [x, y] of edge) c.fillRect(x, y, 1, 1);
}

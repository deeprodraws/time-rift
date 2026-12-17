// Chapter 30, shot 1: Berlin, 1989. A hammer and chisel bite into the Wall up
// close, the crack races up it, a slab comes down and light pours through, and
// a man from the East and a woman from the West meet in the gap.

import { rect, poly, oval, curve, stroke, onto, rnd, wash, mix } from '../core/anime.js';
import { burst, landing } from './smoke.js';
import { W, H, INK, talkFace } from './kit.js';
import { layer } from './ch2cityfolk.js';
import { sheetOf, sleeve, cuff, place, limbs } from './closeup.js';
import { reel, look, rays, bloom, little, clamp, glide, span } from './ch30reel.js';
import { west, east, modern } from './ch30people.js';

// ---------------------------------------------------------------- the painted concrete

const LETTERS = {
  F: [[[0, 1.4], [0, 0], [0.8, 0]], [[0, 0.66], [0.62, 0.66]]],
  R: [[[0, 1.4], [0, 0], [0.5, 0], [0.75, 0.2], [0.7, 0.5], [0.4, 0.7], [0.05, 0.72]], [[0.35, 0.72], [0.8, 1.4]]],
  E: [[[0.8, 0], [0, 0], [0, 1.4], [0.8, 1.4]], [[0, 0.7], [0.6, 0.7]]],
  I: [[[0.3, 0], [0.3, 1.4]]],
  H: [[[0, 0], [0, 1.4]], [[0.8, 0], [0.8, 1.4]], [[0, 0.7], [0.8, 0.7]]],
  T: [[[0, 0], [0.9, 0]], [[0.45, 0], [0.45, 1.4]]]
};
const STEP = { I: 0.95, F: 1.3, T: 1.35 };

// Fat sprayed letters: a soft halo, a dark edge, the colour, a lighter top, and drips.
function spray(c, word, x, y, z, w, cols, seed = 1) {
  const r = rnd(seed), runs = [];
  let u = x;
  [...word].forEach((ch, n) => {
    const dy = ((n * 7) % 3 - 1) * z * 0.05;
    for (const l of LETTERS[ch]) runs.push([l.map(([a, b]) => [u + a * z, y + b * z + dy]), cols[n % cols.length]]);
    u += (STEP[ch] ?? 1.45) * z;
  });
  for (let i = 0; i < z * word.length; i++) { const p = runs[(r() * runs.length) | 0][0], q = p[(r() * p.length) | 0]; rect(c, '#e8e0d0', q[0] + (r() - 0.5) * w * 3, q[1] + (r() - 0.5) * w * 3, 1, 1); }
  for (const [p] of runs) limbs(c, '#1c1228', p.map(([a, b]) => [a + w * 0.14, b + w * 0.18]), w + 5, w + 5);
  for (const [p, col] of runs) limbs(c, col, p, w, w);
  for (const [p, col] of runs) limbs(c, mix(col, '#ffffff', 0.4), p.map(([a, b]) => [a - w * 0.16, b - w * 0.2]), w * 0.3, w * 0.3);
  for (const [p, col] of runs) for (const [a, b] of p) if (r() > 0.5) { const len = w * (0.8 + r() * 2); stroke(c, col, [[a + (r() - 0.5) * w * 0.6, b + w * 0.3], [a + (r() - 0.5) * 2, b + w * 0.3 + len]], Math.max(1, w * 0.14), 1); }
}

const doodle = (c, x, y, s, kind, col) => {
  const go = (p, w = 4) => { stroke(c, '#1c1228', p.map(([a, b]) => [x + a * s + 1, y + b * s + 1]), w * s + 2); stroke(c, col, p.map(([a, b]) => [x + a * s, y + b * s]), w * s); };
  if (kind === 'heart') { const p = curve([[0, 14], [-15, -2], [-12, -13], [-4, -13], [0, -6], [4, -13], [12, -13], [15, -2]], true).map(([a, b]) => [x + a * s, y + b * s]); poly(c, '#1c1228', p.map(([a, b]) => [a + 2, b + 2])); poly(c, col, p); oval(c, mix(col, '#ffffff', 0.5), x - 7 * s, y - 7 * s, 3 * s, 2 * s); }
  if (kind === 'sun') {
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; go([[Math.cos(a) * 11, Math.sin(a) * 11], [Math.cos(a) * 18, Math.sin(a) * 18]], 3); }
    oval(c, '#1c1228', x + 1, y + 1, 9 * s, 9 * s); oval(c, col, x, y, 8 * s, 8 * s); rect(c, '#1c1228', x - 3 * s, y - 2 * s, 2, 3); rect(c, '#1c1228', x + 2 * s, y - 2 * s, 2, 3); stroke(c, '#1c1228', curve([[x - 4 * s, y + 3 * s], [x, y + 5 * s], [x + 4 * s, y + 3 * s]]), 1);
  }
  if (kind === 'bird') { go(curve([[-18, -6], [-8, -10], [0, 0], [9, -12], [20, -8]]), 5); go(curve([[-3, 0], [0, 6], [8, 8]]), 5); }
  if (kind === 'wave') go(curve([[-22, 0], [-14, -7], [-6, 2], [2, -7], [10, 2], [18, -7], [24, 0]]), 4);
};

// Bare concrete, pitted and stained.
function concrete(c, x0, y0, w, h, seed, base = '#a4a4b4') {
  rect(c, base, x0, y0, w, h);
  const r = rnd(seed);
  onto(c, () => {
    for (let i = 0; i < w * h / 190; i++) { const x = x0 + r() * w, y = y0 + r() * h, s = 3 + r() * 13; c.globalAlpha = 0.1; oval(c, r() > 0.5 ? '#ccd0dc' : '#70708c', x, y, s * 1.8, s * 0.7); }
    c.globalAlpha = 1;
    for (let i = 0; i < w * h / 130; i++) { const x = x0 + r() * w, y = y0 + r() * h, k = r(); if (k > 0.8) { rect(c, '#5c5c74', x, y, 2, 2); rect(c, '#d0d4e0', x + 1, y + 2, 2, 1); } else rect(c, k > 0.4 ? '#8c8ca0' : '#bcc0cc', x, y, 1 + k * 3, 1); }
  });
}

// ---------------------------------------------------------------- scene 0: hammer and chisel

const TIP = [258, 420], TALL = 560;            // where the chisel bites, in the tall picture of the Wall
const VIEW0 = 254;                             // how far down that picture the camera starts
const HITS = [650, 1450, 2250];

const bigWall = A => A.bake('c30w_big', W, TALL, c => {
  concrete(c, 0, 60, W, TALL, 4);
  for (const x of [112, 404]) { rect(c, '#585870', x, 60, 4, TALL); rect(c, '#d4d8e4', x + 4, 60, 2, TALL); rect(c, '#7c7c94', x - 2, 60, 2, TALL); }
  spray(c, 'FREIHEIT', 6, 330, 62, 24, ['#f0c030', '#f0c030', '#e84858', '#38a8e0'], 3);
  spray(c, 'FREI', 150, 154, 50, 18, ['#e870b0', '#58c878'], 8);
  doodle(c, 60, 250, 1.8, 'sun', '#f08030'); doodle(c, 440, 200, 2, 'heart', '#e83c50'); doodle(c, 60, 130, 1.6, 'bird', '#f4f0e8'); doodle(c, 330, 290, 1.5, 'wave', '#58c8c8'); doodle(c, 190, 486, 2, 'wave', '#8c60c8'); doodle(c, 420, 500, 2, 'heart', '#f0c030');
  onto(c, () => {       // the floodlight falls from the upper left
    for (let y = 60; y < TALL; y += 4) { c.globalAlpha = 0.18 + 0.2 * Math.abs(y - 350) / 350; rect(c, '#101440', 0, y, W, 4); }
    for (let i = 0; i < 9; i++) { c.globalAlpha = 0.05; oval(c, '#d8e8ff', 226, 388, 60 + i * 26, 46 + i * 18); c.globalAlpha = 0.09; poly(c, '#080a28', [[W, 60], [W, TALL], [W - 20 - i * 14, TALL], [W - i * 8, 60]]); }
    c.globalAlpha = 1;
  });
  for (let i = 0; i < 34; i++) rect(c, mix('#e0e8f4', '#3c3c5c', Math.abs(i - 9) / 25), 0, 38 + i, W, 1);       // the round pipe along the top
  rect(c, '#1c1830', 0, 37, W, 1); rect(c, '#1c1830', 0, 72, W, 2); for (const x of [112, 404]) rect(c, '#3c3c58', x, 38, 2, 34);
});

// The crack: a star round the chisel, a main line to the top, and branches off it.
const CRACK = (() => {
  const r = rnd(21), up = [TIP]; let [x, y] = TIP;
  while (y > 40) { y -= 9 + r() * 14; x += (r() - 0.5) * 26 + (250 - x) * 0.05; up.push([x, y]); }
  const out = [{ at: 0, p: up, w: 7 }];
  for (let i = 1; i < up.length - 1; i++) if (r() > 0.25) {
    const side = r() > 0.5 ? 1 : -1, p = [up[i]], n = 2 + r() * 4; let [a, b] = up[i];
    for (let j = 0; j < n; j++) { a += side * (7 + r() * 16); b -= r() * 18 - 5; p.push([a, b]); }
    out.push({ at: i / up.length, p, w: 3 });
  }
  for (let k = 0; k < 9; k++) {
    const a0 = k / 9 * Math.PI * 2 + 0.3, p = [TIP]; let [a, b] = TIP;
    for (let j = 0; j < 4; j++) { a += Math.cos(a0 + (r() - 0.5)) * (7 + r() * 9); b += Math.sin(a0 + (r() - 0.5)) * (7 + r() * 8); p.push([a, b]); }
    out.push({ star: 1 + k % 3, p, w: 4 });
  }
  return out;
})();
function crack(c, dy, star, climb, glow) {
  const line = (p, k, w) => {
    const n = k * (p.length - 1), i = Math.floor(n), q = p.slice(0, i + 1);
    if (i < p.length - 1 && n > i) q.push([p[i][0] + (p[i + 1][0] - p[i][0]) * (n - i), p[i][1] + (p[i + 1][1] - p[i][1]) * (n - i)]);
    if (q.length < 2) return;
    const s = q.map(([a, b]) => [a, b + dy]);
    stroke(c, '#d8dcec', s.map(([a, b]) => [a + 2, b + 1]), w + 1, 2); stroke(c, '#140c20', s, w, 1);
    if (glow > 0) stroke(c, mix('#5c78c8', '#f4faff', glow), s, Math.max(1, w * 0.55), 1);
  };
  for (const l of CRACK) {
    if (l.star) { if (star >= l.star) line(l.p, 1, l.w); } else if (climb > l.at) line(l.p, l.at ? clamp((climb - l.at) * 7) : climb, l.w);
  }
}

// A thick woollen mitten closed round a shaft at (x, y): one round shape and a
// thumb, no fingers to draw. The arm comes from the left when d is 1.
function mitten(sheet, [base, dark, light, band], x, y, { a = 0, d = 1, k = 1 }) {
  const P = place(x, y, a, d, k);
  sheet(g => {
    poly(g, base, curve(P([[-27, -13], [-14, -19], [2, -20], [13, -14], [16, 0], [13, 14], [1, 20], [-14, 19], [-27, 13]]), true));
    onto(g, () => {
      poly(g, dark, curve(P([[-30, 8], [-10, 11], [8, 8], [20, -2], [20, 26], [-30, 26]]), true));
      for (let i = 0; i < 5; i++) stroke(g, i % 2 ? dark : light, curve(P([[-9 + i * 5, -22], [-6 + i * 5, 0], [-9 + i * 5, 22]])), 1);
      stroke(g, band, curve(P([[-16, -24], [-13, 0], [-16, 24]])), 5 * k); stroke(g, light, curve(P([[-10, -15], [2, -16], [10, -10]])), 3, 1);
    });
  });
  sheet(g => { const p = P([[-13, -12], [-2, -15], [8, -11]]); limbs(g, base, p, 13 * k, 11 * k); onto(g, () => { stroke(g, light, p.map(([u, v]) => [u - 1, v - 3]), 2, 1); stroke(g, dark, p.map(([u, v]) => [u + 1, v + 5]), 2); }); });
}
const WOOL_A = ['#e8b840', '#a87428', '#ffe490', '#f8f0e0'], WOOL_B = ['#4c9c6c', '#2c6450', '#90d498', '#f8f0e0'];
const BUTT = [204, 372 - VIEW0], BITE = [TIP[0], TIP[1] - VIEW0], DRIVE = Math.atan2(BITE[1] - BUTT[1], BITE[0] - BUTT[0]);

const chiselArm = A => A.bake('c30w_chisel', W, H, c => {
  const sheet = sheetOf(c, W, H), P = place(BUTT[0], BUTT[1], DRIVE), k = 0.46;
  const gx = BUTT[0] + (BITE[0] - BUTT[0]) * k, gy = BUTT[1] + (BITE[1] - BUTT[1]) * k, a = DRIVE - Math.PI / 2, far = v => [gx - Math.cos(a) * v, gy - Math.sin(a) * v];
  sleeve(sheet, [[60, 330], far(96), far(40)], 62, 42, '#a83444');
  sheet(g => { poly(g, '#8c98b4', P([[-4, -7], [44, -6], [64, -5], [74, 0], [64, 5], [44, 6], [-4, 7]])); onto(g, () => { poly(g, '#d8e4f8', P([[-4, -7], [64, -5], [74, 0], [60, -1], [-4, -3]])); poly(g, '#4c5674', P([[-4, 3], [60, 2], [66, 6], [-4, 8]])); }); });
  cuff(sheet, ...far(38), a, 42, '#a83444', '#e8c878');
  mitten(sheet, WOOL_A, gx, gy, { a, k: 1.15 });
});

// The hammer and the arm that swings it, turned about a shoulder off the picture.
const SWING = [0, 0.1, 0.24, 0.4];
const swingArm = (A, i) => A.bake('c30w_swing' + i, W, H, c => {
  const sheet = sheetOf(c, W, H), PIV = [440, -60], th = SWING[i];
  const S = pts => pts.map(([x, y]) => { const u = x - PIV[0], v = y - PIV[1]; return [PIV[0] + u * Math.cos(th) - v * Math.sin(th), PIV[1] + u * Math.sin(th) + v * Math.cos(th)]; });
  const Q = place(BUTT[0], BUTT[1], DRIVE), up = v => Q([[-17, -v]])[0], a = DRIVE + th;
  const [hx, hy] = up(74), wrist = v => [hx + Math.cos(DRIVE) * v, hy + Math.sin(DRIVE) * v - v * 0.5];
  sleeve(sheet, S([[560, -40], [400, 74], wrist(42)]), 70, 46, '#3c5c94');
  sheet(g => { const p = S([up(0), up(98)]); stroke(g, '#9c6438', p, 12, 11); onto(g, () => { stroke(g, '#d89c60', p.map(([x, y]) => [x - 3, y - 2]), 2); stroke(g, '#643820', p.map(([x, y]) => [x + 4, y + 3]), 2); }); });
  sheet(g => {
    poly(g, '#6c7894', S(Q([[-34, -17], [-30, -20], [-6, -18], [-1, -14], [-1, 14], [-6, 18], [-30, 20], [-34, 17]])));
    onto(g, () => { poly(g, '#c4d0e8', S(Q([[-36, -22], [0, -20], [0, -10], [-36, -11]]))); poly(g, '#3c4460', S(Q([[-36, 8], [0, 8], [0, 22], [-36, 22]]))); stroke(g, '#f0f6ff', S(Q([[-7, -18], [-7, 18]])), 2); });
  });
  cuff(sheet, ...S([wrist(40)])[0], a + Math.PI - 0.4, 44, '#3c5c94', '#e8b868');
  mitten(sheet, WOOL_B, ...S([[hx, hy]])[0], { a, d: -1, k: 1.25 });
});

// ---------------------------------------------------------------- scene 1: the slab comes down

const GAP = [190, 290], TOP = 88, FOOT = 206, DUST = ['#4c4c70', '#8488ac', '#c0c8e4', '#f4f8ff'];

function night(c) {
  wash(c, ['#060820', '#101a44', '#24306c', '#48508c'], 0, 170);
  const r = rnd(3);
  for (let i = 0; i < 150; i++) rect(c, r() > 0.85 ? '#fff4d0' : '#7c8cc0', r() * W, r() * r() * 120, 1, 1);
  for (let i = 0; i < 10; i++) {          // East Berlin: blocks of flats and the tall television tower
    const x = i * 52 - 14, h = 36 + (i * 37) % 34, b = 150;
    rect(c, '#141a3c', x, b - h, 48, h); rect(c, '#202a54', x, b - h, 33, h); rect(c, '#3c4880', x, b - h, 48, 1); rect(c, '#141a3c', x + 8 + i % 3 * 9, b - h - 6, 7, 6);
    for (let y = b - h + 5; y < b; y += 7) for (let k = 3; k < 45; k += 6) rect(c, r() > 0.68 ? (r() > 0.4 ? '#ffd078' : '#b8c8f0') : '#0e1430', x + k, y, 3, 4);
  }
  stroke(c, '#202a54', [[396, 150], [396, 20]], 6, 2); stroke(c, '#48548c', [[394, 150], [395, 20]], 2, 1); oval(c, '#34407c', 396, 52, 8, 7); oval(c, '#7c8cc8', 393, 49, 4, 3);
  for (let i = 0; i < 5; i++) rect(c, '#ffd078', 390 + i * 3, 54, 1, 2);
  rect(c, '#ff5050', 395, 17, 3, 3);
  for (const x of [60, 336]) {
    rect(c, '#101430', x, 56, 5, 100); rect(c, '#3c4880', x, 56, 1, 100); rect(c, '#101430', x - 12, 48, 28, 10);
    for (let i = 0; i < 3; i++) rect(c, '#f8fcff', x - 9 + i * 9, 50, 6, 6);
    bloom(c, x + 2, 53, 44, 24, '#c8dcff', 0.07);
  }
}

function slabs(c, x0, x1, seed) {
  const L = x0 < 100;
  layer(c, g => {
    concrete(g, x0, TOP, x1 - x0, FOOT - TOP, seed, '#a0a0b4');
    if (L) { spray(g, 'FREI', 14, 118, 36, 14, ['#f0c030', '#e84858', '#38a8e0'], 5); doodle(g, 160, 192, 1, 'wave', '#e870b0'); } else { doodle(g, 336, 146, 2.1, 'heart', '#e83c50'); doodle(g, 432, 140, 1.6, 'sun', '#f0c030'); doodle(g, 384, 188, 1.2, 'bird', '#f4f0e8'); doodle(g, 320, 192, 1, 'wave', '#58c878'); }
    for (let x = L ? 90 : 390; x < x1; x += 100) { rect(g, '#50506c', x, TOP, 3, 130); rect(g, '#ccd0e0', x + 3, TOP, 1, 130); }
    onto(g, () => {
      for (let y = TOP; y < FOOT; y += 3) { g.globalAlpha = 0.18 + 0.4 * (y - TOP) / 118; rect(g, '#0e1038', x0, y, x1 - x0, 3); }
      for (let i = 0; i < 6; i++) { g.globalAlpha = 0.07; rect(g, '#e0ecff', L ? x1 - 8 * i - 6 : x0, TOP, 8 * i + 6, 130); }
      g.globalAlpha = 1;
    });
    for (let i = 0; i < 13; i++) rect(g, mix('#e4ecf8', '#34345c', Math.abs(i - 3) / 10), x0, TOP - 8 + i, x1 - x0, 1);
  }, INK);
}

// The middle slab as it tips toward us, k 0 (upright) to 1 (flat on the ground).
function falling(c, k) {
  const th = k * Math.PI / 2, y = FOOT - 120 * Math.cos(th) + 66 * Math.sin(th), w = 50 * (1 + 0.75 * Math.sin(th)), x0 = 240 - w, x1 = 240 + w, front = th < 0.95;
  const q = ([u, v]) => { const l = x0 + (GAP[0] - x0) * v, r = x1 + (GAP[1] - x1) * v; return [l + (r - l) * u, y + (FOOT - y) * v]; };
  poly(c, INK, [[GAP[0] - 1, FOOT], [x0 - 2, y - 8], [x1 + 2, y - 8], [GAP[1] + 1, FOOT]]);
  poly(c, front ? '#8c8ca4' : '#c8d4ec', [[GAP[0] + 1, FOOT], [x0, y], [x1, y], [GAP[1] - 1, FOOT]]); poly(c, front ? '#c8d0e4' : '#6c6c88', [[x0, y], [x0 + 2, y - 7], [x1 - 2, y - 7], [x1, y]]);
  if (front) for (const [p, col, w] of [[[[0.08, 0.28], [0.08, 0.72]], '#e870b0'], [[[0.08, 0.5], [0.26, 0.5]], '#e870b0'], [[[0.26, 0.28], [0.26, 0.72]], '#e870b0'], [[[0.5, 0.28], [0.37, 0.28], [0.37, 0.72], [0.5, 0.72]], '#58c878'], [[[0.37, 0.5], [0.48, 0.5]], '#58c878'], [[[0.63, 0.28], [0.63, 0.72]], '#f0c030'], [[[0.73, 0.28], [0.95, 0.28]], '#38a8e0'], [[[0.84, 0.28], [0.84, 0.72]], '#38a8e0']].flatMap(([p, col]) => [[p, '#1c1228', 11], [p, col, 7]]).sort((a, b) => b[2] - a[2])) stroke(c, col, p.map(q), w);
  const split = [[0.56, 0], [0.48, 0.2], [0.6, 0.4], [0.5, 0.62], [0.58, 0.82], [0.52, 1]].map(q);
  if (front) stroke(c, '#140c20', split, 4); if (front) stroke(c, '#eef6ff', split, 2);
}

// ---------------------------------------------------------------- scene 2: the gap, up close

const gapPicture = c => {
  wash(c, ['#7c98d8', '#b8ccf4', '#eef4ff'], 0, 190); bloom(c, 240, 110, 170, 120, '#ffffff', 0.16, 7);
  for (let i = 0; i < 6; i++) { const x = 100 + i * 50, h = 50 + (i * 31) % 40; c.globalAlpha = 0.35; rect(c, '#7c94cc', x, 170 - h, 44, h); for (let y = 176 - h; y < 166; y += 9) for (let k = 5; k < 40; k += 9) rect(c, '#fff4d0', x + k, y, 4, 4); c.globalAlpha = 1; }
  rect(c, '#8c9cc8', 0, 178, W, 92);
  for (const [x0, e] of [[-10, 92], [388, W + 10]]) layer(c, g => {        // the broken ends of the slabs, near and tall
    const L = x0 < 0, edge = [], r = rnd(L ? 5 : 9);
    for (let y = -6; y <= H + 22; y += 22) edge.push([(L ? e : x0) + (r() - 0.5) * 18, y]);
    poly(g, '#7c7c98', [[L ? x0 : e, -10], ...edge, [L ? x0 : e, H + 10]]);
    onto(g, () => {
      concrete(g, x0, 0, e - x0, H, L ? 4 : 7, '#7c7c98');
      if (L) { doodle(g, 30, 74, 2, 'heart', '#c83850'); doodle(g, 24, 170, 1.8, 'wave', '#e8b830'); } else { doodle(g, 448, 80, 2, 'sun', '#e8b830'); doodle(g, 444, 180, 1.7, 'bird', '#f4f0e8'); }
      for (let i = 0; i < 5; i++) { g.globalAlpha = 0.16; rect(g, '#141844', L ? x0 : x0 + 24 + i * 10, 0, L ? 78 - i * 10 : 100, H); }
      g.globalAlpha = 1; stroke(g, '#b8bcd4', edge.map(([a, b]) => [a + (L ? -8 : 8), b]), 8); stroke(g, '#eef6ff', edge.map(([a, b]) => [a + (L ? -2 : 2), b]), 5);
    });
    for (const y of [58, 128, 196]) stroke(g, '#6c4434', curve([[L ? e - 4 : x0 + 4, y], [L ? e + 12 : x0 - 12, y - 4], [L ? e + 22 : x0 - 20, y + 8]]), 3, 2);
  }, INK);
};

// ---------------------------------------------------------------- the shot

const DARK = { skin: '#b07c68', hair: '#4a2c1c' };
const FRONT = [
  ['a', { hat: 'beanie', hatCol: '#c83040', scarf: '#e8c050', coat: '#4c70a4', act: 'cheer' }, 1, -18, 146], ['b', { do: 'long', hair: '#d89c40', coat: '#8c3050', act: 'cheer' }, 1, 42, 160],
  ['c', { do: 'short', hair: '#2c1c20', coat: '#4c6048', act: 'lift', beard: 1 }, 1, 100, 166], ['d', { hat: 'cap', hatCol: '#4c4454', coat: '#6c5840', scarf: '#58a0c8', act: 'cheer' }, -1, 296, 158],
  ['e', { do: 'bun', hair: '#7c3c24', coat: '#3c7c80', act: 'wave' }, -1, 372, 144]];

export function wall(A) {
  const R = reel(A);
  let line = -1, struck = 0;

  const big = R.img(0, bigWall(A), 0, -VIEW0);
  const climbed = t => glide(span(t, 2500, 3700)), dyOf = t => Math.round(-VIEW0 + VIEW0 * climbed(t));
  R.live(0, (c, f, t) => {
    const dy = dyOf(t), star = HITS.filter(h => t >= h).length, run = span(t, 2300, 3650);
    if (dy > -60) {
      rect(c, '#101a44', 0, 0, W, 38 + dy); const r = rnd(3); for (let i = 0; i < 40; i++) rect(c, '#8c9cd0', r() * W, r() * 37 + dy, 1, 1);
      rays(c, f, 250, 60 + dy, 9, 160, '#c8dcff', 0.2 * run, -Math.PI, 0);
    }
    crack(c, dy, star, run, run);
    if (run > 0) {
      const p = CRACK[0].p, [x, y] = p[Math.floor(run * (p.length - 1))]; bloom(c, x, y + dy, 26, 26, '#d8e8ff', 0.1 * (run < 1 ? 1.6 : 0.8));
      for (let i = 0; i < 10; i++) { const u = ((f * 2 + i * 5) % 12) / 12; rect(c, i % 2 ? '#ffffff' : '#a8a8bc', x + Math.sin(i * 2.4) * u * 34, y + dy + u * u * 46 + (i % 3) * 8, 3 - u * 2, 3 - u * 2); }
    }
  });
  const chis = R.img(0, chiselArm(A)), swing = R.img(0, swingArm(A, 3));
  R.live(0, (c, f, t) => {
    const dy = dyOf(t) + VIEW0, [bx, by] = BITE;
    for (const h of HITS) {
      const k = (t - h) / 620; if (k < 0 || k > 1) continue;
      burst(c, k, bx, by + dy, { kind: 'thud', r: 20, dir: -0.6, seed: h, cols: ['#585870', '#8c8ca4', '#c0c4d4', '#f0f4ff'] });
      for (let i = 0; i < 20; i++) {
        const a = i * 2.39, v = 40 + (i * 31) % 70, x = bx + Math.cos(a) * v * k * 1.5, y = by + dy + Math.sin(a) * v * k + k * k * 90, s = 5 * (1 - k * 0.6) * (0.5 + (i % 3) * 0.3);
        poly(c, '#1c1228', [[x - s - 1, y], [x, y - s - 1], [x + s + 1, y + 1], [x + 1, y + s + 1]]); poly(c, ['#c4c8d8', '#f0c030', '#e84858', '#8c8ca4', '#38a8e0'][i % 5], [[x - s, y], [x, y - s], [x + s, y + 1], [x + 1, y + s]]);
      }
      if (k < 0.3) {
        const L = 40 * (1 - k * 2), [x, y] = [BUTT[0] - 2, BUTT[1] + dy];
        for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + 0.2, l = L * (i % 2 ? 0.6 : 1); stroke(c, i % 2 ? '#ffe080' : '#ffffff', [[x, y], [x + Math.cos(a) * l, y + Math.sin(a) * l]], 5, 1); }
        bloom(c, x, y, 50, 40, '#fff4d0', 0.12);
      }
    }
  });

  R.img(1, () => A.bake('c30w_night', W, H, night));
  R.live(1, (c, f) => {
    for (const [x, ph] of [[62, 0], [338, 2.4]]) { const a = Math.sin(f / 20 + ph) * 0.5 - 1.6; c.globalAlpha = 0.1; poly(c, '#e8f0ff', [[x, 53], [x + Math.cos(a - 0.1) * 300, 53 + Math.sin(a - 0.1) * 300], [x + Math.cos(a + 0.1) * 300, 53 + Math.sin(a + 0.1) * 300]]); c.globalAlpha = 1; }
    for (let i = 0; i < 17; i++) { const x = 8 + i * 29 + (i % 3) * 5; if (x > GAP[0] - 14 && x < GAP[1] + 14) continue; little(c, x, TOP - 6, 1.25 + (i % 3) * 0.12, f, i, { up: i % 4 !== 1, still: 1, dark: 0.22, rim: '#d8e8ff', side: x < 240 ? 1 : -1 }); }
    for (const [i, x] of [34, 120, 322, 398, 452].entries()) { for (let k = 0; k < 7; k++) { const a = f * 1.3 + k * 2.4 + i, d = 2 + (f * 3 + k * 5) % 7; rect(c, k % 2 ? '#fff0a0' : '#ffb040', x + Math.cos(a) * d, TOP - 50 + Math.sin(a) * d, 1, 1); } rect(c, '#ffffff', x, TOP - 50, 2, 2); }
  });
  R.img(1, () => A.bake('c30w_slabs', W, H, c => {
    rect(c, '#20203c', 0, FOOT - 2, W, H); const r = rnd(8); for (let i = 0; i < 260; i++) rect(c, r() > 0.5 ? '#34345a' : '#141430', r() * W, FOOT + r() * 64, 3 + r() * 9, 1);
    slabs(c, -10, GAP[0], 5); slabs(c, GAP[1], W + 10, 11); rect(c, '#0c0c24', 0, FOOT - 1, GAP[0], 3); rect(c, '#0c0c24', GAP[1], FOOT - 1, W, 3);
  }));
  R.live(1, (c, f, t) => {
    const k = Math.pow(span(t, 350, 1250), 2.3), open = span(t, 600, 1300), [a, b] = GAP;
    if (k > 0) {                // the light behind, and the torn edges
      rect(c, '#c8dcff', a, TOP - 8, 100, FOOT - TOP + 8); rect(c, '#eef6ff', a + 12, TOP - 8, 76, FOOT - TOP + 8); rect(c, '#ffffff', a + 28, TOP - 8, 44, FOOT - TOP + 8);
      poly(c, '#8c8ca8', [[a, TOP - 8], [a + 7, TOP + 10], [a + 3, TOP + 40], [a + 9, TOP + 70], [a + 4, FOOT], [a, FOOT]]); poly(c, '#8c8ca8', [[b, TOP - 8], [b - 5, TOP + 22], [b - 9, TOP + 50], [b - 3, TOP + 84], [b - 8, FOOT], [b, FOOT]]);
      for (const [x, y, l] of [[a + 4, TOP + 26, 14], [a + 6, TOP + 60, 9], [b - 5, TOP + 36, -13], [b - 6, TOP + 72, -8]]) stroke(c, '#5c3c30', curve([[x, y], [x + l * 0.6, y - 2], [x + l, y + 5]]), 2, 1);       // bent steel rods
    }
    if (k < 1) {
      falling(c, k);
      if (!k) { for (const x of GAP) stroke(c, '#eef6ff', [[x, TOP - 8], [x, FOOT]], 2); bloom(c, 240, 140, 80, 80, '#d8e8ff', 0.05); }
    } else {
      poly(c, INK, [[188, FOOT + 1], [292, FOOT + 1], [330, 266], [150, 266]]); poly(c, '#8c94b4', [[190, FOOT + 3], [290, FOOT + 3], [326, 264], [154, 264]]);
      for (const p of [[[230, 208], [236, 226], [222, 240], [232, 264]], [[236, 226], [262, 236], [300, 238]]]) stroke(c, '#3c3c5c', p, 3, 2);
    }
    if (open > 0) { rays(c, f, 240, 150, 16, 420, '#e8f2ff', 0.17 * open); bloom(c, 240, 150, 170, 120, '#dce8ff', 0.05 * open, 7); }
    if (t > 1700) [...Array(6).keys()].map(i => [(t - 1700) / 5200 - i / 6, i]).filter(([u]) => u > 0).map(([u, i]) => [u % 1, i]).sort((p, q) => p[0] - q[0]).forEach(([u, i]) => {
      const g = u * u; little(c, 240 + Math.sin(i * 2.7) * (12 + g * 110), FOOT - 2 + g * 62, 1.5 + g * 1.7, f, i + 3, { dark: 0.72 - g * 0.35, night: '#1c2450', rim: '#eef6ff', side: i % 2 ? 1 : -1, up: i % 3 === 1 });
    });
    landing(c, (t - 1180) / 1900, 240, 236, { w: 190, cols: DUST }); burst(c, (t - 1180) / 1300, 186, 236, { kind: 'thud', r: 40, seed: 2, cols: DUST }); burst(c, (t - 1230) / 1400, 298, 238, { kind: 'thud', r: 42, seed: 5, cols: DUST });
  });
  const near = FRONT.map(([n, o, dir, x, y]) => ({ o: { ...DARK, ...o }, n, dir, im: R.img(1, () => modern(A, 'w' + n, { ...DARK, ...o }, dir, 0, '#e8f2ff'), x, y) }));
  R.live(1, (c, f, t) => { const r = rnd(4); c.globalAlpha = 0.7 * span(t, 900, 1500); for (let i = 0; i < 40; i++) rect(c, '#f4f8ff', (r() * W + f * (0.4 + r())) % W, (r() * H - f * r() * 1.4 + 5400) % H, 1 + i % 2, 1); c.globalAlpha = 1; });

  R.img(2, () => A.bake('c30w_gap', W, H, gapPicture));
  R.live(2, (c, f) => { for (let i = 0; i < 9; i++) little(c, 116 + i * 31, 186 + (i % 3) * 5, 1.5 + (i % 3) * 0.2, f, i + 2, { up: i % 2 === 0, dark: 0.45, night: '#a8bce8' }); rays(c, f, 240, 60, 14, 330, '#ffffff', 0.16); });
  const LIT = { light: '#ffffff' }, her = R.img(2, () => west(A, [0, 0], LIT), -40, 44), him = R.img(2, () => east(A, [0, 0], LIT, true), 320, 36);
  R.live(2, (c, f) => { const r = rnd(12); c.globalAlpha = 0.8; for (let i = 0; i < 46; i++) rect(c, i % 3 ? '#ffffff' : '#ffe8b0', (r() * W + Math.sin(f / 9 + i) * 8 + f * 0.5 * r() + W) % W, (r() * H + f * (0.5 + r())) % H, 1 + i % 2, 1 + i % 2); c.globalAlpha = 1; });

  return {
    tick(t, say) {
      if (say.line >= 1 && line < 0) { line = t; if (R.cut(2, t)) A.scene.cameras.main.flash(380, 235, 244, 255); }
      if (R.on === 0 && t > 3950 && R.cut(1, t)) A.scene.cameras.main.flash(200, 235, 244, 255);
      R.now = t; const s = t - R.since;
      if (R.on === 0) {
        const dy = dyOf(s); big.setY(dy); chis.setY(dy + VIEW0); swing.setPosition(Math.round(520 * glide(span(s, 2390, 2620))), dy + VIEW0);
        const n = HITS.find(h => s < h + 160) ?? 1e9, gap = n - s; swing.setTexture(swingArm(A, gap > 5000 ? 2 : gap < 0 ? 0 : gap < 60 ? 1 : gap < 130 ? 2 : 3));
        const last = HITS.filter(h => s >= h).pop(), q = last ? Math.max(0, 1 - (s - last) / 320) : 0, rum = s > 2450 ? 1.5 : 0, up = climbed(s);
        look(A, 1.06 + 0.16 * glide(s / 2400) - 0.16 * up, BITE[0], BITE[1] - 40 * up, Math.sin(s) * (5 * q + rum), Math.cos(s * 1.4) * (4 * q + rum));
        const hits = HITS.filter(h => s >= h).length; if (hits > struck) { struck = hits; A.scene.cameras.main.shake(140, 0.005); }
      } else if (R.on === 1) {
        near.forEach((m, i) => m.im.setTexture(modern(A, 'w' + m.n, m.o, m.dir, (Math.floor(s / 110) + i * 3) % 8, '#e8f2ff')));
        const q = s > 1180 ? Math.max(0, 1 - (s - 1180) / 700) : 0; look(A, 1.22 - 0.18 * glide(s / 1500) + 0.1 * glide((s - 2600) / 7000), 240, 130, Math.sin(s) * 7 * q, Math.cos(s * 1.3) * 5 * q);
      } else {
        const come = glide(s / 1500), a = talkFace(s, false, 0), b = talkFace(s, false, 4), joy = s > 1500 ? 2 : 0;
        her.setTexture(west(A, [joy, a[1]], LIT)).setPosition(Math.round(-44 + 88 * come), 46 + Math.round(Math.sin(s / 520) * 1.6));
        him.setTexture(east(A, [joy, b[1]], { ...LIT, tear: s > 2300 ? 1 : 0 }, true)).setPosition(Math.round(324 - 86 * come), 38 + Math.round(Math.sin(s / 480 + 2) * 1.6));
        look(A, 1 + 0.13 * glide(s / 6500), 240, 120);
      }
    }
  };
}

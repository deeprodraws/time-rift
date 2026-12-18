// Chapter 1's opening as three animated shots: the band at its rock shelter above
// the Pecos River, the young woman who makes fire with a yucca stalk (textbook
// Figure 1.1) and the rift over the canyon. The people drawn here (figure) are
// also used by ch2.js. Original art, painted in code. See src/core/anime.js for
// the brushes and kit.js for the shared pieces.

import { W, H } from '../config.js';
import { rect, poly, oval, blob, curve, stroke, onto, rnd, wash, mix } from '../core/anime.js';
import { cloud, thread, plume } from './smoke.js';
import { INK, ease, zoomTo, talkFace, riftTear, heroParty, eyes } from './kit.js';
import { tiny, folkFrame, elder, keeper, gatherer, hunter, fireMaker, elderBig } from './ch1people.js';
import { layer } from './ch2cityfolk.js';

// ---------------------------------------------------------------- people, any size

// The joint between a and b for two bones l1 and l2. bend picks which side.
function joint(a, b, l1, l2, bend) {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const d = Math.max(0.01, Math.min(Math.hypot(dx, dy), l1 + l2 - 0.01));
  const k = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - k * k));
  const ux = dx / Math.hypot(dx, dy || 0.001), uy = dy / Math.hypot(dx, dy || 0.001);
  return [a[0] + ux * k - uy * h * bend, a[1] + uy * k + ux * h * bend];
}

// A rounded, tapering piece from a to b.
function capsule(c, col, [ax, ay], [bx, by], w0, w1) {
  const d = Math.hypot(bx - ax, by - ay) || 1, nx = -(by - ay) / d, ny = (bx - ax) / d;
  poly(c, col, [[ax + nx * w0 / 2, ay + ny * w0 / 2], [bx + nx * w1 / 2, by + ny * w1 / 2], [bx - nx * w1 / 2, by - ny * w1 / 2], [ax - nx * w0 / 2, ay - ny * w0 / 2]]);
  oval(c, col, ax, ay, w0 / 2, w0 / 2); oval(c, col, bx, by, w1 / 2, w1 / 2);
}

// An outlined limb with a lit edge.
export function limb(c, pts, w0, w1, col, hi) {
  const at = i => w0 + (w1 - w0) * i / (pts.length - 1);
  if (w0 < 4) { stroke(c, INK, pts, w0 + 2, w1 + 2); stroke(c, col, pts, w0, w1); return; }
  for (let i = 1; i < pts.length; i++) capsule(c, INK, pts[i - 1], pts[i], at(i - 1) + 2.4, at(i) + 2.4);
  for (let i = 1; i < pts.length; i++) capsule(c, col, pts[i - 1], pts[i], at(i - 1), at(i));
  if (hi) stroke(c, hi, pts.map(([a, b]) => [a - w0 * 0.2, b - w0 * 0.2]), 1);
}

function shape(c, col, pts) {
  stroke(c, INK, [...pts, pts[0]], 2);
  poly(c, col, pts);
}

const scratch = [];
function sheet(n, w, h) {
  const k = scratch[n] || (scratch[n] = document.createElement('canvas'));
  if (k.width < w) k.width = w;
  if (k.height < h) k.height = h;
  const c = k.getContext('2d', { willReadFrequently: true });
  c.globalCompositeOperation = 'source-over';
  c.clearRect(0, 0, k.width, k.height);
  return [k, c];
}

// Lays a finished body over the picture with one outline round all of it.
function stamp(c, body, ox, oy, n = 1) {
  const [ink, k] = sheet(n, body.width, body.height);
  k.drawImage(body, 0, 0);
  k.globalCompositeOperation = 'source-in';
  k.fillStyle = INK; k.fillRect(0, 0, ink.width, ink.height);
  for (const [a, d] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) c.drawImage(ink, ox + a, oy + d);
  c.drawImage(body, ox, oy);
}

// Several shapes painted as one thing, such as an arm with its sleeve and hand.
function solid(c, paint) {
  const [body, b] = sheet(2, W, H);                  // full picture size, so its own canvases
  paint(b);
  stamp(c, body, 0, 0, 3);
}

// A whole person with their feet on the ground at (x, y). s = 1 is 100 pixels
// tall, about four heads, like the game's own heroes. The body is painted as one
// piece and outlined once, so it reads as a person and not as jointed parts.
// p is the pose, x toward where they face, y upward:
// { face: 1 or -1, hip, lean, near/far: feet, hand/back: hands, talk, blink, up }.
export function figure(c, x, y, s, o, p = {}) {
  const dir = p.face ?? 1, hipY = p.hip ?? 44, lean = p.lean ?? 0, breath = p.breath ?? 0;
  const bw = Math.ceil(170 * s) + 12, bh = Math.ceil(165 * s) + 20;
  const [body, b] = sheet(0, bw, bh);
  const ox = Math.round(x - bw / 2), oy = Math.round(y - bh + 10);       // where the sheet lands
  const X = u => x + dir * u * s - ox, Y = v => y - v * s - oy, P = ([u, v]) => [X(u), Y(v)];
  const W1 = v => Math.max(1, v * s);
  const hip = [p.hipX ?? 0, hipY], chest = [hip[0] + lean, hipY + 26 + breath];
  const head = [chest[0] + lean * 0.3 + 1, chest[1] + 15 + breath * 0.5];
  const near = p.near ?? [7, 0], far = p.far ?? [-7, 0];
  const hand = p.hand ?? [chest[0] + 10, hipY - 1], back = p.back ?? [chest[0] - 7, hipY - 1];
  const dark = (col, k = 0.3) => mix(col, '#2a1440', k), light = (col, k = 0.28) => mix(col, '#fff0d0', k);
  const boot = o.boot ?? '#6a4a30', legCol = o.legs ?? o.skin;
  const run = (col, pts, ws) => { for (let i = 1; i < pts.length; i++) capsule(b, col, P(pts[i - 1]), P(pts[i]), W1(ws[i - 1]), W1(ws[i])); };
  const fill = (col, pts) => poly(b, col, pts.map(P));
  const soft = (col, pts) => blob(b, col, pts.map(P));
  const line = (col, pts, w = 1) => stroke(b, col, pts.map(P), w);

  const arm = (to, z) => {
    const col = z > 0 ? o.top : dark(o.top), skin = z > 0 ? o.skin : dark(o.skin, 0.22);
    const sh = [chest[0] + z * 4, chest[1] - 4];
    const el = joint(sh, to, 14, 14, p.elbow ?? -1);
    const wrist = [el[0] + (to[0] - el[0]) * 0.62, el[1] + (to[1] - el[1]) * 0.62];
    if (z > 0) run(dark(o.top, 0.5), [sh, el, wrist], [12.5, 10.5, 9.5]);      // a fold of shadow, not a black line
    run(col, [sh, el, wrist], [11, 9, 8]);
    run(skin, [wrist, to], [6, 5.5]);
    oval(b, skin, X(to[0]), Y(to[1]), W1(3.8), W1(3.6));
    if (z > 0) line(light(o.top), [[sh[0] + 1, sh[1] + 3], [el[0] + 1, el[1] + 3]], 1);
  };
  const leg = (foot, z) => {
    const col = z > 0 ? legCol : dark(legCol), shoe = z > 0 ? boot : dark(boot, 0.4);
    const top = [hip[0] + z * 3, hip[1]], ankle = [foot[0], foot[1] + 6];
    const knee = joint(top, ankle, 20, 20, 1);
    if (z > 0) run(dark(legCol, 0.45), [top, knee, ankle], [14, 11.5, 9.5]);
    run(col, [top, knee, ankle], [12.5, 10, 8]);
    soft(shoe, [[foot[0] - 5, foot[1] + 9], [foot[0] + 3, foot[1] + 9], [foot[0] + 9, foot[1] + 4], [foot[0] + 9, foot[1]], [foot[0] - 5, foot[1]]]);
    if (z > 0) line(light(boot), [[foot[0] - 3, foot[1] + 8], [foot[0] + 3, foot[1] + 8]], 1);
    return knee;
  };

  // hair that falls behind the shoulders
  if (o.style === 'long') soft(dark(o.hair, 0.2), [[head[0] - 2, head[1] + 10], [head[0] - 13, head[1] + 4], [head[0] - 14, head[1] - 17], [head[0] - 6, head[1] - 20], [head[0] + 1, head[1] - 8]]);
  if (!p.noBackArm) arm(back, -1);
  const kf = leg(far, -1);
  const kn = leg(near, 1);
  // the body: a tunic to the thigh, or a long robe over the knees
  const drop = (k, v) => [hip[0] + (k[0] - hip[0]) * v, hip[1] + (k[1] - hip[1]) * v];
  const long = o.robe ? 1.3 : 0.55;
  const hemF = drop(kf, long), hemN = drop(kn, long);
  const fwd = hemF[0] > hemN[0] ? hemF : hemN, aft = fwd === hemF ? hemN : hemF;
  const coat = [[chest[0] - 8, chest[1] + 3], [chest[0] + 7, chest[1] + 3], [chest[0] + 11, chest[1] - 6], [hip[0] + 8, hip[1] + 4],
    [fwd[0] + 8, fwd[1]], [(fwd[0] + aft[0]) / 2, (fwd[1] + aft[1]) / 2 - 2], [aft[0] - 8, aft[1]], [hip[0] - 10, hip[1] + 4], [chest[0] - 12, chest[1] - 6]];
  fill(o.top, coat);
  fill(dark(o.top), [[chest[0] - 8, chest[1] + 1], [chest[0] - 2, chest[1] - 4], [hip[0] - 3, hip[1]], [aft[0] - 1, aft[1] + 1], [aft[0] - 7, aft[1] + 1], [hip[0] - 9, hip[1] + 4], [chest[0] - 11, chest[1] - 6]]);
  line(light(o.top), [[chest[0] + 7, chest[1] - 4], [hip[0] + 5, hip[1] + 5]]);
  line(dark(o.top, 0.45), [[aft[0] - 7, aft[1] + 2], [(fwd[0] + aft[0]) / 2, (fwd[1] + aft[1]) / 2], [fwd[0] + 7, fwd[1] + 2]], W1(2));
  if (o.belt) { line(o.belt, [[hip[0] - 9, hip[1] + 6], [hip[0] + 8, hip[1] + 6]], W1(4)); line(light(o.belt), [[hip[0] + 1, hip[1] + 7], [hip[0] + 7, hip[1] + 7]]); }
  if (o.collar) line(o.collar, [[chest[0] - 4, chest[1] + 3], [chest[0] + 3, chest[1] - 7], [chest[0] + 7, chest[1] + 2]], W1(3));
  if (o.spots) for (let i = 0; i < 7; i++) rect(b, o.spots, X(chest[0] - 5 + (i * 5) % 11), Y(chest[1] - 6 - (i * 7) % 20), W1(2), W1(2));

  // neck and head, turned three quarters toward where they face
  const hx = head[0], hy = head[1], up = p.up ?? 0;
  run(dark(o.skin, 0.25), [[chest[0] + 1, chest[1] + 1], [hx, hy - 8]], [8, 8]);
  oval(b, o.skin, X(hx), Y(hy + 0.5), W1(11.5), W1(11.5));
  soft(o.skin, [[hx - 7, hy - 3], [hx + 11, hy - 1], [hx + 10, hy - 8], [hx + 3, hy - 12.5], [hx - 4, hy - 10]]);
  oval(b, mix(o.skin, '#e05858', 0.28), X(hx + 6), Y(hy - 5), W1(2.6), W1(1.7));
  rect(b, o.skin, X(hx + 11) - W1(1), Y(hy - 0.5 + up), W1(2.2), W1(2.6));
  const eye = (u, wide) => {
    if (p.blink) { line('#24102a', [[u - wide / 2, hy], [u + wide / 2, hy]], 1); return; }
    const w = W1(wide), h = W1(4.4), ex = Math.round(X(u) - w / 2), ey = Math.round(Y(hy + 2 + up * 0.5));
    rect(b, '#24102a', ex, ey, w, h);
    if (s > 0.6) rect(b, '#ffffff', ex + (dir > 0 ? w - 1 : 0), ey, 1, 1);
  };
  eye(hx + 7.5, 2.6);
  eye(hx + 1, 2.4);
  if (s > 0.5) { line(dark(o.hair, 0.15), [[hx + 5.5, hy + 4.5 + up], [hx + 10, hy + 4 + up]], 1); line(dark(o.hair, 0.15), [[hx - 1, hy + 4 + up], [hx + 3, hy + 4.5 + up]], 1); }
  if (p.talk) oval(b, '#3a0c14', X(hx + 5), Y(hy - 6.5), W1(2.4), W1(2.2));
  else if (s > 0.5) line('#7a2c30', [[hx + 2.5, hy - 5.5], [hx + 4.5, hy - 6.8], [hx + 7.5, hy - 5.5]], 1);
  oval(b, dark(o.skin, 0.18), X(hx - 4), Y(hy - 1), W1(2.2), W1(3));

  // beard, hair and hat sit on the bigger head
  const G = 1.22, Xh = u => X(hx + (u - hx) * G), Yh = v => Y(hy + (v - hy) * G), Ph = ([u, v]) => [Xh(u), Yh(v)];
  if (o.beard) { soft(o.beard, [[hx - 3, hy - 3], [hx + 4, hy - 6], [hx + 12, hy - 5], [hx + 10, hy - 14], [hx + 3, hy - 18], [hx - 4, hy - 10]]); line(dark(o.beard, 0.2), [[hx + 1, hy - 10], [hx + 3, hy - 16]]); if (p.talk) oval(b, '#3a0c14', X(hx + 6), Y(hy - 7), W1(2.2), W1(1.8)); }
  if (o.style !== 'none') {
    soft(o.hair, [[hx + 12, hy + 4], [hx + 10, hy + 11], [hx + 1, hy + 15], [hx - 9, hy + 12], [hx - 13, hy + 3], [hx - 12, hy - 7], [hx - 7, hy - 7], [hx - 6, hy + 2], [hx - 1, hy + 6], [hx + 3, hy + 9], [hx + 7, hy + 6]]);
    line(light(o.hair, 0.22), [[hx - 7, hy + 10], [hx + 1, hy + 12.5], [hx + 7, hy + 10]]);
  }
  if (o.style === 'bun' || o.style === 'topknot') { const [u, v] = o.style === 'bun' ? [hx - 13, hy + 2] : [hx - 2, hy + 17]; oval(b, o.hair, X(u), Y(v), W1(6), W1(6)); oval(b, light(o.hair, 0.22), X(u - 1), Y(v + 2), W1(2), W1(1.5)); }
  if (o.hat) o.hat(b, Xh, Yh, s * G, hx, hy, Ph, shape);
  if (!p.noArm) arm(hand, 1);

  stamp(c, body, ox, oy);

  const at = ([u, v]) => [x + dir * u * s, y - v * s];
  return { X: u => x + dir * u * s, Y: v => y - v * s, head: at(head), hand: at(hand), back: at(back) };
}

// Feet and hands for a walk: phase goes up by PI with every step.
export function stride(phase, o = {}) {
  const foot = q => [-13 * Math.cos(q), Math.max(0, Math.sin(q)) * 7];
  return { near: foot(phase), far: foot(phase + Math.PI), hip: 43 + Math.abs(Math.sin(phase)) * 2,
    hand: o.hand ?? [8 * Math.cos(phase) + 3, 42], back: o.back ?? [-8 * Math.cos(phase) - 3, 42] };
}

// Where a walker is now: from x0 to x1, starting at t0 (ms), at speed px a second.
export function walkTo(t, t0, x0, x1, speed, s) {
  const gone = Math.max(0, Math.min(Math.abs(x1 - x0), (t - t0) / 1000 * speed));
  return { x: x0 + Math.sign(x1 - x0) * gone, moving: t > t0 && gone < Math.abs(x1 - x0), phase: gone / (26 * s) * Math.PI };
}

export function shadow(c, x, y, rx, a = 0.35) {
  c.globalAlpha = a; oval(c, '#140a24', x, y + 1, rx, Math.max(2, rx * 0.18)); c.globalAlpha = 1;
}

// Flames standing on (x, y), s wide, with embers flying up.
export function flame(c, f, x, y, s, seed = 0) {
  if (s <= 0.03) return;
  [['#c83820', 1], ['#f07818', 0.76], ['#ffc030', 0.52], ['#fff4b0', 0.28]].forEach(([col, k], n) => {
    for (let i = -1; i <= 1; i++) {
      const sway = Math.sin(f / 1.6 + i * 2 + n + seed) * 3 * s, tall = (30 - Math.abs(i) * 10 + Math.sin(f / 1.3 + i * 3 + seed) * 6) * s * k;
      const cx = x + i * 8 * s * k;
      poly(c, col, curve([[cx - 8 * s * k, y], [cx - 5 * s * k + sway * 0.4, y - tall * 0.45], [cx + sway, y - tall], [cx + 6 * s * k + sway * 0.3, y - tall * 0.4], [cx + 8 * s * k, y], [cx, y + 2 * s]], true, 5));
    }
  });
  for (let i = 0; i < 9; i++) {
    const k = ((f * 1.3 + i * 11 + seed * 5) % 34) / 34;
    rect(c, k > 0.6 ? '#f07818' : '#ffe890', x + Math.sin(i * 2.4 + f / 4) * (4 + k * 14) * s, y - (14 + k * 46) * s, 1, k > 0.5 ? 1 : 2);
  }
}

// Soft light from a fire, painted behind whatever it lights.
export function glow(c, x, y, r, col, a) {
  for (let i = 12; i >= 1; i--) { c.globalAlpha = a * 0.16; oval(c, col, x, y, r * i / 12, r * i / 16); }
  c.globalAlpha = 1;
}

// Thin smoke that rises and winds round itself.
export function wisp(c, f, x, y, tall, col = '#c8c0d0', a = 0.55) {
  thread(c, f, x, y, { h: tall * 1.05, w: 1.6 + tall / 34, wind: 4 + tall * 0.16, sway: 1.5 + tall / 17, seed: Math.round(x) % 7, alpha: Math.min(1, a * 1.5), cols: [mix(col, '#4c3858', 0.45), col, mix(col, '#ffffff', 0.6)], light: [1, -1] });
}

// ---------------------------------------------------------------- the band

const TAN = '#c8875c', BROWN = '#a8683f', BLACK = '#201418';
const ELDER = { skin: TAN, hair: '#e4e0e0', style: 'long', beard: '#f0ecec', top: '#7a6450', legs: '#5a4434', belt: '#a8503a', collar: '#4a3428' };
const KEEPER = { skin: BROWN, hair: BLACK, style: 'long', top: '#a8784c', belt: '#c86a3a', collar: '#e8c890' };
const GATHERER = { skin: TAN, hair: '#3a2014', style: 'bun', top: '#b89058', belt: '#6a8a3a', collar: '#6a8a3a' };
const HUNTER = { skin: BROWN, hair: BLACK, style: 'short', top: '#6e4c34', legs: '#4a3020', belt: '#c86a3a', spots: '#8a6444' };

// A woven gathering basket heaped with nuts and berries.
function basket(c, x, y, s = 1) {
  shape(c, '#b8864c', [[x - 11 * s, y - 13 * s], [x + 11 * s, y - 13 * s], [x + 7 * s, y], [x - 7 * s, y]]);
  for (let j = 3; j < 13; j += 3) stroke(c, '#7a5428', [[x - (7 + j * 0.3) * s, y - j * s], [x + (7 + j * 0.3) * s, y - j * s]], 1);
  for (let i = 0; i < 14; i++) oval(c, ['#8a2848', '#b83a50', '#8a6030'][i % 3], x + (-8 + (i * 5) % 17) * s, y - (14 + (i % 3)) * s, 2.4 * s, 2.2 * s);
  stroke(c, '#7a5428', [[x - 12 * s, y - 13 * s], [x + 12 * s, y - 13 * s]], 2);
}

// A spear held upright, stone point on top.
function spear(c, x, y0, y1) {
  stroke(c, INK, [[x, y0], [x, y1]], 4); stroke(c, '#a87848', [[x, y0], [x, y1]], 2);
  shape(c, '#b8b4c0', [[x, y1 - 10], [x + 4, y1 - 1], [x, y1 + 2], [x - 4, y1 - 1]]);
  stroke(c, '#c86a3a', [[x - 2, y1 + 3], [x + 2, y1 + 3]], 2);
}

function yucca(c, x, y, s) {
  for (let i = -6; i <= 6; i++) { const a = i * 0.24; stroke(c, i % 2 ? '#4c7448' : '#6c9458', [[x, y], [x + Math.sin(a) * 26 * s, y - Math.cos(a) * 24 * s]], Math.max(1, 3 * s), 1); }
  stroke(c, '#8a7050', [[x, y - 8 * s], [x + 2 * s, y - 52 * s]], Math.max(1, 2 * s), 1);
  for (let i = 0; i < 15; i++) { const k = i / 15, a = i * 2.4, r = (1.5 + k * 5) * s; oval(c, i % 3 ? '#f4e4c4' : '#c8b898', x + 2 * s + Math.cos(a) * r, y - (58 - k * 20) * s, 2 * s, 2.2 * s); }
}

function cactus(c, x, y, s) {
  for (const [dx, dy, r] of [[0, -8, 9], [-9, -20, 7], [8, -22, 8], [2, -33, 5]]) {
    oval(c, '#24442c', x + dx * s, y + dy * s, r * s * 0.82 + 1, r * s + 1); oval(c, '#3c6c40', x + dx * s, y + dy * s, r * s * 0.82, r * s);
    rect(c, '#c8d8a0', x + dx * s - 2, y + dy * s - 2, 1, 1); rect(c, '#c8d8a0', x + dx * s + 2, y + dy * s + 3, 1, 1);
  }
}

// A canyon wall: a flat-topped cliff with layers of limestone.
function mesa(c, pts, col, band, shade) {
  poly(c, col, pts);
  c.save(); c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.clip();
  const top = Math.min(...pts.map(p => p[1]));
  for (let y = top + 7; y < H; y += 11) stroke(c, band, [[0, y + 2], [120, y], [260, y + 3], [380, y], [W, y + 2]], 2);
  const r = rnd(Math.round(top) + 3);
  for (let i = 0; i < 150; i++) { const x = r() * W, y = top + r() * 70; poly(c, shade, [[x, y], [x + 2 + r() * 3, y], [x + 1, y + 4 + r() * 8]]); }
  c.restore();
}

// ---------------------------------------------------------------- shot 1: the shelter and the scattered bands

// A cottonwood by the river: a pale trunk and a crown of sunlit leaf clumps.
function cottonwood(c, x, y, s) {
  stroke(c, INK, [[x, y], [x + 1 * s, y - 20 * s]], 6 * s, 4 * s); stroke(c, '#6c4a44', [[x, y], [x + 1 * s, y - 20 * s]], 4 * s, 2.4 * s);
  stroke(c, '#a07860', [[x - 1 * s, y - 1], [x, y - 18 * s]], 1);
  const r = rnd(Math.round(x));
  const clumps = [[-9, -26, 9], [8, -27, 9], [0, -34, 10], [-14, -20, 6], [13, -20, 6], [-3, -22, 8]];
  for (const [dx, dy, rr] of clumps) oval(c, '#3c4c40', x + dx * s, y + dy * s + 2 * s, rr * s * 1.2, rr * s);
  for (const [dx, dy, rr] of clumps) oval(c, '#5c7048', x + dx * s, y + dy * s, rr * s * 1.15, rr * s * 0.9);
  for (const [dx, dy, rr] of clumps) oval(c, '#c8b058', x + (dx - 2) * s, y + (dy - 3) * s, rr * s * 0.7, rr * s * 0.45);
  for (let i = 0; i < 22; i++) rect(c, r() > 0.5 ? '#f0d878' : '#34443a', x + (r() - 0.5) * 30 * s, y - (18 + r() * 20) * s, 1 + (r() > 0.7 ? 1 : 0), 1);
}

// A hand pressed on the wall in pigment, fingers spread, and a running deer.
function handprint(c, x, y, col, k = 1) {
  const spray = mix(col, '#6c4c4c', 0.55);              // ochre blown round the hand first
  for (let i = 0; i < 26; i++) { const a = i * 2.4, r = (7 + (i * 5) % 7) * k; rect(c, spray, x + Math.cos(a) * r, y - 3 + Math.sin(a) * r, 1, 1); }
  blob(c, col, [[x - 4 * k, y - 4 * k], [x + 4 * k, y - 4 * k], [x + 4.6 * k, y + 2 * k], [x + 2 * k, y + 6 * k], [x - 2.6 * k, y + 6 * k], [x - 4.8 * k, y + 2 * k]]);
  for (const [a, b, d] of [[-3.4, -6.4, 10], [-1.2, -2, 12.4], [1.4, 1.6, 12.6], [3.6, 5.6, 10.6]]) stroke(c, col, [[x + a * k, y - 2 * k], [x + b * k, y - d * k]], 2);
  stroke(c, col, [[x - 3 * k, y + 2 * k], [x - 8.6 * k, y - 3 * k]], 2);
}
function deerArt(c, x, y, s, col) {
  blob(c, col, [[x - 12 * s, y], [x - 6 * s, y - 5 * s], [x + 6 * s, y - 5 * s], [x + 12 * s, y - 1 * s], [x + 10 * s, y + 3 * s], [x - 10 * s, y + 3 * s]]);
  stroke(c, col, [[x + 10 * s, y - 3 * s], [x + 15 * s, y - 11 * s]], 3 * s, 2 * s);
  blob(c, col, [[x + 13 * s, y - 12 * s], [x + 19 * s, y - 12 * s], [x + 21 * s, y - 9 * s], [x + 14 * s, y - 9 * s]]);
  for (const [a, b] of [[16, -14], [18, -17], [16, -19], [20, -19]]) stroke(c, col, [[x + 16 * s, y - 13 * s], [x + a * s + (b < -16 ? 2 : 0), y + b * s]], 1);
  for (const [a, b] of [[-10, -5], [-6, 3], [8, 3], [12, -5]]) stroke(c, col, [[x + a * s, y + 2 * s], [x + (a + b) * s, y + 10 * s]], Math.max(1, 1.5 * s));
}

// ---------------------------------------------------------------- shot 1: the shelter and the scattered bands

function shelter(A) {
  let now = 0, line = 0, since = 0;
  const near = [], wide = [];

  near.push(A.image(A.bake('c1_shelter_bg', W, H, c => {
    wash(c, ['#38407a', '#90588c', '#e8805c', '#ffc474', '#ffe0a0'], 0, 140);
    oval(c, '#ffd070', 342, 108, 21, 21); oval(c, '#fff4c0', 342, 108, 14, 14);
    const dusk = ['#8a4478', '#e07c80', '#ffc498'];
    cloud(c, 250, 40, 1.2, dusk, 3); cloud(c, 420, 62, 0.9, dusk, 9); cloud(c, 140, 76, 0.8, dusk, 5); cloud(c, 330, 14, 1.5, dusk, 14);
    const r0 = rnd(77);
    for (let i = 0; i < 22; i++) rect(c, '#fff0d0', r0() * W, r0() * 34, 1, 1);
    mesa(c, [[-4, 118], [60, 112], [92, 126], [170, 122], [200, 102], [268, 104], [286, 134], [W, 138], [W, 200], [-4, 200]], '#a85c78', '#c07488', '#8c4c70');
    mesa(c, [[150, 146], [186, 132], [236, 134], [262, 152], [380, 154], [398, 112], [W + 4, 106], [W + 4, 200], [150, 200]], '#844466', '#a05a70', '#6c3858');
    // the sun-lit faces of the far cliffs and a shadow cast across the near one
    for (const [x0, y0, x1, y1] of [[200, 103, 268, 103], [398, 113, 470, 107]]) stroke(c, '#ffc890', [[x0, y0], [x1, y1]], 2);
    // the canyon floor and the Pecos winding through it
    wash(c, ['#a8765c', '#7c5448', '#4c3438'], 156, H);
    const river = [[316, 156], [354, 164], [300, 172], [250, 180], [312, 192], [420, 202], [360, 222], [300, 250], [290, 280]];
    stroke(c, '#d89c6c', curve(river), 3, 46);
    stroke(c, '#5c7c9c', curve(river), 1, 38);
    stroke(c, '#98a8bc', curve(river), 1, 14);
    const r = rnd(21);
    for (let i = 0; i < 120; i++) {
      const x = r() * W, y = 162 + r() * 36, k = (y - 158) / 40;
      oval(c, r() > 0.5 ? '#3c4c38' : '#586044', x, y, 1 + k * 5, 1 + k * 3);
    }
    for (let i = 0; i < 40; i++) { const x = r() * W, y = 160 + r() * 40; poly(c, '#7c5448', [[x, y], [x + 3 + r() * 3, y - 2], [x + 7 + r() * 3, y + 1]]); rect(c, '#c8946c', x + 1, y - 1, 3, 1); }
    // cottonwoods along the water, reeds on the bank
    cottonwood(c, 372, 168, 0.6); cottonwood(c, 400, 174, 0.8); cottonwood(c, 266, 182, 0.7); cottonwood(c, 448, 188, 1);
    for (let i = 0; i < 40; i++) { const x = 250 + r() * 200, y = 178 + r() * 30; stroke(c, i % 2 ? '#6c8448' : '#a8a060', [[x, y], [x + (r() - 0.5) * 3, y - 4 - r() * 6]], 1); }
  })));

  near.push(A.live((c, f) => {
    if (line !== 0) return;
    for (let i = 0; i < 22; i++) {
      const k = i / 22, y = 172 + k * 30, x = 262 + Math.sin(k * 7) * 30 + k * 90 + Math.sin(f / 4 + i) * 5;
      if ((f + i * 3) % 9 < 5) rect(c, '#ffe4b0', x, y, 3 + k * 7, 1);
    }
    for (let i = 0; i < 4; i++) {
      const x = ((i * 97 + f * (1.2 + i * 0.2)) % 560) - 40, y = 34 + i * 17 + Math.sin(f / 8 + i) * 4, up = Math.sin(f / 2 + i * 2) * 3;
      stroke(c, '#3c1c38', [[x - 6, y - up], [x, y], [x + 6, y - up]], 1);
    }
    // the tops of the cottonwoods stir in the evening air
    for (let i = 0; i < 10; i++) rect(c, '#f0d878', 360 + ((i * 41 + f * 2) % 110), 126 + (i * 13) % 40 + Math.sin(f / 5 + i) * 2, 1, 1);
  }));

  near.push(A.image(A.bake('c1_shelter_rock', W, H, c => {
    // the back wall of the shelter, in shadow
    poly(c, '#6c4c4c', curve([[-20, -10], [190, -10], [170, 40], [186, 96], [164, 150], [182, 214], [-20, 214]], true, 5));
    onto(c, () => {
      const r = rnd(7);
      for (let i = 0; i < 60; i++) { const x = r() * 180, y = 20 + r() * 180; oval(c, r() > 0.5 ? '#5a3c44' : '#7c5854', x, y, 6 + r() * 14, 3 + r() * 7); }
      for (const y of [66, 112, 158]) stroke(c, '#4c3040', curve([[-10, y], [60, y - 7], [130, y + 3], [190, y - 4]]), 2);
      // soot on the ceiling above the old hearth
      c.globalAlpha = 0.35; oval(c, '#241420', 120, 70, 40, 20); c.globalAlpha = 1;
    });
    // paintings from many winters: hands, running deer, a sun, a line of dots
    c.globalAlpha = 0.9;
    for (const [x, y, k] of [[34, 100, 1], [54, 92, 0.9], [76, 104, 1], [20, 134, 0.8], [96, 128, 0.9]]) handprint(c, x, y, k > 0.85 ? '#c05a40' : '#e8dcc4', k);
    deerArt(c, 104, 80, 1.1, '#8a2c2c'); deerArt(c, 136, 96, 0.8, '#6a2020'); deerArt(c, 60, 148, 1, '#8a2c2c');
    oval(c, '#e8c860', 154, 130, 6, 6); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; stroke(c, '#e8c860', [[154 + Math.cos(a) * 8, 130 + Math.sin(a) * 8], [154 + Math.cos(a) * 13, 130 + Math.sin(a) * 13]], 1); }
    for (let i = 0; i < 9; i++) rect(c, '#e8dcc4', 22 + i * 7, 168 + Math.sin(i) * 2, 2, 2);
    c.globalAlpha = 1;
    // the overhang
    const roof = curve([[-20, -20], [330, -20], [296, 8], [244, 26], [196, 30], [150, 48], [88, 50], [40, 62], [-20, 56]], true, 5);
    stroke(c, INK, roof, 3);
    poly(c, '#b88c6c', roof);
    onto(c, () => {
      const r = rnd(17);
      for (let i = 0; i < 46; i++) { const x = r() * 320, y = r() * 50; oval(c, r() > 0.5 ? '#c8a07c' : '#a07460', x, y, 8 + r() * 18, 3 + r() * 6); }
      stroke(c, '#7c5050', curve([[-20, 54], [40, 60], [88, 47], [150, 45], [196, 27], [244, 23], [300, 4]]), 7, 4);
      stroke(c, '#e8b890', curve([[20, 30], [110, 22], [200, 8]]), 2);
      for (const [x, y] of [[60, 56], [118, 49], [172, 40], [226, 25]]) poly(c, '#7c5050', [[x - 3, y], [x + 3, y], [x, y + 9 + (x % 5)]]);   // drips of stone
    });
    // a swallow's mud nest tucked under the rock
    oval(c, INK, 270, 28, 6, 4); oval(c, '#8a6048', 270, 27, 5, 3); oval(c, '#241420', 273, 28, 2, 1);
    // the ledge everyone stands on
    const ledge = curve([[-20, 202], [90, 198], [210, 203], [330, 200], [440, 204], [W + 20, 200], [W + 20, H + 20], [-20, H + 20]], true, 4);
    stroke(c, INK, ledge, 3);
    poly(c, '#b08064', ledge);
    onto(c, () => {
      rect(c, '#946452', 0, 216, W, 60); rect(c, '#744c48', 0, 240, W, 40);
      const r = rnd(27);
      for (let i = 0; i < 150; i++) rect(c, r() > 0.5 ? '#c89878' : '#5c3c40', r() * W, 204 + r() * 66, 2 + r() * 5, 1);
      stroke(c, '#d8a888', curve([[-4, 203], [90, 199], [210, 204], [330, 201], [440, 205], [484, 201]]), 2);
      for (let i = 0; i < 14; i++) { const x = r() * W, y = 206 + r() * 8; oval(c, '#6c4850', x, y, 3 + r() * 3, 1); }
    });
    // the elder's boulder, hearth stones and a rolled hide
    layer(c, g => {
      poly(g, '#8c6458', curve([[31, 209], [35, 190], [50, 181], [72, 181], [88, 189], [93, 209]], true, 4));
      onto(g, () => {
        poly(g, '#b08870', curve([[38, 189], [52, 182], [74, 182], [80, 187], [60, 191]], true, 4)); poly(g, '#68464a', [[74, 186], [96, 186], [96, 214], [68, 214], [78, 200]]);
        rect(g, '#5c3c44', 30, 206, 66, 5);
        for (const p of [[[46, 192], [52, 198], [49, 206]], [[66, 190], [70, 199]], [[82, 192], [80, 202]]]) stroke(g, '#5c3c40', curve(p), 1);
        for (let i = 0; i < 16; i++) rect(g, i % 2 ? '#c8a088' : '#744c4c', 38 + (i * 13) % 50, 186 + (i * 7) % 20, 2, 1);
        for (const [x, y] of [[40, 202], [86, 200], [56, 186]]) { oval(g, '#7c8c5c', x, y, 4, 2); rect(g, '#a0ac74', x - 1, y - 1, 2, 1); }
      });
    });
    for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; oval(c, INK, 208 + Math.cos(a) * 14, 211 + Math.sin(a) * 4, 6, 4); oval(c, '#9c8078', 208 + Math.cos(a) * 14, 210 + Math.sin(a) * 4, 5, 3); rect(c, '#c8a898', 206 + Math.cos(a) * 14, 208 + Math.sin(a) * 4, 3, 1); }
    oval(c, '#3c2830', 208, 210, 9, 3);
    limb(c, [[6, 200], [26, 200]], 11, 11, '#8a5c3c', '#c89870');
    // a grinding stone with its hand stone and a pile of seeds, a gourd and a water skin
    c.save(); c.translate(44, 2);
    poly(c, INK, [[246, 206], [286, 206], [292, 213], [240, 213]]); poly(c, '#9c8478', [[247, 206], [285, 206], [290, 212], [242, 212]]); poly(c, '#7c645c', [[242, 210], [290, 210], [290, 212], [242, 212]]);
    oval(c, '#6c544c', 262, 206, 14, 2); oval(c, INK, 270, 204, 8, 4); oval(c, '#b8a898', 270, 203, 7, 3); rect(c, '#dcd0c4', 266, 201, 5, 1);
    for (let i = 0; i < 12; i++) rect(c, i % 2 ? '#d8b868' : '#8a5a34', 251 + (i * 3) % 10, 204 + (i % 3), 1, 1);
    c.restore();
    c.save(); c.translate(118, 4);
    oval(c, INK, 300, 206, 6, 7); oval(c, '#c8a048', 300, 206, 5, 6); oval(c, '#e8cc78', 298, 204, 2, 3); stroke(c, '#6a5028', [[300, 199], [302, 195]], 2);
    blob(c, INK, [[312, 212], [310, 200], [318, 196], [326, 202], [324, 212]]); blob(c, '#9a6a44', [[313, 211], [312, 202], [318, 198], [324, 203], [322, 211]]); stroke(c, '#5c3c24', [[316, 197], [320, 193]], 2); stroke(c, '#d8b078', [[314, 203], [318, 209]], 1);
    c.restore();
    // a stack of firewood and a drying rack with a deer hide
    for (let i = 0; i < 6; i++) limb(c, [[4 + (i % 2) * 3, 212 + (i % 3) * 3 - 2], [34 - (i % 2) * 2, 209 + (i % 3) * 3 - 2]], 5, 5, i % 2 ? '#6c4428' : '#8a5a34', '#c89868');
    for (const x of [346, 408]) { stroke(c, INK, [[x, 211], [x + 1, 150]], 6); stroke(c, '#8a5a34', [[x, 211], [x + 1, 150]], 4); stroke(c, '#c89868', [[x - 1, 209], [x, 152]], 1); stroke(c, '#6a4020', [[x - 4, 156], [x + 1, 150], [x + 5, 156]], 2); }
    stroke(c, INK, [[343, 156], [412, 156]], 6); stroke(c, '#7c5030', [[343, 156], [412, 156]], 4); stroke(c, '#c89868', [[345, 155], [410, 155]], 1);
    cactus(c, 462, 204, 1.1); yucca(c, 434, 205, 0.9);
  })));

  // the cooking fire at the hearth stones, the hide on the rack, grass, shadows
  near.push(A.live((c, f) => {
    if (line !== 0) return;
    glow(c, 208, 206, 46 + Math.sin(f / 1.7) * 3, '#ff9030', 0.3);
    flame(c, f, 208, 209, 0.5, 3);
    wisp(c, f, 208, 190, 70, '#d8c8d0', 0.4);
    // the hide: shaded, pegged at the corners, its lower edge swaying
    const sw = k => Math.sin(f / 4 - k * 3) * 2.4 * k;
    const hidePts = [[348, 158], [372, 158], [409, 158], [407 + sw(1), 196], [394 + sw(1) * 0.7, 202 + sw(0.6)], [380 + sw(1.1), 194], [362 + sw(0.8), 203], [348 + sw(0.6), 196]];
    poly(c, INK, hidePts.map(([a, b]) => [a, b + 1])); poly(c, '#a8784c', hidePts);
    poly(c, '#7c5434', [[386, 159], [409, 159], [407 + sw(1), 196], [390 + sw(1), 197]]);
    poly(c, '#c89868', [[349, 159], [356, 159], [354, 190], [349, 195]]);
    for (let i = 0; i < 7; i++) stroke(c, i % 2 ? '#8c6038' : '#c09060', [[352 + i * 8, 164], [353 + i * 8 + sw(0.6), 192]], 1);
    for (const x of [352, 380, 404]) { stroke(c, '#e8d8a8', [[x, 154], [x, 160]], 1); }
    // strips of meat curing on the bar
    for (let i = 0; i < 5; i++) poly(c, '#7a2c2c', [[352 + i * 12, 157], [356 + i * 12, 157], [355 + i * 12 + sw(0.5) * 0.5, 170 + (i % 2) * 4], [353 + i * 12, 170 + (i % 2) * 4]]);
    // grass stirring at the lip of the ledge
    for (let i = 0; i < 26; i++) { const x = 386 + (i * 37) % 96, sway = Math.sin(f / 4 + i) * 2; stroke(c, i % 2 ? '#c8a060' : '#8a7040', [[x, 208], [x + sway, 196 - (i % 5) * 2]], 1); }
    // shadows under everyone
    shadow(c, 92, 209, 24); shadow(c, 140, 210, 20);
    const g1 = walkTo(now, 600, 505, 258, 62, 1), h1 = walkTo(now, 1500, 540, 370, 62, 1);
    shadow(c, g1.x, 211, 20); shadow(c, h1.x, 211, 20);
    basket(c, 184, 208, 0.8);
    // the kneeling woman's sorting basket spills a berry now and then
    if (f % 24 < 3) rect(c, '#b83a50', 176 + (f % 24), 190 + (f % 24) * 4, 2, 2);
  }));

  // the people: hero kit figures baked in 8 frames
  const pElder = A.image(folkFrame(A, 'elder', elder, 1, 0, 'tell'), 14, 76); near.push(pElder);
  const pKeeper = A.image(folkFrame(A, 'keeper', keeper, 1, 0, 'sort'), 86, 97); near.push(pKeeper);
  const pGath = A.image(folkFrame(A, 'gatherer', gatherer, -1, 0, 'walk'), 457, 97); near.push(pGath);
  const pHunt = A.image(folkFrame(A, 'hunter', hunter, -1, 0, 'walk'), 492, 97); near.push(pHunt);

  // ---- far apart across the land
  wide.push(A.image(A.bake('c1_wide_bg', W, H, c => {
    wash(c, ['#201c4c', '#503470', '#a8547c', '#f08c68', '#ffc880'], 0, 114);
    const r = rnd(5);
    for (let i = 0; i < 50; i++) rect(c, '#e8dcf0', r() * W, r() * 46, 1, 1);
    cloud(c, 90, 50, 1, ['#5c3468', '#a85878', '#f09c80'], 6); cloud(c, 372, 62, 1.3, ['#5c3468', '#a85878', '#f09c80'], 12); cloud(c, 240, 24, 0.8, ['#5c3468', '#a85878', '#f09c80'], 3);
    oval(c, '#ffd890', 250, 112, 26, 12); oval(c, '#fff0c0', 250, 112, 15, 7);
    mesa(c, [[-4, 92], [50, 84], [96, 98], [180, 96], [206, 74], [260, 76], [288, 100], [400, 94], [420, 82], [W + 4, 86], [W + 4, 180], [-4, 180]], '#80507c', '#946090', '#6c4470');
    wash(c, ['#a46c70', '#7c5060', '#4c3450', '#2c2040'], 112, H);
    mesa(c, [[-4, 118], [46, 116], [66, 132], [84, 141], [112, 150], [60, 154], [-4, 156]], '#683c5c', '#80506c', '#54304c');
    mesa(c, [[326, 146], [352, 139], [384, 122], [W + 4, 118], [W + 4, 164], [400, 158], [352, 151]], '#683c5c', '#80506c', '#54304c');
    const river = [[232, 112], [262, 122], [214, 136], [170, 150], [260, 166], [330, 186], [250, 214], [200, 280]];
    stroke(c, '#d88c70', curve(river), 2, 34); stroke(c, '#5c6c9c', curve(river), 1, 27); stroke(c, '#c8a0b0', curve(river), 1, 6);
    const path = curve(river);                            // scrub and stones, none of it in the water
    for (let i = 0; i < 260; i++) {
      const x = r() * W, k = r(), y = 118 + k * k * 100, q = r(), wide = 5 + (y - 112) * 0.2;
      if (path.some(([a, b]) => Math.abs(b - y) < 5 && Math.abs(a - x) < wide + 6)) continue;
      const w = 1 + k * 4, h = 1 + k * 2.6;
      oval(c, '#2c1c3c', x, y + 1, w + 0.6, h);
      if (q > 0.45) { oval(c, '#54485c', x, y, w, h); oval(c, '#8c7468', x - w * 0.2, y - h * 0.4, w * 0.6, h * 0.45); }
      else { poly(c, '#6c4458', [[x - w, y + h], [x - w * 0.5, y - h], [x + w * 0.5, y - h], [x + w, y + h]]); rect(c, '#c07c74', x - w * 0.5, y - h, w, 1); }
    }
    for (const [x, y, s] of [[300, 150, 0.5], [90, 170, 0.7], [210, 190, 0.8], [420, 180, 0.7]]) cottonwood(c, x, y, s);
  })));

  const CAMPS = [[62, 140, 0.45], [356, 130, 0.32], [428, 164, 0.62], [128, 162, 0.6], [276, 118, 0.22]];
  wide.push(A.live((c, f) => {
    if (line === 0) return;
    for (let i = 0; i < 18; i++) { const k = i / 18; if ((f + i * 4) % 11 < 6) rect(c, '#ffd8b0', 236 + Math.sin(k * 9) * 40 + k * 24 + Math.sin(f / 5 + i) * 3, 118 + k * 80, 2 + k * 6, 1); }
    CAMPS.forEach(([x, y, s], i) => {
      glow(c, x, y - 2 * s, 38 * s, '#ffa040', 0.34);
      wisp(c, f + i * 17, x, y - 12 * s, 40 + 36 * s, '#e0c8d8', 0.6);
      // a hide shelter, and the little band around its own fire
      poly(c, INK, [[x + 26 * s, y + 2 * s], [x + 38 * s, y - 24 * s], [x + 52 * s, y + 2 * s]]); poly(c, '#a8784c', [[x + 28 * s, y + 1 * s], [x + 38 * s, y - 21 * s], [x + 50 * s, y + 1 * s]]); poly(c, '#7c5434', [[x + 40 * s, y + 1 * s], [x + 38 * s, y - 21 * s], [x + 50 * s, y + 1 * s]]);
      for (const [dx, k] of [[-24, 0], [25, 1], [-42, 2]]) {
        const px = x + dx * s, up = k === 2;
        tiny(c, px, y + 3 * s, Math.max(9, 44 * s), f + i, { look: dx < 0 ? 1 : -1, skin: [TAN, BROWN, TAN][k], hair: ['#e4e0e0', BLACK, '#3a2014'][k], style: k === 2 ? 'bun' : 'long', top: ['#7a6450', '#a8784c', '#b89058'][k], pose: up ? 'stand' : 'sit', hand: [0.2, 0.4 + Math.sin(f / 4 + k + i) * 0.03], sway: true });
      }
      flame(c, f, x, y, s * 0.55, i);
    });
  }));

  wide.push(A.image(A.bake('c1_wide_ridge', W, H, c => {
    const ridge = curve([[-20, 214], [80, 210], [200, 217], [320, 209], [420, 214], [W + 20, 208], [W + 20, H + 20], [-20, H + 20]], true, 6);
    stroke(c, INK, ridge, 3); poly(c, '#3c2440', ridge);
    onto(c, () => { const r = rnd(33); for (let i = 0; i < 120; i++) rect(c, r() > 0.5 ? '#5c3850' : '#241430', r() * W, 214 + r() * 56, 2 + r() * 5, 1); });
    cactus(c, 26, 212, 0.9); yucca(c, 456, 211, 0.8);
  })));

  wide.push(A.live((c, f) => {
    if (line === 0) return;
    // a band moving camp along the near ridge, a long way from any other
    const gone = (now - since) / 1000 * 11;
    const ridgeY = x => x < 80 ? 214 - (x + 20) * 0.04 : x < 200 ? 210 + (x - 80) * 0.058 : x < 320 ? 217 - (x - 200) * 0.067 : x < 420 ? 209 + (x - 320) * 0.05 : 214 - (x - 420) * 0.1;
    [[HUNTER, 236, 0.66], [GATHERER, 188, 0.64], [KEEPER, 146, 0.62], [ELDER, 98, 0.6]].forEach(([who, start, s], i) => {
      const x = start + gone, g = ridgeY(x), ph = gone / (14 * s) * Math.PI + i * 1.7;
      if (i === 0) spear(c, x + 10 * s, g - 2, g - 40);
      tiny(c, x, g + 1, 46 * s, f + i * 5, { look: 1, walk: ph, skin: who.skin, hair: who.hair, style: who.style === 'long' ? 'long' : who.style === 'bun' ? 'bun' : 'short', top: who.top, legs: who.legs, sash: who.belt, hand: i === 0 ? [0.2, 0.55] : i === 3 ? [0.26, 0.5] : i === 1 ? [0.24, 0.5] : [0.12 - Math.sin(ph) * 0.1, 0.42], sway: true });
      if (i === 1) basket(c, x + 8, g - 12, 0.5);
      if (i === 3) { stroke(c, INK, [[x + 12 * s, g - 24], [x + 13 * s, g]], 3); stroke(c, '#8a5a34', [[x + 12 * s, g - 24], [x + 13 * s, g]], 1); }
    });
  }));

  const view = v => { near.forEach(o => o.setVisible(v === 0)); wide.forEach(o => o.setVisible(v === 1)); };
  view(0);
  const frameOf = ph => Math.floor(((ph / (Math.PI * 2)) % 1 + 1) % 1 * 8);
  return {
    tick(t, say) {
      now = t;
      const next = say.line > 0 ? 1 : 0;
      if (next !== line) { line = next; since = t; A.scene.cameras.main.fadeIn(400, 0, 0, 0); }
      view(line);
      if (!line) {
        const fr = Math.floor(t / 110) % 8;
        pElder.setTexture(folkFrame(A, 'elder', elder, 1, fr, 'tell'));
        pKeeper.setTexture(folkFrame(A, 'keeper', keeper, 1, Math.floor(t / 160) % 8, 'sort'));
        const g1 = walkTo(t, 600, 505, 258, 62, 1), h1 = walkTo(t, 1500, 540, 370, 62, 1);
        pGath.setTexture(folkFrame(A, 'gatherer', gatherer, -1, g1.moving ? frameOf(Math.abs(g1.x - 505) / 36 * Math.PI * 2) : fr, g1.moving ? 'walk' : 'show')).setPosition(g1.x - 48, 97);
        pHunt.setTexture(folkFrame(A, 'hunter', hunter, -1, h1.moving ? frameOf(Math.abs(h1.x - 540) / 36 * Math.PI * 2) : (fr + 3) % 8, h1.moving ? 'walk' : 'watch')).setPosition(h1.x - 48, 97);
      }
      if (!line) zoomTo(A, 1.14 - 0.12 * ease(t / 9000), 90, 180);
      else zoomTo(A, 1.12 - 0.12 * ease((t - since) / 7000), 240, 110);
    }
  };
}

// ---------------------------------------------------------------- shot 2: fire

// A lean grey wolf, 120 x 78, its feet at y 72. step 0..7 is a trot, -1 stands and stares.
function wolfFrame(A, dir, step) {
  return A.bake(`c1_wolf_${dir}_${step}`, 120, 78, c => {
    if (dir < 0) { c.translate(120, 0); c.scale(-1, 1); }
    const go = step >= 0, q = step / 8 * Math.PI * 2, bob = go ? Math.round(Math.abs(Math.sin(q)) * 1.5) : 0;
    const fur = '#6c6070', dark = '#403848', lit = '#a89aa0', Y = v => 72 - v - bob, P = pts => pts.map(([a, b]) => [52 + a, Y(b)]);
    const leg = (g, hx, hy, ph, hind, col) => {
      const sw = go ? Math.sin(ph) * 9 : 0, up = go ? Math.max(0, Math.cos(ph)) * 5 : 0, fx = hx + sw + (hind ? -1 : 1);
      const mid = [hx + sw * 0.45 + (hind ? -6 : 1), 13 + up * 0.8];
      stroke(g, col, P([[hx, hy], mid]), 8, 4); stroke(g, col, [...P([mid]), [52 + fx, 70 - up]], 4, 3);
      poly(g, col, [[52 + fx - 2, 69 - up], [52 + fx + 3, 69 - up], [52 + fx + 6, 72 - up], [52 + fx - 3, 72 - up]]); rect(g, dark, 52 + fx + 3, 71 - up, 1, 1);
    };
    c.drawImage((() => {
      const k = document.createElement('canvas'); k.width = 120; k.height = 78; const g = k.getContext('2d', { willReadFrequently: true });
      leg(g, 15, 24, q + Math.PI, false, dark); leg(g, -19, 26, q + Math.PI * 1.5, true, dark);
      const wag = go ? Math.sin(q) * 2 : 0;
      poly(g, fur, curve(P([[-23, 35], [-32, 30], [-41, 20 + wag], [-47, 8 + wag], [-40, 12 + wag], [-33, 19], [-25, 26]]), true, 4));
      const body = curve(P([[-27, 31], [-22, 37], [-8, 35], [6, 37], [18, 43], [27, 40], [26, 28], [18, 19], [8, 21], [-6, 25], [-16, 23], [-25, 25]]), true, 5);
      poly(g, fur, body);
      onto(g, () => {
        poly(g, dark, curve(P([[-30, 34], [-20, 39], [-6, 37], [8, 39], [20, 46], [16, 38], [2, 33], [-14, 33]]), true, 4));
        poly(g, lit, P([[-14, 24], [4, 24], [16, 21], [22, 28], [10, 27], [-8, 28]]));
        for (let i = 0; i < 34; i++) { const x = -44 + (i * 29) % 70, y = 20 + (i * 11) % 18; stroke(g, i % 3 ? '#54495c' : '#8c7e8a', P([[x, y], [x - 4, y - 2]]), 1); }
      });
      leg(g, 18, 26, q, false, fur); leg(g, -17, 28, q + Math.PI * 0.5, true, fur);
      // ruff, long muzzle, ears up
      poly(g, dark, P([[24, 50], [23, 63], [30, 54]])); 
      poly(g, fur, curve(P([[15, 41], [21, 50], [27, 56], [33, 54], [37, 49], [48, 45], [49, 41], [38, 38], [30, 33], [22, 26], [16, 30]]), true, 5));
      poly(g, fur, P([[27, 53], [29, 65], [34, 53]])); poly(g, '#c89a90', P([[29, 55], [30, 61], [32, 54]]));
      onto(g, () => { poly(g, lit, P([[32, 40], [48, 42], [46, 37], [32, 33], [24, 27], [26, 35]])); for (let i = 0; i < 9; i++) stroke(g, i % 2 ? lit : dark, P([[18 + i, 44 - i * 1.6], [15 + i, 39 - i * 1.6]]), 1); stroke(g, dark, P([[40, 41], [48, 41]]), 1); });
      rect(g, '#1c1020', 52 + 47, Y(46), 3, 3); rect(g, '#1c1020', 52 + 34, Y(49), 4, 2); rect(g, '#ffe070', 52 + 35, Y(49), 2, 2);
      const d = g.getImageData(0, 0, 120, 78), a = d.data, was = new Uint8ClampedArray(a), on = (x, y) => x >= 0 && y >= 0 && x < 120 && y < 78 && was[(y * 120 + x) * 4 + 3] > 120;
      for (let y = 0; y < 78; y++) for (let x = 0; x < 120; x++) {
        const i = (y * 120 + x) * 4;
        if (!on(x, y)) { if (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1)) { a[i] = 28; a[i + 1] = 16; a[i + 2] = 38; a[i + 3] = 255; } }
        else if (!on(x + 2 * (dir < 0 ? 1 : -1), y) || !on(x, y - 1)) { a[i] = was[i] + (255 - was[i]) * 0.45; a[i + 1] = was[i + 1] + (150 - was[i + 1]) * 0.4; a[i + 2] = was[i + 2] * 0.85; }   // firelight on the edge
      }
      g.putImageData(d, 0, 0); return k;
    })(), 0, 0);
  });
}

function eyeShine(c, x, y, f) {
  if (f % 31 < 2) return;
  rect(c, '#fff4a0', x, y, 2, 2); c.globalAlpha = 0.35; oval(c, '#ffd040', x + 1, y + 1, 4, 3); c.globalAlpha = 1;
}

function caveWall(c, floor) {
  wash(c, ['#171020', '#2c1c30', '#3c2838'], 0, floor);
  const r = rnd(19);
  for (let i = 0; i < 80; i++) {
    const x = r() * W, y = r() * floor;
    oval(c, '#1c1224', x, y + 3, 10 + r() * 24, 5 + r() * 11);
    oval(c, r() > 0.5 ? '#3c2a3c' : '#34222e', x, y, 9 + r() * 22, 4 + r() * 10);
  }
  for (const y of [52, 108, 158]) stroke(c, '#180e1c', curve([[-4, y], [120, y - 9], [240, y + 5], [360, y - 6], [W + 4, y]]), 2);
  for (const y of [56, 112, 162]) stroke(c, '#4c3444', curve([[-4, y], [120, y - 9], [240, y + 5], [360, y - 6], [W + 4, y]]), 1);
  // cracks, lichen and the paintings of earlier winters, dim and red in the firelight
  for (let i = 0; i < 7; i++) { const x = r() * W, y = 20 + r() * 120; stroke(c, '#140a18', [[x, y], [x + 4, y + 12], [x - 2, y + 24], [x + 3, y + 38]], 1); }
  for (let i = 0; i < 30; i++) rect(c, r() > 0.5 ? '#5c6c48' : '#44563c', r() * W, 20 + r() * 150, 2, 1);
  c.globalAlpha = 0.7;
  for (const [x, y, k] of [[20, 70, 0.8], [38, 62, 0.8], [58, 76, 0.8], [292, 40, 0.8], [310, 32, 0.8]]) handprint(c, x, y, '#a04838', k);
  deerArt(c, 112, 60, 0.9, '#7a2828'); deerArt(c, 150, 84, 0.7, '#601c1c'); deerArt(c, 372, 40, 0.9, '#7a2828');
  for (let i = 0; i < 8; i++) rect(c, '#d8c8a8', 214 + i * 6, 32 + Math.sin(i) * 2, 2, 2);
  c.globalAlpha = 1;
  // stalactites hang from the roof
  for (let i = 0; i < 16; i++) { const x = 6 + i * 31 + (i % 3) * 7, h = 8 + (i * 13) % 22; poly(c, '#120a18', [[x - 5, -2], [x + 5, -2], [x + 1, h]]); poly(c, '#4c3444', [[x - 5, -2], [x - 1, -2], [x - 1, h - 3]]); }
  wash(c, ['#5a3c3c', '#3c2830', '#241820'], floor, H);
  stroke(c, '#7c5448', curve([[-4, floor], [120, floor - 3], [260, floor + 2], [400, floor - 2], [W + 4, floor]]), 2);
  for (let i = 0; i < 120; i++) rect(c, r() > 0.5 ? '#6c4c48' : '#1c1018', r() * W, floor + 3 + r() * (H - floor), 2 + r() * 5, 1);
  // pebbles, a few bones and charcoal on the floor
  for (let i = 0; i < 22; i++) { const x = r() * W, y = floor + 6 + r() * 40; oval(c, '#140a14', x, y + 1, 3 + r() * 2, 1.5); oval(c, r() > 0.5 ? '#7c6460' : '#5c4448', x, y, 3 + r() * 2, 1.5); }
  for (const [x, y] of [[104, floor + 22], [330, floor + 30]]) { stroke(c, '#d8cbb0', [[x, y], [x + 10, y - 2]], 2); oval(c, '#d8cbb0', x - 1, y, 2, 2); oval(c, '#d8cbb0', x + 11, y - 3, 2, 2); }
}

function fire(A) {
  let now = 0, line = 0, since = 0;
  const near = [], wide = [];
  const SX = 306, BASE = 206, MX = 100, MY = 8;     // where the fire is laid, and where the woman's picture goes
  const stage = () => now < 2300 ? 0 : now < 3600 ? 1 : now < 4900 ? 2 : 3, puff = () => now > 900 && now % 1500 > 700 && now < 8600;

  near.push(A.image(A.bake('c1_fire_wall', W, H, c => caveWall(c, 196))));
  near.push(A.live((c, f) => {
    if (line !== 0) return;
    const lit = ease((now - 3000) / 1800);
    glow(c, SX, 190, 90 + 170 * lit, '#ff9838', 0.12 + lit * 0.5 + Math.sin(f / 1.7) * 0.02);
    // her shadow thrown on the rock
    c.globalAlpha = 0.45 * lit;
    blob(c, '#0c0614', [[60, 196], [40, 120], [70, 50], [130, 26], [168, 60], [150, 120], [180, 196]]);
    c.globalAlpha = 1;
  }));
  near.push(A.image(A.bake('c1_fire_wood', W, H, c => {        // dry juniper stacked and ready behind her
    shadow(c, 64, 208, 46, 0.5);
    for (const [x, y, w] of [[24, 205, 78], [34, 196, 64], [28, 187, 66], [42, 178, 46]]) layer(c, g => {
      stroke(g, '#7c5238', [[x, y], [x + w, y - 2]], 10, 9);
      onto(g, () => { stroke(g, '#a87850', [[x, y - 3], [x + w, y - 5]], 2); for (let i = 0; i < 7; i++) stroke(g, '#4c3024', [[x + 8 + i * 12, y + (i % 3) * 2 - 1], [x + 15 + i * 12, y + (i % 3) * 2 - 2]], 1); });
      oval(g, '#d8a878', x + w, y - 2, 3.4, 5); oval(g, '#9c6c48', x + w, y - 2, 1.6, 2.6);
    });
  })));
  for (let i = 0; i < 8; i++) fireMaker(A, 0, i & 1, i >> 1);      // painted before the shot opens, so nothing stutters later
  const woman = A.image(fireMaker(A, 0, 0, 0), MX, MY);
  near.push(woman);
  near.push(A.image(A.bake('c1_fire_kit', W, H, c => {         // her fire kit, laid down beside the fire: hearth board, stalk and spare tinder
    shadow(c, 392, 196, 52, 0.5); shadow(c, 398, 211, 62, 0.45);
    layer(c, g => {
      poly(g, '#a87848', [[346, 186], [434, 183], [440, 192], [348, 196]]); poly(g, '#6c4428', [[348, 196], [440, 192], [440, 197], [349, 201]]);
      onto(g, () => { stroke(g, '#e0b078', [[346, 187], [434, 184]], 1); for (let i = 0; i < 12; i++) rect(g, '#8c6038', 352 + (i * 29) % 80, 188 + (i * 5) % 6, 6, 1); });
      for (const [x, d] of [[360, 1], [375, 1], [391, 2], [407, 0], [423, 0]]) { if (d === 2) { oval(g, '#54301c', x, 190, 8, 4); rect(g, '#1c0c0c', x - 3, 191, 6, 9); } oval(g, '#1c0c0c', x, 189, 5, 2.6); if (d) rect(g, '#54301c', x - 2, 192, 4, 7); rect(g, '#d8a870', x - 3, 192, 6, 1); }
    });
    layer(c, g => {                                            // the yucca stalk, as long as her arm, its tip burned black
      stroke(g, '#c8a064', [[352, 211], [450, 206]], 6, 5); onto(g, () => { stroke(g, '#f4dca0', [[352, 209], [450, 204]], 1); stroke(g, '#94703c', [[352, 213], [450, 208]], 1); for (let x = 374; x < 446; x += 16) stroke(g, '#8c6438', [[x, 205], [x + 3, 214]], 1); rect(g, '#2c1410', 344, 204, 14, 12); rect(g, '#7c4424', 358, 204, 3, 12); });
    });
    for (let i = 0; i < 4; i++) stroke(c, i % 2 ? '#d8b878' : '#a88450', [[450, 206], [457, 201 + i * 3]], 2, 1);
  })));

  near.push(A.live((c, f) => {
    if (line !== 0) return;
    const blow = puff(), lean = blow ? 10 : 0, r = rnd(5), hot = ease((now - 3000) / 1800);
    shadow(c, SX, BASE + 4, 34, 0.5);
    for (let i = 0; i < 90; i++) { const a = r() * Math.PI, len = 6 + r() * 13, x = SX - 20 + r() * 40, y = BASE + 1 + r() * 7; stroke(c, ['#d8bc78', '#a88c50', '#7c6438', '#f0dca0'][i % 4], [[x, y], [x + Math.cos(a) * len, y - Math.sin(a) * len * 0.5]], 1); }       // a nest of yucca fibre
    for (const [a, b] of [[-30, 12], [28, -10], [-20, 24]]) { stroke(c, INK, [[SX + a, BASE + 6], [SX + b, BASE - 7]], 5); stroke(c, '#8c5c3c', [[SX + a, BASE + 6], [SX + b, BASE - 7]], 3); stroke(c, '#c08c5c', [[SX + a, BASE + 5], [SX + b, BASE - 8]], 1); }
    // smoke, then sparks, then embers, then fire
    if (now > 1200 && now < 7200) {           // the tinder smothers and billows before it catches, lit from below once it glows
      const g = ease((now - 1200) / 2600), out = Math.min(1, (7200 - now) / 1800);
      plume(c, f, SX + lean * 0.5, BASE - 4, { h: 96, r0: 3, r1: 12 * out, size: 0.5 + 0.5 * g * out, grow: g, wind: 16 + lean * 2, n: 15, life: 54, light: [-0.2, 1], cols: ['#4c3c44', '#7c6464', '#b0948c', '#e0c8b4'], glow: now > 2900 ? ['#8c3c20', '#e07c30', '#ffd080'] : null, reach: 0.3 });
    }
    if (now > 300) { c.save(); c.translate(Math.round(lean * 0.4), 0); wisp(c, f, SX + 2, BASE - 8, 40 + 80 * ease((now - 300) / 2600), '#d8d0e0', 0.6); wisp(c, f + 31, SX - 4, BASE - 8, 30 + 50 * ease((now - 300) / 2600), '#b8acc8', 0.4); c.restore(); }
    if (now > 2000) for (let i = 0; i < 18; i++) {
      const k = ((f * 2 + i * 7) % 18) / 18, a = i * 2.3;
      rect(c, k > 0.5 ? '#ff8020' : '#ffec90', SX + Math.cos(a) * k * 26 + lean * k, BASE - 6 - Math.abs(Math.sin(a)) * k * 30 + k * k * 12, 2, 2);
    }
    if (now > 2900) { glow(c, SX, BASE - 2, blow ? 34 : 26, '#ff6820', 0.8); for (let i = 0; i < 18; i++) rect(c, (f + i) % 3 ? '#ff7018' : '#ffe070', SX - 18 + (i * 7) % 36, BASE - 5 + (i % 4) * 2, 2, 2); }
    if (now > 4200) flame(c, f, SX, BASE + 5, hot * ease((now - 4200) / 1600) * (blow ? 1.75 : 1.55));
    if (blow) for (let i = 0; i < 4; i++) {                    // her breath, on its way to the fire
      const q = ((now % 1500 - 700) / 800 + i * 0.22) % 1, P = k => [MX + 131 + (SX - MX - 140) * k, MY + 112 + (BASE - MY - 124) * k * k + Math.sin(k * 7 + i * 2) * 4 + i * 3];
      c.globalAlpha = 0.5 * Math.sin(q * Math.PI); stroke(c, '#f0e8ff', [P(q), P(Math.min(1, q + 0.07)), P(Math.min(1, q + 0.14))], 1); c.globalAlpha = 1;
    }
  }));

  // ---- the fire at work: warmth, food and a wolf that thinks better of it
  wide.push(A.image(A.bake('c1_fire_night', W, H, c => {
    caveWall(c, 184);
    // the mouth of the shelter, open to the night on the right
    const mouth = curve([[330, 184], [318, 110], [338, 52], [392, 24], [W + 30, 8], [W + 30, 186]], true, 6);
    c.save(); c.beginPath(); mouth.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.clip();
    wash(c, ['#080a24', '#182050', '#30427c'], 0, 160);
    const r = rnd(9);
    for (let i = 0; i < 70; i++) rect(c, r() > 0.8 ? '#fff4d0' : '#98a0d8', 320 + r() * 160, r() * 130, r() > 0.92 ? 2 : 1, 1);
    oval(c, '#f4f0d8', 436, 52, 13, 13); oval(c, '#141a44', 442, 48, 11, 11);
    poly(c, '#10142c', [[318, 150], [362, 128], [398, 132], [416, 152], [W, 140], [W, 190], [318, 190]]);
    wash(c, ['#242448', '#14142c'], 164, 190);
    c.restore();
    stroke(c, '#5c3c48', mouth.slice(0, -10), 8, 6); stroke(c, '#8c6060', mouth.slice(0, -10).map(([a, b]) => [a - 3, b]), 2);
  })));
  wide.push(A.live((c, f) => {
    if (line === 0) return;
    const tt = now - since, flick = Math.sin(f / 1.6) * 6;
    glow(c, 208, 200, 210 + flick, '#ff9030', 0.5);
    // the wolf at the edge of the light: it stares, backs off, turns and goes
    const x = 432 + ease((tt - 900) / 900) * 22 + Math.max(0, tt - 2100) / 1000 * 70;
    if (x < 540) {
      shadow(c, x, 196, 30, 0.5);
    }
  }));
  const beast = A.image(wolfFrame(A, -1, -1), 360, 126); wide.push(beast);
  wide.push(A.live((c, f) => { if (line && now - since < 2000) eyeShine(c, beast.x + (120 - 88), beast.y + 23, f); }));
  const WARM = '#ff9a50';
  wide.push(A.live((c, f) => {
    if (line === 0) return;
    // sleeping furs against the wall, a basket and a clay pot, then the back stones of the ring
    blob(c, INK, [[6, 210], [10, 190], [34, 184], [60, 190], [66, 210]]); blob(c, '#7c5c48', [[8, 209], [12, 192], [34, 187], [58, 192], [64, 209]]); blob(c, '#a8805c', [[14, 196], [34, 190], [52, 194], [34, 197]]);
    for (let i = 0; i < 9; i++) stroke(c, i % 2 ? '#5c4030' : '#c09870', [[12 + i * 6, 198 + (i % 3)], [14 + i * 6, 208]], 1);
    shadow(c, 54, 206, 24, 0.5); shadow(c, 138, 211, 22, 0.5); shadow(c, 268, 211, 24, 0.5); shadow(c, 320, 206, 18, 0.5);
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; if (Math.sin(a) < 0) { oval(c, INK, 208 + Math.cos(a) * 30, 209 + Math.sin(a) * 6, 8, 6); oval(c, '#8c6c68', 208 + Math.cos(a) * 30, 208 + Math.sin(a) * 6, 7, 5); rect(c, '#b49890', 206 + Math.cos(a) * 30, 205 + Math.sin(a) * 6, 4, 1); } }
    limb(c, [[190, 208], [224, 200]], 6, 6, '#6c4428', '#a87848'); limb(c, [[228, 208], [194, 199]], 6, 6, '#5c3820', '#98683c');
  }));
  const fa = A.image(folkFrame(A, 'elder', elder, 1, 0, 'warm', WARM), 4, 92), fk = A.image(folkFrame(A, 'keeper', keeper, 1, 0, 'warm', WARM), 78, 97);
  const fg = A.image(folkFrame(A, 'gatherer', gatherer, -1, 0, 'roast', WARM), 216, 97), fh = A.image(folkFrame(A, 'hunter', hunter, 1, 0, 'watch', WARM), 272, 92);
  wide.push(fa, fk, fg, fh);
  wide.push(A.live((c, f) => {
    if (line === 0) return;
    flame(c, f, 208, 205, 1.35);
    wisp(c, f + 9, 214, 160, 90, '#e8d8d8', 0.35);
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; if (Math.sin(a) >= 0) { oval(c, INK, 208 + Math.cos(a) * 30, 209 + Math.sin(a) * 6, 8, 6); oval(c, '#a8847c', 208 + Math.cos(a) * 30, 208 + Math.sin(a) * 6, 7, 5); oval(c, '#e8a068', 208 + Math.cos(a) * 28, 205 + Math.sin(a) * 6, 4, 2); } }
    for (let i = 0; i < 10; i++) { const k = ((f * 1.4 + i * 9) % 50) / 50; rect(c, k > 0.6 ? '#f07818' : '#ffe890', 208 + Math.sin(i * 2.4 + f / 5) * (6 + k * 20), 200 - k * 70, 1, 1); }
  }));

  const view = v => { near.forEach(o => o.setVisible(v === 0)); wide.forEach(o => o.setVisible(v === 1)); };
  view(0);
  return {
    tick(t, say) {
      now = t;
      const next = say.line > 0 ? 1 : 0;
      if (next !== line) { line = next; since = t; A.scene.cameras.main.fadeIn(400, 0, 0, 0); }
      view(line);
      if (!line) {
        const [, blink] = talkFace(t, false, 1), blow = puff() ? 1 : 0;
        woman.setTexture(fireMaker(A, blink, blow, stage())).setPosition(MX + blow * 2, MY + blow + Math.round(Math.sin(t / 900)));
        zoomTo(A, 1 + 0.06 * ease(t / 7000), 270, 190);
      } else {
        const fr = Math.floor(t / 130) % 8, tt = t - since, off = tt > 2000;
        const wx = 432 + ease((tt - 900) / 900) * 22 + Math.max(0, tt - 2100) / 1000 * 70;
        beast.setTexture(wolfFrame(A, off ? 1 : -1, (tt > 900 && tt < 1800) || tt > 2100 ? Math.floor(tt / 90) % 8 : -1)).setPosition(Math.round(wx) - 60, 126);
        fa.setTexture(folkFrame(A, 'elder', elder, 1, fr, 'warm', WARM));
        fk.setTexture(folkFrame(A, 'keeper', keeper, 1, Math.floor(t / 150) % 8, 'warm', WARM));
        fg.setTexture(folkFrame(A, 'gatherer', gatherer, -1, Math.floor(t / 170) % 8, 'roast', WARM));
        fh.setTexture(folkFrame(A, 'hunter', hunter, 1, fr, 'watch', WARM));
        zoomTo(A, 1.14 - 0.14 * ease((t - since) / 5000), 208, 180);
      }
    }
  };
}

// ---------------------------------------------------------------- shot 3: the rift

// Small pictures of ages still to come, seen through the rift.
function age(c, kind, x, y) {
  const col = '#4c2480', lit = '#8c5cc8', hot = '#ffd070';
  if (kind === 0) {                                        // a ziggurat with its stair
    for (const [w, yy] of [[12, 3], [8, -2], [4, -7]]) { rect(c, col, x - w, y + yy, w * 2, 5); rect(c, lit, x - w, y + yy, w * 2, 1); rect(c, lit, x - w, y + yy, 2, 5); }
    for (let i = 0; i < 7; i++) rect(c, '#c8a0f0', x - 1, y - 6 + i * 2, 3, 1);
  }
  if (kind === 1) { poly(c, col, [[x - 12, y + 8], [x, y - 8], [x + 12, y + 8]]); poly(c, lit, [[x - 12, y + 8], [x, y - 8], [x - 2, y + 8]]); for (let i = 0; i < 3; i++) rect(c, '#6c3ca8', x - 8 + i * 2, y + 5 - i * 4, 12 - i * 3, 1); rect(c, hot, x - 1, y - 9, 2, 2); }
  if (kind === 2) {                                        // a sail on the water
    poly(c, col, [[x - 2, y - 11], [x + 10, y + 3], [x - 2, y + 3]]); poly(c, lit, [[x - 2, y - 11], [x + 3, y - 4], [x + 1, y + 3], [x - 2, y + 3]]); poly(c, lit, [[x - 4, y - 7], [x - 4, y + 3], [x - 10, y + 3]]);
    poly(c, col, [[x - 12, y + 5], [x + 12, y + 5], [x + 7, y + 9], [x - 8, y + 9]]); rect(c, '#c8a0f0', x - 11, y + 5, 22, 1); for (const a of [-10, -2, 6]) rect(c, '#5c9cd8', x + a, y + 10, 5, 1);
  }
  if (kind === 3) {                                        // a pagoda
    for (let i = 0; i < 3; i++) { const yy = y + 4 - i * 6, w = 12 - i * 2; rect(c, lit, x - w + 5, yy, (w - 5) * 2, 4); rect(c, hot, x - 1, yy, 2, 3); poly(c, col, [[x - w, yy - 1], [x - w + 5, yy - 4], [x + w - 5, yy - 4], [x + w, yy - 1], [x + w - 2, yy + 1], [x - w + 2, yy + 1]]); }
    rect(c, col, x, y - 14, 1, 4); rect(c, col, x - 8, y + 8, 16, 2);
  }
  if (kind === 4) {                                        // a domed hall and its towers
    for (const d of [-11, 8]) { rect(c, col, x + d, y - 6, 3, 14); rect(c, lit, x + d, y - 6, 1, 14); rect(c, hot, x + d + 1, y - 3, 1, 2); poly(c, col, [[x + d - 1, y - 6], [x + d + 1.5, y - 10], [x + d + 4, y - 6]]); }
    oval(c, col, x, y - 1, 7, 8); oval(c, lit, x - 2, y - 3, 3, 4); rect(c, col, x - 8, y, 16, 8); rect(c, lit, x - 8, y, 16, 1); for (const a of [-5, -1, 3]) rect(c, hot, x + a, y + 3, 2, 5); rect(c, col, x, y - 12, 1, 4);
  }
}

// Scrub, stones and grass in the dark, each with an edge lit by the tear.
function nightScrub(c, seed, n, y0, y1) {
  const r = rnd(seed), all = [];
  for (let i = 0; i < n; i++) all.push([r() * W, y0 + r() * (y1 - y0), r()]);
  all.sort((a, b) => a[1] - b[1]).forEach(([x, y, k]) => {
    const s = 0.4 + (y - y0) / (y1 - y0) * 0.9, d = x < W / 2 ? 1 : -1;
    if (k < 0.5) { for (const [a, b, q] of [[-5, -2, 5], [4, -2, 5], [0, -5, 5]]) { oval(c, '#1c1438', x + a * s, y + b * s, q * s * 1.2 + 1, q * s + 1); oval(c, '#34305c', x + a * s, y + b * s, q * s * 1.2, q * s); oval(c, '#6c5c9c', x + (a + d * 2) * s, y + (b - 2) * s, q * s * 0.5, q * s * 0.4); } }
    else if (k < 0.75) { poly(c, '#160e2c', [[x - 7 * s, y + 1], [x - 4 * s, y - 6 * s], [x + 3 * s, y - 7 * s], [x + 7 * s, y + 1]]); poly(c, '#4c3c68', [[x - 5 * s, y], [x - 3 * s, y - 5 * s], [x + 2 * s, y - 6 * s], [x + 5 * s, y]]); poly(c, '#9c80c4', [[x + (d * 2 - 2) * s, y - 5 * s], [x + (d * 2 + 2) * s, y - 5 * s], [x + d * 4 * s, y - 1]]); }
    else for (let i = -3; i <= 3; i++) stroke(c, i % 2 ? '#54487c' : '#8470b0', [[x, y], [x + i * 2.4 * s, y - (9 - Math.abs(i)) * s]], 1);
  });
}

function rift(A) {
  let now = 0, line = 0, since = 0;
  const close = [], wide = [];
  const sky = (c, floor) => {
    wash(c, ['#08061c', '#181044', '#3c2468', '#7c3c80'], 0, floor);
    const r = rnd(4);
    for (let i = 0; i < 150; i++) rect(c, r() > 0.8 ? '#fff4d0' : '#a89cd8', r() * W, r() * r() * floor, r() > 0.93 ? 2 : 1, 1);
    const night = ['#1c1444', '#3c2c68', '#7c5494'];
    cloud(c, 50, 120, 1.2, night, 2); cloud(c, 440, 108, 1.3, night, 9);
  };

  close.push(A.image(A.bake('c1_rift_sky_close', W, H, c => {
    sky(c, 172);
    mesa(c, [[-4, 154], [60, 148], [96, 168], [230, 166], [262, 142], [330, 144], [356, 172], [W + 4, 160], [W + 4, H], [-4, H]], '#241844', '#342458', '#1a1034');
    wash(c, ['#2c2048', '#160e28'], 186, H);
    stroke(c, '#8c68b8', curve([[-4, 187], [160, 184], [300, 188], [W + 4, 185]]), 1);
    for (const p of [[[262, 142], [330, 144], [345, 158]], [[60, 148], [96, 167]], [[356, 171], [W, 160]]]) stroke(c, '#7c5cb0', p, 1);
    nightScrub(c, 12, 46, 188, 222);
    cactus(c, 438, 214, 1.2); yucca(c, 402, 216, 1.1);
  })));
  close.push(A.live((c, f) => { if (line === 0) riftTear(c, f, 348, 84, ease((now - 500) / 900)); }));
  for (let i = 0; i < 6; i++) elderBig(A, [i & 1, 0, 0], 1 + (i >> 1));      // his wind frames, painted before the shot opens
  const bust = A.image(elderBig(A, [0, 0, 0]), 4, 20);
  close.push(bust);

  wide.push(A.image(A.bake('c1_rift_sky_wide', W, H, c => {
    sky(c, 172);
    mesa(c, [[-4, 130], [56, 122], [90, 148], [170, 156], [-4, 164]], '#2c1c4c', '#3c2860', '#20143c');
    mesa(c, [[300, 156], [368, 144], [400, 116], [W + 4, 124], [W + 4, 168], [300, 166]], '#2c1c4c', '#3c2860', '#20143c');
    wash(c, ['#4c2c60', '#281844', '#140c28'], 164, H);
    for (const p of [[[-4, 130], [56, 122], [90, 148]], [[368, 144], [400, 116], [W + 4, 124]]]) stroke(c, '#8c68b8', p, 1);
    const run = curve([[236, 164], [268, 172], [214, 184], [246, 198], [300, 216]]);       // the river, holding the light
    stroke(c, '#1c1238', run, 5, 34); stroke(c, '#5c4494', run, 2, 28); stroke(c, '#9c74d0', run, 1, 16); stroke(c, '#e0c8ff', run, 1, 5);
    nightScrub(c, 31, 70, 168, 206);
    const ledge = curve([[-20, 208], [130, 204], [300, 210], [W + 20, 205], [W + 20, H + 20], [-20, H + 20]], true, 5);
    stroke(c, INK, ledge, 3); poly(c, '#38243c', ledge);
    onto(c, () => { const r = rnd(44); for (let i = 0; i < 90; i++) rect(c, r() > 0.5 ? '#58384c' : '#201024', r() * W, 210 + r() * 58, 2 + r() * 5, 1); });
    stroke(c, '#a87cc0', curve([[-4, 207], [130, 205], [300, 211], [484, 206]]), 1);
  })));
  wide.push(A.live((c, f) => {
    if (line === 0) return;
    const CX = 240, CY = 72, open = 1;
    riftTear(c, f, CX, CY, open);
    // ages still to come, circling in the light
    for (let i = 0; i < 5 && line === 1; i++) {
      const a = f / 26 + i * Math.PI * 2 / 5, x = CX + Math.cos(a) * 104, y = CY + Math.sin(a) * 36;
      c.globalAlpha = 0.9; oval(c, '#e0c4ff', x, y, 19, 16); oval(c, '#fff4ff', x, y, 15, 12); c.globalAlpha = 1;
      age(c, i, Math.round(x), Math.round(y));
    }
    // sixteen time shards, thrown out across the sky
    if (line === 2) {
      const tt = now - since;
      for (let i = 0; i < 16; i++) {
        const k = ease((tt - i * 70) / 900);
        if (k <= 0) continue;
        const tx = 24 + i * 28.8, ty = 24 + (i - 7.5) * (i - 7.5) * 1.15 + Math.sin(f / 4 + i) * 3;
        const x = CX + (tx - CX) * k, y = CY + (ty - CY) * k - Math.sin(k * Math.PI) * 26;
        c.globalAlpha = 0.35; oval(c, '#c8a8ff', x, y, 8, 9); c.globalAlpha = 1;
        poly(c, INK, [[x, y - 8], [x + 6, y], [x, y + 8], [x - 6, y]]);
        poly(c, '#b890ff', [[x, y - 6], [x + 4, y], [x, y + 6], [x - 4, y]]);
        poly(c, '#f4ecff', [[x, y - 6], [x, y + 1], [x - 4, y]]);
        if ((f + i * 3) % 14 < 3) { rect(c, '#ffffff', x - 5, y - 4, 5, 1); rect(c, '#ffffff', x - 3, y - 6, 1, 5); }
      }
    }
  }));
  // the band on the ledge, before the heroes arrive, lit by the tear
  const VIOLET = '#d8b8ff', BAND = [['elder', elder, 24, 1, 'look', 0], ['keeper', keeper, 92, 1, 'look', 3], ['gatherer', gatherer, 302, -1, 'look', 5], ['hunter', hunter, 370, -1, 'look', 2]];
  const band = [A.live(c => { if (line === 1) BAND.forEach(([, , x]) => shadow(c, x + 48, 211, 20, 0.5)); }),
    ...BAND.map(([n, who, x, dir, act, o]) => A.image(folkFrame(A, n, who, dir, o, act, VIOLET), x, 98))];
  wide.push(...band);

  let party = null, burst = false;
  const view = v => { close.forEach(o => o.setVisible(v === 0)); wide.forEach(o => o.setVisible(v > 0)); };
  view(0);
  return {
    tick(t, say) {
      now = t;
      const next = Math.min(2, say.line);
      if (next !== line) {
        line = next; since = t;
        if (line === 1) A.scene.cameras.main.flash(300, 200, 170, 255);
      }
      view(line);
      if (line === 0) {
        if (!burst && t > 550) { burst = true; A.scene.cameras.main.flash(350, 200, 170, 255); A.scene.cameras.main.shake(700, 0.008); }
        bust.setTexture(elderBig(A, talkFace(t, say.talking, 2), t < 700 ? 0 : 1 + Math.floor(t / 170) % 3)).setPosition(4, 20 + Math.sin(t / 700) * 1.5 + (t > 550 && t < 1500 ? Math.sin(t / 30) * 1.5 : 0));
        zoomTo(A, 1.02 + 0.1 * ease(t / 6000), 250, 110);
      } else if (line === 1) {
        BAND.forEach(([n, who, , dir, act, o], i) => band[i + 1].setTexture(folkFrame(A, n, who, dir, (Math.floor(t / 130) + o) % 8, act, VIOLET)));
        zoomTo(A, 1.14 - 0.14 * ease((t - since) / 4000), 240, 90);
      } else {
        band.forEach(o => o.setVisible(false));
        if (!party) { party = heroParty(A, { ground: 216, land: t + 200, light: '#e8d0ff' }); }
        party.tick(t);
        zoomTo(A, 1, 240, 135);
      }
    }
  };
}

export default { shelter, fire, rift };

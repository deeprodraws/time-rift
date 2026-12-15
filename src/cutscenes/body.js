// A better painted person for cutscenes. Same call as figure() in ch1.js, so a
// shot can switch by changing one import.
//
// What was wrong with figure(): every arm and leg was a tube of one width with a
// round cap, flat colour and one highlight line, so people looked like toys.
// What this does instead, in the order a pixel artist works:
//   1. Limbs have a shape. Widths change along the bone: thigh, knee, calf,
//      ankle. Arms are sleeves that flare at the cuff, with a real hand.
//   2. Every part is shaded by its own outline. Light comes from the upper right.
//      A pixel near the lower left edge goes darker, a pixel near the upper right
//      edge goes lighter, so any shape gets volume without hand painting.
//   3. Parts that overlap get a thin dark rim of their own colour, so an arm in
//      front of the coat reads as in front. One ink outline goes round the whole.
//   4. Cloth has weight: a hem band, folds that hang from the waist, a belt that
//      cinches. Boots have a sole and a cuff.

import { poly, oval, blob, curve, stroke, rect, mix } from '../core/anime.js';
import { INK } from './kit.js';

function joint(a, b, l1, l2, bend) {
  const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 0.001;
  const d = Math.max(0.01, Math.min(len, l1 + l2 - 0.01));
  const k = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - k * k));
  const ux = dx / len, uy = dy / len;
  return [a[0] + ux * k - uy * h * bend, a[1] + uy * k + ux * h * bend];
}

// A limb with a shape: widths[i] belongs to pts[i]. The line is smoothed first.
function tube(c, col, pts, widths) {
  const line = curve(pts, false, 6), n = line.length, out = [];
  const wAt = i => { const t = i / (n - 1) * (pts.length - 1), a = Math.floor(t), b = Math.min(pts.length - 1, a + 1); return widths[a] + (widths[b] - widths[a]) * (t - a); };
  const L = [], R = [];
  for (let i = 0; i < n; i++) {
    const p = line[Math.max(0, i - 1)], q = line[Math.min(n - 1, i + 1)], d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
    const nx = -(q[1] - p[1]) / d, ny = (q[0] - p[0]) / d, w = wAt(i) / 2;
    L.push([line[i][0] + nx * w, line[i][1] + ny * w]); R.push([line[i][0] - nx * w, line[i][1] - ny * w]);
  }
  poly(c, col, [...L, ...R.reverse()]);
  oval(c, col, pts[0][0], pts[0][1], widths[0] / 2, widths[0] / 2);
  oval(c, col, pts[pts.length - 1][0], pts[pts.length - 1][1], widths[widths.length - 1] / 2, widths[widths.length - 1] / 2);
  return out;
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

const num = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const SHADE = num('#2a1440'), LIGHT = num('#fff0d0');
const lerp = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

// Light from the upper right. Shade a painted part by looking at its own outline.
//   shade: pixels within `deep` diagonal steps of the lower-left edge
//   light: pixels right at the upper-right edge
//   rim:   a 1 pixel dark edge of the part's own colour all round
function shade(k, w, h, o = {}) {
  const deep = o.deep ?? 2, lit = o.lit ?? 1, rimK = o.rim ?? 0.5, dark = o.dark ?? 0.34, glow = o.glow ?? 0.3;
  const img = k.getImageData(0, 0, w, h), d = img.data, a = (x, y) => (x < 0 || y < 0 || x >= w || y >= h) ? 0 : d[(y * w + x) * 4 + 3] > 40;
  const out = new Uint8ClampedArray(d);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4;
    if (d[i + 3] < 40) continue;
    let col = [d[i], d[i + 1], d[i + 2]];
    let shadow = 0, hi = 0;
    for (let s = 1; s <= deep; s++) if (!a(x - s, y + s) || !a(x - s, y) && s === 1) shadow = 1;
    for (let s = 1; s <= lit; s++) if (!a(x + s, y - s)) hi = 1;
    if (hi) col = lerp(col, LIGHT, glow);
    if (shadow) col = lerp(col, SHADE, dark);
    if (rimK && (!a(x - 1, y) || !a(x + 1, y) || !a(x, y - 1) || !a(x, y + 1))) col = lerp(col, SHADE, rimK * 0.8);
    out[i] = col[0]; out[i + 1] = col[1]; out[i + 2] = col[2];
  }
  img.data.set(out);
  k.putImageData(img, 0, 0);
}

function stamp(c, body, ox, oy) {
  const [ink, k] = sheet(1, body.width, body.height);
  k.drawImage(body, 0, 0);
  k.globalCompositeOperation = 'source-in';
  k.fillStyle = INK; k.fillRect(0, 0, ink.width, ink.height);
  for (const [a, d] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) c.drawImage(ink, ox + a, oy + d);
  c.drawImage(body, ox, oy);
}

// A whole person with their feet on the ground at (x, y). s = 1 is 100 pixels
// tall. p is the pose, x toward where they face, y upward.
export function figure(c, x, y, s, o, p = {}) {
  const dir = p.face ?? 1, hipY = p.hip ?? 44, lean = p.lean ?? 0, breath = p.breath ?? 0;
  const bw = Math.ceil(170 * s) + 12, bh = Math.ceil(165 * s) + 20;
  const [body, b] = sheet(0, bw, bh);
  const ox = Math.round(x - bw / 2), oy = Math.round(y - bh + 10);
  const X = u => x + dir * u * s - ox, Y = v => y - v * s - oy, P = ([u, v]) => [X(u), Y(v)];
  const W1 = v => Math.max(1, v * s);
  const hip = [p.hipX ?? 0, hipY], chest = [hip[0] + lean, hipY + 26 + breath];
  const head = [chest[0] + lean * 0.3 + 1, chest[1] + 15 + breath * 0.5];
  const near = p.near ?? [7, 0], far = p.far ?? [-7, 0];
  const hand = p.hand ?? [chest[0] + 10, hipY - 1], back = p.back ?? [chest[0] - 7, hipY - 1];
  const dark = (col, k = 0.3) => mix(col, '#2a1440', k), light = (col, k = 0.28) => mix(col, '#fff0d0', k);
  const boot = o.boot ?? '#6a4a30', legCol = o.legs ?? o.skin, trim = o.hem ?? o.belt ?? dark(o.top, 0.35);
  const fill = (g, col, pts) => poly(g, col, pts.map(P));
  const soft = (g, col, pts) => blob(g, col, pts.map(P));
  const line = (g, col, pts, w = 1) => stroke(g, col, pts.map(P), w);

  // Each part is painted on its own canvas, shaded by its own edges, then laid on the body.
  const part = (paint, o2) => {
    const [kc, g] = sheet(2, bw, bh);
    paint(g);
    shade(g, bw, bh, o2);
    b.drawImage(kc, 0, 0, bw, bh, 0, 0, bw, bh);
  };

  const arm = (to, z) => {
    const front = z > 0, sleeve = front ? o.top : dark(o.top, 0.3), skin = front ? o.skin : dark(o.skin, 0.22);
    const sh = [chest[0] + z * 4, chest[1] - 4], el = joint(sh, to, 14, 14, p.elbow ?? -1);
    const wrist = [el[0] + (to[0] - el[0]) * 0.66, el[1] + (to[1] - el[1]) * 0.66];
    part(g => {
      // forearm skin below the cuff, then the sleeve over the top
      tube(g, skin, [P(wrist), P(to)], [W1(5), W1(4.4)]);
      tube(g, sleeve, [P(sh), P(el), P(wrist)], [W1(10.2), W1(8.4), W1(8.8)]);
      oval(g, sleeve, X(sh[0]), Y(sh[1] + 0.5), W1(4.8), W1(4.4));            // the shoulder, so the arm joins the coat
      tube(g, dark(sleeve, 0.28), [P([el[0] + (wrist[0] - el[0]) * 0.78, el[1] + (wrist[1] - el[1]) * 0.78]), P(wrist)], [W1(8.8), W1(9.4)]);   // a cuff in the same cloth, darker
      // the hand: a palm and a thumb
      oval(g, skin, X(to[0]), Y(to[1]), W1(3.8), W1(4));
      oval(g, skin, X(to[0] + 3), Y(to[1] + 1.5), W1(1.6), W1(2.4));
    }, { rim: front ? 0.6 : 0.45, deep: 3, lit: 2, dark: 0.42, glow: 0.36 });
  };

  const leg = (foot, z) => {
    const front = z > 0, col = front ? legCol : dark(legCol, 0.3), shoe = front ? boot : dark(boot, 0.4);
    const top = [hip[0] + z * 3, hip[1]], ankle = [foot[0], foot[1] + 6], knee = joint(top, ankle, 20, 20, 1);
    const calf = [knee[0] + (ankle[0] - knee[0]) * 0.34, knee[1] + (ankle[1] - knee[1]) * 0.34];
    part(g => {
      tube(g, col, [P(top), P(knee), P(calf), P(ankle)], [W1(13.5), W1(9.2), W1(10.2), W1(7)]);
      line(g, dark(col, 0.4), [[knee[0] - 2, knee[1] + 3.5], [knee[0] + 3, knee[1] + 4.5]], 1);           // the crease at the knee
      tube(g, dark(col, 0.3), [P([ankle[0] + (knee[0] - ankle[0]) * 0.16, ankle[1] + (knee[1] - ankle[1]) * 0.16]), P(ankle)], [W1(8.4), W1(8.8)]);   // gathered at the ankle
      // a boot with a sole, a toe cap and a cuff
      soft(g, shoe, [[foot[0] - 5, foot[1] + 10], [foot[0] + 3, foot[1] + 10], [foot[0] + 9, foot[1] + 4.5], [foot[0] + 10, foot[1] + 1], [foot[0] - 5, foot[1]]]);
      fill(g, dark(shoe, 0.5), [[foot[0] - 5, foot[1] + 1.6], [foot[0] + 10, foot[1] + 1.6], [foot[0] + 10, foot[1]], [foot[0] - 5, foot[1]]]);
      fill(g, light(shoe, 0.18), [[foot[0] - 5, foot[1] + 11], [foot[0] + 3, foot[1] + 11], [foot[0] + 3, foot[1] + 8], [foot[0] - 5, foot[1] + 8]]);
    }, { rim: front ? 0.6 : 0.45, deep: 3, lit: 2, dark: 0.42, glow: 0.36 });
    return knee;
  };

  // hair behind the shoulders
  if (o.style === 'long') soft(b, dark(o.hair, 0.2), [[head[0] - 2, head[1] + 10], [head[0] - 13, head[1] + 4], [head[0] - 14, head[1] - 17], [head[0] - 6, head[1] - 20], [head[0] + 1, head[1] - 8]]);
  if (!p.noBackArm) arm(back, -1);
  const kf = leg(far, -1), kn = leg(near, 1);

  // the body: shoulders wider than the waist, a belt that cinches, a hem that flares
  const drop = (k, v) => [hip[0] + (k[0] - hip[0]) * v, hip[1] + (k[1] - hip[1]) * v];
  const long = o.robe ? 1.3 : 0.55, hemF = drop(kf, long), hemN = drop(kn, long);
  const fwd = hemF[0] > hemN[0] ? hemF : hemN, aft = fwd === hemF ? hemN : hemF, mid = [(fwd[0] + aft[0]) / 2, (fwd[1] + aft[1]) / 2];
  part(g => {
    const shape = [[chest[0] - 9, chest[1] + 2], [chest[0] + 8, chest[1] + 3], [chest[0] + 11.5, chest[1] - 6], [hip[0] + 7.5, hip[1] + 8],
      [fwd[0] + 9, fwd[1]], [mid[0], mid[1] - 2.5], [aft[0] - 9, aft[1]], [hip[0] - 9.5, hip[1] + 8], [chest[0] - 12, chest[1] - 6]];
    soft(g, o.top, shape);
    // folds hang from the belt down to the hem
    for (let i = 0; i < 3; i++) {
      const u = -6 + i * 6 + (p.swing ?? 0) * (i - 1) * 0.5, top = [hip[0] + u * 0.7, hip[1] + 4], bot = [mid[0] + u * 1.1 + (fwd[0] - aft[0]) * 0.04 * (i - 1), mid[1] + 1.5];
      line(g, dark(o.top, 0.38), [top, [(top[0] + bot[0]) / 2 + (i - 1) * 0.8, (top[1] + bot[1]) / 2], bot], 1);
    }
    line(g, trim, [[aft[0] - 8, aft[1] + 1.5], [mid[0], mid[1] - 0.5], [fwd[0] + 8, fwd[1] + 1.5]], W1(2.2));
    if (o.belt) { line(g, o.belt, [[hip[0] - 9, hip[1] + 7], [hip[0] + 8.5, hip[1] + 7]], W1(4)); rect(g, light(o.belt, 0.5), X(hip[0] + 3), Y(hip[1] + 9), W1(2.6), W1(4)); }
    if (o.collar) line(g, o.collar, [[chest[0] - 4, chest[1] + 3], [chest[0] + 3, chest[1] - 7], [chest[0] + 7, chest[1] + 2]], W1(3));
    if (o.spots) for (let i = 0; i < 7; i++) rect(g, o.spots, X(chest[0] - 5 + (i * 5) % 11), Y(chest[1] - 6 - (i * 7) % 20), W1(2), W1(2));
  }, { deep: 4, lit: 2, rim: 0.3, dark: 0.4, glow: 0.3 });

  // neck and head, three quarters toward where they face (same as figure() in ch1.js)
  const hx = head[0], hy = head[1], up = p.up ?? 0;
  tube(b, dark(o.skin, 0.25), [P([chest[0] + 1, chest[1] + 1]), P([hx, hy - 8])], [W1(8), W1(8)]);
  oval(b, o.skin, X(hx), Y(hy + 0.5), W1(11.5), W1(11.5));
  soft(b, o.skin, [[hx - 7, hy - 3], [hx + 11, hy - 1], [hx + 10, hy - 8], [hx + 3, hy - 12.5], [hx - 4, hy - 10]]);
  oval(b, mix(o.skin, '#e05858', 0.28), X(hx + 6), Y(hy - 5), W1(2.6), W1(1.7));
  rect(b, o.skin, X(hx + 11) - W1(1), Y(hy - 0.5 + up), W1(2.2), W1(2.6));
  const eye = (u, wide) => {
    if (p.blink) { line(b, '#24102a', [[u - wide / 2, hy], [u + wide / 2, hy]], 1); return; }
    const w = W1(wide), h = W1(4.4), ex = Math.round(X(u) - w / 2), ey = Math.round(Y(hy + 2 + up * 0.5));
    rect(b, '#24102a', ex, ey, w, h);
    if (s > 0.6) rect(b, '#ffffff', ex + (dir > 0 ? w - 1 : 0), ey, 1, 1);
  };
  eye(hx + 7.5, 2.6); eye(hx + 1, 2.4);
  if (s > 0.5) { line(b, dark(o.hair, 0.15), [[hx + 5.5, hy + 4.5 + up], [hx + 10, hy + 4 + up]], 1); line(b, dark(o.hair, 0.15), [[hx - 1, hy + 4 + up], [hx + 3, hy + 4.5 + up]], 1); }
  if (p.talk) oval(b, '#3a0c14', X(hx + 5), Y(hy - 6.5), W1(2.4), W1(2.2));
  else if (s > 0.5) line(b, '#7a2c30', [[hx + 2.5, hy - 5.5], [hx + 4.5, hy - 6.8], [hx + 7.5, hy - 5.5]], 1);
  oval(b, dark(o.skin, 0.18), X(hx - 4), Y(hy - 1), W1(2.2), W1(3));
  const G = 1.22, Xh = u => X(hx + (u - hx) * G), Yh = v => Y(hy + (v - hy) * G), Ph = ([u, v]) => [Xh(u), Yh(v)];
  if (o.beard) { soft(b, o.beard, [[hx - 3, hy - 3], [hx + 4, hy - 6], [hx + 12, hy - 5], [hx + 10, hy - 14], [hx + 3, hy - 18], [hx - 4, hy - 10]]); line(b, dark(o.beard, 0.2), [[hx + 1, hy - 10], [hx + 3, hy - 16]]); if (p.talk) oval(b, '#3a0c14', X(hx + 6), Y(hy - 7), W1(2.2), W1(1.8)); }
  if (o.style !== 'none') {
    soft(b, o.hair, [[hx + 12, hy + 4], [hx + 10, hy + 11], [hx + 1, hy + 15], [hx - 9, hy + 12], [hx - 13, hy + 3], [hx - 12, hy - 7], [hx - 7, hy - 7], [hx - 6, hy + 2], [hx - 1, hy + 6], [hx + 3, hy + 9], [hx + 7, hy + 6]]);
    line(b, light(o.hair, 0.22), [[hx - 7, hy + 10], [hx + 1, hy + 12.5], [hx + 7, hy + 10]]);
  }
  if (o.style === 'bun' || o.style === 'topknot') { const [u, v] = o.style === 'bun' ? [hx - 13, hy + 2] : [hx - 2, hy + 17]; oval(b, o.hair, X(u), Y(v), W1(6), W1(6)); oval(b, light(o.hair, 0.22), X(u - 1), Y(v + 2), W1(2), W1(1.5)); }
  const shapeLine = (g, col, pts) => { stroke(g, INK, [...pts, pts[0]], 2); poly(g, col, pts); };
  if (o.hat) o.hat(b, Xh, Yh, s * G, hx, hy, Ph, shapeLine);
  if (!p.noArm) arm(hand, 1);

  stamp(c, body, ox, oy);
  const at = ([u, v]) => [x + dir * u * s, y - v * s];
  return { X: u => x + dir * u * s, Y: v => y - v * s, head: at(head), hand: at(hand), back: at(back) };
}

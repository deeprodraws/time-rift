// Parts for a big painted close up, made like the Constantinople merchant in
// ch2cityfolk.js: a three quarter head facing right (about 64..130 across,
// 40..114 down), and hands whose four fingers and thumb are separate pieces.
// Flip the finished picture for someone who faces left. Original art in code.

import { rect, poly, oval, curve, stroke, onto, mix } from '../core/anime.js';
import { INK } from './kit.js';
import { layer } from './ch2cityfolk.js';

export const tones = (skin, shade, light) => ({ skin, shade, light, dark: mix(shade, '#3c1424', 0.35), tip: mix(light, '#fff0e4', 0.45) });
export const sheetOf = (c, w, h) => (paint, line) => layer(c, paint, line, w, h);

// A rounded, tapering piece from a to b.
export function capsule(c, col, [ax, ay], [bx, by], w0, w1) {
  const d = Math.hypot(bx - ax, by - ay) || 1, nx = -(by - ay) / d, ny = (bx - ax) / d;
  poly(c, col, [[ax + nx * w0 / 2, ay + ny * w0 / 2], [bx + nx * w1 / 2, by + ny * w1 / 2], [bx - nx * w1 / 2, by - ny * w1 / 2], [ax - nx * w0 / 2, ay - ny * w0 / 2]]);
  oval(c, col, ax, ay, w0 / 2, w0 / 2); oval(c, col, bx, by, w1 / 2, w1 / 2);
}

export function limbs(c, col, pts, w0, w1) {
  const at = i => w0 + (w1 - w0) * i / (pts.length - 1);
  for (let i = 1; i < pts.length; i++) capsule(c, col, pts[i - 1], pts[i], at(i - 1), at(i));
}

// An elbow is round, not a corner: the middle point of three becomes a soft bend.
export function bend(pts) {
  if (pts.length !== 3) return pts;
  const [a, b, c] = pts, p = [a[0] + (b[0] - a[0]) * 0.45, a[1] + (b[1] - a[1]) * 0.45], q = [c[0] + (b[0] - c[0]) * 0.45, c[1] + (b[1] - c[1]) * 0.45], out = [a];
  for (let i = 0; i <= 8; i++) { const k = i / 8, j = 1 - k; out.push([0, 1].map(n => j * j * p[n] + 2 * j * k * b[n] + k * k * q[n])); }
  return [...out, c];
}

// A bare forearm: full below the elbow, narrow at the wrist, the flesh hanging under the bone.
export function forearm(sheet, t, a, b, w0, w1, o = {}) {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / d, ny = (b[0] - a[0]) / d, under = o.under ?? (ny >= 0 ? 1 : -1);
  const wide = k => w1 + (w0 - w1) * (k < 0.28 ? 0.86 + 0.14 * Math.sin(k / 0.28 * Math.PI / 2) : (1 + Math.cos((k - 0.28) / 0.72 * Math.PI)) / 2);
  const at = (k, v) => [a[0] + (b[0] - a[0]) * k + nx * v * under, a[1] + (b[1] - a[1]) * k + ny * v * under];
  const ks = [...Array(15)].map((_, i) => i / 14), top = ks.map(k => at(k, -wide(k) * 0.46)), low = ks.map(k => at(k, wide(k) * 0.54));
  sheet(g => {
    poly(g, t.skin, [...top, ...low.slice().reverse()]); oval(g, t.skin, a[0], a[1], w0 * 0.43, w0 * 0.43);
    onto(g, () => {
      poly(g, mix(t.skin, t.shade, 0.5), [...ks.map(k => at(k, wide(k) * 0.12)), at(1.1, w1), at(-0.3, w0)]);
      poly(g, t.shade, [...ks.map(k => at(k, wide(k) * 0.26)), at(1.1, w1), at(-0.3, w0)]);
      stroke(g, t.light, ks.slice(1, 12).map(k => at(k, -wide(k) * 0.3)), 3, 1);
      stroke(g, mix(t.skin, t.shade, 0.6), [at(0.62, -w1 * 0.05), at(0.94, w1 * 0.04)], 1);
    });
  });
}

// The mouth of a sleeve, wrapped round the arm at (x, y): a curved band, with the dark
// inside of the sleeve showing on the far side. a: the way the arm runs on from here.
export function cuff(sheet, x, y, a, w, col, trim, inside = '#2c1c20') {
  const arc = (r, dx) => { const P = place(x, y, a); return P([...Array(9)].map((_, i) => { const v = -1 + i / 4; return [dx + r * Math.sqrt(Math.max(0, 1 - v * v)), v * w / 2]; })); };
  sheet(g => { stroke(g, inside, arc(w * 0.2, 3), 3); stroke(g, col, arc(w * 0.2, 0), 7); stroke(g, trim, arc(w * 0.2, 1), 2); });
}

// A sleeve or bare forearm: shaded underneath, lit on top, with folds.
export function sleeve(sheet, pts, w0, w1, col, o = {}) {
  pts = bend(pts);
  sheet(g => {
    limbs(g, col, pts, w0, w1);
    onto(g, () => {
      limbs(g, o.dark ?? mix(col, '#2a1440', 0.32), pts.map(([a, b]) => [a + (o.sx ?? 0), b + w0 * 0.42]), w0 * 0.7, w1 * 0.7);
      stroke(g, o.light ?? mix(col, '#fff0d0', 0.3), pts.map(([a, b]) => [a - (o.sx ?? 0) * 0.5, b - w0 * 0.3]), 3, 1);
      if (o.over) o.over(g);
    });
  });
}

// Puts points drawn round (0, 0) at (x, y): turned by a, mirrored by d, sized by k.
export const place = (x, y, a = 0, d = 1, k = 1) => pts => pts.map(([u, v]) => {
  const p = u * d * k, q = v * k; return [x + p * Math.cos(a) - q * Math.sin(a), y + p * Math.sin(a) + q * Math.cos(a)];
});

// One finger, its own outlined piece: lit above, shaded below, a crease at each
// joint and a nail at the tip. pts run from the knuckle to the tip.
export function finger(sheet, t, pts, w0, w1, nail = true) {
  sheet(g => {
    limbs(g, t.skin, pts, w0, w1);
    onto(g, () => {
      stroke(g, t.shade, pts.map(([a, b]) => [a, b + w0 * 0.36]), Math.max(1, w0 * 0.3));
      stroke(g, t.light, pts.map(([a, b]) => [a, b - w0 * 0.3]), 1);
      for (let i = 1; i < pts.length - 1; i++) rect(g, t.shade, pts[i][0], pts[i][1] - w0 * 0.3, 1, w0 * 0.55);
      if (nail) {
        const n = pts.length - 1, [bx, by] = pts[n], [ax, ay] = pts[n - 1], d = Math.hypot(bx - ax, by - ay) || 1, ux = (bx - ax) / d, uy = (by - ay) / d;
        oval(g, t.tip, bx + ux * w1 * 0.16, by + uy * w1 * 0.16 - w1 * 0.12, w1 * 0.34 + 0.4, w1 * 0.3 + 0.4);
      }
    });
  });
}

// A hand closed round an upright shaft at (x, y). The arm comes from the side
// the knuckles are on (left when d is 1). Paint the shaft first.
export function gripHand(sheet, t, x, y, { a = 0, d = 1, k = 1 } = {}) {
  const P = place(x, y, a, d, k);
  for (let i = 3; i >= 0; i--) finger(sheet, t, P([[-9, -8 + i * 6.2], [0, -11 + i * 6.2], [7 - Math.abs(i - 1) * 1.2, -8 + i * 6.2]]), 7.4 * k, (i === 3 ? 5.4 : 6.2) * k);
  sheet(g => {
    poly(g, t.skin, curve(P([[-17, 15], [-21, 4], [-18, -9], [-11, -15], [-5, -13], [-5, -4], [-6, 8], [-9, 16]]), true));
    onto(g, () => {
      poly(g, t.shade, P([[-24, 22], [-24, -8], [-17, -10], [-15, 6], [-14, 20]]));
      for (let i = 0; i < 4; i++) { const [[u, v]] = P([[-7, -9 + i * 6.2]]); rect(g, t.light, u - 2, v - 1, 4, 2); rect(g, t.shade, u - 2, v + 2, 5, 1); }
    });
  });
  finger(sheet, t, P([[-13, -11], [-5, -16], [4, -17]]), 8 * k, 6.4 * k);
}

// A flat hand seen from its back, fingers straight out to the right.
export function flatHand(sheet, t, x, y, { a = 0, d = 1, k = 1 } = {}) {
  const P = place(x, y, a, d, k);
  finger(sheet, t, P([[-4, -9], [5, -14], [13, -15]]), 7.5 * k, 5.6 * k);
  const len = [23, 27, 25, 18];
  for (let i = 3; i >= 0; i--) finger(sheet, t, P([[2, -6 + i * 5.2], [2 + len[i] * 0.5, -7 + i * 5], [len[i], -6 + i * 4.6]]), 6.6 * k, (i === 3 ? 4.6 : 5.4) * k);
  sheet(g => {
    poly(g, t.skin, curve(P([[-20, -6], [-10, -11], [0, -10], [7, -6], [8, 4], [5, 12], [-6, 14], [-20, 9]]), true));
    onto(g, () => {
      poly(g, t.shade, P([[-24, 7], [-6, 9], [8, 8], [8, 18], [-24, 18]]));
      for (let i = 0; i < 4; i++) { const [[u, v]] = P([[4, -6 + i * 5.1]]); rect(g, t.light, u - 2, v - 1, 3, 2); rect(g, t.shade, u + 2, v - 1, 1, 3); }
      for (let i = 0; i < 2; i++) stroke(g, mix(t.skin, t.shade, 0.5), P([[-12, -2 + i * 5], [-1, -3 + i * 5]]), 1);
    });
  });
}

// A hand that points along +x: first finger out, the others folded, thumb across.
export function pointHand(sheet, t, x, y, { a = 0, d = 1, k = 1 } = {}) {
  const P = place(x, y, a, d, k);
  sheet(g => {
    poly(g, t.skin, curve(P([[-12, -7], [-2, -11], [9, -10], [14, -4], [12, 10], [2, 13], [-12, 8]]), true));
    onto(g, () => { poly(g, t.shade, P([[-16, 5], [0, 8], [14, 6], [14, 18], [-16, 18]])); stroke(g, t.light, P([[-8, -7], [6, -8]]), 1); });
  });
  finger(sheet, t, P([[6, -6], [20, -8], [33, -8]]), 7.6 * k, 5.2 * k);
  for (let i = 2; i >= 0; i--) finger(sheet, t, P([[6, 0 + i * 5], [15 - i, 0 + i * 5], [12 - i, 4 + i * 4.6]]), 6.4 * k, 5.6 * k, false);
  finger(sheet, t, P([[-5, -1], [4, 1], [11, 5]]), 7.4 * k, 5.6 * k);
}

// ---------------------------------------------------------------- the head

function bigEye(c, x, y, blink, o) {
  const [lx, ly] = o.look ?? [2, 0], w = o.eye ?? 6;
  if (blink) { stroke(c, mix(o.t.skin, o.t.light, 0.3), [[x - w + 1, y - 1], [x + w - 1, y - 1]], 4); stroke(c, INK, [[x - w - 1, y + 1], [x, y + 3], [x + w, y + 1]], 2); return; }
  oval(c, '#f6ecdf', x, y + 1, w, 3.8); rect(c, '#d8c4bc', x - w + 1, y - 1, w * 2 - 2, 1);
  c.save(); c.beginPath(); c.ellipse(x, y + 1, w, 4, 0, 0, Math.PI * 2); c.clip();
  oval(c, mix(o.iris ?? '#5c3818', '#000000', 0.35), x + lx, y + 1 + ly, 3.6, 4); oval(c, o.iris ?? '#5c3818', x + lx, y + 1.6 + ly, 2.7, 3);
  rect(c, '#140810', x + lx - 1, y + ly, 3, 3); rect(c, '#ffffff', x + lx - 1, y - 1 + ly, 2, 1);
  c.restore();
  stroke(c, INK, [[x - w - 1, y], [x - 3, y - 3], [x + 3, y - 3], [x + w + 1, y - 1]], 2);
  if (o.lash) { stroke(c, INK, [[x - w - 1, y - 1], [x - w - 3, y - 3]], 1); rect(c, INK, x - 4, y - 5, 2, 2); }
  stroke(c, o.t.dark, [[x - 4, y + 6], [x + 4, y + 6]], 1);
}

// o: t (tones), blink, talk, look [x, y], iris, brow, jaw ('full' under a beard,
// 'soft' or 'strong'), nose (0 small, 1 large), lip, old, lash, earring, stern.
export function bigHead(c, sheet, o) {
  const t = o.t, n = o.nose ?? 1;
  poly(c, t.shade, [[76, 92], [112, 92], [114, 122], [96, 132], [74, 122]]);
  poly(c, t.dark, [[76, 99], [112, 99], [110, 112], [96, 119], [75, 111]]);
  sheet(g => {
    oval(g, t.skin, 62, 76, 7, 10); oval(g, t.shade, 63, 77, 4, 6); stroke(g, t.light, curve([[57, 70], [60, 66], [66, 68]]), 1);
    if (o.earring) { oval(g, o.earring, 61, 89, 3, 4); oval(g, t.dark, 61, 89, 1.4, 2); }
  });
  const jaw = { full: [[121, 98], [108, 112], [92, 112], [76, 100]], strong: [[121, 96], [116, 108], [104, 115], [92, 112], [76, 99]], soft: [[121, 92], [115, 105], [105, 112], [93, 108], [77, 95]] }[o.jaw ?? 'full'];
  sheet(g => {
    poly(g, t.skin, curve([[64, 56], [74, 42], [108, 42], [121, 52], [121, 64], [123, 78], ...jaw, [66, 80]], true));
    onto(g, () => {
      poly(g, t.shade, [[58, 40], [80, 40], [76, 60], [79, 76], [75, 90], [84, 104], [92, 116], [58, 116]]);
      for (let y = 44; y < 100; y += 2) rect(g, t.shade, y < 60 ? 78 : y < 76 ? 77 : 76, y, 3, 1);
      if (o.jaw && o.jaw !== 'full') { poly(g, t.shade, [[84, 106], [100, 109], [114, 105], [112, 118], [84, 118]]); oval(g, mix(t.skin, t.light, 0.5), 109, 107, 4, 2); }
      poly(g, t.light, [[96, 46], [118, 48], [121, 56], [108, 58], [98, 55]]);
      oval(g, mix(t.skin, t.light, 0.45), 92, 81, 8, 4);
      g.globalAlpha = o.blush ?? 0.16; oval(g, '#e05050', 90, 87, 8, 4); g.globalAlpha = 1;
      // nose: it starts between the eyes and stays inside the face, the far eye sits past it
      const ny = n ? 84 : 82, tip = n ? 109 : 107;
      poly(g, t.shade, curve([[103, 62], [106, 70], [tip + 3, ny - 4], [tip + 4, ny + 1], [tip, ny + 4], [tip - 4, ny - 4], [102, 70]], true));
      stroke(g, t.light, curve([[102, 65], [104, 73], [tip - 2, ny - 3]]), 3, n ? 4 : 3);
      oval(g, mix(t.skin, t.light, 0.5), tip - 2, ny - 1, n ? 4 : 3, 3);
      stroke(g, t.dark, curve([[tip - 9, ny - 2], [tip - 10, ny + 2], [tip - 6, ny + 4], [tip, ny + 4], [tip + 4, ny + 1]]), 1);
      rect(g, t.dark, tip - 7, ny + 2, 3, 2);
      rect(g, t.shade, 84, 61, 14, 2); rect(g, t.shade, 110, 61, 9, 2);
      if (o.old) { for (const p of [[[96, 50], [106, 49], [118, 51]], [[94, 54], [104, 53], [112, 54]], [[78, 70], [82, 72]], [[78, 75], [82, 75]], [[84, 77], [91, 78], [97, 77]], [[102, 88], [98, 94]]]) stroke(g, t.shade, curve(p), 1); }
    });
  });
  bigEye(c, 89, 69, o.blink, { ...o, t }); bigEye(c, 114, 69, o.blink, { ...o, t, eye: (o.eye ?? 6) - 1 });
  const b = o.brow ?? '#2c1814', bw = o.browW ?? 4, low = o.stern ? 3 : 0, up = o.wide ? -3 : 0;
  stroke(c, b, curve([[78, 62 + up], [85, 57 + up], [93, 57 + up + low * 0.4], [101, 61 + low + up]]), bw, 2);
  stroke(c, b, curve([[108, 60 + low + up], [114, 56 + up + low * 0.4], [121, 59 + up]]), bw, 2);
  if (o.jaw && o.jaw !== 'full') mouthOf(c, o, 107, 98);
}

// Lips with a top, a bottom and a line between, or open to speak.
export function mouthOf(c, o, x, y) {
  const lip = o.lip ?? '#a85448', deep = '#5c2024';
  if (o.talk) {
    oval(c, lip, x, y + 1, 8, 5); oval(c, '#3a0c14', x, y + 1, 6, 3.4); rect(c, '#fff4e8', x - 4, y - 2, 8, 2); oval(c, '#b84850', x, y + 3, 4, 1.4);
    return;
  }
  poly(c, lip, [[x - 8, y], [x - 3, y - 2], [x + 1, y - 1], [x + 4, y - 2], [x + 8, y], [x + 4, y + 4], [x - 3, y + 4]]);
  if (o.mood === 'grave') stroke(c, deep, [[x - 8, y + 1], [x, y], [x + 8, y + 1]], 1);
  else stroke(c, deep, curve([[x - 9, y - 1], [x - 4, y + 1], [x + 3, y + 1], [x + 8, y - 2]]), 1);
  rect(c, mix(lip, '#ffe0d0', 0.45), x - 3, y + 2, 7, 1); rect(c, o.t.shade, x - 3, y + 6, 7, 1);
}

// Strands inside a shape that is already painted on g.
export function strands(g, cols, lines, w0 = 2, w1 = 1) { lines.forEach((l, i) => stroke(g, cols[i % cols.length], curve(l), w0, w1)); }

// A full beard and moustache that follow the jaw. long: how far it hangs past the chin.
export function fullBeard(c, sheet, { col, hi, lo, lip = '#b85c4c', talk = 0, long = 0, mouth = true }) {
  sheet(g => {
    poly(g, col, curve([[64, 64], [70, 66], [74, 80], [80, 91], [90, 97], [98, 94], [108, 92], [118, 92], [125, 90], [127, 100], [125, 113 + long * 0.4], [116, 125 + long * 0.9], [103, 128 + long], [88, 121 + long * 0.7], [75, 108 + long * 0.3], [67, 90]], true));
    onto(g, () => {
      for (let i = 0; i < 15; i++) { const x = 70 + i * 3.8, top = 84 + Math.min(12, i * 2.2); stroke(g, i % 3 === 0 ? lo : hi, curve([[x, top + 4], [x + 3, top + 15 + long * 0.4], [x + 8 - i * 0.4, top + 30 + long]]), 1); }
      stroke(g, hi, curve([[125, 94], [124, 108], [114, 122 + long]]), 2, 1);
    });
  });
  if (mouth) {
    if (talk) { oval(c, '#3a0c14', 107, 103, 8, 5); rect(c, '#fff4e8', 102, 99, 10, 2); oval(c, '#b84850', 107, 106, 5, 2); }
    else { oval(c, lip, 107, 102, 8, 3); rect(c, '#5c2024', 100, 101, 15, 1); rect(c, mix(lip, '#ffe0d0', 0.4), 104, 103, 7, 1); }
  }
  sheet(g => {
    poly(g, mix(col, hi, 0.25), curve([[90, 102], [92, 97], [100, 93], [107, 94], [114, 93], [121, 96], [123, 101], [115, 99], [107, 98], [99, 101]], true));
    onto(g, () => stroke(g, hi, curve([[94, 99], [101, 95], [107, 96], [114, 95], [120, 97]]), 1));
  }, null);
}

// A sleeve is outlined all round, but at the shoulder it is one garment with the coat.
// Rub out that line inside the ellipse, leaving the outside edge of the picture alone.
export function melt(c, x, y, rx, ry) {
  const w = c.canvas.width, h = c.canvas.height, d = c.getImageData(0, 0, w, h), a = d.data, was = new Uint8ClampedArray(a);
  const R = parseInt(INK.slice(1, 3), 16), G = parseInt(INK.slice(3, 5), 16), B = parseInt(INK.slice(5, 7), 16);
  const at = (u, v) => (v * w + u) * 4, solid = (u, v) => u >= 0 && v >= 0 && u < w && v < h && was[at(u, v) + 3] > 120;
  const ink = i => was[i] === R && was[i + 1] === G && was[i + 2] === B;
  for (let v = Math.max(0, Math.floor(y - ry)); v < Math.min(h, y + ry); v++) for (let u = Math.max(0, Math.floor(x - rx)); u < Math.min(w, x + rx); u++) {
    if (((u - x) / rx) ** 2 + ((v - y) / ry) ** 2 > 1 || !solid(u, v) || !ink(at(u, v)) || !solid(u - 2, v) || !solid(u + 2, v) || !solid(u, v - 2) || !solid(u, v + 2)) continue;
    for (const [p, q] of [[0, -1], [1, 0], [1, -1], [0, 1], [-1, 0], [2, 0], [0, -2]]) if (solid(u + p, v + q) && !ink(at(u + p, v + q))) { const i = at(u, v), j = at(u + p, v + q); a[i] = was[j]; a[i + 1] = was[j + 1]; a[i + 2] = was[j + 2]; break; }
  }
  c.putImageData(d, 0, 0);
}

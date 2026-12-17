// Pieces shared by chapter 29's shots: close-up heads with their own hats (built
// on the face from the chapter 27 shots), small birds and a few wall details.
// Original art, painted in code.

import { rect, poly, oval, curve, stroke, onto, outline, rnd } from '../core/anime.js';
import { tone, sheet } from './scenery.js';
import { face, put } from './ch27plaza.js';
import { tones } from './closeup.js';

export { put, tones };

// A face with something on its head. extra(g) paints on a sheet the size of the
// face (180 x 220); the head runs about x 62..123, y 40..115, eyes at y 69.
export function head(o, extra) {
  const k = face({ hat: 'none', ...o });
  if (!extra) return k;
  const top = sheet(extra, 180, 220);
  outline(top.getContext('2d'), 180, 220, '#1c0c1c');
  return sheet(g => { g.drawImage(k, 0, 0); g.drawImage(top, 0, 0); }, 180, 220);
}

// A cloth tied over the hair, spotted so that it never reads as hair.
export const headCloth = (col, spot, lit) => g => {
  poly(g, col, curve([[56, 100], [50, 66], [62, 40], [90, 29], [118, 38], [128, 58], [112, 50], [90, 49], [76, 58], [70, 78], [70, 96], [80, 116], [66, 122]], true));
  onto(g, () => {
    poly(g, tone(col, '#1c0c30', 0.4), [[40, 40], [66, 40], [62, 80], [68, 124], [40, 124]]);
    for (let y = 32; y < 122; y += 8) for (let x = 48 + (y % 16 ? 4 : 0); x < 130; x += 9) rect(g, spot, x, y, 2, 2);
    stroke(g, lit, curve([[96, 33], [116, 41], [126, 56]]), 3, 1);
    stroke(g, tone(col, '#1c0c30', 0.5), curve([[62, 56], [88, 40], [114, 45]]), 1);
  });
  poly(g, col, [[68, 112], [84, 124], [72, 140], [66, 126], [52, 134], [58, 116]]);
};

// A soft peaked cap, with or without a red star.
export const peakCap = (col, lit, star = true) => g => {
  poly(g, col, curve([[57, 56], [58, 34], [78, 24], [104, 24], [121, 36], [123, 52], [92, 49]], true));
  onto(g, () => {
    poly(g, tone(col, '#101028', 0.4), [[52, 20], [72, 20], [68, 60], [52, 60]]);
    stroke(g, lit, curve([[82, 26], [104, 26], [119, 37]]), 3, 1);
    stroke(g, tone(col, '#101028', 0.45), curve([[60, 46], [90, 40], [122, 45]]), 1);
  });
  poly(g, tone(col, '#101028', 0.3), curve([[62, 50], [92, 46], [124, 50], [140, 58], [122, 60], [94, 55], [64, 58]], true));
  stroke(g, lit, curve([[96, 48], [124, 51], [138, 57]]), 1);
  if (star) { const pts = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, R = i % 2 ? 3 : 7; pts.push([106 + Math.cos(a) * R, 37 + Math.sin(a) * R]); } poly(g, '#e8342c', pts); rect(g, '#ffb090', 105, 33, 2, 2); }
};

// A safety helmet.
export const hardHat = (col, lit) => g => {
  poly(g, col, curve([[58, 54], [60, 34], [76, 22], [98, 20], [116, 30], [124, 52], [92, 48]], true));
  onto(g, () => {
    poly(g, tone(col, '#3c1430', 0.35), [[50, 16], [72, 16], [70, 60], [50, 60]]);
    stroke(g, lit, curve([[80, 25], [100, 23], [116, 34]]), 4, 1);
    stroke(g, tone(col, '#3c1430', 0.3), curve([[88, 21], [96, 32], [97, 50]]), 4);
  });
  poly(g, col, curve([[50, 52], [92, 45], [132, 52], [134, 58], [92, 54], [52, 60]], true));
  stroke(g, lit, curve([[60, 50], [96, 46], [130, 53]]), 1);
};

// Birds crossing the sky, wings beating.
export function birds(c, f, col, { n = 5, y = 40, speed = 1.6, span = 5 } = {}) {
  for (let i = 0; i < n; i++) {
    const x = (f * speed + i * 31 + (i % 3) * 47) % 560 - 40, Y = y + (i % 4) * 9 + Math.sin(f / 4 + i) * 3, up = (f + i * 2) % 4 < 2 ? -3 : 2;
    stroke(c, col, [[x - span, Y + up], [x, Y], [x + span, Y + up]], 1); rect(c, col, x - 1, Y, 3, 2);
  }
}

// Rows of curved roof tiles inside the shape pts, lit on the ridges.
export function tiles(c, pts, col, { dark = '#140c20', lit = '#ffc890', step = 6, row = 5, seed = 3 } = {}) {
  poly(c, col, pts);
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  c.save(); c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.clip();
  const r = rnd(seed);
  for (let x = x0; x < x1; x += step) { rect(c, tone(col, dark, 0.45), x, y0, 2, y1 - y0); rect(c, tone(col, lit, 0.3), x + 3, y0, 1, y1 - y0); }
  for (let y = y0 + row; y < y1; y += row) for (let x = x0; x < x1; x += step) rect(c, r() > 0.8 ? tone(col, lit, 0.35) : tone(col, dark, 0.35), x + 2, y, step - 2, 1);
  c.restore();
}

export const poster = (A, keys, t, every) => keys[Math.floor(t / every) % keys.length];
export const star5 = (c, col, x, y, R) => { const pts = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, d = i % 2 ? R * 0.42 : R; pts.push([x + Math.cos(a) * d, y + Math.sin(a) * d]); } poly(c, col, pts); };
export { rect, poly, oval };

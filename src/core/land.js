// Ground, trees and small helpers for worlds painted by a chapter itself.
// Everything here draws once into a picture. Light comes from the top left.

export const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
export function hash(x, y, s = 0) { let h = (x * 374761393 + y * 668265263 + s * 2147483647) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967295; }
// smooth value noise, 0 to 1
export function noise(x, y, size, s = 0) {
  const u = x / size, v = y / size, i = Math.floor(u), j = Math.floor(v), f = u - i, g = v - j, a = f * f * (3 - 2 * f), b = g * g * (3 - 2 * g);
  const p = hash(i, j, s), q = hash(i + 1, j, s), r = hash(i, j + 1, s), t = hash(i + 1, j + 1, s);
  return p + (q - p) * a + (r - p) * b + (p - q - r + t) * a * b;
}
// a value from 0 to 1 picks a step of a palette, with a little dither between steps
export function step(pal, v, x, y) { return pal[Math.max(0, Math.min(pal.length - 1, Math.floor(v * pal.length + ((x + y) % 2 ? 0.16 : -0.16))))]; }

// how far a point is from a bent line [[x, y], ...]
export function lineDist(x, y, pts) {
  let best = 1e9;
  for (let i = 1; i < pts.length; i++) {
    const [ax, ay] = pts[i - 1], [bx, by] = pts[i], dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
    best = Math.min(best, Math.hypot(x - ax - dx * t, y - ay - dy * t));
  }
  return best;
}

// how close each point is to any of the bent lines, worked out every 4 pixels and blended between
export function roadMap(w, h, roads) {
  const Q = 4, cw = Math.ceil(w / Q) + 2, ch = Math.ceil(h / Q) + 2, m = new Float32Array(cw * ch);
  for (let j = 0; j < ch; j++) for (let i = 0; i < cw; i++) { let d = 1e9; for (const p of roads) d = Math.min(d, lineDist(i * Q, j * Q, p)); m[j * cw + i] = d; }
  return (x, y) => { const u = x / Q, v = y / Q, i = u | 0, j = v | 0, f = u - i, g = v - j, k = j * cw + i; return (m[k] * (1 - f) + m[k + 1] * f) * (1 - g) + (m[k + cw] * (1 - f) + m[k + cw + 1] * f) * g; };
}

// paint a picture pixel by pixel: at(x, y) gives [r, g, b, a?] or null. then(c) draws details on top.
export function paintLand(scene, key, w, h, at, then) {
  if (scene.textures.exists(key)) scene.textures.remove(key);
  const t = scene.textures.createCanvas(key, w, h), c = t.getContext(), img = c.createImageData(w, h), d = img.data;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const p = at(x, y); if (!p) continue;
    const i = (y * w + x) * 4; d[i] = p[0]; d[i + 1] = p[1]; d[i + 2] = p[2]; d[i + 3] = p[3] ?? 255;
  }
  c.putImageData(img, 0, 0);
  if (then) then(c);
  t.refresh();
  return key;
}

// leaves: overlapping round clumps, each lit from the top left. pal runs dark to light.
export function leaves(R, blobs, pal, seed = 1) {
  for (const [cx, cy, rx, ry] of blobs) for (let y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y++) for (let x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x++) {
    const nx = (x - cx) / rx, ny = (y - cy) / ry, r = nx * nx + ny * ny;
    if (r > 0.82 + hash(x, y, seed) * 0.32) continue;
    const v = 0.52 - 0.42 * (nx * 0.55 + ny * 0.85) + (noise(x, y, 2.6, seed) - 0.5) * 0.62;
    R(step(pal, Math.max(0, Math.min(0.99, v)), x, y), x, y, 1, 1);
  }
}

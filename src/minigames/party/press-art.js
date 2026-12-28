// Press Photographer (chapter 24): everything painted for the three meetings.
// A place is five pictures that slide at different speeds: the sky, FAR (mountains, sea, lake),
// MID (the palace), the ground where people stand, and leaves close to the camera. On the ground
// stand the exhibits (item + a white card), the leaders, and small things worth a picture.
// Light comes from the upper left. All of it is painted once, into plain blocks of pixels.
import { sh, mixc, rgb } from '../../fight/paint.js';

export const WW = 1060, WH = 320, GY = 204;                    // size of a place, where its ground starts
export const FAR = { f: 0.18, w: 590, h: 170 }, MID = { f: 0.5, w: 780, h: 214 };
export const PLACES = ['tehran', 'yalta', 'potsdam'];
const TAU = Math.PI * 2, INKY = '#1a1026';

// ---------- the brush ----------
const seen = {}, u32 = c => (typeof c === 'number' ? c : seen[c] ?? (seen[c] = (([r, g, b]) => ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0)(rgb(c))));
const hash = (a, b = 0) => { let n = Math.imul((a | 0) * 374761 + (b | 0) * 668265 + 13, 1274126177); n = Math.imul(n ^ (n >>> 13), 1103515245); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
const noise = (x, y, s) => { x /= s; y /= s; const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v; };
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const ramps = {}, ramp = c => ramps[c] || (ramps[c] = [sh(c, -2.1), sh(c, -1.3), sh(c, -0.6), c, sh(c, 0.9), sh(c, 1.9)]);
const lit = (x, y) => { const q = Math.min(1, x * x + y * y), l = x * -0.55 + y * -0.62 + Math.sqrt(1 - q) * 0.55; return l > 0.9 ? 5 : l > 0.62 ? 4 : l > 0.15 ? 3 : l > -0.2 ? 2 : l > -0.55 ? 1 : 0; };
const grad = (stops, n = 64) => Array.from({ length: n }, (_, i) => { const t = i / (n - 1); let k = 0; while (k < stops.length - 2 && t > stops[k + 1][0]) k++; const [a, c] = stops[k], [b, d] = stops[k + 1]; return u32(mixc(c, d, clamp((t - a) / (b - a), 0, 1))); });

class Brush {
  constructor(w, h) { this.w = w; this.h = h; this.d = new Uint32Array(w * h); this.ox = this.oy = 0; }
  at(x, y) { this.ox = x; this.oy = y; return this; }
  each(x0, y0, x1, y1, f) {
    const { ox, oy, w, h, d } = this, X0 = Math.max(0, Math.floor(x0 + ox)), X1 = Math.min(w - 1, Math.ceil(x1 + ox)), Y0 = Math.max(0, Math.floor(y0 + oy)), Y1 = Math.min(h - 1, Math.ceil(y1 + oy));
    for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) { const c = f(x - ox, y - oy); if (c) d[y * w + x] = u32(c); }
    return this;
  }
  R(c, x, y, w = 1, h = 1) {
    const X0 = Math.max(0, Math.round(x + this.ox)), Y0 = Math.max(0, Math.round(y + this.oy)), X1 = Math.min(this.w, Math.round(x + this.ox) + Math.round(w)), Y1 = Math.min(this.h, Math.round(y + this.oy) + Math.round(h)), k = u32(c);
    for (let j = Y0; j < Y1; j++) this.d.fill(k, j * this.w + X0, Math.max(j * this.w + X0, j * this.w + X1)); return this;
  }
  E(c, cx, cy, rx, ry) { const k = u32(c); for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) { const q = (y + 0.5 - cy) / ry; if (q * q > 1) continue; const a = rx * Math.sqrt(1 - q * q), x0 = Math.round(cx - a); this.R(k, x0, y, Math.round(cx + a) - x0, 1); } return this; }
  P(c, pts) {
    let y0 = 1e9, y1 = -1e9; for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    for (let y = Math.floor(y0); y < Math.ceil(y1); y++) { const q = y + 0.5, xs = []; for (let i = 0; i < pts.length; i++) { const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % pts.length]; if ((ay <= q && by > q) || (by <= q && ay > q)) xs.push(ax + (q - ay) / (by - ay) * (bx - ax)); } xs.sort((a, b) => a - b); for (let i = 0; i + 1 < xs.length; i += 2) { const a = Math.round(xs[i]); this.R(c, a, y, Math.round(xs[i + 1]) - a, 1); } }
    return this;
  }
  L(c, x0, y0, x1, y1, w = 1, h = w) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) this.R(c, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, w, h); return this; }
  // a see-through colour over what is already painted. f(x, y) may give its strength
  glaze(c, a, x, y, w, h, f) {
    const k = u32(c), kr = k & 255, kg = (k >> 8) & 255, kb = (k >> 16) & 255, { ox, oy, d } = this;
    for (let j = Math.max(0, Math.round(y + oy)); j < Math.min(this.h, Math.round(y + oy + h)); j++) for (let i = Math.max(0, Math.round(x + ox)); i < Math.min(this.w, Math.round(x + ox + w)); i++) {
      const n = j * this.w + i, o = d[n]; if (!o) continue; const q = f ? a * f(i - ox, j - oy) : a; if (q <= 0) continue;
      const r = o & 255, g = (o >> 8) & 255, b = (o >> 16) & 255; d[n] = ((255 << 24) | ((b + (kb - b) * q) << 16) | ((g + (kg - g) * q) << 8) | (r + (kr - r) * q)) >>> 0;
    }
    return this;
  }
  ball(r, cx, cy, rx, ry = rx, k = 0, leafy = 0) { return this.each(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => { const a = (x + 0.5 - cx) / rx, b = (y + 0.5 - cy) / ry; return a * a + b * b <= 1 && r[clamp(lit(a, b) + k + (leafy ? Math.floor(hash(x >> 1, y) * 3.2) - 1 : 0), 0, 5)]; }); }
  outline(c = INKY) { const { w, h, d } = this, k = u32(c), hit = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (!d[i] && ((x && d[i - 1]) || (x < w - 1 && d[i + 1]) || (y && d[i - w]) || (y < h - 1 && d[i + w]))) hit.push(i); } hit.forEach(i => { d[i] = k; }); return this; }
  draw(b, x, y, flip) { x = Math.round(x + this.ox); y = Math.round(y + this.oy); for (let j = Math.max(0, -y); j < b.h && j + y < this.h; j++) for (let i = 0; i < b.w; i++) { const c = b.d[j * b.w + (flip ? b.w - 1 - i : i)], X = x + i; if (c && X >= 0 && X < this.w) this.d[(j + y) * this.w + X] = c; } return this; }
}
const kept = {};                                               // finished blocks that other pictures reuse
const block = (key, w, h, paint) => { if (kept[key]) return kept[key]; const b = kept[key] = new Brush(w, h); paint(b, w, h); b.at(0, 0); return b; };
function tex(S, key, w, h, paint) {
  if (S.textures.exists(key)) return key;
  const b = block(key, w, h, paint), t = S.textures.createCanvas(key, w, h), c = t.getContext(), im = c.createImageData(w, h);
  new Uint32Array(im.data.buffer).set(b.d); c.putImageData(im, 0, 0); t.refresh(); return key;
}

// ---------- things that grow ----------
// a crown of leaves: many small lit balls inside an ellipse, dark ones first
function crown(b, cx, cy, rx, ry, col, seed, r0 = 7) {
  const r = ramp(col), n = Math.round(rx * ry / (r0 * 3.2)), list = [];
  for (let i = 0; i < n; i++) { const a = hash(i, seed) * TAU, q = Math.sqrt(hash(i, seed + 7)), x = Math.cos(a) * q, y = Math.sin(a) * q; list.push([x, y, r0 * (0.6 + hash(i, seed + 3) * 0.7)]); }
  list.sort((p, q) => (q[0] + q[1] * 1.4) - (p[0] + p[1] * 1.4));
  for (const [x, y, s] of list) b.ball(r, cx + x * rx, cy + y * ry, s, s * 0.85, x * 0.6 + y > 0.45 ? -2 : x * 0.6 + y > 0 ? -1 : 0, 1);
  for (let i = 0; i < n * 3; i++) { const a = hash(i, seed + 11) * TAU, q = 0.75 + hash(i, seed + 12) * 0.33, x = Math.cos(a) * q, y = Math.sin(a) * q; b.R(r[x * 0.6 + y > 0.2 ? 1 : x + y < -0.6 ? 5 : 3], cx + x * rx, cy + y * ry, 2, 1 + (i & 1)); }
}
function trunk(b, x, y, h, w, col) { const r = ramp(col); b.each(x - w, y - h, x + w, y, (X, Y) => { const t = (y - Y) / h, half = w * (0.5 - t * 0.16) + Math.max(0, 0.16 - t) * w * 1.5; const u = (X - x) / half; return Math.abs(u) <= 1 && r[clamp(Math.round(3.4 - u * 1.9 + (noise(X * 2, Y, 4) - 0.5) * 2), 0, 5)]; }); }
const tree = (key, w, h, trunkH, tw, bark, blobs, col, seed) => block(key, w, h, b => { trunk(b, w / 2, h - 2, trunkH, tw, bark); b.L(sh(bark, -1), w / 2, h - trunkH * 0.75, w * 0.3, h - trunkH - 12, 3); b.L(bark, w / 2, h - trunkH * 0.7, w * 0.7, h - trunkH - 14, 3); blobs.forEach(([x, y, rx, ry, k = 0], i) => crown(b, x, y, rx, ry, sh(col, k), seed + i * 5)); });
const cypress = (key, w, h, col, seed, snow) => block(key, w, h, b => { const r = ramp(col); trunk(b, w / 2, h - 1, 12, 5, '#5a4436'); b.each(0, 0, w, h - 8, (x, y) => { const t = y / (h - 8), half = (w / 2 - 1) * Math.pow(Math.sin(Math.PI * Math.min(1, 0.06 + t * 0.86)), 0.75) * (0.82 + noise(y, seed, 5) * 0.3), u = (x + 0.5 - w / 2) / half; if (Math.abs(u) > 1) return 0; const n = noise(x * 1.8, y * 0.55, 3.2); if (snow && u < 0.15 && n > 0.66 && noise(x, y, 7) > 0.45) return '#dfe8f6'; return r[clamp(Math.round(2.6 - u * 1.7 + (n - 0.5) * 3.4), 0, 5)]; }); });

// ---------- the three skies ----------
function sky(S, i) {
  const G = [[[0, '#4f7fb8'], [0.45, '#a9c2cf'], [0.72, '#f4d9a8'], [1, '#f8c07c']], [[0, '#6f9cd4'], [0.4, '#a8c8e6'], [0.62, '#f0e2dc'], [1, '#ffd9c0']], [[0, '#3f8fd8'], [0.5, '#7cbcec'], [0.85, '#cdeaf2'], [1, '#eef6e4']]][i];
  const C = [['#ffe9c4', '#f2b98a', '#c98f92'], ['#fffaf4', '#f0dfe2', '#b9bfdc'], ['#ffffff', '#e6f0fa', '#b4cfe8']][i], sc = [[70, 11], [90, 15], [58, 26]][i], th = [0.6, 0.57, 0.6][i];
  return tex(S, 'pr_sky' + i, 480, 250, (b, w, h) => {
    const g = grad(G, 90);
    b.each(0, 0, w, h, (x, y) => {
      const v = noise(x, y * sc[0] / sc[1], sc[0]) * 0.6 + noise(x + 90, y * sc[0] / sc[1], sc[0] / 2.6) * 0.28 + noise(x, y * 2.2, 9) * 0.12 - (y > 150 ? (y - 150) / 300 : 0);
      if (v > th) { const up = noise(x - 5, (y - 5) * sc[0] / sc[1], sc[0]) * 0.6 + noise(x + 85, (y - 5) * sc[0] / sc[1], sc[0] / 2.6) * 0.28 + 0.06; return v > th + 0.05 && up > v + 0.015 ? C[2] : v < th + 0.035 ? C[1] : up < v - 0.03 ? C[0] : C[1]; }
      return g[clamp(Math.floor(y / h * 90), 0, 89)];
    });
    if (i === 0) for (let r = 40; r > 0; r -= 4) b.glaze('#fff2c8', 0.08, 392 - r, 128 - r, r * 2, r * 2, (x, y) => (Math.hypot(x - 392, y - 128) < r ? 1 : 0));
  });
}

// ---------- far away ----------
// a mountain range: lit and shaded faces, snow above a line
function range(b, w, base, hgt, seed, rock, snowY, snow = ['#fffaf0', '#dfe4f4', '#9fa9d2']) {
  const r = ramp(rock), H = Array.from({ length: w + 8 }, (_, x) => base - hgt * (0.35 + 0.5 * noise(x, seed, 95) + 0.24 * noise(x, seed + 9, 34) + 0.1 * noise(x, seed + 5, 11)));
  b.each(0, 0, w - 1, base, (x, y) => {
    if (y < H[x]) return 0; const d = y - H[x], z = noise(x + d * 0.55, seed + y * 0.12, 15) - noise(x + 5 + d * 0.55, seed + y * 0.12, 15) + (noise(x, y, 6) - 0.5) * 0.22 + (H[x + 3] - H[x]) * -0.045, k = z > 0.12 ? 4 : z > -0.04 ? 3 : z > -0.2 ? 2 : 1;
    if (y < snowY + (noise(x, seed + 3, 13) - 0.5) * 36 + (k < 3 ? -7 : 5)) return snow[k > 3 ? 0 : k > 2 ? 0 : k > 1 ? 1 : 2]; return r[k];
  });
}
const haze = (b, col, a, y0, y1, w) => b.glaze(col, a, 0, y0, w, y1 - y0, (x, y) => (y - y0) / (y1 - y0));
function far(S, i) {
  return tex(S, 'pr_far' + i, FAR.w, FAR.h, (b, w, h) => {
    if (i === 0) {
      range(b, w, h, 150, 4, '#8a86b0', 84, ['#fff4dc', '#f0c9b4', '#a89ac6']); haze(b, '#f0c8a4', 0.7, 60, h, w); range(b, w, h, 62, 31, '#a08a94', -50); haze(b, '#e8b898', 0.55, 110, h, w);
      // the roofs of the town: flat houses, two domes, wind towers
      for (let k = 0; k < 70; k++) { const x = hash(k, 5) * w, y = 134 + hash(k, 6) * 24, s = 10 + hash(k, 7) * 14, c = ['#d8ab84', '#c99a7c', '#e4bd92'][k % 3]; b.R(c, x, y, s, h - y); b.R(sh(c, 1), x, y, s, 1); b.R(sh(c, -0.9), x + s - 3, y + 1, 3, h - y); if (k % 2) b.R(sh(c, -1.8), x + 3, y + 5, 2, 3); if (k % 9 === 0) { b.R(c, x + 2, y - 12, 6, 12); b.R(sh(c, -1.6), x + 3, y - 10, 1, 6); b.R(sh(c, -1.6), x + 5, y - 10, 1, 6); } }
      for (const [x, s] of [[150, 13], [430, 17]]) { b.R('#d8ab84', x - s, 128, s * 2, 40); b.ball(ramp('#4fa3a8'), x, 128, s, s * 1.1); b.R('#d8ab84', x - s, 129, s * 2, 40); b.R('#f0d8a8', x - s, 129, s * 2, 2); b.R('#e8c060', x, 128 - s * 1.1 - 5, 1, 6); for (const q of [-s - 6, s + 3]) { b.R('#e0b890', x + q, 104, 4, 60); b.R('#4fa3a8', x + q - 1, 102, 6, 4); b.R('#4fa3a8', x + q + 1, 98, 2, 4); } }
      haze(b, '#eebf9c', 0.45, 120, h, w);
    } else if (i === 1) {
      // the Black Sea, and a snowy cape
      const g = grad([[0, '#b4c8de'], [0.25, '#7f9fc4'], [1, '#466a98']], 60);
      b.each(0, 78, w, h, (x, y) => { const d = (y - 78) / (h - 78), n = noise(x * (1.2 - d * 0.7), y * (3.4 - d * 2), 5), s = Math.exp(-(((x - 190) / (26 + d * 60)) ** 2)); return n > 0.86 - s * 0.4 ? (s > 0.2 ? '#f6f1e6' : '#a9c0dc') : g[clamp(Math.floor(d * 60 + (n - 0.5) * 9), 0, 59)]; });
      const c = new Brush(330, 128); range(c, 330, 128, 128, 57, '#7c88b0', 78, ['#fbfcff', '#d6e0f2', '#93a5cc']); c.each(0, 0, 330, 128, (x, y) => (x < 90 && y < 128 - (x / 90) ** 1.6 * 128 ? 0 : 0));
      for (let y = 0; y < 128; y++) for (let x = 0; x < 330; x++) { const cut = 118 - Math.pow(x / 200, 1.15) * 112; if (y < cut) c.d[y * 330 + x] = 0; }
      b.draw(c, 260, 0); haze(b, '#c6d4e8', 0.5, 50, 128, w); for (let k = 0; k < 40; k++) b.R('#dce8f4', 262 + hash(k, 2) * 320, 126 + hash(k, 3) * 4, 3 + hash(k, 4) * 8, 1);
      // a gray ship at anchor
      b.at(96, 82); b.P('#5a6a8c', [[0, 6], [58, 6], [52, 12], [5, 12]]); b.R('#6f80a2', 14, 1, 24, 5); b.R('#8494b4', 20, -4, 9, 5); b.R('#4c5a7a', 32, -5, 4, 7); b.R('#4c5a7a', 24, -14, 1, 10); b.R('#4c5a7a', 6, 3, 8, 1); b.R('#4c5a7a', 40, 3, 9, 1); b.R('#c8d6ea', 2, 12, 52, 1); b.at(0, 0);
    } else {
      // woods and the lake behind the palace, a church dome of the town
      b.at(0, 0); b.R('#8fb4a8', 0, 100, w, 70); b.ball(ramp('#8fb0a4'), 118, 78, 14, 17); b.R('#a8bcb0', 104, 79, 28, 30); b.R('#d0dcc8', 104, 79, 28, 2); for (let k = 0; k < 6; k++) b.R('#7f9c98', 106 + k * 5, 83, 2, 16); b.R('#a8bcb0', 115, 52, 6, 10); b.R('#d8c070', 117, 46, 2, 7);
      for (let k = 0; k < 60; k++) crown(b, k * 10 - 4 + hash(k, 4) * 8, 108 - hash(k, 5) * 13, 13, 15, mixc('#5f9a72', '#8fbca0', hash(k, 6)), k, 5);
      haze(b, '#bfe0d8', 0.5, 80, 130, w); const g = grad([[0, '#c4e6ee'], [0.4, '#8cc4dc'], [1, '#5a9cc4']], 40);
      b.each(0, 122, w, h, (x, y) => { const n = noise(x * 0.6, y * 3, 5); return n > 0.8 ? '#eefaf8' : g[clamp(Math.floor((y - 122) / 48 * 40 + (n - 0.5) * 10), 0, 39)]; });
      for (const x of [220, 372]) { b.P('#fff8ea', [[x, 108], [x, 130], [x + 12, 130]]); b.P('#e4e4e0', [[x - 2, 112], [x - 2, 130], [x - 9, 130]]); b.R('#8a5a3c', x - 9, 131, 21, 3); }
    }
  });
}

// ---------- the palaces ----------
const arch = (b, c, x, y, w, h) => { b.R(c, x, y + w / 2, w, h - w / 2); b.E(c, x + w / 2, y + w / 2, w / 2, w / 2); };
function tehran(b, w, h) {
  const base = h, wall = ramp('#ecd2a4'), tile = ramp('#2f8f9c'), deep = '#5a3a4c';
  // the garden wall with a tile band, then the palace in the middle of it
  b.R(wall[3], 0, base - 46, w, 46); b.R(wall[4], 0, base - 48, w, 3); b.R(tile[3], 0, base - 45, w, 4); for (let x = 0; x < w; x += 6) b.R(tile[5], x + 2, base - 44, 2, 2); for (let x = 8; x < w; x += 34) { arch(b, wall[2], x, base - 36, 22, 36); arch(b, wall[1], x + 2, base - 33, 19, 33); b.R(wall[4], x + 2, base - 4, 19, 4); }
  const X = 216, W = 352, top = base - 128;
  b.R(wall[3], X, top, W, 128); b.R(wall[4], X, top, 3, 128); b.R(wall[2], X + W - 5, top, 5, 128);
  // cornice, tiles and railing on the roof
  b.R(sh('#ecd2a4', -1.4), X, top + 12, W, 2); b.R(tile[3], X, top + 3, W, 9); for (let x = X; x < X + W - 4; x += 8) { b.R(tile[5], x + 3, top + 5, 2, 2); b.R('#f4d06a', x + 3, top + 8, 2, 2); b.R(tile[1], x + 7, top + 3, 1, 9); } b.R(wall[5], X - 4, top - 2, W + 8, 5); b.R(wall[2], X - 4, top + 2, W + 8, 1); for (let x = X; x < X + W; x += 7) b.R(wall[4], x, top - 9, 3, 7); b.R(wall[5], X - 2, top - 11, W + 4, 2);
  // two floors of pointed windows between white columns, colored glass above
  for (let k = 0; k < 12; k++) { const x = X + 9 + k * 28.6; if (k > 3 && k < 8) continue; for (const [y, H] of [[top + 19, 42], [top + 72, 50]]) { arch(b, wall[1], x, y, 19, H); arch(b, deep, x + 2, y + 2, 15, H - 2); for (let q = 0; q < 5; q++) b.R(['#e8a83c', '#c84a4a', '#3f9ac0', '#5fae6a', '#e8a83c'][q], x + 3 + q * 3, y + 6 + Math.abs(q - 2), 2, 5); b.R('#fff0cc', x + 9, y + 13, 1, H - 13); b.R('#fff0cc', x + 2, y + 23, 15, 1); b.R('#f6b96a', x + 3, y + 25, 5, 8); b.R('#a86a5c', x + 11, y + 25, 5, 8); } b.R(wall[5], x - 2, top + 64, 23, 3); b.R(wall[1], x - 2, top + 67, 23, 1); for (let q = 0; q < 6; q++) b.R(wall[5], x + q * 4, top + 58, 1, 6); b.R(wall[5], x - 1, top + 57, 21, 1); }
  // the great arched hall, open to the garden, with mirrors and lamps inside
  const cx = X + W / 2, aw = 100; b.R(wall[4], cx - aw / 2 - 8, top - 16, aw + 16, 144); b.R(wall[5], cx - aw / 2 - 12, top - 20, aw + 24, 5); b.R(wall[1], cx + aw / 2 + 5, top - 15, 3, 143);
  b.R(tile[2], cx - aw / 2 - 3, top - 11, aw + 6, 139); for (let y = top - 9; y < base; y += 7) for (const x of [cx - aw / 2 - 1, cx + aw / 2 - 2]) { b.R('#f4d06a', x, y, 2, 2); b.R(tile[5], x, y + 3, 2, 2); } for (let x = cx - aw / 2 + 3; x < cx + aw / 2 - 3; x += 7) { b.R('#f4d06a', x, top - 9, 2, 2); b.R(tile[5], x + 3, top - 9, 2, 2); }
  b.each(cx - 44, top - 5, cx + 44, base, (x, y) => { const u = Math.abs(x + 0.5 - cx) / 43, Y = y - (top - 4), hh = Y < 46 ? Math.pow(Y / 46, 0.62) : 1; if (u > hh) return 0; const n = noise(x * 1.4, y * 1.4, 4); if (u > hh - 0.09) return '#fff0cc'; return Y < 52 && (Math.floor(x / 5) + Math.floor(y / 5)) % 2 && n > 0.35 ? (n > 0.6 ? '#ffe2a0' : '#d09a78') : mixc('#8a5260', '#4c3048', Math.min(1, Y / 90)); });
  for (const x of [-26, 0, 26]) { b.R('#f8d890', cx + x, top + 40, 1, 18); b.ball(ramp('#ffd27a'), cx + x + 0.5, top + 62, 5, 4); b.glaze('#ffcf78', 0.35, cx + x - 14, top + 48, 28, 28, (a, y) => 1 - Math.hypot(a - cx - x, y - top - 62) / 14); }
  for (const x of [-34, -14, 14, 34]) { b.R('#fff4dc', cx + x - 2, top + 46, 5, 82); b.R('#d8bfa8', cx + x + 1, top + 46, 2, 82); b.R('#fffaf0', cx + x - 4, top + 42, 9, 4); b.R('#d8bfa8', cx + x - 4, base - 6, 9, 6); }
  b.R('#e4c8a0', cx - 62, base - 6, 124, 6); b.R('#fff0d0', cx - 62, base - 7, 124, 1);
  // old plane trees in autumn color
  const pl = (k, c, s) => tree('pl' + k, 150, 178, 92, 15, '#c8b49c', [[78, 62, 62, 44, -0.5], [48, 66, 40, 34], [100, 56, 40, 36], [74, 36, 44, 30, 0.5]], c, s);
  b.draw(pl(0, '#d88a34', 3), 84, base - 176); b.draw(pl(1, '#c86a32', 40), 556, base - 176); b.draw(pl(0, '#d88a34', 3), 664, base - 170, true); b.draw(pl(1, '#c86a32', 40), -62, base - 172, true);
  b.glaze('#f4b070', 0.13, 0, 0, w, h);
}
function yalta(b, w, h) {
  const base = h, st = ramp('#f3f0ee'), glass = '#5f789e', roof = ramp('#8b8fa8');
  const win = (x, y, W, H, round) => { b.R(st[5], x - 2, y - 2, W + 4, H + 4); b.R(st[2], x + W, y, 2, H + 2); if (round) { arch(b, glass, x, y, W, H); b.R('#8fa8c8', x + 1, y + W / 2, 2, H * 0.4); } else { b.R(glass, x, y, W, H); b.R('#93acca', x, y, 3, H * 0.4); } b.R(st[5], x + W / 2, y, 1, H); b.R(st[5], x, y + H * 0.45, W, 1); b.R(st[1], x - 2, y + H + 2, W + 4, 1); b.R('#ffffff', x - 3, y + H + 1, W + 6, 1); };
  // the sea wall on the left, the white palace to the right of it
  const X = 236, W = 470, top = base - 126; b.R(st[3], X, top, W, 126); b.each(X, top, X + W - 1, base - 1, (x, y) => ((y - top) % 9 === 0 && y > top + 70 ? st[2] : noise(x, y, 8) > 0.72 ? st[4] : 0)); b.R(st[5], X, top, 3, 126);
  for (const [y, k] of [[top - 5, 5], [top + 62, 4]]) { b.R(st[k], X - 5, y, W + 10, 4); b.R(st[1], X - 4, y + 4, W + 8, 2); }
  for (let x = X; x < X + W; x += 6) b.R(st[4], x, top - 12, 3, 7); b.R('#ffffff', X - 3, top - 15, W + 6, 3); b.R('#ffffff', X - 5, top - 7, W + 10, 2);
  for (let k = 0; k < 15; k++) { const x = X + 12 + k * 31; if (k > 3 && k < 9) { win(x + 2, top + 16, 16, 38, true); continue; } win(x, top + 14, 17, 36, k % 2); win(x, top + 78, 17, 36, true); }
  // the famous porch: three deep round arches on thin columns
  const px = X + 128, pw = 168; b.R(st[4], px - 6, top + 60, pw + 12, 66); b.R('#ffffff', px - 9, top + 57, pw + 18, 4); b.R(st[1], px - 8, top + 61, pw + 16, 2); for (let k = 0; k < 5; k++) { const x = px + 2 + k * 33; arch(b, st[1], x, top + 70, 28, 56); arch(b, '#4d5f86', x + 2, top + 73, 24, 53); b.R('#6f84ac', x + 4, top + 96, 6, 24); b.R('#ffe0a0', x + 13, top + 90, 5, 7); b.glaze('#ffd890', 0.5, x + 5, top + 80, 20, 26, (a, y) => 1 - Math.hypot(a - x - 15, y - top - 93) / 13); b.R(st[5], x - 4, top + 84, 5, 42); b.R(st[2], x, top + 84, 1, 42); b.R('#ffffff', x - 5, top + 82, 7, 3); }
  for (let x = px - 6; x < px + pw + 6; x += 6) b.R(st[5], x, top + 50, 3, 7); b.R('#ffffff', px - 8, top + 47, pw + 16, 3);
  // the tower
  const tx = X + 352; b.R(st[4], tx, top - 62, 62, 188); b.R(st[5], tx, top - 62, 3, 188); b.R(st[2], tx + 54, top - 62, 8, 188); b.R(st[1], tx + 61, top - 62, 1, 188); b.R('#ffffff', tx - 5, top - 66, 72, 5); b.R(st[1], tx - 4, top - 61, 70, 2); for (let k = 0; k < 3; k++) { arch(b, '#54688f', tx + 7 + k * 17, top - 52, 12, 34); b.R(st[5], tx + 5 + k * 17, top - 34, 14, 2); } win(tx + 22, top + 4, 17, 34, true); win(tx + 22, top + 74, 17, 40, true); b.R('#ffffff', tx - 3, top - 14, 68, 4); b.P(roof[3], [[tx - 5, top - 66], [tx + 31, top - 84], [tx + 67, top - 66]]); b.P('#f8fbff', [[tx - 5, top - 67], [tx + 31, top - 86], [tx + 46, top - 77], [tx + 20, top - 74], [tx + 6, top - 66]]);
  // snow on every ledge
  for (let x = X - 4; x < X + W; x++) if (noise(x, 3, 14) > 0.4) b.R('#ffffff', x, top - 17, 1, 2);
  // cypresses in front of the walls, and an old wall above the sea
  b.each(0, base - 26, 236, base, (x, y) => (y < base - 24 ? '#ffffff' : (y - base + 24) % 8 === 0 || (x + (Math.floor((y - base) / 8) % 2) * 9) % 18 === 0 ? st[1] : st[noise(x, y, 6) > 0.6 ? 3 : 2]));
  const cy = (k, s, sn) => cypress('cy' + k, 26 + k * 4, 130 + k * 26, '#33604c', s, sn);
  [[8, 0], [40, 1], [176, 2], [206, 0], [332, 1], [530, 2], [664, 1], [700, 2], [742, 0]].forEach(([x, k]) => b.draw(cy(k, 8 + k, true), x, base - 128 - k * 26, k === 1));
  b.glaze('#ffe4cc', 0.1, 0, 0, w, h);
}
function potsdam(b, w, h) {
  const base = h, brick = ramp('#c9785a'), roof = ramp('#a4503e'), cream = ramp('#f6e8c8'), beam = '#5a3a30';
  const win = (x, y, W, H) => { b.R(beam, x - 1, y - 1, W + 2, H + 2); b.R('#fff8e4', x, y, W, H); b.R('#4f6e88', x + 1, y + 1, W - 2, H - 2); b.R('#9fc4d4', x + 1, y + 1, 4, H * 0.4); for (let q = x + 4; q < x + W - 1; q += 4) b.R('#fff8e4', q, y, 1, H); for (let q = y + 5; q < y + H - 1; q += 5) b.R('#fff8e4', x, q, W, 1); };
  const tiles = (x0, y0, x1, y1, s) => b.each(x0, y0, x1, y1, (x, y) => { const t = (y - y0) / (y1 - y0), in0 = x0 + (1 - t) * s, in1 = x1 - (1 - t) * s; if (x < in0 || x > in1) return 0; const row = Math.floor((y - y0) / 4), n = hash(Math.floor((x + row % 2 * 3) / 6), row + 40); return (y - y0) % 4 === 3 ? roof[1] : roof[n > 0.8 ? 5 : n > 0.45 ? 4 : n > 0.12 ? 3 : 2]; });
  const chimney = (x, y, H) => { b.each(x, y, x + 13, y + H, (X, Y) => ((Y - y) % 4 === 3 ? brick[1] : brick[X - x > 9 ? 1 : (X + Y) % 9 === 0 ? 4 : X - x < 3 ? 4 : 3])); b.R(brick[4], x - 2, y - 3, 18, 4); b.R(brick[1], x - 2, y + 1, 18, 1); b.R(brick[2], x + 1, y - 8, 4, 5); b.R(brick[2], x + 8, y - 8, 4, 5); };
  const X = 96, W = 588, top = base - 86;
  for (const x of [168, 250, 352, 470, 590]) chimney(x, base - 176 + (x % 3) * 5, 46);
  tiles(X - 10, base - 146, X + W + 10, top + 2, 26); for (let x = X + 16; x < X + W - 20; x += 3) b.R(roof[5], x, base - 147, 2, 1);
  // brick below, white plaster with dark beams above
  b.each(X, top, X + W - 1, base, (x, y) => (y < top + 38 ? cream[noise(x, y, 7) > 0.7 ? 4 : 3] : (y - top) % 4 === 0 ? brick[2] : (x + (Math.floor((y - top) / 4) % 2) * 4) % 8 === 0 ? brick[2] : brick[hash(Math.floor(x / 8), Math.floor((y - top) / 4)) > 0.7 ? 4 : 3]));
  b.R(sh('#5a3a30', -1), X, top + 1, W, 4); b.R(beam, X, top + 36, W, 4); b.R(beam, X, top + 18, W, 2); for (let x = X; x < X + W; x += 14) b.R(beam, x, top, 3, 38); for (let k = 0; k < 10; k++) { const x = X + 14 + k * 56; b.L(beam, x, top + 36, x + 12, top + 20, 3, 2); b.L(beam, x + 28, top + 36, x + 16, top + 20, 3, 2); }
  for (let k = 0; k < 10; k++) { const x = X + 32 + k * 56; win(x, top + 8, 20, 22); win(x - 2, top + 50, 24, 26); }
  // two tall gables, with windows, and between them the arched gate
  for (const [gx, gw] of [[200, 108], [452, 108]]) {
    b.R(cream[3], gx, top - 16, gw, 56); b.each(gx, top + 38, gx + gw - 1, base, (x, y) => ((y - top) % 4 === 0 ? brick[2] : (x + (Math.floor((y - top) / 4) % 2) * 4) % 8 === 0 ? brick[2] : brick[3])); b.P(cream[3], [[gx, top - 14], [gx + gw / 2, base - 182], [gx + gw, top - 14]]);
    b.R(cream[5], gx, top - 14, 2, 50); b.glaze('#5a3a5c', 0.25, gx + gw, top + 4, 9, 82);
    for (let k = 0; k <= 8; k++) { const x = gx + k * (gw - 3) / 8, t = 1 - Math.abs(x + 1.5 - gx - gw / 2) / (gw / 2), y = top - 14 - t * 82; b.R(beam, x, y, 3, top + 38 - y); } for (const y of [top + 36, top + 10, top - 16, top - 44]) { const t = clamp((top - 14 - y) / 82, 0, 1); b.R(beam, gx + t * gw / 2, y, gw * (1 - t), 3); }
    win(gx + 34, top - 38, 40, 20); win(gx + 24, top - 10, 60, 19); b.R(brick[3], gx + 24, top + 46, 60, 32); win(gx + 26, top + 48, 56, 28);
    for (const s of [-1, 1]) { b.P(roof[3], [[gx + gw / 2, base - 190], [gx + gw / 2, base - 181], [gx + gw / 2 + s * (gw / 2 + 8), top - 6], [gx + gw / 2 + s * (gw / 2 + 8), top - 15]]); b.L(s < 0 ? roof[5] : roof[2], gx + gw / 2, base - 190, gx + gw / 2 + s * (gw / 2 + 8), top - 16, 2, 2); }
  }
  const ax = 356; b.R(cream[4], ax - 4, top + 26, 56, 60); b.R(cream[2], ax + 48, top + 26, 4, 60); b.R(cream[5], ax - 7, top + 23, 62, 4); arch(b, beam, ax + 3, top + 34, 42, 52); arch(b, '#9fc48c', ax + 6, top + 38, 36, 48); b.R('#d8e8b8', ax + 6, base - 14, 36, 14); b.ball(ramp('#6fa468'), ax + 15, base - 22, 9, 10); b.ball(ramp('#7fb070'), ax + 34, base - 24, 9, 12);
  // ivy climbs the walls, linden trees stand at both ends
  for (const [x, y, n] of [[120, base - 40, 70], [320, base - 30, 60], [430, base - 44, 80], [664, base - 50, 80]]) for (let k = 0; k < n; k++) { const q = hash(k, x), y1 = y - q * 40, s = 2 + hash(k, x + 1) * 3; b.ball(ramp(k % 3 ? '#4f8a48' : '#6aa452'), x + (hash(k, x + 2) - 0.5) * (30 - q * 14), y1 + hash(k, x + 3) * 44, s, s); }
  const li = tree('li', 170, 196, 84, 14, '#6a5244', [[86, 78, 74, 56, -0.4], [48, 84, 42, 38], [122, 78, 42, 40], [82, 42, 54, 36, 0.6]], '#6aa83e', 9); b.draw(li, -72, base - 194); b.draw(li, 676, base - 194, true); b.draw(li, 20, base - 186, true);
  for (const x of [292, 312, 566]) { crown(b, x, base - 10, 16, 12, '#4f8f4a', x, 5); }
}
const mid = (S, i) => tex(S, 'pr_mid' + i, MID.w, MID.h, (b, w, h) => [tehran, yalta, potsdam][i](b, w, h));

// ---------- the ground ----------
function ground(S, i) {
  return tex(S, 'pr_ground' + i, WW, WH - GY, (b, w, h) => {
    const persp = y => 0.35 + (y / h) * 0.9;                 // things get bigger toward the camera
    if (i === 0) {
      const g = ramp('#e2bd88'); b.each(0, 0, w, h, (x, y) => { const s = persp(y), n = noise(x / s, y * 2.6 / s, 9) * 0.6 + noise(x / s, y * 2.6 / s, 3) * 0.4; return g[n > 0.72 ? 4 : n > 0.3 ? 3 : 2]; });
      b.R('#7a9a4c', 0, 0, w, 9); b.each(0, 0, w, 12, (x, y) => (y < 9 + noise(x, 1, 5) * 4 ? ramp('#7f9c48')[clamp(Math.floor(noise(x, y * 2, 3) * 6), 1, 4)] : 0));
      // a long pool with a tiled edge runs across the garden
      const y0 = 24, y1 = 46, water = grad([[0, '#8fc4c8'], [0.4, '#4f9cae'], [1, '#2f7690']], 30);
      b.each(214, y0 - 6, 846, y1 + 8, (x, y) => { const sk = (y - y0) * 1.1, a = x - 220 + sk, z = 840 - x + sk; if (a < -6 || z < -6) return 0; if (y < y0 || y >= y1 || a < 0 || z < 0) { const e = Math.floor((x + y) / 7) % 2; return y >= y1 + 4 ? '#8a6a70' : y >= y1 ? (e ? '#2f8f9c' : '#e8dcc0') : y < y0 - 3 ? '#fff2d4' : '#f0dcb4'; } const n = noise(x * 0.5, y * 2.4, 4), pal = noise(x * 0.8, 3, 16); return n > 0.82 ? '#fff0cc' : pal > 0.56 && y < y0 + 15 ? water[clamp(Math.floor(n * 8), 0, 29)] : water[clamp(Math.floor((y - y0) / (y1 - y0) * 26 + (n - 0.5) * 10), 0, 29)]; });
      // Persian carpets laid out where the guests walk
      for (const [cx, cy, cw, ch, c] of [[528, 96, 210, 30, '#a83a3c'], [150, 86, 130, 22, '#2f5f86'], [914, 90, 140, 22, '#a83a3c']]) { const R = ramp(c); b.each(cx - cw / 2 - 14, cy - ch / 2, cx + cw / 2 + 14, cy + ch / 2, (x, y) => { const v = (y - cy) / (ch / 2), hw = cw / 2 + v * 12, u = (x - cx) / hw; if (Math.abs(v) > 1 || Math.abs(u) > 1.03) return 0; if (Math.abs(u) > 1) return (y & 1) ? '#f4e6c8' : 0; const e = Math.min((1 - Math.abs(u)) * hw / 3, (1 - Math.abs(v)) * ch / 2 / 1.6); if (e < 1) return R[1]; if (e < 2.6) return (Math.floor(u * hw / 4) & 1) ? '#ecc878' : R[4]; if (e < 3.4) return '#26304c'; const m = Math.abs(u) * 3.2 + Math.abs(v); if (m < 0.42) return '#ecc878'; if (m < 0.7) return '#26304c'; if (m < 0.95) return '#e8dcc0'; return (Math.abs((Math.abs(u) * 8 + Math.abs(v) * 2) % 1 - 0.5) < 0.12) ? '#ecc878' : R[noise(x, y, 4) > 0.6 ? 4 : 3]; }); }
      for (let k = 0; k < 330; k++) { const y = hash(k, 1) * h, s = persp(y); b.R(['#c8642c', '#e09a3a', '#b04a34', '#ecbc50'][k % 4], hash(k, 2) * w, y, 3 * s, 1.6 * s); }
    } else if (i === 1) {
      // pale paving stones with thin snow, and the balustrade above the sea
      const g = ramp('#c4c2d0'); b.each(0, 0, w, h, (x, y) => {
        const z = 1 / (0.16 + y / h * 0.62), X = (x - w / 2) * z * 0.36, Y = z * 13, row = Math.floor(Y / 5), col = Math.floor((X + (row & 1) * 8) / 16), fx = (X + (row & 1) * 8) / 16 - col, fy = Y / 5 - row, sn = noise(x * 0.7, y * 1.9, 26) * 0.7 + noise(x, y * 2, 7) * 0.3;
        if (sn > 0.55) return sn > 0.6 ? (noise(x + 3, y * 2 + 3, 9) > 0.55 ? '#ffffff' : '#eef3fc') : '#c9d5ee'; if (fx < 0.02 * z || fy < 0.012 * z + 0.02) return g[1]; return g[clamp(3 + (hash(col, row) > 0.7 ? 1 : hash(col, row) < 0.25 ? -1 : 0) + (noise(x, y, 5) > 0.75 ? 1 : 0), 1, 5)];
      });
      b.R('#8f9cc0', 0, 26, 330, 3); for (let x = 2; x < 326; x += 9) { b.R('#dfe4f0', x, 8, 5, 18); b.R('#a8b2d0', x + 3, 8, 2, 18); b.R('#dfe4f0', x - 1, 14, 7, 5); b.R('#a8b2d0', x + 4, 14, 2, 5); } b.R('#eef1f8', 0, 2, 330, 6); b.R('#ffffff', 0, 0, 330, 3); b.R('#a8b2d0', 0, 7, 330, 1); b.R('#dfe4f0', 0, 24, 330, 4); for (const x of [0, 106, 214, 320]) { b.R('#e8ecf6', x, -2, 14, 32); b.R('#a8b2d0', x + 10, 0, 4, 30); b.R('#ffffff', x - 1, 0, 16, 4); }
    } else {
      // raked gravel, lawns, and the round bed of red flowers shaped as a star
      const g = ramp('#e4d2a8'), gr = ramp('#7fb648'); b.each(0, 0, w, h, (x, y) => {
        const s = persp(y), lawn = Math.min(Math.hypot((x - 528) / 236, (y - 34) / 27), 9), side = (x < 170 - y * 0.5 || x > 890 + y * 0.5) && y < 62 && y > 6; const inL = lawn < 1 || side; if (inL) { const edge = lawn < 1 ? lawn > 0.965 : false; if (edge) return '#fff4d4'; return gr[clamp(Math.floor(1.6 + noise(x / s, y * 3 / s, 5) * 2.6 + (Math.floor((x + y * 1.5) / 26) & 1) * 0.8), 1, 5)]; }
        const n = noise(x / s, y * 3 / s, 4); return lawn < 1.05 && y > 34 ? g[1] : g[n > 0.74 ? 4 : n > 0.24 ? 3 : 2];
      });
      const cx = 528, cy = 33, star = (k, r) => { const a = -Math.PI / 2 + k * Math.PI / 5; return [cx + Math.cos(a) * (k & 1 ? r * 0.44 : r) * 2.5, cy + Math.sin(a) * (k & 1 ? r * 0.44 : r) * 0.62]; };
      b.E('#4a7a34', cx, cy, 104, 23); b.E('#5f9a3e', cx, cy, 100, 21); const pts = Array.from({ length: 10 }, (_, k) => star(k, 36)); b.P('#a82434', pts); const in5 = new Brush(w, h); in5.P('#ffffff', pts);
      for (let k = 0; k < 900; k++) { const x = Math.floor(cx - 98 + hash(k, 3) * 196), y = Math.floor(cy - 24 + hash(k, 4) * 48); if (in5.d[y * w + x]) b.R(['#e83c44', '#ff6a5c', '#c02a3c', '#ff948a'][k & 3], x, y, 2, 1); else if (k % 3 === 0 && ((x - cx) / 98) ** 2 + ((y - cy) / 20) ** 2 < 1) b.R(['#fff6e0', '#ffe07a', '#88bc58'][k % 9 / 3 | 0], x, y, 2, 1); }
      // shade under the trees
      b.glaze('#4a5a8a', 0.24, 0, 0, w, h, (x, y) => (noise(x, y * 2.4, 30) > 0.5 && (x < 330 || x > 760) ? 1 : 0));
    }
    // the ground is a little darker close to the camera
    b.glaze(['#7a3a5a', '#4a5a9a', '#5a6a4a'][i], 0.3, 0, h - 46, w, 46, (x, y) => (y - h + 46) / 46);
  });
}

// ---------- flags ----------
// 44 x 26 pixels. The American flag of the 1940s: 13 stripes and 48 stars, six rows of eight.
const FLAG = {
  us: (x, y) => (x < 17 && y < 14 ? (x > 0 && x % 2 && y > 0 && y % 2 && y < 13 && x < 17 ? '#ffffff' : '#2c3a72') : (y >> 1) % 2 ? '#f6f0e6' : '#c02c3c'),
  uk: (x, y) => { const cx = Math.abs(x - 21.5), cy = Math.abs(y - 12.5), d1 = Math.abs((x - 21.5) * 13 / 22 - (y - 12.5)), d2 = Math.abs((x - 21.5) * 13 / 22 + (y - 12.5)), d = Math.min(d1, d2); return cx < 2.6 || cy < 2.6 ? '#c8202f' : cx < 4.6 || cy < 4.6 ? '#f6f0e6' : d < 1.1 ? '#c8202f' : d < 3.2 ? '#f6f0e6' : '#27377a'; },
  su: (x, y) => { const s = ['....1.....', '...111....', '....1.....', '...1.1....', '..........', '....111...', '..1..111..', '.111...11.', '111.1..11.', '.1...1.11.', '......11..', '...11111..', '..11..11..', '......1.1.']; return s[y - 2] && s[y - 2][x - 3] === '1' ? '#ffd34a' : '#c4222e'; },
  fr: x => (x < 15 ? '#2c4a9a' : x < 29 ? '#f6f0e6' : '#c8283a'), at: (x, y) => (y < 9 || y > 16 ? '#c8283a' : '#f6f0e6'), pl: (x, y) => (y < 13 ? '#f6f0e6' : '#d02c44'),
  cn: (x, y) => (x < 22 && y < 13 ? (Math.hypot(x - 10.5, y - 6) < 3 ? '#ffffff' : Math.hypot(x - 10.5, y - 6) < 5.4 && (x + y) % 3 ? '#ffffff' : '#26397c') : '#c8202f'), wh: () => '#f8f4ea',
};
const FW = 44, FH = 26;
// a waving flag on a gold-topped pole, frame f of 6
const flagTex = (S, n, f) => tex(S, `pr_flag_${n}${f}`, 56, 118, b => {
  const r = ramp('#c8c0b4'); b.each(4, 6, 6, 117, x => r[[4, 3, 1][x - 4]]); b.ball(ramp('#f0c050'), 5.5, 4, 3, 3);
  for (let x = 0; x < FW; x++) { const p = x / FW * 7 - f / 6 * TAU, amp = Math.min(1, x / 9) * 2.6, dy = Math.round(Math.sin(p) * amp + x * 0.07), l = Math.cos(p); for (let y = 0; y < FH; y++) { const c = FLAG[n](x, y); b.R(l > 0.55 ? sh(c, -0.75) : l < -0.7 ? sh(c, 0.35) : c, 7 + x, 9 + y + dy); } }
  b.outline();
});
const mini = (b, n, x, y, s = 3) => { b.R('#5a4a4a', x - 1, y - 1, 1, FH / s + 9); for (let j = 0; j < Math.floor(FH / s); j++) for (let i = 0; i < Math.floor(FW / s); i++) b.R(n === 'us' ? (i < 6 && j < 4 ? ((i + j) % 2 ? '#2c3a72' : '#a8b4dc') : j % 2 ? '#f6f0e6' : '#c02c3c') : n === 'uk' ? FLAG.uk(Math.round(i * s + s / 2), Math.round(j * s + s / 2)) : n === 'su' ? (i > 0 && i < 4 && j > 0 && j < 4 && (i !== 1 || j !== 1) && (i !== 3 || j !== 3) ? '#ffd34a' : '#c4222e') : FLAG[n](i * s, j * s + 1), x + i, y + j); };

// ---------- people, about four heads tall (34 x 60, feet at y 57) ----------
const SKIN = { a: '#f0b896', b: '#d99a72', c: '#b87850' };
function head(b, x, y, o) {
  const sk = ramp(SKIN[o.skin] || SKIN.a), hr = ramp(o.hair || '#4a3428');
  b.R(sk[1], x - 2, y + 5, 5, 4); b.ball(sk, x + 0.5, y, 6, 7); b.R(sk[2], x - 6, y, 1, 3); b.R(sk[2], x + 6, y, 1, 3);
  if (o.jowl) b.ball(sk, x + 0.5, y + 2.5, 7, 5.5);
  // hair, then the face
  b.each(x - 6, y - 7, x + 7, y + 2, (X, Y) => { const u = (X + 0.5 - x - 0.5) / 6.6, v = (Y + 0.5 - y) / 7.6; return u * u + v * v <= 1 && (Y < y - (o.bald ? 5 : 3) || (Math.abs(u) > 0.76 && Y < y + 1)) && hr[clamp(lit(u, v), 1, 5)]; });
  if (o.long) { b.R(hr[2], x - 7, y - 2, 3, 9); b.R(hr[1], x + 5, y - 2, 3, 9); b.R(hr[4], x - 5, y - 6, 6, 1); }
  b.R('#2a1828', x - 3, y, 2, 2); b.R('#2a1828', x + 3, y, 2, 2); b.R(o.brow || hr[1], x - 4, y - 2, 3, 1); b.R(o.brow || hr[1], x + 2, y - 2, 3, 1); b.R(sk[2], x, y + 1, 2, 2); b.R(sk[4], x, y, 1, 1);
  if (o.glass) { b.R('#e8eef4', x - 4, y - 1, 4, 1); b.R('#e8eef4', x + 2, y - 1, 4, 1); b.R('#8a8a9a', x, y, 2, 1); b.R('#8a8a9a', x - 4, y + 2, 4, 1); b.R('#8a8a9a', x + 2, y + 2, 4, 1); }
  if (o.tache) { const t = ramp(o.tache); b.R(t[2], x - 3, y + 3, 7, 2); b.R(t[4], x - 2, y + 3, 3, 1); } else b.R('#a85a52', x - 1, y + 4, 3, 1);
  const c = o.hatCol && ramp(o.hatCol);
  if (o.hat === 'peak') { b.P(c[3], [[x - 9, y - 7], [x - 5, y - 11], [x + 7, y - 11], [x + 10, y - 7], [x + 7, y - 4], [x - 6, y - 4]]); b.R(c[4], x - 6, y - 10, 9, 1); b.R(c[5], x - 4, y - 11, 5, 1); b.R(o.band || c[1], x - 6, y - 6, 13, 2); b.R('#ffd766', x, y - 8, 2, 3); b.R('#241828', x - 6, y - 4, 13, 1); b.R('#4a3a4a', x - 4, y - 3, 9, 1); }
  if (o.hat === 'fur') { b.ball(c, x + 0.5, y - 7, 8, 5, 0, 1); b.R(c[2], x - 7, y - 4, 3, 5); b.R(c[1], x + 5, y - 4, 3, 5); b.R('#e84040', x, y - 7, 2, 2); }
  if (o.hat === 'helmet') { b.each(x - 8, y - 11, x + 9, y - 3, (X, Y) => { const u = (X + 0.5 - x - 0.5) / 8, v = (Y - y + 3) / 8; return u * u + v * v <= 1 && c[clamp(lit(u, v), 1, 5)]; }); if (o.band) b.R(o.band, x - 7, y - 6, 15, 1); }
  if (o.hat === 'beret') { b.ball(c, x + 1, y - 6, 8, 3.6); b.R(c[1], x - 6, y - 4, 12, 1); b.R('#ffd766', x - 4, y - 6, 2, 2); }
  if (o.hat === 'fedora') { b.R(c[3], x - 5, y - 11, 12, 7); b.R(c[4], x - 5, y - 11, 5, 5); b.R(c[1], x, y - 11, 2, 2); b.R(o.band || c[0], x - 5, y - 6, 12, 2); b.R(c[3], x - 9, y - 4, 20, 2); b.R(c[4], x - 9, y - 4, 9, 1); }
  if (o.hat === 'straw') { b.ball(c, x + 0.5, y - 6, 6, 5); b.R(o.band || '#4a7a5a', x - 5, y - 5, 12, 1); b.E(c[4], x + 0.5, y - 3.5, 11, 2); b.R(c[2], x - 8, y - 3, 18, 1); }
}
function person(b, x, y, o, f = 0) {
  const c = ramp(o.coat), l = ramp(o.legs || '#4a4a5a'), sk = ramp(SKIN[o.skin] || SKIN.a), Y = y - 57, sx = f === 1 ? 2 : f === 2 ? -2 : 0, bob = f ? 1 : 0;
  b.at(x - 17, Y);
  if (o.dress) { b.R(sk[2], 12, 47, 3, 7); b.R(sk[2], 19, 47, 3, 7); b.R('#3a2430', 11, 54, 5, 3); b.R('#3a2430', 18, 54, 5, 3); }
  else { b.R(l[3], 11 - sx, 38, 5, 16); b.R(l[4], 11 - sx, 38, 2, 16); b.R(l[2], 18 + sx, 38, 5, 16); b.R(l[1], 22 + sx, 38, 1, 16); const s = ramp(o.boots || '#2e2230'); if (o.tall) { b.R(s[3], 11 - sx, 46, 5, 9); b.R(s[4], 12 - sx, 46, 1, 8); b.R(s[2], 18 + sx, 46, 5, 9); } b.R(s[3], 10 - sx, 54 - (f === 2 ? 1 : 0), 6, 3); b.R(s[2], 18 + sx, 54 - (f === 1 ? 1 : 0), 6, 3); }
  b.at(x - 17, Y + bob);
  const long = o.long || o.dress, hem = o.dress ? 47 : long ? 48 : 38;
  b.each(8, 17, 26, hem, (X, Yy) => { const t = Math.max(0, (Yy - 30) / 18), half = (Yy < 19 ? 6 + (Yy - 17) * 1 : 8) + (long && Yy > 30 ? t * (o.dress ? 2.5 : 1.6) : Yy > 27 && Yy < 33 ? -0.8 : 0), u = (X + 0.5 - 17.5) / half; return Math.abs(u) <= 1 && c[u < -0.72 ? 5 : u < -0.3 ? 4 : u < 0.45 ? 3 : u < 0.8 ? 2 : 1]; });
  b.R(c[1], 17, 20, 1, hem - 21); if (o.shirt) { b.P(o.shirt, [[14, 17], [21, 17], [17.5, 25]]); if (o.tie) b.R(o.tie, 17, 19, 2, 7); b.L(c[1], 13, 17, 17, 26); b.L(c[1], 21, 17, 18, 26); } else { b.R(c[5], 14, 17, 2, 2); b.R(c[1], 20, 17, 2, 2); }
  if (o.belt) { b.R(o.belt, 9, 32, 17, 2); b.R('#ffd766', 16, 32, 3, 2); } if (o.gold) { for (let q = 0; q < 4; q++) { b.R('#ffd766', 15, 22 + q * 4, 1, 1); b.R('#ffd766', 20, 22 + q * 4, 1, 1); } b.R('#ffd766', 9, 18, 4, 1); b.R('#ffd766', 22, 18, 4, 1); b.R('#e84848', 21, 23, 3, 1); } if (o.apron) { b.R(o.apron, 12, 27, 12, hem - 27); b.R(sh(o.apron, -0.8), 22, 27, 2, hem - 27); }
  // arms end in plain rounded hands
  const arm = (ax, dir, up) => { if (up) { b.R(c[dir < 0 ? 4 : 2], ax, 19, 5, 9); b.R(c[dir < 0 ? 3 : 1], ax - dir * 3, 26, 7, 4); b.R(sk[3], ax - dir * 6 + (dir < 0 ? 1 : 0), 25, 4, 4); } else { const s = f ? dir * sx * 0.5 : 0; b.R(c[dir < 0 ? 4 : 2], ax + s * 0.5, 19, 5, 10); b.R(c[dir < 0 ? 3 : 1], ax + s, 28, 5, 7); b.R(sk[dir < 0 ? 4 : 2], ax + s, 35, 4, 4); } b.R(c[0], dir < 0 ? ax + 5 : ax - 1, 21, 1, up ? 7 : 13); };
  arm(6, -1, o.arms === 'both'); arm(24, 1, o.arms === 'both' || o.arms === 'right');
  head(b, 17, 10, o);
  b.at(x - 17, Y + bob); if (o.item) o.item(b, c); b.at(0, 0);
}
const paperIn = b => { b.R('#fffaf0', 10, 22, 14, 9); b.R('#b8a898', 12, 24, 9, 1); b.R('#b8a898', 12, 26, 10, 1); b.R('#b8a898', 12, 28, 7, 1); };
const FOLK = {
  sov: { coat: '#8a8458', legs: '#5a5a7a', long: 1, tall: 1, belt: '#5a3a2c', hat: 'fur', hatCol: '#8f8a84', hair: '#5a4030' },
  sov2: { coat: '#a09a62', legs: '#4a5078', tall: 1, belt: '#5a3a2c', hat: 'peak', hatCol: '#8f8a58', band: '#c8303a', hair: '#8a6a40' },
  brit: { coat: '#a88a58', legs: '#a08252', belt: '#e8dcc0', hat: 'beret', hatCol: '#3a4a6a', hair: '#a0623a', tache: '#a0623a' },
  yank: { coat: '#7a7a4c', legs: '#a89a6c', belt: '#f4f0e4', hat: 'helmet', hatCol: '#f0f0ec', band: '#c8303a', hair: '#4a3428', shirt: '#c8b888' },
  clerk: { coat: '#4a5a8a', dress: 1, hair: '#8a4a2c', long: 1, shirt: '#fffaf0', arms: 'both', item: paperIn },
  aide: { coat: '#4a4a5e', legs: '#3e3e50', shirt: '#fffaf0', tie: '#a83a44', hair: '#3a2a28', glass: 1, arms: 'both', item: paperIn },
  waiter: { skin: 'b', coat: '#f4ecdc', legs: '#2e2a3a', hair: '#241a22', tache: '#241a22', arms: 'right', item: b => { b.R('#f0c860', 14, 23, 17, 2); b.R('#c89a40', 14, 25, 17, 1); for (const q of [16, 21, 26]) { b.R('#fff8ea', q, 19, 3, 4); b.R('#c8643a', q, 20, 3, 2); } } },
  gard: { coat: '#6a8ab0', legs: '#7a6a4c', apron: '#5a7a4a', hat: 'straw', hatCol: '#e8c878', hair: '#d8d0c8', tache: '#e0d8d0', arms: 'right', item: b => { b.R('#5a9aa8', 24, 28, 8, 8); b.R('#8ac8d0', 24, 28, 3, 8); b.L('#5a9aa8', 32, 33, 34, 27, 1); b.R('#3a7a88', 25, 26, 6, 1); } },
  snap: { coat: '#8a6a4c', legs: '#4a4a5c', long: 1, hat: 'fedora', hatCol: '#6a5444', hair: '#3a2a22', arms: 'both', item: b => { b.R('#2a2430', 9, 20, 16, 12); b.R('#4a4452', 9, 20, 16, 2); b.ball(ramp('#8fb4cc'), 17, 26, 4); b.R('#c8c4c8', 22, 15, 6, 5); b.R('#ffffff', 23, 16, 3, 3); } },
};
const folkTex = (S, n) => { for (let f = 0; f < 3; f++) tex(S, `pr_p_${n}${f}`, 38, 62, b => { person(b, 18, 59, FOLK[n], f); b.outline(); }); };

// ---------- the leaders, sitting side by side ----------
function sitter(b, x, o) {
  const c = ramp(o.coat), l = ramp(o.legs || o.coat), sk = ramp(SKIN.a), w = o.wide || 0; b.at(x, 0);
  if (o.wheels) {
    // Roosevelt's own chair: a plain kitchen chair on wheels
    b.R('#6a4a3a', 9, 16, 24, 4); b.R('#8a6248', 9, 16, 24, 1); b.R('#6a4a3a', 9, 18, 3, 26); b.R('#4c342c', 30, 18, 3, 26); b.R('#7a5644', 8, 40, 26, 4);
    for (const q of [4, 38]) { b.each(q - 5, 27, q + 5, 63, (X, Y) => { const d = ((X + 0.5 - q) / 4.4) ** 2 + ((Y + 0.5 - 45) / 17) ** 2; return d <= 1 && (d > 0.62 ? '#3a3440' : d > 0.5 ? '#b8bcc8' : (Y - 45) * (X - q + 0.3) % 5 === 0 || Math.abs(Y - 45) < 1.2 ? '#a8acb8' : 0); }); b.R('#d8dce4', q - 1, 43, 3, 4); } b.R('#4a4450', 12, 58, 4, 4); b.R('#4a4450', 26, 58, 4, 4);
  } else { const r = ramp(o.chair || '#8a4a3a'); b.R(r[2], 5, 8, 32, 36); b.R(r[3], 7, 10, 28, 30); b.R(r[4], 5, 8, 32, 2); b.R('#e8b850', 5, 7, 3, 3); b.R('#e8b850', 34, 7, 3, 3); b.R(r[3], 2, 28, 6, 14); b.R(r[4], 2, 28, 6, 2); b.R(r[1], 34, 28, 6, 14); b.R(r[3], 34, 28, 6, 2); b.R(r[1], 4, 42, 34, 5); b.R(r[0], 5, 47, 4, 14); b.R(r[0], 33, 47, 4, 14); }
  // legs, knees toward us
  b.R(l[3], 13, 40, 7, 8); b.R(l[3], 22, 40, 7, 8); b.R(l[4], 13, 40, 7, 2); b.R(l[4], 22, 40, 7, 2); b.R(o.boots ? '#3a2a30' : l[2], 14, 48, 6, 11); b.R(o.boots ? '#2a1c24' : l[1], 23, 48, 6, 11); b.R(o.boots ? '#6a5260' : l[4], 14, 48, 2, 10); b.R('#241826', 13, 58, 7, 4); b.R('#241826', 23, 58, 7, 4); b.R('#5a4a58', 14, 58, 3, 1);
  b.each(8 - w, 20, 34 + w, 42, (X, Y) => { const half = (Y < 23 ? 7 + (Y - 20) : 9.5) + w * Math.sin(clamp((Y - 20) / 22, 0, 1) * Math.PI) * 1 + (Y > 34 ? w * 0.4 : 0), u = (X + 0.5 - 21.5) / half; return Math.abs(u) <= 1 && c[u < -0.72 ? 5 : u < -0.3 ? 4 : u < 0.45 ? 3 : u < 0.8 ? 2 : 1]; });
  if (o.shirt) { b.P(o.shirt, [[17, 20], [26, 20], [21.5, 31]]); if (o.tie) b.R(o.tie, 21, 22, 2, 8); if (o.bow) { b.R(o.bow, 18, 21, 3, 3); b.R(o.bow, 23, 21, 3, 3); b.R(sh(o.bow, -1), 21, 22, 2, 1); } b.L(c[1], 16, 20, 21, 32); b.L(c[1], 26, 20, 22, 32); } else { b.R(c[1], 21, 21, 1, 20); }
  if (o.gold) { for (let q = 0; q < 4; q++) { b.R('#ffd766', 19, 24 + q * 4, 1, 2); b.R('#ffd766', 24, 24 + q * 4, 1, 2); } b.R('#e8b840', 12, 21, 5, 2); b.R('#e8b840', 26, 21, 5, 2); } if (o.star) { b.R('#ffd766', 15, 27, 3, 1); b.R('#ffd766', 16, 26, 1, 3); }
  if (o.cape) { const k = ramp(o.cape); b.P(k[3], [[13, 20], [6, 27], [4, 44], [13, 47], [16, 30]]); b.P(k[2], [[30, 20], [37, 27], [39, 44], [30, 47], [27, 30]]); b.R(k[5], 12, 21, 2, 6); b.R('#e8c050', 18, 21, 7, 1); }
  // arms rest on the lap
  if (!o.cape) { b.R(c[4], 9 - w, 23, 5, 13); b.R(c[2], 30 + w, 23, 5, 13); b.R(c[0], 14 - w, 25, 1, 10); b.R(c[0], 29 + w, 25, 1, 10); } b.R(o.cape ? c[3] : c[3], 11 - w, 35, 8 + w, 4); b.R(c[2], 25, 35, 8 + w, 4); b.R(sk[4], 17, 36, 5, 4); b.R(sk[2], 22, 36, 5, 4); b.R(sk[3], 17, 38, 5, 2);
  head(b, 21, 12, o); b.at(0, 0);
}
const WHO = {
  church: [{ coat: '#6a80a4', wide: 3, jowl: 1, bald: 1, hair: '#e0d0c0', brow: '#a89888', hat: 'peak', hatCol: '#5e7498', gold: 1 }, { coat: '#6a6450', wide: 3, jowl: 1, bald: 1, hair: '#e0d0c0', brow: '#a89888', hat: 'fur', hatCol: '#6a5a54', gold: 1 }, { coat: '#b8a47c', wide: 3, jowl: 1, bald: 1, hair: '#e0d0c0', brow: '#a89888', hat: 'peak', hatCol: '#a8946c', gold: 1 }],
  roos: [{ coat: '#4a5470', shirt: '#fffaf0', tie: '#3a3a5a', hair: '#b8b4b8', glass: 1, wheels: 1 }, { coat: '#5a6078', shirt: '#fffaf0', tie: '#7a3a44', hair: '#c8c4c8', glass: 1, wheels: 1, cape: '#2c3452' }],
  truman: { coat: '#8a90a8', shirt: '#fffaf0', bow: '#34406a', hair: '#b0a8a4', glass: 1, chair: '#4a6a8a' },
  stalin: [{ coat: '#c8b48a', legs: '#4a5488', boots: 1, tache: '#6a5a50', hair: '#6a5a54', hat: 'peak', hatCol: '#b8a47c', band: '#c8303a', gold: 1, star: 1 }, { coat: '#8a8878', legs: '#4a5488', boots: 1, tache: '#8a7a70', hair: '#7a6e68', hat: 'peak', hatCol: '#8a8468', band: '#c8303a', gold: 1, star: 1 }, { coat: '#f0ece0', legs: '#3a4470', boots: 1, tache: '#8a7e78', hair: '#8a7e78', hat: 'peak', hatCol: '#e8e4d8', band: '#c8303a', gold: 1, star: 1 }],
};
function leaders(S, i) { return tex(S, 'pr_three' + i, 154, 66, b => { sitter(b, 4, WHO.church[i]); sitter(b, 55, i === 2 ? WHO.truman : WHO.roos[i]); sitter(b, 106, WHO.stalin[i]); b.outline(); }); }

// ---------- the exhibits: one thing for every answer, with a white card under it ----------
export const IW = 108, IH = 104;
const wood = ramp('#a86a42'), dkwood = ramp('#7a4a34');
const table = (b, y = 58, cloth) => { const c = cloth ? ramp(cloth) : wood; b.R(wood[1], 12, y + 6, 5, IH - y - 8); b.R(wood[1], 91, y + 6, 5, IH - y - 8); b.R(wood[3], 12, y + 6, 2, IH - y - 8); b.P(c[4], [[12, y - 8], [96, y - 8], [104, y], [4, y]]); b.R(c[3], 4, y, 100, 8); b.R(c[5], 4, y, 100, 1); b.R(c[1], 4, y + 7, 100, 1); if (cloth) for (let x = 6; x < 102; x += 7) b.R(c[2], x, y + 1, 2, 6); };
const easel = (b, paint) => { b.L(wood[2], 30, 60, 18, 101, 4, 3); b.L(wood[1], 76, 60, 88, 101, 4, 3); b.L(wood[0], 54, 58, 54, 96, 3, 3); b.R(wood[1], 6, 2, 96, 64); b.R(wood[3], 6, 2, 96, 3); b.R(wood[4], 6, 2, 3, 64); b.R(wood[5], 6, 2, 95, 1); b.R('#f6ecd2', 10, 6, 88, 56); const k = new Brush(86, 54); paint(k); b.draw(k, 11, 7); };
const arrowTo = (b, c, x0, y0, x1, y1, w = 5) => { const a = Math.atan2(y1 - y0, x1 - x0), nx = -Math.sin(a), ny = Math.cos(a), hx = x1 - Math.cos(a) * w * 1.9, hy = y1 - Math.sin(a) * w * 1.9, body = (s, col) => b.P(col, [[x0 + nx * w / 2 * s, y0 + ny * w / 2 * s], [hx + nx * w / 2 * s, hy + ny * w / 2 * s], [hx + nx * w * 1.25 * s, hy + ny * w * 1.25 * s], [x1 + Math.cos(a) * (s - 1) * 4, y1 + Math.sin(a) * (s - 1) * 4], [hx - nx * w * 1.25 * s, hy - ny * w * 1.25 * s], [hx - nx * w / 2 * s, hy - ny * w / 2 * s], [x0 - nx * w / 2 * s, y0 - ny * w / 2 * s]]); body(1.45, '#fff6e0'); body(1, c); };
const seaIn = (b, x0, y0, x1, y1) => b.each(x0, y0, x1, y1, (x, y) => (noise(x * 0.6, y * 2.4, 3) > 0.72 ? '#a8d4e0' : '#6aa8c4'));
const ITEMS = {
  // a model of a beach: little ships land soldiers on the French coast
  front(b) {
    table(b, 60); b.P('#5a3a2c', [[10, 20], [98, 20], [104, 58], [4, 58]]); b.each(6, 22, 102, 56, (x, y) => { const s = (y - 22) / 34 * 5, coast = 36 + Math.sin(x * 0.1) * 3 + noise(x, 4, 9) * 5; if (x < 12 - s || x > 96 + s) return 0; if (y < coast - 5) return ramp('#7fb052')[clamp(Math.floor(1.8 + noise(x, y * 1.5, 5) * 3), 1, 5)]; if (y < coast) return y < coast - 3 ? '#e8cc90' : '#f6e4b4'; if (y < coast + 1.5) return '#ffffff'; return noise(x * 0.6, y * 2, 3) > 0.7 ? '#9cd0e0' : '#4f96bc'; });
    for (const [x, y] of [[22, 25], [40, 22], [74, 23], [88, 27]]) { b.R('#e8dcc8', x, y, 7, 5); b.P('#c85a44', [[x - 1, y], [x + 3.5, y - 4], [x + 8, y]]); b.R('#5a4a4a', x + 3, y + 2, 2, 3); } b.R('#e8dcc8', 58, 18, 5, 10); b.P('#7a6a8a', [[57, 18], [60.5, 8], [64, 18]]); crown(b, 30, 30, 5, 4, '#4f8a3c', 3, 3); crown(b, 82, 31, 5, 4, '#4f8a3c', 4, 3);
    for (const [x, y] of [[20, 47], [45, 50], [71, 47], [92, 51]]) { b.R('#5a6478', x - 6, y, 13, 5); b.R('#8894a8', x - 6, y, 13, 1); b.R('#3a4254', x - 5, y + 5, 11, 1); b.R('#c8ccd4', x - 3, y - 4, 1, 4); for (let q = 0; q < 3; q++) b.R('#8a8a4c', x - 1 + q * 2, y - 3, 1, 3); b.R('#ffffff', x - 7, y + 6, 15, 1); } arrowTo(b, '#d83a3a', 57, 57, 57, 34, 5); b.R('#7a5240', 4, 56, 100, 4); b.R('#a87450', 4, 56, 100, 1);
  },
  // a map: a red arrow from the Soviet Union (north) down to the islands of Japan
  japan(b) { easel(b, k => { seaIn(k, 0, 0, 86, 54); k.P('#e8d4a0', [[0, 0], [56, 0], [50, 8], [42, 12], [40, 20], [30, 24], [27, 32], [31, 40], [25, 44], [20, 34], [12, 34], [6, 42], [0, 44]]); k.P('#d8604c', [[0, 0], [62, 0], [60, 5], [50, 8], [42, 13], [40, 19], [35, 20], [30, 12], [18, 9], [0, 12]]); k.each(0, 0, 62, 20, (x, y) => (k.d[y * 86 + x] === u32('#d8604c') && (x + y) % 7 === 0 ? '#e8806a' : 0)); for (const q of [[[68, 9], [77, 12], [74, 18], [67, 17]], [[69, 21], [72, 22], [68, 34], [61, 41], [50, 46], [47, 43], [58, 38], [64, 29]], [[41, 47], [47, 47], [46, 53], [41, 52]], [[50, 48], [57, 46], [57, 50], [51, 51]]]) { k.P('#5a7a8c', q.map(([x, y]) => [x + 1, y + 1])); k.P('#fff2cc', q); } k.R('#f6f0e4', 74, 31, 11, 8); k.E('#d83040', 79.5, 35, 2.6, 2.6); arrowTo(k, '#c81e30', 34, 9, 60, 27, 5); k.R('#ffd34a', 8, 3, 3, 3); k.R('#ffd34a', 9, 2, 1, 5); k.R('#ffd34a', 7, 4, 5, 1); }); },
  // a wooden map: the white and red land of Poland is pushed to the left
  poland(b) { easel(b, k => { k.each(0, 0, 86, 54, (x, y) => (y < 9 + noise(x, 2, 12) * 4 ? (noise(x * 0.6, y * 2.4, 3) > 0.72 ? '#a8d4e0' : '#6aa8c4') : noise(x, y * 1.5, 7) > 0.6 ? '#dcc890' : '#e8d8a8')); k.P('#c8705c', [[60, 9], [86, 7], [86, 54], [58, 54]]); k.P('#8fa078', [[0, 12], [22, 11], [20, 54], [0, 54]]);
    const pl = [[24, 14], [34, 11], [52, 13], [56, 22], [55, 34], [58, 42], [46, 45], [34, 42], [22, 36], [19, 26]]; for (let q = 0; q < 26; q++) if (q % 3 < 2) { k.R('#fff6e0', 60 + Math.sin(q * 0.4) * 4 + 10, 13 + q * 1.3, 2, 1); } k.P('#6a4a3a', pl.map(([x, y]) => [x + 2, y + 2])); k.P('#d8304a', pl); k.each(18, 10, 60, 27, (x, y) => (k.d[y * 86 + x] === u32('#d8304a') ? '#fbf6ea' : 0)); arrowTo(k, '#2f5fa8', 78, 28, 50, 28, 5); arrowTo(k, '#2f5fa8', 28, 28, 6, 28, 5); }); },
  // a poster: the globe in a ring of many flags
  nations(b) { easel(b, k => { const g = grad([[0, '#2a4a8a'], [1, '#5a9ad0']], 54); k.each(0, 0, 85, 53, (x, y) => { const a = Math.atan2(y - 27, x - 43); return Math.floor(a / TAU * 24 + 24) & 1 ? g[clamp(y + 8, 0, 53)] : g[y]; }); ['us', 'uk', 'su', 'fr', 'cn', 'pl'].forEach((n, i) => { mini(k, n, 3 + (i % 3) * 0, 0, 90); const [x, y] = [[5, 4], [5, 21], [5, 38], [66, 4], [66, 21], [66, 38]][i]; mini(k, n, x, y, 3); }); k.R(g[4], 0, 0, 3, 1); k.ball(ramp('#4f9ad0'), 43, 27, 18); k.each(25, 9, 61, 45, (x, y) => { const d = Math.hypot(x + 0.5 - 43, y + 0.5 - 27) / 18; if (d > 1) return 0; if (d > 0.93) return '#f8e8b0'; const n = noise(x + 40, y + 9, 8); return n > 0.52 ? ramp('#7ab858')[clamp(lit((x - 43) / 18, (y - 27) / 18), 0, 5)] : x % 9 === 7 || y % 9 === 0 ? '#7ab8e0' : 0; }); }); },
  // an open birdcage and a white dove that is free to go
  dove(b) {
    table(b, 62, '#4a6a9a'); const r = ramp('#e8b850'); for (const [x, y, w, h] of [[40, 14, 44, 44]]) { b.each(x, y, x + w, y + h, (X, Y) => { const u = (X - x - w / 2) / (w / 2), t = (Y - y) / h, half = t < 0.4 ? Math.sin(t / 0.4 * Math.PI / 2) : 1; if (Math.abs(u) > half) return 0; if (t > 0.94 || Math.abs(t - 0.42) < 0.02) return r[3]; if (Math.abs(u) > half - 0.07) return r[u < 0 ? 4 : 2]; if (u < -0.3 && u > -0.92 && t > 0.44) return '#3a3a5a'; return Math.abs(((u / half + 1) * 4) % 1 - 0.5) > 0.4 ? r[3] : 0; }); b.R(r[4], x + w / 2 - 1, y - 7, 3, 7); b.E(r[3], x + w / 2 + 0.5, y - 8, 4, 3); b.E('#8a9ab4', x + w / 2 + 0.5, y - 8, 2, 1); b.R(r[2], x - 2, y + h - 2, w + 5, 5); b.R(r[5], x - 2, y + h - 2, w + 5, 1); }
    for (let q = 0; q < 5; q++) b.L(r[q & 1 ? 2 : 4], 42 - q * 4, 36 + q * 1.6, 42 - q * 4, 57 + q * 0.6); b.L(r[4], 42, 35, 24, 42, 1, 2); b.L(r[2], 42, 57, 24, 60, 1, 2);
    const w = ramp('#f4f2fa'); b.ball(w, 21, 20, 10, 6); b.ball(w, 31, 14, 5, 4.6); b.R('#e8a050', 36, 14, 3, 2); b.R('#2a1828', 32, 13, 2, 2); b.P(w[4], [[24, 20], [10, 2], [6, 10], [16, 22]]); b.P(w[2], [[20, 18], [24, 0], [30, 4], [27, 18]]); b.P(w[3], [[13, 20], [2, 24], [4, 28], [16, 25]]); b.L(w[1], 12, 7, 18, 17); b.L(w[1], 9, 10, 16, 18); b.L('#5fa04a', 37, 16, 43, 19); b.R('#7fc05a', 40, 15, 3, 2); b.R('#7fc05a', 42, 19, 3, 2);
  },
  // a model of a border: fence, striped post, watchtower
  wall(b) {
    table(b, 60); b.P('#5a3a2c', [[10, 26], [98, 26], [104, 58], [4, 58]]); b.each(6, 28, 102, 56, (x, y) => { const s = (y - 28) / 28 * 5; if (x < 12 - s || x > 96 + s) return 0; return x < 46 - s * 1.4 ? ramp('#c8b878')[clamp(Math.floor(2 + noise(x, y * 2, 5) * 3), 1, 5)] : ramp('#8fa85c')[clamp(Math.floor(2 + noise(x, y * 2, 5) * 3), 1, 5)]; });
    b.R('#7a7484', 38, 26, 6, 30); for (let q = 0; q < 4; q++) { b.R('#b8b0b8', 33 + q * 1.5 + 4, 20 + q * 8, 9, 10); b.R('#e0dade', 33 + q * 1.5 + 4, 20 + q * 8, 9, 2); b.R('#8a8290', 33 + q * 1.5 + 11, 22 + q * 8, 2, 8); }
    b.R(dkwood[3], 58, 20, 3, 32); b.R(dkwood[1], 72, 20, 3, 32); b.L(dkwood[2], 59, 50, 73, 30, 2); b.L(dkwood[2], 73, 50, 59, 30, 2); b.R(dkwood[3], 53, 8, 27, 14); b.R(dkwood[5], 53, 8, 27, 1); b.R('#f8d888', 57, 11, 8, 6); b.R('#f8d888', 68, 11, 8, 6); b.P('#c84a40', [[50, 9], [66, -1], [83, 9]]); b.R('#e87a60', 58, 4, 8, 1); mini(b, 'su', 86, 14, 4); b.R('#5a4a4a', 85, 14, 1, 34);
    for (let q = 0; q < 5; q++) b.R(q & 1 ? '#fbf6ea' : '#c8303a', 22, 26 + q * 5, 4, 5); b.R('#5a4a4a', 22, 24, 4, 2); b.R('#c8303a', 26, 34, 12, 3); b.R('#fbf6ea', 30, 34, 4, 3); b.R('#7a5240', 4, 56, 100, 4); b.R('#a87450', 4, 56, 100, 1);
  },
  // a voting box, and a paper going in
  vote(b) { table(b, 62, '#a83a4c'); const r = ramp('#5a7ab0'); b.R(r[3], 28, 26, 46, 34); b.R(r[4], 28, 26, 4, 34); b.P(r[5], [[28, 26], [36, 18], [82, 18], [74, 26]]); b.P(r[1], [[74, 26], [82, 18], [82, 52], [74, 60]]); b.R('#1f2438', 42, 21, 26, 3); b.P('#fffaf0', [[43, 23], [47, 1], [68, 1], [66, 23]]); b.R('#4a4a5a', 52, 5, 8, 8); b.R('#fffaf0', 53, 6, 6, 6); b.L('#c82e3c', 53, 8, 55, 11, 2); b.L('#c82e3c', 55, 11, 60, 4, 2); b.R('#a8a098', 50, 16, 13, 1); b.R('#fffaf0', 38, 34, 26, 16); b.L('#c82e3c', 45, 41, 49, 46, 3); b.L('#c82e3c', 49, 46, 57, 37, 3); b.R('#ffd766', 49, 28, 5, 4); b.R('#fffaf0', 14, 52, 12, 7); b.R('#d8d0c4', 16, 54, 7, 1); b.R('#fffaf0', 86, 53, 10, 6); },
  // Germany on a table, cut in four colors, a flag in each
  zones(b) {
    table(b, 66); b.P('#f6ecd2', [[12, 16], [96, 16], [102, 62], [6, 62]]); b.P('#d8c8a0', [[6, 61], [102, 61], [102, 63], [6, 63]]); const G = [[34, 16], [46, 12], [52, 18], [66, 14], [80, 17], [84, 30], [80, 40], [66, 42], [74, 52], [68, 60], [48, 60], [34, 59], [30, 50], [20, 46], [18, 34], [26, 26]]; b.P('#5a4a4a', G.map(([x, y]) => [x + 2, y + 2])); b.P('#e8a040', G); const k0 = u32('#e8a040');
    b.each(14, 10, 90, 62, (x, y) => { const i = y * b.w + x; if (b.d[i] !== k0) return 0; const w = noise(x, y, 6) * 3; if (Math.abs(x - 56 - w) < 1.4 && y < 41) return '#fff6e0'; if (x > 56 + w && y < 45) return '#d8504a'; if (Math.abs(y - 38 - w * 0.5) < 1.2) return '#fff6e0'; if (y < 38 + w * 0.5) return '#5a86c8'; if (Math.abs(x - 36 - w) < 1.3) return '#fff6e0'; return x < 36 + w ? '#9a6ac0' : '#5fae6a'; });
    mini(b, 'uk', 34, 13, 3); mini(b, 'su', 64, 12, 3); mini(b, 'us', 52, 39, 3); mini(b, 'fr', 20, 37, 3);
  },
  // a picture of a mountain country: blue and red arrows both stop at its white ring
  neutral(b) { easel(b, k => { k.each(0, 0, 86, 54, (x, y) => (y < 30 ? mixc('#8fc8e8', '#e8f4ec', y / 30) : 0)); range(k, 86, 40, 40, 77, '#8a94b8', 22); k.each(0, 32, 86, 54, (x, y) => (y > 33 + noise(x, 3, 14) * 6 ? ramp('#7fb852')[clamp(Math.floor(1.8 + noise(x, y * 2, 5) * 3), 1, 5)] : 0)); k.each(14, 4, 72, 52, (x, y) => { const d = Math.hypot((x + 0.5 - 43) / 27, (y + 0.5 - 29) / 22); return d < 1 && d > 0.88 ? '#ffffff' : d >= 1 && d < 1.05 ? '#8a94a8' : 0; }); k.R('#f4e8d0', 38, 38, 13, 9); k.P('#a8503e', [[35, 39], [44.5, 32], [54, 39]]); k.R('#5a4a4a', 43, 42, 3, 5); k.R('#f4e8d0', 30, 34, 5, 12); k.P('#6a7a9a', [[29, 34], [32.5, 24], [36, 34]]); k.R('#5a4a4a', 56, 18, 1, 26); for (let q = 0; q < 9; q++) k.R(q < 3 || q > 5 ? '#c8283a' : '#fbf6ea', 57, 18 + q, 13, 1); arrowTo(k, '#2f5fa8', 0, 30, 15, 30, 5); arrowTo(k, '#c81e30', 86, 38, 71, 38, 5); }); },
  // a paper with a big red NO across it, and the seals of the five great powers
  veto(b) { table(b, 64, '#3f6a5a'); b.P('#b8a888', [[16, 60], [94, 60], [90, 6], [22, 6]]); b.P('#fff8e6', [[14, 57], [92, 57], [88, 3], [20, 3]]); for (let q = 0; q < 6; q++) b.R('#b8a890', 27, 9 + q * 4, 52 - (q % 3) * 7, 1); ['us', 'uk', 'su', 'fr', 'cn'].forEach((n, i) => { const x = 23 + i * 13; b.E('#c84a3c', x + 4, 50, 5.4, 5); mini(b, n, x + 0, 47, 5); }); const no = (dx, dy, c) => { b.L(c, 32 + dx, 41 + dy, 32 + dx, 20 + dy, 5, 4); b.L(c, 33 + dx, 20 + dy, 47 + dx, 40 + dy, 5, 4); b.L(c, 48 + dx, 41 + dy, 48 + dx, 20 + dy, 5, 4); b.each(57, 17, 82, 46, (x, y) => { const d = Math.hypot((x - 68.5 - dx) / 11.5, (y - 32.5 - dy) / 12.5); return d < 1 && d > 0.56 ? c : 0; }); }; no(1, 1, '#8a1c2c'); no(0, 0, '#d82c38'); b.R(dkwood[3], 88, 36, 10, 9); b.R(dkwood[5], 88, 36, 3, 9); b.R(dkwood[3], 91, 24, 4, 12); b.ball(dkwood, 93, 22, 4.5); b.R('#d82c38', 86, 45, 14, 4); },
  cover(b) { easel(b, () => {}); const c = ramp('#8a7a9a'); b.each(3, 0, 105, 78, (x, y) => { const e = 72 + Math.sin(x * 0.22) * 4; if (y > e || (y < 4 && (x < 7 || x > 101))) return 0; const f = Math.sin(x * 0.26 + Math.sin(y * 0.05) * 2); return c[clamp(Math.round(2.8 - f * 1.3 - y * 0.008), 1, 5)]; }); },
};
export const KEY = { 'Tehran, 1943': 'front', 'Yalta, 1945': 'japan', 'Potsdam, 1945': 'poland', 'Franklin Roosevelt': 'nations', 'Winston Churchill': 'dove', 'Joseph Stalin': 'wall', 'Atlantic Charter, 1941': 'vote', 'Germany after the war': 'zones', 'Austria after the war': 'neutral', 'United Nations': 'veto' };
export const itemKey = a => 'pr_i_' + (KEY[a] || 'cover');
const items = S => { for (const k in ITEMS) tex(S, 'pr_i_' + k, IW, IH, b => { ITEMS[k](b); b.outline(); if (k !== 'cover') { b.R('#8a7a6a', 3, 69, 103, 29); b.R('#fffaf0', 2, 68, 103, 28); b.R('#ffffff', 2, 68, 103, 1); b.R('#d8ccb8', 2, 95, 103, 1); b.R(INKY, 1, 68, 1, 28); b.R(INKY, 105, 68, 1, 28); b.R(INKY, 2, 67, 103, 1); b.R(INKY, 2, 96, 103, 1); b.R('#c89a40', 5, 70, 2, 2); b.R('#c89a40', 101, 70, 2, 2); } }); };

// ---------- small things worth a picture, and things that stand about ----------
const armchair = (b, x, y, col) => { const r = ramp(col); b.at(x, y); b.R(r[2], 3, 0, 36, 32); b.ball(r, 21, 6, 18, 9); b.R(r[3], 5, 5, 32, 22); for (let q = 0; q < 6; q++) b.R(r[1], 9 + (q % 3) * 11, 9 + (q > 2 ? 8 : 0), 2, 2); b.R(r[4], 5, 26, 32, 7); b.R(r[2], 5, 32, 32, 5); b.ball(r, 4, 22, 6, 6); b.R(r[3], -1, 22, 9, 17); b.R(r[5], 0, 22, 2, 15); b.ball(r, 38, 22, 6, 6); b.R(r[2], 34, 22, 9, 17); b.R('#5a3a2c', 2, 39, 4, 5); b.R('#5a3a2c', 36, 39, 4, 5); b.R('#ffd766', 2, 24, 2, 2); b.R('#ffd766', 38, 24, 2, 2); b.at(0, 0); };
function smalls(S) {
  for (let f = 0; f < 2; f++) {
    tex(S, 'pr_cat' + f, 48, 58, b => { armchair(b, 3, 12, '#4a6a4a'); const c = ramp('#e89a48'); b.ball(c, 25, 34, 9, 8); b.ball(c, 19, 27, 6, 5.4); b.P(c[4], [[13, 25], [14, 19], [18, 22]]); b.P(c[2], [[20, 22], [24, 19], [25, 25]]); b.R('#ffd9c0', 17, 29, 5, 3); b.R(f ? '#2a1828' : '#b86a30', 15, 26, 2, f ? 2 : 1); b.R(f ? '#2a1828' : '#b86a30', 21, 26, 2, f ? 2 : 1); b.R('#e86a6a', 18, 28, 2, 1); for (const x of [23, 27, 31]) b.L(c[1], x, 28, x + 1, 32); f ? b.L(c[3], 33, 38, 41, 30, 3) : b.L(c[3], 32, 40, 42, 40, 3); b.R('#fff0dc', 18, 38, 4, 3); b.outline(); });
    tex(S, 'pr_snowman' + f, 38, 56, b => { const w = ramp('#e8eefa'); b.ball(w, 19, 43, 14, 12); b.ball(w, 19, 25, 10, 9); b.R('#2a2438', 15, 22, 2, 2); b.R('#2a2438', 22, 22, 2, 2); b.P('#f0883a', [[19, 25], [28, 27], [19, 28]]); for (let q = 0; q < 4; q++) b.R('#2a2438', 15 + q * 2, 30 + (q % 3 ? 1 : 0), 1, 1); b.R('#c8303a', 11, 32, 17, 4); b.R('#e8605a', 11, 32, 8, 1); b.R('#a82434', 24, 35, 4, 10 + f); const c = ramp('#6a7448'); b.P(c[3], [[8, 15], [12, 10], [27, 10], [31, 15], [27, 19], [11, 19]]); b.R('#c8303a', 11, 16, 17, 2); b.R('#241828', 11, 19, 17, 2); b.R('#ffd766', 18, 12, 3, 4); b.L('#6a4a34', 32, 36, 37, 28, 2); b.L('#6a4a34', 6, 37, 1, 30, 2); b.R('#2a2438', 18, 40, 2, 2); b.R('#2a2438', 18, 46, 2, 2); b.outline(); });
    tex(S, 'pr_ducks' + f, 64, 26, b => { const m = ramp('#a87a50'), y = ramp('#ffd45a'); b.ball(m, 12, 15, 10, 6); b.P(m[2], [[20, 14], [26, 8], [24, 17]]); b.ball(m, 5, 8, 4.4, 4.4); b.R('#e89a3a', -1, 8, 4, 2); b.R('#241828', 3, 6, 2, 2); b.R('#4a78c8', 13, 15, 6, 2); b.R('#e89a3a', 9 + f * 3, 21, 2, 3); b.R('#e89a3a', 15 - f * 3, 21, 2, 3); for (let q = 0; q < 3; q++) { const x = 33 + q * 11, dy = (q + f) & 1; b.ball(y, x, 19 - dy, 4, 3); b.ball(y, x - 3, 15 - dy, 2.6, 2.6); b.R('#e8803a', x - 7, 15 - dy, 2, 1); b.R('#241828', x - 4, 14 - dy, 1, 1); b.R('#e8803a', x, 22 - dy, 1, 2); } b.outline(); });
    tex(S, 'pr_gull' + f, 30, 26, b => { const w = ramp('#f4f4fa'); b.ball(w, 15, 13, 8, 5.4); b.ball(w, 8, 7 + f, 4.6, 4.2); b.R('#f0b040', 1, 7 + f, 4, 2); b.R('#241828', 6, 5 + f, 2, 2); b.P('#a8b0c4', [[12, 9], [26, 12], [27, 16], [14, 15]]); b.R('#3a3a4a', 24, 13, 5, 2); b.R('#f0b040', 12, 18, 1, 5); b.R('#f0b040', 17, 18, 1, 5); b.R('#f0b040', 10, 23, 4, 1); b.R('#f0b040', 15, 23, 4, 1); b.outline(); });
    tex(S, 'pr_fly' + f, 26, 16, b => { const w = '#f8f8fc'; b.R(w, 9, 7, 9, 3); b.R('#f0b040', 6, 8, 3, 1); f ? (b.L(w, 13, 7, 6, 1, 2), b.L('#c8d0e0', 14, 7, 21, 1, 2)) : (b.L(w, 13, 9, 5, 13, 2), b.L('#c8d0e0', 14, 9, 22, 13, 2)); b.outline('#4a5474'); });
    tex(S, 'pr_squir' + f, 30, 32, b => { const c = ramp('#c8643a'); b.ball(c, 21, 13 - f, 7, 9); b.ball(c, 23, 6 - f, 4, 4); b.ball(c, 14, 20, 6, 8); b.ball(c, 10, 11, 5, 4.4); b.P(c[3], [[7, 8], [8, 3], [11, 8]]); b.R('#241828', 7, 10, 2, 2); b.R('#ffe8d0', 10, 17, 4, 8); b.ball(ramp('#a8743c'), 7, 18, 2.6, 2.6); b.R(c[2], 8, 17, 5, 2); b.R(c[1], 9, 27, 9, 3); b.outline(); });
  }
  tex(S, 'pr_hat', 34, 20, b => { const c = ramp('#4a6a9a'); b.P(c[3], [[3, 11], [8, 3], [26, 2], [31, 9], [28, 14], [6, 15]]); b.R(c[5], 9, 4, 12, 1); b.R('#e8dcc0', 6, 11, 22, 3); b.P('#241828', [[6, 14], [28, 14], [24, 18], [9, 18]]); b.R('#5a5268', 10, 15, 10, 1); b.R('#ffd766', 15, 6, 4, 5); b.outline(); });
  tex(S, 'pr_samovar', 54, 76, b => { const g = ramp('#e0a844'); b.at(0, 10); b.R('#7a4a34', 2, 40, 50, 5); b.R('#a86a48', 2, 40, 50, 1); b.R('#5a3428', 6, 45, 4, 20); b.R('#5a3428', 44, 45, 4, 20); b.each(15, 11, 38, 34, (x, y) => { const v = (y - 11) / 23, half = 11.5 - v * v * 4.5, u = (x + 0.5 - 27) / half; return Math.abs(u) <= 1 && g[clamp(Math.round(3.6 - u * 2 - v), 0, 5)]; }); b.R(g[5], 16, 14, 22, 1); b.R(g[1], 16, 18, 22, 1); b.R(g[2], 23, 33, 8, 4); b.R(g[4], 19, 36, 16, 4); b.R(g[4], 20, 8, 14, 3); b.R(g[2], 24, 5, 6, 3); const p = ramp('#4a90b0'); b.ball(p, 27, 0, 6.5, 5.5); b.R(p[4], 25, -8, 4, 3); b.L(p[2], 32, 0, 38, -4, 3, 2); b.R(p[1], 17, -3, 2, 6); b.R(p[1], 17, -4, 4, 2); b.R(g[0], 25, 28, 4, 2); b.R(g[1], 25, 30, 2, 3); for (const x of [10, 40]) { b.R(g[2], x, 15, 4, 2); b.R(g[1], x + (x < 20 ? -1 : 3), 15, 2, 9); b.R(g[2], x, 23, 4, 2); } for (const x of [4, 41]) { b.R('#fff8f0', x, 33, 7, 7); b.R('#c8643a', x + 1, 34, 5, 4); b.R('#3f7f9c', x, 39, 7, 1); } b.outline(); });
  tex(S, 'pr_bike', 64, 44, b => { for (const x of [14, 49]) b.each(x - 13, 16, x + 13, 42, (X, Y) => { const d = Math.hypot(X + 0.5 - x, Y + 0.5 - 29); return d < 12.6 && (d > 10.6 ? '#3a3440' : d < 1.8 || (Math.abs(((Math.atan2(Y - 29, X - x) / TAU * 8) + 8) % 1 - 0.5) < 0.07) ? '#c8ccd8' : 0); }); const c = '#3f7a5a'; b.L(c, 14, 28, 24, 12, 3, 2); b.L(c, 24, 14, 44, 13, 3, 2); b.L(c, 14, 28, 30, 29, 3, 2); b.L(c, 30, 29, 23, 9, 3, 2); b.L(c, 30, 29, 44, 14, 3, 2); b.L(c, 43, 7, 49, 28, 3, 2); b.R('#5a3a2c', 17, 6, 12, 3); b.L('#c8ccd8', 41, 6, 52, 4, 2); b.R('#5a3a2c', 50, 3, 6, 3); b.R('#c89a5c', 46, 7, 13, 9); b.R('#a8743c', 46, 10, 13, 1); b.R('#fffaf0', 49, 4, 7, 4); b.outline(); });
  // fountain, urns, lamps, trees
  tex(S, 'pr_fount', 96, 62, b => { const s = ramp('#e8d8c0'), w = ramp('#7ac0d4'); b.E(s[1], 48, 50, 46, 11); b.E(s[3], 48, 46, 46, 11); b.E(s[5], 48, 44, 44, 10); b.E('#3f8f9c', 48, 45, 41, 8); b.E(w[3], 48, 45, 38, 7); b.R(s[3], 43, 20, 10, 26); b.R(s[5], 43, 20, 3, 26); b.R(s[1], 51, 20, 2, 26); b.E(s[1], 48, 21, 21, 5); b.E(s[4], 48, 18, 21, 5); b.E(w[4], 48, 18, 17, 3); b.R(s[3], 46, 8, 5, 10); b.outline(); });
  for (let f = 0; f < 4; f++) tex(S, 'pr_spray' + f, 60, 44, b => { for (let k = 0; k < 90; k++) { const side = k % 5 - 2, t = (hash(k, 2) + f / 4) % 1, x = 30 + side * (3 + t * 9), y = 10 - Math.sin(Math.min(1, t * 1.6) * Math.PI) * 9 + t * t * 34; b.R(k % 3 ? '#e8fbff' : '#a8e0f0', x + hash(k, 3) * 2, y, 1, k % 2 ? 2 : 3); } });
  tex(S, 'pr_urn0', 34, 60, b => { const s = ramp('#4fa3a8'); crown(b, 17, 16, 15, 13, '#5f9a4c', 4, 5); for (let k = 0; k < 9; k++) b.ball(ramp('#f09a3a'), 6 + hash(k, 1) * 22, 6 + hash(k, 2) * 20, 2.6, 2.6); b.P(s[3], [[6, 28], [28, 28], [24, 54], [10, 54]]); b.R(s[5], 7, 28, 4, 24); b.R(s[1], 24, 30, 3, 22); b.R('#f4d06a', 5, 27, 25, 3); b.R('#fff4dc', 9, 40, 17, 2); b.R(s[1], 9, 54, 16, 4); b.outline(); });
  tex(S, 'pr_urn1', 34, 60, b => { const s = ramp('#dfe4f0'); crown(b, 17, 16, 13, 14, '#3f6e58', 4, 5); for (let k = 0; k < 24; k++) b.R('#ffffff', 5 + hash(k, 1) * 20, 3 + hash(k, 2) * 14, 3, 1); b.P(s[3], [[5, 28], [29, 28], [22, 44], [12, 44]]); b.R(s[5], 4, 27, 27, 3); b.R(s[2], 14, 44, 7, 6); b.R(s[4], 9, 50, 17, 8); b.R(s[1], 22, 50, 4, 8); b.outline(); });
  tex(S, 'pr_urn2', 34, 60, b => { const s = ramp('#c8785a'); crown(b, 17, 17, 15, 12, '#5f9f48', 6, 5); for (let k = 0; k < 22; k++) b.ball(ramp(k % 2 ? '#e8404c' : '#ff8a8a'), 5 + hash(k, 1) * 24, 7 + hash(k, 2) * 20, 2.2, 2.2); b.P(s[3], [[6, 30], [28, 30], [24, 56], [10, 56]]); b.R(s[4], 4, 28, 26, 5); b.R(s[5], 4, 28, 26, 1); b.R(s[1], 23, 34, 3, 20); b.outline(); });
  tex(S, 'pr_shade', 90, 12, b => b.E('#2a1838', 45, 6, 44, 5.5));
}
const TREES = {
  0: S => tex(S, 'pr_tree0', 170, 214, (b, w, h) => { b.draw(tree('t0', 170, 214, 116, 17, '#cdbba4', [[86, 76, 70, 48, -0.5], [48, 82, 42, 36], [122, 70, 42, 40], [84, 42, 54, 34, 0.7]], '#e08c34', 21), 0, 0); }),
  1: S => tex(S, 'pr_tree1', 40, 216, b => b.draw(cypress('t1', 40, 214, '#2f5f4c', 5, true), 0, 0)),
  2: S => tex(S, 'pr_tree2', 176, 214, b => b.draw(tree('t2', 176, 214, 104, 16, '#6a5244', [[88, 82, 76, 54, -0.4], [48, 88, 44, 38], [126, 78, 44, 42], [84, 44, 56, 36, 0.6]], '#74b03e', 33), 0, 0)),
};
// leaves right in front of the lens
const leaves = (S, i) => tex(S, 'pr_front' + i, 210, 70, b => {
  if (i === 0) { for (let k = 0; k < 9; k++) crown(b, 14 + k * 23, 54 + (k % 2) * 7, 22, 20, '#3f6a40', k, 6); for (let k = 0; k < 20; k++) { const x = 8 + hash(k, 1) * 194, y = 34 + hash(k, 2) * 30; b.ball(ramp(k % 3 ? '#d8485c' : '#f08a7a'), x, y, 5, 4.4); b.ball(ramp('#f4a09a'), x - 1, y - 1, 2.4, 2); } }
  else if (i === 1) { for (let k = 0; k < 46; k++) { const x = hash(k, 1) * 206, y = 30 + hash(k, 2) * 38; for (let q = -4; q <= 4; q++) b.L(ramp('#2f5a50')[(q + k + 6) % 3 + 1], x, y, x + q * 3.4, y - 11 + Math.abs(q) * 2, 1); } for (let k = 0; k < 15; k++) { const x = hash(k, 5) * 200, y = 34 + hash(k, 6) * 20; b.ball(ramp('#e8eefc'), x, y, 13, 5); } }
  else { for (let k = 0; k < 10; k++) crown(b, 10 + k * 21, 56 + (k % 2) * 6, 21, 17, '#4f8f3c', k + 40, 6); for (let k = 0; k < 24; k++) { const x = 6 + hash(k, 7) * 198, y = 36 + hash(k, 8) * 28, c = ramp(['#f0505c', '#ffb0c0', '#ffe07a'][k % 3]); for (const [dx, dy] of [[-3, 0], [3, 0], [0, -3], [0, 3]]) b.ball(c, x + dx, y + dy, 2.6, 2.6); b.ball(ramp('#f8c848'), x, y, 1.8, 1.8); } }
});

// ---------- the camera, the frame, the note, the front page ----------
export const FRW = 136, FRH = 104;                             // what the camera sees
function camera(S) {
  tex(S, 'pr_cam', 92, 74, b => {
    const k = ramp('#3a3444'), l = ramp('#8a5a44'), s = ramp('#c8ccd8'); b.R(k[3], 4, 24, 62, 50); b.each(4, 24, 65, 73, (x, y) => (hash(x, y) > 0.9 ? k[4] : 0)); b.R(k[5], 4, 24, 62, 2); b.R(s[3], 3, 22, 64, 3); b.R(s[5], 3, 22, 64, 1); b.R(l[3], 0, 36, 5, 26); b.R(l[4], 0, 36, 2, 26);
    b.R(s[2], 17, 14, 18, 9); b.R('#26304a', 19, 16, 14, 6); b.R('#7aa8c8', 20, 17, 5, 3); b.R(s[3], 46, 17, 8, 5); b.R('#d8404a', 48, 14, 4, 3); b.ball(s, 34, 52, 19); b.ball(k, 34, 52, 16); b.ball(ramp('#3f5f8a'), 34, 52, 11); b.E('#141828', 34, 52, 6, 6); b.R('#cfe8ff', 28, 45, 5, 3); b.R('#8ab8e0', 38, 57, 3, 2);
    // the flash: a silver dish with a bulb in it
    b.R(s[2], 68, 30, 7, 40); b.R(s[4], 68, 30, 2, 40); b.ball(ramp('#d8dce8'), 74, 17, 17, 16); b.E('#9aa2ba', 74, 17, 13, 12); b.E('#e8ecf4', 74, 17, 9, 8); b.ball(ramp('#f4f8ff'), 74, 18, 5, 6); b.outline();
  });
  tex(S, 'pr_frame', FRW + 8, FRH + 8, (b, w, h) => {
    const c = '#fff6dc', L = 22; for (const [x, y, sx, sy] of [[1, 1, 1, 1], [w - 2, 1, -1, 1], [1, h - 2, 1, -1], [w - 2, h - 2, -1, -1]]) for (const [o, col] of [[0, INKY], [1, c]]) { const t = o ? 2 : 4, n = o ? L - 1 : L + 1, X = x + (o ? sx : 0), Y = y + (o ? sy : 0); b.R(col, sx > 0 ? X : X - n + 1, sy > 0 ? Y : Y - t + 1, n, t); b.R(col, sx > 0 ? X : X - t + 1, sy > 0 ? Y : Y - n + 1, t, n); }
    const mx = w / 2, my = h / 2; b.R(c, mx - 6, my - 1, 4, 1); b.R(c, mx + 2, my - 1, 4, 1); b.R(c, mx - 1, my - 6, 1, 4); b.R(c, mx - 1, my + 2, 1, 4);
  });
  // everything outside the frame is a little darker
  tex(S, 'pr_dim', 960, 540, (b, w, h) => { b.d.fill(((36 << 24) | (0x28 << 16) | (0x14 << 8) | 0x18) >>> 0); for (let y = Math.round((h - FRH) / 2); y < (h + FRH) / 2; y++) b.d.fill(0, y * w + (w - FRW) / 2, y * w + (w + FRW) / 2); });
  tex(S, 'pr_halo', 168, 156, (b, w, h) => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const dx = Math.max(0, Math.abs(x + 0.5 - w / 2) - 46), dy = Math.max(0, Math.abs(y + 0.5 - h / 2) - 44), q = 1 - Math.hypot(dx, dy) / 34; if (q > 0) b.d[y * w + x] = ((Math.round(Math.floor(q * 8) / 8 * 190) << 24) | (0x60 << 16) | (0xd0 << 8) | 0xff) >>> 0; } });
  tex(S, 'pr_edge', 22, 26, b => { b.P(INKY, [[0, 0], [22, 13], [0, 26]]); b.P('#ffd75e', [[3, 4], [18, 13], [3, 22]]); b.P('#fff4c0', [[3, 4], [18, 13], [3, 11]]); });
  tex(S, 'pr_note', 376, 48, (b, w, h) => { b.R('#8a7a6a', 3, 3, w - 3, h - 3); b.R('#f8eed8', 0, 0, w - 3, h - 3); b.R('#ffffff', 0, 0, w - 3, 1); b.R('#d8c8a8', 0, h - 4, w - 3, 1); b.each(0, 0, w - 4, h - 4, (x, y) => (hash(x, y) > 0.985 ? '#ecdcbc' : 0)); });
  tex(S, 'pr_pin', 11, 14, b => { b.R('#c8ccd8', 5, 7, 1, 6); b.ball(ramp('#e04450'), 5.5, 4.5, 4, 4); b.outline(); });
  // the front page: 330 x 236, with room for six photographs
  tex(S, 'pr_page', 344, 262, (b, w, h) => {
    b.R('#3a2a3a', 6, 6, w - 6, h - 6); b.R('#f4ead2', 0, 0, w - 5, h - 5); b.each(0, 0, w - 6, h - 6, (x, y) => (noise(x, y, 40) > 0.7 ? '#efe2c4' : hash(x, y) > 0.985 ? '#e4d4b4' : 0)); b.R('#e4d4b0', w - 9, 0, 4, h - 5); b.R('#ffffff', 0, 0, w - 5, 1);
    const k = '#3a3038'; b.R(k, 10, 30, w - 25, 2); b.R(k, 10, 33, w - 25, 1); b.R(k, 10, 45, w - 25, 1);
  });
}
// what the pages before the round and the title card show
export function pageTex(S, i) {
  return tex(S, 'pr_page' + i, 120, 96, b => {
    if (i === 0) { sky(S, 0); far(S, 0); mid(S, 0); leaders(S, 0); b.draw(kept.pr_sky0, -300, -110); b.draw(kept.pr_mid0, -332, -136); b.R('#e2bd88', 0, 74, 120, 22); b.R('#a83a3c', 0, 80, 120, 14); b.R('#ecc878', 0, 81, 120, 1); const t = kept.pr_three0; b.draw(t, -17, 29); }
    // the three palaces, a third of their size
    if (i === 1) [0, 1, 2].forEach(k => { sky(S, k); mid(S, k); const m = kept['pr_mid' + k], q = kept['pr_sky' + k], [x0, y0] = [[212, 66], [330, 22], [188, 22]][k], z = [3, 3, 3][k]; for (let y = 0; y < 31; y++) for (let x = 0; x < 120; x++) { const X = x0 + x * z, Y = [y0, y0 + 60, y0 + 80][k] + y * [4.6, 3.6, 3.4][k] | 0; b.d[(k * 32 + y + 1) * 120 + x] = m.d[Math.min(Y, m.h - 1) * m.w + X] || q.d[(30 + y * 3) * 480 + x * 3]; } b.R('#fff6dc', 0, k * 32 + 31, 120, 2); });
    if (i === 2) { items(S); b.R('#7fa0b8', 0, 0, 120, 96); b.R('#c8b48a', 0, 66, 120, 30); const c = new Brush(IW, 67); c.draw(kept.pr_i_zones, 0, 0); b.draw(c, 6, 14); }
    b.R('#5a3a5a', 0, 0, 120, 1); b.R('#5a3a5a', 0, 95, 120, 1); b.R('#5a3a5a', 0, 0, 1, 96); b.R('#5a3a5a', 119, 0, 1, 96);
  });
}
export function titleTex(S) {
  return tex(S, 'pr_title', 480, 270, b => { sky(S, 1); far(S, 1); mid(S, 1); b.draw(kept.pr_sky1, 0, 0); b.draw(kept.pr_far1, -20, 30); b.draw(kept.pr_mid1, -180, 0); b.each(0, 208, 479, 269, (x, y) => (noise(x * 0.7, y * 2, 20) > 0.5 ? '#eef3fc' : '#b8bcd0')); });
}
// one job at a time while the first page is read, so nothing stutters
export const BITES = [S => { sky(S, 0); far(S, 0); }, S => mid(S, 0), S => ground(S, 0), S => items(S), S => smalls(S), S => { for (const k in FOLK) folkTex(S, k); }, S => { for (const n of ['us', 'uk', 'su']) for (let f = 0; f < 6; f++) flagTex(S, n, f); }, S => { for (let i = 0; i < 3; i++) { leaders(S, i); leaves(S, i); } }, S => camera(S), S => { for (let i = 0; i < 3; i++) TREES[i](S); },
  S => { sky(S, 1); far(S, 1); }, S => mid(S, 1), S => ground(S, 1), S => { sky(S, 2); far(S, 2); }, S => mid(S, 2), S => ground(S, 2)];
export const paintAll = S => BITES.forEach(f => f(S));

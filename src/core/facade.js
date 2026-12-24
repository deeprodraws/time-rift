// Detailed buildings. Every piece is laid down with a colour AND a depth (how far it stands out from the wall),
// then one light from the upper left finds the lit edges and throws the shadows. So eaves, balconies, columns and
// deep windows all shade the wall by themselves.
//
//   key: [w, h, p => build(p, b => { b.box(...); b.win(...); b.roof(...); })]
//
// Depths: wall 0, trim 1.5, columns 3 to 5, cornice 4, eaves 8, window hollows -4.
// Materials are functions (x, y, i, j, w, h) => [r, g, b]. A plain '#rrggbb' works too.
import { sh } from './paintkit.js';
import { hash, noise, step, rgb } from './land.js';

const memo = {}, INK = [30, 18, 44], WARM = [255, 246, 222];
export const tones = hex => memo[hex] || (memo[hex] = [-1.5, -0.7, 0, 0.6, 1.2].map(a => rgb(sh(hex, a))));
const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

// ---------------------------------------------------------------- materials
export const brick = (hex, w = 7, h = 4) => (x, y) => { const t = tones(hex), r = Math.floor(y / h), u = x + (r % 2) * (w >> 1), c = Math.floor(u / w); return y % h === h - 1 || u % w === w - 1 ? t[0] : step(t, 0.3 + hash(c, r, 5) * 0.4 + (y % h === 0 ? 0.14 : 0), x, y); };
export const ashlar = (hex, w = 12, h = 7, o = {}) => (x, y) => {
  const t = tones(hex), r = Math.floor(y / h), u = x + Math.floor(hash(r, 1, 3) * w), c = Math.floor(u / w), k = hash(c, r, 7), a = ((u % w) + w) % w, d = y - r * h;
  if (d === h - 1 || a === w - 1) return mix(t[1], t[0], o.dry ? 0.9 : 0.45);
  return step(t, 0.34 + k * 0.3 + (d === 0 ? 0.16 : 0) + (a === 0 ? 0.08 : 0) + (noise(x, y, 5, 2) - 0.5) * 0.3, x, y);
};
// lime plaster: cloudy, streaked by rain, fallen away in places to show what is under it
export const plaster = (hex, o = {}) => { const under = o.under || brick('#b06a4c'), s = o.seed || 1; return (x, y, i, j, w, h) => {
  const t = tones(hex), a = noise(x, y, 22, s), b = noise(x, y, 7, s + 1), v = a * 0.62 + b * 0.38 + (j / h - 0.5) * 0.16, cut = 1 - (o.worn ?? 0.24);
  if (v > cut) return under(x, y, i, j, w, h); if (v > cut - 0.025) return t[1];
  return step(t, 0.56 + (a - 0.5) * 0.36 + (hash(x, y, s) - 0.5) * 0.14 - (hash(x >> 1, 3, s) < 0.12 && j < h * (0.3 + hash(x >> 1, 4, s) * 0.5) ? 0.17 : 0) - (j > h - 6 ? 0.16 : 0), x, y);
}; };
// Inca work: big uneven stones, swelling out between tight joints
export const inca = hex => (x, y) => {
  const t = tones(hex), H = [10, 7, 9, 6]; let r = 0, d = y; while (d >= H[r % 4]) { d -= H[r % 4]; r++; } const h = H[r % 4], tilt = q => (hash(q, r, 8) - 0.5) * 0.5 * d, at = q => q * 14 + hash(q, r, 9) * 8 + tilt(q);
  let q = Math.floor(x / 14) + 1; while (at(q) > x) q--; const a = x - at(q), z = at(q + 1) - 1 - x; if (d >= h - 1 || z < 0.4) return t[0]; const bulge = Math.min(a, z, d, h - 2 - d);
  return step(t, 0.28 + hash(q, r, 7) * 0.26 + Math.min(2, bulge) * 0.09 + (d < 2 ? 0.14 : 0) + (a < 2 ? 0.07 : 0) - (z < 2 ? 0.1 : 0) + (hash(x, y, 2) - 0.5) * 0.14, x, y);
};
export const rubble = (hex, s = 7) => (x, y) => { const t = tones(hex); let a = 99, b = 99, id = 0; for (let u = -1; u < 2; u++) for (let v = -1; v < 2; v++) { const c = Math.floor(x / s) + u, r = Math.floor(y / s) + v, d = Math.hypot((c + hash(c, r, 1)) * s - x, ((r + hash(c, r, 2)) * s - y) * 1.3); if (d < a) { b = a; a = d; id = hash(c, r, 3); } else if (d < b) b = d; } return b - a < 1.1 ? t[1] : step(t, 0.36 + id * 0.36 + (hash(x, y, 4) - 0.5) * 0.12, x, y); };
export const wood = (hex, w = 4, up = true) => (x, y, i, j) => { const t = tones(hex), a = up ? i : j, l = up ? j : i, k = Math.floor(a / w); return a % w === w - 1 ? t[0] : step(t, 0.38 + hash(k, 1, 6) * 0.24 + (a % w === 0 ? 0.16 : 0) + (noise(k * 9, l, 6, 3) - 0.5) * 0.3, x, y); };
export const plain = (hex, v = 0.5) => (x, y) => step(tones(hex), v + (hash(x, y, 2) - 0.5) * 0.18, x, y);
export const round = (hex, up = true) => (x, y, i, j, w, h) => { const u = up ? (i + 0.5) / w : (j + 0.5) / h; return step(tones(hex), u < 0.12 ? 0.55 : 0.95 - Math.abs(u - 0.3) * 1.15, x, y); };
// clay barrel tiles in runs, each one with its own colour from the kiln
export const tiles = (hex, o = {}) => (x, y, i, j) => {
  const t = tones(hex), k = Math.floor(i / 4), a = i % 4, v = j + (k % 2) * 2 + Math.floor(hash(k, 2, 5) * 2), r = Math.floor(v / 5), d = v % 5, id = hash(k, r, 4);
  if (o.moss && noise(i, j, 13, 6) + (hash(i, j, 8) - 0.5) * 0.3 > 0.72 && id > 0.4) return rgb(d === 4 ? '#5a6a3a' : a === 1 ? '#93a45c' : '#748648');
  if (id > 0.965 && d > 1) return t[0]; return a === 3 ? t[0] : step(t, [0.5, 0.86, 0.56][a] + (id - 0.5) * 0.34 - (d === 4 ? 0.36 : d === 0 ? -0.1 : 0), x, y);
};
export const thatched = hex => (x, y, i, j) => { const t = tones(hex), r = Math.floor((j + (hash(i >> 1, 1, 3) * 3)) / 6), d = (j + Math.floor(hash(i >> 1, 1, 3) * 3)) % 6; return step(t, 0.52 + (hash(i, r, 5) - 0.5) * 0.5 - (d === 5 ? 0.4 : d === 0 ? -0.16 : 0) + (hash(i, j >> 2, 6) - 0.5) * 0.2, x, y); };

// ---------------------------------------------------------------- the painter
export function build(p, paint) {
  const W = p.w, H = p.h, C = new Uint8ClampedArray(W * H * 3), Z = new Float32Array(W * H).fill(-60), G = new Uint8Array(W * H), b = { p, W, H };
  const at = (x, y) => x < 0 || y < 0 || x >= W || y >= H ? -60 : Z[y * W + x];
  // inside(i, j) says whether a pixel belongs, and may return a number to push it in or out
  b.fill = (x, y, w, h, z, m, inside, glow) => {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h); const f = typeof m === 'string' ? (c => () => c)(rgb(m)) : m;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const X = x + i, Y = y + j; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const q = inside ? inside(i, j) : 0; if (q === false) continue; const n = Y * W + X, c = f(X, Y, i, j, w, h); if (!c) continue; C[n * 3] = c[0]; C[n * 3 + 1] = c[1]; C[n * 3 + 2] = c[2]; Z[n] = z + (q === true ? 0 : q); G[n] = glow ? 1 : 0; }
  };
  b.box = (x, y, w, h, z, m, glow) => b.fill(x, y, w, h, z, m, null, glow);
  const arched = w => (i, j) => j >= w / 2 || Math.hypot(i + 0.5 - w / 2, j + 0.5 - w / 2) <= w / 2;
  b.arch = (x, y, w, h, z, m, glow) => b.fill(x, y, w, h, z, m, arched(w), glow);
  b.ball = (cx, cy, rx, ry, z, hex, top) => b.fill(cx - rx, cy - ry, rx * 2, top ? ry : ry * 2, z, (x, y, i, j) => step(tones(hex), 0.9 - Math.hypot((i + 0.5) / rx - 0.62, (j + 0.5) / ry - 0.55) * 0.62, x, y), (i, j) => { const u = (i + 0.5 - rx) / rx, v = (j + 0.5 - ry) / ry; return u * u + v * v <= 1; });
  b.trim = (x, y, w, hex, h = 3, z = 4) => { b.box(x, y, w, h, z, plain(hex, 0.62)); b.box(x + 1, y + h, w - 2, 1, z - 2, plain(hex, 0.3)); };
  b.quoins = (x, y, h, hex, right) => { for (let j = 0, k = 0; j < h; j += 6, k++) { const w = k % 2 ? 5 : 8; b.box(right ? x - w : x, y + j, w, Math.min(5, h - j), 1.5, plain(hex, 0.5 + hash(k, x, 2) * 0.2)); } };
  b.column = (x, y, w, h, hex, z = 5) => { b.box(x, y + 3, w, h - 6, z, round(hex)); b.box(x - 1, y, w + 2, 3, z + 1, plain(hex, 0.7)); b.box(x - 1, y + h - 3, w + 2, 3, z + 1, plain(hex, 0.6)); };
  b.cross = (cx, y, h = 11, hex = '#4a3a3a') => { const w = Math.round(h * 0.32); b.box(cx - 1, y, 2, h, 2, hex); b.box(cx - w, y + w, w * 2, 2, 2, hex); };
  b.bell = (cx, y) => { b.box(cx - 1, y, 2, 2, -1, '#4a3428'); b.fill(cx - 3, y + 2, 6, 6, 1, round('#d0a03c'), (i, j) => j > 3 || (i > 0 && i < 5)); b.box(cx - 1, y + 8, 2, 1, 1, '#5a4020'); };
  b.shield = (cx, y, a = '#c23a34', c = '#f0e6d0') => { b.box(cx - 6, y - 1, 12, 13, 2, plain('#d8b058', 0.6)); b.box(cx - 3, y - 4, 6, 3, 2.5, plain('#e8c060', 0.7)); for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) b.box(cx - 4 + i * 4, y + 1 + j * 5, 4, 5, 3, (i + j) % 2 ? c : a); };
  b.pot = (x, y, hex = '#b8623f', bloom = '#e0506a') => { b.box(x, y, 6, 5, 4, round(hex)); b.box(x - 1, y - 1, 8, 2, 5, plain(hex, 0.7)); b.leaf(x - 1, y - 7, 8, 7, bloom); };
  b.leaf = (x, y, w, h, bloom, seed = 3) => b.fill(x, y, w, h, 5, (X, Y) => { const n = hash(X, Y, seed); return bloom && n > 0.8 ? rgb(n > 0.92 ? sh(bloom, 0.8) : bloom) : step(tones('#4f8240'), 0.2 + hash(X >> 1, Y >> 1, seed) * 0.7, X, Y); }, (i, j) => (noise(i + x, j + y, 5, seed) + (0.5 - Math.abs((i + 0.5) / w - 0.5)) * 0.5 + (0.5 - Math.abs((j + 0.5) / h - 0.5)) * 0.5 > 0.62 ? hash(i, j, 2) * 2 : false));
  b.lantern = (x, y) => { b.box(x, y, 5, 1, 4, '#2a2230'); b.box(x + 3, y + 1, 3, 1, 5, '#2a2230'); b.box(x + 3, y + 2, 3, 4, 5, '#ffd880', 1); b.box(x + 3, y + 6, 3, 1, 5, '#2a2230'); };
  // a window: deep hollow, stone frame, sill, and any of shutters, bars, panes, a flower box
  b.win = (x, y, w, h, o = {}) => {
    const z = o.z || 0, f = o.frame, A = o.arch ? arched(w + 4) : null;
    if (f) b.fill(x - 2, y - 2, w + 4, h + 3, z + 1.5, plain(f, 0.6), A);
    b.fill(x, y, w, h, z - 4, (X, Y, i, j) => o.lit ? step(tones('#e8a848'), 0.3 + j / h * 0.6, X, Y) : (i + j) % 11 < 2 ? [78, 88, 118] : step([[26, 20, 38], [36, 30, 54], [50, 46, 74]], j / h * 0.8 + hash(X, Y, 1) * 0.2, X, Y), o.arch ? arched(w) : null, o.lit);
    if (o.panes) { b.box(x + (w >> 1), y + 1, 1, h - 1, z - 3, o.panes); for (let j = 5; j < h - 1; j += 5) b.box(x, y + j, w, 1, z - 3, o.panes); }
    if (o.bars) { for (let i = 1; i < w; i += 3) b.box(x + i, y + (o.arch ? 2 : 0), 1, h, z + 2, plain(o.bars, 0.5)); for (let j = 4; j < h; j += 6) b.box(x, y + j, w, 1, z + 2.5, plain(o.bars, 0.7)); }
    if (o.shut) for (const X of [x - 6, x + w + 2]) { b.box(X, y, 4, h, z + 2, (px, py, i, j) => i === 0 || i === 3 || j < 1 || j > h - 2 ? tones(o.shut)[3] : tones(o.shut)[j % 2 ? 1 : 2]); }
    b.box(x - 3, y + h, w + 6, 2, z + 3.5, plain(f || o.sill || '#c8b89c', 0.7));
    if (o.box) { b.box(x - 1, y + h - 1, w + 2, 3, z + 5, plain('#8a4a34', 0.5)); b.leaf(x - 2, y + h - 5, w + 4, 6, o.box); }
  };
  // a door of studded boards under a stone surround. It stands on y + h
  b.door = (x, y, w, h, o = {}) => {
    const f = o.frame || '#cdbb9c', d = o.d ?? 4, A = o.arch !== false, z = o.z || 0, t = tones(o.col || '#7a4a2c');
    b.fill(x - d, y - d, w + d * 2, h + d, z + 2.5, (X, Y, i, j, W2) => { const a = Math.atan2(j - W2 / 2, i - W2 / 2), joint = j < W2 / 2 && A ? Math.floor((a + 7) * 4.5) : Math.floor(j / 6), e = j < W2 / 2 && A ? (a + 7) * 4.5 % 1 < 0.14 : j % 6 === 5; return e ? tones(f)[0] : step(tones(f), 0.45 + hash(joint, 1, 7) * 0.3, X, Y); }, A ? arched(w + d * 2) : null);
    b.fill(x, y, w, h, z - 3, (X, Y, i, j) => {
      const m = w >> 1; if (A && j < w * 0.42) return Math.floor((Math.atan2(j - w / 2, i - w / 2) + 7) * 3) % 2 ? t[1] : [38, 24, 40];   // the fanlight
      if (i === m || i === m - 1) return i === m ? t[0] : t[1]; const u = (i < m ? i : i - m - 1) % 5, v = Math.floor(j) % 9; if (v === 4 && u === 2) return rgb('#e0b858'); return u === 4 || v === 8 ? t[0] : step(t, 0.42 + (u === 0 || v === 0 ? 0.24 : 0) + (noise(X * 3, Y, 5, 2) - 0.5) * 0.24, X, Y);
    }, A ? arched(w) : null);
    b.box(x + (w >> 1) + 2, y + Math.round(h * 0.6), 2, 2, z + 1, '#f0cc68'); b.box(x - d - 1, y + h, w + d * 2 + 2, 2, z + 5, plain(f, 0.7));
  };
  // a sloping roof of tiles: ridge caps, round tile ends at the eaves, rafters under them
  b.roof = (x, y, w, h, hex, o = {}) => {
    const z = o.z ?? 8, k = o.peak ?? 0.1, m = o.mat || tiles(hex, o), t = tones(hex), inset = j => Math.round((1 - j / (h - 1)) * w * k);
    b.fill(x, y, w, h, z, (X, Y, i, j) => { const e = inset(j); if (k && (i - e < 3 || w - 1 - e - i < 3)) return i - e < 3 ? t[(j % 5) === 4 ? 1 : i - e === 1 ? 4 : 3] : t[(j % 5) === 4 ? 0 : 1]; const c = m(X, Y, i, j, w, h); return mix(c, j < h * 0.3 ? WARM : INK, j < h * 0.3 ? 0.1 : (j / h - 0.3) * 0.16); }, (i, j) => { const e = inset(j); return i >= e && i < w - e; });
    const e = inset(0); if (!o.noRidge) b.box(x + e - 1, y - 2, w - e * 2 + 2, 4, z + 2, (X, Y, i, j) => j === 0 ? t[4] : i % 6 === 5 ? t[0] : t[j === 1 ? 3 : j === 2 ? 2 : 1]);
    b.box(x, y + h, w, 2, z, (X, Y, i, j) => i % 4 === 3 ? t[0] : j ? (i % 4 === 1 ? t[0] : t[1]) : t[i % 4 === 1 ? 4 : 2]);
    if (!o.noRafters) for (let i = 4; i < w - 5; i += 6) b.box(x + i, y + h + 2, 2, 2, 5, plain(o.beam || '#6a4630', 0.5));
  };
  b.balcony = (x, y, w, h, hex, o = {}) => {   // y is the top of the rail
    b.box(x, y + h, w, 3, 9, plain(hex, 0.65)); for (let i = 3; i < w - 3; i += Math.max(10, Math.floor(w / 5))) { b.box(x + i, y + h + 3, 3, 2, 7, plain(hex, 0.4)); b.box(x + i, y + h + 5, 2, 2, 4, plain(hex, 0.3)); }
    for (let i = 1; i < w - 1; i += 3) { b.box(x + i, y + 2, 1, h - 2, 8, plain(hex, 0.62)); if (!o.iron) b.box(x + i, y + 2 + (h >> 1) - 1, 2, 2, 8, plain(hex, 0.75)); } b.box(x, y, w, 2, 9, plain(hex, 0.85));
    if (o.posts) { for (let i = 0; i <= o.posts; i++) { const X = x + Math.round(i * (w - 3) / o.posts); b.box(X, y - o.up, 3, o.up + h, 8.5, round(hex)); b.box(X - 2, y - o.up, 7, 2, 9, plain(hex, 0.6)); } b.box(x, y - o.up - 2, w, 2, 9, plain(hex, 0.5)); }
  };
  b.steps = (x, y, w, n, hex) => { for (let i = 0; i < n; i++) b.box(x - i * 2, y + i * 2, w + i * 4, 2, 5 + i * 3, (X, Y, u, j) => tones(hex)[j ? 1 : 4]); };
  // a bell tower: shaft, cornice, open belfry, dome. foot is the y it stands on
  b.tower = (x, y, w, foot, m, hex, o = {}) => {
    const z = o.z ?? 4, bh = o.bh || 26, dome = o.dome ?? 12, c = x + w / 2, top = y + dome;
    b.box(x, top + bh, w, foot - top - bh, z, m); b.quoins(x, top + bh + 6, foot - top - bh - 8, hex); b.quoins(x + w, top + bh + 6, foot - top - bh - 8, hex, 1);
    b.box(x + 2, top, w - 4, bh, z, m); const n = w > 34 ? 2 : 1, aw = Math.floor((w - 12 - (n - 1) * 5) / n); for (let i = 0; i < n; i++) { const X = x + 6 + i * (aw + 5); b.arch(X - 1, top + 4, aw + 2, bh - 6, z + 1.5, plain(hex, 0.7)); b.arch(X, top + 5, aw, bh - 7, z - 6, (px, py) => step([[30, 22, 40], [44, 34, 54]], (py - top) / bh, px, py)); b.bell(X + aw / 2, top + 8); }
    b.column(x + 2, top + 2, 3, bh - 2, hex, z + 3); b.column(x + w - 5, top + 2, 3, bh - 2, hex, z + 3); b.trim(x - 1, top + bh, w + 2, hex, 3, z + 4); b.trim(x, top - 1, w, hex, 3, z + 4);
    if (o.spire) b.fill(x, y - o.spire, w, dome + o.spire - 1, z + 3, (X, Y, i, j) => { const q = (i - w / 2) / (j / (dome + o.spire) * w / 2 + 0.6); return j % 5 === 4 ? tones(o.roof)[0] : step(tones(o.roof), q < -0.3 ? 0.85 : q < 0.35 ? 0.6 : 0.25, X, Y); }, (i, j) => Math.abs(i + 0.5 - w / 2) <= (j + 1) / (dome + o.spire) * w / 2);
    else { b.ball(c, top - 1, w / 2 - 4, dome, z + 2, o.roof || hex, true); b.box(c - 2, y - 4, 4, 5, z + 3, round(hex)); for (const X of [x + 1, x + w - 4]) { b.box(X, top - 6, 3, 5, z + 4, round(hex)); b.box(X + 1, top - 8, 1, 2, z + 4, hex); } }
    b.cross(Math.round(c), y - (o.spire || 0) - 13, 10, o.metal);
  };
  paint(b);
  // light: warm on edges that face up and left, shadow behind whatever stands in the way
  const img = p.c.getImageData(0, 0, W, H), d = img.data;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const n = y * W + x, z = Z[n]; if (z < -50) continue; let c = [C[n * 3], C[n * 3 + 1], C[n * 3 + 2]];
    if (!G[n]) {
      let s = 0; for (let k = 1; k < 17; k++) { const q = at(x - Math.round(k * 0.55), y - k) - z - k * 0.85; if (q > 0) { s = q > 1.2 ? 1 : 0.6; break; } }
      const l = at(x - 1, y), u = at(x, y - 1), r = at(x + 1, y), f = at(x, y + 1);
      if (s) c = mix(c, INK, 0.44 * s); else if (z > u + 0.9 || z > l + 0.9) c = mix(c, WARM, z > u + 0.9 ? 0.3 : 0.2);
      if (z > f + 0.9 || z > r + 0.9) c = mix(c, INK, z > f + 0.9 ? 0.3 : 0.24); if (x > W * 0.8) c = mix(c, INK, (x / W - 0.8) * 0.5);
    }
    d[n * 4] = c[0]; d[n * 4 + 1] = c[1]; d[n * 4 + 2] = c[2]; d[n * 4 + 3] = 255;
  }
  p.c.putImageData(img, 0, 0);
}

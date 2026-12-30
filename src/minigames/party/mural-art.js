// Mural Masters (chapter 23): the pictures. A sunny courtyard in Mexico in the 1920s, a great wall
// under gray plaster, and the mural that sleeps beneath it.
//
// The mural has three parts, 136 x 150 each: the background of a part (mm_part0..2) and fourteen
// scenes, one for each fact, laid over it (mm_fig0..13). Everything is painted by hand-made shapes in
// Buf below: each shape is a soft solid body, lit from the top left, so people and horses come out
// round and heavy, as on the great walls of Mexico. The composition is our own.
import { sh, mixc, rgb, rng } from '../../fight/paint.js';

export const CELL = 6, GW = 68, GH = 25, WX = 36, WY = 79, WW = 408, WH = 150, PW = 136;      // the wall: 68 x 25 cells of plaster
export const TEAM = ['#e0404c', '#46b060', '#4f86ec', '#f6b830'];

const pack = h => { const [r, g, b] = rgb(h); return (255 << 24 | b << 16 | g << 8 | r) >>> 0; };
const hash = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const noise = (x, y, s) => { x /= s; y /= s; const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v; };
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

// ---------- the painter ----------
const RAMPS = {};
const ramp = h => RAMPS[h] || (RAMPS[h] = [mixc(sh(h, -2), '#1c0c20', 0.6), sh(h, -1.7), sh(h, -0.85), h, sh(h, 0.8), sh(h, 1.7)].map(pack));

// How far a point is from a shape (below 0: inside).
const cap = (x, y, ax, ay, ra, bx, by, rb) => { const ux = bx - ax, uy = by - ay, l = ux * ux + uy * uy || 1e-6, t = clamp(((x - ax) * ux + (y - ay) * uy) / l, 0, 1); return Math.hypot(x - ax - ux * t, y - ay - uy * t) - ra - (rb - ra) * t; };
const ell = (x, y, cx, cy, rx, ry, a = 0) => { let u = x - cx, v = y - cy; if (a) { const c = Math.cos(a), s = Math.sin(a); [u, v] = [u * c + v * s, v * c - u * s]; } const k = Math.hypot(u / rx, v / ry), g = Math.hypot(u / rx / rx, v / ry / ry); return g < 1e-6 ? -Math.min(rx, ry) : k * (k - 1) / g; };
const poly = (x, y, p, r = 0) => { let d = 1e9, s = 1; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const ex = p[j][0] - p[i][0], ey = p[j][1] - p[i][1], wx = x - p[i][0], wy = y - p[i][1], t = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey || 1), 0, 1), bx = wx - ex * t, by = wy - ey * t; d = Math.min(d, bx * bx + by * by); const a = y >= p[i][1], b = y < p[j][1], c = ex * wy > ey * wx; if ((a && b && c) || (!a && !b && !c)) s = -s; } return s * Math.sqrt(d) - r; };
const boxOf = q => { if (q[0] === 'c') return [Math.min(q[1] - q[3], q[4] - q[6]), Math.min(q[2] - q[3], q[5] - q[6]), Math.max(q[1] + q[3], q[4] + q[6]), Math.max(q[2] + q[3], q[5] + q[6])]; if (q[0] === 'e') { const m = q[5] ? Math.max(q[3], q[4]) : 0; return [q[1] - (m || q[3]), q[2] - (m || q[4]), q[1] + (m || q[3]), q[2] + (m || q[4])]; } const xs = q[1].map(p => p[0]), ys = q[1].map(p => p[1]), r = q[2] || 0; return [Math.min(...xs) - r, Math.min(...ys) - r, Math.max(...xs) + r, Math.max(...ys) + r]; };
const dist = (q, x, y) => (q[0] === 'c' ? cap(x, y, q[1], q[2], q[3], q[4], q[5], q[6]) : q[0] === 'e' ? ell(x, y, q[1], q[2], q[3], q[4], q[5]) : poly(x, y, q[1], q[2]));

const FONT = { A: '25755', B: '65656', C: '34443', D: '65556', E: '74647', I: '72227', L: '44447', O: '25552', R: '65655', T: '72222', V: '55552', Y: '55222', 1: '26227', 9: '75717', 7: '71122', 2: '61247', '+': '02720', '=': '07070', ' ': '00000' };

export class Buf {
  constructor(w, h) { this.w = w; this.h = h; this.d = new Uint32Array(w * h); }
  set(x, y, c) { if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = c; }
  R(hex, x, y, w = 1, h = 1) { const c = pack(hex); x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h); for (let j = Math.max(0, y); j < Math.min(this.h, y + h); j++) for (let i = Math.max(0, x); i < Math.min(this.w, x + w); i++) this.d[j * this.w + i] = c; }
  // a thin wash over what is there
  mix(x, y, hex, a) { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= this.w || y >= this.h) return; const i = y * this.w + x, o = this.d[i]; if (!(o >>> 24)) return; const [r, g, b] = rgb(hex); this.d[i] = (255 << 24 | Math.round((o >> 16 & 255) * (1 - a) + b * a) << 16 | Math.round((o >> 8 & 255) * (1 - a) + g * a) << 8 | Math.round((o & 255) * (1 - a) + r * a)) >>> 0; }
  A(hex, a, x, y, w, h) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.mix(x + i, y + j, hex, a); }
  // every pixel by a rule: f(x, y) -> color or null
  each(x, y, w, h, f) { for (let j = Math.max(0, y); j < Math.min(this.h, y + h); j++) for (let i = Math.max(0, x); i < Math.min(this.w, x + w); i++) { const c = f(i, j); if (c) this.d[j * this.w + i] = typeof c === 'string' ? (P32[c] || (P32[c] = pack(c))) : c; } }
  line(hex, x0, y0, x1, y1, t = 1) { const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1; for (let i = 0; i <= n; i++) this.R(hex, x0 + (x1 - x0) * i / n - (t - 1) / 2, y0 + (y1 - y0) * i / n - (t - 1) / 2, t, t); }
  text(s, x, y, hex) { for (const ch of s) { const g = FONT[ch] || FONT[' ']; for (let r = 0; r < 5; r++) for (let c = 0; c < 3; c++) if (+g[r] >> (2 - c) & 1) this.R(hex, x + c, y + r); x += ch === ' ' ? 2 : 4; } return x; }
  // A solid, rounded body made of one or more shapes that grow together. o.r how round, o.k how softly the shapes join, o.line false: no dark edge.
  V(list, hex, o = {}) {
    const c = ramp(hex), k = o.k == null ? 1.6 : o.k, bs = list.map(boxOf), x0 = Math.max(0, Math.floor(Math.min(...bs.map(b => b[0])) - 2)), y0 = Math.max(0, Math.floor(Math.min(...bs.map(b => b[1])) - 2)), x1 = Math.min(this.w - 1, Math.ceil(Math.max(...bs.map(b => b[2])) + 2)), y1 = Math.min(this.h - 1, Math.ceil(Math.max(...bs.map(b => b[3])) + 2));
    const r = o.r || Math.max(2, ...list.map(q => (q[0] === 'c' ? Math.max(q[3], q[6]) : q[0] === 'e' ? Math.min(q[3], q[4]) : 4))), at = (x, y) => { let d = dist(list[0], x, y); for (let i = 1; i < list.length; i++) { const e = dist(list[i], x, y), h = k ? Math.max(0, k - Math.abs(d - e)) / k : 0; d = Math.min(d, e) - h * h * k / 4; } return d; };
    const up = o.up || 0, line = o.line !== false, rough = o.rough == null ? 0.2 : o.rough;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const d = at(x + 0.5, y + 0.5); if (d > 0.95 || (d > 0 && !line)) continue;
      if (d > 0) { this.d[y * this.w + x] = c[0]; continue; }
      const gx = at(x + 1.2, y + 0.5) - d, gy = at(x + 0.5, y + 1.2) - d, m = Math.hypot(gx, gy) || 1, t = Math.min(1, -d / r), v = (-0.55 * gx - 0.83 * gy) / m * (1 - t * t) + 0.12 * t + up + (noise(x + 40, y * 1.7, 2.6) - 0.5) * rough;
      this.d[y * this.w + x] = c[v > 0.74 ? 5 : v > 0.3 ? 4 : v > -0.22 ? 3 : v > -0.66 ? 2 : 1];
    }
  }
  copy(src, x, y) { for (let j = 0; j < src.h; j++) for (let i = 0; i < src.w; i++) { const c = src.d[j * src.w + i]; if (c >>> 24) this.set(x + i, y + j, c); } }
}
const P32 = {};

// ---------- people, about four heads tall ----------
// u is one head. arms: [elbow x, y, hand x, y] from each shoulder, in heads. Hands are plain round fists.
const SKINS = ['#c98554', '#b87148', '#d69a68', '#a8653e'];
function man(b, x, y, H, o = {}) {
  const u = H / 4, skin = o.skin || SKINS[0], sy = y - 2.78 * u, hip = y - 1.5 * u, f = o.f || 0, ln = (o.lean || 0) * u, shirt = o.shirt || '#efe6d2', pants = o.pants || '#e6dcc6';
  const X = x + ln, feet = o.feet || [-0.32, 0.32], arms = o.arms || [[-0.3, 0.62, -0.22, 1.2], [0.3, 0.62, 0.22, 1.2]];
  const arm = i => { const a = arms[i], s = X + (i ? 0.5 : -0.5) * u, ar = 0.21 * u; b.V([['c', s, sy + 0.12 * u, ar * 1.15, s + a[0] * u, sy + a[1] * u, ar], ['c', s + a[0] * u, sy + a[1] * u, ar, s + a[2] * u, sy + a[3] * u, ar * 0.85]], o.sleeve || shirt, { k: 0 }); b.V([['e', s + a[2] * u, sy + a[3] * u, 0.2 * u, 0.2 * u]], skin); };
  if (o.behind != null) arm(o.behind);
  if (o.cape) b.V([['p', [[X - 0.6 * u, sy], [X + 0.6 * u, sy], [x + 0.95 * u, y - 0.7 * u], [x - 0.95 * u, y - 0.7 * u]], 0.1 * u]], o.cape);
  if (o.skirt) { b.V([['e', x - 0.25 * u, y - 0.08 * u, 0.24 * u, 0.13 * u], ['e', x + 0.25 * u, y - 0.08 * u, 0.24 * u, 0.13 * u]], '#5a3428'); b.V([['p', [[X - 0.42 * u, hip - 0.1 * u], [X + 0.42 * u, hip - 0.1 * u], [x + 0.72 * u, y - 0.3 * u], [x - 0.72 * u, y - 0.3 * u]], 0.12 * u]], o.skirt, { r: 0.7 * u }); if (o.hem) b.R(o.hem, x - 0.72 * u, y - 0.48 * u, 1.44 * u, Math.max(1, u * 0.12)); }
  else { [0, 1].forEach(i => { const s = i ? 1 : -1; b.V([['e', x + feet[i] * u + s * 0.07 * u, y - 0.12 * u, 0.33 * u, 0.16 * u]], o.shoe || '#6a4028'); }); b.V([['c', X - 0.2 * u, hip, 0.32 * u, x + feet[0] * u, y - 0.32 * u, 0.21 * u], ['c', X + 0.2 * u, hip, 0.32 * u, x + feet[1] * u, y - 0.32 * u, 0.21 * u]], pants, { k: 0.4 }); }
  b.V([['c', X - 0.32 * u, sy + 0.2 * u, 0.32 * u, X + 0.32 * u, sy + 0.2 * u, 0.32 * u], ['c', X, sy + 0.5 * u, 0.5 * u, X, hip - 0.08 * u, 0.42 * u]], o.coat || shirt, { k: 1.5 });
  if (o.open) b.V([['p', [[X - 0.16 * u, sy], [X + 0.16 * u, sy], [X, sy + 0.8 * u]]]], o.open, { line: false });
  if (o.sash) b.R(o.sash, X - 0.44 * u, hip - 0.2 * u, 0.9 * u, 0.24 * u);
  if (o.tie) b.R(o.tie, X - 0.06 * u, sy + 0.05 * u, Math.max(1, 0.14 * u), 0.55 * u);
  if (o.belts) [[-1, 1], [1, -1]].slice(0, o.belts).forEach(([p]) => { const t = Math.max(1, 0.17 * u); b.line('#5a3018', X + p * 0.48 * u, sy + 0.05 * u, X - p * 0.42 * u, hip - 0.2 * u, t); for (let i = 1; i < 6; i++) b.R('#e8b850', X + p * (0.48 - 0.9 * i / 6) * u, sy + (0.05 + 1.03 * i / 6) * u); });
  if (o.ribbon) b.line(o.ribbon, X - 0.42 * u, sy + 0.05 * u, X + 0.4 * u, hip - 0.25 * u, Math.max(1, 0.2 * u));
  if (o.gold) { b.R('#f2c44c', X - 0.72 * u, sy - 0.08 * u, 0.4 * u, 0.16 * u); b.R('#f2c44c', X + 0.34 * u, sy - 0.08 * u, 0.4 * u, 0.16 * u); for (let i = 0; i < 4; i++) b.R('#f2c44c', X + 0.02 * u, sy + (0.3 + i * 0.26) * u); }
  if (o.serape) { b.V([['p', [[X - 0.6 * u, sy], [X - 0.06 * u, sy - 0.05 * u], [X - 0.14 * u, hip + 0.35 * u], [X - 0.62 * u, hip + 0.25 * u]], 0.05 * u]], o.serape); for (let i = 0; i < 4; i++) b.R(o.stripe || '#f0c050', X - 0.6 * u, sy + (0.25 + i * 0.36) * u, 0.48 * u, Math.max(1, 0.1 * u)); }
  // head
  const hx = X + f * 0.05 * u, hy = y - 3.45 * u;
  b.V([['c', X, sy + 0.05 * u, 0.2 * u, hx, hy + 0.3 * u, 0.2 * u]], skin, { line: false, up: -0.5 });
  if (o.scarf) b.V([['e', hx, hy, 0.54 * u, 0.6 * u], ['p', [[X - 0.5 * u, sy + 0.05 * u], [X + 0.5 * u, sy + 0.05 * u], [hx + 0.3 * u, hy], [hx - 0.3 * u, hy]], 0.1 * u]], o.scarf);
  if (o.long) b.V([['c', hx - 0.4 * u, hy, 0.16 * u, hx - 0.46 * u, sy + 0.55 * u, 0.12 * u], ['c', hx + 0.4 * u, hy, 0.16 * u, hx + 0.46 * u, sy + 0.55 * u, 0.12 * u]], o.hair || '#2a1a20');
  b.V([['e', hx, hy, 0.44 * u, 0.5 * u]], o.back ? o.scarf || o.hair || '#2a1a20' : skin, { up: o.back ? 0 : 0.3, rough: 0.05 });
  if (!o.back) face(b, hx, hy, u, skin, o);
  if (o.scarf) { b.V([['c', hx - 0.4 * u, hy + 0.05 * u, 0.14 * u, hx - 0.22 * u, hy - 0.42 * u, 0.2 * u], ['c', hx - 0.22 * u, hy - 0.42 * u, 0.2 * u, hx + 0.22 * u, hy - 0.42 * u, 0.2 * u], ['c', hx + 0.22 * u, hy - 0.42 * u, 0.2 * u, hx + 0.4 * u, hy + 0.05 * u, 0.14 * u]], o.scarf, { line: false }); }
  if (o.arms !== null) { if (o.behind !== 0) arm(0); if (o.behind !== 1) arm(1); }
  hat(b, hx, hy, u, o);
  return { hx, hy, sy, X, u, hand: i => [X + ((i ? 0.5 : -0.5) + arms[i][2]) * u, sy + arms[i][3] * u] };
}
function face(b, hx, hy, u, skin, o) {
  const f = o.f || 0, dk = '#26121c', q = v => Math.round(v), big = u > 13, ex = q(hx + f * 0.12 * u), ey = q(hy + (big ? 0.02 : 0.04) * u), hair = o.hair || '#2a1a20';
  if (!o.scarf && !o.bald) b.V([['e', hx - f * 0.08 * u, hy - 0.36 * u, 0.42 * u, 0.2 * u]], hair, { line: false }); if (o.bald) { b.V([['e', hx - 0.4 * u, hy + 0.02 * u, 0.1 * u, 0.26 * u]], hair, { line: false }); b.V([['e', hx + 0.4 * u, hy + 0.02 * u, 0.1 * u, 0.26 * u]], hair, { line: false }); }
  const d = Math.max(1, q(0.19 * u));
  if (big) {
    [-1, 1].forEach(s => { b.R('#f4e6d4', ex + s * d - 1, ey, 4, 2); b.R(dk, ex + s * d + (f > 0 ? 1 : f < 0 ? -1 : 0), ey, 2, 2); b.R(dk, ex + s * d - 1, ey - 1, 4, 1); b.R(o.brow || hair, ex + s * d - 2, ey - 3, 4, 1); b.R(sh(skin, -1.2), ex + s * d - 1, ey + 2, 3, 1); });
    b.R(sh(skin, -0.9), ex + 1, ey + 1, 1, 4); b.R(sh(skin, 1), ex, ey + 1, 1, 3); b.R(sh(skin, -1.4), ex - 1, ey + 5, 3, 1); b.R(sh(skin, -1.3), ex - 2, ey + 8, 5, 1);
  } else { b.R(dk, ex - d, ey); b.R(dk, ex + d, ey); if (u > 9) { b.R(sh(skin, -1), ex - d - 1, ey - 2, 3, 1); b.R(sh(skin, -1), ex + d - 1, ey - 2, 3, 1); } b.R(sh(skin, -1.1), ex, ey + 1, 1, u > 9 ? 2 : 1); if (!o.mous) b.R(sh(skin, -1.4), ex - (u > 9 ? 1 : 0), ey + Math.max(2, q(0.27 * u)), u > 9 ? 3 : 2, 1); }
  if (o.mous) { const my = ey + (big ? 6 : Math.max(2, q(0.22 * u))), w = Math.max(1, q(0.26 * u)); if (big) b.V([['c', ex, my, 1.6, ex - w, my + 1.6, 0.8], ['c', ex, my, 1.6, ex + w, my + 1.6, 0.8]], o.mous, { line: false, k: 0 }); else b.R(o.mous, ex - w, my, w * 2 + 1, 1); }
}
function hat(b, x, y, u, o) {
  const c = o.hatCol || '#e8c070', by = y - 0.38 * u;
  if (o.hat === 'sombrero') { b.V([['e', x, by, 1.12 * u, 0.25 * u]], c); b.V([['c', x, by - 0.05 * u, 0.42 * u, x, by - 0.5 * u, 0.24 * u]], c); b.R(o.bandCol || '#a83428', x - 0.4 * u, by - 0.18 * u, 0.82 * u, Math.max(1, 0.13 * u)); b.V([['c', x - 1.02 * u, by - 0.1 * u, 0.09 * u, x + 1.02 * u, by - 0.1 * u, 0.09 * u]], sh(c, 0.6), { line: false }); if (u > 13) { b.V([['e', x, by, 1.12 * u, 0.25 * u]], c, { up: 0 }); b.V([['c', x, by - 0.1 * u, 0.43 * u, x, by - 0.62 * u, 0.22 * u]], c); b.R(o.bandCol || '#a83428', x - 0.42 * u, by - 0.18 * u, 0.86 * u, 2); for (let i = -4; i <= 4; i++) b.R('#fff0c0', x + i * 0.22 * u, by + (0.12 + 0.05 * Math.cos(i)) * u); } }
  else if (o.hat === 'cowboy') { b.V([['e', x, by, 0.85 * u, 0.2 * u]], c); b.V([['c', x - 0.12 * u, by - 0.28 * u, 0.3 * u, x + 0.12 * u, by - 0.28 * u, 0.3 * u]], c); b.R('#3a2028', x - 0.38 * u, by - 0.12 * u, 0.78 * u, 1); }
  else if (o.hat === 'top') { b.V([['e', x, by, 0.66 * u, 0.14 * u]], '#2c2438'); b.V([['p', [[x - 0.4 * u, by - 0.05 * u], [x + 0.4 * u, by - 0.05 * u], [x + 0.44 * u, by - 0.85 * u], [x - 0.44 * u, by - 0.85 * u]]]], '#2c2438'); b.R('#8a2a40', x - 0.38 * u, by - 0.2 * u, 0.78 * u, Math.max(1, 0.14 * u)); }
  else if (o.hat === 'kepi') { b.V([['p', [[x - 0.42 * u, by], [x + 0.42 * u, by], [x + 0.36 * u, by - 0.45 * u], [x - 0.36 * u, by - 0.45 * u]], 0.06 * u]], c); b.R('#c03040', x - 0.42 * u, by - 0.1 * u, 0.86 * u, Math.max(1, 0.12 * u)); b.R('#1c1220', x - 0.42 * u + (o.f || 0) * 0.15 * u, by + 0.04 * u, 0.84 * u, 1); b.R('#f2c44c', x, by - 0.3 * u); }
  else if (o.hat === 'cap') { b.V([['e', x, by - 0.1 * u, 0.52 * u, 0.28 * u]], c); b.V([['c', x - 0.2 * u, by + 0.05 * u, 0.09 * u, x + 0.35 * u, by + 0.05 * u, 0.09 * u]], sh(c, -0.8), { line: false }); }
  else if (o.hat === 'helmet') b.V([['e', x, by - 0.05 * u, 0.55 * u, 0.36 * u], ['c', x - 0.55 * u, by + 0.08 * u, 0.08 * u, x + 0.55 * u, by + 0.08 * u, 0.08 * u]], c, { k: 0 });
}
const rifle = (b, x0, y0, x1, y1, steel) => { b.line('#22121e', x0, y0, x1, y1, 3); const mx = x0 + (x1 - x0) * 0.45, my = y0 + (y1 - y0) * 0.45; b.line('#8a5230', x0, y0, mx, my, 1); b.line('#8a94a8', mx, my, x1, y1, 1); if (steel) { const d = Math.hypot(x1 - x0, y1 - y0), a = (x1 - x0) / d, c = (y1 - y0) / d; b.line('#e8f0f8', x1, y1, x1 + a * 5, y1 + c * 5, 1); } };

// ---------- a horse at full gallop, facing right (d = 1) or left ----------
// The legs bend the way a horse's legs do: knees forward, hocks backward.
function horse(b, x, y, s, d, hide, o = {}) {
  const C = (x1, y1, r1, x2, y2, r2) => ['c', x + d * x1 * s, y + y1 * s, r1 * s, x + d * x2 * s, y + y2 * s, r2 * s], El = (cx, cy, rx, ry, a = 0) => ['e', x + d * cx * s, y + cy * s, rx * s, ry * s, a * d], dark = sh(hide, -1), mane = o.mane || '#2c1820', hoof = '#2a1a22';
  const leg = (p, col, r) => { b.V([C(p[0][0], p[0][1], r, p[1][0], p[1][1], r * 0.52), C(p[1][0], p[1][1], r * 0.5, p[2][0], p[2][1], r * 0.34), C(p[2][0], p[2][1], r * 0.36, p[3][0], p[3][1], r * 0.36)], col, { k: 0.5 }); b.V([C(p[3][0], p[3][1], r * 0.44, p[3][0] + (p[3][0] - p[2][0]) * 0.35, p[3][1] + (p[3][1] - p[2][1]) * 0.35, r * 0.5)], hoof, { line: false }); };
  // far legs
  leg([[10, 4], [18, 8], [24.5, 12], [27, 14.5]], dark, 3.2); leg([[-11, 4], [-16, 12], [-23, 15], [-25.5, 18]], dark, 4);
  // tail
  b.V([C(-17, -4, 2, -24, -6, 2.6), C(-24, -6, 2.6, -31, -2, 2.2), C(-31, -2, 2.2, -36, 3, 0.7)], mane, { k: 2 });
  // body, neck and head in one piece
  b.V([C(-8, -0.5, 6.4, 8, 0, 6.3), El(-11.5, -1.2, 7.2, 7), El(10.5, 0.6, 6.4, 7), C(12, -3, 5.6, 20, -13.5, 3.5), C(20.5, -14.8, 3.5, 24, -12.6, 3), C(24, -12.6, 2.7, 29.5, -8.6, 1.8)], hide, { k: 3 });
  b.V([C(19.2, -17, 0.9, 18.4, -21, 0.3), C(21.4, -17.6, 0.9, 21.4, -21.6, 0.3)], hide, { k: 0 });
  b.V([C(20.5, -18.5, 1.2, 16, -14, 1.8), C(16, -14, 1.8, 10, -7.5, 1.7), C(15, -14, 1.2, 10.5, -13, 0.5), C(12, -10, 1.2, 7, -9, 0.4)], mane, { line: false, k: 1 });
  b.R('#160c14', x + d * 23.4 * s, y - 14.6 * s, Math.max(1, s), Math.max(1, s)); b.R('#160c14', x + d * 29.6 * s, y - 8.8 * s);
  if (o.blaze) b.line(o.blaze, x + d * 24.4 * s, y - 13.8 * s, x + d * 28.4 * s, y - 10.6 * s, 1);
  b.line('#7a2a20', x + d * 28 * s, y - 8.4 * s, x + d * 5 * s, y - 9 * s, 1); b.line('#7a2a20', x + d * 24.2 * s, y - 15 * s, x + d * 25.6 * s, y - 9.6 * s, 1);
  // near legs
  leg([[9.5, 4.5], [17, 10.5], [12.5, 16.5], [9.5, 17]], hide, 3.6); leg([[-10.5, 3.5], [-19.5, 9.5], [-28, 11.5], [-31.5, 13.5]], hide, 4.4);
}
// Somebody in the saddle. s as for the horse.
function rider(b, x, y, s, d, o) {
  const u = 7.2 * s, sx = x - d * 1 * s, seat = y - 6.5 * s;
  b.V([['p', [[sx - 6 * s, seat], [sx + 6 * s, seat], [sx + 5 * s, y + 1.5 * s], [sx - 6 * s, y + 1.5 * s]], s]], o.blanket || '#b03038'); b.R('#f0c050', sx - 6.5 * s, y + 0.5 * s, 12.5 * s, Math.max(1, s));
  b.V([['c', sx, seat, 2.5 * s, sx + d * 6 * s, y - 0.5 * s, 2.2 * s], ['c', sx + d * 6 * s, y - 0.5 * s, 2 * s, sx + d * 4 * s, y + 7 * s, 1.5 * s]], o.pants || '#4a3a5a', { k: 0.6 }); b.V([['c', sx + d * 4 * s, y + 7.5 * s, 1.4 * s, sx + d * 7 * s, y + 8.2 * s, 1.1 * s]], '#3a2018');
  man(b, sx + d * 0.5 * s, seat + 1.5 * u + 0.8 * s, 4 * u, { ...o, legless: true, pants: null });
}

// ---------- plants, smoke, things ----------
function maize(b, x, y, h, sd = 0) {
  b.V([['c', x, y, 1.1, x + 0.5, y - h, 0.6]], '#6a9a3c', { line: false });
  for (let i = 0; i < 5; i++) { const s = (i + sd) % 2 ? 1 : -1, yy = y - h * (0.18 + i * 0.16), l = h * (0.34 - i * 0.03); b.V([['c', x, yy, 1.2, x + s * l * 0.6, yy - l * 0.5, 1.4], ['c', x + s * l * 0.6, yy - l * 0.5, 1.3, x + s * l * 1.1, yy - l * 0.1, 0.3]], i % 2 ? '#4f9048' : '#7cb04a', { k: 1 }); }
  b.V([['e', x + (sd % 2 ? 2 : -2), y - h * 0.55, 1.7, 3.4, sd % 2 ? 0.3 : -0.3]], '#f2c038'); b.R('#fff0a0', x + (sd % 2 ? 1 : -3), y - h * 0.55 - 1); for (let i = -1; i <= 1; i++) b.line('#e0b060', x + 0.5, y - h, x + i * 2, y - h - 4, 1);
}
function agave(b, x, y, s, col = '#4a9088') { for (const [a, l] of [[-1.35, 0.8], [1.35, 0.8], [-1.05, 1], [1.05, 1], [-0.7, 1.08], [0.7, 1.08], [-0.34, 1.12], [0.34, 1.12], [0, 1.1]]) b.V([['c', x + Math.sin(a) * s * 0.12, y - 1, s * 0.13, x + Math.sin(a) * s * l * 0.6, y - Math.cos(a) * s * l * 0.6, s * 0.13], ['c', x + Math.sin(a) * s * l * 0.6, y - Math.cos(a) * s * l * 0.6, s * 0.12, x + Math.sin(a) * s * l, y - Math.cos(a) * s * l, 0.2]], Math.abs(a) > 0.9 ? sh(col, -0.7) : col, { k: 0.6 }); }
function cactus(b, x, y, h, col = '#3f8a58') { b.V([['c', x, y, h * 0.09, x, y - h, h * 0.09], ['c', x, y - h * 0.4, h * 0.06, x + h * 0.26, y - h * 0.44, h * 0.06], ['c', x + h * 0.26, y - h * 0.44, h * 0.065, x + h * 0.27, y - h * 0.76, h * 0.065], ['c', x, y - h * 0.3, h * 0.06, x - h * 0.24, y - h * 0.34, h * 0.06], ['c', x - h * 0.24, y - h * 0.34, h * 0.06, x - h * 0.25, y - h * 0.6, h * 0.06]], col, { k: 1 }); }
const smoke = (b, pts, col) => b.V(pts.map(([x, y, r]) => ['e', x, y, r, r * 0.86]), col, { k: 2.5, r: 5 });
// a hill with rows of crops that run together far away
function hill(b, w, top, bot, a, c, vx, vy, n, edge) { b.each(0, 0, w, bot, (x, y) => { const t = top(x); if (y < t) return null; if (y < t + 1) return edge; const k = Math.floor((x - vx) / Math.max(1, y - vy) * n + 400) % 2, v = noise(x, y, 5); return y < t + 3 ? sh(a, 0.7) : k ? (v > 0.62 ? sh(a, 0.35) : a) : (v < 0.35 ? sh(c, -0.3) : c); }); }
// sky in bands, like broad strokes of a brush
const bands = (b, w, h, cols, wob = 3) => b.each(0, 0, w, h, (x, y) => cols[clamp(Math.floor((y + (noise(x, y, 11) - 0.5) * wob * 3 + Math.sin(x / 19) * wob) / h * cols.length), 0, cols.length - 1)]);
const rays = (b, w, h, cx, cy, n, col, a, r0 = 0, ph = 0) => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const d = Math.hypot(x - cx, y - cy); if (d > r0 && Math.floor((Math.atan2(y - cy, x - cx) + ph + 7) / 6.2832 * n * 2) % 2) b.mix(x, y, col, a * Math.max(0.25, 1 - d / 150)); } };
const flag = (b, x, y, h, w, s = 1) => { b.line('#3a2420', x, y, x, y - h, 1); b.R('#f2c44c', x - 1, y - h - 2, 3, 2); b.each(0, 0, b.w, b.h, (i, j) => { const k = (i - x) * s; if (k < 1 || k > w) return null; const q = j - (y - h) - Math.round(Math.sin(k / w * 5) * 1.5); return q < 0 || q > w * 0.6 ? null : k < w / 3 ? '#2f8a50' : k < w * 2 / 3 ? '#f6eedc' : '#c83a3c'; }); };

// ---------- the backgrounds of the three parts ----------
const BASE = [
  b => {      // Morelos: a red morning, the great volcano, fields of cane and maize
    bands(b, PW, 90, ['#8e2c34', '#a83a36', '#c24e38', '#d96a3c', '#e88844', '#f2a850', '#f8c468', '#fbd888']);
    rays(b, PW, 92, 40, 50, 15, '#ffe080', 0.42, 20);
    b.V([['e', 40, 50, 24, 24]], '#f6b840', { r: 26, rough: 0.12 }); b.V([['e', 40, 50, 19, 19]], '#fbd468', { r: 20, line: false, rough: 0.1 });
    b.V([['p', [[60, 84], [92, 44], [97, 41], [104, 41], [109, 45], [150, 84]], 1]], '#7a4a78', { r: 20 }); b.V([['p', [[88, 50], [93, 43], [104, 41], [112, 49], [107, 53], [103, 50], [99, 56], [95, 51]]]], '#f4ecf0', { r: 7, line: false });
    smoke(b, [[101, 35, 3], [105, 29, 4], [112, 25, 5]], '#e8a088');
    hill(b, PW, x => 74 + 5 * Math.sin(x / 24 + 1), 150, '#8a9a3c', '#5f7a38', 96, 60, 13, '#3a4428');
    hill(b, PW, x => 88 + 6 * Math.sin(x / 30 - 0.6), 150, '#d0a040', '#a87434', 30, 66, 10, '#5a3428');
    hill(b, PW, x => 108 - 7 * Math.sin(x / 34 - 0.5), 150, '#6fa048', '#457a40', 90, 76, 9, '#24402c');
    hill(b, PW, x => 128 + 4 * Math.sin(x / 20), 150, '#a8583a', '#7c3c34', 60, 104, 8, '#44202a');
    for (let i = 0; i < 7; i++) maize(b, 6 + i * 21, 148 + (i % 2), 20 + (i * 5) % 6, i); agave(b, 24, 150, 13); agave(b, 104, 150, 14, '#5a98a0');
  },
  b => {      // the capital: a cold evening, the palace, stairs with a red carpet
    bands(b, PW, 98, ['#1f1a48', '#2a2258', '#3a2a68', '#523274', '#74386e', '#9a4462', '#bc5a58']);
    for (const [x, y, r] of [[18, 16, 7], [30, 12, 8], [44, 15, 6], [104, 20, 7], [118, 15, 9], [130, 19, 6]]) smoke(b, [[x, y, r * 0.8], [x + r, y + 1, r * 0.7]], '#4a3a78');
    // the palace
    b.R('#8a7490', 8, 38, 120, 62); b.R('#b8a0ac', 8, 38, 120, 2); b.R('#2a1a38', 7, 37, 122, 1); b.V([['p', [[40, 30], [68, 12], [96, 30]], 1]], '#a890a0', { r: 9 }); b.V([['e', 68, 23, 4.5, 4.5]], '#d8b458'); b.R('#c8b0b4', 36, 30, 64, 5); b.R('#6a5474', 36, 35, 64, 2);
    for (let i = 0; i < 6; i++) { const x = i < 3 ? 12 + i * 10 : 98 + (i - 3) * 10; b.V([['c', x + 3, 49, 2.6, x + 3, 57, 2.6]], i % 3 === 1 ? '#f0b850' : '#3a2850', { r: 3 }); b.R('#c8b0b4', x - 1, 61, 9, 2); b.V([['c', x + 3, 71, 2.6, x + 3, 80, 2.6]], i % 2 ? '#f0b850' : '#3a2850', { r: 3 }); }
    b.R('#3a2648', 40, 37, 56, 63); for (const x of [40, 52, 78, 90]) { b.V([['c', x + 3, 41, 3, x + 3, 98, 3.3]], '#cdb8b4', { r: 4 }); b.R('#e8d8c8', x - 1, 37, 9, 3); }
    b.R('#6a5678', 0, 90, PW, 60); b.R('#8a7490', 0, 90, PW, 1); for (let i = 0; i < 9; i++) { const y = 98 + i * 6; b.R(sh('#9c86a0', 0.5 - i * 0.05), 30 - i * 4, y, 76 + i * 8, 2); b.R(sh('#6a5678', -i * 0.05), 30 - i * 4, y + 2, 76 + i * 8, 4); }
    b.each(0, 98, PW, 52, (x, y) => { const h = 9 + (y - 98) * 0.34, d = Math.abs(x - 68); return d > h ? null : d > h - 2 ? '#f0c050' : (y - 98) % 6 < 2 ? '#d84050' : '#a42840'; });
    for (const [x, s] of [[0, 1], [122, -1]]) { b.R('#4a3a5c', x, 98, 14, 52); b.R('#7a6484', s > 0 ? x : x + 12, 98, 2, 52); for (let i = 0; i < 4; i++) b.V([['c', x + 2 + i * 3.6, 88, 0.6, x + 2 + i * 3.6, 100, 0.6]], '#2a2038', { line: false }); }
    for (const x of [14, 122]) { b.line('#2a1a30', x, 118, x, 84, 2); b.V([['e', x, 82, 3.4, 4]], '#ffd870'); }
  },
  b => {      // the new law: morning light out of an open book, over green fields
    bands(b, PW, 90, ['#1f5f9a', '#2a76ac', '#3c90b8', '#5caec4', '#88cacc', '#b8e0cc', '#e4f0c4']);
    rays(b, PW, 100, 68, 52, 17, '#fff0a0', 0.55, 0, 0.1);
    hill(b, PW, x => 70 - 6 * Math.sin(x / 21 + 0.4), 150, '#5a9a90', '#3c7c84', 68, 40, 12, '#1f4a58');
    hill(b, PW, x => 84 + 5 * Math.sin(x / 26 + 2), 150, '#7cb84c', '#4c9048', 20, 62, 10, '#24502c');
    b.each(0, 86, PW, 40, (x, y) => { const c = 68 + Math.sin(y / 9) * 9, w = 2 + (y - 86) * 0.16; return Math.abs(x - c) < w ? (Math.abs(x - c + w * 0.4) < 1 ? '#d8f4f0' : '#4aa8cc') : null; });
    hill(b, PW, x => 107 - 5 * Math.sin(x / 25 + 0.2), 150, '#e0b448', '#b8843a', 110, 76, 10, '#6a4428');
    hill(b, PW, x => 126 + 3 * Math.sin(x / 17), 150, '#58a058', '#357848', 68, 100, 9, '#1f4430');
    const g = new Buf(PW, WH), q = b; b = g;
    // the great open book
    b.V([['p', [[30, 44], [68, 50], [106, 44], [106, 70], [68, 76], [30, 70]], 1.5]], '#8a2c34', { r: 5 });
    b.V([['p', [[33, 41], [50, 38], [67, 45], [67, 72], [50, 66], [33, 68]], 1]], '#f8eed4', { r: 7, rough: 0.08 }); b.V([['p', [[69, 45], [86, 38], [103, 41], [103, 68], [86, 66], [69, 72]], 1]], '#fff6dc', { r: 7, rough: 0.08 });
    for (let i = 0; i < 5; i++) { b.line('#a88a68', 37, 47 + i * 4, 62, 50 + i * 4, 1); if (i > 2) b.line('#a88a68', 74, 50 + i * 4, 99, 46 + i * 4, 1); } b.R('#c83a3c', 67, 44, 2, 30);
    [...'1917'].forEach((ch, i) => { const g = FONT[ch]; for (let r = 0; r < 5; r++) for (let c = 0; c < 3; c++) if (+g[r] >> (2 - c) & 1) b.R('#a82c34', 73 + i * 7 + c * 2, 47 - Math.round(i * 0.7) + r * 2, 2, 2); });
    q.copy(g, 0, -10); b = q;
    for (let i = 0; i < 4; i++) { maize(b, 5 + i * 6, 150, 24 - i * 3, i); maize(b, 131 - i * 6, 150, 24 - i * 3, i + 1); }
  },
];

// ---------- the scenes, one for each fact (in the order of the chapter's list) ----------
const FIGS = [
  b => {      // Land and Liberty: Zapata with the banner
    b.line('#4a2c20', 70, 122, 64, 8, 2); b.each(0, 0, 80, 34, (x, y) => { const k = x - 6, q = y - 8 - Math.round(Math.sin(k / 9) * 1.6); return k < 0 || k > 57 || q < 0 || q > 17 ? null : q < 1 || q > 16 || k < 1 ? '#5a1420' : q < 3 || q > 14 ? '#e8b440' : (k + q) % 11 < 1 ? '#a82630' : '#c23238'; });
    const wav = x => Math.round(Math.sin((x - 6) / 9) * 1.6); let x = 11; for (const w of ['TIERRA Y']) for (const ch of w) x = b.text(ch, x, 12 + wav(x), '#fff2d0'); x = 13; for (const ch of 'LIBERTAD') x = b.text(ch, x, 18 + wav(x), '#fff2d0');
    man(b, 40, 127, 78, { skin: '#cf9062', shirt: '#e8dcc4', coat: '#4a3444', sleeve: '#4a3444', open: '#f4ecd8', pants: '#3a2c40', sash: '#c23238', belts: 2, hat: 'sombrero', hatCol: '#e4b45c', mous: '#1e1018', hair: '#1e1018', shoe: '#5a3420', arms: [[-0.42, 0.66, -0.1, 1.28], [0.55, 0.42, 0.98, -0.12]], feet: [-0.36, 0.4], f: 0.6 });
  },
  b => {      // guerrillas of Morelos: peasants in white, in the maize
    for (const [x, y, H, s, r, f] of [[13, 140, 38, 1, '#b04030', 1], [33, 144, 40, 0, '#2f6a8a', 0], [54, 141, 38, 3, '#d89030', -1]]) { rifle(b, x + 8, y - 10, x + 13, y - 42); man(b, x, y, H, { skin: SKINS[s], hat: 'sombrero', hatCol: ['#ecc878', '#dcae60', '#e8c070'][s % 3], bandCol: '#7a3a28', mous: s === 1 ? null : '#22121a', belts: 1, sash: r, serape: s ? r : null, stripe: '#f4e2b0', arms: [[-0.28, 0.6, 0.1, 1], [0.35, 0.6, 0.36, 0.55]], f }); }
    for (const [x, h, i] of [[3, 24, 0], [23, 20, 1], [44, 21, 2], [64, 23, 1]]) maize(b, x, 150, h, i);
  },
  b => {      // cowboys and railroaders of the north: riders on the roof of a train
    smoke(b, [[78, 24, 5], [86, 19, 6], [96, 16, 6.5], [107, 14, 6], [118, 12, 6], [130, 11, 5]], '#f0e0d8');
    b.R('#4a2c28', 62, 66, 74, 2); b.R('#a8b0c0', 62, 65, 74, 1); for (let x = 64; x < 136; x += 5) b.R('#4a2c28', x, 67, 3, 3);
    for (const x of [111, 0]) if (x) { b.V([['p', [[x, 46], [137, 46], [137, 60], [x, 60]], 0.5]], '#a83a38', { r: 5 }); b.R('#e8b040', x, 49, 26, 1); for (let i = 0; i < 4; i++) b.R('#3a1c28', x + 3 + i * 6, 52, 3, 5); }
    for (const [x, o] of [[115, { hat: 'cowboy', hatCol: '#c88848', shirt: '#3f6a9a', f: -1 }], [124, { hat: 'sombrero', hatCol: '#ecc878', shirt: '#efe6d2', f: -1 }], [133, { hat: 'cap', hatCol: '#38507a', shirt: '#6a7a9a', f: -1 }]]) man(b, x, 55, 27, { ...o, skin: SKINS[x % 4], pants: '#4a3a52', arms: [[-0.3, 0.6, 0, 1.1], [0.3, 0.5, 0.4, -0.2]] }); b.V([['p', [[111, 46], [137, 46], [137, 50], [111, 50]]]], '#7c2a30', { r: 3 });
    // the engine
    b.V([['p', [[97, 38], [110, 38], [110, 60], [97, 60]], 0.5]], '#3c4468', { r: 7 }); b.R('#e8b040', 100, 42, 7, 7); b.R('#2a1a30', 95, 36, 17, 2);
    b.V([['c', 74, 52, 6.4, 97, 52, 6.4]], '#46507c', { r: 7 }); for (const x of [80, 88]) b.R('#e0b048', x, 46, 1, 12); b.V([['p', [[75, 46], [79, 46], [81, 36], [73, 36]], 0.5]], '#2c3050'); b.V([['e', 86, 45, 3, 2.6]], '#e0b048'); b.V([['e', 68.5, 52, 2, 5.4]], '#2c3050'); b.V([['e', 69, 42, 2.6, 2.6]], '#ffe480'); b.V([['p', [[70, 58], [72, 66], [60, 66]], 0.4]], '#c23a38');
    for (const [x, r] of [[76, 3.6], [87, 5], [98, 5], [117, 3.4], [130, 3.4]]) { b.V([['e', x, 66 - r, r, r]], '#b03a3a'); b.V([['e', x, 66 - r, r * 0.35, r * 0.35]], '#f0c860', { line: false }); } b.line('#8a90a4', 87, 62, 98, 62, 1);
    man(b, 104, 52, 26, { hat: 'cap', hatCol: '#e0e4f0', shirt: '#5878a8', skin: SKINS[0], f: -1, arms: [[-0.4, 0.4, -0.7, 0.2], [0.2, 0.5, 0.1, 1]] }); b.V([['p', [[98, 49], [110, 49], [110, 59], [98, 59]]]], '#3c4468', { r: 6 });
  },
  b => {      // sweeping land reform: a farming family on open earth
    b.line('#22121e', 77, 146, 75, 111, 3); b.line('#b07a44', 77, 146, 75, 111, 1); b.V([['p', [[70, 144], [77, 142], [78, 148], [69, 149]]]], '#a8b4c8');
    man(b, 86, 148, 36, { skin: SKINS[1], hat: 'sombrero', hatCol: '#e8c070', sash: '#2f6a8a', mous: '#22121a', arms: [[-0.35, 0.45, -0.68, 0.1], [0.05, 0.6, -0.92, 0.85]] });
    man(b, 108, 149, 35, { skin: SKINS[0], skirt: '#2f6a9a', hem: '#f0c050', shirt: '#f4ecd8', scarf: '#8a2c4a', arms: [[-0.12, 0.7, 0.24, 0.95], [0.12, 0.7, -0.24, 0.95]] });
    b.V([['p', [[101, 131], [115, 131], [113, 137], [103, 137]], 0.6]], '#b87838'); for (let i = 0; i < 4; i++) b.V([['e', 102.5 + i * 3.6, 129.5 - (i % 2), 1.7, 2.8, 0.3]], '#f4c840');
    man(b, 125, 149, 24, { skin: SKINS[2], shirt: '#e89a3c', pants: '#f0e6d0', arms: [[-0.3, 0.5, -0.5, 0.2], [0.3, 0.6, 0.2, 1.1]], f: -1 });
  },
  b => {      // the raid across the border: Villa's riders
    b.V([['p', [[128, 82], [132, 82], [133, 108], [127, 108]], 0.4]], '#f0e8d8'); b.R('#b03038', 127, 88, 6, 2); b.V([['e', 130, 109, 5, 2]], '#8a7a5a');
    for (const [x, y, r] of [[66, 105, 3], [72, 107, 2.6], [62, 102, 2]]) b.V([['e', x, y, r, r * 0.8]], '#f0c890');
    horse(b, 95, 91, 0.92, 1, '#c8743c', { mane: '#3a1c1c', blaze: '#fff0dc' });
    rider(b, 95, 91, 1.02, 1, { hat: 'sombrero', hatCol: '#e0b468', shirt: '#b08a50', coat: '#a87c48', sleeve: '#a87c48', belts: 2, mous: '#22121a', f: 1, skin: SKINS[0], pants: '#5a4634', arms: [[-0.6, 0.2, -1, -0.45], [0.35, 0.55, 0.85, 0.75]] });
  },
  b => {      // thirty-four years of iron rule: the old president
    b.V([['p', [[47, 40], [89, 40], [91, 104], [45, 104]], 2]], '#a82c3c', { r: 12 }); b.V([['p', [[51, 45], [85, 45], [86, 84], [50, 84]], 1]], '#7a1f38', { r: 9 }); for (const x of [47, 89]) b.V([['e', x, 39, 3.4, 3.4]], '#f0c050');
    man(b, 68, 114, 74, { skin: '#cf9a72', shirt: '#2c3468', coat: '#2c3468', sleeve: '#2c3468', pants: '#e8dcc8', shoe: '#1c1424', gold: 1, ribbon: '#3f9a58', bald: 1, hair: '#ece8e4', brow: '#d8d4d4', mous: '#f4f0ea', arms: [[-0.4, 0.68, -0.24, 1.32], [0.42, 0.66, 0.5, 1.22]], feet: [-0.3, 0.3] });
    b.R('#f0c050', 54, 82, 2, 2); for (const [x, y] of [[73, 70], [77, 70], [73, 75], [77, 75]]) b.V([['e', x, y, 1.6, 1.6]], x === y ? '#fff' : (x + y) % 2 ? '#f0c050' : '#e8e4f0'); b.line('#22121e', 85, 88, 86, 114, 3); b.line('#8a5a3a', 85, 88, 86, 114, 1); b.V([['e', 85, 87, 2, 2]], '#f0c050');
  },
  b => {      // the rigged election: a heap of papers all from one hand, and a guard
    man(b, 11, 118, 41, { skin: SKINS[1], shirt: '#5a6a8a', pants: '#4a587a', hat: 'kepi', hatCol: '#44527a', sash: '#2a1c28', shoe: '#1c1424', f: 1, arms: [[-0.2, 0.6, 0.1, 1.05], [0.3, 0.55, 0.3, 0.4]] }); rifle(b, 20, 118, 21, 78, 1);
    man(b, 37, 116, 41, { skin: '#d8a47c', shirt: '#f0ead8', coat: '#3a3048', sleeve: '#3a3048', pants: '#3a3048', open: '#f0ead8', tie: '#a82c3c', hair: '#3a2420', mous: '#3a2420', hat: 'top', f: -1, arms: [[-0.35, 0.5, -0.6, 0.62], [0.35, 0.6, 0.3, 1.15]] });
    b.V([['p', [[19, 104], [35, 104], [34, 120], [20, 120]], 0.8]], '#a86c3c', { r: 6 }); b.V([['p', [[17, 101], [37, 101], [37, 104], [17, 104]], 0.6]], '#c88a4c'); b.R('#2a1420', 23, 101, 8, 1); for (const [x, y, a] of [[24, 94, 0], [28, 91, 1], [31, 95, 0], [21, 122, 0], [30, 124, 1], [40, 122, 0]]) { b.R('#2a1c28', x - 1, y - 1, 7, 6); b.R('#fff8e6', x, y, 5, 4); b.R('#c23238', x + 1 + a, y + 1, 2, 1); }
  },
  b => {      // the coup of 1913: soldiers and a cannon on the palace stairs
    for (let i = 0; i < 5; i++) { const x = 53 + i * 18, y = 149 - (i % 2) * 2; rifle(b, x + 7, y - 11, x + 7, y - 35, 1); man(b, x, y, 34, { skin: SKINS[i % 4], shirt: '#5a6a8a', pants: '#4a587a', hat: 'kepi', hatCol: '#44527a', sash: '#2a1c28', shoe: '#1c1424', mous: i % 2 ? '#22121a' : null, f: -1, feet: i % 2 ? [-0.5, 0.4] : [-0.2, 0.3], arms: [[-0.3, 0.6, 0, 1.1], [0.3, 0.65, 0.3, 0.5]] }); }
    // the cannon
const g = new Buf(PW, WH), q = b; b = g;
    b.V([['c', 30, 134, 3, 46, 144, 2]], '#6a4430'); b.V([['c', 33, 130, 4.4, 9, 122, 3]], '#7c8498', { r: 5 }); b.V([['e', 8.4, 121.8, 1.8, 3.4, 0.3]], '#2a2436'); b.V([['e', 28, 138, 9.4, 9.4]], '#8a5434', { r: 4 }); b.V([['e', 28, 138, 6.6, 6.6]], '#3a2438', { line: false, r: 9 }); for (let i = 0; i < 8; i++) b.line('#b87c4a', 28, 138, 28 + Math.cos(i * 0.785) * 6.6, 138 + Math.sin(i * 0.785) * 6.6, 1); b.V([['e', 28, 138, 2.2, 2.2]], '#e0b048');
    q.copy(g, -2, 2);
  },
  b => {      // backed by big landowners: gentlemen and their gold, and the great house
    for (const [x, y, c, f, v, h] of [[127, 110, '#5a3048', -1, '#e8b850', 41], [104, 109, '#2c4a52', -1, '#c23a48', 40], [115, 115, '#3a3048', 0, '#f0e8d8', 43]]) man(b, x, y, h, { skin: x === 127 ? '#c98a5a' : '#dcae86', shirt: v, coat: c, sleeve: c, open: '#f8f0e0', pants: x === 115 ? '#8a7c94' : sh(c, -0.6), tie: '#22121a', hat: 'top', mous: x === 104 ? '#6a3a24' : '#3a2420', hair: '#3a2420', shoe: '#1c1424', f, arms: x === 115 ? [[-0.3, 0.6, 0.1, 1], [0.3, 0.6, -0.1, 1]] : [[-0.3, 0.62, -0.2, 1.2], [0.3, 0.62, 0.2, 1.2]] });
    for (const [x, y, r] of [[93, 111, 4.6], [101, 113, 4]]) { b.V([['e', x, y, r, r * 0.95], ['c', x, y - r, 1.4, x, y - r - 2, 2]], '#c89850', { k: 1.4 }); b.R('#7a3a28', x - 2, y - r - 1, 4, 1); b.V([['e', x, y + 0.5, 1.7, 1.7]], '#ffe070', { line: false }); } for (const [x, y] of [[86, 114]]) b.V([['e', x, y, 2, 1.2]], '#f8cc50');
  },
  b => {      // land reform promised: a plough, two oxen, and a paper that says the field is theirs
    // an ox: a long deep body, a hump at the shoulder, a heavy head held low, short legs
    const ox = (x, y, c) => { const L = (a, e, r, f, g, z) => ['c', x + a, y + e, r, x + f, y + g, z]; for (const q of [-9.5, 6]) { b.V([L(q + 3, 2, 2.4, q + 3, 9, 1.6), L(q + 3, 9, 1.4, q + 3, 14.5, 1.3)], sh(c, -1), { k: 0.6 }); b.R('#22121a', x + q + 1.6, y + 15, 3, 2); }
      b.V([L(-11, -0.6, 5.4, -4, 0.8, 5.8), L(-4, 0.8, 5.8, 7, -0.6, 6), ['e', x + 6, y - 4.6, 4.6, 3.6], L(9, -1.5, 4.6, 15, -2, 3.4)], c, { k: 3 }); b.V([L(16, -3.4, 3.4, 20.6, 2.4, 2.1)], c, { k: 1 }); b.V([L(20.6, 2.6, 1.9, 21.6, 3.6, 1.7)], '#f0c4b0', { line: false });
      b.V([L(15.6, -7, 1, 19.6, -9, 0.9), L(19.6, -9, 0.8, 20.4, -12.4, 0.2)], '#fff2d8', { k: 0.4 }); b.V([L(14, -5, 1.3, 10.8, -4.2, 0.6)], sh(c, -0.6)); b.R('#1c0e16', x + 18, y - 3);
      for (const q of [-10, 5]) { b.V([L(q, 2, 3.2, q - (q < 0 ? 1 : 0), 8, 1.8), L(q - (q < 0 ? 1 : 0), 8, 1.6, q, 14, 1.4)], c, { k: 0.6 }); b.R('#22121a', x + q - 1.5, y + 14.5, 4, 2); } b.V([L(-16, -3, 0.8, -17.4, 5, 0.6), L(-17.4, 5, 1.3, -17.4, 7.5, 0.6)], sh(c, -1), { k: 0 }); };
    ox(45, 91, '#a86a48'); ox(39, 95, '#ecdcc4'); b.V([['c', 49, 86, 1.2, 53, 95, 1.2]], '#7a4a2c'); b.line('#3a2020', 28, 99, 16, 102, 2); b.V([['p', [[14, 100], [20, 100], [21, 111], [16, 112]]]], '#98a4b8');
    man(b, 11, 111, 40, { skin: SKINS[1], hat: 'sombrero', hatCol: '#ecc878', sash: '#c23238', mous: '#22121a', f: 1, arms: [[0.1, 0.65, 0.5, 1.15], [0.4, 0.2, 0.72, -0.35]] });
    b.V([['p', [[19, 73], [31, 71], [32, 82], [20, 84]], 0.3]], '#fff4d4', { rough: 0 }); for (let i = 0; i < 3; i++) b.line('#a07850', 22, 75 + i * 2, 29, 74 + i * 2, 1); b.R('#c83a3c', 27, 80, 2, 2);
  },
  b => {      // limits on foreign ownership: oil and mines under Mexico's own flag
    b.V([['p', [[96, 72], [104, 58], [118, 54], [140, 60], [140, 76], [96, 76]], 1]], '#a86a4a', { r: 9 });
    const T = [118, 22], B1 = [107, 66], B2 = [129, 66]; for (const w of [3, 1]) { const c = w > 1 ? '#22121e' : '#c89a5c'; b.line(c, T[0] - 2, T[1], B1[0], B1[1], w); b.line(c, T[0] + 2, T[1], B2[0], B2[1], w); for (let i = 1; i < 6; i++) { const k = i / 6, a = T[0] - 2 + (B1[0] - T[0] + 2) * k, e = T[0] + 2 + (B2[0] - T[0] - 2) * k, y = T[1] + 44 * k, k2 = (i + 1) / 6, e2 = T[0] + 2 + (B2[0] - T[0] - 2) * k2; b.line(c, a, y, e, y, 1); if (w === 1) b.line('#8a6038', a, y, e2, T[1] + 44 * k2, 1); } } b.V([['p', [[113, 19], [123, 19], [123, 23], [113, 23]]]], '#7a4a30');
    flag(b, 118, 19, 14, 17); b.V([['e', 102, 70, 6, 6]], '#5a3428'); b.V([['e', 102, 71, 4, 5]], '#1c1020', { line: false }); b.V([['p', [[88, 68], [98, 68], [96, 74], [90, 74]], 0.4]], '#7c8498'); for (const x of [91, 95]) b.V([['e', x, 75, 1.4, 1.4]], '#2a2436'); for (const [x, y] of [[90, 67], [93, 66], [96, 67]]) b.V([['e', x, y, 1.8, 1.5]], '#d8a040');
    for (const x of [126, 133]) { b.V([['c', x, 62, 3, x, 71, 3]], '#3f5a84', { r: 3 }); b.R('#e8c050', x - 3, 65, 6, 1); }
  },
  b => {      // the rights of workers: men and women of the workshops under a great wheel
    const g = [106, 82]; b.V([['e', g[0], g[1], 16, 16], ...Array.from({ length: 10 }, (_, i) => ['c', g[0] + Math.cos(i * 0.628) * 13, g[1] + Math.sin(i * 0.628) * 13, 2.6, g[0] + Math.cos(i * 0.628) * 18, g[1] + Math.sin(i * 0.628) * 18, 2])], '#d89038', { k: 0.8, r: 7 }); b.V([['e', g[0], g[1], 8, 8]], '#8a4a34', { r: 9 });
    man(b, 85, 120, 44, { skin: SKINS[0], shirt: '#e0503c', skirt: '#4a3a7a', hem: '#f0c050', hair: '#241420', long: 1, f: 1, arms: [[-0.3, 0.62, -0.1, 1.2], [0.35, 0.3, 0.5, -0.35]] });
    man(b, 124, 120, 44, { skin: SKINS[3], shirt: '#f0e6d0', pants: '#6a4a3a', hat: 'helmet', hatCol: '#e8b840', mous: '#1e1018', f: -1, arms: [[-0.35, 0.3, -0.45, -0.35], [0.3, 0.62, 0.2, 1.2]] });
    b.line('#22121e', 105, 98, 99, 56, 3); b.line('#a87444', 105, 98, 99, 56, 1); b.V([['p', [[92, 53], [105, 51], [106, 58], [93, 60]], 0.6]], '#8a94aa');
    man(b, 105, 122, 50, { skin: SKINS[1], shirt: '#3f6fae', pants: '#35589a', open: '#f0e6d0', hat: 'cap', hatCol: '#35507e', sash: '#22304e', f: 0, arms: [[-0.35, 0.3, -0.02, -0.55], [0.35, 0.55, -0.4, 0.85]] });
  },
  b => {      // limits on church schools: the church on its own side of the wall
    b.V([['p', [[2, 66], [44, 66], [44, 72], [2, 72]]]], '#6a9a58', { r: 4 }); b.V([['p', [[12, 44], [34, 44], [34, 66], [12, 66]], 0.4]], '#f0d8a8', { r: 9 }); b.V([['e', 23, 41, 8, 9]], '#d8784a', { r: 9 }); b.V([['p', [[11, 43], [35, 43], [35, 46], [11, 46]]]], '#fff0d0'); b.R('#22121e', 22, 24, 3, 8); b.R('#f0c050', 23, 24, 1, 8); b.R('#22121e', 20, 26, 7, 3); b.R('#f0c050', 21, 27, 5, 1);
    for (const x of [8, 38]) { b.V([['p', [[x - 4, 34], [x + 4, 34], [x + 4, 66], [x - 4, 66]], 0.4]], '#f8e4bc', { r: 5 }); b.V([['c', x, 40, 1.8, x, 43, 1.8]], '#4a2c40'); b.V([['e', x, 42, 1.4, 1.5]], '#e0a840', { line: false }); b.V([['e', x, 32, 4, 3.6]], '#d8784a'); b.R('#f0c050', x, 26, 1, 3); }
    b.V([['c', 23, 58, 3.4, 23, 66, 3.4]], '#7a3c2c'); b.V([['e', 23, 51, 2.2, 2.2]], '#4a90b8');
    for (let i = 0; i < 9; i++) b.V([['p', [[1 + i * 5, 67], [5 + i * 5, 67], [5 + i * 5, 73], [1 + i * 5, 73]]]], i % 2 ? '#c88858' : '#b87048', { r: 3 });
  },
  b => {      // schools: a teacher, a blackboard under a tree, children in a ring
    b.V([['c', 118, 150, 2.8, 119, 128, 2.2]], '#7a4a34', { k: 1 }); b.V([['e', 112, 125, 7, 5], ['e', 120, 121, 9, 7], ['e', 128, 126, 6, 4.6]], '#4c9a50', { k: 2 }); for (const [x, y] of [[110, 124], [116, 119], [123, 118], [127, 125], [119, 124]]) b.V([['e', x, y, 1.5, 1.4]], '#f08848', { line: false });
    b.line('#6a4028', 66, 146, 69, 118, 2); b.line('#6a4028', 99, 146, 96, 118, 2); b.V([['p', [[65, 109], [100, 109], [100, 130], [65, 130]], 1]], '#a86c3c', { r: 2 }); b.R('#24483e', 67, 111, 32, 18); b.R('#2e5a4c', 67, 111, 32, 2); b.text('A B C', 74, 114, '#fff8e6'); b.text('1+1=2', 74, 122, '#ffe890');
    man(b, 55, 147, 38, { skin: SKINS[0], shirt: '#fff4e4', skirt: '#c23a48', hem: '#f0c050', hair: '#241420', long: 1, f: 1, arms: [[-0.25, 0.65, 0.1, 1], [0.4, 0.4, 0.75, 0]] }); b.line('#22121e', 66, 121, 72, 124, 2); b.line('#e8c890', 66, 120, 72, 123, 1); b.V([['p', [[48, 130], [54, 129], [54, 135], [48, 136]]]], '#3f7ab0');
    for (const [x, s, c, f, o] of [[13, 1, '#e8b040', 1, { long: 1 }], [26, 0, '#4f9ab8', 1, { hat: 'sombrero', hatCol: '#ecc878' }], [39, 2, '#e8e0d0', 1, {}], [75, 3, '#d8604a', -1, { long: 1 }], [90, 1, '#f4ecd8', -1, {}], [105, 0, '#5a8ac8', -1, { long: 1 }]]) { man(b, x, 152, 24, { skin: SKINS[s], shirt: c, pants: '#5a4a6a', hair: '#241420', f, ...o, arms: [[-0.2, 0.6, 0.3, 0.9], [0.2, 0.6, -0.3, 0.9]] }); b.R('#22121e', x - 4, 141, 8, 5); b.R('#fff8e6', x - 3, 142, 6, 3); b.R('#c83a3c', x, 142, 1, 3); }
  },
];

// ---------- the courtyard ----------
const BOUG = ['#d8286c', '#e84888', '#f46aa0', '#c01e78'];
const ICONS = [
  b => hat(b, 8, 13, 7, { hat: 'sombrero', hatCol: '#f0c468' }),
  b => { b.V([['p', [[5, 1], [11, 1], [9.5, 7], [6.5, 7]]]], '#c23a48'); b.V([['e', 8, 10, 4.4, 4.4]], '#f2c44c'); b.V([['e', 8, 10, 1.8, 1.8]], '#c88a28', { line: false }); },      // a general's medal
  b => { b.V([['p', [[1, 4], [7.5, 5.5], [7.5, 13], [1, 11.5]]], ['p', [[8.5, 5.5], [15, 4], [15, 11.5], [8.5, 13]]]], '#fff2d4', { k: 0, r: 5 }); b.R('#c23a48', 8, 5, 1, 9); for (let i = 0; i < 3; i++) { b.R('#a07850', 3, 6 + i * 2, 3); b.R('#a07850', 10, 6 + i * 2, 3); } },
];
function yard() {
  const b = new Buf(480, 270), r = rng(5);
  bands(b, 480, 66, ['#2f8ad0', '#3f9cdc', '#58b0e4', '#7cc6ea', '#a4daee', '#ccecee'], 2);
  for (const [x, y, s] of [[6, 36, 8], [150, 50, 7], [438, 22, 9], [330, 50, 7]]) smoke(b, [[x, y, s * 0.7], [x + s, y - 3, s * 0.8], [x + s * 2, y, s * 0.6]], '#f8fbff');
  // over the roof: a bell tower and a dome on the left, palms on the right
  b.V([['e', 38, 54, 17, 17]], '#4a98b8'); b.V([['e', 38, 37, 2.6, 3]], '#f0c050'); b.V([['p', [[62, 20], [82, 20], [82, 66], [62, 66]]]], '#f0c890', { r: 8 }); b.V([['c', 72, 29, 3.4, 72, 38, 3.4]], '#5a3450'); b.V([['e', 72, 32, 2.6, 3]], '#e0a840', { line: false }); b.R('#fff0d0', 60, 19, 24, 3); b.R('#fff0d0', 60, 43, 24, 2); b.V([['e', 72, 16, 8, 7]], '#3f8ab0'); b.R('#f0c050', 72, 4, 1, 6); b.R('#f0c050', 70, 6, 5, 1);
  for (const [x, y, h] of [[452, 64, 42], [418, 64, 26]]) { b.V([['c', x, y, 2.2, x - 3, y - h, 1.5]], '#a87850'); for (const a of [-2.9, -2.4, -1.9, -1.2, -0.7, -0.2, 0.3, 2.9]) b.V([['c', x - 3, y - h, 1.6, x - 3 + Math.cos(a) * 9, y - h + Math.sin(a) * 7, 1.7], ['c', x - 3 + Math.cos(a) * 9, y - h + Math.sin(a) * 7, 1.6, x - 3 + Math.cos(a) * 17, y - h + Math.sin(a) * 7 + 7, 0.3]], '#3f9058', { k: 1 }); }
  // the two wings, running away from us toward the great wall: the left one in the shade, the right one in the sun
  for (const s of [0, 1]) {
    const X = x => (s ? 479 - x : x), wall = s ? '#f0a860' : '#a05a68', top = x => 40 + x * 0.66, bot = x => 266 - x * 1.0;
    b.each(s ? 450 : 0, 30, 30, 240, (x, y) => { const k = X(x), t = top(k), e = bot(k); if (y < t || y > e) return null; if (y < t + 9 - k * 0.12) return Math.floor(k / 4 + y * 0.12) % 2 ? '#c8583c' : '#a84434'; const n = noise(x, y, 7); return y > e - 16 ? (s ? '#b84a3c' : '#6a2c48') : n > 0.68 ? sh(wall, 0.4) : n < 0.25 ? sh(wall, -0.35) : wall; });
    // one tall arch in each, with a cool passage behind it
    b.each(s ? 450 : 0, 30, 30, 240, (x, y) => { const k = X(x), c = 13, w = 9.5, t = 104 + k * 0.4, e = bot(k); if (y > e || Math.abs(k - c) > w + 2.5) return null; const h = Math.hypot((k - c) / w, Math.min(0, y - t - 18) / 20), h2 = Math.hypot((k - c) / (w + 2.5), Math.min(0, y - t - 18) / 23); return h < 1 ? (y > e - 4 ? '#8a5a58' : k - c < -w + 4 ? '#6a4a78' : y > 200 && k > c + 2 ? '#4a7a6a' : '#3a2858') : h2 < 1 ? (s ? '#fff0cc' : '#d8a898') : null; });
    b.R('#2a1428', s ? 449 : 30, 60, 1, 177);
  }
  // the roof of round tiles, the beam under it, the stone frame of the wall
  b.R('#7a2c30', 22, 48, 436, 16); for (let j = 0; j < 3; j++) for (let x = 22 + (j % 2) * 4; x < 456; x += 8) b.V([['c', x + 4, 47 + j * 5, 3, x + 4, 50 + j * 5, 3.2]], ['#d86a44', '#c8583c', '#e07c50', '#b84c38'][Math.floor(r() * 4)], { r: 3.6 });
  b.R('#3a1a2a', 26, 63, 428, 173); b.R('#e8b878', 30, 64, 420, 172); b.R('#fbdca0', 30, 64, 420, 1); b.R('#b87a58', 30, 77, 420, 2);
  for (const x of [30, 445]) { for (let y = 79; y < 229; y += 13) b.V([['p', [[x, y], [x + 5, y], [x + 5, y + 12], [x, y + 12]], 0.4]], (y / 13 | 0) % 2 ? '#e0b080' : '#ecc494', { r: 4 }); }
  b.R('#8a3c40', 30, 229, 420, 8); b.R('#c86a50', 30, 229, 420, 2); for (let x = 30; x < 450; x += 14) { b.R('#6a2c38', x, 231, 1, 6); b.R(['#3f7ab0', '#f0c050', '#f4ead4'][(x / 14 | 0) % 3], x + 5, 232, 4, 3); }
  // the names of the three parts, on panels of blue glazed tile
  for (let i = 0; i < 3; i++) { const x = WX + i * PW; b.R('#1c1838', x + 1, 63, PW - 2, 16); b.R('#f0c050', x + 2, 64, PW - 4, 14); b.R('#22407e', x + 3, 65, PW - 6, 12); b.R('#2f549a', x + 3, 65, PW - 6, 2); }
  // the floor: warm tiles running toward the wall, with the shadow of the left wing across them
  b.each(0, 236, 480, 34, (x, y) => { const k = x < 30 ? 266 - x : x >= 450 ? 266 - (479 - x) : 236; if (y < k) return null; const d = y - 150, u = Math.floor((x - 240) / d * 5.4 + 100), v = Math.floor(4600 / d), e = Math.abs((x - 240) / d * 5.4 + 100 - u) < 0.04, sun = x + (y - 236) * 1.6 > 128 + Math.sin(x / 9) * 3, c = (u + v) % 2 ? '#e09058' : '#cc7448'; return sun ? (e ? '#a85a40' : noise(x, y, 5) > 0.7 ? sh(c, 0.5) : c) : e ? '#6a3448' : (u + v) % 2 ? '#9a5452' : '#884650'; });
  b.R('#8a4438', 30, 236, 420, 2);
  // pots, buckets, a ladder
  const pot = (x, y, w, h, c) => { b.V([['p', [[x - w * 0.42, y - h], [x + w * 0.42, y - h], [x + w * 0.5, y - h * 0.55], [x + w * 0.3, y], [x - w * 0.3, y], [x - w * 0.5, y - h * 0.55]], 0.8]], c, { r: w * 0.45 }); b.V([['c', x - w * 0.42, y - h, 1.4, x + w * 0.42, y - h, 1.4]], sh(c, 0.5)); };
  agave(b, 34, 246, 17); pot(34, 258, 17, 13, '#c8603c'); cactus(b, 446, 246, 28); pot(446, 258, 16, 13, '#3f7ab0'); b.R('#f0c050', 439, 250, 14, 1);
  for (const [x, y, c] of [[112, 247, '#e0404c'], [124, 250, '#f6b830'], [360, 250, '#3f86d8'], [372, 247, '#46b060']]) { b.V([['p', [[x - 4, y - 8], [x + 4, y - 8], [x + 3, y], [x - 3, y]], 0.3]], '#98a4b8', { r: 4 }); b.V([['e', x, y - 8, 4.2, 1.5]], c); b.R(c, x + 2, y - 6, 1, 4); }
  return b;
}
function bougainvillea(seed) {
  const b = new Buf(96, 84), r = rng(seed); b.V([['c', 4, 4, 2.4, 30, 10, 1.8], ['c', 30, 10, 1.8, 50, 8, 1.2], ['c', 14, 10, 2, 16, 48, 1.2]], '#6a4038', { k: 1 });
  const spots = []; for (let i = 0; i < 46; i++) { const a = r(), k = r(); spots.push(a < 0.5 ? [k * 58, 3 + r() * 15 * (1 - k * 0.5)] : [r() * 22 * (1 - k * 0.4), 14 + k * 58]); }
  for (const [x, y] of spots) b.V([['e', x + 2, y + 3, 5, 3.6]], ['#2f7a48', '#3f9058', '#256040'][Math.floor(r() * 3)]);
  spots.sort((p, q) => p[1] - q[1]); for (const [x, y] of spots) if (r() < 0.86) { const c = BOUG[Math.floor(r() * 4)]; b.V([['e', x, y, 3, 2.6], ['e', x + 3.4, y + 1.6, 2.6, 2.4], ['e', x + 0.6, y + 3.6, 2.6, 2.2]], c, { k: 0.6, line: r() < 0.6 }); b.R('#fff4d0', x + 1, y + 1); }
  return b;
}

// ---------- the wall itself: plaster, and the wet color under it ----------
function plaster() {
  const b = new Buf(WW, WH), r = rng(9); b.each(0, 0, WW, WH, (x, y) => { const v = noise(x, y * 1.6, 17) * 0.6 + noise(x + y * 0.7, y, 5) * 0.4; return v > 0.68 ? '#cfc8c6' : v > 0.5 ? '#c2babb' : v > 0.33 ? '#b6aeb2' : '#aaa2a9'; });
  for (let i = 0; i < 60; i++) { const x = r() * WW, y = r() * WH, a = -0.5 + r() * 0.5, l = 8 + r() * 22; for (let k = 0; k < l; k++) b.mix(x + Math.cos(a) * k, y + Math.sin(a) * k + k * k * 0.012, i % 3 ? '#e4dedb' : '#968e98', 0.45); }
  for (let i = 0; i < 9; i++) { let x = r() * WW, y = r() * WH; for (let k = 0; k < 26; k++) { b.mix(x, y, '#6a6070', 0.7); x += r() * 2.4 - 1.2; y += 1; } }
  for (let x = PW; x < WW; x += PW) for (let y = 0; y < WH; y++) if (y % 6 < 4) b.mix(x, y, '#7c3a34', 0.55);      // a painter's chalk line between the parts
  return b;
}
function wet(all) {
  const b = new Buf(WW, WH), S = 11, sat = c => { let R = c & 255, G = c >> 8 & 255, B = c >> 16 & 255; const m = (R + G + B) / 3, f = v => clamp(Math.round((m + (v - m) * 1.55) * 1.06 + 8), 0, 255); return (255 << 24 | f(B) << 16 | f(G) << 8 | f(R)) >>> 0; };
  const cols = Math.ceil(WW / S) + 1, rows = Math.ceil(WH / S) + 1, P = []; for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const x = (i + hash(i, j) * 0.9) * S, y = (j + hash(j + 50, i) * 0.9) * S; let R = 0, G = 0, B = 0, n = 0; for (let k = -4; k <= 4; k += 2) for (let l = -4; l <= 4; l += 2) { const c = all.d[clamp(Math.round(y + l), 0, WH - 1) * WW + clamp(Math.round(x + k), 0, WW - 1)]; R += c & 255; G += c >> 8 & 255; B += c >> 16 & 255; n++; } const c = sat((255 << 24 | (B / n) << 16 | (G / n) << 8 | (R / n)) >>> 0); P.push([x, y, c, pack(mixc('#' + [c & 255, c >> 8 & 255, c >> 16 & 255].map(v => v.toString(16).padStart(2, '0')).join(''), '#ffffff', 0.16))]); }
  for (let y = 0; y < WH; y++) for (let x = 0; x < WW; x++) { let m = 1e9, m2 = 1e9, q = null; const i0 = Math.floor(x / S), j0 = Math.floor(y / S); for (let j = Math.max(0, j0 - 1); j <= Math.min(rows - 1, j0 + 1); j++) for (let i = Math.max(0, i0 - 1); i <= Math.min(cols - 1, i0 + 1); i++) { const p = P[j * cols + i], d = (x - p[0]) ** 2 + (y - p[1]) ** 2; if (d < m) { m2 = m; m = d; q = p; } else if (d < m2) m2 = d; } b.d[y * WW + x] = Math.sqrt(m2) - Math.sqrt(m) < 1.6 && y < q[1] ? q[3] : q[2]; }
  return b;
}

// ---------- into textures ----------
function put(S, key, b) { if (S.textures.exists(key)) return key; const t = S.textures.createCanvas(key, b.w, b.h); t.getContext().putImageData(new ImageData(new Uint8ClampedArray(b.d.buffer), b.w, b.h), 0, 0); t.refresh(); return key; }
const see = (b, f) => { for (let i = 0; i < b.d.length; i++) { const a = f(i % b.w, (i / b.w) | 0); if (a) b.d[i] = (Math.round(a[1] * 255) << 24 | (pack(a[0]) & 0xffffff)) >>> 0; } return b; };      // see-through pictures: f -> [color, how solid]
const once = (S, key, make) => (S.textures.exists(key) ? key : put(S, key, make()));

export const BIN = [0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 2];                 // the part each scene belongs to
export const ORDER = [2, 0, 4, 3, 1, 5, 8, 6, 7, 10, 12, 9, 11, 13];          // from the back of the picture to the front
export const FIGAT = [];                                                     // where each scene sits: { x, y, w, h } on the whole wall
const COMP = { b: null };                                                      // the finished mural, kept until the wet color is made from it
export function partTex(S, i) { if (!S.textures.exists('mm_part' + i)) { const b = new Buf(PW, WH); BASE[i](b); (COMP.b = COMP.b || new Buf(WW, WH)).copy(b, i * PW, 0); put(S, 'mm_part' + i, b); for (const k of ORDER) if (BIN[k] === i) figTex(S, k); } return 'mm_part' + i; }
function figTex(S, i) {
  const b = new Buf(PW, WH); FIGS[i](b); COMP.b.copy(b, BIN[i] * PW, 0);
  let x0 = PW, y0 = WH, x1 = 0, y1 = 0; for (let y = 0; y < WH; y++) for (let x = 0; x < PW; x++) if (b.d[y * PW + x]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  const c = new Buf(x1 - x0 + 1, y1 - y0 + 1); for (let y = 0; y < c.h; y++) c.d.set(b.d.subarray((y + y0) * PW + x0, (y + y0) * PW + x0 + c.w), y * c.w); FIGAT[i] = { x: x0 + BIN[i] * PW, y: y0, w: c.w, h: c.h }; put(S, 'mm_fig' + i, c);
}
export const yardTex = S => once(S, 'mm_yard', yard);
export function wallTex(S) { for (let i = 0; i < 3; i++) partTex(S, i); once(S, 'mm_wet', () => wet(COMP.b)); once(S, 'mm_plaster', plaster); COMP.b = null; }
export function smallTex(S) {
  if (S.textures.exists('mm_note')) return;
  [0, 1].forEach(i => put(S, 'mm_boug' + i, bougainvillea(3 + i * 4))); ICONS.forEach((f, i) => { const b = new Buf(16, 16); f(b); put(S, 'mm_icon' + i, b); });
  // sun and shadow on the wall: the edge of the roof, and leaves
  put(S, 'mm_shade', see(new Buf(WW, WH), (x, y) => (y < 7 + Math.abs((x % 8) - 4) * 0.5 ? ['#2a1450', 0.36] : noise(x, y, 6) > 0.52 + x / 130 + Math.max(0, y - 20) / 110 ? ['#2a1450', 0.2] : null)));
  for (let i = 0; i < 3; i++) { put(S, 'mm_hole' + i, see(new Buf(14, 14), (x, y) => (Math.hypot(x - 6.5, y - 6.5) < 6.1 + hash(x + i * 31, y) * 1.2 ? ['#ffffff', 1] : null))); put(S, 'mm_fine' + i, see(new Buf(10, 10), (x, y) => (Math.hypot(x - 4.5, y - 4.5) < 4.5 + hash(x + i * 17, y) * 1.1 ? ['#ffffff', 1] : null))); }
  // splashes: a thick middle, arms flung out, drops, and runs of paint below. Painted gray, tinted in the game.
  for (let i = 0; i < 3; i++) { const b = new Buf(92, 96), r = rng(20 + i), L = [['e', 46, 42, 21, 19]]; for (let k = 0; k < 9; k++) { const a = k * 0.698 + r() * 0.5, l = 13 + r() * 9; L.push(['e', 46 + Math.cos(a) * l, 42 + Math.sin(a) * l * 0.85, 7 + r() * 6, 6 + r() * 5]); } for (let k = 0; k < 7; k++) { const a = k * 0.898 + r() * 0.7, l = 31 + r() * 8, x = 46 + Math.cos(a) * l, y = 42 + Math.sin(a) * l * 0.86; L.push(['c', 46 + Math.cos(a) * 22, 42 + Math.sin(a) * 19, 3.4, x, y, 1.3], ['e', x, y, 2.4 + r() * 2.2, 2.2 + r() * 2]); } for (let k = 0; k < 4; k++) { const x = 30 + k * 11 + r() * 5; L.push(['c', x, 52, 2.6, x, 70 + r() * 20, 2]); } b.V(L, '#dcdcdc', { k: 3, line: false, r: 7, rough: 0.05 }); for (let k = 0; k < 9; k++) { const a = r() * 6.28, l = 36 + r() * 8; b.V([['e', 46 + Math.cos(a) * l, 42 + Math.sin(a) * l * 0.85, 1.2 + r() * 1.6, 1.2 + r() * 1.6]], '#dcdcdc', { line: false }); } put(S, 'mm_splat' + i, b); }
  const blob = new Buf(14, 14); blob.V([['e', 6, 8, 4.4, 4], ['e', 9, 5, 2.6, 2.4]], '#dcdcdc', { line: false, k: 1.5 }); put(S, 'mm_blob', blob);
  put(S, 'mm_aim', see(new Buf(41, 41), (x, y) => { const d = Math.hypot(x - 20, y - 20), a = Math.floor((Math.atan2(y - 20, x - 20) + 4) * 3.82); return d > 17 && d < 19.2 && a % 2 ? ['#ffffff', 1] : d > 16 && d < 20.3 && a % 2 ? ['#22122c', 0.7] : null; }));
  put(S, 'mm_hot', see(new Buf(PW, 168), (x, y) => { const d = Math.min(x, y, PW - 1 - x, 167 - y); return d < 2 ? ['#fff2a0', 1] : d < 11 ? ['#ffd850', 0.62 * (1 - (d - 1) / 10) ** 1.6] : null; }));
  const note = new Buf(464, 18); note.V([['p', [[1.5, 1.5], [462.5, 1.5], [462.5, 16.5], [1.5, 16.5]], 0.4]], '#fbeccb', { r: 2.5, rough: 0.05 }); put(S, 'mm_note', note);
  TEAM.forEach((c, i) => {
    const b = new Buf(30, 11); b.V([['c', 1.5, 5.5, 0.9, 16, 5.5, 1.1]], '#c88a50'); b.R('#e8eef8', 15, 3, 4, 6); b.R('#8a94a8', 15, 7, 4, 2); b.V([['p', [[19, 2.5], [25, 1.5], [28.5, 5.5], [25, 9.5], [19, 8.5]], 0.6]], c); b.line(sh(c, 1.4), 20, 4, 25, 3, 1); put(S, 'mm_brush' + i, b);
    const s = new Buf(40, 24); s.V([['p', [[4, 6], [36, 6], [36, 9], [4, 9]], 0.5]], '#b87a48', { r: 2.5 }); for (const x of [6, 34]) s.V([['e', x, 6.5, 2, 2.4]], '#ecd8a8'); s.line('#5a3a34', 30, 9, 30, 13, 1); s.V([['p', [[25, 13], [35, 13], [34, 21], [26, 21]], 0.5]], '#a8b4c8', { r: 5 }); s.V([['e', 30, 13, 5, 1.6]], c); s.R(c, 27, 14, 2, 4); s.R(c, 32, 14, 1, 6); put(S, 'mm_seat' + i, s);
  });
  // the people of the town, looking up at the wall: standing, and with their arms up
  [[{ shirt: '#efe6d2', pants: '#e6dcc6', hat: 'sombrero' }, 37], [{ shirt: '#e8a03c', skirt: '#a83060', hem: '#f0c050', long: 1 }, 35], [{ shirt: '#4f8ab8', pants: '#5a4468' }, 27], [{ shirt: '#5a9a68', skirt: '#4a3a7a', scarf: '#d86a4a', hem: '#f0c050' }, 35]].forEach(([o, H], i) => [0, 1].forEach(k => { const b = new Buf(44, 50); man(b, 22, 48, H, { hair: '#2a1a20', ...o, back: 1, skin: SKINS[i], ...(k ? { arms: [[-0.5, 0.1, -0.6, -0.75], [0.5, 0.1, 0.6, -0.75]] } : {}) }); put(S, `mm_folk${i}_${k}`, b); }));
}
// A small picture for a story page: a piece of the finished mural in a frame.
export function pageTex(S, i) {
  const key = 'mm_page' + i; if (S.textures.exists(key)) return key;
  const t = S.textures.createCanvas(key, 120, 96), c = t.getContext(), src = [1, 0, 2, 0][i], [ox, oy] = [[-10, -26], [-1, -30], [-8, -28], [-1, -8]][i];
  for (let k = 0; k < 3; k++) partTex(S, k); c.fillStyle = '#4a2438'; c.fillRect(0, 0, 120, 96); c.save(); c.beginPath(); c.rect(3, 3, 114, 90); c.clip();
  if (i < 3) { c.drawImage(S.textures.get('mm_part' + src).getSourceImage(), ox, oy); for (const k of ORDER) if (BIN[k] === src) c.drawImage(S.textures.get('mm_fig' + k).getSourceImage(), ox + FIGAT[k].x - src * PW, oy + FIGAT[k].y); }
  else { wallTex(S); smallTex(S); c.drawImage(S.textures.get('mm_part2').getSourceImage(), -10, -14); for (const k of ORDER) if (BIN[k] === 2) c.drawImage(S.textures.get('mm_fig' + k).getSourceImage(), -10 + FIGAT[k].x - 2 * PW, -14 + FIGAT[k].y); c.beginPath(); c.moveTo(70, 0); c.lineTo(54, 30); c.lineTo(66, 52); c.lineTo(48, 96); c.lineTo(120, 96); c.lineTo(120, 0); c.clip(); c.drawImage(S.textures.get('mm_plaster').getSourceImage(), 0, 0); c.drawImage(S.textures.get('mm_brush0').getSourceImage(), 78, 44); }
  c.restore(); c.strokeStyle = '#f0c050'; c.strokeRect(2.5, 2.5, 115, 91); t.refresh(); return key;
}
// The first picture, behind the lobby (still gray), and the last one, behind the results.
export function skyTex(S, done) {
  const key = done ? 'mm_done' : 'mm_sky'; if (S.textures.exists(key)) return key;
  const pic = k => S.textures.get(k).getSourceImage(); once(S, 'mm_plaster', plaster); yardTex(S); const t = S.textures.createCanvas(key, 480, 270), c = t.getContext(); c.drawImage(pic('mm_yard'), 0, 0);
  if (!done) c.drawImage(pic('mm_plaster'), WX, WY); else { for (let i = 0; i < 3; i++) c.drawImage(pic('mm_part' + i), WX + i * PW, WY); for (const i of ORDER) c.drawImage(pic('mm_fig' + i), WX + FIGAT[i].x, WY + FIGAT[i].y); }
  t.refresh(); return key;
}

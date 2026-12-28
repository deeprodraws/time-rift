// Ground for painted worlds: paving, streets, earth, grass, water and fields.
//
//   land(S, key, { at, tall, dim, then })
//     at(x, y, n, r, m)   the colour [r, g, b, a?] at a point, or null to keep the tiles below.
//                         n: fine mottling, r: random speck, m: broad patches, all 0 to 1
//     tall                what throws a shadow to the lower right: [left, right, foot, height]
//     dim(x, y)           extra shade, 0 to 1
//     then(tools)         details on top: R(col, x, y, w, h), A(col, alpha, ...), E(col, cx, cy, rx, ry, alpha)
//
// slab, cobble, weave and the rest each make one kind of surface from a palette (dark to light).

import { rgb, hash, noise, step, paintLand } from './land.js';
import { relief } from './height.js';

const N = 384, INK = [26, 12, 42];
let fine = null, wide = null;
function grainMaps() {
  if (fine) return;
  fine = new Float32Array(N * N); wide = new Float32Array(N * N);
  // whole cells fit the square, and its edges blend, so it repeats without a seam
  const at = (x, y, s, k) => { const u = x / s, v = y / s, c = N / s, i = u | 0, j = v | 0, f = u - i, g = v - j, a = f * f * (3 - 2 * f), b = g * g * (3 - 2 * g), i1 = (i + 1) % c, j1 = (j + 1) % c; const p = hash(i, j, k), q = hash(i1, j, k), r = hash(i, j1, k), t = hash(i1, j1, k); return p + (q - p) * a + (r - p) * b + (p - q - r + t) * a * b; };
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { fine[y * N + x] = at(x, y, 32, 1) * 0.42 + at(x, y, 12, 2) * 0.36 + at(x, y, 4, 3) * 0.22; wide[y * N + x] = at(x, y, 96, 4) * 0.65 + at(x, y, 24, 5) * 0.35; }
}
export const fineAt = (x, y) => { grainMaps(); return fine[(((y | 0) % N + N) % N) * N + ((x | 0) % N + N) % N]; };
export const wideAt = (x, y) => { grainMaps(); return wide[(((y | 0) % N + N) % N) * N + ((x | 0) % N + N) % N]; };

export const pal = (...c) => c.map(rgb);
export const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
export const inBox = (x, y, b) => x >= b[0] && x < b[2] && y >= b[1] && y < b[3];

export function land(S, key, o) {
  if (S.textures.exists(key)) return key;
  grainMaps();
  const W = S.map.width, H = S.map.height, at = o.rise ? relief(o.rise, W, H, o.at) : o.at;
  // most ground is far from any shadow: note once per tile which casters reach it
  const cols = Math.ceil(W / 16), near = Array.from({ length: cols * Math.ceil(H / 16) }, (_, i) => { const x = (i % cols) * 16, y = Math.floor(i / cols) * 16; return (o.tall || []).filter(([a, b, foot, h]) => y <= foot + 5 + h * 0.13 && y + 15 >= foot - h * 0.5 && x + 15 >= a && x <= b + h * 0.5); });
  return paintLand(S, key, W, H, (x, y) => {
    const i = (y % N) * N + x % N, c = at(x, y, fine[i], hash(x, y, 7), wide[i]);
    if (!c) return null;
    let d = o.dim ? o.dim(x, y) : 0;
    for (const [a, b, foot, h] of near[(y >> 4) * cols + (x >> 4)]) {
      if (y > foot + 5 + h * 0.13 || y < foot - h * 0.5 || x < a || x > b + h * 0.5) continue;
      const k = x - b;
      if (k >= 0 && y < foot + 5 + k * 0.25 && y > foot - h * 0.5 + k * 0.9) d = Math.max(d, 0.36 - k / h * 0.2);
      if (x >= a + 5 && k < 8 && y >= foot - 2 && y < foot + 7) d = Math.max(d, 0.32 * (1 - (y - foot) / 9));
    }
    if (!d) return c;
    const m = mix(c, INK, d); if (c.length > 3) m.push(c[3]); return m;
  }, c => {
    if (!o.then) return;
    const R = (col, x, y, w = 1, h = 1) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
    const A = (col, a, x, y, w, h) => { c.globalAlpha = a; R(col, x, y, w, h); c.globalAlpha = 1; };
    const E = (col, cx, cy, rx, ry, a = 1) => { c.globalAlpha = a; c.fillStyle = col; for (let j = -Math.ceil(ry); j <= ry; j++) { const w = rx * Math.sqrt(Math.max(0, 1 - (j / ry) ** 2)); if (w > 0.4) c.fillRect(Math.round(cx - w), Math.round(cy + j), Math.round(w * 2), 1); } c.globalAlpha = 1; };
    o.then({ R, A, E, c, W, H });
  });
}

// ---- surfaces. Each returns (x, y, n, r, m) => colour

const LIT = [255, 250, 230];
// big cut stones, each with its own tone
export const slab = (p, w, h, joint, o = {}) => (x, y, n, r) => {
  const row = Math.floor(y / h), u = x + Math.floor(hash(row, 1, 5) * w), col = Math.floor(u / w), t = hash(col, row, 16), ly = ((y % h) + h) % h, lx = ((u % w) + w) % w;
  if (!ly || !lx) return t > 0.86 && o.moss ? o.moss : joint;
  let c = step(p, 0.08 + t * 0.55 + n * 0.36, x, y);
  if (ly === 1 || lx === 1) c = mix(c, LIT, 0.2);
  if (o.worn && r > 0.994) c = joint;
  return c;
};
// small round street stones
export const cobble = (p, joint, o = {}) => (x, y, n, r, m) => {
  const row = Math.floor(y / 5), u = x + (row % 2) * 3 + (hash(row, 2, 3) * 3 | 0), col = Math.floor(u / 7), lx = u - col * 7, ly = y - row * 5, t = hash(col, row, 11);
  if (ly === 0 || lx === 0 || ((lx === 1 || lx === 6) && (ly === 1 || ly === 4))) return o.moss && m + t * 0.3 > 0.8 ? o.moss : joint;
  return step(p, 0.05 + t * 0.4 + m * 0.35 + (ly < 2 ? 0.2 : ly > 3 ? -0.12 : 0) + (n - 0.5) * 0.3, x, y);
};
// red brick laid in a basket weave
export const weave = (p, joint) => (x, y, n) => {
  const i = Math.floor(x / 10), j = Math.floor(y / 10), lx = x - i * 10, ly = y - j * 10, up = (i + j) % 2, a = up ? lx : ly, b = up ? ly : lx, k = Math.floor(a / 5), t = hash(i * 2 + (up ? k : 0), j * 2 + (up ? 0 : k), 21);
  if (a % 5 === 0 || b === 0) return joint;
  return step(p, 0.08 + t * 0.5 + n * 0.36 + (a % 5 === 1 ? 0.12 : 0), x, y);
};
export const earth = (p, o = {}) => (x, y, n, r, m) => r > 0.986 ? (o.chip || p[p.length - 1]) : r < 0.01 ? p[0] : step(p, 0.06 + n * 0.62 + m * 0.3, x, y);
// dry packed dirt: rough and matte. Small clods lit from the top left, grit, and a few half-buried stones.
// Big soft patches of light make dirt look polished, so n only nudges the tone and the lightest colour is kept for stones.
// The pattern is worked out once for a square that repeats. Below 9 it is a colour number, from 10 up a tone.
let clods = null;
const clodMap = () => {
  grainMaps(); clods = new Float32Array(N * N); const F = (x, y) => fine[((y % N + N) % N) * N + (x % N + N) % N];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const cx = x >> 4, cy = Math.floor(y / 12), k = hash(cx, cy, 51), r = hash(x, y, 7); let c = -1;
    if (k < 0.3) {
      const w = 2 + (k * 97 % 1) * 2.4, u = x - cx * 16 - 5 - hash(cx, cy, 52) * 6, v = y - cy * 12 - 4 - hash(cx, cy, 53) * 4;
      if ((u / w) ** 2 + (v / (w * 0.7)) ** 2 < 1) c = u + v * 1.4 < -0.6 ? 4 : v > w * 0.3 ? 1 : 3; else if (v > 0 && (u / (w + 0.8)) ** 2 + ((v - 1) / (w * 0.75)) ** 2 < 1) c = 0;
    }
    if (c < 0 && r > 0.985) c = 3; if (c < 0 && (r < 0.03 || F(x * 3 + 60, y * 4 + 17) < 0.24)) c = 1;
    clods[y * N + x] = c >= 0 ? c : 10.5 + (F(x * 2 - 2, y * 3 - 2) - F(x * 2 + 2, y * 3 + 2)) * 1.15 + (r - 0.5) * 0.2;
  }
};
export const dirt = q => { const p = q.length < 5 ? [q[0], q[1], mix(q[1], q[2], 0.5), q[2], q[3]] : q; return (x, y, n) => {
  if (!clods) clodMap(); const t = clods[(((y | 0) % N + N) % N) * N + ((x | 0) % N + N) % N];
  return t < 9 ? p[t] : p[Math.max(1, Math.min(3, Math.floor((t - 10 + (n - 0.5) * 0.22) * 5)))];
}; };
// a cart rut: worn, broken and never quite straight. d is how far across the road, gap how far apart the ruts are
export const rut = (d, x, y, gap = 18) => { const e = Math.abs(((d + (fineAt(x * 0.7, y * 0.2 + 40) - 0.5) * 9) % gap + gap) % gap - gap / 2); return e < 1.5 && fineAt(x * 1.3, y * 1.3 + 90) > 0.42; };
export const grass = (p, o = {}) => (x, y, n, r, m) => {
  const g = hash(x, Math.floor(y / 3), 31), f = hash(x >> 1, y >> 1, 33);
  if (o.flowers && f > (o.rare || 0.985) && m > 0.5) return o.flowers[Math.floor(hash(x >> 1, y >> 1, 35) * o.flowers.length)];
  if (g > 0.96) return p[p.length - (y % 3 ? 1 : 2)];
  if (g < 0.035) return p[1];
  return step(p, 0.02 + n * 0.62 + m * 0.36, x, y);
};
export const furrow = (p, gap = 7, green) => (x, y, n, r) => { const f = y % gap; if (green && f > 1 && f < 5 && hash(Math.floor(x / 5), Math.floor(y / gap), 8) > 0.12 && (x % 5) > 0 && (x % 5) < 4) return step(green, n * 0.6 + (f === 2 ? 0.4 : 0.1), x, y); return step(p, f < 2 ? 0.05 + n * 0.25 : f < 4 ? 0.9 : 0.35 + n * 0.4, x, y); };
export const planks = (p, w = 6, across = true) => (x, y, n) => { const a = across ? y : x, b = across ? x : y, k = Math.floor(a / w), l = a - k * w; if (l === 0) return p[0]; if ((b + Math.floor(hash(k, 3, 4) * 40)) % 44 === 0) return p[0]; return step(p, 0.24 + hash(k, 1, 9) * 0.4 + n * 0.3 + (l === 1 ? 0.18 : 0), x, y); };
// water: broad soft colour, with short bright wave strokes
export const water = (p, o = {}) => (x, y, n, r, m) => {
  const s = fineAt(x * 0.45, y * 2.3 + 90);
  if (s > (o.calm || 0.72)) return p[p.length - 1];
  return step(p.slice(0, -1), m * 0.62 + s * 0.42 - 0.06 + (o.lift ? o.lift(x, y) : 0), x, y);
};
// The map letters with special marks (blocked tiles, shards, tears, the start) replaced by the ground beside them.
export function zones(S, marks = 'X*w@u12xpKoe') {
  const rows = S.rows.map(r => [...r]);
  const g = rows.map((r, y) => r.map((ch, x) => { if (!marks.includes(ch)) return ch; for (let d = 1; d < 14; d++) for (const [i, j] of [[-d, 0], [d, 0], [0, d], [0, -d]]) { const c = (rows[y + j] || [])[x + i]; if (c && !marks.includes(c)) return c; } return '.'; }));
  return (x, y) => (g[y >> 4] || g[g.length - 1])[x >> 4] || '~';
}
// How far each point is from the water's edge: above 0 on land, below 0 on water. wet: the water letters.
export function shoreMap(S, wet = '~') {
  const Q = 4, rows = S.rows, W = S.map.width, H = S.map.height, cw = Math.ceil(W / Q) + 2, ch = Math.ceil(H / Q) + 2, m = new Float32Array(cw * ch);
  const isWet = (i, j) => { const r = rows[Math.max(0, Math.min(rows.length - 1, j))]; return wet.includes(r[Math.max(0, Math.min(r.length - 1, i))]); };
  for (let j = 0; j < ch; j++) for (let i = 0; i < cw; i++) {
    const x = i * Q, y = j * Q, a = x >> 4, b = y >> 4, me = isWet(a, b); let d = 40;
    for (let v = -2; v <= 2; v++) for (let u = -2; u <= 2; u++) { if (isWet(a + u, b + v) === me) continue; const x0 = (a + u) * 16, y0 = (b + v) * 16; d = Math.min(d, Math.hypot(Math.max(x0 - x, 0, x - x0 - 16), Math.max(y0 - y, 0, y - y0 - 16))); }
    m[j * cw + i] = me ? -d : d;
  }
  return (x, y) => { const u = x / Q, v = y / Q, i = u | 0, j = v | 0, f = u - i, g = v - j, k = j * cw + i; return (m[k] * (1 - f) + m[k + 1] * f) * (1 - g) + (m[k + cw] * (1 - f) + m[k + cw + 1] * f) * g; };
}
// Shadow casters for everything tall in the chapter data and in a world's own set.
export function castersOf(S, decor, set = []) {
  const out = [], add = (key, x, foot, k = 1) => { const t = S.textures.exists(key) && S.textures.get(key).getSourceImage(); if (t && t.height >= 36) out.push([x - t.width * 0.42 * k, x + t.width * 0.36 * k, foot, Math.min(90, t.height * 0.72)]); };
  for (const [key, x, y] of decor || []) add(key, x * 16 + 8, y * 16 + 16);
  for (const [key, x, y, ...b] of set) if (typeof b[0] === 'number') add(key, x, y, /palm|bare|tree|willow/.test(key) ? 0.5 : 1);
  return out;
}
// Paint a picture onto the ground, its foot at x, foot. Good for trees nobody walks behind.
export function stamp(t, S, key, x, foot, flip) {
  const i = S.textures.get(key).getSourceImage();
  if (flip) { t.c.save(); t.c.translate(Math.round(x), 0); t.c.scale(-1, 1); t.c.drawImage(i, Math.round(-i.width / 2), Math.round(foot - i.height)); t.c.restore(); }
  else t.c.drawImage(i, Math.round(x - i.width / 2), Math.round(foot - i.height));
}
export { noise, hash, rgb, step };

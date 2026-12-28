// Harbor Crane (chapter 25): everything painted for the great container harbor.
// Slices that slide at different speeds: the sky (four hours of one day), FAR (a hazy city and a
// bridge), MID (the docks across the water), the water, then the pier, the three ships and the
// crane. LIT pictures hold only lamps and windows, and fade in toward evening.
// Light comes from the upper left. All of it is painted once, into plain blocks of pixels.
import { sh, mixc, rgb } from '../../fight/paint.js';

export const WW = 640, SEA = 150;                              // width of the harbor, where the water begins
export const FAR = { f: 0.2, w: 520, h: 96 }, MID = { f: 0.55, w: 580, h: 104 };
export const BW = 60, BH = 31, ROW = 26;                       // a container with its top and side, and how high one stacks
export const SW = 164, SH = 148, DECK = 106;                    // a ship picture, and where its deck is in it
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

const SMALL = { A: '25755', B: '65656', C: '34443', D: '65556', E: '74647', G: '34553', H: '55755', I: '72227', L: '44447', M: '57755', N: '65555', O: '25552', R: '65655', S: '34216', T: '72222', U: '55557', 0: '75557', 8: '75757', '!': '22202', '<': '12421', '>': '42124', '/': '11244' };
const word = (b, s, x, y, c, z = 1) => { for (const ch of s) { const g = SMALL[ch]; if (g) for (let r = 0; r < 5; r++) for (let q = 0; q < 3; q++) if (+g[r] >> (2 - q) & 1) b.R(c, x + q * z, y + r * z, z, z); x += (g ? 4 : 2) * z; } };
const fade = (b, col, a, y0, y1, w) => b.glaze(col, a, 0, y0, w, y1 - y0, (x, y) => (y - y0) / (y1 - y0));

// ---------- the sky at four hours: morning, noon, late afternoon, evening ----------
const SKIES = [
  [[[0, '#5f9ad0'], [0.4, '#a6cbe0'], [0.72, '#f6dcc0'], [1, '#ffd9a8']], ['#fff6e6', '#f8d8c4', '#c9a8b8']],
  [[[0, '#2f86d0'], [0.45, '#74bcec'], [0.85, '#c4e8f4'], [1, '#e2f4ee']], ['#ffffff', '#e4f0fa', '#a9cbe6']],
  [[[0, '#4a72b8'], [0.35, '#a58fb4'], [0.68, '#f6ae78'], [1, '#ffd884']], ['#ffe8b8', '#f8b088', '#b87a94']],
  [[[0, '#231f5c'], [0.35, '#5a3a86'], [0.68, '#c85a80'], [1, '#ffa468']], ['#f89a88', '#b05a90', '#5a3a80']],
];
export const skyTex = (S, i) => tex(S, 'cr_sky' + i, 480, 160, b => {
  const [G, C] = SKIES[i], g = grad(G, 80);
  b.each(0, 0, 479, 159, (x, y) => {
    const q = (X, Y) => noise(X + i * 77, Y * 4.2, 74) * 0.58 + noise(X + 90 + i * 31, Y * 4, 26) * 0.3 + noise(X, Y * 2, 8) * 0.12, v = q(x, y) - (y > 104 ? (y - 104) / 190 : 0), th = 0.59;
    if (v > th) { const up = q(x - 4, y - 4); return v < th + 0.03 ? C[1] : up > v + 0.012 ? C[2] : up < v - 0.02 ? C[0] : C[1]; }
    return g[clamp(Math.floor((y + (hash(x, y) - 0.5) * 1.6) / 2), 0, 79)];
  });
});

// ---------- far away: a city in the haze and a long bridge ----------
const TOWERS = Array.from({ length: 74 }, (_, k) => { const x = hash(k, 5) * 540 - 10, m = Math.exp(-(((x - 150) / 90) ** 2)) + 0.75 * Math.exp(-(((x - 420) / 60) ** 2)); return { x: Math.round(x), w: 7 + Math.floor(hash(k, 7) * 9), h: Math.round(12 + hash(k, 6) * 14 + m * 44 * (0.35 + hash(k, 8) * 0.65)), top: Math.floor(hash(k, 9) * 5), near: k > 34 }; });
const windows = (b, c, t, base, on) => { for (let y = base - t.h + 4; y < base - 3; y += 3) for (let x = t.x + 2; x < t.x + t.w - 2; x += 2) if (hash(x * 3, y) > on) b.R(c, x, y, 1, 1); };
export const farTex = S => tex(S, 'cr_far', FAR.w, FAR.h, (b, w, h) => {
  const hill = (sd, y0, a, c) => b.each(0, 0, w - 1, h, (x, y) => (y > y0 - noise(x, sd, 80) * a - noise(x, sd + 4, 22) * a * 0.3 ? c : 0));
  hill(3, 74, 44, '#a4bcd6'); hill(9, 84, 34, '#8fabcb');
  for (const near of [false, true]) TOWERS.filter(t => t.near === near).forEach((t, k) => {
    const c = near ? ['#6f8fb8', '#7a96b4', '#6a84b0'][k % 3] : ['#8ca8cc', '#96b0cc'][k % 2], y = h - t.h; b.R(c, t.x, y, t.w, t.h); b.R(sh(c, 0.9), t.x, y, 2, t.h); b.R(sh(c, -0.6), t.x + t.w - 3, y, 3, t.h); windows(b, sh(c, -0.7), t, h, 0.4);
    if (t.top === 0) b.R(c, t.x + t.w / 2, y - 9, 1, 9); if (t.top === 1) b.P(c, [[t.x, y], [t.x + t.w / 2, y - 8], [t.x + t.w, y]]); if (t.top === 2) b.R(c, t.x + 2, y - 4, t.w - 4, 4); if (t.top === 3) b.ball(ramp(c), t.x + t.w / 2, y, t.w / 2, 5);
  });
  // the bridge: two tall towers, cables that hang between them, a thin road
  const c = '#c2707a', d = '#9a5a72', T = [238, 346], road = h - 18; b.R(d, 176, road, 240, 3); b.R('#e09a94', 176, road, 240, 1); for (const x of T) { b.R(c, x - 3, road - 46, 3, 62); b.R(c, x + 4, road - 46, 3, 62); b.R('#e8a8a0', x - 3, road - 46, 1, 62); for (const y of [44, 30, 14]) b.R(c, x - 3, road - y, 10, 2); }
  const sag = (x0, y0, x1, y1, dip) => { for (let x = x0; x <= x1; x++) { const t = (x - x0) / (x1 - x0), y = y0 + (y1 - y0) * t + Math.sin(Math.PI * t) * dip; b.R(c, x, y, 1, 2); if (x % 6 === 0 && y < road) b.R('#b8808c', x, y, 1, road - y); } }; sag(T[0] + 2, road - 45, T[1] + 2, road - 45, 38); sag(182, road, T[0], road - 45, 7); sag(T[1] + 4, road - 45, 412, road, 7);
  fade(b, '#cfe0ea', 0.62, 24, h, w);
});
export const farLit = S => tex(S, 'cr_farlit', FAR.w, FAR.h, (b, w, h) => { TOWERS.forEach((t, k) => windows(b, ['#ffd880', '#ffc060', '#fff0b8'][k % 3], t, h, 0.68)); for (let x = 178; x < 414; x += 7) b.R('#ffe8a0', x, h - 20, 1, 1); for (const x of [238, 346]) b.R('#ff7a6a', x + 1, h - 67, 2, 2); });

// ---------- the docks across the water ----------
const BOXC = ['#c8503c', '#3f7fb0', '#e0a03c', '#4f9a6a', '#d8d0c0', '#8a5a9a', '#d8743c', '#3a9aa0'];
const piles = Array.from({ length: 56 }, (_, k) => [Math.round(k * 10.5), 1 + Math.floor(hash(k >> 1, 3) * 4.6)]);
const farCrane = (b, x, base, col) => { const r = ramp(col); for (const q of [0, 20]) { b.R(r[2], x + q, base - 50, 3, 50); b.R(r[4], x + q, base - 50, 1, 50); } b.L(r[2], x + 2, base - 18, x + 21, base - 34, 1); b.R(r[2], x, base - 20, 23, 2); b.R(r[3], x - 34, base - 54, 72, 4); b.R(r[5], x - 34, base - 54, 72, 1); b.L(r[2], x + 11, base - 78, x + 2, base - 52, 2); b.L(r[2], x + 11, base - 78, x + 20, base - 52, 2); b.L(r[1], x + 11, base - 78, x - 32, base - 54, 1); b.L(r[1], x + 11, base - 78, x + 36, base - 54, 1); b.R('#f0e8d8', x + 22, base - 62, 12, 8); b.R('#8a94a8', x + 32, base - 62, 2, 8); };
export const midTex = S => tex(S, 'cr_mid', MID.w, MID.h, (b, w, h) => {
  const base = h - 11;
  // sheds and a harbor light
  for (const [x, W, c] of [[18, 62, '#8a9cb4'], [196, 74, '#b09a90'], [392, 66, '#90a8a4']]) { const H = 22; b.R(c, x, base - H, W, H); b.P(sh(c, 0.8), [[x - 2, base - H], [x + 8, base - H - 8], [x + W - 6, base - H - 8], [x + W + 2, base - H]]); for (let q = 0; q < W - 8; q += 14) { b.R(sh(c, -1.2), x + 4 + q, base - 13, 9, 13); b.R(sh(c, -0.5), x + 4 + q, base - 13, 9, 1); } }
  const Lx = 540; b.P('#f4ece0', [[Lx - 5, base], [Lx - 3, base - 50], [Lx + 4, base - 50], [Lx + 6, base]]); for (const y of [12, 32]) b.P('#d0505a', [[Lx - 4.6, base - y], [Lx - 4, base - y - 9], [Lx + 5, base - y - 9], [Lx + 5.6, base - y]]); b.R('#5a5068', Lx - 5, base - 52, 11, 2); b.R('#ffe9a8', Lx - 2, base - 59, 5, 7); b.P('#d0505a', [[Lx - 4, base - 59], [Lx + 0.5, base - 65], [Lx + 5, base - 59]]);
  [[70, '#4a78a8'], [172, '#c8603c'], [300, '#4a78a8'], [364, '#d09a3c'], [470, '#c8603c']].forEach(([x, c]) => farCrane(b, x, base, c));
  piles.forEach(([x, n], k) => { if (Math.abs(x - 540) < 20) return; for (let q = 0; q < n; q++) { const c = BOXC[Math.floor(hash(k, q + 11) * 8)]; b.R(c, x, base - 5 * (q + 1), 10, 5); b.R(sh(c, 0.9), x, base - 5 * (q + 1), 10, 1); b.R(sh(c, -1), x + 9, base - 5 * (q + 1), 1, 5); } });
  b.R('#b8b0ac', 0, base, w, 3); b.R('#e4dcd0', 0, base, w, 1); b.R('#6f6a80', 0, base + 3, w, 8); for (let x = 4; x < w; x += 15) b.R('#4a4660', x, base + 3, 3, 8);
  fade(b, '#b4c8d8', 0.34, 0, h, w);
});
export const midLit = S => tex(S, 'cr_midlit', MID.w, MID.h, (b, w, h) => { const base = h - 11; for (const x of [18, 196, 392]) for (let q = 0; q < 56; q += 14) b.R('#ffd070', x + 6 + q, base - 11, 5, 5); for (const x of [70, 172, 300, 364, 470]) { b.R('#fff0b0', x + 24, base - 60, 3, 3); for (let q = -30; q < 36; q += 11) b.R('#ffe6a0', x + q, base - 50, 2, 1); b.R('#ff6a5a', x + 10, base - 80, 2, 2); } for (let x = 10; x < w; x += 31) { b.R('#ffe0a0', x, base - 2, 2, 2); b.glaze('#ffd080', 1, x, base, 1, 1); } b.ball(ramp('#fff0b8'), 540.5, base - 56, 4); });

// ---------- the water, near and far ----------
export const waterTex = S => tex(S, 'cr_water', WW, 270 - SEA, (b, w, h) => {
  const g = grad([[0, '#a4cce0'], [0.14, '#6fa8cc'], [0.5, '#3f7fae'], [1, '#235a8a']], 60);
  b.each(0, 0, w - 1, h - 1, (x, y) => { const d = y / h, Y = Math.sqrt(y + 2) * 5.2, n = noise(x * 0.42 + Math.floor(Y) * 17, Y * 3, 5) * (0.55 + d * 0.2) + noise(x * 0.2, Y * 2.4, 5) * (0.45 - d * 0.2); return n > 0.74 ? (n > 0.82 ? '#cfe8ee' : '#7ab4d2') : n < 0.24 ? '#1f5080' : g[clamp(Math.floor(d * 60 + (n - 0.5) * 12), 0, 59)]; });
});
// broken lines of light that drift over the reflections
export const rippleTex = S => tex(S, 'cr_ripple', WW + 60, 46, (b, w) => { for (let y = 0; y < 46; y += 2) for (let x = 0; x < w; x += 3) { const n = noise(x * 0.5, y * 2.3, 6); if (n > 0.66) b.R(n > 0.8 ? '#bfe4f0' : '#4f92bc', x, y, 3 + (y >> 3), 1); } });

// ---------- a container, and the fifteen pictures ----------
// the picture is 46 wide and 20 high
const wheel = (b, x, y, r = 2.6) => { b.E('#2a2434', x, y, r, r); b.R('#c8ccd8', x - 0.5, y - 0.5, 1, 1); };
const phone = (b, x, y, h = 13) => { b.R('#241f34', x, y, 8, h); b.R('#7ae0ff', x + 1, y + 2, 6, h - 5); b.R('#e8fbff', x + 1, y + 2, 3, 2); b.R('#c8ccd8', x + 3, y + h - 2, 2, 1); };
const guy = (b, x, y, skin, hair, cloth) => { b.E(hair, x, y - 0.6, 3.4, 3.4); b.E(skin, x, y + 0.6, 2.7, 2.7); b.R(hair, x - 3, y - 3, 6, 2); b.P(cloth, [[x - 4, 20], [x - 3.4, y + 4], [x + 3.4, y + 4], [x + 4, 20]]); };
const monitor = (b, x, y, w, h, body = '#e0d4bc') => { const r = ramp(body); b.R(r[3], x, y, w, h); b.R(r[5], x, y, w, 1); b.R(r[1], x + w - 1, y, 1, h); b.R('#12302c', x + 2, y + 2, w - 4, h - 5); };
const PICS = {
  'Cheap toys': ['#ffe9b0', b => { const r = ramp('#b8743c'); b.ball(r, 6, 4, 2.6); b.ball(r, 14, 4, 2.6); b.ball(r, 10, 15, 5.4, 5); b.ball(r, 10, 7, 5, 4.6); b.E('#f0cfa0', 10, 9, 2.4, 1.8); b.R('#241828', 8, 6); b.R('#241828', 11, 6); b.R('#241828', 10, 8); b.R('#d8404a', 21, 10, 14, 6); b.P('#d8404a', [[23, 10], [25, 5], [31, 5], [33, 10]]); b.R('#bfeaff', 26, 6, 2, 3); b.R('#bfeaff', 29, 6, 2, 3); wheel(b, 24.5, 16.5); wheel(b, 31.5, 16.5); b.ball(ramp('#3f9ad8'), 41, 14.5, 4.4); b.R('#ffffff', 37, 14, 8, 1); b.R('#5ab860', 37, 3, 6, 6); b.R('#ffffff', 39, 5, 2, 2); }],
  'Cell phone factories': ['#cfe6f4', b => { b.P('#8a6a7c', [[1, 9], [1, 3], [6, 0], [6, 3], [11, 0], [11, 9]]); b.R('#6a5068', 35, 0, 4, 9); b.R('#6a5068', 41, 2, 3, 7); b.R('#5a4a60', 30, 7, 16, 4); phone(b, 5, 3); phone(b, 19, 3); phone(b, 33, 3); b.R('#4a4458', 0, 16, 46, 4); b.R('#8a849a', 0, 16, 46, 1); for (let x = 4; x < 46; x += 7) b.R('#c8c0d0', x, 18, 2, 1); }],
  'The Yellow Dragon': ['#c89a68', b => { for (const [x, h] of [[2, 8], [9, 11], [17, 6], [24, 9], [33, 7], [40, 10]]) { b.R('#5a4658', x, 20 - h, 6, h); b.R('#7a6270', x, 20 - h, 1, h); } for (let k = 0; k <= 66; k++) { const t = k / 66, x = 3 + t * 33, y = 9 + Math.sin(t * 8.4) * 4.6, r = 1.2 + Math.min(1, t * 2.4) * 1.8; b.E(k % 6 < 1 ? '#c87a1c' : '#ffd23c', x, y, r, r); } b.ball(ramp('#ffd23c'), 38, 6.5, 4.6, 3.8); b.R('#ffd23c', 40, 6, 6, 3); b.R('#c87a1c', 41, 9, 4, 1); b.R('#241828', 39, 5, 2, 2); b.L('#fff2b0', 36, 3, 32, 0, 1); b.L('#fff2b0', 39, 3, 37, 0, 1); b.L('#fff2b0', 44, 9, 45, 13, 1); for (const x of [13, 27]) b.L('#ffd23c', x, 12, x - 2, 16, 2); }],
  "World's top coal miner": ['#8a6a52', b => { b.each(0, 0, 45, 19, (x, y) => (noise(x, y, 4) > 0.62 ? '#775a46' : 0)); for (let k = 0; k < 26; k++) b.ball(ramp('#3a3548'), 8 + hash(k, 1) * 21, 9 - hash(k, 2) * Math.sin(hash(k, 1) * Math.PI) * 8, 3.2, 2.7); b.P('#a8b0c0', [[4, 8], [32, 8], [29, 17], [7, 17]]); b.R('#dce2ec', 4, 8, 28, 1); b.R('#6a7284', 12, 9, 1, 7); b.R('#6a7284', 23, 9, 1, 7); wheel(b, 11, 17.4); wheel(b, 25, 17.4); b.L('#e8b878', 37, 18, 42, 4, 2); b.P('#dce2ec', [[33, 5], [39, 1], [46, 4], [45, 6], [39, 4], [34, 7]]); }],
  "Half the world's concrete": ['#bfe0ee', b => { b.R('#a8a4b0', 0, 3, 10, 17); b.R('#d0ccd6', 0, 3, 10, 1); for (let y = 5; y < 19; y += 4) for (let x = 1; x < 9; x += 3) b.R('#5a5a70', x, y, 2, 2); for (const x of [1, 5, 9]) b.R('#8a5a3c', x, 0, 1, 3); b.R('#4a4458', 13, 15, 31, 2); b.R('#f0b030', 36, 7, 8, 8); b.R('#cfeeff', 39, 8, 4, 4); b.R('#fff0b0', 36, 7, 8, 1); b.each(14, 1, 36, 16, (x, y) => { const u = (x + 0.5 - 25) / 10.5, v = (y + 0.5 - 8.5) / (6.4 - Math.max(0, -u) * 2.4); return u * u + v * v < 1 && ((x + y * 0.8) % 7 < 2.4 ? '#e06a3c' : ramp('#d8d8e0')[lit(u, v)]); }); wheel(b, 18, 17); wheel(b, 25, 17); wheel(b, 39, 17); }],
  'Software sold abroad': ['#5a6ab0', b => { monitor(b, 9, 1, 28, 16, '#c8ccdc'); b.R('#12203c', 11, 3, 24, 11); word(b, '</>', 12, 4, '#7af0b0'); for (const [x, y, w, c] of [[25, 4, 8, '#ffd75e'], [25, 6, 5, '#ff9a90'], [12, 10, 9, '#8ad8ff'], [23, 10, 9, '#ffffff'], [12, 12, 5, '#ffd75e'], [19, 12, 11, '#7af0b0']]) b.R(c, x, y, w, 1); b.R('#a8acc0', 20, 17, 6, 2); b.R('#e4e8f4', 15, 18, 16, 2); b.E('#f0f4ff', 41, 6, 4, 4); b.R('#5a6ab0', 41, 5.5, 1, 1); b.E('#f0f4ff', 4, 14, 3.4, 3.4); b.R('#5a6ab0', 4, 13.5); }],
  'Phone help in English': ['#f6cfa0', b => { b.P('#c84a78', [[4, 20], [6, 14], [18, 14], [20, 20]]); b.E('#33203c', 12, 7, 6, 6.4); b.E('#b8764a', 12, 8, 4.4, 5); b.R('#33203c', 8, 2, 8, 3); b.R('#241828', 10, 7); b.R('#241828', 14, 7); b.R('#fff2e0', 11, 10, 3, 1); b.L('#e8ecf8', 6, 7, 8, 1, 1); b.L('#e8ecf8', 8, 1, 16, 1, 1); b.L('#e8ecf8', 16, 1, 18, 7, 1); b.R('#4a5474', 5, 6, 3, 5); b.R('#4a5474', 17, 6, 3, 5); b.L('#4a5474', 18, 11, 15, 12, 1); b.R('#ffffff', 24, 1, 21, 12); b.P('#ffffff', [[24, 9], [21, 13], [29, 12]]); word(b, 'HELLO', 25, 4, '#3a5aa0'); b.R('#3a5aa0', 26, 10, 15, 1); }],
  'English skills': ['#8fc4a0', b => { b.P('#7a4a3c', [[2, 17], [22, 19], [44, 17], [44, 19], [22, 20], [2, 19]]); b.P('#fffaf0', [[3, 3], [13, 2], [22, 4], [22, 18], [13, 16], [3, 17]]); b.P('#f0e6d4', [[43, 3], [33, 2], [23, 4], [23, 18], [33, 16], [43, 17]]); b.R('#a89a90', 22, 4, 1, 14); word(b, 'A', 5, 5, '#d8404a', 2); word(b, 'B', 13, 5, '#3a6ac0', 2); word(b, 'C', 26, 5, '#e08a20', 2); for (const y of [5, 8, 11, 13]) b.R('#8a8098', 34, y, 7, 1); }],
  '80 million middle class': ['#ffdca0', b => { b.R('#d8785a', 28, 9, 16, 11); b.P('#8a4a4c', [[26, 9], [36, 2], [46, 9]]); b.R('#ffe9a8', 30, 11, 4, 4); b.R('#6a3a3c', 37, 12, 5, 8); guy(b, 6, 6, '#b8764a', '#2a1c34', '#3f7fc0'); guy(b, 15, 7, '#c98a5c', '#33203c', '#d84a80'); b.R('#ffc040', 13, 13, 3, 7); guy(b, 23, 11, '#b8764a', '#2a1c34', '#5ab060'); }],
  'Vegetarian burgers': ['#d6ecb0', b => { const r = ramp('#e0983c'); b.each(9, 1, 37, 9, (x, y) => { const u = (x + 0.5 - 23) / 14, v = (y + 0.5 - 9) / 8; return u * u + v * v < 1 && r[lit(u, v)]; }); for (const [x, y] of [[17, 4], [23, 3], [28, 5], [21, 6], [32, 7]]) b.R('#fff4d0', x, y, 2, 1); for (let x = 8; x < 38; x++) b.R('#5cc04c', x, 9 + (x % 4 < 2 ? 0 : 1), 1, 2); b.R('#e8484a', 10, 11, 26, 2); b.R('#4a8a3a', 9, 13, 28, 3); b.R('#6fae4c', 9, 13, 28, 1); for (let x = 11; x < 36; x += 5) b.R('#ffd75e', x, 14, 2, 1); b.R(r[3], 10, 16, 26, 3); b.R(r[2], 11, 18, 24, 1); b.P('#3f9a3c', [[38, 9], [40, 2], [46, 1], [45, 7]]); b.L('#d6f0a8', 38, 9, 44, 3, 1); }],
  'Navy computer research': ['#a8d4ea', b => { b.P('#6f7f9c', [[0, 13], [25, 13], [22, 18], [2, 18]]); b.R('#8f9fba', 6, 9, 12, 4); b.R('#a8b8d0', 9, 5, 6, 4); b.R('#5a6884', 11, 0, 1, 5); b.R('#5a6884', 8, 2, 7, 1); b.R('#5a6884', 18, 10, 6, 1); b.R('#3f7fae', 0, 18, 46, 2); const c = ramp('#d8dce8'); b.R(c[3], 28, 1, 17, 18); b.R(c[5], 28, 1, 17, 1); b.R(c[1], 44, 1, 1, 18); for (const x of [32.5, 40.5]) { b.E('#3a4058', x, 6.5, 3.4, 3.4); b.E('#e8b048', x, 6.5, 1.4, 1.4); } for (let q = 0; q < 6; q++) b.R(['#ff6a5a', '#7af0b0', '#ffd75e'][q % 3], 30 + q * 2.4, 12, 1, 1); b.R('#8a92a8', 30, 14, 13, 3); }],
  'Its own computer model': ['#e8b0a0', b => { monitor(b, 6, 0, 22, 14); word(b, 'OLA!', 9, 4, '#7af0a0'); b.R('#c8b898', 11, 14, 12, 1); b.P('#e0d4bc', [[4, 15], [30, 15], [32, 19], [2, 19]]); for (let y = 16; y < 19; y++) for (let x = 5; x < 29; x += 2) b.R('#8a7a70', x, y, 1, 1); b.R('#d8ccb4', 34, 3, 10, 16); b.R('#fff6e0', 34, 3, 10, 1); b.R('#3a3448', 35, 6, 8, 2); b.R('#3a3448', 35, 10, 8, 2); b.R('#ff6a5a', 36, 15, 2, 2); }],
  'Computer chips from Japan': ['#6fae8c', b => { for (const [x, y, w] of [[0, 4, 12], [0, 14, 9], [30, 2, 6]]) b.R('#a8d8b4', x, y, w, 1); for (let q = 0; q < 6; q++) { b.R('#f0c860', 10 + q * 3, 1, 1, 18); } b.R('#2a2638', 8, 4, 19, 12); b.R('#4a4660', 8, 4, 19, 1); b.R('#6a6688', 11, 7, 13, 1); b.R('#6a6688', 11, 10, 9, 1); b.E('#6a6688', 11, 13, 1, 1); b.R('#fffdf6', 30, 5, 15, 10); b.E('#d8303c', 37.5, 10, 3, 3); b.R('#8a6a4c', 29, 4, 1, 16); }],
  // two long steel beams, seen from the end so the I shape shows, on a chain
  'Steel for the US, 1970s': ['#f4b070', b => { const r = ramp('#8f9cb8'), beam = (x, y, L, K) => { b.P(r[1], [[x + 7, y + 2], [x + L, y - 3], [x + L, y + 4], [x + 7, y + 8]]); b.P(r[5], [[x, y], [x + L - 11, y - 5], [x + L, y - 5], [x + 11, y]]); b.P(r[2], [[x + 11, y], [x + L, y - 5], [x + L, y - 3], [x + 11, y + 2.5]]); b.P(r[4], [[x + 7, y + 8], [x + L - 3, y + 3], [x + L, y + 3], [x + 11, y + 8]]); b.P(r[2], [[x + 11, y + 8], [x + L, y + 3], [x + L, y + 5], [x + 11, y + 10.5]]); b.R(K, x, y, 11, 2); b.R(K, x + 4, y + 2, 3, 6); b.R(K, x, y + 8, 11, 2); }; for (let y = 0; y < 5; y++) b.R(y % 2 ? '#3a3448' : '#6a6484', 28, y - 1, 2, 1); beam(3, 9, 41, '#e8eef8'); b.R('#d8504a', 26, 4, 5, 6); b.R('#ff8a70', 26, 4, 5, 1); }],
  'TVs and fridges by 1990': ['#b8dcc8', b => { b.R('#8a5a3c', 1, 5, 17, 12); b.R('#b8805a', 1, 5, 17, 1); b.R('#4a8ad0', 3, 7, 10, 8); b.R('#5ab84c', 3, 12, 10, 3); b.R('#ffd75e', 9, 8, 2, 2); b.R('#ffd75e', 15, 8, 2, 2); b.R('#ffd75e', 15, 12, 2, 1); b.L('#4a4458', 9, 5, 5, 0, 1); b.L('#4a4458', 9, 5, 13, 0, 1); b.R('#4a4458', 4, 17, 2, 2); b.R('#4a4458', 13, 17, 2, 2); b.R('#f8f8fc', 21, 1, 9, 18); b.R('#c8ccdc', 29, 1, 1, 18); b.R('#9aa2b8', 21, 7, 9, 1); b.R('#6a7088', 22, 4, 1, 2); b.R('#6a7088', 22, 9, 1, 4); b.R('#e8a030', 32, 12, 14, 4); b.P('#e8a030', [[34, 12], [36, 8], [42, 8], [44, 12]]); b.R('#dff4ff', 37, 9, 2, 3); b.R('#dff4ff', 40, 9, 2, 3); wheel(b, 35.5, 16.5, 2.3); wheel(b, 42.5, 16.5, 2.3); }],
};
const NAMES = Object.keys(PICS), PAINT = ['#e0503c', '#2f86c8', '#e8a024', '#2fa07a', '#9a58b8', '#e06a2c', '#3aa0b0', '#d84a7c'];
// again: how often it was already loaded. It comes in another color then, so the piles stay lively
export function boxKey(S, t, again = 0) { const i = NAMES.indexOf(t); return again ? boxTex(S, i, again % 3) : 'cr_box' + i; }
function boxTex(S, i, v = 0) {
  return tex(S, 'cr_box' + i + (v ? '_' + v : ''), BW, BH, b => {
    const c = i < 0 ? '#8a8a9a' : PAINT[(i * 3 + v * 2) % 8], r = ramp(c), [bg, draw] = PICS[NAMES[i]] || ['#cccccc', () => {}]; b.at(1, 5);
    b.P(r[5], [[0, 0], [3, -4], [58, -4], [55, 0]]); b.P(r[1], [[55, 0], [58, -4], [58, 21], [55, 25]]); b.R(r[4], 3, -4, 55, 1);
    b.R(r[3], 0, 0, 55, 25); b.R(r[5], 0, 0, 55, 1); b.R(r[2], 0, 24, 55, 1); for (const x of [1, 3, 51, 53]) { b.R(r[2], x, 2, 1, 21); } b.R(r[4], 0, 1, 1, 23); for (const [x, y] of [[0, 0], [53, 0], [0, 23], [53, 23]]) b.R(r[1], x, y, 2, 2);
    b.R(INKY, 4, 2, 47, 21); const p = new Brush(46, 20); p.R(bg, 0, 0, 46, 20); p.each(0, 13, 45, 19, () => sh(bg, -0.35)); draw(p); b.draw(p, 4, 2); b.at(0, 0).outline();
  });
}

// ---------- flags ----------
const star = (x, y, cx, cy, r, turn = 0) => { const a = Math.atan2(x - cx, cy - y) + turn, d = Math.hypot(x - cx, y - cy), s = TAU / 5, q = Math.abs(((a % s) + s * 1.5) % s - s / 2); return d < r * 0.42 / Math.max(0.42, Math.cos(q) * 0.42 + Math.sin(q) * 1.05); };
const FLAG = [
  (x, y) => { if (star(x, y, 5, 5, 3.7)) return '#ffde3c'; for (const [a, c] of [[10.5, 2], [12.5, 4.2], [12.5, 7.2], [10.5, 9.4]]) if (Math.hypot(x - a, y - c) < 0.95) return '#ffde3c'; return '#de2f2f'; },
  (x, y) => { const d = Math.hypot(x - 15, y - 9.5); if (y > 6.3 && y < 12.7) { if (d < 3 && (d > 2 || d < 0.8 || Math.abs(((Math.atan2(y - 9.5, x - 15) / TAU * 8) + 8) % 1 - 0.5) < 0.2)) return '#1f3f9a'; return '#fdfdf8'; } return y < 9 ? '#ff9a34' : '#1f8f3c'; },
  (x, y) => { const d = Math.hypot(x - 15, y - 9.5); if (d < 4.2) { const e = Math.hypot(x - 12.5, y - 18); return e > 8.7 && e < 10 ? '#ffffff' : '#23419a'; } return Math.abs(x - 15) / 12.6 + Math.abs(y - 9.5) / 7.6 < 1 ? '#ffdc32' : '#1f9a48'; },
];
const flagTex = (S, n, f) => tex(S, `cr_flag${n}_${f}`, 34, 25, b => { b.each(1, 0, 30, 24, (x, y) => { const w = Math.sin((x * 0.24) - f / 4 * TAU) * Math.min(1, x / 12) * 1.8, Y = y - 3 - w, X = x - 1; if (Y < 0 || Y >= 19) return 0; const c = FLAG[n](X + 0.5, Y + 0.5), s = Math.cos(x * 0.24 - f / 4 * TAU) * Math.min(1, x / 12); return s > 0.55 ? sh(c, -0.45) : s < -0.6 ? sh(c, 0.35) : c; }); b.outline(); });

// ---------- the ships: a picture behind the containers and the hull in front ----------
export const HULLS = [{ c: '#c8343c', trim: '#ffcf4a', deck: '#a8826c' }, { c: '#2a7f98', trim: '#ff9f34', deck: '#a88a70' }, { c: '#2f8f4c', trim: '#ffd83c', deck: '#a8906c' }];
const lantern = (b, x, y) => { b.R('#7a2a30', x, y - 5, 1, 2); b.ball(ramp('#ff5a3c'), x + 0.5, y, 3.4, 3); b.R('#ffcf4a', x - 1, y - 4, 3, 1); b.R('#ffcf4a', x - 1, y + 3, 3, 1); b.R('#ffcf4a', x, y + 4, 1, 3); };
const garland = (b, x0, y0, x1, y1, dip) => { const n = Math.round(Math.hypot(x1 - x0, y1 - y0) / 2.4); for (let i = 0; i <= n; i++) { const t = i / n; b.ball(ramp(i % 3 ? '#ffa020' : '#ffdc50'), x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + Math.sin(t * Math.PI) * dip, 1.7, 1.7); } };
const palm = (b, x, y) => { b.R('#c8785a', x - 4, y - 6, 8, 6); b.R('#e89a78', x - 4, y - 6, 8, 1); b.L('#7a5a44', x, y - 6, x + 1, y - 17, 2); for (let q = 0; q < 7; q++) { const a = -0.2 - q * 0.45; for (let t = 0; t < 9; t++) b.R(t < 4 ? '#5ab84c' : '#2f8a3f', x + 1 + Math.cos(a) * t, y - 17 + Math.sin(a) * t * 0.8 + t * t * 0.07, 2, 1); } };
const toucan = (b, x, y) => { b.ball(ramp('#2a2438'), x, y, 4, 5); b.ball(ramp('#2a2438'), x + 1, y - 5, 3.4, 3.2); b.E('#fffaf0', x + 2.4, y - 3.4, 1.8, 2.2); b.R('#241828', x + 2, y - 6); b.P('#ff9a24', [[x + 4, y - 7], [x + 11, y - 6], [x + 12, y - 3], [x + 4, y - 3]]); b.R('#ffd75e', x + 4, y - 7, 6, 1); b.R('#241828', x + 10, y - 4, 2, 2); b.L('#2a2438', x - 2, y + 3, x - 5, y + 8, 2); };
const shipBack = (S, n) => tex(S, 'cr_ship' + n, SW, SH, b => {
  const { c, trim, deck } = HULLS[n], w = ramp('#e8e4ea'), D = DECK;
  // the deck, seen a little from above
  b.P(sh(deck, -0.5), [[2, D + 14], [6, D - 9], [150, D - 9], [160, D + 14]]); b.R(sh(deck, 0.7), 6, D - 9, 144, 1); for (let y = -7; y < 12; y += 3) b.R(sh(deck, -1), 6, D + y, 146, 1); b.R('#6a6478', 34, D - 5, 119, 2);
  for (const x of [35, 93, 151]) { b.R('#7a7488', x, D - 14, 2, 18); b.R('#b8b2c4', x, D - 14, 1, 18); }
  // where the crew lives: four floors, the bridge on top, the funnel behind
  const f = ramp(c); b.R(f[3], 22, D - 76, 11, 24); b.R(f[4], 22, D - 76, 2, 24); b.R(f[1], 31, D - 76, 2, 24); b.R(trim, 22, D - 71, 11, 5); b.R('#3a3448', 22, D - 78, 11, 3);
  b.R(w[3], 6, D - 50, 27, 54); b.R(w[5], 6, D - 50, 2, 54); b.R(w[2], 30, D - 50, 3, 54); for (let k = 0; k < 4; k++) { const y = D - 44 + k * 12; b.R(w[1], 6, y + 8, 27, 1); b.R(w[5], 6, y + 9, 27, 1); for (let x = 10; x < 29; x += 6) { b.R('#4a5a80', x, y, 3, 4); b.R('#a8d0e8', x, y, 1, 2); } }
  b.R(w[4], 2, D - 62, 34, 12); b.R('#ffffff', 2, D - 62, 34, 1); b.R('#2f4468', 4, D - 59, 30, 5); for (let x = 9; x < 34; x += 6) b.R(w[4], x, D - 59, 1, 5); b.R('#8fc4e0', 5, D - 59, 3, 2); b.R(trim, 2, D - 51, 34, 1);
  b.R('#5a5068', 3, D - 104, 2, 44); b.R('#b8b0c8', 3, D - 104, 1, 44); b.ball(ramp('#ffd75e'), 4, D - 104, 2);
  if (n === 0) { b.L('#7a2a30', 4, D - 48, 34, D - 48, 1); for (const x of [9, 18, 27]) lantern(b, x, D - 42); }
  if (n === 1) { garland(b, 3, D - 49, 19, D - 49, 7); garland(b, 19, D - 49, 35, D - 49, 7); }
  if (n === 2) { toucan(b, 14, D - 69); }
  b.outline();
});
const shipHull = (S, n) => tex(S, 'cr_hull' + n, SW, 46, b => {
  const { c, trim } = HULLS[n], r = ramp(c);
  b.each(0, 0, SW - 1, 45, (x, y) => { const top = x > 140 ? 4 - (x - 140) / 24 * 4 : 4, bow = 163 - y * 0.42, st = 2 + Math.max(0, y - 26) * 0.35; if (y < top || x < st || x > bow) return 0; if (y < top + 2) return trim; if (y > 34) return y === 35 ? '#fff4e0' : ramp('#7a3a44')[x > bow - 14 ? 2 : 3]; const n0 = noise(x, y * 0.3, 7); if (x % 38 === 10 && y > 6) return r[2]; return r[x > bow - 9 ? 2 : y < top + 5 ? 4 : n0 > 0.8 ? 4 : n0 < 0.16 ? 2 : 3]; });
  b.E('#4a4458', 148, 14, 2.4, 2.4); b.L('#4a4458', 148, 15, 148, 21, 1); b.L('#4a4458', 145, 20, 151, 20, 1);
  if (n === 0) for (let x = 14; x < 146; x += 11) { b.R(trim, x, 29, 3, 3); b.R('#fff2b0', x, 29, 1, 1); }
  if (n === 1) for (let x = 4; x < 138; x += 22) garland(b, x, 6, x + 22, 6, 4);
  if (n === 2) for (let x = 4; x < 146; x++) { const y = 29 + Math.round(Math.sin(x * 0.28) * 1.6); b.R(trim, x, y, 1, 2); }
  b.outline();
});
const shipLit = (S, n) => tex(S, 'cr_shiplit' + n, SW, SH, b => { const D = DECK; for (let k = 0; k < 4; k++) for (let x = 10; x < 29; x += 6) if (hash(k, x + n) > 0.25) b.R('#ffe08a', x, D - 44 + k * 12, 3, 4); b.R('#ffe9a8', 4, D - 59, 30, 5); for (let x = 9; x < 34; x += 6) b.R('#b8a890', x, D - 59, 1, 5); for (const x of [35, 93, 151]) b.R('#fff2b8', x, D - 16, 2, 3); b.ball(ramp('#fff0b0'), 4, D - 104, 2.4); if (n === 0) for (const x of [9, 18, 27]) b.E('#ffb070', x + 0.5, D - 42, 2.4, 2); });

// ---------- the pier, the little train, the crane ----------
export const PIERY = 184;
const pier = S => tex(S, 'cr_pier', 112, 270 - PIERY, (b, w, h) => {
  b.each(0, 0, 105, 27, (x, y) => { const n = noise(x, y * 2, 6); return y < 1 ? '#efe6d8' : ramp('#b4aaa8')[n > 0.75 ? 4 : n < 0.22 ? 2 : 3]; });
  for (let x = 18; x < 106; x += 29) b.R('#948a90', x, 1, 1, 26);
  for (let x = 0; x < 100; x += 6) b.R('#7a5a4c', x, 13, 3, 9); b.R('#5a5468', 0, 14, 98, 2); b.R('#d8d8e4', 0, 14, 98, 1); b.R('#5a5468', 0, 19, 98, 2); b.R('#d8d8e4', 0, 19, 98, 1);
  b.R('#d04a44', 95, 5, 4, 15); b.R('#ffd75e', 94, 7, 6, 4); b.R('#241828', 96, 7, 2, 4);
  for (let x = 0; x < 106; x++) b.R((x >> 2) % 2 ? '#ffd23c' : '#3a3448', x, 25, 1, 3);
  b.each(0, 28, 105, h, (x, y) => { const row = Math.floor((y - 28) / 9), j = (x + (row % 2) * 9) % 18, d = (y - 28) / (h - 28); return (y - 28) % 9 === 0 || j === 0 ? '#4a4258' : y > 46 ? mixc('#6f6478', '#3f5a6c', Math.min(1, (y - 46) / 20)) : ramp('#8a7e88')[noise(x, y, 5) > 0.7 ? 4 : d > 0.4 ? 2 : 3]; });
  for (const x of [16, 52, 88]) { b.E('#241f30', x, 41, 7, 7.5); b.E('#4a4458', x - 1, 40, 5.4, 6); b.E('#2a2438', x, 41, 3, 3.4); b.R('#8a8498', x, 28, 1, 6); }
  b.R('#5a3c44', 100, 20, 5, 6); b.R('#8a5a5c', 99, 18, 7, 3);
});
function train(S) {
  tex(S, 'cr_loco', 58, 44, b => {
    const r = ramp('#3a78c0'); b.R(r[3], 22, 14, 34, 18); b.R(r[5], 22, 14, 34, 1); b.R(r[2], 22, 27, 34, 5); b.R('#ffd23c', 22, 24, 34, 2); for (let x = 27; x < 50; x += 5) b.R(r[1], x, 17, 3, 5); b.R(r[3], 3, 3, 20, 29); b.R(r[5], 3, 3, 2, 29); b.R('#ffd23c', 3, 24, 20, 2); b.R(r[1], 1, 1, 24, 3); b.R(r[4], 1, 1, 24, 1); b.R('#bfe8f8', 7, 8, 12, 9); b.R('#f4fdff', 7, 8, 5, 3);
    b.E('#c98554', 14, 13, 3.4, 4); b.R('#2f4a80', 10, 8, 8, 2); b.R('#2f4a80', 11, 16, 7, 1); b.R('#4a4458', 47, 7, 5, 7); b.R('#8a8498', 46, 6, 7, 2); b.R('#fff2b0', 53, 18, 3, 3); b.R('#3a3448', 2, 32, 54, 4); for (const x of [10, 22, 36, 48]) { b.E('#241f30', x, 37, 5, 5); b.E('#a8a4b8', x, 37, 2.4, 2.4); } b.outline();
  });
  tex(S, 'cr_car', 68, 15, b => { b.R('#8a4a3c', 2, 1, 64, 5); b.R('#c87a5c', 2, 1, 64, 1); b.R('#3a3448', 5, 6, 58, 2); for (const x of [11, 20, 48, 57]) { b.E('#241f30', x, 9, 4.4, 4.4); b.E('#a8a4b8', x, 9, 2, 2); } b.R('#5a5468', 0, 4, 2, 2); b.outline(); });
}
function craneTex(S) {
  const y = ramp('#f0a428'), red = ramp('#d8503c');
  // the long beam on top, a lattice the trolley rolls along
  tex(S, 'cr_beam', WW + 20, 20, (b, w) => { b.R(y[3], 0, 2, w, 3); b.R(y[5], 0, 2, w, 1); b.R(y[2], 0, 13, w, 4); b.R(y[4], 0, 13, w, 1); for (let x = 0; x < w; x += 14) { b.L(y[2], x, 5, x + 7, 13, 1, 1); b.L(y[3], x + 7, 13, x + 14, 5, 1, 1); b.R(y[3], x, 5, 1, 8); } b.R('#6a5060', 0, 17, w, 1); b.outline(); });
  tex(S, 'cr_leg', 34, 172, (b, w, h) => { b.P(y[2], [[20, 0], [26, 0], [33, h], [26, h]]); b.P(y[3], [[8, 0], [15, 0], [8, h], [0, h]]); b.P(y[5], [[8, 0], [10, 0], [2, h], [0, h]]); for (let q = 0; q < 5; q++) { const t = q / 5, u = (q + 1) / 5, l = v => 12 - v * 8, r = v => 23 + v * 6; b.L(y[2], l(t), t * h, r(u), u * h, 1.5); b.L(y[4], r(t), t * h, l(u), u * h, 1.5); b.R(y[4], l(u), u * h - 3, r(u) - l(u), 2); } b.outline(); });
  tex(S, 'cr_foot', 46, 14, b => { b.R(red[2], 2, 1, 42, 7); b.R(red[4], 2, 1, 42, 1); for (let x = 7; x < 44; x += 10) { b.E('#241f30', x, 9, 4, 4); b.E('#a8a4b8', x, 9, 1.6, 1.6); } b.outline(); });
  // the trolley with your cabin: the hero is put between the two pictures
  tex(S, 'cr_trolley', 92, 44, b => { b.R(red[3], 34, 2, 46, 8); b.R(red[5], 34, 2, 46, 1); b.R(red[1], 34, 9, 46, 2); for (const x of [39, 74]) { b.E('#241f30', x, 3, 3.6, 3.6); b.E('#c8c4d4', x, 3, 1.4, 1.4); } b.E('#4a4458', 57, 8, 5, 4); b.E('#a8a4b8', 57, 8, 2, 2); b.R(y[2], 4, 4, 34, 4); b.R('#7ab4cc', 3, 8, 29, 25); b.R('#a4d4e0', 3, 8, 29, 9); b.R('#5a4a5c', 6, 26, 24, 7); b.outline(); });
  tex(S, 'cr_cab', 92, 44, b => { b.R(red[3], 2, 6, 31, 4); b.R(red[5], 2, 6, 31, 1); b.R(red[3], 2, 26, 31, 9); b.R(red[4], 2, 26, 31, 1); b.R(red[1], 2, 33, 31, 2); b.R(red[3], 2, 6, 3, 28); b.R(red[2], 30, 6, 3, 28); b.R('#ffd23c', 6, 29, 22, 2); for (let q = 0; q < 5; q++) b.L('#ffffff', 24 - q, 11 + q, 20 - q, 15 + q, 1, 1); });
  tex(S, 'cr_grip', 62, 11, b => { b.R(y[3], 4, 4, 54, 4); b.R(y[5], 4, 4, 54, 1); b.R(y[1], 4, 7, 54, 1); b.R(red[3], 24, 1, 14, 4); b.R(red[5], 24, 1, 14, 1); for (const x of [3, 55]) { b.R(red[2], x, 4, 4, 6); b.R(red[4], x, 4, 1, 6); } b.outline(); });
}

// ---------- people of the harbor, tugboat, ferry, birds ----------
function man(b, x, y, o, up) {
  const s = o.skin, c = ramp(o.shirt), p = ramp(o.pants || '#3a4468'); b.R(p[3], x - 3, y - 9, 3, 8); b.R(p[2], x + 1, y - 9, 3, 8); b.R('#2a2434', x - 4, y - 2, 4, 2); b.R('#2a2434', x + 1, y - 2, 4, 2);
  b.R(c[3], x - 4, y - 17, 9, 9); b.R(c[4], x - 4, y - 17, 2, 9); b.R(c[2], x + 3, y - 17, 2, 9); if (o.vest) { b.R('#fff6b0', x - 4, y - 13, 9, 1); b.R('#fff6b0', x - 2, y - 17, 1, 8); b.R('#fff6b0', x + 2, y - 17, 1, 8); }
  if (up === 1) { b.L(c[3], x - 5, y - 16, x - 7, y - 22, 2); b.L(c[2], x + 5, y - 16, x + 7, y - 22, 2); b.R(s, x - 8, y - 25, 3, 3); b.R(s, x + 7, y - 25, 3, 3); } else if (up === 2) { b.L(c[3], x - 5, y - 16, x - 9, y - 19, 2); b.L(c[2], x + 5, y - 16, x + 9, y - 19, 2); b.R(s, x - 11, y - 21, 3, 3); b.R(s, x + 9, y - 21, 3, 3); } else { b.R(c[3], x - 6, y - 16, 2, 7); b.R(c[2], x + 5, y - 16, 2, 7); b.R(s, x - 6, y - 9, 2, 2); b.R(s, x + 5, y - 9, 2, 2); }
  b.E(s, x + 0.5, y - 20.5, 3.6, 3.8); b.R('#241828', x - 1, y - 21); b.R('#241828', x + 2, y - 21); const h = ramp(o.hat); b.R(h[3], x - 3, y - 26, 7, 3); b.R(h[5], x - 3, y - 26, 4, 1); b.R(h[2], x - 4, y - 23, 9, 1); b.outline();
}
const CREW = [{ skin: '#e0b084', shirt: '#f4ecdc', hat: '#d83a3c' }, { skin: '#a8653e', shirt: '#ffb040', hat: '#f8f4ea' }, { skin: '#8a5434', shirt: '#ffdc3c', hat: '#2f8f4c' }, { skin: '#c98554', shirt: '#ff7a2c', hat: '#ffd23c', vest: 1 }];
function smalls(S) {
  CREW.forEach((o, i) => { for (let f = 0; f < 3; f++) tex(S, `cr_man${i}_${f}`, 26, 30, b => man(b, 12, 29, o, f)); });
  tex(S, 'cr_tug', 104, 50, b => {
    // a tug that pushes a flat barge: containers ride on the left
    b.P('#7a5a4c', [[1, 32], [60, 32], [58, 44], [5, 44]]); b.R('#c89a78', 1, 32, 59, 2); b.R('#4a3840', 4, 41, 55, 3); for (const x of [8, 26, 44]) b.E('#2a2434', x + 4, 38, 3, 3);
    const r = ramp('#2f9a8c'); b.P(r[3], [[60, 30], [102, 27], [98, 46], [64, 46]]); b.R('#fff4e0', 60, 29, 42, 2); b.P('#a83a3c', [[63, 42], [99, 42], [98, 46], [64, 46]]); b.R('#fff6e4', 70, 12, 20, 17); b.R('#d8ccc0', 87, 12, 3, 17); b.R('#e8643c', 68, 9, 24, 4); b.R('#ffa070', 68, 9, 24, 1); b.R('#5a88a8', 73, 16, 5, 5); b.R('#5a88a8', 81, 16, 5, 5); b.R('#d0f0ff', 73, 16, 2, 2); b.R('#ffd23c', 77, 1, 6, 8); b.R('#3a3448', 77, 1, 6, 2); for (const x of [66, 78, 90]) b.E('#241f30', x, 37, 3, 3); b.outline();
  });
  tex(S, 'cr_ferry', 70, 28, b => { b.P('#fff8ee', [[2, 17], [68, 17], [62, 25], [6, 25]]); b.R('#3a8ac0', 3, 19, 63, 2); b.R('#fff8ee', 10, 9, 46, 8); b.R('#d8d4e0', 10, 16, 46, 1); b.R('#fff8ee', 18, 3, 30, 6); for (let x = 13; x < 54; x += 5) b.R('#4a6a90', x, 11, 3, 3); for (let x = 21; x < 46; x += 5) b.R('#4a6a90', x, 5, 3, 2); b.R('#e8643c', 34, 0, 6, 4); fade(b, '#a8c4d4', 0.2, 0, 28, 70); });
  tex(S, 'cr_sail', 30, 34, b => { b.P('#8a5a4c', [[3, 28], [27, 28], [23, 33], [7, 33]]); b.R('#6a4a44', 14, 1, 1, 27); b.P('#fff4e2', [[16, 2], [28, 26], [16, 26]]); b.P('#f0a878', [[13, 6], [13, 26], [4, 26]]); });
  tex(S, 'cr_buoy', 20, 32, b => { b.P('#e8483c', [[4, 22], [15, 22], [13, 30], [6, 30]]); b.P('#f8f0e0', [[6, 15], [13, 15], [15, 22], [4, 22]]); b.P('#e8483c', [[8, 6], [11, 6], [13, 15], [6, 15]]); b.R('#ffe9a0', 8, 2, 4, 4); b.outline(); });
  for (let f = 0; f < 2; f++) { tex(S, 'cr_gull' + f, 26, 16, b => { const w = '#f8f8fc'; b.R(w, 9, 7, 9, 3); b.R('#f0b040', 6, 8, 3, 1); f ? (b.L(w, 13, 7, 6, 1, 2), b.L('#c8d0e0', 14, 7, 21, 1, 2)) : (b.L(w, 13, 9, 5, 13, 2), b.L('#c8d0e0', 14, 9, 22, 13, 2)); b.outline('#4a5474'); }); }
  tex(S, 'cr_sit', 22, 18, b => { const w = ramp('#f4f4fa'); b.ball(w, 12, 9, 7, 4.6); b.ball(w, 5, 5, 3.6, 3.4); b.R('#f0b040', 0, 5, 3, 2); b.R('#241828', 4, 4); b.P('#8a94ac', [[9, 6], [21, 8], [20, 11], [11, 10]]); b.R('#f0b040', 10, 13, 1, 4); b.R('#f0b040', 13, 13, 1, 4); b.outline('#4a5474'); });
  tex(S, 'cr_wake', 60, 8, b => { for (let k = 0; k < 40; k++) b.R(k % 3 ? '#e8f8fc' : '#a4d4e4', hash(k, 1) * 54, hash(k, 2) * 7, 3 + hash(k, 3) * 5, 1); });
}

// ---------- lights and helpers ----------
const soft = (S, key, w, h, col, f) => tex(S, key, w, h, b => { const [r, g, q] = rgb(col); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const a = clamp(f(x + 0.5, y + 0.5), 0, 1); if (a > 0) b.d[y * w + x] = ((Math.round(a * 255) << 24) | (q << 16) | (g << 8) | r) >>> 0; } });
function lights(S) {
  soft(S, 'cr_sun', 90, 90, '#fff2c4', (x, y) => { const d = Math.hypot(x - 45, y - 45); return d < 13 ? 1 : Math.floor(Math.max(0, 1 - (d - 13) / 31) ** 2 * 7) / 7 * 0.6; });
  soft(S, 'cr_glow', 200, 170, '#ffd848', (x, y) => { const dx = Math.max(0, Math.abs(x - 100) - 66), dy = Math.max(0, Math.abs(y - 85) - 52), q = 1 - Math.hypot(dx, dy) / 32; return Math.max(0, q) ** 0.8 * 0.8; });
  soft(S, 'cr_beamlight', 90, 120, '#ffe9b0', (x, y) => { const w = 10 + y * 0.3; return Math.abs(x - 45) < w ? (1 - Math.abs(x - 45) / w) * (1 - y / 120) * 0.5 : 0; });
  soft(S, 'cr_shade', 80, 12, '#1a1030', (x, y) => (((x - 40) / 39) ** 2 + ((y - 6) / 5.5) ** 2 < 1 ? 0.42 : 0));
  soft(S, 'cr_fog', 420, 90, '#f0f4f8', (x, y) => { const e = Math.sin(Math.PI * y / 90) * Math.min(1, x / 90, (420 - x) / 90); return Math.floor(clamp((noise(x, y * 2.2, 60) * 0.6 + noise(x, y * 2, 20) * 0.4) * 1.5 - 0.1, 0, 1) * e * 9) / 9 * 0.8; });
  tex(S, 'cr_slot', BW, BH, b => { const c = '#fff8dc'; for (let x = 0; x < 56; x += 1) if (x % 8 < 5) { b.R(c, x + 1, 5, 1, 2); b.R(c, x + 1, 28, 1, 2); } for (let y = 0; y < 25; y++) if (y % 7 < 4) { b.R(c, 1, y + 5, 2, 1); b.R(c, 55, y + 5, 2, 1); } });
  tex(S, 'cr_arrow', 24, 22, b => { b.P(INKY, [[0, 8], [7, 8], [7, 0], [17, 0], [17, 8], [24, 8], [12, 22]]); b.P('#ffd75e', [[4, 10], [9, 10], [9, 2], [15, 2], [15, 10], [20, 10], [12, 19]]); b.R('#fff4c0', 9, 2, 2, 9); });
  tex(S, 'cr_note', 376, 46, (b, w, h) => { b.R('#6a5a6a', 3, 3, w - 3, h - 3); b.R('#f8eed8', 0, 0, w - 3, h - 3); b.R('#ffffff', 0, 0, w - 3, 1); b.R('#d8c8a8', 0, h - 4, w - 3, 1); });
  tex(S, 'cr_dot', 2, 6, b => b.R('#fff8dc', 0, 0, 2, 3));
}

// what the pages and the first and last screens show, put together from the finished pieces
const stamp = (b, key, x, y) => b.draw(kept[key], x, y);
function harbor(b, x0, sky, piles0) {
  stamp(b, 'cr_sky' + sky, 0, 0); stamp(b, 'cr_far', -8 - x0 * 0.2, SEA - FAR.h + 2); stamp(b, 'cr_mid', -10 - x0 * 0.55, SEA + 12 - MID.h); stamp(b, 'cr_water', -x0, SEA + 12);
  [0, 1, 2].forEach(n => { const x = shipX(n) - x0; stamp(b, 'cr_ship' + n, x, 190 - DECK); b.draw(kept[`cr_flag${n}_0`], x + 4, 86); piles0[n].forEach((k, i) => stamp(b, 'cr_box' + k, x + 35 + (i % 2) * 58, 160 - (i >> 1) * ROW)); stamp(b, 'cr_hull' + n, x, 184); });
}
export const shipX = n => 114 + n * 162;
export const BITES = [S => skyTex(S, 0), S => skyTex(S, 1), S => skyTex(S, 2), S => skyTex(S, 3), S => { farTex(S); farLit(S); }, S => { midTex(S); midLit(S); }, S => { waterTex(S); rippleTex(S); },
  S => { for (let i = 0; i < 15; i++) boxTex(S, i); }, S => { for (let n = 0; n < 3; n++) { shipBack(S, n); shipHull(S, n); shipLit(S, n); for (let f = 0; f < 4; f++) flagTex(S, n, f); } }, S => { pier(S); train(S); craneTex(S); }, S => smalls(S), S => lights(S)];
export const paintAll = S => BITES.forEach(f => f(S));
export const titleTex = (S, end) => tex(S, end ? 'cr_end' : 'cr_title', 480, 270, b => {
  skyTex(S, end ? 3 : 0); BITES.slice(4, 9).forEach(f => f(S)); harbor(b, 104, end ? 3 : 0, end ? [[0, 1, 2, 3], [5, 6, 7, 8, 9], [10, 11, 12, 13]] : [[], [6, 9], [13]]);
  if (end) { b.glaze('#4a2a6a', 0.4, 0, 60, 480, 210, (x, y) => clamp((y - 60) / 90, 0, 1)); farLit(S); midLit(S); b.draw(kept.cr_farlit, -28, SEA - FAR.h + 2); b.draw(kept.cr_midlit, -67, SEA + 12 - MID.h); [0, 1, 2].forEach(n => { shipLit(S, n); b.draw(kept['cr_shiplit' + n], shipX(n) - 104, 190 - DECK); }); }
});
export function pageTex(S, i) {
  return tex(S, 'cr_page' + i, 120, 96, b => {
    skyTex(S, 1); BITES.slice(4, 9).forEach(f => f(S)); const c = new Brush(480, 270); harbor(c, [114, 104, 266][i], 1, [[2, 0, 4, 1], [5, 9, 7], [13, 11, 14]]);
    const [x, y] = [[0, 0], [8, 126], [30, 122]][i];
    if (i === 0) for (let Y = 0; Y < 96; Y++) for (let X = 0; X < 120; X++) b.d[Y * 120 + X] = c.d[(76 + Y * 2) * 480 + 4 + X * 2 * 1.9 | 0] || 0; else b.draw(c, -x, -y);
    for (const q of [[0, 0, 120, 1], [0, 95, 120, 1], [0, 0, 1, 96], [119, 0, 1, 96]]) b.R('#5a3a5a', ...q);
  });
}

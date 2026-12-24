// Pictures for Peter's Beard Shop: a snowy city gate, big faces close up, eight
// enormous beards that come apart in chunks, and Peter himself.
//
// Everything is painted into a plain block of pixels first (class Pix) and handed to
// the graphics card once. Round things are shaded from one light at the top left.
import { sh, mixc, rgb } from '../../fight/paint.js';

// ---------- the brush ----------
const packed = {};
const u32 = hex => packed[hex] ?? (packed[hex] = (([r, g, b]) => ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0)(rgb(hex)));
export const hash = (a, b = 0) => { let n = Math.imul(a * 374761 + b * 668265 + 13 | 0, 1274126177); n = Math.imul(n ^ (n >>> 13), 1103515245); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
const smooth = t => t * t * (3 - 2 * t), clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const noise = (x, y, s) => { x /= s; y /= s; const i = Math.floor(x), j = Math.floor(y), u = smooth(x - i), v = smooth(y - j); return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v; };
// six steps from deep shadow to shine
const ramps = {};
export const ramp = hex => ramps[hex] || (ramps[hex] = [sh(hex, -2.1), sh(hex, -1.35), sh(hex, -0.65), hex, sh(hex, 0.95), sh(hex, 2)]);
const lit = (x, y) => { const q = x * x + y * y, z = Math.sqrt(Math.max(0, 1 - q)); if (q > 1) { const m = Math.sqrt(q); x /= m; y /= m; } return x * -0.55 + y * -0.6 + z * 0.58; };
const step = l => (l > 0.95 ? 5 : l > 0.72 ? 4 : l > 0.2 ? 3 : l > -0.18 ? 2 : l > -0.5 ? 1 : 0);
const INKY = '#1c1028';

export class Pix {
  constructor(w, h) { this.w = w; this.h = h; this.d = new Uint32Array(w * h); this.ox = 0; this.oy = 0; }
  at(x, y) { this.ox = x; this.oy = y; return this; }                  // where 0,0 is from now on
  set(x, y, col) { x = Math.round(x + this.ox); y = Math.round(y + this.oy); if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = u32(col); }
  has(x, y) { x = Math.round(x + this.ox); y = Math.round(y + this.oy); return x >= 0 && y >= 0 && x < this.w && y < this.h && this.d[y * this.w + x] !== 0; }
  mixAt(i, k, a) { const c = this.d[i], q = (s) => { const o = (c >>> s) & 255, n = (k >>> s) & 255; return Math.round(o + (n - o) * a) << s; }; this.d[i] = ((255 << 24) | q(16) | q(8) | q(0)) >>> 0; }
  // fill whatever f(x, y) gives a colour for, inside a box ('cut' rubs out)
  each(x0, y0, x1, y1, f) {
    const X0 = Math.max(0, Math.floor(x0 + this.ox)), X1 = Math.min(this.w - 1, Math.ceil(x1 + this.ox)), Y0 = Math.max(0, Math.floor(y0 + this.oy)), Y1 = Math.min(this.h - 1, Math.ceil(y1 + this.oy));
    for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) { const c = f(x - this.ox, y - this.oy); if (c) this.d[y * this.w + x] = c === 'cut' ? 0 : u32(c); }
    return this;
  }
  R(col, x, y, w = 1, h = 1) { return this.each(x, y, x + w - 1, y + h - 1, () => col); }
  // see-through colour, only over what is painted
  glaze(col, a, x0, y0, x1, y1, f = () => 1) {
    const k = u32(col); for (let y = Math.max(0, Math.floor(y0 + this.oy)); y <= Math.min(this.h - 1, y1 + this.oy); y++) for (let x = Math.max(0, Math.floor(x0 + this.ox)); x <= Math.min(this.w - 1, x1 + this.ox); x++) { const i = y * this.w + x, m = this.d[i] ? f(x - this.ox, y - this.oy) : 0; if (m > 0) this.mixAt(i, k, a * Math.min(1, m)); }
    return this;
  }
  E(col, cx, cy, rx, ry, a = 1) { const t = (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1; return a < 1 ? this.glaze(col, a, cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => (t(x, y) ? 1 : 0)) : this.each(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => t(x, y) && col); }
  // a solid round thing. n > 2 makes it boxier, k lifts or lowers the light, line draws its own edge
  ball(cx, cy, rx, ry, r, { n = 2, k = 0, line = null, keep = null } = {}) {
    if (line) this.each(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => Math.abs((x - cx) / (rx + 1)) ** n + Math.abs((y - cy) / (ry + 1)) ** n <= 1 && (!keep || keep(x, y)) && line);
    return this.each(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => { const a = (x - cx) / rx, b = (y - cy) / ry; return Math.abs(a) ** n + Math.abs(b) ** n <= 1 && (!keep || keep(x, y)) && r[clamp(Math.floor(step(lit(a, b)) + k), 0, 5)]; });
  }
  // a shape from corner points. fill: a colour, or f(x, y, across) where across runs -1..1 along each row
  poly(pts, fill) {
    let y0 = Infinity, y1 = -Infinity; for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    for (let y = Math.floor(y0); y < Math.ceil(y1); y++) {
      const yy = y + 0.5, xs = [];
      for (let i = 0; i < pts.length; i++) { const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % pts.length]; if ((ay <= yy && by > yy) || (by <= yy && ay > yy)) xs.push(ax + (yy - ay) / (by - ay) * (bx - ax)); }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) { const a = Math.round(xs[i]), b = Math.round(xs[i + 1]); for (let x = a; x < b; x++) { const c = typeof fill === 'string' ? fill : fill(x, y, (x + 0.5 - a) / (b - a) * 2 - 1); if (c) this.set(x, y, c); } }
    }
    return this;
  }
  // the same, rounded like a pillar
  tube(pts, r, k = 0, more = null) { return this.poly(pts, (x, y, u) => r[clamp(Math.floor(step(lit(u, 0) + 0.02) + k + (more ? more(x, y, u) : 0)), 0, 5)]); }
  // a round cord along a path, thick at one end and thin at the other. hair: fine strands along it
  rope(path, r0, r1, r, { hair = 0, k = 0, tip = false, seed = 1 } = {}) {
    const m = Math.max(r0, r1) + 1, segs = []; let len = 0, x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    path.forEach(([x, y], i) => { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); if (i) { const [a, b] = path[i - 1], l = Math.hypot(x - a, y - b) || 1; segs.push([a, b, (x - a) / l, (y - b) / l, l, len]); len += l; } });
    return this.each(x0 - m, y0 - m, x1 + m, y1 + m, (x, y) => {
      let best = 1e9, s = 0, t = 0, nx = 0, ny = 0;
      for (const [a, b, ux, uy, l, at] of segs) { const q = clamp((x - a) * ux + (y - b) * uy, 0, l), px = a + ux * q, py = b + uy * q, d = Math.hypot(x - px, y - py); if (d < best) { best = d; t = (at + q) / len; s = (x - px) * -uy + (y - py) * ux; nx = x - px; ny = y - py; } }
      const w = tip ? r0 + (r1 - r0) * t ** 1.6 : r0 + (r1 - r0) * t; if (best > w) return null;
      const st = hair ? (hash(Math.round(s * 0.75) + seed * 31, Math.floor(t * 3)) - 0.5) * hair : 0;
      return r[clamp(Math.floor(step(lit(nx / w, ny / w)) + k + st + 0.5 * (hair ? 1 : 0)), 0, 5)];
    });
  }
  // every empty pixel that touches paint turns dark
  outline(col = INKY, deep = 0) {
    const { w, h, d } = this, hit = [], k = u32(col);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (d[i]) continue; const q = (x && d[i - 1]) || (x < w - 1 && d[i + 1]) || (y && d[i - w]) || (y < h - 1 && d[i + w]); if (q) hit.push(i, q); }
    for (let n = 0; n < hit.length; n += 2) { d[hit[n]] = k; if (deep) { this.mixAt(hit[n], hit[n + 1], deep); } }
    return this;
  }
  draw(p, x, y) { for (let j = 0; j < p.h; j++) for (let i = 0; i < p.w; i++) { const c = p.d[j * p.w + i], X = Math.round(x + this.ox) + i, Y = Math.round(y + this.oy) + j; if (c && X >= 0 && Y >= 0 && X < this.w && Y < this.h) this.d[Y * this.w + X] = c; } return this; }
  flip() { const o = new Pix(this.w, this.h); for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) o.d[y * this.w + x] = this.d[y * this.w + this.w - 1 - x]; return o; }
}
// Hand a finished picture to the game, once.
function tex(S, key, w, h, paint, frames) {
  if (S.textures.exists(key)) return key;
  const p = new Pix(w, h); paint(p);
  const t = S.textures.createCanvas(key, w, h), c = t.getContext(), im = c.createImageData(w, h);
  new Uint32Array(im.data.buffer).set(p.d); c.putImageData(im, 0, 0); t.refresh();
  if (frames) frames.forEach(f => t.add(...f));
  return key;
}
const curve = (pts, n = 6) => { const o = [], L = pts.length; for (let i = 0; i < L; i++) { const [a, b, c, d] = [pts[(i + L - 1) % L], pts[i], pts[(i + 1) % L], pts[(i + 2) % L]]; for (let k = 0; k < n; k++) { const t = k / n, f = j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t); o.push([f(0), f(1)]); } } return o; };
const both = pts => [...pts, ...pts.slice().reverse().map(([x, y]) => [-x, y])];
const bend = (pts, n = 6) => { const o = []; for (let i = 0; i + 1 < pts.length; i++) { const a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], d = pts[Math.min(pts.length - 1, i + 2)]; for (let k = 0; k < n; k++) { const t = k / n, f = j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t); o.push([f(0), f(1)]); } } o.push(pts[pts.length - 1]); return o; };

// ---------- who comes to the chair ----------
// jaw: half widths of the face at the cheek, the jaw and the chin. beard and tache pick a painter below.
export const FOLK = [
  { hair: '#d8642a', skin: '#f2b48c', jaw: [36, 31, 17], nose: 'bulb', beard: 'broom', tache: 'bush', hat: 'fur', felt: '#b03048', coat: '#a83a48', trim: '#e8b84a', west: '#2f6f9a', vest: '#e8c868' },
  { hair: '#3a2c3e', skin: '#e2a078', jaw: [33, 29, 15], nose: 'hook', beard: 'fall', tache: 'droop', hat: 'tall', felt: '#6a4632', coat: '#2f7a6a', trim: '#f0cf6a', west: '#8a3448', vest: '#d8e0e8' },
  { hair: '#e6e2ea', skin: '#f4bca0', jaw: [38, 36, 22], nose: 'button', beard: 'cloud', tache: 'puff', hat: 'cap', felt: '#4a78b8', coat: '#5a5aa8', trim: '#e0d0f0', west: '#3f8a5a', vest: '#f0e0b0' },
  { hair: '#e8b84a', skin: '#f6c09a', jaw: [34, 32, 19], nose: 'long', beard: 'braids', tache: 'bush', hat: 'fur', felt: '#3a8a8a', coat: '#c8702e', trim: '#f4e0a0', west: '#5a4a9a', vest: '#f0b8a0' },
  { hair: '#8a4a2a', skin: '#eaa880', jaw: [37, 34, 20], nose: 'bulb', beard: 'spikes', tache: 'curl', hat: 'cap', felt: '#c83c3c', coat: '#4a6a3a', trim: '#e8c050', west: '#b85a30', vest: '#f4ecd8' },
  { hair: '#8f8aa0', skin: '#eab094', jaw: [34, 28, 14], nose: 'hook', beard: 'fork', tache: 'droop', hat: 'tall', felt: '#4a3a5a', coat: '#7a3a6a', trim: '#d8c8e8', west: '#2a4a7a', vest: '#e8d8a0' },
  { hair: '#c88a4a', skin: '#f4b890', jaw: [39, 38, 25], nose: 'button', beard: 'chops', tache: 'curl', hat: 'fur', felt: '#5a8a3a', coat: '#3a5a9a', trim: '#f0a848', west: '#9a3a5a', vest: '#bfe0d0' },
  { hair: '#c8dcec', skin: '#f0b49c', jaw: [33, 28, 15], nose: 'long', beard: 'swoosh', tache: 'droop', hat: 'cap', felt: '#8a4a9a', coat: '#6a4a3a', trim: '#a8d8e8', west: '#3a3a4a', vest: '#d84a4a' },
];
export const FACE_W = 100, FACE_H = 118;      // the face's own 0,0 (between nose and eyes) sits at 50,52

function faceTex(S, i) {
  const f = FOLK[i], sk = ramp(f.skin), pale = ramp(mixc(f.skin, '#ffeadc', 0.5)), [ck, jw, ch] = f.jaw, hr = ramp(f.hair), edge = mixc(sk[0], INKY, 0.35);
  return tex(S, 'brb_face_' + i, FACE_W, FACE_H, p => {
    p.at(50, 52);
    // hair behind, then ears
    p.ball(0, -10, ck + 5, 34, hr, { n: 2.6, k: -1 }); p.each(-ck - 5, -40, ck + 5, 26, (x, y) => p.has(x, y) && hash(x * 3 + Math.floor(y / 9), 5) > 0.72 ? hr[1] : null);
    p.each(-46, 14, 46, 40, () => 'cut');
    for (const s of [-1, 1]) { p.ball(s * (ck + 3), 5, 7, 11, sk, { k: s > 0 ? -1 : 0, line: edge }); p.ball(s * (ck + 3), 6, 3.5, 6.5, [sk[1], sk[1], sk[1], sk[2], sk[2], sk[3]], { k: -1 }); p.E('#e8705a', s * (ck + 4), 13, 2.6, 2.4, 0.45); }
    const shape = curve(both([[0, -38], [22, -36], [ck - 2, -22], [ck, 2], [jw + 2, 24], [ch + 6, 42], [ch * 0.5, 49]].map(([x, y]) => [x, y])));
    p.poly(shape.map(([x, y]) => [x * 1.035, y < 0 ? y * 1.02 - 1 : y * 1.025 + 0.6]), edge);
    // one big round form, and the part a beard has kept from the sun for forty years
    p.poly(shape, (x, y) => { const l = lit(x / (ck + 7), (y - 2) / 58), low = y > 14 + Math.abs(x) * -0.35 + 6, t = clamp(step(l + 0.06), 1, 4); return (low ? pale : sk)[t]; });
    // brow bone, cheeks, chin
    p.poly(curve(both([[0, -20], [16, -24], [28, -18], [27, -12], [14, -15], [0, -13]])), (x, y) => (p.has(x, y) ? sk[x > 14 ? 2 : 3] : null));
    for (const s of [-1, 1]) { p.E(sk[2], s * 16, -4, 13, 9.5); p.each(s * 16 - 13, 0, s * 16 + 13, 7, (x, y) => { const q = ((x - s * 16) / 12) ** 2 + ((y + 3) / 10) ** 2; return q <= 1.05 && q > 0.82 ? sk[s < 0 ? 3 : 1] : null; });
      const cx = s * (ck - 12), r = { n: 2 }; p.ball(cx, 13, 10, 8, [sk[1], sk[2], sk[3], sk[3], sk[4], sk[4]], r); p.E('#f0685c', cx, 14, 8, 5.5, s < 0 ? 0.42 : 0.5); p.E('#ffd8c0', cx - 3, 10, 2.4, 1.4, 0.7); }
    p.ball(0, 41, ch * 0.62, 7, pale, { k: 0 }); p.R(pale[2], 0, 39, 1, 5); for (let x = -7; x <= 7; x++) p.set(x, 34 - Math.round(x * x / 24), pale[2]);
    p.each(-7, 20, 7, 24, (x, y) => (Math.abs(Math.abs(x) - 3) < 1 ? sk[2] : null));
    // smile lines
    for (const s of [-1, 1]) for (let k = 0; k < 12; k++) p.set(s * (13 + Math.sin(k / 11 * 2.2) * 5), 17 + k, sk[s < 0 ? 2 : 1]);
    // a few loose stubble dots
    for (let k = 0; k < 60; k++) { const x = (hash(k, i) - 0.5) * jw * 1.8, y = 26 + hash(k, i + 9) * 21; if (p.has(x, y) && Math.abs(x) + (y - 26) * 0.7 < jw - 2 && y > 28) p.set(x, y, mixc(pale[2], f.hair, 0.3)); }
  });
}
const NW = 36, NH = 40;      // the nose sits on its own, over the moustache. 0,0 of the face is at 18,14
function noseTex(S, i) {
  const f = FOLK[i], sk = ramp(mixc(f.skin, '#f08a70', 0.22)), hot = ramp('#f0604a');
  const one = (key, r) => tex(S, key, NW, NH, p => {
    p.at(18, 14);
    const [tx, ty, rx, ry, w] = { bulb: [0, 11, 10, 9, 6], hook: [0, 13, 7, 9, 5], button: [0, 9, 8, 7, 6], long: [0, 15, 8, 8, 5] }[f.nose];
    p.tube([[-w + 2, -13], [w - 2, -13], [w, ty], [-w, ty]], r, 0);
    if (f.nose === 'hook') p.ball(0, 0, 6, 6, r);
    for (const s of [-1, 1]) p.ball(tx + s * (rx - 1), ty + 2, rx * 0.5, ry * 0.52, r, { k: s > 0 ? -1 : 0 });
    p.ball(tx, ty, rx, ry, r, { k: 0 }); p.each(tx - rx, ty + ry - 4, tx + rx, ty + ry + 1, (x, y) => (Math.abs(Math.abs(x) - rx * 0.62) < 1.6 && y > ty + ry - 4 && p.has(x, y) ? r[0] : null));
    p.E(r[5], tx - rx * 0.36, ty - ry * 0.4, 2.2, 1.7);
    p.outline(mixc(r[0], INKY, 0.4));
    for (let y = 0; y < 4; y++) for (let x = 0; x < NW; x++) p.d[y * NW + x] = 0;      // it grows out of the brow
  });
  one('brb_nose_' + i, sk); one('brb_ow_' + i, hot);
}

// ---------- eyes, brows and mouths, shared by all ----------
export const EYES = ['calm', 'wide', 'happy', 'shut', 'angry', 'sad'], EW = 70, EH = 30;
export const MOUTHS = ['flat', 'grin', 'o', 'grit', 'wobble', 'smile'], MW = 40, MH = 24;
function bits(S) {
  tex(S, 'brb_eyes', EW, EH * EYES.length, p => EYES.forEach((e, n) => {
    for (const s of [-1, 1]) {
      p.at(35 + s * 16, n * EH + 15);
      const wide = e === 'wide', rx = wide ? 10.5 : 9.5, ry = wide ? 10 : 7.5;
      if (e === 'happy' || e === 'shut') { for (let x = -9; x <= 9; x++) { const y = e === 'happy' ? Math.round(-5 + x * x / 11) : Math.round(-Math.abs(x + s * 6) * 0.42 + 2) * (1); if (e === 'happy') { p.R(INKY, x, y, 1, 3); } } if (e === 'shut') for (let k = 0; k < 14; k++) { const x = s * (-7 + k); p.R(INKY, x, -k * 0.42 + 0, 1, 3); p.R(INKY, x, k * 0.42 - 0, 1, 3); } continue; }
      p.E(INKY, 0, 0, rx + 1.4, ry + 1.4); p.E('#fff8ee', 0, 0, rx, ry); p.each(-rx, -ry, rx, ry, (x, y) => ((x / rx) ** 2 + (y / ry) ** 2 <= 1 && (y < -ry + 4 || x > rx - 2.5) ? '#c9c4dc' : null));
      if (e === 'angry') p.each(-12, -12, 12, 2, (x, y) => (y < -3 - s * x * 0.42 + 1 && p.has(x, y) ? (y > -3 - s * x * 0.42 - 1.4 ? INKY : 'cut') : null));
      if (e === 'sad') p.each(-12, -12, 12, 2, (x, y) => (y < -4 + s * x * 0.3 + 0.5 && p.has(x, y) ? (y > -4 + s * x * 0.3 - 1.6 ? INKY : 'cut') : null));
      if (e === 'calm') p.R(INKY, -8, -8, 16, 1);
    }
  }), EYES.map((e, n) => [e, 0, 0, n * EH, EW, EH]));
  tex(S, 'brb_pupil', 9, 9, p => { p.at(4, 4); p.E('#2a5a7a', 0, 0, 4.4, 4.4); p.E('#5aa0c0', 0, 2, 2.8, 2); p.E('#120a18', 0, 0, 2.6, 2.6); p.R('#ffffff', -3, -3, 2, 2); });
  tex(S, 'brb_mouth', MW, MH * MOUTHS.length, p => MOUTHS.forEach((m, n) => {
    p.at(20, n * MH + 11); const lip = '#b84a4a', dark = '#4a1424', teeth = '#fff4e4';
    if (m === 'grin' || m === 'o') {
      const pts = m === 'o' ? curve(both([[0, -8], [8, -6], [10, 2], [6, 9]])) : curve([[-15, -6], [0, -3], [15, -6], [12, 5], [0, 10], [-12, 5]]);
      p.poly(pts.map(([x, y]) => [x * 1.13, y * 1.13]), INKY); p.poly(pts, dark);
      p.each(-16, -9, 16, m === 'o' ? -3 : 1, (x, y) => (p.has(x, y) && p.d[Math.round(y + p.oy) * p.w + x + p.ox] === u32(dark) && y < (m === 'o' ? -4 : 0) ? (x % 5 === 0 ? '#d8c8c8' : teeth) : null));
      p.each(-12, 3, 12, 10, (x, y) => (p.has(x, y) && p.d[Math.round(y + p.oy) * p.w + x + p.ox] === u32(dark) && ((x + 1) / 8) ** 2 + ((y - 9) / 5) ** 2 < 1 ? '#e06a6a' : null));
    } else if (m === 'grit') { p.ball(0, 0, 13, 6, [teeth, teeth, teeth, teeth, teeth, teeth], { n: 3, line: INKY }); for (let x = -10; x <= 10; x += 5) p.R('#8a7a8a', x, -5, 1, 11); p.R('#8a7a8a', -12, 0, 25, 1); }
    else for (let x = -11; x <= 11; x++) { const y = m === 'smile' ? 3 - x * x / 26 : m === 'wobble' ? Math.sin(x * 0.75) * 2 : Math.abs(x) > 9 ? 1 : 0; p.R(INKY, x, y, 1, 2); if (Math.abs(x) < 7) p.R(lip, x, y + 2, 1, m === 'wobble' ? 1 : 2); }
  }), MOUTHS.map((e, n) => [e, 0, 0, n * MH, MW, MH]));
  FOLK.forEach((f, i) => tex(S, 'brb_brow_' + i, 30, 16, p => { p.at(15, 9); p.rope(bend([[11, 1], [4, -2], [-5, -2], [-11, 3]]), 4.6, 2.2, ramp(f.hair), { hair: 2, seed: i }); for (let k = 0; k < 6; k++) p.rope([[8 - k * 3.4, -3], [10 - k * 3.8, -6 - hash(k, i) * 2]], 1.4, 0.7, ramp(f.hair)); p.outline(mixc(ramp(f.hair)[0], INKY, 0.5)); }));
}

// ---------- hats ----------
function fur(p, cx, cy, rx, ry, r, seed) {
  p.each(cx - rx - 3, cy - ry - 3, cx + rx + 3, cy + ry + 3, (x, y) => { const a = (x - cx) / rx, b = (y - cy) / ry, e = Math.abs(a) ** 3 + Math.abs(b) ** 2.4, j = hash(Math.floor(x / 2) + seed, Math.floor(y / 3)); if (e > 0.86 + j * 0.42) return null; return r[clamp(Math.floor(step(lit(a * 0.9, b * 0.9)) + (hash(Math.floor((x + y * 0.4) / 2), Math.floor(y / 4) + seed) - 0.5) * 2.2 + 0.4), 0, 5)]; });
}
export const HAT_W = 116, HAT_H = 72;      // 0,0 is the middle of the brow line, at 58,58
function hatTex(S, i) {
  const f = FOLK[i], c = ramp(f.felt), ck = f.jaw[0];
  return tex(S, 'brb_hat_' + i, HAT_W, HAT_H, p => {
    p.at(58, 58);
    if (f.hat === 'fur') { p.ball(0, -14, ck + 1, 26, c, { n: 2.5 }); for (const x of [-22, 0, 22]) p.each(x - 1, -40, x + 1, -8, (a, b) => (p.has(a, b) ? c[1] : null)); p.each(-40, -30, 40, -12, (x, y) => (p.has(x, y) && (Math.abs(y + 24) + Math.abs(((x + 121) % 22) - 11) < 5) ? '#f6d468' : null)); fur(p, 0, -6, ck + 10, 12, ramp('#8a5a3c'), i); p.ball(0, -42, 5, 5, ramp('#f0c850')); }
    if (f.hat === 'tall') { p.poly([[-ck + 1, 2], [-ck - 9, -44], [-ck + 2, -49], [ck - 2, -49], [ck + 9, -44], [ck - 1, 2]], (x, y, u) => { const j = hash(Math.floor((x + 90) / 2), Math.floor((y + 60) / 4)); return c[clamp(Math.floor(step(lit(u, 0.05) + 0.03) + (j - 0.5) * 2 + 0.3), 0, 5)]; }); for (let x = -ck - 9; x < ck + 9; x += 3) { p.R(c[2], x, -49 - hash(x + 60, 2) * 2, 2, 3); p.R(c[1], x + 6, 1 + hash(x + 60, 3) * 2, 2, 2); } p.tube([[-8, -36], [0, -44], [8, -36], [0, -24]], ramp('#f0c850'), 0); p.ball(0, -34, 4, 4.5, ramp('#c83c4c')); }
    if (f.hat === 'cap') { p.poly(curve([[-ck + 2, -4], [-ck + 4, -24], [-14, -40], [12, -44], [34, -34], [ck + 11, -18], [ck + 6, -8], [ck - 4, -4]]), (x, y) => c[clamp(step(lit((x - 2) / 50, (y + 16) / 36)) + (Math.abs((x * 0.7 + y + 80) % 17) < 1.2 ? -1 : 0), 0, 5)]); fur(p, 0, -5, ck + 7, 9, ramp(i === 7 ? '#d8d4e4' : '#5a4038'), i); p.ball(ck + 11, -14, 6, 6, ramp('#f4ecdc')); }
    p.outline();
    // a little snow that has settled
    for (let x = -50; x < 50; x++) { let y = -56; while (y < -20 && !p.has(x, y)) y++; if (y < -20 && noise(x + i * 40, 3, 9) > 0.5) p.R(y % 2 ? '#ffffff' : '#e4f2f6', x, y, 1, 2 + noise(x, i, 5) * 3); }
  });
}
export const WIG_W = 150, WIG_H = 150;      // 0,0 of the face at 75,66
function wigTex(S) {
  [['#f2eee8', '#26466a'], ['#e6d8c4', '#7a2a3a'], ['#d6d2de', '#2c2838']].forEach(([w, h], n) => tex(S, 'brb_wig_' + n, WIG_W, WIG_H, p => {
    p.at(75, 66); const r = ramp(w), c = ramp(h);
    const curl = (x, y, a, b = a) => { p.ball(x, y, a, b, r, { line: '#8a7a98' }); for (let k = 0; k < 12; k++) { const q = k / 12 * 5.4, d = a * 0.62 * (1 - k / 15); p.set(x + Math.cos(q) * d, y + Math.sin(q) * d * b / a, r[2]); } };
    for (const s of [-1, 1]) { for (let k = 5; k >= 0; k--) curl(s * (45 + Math.sin(k * 0.8) * 4), -14 + k * 13, 11 + (k > 2 ? 1 : 0), 8); for (let k = 3; k >= 0; k--) curl(s * (38 - k * 0.5), -18 + k * 13, 8, 6.5); }
    for (const [x, y] of [[-26, -30], [26, -30], [-13, -36], [13, -36], [0, -38]]) curl(x, y, 11, 9);
    // the three-cornered hat
    const hat = curve([[-60, -34], [-36, -42], [0, -30], [36, -42], [60, -34], [36, -56], [0, -65], [-36, -56]]);
    p.poly(hat.map(([x, y]) => [x * 1.02, (y + 46) * 1.07 - 46]), INKY); p.poly(hat, (x, y) => c[clamp(step(lit(x / 60, (y + 44) / 22)) + 0, 0, 5)]);
    p.poly(curve([[-60, -34], [-36, -42], [0, -30], [36, -42], [60, -34], [36, -46], [0, -35], [-36, -46]]), '#f0c850'); p.each(-60, -46, 60, -28, (x, y) => (p.has(x, y) && p.d[(y + p.oy) * p.w + x + p.ox] === u32('#f0c850') && hash(x, 4) > 0.6 ? '#fff0b0' : null));
    p.outline();
  }));
}

// ---------- bodies ----------
export const BODY_W = 176, BODY_H = 172;      // 0,0 is the base of the neck, at 88,14
function bodyTex(S, i) {
  const f = FOLK[i];
  tex(S, 'brb_old_' + i, BODY_W, BODY_H, p => {
    p.at(88, 14); const c = ramp(f.coat), t = ramp(f.trim), fr = ramp(['#8a5a3c', '#5a4038', '#d8d0dc', '#7a4a30'][i % 4]);
    // sleeves so long that no hand has been seen for years
    for (const s of [-1, 1]) p.rope(bend([[s * 48, 26], [s * 64, 58], [s * 66, 96], [s * 60, 150]]), 19, 14, c, { k: s > 0 ? -1 : 0 });
    p.outline();
    p.poly(curve([[-16, -8], [-44, 4], [-58, 22], [-54, 70], [-62, 158], [62, 158], [54, 70], [58, 22], [44, 4], [16, -8]], 4), (x, y) => { const l = Math.min(4, step(lit(x / 66, (y - 40) / 150) - 0.05)), m = ((x + 200) % 22) - 11, q = ((y + 11 * (Math.floor((x + 200) / 22) % 2) + 200) % 22) - 11, d = Math.abs(m) + Math.abs(q); return d < 3 ? t[clamp(l, 0, 4)] : d < 5 && d >= 4 ? c[clamp(l + 1, 0, 5)] : c[clamp(l + (Math.abs((x + noise(x, y, 40) * 14) % 26) < 1.4 && y > 50 ? -1 : 0), 0, 5)]; });
    // gold front band with toggles
    p.R(INKY, -9, 10, 18, 150); p.tube([[-8, 10], [8, 10], [8, 160], [-8, 160]], t, 0, (x, y) => ((y + 100) % 6 === 0 ? -1 : 0)); p.R(t[0], 0, 10, 1, 150);
    for (let y = 34; y < 156; y += 20) { p.R(INKY, -21, y - 2, 42, 6); p.R(t[4], -20, y - 1, 40, 2); p.R(t[2], -20, y + 1, 40, 2); for (const s of [-1, 1]) p.ball(s * 20, y, 3.5, 3.5, t, { line: INKY }); }
    fur(p, 0, 6, 54, 15, fr, i); p.outline();
  });
  tex(S, 'brb_new_' + i, BODY_W, BODY_H, p => {
    p.at(88, 14); const c = ramp(f.west), g = ramp('#f0c850'), v = ramp(f.vest), w = ramp('#f2f0f4');
    for (const s of [-1, 1]) { p.rope(bend([[s * 42, 22], [s * 56, 58], [s * 56, 96]]), 15, 13, c, { k: s > 0 ? -1 : 0 }); p.tube([[s * 56 - 17, 88], [s * 56 + 17, 88], [s * 56 + 18, 110], [s * 56 - 18, 110]], v, s > 0 ? -1 : 0); for (const d of [-9, 0, 9]) p.ball(s * 56 + d, 99, 2.4, 2.4, g, { line: INKY }); }
    p.outline();
    p.poly(curve([[-14, -8], [-38, 2], [-52, 16], [-46, 60], [-54, 158], [54, 158], [46, 60], [52, 16], [38, 2], [14, -8]], 4), (x, y) => c[clamp(step(lit(x / 58, (y - 40) / 150) - 0.05) + (Math.abs(x) > 30 && y > 70 && (x + 90) % 13 < 1.2 ? -1 : 0), 0, 4)]);
    p.tube([[-15, 0], [15, 0], [20, 90], [26, 160], [-26, 160], [-20, 90]], v, 0, (x, y) => (Math.abs(((x + 60) % 10) - 5) + Math.abs(((y + 60) % 10) - 5) < 2 ? -1 : 0));
    for (const s of [-1, 1]) { p.poly([[s * 13, 0], [s * 34, 4], [s * 27, 70], [s * 21, 92]], (x, y) => c[clamp(3 + (s < 0 ? 1 : -1), 0, 5)]); p.poly([[s * 15, 0], [s * 17, 0], [s * 24, 92], [s * 21, 92]], g[s < 0 ? 4 : 2]); p.poly([[s * 33, 4], [s * 35, 4], [s * 29, 70], [s * 27, 70]], g[s < 0 ? 4 : 2]); for (let y = 16; y < 80; y += 15) p.ball(s * 31, y, 3, 3, g, { line: INKY }); }
    for (let y = 48; y < 150; y += 13) p.ball(0, y, 2.6, 2.6, g, { line: INKY });
    // a lace cravat
    p.ball(0, 2, 19, 8, w, { n: 3, line: '#7a7490' }); for (const [x, y, a, b] of [[-6, 26, 8, 11], [7, 27, 8, 11], [0, 18, 12, 9]]) { p.ball(x, y, a, b, w, { line: '#7a7490' }); p.R(w[2], x - 2, y - 4, 1, b); p.R(w[2], x + 3, y - 3, 1, b - 2); } p.ball(0, 9, 4.5, 4, ramp('#c83c4c'), { line: INKY });
    p.outline();
  });
}

// ---------- the beards ----------
// Each beard is painted whole, then cut up like a jigsaw into locks. A lock has two
// pictures: with a dark edge (it hangs behind, and it is the one that falls) and
// without (in front). So the cut edge of what is left always has a proper outline.
// 0,0 is the middle of the upper lip.
const BW = 196, BH = 142, BX = 98, BY = 26;
const cheek = (x, y, w) => { const a = Math.abs(x); return a > w + 5 ? y > -20 : y > -21 + (w + 3 - a) * 0.98 && y > -1 - Math.max(0, a - 12) * 0.9; };      // hair starts below this line
const spread = (pts, v) => { let i = 0; while (i < pts.length - 2 && v > pts[i + 1][0]) i++; const [a, r] = pts[i], [b, q] = pts[i + 1]; return r + (q - r) * smooth(clamp((v - a) / (b - a), 0, 1)); };
// locks combed out from the chin like a fan: pts are [angle, length], 90 is straight down
function fan(p, r, w, pts, locks, seed, o = {}) {
  p.each(-BX, -BY, BW - BX - 1, BH - BY - 1, (x, y) => {
    if (!cheek(x, y, w)) return null;
    const d = Math.hypot(x, y + 6); let a = Math.atan2(y + 6, x) * 57.3; if (a < -90) a += 360; if (a < -40 || a > 220) return null;
    const R = spread(pts, a), u = (a + 40) / 260 * locks + Math.sin(d / 17 + seed) * (o.wave ?? 0.25), i = Math.floor(u), f = u - i, tip = R * (1 - (o.sharp ?? 0.2) * Math.abs(f * 2 - 1) ** 1.6 - hash(i, seed) * 0.1);
    if (d > tip) return null;
    const q = d / R, l = lit(x / 100, (y - 30) / 90) * 0.8 + (0.42 - f) * 0.95 + (f > 0.86 ? -0.7 : 0) + (hash(i * 9 + Math.floor(f * 6), Math.floor(d / 26 + hash(i, 3) * 3) + seed) - 0.5) * 0.55 - (d < 17 ? 0.5 : 0) + (q > 0.8 ? -0.12 : 0.1);
    return r[step(l)];
  });
}
// locks that hang straight down: sides(y) gives the left and right edge, end(across) how far down each reaches
function hang(p, r, w, sides, end, locks, seed) {
  p.each(-BX, -BY, BW - BX - 1, BH - BY - 1, (x, y) => {
    if (!cheek(x, y, w)) return null;
    const [a, b] = sides(y), v = (x - a) / (b - a); if (v < 0 || v > 1) return null;
    const u = v * locks + Math.sin(y / 15 + seed) * 0.35, i = Math.floor(u), f = u - i; if (y > end(v) - Math.abs(f * 2 - 1) ** 1.6 * 17 - hash(i, seed) * 12) return null;
    if ((v < 0.04 || v > 0.96) && hash(Math.floor(y / 7), seed) > 0.5) return null;
    return r[step(lit(v * 1.7 - 0.85, (y - 40) / 110) * 0.85 + (0.42 - f) * 0.9 + (f > 0.86 ? -0.7 : 0) + (hash(i * 9 + Math.floor(f * 6), Math.floor(y / 24 + hash(i, 3) * 3) + seed) - 0.5) * 0.5 - (Math.hypot(x, y - 6) < 17 ? 0.45 : 0))];
  });
}
function plait(p, r, path, w0, w1) {
  p.rope(path, w0, w1, r); let n = 0; const seg = 9;
  for (let i = 1; i < path.length; i++) { const [a, b] = path[i - 1], [x, y] = path[i], l = Math.hypot(x - a, y - b), t0 = n; n += l; if (Math.floor(n / seg) === Math.floor(t0 / seg)) continue; const k = i / path.length, w = w0 + (w1 - w0) * k, s = Math.floor(n / seg) % 2 ? 1 : -1; p.ball(x + s * w * 0.42, y, w * 0.78, 7.5, r, { k: s > 0 ? -0.5 : 0, line: r[0] }); for (let q = -2; q <= 2; q++) p.R(r[1], x + s * w * 0.42 + q * 2.4, y - 2 + Math.abs(q), 1, 4); }
}
const BEARDS = {
  broom: (p, r, w) => fan(p, r, w, [[-40, 44], [0, 78], [35, 92], [90, 104], [145, 92], [180, 78], [220, 44]], 17, 1, { sharp: 0.16, wave: 0.2 }),
  fall: (p, r, w) => hang(p, r, w, y => { const k = clamp((y + 20) / 60, 0, 1), q = 38 + smooth(k) * 10 - Math.max(0, y - 50) * 0.42; return [-q, q]; }, v => 118 - Math.abs(v - 0.5) * 46, 9, 2),
  cloud: (p, r, w) => { const list = []; for (let j = 0; j < 9; j++) for (let i = -6; i <= 6; i++) { const x = i * 13 + (j % 2) * 6 + (hash(i + 9, j) - 0.5) * 5, y = -14 + j * 12 + (hash(j, i + 9) - 0.5) * 5; if (((x) / 78) ** 2 + ((y - 28) / 64) ** 2 < 1 && cheek(x, y + 7, w + 3) && y > -18) list.push([x, y, 9.5 + hash(i + 7, j + 4) * 3]); } list.sort((a, b) => b[1] - a[1]);
    for (const [x, y, q] of list) { const l = clamp(Math.floor((lit(x / 95, (y - 26) / 80) - 0.55) * 1.8), -2, 0); p.ball(x, y, q, q * 0.92, r, { k: l, line: r[1] }); for (let k = 0; k < 16; k++) { const a = k / 16 * 7, d = q * 0.66 * (1 - k / 18); p.set(x + Math.cos(a) * d, y + Math.sin(a) * d, r[clamp(2 + l, 0, 5)]); } } p.each(-w + 6, -26, w - 6, -2, (x, y) => (cheek(x, y, w) ? null : 'cut')); },
  braids: (p, r, w) => { fan(p, r, w, [[-40, 42], [0, 44], [90, 46], [180, 44], [220, 42]], 13, 4, { sharp: 0.12 }); for (const s of [-1, 1]) { plait(p, r, bend([[s * 18, 26], [s * 34, 46], [s * 52, 66], [s * 46, 92], [s * 62, 106]], 8), 13, 8); p.rope([[s * 61, 103], [s * 66, 113]], 7, 9, r, { hair: 2 }); p.ball(s * 58, 98, 9, 4.5, ramp(s < 0 ? '#d83a4c' : '#3a8ad0'), { line: INKY }); } plait(p, r, bend([[0, 30], [-4, 58], [3, 84], [0, 100]], 8), 12, 8); p.rope([[0, 98], [0, 110]], 6, 9, r, { hair: 2 }); p.ball(0, 95, 9, 4.5, ramp('#e8b83a'), { line: INKY }); },
  spikes: (p, r, w) => fan(p, r, w, [[-40, 46], [-10, 84], [20, 78], [55, 92], [90, 98], [125, 92], [160, 78], [190, 84], [220, 46]], 12, 5, { sharp: 0.55, wave: 0.05 }),
  fork: (p, r, w) => { for (const s of [1, -1]) hang(p, r, w, y => { const k = clamp((y - 12) / 90, 0, 1), c = s * (18 + smooth(k) * 38), q = 25 - k * 9; return y < 14 ? (s < 0 ? [-39, 1] : [-1, 39]) : [c - q, c + q]; }, v => 114 - Math.abs(v - 0.5) * 34, 5, 6 + s); },
  chops: (p, r, w) => { for (const s of [1, -1]) whisker(p, r, w, s); p.rope([[0, 12], [1, 34], [-2, 62]], 13, 2, r, { hair: 2.4, tip: true, seed: 11 }); },
  swoosh: (p, r, w) => hang(p, r, w, y => { const k = Math.max(0, y - 4), c = Math.sin(k / 38) * 26 + k * 0.1, q = 38 - Math.max(0, y - 20) * 0.12; return [c - q, c + q]; }, v => 104 + v * 14, 8, 8),
};
// two huge side whiskers like thunder clouds, and a goatee
function whisker(p, r, w, s) {
  p.each(-BX, -BY, BW - BX - 1, BH - BY - 1, (x, y) => {
    if (!cheek(x, y, w)) return null; const cx = s * 50, cy = 26, dx = x - cx, dy = y - cy, d = Math.hypot(dx / 38, dy / 47), a = Math.atan2(dy, dx * s), u = (a + 3.2) / 6.4 * 15 + d * 1.3, i = Math.floor(u), f = u - i;
    if (d > 1 - Math.abs(f * 2 - 1) ** 2 * 0.13 - hash(i, s + 3) * 0.07 && !(y < 20 && Math.abs(x) < 34 && x * s >= 0)) return null;
    return r[step(lit(dx / 46, dy / 56) * 0.85 + (0.42 - f) * 0.7 + (hash(i * 9 + Math.floor(f * 5), Math.floor(d * 4) + 40) - 0.5) * 0.6 - (Math.hypot(x, y - 6) < 17 ? 0.4 : 0))];
  });
}
const TACHES = {
  bush: (p, r) => { for (const s of [1, -1]) p.rope(bend([[s * 2, -1], [s * 13, 0], [s * 25, 6], [s * 33, 15]]), 8.5, 3, r, { hair: 2.4, seed: 1 + s }); },
  droop: (p, r) => { for (const s of [1, -1]) p.rope(bend([[s * 2, -2], [s * 14, 0], [s * 24, 12], [s * 27, 34], [s * 31, 52]]), 6.5, 2, r, { hair: 2.4, seed: 3 + s }); },
  puff: (p, r) => { for (const s of [1, -1]) for (const [x, y, q] of [[27, 8, 7], [17, 3, 9], [6, 0, 8]]) { p.ball(s * x, y, q, q * 0.9, r, { line: r[1] }); for (let k = 0; k < 12; k++) { const a = k / 2, d = q * 0.6 * (1 - k / 14); p.set(s * x + Math.cos(a) * d, y + Math.sin(a) * d, r[2]); } } },
  curl: (p, r) => { for (const s of [1, -1]) p.rope(bend([[s * 2, 0], [s * 14, 3], [s * 32, 7], [s * 50, 2], [s * 58, -10], [s * 52, -18], [s * 45, -13], [s * 48, -8]]), 8.5, 3, r, { hair: 2.2, seed: 5 + s }); },
};
const cellsOf = {};
export const beardCells = i => cellsOf[i];
export function beardTex(S, i) {
  const f = FOLK[i], key = 'brb_beard_' + i, r = ramp(f.hair); if (S.textures.exists(key) && cellsOf[i]) return key;
  const cells = [], AW = 512, AH = 320; let ax = 0, ay = 0, row = 0; const jobs = [];
  for (const [layer, paint] of [[0, BEARDS[f.beard]], [1, TACHES[f.tache]]]) {
    const p = new Pix(BW, BH).at(BX, BY); paint(p, r, f.jaw[0]);
    // where the middle of each lock lies: a loose brick pattern
    const gx = layer ? 15 : 18, gy = layer ? 15 : 21, seeds = [];
    for (let y = 4, j = 0; y < BH + gy; y += gy, j++) for (let x = 4; x < BW + gx; x += gx) seeds.push([x + (j % 2) * gx / 2 + (hash(x, y + i) - 0.5) * 7, y + (hash(y, x + i) - 0.5) * 8]);
    const own = new Int16Array(BW * BH).fill(-1), box = seeds.map(() => [1e9, 1e9, -1, -1, 0, 0, 0]);
    for (let y = 0; y < BH; y++) for (let x = 0; x < BW; x++) {
      if (!p.d[y * BW + x]) continue; const X = x + Math.sin(y * 0.55 + x * 0.1) * 2.2 + (hash(x, y >> 2) - 0.5) * 2.5; let b = 1e9, k = 0;
      const J = Math.floor((y - 4) / gy); for (let j = Math.max(0, J - 1); j <= J + 2; j++) { const cols = Math.ceil((BW + gx - 4) / gx), I = Math.floor((X - 4) / gx); for (let q = Math.max(0, I - 2); q <= Math.min(cols - 1, I + 2); q++) { const n = j * cols + q, s = seeds[n]; if (!s) continue; const d = ((X - s[0]) * 1.15) ** 2 + ((y - s[1]) * 0.85) ** 2; if (d < b) { b = d; k = n; } } }
      own[y * BW + x] = k; const o = box[k]; o[0] = Math.min(o[0], x); o[1] = Math.min(o[1], y); o[2] = Math.max(o[2], x); o[3] = Math.max(o[3], y); o[4]++; o[5] += x; o[6] += y;
    }
    // slivers join the nearest proper lock
    const into = {}; box.forEach((o, k) => { if (!o[4] || o[4] >= 60) return; let b = 1e9; box.forEach((q, n) => { const d = Math.hypot(o[5] / o[4] - q[5] / q[4], o[6] / o[4] - q[6] / q[4]); if (q[4] >= 60 && d < b) { b = d; into[k] = n; } }); });
    for (let i = 0; i < own.length; i++) if (into[own[i]] != null) own[i] = into[own[i]];
    for (const k in into) { const o = box[k], q = box[into[k]]; q[0] = Math.min(q[0], o[0]); q[1] = Math.min(q[1], o[1]); q[2] = Math.max(q[2], o[2]); q[3] = Math.max(q[3], o[3]); q[4] += o[4]; q[5] += o[5]; q[6] += o[6]; o[4] = 0; }
    box.forEach((o, k) => {
      if (!o[4]) return; const w = o[2] - o[0] + 3, h = o[3] - o[1] + 3; if (ax + w * 2 > AW) { ax = 0; ay += row; row = 0; } row = Math.max(row, h);
      jobs.push([p, own, k, o[0] - 1, o[1] - 1, w, h, ax, ay]); const n = cells.length;
      cells.push({ n, x: o[5] / o[4] - BX, y: o[6] / o[4] - BY, ox: o[0] - 1 + w / 2 - BX, oy: o[1] - 1 + h / 2 - BY, tache: layer, size: o[4], at: [ax, ay, w, h] }); ax += w * 2;
    });
  }
  const edge = u32(mixc(r[0], INKY, 0.6));
  tex(S, key, AW, AH, a => { for (const [p, own, k, x0, y0, w, h, X, Y] of jobs) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const mine = (u, v) => u >= 0 && v >= 0 && u < BW && v < BH && own[v * BW + u] === k, u = x0 + x, v = y0 + y, q = (Y + y) * AW + X + x;
    if (mine(u, v)) a.d[q] = a.d[q + w] = p.d[v * BW + u]; else if (mine(u - 1, v) || mine(u + 1, v) || mine(u, v - 1) || mine(u, v + 1)) a.d[q] = edge;
  } }, cells.flatMap(c => [['b' + c.n, 0, ...c.at], ['f' + c.n, 0, c.at[0] + c.at[2], c.at[1], c.at[2], c.at[3]]]));
  if (ay + row > AH) console.error('beard sheet too small', i, ay + row);
  cellsOf[i] = cells; return key;
}

// ---------- Peter ----------
// Two metres tall and hard to please. 0,0 is between his boots.
const GREEN = '#2f6b48', RED = '#c23a3e', GOLDEN = '#f0c850', BOOT = '#3a2c34';
export const MOODS = ['calm', 'happy', 'annoyed', 'furious', 'wince', 'smug'], PH = 84;      // his head: 0,0 is the middle of the face at 42,48
function peterTex(S) {
  tex(S, 'brb_peter', 120, 176, p => {
    p.at(60, 172); const g = ramp(GREEN), b = ramp(BOOT), r = ramp(RED), o = ramp(GOLDEN), w = ramp('#f0ece8');
    for (const s of [-1, 1]) { p.tube([[s * 13 - 9, -92], [s * 13 + 9, -92], [s * 14 + 9, -44], [s * 14 - 9, -44]], w, s > 0 ? -1 : 0); p.tube([[s * 14 - 11, -56], [s * 14 + 11, -56], [s * 15 + 9, -8], [s * 15 - 9, -8]], b); p.ball(s * 18, -5, 14, 6.5, b, { n: 2.6 }); p.ball(s * 14, -54, 12, 4, ramp('#6a4a48')); }
    p.outline();
    p.poly(curve([[-12, -146], [-30, -142], [-38, -130], [-32, -98], [-44, -46], [-20, -40], [0, -44], [20, -40], [44, -46], [32, -98], [38, -130], [30, -142], [12, -146]], 5), (x, y) => g[clamp(step(lit(x / 42, (y + 96) / 110)) + (Math.abs(x) > 14 && y > -92 && (x + 60) % 11 < 1.2 ? -1 : 0), 0, 5)]);
    p.tube([[-12, -140], [12, -140], [13, -92], [19, -44], [-19, -44], [-13, -92]], r, 0); for (const s of [-1, 1]) { p.poly([[s * 11, -142], [s * 26, -138], [s * 18, -104], [s * 13, -94]], r[s < 0 ? 4 : 2]); p.poly([[s * 12, -94], [s * 14, -94], [s * 21, -44], [s * 19, -44]], o[s < 0 ? 4 : 2]); p.poly([[s * 25, -139], [s * 27, -138], [s * 19, -103], [s * 17, -104]], o[s < 0 ? 4 : 3]); for (let y = -130; y < -100; y += 9) p.ball(s * (23 + (y + 130) * -0.2), y, 1.8, 1.8, o, { line: INKY }); }
    for (let y = -128; y < -52; y += 9) p.ball(0, y, 1.9, 1.9, o, { line: r[0] });
    // belt, a blue sash and a star
    p.poly([[-33, -101], [33, -101], [34, -91], [-34, -91]], (x, y, u) => ramp('#f2ead8')[step(lit(u, 0))]); p.ball(0, -96, 7, 6, o, { n: 4, line: INKY }); p.ball(0, -96, 3.5, 3, ramp('#8a5a30'), { n: 4 });
    p.poly([[-27, -141], [-18, -143], [30, -103], [28, -97]], (x, y) => ramp('#4a9ad8')[x < 0 ? 4 : x < 15 ? 3 : 2]); p.ball(20, -120, 5, 5, ramp('#e8e8f4'), { line: INKY }); p.R('#c83c4c', 19, -121, 2, 2);
    p.ball(0, -142, 13, 6, w, { line: '#7a7490' }); p.ball(0, -135, 6, 8, w, { line: '#7a7490' });
    for (const s of [-1, 1]) { p.ball(s * 34, -136, 9, 5, o, { line: INKY }); for (let k = -3; k <= 3; k++) p.R(o[1], s * 34 + k * 2.6, -132, 1, 6); }
    p.outline();
  });
  tex(S, 'brb_parm', 34, 74, p => { p.at(17, 10); const g = ramp(GREEN), r = ramp(RED); p.rope(bend([[0, 0], [-4, 20], [-1, 38]]), 10.5, 8.5, g); p.tube([[-11, 32], [10, 32], [11, 45], [-12, 45]], r); p.R(ramp(GOLDEN)[3], -11, 32, 22, 1); p.ball(0, 52, 8, 8.5, ramp('#e8c898')); p.ball(-6, 49, 3.6, 5, ramp('#e8c898'), { k: 0 }); p.outline(); });
  tex(S, 'brb_cane', 12, 96, p => { p.at(6, 6); p.tube([[-2, 0], [2, 0], [1.5, 88], [-1.5, 88]], ramp('#7a4a34')); p.ball(0, 0, 4.5, 4.5, ramp(GOLDEN)); p.R(ramp(GOLDEN)[2], -2, 84, 3, 4); p.outline(); });
  tex(S, 'brb_phead', PH, PH * MOODS.length, p => MOODS.forEach((m, n) => {
    p.at(42, n * PH + 48); const hot = m === 'furious', sk = ramp(hot ? '#e8806a' : '#eab08c'), hr = ramp('#33242c'), hat = ramp('#2f2a3c'), o = ramp(GOLDEN), q = new Pix(PH, PH).at(42, 48);
    for (const s of [-1, 1]) for (const [x, y, a] of [[21, 12, 9], [23, 2, 9], [21, -8, 8], [18, 20, 7]]) q.ball(s * x, y, a, a, hr, { k: 0.5 });
    q.outline(); const shape = curve(both([[0, -22], [14, -20], [18, -8], [18, 6], [13, 17], [6, 23], [0, 24]]));
    q.poly(shape.map(([x, y]) => [x * 1.06, y * 1.05]), mixc(sk[0], INKY, 0.4)); q.poly(shape, (x, y) => sk[clamp(step(lit(x / 22, y / 27) + 0.05), 1, 4)]);
    for (const s of [-1, 1]) q.E('#e8604e', s * 11, 6, 5, 3.6, hot ? 0.7 : 0.4); q.R(sk[2], 0, 18, 1, 4);
    // eyes under heavy brows
    for (const s of [-1, 1]) {
      if (m === 'happy') { for (let x = -4; x <= 4; x++) q.R(INKY, s * 8 + x, -5 + x * x / 7, 1, 2); } else if (m === 'wince') { for (let k = 0; k < 7; k++) { q.R(INKY, s * (4 + k), -3 - k * 0.42, 1, 2); q.R(INKY, s * (4 + k), -3 + k * 0.42, 1, 2); } }
      else { q.E(INKY, s * 8, -2, 6, m === 'smug' ? 3.6 : 5); q.E('#fff8ee', s * 8, -2, 5, m === 'smug' ? 2.6 : 4); if (m === 'smug') q.R(sk[2], s * 8 - 5, -6, 11, 3); }
      const up = { calm: 0, happy: -3, annoyed: 1, furious: 2, wince: -1, smug: s > 0 ? -4 : 0 }[m], tilt = { calm: 0.1, annoyed: -0.35, furious: -0.6, wince: 0.4 }[m] || 0.15;
      for (let k = 0; k < 12; k++) { const x = s * (3 + k), y = -10 + up + k * tilt * (k > 8 ? 0.4 : 1) + (k > 8 ? tilt * 4.6 : 0); q.R(hr[k < 4 ? 2 : 1], x, y, 1, 4 - (k > 8 ? 1 : 0)); }
    }
    // nose, the famous small moustache, mouth
    q.ball(0, 5, 4.5, 4.5, ramp(hot ? '#e0604e' : '#e8a080'), { line: null }); q.tube([[-2, -6], [2, -6], [3, 5], [-3, 5]], sk); q.E(sk[5], -2, 3, 1.4, 1); q.R(sk[1], -4, 8, 3, 1); q.R(sk[1], 2, 8, 3, 1);
    const open = m === 'happy' || hot;
    if (open) { const pts = m === 'happy' ? curve([[-10, 11], [0, 13], [10, 11], [7, 19], [0, 21], [-7, 19]]) : curve([[-8, 13], [0, 11], [8, 13], [9, 19], [0, 18], [-9, 19]]); q.poly(pts.map(([x, y]) => [x * 1.14, (y - 15) * 1.2 + 15]), INKY); q.poly(pts, '#5a1828'); q.each(-9, 11, 9, 14, (x, y) => (q.has(x, y) && q.d[(y + q.oy) * q.w + x + q.ox] === u32('#5a1828') ? '#fff4e4' : null)); if (m === 'happy') q.E('#e06a6a', 0, 19, 4, 1.5); }
    else for (let x = -6; x <= 6; x++) q.R('#8a3038', x, { calm: 14, annoyed: 13 + x * x / 14, wince: 14 + (x & 2 ? 1 : 0), smug: 15 - (x > 0 ? x * 0.5 : 0) }[m], 1, 2);
    for (const s of [-1, 1]) q.rope(bend([[s, 9], [s * 6, 10], [s * 11, 8 + (m === 'furious' ? -3 : 0)]]), 2.4, 1, hr, { k: 0 });
    // the hat, cocked, with a feather
    const h = curve([[-34, -14], [-20, -20], [0, -13], [20, -20], [34, -14], [22, -32], [0, -38], [-22, -32]]); q.poly(h.map(([x, y]) => [x * 1.03, (y + 25) * 1.09 - 25]), INKY); q.poly(h, (x, y) => hat[clamp(step(lit(x / 34, (y + 24) / 15)) + 1, 1, 5)]);
    q.poly(curve([[-34, -14], [-20, -20], [0, -13], [20, -20], [34, -14], [20, -23], [0, -17], [-20, -23]]), o[4]); q.rope(bend([[10, -20], [20, -32], [32, -40], [38, -34]]), 5, 3, ramp('#f4f0f0'), { hair: 1.6 }); q.ball(11, -21, 3.4, 3.4, ramp(RED), { line: INKY });
    q.outline(); p.draw(q, -42, -48);
  }), MOODS.map((e, n) => [e, 0, 0, n * PH, PH, PH]));
  tex(S, 'brb_ppup', 4, 4, p => { p.R('#120a18', 0, 0, 3, 4); p.R('#ffffff', 0, 0, 1, 1); });
}

// ---------- the people in line, small, before and after ----------
export const LW = 56, LH = 100;
function lineTex(S, i) {
  const f = FOLK[i], sk = ramp(f.skin), hr = ramp(f.hair), mini = (p, y) => { for (const s of [-1, 1]) { p.E('#fffaf0', s * 4, y, 2.6, 2.6); p.R(INKY, s * 4 - 1, y - 1, 2, 3); } p.ball(0, y + 5, 3, 2.8, ramp(mixc(f.skin, '#f08a70', 0.4))); };
  tex(S, 'brb_line_' + i, LW, LH, p => {
    p.at(28, 97); const c = ramp(f.coat), t = ramp(f.trim); for (const s of [-1, 1]) p.ball(s * 8, -2, 7, 4, ramp(BOOT)); for (const s of [-1, 1]) p.rope([[s * 14, -54], [s * 19, -40], [s * 18, -22]], 6, 5, c, { k: s > 0 ? -1 : 0 }); p.outline();
    p.tube([[-11, -60], [11, -60], [17, -50], [21, -4], [-21, -4], [-17, -50]], c, 0, (x, y) => ((x + 50) % 9 < 1 && y > -34 ? -1 : 0)); p.R(t[4], -2, -40, 3, 36); p.R(t[1], 1, -40, 1, 36); fur(p, 0, -5, 20, 3, ramp('#8a5a3c'), i); p.outline();
    p.ball(0, -68, 13, 14, sk); mini(p, -70);
    const b = { broom: [20, 19], fall: [12, 32], cloud: [20, 20], braids: [14, 26], spikes: [21, 18], fork: [15, 30], chops: [22, 15], swoosh: [13, 28] }[f.beard];
    p.each(-26, -68, 26, -20, (x, y) => { const q = (x / b[0]) ** 2 + ((y + 58) / (y > -58 ? b[1] : 10)) ** 2; if (q > 1 - hash(Math.floor((x + 40) / 3), i) * 0.3 || (y < -61 && Math.abs(x) < 9) || (f.beard === 'fork' && y > -48 && Math.abs(x) < (y + 48) * 0.35)) return null; return hr[step(lit(x / b[0], (y + 58) / b[1]) + (hash(Math.floor((x + 40) / 2), Math.floor(y / 9)) - 0.5) * 0.9)]; });
    p.R('#5a1828', -3, -57, 6, 2); p.ball(0, -64, 3.4, 3, ramp(mixc(f.skin, '#f08a70', 0.4)));
    if (f.hat === 'tall') p.tube([[-13, -78], [13, -78], [16, -95], [-16, -95]], ramp(f.felt), 0, (x, y) => (hash(x, y >> 2) > 0.7 ? -1 : 0)); else { p.ball(0, -83, 13, 11, ramp(f.felt)); fur(p, 0, -79, 15, 4, ramp('#8a5a3c'), i); }
    p.outline(); p.R('#ffffff', -7, f.hat === 'tall' ? -96 : -94, 8, 2);
  });
  tex(S, 'brb_west_' + i, LW, LH, p => {
    p.at(28, 97); const c = ramp(f.west), v = ramp(f.vest), w = ramp('#f0ece8'); for (const s of [-1, 1]) { p.tube([[s * 7 - 5, -28], [s * 7 + 5, -28], [s * 7 + 4, -3], [s * 7 - 4, -3]], w, s > 0 ? -1 : 0); p.ball(s * 9, -2, 7, 3.5, ramp(BOOT)); p.R(GOLDEN, s * 9 - 1, -4, 3, 2); } p.outline();
    for (const s of [-1, 1]) { p.rope([[s * 12, -52], [s * 18, -40], [s * 17, -26]], 5, 4.6, c, { k: s > 0 ? -1 : 0 }); p.ball(s * 17, -24, 5.5, 3.5, v); } p.tube([[-10, -58], [10, -58], [14, -50], [13, -36], [19, -18], [-19, -18], [-13, -36], [-14, -50]], c); p.tube([[-5, -56], [5, -56], [6, -20], [-6, -20]], v); for (let y = -44; y < -22; y += 6) p.R(GOLDEN, -1, y, 2, 2); p.ball(0, -52, 5, 6, w, { line: '#7a7490' }); p.outline();
    p.ball(0, -68, 12, 14, sk); mini(p, -69); for (let x = -5; x <= 5; x++) p.R(INKY, x, -58 - x * x / 12, 1, 1); for (const s of [-1, 1]) for (let k = 3; k >= 0; k--) p.ball(s * 14, -76 + k * 6, 4.6, 3.8, ramp('#ece6e4'), { line: '#8a7a98' });
    const h = curve([[-22, -78], [-10, -81], [0, -77], [10, -81], [22, -78], [10, -91], [-10, -91]]); p.poly(h, (x, y) => ramp(['#26466a', '#7a2a3a', '#3a344c'][i % 3])[step(lit(x / 22, (y + 84) / 8))]); p.poly([[-22, -78], [0, -76], [22, -78], [0, -79]], GOLDEN); p.outline();
  });
}

// ---------- tools, and what lives in a beard ----------
export const FINDS = ['cat', 'bird', 'pie', 'hog', 'samovar'], FD = 46;
function toolTex(S) {
  // half a pair of shears; the pin is at 34,12 and the blade points right
  tex(S, 'brb_shear', 84, 30, p => { p.at(34, 12); const st = ramp('#b8c4d8'), br = ramp('#e0a83c');
    p.poly([[-4, -5], [10, -6], [46, -1], [48, 1], [8, 4], [-4, 4]], (x, y) => (y < -4 + x * 0.09 ? st[5] : y < -1 ? st[4] : y < 1 ? st[3] : st[1])); p.rope(bend([[-2, 0], [-14, 3], [-20, 6]]), 4, 3.4, br);
    p.each(-34, -6, -14, 17, (x, y) => { const d = Math.hypot((x + 24) / 1.15, y - 7), a = lit((x + 24) / 9, (y - 7) / 8); return d < 8.5 && d > 4.6 ? br[step(a + (d > 7 ? 0 : -0.2))] : null; }); p.outline(); p.ball(0, 0, 3, 3, br, { line: INKY }); });
  tex(S, 'brb_brush', 66, 66, p => { p.at(33, 33); p.each(-32, -32, 32, 32, (x, y) => { const d = Math.hypot(x, y), a = Math.floor((Math.atan2(y, x) + 3.15) * 4.46); return Math.abs(d - 17) < 1 && a % 2 ? '#ffffff' : null; }); });
  tex(S, 'brb_zone', 50, 50, p => { p.at(25, 25); p.each(-24, -24, 24, 24, (x, y) => { const d = Math.hypot(x, y), a = Math.floor((Math.atan2(y, x) + 3.15) * 2.55); return a % 2 && d > 18 && d < 23 ? (d > 19 && d < 22 ? '#ff5a4a' : INKY) : null; }); });
  tex(S, 'brb_wide', 66, 66, p => { p.at(33, 33); p.each(-32, -32, 32, 32, (x, y) => { const d = Math.hypot(x, y); return d > 25 && d < 31 ? (d > 29 ? '#ffd75e' : '#fff6d0') : null; }); });
  tex(S, 'brb_finds', FD * FINDS.length, FD, p => FINDS.forEach((k, n) => {
    const q = new Pix(FD, FD).at(23, 25);
    if (k === 'cat') { const r = ramp('#e8984a'); for (const s of [-1, 1]) q.poly([[s * 14, -4], [s * 13, -19], [s * 3, -11]], r[s < 0 ? 4 : 2]); for (const s of [-1, 1]) q.poly([[s * 12, -8], [s * 11, -15], [s * 6, -11]], '#f0a0a0'); q.ball(0, 0, 16, 12.5, r); for (const x of [-5, 0, 5]) q.R(r[1], x, -11, 2, 5); for (const s of [-1, 1]) { q.R(r[1], s * 14 - 1, 0, 4, 1); q.R(r[1], s * 14 - 1, 3, 3, 1); q.E(INKY, s * 7, -1, 4, 4); q.E('#c8f078', s * 7, -1, 3, 3); q.R(INKY, s * 7, -3, 1, 5); } q.ball(-3, 6, 4, 3.4, ramp('#fff0dc')); q.ball(3, 6, 4, 3.4, ramp('#fff0dc')); q.R('#e06a7a', -1, 3, 3, 2); for (const s of [-1, 1]) q.ball(s * 9, 14, 5, 4, ramp('#fff0dc'), { line: INKY }); }
    if (k === 'bird') { const r = ramp('#4a5a8a'); q.rope([[8, 6], [20, 12]], 5, 3, r); q.ball(0, 2, 13, 12, r); q.ball(-3, 7, 8, 7, ramp('#f0b0a0')); q.ball(-4, -9, 9, 8.5, r); q.poly([[-12, -11], [-22, -7], [-12, -5]], '#f0b83c'); q.E('#ffffff', -6, -11, 3, 3); q.R(INKY, -8, -12, 2, 3); q.ball(6, 3, 8, 6, r, { k: -1, line: r[0] }); q.poly([[-4, -17], [0, -23], [2, -16]], r[3]); }
    if (k === 'pie') { const r = ramp('#d8923c'); q.poly([[-18, 0], [18, 0], [13, 13], [-13, 13]], (x, y, u) => ramp('#9a6a8a')[step(lit(u, 0)) - ((x + 40) % 6 < 1 ? 1 : 0)] || '#5a3a5a'); q.ball(0, 0, 19, 8, r); for (let x = -18; x <= 18; x += 5) q.ball(x, 2, 3.4, 3, r, { line: r[1] }); for (const x of [-6, 0, 6]) q.R(r[0], x, -5, 2, 3); for (const x of [-7, 3]) for (let y = -8; y > -20; y--) q.R('#ffffff', x + Math.sin(y * 0.7) * 2, y, 2, 1); }
    if (k === 'hog') { const r = ramp('#7a5a4a'); q.each(-21, -18, 21, 14, (x, y) => { const a = Math.atan2(y, x), d = Math.hypot(x / 1.15, y) + (Math.floor(a * 6) % 2 ? 2.5 : 0); return d < 17 && y < 11 ? r[step(lit(x / 20, y / 16) + (hash(Math.floor(a * 12), Math.floor(d / 4)) - 0.5))] : null; }); q.ball(0, 4, 10, 8, ramp('#f0c8a0')); q.ball(0, 5, 3, 2.6, ramp('#4a3040')); for (const s of [-1, 1]) { q.R(INKY, s * 5 - 1, 0, 3, 3); q.R('#ffffff', s * 5 - 1, 0, 1, 1); q.E('#f08a80', s * 7, 5, 2, 1.4); } }
    if (k === 'samovar') { const r = ramp('#e8b03c'); q.tube([[-8, 10], [8, 10], [12, 16], [-12, 16]], r); q.ball(0, 0, 13, 12, r); q.tube([[-8, -14], [8, -14], [10, -9], [-10, -9]], r); q.ball(0, -17, 5, 4, r); q.ball(0, 4, 3, 3, r, { line: r[0] }); q.R(r[1], -1, 7, 3, 5); for (const s of [-1, 1]) q.ball(s * 15, -2, 3, 5, ramp('#3a2c34')); q.R('#ffffff', -7, -6, 2, 5); }
    q.outline(); p.draw(q, n * FD, 0);
  }), FINDS.map((e, n) => [e, 0, n * FD, 0, FD, FD]));
  // small things: a wig for each person served, a face for Peter's patience, keys, flame, streaks of wind
  tex(S, 'brb_pip', 30, 13, p => { for (const [x, a, b] of [[7, '#7f86a8', '#5f6488'], [22, '#fff4e0', '#ffd75e']]) { p.at(x, 6); p.E(INKY, 0, 0, 5.6, 5.4); for (const [u, v, q] of [[-3, 1, 2.2], [3, 1, 2.2], [0, -1, 3.4]]) p.E(a, u, v, q, q); p.R(b, -4, -4, 9, 2); p.R(INKY, 0, 1, 1, 3); } }, [['off', 0, 0, 0, 15, 13], ['on', 0, 15, 0, 15, 13]]);
  tex(S, 'brb_temper', 34, 16, p => { for (const [x, a, h] of [[8, '#f0b490', '#4a3444'], [25, '#6a5a78', '#453a56']]) { p.at(x, 8); p.E(INKY, 0, 1, 7, 7); p.E(a, 0, 1, 5.6, 5.8); p.poly([[-8, -3], [0, -8], [8, -3], [0, -2]], INKY); p.poly([[-6, -3], [0, -7], [6, -3], [0, -3]], h); p.R(INKY, -3, 0, 2, 2); p.R(INKY, 2, 0, 2, 2); p.R(INKY, -4, 3, 9, 1); } p.at(25, 8); for (let k = -5; k <= 5; k++) { p.R('#ff6a5a', k, k, 2, 1); p.R('#ff6a5a', k, -k, 2, 1); } }, [['on', 0, 0, 0, 17, 16], ['off', 0, 17, 0, 17, 16]]);
  tex(S, 'brb_key', 34, 17, p => { for (const [x, s] of [[8, 1], [25, -1]]) { p.at(x, 8); p.ball(0, 0, 7, 7, ['#c8a878', '#d8b888', '#f0dcb4', '#fff4d8', '#fff4d8', '#ffffff'], { n: 5, line: INKY }); p.poly([[-4 * s, 0.5], [2 * s, -4], [2 * s, 5]].sort((a, b) => a[0] - b[0]), INKY); } }, [['l', 0, 0, 0, 17, 17], ['r', 0, 17, 0, 17, 17]]);
  for (const [n, c, l] of [[0, '#7a4a38', '#a8684a'], [1, '#ffc84a', '#fff0b0']]) tex(S, 'brb_sign_' + n, 132, 42, p => { p.R(INKY, 0, 4, 131, 38); p.each(1, 5, 129, 40, (x, y) => (y === 5 ? l : y % 12 === 4 ? mixc(c, INKY, 0.4) : hash(Math.floor(x / 14), y) > 0.86 ? mixc(c, INKY, 0.16) : c)); for (const x of [4, 125]) p.R(INKY, x, 8, 2, 2); for (let x = 0; x < 131; x++) { const h = 2 + noise(x, n + 3, 11) * 4; p.R(h > 4 ? '#ffffff' : '#dcecf4', x, 5 - h, 1, h); } });
  for (let k = 0; k < 4; k++) tex(S, 'brb_flame_' + k, 16, 24, p => { p.at(8, 22); for (const [w, h, c] of [[6, 20, '#e8582c'], [4.4, 15, '#ffa030'], [2.6, 9, '#fff0a0']]) p.each(-8, -h, 8, 0, (x, y) => { const t = -y / h; return Math.abs(x - Math.sin(t * 5 + k * 1.57) * 2 * t) < w * Math.sqrt(Math.max(0, 1 - t)) * (0.7 + t * 0.6) ? c : null; }); });
  tex(S, 'brb_gust', 90, 3, p => { p.each(0, 0, 90, 3, (x, y) => (y === 1 || (x > 20 && x < 60 && y === 0) ? '#ffffff' : null)); });
  for (let k = 0; k < 2; k++) tex(S, 'brb_sleigh_' + k, 76, 32, p => {
    p.at(0, 30); const h = ramp('#7a4a3a'); for (const [x, s] of [[54, 1], [58, -1], [43, -1], [47, 1]]) p.rope([[x, -11], [x + (k ? 4 : -3) * s, -1]], 1.8, 1.2, h); p.ball(51, -14, 10, 5.4, h); p.rope([[59, -16], [65, -24]], 4, 3, h); p.ball(68, -24, 5, 3, h); p.rope([[42, -15], [36, -8]], 2, 1.4, ramp('#3a2830'));
    p.rope(bend([[4, 0], [30, 0], [38, -4]]), 1.4, 1.2, ramp('#4a3040')); p.poly([[4, -14], [8, -4], [32, -4], [36, -12], [28, -8], [14, -9]], (x, y) => ramp('#c83c4c')[y < -9 ? 4 : 3]); p.ball(17, -14, 5.5, 7, ramp('#4a7ab0')); p.ball(17, -23, 3.6, 3.6, ramp('#f0b490')); p.ball(17, -26, 4.4, 2.6, ramp('#6a4a3a')); p.R('#4a3040', 34, -14, 12, 1); p.outline(); });
}

// ---------- the place ----------
const SKY = ['#2c7f98', '#3f93a4', '#5aa8ae', '#7fbdb6', '#a8cfba', '#d2dcb8', '#f4e2ac', '#ffd592', '#ffc286'];
const SNOWY = ['#6f97c0', '#8fb4d2', '#aecde0', '#c9e0ea', '#e2f0f2', '#fbfbf2', '#fff2d2'];
const ICE = ['#3f8fa8', '#5fb0bf', '#86ccd0', '#b4e4de', '#e6f8ee'];
export function skyTex(S) {
  return tex(S, 'brb_sky', 480, 270, p => {
    // a cold green sky, gold where the low sun is
    p.each(0, 0, 479, 150, (x, y) => { const sun = Math.max(0, 1 - Math.hypot((x - 40) / 260, (y - 116) / 90)), t = y / 128 * 7.2 + sun * 2.2 + (noise(x, y * 3, 46) - 0.5) * 0.9; const c = noise(x * 0.5, y * 3.4 + 90, 24) * 0.65 + noise(x, y * 5, 13) * 0.35; if (c > 0.63 && y < 112) return c > 0.72 ? mixc('#ffe9c4', SKY[clamp(Math.floor(t), 0, 8)], 0.25) : mixc('#f6cfae', SKY[clamp(Math.floor(t), 0, 8)], 0.45); return SKY[clamp(Math.floor(t), 0, 8)]; });
    for (const [q, a] of [[30, 0.16], [21, 0.22], [13, 0.35]]) p.E('#fff6cc', 24, 92, q, q, a); p.E('#fffbe6', 24, 92, 8, 8);
    // rows of far roofs
    const row = (y0, wall, roof, lamp, seed, h) => { for (let x = -6; x < 480;) { const w = 14 + Math.floor(hash(x, seed) * 22), t = Math.floor(h * (0.5 + hash(x, seed + 1) * 0.6)), y = y0 - t; p.R(wall, x, y, w, t); p.R(mixc(wall, '#2a4a70', 0.25), x + w - 3, y, 3, t); p.poly([[x - 1, y + 1], [x + 3, y - 5], [x + w - 4, y - 5], [x + w + 1, y + 1]], roof); p.R('#fffaf0', x + 3, y - 5, w - 8, 2); if (hash(x, seed + 2) > 0.4) { p.R(mixc(wall, '#5a3a4a', 0.4), x + w - 8, y - 11, 4, 7); p.R('#ffffff', x + w - 8, y - 12, 4, 1); } for (let a = x + 3; a < x + w - 4; a += 5) for (let b = y + 4; b < y0 - 3; b += 6) p.R(hash(a, b) > 0.45 ? lamp : mixc(wall, '#2a4a70', 0.45), a, b, 2, 3); x += w; } };
    row(128, '#8fb8b4', '#c4dcd4', '#f6e2a4', 3, 22);
    // the fortress across the river, with a golden needle
    const g = ramp('#f2be3c'), W = ramp('#f2d9a4'), needle = (x, y0, y1, w) => { for (let y = y0; y < y1; y++) { const q = Math.max(0.5, (y - y0) / (y1 - y0) * w); for (let i = -Math.ceil(q); i < q; i++) p.set(x + i, y, g[i < -q * 0.3 ? 5 : i < q * 0.3 ? 4 : 2]); } };
    p.tube([[84, 104], [150, 104], [150, 134], [84, 134]], W, 0); for (let x = 88; x < 148; x += 8) { p.R('#fffaf0', x, 106, 2, 26); p.R('#4a7a94', x + 4, 111, 3, 9); p.R('#ffe6a0', x + 4, 111, 1, 9); } p.poly([[81, 105], [90, 97], [144, 97], [153, 105]], (x, y) => (y < 100 ? '#ffffff' : '#c4dce4'));
    p.tube([[108, 76], [128, 76], [130, 106], [106, 106]], W); p.R('#ffffff', 105, 88, 26, 2); p.tube([[111, 62], [125, 62], [127, 77], [109, 77]], W); p.E('#4a7a94', 118, 70, 3, 4); p.E('#fff4d0', 117.5, 69, 1.6, 2.2); p.ball(118, 60, 8.5, 6, g); needle(118, 14, 56, 4.4); p.ball(118, 13, 2, 2, g);
    p.R('#fffaf0', 104, 92, 28, 1); p.poly([[60, 124], [168, 124], [174, 136], [54, 136]], (x, y) => ['#c88a6a', '#b87860', '#a86a5a'][(y + (x >> 3)) % 3]); p.R('#ffffff', 60, 122, 108, 3);
    // the shipyard's tower on the other side
    p.tube([[262, 98], [312, 98], [312, 132], [262, 132]], ramp('#f0c060')); for (let x = 265; x < 310; x += 7) p.R('#fffaf0', x, 100, 2, 32); p.R('#ffffff', 260, 95, 54, 4); p.tube([[278, 78], [296, 78], [297, 97], [277, 97]], ramp('#f4dca4')); p.R('#ffffff', 275, 77, 24, 3); p.ball(287, 74, 8, 5, g); needle(287, 47, 72, 3.4); p.poly([[281, 48], [294, 48], [291, 51], [283, 51]], g[4]);
    // a warship on the stocks
    const wd = ramp('#a86a3e'); for (const [x, h] of [[18, 62], [40, 52], [61, 66]]) { p.R(wd[1], x, h, 2, 60); p.R(wd[4], x, h, 1, 60); p.R(wd[2], x - 9, h + 12, 20, 1); p.R('#ffffff', x - 9, h + 11, 20, 1); p.R(wd[2], x - 7, h + 26, 16, 1); for (let k = 0; k < 14; k++) { p.set(x - 9 + k * 0.6, h + 12 + k * 3, wd[1]); p.set(x + 10 - k * 0.6, h + 12 + k * 3, wd[1]); } }
    p.poly(curve([[-6, 104], [14, 110], [54, 110], [78, 98], [74, 118], [60, 131], [4, 131], [-8, 120]], 5), (x, y) => (y < 112 && x > 58 ? wd[4] : (y % 5 === 0 ? wd[1] : (x + (y % 10 > 4 ? 6 : 0)) % 13 === 0 ? wd[1] : wd[x < 30 ? 3 : 2]))); for (let x = 6; x < 60; x += 11) { p.R(wd[0], x, 115, 5, 5); p.R('#ffd98a', x, 115, 5, 1); } p.R('#f2c84c', -4, 111, 74, 2); for (let x = -2; x < 84; x += 14) { p.R(wd[0], x, 100, 1, 34); p.R(wd[1], x - 3, 126, 9, 1); }
    row(134, '#d8a468', '#f0ece0', '#fff0b0', 8, 11);
    // the frozen river
    p.each(0, 132, 479, 156, (x, y) => { const c = Math.abs(noise(x, y * 3, 21) - 0.5) < 0.022, sp = Math.abs(x - 118 - Math.sin(y) * 2) < 3 || Math.abs(x - 287 - Math.sin(y) * 2) < 2; return y < 134 + noise(x, 1, 9) * 3 ? '#f4faf4' : sp && y < 150 ? '#ffe08a' : c ? '#f4fff8' : ICE[clamp(Math.floor(1.4 + (y - 132) / 13 + (noise(x, y * 4, 17) - 0.5) * 2.4 + (x < 170 ? 0.7 : 0)), 0, 4)]; });
    // snow, rising toward us in soft drifts
    p.each(0, 144, 479, 269, (x, y) => { const top = 153 + Math.sin(x / 47) * 3 + noise(x, 5, 14) * 5; if (y < top) return null; if (y < top + 2) return '#ffffff'; const l = noise(x, y * 2.6, 58) * 0.6 + noise(x + 300, y * 3, 21) * 0.4, sh = noise(x, y * 2.6 + 6, 58) * 0.6 + noise(x + 300, y * 3 + 7, 21) * 0.4; return SNOWY[clamp(Math.floor(3.5 + (l - sh) * 9 + (l - 0.5) * 3 - (x > 330 ? 0.7 : 0) - (y > 232 ? 0.8 : 0)), 0, 6)]; });
    // a trodden way from the line to the chair and on to the gate
    p.each(0, 196, 479, 250, (x, y) => { const m = 220 + Math.sin(x / 60) * 4, d = Math.abs(y - m) / 17 + (noise(x, y * 2, 9) - 0.5) * 0.9; return d < 0.75 ? (hash(x >> 2, y >> 1) > 0.82 ? '#8fa8c4' : d < 0.45 ? '#b4c4d6' : '#c8d8e4') : null; });
    for (let k = 0; k < 26; k++) { const x = hash(k, 7) * 480, y = 168 + hash(k, 8) * 34; p.E('#9dbdd6', x, y, 2.4, 1); p.R('#ffffff', x - 2, y - 2, 4, 1); }
    // little fir trees in tubs, dressed with snow
    for (const [x, y] of [[146, 176], [306, 178]]) { p.tube([[x - 5, y - 6], [x + 5, y - 6], [x + 4, y], [x - 4, y]], ramp('#a8583c')); for (let k = 0; k < 3; k++) { p.poly([[x, y - 34 + k * 7], [x + 6 + k * 3, y - 19 + k * 7], [x - 6 - k * 3, y - 19 + k * 7]], (a, b, u) => ramp('#2f7a62')[step(lit(u, 0))]); for (let q = -5 - k * 3; q < 5 + k * 3; q += 3) p.R('#ffffff', x + q, y - 20 + k * 7 + (q & 1), 2, 1); } }
  });
}
export const GATE = 432;      // the middle of the way out
function placeTex(S) {
  // what is seen through the gate: a street of the new town
  tex(S, 'brb_street', 74, 140, p => {
    p.each(0, 0, 73, 139, (x, y) => (y < 74 ? ['#ffd592', '#ffe0a4', '#ffecc0'][clamp(Math.floor(y / 26 + noise(x, y * 3, 12)), 0, 2)] : SNOWY[clamp(Math.floor(4.4 - Math.abs(x - 37) / 18 + (noise(x, y * 2, 13) - 0.5) * 2), 0, 6)]));
    for (const s of [0, 1]) for (let k = 0; k < 3; k++) { const w = 26 - k * 7, h = 92 - k * 20, x = s ? 74 - w - k * 0 : 0, y = 96 - k * 8 - h + 12, c = ramp([['#e0b060', '#c8785a', '#8ab0b0'], ['#c87a5c', '#e8c47a', '#9ab8c0']][s][k]), X = s ? 74 - 26 + k * 9 - 2 : 26 - 9 * k - w + 0; const xx = s ? 48 + (0) - k * -0 - k * 0 : 0; void X; void xx; p.R(c[s ? 3 : 2], s ? 48 - k * 7 : k ? 26 + (k - 1) * 7 : 0, y, k ? 7 : 26, h); p.R('#ffffff', s ? 47 - k * 7 : k ? 26 + (k - 1) * 7 : 0, y - 3, k ? 8 : 27, 3); for (let b = y + 7; b < y + h - 12; b += 13) for (let a = 3; a < (k ? 6 : 24); a += 7) p.R(hash(a + s * 40, b + k) > 0.35 ? '#fff0a8' : '#5a6a8a', (s ? 48 - k * 7 : k ? 26 + (k - 1) * 7 : 0) + a - (k ? 1 : 0), b, k ? 2 : 4, 7); }
  });
  tex(S, 'brb_gate', 120, 226, p => {      // the way through is x 24..94
    const br = ramp('#b8523e'), st = ramp('#ece0d0'), brick = (x, y, u, d = 0) => { const row = Math.floor(y / 5), j = (x + (row % 2) * 5) % 10; return y % 5 === 4 || j === 9 ? br[1] : br[clamp(step(lit(u, -0.1)) + d + (hash(Math.floor((x + (row % 2) * 5) / 10), row) > 0.7 ? -1 : 0), 0, 5)]; };
    p.each(0, 34, 119, 120, (x, y) => { const d = Math.hypot((x - 59) / 36, (y - 96) / 40); return (y < 96 && d < 1) || (y >= 96 && Math.abs(x - 59) < 35) ? null : brick(x, y, 0.1); });
    for (let a = 0; a <= 16; a++) { const t = Math.PI * (1 + a / 16), x = 59 + Math.cos(t) * 40, y = 96 + Math.sin(t) * 44; p.ball(x, y, 5.6, 5.6, a % 2 ? st : ramp('#d0bcb0'), { n: 4, line: INKY }); }
    for (const [x0, x1] of [[0, 24], [94, 119]]) { p.poly([[x0, 40], [x1, 40], [x1, 220], [x0, 220]], (x, y, u) => brick(x, y, u)); for (const y of [92, 132, 172]) { p.R(INKY, x0, y - 1, x1 - x0 + 1, 9); p.tube([[x0, y], [x1 + 1, y], [x1 + 1, y + 7], [x0, y + 7]], st); } p.tube([[x0 - 2, 212], [x1 + 3, 212], [x1 + 4, 226], [x0 - 4, 226]], st); p.R(INKY, x0, 211, x1 - x0 + 1, 1); p.each(x0 - 3, 214, x1 + 4, 226, (x, y) => (y > 219 - noise(x, 3, 7) * 7 ? SNOWY[4 + (y & 1)] : null)); }
    p.R(INKY, 0, 30, 120, 9); p.tube([[0, 31], [120, 31], [120, 38], [0, 38]], st); for (let x = 2; x < 118; x += 9) { p.R(INKY, x - 1, 20, 8, 11); p.ball(x + 2.5, 25, 3, 5.5, st, { n: 4 }); } p.R(INKY, 0, 14, 120, 7); p.tube([[0, 15], [120, 15], [120, 20], [0, 20]], st);
    // a gold crown over the arch
    p.ball(59, 50, 14, 9, ramp('#2f6b8a'), { n: 3, line: INKY }); p.poly([[50, 55], [48, 45], [54, 50], [59, 43], [64, 50], [70, 45], [68, 55]], (x, y) => ramp('#f2c44c')[y < 50 ? 5 : 3]);
    for (let x = 0; x < 120; x++) { const h = 5 + noise(x, 1, 13) * 8, i = noise(x, 9, 5) > 0.62 ? 6 * noise(x, 3, 3) : 0; p.R('#ffffff', x, 15 - h, 1, 4); p.R('#e2f0f2', x, 19 - h, 1, h - 3 + i); }
    p.outline(INKY); });
  tex(S, 'brb_bar', 82, 12, p => { p.at(8, 6); for (let x = -4; x < 72; x++) { const c = ramp(Math.floor((x + 5) / 9) % 2 ? '#f4eee6' : '#d23c44'); for (let y = -2; y <= 2; y++) p.set(x, y, c[y < -1 ? 5 : y < 1 ? 3 : 2]); } p.ball(0, 0, 4.4, 4.4, ramp('#4a4a68')); p.outline(); });
  // the big chair
  tex(S, 'brb_chair', 196, 190, p => {
    p.at(98, 20); const g = ramp('#e8b03c'), v = ramp('#b02a4a');
    const back = curve(both([[0, -10], [30, -12], [58, -2], [80, -8], [90, 10], [80, 40], [84, 90], [80, 170]]), 5);
    p.poly(back, (x, y) => g[step(lit(x / 92, (y - 70) / 110))]); p.poly(back.map(([x, y]) => [x * 0.88, (y - 80) * 0.9 + 80]), INKY);
    p.poly(back.map(([x, y]) => [x * 0.86, (y - 80) * 0.885 + 80]), (x, y) => { const a = ((x + 200 + (Math.floor((y + 40) / 20) % 2) * 12) % 24) - 12, b = ((y + 40) % 20) - 10; return v[clamp(step(lit(a / 17, b / 14) - 0.1) + (x > 40 ? -1 : 0), 0, 4)]; });
    for (let y = -10; y < 170; y += 20) for (let x = -96; x < 96; x += 24) { const X = x + (Math.floor((y + 40) / 20) % 2) * 12 + 4; if (Math.abs(X) < 66 && y > 0) p.ball(X, y + 10, 2, 2, g); }
    for (const s of [-1, 1]) { p.ball(s * 81, -10, 8, 8, g, { line: INKY }); p.ball(s * 92, 92, 12, 9, v, { line: INKY, k: s > 0 ? -1 : 0 }); p.tube([[s * 92 - 8, 100], [s * 92 + 8, 100], [s * 92 + 7, 170], [s * 92 - 7, 170]], g); }
    p.ball(0, -10, 13, 8, g, { line: INKY }); p.ball(0, -10, 5, 4, ramp('#3a9ad0'), { line: INKY }); p.outline();
  });
  // the barber's table: wig on a stand, powder, brush, glass bottles, a mirror
  tex(S, 'brb_table', 136, 104, p => {
    p.at(0, 50); const w = ramp('#e8e2e8'), c = ramp('#3a7a94'), g = ramp('#e8b03c'), wood = ramp('#8a5238');
    p.tube([[23, -22], [27, -22], [29, 0], [21, 0]], wood); p.ball(25, -30, 10, 12, ramp('#d8b48c')); for (const s of [-1, 1]) for (let k = 3; k >= 0; k--) p.ball(25 + s * 11, -32 + k * 7, 6, 4.6, w, { line: '#8a7a98' }); for (const x of [-8, 8, 0]) p.ball(25 + x, -40, 7.5, 6, w, { line: '#8a7a98' });
    p.tube([[72, -12], [76, -12], [80, 0], [68, 0]], g); p.ball(74, -26, 13, 15, g, { line: INKY }); p.ball(74, -26, 10, 12, ['#5a9ab0', '#7ab8c4', '#9ad0d4', '#b8e4e0', '#d8f4ec', '#ffffff']); p.poly([[68, -20], [77, -36], [80, -34], [71, -18]], '#f0fffa');
    for (const [x, h, k] of [[98, 13, '#c83c5c'], [109, 18, '#3aa07a'], [119, 11, '#e89a3c']]) { p.tube([[x - 4, -h], [x + 4, -h], [x + 5, 0], [x - 5, 0]], ramp(k)); p.R('#ffffff', x - 3, -h + 2, 1, h - 4); p.R('#f4ecd8', x - 2, -h - 4, 4, 4); }
    p.ball(49, -5, 9, 6, ramp('#f0e4ec'), { line: INKY }); p.ball(49, -10, 6, 4, ramp('#ffffff'), { line: '#8a7a98' });
    p.outline(); p.each(0, 0, 131, 53, (x, y) => (y < 2 ? c[5] : y < 5 ? c[4] : c[clamp(3 + Math.round(Math.sin(x / 5.5 + Math.sin(x / 17) * 2) * 1.2) - (x > 118 ? 1 : 0), 1, 4)])); p.each(0, 7, 131, 10, (x, y) => ((x + y) % 6 < 3 ? g[4] : g[2])); p.R(INKY, 0, -1, 133, 1); p.R(INKY, 132, 0, 1, 53);
  });
}
function heapTex(S) {
  tex(S, 'brb_heap', 130, 74, p => { p.at(65, 72); p.each(-64, -70, 64, 0, (x, y) => { const h = 62 * Math.sqrt(Math.max(0, 1 - (x / 62) ** 2)) * (0.86 + noise(x + 70, 2, 17) * 0.24); return -y < h ? SNOWY[clamp(Math.floor(step(lit(x / 66, y / 70 + 0.25)) + 0.9 + (noise(x + 70, y * 2.4 + 90, 15) - noise(x + 74, y * 2.4 + 104, 15)) * 3.4), 1, 5)] : null; }); p.outline('#7f9cc4'); });
}
// the picture behind the title card and the last screen: the gate, the line and Peter waiting
export function cardTex(S) {
  const key = 'brb_card'; if (S.textures.exists(key)) return key;
  skyTex(S); placeTex(S); peterTex(S); [2, 0, 3, 1].forEach(i => lineTex(S, i));
  const t = S.textures.createCanvas(key, 480, 270), c = t.getContext(), put = (k, x, y, w, h) => { const im = S.textures.get(k).getSourceImage(); if (w) c.drawImage(im, 0, 0, w, h, x, y, w, h); else c.drawImage(im, x, y); };
  put('brb_sky', 0, 0); put('brb_street', GATE - 37, 110); put('brb_gate', GATE - 59, 30); [1, 3, 0, 2].forEach((i, k) => put('brb_line_' + i, -18 + k * 32, 120 + (k % 2) * 3));
  put('brb_cane', 341 - 40, 160); put('brb_parm', 341 - 50, 109); c.save(); c.scale(-1, 1); c.drawImage(S.textures.get('brb_parm').getSourceImage(), -(341 + 50), 109); c.restore(); put('brb_peter', 341 - 60, 81); put('brb_phead', 341 - 42, 39, PH, PH); c.drawImage(S.textures.get('brb_ppup').getSourceImage(), 332, 85); c.drawImage(S.textures.get('brb_ppup').getSourceImage(), 348, 85);
  t.refresh(); return key;
}
const all = (S, fs) => fs.map(f => () => f(S));
// every picture, in small bites, so painting can be spread out behind the title card
export const jobs = S => [...all(S, [placeTex, heapTex, peterTex, toolTex, bits, wigTex]), ...FOLK.flatMap((_, i) => [() => { faceTex(S, i); noseTex(S, i); hatTex(S, i); }, () => { bodyTex(S, i); lineTex(S, i); }, () => beardTex(S, i)])];
export const paintAll = S => jobs(S).forEach(f => f());

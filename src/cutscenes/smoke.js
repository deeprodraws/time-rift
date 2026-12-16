// Smoke, steam, dust, mist, clouds and fireballs for every painted cutscene.
//
// Nothing here is a see-through oval. A cloud of smoke is a heap of rough balls
// ("lobes"). They are dropped into a small height map, so the heap gets one lumpy,
// torn outline, real creases where two billows meet, a lit side and a dark side,
// in five flat colour steps with a little dithering in the joins. Old smoke is
// eaten away by noise, which leaves wisps instead of fading like a ghost.
//
//   plume(c, f, x, y, o)   a rising column: 'chimney' 'city' 'funnel' 'steam'
//   thread(c, f, x, y, o)  the thin twisting smoke of a campfire, a pipe, a cup
//   burst(c, k, x, y, o)   one shot, k 0..1: 'gun' 'cannon' 'blast' 'thud'
//   dust(c, f, x, y, o)    low dust behind feet, hooves and wheels
//   mist(c, f, o)          a flat bank of fog drifting across the picture
//   fire(c, f, x, y, o)    flames to stand at the foot of a column
//   cloud(c, x, y, s, cols, seed)   same call as the old one in core/anime.js
//
// f is the animation beat (12 a second), x y the place it comes out of. Colours
// (cols) run from shade to light, three or more. light is where the light comes
// from: [-1, -1] is up and to the left. Columns repeat after o.life beats with no
// jump. Cost is about 0.1 to 0.6 ms a column a beat, see the numbers in plume().

import { mix, rnd } from '../core/anime.js';

const TAU = Math.PI * 2, STEPS = 5;
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const soft = k => { k = clamp(k); return k * k * (3 - 2 * k); };
const frac = v => v - Math.floor(v);
const lerp = (a, b, k) => a + (b - a) * k;

// ---------------------------------------------------------------- noise and colour

// Tiling value noise, 64 x 64, -1..1: wide lumps with finer ones on top.
const NOISE = (() => {
  const N = new Float32Array(4096);
  for (const [cells, amp, seed] of [[8, 0.6, 3], [16, 0.42, 11], [32, 0.3, 23]]) {
    const r = rnd(seed), g = Array.from({ length: cells * cells }, () => r() * 2 - 1), w = 64 / cells;
    for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) {
      const gx = Math.floor(x / w), gy = Math.floor(y / w), a = soft(x / w - gx), b = soft(y / w - gy);
      const at = (i, j) => g[((gy + j) % cells) * cells + (gx + i) % cells];
      N[y * 64 + x] += amp * lerp(lerp(at(0, 0), at(1, 0), a), lerp(at(0, 1), at(1, 1), a), b);
    }
  }
  return N;
})();
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16 - 0.5);

// Any number of colours from shade to light, stretched over the five steps.
export function ramp(cols) {
  return Array.from({ length: STEPS }, (_, i) => {
    const k = i / (STEPS - 1) * (cols.length - 1), a = Math.min(cols.length - 2, Math.floor(k));
    return mix(cols[a], cols[a + 1], k - a);
  });
}
const pack = h => (255 << 24 | parseInt(h.slice(5, 7), 16) << 16 | parseInt(h.slice(3, 5), 16) << 8 | parseInt(h.slice(1, 3), 16)) >>> 0;

// A table of colours: STEPS of shade by 5 of heat (0 cold smoke .. 4 burning).
const tables = new Map();
function table(cols, glow) {
  const key = cols.join() + '|' + (glow ? glow.join() : '');
  let t = tables.get(key);
  if (!t) {
    const base = ramp(cols), hot = glow && ramp(glow);
    t = new Uint32Array(STEPS * 5);
    for (let h = 0; h < 5; h++) for (let i = 0; i < STEPS; i++)
      t[h * STEPS + i] = pack(hot && h ? mix(base[i], hot[Math.min(STEPS - 1, h - 1 + (i >> 1))], [0, 0.4, 0.68, 0.9, 1][h]) : base[i]);
    if (tables.size > 300) tables.clear();
    tables.set(key, t);
  }
  return t;
}

// ---------------------------------------------------------------- the height map

const MW = 768, MH = 300;
let Z, SH, HT, pad, padC, img, px;      // made the first time anything smokes
function ready() {
  if (Z) return;
  Z = new Float32Array(MW * MH); SH = new Float32Array(MW * MH); HT = new Float32Array(MW * MH);
  pad = document.createElement('canvas'); pad.width = MW; pad.height = MH;
  padC = pad.getContext('2d', { willReadFrequently: true });
  img = padC.createImageData(MW, MH); px = new Uint32Array(img.data.buffer);
}

// Paint a heap of lobes. Each is { x, y, r, z, n, e, b, h }: place, size, how near
// the eye, noise offset, how eaten away (0..1), brighter or darker, heat.
// o: cols, glow, light, rough (edge), flat (squash, under 1 is low and wide),
// crisp (contrast), alpha (one flat strength for the whole heap, never per lobe).
export function heap(c, lobes, o) {
  if (!lobes.length) return;
  ready();
  const flat = o.flat ?? 1, rough = o.rough ?? 0.42, crisp = o.crisp ?? 1, T = table(o.cols, o.glow);
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const l of lobes) {
    const R = l.r * 1.3 + 1, Ry = R * (l.f || flat);
    if (l.x - R < x0) x0 = l.x - R; if (l.x + R > x1) x1 = l.x + R;
    if (l.y - Ry < y0) y0 = l.y - Ry; if (l.y + Ry > y1) y1 = l.y + Ry;
  }
  const m = c.getTransform();
  if (m.a === 1 && m.d === 1 && !m.b && !m.c) {     // leave out whatever is off the canvas
    x0 = Math.max(x0, -m.e - 1); y0 = Math.max(y0, -m.f - 1); x1 = Math.min(x1, c.canvas.width - m.e + 1); y1 = Math.min(y1, c.canvas.height - m.f + 1);
  }
  x0 = Math.floor(x0); y0 = Math.floor(y0);
  const w = Math.min(MW, Math.ceil(x1) - x0), h = Math.min(MH, Math.ceil(y1) - y0);
  if (w < 1 || h < 1) return;
  for (let y = 0; y < h; y++) Z.fill(-1e9, y * MW, y * MW + w);

  let [lx, ly] = o.light ?? [-0.6, -0.8];
  const ll = Math.hypot(lx, ly) || 1; lx /= ll; ly /= ll;
  for (const l of lobes) {
    const cx = Math.round(l.x) - x0, cy = Math.round(l.y) - y0, r = l.r, R = Math.ceil(r * 1.28), fl = l.f || flat, ry = r * fl, RY = Math.ceil(R * fl);
    const e = l.e || 0, n0 = l.n | 0, b = l.b || 0, heat = l.h || 0, inv = 1 / r, invY = 1 / ry, rg = r < 3 ? rough * 0.5 : rough;
    const ya = Math.max(0, cy - RY), yb = Math.min(h - 1, cy + RY), xa = Math.max(0, cx - R), xb = Math.min(w - 1, cx + R);
    for (let y = ya; y <= yb; y++) {
      const dy = (y - cy) * invY, dy2 = dy * dy, row = y * MW, nr = ((y - cy + n0) & 63) << 6;
      for (let x = xa; x <= xb; x++) {
        const dx = (x - cx) * inv, n = NOISE[nr | (x - cx + n0 * 7) & 63], d = (dx * dx + dy2) * (1 + n * rg * 1.6);
        if (d >= 1) continue;
        if (e > 0 && 0.5 + NOISE[nr | ((x - cx >> 1) + n0 * 5) & 63] * 0.8 + (1 - d) * 0.3 < e * 1.35) continue;      // torn away, along the wind
        const nz = Math.sqrt(1 - d), z = l.z + nz * r + n * 1.5, i = row + x;
        if (z <= Z[i]) continue;
        Z[i] = z;
        SH[i] = 0.47 + (dx * lx + dy * ly) * 0.56 * crisp + (nz - 0.7) * 0.2 + n * 0.15 + b;
        HT[i] = heat > 0 ? heat * (0.75 + dy * 0.45 + n * 0.35) : 0;
      }
    }
  }
  // Steps, dither, and a lit or dark rim one pixel wide where the heap meets the air.
  const sx = lx < -0.2 ? -1 : lx > 0.2 ? 1 : 0, rim = o.rim ?? 0.16;
  for (let y = 0; y < h; y++) {
    const row = y * MW;
    for (let x = 0; x < w; x++) {
      const i = row + x;
      if (Z[i] < -1e8) { px[i] = 0; continue; }
      const up = y === 0 || Z[i - MW] < -1e8;
      if (up && (y === h - 1 || Z[i + MW] < -1e8) && (x === 0 || Z[i - 1] < -1e8)) { px[i] = 0; continue; }      // no confetti
      let s = SH[i];
      if (up || (sx && x + sx >= 0 && x + sx < w && Z[i + sx] < -1e8)) s += rim;
      else if (y === h - 1 || Z[i + MW] < -1e8) s -= rim;
      const q = BAYER[(y + y0 & 3) << 2 | x + x0 & 3];
      let a = Math.floor(s * STEPS + q * 0.28); a = a < 0 ? 0 : a > 4 ? 4 : a;
      let t = 0;
      if (HT[i] > 0.05) { t = Math.floor(HT[i] * 4 + 0.35 + q * 0.4); t = t < 0 ? 0 : t > 4 ? 4 : t; }
      px[i] = T[t * STEPS + a];
    }
  }
  padC.putImageData(img, 0, 0, 0, 0, w, h);
  const was = c.globalAlpha;
  if (o.alpha != null) c.globalAlpha = was * o.alpha;
  c.drawImage(pad, 0, 0, w, h, x0, y0, w, h);
  c.globalAlpha = was;
}

// One billow: a body with smaller knobs riding round its edge, turning as it rolls.
export function billow(out, x, y, r, z, turn, n, e, b, h, knobs = 4, spread = 0.72) {
  out.push({ x, y, r, z, n, e, b, h });
  if (r < 2.5) return;
  for (let i = 0; i < knobs; i++) {
    const a = turn + i * TAU / knobs + Math.sin(n + i * 2.3) * 0.5, k = 0.4 + 0.22 * Math.sin(n * 1.7 + i * 4.1);
    out.push({ x: x + Math.cos(a) * r * spread, y: y + Math.sin(a) * r * spread, r: r * k, z: z + r * 0.35 * Math.sin(a * 1.3 + i) + r * 0.2, n: n + i * 13, e: e * 1.1, b: b - Math.sin(a) * 0.1, h });
  }
}

// A curl of smoke rolling over on itself: a chain of small lobes on a spiral.
function curl(out, x, y, r, z, dir, turn, n, e, b) {
  for (let i = 0; i < 9; i++) {
    const k = i / 8, a = turn + dir * k * 4.4, R = r * (1 - k * 0.72);
    out.push({ x: x + Math.cos(a) * R, y: y + Math.sin(a) * R, r: Math.max(0.9, r * 0.34 * (1 - k * 0.55)), z: z + k * 2, n: n + i * 5, e, b: b + 0.1 - k * 0.16, h: 0 });
  }
}

// ---------------------------------------------------------------- a rising column

// h height, r0 r1 size at the mouth and at the top, wind how far the top is blown
// sideways, n billows, life beats from mouth to top, fade where it starts to tear,
// bend how late the wind takes it, wide how far billows stray, knobs per billow.
const PLUMES = {
  chimney: { h: 90, r0: 3, r1: 13, wind: 40, n: 15, life: 84, fade: 0.5, bend: 1.5, wide: 0.5, knobs: 4, rough: 0.42, cols: ['#2c2430', '#544858', '#8c7c88', '#c4b0b0'] },
  city: { h: 150, r0: 7, r1: 24, wind: 60, n: 19, life: 120, fade: 0.5, bend: 1.7, wide: 0.62, knobs: 5, rough: 0.5, cols: ['#1c1620', '#3c3038', '#66545c', '#9c8484'], glow: ['#7c2418', '#d85020', '#ffb040'], heat: 0.9, reach: 0.3 },
  funnel: { h: 26, r0: 3, r1: 10, wind: 90, n: 15, life: 66, fade: 0.48, bend: 0.8, wide: 0.45, knobs: 4, rough: 0.42, cols: ['#1c1822', '#403844', '#70646c', '#a89898'] },
  steam: { h: 46, r0: 2, r1: 9, wind: 14, n: 11, life: 26, fade: 0.3, bend: 1.3, wide: 0.6, knobs: 3, rough: 0.6, cols: ['#b8c0d0', '#dce0e8', '#f8f8fc', '#ffffff'] }
};

export function plume(c, f, x, y, o = {}) {
  const p = { ...PLUMES[o.kind || 'chimney'], ...o }, { h, r0, r1, wind, n, life, fade, wide } = p;
  const seed = p.seed || 0, size = p.size ?? 1, grow = p.grow ?? 1, side = Math.sign(p.light?.[0] ?? -1), out = [];
  const base = frac(f / life), sway = TAU * f / life, reach = p.reach ?? 0.25;
  for (let i = 0; i < n; i++) {
    const q = frac(base + i / n), s1 = frac(Math.sin(i * 12.9898 + seed * 3.7) * 43758.5), s2 = frac(Math.sin(i * 78.233 + seed * 1.3) * 12543.7), s3 = frac(Math.sin(i * 39.425 + seed) * 9631.1);
    if (q > grow) continue;
    const up = h * (1 - Math.pow(1 - q, 1.35)) * 0.96;
    const r = lerp(r0, r1, Math.pow(q, 0.75)) * (0.72 + s1 * 0.5) * (q < 0.05 ? 0.6 + q * 8 : 1) * size;
    const off = (s2 * 2 - 1) * wide * lerp(r0 * 0.5, r1, q) * 1.3;      // which side of the column it rolls on
    const X = x + wind * Math.pow(q, p.bend) + off + Math.sin(sway + q * 7 + seed) * r1 * 0.16 * q, Y = y - up;
    const e = q > fade ? Math.pow((q - fade) / (1 - fade), 1.5) * 0.95 : 0;
    const dir = off < 0 ? -1 : 1, turn = dir * q * 3.2 + s3 * TAU;
    const heat = p.glow ? (p.heat ?? 0.8) * clamp(1 - q / reach) : 0;
    const b = (p.bias ?? 0) + clamp(off * side / r1, -0.7, 0.7) * 0.22 - (1 - q) * 0.05 + q * 0.06;
    billow(out, X, Y, r, s3 * r1 * 0.9 + (1 - q) * 2, turn, Math.floor(s1 * 61 + i * 17), e, b, heat, r < 4 ? 2 : p.knobs);
    if (r > 5 && i % 3 === 0 && q > 0.22) curl(out, X + dir * r * 1.02, Y + r * 0.1, r * 0.42, r1, dir, turn * 0.7 + 2, i * 7, e * 0.9, b);
    if (q > fade && i % 2 === 0) {         // a shred that has come loose and is stretched by the wind
      const k = (q - fade) / (1 - fade), w = Math.sign(wind || 1);
      for (let j = 0; j < 4; j++) out.push({ x: X + w * (r * (0.9 + k) + j * r * 0.32), y: Y - r * (0.5 + s2 * 0.7) + Math.sin(j * 1.4 + s1 * 6) * r * 0.16, r: r * (0.3 - j * 0.055), z: 0, n: i * 11 + j * 9, e: 0.2 + k * 0.6, b: b + 0.05, h: 0 });
    }
  }
  heap(c, out, p);
}

// ---------------------------------------------------------------- thin smoke

// Ribbons that wind round each other as they climb: thin and whole at the foot, wider
// and paler higher up, with the top coming apart in curling shreds.
export function thread(c, f, x, y, o = {}) {
  const { h = 60, w = 3, wind = 10, sway = 5, strands = 2, cols = ['#7c7080', '#b8acb4', '#f0e8e4'], seed = 0, alpha = 0.8, speed = 1, grow = 1 } = o;
  const [dark, body, light] = cols, was = c.globalAlpha, left = (o.light?.[0] ?? -1) < 0, roll = f * 0.34 * speed;
  c.globalAlpha = was * alpha;
  for (let s = 0; s < strands; s++) {
    const ph = seed * 1.7 + s * Math.PI * 0.85, top = h * (s ? 0.8 : 1), wave = 0.16 + (seed * 7 + s * 3) % 5 * 0.012;
    for (let d = 0; d < top * grow; d++) {
      const q = d / top, t = d * wave - roll, open = Math.min(1, q * 1.5 + 0.08);
      const cx = x + wind * q ** 1.6 + (Math.sin(t + ph) * 0.75 + Math.sin(t * 0.43 + ph * 2.1) * 0.6 - Math.sin(ph - roll) * 0.75 * (1 - open)) * sway * open;
      const turn = Math.cos(t + ph), half = Math.max(0.55, w * 0.5 * (0.45 + q * 1.15) * (0.4 + Math.abs(turn) * 0.8));
      let a = Math.round(cx - half), b = Math.max(a + 1, Math.round(cx + half));
      const Y = Math.round(y - d);
      if (q > 0.45) {                              // coming apart: bites out of either side, then whole gaps
        const n = NOISE[((d - Math.floor(f * 2.2 * speed) & 63) << 6) | (seed * 9 + s * 31 & 63)], cut = (q - 0.45) / 0.55;
        if (n * 0.8 + 0.75 < cut) continue;
        if (n < cut - 0.35 && b - a > 1) { if (d + s & 4) a++; else b--; }
      }
      c.fillStyle = q > 0.75 && b - a < 3 ? dark : body; c.fillRect(a, Y, b - a, 1);
      if (b - a > 2) { c.fillStyle = light; c.fillRect(left ? a : b - 1, Y, 1, 1); if (b - a > 3) { c.fillStyle = dark; c.fillRect(left ? b - 1 : a, Y, 1, 1); } }
      else if (turn > 0.4 && q < 0.7) { c.fillStyle = light; c.fillRect(a, Y, 1, 1); }
    }
  }
  c.globalAlpha = was;
}

// ---------------------------------------------------------------- one-shot bursts

// dir: which way a muzzle points, in radians (0 is right). r: size when full grown.
const BURSTS = {
  gun: { r: 12, dir: 0, cols: ['#9c8c94', '#cfc2c0', '#f4ece4', '#ffffff'], glow: ['#e07030', '#ffc050', '#fff8d0'], flash: 0.12 },
  cannon: { r: 30, dir: 0, cols: ['#86747c', '#b8a8a8', '#e4d8d0', '#fffaf0'], glow: ['#c84820', '#ff9830', '#fff0b0'], flash: 0.16 },
  blast: { r: 34, dir: -Math.PI / 2, cols: ['#1c1418', '#443438', '#78605c', '#a88c80'], glow: ['#a82818', '#f87020', '#ffd048', '#fffbe0'], flash: 0.5 },
  thud: { r: 24, dir: -Math.PI / 2, cols: ['#6c5444', '#a08468', '#d0b48c', '#f0dcb4'] }
};

export function burst(c, k, x, y, o = {}) {
  if (k <= 0 || k >= 1) return;
  const kind = o.kind || 'cannon', p = { ...BURSTS[kind], ...o }, R = p.r, seed = p.seed || 0, out = [];
  const grow = 1 - Math.pow(1 - k, 3), e = soft((k - (p.hold ?? 0.35)) / 0.68), ca = Math.cos(p.dir), sa = Math.sin(p.dir), wind = (p.wind ?? 0) * k;
  const hot = p.glow ? clamp(1 - k / p.flash) : 0, rise = (p.rise ?? 0.5) * R * k * k;
  const S = i => frac(Math.sin(i * 12.9898 + seed * 7.31) * 43758.5);
  const n = Math.round((p.n ?? 11) * (R < 9 ? 0.6 : 1));
  for (let i = 0; i < n; i++) {
    const a = S(i), b = S(i + 40), u = i / (n - 1);
    let X, Y, r;
    if (kind === 'gun' || kind === 'cannon') {       // a jet out of the muzzle that mushrooms
      const along = R * (0.15 + u * 2.1) * grow, off = (a * 2 - 1) * R * (0.12 + u * 0.62) * grow;
      X = x + ca * along - sa * off; Y = y + sa * along + ca * off; r = R * (0.2 + 0.42 * Math.sin(u * 2.6 + 0.2)) * (0.7 + b * 0.5) * (0.35 + grow * 0.75);
    } else if (kind === 'thud') {                    // earth thrown up in a crown
      const an = p.dir + (u - 0.5) * 2.5, far = R * (0.5 + a * 0.9) * grow;
      X = x + Math.cos(an) * far; Y = y + Math.sin(an) * far * 1.1 + R * 1.1 * k * k; r = R * (0.2 + b * 0.24) * (0.5 + grow * 0.6);
    } else {                                         // a fireball that rolls outward and up
      const an = i * 2.4 + seed, far = R * 0.72 * Math.sqrt(a) * grow;
      X = x + Math.cos(an) * far; Y = y + Math.sin(an) * far * 0.85 - R * 0.35 * grow; r = R * (0.3 + b * 0.26) * (0.35 + grow * 0.75);
    }
    const H = hot * (1.25 - u * 0.4) + (kind === 'blast' ? hot * 0.25 : 0);
    billow(out, X + wind, Y - rise, r, a * R * 0.7, (b - 0.5) * k * 4 + a * TAU, Math.floor(b * 61) + i * 9, e * (0.8 + b * 0.35), (p.bias ?? 0) + k * 0.03, H, r < 4 ? 2 : 4);
    if (i % 4 === 1 && k > 0.15) curl(out, X + wind + (a - 0.3) * r, Y - rise - r * 0.9, r * 0.45, R, a > 0.5 ? 1 : -1, k * 3 + b * 6, i * 5, e, 0);
  }
  heap(c, out, p);
  // the flash at the muzzle: a ragged star, hard-edged, gone in a blink
  if ((kind === 'gun' || kind === 'cannon') && k < p.flash) {
    const L = R * (1.5 - k / p.flash * 0.6), cols = [[1, '#ff9030'], [0.7, '#ffd860'], [0.4, '#fffce8']];
    for (const [z, col] of cols) {
      c.fillStyle = col;
      for (let i = -3; i <= 3; i++) {
        const an = p.dir + i * 0.42, far = L * z * (i % 2 ? 0.45 : 0.95 - Math.abs(i) * 0.16);
        for (let d = 0; d < far; d++) { const w = Math.max(1, Math.round((1 - d / far) * R * 0.22 * z)); c.fillRect(Math.round(x + Math.cos(an) * d - w / 2), Math.round(y + Math.sin(an) * d - w / 2), w, w); }
      }
    }
  }
  // bits thrown out of a blast or a shell hole
  if (kind === 'blast' || kind === 'thud') for (let i = 0; i < 12; i++) {
    const an = p.dir + (S(i + 9) - 0.5) * 3, v = R * (1.2 + S(i + 70) * 1.5), X = x + Math.cos(an) * v * grow, Y = y + Math.sin(an) * v * grow + R * 2.2 * k * k;
    if (k > 0.75) continue;
    c.fillStyle = kind === 'blast' && k < 0.4 ? (i % 2 ? '#ffd048' : '#ff8030') : p.cols[0]; const s = i % 3 ? 1 : 2; c.fillRect(Math.round(X), Math.round(Y), s, s);
  }
}

// Dust knocked up by a landing: two low rolls that run out left and right of (x, y).
export function landing(c, k, x, y, o = {}) {
  if (k <= 0 || k >= 1) return;
  const { w = 44, cols = ['#6c4c5c', '#a07c88', '#d4b0b0', '#f4dccc'] } = o, out = [], go = 1 - (1 - k) * (1 - k), e = Math.pow(k, 1.6);
  for (let i = 0; i < 12; i++) {
    const s = i % 2 ? 1 : -1, u = (i >> 1) / 5, r = (2.4 + (1 - Math.abs(u - 0.6)) * 4.6) * (0.5 + go * 0.7);
    billow(out, x + s * (6 + u * w * go), y - r * 0.5 - Math.sin(u * 2.6) * 6 * go, r, u * 5, s * k * 4 + i, i * 13, e, 0, 0, 3);
  }
  heap(c, out, { flat: 0.75, rough: 0.5, light: [-0.3, -1], ...o, cols });
}

// ---------------------------------------------------------------- dust, mist, clouds

// Low dust kicked up at (x, y) and left behind. dir: which way it trails (-1 left).
// len how far it trails, h how high it gets.
export function dust(c, f, x, y, o = {}) {
  const { len = 50, h = 14, n = 9, life = 22, dir = -1, seed = 0, r = 7, cols = ['#a4805c', '#cca87c', '#ecd0a4', '#fff0d0'] } = o, out = [];
  for (let i = 0; i < n; i++) {
    const q = frac(f / life + i / n + seed * 0.13), a = frac(Math.sin(i * 12.9898 + seed * 5.1) * 43758.5), b = frac(Math.sin(i * 78.233 + seed) * 12543.7);
    const R = r * (0.35 + Math.sqrt(q) * 0.95) * (0.7 + a * 0.6);
    billow(out, x + dir * (q * len * (0.8 + b * 0.4)), y - R * 0.35 - q * h * (0.4 + a * 0.8), R, b * r, -dir * q * 4 + a * 6, Math.floor(a * 60) + i * 7, soft((q - 0.25) / 0.78), 0.02, 0, R < 3.5 ? 2 : 3);
  }
  for (let i = 0; i < Math.min(8, n); i++) {       // grit hopping out of the front of it
    const q = frac(f / 9 + i * 0.37 + seed * 0.2); c.fillStyle = o.cols ? cols[1] : '#8c6848';
    c.fillRect(Math.round(x + dir * q * len * 0.4 + (i % 3) * 3), Math.round(y - Math.sin(q * Math.PI) * (3 + i % 4 * 2)), 1, 1);
  }
  heap(c, out, { flat: 0.72, rough: 0.55, light: [-0.4, -1], ...o, cols });
}

// A long bank of fog between x0 and x1, resting on y, h thick. It drifts by speed
// pixels a beat and wraps round, so it never runs out. It is drawn low and stretched,
// in layers with ragged ends, so it reads as fog and not as bushes.
export function mist(c, f, o = {}) {
  const { x0 = 0, x1 = 480, y = 200, h = 16, speed = 0.25, seed = 0, gap = 0.3, cols = ['#7c88a0', '#a8b4c4', '#d4dce4'] } = o, out = [], step = h * 1.1, span = Math.ceil((x1 - x0 + h * 12) / step) * step, n = Math.round(span / step);
  for (let i = 0; i < n; i++) {
    const a = frac(Math.sin(i * 12.9898 + seed * 5.1) * 43758.5), b = frac(Math.sin(i * 78.233 + seed) * 12543.7), g = 0.5 + 0.5 * Math.sin(i * 0.7 + seed * 2) * Math.sin(i * 0.31 + seed);
    if (g < gap) continue;
    const X = x0 - h * 6 + (((i * step + f * speed * (0.8 + a * 0.4)) % span) + span) % span, r = h * (1.4 + a * 1.2) * (0.6 + g * 0.6), thin = clamp((g - gap) * 3);
    out.push({ x: X, y: y - b * h * 0.35 + Math.sin(f / 30 + i) * 0.8, r, z: b * 4, n: i * 17, e: 0.5 - thin * 0.3, b: -0.06, h: 0, f: 0.2 });
    if (thin > 0.3) out.push({ x: X + h * (a - 0.5) * 2, y: y - h * (0.35 + b * 0.35), r: r * 0.6, z: 3 + a * 4, n: i * 23 + 5, e: 0.5 - thin * 0.25, b: 0.06, h: 0, f: 0.24 });
  }
  heap(c, out, { rough: 0.7, light: [-0.2, -1], rim: 0.06, crisp: 0.6, alpha: 0.8, ...o, cols });
}

// A heaped cloud with a flat base: towers of billows, a lit crown, a shaded belly and
// shreds trailing off both ends. Same arguments as cloud() in core/anime.js. The last
// few are kept, so a cloud inside a live layer costs one drawImage.
const kept = new Map();
export function cloud(c, x, y, s, cols, seed = 1, o = {}) {
  const key = [s.toFixed(3), cols.join(), seed, o.light?.join() ?? ''].join('|'), w = Math.ceil(150 * s) + 8, h = Math.ceil(64 * s) + 8, cx = w >> 1, cy = Math.round(h * 0.62);
  let pic = kept.get(key);
  if (!pic) {
    pic = document.createElement('canvas'); pic.width = w; pic.height = h;
    const r = rnd(seed), out = [], towers = 3 + Math.floor(r() * 2);
    for (let t = 0; t < towers; t++) {              // each tower: a big billow low down, smaller ones climbing it
      const u = (t + 0.5) / towers - 0.5 + (r() - 0.5) * 0.14, big = (1 - Math.abs(u) * 1.15) * (0.75 + r() * 0.45), X = cx + u * 84 * s;
      for (let i = 0; i < 4; i++) {
        const R = (11 - i * 1.9) * s * big * (0.85 + r() * 0.3);
        billow(out, X + (r() - 0.5) * 13 * s * big, cy - i * 5.4 * s * big + 1 * s, R, i * -1.2 + r() * 5 * s, r() * 6, Math.floor(r() * 64), 0, 0.02 + i * 0.035, 0, R < 3 ? 2 : 5);
      }
    }
    for (let i = 0; i < 15; i++) {                  // the long flat belly they stand on
      const u = i / 14 - 0.5, R = (7 + r() * 6) * s * (1.15 - Math.abs(u) * 1.3);
      out.push({ x: cx + u * 104 * s, y: cy + (3.6 + r() * 1.2) * s, r: Math.max(2, R * 1.2), z: r() * 4 * s, n: Math.floor(r() * 64), e: 0, b: -0.12 + (r() - 0.5) * 0.1, h: 0, f: 0.4 });
    }
    const g = pic.getContext('2d');
    heap(g, out, { cols: [cols[0], mix(cols[0], cols[1], 0.6), cols[1], mix(cols[1], cols[2], 0.7), cols[2]], light: o.light ?? [-0.45, -0.9], rough: 0.5, flat: 0.8, crisp: 1.1, rim: 0.12 });
    g.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 9; i++) {                   // shreds under it and off the ends
      const side = r() > 0.5 ? 1 : -1, X = cx + side * (20 + r() * 44) * s, Y = cy + (6 + r() * 5) * s, L = (5 + r() * 14) * s;
      g.fillStyle = r() > 0.4 ? cols[0] : cols[1]; g.fillRect(Math.round(X - L / 2), Math.round(Y), Math.round(L), 1); if (L > 8) g.fillRect(Math.round(X - L / 4), Math.round(Y) - 1, Math.round(L / 2), 1);
    }
    if (kept.size > 60) kept.delete(kept.keys().next().value);
    kept.set(key, pic);
  }
  c.drawImage(pic, Math.round(x - cx), Math.round(y - cy));
}

// ---------------------------------------------------------------- for the flat-backdrop cutscenes

// Those scenes are Phaser objects, not one canvas, so their smoke is painted into
// textures: once for each kind, then only swapped or moved.
const shade = (col, to, k) => mix('#' + col.toString(16).padStart(6, '0'), to, k);
const tones = col => [shade(col, '#241c34', 0.42), shade(col, '#241c34', 0.16), shade(col, '#ffffff', 0.08), shade(col, '#ffffff', 0.42)];

function texture(scene, key, w, h, paint) {
  if (!scene.textures.exists(key)) {
    const t = scene.textures.createCanvas(key, w, h);
    paint(t.getContext());
    t.refresh();
  }
  return key;
}

// Run count frames over dur ms, then clear away. (ox, oy) is where the smoke comes
// out of each frame; dx drifts it sideways; flip mirrors it.
function film(scene, layer, x, y, { key, w, h, ox, oy, count, dur, dx = 0, flip = false, paint }) {
  const frame = i => texture(scene, `${key}_${i}`, w, h, c => paint(c, (i + 0.5) / (count + 0.5)));
  const img = scene.add.image(x, y, frame(0)).setOrigin(flip ? 1 - ox / w : ox / w, oy / h).setFlipX(flip);
  layer.add(img);
  const st = { k: 0 };
  scene.tweens.add({
    targets: st, k: 1, duration: dur,
    onUpdate: () => { img.setTexture(frame(Math.min(count - 1, Math.floor(st.k * count)))); img.x = x + dx * (1 - (1 - st.k) * (1 - st.k)); },
    onComplete: () => img.destroy()
  });
  return img;
}

// A round puff that swells, rises and comes apart. n: how big (1 to 6), color: 0xrrggbb.
export function puffFx(scene, layer, x, y, { n = 3, color = 0xe8e4dc, dur = 900, dx = 0 } = {}) {
  const r = 3.5 + Math.min(6, n) * 1.1, w = Math.ceil(r * 8), h = Math.ceil(r * 7.5), ox = w / 2, oy = h - r * 1.6, v = Math.floor(Math.random() * 3);
  film(scene, layer, x, y, {
    key: `smk_puff_${color}_${n}_${v}`, w, h, ox, oy, count: 10, dur: dur + n * 120, dx,
    paint: (c, k) => {
      const go = 1 - (1 - k) * (1 - k), e = soft((k - 0.3) / 0.7), out = [];
      for (let i = 0; i < 5; i++) {
        const a = frac(Math.sin(i * 12.9898 + v * 7.31) * 43758.5), b = frac(Math.sin(i * 78.233 + v * 3.1) * 12543.7), side = (i - 2) / 2;
        billow(out, ox + side * r * (0.7 + go * 1.3), oy - a * r * 0.7 - go * r * (1 + b * 1.8), r * (0.6 + b * 0.45) * (0.55 + go * 0.6), a * r, i + k * 2, i * 13 + v * 7, e, 0, 0, r < 5 ? 2 : 3);
      }
      heap(c, out, { cols: tones(color), rough: 0.55, light: [-0.5, -0.9] });
    }
  });
}

// One shot from burst() ('gun', 'cannon' or 'blast'), aimed by dir (radians).
export function burstFx(scene, layer, x, y, { kind, r, dir, dur }) {
  const up = kind === 'blast', w = Math.ceil(r * (up ? 5 : 7.6)), h = Math.ceil(r * (up ? 5 : 4)), ox = up ? w / 2 : r * 1.6, oy = up ? h - r * 1.6 : h / 2;
  const left = !up && Math.cos(dir ?? 0) < 0;
  film(scene, layer, x, y, {
    key: `smk_${kind}_${r}`, w, h, ox, oy, count: 12, dur, flip: left,
    paint: (c, k) => burst(c, k, ox, oy, { kind, r, dir: up ? -Math.PI / 2 : 0 })
  });
}

// A low bank of old gun smoke, centred on the image. v picks one of three shapes.
export function bankKey(scene, v, color = 0xcfc8c0) {
  return texture(scene, `smk_bank_${color}_${v}`, 96, 48, c => {
    const out = [], r = rnd(31 + v * 7);
    for (let i = 0; i < 7; i++) {
      const u = i / 6 - 0.5, R = (6 + r() * 6) * (1.15 - Math.abs(u));
      billow(out, 48 + u * 56, 30 - r() * 10 * (1 - Math.abs(u) * 1.6), R, r() * 6, r() * 6, Math.floor(r() * 64), 0.1 + Math.abs(u) * 0.75, 0, 0, 3);
    }
    heap(c, out, { cols: tones(color), flat: 0.72, rough: 0.6, light: [-0.4, -1], crisp: 0.85 });
  });
}

// A small column that never stops: a chimney, a smoking volcano. (x, y) is its foot.
export function columnFx(scene, layer, x, y, { h = 26, r0 = 1.4, r1 = 5, wind = 10, cols = ['#8c7c88', '#c4b4bc', '#f4ece8'] } = {}) {
  const w = Math.ceil(wind + r1 * 8), H = Math.ceil(h + r1 * 4), ox = Math.ceil(r1 * 4), oy = H - Math.ceil(r0 * 2), count = 16, life = 48;
  const frame = i => texture(scene, `smk_col_${h}_${r1}_${wind}_${cols.join('')}_${i}`, w, H, c => plume(c, i * life / count, ox, oy, { h, r0, r1, wind, n: 11, life, cols, rough: 0.5 }));
  const img = scene.add.image(x, y, frame(0)).setOrigin(ox / w, oy / H);
  layer.add(img);
  let i = 0;
  scene.time.addEvent({ delay: 220, loop: true, callback: () => { if (img.active) img.setTexture(frame(++i % count)); } });
  return img;
}

// cloud() as a texture. Its flat base sits at CLOUD_BASE of the way down the image.
export const CLOUD_BASE = 0.62;
export function cloudKey(scene, s, cols, seed = 1) {
  const w = Math.ceil(150 * s) + 8, h = Math.ceil(64 * s) + 8;
  return texture(scene, `smk_cloud_${s}_${cols.join('')}_${seed}`, w, h, c => cloud(c, w >> 1, Math.round(h * CLOUD_BASE), s, cols, seed));
}

// ---------------------------------------------------------------- fire

// Flames standing on (x, y), w wide and h tall: separate licking tongues in three
// hard colours that split at the tips, with sparks going up.
export function fire(c, f, x, y, o = {}) {
  const { w = 20, h = 22, seed = 0, cols = ['#a82c18', '#f07020', '#ffc040', '#fff4c0'], sparks = 5, wind = 3 } = o, n = Math.max(2, Math.round(w / 5));
  cols.forEach((col, j) => {
    c.fillStyle = col;
    const z = [1, 0.76, 0.5, 0.26][j];
    for (let i = 0; i < n; i++) {
      const u = n < 2 ? 0 : i / (n - 1) - 0.5, beat = 0.62 + 0.38 * Math.sin(f * 0.9 + i * 2.1 + seed * 3), H = h * (1 - Math.abs(u) * 1.1) * (0.6 + beat * 0.55) * z, B = w / n * 0.95 * (0.5 + z * 0.6), X = x + u * w * 0.86;
      if (j === 3 && Math.abs(u) > 0.3) continue;
      for (let d = 0; d < H; d++) {
        const q = d / H, half = B * (q < 0.25 ? 0.75 + q : 1 - Math.pow((q - 0.25) / 0.75, 0.8)), cx = X + Math.sin(d * 0.35 - f * 1.1 + i * 1.7 + seed) * q * 2.4 + wind * q * q, a = Math.round(cx - half), b = Math.round(cx + half);
        if (b > a) c.fillRect(a, Math.round(y - d) - 1, b - a, 1);
      }
    }
  });
  for (let i = 0; i < sparks; i++) {
    const q = frac(f / (14 + i * 3) + i * 0.37 + seed * 0.21);
    c.fillStyle = q < 0.5 ? cols[2] : cols[1]; c.fillRect(Math.round(x + Math.sin(i * 5 + q * 6) * w * 0.4 + wind * q * 5), Math.round(y - h * 0.5 - q * h * 2), 1, 1);
  }
}

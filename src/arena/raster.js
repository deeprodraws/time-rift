// A small pixel painter for big detailed pictures. It writes straight into
// memory, so lit and textured walls, domes and rock cost almost nothing, and
// no edge is ever blurred. Shades are dithered between the steps of a ramp.
//
// Colours are '#rrggbb' or the packed numbers made by col(), mix() and ramp().
// Anywhere a colour goes, a function (x, y) => colour works too (0 = leave out).

const cache = new Map();
export function col(c) {
  if (typeof c !== 'string') return c;
  let v = cache.get(c);
  if (v === undefined) {
    const n = parseInt(c.slice(1), 16);
    v = (0xff000000 | (n & 255) << 16 | (n & 0xff00) | n >> 16) >>> 0;
    cache.set(c, v);
  }
  return v;
}

export function mix(a, b, t) {
  a = col(a); b = col(b);
  const k = t <= 0 ? 0 : t >= 1 ? 256 : (t * 256) | 0, m = 256 - k;
  return (0xff000000 | (((a >> 16 & 255) * m + (b >> 16 & 255) * k) >> 8) << 16
    | (((a >> 8 & 255) * m + (b >> 8 & 255) * k) >> 8) << 8 | ((a & 255) * m + (b & 255) * k) >> 8) >>> 0;
}

// Nine shades from dark through mid to light.
export const ramp = (dark, mid, light) => Array.from({ length: 9 }, (_, i) => (i < 4 ? mix(dark, mid, i / 4) : mix(mid, light, (i - 4) / 4)));
export const fade = (R, c, t) => R.map(v => mix(v, c, t));

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
const dith = (x, y) => BAYER[(y & 3) * 4 + (x & 3)];
export function tone(R, v, x, y) {
  const n = R.length - 1, f = Math.max(0, Math.min(n, v * n)), i = f | 0;
  // only the middle of a step is dithered, so flat areas stay calm
  return R[Math.min(n, i + ((f - i - 0.5) * 1.6 + 0.5 > dith(x, y) ? 1 : 0))];
}

export const hash = (x, y = 0) => {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) | 0;
  h = Math.imul(h ^ h >>> 13, 1274126177);
  return ((h ^ h >>> 16) >>> 0) / 4294967296;
};
export function noise(x, y) {
  const i = Math.floor(x), j = Math.floor(y), s = t => t * t * (3 - 2 * t), u = s(x - i), v = s(y - j);
  return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v;
}
const mod = (a, n) => ((a % n) + n) % n;

// ---------- what things are made of: how much lighter or darker a spot is ----------

export const mat = {
  brick: (w = 8, h = 4, k = 0.2) => (x, y) => {
    const row = Math.floor(y / h), a = x + (row & 1) * (w >> 1), c = Math.floor(a / w);
    if (mod(y, h) === h - 1 || mod(a, w) === w - 1) return -0.2;
    return (hash(c, row) - 0.5) * k + (mod(y, h) === 0 ? 0.07 : 0);
  },
  plank: (w = 7, k = 0.16) => (x, y) => {
    const c = Math.floor(x / w), m = mod(x, w);
    if (m === w - 1) return -0.24;
    return (hash(c, 7) - 0.5) * k + (m === 0 ? 0.08 : 0) + (noise(x * 1.1, y / 11 + c * 9) - 0.5) * 0.18;
  },
  board: (h = 6, k = 0.16) => (x, y) => mat.plank(h, k)(y, x),
  tile: (w = 7, h = 6) => (x, y) => {
    const row = Math.floor(y / h), a = x + (row & 1) * (w >> 1), m = mod(a, w), n = mod(y, h);
    if (n === h - 1 || (m === w - 1 && n > 1)) return -0.26;
    return 0.12 - n / h * 0.16 + (hash(Math.floor(a / w), row) - 0.5) * 0.18;
  },
  plaster: (k = 0.16) => (x, y) => (noise(x / 9, y / 7) - 0.5) * k + (hash(x, y) > 0.985 ? -0.12 : 0),
  thatch: () => (x, y) => { const s = Math.floor(y / 9 + hash(x, 3)); return (hash(x, s) - 0.5) * 0.36 + (mod(y, 9) > 7 ? -0.1 : 0.03); },
  leaf: () => (x, y) => (noise(x / 2.6, y / 2.2) - 0.5) * 0.5
};

// Loose stones packed together, each one lit from above. Working a stone out is
// slow, so one patch of 20 by 20 stones is made for each kind and then repeated.
const patches = new Map();
export function rockAt(x, y, L = 0, w = 26, h = 17) {
  const key = L * 1e4 + w * 100 + h, pw = w * 20, ph = h * 20;
  let a = patches.get(key);
  if (!a) {
    a = new Float32Array(pw * ph);
    for (let j = 0; j < ph; j++) for (let i = 0; i < pw; i++) a[j * pw + i] = stoneAt(i, j, L, w, h);
    patches.set(key, a);
  }
  return a[mod(y, ph) * pw + mod(x, pw)];
}
function stoneAt(x, y, L, w, h) {
  const cx = Math.floor(x / w), cy = Math.floor(y / h);
  let a = 9, b = 9, ax = 0, ay = 0, id = 0;
  for (let j = cy - 1; j <= cy + 1; j++) for (let i = cx - 1; i <= cx + 1; i++) {
    const u = mod(i, 20), v = mod(j, 20);
    const dx = x / w - i - 0.15 - hash(u, v) * 0.7, dy = y / h - j - 0.15 - hash(v + 91, u) * 0.7, d = dx * dx + dy * dy;
    if (d < a) { b = a; a = d; ax = dx; ay = dy; id = hash(u + 17, v); } else if (d < b) b = d;
  }
  const edge = Math.sqrt(b) - Math.sqrt(a);
  if (edge < 0.07) return 0.06;
  return 0.42 - ay * 0.5 + ax * L * 0.3 + (id - 0.5) * 0.2 + (noise(x / 3, y / 2.4) - 0.5) * 0.2 - (edge < 0.16 ? 0.12 : 0);
}

export class Pic {
  constructor(w, h) { this.w = w; this.h = h; this.d = new Uint32Array(w * h); this.lamps = []; }

  px(c, x, y, a = 1) {
    x |= 0; y |= 0;
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    const i = y * this.w + x, v = typeof c === 'function' ? c(x, y) : col(c);
    if (!v) return;
    const was = this.d[i];
    if (a >= 1) this.d[i] = v;
    else if (!(was >>> 24)) this.d[i] = ((v & 0xffffff) | Math.round(a * 255) << 24) >>> 0;
    else this.d[i] = was >>> 24 === 255 ? mix(was, v, a) : was;
  }

  rect(c, x, y, w = 1, h = 1, a = 1) {
    x = Math.round(x); y = Math.round(y);
    c = col(c);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.px(c, x + i, y + j, a);
  }

  oval(c, x, y, rx, ry = rx, a = 1) {
    c = col(c);
    for (let j = Math.ceil(-ry); j <= ry; j++) {
      const k = Math.round(rx * Math.sqrt(Math.max(0, 1 - j * j / (ry * ry))));
      for (let i = -k; i <= k; i++) this.px(c, Math.round(x) + i, Math.round(y) + j, a);
    }
  }

  poly(c, pts, a = 1) {
    c = col(c);
    const ys = pts.map(p => p[1]);
    for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++) {
      const cuts = [];
      for (let i = 0; i < pts.length; i++) {
        const [x0, y0] = pts[i], [x1, y1] = pts[(i + 1) % pts.length], m = y + 0.5;
        if ((y0 <= m) !== (y1 <= m)) cuts.push(x0 + (m - y0) / (y1 - y0) * (x1 - x0));
      }
      cuts.sort((p, q) => p - q);
      for (let i = 0; i + 1 < cuts.length; i += 2) for (let x = Math.round(cuts[i]); x < Math.round(cuts[i + 1]); x++) this.px(c, x, y, a);
    }
  }

  line(c, x0, y0, x1, y1, w = 1, a = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) this.rect(c, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, w, w, a);
  }

  // A hanging rope or cable.
  rope(c, x0, y0, x1, y1, sag, a = 1) {
    const n = Math.ceil(Math.abs(x1 - x0)) + 1;
    for (let i = 0; i <= n; i++) { const t = i / n; this.rect(c, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + sag * 4 * t * (1 - t), 1, 1, a); }
  }

  // Light added on top of whatever is already painted.
  glow(x, y, r, c, a, ry = r) {
    c = col(c);
    for (let j = Math.max(0, Math.floor(y - ry)); j < Math.min(this.h, y + ry); j++) for (let i = Math.max(0, Math.floor(x - r)); i < Math.min(this.w, x + r); i++) {
      const u = (i - x) / r, n = (j - y) / ry, qq = u * u + n * n;
      if (qq >= 1) continue;
      const q = Math.sqrt(qq);
      const k = j * this.w + i, was = this.d[k];
      if (was >>> 24 < 255) continue;
      const s = Math.floor(a * (1 - q) * (1 - q) * 64 + dith(i, j)) / 64;
      if (!s) continue;
      const lit = (n) => Math.min(255, (was >> n & 255) + (c >> n & 255) * s) | 0;
      this.d[k] = (0xff000000 | lit(16) << 16 | lit(8) << 8 | lit(0)) >>> 0;
    }
  }

  sky(stops) {
    for (let y = 0; y < this.h; y++) {
      let i = 0;
      while (i < stops.length - 2 && y >= stops[i + 1][0]) i++;
      const [y0, a] = stops[i], [y1, b] = stops[i + 1], f = Math.max(0, Math.min(1, (y - y0) / (y1 - y0))) * 12;
      const lo = mix(a, b, Math.floor(f) / 12), hi = mix(a, b, Math.min(12, Math.floor(f) + 1) / 12), t = f - Math.floor(f);
      for (let x = 0; x < this.w; x++) this.d[y * this.w + x] = t > dith(x, y) ? hi : lo;
    }
  }

  // ---------- lit shapes. L is where the light comes from: 1 right, -1 left ----------

  shader(R, x0, y0, w, h, { v = 0.55, top = 0.08, bot = -0.14, m = null, L = 1, side = 0.16 } = {}) {
    return (x, y) => {
      const a = x - x0, b = y - y0;
      return tone(R, v + top + (bot - top) * b / h + (a / w - 0.5) * L * side + (m ? m(a | 0, b | 0) : 0), x, y);
    };
  }

  wall(x, y, w, h, R, o = {}) {
    x = Math.round(x); y = Math.round(y);
    this.rect(this.shader(R, x, y, w, h, o), x, y, w, h);
    const lit = (o.L || 1) > 0 ? x + w - 1 : x, dim = (o.L || 1) > 0 ? x : x + w - 1;
    this.rect(R[8], lit, y, 1, h, 0.4); this.rect(R[0], dim, y, 1, h, 0.55);
  }

  // Any outline, filled the same way.
  slab(pts, R, o = {}) {
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), x = Math.min(...xs), y = Math.min(...ys);
    this.poly(this.shader(R, x, y, Math.max(...xs) - x || 1, Math.max(...ys) - y || 1, o), pts);
  }

  // A round post, tower or trunk; w0 wide at the top, w1 at the bottom.
  cyl(cx, y, w0, w1, h, R, { L = 1, m = null, v = 0.4 } = {}) {
    for (let j = 0; j < h; j++) {
      const k = (w0 + (w1 - w0) * j / h) / 2;
      for (let x = Math.round(cx - k); x < Math.round(cx + k); x++) {
        const n = (x + 0.5 - cx) / k;
        this.px(tone(R, v + 0.34 * n * L + 0.2 * Math.sqrt(Math.max(0, 1 - n * n)) - (n * L > 0.82 ? 0.12 : 0) + (m ? m(Math.round(Math.asin(Math.max(-1, Math.min(1, n))) * k), j) : 0), x, y + j), x, y + j);
      }
    }
  }

  // A dome standing on y; `bulge` makes an onion of it.
  dome(cx, y, r, h, R, { L = 1, ribs = 0, bulge = 0.1, m = null, point = 0 } = {}) {
    for (let j = 0; j < h + point; j++) {
      const t = Math.min(1, j / h);
      let k = r * Math.sqrt(1 - t * t) * (1 + bulge * Math.sin(t * 3));
      if (point) k = Math.max(k, j > h * 0.7 ? (h + point - j) / (point + h * 0.3) * r * 0.34 : 0);
      for (let x = Math.round(cx - k); x < Math.round(cx + k); x++) {
        const n = (x + 0.5 - cx) / k, turn = Math.asin(Math.max(-1, Math.min(1, n))) / 1.571;
        let v = 0.28 + n * L * 0.32 + t * 0.26 + 0.2 * Math.sqrt(Math.max(0, 1 - n * n));
        if (ribs) { const q = mod((turn + 1) * ribs, 1); v += q < 0.14 ? -0.16 : q < 0.3 ? 0.08 : 0; }
        if (m) v += m(Math.round(turn * r * 1.3), j);
        const s = Math.hypot(n - 0.45 * L, t - 0.55);
        if (s < 0.16) v += 0.22;
        this.px(tone(R, v, x, y - j), x, y - j);
      }
    }
  }

  // Round tufts melted together: clouds, tree tops, bushes. [[x, y, r], ...]
  puffs(list, R, { L = 1, m = null, flat = 1e9, v = 0.42, a = 1 } = {}) {
    const x0 = Math.min(...list.map(p => p[0] - p[2])), x1 = Math.max(...list.map(p => p[0] + p[2]));
    const y0 = Math.min(...list.map(p => p[1] - p[2])), y1 = Math.min(flat, Math.max(...list.map(p => p[1] + p[2])));
    const w = Math.floor(x1) - Math.floor(x0) + 1, left = Math.floor(x0), near = new Float32Array(w), nx = new Float32Array(w), ny = new Float32Array(w);
    for (let y = Math.floor(y0); y <= y1; y++) {
      near.fill(0);
      for (const [cx, cy, r] of list) {
        const dy = y - cy, span = r * r - dy * dy;
        if (span <= 0) continue;
        const k = Math.sqrt(span);
        for (let x = Math.ceil(cx - k); x < cx + k; x++) {
          const z = span - (x - cx) * (x - cx), i = x - left;
          if (z > near[i]) { near[i] = z; nx[i] = (x - cx) / r; ny[i] = dy / r; }
        }
      }
      const down = (y - y0) / (y1 - y0);
      for (let i = 0; i < w; i++) if (near[i]) this.px(tone(R, v + nx[i] * L * 0.24 - ny[i] * 0.34 + 0.12 - down * 0.18 + (m ? m(left + i, y) : 0), left + i, y), left + i, y, a);
    }
  }

  // A lit or dark window with frame, sill and bars. Lit ones also throw light.
  window(x, y, w, h, { frame = '#2a1c20', lit = '#ffd070', on = true, arch = false, bars = 1, sill = null, spill = 0.35 } = {}) {
    x = Math.round(x); y = Math.round(y);
    const top = j => (arch ? Math.max(0, Math.round(w / 2 - Math.sqrt(Math.max(0, (w / 2) ** 2 - Math.max(0, w / 2 - j) ** 2)))) : 0);
    for (let j = -1; j <= h; j++) { const k = top(Math.max(0, j)); this.rect(frame, x - 1 + k, y + j, w + 2 - k * 2, 1); }
    const hot = mix(lit, '#ffffff', 0.55), low = mix(lit, frame, 0.4);
    for (let j = 0; j < h; j++) {
      const k = top(j);
      for (let i = k; i < w - k; i++) this.px(on ? (j / h < 0.45 + (hash(x + i, y) - 0.5) * 0.3 ? lit : j / h < 0.8 ? hot : low) : mix('#16182c', '#5a6a94', Math.max(0, 0.7 - (i + j) / (w + h))), x + i, y + j);
    }
    if (bars) { this.rect(frame, x + (w >> 1), y, 1, h); this.rect(frame, x, y + Math.round(h * 0.45), w, 1); }
    if (sill) this.rect(sill, x - 2, y + h + 1, w + 4, 1);
    if (on && spill) this.lamps.push([x + w / 2, y + h * 0.7, Math.max(w, h) * 1.9, lit, spill]);
  }

  lamp(x, y, r, c, a = 0.6) { this.lamps.push([x, y, r, c, a]); }

  // Copies what stands above y0 upside down below it, as water does.
  mirror(y0, h, c, a) {
    for (let j = 0; j < h; j++) {
      const wave = Math.round(Math.sin(j * 1.9) * (1 + j / 14) + Math.sin(j / 3.1) * j / 18);
      for (let x = 0; x < this.w; x++) {
        const sx = Math.max(0, Math.min(this.w - 1, x + wave)), was = this.d[Math.max(0, y0 - 1 - Math.floor(j * 1.5)) * this.w + sx];
        this.d[(y0 + j) * this.w + x] = mix(was, c, Math.min(0.95, a + j / h * 0.35 + (hash(Math.floor((x + j * 7) / 13), j) > 0.86 ? -0.16 : 0)));
      }
    }
  }

  // Last pass for cut-out pictures: lamp light, a bright edge towards the light,
  // and a thin dark line all around.
  finish({ rim = '#ffffff', a = 0.5, line = '#120c18', middle = this.w / 2, L = 0, to = this.h } = {}) {
    for (const l of this.lamps) this.glow(...l);
    const { w, h, d } = this, old = d.slice(), solid = (x, y) => x >= 0 && y >= 0 && x < w && y < h && old[y * w + x] >>> 24 > 200;
    for (let y = 0; y < Math.min(h, to); y++) for (let x = 0; x < w; x++) {
      const i = y * w + x, s = L || (x < middle ? 1 : -1);
      if (solid(x, y)) {
        if (!solid(x + s, y)) d[i] = mix(old[i], rim, a); else if (y && !solid(x, y - 1)) d[i] = mix(old[i], rim, a * 0.7);
      } else if (!(old[i] >>> 24) && (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1))) d[i] = col(line);
    }
    return this;
  }

  // Hands the picture to Phaser. `fine` pictures are shown at half size.
  texture(scene, key, smooth) {
    const tex = scene.textures.createCanvas(key, this.w, this.h);
    tex.getContext().putImageData(new ImageData(new Uint8ClampedArray(this.d.buffer), this.w, this.h), 0, 0);
    tex.refresh();
    if (smooth) tex.setFilter(0);              // Phaser.Textures.FilterMode.LINEAR
    return key;
  }
}

// Small painting kit for the fight stages and fight sprites. Everything is
// painted into canvas textures at runtime, so there are no image files.
//
// Style rules (docs/ART-STYLE.md on art-kit): one light from the top left,
// shadows to the lower right in a cool purple, darks hue-shift toward purple
// and lights toward warm yellow, a dark outline on objects (not on ground),
// texture in small clusters, no dithering.

export const LINE = '#120a18';
export const SHADOW = 'rgba(24,12,48,1)';

export function rgb(hex) { const n = parseInt(hex.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
export function hexOf(r, g, b) { const c = v => Math.max(0, Math.min(255, Math.round(v))); return '#' + ((1 << 24) | (c(r) << 16) | (c(g) << 8) | c(b)).toString(16).slice(1); }
export function num(hex) { return parseInt(hex.slice(1), 16); }

// k < 0: into shadow, cooler and a little purple. k > 0: into light, warmer.
export function sh(hex, k) {
  const [r, g, b] = rgb(hex);
  if (k < 0) { const f = 1 + k * 0.32; return hexOf(r * f * 0.95, g * f * 0.92, b * f * 1.04 + 6 * -k); }
  const t = k * 0.28;
  return hexOf(r + (255 - r) * t, g + (244 - g) * t, b + (214 - b) * t * 0.8);
}
export function mixc(a, b, t) { const x = rgb(a), y = rgb(b); return hexOf(x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t); }

// A repeatable "random", so a stage paints the same every time.
export function rng(seed) {
  let s = (seed * 2654435761) >>> 0 || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}

// The painter: R rect, A rect with alpha, E filled ellipse, P polygon rows,
// all on whole pixels.
export function painter(c) {
  const R = (col, x, y, w = 1, h = 1) => {
    if (w <= 0 || h <= 0) return;
    c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  };
  const A = (col, a, x, y, w = 1, h = 1) => { c.globalAlpha = a; R(col, x, y, w, h); c.globalAlpha = 1; };
  const E = (col, cx, cy, rx, ry, a = 1) => {
    if (rx <= 0 || ry <= 0) return;
    c.globalAlpha = a; c.fillStyle = col;
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      const dy = (y + 0.5 - cy) / ry;
      if (dy * dy > 1) continue;
      const half = rx * Math.sqrt(1 - dy * dy);
      const x0 = Math.round(cx - half), x1 = Math.round(cx + half);
      if (x1 > x0) c.fillRect(x0, y, x1 - x0, 1);
    }
    c.globalAlpha = 1;
  };
  // A triangle-ish shape from a list of [x, y] points, filled row by row.
  const P = (col, pts, a = 1) => {
    let y0 = Infinity, y1 = -Infinity;
    pts.forEach(p => { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); });
    c.globalAlpha = a; c.fillStyle = col;
    for (let y = Math.floor(y0); y < Math.ceil(y1); y++) {
      const yy = y + 0.5, xs = [];
      for (let i = 0; i < pts.length; i++) {
        const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % pts.length];
        if ((ay <= yy && by > yy) || (by <= yy && ay > yy)) xs.push(ax + (yy - ay) / (by - ay) * (bx - ax));
      }
      xs.sort((p, q) => p - q);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xa = Math.round(xs[i]), xb = Math.round(xs[i + 1]);
        if (xb > xa) c.fillRect(xa, y, xb - xa, 1);
      }
    }
    c.globalAlpha = 1;
  };
  return { R, A, E, P, c };
}

// Make (once) a canvas texture and paint it.
export function canvasTex(scene, key, w, h, paint) {
  if (scene.textures.exists(key)) return key;
  const t = scene.textures.createCanvas(key, w, h);
  const c = t.getContext();
  paint(painter(c), w, h);
  t.refresh();
  return key;
}

// A wavy line that repeats every `w` pixels, so a layer can scroll forever.
// waves: [[amplitude, cycles across w, phase], ...]
export function ridgeLine(w, y, waves) {
  const out = new Array(w);
  for (let x = 0; x < w; x++) {
    let v = y;
    waves.forEach(([a, k, p]) => { v += a * Math.sin((x / w) * Math.PI * 2 * k + p); });
    out[x] = Math.round(v);
  }
  return out;
}

// Paint a hill band from a ridge line down to `bottom`, lit from the top left:
// slopes that face left get a warm rim, slopes that face right a cool edge,
// and the body gets clusters of texture.
export function paintRidge(p, line, bottom, col, rnd, o = {}) {
  const { R } = p;
  const w = line.length;
  const lit = o.lit || sh(col, 0.8), dark = o.dark || sh(col, -0.7);
  for (let x = 0; x < w; x++) {
    const top = line[x];
    R(col, x, top, 1, bottom - top);
    const prev = line[(x - 1 + w) % w];
    if (top < prev || (top === prev && line[(x + 1) % w] > top)) R(lit, x, top, 1, o.rim || 1);
    else if (top > prev) R(dark, x, top, 1, (o.rim || 1) + 1);
  }
  if (o.texture !== false) {
    const n = Math.round(w * (bottom - Math.min(...line)) / 260);
    for (let i = 0; i < n; i++) {
      const x = Math.floor(rnd() * w), top = line[x];
      const y = top + 3 + Math.floor(rnd() * Math.max(1, bottom - top - 4));
      R(rnd() < 0.5 ? sh(col, -0.35) : sh(col, 0.3), x, y, 2 + Math.floor(rnd() * 2), 1 + Math.floor(rnd() * 2));
    }
  }
}

// Sky in soft bands from top colour to bottom colour (no dithering).
export function paintSky(p, w, h, top, bottom, bands = 14) {
  for (let i = 0; i < bands; i++) {
    const y0 = Math.floor(i * h / bands), y1 = Math.floor((i + 1) * h / bands);
    p.R(mixc(top, bottom, i / (bands - 1)), 0, y0, w, y1 - y0);
  }
}

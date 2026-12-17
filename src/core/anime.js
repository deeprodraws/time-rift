// The kit for animated cutscene shots: painted backgrounds, big outlined
// characters and a few layers that redraw on a slow animation beat. Everything
// is drawn with hard pixel edges at the game's 480x270.
//
// A shot painter is  (A) => ({ tick(t, f) })  where A is made by stageFor():
//   A.bake(name, w, h, paint, o)  a picture painted once. o.outline rims it.
//   A.live(paint)                 a full-screen layer repainted 12 times a second
//   A.add(obj)                    keep a Phaser object with this shot

import { W, H } from '../config.js';

// ---------------------------------------------------------------- brushes

export function rect(c, col, x, y, w = 1, h = 1) {
  c.fillStyle = col;
  c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

// A polygon filled row by row, so its edges stay hard.
export function poly(c, col, pts) {
  let top = Infinity, bot = -Infinity;
  for (const p of pts) { if (p[1] < top) top = p[1]; if (p[1] > bot) bot = p[1]; }
  c.fillStyle = col;
  for (let y = Math.floor(top); y <= Math.ceil(bot); y++) {
    const yy = y + 0.5, xs = [];
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const [ax, ay] = pts[i], [bx, by] = pts[j];
      if ((ay > yy) !== (by > yy)) xs.push(ax + (yy - ay) / (by - ay) * (bx - ax));
    }
    xs.sort((a, b) => a - b);
    for (let i = 0; i + 1 < xs.length; i += 2) {
      const a = Math.round(xs[i]), b = Math.round(xs[i + 1]);
      if (b > a) c.fillRect(a, y, b - a, 1);
    }
  }
}

export function oval(c, col, cx, cy, rx, ry) {
  c.fillStyle = col;
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
    const k = (y + 0.5 - cy) / ry;
    if (k < -1 || k > 1) continue;
    const half = rx * Math.sqrt(1 - k * k), a = Math.round(cx - half), b = Math.round(cx + half);
    if (b > a) c.fillRect(a, y, b - a, 1);
  }
}

// A smooth curve through the points (Catmull-Rom), for hills, cloth and waves.
export function curve(pts, closed = false, n = 8) {
  const out = [], len = pts.length;
  const at = i => closed ? pts[(i + len) % len] : pts[Math.max(0, Math.min(len - 1, i))];
  for (let i = 0; i < (closed ? len : len - 1); i++) {
    const a = at(i - 1), b = at(i), d = at(i + 1), e = at(i + 2);
    for (let k = 0; k < n; k++) {
      const t = k / n, t2 = t * t, t3 = t2 * t;
      const f = j => 0.5 * (2 * b[j] + (d[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * t2 + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * t3);
      out.push([f(0), f(1)]);
    }
  }
  if (!closed) out.push(pts[len - 1]);
  return out;
}

export const blob = (c, col, pts) => poly(c, col, curve(pts, true));

// A line that can taper from w0 to w1: rigging, brush strokes, wind.
export function stroke(c, col, pts, w0 = 1, w1 = w0) {
  c.fillStyle = col;
  let done = 0, total = 0;
  for (let i = 1; i < pts.length; i++) total += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  for (let i = 1; i < pts.length; i++) {
    const [ax, ay] = pts[i - 1], [bx, by] = pts[i], d = Math.hypot(bx - ax, by - ay);
    for (let k = 0; k <= d; k++) {
      const t = d ? k / d : 0, w = Math.max(1, Math.round(w0 + (w1 - w0) * ((done + k) / (total || 1))));
      c.fillRect(Math.round(ax + (bx - ax) * t - w / 2), Math.round(ay + (by - ay) * t - w / 2), w, w);
    }
    done += d;
  }
}

// Paint only over what is already there: cel shading and highlights.
export function onto(c, fn) {
  c.save(); c.globalCompositeOperation = 'source-atop'; fn(); c.restore();
}

export const rnd = seed => { let s = seed * 9301 + 49297; return () => ((s = (s * 9301 + 49297) % 233280) / 233280); };

const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
export function mix(a, b, k) {
  const x = hex(a), y = hex(b);
  return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, '0')).join('');
}

// A sky or water gradient in bands, with dithered joins.
export function wash(c, stops, y0, y1, x0 = 0, x1 = W) {
  const n = stops.length - 1;
  for (let y = y0; y < y1; y++) {
    const k = (y - y0) / Math.max(1, y1 - y0 - 1) * n, i = Math.min(n - 1, Math.floor(k)), f = k - i;
    const step = Math.floor(f * 4) / 4, next = Math.min(1, step + 0.25);
    rect(c, mix(stops[i], stops[i + 1], step), x0, y, x1 - x0, 1);
    if (f * 4 % 1 > 0.5) { c.fillStyle = mix(stops[i], stops[i + 1], next); for (let x = x0 + y % 2; x < x1; x += 2) c.fillRect(x, y, 1, 1); }
  }
}

// A heaped painterly cloud: shadow underneath, body, and a lit crown.
export function cloud(c, x, y, s, [shade, body, light], seed = 1) {
  const r = rnd(seed), puffs = [];
  for (let i = 0; i < 9; i++) {
    const k = i / 8 - 0.5;
    puffs.push([x + k * 90 * s + (r() - 0.5) * 8 * s, y - (1 - Math.abs(k) * 1.8) * 12 * s * r(), (9 + r() * 10) * s * (1 - Math.abs(k) * 0.9)]);
  }
  for (const [px, py, pr] of puffs) oval(c, shade, px, py + 4 * s, pr * 1.3, pr * 0.62);
  for (const [px, py, pr] of puffs) oval(c, body, px, py, pr * 1.15, pr * 0.7);
  for (const [px, py, pr] of puffs) oval(c, light, px - 2 * s, py - 3 * s, pr * 0.72, pr * 0.42);
  for (let i = 0; i < 70 * s; i++) {   // brushy edges
    const [px, py, pr] = puffs[(r() * puffs.length) | 0], a = r() * Math.PI * 2;
    rect(c, r() > 0.5 ? body : shade, px + Math.cos(a) * pr * 1.35, py + Math.sin(a) * pr * 0.8 + 2 * s, 1 + r() * 4, 1);
  }
}

// A dark line around everything painted on a layer: the drawn-animation look.
export function outline(c, w, h, col = '#24122a') {
  const d = c.getImageData(0, 0, w, h), a = d.data, solid = new Uint8Array(w * h), [r, g, b] = hex(col);
  for (let i = 0; i < w * h; i++) solid[i] = a[i * 4 + 3] > 120 ? 1 : 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x;
    if (solid[i]) continue;
    if ((x && solid[i - 1]) || (x < w - 1 && solid[i + 1]) || (y && solid[i - w]) || (y < h - 1 && solid[i + w])) {
      a[i * 4] = r; a[i * 4 + 1] = g; a[i * 4 + 2] = b; a[i * 4 + 3] = 255;
    }
  }
  c.putImageData(d, 0, 0);
}

// ---------------------------------------------------------------- the stage

const BEAT = 1000 / 12;

// A live layer whose painter returns this is not sent to the screen again that beat.
export const SKIP = Symbol('skip');

export function stageFor(scene, layer) {
  const lives = [], made = [];
  const A = {
    scene, layer,
    add(o) { layer.add(o); return o; },
    bake(name, w, h, paint, o = {}) {
      const key = 'anim_' + name;
      if (!scene.textures.exists(key)) {
        const t = scene.textures.createCanvas(key, w, h), c = t.getContext();
        paint(c);
        if (o.outline) outline(c, w, h, o.outline === true ? undefined : o.outline);
        t.refresh();
      }
      return key;
    },
    image(key, x = 0, y = 0) { return A.add(scene.add.image(x, y, key).setOrigin(0)); },
    live(paint) {
      const key = 'anim_live' + lives.length;
      if (scene.textures.exists(key)) scene.textures.remove(key);
      const t = scene.textures.createCanvas(key, W, H), c = t.getContext();
      const draw = f => { c.clearRect(0, 0, W, H); if (paint(c, f) !== SKIP) t.refresh(); };
      draw(0);
      lives.push(draw);
      made.push(key);
      return A.image(key);
    },
    frame: -1,
    beat(t) {
      const f = Math.floor(t / BEAT);
      if (f === A.frame) return;
      A.frame = f;
      lives.forEach(draw => draw(f));
    },
    destroy() { made.forEach(k => scene.textures.exists(k) && scene.textures.remove(k)); }
  };
  return A;
}

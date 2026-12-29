// Shapes shared by every boss picture in Break the Boss: solid shaded balls,
// curved tubes, outlines, rim light and glowing cracks. Light from the top left.

import { canvasTex, sh, rng } from '../fight/paint.js';

// A round solid in flat steps of one color ramp (light to dark).
export function ball(p, cx, cy, rx, ry, ramp) {
  const n = ramp.length;
  for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
    const u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry, d = u * u + v * v;
    if (d > 1) continue;
    const z = Math.sqrt(1 - d), l = (-u * 0.55 - v * 0.65 + z * 0.55 + 0.55) / 1.55;
    p.R(ramp[Math.max(0, Math.min(n - 1, Math.floor((1 - l) * n)))], x, y);
  }
}
export const ramp = (hex, n = 6, hi = 1.5, lo = -2.2) => Array.from({ length: n }, (_, i) => sh(hex, hi + (lo - hi) * i / (n - 1)));

// A thick curved line (tails, trunks): points from fn(t), radius from wd(t).
export function tube(p, fn, wd, col, steps = 80) {
  for (const [c, dx, dy, k] of [[sh(col, -1.4), 0.6, 0.8, 1], [col, 0, 0, 0.86], [sh(col, 0.9), -0.35, -0.45, 0.42]])
    for (let i = 0; i <= steps; i++) { const t = i / steps, [x, y] = fn(t), r = Math.max(0.7, wd(t) * k); p.E(c, x + dx, y + dy, r, r); }
}
export const bez = (a, b, c, d) => t => { const u = 1 - t; return [0, 1].map(i => u * u * u * a[i] + 3 * u * u * t * b[i] + 3 * u * t * t * c[i] + t * t * t * d[i]); };

const reader = (c, w, h, min = 90) => { const a = c.getImageData(0, 0, w, h).data; return (x, y) => x >= 0 && y >= 0 && x < w && y < h && a[(y * w + x) * 4 + 3] > min; };

export function outline(c, w, h, col, min) {
  const on = reader(c, w, h, min), add = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!on(x, y) && (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1))) add.push([x, y]);
  c.fillStyle = col; add.forEach(([x, y]) => c.fillRect(x, y, 1, 1));
}
export function rim(c, w, h, col, alpha = 0.7) {
  const on = reader(c, w, h), add = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (on(x, y) && (!on(x - 1, y - 1) || !on(x, y - 1))) add.push([x, y]);
  c.globalAlpha = alpha; c.fillStyle = col; add.forEach(([x, y]) => c.fillRect(x, y, 1, 1)); c.globalAlpha = 1;
}

// One solid body made from many rounded limbs that melt into each other, lit as
// a whole. caps: [x1, y1, r1, x2, y2, r2] or [x, y, r]. rp: colors light to dark.
export function form(p, caps, rp, o = {}) {
  const k = o.melt || 5, L = o.light || [-0.52, -0.66, 0.54], n = rp.length;
  const C = caps.map(c => c.length < 6 ? [c[0], c[1], c[2], c[0], c[1], c[2]] : c);
  const x0 = Math.floor(Math.min(...C.map(c => Math.min(c[0] - c[2], c[3] - c[5])))) - 2, x1 = Math.ceil(Math.max(...C.map(c => Math.max(c[0] + c[2], c[3] + c[5])))) + 2;
  const y0 = Math.floor(Math.min(...C.map(c => Math.min(c[1] - c[2], c[4] - c[5])))) - 2, y1 = Math.ceil(Math.max(...C.map(c => Math.max(c[1] + c[2], c[4] + c[5])))) + 2;
  const w = x1 - x0 + 1, h = y1 - y0 + 1, D = new Float32Array(w * h), Q = new Float32Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let sum = 0, rs = 0, best = 1e9;
    const px = x + x0 + 0.5, py = y + y0 + 0.5;
    for (const [ax, ay, ar, bx, by, br] of C) {
      const dx = bx - ax, dy = by - ay, q = dx * dx + dy * dy;
      const t = q ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / q)) : 0;
      const r = ar + (br - ar) * t, d = Math.hypot(px - ax - dx * t, py - ay - dy * t) - r;
      if (d < best) best = d;
      if (d > 24) continue;
      const e = Math.exp(-d / k * 2); sum += e; rs += e * r;
    }
    D[y * w + x] = sum ? Math.max(best - k * 0.5, -Math.log(sum) * k / 2) : best; Q[y * w + x] = sum ? rs / sum : 1;
  }
  const at = (x, y) => D[Math.max(0, Math.min(h - 1, y)) * w + Math.max(0, Math.min(w - 1, x))];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const d = D[y * w + x];
    if (d > 0) { if (o.edge && d < 1) p.R(o.edge, x + x0, y + y0); continue; }
    let gx = at(x + 1, y) - at(x - 1, y), gy = at(x, y + 1) - at(x, y - 1);
    const g = Math.hypot(gx, gy) || 1, m = Math.max(0, Math.min(1, 1 + d / Math.max(2, Q[y * w + x])));
    gx = gx / g * m; gy = gy / g * m;
    let l = gx * L[0] + gy * L[1] + Math.sqrt(Math.max(0, 1 - m * m)) * L[2];
    if (o.tex) l += o.tex(x + x0, y + y0);
    p.R(rp[Math.max(0, Math.min(n - 1, Math.floor((0.92 - l) / 1.45 * n)))], x + x0, y + y0);
  }
}

// Paint in picture coordinates into a texture that only covers `box` [x, y, w, h].
function boxTex(scene, key, box, paint) {
  canvasTex(scene, key, box[2], box[3], p => { p.c.save(); p.c.translate(-box[0], -box[1]); paint(p); p.c.restore(); });
}

export const FRAMES = 4;
// The boss itself: FRAMES pictures, so cloth and smoke really move.
export function bodyFrames(scene, key, box, paint, light, alpha = 0.6) {
  for (let f = 0; f < FRAMES; f++) boxTex(scene, key + '_f' + f, box, p => { paint(p, f / (FRAMES - 1), f); p.c.setTransform(1, 0, 0, 1, 0, 0); rim(p.c, box[2], box[3], light, alpha); });
}

// A part of the boss: FRAMES pictures, each with three stages of glowing
// damage, and a plain white edge used to point it out. Damage is glowing cracks
// round `at` kept inside `clip`, or with no clip the painter is told the stage
// and draws the damage itself (paint(p, a, f, stage)).
// `o.n` changes how many frames; `o.raw` leaves the painter's own edges alone.
// Redraws small textures in 2 x 2 blocks, to sit with the bosses drawn in big pixels.
export function chunky(scene, keys) {
  for (const k of keys) {
    const src = scene.textures.get(k).getSourceImage(), w = src.width, h = src.height, half = document.createElement('canvas');
    half.width = w >> 1; half.height = h >> 1;
    const x = half.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(src, 0, 0, w >> 1, h >> 1);
    canvasTex(scene, k + '2', w, h, p => { p.c.imageSmoothingEnabled = false; p.c.drawImage(half, 0, 0, (w >> 1) * 2, (h >> 1) * 2); });
  }
}
export function part(scene, key, box, at, paint, edge, light, clip, o = {}) {
  const [bx, by, w, h] = box, rad = o.rad || Math.min(w, h) * 0.3, N = o.n || FRAMES;
  for (let f = 0; f < N; f++) {
    const name = key + '_f' + f;
    const whole = (n, lv) => {
      boxTex(scene, n, box, p => { paint(p, f / (N - 1), f, lv); p.c.setTransform(1, 0, 0, 1, 0, 0); if (o.raw) return; rim(p.c, w, h, light, 0.5); outline(p.c, w, h, edge); });
      const src = scene.textures.get(n).getSourceImage();
      canvasTex(scene, n + '_e', w, h, p => { p.c.drawImage(src, 0, 0); outline(p.c, w, h, '#ffffff', o.raw ? 215 : 90); if (o.px === 2) outline(p.c, w, h, '#ffffff', 215); p.c.globalCompositeOperation = 'destination-out'; p.c.drawImage(src, 0, 0); p.c.globalCompositeOperation = 'source-over'; });
      return src;
    };
    const src = whole(name, 0);
    if (!clip) { for (let lv = 1; lv <= 3; lv++) whole(name + '_c' + lv, lv); continue; }
    for (let lv = 1; lv <= 3; lv++) canvasTex(scene, name + '_c' + lv, w, h, p => {
      p.c.drawImage(src, 0, 0);
      p.c.beginPath(); p.c.rect(clip[0] - bx, clip[1] - by, clip[2], clip[3]); p.c.clip();
      p.c.globalCompositeOperation = 'source-atop';
      const r = rng(17 + key.length), path = [];
      for (let k = 0; k < lv * 2; k++) {
        let x = at[0] - bx + (r() - 0.5) * rad, y = at[1] - by + (r() - 0.5) * rad, a = k * 2.4 + r();
        for (let i = 0; i < rad * (0.8 + lv * 0.3); i++) {
          if (o.px === 2) p.R('#170c18', (((x + bx) >> 1) << 1) - bx, (((y + by) >> 1) << 1) - by, 4, 4); else p.R('#170c18', x - 1, y - 1, 3, 3); path.push([x, y]);
          if (i % 5 === 4) a += (r() - 0.5) * 2.2;
          x += Math.cos(a); y += Math.sin(a);
        }
      }
      path.forEach(([x, y]) => { const c = lv > 2 ? '#ffd98a' : '#ff9a4a'; if (o.px === 2) p.R(c, (((x + bx) >> 1) << 1) - bx, (((y + by) >> 1) << 1) - by, 2, 2); else p.R(c, x, y); });
      p.c.globalCompositeOperation = 'source-over';
    });
  }
}

// Frames cut from a strip picture made in Blender (tools/blender), box [x, y, w, h].
export const strip = (scene, src, box) => { const im = scene.textures.get(src).getSourceImage(), [x, y, w, h] = box; return (p, a, f) => p.c.drawImage(im, f * w, 0, w, h, x, y, w, h); };
export function stripFrames(scene, key, src, box, n) {
  const cut = strip(scene, src, box);
  for (let f = 0; f < n; f++) boxTex(scene, key + '_f' + f, box, p => cut(p, 0, f));
}

// Things every fight uses.
export function shared(scene) {
  // smoke and dust: one lumpy puff that swells and then breaks up, in greys so it can be tinted
  for (let f = 0; f < 6; f++) canvasTex(scene, 'bb_puff' + f, 26, 24, p => {
    const r = rng(5), g = [4, 6.5, 8.5, 10, 10.5, 11][f], L = Array.from({ length: 7 }, (_, i) => [13 + Math.cos(i * 0.9) * g * 0.45 * (i ? 1 : 0), 12.5 + Math.sin(i * 0.9) * g * 0.38 * (i ? 1 : 0), g * (0.42 + r() * 0.22)]);
    for (let y = 0; y < 24; y++) for (let x = 0; x < 26; x++) {
      let d = 9, up = 0;
      for (const [a, b, q] of L) { const e = Math.hypot(x + 0.5 - a, y + 0.5 - b) / q; if (e < d) { d = e; up = (b - y - 0.5) / q - (x + 0.5 - a) / q * 0.6; } }
      const hole = f > 2 && ((x * 7 + y * 13 + (x >> 1) * 5 + (y >> 1) * 3) % 11) / 11 < (f - 2) * 0.24 * (0.4 + d);
      if (d < 1 && !hole) p.R(up > 0.45 ? '#ffffff' : up > -0.1 ? '#d6d0d2' : up > -0.6 ? '#a49ca4' : '#7c7480', x, y);
    }
  });
  canvasTex(scene, 'bb_flash', 30, 18, p => { p.P('#ff8a2a', [[0, 7], [9, 3], [14, 0], [15, 5], [29, 9], [15, 13], [14, 18], [9, 15], [0, 11]]); p.P('#ffd860', [[0, 8], [10, 5], [22, 9], [10, 13], [0, 10]]); p.P('#fffbe0', [[0, 8], [8, 7], [14, 9], [8, 11], [0, 10]]); });
  canvasTex(scene, 'bb_bullet', 12, 3, p => { p.R('#ffb050', 0, 1, 6); p.R('#ffe8a0', 5, 0, 5, 3); p.R('#ffffff', 9, 1, 3); });
  canvasTex(scene, 'bb_arrow', 30, 9, p => { p.R('#f0d8a0', 4, 4, 19); p.R('#e8ecf4', 22, 2, 3, 5); p.R('#ffffff', 25, 3, 2, 3); p.R('#ffffff', 27, 4, 1); p.R('#f0705a', 2, 2, 6, 2); p.R('#f0705a', 2, 5, 6, 2); outline(p.c, 30, 9, '#1a1020'); });
  // a ball of fire, flying to the right with its flames streaming behind it
  canvasTex(scene, 'bb_fireball', 44, 24, p => {
    p.P('#c8361a', [[1, 12], [12, 7], [6, 3], [20, 4], [30, 2], [40, 7], [42, 12], [40, 17], [30, 22], [18, 20], [5, 21], [13, 16]]);
    p.P('#ff7c1c', [[8, 12], [17, 8], [14, 5], [28, 5], [38, 8], [39, 12], [38, 16], [28, 19], [14, 19], [19, 15]]);
    p.P('#ffc040', [[18, 12], [25, 8], [34, 8], [37, 12], [34, 16], [25, 16]]); p.P('#fff4b8', [[26, 12], [31, 9], [35, 12], [31, 15]]);
  });
  canvasTex(scene, 'bb_core', 30, 30, p => { ball(p, 15, 15, 13, 13, ['#ffffff', '#efe2ff', '#cda8ff', '#a274ee', '#6f45bd']); p.P('#ffffff', [[9, 7], [14, 6], [10, 12]]); outline(p.c, 30, 30, '#2a1450'); });
  const heart = (key, edge, fill, shine) => canvasTex(scene, key, 11, 10, p => {
    for (const [c, k] of [[edge, 0], [fill, 1.2]]) { p.E(c, 3.5, 3.5, 3.5 - k, 3.5 - k); p.E(c, 7.5, 3.5, 3.5 - k, 3.5 - k); p.P(c, [[k * 1.2, 4], [11 - k * 1.2, 4], [5.5, 10 - k * 1.2]]); }
    if (shine) p.R(shine, 2, 2, 2, 1);
  });
  heart('bb_heart', '#241020', '#ff5a6a', '#ffd0d0');
  heart('bb_heart0', '#4a4068', '#181226');
  canvasTex(scene, 'bb_shot', 26, 9, p => { p.P('#9a78e8', [[0, 4], [14, 0], [26, 4.5], [14, 9]]); p.P('#fff6d8', [[8, 4.5], [18, 2], [25, 4.5], [18, 7]]); });
}

// How many pictures each strip holds: the idle loop, plus attack and flinch if it has them.
export const count = (B, id) => (B.all && B.all[id]) || B.frames;

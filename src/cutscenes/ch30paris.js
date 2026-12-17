// Paris for the last shots of chapter 30: the tower, the rooftops, the flags and
// the great glass hall. Original art, painted in code.

import { rect, poly, oval, curve, stroke, onto, rnd, wash, mix } from '../core/anime.js';
import { W, H } from './kit.js';
import { cloud } from './smoke.js';
import { bloom } from './ch30reel.js';

// ---------------------------------------------------------------- flags

// Simple real flags. k: 'v' upright bands, 'h' level bands, 'dot' a disc, 'x' a Nordic cross.
const FLAGS = [['v', '#2c4ca8', '#f8f8f4', '#e03c44'], ['dot', '#f8f8f4', '#d8304c'], ['h', '#1c1c24', '#d83038', '#f0c030'], ['v', '#2c9c5c', '#f8f8f4', '#2c9c5c'], ['x', '#2c6cb8', '#f0c840'], ['h', '#f09030', '#f8f8f4', '#3c9c54'], ['v', '#3c9c58', '#f8f8f4', '#e03c44'], ['h', '#d8343c', '#f8f8f4'], ['h', '#3c78d0', '#f0cc40'], ['dot', '#2c8c5c', '#e03c48'], ['v', '#f09040', '#f8f8f4', '#3c9c58'], ['x', '#d83848', '#f8f8f4']];
// A flag flying from (x, y), w by h, f the beat, i which one. ink draws its edge.
export function flag(c, f, x, y, w, h, i, o = {}) {
  const [kind, ...cols] = FLAGS[((i % 12) + 12) % 12], dir = o.dir ?? 1, n = Math.max(4, Math.ceil(w / 3));
  const wave = k => Math.sin(f / 2.3 - k * 5 + i) * h * 0.13 * Math.min(1, k * 2.4) + (o.sag ?? 0) * k * k * h;
  for (const edge of [true, false]) for (let j = 0; j < n; j++) {          // the dark edge first, then the cloth
    const a = j / n, b = (j + 1) / n, x0 = x + dir * a * w, x1 = x + dir * b * w, L = Math.round(Math.min(x0, x1)), wd = Math.round(Math.max(x0, x1)) - L, m = (a + b) / 2, yy = Math.round(y + wave(m)), slope = Math.cos(f / 2.3 - m * 5 + i), t = col => { const s = slope > 0.45 ? mix(col, '#ffffff', 0.16) : slope < -0.35 ? mix(col, '#140c30', 0.3) : col; return o.dark ? mix(s, '#180c34', o.dark) : s; };
    if (edge) { rect(c, '#180c24', L - 1, yy - 1, wd + 2, h + 2); continue; }
    if (kind === 'v') rect(c, t(cols[Math.min(cols.length - 1, Math.floor(m * cols.length))]), L, yy, wd, h);
    else if (kind === 'h') cols.forEach((col, q) => rect(c, t(col), L, yy + Math.round(q * h / cols.length), wd, Math.round((q + 1) * h / cols.length) - Math.round(q * h / cols.length)));
    else if (kind === 'x') { rect(c, t(cols[0]), L, yy, wd, h); rect(c, t(cols[1]), L, yy + h * 0.4, wd, h * 0.2); if (m > 0.3 && m < 0.45) rect(c, t(cols[1]), L, yy, wd, h); }
    else { rect(c, t(cols[0]), L, yy, wd, h); const q = (m - 0.5) * w / (h * 0.32); if (Math.abs(q) < 1) { const r = Math.sqrt(1 - q * q) * h * 0.32; rect(c, t(cols[1]), L, yy + h / 2 - r, wd, r * 2); } }
  }
}
export function flagpole(c, f, x, foot, tall, w, h, i, o = {}) {
  const t = Math.max(2, Math.round(w / 12));
  rect(c, '#180c24', x - t / 2 - 1, foot - tall, t + 2, tall); rect(c, '#c8a860', x - t / 2, foot - tall, t, tall); rect(c, '#fff0b0', x - t / 2, foot - tall, 1, tall);
  oval(c, '#180c24', x, foot - tall - t, t + 1.5, t + 1.5); oval(c, '#f0d070', x, foot - tall - t, t + 0.5, t + 0.5);
  flag(c, f, x + (o.dir ?? 1) * (t / 2 + 1), foot - tall + 3, w, h, i, o);
}

// ---------------------------------------------------------------- the tower

// The iron tower standing at (x, base), tall high. glow 0..1: how much its lamps shine.
export function tower(c, x, base, tall, [dark, iron, lit], glow = 1) {
  const half = k => tall * (0.215 * Math.pow(1 - k, 2.5) + 0.055 * (1 - k) + 0.006), Y = k => base - tall * k, leg = (k, s) => x + s * half(k), inner = k => k < 0.2 ? half(k) * (0.5 + k * 1.2) : k < 0.43 ? half(k) * 0.46 : 0;
  if (glow) for (let i = 5; i > 0; i--) { c.globalAlpha = 0.045 * glow; oval(c, '#ffc860', x, base - tall * 0.34, tall * 0.1 * i, tall * 0.13 * i); } c.globalAlpha = 1;
  for (let y = Math.floor(Y(0.93)); y <= base; y++) {
    const k = (base - y) / tall, h = half(k), g = inner(k);
    for (const s of [-1, 1]) { const a = s < 0 ? x - h : x + g, b = s < 0 ? x - g : x + h; rect(c, mix(iron, dark, 0.3), a, y, Math.max(1, b - a), 1); if (b - a > 3) { rect(c, s < 0 ? lit : iron, a, y, 2, 1); rect(c, dark, b - 1, y, 1, 1); } }
  }
  let k = 0.02;                                  // the crossed struts
  while (k < 0.86) {
    const n = k + Math.max(0.018, half(k) / tall * (k < 0.43 ? 0.55 : 1.4));
    for (const s of [-1, 1]) { const a = leg(k, s), b = leg(n, s), p = x + s * inner(k), q = x + s * inner(n); stroke(c, lit, [[a, Y(k)], [q, Y(n)]], 1); stroke(c, dark, [[p, Y(k)], [b, Y(n)]], 1); }
    k = n;
  }
  const arch = []; for (let i = 0; i <= 14; i++) { const a = Math.PI + i / 14 * Math.PI; arch.push([x + Math.cos(a) * half(0.02) * 0.62, Y(0.02) + Math.sin(a) * tall * 0.13]); }
  stroke(c, dark, arch.map(([a, b]) => [a, b + 2]), 3); stroke(c, lit, arch, 2);
  for (const [q, w] of [[0.19, 1.12], [0.42, 1.25], [0.88, 2.4]]) { const h = half(q) * w, t = Math.max(2, tall * 0.022); rect(c, dark, x - h, Y(q) - t, h * 2, t + 1); rect(c, lit, x - h, Y(q) - t, h * 2, 1); for (let i = x - h + 1; i < x + h - 1; i += 3) rect(c, glow ? '#fff0a8' : iron, i, Y(q) - t + 2, 1, Math.max(1, t - 2)); }
  rect(c, dark, x - 2, Y(0.95), 4, tall * 0.05); rect(c, lit, x - 1, Y(1), 1, tall * 0.06);
}
export function sparkle(c, f, x, base, tall, n = 22) {
  const r = rnd(f * 7 + 3);
  for (let i = 0; i < n; i++) { const k = r() * 0.9, h = tall * (0.215 * Math.pow(1 - k, 2.5) + 0.055 * (1 - k) + 0.006), px = x + (r() * 2 - 1) * h, py = base - tall * k; rect(c, '#ffffff', px, py, 2, 2); if (r() > 0.7) { rect(c, '#fff8d8', px - 2, py, 6, 1); rect(c, '#fff8d8', px, py - 2, 1, 6); } }
}

// ---------------------------------------------------------------- rooftops

// A pale stone apartment house with a grey mansard roof, its foot at base.
export function mansion(c, x, base, w, h, seed, pal, on = 0.5) {
  const r = rnd(seed), [stone, shade, roof, light, lamp] = pal, rf = Math.round(h * 0.26), top = base - h;
  rect(c, stone, x, top + rf, w, h - rf); rect(c, shade, x + w * 0.82, top + rf, w * 0.18, h - rf);
  poly(c, roof, [[x - 1, top + rf], [x + 3, top], [x + w - 3, top], [x + w + 1, top + rf]]); stroke(c, light, [[x + 3, top], [x + w - 3, top]], 1); for (let i = x + 5; i < x + w - 3; i += 4) stroke(c, mix(roof, '#000018', 0.25), [[i, top + 2], [i, top + rf - 1]], 1);
  const step = Math.max(6, Math.round(w / Math.max(2, Math.round(w / 9))));
  for (let i = x + 3; i < x + w - 5; i += step) { const lit = r() < on; rect(c, light, i - 1, top + rf * 0.36, 6, rf * 0.6); rect(c, lit ? lamp : mix(roof, '#000018', 0.5), i, top + rf * 0.5, 4, rf * 0.46); }
  for (let y = top + rf + 3; y < base - 5; y += 11) {
    for (let i = x + 3; i < x + w - 5; i += step) { const lit = r() < on; rect(c, light, i - 1, y - 1, 6, 8); rect(c, lit ? lamp : mix(roof, '#000018', 0.4), i, y, 4, 7); if (lit) rect(c, mix(lamp, '#ffffff', 0.5), i, y, 4, 2); rect(c, shade, i + 2, y, 1, 7); }
    rect(c, light, x, y + 8, w, 1); rect(c, mix(roof, '#000018', 0.4), x + 1, y + 6, w - 2, 1);
  }
  for (let i = 0; i < 2; i++) { const cx = x + w * (0.22 + i * 0.5); rect(c, shade, cx, top - 7, 6, 8); rect(c, stone, cx, top - 7, 2, 8); for (const d of [0, 3]) rect(c, '#c0604c', cx + d, top - 10, 2, 3); }
}

// ---------------------------------------------------------------- the hall, at floor height

// night 0 is gold dusk through the glass, 1 is the dark after the lamps go.
export function hall(A, name, sky) {
  return A.bake('c30p_hall_' + name, W, H, c => {
    const VX = 240, VY = 138;
    wash(c, sky, 0, 170);
    const puff = [mix(sky[1], sky[2], 0.3), sky[2], sky[3]]; cloud(c, 90, 62, 1.1, puff, 4); cloud(c, 390, 52, 1.2, puff, 9);
    tower(c, 240, 168, 96, ['#5c3448', '#a06848', '#e8b068'], 0.5);
    // iron ribs of the vault, one behind another
    for (let i = 7; i >= 0; i--) {
      const z = 1 + i * 0.62, rx = 330 / z, ry = 190 / z, y = VY + 60 / z, p = []; for (let a = 0; a <= 26; a++) { const q = Math.PI + a / 26 * Math.PI; p.push([VX + Math.cos(q) * rx, y + Math.sin(q) * ry]); }
      const col = mix('#2c1c3c', sky[1], i / 11), w = Math.max(2, 9 / z);
      stroke(c, col, p, w); stroke(c, mix(col, '#ffd8a0', 0.4), p.map(([a, b]) => [a, b - w / 3]), Math.max(1, w / 5));
      if (i) for (let a = 2; a <= 24; a += 2) { const q = Math.PI + a / 26 * Math.PI, z2 = z - 0.62; stroke(c, mix(col, sky[1], 0.2), [[VX + Math.cos(q) * rx, y + Math.sin(q) * ry], [VX + Math.cos(q) * 330 / z2, VY + 60 / z2 + Math.sin(q) * 190 / z2]], 1); }
    }
    // side galleries, with lit doorways between pale pillars
    for (const s of [-1, 1]) for (let i = 6; i >= 0; i--) {
      const z = 1 + i * 0.62, x = VX + s * 300 / z, y = VY + 92 / z, h = 92 / z, w = 30 / z, d = mix('#4c2c4c', '#c08070', i / 9);
      rect(c, mix('#ffd890', d, 0.3), s < 0 ? x : x - 60 / z, y - h * 0.8, 60 / z, h * 0.8); rect(c, mix('#fff4c8', d, 0.15), s < 0 ? x + 12 / z : x - 48 / z, y - h * 0.7, 36 / z, h * 0.7);
      rect(c, d, x - w / 2, y - h, w, h); rect(c, mix(d, '#ffe0b0', 0.5), x - s * w / 2 - (s > 0 ? 0 : 2), y - h, 2, h); rect(c, mix(d, '#ffe0b0', 0.35), x - w * 0.7, y - h - 5 / z, w * 1.4, 7 / z); rect(c, mix(d, '#18081c', 0.3), x - w * 0.7, y - 5 / z, w * 1.4, 6 / z);
    }
    // the floor, polished, with a blue carpet running to the stage
    for (let y = 160; y < H; y++) rect(c, mix('#a06c68', '#3c2444', (y - 160) / 110), 0, y, W, 1);
    onto(c, () => { for (let i = 0; i < 12; i++) { const z = 1 + i * 0.5, y = VY + 110 / z; if (y > 158) rect(c, '#e0a080', 0, y, W, 1); } for (let i = -9; i <= 9; i++) stroke(c, '#8c5460', [[VX + i * 10, 160], [VX + i * 70, H]], 1); });
    poly(c, '#2c4888', [[214, 160], [266, 160], [366, H], [114, H]]); poly(c, '#3c60a8', [[218, 160], [262, 160], [348, H], [132, H]]); stroke(c, '#e8c060', [[216, 160], [123, H]], 1, 3); stroke(c, '#e8c060', [[264, 160], [357, H]], 1, 3);
    rect(c, '#341c3c', 176, 154, 128, 10); rect(c, '#e8c060', 176, 154, 128, 1); bloom(c, 240, 150, 120, 40, '#ffd890', 0.05);
  });
}

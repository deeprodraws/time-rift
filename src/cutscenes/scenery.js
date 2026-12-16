// Shared painters for cutscene scenery: sky, streets and walls in true
// perspective, brick houses (whole, burning or bombed), domes, rubble, water
// that mirrors the picture above it, searchlights, real cloth flags and solid
// people about four heads tall. Smoke and fire live in smoke.js, big faces in
// closeup.js, the heroes in heroes.js. How to use it all: docs/cutscene-style.md
//
// Colours come from three things only: the material, one light and one haze.
// Original art, painted in code.

import { rect, poly, oval, blob, curve, stroke, onto, outline, rnd, wash, mix } from '../core/anime.js';
import { W, H } from './kit.js';
import { cloud } from './smoke.js';

// ---------------------------------------------------------------- basics

// A fixed random number for a place: the same brick is always the same shade.
export const hash = (i, j, s = 0) => { const v = Math.sin(i * 127.1 + j * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); };

// mix() in sixteen steps, remembered. Keeps the palette small and the baking fast.
const mixed = new Map();
export function tone(a, b, k) {
  const q = Math.round(Math.max(0, Math.min(1, k)) * 16);
  if (!q) return a;
  const key = a + b + q; let v = mixed.get(key);
  if (!v) { if (mixed.size > 20000) mixed.clear(); mixed.set(key, v = mix(a, b, q / 16)); }
  return v;
}

// A spare canvas the size of the screen, painted once. Use it as the source for water().
export function sheet(paint, w = W, h = H) {
  const k = document.createElement('canvas'); k.width = w; k.height = h;
  paint(k.getContext('2d', { willReadFrequently: true }));
  return k;
}

// A camera: vx, hy is the vanishing point. x(k, z) and y(v, z) place a point that is
// k to the side and v below the eye, measured at depth 1, when it stands at depth z.
export const camera = (vx, hy) => ({ vx, hy, x: (k, z) => vx + k / z, y: (v, z) => hy + v / z });

// A soft light: rings of falling strength.
export function glow(c, col, x, y, rx, ry, a = 0.5) {
  for (let i = 8; i >= 1; i--) { c.globalAlpha = a * (1 - i / 9) * 0.5; oval(c, col, x, y, rx * i / 8, ry * i / 8); }
  c.globalAlpha = 1;
}

// ---------------------------------------------------------------- sky

// cols: top to horizon. stars: how many. sun: { at, r, col, core, reach }.
// clouds: [x, y, size, seed, [shade, body, light], [lx, ly]] where lx, ly points at the light.
export function sky(c, { cols, y1 = 180, stars = 0, starCol = '#c8ccf0', seed = 3, sun, clouds = [] }) {
  const r = rnd(seed);
  wash(c, cols, 0, y1);
  for (let i = 0; i < stars; i++) { c.globalAlpha = 0.4 + r() * 0.6; rect(c, starCol, r() * W, r() * r() * y1 * 0.7, 1, 1); } c.globalAlpha = 1;
  if (sun) { const [x, y] = sun.at, R = sun.r, n = sun.reach ?? 9; for (let i = n; i >= 1; i--) { c.globalAlpha = 0.07; oval(c, sun.col, x, y, R + i * R * 0.65, R + i * R * 0.45); } c.globalAlpha = 1; }
  for (const [x, y, s, k, tones, light] of clouds) cloud(c, x, y, s, tones, k, { light });
  if (sun) { oval(c, sun.col, sun.at[0], sun.at[1], sun.r, sun.r); oval(c, sun.core ?? '#fffbe0', sun.at[0], sun.at[1], sun.r * 0.8, sun.r * 0.8); }
}

// A searchlight from (x, y), leaning by a (0 is straight up). It thins out as it climbs.
export function searchlight(c, x, y, a, len, w, col = '#dfe6ff', alpha = 0.3) {
  const dx = Math.sin(a), dy = -Math.cos(a), nx = -dy, ny = dx, at = (d, o) => [x + dx * d + nx * o, y + dy * d + ny * o];
  for (let i = 0; i < 6; i++) {
    const d0 = len * i / 6, d1 = len * (i + 1) / 6, w0 = 2 + w * i / 6, w1 = 2 + w * (i + 1) / 6;
    c.globalAlpha = alpha * (1 - i / 7) * 0.55; poly(c, col, [at(d0, -w0), at(d0, w0), at(d1, w1), at(d1, -w1)]);
    c.globalAlpha = alpha * (1 - i / 7) * 0.7; poly(c, '#ffffff', [at(d0, -w0 * 0.45), at(d0, w0 * 0.45), at(d1, w1 * 0.45), at(d1, -w1 * 0.45)]);
  }
  c.globalAlpha = 1;
}

// ---------------------------------------------------------------- walls

// A wall running away from us along a street. k: how far to the side it stands.
// paint(u, v, z) gives the colour u along the wall and v below the eye, or null for a hole.
export function sideWall(c, cam, { k, z0, z1, top, foot, deep = 260, haze, far = 0.1, paint }) {
  const a = cam.x(k, z0), b = cam.x(k, z1), x0 = Math.max(0, Math.floor(Math.min(a, b))), x1 = Math.min(W, Math.ceil(Math.max(a, b)));
  for (let x = x0; x < x1; x++) {
    const z = k / (x + 0.5 - cam.vx); if (z < z0 || z > z1) continue;
    const u = (z - z0) * deep, y0 = Math.max(0, Math.round(cam.y(top, z))), y1 = Math.min(H, Math.round(cam.y(foot, z))), fog = haze ? Math.min(0.75, (z - 1) * far) : 0;
    let was = null, from = y0;
    for (let y = y0; y <= y1; y++) {
      let col = y < y1 ? paint(u, (y + 0.5 - cam.hy) * z, z) : null;
      if (col && fog) col = tone(col, haze, fog);
      if (col !== was) { if (was) { c.fillStyle = was; c.fillRect(x, from, 1, y - from); } was = col; from = y; }
    }
  }
}

// A wall that faces us. s is its size: 1 is the same scale as a side wall at depth 1.
export function frontWall(c, { x, foot, w, h, s = 1, haze, fog = 0, paint }) {
  for (let i = Math.max(0, Math.round(x)); i < Math.min(W, x + w); i++) {
    let was = null, from = 0; const y0 = Math.round(foot - h), y1 = Math.round(foot);
    for (let y = y0; y <= y1; y++) {
      let col = y < y1 ? paint((i + 0.5 - x) / s, (y + 0.5 - foot) / s, 1 / s) : null;
      if (col && fog) col = tone(col, haze, fog);
      if (col !== was) { if (was) { c.fillStyle = was; c.fillRect(i, from, 1, y - from); } was = col; from = y; }
    }
  }
}

// Bricks, for use inside a paint function. Far away only the mottling is left.
export function brickTone(u, v, z, col, { dark = '#1c1224', light = '#ffc890', seed = 0, bw = 12, bh = 5 } = {}) {
  const row = Math.floor(v / bh), U = u + (row % 2 ? bw / 2 : 0), n = hash(Math.floor(U / bw), row, seed);
  if (z < 2.2 && (((v % bh) + bh) % bh < z * 0.9 || ((U % bw) + bw) % bw < z * 0.9)) return tone(col, dark, 0.34);
  return n > 0.82 ? tone(col, light, 0.16) : n < 0.22 ? tone(col, dark, 0.2) : n < 0.4 ? tone(col, dark, 0.1) : col;
}

// Broken top edge for a bombed wall: how much is missing at u. Steps like bricks, not a wave.
export const jagged = (seed, deep = 60, wide = 40) => u => {
  const i = Math.floor(u / wide), f = u / wide - i, a = hash(i, 1, seed), b = hash(i + 1, 1, seed), m = a + (b - a) * f;
  return Math.max(0, Math.round((m * deep + hash(Math.floor(u / 7), 2, seed) * 14 - 4) / 5) * 5);
};

// A town house front as a paint function. foot: v at the pavement, h: its height.
// win(i, j) says what window i on floor j shows: 'dark', 'lit', 'fire', 'hole' (see
// through), 'board' or 'sky'. lost(u): how much of the top is gone. lamp(col, u, up, z)
// puts the light of the scene on the finished colour.
export function houseFront({ col, trim = '#b8a498', foot = 70, h = 200, bay = 46, floor = 56, seed = 0, win = () => 'dark', lost = null, lamp = null, doors = 3, glassCol = '#141a2c', shop = null, soot = '#120c16' }) {
  return (u, v, z) => {
    const up = foot - v, gone = lost ? lost(u) : 0; if (up > h - gone || up < 0) return null;
    const i = Math.floor(u / bay), fu = u - i * bay, j = Math.floor(up / floor), fv = up - j * floor, door = j === 0 && doors && ((i % doors) + doors) % doors === 1;
    const done = t => lamp ? lamp(t, u, up, z) : t;
    if (!gone && up > h - 9) return done(up > h - 3 ? tone(trim, '#ffffff', 0.2) : up > h - 6 ? trim : tone(trim, soot, 0.45));      // cornice
    if (up < 7) return done(tone(trim, soot, 0.35 + hash(Math.floor(u / 14), 0, seed) * 0.15));                                           // plinth
    const x0 = bay * 0.28, x1 = bay * 0.72, y0 = door ? 7 : floor * 0.26, y1 = floor * 0.82, state = door ? 'door' : win(i, j);
    if (fu > x0 && fu < x1 && fv > y0 && fv < y1) {
      const p = (fu - x0) / (x1 - x0), q = (fv - y0) / (y1 - y0), edge = fu < x0 + 1.8 || fv > y1 - 2;
      if (state === 'hole') return edge ? done(tone(col, soot, 0.6)) : null;
      if (state === 'sky') return null;
      if (edge) return done(tone(col, soot, 0.55));                                                                                        // the wall's own thickness
      if (state === 'door') return done(Math.abs(p - 0.5) < 0.04 || Math.abs(q - 0.5) < 0.04 ? tone('#3c2c3c', soot, 0.4) : q > 0.84 ? tone(glassCol, '#8090b0', 0.2) : '#4c3444');
      if (state === 'board') return done(tone('#5c4438', soot, ((fv * 0.5 | 0) % 3) * 0.16));
      const bar = Math.abs(p - 0.5) < 0.06 || Math.abs(q - 0.5) < 0.035 || p < 0.07 || p > 0.93 || q < 0.05 || q > 0.95;
      if (state === 'fire') { const n = hash(Math.floor(fu / 3), Math.floor(fv / 4), seed + i); return q < 0.35 + n * 0.3 ? '#ffd070' : q < 0.7 + n * 0.2 ? '#f48434' : '#a83a24'; }
      if (bar) return done(state === 'lit' ? '#6c4030' : tone(trim, soot, 0.4));
      if (state === 'lit') return q > 0.6 ? '#ffc868' : '#ffe09c';
      return done(p + q > 1.15 && p + q < 1.36 ? tone(glassCol, '#a0b0d0', 0.28) : glassCol);                                               // a slant of reflected sky
    }
    if (fu > x0 - 4 && fu < x1 + 4) {
      if (fv >= y1 && fv < y1 + 6) return done(tone(trim, soot, state === 'fire' ? 0.55 : fv < y1 + 1.5 ? 0.35 : 0.08));                     // lintel
      if (!door && fv <= y0 && fv > y0 - 4) return done(fv > y0 - 1.4 ? tone(trim, '#ffffff', 0.25) : tone(trim, soot, 0.25));                // sill
    }
    let t = brickTone(u, v, z, col, { seed, dark: soot });
    if (!door && fu > x0 - 2 && fu < x1 + 2 && fv <= y0 - 4 && fv > y0 - 9) t = tone(t, soot, 0.35);                                         // the sill's shadow
    if (state === 'fire' && fv > y1) t = tone(t, soot, 0.5);
    if (j > 0 && fv < 3) return done(tone(trim, soot, fv < 1.2 ? 0.45 : 0.15));                                                               // a band at each floor
    if (gone && h - gone - up < 4) t = tone(t, '#ffd8b0', 0.22);                                                                              // raw edge of the break
    return done(t);
  };
}

// ---------------------------------------------------------------- domes and columns

// A ribbed dome lit point by point. ramp: dark to light. to: which way the light is.
export function ribbedDome(c, cx, base, rx, ry, ramp, to = [0.7, -0.4], ribs = 9) {
  const L = Math.hypot(to[0], to[1], 0.45);
  for (let y = Math.floor(base - ry); y < base; y++) {
    const ny = (y + 0.5 - base) / ry, half = Math.sqrt(Math.max(0, 1 - ny * ny));
    for (let x = Math.round(cx - rx * half); x < Math.round(cx + rx * half); x++) {
      const nx = (x + 0.5 - cx) / rx, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), turn = Math.asin(Math.max(-1, Math.min(1, nx / (half || 1)))) / Math.PI * ribs;
      let k = (nx * to[0] + ny * to[1] + nz * 0.45) / L * 0.5 + 0.5; const f = turn - Math.floor(turn);
      if (f < 0.13) k += 0.12; else if (f > 0.87) k -= 0.14;
      k += ((x + y) % 2 ? 0.02 : -0.02);
      rect(c, ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(k * ramp.length)))], x, y, 1, 1);
    }
  }
}

// Upright columns between x0 and x1: each a round shaft with a cap, a foot and dark behind.
export function columns(c, x0, x1, top, foot, n, [deep, shade, mid, lit], side = 1) {
  rect(c, deep, x0, top, x1 - x0, foot - top);
  const w = (x1 - x0) / (n * 1.7 - 0.7);
  for (let i = 0; i < n; i++) {
    const x = Math.round(x0 + i * w * 1.7), W1 = Math.max(1, Math.round(w));
    rect(c, mid, x, top, W1, foot - top);
    if (W1 > 1) rect(c, shade, side > 0 ? x : x + Math.ceil(W1 * 0.6), top, Math.ceil(W1 * 0.4), foot - top);
    rect(c, lit, side > 0 ? x + W1 - 1 : x, top, 1, foot - top);
    if (W1 > 2) { rect(c, lit, x - 1, top, W1 + 2, 1); rect(c, mid, x - 1, foot - 1, W1 + 2, 1); }
  }
}

// ---------------------------------------------------------------- ground and water

// Loose bricks and stones, each with a lit top, a face and a shadow. Nearer ones are bigger.
// shape(k) lifts the heap: give 0..1 across, get pixels of height.
export function rubble(c, { x0, x1, y0, y1, n = 120, seed = 5, size = [2, 7], cols = ['#a8705c', '#7c5450', '#9c8c84', '#5c4850'], light = '#ffd0a0', dark = '#1c1422', side = 1, shape = null }) {
  const r = rnd(seed), all = [];
  for (let i = 0; i < n; i++) { const k = r(), d = r(); all.push([x0 + (x1 - x0) * k, y0 + (y1 - y0) * d - (shape ? shape(k) * r() : 0), y0 + (y1 - y0) * d, size[0] + (size[1] - size[0]) * (0.25 + d * 0.75) * (0.5 + r() * 0.7), cols[(r() * cols.length) | 0], r() - 0.5]); }
  all.sort((a, b) => a[2] - b[2] || a[1] - b[1]);
  for (const [x, y, , s, col, t] of all) {
    const w = s * 1.5, h = s * 0.8, d = s * 0.5, q = t * s * 0.7;
    c.globalAlpha = 0.55; poly(c, dark, [[x - w * 0.7 - side * s * 0.5, y + h * 0.4], [x + w * 0.7 - side * s * 0.5, y + h * 0.4], [x + w * 0.6, y + h * 0.75], [x - w * 0.6, y + h * 0.75]]); c.globalAlpha = 1;
    poly(c, tone(col, dark, 0.35), [[x - w / 2, y - h / 2 + q * 0.5], [x + w / 2, y - h / 2 - q * 0.5], [x + w / 2, y + h / 2 - q * 0.5], [x - w / 2, y + h / 2 + q * 0.5]]);
    poly(c, tone(col, light, 0.3), [[x - w / 2, y - h / 2 + q * 0.5], [x - w / 2 + d, y - h / 2 - d * 0.7 + q * 0.5], [x + w / 2 + d * 0.5, y - h / 2 - d * 0.7 - q * 0.5], [x + w / 2, y - h / 2 - q * 0.5]]);
    if (s > 3) rect(c, tone(col, light, 0.5), side > 0 ? x + w / 2 - 1 : x - w / 2, y - h / 2 + 1, 1, h * 0.7);
  }
}

// A stone or cobbled floor running to the vanishing point.
export function paving(c, cam, y0, cols, { seed = 4, line = '#2a1c30', light = '#ffd8a8', step = 20, specks = 700, wide = 60 } = {}) {
  const r = rnd(seed);
  wash(c, cols, y0, H);
  for (let y = y0 + 1, d = 1.2; y < H; y += d, d *= 1.24) { c.globalAlpha = 0.35; rect(c, line, 0, y, W, 1); c.globalAlpha = 0.2; rect(c, light, 0, y + 1, W, 1); }
  const t = (y0 - cam.hy) / (H - cam.hy);
  c.globalAlpha = 0.28; for (let i = -step; i <= step; i++) stroke(c, line, [[cam.vx + i * wide * t, y0], [cam.vx + i * wide, H]], 1); c.globalAlpha = 1;
  for (let i = 0; i < specks; i++) { const k = Math.pow(r(), 0.7), y = y0 + k * (H - y0); rect(c, r() > 0.55 ? line : tone(cols[cols.length >> 1], light, 0.35), r() * W, y, 1 + k * 4, 1); }
}

// Water between y0 and y1 that mirrors src, a canvas holding the picture above it.
// glints: [x, half width, colour] for each light that lies on the water.
export function water(c, f, src, { y0, y1, tint = '#0c1430', strength = 0.35, squash = 1.4, sway = 3, lines = '#8ca0c8', glints = [], seed = 2, x0 = 0, x1 = W }) {
  rect(c, tint, x0, y0, x1 - x0, y1 - y0);
  for (let y = y0; y < y1; y++) {
    const k = (y - y0) / (y1 - y0), sy = Math.max(0, Math.round(y0 - 1 - (y - y0) * squash)), dx = Math.round((Math.sin(y * 0.9 - f * 0.45) + Math.sin(y * 0.37 + f * 0.21) * 0.8) * sway * (0.25 + k));
    c.drawImage(src, x0, sy, x1 - x0, 1, x0 + dx, y, x1 - x0, 1);
  }
  c.globalAlpha = strength; rect(c, tint, x0, y0, x1 - x0, y1 - y0); c.globalAlpha = 1;
  for (let i = 0; i < 60; i++) {                                        // ripples, longer and slower close to us
    const a = hash(i, 1, seed), b = Math.pow(hash(i, 2, seed), 0.8), y = y0 + 1 + b * (y1 - y0 - 2), x = x0 + ((a * 900 + f * (0.2 + b * 0.5) * (i % 2 ? 1 : -1)) % (x1 - x0) + (x1 - x0)) % (x1 - x0);
    c.globalAlpha = 0.16 + 0.2 * hash(i, (f / 5 + i) | 0, seed); rect(c, i % 3 ? lines : '#060818', x, y, 3 + b * 16, 1);
  }
  c.globalAlpha = 1;
  for (const [gx, gw, col] of glints) for (let y = y0 + 1; y < y1; y += 2) {
    const k = (y - y0) / (y1 - y0), n = hash(y, (f / 2) | 0, gx), w = gw * (0.35 + k * 0.9) * (0.3 + n * 0.9);
    if (n > 0.16) rect(c, tone(col, '#ffffff', n > 0.7 ? 0.3 : 0), gx - w / 2 + Math.sin(y * 0.7 + f * 0.4) * (1 + k * 4), y, w, 1);
  }
}

// ---------------------------------------------------------------- flags

// A flag flying from (x, y), w long and h deep. dir 1 blows right, -1 left. design(k, q)
// gives the colour at k along and q down, both 0..1. The folds catch the light.
export function clothFlag(c, f, x, y, w, h, { design, dir = 1, seed = 0, far = 0, haze = '#d87858', warm = '#ffc070', cool = '#401028' }) {
  const rows = Math.max(1, Math.round(h));
  for (let i = 0; i < w; i++) {
    const k = i / w, a = f * 0.42 + seed * 1.7 - k * 6.2, dy = Math.sin(a) * h * 0.16 * Math.pow(k, 0.8) + k * k * h * 0.18, lit = Math.cos(a), X = Math.round(x + dir * (i + 1) - (dir < 0 ? 0 : 1)), top = Math.round(y + dy);
    let was = null, from = 0;
    for (let j = 0; j <= rows; j++) {
      const col = j < rows ? design(k, (j + 0.5) / rows, w / h) : null;
      if (col === was) continue;
      if (was) { let t = lit > 0.45 ? tone(was, warm, 0.28) : lit < -0.4 ? tone(was, cool, 0.4) : was; if (far) t = tone(t, haze, far); rect(c, t, X, top + from, 1, j - from); }
      was = col; from = j;
    }
  }
}

export function flagPole(c, x, y0, y1, w, { col = '#4c3040', lit = '#ffd8a0', ball = '#d89838' } = {}) {
  rect(c, col, x - w / 2, y0, w, y1 - y0); rect(c, lit, x + w / 2 - 1, y0, 1, y1 - y0);
  if (w > 1) { oval(c, ball, x, y0 - w, w * 0.9, w * 0.9); rect(c, '#fff0b0', x, y0 - w - 1, 1, 1); }
}

const star = (x, y, R) => { const d = Math.hypot(x, y); if (d > R) return false; const a = ((Math.atan2(x, -y) / (Math.PI * 2) * 5) % 1 + 1) % 1, e = Math.abs(a - 0.5) * 2; return d < R * (0.38 + 0.62 * Math.pow(e, 2.2)); };
// Flags of countries the textbook names among the new nations, plus plain cloth.
export const FLAGS = {
  india: (k, q, r) => { const d = Math.hypot((k - 0.5) * r, q - 0.5); return d < 0.04 || (d > 0.11 && d < 0.16) ? '#28408c' : q < 0.34 ? '#f09030' : q < 0.67 ? '#f8f0e0' : '#2c8444'; },
  ghana: (k, q, r) => star((k - 0.5) * r, q - 0.5, 0.18) ? '#181018' : q < 0.34 ? '#c82c30' : q < 0.67 ? '#f4c440' : '#2c8444',
  indonesia: (k, q) => q < 0.5 ? '#cc2c34' : '#f8f0e4',
  nigeria: k => k < 0.34 || k > 0.66 ? '#248048' : '#f8f0e4',
  algeria: (k, q, r) => { const x = (k - 0.5) * r, y = q - 0.5, m = Math.hypot(x, y) < 0.25 && Math.hypot(x - 0.07, y) > 0.2; return m || star(x - 0.1, y, 0.12) ? '#cc2c34' : k < 0.5 ? '#248048' : '#f8f0e4'; }
};

// ---------------------------------------------------------------- people

// One solid person, about four heads tall, h pixels from crown to sole, feet at (x, y).
// Good from 24 to 80 pixels. For the hero of a shot use closeup.js or heroes.js.
//   view 'front' | 'back' | 'side', dir 1 faces right, light 1 lit from the right
//   coat, legs, skin, hair, gown (a long skirt or robe), sash
//   hat 'none' 'cap' 'felt' 'scarf' 'turban' 'kufi' 'wrap' 'tin' 'straw', hatCol
//   arm 'down' 'up' 'carry' 'cheer', ph 0..2PI sways or waves the arms, hold(c, x, y, s)
export function person(c, x, y, h, o = {}) {
  const s = h / 105, w = Math.ceil(120 * s) + 8, hh = Math.ceil(h * 1.45) + 8, k = sheet(g => paintPerson(g, w / 2, hh - 4, s, o), w, hh);
  if (h >= 30 && o.line !== null) outline(k.getContext('2d'), w, hh, o.line ?? '#1c1026');
  c.drawImage(k, Math.round(x - w / 2), Math.round(y - hh + 4));
}

function paintPerson(c, cx, fy, s, o) {
  const { view = 'side', dir = 1, light = 1, coat = '#5c5070', legs = '#3c3448', skin = '#d8a078', hair = '#2c1c1c', gown = false, sash, hat = 'none', hatCol = '#4c3a4a', arm = 'down', ph = 0, glowCol = '#ffc890', darkCol = '#1c1430', bend = 0, shoe = '#241a24' } = o;
  const lean = (u, v) => v < 76 ? u + bend * (76 - v) * 0.5 : u, P = pts => pts.map(([u, v]) => [cx + dir * lean(u, v) * s, fy + (v + (v < 76 ? bend * (76 - v) * 0.22 : 0) - 113) * s]), n = v => Math.max(1, v * s), big = s > 0.4;
  const D = (t, q = 0.35) => tone(t, darkCol, q), L = (t, q = 0.4) => tone(t, glowCol, q), sw = Math.sin(ph), side = view === 'side', e = light * dir;      // e: is the lit edge in front (1) or behind (-1)
  const limb = (col, pts, w0, w1) => { stroke(c, col, P(pts), n(w0), n(w1)); };
  const armTo = (near) => {
    const b = side ? (near ? -4 : 6) : near ? 12 : -12, col = near ? coat : D(coat, 0.25), up = arm === 'cheer' || (arm === 'up' && near);
    const pts = up ? [[b, 50], [b + (side ? 17 : b * 0.7), side ? 43 : 36], [b + (side ? 27 : b * 0.6) + sw * 3, (side ? 19 : 12) + sw * 3]] : arm === 'carry' ? [[b, 50], [b + (side ? 1 : b * 0.4), 64], [side ? 20 : b * 0.4, 66 + sw * 2]] : [[b, 50], [b + (side ? -2 : b * 0.35), 63], [b + (side ? sw * 9 : b * 0.2), 77]];
    limb(col, pts.slice(0, 2), 9, 7); limb(col, pts.slice(1), 7, 6);
    if (big) { limb(near ? L(coat, 0.3) : coat, [[pts[0][0] + e * 2, pts[0][1]], [pts[1][0] + e * 2, pts[1][1]], [pts[2][0] + e, pts[2][1]]], 1.6, 1); }
    const [hx, hy] = P([pts[2]])[0]; oval(c, skin, hx, hy, n(3.4), n(3.6)); if (big) rect(c, L(skin, 0.5), hx + (light > 0 ? 0 : -1), hy - 1, 1, 1);
    if (near && o.hold) o.hold(c, hx, hy, s);
  };
  armTo(false);
  if (gown) {
    const g = [[-9, 66], [9, 66], [14 + sw, 108], [-14 + sw, 108]];
    poly(c, shoe, P([[-9, 106], [10, 106], [11, 113], [-9, 113]])); poly(c, legs, P(g));
    poly(c, D(legs), P(e > 0 ? [[-9, 66], [-2, 66], [-5 + sw, 108], [-14 + sw, 108]] : [[2, 66], [9, 66], [14 + sw, 108], [5 + sw, 108]]));
    if (big) { limb(D(legs, 0.25), [[3, 72], [4 + sw, 106]], 1.5); limb(L(legs, 0.35), [[e * 8, 70], [e * 12 + sw, 106]], 2); }
    if (sash) limb(sash, [[-13 + sw, 105], [13 + sw, 105]], 3);
  } else for (const q of [1, -1]) {
    const a = side ? q * sw * 12 : q * 5, hx = side ? q : q * 5, col = q > 0 && side ? D(legs, 0.25) : legs;
    limb(col, [[hx, 72], [hx + a * 0.45, 91], [hx + a * 0.8, 107]], 10, 7); limb(shoe, [[hx + a * 0.8 - 2, 110], [hx + a * 0.8 + (side ? 7 : 1), 110]], 6);
    if (big) limb(L(legs, 0.3), [[hx + e * 3, 76], [hx + a * 0.45 + e * 2, 91], [hx + a * 0.8 + e * 2, 104]], 1.4);
  }
  poly(c, coat, P([[-5, 41], [5, 41], [side ? 11 : 14, 47], [side ? 9 : 11, 66], [12, 80], [-12, 80], [side ? -9 : -11, 66], [side ? -11 : -14, 47]]));
  poly(c, D(coat), P(e > 0 ? [[-5, 41], [-14, 47], [-11, 66], [-12, 80], [-4, 80], [-3, 60], [-7, 50]] : [[5, 41], [14, 47], [11, 66], [12, 80], [4, 80], [3, 60], [7, 50]]));
  limb(L(coat, 0.45), [[e * 11, 49], [e * 9, 64], [e * 10, 78]], 1.6);
  if (big && view !== 'back') { limb(D(coat, 0.45), [[side ? 6 : 0, 43], [side ? 5 : 0, 79]], 1); for (let v = 50; v < 76; v += 9) rect(c, L(coat, 0.6), ...P([[side ? 7.5 : 1.5, v]])[0], 1, 1); }
  if (big && view === 'back') limb(D(coat, 0.3), [[0, 46], [0, 78]], 1);
  if (sash) { limb(sash, [[-10, 67], [10, 67]], 4); if (gown) limb(sash, [[-10, 46], [9, 66]], 5); }
  // neck and head
  limb(D(skin, 0.3), [[0, 36], [0, 42]], 9);
  if (view === 'back') { poly(c, hair, curve(P([[-12, 24], [-9, 12], [0, 8], [9, 12], [12, 24], [10, 36], [0, 40], [-10, 36]]), true)); oval(c, skin, ...P([[-12, 28]])[0], n(2), n(4)); oval(c, skin, ...P([[12, 28]])[0], n(2), n(4)); limb(L(hair, 0.35), [[e * 6, 13], [e * 9, 24], [e * 8, 34]], 1.5); }
  else if (side) {
    poly(c, skin, P([[-8, 18], [0, 12], [10, 15], [13, 22], [13, 26], [17, 31], [13, 33], [13, 37], [10, 41], [3, 42], [-7, 36]]));
    poly(c, e > 0 ? D(skin, 0.28) : L(skin, 0.25), P([[-8, 22], [1, 24], [2, 36], [8, 41], [3, 42], [-7, 36]]));
    poly(c, hair, curve(P([[-11, 34], [-12, 18], [-5, 9], [5, 8], [12, 14], [9, 18], [1, 19], [-1, 27], [-4, 36]]), true));
    const [ex, ey] = P([[9, 25]])[0]; rect(c, '#1c0f18', ex - 0.5, ey, Math.max(1, 2 * s), Math.max(1, 3.5 * s));
    if (big) { limb(hair, [[6, 21], [12, 21]], 1.5); limb('#8c4440', [[10, 36], [13, 35]], 1); rect(c, L(skin, 0.5), ...P([[11, 28]])[0], 1, 1); oval(c, D(skin, 0.15), ...P([[-2, 28]])[0], n(2.4), n(3.6)); }
  } else {
    poly(c, skin, curve(P([[-11, 22], [-8, 12], [0, 10], [8, 12], [11, 22], [9, 34], [0, 42], [-9, 34]]), true));
    poly(c, D(skin, 0.22), P(e > 0 ? [[-11, 18], [-5, 18], [-6, 32], [-1, 41], [-9, 34]] : [[11, 18], [5, 18], [6, 32], [1, 41], [9, 34]]));
    poly(c, hair, curve(P([[-12, 26], [-12, 14], [-5, 8], [5, 8], [12, 14], [12, 26], [9, 17], [0, 15], [-9, 17]]), true));
    for (const q of [-1, 1]) { const [ex, ey] = P([[q * 5 + 1, 25]])[0]; rect(c, '#1c0f18', ex - 0.5, ey, Math.max(1, 2 * s), Math.max(1, 3.4 * s)); if (big) limb(hair, [[q * 5 - 2, 21], [q * 5 + 3, 21]], 1); }
    if (big) { limb(D(skin, 0.4), [[1, 27], [2, 31]], 1); limb(o.smile ? '#a8403c' : '#8c4440', o.smile ? [[-4, 34], [0, 36], [5, 34]] : [[-3, 35], [4, 35]], 1); if (o.smile) limb('#fff4e8', [[-2, 34.6], [3, 34.6]], 1); }
  }
  const hi = L(hatCol, 0.45), lo = D(hatCol, 0.4), cap = pts => poly(c, hatCol, curve(P(pts), true));
  if (hat === 'cap') { cap([[-13, 19], [-12, 10], [-3, 5], [8, 6], [14, 14], [side ? 19 : 13, 19], [0, 20]]); limb(hi, [[e * 4, 7], [e * 11, 13]], 2); limb(lo, [[-12, 19], [side ? 18 : 12, 19]], 1.5); }
  if (hat === 'felt') { limb(hatCol, [[-17, 17], [17, 17]], 4); cap([[-11, 17], [-10, 5], [0, 3], [10, 5], [11, 17]]); limb(lo, [[-11, 14], [11, 14]], 3); limb(hi, [[e * 8, 6], [e * 9, 12]], 2); }
  if (hat === 'straw') { limb(hatCol, [[-21, 17], [21, 17]], 4); cap([[-12, 17], [-9, 4], [0, 0], [9, 4], [12, 17]]); limb(lo, [[-11, 15], [11, 15]], 2); limb(hi, [[e * 6, 3], [e * 10, 13]], 2); }
  if (hat === 'kufi') { cap([[-12, 18], [-11, 8], [0, 5], [11, 8], [12, 18], [0, 19]]); limb(lo, [[-11, 17], [11, 17]], 2); for (let v = -8; v < 10; v += 5) rect(c, hi, ...P([[v, 12]])[0], 1, 1); }
  if (hat === 'turban' || hat === 'wrap') { const t = hat === 'wrap' ? 3 : 0; cap([[-14, 20], [-16, 10], [-7, 1 - t], [7, 0 - t], [16, 9], [14, 19], [0, 17]]); limb(lo, [[-13, 16], [0, 9], [13, 4]], 1.5); limb(lo, [[-9, 4], [4, 9], [13, 16]], 1.2); limb(hi, [[e * 6, 1], [e * 14, 9]], 2); }
  if (hat === 'scarf') {
    cap(view === 'side' ? [[-13, 38], [-14, 18], [-6, 7], [5, 6], [13, 13], [8, 17], [2, 20], [1, 30], [4, 41], [-5, 44]] : view === 'back' ? [[-14, 36], [-13, 14], [0, 5], [13, 14], [14, 36], [0, 46]] : [[-13, 20], [-12, 10], [0, 5], [12, 10], [13, 20], [0, 16]]);
    if (big && view !== 'front') for (let v = 12; v < 40; v += 5) for (let u = -11 + (v % 2) * 2; u < (v < 17 ? 8 : view === 'back' ? 12 : -1); u += 4) rect(c, hi, ...P([[u, v]])[0], 1, 1);      // a spotted cloth, so it never reads as hair
    limb(hi, [[e * 5, 7], [e * 11, 14]], 2); if (side) limb(lo, [[-12, 24], [-4, 40]], 1.5); if (view === 'back') limb(lo, [[0, 12], [0, 40]], 1.2); if (view !== 'front') poly(c, hatCol, P([[side ? -10 : -5, 38], [side ? -4 : 5, 42], [side ? -9 : 3, 52], [side ? -15 : -4, 50]]));
  }
  if (hat === 'tin') { cap([[-18, 18], [-10, 7], [0, 4], [10, 7], [18, 18], [0, 20]]); limb(hi, [[e * 4, 6], [e * 14, 15]], 2); limb(lo, [[-17, 18], [17, 18]], 2); }
  armTo(true);
}

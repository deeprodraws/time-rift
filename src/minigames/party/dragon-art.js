// The lantern festival of Lantern Dragons (chapter 20): the town square at night, the
// dragons, and everything that glows.
//
// The place has three layers that slide past each other a little: the far town with the
// moon and the pagoda, the square with its gate, and plum branches close to the eye.
// lift(x, y) says how high the ground is at a spot (the terrace before the gate, the round
// stage in the middle); dragon.js uses the same numbers, so dragons really climb the steps.
// A dragon is built from round shapes in three dimensions and turned sixteen ways, once,
// and then colored for each player.
import { canvasTex, sh, mixc, rgb, rng, LINE } from '../../fight/paint.js';
import { makePerson } from '../../core/people.js';

export const WW = 504, CAM = 24;                                         // the world is a little wider than the screen
export const FIELD = { x0: 32, x1: 472, y0: 116, y1: 211 };
export const STAGE = { x: 252, y: 171, rx: 74, ry: 25, h: 6 }, TERR = { y0: 128, y1: 141, h: 9 };
// the four lanterns: the spot on the ground, and where the lantern itself is
export const SPOTS = [{ x: 112, y: 121, bx: 112, by: 67 }, { x: 392, y: 121, bx: 392, by: 67 }, { x: 80, y: 206, bx: 77, by: 235, boat: true }, { x: 424, y: 206, bx: 427, by: 235, boat: true }];
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), mod = (a, b) => ((a % b) + b) % b;
const stageAt = (x, y) => Math.hypot((x - STAGE.x) / STAGE.rx, (y - STAGE.y) / STAGE.ry);
export const lift = (x, y) => TERR.h * clamp((TERR.y1 - y) / (TERR.y1 - TERR.y0), 0, 1) + STAGE.h * clamp((1.06 - stageAt(x, y)) * 9, 0, 1);

const hash = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const noise = (x, y, s) => { x /= s; y /= s; const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v; };
const pack = h => { const [r, g, b] = rgb(h); return (255 << 24 | b << 16 | g << 8 | r) >>> 0; };

// ---------- the town ----------
// night stone, from shade through lantern light to its brightest
const STONE = ['#15143a', '#1d1b48', '#282457', '#372c64', '#52366c', '#7d4568', '#b05f56', '#dd8d4c', '#f8c065', '#ffe8a6'];
const TILE = ['#1c2150', '#27306a', '#354484', '#4a61a2', '#7f9ccc'];

// A soft round light, painted in steps.
const glow = (p, col, x, y, rx, ry, a) => { for (let i = 5; i > 0; i--) p.E(col, x, y, rx * i / 5, ry * i / 5, a / 5 * 1.3); };
// A little hanging lantern, for the hundreds that only decorate.
function lamp(p, x, y, r = 2, col = '#ff5a3a') {
  glow(p, col, x, y, r * 4.5, r * 4, 0.3); p.R('#6a2438', x, y - r - 1, 1, 1); p.E(sh(col, -0.6), x + 0.5, y + 0.5, r + 0.6, r + 0.3); p.E(col, x + 0.5, y + 0.2, r, r * 0.9); p.R('#ffe9a0', x - (r > 2 ? 1 : 0), y - 1, r > 2 ? 2 : 1, r); p.R('#ffc850', x, y + r + 1, 1, r > 2 ? 3 : 1);
}
// A string of them, hanging in a curve from one place to another.
function garland(p, x0, y0, x1, y1, sag, n, r = 1.5) {
  const at = k => [x0 + (x1 - x0) * k, y0 + (y1 - y0) * k + Math.sin(k * Math.PI) * sag]; for (let i = 0; i <= 80; i++) { const [x, y] = at(i / 80); p.R('#2a1a44', x, y); }
  for (let i = 1; i < n; i++) { const [x, y] = at(i / n); lamp(p, Math.round(x), Math.round(y) + 2, r, ['#ff5a3a', '#ffb43c', '#ff7a4a'][i % 3]); }
}
// A curved roof of glazed tiles: y is its ridge, the corners of the eaves sweep up.
function roof(p, cx, y, hw, h, o = {}) {
  const full = hw + 7, rw = hw * (o.ridge ?? 0.7), C = o.col || TILE;
  for (let j = 0; j <= h; j++) {
    const t = j / h, w = rw + (full - rw) * Math.pow(t, 1.7);
    for (let i = -Math.round(w); i <= w; i++) {
      const u = Math.abs(i) / full, yy = Math.round(y + j - Math.pow(u, 5) * 8 * t), edge = w - Math.abs(i) < 1.2;
      const wave = mod(i / (0.72 + 0.28 * t) + 200, 4), shine = noise(cx + i, y + j * 2, 9);
      let c = C[wave < 1 ? 0 : wave < 2 ? 1 : wave < 3 ? 2 : shine > 0.55 ? 3 : 2]; if (edge) c = C[3]; if (t < 0.35 && shine > 0.6 && wave > 1) c = C[4];
      if (j === h) c = LINE; else if (j === h - 1) c = mod(i, 4) < 2 ? '#ffb45a' : '#b5583e'; else if (j === h - 2 && h > 6) c = '#6a3454';
      p.R(c, cx + i, yy);
    }
  }
  // the ridge, with its raised ends, under a little snow
  p.R(LINE, cx - rw - 1, y - 3, rw * 2 + 3, 4); p.R(C[2], cx - rw, y - 2, rw * 2 + 1, 2); for (let i = -Math.round(rw); i <= rw; i++) if (noise(cx + i, y, 6) > 0.36) p.R('#c5d4f4', cx + i, y - 3, 1, 1);
  for (const s of [-1, 1]) { p.R(LINE, cx + s * rw - 1, y - 7, 4, 5); p.R(C[3], cx + s * rw, y - 6, 2, 4); p.R('#ffc65a', cx + s * (rw + 1), y - 6, 1, 1); }
}
// Paper windows with a wooden lattice, light behind them.
function pane(p, x, y, w, h, lit) {
  p.R('#2a1230', x - 1, y - 1, w + 2, h + 2); for (let j = 0; j < h; j++) p.R(lit ? mixc('#ffe08a', '#f08a3c', j / h) : '#3a3468', x, y + j, w, 1);
  for (let i = 2; i < w; i += 3) p.R(lit ? '#a24c30' : '#241c4a', x + i, y, 1, h); for (let j = 2; j < h; j += 3) p.R(lit ? '#a24c30' : '#241c4a', x, y + j, w, 1);
}
// A wooden house: posts, windows, a door, one or two roofs. base is where it meets the ground.
function house(p, cx, hw, base, h, o = {}) {
  const { R } = p, top = base - h;
  R(LINE, cx - hw - 1, top, hw * 2 + 2, h + 1); R('#54284e', cx - hw, top, hw * 2, h); R('#7a3a54', cx - hw, top, hw * 2, 3); R('#36204a', cx - hw, base - 5, hw * 2, 5); R('#5c4a7c', cx - hw, base - 5, hw * 2, 1);
  const n = o.n || Math.max(2, Math.round(hw / 8)), step = hw * 2 / n;
  for (let i = 0; i < n; i++) { const x = Math.round(cx - hw + step * i) + 2, w = Math.round(step) - 4, door = o.door === i; pane(p, x, top + 5, w, door ? h - 7 : h - 12, hash(cx + i, base) < 0.8); }
  for (let i = 0; i <= n; i++) { const x = Math.round(cx - hw + step * i) - 1; R('#8c2f3c', x, top, 2, h); R('#d8604a', x, top, 1, h); }
  if (o.up) { const uh = hw * 0.66; R(LINE, cx - uh - 1, top - 20, uh * 2 + 2, 14); R('#54284e', cx - uh, top - 20, uh * 2, 14); for (let i = 0; i < 4; i++) pane(p, Math.round(cx - uh + 3 + i * (uh * 2 - 4) / 4), top - 17, Math.round((uh * 2 - 14) / 4), 7, i !== 2); roof(p, cx, top - 31, uh, 12, o); }
  roof(p, cx, top - 8, hw, 11, o);
}

// the far town: sky, moon, hills, the pagoda and a slope full of lit windows
export const farTex = S => canvasTex(S, 'dr_far', WW, 122, (p, W) => {
  const { R, A, E, P } = p, r = rng(41), C = ['#0d1034', '#141845', '#222058', '#3a2a6c', '#5c3a7c', '#8a5284', '#c47a86'];
  for (let y = 0; y < 122; y++) { const q = clamp(y / 100 * 6, 0, 5.99), i = Math.floor(q); R(mixc(C[i], C[i + 1], Math.round((q - i) * 5) / 5), 0, y, W, 1); }
  for (let i = 0; i < 130; i++) { const x = r() * W, y = r() * 66; R(r() < 0.2 ? '#fff6d8' : '#8f9ce0', x, y); }
  // the full moon of the festival, in thin cloud
  glow(p, '#ffe7b0', 440, 40, 46, 40, 0.3); E('#ffefc4', 440, 40, 14, 14); E('#fffbe8', 438, 38, 11, 11); E('#f0d6a8', 444, 44, 3.4, 2.4, 0.6); E('#f0d6a8', 436, 36, 2.6, 2, 0.5); E('#f0d6a8', 443, 34, 1.6, 1.4, 0.5);
  for (const [x, y, w] of [[424, 50, 34], [462, 46, 26], [30, 46, 40], [92, 38, 26], [398, 30, 18]]) { E('#8a6aa8', x, y, w / 2, 2.4, 0.5); E('#e0b4b8', x + 4, y - 1, w / 3, 1.3, 0.6); }
  // hills like brush strokes, each paler than the one before it
  for (const [base, amp, col, s] of [[74, 26, '#4a3a78', 3], [84, 20, '#3a3070', 17], [96, 12, '#2a2560', 31]]) for (let x = 0; x < W; x++) { const y = base - amp * Math.pow(noise(x, s, 54), 1.4) - 5 * noise(x, s + 3, 13); R(col, x, y, 1, 122 - y); R(sh(col, 0.5), x, y, 1, 1); if (x % 3 === 0) A('#c89ab8', 0.1, x, y + 8, 3, 20); }
  // the town on the slope
  for (let row = 0; row < 3; row++) for (let i = 0; i < 24; i++) { const x = r() * W, y = 82 + row * 9 + r() * 4, w = 7 + r() * 8; R('#1c1a4c', x - w, y, w * 2, 12); P(row === 2 ? '#2c3470' : '#28285e', [[x - w * 0.7, y - 5], [x + w * 0.7, y - 5], [x + w + 3, y + 1], [x - w - 3, y + 1]]); R('#5868a0', x - w * 0.7, y - 5, w * 1.4, 1); for (let k = -w + 2; k < w - 2; k += 4) if (r() < 0.75) R(['#ffcf6a', '#ff9a4a', '#ffe9a8'][Math.floor(r() * 3)], x + k, y + 3, 2, 2); }
  // the pagoda, a light in every window
  for (let i = 0; i < 6; i++) { const y = 98 - i * 14, w = 17 - i * 1.8; glow(p, '#ff9a4a', 58, y - 3, w + 9, 7, 0.22); R(LINE, 58 - w * 0.7, y - 9, w * 1.4, 11); R('#6a2c4c', 58 - w * 0.7 + 1, y - 9, w * 1.4 - 2, 10); for (let k = -1; k < 2; k++) R('#ffd67a', 57 + k * w * 0.4, y - 6, 2, 5); roof(p, 58, y - 14, w * 0.86, 6, { ridge: 0.5 }); for (const s of [-1, 1]) lamp(p, Math.round(58 + s * (w + 4)), y - 7, 1); }
  R(LINE, 57, 2, 4, 14); R('#ffc65a', 58, 3, 2, 12); E('#ffe9a0', 59, 8, 2, 2);
  for (let i = 0; i < 5; i++) A('#d898a8', 0.05, 0, 92 + i * 6, W, 30);
});

const LAMPS = [[112, 116, 1], [392, 116, 1], [252, 112, 1.9], [14, 150, 1], [490, 152, 0.8], [80, 214, 0.9], [424, 214, 0.9], [182, 142, 0.7], [322, 142, 0.7], [162, 196, 0.55], [342, 196, 0.55]];
const lightAt = (x, y) => { let l = 0; for (const [a, b, k] of LAMPS) { const d = Math.hypot(x - a, (y - b) * 1.9); l += k * 0.62 / (1 + d * d / 760); } return l; };
// wet stone carries each light down toward the eye, broken into dashes
const streakAt = (x, y) => { let l = 0; for (const [a, b, k] of LAMPS) { const v = y - b; if (v < 0 || v > 66) continue; const w = 3.5 + v * 0.13, u = Math.abs(x - a + (noise(a, y, 3) - 0.5) * 9) / w; if (u < 1) l += k * (1 - u) * (1 - v / 66) * (noise(x * 0.35, y * 2.4, 3) > 0.42 ? 0.62 : 0.12); }
  // the gate stands open, and its light runs far down the steps
  const u = Math.abs(x - 252 + (noise(5, y, 3) - 0.5) * 12) / (17 + (y - 112) * 0.2); if (y > 112 && u < 1) l += (1 - u * u) * (1 - (y - 112) / 120) * (noise(x * 0.3, y * 2.2, 3) > 0.4 ? 0.5 : 0.16);
  return l; };

function ground(p) {
  const y0 = 100, h = 118, im = p.c.getImageData(0, y0, WW, h), d = new Uint32Array(im.data.buffer), pal = STONE.map(pack), blue = ['#2a3a78', '#3c56a0', '#6f93d0'].map(pack);
  for (let y = y0; y < y0 + h; y++) for (let x = 0; x < WW; x++) {
    const s = stageAt(x, y + STAGE.h), side = stageAt(x, y);
    let v = lightAt(x, y) * 6.6 + 1.5 + (noise(x, y * 1.7, 13) - 0.5) * 1.3, seam = false;
    if (y > 120 && y < 141) {                                             // broad steps down from the terrace, right across the square
      const k = (y - 121) % 5; v += k === 0 ? 2.1 : k === 1 ? 1.1 : k > 3 ? -1.7 : -0.3; if (k > 1) v -= 0.4; seam = mod(x + Math.floor((y - 121) / 5) * 13, 31) < 1;
    } else if (s < 1) {                                                   // the round stage: rings of stone and a cloud pattern
      const a = Math.atan2((y + STAGE.h - STAGE.y) * 2.96, x - STAGE.x), q = s * 9; v += 1.3; if (s > 0.94) v += 1.8; else if (s > 0.8) { const c = Math.sin(a * 14) * 0.5 + Math.sin(q * 5); v += c > 0.5 ? 1.2 : -0.6; } else if (q % 1 < 0.16) v -= 1.1; else if (mod(a / 6.283 * (6 + Math.floor(q) * 5), 1) < 0.07) v -= 1.1; if (s < 0.26) { const f = Math.cos(a * 6) * 0.09 + 0.14; v += s < f ? 2 : 0; }
    } else if (side < 1.02 && y > STAGE.y) v += (y - STAGE.y) % 3 === 0 ? 0.7 : -1.2;      // the rim of the stage
    else if (stageAt(x, y - 3) < 1.05 && y > STAGE.y) v -= 1.3;
    else {
      const row = Math.floor((y - 100) / 7), off = (row % 2) * 13, col = Math.floor((x + off) / 26); seam = (y - 100) % 7 === 0 || mod(x + off, 26) < 1; v += (hash(col, row) - 0.5) * 1.1; if ((y - 100) % 7 === 1) v += 0.35;
    }
    if (seam) v -= 1;
    v += streakAt(x, y) * 5.6;
    // puddles hold the sky and the lights
    const w = noise(x + 40, y * 2.6, 23), wet = w > 0.74 && (y > 144 || y < 119); if (wet) v += streakAt(x, y) * 3 - 0.6;
    const i = clamp(Math.floor(v), 0, 9); d[(y - y0) * WW + x] = wet && i < 4 ? blue[w > 0.86 ? 1 : noise(x * 0.4, y * 2, 3) > 0.7 ? 2 : 0] : pal[i];
  }
  p.c.putImageData(im, 0, y0);
}

export const squareTex = S => canvasTex(S, 'dr_square', WW, 270, (p, W) => {
  const { R, A, E, P } = p, r = rng(77);
  ground(p);
  // canal at the right, running back under a moon bridge
  P('#16205a', [[448, 78], [504, 78], [504, 112], [462, 112]]); for (let y = 79; y < 112; y += 2) for (let x = 450; x < W; x++) if (noise(x * 0.4, y * 2, 3) > 0.62) R(noise(x, 9, 7) > 0.5 ? '#ffb45a' : '#4a62b0', x, y);
  for (let x = 440; x < W; x++) { const a = (x - 480) / 34, y = Math.round(94 - 17 * Math.sqrt(Math.max(0, 1 - a * a))), hole = Math.abs(x - 480) < 16 ? Math.round(108 - 21 * Math.sqrt(1 - Math.pow((x - 480) / 16, 2))) : 112; R('#4a4684', x, y, 1, Math.max(0, hole - y)); if (x % 6 < 1) R('#2e2c64', x, y + 3, 1, Math.max(0, hole - y - 3)); R('#c4b4d8', x, y, 1, 2); R('#6e66a4', x, y - 5, 1, 1); if (x % 5 === 0) R('#8a80ba', x, y - 5, 1, 5); if (hole < 112) R('#8a80ba', x, hole - 1, 1, 1); }
  for (const x of [452, 466, 480, 494]) lamp(p, x, Math.round(94 - 17 * Math.sqrt(Math.max(0, 1 - Math.pow((x - 480) / 34, 2)))) - 9, 2);
  // houses to both sides of the gate
  house(p, 24, 26, 108, 30, { up: true, n: 4 }); house(p, 80, 27, 104, 26, { n: 4, door: 1 }); house(p, 142, 28, 106, 31, { n: 4, door: 2 });
  house(p, 362, 28, 106, 31, { n: 4, door: 1 }); house(p, 420, 24, 104, 26, { n: 3, door: 1 });
  // the gate: a wall of brick with an arch, and a hall under a great roof upon it
  R(LINE, 180, 71, 144, 43); for (let y = 72; y < 113; y++) for (let x = 181; x < 323; x++) { const q = Math.floor((y - 72) / 4), sm = (y - 72) % 4 === 0 || mod(x + (q % 2) * 5, 10) < 1; R(sm ? '#3a2c62' : ['#51407c', '#5a4886', '#665292'][Math.floor(hash(Math.floor((x + (q % 2) * 5) / 10), q) * 3)], x, y); }
  for (let x = 181; x < 323; x += 9) { R(LINE, x - 1, 66, 7, 6); R('#7a66a4', x, 67, 5, 6); R('#b4a0cc', x, 67, 5, 1); } R('#8c78b0', 181, 73, 142, 1);
  for (const s of [-1, 1]) glow(p, '#ff9a4a', 252 + s * 40, 94, 26, 22, 0.42); glow(p, '#ffb45a', 252, 100, 40, 26, 0.6);
  for (let x = 233; x < 272; x++) { const k = (x - 252) / 19.5, y = 113 - Math.round(30 * Math.sqrt(1 - k * k)); R('#c89a8a', x, y - 2, 1, 2); R('#2a1230', x, y, 1, 113 - y); if (Math.abs(k) < 0.8) { const y2 = 113 - Math.round(24 * Math.sqrt(1 - k * k / 0.68)); R('#ffb85a', x, y2, 1, 113 - y2); R('#ffe9a8', x, y2 + 7, 1, Math.max(0, 113 - y2 - 7)); } }
  for (const [x, y] of [[244, 101], [250, 98], [257, 101]]) { R('#c45a3a', x, y, 3, 12); R('#e8905a', x, y - 2, 3, 3); }
  house(p, 252, 56, 67, 17, { n: 9 }); for (let i = 0; i < 9; i++) lamp(p, 200 + i * 13, 55, 2);
  for (const s of [-1, 1]) { R('#c23a3c', 252 + s * 40 - 6, 78, 12, 27); R('#f0c050', 252 + s * 40 - 6, 78, 12, 1); R('#f0c050', 252 + s * 40 - 6, 104, 12, 1); E('#ffd676', 252 + s * 40, 90, 4, 4); E('#c23a3c', 252 + s * 40, 90, 2.4, 2.4); }
  // strings of lights over everything
  garland(p, 0, 58, 60, 64, 8, 8); garland(p, 48, 66, 186, 62, 20, 16); garland(p, 318, 62, 452, 66, 20, 16); garland(p, 96, 46, 196, 50, 9, 12, 1); garland(p, 308, 50, 412, 46, 9, 12, 1);
  // left: a food stall under its awning; right: drums and a plum tree
  const stall = (x, y) => { E('#0c0b2a', x + 6, y + 2, 26, 5, 0.5); R(LINE, x - 18, y - 15, 38, 17); R('#7a3c3c', x - 17, y - 14, 36, 15); for (let i = 0; i < 6; i++) R('#9c5444', x - 17 + i * 6, y - 14, 5, 14); R('#ffcf80', x - 19, y - 17, 40, 3); for (const q of [-17, 17]) { R(LINE, x + q - 1, y - 42, 3, 28); R('#c8783c', x + q, y - 42, 1, 28); } for (let i = 0; i < 44; i++) { const e = i % 8; R(e < 4 ? '#e04a40' : '#ffe0b0', x - 21 + i, y - 47 + Math.abs(i - 22) * 0.12, 1, 8 + (e > 0 && e < 3 || e > 4 && e < 7 ? 2 : 0)); } R('#fff0c8', x - 21, y - 47, 44, 1);
    for (const [q, n] of [[-9, 3], [5, 2]]) for (let k = 0; k < n; k++) { R(LINE, x + q - 6, y - 22 - k * 5, 13, 6); R('#e8b468', x + q - 5, y - 21 - k * 5, 11, 4); R('#fff0c0', x + q - 5, y - 21 - k * 5, 11, 1); R('#a8703c', x + q - 5, y - 18 - k * 5, 11, 1); } lamp(p, x - 11, y - 35, 3); lamp(p, x + 12, y - 35, 3); };
  stall(12, 152);
  for (const [x, y, s] of [[487, 152, 11], [495, 170, 9]]) { E('#0c0b2a', x + 3, y + 2, s + 4, 4, 0.5); E(LINE, x, y - s, s + 1, s + 2); E('#b82f38', x, y - s, s, s + 1); E('#7a1f38', x + s * 0.4, y - s + 2, s * 0.6, s * 0.8); E(LINE, x - 1, y - s - 2, s * 0.86, s * 0.86); E('#f8e2b4', x - 1, y - s - 2, s * 0.76, s * 0.76); E('#fffbe0', x - 3, y - s - 4, s * 0.4, s * 0.36); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28; R('#ffd45a', x - 1 + Math.cos(a) * s * 0.86, y - s - 2 + Math.sin(a) * s * 0.86, 1, 1); } }
  plum(p, 9, 206, 60, 5, rng(5)); plum(p, 494, 210, 54, -5, rng(8));
  // stone lamps beside the steps
  for (const x of [182, 322]) { E('#0c0b2a', x + 3, 142, 7, 2.6, 0.5); R(LINE, x - 4, 118, 9, 25); R('#6e5c98', x - 1, 129, 3, 12); R('#b4a0cc', x - 1, 129, 1, 12); R('#8c78b0', x - 3, 139, 7, 3); R('#ffdf8a', x - 3, 121, 7, 7); R('#fff8d8', x - 1, 122, 3, 5); R('#8c78b0', x - 5, 118, 11, 3); R('#d8c8e8', x - 5, 117, 11, 1); glow(p, '#ffb45a', x, 124, 13, 12, 0.4); }
  // the quay and the canal in front
  R('#c8aac0', 0, 216, W, 1); R('#8a74a8', 0, 217, W, 2); R('#3a2f68', 0, 219, W, 5); for (let x = 0; x < W; x += 17) R('#241f52', x + (r() * 3), 218, 1, 6); for (let x = 0; x < W; x++) if (lightAt(x, 213) > 0.5) R('#ffd9a0', x, 216, 1, 1);
  for (let y = 224; y < 270; y++) for (let x = 0; x < W; x++) { const n = noise(x * 0.32, y * 1.9, 4), k = (y - 224) / 46; let c = n > 0.66 ? '#2f4692' : n > 0.4 ? '#1b2a6c' : '#131c50'; if (k > 0.6 && n < 0.5) c = '#0e1440'; const l = streakAt(x, y - 20) + streakAt(x, y - 40) * 0.6; if (l > 0.18) c = l > 0.5 ? '#ffc870' : l > 0.32 ? '#e0804c' : '#8a4a6a'; const m = Math.abs(x - 252 + (noise(3, y, 2) - 0.5) * 20); if (m < 14 && n > 0.5) c = '#e8c8a0'; R(c, x, y); }
});

// A plum tree in bloom, snow on its arms.
function plum(p, x, y, h, lean, r) {
  const { R } = p, tips = [], arm = (x0, y0, a, len, w) => { let ax = x0, ay = y0; for (let i = 0; i < len; i++) { a += (r() - 0.5) * 0.28; ax += Math.cos(a); ay += Math.sin(a); const q = Math.max(1, Math.round(w * (1 - i / len * 0.6))); R(LINE, ax - 1, ay, q + 2, 2); R('#4c2f56', ax, ay, q, 1); if (q > 1) R('#8a5a78', ax, ay, 1, 1); if (hash(Math.round(ax), 3) > 0.45 && w < 3.5) R('#cfdaf6', ax, ay - 1, 1, 1); if (i > len * 0.3 && r() < 0.3) tips.push([ax, ay]); } tips.push([ax, ay]); if (w > 1.4) for (let k = 0; k < 3; k++) arm(ax, ay, a + (k - 1) * 0.75 + (r() - 0.5) * 0.3, len * (0.62 + r() * 0.2), w * 0.55); };
  arm(x, y, -1.57 + lean * 0.05, h * 0.42, 5);
  for (const [a, b] of tips) for (let i = 0; i < 4; i++) { const u = a + (r() - 0.5) * 9, v = b + (r() - 0.5) * 8; R('#8a2f64', u, v + 1, 2, 1); R(r() < 0.5 ? '#ff9ab8' : '#ffd0dc', u, v, 2, 1); R('#ff6a94', u + (r() < 0.5 ? 0 : 1), v - 1, 1, 1); }
}
export const branchTex = S => canvasTex(S, 'dr_branch', 90, 62, p => { const r = rng(12), arm = (x, y, a, len, w) => { for (let i = 0; i < len; i++) { a += (r() - 0.5) * 0.2; x += Math.cos(a); y += Math.sin(a); p.R('#0e0a26', x, y, w, w); if (i % 3 === 0) p.R('#5c4a86', x, y - 1, 2, 1); if (i > 8 && r() < 0.4) { const u = x + (r() - 0.5) * 8, v = y + (r() - 0.5) * 7; p.E('#7a2858', u, v + 1, 2.6, 2.2); p.E('#f07a9c', u, v, 2.2, 1.9); p.R('#ffd8e0', u - 1, v - 1, 2, 1); } if (w > 1 && i % 15 === 14) arm(x, y, a + (r() < 0.5 ? 0.8 : -0.7), len * 0.45, w - 1); } }; arm(-2, 6, 0.42, 74, 3); arm(-2, 26, 0.5, 40, 2); });

// ---------- dragons ----------
export const TEAM = [
  { scale: ['#5a1038', '#8c1a40', '#c42c40', '#ea4c40', '#ff8050', '#ffd08a'], mane: ['#a8501c', '#f0a028', '#ffe07a'], cloth: '#c42c40', glow: 0xff6a4a },
  { scale: ['#0c3a4a', '#12605a', '#1e8c66', '#3cba78', '#80e094', '#e0ffc4'], mane: ['#8a6a2c', '#ffd25a', '#fff6b8'], cloth: '#1e8c66', glow: 0x5af0a0 },
  { scale: ['#1a1c66', '#2838a0', '#3258cc', '#3f82ec', '#66b4ff', '#c4ecff'], mane: ['#6a7ad0', '#b8d0ff', '#f4f8ff'], cloth: '#3a66cc', glow: 0x6aa8ff },
  { scale: ['#74301c', '#b0561c', '#e08c24', '#ffbe3c', '#ffe27a', '#fffbd0'], mane: ['#8c1a40', '#e83c4c', '#ff9a8a'], cloth: '#e08c24', glow: 0xffc850 },
];
const GOLD = ['#8a4a1c', '#c8802a', '#f0b83c', '#ffe48a', '#fff9d0'], WHITE = ['#8a7a9c', '#e4d8e0', '#ffffff'], BLACK = ['#120a18'], RED = ['#6a1030', '#c02440'], CREAM = ['#a0684c', '#e8b070', '#ffe2a4', '#fff6d4'];
export const DIRS = 16, BODY = [24, 26], HEAD = [58, 54], TAIL = [44, 38];
const SA = 0.6, CA = 0.8, LIGHT = (() => { const v = [-0.5, 0.25, 0.83], m = Math.hypot(...v); return v.map(a => a / m); })();
// Finds, for every small square of a w x h picture, which round part is in front and how
// the light falls on it. part: { c: [forward, side, up], r: [the same], m: what it is made of }
function solid(w, h, ox, oy, th, parts) {
  const depth = new Float32Array(w * h).fill(-1e9), mat = new Uint8Array(w * h), lit = new Float32Array(w * h), ct = Math.cos(th), st = Math.sin(th);
  for (const q of parts) {
    const [f, s, z] = q.c, cx = f * ct - s * st, cy = f * st + s * ct, a = th + (q.yaw || 0), ca = Math.cos(a), sa = Math.sin(a), [rf, rs, rh] = q.r, R = Math.max(rf, rs, rh) + 1, sx = ox + cx, sy = oy + cy * SA - z * CA;
    for (let j = Math.max(0, Math.floor(sy - R)); j < Math.min(h, sy + R); j++) for (let i = Math.max(0, Math.floor(sx - R)); i < Math.min(w, sx + R); i++) {
      const u = i + 0.5 - ox, v = j + 0.5 - oy, x = u - cx, y = v * SA - cy, k = -v * CA - z, a0 = (x * ca + y * sa) / rf, a1 = (-x * sa + y * ca) / rs, a2 = k / rh, b0 = CA * sa / rf, b1 = CA * ca / rs, b2 = SA / rh;
      const A = b0 * b0 + b1 * b1 + b2 * b2, B = a0 * b0 + a1 * b1 + a2 * b2, D = B * B - A * (a0 * a0 + a1 * a1 + a2 * a2 - 1); if (D < 0) continue;
      const t = (-B + Math.sqrt(D)) / A, o = j * w + i; if (t <= depth[o]) continue;
      const l0 = a0 + t * b0, l1 = a1 + t * b1, l2 = a2 + t * b2, n0 = l0 / rf, n1 = l1 / rs, n2 = l2 / rh, m = Math.hypot(n0, n1, n2); let L = 0.5 + 0.5 * ((n0 * ca - n1 * sa) * LIGHT[0] + (n0 * sa + n1 * ca) * LIGHT[1] + n2 * LIGHT[2]) / m, id = q.m;
      if (q.skin) { if (l2 < -0.42) id = 2; else { const ang = Math.atan2(l1, l2 + 0.2) * 2.3, row = Math.floor(l0 * rf / 2.6 + 9), c = ang + (row % 2) * 0.5; L += mod(c, 1) < 0.34 || mod(l0 * rf / 2.6 + 9, 1) < 0.3 ? -0.17 : 0.1; } }
      depth[o] = t; mat[o] = id; lit[o] = L;
    }
  }
  return { mat, lit };
}
const pair = f => [f(-1), f(1)];
// what things are made of: 1 scales, 2 belly, 3 gold, 4 mane, 5 white, 6 black, 7 red
const bodyParts = k => [{ c: [0, 0, 0], r: [6.6, 6.4 * k, 6.6 * k], m: 1, skin: true }, { c: [-1, 0, 7.6 * k], r: [3.2, 1.1, 3.6 * k], m: 4 }];
const headParts = open => [
  { c: [0, 0, 0], r: [9, 8, 7.6], m: 1, skin: true }, { c: [10, 0, -0.6], r: [7.5, 5.6, 4.2], m: 1, skin: true }, { c: [15.5, 0, 1.8], r: [3, 4.8, 2.8], m: 3 }, { c: [9, 0, open ? -9 : -6.2], r: [7, 4.6, 2.2], m: 2 }, { c: [8.6, 0, open ? -5.6 : -4], r: [7, 4.2, 2.6], m: 7 },
  ...pair(s => ({ c: [14, s * 3.4, open ? -5 : -4], r: [1.2, 1.2, 1.8], m: 5 })), ...pair(s => ({ c: [6, s * 5.8, 4.4], r: [3.2, 2.8, 3.2], m: 5 })), ...pair(s => ({ c: [8, s * 6.8, 4.6], r: [1.9, 1.9, 2.1], m: 6 })), ...pair(s => ({ c: [3.4, s * 5.4, 8.2], r: [5, 2.4, 1.8], m: 3 })), ...pair(s => ({ c: [-3, s * 9, 3], r: [3.4, 3.4, 2], m: 4, yaw: s * 0.7 })),
  ...[0, 1, 2, 3, 4].flatMap(i => pair(s => ({ c: [-3 - i * 2.7, s * (4.4 + i * 1), 8.5 + i * 2.1 - i * i * 0.12], r: [2.6, 1.9 - i * 0.2, 1.9 - i * 0.2], m: 3 }))),
  ...[-2, -1, 0, 1, 2].map(i => ({ c: [-8 - (i === 0 ? 2 : 0), i * 3.8, 4.4 - i * i * 1.9], r: [6.5, 2.3, 2.6], m: 4, yaw: i * -0.24 })), { c: [0, 0, 9.4], r: [4.4, 1.6, 4], m: 4 }, { c: [5, 0, -11], r: [2.2, 2.2, 3.2], m: 4 },
  ...[0, 1, 2, 3].flatMap(i => pair(s => ({ c: [15 + i * 0.6, s * (4.6 + i * 2.1), 0.2 + i * 1.1], r: [1.1, 1.3, 1.1], m: 4 }))),
];
const TAILP = [{ c: [0, 0, 0], r: [6.4, 4, 4.2], m: 1, skin: true }, { c: [-6, 0, 1], r: [5.4, 2.6, 3], m: 1, skin: true }, ...[-1, 0, 1].map(i => ({ c: [-12 + Math.abs(i) * 1.5, i * 3.6, 3 + (i ? 0 : 3)], r: [6, 1.8, 2.2], m: 4, yaw: i * -0.45 })), { c: [-1, 0, 5], r: [3, 1, 3], m: 4 }];

function sheet(S, key, [w, h], oy, rows, extra) {
  const all = rows.map(parts => Array.from({ length: DIRS }, (_, d) => solid(w, h, w / 2, oy, d / DIRS * Math.PI * 2, parts))), n = rows.length * extra.length;
  canvasTex(S, key, w * DIRS, h * n * 4, p => {
    const W = w * DIRS, im = p.c.createImageData(W, h * n * 4), out = new Uint32Array(im.data.buffer), line = pack(LINE);
    TEAM.forEach((T, team) => {
      const M = [null, T.scale, CREAM, GOLD, T.mane, WHITE, BLACK, RED].map(a => a && a.map(pack));
      extra.forEach((up, e) => all.forEach((row, ri) => row.forEach(({ mat, lit }, d) => {
        const Y0 = (team * n + e * rows.length + ri) * h, X0 = d * w;
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
          const o = y * w + x, m = mat[o]; if (m) { const C = M[m]; out[(Y0 + y) * W + X0 + x] = C[clamp(Math.floor((lit[o] + up) * C.length * 0.98), 0, C.length - 1)]; }
          else if ((x && mat[o - 1]) || (x < w - 1 && mat[o + 1]) || (y && mat[o - w]) || (y < h - 1 && mat[o + w])) out[(Y0 + y) * W + X0 + x] = line;
        }
      })));
    });
    p.c.putImageData(im, 0, 0);
  });
  const t = S.textures.get(key); if (!t.has(0)) for (let i = 0; i < DIRS * n * 4; i++) t.add(i, 0, (i % DIRS) * w, Math.floor(i / DIRS) * h, w, h);
  return key;
}
// Frame numbers: body(team, size 0-2, shimmer, dir), head(team, mouth open, dir), tail(team, dir)
export const bodyFrame = (t, size, on, d) => ((t * 6 + (on ? 3 : 0) + size) * DIRS) + d, headFrame = (t, open, d) => (t * 2 + (open ? 1 : 0)) * DIRS + d, tailFrame = (t, d) => t * DIRS + d;
export function dragonTex(S) {
  sheet(S, 'dr_body', BODY, 15, [1, 0.88, 0.7].map(bodyParts), [0, 0.24]); sheet(S, 'dr_head', HEAD, 30, [headParts(false), headParts(true)], [0.04]); sheet(S, 'dr_tail', TAIL, 21, [TAILP], [0.04]);
}

// ---------- people ----------
// The dancers wear their dragon's color; each holds a pole. One picture holds them all.
export const CREW = [26, 46];
export function crewTex(S) {
  if (S.textures.exists('dr_crew')) return;
  const made = [], who = (key, o) => { makePerson(S, key, o); made.push(key); };
  TEAM.forEach((T, t) => { who(`drc${t}0`, { skin: 'tan', tunic: T.cloth, legs: '#2a2450', sash: '#ffd25a', hat: 'band', hatCol: '#ffd25a', trim: '#ffd25a' }); who(`drc${t}1`, { skin: 'fair', tunic: sh(T.cloth, 0.7), legs: '#3a2a5c', sash: '#fff0c0', hat: 'topknot', hair: '#241a2c' }); });
  canvasTex(S, 'dr_crew', CREW[0] * 4, CREW[1] * 8, p => { for (let r = 0; r < 8; r++) ['', '_w', '_u', '_uw'].forEach((s, i) => { const x = i * 26, y = r * 46; p.E('#0a0828', x + 13, y + 44, 9, 2.4, 0.5); if (i > 1) { p.R(LINE, x + 18, y, 3, 36); p.R('#e8b468', x + 19, y, 1, 36); } p.c.drawImage(S.textures.get(`drc${r >> 1}${r % 2}` + s).getSourceImage(), x, y + 13); if (i < 2) { p.R(LINE, x + 18, y, 3, 38); p.R('#ffd08a', x + 19, y, 1, 38); } }); });
  const t = S.textures.get('dr_crew'); for (let i = 0; i < 32; i++) t.add(i, 0, (i % 4) * 26, Math.floor(i / 4) * 46, 26, 46);
  made.forEach(k => ['', '_w', '_u', '_uw'].forEach(s => S.textures.remove(k + s)));
}
// The townspeople who came to look: young and old, dressed for a cold night.
const FOLK = [{ skin: 'tan', robe: '#7a4a9c', vest: '#ffcf80', hat: 'hood', hatCol: '#a86ab8' }, { skin: 'fair', robe: '#c85a6a', trim: '#ffe0a0', hat: 'longhair' }, { skin: 'tan', tunic: '#e8a040', kid: true, legs: '#3a3468', hat: 'band', hatCol: '#e04a40' }, { skin: 'tan', robe: '#3a6a8c', old: true, beard: '#d6d2cc', hat: 'cap', hatCol: '#2a2c5c' }, { skin: 'fair', robe: '#3c8c78', trim: '#d8f0c0', hat: 'scarf', hatCol: '#f0e0c0' }, { skin: 'brown', tunic: '#8c5a4a', legs: '#2a2450', hat: 'topknot', moustache: '#241a2c' }, { skin: 'fair', tunic: '#5a8ad0', kid: true, legs: '#3a2a5c' }, { skin: 'tan', robe: '#a83c50', trim: '#ffd25a', old: true, hat: 'longhair', hair: '#d6d2cc' }];
export function folkTex(S) {
  if (S.textures.exists('dr_folk')) return; FOLK.forEach((o, i) => makePerson(S, 'drf' + i, o));
  canvasTex(S, 'dr_folk', 26 * 8, 34, p => FOLK.forEach((_, i) => { p.E('#0a0828', i * 26 + 13, 32, 8, 2, 0.5); p.c.drawImage(S.textures.get('drf' + i).getSourceImage(), i * 26, 0); }));
  const t = S.textures.get('dr_folk'); FOLK.forEach((_, i) => { t.add(i, 0, i * 26, 0, 26, 34); ['', '_w', '_u', '_uw'].forEach(s => S.textures.remove('drf' + i + s)); });
}

// ---------- lanterns, boats and small lights ----------
export const BOX = [106, 34];
export function propTex(S) {
  const soft = (key, w, h, col) => canvasTex(S, key, w, h, p => { for (let i = 9; i > 0; i--) p.E(col, w / 2, h / 2, w / 2 * i / 9, h / 2 * i / 9, 0.1); });
  soft('dr_pool', 72, 34, '#ffffff'); soft('dr_glow', 40, 40, '#ffb45a'); soft('dr_halo', 170, 84, '#ffc860');
  // the big silk lanterns: light paper inside a red frame, so that dark words are easy to read
  for (const [key, C] of [['dr_box', ['#ffb85c', '#ffdf98', '#fff4cc', '#c4303c', '#ffd25a']], ['dr_boxon', ['#ffd878', '#fff4c0', '#fffdf0', '#ff5a40', '#fff2a0']], ['dr_boxoff', ['#3a345c', '#4a4470', '#58507c', '#3c2444', '#6a5a70']]]) canvasTex(S, key, 118, 54, p => {
    const { R, P } = p, x0 = 6, y0 = 8, w = BOX[0], h = BOX[1];
    P(LINE, [[x0 + 3, y0 - 1], [x0 + w - 3, y0 - 1], [x0 + w + 2, y0 + h / 2], [x0 + w - 3, y0 + h + 1], [x0 + 3, y0 + h + 1], [x0 - 2, y0 + h / 2]]);
    for (let j = 0; j < h; j++) { const e = Math.round(Math.abs(j - h / 2) / (h / 2) * 4), k = 1 - Math.abs(j - h / 2) / (h / 2); R(C[0], x0 + e - 1, y0 + j, w - e * 2 + 2, 1); R(C[1], x0 + e + 4 - k * 2, y0 + j, w - e * 2 - 8 + k * 4, 1); if (k > 0.24) R(C[2], x0 + e + 10 - k * 4, y0 + j, w - e * 2 - 20 + k * 8, 1); }
    for (const y of [y0 - 3, y0 + h - 1]) { R(LINE, x0 + 5, y - 1, w - 10, 6); R(C[3], x0 + 6, y, w - 12, 4); R(C[4], x0 + 6, y + 1, w - 12, 1); for (let i = 0; i < 12; i++) R(C[4], x0 + 9 + i * 7.6, y, 2, 3); }
    for (const x of [x0 + 7, x0 + w - 9]) { R(C[3], x, y0 + h + 4, 3, 7); R(C[4], x, y0 + h + 4, 3, 1); R(LINE, x + 3, y0 + h + 5, 1, 5); }
  });
  canvasTex(S, 'dr_boat', 124, 20, p => { const { P, R, E } = p; E('#080a2c', 62, 14, 58, 5, 0.6); P(LINE, [[0, 0], [8, 4], [116, 4], [124, 0], [112, 16], [12, 16]]); P('#6a3444', [[3, 2], [9, 5], [115, 5], [121, 2], [110, 15], [14, 15]]); R('#c47848', 9, 5, 106, 2); R('#ffc880', 12, 5, 100, 1); R('#8a4848', 14, 10, 96, 1); });
  canvasTex(S, 'dr_wire', 3, 16, p => { p.R('#2a1a44', 1, 0, 1, 16); });
  canvasTex(S, 'dr_ring', 60, 28, p => { p.E('#ffcf6a', 30, 14, 30, 14, 0.2); for (let i = 0; i < 220; i++) { const a = i / 220 * 6.2832; if (i % 20 < 14) { p.R('#fff0b0', 30 + Math.cos(a) * 27, 14 + Math.sin(a) * 12, 2, 1); p.R('#ff9a4a', 30 + Math.cos(a) * 24, 14 + Math.sin(a) * 10, 1, 1); } } });
  canvasTex(S, 'dr_arrow', 18, 16, p => { p.P(LINE, [[5, 0], [13, 0], [13, 7], [18, 7], [9, 16], [0, 7], [5, 7]]); p.P('#fff2a0', [[6, 1], [12, 1], [12, 8], [15.5, 8], [9, 14.4], [2.5, 8], [6, 8]]); p.R('#ffb43c', 11, 1, 1, 7); });
  canvasTex(S, 'dr_me', 34, 18, p => { for (let i = 0; i < 130; i++) { const a = i / 130 * 6.2832; p.R('#8df4ff', 17 + Math.cos(a) * 15, 9 + Math.sin(a) * 7, 2, 1); } p.E('#8df4ff', 17, 9, 14, 6, 0.22); });
  // the lanterns that ride on a dragon: gold, and pale for the grave facts
  [['dr_tiny1', '#ff7a3a', '#ffe48a'], ['dr_tiny2', '#8fa8e8', '#ffffff']].forEach(([k, a, b]) => canvasTex(S, k, 21, 21, p => { glow(p, a, 10.5, 10.5, 10, 10, 0.5); p.E(LINE, 10.5, 10.5, 4.6, 5); p.E(a, 10.5, 10.5, 3.6, 4); p.E(b, 10, 10, 2.4, 3); p.R('#ffd25a', 9, 6, 3, 1); p.R('#ffd25a', 9, 14, 3, 1); }));
  canvasTex(S, 'dr_skylamp', 9, 11, p => { p.E('#ff8a3a', 4.5, 5, 4.5, 5, 0.25); p.R('#ff9a4a', 2, 2, 5, 6); p.R('#ffe08a', 3, 4, 3, 4); p.R('#c4503a', 2, 1, 5, 1); });
  canvasTex(S, 'dr_lotus', 17, 13, p => { glow(p, '#ffa050', 8.5, 6, 8.5, 6, 0.6); p.P('#d85a8a', [[2, 7], [5, 4], [8.5, 7], [12, 4], [15, 7], [12, 10], [5, 10]]); p.P('#ffb4cc', [[5, 7], [8.5, 3], [12, 7], [8.5, 10]]); p.R('#fff2a0', 8, 4, 2, 3); });
  canvasTex(S, 'dr_water', 96, 32, p => { for (let y = 0; y < 32; y++) for (let x = 0; x < 96; x++) { const v = Math.sin(x / 96 * 6.283 * 3 + y * 1.1) + Math.sin(x / 96 * 6.283 * 5 - y * 0.7 + 2) + Math.sin(y / 32 * 6.283 * 3); if (v > 1.55) p.A(v > 2.1 ? '#ffe2b0' : '#7a96e8', 0.5, x, y); } });
  canvasTex(S, 'dr_mist', 256, 26, p => { for (let y = 0; y < 26; y++) for (let x = 0; x < 256; x++) { const v = 0.5 + 0.25 * Math.sin(x / 256 * 6.283 * 2 + y * 0.12) + 0.25 * Math.sin(x / 256 * 6.283 * 5 - y * 0.2), k = 1 - Math.abs(y - 13) / 13; const a = Math.floor(v * k * 5) / 5; if (a > 0) p.A('#c8a8d8', a * 0.42, x, y); } });
  canvasTex(S, 'dr_steam', 13, 13, p => { p.E('#fff0e0', 6.5, 6.5, 6.5, 6.5, 0.16); p.E('#fff0e0', 6.5, 6.5, 4, 4, 0.22); });
  canvasTex(S, 'dr_cracker', 8, 8, p => { p.R('#6a1030', 0, 3, 8, 1); for (const [x, y] of [[1, 0], [5, 4]]) { p.R(LINE, x - 1, y, 4, 4); p.R('#ff4a40', x, y, 2, 4); p.R('#ffd25a', x, y, 2, 1); } });
  canvasTex(S, 'dr_note', 238, 40, p => { p.R(LINE, 1, 0, 236, 40); p.R(LINE, 0, 1, 238, 38); p.R('#fdf0cc', 1, 1, 236, 38); p.R('#c4303c', 1, 1, 236, 2); p.R('#c4303c', 1, 37, 236, 2); p.R('#ffd25a', 1, 3, 236, 1); });
}

// ---------- the little pictures on the lanterns ----------
const ICON = {
  // a scroll and a brush beside a red seal
  Kangxi: ({ R }) => { R('#fff6dc', 3, 4, 14, 16); R('#c89a5a', 2, 3, 16, 3); R('#c89a5a', 2, 18, 16, 3); for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) R('#3a2a4c', 5 + i * 4, 8 + j * 2.4, 2, 1); R('#d8303c', 13, 14, 4, 4); R('#7a4a2c', 20, 2, 2, 13); R('#241a2c', 20, 15, 2, 5); },
  // a trading junk with crates before it
  Compradors: ({ R, P }) => { P('#e8a050', [[6, 2], [15, 4], [16, 12], [5, 12]]); for (let i = 0; i < 4; i++) R('#a85a30', 5, 4 + i * 2.6, 11, 1); R('#5a3038', 11, 1, 1, 14); P('#7a3c34', [[1, 13], [22, 12], [18, 18], [4, 18]]); R('#3a66cc', 0, 18, 24, 2); R('#c89a5a', 13, 15, 9, 8); R('#7a4a2c', 13, 18, 9, 1); R('#fff0c0', 16, 16, 3, 2); R('#4a8a5a', 3, 19, 8, 4); },
  // broken chests, smoke rising
  'Lin Zexu': ({ R, P, E }) => { E('#a89ab8', 9, 6, 5, 4, 0.8); E('#c8bcd0', 14, 4, 5, 3.4, 0.8); E('#8a7a9c', 12, 9, 4, 3, 0.8); P('#7a4a2c', [[1, 13], [10, 11], [11, 21], [2, 22]]); P('#a8703c', [[13, 12], [22, 14], [21, 22], [12, 21]]); R('#241a2c', 4, 14, 4, 3); R('#241a2c', 15, 15, 4, 3); R('#ff8a3a', 9, 11, 3, 8); R('#ffd25a', 10, 13, 2, 5); },
  // an open book under a bright star
  'Hong Xiuquan': ({ R, P }) => { P('#ffb43c', [[12, 0], [14, 5], [19, 6], [14, 8], [12, 13], [10, 8], [5, 6], [10, 5]]); P('#fff8e0', [[1, 13], [11, 15], [11, 23], [1, 21]]); P('#f0dcb8', [[23, 13], [13, 15], [13, 23], [23, 21]]); R('#7a3040', 11, 14, 2, 9); for (let i = 0; i < 3; i++) { R('#7a6a8c', 3, 15.6 + i * 2, 6, 1); R('#7a6a8c', 15, 16.4 + i * 2, 6, 1); } },
  // a walled city with a flag
  Nanjing: ({ R, P, E }) => { R('#7a6a9c', 1, 11, 22, 11); for (let i = 0; i < 6; i++) R('#7a6a9c', 1 + i * 4, 8, 2, 3); R('#a898c4', 1, 11, 22, 1); E('#2a1838', 12, 19, 4, 5); R('#2a1838', 8, 19, 8, 3); R('#5a3038', 11, 0, 1, 11); P('#ffc83c', [[12, 0], [21, 3], [12, 6]]); for (let i = 0; i < 4; i++) R('#54447c', 2 + i * 6, 15, 3, 1); },
  // a camp: tents, banners and spears
  'Zeng Guofan': ({ R, P }) => { for (const x of [3, 9, 15, 21]) { R('#7a4a2c', x, 3, 1, 15); P('#c8d0e0', [[x - 1, 3], [x + 0.5, 0], [x + 2, 3]]); } P('#3a66cc', [[4, 4], [9, 6], [4, 9]]); P('#3a66cc', [[16, 4], [21, 6], [16, 9]]); P('#e8dcc0', [[2, 22], [8, 12], [14, 22]]); P('#c8b490', [[8, 12], [14, 22], [9, 22]]); P('#e8dcc0', [[12, 23], [18, 13], [23, 23]]); R('#4a3a5c', 7, 17, 2, 5); R('#4a3a5c', 17, 18, 2, 5); },
  // a steam engine
  'Self-strengthening': ({ R, E }) => { E('#c8bcd0', 7, 3, 4, 2.6, 0.9); E('#e0d8e4', 12, 2, 3, 2, 0.9); R('#2a2450', 4, 5, 3, 5); R('#3c4a8c', 2, 10, 14, 8); R('#6a80c8', 2, 10, 14, 2); R('#c4303c', 15, 5, 8, 13); R('#ffe08a', 17, 7, 4, 4); R('#ffd25a', 1, 13, 2, 3); for (const x of [5, 11, 18]) { E('#241a2c', x, 20, 3.2, 3.2); E('#ffd25a', x, 20, 1.2, 1.2); } R('#7a4a2c', 0, 23, 24, 1); },
  // a list of new laws, torn in two
  Cixi: ({ R, P }) => { P('#fff8e0', [[3, 3], [12, 1], [9, 8], [12, 12], [8, 17], [10, 22], [3, 22]]); P('#f0dcb8', [[21, 3], [15, 1], [12, 8], [15, 12], [11, 17], [13, 22], [21, 22]]); for (let i = 0; i < 4; i++) { R('#5a4a6c', 5, 6 + i * 4, 3, 1); R('#5a4a6c', 16, 6 + i * 4, 3, 1); } R('#d8303c', 16, 17, 4, 4); },
  // red banners, and a foreign steamer turned away
  Boxers: ({ R, P }) => { R('#5a3038', 3, 2, 1, 20); P('#d8303c', [[4, 2], [12, 4], [10, 7], [12, 11], [4, 11]]); R('#5a3038', 9, 9, 1, 13); P('#ff6a4a', [[10, 9], [17, 11], [15, 14], [10, 16]]); P('#4a5a8c', [[13, 18], [24, 18], [22, 22], [15, 22]]); R('#241a2c', 18, 13, 2, 5); R('#a89ab8', 20, 11, 4, 2); R('#3a66cc', 11, 22, 13, 2); },
  // a shut door, one candle, a hidden meeting
  Triads: ({ R, E }) => { R('#3a2444', 2, 1, 20, 22); R('#5c3450', 4, 3, 7, 20); R('#5c3450', 13, 3, 7, 20); R('#7a4a60', 4, 3, 7, 1); R('#ffd25a', 9, 12, 2, 2); R('#ffd25a', 13, 12, 2, 2); R('#ffb43c', 11, 3, 2, 20); E('#ffb43c', 12, 9, 5, 5, 0.35); R('#fff2c0', 11, 8, 2, 3); },
  // a speech, and a sun coming up
  'Sun Yat-sen': ({ R, P, E }) => { E('#ffb43c', 12, 22, 9, 8); R('#c4303c', 0, 20, 24, 4); for (let i = -2; i < 3; i++) R('#ffd878', 11.5 + i * 5, 14 - (2 - Math.abs(i)) * 1.5, 1, 3); R('#fff8e0', 3, 1, 17, 9); P('#fff8e0', [[7, 10], [12, 10], [7, 14]]); for (let i = 0; i < 3; i++) R('#3a2a4c', 5, 3 + i * 2, 13 - i * 3, 1); },
  // a throne much too big, and a very small crown
  Puyi: ({ R, P }) => { R('#c4303c', 5, 2, 14, 16); R('#ffd25a', 4, 1, 16, 2); R('#ffd25a', 4, 1, 2, 21); R('#ffd25a', 18, 1, 2, 21); R('#8c1a40', 7, 5, 10, 8); R('#ffd25a', 2, 13, 5, 2); R('#ffd25a', 17, 13, 5, 2); R('#ff6a5a', 5, 14, 14, 3); P('#ffe48a', [[9, 14], [9, 10], [11, 12], [12, 9], [13, 12], [15, 10], [15, 14]]); R('#7a2c3c', 5, 18, 14, 4); },
  // a printed journal and a pen
  'Liang Qichao': ({ R, P }) => { P('#d8c49c', [[4, 4], [18, 3], [19, 22], [5, 23]]); R('#fff8e0', 3, 2, 14, 19); R('#c4303c', 5, 4, 10, 3); for (let i = 0; i < 5; i++) R('#5a4a6c', 5, 9 + i * 2, i % 2 ? 8 : 10, 1); P('#3a66cc', [[22, 4], [24, 6], [16, 18], [14, 19], [15, 16]]); },
};
export const iconTex = (S, name) => canvasTex(S, 'dr_i_' + name, 26, 26, p => { const q = { R: (c, x, y, w = 1, h = 1) => p.R(c, x + 1, y + 1, w, h), E: (c, x, y, a, b, al = 1) => p.E(c, x + 1, y + 1, a, b, al), P: (c, pts) => p.P(c, pts.map(([x, y]) => [x + 1, y + 1])) }; if (ICON[name]) ICON[name](q); else q.E('#c4303c', 12, 12, 8, 8);
  const im = p.c.getImageData(0, 0, 26, 26), d = im.data, on = (x, y) => x >= 0 && y >= 0 && x < 26 && y < 26 && d[(y * 26 + x) * 4 + 3] > 200, o = []; for (let y = 0; y < 26; y++) for (let x = 0; x < 26; x++) if (!on(x, y) && (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1))) o.push([x, y]); for (const [x, y] of o) p.R('#4a2038', x, y); });

// The first picture, behind the title card.
export const coverTex = S => canvasTex(S, 'dr_cover', 480, 270, p => { p.c.drawImage(S.textures.get(farTex(S)).getSourceImage(), -12, 0); p.c.drawImage(S.textures.get(squareTex(S)).getSourceImage(), -12, 0); });

// ---------- the small pictures beside the story pages ----------
export function pageTex(S, i) {
  return canvasTex(S, 'dr_page' + i, 120, 96, p => {
    const { R, E, P, A } = p, sky = [['#3a4a9c', '#f0a878'], ['#2a2458', '#a85a6a'], ['#1c1a4c', '#c8583c'], ['#141845', '#5c3a7c']][i], r = rng(i + 3); R(LINE, 0, 0, 120, 96); for (let y = 2; y < 94; y++) R(mixc(sky[0], sky[1], Math.round(y / 60 * 9) / 9 > 1 ? 1 : Math.round(y / 60 * 9) / 9), 2, y, 116, 1);
    if (i === 0) {                                                        // the port of Canton: a junk, tea chests, porcelain
      E('#ffe9b0', 90, 30, 9, 9); for (let x = 2; x < 118; x++) R('#6a5a98', x, 46 - 7 * noise(x, 2, 18), 1, 20); R('#3a66a8', 2, 56, 116, 24); for (let k = 0; k < 40; k++) R('#8fc0e0', 2 + r() * 110, 57 + r() * 22, 5, 1);
      P(LINE, [[14, 57], [80, 54], [70, 71], [24, 71]]); P('#8a4438', [[17, 58], [77, 56], [69, 70], [25, 70]]); R('#e8a050', 20, 60, 54, 1); for (const [x, y, w, h] of [[22, 26, 20, 30], [46, 18, 26, 37]]) { P(LINE, [[x - 1, y + 3], [x + w, y - 1], [x + w + 2, y + h], [x - 2, y + h]]); P('#f0b060', [[x, y + 4], [x + w - 1, y + 1], [x + w, y + h - 1], [x - 1, y + h - 1]]); for (let k = 1; k < 5; k++) R('#a85a30', x, y + k * h / 5, w, 1); } R('#4a2c3c', 57, 14, 2, 42);
      R('#7a5a78', 2, 79, 116, 15); R('#c8a4a8', 2, 79, 116, 1); for (const [x, y] of [[74, 74], [90, 74], [82, 62]]) { R(LINE, x, y, 15, 13); R('#c89a5a', x + 1, y + 1, 13, 11); R('#ffe0a0', x + 1, y + 1, 13, 1); R('#4a8a5a', x + 4, y + 4, 7, 5); } E(LINE, 20, 82, 7, 8); E('#f4f8ff', 20, 82, 6, 7); R('#f4f8ff', 17, 72, 6, 4); E('#3a66cc', 20, 82, 3.6, 2.6); R('#3a66cc', 16, 77, 9, 1);
    } else if (i === 1) {                                                 // iron steam warships against old junks
      R('#2a3468', 2, 54, 116, 40); for (let k = 0; k < 50; k++) R('#6a6a9c', 2 + r() * 110, 56 + r() * 36, 6, 1); P(LINE, [[44, 48], [116, 48], [108, 66], [52, 66]]); P('#241f3c', [[46, 49], [114, 49], [107, 65], [53, 65]]); R('#e8dcc0', 50, 53, 60, 2); for (let k = 0; k < 6; k++) R(LINE, 54 + k * 9, 56, 4, 3); R(LINE, 74, 26, 8, 23); R('#5a4a6c', 75, 27, 3, 22); for (const [x, y, q] of [[80, 20, 7], [90, 14, 9], [104, 10, 10]]) E('#4a3a58', x, y, q, q * 0.7, 0.8); for (const x of [58, 98]) { R('#6a5a7c', x, 18, 2, 31); R('#6a5a7c', x - 8, 26, 18, 1); }
      P(LINE, [[4, 70], [38, 68], [34, 80], [9, 80]]); P('#8a4438', [[6, 71], [36, 70], [33, 79], [10, 79]]); P('#d88a50', [[12, 48], [27, 46], [29, 69], [10, 69]]); for (let k = 0; k < 4; k++) R('#8a4a38', 11, 52 + k * 4.4, 18, 1); R('#ffb43c', 39, 60, 6, 1); R('#fff0b0', 40, 59, 3, 3);
    } else if (i === 2) {                                                 // a city wall, smoke, and people walking away with what they can carry
      for (const [x, y, q] of [[80, 22, 14], [94, 14, 12], [70, 34, 10], [30, 28, 9]]) E('#3a2444', x, y, q, q * 0.8, 0.7); for (let x = 2; x < 118; x++) { R('#4c3a6c', x, 44, 1, 30); if (x % 8 < 5) R('#4c3a6c', x, 40, 1, 4); if (x % 9 === 0) R('#3a2c58', x, 46, 1, 28); } R('#8a6a90', 2, 44, 116, 1); E('#241638', 60, 68, 10, 14); R('#241638', 50, 66, 20, 9); R(LINE, 38, 26, 44, 15); R('#5c3458', 39, 27, 42, 13); roof(p, 60, 17, 22, 10); for (const [x, y] of [[88, 36], [30, 38]]) { E('#ff8a3a', x, y, 5, 6, 0.6); E('#ffd25a', x, y + 1, 2, 4); }
      R('#6a4a58', 2, 74, 116, 20); R('#9a6a68', 2, 74, 116, 1); for (const [x, y, c, s] of [[24, 90, '#4a5a8c', 1], [38, 91, '#8a5a6a', 0.8], [50, 89, '#5a7a6a', 1], [88, 91, '#7a6a4a', 1], [100, 90, '#6a4a7c', 0.7]]) { E('#241638', x + 2, y, 7 * s, 2, 0.5); P(LINE, [[x - 5 * s, y], [x - 3 * s, y - 16 * s], [x + 3 * s, y - 16 * s], [x + 5 * s, y]]); P(c, [[x - 4 * s, y - 1], [x - 2 * s, y - 15 * s], [x + 2 * s, y - 15 * s], [x + 4 * s, y - 1]]); E(LINE, x, y - 18 * s, 4 * s, 4 * s); E('#d8a078', x, y - 17 * s, 3 * s, 3 * s); E('#241a2c', x, y - 19 * s, 3.2 * s, 2.4 * s); E('#a87a5a', x + 5 * s, y - 13 * s, 3 * s, 3 * s); }
    } else {                                                              // the great hall, and a small boy on a big throne
      R('#4a1c3c', 2, 2, 116, 92); for (let x = 8; x < 118; x += 26) { R(LINE, x - 1, 2, 9, 74); R('#a82c3c', x, 2, 7, 74); R('#e0584c', x, 2, 2, 74); R('#ffd25a', x, 8, 7, 2); } R('#2a1230', 2, 74, 116, 20); for (let k = 0; k < 4; k++) { R('#8c5a54', 26 - k * 4, 74 + k * 5, 68 + k * 8, 5); R('#e0a880', 26 - k * 4, 74 + k * 5, 68 + k * 8, 1); }
      glow(p, '#ffb45a', 60, 48, 40, 36, 0.5); R(LINE, 38, 18, 44, 57); R('#d8932c', 39, 19, 42, 55); R('#ffe08a', 39, 19, 42, 2); R('#8c1a40', 44, 24, 32, 32); E('#ffd25a', 60, 34, 8, 8); E('#c4303c', 60, 34, 5, 5); R('#ffd25a', 36, 52, 10, 4); R('#ffd25a', 74, 52, 10, 4); R('#c4303c', 42, 58, 36, 8); R('#ff7a5a', 42, 58, 36, 1);
      P(LINE, [[52, 66], [55, 50], [65, 50], [68, 66]]); P('#ffc83c', [[53, 65], [56, 51], [64, 51], [67, 65]]); E(LINE, 60, 46, 6, 6); E('#f0b890', 60, 47, 4.8, 4.6); E('#241a2c', 60, 43, 5, 3); R('#c4303c', 59, 39, 2, 2); R('#140a12', 58, 47, 1, 2); R('#140a12', 62, 47, 1, 2); R('#8a3a3a', 59, 50, 2, 1);
    }
    A('#fff0c0', 0.12, 2, 2, 116, 1);
  });
}

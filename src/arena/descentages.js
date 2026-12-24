// The eight ages of The Descent, each painted as a far view and as the things
// standing on its two ledges. Painted at double detail: 960 pixels across, the
// ground at y = GY, the shaft opening between HOLE[0] and HOLE[1].
// The low sun or fire of every age is in the middle, so the left ledge is lit
// from its right and the right ledge from its left.

import { mat, ramp, mix, fade, hash, noise } from './raster.js';

export const PW = 960, GY = 524, HOLE = [332, 628];
const BOT = 640;                              // far views are painted down to here

// sky: what is behind it all. light: the colour on every edge. rock, top: the
// ground's stone and its surface. haze: the air between far and near.
export const AGES_ART = [
  { sky: [[0, '#10163a'], [170, '#2c2a62'], [310, '#74407c'], [410, '#d86a78'], [470, '#ffb070'], [520, '#ffe0a0']], light: '#ffc890', rock: ['#191628', '#4a4660', '#8f8aa8'], top: ['#22222e', '#4c4c5e', '#8a8a9e'], line: '#0d0b1c' },
  { sky: [[0, '#241420'], [180, '#5a2c30'], [330, '#a8543a'], [430, '#e89050'], [500, '#ffd088']], light: '#ffb868', rock: ['#20100f', '#5e382c', '#a06a4e'], top: ['#2a1c1c', '#6a5048', '#a88a74'], line: '#160a0c' },
  { sky: [[0, '#16508a'], [200, '#3f94c0'], [360, '#8cd4dc'], [470, '#e8f6dc']], light: '#fff4cc', rock: ['#12262c', '#40605e', '#86a498'], top: ['#254a2c', '#5c9448', '#a8d06a'], line: '#0c1a24' },
  { sky: [[0, '#1e1444'], [170, '#4c2a6a'], [310, '#a8507a'], [410, '#f0885e'], [500, '#ffd890']], light: '#ffcc88', rock: ['#26141c', '#6e4a3c', '#b48464'], top: ['#6a4630', '#c0945c', '#ecca8c'], line: '#170c1c' },
  { sky: [[0, '#2c6494'], [220, '#74b0c0'], [380, '#c4dcb8'], [480, '#f4f0c8']], light: '#fff6c8', rock: ['#1a2414', '#4e5c3a', '#8e9c64'], top: ['#33541e', '#749c3c', '#bcd468'], line: '#121a10' },
  { sky: [[0, '#0c0e30'], [200, '#2a2058'], [340, '#6e3868'], [430, '#d06c50'], [500, '#ffbc6c']], light: '#ffc070', rock: ['#3a1e14', '#94603a', '#d49c5c'], top: ['#8a5430', '#dca25c', '#ffdc96'], line: '#1c0e14' },
  { sky: [[0, '#2a5ca8'], [220, '#6c9cd0'], [380, '#c8d4d4'], [480, '#ffecc0']], light: '#fff2c4', rock: ['#38302c', '#85786a', '#c4b69c'], top: ['#4a5c2c', '#94a452', '#d0d484'], line: '#1c1a20' },
  { sky: [[0, '#07050e'], [200, '#160c18'], [400, '#2c1418'], [560, '#4a2018']], light: '#ff9048', rock: ['#0e080c', '#3a2a2c', '#74564c'], top: ['#241612', '#5c4030', '#94704c'], line: '#050308' }
];

// ---------- things several ages use ----------

const L_OF = x => (x < PW / 2 ? 1 : -1);
const BARK = ramp('#24140e', '#684228', '#b0804c'), WOOD = ramp('#28160e', '#7c4e2a', '#c89454'), IRON = ramp('#12121c', '#42465a', '#a0a8bc');

function ridge(p, base, height, R, { to = BOT, snow = 0, S = null, L = 1, m = null, step = 5 } = {}) {
  for (let x = 0; x < PW; x++) {
    const h = height(x), slope = (height(x - step) - height(x + step)) / (step * 2) * L, y0 = Math.round(base - h);
    for (let y = y0; y < to; y++) {
      const d = y - y0, crag = (noise(x / 9 + d / 14, y / 8) - 0.5) * 0.4, white = snow && h > snow && d < (h - snow) * (0.45 + noise(x / 7, 3) * 0.75);
      const v = 0.48 + slope * 0.34 + crag * (m ? 0.5 : 1) - Math.min(0.12, d / 900) + (m ? m(x, y) : 0) + (d < 2 ? 0.12 : 0);
      p.px(pickTone(white ? S : R, white ? v + 0.2 : v, x, y), x, y);
    }
  }
}
const pickTone = (R, v, x, y) => { const f = Math.max(0, Math.min(8, v * 8)), i = f | 0; return R[Math.min(8, i + (f - i > 0.25 + 0.5 * (((x & 1) * 2 + (y & 1) * 3) % 4) / 3 ? 1 : 0))]; };

function cloud(p, x, y, s, R, seed = 1, L = 1) {
  const list = [], n = 5 + Math.floor(hash(seed, 2) * 3);
  for (let k = 0; k < n; k++) { const t = k / (n - 1) * 2 - 1, r = (7 + 10 * (1 - t * t) + hash(seed, k + 5) * 9) * s; list.push([x + (t * 50 + (hash(seed, k + 60) - 0.5) * 12) * s, y - r * 0.4, r]); }
  // smaller tufts bulge out of the big ones, each one its own way
  for (let k = 0; k < n * 3; k++) { const [a, b, r] = list[k % n], u = -0.3 - hash(seed, k + 80) * 2.6, q = 0.45 + hash(seed, k + 120) * 0.45; list.push([a + Math.cos(u) * r * q, b + Math.sin(u) * r * q, r * (0.34 + hash(seed, k + 160) * 0.3)]); }
  p.puffs(list, R, { flat: y + 3 * s, L, v: 0.5, m: (a, b) => (noise(a / 6, b / 4) - 0.5) * 0.16 });
}

const HAIR = ['#2a1a14', '#4a2e1c', '#1a1420', '#6a4426'], SKIN = ['#e8b48c', '#c48a5c', '#96623c', '#f0c8a0'];
function person(p, x, y, coat, { hat = null, robe = false, seed = x, L = L_OF(x), hold = null } = {}) {
  const skin = SKIN[Math.floor(hash(seed, 1) * 4)], hair = HAIR[Math.floor(hash(seed, 2) * 4)], dark = mix(coat, '#100818', 0.45), lit = mix(coat, '#fff0c0', 0.35);
  p.rect('#000000', x - 1, y - 1, 9, 2, 0.35);
  if (robe) { p.rect(coat, x, y - 9, 7, 9); p.rect(dark, L > 0 ? x : x + 5, y - 9, 2, 9); } else { p.rect('#2a2430', x + 1, y - 6, 2, 6); p.rect('#3a3240', x + 4, y - 6, 2, 6); }
  p.rect(coat, x, y - 14, 7, 9); p.rect(dark, L > 0 ? x : x + 5, y - 14, 2, 9); p.rect(lit, L > 0 ? x + 6 : x, y - 14, 1, 8);
  p.rect(skin, L > 0 ? x + 6 : x, y - 7, 1, 2);
  p.rect(skin, x + 1, y - 20, 5, 6); p.rect(hair, x + 1, y - 21, 5, 2); p.rect(hair, L > 0 ? x : x + 6, y - 20, 1, 4); p.rect('#1c1018', L > 0 ? x + 4 : x + 2, y - 18, 1, 1);
  if (hat) { p.rect(hat, x + 1, y - 23, 5, 3); p.rect(mix(hat, '#ffffff', 0.3), x, y - 21, 7, 1); }
  if (hold) p.rect(hold, L > 0 ? x + 8 : x - 2, y - 24, 1, 24);
}
function tree(p, x, y, s, R, seed = 1) {
  p.cyl(x, y - 26 * s, 4 * s, 7 * s, 26 * s, BARK, { L: L_OF(x), m: mat.plank(3) });
  const list = Array.from({ length: 8 }, (_, k) => [x + (hash(seed, k) - 0.5) * 34 * s, y - (28 + hash(seed, k + 20) * 24) * s, (8 + hash(seed, k + 40) * 7) * s]);
  p.puffs(list, R, { L: L_OF(x), m: mat.leaf(), v: 0.36 });
}
function cypress(p, x, y, h, R) {
  p.rect(BARK[3], x - 2, y - 10, 4, 10);
  for (let j = 0; j < h; j++) {
    const t = j / h, k = h * 0.13 * Math.sin(Math.min(1, t * 1.15 + 0.04) * 3.14) ** 0.7 * (1 - t * 0.35) + hash(j, x) * 2;
    for (let i = Math.round(-k); i <= k; i++) p.px(pickTone(R, 0.42 + i / k * L_OF(x) * 0.26 + (noise((x + i) / 2.4, (y - j) / 5) - 0.5) * 0.6, x + i, j), x + i, y - 6 - j);
  }
}
function palm(p, x, h, lean, seed = 1) {
  const L = L_OF(x), G = ramp('#12301c', '#3c8038', '#b8d860');
  const at = t => x + lean * t * t;
  for (let j = 0; j < h; j++) {
    const t = j / h, k = 5 - t * 1.8;
    for (let i = Math.round(-k); i < k; i++) p.px(pickTone(BARK, 0.5 + i / k * L * 0.3 - (j % 7 < 2 ? 0.2 : 0) + (j % 7 === 2 ? 0.1 : 0), x + i, j), at(t) + i, GY - j);
  }
  const tx = at(1), ty = GY - h;
  for (let f = 0; f < 11; f++) {
    const a = -0.35 - f / 10 * 2.45, len = 40 + hash(seed, f) * 12, back = f % 2;
    for (let i = 0; i < len; i++) {
      const u = i / len, q = tx + Math.cos(a) * i, z = ty + Math.sin(a) * i * 0.75 + u * u * 34;
      const leaf = Math.round(10 * Math.sin(Math.min(1, u * 1.2 + 0.12) * 3.1));
      for (let k = 0; k < leaf; k++) if ((i + k) % 4 < 3) p.px(pickTone(G, (back ? 0.26 : 0.5) - k / 34 + (Math.cos(a) * L > 0 ? 0.14 : 0), i, k), q - Math.cos(a) * k * 0.5, z + k);
      p.px(G[back ? 5 : 8], q, z);
    }
  }
  for (const [a, b] of [[-5, 3], [0, 6], [5, 3], [-2, 9]]) { p.oval('#7c3c18', tx + a, ty + b, 3); p.px('#f0a050', tx + a + L, ty + b - 1); }
}
function barrel(p, x, y, w = 16, h = 21) {
  p.cyl(x + w / 2, y - h, w - 3, w - 3, h, WOOD, { L: L_OF(x), m: mat.plank(4) }); p.cyl(x + w / 2, y - h + 4, w, w, h - 8, WOOD, { L: L_OF(x), m: mat.plank(4) });
  for (const b of [4, h - 6]) p.cyl(x + w / 2, y - h + b, w + 1, w + 1, 2, IRON, { L: L_OF(x) });
}
function crate(p, x, y, w = 20, h = 18) {
  p.wall(x, y - h, w, h, WOOD, { m: mat.board(6), L: L_OF(x) });
  for (const [a, b, c, d] of [[0, 0, w, 2], [0, h - 2, w, 2], [0, 0, 2, h], [w - 2, 0, 2, h]]) p.wall(x + a, y - h + b, c, d, WOOD, { v: 0.72, L: L_OF(x) });
}
function tufts(p, x0, x1, R, n, h = 9) {
  for (let k = 0; k < n; k++) { const x = x0 + hash(k, x0) * (x1 - x0), t = 3 + hash(k, 5) * h, b = (hash(k, 9) - 0.5) * 4; p.line(R[2 + Math.floor(hash(k, 3) * 6)], x, GY + 2, x + b, GY - t); }
}
function post(p, x, y, h, R = IRON, w = 3) { p.cyl(x, y - h, w, w, h, R, { L: L_OF(x) }); }
function flag(p, x, y, w, h, c, trim = '#f0c858') {
  const R = ramp(mix(c, '#140818', 0.6), c, mix(c, '#fff0d0', 0.5)), s = L_OF(x);
  for (let i = 0; i < w; i++) { const d = Math.sin(i / 5) * 2 * i / w * 1.6; for (let j = 0; j < h; j++) p.px(j < 2 || j > h - 3 ? trim : pickTone(R, 0.5 + Math.cos(i / 5) * 0.24, i, j), x + i * s, y + j + d); }
}
function water(p, y0, R, sunX, glint) {
  for (let y = y0; y < BOT; y++) for (let x = 0; x < PW; x++) {
    const d = y - y0, k = 3 + d / 9, w = noise(x / (12 + d / 3), y / 1.6 + 40);
    let v = 0.62 - d / 260 + (w - 0.5) * 0.34;
    const path = Math.abs(x - sunX) < 16 + d * 0.8;
    p.px(path && w > 0.56 ? glint : pickTone(R, v + (path ? 0.14 : 0), x, y), x, y);
    if (w > 0.86 && (x + y * 3) % 9 < k) p.px('#ffffff', x, y, 0.35);
  }
}
const stars = (p, n, to) => { for (let k = 0; k < n; k++) { const x = hash(k, 1) * PW, y = hash(k, 2) ** 1.4 * to, b = hash(k, 3); p.rect(b > 0.7 ? '#ffe8b8' : '#c8d4ff', x, y, 1, 1, 0.35 + b * 0.6); if (b > 0.94) { p.rect('#ffffff', x - 1, y, 3, 1, 0.6); p.rect('#ffffff', x, y - 1, 1, 3, 0.6); } } };

// ---------- the far views ----------

export const farViews = [
  // today: the city across the river at dusk
  p => {
    stars(p, 170, 250);
    const C = ramp('#4a2c62', '#b05878', '#ffc890');
    [[150, 330, 1.5], [420, 250, 1.1], [720, 300, 1.7], [880, 200, 0.9], [300, 390, 0.9]].forEach(([x, y, s], k) => { for (let i = 0; i < 4; i++) cloud(p, x + i * 38 * s, y + i % 2 * 5, s * 0.55, C, k * 7 + i, L_OF(x)); });
    p.glow(480, 440, 330, '#ff9050', 0.55); p.oval('#fff0b8', 480, 440, 42); p.glow(480, 440, 110, '#ffe0a0', 0.7);
    [['#8a4c78', '#ffc88a', 60, 190, 30, 0.12], ['#583a72', '#ffd48a', 50, 170, 40, 0.3], ['#33285a', '#ffdf9a', 30, 124, 52, 0.42]].forEach(([c, win, lo, hi, step, on], n) => {
      const R = ramp(mix(c, '#140e30', 0.45), c, mix(c, '#ffb070', 0.55));
      for (let x = -10, k = 0; x < PW; k++) {
        const w = step * (0.6 + hash(k, n) * 0.7) | 0, mid = 1 - Math.abs(x - 480) / 700, h = (lo + hash(k, n + 9) * (hi - lo)) * mid | 0, y = 500 - h, L = L_OF(x);
        p.wall(x, y, w, h, R, { L, v: 0.42, side: 0.34 });
        const cap = hash(k, n + 30);
        if (cap < 0.25) { p.wall(x + w * 0.2, y - 9, w * 0.6 | 0, 9, R, { L, v: 0.42 }); p.rect(R[2], x + w / 2, y - 26, 1, 17); } else if (cap < 0.45) for (let j = 0; j < 14; j++) p.rect(R[3 + (j & 1)], x + w / 2 - (14 - j) / 14 * w * 0.35, y - j, Math.max(1, (14 - j) / 14 * w * 0.7 | 0), 1);
        for (let b = y + 5; b < 496; b += 5) for (let a = x + 3; a < x + w - 3; a += 4) if (hash(a, b) < on) p.rect(hash(b, a) > 0.8 ? '#a8d8ff' : win, a, b, 2, 2, 0.5 + n * 0.22);
        x += w + (hash(k, 50) * 5 | 0);
      }
      p.glow(480, 500, 420, '#ff8a58', 0.16);
    });
    // a hanging bridge
    const S = '#241c46';
    for (const x of [270, 690]) { p.wall(x - 5, 398, 10, 112, ramp('#1a1438', '#463468', '#ffa878'), { L: L_OF(x) }); p.rect(S, x - 9, 420, 18, 4); p.rect('#ff6a5a', x - 1, 394, 3, 3); }
    p.rope(S, 270, 402, 690, 402, 74); p.rope(S, 0, 470, 270, 402, 24); p.rope(S, 690, 402, 960, 470, 24);
    for (let x = 282; x < 690; x += 12) { const t = (x - 270) / 420; p.rect(S, x, 402 + 296 * t * (1 - t), 1, 88 - 296 * t * (1 - t)); }
    p.rect(S, 0, 488, PW, 6); p.rect('#8c5078', 0, 487, PW, 1); for (let x = 6; x < PW; x += 22) p.rect('#fff0b0', x, 485, 2, 2);
    p.mirror(502, 138, '#1c1a48', 0.28);
    p.glow(480, 520, 90, '#ffb060', 0.5, 60);
  },

  // the age of steam: works, smoke and a viaduct
  p => {
    p.glow(480, 440, 380, '#ff8a3c', 0.5); p.oval('#ffeeb8', 480, 430, 34); p.glow(480, 430, 90, '#ffd080', 0.6);
    const C = ramp('#38201f', '#80483a', '#f0a868');
    for (let k = 0; k < 13; k++) cloud(p, hash(k, 4) * PW, 90 + hash(k, 5) * 230, 0.8 + hash(k, 6), C, k + 3, 1);
    [['#8c4c3a', 0.55, 60, 0], ['#5a302a', 0.8, 74, 1]].forEach(([c, s, step, n]) => {
      const R = ramp(mix(c, '#180a0c', 0.5), c, mix(c, '#ffb060', 0.55));
      for (let k = 0; k * step < PW + 40; k++) {
        const x = k * step + hash(k, n) * 20 - 20, L = L_OF(x), h = 90 + hash(k, n + 3) * 80;
        p.cyl(x + 14, 500 - h, 9 * s + 3, 15 * s + 3, h, R, { L, m: mat.brick(6, 3, 0.14) }); p.rect(R[1], x + 5, 498 - h, 18, 4);
        p.puffs(Array.from({ length: 13 }, (_, q) => [x + 14 - q * 5 - q * q * 0.5 + (hash(q, k) - 0.5) * 9, 491 - h - q * 7, 5 + q * 1.3 + hash(k, q) * 4]), ramp('#6a3c34', '#a8705a', '#f8c088'), { L, a: 0.5 });
        p.wall(x - 18, 466 - n * 6, step - 4, 170, R, { L, m: mat.brick(6, 3, 0.1) });
        for (let q = 0; q < 3; q++) { p.slab([[x - 18 + q * 16, 466 - n * 6], [x - 18 + q * 16, 454 - n * 6], [x - 2 + q * 16, 466 - n * 6]], R, { v: 0.35, L }); p.rect('#ffc060', x - 13 + q * 15, 476, 5, 8); }
      }
      p.glow(480, 480, 420, '#ff8840', 0.2);
    });
    // the viaduct
    const V = ramp('#1c0e10', '#5c342a', '#d88850'), brick = mat.brick(9, 5, 0.18);
    for (let x = 0; x < PW; x++) for (let y = 432; y < BOT; y++) {
      const a = ((x + 30) % 74) - 37, open = y > 452 && Math.abs(a) < 29 && (y > 481 || Math.hypot(a, y - 481) < 29);
      if (!open) p.px(pickTone(V, 0.42 + brick(x, y) - (Math.abs(a) > 33 ? 0 : 0.08) + (y < 436 ? 0.3 : 0) + (y > 442 && y < 445 ? -0.2 : 0), x, y), x, y);
      else if (a * L_OF(x) < -23 || (y < 481 && Math.hypot(a, y - 481) > 25)) p.px(V[1], x, y);
    }
    for (let y = 560; y < BOT; y++) p.rect('#160a0c', 0, y, PW, 1, (y - 560) / 70);
  },

  // the age of sail: open sea
  p => {
    p.glow(480, 300, 420, '#fff4c8', 0.26); p.oval('#fffbe4', 480, 330, 26); p.glow(480, 330, 90, '#fff0c0', 0.4);
    const C = ramp('#6ea8c4', '#d4ecf0', '#ffffff');
    [[90, 210, 1.6], [250, 300, 1.1], [420, 180, 1.2], [640, 270, 1.6], [830, 190, 1.4], [900, 350, 1.2], [60, 380, 0.9], [560, 390, 0.7]].forEach(([x, y, s], k) => { cloud(p, x, y, s, C, k + 1, L_OF(x)); cloud(p, x + 52 * s, y + 5, s * 0.6, C, k + 30, L_OF(x)); });
    ridge(p, 478, x => 14 + 46 * noise(x / 130, 1) * Math.min(1, Math.abs(x - 480) / 260) + 10 * noise(x / 24, 2), ramp('#4e8a9c', '#7cb4b8', '#d0ead0'), { to: 480 });
    ridge(p, 480, x => Math.max(0, 74 * noise(x / 90 + 7, 4) * Math.min(1, Math.max(0, Math.abs(x - 500) - 130) / 170) - 8) + 6 * noise(x / 12, 5), ramp('#1f5a5c', '#3c8a6c', '#a8d488'), { to: 482, m: mat.leaf() });
    water(p, 480, ramp('#0c3a62', '#2c88a4', '#8cdcd4'), 480, '#fff8d8');
  },

  // the gunpowder empires: a city of domes at sunset
  p => {
    p.glow(480, 420, 380, '#ff9050', 0.55); p.oval('#fff2c0', 480, 408, 50); p.glow(480, 408, 130, '#ffd890', 0.6);
    const C = ramp('#6a3468', '#c86478', '#ffd090');
    for (let k = 0; k < 9; k++) for (let i = 0; i < 5; i++) cloud(p, hash(k, 4) * 900 + i * 34, 130 + k * 27 + (i & 1) * 4, 0.5, C, k * 5 + i, 1);
    const mosque = (x, y, s, R) => {
      const L = L_OF(x);
      p.wall(x - 44 * s, y - 26 * s, 88 * s | 0, 120, R, { L, v: 0.42 });
      for (const k of [-1, 1]) {
        p.dome(x + k * 34 * s, y - 24 * s, 13 * s, 14 * s, R, { L }); p.cyl(x + k * 58 * s, y - 108 * s, 5 * s, 6 * s, 200, R, { L });
        p.rect(R[6], x + k * 58 * s - 5 * s, y - 74 * s, 10 * s, 2); p.rect(R[6], x + k * 58 * s - 5 * s, y - 44 * s, 10 * s, 2);
        for (let j = 0; j < 22 * s; j++) p.rect(R[4 + (L > 0 ? 2 : 0)], x + k * 58 * s - (1 - j / (22 * s)) * 3 * s, y - 108 * s - j, Math.max(1, (1 - j / (22 * s)) * 6 * s | 0), 1);
      }
      p.dome(x, y - 26 * s, 34 * s, 36 * s, R, { L, ribs: 5 }); p.rect('#ffe08a', x, y - 74 * s, 1, 13 * s);
      for (let a = -36; a < 40; a += 12) p.window(x + a * s, y - 16 * s, 4 * s | 0, 9 * s | 0, { frame: R[1], lit: '#ffc870', arch: true, bars: 0 });
    };
    const town = (y, R, n, tall) => { for (let k = 0; k < n; k++) { const x = k / n * PW + hash(k, n) * 12, w = PW / n * 1.1 | 0, h = tall * (0.4 + hash(k, n + 1) * 0.6); p.wall(x, y - h, w, 200, R, { L: L_OF(x), v: 0.4 }); if (hash(k, 8) > 0.6) p.dome(x + w / 2, y - h, w * 0.36, w * 0.36, R, { L: L_OF(x) }); if (hash(k, 9) > 0.4) p.rect('#ffcf78', x + w * 0.3, y - h + 8, 2, 4); } };
    const A = ramp('#7a3c6c', '#b85c74', '#ffc888'), B = ramp('#42245a', '#7c4070', '#ffa878'), D = ramp('#241640', '#523058', '#f08c6c');
    mosque(150, 470, 0.9, A); mosque(720, 474, 0.75, A); mosque(410, 478, 0.5, A); town(486, A, 40, 26);
    p.glow(480, 470, 400, '#ff9860', 0.22);
    mosque(290, 494, 1.05, B); mosque(884, 494, 1.1, B); mosque(610, 496, 0.7, B); town(508, B, 30, 34);
    town(536, D, 24, 40);
    for (let k = 0; k < 16; k++) cypress(p, 20 + k * 62 + hash(k, 3) * 20, 548, 40 + hash(k, 4) * 30, ramp('#180f30', '#34304c', '#b87860'));
  },

  // the Mongol age: steppe under snowy mountains
  p => {
    p.glow(560, 250, 400, '#fff0b0', 0.2);
    const C = ramp('#7ca8b4', '#dcece4', '#ffffff');
    [[140, 150, 1.3], [380, 110, 0.9], [700, 170, 1.5], [890, 240, 0.9], [270, 250, 0.8]].forEach(([x, y, s], k) => cloud(p, x, y, s, C, k + 60, 1));
    const S = ramp('#8cb0c4', '#e4f0f0', '#ffffff'), peaks = (f, a, o) => x => a * (1 - Math.abs(((x / f + o) % 1) * 2 - 1)) ** 1.1 * (0.6 + 0.4 * hash(Math.floor(x / f + o), 3)) + a * 0.34 * noise(x / 26, o) + a * 0.1 * noise(x / 8, o + 1);
    ridge(p, 420, peaks(230, 190, 0.9), ramp('#5c8498', '#90b0b4', '#dce8dc'), { snow: 104, S });
    p.glow(480, 420, 460, '#e8f0c8', 0.1);
    ridge(p, 444, peaks(170, 112, 0.1), ramp('#3c6668', '#6c9484', '#c8d8a8'), { snow: 92, S });
    ridge(p, 470, x => 26 + 26 * noise(x / 90, 9) + 8 * noise(x / 15, 4), ramp('#2c5434', '#5c8c4c', '#b8cc74'), { m: mat.leaf() });
    ridge(p, 492, x => 14 + 22 * noise(x / 160, 12), ramp('#52742c', '#90ac4c', '#dce084'), { m: (x, y) => (noise(x / 14, y / 2) - 0.5) * 0.3 });
    // a river winding to the hills, and a far camp
    for (let y = 480; y < BOT; y++) { const t = (y - 480) / 120, x = 480 + Math.sin(t * 5) * 60 * (0.3 + t), w = 3 + t * 60; for (let i = 0; i < w; i++) p.px(noise((x + i) / 9, y / 1.5) > 0.6 ? '#ffffff' : i < 2 ? '#4c7034' : '#86c4cc', x + i, y); }
    for (const [x, y] of [[352, 500], [376, 506], [402, 499], [590, 503], [616, 498]]) { p.cyl(x, y - 7, 18, 18, 7, ramp('#80847c', '#e4dcc4', '#ffffff')); p.dome(x, y - 7, 10, 6, ramp('#98988c', '#f0e8d4', '#ffffff')); p.rect('#a84434', x - 2, y - 6, 4, 6); }
    for (let k = 0; k < 40; k++) { const x = 340 + hash(k, 1) * 280, y = 508 + hash(k, 2) * 16; p.rect(k % 3 ? '#f4efe0' : '#5c4030', x, y, 5, 3); p.rect('#3c2c24', x + (k & 1 ? 5 : -1), y, 1, 2); }
  },

  // the age of caravans: dunes under the first stars
  p => {
    stars(p, 330, 330);
    for (let k = 0; k < 1500; k++) { const t = hash(k, 1), y = 40 + t * 190 + (hash(k, 2) + hash(k, 3) - 1) * 70; p.rect('#c8b8ff', t * PW, y, 1, 1, 0.3 * hash(k, 4)); }
    p.glow(660, 150, 100, '#ffe8b0', 0.45);
    for (let y = -26; y <= 26; y++) for (let x = -26; x <= 26; x++) if (Math.hypot(x, y) < 26 && Math.hypot(x + 11, y + 6) > 23) p.px(noise(x / 5 + 9, y / 5) > 0.66 ? '#e8cc94' : '#fff4cc', 660 + x, 150 + y);
    p.glow(480, 470, 380, '#ff8048', 0.5);
    ridge(p, 452, x => 34 * noise(x / 60, 2) + 40 * Math.min(1, Math.max(0, noise(x / 150, 7) - 0.45) * 7), ramp('#6c2f4c', '#a84c50', '#f49460'), { to: 470 });
    const dune = (base, amp, f, o, R) => {
      const crest = x => base - amp * (Math.abs(Math.sin(x / f + o)) ** 0.7 + 0.24 * Math.sin(x / f * 2.7 + o));
      for (let x = 0; x < PW; x++) {
        const y0 = Math.round(crest(x)), s = Math.cos(x / f + o) * Math.sin(x / f + o);
        for (let y = y0; y < BOT; y++) {
          const d = y - y0, edge = Math.sin(d / 16 + x / 90) * 8;
          const lit = s + edge / 60 > 0 ? 0.72 - d / 260 : 0.26 + Math.min(0.24, d / 260);
          p.px(pickTone(R, lit + Math.sin((y + Math.sin(x / 19) * 4 + x * 0.12) * 1.15) * 0.055 + (d < 2 ? 0.2 : 0), x, y), x, y);
        }
      }
    };
    dune(476, 26, 118, 0.4, ramp('#7c3a48', '#c86c4c', '#ffb468')); dune(500, 28, 92, 2, ramp('#803c34', '#d4844a', '#ffcc7c'));
    dune(536, 24, 150, 4.2, ramp('#6c3428', '#cc803e', '#ffd888'));
  },

  // the classical age: a city on the hills above the sea
  p => {
    p.glow(480, 300, 430, '#ffe8b0', 0.2);
    const C = ramp('#90a8cc', '#ece8e4', '#ffffff');
    [[110, 160, 1.5], [330, 240, 1], [600, 130, 1.2], [820, 220, 1.6], [470, 330, 0.7], [930, 350, 0.9]].forEach(([x, y, s], k) => { cloud(p, x, y, s, C, k + 80, L_OF(x)); cloud(p, x - 44 * s, y + 4, s * 0.6, C, k + 95, L_OF(x)); });
    ridge(p, 440, x => 30 + 90 * noise(x / 110, 3) + 18 * noise(x / 20, 4), ramp('#7c90b0', '#a8b4c0', '#ece4cc'), {});
    p.glow(480, 440, 460, '#fff0c8', 0.08);
    const hill = x => 14 + 84 * Math.max(0, 1 - ((x - 480) / 210) ** 2) + 30 * noise(x / 80, 6) + 6 * noise(x / 11, 7);
    ridge(p, 484, hill, ramp('#5c6c3c', '#a0a464', '#e8dc9c'), { m: mat.leaf() });
    const M = ramp('#8c8494', '#ece0c8', '#ffffff'), T = ramp('#7c3424', '#cc6c44', '#ffb47c');
    const temple = (x, y, s) => {
      const w = 92 * s, L = L_OF(x);
      for (let i = 0; i < 3; i++) p.wall(x - w / 2 - i * 3, y + i * 3, w + i * 6 | 0, 3, M, { L, v: 0.7 - i * 0.1 });
      p.rect('#5c5870', x - w / 2 + 3, y - 34 * s, w - 6 | 0, 34 * s | 0);
      for (let k = 0; k < 8; k++) p.cyl(x - w / 2 + 5 * s + k * (w - 10 * s) / 7, y - 34 * s, 5.4 * s, 6.4 * s, 34 * s, M, { L, v: 0.52 });
      p.wall(x - w / 2 - 2, y - 42 * s, w + 4 | 0, 8 * s | 0, M, { L, v: 0.7 }); p.slab([[x - w / 2 - 5, y - 42 * s], [x, y - 60 * s], [x + w / 2 + 5, y - 42 * s]], M, { L, v: 0.64 }); p.slab([[x - w / 2 + 6, y - 44 * s], [x, y - 56 * s], [x + w / 2 - 6, y - 44 * s]], ramp('#3c5880', '#5c84b0', '#a8c8e0'), { L });
    };
    for (let k = 0; k < 74; k++) { const x = 262 + hash(k, 1) * 440, y = 494 - hill(x) * (0.25 + hash(k, 2) * 0.55), w = 12 + hash(k, 3) * 12 | 0, L = L_OF(x); if (Math.abs(x - 480) < 70 && y < 440) continue; p.wall(x, y, w, 12, M, { L, v: 0.6 }); p.slab([[x - 2, y], [x + 3, y - 5], [x + w - 3, y - 5], [x + w + 2, y]], T, { L }); p.rect('#54506c', x + 3, y + 4, 2, 3); p.rect('#54506c', x + w - 5, y + 4, 2, 3); }
    temple(480, 392, 1.1); temple(338, 452, 0.55); temple(640, 456, 0.6);
    for (let k = 0; k < 40; k++) { const x = hash(k, 5) * PW; cypress(p, x, 500 - hill(x) * hash(k, 6) * 0.7, 20 + hash(k, 7) * 22, ramp('#1e3424', '#44683c', '#a4b464')); }
    water(p, 498, ramp('#1c4c80', '#4c94b8', '#b4e4e0'), 480, '#fffbe0');
  },

  // the first farmers: a painted cave, deep under everything
  p => {
    const R = ramp('#0a060c', '#3a2224', '#8c5638');
    for (let y = 0; y < p.h; y++) for (let x = 0; x < PW; x++) {
      const b = q => noise(x / 60 + q, y / 44) * 1.4 + noise(x / 17 + q, y / 13) * 0.5 + noise(x / 5, y / 4) * 0.12;
      const lit = (b(0) - noise((x + 6) / 60, (y - 7) / 44) * 1.4 - noise((x + 6) / 17, (y - 7) / 13) * 0.5) * 0.9, d = Math.hypot((x - 480) / 460, (y - 470) / 420);
      p.px(pickTone(R, 0.5 - d * 0.42 + lit * 0.5, x, y), x, y);
    }
    p.glow(480, 520, 420, '#ff7a30', 0.42);
    // painted beasts: thick bodies, thin legs, as on real cave walls
    const beast = (x, y, s, c, kind, f = 1) => {
      const at = pts => pts.map(([a, b]) => [x + a * s * f, y + b * s]), rub = (i, j) => (noise(i / 2.2, j / 2.2) > 0.13 ? mix(c, '#1c0c0c', noise(i / 9, j / 9) * 0.55) : 0), dk = '#24100e';
      p.poly(rub, at(kind === 'bull' ? [[0, 6], [6, 1], [20, 3], [34, -3], [44, -2], [54, 3], [58, 10], [54, 12], [47, 10], [42, 18], [30, 20], [14, 19], [4, 20], [0, 14]] : [[0, 4], [8, 2], [24, 3], [34, -4], [40, -12], [47, -11], [50, -6], [44, -4], [40, 6], [36, 14], [22, 14], [6, 15], [0, 10]]));
      for (const [a, b] of kind === 'bull' ? [[3, 36], [10, 35], [34, 36], [41, 34]] : [[2, 34], [8, 32], [29, 34], [35, 31]]) { p.line(rub, x + a * s * f, y + 14 * s, x + (a - 1) * s * f, y + b * s, Math.max(2, 2.4 * s | 0)); }
      const horns = kind === 'bull' ? [[50, 0, 58, -8], [58, -8, 56, -14], [45, -2, 48, -12], [48, -12, 44, -16]] : [[43, -12, 40, -24], [40, -24, 46, -32], [40, -22, 34, -28], [46, -11, 50, -22], [50, -22, 56, -28], [50, -20, 46, -27]];
      for (const [a, b, d, e] of horns) p.line(mix(c, '#ffd890', 0.3), x + a * s * f, y + b * s, x + d * s * f, y + e * s, 2);
      p.line(dk, x + 2 * s * f, y + 6 * s, x - 5 * s * f, y + 18 * s); p.line(dk, x + 6 * s * f, y + s, x + 34 * s * f, y - 3 * s);
      p.rect(dk, x + (kind === 'bull' ? 51 : 45) * s * f, y + (kind === 'bull' ? 4 : -9) * s, 2, 2);
    };
    beast(296, 232, 2.1, '#c05a2c', 'bull'); beast(640, 268, 1.7, '#d88a3c', 'deer', -1); beast(474, 176, 1.3, '#9c3c24', 'deer'); beast(560, 344, 1.1, '#c86a34', 'bull'); beast(360, 356, 1, '#e0a050', 'deer', -1); beast(700, 168, 1.2, '#b04c28', 'bull', -1);
    // hunters with bows
    for (const [x, y, f] of [[452, 316, 1], [478, 324, 1], [500, 312, 1], [596, 210, -1], [616, 218, -1]]) {
      const c = '#f0b060';
      p.oval(c, x, y - 12, 2.5); p.line(c, x, y - 9, x - f, y, 2); p.line(c, x - f, y, x - 5, y + 10, 2); p.line(c, x - f, y, x + 5, y + 10, 2); p.line(c, x, y - 6, x + 9 * f, y - 7);
      for (let j = -7; j <= 7; j++) p.px(c, x + (11 - j * j / 12) * f, y - 7 + j); p.line(c, x - 2 * f, y - 7, x + 16 * f, y - 7);
    }
    // blown hand prints: bare rock inside a red cloud
    for (const [x, y, s] of [[262, 180, 1.5], [330, 140, 1.4], [676, 412, 1.5], [404, 424, 1.3]]) {
      const hand = (a, b) => Math.hypot(a, b * 0.9) < 9 || [[-7, -4], [-3, -11], [1, -12], [5, -10]].some(([u, v]) => Math.abs(a - u - (v - b) * -u * 0.02) < 2 && b < 0 && b > v * 1.75) || (Math.abs(b - 1 + (a - 8) * 0.7) < 2.4 && a > 5 && a < 17);
      for (let j = -40; j < 40; j++) for (let i = -40; i < 40; i++) if (!hand(i / s, j / s) && Math.hypot(i, j + 6) < 25 * s * (0.7 + hash(i, j) * 0.4)) p.px('#a83c28', x + i, y + j, 0.75);
    }
    for (let k = 0; k < 46; k++) p.oval('#d8743c', 520 + (k % 12) * 9, 420 + Math.floor(k / 12) * 9, 2, 2, 0.7);
  }
];

// ---------- what stands on the ledges ----------

// A block of flats or offices with its windows.
function tower(p, x, w, h, R, { m = null, win = [7, 9], gap = [12, 15], lit = '#ffd888', on = 0.55, top = 12, glass = false } = {}) {
  const y = GY - h, L = L_OF(x);
  p.wall(x, y, w, h, R, { L, m, v: 0.44, side: 0.26 });
  p.wall(x - 2, y - 3, w + 4, 5, R, { L, v: 0.72 });
  const n = Math.floor((w - 8) / gap[0]), x0 = x + (w - n * gap[0] + gap[0] - win[0]) / 2;
  for (let b = y + top; b < GY - 26; b += gap[1]) {
    if (glass) p.rect(R[2], x, b + win[1] + 1, w, 2);
    for (let k = 0; k < n; k++) p.window(x0 + k * gap[0], b, win[0], win[1], { frame: R[0], lit: hash(k, b) > 0.82 ? '#a8e0ff' : lit, on: hash(k + x, b) < on, bars: glass ? 0 : 1, sill: glass ? null : R[7], spill: 0.12 });
  }
}

export const nearViews = [
  // today
  p => {
    const brick = ramp('#2c1626', '#84444a', '#e08c6c'), steel = ramp('#10182e', '#36507c', '#a0c8e8'), stone = ramp('#221c38', '#6c6084', '#d4b8b0'), teal = ramp('#10242e', '#2f6470', '#94d4c8');
    // left: glass tower, brick flats with a water tank, a corner shop
    tower(p, 62, 84, 330, steel, { glass: true, win: [9, 12], gap: [10, 16], on: 0.5 });
    p.wall(82, 176, 44, 20, steel, { v: 0.4 }); post(p, 104, 178, 46); p.rect('#ff5a5a', 102, 130, 4, 4); post(p, 92, 178, 24); post(p, 116, 178, 30);
    tower(p, 152, 98, 214, brick, { m: mat.brick(8, 4), win: [9, 13], gap: [21, 25], top: 16 });
    for (let k = 0; k < 6; k++) { const y = 340 + k * 25; p.rect('#1c1422', 178, y, 48, 2); p.line('#1c1422', k & 1 ? 180 : 222, y, k & 1 ? 222 : 180, y + 25, 2); for (let a = 178; a < 226; a += 4) p.rect('#1c1422', a, y - 7, 1, 7); p.rect('#8c5a5c', 178, y - 8, 48, 1); }
    for (const x of [166, 190]) post(p, x, 310, 22, IRON, 2);
    p.cyl(178, 262, 32, 32, 28, WOOD, { m: mat.plank(4) }); p.dome(178, 262, 18, 13, IRON, {}); p.cyl(178, 270, 33, 33, 2, IRON); p.cyl(178, 283, 33, 33, 2, IRON);
    tower(p, 254, 62, 116, teal, { win: [10, 12], gap: [18, 22] });
    // the shop front
    p.wall(256, 478, 58, 46, stone, { v: 0.4 }); p.window(262, 490, 26, 26, { frame: '#1c1428', lit: '#ffe0a0', spill: 0.6 }); p.window(294, 488, 13, 36, { frame: '#1c1428', lit: '#ffd080', spill: 0.4 });
    for (let k = 0; k < 9; k++) p.slab([[254 + k * 7, 476], [261 + k * 7, 476], [262 + k * 7, 488], [255 + k * 7, 488]], k & 1 ? ramp('#803040', '#e8586c', '#ffb0a0') : ramp('#a89890', '#f4ece0', '#ffffff'), { v: 0.6 });
    // neon
    p.rect('#160e26', 158, 398, 16, 62); for (const [y, c] of [[404, '#ff5aa8'], [418, '#5ae8ff'], [432, '#ffe05a'], [446, '#ff5aa8']]) { p.rect(c, 161, y, 10, 2); p.rect(c, 161, y + 4, 10, 2); p.rect(c, 161 + (y % 3) * 3, y, 2, 8); p.rect('#ffffff', 163, y, 4, 1); p.lamp(166, y + 4, 22, c, 0.35); }
    // right: an old stepped tower, a round glass one, flats and a crane
    tower(p, 660, 62, 170, stone, { m: mat.plaster(), win: [7, 11], gap: [13, 19] });
    p.wall(716, 230, 92, 294, stone, { L: -1, v: 0.44 }); tower(p, 716, 92, 294, stone, { m: mat.plaster(), win: [6, 12], gap: [14, 20], on: 0.5 });
    tower(p, 730, 64, 344, stone, { win: [6, 11], gap: [14, 18], on: 0.6 }); tower(p, 744, 36, 382, stone, { win: [5, 10], gap: [11, 17] });
    for (let j = 0; j < 40; j++) p.rect(stone[8 - (j >> 3)], 762 - (40 - j) / 5, 142 - j, Math.max(1, (40 - j) / 2.5 | 0), 1); post(p, 762, 104, 26, IRON, 2); p.rect('#ff5a5a', 760, 76, 4, 4);
    for (let y = 222; y < GY; y++) for (let x = 0; x < 78; x++) { const n = (x + 0.5) / 39 - 1; p.px(y % 13 < 3 ? steel[Math.max(0, 3 - (n * 2 | 0))] : hash(Math.floor(Math.asin(n) * 7), Math.floor(y / 13) + 40) > 0.52 ? mix('#ffd888', steel[2], 0.25 + Math.abs(n) * 0.4) : pickTone(steel, 0.42 - n * 0.4 + (Math.abs(n + 0.5) < 0.1 ? 0.3 : 0), x, y), 824 + x, y); }
    p.dome(863, 222, 39, 17, steel, { L: -1 });
    // street life
    for (const [x, c] of [[8, '#d8483c'], [276, '#f0b838'], [896, '#3c88d0'], [646, '#e8e4ec']]) {
      const R = ramp(mix(c, '#100818', 0.65), c, mix(c, '#ffffff', 0.55)), L = L_OF(x);
      p.rect('#000000', x, 522, 46, 3, 0.4); p.slab([[x, 520], [x, 510], [x + 9, 507], [x + 15, 499], [x + 32, 499], [x + 39, 507], [x + 46, 510], [x + 46, 520]], R, { L, v: 0.6 });
      p.poly('#223048', [[x + 12, 507], [x + 17, 501], [x + 23, 501], [x + 23, 507]]); p.poly('#223048', [[x + 25, 507], [x + 25, 501], [x + 31, 501], [x + 35, 507]]); p.rect('#a0d0e8', x + 17, 501, 5, 1); p.rect('#a0d0e8', x + 26, 501, 4, 1);
      for (const a of [9, 36]) { p.oval('#0c0a14', x + a, 519, 5); p.oval('#9898ac', x + a, 519, 2); }
      p.rect('#fff4c0', L > 0 ? x + 44 : x, 511, 2, 3); p.lamp(L > 0 ? x + 48 : x - 2, 512, 16, '#fff0b0', 0.4);
    }
    for (const x of [58, 246, 320, 652, 816, 944]) { post(p, x, GY, 54); const s = L_OF(x); p.rect(IRON[3], Math.min(x, x + 12 * s), 470, 13, 2); p.rect('#fff6c8', x + 9 * s - 3, 472, 7, 3); p.lamp(x + 9 * s, 476, 30, '#ffe8a0', 0.7); }
    const G = ramp('#14281e', '#3c6c3c', '#d0b060'); tree(p, 40, GY, 0.9, G, 3); tree(p, 702, GY, 0.8, G, 5); tree(p, 918, GY, 0.9, G, 8);
    [[240, '#c84c5c'], [250, '#4c78a8'], [130, '#e0a040'], [672, '#6c4c9c'], [686, '#48a080'], [806, '#d86c48']].forEach(([x, c]) => person(p, x, GY, c));
  },

  // the age of steam
  p => {
    const brick = ramp('#2a1214', '#94442e', '#f09858'), dark = ramp('#1a0e14', '#54303a', '#b87c6c'), sand = ramp('#4a2c24', '#b08058', '#ffd89c'), slate = ramp('#14121e', '#40384c', '#a08c94');
    // left: a mill with a saw-tooth roof
    p.wall(40, 366, 210, 158, brick, { m: mat.brick(9, 5), v: 0.48 });
    for (let k = 0; k < 5; k++) { const x = 40 + k * 42; p.slab([[x, 366], [x, 334], [x + 42, 366]], slate, { m: mat.board(5), v: 0.5 }); p.poly('#ffcf70', [[x + 3, 362], [x + 3, 344], [x + 16, 354], [x + 16, 362]]); for (const a of [7, 12]) p.rect('#2a1a20', x + a, 344, 1, 18); p.lamp(x + 8, 356, 24, '#ffb040', 0.4); }
    p.wall(38, 364, 214, 5, sand, { v: 0.6 }); p.wall(40, 436, 210, 4, sand, { v: 0.5 });
    for (let k = 0; k < 6; k++) { const x = 50 + k * 34; p.wall(x - 3, 376, 22, 4, sand, { v: 0.7 }); p.window(x, 382, 16, 42, { frame: '#22120f', lit: '#ffc860', on: k !== 2, arch: true, sill: sand[7], spill: 0.45 }); for (const y of [392, 412]) p.rect('#22120f', x, y, 16, 1); if (k !== 2 && k !== 3) p.window(x, 450, 16, 34, { frame: '#22120f', lit: '#ffb848', on: k !== 5, arch: true, sill: sand[7], spill: 0.4 }); }
    // the furnace door, and iron being poured
    for (let y = 456; y < GY; y++) for (let x = 112; x < 172; x++) if (y > 486 || Math.hypot(x - 142, y - 486) < 30) p.px(mix('#ffe890', '#b83818', Math.min(1, Math.hypot((x - 142) / 32, (y - 508) / 52) * 1.05)), x, y);
    for (const a of [-0.9, -0.45, 0, 0.45, 0.9]) p.wall(142 + Math.sin(a) * 33 - 4, 486 - Math.cos(a) * 33 - 4, 8, 8, sand, { v: 0.6 });
    p.lamp(142, 512, 90, '#ff8030', 0.75); p.rect('#1c0e10', 128, 486, 3, 38); p.rect('#1c0e10', 124, 484, 38, 4); p.slab([[136, 488], [156, 488], [152, 502], [140, 502]], IRON, {}); p.rect('#fff8d0', 145, 502, 2, 16); p.oval('#fff0b0', 146, 519, 8, 2); person(p, 116, GY, '#3a2a30', { hat: '#241a20', seed: 4 }); person(p, 162, GY, '#6a4030', { hat: '#241a20', seed: 5, L: -1 });
    p.cyl(284, 232, 26, 42, 292, brick, { m: mat.brick(8, 5) }); p.cyl(284, 226, 34, 32, 8, sand, {}); p.cyl(284, 244, 30, 30, 4, sand, {}); for (const y of [320, 400]) p.cyl(284, y, 34 + (y - 320) / 20, 34 + (y - 320) / 20, 3, IRON, {});
    // pipes on the wall
    for (const [x0, y0, x1, y1] of [[250, 400, 268, 400], [250, 408, 268, 408]]) p.line(IRON[5], x0, y0, x1, y1, 4); p.cyl(258, 404, 9, 9, 120, IRON, {});
    // right: a station with its clock, iron canopy and engine
    p.wall(660, 404, 116, 120, sand, { m: mat.brick(10, 6, 0.14), L: -1, v: 0.44 }); p.slab([[652, 404], [674, 368], [762, 368], [784, 404]], slate, { m: mat.tile(7, 6), L: -1, v: 0.5 });
    p.wall(700, 326, 38, 80, sand, { m: mat.brick(10, 6, 0.12), L: -1, v: 0.52 }); p.slab([[694, 326], [719, 292], [744, 326]], slate, { m: mat.tile(6, 5), L: -1 }); post(p, 719, 294, 14, IRON, 2);
    p.oval('#2a1816', 719, 348, 14); p.oval('#fff4cc', 719, 348, 12); for (let k = 0; k < 12; k++) p.rect('#4a2c20', 719 + Math.sin(k / 6 * Math.PI) * 10, 348 - Math.cos(k / 6 * Math.PI) * 10, 1, 1); p.line('#2a1816', 719, 348, 719, 340, 2); p.line('#2a1816', 719, 348, 725, 351, 2); p.lamp(719, 348, 34, '#ffe0a0', 0.4);
    for (const x of [672, 696, 730, 754]) p.window(x, 418, 14, 26, { frame: '#2a1816', lit: '#ffc860', arch: true, sill: sand[8], spill: 0.4 });
    p.window(708, 466, 22, 58, { frame: '#2a1816', lit: '#ffb850', arch: true, spill: 0.6 }); for (const x of [674, 744]) p.window(x, 474, 20, 28, { frame: '#2a1816', lit: '#ffc860', sill: sand[8], spill: 0.4 });
    for (let x = 640; x < 924; x++) { p.rect(slate[5], x, 452, 1, 2); p.rect(slate[2 + (x % 8 < 2 ? 2 : 0)], x, 454, 1, 4); if (x % 8 < 5) p.rect(dark[5], x, 458, 1, 5 - Math.abs(x % 8 - 2)); }
    for (const x of [646, 790, 852, 914]) { post(p, x, GY, 66, IRON, 4); for (let i = 0; i < 12; i++) { p.rect(IRON[4], x + i, 458 + (12 - i) * (12 - i) / 10, 2, 1); p.rect(IRON[4], x - i, 458 + (12 - i) * (12 - i) / 10, 2, 1); } }
    const loco = ramp('#0e1c18', '#2c6448', '#9cd498'), red = ramp('#300c10', '#a83428', '#f48c5c'), brass = ramp('#5c3414', '#d89c3c', '#fff0a0');
    // drawn on its side: boiler, dome, funnel, cab
    for (let y = 0; y < 26; y++) for (let x = 804; x < 884; x++) p.px(pickTone(loco, 0.72 - Math.abs(y - 8) / 24 - (y > 20 ? 0.2 : 0) + (y === 6 ? 0.24 : 0), x, y), x, 472 + y);
    for (const x of [822, 846, 868]) p.wall(x, 472, 3, 26, brass, { L: -1 });
    p.cyl(800, 470, 6, 6, 30, IRON, { L: -1 }); p.cyl(816, 448, 16, 10, 24, IRON, { L: -1 }); p.cyl(816, 446, 19, 18, 4, brass, { L: -1 }); p.dome(844, 473, 8, 11, brass, { L: -1 }); p.dome(862, 473, 6, 8, brass, { L: -1 });
    p.wall(884, 450, 34, 50, loco, { L: -1 }); p.wall(880, 445, 42, 6, red, { L: -1 }); p.window(892, 458, 16, 15, { frame: '#0e1410', lit: '#ffd070', bars: 0 }); p.wall(796, 498, 124, 6, red, { L: -1, v: 0.62 });
    p.oval('#fff8d0', 797, 478, 4); p.lamp(792, 478, 40, '#ffe8a0', 0.8);
    for (const [x, r] of [[812, 7], [834, 12], [862, 12], [890, 12], [910, 7]]) { p.oval('#120a0e', x, 523 - r, r); p.oval(red[4], x, 523 - r, r - 2); p.oval('#241014', x, 523 - r, r - 4); for (let k = 0; k < 8; k++) p.line(red[5], x, 523 - r, x + Math.cos(k * 0.785) * (r - 3), 523 - r + Math.sin(k * 0.785) * (r - 3)); p.oval(brass[5], x, 523 - r, 2); }
    p.wall(832, 509, 60, 3, IRON, { L: -1, v: 0.8 }); p.slab([[788, 522], [798, 502], [804, 502], [804, 522]], red, { L: -1, m: mat.plank(3) });
    for (const x of [22, 312, 642]) { post(p, x, GY, 58, IRON, 4); p.cyl(x, 452, 13, 9, 14, ramp('#c87028', '#ffd870', '#ffffff'), { v: 0.6 }); p.rect(IRON[1], x - 7, 450, 14, 2); p.rect(IRON[1], x - 4, 446, 8, 4); p.lamp(x, 460, 46, '#ffc860', 0.75); }
    [[690, '#4c3448', '#1c1420'], [742, '#7c4038', null], [766, '#3c4c5c', '#1c1420'], [304, '#5c4438', '#382820'], [230, '#6c3830', '#382820']].forEach(([x, c, hat]) => person(p, x, GY, c, { hat, robe: x === 742 }));
    crate(p, 926, GY, 24, 18); crate(p, 930, GY - 18, 18, 15); barrel(p, 60, GY); barrel(p, 78, GY);
  },

  // the age of sail
  p => {
    const white = ramp('#7c88a4', '#f0e8d8', '#ffffff'), red = ramp('#601c28', '#c8443c', '#ff9c74'), cream = ramp('#6c5c58', '#e0ccA4', '#fff8dc'), tile = ramp('#48181c', '#a8483a', '#f08c5c');
    // left: rocks, lighthouse, harbour house
    p.puffs([[40, 520, 34], [84, 526, 40], [130, 522, 32], [160, 530, 26], [8, 526, 30]], ramp('#243438', '#66807c', '#c8d8b8'), { m: (x, y) => (noise(x / 7, y / 5) - 0.5) * 0.5 });
    p.cyl(108, 226, 34, 62, 276, white, { m: (x, y) => (y % 9 === 8 ? -0.08 : 0) });
    for (let j = 0; j < 276; j++) if (Math.floor(j / 46) % 2) { const w = 34 + 28 * j / 276; p.cyl(108, 226 + j, w, w, 1, red); }
    for (const y of [286, 376, 440]) p.window(105, y, 8, 13, { frame: '#3c2c34', lit: '#ffe090', arch: true });
    p.window(100, 476, 16, 26, { frame: '#3c2418', lit: '#8a5430', arch: true, bars: 0, spill: 0 });
    p.cyl(108, 218, 50, 40, 9, IRON); for (let x = 84; x < 134; x += 5) p.rect(IRON[6], x, 206, 1, 12); p.rect(IRON[7], 83, 205, 50, 1);
    p.cyl(108, 190, 24, 24, 28, ramp('#f0a840', '#fff0a0', '#ffffff'), { v: 0.6 }); for (const x of [97, 104, 112, 119]) p.rect(IRON[1], x, 190, 1, 28); p.dome(108, 190, 17, 17, red); post(p, 108, 174, 14, IRON, 2); p.lamp(108, 204, 60, '#fff0a0', 0.6);
    const house = (x, w, h, R, roof, beams) => {
      p.wall(x, GY - h, w, h, R, { m: mat.plaster(), v: 0.52 }); const y = GY - h;
      if (beams) { for (const a of [0, w * 0.33, w * 0.66, w - 4]) p.wall(x + a, y, 4, h, WOOD, { v: 0.4 }); for (const b of [0, h * 0.5 | 0]) p.wall(x, y + b, w, 4, WOOD, { v: 0.45 }); p.line(WOOD[3], x + 4, y + h * 0.5, x + w * 0.33, y + 4, 3); p.line(WOOD[3], x + w * 0.67, y + 4, x + w - 4, y + h * 0.5, 3); }
      p.slab([[x - 8, y + 2], [x + w * 0.14, y - w * 0.42], [x + w * 0.86, y - w * 0.42], [x + w + 8, y + 2]], roof, { m: mat.tile(7, 6), v: 0.52 }); p.rect(roof[1], x - 8, y + 2, w + 16, 2);
    };
    house(174, 92, 116, cream, tile, true); house(270, 50, 78, ramp('#3c4c60', '#7ca4b4', '#dcf0e0'), ramp('#28303c', '#586878', '#a8c0c0'), false);
    p.wall(230, 344, 13, 32, tile, { m: mat.brick(6, 4) }); p.rect('#3c2420', 228, 342, 17, 3);
    p.slab([[196, 396], [196, 380], [208, 370], [220, 380], [220, 396]], cream, {}); p.slab([[192, 382], [208, 366], [224, 382], [208, 372]], tile, {}); p.window(203, 380, 10, 13, { lit: '#ffe090' });
    for (const x of [182, 212, 242]) p.window(x, 422, 15, 22, { lit: '#ffdc88', sill: '#fff4dc', spill: 0.2 }); p.window(182, 480, 16, 22, { lit: '#ffdc88', sill: '#fff4dc', spill: 0.2 }); p.window(244, 480, 14, 22, { lit: '#ffdc88', sill: '#fff4dc', spill: 0.2 });
    p.wall(212, 482, 19, 42, WOOD, { m: mat.plank(5), v: 0.42 }); p.rect('#f0c858', 227, 504, 2, 2); p.window(280, 462, 11, 14, { lit: '#ffdc88' }); p.window(300, 462, 11, 14, { on: false }); p.wall(288, 490, 14, 34, WOOD, { m: mat.plank(4) });
    p.line(IRON[2], 266, 454, 280, 454, 2); p.wall(268, 457, 14, 11, WOOD, { v: 0.6 }); p.rect('#f0c858', 273, 460, 4, 5);
    // right: a three-masted ship at the quay
    const sail = (cx, y, w0, w1, h) => {
      for (let j = 0; j < h; j++) { const w = w0 + (w1 - w0) * j / h, belly = Math.sin(j / h * 3.1) * 7; for (let i = 0; i < w; i++) p.px(pickTone(cream, 0.86 - i / w * 0.42 - Math.abs(j / h - 0.4) * 0.34 - (i % 15 === 0 ? 0.12 : 0) - (Math.abs(j - h * 0.72) < 1 ? 0.12 : 0), i, j), cx - w / 2 + i - belly, y + j - Math.sin(i / w * 3.1) * -3); }
      p.wall(cx - w0 / 2 - 5, y - 3, w0 + 10, 4, WOOD, { L: -1, v: 0.5 });
    };
    const rig = '#3c2a24';
    for (const [x, y] of [[704, 262], [780, 214], [860, 282]]) for (const k of [-30, -22, -14, 14, 22, 30]) p.line(rig, x, y, x + k, 448, 1, 0.8);
    p.line(rig, 704, 262, 640, 420); p.line(rig, 780, 214, 704, 300); p.line(rig, 860, 282, 780, 330); p.line(rig, 860, 282, 922, 420);
    for (const [x, y] of [[704, 252], [780, 200], [860, 272]]) p.cyl(x, y, 4, 8, 460 - y, WOOD, { L: -1 });
    sail(704, 276, 44, 58, 48); sail(704, 340, 60, 70, 68); sail(780, 226, 42, 56, 46); sail(780, 284, 60, 74, 60); sail(780, 358, 76, 82, 62); sail(860, 294, 40, 52, 44); sail(860, 350, 54, 62, 58);
    for (const [x, y, c] of [[704, 250, '#c83c3c'], [780, 198, '#c83c3c'], [860, 270, '#2c5ca8']]) { for (let i = 0; i < 24; i++) p.rect(i % 9 < 4 ? c : mix(c, '#ffffff', 0.25), x + 3 + i, y + Math.sin(i / 4) * 2, 1, 11 - i / 4 | 0); }
    p.wall(764, 316, 32, 8, WOOD, { L: -1, m: mat.plank(4) });
    p.line(WOOD[5], 668, 452, 632, 418, 5); p.slab([[640, 434], [672, 446], [672, 460], [650, 456]], WOOD, { L: -1 });
    const hull = ramp('#1e100c', '#774424', '#d8984c'), gold = '#f0c050';
    p.slab([[656, 444], [674, 456], [860, 456], [866, 420], [926, 412], [918, 480], [896, 524], [700, 524], [672, 492]], hull, { L: -1, m: mat.board(7), v: 0.5 });
    p.slab([[664, 462], [676, 466], [920, 466], [919, 476], [678, 476], [668, 472]], ramp('#7c5c30', '#ecd49c', '#fff8dc'), { L: -1, v: 0.55 }); p.line(gold, 658, 446, 676, 458, 2); p.rect(gold, 676, 457, 184, 2); p.line(gold, 866, 420, 926, 412, 3); p.line(gold, 864, 440, 923, 434, 2);
    for (let k = 0; k < 9; k++) { const x = 692 + k * 24; p.rect('#140a08', x, 480, 12, 11); p.rect('#b04030', x - 1, 476, 14, 5); p.cyl(x + 6, 483, 6, 6, 6, IRON, { L: -1 }); p.oval('#08060a', x + 5, 486, 2); }
    for (const x of [874, 889, 904]) p.window(x, 424, 9, 11, { frame: '#3c2010', lit: '#ffe090', spill: 0.5 }); for (const x of [876, 892, 906]) p.window(x, 444, 8, 10, { frame: '#3c2010', lit: '#ffd070', spill: 0.4 });
    for (let x = 680; x < 858; x += 6) p.rect(hull[6], x, 446, 2, 10); p.rect(hull[7], 678, 445, 182, 2); p.cyl(920, 396, 8, 6, 14, ramp('#c87828', '#ffe080', '#ffffff')); p.lamp(920, 402, 30, '#ffd870', 0.6);
    p.line('#e8d8a8', 676, 480, 640, 516); post(p, 638, GY, 16, WOOD, 7);
    barrel(p, 940, GY); crate(p, 936, GY - 21, 20, 16); barrel(p, 152, GY); crate(p, 130, GY, 20, 17); crate(p, 306, GY, 22, 18); barrel(p, 310, GY - 18, 14, 16);
    [[236, '#3c5c94', '#2a2030'], [262, '#b04c3c', null], [296, '#e8dcc0', '#c83c3c'], [652, '#3c5c94', '#2a2030'], [664, '#6c4830', null]].forEach(([x, c, hat]) => person(p, x, GY, c, { hat }));
    for (const [x, y] of [[150, 494], [648, 412], [286, 440]]) { p.rect('#ffffff', x, y, 6, 3); p.rect('#8898a8', x, y + 1, 4, 1); p.rect('#ffffff', x + 5, y - 2, 2, 3); p.rect('#f0a030', x + 7, y - 1, 2, 1); }
  },

  // the gunpowder empires
  p => {
    const pale = ramp('#6a4654', '#e0bc98', '#fff6d8'), tile = ramp('#12384c', '#2c8c9c', '#a4ecd8'), gold = ramp('#7c4414', '#f0b040', '#fff8b8'), brick = ramp('#321420', '#a05a40', '#f8ac70'), night = '#2c1a3c';
    const band = (x, y, w, h) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const a = i % 12, d = Math.abs(a - 6) + Math.abs(j - h / 2); p.px(j === 0 || j === h - 1 ? gold[6] : d < 2.5 ? gold[7] : d < 4 ? '#c04838' : tile[(i + j) % 5 ? 4 : 6], x + i, y + j); } };
    const minaret = (x, top) => {
      p.cyl(x, top, 15, 19, GY - top, pale, { m: (a, b) => (((b + a) % 16 + 16) % 16 < 2 && b % 90 > 50 ? -0.14 : 0) });
      for (const y of [top + 46, top + 126]) { p.cyl(x, y, 30, 30, 6, pale, {}); p.cyl(x, y + 6, 28, 18, 9, pale, { v: 0.3, m: mat.tile(4, 3) }); p.cyl(x, y - 8, 29, 29, 8, tile, { m: a => (a % 4 ? 0 : 0.3) }); p.cyl(x, y + 15, 17, 17, 4, gold); }
      p.cyl(x, top - 4, 19, 19, 5, gold); for (let j = 0; j < 42; j++) p.cyl(x, top - 4 - j, 17 * (1 - j / 42) + 1, 17 * (1 - j / 42) + 1, 1, tile, { v: 0.46 }); post(p, x, top - 44, 12, gold, 2); p.oval(gold[7], x, top - 50, 2);
    };
    minaret(40, 226); minaret(296, 226);
    p.wall(66, 396, 206, 128, pale, { m: mat.brick(14, 8, 0.08), v: 0.5 });
    p.dome(100, 398, 26, 28, tile, { ribs: 6, point: 8 }); p.dome(238, 398, 26, 28, tile, { ribs: 6, point: 8 });
    p.cyl(169, 374, 118, 122, 26, pale, { v: 0.44 }); for (let k = 0; k < 9; k++) p.window(116 + k * 12, 380, 6, 13, { frame: night, lit: '#ffcf78', arch: true, bars: 0, spill: 0.2 });
    p.dome(169, 374, 62, 76, tile, { ribs: 9, point: 16, m: (a, b) => (b > 12 && b < 17 ? 0.3 : 0) }); p.cyl(169, 368, 124, 126, 6, gold);
    post(p, 169, 286, 24, gold, 3); p.oval(gold[7], 169, 276, 4); p.oval(gold[8], 169, 266, 3); for (const x of [100, 238]) { post(p, x, 366, 14, gold, 2); p.oval(gold[8], x, 356, 2); }
    band(66, 402, 206, 11); p.wall(62, 396, 214, 5, pale, { v: 0.75 });
    // pointed doorways, with the lamplight inside
    const arch = (x, w, h, big) => {
      const y = GY - h;
      p.wall(x - 6, y - 12, w + 12, h + 12, pale, { v: 0.62 }); if (big) band(x - 6, y - 14, w + 12, 9);
      for (let j = 0; j < h; j++) { const k = Math.max(0, j < w * 0.7 ? w / 2 * (1 - Math.sqrt(Math.min(1, j / (w * 0.7)))) ** 0.9 : 0); for (let i = Math.ceil(k); i < w - k; i++) p.px(i - k < 2 || w - k - i < 3 ? tile[5] : mix('#ffc060', night, Math.min(1, Math.hypot((i - w / 2) / w * 1.7, (j - h * 0.62) / h * 1.5))), x + i, y + j); }
      p.rect(night, x + w / 2, y + w * 0.3, 1, h * 0.24); p.oval('#fff0a8', x + w / 2, y + h * 0.42, 3); p.lamp(x + w / 2, y + h * 0.5, w * 1.5, '#ffb050', 0.55);
    };
    arch(144, 50, 92, true); arch(84, 32, 66); arch(222, 32, 66);
    p.wall(130, 518, 78, 6, pale, { v: 0.72 });
    // right: a brick fort with towers, a gate and guns
    p.wall(672, 384, 236, 140, brick, { L: -1, m: mat.brick(13, 7), v: 0.48 });
    const crown = (x0, x1, y, L) => { for (let x = x0; x < x1 - 6; x += 17) { p.wall(x, y - 16, 12, 18, brick, { L, m: mat.brick(13, 7, 0.1), v: 0.54 }); p.rect(brick[8], x, y - 17, 12, 2); } };
    crown(674, 906, 384, -1); p.wall(670, 398, 240, 4, brick, { L: -1, v: 0.75 });
    for (const x of [672, 912]) { p.cyl(x, 340, 54, 62, 184, brick, { L: -1, m: mat.brick(13, 7) }); p.cyl(x, 336, 64, 56, 12, brick, { L: -1, v: 0.5 }); for (let k = -2; k <= 2; k++) p.wall(x + k * 13 - 4, 322, 9, 15, brick, { L: -1, v: 0.6 - k * 0.08 }); for (const y of [378, 440]) { p.rect(night, x - 4, y, 4, 16); p.rect('#ffb860', x - 3, y + 6, 2, 8); } }
    for (const [x, c] of [[672, '#3c8c5c'], [912, '#b83838']]) { post(p, x, 336, 62, WOOD, 3); flag(p, x, 276, 34, 20, c); }
    p.wall(762, 414, 60, 110, brick, { L: -1, v: 0.66, m: mat.brick(10, 6, 0.1) }); band(762, 410, 60, 9);
    for (let j = 0; j < 84; j++) { const k = j < 26 ? 22 * (1 - Math.sqrt(j / 26)) : 0; for (let i = Math.ceil(k); i < 44 - k; i++) p.px(pickTone(WOOD, 0.44 + mat.plank(7)(i, j) - i / 200, i, j), 770 + i, 440 + j); }
    for (const y of [470, 494, 514]) p.wall(771, y, 42, 3, IRON, { L: -1, v: 0.7 }); for (const y of [471, 495]) for (let x = 775; x < 812; x += 7) p.px('#ffe8a8', x, y); p.rect(night, 791, 446, 2, 78); p.oval(gold[7], 787, 484, 2); p.oval(gold[7], 797, 484, 2);
    for (const x of [752, 832]) { p.wall(x - 2, 466, 4, 14, IRON, { L: -1 }); p.oval('#ffd060', x, 460, 4, 6); p.oval('#fff6c8', x, 462, 2, 3); p.lamp(x, 460, 46, '#ffa040', 0.75); }
    const gun = (x, y) => {
      p.slab([[x + 6, y - 14], [x + 40, y - 18], [x + 56, y - 2], [x + 48, y - 2], [x + 30, y - 9], [x + 8, y - 8]], WOOD, { L: -1, m: mat.board(4) });
      for (let i = 0; i < 52; i++) { const k = 5 + i / 14 + (i < 4 ? 2 : 0) + (i % 16 < 3 ? 1 : 0); for (let j = -k; j < k; j++) p.px(pickTone(gold, 0.5 - j / k * 0.36 - 0.06, i, j | 0), x - 8 + i, y - 22 + i * 0.1 + j); } p.oval('#1c0e10', x - 8, y - 22, 2, 4);
      p.oval('#20100c', x + 20, y - 10, 11); p.oval(WOOD[5], x + 20, y - 10, 9); p.oval('#20100c', x + 20, y - 10, 6); for (let k = 0; k < 10; k++) p.line(WOOD[6], x + 20, y - 10, x + 20 + Math.cos(k * 0.628) * 8, y - 10 + Math.sin(k * 0.628) * 8); p.oval(IRON[6], x + 20, y - 10, 3);
    };
    gun(686, GY); gun(846, GY);
    for (const [x, y] of [[742, 519], [751, 519], [746, 511], [836, 519]]) { p.oval('#14101c', x, y, 5); p.oval(IRON[4], x - 1, y - 1, 3); p.px('#ffffff', x - 2, y - 2); }
    [[122, '#c8783c', '#f4ecdc'], [208, '#3c7c8c', '#f4ecdc'], [218, '#8c3c5c', '#f0c858'], [310, '#5c6c3c', '#f4ecdc']].forEach(([x, c, hat]) => person(p, x, GY, c, { hat, robe: true })); person(p, 756, GY, '#b03c38', { hat: '#f4ecdc', hold: '#c8a070', seed: 2 }); person(p, 824, GY, '#b03c38', { hat: '#f4ecdc', hold: '#c8a070', seed: 3 });
    const G = ramp('#142a28', '#2c5c40', '#c0a058'); cypress(p, 12, GY, 118, G); cypress(p, 322, GY, 96, G); cypress(p, 946, GY, 90, G);
  },

  // the Mongol age
  p => {
    const felt = ramp('#6c6858', '#e4d8bc', '#ffffff'), poles = ramp('#3c1c14', '#a04c2c', '#f0a060');
    const ger = (x, w, h, c) => {
      const y = GY - h, L = L_OF(x), B = ramp(mix(c, '#100818', 0.6), c, mix(c, '#fff0c0', 0.5));
      p.rect('#000000', x - w / 2 - 6, GY - 1, w + 12, 3, 0.3);
      for (let j = 0; j < h * 0.72; j++) { const t = j / (h * 0.72), k = w / 2 * (1 - t * 0.8) + 3; for (let i = -k; i < k; i++) { const n = i / k; p.px(pickTone(felt, 0.6 + n * L * 0.28 - Math.abs(n) * 0.12 + (Math.abs(((Math.asin(Math.max(-1, Math.min(1, n))) * 5) % 1)) < 0.1 ? -0.14 : 0) + (noise((x + i) / 8, j / 5) - 0.5) * 0.14, i | 0, j), x + i, y - j); } }
      p.cyl(x, y - h * 0.72 - 5, w * 0.16, w * 0.24, 8, poles, { L }); p.cyl(x, y, w, w, h, felt, { L, m: (a, b) => (noise(a / 9, b / 7) - 0.5) * 0.18 + (b < 3 ? -0.2 : 0) });
      p.cyl(x, y + 4, w + 1, w + 1, 9, B, { L, m: (a, b) => (Math.abs((((a % 12) + 12) % 12) - 6) + Math.abs(b - 4) < 4 ? 0.36 : 0) }); for (const b of [h * 0.55, h * 0.8]) p.cyl(x, y + b, w + 1, w + 1, 2, ramp('#3c2818', '#8c6438', '#d8b070'), { L });
      const d = Math.round(w * 0.2), dh = Math.round(h * 0.82);
      p.wall(x - d / 2 - 3, GY - dh - 3, d + 6, dh + 3, poles, { L, v: 0.4 }); p.wall(x - d / 2, GY - dh, d, dh, ramp('#5c1410', '#d05c28', '#ffc870'), { L }); p.rect('#40140c', x, GY - dh, 1, dh); for (const b of [0.25, 0.65]) { p.rect('#f8d060', x - d / 2 + 2, GY - dh * (1 - b), d / 2 - 4, 2); p.rect('#f8d060', x + 2, GY - dh * (1 - b), d / 2 - 3, 2); p.rect('#48a0a8', x - d / 4 - 1, GY - dh * (1 - b) + 4, 3, 3); p.rect('#48a0a8', x + d / 4 - 1, GY - dh * (1 - b) + 4, 3, 3); }
      for (const k of [-1, 1]) { p.line('#6c5030', x + k * w * 0.42, y - h * 0.18, x + k * (w / 2 + 12), GY, 1); }
    };
    ger(250, 84, 44, '#a83c34'); ger(112, 146, 66, '#2c6ca4'); ger(872, 116, 54, '#a83c34');
    // horse-tail standards and banners
    for (const [x, c] of [[20, '#2c6ca4'], [204, '#b83c34'], [648, '#2c6ca4']]) { const L = L_OF(x); post(p, x, GY, 178, WOOD, 4); p.oval('#f8d060', x, 344, 4); p.rect('#f8d060', x - 5, 350, 10, 3); for (let k = -5; k <= 5; k++) for (let j = 0; j < 20 - Math.abs(k); j++) p.px(hash(k, j) > 0.4 ? '#1c1418' : '#4c3830', x + k + Math.sin(j / 5) * 2, 353 + j); flag(p, x + 2 * L, 378, 34, 46, c); p.oval('#f8d060', x + 18 * L, 398, 7); p.oval(c, x + 18 * L + 2, 396, 5); }
    // a timber watchtower
    for (const x of [698, 768]) p.cyl(x, 300, 8, 11, 224, WOOD, { L: -1, m: mat.plank(4) }); for (const x of [716, 752]) p.cyl(x, 306, 5, 7, 218, fade(WOOD, '#241810', 0.4), { L: -1 });
    for (let k = 0; k < 3; k++) { const y = 340 + k * 60; p.wall(694, y, 80, 7, WOOD, { L: -1, m: mat.board(3) }); p.line(WOOD[3], 700, y + 7, 764, y + 60, 4); p.line(WOOD[5], 764, y + 7, 700, y + 60, 4); }
    for (let y = 312; y < GY; y += 9) { p.rect(WOOD[7], 727, y, 15, 2); } p.rect(WOOD[5], 726, 306, 2, 218); p.rect(WOOD[4], 741, 306, 2, 218);
    p.wall(676, 270, 114, 38, WOOD, { L: -1, m: mat.plank(8) }); p.wall(672, 266, 122, 5, WOOD, { L: -1, v: 0.75 }); p.wall(672, 304, 122, 5, WOOD, { L: -1, v: 0.4 });
    for (const x of [682, 780]) post(p, x, 268, 34, WOOD, 5); p.rect('#1c1410', 690, 238, 84, 28, 0.55); person(p, 704, 268, '#2c6ca4', { hat: '#8c5430', hold: '#c8a070', L: -1 }); person(p, 750, 268, '#b83c34', { hat: '#8c5430', L: -1, seed: 9 });
    p.wall(676, 256, 114, 14, WOOD, { L: -1, m: mat.plank(8) }); p.slab([[662, 238], [718, 200], [748, 200], [804, 238]], ramp('#401814', '#a44430', '#f49860'), { L: -1, m: mat.tile(8, 6) }); flag(p, 733, 172, 28, 16, '#2c6ca4'); post(p, 733, 202, 32, WOOD, 3);
    // horses at a rail: lean, seen from the side
    const horse = (x, c, f) => {
      const R = ramp(mix(c, '#100810', 0.6), c, mix(c, '#ffe8b0', 0.45)), q = pts => pts.map(([a, b]) => [x + a * f, GY + b]), L = L_OF(x);
      for (const [a, b] of [[5, 4], [11, 12], [30, 29], [35, 36]]) { p.line(R[b % 3 ? 2 : 4], x + a * f, GY - 16, x + b * f, GY - 8, 3); p.line(R[b % 3 ? 2 : 4], x + b * f, GY - 8, x + b * f, GY - 1, 2); p.rect('#1c1210', x + b * f, GY - 2, 3, 2); }
      p.slab(q([[2, -27], [8, -31], [20, -29], [31, -31], [39, -44], [46, -45], [53, -37], [50, -34], [44, -36], [38, -22], [32, -16], [18, -15], [6, -16], [2, -20]]), R, { L, v: 0.56 });
      p.slab(q([[30, -31], [38, -46], [42, -46], [36, -33]]), ramp('#0c080c', '#342420', '#7c5c44'), { L }); p.line('#241814', x + 2 * f, GY - 26, x - 4 * f, GY - 10, 3); p.px('#0c0608', x + 46 * f, GY - 41); p.rect(R[4], x + 41 * f, GY - 48, 2, 3);
      p.slab(q([[12, -32], [25, -31], [24, -21], [13, -21]]), ramp('#401018', '#b43c34', '#ffb060'), { L }); p.rect('#f8d060', x + (f > 0 ? 13 : -24), GY - 23, 11, 1); p.slab(q([[14, -35], [18, -33], [23, -35], [24, -31], [13, -31]]), WOOD, { L });
    };
    horse(28, '#94582c', 1); horse(824, '#d8ccb8', -1);
    [[190, '#2c6ca4', '#b8783c'], [202, '#b87c2c', '#8c4c2c'], [300, '#8c3c48', '#b8783c'], [664, '#3c7c54', '#b8783c'], [798, '#2c6ca4', '#8c4c2c'], [936, '#b87c2c', '#b8783c']].forEach(([x, c, hat]) => person(p, x, GY, c, { hat, robe: true }));
    tufts(p, 0, 326, ramp('#33541e', '#84ac44', '#dcec84'), 230); tufts(p, 634, 960, ramp('#33541e', '#84ac44', '#dcec84'), 230);
    for (let k = 0; k < 34; k++) p.rect(['#f0d048', '#f4f0f0', '#d86c8c'][k % 3], (k & 1 ? 0 : 640) + hash(k, 1) * 320, GY - 3 - hash(k, 2) * 6, 2, 2);
  },

  // the age of caravans
  p => {
    const mud = ramp('#5a2c1e', '#cc8848', '#ffdc94'), warm = ramp('#54241c', '#b87040', '#ffc47c'), night = '#321a1c';
    const house = (x, w, h, R, wins, door) => {
      const y = GY - h;
      p.wall(x, y, w, h, R, { m: (a, b) => mat.plaster(0.22)(a, b) + (b > h - 14 && noise(a / 6, b / 4) > 0.55 ? -0.14 : 0), v: 0.5 });
      for (let a = x; a < x + w - 6; a += 15) { p.wall(a, y - 10, 9, 11, R, { v: 0.6 }); p.wall(a + 2, y - 14, 5, 5, R, { v: 0.66 }); }
      p.wall(x - 2, y - 1, w + 4, 4, R, { v: 0.74 });
      for (let a = x + 7; a < x + w - 5; a += 14) { p.rect('#5c3418', a, y + 12, 5, 5); p.rect('#c88c50', a, y + 12, 5, 1); p.line(R[2], a + 2, y + 17, a - 1, y + 25, 1, 0.7); }
      for (const [a, b, on] of wins) p.window(x + a, y + b, 12, 20, { frame: night, lit: '#ffc060', on: on !== 0, arch: true, sill: R[8], spill: 0.5 });
      if (door) { p.window(x + door, GY - 46, 22, 46, { frame: night, lit: '#5c3018', arch: true, bars: 0, spill: 0 }); for (let k = 0; k < 4; k++) p.rect('#8c5428', x + door + 2 + k * 5, GY - 34, 3, 34); }
    };
    house(40, 74, 208, warm, [[12, 36], [46, 36], [12, 84, 0], [46, 84], [12, 130], [46, 130]], 26);
    p.cyl(77, 270, 30, 32, 38, warm, {}); for (const x of [68, 78]) p.window(x, 280, 7, 17, { frame: night, lit: '#ffc060', arch: true, bars: 0 }); p.dome(77, 270, 19, 22, ramp('#16404c', '#309098', '#a8f0d8'), { ribs: 6, point: 8 }); post(p, 77, 242, 12, ramp('#7c4414', '#f0b040', '#fff8b8'), 2);
    house(108, 96, 144, mud, [[14, 38], [42, 38, 0], [70, 38]], 38); house(206, 88, 104, warm, [[12, 34], [62, 34]], 0);
    // market awning, carpets, spices
    for (let i = 0; i < 100; i++) for (let j = 0; j < 14 + Math.sin(i / 16 * 3.14) ** 2 * 5; j++) p.px(pickTone(i % 20 < 10 ? ramp('#5c141c', '#c8403c', '#ff9c64') : ramp('#8c7050', '#f4e0b0', '#ffffff'), 0.7 - j / 40, i, j), 216 + i, 460 + j + i * 0.03);
    for (const x of [218, 312]) post(p, x, GY, 62, WOOD, 3);
    const rug = (x, y, w, h, c, d) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const e = Math.min(i, w - 1 - i, j, h - 1 - j), k = Math.abs((i % 14) - 7) + Math.abs((j % 14) - 7); p.px(e < 1 ? '#f4d890' : e < 3 ? d : k < 3 ? '#f4d890' : k < 5 ? d : mix(c, '#200810', (hash(i, j) - 0.4) * 0.3), x + i, y + j); } for (let i = 0; i < w; i += 2) p.rect('#f4e8c8', x + i, y + h, 1, 3); };
    rug(150, 404, 28, 46, '#a82c30', '#2c4c84'); rug(118, 412, 24, 34, '#2c5c78', '#b8502c');
    p.wall(230, 502, 70, 22, WOOD, { m: mat.board(6) }); ['#e08c20', '#b83020', '#e8c040', '#6c8c34', '#8c4c24'].forEach((c, k) => { p.dome(238 + k * 13, 501, 6, 7, ramp(mix(c, '#200808', 0.5), c, '#ffe8a0'), { bulge: 0 }); });
    for (const [x, s] of [[186, 1], [202, 0.8]]) { p.dome(x, GY - 9 * s, 8 * s, 15 * s, warm, {}); p.cyl(x, GY - 10 * s, 16 * s, 9 * s, 10 * s, warm); p.cyl(x, GY - 27 * s, 9 * s, 6 * s, 5 * s, warm); }
    for (const x of [214, 316]) { p.rect(IRON[1], x, 450, 1, 9); p.oval('#ffd870', x, 462, 4, 5); p.oval('#fff8d0', x, 463, 2, 3); p.lamp(x, 462, 44, '#ffb040', 0.7); }
    // right: a pool with palms, a well, resting camels
    for (let y = -11; y <= 11; y++) for (let x = -100; x <= 100; x++) { const d = Math.hypot(x / 100, y / 11) + (noise(x / 9, y / 3) - 0.5) * 0.12; if (d < 1) p.px(d > 0.9 ? '#8c5a30' : noise(x / 14, y * 0.8) > 0.66 ? '#ffc890' : pickTone(ramp('#143c54', '#2c7c8c', '#8ce0d0'), 0.55 - y / 30 + (noise(x / 20, y) - 0.5) * 0.3, x, y), 744 + x, 515 + y); }
    palm(p, 690, 156, 16, 2); palm(p, 884, 196, -26, 5); palm(p, 804, 112, 14, 9); palm(p, 660, 92, -10, 12);
    tufts(p, 646, 700, ramp('#1c3c1c', '#4c8c3c', '#c0d868'), 60, 18); tufts(p, 806, 850, ramp('#1c3c1c', '#4c8c3c', '#c0d868'), 50, 16);
    p.cyl(912, 494, 44, 46, 30, mud, { L: -1, m: mat.brick(11, 7, 0.24) }); p.cyl(912, 491, 48, 48, 4, mud, { L: -1, v: 0.6 }); for (const x of [894, 930]) post(p, x, 494, 42, WOOD, 4); p.wall(886, 450, 52, 5, WOOD, { L: -1 }); p.cyl(912, 453, 12, 12, 7, WOOD, { L: -1 }); p.rect('#e8d0a0', 911, 460, 1, 22); p.cyl(912, 480, 11, 9, 10, WOOD, { L: -1, m: mat.plank(3) });
    const camel = (x, f, load) => {
      const R = ramp('#4c2818', '#b87c48', '#ffd494'), q = pts => pts.map(([a, b]) => [x + a * f, GY + b]);
      p.slab(q([[-24, -2], [-26, -12], [-18, -18], [-8, -20], [-2, -32], [8, -32], [13, -20], [20, -17], [28, -22], [32, -42], [30, -48], [40, -50], [48, -45], [46, -41], [38, -41], [36, -20], [28, -8], [16, -2]]), R, { L: L_OF(x), v: 0.54, m: (a, b) => (noise(a / 4, b / 3) - 0.5) * 0.2 });
      p.line(R[2], x - 22 * f, GY - 4, x + 14 * f, GY - 4, 3); p.line(R[2], x + 14 * f, GY - 8, x + 30 * f, GY - 3, 3); p.rect('#1c0c0c', x + 42 * f, GY - 47, 2, 2); p.slab(q([[-12, -20], [-3, -34], [9, -34], [16, -19], [14, -8], [-11, -8]]), ramp(mix(load, '#100818', 0.6), load, '#ffd880'), { L: L_OF(x) }); for (let k = -10; k < 14; k += 4) p.rect('#f8d870', x + k * f, GY - 9, 2, 3); p.line('#f8d870', x + 32 * f, GY - 46, x + 46 * f, GY - 43);
    };
    camel(852, -1, '#a83038');
    [[192, '#e8dcc0', '#c04038'], [222, '#4c6ca0', '#f4ecdc'], [306, '#8c3c5c', '#f0c858'], [878, '#e8dcc0', '#4c6ca0'], [642, '#6c8c4c', '#f4ecdc'], [940, '#b86c34', '#f4ecdc']].forEach(([x, c, hat]) => person(p, x, GY, c, { hat, robe: true }));
    p.wall(0, 470, 40, 54, mud, { m: mat.brick(12, 7, 0.14) }); palm(p, 20, 132, 12, 20);
  },

  // the classical age
  p => {
    const marble = ramp('#74708c', '#ece2cc', '#ffffff'), red = ramp('#501c18', '#b84c34', '#ff9c68'), blue = ramp('#182c5c', '#3868ac', '#98c8ec'), gold = ramp('#7c4c18', '#ecb440', '#fffac0'), tomb = ramp('#6c4830', '#d8a868', '#fff0b8');
    // a temple: steps, fluted columns, painted frieze
    for (let i = 0; i < 4; i++) p.wall(44 - i * 9, 488 + i * 9, 262 + i * 18, 9, marble, { v: 0.72 - i * 0.07, bot: -0.3, m: mat.brick(31, 9, 0.08) });
    p.rect('#2c3048', 62, 340, 228, 148); for (let y = 340; y < 488; y++) for (let x = 62; x < 290; x++) p.px(pickTone(red, 0.24 + (y - 340) / 600, x, y), x, y);
    // the statue glowing inside
    p.wall(160, 350, 32, 138, ramp('#1c1420', '#4c2c2c', '#ffb060'), { v: 0.4 }); p.oval(gold[6], 176, 398, 6, 7); p.slab([[166, 406], [186, 406], [190, 470], [162, 470]], gold, { m: mat.plank(4) }); p.wall(158, 470, 36, 18, marble, { v: 0.5 }); p.line(gold[7], 192, 392, 192, 470, 2); p.dome(176, 394, 7, 9, gold, {}); p.lamp(176, 430, 70, '#ffb040', 0.7);
    const flute = a => { const k = ((a % 5) + 5) % 5; return k === 0 ? -0.2 : k === 1 ? 0.06 : 0; };
    for (let k = 0; k < 6; k++) {
      const x = 62 + k * 45.2;
      p.cyl(x, 344, 19, 25, 138, marble, { m: flute, v: 0.46 }); p.cyl(x, 480, 30, 32, 8, marble, { v: 0.5 });
      p.cyl(x, 336, 30, 20, 8, marble, { v: 0.5 }); p.wall(x - 17, 330, 34, 7, marble, { v: 0.72 });
    }
    p.wall(40, 316, 270, 14, marble, { v: 0.7 }); p.wall(40, 296, 270, 20, blue, { v: 0.5 });
    for (let k = 0; k < 19; k++) { const x = 42 + k * 14.4; if (k & 1) { p.oval(gold[6], x + 3, 306, 4); p.oval(red[4], x + 3, 306, 2); } else { p.wall(x - 2, 297, 9, 18, marble, { v: 0.7, m: a => (a % 3 === 2 ? -0.3 : 0) }); } }
    p.wall(34, 290, 282, 6, marble, { v: 0.78 }); p.slab([[30, 290], [175, 232], [320, 290]], marble, { v: 0.62 }); p.slab([[58, 286], [175, 240], [292, 286]], red, { v: 0.44 });
    // figures in the gable
    for (const [x, h] of [[96, 10], [116, 18], [136, 26], [156, 32], [175, 40], [194, 32], [214, 26], [234, 18], [254, 10]]) { p.slab([[x - 5, 286], [x - 4, 286 - h * 0.7], [x + 4, 286 - h * 0.7], [x + 6, 286]], h > 35 ? gold : marble, { v: 0.62 }); p.oval((h > 35 ? gold : marble)[6], x, 286 - h * 0.7 - 3, 3); }
    for (const [x, y] of [[32, 288], [175, 230], [318, 288]]) { p.dome(x, y, 7, 14, gold, { ribs: 4 }); }
    for (const x of [18, 330 - 6]) { p.cyl(x, 486, 16, 6, 10, gold); p.cyl(x, 496, 5, 5, 20, IRON); p.cyl(x, 516, 14, 18, 8, marble); }
    // right: the stepped royal tomb
    for (let k = 0; k < 6; k++) { const w = 236 - k * 27, x = 690 + k * 13.5, y = GY - (k + 1) * 27; p.wall(x, y, w, 27, tomb, { L: -1, m: mat.brick(26, 13, 0.2), v: 0.5 }); p.wall(x - 2, y - 1, w + 4, 4, tomb, { L: -1, v: 0.82 }); p.rect('#3c2418', x, y + 26, w, 1, 0.5); }
    p.wall(776, 296, 66, 66, tomb, { L: -1, m: mat.brick(20, 11, 0.16), v: 0.54 }); p.slab([[768, 296], [809, 266], [850, 296]], tomb, { L: -1, v: 0.6 }); p.wall(770, 294, 78, 5, tomb, { L: -1, v: 0.82 }); p.window(799, 318, 20, 44, { frame: '#3c2418', lit: '#40241c', bars: 0, spill: 0 }); p.lamp(809, 350, 30, '#ff9040', 0.6);
    for (let k = 0; k < 18; k++) p.wall(794 - k * 0.6, 362 + k * 9, 30 + k * 1.2 | 0, 9, tomb, { L: -1, v: 0.76, bot: -0.36 });
    // a winged lion on a plinth
    p.wall(640, 486, 74, 38, marble, { L: -1, v: 0.5, m: mat.brick(24, 13, 0.1) }); p.wall(636, 482, 82, 6, marble, { L: -1, v: 0.75 });
    const lion = ramp('#583420', '#c88c4c', '#fff0ac');
    p.slab([[708, 482], [710, 466], [704, 454], [690, 450], [676, 446], [664, 450], [658, 462], [660, 482], [667, 482], [668, 468], [688, 470], [692, 482]], lion, { L: -1, v: 0.54 }); p.wall(654, 474, 12, 8, lion, { L: -1, v: 0.66 }); p.line(lion[3], 709, 468, 718, 456, 3); p.oval(lion[3], 718, 454, 3);
    p.oval(ramp('#381c10', '#8c5428', '#e0a050')[4], 664, 442, 13, 14); for (let k = 0; k < 20; k++) p.line(lion[1 + k % 4], 664, 442, 664 + Math.cos(k * 0.314) * 14, 442 + Math.sin(k * 0.314) * 15); p.oval(lion[6], 660, 440, 8, 9); p.rect('#28140c', 655, 437, 2, 2); p.rect('#28140c', 662, 437, 2, 2); p.rect('#5c3018', 657, 443, 4, 2); p.rect('#28140c', 656, 447, 6, 1);
    for (let k = 0; k < 9; k++) p.line(k & 1 ? gold[6] : lion[7], 676 + k, 456 - k * 0.6, 694 + k * 4, 416 + k * 6, 3);
    const G = ramp('#142c1c', '#3c6434', '#c0c464'); cypress(p, 332 - 22, GY - 28, 100, G); cypress(p, 8, GY, 150, G); cypress(p, 946, GY, 170, G); cypress(p, 922, GY, 120, G);
    const olive = ramp('#28382c', '#6c8458', '#dce0a0'); tree(p, 736, GY, 0.8, olive, 14); tree(p, 900, GY, 0.7, olive, 17);
    [[110, '#ece2cc'], [126, '#b84c34'], [226, '#3868ac'], [240, '#ece2cc']].forEach(([x, c]) => person(p, x, 488, c, { robe: true })); [[724, '#b84c34'], [872, '#ece2cc'], [884, '#5c7c3c']].forEach(([x, c]) => person(p, x, GY, c, { robe: true }));
    tufts(p, 634, 960, ramp('#33441e', '#8ca044', '#e4e48c'), 90, 7);
  },

  // the first farmers
  p => {
    const straw = ramp('#2c160c', '#a06c30', '#ffcc70'), clay = ramp('#241010', '#8c5438', '#f0a868'), stone = ramp('#140e16', '#62525c', '#d8b098'), fur = ramp('#1c100c', '#5c3c28', '#b88454');
    // round huts of clay and thatch
    const hut = (x, w, h) => {
      const L = L_OF(x), wh = Math.round(h * 0.42);
      p.cyl(x, GY - wh, w * 0.86, w * 0.9, wh, clay, { L, m: (a, b) => (noise(a / 5, b / 4) - 0.5) * 0.26 + (b % 11 === 0 ? -0.1 : 0) });
      for (let j = 0; j < h * 0.75; j++) { const t = j / (h * 0.75), k = w / 2 * (1.08 - t * 0.98) + hash(j, x) * 3; for (let i = Math.round(-k); i < k; i++) p.px(pickTone(straw, 0.46 + i / k * L * 0.3 + mat.thatch()(i, j) * (0.9 - t * 0.3) - (j < 3 ? 0.2 : 0), i, j), x + i, GY - wh + 6 - j); }
      p.cyl(x, GY - wh - h * 0.75, 9, 13, 11, straw, { L, v: 0.3 });
      for (let j = 0; j < h * 0.4; j++) for (let i = -w * 0.11; i < w * 0.11; i++) p.px(mix('#ffb050', '#180a0a', Math.min(1, Math.hypot(i / (w * 0.12), (j - h * 0.24) / (h * 0.3)) * 0.95)), x + i + w * 0.08 * L, GY - j); p.lamp(x + w * 0.08 * L, GY - h * 0.14, w * 0.36, '#ff8838', 0.55);
    };
    hut(236, 98, 92); hut(92, 142, 132);
    p.line(BARK[4], 178, 446, 178, GY, 4); p.line(BARK[4], 206, 452, 206, GY, 4); p.line(BARK[6], 172, 452, 212, 456, 3); p.slab([[182, 456], [203, 458], [206, 488], [196, 500], [184, 492]], fur, { m: (a, b) => (noise(a / 2, b / 5) - 0.5) * 0.4 });
    // baskets, a grinding stone, sheaves
    for (const [x, s] of [[164, 1], [272, 1.1]]) { p.cyl(x, GY - 17 * s, 21 * s, 15 * s, 17 * s, straw, { m: (a, b) => ((Math.floor(a / 3) + Math.floor(b / 3)) & 1 ? 0.12 : -0.12) }); p.dome(x, GY - 16 * s, 9 * s, 6 * s, ramp('#7c4c10', '#e8b040', '#fff0a0'), { m: (a, b) => (hash(a, b) - 0.5) * 0.5 }); }
    p.dome(298, GY, 16, 9, stone, {}); p.dome(300, GY - 7, 6, 5, stone, {});
    const sheaf = (x, y) => { for (let k = -7; k <= 7; k++) { p.line(straw[3 + Math.abs(k) % 4], x + k * 0.5, y, x + k * 1.6, y - 28); p.line(straw[7], x + k * 1.6, y - 28, x + k * 1.8, y - 36, 2); p.line(straw[4], x + k * 0.7, y, x + k * 1.5, y + 8); } p.rect('#6c3c18', x - 5, y - 6, 11, 3); }; sheaf(18, GY - 8); sheaf(36, GY - 8); sheaf(314, GY - 8);
    // right: a field of wheat
    const wheat = ramp('#5c3410', '#d89c38', '#fff098');
    for (let k = 0; k < 260; k++) { const x = 636 + hash(k, 1) * 116, h = 32 + hash(k, 2) * 26, b = (hash(k, 3) - 0.3) * 9, v = 2 + k / 260 * 5 | 0; p.line(wheat[Math.max(1, v - 2)], x, GY, x + b, GY - h); for (let i = 0; i < 6; i++) { p.px(wheat[v + 1], x + b - 1, GY - h - i * 2); p.px(wheat[v], x + b + 1, GY - h - i * 2 - 1); p.px(wheat[v + (i & 1)], x + b, GY - h - i * 2); } p.line(wheat[v], x + b, GY - h - 12, x + b + 2, GY - h - 18, 1, 0.7); }
    // carved pillars shaped like a T, as at Göbekli Tepe
    const pillar = (x, w, h, seed) => {
      const m = (a, b) => (noise(a / 7 + seed, b / 6) - 0.5) * 0.34 + (hash(a, b + seed) > 0.97 ? -0.14 : 0);
      p.wall(x - w / 2, GY - h, w, h, stone, { L: -1, m, v: 0.44 }); p.wall(x - w * 1.05, GY - h - 24, w * 2.1 | 0, 28, stone, { L: -1, m, v: 0.52 }); p.wall(x - w * 1.05, GY - h - 26, w * 2.1 | 0, 4, stone, { L: -1, v: 0.76 }); p.rect(stone[1], x - w / 2, GY - h + 4, w, 4, 0.7);
    };
    pillar(774, 24, 96, 3); pillar(934, 24, 104, 7); pillar(854, 40, 158, 1);
    const cut = '#f0b488', low = '#241418', carve = pts => { for (let i = 0; i + 1 < pts.length; i++) { p.line(low, pts[i][0] + 1, pts[i][1] + 1, pts[i + 1][0] + 1, pts[i + 1][1] + 1, 2); p.line(cut, ...pts[i], ...pts[i + 1], 2); } };
    carve([[842, 414], [848, 408], [862, 410], [868, 402], [866, 412], [862, 420], [848, 420], [842, 414], [836, 402]]); carve([[848, 420], [846, 428]]); carve([[861, 420], [863, 428]]);      // a fox
    carve([[846, 450], [856, 446], [864, 452], [858, 460], [848, 458], [846, 450]]); carve([[864, 452], [868, 444], [872, 446]]); carve([[853, 460], [853, 468]]);                              // a bird
    carve([[844, 482], [850, 478], [856, 484], [862, 478], [868, 484]]); carve([[844, 492], [850, 488], [856, 494], [862, 488], [868, 494]]);                                                   // snakes
    carve([[768, 456], [774, 450], [780, 456], [774, 462], [768, 456]]); carve([[928, 446], [940, 446]]); carve([[934, 440], [934, 456]]);
    for (const [x, r] of [[806, 15], [824, 10], [896, 13], [912, 9]]) p.dome(x, GY, r, r * 0.9, stone, { L: -1, m: (a, b) => (noise(a / 4, b / 4) - 0.5) * 0.4 });
    // goats
    for (const [x, f] of [[760, 1], [886, -1]]) { const c = ramp('#2c1c18', '#a88c70', '#fff0d0'); for (const a of [2, 6, 15, 19]) p.rect(c[2], x + a * f, GY - 7, 2, 7); p.slab([[x, GY - 15], [x + 18 * f, GY - 16], [x + 22 * f, GY - 22], [x + 29 * f, GY - 18], [x + 22 * f, GY - 13], [x + 19 * f, GY - 6], [x + f, GY - 7]], c, { L: -1 }); p.line('#e0c8a0', x + 22 * f, GY - 22, x + 17 * f, GY - 28, 2); p.px('#100808', x + 25 * f, GY - 19); }
    [[284, '#7c5030'], [150, '#8c5c34'], [716, '#7c5030'], [744, '#a06c3c']].forEach(([x, c]) => person(p, x, GY, c, { robe: true, hold: x === 716 ? '#c89458' : null }));
  }
];

// What hangs from the rock above each age, and grows over its edge.
export function hangings(p, i, ceiling) {
  const A = AGES_ART[i];
  if (i === 7) {                                        // dripstone
    const R = ramp('#0c070c', '#4c3430', '#c08058');
    for (let k = 0; k < 46; k++) { const x = hash(k, 71) * PW, h = 16 + hash(k, 72) ** 2 * 84, w = 7 + h / 6, y = ceiling(x) - 6; if (x > 300 && x < 660 && h > 40) continue; for (let j = 0; j < h; j++) p.cyl(x, y + j, w * (1 - j / h) ** 0.8 + 1, w * (1 - j / h) ** 0.8 + 1, 1, R, { L: L_OF(x), v: 0.36 + (j % 13 < 2 ? 0.08 : 0) }); }
    return;
  }
  const G = [null, ['#24180e', '#5c4424', '#a87c40'], ['#12381c', '#3c8038', '#b0dc64'], ['#2c2814', '#6c6c30', '#d0b858'], ['#1c3c14', '#5c9434', '#ccec70'], ['#3c2414', '#8c6030', '#d8a858'], ['#24381c', '#648c3c', '#d0dc78']][i];
  if (!G) return;
  const R = ramp(...G);
  for (let k = 0; k < 74; k++) {
    const x = hash(k, i + 71) * PW, y0 = ceiling(x) - 4, h = 10 + hash(k, i + 90) ** 2 * (Math.abs(x - 480) > 190 ? 74 : 22), s = hash(k, 12) * 6;
    for (let j = 0; j < h; j++) {
      const q = x + Math.sin(j / 11 + s) * 3;
      p.px(R[2 + (k + (j >> 3)) % 4], q, y0 + j);
      if (i !== 1 && i !== 5 && j % 5 === 0 && j > 3) { const f = j % 10 ? 1 : -1; p.rect(R[4 + k % 3], q + f, y0 + j, 3 * f > 0 ? 3 : 1, 2); p.px(R[7], q + f * 2, y0 + j); }
    }
  }
  if (A.top && i !== 1) for (let k = 0; k < 14; k++) { const x = hash(k, i + 40) * PW; p.puffs([[x, ceiling(x) - 3, 5 + hash(k, 3) * 7], [x + 8, ceiling(x + 8) - 4, 6]], R, { m: mat.leaf(), L: L_OF(x) }); }
}

// What lies buried in the rock under each age, drawn round (x, y).
export const buried = [
  (p, x, y) => { p.wall(x, y, 11, 18, IRON, { v: 0.4 }); p.rect('#1c2c54', x + 2, y + 2, 7, 12); p.line('#a8d8ff', x + 3, y + 10, x + 7, y + 3); },
  (p, x, y) => { const R = ramp('#4c2810', '#c08838', '#fff0a0'); for (let k = 0; k < 8; k++) p.rect(R[3 + k % 3], x + 8 + Math.cos(k * 0.785) * 9 - 2, y + 8 + Math.sin(k * 0.785) * 9 - 2, 5, 5); p.oval(R[4], x + 8, y + 8, 8); p.oval(R[6], x + 9, y + 7, 5); p.oval('#24120c', x + 8, y + 8, 3); },
  (p, x, y) => { p.line(IRON[6], x + 9, y, x + 9, y + 17, 3); p.line(IRON[5], x + 4, y + 4, x + 15, y + 4, 2); for (let k = -8; k <= 8; k++) p.rect(IRON[4 + (k > 0 ? 2 : 0)], x + 10 + k, y + 18 - k * k / 9, 2, 3); p.oval(IRON[7], x + 10, y - 1, 2); },
  (p, x, y) => { for (const [a, b] of [[0, 8], [8, 10], [15, 7], [5, 3], [12, 2]]) { p.oval('#7c4c14', x + a, y + b + 1, 5, 4); p.oval('#f0b838', x + a, y + b, 5, 4); p.oval('#fff0a0', x + a + 1, y + b - 1, 2, 1); } },
  (p, x, y) => { p.line('#c89040', x, y + 12, x + 7, y + 9, 3); p.line('#f0c860', x + 5, y + 4, x + 9, y + 14, 2); for (let k = 0; k < 24; k++) { const b = y + 8 - k * 0.32 - k * k / 60; p.rect(IRON[8], x + 8 + k, b, 1, 1); p.rect(IRON[5], x + 8 + k, b + 1, 1, 2); } },
  (p, x, y) => { const R = ramp('#143c4c', '#3c94a0', '#c8fff0'); p.cyl(x + 7, y, 6, 5, 6, R); p.dome(x + 7, y + 13, 8, 8, R, {}); p.cyl(x + 7, y + 12, 16, 9, 7, R); },
  (p, x, y) => { const R = ramp('#401810', '#c06438', '#ffc080'); p.cyl(x + 8, y, 12, 9, 4, R); p.dome(x + 8, y + 12, 9, 9, R, {}); p.cyl(x + 8, y + 11, 18, 7, 9, R); p.cyl(x + 8, y + 9, 18, 18, 3, ramp('#100808', '#28140c', '#5c3020')); },
  (p, x, y) => { const c = '#e8d8b8'; p.line(c, x + 3, y + 5, x + 20, y + 9, 4); for (const [a, b] of [[1, 3], [2, 8], [21, 6], [20, 12]]) { p.oval('#a89478', x + a, y + b + 1, 3); p.oval(c, x + a, y + b, 3); } }
];

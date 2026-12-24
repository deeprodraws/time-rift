// The Knowledge Arena's pictures, painted once onto canvases: a round stone
// library under Rift Island. Arched bookcases line the wall, scholars from
// everywhere fill the stands, and the pit is a well of bookshelves going down
// storey after storey. The room is painted in plain colours first, then lit by
// its fires in one pass (relight). What moves is in halllife.js.

import { W, H } from '../config.js';

export const TORCHES = [[22, 80], [120, 58], [360, 58], [458, 80]];
export const PIT = { x: 240, y: 214, rx: 222, ry: 42 };
export const PILLAR_W = 72;
// the two big fire bowls on the near rim
export const BRAZIERS = [22, 458];
export const BRAZIER_Y = 204;

// The same "random" every time, so the room never changes between visits.
function seeded(n) {
  return () => (n = (Math.imul(n, 1664525) + 1013904223) >>> 0) / 4294967296;
}

// A canvas texture with small drawing helpers. Returns false if it exists.
export function canvas(scene, key, w, h, draw) {
  if (scene.textures.exists(key)) return key;
  const tex = scene.textures.createCanvas(key, w, h);
  const g = tex.getContext();
  const r = seeded(41);
  const P = (c, x, y, pw = 1, ph = 1) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), pw, ph); };
  const pick = a => a[Math.floor(r() * a.length)];
  const oval = (c, x, y, rx, ry) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); };
  const glow = (x, y, rad, col, a) => {
    const grad = g.createRadialGradient(x, y, 0, x, y, rad);
    grad.addColorStop(0, `rgba(${col},${a})`);
    grad.addColorStop(1, `rgba(${col},0)`);
    g.fillStyle = grad;
    g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  };
  draw({ g, P, pick, r, oval, glow });
  tex.refresh();
  return key;
}

// Stands curve towards you at the sides, the way a round arena looks from inside.
export const rowY = (row, x) => 100 + row * 24 + Math.round(((x - 240) / 240) ** 2 * 36);

// ---------- light ----------

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

// Darkens a painted picture to `ambient`, then lets each light [x, y, rx, ry,
// [r, g, b]] shine on it. The steps between shades are dithered, as pixel art is.
function relight(g, w, h, ambient, lights) {
  const img = g.getImageData(0, 0, w, h), d = img.data, STEPS = 14;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4;
    if (!d[i + 3]) continue;
    let [lr, lg, lb] = ambient;
    for (const [cx, cy, rx, ry, c] of lights) {
      const dx = (x - cx) / rx, dy = (y - cy) / ry, q = 1 - dx * dx - dy * dy;
      if (q <= 0) continue;
      const k = q * q;
      lr += c[0] * k; lg += c[1] * k; lb += c[2] * k;
    }
    const n = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
    d[i] *= Math.floor(lr * STEPS + n) / STEPS;
    d[i + 1] *= Math.floor(lg * STEPS + n) / STEPS;
    d[i + 2] *= Math.floor(lb * STEPS + n) / STEPS;
  }
  g.putImageData(img, 0, 0);
}

const FIRELIGHT = [1.0, 0.56, 0.22];
const lamps = (list, rx, ry, k = 1) => list.map(([x, y]) => [x, y, rx, ry, FIRELIGHT.map(c => c * k)]);

// ---------- books ----------

const SPINES = ['#a8483e', '#3f6f9e', '#4f8a56', '#8a5aa8', '#b88a3c', '#c9b48a', '#7a3f34', '#3a8088', '#6a4a38', '#94506e'];

// One shelf of books, standing on (x, y) and `w` wide: uneven, with gaps and
// a few that lean or lie flat.
function shelfRow(P, r, x, y, w) {
  P('#170d14', x, y - 9, w, 9);
  for (let bx = x; bx < x + w - 1;) {
    const roll = r();
    if (roll < 0.07) { bx += 2; continue; }
    if (roll < 0.15 && bx < x + w - 6) {         // a flat pile
      for (let k = 0; k < 3; k++) P(SPINES[Math.floor(r() * 10)], bx + (k & 1), y - 1 - k * 2, 5, 1), P('#e6d8b4', bx + (k & 1), y - 2 - k * 2, 5, 1);
      bx += 7;
      continue;
    }
    const bw = Math.min(r() < 0.3 ? 3 : 2, x + w - bx), bh = 5 + Math.floor(r() * 4), c = SPINES[Math.floor(r() * 10)];
    P(c, bx, y - bh, bw, bh);
    P('rgba(255,255,255,0.22)', bx, y - bh, 1, bh);
    P('rgba(0,0,0,0.35)', bx + bw - 1, y - bh, 1, bh);
    if (bh > 6) P('#f0d27a', bx, y - bh + 2, bw, 1);
    bx += bw;
  }
  P('#8a6038', x, y, w, 1); P('#4a2e1c', x, y + 1, w, 1);
}

// ---------- the room ----------

const ARCHES = [30, 100, 170, 240, 310, 380, 450];

function paintWall({ P, pick, r, oval }) {
  P('#4a4070', 0, 0, W, 150);
  for (let y = 0; y < 150; y += 9) {
    const off = (y / 9) % 2 ? 10 : 0;
    for (let x = -off; x < W; x += 20) {
      P(pick(['#6a5f96', '#625890', '#71669e', '#5c5288']), x, y, 19, 8);
      P('rgba(255,255,255,0.16)', x, y, 19, 1); P('rgba(0,0,0,0.22)', x, y + 7, 19, 1);
      if (r() < 0.2) P('rgba(0,0,0,0.3)', x + 3 + r() * 10, y + 2, 1, 3 + r() * 3);
    }
  }
  for (const x of ARCHES) {
    // carved surround, then the dark of the alcove, then its bookcase
    oval('#2e2650', x, 43, 26, 26); P('#2e2650', x - 26, 43, 52, 110);
    oval('#9a8ec6', x, 43, 25, 25); P('#9a8ec6', x - 25, 43, 50, 110);
    oval('#7468a2', x, 44, 23, 23); P('#7468a2', x - 23, 44, 46, 110);
    for (let a = 0.2; a < 3.1; a += 0.38) P('#4a4072', x + Math.cos(a) * 24, 43 - Math.sin(a) * 24, 2, 2);
    oval('#1a1022', x, 45, 19, 20); P('#1a1022', x - 19, 45, 38, 110);
    for (let y = 47; y < 150; y += 12) shelfRow(P, r, x - 17, y, 34);
    P('#6a4426', x - 1, 38, 2, 112); P('#96683c', x - 1, 38, 1, 112);
    P('rgba(8,4,16,0.5)', x - 19, 45, 3, 110); P('rgba(8,4,16,0.28)', x - 16, 45, 3, 110);
    for (let i = 0; i < 9; i++) P('rgba(8,4,16,0.16)', x - 19, 25, 38, 26 - i * 2);
    P('#d9b25a', x - 3, 17, 7, 8); P('#fff0b0', x - 3, 17, 7, 1); P('#7a5a24', x - 1, 20, 3, 3);
  }
  // round columns between the arches
  for (let i = 0; i < ARCHES.length - 1; i++) {
    const x = ARCHES[i] + 35;
    ['#463c6c', '#6c619a', '#9388c0', '#b4aade', '#9a8fc8', '#786da6', '#584e84', '#3a315c'].forEach((c, k) => P(c, x - 6 + k * 1.5, 0, 2, 150));
    for (const y of [66, 112]) { P('#d9b25a', x - 7, y, 14, 3); P('#fff0b0', x - 7, y, 14, 1); P('rgba(0,0,0,0.35)', x - 7, y + 3, 14, 2); }
  }
}

function paintStands({ P, pick, r }) {
  const COLS = [['#a89cd0', '#7a6fa8', '#544a7e'], ['#b8acdc', '#867ab4', '#5c5288'], ['#c8bdea', '#9286c0', '#665c94']];
  for (let row = 0; row < 3; row++) {
    const [lip, face, low] = COLS[row];
    for (let x = 0; x < W; x++) {
      const y = rowY(row, x);
      P('rgba(0,0,0,0.45)', x, y - 4, 1, 4);                 // shade behind the seat
      P('#e6dcff', x, y, 1, 1); P(lip, x, y + 1, 1, 3); P('#352c56', x, y + 4, 1, 1);
      P(face, x, y + 5, 1, 12); P(low, x, y + 17, 1, 16);
      // panels cut into the stone, with a gold thread running through
      const m = (x + row * 17) % 34;
      if (m === 0) P('#2c2448', x, y + 5, 1, 24); else if (m === 1) P('rgba(255,255,255,0.2)', x, y + 5, 1, 20);
      if (m > 4 && m < 31) { P('#3e3562', x, y + 8, 1, 1); P('rgba(255,255,255,0.16)', x, y + 15, 1, 1); P(m > 14 && m < 21 ? '#ecc868' : '#a8843e', x, y + 11, 1, m === 17 ? 3 : 1); }
    }
    for (let i = 0; i < 90; i++) { const x = Math.floor(r() * W); P(pick(['rgba(0,0,0,0.2)', 'rgba(255,255,255,0.1)']), x, rowY(row, x) + 5 + r() * 18, 2 + r() * 3, 1); }
  }
}

function paintFloor({ P, pick, r, oval }) {
  for (let x = 0; x < W; x++) { const y = rowY(2, x) + 26; P('#1a1430', x, y, 1, 3); P('#6a5f92', x, y + 3, 1, H - y); }
  const { x, y, rx, ry } = PIT;
  // paving laid in rings round the well
  for (let k = 5; k > 0; k--) {
    const ax = rx + 9 + k * 13, ay = ry + 7 + k * 5;
    oval('#453b6a', x, y, ax, ay);
    oval(['#7a6fa4', '#716698', '#82769e'][k % 3], x, y + 1, ax - 1, ay - 1);
    for (let a = 0; a < 6.28; a += 0.13) P('#453b6a', x + Math.cos(a + k * 0.06) * (ax - 6), y + Math.sin(a + k * 0.06) * (ay - 2), 2, 3);
  }
  for (let i = 0; i < 160; i++) P(pick(['rgba(0,0,0,0.18)', 'rgba(255,255,255,0.12)']), r() * W, 196 + r() * 70, 2 + r() * 4, 1);
}

// Storeys of the well: each ring is smaller and further down. Its far wall is
// what you see, so that is where the books are.
const ring = i => ({ cy: PIT.y + i * 9, rx: PIT.rx * 0.83 ** i, ry: PIT.ry * 0.83 ** i });
const RINGS = 6;
export const LANTERNS = [];
for (let i = 0; i < 4; i++) for (let k = 0; k < 7; k++) {
  const a = 0.36 + (k + (i % 2) / 2) * 0.405, q = ring(i);
  LANTERNS.push({ x: Math.round(PIT.x + Math.cos(a) * q.rx), y: Math.round(q.cy - Math.sin(a) * q.ry + 6), ring: i });
}

function mix(hex, to, k) {
  const n = parseInt(hex.slice(1), 16);
  return `rgb(${[n >> 16, (n >> 8) & 255, n & 255].map((c, i) => Math.round(c + (to[i] - c) * k)).join(',')})`;
}

function paintWell({ P, oval, glow, r }) {
  const { x, y, rx, ry } = PIT;
  oval('#251d3e', x, y + 3, rx + 11, ry + 8); oval('#a094cc', x, y, rx + 10, ry + 7); oval('#cfc4f0', x, y - 1, rx + 8, ry + 6);
  oval('#8579b0', x, y, rx + 8, ry + 6);
  for (let a = 0; a < 6.28; a += 0.062) P(Math.round(a / 0.062) % 4 ? '#5c5188' : '#7de0ff', x + Math.cos(a) * (rx + 5), y + Math.sin(a) * (ry + 4), 1, 2);
  oval('#ecc868', x, y, rx + 3, ry + 2);
  for (let i = 0; i < RINGS; i++) {
    const q = ring(i), n = ring(i + 1), far = Math.min(0.88, i * 0.17), deep = [46, 24, 104];
    const c = (hex, k = far) => mix(hex, deep, k);
    oval(c('#1c1224'), x, q.cy, q.rx, q.ry);
    const shade = [];                                  // one colour for each book along the wall
    for (let k = 0; k < 420; k++) shade.push(SPINES[Math.floor(r() * 10)]);
    for (let px = Math.ceil(x - q.rx); px < x + q.rx; px++) {
      const k = (px - x) / q.rx, a = Math.acos(Math.max(-1, Math.min(1, k)));
      const top = Math.round(q.cy - q.ry * Math.sin(a));
      const kn = (px - x) / n.rx, bottom = Math.round(n.cy - n.ry * Math.sqrt(Math.max(0, 1 - kn * kn)));
      const h = bottom - top, book = Math.floor(a * (52 - i * 4)), post = book % 13 === 0;
      for (const [t0, t1] of [[3, h / 2 + 1], [h / 2 + 2, h - 1]]) {
        const s = shade[(book * 2 + (t0 > 3 ? 1 : 0)) % 420], short = (book * 7 + (t0 > 3 ? 3 : 0)) % 3;
        if (t1 - t0 > 1) P(c(post ? '#7a5230' : s), px, top + t0 + (post ? 0 : short), 1, Math.max(1, t1 - t0 - (post ? 0 : short)));
      }
      P(c('#8a6038'), px, top + Math.round(h / 2) + 1, 1, 1);
      // at the sides the wall curves round under you, into shadow
      const under = Math.abs(kn) < 1 ? 0 : Math.round(q.cy + q.ry * Math.sin(a)) - bottom;
      for (let u = 0; u < under; u += 3) P(mix(post ? '#7a5230' : shade[(book * 2 + (u >> 3)) % 420], [16, 9, 30], Math.min(0.94, 0.4 + far + u * 0.035)), px, bottom + u, 1, Math.min(3, under - u));
      // the balcony: a gold rail over a lit stone edge
      P(c('#ecc868', far * 0.8), px, top, 1, 1); P(c('#8074ac'), px, top + 1, 1, 1); P(c('#251a38'), px, top + 2, 1, 1);
    }
  }
  glow(x, y + 40, 110, '110,70,240', 0.32); glow(x, y + 40, 46, '170,130,255', 0.35);
}

export function paintArena(scene) {
  return canvas(scene, 'arena_bg', W, H, tools => {
    const { g, P } = tools;
    paintWall(tools);
    paintStands(tools);
    paintFloor(tools);
    for (const [tx, ty] of TORCHES) {
      P('#5a4220', tx - 1, ty + 2, 3, 18); P('#c09648', tx - 1, ty + 2, 1, 18); P('#ecc868', tx - 4, ty, 9, 3); P('#fff0b0', tx - 4, ty, 9, 1); P('#7a5a28', tx - 3, ty + 3, 7, 2); P('#ecc868', tx - 2, ty + 19, 5, 2);
    }
    relight(g, W, H, [0.2, 0.18, 0.34], [
      ...lamps(TORCHES, 92, 84, 0.95),
      ...lamps(BRAZIERS.map(x => [x, BRAZIER_Y - 14]), 150, 80, 0.95),
      [240, 150, 270, 66, [0.2, 0.17, 0.3]],
      [PIT.x, PIT.y - 4, 250, 66, [0.24, 0.16, 0.46]]
    ]);
    // the well has its own lanterns, so it is painted after the room is lit
    paintWell(tools);
    for (const l of LANTERNS) {
      tools.glow(l.x, l.y, 9 - l.ring, '255,170,80', 0.6 - l.ring * 0.1);
      P('#6a4a20', l.x - 1, l.y - 2, 3, 1); P('#ffcf6a', l.x - 1, l.y - 1, 3, 3); P('#fff6d0', l.x, l.y, 1, 1);
    }
  });
}

// The near side of the pit. It is drawn over the pillars, so they sink behind it.
export function paintLip(scene) {
  return canvas(scene, 'arena_lip', W, H, ({ g, P, pick, r }) => {
    const edgeAt = x => {
      const k = (x - PIT.x) / PIT.rx;
      return Math.abs(k) >= 1 ? 214 : Math.min(Math.round(PIT.y + PIT.ry * Math.sqrt(1 - k * k)), 244);
    };
    for (let x = 0; x < W; x++) {
      const y = edgeAt(x);
      P('#5e5488', x, y, 1, H - y);
      P('#efe6ff', x, y, 1, 1); P('#b0a4da', x, y + 1, 1, 3); P('#ecc868', x, y + 4, 1, 1); P('#2c2448', x, y + 5, 1, 2);
    }
    for (let y = 222; y < H; y += 10) for (let x = -((y / 10) % 2) * 16 - 16; x < W; x += 32) {
      const c = pick(['#7a6fa6', '#7165a0', '#8276ae']);
      for (let bx = Math.max(0, x); bx < Math.min(W, x + 31); bx++) {
        const top = Math.max(y, edgeAt(bx) + 7);
        if (top >= y + 9) continue;
        P(c, bx, top, 1, y + 9 - top);
        if (top === y) P('rgba(255,255,255,0.2)', bx, y, 1, 1);
        P('rgba(0,0,0,0.25)', bx, y + 8, 1, 1);
      }
      if (r() < 0.3 && y > 246) P('#3c3260', x + 8 + r() * 12, y + 2, 1, 5);
    }
    for (const bx of BRAZIERS) {
      const y = BRAZIER_Y;
      P('rgba(0,0,0,0.45)', bx - 12, y + 33, 28, 4);
      ['#3a2a18', '#7a5a2c', '#c09648', '#8a6630', '#4a3418'].forEach((c, k) => P(c, bx - 4 + k * 2, y + 7, 2, 22));
      P('#ecc868', bx - 5, y + 16, 10, 3); P('#fff0b0', bx - 5, y + 16, 10, 1);
      P('#6a4c22', bx - 10, y + 28, 20, 6); P('#c09648', bx - 10, y + 28, 20, 2); P('#6a4c22', bx - 7, y + 26, 14, 2);
      // the bowl, rounder towards the bottom
      [[13, 0], [12, 2], [11, 3], [9, 5], [6, 7]].forEach(([half, dy]) => { P('#5a3e1c', bx - half, y + dy, half * 2, 2); P('#a87e3a', bx - half + 2, y + dy, Math.max(2, half - 2), 2); });
      P('#ecc868', bx - 13, y - 1, 26, 2); P('#fff0b0', bx - 13, y - 1, 26, 1);
      for (let k = -10; k < 10; k += 4) P('#ffb040', bx + k, y - 2, 3, 1);
    }
    relight(g, W, H, [0.2, 0.17, 0.32], [
      ...lamps(BRAZIERS.map(x => [x, BRAZIER_Y - 6]), 170, 74, 1.15),
      [240, 236, 200, 34, [0.26, 0.18, 0.46]]
    ]);
  });
}

// ---------- the crowd ----------

// Scholars of many times and places. [robe dark, mid, light, skin, hair, hat, holding]
const PEOPLE = [
  ['#5c2430', '#93404e', '#c0626a', '#e8b98c', '#3a2418', 'hood', 'book'],
  ['#1f4260', '#356c94', '#5a98c0', '#a8704a', '#1c1416', 'turban', ''],
  ['#33502a', '#567c42', '#82a864', '#f0c8a0', '#8a4a22', 'laurel', 'scroll'],
  ['#432c64', '#6c4a98', '#9672c4', '#e8b98c', '#d8d2dc', 'beard', ''],
  ['#66501f', '#a07e38', '#d0ac5c', '#c08a58', '#1c1416', 'cone', ''],
  ['#6a3a1c', '#a8602e', '#d88c4c', '#6e4630', '#1a1012', 'wrap', 'book'],
  ['#204c4a', '#38807a', '#62b0a4', '#f0c8a0', '#2a1a18', 'bun', 'scroll'],
  ['#4a4a5c', '#7a7a92', '#a8a8c0', '#8a5a3a', '#141014', 'cap', ''],
  ['#5a2250', '#8e3e80', '#bc68ac', '#e0a878', '#b0642c', 'veil', '']
];

// One scholar, sitting (frame a) or on their feet with arms up (frame b).
export function paintFans(scene) {
  return PEOPLE.map(([dark, mid, light, skin, hair, hat, holding], i) => ['a', 'b'].map(pose => canvas(scene, `arena_fan${i}${pose}`, 18, 24, ({ P }) => {
    const up = pose === 'b', y = up ? 3 : 6, INK = '#160e22';
    // body: shoulders, robe, lit from the left
    P(INK, 4, y + 7, 10, 24 - y - 7); P(INK, 3, y + 9, 12, 24 - y - 9);
    P(mid, 5, y + 8, 8, 24 - y - 8); P(mid, 4, y + 10, 10, 24 - y - 10);
    P(light, 4, y + 10, 2, 24 - y - 11); P(light, 5, y + 8, 3, 1); P(dark, 11, y + 9, 3, 24 - y - 9); P(dark, 8, y + 12, 1, 24 - y - 12);
    P('#ecc868', 7, y + 8, 4, 1); P('#ecc868', 8, y + 9, 2, 1);
    if (y + 15 < 24) P('#ecc868', 5, y + 15, 8, 1);
    // head
    P(INK, 5, y, 8, 8); P(skin, 6, y + 1, 6, 6); P('rgba(0,0,0,0.25)', 11, y + 2, 1, 5); P('rgba(255,255,255,0.25)', 6, y + 3, 1, 2);
    P(hair, 6, y + 1, 6, 1); P(INK, 7, y + 4, 1, 1); P(INK, 10, y + 4, 1, 1);
    if (up) P('#7a2430', 8, y + 6, 2, 1);
    if (hat === 'hood') { P(INK, 4, y - 1, 10, 4); P(mid, 5, y - 1, 8, 3); P(light, 5, y - 1, 4, 1); P(mid, 5, y + 1, 1, 7); P(dark, 12, y + 1, 1, 7); }
    if (hat === 'turban') { P(INK, 4, y - 2, 10, 5); P('#e8dcc0', 5, y - 2, 8, 4); P('#b8a888', 5, y, 8, 1); P('#fff8e4', 6, y - 2, 4, 1); P('#d84a4a', 8, y - 1, 2, 2); }
    if (hat === 'laurel') { P(hair, 5, y, 8, 2); P('#8ccc5a', 5, y + 1, 2, 1); P('#ecc868', 7, y + 1, 4, 1); P('#8ccc5a', 11, y + 1, 2, 1); }
    if (hat === 'beard') { P(hair, 5, y, 8, 2); P(hair, 5, y + 2, 1, 4); P(hair, 12, y + 2, 1, 4); P(hair, 6, y + 6, 6, 3); P(hair, 7, y + 9, 4, 2); if (up) P('#7a2430', 8, y + 6, 2, 1); }
    if (hat === 'cone') { P('#6a4e20', 2, y + 1, 14, 2); P('#e0c078', 3, y, 12, 2); P('#e0c078', 5, y - 1, 8, 1); P('#f8e0a0', 7, y - 2, 4, 1); P('#f8e0a0', 4, y, 4, 1); }
    if (hat === 'wrap') { P(INK, 4, y - 3, 10, 5); P('#e08a2c', 5, y - 2, 8, 4); P('#ffc058', 6, y - 3, 4, 1); P('#3a8a8a', 5, y, 8, 1); }
    if (hat === 'bun') { P(hair, 5, y - 1, 8, 3); P(hair, 7, y - 4, 4, 3); P('#ff8a9a', 6, y - 2, 6, 1); P(hair, 5, y + 2, 1, 3); P(hair, 12, y + 2, 1, 3); }
    if (hat === 'cap') { P('#2c2440', 4, y - 1, 10, 2); P('#463a64', 5, y - 2, 8, 1); P('#ecc868', 13, y, 1, 4); }
    if (hat === 'veil') { P(light, 5, y - 1, 8, 3); P(mid, 4, y + 1, 2, 9); P(dark, 12, y + 1, 2, 9); }
    // arms: up in the air (plain round hands), or in the lap with something to read
    if (up) {
      for (const [ax, c] of [[1, light], [14, dark]]) { P(INK, ax - 1, 4, 5, 10); P(c, ax, 6, 3, 7); P(skin, ax, 3, 3, 3); }
      if (holding === 'scroll') { P('#f4e8c4', 13, 0, 5, 3); P('#b89a60', 13, 2, 5, 1); }
      if (holding === 'book') { P('#a8483e', 0, 0, 5, 4); P('#f4e8c4', 1, 1, 3, 2); }
    } else if (holding) {
      P(INK, 4, 18, 10, 5);
      P(holding === 'book' ? '#a8483e' : '#b89a60', 5, 19, 8, 4); P('#f4e8c4', 5, 19, 8, 2); P('#a89468', 9, 19, 1, 2);
      P(skin, 4, 20, 2, 2); P(skin, 12, 20, 2, 2);
    } else { P(dark, 5, 19, 8, 3); P(skin, 7, 19, 4, 2); }
  })));
}

// A player's column of carved stone, rising out of the pit. The dark plaque in
// the middle is where the name and hearts are written.
export function paintPillar(scene) {
  return canvas(scene, 'arena_pillar', PILLAR_W, 110, ({ P, r, oval }) => {
    const w = PILLAR_W, mid = w / 2;
    // the shaft, rounded by its shading and cut with flutes
    for (let x = 6; x < w - 6; x++) {
      const k = (x - 6) / (w - 13), lit = Math.max(0.2, Math.sin(Math.PI * Math.min(1, k * 0.8 + 0.22))) ** 1.3;
      const flute = (x - 6) % 6 === 0 ? 0.7 : (x - 6) % 6 === 1 ? 1.14 : 1;
      const v = c => Math.min(255, Math.round(c * (0.32 + 0.68 * lit) * flute));
      P(`rgb(${v(150)},${v(138)},${v(196)})`, x, 8, 1, 102);
    }
    P('#140e24', 5, 10, 1, 100); P('#140e24', w - 6, 10, 1, 100);
    P('rgba(150,120,255,0.35)', w - 8, 20, 1, 90);         // the glow of the well on its edge
    // the plaque
    P('#7a5a28', 5, 19, w - 10, 39); P('#ecc868', 5, 19, w - 10, 1); P('#ecc868', 5, 19, 1, 39);
    P('#1a1430', 6, 21, w - 12, 35); P('#241c40', 6, 21, w - 12, 2);
    for (const [x, y] of [[5, 18], [w - 8, 18], [5, 56], [w - 8, 56]]) { P('#fff0b0', x, y, 3, 3); P('#a87e3a', x + 1, y + 1, 2, 2); }
    // a ring of carved books, then runes
    P('#2a2146', 6, 63, w - 12, 15); P('#c0b4e8', 6, 62, w - 12, 1); P('#c0b4e8', 6, 78, w - 12, 1);
    for (let x = 8; x < w - 9; x += 4) { const h = 8 + Math.floor(r() * 5), dim = Math.abs(x - mid + 6) > 20; P(dim ? '#5a4f86' : '#8d82bc', x, 78 - h, 3, h); P(dim ? '#786da6' : '#b8acdf', x, 78 - h, 1, h); P('#ecc868', x, 80 - h, 3, 1); }
    for (let x = 14; x < w - 14; x += 9) { P('#2a5a78', x, 85, 5, 8); P('#7df0ff', x + 1, 86, 1, 6); P('#7df0ff', x + 1 + (x % 2), 86 + (x % 4), 3, 1); }
    // the top: a thick capital with a worn, inlaid face
    oval('#140e24', mid, 11, mid, 9); P('#140e24', 1, 9, w - 2, 5);
    oval('#6a5f94', mid, 11, mid - 1, 8); oval('#ecc868', mid, 9.5, mid - 1, 7.5);
    oval('#d8cef6', mid, 8, mid - 1, 7); oval('#a89cd2', mid, 8.5, mid - 3, 6.3);
    oval('#ecc868', mid, 8, mid - 11, 4.4); oval('#8e82ba', mid, 8.2, mid - 13, 3.7);
    for (let i = 0; i < 14; i++) P(i % 2 ? 'rgba(0,0,0,0.2)' : 'rgba(255,255,255,0.25)', 8 + r() * (w - 18), 4 + r() * 8, 2, 1);
  });
}

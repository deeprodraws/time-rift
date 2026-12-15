import { grid, homeGate, topic, lamp, banner, O } from '../islandkit.js';

// ==========================================================================
// Drawing tools shared with units 4 and 5 (they import from this file).
// ==========================================================================

const hash = (x, y, s = 0) => {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(s + 1, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1103515245);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
// Smooth noise, for soft patches of colour.
const vnoise = (x, y, sc, s = 0) => {
  const u = x / sc, v = y / sc, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j;
  const fa = a * a * (3 - 2 * a), fb = b * b * (3 - 2 * b);
  const top = hash(i, j, s) * (1 - fa) + hash(i + 1, j, s) * fa, bot = hash(i, j + 1, s) * (1 - fa) + hash(i + 1, j + 1, s) * fa;
  return top * (1 - fb) + bot * fb;
};

// Paints the whole ground pixel by pixel. Where two materials meet, the edge
// is rounded and ragged instead of following the square tiles (bridges stay
// straight). styles: { tileChar: (x, y, near, frame) => colour }, where
// near(dx, dy) is the material that far away.
export function terrain(k, map, styles, frame) {
  const W = map[0].length * 16, H = map.length * 16;
  const tiles = map.map(row => { let last = '.'; return [...row].map(ch => (ch === 'X' ? last : (last = ch))); });
  const at = (tx, ty) => tiles[Math.max(0, Math.min(map.length - 1, ty))][Math.max(0, Math.min(map[0].length - 1, tx))];
  const soft = (tx, ty) => { const c = at(tx, ty); return c === '=' ? '~' : c; };
  const mat = new Array(W * H);
  const chs = [], ws = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (at(x >> 4, y >> 4) === '=') { mat[y * W + x] = '='; continue; }
    const sx = x + (vnoise(x, y, 7, 11) - 0.5) * 7, sy = y + (vnoise(x, y, 7, 23) - 0.5) * 7;
    const u = sx / 16 - 0.5, v = sy / 16 - 0.5, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j;
    const c0 = soft(i, j), c1 = soft(i + 1, j), c2 = soft(i, j + 1), c3 = soft(i + 1, j + 1);
    if (c0 === c1 && c0 === c2 && c0 === c3) { mat[y * W + x] = c0; continue; }
    chs.length = 0; ws.length = 0;
    const add = (c, w) => { const n = chs.indexOf(c); if (n < 0) { chs.push(c); ws.push(w); } else ws[n] += w; };
    add(c0, (1 - a) * (1 - b)); add(c1, a * (1 - b)); add(c2, (1 - a) * b); add(c3, a * b);
    let best = 0;
    for (let n = 1; n < ws.length; n++) if (ws[n] > ws[best]) best = n;
    mat[y * W + x] = chs[best];
  }
  let px = 0, py = 0;
  const near = (dx, dy) => mat[Math.max(0, Math.min(H - 1, py + dy)) * W + Math.max(0, Math.min(W - 1, px + dx))];
  for (let y = 0; y < H; y++) {
    let run = null, from = 0;
    for (let x = 0; x <= W; x++) {
      let col = null;
      if (x < W) { px = x; py = y; const m = mat[y * W + x]; col = (styles[m] || styles['.'])(x, y, near, frame); }
      if (col !== run) { if (run) k.P(run, from, y, x - from, 1); run = col; from = x; }
    }
  }
}

// Ground with soft patches in three tones, tufts and the odd flower or stone.
export function earth({ base, tuft, dots = [], dense = 0.05, seed = 0, rim }) {
  return (x, y, near) => {
    if (rim && (near(0, 3) === '~')) return near(0, 1) === '~' ? rim[1] : rim[0];
    if (rim && (near(-2, 0) === '~' || near(2, 0) === '~' || near(0, -2) === '~')) return rim[0];
    const cx = x >> 2, cy = y >> 2, r = hash(cx, cy, seed);
    if (r < dense) {   // a tuft: three blades in a 4x4 cell
      const lx = x & 3, ly = y & 3;
      if ((lx === 1 && ly > 0) || (lx === 3 && ly > 1)) return tuft[ly === 1 ? 1 : 0];
    }
    if (dots.length && r > 0.992 && (x & 3) < 2 && (y & 3) < 2) return dots[(cx + cy) % dots.length];
    const v = vnoise(x, y, 21, seed + 3) * 0.75 + hash(x >> 1, y >> 1, seed + 5) * 0.25;
    return base[v < 0.4 ? 0 : v < 0.62 ? 1 : 2];
  };
}

// Laid stone or brick: courses with their own tone, a lit top and left edge.
export function paving({ stones, joint, lit, w = 12, h = 8, seed = 0 }) {
  return (x, y, near) => {
    const row = Math.floor(y / h), xx = x + (row % 2 ? w >> 1 : 0) + Math.floor(hash(row, 0, seed) * 4), col = Math.floor(xx / w);
    const lx = xx - col * w, ly = y - row * h;
    if (near(0, 2) === '.' || near(0, 2) === ':' || near(0, 2) === 'd' || near(0, 2) === '~') return joint;
    if (lx === 0 || ly === h - 1) return joint;
    if (ly === 0 || lx === 1) return lit;
    const r = hash(col, row, seed + 1);
    if (hash(x, y, seed + 2) > 0.985) return joint;
    return stones[Math.floor(r * stones.length)];
  };
}

// The trodden path: packed earth, pebbles and a lip along both sides.
export function road({ base, lip, pebble, light }) {
  return (x, y, near) => {
    const off = c => c !== ',' && c !== '=';
    if (off(near(0, -1)) || off(near(-1, 0))) return lip[0];
    if (off(near(0, 1)) || off(near(1, 0))) return lip[1];
    if ((off(near(0, -3)) || off(near(0, 3))) && hash(x >> 2, y >> 2, 41) < 0.35) return light;
    const r = hash(x >> 2, y >> 2, 42);
    if (r < 0.07 && (x & 3) < 3 && (y & 3) < 2) return (y & 3) === 0 ? light : pebble;
    const v = vnoise(x, y, 13, 43) * 0.7 + hash(x, y >> 1, 44) * 0.3;
    return base[v < 0.42 ? 0 : v < 0.62 ? 1 : 2];
  };
}

// Water: a dark bank under the north shore, foam round the land, drifting glints.
export function water({ deep, mid, glint, foam, bank }) {
  return (x, y, near, f) => {
    const land = c => c !== '~' && c !== '=';
    if (near(0, -6) === '=') return bank;
    if (land(near(0, -5))) return land(near(0, -2)) ? bank : (hash((x + f * 2) >> 2, y, 51) < 0.55 ? foam : deep);
    if (land(near(-1, 0)) || land(near(1, 0)) || land(near(0, 1))) return foam;
    if ((land(near(-4, 0)) || land(near(4, 0)) || land(near(0, 4))) && hash((x >> 2) + f, y >> 1, 52) < 0.25) return glint;
    const row = y >> 2, cell = (x + f * 3 + row * 7) >> 3;
    if ((y & 3) === 1 && hash(cell, row, 53) < 0.16 && ((x + f * 3 + row * 7) & 7) < 5) return glint;
    return vnoise(x, y * 2, 26, 54) < 0.52 ? deep : mid;
  };
}

// Plank bridge with a rail on each side.
export function planks({ wood, gap, rail, railLit }) {
  return (x, y, near) => {
    const open = c => c === '~';
    if (open(near(0, -2))) return near(0, -1) === '~' ? railLit : rail;
    if (open(near(0, 3))) return (x % 12) < 3 ? rail : railLit;
    if (x % 6 === 0) return gap;
    return wood[Math.floor(hash(Math.floor(x / 6), 0, 61) * wood.length)];
  };
}

// --- shapes for props (all take the kit's P) -------------------------------

export function ell(P, cx, cy, rx, ry, col) {
  for (let y = -ry; y <= ry; y++) {
    const w = Math.floor(rx * Math.sqrt(Math.max(0, 1 - (y * y) / ((ry + 0.4) * (ry + 0.4)))));
    P(col, cx - w, cy + y, w * 2 + 1, 1);
  }
}
// A filled polygon, with a dark outline unless `line` is null.
export function shape(P, pts, col, line = O) {
  const fill = (c, ox, oy) => {
    const ys = pts.map(p => p[1]);
    for (let y = Math.min(...ys); y <= Math.max(...ys); y++) {
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % pts.length];
        if ((ay <= y + 0.5 && by > y + 0.5) || (by <= y + 0.5 && ay > y + 0.5)) xs.push(ax + (y + 0.5 - ay) / (by - ay) * (bx - ax));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) { const a = Math.round(xs[i]), b = Math.round(xs[i + 1]); if (b > a) P(c, a + ox, y + oy, b - a, 1); }
    }
  };
  if (line) for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) fill(line, ox, oy);
  fill(col, 0, 0);
}
// An outlined block, lit down its left side and shaded down its right.
export function box(P, x, y, w, h, face, lit, dark, side = Math.round(w * 0.28)) {
  P(O, x - 1, y - 1, w + 2, h + 2);
  P(face, x, y, w, h);
  if (side) P(dark, x + w - side, y, side, h);
  P(lit, x, y, 2, h); P(lit, x, y, w - side, 1);
}
// A clump of leaves, lit from the upper left. cols: [dark, mid, light].
export function leaves(P, cx, cy, rx, ry, cols, seed = 1) {
  ell(P, cx, cy, rx + 1, ry + 1, O);
  ell(P, cx, cy, rx, ry, cols[0]);
  ell(P, cx - 1, cy - 1, rx - 2, ry - 2, cols[1]);
  for (let i = 0; i < rx * ry * 0.7; i++) {
    const a = hash(i, seed, 1) * 6.28, d = Math.sqrt(hash(i, seed, 2)) * 0.9;
    const x = Math.round(cx + Math.cos(a) * d * rx), y = Math.round(cy + Math.sin(a) * d * ry);
    const up = (x - cx) / rx + (y - cy) / ry < -0.15;
    P(up ? cols[2] : hash(i, seed, 3) < 0.5 ? cols[0] : cols[1], x, y, 2, 1);
  }
}

// ---------- plants used on more than one island ----------

export function palm(k, lean = 3) {   // 40 x 52
  const P = k.P;
  k.shadow(14, 49, 14, 3);
  for (let i = 0; i < 32; i++) {
    const x = 19 + Math.round(lean * Math.sin(i / 32 * 1.6)), y = 49 - i;
    P(O, x - 2, y, 6, 1); P(i % 4 === 0 ? '#5e4429' : '#8a6a44', x - 1, y, 4, 1); P('#a98457', x - 1, y, 1, 1);
  }
  const tx = 19 + lean, ty = 17;
  const fronds = [[-1, 0.9, '#3f8f4a'], [1, 0.9, '#368444'], [-0.9, 0.2, '#56a850'], [1, 0.25, '#469a48'], [-0.45, -0.4, '#70c056'], [0.5, -0.4, '#56a850']];
  // every outline first, so one frond never blacks out another
  for (const edge of [true, false]) for (const [dx, droop, c] of fronds) {
    for (let i = 1; i <= 16; i++) {
      const x = tx + Math.round(dx * i), y = ty - 3 + Math.round(droop * i * i / 16 - (i < 6 ? i / 2 : 3)), h = i > 13 ? 2 : 4;
      if (edge) P(O, x - 1, y - 1, 4, h + 2);
      else { P(c, x, y, 2, h); P('#b4e070', x, y, 2, 1); if (i % 2) P(c, x, y + h, 1, 2); }
    }
  }
  ell(P, tx, ty - 1, 3, 2, '#2f7a3c'); P('#8a5a2c', tx - 3, ty + 1, 3, 3); P('#b07a3a', tx + 1, ty + 1, 3, 3);
}

// ==========================================================================
// Unit 3: Land-Based Empires. Red savanna and mud brick in the west, a lake
// and stone temples in the east, the world of 1450 to the south, and the
// cannon fort of the unit boss on the high ground to the north.
// ==========================================================================

// The Sankore mosque: rounded mud towers bristling with wooden beams. 104 x 82.
function sankore(k) {
  const P = k.P, mud = '#c98a52', lit = '#e8b074', dark = '#96603a';
  k.shadow(8, 78, 92, 4, 0.4);
  const tower = (cx, top, w, base = 78) => {
    const pts = [[cx - w / 2, base], [cx - w / 4, top + 6], [cx - 3, top], [cx + 3, top], [cx + w / 4, top + 6], [cx + w / 2, base]].map(p => p.map(Math.round));
    shape(P, pts, mud);
    shape(P, [[cx + 2, top + 2], [cx + Math.round(w / 4), top + 6], [cx + Math.round(w / 2), base], [cx + 4, base]], dark, null);
    for (let y = top + 8; y < base; y++) P(lit, Math.round(cx - w / 4 - (y - top - 6) / (base - top - 6) * w / 4), y, 2, 1);
    for (let y = top + 9, r = 0; y < base - 14; y += 9, r++) {
      const half = Math.round(w / 4 + (y - top - 6) / (base - top - 6) * w / 4);
      for (let x = -half + 3; x < half - 2; x += 8) { P('#4a3020', cx + x + (r % 2 ? 3 : 0), y, 3, 2); P('#6b4630', cx + x + (r % 2 ? 3 : 0) - 1, y - 1, 2, 1); }
      P('#4a3020', cx - half - 3, y, 4, 2); P('#4a3020', cx + half - 1, y, 4, 2);
    }
    P('#f4ead0', cx - 2, top - 3, 4, 4); P(O, cx - 1, top - 4, 2, 1);
  };
  box(P, 12, 44, 80, 34, mud, lit, dark, 16);
  for (let x = 12; x < 90; x += 9) { P(O, x, 38, 7, 7); P(mud, x + 1, 39, 5, 6); P(lit, x + 1, 39, 2, 3); }
  for (let x = 16; x < 90; x += 12) { P(dark, x, 46, 3, 32); P(lit, x - 1, 46, 1, 32); P('#4a3020', x - 1, 52, 5, 2); }
  tower(18, 22, 26); tower(86, 26, 24); tower(52, 4, 36);
  P(O, 44, 54, 17, 24); P('#3a2418', 45, 56, 15, 22); P('#2a1810', 45, 56, 4, 22); ell(P, 52, 56, 7, 4, '#3a2418');
  P('#ffd27a', 49, 70, 9, 8); P('#fff3b8', 51, 74, 5, 4); P('#6b4630', 59, 56, 1, 22);
  for (const x of [28, 72]) { P(O, x, 58, 8, 11); P('#ffcf6a', x + 1, 59, 6, 9); P('#96603a', x + 3, 59, 1, 9); }
  k.L(52, 70, 40, [255, 190, 110], 0.8);
}

// Great Zimbabwe: a curving wall of fitted granite with its conical tower. 108 x 58.
function zimbabwe(k) {
  const P = k.P;
  k.shadow(4, 53, 102, 4, 0.4);
  const stones = (x0, x1, topOf, base) => {
    for (let x = x0; x < x1; x++) { const t = topOf(x); P(O, x, t - 1, 1, base - t + 2); }
    for (let y = 0; y < 60; y += 3) for (let x = x0 + ((y / 3) % 2 ? 2 : 0); x < x1; x += 5) {
      const t = topOf(x); if (y < t || y >= base) continue;
      const r = hash(x, y, 7), lit = (x - x0) / (x1 - x0);
      P(lit > 0.72 ? (r < 0.5 ? '#6e665c' : '#7a7266') : r < 0.33 ? '#9a9284' : r < 0.66 ? '#aaa294' : '#8c8476', x, y, Math.min(4, x1 - x), 2);
      if (r > 0.7 && lit < 0.7) P('#ccc4b4', x, y, 3, 1);
    }
  };
  // the far wall, then the cone, then the low near wall with its gap
  const arc = x => 20 + Math.round(((x - 54) / 52) ** 2 * 14);
  stones(3, 105, arc, 46);
  for (let x = 4; x < 104; x += 6) { P('#4a453e', x, arc(x) + 3, 3, 2); P('#d8d0c0', x + 2, arc(x) + 3, 2, 1); }
  const cone = x => 2 + Math.max(0, Math.abs(x - 74) - 5) * 4;
  stones(62, 87, cone, 50);
  P(O, 69, 0, 11, 3); P('#ccc4b4', 70, 1, 9, 1);
  stones(3, 40, x => 40 + (x > 34 ? (x - 34) : 0), 56);
  stones(56, 105, x => 40 + (x < 62 ? (62 - x) : 0), 56);
  for (const x of [6, 20, 34, 90]) { P('#3f7a35', x, 54, 7, 2); P('#6fae4a', x + 1, 53, 3, 1); }
}

function baobab(k) {   // 56 x 58
  const P = k.P;
  k.shadow(16, 54, 28, 4, 0.35);
  shape(P, [[20, 54], [23, 40], [22, 24], [34, 24], [33, 40], [38, 54]], '#8a6452');
  P('#a8806a', 23, 26, 3, 27); P('#6a4a3c', 31, 26, 3, 28); P('#6a4a3c', 27, 34, 1, 18);
  const limb = (x0, y0_, x1, y1) => { for (let i = 0; i <= 14; i++) { const x = Math.round(x0 + (x1 - x0) * i / 14), y = Math.round(y0_ + (y1 - y0_) * i / 14); P(O, x - 2, y - 1, 6, 4); P('#8a6452', x - 1, y, 4, 2); } };
  limb(24, 24, 10, 14); limb(30, 24, 44, 12); limb(27, 24, 26, 8);
  leaves(P, 10, 13, 9, 6, ['#4a6a2a', '#6a8a34', '#9aaa48'], 2); leaves(P, 45, 11, 9, 6, ['#4a6a2a', '#6a8a34', '#9aaa48'], 3); leaves(P, 27, 8, 11, 6, ['#4a6a2a', '#6a8a34', '#9aaa48'], 4);
}
function acacia(k) {   // 46 x 40
  const P = k.P;
  k.shadow(12, 36, 22, 3);
  for (let i = 0; i < 24; i++) { P(O, 20 + Math.round(i * 0.1), 36 - i, 5, 1); P('#6a4630', 21 + Math.round(i * 0.1), 36 - i, 3, 1); }
  P('#6a4630', 16, 18, 8, 2); P('#6a4630', 13, 15, 4, 3); P('#6a4630', 24, 17, 8, 2); P('#6a4630', 30, 14, 4, 3);
  leaves(P, 13, 12, 11, 5, ['#46662a', '#668634', '#98a846'], 5); leaves(P, 33, 11, 11, 5, ['#46662a', '#668634', '#98a846'], 6); leaves(P, 23, 7, 14, 5, ['#46662a', '#668634', '#98a846'], 7);
}
function hut(k) {   // 34 x 34
  const P = k.P;
  k.shadow(5, 30, 28, 3, 0.35);
  box(P, 7, 17, 21, 14, '#c07e4c', '#e0a870', '#8a5432', 6);
  P(O, 13, 20, 8, 11); P('#3a2418', 14, 21, 6, 10); P('#f4ead0', 8, 25, 4, 1); P('#f4ead0', 22, 25, 4, 1);
  shape(P, [[2, 19], [17, 2], [32, 19]], '#c9a04a');
  shape(P, [[17, 3], [31, 19], [20, 19]], '#96722e', null);
  for (let x = 5; x < 30; x += 3) { P('#e8c66a', Math.round(17 - (17 - x) * 0.5), 10 + (x % 2), 1, 6); P('#96722e', x, 18, 1, 3); }
  P(O, 15, 0, 5, 3); P('#8a5a2c', 16, 1, 3, 2);
}
function drums(k) {   // 24 x 16
  const P = k.P;
  k.shadow(2, 13, 20, 2);
  for (const [x, y, h] of [[2, 4, 10], [12, 2, 12]]) {
    box(P, x, y + 2, 8, h - 3, '#8a4a2a', '#b06a3a', '#5e2f1a', 2);
    ell(P, x + 4, y + 2, 4, 2, '#f4e0b8'); P('#c9a878', x + 2, y + 3, 5, 1);
    for (let i = 1; i < 7; i += 2) P('#e8c66a', x + i, y + 5 + (i % 4 === 1 ? 0 : 2), 1, 3);
  }
}
// The Aztec Great Temple: stepped stone with two shrines. 104 x 86.
function temple(k) {
  const P = k.P;
  k.shadow(6, 82, 96, 4, 0.45);
  [[4, 66, 96, 17], [13, 51, 78, 15], [22, 37, 60, 14], [30, 25, 44, 12]].forEach(([x, y, w, h]) => {
    box(P, x, y, w, h, '#b4ac98', '#dcd4bc', '#807868', Math.round(w * 0.24));
    P('#8a2f26', x + 1, y + 3, w - 2, 2);
    for (let i = x + 4; i < x + w - 3; i += 9) { P('#2f8a7a', i, y + 7, 4, 3); P('#e8c66a', i + 1, y + 8, 2, 1); }
    for (let i = x + 2; i < x + w - 2; i += 13) P('#8a8272', i, y + h - 4, 6, 1);
  });
  // the double stair
  for (let y = 25; y < 83; y++) {
    const half = 10 + Math.round((y - 25) / 58 * 6);
    P(O, 52 - half - 2, y, half * 2 + 4, 1); P('#e4dcc4', 52 - half - 1, y, 3, 1); P('#e4dcc4', 52 + half - 2, y, 3, 1); P('#c8c0a8', 51, y, 2, 1);
    P((y % 3 === 0) ? '#6e6656' : '#c4bca4', 52 - half + 2, y, half - 3, 1); P((y % 3 === 0) ? '#645c4e' : '#aca490', 53, y, half - 3, 1);
  }
  const shrine = (x, roof, comb) => {
    box(P, x, 13, 17, 12, '#e4dcc4', '#f8f2dc', '#a89e86', 5);
    P(O, x + 5, 16, 7, 9); P('#2a1810', x + 6, 17, 5, 8); P('#ffb14a', x + 7, 21, 3, 4);
    box(P, x - 1, 7, 19, 5, roof, comb, '#5a2a26', 5);
    for (let i = x + 1; i < x + 16; i += 5) { P(O, i - 1, 1, 5, 6); P(comb, i, 2, 3, 4); P('#f4ead0', i + 1, 3, 1, 2); }
  };
  shrine(33, '#c8402c', '#e8603c'); shrine(55, '#2a6a9a', '#48a0c8');
  for (const x of [6, 92]) { P(O, x, 58, 8, 9); P('#8a8272', x + 1, 61, 6, 5); P('#e8552e', x + 1, 57, 6, 5); P('#ffd27a', x + 3, 55, 2, 6); k.L(x + 4, 58, 32, [255, 150, 70], 1); }
}
// Inca stonework: tight polygon blocks and a trapezoid doorway, maize above. 74 x 42.
function incaWall(k) {
  const P = k.P;
  k.shadow(4, 39, 68, 3, 0.4);
  for (let x = 6; x < 68; x += 6) { P('#3f7a2a', x, 2, 2, 10); P('#7aa838', x - 2, 5, 3, 1); P('#7aa838', x + 2, 3, 3, 1); P('#f4d03f', x, 4, 2, 4); }
  box(P, 3, 11, 68, 29, '#a8a090', '#d4ccb8', '#7e7668', 14);
  let row = 0;
  for (let y = 12; y < 38; y += 8, row++) {
    P('#5a5244', 3, y + 7, 68, 1);
    for (let x = 6 + (row % 2) * 6; x < 68; x += 10 + Math.floor(hash(x, y, 4) * 5)) { P('#5a5244', x, y, 1, 8); P('#dcd4c0', x + 1, y + 1, 6, 1); if (hash(x, y, 5) < 0.4) P('#948c7c', x + 2, y + 3, 6, 3); }
  }
  shape(P, [[30, 40], [33, 20], [44, 20], [47, 40]], '#2a1c18');
  box(P, 30, 17, 18, 3, '#c4bcaa', '#e8e0cc', '#8e8678', 4);
  P('#e8b84a', 36, 14, 5, 3); P('#fff3b8', 37, 14, 2, 1);
}
function llama(k, coat = '#e8dcc0') {   // 26 x 26
  const P = k.P;
  k.shadow(4, 23, 18, 2);
  for (const x of [6, 9, 15, 18]) { P(O, x - 1, 17, 4, 8); P('#a8987a', x, 17, 2, 7); }
  box(P, 5, 12, 16, 7, coat, '#fff6e0', '#b8a888', 5);
  box(P, 17, 4, 4, 11, coat, '#fff6e0', '#b8a888', 1);
  box(P, 17, 3, 7, 4, coat, '#fff6e0', '#b8a888', 2);
  P(O, 17, 0, 2, 3); P(O, 21, 0, 2, 3); P(O, 21, 4, 1, 1);
  P(O, 8, 10, 9, 6); P('#c8262c', 9, 11, 7, 4); P('#f4d03f', 9, 13, 7, 1); P('#2a6a9a', 11, 11, 1, 4);
}
// Quipu: knotted cords on a wooden frame. 26 x 28
function quipu(k) {
  const P = k.P;
  k.shadow(2, 25, 22, 2);
  box(P, 2, 4, 2, 22, '#8a5a36', '#b07a48', '#6a4426', 0); box(P, 22, 4, 2, 22, '#8a5a36', '#b07a48', '#6a4426', 0);
  box(P, 1, 3, 24, 2, '#a8743f', '#d09a5a', '#6a4426', 0);
  ['#e8455a', '#f4ead0', '#c9a04a', '#4aa0c8', '#f4ead0', '#c8602c'].forEach((c, i) => {
    const x = 5 + i * 3, len = 12 + (i * 5) % 8;
    P(c, x, 5, 1, len); P(O, x + 1, 6, 1, len - 1);
    for (let y = 8 + i % 3; y < 3 + len; y += 4) P(c, x - 1, y, 3, 2);
  });
}
function jungle(k) {   // 40 x 48
  const P = k.P;
  k.shadow(12, 44, 20, 3);
  box(P, 17, 24, 6, 21, '#6a4a34', '#8a6444', '#4a3022', 2);
  const c = ['#1f5a34', '#2f7a42', '#5aa850'];
  leaves(P, 11, 24, 9, 8, c, 8); leaves(P, 29, 23, 9, 8, c, 9); leaves(P, 20, 13, 14, 11, c, 10);
  P('#f08fb0', 12, 20, 2, 2); P('#f4d03f', 27, 14, 2, 2); P('#e8455a', 22, 25, 2, 2);
}
// Brunelleschi's dome on the cathedral of Florence. 80 x 90.
function duomo(k) {
  const P = k.P;
  k.shadow(6, 86, 72, 4, 0.45);
  box(P, 8, 58, 64, 29, '#e8dfca', '#fbf6e4', '#b4a890', 16);
  for (let x = 12; x < 70; x += 8) { P('#4a7a5a', x, 61, 4, 1); P('#4a7a5a', x, 84, 4, 1); P('#c86a6a', x, 63, 4, 1); }
  for (const x of [15, 57]) { P(O, x, 67, 9, 14); P('#ffcf6a', x + 1, 69, 7, 11); P('#8a5a36', x + 4, 69, 1, 11); P(O, x + 1, 68, 2, 1); P(O, x + 6, 68, 2, 1); }
  P(O, 33, 66, 15, 21); P('#4a3226', 34, 69, 13, 18); P('#6b4630', 40, 69, 1, 18); ell(P, 40, 69, 6, 3, '#4a3226');
  box(P, 15, 46, 50, 11, '#efe7d2', '#fffaea', '#b4a890', 13);
  for (let x = 20; x < 62; x += 10) { ell(P, x + 2, 51, 3, 3, O); ell(P, x + 2, 51, 2, 2, '#8fc8e8'); }
  // the ribbed brick dome
  for (let y = 0; y <= 32; y++) {
    const w = Math.round(25 * Math.sqrt(1 - ((y / 36) ** 2)));
    P(O, 40 - w - 1, 45 - y, w * 2 + 3, 1); P('#c4532e', 40 - w, 45 - y, w, 1); P('#9a3a22', 40, 45 - y, w + 1, 1);
    for (const f of [-0.66, 0, 0.62]) P('#f4ead0', 40 + Math.round(w * f), 45 - y, 2, 1);
    P('#e27648', 40 - w + 1, 45 - y, 2, 1);
  }
  box(P, 35, 7, 11, 7, '#efe7d2', '#fffaea', '#b4a890', 4);
  P(O, 38, 9, 2, 4); P(O, 42, 9, 2, 4);
  shape(P, [[34, 7], [40, 2], [46, 7]], '#e8dfca');
  P('#e8b84a', 39, 0, 3, 3);
  k.L(40, 76, 36, [255, 200, 120], 0.7);
}
// A Ming treasure ship: high stern, ribbed red sails. 92 x 68.
function treasureShip(k) {
  // drawn 18 lower than the sprite, whose sails are short enough to fit
  const P = (col, x, y, w, h) => k.P(col, x, y - 18, w, h);
  k.shadow(8, 60, 78, 4, 0.3);
  const sail = (x, y, w, h) => {
    P(O, x + Math.round(w / 2) - 1, y - 6, 3, h + 16); P('#8a5a36', x + Math.round(w / 2), y - 5, 1, h + 14);
    shape(P, [[x, y + 4], [x + 3, y], [x + w - 2, y - 2], [x + w, y + h], [x + 2, y + h + 2]], '#c8402c');
    for (let j = y + 4; j < y + h; j += 6) { P('#7a241a', x + 1, j, w - 2, 1); P('#e8603c', x + 2, j - 2, Math.round(w / 2) - 2, 2); }
    P('#e8c66a', x + Math.round(w / 2) - 1, y - 8, 3, 3);
  };
  sail(6, 34, 20, 20); sail(31, 26, 27, 28); sail(63, 32, 19, 22);
  shape(P, [[2, 56], [14, 62], [66, 62], [68, 50], [90, 46], [86, 66], [72, 78], [18, 78], [6, 68]], '#8a4a2a');
  shape(P, [[8, 66], [86, 66], [72, 78], [18, 78]], '#5e2f1a', null);
  P('#e8b84a', 14, 63, 54, 2); P('#c8262c', 8, 68, 76, 2);
  for (let x = 20; x < 70; x += 9) { P(O, x, 71, 4, 3); P('#ffcf6a', x + 1, 72, 2, 1); }
  box(P, 70, 52, 15, 9, '#c8402c', '#e8603c', '#7a241a', 4);
  for (let x = 72; x < 84; x += 4) P('#ffd27a', x, 55, 2, 4);
  ell(P, 12, 68, 3, 2, '#f4ead0'); P(O, 13, 67, 1, 2);
  for (let x = 6; x < 88; x += 7) P('#cfe8ff', x, 79 + (x % 3), 5, 1);
  k.L(77, 38, 24, [255, 190, 110], 0.8);
}
// A Polynesian outrigger canoe. 56 x 34.
function canoe(k) {
  const P = k.P;
  k.shadow(6, 30, 46, 3, 0.25);
  P(O, 27, 1, 3, 24); P('#8a5a36', 28, 2, 1, 22);
  shape(P, [[30, 3], [48, 5], [30, 22]], '#e8d8a8');
  for (let j = 7; j < 20; j += 4) P('#b89a62', 30, j, Math.max(2, 15 - j + 4), 1);
  shape(P, [[2, 17], [10, 22], [44, 22], [54, 15], [48, 29], [10, 29]], '#7a4a2a');
  P('#a8703a', 10, 23, 36, 2); for (let x = 14; x < 42; x += 6) P('#f4ead0', x, 26, 3, 1);
  P(O, 8, 30, 40, 3); P('#a8743f', 9, 31, 38, 1); P('#6b4630', 14, 27, 2, 4); P('#6b4630', 38, 27, 2, 4);
}
// A carved Maori post. 18 x 40.
function carving(k) {
  const P = k.P;
  k.shadow(3, 37, 14, 2);
  box(P, 4, 4, 10, 34, '#9a3a2a', '#c4563c', '#6a241a', 3);
  for (const y of [6, 20]) {
    P(O, 3, y, 12, 1); P('#f4ead0', 5, y + 3, 3, 3); P('#f4ead0', 10, y + 3, 3, 3); P('#2fa6a0', 6, y + 4, 1, 1); P('#2fa6a0', 11, y + 4, 1, 1);
    P(O, 5, y + 8, 8, 3); P('#f4ead0', 6, y + 8, 2, 1); P('#f4ead0', 10, y + 8, 2, 1);
  }
  for (let x = 5; x < 13; x += 3) P('#e8b084', x, 34, 2, 2);
  shape(P, [[4, 4], [9, 0], [14, 4]], '#6a241a');
}
// The fort on the high ground: walls, two towers, the open gate. 168 x 64.
function citadel(k) {
  const P = k.P;
  k.shadow(6, 60, 160, 4, 0.45);
  const wall = (x, y, w, h) => {
    box(P, x, y, w, h, '#b0a288', '#d8cab0', '#817560', Math.round(w * 0.2));
    for (let j = y + 5; j < y + h; j += 6) { P('#72664f', x, j, w, 1); for (let i = x + (j % 12 ? 4 : 9); i < x + w - 2; i += 11) P('#72664f', i, j - 5, 1, 5); }
    for (let i = x; i + 6 <= x + w; i += 10) { P(O, i - 1, y - 7, 8, 7); P('#b0a288', i, y - 6, 6, 6); P('#e0d4ba', i, y - 6, 6, 1); }
  };
  wall(30, 28, 108, 33);
  wall(5, 18, 28, 43); wall(135, 18, 28, 43);
  for (const x of [15, 145]) { P(O, x, 27, 8, 12); P('#ffcf6a', x + 1, 29, 6, 9); P(O, x + 3, 29, 2, 9); k.L(x + 4, 33, 24, [255, 200, 110], 0.8); }
  for (const x of [46, 62, 100, 116]) { P(O, x - 1, 40, 8, 8); P('#2a2026', x, 41, 6, 6); P('#6a6a76', x + 1, 43, 4, 2); }
  box(P, 70, 18, 28, 43, '#c4b698', '#ecdfc0', '#938670', 7);
  shape(P, [[68, 18], [84, 6], [100, 18]], '#a8322a');
  P('#e8b84a', 82, 3, 4, 5);
  P(O, 76, 36, 16, 25); ell(P, 84, 37, 7, 6, O); P('#2a1c18', 78, 38, 12, 23); P('#ffd27a', 80, 52, 8, 9);
  for (const [x, c] of [[10, '#c8262c'], [156, '#c8262c'], [37, '#e8b84a'], [128, '#e8b84a']]) { P(O, x, x < 30 || x > 140 ? 0 : 12, 2, 18); shape(P, [[x + 2, x < 30 || x > 140 ? 1 : 13], [x + 12, x < 30 || x > 140 ? 4 : 16], [x + 2, x < 30 || x > 140 ? 9 : 21]], c); }
}
function cannon(k) {   // 28 x 18
  const P = k.P;
  k.shadow(3, 15, 22, 2);
  shape(P, [[3, 4], [22, 7], [22, 11], [3, 10]], '#4a4652');
  P('#8a8698', 4, 5, 16, 1); P('#2a2830', 3, 4, 2, 7);
  ell(P, 17, 12, 4, 4, O); ell(P, 17, 12, 3, 3, '#8a5a36'); P('#e8b84a', 16, 11, 2, 2);
  P(O, 20, 12, 8, 3); P('#6b4630', 20, 13, 7, 1);
}
function brazier(k) {   // 14 x 24
  const P = k.P;
  k.shadow(2, 21, 11, 2);
  P(O, 5, 12, 4, 11); P('#4a4652', 6, 13, 2, 9);
  shape(P, [[2, 10], [12, 10], [10, 15], [4, 15]], '#8a6a3a'); P('#e8c66a', 3, 10, 9, 1);
  P('#e8552e', 3, 6, 8, 4); P('#ffb14a', 5, 3, 4, 7); P('#fff3b8', 6, 6, 2, 3);
  k.L(7, 7, 44, [255, 160, 80], 1);
}
function signpost(k) {
  const P = k.P;
  k.shadow(3, 17, 10, 2);
  box(P, 6, 8, 2, 11, '#6b4630', '#8a5a36', '#4a3226', 0);
  box(P, 2, 2, 11, 7, '#c9a878', '#e8cc9a', '#96784e', 3);
  P('#5a3a22', 4, 4, 7, 1); P('#5a3a22', 4, 6, 5, 1);
}

export default function unit3() {
  const g = grid(34, 30), put = g.put;
  // the lands: red earth round Mali and Zimbabwe, green round the lake
  g.area(2, 8, 10, 12, ':'); g.area(5, 5, 7, 4, ':');
  g.area(22, 5, 12, 13, 'd'); g.area(20, 8, 2, 6, 'd');
  g.area(13, 3, 8, 6, 'm'); g.area(15, 9, 4, 1, 'm');                 // the fort's court
  g.area(24, 17, 10, 6, 's');                                         // Florence's square
  g.area(30, 11, 4, 6, '~'); g.area(29, 12, 1, 4, '~'); g.area(31, 10, 3, 1, '~');   // the lake
  g.area(28, 22, 6, 5, '~'); g.area(26, 23, 2, 3, '~');               // the sea
  g.path([[232, 366], [186, 334], [130, 308], [116, 262]]);
  g.path([[116, 258], [168, 250], [222, 238], [272, 224]]);
  g.path([[272, 224], [272, 182], [272, 146]]);
  g.path([[272, 224], [336, 240], [388, 236], [420, 236]]);
  g.path([[336, 240], [350, 290], [378, 342]]);
  g.path([[232, 366], [300, 352], [378, 344]]);
  const map = g.done();

  const styles = {
    '.': earth({ base: ['#a89448', '#b29e4e', '#bda856'], tuft: ['#7a6e2c', '#d8c46a'], dots: ['#e8802e', '#f4ead0'], dense: 0.09, seed: 3 }),
    ':': earth({ base: ['#b4643c', '#bc6e42', '#c6784a'], tuft: ['#8a4426', '#d8905a'], dots: ['#e8c66a', '#8a4426'], dense: 0.035, seed: 9, rim: ['#d8a86a', '#8a5432'] }),
    'd': earth({ base: ['#3f7a40', '#468446', '#508e4a'], tuft: ['#285a30', '#7ab858'], dots: ['#f08fb0', '#f4d03f', '#ffffff'], dense: 0.12, seed: 17, rim: ['#a8a090', '#6a6254'] }),
    'm': paving({ stones: ['#b4a68c', '#bcae94', '#aa9c82'], joint: '#7a6e58', lit: '#d4c8ac', w: 14, h: 9, seed: 2 }),
    's': paving({ stones: ['#c4704a', '#b8623e', '#d07c52'], joint: '#8a4a30', lit: '#e09a70', w: 9, h: 5, seed: 6 }),
    ',': road({ base: ['#d4ac70', '#dcb67a', '#e4c084'], lip: ['#8a5e38', '#a87848'], pebble: '#96704a', light: '#f4dca8' }),
    '~': water({ deep: '#1f6a86', mid: '#26788e', glint: '#62b4bc', foam: '#c8ecde', bank: '#143f56' }),
    '=': planks({ wood: ['#b07a48', '#a06c3e', '#ba8450'], gap: '#6a4426', rail: '#5a3822', railLit: '#c8955a' })
  };
  let frame = 0;

  // chinampas: little garden plots floating in the lake
  const chinampa = (k, x, y, w, h) => {
    const P = k.P;
    P('rgba(8,30,50,0.45)', x + 2, y + h, w, 3);
    P(O, x - 1, y - 1, w + 2, h + 2); P('#6a4a2c', x, y, w, h); P('#8a6a40', x, y, w, 1);
    for (let i = x + 2; i < x + w - 2; i += 4) for (let j = y + 2; j < y + h - 2; j += 4) { P('#3f8f3a', i, j, 3, 3); P('#8ccc5a', i, j, 2, 1); if ((i + j) % 3 === 0) P('#f4d03f', i + 1, j + 1, 1, 1); }
    for (const [a, b] of [[x - 1, y - 2], [x + w - 1, y - 2], [x - 1, y + h - 2], [x + w - 1, y + h - 2]]) { P(O, a, b, 3, 4); P('#a8743f', a + 1, b + 1, 1, 2); }
  };
  // a compass rose set into the stones by the harbor
  const compass = (k, cx, cy) => {
    const P = k.P;
    ell(P, cx, cy, 17, 12, '#6a4a30'); ell(P, cx, cy, 15, 10, '#e8d8ae'); ell(P, cx, cy, 11, 7, '#d4c092');
    shape(P, [[cx, cy - 11], [cx + 3, cy], [cx - 3, cy]], '#c8262c', null); shape(P, [[cx, cy + 11], [cx + 3, cy], [cx - 3, cy]], '#f4ead0', null);
    shape(P, [[cx - 15, cy], [cx, cy - 2], [cx, cy + 2]], '#2a4f7a', null); shape(P, [[cx + 15, cy], [cx, cy - 2], [cx, cy + 2]], '#2a4f7a', null);
    P('#e8b84a', cx - 1, cy - 1, 3, 3);
  };

  return {
    name: 'Land-Based Empires', unit: 3, tex: 'u3', map,
    shelves: [{ cx: 272, cy: 214, rx: 252, ry: 170 }, { cx: 278, cy: 132, rx: 132, ry: 108 }, { cx: 424, cy: 300, rx: 116, ry: 104 }, { cx: 138, cy: 270, rx: 112, ry: 108 }],
    light: { ambient: [0.84, 0.66, 0.58] },
    weather: 'leaves',
    smoke: [[62, 278], [198, 108], [346, 108]],
    ground(k) {
      terrain(k, map, styles, frame++ & 1);
      chinampa(k, 488, 196, 20, 14); chinampa(k, 490, 228, 24, 15); chinampa(k, 478, 254, 18, 10);
      compass(k, 332, 312);
      // the worn ring before the fort gate
      k.mosaic(272, 162, 9, ['#c8402c', '#e8c66a', '#2f8a7a', '#f4ead0']);
    },
    portals: {
      home: homeGate(232, 344),
      c7: topic(116, 240, '#d8902c', 'ch7-african-civilizations'),
      c8: topic(420, 220, '#2fa66a', 'ch8-americas'),
      c9: topic(380, 324, '#3f86d0', 'ch9-world-in-1450'),
      boss: topic(272, 130, '#c8382c', 'unit3-land-based-empires')
    },
    props: [
      ['citadel', 170, 66, 272, 100, citadel, [190, 72, 164, 26]],
      ['mosque', 106, 84, 82, 196, sankore, [40, 164, 86, 30]],
      ['zimbabwe', 110, 60, 164, 132, zimbabwe, [112, 108, 104, 22]],
      ['baobab', 56, 60, 44, 252, baobab, [32, 240, 24, 10]],
      ['acacia1', 48, 42, 182, 196, acacia, [176, 188, 12, 7]],
      ['acacia2', 48, 42, 168, 302, acacia, [162, 294, 12, 7]],
      ['hut1', 36, 36, 62, 310, hut, [48, 294, 28, 14]],
      ['hut2', 36, 36, 96, 344, hut, [82, 328, 28, 14]],
      ['drums', 24, 17, 146, 224, drums, [136, 214, 20, 8]],
      ['pot1', 10, 14, 84, 300, k => k.pot(1, 5), [80, 295, 8, 5]],
      ['temple', 106, 88, 420, 176, temple, [372, 140, 96, 34]],
      ['inca', 76, 44, 336, 188, incaWall, [302, 162, 68, 25]],
      ['llama1', 28, 27, 372, 214, llama, [364, 206, 16, 7]],
      ['llama2', 28, 27, 462, 216, k => llama(k, '#c89a6a'), [454, 208, 16, 7]],
      ['quipu', 27, 29, 396, 192, quipu, [385, 185, 22, 6]],
      ['jungle1', 42, 50, 490, 178, jungle, [483, 168, 14, 8]],
      ['jungle2', 42, 50, 356, 126, jungle, [349, 116, 14, 8]],
      ['jungle3', 42, 50, 462, 134, jungle, [455, 124, 14, 8]],
      ['palm1', 42, 54, 514, 296, palm, [510, 288, 9, 7]],
      ['duomo', 82, 92, 470, 300, duomo, [438, 270, 64, 28]],
      ['ship', 94, 68, 462, 374, treasureShip, [424, 356, 76, 18]],
      ['canoe', 58, 36, 326, 378, canoe, [302, 362, 48, 14]],
      ['carving', 20, 42, 286, 318, carving, [280, 310, 12, 7]],
      ['crates', 12, 12, 404, 342, k => k.crate(1, 1), [399, 335, 10, 7]],
      ['barrel', 10, 14, 398, 360, k => k.barrel(1, 1), [394, 353, 8, 7]],
      ['cannon1', 30, 20, 212, 130, cannon, [200, 120, 24, 9]],
      ['cannon2', 30, 20, 334, 130, k => cannon(k), [322, 120, 24, 9]],
      ['brazier1', 14, 25, 240, 130, brazier, [235, 124, 10, 6]],
      ['brazier2', 14, 25, 306, 130, brazier, [301, 124, 10, 6]],
      banner('banner1', 236, 196, '#c8262c', '#e8b84a'), banner('banner2', 312, 196, '#2f7a5a', '#e8b84a'),
      lamp('lamp1', 180, 346), lamp('lamp2', 286, 346), lamp('lamp3', 150, 270), lamp('lamp4', 410, 318),
      ['sign', 16, 20, 290, 366, signpost, [286, 360, 8, 6]],
      ['warsign', 16, 20, 232, 176, signpost, [228, 170, 8, 6]]
    ],
    signs: [
      { x: 290, y: 366, name: 'Signpost', lines: ['UNIT 3: LAND-BASED EMPIRES', 'Follow the road to Africa, the Americas and the world in 1450. Chapters 7, 8 and 9.', 'The fort to the north holds the unit boss. The purple gate goes back to Rift Island.'] },
      { x: 232, y: 176, name: 'War notice', lines: ['THE GUNPOWDER FORT', 'Gunpowder empires were large states that used firearms and cannons to conquer and grow.', 'Face the unit boss through the red gate when you are ready.'] },
      { x: 150, y: 144, name: 'Great Zimbabwe', lines: ['Its stone walls rose up to 30 feet high and were built without mortar.', 'It was the center of a powerful African kingdom.'], plaque: true },
      { x: 70, y: 208, name: 'Sankore Mosque', lines: ['Mansa Musa of Mali began this great mosque at Timbuktu in 1324.', 'It later became the center of a university.'], plaque: true },
      { x: 458, y: 188, name: 'Aztec Great Temple', lines: ['The great temple of Tenochtitlan honored two gods, Huitzilopochtli and Tlaloc.', 'Human sacrifice expanded in these warlike times.'], plaque: true },
      { x: 312, y: 206, name: 'Inca Stonework', lines: ['Inca builders cut huge stones so exactly that they fit together without mortar.'], plaque: true },
      { x: 412, y: 368, name: 'Ming Treasure Ship', lines: ['Zheng He led great Chinese fleets from 1405 to 1433. Some ships were over 400 feet long.', 'Then the Ming stopped the voyages.'], plaque: true },
      { x: 286, y: 330, name: 'Maori Carved Post', lines: ['The Maori were Polynesians who settled New Zealand.', 'They developed the most elaborate art in all of Polynesia.'], plaque: true }
    ],
    lights: [{ x: 272, y: 96, r: 54, col: [255, 180, 100], a: 0.8 }, { x: 420, y: 150, r: 50, col: [255, 170, 90], a: 0.5 }],
    glows: [[272, 150, 0xffa060, 0.9, 0.2], [500, 232, 0x7fe0e6, 1, 0.18]],
    people: [
      { name: 'Stone mason', sprite: 'mu_mason', x: 190, y: 152, talks: [
        ['Great Zimbabwe was the stone capital of a Shona kingdom.', 'Its walls stand with no mortar at all.'],
        ['The king who ruled from these walls was called the Mwene Mutapa.'],
        ['Look west. Mansa Musa of Mali made a pilgrimage to Mecca in 1324.', 'It made his kingdom famous.']
      ] },
      { name: 'Market woman', sprite: 'marketwoman', x: 340, y: 210, talks: [
        ['Tlatelolco had the great Aztec market. It was open every day.', 'Pochteca were the merchants who carried luxury goods very far.'],
        ['Chinampas are floating gardens built up with mud and earth on the lake.'],
        ['The Incas kept records with quipu. Those are knotted strings.']
      ] },
      { name: 'Old sailor', sprite: 'fisher', x: 376, y: 372, talks: [
        ['Zheng He led the Ming treasure fleets from 1405 to 1433.', 'They sailed the Indian Ocean for trade and tribute.'],
        ['A compass is a magnetized needle. It shows direction at sea.'],
        ['Polynesians spread across the Pacific from Tahiti, Samoa and Fiji.']
      ] },
      { name: 'Painter', sprite: 'painter', x: 380, y: 272, wander: 1, talks: [
        ['Renaissance means rebirth. Greek and Roman styles came back, starting in Florence.'],
        ['Brunelleschi built that dome. I still do not know how he got it up there.'],
        ['The Black Death killed a third of Europeans from 1348 to 1375.']
      ] }
    ]
  };
}

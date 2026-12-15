// Chapter 27's own ground, walls, moving things and light.
//
// The shared tile art never shows: each area's whole ground is painted here
// into one texture and laid over the baked map. Walls are rectangles from the
// data (c27.walls), each a picture with a top and a front face, depth sorted
// so people walk behind them. Shadows fall to the lower right. Palette in
// art.js: terracotta, marigold, jungle green, cobalt, magenta and a warm sun.
import { tex, sh, hash } from './art.js';
import { TILE } from '../../core/tiles.js';
import { W, H } from '../../config.js';

const T = TILE;

// Each area's ground: map char -> [colour, pattern].
const GROUND = {
  // Mexico City: red volcanic stone, a pale central walk, flower beds, tiled market
  plaza: { '.': ['#a8604a', 'paving'], ',': ['#e0cfa8', 'slab'], ':': ['#4e9a4a', 'bed'], _: ['#c4572e', 'tile'], '=': ['#c8b49a', 'flag'], s: ['#d8c8aa', 'stair'] },
  // the Guatemalan coast: red earth, a dirt road, coffee rows, a drying patio, the Pacific
  coast: { '.': ['#a0583a', 'earth'], ',': ['#c08a5a', 'rut'], ':': ['#3e7a3e', 'coffee'], _: ['#d8c49a', 'patio'], '~': ['#2a6a9a', 'water'], v: ['#8a5a36', 'plank'], s: ['#c8b08a', 'stair'] },
  // the Sierra Maestra and a Cuban village: deep grass, red dirt, cane, a school yard
  cuba: { g: ['#2f7a44', 'jungle'], '.': ['#b0703e', 'earth'], ',': ['#c89a62', 'rut'], ':': ['#7aa04a', 'cane'], _: ['#d4b07a', 'yard'] },
  // Santiago, 1973: grey stone, the wide avenue, a paved square
  santiago: { '.': ['#8a8790', 'cobble'], ',': ['#4e4c56', 'asphalt'], ':': ['#a4a0a0', 'flag'], _: ['#9a948c', 'checker'] },
  // a Rio hillside: packed earth, concrete paths, terraces and stairs
  favela: { '.': ['#b4744a', 'earth'], ',': ['#bdb6a6', 'slab'], _: ['#a89a86', 'concrete'], s: ['#c8c0ae', 'stair'] },
};

function paintTile(R, A, ch, look, tx, ty, rows) {
  const [col, pat] = look[ch] || look['.'];
  const x = tx * T, y = ty * T, n = (i, s = 0) => hash(tx * 31 + i, ty * 17 + s, 3);
  // wear: broad soft patches of lighter and darker ground
  const big = hash(tx >> 2, ty >> 2, 9) - 0.5;
  R(sh(col, big * 0.6), x, y, T, T);
  for (let i = 0; i < 22; i++) R(sh(col, i % 2 ? -0.5 : 0.45), x + (n(i) * T | 0), y + (n(i, 5) * T | 0), 1 + (i % 3 === 0), 1);
  const dark = sh(col, -0.9), lite = sh(col, 0.7);
  if (pat === 'cobble') {
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
      const cx = x + i * 4 + (j % 2) * 2, cy = y + j * 4;
      R(sh(col, n(i + j * 4, 1) - 0.4), cx, cy, 3, 3); R(lite, cx, cy, 2, 1); R(dark, cx, cy + 3, 4, 1);
    }
  } else if (pat === 'flag') {
    R(dark, x, y + 7, T, 1); R(dark, x, y + 15, T, 1); R(dark, x + (ty % 2 ? 4 : 11), y, 1, 7); R(dark, x + (ty % 2 ? 12 : 3), y + 8, 1, 7);
    R(lite, x, y, T, 1); R(lite, x, y + 8, T, 1);
    if (n(2, 3) < 0.12) for (let i = 0; i < 5; i++) R(sh(col, -1.3), x + 3 + (n(i, 7) * 10 | 0), y + 2 + (n(i, 8) * 11 | 0), 1, 1);   // porous stone
  } else if (pat === 'paving') {
    // big flagstones of red volcanic stone, laid in offset courses
    const o = (ty % 2) * 8 + 3;
    R(sh(col, -0.45), x, y + 15, T, 1); R(sh(col, 0.3), x, y, T, 1);
    R(sh(col, -0.45), x + o % 16, y, 1, 15); R(sh(col, 0.25), x + (o + 1) % 16, y + 1, 1, 14);
    A('#2a1030', 0.06 + hash(tx * 2 + (o > 8), ty, 7) * 0.12, x, y, T, T);
    if (n(2, 3) < 0.18) for (let i = 0; i < 6; i++) R(sh(col, -1.2), x + 2 + (n(i, 7) * 12 | 0), y + 2 + (n(i, 8) * 12 | 0), 1, 1);   // porous stone
  } else if (pat === 'slab' || pat === 'concrete') {
    R(dark, x, y + 15, T, 1); R(dark, x + 15, y, 1, T); R(lite, x, y, 15, 1); R(lite, x, y, 1, 15);
    if (pat === 'concrete' && n(1, 4) < 0.25) { R(dark, x + 3, y + 5, 6, 1); R(dark, x + 8, y + 6, 4, 1); R(dark, x + 11, y + 7, 1, 3); }   // cracks
  } else if (pat === 'tile') {
    for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) {
      const tx0 = x + i * 8, ty0 = y + j * 8, c2 = (i + j + tx + ty) % 2 ? col : sh(col, 0.5);
      R(c2, tx0, ty0, 8, 8); R(sh(c2, 0.8), tx0, ty0, 8, 1); R(sh(c2, -1), tx0, ty0 + 7, 8, 1); R(sh(c2, -1), tx0 + 7, ty0, 1, 8);
      if ((tx * 3 + ty * 5 + i + j) % 7 === 0) { R('#2a4fa8', tx0 + 3, ty0 + 2, 2, 4); R('#2a4fa8', tx0 + 2, ty0 + 3, 4, 2); R('#f2b134', tx0 + 3, ty0 + 3, 2, 2); }   // painted tile
    }
  } else if (pat === 'bed') {
    R('#5a3a26', x, y, T, T); R('#6e4a30', x, y, T, 2);
    for (let i = 0; i < 10; i++) {
      const bx = x + (n(i, 13) * 14 | 0), by = y + 2 + (n(i, 14) * 12 | 0);
      R(sh(col, n(i, 2) - 0.3), bx, by, 2, 3); R(sh(col, 0.8), bx, by, 1, 1);
      if (n(i, 20) < 0.4) { const f = ['#f2b134', '#d6457a', '#ff8a3a', '#fff1c8'][i % 4]; R(f, bx, by - 1, 2, 2); R(sh(f, 0.8), bx, by - 1, 1, 1); }
    }
  } else if (pat === 'earth' || pat === 'yard') {
    for (let i = 0; i < 3; i++) { const bx = x + (n(i, 4) * 11 | 0), by = y + (n(i, 6) * 12 | 0); R(dark, bx, by + 1, 4, 1); R(lite, bx + 1, by, 3, 1); }
    if (pat === 'earth' && n(3, 9) < 0.14) { R('#6a8a3a', x + 4, y + 9, 1, 3); R('#8aaa4a', x + 5, y + 8, 1, 4); R('#6a8a3a', x + 6, y + 10, 1, 2); }
    if (pat === 'yard') for (let i = 0; i < 14; i++) R(sh(col, i % 2 ? -0.7 : 0.7), x + (n(i, 11) * T | 0), y + (n(i, 12) * T | 0), 1, 1);
  } else if (pat === 'rut') {
    R(dark, x, y + 4, T, 2); R(dark, x, y + 11, T, 2); R(lite, x, y + 6, T, 1); R(lite, x, y + 13, T, 1);
    if (n(1, 2) < 0.2) R(sh(col, 0.9), x + (n(5) * 10 | 0), y + 8, 3, 1);
  } else if (pat === 'coffee' || pat === 'cane') {
    R(pat === 'coffee' ? '#6a3a24' : '#8a6a3a', x, y, T, T);
    for (let j = 1; j < T; j += 8) {
      R('#3a2418', x, y + j + 5, T, 2);
      for (let i = 1; i < T; i += pat === 'coffee' ? 5 : 2) {
        const c3 = sh(col, n(i + j) - 0.4), hh = pat === 'coffee' ? 4 : 6;
        R(c3, x + i, y + j - (pat === 'cane' ? 2 : 0), pat === 'coffee' ? 4 : 1, hh); R(sh(c3, 0.9), x + i, y + j - (pat === 'cane' ? 2 : 0), 1, 2);
        if (pat === 'coffee' && n(i, j + 3) < 0.35) R('#d6303a', x + i + 1, y + j + 2, 1, 1);   // ripe red cherries
      }
    }
  } else if (pat === 'patio') {
    R(dark, x, y + 15, T, 1); R(dark, x + 15, y, 1, T);
    for (let i = 0; i < 26; i++) { const bx = x + 1 + (n(i, 16) * 13 | 0), by = y + 1 + (n(i, 17) * 13 | 0); R(i % 3 ? '#7a4a2a' : '#a8683a', bx, by, 2, 1); }   // coffee beans laid out to dry
  } else if (pat === 'jungle') {
    for (let i = 0; i < 26; i++) { const bx = x + (n(i, 13) * 15 | 0), by = y + (n(i, 14) * 13 | 0); R(i % 3 ? sh(col, -0.8) : sh(col, 0.8), bx, by, 1, 3); }
    if (n(4, 4) < 0.2) { R('#f2b134', x + 7, y + 6, 1, 1); R('#d6457a', x + 3, y + 11, 1, 1); }
  } else if (pat === 'asphalt') {
    for (let i = 0; i < 26; i++) R(sh(col, i % 2 ? -0.6 : 0.6), x + (n(i, 11) * T | 0), y + (n(i, 12) * T | 0), 1, 1);
    if (ty % 2 === 0 && tx % 3 !== 2) R('#e8e0c8', x + 2, y + 15, 11, 1);   // lane paint
  } else if (pat === 'checker') {
    for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { const c = (i + j) % 2 ? sh(col, -0.5) : sh(col, 0.4); R(c, x + i * 8, y + j * 8, 8, 8); R(lite, x + i * 8, y + j * 8, 8, 1); }
  } else if (pat === 'stair') {
    for (let j = 0; j < T; j += 4) { R(lite, x, y + j, T, 1); R(col, x, y + j + 1, T, 1); R(dark, x, y + j + 2, T, 2); }
  } else if (pat === 'plank') {
    for (let j = 0; j < T; j += 4) { R(sh(col, (n(j, 2) - 0.5) * 1.2), x, y + j, T, 3); R(lite, x + 1, y + j, 12, 1); R(dark, x, y + j + 3, T, 1); R('#22181a', x + 2, y + j + 1, 1, 1); R('#22181a', x + 13, y + j + 1, 1, 1); }
  } else if (pat === 'water') {
    R(sh(col, -0.2 + big * 0.3 + (ty - 22) * -0.08), x, y, T, T);
    for (let i = 0; i < 4; i++) A(i % 2 ? '#cfe8f4' : '#16385a', 0.45, x + (n(i, 15) * 9 | 0), y + 2 + i * 4, 6, 1);
    const up = rows[ty - 1] && rows[ty - 1][tx];
    if (up && up !== '~' && up !== 'v') { R('#e8d6a8', x, y, T, 3); R('#fff4d8', x, y, T, 1); A('#ffffff', 0.6, x + (n(6) * 8 | 0), y + 4, 7, 1); A('#0a2030', 0.25, x, y + 3, T, 3); }   // sand and surf
  }
}

// ---------------------------------------------------------------- overhead layer
// Things that hang above the player: bunting over the market, trolley wires in
// Santiago, tangled wires and bulbs over the favela alleys, jungle leaves in the
// Sierra Maestra, palm fronds on the coast. They are drawn over everyone and cast
// thin shadows on the ground. Points are world pixels on the ground, h is height.
const tt = (x, y) => [x * T, y * T];
const FG = {
  plaza: {
    wires: [
      { a: tt(1, 26), b: tt(21, 26), h: 34, sag: 9, kind: 'bunting' },
      { a: tt(22, 26), b: tt(43, 26), h: 34, sag: 9, kind: 'bunting' },
      { a: tt(1, 9), b: tt(20, 9), h: 38, sag: 7, kind: 'bunting' },
      { a: tt(23, 9), b: tt(37, 9), h: 38, sag: 6, kind: 'bunting' },
    ],
    leaves: { col: '#8a5ab8', hi: '#c48ae0', spots: [[0, 0, 5], [44, 0, 4], [0, 28, 3], [44, 28, 3]] },
  },
  coast: {
    wires: [],
    leaves: { col: '#2f7a3a', hi: '#6ab04a', frond: true, spots: [[0, 0, 5], [44, 0, 4], [0, 9, 2], [44, 19, 2]] },
  },
  cuba: {
    wires: [],
    leaves: { col: '#1e5a32', hi: '#5aa04a', frond: true, vines: true, spots: [[0, 0, 8], [12, 0, 4], [26, 0, 5], [44, 0, 7], [0, 13, 3], [44, 20, 3], [0, 28, 6], [44, 28, 6]] },
  },
  santiago: {
    wires: [
      { a: tt(1, 10), b: tt(43, 10), h: 46, sag: 3, kind: 'plain' },
      { a: tt(1, 10.6), b: tt(43, 10.6), h: 46, sag: 3, kind: 'plain' },
      { a: tt(1, 19), b: tt(43, 19), h: 46, sag: 3, kind: 'plain' },
      { a: tt(1, 19.6), b: tt(43, 19.6), h: 46, sag: 3, kind: 'plain' },
    ],
    leaves: null,
  },
  favela: {
    wires: [
      { a: tt(2, 6), b: tt(14, 4), h: 30, sag: 8, kind: 'bulbs' },
      { a: tt(14, 4), b: tt(26, 6), h: 34, sag: 10, kind: 'plain' },
      { a: tt(27, 6), b: tt(42, 4), h: 30, sag: 9, kind: 'bulbs' },
      { a: tt(2, 12), b: tt(19, 11), h: 30, sag: 9, kind: 'bulbs' },
      { a: tt(20, 12), b: tt(42, 10), h: 32, sag: 11, kind: 'plain' },
      { a: tt(4, 18), b: tt(22, 17), h: 30, sag: 8, kind: 'plain' },
      { a: tt(23, 18), b: tt(42, 16), h: 30, sag: 10, kind: 'bulbs' },
      { a: tt(2, 25), b: tt(24, 24), h: 36, sag: 12, kind: 'bulbs' },
      { a: tt(25, 24), b: tt(42, 25), h: 36, sag: 10, kind: 'bunting' },
    ],
    leaves: { col: '#2f7a3a', hi: '#6ab04a', frond: true, spots: [[0, 28, 3], [44, 28, 3]] },
  },
};
const BUNT = ['#c4572e', '#f2b134', '#2a4fa8', '#d6457a', '#2f8a5a', '#f4ecd8'];

// walks a wire: cb(x, y, height, colour) for every pixel of the wire and what hangs from it
function wire(v, cb, all) {
  const [ax, ay] = v.a, [bx, by] = v.b, n = Math.ceil(Math.hypot(bx - ax, by - ay));
  const at = t => { const s = 4 * t * (1 - t) * v.sag; return [ax + (bx - ax) * t, ay + (by - ay) * t, v.h - s]; };
  for (let i = 0; i <= n; i++) { const [x, y, hh] = at(i / n); cb(x, y - hh, hh, v.kind === 'plain' ? '#1a1420' : '#3a2418'); }
  if (v.kind === 'bunting') for (let i = 0, k = 0; i < n - 6; i += 9, k++) {   // little triangle flags
    const [x, y, hh] = at((i + 1) / n), col = BUNT[(k + (ax >> 4)) % BUNT.length];
    for (let j = 0; j < 7; j++) for (let q = j >> 1; q < 7 - (j >> 1); q++) cb(x + q, y - hh + 1 + j, hh - 1 - j, j === 0 ? sh(col, 0.8) : q === 6 - (j >> 1) ? sh(col, -0.6) : col);
  }
  if (v.kind === 'bulbs' && all) for (let i = 6; i < n - 4; i += 22) {
    const [x, y, hh] = at(i / n);
    cb(x, y - hh + 1, hh - 1, '#1a1420'); cb(x, y - hh + 2, hh - 2, '#fff1c8'); cb(x + 1, y - hh + 2, hh - 2, '#ffd98a'); cb(x, y - hh + 3, hh - 3, '#ffd98a'); cb(x + 1, y - hh + 3, hh - 3, '#f2b134');
  }
}
// where the bulbs hang, for the lights
function bulbs(id) {
  const out = [];
  for (const v of FG[id] ? FG[id].wires : []) if (v.kind === 'bulbs') {
    const [ax, ay] = v.a, [bx, by] = v.b, n = Math.ceil(Math.hypot(bx - ax, by - ay));
    for (let i = 6; i < n - 4; i += 22) { const t = i / n, s = 4 * t * (1 - t) * v.sag; out.push([ax + (bx - ax) * t, ay + (by - ay) * t - (v.h - s) + 3]); }
  }
  return out;
}
// clusters of leaves at the map edges: [x, y, radius] in tiles, h is how high they hang
function leafClusters(id) {
  const L = FG[id] && FG[id].leaves, out = [];
  if (!L) return out;
  L.spots.forEach(([tx, ty, r], s) => {
    for (let i = 0; i < r * 5; i++) {
      const ang = hash(i, s, 41) * Math.PI * 2, dist = Math.sqrt(hash(i, s, 42)) * r * T;
      out.push({ x: tx * T + Math.cos(ang) * dist, y: ty * T + Math.sin(ang) * dist * 0.8, rr: 5 + hash(i, s, 43) * 6, k: hash(i, s, 44), h: 40 });
    }
  });
  return out;
}

// the top rows of these props are copied into the overhead layer, so you walk under canopies and awnings
const LIFT = { c27_jacaranda: 40, c27_palm: 50, c27_stall: 18, c27_stall2: 18, c27_coffeestall: 18, c27_banana: 24 };

function fgTexture(S, id, c) {
  const key = 'c27_fg_' + id;
  if (S.textures.exists(key)) return key;
  const rows = S.world.areas[id].map, w = rows[0].length * T, h = rows.length * T, L = FG[id] && FG[id].leaves;
  tex(S, key, w, h, ({ R, E, c: ctx }) => {
    for (const v of FG[id] ? FG[id].wires : []) wire(v, (x, y, hh, col) => R(col, x, y, 1, 1), true);
    // canopies and awnings
    const img = ctx.getImageData(0, 0, w, h), D = img.data;
    for (const [k, x, y, o] of (c && c.decor) || []) {
      if (!LIFT[k] || (o && o.if) || !S.textures.exists(k)) continue;
      const src = S.textures.get(k).getSourceImage(), iw = src.width, ih = src.height, sd = src.getContext('2d').getImageData(0, 0, iw, ih).data;
      const x0 = x * T + 8 - (iw >> 1) + ((o && o.dx) || 0), y0 = y * T + 16 - ih;
      for (let py = 0; py < Math.min(ih, LIFT[k]); py++) for (let px = 0; px < iw; px++) {
        const si = (py * iw + px) * 4, X = x0 + px, Y = y0 + py;
        if (!sd[si + 3] || X < 0 || Y < 0 || X >= w || Y >= h) continue;
        const di = (Y * w + X) * 4; D[di] = sd[si]; D[di + 1] = sd[si + 1]; D[di + 2] = sd[si + 2]; D[di + 3] = Math.max(D[di + 3], sd[si + 3]);
      }
    }
    ctx.putImageData(img, 0, 0);
    if (!L) return;
    const cl = leafClusters(id);
    for (const c of cl) {   // dark under-layer, then lit tops, then a highlight towards the sun
      if (L.frond) for (let j = 0; j < 4; j++) {
        const a = c.k * 6.28 + j * 1.57, len = c.rr * 2.2;
        for (let q = 0; q < len; q++) { const t = q / len; R(sh(L.col, -0.5 + t * 0.3), c.x + Math.cos(a) * q, c.y + Math.sin(a) * q + t * t * 6, 2, 1); if (q % 2) R(L.col, c.x + Math.cos(a) * q - Math.sin(a) * 2, c.y + Math.sin(a) * q + Math.cos(a) * 2 + t * t * 6, 1, 1); }
      }
      E(sh(L.col, -1.2), c.x + 1, c.y + 2, c.rr, c.rr * 0.75);
    }
    for (const c of cl) { E(L.col, c.x, c.y, c.rr * 0.85, c.rr * 0.62); E(L.hi, c.x - c.rr * 0.3, c.y - c.rr * 0.3, c.rr * 0.4, c.rr * 0.28); }
    if (L.vines) for (let i = 0; i < 26; i++) {   // vines hanging from the canopy at the top
      const x = hash(i, 7, 45) * w, len = 18 + hash(i, 7, 46) * 30;
      for (let q = 0; q < len; q++) { R('#24603a', x + Math.sin(q / 5 + i) * 1.5, q, 1, 1); if (q % 6 === 3) R('#5aa04a', x + Math.sin(q / 5 + i) * 1.5 + 1, q, 2, 1); }
    }
  }, true);
  return key;
}

// ---------------------------------------------------------------- light
// Every lamp, fire, lit window and bulb gets a warm glow drawn additively.
// How strong depends on the hour each place is shown at.
const LIGHT = { plaza: 0.8, coast: 0.35, cuba: 0.75, santiago: 0.9, favela: 0.9 };
// the dusk that the lights cut through: [colour, strength]
const DUSK = { plaza: [0x24143a, 0.36], coast: [0x3a2030, 0.06], cuba: [0x0a2a2a, 0.18], santiago: [0x141a30, 0.34], favela: [0x1a0e34, 0.36] };
const WIN = {};   // lit windows per wall texture, relative to the image's top left

function lightArt(S) {
  tex(S, 'c27_light', 64, 64, ({ c }) => {
    const img = c.getImageData(0, 0, 64, 64), d = img.data;
    for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) {
      const r = Math.hypot(x - 31.5, y - 31.5) / 32, a = Math.max(0, 1 - r) ** 2;
      const j = (y * 64 + x) * 4; d[j] = d[j + 1] = d[j + 2] = 255; d[j + 3] = Math.round(a * 255);
    }
    c.putImageData(img, 0, 0);
  }, true);
  // a long sun shadow for people, stretched away from the sun
  tex(S, 'c27_pshadow', 30, 14, ({ c }) => {
    const img = c.getImageData(0, 0, 30, 14), d = img.data;
    for (let y = 0; y < 14; y++) for (let x = 0; x < 30; x++) {
      let a = 0;
      const fx = (x - 7) / 7, fy = (y - 4) / 3; if (fx * fx + fy * fy <= 1) a = 0.42;          // under the feet
      const t = (x - 7) / 20, cy = 4 + t * 6, wd = 3.2 * (1 - t * 0.55);                         // the body thrown long
      if (t > 0 && t < 1 && Math.abs(y - cy) < wd) a = Math.max(a, 0.3 * (1 - t * 0.6));
      const j = (y * 30 + x) * 4; d[j] = 42; d[j + 1] = 16; d[j + 2] = 48; d[j + 3] = Math.round(a * 255);
    }
    c.putImageData(img, 0, 0);
  }, true);
}

// every light in an area: [x, y, radius, colour, flicker]
function lightsFor(S, id, c) {
  const out = [];
  for (const [k, x, y] of c.decor || []) {
    if (k === 'c27_lamp') out.push([x * T + 8, y * T - 24, 44, 0xffd890, 0]);
    if (k === 'c27_fire') out.push([x * T + 8, y * T + 9, 46, 0xff8a3a, 1]);
  }
  for (const [kind, x, y, ww, hh] of c.walls || []) {
    if (ww < 2) continue;   // the thin edge walls stay dark
    const key = wallTexture(S, kind, ww, hh, (x * 7 + y * 3) % 6), ih = S.textures.get(key).getSourceImage().height;
    for (const [wx, wy] of WIN[key] || []) out.push([x * T + wx, (y + hh) * T - ih + wy, 12, 0xffc870, 0]);
  }
  for (const [x, y] of bulbs(id)) out.push([x, y, 11, 0xffd070, 0]);
  return out;
}

// a screen-sized colour grade: warm or cold light from above, deeper colour below, dark edges
const GRADE = {
  plaza: ['#ffcf7a', 0.16, '#6a2a5a', 0.14, 0.34],
  coast: ['#fff0b0', 0.14, '#c0602a', 0.08, 0.24],
  cuba: ['#c8f0a0', 0.08, '#0a3a2a', 0.22, 0.42],
  santiago: ['#8aa0c0', 0.16, '#1a1e34', 0.32, 0.5],
  favela: ['#ff9a5a', 0.22, '#3a1a5a', 0.3, 0.46],
};
function gradeTexture(S, id, w, h) {
  const key = 'c27_grade_' + id + '_' + w + 'x' + h;
  if (S.textures.exists(key)) return key;
  const [top, ta, bot, ba, vig] = GRADE[id];
  const rgb = hx => [parseInt(hx.slice(1, 3), 16), parseInt(hx.slice(3, 5), 16), parseInt(hx.slice(5, 7), 16)];
  const A = rgb(top), B = rgb(bot), V = [26, 10, 34];
  tex(S, key, w, h, ({ c }) => {
    const img = c.getImageData(0, 0, w, h), d = img.data;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const t = y / (h - 1), at = ta * Math.max(0, 1 - t * 1.6), ab = ba * Math.max(0, t * 1.5 - 0.5);
      const ex = (x / (w - 1) - 0.5) * 2, ey = (t - 0.5) * 2, av = vig * Math.max(0, Math.hypot(ex * 0.85, ey) - 0.55) ** 1.6;
      // stack three layers: top colour, bottom colour, vignette
      let r = 0, g = 0, b = 0, a = 0;
      const over = (col, al) => { r = col[0] * al + r * (1 - al); g = col[1] * al + g * (1 - al); b = col[2] * al + b * (1 - al); a = al + a * (1 - al); };
      if (at > 0) over(A, at); if (ab > 0) over(B, ab); if (av > 0) over(V, Math.min(0.8, av));
      const j = (y * w + x) * 4;
      if (a > 0) { d[j] = r / a; d[j + 1] = g / a; d[j + 2] = b / a; d[j + 3] = Math.round(a * 255); }
    }
    c.putImageData(img, 0, 0);
  }, true);
  return key;
}

// How high each kind of ground stands, in pixels. Raised ground gets a lit lip,
// a shaded front face and a drop shadow, so the plaza has kerbs and planters,
// the coffee patio is a platform and the Cuban hills rise above the village.
const RAISE = {
  plaza: { _: 0, '.': 2, ',': 5, ':': 8, '=': 11, s: 6 },
  coast: { ',': 0, '.': 2, ':': 4, _: 8, v: 6, s: 4, '~': null },
  cuba: { ',': 0, '.': 2, ':': 4, _: 4, g: 9 },
  santiago: { ',': 0, '.': 4, ':': 4, _: 7 },
  favela: { _: 0, '.': 2, ',': 3, s: 2 },
};
// The sun is low in the top left: a thing H pixels tall throws its top this far.
const SUN_X = 0.55, SUN_Y = 0.3;
const SHADE = [42, 16, 48];   // shadow colour: warm purple, never grey

function paintGround(S, id, c) {
  const key = 'c27_ground_' + id;
  if (S.textures.exists(key)) return key;
  const rows = S.world.areas[id].map, look = GROUND[id], raise = RAISE[id];
  const w = rows[0].length * T, h = rows.length * T;
  // which ground each tile really is (things stand on the ground to their left)
  const G = rows.map(row => [...row].map((ch, tx) => { for (let k = tx - 1; !look[ch] && k >= 0; k--) ch = row[k]; return look[ch] ? ch : '.'; }));
  const height = (tx, ty) => { const r = G[Math.max(0, Math.min(G.length - 1, ty))]; const v = raise[r[Math.max(0, Math.min(r.length - 1, tx))]]; return v === undefined ? 0 : v; };
  tex(S, key, w, h, ({ R, A, E, c: ctx }) => {
    rows.forEach((row, ty) => { for (let tx = 0; tx < row.length; tx++) paintTile(R, A, G[ty][tx], look, tx, ty, rows); });

    // ---- height: lips, faces and drops where the ground steps down
    for (let ty = 0; ty < rows.length; ty++) for (let tx = 0; tx < rows[0].length; tx++) {
      const hA = height(tx, ty);
      if (hA === null) continue;
      const col = look[G[ty][tx]][0], x = tx * T, y = ty * T;
      const hB = ty + 1 < rows.length ? height(tx, ty + 1) : hA, hR = height(tx + 1, ty), hL = height(tx - 1, ty), hU = height(tx, ty - 1);
      if (hB !== null && hA > hB) {           // the front face, lit lip on top, contact shadow at its foot
        const dh = Math.min(10, hA - hB), fy = y + T;
        R(sh(col, -0.75), x, fy, T, dh); R(sh(col, -0.35), x, fy, T, 1);
        for (let i = 0; i < 5; i++) R(sh(col, -1.1), x + hash(tx, ty + i, 5) * 14, fy + 1 + hash(tx + i, ty, 6) * (dh - 1), 2, 1);
        R(sh(col, 1.1), x, fy - 1, T, 1);
        A('#2a1030', 0.3, x, fy + dh, T, 1); A('#2a1030', 0.16, x, fy + dh + 1, T, 2);
      }
      if (hU !== null && hA > hU) R(sh(col, 0.9), x, y, T, 1);                  // the far lip catches the sun
      if (hL !== null && hA > hL) R(sh(col, 0.7), x, y, 1, T);                  // lit left side
      if (hR !== null && hA > hR) { R(sh(col, -0.6), x + T - 1, y, 1, T); A('#2a1030', 0.22, x + T, y + 2, Math.min(6, (hA - hR) * 0.8 + 1), T); }   // shaded right side, drop shadow
    }

    // ---- sharp sun shadows, collected in a mask and laid down once
    const mask = new Uint8Array(w * h);
    const mark = (x, y) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < w && y < h) mask[y * w + x] = 1; };
    // walls and buildings: their footprint swept along the sun
    for (const [kind, x, y, ww, hh] of c.walls || []) {
      const rise = WALLS[kind][0], x0 = x * T, y0 = y * T, x1 = (x + ww) * T, y1 = (y + hh) * T;
      for (let t = 0; t <= rise; t++) {
        const ox = t * SUN_X, oy = t * SUN_Y;
        for (let yy = y0; yy < y1; yy++) { mark(x0 + ox, yy + oy); mark(x1 - 1 + ox, yy + oy); }
        for (let xx = x0; xx < x1; xx++) mark(xx + ox, y1 - 1 + oy);
      }
    }
    // props: every solid pixel throws a shadow, the higher the further
    const seen = new Set();
    for (const [k, x, y, o] of c.decor || []) {
      if (o && o.flat) continue;
      if (o && o.if && (seen.has(x + ',' + y) || /scaffold|tank/.test(k))) continue;
      seen.add(x + ',' + y);
      const src = S.textures.get(k).getSourceImage(), iw = src.width, ih = src.height;
      const d = src.getContext('2d').getImageData(0, 0, iw, ih).data;
      const x0 = x * T + 8 - (iw >> 1), base = y * T + 16;
      for (let py = 0; py < ih; py++) for (let px = 0; px < iw; px++) {
        if (d[(py * iw + px) * 4 + 3] < 200) continue;
        const up = ih - 1 - py;
        mark(x0 + px + up * SUN_X, base - 1 + up * SUN_Y); mark(x0 + px + up * SUN_X, base + up * SUN_Y);
      }
    }
    // wires and bunting overhead throw thin shadows too
    for (const wv of FG[id] ? FG[id].wires : []) wire(wv, (px, py, hgt) => { mark(px + hgt * SUN_X, py + hgt + hgt * SUN_Y); }, true);
    // the canopy at the edges: soft blobs of shade
    for (const l of leafClusters(id)) {
      const cx = l.x + l.h * SUN_X, cy = l.y + l.h * SUN_Y + 6, rr = l.rr * 0.9;
      for (let yy = -rr; yy <= rr; yy++) for (let xx = -rr; xx <= rr; xx++) if ((xx * xx + yy * yy * 1.6) <= rr * rr) mark(cx + xx, cy + yy);
    }
    // fill the wall sweeps solid: for each wall, every pixel inside the swept box
    for (const [kind, x, y, ww, hh] of c.walls || []) {
      const rise = WALLS[kind][0], x0 = x * T, y0 = y * T, x1 = (x + ww) * T, y1 = (y + hh) * T;
      for (let yy = y0; yy < y1 + rise * SUN_Y; yy++) {
        const tLo = Math.max(0, (yy - (y1 - 1)) / SUN_Y), tHi = Math.min(rise, (yy - y0) / SUN_Y);
        if (tLo > tHi) continue;
        const a = Math.round(x0 + tLo * SUN_X), b = Math.round(x1 - 1 + tHi * SUN_X);
        if (yy >= 0 && yy < h) for (let xx = Math.max(0, a); xx <= Math.min(w - 1, b); xx++) mask[yy * w + xx] = 1;
      }
    }
    // lay the mask down: a hard core and a one-pixel softer rim
    const img = ctx.getImageData(0, 0, w, h), px = img.data;
    for (let i = 0; i < w * h; i++) {
      let k = 0;
      if (mask[i]) k = 0.62;
      else if ((i % w && mask[i - 1]) || (i % w < w - 1 && mask[i + 1]) || (i >= w && mask[i - w]) || (i < w * (h - 1) && mask[i + w])) k = 0.82;
      if (!k) continue;
      const j = i * 4;
      px[j] = px[j] * k + SHADE[0] * (1 - k) * 0.6; px[j + 1] = px[j + 1] * k + SHADE[1] * (1 - k) * 0.6; px[j + 2] = px[j + 2] * k + SHADE[2] * (1 - k) * 0.9;
    }
    ctx.putImageData(img, 0, 0);

    // ---- contact shadows: dark at the very foot of every wall and prop
    for (const [, x, y, ww, hh] of c.walls || []) { A('#2a1030', 0.4, x * T, (y + hh) * T, ww * T, 1); A('#2a1030', 0.2, x * T, (y + hh) * T + 1, ww * T, 2); }
    for (const [k, x, y, o] of c.decor || []) {
      if (o && o.flat) continue;
      const iw = S.textures.get(k).getSourceImage().width;
      E('#2a1030', x * T + 8 + 2, y * T + 15, iw * 0.4, 2.5, 0.35);
    }
  }, true);
  return key;
}

// ---------------------------------------------------------------- walls

// kind: [height of the front face, face colour, top colour]
const WALLS = {
  stucco: [20, '#2a4fa8', '#b8503a'], adobe: [17, '#c49a6a', '#a4482e'], jungle: [14, '#24603a', '#2f8a5a'],
  rock: [18, '#6a6a5a', '#8a8a6a'], stone: [22, '#8a8490', '#5a5662'], terrace: [12, '#9a8e7e', '#b8ac98'],
};
// town houses come in strong paint
const PAINT = ['#2a4fa8', '#d6457a', '#f2b134', '#2f8a5a', '#c4572e', '#4ab0b0'];

function wallTexture(S, kind, ww, hh, seed) {
  let [rise, face, top] = WALLS[kind];
  if (kind === 'stucco') face = PAINT[seed % PAINT.length];
  const key = `c27_w_${kind}_${ww}x${hh}_${seed}`;
  if (S.textures.exists(key)) return key;
  const w = ww * T, d = hh * T;
  const n = (i, j = 0) => hash(i + seed * 13, j, 4);
  const litAt = (x, y) => (WIN[key] = WIN[key] || []).push([x, y]), lit = litAt;
  tex(S, key, w, d + rise, p => {
    const { R, A, E } = p;
    if (kind === 'jungle') {
      // a wall of leaves: dark under, bright on top, palms and ferns
      R(sh(face, -1.4), 0, 4, w, d + rise - 4);
      for (let i = 0; i < w * (d + rise) / 6; i++) {
        const x = n(i, 8) * w, y = 2 + n(i, 9) * (d + rise - 4), up = y < d;
        E(sh(up ? top : face, n(i, 10) * 1.6 - 0.8), x, y, 2 + n(i, 11) * 3, 1.5 + n(i, 12) * 2);
      }
      for (let x = 4; x < w; x += 11) { E(sh(top, 1), x + n(x, 1) * 6, 3 + n(x, 2) * (d - 6), 3, 2); E('#7ac06a', x + 1 + n(x, 1) * 6, 2 + n(x, 2) * (d - 6), 1.5, 1); }
      A('#0a1a10', 0.35, 0, d + rise - 4, w, 4);
      return;
    }
    // the top face
    R(top, 0, 0, w, d); R(sh(top, 0.9), 0, 0, w, 1); R(sh(top, 0.6), 0, 0, 1, d); R(sh(top, -0.9), w - 2, 0, 2, d);
    for (let i = 0; i < w * d / 14; i++) R(sh(top, n(i) - 0.5), n(i, 1) * (w - 2), n(i, 2) * (d - 2), 2, 1);
    // the front face, darker to the right and at the foot
    R(face, 0, d, w, rise); A('#2a1030', 0.35, 0, d, w, 2); A('#2a1030', 0.3, 0, d + rise - 3, w, 3);
    A('#2a1030', 0.2, w - Math.min(10, w >> 2), d, Math.min(10, w >> 2), rise); R(sh(face, 0.8), 0, d, 1, rise);
    for (let i = 0; i < w * rise / 12; i++) R(sh(face, n(i, 3) - 0.5), n(i, 4) * (w - 2), d + n(i, 5) * (rise - 2), 2, 1);
    const windows = (step, wh, lit, frame = '#f4ecd8') => {
      for (let x = 5; x + 8 <= w - 3; x += step) {
        R(sh(face, -1.4), x - 1, d + 4, 8, wh + 2); R(n(x, 7) < lit ? '#ffd98a' : '#2a3a5a', x, d + 5, 6, wh); if (n(x, 7) < lit) litAt(x + 3, d + 5 + wh / 2); A('#ffffff', 0.35, x, d + 5, 1, wh);
        R(frame, x + 3, d + 5, 1, wh); R(sh(face, 1), x - 2, d + wh + 6, 10, 1);
      }
    };
    if (kind === 'stucco' || kind === 'adobe') {
      // clay tile roof in rows of half-rounds
      for (let y = 1; y < d - 1; y += 3) for (let x = (y % 6 ? 0 : 2); x < w; x += 4) { R(sh(top, 0.4), x, y, 3, 2); R(sh(top, -0.9), x, y + 2, 4, 1); R(sh(top, 1.1), x, y, 1, 1); }
      R(sh(top, -1.2), 0, d - 2, w, 2);
      for (let x = 1; x < w; x += 4) E(sh(top, 0.2), x + 1, d - 1, 2, 1.5);   // the tile edge over the wall
      if (kind === 'stucco') {
        R(sh(face, 1.1), 0, d + 2, w, 2);   // a bright painted band
        for (let x = 4; x + 9 < w - 2; x += 14) {
          R(sh(face, -1.5), x - 1, d + 5, 9, 9); R(n(x, 7) < 0.4 ? '#ffd98a' : '#1e2c4a', x, d + 6, 7, 7); if (n(x, 7) < 0.4) lit(x + 3.5, d + 9.5); R('#f4ecd8', x + 3, d + 6, 1, 7);
          R('#2a1420', x - 2, d + 13, 11, 1); for (let k = 0; k < 11; k += 2) R('#2a1420', x - 2 + k, d + 14, 1, 2);   // iron balcony
          if (n(x, 9) < 0.6) { R('#c4572e', x + 1, d + 12, 3, 2); R('#2f8a5a', x + 1, d + 10, 3, 2); R('#d6457a', x + 2, d + 10, 1, 1); }   // a flower pot
        }
      } else {
        for (let i = 0; i < w * rise / 30; i++) R(sh(face, -0.8), n(i, 13) * w, d + 3 + n(i, 14) * (rise - 5), 3, 1);   // adobe bricks under the lime
        A('#ffffff', 0.18, 0, d + 2, w, 5);
        for (let x = 6; x + 6 < w - 3; x += 17) { R('#3a2418', x, d + 5, 5, 6); R('#6a4a2a', x - 1, d + 4, 7, 1); R('#6a4a2a', x - 1, d + 11, 7, 1); }
      }
      // a door in the middle, framed in a contrasting paint
      const dx = (w >> 1) - 3;
      R(kind === 'stucco' ? '#f2b134' : '#2a4fa8', dx - 1, d + rise - 13, 9, 13); R('#4a2a1a', dx, d + rise - 12, 7, 12); R('#2a1420', dx + 3, d + rise - 12, 1, 12);
    } else if (kind === 'stone') {
      // heavy grey government stone: flat roof with a parapet, rows of tall windows
      R(sh(top, -1), 3, 3, w - 6, 1); R(sh(top, -1), 3, 3, 1, d - 6); R(sh(top, 0.8), 3, d - 3, w - 6, 1);
      for (let y = d + 4; y < d + rise; y += 5) R(sh(face, -0.6), 0, y, w, 1);
      windows(12, 10, 0.2, '#d8d4cc');
      R(sh(face, 1.2), 0, d + 1, w, 2);
      R('#2a2430', (w >> 1) - 4, d + rise - 12, 9, 12); R(sh(face, 1.1), (w >> 1) - 5, d + rise - 13, 11, 1);
    } else if (kind === 'rock') {
      // mountain rock: boulders lit from the top left, grass tufts on top
      R(sh(face, -1.2), 0, d, w, rise);
      for (let i = 0; i < w * (d + rise) / 40; i++) {
        const x = n(i, 15) * w, y = n(i, 16) * (d + rise - 4) + 2, c = y < d ? top : face, rx = 4 + n(i, 18) * 5, ry = 3 + n(i, 19) * 3;
        E(sh(c, -1.1), x + 1, y + 1, rx, ry); E(c, x, y, rx, ry); E(sh(c, 0.7), x - rx * 0.35, y - ry * 0.4, rx * 0.5, ry * 0.45);
      }
      R(sh(face, -1.6), 0, d + rise - 2, w, 2);
      for (let x = 1; x < w; x += 4) { R(n(x, 3) < 0.5 ? '#4a8a3a' : '#6aaa4a', x, (n(x, 3) * (d - 3)) | 0, 2, 2); R('#6aaa4a', x, 0, 2, 1); }
    } else if (kind === 'terrace') {
      // a retaining wall of bare brick and concrete, cut into the hill
      for (let y = d + 3; y < d + rise; y += 3) { R(sh(face, -0.9), 0, y, w, 1); for (let x = (y % 6 ? 2 : 5); x < w; x += 7) R(sh(face, -0.9), x, y - 2, 1, 2); }
      for (let x = 0; x < w; x += 9) if (n(x, 4) < 0.5) R(PAINT[(x + seed) % PAINT.length], x, d + 3, 9, rise - 5);   // patches painted in bright colours
      R(sh(top, -0.8), 0, 2, w, 1); R('#4a8a3a', 0, 0, w, 1);
      for (let x = 2; x < w; x += 5) R(n(x, 5) < 0.5 ? '#5aa04a' : '#3e7a3e', x, 0, 2, 2);
    }
  });
  return key;
}

// ---------------------------------------------------------------- moving things

function smallArt(S) {
  const t = (k, w, h, f, n) => tex(S, k, w, h, f, n);
  t('c27_flag', 18, 40, ({ R }) => {   // a long pennant on a pole
    R('#3a2418', 1, 2, 2, 38); R('#7a5a3a', 1, 2, 1, 38); R('#f2b134', 0, 0, 4, 2);
    for (let x = 3; x < 17; x++) { const y = 4 + Math.round(Math.sin(x / 2.5) * 1.5), hh = Math.max(2, 12 - (x - 3) * 0.6); R(x % 6 < 3 ? '#c4572e' : '#b04a28', x, y, 1, hh); R('#fff1c8', x, y + 1, 1, 1); }
  });
  t('c27_washing', 48, 22, ({ R, L }) => {
    L('#3a2418', 0, 2, 47, 2);
    [['#d6457a', 3], ['#f2b134', 14], ['#2a4fa8', 26], ['#f4ecd8', 37]].forEach(([c, x], i) => { R(c, x, 3, 9, 13 + (i % 2) * 3); R(sh(c, 0.9), x, 3, 2, 13); R(sh(c, -0.9), x + 7, 3, 2, 13); R('#8a6a4a', x + 2, 2, 1, 2); R('#8a6a4a', x + 6, 2, 1, 2); });
  });
  t('c27_petal', 3, 3, ({ R }) => { R('#d6457a', 0, 1, 3, 1); R('#ff9ac0', 1, 0, 1, 2); }, true);
  t('c27_boat', 30, 22, ({ R, E }) => {   // a small fishing boat with a sail
    R('#3a2418', 14, 1, 1, 15);
    for (let j = 0; j < 12; j++) R(j % 4 ? '#f4ecd8' : '#e0d4b8', 15, 2 + j, 1 + Math.round(j * 0.9), 1);
    E('#2a4fa8', 15, 18, 13, 3.5); R('#f2b134', 3, 16, 24, 1); R('#1a2a5a', 4, 19, 22, 2);
  });
}


export function build(S, id, c) {
  smallArt(S); lightArt(S);
  const rows = S.world.areas[id].map;
  const keep = [];                       // screen things and tweens, removed on the next area
  const tween = cfg => { const t = S.tweens.add(cfg); keep.push({ destroy: () => t.remove() }); return t; };
  const flat = (img, z) => { img.zy = z; S.layer.add(img); return img; };
  flat(S.add.image(0, 0, paintGround(S, id, c)).setOrigin(0), -5e8);

  (c.walls || []).forEach(([kind, x, y, ww, hh]) => {
    S.layer.add(S.add.image(x * T, (y + hh) * T, wallTexture(S, kind, ww, hh, (x * 7 + y * 3) % 6)).setOrigin(0, 1));
  });

  // glints that drift on water
  const water = [];
  rows.forEach((r, y) => [...r].forEach((ch, x) => { if (ch === '~') water.push([x, y]); }));
  for (let i = 0; i < Math.min(34, water.length >> 2); i++) {
    const [x, y] = water[(hash(i, 2) * water.length) | 0];
    const g = flat(S.add.rectangle(x * T + 4, y * T + 4 + (i % 3) * 4, 5, 1, 0xe8f6ff, 0.75), -4e8);
    tween({ targets: g, x: g.x + 8, alpha: 0, duration: 1300 + (i % 5) * 230, yoyo: true, repeat: -1 });
  }

  for (const [kind, x, y, extra] of c.moving || []) {
    const px = x * T + 8, py = y * T + 16;
    if (kind === 'smoke') for (let i = 0; i < 3; i++) {
      const p = S.add.image(px, py, 'c27_puff').setAlpha(0);
      p.zy = 1e6; S.layer.add(p);
      tween({ targets: p, x: px + 22, y: py - 46, alpha: { from: 0.7, to: 0 }, scale: { from: 0.5, to: 1.6 }, duration: 3200, delay: i * 1060, repeat: -1 });
    } else if (kind === 'flag' || kind === 'washing') {
      const f = S.add.image(px, py, 'c27_' + kind).setOrigin(kind === 'flag' ? 0.1 : 0.5, 1);
      S.layer.add(f);
      tween({ targets: f, scaleX: 0.86, duration: 700 + x * 13, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    } else if (kind === 'crowd') {   // passers-by walking up and down a street
      const img = S.add.image(px, py - 2, extra[0]).setOrigin(0.5, 1);
      S.layer.add(img);
      const shd = S.shadow(px, py - 2, 'c27_pshadow').setOrigin(7 / 30, 4 / 14);
      keep.push(shd);
      let step = 0;
      const walk = tween({ targets: img, x: extra[1] * T + 8, duration: Math.abs(extra[1] - x) * 520, yoyo: true, repeat: -1,
        onYoyo: () => img.setFlipX(true), onRepeat: () => img.setFlipX(false), onUpdate: () => { shd.setPosition(img.x, img.y - 1); const s = (walk.elapsed / 180 | 0) % 2; if (s !== step) { step = s; img.setTexture(extra[0] + (s ? '_w' : '')); } } });
    } else if (kind === 'idle') {   // shoppers and passers-by who stand about, look round and shift their weight
      const img = S.add.image(px, py - 2, extra[0]).setOrigin(0.5, 1);
      S.layer.add(img);
      keep.push(S.shadow(px, py - 3, 'c27_pshadow').setOrigin(7 / 30, 4 / 14));
      tween({ targets: img, scaleY: 0.97, duration: 900 + hash(x, y, 5) * 600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      tween({ targets: img, duration: 2600 + hash(x, y, 6) * 2400, repeat: -1, onRepeat: () => img.setFlipX(!img.flipX) });
    } else if (kind === 'petals') for (let i = 0; i < 7; i++) {   // jacaranda petals drifting down
      const l = S.add.image(px + hash(i, 1) * 60 - 30, py - 50, 'c27_petal'); l.zy = 1e6; S.layer.add(l);
      tween({ targets: l, x: l.x + 30 + hash(i, 3) * 20, y: py + 10 + hash(i, 2) * 30, angle: 300, alpha: { from: 1, to: 0 }, duration: 3800 + i * 150, delay: i * 560, repeat: -1 });
    } else if (kind === 'boat') {
      const b = S.add.image(px, py, 'c27_boat').setOrigin(0.5, 1);
      S.layer.add(b);
      tween({ targets: b, x: px + 46, y: py + (extra || 0), duration: 11000, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      tween({ targets: b, angle: 3, duration: 1400, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    } else if (kind === 'fountain') for (let i = 0; i < 9; i++) {
      const d = S.add.rectangle(px, py - 14, 1, 2, 0xe8f6ff); d.zy = py + 2; S.layer.add(d);
      tween({ targets: d, x: px + (i - 4) * 4, duration: 700, delay: i * 80, repeat: -1 });
      tween({ targets: d, y: py - 34, duration: 350, delay: i * 80, yoyo: true, repeat: -1, ease: 'Quad.easeOut' });
    }
  }

  // what hangs overhead goes over everyone
  flat(S.add.image(0, 0, fgTexture(S, id, c)).setOrigin(0), 1e7);

  // dusk falls first, then the lamps, fires, windows and bulbs cut through it
  const [dc, da] = DUSK[id];
  keep.push(S.add.rectangle(0, 16, W, H - 31, dc, da).setOrigin(0).setDepth(49));
  const k = LIGHT[id];
  for (const [x, y, r, col, fl] of lightsFor(S, id, c)) {
    const g = S.add.image(x, y, 'c27_light').setBlendMode('ADD').setTint(col).setAlpha(k).setScale(r / 32);
    S.topLayer.add(g); keep.push(g);
    if (fl) tween({ targets: g, alpha: k * 0.7, scale: r / 32 * 0.9, duration: 140 + hash(x, y, 3) * 120, yoyo: true, repeat: -1 });
    else tween({ targets: g, alpha: k * 0.85, duration: 1600 + hash(x, y, 4) * 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }

  // the colour grade for the hour and the mood of the place
  keep.push(S.add.image(0, 16, gradeTexture(S, id, W, H - 31)).setOrigin(0).setDepth(62));
  if (S.gate) S.gate.img.setTexture('c27_glow').setScale(1);
  return keep;
}

// exported for the preview tool and tests
export { GROUND, WALLS, FG, GRADE, LIGHT, DUSK, paintGround, wallTexture, smallArt, lightArt, fgTexture, lightsFor, gradeTexture };

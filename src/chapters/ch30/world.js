// Chapter 30's own ground, walls, moving things and light.
//
// The shared tile art never shows: each area's whole ground is painted here
// into one texture and laid over the baked map. Walls are rectangles from the
// data (c30.walls), each a picture with a top and a front face, depth sorted
// so people walk behind them. Shadows fall to the lower right. Each place has
// its own hour: Paris at the blue hour, Berlin at night under floodlights,
// Moscow on a grey summer day, Guatemala in warm late light, New York at dusk.
import { tex, sh, hash } from './art.js';
import { TILE } from '../../core/tiles.js';
import { W, H } from '../../config.js';

const T = TILE;

// Each area's ground: map char -> [colour, pattern].
const GROUND = {
  // Paris: pale stone court, a grey walk, lawns, a world map laid in the floor, a red carpet
  summit: { '.': ['#c4bcaa', 'slab'], ',': ['#8e8a84', 'flag'], ':': ['#4e8a3e', 'lawn'], m: ['#2a5a8a', 'mosaic'], '=': ['#a8283a', 'carpet'], s: ['#d0c8b8', 'stair'] },
  // Berlin: East street cobbles, raked sand of the death strip, West pavement, asphalt
  berlin: { _: ['#66666e', 'cobble'], ':': ['#b09a72', 'raked'], '.': ['#8a847a', 'slab'], ',': ['#34343c', 'asphalt'] },
  // Moscow: wet grey paving, the boulevard, birch lawns, the square
  moscow: { '.': ['#7e7670', 'paving'], ',': ['#3a383e', 'asphalt'], ':': ['#557f38', 'lawn'], _: ['#948a80', 'flag'] },
  // Guatemala City: warm plaza stone, garden beds, a dirt market yard, the street
  guatemala: { '.': ['#c4a47a', 'paving'], ':': ['#4e8a3e', 'bed'], d: ['#a8784a', 'earth'], ',': ['#46423e', 'asphalt'] },
  // New York: concrete sidewalk, the avenue, the crosswalk, tree pits, the cleared site
  newyork: { '.': ['#a6a29a', 'slab'], ',': ['#36363c', 'asphalt'], _: ['#36363c', 'zebra'], ':': ['#5a4030', 'pit'], d: ['#8a7a64', 'yard'] },
};

function paintTile(R, A, ch, look, tx, ty, rows) {
  const [col, pat] = look[ch] || look['.'];
  const x = tx * T, y = ty * T, n = (i, s = 0) => hash(tx * 31 + i, ty * 17 + s, 3);
  // wear: broad soft patches of lighter and darker ground
  const big = hash(tx >> 2, ty >> 2, 9) - 0.5;
  R(sh(col, big * 0.6), x, y, T, T);
  for (let i = 0; i < 22; i++) R(sh(col, i % 2 ? -0.5 : 0.45), x + (n(i) * T | 0), y + (n(i, 5) * T | 0), 1 + (i % 3 === 0), 1);
  const dark = sh(col, -0.9), lite = sh(col, 0.7);
  if (pat === 'lawn') {
    // mown stripes, darker every other band, a few clover flowers
    R(sh(col, tx % 2 ? 0.25 : -0.15), x, y, T, T);
    for (let i = 0; i < 18; i++) R(sh(col, i % 2 ? -0.8 : 0.8), x + (n(i, 13) * 15 | 0), y + (n(i, 14) * 14 | 0), 1, 2);
    if (n(3, 9) < 0.1) { R('#fff4e0', x + 5, y + 6, 1, 1); R('#f2d0e0', x + 10, y + 11, 1, 1); }
    return;
  }
  if (pat === 'raked') {
    // the death strip: raked sand, lines across, footprints nobody dared leave
    for (let j = 1; j < T; j += 3) { R(sh(col, -0.35), x, y + j, T, 1); R(sh(col, 0.35), x, y + j + 1, T, 1); }
    if (n(2, 4) < 0.12) for (let i = 0; i < 3; i++) R(sh(col, -0.9), x + 3 + i * 4, y + 4 + (i % 2) * 5, 2, 3);
    return;
  }
  if (pat === 'zebra') {
    R(col, x, y, T, T);
    for (let i = 0; i < 26; i++) R(sh(col, i % 2 ? -0.6 : 0.6), x + (n(i, 11) * T | 0), y + (n(i, 12) * T | 0), 1, 1);
    for (let j = 1; j < T; j += 6) { R('#e8e4d8', x, y + j, T, 3); R('#ffffff', x, y + j, T, 1); A('#2a1030', 0.25, x + (n(j, 3) * 12 | 0), y + j + 1, 3, 1); }
    return;
  }
  if (pat === 'pit') {
    // a tree pit: dark earth inside a granite curb
    R('#7a766e', x, y, T, T); R('#9a968e', x, y, T, 1); R('#5a5650', x, y + 15, T, 1);
    R(col, x + 2, y + 2, 12, 12); R(sh(col, -0.8), x + 2, y + 2, 12, 2);
    for (let i = 0; i < 6; i++) R(i % 2 ? '#3a2a20' : '#8a6a4a', x + 3 + (n(i, 7) * 10 | 0), y + 4 + (n(i, 8) * 9 | 0), 2, 1);
    return;
  }
  if (pat === 'carpet') {
    R(col, x, y, T, T); R(sh(col, 0.5), x, y, T, 1);
    R('#f2c24a', x + 1, y, 1, T); R('#f2c24a', x + 14, y, 1, T);   // gold edging
    for (let j = 2; j < T; j += 4) R(sh(col, -0.4), x + 3, y + j, 10, 1);
    return;
  }
  if (pat === 'mosaic') {
    // one stone of the floor map: painted later as a whole, here only the grout
    for (let j = 0; j < T; j += 4) for (let i = 0; i < T; i += 4) { R(sh(col, n(i + j, 2) * 0.6 - 0.3), x + i, y + j, 3, 3); R(sh(col, 0.5), x + i, y + j, 2, 1); }
    return;
  }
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
    const row = rows[ty], vert = row && (row[tx - 1] !== ',' || row[tx + 1] !== ',') && rows[ty - 1] && rows[ty - 1][tx] === ',';
    if (vert) { if (ty % 2 === 0 && row[tx + 1] === ',') R('#e8c84a', x + 15, y + 2, 1, 11); }   // a centre line down a cross street
    else if (ty % 2 === 0 && tx % 3 !== 2) R('#e8e0c8', x + 2, y + 15, 11, 1);   // lane paint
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
// Things that hang above the player: strings of lights over the Paris lawns,
// trolleybus wires in Moscow, bunting over the Guatemalan market, plane trees,
// birches and palms leaning in from the edges. They are drawn over everyone and
// cast thin shadows on the ground. Points are world pixels on the ground, h is height.
const tt = (x, y) => [x * T, y * T];
const FG = {
  summit: {
    wires: [
      { a: tt(1, 10), b: tt(13, 10), h: 36, sag: 7, kind: 'bulbs' },
      { a: tt(31, 10), b: tt(43, 10), h: 36, sag: 7, kind: 'bulbs' },
      { a: tt(1, 24), b: tt(21, 24), h: 40, sag: 10, kind: 'bulbs' },
      { a: tt(23, 24), b: tt(43, 24), h: 40, sag: 10, kind: 'bulbs' },
    ],
    leaves: { col: '#2e5a34', hi: '#5a8a4a', spots: [[0, 0, 4], [44, 0, 4], [0, 28, 3], [44, 28, 3]] },
  },
  berlin: {
    wires: [
      { a: tt(1, 4.5), b: tt(28, 4.5), h: 52, sag: 4, kind: 'plain' },
      { a: tt(32, 4.5), b: tt(43, 4.5), h: 52, sag: 3, kind: 'plain' },
    ],
    leaves: { col: '#4a3a22', hi: '#8a6a3a', spots: [[0, 28, 3], [44, 28, 3], [0, 17, 2], [44, 17, 2]] },
  },
  moscow: {
    wires: [
      { a: tt(0, 11.4), b: tt(43, 11.4), h: 50, sag: 3, kind: 'plain' },
      { a: tt(0, 11.9), b: tt(43, 11.9), h: 50, sag: 3, kind: 'plain' },
      { a: tt(0, 13.8), b: tt(43, 13.8), h: 50, sag: 3, kind: 'plain' },
      { a: tt(0, 14.3), b: tt(43, 14.3), h: 50, sag: 3, kind: 'plain' },
    ],
    leaves: { col: '#4a7a34', hi: '#d8c050', spots: [[0, 28, 4], [44, 28, 4], [0, 0, 3], [44, 0, 3]] },
  },
  guatemala: {
    wires: [
      { a: tt(1, 18), b: tt(11, 18), h: 32, sag: 8, kind: 'bunting' },
      { a: tt(1, 22), b: tt(11, 22), h: 32, sag: 8, kind: 'bunting' },
      { a: tt(33, 16), b: tt(42, 16), h: 32, sag: 7, kind: 'bunting' },
      { a: tt(1, 23.5), b: tt(43, 23.5), h: 48, sag: 6, kind: 'plain' },
    ],
    leaves: { col: '#2f7a3a', hi: '#6ab04a', frond: true, spots: [[0, 0, 4], [44, 0, 4], [0, 28, 3], [44, 28, 3]] },
  },
  newyork: {
    wires: [],
    leaves: { col: '#3a6a30', hi: '#7aa04a', spots: [[0, 28, 3], [44, 28, 2], [0, 12, 2], [44, 12, 2]] },
  },
};
const BUNT = ['#2a5ab0', '#ffffff', '#f2b134', '#d6457a', '#2f8a5a', '#c4572e'];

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
const LIFT = { c30_tree: 44, c30_palm: 52, c30_streettree: 36, c30_birch: 44, c30_fir: 40, c30_stall: 16 };

// ---------------------------------------------------------------- light
// Every lamp, floodlight, candle, lit window and bulb gets a glow drawn
// additively. How strong depends on the hour each place is shown at.
const LIGHT = { summit: 0.75, berlin: 0.7, moscow: 0.35, guatemala: 0.6, newyork: 0.8 };
// the dusk that the lights cut through: [colour, strength]
const DUSK = { summit: [0x16244a, 0.3], berlin: [0x080c2a, 0.5], moscow: [0x283040, 0.1], guatemala: [0x3a1a24, 0.12], newyork: [0x2a183a, 0.3] };
const WIN = {};   // lit windows per wall texture, relative to the image's top left

// every light in an area: [x, y, radius, colour, flicker]
function lightsFor(S, id, c) {
  const out = [];
  const ih = k => S.textures.exists(k) ? S.textures.get(k).getSourceImage().height : 0;
  for (const [k, x, y, o] of c.decor || []) {
    if (o && o.if && !(S.ok && S.ok(o.if))) continue;   // not there yet (or gone)
    const px = x * T + 8 + ((o && o.dx) || 0), top = y * T + 16 - ih(k);
    if (/^c30_(lamp|lamp_m|lamp_ny|oldlamp)$/.test(k)) out.push([px, top + 5, 46, 0xffd890, 0]);
    else if (k === 'c30_flood') out.push([px, top + 6, 22, 0xe8f0ff, 0], [px + 8, y * T + 26, 34, 0x8898d8, 0]);
    else if (k === 'c30_tower') out.push([px, top + 14, 30, 0xfff0c0, 0]);
    else if (k === 'c30_booth' || k === 'c30_kiosk') out.push([px, top + 18, 30, 0xffc870, 0]);
    else if (k === 'c30_candles') out.push([px, y * T + 10, 26, 0xff9a3a, 1]);
    else if (k === 'c30_grill') out.push([px, y * T + 4, 34, 0xff8a3a, 1]);
    else if (/^c30_door_/.test(k)) out.push([px, top + 26, 40, 0xb08aff, 0]);
    else if (k === 'c30_screen') out.push([px, top + 22, 40, 0x6ab0ff, 0]);
    else if (k === 'c30_hall') out.push([px - 60, top + 70, 34, 0xffd890, 0], [px, top + 82, 46, 0xffd890, 0], [px + 60, top + 70, 34, 0xffd890, 0]);
    else if (k === 'c30_restaurant') out.push([px - 34, top + 40, 30, 0xffd070, 0], [px, top + 60, 40, 0xffd070, 0], [px + 34, top + 40, 30, 0xffd070, 0]);
    else if (k === 'c30_cathedral') out.push([px, top + 100, 40, 0xffc870, 0]);
    else if (k === 'c30_office') out.push([px + 20, top + 40, 26, 0xffd890, 0]);
    else if (k === 'c30_telex') out.push([px, top + 10, 16, 0x8aff9a, 0]);
    else if (k === 'c30_firehouse') out.push([px, top + 70, 40, 0xffc070, 0], [px, top + 20, 16, 0xff4a3a, 0]);
    else if (k === 'c30_bankfront') out.push([px, top + 26, 44, 0xff4040, 0], [px, top + 70, 30, 0xfff0c0, 0]);
    else if (k === 'c30_news' || k === 'c30_cart') out.push([px, top + 12, 24, 0xffd890, 0]);
    else if (k === 'c30_subway') out.push([px, top + 10, 24, 0x9aff9a, 0]);
    else if (k === 'c30_memorial') out.push([px - 24, y * T + 6, 18, 0xffb050, 1], [px + 24, y * T + 6, 18, 0xffb050, 1]);
  }
  for (const [kind, x, y, ww, hh] of c.walls || []) {
    if (ww < 2) continue;   // the thin edge walls stay dark
    const key = wallTexture(S, kind, ww, hh, (x * 7 + y * 3) % 6), h = S.textures.get(key).getSourceImage().height;
    for (const [wx, wy] of WIN[key] || []) out.push([x * T + wx, (y + hh) * T - h + wy, 8, 0xffc870, 0]);
  }
  for (const [x, y] of bulbs(id)) out.push([x, y, 11, 0xffd070, 0]);
  return out;
}

// a screen-sized colour grade: warm or cold light from above, deeper colour below, dark edges
const GRADE = {
  summit: ['#ffb070', 0.14, '#1a2a5a', 0.3, 0.42],
  berlin: ['#6a8ac0', 0.12, '#0a0a24', 0.4, 0.56],
  moscow: ['#d8e0e8', 0.14, '#2a3a3a', 0.2, 0.36],
  guatemala: ['#ffcf8a', 0.18, '#5a2a2a', 0.16, 0.36],
  newyork: ['#ff9a5a', 0.2, '#1a1a3a', 0.3, 0.46],
};
function fgTexture(S, id, c) {
  const key = 'c30_fg_' + id;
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

function lightArt(S) {
  tex(S, 'c30_light', 64, 64, ({ c }) => {
    const img = c.getImageData(0, 0, 64, 64), d = img.data;
    for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) {
      const r = Math.hypot(x - 31.5, y - 31.5) / 32, a = Math.max(0, 1 - r) ** 2;
      const j = (y * 64 + x) * 4; d[j] = d[j + 1] = d[j + 2] = 255; d[j + 3] = Math.round(a * 255);
    }
    c.putImageData(img, 0, 0);
  }, true);
  // a long sun shadow for people, stretched away from the sun
  tex(S, 'c30_pshadow', 30, 14, ({ c }) => {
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

// every light in an area is in lightsFor above

function gradeTexture(S, id, w, h) {
  const key = 'c30_grade_' + id + '_' + w + 'x' + h;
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
// a shaded front face and a drop shadow: kerbs along every street, raised lawns
// and garden beds, the carpet a step above the court.
const RAISE = {
  summit: { ',': 0, '.': 2, m: 1, '=': 4, ':': 7, s: 2 },
  berlin: { ',': 0, _: 2, ':': 1, '.': 4 },
  moscow: { ',': 0, '.': 4, _: 3, ':': 7 },
  guatemala: { ',': 0, '.': 4, d: 2, ':': 8 },
  newyork: { ',': 0, _: 0, '.': 4, ':': 4, d: 1 },
};
// The sun is low in the top left: a thing H pixels tall throws its top this far.
// (In Berlin it is the moon and the floodlights, but the shadows fall the same way.)
const SUN_X = 0.55, SUN_Y = 0.3;
const SHADE = [24, 16, 48];   // shadow colour: deep blue purple, never grey

// The floor map in the summit court: a rough world, with the four rift cities marked.
const WORLD = [
  '....................................',
  '....######.....###..#########.......',
  '..##########...##..##############...',
  '..##########....##.###############..',
  '...########....######.###########...',
  '....######.....######..#########....',
  '.....####......#######..######......',
  '......###.......######...####.......',
  '.......###.....#######....##.##.....',
  '........####....#####......#..#.....',
  '........#####...####........###.....',
  '.........####...###.........#####...',
  '.........###.....##..........####...',
  '.........##......#...........##.....',
  '.........#..........................',
  '....................................',
  '...........##########.......####....',
  '....................................',
];
const CITIES = [[18, 2.6], [21.5, 2.4], [7.6, 7.4], [10.6, 3.6]];   // Berlin, Moscow, Guatemala City, New York

function paintWorldMap(R, A, E, G) {
  let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
  G.forEach((row, ty) => row.forEach((ch, tx) => { if (ch === 'm') { x0 = Math.min(x0, tx); y0 = Math.min(y0, ty); x1 = Math.max(x1, tx); y1 = Math.max(y1, ty); } }));
  if (x1 < 0) return;
  const px = x0 * T + 4, py = y0 * T + 4, w = (x1 - x0 + 1) * T - 8, h = (y1 - y0 + 1) * T - 8;
  R('#c8a24a', px - 3, py - 3, w + 6, h + 6); R('#8a6a2a', px - 1, py - 1, w + 2, h + 2);   // a brass frame
  const cw = w / WORLD[0].length, ch = h / WORLD.length;
  for (let j = 0; j < WORLD.length; j++) for (let i = 0; i < WORLD[0].length; i++) {
    const land = WORLD[j][i] === '#', x = px + i * cw, y = py + j * ch;
    const base = land ? (j < 2 || j > 15 ? '#e8ecf0' : j > 7 && j < 12 && i < 20 ? '#4e9a4a' : '#8aa85a') : '#2a5a8a';
    for (let q = 0; q < 2; q++) for (let p = 0; p < 2; p++) {   // each cell is four little stones
      const c2 = sh(base, hash(i * 2 + p, j * 2 + q, 7) * 0.5 - 0.25);
      R(c2, x + p * cw / 2, y + q * ch / 2, cw / 2 - 1, ch / 2 - 1); R(sh(c2, 0.6), x + p * cw / 2, y + q * ch / 2, cw / 2 - 1, 1);
    }
  }
  A('#ffffff', 0.08, px, py + h * 0.48, w, 1);   // the equator, inlaid in silver
  for (const [ci, cj] of CITIES) {
    const x = px + ci * cw, y = py + cj * ch;
    E('#b08aff', x, y, 4, 3, 0.35); R('#e8d8ff', x - 1, y - 1, 3, 3); R('#ffffff', x, y, 1, 1);
  }
}

function paintGround(S, id, c) {
  const key = 'c30_ground_' + id;
  if (S.textures.exists(key)) return key;
  const rows = S.world.areas[id].map, look = GROUND[id], raise = RAISE[id];
  const w = rows[0].length * T, h = rows.length * T;
  // which ground each tile really is (things stand on the ground to their left)
  const G = rows.map(row => [...row].map((ch, tx) => { for (let k = tx - 1; !look[ch] && k >= 0; k--) ch = row[k]; return look[ch] ? ch : '.'; }));
  const height = (tx, ty) => { const r = G[Math.max(0, Math.min(G.length - 1, ty))]; const v = raise[r[Math.max(0, Math.min(r.length - 1, tx))]]; return v === undefined ? 0 : v; };
  tex(S, key, w, h, ({ R, A, E, c: ctx }) => {
    rows.forEach((row, ty) => { for (let tx = 0; tx < row.length; tx++) paintTile(R, A, G[ty][tx], look, tx, ty, rows); });
    if (look.m && look.m[1] === 'mosaic') paintWorldMap(R, A, E, G);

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
        A('#1a1030', 0.3, x, fy + dh, T, 1); A('#1a1030', 0.16, x, fy + dh + 1, T, 2);
      }
      if (hU !== null && hA > hU) R(sh(col, 0.9), x, y, T, 1);                  // the far lip catches the sun
      if (hL !== null && hA > hL) R(sh(col, 0.7), x, y, 1, T);                  // lit left side
      if (hR !== null && hA > hR) { R(sh(col, -0.6), x + T - 1, y, 1, T); A('#1a1030', 0.22, x + T, y + 2, Math.min(6, (hA - hR) * 0.8 + 1), T); }   // shaded right side, drop shadow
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
      if (o && o.if) continue;   // things that only appear later throw their shadow when they come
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
    for (const [, x, y, ww, hh] of c.walls || []) { A('#1a1030', 0.4, x * T, (y + hh) * T, ww * T, 1); A('#1a1030', 0.2, x * T, (y + hh) * T + 1, ww * T, 2); }
    for (const [k, x, y, o] of c.decor || []) {
      if (o && (o.flat || o.if)) continue;
      const iw = S.textures.get(k).getSourceImage().width;
      E('#1a1030', x * T + 8 + 2, y * T + 15, iw * 0.4, 2.5, 0.35);
    }
  }, true);
  return key;
}

// ---------------------------------------------------------------- walls

// kind: [height of the front face, face colour, top colour]
const WALLS = {
  railing: [10, '#8a8478', '#c8c0b0'],
  berlinwall: [24, '#d8d4c8', '#b8b4aa'],
  flats: [30, '#9a9890', '#6a6a6a'],
  westhouse: [28, '#d8c49a', '#7a4a3a'],
  ochre: [26, '#e0b04a', '#4a7a5a'],
  govt: [28, '#e8e4dc', '#8a8a86'],
  colonial: [20, '#5a8ac0', '#b8503a'],
  brick: [40, '#9a4a36', '#4a4246'],
  glass: [46, '#3a6a8a', '#5a6a76'],
};
const PASTEL = ['#5a8ac0', '#e8c060', '#d88aa0', '#7ab0a0', '#e89a5a', '#f0e8d0'];
const TAG = ['#e83a5a', '#f2b134', '#3ac0e0', '#7ae05a', '#b05ae0', '#ffffff', '#ff7a3a'];

function wallTexture(S, kind, ww, hh, seed) {
  let [rise, face, top] = WALLS[kind];
  if (kind === 'colonial') face = PASTEL[seed % PASTEL.length];
  if (kind === 'westhouse') face = ['#d8c49a', '#c8a888', '#e0d4b0', '#b8b098'][seed % 4];
  const key = `c30_w_${kind}_${ww}x${hh}_${seed}`;
  if (S.textures.exists(key)) return key;
  const w = ww * T, d = hh * T;
  const n = (i, j = 0) => hash(i + seed * 13, j, 4);
  const lit = (x, y) => { if (y < d + 14) (WIN[key] = WIN[key] || []).push([x, y]); };   // lower windows are often hidden by the wall in front
  tex(S, key, w, d + rise, p => {
    const { R, A, E } = p;
    // the top face
    R(top, 0, 0, w, d); R(sh(top, 0.9), 0, 0, w, 1); R(sh(top, 0.6), 0, 0, 1, d); R(sh(top, -0.9), w - 2, 0, 2, d);
    for (let i = 0; i < w * d / 14; i++) R(sh(top, n(i) - 0.5), n(i, 1) * (w - 2), n(i, 2) * (d - 2), 2, 1);
    // the front face, darker to the right and at the foot
    R(face, 0, d, w, rise); A('#1a1030', 0.35, 0, d, w, 2); A('#1a1030', 0.3, 0, d + rise - 3, w, 3);
    A('#1a1030', 0.2, w - Math.min(10, w >> 2), d, Math.min(10, w >> 2), rise); R(sh(face, 0.8), 0, d, 1, rise);
    const windows = (y, step, wh, ww2, chance, glass = '#2a3a5a', frame = '#f4ecd8', x0 = 5) => {
      for (let x = x0; x + ww2 <= w - 3; x += step) {
        const on = n(x, y + 7) < chance;
        R(sh(face, -1.3), x - 1, y - 1, ww2 + 2, wh + 2); R(on ? '#ffd98a' : glass, x, y, ww2, wh);
        if (on) { lit(x + ww2 / 2, y + wh / 2); R('#fff4c8', x, y, ww2, 1); } else A('#ffffff', 0.25, x, y, 1, wh);
        if (ww2 > 4) R(frame, x + (ww2 >> 1), y, 1, wh);
        R(sh(face, 0.9), x - 1, y + wh + 1, ww2 + 2, 1);
      }
    };
    if (kind === 'railing') {
      // a stone base with an iron railing and gilt tips
      R(sh(top, -0.3), 0, d - 3, w, 3);
      for (let x = 1; x < w; x += 3) { R('#1e1a24', x, d - 8, 1, 8); R('#d8b048', x, d - 9, 1, 1); }
      R('#1e1a24', 0, d - 7, w, 1); R('#1e1a24', 0, d - 3, w, 1);
      for (let y = d + 2; y < d + rise; y += 4) R(sh(face, -0.5), 0, y, w, 1);
      return;
    }
    if (kind === 'berlinwall') {
      // L-shaped concrete slabs with a round pipe along the top. The West side faces us,
      // covered in paint. The East side was kept bare.
      R('#c8c4ba', 0, 0, w, d); R('#e8e4da', 0, d - 6, w, 4); R('#f4f0e6', 0, d - 6, w, 1); R('#8a867c', 0, d - 2, w, 2);   // the pipe
      for (let x = 0; x < w; x += 19) { R(sh(face, -0.6), x, d, 1, rise); R(sh(face, 0.5), x + 1, d, 1, rise); }           // slab joints
      for (let i = 0; i < w * rise / 9; i++) {   // drips of spray paint and shapes, not words
        const x = n(i, 30) * w, y = d + 3 + n(i, 31) * (rise - 6), col = TAG[(i + seed) % TAG.length];
        if (n(i, 32) < 0.5) E(col, x, y, 2 + n(i, 33) * 5, 1.5 + n(i, 34) * 3, 0.85);
        else { R(col, x, y, 1 + (n(i, 35) * 7 | 0), 1); if (n(i, 36) < 0.3) R(col, x + 1, y + 1, 1, 3); }
      }
      for (let x = 6; x < w - 10; x += 23 + (n(x, 40) * 10 | 0)) {   // big bubble shapes and a heart now and then
        const col = TAG[(x + seed) % TAG.length];
        E(sh(col, -0.8), x + 5, d + rise / 2 + 1, 6, 5); E(col, x + 4, d + rise / 2, 6, 5); E(sh(col, 0.9), x + 2, d + rise / 2 - 2, 2, 1.5);
        if (n(x, 41) < 0.3) { E('#e83a5a', x + 14, d + 8, 2, 2); E('#e83a5a', x + 17, d + 8, 2, 2); R('#e83a5a', x + 13, d + 9, 6, 2); R('#e83a5a', x + 15, d + 11, 2, 2); }
      }
      A('#1a1030', 0.35, 0, d + rise - 4, w, 4);
      return;
    }
    if (kind === 'flats') {
      // East Berlin panel blocks: grey concrete in a grid, small windows, a flat roof with vents
      for (let x = 6; x < w - 6; x += 22) { R(sh(top, -0.7), x, 4, 6, 5); R(sh(top, 0.6), x, 4, 6, 1); }
      for (let y = d + 1; y < d + rise; y += 9) R(sh(face, -0.5), 0, y, w, 1);
      for (let x = 0; x < w; x += 12) R(sh(face, -0.4), x, d, 1, rise);
      windows(d + 3, 12, 5, 6, 0.45, '#2a3048', '#c8c4bc', 4); windows(d + 12, 12, 5, 6, 0.4, '#2a3048', '#c8c4bc', 4); windows(d + 21, 12, 5, 6, 0.3, '#2a3048', '#c8c4bc', 4);
      for (let x = 10; x < w - 6; x += 24) { R('#5a5a58', x - 2, d + 9, 10, 1); R('#5a5a58', x - 2, d + 18, 10, 1); }   // balconies
      return;
    }
    if (kind === 'westhouse') {
      // old Berlin houses: a pitched roof, a cornice, tall windows and a shop at street level
      for (let y = 1; y < d - 1; y += 3) R(sh(top, y % 6 ? 0.2 : -0.3), 0, y, w, 2);
      R(sh(top, -1.2), 0, d - 2, w, 2);
      R(sh(face, 1), 0, d + 1, w, 2); R(sh(face, -0.8), 0, d + 3, w, 1);   // the cornice
      windows(d + 6, 11, 8, 5, 0.6, '#2a2a40', '#f4ecd8', 4);
      R(sh(face, -0.6), 0, d + 16, w, 1);
      for (let x = 4; x + 14 < w; x += 26) {   // shop windows with striped awnings
        R('#ffd98a', x, d + rise - 9, 12, 8); lit(x + 6, d + rise - 5); R('#3a2a1a', x + 6, d + rise - 9, 1, 8);
        for (let k = 0; k < 14; k++) R(k % 4 < 2 ? '#c43a3a' : '#f4ecd8', x - 1 + k, d + rise - 12, 1, 3);
      }
      return;
    }
    if (kind === 'ochre') {
      // Moscow classical: yellow walls, white columns and cornices, a green tin roof
      for (let x = 0; x < w; x += 4) R(sh(top, x % 8 ? 0.2 : -0.4), x, 0, 1, d);
      R('#f4ecdc', 0, d, w, 3); R(sh(face, -0.7), 0, d + 3, w, 1);
      for (let x = 3; x < w - 2; x += 14) { R('#f4ecdc', x, d + 4, 3, rise - 6); R('#c8c0b0', x + 2, d + 4, 1, rise - 6); }   // pilasters
      windows(d + 7, 14, 8, 5, 0.25, '#3a4048', '#f4ecdc', 9);
      R('#f4ecdc', 0, d + rise - 5, w, 2);
      return;
    }
    if (kind === 'govt') {
      // a big white government building: a parapet, rows of windows, a columned porch
      R(sh(top, -1), 3, 3, w - 6, 1); R(sh(top, -1), 3, 3, 1, d - 6); R(sh(top, 0.8), 3, d - 3, w - 6, 1);
      for (let y = d + 6; y < d + rise; y += 7) R(sh(face, -0.3), 0, y, w, 1);
      windows(d + 3, 9, 5, 5, 0.25, '#4a5868', '#ffffff', 4); windows(d + 11, 9, 5, 5, 0.2, '#4a5868', '#ffffff', 4);
      const cx = w >> 1;
      R(sh(face, 0.6), cx - 30, d + 17, 60, 2);
      for (let x = cx - 28; x <= cx + 26; x += 9) { R('#ffffff', x, d + 19, 3, rise - 21); R('#c8c4bc', x + 2, d + 19, 1, rise - 21); }
      R('#2a2a34', cx - 4, d + rise - 9, 9, 9);
      return;
    }
    if (kind === 'colonial') {
      // Spanish colonial: a red tile roof, a painted arcade, iron grilles on the windows
      for (let y = 1; y < d - 1; y += 3) for (let x = (y % 6 ? 0 : 2); x < w; x += 4) { R(sh(top, 0.4), x, y, 3, 2); R(sh(top, -0.9), x, y + 2, 4, 1); R(sh(top, 1.1), x, y, 1, 1); }
      R(sh(top, -1.2), 0, d - 2, w, 2);
      for (let x = 2; x + 10 < w; x += 13) {   // arches, shaded inside
        R(sh(face, -1.6), x, d + 6, 10, rise - 6); E(sh(face, -1.6), x + 5, d + 6, 5, 4);
        R(sh(face, 0.8), x - 1, d + 6, 1, rise - 6);
        if (n(x, 3) < 0.45) { R('#ffd98a', x + 3, d + 9, 4, 4); lit(x + 5, d + 11); }
        R('#2a1a1a', x + 3, d + 13, 4, 1);
      }
      R(sh(face, 1), 0, d + 2, w, 2);
      return;
    }
    if (kind === 'brick') {
      // New York brick: courses of brick, rows of windows, a black fire escape
      for (let y = d + 1; y < d + rise; y += 2) for (let x = (y % 4 ? 0 : 3); x < w; x += 6) R(sh(face, n(x, y) * 0.5 - 0.35), x, y, 5, 1);
      if (w >= 48) {   // a water tower on the roof
        const tx = 10 + (seed % 3) * 8;
        R('#3a2a20', tx, 2, 1, 10); R('#3a2a20', tx + 9, 2, 1, 10);
        R('#7a5a3a', tx - 1, -1 + 2, 12, 8); R('#9a7a4a', tx - 1, 1, 12, 1); for (let k = 0; k < 12; k += 3) R('#5a3a2a', tx - 1 + k, 2, 1, 7);
      }
      windows(d + 3, 10, 6, 5, 0.45, '#2a2a3e', '#d8d0c0', 4); windows(d + 13, 10, 6, 5, 0.4, '#2a2a3e', '#d8d0c0', 4); windows(d + 23, 10, 6, 5, 0.35, '#2a2a3e', '#d8d0c0', 4);
      for (let x = 2; x + 18 < w; x += 30) {   // fire escape landings and the zigzag stair
        for (const y of [d + 10, d + 20, d + 30]) { R('#16141c', x, y, 18, 1); for (let k = 0; k < 18; k += 2) R('#16141c', x + k, y - 3, 1, 3); R('#16141c', x, y - 3, 18, 1); }
        for (let k = 0; k < 9; k++) R('#16141c', x + 4 + k, d + 11 + k, 1, 1);
      }
      R('#2a2a34', (w >> 1) - 4, d + rise - 9, 8, 9); R('#e8d8b0', (w >> 1) - 5, d + rise - 10, 10, 1);
      return;
    }
    if (kind === 'glass') {
      // a glass tower: the sky reflected, darker at the foot, steel mullions
      for (let y = 0; y < rise; y++) R(sh('#8ab0d0', -y / rise * 1.4), 0, d + y, w, 1);
      for (let x = 0; x < w; x += 6) R('#2a3440', x, d, 1, rise);
      for (let y = d + 4; y < d + rise; y += 5) R('#2a3440', 0, y, w, 1);
      for (let i = 0; i < w * rise / 150; i++) { const x = ((n(i, 21) * w / 6) | 0) * 6 + 1, y = d + 5 + ((n(i, 22) * (rise - 6) / 5) | 0) * 5; R('#ffd98a', x, y, 5, 4); lit(x + 2, y + 2); }
      A('#ffffff', 0.3, 2, d + 2, 3, rise - 4); A('#ffb070', 0.2, 0, d, w, 4);
      return;
    }
  });
  return key;
}

// ---------------------------------------------------------------- moving things

// flags of a few of the 196 nations along the Paris court
const FLAGS = [
  ['v', '#2a4aa8', '#ffffff', '#d8283a'],    // France
  ['h', '#1a1a1a', '#d8283a', '#f2c224'],    // Germany
  ['h', '#c8283a', '#ffffff', '#2a4aa8'],    // the Netherlands
  ['v', '#2a8a4a', '#ffffff', '#d8283a'],    // Italy
  ['disc', '#ffffff', '#d8283a'],            // Japan
  ['h', '#2a8a4a', '#f2c224', '#2a4aa8'],    // a green, gold and blue banner
];

function smallArt(S) {
  const t = (k, w, h, f, n) => tex(S, k, w, h, f, n);
  FLAGS.forEach((f, i) => t('c30_fl_' + i, 22, 48, ({ R }) => {
    for (let x = 3; x < 21; x++) {
      const y0 = 3 + Math.round(Math.sin(x / 2.6) * 1.2);
      for (let y = 0; y < 12; y++) {
        let col;
        if (f[0] === 'v') col = f[1 + Math.min(2, ((x - 3) / 6) | 0)];
        else if (f[0] === 'h') col = f[1 + Math.min(2, (y / 4) | 0)];
        else col = Math.hypot(x - 12, y - 6) < 3.6 ? f[2] : f[1];
        R(y === 0 ? sh(col, 0.5) : x % 5 === 0 ? sh(col, -0.3) : col, x, y0 + y, 1, 1);
      }
    }
  }));
  t('c30_perchshadow', 14, 4, ({ E }) => E('#1a1030', 7, 2, 6, 1.6, 0.4), true);
}

export function build(S, id, c) {
  smallArt(S); lightArt(S);
  const rows = S.world.areas[id].map;
  const keep = [];                       // screen things and tweens, removed on the next area
  const tween = cfg => { const t = S.tweens.add(cfg); keep.push({ destroy: () => t.remove() }); return t; };
  const later = (ms, fn) => { const e = S.time.addEvent({ delay: ms, loop: true, callback: fn }); keep.push({ destroy: () => e.remove() }); };
  const flat = (img, z) => { img.zy = z; S.layer.add(img); return img; };
  flat(S.add.image(0, 0, paintGround(S, id, c)).setOrigin(0), -5e8);

  (c.walls || []).forEach(([kind, x, y, ww, hh]) => {
    S.layer.add(S.add.image(x * T, (y + hh) * T, wallTexture(S, kind, ww, hh, (x * 7 + y * 3) % 6)).setOrigin(0, 1));
  });

  const walker = (px, py, key, horiz, to) => {   // a person walking back and forth, with walk frames and a shadow
    const img = S.add.image(px, py - 2, key).setOrigin(0.5, 1);
    S.layer.add(img);
    const shd = S.shadow(px, py - 2, 'c30_pshadow').setOrigin(7 / 30, 4 / 14);
    keep.push(shd);
    let frame = '', lastY = img.y;
    const cfg = { targets: img, duration: Math.abs(to - (horiz ? px : py)) / T * 520, yoyo: true, repeat: -1,
      onUpdate: () => {
        shd.setPosition(img.x, img.y - 1);
        const up = !horiz && img.y < lastY - 0.01, s = (walk.elapsed / 180 | 0) % 2;
        lastY = img.y;
        const f = s ? (up ? '_uw' : '_w') : (up ? '_u' : '');
        if (f !== frame) { frame = f; img.setTexture(key + f); }
      } };
    if (horiz) Object.assign(cfg, { x: to, onYoyo: () => img.setFlipX(true), onRepeat: () => img.setFlipX(false) });
    else cfg.y = to - 2;
    const walk = tween(cfg);
  };

  for (const [kind, x, y, extra] of c.moving || []) {
    const px = x * T + 8, py = y * T + 16;
    if (kind === 'smoke') for (let i = 0; i < 3; i++) {
      const p = S.add.image(px, py - 6, 'c30_puff').setAlpha(0);
      p.zy = 1e6; S.layer.add(p);
      tween({ targets: p, x: px + 18, y: py - 46, alpha: { from: 0.6, to: 0 }, scale: { from: 0.5, to: 1.6 }, duration: 3000, delay: i * 1000, repeat: -1 });
    } else if (kind === 'steam') for (let i = 0; i < 3; i++) {   // steam rising from the manholes
      const p = S.add.image(px, py - 4, 'c30_steam').setAlpha(0);
      p.zy = py + 4; S.layer.add(p);
      tween({ targets: p, x: px + 10, y: py - 40, alpha: { from: 0.55, to: 0 }, scale: { from: 0.4, to: 1.8 }, duration: 2600, delay: i * 860, repeat: -1 });
    } else if (kind === 'flag') {
      const f = S.add.image(px - 1, py - 40, 'c30_fl_' + ((extra || 0) % FLAGS.length)).setOrigin(0.1, 0);
      f.zy = py + 1; S.layer.add(f);
      tween({ targets: f, scaleX: 0.84, duration: 700 + x * 13, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    } else if (kind === 'crowd') walker(px, py, extra[0], true, extra[1] * T + 8);
    else if (kind === 'crowdv') walker(px, py, extra[0], false, extra[1] * T + 16);
    else if (kind === 'car') {   // cars and taxis driving along a road
      const img = S.add.image(px, py, extra[0]).setOrigin(0.5, 1);
      S.layer.add(img);
      tween({ targets: img, x: extra[1] * T + 8, duration: Math.abs(extra[1] - x) * 260, yoyo: true, repeat: -1, hold: 600, repeatDelay: 900,
        onYoyo: () => img.setFlipX(!img.flipX), onRepeat: () => img.setFlipX(!img.flipX) });
    } else if (kind === 'idle') {   // people who stand about, look round and shift their weight
      const img = S.add.image(px, py - 2, extra[0]).setOrigin(0.5, 1);
      S.layer.add(img);
      keep.push(S.shadow(px, py - 3, 'c30_pshadow').setOrigin(7 / 30, 4 / 14));
      tween({ targets: img, scaleY: 0.97, duration: 900 + hash(x, y, 5) * 600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      tween({ targets: img, duration: 2600 + hash(x, y, 6) * 2400, repeat: -1, onRepeat: () => img.setFlipX(!img.flipX) });
    } else if (kind === 'perch') {   // Berliners standing on top of the Wall, cheering
      const top = py - WALLS.berlinwall[0] - 2;
      const s = S.add.image(px + 2, top + 1, 'c30_perchshadow'); s.zy = py + 0.5; S.layer.add(s);
      const img = S.add.image(px, top, extra[0]).setOrigin(0.5, 1); img.zy = py + 0.6; S.layer.add(img);
      tween({ targets: img, y: top - 3, duration: 300 + hash(x, y, 7) * 200, yoyo: true, repeat: -1, repeatDelay: 600 + hash(x, y, 8) * 1600, ease: 'Quad.easeOut' });
      tween({ targets: img, duration: 1800 + hash(x, y, 9) * 1800, repeat: -1, onRepeat: () => img.setFlipX(!img.flipX) });
    } else if (kind === 'beam') {   // a searchlight from a watchtower sweeping the death strip
      const b = S.add.image(px, py - 86, 'c30_beam').setOrigin(0.5, 0).setBlendMode('ADD').setAlpha(0.8);
      S.topLayer.add(b); keep.push(b);
      b.angle = -40;
      tween({ targets: b, angle: 40, duration: 5200 + hash(x, y, 2) * 2000, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    } else if (kind === 'sparks') {   // hammers and chisels chipping at the Wall
      later(900 + hash(x, y, 3) * 900, () => {
        for (let i = 0; i < 5; i++) {
          const s = S.add.image(px + (hash(i, x, 4) - 0.5) * 10, py - 18, 'c30_spark').setBlendMode('ADD');
          s.zy = py + 1; S.layer.add(s);
          S.tweens.add({ targets: s, x: s.x + (hash(i, y, 5) - 0.5) * 26, y: s.y + 4 + hash(i, y, 6) * 12, alpha: 0, duration: 380, onComplete: () => s.destroy() });
        }
        const chip = S.add.image(px, py - 16, 'c30_chips'); chip.zy = py + 1; S.layer.add(chip);
        S.tweens.add({ targets: chip, y: py - 2, alpha: 0, duration: 520, ease: 'Quad.easeIn', onComplete: () => chip.destroy() });
      });
    } else if (kind === 'leaves') for (let i = 0; i < 6; i++) {   // leaves drifting down
      const l = S.add.image(px + hash(i, 1) * 60 - 30, py - 50, 'c30_leaf'); l.zy = 1e6; S.layer.add(l);
      tween({ targets: l, x: l.x + 30 + hash(i, 3) * 20, y: py + 10 + hash(i, 2) * 30, angle: 300, alpha: { from: 1, to: 0 }, duration: 4200 + i * 150, delay: i * 640, repeat: -1 });
    } else if (kind === 'fountain') for (let i = 0; i < 9; i++) {
      const d = S.add.rectangle(px, py - 18, 1, 2, 0xe8f6ff); d.zy = py + 2; S.layer.add(d);
      tween({ targets: d, x: px + (i - 4) * 4, duration: 700, delay: i * 80, repeat: -1 });
      tween({ targets: d, y: py - 36, duration: 350, delay: i * 80, yoyo: true, repeat: -1, ease: 'Quad.easeOut' });
    }
  }

  // what hangs overhead goes over everyone
  flat(S.add.image(0, 0, fgTexture(S, id, c)).setOrigin(0), 1e7);

  // dusk falls first, then the lamps, floodlights, candles and windows cut through it
  const [dc, da] = DUSK[id];
  keep.push(S.add.rectangle(0, 16, W, H - 31, dc, da).setOrigin(0).setDepth(49));
  const k = LIGHT[id];
  for (const [x, y, r, col, fl] of lightsFor(S, id, c)) {
    const g = S.add.image(x, y, 'c30_light').setBlendMode('ADD').setTint(col).setAlpha(k).setScale(r / 32);
    S.topLayer.add(g); keep.push(g);
    if (fl) tween({ targets: g, alpha: k * 0.7, scale: r / 32 * 0.9, duration: 140 + hash(x, y, 3) * 120, yoyo: true, repeat: -1 });
    else tween({ targets: g, alpha: k * 0.85, duration: 1600 + hash(x, y, 4) * 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }

  // the colour grade for the hour and the mood of the place
  keep.push(S.add.image(0, 16, gradeTexture(S, id, W, H - 31)).setOrigin(0).setDepth(62));
  if (S.gate) S.gate.img.setTexture('c30_glow').setScale(1);
  return keep;
}

// exported for the preview tool and tests
export { GROUND, WALLS, FG, GRADE, LIGHT, DUSK, paintGround, wallTexture, smallArt, lightArt, fgTexture, lightsFor, gradeTexture };

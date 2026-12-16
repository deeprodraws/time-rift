// Chapter 30's boss, the Rift Storm, the last rift of Time Rift. A storm wrapped
// round a cracked globe shell, hanging over the curve of a huge globe. It speaks
// in news headlines (the torn ticker ribbon round its shell) and grows louder
// the longer it is ignored.
//  1 The shell: one big storm that holds everything together. Rain drops, waves
//    that roll out across the globe, and bolts. Break the shell.
//  2 The lid comes off: the shell splits into three fragment storms spread over
//    the globe (ember, tide and market). Each grows bigger and faster every
//    second it is left alone, and one at full size bursts and heals the others.
//    Static fragments jam your shots for a moment.
//  3 The fragments pull back into the core and three pledge anchors light up.
//    Standing at an anchor slows the core, but an anchor nobody visits goes out.
// The fight itself, and how it scales for 1 to 4 players, is explained at
// "the fight" below.
//
// History used (Stearns ch30, chapter30-text.txt):
//   Soviet rule "had kept a lid on hosts of potential internal disputes. When it
//     collapsed, the lid came off" (lines 790-793)
//   NATO intervened in Bosnia only "After long hesitation" (lines 816-817), and
//     in Rwanda "there was no decisive outside intervention" (lines 886-888)
//   storms, hurricanes and typhoons became more extreme, melting ice raised sea
//     levels (lines 1460-1462, 1478-1481)
//   the Paris climate pact: 196 nations, a 1.5 degree limit, each country
//     pledged targets, and "No enforcement mechanisms were established"
//     (lines 1493-1497)
//   technology used to track ordinary citizens, censorship of media (lines
//     1279-1281), for the static fragments
//   the headlines each fragment shouts are listed with their lines at HEAD
// Design: docs/boss-designs/ch30.md (on the boss-designs branch).

import { W, H } from '../../config.js';
import { rect, poly, oval, blob, stroke, rnd, wash, cloud, onto, mix } from '../../core/anime.js';
import { txt, burst, floatText } from '../../core/ui.js';
import { sfx } from '../../core/sfx.js';

const AREA = { top: 112, bottom: 252 };
// The globe floor: a huge sphere seen from above. Its far horizon curves across
// the top of the screen, and the storm hangs over it.
const GLOBE = { x: 240, y: 214, rx: 300, ry: 154 };
const BOSS = { x: 240, y: 70 };            // the shell's centre on screen
const STORM_W = 168, STORM_H = 124, STORM_CX = 84, STORM_CY = 52;
// Where the fragments land when the lid comes off, and the anchors of phase 3.
const FRAGS = [
  { x: 92, y: 168, kind: 'ember' },
  { x: 388, y: 160, kind: 'tide' },
  { x: 240, y: 226, kind: 'market' },
];
const ANCHORS = [{ x: 96, y: 190 }, { x: 384, y: 190 }, { x: 240, y: 238 }];

// fragment colours: ember red, tide blue, market gold, and the static look
const EMBER = ['#5a0e14', '#b0262a', '#ff5a3a', '#ffb07a'];
const TIDE = ['#0c3058', '#1a74b8', '#4ac4f0', '#d4f6ff'];
const GOLD = ['#5a3a08', '#b07a14', '#f2c040', '#fff0b0'];
const PLEDGE = ['#163a2a', '#2e8a5a', '#7ef0b0', '#e8fff0'];
const RIFT = '#d070ff', RIFT_HOT = '#f6dcff';

// ---------------------------------------------------------------- the globe

// A smooth value noise, so land and seas are made-up shapes, not real maps.
function hash2(x, y, s) {
  let h = (x * 374761393 + y * 668265263 + s * 2147483647) | 0;
  h = (h ^ (h >>> 13)) * 1274126177 | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function noise(x, y, s) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = hash2(xi, yi, s), b = hash2(xi + 1, yi, s), c = hash2(xi, yi + 1, s), d = hash2(xi + 1, yi + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
const fbm = (x, y, s) => noise(x, y, s) * 0.55 + noise(x * 2.1, y * 2.1, s + 7) * 0.3 + noise(x * 4.3, y * 4.3, s + 13) * 0.15;

// Where a screen point lies on the globe: its facing (nz), latitude and longitude.
function onGlobe(x, y) {
  const nx = (x - GLOBE.x) / GLOBE.rx, ny = (y - GLOBE.y) / GLOBE.ry, q = 1 - nx * nx - ny * ny;
  if (q <= 0) return null;
  const nz = Math.sqrt(q);
  // tip the globe toward us a little so the horizon reads as the far side
  const t = 0.5, yy = ny * Math.cos(t) - nz * Math.sin(t), zz = ny * Math.sin(t) + nz * Math.cos(t);
  return { nx, ny, nz, lat: Math.asin(Math.max(-1, Math.min(1, -yy))), lon: Math.atan2(nx, zz) };
}
const LAND = 0.535;
const height = g => fbm(g.lon * 3.1 + 3, g.lat * 3.4 + 1, 6) + 0.1 * Math.cos(g.lon * 5 + 1) * Math.cos(g.lat * 4);
const isLand = (x, y) => { const g = onGlobe(x, y); return !!g && height(g) > LAND; };

// The cities the routes join: each sits on the nearest land to its spot.
function snapLand(x, y) {
  for (let r = 0; r < 40; r += 2) for (let a = 0; a < 6.28; a += 0.4) {
    const px = Math.round(x + Math.cos(a) * r), py = Math.round(y + Math.sin(a) * r * 0.6);
    if (isLand(px, py)) return [px, py];
  }
  return [x, y];
}
const CITY_SPOTS = [[40, 150], [120, 132], [196, 150], [292, 140], [370, 128], [446, 150], [70, 222], [168, 196], [262, 190], [338, 214], [430, 232], [132, 258], [214, 252], [312, 258], [404, 192]];
let CITIES = null;
function cities() { return CITIES || (CITIES = CITY_SPOTS.map(([x, y]) => snapLand(x, y))); }
const LINKS = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [0, 6], [6, 7], [7, 8], [8, 9], [9, 14], [14, 5], [9, 10], [6, 11], [11, 12], [12, 13], [13, 10], [2, 7], [8, 3]];
// A route arcs a little away from the globe's centre, like a flight path.
function routePts(i) {
  const C = cities(), [a, b] = LINKS[i], [ax, ay] = C[a], [bx, by] = C[b];
  const mx = (ax + bx) / 2, my = (ay + by) / 2, d = Math.hypot(bx - ax, by - ay);
  const lift = -d * 0.16, pts = [];
  for (let k = 0; k <= 24; k++) {
    const t = k / 24, s = 4 * t * (1 - t);
    pts.push([ax + (bx - ax) * t, ay + (by - ay) * t + lift * s * (my < GLOBE.y ? 1 : 0.7)]);
  }
  return pts;
}

// The three great cracks: one from under the storm down each way, so the globe
// reads as three plates, like the three fragments.
const CRACKS = [
  { from: [226, 66], dir: 2.3, len: 170, seed: 3 },
  { from: [254, 66], dir: 0.8, len: 180, seed: 5 },
  { from: [240, 70], dir: 1.62, len: 120, seed: 8 },
];
function crackPts(k) {
  const C = CRACKS[k], r = rnd(C.seed), pts = [C.from.slice()];
  let [x, y] = C.from, a = C.dir;
  for (let s = 0; s < C.len; s += 6) { a += (r() - 0.5) * 0.7; x += Math.cos(a) * 6; y += Math.sin(a) * 6 * 0.7; pts.push([x, y]); }
  return pts;
}

const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]].map(r => r.map(v => v / 16 - 0.5));
const rgbOf = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const lerp3 = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

// The sky: deep dark with static in it, torn seams of light far off, and bits
// of broken globe drifting past.
function paintSky(c) {
  wash(c, ['#040208', '#0a0616', '#120a24', '#1c1034', '#24143e'], 0, 150);
  const r = rnd(21);
  // far nebula smears, violet and teal, very faint
  for (const [x, y, rx, ry, col] of [[70, 50, 90, 30, '#3a1a5a'], [410, 40, 100, 34, '#16324a'], [250, 22, 140, 18, '#2a1244']]) {
    for (let i = 8; i >= 1; i--) { c.globalAlpha = 0.05; oval(c, col, x, y, rx * i / 8, ry * i / 8); }
  }
  c.globalAlpha = 1;
  // static grain: the sky hisses
  for (let i = 0; i < 2600; i++) {
    const x = r() * W, y = r() * 150, v = r();
    c.globalAlpha = 0.08 + v * 0.22;
    rect(c, v > 0.8 ? '#c8c0dc' : v > 0.4 ? '#6a6088' : '#3a3454', x, y, 1, 1);
  }
  // horizontal glitch bands, as on a screen losing signal
  for (const [y, h, x0, x1] of [[34, 2, 0, 190], [52, 1, 300, 480], [88, 3, 0, 120], [104, 1, 380, 480], [18, 1, 120, 360]]) {
    c.globalAlpha = 0.18; rect(c, '#9a8ac8', x0, y, x1 - x0, h);
    c.globalAlpha = 0.35;
    for (let x = x0; x < x1; x += 2 + r() * 6) rect(c, r() > 0.5 ? '#e8e0ff' : '#6a5a9a', x, y, 1 + r() * 4, h);
  }
  c.globalAlpha = 1;
  // far rifts: thin torn seams of white-violet light
  for (const [x, y, len, s] of [[44, 26, 46, 2], [440, 60, 40, 6], [160, 14, 26, 9], [342, 18, 30, 4]]) {
    const q = rnd(s), pts = [];
    let px = x, py = y;
    for (let k = 0; k < len; k += 4) { pts.push([px, py]); px += (q() - 0.5) * 5; py += 4; }
    for (let i = 4; i >= 1; i--) { c.globalAlpha = 0.05; for (const [qx, qy] of pts) oval(c, RIFT, qx, qy, i * 2.2, i * 1.6); }
    c.globalAlpha = 0.8; stroke(c, RIFT, pts, 2, 1);
    c.globalAlpha = 1; stroke(c, RIFT_HOT, pts, 1);
  }
  // bits of broken shell drifting in the dark, lit on one edge
  for (const [x, y, s, a] of [[26, 104, 1.1, 0.2], [460, 96, 0.9, 2.4], [112, 40, 0.6, 1.2], [372, 32, 0.7, 4.1], [470, 18, 0.5, 0.7], [8, 60, 0.5, 3]]) {
    const pts = [], q = rnd((x + y) | 0);
    for (let k = 0; k < 6; k++) { const ang = a + k * 1.05 + (q() - 0.5) * 0.5, rr = (6 + q() * 5) * s; pts.push([x + Math.cos(ang) * rr, y + Math.sin(ang) * rr * 0.8]); }
    poly(c, '#141c2e', pts);
    onto(c, () => { oval(c, '#2a4a52', x - 2 * s, y - 2 * s, 5 * s, 4 * s); rect(c, '#5a8a8a', x - 4 * s, y - 5 * s, 6 * s, 1); });
    stroke(c, '#8a7ac0', [pts[0], pts[1]], 1);
  }
}

// The globe floor, shaded as a sphere: dark seas, slate-teal land, faint grid
// lines, then the routes, the cities and the cracks on top.
function paintGlobe(c) {
  paintSky(c);
  // the atmosphere: a cool halo round the globe's edge
  for (let i = 10; i >= 1; i--) { c.globalAlpha = 0.045; oval(c, i > 5 ? '#4a3a9a' : '#3ab0c8', GLOBE.x, GLOBE.y, GLOBE.rx + i * 3, GLOBE.ry + i * 3); }
  c.globalAlpha = 1;
  const img = c.getImageData(0, 0, W, H), d = img.data;
  const SEA0 = rgbOf('#060c1e'), SEA1 = rgbOf('#12264a'), SEA2 = rgbOf('#1c3a64');
  const LAND0 = rgbOf('#0e1c20'), LAND1 = rgbOf('#243e42'), LAND2 = rgbOf('#3c5c5a');
  const COAST = rgbOf('#6ab8b0'), RIM = rgbOf('#5ad0e8'), GRID = rgbOf('#3a6a9a');
  const y0 = Math.max(0, Math.floor(GLOBE.y - GLOBE.ry));
  for (let y = y0; y < H; y++) for (let x = 0; x < W; x++) {
    const g = onGlobe(x + 0.5, y + 0.5);
    if (!g) continue;
    const dith = BAYER[y & 3][x & 3];
    // light from straight above and a little from the storm's side
    let lit = Math.pow(g.nz, 0.55) * 0.85 + 0.15 * (0.5 - g.ny * 0.5);
    lit = Math.max(0, Math.min(1, Math.floor(lit * 7 + dith * 0.9 + 0.5) / 7));
    const e = height(g);
    let col;
    if (e > LAND) {
      const hi = Math.min(1, (e - LAND) * 6);
      col = lit < 0.5 ? lerp3(LAND0, LAND1, lit * 2) : lerp3(LAND1, LAND2, (lit - 0.5) * 2);
      // hills: lit on the slopes that face the storm light, shaded behind
      const g2 = onGlobe(x - 1.5, y - 2.5), slope = g2 ? (e - height(g2)) * 40 : 0;
      const sl = Math.max(-1, Math.min(1, Math.round(slope * 2 + dith) / 2));
      if (sl > 0) col = lerp3(col, rgbOf('#6a8e84'), sl * 0.45 * (0.4 + lit));
      else if (sl < 0) col = lerp3(col, LAND0, -sl * 0.5);
      if (hi > 0.7 && ((x + y * 3) % 5) === 0) col = lerp3(col, rgbOf('#8aa89a'), 0.35);   // high ground speckle
      if (e < LAND + 0.012) col = lerp3(col, COAST, 0.55 * lit + 0.15);       // a lit coast line
    } else {
      const deep = Math.min(1, (LAND - e) * 5);
      col = lit < 0.5 ? lerp3(SEA0, SEA1, lit * 2) : lerp3(SEA1, SEA2, (lit - 0.5) * 2);
      if (deep < 0.08) col = lerp3(col, rgbOf('#2a5a7a'), 0.6);                 // shallows
      else if (deep < 0.2 && ((x + (y >> 1)) & 1)) col = lerp3(col, rgbOf('#22486a'), 0.5);
    }
    // faint latitude and longitude lines, every 15 degrees
    const la = g.lat / (Math.PI / 6), lo = g.lon / (Math.PI / 6);
    const gl = Math.min(Math.abs(la - Math.round(la)), Math.abs(lo - Math.round(lo)) * Math.max(0.3, Math.cos(g.lat)));
    if (gl < 0.014) col = lerp3(col, GRID, 0.16);
    // the far edge glows with the atmosphere
    if (g.nz < 0.3) col = lerp3(col, RIM, (0.3 - g.nz) / 0.3 * 0.55);
    // under the storm the globe takes its violet light
    const sd = Math.hypot((x - BOSS.x) / 150, (y - 66) / 50);
    if (sd < 1) col = lerp3(col, [70, 40, 110], (1 - sd) * 0.35);
    const i = (y * W + x) * 4;
    d[i] = col[0]; d[i + 1] = col[1]; d[i + 2] = col[2]; d[i + 3] = 255;
  }
  c.putImageData(img, 0, 0);
  // a soft dark at the near corners, as the globe curves away below us
  for (const [x, y] of [[-30, H + 30], [W + 30, H + 30]]) for (let i = 6; i >= 1; i--) { c.globalAlpha = 0.07; oval(c, '#030510', x, y, 30 + i * 22, 20 + i * 14); }
  c.globalAlpha = 1;
  // the bright line of the horizon
  for (let x = 0; x < W; x++) {
    const k = (x - GLOBE.x) / GLOBE.rx;
    if (Math.abs(k) >= 1) continue;
    const y = GLOBE.y - GLOBE.ry * Math.sqrt(1 - k * k);
    if (y > 150) continue;
    c.globalAlpha = 0.7; rect(c, '#8af0ff', x, y, 1, 1);
    c.globalAlpha = 0.25; rect(c, '#8af0ff', x, y - 1, 1, 1);
  }
  c.globalAlpha = 1;
  paintCracks(c);
  paintRoutes(c, 0.55);
  paintCities(c);
}

function paintCracks(c) {
  for (let k = 0; k < CRACKS.length; k++) {
    const pts = crackPts(k).filter(([x, y]) => onGlobe(x, y));
    if (pts.length < 2) continue;
    const up = pts.map(([x, y]) => [x, y - 2]);
    // a glow round the split, the lit far lip, the dark gap, a hot thread inside
    for (let i = 3; i >= 1; i--) { c.globalAlpha = 0.05; stroke(c, RIFT, pts, 5 + i * 4, 2 + i); }
    c.globalAlpha = 1;
    stroke(c, '#7a86a8', up, 2, 1);
    stroke(c, '#05030a', pts, 5, 1);
    const hot = pts.slice(0, Math.ceil(pts.length * 0.7));
    stroke(c, RIFT, hot, 3, 1);
    stroke(c, RIFT_HOT, hot.slice(0, Math.ceil(hot.length * 0.5)), 1);
    // little side cracks
    const r = rnd(k + 30);
    for (let i = 2; i < pts.length - 2; i += 3) {
      const [x, y] = pts[i], a = r() * 6.28, l = 4 + r() * 8;
      stroke(c, '#05030a', [[x, y], [x + Math.cos(a) * l * 0.5, y + Math.sin(a) * l * 0.3], [x + Math.cos(a + 0.4) * l, y + Math.sin(a + 0.4) * l * 0.6]], 1);
    }
  }
}

// The trade routes, dim gold-cyan arcs. k is how bright (they light up at the win).
function paintRoutes(c, k = 0.55) {
  for (let i = 0; i < LINKS.length; i++) {
    const pts = routePts(i);
    c.globalAlpha = 0.16 * k; stroke(c, '#5ae0ff', pts, 3);
    c.globalAlpha = 0.6 * k;
    for (let j = 1; j < pts.length; j++) if (j % 2) stroke(c, '#9af4ff', [pts[j - 1], pts[j]], 1);
    c.globalAlpha = 0.35 * k;
    for (let j = 1; j < pts.length; j++) if (!(j % 2)) stroke(c, '#ffd070', [pts[j - 1], pts[j]], 1);
  }
  c.globalAlpha = 1;
}

function paintCities(c) {
  for (const [x, y] of cities()) {
    for (let i = 3; i >= 1; i--) { c.globalAlpha = 0.12; oval(c, '#ffd070', x, y, i * 2.6, i * 1.8); }
    c.globalAlpha = 1;
    rect(c, '#2a1a08', x - 2, y, 5, 2);
    rect(c, '#ffd070', x - 1, y - 1, 3, 2);
    rect(c, '#fff4d0', x, y - 1, 1, 1);
  }
}

// 12 times a second: the static flickers, a glitch band slides, and light
// pulses travel the trade routes.
function paintStatic(c, f) {
  const r = rnd(f % 24 + 1);
  for (let i = 0; i < 180; i++) {
    const x = r() * W, y = r() * 140;
    if (onGlobe(x, y)) continue;
    c.globalAlpha = 0.15 + r() * 0.35; rect(c, r() > 0.6 ? '#e8e0ff' : '#7a6aa8', x, y, 1 + (r() > 0.9 ? 2 : 0), 1);
  }
  const by = (f * 3) % 160;
  c.globalAlpha = 0.12; rect(c, '#b8a8e8', 0, by, W, 1);
  c.globalAlpha = 0.06; rect(c, '#b8a8e8', 0, by + 2, W, 2);
  for (let i = 0; i < LINKS.length; i++) {
    const pts = routePts(i), t = ((f * 0.6 + i * 7) % 30) / 30, j = Math.floor(t * (pts.length - 1));
    const [x, y] = pts[j];
    c.globalAlpha = 0.25; oval(c, '#9af4ff', x, y, 3, 2);
    c.globalAlpha = 0.9; rect(c, '#e8ffff', x, y, 2, 1);
  }
  c.globalAlpha = 1;
}

// ---------------------------------------------------------------- the storm

// A small shaded sphere with made-up land, for the shell, the shards and the core.
function sphere(c, cx, cy, rr, seed, sea = ['#0a1830', '#16305a', '#2a5488'], land = ['#16302a', '#2e5a4e', '#5a8a74']) {
  for (let y = Math.floor(cy - rr); y <= cy + rr; y++) for (let x = Math.floor(cx - rr); x <= cx + rr; x++) {
    const nx = (x + 0.5 - cx) / rr, ny = (y + 0.5 - cy) / rr, q = 1 - nx * nx - ny * ny;
    if (q <= 0) continue;
    const nz = Math.sqrt(q);
    let lit = nz * 0.6 + (-nx * 0.35 - ny * 0.45) * 0.6 + 0.25;
    lit = Math.floor(Math.max(0, Math.min(0.999, lit + BAYER[y & 3][x & 3] * 0.18)) * 3);
    const e = fbm(Math.atan2(nx, nz) * 1.8 + seed, Math.asin(-ny) * 2 + seed * 0.7, seed);
    rect(c, e > 0.54 ? land[lit] : sea[lit], x, y, 1, 1);
  }
}

// The shell's cracks: a Y from the eye splits it into three plates, and each
// plate's edge leaks its own fragment's colour.
const SHELL_ARMS = [[-1.62, EMBER, GOLD], [0.55, GOLD, TIDE], [2.6, TIDE, EMBER]];

// One lumpy puff of storm cloud: a cast shadow, the body, a lit crown, and a
// rim of rift light on the side that faces the shell.
const CL = { shade: '#120e22', body: '#2c2450', mid: '#463a74', light: '#7a6aae', rim: '#d0a8ff' };
function puff(c, x, y, rr, q, toward) {
  const lump = (ox, oy, k, col) => {
    const pts = [];
    for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28, w = 0.75 + q() * 0.4; pts.push([x + ox + Math.cos(a) * rr * k * w, y + oy + Math.sin(a) * rr * k * 0.6 * w]); }
    blob(c, col, pts);
  };
  lump(1, rr * 0.4, 1.08, CL.shade);
  lump(0, 0, 1, CL.body);
  lump(-rr * 0.14, -rr * 0.16, 0.8, CL.mid);
  if (q() < 0.45) lump(-rr * 0.3, -rr * 0.34, 0.36, CL.light);
  if (toward) { const [tx, ty] = toward, a = Math.atan2(ty - y, tx - x); rect(c, CL.rim, x + Math.cos(a) * rr * 0.8 - 2, y + Math.sin(a) * rr * 0.45, 3 + q() * 3, 1); }
}
function ring(c, cx, cy, from, to, q, front) {
  const list = [];
  for (let a = from; a < to; a += 0.2 + q() * 0.16) {
    const wob = 1 + (q() - 0.5) * 0.2, x = cx + Math.cos(a) * 70 * wob;
    list.push([x, cy + 6 + Math.sin(a) * 25 * wob + (q() - 0.5) * 6 - (x - cx) * 0.12, 9 + q() * 9]);
  }
  list.sort((a, b) => a[1] - b[1]);
  for (const [x, y, rr] of list) puff(c, x, y, rr, q, front ? null : [cx, cy]);
  if (front) for (const [x, y, rr] of list) if (q() < 0.5) rect(c, CL.rim, x - rr * 0.5, y - rr * 0.62, rr * 0.6, 1);
}

function paintStorm(c) {
  const cx = STORM_CX, cy = STORM_CY, R = 30;
  const q = rnd(30);
  // the storm's tower, heaped up dark behind everything
  cloud(c, cx + 4, cy - 26, 1.3, ['#0c0818', '#1e1838', '#3a3064'], 12);
  cloud(c, cx - 34, cy - 14, 0.75, ['#0c0818', '#1c1636', '#342c5e'], 4);
  cloud(c, cx + 40, cy - 16, 0.8, ['#0c0818', '#1c1636', '#342c5e'], 7);
  for (let i = 0; i < 14; i++) rect(c, '#6a5aa0', cx - 50 + q() * 100, cy - 44 + q() * 18, 3 + q() * 8, 1);
  // the back of the storm ring, behind the shell: dark, heavy, turning
  ring(c, cx, cy, Math.PI - 0.1, Math.PI * 2 + 0.1, q, false);
  // a halo of rift light behind the shell
  for (let i = 8; i >= 1; i--) { c.globalAlpha = 0.07; oval(c, RIFT, cx, cy, R + i * 3, R + i * 3); }
  c.globalAlpha = 1;
  // the shell
  sphere(c, cx, cy, R, 2);
  // the cracks, glowing in the fragments' colours
  for (const [a, left, right] of SHELL_ARMS) {
    const pts = [], r = rnd(((a * 10) | 0) + 50);
    let x = cx, y = cy, ang = a;
    for (let s = 0; s < R + 2; s += 3) { pts.push([x, y]); ang += (r() - 0.5) * 0.6; x += Math.cos(ang) * 3; y += Math.sin(ang) * 3; }
    const n = (dx, dy) => pts.map(([px, py]) => [px + dx, py + dy]);
    const px = -Math.sin(a), py = Math.cos(a);
    c.globalAlpha = 0.35; stroke(c, left[2], n(px * 3, py * 3), 3); stroke(c, right[2], n(-px * 3, -py * 3), 3);
    c.globalAlpha = 1; stroke(c, left[3], n(px * 2, py * 2), 1); stroke(c, right[3], n(-px * 2, -py * 2), 1);
    stroke(c, '#05030a', pts, 3, 2);
    stroke(c, RIFT_HOT, pts, 1);
  }
  // shell plates lifting at the edge: a lit rim and a dark gap on one side
  stroke(c, '#8ab0c8', [[cx - 22, cy - 20], [cx - 12, cy - 27], [cx, cy - 30]], 1);
  // the eye where the cracks meet: a torn lens of white light
  for (let i = 5; i >= 1; i--) { c.globalAlpha = 0.12; oval(c, RIFT, cx, cy, 6 + i * 2, 3 + i); }
  c.globalAlpha = 1;
  oval(c, '#2a0a3a', cx, cy, 8, 4);
  oval(c, RIFT, cx, cy, 6.5, 3);
  oval(c, RIFT_HOT, cx, cy, 4, 2);
  rect(c, '#ffffff', cx - 1, cy - 1, 3, 2);
  // the front of the ring, in front of the shell, lit from above
  ring(c, cx, cy, 0, Math.PI, q, true);
  // hurricane arms flung off each side, curling the way the storm turns
  for (const s of [-1, 1]) {
    const arm = [[cx + s * 60, cy + 22], [cx + s * 76, cy + 14], [cx + s * 82, cy], [cx + s * 78, cy - 14], [cx + s * 66, cy - 22]].map(([x, y]) => [x, y - (x - cx) * 0.12]);
    stroke(c, CL.shade, arm.map(([x, y]) => [x, y + 2]), 5, 1);
    stroke(c, CL.mid, arm, 4, 1);
    stroke(c, CL.light, arm.map(([x, y]) => [x - s, y - 1]), 1);
  }
  // the headline ribbon: a torn ticker wrapped round the shell, blocks of
  // bright type running along it, its loose end flapping in the wind
  const band = [];
  for (let k = 0; k <= 30; k++) { const t = k / 30, x = cx - 46 + t * 100, y = cy + 26 - t * 20 + Math.sin(t * 7) * 2.5; band.push([x, y]); }
  for (let k = 0; k < band.length - 1; k++) {
    const [x, y] = band[k];
    rect(c, '#1c0e24', x, y - 4, 4, 8);
    rect(c, '#3a1a3e', x, y - 4, 4, 1);
    rect(c, '#e03a4a', x, y + 3, 4, 1);
  }
  // the type: short words of blocky letters with gaps between them
  const tq = rnd(99);
  for (let k = 1, word = 0; k < band.length - 1; k++) {
    const [x, y] = band[k];
    if (word <= 0) { word = 2 + Math.floor(tq() * 4); continue; }
    word--;
    rect(c, k < 6 ? '#ffd070' : '#f2ecff', x, y - 2, 3, 1);
    rect(c, k < 6 ? '#ffd070' : '#f2ecff', x + (tq() < 0.5 ? 0 : 2), y - 1, 1, 2);
    rect(c, k < 6 ? '#ffd070' : '#f2ecff', x, y + 1, 3, 1);
  }
  // the torn tail streaming off right
  const [ex, ey] = band[band.length - 1];
  poly(c, '#1c0e24', [[ex, ey - 4], [ex + 10, ey - 9], [ex + 16, ey - 6], [ex + 8, ey - 2], [ex + 14, ey + 1], [ex, ey + 4]]);
  rect(c, '#e03a4a', ex + 2, ey + 2, 8, 1);
  // rain sheeting off the bottom of the ring, blown sideways
  for (let i = 0; i < 46; i++) {
    const x = cx - 58 + q() * 116, top = cy + 30 + q() * 6, h = 8 + q() * 28, sl = (x - cx) * 0.06;
    c.globalAlpha = 0.28 + q() * 0.3;
    stroke(c, '#6aa8e8', [[x, top], [x + sl, top + h]], 1);
    c.globalAlpha = 0.9; rect(c, '#d8f0ff', x + sl, top + h, 1, 2);
  }
  c.globalAlpha = 1;
  // a bolt forking down out of the ring
  const bolt = [[cx - 40, cy + 30], [cx - 44, cy + 44], [cx - 38, cy + 50], [cx - 46, cy + 66]];
  stroke(c, '#b8a0ff', bolt, 3); stroke(c, '#fff8d0', bolt, 1);
  stroke(c, '#fff8d0', [[cx - 38, cy + 50], [cx - 30, cy + 58]], 1);
  const bolt2 = [[cx + 46, cy + 30], [cx + 50, cy + 40], [cx + 44, cy + 46], [cx + 50, cy + 58]];
  stroke(c, '#b8a0ff', bolt2, 3); stroke(c, '#fff8d0', bolt2, 1);
}

// The core in the last phase: the three fragments pulled back in, their
// colours streaming round it into the tear.
function paintCoreFull(c) {
  const cx = 36, cy = 30;
  for (let i = 8; i >= 1; i--) { c.globalAlpha = 0.07; oval(c, RIFT, cx, cy, 10 + i * 3, 10 + i * 2.6); }
  c.globalAlpha = 1;
  [[EMBER, 0], [TIDE, 2.09], [GOLD, 4.19]].forEach(([col, a0]) => {
    const pts = [];
    for (let t = 0; t <= 1; t += 0.04) { const a = a0 + t * 3.6, rr = 32 - t * 24; pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.55]); }
    // a stream of bits, big at the tail end and thinning as it is sucked in
    c.globalAlpha = 0.55; stroke(c, col[2], pts, 2, 1); c.globalAlpha = 1;
    pts.forEach(([x, y], i) => {
      const k = 1 - i / pts.length;
      if (i % 3 !== 1) return;
      oval(c, col[1], x, y, 1 + k * 2.2, 1 + k * 1.4);
      rect(c, col[3], x - k, y - k, 1 + k, 1);
    });
    const [hx, hy] = pts[0];
    plate(c, hx, hy, 0.35, a0 | 0);
  });
  const k = (pts, col) => poly(c, col, pts.map(([x, y]) => [cx + x, cy + y]));
  k([[0, -22], [10, -5], [8, 12], [0, 23], [-9, 10], [-8, -7]], '#2a0a3a');
  k([[0, -18], [7, -4], [5, 10], [0, 19], [-6, 8], [-5, -5]], RIFT);
  k([[0, -11], [3, 0], [0, 12], [-3, 1]], RIFT_HOT);
  rect(c, '#ffffff', cx, cy - 3, 1, 6);
}

// The core left when the shell breaks: a bare torn seed of rift light with a
// few shell plates still circling it. dim is how weak it is (phase 3).
const paintCore = (dim = 0) => c => {
  const cx = 24, cy = 26;
  for (let i = 7; i >= 1; i--) { c.globalAlpha = 0.08 * (1 - dim * 0.6); oval(c, RIFT, cx, cy, 6 + i * 2.4, 9 + i * 2.4); }
  c.globalAlpha = 1;
  // the orbit ring of shell bits
  for (let a = 0; a < 6.28; a += 0.12) if (Math.sin(a * 3) > -0.2) rect(c, '#6a5aa0', cx + Math.cos(a) * 20, cy + Math.sin(a) * 7, 1, 1);
  for (const [a, s] of [[0.4, 5], [2.4, 4], [4.2, 6]]) {
    const x = cx + Math.cos(a) * 20, y = cy + Math.sin(a) * 7;
    poly(c, '#16305a', [[x - s, y], [x - s * 0.3, y - s * 0.7], [x + s, y - s * 0.3], [x + s * 0.5, y + s * 0.6]]);
    rect(c, '#5a8a74', x - s * 0.4, y - s * 0.4, s * 0.8, 1);
  }
  // the tear: a tall lens, dark rim, violet, white heart
  poly(c, '#2a0a3a', [[cx, cy - 18], [cx + 8, cy - 4], [cx + 6, cy + 10], [cx, cy + 19], [cx - 7, cy + 8], [cx - 6, cy - 6]]);
  poly(c, mix(RIFT, '#5a3a7a', dim), [[cx, cy - 14], [cx + 5, cy - 3], [cx + 4, cy + 8], [cx, cy + 15], [cx - 4, cy + 6], [cx - 4, cy - 4]]);
  poly(c, mix(RIFT_HOT, '#a080c0', dim), [[cx, cy - 8], [cx + 2, cy], [cx, cy + 9], [cx - 2, cy + 1]]);
  rect(c, '#ffffff', cx, cy - 2, 1, 4);
};

// ---------------------------------------------------------------- the fragments

// A curved plate of the shell, with a scrap of land on it: what each fragment
// storm carries in its eye.
function plate(c, x, y, s, seed) {
  const pts = [[x - 9 * s, y + 2 * s], [x - 6 * s, y - 5 * s], [x + 2 * s, y - 7 * s], [x + 9 * s, y - 3 * s], [x + 7 * s, y + 4 * s], [x - 1 * s, y + 6 * s]];
  poly(c, '#16305a', pts);
  onto(c, () => {
    oval(c, '#2a5488', x - 3 * s, y - 3 * s, 7 * s, 4 * s);
    blob(c, '#2e5a4e', [[x - 4 * s, y - 2 * s], [x + 2 * s, y - 4 * s], [x + 5 * s, y], [x, y + 3 * s]]);
    rect(c, '#5a8a74', x - 2 * s, y - 3 * s, 4 * s, 1);
  });
  stroke(c, '#c8e0f0', [pts[1], pts[2], pts[3]], 1);
  stroke(c, '#05030a', [pts[4], pts[5], pts[0]], 1);
}

// Ember: a twisting red fire cyclone that flings shards out of its top. Tall,
// narrow at the ground and spiky at the crown.
function paintEmber(c) {
  const cx = 24, [d, m, l, h] = EMBER;
  for (let i = 5; i >= 1; i--) { c.globalAlpha = 0.1; oval(c, l, cx, 40, 8 + i * 3, 4 + i * 1.5); }
  c.globalAlpha = 1;
  // smoke skirt where it touches the ground
  oval(c, '#2a0a0e', cx, 44, 13, 4); oval(c, '#5a1a14', cx - 1, 43, 9, 2.5);
  // the funnel, twisting: each row is a band of fire, narrowing to the ground
  for (let y = 8; y < 44; y++) {
    const k = (y - 8) / 36, w = 17 - k * 13, off = Math.sin(y * 0.28) * 3 * (1 - k * 0.5), x0 = cx + off - w;
    rect(c, d, x0, y, w * 2, 1);
    // spiral stripes running round it
    for (let x = 0; x < w * 2; x++) {
      const band = (x + y * 1.6) % 8;
      if (band < 3) rect(c, band < 1 ? l : m, x0 + x, y, 1, 1);
    }
    rect(c, h, x0 + w * 0.5, y, 1, 1);
  }
  // shards flung out of the crown
  for (const [x, y, a] of [[cx - 16, 6, -2.4], [cx - 6, 1, -1.8], [cx + 7, 0, -1.3], [cx + 17, 5, -0.7]]) {
    const ux = Math.cos(a), uy = Math.sin(a);
    poly(c, d, [[x - uy * 3, y + ux * 3 + 4], [x + ux * 6, y + uy * 6], [x + uy * 3, y - ux * 3 + 4]]);
    rect(c, l, x, y + 1, 2, 2); rect(c, h, x + ux * 3, y + uy * 3, 1, 1);
  }
  plate(c, cx + 1, 18, 0.8, 1);
  // sparks spat out
  for (const [x, y] of [[3, 22], [44, 18], [6, 36], [42, 34]]) { rect(c, l, x, y, 2, 2); rect(c, h, x, y, 1, 1); }
}

// Tide: a wide, flat hurricane spiral of rain and sea. Low and round.
function paintTide(c) {
  const cx = 26, cy = 24, [d, m, l, h] = TIDE;
  oval(c, d, cx, cy + 2, 25, 13);
  // spiral arms
  for (let arm = 0; arm < 3; arm++) {
    const pts = [];
    for (let t = 0; t < 1; t += 0.05) { const a = arm * 2.09 + t * 4.2, rr = 4 + t * 20; pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.5]); }
    stroke(c, m, pts, 5, 2);
    stroke(c, l, pts.map(([x, y]) => [x, y - 1]), 2, 1);
  }
  // foam on the outer edge
  for (let a = 0; a < 6.28; a += 0.35) rect(c, h, cx + Math.cos(a) * 23, cy + 2 + Math.sin(a) * 11, 2, 1);
  plate(c, cx, cy - 1, 0.7, 3);
  // the calm eye over the plate
  c.globalAlpha = 0.5; oval(c, h, cx, cy - 1, 4, 2); c.globalAlpha = 1;
  // rain streaks blowing round it
  for (const [x, y] of [[6, 12], [44, 14], [12, 36], [42, 34], [26, 6]]) { rect(c, l, x, y, 1, 4); rect(c, h, x, y + 3, 1, 1); }
}

// Market: a tall faceted crystal storm with a ring of gold orbiting it, and a
// falling jagged line cut into its face. Narrow and diamond shaped.
function paintMarket(c) {
  const cx = 22, cy = 26, [d, m, l, h] = GOLD;
  // a skirt of gold dust whirling at its foot
  oval(c, '#3a2406', cx, 48, 16, 4); oval(c, '#7a5410', cx - 1, 47, 12, 2.5);
  for (let a = 0; a < 6.28; a += 0.5) rect(c, l, cx + Math.cos(a) * 15, 48 + Math.sin(a) * 3.5, 2, 1);
  // the ring behind
  for (let a = Math.PI; a < Math.PI * 2; a += 0.08) rect(c, m, cx + Math.cos(a) * 20, cy + 4 + Math.sin(a) * 6, 2, 1);
  // the diamond body, faceted
  poly(c, d, [[cx, 1], [cx + 14, cy], [cx, 51], [cx - 14, cy]]);
  poly(c, m, [[cx, 3], [cx + 12, cy], [cx, cy + 4], [cx - 4, cy - 6]]);
  poly(c, l, [[cx, 4], [cx - 4, cy - 6], [cx - 12, cy]]);
  poly(c, '#8a5a0e', [[cx - 12, cy], [cx, cy + 4], [cx, 49]]);
  rect(c, h, cx - 2, 6, 1, 8);
  // a falling jagged line cut into the face: the market dropping
  const fall = [[cx - 9, cy - 4], [cx - 4, cy - 1], [cx - 1, cy - 4], [cx + 3, cy + 4], [cx + 6, cy + 2], [cx + 9, cy + 10]];
  stroke(c, '#2a1404', fall, 2); stroke(c, '#ff6a3a', fall.map(([x, y]) => [x, y - 1]), 1);
  plate(c, cx, cy + 12, 0.55, 5);
  // the ring in front
  for (let a = 0; a < Math.PI; a += 0.08) rect(c, l, cx + Math.cos(a) * 20, cy + 4 + Math.sin(a) * 6, 2, 1);
  for (const a of [0.6, 2.2]) { const x = cx + Math.cos(a) * 20, y = cy + 4 + Math.sin(a) * 6; oval(c, l, x, y, 2.5, 2.5); rect(c, h, x - 1, y - 1, 1, 1); }
}

// Static: a fragment the storm has jammed. A boxy cloud of screen noise with
// torn scan lines, colours split at its edges, and a zigzag aerial. It jams
// shots. Boxy, with a jagged top.
function paintStatic1(c) {
  const r = rnd(77), x0 = 6, y0 = 10, w = 38, h = 30;
  // colour split edges, red one way and cyan the other
  rect(c, '#ff3a6a', x0 - 2, y0 + 2, w, h - 4);
  rect(c, '#3af0ff', x0 + 2, y0 + 4, w, h - 4);
  rect(c, '#3a3448', x0, y0 + 3, w, h - 4);
  // the noise
  for (let y = y0 + 3; y < y0 + h - 1; y++) for (let x = x0; x < x0 + w; x++) {
    const v = r();
    if (v > 0.55) rect(c, v > 0.88 ? '#ffffff' : v > 0.72 ? '#b8b0c8' : '#6a6278', x, y, 1, 1);
  }
  // torn rows slipping sideways
  for (const [y, dx] of [[y0 + 8, 4], [y0 + 15, -3], [y0 + 22, 5]]) {
    for (let x = 0; x < w; x++) { const v = r(); rect(c, v > 0.5 ? '#e8e4f0' : '#4a4458', x0 + x + dx, y, 1, 2); }
  }
  // the jagged top
  poly(c, '#3a3448', [[x0, y0 + 4], [x0 + 6, y0 - 2], [x0 + 12, y0 + 3], [x0 + 20, y0 - 4], [x0 + 28, y0 + 2], [x0 + 34, y0 - 1], [x0 + w, y0 + 4]]);
  // the aerial, crackling
  stroke(c, '#e8e4f0', [[x0 + 20, y0 - 4], [x0 + 17, y0 - 8], [x0 + 22, y0 - 10], [x0 + 19, y0 - 14]], 1);
  rect(c, RIFT_HOT, x0 + 18, y0 - 15, 3, 2);
  // a dead eye in the middle: a hard white bar
  rect(c, '#14101c', x0 + 13, y0 + 13, 12, 5);
  rect(c, '#ffffff', x0 + 14, y0 + 14, 10, 2);
}

// The jam a static fragment puts on your shots: a crackling box over the hero.
function paintJam(c) {
  const r = rnd(9);
  for (let i = 0; i < 40; i++) rect(c, r() > 0.5 ? '#e8e4f0' : '#8a8298', r() * 20, r() * 8, 1 + (r() > 0.8 ? 2 : 0), 1);
  stroke(c, '#ff3a6a', [[0, 0], [5, 4], [10, 1], [15, 6], [20, 2]], 1);
}

// ---------------------------------------------------------------- the anchors

// A pledge anchor: a green crystal on a stone stake driven into the globe.
// Lit while someone keeps visiting it, dark and cracked when it goes out.
const ANCHOR_W = 36, ANCHOR_H = 56, RING_W = 80, RING_H = 30;
const paintAnchor = on => c => {
  const cx = 18, [d, m, l, h] = on ? PLEDGE : ['#1a1e24', '#3a4048', '#5a626a', '#8a929a'];
  if (on) for (let i = 6; i >= 1; i--) { c.globalAlpha = 0.09; oval(c, l, cx, 14, 6 + i * 2, 8 + i * 2); }
  c.globalAlpha = 1;
  // the stone plinth, two steps
  poly(c, '#22222c', [[cx - 15, 49], [cx - 11, 43], [cx + 11, 43], [cx + 15, 49], [cx + 10, 54], [cx - 10, 54]]);
  poly(c, '#44445a', [[cx - 11, 43], [cx + 11, 43], [cx + 9, 46], [cx - 9, 46]]);
  poly(c, '#30303e', [[cx - 9, 43], [cx - 7, 39], [cx + 7, 39], [cx + 9, 43]]);
  rect(c, '#5a5a72', cx - 7, 39, 14, 1);
  // the stake
  rect(c, '#34344a', cx - 4, 20, 8, 20);
  rect(c, '#5a5a72', cx - 4, 20, 2, 20);
  rect(c, '#1a1a26', cx + 3, 20, 1, 20);
  // three bands, one for each pledge kept
  for (const y of [24, 30, 36]) { rect(c, on ? m : '#2a2e34', cx - 5, y, 10, 2); rect(c, on ? l : '#4a5058', cx - 5, y, 10, 1); }
  // the crystal on top
  poly(c, d, [[cx, 0], [cx + 9, 12], [cx, 23], [cx - 9, 12]]);
  poly(c, m, [[cx, 2], [cx + 7, 12], [cx, 21], [cx - 1, 11]]);
  poly(c, l, [[cx, 2], [cx - 1, 11], [cx - 7, 12]]);
  rect(c, h, cx - 3, 6, 1, 4); rect(c, h, cx - 2, 5, 1, 1);
  if (!on) { stroke(c, '#0a0c10', [[cx - 2, 4], [cx + 1, 11], [cx - 1, 18]], 1); stroke(c, '#0a0c10', [[cx - 3, 28], [cx + 2, 33]], 1); }
};

// The ring an anchor keeps on the globe: stand inside it. Dashed when it is
// fading out.
const paintRing = on => c => {
  const cx = RING_W / 2, cy = RING_H / 2, rx = cx - 2, ry = cy - 2;
  if (on) { c.globalAlpha = 0.16; oval(c, PLEDGE[2], cx, cy, rx, ry); c.globalAlpha = 1; }
  for (let a = 0; a < 6.28; a += 0.03) {
    if (!on && Math.sin(a * 10) < 0.2) continue;
    rect(c, on ? PLEDGE[3] : '#9aa2aa', cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, on ? 1 : 2, 1);
    if (on) rect(c, PLEDGE[2], cx + Math.cos(a) * (rx - 1), cy + Math.sin(a) * (ry - 1), 1, 1);
  }
};

// ---------------------------------------------------------------- attacks

// a rain drop, falling
function paintDrop(c) {
  rect(c, '#2a5a9a', 2, 0, 2, 5);
  oval(c, '#4ab0f0', 3, 7, 2.8, 3.2);
  rect(c, '#d8f4ff', 2, 5, 1, 2);
}
// where a drop will land: a ripple ring
function paintSplash(c) {
  for (let a = 0; a < 6.28; a += 0.2) rect(c, '#7ad0ff', 8 + Math.cos(a) * 7, 3 + Math.sin(a) * 2.5, 1, 1);
}
// a wave rolling out across the globe: a curved wall of water with a foam crest
function paintWave(c) {
  // seen from above: an arc of the ring the storm sends out, its crest leading
  for (let x = 0; x < 76; x++) {
    const k = x / 75, y = 3 + Math.sin(k * Math.PI) * 9, edge = Math.min(x, 75 - x) < 4;
    c.globalAlpha = 0.22; rect(c, '#4ac4f0', x, y - 3, 1, 4); c.globalAlpha = 1;   // the water it drags behind
    const th = edge ? 3 : 6;
    rect(c, '#0c3a6a', x, y + 1, 1, th + 2);            // the dark trough behind
    rect(c, '#1a74b8', x, y + 2, 1, th);               // the face of the water
    rect(c, '#4ac4f0', x, y + th, 1, 2);               // the lit front
    if ((x * 7) % 5 < 3) rect(c, '#e8f8ff', x, y + th + 1, 1, 2);   // the foam crest
    if ((x * 13) % 9 === 0) rect(c, '#bfe8ff', x, y + th + 4, 1, 1); // spray thrown ahead
  }
}
// a bolt striking down, and its warning ring on the globe
function paintBolt(c) {
  const pts = [[8, 0], [5, 14], [10, 20], [4, 36], [9, 42], [6, 60]];
  c.globalAlpha = 0.35; stroke(c, '#b8a0ff', pts, 6); c.globalAlpha = 1;
  stroke(c, '#d8c8ff', pts, 3);
  stroke(c, '#ffffff', pts, 1);
  stroke(c, '#fff8d0', [[10, 20], [14, 28]], 1);
  stroke(c, '#fff8d0', [[4, 36], [1, 44]], 1);
}
function paintWarn(c) {
  for (let a = 0; a < 6.28; a += 0.12) rect(c, '#fff070', 14 + Math.cos(a) * 13, 6 + Math.sin(a) * 5, 1, 1);
  for (let a = 0; a < 6.28; a += 0.3) rect(c, '#ffb040', 14 + Math.cos(a) * 6, 6 + Math.sin(a) * 2.2, 1, 1);
}
// a broken plate of shell lying on the globe after the lid comes off
const paintShard = seed => c => plate(c, 10, 8, 0.9, seed);

// a few more small pieces for the fight

// the shadow a hero stands on, on the globe (in place of the arena's boat)
function paintFoot(c) {
  c.globalAlpha = 0.4; oval(c, '#02030a', 15, 8, 12, 3.5);
  c.globalAlpha = 0.55; oval(c, '#02030a', 15, 8, 7, 2);
  c.globalAlpha = 0.5; for (let a = 0; a < 3.14; a += 0.25) rect(c, '#5ad0e8', 15 + Math.cos(a) * 12, 8 + Math.sin(a) * 3.5, 1, 1);
  c.globalAlpha = 1;
}
// a burning shard the ember storm flings
function paintCinder(c) {
  poly(c, EMBER[0], [[5, 0], [10, 5], [5, 11], [0, 5]]);
  poly(c, EMBER[2], [[5, 1], [8, 5], [5, 9], [2, 5]]);
  rect(c, EMBER[3], 4, 3, 2, 3);
}
// a falling chip of the market crystal
function paintCoin(c) {
  poly(c, GOLD[0], [[6, 0], [12, 7], [6, 15], [0, 7]]);
  poly(c, GOLD[1], [[6, 1], [11, 7], [6, 14], [5, 6]]);
  poly(c, GOLD[2], [[6, 1], [5, 6], [1, 7]]);
  rect(c, GOLD[3], 4, 4, 1, 3);
  stroke(c, '#ff6a3a', [[3, 8], [5, 10], [7, 8], [9, 11]], 1);
}
// the trade routes and cities, bright, for the win
function paintRoutesLit(c) {
  paintRoutes(c, 1.7);
  for (const [x, y] of cities()) {
    for (let i = 5; i >= 1; i--) { c.globalAlpha = 0.12; oval(c, '#ffe090', x, y, i * 3.4, i * 2.3); }
    c.globalAlpha = 1;
    rect(c, '#fff4d0', x - 1, y - 1, 3, 2);
  }
}

// ================================================================ the fight
//
// Phase 1, the shell: one storm holds everything together. Shoot the shell
//   (it is in reach from the upper half of the globe). It rains (rings show
//   where drops land), rolls three waves out across the globe (an arrow shows
//   each one's way first) and throws bolts (a yellow ring first).
// Phase 2, the lid comes off: the shell breaks and three fragment storms land
//   on the globe. Each has its own share of the bar. A fragment grows while
//   nobody shoots it, and the longer it is left alone the faster it grows. A hit
//   shrinks it. At full size it bursts: a shock ring, and the other fragments
//   heal and grow. Each fragment has one attack and they overlap (ember shards,
//   tide rings, falling market chips), all stronger the bigger it is. Your
//   shot goes to the biggest fragment in reach. From time to time one fragment
//   turns to static: it sparks at you, and a spark that lands jams your shots
//   for a moment. Enough hits clear the static.
// Phase 3, the pledges: the fragments pull back into the core, and three pledge
//   anchors light up. Shoot the core. Each lit anchor slows the core's attacks.
//   An anchor goes out when nobody has stood in its ring for a while, and with
//   every anchor out the core heals.
//
// 1 to 4 players (src/fight/team.js). Phase 1 and 3 use the shared damage.
// Phase 2: each player's computer runs its own fragments. Shared: each
// player's damage on each fragment (G.mine 'd') and their hit counts ('h'), so a
// teammate's hit shrinks the fragment on everyone's globe too. Fragments grow
// faster with more players (solo slow enough for one player to rotate, four
// players about twice as fast). Anchors read every hero's place (G.heroes()), and
// stay lit longer with fewer players (14s solo, 10s two, 8s three, 7s four).

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

const SHELL_AT = { x: 240, y: 74 };        // the shell, as a target
const CORE_AT = { x: 240, y: 76 };         // the core in phase 3
const ORIGIN = { x: 240, y: 126 };         // waves roll out from under the storm
const HIT1 = 2.4, HIT2 = 1.9, HIT3 = 2.2;
const SHARES = [34, 33, 33];
const SHRINK = 0.035;                       // one hit off a fragment's size
const BURST_HEAL = 7;                      // each other fragment heals this at a burst
const JAM_MS = 1800;
const KCOL = { ember: 0xff5a3a, tide: 0x4ac4f0, market: 0xf2c040, static: 0xe8e4f0 };
const KCSS = { ember: '#ff9a7a', tide: '#9ae4ff', market: '#ffe08a', static: '#e8e4f0' };
const TEX = { ember: 'anim_rs_ember', tide: 'anim_rs_tide', market: 'anim_rs_market' };
const TEX_H = { ember: 50, tide: 44, market: 54 };

// What the storm says. Every headline is built from chapter30-text.txt:
const HEAD = {
  1: ['BREAKING: THE LID COMES OFF',                       // 790-793
    'ETHNIC AND RELIGIOUS CLASHES IN THE NEW NATIONS',     // 793-794
    'STORMS AND HURRICANES GROW MORE EXTREME',             // 1461-1462
    'MELTING ICE BEGINS TO RAISE SEA LEVELS'],             // 1479-1481
  ember: ['CONFLICT SPREADS TO BOSNIA',                    // 813
    'NO DECISIVE OUTSIDE INTERVENTION',                    // 888
    'OVER 2 MILLION DRIVEN FROM THEIR HOMES'],             // 886-887
  tide: ['HURRICANES AND TYPHOONS MORE EXTREME',           // 1461-1462
    'RISING SEAS THREATEN SHORELINES',                     // 1480-1481
    'MASSIVE DROUGHT IN KEY REGIONS'],                     // 1460-1461
  market: ['THE 2008 RECESSION ADDS FUEL TO THE FIRE',     // 1331-1332
    'INCOME INEQUALITY INCREASES',                         // 1319-1320
    'HESITATIONS ABOUT GLOBALIZATION INCREASE'],           // 1308
  static: ['MEDIA CENSORSHIP EXTENDED',                    // 1279-1280
    'TECHNOLOGY TRACKS ORDINARY CITIZENS'],                // 1280-1281
  3: ['196 NATIONS SIGN A CLIMATE PACT IN PARIS',          // 1493
    'LIMIT WARMING TO 1.5 DEGREES',                        // 1494
    'EACH COUNTRY PLEDGES ITS OWN TARGETS',                // 1495
    'NO ENFORCEMENT MECHANISMS']                           // 1497
};
const STATIC_LINE = 'Static! Media censorship, and technology that tracks ordinary citizens. A spark that lands jams your shots.';

let ST = null;

const size = G => clamp(G.teamSize(), 1, 4);
const growBase = G => [0.028, 0.05, 0.058, 0.064][size(G) - 1];
const holdMs = G => [14000, 10000, 8000, 7000][size(G) - 1];
const staticHits = G => 3 * size(G);
const scale = G => G.hpScale();

// ---------- the team's numbers in phase 2 ----------

const teamDmg = (G, i) => (ST.my[i] || 0) + G.theirs('d').reduce((a, v) => a + (+(v && v[i]) || 0), 0);
const left = (G, i) => (ST.frags[i].calmed ? 0 : clamp(SHARES[i] - teamDmg(G, i) / scale(G), 0, SHARES[i]));

function hurtFrag(G, i, n) {
  const before = left(G, i);
  if (before <= 0) return;
  ST.my[i] += n;
  G.mine('d', ST.my.slice());
  G.damage(before - left(G, i));
}

function healFrag(G, i, n) {
  const before = left(G, i);
  if (ST.frags[i].calmed || before >= SHARES[i]) return;
  ST.my[i] -= n * scale(G);
  G.mine('d', ST.my.slice());
  G.heal(left(G, i) - before);
}

// ---------- little helpers ----------

function tag(G, x, y, str, color, ms = 1600) {
  const t = txt(G, x, y, str, { size: 12, ox: 0.5, oy: 0.5, color }).setDepth(285);
  t.setStroke('#120a18', 3);
  // keep the whole line on the screen
  const half = (t.width || str.length * 5) / 2 + 6;
  t.x = clamp(x, half, W - half);
  G.tweens.add({ targets: t, alpha: 0, delay: ms, duration: 400, onComplete: () => t.destroy() });
  ST.tags.push(t);
  return t;
}

// a longer line from the history, in a box, for a while
function say(G, line) {
  if (ST.note) { ST.note.destroy(); ST.noteBack.destroy(); }
  ST.note = txt(G, W / 2, 26, line, { size: 12, ox: 0.5, wrap: 420, align: 'center', color: '#f2ecff' }).setDepth(425);
  ST.noteBack = G.add.rectangle(W / 2, 26 + (ST.note.height || 12) / 2, 436, (ST.note.height || 12) + 8, 0x140f26, 0.92).setStrokeStyle(1, 0xd070ff).setDepth(424);
  const n = ST.note, b = ST.noteBack;
  G.time.delayedCall(6500, () => { if (ST && ST.note === n) { n.destroy(); b.destroy(); ST.note = null; } });
}

// The ticker: the storm's headline on a torn red band.
function headline(G, str) {
  const T = ST.ticker;
  T.text.setText(str);
  const w = Math.max(120, (T.text.width || 120) + 16);
  T.back.setSize(w, 14);
  T.line.setSize(w, 1);
  T.box.setVisible(true);
  T.shown = 3600;
  sfx.play('talk');
}

function fakeShot(G, from, to, then) {
  const s = G.add.rectangle(from.x, from.y - 14, 7, 3, 0xff8a8a).setStrokeStyle(1, 0x2a1420).setDepth(410);
  s.rotation = Math.atan2(to.y - from.y + 14, to.x - from.x);
  sfx.play('select');
  G.tweens.add({ targets: s, x: to.x, y: to.y, duration: 140, onComplete: () => { s.destroy(); then && then(); } });
}

// where a fragment's body is, for aiming
const fragScale = f => 0.7 + f.size * 0.8;
const fragMid = f => ({ x: f.x, y: f.base - TEX_H[f.kind] * fragScale(f) * 0.5 });
const aliveFrags = () => ST.frags.filter(f => !f.calmed);

// ---------- attacks: the pieces every phase uses ----------

// rain drops land around your hero: a ring first, then the drop
function rain(G, n = 5) {
  const h = G.hero;
  for (let i = 0; i < n; i++) {
    const x = clamp(h.x + (Math.random() - 0.5) * 90, 20, W - 20), y = clamp(h.y + (Math.random() - 0.5) * 48, ST.area.top, ST.area.bottom);
    ST.drops.push({ x, y, left: 800 + i * 140, fall: 280, img: null, ring: null });
  }
  sfx.play('alert');
}

// bolts strike where you stand, a beat later
function bolt(G, n = 2) {
  for (let i = 0; i < n; i++) G.time.delayedCall(i * 520, () => {
    if (!ST || ST.gone) return;
    const h = G.hero;
    ST.bolts.push({ x: h.x, y: h.y, left: 950, img: null, warn: G.add.image(h.x, h.y, 'anim_rs_warn').setDepth(3) });
  });
}

// three waves roll out from under the storm: one at you, one each side
function waves(G) {
  const h = G.hero, a0 = Math.atan2(h.y - ORIGIN.y, h.x - ORIGIN.x);
  [0, 1.15, -1.15].forEach(da => {
    const a = clamp(a0 + da, 0.05, Math.PI - 0.05);
    ST.waves.push({ a, dx: Math.cos(a), dy: Math.sin(a), r: 8, warn: 900, hit: false, img: null });
  });
  sfx.play('whoosh');
}

// burning shards flung at your hero
function cinders(G, from, n) {
  const h = G.hero;
  if (Math.hypot(h.x - from.x, h.y - from.y) > 240) return;
  for (let i = 0; i < n; i++) {
    const spread = (i - (n - 1) / 2) * 0.22;
    ST.aims.push({ from, x: h.x, y: h.y - 10, spread, left: 520 + i * 120 });
  }
}

// a ring of water spreading out from a point (dash through it)
function waterRing(G, x, y, max, speed = 70, warn = 650) {
  ST.rings.push({ x, y, r: 6, max, speed, warn, hit: false });
}

// chips of the market falling round you
function coins(G, from, n) {
  const h = G.hero;
  if (Math.hypot(h.x - from.x, h.y - from.y) > 260) return;
  for (let i = 0; i < n; i++) {
    const x = clamp(h.x + (Math.random() - 0.5) * 90, 20, W - 20), y = clamp(h.y + (Math.random() - 0.5) * 44, ST.area.top, ST.area.bottom);
    ST.coins.push({ x, y, left: 850 + i * 170, fall: 300, img: null });
  }
}

// a static spark: a line to where you stand, then it lands there
function zap(G, from) {
  const h = G.hero;
  if (Math.hypot(h.x - from.x, h.y - from.y) > 200) return;
  ST.zaps.push({ fx: from.x, fy: from.y, x: h.x, y: h.y - 6, left: 700 });
  sfx.play('alert');
}

function jam(G) {
  if (G.frozen || G.down || G.dashFor > 0 || G.over) return;
  ST.jam = JAM_MS;
  G.shotCool = Math.max(G.shotCool, JAM_MS);
  floatText(G, G.hero.x, G.hero.y - 46, 'Jammed!', '#e8e4f0', { quick: true });
  sfx.play('bad');
}

const near = (h, x, y, r, k = 1.7) => Math.hypot(h.x - x, (h.y - y) * k) < r;

function hazardStep(G, dt) {
  const h = G.hero;
  ST.drops = ST.drops.filter(d => {
    if (d.left > 0) { d.left -= dt; if (!d.ring) d.ring = G.add.image(d.x, d.y, 'anim_rs_splash').setDepth(3).setScale(1.6); return true; }
    if (!d.img) d.img = G.add.image(d.x, d.y - 90, 'anim_rs_drop').setOrigin(0.5, 1).setDepth(400);
    d.fall -= dt;
    const k = 1 - Math.max(0, d.fall) / 280;
    d.img.setPosition(d.x, d.y - 90 * (1 - k * k));
    if (d.fall > 0) return true;
    burst(G, d.x, d.y, 0x7ad0ff, 8, 16);
    if (!G.down && near(h, d.x, d.y, 13)) G.hurt();
    d.img.destroy(); d.ring.destroy();
    return false;
  });
  ST.bolts = ST.bolts.filter(b => {
    b.left -= dt;
    if (b.left > 0) { b.warn.setAlpha(Math.floor(b.left / 90) % 2 ? 0.5 : 1); return true; }
    if (!b.img) {
      b.img = G.add.image(b.x, b.y + 4, 'anim_rs_bolt').setOrigin(0.5, 1).setDepth(b.y + 1);
      burst(G, b.x, b.y, 0xd8c8ff, 12, 22);
      sfx.play('crack');
      G.cameras.main.shake(80, 0.004);
      if (!G.down && near(h, b.x, b.y, 16)) G.hurt();
    }
    if (b.left > -220) return true;
    b.img.destroy(); b.warn.destroy();
    return false;
  });
  ST.waves = ST.waves.filter(w => {
    if (w.warn > 0) { w.warn -= dt; return true; }
    if (!w.img) w.img = G.add.image(0, 0, 'anim_rs_wave').setDepth(150).setRotation(w.a - Math.PI / 2);
    w.r += 92 * dt / 1000;
    const x = ORIGIN.x + w.dx * w.r, y = ORIGIN.y + w.dy * w.r;
    w.img.setPosition(x, y);
    const rx = h.x - ORIGIN.x, ry = h.y - ORIGIN.y, along = rx * w.dx + ry * w.dy, side = -rx * w.dy + ry * w.dx;
    if (!w.hit && !G.down && Math.abs(along - w.r) < 8 && Math.abs(side) < 34) { w.hit = true; G.hurt(); }
    if (w.r < 300 && x > -40 && x < W + 40 && y < H + 30) return true;
    w.img.destroy();
    return false;
  });
  ST.aims = ST.aims.filter(a => {
    a.left -= dt;
    if (a.left > 0) return true;
    const ang = Math.atan2(a.y - a.from.y, a.x - a.from.x) + a.spread;
    ST.cinders.push({ x: a.from.x, y: a.from.y, vx: Math.cos(ang) * 135, vy: Math.sin(ang) * 135, img: G.add.image(a.from.x, a.from.y, 'anim_rs_cinder').setDepth(400) });
    sfx.play('select');
    return false;
  });
  ST.cinders = ST.cinders.filter(s => {
    s.x += s.vx * dt / 1000; s.y += s.vy * dt / 1000;
    s.img.setPosition(s.x, s.y); s.img.rotation += 8 * dt / 1000;
    let gone = s.x < -10 || s.x > W + 10 || s.y > H + 10 || s.y < 10;
    if (!gone && !G.down && Math.hypot(h.x - s.x, h.y - 10 - s.y) < 8) { G.hurt(); burst(G, s.x, s.y, 0xff5a3a, 6, 14); gone = true; }
    if (gone) s.img.destroy();
    return !gone;
  });
  ST.rings = ST.rings.filter(r => {
    if (r.warn > 0) { r.warn -= dt; return true; }
    r.r += r.speed * dt / 1000;
    const d = Math.hypot(h.x - r.x, (h.y - r.y) * 2);
    if (!r.hit && !G.down && Math.abs(d - r.r) < 7) { r.hit = true; G.hurt(); }
    return r.r < r.max;
  });
  ST.coins = ST.coins.filter(c => {
    if (c.left > 0) { c.left -= dt; return true; }
    if (!c.img) c.img = G.add.image(c.x, c.y - 100, 'anim_rs_coin').setOrigin(0.5, 1).setDepth(400);
    c.fall -= dt;
    const k = 1 - Math.max(0, c.fall) / 300;
    c.img.setPosition(c.x, c.y - 100 * (1 - k * k));
    if (c.fall > 0) return true;
    burst(G, c.x, c.y, 0xf2c040, 8, 16);
    sfx.play('crack');
    if (!G.down && near(h, c.x, c.y, 14)) G.hurt();
    c.img.destroy();
    return false;
  });
  ST.zaps = ST.zaps.filter(z => {
    z.left -= dt;
    if (z.left > 0) return true;
    burst(G, z.x, z.y, 0xe8e4f0, 10, 18);
    sfx.play('crack');
    if (!G.down && near(h, z.x, z.y + 6, 15)) jam(G);
    ST.flashes.push({ ...z, left: 160 });
    return false;
  });
  ST.flashes = ST.flashes.filter(f => (f.left -= dt) > 0);
  ST.jam = Math.max(0, ST.jam - dt);
}

// ---------- phase 1: the shell ----------

function shellStep(G, dt) {
  ST.atkIn -= dt;
  if (ST.atkIn <= 0) {
    const plan = ['rain', 'waves', 'bolt', 'rain', 'bolt', 'waves'];
    const k = plan[ST.atkN++ % plan.length];
    if (k === 'rain') rain(G, G.hp < 50 ? 6 : 5);
    else if (k === 'bolt') bolt(G, G.hp < 50 ? 3 : 2);
    else waves(G);
    ST.atkIn = 2100 - (100 - G.hp) * 6;
  }
  ST.headIn -= dt;
  if (ST.headIn <= 0) { ST.headIn = 6500; headline(G, HEAD[1][ST.headN++ % HEAD[1].length]); }
  // plates come off as it weakens
  [66, 33].forEach((at, k) => {
    if (G.hp <= at && ST.plates <= k) { ST.plates = k + 1; dropPlates(G, 2); }
  });
}

function dropPlates(G, n) {
  sfx.play('boom');
  G.cameras.main.shake(200, 0.006);
  for (let i = 0; i < n; i++) {
    const x = 150 + Math.random() * 180, y = 150 + Math.random() * 80;
    const s = G.add.image(SHELL_AT.x, SHELL_AT.y, 'anim_rs_shard' + ((ST.shardN++) % 4)).setDepth(y - 4);
    ST.shards.push(s);
    G.tweens.add({ targets: s, x, y, duration: 700, ease: 'Quad.easeIn', onComplete: () => burst(G, x, y, 0x8ab0c8, 6, 14) });
  }
}

// ---------- phase 2: the fragments ----------

function fragView(G, f) {
  const s = fragScale(f);
  f.img.setTexture(f.stat ? 'anim_rs_static' : TEX[f.kind]).setScale(s).setPosition(f.x, f.base + Math.sin(ST.t / 300 + f.i) * 1.5);
  f.glow.setPosition(f.x, f.base - 4).setScale(s);
  if (f.stat) f.img.setScale(s * 0.95);
}

function burstFrag(G, f) {
  f.size = 0.35; f.alone = 0;
  ST.bursts++;
  burst(G, f.x, f.base - 20, KCOL[f.kind], 24, 50);
  sfx.play('boom');
  G.cameras.main.shake(260, 0.008);
  ST.shocks.push({ x: f.x, y: f.base, r: 10, col: KCOL[f.kind], hit: false });
  tag(G, clamp(f.x, 80, 400), f.base - 64, 'It burst! The others heal.', KCSS[f.kind], 1500);
  aliveFrags().filter(o => o !== f).forEach(o => {
    o.size = Math.min(0.95, o.size + 0.15);
    const n = BURST_HEAL / size(G);
    healFrag(G, o.i, n);
    ST.burstLog.push({ i: o.i, n });
    floatText(G, o.x, o.base - 50, '+', '#8ade6a', { quick: true });
  });
}

function calmFrag(G, f) {
  f.calmed = true;
  if (f.stat) endStatic(G);
  burst(G, f.x, f.base - 20, KCOL[f.kind], 18, 36);
  sfx.play('heal');
  if (aliveFrags().length) tag(G, clamp(f.x, 80, 400), f.base - 60, 'Calmed!', KCSS[f.kind], 1200);
  // it shrinks and drifts back up into the core
  G.tweens.add({ targets: f.img, x: CORE_AT.x, y: CORE_AT.y + 10, scaleX: 0.2, scaleY: 0.2, alpha: 0, duration: 900, ease: 'Quad.easeIn' });
  G.tweens.add({ targets: f.glow, alpha: 0, duration: 500 });
}

function endStatic(G) {
  const f = ST.frags[ST.stat.i];
  f.stat = false;
  ST.stat = null;
  ST.statNext = 9000;
  if (!f.calmed) { burst(G, f.x, f.base - 20, 0xe8e4f0, 10, 24); tag(G, clamp(f.x, 80, 400), f.base - 60, 'Static cleared', '#e8e4f0', 1000); }
}

function staticStep(G, dt) {
  if (ST.stat) {
    const s = ST.stat, f = ST.frags[s.i];
    s.left -= dt;
    s.zapIn -= dt;
    if (s.zapIn <= 0) { s.zapIn = 2100; zap(G, { x: f.x, y: f.base - 24 }); }
    if (s.left <= 0 || s.hits >= staticHits(G) || f.calmed) endStatic(G);
    return;
  }
  ST.statNext -= dt;
  if (ST.statNext > 0) return;
  // the next fragment in turn goes static
  const order = [1, 0, 2];
  for (let k = 0; k < 3; k++) {
    const i = order[(ST.statN + k) % 3];
    if (ST.frags[i].calmed) continue;
    ST.statN += k + 1;
    ST.stat = { i, left: 7000, zapIn: 900, hits: 0 };
    ST.frags[i].stat = true;
    sfx.play('alert');
    tag(G, clamp(ST.frags[i].x, 90, 390), ST.frags[i].base - 66, HEAD.static[ST.statN % 2], '#e8e4f0', 2200);
    if (!ST.saidStatic) { ST.saidStatic = true; say(G, STATIC_LINE); }
    return;
  }
  ST.statNext = 4000;
}

function fragStep(G, dt) {
  // teammates' hits shrink our fragments too
  const sum = (key, k) => G.theirs(key).reduce((a, v) => a + (+(v && v[k]) || 0), 0);
  ST.frags.forEach((f, i) => {
    const n = sum('h', i);
    if (n > ST.peerH[i]) { for (let k = ST.peerH[i]; k < n; k++) shrink(G, f); }
    ST.peerH[i] = n;
  });
  ST.frags.forEach(f => {
    if (f.calmed) return;
    if (left(G, f.i) <= 0) { calmFrag(G, f); return; }
    f.alone += dt / 1000;
    f.size += growBase(G) * (1 + f.alone / 5) * dt / 1000;
    if (f.size >= 1) burstFrag(G, f);
    // its attack, faster the bigger it is
    f.atkIn -= dt * (0.7 + f.size * 0.9);
    if (f.atkIn <= 0 && !f.stat) {
      const from = { x: f.x, y: f.base - 26 };
      if (f.kind === 'ember') { cinders(G, from, f.size > 0.6 ? 3 : 2); f.atkIn = 3000; }
      else if (f.kind === 'tide') { waterRing(G, f.x, f.base - 4, 60 + f.size * 80); f.atkIn = 3600; }
      else { coins(G, from, f.size > 0.6 ? 4 : 3); f.atkIn = 3300; }
    }
    // left alone, it shouts louder
    f.talkIn -= dt;
    if (f.alone > 5 && f.talkIn <= 0) {
      f.talkIn = 4200;
      const lines = HEAD[f.kind];
      tag(G, clamp(f.x, 100, 380), clamp(f.base - TEX_H[f.kind] * fragScale(f) - 16, 32, 240), (f.size > 0.7 ? 'BREAKING: ' : '') + lines[f.talkN++ % lines.length], KCSS[f.kind], 1800);
    }
  });
  // the shock rings from bursts
  const h = G.hero;
  ST.shocks = ST.shocks.filter(s => {
    s.r += 160 * dt / 1000;
    const d = Math.hypot(h.x - s.x, (h.y - s.y) * 2);
    if (!s.hit && !G.down && d < s.r && d > s.r - 14) { s.hit = true; G.hurt(); }
    return s.r < 76;
  });
  if (aliveFrags().length) staticStep(G, dt);
}

function shrink(G, f) {
  if (f.calmed) return;
  f.size = Math.max(0, f.size - SHRINK);
  f.alone = 0;
  if (f.stat && ST.stat) ST.stat.hits++;
}

// ---------- phase 3: the pledges ----------

const litCount = () => ST.anchors.filter(a => a.left > 0).length;
const PACE = [1.75, 1.3, 1.0, 0.72];     // core attacks: 0, 1, 2 or 3 anchors lit

function anchorStep(G, dt) {
  const heroes = G.heroes(), hold = holdMs(G);
  ST.anchors.forEach(a => {
    const was = a.left > 0;
    const on = heroes.some(h => Math.abs(h.x - a.x) < 32 && Math.abs(h.y - (a.y + 4)) < 13);
    if (on) a.left = hold;
    else if (!ST.demo) a.left = Math.max(0, a.left - dt);
    a.on = on;
    if (was && a.left <= 0) { sfx.play('bad'); tag(G, a.x, a.y - 66, 'The pledge went out', '#9aa2aa', 1200); }
    if (!was && a.left > 0) { sfx.play('ok'); burst(G, a.x, a.y - 30, 0x7ef0b0, 10, 20); }
    a.img.setTexture(a.left > 0 ? 'anim_rs_anchor' : 'anim_rs_anchor_off');
    a.ring.setTexture(a.left > 0 ? 'anim_rs_ring' : 'anim_rs_ring_off');
  });
}

function coreStep(G, dt) {
  const lit = litCount(), pace = PACE[lit];
  ST.atkIn -= dt * pace;
  if (ST.atkIn <= 0) {
    const plan = ['cinders', 'coins', 'ring', 'cinders', 'rain', 'coins'];
    const k = plan[ST.atkN++ % plan.length];
    const from = { x: CORE_AT.x, y: CORE_AT.y + 20 };
    if (k === 'cinders') cinders(G, from, 3);
    else if (k === 'coins') coins(G, from, 4);
    else if (k === 'rain') rain(G, 4);
    else waterRing(G, CORE_AT.x, CORE_AT.y + 30, 320, 125, 800);
    ST.atkIn = 2700;
  }
  ST.headIn -= dt;
  if (ST.headIn <= 0) { ST.headIn = 6000; headline(G, HEAD[3][ST.headN++ % HEAD[3].length]); }
  // with every pledge out, nothing holds it back: it heals
  if (lit === 0) {
    G.heal(2 * dt / 1000 / size(G));
    ST.healFx -= dt;
    if (ST.healFx <= 0) { ST.healFx = 1200; floatText(G, CORE_AT.x + 30, CORE_AT.y - 10, '+', '#8ade6a', { quick: true }); }
  }
  ST.litTag.setText('Pledges kept: ' + lit + '/3').setColor(lit ? '#9ef0c0' : '#ff8a8a');
}

// ---------- what you see ----------

function aimOf(G, from) {
  const o = { x: from.x, y: from.y - 14 };
  const best = storm.targets(G).map(t => ({ t, d: Math.hypot(t.x - o.x, t.y - o.y) })).filter(c => c.d <= 130).sort((a, b) => (b.t.open - a.t.open) || a.d - b.d)[0];
  return best ? best.t : null;
}

function drawFx(G) {
  const fx = ST.fx, ui = ST.ui, h = G.hero;
  fx.clear(); ui.clear();
  const blink = k => (Math.floor(ST.t / k) % 2 ? 0.55 : 1);
  // drop and chip rings
  ST.drops.forEach(d => d.ring && d.ring.setAlpha(d.img ? 1 : blink(90)));
  ST.coins.forEach(c => {
    const on = c.img ? 1 : blink(90);
    fx.lineStyle(2, 0xffc040, on).strokeEllipse(c.x, c.y, 26, 10);
    fx.lineStyle(1, 0xff7a3a, on).strokeEllipse(c.x, c.y, 10, 4);
  });
  // the waves' arrows before they roll
  ST.waves.forEach(w => {
    if (w.warn <= 0) return;
    const on = blink(110);
    for (let r = 20; r < 150; r += 14) fx.fillStyle(0x7ad0ff, on * (1 - r / 170)).fillRect(ORIGIN.x + w.dx * r - 2, ORIGIN.y + w.dy * r - 1, 4, 2);
    const tx = ORIGIN.x + w.dx * 150, ty = ORIGIN.y + w.dy * 150;
    fx.lineStyle(1, 0xd4f6ff, on).lineBetween(tx, ty, tx - w.dx * 8 - w.dy * 6, ty - w.dy * 8 + w.dx * 6).lineBetween(tx, ty, tx - w.dx * 8 + w.dy * 6, ty - w.dy * 8 - w.dx * 6);
  });
  // water rings: the dashed edge they will reach, then the ring itself
  ST.rings.forEach(r => {
    if (r.warn > 0) {
      const on = blink(100);
      for (let a = 0; a < 6.28; a += 0.18) fx.fillStyle(0x4ac4f0, on * 0.8).fillRect(r.x + Math.cos(a) * r.max - 1, r.y + Math.sin(a) * r.max * 0.5, 3, 1);
      return;
    }
    fx.lineStyle(4, 0x1a74b8, 0.55).strokeEllipse(r.x, r.y, r.r * 2, r.r);
    fx.lineStyle(2, 0x4ac4f0, 1).strokeEllipse(r.x, r.y, r.r * 2, r.r);
    fx.lineStyle(1, 0xd4f6ff, 1).strokeEllipse(r.x, r.y - 1, r.r * 2 - 4, r.r - 2);
  });
  // burst shock rings
  ST.shocks.forEach(s => { fx.lineStyle(3, s.col, 0.9).strokeEllipse(s.x, s.y, s.r * 2, s.r); fx.lineStyle(1, 0xffffff, 0.7).strokeEllipse(s.x, s.y, s.r * 2 - 4, s.r - 2); });
  // ember aim lines
  ST.aims.forEach(a => { const on = blink(90); ui.lineStyle(1, 0xff5a3a, on * 0.8).lineBetween(a.from.x, a.from.y, a.x, a.y); ui.lineStyle(1, 0xff5a3a, on).strokeRect(a.x - 4, a.y - 4, 8, 8); });
  ST.cinders.forEach(s => fx.fillStyle(0xff7a3a, 0.25).fillCircle(s.x, s.y, 7));
  // static sparks: a jagged dotted line, then a white flash
  ST.zaps.forEach(z => {
    const on = blink(80), n = 10;
    for (let k = 1; k < n; k++) {
      const t = k / n, x = z.fx + (z.x - z.fx) * t + (k % 2 ? 3 : -3), y = z.fy + (z.y - z.fy) * t;
      ui.fillStyle(k % 2 ? 0xff3a6a : 0x3af0ff, on).fillRect(x - 1, y - 1, 3, 2);
    }
    ui.lineStyle(1, 0xe8e4f0, on).strokeEllipse(z.x, z.y + 6, 26, 10);
  });
  ST.flashes.forEach(f => { ui.lineStyle(2, 0xffffff, f.left / 160).lineBetween(f.fx, f.fy, f.x, f.y); });
  // the jam over your head
  ST.jamImg.setVisible(ST.jam > 0 && !G.down).setPosition(h.x, h.y - 40);
  // fragments: size meter above, health under it
  if (ST.phase === 2) ST.frags.forEach(f => {
    if (f.calmed || !f.shown) return;
    const top = f.base - TEX_H[f.kind] * fragScale(f) - 8, x = f.x - 16;
    const full = f.size > 0.75, col = full ? (blink(120) > 0.6 ? 0xff4a3a : 0xffb040) : f.size > 0.5 ? 0xffb040 : 0xffe27a;
    ui.fillStyle(0x120a18, 0.95).fillRect(x - 1, top - 1, 34, 8);
    ui.fillStyle(col, 1).fillRect(x, top, Math.round(32 * clamp(f.size, 0, 1)), 3);
    ui.fillStyle(0xe0503c, 1).fillRect(x, top + 4, Math.round(32 * left(G, f.i) / SHARES[f.i]), 2);
    f.glow.setAlpha(0.18 + f.size * 0.3 + (full ? Math.sin(ST.t / 80) * 0.1 : 0));
  });
  // pledge anchors: a timer under each lit one, and a beam to the core
  if (ST.phase === 3) ST.anchors.forEach(a => {
    if (!a.shown) return;
    if (a.left > 0) {
      const k = clamp(a.left / holdMs(G), 0, 1);
      for (let t = 0.08; t < 0.92; t += 0.06) {
        const x = a.x + (CORE_AT.x - a.x) * t, y = a.y - 50 + (CORE_AT.y + 22 - (a.y - 50)) * t;
        fx.fillStyle(0x7ef0b0, 0.35 + 0.35 * ((Math.floor(ST.t / 120) + Math.round(t * 16)) % 2)).fillRect(x - 1, y - 1, 2, 2);
      }
      ui.fillStyle(0x120a18, 0.95).fillRect(a.x - 17, a.y + 13, 34, 5);
      ui.fillStyle(k < 0.3 ? 0xff7a3a : 0x7ef0b0, 1).fillRect(a.x - 16, a.y + 14, Math.round(32 * k), 3);
    } else if (!G.frozen) {
      ui.lineStyle(1, 0xe8fff0, blink(400) * 0.8).strokeEllipse(a.x, a.y + 4, 70, 24);
    }
  });
  // a little bracket on what FIRE would hit
  if (!G.frozen && !G.down && !G.over) {
    const t = aimOf(G, h);
    if (t) {
      const x = Math.round(t.x), y = Math.round(t.y), r = 12;
      ui.fillStyle(ST.jam > 0 ? 0x8a8298 : 0xffffff, 0.95);
      for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { ui.fillRect(x + sx * r - (sx > 0 ? 3 : 0), y + sy * r, 4, 1); ui.fillRect(x + sx * r, y + sy * r - (sy > 0 ? 3 : 0), 1, 4); }
    }
  }
  // the ticker fades after a while
  const T = ST.ticker;
  if (T.shown > 0) { T.shown -= 16; if (T.shown <= 0) T.box.setVisible(false); }
}

// ---------- phases ----------

function clearPhase(G) {
  ST.drops.forEach(d => { d.img && d.img.destroy(); d.ring && d.ring.destroy(); });
  ST.bolts.forEach(b => { b.img && b.img.destroy(); b.warn.destroy(); });
  ST.waves.forEach(w => w.img && w.img.destroy());
  ST.cinders.forEach(s => s.img.destroy());
  ST.coins.forEach(c => c.img && c.img.destroy());
  ST.tags.forEach(t => t.destroy());
  ST.drops = []; ST.bolts = []; ST.waves = []; ST.aims = []; ST.cinders = []; ST.rings = []; ST.coins = []; ST.zaps = []; ST.flashes = []; ST.shocks = []; ST.tags = [];
  ST.jam = 0;
  ST.ticker.box.setVisible(false); ST.ticker.shown = 0;
  G.clearShells();
  ST.fx.clear(); ST.ui.clear();
}

const START_SIZE = [0.3, 0.4, 0.2];

function startPhase(G, n) {
  ST.phase = n; ST.t = 0;
  ST.atkIn = 2200; ST.atkN = 0; ST.headIn = 600; ST.headN = 0; ST.healFx = 0;
  ST.my = [0, 0, 0]; ST.myH = [0, 0, 0]; ST.peerH = [0, 0, 0];
  ST.stat = null; ST.statNext = 9000; ST.statN = 0; ST.burstLog = []; ST.bursts = 0;
  ST.body.setVisible(n === 1).setAlpha(1);
  ST.core.setVisible(n === 2).setAlpha(1);
  ST.coreFull.setVisible(n === 3).setAlpha(1);
  ST.shards.forEach(s => s.setVisible(n === 1));
  ST.frags.forEach((f, i) => {
    Object.assign(f, { size: START_SIZE[i], alone: 0, calmed: false, stat: false, atkIn: 1500 + i * 900, talkIn: 2000 + i * 1300, talkN: 0, shown: n === 2 });
    f.img.setVisible(n === 2).setAlpha(1);
    f.glow.setVisible(n === 2).setAlpha(0.3);
    fragView(G, f);
  });
  ST.anchors.forEach(a => {
    a.left = n === 3 ? holdMs(G) : 0; a.on = false; a.shown = n === 3;
    a.img.setVisible(n === 3).setAlpha(1).setTexture('anim_rs_anchor');
    a.ring.setVisible(n === 3).setAlpha(1).setTexture('anim_rs_ring');
    a.shadow.setVisible(n === 3);
  });
  ST.litTag.setVisible(n === 3);
}

// ---------- the demos: each phase shows its trick first ----------

function demoScript(G, n) {
  const h = G.hero;
  if (n === 1) return [
    [100, () => { headline(G, HEAD[1][0]); floatText(G, 240, 168, 'The Rift Storm, the last rift. Its shell holds everything together.', '#f2ecff'); }],
    [1700, () => rain(G, 5)],
    [3000, () => { floatText(G, 240, 196, 'Break the shell. Dodge the rain, the waves and the bolts.', '#ffd75e'); waves(G); }],
    [4600, () => { fakeShot(G, h, SHELL_AT, () => burst(G, SHELL_AT.x, SHELL_AT.y, 0xd070ff, 10, 20)); bolt(G, 1); }],
    [6600, null]
  ];
  if (n === 2) return [
    [0, () => {
      ST.body.setVisible(true); ST.core.setVisible(false);
      ST.frags.forEach(f => { f.img.setVisible(false); f.glow.setVisible(false); f.shown = false; });
    }],
    [200, () => { floatText(G, 240, 160, 'When Soviet rule collapsed, the lid came off.', '#f2ecff'); G.cameras.main.shake(600, 0.006); sfx.play('rumble'); }],
    [1300, () => {
      ST.body.setVisible(false); ST.core.setVisible(true);
      ST.shards.forEach(s => s.setVisible(false));
      burst(G, SHELL_AT.x, SHELL_AT.y, 0xd070ff, 30, 60); sfx.play('boom'); G.cameras.main.flash(250, 220, 180, 255);
      ST.fly = 0;
      ST.frags.forEach(f => { f.img.setVisible(true).setPosition(SHELL_AT.x, SHELL_AT.y); f.glow.setVisible(true); });
    }],
    [2400, () => { ST.fly = null; ST.frags.forEach(f => { f.shown = true; burst(G, f.x, f.base, KCOL[f.kind], 12, 26); }); }],
    [2600, () => floatText(G, 240, 120, 'Each storm grows bigger and faster while it is left alone.', '#ffd75e')],
    [5300, () => { floatText(G, 240, 196, 'At full size it bursts, and the others heal.', '#ff9a7a'); }],
    [7300, () => floatText(G, 240, 150, 'In Bosnia, NATO acted only after long hesitation. Spread out and keep every storm small.', '#f2ecff')],
    [10000, null]
  ];
  return [
    [0, () => {
      ST.core.setVisible(true); ST.coreFull.setVisible(false);
      ST.anchors.forEach(a => { a.img.setVisible(false); a.ring.setVisible(false); a.shadow.setVisible(false); a.shown = false; });
    }],
    [200, () => floatText(G, 240, 130, 'The pieces pull back into the core.', '#f2ecff')],
    [1300, () => { ST.core.setVisible(false); ST.coreFull.setVisible(true); burst(G, CORE_AT.x, CORE_AT.y, 0xd070ff, 20, 40); sfx.play('riftpull'); }],
    [2000, () => { headline(G, HEAD[3][0]); floatText(G, 240, 150, 'In Paris, 196 nations pledged to limit warming to 1.5 degrees.', '#9ef0c0'); }],
    ...ST.anchors.map((a, k) => [2400 + k * 500, () => {
      a.shown = true; a.img.setVisible(true); a.ring.setVisible(true); a.shadow.setVisible(true);
      burst(G, a.x, a.y - 30, 0x7ef0b0, 12, 24); sfx.play('ok');
    }]),
    [4700, () => floatText(G, 240, 196, 'Stand at a pledge to slow the core. No enforcement: a pledge nobody visits goes out.', '#ffd75e')],
    [8200, null]
  ];
}

// ---------- the exported fight ----------

export const storm = {
  name: 'The Rift Storm',
  phases: 3,
  home: { x: 240, y: 222 },
  area: AREA,
  bossAt: { x: BOSS.x, y: BOSS.y },
  teamHp: 0.6,
  boss: null,
  winTitle: 'THE LAST RIFT CLOSES',
  recap: 'When Soviet rule collapsed, the lid came off, and ethnic and religious clashes broke out. NATO acted in Bosnia only after long hesitation, and in Rwanda there was no decisive outside intervention. Storms grew more extreme and melting ice began to raise the seas. In Paris, 196 nations pledged to limit warming to 1.5 degrees, but no enforcement mechanisms were set up. Here, every storm left alone grew bigger.',
  lost: 'The fragments grew while nobody watched them. Spread out and keep every one small.',
  wonLine: time => `The last rift is sealed: ${time}`,

  paint(G) {
    const A = G.A;
    A.image(A.bake('rs_globe', W, H, paintGlobe));
    A.live((c, f) => paintStatic(c, f));
    A.bake('rs_storm', STORM_W, STORM_H, paintStorm, { outline: true });
    A.bake('rs_core', 48, 52, paintCore(0), { outline: true });
    A.bake('rs_core_dim', 48, 52, paintCore(0.7), { outline: true });
    A.bake('rs_ember', 48, 50, paintEmber, { outline: true });
    A.bake('rs_tide', 52, 44, paintTide, { outline: true });
    A.bake('rs_market', 44, 54, paintMarket, { outline: true });
    A.bake('rs_static', 50, 44, paintStatic1, { outline: true });
    A.bake('rs_jam', 22, 8, paintJam);
    A.bake('rs_core_full', 72, 60, paintCoreFull, { outline: true });
    A.bake('rs_anchor', ANCHOR_W, ANCHOR_H, paintAnchor(true), { outline: true });
    A.bake('rs_anchor_off', ANCHOR_W, ANCHOR_H, paintAnchor(false), { outline: true });
    A.bake('rs_ring', RING_W, RING_H, paintRing(true));
    A.bake('rs_ring_off', RING_W, RING_H, paintRing(false));
    A.bake('rs_drop', 7, 11, paintDrop, { outline: true });
    A.bake('rs_splash', 16, 6, paintSplash);
    A.bake('rs_wave', 76, 22, paintWave, { outline: true });
    A.bake('rs_bolt', 16, 62, paintBolt);
    A.bake('rs_warn', 28, 12, paintWarn);
    for (let i = 0; i < 4; i++) A.bake('rs_shard' + i, 20, 16, paintShard(i + 1), { outline: true });
    A.bake('rs_foot', 30, 14, paintFoot);
    A.bake('rs_cinder', 11, 12, paintCinder, { outline: true });
    A.bake('rs_coin', 13, 16, paintCoin, { outline: true });
    A.bake('rs_routes', W, H, paintRoutesLit);
    const body = G.add.image(BOSS.x - STORM_CX, BOSS.y - STORM_CY, 'anim_rs_storm').setOrigin(0).setDepth(6);
    const core = G.add.image(CORE_AT.x, CORE_AT.y, 'anim_rs_core').setDepth(6).setVisible(false);
    const coreFull = G.add.image(CORE_AT.x, CORE_AT.y, 'anim_rs_core_full').setDepth(6).setVisible(false);
    this.boss = G.add.container(0, 0, [body]).setDepth(6);
    const frags = FRAGS.map((p, i) => ({
      i, kind: p.kind, x: p.x, base: p.y + 18,
      glow: G.add.ellipse(p.x, p.y + 14, 60, 18, KCOL[p.kind], 0.3).setDepth(4).setVisible(false),
      img: G.add.image(p.x, p.y + 18, TEX[p.kind]).setOrigin(0.5, 1).setDepth(p.y + 18).setVisible(false),
      size: 0, alone: 0, calmed: false, stat: false, atkIn: 0, talkIn: 0, talkN: 0, shown: false
    }));
    const anchors = ANCHORS.map(p => ({
      x: p.x, y: p.y, left: 0, on: false, shown: false,
      ring: G.add.image(p.x, p.y + 4, 'anim_rs_ring').setDepth(3).setVisible(false),
      shadow: G.add.ellipse(p.x + 2, p.y + 2, 26, 7, 0x02030a, 0.5).setDepth(p.y - 1).setVisible(false),
      img: G.add.image(p.x, p.y + 4, 'anim_rs_anchor').setOrigin(0.5, 1).setDepth(p.y).setVisible(false)
    }));
    const fx = G.add.graphics().setDepth(3), ui = G.add.graphics().setDepth(300);
    // the headline ticker: a news band in the sky, above the play field,
    // so it never covers a player
    const back = G.add.rectangle(0, 0, 200, 14, 0x5a0e1a, 0.95).setStrokeStyle(1, 0x1c0e24);
    const line = G.add.rectangle(0, 7, 200, 1, 0xe03a4a, 1);
    const text = txt(G, 0, 0, '', { size: 12, ox: 0.5, oy: 0.5, color: '#f2ecff' });
    const box = G.add.container(BOSS.x, 34, [back, line, text]).setDepth(260).setVisible(false);
    const jamImg = G.add.image(0, 0, 'anim_rs_jam').setDepth(430).setVisible(false);
    const litTag = txt(G, 58, 34, '', { size: 12, ox: 0.5, oy: 0.5, color: '#9ef0c0' }).setDepth(423).setStroke('#140f26', 3).setVisible(false);
    const routes = G.add.image(0, 0, 'anim_rs_routes').setOrigin(0).setDepth(2).setAlpha(0);
    this.view = { body, core, coreFull, frags, anchors, fx, ui, ticker: { box, back, line, text, shown: 0 }, jamImg, litTag, routes };
    ST = {
      ...this.view, phase: 1, t: 0, area: AREA, shards: [], shardN: 0, plates: 0,
      drops: [], bolts: [], waves: [], aims: [], cinders: [], rings: [], coins: [], zaps: [], flashes: [], shocks: [], tags: [],
      my: [0, 0, 0], myH: [0, 0, 0], peerH: [0, 0, 0], burstLog: [], bursts: 0, jam: 0, demo: false, gone: false
    };
    startPhase(G, 1);
  },

  start(G) {
    ST = { ...ST, ...this.view, gone: false, demo: false, t: 0, saidStatic: false };
    const hull = G.hero.list[G.hero.list.length - 1];
    hull.setTexture('anim_rs_foot').setScale(1);
    clearPhase(G);
    startPhase(G, G.phase);
  },

  nextPhase(G) {
    clearPhase(G);
    startPhase(G, G.phase);
  },

  demo(G, done) {
    const n = G.phase, steps = demoScript(G, n), end = steps[steps.length - 1][0];
    ST.demo = true;
    let t = 0;
    const ticking = G.time.addEvent({ delay: 30, loop: true, callback: () => {
      t += 30;
      ST.t += 30;
      steps.forEach(([ms, fn]) => { if (fn && t >= ms && t - 30 < ms) fn(); });
      if (n === 2) {
        // the fragments fly out from the shell to their spots
        if (ST.fly != null) {
          ST.fly = Math.min(1, ST.fly + 30 / 1000);
          const k = ST.fly;
          ST.frags.forEach(f => f.img.setPosition(SHELL_AT.x + (f.x - SHELL_AT.x) * k, SHELL_AT.y + (f.base - SHELL_AT.y) * k - Math.sin(k * Math.PI) * 30).setScale(0.4 + k * 0.5));
        } else if (t > 2400) {
          // the ember storm, left alone, grows fast and bursts
          const e = ST.frags[0];
          if (t < 5300) e.size = Math.min(1, e.size + 30 / 3600);
          if (t >= 5300 && t - 30 < 5300) burstFrag(G, e);
          ST.frags.forEach(f => fragView(G, f));
        }
      }
      if (n === 3) anchorStep(G, 30);
      hazardStep(G, 30);
      ST.shocks = ST.shocks.filter(s => (s.r += 160 * 0.03) < 76);
      ST.body.y = BOSS.y - STORM_CY + Math.sin(ST.t / 500) * 1.5;
      drawFx(G);
      if (t >= end) {
        ticking.remove();
        ST.demo = false;
        ST.fly = null;
        clearPhase(G);
        startPhase(G, n);
        done();
      }
    } });
  },

  targets(G) {
    if (!ST || !ST.frags) return [];
    if (ST.phase === 1) return [{ x: SHELL_AT.x, y: SHELL_AT.y, shell: true, open: true }];
    if (ST.phase === 2) return aliveFrags().filter(f => f.shown).map(f => ({ ...fragMid(f), frag: f.i, open: 1 + Math.floor(f.size * 3) }));
    return [{ x: CORE_AT.x, y: CORE_AT.y, core: true, open: true }];
  },

  hit(G, t) {
    if (t.shell) {
      G.damage(HIT1);
      burst(G, t.x + (Math.random() - 0.5) * 30, t.y + (Math.random() - 0.5) * 20, 0xd070ff, 6, 16);
      ST.body.setTint(0xffd8ff); G.time.delayedCall(70, () => ST && ST.body.clearTint());
      sfx.play('crack');
      return;
    }
    if (t.frag != null) {
      const f = ST.frags[t.frag];
      if (!f || f.calmed) return;
      hurtFrag(G, f.i, HIT2);
      shrink(G, f);
      ST.myH[f.i]++;
      G.mine('h', ST.myH.slice());
      burst(G, t.x, t.y, KCOL[f.stat ? 'static' : f.kind], 8, 18);
      f.img.setTint(0xffffff); G.time.delayedCall(70, () => ST && f.img.clearTint());
      sfx.play('crack');
      return;
    }
    if (t.core) {
      G.damage(HIT3);
      burst(G, t.x + (Math.random() - 0.5) * 20, t.y + (Math.random() - 0.5) * 20, 0xd070ff, 6, 16);
      ST.coreFull.setTint(0xffd8ff); G.time.delayedCall(70, () => ST && ST.coreFull.clearTint());
      sfx.play('crack');
    }
  },

  progress(G) {
    if (!ST || !ST.my || ST.phase !== 2) return null;
    return 100 - ST.frags.reduce((a, f) => a + left(G, f.i), 0);
  },

  update(G, dt) {
    ST.t += dt;
    const ph = G.phase;
    ST.body.y = BOSS.y - STORM_CY + Math.sin(ST.t / 500) * 1.5;
    if (ST.phase === 1) shellStep(G, dt);
    else if (ST.phase === 2) {
      fragStep(G, dt);
      ST.frags.forEach(f => !f.calmed && fragView(G, f));
      ST.core.y = CORE_AT.y + Math.sin(ST.t / 400) * 2;
    } else {
      anchorStep(G, dt);
      coreStep(G, dt);
      ST.coreFull.y = CORE_AT.y + Math.sin(ST.t / (180 * PACE[litCount()])) * 2;
    }
    hazardStep(G, dt);
    if (G.phase !== ph || G.over) return;
    // the last fragment: make sure the bar reads empty
    if (ST.phase === 2 && !aliveFrags().length && G.hp > 0 && !G.team) G.damage(G.hp);
    drawFx(G);
  },

  // The fragments fall back into the globe, the trade routes light up, and the
  // last rift seals.
  finale(G, done) {
    ST.gone = true;
    clearPhase(G);
    ST.litTag.setVisible(false);
    ST.jamImg.setVisible(false);
    if (ST.note) { ST.note.destroy(); ST.noteBack.destroy(); ST.note = null; }
    ST.anchors.forEach(a => { a.img.setTexture('anim_rs_anchor'); a.ring.setTexture('anim_rs_ring'); });
    sfx.play('heal');
    G.cameras.main.shake(500, 0.008);
    // three pieces drop out of the core, back into the globe where they came from
    FRAGS.forEach((p, i) => {
      const img = G.add.image(CORE_AT.x, CORE_AT.y, TEX[p.kind]).setOrigin(0.5, 1).setScale(0.4).setDepth(p.y + 18);
      G.tweens.add({ targets: img, x: p.x, y: p.y + 18, scaleX: 0.9, scaleY: 0.9, duration: 900, delay: 300 + i * 350, ease: 'Quad.easeIn', onComplete: () => {
        burst(G, p.x, p.y + 12, KCOL[p.kind], 18, 34);
        sfx.play('drum');
        G.tweens.add({ targets: img, y: p.y + 34, scaleY: 0.1, alpha: 0, duration: 600 });
      } });
    });
    G.tweens.add({ targets: ST.coreFull, alpha: 0, scaleX: 0.5, scaleY: 0.5, delay: 1400, duration: 900 });
    G.tweens.add({ targets: ST.routes, alpha: 1, delay: 1600, duration: 1500 });
    G.time.delayedCall(1900, () => floatText(G, 240, 196, 'The fragments fall back into the globe. The trade routes light up again.', '#ffe090'));
    G.time.delayedCall(4600, done);
  }
};

// For stills and the watch page.
export const RS = { ANCHOR_W, ANCHOR_H, RING_W, RING_H, AREA, GLOBE, BOSS, FRAGS, ANCHORS, STORM_W, STORM_H, STORM_CX, STORM_CY, onGlobe, cities, routePts, LINKS,
  SHELL_AT, CORE_AT, ORIGIN, HIT1, HIT2, HIT3, SHARES, SHRINK, TEX_H, PACE, BURST_HEAL, left, fragMid, fragScale, litCount, holdMs, growBase, aimOf };
export const __P = { paintGlobe, paintStatic, paintRoutes, paintStorm, paintCore, paintCoreFull, paintEmber, paintTide, paintMarket, paintStatic1, paintJam, paintAnchor, paintRing, paintDrop, paintSplash, paintWave, paintBolt, paintWarn, paintShard, paintFoot, paintCinder, paintCoin, paintRoutesLit };

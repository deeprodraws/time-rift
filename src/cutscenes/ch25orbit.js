// Chapter 25, shot 1: the planet tied together. A round lit globe drawn from real
// longitudes and latitudes (day in the west, night and city lights in the east),
// undersea cables, jet routes and communications satellites. Facts: Stearns 8th
// ed., chapter 25 (jet travel from 1948, satellites from 1957, the mid-1960s
// Intelsat system, the internet). Original art, painted in code.

import { rect, poly, oval, curve, stroke, onto, rnd } from '../core/anime.js';
import { W, H, ease, zoomTo } from './kit.js';
import { hash } from './scenery.js';

// ---------------------------------------------------------------- real coastlines

// Rough coastlines as [longitude, latitude] pairs. The globe asks, for every screen
// pixel, which longitude and latitude it shows, so shapes and cities are where they are.
const LAND = [
  // Europe and Asia
  [[-5.5, 36], [-9, 37], [-9.5, 39], [-9, 43], [-2, 43.5], [-1.5, 46], [-4.5, 48.5], [-1.5, 49.5], [2, 51], [5, 53], [8.5, 54], [8.5, 57], [10.5, 57.5], [12, 54.5], [14, 54], [19, 54.7], [21, 56], [23.5, 59.3], [29, 60], [22, 60.5], [21, 63], [25, 65], [21, 65.5], [17.5, 62], [19, 60], [17, 57], [12.5, 56], [11, 59], [8, 58], [5, 58.5], [5, 62], [10, 64], [14, 67.5], [20, 70], [26, 71], [32, 70], [40, 67.5], [60, 68], [70, 73], [80, 73], [100, 77], [113, 74], [130, 71], [140, 72], [160, 70], [178, 66], [162, 60], [156, 51], [155, 57], [142, 59], [137, 54], [142, 53], [140, 48], [132, 43], [129, 35], [126, 34.5], [126, 38], [121, 40], [118, 38], [122, 37], [119, 35], [122, 31], [121, 27], [117, 23], [110, 21], [106, 20], [108, 16], [109, 12], [105, 9], [100, 13], [99, 9], [104, 1.5], [101, 3], [98, 8], [98, 16], [94, 17], [92, 22], [88, 22], [86, 20], [80, 15], [80, 10], [77.5, 8], [76, 10], [73, 16], [72.8, 21], [70, 21], [67, 25], [61, 25], [57, 26], [56.5, 27], [52, 28], [50, 30], [48, 30], [48.5, 28], [50, 26], [51, 24.5], [54, 24], [56, 26], [56.5, 24], [59.5, 22.5], [57, 19], [52, 16], [48, 14], [43.5, 12.8], [42.8, 16], [39, 21.5], [35, 28], [34, 27.8], [34.5, 31.5], [35, 33.5], [36, 36], [34, 36.5], [30, 36.5], [27, 37], [26.5, 40], [29, 41], [28, 41.2], [23, 40], [22, 37], [21, 38.5], [19.5, 41], [18, 43], [13.5, 45.5], [12.5, 44], [18.5, 40], [16, 38], [15.5, 40], [12, 42], [10, 44], [8, 44], [6, 43], [3, 43], [0, 39], [-0.5, 38], [-2, 36.8]],
  // Africa
  [[-5.9, 35.8], [10, 37], [11, 33], [20, 31.5], [25, 31.5], [32, 31.3], [34, 28], [33, 27], [35, 24], [37, 20], [39, 15.5], [43, 12], [51, 11.8], [46, 6], [41, -2], [39, -6], [40, -15], [35, -24], [33, -28], [28, -33], [20, -35], [18, -32], [14, -23], [12, -15], [13, -6], [9, 3], [5, 6], [-4, 5], [-8, 4.5], [-13, 8], [-17, 14.7], [-16.5, 20], [-13, 27], [-10, 30], [-9.5, 32]],
  [[-5.5, 50], [1.5, 51], [1.8, 53], [-0.5, 54.5], [-2, 57.5], [-4, 58.5], [-6, 56.5], [-5, 54.5], [-3, 53.5], [-4.5, 52]],   // Britain
  [[-10, 52], [-6, 52], [-6, 54.5], [-8.5, 54.5]],                                                                             // Ireland
  [[-24, 65.5], [-22, 64], [-18, 63.5], [-14, 65], [-16, 66.5], [-22, 66]],                                                    // Iceland
  [[-43, 60], [-50, 63], [-54, 68], [-58, 75], [-68, 78], [-60, 82], [-30, 83.5], [-18, 80], [-20, 72], [-22, 70], [-30, 68], [-40, 65]],   // Greenland
  [[-35, -5], [-48, -1], [-52, 5], [-62, 10], [-72, 11], [-60, -10], [-55, -30], [-48, -26], [-40, -20], [-37, -12]],          // the bulge of South America
  [[44, -25], [47, -25], [50, -16], [49, -12], [46, -16], [43.5, -17], [43.5, -22]],                                           // Madagascar
  [[80, 9.8], [81.8, 8], [81.5, 6.2], [80, 6], [79.8, 8]],                                                                     // Sri Lanka
  [[130, 31], [131.5, 33.5], [132, 34], [135, 33.5], [137, 34.6], [140, 35], [141, 38], [141.5, 41.5], [140, 40], [137, 37], [133, 35.5], [131, 34.5], [129.5, 33]],   // Japan
  [[140, 42], [142, 42], [145, 43], [142, 45.5], [141, 43.5]],
  [[95, 5.5], [98, 4], [104, -2], [106, -5.8], [102, -4], [98, 1]],                                                            // Sumatra
  [[105, -6.8], [108, -6.2], [114.5, -7.6], [114, -8.6], [106, -7.6]],                                                         // Java
  [[109, 1], [113, 3], [117, 7], [119, 1], [116, -3.5], [110, -3]],                                                            // Borneo
  [[120, -5], [120, 1], [125, 1.5], [122, -1], [123, -5]],                                                                     // Sulawesi
  [[132, -1], [141, -2.5], [150, -10], [143, -8], [138, -8], [133, -4]],                                                       // New Guinea
  [[120, 18.5], [122.5, 18], [122, 14], [124, 13], [121, 13.5], [120, 16]], [[122, 8], [126.5, 9], [126, 6], [122.5, 6.5]],    // the Philippines
  [[121, 25], [122, 25], [121, 22], [120, 23]],                                                                                // Taiwan
  [[114, -22], [122, -18], [130, -12], [136, -12], [136, -15], [141, -16], [142, -11], [146, -19], [153, -26], [150, -37], [140, -38], [132, -32], [115, -35]],   // Australia
];
const SEAS = [
  [[48, 30], [51, 27], [53, 25.5], [56, 26.6], [56, 25], [52, 24], [50, 26]],                                                   // the Persian Gulf
  [[28, 41.5], [28, 44], [30, 46], [33, 46], [35, 45], [38, 47], [40, 43], [41.5, 41.5], [37, 41], [32, 42], [29, 41.2]],       // the Black Sea
  [[47, 45], [50, 46.5], [53, 45], [54, 41], [53, 37], [50, 37], [49, 40], [47, 43]],                                           // the Caspian
];
const boxed = list => list.map(pts => ({ pts, x0: Math.min(...pts.map(p => p[0])), x1: Math.max(...pts.map(p => p[0])), y0: Math.min(...pts.map(p => p[1])), y1: Math.max(...pts.map(p => p[1])) }));
const LANDS = boxed(LAND), WATERS = boxed(SEAS);
const inside = ({ pts, x0, x1, y0, y1 }, lo, la) => {
  if (lo < x0 || lo > x1 || la < y0 || la > y1) return false;
  let in_ = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i], [xj, yj] = pts[j];
    if ((yi > la) !== (yj > la) && lo < (xj - xi) * (la - yi) / (yj - yi) + xi) in_ = !in_;
  }
  return in_;
};
const isLand = (lo, la) => !WATERS.some(w => inside(w, lo, la)) && (la < -68 || LANDS.some(p => inside(p, lo, la)));

// ---------------------------------------------------------------- the camera on the globe

const RAD = Math.PI / 180, G = { cx: 236, cy: 180, R: 152, lat0: 12 * RAD, lon0: 52 * RAD };
const unit = v => { const d = Math.hypot(...v); return v.map(x => x / d); };
const SUN = unit([-0.82, 0.24, 0.52]);

// A place on Earth as a point in front of us: x right, y up, z toward us (radius 1).
function view(lon, lat) {
  const p = lat * RAD, dl = lon * RAD - G.lon0, s0 = Math.sin(G.lat0), c0 = Math.cos(G.lat0);
  return [Math.cos(p) * Math.sin(dl), c0 * Math.sin(p) - s0 * Math.cos(p) * Math.cos(dl), s0 * Math.sin(p) + c0 * Math.cos(p) * Math.cos(dl)];
}
const screen = ([x, y]) => [G.cx + G.R * x, G.cy - G.R * y];
const onGlobe = (lon, lat) => screen(view(lon, lat)).map(Math.round);

// The way over the globe from a to b (the short way round), lifted by up: screen
// points, or null where the planet hides them.
function arc(a, b, up, n = 46) {
  const A = view(...a), B = view(...b), th = Math.acos(Math.max(-1, Math.min(1, A[0] * B[0] + A[1] * B[1] + A[2] * B[2])));
  return Array.from({ length: n + 1 }, (_, i) => {
    const k = i / n, p = Math.sin((1 - k) * th) / Math.sin(th), q = Math.sin(k * th) / Math.sin(th), h = 1 + up * Math.sin(Math.PI * k);
    const v = [0, 1, 2].map(j => (A[j] * p + B[j] * q) * h);
    return v[2] < 0 && Math.hypot(v[0], v[1]) < 1 ? null : screen(v);
  });
}

// ---------------------------------------------------------------- the surface

// Value noise from a table of fixed random numbers, so that baking stays quick.
const TABLE = (() => { const r = rnd(77), t = new Float32Array(4096); for (let i = 0; i < 4096; i++) t[i] = r(); return t; })();
function noise(x, y, z) {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z);
  let u = x - i, v = y - j, w = z - k; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w);
  const n = (i * 73 + j * 179 + k * 283) & 4095;
  const a = TABLE[n], b = TABLE[(n + 73) & 4095], c = TABLE[(n + 179) & 4095], d = TABLE[(n + 252) & 4095];
  const e = TABLE[(n + 283) & 4095], f = TABLE[(n + 356) & 4095], g = TABLE[(n + 462) & 4095], h = TABLE[(n + 535) & 4095];
  const p = a + (b - a) * u, q = c + (d - c) * u, r = e + (f - e) * u, t = g + (h - g) * u, lo = p + (q - p) * v;
  return lo + (r + (t - r) * v - lo) * w;
}
const fbm = (x, y, z, n = 4) => { let s = 0, a = 0.5, t = 0; for (let i = 0; i < n; i++) { s += a * noise(x, y, z); t += a; x = x * 2.03 + 7.1; y = y * 2.03 + 3.3; z = z * 2.03 + 1.7; a *= 0.5; } return s / t; };
const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const lerp = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

const DESERT = [[10, 23, 30, 9.5], [-8, 22, 12, 9], [28, 24, 10, 9], [47, 22, 13, 10], [58, 32, 11, 7], [71, 26, 4, 5], [88, 40, 14, 5], [104, 43, 12, 5], [60, 43, 13, 6], [19, -23, 9, 8], [133, -25, 18, 10], [47, 6, 6, 6]];
const JUNGLE = [[20, 0, 14, 9], [-5, 8, 10, 4], [103, 14, 10, 10], [113, 0, 20, 8], [141, -5, 10, 5], [-60, -5, 18, 12], [48, -17, 3, 8], [76, 12, 3, 7], [92, 25, 6, 5]];
const RANGES = [[[72, 36], [78, 33], [84, 29.5], [92, 28], [98, 29]], [[69, 37], [76, 38], [80, 36]], [[70, 41], [80, 42], [90, 43]], [[44, 38], [50, 33], [56, 28]], [[38, 44], [47, 41]], [[5, 45], [10, 46.5], [16, 47]], [[-8, 31], [0, 34], [8, 36]], [[38, 14], [39, 8]], [[36, 1], [34, -5], [35, -12]], [[59, 52], [59, 60], [62, 67]], [[7, 61], [12, 64], [18, 69]], [[28, -31], [31, -25]], [[85, 50], [95, 47], [104, 47]], [[100, 33], [103, 28], [100, 23]]];
const patch = (list, lo, la) => { let m = 0; for (const [x, y, rx, ry] of list) m = Math.max(m, 1 - smooth(0.6, 1.25, Math.hypot((lo - x) / rx, (la - y) / ry))); return m; };
function ridge(lo, la) {
  let h = 0;
  for (const r of RANGES) for (let i = 1; i < r.length; i++) {
    const [ax, ay] = r[i - 1], [bx, by] = r[i];
    if (lo < Math.min(ax, bx) - 6 || lo > Math.max(ax, bx) + 6 || la < Math.min(ay, by) - 6 || la > Math.max(ay, by) + 6) continue;
    const dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((lo - ax) * dx + (la - ay) * dy) / (dx * dx + dy * dy)));
    h = Math.max(h, 1 - smooth(0, 4.2, Math.hypot(lo - ax - dx * t, la - ay - dy * t)));
  }
  return h;
}
const height = (lo, la) => { const h = ridge(lo, la); if (!h) return 0;
  const f = 1 - Math.abs(fbm(lo * 0.55, la * 0.55, 3, 4) * 2 - 1);          // crests and valleys
  return h * f * f * 1.25; };

function landColour(lo, la, n1, n2) {
  const L = lo + (n1 - 0.5) * 12, B = la + (n2 - 0.5) * 10;
  let col = lerp([84, 116, 62], [56, 96, 54], smooth(0.4, 0.65, n2));                              // farms and woods
  col = lerp(col, [46, 80, 60], smooth(47, 55, B));                                               // northern forest
  col = lerp(col, [138, 140, 112], smooth(62, 70, B));                                            // tundra
  col = lerp(col, [34, 96, 46], patch(JUNGLE, L, B));
  const d = patch(DESERT, L, B);
  if (d) col = lerp(col, lerp([214, 176, 112], [182, 134, 82], smooth(0.35, 0.7, fbm(lo * 0.22, la * 0.22, 9, 3))), Math.min(1, d * 1.25));
  if (lo > 76 && lo < 100 && la > 29 && la < 37.5) col = lerp(col, [168, 146, 118], 0.8);          // the Tibetan plateau
  if (lo > 30 && lo < 33.4 && la > 22 && la < 31.6 && Math.abs(lo - 31.6) < 1 + Math.max(0, la - 29)) col = [72, 126, 60];   // the Nile
  if (B > 76 || (lo < -17 && la > 62 && la < 84) || la < -68) col = [226, 236, 248];               // ice
  return col.map(v => v * (0.86 + n1 * 0.3));
}

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

// Big cities, for the lights of the night side.
const CITIES = [[139.7, 35.7], [135.5, 34.7], [127, 37.5], [116.4, 39.9], [117.2, 39.1], [121.5, 31.2], [118.8, 32], [114.3, 30.6], [104, 30.7], [113.3, 23.1], [114.2, 22.3], [121.5, 25], [121, 14.6], [106.7, 10.8], [100.5, 13.8], [103.8, 1.4], [106.8, -6.2], [112.7, -7.3], [90.4, 23.7], [88.4, 22.6], [80.3, 13.1], [77.6, 13], [78.5, 17.4], [72.9, 19], [77.2, 28.6], [74.3, 31.5], [67, 24.9], [69.2, 34.5], [51.4, 35.7], [46.7, 24.7], [55.3, 25.2], [44.4, 33.3], [31.2, 30], [29, 41], [37.6, 55.8], [30.3, 59.9], [30.5, 50.4], [12.5, 41.9], [2.35, 48.85], [-0.1, 51.5], [13.4, 52.5], [-3.7, 40.4], [3.4, 6.5], [36.8, -1.3], [28, -26.2], [151, -33.9], [126.5, 45.8], [123.4, 41.8], [108.9, 34.3], [76.9, 43.2], [82.9, 55], [92.9, 56], [87.6, 43.8], [131.9, 43.1]];

function paintEarth(c) {
  const { cx, cy, R, lat0, lon0 } = G, s0 = Math.sin(lat0), c0 = Math.cos(lat0), x0 = cx - R - 1, y0 = cy - R - 1, w = R * 2 + 2, h = Math.min(H, cy + R + 1) - y0;
  const img = c.getImageData(x0, y0, w, h), a = img.data;
  const at = (dx, dy, dz) => { const la = Math.asin(Math.max(-1, Math.min(1, dy * c0 + dz * s0))), dl = Math.atan2(dx, dz * c0 - dy * s0); return [(((lon0 + dl) / RAD + 540) % 360) - 180, la / RAD]; };
  // first the shapes, so the sea can shallow toward every coast
  const mask = new Uint8Array(w * h), geo = new Float32Array(w * h * 2);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const dx = (x0 + i + 0.5 - cx) / R, dy = (cy - y0 - j - 0.5) / R, rr = dx * dx + dy * dy;
    if (rr >= 1) continue;
    const [lo, la] = at(dx, dy, Math.sqrt(1 - rr)), n = j * w + i;
    geo[n * 2] = lo; geo[n * 2 + 1] = la;
    mask[n] = isLand(lo + (noise(lo * 0.5, la * 0.5, 1) - 0.5) * 1.3, la + (noise(lo * 0.5, la * 0.5, 5) - 0.5) * 1.3) ? 2 : 1;
  }
  const near = (i, j, r) => [[r, 0], [-r, 0], [0, r], [0, -r], [r * 0.7, r * 0.7], [-r * 0.7, r * 0.7], [r * 0.7, -r * 0.7], [-r * 0.7, -r * 0.7]].some(([u, v]) => mask[(j + Math.round(v)) * w + i + Math.round(u)] === 2);
  const halfway = unit([SUN[0], SUN[1], SUN[2] + 1]);
  // clouds: long streaks round the planet, worked out once and read twice (for the shadow)
  const clouds = new Float32Array(w * h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const n = j * w + i; if (!mask[n]) continue;
    const p = geo[n * 2 + 1] * RAD, q = geo[n * 2] * RAD, X = Math.cos(p) * Math.cos(q), Y = Math.sin(p), Z = Math.cos(p) * Math.sin(q);
    clouds[n] = smooth(0.54, 0.74, fbm(X * 4.2 + fbm(X * 3, Y * 3, Z * 3, 2) * 2.4, Y * 9.5, Z * 4.2 + fbm(Z * 3, X * 3, Y * 3, 2) * 2.4, 4));
  }
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const n = j * w + i; if (!mask[n]) continue;
    const dx = (x0 + i + 0.5 - cx) / R, dy = (cy - y0 - j - 0.5) / R, dz = Math.sqrt(1 - dx * dx - dy * dy);
    const lo = geo[n * 2], la = geo[n * 2 + 1], p = la * RAD, q = lo * RAD, ex = Math.cos(p) * Math.cos(q), ey = Math.sin(p), ez = Math.cos(p) * Math.sin(q);
    const n1 = fbm(ex * 17, ey * 17, ez * 17), n2 = fbm(ex * 7 + 9, ey * 7, ez * 7 + 4), land = mask[n] === 2;
    const lit = dx * SUN[0] + dy * SUN[1] + dz * SUN[2], day = smooth(-0.1, 0.22, lit);
    let col;
    if (land) {
      col = landColour(lo, la, n1, n2);
      const hi = height(lo, la);
      if (hi > 0.02) {                                                   // mountains, lit from the west
        const slope = height(lo + 0.6, la - 0.25) - height(lo - 0.6, la + 0.25);
        col = lerp(col, [142, 116, 92], Math.min(0.55, hi));
        col = col.map(v => v * (1 + Math.max(-0.3, Math.min(0.42, slope * 1.1))));
        if (hi > 0.66 && n1 > 0.52 && la > 26) col = lerp(col, [236, 240, 252], 0.8);
      }
    } else {
      col = lerp([18, 62, 122], [28, 92, 148], n2);
      if (near(i, j, 4)) col = lerp(col, [50, 132, 170], 0.55);
      if (near(i, j, 1.5)) col = [80, 162, 184];
      if (la > 74 + n1 * 8) col = [206, 222, 240];                       // pack ice
    }
    const cl = clouds[n], sh = clouds[Math.max(0, n - w * 2 + 3)];
    col = col.map(v => v * (1 - sh * 0.32 * (1 - cl)));
    col = lerp(col, [240, 244, 252], cl * 0.92);
    // day, dusk and night
    const sunk = col.map(v => v * (0.3 + 0.86 * Math.pow(Math.max(0, lit), 0.6)));
    const night = [col[0] * 0.07 + 6, col[1] * 0.08 + 9, col[2] * 0.14 + 25];
    let out = lerp(night, sunk, day);
    const dusk = Math.max(0, 1 - Math.abs(lit - 0.07) / 0.17);
    out = lerp(out, [220, 108, 72], dusk * (0.18 + cl * 0.4));
    if (!land) { const spec = Math.pow(Math.max(0, dx * halfway[0] + dy * halfway[1] + dz * halfway[2]), 26) * (1 - cl); out = lerp(out, [255, 244, 204], Math.min(0.85, spec * (0.55 + n1 * 0.9))); }
    // the air thickens toward the edge
    const rim = Math.pow(1 - dz, 2.3);
    out = lerp(out, lerp([30, 52, 120], [146, 204, 255], day), Math.min(0.9, rim * 1.15));
    const d = (BAYER[(i & 3) + (j & 3) * 4] / 16 - 0.5) * 12, o = n * 4;
    a[o] = Math.round((out[0] + d) / 9) * 9; a[o + 1] = Math.round((out[1] + d) / 9) * 9; a[o + 2] = Math.round((out[2] + d) / 9) * 9; a[o + 3] = 255;
  }
  c.putImageData(img, x0, y0);
  // city lights: each city and the towns strung out around it
  const r = rnd(33);
  CITIES.forEach(([lo, la], k) => {
    for (let i = 0; i < 70; i++) {
      const far = i < 8 ? 0.8 : 6, L = lo + (r() - 0.5) * (r() * far) * 2, B = la + (r() - 0.5) * (r() * far) * 1.5, v = view(L, B);
      if (v[2] <= 0.04 || !isLand(L, B)) continue;
      const lit = v[0] * SUN[0] + v[1] * SUN[1] + v[2] * SUN[2];
      if (lit > 0.08) continue;
      const [x, y] = screen(v);
      c.globalAlpha = Math.min(1, (0.1 - lit) * 4) * (i < 8 ? 1 : 0.5 + r() * 0.4);
      rect(c, i < 8 ? '#ffe9a8' : i % 3 ? '#f2a84c' : '#ffd470', x, y, i < 2 ? 2 : 1, i === 0 ? 2 : 1);
    }
  });
  c.globalAlpha = 1;
}

function paintSpace(c) {
  rect(c, '#02030b', 0, 0, W, H);
  // the band of our galaxy, and stars
  const img = c.getImageData(0, 0, W, H), a = img.data;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const d = Math.abs((x - 330) * 0.42 + (y - 60) * 0.9) / 70, k = d < 1 ? (1 - d) * Math.max(0, fbm(x / 34, y / 34, 2) - 0.34) * 2.2 : 0;
    const q = Math.floor(k * 9 + BAYER[(x & 3) + (y & 3) * 4] / 16) / 9, o = (y * W + x) * 4;
    a[o] = 2 + q * 46; a[o + 1] = 3 + q * 34; a[o + 2] = 11 + q * 70;
  }
  c.putImageData(img, 0, 0);
  const r = rnd(5);
  for (let i = 0; i < 520; i++) { c.globalAlpha = 0.3 + r() * 0.7; rect(c, ['#c8d0ff', '#8c9cd8', '#fff0d0', '#ffd0b0'][(r() * 4) | 0], r() * W, r() * H, 1, 1); }
  c.globalAlpha = 1;
  for (let i = 0; i < 9; i++) { const x = hash(i, 1) * W, y = hash(i, 2) * 150; rect(c, '#e8f0ff', x - 1, y, 3, 1); rect(c, '#e8f0ff', x, y - 1, 1, 3); }
  // the sun, just off to the west
  {
    const sun = c.getImageData(0, 0, W, H), d = sun.data;
    for (let y = 0; y < H; y++) for (let x = 0; x < 150; x++) {
      const q = Math.hypot(x - 4, (y - 112) * 1.08), wide = Math.max(0, 1 - q / 140) ** 2, core = Math.max(0, 1 - q / 56) ** 2, dith = BAYER[(x & 3) + (y & 3) * 4] / 16 / 14, o = (y * W + x) * 4;
      const a1 = Math.floor((wide * 0.75 + dith) * 14) / 14, a2 = Math.floor((core + dith) * 14) / 14;
      [[96, 130, 220], [255, 222, 168]].forEach((col, n) => { for (let k = 0; k < 3; k++) d[o + k] += (col[k] - d[o + k]) * Math.min(1, n ? a2 : a1); });
    }
    c.putImageData(sun, 0, 0);
  }
  for (const [dx, dy] of [[1, 0], [0, 1], [0.7, 0.7], [0.7, -0.7]]) for (let t = 6; t < 66; t++) { c.globalAlpha = Math.max(0, 0.8 - t / 70); rect(c, '#fff4d0', 4 + dx * t, 112 + dy * t); rect(c, '#fff4d0', 4 - dx * t, 112 - dy * t); }
  c.globalAlpha = 1;
  oval(c, '#fff2c8', 4, 112, 11, 11); oval(c, '#ffffff', 4, 112, 8, 8);
  // the thin blue air around the planet, brightest toward the sun
  const { cx, cy, R } = G, air = c.getImageData(0, 0, W, H), b = air.data;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const dx = (x + 0.5 - cx) / R, dy = (cy - y - 0.5) / R, rho = Math.hypot(dx, dy), out = (rho - 1) * R;
    if (out < 0 || out > 15) continue;
    const face = smooth(-0.55, 0.55, (dx * SUN[0] + dy * SUN[1]) / rho), dusk = Math.max(0, 1 - Math.abs(face - 0.28) / 0.22);
    let k = Math.pow(1 - out / 15, 2.2) * (0.16 + face * 0.84); k = Math.floor(k * 8 + BAYER[(x & 3) + (y & 3) * 4] / 16) / 8;
    const col = lerp(lerp([80, 150, 255], [200, 232, 255], Math.max(0, 1 - out / 3)), [255, 138, 92], dusk * 0.8), o = (y * W + x) * 4;
    for (let n = 0; n < 3; n++) b[o + n] = b[o + n] + (col[n] - b[o + n]) * Math.min(1, k);
  }
  c.putImageData(air, 0, 0);
}

// ---------------------------------------------------------------- satellites and a jet

// A communications satellite close by: gold foil drum, two wings of solar cells,
// a round dish and whip aerials. The sun is on the left.
function paintSatellite(c) {
  for (const [x0, dir] of [[2, 1], [92, -1]]) {
    rect(c, '#2a3050', x0, 26, 48, 26);
    for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) { const x = x0 + 2 + i * 7.6, y = 28 + j * 7.7, k = (i * 2 + j) % 5; rect(c, ['#2c4484', '#35529a', '#27396e', '#3f62ac', '#31488c'][k], x, y, 7, 7); rect(c, '#6c90d0', x, y, 7, 1); rect(c, '#18244c', x + 3, y + 1, 1, 6); }
    stroke(c, '#9cc0f8', [[x0 + 4, 50], [x0 + 22, 28]], 2); stroke(c, '#dcecff', [[x0 + 8, 50], [x0 + 26, 28]], 1);
    rect(c, '#c8ccd8', x0, 25, 48, 1); rect(c, '#6c7088', x0, 52, 48, 1); rect(c, '#e8ecf4', dir > 0 ? x0 : x0 + 46, 25, 2, 28);
  }
  rect(c, '#8c90a8', 50, 37, 10, 3); rect(c, '#8c90a8', 82, 37, 10, 3); rect(c, '#e8ecf8', 50, 37, 10, 1);
  // the body, wrapped in crinkled foil
  const r = rnd(9);
  for (let y = 20; y < 60; y++) for (let x = 60; x < 82; x++) {
    const k = (x - 60) / 22, shade = ['#fff0b0', '#f4cc6c', '#d8a448', '#b07c34', '#7c5430', '#4c3438'][Math.max(0, Math.min(5, Math.floor(k * 5 + (hash((x / 3) | 0, (y / 3) | 0, 4) - 0.5) * 2.6)))];
    rect(c, shade, x, y);
  }
  for (let i = 0; i < 46; i++) rect(c, r() > 0.6 ? '#fff8d0' : '#8c5c30', 61 + r() * 19, 21 + r() * 37, 1 + r() * 3, 1);
  for (const y of [28, 44]) { rect(c, '#6c4828', 60, y, 22, 1); rect(c, '#ffe8a0', 60, y + 1, 9, 1); }
  rect(c, '#c8ccd8', 62, 17, 18, 3); rect(c, '#6c7088', 74, 17, 6, 3); rect(c, '#3c3c54', 64, 60, 14, 4); rect(c, '#8c90a8', 66, 64, 10, 3);
  // the dish, tipped toward the Earth below
  stroke(c, '#8c90a8', [[66, 62], [54, 72]], 2);
  oval(c, '#e8ecf4', 46, 76, 15, 11); oval(c, '#a8acc0', 49, 78, 11, 8); oval(c, '#787c98', 51, 79, 7, 5); rect(c, '#f8fcff', 34, 72, 6, 2);
  stroke(c, '#c8ccd8', [[48, 77], [34, 90]], 1); rect(c, '#ffc870', 32, 89, 3, 3);
  stroke(c, '#c8ccd8', [[64, 17], [56, 3]], 1); stroke(c, '#c8ccd8', [[76, 17], [86, 2]], 1); oval(c, '#e8ecf4', 56, 3, 2, 2); oval(c, '#e8ecf4', 86, 2, 2, 2);
}

function paintJet(c) {
  const body = curve([[6, 17], [16, 13], [46, 12], [66, 15], [72, 18], [64, 21], [40, 22], [16, 21], [6, 17]], true);
  poly(c, '#7c88a8', [[34, 14], [46, 14], [30, 2], [24, 2]]);                                       // far wing
  poly(c, '#c8d4e8', body);
  onto(c, () => { rect(c, '#f4f8ff', 0, 11, 80, 4); rect(c, '#8c98bc', 0, 19, 80, 5); rect(c, '#c8505c', 0, 17, 62, 1); });
  poly(c, '#d8e0f0', [[10, 14], [2, 2], [9, 2], [22, 13]]); poly(c, '#c8505c', [[4, 5], [2, 2], [9, 2], [11, 5]]);
  poly(c, '#9ca8c8', [[14, 18], [4, 22], [10, 23], [24, 19]]);
  poly(c, '#e4ecf8', [[36, 19], [50, 19], [30, 33], [23, 33]]); stroke(c, '#8c98bc', [[47, 20], [28, 33]], 1);   // near wing
  oval(c, '#8c98bc', 39, 27, 6, 3); rect(c, '#f4f8ff', 36, 25, 6, 1); rect(c, '#2c3450', 43, 25, 2, 4);
  for (let x = 24; x < 58; x += 4) rect(c, '#2c3c64', x, 15, 2, 2);
  poly(c, '#34487c', [[62, 14], [67, 16], [62, 16]]);
}

// ---------------------------------------------------------------- the shot

const ROUTES = [                          // [from, to, height, colour]
  [[-0.1, 51.5], [28, -26.2], 0.16, '#ffd890'],            // London to Johannesburg, the first jet route
  [[-0.1, 51.5], [72.9, 19], 0.2, '#ffd890'],
  [[31.2, 30], [55.3, 25.2], 0.1, '#ffd890'],
  [[55.3, 25.2], [77.2, 28.6], 0.09, '#ffd890'],
  [[-0.1, 51.5], [139.7, 35.7], 0.2, '#ffd890'],
  [[55.3, 25.2], [103.8, 1.4], 0.18, '#ffd890'],
  [[77.2, 28.6], [121.5, 31.2], 0.14, '#ffd890'],
  [[103.8, 1.4], [139.7, 35.7], 0.14, '#ffd890'],
  [[36.8, -1.3], [2.35, 48.85], 0.17, '#ffd890'],
];
// An undersea cable's way from London round to Hong Kong and Japan.
const CABLE = [[-3, 50.3], [-6, 49], [-10, 44], [-10.5, 37], [-6, 35.9], [3, 37.6], [11, 37.6], [19, 34.5], [28, 33], [32, 31.4], [33, 28], [37, 22], [41, 15.5], [44, 12.2], [52, 13.5], [62, 16], [70, 18], [72.8, 19], [74, 14], [77, 6.5], [83, 5.5], [95, 6.5], [99, 4], [103.8, 1.3], [108, 7], [113, 17], [114.2, 22.2], [123, 27], [132, 32], [139.7, 35]];

export function orbit(A) {
  A.image(A.bake('c25_orbit_world', W, H, c => { paintSpace(c); paintEarth(c); }));
  const cable = [];
  for (let i = 1; i < CABLE.length; i++) for (let k = 0; k < 8; k++) {
    const v = view(CABLE[i - 1][0] + (CABLE[i][0] - CABLE[i - 1][0]) * k / 8, CABLE[i - 1][1] + (CABLE[i][1] - CABLE[i - 1][1]) * k / 8);
    if (v[2] > 0.02) cable.push(screen(v).map(Math.round));
  }
  const routes = ROUTES.map(([a, b, up]) => arc(a, b, up));
  const stops = [[-0.1, 51.5], [28, -26.2], [72.9, 19], [31.2, 30], [55.3, 25.2], [77.2, 28.6], [139.7, 35.7], [103.8, 1.4], [121.5, 31.2], [36.8, -1.3], [2.35, 48.85], [114.2, 22.3], [3.4, 6.5]].map(p => onGlobe(...p));
  let now = 0;
  A.live((c, f) => {
    // the cable: a faint line on the sea floor with messages running both ways along it
    c.globalAlpha = 0.75;
    const shown = Math.floor(cable.length * ease((now - 300) / 2600));
    for (let i = 0; i < shown; i++) rect(c, '#48d8e8', cable[i][0], cable[i][1], 1, 1);
    c.globalAlpha = 1;
    for (let k = 0; k < 7; k++) {
      const i = Math.floor((k * cable.length / 7 + f * (k % 2 ? 3 : -3) + cable.length * 40) % cable.length);
      if (i < shown) { rect(c, '#e8ffff', cable[i][0] - 1, cable[i][1] - 1, 2, 2); if (cable[i - 1]) rect(c, '#70f0ff', cable[i - 1][0], cable[i - 1][1], 1, 1); }
    }
    // jet routes draw themselves one by one, then a plane keeps flying each
    routes.forEach((pts, i) => {
      const k = ease((now - 900 - i * 380) / 1100); if (!k) return;
      const n = Math.floor((pts.length - 1) * k);
      for (let j = 1; j <= n; j++) if (pts[j] && pts[j - 1]) { c.globalAlpha = 0.45 + 0.45 * Math.sin(Math.PI * j / pts.length); stroke(c, ROUTES[i][3], [pts[j - 1], pts[j]], 1); }
      c.globalAlpha = 1;
      const m = k < 1 ? n : Math.floor((f * 0.55 + i * 11) % pts.length), p = pts[m], q = pts[Math.max(0, m - 1)], t = pts[Math.max(0, m - 3)];
      if (p && q && t) { stroke(c, '#fff4d0', [t, p], 1); const dx = p[0] - q[0], dy = p[1] - q[1], d = Math.hypot(dx, dy) || 1; rect(c, '#ffffff', p[0] - 1, p[1] - 1, 3, 3); rect(c, '#ffffff', p[0] - dy / d * 3 - 1, p[1] + dx / d * 3, 2, 1); rect(c, '#ffffff', p[0] + dy / d * 3 - 1, p[1] - dx / d * 3, 2, 1); }
    });
    stops.forEach(([x, y], i) => {
      if (now < 700 + i * 220) return;
      rect(c, '#ffd070', x - 2, y - 1, 5, 3); rect(c, '#ffd070', x - 1, y - 2, 3, 5); rect(c, '#fffbe8', x - 1, y - 1, 3, 3);
      const ring = (f + i * 5) % 18; if (ring < 8) { c.globalAlpha = 0.7 * (1 - ring / 8); for (let a = 0; a < 6.28; a += 0.4) rect(c, '#ffe8a0', x + Math.cos(a) * (3 + ring), y + Math.sin(a) * (2 + ring * 0.7)); c.globalAlpha = 1; }
    });
    // stars that twinkle
    for (let i = 0; i < 26; i++) { const x = hash(i, 7) * W, y = hash(i, 8) * 210; if (Math.hypot(x - G.cx, y - G.cy) > G.R + 16 && (f + i * 7) % 23 < 4) { rect(c, '#ffffff', x - 1, y, 3, 1); rect(c, '#ffffff', x, y - 1, 1, 3); } }
  });
  // two small satellites passing over the far side of the sky
  const small = A.bake('c25_orbit_smallsat', 24, 12, c => { for (const x of [0, 15]) { rect(c, '#35529a', x, 3, 9, 6); rect(c, '#9cc0f8', x, 3, 9, 1); rect(c, '#18244c', x + 4, 4, 1, 5); } rect(c, '#f4cc6c', 10, 2, 4, 8); rect(c, '#b07c34', 12, 2, 2, 8); oval(c, '#e8ecf4', 12, 11, 3, 1); }, { outline: '#0a0c20' });
  const s1 = A.image(small, 40, 40);
  const jet = A.image(A.bake('c25_orbit_jet', 76, 36, paintJet, { outline: '#141830' }), -90, 190);
  const trail = A.image(A.bake('c25_orbit_trail', 130, 4, c => { for (let x = 0; x < 130; x++) { c.globalAlpha = x / 190; rect(c, '#e8f0ff', x, 1 + (hash(x, 3) > 0.7 ? 1 : 0), 1, 2); } }), -220, 214);
  const big = A.image(A.bake('c25_orbit_sat', 142, 96, paintSatellite, { outline: '#0a0c20' }), 322, 8);
  const beam = A.live((c, f) => {
    if (now < 2000) return;
    const sx = big.x + 33, sy = big.y + 90;
    for (const i of [2, 5, 8]) {
      const [x, y] = stops[i];
      for (let k = 0; k < 40; k++) if ((k - f * 2 + i * 3 + 400) % 9 < 3) { c.globalAlpha = 0.8 - k / 90; rect(c, '#bcf4ff', sx + (x - sx) * k / 40, sy + (y - sy) * k / 40, k % 9 < 1 ? 2 : 1, 1); }
    }
    c.globalAlpha = 1;
    if (f % 10 < 3) { rect(c, '#ff6c5c', big.x + 55, big.y + 1, 3, 3); rect(c, '#ff6c5c', big.x + 85, big.y, 3, 3); }
  });
  return {
    tick(t) {
      now = t;
      big.setPosition(322 - t * 0.002, 10 + Math.sin(t / 1700) * 2.5);
      s1.setPosition(44 + t * 0.008, 46 - t * 0.0015);
      const jx = -40 + t * 0.022;
      jet.setPosition(jx, 196 - t * 0.004); trail.setPosition(jx - 126, 213 - t * 0.004);
      zoomTo(A, 1 + 0.09 * ease(t / 8000), 236, 140);
    }
  };
}

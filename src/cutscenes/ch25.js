// Chapter 25's animated shots: the planet tied together by satellites and jet
// routes, a rooftop dish in Kerala, the rift tearing out of a television, the
// two faces of the new world and one shared sky at the end.
// Original art, painted in code. See src/core/anime.js for the kit.

import { rect, poly, oval, blob, curve, stroke, onto, rnd, wash } from '../core/anime.js';
import { cloud, plume, mist } from './smoke.js';
import { W, H, ease, zoomTo, riftTear, heroParty } from './kit.js';
import { glints } from './ch21.js';

// ---------------------------------------------------------------- shared pieces

const STARS = (c, seed, n, y1 = H) => {
  const r = rnd(seed);
  for (let i = 0; i < n; i++) rect(c, r() > 0.85 ? '#fff4d8' : '#8c9cd8', r() * W, r() * y1, r() > 0.95 ? 2 : 1, 1);
};

// A coconut palm: a bending trunk and a crown of drooping fronds.
function palm(c, x, y, top, lean, dark = '#1c2c2c', lit = '#3c5c4c') {
  stroke(c, dark, curve([[x, y], [x + lean * 0.35, (y + top) / 2], [x + lean, top]]), 7, 4);
  const X = x + lean;
  for (const [dx, dy] of [[-44, 18], [-38, -6], [-14, -22], [16, -24], [40, -6], [46, 20], [-4, 26]]) {
    const pts = curve([[X, top], [X + dx * 0.55, top + dy - 8], [X + dx, top + dy + 8]]);
    stroke(c, dark, pts, 7, 1); stroke(c, lit, pts.map(([a, b]) => [a, b - 2]), 2, 1);
    for (let i = 3; i < pts.length - 1; i += 2) stroke(c, dark, [pts[i], [pts[i][0] + Math.sign(dx) * 2, pts[i][1] + 9 - i * 0.4]], 2, 1);
  }
  for (const [dx, dy] of [[-4, 5], [3, 7], [0, 2]]) oval(c, '#5c4428', X + dx, top + dy, 3, 4);
}

// The communications satellite: a drum with two wings of solar cells and a dish.
function satellite(A) {
  return A.bake('c25_sat', 92, 40, c => {
    for (const x of [2, 60]) {
      rect(c, '#24305c', x, 12, 30, 16);
      for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) rect(c, j ? '#3c5490' : '#5c7cc0', x + 1 + i * 6, 13 + j * 8, 5, 7);
      rect(c, '#9cb4e8', x + 1, 13, 28, 1);
    }
    rect(c, '#8c8c9c', 32, 19, 28, 2);
    rect(c, '#c8b48c', 38, 8, 16, 24); rect(c, '#f0e0b4', 38, 8, 5, 24); rect(c, '#8c7458', 50, 8, 4, 24);
    for (let y = 11; y < 30; y += 5) rect(c, '#a8946c', 38, y, 16, 1);
    oval(c, '#e8e8f0', 46, 5, 7, 3); oval(c, '#a8a8b8', 46, 6, 5, 2); rect(c, '#8c8c9c', 45, 6, 2, 3);
  }, { outline: true });
}

// A small standing figure seen from a distance, for crowds and rooftops.
function figure(c, x, y, s, coat, skin = '#b07850', hair = '#1c1418') {
  poly(c, coat, [[x - 6 * s, y], [x - 5 * s, y - 18 * s], [x, y - 21 * s], [x + 5 * s, y - 18 * s], [x + 6 * s, y]]);
  oval(c, skin, x, y - 25 * s, 4 * s, 4.5 * s);
  oval(c, hair, x, y - 28 * s, 4.2 * s, 2.4 * s);
}

// ---------------------------------------------------------------- the planet, with real coastlines

// Rough coastlines as [longitude, latitude] pairs. The globe is drawn by asking, for every
// screen pixel, which longitude and latitude it shows, so the continents have the right shapes
// and every city lands where it really is.
const LAND = {
  eurasia: [[-5.5, 36], [-9, 37], [-9.5, 39], [-9, 43], [-2, 43.5], [-1.5, 46], [-4.5, 48.5], [-1.5, 49.5], [2, 51], [5, 53], [8.5, 54], [8.5, 57], [10.5, 57.5], [12, 54.5], [14, 54], [19, 54.7], [21, 56], [23.5, 59.3], [29, 60], [22, 60.5], [21, 63], [25, 65], [21, 65.5], [17.5, 62], [19, 60], [17, 57], [12.5, 56], [11, 59], [8, 58], [5, 58.5], [5, 62], [10, 64], [14, 67.5], [20, 70], [26, 71], [32, 70], [40, 67.5], [60, 68], [70, 73], [80, 73], [100, 77], [113, 74], [130, 71], [140, 72], [150, 62], [142, 53], [140, 48], [132, 43], [129, 35], [126, 38], [121, 40], [122, 31], [121, 25], [110, 21], [108, 16], [109, 12], [105, 9], [100, 13], [100, 7], [104, 1.5], [101, 3], [98, 8], [98, 16], [94, 17], [92, 22], [88, 22], [86, 20], [80, 15], [80, 10], [77.5, 8], [76, 10], [73, 16], [72.8, 21], [70, 21], [67, 25], [61, 25], [57, 26], [56.5, 27], [52, 28], [50, 30], [48, 30], [48.5, 28], [50, 26], [51, 24.5], [54, 24], [56, 26], [56.5, 24], [59.5, 22.5], [57, 19], [52, 16], [48, 14], [43.5, 12.8], [42.8, 16], [39, 21.5], [35, 28], [34, 27.8], [34.5, 31.5], [35, 33.5], [36, 36], [34, 36.5], [30, 36.5], [27, 37], [26.5, 40], [29, 41], [28, 41.2], [23, 40], [22, 37], [21, 38.5], [19.5, 41], [18, 43], [13.5, 45.5], [12.5, 44], [18.5, 40], [16, 38], [15.5, 40], [12, 42], [10, 44], [8, 44], [6, 43], [3, 43], [0, 39], [-0.5, 38], [-2, 36.8]],
  africa: [[-5.9, 35.8], [10, 37], [11, 33], [20, 31.5], [25, 31.5], [32, 31.3], [34, 28], [33, 27], [35, 24], [37, 20], [39, 15.5], [43, 12], [51, 11.8], [46, 6], [41, -2], [39, -6], [40, -15], [35, -24], [33, -28], [28, -33], [20, -35], [18, -32], [14, -23], [12, -15], [13, -6], [9, 3], [5, 6], [-4, 5], [-8, 4.5], [-13, 8], [-17, 14.7], [-16.5, 20], [-13, 27], [-10, 30], [-9.5, 32]],
  britain: [[-5.5, 50], [1.5, 51], [1.8, 53], [-0.5, 54.5], [-2, 57.5], [-4, 58.5], [-6, 56.5], [-5, 54.5], [-3, 53.5], [-4.5, 52]],
  ireland: [[-10, 52], [-6, 52], [-6, 54.5], [-8.5, 54.5]],
  greenland: [[-43, 60], [-50, 63], [-54, 68], [-58, 75], [-68, 78], [-60, 82], [-30, 83.5], [-18, 80], [-20, 72], [-22, 70], [-30, 68], [-40, 65]],
  arabia_gulf: [[48, 30], [51, 27], [53, 25.5], [56, 26.6], [56, 25], [52, 24], [50, 26]],
};
const WATER = {
  black: [[28, 41.5], [28, 44], [30, 46], [33, 46], [35, 45], [38, 47], [40, 43], [41.5, 41.5], [37, 41], [32, 42], [29, 41.2]],
  caspian: [[47, 45], [50, 46.5], [53, 45], [54, 41], [53, 37], [50, 37], [49, 40], [47, 43]],
};
const inPoly = (pts, lo, la) => {
  let in_ = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i], [xj, yj] = pts[j];
    if ((yi > la) !== (yj > la) && lo < (xj - xi) * (la - yi) / (yj - yi) + xi) in_ = !in_;
  }
  return in_;
};
const RAD = Math.PI / 180, GLOBE = { cx: 250, cy: 412, R: 330, k: 0.86, lat0: -40 * RAD, lon0: 46 * RAD };
// Where a place on Earth shows on the screen (or null if it is round the back).
function onGlobe(lon, lat) {
  const { cx, cy, R, k, lat0, lon0 } = GLOBE, p = lat * RAD, dl = lon * RAD - lon0;
  if (Math.sin(lat0) * Math.sin(p) + Math.cos(lat0) * Math.cos(p) * Math.cos(dl) <= 0) return null;
  return [cx + R * Math.cos(p) * Math.sin(dl), cy - R * k * (Math.cos(lat0) * Math.sin(p) - Math.sin(lat0) * Math.cos(p) * Math.cos(dl))];
}
// The land colour at a longitude and latitude, or null for sea.
function landAt(lo, la) {
  if (WATER.black && (inPoly(WATER.black, lo, la) || inPoly(WATER.caspian, lo, la))) return null;
  if (inPoly(LAND.arabia_gulf, lo, la)) return null;
  const isLand = inPoly(LAND.eurasia, lo, la) || inPoly(LAND.africa, lo, la) || inPoly(LAND.britain, lo, la) || inPoly(LAND.ireland, lo, la) || inPoly(LAND.greenland, lo, la);
  if (!isLand) return null;
  if (la > 78 || (lo < -20 && la > 60)) return '#e8f0f8';                                         // ice
  if (la > 64) return '#aab8a4';                                                                 // tundra
  if (lo > 70 && lo < 96 && la > 27 && la < 37) return '#d8d4cc';                                // the Himalaya and Tibet
  if (lo > 30 && lo < 33.5 && la > 22 && la < 31.2) return '#4c8444';                            // the Nile
  if (la > 13 && la < 31 && lo > -16 && lo < 37) return ((lo * 3 + la * 5) | 0) % 7 === 0 ? '#c8a060' : '#d8b878';          // the Sahara
  if (lo > 36 && lo < 60 && la > 15 && la < 31) return '#d4b070';                                // Arabia
  if (lo > 55 && lo < 72 && la > 25 && la < 40) return '#b8a070';                                // Iran and Afghanistan
  if (lo > 88 && lo < 118 && la > 37 && la < 48) return '#c4aa78';                               // the Gobi
  if (la > 50) return '#3c6a40';                                                                 // northern forest
  if (la < 12 && lo > -12 && lo < 40) return '#2c6c34';                                          // tropical Africa
  if (lo > 68 && lo < 90 && la < 25) return '#5c8c3c';                                           // India
  return '#4c7c44';
}

// ---------------------------------------------------------------- shot 1: orbit

function orbit(A) {
  A.image(A.bake('c25_orbit_bg', W, H, c => {
    wash(c, ['#02040e', '#060c26', '#0c1640'], 0, H);
    STARS(c, 5, 260);
    // a far glow where the sun is coming round
    for (let i = 7; i > 0; i--) oval(c, ['#0c1640', '#14205a', '#1c2c70', '#2c4088', '#4c64a8', '#8ca4dc', '#dce8ff'][7 - i], 18, 168, 30 + i * 18, 18 + i * 9);
  }));
  // the planet, painted on its own layer so its shading stays inside it
  A.image(A.bake('c25_orbit_earth', W, H, c => {
    const { cx: CX, cy: CY, R } = GLOBE;
    oval(c, '#5c8cdc', CX, CY, R + 6, R * 0.86 + 6);
    oval(c, '#1c4c94', CX, CY, R, R * 0.86);
    onto(c, () => {
      const r = rnd(12);
      for (let i = 0; i < 140; i++) rect(c, r() > 0.5 ? '#2c5ca4' : '#163c7c', r() * W, 130 + r() * 140, 6 + r() * 30, 1);
      // the continents, drawn pixel by pixel from real longitudes and latitudes
      const { cx, cy, R, k, lat0, lon0 } = GLOBE;
      for (let py = 110; py < 272; py += 2) for (let px = 0; px < W; px += 2) {
        const dx = (px + 1 - cx) / R, dy = (cy - py - 1) / (R * k), rho = Math.hypot(dx, dy);
        if (rho >= 0.995) continue;
        const cc = Math.asin(rho), sc = Math.sin(cc);
        const la = Math.asin(Math.cos(cc) * Math.sin(lat0) + (rho ? dy * sc * Math.cos(lat0) / rho : 0)) / RAD;
        const lo = (lon0 + Math.atan2(dx * sc, rho * Math.cos(lat0) * Math.cos(cc) - dy * Math.sin(lat0) * sc)) / RAD;
        const col = landAt(((lo + 540) % 360) - 180, la);
        if (col) rect(c, col, px, py, 2, 2);
      }
      // cloud bands
      for (const [x, y, w] of [[60, 180, 70], [210, 192, 110], [330, 172, 60], [120, 232, 90], [380, 222, 70]]) {
        stroke(c, '#dce8f4', curve([[x, y], [x + w * 0.4, y - 4], [x + w, y + 2]]), 4, 1);
        stroke(c, '#ffffff', curve([[x + 6, y - 1], [x + w * 0.5, y - 5], [x + w - 10, y + 1]]), 2, 1);
      }
      // the night side on the right
      for (let i = 0; i < 10; i++) { const x0 = 300 + i * 18; c.globalAlpha = 0.1 + i * 0.06; rect(c, '#040820', x0, 130, W - x0, 140); }
      c.globalAlpha = 1;
      // a thin lit rim along the day side
      stroke(c, '#a8d0ff', curve([[-10, 196], [80, 162], [170, 146], [250, 140]]), 2, 1);
    });
  }));
  const sat = A.image(satellite(A), 300, 40);
  // jet routes, cables and the satellite's beams light up one after another
  // real cities, placed by longitude and latitude so each one sits on land
  const cities = [[12.5, 41.9], [29, 41], [31.2, 30], [46.7, 24.7], [51.4, 35.7], [55.3, 25.2], [67, 24.9], [72.9, 19], [77.2, 28.6]]
    .map(([lo, la]) => onGlobe(lo, la)).map(([x, y]) => [Math.round(x), Math.round(y)]);
  // Rome, Istanbul, Cairo, Riyadh, Tehran, Dubai, Karachi, Mumbai, Delhi
  const routes = [[0, 1], [1, 2], [2, 3], [3, 5], [1, 4], [4, 6], [5, 7], [6, 8], [7, 8], [2, 5]];
  let now = 0;
  A.live((c, f) => {
    cities.forEach(([x, y], i) => { const on = now > 600 + i * 260; if (!on) return; oval(c, '#ffd070', x, y, 3, 2); rect(c, '#fff8d8', x - 1, y - 1, 2, 2); if ((f + i) % 6 < 3) oval(c, '#ffe8a0', x, y, 5, 3); });
    routes.forEach(([a, b], i) => {
      const k = Math.max(0, Math.min(1, (now - 1200 - i * 420) / 900));
      if (!k) return;
      const [ax, ay] = cities[a], [bx, by] = cities[b], mx = (ax + bx) / 2, my = Math.min(ay, by) - 26 - Math.abs(bx - ax) * 0.12;
      const pts = curve([[ax, ay], [mx, my], [bx, by]], false, 12), n = Math.max(2, Math.ceil(pts.length * k));
      for (let j = 1; j < n; j++) if ((j + f) % 3) stroke(c, i % 2 ? '#8cf0ff' : '#ffd890', [pts[j - 1], pts[j]], 1);
      if (k < 1) { const [hx, hy] = pts[n - 1]; rect(c, '#ffffff', hx - 1, hy - 1, 3, 3); }
    });
    // beams from the satellite down to the cities it is passing
    const sx = sat.x + 46, sy = sat.y + 32;
    if (now > 2600) for (const i of [5, 6, 7]) {
      const [x, y] = cities[i];
      for (let k = 0; k < 1; k += 0.05) if (Math.floor(k * 20 + f) % 4 === 0) rect(c, '#bcf4ff', sx + (x - sx) * k, sy + (y - sy) * k, 2, 2);
    }
    if (f % 8 < 2) rect(c, '#ff6c5c', sat.x + 45, sat.y - 2, 2, 2);
  });
  return {
    tick(t) {
      now = t;
      sat.setPosition(330 - t * 0.012, 34 + Math.sin(t / 1400) * 3);
      zoomTo(A, 1 + 0.1 * ease(t / 8000), 250, 190);
    }
  };
}

// ---------------------------------------------------------------- shot 2: Kerala

function kerala(A) {
  A.image(A.bake('c25_ker_bg', W, H, c => {
    wash(c, ['#2c2454', '#7c3c6c', '#e0745c', '#ffc07c', '#ffe0a8'], 0, 150);
    oval(c, '#fff0c0', 120, 128, 26, 26); oval(c, '#fffbe8', 120, 128, 18, 18);
    const soft = ['#8c4468', '#e88c78', '#ffc8a0'];
    cloud(c, 300, 52, 1.3, soft, 3); cloud(c, 60, 70, 0.9, soft, 9);
    // the backwater and the far shore of palms
    poly(c, '#5c3c64', curve([[-10, 140], [40, 128], [110, 134], [190, 124], [270, 132], [350, 122], [430, 130], [490, 126], [490, 144], [-10, 144]]));
    for (let x = 6; x < W + 20; x += 41) {
      const top = 92 + (x * 13) % 22, lean = ((x * 7) % 5) * 3 - 6, X = x + lean;
      stroke(c, '#3c2c4c', curve([[x, 140], [x + lean * 0.4, (140 + top) / 2], [X, top]]), 3, 2);
      for (const [dx, dy] of [[-20, 10], [-16, -4], [-4, -10], [10, -10], [18, -2], [22, 10]]) stroke(c, '#3c2c4c', curve([[X, top], [X + dx * 0.55, top + dy - 4], [X + dx, top + dy + 6]]), 3, 1);
    }
    rect(c, '#3c2c4c', 0, 138, W, 6);
    wash(c, ['#ffc890', '#d0786c', '#6c3c5c'], 144, 176);
    for (let i = 0; i < 10; i++) rect(c, '#fff0c0', 120 - 18 + Math.sin(i * 1.9) * 6, 146 + i * 3, 36 - i * 3, 1);
  }));
  A.live((c, f) => glints(c, f, 146, 174, ['#ffe0b0', '#f0a084', '#8c4c6c'], 25, 50));
  // the town: steep tiled roofs on low white houses, rising toward us
  A.image(A.bake('c25_ker_town', W, H, c => {
    const house = (x, y, w, h, roof, wall) => {
      rect(c, wall, x, y - h, w, h);
      rect(c, '#00000033', x + w - 6, y - h, 6, h);
      poly(c, roof, [[x - 8, y - h + 2], [x + w * 0.2, y - h - h * 0.9], [x + w * 0.8, y - h - h * 0.9], [x + w + 8, y - h + 2]]);
      poly(c, '#5c2418', [[x + w * 0.5, y - h - h * 0.9], [x + w * 0.8, y - h - h * 0.9], [x + w + 8, y - h + 2], [x + w * 0.6, y - h + 2]]);
      for (let k = 1; k < 5; k++) stroke(c, '#7c3424', [[x - 8 + k * 2, y - h + 2 - k * h * 0.18], [x + w + 8 - k * 2, y - h + 2 - k * h * 0.18]], 1);
      for (let i = x + 6; i < x + w - 8; i += 14) { rect(c, '#3c2c38', i, y - h * 0.7, 7, 9); rect(c, '#ffc870', i + 1, y - h * 0.7 + 1, 5, 3); }
    };
    wash(c, ['#6c4c4c', '#5c4c3c', '#6c5444'], 174, 198);   // the bank between the water and the lane
    for (let x = 4; x < W; x += 9) stroke(c, '#3c4c34', [[x, 178 + (x * 7) % 5], [x + 2, 172 + (x * 5) % 6]], 1);
    house(10, 196, 70, 26, '#b4543c', '#e8dcc8'); house(96, 192, 54, 22, '#a84c34', '#d8ccb8');
    house(330, 194, 64, 24, '#b45c40', '#e0d0bc'); house(404, 198, 80, 28, '#a84830', '#ecdcc4');
    wash(c, ['#7c5c48', '#5c4438', '#3c2c2c'], 196, H);
    for (const [x, w] of [[30, 120], [330, 140]]) { rect(c, '#9c7c5c', x, 206, w, 3); rect(c, '#5c4434', x, 209, w, 2); }
    // the big house in the middle with the dish on its roof
    const X = 176, Y = 222, Wd = 140, Ht = 48;
    rect(c, '#f0e4d0', X, Y - Ht, Wd, Ht); rect(c, '#c8b8a8', X + Wd - 14, Y - Ht, 14, Ht);
    poly(c, '#c0583c', [[X - 12, Y - Ht + 2], [X + 18, Y - Ht - 34], [X + Wd - 18, Y - Ht - 34], [X + Wd + 12, Y - Ht + 2]]);
    poly(c, '#6c2818', [[X + Wd * 0.5, Y - Ht - 34], [X + Wd - 18, Y - Ht - 34], [X + Wd + 12, Y - Ht + 2], [X + Wd * 0.6, Y - Ht + 2]]);
    for (let k = 1; k < 7; k++) stroke(c, '#8c3c28', [[X - 12 + k * 4, Y - Ht + 2 - k * 5.4], [X + Wd + 12 - k * 4, Y - Ht + 2 - k * 5.4]], 1);
    rect(c, '#e8d8a8', X + 52, Y - Ht - 40, 36, 8); rect(c, '#a8946c', X + 52, Y - Ht - 34, 36, 2);   // the flat platform
    rect(c, '#3c2c34', X + 18, Y - 30, 22, 30); rect(c, '#5c3c2c', X + 20, Y - 28, 18, 28);
    rect(c, '#2c2438', X + 70, Y - 34, 40, 22); rect(c, '#e8d8c0', X + 68, Y - 36, 44, 2);
    rect(c, '#6c5848', X - 4, Y, Wd + 8, 4); rect(c, '#8c7464', X - 8, Y + 4, Wd + 16, 3);
  }, { outline: '#1c1024' }));
  // the window glows the cold blue of a television
  const glow = A.live((c, f) => {
    const flick = [0, 1, 0, 2, 1, 0][f % 6];
    rect(c, ['#7cc0ff', '#a8dcff', '#5c94e0'][flick], 247, 189, 38, 20);
    for (let i = 0; i < 6; i++) rect(c, '#e0f4ff', 249 + ((i * 7 + f * 3) % 34), 191 + i * 3, 4, 1);
  });
  const dish = A.image(A.bake('c25_ker_dish', 40, 40, c => {
    blob(c, '#d8dce4', [[4, 6], [20, 2], [34, 10], [36, 24], [22, 30], [8, 22]]);
    blob(c, '#a8acb8', [[10, 10], [22, 7], [30, 13], [30, 22], [20, 26], [12, 20]]);
    stroke(c, '#5c5c6c', [[20, 16], [32, 4]], 2); rect(c, '#3c3c4c', 31, 2, 4, 4);
    stroke(c, '#5c5c6c', [[18, 26], [18, 38]], 3); rect(c, '#4c4c5c', 12, 37, 12, 3);
  }, { outline: true }), 226, 108);
  // songs from far away arrive as notes drifting down the dish's beam
  const tunes = ['#ff8ca8', '#8cf0b0', '#ffd870'];
  let now = 0;
  A.live((c, f) => {
    for (let i = 0; i < 12; i++) {
      const k = ((now / 2600) + i / 12) % 1, from = [[470, 20], [10, 30], [300, -10]][i % 3];
      const x = from[0] + (258 - from[0]) * k + Math.sin(k * 9 + i) * 8, y = from[1] + (120 - from[1]) * k;
      const col = tunes[i % 3];
      oval(c, col, x, y, 3, 2.4); stroke(c, col, [[x + 2, y], [x + 2, y - 9]], 1); if (i % 2) stroke(c, col, [[x + 2, y - 9], [x + 6, y - 7]], 1);
    }
    for (let i = 0; i < 14; i++) { const r = rnd(i + 3), x = r() * W, y = 200 + r() * 60; if ((f + i * 2) % 10 < 5) rect(c, '#fff8a0', x + Math.sin(f / 3 + i) * 3, y, 2, 2); }
  });
  // a family on the roof terrace, and fronds right in front of us
  A.image(A.bake('c25_ker_folk', W, H, c => {
    // a family in the yard looking up at the new dish
    figure(c, 140, 236, 1.1, '#e0e8f0'); figure(c, 156, 236, 0.8, '#c8486c', '#a87454'); figure(c, 340, 238, 1.1, '#6c8c4c');
    for (const x of [140, 156, 340]) { c.globalAlpha = 0.35; oval(c, '#000000', x + 3, 237, 9, 2); c.globalAlpha = 1; }
  }, { outline: true }));
  A.image(A.bake('c25_ker_near', W, H, c => {
    poly(c, '#24301c', [[-10, 236], [120, 230], [260, 240], [420, 228], [490, 234], [490, H], [-10, H]]);
    onto(c, () => { const r = rnd(4); for (let i = 0; i < 160; i++) rect(c, r() > 0.5 ? '#34482c' : '#141c10', r() * W, 230 + r() * 40, 3 + r() * 8, 1); });
    palm(c, 18, H + 10, 70, 22, '#101c14', '#2c4430'); palm(c, 470, H + 10, 90, -26, '#101c14', '#2c4430');
    for (let i = 0; i < 7; i++) {           // banana leaves: broad, torn, leaning out from the stem
      const x = i < 4 ? 46 + i * 20 : 390 + (i - 4) * 24, dir = i % 2 ? 1 : -1, len = 34 + (i * 7) % 14, y0 = 252 - (i * 5) % 12;
      const tip = [x + dir * len, y0 - len * 0.7], mid = [x + dir * len * 0.5, y0 - len * 0.5];
      stroke(c, '#1c3424', [[x, H], [x, y0]], 3);
      blob(c, '#1c3c28', [[x, y0], [mid[0] - dir * 2, mid[1] - 10], tip, [mid[0] + dir * 6, mid[1] + 8]]);
      stroke(c, '#4c7448', curve([[x, y0], mid, tip]), 1);
      for (let k = 0.3; k < 0.9; k += 0.2) { const px = x + dir * len * k, py = y0 - len * 0.7 * k; stroke(c, '#0c1c10', [[px, py], [px + dir * 3, py + 6]], 1); }
    }
  }, { outline: '#0c1008' }));
  return {
    tick(t) {
      now = t;
      dish.setAngle(Math.sin(t / 1800) * 2);
      glow.setAlpha(0.85 + 0.15 * Math.sin(t / 90));
      zoomTo(A, 1 + 0.16 * ease(t / 7500), 250, 130);
    }
  };
}

// ---------------------------------------------------------------- shot 3: the rift

function rift(A) {
  A.image(A.bake('c25_rift_room', W, H, c => {
    // a front room at night lit only by the set
    wash(c, ['#141428', '#1c1c38', '#24203c'], 0, 186);
    for (let y = 8; y < 186; y += 24) rect(c, '#1a1a34', 0, y, W, 2);
    for (const [rx, ry, col] of [[170, 120, '#1e2242'], [130, 92, '#22284c'], [96, 70, '#283058']]) oval(c, col, 240, 96, rx, ry);   // the set's glow on the wall
    rect(c, '#2c2440', 40, 30, 70, 56); rect(c, '#3c4c7c', 44, 34, 62, 48);       // a window with the night outside
    for (let i = 0; i < 8; i++) rect(c, '#8c9cd8', 46 + (i * 23) % 58, 38 + (i * 11) % 40, 1, 1);
    rect(c, '#2c2440', 74, 34, 2, 48); rect(c, '#2c2440', 44, 56, 62, 2);
    rect(c, '#3c2c34', 400, 40, 44, 60); rect(c, '#e8c890', 404, 44, 36, 52);    // a framed calendar
    for (let y = 58; y < 92; y += 7) for (let x = 407; x < 436; x += 6) rect(c, '#a8845c', x, y, 4, 4);
    wash(c, ['#3c2c34', '#24182c', '#140c1c'], 186, H);
    for (let x = -40; x < W; x += 30) stroke(c, '#2c2034', [[240 + (x - 240) * 0.3, 186], [x, H]], 1);
    // the cabinet and the set
    rect(c, '#4c3424', 150, 150, 180, 40); rect(c, '#6c4c34', 150, 150, 180, 4); rect(c, '#2c1c14', 156, 160, 80, 26); rect(c, '#2c1c14', 244, 160, 80, 26);
    rect(c, '#2c2c3c', 170, 46, 140, 104); rect(c, '#4c4c5c', 170, 46, 140, 4); rect(c, '#1c1c2c', 300, 46, 10, 104);
    rect(c, '#101018', 180, 54, 104, 80);
    for (const [x, col] of [[292, '#c8a84c'], [292, '#8c8c9c']]) oval(c, col, x + 2, col === '#c8a84c' ? 70 : 90, 4, 4);
    stroke(c, '#5c5c6c', [[220, 46], [196, 18]], 2); stroke(c, '#5c5c6c', [[250, 46], [276, 16]], 2);
  }, { outline: '#0c0814' }));
  const CX = 232, CY = 94;
  let now = 0;
  A.live((c, f) => {
    // static on the screen, with a song breaking through now and then
    const r = rnd(f + 1), open = ease((now - 1200) / 1600);
    for (let y = 56; y < 132; y += 2) for (let x = 182; x < 282; x += 4) { const v = r(); rect(c, v > 0.66 ? '#e8ecf4' : v > 0.33 ? '#8c90a4' : '#3c3c4c', x, y, 4, 2); }
    if (now < 1100 && f % 7 < 4) {             // a singer on a far-off stage flickers through
      rect(c, '#c84c8c', 184, 58, 96, 72); for (let i = 0; i < 5; i++) rect(c, '#ffd0e8', 190 + i * 20, 60, 6, 50 - i % 2 * 12);
      figure(c, 232, 128, 1.7, '#ffe070', '#c88c64', '#2c1c24'); stroke(c, '#2c2c34', [[238, 92], [243, 82]], 2);
    }
    // the set's cold light on the walls and floor
    c.globalAlpha = 0.07 + 0.03 * (f % 3);
    poly(c, '#bcd8ff', [[180, 190], [284, 190], [360, H], [100, H]]); c.globalAlpha = 1;
    riftTear(c, f, CX, CY, open * 1.25);
  });
  const party = heroParty(A, { light: '#c8dcff', land: 2600 });
  let flashed = false;
  return {
    tick(t) {
      now = t;
      party.tick(t);
      if (!flashed && t > 2400) { flashed = true; A.scene.cameras.main.flash(380, 200, 220, 255); A.scene.cameras.main.shake(400, 0.006); }
      zoomTo(A, 1.12 - 0.12 * ease(t / 3000), CX, CY);
    }
  };
}

// ---------------------------------------------------------------- shot 4: two faces

function planet(A) {
  A.image(A.bake('c25_two_bg', W, H, c => {
    // left: a new skyline of glass towers and cranes in clear morning light
    wash(c, ['#4c8cd8', '#94c8ec', '#e4f0f0'], 0, 170);
    cloud(c, 80, 40, 1.1, ['#b8c8e0', '#f0f4f8', '#ffffff'], 5);
    for (const [x, w, h, col] of [[10, 26, 96, '#7ca4c8'], [40, 18, 130, '#a8c8e0'], [62, 30, 84, '#5c84b0'], [96, 20, 150, '#c8dcec'], [120, 26, 110, '#7c9cc0'], [150, 22, 70, '#94b4d0'], [176, 30, 120, '#6c94bc']]) {
      rect(c, col, x, 170 - h, w, h); rect(c, '#f4fbff', x, 170 - h, 3, h); rect(c, '#2c4c74', x + w - 4, 170 - h, 4, h);
      for (let y = 176 - h; y < 166; y += 6) rect(c, '#e8f4ff', x + 4, y, w - 10, 1);
    }
    poly(c, '#c8dcec', [[96, 20], [106, 6], [116, 20]]); rect(c, '#c8dcec', 105, -4, 2, 12);
    for (const [x, top, arm] of [[132, 40, 60], [196, 58, -48]]) {      // tower cranes
      for (let y = top; y < 170; y += 6) { stroke(c, '#d8743c', [[x, y], [x + 5, y + 6]], 1); stroke(c, '#d8743c', [[x + 5, y], [x, y + 6]], 1); }
      rect(c, '#d8743c', x - 1, top, 2, 170 - top); rect(c, '#d8743c', x + 5, top, 2, 170 - top);
      rect(c, '#d8743c', Math.min(x, x + arm), top - 3, Math.abs(arm) + 6, 3); rect(c, '#3c3c4c', x - 2, top - 8, 10, 6);
    }
    wash(c, ['#8c9cac', '#6c7c8c', '#4c5868'], 170, H);
    for (let x = 0; x < 240; x += 20) rect(c, '#e8d890', x + 4, 200, 12, 2);
    // right: smokestacks and coal under a yellow-grey sky
    c.save(); c.beginPath(); c.moveTo(262, 0); c.lineTo(W, 0); c.lineTo(W, H); c.lineTo(222, H); c.closePath(); c.clip();
    const right = (x, y) => x > 262 - (y / H) * 40;
    for (let y = 0; y < H; y++) for (let x = 222; x < W; x++) if (right(x, y)) {
      const k = y / H; c.fillStyle = y < 170 ? ['#8c8460', '#a89c70', '#b8a878', '#a89468'][Math.min(3, Math.floor(k * 5))] : ['#5c5040', '#4c4034', '#3c3028'][Math.min(2, Math.floor((y - 170) / 34))];
      c.fillRect(x, y, 1, 1);
    }
    for (const [x, w, h] of [[270, 40, 46], [320, 60, 64], [392, 50, 52], [446, 40, 40]]) {
      rect(c, '#4c443c', x, 170 - h, w, h); rect(c, '#6c6050', x, 170 - h, w, 3);
      for (let i = x + 4; i < x + w - 6; i += 10) rect(c, '#ffb05c', i, 150 - h * 0.3, 5, 4);
    }
    for (const [x, h] of [[300, 120], [356, 140], [418, 110]]) { rect(c, '#5c4c44', x, 170 - h, 10, h); rect(c, '#a8343c', x, 176 - h, 10, 4); rect(c, '#3c3430', x - 1, 170 - h, 12, 3); }
    for (let i = 0; i < 6; i++) {          // coal heaps with a dull sheen and a few lumps
      const x = 250 + i * 40, top = 212 - (i % 3) * 6 - (i % 2) * 4;
      blob(c, '#1c1c1c', [[x, H], [x + 12, top + 6], [x + 34, top], [x + 50, H]]);
      blob(c, '#34343c', [[x + 12, top + 10], [x + 26, top + 2], [x + 34, top + 4], [x + 22, top + 14]]);
      const r = rnd(i + 40); for (let k = 0; k < 14; k++) rect(c, r() > 0.5 ? '#5c5c64' : '#0c0c0c', x + 8 + r() * 36, top + 10 + r() * 40, 2, 1);
    }
    c.restore();
    for (let y = 0; y < H; y++) for (let x = 222; x < W; x++) if (right(x, y) && !right(x - 1, y)) { rect(c, '#1c0c1c', x - 3, y, 6, 1); rect(c, '#f4e4b0', x - 1, y, 2, 1); }
  }));
  A.live((c, f) => {
    for (const [x, h, p] of [[423, 110, 9], [361, 140, 4], [305, 120, 0]]) plume(c, f + p * 7, x, 169 - h, { h: 64, r0: 5, r1: 23, wind: 128, bend: 1.2, n: 22, life: 120, seed: p, fade: 0.6, light: [-0.7, -0.6], cols: ['#221f1e', '#3f3a35', '#655d50', '#968a6c', '#c4b684'] });
  });
  const r = A.live((c, f) => {
    c.save(); c.beginPath(); c.moveTo(264, 0); c.lineTo(W, 0); c.lineTo(W, 176); c.lineTo(238, 176); c.closePath(); c.clip();
    mist(c, f, { x0: 262, x1: W, y: 156, h: 20, speed: 0.35, seed: 4, gap: 0.2, alpha: 0.5, cols: ['#746a4c', '#9c9064', '#c8b880'] });      // smog lying between the works
    c.restore();
    // haze that thickens over the factories
    c.globalAlpha = 0.16; for (let i = 0; i < 4; i++) { const y = 40 + i * 30 + Math.sin(f / 9 + i) * 4; poly(c, '#d8c890', [[262 - y * 0.15, y], [W, y - 6], [W, y + 18], [262 - (y + 18) * 0.15, y + 18]]); } c.globalAlpha = 1;
    // the cranes' loads swinging on the left
    for (const [x, len] of [[170, 70], [168, 54]]) { const sw = Math.sin(f / 6 + len) * 5; stroke(c, '#3c3c4c', [[x, 38], [x + sw, 38 + len]], 1); rect(c, '#c8643c', x + sw - 6, 38 + len, 12, 7); }
    for (let i = 0; i < 4; i++) { const x = ((f * 3 + i * 70) % 230) - 20; if (x > 196) continue; rect(c, ['#e84c3c', '#3c6cc8', '#f0c84c', '#e8e8e8'][i], x, 216 + (i % 2) * 14, 14, 6); rect(c, '#1c1c24', x + 2, 222 + (i % 2) * 14, 3, 2); rect(c, '#1c1c24', x + 9, 222 + (i % 2) * 14, 3, 2); }
  });
  return { tick(t) { zoomTo(A, 1 + 0.06 * ease(t / 9000), 240, 140); } };
}

// ---------------------------------------------------------------- shot 5: one sky

function close(A) {
  A.image(A.bake('c25_close_bg', W, H, c => {
    wash(c, ['#1c2c5c', '#4c5c94', '#a88cb4', '#f4b49c', '#ffe4b0'], 0, 168);
    const soft = ['#6c5c94', '#d89cb4', '#ffd8c8'];
    cloud(c, 90, 56, 1.2, soft, 2); cloud(c, 380, 40, 1.5, soft, 6); cloud(c, 250, 104, 0.8, soft, 13);
    STARS(c, 21, 60, 50);
    // the curve of the world, with far hills, a city and a field
    poly(c, '#5c4c7c', curve([[-10, 168], [80, 150], [170, 158], [260, 146], [360, 156], [490, 144], [490, 180], [-10, 180]]));
    for (let x = 300; x < 420; x += 12) { const h = 10 + (x * 7) % 22; rect(c, '#4c3c6c', x, 158 - h, 10, h); rect(c, '#ffd890', x + 3, 162 - h, 2, 2); }
    wash(c, ['#7c6c84', '#4c4864', '#2c2c44'], 176, H);
    for (let i = -8; i <= 8; i++) stroke(c, '#5c5470', [[240 + i * 10, 177], [240 + i * 70, H]], 1);
  }));
  const CX = 240, CY = 92;
  let now = 0;
  A.live((c, f) => {
    // the sun's rays come up as the rift shrinks away
    const day = ease((now - 1500) / 3500);
    if (day > 0) for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * 0.22; c.globalAlpha = 0.12 * day; poly(c, '#fff0c0', [[CX, 150], [CX + Math.cos(a - 0.05) * 400, 150 + Math.sin(a - 0.05) * 400], [CX + Math.cos(a + 0.05) * 400, 150 + Math.sin(a + 0.05) * 400]]); }
    c.globalAlpha = 1;
    if (day > 0) { oval(c, '#ffe8b0', CX, 150, 22 * day + 4, 14 * day + 2); oval(c, '#fffbe8', CX, 150, 14 * day + 2, 9 * day + 1); poly(c, '#5c4c7c', [[CX - 40, 152], [CX + 40, 150], [CX + 40, 176], [CX - 40, 176]]); }
    riftTear(c, f, CX, CY, 1 - ease(now / 2600));
    // birds crossing the shared sky
    for (let i = 0; i < 6; i++) { const x = ((f * 2 + i * 60) % 560) - 40, y = 60 + i * 9 + Math.sin(f / 3 + i) * 2, w = (f + i) % 4 < 2 ? 3 : 1; stroke(c, '#2c2440', [[x - 4, y - w], [x, y], [x + 4, y - w]], 1); }
  });
  const party = heroParty(A, { light: '#ffe0c0' });
  return {
    tick(t) {
      now = t;
      party.tick(t);
      zoomTo(A, 1.08 - 0.08 * ease(t / 6000), CX, 150);
    }
  };
}

export default { orbit, kerala, rift, planet, close };

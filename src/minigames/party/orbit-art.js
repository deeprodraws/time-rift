// Space Race (chapter 26): the pictures. Low orbit around 1960: the turning Earth with its clouds and
// city lights, stars, the Moon, a wheel-shaped space station, round capsules and fifteen satellites' worth
// of small paintings, one for each event.
//
// The Earth is a real ball: Globe works out once which place on the map each pixel shows, and a few times
// a second it looks up the colors again, with the map, the clouds and the sun a little further on.
import { canvasTex, mixc, sh, rgb, rng, painter } from '../../fight/paint.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const hash = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v; };
const pack = (h, a = 255) => { const [r, g, b] = rgb(h); return (a << 24 | b << 16 | g << 8 | r) >>> 0; };
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

// ---------- the map ----------
// Coasts as longitude, latitude. Only the northern half of the world comes into view.
const LAND = [
  // Europe and Asia, then down to Africa
  [-9, 37, -9.5, 39, -9, 43, -2, 43.5, -1.2, 46, -4.5, 48.4, -1.5, 48.8, -1.5, 49.7, 2, 51, 4, 52, 5, 53.4, 8.5, 53.7, 8.2, 55.5, 8.2, 57, 10.5, 57.7, 10.5, 56, 11, 54.2, 14, 54, 18.5, 54.8, 21, 55.2, 21.3, 57.3, 23.5, 57, 24.5, 58.3, 23.5, 59.3, 28, 59.6, 30, 60, 25, 60.2, 22.5, 60, 21.3, 61, 21.5, 63, 25.3, 65, 22, 65.8, 17.5, 62, 17, 60.7, 18.8, 60, 16.5, 57, 14.3, 55.5, 12.8, 55.5, 11.2, 59, 10.5, 59.3, 8, 58, 5.5, 59, 5, 62, 10, 64, 14, 67.5, 20, 70, 26, 71, 31, 70, 40, 67.5, 41, 66.5, 33, 66.6, 35, 64.3, 38, 64, 40.5, 64.6, 44, 66, 44, 68.5, 54, 68.5, 60, 69, 68, 68.5, 67, 72.5, 73, 72, 73, 68, 76, 72, 87, 75, 104, 77.5, 113, 74, 130, 71, 140, 72.5, 160, 70, 160, 60, 142, 59, 135, 54.5, 141, 53, 140, 48, 135, 43.5, 130, 42.5, 127.5, 39.5, 129.3, 36, 126.5, 34.5, 126, 37.5, 121, 39.5, 118, 39, 122, 37, 119.5, 35, 121.8, 31, 120, 26.5, 114, 22.3, 108, 21.5, 106, 15, 90, 15, 91, 22.5, 87, 21.5, 80, 15, 73, 15, 72.5, 21, 69, 22, 66.5, 25, 57, 25.5, 56, 27, 51, 28, 48.5, 30, 50, 26.5, 51.5, 24.5, 56.3, 26, 59.8, 22.5, 55, 17.5, 44, 15, 39, 21.5, 35, 28, 33.8, 31.2, 35, 33, 36, 36.5, 30.5, 36.3, 27.3, 37, 26.3, 39.5, 29, 41, 31.5, 41.2, 35, 42, 38, 41, 41.5, 41.5, 37.5, 44.8, 39, 47.2, 35, 46.3, 36.5, 45.3, 33.5, 44.5, 33, 46, 30.7, 46.3, 28.5, 43.7, 28, 41.8, 26.2, 40.8, 23.8, 40.5, 22.8, 40.3, 24, 38, 23, 36.5, 21.5, 37, 21, 38.3, 19.5, 40.5, 19.3, 42, 15.5, 44, 13.7, 45.5, 12.3, 45.2, 12.5, 44, 14.2, 42.3, 16, 41.9, 18.4, 40, 16.9, 40.5, 17, 39, 16, 38, 15.7, 40, 12.5, 41.5, 10.3, 43.5, 8.8, 44.4, 6.5, 43.2, 3.1, 43.2, 3.2, 41.8, 0.5, 40.5, -0.2, 38.7, -2, 36.8, -5.4, 36.1],
  [-6, 35.8, -2, 35.2, 3, 36.8, 10, 37.3, 11, 35, 10, 34, 15, 32.3, 20, 30.6, 20, 32.5, 23, 32.6, 29, 30.9, 32.5, 31.2, 34, 31.2, 32.5, 29.5, 37, 21, 39.5, 15, -17, 15, -16, 23, -10, 30],
  [-5.5, 50.1, 1.4, 51.2, 1.7, 52.7, 0, 53.6, -2, 56, -2, 57.6, -4, 57.7, -3, 58.6, -5, 58.6, -5.5, 56, -3, 54.5, -4.5, 53.2, -4, 52, -5, 51.7, -3, 51.3],
  [-10, 52, -6.3, 52.2, -6, 54.5, -8, 55.2, -10, 54], [-22, 64, -18.5, 63.4, -14, 65, -16, 66.4, -22, 66.3, -24, 65.5],
  [12.5, 38, 15.5, 36.8, 15.5, 38.2], [8.3, 39, 9.6, 39.2, 9.7, 41, 8.4, 41], [8.6, 41.6, 9.5, 41.6, 9.4, 43], [23.6, 35, 26.2, 35, 26, 35.4, 23.6, 35.6], [32.4, 34.7, 34, 35, 34.4, 35.7, 32.5, 35.2],
  [-45, 60, -40, 65, -22, 70, -20, 76, -30, 83, -60, 82, -70, 77, -55, 70, -53, 65], [12, 78, 20, 80, 27, 80, 18, 76.7], [52, 71, 58, 71, 68, 76.7, 60, 76],
  [-56, 52, -60, 47, -66, 44, -70, 42, -74, 40.5, -76, 36, -81, 31, -80, 25.5, -82, 29, -90, 29.5, -97, 27, -97, 20, -110, 20, -110, 68, -82, 68, -95, 60, -82, 55, -79, 52, -78, 58, -65, 59], [131, 34, 135, 34, 140, 35.5, 141.5, 41, 140, 41, 137, 37],
];
const LAKES = [[47, 45, 51, 47, 53, 45, 51, 41, 54, 38, 52, 36.7, 49, 37.5, 49.5, 40.5, 47.5, 43], [58, 44, 61, 46.5, 61, 44], [30.5, 60, 33, 61.5, 31, 61.5]];
// where people live: longitude, latitude, size
const CITIES = [-0.1, 51.5, 5, -2, 53.5, 3, -4, 56, 2, -6.3, 53.3, 2, 2.3, 48.8, 5, 5.3, 43.3, 2, 4.8, 45.7, 2, -3.7, 40.4, 3, 2.2, 41.4, 3, -9, 38.7, 2, 4.5, 51.5, 4, 7, 51.4, 5, 10, 53.5, 3, 13.4, 52.5, 4, 11.6, 48.1, 3, 9.2, 45.5, 3, 12.5, 41.9, 3, 14.3, 40.8, 2, 16.4, 48.2, 3, 14.4, 50.1, 3, 19, 47.5, 3, 21, 52.2, 3, 19, 50.2, 3, 20.5, 44.8, 2, 26.1, 44.4, 2, 23.3, 42.7, 2, 23.7, 38, 2, 29, 41, 4, 18, 59.3, 3, 10.7, 59.9, 2, 12.6, 55.7, 3, 25, 60.2, 2, 30.3, 59.9, 4, 37.6, 55.7, 6, 30.5, 50.4, 3, 36.2, 50, 3, 39, 48, 3, 30.7, 46.5, 2, 44, 56.3, 2, 49.1, 55.8, 2, 50.1, 53.2, 2, 44.5, 48.7, 2, 60.6, 56.8, 2, 73.4, 55, 2, 82.9, 55, 2, 69.3, 41.3, 2, 49.9, 40.4, 2, 44.8, 41.7, 2, 51.4, 35.7, 3, 44.4, 33.3, 2, 31.2, 30, 5, 30, 31.1, 3, 35, 32, 3, 3, 36.7, 2, 10.2, 36.8, 2, -7.6, 33.5, 2, 32.9, 39.9, 2, -74, 40.7, 6, -71, 42.3, 3, -77, 39, 4, -79.4, 43.7, 3, -87.6, 41.9, 4, -73.6, 45.5, 3, 77.2, 28.6, 3];
const LON0 = -110, LAT1 = 90, K = 4, MW = 1040, MH = 212;                   // the map: 4 dots a degree, 110 W to 150 E, the pole down to 37 N; nothing south of that is ever seen
const C0 = -12 * Math.PI / 180, RAD = 430;
export const EW = 512, EH = 112, CREST = 178, ETOP = CREST - 18;            // the picture of the Earth: its size, and where the highest point of the curve is on the screen

let MAP = null;
function makeMap() {
  if (MAP) return MAP;
  const c = document.createElement('canvas'); c.width = MW; c.height = MH; const q = c.getContext('2d', { willReadFrequently: true });
  const fill = (list, col) => { q.fillStyle = col; for (const p of list) { q.beginPath(); for (let i = 0; i < p.length; i += 2) q.lineTo((p[i] - LON0) * K, (LAT1 - p[i + 1]) * K); q.fill(); } };
  fill(LAND, '#f00'); fill(LAKES, '#000');
  const px = q.getImageData(0, 0, MW, MH).data, surf = new Uint8Array(MW * MH), cloud = new Uint8Array(MW * MH), light = new Uint8Array(MW * MH);
  // slow noise at a quarter of the size, smoothed out while it is used
  const NW = MW / 4 + 2, NH = MH / 4 + 2, field = f => { const a = new Float32Array(NW * NH); for (let y = 0; y < NH; y++) for (let x = 0; x < NW; x++) a[y * NW + x] = f(x * 4, y * 4); return a; };
  const at = (a, x, y) => { const i = x >> 2, j = y >> 2, u = (x & 3) / 4, v = (y & 3) / 4, k = j * NW + i; return (a[k] * (1 - u) + a[k + 1] * u) * (1 - v) + (a[k + NW] * (1 - u) + a[k + NW + 1] * u) * v; };
  const wet = field((x, y) => noise(x / 30, y / 18) * 0.5 + noise(x / 11 + 9, y / 8) * 0.5);
  // clouds in long bent bands, as weather really lies
  const sky = field((x, y) => { const bx = noise(x / 90, y / 60 + 7) * 90, by = noise(x / 70 + 5, y / 50) * 60; return noise((x + bx) / 58, (y + by) / 20) * 0.56 + noise((x + by) / 22, (y + bx * 0.6) / 11 + 40) * 0.44; });
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
    const i = y * MW + x, jx = clamp(x + ((hash(x >> 1, y >> 1) * 3) | 0) - 1, 0, MW - 1), j = y * MW + jx, lat = LAT1 - y / K, lon = LON0 + x / K, w = at(wet, x, y) + (noise(x / 4.3, y / 3.1) - 0.5) * 0.3 + hash(x, y) * 0.06 - 0.03;
    if (px[j * 4] < 128) { const near = x > 5 && x < MW - 6 && y > 3 && y < MH - 4 && (px[(i + 5) * 4] > 127 || px[(i - 5) * 4] > 127 || px[(i + 3 * MW) * 4] > 127 || px[(i - 3 * MW) * 4] > 127); surf[i] = lat > 79 + w * 6 ? 7 : near ? 2 : w > 0.56 ? 1 : 0; }
    else {
      const dry = (lat < 34 && lon > -20 ? 1 : 0) + (lat < 47 && lon > 48 && lon < 110 ? 0.7 : 0), hill = (lon > 5 && lon < 16 && Math.abs(lat - 46.4) < 1.2) || (Math.abs(lat - 42.6) < 0.7 && lon > 39 && lon < 48) || (Math.abs(lon - 59.5 - noise(y / 9, 4) * 3 + 1.5) < 0.2 + noise(y / 5, x / 5) * 1.5 && lat > 51 && lat < 67) || (Math.abs(lat - 42.7) < 0.5 && lon > -1.5 && lon < 3) || (lat > 60 && lat < 68 && Math.abs(lon - 7 - (lat - 60) * 1.1) < 2) || (lat > 28 && lat < 37 && lon > 74 && lon < 100);
      surf[i] = lat > 72 + w * 8 || (lon < -20 && lon > -60 && lat > 60) ? 7 : hill ? (w > 0.6 ? 7 : 8) : dry > 0.8 ? (w > 0.55 ? 5 : 6) : dry > 0.5 ? (w > 0.6 ? 4 : 5) : lat > 66 ? (w > 0.62 ? 7 : 9) : lat > 55 ? (w > 0.42 ? 3 : 4) : lat < 44 ? (w > 0.5 ? 4 : 5) : w > 0.58 ? 3 : w < 0.33 ? 5 : 4;
      const dice = hash(x * 3, y * 5), busy = lon > -12 && lon < 45 && lat > 36 && lat < 58 ? 0.985 : 0.996; if (dice > 0.97 && dry < 0.5 && lat < 62 && dice > busy - noise(x / 7, y / 7) * 0.012) light[i] = 1;
    }
    const s = at(sky, x, y) + (noise(x / 6.5, y / 4) - 0.5) * 0.17 + (noise(x / 2.6 + 50, y / 2.2) - 0.5) * 0.07; cloud[i] = s > 0.585 ? 2 : s > 0.54 ? 1 : 0;
  }
  // cities glow: a bright heart, and roads that run out of it
  for (let i = 0; i < CITIES.length; i += 3) { const cx = Math.round((CITIES[i] - LON0) * K), cy = Math.round((LAT1 - CITIES[i + 1]) * K), n = CITIES[i + 2]; for (let k = 0; k < n * 11; k++) { const a = hash(k, i) * 6.28, r = Math.pow(hash(i, k + 7), 1.7) * n * 1.7, x = Math.round(cx + Math.cos(a) * r * 1.3), y = Math.round(cy + Math.sin(a) * r); if (y >= MH) continue; light[y * MW + x] = Math.max(light[y * MW + x], r < n * 0.45 ? 3 : r < n ? 2 : 1); } if (cy < MH) light[cy * MW + cx] = 3; }
  return (MAP = { surf, cloud, light });
}

const SURF = ['#123a78', '#1a4c8e', '#2f7aa6', '#2f6a44', '#5a8c4a', '#a09a58', '#d8b478', '#eef4fa', '#8a7a68', '#8a9a78'];
const LEV = 9, HAZE = 4;
// What every kind of ground looks like, for each strength of cloud, hour of the day and distance.
function ramps() {
  const out = new Uint32Array(SURF.length * 3 * LEV * HAZE), lit = new Uint32Array(4 * HAZE);
  const night = ['#081230', '#0a1538', '#12244c'], glow = [null, null, null, '#8a4a78', '#e08a5a', '#ffc890', null, null, null];
  SURF.forEach((base, s) => { for (let c = 0; c < 3; c++) for (let l = 0; l < LEV; l++) for (let h = 0; h < HAZE; h++) {
    const day = c === 0 ? base : mixc(base, '#ffffff', c === 1 ? 0.45 : 0.92), dark = mixc(mixc(night[s > 2 ? 1 : s ? 1 : 0], day, 0.07), '#2a4070', c * 0.22);
    let col = mixc(dark, day, clamp((l - 1.5) / 5.5, 0, 1)); if (glow[l]) col = mixc(col, glow[l], (l === 4 ? 0.42 : 0.3) * (c ? 1.35 : 0.75));
    if (l > 1 && l < 4) col = mixc(col, '#3a2a70', 0.25);
    out[((s * 3 + c) * LEV + l) * HAZE + h] = pack(mixc(col, l < 2 ? '#1c3c74' : l < 5 ? '#e89a80' : '#8cc8ff', h * 0.17));
  } });
  for (let k = 1; k < 4; k++) for (let h = 0; h < HAZE; h++) lit[k * HAZE + h] = pack(mixc(['', '#9a6a3c', '#f0b050', '#fff0b8'][k], '#1c3c74', h * 0.2));
  return { out, lit };
}

export class Globe {
  constructor(S) {
    this.key = 'ob_earth'; const fresh = !S.textures.exists(this.key);
    this.tex = fresh ? S.textures.createCanvas(this.key, EW, EH) : S.textures.get(this.key); this.g = this.tex.getContext();
    if (!Globe.data) Globe.data = this.lay();
    this.img = new ImageData(EW, EH); this.px = new Uint32Array(this.img.data.buffer);
  }
  // Which place on the map does each pixel show? The camera floats over the equator and looks north, so the curve is the edge of the Arctic.
  lay() {
    const { surf, cloud, light } = makeMap(), n = EW * EH, row = new Int32Array(n).fill(-1), lon = new Int16Array(n), nx = new Float32Array(n), ny = new Float32Array(n), nz = new Float32Array(n), haze = new Uint8Array(n), air = [];
    const s0 = Math.sin(C0), c0 = Math.cos(C0);
    for (let j = 0; j < EH; j++) for (let i = 0; i < EW; i++) {
      const k = j * EW + i, x = (i + 0.5 - EW / 2) / RAD, y = (RAD - (j - (CREST - ETOP)) - 0.5) / RAD, d = Math.hypot(x, y);
      if (d >= 1) { const h = (d - 1) * RAD; if (h < 17) air.push(k, h, x / d, y / d); continue; }
      const z = Math.sqrt(1 - d * d), la = Math.asin(clamp(z * s0 + y * c0, -1, 1)) * 57.2958, lo = Math.atan2(x, z * c0 - y * s0) * 57.2958;
      row[k] = clamp(Math.round((LAT1 - la) * K), 0, MH - 1) * MW; lon[k] = Math.round(lo * K); nx[k] = x; ny[k] = y; nz[k] = z; haze[k] = z < 0.13 ? 3 : z < 0.22 ? 2 : z < 0.34 ? 1 : 0;
    }
    return { surf, cloud, light, row, lon, nx, ny, nz, haze, air, ...ramps() };
  }
  // turn: the longitude in the middle. drift: how far the clouds have moved. sun: its angle, in degrees; below 0 it is still behind the Earth.
  paint(turn, drift, sun) {
    const D = Globe.data, { surf, cloud, light, row, lon, nx, ny, nz, haze, air, out, lit } = D, p = this.px, a = sun * Math.PI / 180, sx = Math.cos(a) * 0.97, sy = 0.2, sz = Math.sin(a), mid = Math.round((turn - LON0) * K), off = Math.round(drift * K);
    for (let k = 0; k < row.length; k++) {
      const r = row[k]; if (r < 0) continue;
      const x = mid + lon[k], m = r + (x < 0 ? 0 : x >= MW ? MW - 1 : x); let cx = x - off; cx = cx < 0 ? cx + MW : cx >= MW ? cx - MW : cx;
      const c = cloud[r + cx], shade = c === 0 && cx > 3 && cloud[r + cx - 3] === 2 ? 1 : 0;
      let l = ((nx[k] * sx + ny[k] * sy + nz[k] * sz) * 15 + 3.1 + (BAYER[(k & 3) + ((k >> 9 & 3) << 2)] - 7.5) / 18) | 0; l = (l < 0 ? 0 : l > 8 ? 8 : l) - (l > 5 ? shade : 0);
      p[k] = l < 3 && c < 2 && light[m] ? lit[Math.max(1, light[m] - c) * HAZE + haze[k]] : out[((surf[m] * 3 + c) * LEV + (l < 0 ? 0 : l)) * HAZE + haze[k]];
    }
    // the air above the edge: thin and blue, fire-colored where the day begins
    for (let i = 0; i < air.length; i += 4) {
      const k = air[i], h = air[i + 1], l = air[i + 2] * sx + air[i + 3] * sy, day = clamp(l * 3.2 + 0.35, 0, 1), dawn = Math.exp(-Math.pow((l - 0.06) * 4.4, 2)), f = Math.pow(1 - h / 17, 2.1);
      const R = 40 + day * 80 + dawn * 170, G = 84 + day * 110 + dawn * 40 * (1 - h / 17), B = 170 + day * 85 - dawn * 90, al = clamp((0.42 + day * 0.42 + dawn * 0.5) * f * (h < 1.5 ? 1.3 : 1) + (BAYER[(k & 3) + ((k >> 9 & 3) << 2)] - 7.5) / 300, 0, 1);
      p[k] = ((al * 255) << 24 | clamp(B, 0, 255) << 16 | clamp(G, 0, 255) << 8 | clamp(R, 0, 255)) >>> 0;
    }
    // where the sun is about to come over the edge
    this.gleam = null; const at = -sy / sx; if (at < 0.62) this.gleam = at;
    this.g.putImageData(this.img, 0, 0); this.tex.refresh();
  }
}

// ---------- the sky ----------
const SW = 512, SH = 270;
export function skyTex(S) {
  canvasTex(S, 'ob_space', SW, SH, p => {
    const id = p.c.createImageData(SW, SH), px = new Uint32Array(id.data.buffer), A = ['#070718', '#0a0a22', '#0f0e2e', '#16123c', '#20184a', '#2e2058', '#432a66', '#5c3a72'].map(h => pack(h));
    // the Milky Way: a leaning river of faint light with dark islands in it
    for (let y = 0; y < SH; y++) for (let x = 0; x < SW; x++) {
      const d = (y - 96 + (x - 256) * 0.3) / 62, band = Math.exp(-d * d), n = noise(x / 46, y / 34) * 0.6 + noise(x / 17 + 8, y / 14) * 0.4, isle = Math.exp(-Math.pow((d - 0.1 + n * 0.5 - 0.25) * 3.4, 2)) * noise(x / 24 + 3, y / 13);
      px[y * SW + x] = A[clamp((0.9 + y / 190 + band * (0.6 + n * 4.8) - isle * 3.4 + (BAYER[(x & 3) + ((y & 3) << 2)] - 7.5) / 17) | 0, 0, 7)];
    }
    p.c.putImageData(id, 0, 0);
    const r = rng(77); for (let i = 0; i < 620; i++) { const x = r() * SW, y = r() * SH, near = Math.abs((y - 96 + (x - 256) * 0.3) / 62) < 0.8; if (!near && r() < 0.45) continue; p.A(['#8a90c8', '#b8a8d8', '#7a86b8'][i % 3], 0.25 + r() * 0.45, x, y); }
  });
  // two nearer layers, each moves a little more than the one behind it
  [['ob_stars1', 90, 5], ['ob_stars2', 34, 9]].forEach(([k, n, s], l) => canvasTex(S, k, SW, 200, p => { const r = rng(s); for (let i = 0; i < n; i++) { const x = Math.floor(r() * SW), y = Math.floor(r() * 200), c = ['#ffffff', '#cfe0ff', '#ffe6c0', '#bcd0ff'][i % 4]; p.A(c, l ? 1 : 0.8, x, y); if (l) { p.A(c, 0.35, x - 1, y, 3, 1); p.A(c, 0.35, x, y - 1, 1, 3); if (i % 5 === 0) { p.A(c, 0.18, x - 3, y, 7, 1); p.A(c, 0.18, x, y - 3, 1, 7); } } } }));
  canvasTex(S, 'ob_twink', 9, 9, p => { p.A('#ffffff', 0.35, 0, 4, 9, 1); p.A('#ffffff', 0.35, 4, 0, 1, 9); p.A('#ffffff', 0.8, 3, 4, 3, 1); p.A('#ffffff', 0.8, 4, 3, 1, 3); p.R('#ffffff', 4, 4); });
  // the Moon, lit from the right as the Earth is
  canvasTex(S, 'ob_moon', 58, 58, p => {
    const id = p.c.createImageData(58, 58), px = new Uint32Array(id.data.buffer), C = ['#2a2848', '#4a4668', '#7c7690', '#a8a2ae', '#cec6c4', '#ece4d6', '#fffaea'], pits = [[18, 20, 6], [36, 15, 4], [31, 33, 8], [15, 36, 4], [42, 36, 4], [26, 46, 5], [40, 25, 3], [22, 30, 2], [46, 28, 2]];
    for (let y = 0; y < 58; y++) for (let x = 0; x < 58; x++) {
      const u = (x - 28.5) / 26, v = (y - 28.5) / 26, d = u * u + v * v; if (d > 1) { const h = (Math.sqrt(d) - 1) * 26; if (h < 3) px[y * 58 + x] = pack('#cfc8f0', 40 - h * 13); continue; }
      const z = Math.sqrt(1 - d); let l = (u * 0.72 - v * 0.3 + z * 0.56) * 5.4 + 0.9; const sea = noise(x / 9 + 2, y / 8 + 5); if (sea > 0.56) l -= 1.1;
      for (const [a, b, r] of pits) { const e = Math.hypot(x - a, y - b) / r; if (e < 1) l += e > 0.72 ? ((x - a) * 0.8 - (y - b) * 0.4 < 0 ? 0.9 : -0.9) : -0.5; }
      px[y * 58 + x] = pack(C[clamp((l + (BAYER[(x & 3) + ((y & 3) << 2)] - 7.5) / 18) | 0, 0, 6)]);
    }
    p.c.putImageData(id, 0, 0);
  });
  // a space station as people of the 1950s drew it: a great wheel that slowly turns
  for (let f = 0; f < 4; f++) canvasTex(S, 'ob_wheel' + f, 66, 40, p => {
    const cx = 33, cy = 20, ring = (rx, ry, col, half) => { for (let i = 0; i < 220; i++) { const a = i / 220 * 6.283, s = Math.sin(a); if (half * s < 0) continue; p.R(col, cx + Math.cos(a) * rx - 1, cy + s * ry - 1, 2, 3); } };
    const spoke = k => { const a = (k + f / 4) * Math.PI / 3, x = Math.cos(a) * 26, y = Math.sin(a) * 11; for (let i = 0; i < 26; i++) { p.R('#6a7290', cx + x * i / 26, cy + y * i / 26, 2, 2); p.R('#c8d2e4', cx + x * i / 26, cy + y * i / 26, 2, 1); } };
    ring(28, 12.5, '#3a4060', -1); ring(27, 12, '#7c88a8', -1); for (let k = 0; k < 6; k++) spoke(k);
    p.R('#2a3050', cx - 6, 7, 12, 20); p.R('#8a94b4', cx - 5, 7, 10, 18); p.R('#dce4f0', cx + 1, 7, 3, 18); p.E('#c8d2e4', cx, 7, 6, 3); p.E('#f4f8ff', cx + 1, 6.5, 4, 2); p.R('#ffd98a', cx - 3, 12, 2, 2); p.R('#ffd98a', cx + 1, 12, 2, 2); p.R('#ffd98a', cx - 1, 18, 2, 2);
    ring(29, 13, '#2a3050', 1); ring(28.5, 14.6, '#5a6688', 1); ring(28.5, 13.6, '#8a96b4', 1); ring(28, 12.4, '#b8c4da', 1); for (let i = 0; i < 130; i++) { const a = i / 130 * 3.1416; p.R(a < 1.7 ? '#f4f8ff' : '#c8d2e4', cx + Math.cos(a) * 28, cy + Math.sin(a) * 12.4 - 1, 1, 1); }
    for (let k = 0; k < 9; k++) { const a = ((k + f / 4) / 9) * 3.1416; p.R('#ffd070', cx + Math.cos(a) * 28 - 1, cy + Math.sin(a) * 13 + 1, 2, 1); }
    p.R('#c8d2e4', cx - 1, 0, 1, 4);
  });
  // northern lights along the edge of the Earth
  for (let f = 0; f < 2; f++) canvasTex(S, 'ob_aurora' + f, 330, 74, p => {
    const c = p.c; for (let x = 0; x < 330; x++) {
      const X = x + 6, base = RAD - Math.sqrt(RAD * RAD - (X - 256) * (X - 256)), fold = noise(x / 26 + f * 40, 3) * 0.7 + noise(x / 7 + f * 9, 8) * 0.3, tall = (16 + fold * 40) * Math.sin(x / 330 * 3.1416) ** 0.6, a = Math.max(0, fold - 0.22) * 1.15 * Math.sin(x / 330 * 3.1416);
      for (let y = 0; y < tall; y++) { const k = y / tall; c.globalAlpha = a * Math.pow(1 - k, 1.5) * 0.9; c.fillStyle = k < 0.35 ? '#5affb0' : k < 0.65 ? '#4ac8d8' : '#a070f0'; c.fillRect(x, Math.round(base + 60 - 36 - y + 14 - (noise(x / 50 + f * 7, 1) * 9)), 1, 1); }
    } c.globalAlpha = 1;
  });
  canvasTex(S, 'ob_gleam', 121, 61, p => { const g = p.c.createRadialGradient(60, 30, 0, 60, 30, 30); g.addColorStop(0, 'rgba(255,250,220,1)'); g.addColorStop(0.14, 'rgba(255,214,150,.75)'); g.addColorStop(0.45, 'rgba(255,140,90,.25)'); g.addColorStop(1, 'rgba(255,110,90,0)'); p.c.fillStyle = g; p.c.save(); p.c.translate(60, 30); p.c.scale(2, 1); p.c.translate(-60, -30); p.c.fillRect(0, 0, 121, 61); p.c.restore(); });
  canvasTex(S, 'ob_comet', 150, 40, p => { for (let i = 0; i < 128; i++) { const k = i / 128, w = 5 + k * 11; for (let y = -w; y <= w; y++) p.A(k < 0.25 ? '#f4fcff' : k < 0.6 ? '#b4ecff' : '#a0b4ff', Math.min(1, Math.pow(1 - k, 1.05) * (1 - Math.pow(Math.abs(y / w), 1.6)) * (0.45 + noise(i / 16, y / 2 + 20) * 0.95)), 136 - i, 20 + y); } p.E('#a8e4ff', 137, 20, 8, 8, 0.35); p.E('#e8fbff', 137, 20, 5.5, 5.5); p.E('#ffffff', 138, 19, 3.5, 3.5); });
  canvasTex(S, 'ob_dust', 9, 9, p => { p.E('#7ad8ff', 4.5, 4.5, 4.5, 4.5, 0.25); p.P('#c8f4ff', [[4.5, 0], [5.6, 3.4], [9, 4.5], [5.6, 5.6], [4.5, 9], [3.4, 5.6], [0, 4.5], [3.4, 3.4]]); p.R('#ffffff', 4, 4); });
  return 'ob_space';
}

// The first picture, behind the title card.
export function titleTex(S) {
  skyTex(S); const G = new Globe(S); G.paint(12, 0, -34); smallTex(S);
  return canvasTex(S, 'ob_title', 480, 270, p => { const c = p.c, put = (k, x, y, w) => { const s = S.textures.get(k).getSourceImage(); c.drawImage(s, x, y, w || s.width, w ? s.height * w / s.width : s.height); }; put('ob_space', -16, 0); put('ob_stars1', -10, 0); put('ob_stars2', 0, 0); put('ob_moon', 414, 28); put('ob_wheel0', 6, 60); c.globalAlpha = 0.7; put('ob_aurora0', -16, CREST - 40); c.globalAlpha = 1; put('ob_earth', -16, ETOP); });
}

// ---------- the pictures of the events: 36 x 28 each ----------
export const PW = 36, PH = 28;
const man = (p, x, y, coat, o = {}) => { const skin = o.skin || '#e8b088'; p.R(sh(coat, -1.2), x - 3, y - 12, 7, 12); p.R(coat, x - 3, y - 12, 5, 12); p.R(o.legs || '#2a2438', x - 2, y - 4, 2, 4); p.R(o.legs || '#2a2438', x + 1, y - 4, 2, 4); if (o.arm) { p.R(coat, x + 3, y - 17, 2, 7); p.R(skin, x + 3, y - 19, 2, 2); } p.R(skin, x - 2, y - 17, 5, 5); p.R(o.hair || '#4a3028', x - 2, y - 18, 5, 2); if (o.hat) { p.R(o.hat, x - 3, y - 18, 7, 2); p.R(o.hat, x - 2, y - 20, 5, 2); } };
const tank = (p, x, y, col = '#5a6a48') => { p.R('#1c1a24', x, y - 5, 22, 5); p.R('#3a3a40', x + 1, y - 4, 20, 2); for (let i = 0; i < 5; i++) p.R('#6a6a70', x + 2 + i * 4, y - 3, 2, 2); p.R(sh(col, -1), x - 1, y - 9, 23, 4); p.R(col, x, y - 9, 21, 2); p.R(sh(col, -1), x + 6, y - 14, 11, 5); p.R(col, x + 6, y - 14, 10, 2); p.R(col, x - 7, y - 12, 14, 2); p.R(sh(col, -1.5), x - 7, y - 10.5, 13, 1); p.R('#d83a3a', x + 11, y - 12, 2, 2); };
const bg = (p, a, b, floor, fy = 22) => { for (let y = 0; y < PH; y++) p.R(mixc(a, b, y / PH), 0, y, PW, 1); if (floor) { p.R(floor, 0, fy, PW, PH - fy); p.R(sh(floor, 1), 0, fy, PW, 1); } };
const SCENE = [
  // Stalin dies: his portrait with a black ribbon, candles
  p => { bg(p, '#7a2430', '#4a1626', '#3a2028', 24); p.R('#2a1420', 9, 2, 19, 23); p.R('#e0b050', 10, 3, 17, 21); p.R('#b8c0b0', 12, 5, 13, 17); p.R('#7a8478', 12, 17, 13, 5); p.R('#59634f', 13, 16, 11, 6); p.R('#e8b890', 15, 9, 7, 7); p.R('#d09a78', 20, 9, 2, 7); p.R('#2e2630', 14, 6, 9, 3); p.R('#2e2630', 14, 8, 1, 3); p.R('#2e2630', 16, 13, 6, 2); p.R('#1a1420', 16, 10, 1, 1); p.R('#1a1420', 20, 10, 1, 1); p.P('#15101c', [[19, 24], [27, 14], [27, 20], [24, 24]]); [4, 31].forEach(x => { p.R('#f4ead0', x - 1, 16, 3, 8); p.R('#ffd75e', x, 12, 1, 3); p.A('#ffb040', 0.5, x - 1, 12, 3, 4); }); },
  // Khrushchev attacks Stalin: a bald man speaks, and the old portrait behind him is cracked
  p => { bg(p, '#a83038', '#6a1c2c', '#4a2430', 24); p.R('#e0b050', 22, 2, 12, 15); p.R('#b8b8a8', 23, 3, 10, 13); p.R('#59634f', 24, 12, 8, 4); p.R('#d8a888', 25, 6, 6, 6); p.R('#2e2630', 25, 4, 6, 2); p.R('#2e2630', 26, 10, 4, 1); p.R('#1a1018', 29, 2, 1, 5); p.R('#1a1018', 28, 6, 1, 4); p.R('#1a1018', 27, 9, 2, 1); p.R('#1a1018', 30, 9, 1, 4); p.R('#1a1018', 29, 12, 1, 5); p.R('#4a5268', 6, 13, 11, 8); p.R('#6a7490', 6, 13, 7, 8); p.R('#f4f4f4', 11, 13, 2, 4); p.E('#f0b890', 11.5, 8, 4.5, 5); p.R('#e0d8d0', 7, 7, 1, 3); p.R('#e0d8d0', 15, 7, 1, 3); p.R('#1a1420', 10, 7, 1, 1); p.R('#1a1420', 13, 7, 1, 1); p.R('#7a2020', 10, 10, 4, 2); p.R('#f0b890', 17, 6, 3, 3); p.R('#6a7490', 16, 9, 3, 5); p.R('#6a4028', 2, 19, 20, 9); p.R('#9a6438', 2, 19, 20, 2); p.R('#d8d8e0', 4, 13, 1, 6); p.R('#2a2a34', 3, 11, 3, 3); },
  // Sputnik: the ball with its four aerials above the Earth
  p => { bg(p, '#0c0c2c', '#241a50'); [[4, 4], [30, 6], [25, 3], [9, 15], [33, 14]].forEach(([x, y]) => p.R('#ffffff', x, y)); p.E('#5ab0f0', 14, 44, 32, 22); p.E('#2f6ab8', 14, 45, 31, 21); p.E('#5a9a58', 10, 27, 6, 2); p.E('#e8f4ff', 22, 26, 5, 1); [[17, 10, 1, 21], [18, 12, 4, 23], [15, 8, 1, 14], [15, 13, 2, 24]].forEach(([a, b, x, y]) => { for (let i = 0; i <= 16; i++) p.R('#e8e8f4', a + (x - a) * i / 16, b + (y - b) * i / 16); }); p.E('#4a5070', 21, 9, 7, 7); p.E('#a8b4cc', 21.5, 8.5, 6, 6); p.E('#e8f0fa', 22.5, 7, 4, 3.6); p.E('#ffffff', 23.5, 6, 1.6, 1.6); },
  // The Berlin Wall: gray slabs, wire, a watchtower
  p => { bg(p, '#7a8cb0', '#c8b8b8', '#6a6a70', 23); p.R('#4a4454', 26, 6, 1, 12); p.R('#4a4454', 32, 6, 1, 12); p.R('#3a3444', 24, 3, 11, 6); p.R('#8a8494', 24, 3, 11, 1); p.R('#ffe08a', 26, 5, 7, 2); p.P('#ffe9a0', [[25, 6], [0, 10], [0, 16]], 0.45); p.R('#5a5a64', 0, 12, 36, 12); p.R('#a8a8b0', 0, 12, 36, 10); p.R('#d0d0d6', 0, 12, 36, 2); [8, 17, 26, 35].forEach(x => p.R('#7a7a84', x, 13, 1, 10)); for (let x = 0; x < 36; x++) p.R('#2a2630', x, 9 + (x % 4 < 2 ? 0 : 1)); [2, 10, 18, 26, 34].forEach(x => p.R('#2a2630', x, 8, 1, 4)); },
  // Missiles leave Cuba: a ship sails off with rockets on deck, a palm island behind
  p => { bg(p, '#58b8e0', '#c8ecf0', '#1f7aa8', 17); p.E('#e8cf8a', 5, 17, 8, 3); p.R('#7a5230', 4, 7, 2, 9); [[0, 6], [2, 4], [7, 4], [9, 6]].forEach(([x, y]) => p.P('#2f8a48', [[5, 7], [x, y], [x, y + 2]])); p.R('#2f8a48', 1, 5, 9, 2); p.P('#6a2028', [[9, 18], [35, 18], [32, 25], [12, 25]]); p.R('#c0c8d4', 9, 17, 26, 2); p.R('#e8ecf4', 28, 9, 5, 8); p.R('#c03038', 29, 5, 3, 4); p.R('#2a3a5a', 29, 11, 3, 1); [12, 15.5].forEach((y, i) => { p.R(i ? '#d8dce4' : '#f4f6fa', 13, y - 1, 12, 3); p.P('#d83a3a', [[13, y - 1], [9, y + 0.5], [13, y + 2]]); p.R('#5a6070', 24, y - 1, 1, 3); }); p.R('#e8f8ff', 6, 25, 28, 1); p.R('#8ad0e8', 2, 27, 20, 1); },
  // The Marshall Plan: crates and money bags with the stars and stripes on a quay
  p => { bg(p, '#8ab8e0', '#e8dcc0', '#8a7a6a', 22); p.R('#7a6a78', 0, 11, 7, 11); p.R('#7a6a78', 29, 8, 7, 14); p.R('#4a3e50', 2, 13, 2, 3); p.R('#4a3e50', 31, 11, 2, 3); p.R('#4a3e50', 0, 8, 3, 4); p.R('#3a2420', 5, 12, 14, 13); p.R('#c08a50', 6, 13, 12, 11); p.R('#e0b070', 6, 13, 12, 2); p.R('#8a5a30', 6, 18, 12, 1); p.R('#3a4a9a', 7, 15, 5, 4); p.R('#ffffff', 8, 16); p.R('#ffffff', 10, 17); [15, 17].forEach(y => p.R('#e04040', 12, y, 5, 1)); [16, 18].forEach(y => p.R('#ffffff', 12, y, 5, 1)); p.E('#3a4020', 25, 19, 7, 7); p.E('#8aa05a', 25, 19, 6, 6); p.E('#b8cc80', 24, 17, 4, 3); p.R('#6a7a40', 22, 11, 6, 3); p.R('#f0e4b0', 25, 15, 1, 8); p.R('#f0e4b0', 23, 16, 5, 1); p.R('#f0e4b0', 23, 19, 5, 1); p.R('#f0e4b0', 23, 21, 5, 1); p.R('#f0e4b0', 23, 17, 1, 2); p.R('#f0e4b0', 27, 20, 1, 1); },
  // Workers rise in East Germany: men with helmets and a banner before a factory
  p => { bg(p, '#8a90a8', '#d8c4b0', '#5a5460', 23); p.R('#5a4a58', 2, 9, 32, 14); [6, 14, 28].forEach(x => { p.R('#5a4a58', x, 2, 4, 8); p.A('#e8e4f0', 0.7, x - 3, 0, 7, 2); }); for (let x = 4; x < 33; x += 5) p.R('#e8c070', x, 12, 2, 2); p.R('#6a4a30', 6, 5, 1, 18); p.R('#6a4a30', 29, 5, 1, 18); p.R('#f8f4e8', 6, 5, 24, 6); [9, 13, 17, 21, 25].forEach(x => p.R('#c03038', x, 7, 2, 2)); man(p, 7, 27, '#4a6a9a', { hat: '#f0c040' }); man(p, 17, 28, '#7a5a40', { hat: '#e8e8e8', arm: true }); man(p, 28, 27, '#4a7a5a', { hat: '#f0c040' }); },
  // Hungary crushed: the flag with a hole cut in it, and a tank
  p => { bg(p, '#6a6480', '#c89a80', '#5a4c50', 23); p.R('#8a7a88', 0, 8, 5, 15); p.R('#8a7a88', 30, 5, 6, 18); p.R('#4a3e50', 1, 11, 2, 3); p.R('#4a3e50', 32, 9, 2, 3); p.R('#4a3e50', 32, 15, 2, 3); p.R('#3a2a28', 6, 1, 1, 23); p.R('#c83a40', 7, 2, 21, 4); p.R('#f4f0e8', 7, 6, 21, 4); p.R('#3f8a50', 7, 10, 21, 4); p.E('#8a7484', 17.5, 8, 3.6, 3.6); tank(p, 12, 27); },
  // Czech reforms crushed: the flag of Czechoslovakia, a spring flower, a tank
  p => { bg(p, '#7a98b8', '#e0ccc0', '#6a5c60', 23); p.R('#a88a78', 28, 7, 8, 16); p.R('#5a4a50', 30, 10, 2, 3); p.R('#5a4a50', 33, 10, 2, 3); p.P('#7a4a48', [[27, 7], [32, 1], [36, 7]]); p.R('#3a2a28', 4, 1, 1, 23); p.R('#f8f4ec', 5, 2, 20, 5); p.R('#d03a40', 5, 7, 20, 5); p.P('#3a5aa8', [[5, 2], [14, 7], [5, 12]]); tank(p, 13, 27, '#6a7050'); p.R('#3f8a50', 4, 22, 1, 5); p.R('#f48ab0', 3, 20, 3, 3); p.R('#ffe080', 4, 21); },
  // Solidarity: shipyard workers with a white banner under a crane
  p => { bg(p, '#7ab0d0', '#e8d8c8', '#5a5a68', 23); p.R('#3a5a8a', 27, 2, 3, 21); p.R('#3a5a8a', 10, 3, 24, 2); p.R('#2a2a38', 13, 5, 1, 5); p.R('#d8d8e0', 11, 9, 5, 2); p.P('#8a3a38', [[0, 16], [12, 16], [10, 23], [0, 23]]); p.R('#c8ccd4', 2, 12, 5, 4); p.R('#6a4a30', 8, 9, 1, 15); p.R('#6a4a30', 31, 9, 1, 15); p.R('#c02a34', 7, 8, 26, 8); p.R('#fdfaf2', 8, 9, 24, 6); [10, 13, 16, 19, 22, 25, 28].forEach((x, i) => { p.R('#d82a38', x, 10 + i % 2, 2, 3); }); p.R('#d82a38', 10, 13, 20, 1); man(p, 13, 28, '#3a5a9a', { hat: '#f0c040', arm: true }); man(p, 26, 28, '#7a4a48', { hair: '#5a3a28' }); },
  // The Second Sex: a book with a woman's face, a pen
  p => { bg(p, '#4a3a68', '#8a5a78', '#7a4a38', 21); p.P('#2a1828', [[7, 3], [26, 2], [28, 25], [9, 26]]); p.R('#f4e8d0', 9, 4, 18, 21); p.R('#c03a58', 8, 3, 17, 21); p.R('#8a2440', 8, 3, 2, 21); p.R('#ffe0a0', 12, 20, 11, 1); p.R('#ffe0a0', 14, 22, 7, 1); p.E('#f8dcc0', 17.5, 11.5, 6, 7); p.E('#3a2430', 17.5, 8.5, 5.4, 4.6); p.E('#f0b898', 17.5, 11.5, 3.6, 4.4); p.R('#3a2430', 14, 6, 7, 3); p.R('#1a1420', 16, 11); p.R('#1a1420', 19, 11); p.R('#c03a48', 17, 14, 2, 1); p.R('#4a5aa8', 14, 16, 7, 2); p.P('#e8e8f8', [[33, 6], [35, 8], [30, 20], [28.5, 21]]); p.R('#1a1420', 28, 21, 2, 2); },
  // The Common Market: a truck of goods, the barrier is up, six small flags
  p => { bg(p, '#7ac0e8', '#e8f0d0', '#6a6a74', 21); p.E('#6aa860', 8, 22, 14, 5); p.E('#5a9858', 29, 22, 12, 6); p.R('#6a6a74', 0, 21, 36, 7); ['#e0b030', '#3a5ab0', '#40a060', '#e8e8f0', '#e06030', '#c83040'].forEach((c, i) => { const x = 3 + i * 6; p.R('#3a3444', x - 1, 2, 1, 8); p.R(c, x, 2, 4, 3); p.R(sh(c, -1), x + 2, 2, 2, 3); }); p.R('#3a3040', 30, 14, 3, 9); for (let i = 0; i < 7; i++) p.R(i % 2 ? '#ffffff' : '#e04040', 31 - i, 14 - i * 1.7, 2, 3); p.R('#2a2838', 3, 12, 16, 11); p.R('#e8dcc0', 4, 13, 14, 8); p.R('#c89a50', 6, 11, 4, 3); p.R('#d85a40', 11, 10, 4, 4); p.R('#2f7ac0', 19, 14, 7, 8); p.R('#cfeaf8', 21, 15, 4, 3); [7, 15, 22].forEach(x => { p.E('#1a1820', x, 23.5, 2.7, 2.7); p.R('#8a8a94', x - 0.5, 23, 1, 1); }); },
  // Algeria goes free: its green and white flag at sunrise over white houses
  p => { bg(p, '#e87a50', '#ffd890', '#d8a868', 24); p.E('#fff0b0', 29, 19, 5, 5); [[0, 17, 8], [7, 19, 6], [24, 20, 5], [29, 18, 7]].forEach(([x, y, w]) => { p.R('#fff8ec', x, y, w, 24 - y); p.R('#c8a898', x + w - 1, y, 1, 24 - y); p.R('#7a5a68', x + 2, y + 2, 1, 2); }); p.R('#3a2a28', 7, 1, 1, 25); p.R('#2f8a50', 8, 2, 10, 14); p.R('#fbfbf4', 18, 2, 10, 14); p.E('#d83038', 18, 9, 4.6, 4.6); p.R('#2f8a50', 17, 7, 1, 4); p.E('#fbfbf4', 19.8, 9, 3.4, 3.4); p.P('#d83038', [[20, 6.6], [21, 9], [23, 9], [21.4, 10.2], [22, 12], [20, 10.8]]); },
  // Students rise in France: a heap of paving stones, a flag, the Eiffel Tower
  p => { bg(p, '#3a3a68', '#d88a78', '#4a4454', 23); p.P('#2a2444', [[27, 1], [28.5, 1], [30, 12], [34, 23], [31, 23], [28, 15], [24.5, 23], [21.5, 23], [25.5, 12]]); p.R('#2a2444', 24, 11, 8, 2); man(p, 8, 20, '#3a4a8a', { arm: true, hair: '#6a4028' }); man(p, 18, 19, '#c04a50', { hair: '#2a1c20' }); p.R('#6a4a30', 13, 2, 1, 18); p.R('#d8303a', 14, 2, 8, 6); p.R('#a82030', 19, 3, 3, 6); for (let i = 0; i < 22; i++) { const r = i % 3, x = (i * 7) % 26 - r, y = 25 - r * 3; p.R('#2a2434', x, y - 1, 6, 5); p.R(i % 2 ? '#9a94a8' : '#7a7488', x, y - 1, 5, 3); p.R('#c0bacc', x, y - 1, 5, 1); } },
  // Thatcher takes office: a woman in blue waves before a black door
  p => { bg(p, '#8a6a5a', '#6a4a48', '#8a8490', 25); for (let y = 1; y < 25; y += 4) for (let x = y % 8 === 1 ? 0 : 4; x < 36; x += 8) p.R('#a07a68', x, y, 7, 3); p.R('#f8f4ec', 18, 1, 16, 25); p.R('#16141e', 20, 4, 12, 21); p.R('#3a3848', 21, 5, 4, 7); p.R('#3a3848', 27, 5, 4, 7); p.R('#f0c850', 25, 9, 1, 3); p.R('#f0c850', 27, 9, 2, 3); p.R('#f0c850', 25, 15, 2, 1); p.R('#1f3a88', 6, 14, 11, 13); p.R('#3a62c8', 6, 14, 8, 13); p.R('#f4f4fa', 10, 14, 3, 3); p.R('#2a4aa0', 16, 8, 3, 8); p.R('#f0c0a0', 16, 5, 3, 3); p.E('#e8c060', 11.5, 7.5, 6, 5.5); p.E('#ffe09a', 10.5, 5.5, 4, 2.8); p.R('#f4c4a4', 9, 7, 5, 6); p.R('#2a3a6a', 10, 9); p.R('#2a3a6a', 12, 9); p.R('#c83a48', 10, 11, 3, 1); },
];

// ---------- satellites ----------
export const KINDS = 6, BW = 96, BH = 76;                                     // the texture of a body; the painting sits in its middle
const ball = (c, cx, cy, r, base, o = {}) => {
  const x0 = Math.floor(cx - r), n = Math.ceil(r * 2) + 1, y0 = Math.floor(cy - r), id = c.createImageData(n, n), px = new Uint32Array(id.data.buffer), C = [mixc(base, '#141030', 0.8), sh(base, -2), sh(base, -1), base, sh(base, 1), sh(base, 2.2), '#ffffff'].map(h => pack(h));
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const u = (x + x0 + 0.5 - cx) / r, v = (y + y0 + 0.5 - cy) / r, d = u * u + v * v; if (d > 1) continue;
    const z = Math.sqrt(1 - d); let l = (u * 0.5 - v * 0.62 + z * 0.6) * 4.4 + 1.6; if (d > 0.88 && v > 0.1) l += 1.1 * v;     // a little earthlight from below
    if (o.gem) { const a = Math.floor(Math.asin(clamp(v, -1, 1)) * 3.2), b = Math.floor(Math.atan2(u, z) * 3.4 * Math.max(0.4, Math.cos(a / 3.2)) + 40); { const fu = (Math.asin(clamp(v, -1, 1)) * 3.2 % 1 + 1) % 1; if (fu < 0.16) l += 1; else l += (a + b) % 2 ? -1.6 : -0.7; } }
    px[y * n + x] = d > 0.95 ? C[0] : C[clamp((l + (BAYER[(x & 3) + ((y & 3) << 2)] - 7.5) / 22) | 0, 1, 6)];
  }
  // through a canvas of its own: reading back from the picture itself is slow
  const own = document.createElement('canvas'); own.width = own.height = n; own.getContext('2d').putImageData(id, 0, 0); c.drawImage(own, x0, y0);
};
const pole = (p, x0, y0, x1, y1, w = 1, a = '#dfe6f4', b = '#5a6488') => { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0)); for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n; p.R(b, x, y + w, w, 1); p.R(a, x, y, w, w); } };
const BODY = [
  // a polished ball with four long aerials, as Sputnik
  p => { [[30, 20, 2, 2], [28, 28, 1, 22], [66, 20, 94, 2], [68, 28, 95, 22]].forEach(a => pole(p, ...a)); ball(p.c, 48, 38, 27, '#a8b2c8'); },
  // a box between two wings of sun cells
  p => { [[2, 20], [72, 20]].forEach(([x, y]) => { p.R('#120e28', x, y, 22, 36); for (let i = 0; i < 3; i++) for (let j = 0; j < 5; j++) { p.R('#2a4ab0', x + 1 + i * 7, y + 1 + j * 7, 6, 6); p.R('#5a86f0', x + 1 + i * 7, y + 1 + j * 7, 6, 2); p.R('#1c3080', x + 5 + i * 7, y + 3 + j * 7, 2, 4); } }); p.R('#c8d0e0', 23, 36, 50, 3); p.R('#141030', 25, 17, 46, 42); p.R('#c8a050', 26, 18, 44, 40); p.R('#f4d488', 26, 18, 44, 3); p.R('#f4d488', 67, 18, 3, 38); p.R('#8a6428', 26, 55, 42, 3); pole(p, 48, 17, 48, 6); p.E('#e8eef8', 48, 6, 6, 2.5); p.E('#8a94b4', 48, 5.5, 4, 1.4); },
  // a low drum covered in small cells
  p => { pole(p, 34, 60, 28, 74); pole(p, 62, 60, 68, 74); pole(p, 48, 60, 48, 74); p.R('#141030', 19, 15, 58, 46); p.E('#141030', 48, 15, 29, 5); p.E('#141030', 48, 61, 29, 5); for (let x = 20; x < 76; x++) { const k = (x - 48) / 28, l = 0.6 + k * 0.5 - k * k * 0.9; p.R(mixc('#232a5c', '#8ab0f0', clamp(l, 0, 1)), x, 16, 1, 45); } for (let y = 20; y < 62; y += 5) p.A('#101638', 0.6, 20, y, 56, 1); for (let x = 22; x < 76; x += 5) p.A('#101638', 0.6, x, 16, 1, 45); p.E('#aab4cc', 48, 15.5, 28, 4.5); p.E('#e8eef8', 50, 15, 22, 3); p.R('#e8eef8', 20, 60, 56, 2); },
  // the last stage of a rocket: a cone with rings, fins below
  p => { p.P('#141030', [[48, 0], [55, 4], [76, 62], [20, 62], [41, 4]]); for (let y = 2; y < 61; y++) { const w = 4 + (y - 2) / 59 * 23; for (let x = -w; x < w; x++) { const k = x / w, l = 0.55 + k * 0.55 - k * k * 0.75; p.R(mixc(y < 16 ? '#7a2030' : '#7a6a78', y < 16 ? '#ff9a80' : '#fff8ec', clamp(l, 0, 1)), 48 + x, y); } } p.R('#d84a48', 23, 54, 50, 3); [[21, 60, 12, 74], [75, 60, 84, 74]].forEach(([a, b, x, y]) => p.P('#c84044', [[a, b - 14], [x, y], [a + (a < 48 ? 8 : -8), b]])); p.R('#2a2440', 36, 61, 24, 5); p.R('#6a6484', 38, 61, 20, 2); },
  // a ball like a cut jewel, as Telstar
  p => { ball(p.c, 48, 38, 28, '#8a94c0', { gem: true }); pole(p, 48, 10, 48, 1, 2); p.R('#ffd75e', 47, 0, 3, 2); },
  // a probe with a great dish and thin legs
  p => { pole(p, 30, 54, 12, 72, 2); pole(p, 66, 54, 84, 72, 2); pole(p, 74, 34, 95, 30); pole(p, 22, 34, 1, 30); p.E('#141030', 48, 12, 25, 12); p.E('#e8eef8', 48, 11, 24, 10); p.E('#a8b2cc', 48, 9, 21, 7.5); p.E('#c8d2e4', 50, 10, 15, 4.5); pole(p, 48, 9, 48, 0); p.P('#141030', [[32, 14], [64, 14], [76, 38], [64, 62], [32, 62], [20, 38]]); p.P('#4a8a84', [[33, 15], [63, 15], [75, 38], [63, 61], [33, 61], [21, 38]]); p.P('#8ad0c0', [[33, 15], [63, 15], [66, 21], [30, 21]]); p.P('#2f5a60', [[24, 45], [72, 45], [63, 61], [33, 61]]); },
];

export function satTex(S) {
  BODY.forEach((f, i) => canvasTex(S, 'ob_body' + i, BW, BH, p => { f(p); const x = BW / 2 - PW / 2, y = BH / 2 - PH / 2; p.R('#120c26', x - 3, y - 2, PW + 6, PH + 4); p.R('#120c26', x - 2, y - 3, PW + 4, PH + 6); p.R('#f0e6d0', x - 2, y - 1, PW + 4, PH + 2); p.R('#f0e6d0', x - 1, y - 2, PW + 2, PH + 4); }));
  // the paintings, with rounded corners
  SCENE.forEach((f, i) => canvasTex(S, 'ob_pic' + i, PW, PH, p => { f(p); [[0, 0], [PW - 1, 0], [0, PH - 1], [PW - 1, PH - 1]].forEach(([x, y]) => p.c.clearRect(x, y, 1, 1)); }));
  // golden panels that unfold when an event is in its place, and quiet silver ones for sad events
  ['#f0b83c', '#b8c4e0'].forEach((g, k) => canvasTex(S, 'ob_panel' + k, 40, 30, p => { p.R('#141030', 0, 0, 40, 30); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const x = 1 + i * 13, y = 1 + j * 9.5; p.R(sh(g, -1), x, y, 12, 9); p.R(g, x, y, 12, 6); p.R(sh(g, 1.8), x, y, 12, 2); p.P(sh(g, 2.4), [[x + 2, y + 9], [x + 6, y], [x + 8, y], [x + 4, y + 9]], 0.6); } p.R('#fff4d0', 0, 14, 40, 1); }));
  // the docking ring: lamps that light up one after another
  for (let k = 0; k <= 16; k++) canvasTex(S, 'ob_ring' + k, 92, 92, p => { const dots = new Set(); for (let i = 0; i < 400; i++) { const a = i / 400 * 6.283; dots.add(Math.round(46 + Math.cos(a) * 42 - 0.5) + ',' + Math.round(46 + Math.sin(a) * 42 - 0.5)); } for (const q of dots) { const [x, y] = q.split(','); p.A('#8ab8ff', 0.42, +x, +y); } for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283 + Math.PI / 2, x = 46 + Math.cos(a) * 42, y = 46 + Math.sin(a) * 42, on = i < k; if (on) p.E('#ffd75e', x, y, 3.6, 3.6, 0.45); p.E(on ? '#fff2b0' : '#7aa4ec', x, y, on ? 2 : 1.5, on ? 2 : 1.5); } });
  canvasTex(S, 'ob_halo', 128, 128, p => { const g = p.c.createRadialGradient(64, 64, 20, 64, 64, 64); g.addColorStop(0, 'rgba(255,220,120,.85)'); g.addColorStop(0.5, 'rgba(255,190,80,.4)'); g.addColorStop(1, 'rgba(255,160,60,0)'); p.c.fillStyle = g; p.c.fillRect(0, 0, 128, 128); });
  canvasTex(S, 'ob_link', 64, 5, p => { p.A('#ffd75e', 0.25, 0, 0, 64, 5); p.A('#ffe9a0', 0.6, 0, 1, 64, 3); p.R('#ffffff', 0, 2, 64, 1); });
  canvasTex(S, 'ob_spot', 34, 26, p => { for (let k = 0; k < 4; k++) p.A('#8ab4ff', 0.28, 16 - k * 5, 22 - k * 5, 3 + k * 10, 1); });
}

// ---------- capsules, smoke and small things ----------
export const TEAM = ['#e04a4a', '#4aae58', '#4a84e8', '#f0b838'];
export function smallTex(S) {
  TEAM.forEach((col, i) => canvasTex(S, 'ob_cap' + i, 34, 40, p => {
    // engine and legs, then the round cabin with a wide window. The pilot's face is drawn behind the glass.
    p.P('#1a1430', [[11, 29], [23, 29], [26, 38], [8, 38]]); p.P('#6a6484', [[12, 30], [22, 30], [24, 37], [10, 37]]); p.P('#b0aac8', [[17, 30], [21, 30], [23, 37], [18, 37]]); p.R('#2a2240', 10, 36, 14, 1);
    [[5, 25, 1, 36], [27, 25, 31, 36]].forEach(([a, b, x, y]) => { p.P('#1a1430', [[a - 1, b - 2], [x - 1, y + 1], [x + 3, y + 1], [a + 4, b + 2]]); p.P(col, [[a, b], [x, y], [x + 2, y], [a + 3, b + 2]]); });
    pole(p, 17, 4, 17, 0); p.R('#ffe08a', 16, 0, 3, 2);
    ball(p.c, 17, 17, 15, '#e8e4ec'); for (let y = 23; y < 28; y++) { const w = Math.sqrt(14 * 14 - (y - 17) * (y - 17)); for (let x = -w; x < w; x++) { const k = x / w; p.R(k > 0.75 || k < -0.8 ? sh(col, -1.6) : k > 0.1 && k < 0.45 ? sh(col, 1.2) : col, 17 + x, y); } }
    p.E('#1a1430', 17, 14.5, 10.6, 9.4); p.E('#c8a050', 17, 14.5, 9.8, 8.7); p.E('#24386a', 17, 14.5, 8.9, 7.9); p.E('#3a64a8', 18, 12.5, 7, 5);
  }));
  canvasTex(S, 'ob_glass', 34, 40, p => { p.P('#ffffff', [[11, 10], [16, 6.8], [19, 6.8], [10, 16.5], [9, 13.5]], 0.5); p.P('#ffffff', [[21, 21], [25.4, 14], [25.4, 16], [23, 21]], 0.25); });
  for (let f = 0; f < 3; f++) canvasTex(S, 'ob_flame' + f, 14, 26, p => { const l = [20, 25, 16][f]; p.P('#ff7a3a', [[1, 0], [13, 0], [7 + (f - 1), l]], 0.75); p.P('#ffc850', [[3, 0], [11, 0], [7, l * 0.72]]); p.P('#fffbe0', [[5, 0], [9, 0], [7, l * 0.45]]); });
  canvasTex(S, 'ob_puff', 12, 12, p => { p.E('#ffffff', 6, 6, 6, 6, 0.25); p.E('#ffffff', 6, 6, 4, 4, 0.35); });
}

// Small pictures for the story pages: two satellites of that story in the night.
export function pageTex(S, i) {
  satTex(S); const [a, b, ka, kb] = [[2, 1, 0, 1], [3, 7, 2, 5], [11, 13, 1, 4]][i % 3];
  return canvasTex(S, 'ob_page' + i, 112, 96, p => { const q = painter(p.c); q.R('#2a1828', 0, 0, 112, 96); for (let y = 0; y < 94; y++) q.R(mixc('#0c0c28', '#2e2058', y / 94), 1, 1 + y, 110, 1); const r = rng(9 + i); for (let k = 0; k < 50; k++) q.A('#ffffff', 0.3 + r() * 0.7, 1 + r() * 110, 1 + r() * 94); const put = (k, x, y, w, h) => p.c.drawImage(S.textures.get(k).getSourceImage(), x, y, w, h); put('ob_body' + ka, 0, 0, 72, 57); put('ob_pic' + a, 22.5, 18, 27, 21); put('ob_body' + kb, 38, 38, 72, 57); put('ob_pic' + b, 60.5, 56, 27, 21); });
}

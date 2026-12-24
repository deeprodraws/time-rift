// The Caribbean and the coasts around it, for Treasure Fleet (chapter 12): the ships, the
// water, the land and the three harbors. Seen from above at a tilt: a step to the side is
// TILT longer than a step up the screen, and height is drawn upward.
//
// Ships are little models. A model is a cloud of points with a direction each, turned and
// lit once for every heading into one big picture, so in the game a ship is a single image.
import { canvasTex, painter, sh, mixc, rgb, rng, LINE } from '../../fight/paint.js';
import { makePerson } from '../../core/people.js';

export const WW = 1400, WH = 860, TILT = 0.7, RISE = 0.72, HEADS = 32;
export const TEAM = ['#ffb020', '#b468ff', '#ff5f9c', '#9be03c'];
export const WIND = Math.atan2(0.42, -1);                     // the trade wind blows toward the south-west
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, TAU = Math.PI * 2;
const hash = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), p = hash(i, j), q = hash(i + 1, j), r = hash(i, j + 1), s = hash(i + 1, j + 1); return p + (q - p) * a + (r - p) * b + (p - q - r + s) * a * b; };
const u32 = (hex, a = 255) => { const [r, g, b] = rgb(hex); return ((a << 24) | (b << 16) | (g << 8) | r) >>> 0; };
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16);

// ---------- the lay of the land ----------
// Every shape is an ellipse [x, y, rx, ry]; shapes that touch grow together.
export const LANDS = {
  port: { box: [0, 40, 330, 790], at: [[-30, 420, 232, 370], [40, 230, 150, 120], [60, 690, 150, 110], [120, 440, 96, 90]] },
  brazil: { box: [1000, 420, 400, 440], at: [[1430, 740, 330, 250], [1390, 560, 170, 110], [1200, 850, 210, 80], [1235, 655, 90, 80]] },
  fort: { box: [1120, 40, 280, 200], at: [[1290, 142, 100, 46], [1360, 110, 100, 60]] },
  a: { box: [450, 150, 220, 170], at: [[545, 236, 66, 38], [590, 218, 40, 26]] },
  b: { box: [600, 390, 270, 190], at: [[735, 484, 92, 52], [682, 512, 52, 34]] },
  c: { box: [340, 610, 200, 150], at: [[432, 686, 60, 36], [470, 700, 34, 22]] },
  d: { box: [860, 240, 140, 110], at: [[930, 296, 36, 22]] },
  e: { box: [810, 650, 190, 140], at: [[900, 722, 56, 32], [868, 708, 34, 22]] },
};
export const ROCKS = [[628, 640, 13], [648, 652, 9], [1010, 520, 12], [1030, 510, 9], [380, 300, 12], [398, 310, 8], [770, 180, 12], [752, 190, 8], [1010, 130, 0]].filter(r => r[2]);
// The three harbors. dock: where a ship must sail to; r: how near is near enough
export const PLACES = [
  { id: 'spain', short: 'Spain', col: '#ffcf4a', deep: '#a8261e', dock: [1112, 262], r: 56, from: [1200, 226], say: ['The admiral throws it back!', 'Not on my galleon!'] },
  { id: 'brazil', short: 'Brazil', col: '#8cf05a', deep: '#1c6a34', dock: [1082, 640], r: 56, from: [1150, 640], say: ['A toucan steals the label!', 'The sugar crew tosses it back!'] },
  { id: 'port', short: 'Americas', col: '#ffa45a', deep: '#8a4420', dock: [288, 450], r: 56, from: [218, 440], say: ['The mule kicks it back!', 'Kicked by a mule!'] },
];
// The convoy at anchor: x, y, size, heading. The first is the flagship.
export const CONVOY = [[1206, 248, 1.9, 0.12], [1336, 268, 1.5, 0.0], [1120, 168, 1.35, 0.2]];
export const PORTU = [1096, 748, 1.35, 2.9], RAFT = [1240, 304];      // the Portuguese ship off Brazil, and the raft where silver is loaded
const G = 8, GW = WW / 8 + 2, GH = Math.ceil(WH / 8) + 2, land = new Float32Array(GW * GH), block = new Float32Array(GW * GH), deep = new Float32Array(GW * GH);
const ell = (x, y, e) => (Math.hypot((x - e[0]) / e[2], (y - e[1]) / e[3]) - 1) * Math.min(e[2], e[3] / TILT);
(() => {
  const all = Object.values(LANDS).flatMap(l => l.at);
  for (let j = 0, i = 0; j < GH; j++) for (let k = 0; k < GW; k++, i++) {
    const x = k * G, y = j * G; let d = 400; for (const e of all) d = Math.min(d, ell(x, y, e));
    const w = (noise(x / 44, y / 34) - 0.5) * 26 + (noise(x / 17 + 9, y / 14) - 0.5) * 8; d = d > 120 ? d : d + w * clamp(1.4 - d / 90, 0, 1); land[i] = d;
    let b = d; for (const r of ROCKS) b = Math.min(b, ell(x, y, [r[0], r[1], r[2] + 4, r[2]]) + 4); CONVOY.forEach(c => { b = Math.min(b, ell(x, y, [c[0], c[1] - 4, c[2] * 28, c[2] * 10])); }); b = Math.min(b, ell(x, y, [PORTU[0], PORTU[1] - 3, 36, 13]), ell(x, y, [RAFT[0], RAFT[1] - 4, 64, 10]));
    block[i] = Math.min(b, x - 14, WW - 14 - x, (y - 62) / TILT, (WH - 22 - y) / TILT);
    // how deep: far from land is deep, with sandbanks and trenches of its own
    let q = clamp(d / 150, 0, 1); q = q * 0.78 + (noise(x / 150 + 3, y / 105) - 0.42) * 0.62 * clamp(d / 60, 0, 1) + (noise(x / 52, y / 34 + 7) - 0.5) * 0.17;
    for (const r of ROCKS) q = Math.min(q, 0.16 + Math.hypot(x - r[0], (y - r[1]) / TILT) / 120); deep[i] = q;
  }
})();
const grid = (a, x, y) => { const u = clamp(x / G, 0, GW - 1.01), v = clamp(y / G, 0, GH - 1.01), i = u | 0, j = v | 0, f = u - i, g = v - j, n = j * GW + i, p = a[n], q = a[n + 1], r = a[n + GW], s = a[n + GW + 1]; return p + (q - p) * f + (r - p) * g + (p - q - r + s) * f * g; };
export const shoreAt = (x, y) => grid(land, x, y), blockAt = (x, y) => grid(block, x, y), deepAt = (x, y) => grid(deep, x, y);
// which way is open water, from a spot near a shore
export const awayFrom = (x, y) => { const dx = blockAt(x + 6, y) - blockAt(x - 6, y), dy = (blockAt(x, y + 6) - blockAt(x, y - 6)) * TILT, m = Math.hypot(dx, dy) || 1; return [dx / m, dy / m]; };

const raw = (S, key, w, h, fill, after) => canvasTex(S, key, w, h, p => { const im = p.c.createImageData(w, h); fill(new Uint32Array(im.data.buffer), w, h); p.c.putImageData(im, 0, 0); if (after) after(p, w, h); });

// ---------- the water ----------
const SEA = ['#c9f0c4', '#8fe8cf', '#5cd9cb', '#35c3c8', '#23a8c2', '#1a8cb6', '#1873a6', '#185d94', '#194a82', '#1b3b70', '#1b3062'];
function paintSea(S) {
  raw(S, 'fl_sea', WW, WH, (d, w, h) => {
    const pal = SEA.map(c => u32(c)), n = pal.length - 1;
    for (let y = 0, i = 0; y < h; y++) {
      const v = y / G, j = v | 0, g = v - j;
      for (let k = 0; k * G < w; k++) {
        const q = j * GW + k, a = deep[q] + (deep[q + GW] - deep[q]) * g, b = deep[q + 1] + (deep[q + GW + 1] - deep[q + 1]) * g;
        for (let f = 0; f < G && k * G + f < w; f++, i++) {
          const x = k * G + f, t = a + (b - a) * f / G, s = (t < 0 ? 0 : t) * n * 0.98 + (BAYER[(y & 3) * 4 + (x & 3)] - 0.5) * 0.7;
          d[i] = pal[s <= 0 ? 0 : s >= n ? n : (s + 0.5) | 0];
        }
      }
    }
  }, p => {
    // coral, weed and ripples of sand where it is shallow enough to see the bottom; long swells where it is deep
    const r = rng(77), { A, E } = p;
    for (let i = 0; i < 2600; i++) {
      const x = r() * WW, y = r() * WH, q = deepAt(x, y), s = shoreAt(x, y); if (s < 10) continue;
      if (q < 0.3) { if (noise(x / 60, y / 40 + 20) > 0.52) { const c = ['#1f8f92', '#2aa58c', '#c8787a', '#d89a62', '#167a86'][Math.floor(r() * 5)], z = 2 + r() * 5; E('#125f78', x + 1, y + 2, z, z * 0.6, 0.35); E(c, x, y, z, z * 0.6, 0.5); E(mixc(c, '#ffffff', 0.4), x - z * 0.2, y - z * 0.2, z * 0.4, z * 0.25, 0.4); } else A('#ffffff', 0.16, x, y, 5 + r() * 9, 1); }
      else if (q < 0.5) A(r() < 0.5 ? '#0f5f86' : '#8ff0e4', 0.13, x, y, 6 + r() * 16, 1 + r());
      else { const l = 10 + r() * 26; A('#0d2350', 0.16, x, y + 1, l, 2); A('#5cb4e0', 0.13, x + 2, y, l * 0.7, 1); }
    }
  });
  // light that wanders over the water: a net of bright threads, repeating every 256
  raw(S, 'fl_light', 256, 256, (d, w, h) => {
    const at = (x, y, s) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), H = (p, q) => hash(((p % s) + s) % s + s * 31, ((q % s) + s) % s + 5); return H(i, j) * (1 - a) * (1 - b) + H(i + 1, j) * a * (1 - b) + H(i, j + 1) * (1 - a) * b + H(i + 1, j + 1) * a * b; };
    const c = [u32('#d8fff4', 78), u32('#a8f4f0', 44), u32('#0c2a60', 44)];
    for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
      const wob = at(x / 32, y / 32, 8) * 1.3, a = Math.abs(at(x / 16 + wob, y / 10.6667 + wob, 16) - 0.5), b = Math.abs(at(x / 32 - wob, y / 21.3333, 8) - 0.5), t = (at(x / 64, y / 42.6667, 4));
      if (a < 0.03 && t > 0.5) d[i] = c[0]; else if (a < 0.075 && t > 0.46 && (a < 0.05 || (x + y & 1))) d[i] = c[1]; else if (t < 0.36 && (x + y & 1)) d[i] = c[2];
    }
  });
  // little wave crests, growing and falling
  for (let f = 0; f < 4; f++) canvasTex(S, 'fl_crest' + f, 20, 8, ({ A }) => {
    const l = [6, 12, 16, 10][f], x0 = 10 - l / 2; for (let i = 0; i < l; i++) { const q = i / (l - 1), y = 5 - Math.round(Math.sin(q * Math.PI) * [1, 2, 3, 2][f]); A('#ffffff', [0.5, 0.75, 0.9, 0.5][f], x0 + i, y); A('#0c2c5e', 0.35, x0 + i, y + 1, 1, 2); if (f > 0 && q > 0.25 && q < 0.75) A('#c8fff4', 0.6, x0 + i, y - 1); }
  });
  for (let f = 0; f < 4; f++) canvasTex(S, 'fl_foam' + f, 14, 12, ({ E }) => {
    const r = rng(40 + f), s = [2.8, 4, 5.2, 6][f]; for (let i = 0; i < [2, 4, 6, 7][f]; i++) { const a = r() * TAU, q = s * 0.6 * r(); E('#ffffff', 7 + Math.cos(a) * q, 6 + Math.sin(a) * q * 0.7, s * (0.3 + r() * 0.35), s * 0.4 * (0.4 + r() * 0.4), [0.95, 0.8, 0.55, 0.34][f]); }
  });
  canvasTex(S, 'fl_ring', 40, 28, ({ E, c }) => { E('#ffffff', 20, 14, 19, 13, 0.7); c.globalCompositeOperation = 'destination-out'; E('#000000', 20, 14, 17.4, 11.6); });
  canvasTex(S, 'fl_splash', 18, 26, ({ E, A }) => { A('#ffffff', 0.9, 8, 3, 2, 20); A('#ffffff', 0.8, 6, 8, 6, 15); A('#d4f6ff', 0.8, 4, 14, 10, 9); E('#ffffff', 9, 22, 8, 3, 0.8); A('#ffffff', 0.9, 3, 9, 1, 2); A('#ffffff', 0.9, 14, 7, 1, 2); A('#ffffff', 0.9, 11, 1, 1, 2); });
}

// ---------- the land ----------
const T_GREEN = { sand: ['#f8e6b4', '#e9cc94', '#cfe0a8'], top: ['#58a848', '#4a9640', '#74c258', '#3a8038'], cliff: ['#c89a62', '#94683e'], step: [13, 5] };
const T_DRY = { sand: ['#f6deaa', '#e6c288', '#dcc894'], top: ['#dcae66', '#cc9a54', '#ecc682', '#b0a052'], cliff: ['#b8784a', '#804a36'], step: [14, 7] };
const T_ROCK = { sand: ['#e6d8b4', '#ccb88c', '#c0c8a0'], top: ['#a8a47c', '#94906c', '#c4c094', '#7c9058'], cliff: ['#9a8a78', '#685a5a'], step: [9, 8] };
const LOOK = { port: T_DRY, brazil: T_GREEN, fort: T_ROCK };
function paintLand(S, id) {
  const [bx, by, w, h] = LANDS[id].box, L = LOOK[id] || T_GREEN, pal = k => L[k].map(c => u32(c)), sand = pal('sand'), top = pal('top'), cliff = pal('cliff'), wet = u32('#d8b888'), foam = u32('#ffffff', 220), [inset, lift] = L.step, edge = u32(sh(L.cliff[1], -0.4)), lip = u32(mixc(L.top[2], '#ffffff', 0.35));
  const sd = new Float32Array(w * h); for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) sd[i] = shoreAt(bx + x, by + y);
  const is = (x, y) => y >= 0 && y < h && sd[y * w + x] < -inset;
  raw(S, 'fl_land_' + id, w, h, d => {
    for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
      const s = sd[i]; if (s > 2.4) continue;
      const X = bx + x, Y = by + y, q = hash(X, Y);
      if (s > 0) { if (hash(X >> 2, Y >> 1) > 0.25) d[i] = foam; continue; }
      if (is(x, Math.min(h - 1, y + lift))) { const n = noise(X / 26, Y / 17) + (BAYER[(Y & 3) * 4 + (X & 3)] - 0.5) * 0.24; d[i] = !is(x, Math.min(h - 1, y + lift + 1)) ? lip : q > 0.985 ? top[2] : n > 0.66 ? top[2] : n < 0.25 ? top[3] : n < 0.42 ? top[1] : top[0]; continue; }
      let c = 0; for (let k = 1; k <= lift && !c; k++) if (is(x, y + lift - k)) c = k;      // the little cliff under the grass
      if (c) { d[i] = c === lift ? edge : (x + (y >> 1)) % 7 === 0 || c > lift * 0.6 ? cliff[1] : cliff[0]; continue; }
      d[i] = s > -3 ? wet : q > 0.97 ? sand[2] : q < 0.05 || (noise(X / 9, Y / 5) > 0.7) ? sand[1] : sand[0];
    }
  }, p => { const f = DECOR[id]; if (f) f({ ...p, x0: bx, y0: by }, S); });
  // surf: three broken lines of foam that roll in, one after another
  for (let f = 0; f < 3; f++) raw(S, `fl_surf_${id}_${f}`, w, h, d => {
    const r = [13, 8, 4][f], col = u32('#ffffff', [130, 190, 235][f]), dim = u32('#c8fff0', [60, 90, 110][f]);
    for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) { const s = sd[i] + (hash((bx + x) >> 3, (by + y) >> 2) - 0.5) * 1.6; if (s < r - 3 || s > r + 1.5) continue; if (s > r - 1) { if (noise((bx + x) / 13 + f * 9, (by + y) / 9) > 0.34) d[i] = col; } else d[i] = dim; }
  });
}

// ---------- things that stand on the land ----------
const jungle = (p, x, y, rx, h, r, cols = ['#2c7a3a', '#3f9a44', '#63bc50', '#1d5a34']) => {
  // a round hill under a roof of trees, lit from the left
  const { E } = p; E('#123a2c', x + rx * 0.16, y, rx * 1.04, rx * 0.24, 0.45); E(cols[3], x, y - h * 0.5, rx, h * 0.5 + 2); E(cols[3], x, y - h * 0.3, rx, h * 0.36);
  for (let i = 0; i < rx * h / 26; i++) { const a = r() * TAU, q = Math.sqrt(r()), u = Math.cos(a) * q, v = Math.sin(a) * q, X = x + u * rx * 0.92, Y = y - h * 0.5 + v * h * 0.46, z = 3 + r() * 3.4, l = -u * 0.7 - v * 0.75 + (r() - 0.5) * 0.35; E(cols[3], X + 1, Y + 1.6, z, z * 0.8); E(l > 0.38 ? cols[2] : l > -0.2 ? cols[1] : cols[0], X, Y, z, z * 0.8); if (l > 0.1) E(sh(l > 0.38 ? cols[2] : cols[1], 0.3), X - z * 0.3, Y - z * 0.3, z * 0.45, z * 0.3); }
};
const peak = (p, x, y, w, h, col, snow, seed) => {
  // a mountain: a lit face, a dark face, ridges, and snow on top
  const { P, R } = p, r = rng(seed), top = [x, y - h], n = 7, L = [], M = [], Rr = [];
  for (let i = 0; i <= n; i++) { const q = i / n, j = q * (1 - q) * 4; L.push([x - w * q * 0.5 + (r() - 0.5) * 7 * j, y - h * (1 - q)]); M.push([x + w * 0.05 * q + (r() - 0.5) * 11 * j, y - h * (1 - q) + 3 * q]); Rr.push([x + w * q * 0.5 + (r() - 0.5) * 7 * j, y - h * (1 - q)]); }
  P(col[0], [...L, ...M.slice().reverse()]); P(col[2], [...M, ...Rr.slice().reverse()]);
  for (let i = 0; i < h / 3; i++) { const q = 0.15 + r() * 0.8, yy = y - h * (1 - q), side = r() < 0.5, a = side ? -w * q * 0.5 : w * 0.05 * q; R(side ? (r() < 0.5 ? col[1] : sh(col[0], -0.25)) : sh(col[2], r() < 0.6 ? -0.3 : 0.18), x + a + r() * w * q * 0.42, yy, 2 + r() * 5, 1 + r() * 2); }
  if (snow) { const m = 2.6; P('#ffffff', [top, ...L.slice(1, 3), [L[2][0] + 5, L[2][1] - 4], [x - w * 0.05, y - h * (1 - m / n) + 4], M[2]]); P('#b8c4e8', [top, M[2], [x + w * 0.09, y - h * (1 - m / n) + 5], [Rr[2][0] - 5, Rr[2][1] - 4], Rr[2], Rr[1]]); }
};
// A house from the front and a little above. roof: 'tile' | 'flat' | 'thatch'
const house = (p, x, y, w, h, wall, roof = '#d8593a', o = {}) => {
  const { R, A, P } = p, rh = o.rh ?? Math.round(h * 0.6), t = y - h; A('#2a1838', 0.3, x + w * 0.5, y - 2, w * 0.62, 5);
  R(LINE, x - w / 2 - 1, t, w + 2, h + 1); R(wall, x - w / 2, t, w, h); R(sh(wall, 0.35), x - w / 2, t, 2, h); R(sh(wall, -0.3), x + w / 2 - 4, t, 4, h); R(sh(wall, -0.18), x - w / 2, y - 3, w, 3);
  if (roof) { P(LINE, [[x - w / 2 - 4, t + 2], [x - w / 2 + 2, t - rh - 1], [x + w / 2 - 2, t - rh - 1], [x + w / 2 + 4, t + 2]]); P(roof, [[x - w / 2 - 3, t + 1], [x - w / 2 + 3, t - rh], [x + w / 2 - 3, t - rh], [x + w / 2 + 3, t + 1]]); for (let i = x - w / 2; i < x + w / 2; i += 4) for (let j = 0; j < rh; j += 3) R(sh(roof, (i + j) % 8 < 4 ? -0.28 : 0.22), i + (j % 2), t - rh + j + 1, 2, 1); R(sh(roof, 0.5), x - w / 2 + 3, t - rh, w - 6, 1); A('#2a1838', 0.35, x - w / 2, t + 2, w, 2); }
  const n = o.win ?? Math.max(1, Math.floor(w / 13)); for (let i = 0; i < n; i++) { const X = x - w / 2 + (i + 0.5) * w / n - 2; if (o.door !== false && i === Math.floor(n / 2)) { R('#5a3424', X - 1, y - 9, 6, 9); R('#8a5a34', X, y - 8, 2, 8); } else { R('#3a2c4c', X, y - h * 0.62, 4, 5); R('#ffe08a', X + 1, y - h * 0.62 + 1, 1, 2); R(o.sill || '#2f8f7a', X - 1, y - h * 0.62 + 5, 6, 1); } }
};
const arches = (p, x, y, w, h, wall, n) => { house(p, x, y, w, h, wall, '#c8603c', { win: 0 }); for (let i = 0; i < n; i++) { const X = x - w / 2 + 4 + i * (w - 8) / n, q = (w - 8) / n - 3; p.R('#4a2c3c', X + 1, y - h * 0.6, q, h * 0.6); p.E('#4a2c3c', X + 1 + q / 2, y - h * 0.6, q / 2, 3); } };
const jetty = (p, x, y, w, h) => {
  const { R, A } = p; A('#0c2450', 0.4, x + 2, y + h, w, 7); for (let i = 3; i < w; i += 13) { R(LINE, x + i - 1, y + h - 1, 5, 8); R('#6e4526', x + i, y + h, 3, 6); A('#ffffff', 0.6, x + i - 2, y + h + 6, 7, 1); }
  R(LINE, x - 1, y - 1, w + 2, h + 3); R('#b8804a', x, y, w, h); for (let i = 0; i < w; i += 4) { R('#8a5a34', x + i, y, 1, h); if (hash(i, y) > 0.6) R('#d8a468', x + i + 1, y + 1, 2, h - 3); } R('#e0b074', x, y, w, 1); R('#6e4526', x, y + h, w, 1);
};
const field = (p, x, y, w, h, a, b, c) => { const { R, P } = p; for (let j = 0; j < h; j += 5) { const s = j * 0.35; R(sh(a, -0.35), x - s, y + j + 3, w, 2); for (let i = 0; i < w; i += 3) { const k = hash(x + i, y + j); R(k > 0.5 ? a : b, x - s + i, y + j - (k > 0.6 ? 1 : 0), 2, 4); if (c && k > 0.72) R(c, x - s + i, y + j + 1, 2, 2); } } };
const flagpole = (p, x, y, h) => { p.R(LINE, x - 1, y - h, 3, h); p.R('#e8d0a0', x, y - h, 1, h); };

const DECOR = {
  port(p) {
    // Peru and Mexico's side: the Andes with their mines, haciendas, a mission and a mule road down to the quay
    const { R, A, E, P } = p, r = rng(5), Y = v => v - p.y0, col = ['#c08a6e', '#e0b08c', '#74506a'];
    E('#8a5a6a', 20, Y(376), 120, 24, 0.3);
    peak(p, 116, Y(308), 118, 92, ['#a87a72', '#c89a84', '#64486a'], true, 3); peak(p, 28, Y(338), 150, 150, col, true, 1); peak(p, 92, Y(364), 126, 104, ['#cc9470', '#ecbc90', '#80586a'], true, 2); peak(p, -4, Y(384), 110, 92, ['#b8845e', '#dcac80', '#6e4c5c'], false, 4);
    // the mine in the mountain
    P(LINE, [[62, Y(364)], [65, Y(349)], [72, Y(344)], [79, Y(349)], [82, Y(364)]]); R('#2a1828', 65, Y(350), 14, 14); R('#b8804a', 63, Y(349), 3, 15); R('#b8804a', 78, Y(349), 3, 15); R('#d8a468', 62, Y(347), 20, 3); R('#ffd75e', 70, Y(354), 3, 4); A('#ffd75e', 0.3, 67, Y(351), 9, 10); E('#c8ccd8', 90, Y(363), 9, 4); E('#eef2fa', 88, Y(361), 5, 2);
    // the road the mules walk
    ROAD.slice(1).forEach(([x, y], i) => { const [a, b] = ROAD[i]; for (let k = 0; k <= 40; k++) { const q = k / 40; E('#b87e48', a + (x - a) * q, Y(b + (y - b) * q) + 1, 7, 4); } }); ROAD.slice(1).forEach(([x, y], i) => { const [a, b] = ROAD[i]; for (let k = 0; k <= 40; k++) { const q = k / 40; E('#f0cc8c', a + (x - a) * q, Y(b + (y - b) * q), 5.6, 3); } });
    // fields and vines of the hacienda
    field(p, 62, Y(548), 84, 40, '#f0c84a', '#d8a030', '#fff0a0'); field(p, 40, Y(612), 74, 36, '#4f9a48', '#3a7e40', '#8a4ac0');
    arches(p, 62, Y(532), 88, 24, '#fbeed0', 6); house(p, 16, Y(528), 30, 34, '#f4dcb0', '#c8603c'); house(p, 118, Y(536), 24, 18, '#f0c890', '#b8563a');
    // the mission
    house(p, 58, Y(424), 46, 34, '#fff4dc', '#d8693e', { rh: 14, win: 3 }); for (const x of [30, 86]) { R(LINE, x - 9, Y(364), 18, 61); R('#fff4dc', x - 8, Y(365), 16, 59); R('#d8c4a4', x + 4, Y(365), 4, 59); R('#3a2c4c', x - 3, Y(372), 6, 9); R('#ffcf4a', x - 1, Y(375), 3, 4); P(LINE, [[x - 10, Y(366)], [x, Y(350)], [x + 10, Y(366)]]); P('#e0744a', [[x - 8, Y(365)], [x, Y(352)], [x + 8, Y(365)]]); R('#ffe08a', x, Y(343), 1, 9); R('#ffe08a', x - 2, Y(345), 5, 1); }
    // the market by the quay
    house(p, 134, Y(420), 40, 24, '#ffd890', '#c8503a'); house(p, 172, Y(408), 28, 26, '#f6b088', '#a84a3a'); house(p, 112, Y(488), 34, 20, '#fff0cc', '#d8693e'); jetty(p, 182, Y(436), 62, 15);
    for (const [x, y, c] of [[128, 462, '#e8483a'], [156, 470, '#3a8ad8'], [150, 440, '#e8b02c']]) { R(LINE, x - 10, Y(y) - 15, 20, 7); for (let i = 0; i < 18; i++) R(i % 6 < 3 ? c : '#fff4dc', x - 9 + i, Y(y) - 14, 1, 5 + (i % 6 < 3 ? 1 : 0)); R('#6e4526', x - 9, Y(y) - 8, 1, 8); R('#6e4526', x + 8, Y(y) - 8, 1, 8); R('#a8743e', x - 8, Y(y) - 5, 16, 4); for (let i = 0; i < 6; i++) R(['#ff7a4a', '#ffd75e', '#8ad05a'][i % 3], x - 7 + i * 2.6, Y(y) - 7, 2, 2); }
    // terraces, huts and llamas up north
    for (let k = 0; k < 4; k++) { const w = 92 - k * 16, x = 26 + k * 7, y = Y(168 - k * 13); R('#8a5a40', x, y + 7, w, 5); R('#5e3c34', x, y + 11, w, 1); R(k % 2 ? '#6ab04a' : '#8cc44e', x, y, w, 7); for (let i = 2; i < w - 3; i += 5) R(k % 2 ? '#a8dc6a' : '#ffe07a', x + i, y + 1 + (i % 2), 2, 4); }
    house(p, 146, Y(238), 24, 15, '#f0c890', '#c89a4a'); house(p, 172, Y(252), 22, 14, '#e4b47c', '#b8863c');
    for (const [x, y, c] of [[128, 262, '#fff4e4'], [150, 274, '#c08a5a'], [112, 280, '#f4e0c4'], [176, 282, '#fff4e4']]) { const Q = Y(y); A('#4a2838', 0.35, x - 1, Q, 15, 2); R(LINE, x - 1, Q - 10, 13, 10); R(c, x, Q - 9, 11, 6); R(c, x + 1, Q - 3, 2, 3); R(c, x + 8, Q - 3, 2, 3); R(LINE, x + 9, Q - 18, 5, 12); R(c, x + 10, Q - 17, 3, 11); R(c, x + 12, Q - 16, 4, 3); R(LINE, x + 10, Q - 20, 1, 3); R(LINE, x + 12, Q - 20, 1, 3); R('#d8483a', x + 2, Q - 9, 6, 2); }
    for (let i = 0; i < 44; i++) { const x = r() * 170, y = 130 + r() * 660; if (shoreAt(x, y) > -26 || deepAt(x, y) > 1 || (y > 320 && y < 660 && x < 160) || (y > 155 && y < 290)) continue; cactus(p, x, Y(y), r); }
    for (let i = 0; i < 7; i++) cow(p, 30 + (i * 37) % 100, Y(664 + (i * 23) % 44), i % 2 ? '#8a5030' : '#f4e8d8');
    R('#a8743e', 14, Y(654), 130, 1); R('#a8743e', 14, Y(716), 120, 1); for (let x = 14; x < 144; x += 9) { R('#8a5a34', x, Y(650), 2, 7); R('#8a5a34', x, Y(712), 2, 7); }
  },
  brazil(p) {
    // green hills, the sugar-loaf mountain, a white town with red roofs, a sugar mill by a stream
    const { R, A, E, P } = p, r = rng(9), X = v => v - p.x0, Y = v => v - p.y0;
    const loaf = (x, y, w, h) => { E('#123a2c', x + 6, y, w * 0.62, 9, 0.5); for (let j = 0; j < h; j++) { const q = j / h, half = w * 0.5 * Math.pow(Math.sin(Math.min(1, q * 0.92 + 0.08) * Math.PI / 2), 0.7); for (let i = -half; i < half; i += 2) { const l = -i / half * 0.7 + (noise((x + i) / 5, (y + j) / 11) - 0.5) * 0.9; R(l > 0.42 ? '#e0b8a0' : l > 0 ? '#b88a86' : l > -0.5 ? '#8a6478' : '#5c4464', x + i, y - h + j, 2, 1); } } for (let i = 0; i < w * 0.7; i++) { const u = (r() - 0.5) * w * 0.9, z = 3 + r() * 4; E(u < 0 ? '#3f9a44' : '#2c7a3a', x + u, y - r() * h * 0.16, z, z * 0.7); } for (let i = 0; i < 12; i++) E('#4aa848', x + (r() - 0.5) * w * 0.4, y - h + 2 + r() * 5, 3, 2); };
    jungle(p, X(1392), Y(560), 70, 74, r); jungle(p, X(1290), Y(548), 52, 48, r); loaf(X(1342), Y(566), 62, 108); jungle(p, X(1250), Y(566), 40, 34, r); jungle(p, X(1378), Y(612), 60, 50, r);
    // sugar cane, the mill and its wheel
    field(p, X(1262), Y(742), 122, 62, '#9ad850', '#6ab840', '#d8f490'); field(p, X(1160), Y(800), 74, 40, '#9ad850', '#6ab840', '#d8f490');
    for (let k = 0; k < 60; k++) { const q = k / 60; E(k % 3 ? '#4cc4d4' : '#a8f0f0', X(1396 - q * 110), Y(700 + Math.sin(q * 6) * 6 + q * 10), 6, 3); }
    house(p, X(1312), Y(722), 58, 28, '#fff4dc', '#c84a34'); R(LINE, X(1346), Y(674), 11, 46); R('#e8d0b0', X(1347), Y(675), 9, 45); R('#b89a84', X(1352), Y(675), 4, 45);
    // the town
    const town = [[1246, 616, 34, 26, '#fff8e8'], [1284, 606, 30, 30, '#ffe6a8'], [1320, 614, 34, 24, '#ffffff'], [1226, 646, 28, 20, '#ffd0b0'], [1262, 652, 36, 24, '#fff8e8'], [1302, 650, 30, 22, '#bfe8e0'], [1340, 652, 30, 26, '#ffe6a8'], [1236, 686, 32, 22, '#ffffff'], [1276, 690, 30, 22, '#ffd0b0']];
    town.forEach(([x, y, w, h, c]) => house(p, X(x), Y(y), w, h, c, '#e0563a', { sill: '#2f6fd0' }));
    { const x = X(1300), y = Y(606); R(LINE, x - 8, y - 58, 17, 46); R('#ffffff', x - 7, y - 57, 15, 44); R('#c8d0e0', x + 4, y - 57, 4, 44); R('#3a2c4c', x - 2, y - 50, 5, 8); P('#2f6fd0', [[x - 9, y - 57], [x, y - 70], [x + 10, y - 57]]); R('#ffe08a', x, y - 78, 1, 9); R('#ffe08a', x - 2, y - 75, 5, 1); }
    jetty(p, X(1112), Y(640), 86, 14); jetty(p, X(1150), Y(676), 52, 11);
    for (let i = 0; i < 26; i++) { const x = 1150 + r() * 240, y = 770 + r() * 86; if (shoreAt(x, y) > -20) continue; const z = 6 + r() * 5; E('#1d5a34', X(x) + 2, Y(y) + 3, z, z * 0.6, 0.6); E('#2c7a3a', X(x), Y(y) - 3, z, z * 0.8); E('#4fae48', X(x) - 2, Y(y) - 5, z * 0.7, z * 0.5); E('#8ad860', X(x) - 3, Y(y) - 7, z * 0.3, z * 0.22); }
  },
  fort(p) {
    // the fort at Havana that guards the convoy
    const { R, A, P } = { ...p, R: (c, x, y, w, h) => p.R(c, x, y + 10, w, h), A: (c, a, x, y, w, h) => p.A(c, a, x, y + 10, w, h) }, X = v => v - p.x0, wall = '#e8d0a4', dk = '#a88868';
    const tower = (x, y, w, h) => { R(LINE, x - 1, y - h - 1, w + 2, h + 2); R(wall, x, y - h, w, h); R(sh(wall, 0.4), x, y - h, 3, h); R(dk, x + w - w * 0.3, y - h, w * 0.3, h); for (let i = 0; i < w; i += 5) { R(LINE, x + i - 1, y - h - 4, 5, 4); R(wall, x + i, y - h - 3, 3, 4); } for (let j = 5; j < h; j += 6) for (let i = (j % 12 ? 2 : 5); i < w - 3; i += 8) R(sh(wall, -0.22), x + i, y - h + j, 5, 1); };
    A('#2a1838', 0.35, X(1218), 108, 170, 8); tower(X(1330), 78, 46, 34); tower(X(1240), 100, 130, 26); tower(X(1212), 106, 34, 44); tower(X(1352), 106, 34, 40); tower(X(1282), 74, 26, 46);
    for (let i = 0; i < 5; i++) { const x = X(1254 + i * 20); R(LINE, x, 86, 8, 7); R('#4a4a58', x + 1, 88, 6, 4); R('#7a7a8a', x + 1, 88, 6, 1); } R('#4a2c2c', X(1290), 84, 14, 16); R('#8a5a34', X(1292), 86, 4, 14); flagpole(p, X(1295), 38, 26);
  },
};
const ISLE = {
  a(p) { bushes(p, 'a', 14); hut(p, 560, 226); }, c(p) { bushes(p, 'c', 12); wreck(p, 452, 706); }, d(p) { bushes(p, 'd', 4); }, e(p) { bushes(p, 'e', 10); hut(p, 884, 712); },
  b(p) { const r = rng(31); jungle(p, 762 - p.x0, 486 - p.y0, 46, 44, r); jungle(p, 706 - p.x0, 494 - p.y0, 34, 26, r); for (let i = 0; i < 26; i++) { p.R(i % 3 ? '#d8f8ff' : '#7fd8ec', 752 - p.x0 + (i % 2), 458 - p.y0 + i, 4, 1); } p.E('#3fc0d0', 755 - p.x0, 487 - p.y0, 11, 4); p.E('#d8f8ff', 754 - p.x0, 485 - p.y0, 5, 2); bushes(p, 'b', 16); },
};
Object.assign(DECOR, ISLE);
function bushes(p, id, n) { const { E, A } = p, [x, y, w, h] = LANDS[id].box, r = rng(id.charCodeAt(0)); for (let i = 0; i < 400 && n > 0; i++) { const u = x + r() * w, v = y + r() * h; if (shoreAt(u, v + 6) > -18 || (id === 'b' && v < 498 && v > 440)) continue; n--; const X = u - x, Y = v - y, z = 3.5 + r() * 3.5; E('#1f5f34', X + 1.5, Y + 1.5, z, z * 0.6, 0.7); E('#2f8a3e', X, Y, z, z * 0.7); E('#5cbc4c', X - 1, Y - 1.4, z * 0.65, z * 0.4); const c = ['#ff6a8a', '#ffe05a', '#ffffff', '#ff9a4a'][Math.floor(r() * 4)]; for (let k = 0; k < 4; k++) if (r() < 0.6) A(c, 1, X + (r() - 0.5) * z * 1.6, Y - z * 0.3 + (r() - 0.5) * z * 0.8, 2, 1); } }
function hut(p, x, y) { x -= p.x0; y -= p.y0; const { R, P, A } = p; A('#143c24', 0.4, x - 8, y - 1, 26, 4); R(LINE, x - 9, y - 10, 18, 11); R('#c89a5a', x - 8, y - 9, 16, 9); for (let i = 0; i < 16; i += 3) R('#9a6e3c', x - 8 + i, y - 9, 1, 9); R('#3a2430', x - 2, y - 7, 5, 7); P(LINE, [[x - 14, y - 7], [x, y - 23], [x + 14, y - 7]]); P('#e0b85a', [[x - 12, y - 8], [x, y - 21], [x + 12, y - 8]]); P('#b08838', [[x + 2, y - 8], [x, y - 21], [x + 12, y - 8]]); for (let i = 0; i < 5; i++) R('#f4d880', x - 8 + i * 3, y - 10 - i * 2, 2, 1); }
function wreck(p, x, y) { x -= p.x0; y -= p.y0; const { R, P, A } = p; A('#4a3828', 0.4, x - 16, y, 34, 4); P(LINE, [[x - 18, y - 9], [x + 18, y - 4], [x + 13, y + 3], [x - 12, y + 3]]); P('#8a5a3a', [[x - 16, y - 7], [x + 16, y - 3], [x + 12, y + 2], [x - 11, y + 2]]); for (let i = 0; i < 5; i++) { R(LINE, x - 12 + i * 6, y - 15 + i, 3, 10); R('#b8804e', x - 11 + i * 6, y - 14 + i, 1, 9); } R('#3a2430', x - 4, y - 4, 6, 4); }
export const ROAD = [[74, 366], [108, 384], [120, 420], [100, 456], [140, 486], [200, 452]];
function cactus({ R, A }, x, y, r) { if (r() < 0.45) { A('#4a2838', 0.35, x - 1, y, 9, 2); R('#2a5a3a', x, y - 11, 4, 12); R('#5aa050', x, y - 11, 2, 12); R('#2a5a3a', x - 4, y - 8, 2, 5); R('#5aa050', x - 4, y - 4, 4, 2); R('#2a5a3a', x + 6, y - 9, 2, 5); R('#2a5a3a', x + 4, y - 5, 3, 2); } else { R('#8a9a48', x, y - 3, 7, 3); R('#b8c868', x + 1, y - 5, 4, 2); A('#4a2838', 0.3, x, y, 8, 1); } }
function cow({ R, A }, x, y, c) { A('#4a2838', 0.35, x, y, 14, 2); R(LINE, x - 1, y - 9, 13, 9); R(c, x, y - 8, 11, 6); R(sh(c, -0.4), x + 5, y - 7, 3, 3); R(c, x + 1, y - 2, 2, 2); R(c, x + 8, y - 2, 2, 2); R(LINE, x + 11, y - 11, 6, 7); R(c, x + 12, y - 10, 4, 5); R('#f4e8c8', x + 11, y - 12, 1, 2); R('#f4e8c8', x + 16, y - 12, 1, 2); }

function paintProps(S) {
  for (let v = 0; v < 2; v++) for (let f = 0; f < 3; f++) canvasTex(S, `fl_palm${v}_${f}`, 54, 56, ({ R, E, P }) => {
    const s = (f - 1) * 1.4, tx = 25 + (v ? -5 : 4) + s, ty = 17 + v * 3; E('#143c34', 32, 53, 13, 3, 0.4);
    for (let y = 0; y < 53 - ty; y++) { const q = y / (53 - ty), x = tx + (27 - tx) * q * q; R(LINE, x - 2, ty + y, 5, 1); R(y % 4 === 0 ? '#8a5a3a' : '#c08a58', x - 1, ty + y, 3, 1); R('#6e4430', x + 1, ty + y, 1, 1); }
    // leaves: a spine that droops, with a dark side and a bright side
    for (const [a, l] of [[-2.75, 19], [-0.35, 20], [-1.95, 15], [-1.1, 16], [2.75, 18], [0.5, 19], [1.7, 11]]) for (let k = 0; k < l; k++) { const q = k / l, x = tx + Math.cos(a) * k + s * q, y = ty + Math.sin(a) * k * 0.62 + q * q * 11, w = Math.sin(Math.min(1, q * 1.15 + 0.12) * Math.PI) * 4.6; R('#17502f', x, y - 1, 1.6, w + 1.5); R(k % 3 ? '#3f9c40' : '#2c7c38', x, y - 1, 1.6, w * 0.75); R(a < -1.5 || a > 2 ? '#9ade58' : '#6cc04a', x, y - 1.4, 1.6, 1); }
    E(LINE, tx - 1, ty + 3, 3, 3); E('#8a5230', tx - 1, ty + 3, 2, 2); E(LINE, tx + 4, ty + 2, 3, 3); E('#a86a3c', tx + 4, ty + 2, 2, 2);
  });
  for (let v = 0; v < 3; v++) canvasTex(S, 'fl_rock' + v, 34, 26, ({ E, P, A }) => { const s = [1, 0.7, 0.85][v]; A('#ffffff', 0.7, 17 - 15 * s, 19, 30 * s, 3); E('#ffffff', 17, 20, 15 * s, 5, 0.5); P(LINE, [[17 - 13 * s, 21], [17 - 9 * s, 21 - 12 * s], [17 - 2 * s, 21 - 19 * s], [17 + 6 * s, 21 - 14 * s], [17 + 13 * s, 21]]); P('#8a7a86', [[17 - 11 * s, 20], [17 - 8 * s, 21 - 11 * s], [17 - 2 * s, 21 - 17 * s], [17 + s, 20]]); P('#c8b4ac', [[17 - 9 * s, 21 - 8 * s], [17 - 7 * s, 21 - 11 * s], [17 - 2 * s, 21 - 17 * s], [17 - 3 * s, 21 - 9 * s]]); P('#54465c', [[17 - 2 * s, 21 - 17 * s], [17 + 5 * s, 21 - 13 * s], [17 + 11 * s, 20], [17 + s, 20]]); A('#4a8a5a', 0.7, 17 - 10 * s, 19, 22 * s, 2); });
  // floating cargo: four looks, none of which gives the answer away
  const wood = ({ R }, x, y, w, h, c) => { R(LINE, x - 1, y - 1, w + 2, h + 2); R(c, x, y, w, h); };
  canvasTex(S, 'fl_cargo0', 22, 20, q => { const { R } = q; wood(q, 3, 4, 16, 14, '#b87a40'); R('#e4b070', 3, 4, 16, 5); R('#f4cc90', 3, 4, 16, 1); R('#7a4a2a', 3, 9, 16, 1); R('#8a5630', 5, 9, 2, 9); R('#8a5630', 15, 9, 2, 9); R('#ffe9b8', 9, 11, 4, 4); });
  canvasTex(S, 'fl_cargo1', 22, 20, ({ R, E }) => { E(LINE, 11, 11, 9, 8.5); E('#a86a3a', 11, 11, 8, 7.5); E('#d89a5a', 9, 8, 5, 4); R('#5a5a68', 3, 8, 16, 2); R('#a0a0b0', 5, 8, 6, 1); R('#5a5a68', 3, 14, 16, 2); E('#e8b878', 11, 5, 6, 2); });
  canvasTex(S, 'fl_cargo2', 22, 20, q => { const { R } = q; wood(q, 3, 8, 16, 10, '#8a4a2a'); wood(q, 3, 3, 16, 6, '#b8683a'); R('#e09a58', 4, 3, 14, 2); R('#ffcf4a', 3, 8, 16, 1); R('#ffcf4a', 9, 7, 4, 5); R('#8a5a1a', 10, 9, 2, 2); R('#ffcf4a', 5, 3, 1, 15); R('#ffcf4a', 16, 3, 1, 15); });
  canvasTex(S, 'fl_cargo3', 22, 20, ({ R, E }) => { E(LINE, 11, 11, 10, 8); E('#e8d8b4', 11, 11, 9, 7); E('#fff4dc', 9, 8, 6, 3.4); R('#a87848', 6, 4, 1, 14); R('#a87848', 15, 4, 1, 14); R('#c8b088', 3, 13, 16, 2); });
  canvasTex(S, 'fl_glow', 46, 30, ({ E }) => { for (let i = 0; i < 6; i++) E('#fff2b0', 23, 15, 22 - i * 3.4, 14 - i * 2.2, 0.09); });
  canvasTex(S, 'fl_ball', 7, 7, ({ E }) => { E('#1a1626', 3.5, 3.5, 3.5, 3.5); E('#5a566a', 2.6, 2.6, 1.4, 1.4); });
  canvasTex(S, 'fl_flash', 18, 18, ({ E }) => { E('#ff9a3a', 9, 9, 8, 8, 0.6); E('#ffe08a', 9, 9, 5.5, 5.5); E('#ffffff', 9, 9, 3, 3); });
  canvasTex(S, 'fl_smoke', 22, 20, ({ E }) => { E('#8a90a8', 12, 12, 9, 7, 0.7); for (const [x, y, s] of [[7, 10, 6], [14, 8, 6.5], [11, 13, 6]]) E('#ffffff', x, y, s, s * 0.85, 0.85); E('#ffffff', 9, 6, 4, 3); });
  canvasTex(S, 'fl_aim', 40, 30, ({ E, c, R }) => { E('#ff5040', 20, 15, 19, 14); c.globalCompositeOperation = 'destination-out'; E('#000', 20, 15, 16.5, 11.5); R('#000', 17, 0, 6, 30); R('#000', 0, 12, 40, 6); });
  // harbor water: a ring of buoys' rope to sail into. White, so the game tints it.
  canvasTex(S, 'fl_dock', 136, 98, ({ c, E }) => { E('#ffffff', 68, 49, 66, 47, 0.16); for (let i = 0; i < 200; i++) { const a = i / 200 * TAU; if (i % 20 < 13) { c.fillStyle = '#ffffff'; c.fillRect(Math.round(68 + Math.cos(a) * 64), Math.round(49 + Math.sin(a) * 45), 3, 2); } } });
  canvasTex(S, 'fl_buoy', 11, 17, ({ E, R }) => { E('#ffffff', 5.5, 14, 5.5, 2.4, 0.7); E(LINE, 5.5, 11, 5, 4.5); E('#f04a3a', 5.5, 10.5, 4, 3.6); R('#ffffff', 2, 10, 7, 2); R(LINE, 4, 1, 3, 6); R('#ffe08a', 5, 1, 1, 6); });
  // what the harbors get richer with
  canvasTex(S, 'fl_silver', 26, 18, ({ R, E }) => { E('#2a1838', 13, 15, 12, 3, 0.4); for (const [x, y] of [[2, 11], [9, 11], [16, 11], [5, 7], [12, 7], [9, 3]]) { R(LINE, x - 1, y - 1, 9, 6); R('#aab6cc', x, y, 7, 4); R('#ffffff', x, y, 7, 1); R('#dfe8f6', x + 1, y + 1, 3, 1); } });
  canvasTex(S, 'fl_chest', 22, 18, ({ R }) => { R(LINE, 1, 6, 20, 12); R('#8a4a2a', 2, 9, 18, 8); R('#ffcf4a', 2, 6, 18, 4); for (let i = 0; i < 7; i++) R(i % 2 ? '#fff2b0' : '#ffb020', 3 + i * 2.4, 4 + i % 3, 2, 3); R('#ffcf4a', 9, 10, 4, 4); });
  canvasTex(S, 'fl_sugar', 24, 24, ({ P, R }) => { for (const [x, y, s] of [[7, 21, 6], [17, 21, 6], [12, 22, 8]]) { P(LINE, [[x - s, y], [x - 1.5, y - s * 2.3], [x + 1.5, y - s * 2.3], [x + s, y]]); P('#ffffff', [[x - s + 1, y - 1], [x - 1, y - s * 2.2], [x + 1, y - s * 2.2], [x + s - 1, y - 1]]); P('#c4d4ec', [[x + 1, y - 1], [x, y - s * 2.1], [x + 1, y - s * 2.2], [x + s - 1, y - 1]]); R('#5a8ae0', x - s + 2, y - 4, s * 2 - 4, 2); } });
  canvasTex(S, 'fl_barrels', 26, 20, ({ E, R }) => { for (const [x, y] of [[7, 13], [18, 13], [12, 7]]) { E(LINE, x, y, 6.6, 6.4); E('#b8743e', x, y, 5.6, 5.4); E('#e4a864', x - 1, y - 2, 3.4, 2); R('#5a5a68', x - 5, y + 1, 11, 1); } });
  canvasTex(S, 'fl_sacks', 26, 18, ({ E, R }) => { for (const [x, y] of [[7, 13], [18, 13], [12, 7]]) { E(LINE, x, y, 7, 5.4); E('#e8cc90', x, y, 6, 4.4); E('#fff0c8', x - 1.5, y - 1.6, 3, 1.5); R('#a8743e', x - 2, y - 5, 4, 2); R('#ffcf4a', x - 1, y, 3, 2); } });
  canvasTex(S, 'fl_baskets', 26, 18, ({ E, R }) => { for (const [x, y, c] of [[7, 12, '#8a4ac0'], [18, 12, '#ff8a3a'], [12, 8, '#8ad05a']]) { R(LINE, x - 6, y - 1, 13, 7); R('#c08a4a', x - 5, y, 11, 5); R('#e4b474', x - 5, y, 11, 1); for (let i = 0; i < 5; i++) E(i % 2 ? c : sh(c, 0.35), x - 4 + i * 2.2, y - 1.5 - i % 2, 1.7, 1.7); } });
  canvasTex(S, 'fl_raft', 128, 34, p => jetty(p, 2, 4, 122, 20));
  // banners: the ragged red cross of Spain, the green of the captaincies, the ochre of the market
  [['spain', '#fff4dc', '#c8281e'], ['brazil', '#ffffff', '#e89a18'], ['port', '#ffb84a', '#a83a24']].forEach(([id, a, b], n) => { for (let f = 0; f < 3; f++) canvasTex(S, `fl_flag_${id}_${f}`, 30, 40, ({ R }) => { R(LINE, 26, 0, 3, 40); R('#e8d0a0', 27, 1, 1, 39); for (let i = 0; i < 24; i++) { const y = 3 + Math.round(Math.sin(i * 0.42 + f * 2.09) * 2 * (1 - i / 34)), x = 2 + i, u = (i - 12) / 11, k = Math.sin(i * 0.42 + f * 2.09 + 0.8) > 0.2 ? 0 : -0.25; for (let j = 0; j < 15; j++) { const v = (j - 7) / 7, on = n === 0 ? Math.abs(Math.abs(u) - Math.abs(v)) < 0.2 : n === 1 ? (Math.hypot((i - 12) / 6, (j - 7) / 5.4) < 1 && Math.abs((i - 12) * 0.6 + (j - 7)) > 1.1) : j % 8 > 4; R(j === 0 || j === 14 || i === 0 ? LINE : k ? sh(on ? b : a, k) : on ? b : a, x, y + j); } } }); });
  // the mule, two steps and a kick
  for (let f = 0; f < 3; f++) canvasTex(S, 'fl_mule' + f, 34, 28, ({ R, A, E }) => {
    const c = '#8a6248', d = '#5e4038', k = f === 2 ? -2 : 0; A('#3a2030', 0.35, 5, 25, 22, 3); const leg = (x, l, s = 0) => { R(LINE, x - 1 + s, 17, 5, l + 1); R(d, x + s, 17, 3, l); };
    if (f === 2) { leg(20, 8); leg(23, 8); R(LINE, 0, 11, 11, 5); R(d, 1, 12, 9, 3); R('#2a1828', 0, 11, 2, 5); } else { leg(8, 8, f ? -2 : 1); leg(12, 8, f ? 1 : -1); leg(20, 8, f ? -1 : 1); leg(24, 8, f ? 2 : -1); }
    R(LINE, 6, 9 + k, 22, 11); R(c, 7, 10 + k, 20, 9); R(sh(c, 0.35), 7, 10 + k, 20, 2); R(LINE, 25, 2 + k, 8, 11); R(c, 26, 3 + k, 5, 9); R(sh(c, 0.35), 26, 3 + k, 2, 6); R('#e8d0b8', 30, 7 + k, 3, 4); R(LINE, 25, 0 + k, 2, 4); R(LINE, 28, 0 + k, 2, 4); R('#1a1020', 29, 5 + k, 1, 2); R('#3a2430', 24, 3 + k, 2, 8);
    R(LINE, 9, 4 + k, 14, 13); R('#d84a34', 10, 5 + k, 12, 5); R('#ffcf4a', 10, 8 + k, 12, 1); R('#e8cc90', 10, 10 + k, 12, 6); R('#b89858', 15, 10 + k, 1, 6); });
  // sea life and birds
  canvasTex(S, 'fl_dolphin', 30, 14, ({ P, E }) => { P(LINE, [[0, 9], [6, 4], [13, 1], [21, 2], [29, 7], [22, 9], [14, 10], [7, 9], [3, 13]]); P('#5a8ac0', [[2, 9], [7, 5], [13, 2.4], [21, 3.4], [27, 7], [21, 7.6], [13, 8], [6, 8]]); P('#e8f4ff', [[9, 8.6], [20, 7], [26, 7.4], [20, 8.6]]); P('#3a6498', [[12, 3], [10, 0], [16, 2.6]]); E('#120a18', 23, 5.4, 0.9, 0.9); });
  canvasTex(S, 'fl_whale0', 74, 34, ({ E, P }) => { E('#ffffff', 37, 28, 35, 5, 0.45); P(LINE, [[3, 28], [8, 14], [22, 6], [40, 5], [58, 12], [70, 28]]); P('#3a5a8a', [[5, 27], [10, 15], [23, 8], [40, 7], [56, 13], [67, 27]]); P('#6a94c4', [[9, 18], [14, 13], [24, 9], [40, 8], [52, 12], [30, 14]]); P('#dcecf8', [[5, 27], [8, 21], [26, 25], [27, 27]]); E('#0c1424', 20, 19, 1.3, 1.5); });
  canvasTex(S, 'fl_whale1', 44, 36, ({ E, P }) => { E('#ffffff', 22, 31, 14, 3, 0.6); P(LINE, [[17, 32], [19, 16], [4, 13], [0, 3], [12, 4], [22, 11], [32, 4], [44, 3], [40, 13], [25, 16], [27, 32]]); P('#3a5a8a', [[19, 31], [21, 15], [6, 11], [2, 5], [12, 6], [22, 13], [32, 6], [42, 5], [38, 11], [24, 15], [25, 31]]); P('#6a94c4', [[19, 31], [21, 15], [6, 11], [2, 5], [20, 14], [21, 31]]); });
  canvasTex(S, 'fl_school', 60, 34, ({ E, P }) => { const r = rng(4); for (let i = 0; i < 16; i++) { const x = 5 + r() * 48, y = 4 + r() * 26; E('#0c2a58', x, y, 3.4, 1.3, 0.55); P('#0c2a58', [[x + 3, y], [x + 6, y - 2], [x + 6, y + 2]], 0.55); } });
  canvasTex(S, 'fl_turtle', 22, 18, ({ E }) => { E('#2a6a4a', 3, 4, 3, 1.6, 0.8); E('#2a6a4a', 3, 14, 3, 1.6, 0.8); E('#2a6a4a', 17, 4, 2.4, 1.3, 0.8); E('#2a6a4a', 17, 14, 2.4, 1.3, 0.8); E('#3a8a5a', 2, 9, 2.6, 2, 0.9); E('#1c4a3a', 11, 9, 7.6, 6.4, 0.95); E('#6a9a4a', 10.4, 8.4, 6, 4.8); E('#a8c86a', 9, 7, 3, 2); });
  for (let f = 0; f < 3; f++) canvasTex(S, 'fl_gull' + f, 26, 16, ({ P }) => { const y = [2, 8, 13][f]; P('#28304a', [[13, 6], [1, y + 1], [0, y - 1], [9, 4], [17, 4], [26, y - 1], [25, y + 1]]); P('#ffffff', [[13, 7], [5, y * 0.6 + 2.4], [2, y], [10, 4.6], [13, 4], [16, 4.6], [24, y], [21, y * 0.6 + 2.4]]); P('#ffffff', [[11, 5], [15, 5], [14, 12], [12, 12]]); P('#ffb030', [[12, 2], [14, 2], [13, 5]]); });
  for (let f = 0; f < 2; f++) canvasTex(S, 'fl_toucan' + f, 24, 18, ({ E, P }) => { E('#120a18', 11, 9, 6, 4.4); P('#120a18', f ? [[9, 8], [3, 0], [15, 7]] : [[9, 9], [4, 18], [15, 10]]); E('#ffffff', 14, 8, 2.6, 2.2); P('#ff9a2a', [[16, 5], [24, 7], [23, 10], [16, 10]]); P('#120a18', [[5, 8], [0, 10], [5, 11]]); });
  canvasTex(S, 'fl_cloud', 260, 150, ({ E }) => { const r = rng(8); for (let i = 0; i < 26; i++) { const a = r() * TAU, q = Math.sqrt(r()); E('#ffffff', 130 + Math.cos(a) * q * 78, 75 + Math.sin(a) * q * 38, 24 + r() * 26, 14 + r() * 14); } });
  // the waterspout: eight pictures of a twisting funnel, and the whirl on the water
  for (let f = 0; f < 8; f++) raw(S, 'fl_spout' + f, 130, 190, (d, w, h) => {
    const pal = ['#33507e', '#4c74a4', '#6f9cc6', '#a2cbe4', '#d8f2fa', '#ffffff'].map((c, i) => u32(c, [200, 205, 215, 225, 235, 245][i]));
    for (let y = 0; y < h; y++) { const q = 1 - y / h, half = 9 + 50 * q * q * q + 7 * q + (q < 0.09 ? (0.09 - q) * 150 : 0), cx = 65 + Math.sin(q * 5.2 + f / 8 * TAU) * (3 + 5 * Math.sin(q * Math.PI)); for (let x = Math.max(0, Math.round(cx - half)); x < Math.min(w, cx + half); x++) { const u = (x - cx) / half, a = Math.asin(clamp(u, -1, 1)), s = Math.sin(a * 2 + y * 0.17 + f / 8 * TAU * 2 + noise(x / 5, y / 7 + f) * 1.4), l = 2.5 - u * 1.7 + s * 1.5 + (BAYER[(y & 3) * 4 + (x & 3)] - 0.5); if (Math.abs(u) > 0.86 && hash(x + f, y) > 0.5) continue; if (y < 14 && hash(x, y + f) > y / 14) continue; d[y * w + x] = pal[clamp(Math.round(l), 0, 5)]; } }
  });
  for (let f = 0; f < 4; f++) canvasTex(S, 'fl_whirl' + f, 220, 156, ({ c, E }) => { for (let i = 0; i < 5; i++) E('#0a1c48', 110, 78, 100 - i * 18, 70 - i * 13, 0.15); for (let arm = 0; arm < 4; arm++) for (let k = 0; k < 130; k++) { const q = k / 130, a = arm * TAU / 4 + q * 5 - f / 4 * TAU / 4, r = 104 * (1 - q * 0.86); if (hash(k >> 2, arm * 7) < 0.22) continue; c.globalAlpha = 0.25 + q * 0.7; c.fillStyle = q > 0.4 ? '#ffffff' : '#bfeef8'; c.fillRect(Math.round(110 + Math.cos(a) * r), Math.round(78 + Math.sin(a) * r * TILT), 2 + q * 3, 1 + q * 1.6); } c.globalAlpha = 1; });
  canvasTex(S, 'fl_gust', 60, 7, ({ A }) => { for (let i = 0; i < 60; i++) { const q = i / 60, a = Math.sin(q * Math.PI); A('#ffffff', a * 0.6, i, 3 + Math.sin(q * 5) * 2); if (q > 0.3 && q < 0.7) A('#ffffff', a * 0.3, i, 5 + Math.sin(q * 5) * 1.5); } });
  // signs for the edge of the screen: a Spanish sail, a sugar loaf hill with a palm, a mule
  const badge = (id, f) => canvasTex(S, 'fl_icon_' + id, 17, 15, f);
  badge('spain', ({ R, P }) => { P(LINE, [[1, 10], [16, 10], [13, 15], [4, 15]]); P('#a8663a', [[2, 11], [15, 11], [12, 14], [5, 14]]); R(LINE, 3, 0, 11, 10); R('#fff4dc', 4, 1, 9, 8); for (let i = 0; i < 7; i++) { R('#d8281e', 5 + i, 1.5 + i, 2, 1); R('#d8281e', 11 - i, 1.5 + i, 2, 1); } });
  badge('brazil', ({ R, E }) => { E(LINE, 10, 11, 7, 10); E('#58b848', 10, 11, 6, 9); E('#a0e468', 8, 7, 3, 4); R('#1b9ac0', 0, 12, 17, 3); R('#ffffff', 1, 12, 5, 1); R('#8a5a34', 3, 5, 2, 7); R('#2c8a3a', 0, 3, 8, 2); R('#2c8a3a', 1, 1, 2, 3); R('#2c8a3a', 6, 1, 2, 5); });
  badge('port', ({ R }) => { R(LINE, 1, 5, 11, 7); R('#a87850', 2, 6, 9, 5); R(LINE, 10, 0, 6, 8); R('#a87850', 11, 2, 4, 5); R('#a87850', 11, 0, 1, 2); R('#a87850', 13, 0, 1, 2); R(LINE, 2, 11, 3, 4); R(LINE, 8, 11, 3, 4); R('#e8482e', 4, 4, 5, 4); R('#ffcf4a', 4, 6, 5, 1); });
  canvasTex(S, 'fl_tip', 9, 9, ({ P }) => { P(LINE, [[0, 0], [9, 4.5], [0, 9]]); P('#ffffff', [[1.4, 2], [7, 4.5], [1.4, 7]]); });
  const m = { skin: 'tan', legs: '#5a4630' };
  makePerson(S, 'fl_p0', { ...m, tunic: '#a8261e', armor: true, hat: 'helmet', item: 'staff', moustache: '#2a1c18' }); makePerson(S, 'fl_p1', { ...m, skin: 'brown', tunic: '#ffffff', sash: '#2f8f4a', hat: 'band', hatCol: '#2f8f4a' }); makePerson(S, 'fl_p2', { ...m, robe: '#2f6fd0', sash: '#ffcf4a', hair: '#241818', tresses: '#241818' });
  makePerson(S, 'fl_p3', { ...m, skin: 'brown', tunic: '#e8803a', hat: 'kasa', sash: '#8a2a3a' }); makePerson(S, 'fl_p4', { ...m, robe: '#c83a5a', sash: '#ffe08a', hair: '#1e1418', tresses: '#1e1418' });
}

// ---------- the ships ----------
const MATS = { dark: '#4a2c30', hull: '#a0602f', hull2: '#8a4e2a', wale: '#e8b050', deck: '#dcae70', deck2: '#b8864e', rail: '#f0c478', black: '#201626', glass: '#ffe27a', mast: '#8a5a34', yard: '#6a4228', rope: '#4a3444', sail: '#fff6e0', team: '#ff0000', flag: '#ff0000', gold: '#ffcf4a', hold: '#5a3626' };
const NAMES = Object.keys(MATS), M = Object.fromEntries(NAMES.map((n, i) => [n, i + 1])), LEV = 7;
// One point is seven numbers: place, direction it faces, material. They are written into one long
// list that is used again and again, because a sheet of ships needs about a million of them.
const PTS = new Float32Array(7 * 60000); let np = 0;
const point = (x, y, z, nx, ny, nz, m) => { const i = np; np += 7; PTS[i] = x; PTS[i + 1] = y; PTS[i + 2] = z; PTS[i + 3] = nx; PTS[i + 4] = ny; PTS[i + 5] = nz; PTS[i + 6] = m; };
function hullPoints(K) {
  np = 0; const step = 0.66 / K, add = (x, y, z, nx, ny, nz, m) => point(x * K, y * K, z * K, nx, ny, nz, m), HL = 25, B = 8.2;
  const wide = u => u > 0.05 ? B * Math.pow(Math.max(0, 1 - Math.pow((u - 0.05) / 0.95, 2.3)), 0.62) : B * (1 - 0.2 * Math.pow((0.05 - u) / 1.05, 2)), deck = u => (u < -0.66 ? 15.5 : u < -0.3 ? 11.5 : u > 0.56 ? 11 : 7.4) + u * u * 1.6;
  for (let x = -HL; x <= HL; x += step) {
    const u = x / HL, w = wide(u), dz = deck(u), top = dz + 1.7, sl = -(wide(u + 0.02) - wide(u - 0.02)) / (0.04 * HL), nl = Math.hypot(1, sl);
    for (let z = 0; z <= top; z += step) {
      const k = 0.78 + 0.22 * Math.min(1, z / 6), port = z > 3.4 && z < 5.6 && ((x + 60) % 5.4) < 2.2 && u < 0.62 && u > -0.8, m = z > top - 0.9 ? M.rail : z < 1.4 ? M.dark : port ? M.black : z > 6 && z < 7.3 ? M.wale : z > dz - 0.6 - 2.6 && u < -0.3 && z > 8 ? M.team : ((z * 1.2) | 0) % 2 ? M.hull : M.hull2;
      for (const s of [-1, 1]) add(x, s * w * k, z, sl / nl, s / nl, z < 6 ? -0.15 : 0.1, m);
    }
    for (let y = -w; y <= w; y += step) add(x, y, dz, 0, 0, 1, Math.abs(x + 4) < 3.4 && Math.abs(y) < 3 ? M.hold : ((y + 40) / 1.7 | 0) % 2 ? M.deck : M.deck2);
  }
  // the stern with its lit windows, and the steps between the decks
  for (const [u, z0, s] of [[-1, 0, -1], [-0.66, 11.5, 1], [-0.3, 7.4, 1], [0.56, 7.4, -1]]) { const x = u * HL, w = wide(u), top = u === -1 ? 18.6 : u === 0.56 ? 11.4 : u === -0.3 ? 11.8 : 16; for (let y = -w; y <= w; y += step) for (let z = z0; z <= top; z += step) add(x + s * 0.2, y, z, s, 0, 0.1, u === -1 ? (z > 8.5 && z < 12.5 && ((y + 30) % 3.4) < 2.1 ? M.glass : z > 14 ? M.team : z > 13 || (z > 7 && z < 8) ? M.gold : M.hull) : u === -0.66 && Math.abs(y) < 1.6 && z < 14.5 ? M.black : M.hull); }
  const stick = (a, b, r, m) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); for (let i = 0; i <= l; i += step) { const q = i / l; for (let j = 0; j < 6; j++) { const t = j / 6 * TAU, dx = Math.cos(t) * r, dy = Math.sin(t) * r; add(a[0] + (b[0] - a[0]) * q + dx, a[1] + (b[1] - a[1]) * q + dy, a[2] + (b[2] - a[2]) * q, dx / (r || 1), dy / (r || 1), 0.2, m); } } };
  stick([23, 0, 11], [36, 0, 17], 0.7, M.mast); stick([13, 0, 8], [13, 0, 38], 0.6, M.mast); stick([-2, 0, 7], [-2, 0, 46], 0.7, M.mast); stick([-17, 0, 14], [-17, 0, 35], 0.5, M.mast);
  for (const [x, t] of [[13, 33], [-2, 40], [-17, 30]]) for (const s of [-1, 1]) { stick([x, 0, t], [x - 4, s * 7.4, 11], 0, M.rope); } stick([36, 0, 17], [13, 0, 35], 0, M.rope); stick([13, 0, 35], [-2, 0, 42], 0, M.rope);
  for (const s of [-1, 1]) { stick([-25.6, s * 4, 18], [-25.6, s * 4, 21], 0.9, M.gold); }
  return PTS.slice(0, np);
}
// Sails on their yards, turned halfway between the ship and the wind. full: 0 rolled up, 1 half, 2 full
const RIG = [[13, 12.5, 23, 9, 7.6], [13, 24, 33, 7, 5], [-2, 12, 27, 11.6, 9.6], [-2, 28.4, 39, 9, 6.6], [-17, 18.5, 29.5, 7, 4.6]];
export const swing = head => { let d = WIND - head; d = Math.atan2(Math.sin(d), Math.cos(d)); return clamp(d * 0.5, -0.8, 0.8); };
function sailPoints(K, head, full, badge) {
  np = 0; const step = 0.68 / K, a = swing(head), nx = Math.cos(a), ny = Math.sin(a), add = (x, y, z, i, j, k, m) => point(x * K, y * K, z * K, i, j, k, m);
  RIG.forEach(([mx, z0, z1, w0, w1], n) => {
    const top = z1, low = full === 2 ? z0 : full === 1 && n % 2 === 0 ? z0 + (z1 - z0) * 0.38 : z1 - 1.8, belly = full === 2 ? 4.6 : full === 1 ? 2.4 : 0.9;
    for (let s = -1.06; s <= 1.06; s += step / w1) { const y = s * w1; for (const o of [0, 0.6]) add(mx + nx * (1 + o) - ny * y, ny * (1 + o) + nx * y, top + 0.5, nx, ny, 0.5, M.yard); }
    for (let z = low; z <= top; z += step) {
      const h = (z - low) / (top - low), w = w0 + (w1 - w0) * (full === 2 ? h : 0.6 + h * 0.4), bh = Math.sin(Math.min(1, (1 - h) * 0.75 + 0.12) * Math.PI);
      for (let s = -1; s <= 1; s += step / w) {
        const b = (1 - s * s) * belly * bh + 1.3, y = s * w, sx = s * belly * bh / w * 1.7, m = full === 0 ? M.sail : badge === 'x' ? (Math.abs(Math.abs(s) - Math.abs(h * 2 - 1)) < 0.17 && n !== 4 ? M.team : M.sail) : badge === '+' ? ((Math.abs(s) < 0.15 && Math.abs(h * 2 - 1) < 0.8) || (Math.abs(h * 2 - 1) < 0.2 && Math.abs(s) < 0.62) ? M.team : M.sail) : Math.abs(s) < 0.36 || (n % 2 && h > 0.8) ? M.team : M.sail;
        let ix = nx - ny * sx, iy = ny + nx * sx; const iz = (0.5 - h) * -0.9 * belly / 5, l = Math.hypot(ix, iy, iz); ix /= l; iy /= l; add(mx + nx * b - ny * y, ny * b + nx * y, z, ix, iy, iz / l, m);
      }
    }
  });
  // pennants stream with the wind
  const wx = Math.cos(WIND - head), wy = Math.sin(WIND - head); for (const [mx, t, l] of [[-2, 46, 17], [13, 38, 11], [-17, 35, 11]]) for (let q = 0; q <= l; q += step) for (let z = 0; z < 3.4 * (1 - q / l * 0.85); z += step) { const v = Math.sin(q * 0.55) * 1.3; add(mx + wx * q - wy * v, wy * q + wx * v, t - z + Math.sin(q * 0.5) * 0.9, -wy, wx, 0.3, M.flag); }
  return PTS.subarray(0, np);
}
const LIGHT = [-0.56, 0.36, 0.75];
// Draw a cloud of points at one heading into a square of the sheet.
function plot(buf, dep, W0, fx, fy, fw, fh, ax, ay, pts, head) {
  const c = Math.cos(head), s = Math.sin(head);
  for (let i = 0; i < pts.length; i += 7) {
    const x = pts[i], y = pts[i + 1], z = pts[i + 2], wx = x * c - y * s, wy = x * s + y * c, px = Math.round(ax + wx), py = Math.round(ay + wy * TILT - z * RISE); if (px < 1 || py < 1 || px >= fw - 1 || py >= fh - 1) continue;
    const k = (fy + py) * W0 + fx + px, d = wy * RISE + z * TILT; if (dep[k] >= d) continue; dep[k] = d;
    const nx = pts[i + 3] * c - pts[i + 4] * s, ny = pts[i + 3] * s + pts[i + 4] * c, m = pts[i + 6]; let l = nx * LIGHT[0] + ny * LIGHT[1] + pts[i + 5] * LIGHT[2]; if (m === M.sail || (m === M.team && z > 19) || m === M.flag) l = ny * RISE + pts[i + 5] * TILT < 0 ? 0.32 + 0.28 * Math.abs(l) : 0.3 + l * 0.85;
    buf[k] = m * 8 + clamp(Math.round((l * 0.62 + 0.42) * (LEV - 1)), 0, LEV - 1);
  }
}
// A sheet of ships: one row of pictures per sail setting, one column per heading, dyed for each team.
function shipSheet(S, key, o) {
  const { K, heads, states, badge, looks } = o, fw = o.fw, fh = o.fh, cols = o.cols || heads.length, n = heads.length * states.length, W0 = fw * cols, H0 = fh * Math.ceil(n / cols); if (S.textures.exists(key + looks[0][0])) return;
  const buf = new Uint16Array(W0 * H0), dep = new Float32Array(W0 * H0).fill(-1e6), hull = hullPoints(K);
  states.forEach((st, j) => heads.forEach((h, i) => { const q = j * heads.length + i, fx = (q % cols) * fw, fy = Math.floor(q / cols) * fh; 
    // the hull is the same whatever the sails do: copy it from the first row
    if (!j) plot(buf, dep, W0, fx, fy, fw, fh, o.ax, o.ay, hull, h); else { const gx = (i % cols) * fw, gy = Math.floor(i / cols) * fh; for (let y = 0; y < fh; y++) { const a = (gy + y) * W0 + gx, b = (fy + y) * W0 + fx; buf.copyWithin(b, a, a + fw); dep.copyWithin(b, a, a + fw); } }
  })); states.forEach((st, j) => heads.forEach((h, i) => { const q = j * heads.length + i, fx = (q % cols) * fw, fy = Math.floor(q / cols) * fh; const sails = sailPoints(K, h, st, badge); if (o.cast && st === 2) o.cast(sails, i, h, hull); plot(buf, dep, W0, fx, fy, fw, fh, o.ax, o.ay, sails, h); }));
  // where one thing stands well in front of another, the thing behind falls into shade
  for (let i = W0 + 1; i < buf.length - W0 - 1; i++) { const v = buf[i]; if (!v) continue; const d = Math.max(dep[i - 1], dep[i + 1], dep[i - W0], dep[i + W0]) - dep[i]; if (d > 5 * K && d < 1e5) buf[i] = (v & ~7) | Math.max(0, (v & 7) - 3); }
  // the filled pixels and the dark line round them, listed once, then dyed for each team
  const at = new Int32Array(buf.length); let na = 0; for (let i = W0; i < buf.length - W0; i++) if (buf[i] || buf[i - 1] || buf[i + 1] || buf[i - W0] || buf[i + W0]) at[na++] = i;
  const edge = u32(LINE); for (const [name, dye] of looks) {
    const lut = new Uint32Array((NAMES.length + 1) * 8); lut[0] = edge; NAMES.forEach((m, i) => { const base = dye[m] || MATS[m]; for (let l = 0; l < LEV; l++) { const t = l / (LEV - 1); lut[(i + 1) * 8 + l] = u32(t < 0.55 ? mixc(sh(base, -0.75), base, t / 0.55) : mixc(base, mixc(base, '#fffbe0', 0.55), (t - 0.55) / 0.45)); } });
    raw(S, key + name, W0, H0, d => { for (let k = 0; k < na; k++) { const i = at[k]; d[i] = lut[buf[i]]; } });
    const t = S.textures.get(key + name); for (let q = 0; q < n; q++) t.add(q, 0, (q % cols) * fw, Math.floor(q / cols) * fh, fw, fh);
  }
}
export const SHIP = { fw: 96, fh: 88, ax: 48, ay: 62, K: 1.12 };
export const BIG = { fw: 190, fh: 150, ax: 95, ay: 108 };
function paintShips(S) {
  const heads = Array.from({ length: HEADS }, (_, i) => i / HEADS * TAU);
  // each ship also throws a shadow to the right over the water
  const fw = 96, fh = 64, cols = 16, W0 = fw * cols, dark = new Uint32Array(W0 * fh * 2), col = u32('#081a40', 92);
  const cast = (sails, i, h, hull) => { const fx = (i % cols) * fw, fy = Math.floor(i / cols) * fh, c = Math.cos(h), s = Math.sin(h); for (const pts of [hull, sails]) for (let q = 0; q < pts.length; q += 7) { const x = pts[q], y = pts[q + 1], z = pts[q + 2], px = Math.round(38 + x * c - y * s + z * 0.55), py = Math.round(34 + (x * s + y * c) * TILT - z * 0.2); if (px >= 0 && py >= 0 && px < fw && py < fh) dark[(fy + py) * W0 + fx + px] = col; } };
  shipSheet(S, 'fl_ship', { ...SHIP, cast, heads, states: [0, 1, 2], cols: 16, looks: TEAM.map((c, i) => [i, { team: c, flag: c }]) });
  shipSheet(S, 'fl_gal', { ...BIG, K: 1.9, heads: [CONVOY[0][3]], states: [2, 0], badge: 'x', looks: [['', { team: '#d02a1e', flag: '#ffcf4a', hull: '#8a3a26', hull2: '#74301f', wale: '#ffcf4a' }]] });
  shipSheet(S, 'fl_gal2', { ...BIG, K: 1.5, heads: [0, 0.2], states: [2], badge: 'x', looks: [['', { team: '#d02a1e', flag: '#ffcf4a', hull: '#9a5230', hull2: '#844426' }]] });
  shipSheet(S, 'fl_port', { ...BIG, K: 1.35, heads: [2.9], states: [1], badge: '+', looks: [['', { team: '#d02a1e', flag: '#2fae5a', hull: '#2f7a6a', hull2: '#286a5e', wale: '#ffffff' }]] });
  raw(S, 'fl_shade', fw * cols, fh * 2, d => d.set(dark));
  const t = S.textures.get('fl_shade'); for (let q = 0; q < HEADS; q++) t.add(q, 0, (q % cols) * fw, Math.floor(q / cols) * fh, fw, fh);
}
export const frameOf = head => ((Math.round(head / TAU * HEADS) % HEADS) + HEADS) % HEADS;

// ---------- everything, once ----------
export function paintAll(S) {
  if (S.textures.exists('fl_title')) return 'fl_title';
  paintProps(S); paintShips(S); paintSea(S); for (const id in LANDS) paintLand(S, id);
  return canvasTex(S, 'fl_title', 480, 270, p => {
    // the picture behind the title: the convoy leaving at sunset
    const { R, A, E, c } = p, img = k => S.textures.get(k).getSourceImage(), hz = 128, r = rng(12);
    for (let y = 0; y < hz; y++) R(mixc(mixc('#2a3f86', '#f07a6a', Math.min(1, y / 84)), '#ffd98a', clamp((y - 74) / 54, 0, 1)), 0, y, 480, 1);
    E('#fff0b0', 330, hz - 6, 58, 50, 0.18); E('#fff6cc', 330, hz - 6, 32, 30, 0.4); E('#fffbe8', 330, hz - 6, 20, 19);
    for (let i = 0; i < 40; i++) { const y = 26 + r() * 74, x = r() * 520 - 20, l = 26 + r() * 60; E(mixc('#ffb48a', '#8a5a9a', 1 - y / 100), x, y, l, 3 + r() * 5, 0.5); E('#ffe6b8', x - 4, y + 2, l * 0.7, 2, 0.5); }
    for (let y = hz; y < 270; y++) { const q = (y - hz) / 142; R(mixc(mixc('#f0a878', '#2fa0b4', Math.min(1, q * 2.6)), '#17396e', clamp(q * 1.25 - 0.2, 0, 1)), 0, y, 480, 1); }
    for (let i = 0; i < 620; i++) { const q = Math.pow(r(), 1.5), y = hz + 1 + q * 140, x = r() * 480, l = 3 + q * 22; A(Math.abs(x - 330) < 26 + q * 60 && r() < 0.75 ? '#fff0b4' : r() < 0.5 ? '#0f3468' : '#7fe4e0', 0.5, x, y, l, 1 + q * 1.4); }
    c.drawImage(img('fl_gal2'), 0, 0, BIG.fw, BIG.fh, 330, 26, BIG.fw, BIG.fh); c.drawImage(img('fl_gal'), 0, 0, BIG.fw, BIG.fh, 8, 54, BIG.fw, BIG.fh);
    for (let i = 0; i < 44; i++) A('#ffffff', 0.6, 40 + r() * 116, 160 + r() * 7, 6 + r() * 10, 1); for (let i = 0; i < 30; i++) A('#ffffff', 0.5, 370 + r() * 90, 132 + r() * 6, 5 + r() * 8, 1);
    c.drawImage(img('fl_palm1_1'), -8, 196, 108, 112); c.drawImage(img('fl_gull0'), 226, 30); c.drawImage(img('fl_gull2'), 262, 44);
  });
}

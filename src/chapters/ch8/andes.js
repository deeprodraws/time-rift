// The Andes in chapter 8.
//   Cuzco   thin gold grass, grey fitted stone, a sanded square, snow peaks and planted terraces
//   road    a paved road over a blue gorge, terraces stepping down every slope, llama trains

import { sh } from '../../core/paintkit.js';
import { land, pal, slab, cobble, dirt, earth, grass, water, planks, mix, hash, noise, step, fineAt, zones, castersOf } from '../../core/terrain.js';
import { bank } from '../../core/height.js';
import { roadMap } from '../../core/land.js';
import { FOLK, GOODS } from './folk.js';

const pick = (...k) => Object.fromEntries(k.flatMap(n => [n, n + '_w']).filter(n => GOODS[n]).map(n => [n, GOODS[n]]));
const ICHU = pal('#6c7040', '#7e8048', '#929052', '#a8a260', '#beb674', '#d2c88c'), HIGH = pal('#4f6644', '#60774c', '#748a56', '#8a9e64', '#a2b276'), STONE = pal('#76747c', '#878590', '#9a98a0', '#acaaae', '#bebcbc'), GOLDSAND = pal('#b89a68', '#caac78', '#d8bc88', '#e4cc9c');
const MAIZE = pal('#4c7a3a', '#6a9a46', '#92bc58', '#c4d47c'), SOIL = pal('#6a4c38', '#7c5a42', '#8e6a4e');
const ichu = grass(ICHU), high = grass(HIGH, { flowers: pal('#e8c040', '#d8586a', '#e8e0f0'), rare: 0.988 }), sand = earth(GOLDSAND), paving = slab(STONE, 13, 9, pal('#5a5862')[0], { moss: HIGH[1] }), road = cobble(pal('#8a8488', '#9c9698', '#aea8a6', '#c0b8b2'), pal('#66606a')[0]), rough = dirt(pal('#9a8260', '#ac9470', '#bea680', '#ccb692'));
const SNOW = pal('#b8cce0', '#d6e2ee', '#eef4f8', '#ffffff'), CRAG = pal('#4e5868', '#606a7a', '#76808e', '#8e98a2');
// a wall of close-fitted stones with sloping joints
export function fitted(t, x, y, w, h, tone = 0) { for (let j = 0, row = 0; j < h; row++) { const hh = Math.min(h - j, 5 + Math.floor(hash(row, y, 4) * 3)); for (let i = -Math.floor(hash(row, x, 5) * 8); i < w;) { const ww = 7 + Math.floor(hash(i + x, row + y, 6) * 8), a = Math.max(0, i), b = Math.min(w, i + ww); if (b > a) { const c = sh('#94909a', tone + (hash(i + x, row, 7) - 0.4) * 0.9 - j / h * 0.5); t.R(sh(c, -1.6), x + a, y + j, b - a, hh); t.R(c, x + a, y + j, b - a - 1, hh - 1); t.R(sh(c, 0.9), x + a, y + j, b - a - 1, 1); } i += ww; } j += hh; } t.R('#c8c4c0', x, y, w, 2); }
// stone-faced terraces, each step planted, climbing to the top
function terraces(t, x, y, w, steps, lip = 14) { for (let k = 0; k < steps; k++) { const yy = y + k * (lip + 8), ins = Math.round(hash(k, x, 3) * 7), xx = x + ins, ww = w - ins * 2, c = [['#5f9446', '#a8c860'], ['#7a8a3e', '#c4bc5a'], ['#4f8a5a', '#8abc84'], ['#a07a3a', '#e0bc5c']][(k + (x >> 4)) % 4]; t.R('#6a4c38', xx, yy, ww, lip); for (let i = 2; i < ww - 2; i += 4) for (let j = 2; j < lip - 2; j += 5) { const h = hash(xx + i, yy + j, 2); if (h > 0.12) { t.R(c[0], xx + i, yy + j, 3, 3); t.R(c[1], xx + i, yy + j - 1, 2, 2); } } fitted(t, xx, yy + lip, ww, 8, -0.2); t.A('#1a0c2a', 0.25, xx + 3, yy + lip + 8, ww, 3); } }
function peaks(W, h, seed) { return Array.from({ length: W + 6 }, (_, x) => h * (0.16 + 0.84 * Math.abs(((x / (64 + seed * 9) + seed * 0.37) % 1) * 2 - 1)) + noise(x, seed, 9, 4) * 6); }
function mountain(x, y, n, r, front, back) {
  for (const [ridge, near] of [[front, 1], [back, 0]]) { if (y < ridge[x]) continue; const lit = ridge[x + 5] < ridge[x], d = y - ridge[x], snow = d < 9 + n * 12; if (snow) return SNOW[(lit ? 1 : 0) + (r > 0.7 ? 1 : 0) + near]; return step(CRAG, (lit ? 0.12 : 0.5) + noise(x + d * (lit ? -0.6 : 0.6), y * 0.4, 7, 6) * 0.5, x, y); }
  return mix([120, 170, 214], [208, 226, 236], Math.min(1, y / 30));
}

// close-fitted Inca stone for the big drops
const inca = p => (x, t, H, n) => { const row = Math.floor(t / 9), j = Math.round((noise(x, row * 7, 13, 3) - 0.5) * 3), ly = (t + j + 9) % 9, r2 = Math.floor((t + j) / 9), u = x + Math.floor(hash(r2, 4, 3) * 13), w = 11 + (r2 & 1) * 3, col = Math.floor(u / w); if (ly === 0 || u - col * w === 0) return p[0]; const c = step(p.slice(1), 0.08 + hash(col, r2, 5) * 0.6 + n * 0.3, x, t); return ly === 1 ? mix(c, [255, 250, 230], 0.25) : c; };
const FITTED = inca(pal('#4a4854', '#74727e', '#85838e', '#96949e', '#a8a6ae')), INCASTEP = pal('#d4d0cc', '#a09ca4', '#54505e'), GORGE = bank(pal('#4a4450', '#645a60', '#7c7070', '#948880', '#b0a494'));
// a city on a slope: temple terrace, square, houses, and the valley floor
const ZRISE = [
  { on: [[0, 0, 43, 24]], h: 2, look: FITTED, tread: INCASTEP, steps: [[9, 10], [13, 15], [22, 24], [40, 42]] },
  { on: [[0, 0, 43, 11], [0, 12, 12, 12], [31, 12, 43, 12]], h: 1, tall: [[0, 12, 2], [31, 43, 2]], look: FITTED, tread: INCASTEP, steps: [[20, 24], [8, 9], [35, 36]] },
];
ZRISE.sky = 36;
function cuzcoGround(S) {
  const at = zones(S), W = S.map.width, f = peaks(W, 26, 1), b = peaks(W, 14, 2), H = S.map.height;
  const LANES = [[[136, 168], [136, 240]], [[568, 168], [568, 240]], [[136, 262], [136, 372], [200, 388], [560, 388]], [[552, 262], [552, 384]], [[360, 340], [360, 440]], [[230, 390], [230, 446]]];
  const near = roadMap(W, H, LANES), lane = (x, y) => near(x, y) < 9;
  return land(S, 'c8_cuzcoland', { rise: ZRISE,
    at(x, y, n, r, m) {
      if (y < 34) return mountain(x, y, n, r, f, b);
      const z = at(x, y), q = Math.min(x - 208, 496 - x, y - 176, 336 - y);
      if (z === '_' && q >= 0) { if (q < 7) return paving(x, y, n, r); if (Math.abs(x - 352) < 13 || Math.abs(y - 256) < 11) return paving(x, y, n, r); return sand(x, y, n * 0.8 + 0.12, r, m); }
      if (z === ',') { const e = Math.min(y - 240, 272 - y); if (e < 3) return paving(x, y, n, r); if (e > 14 && e < 18) return step(pal('#3a7a8a', '#5aa0a8', '#a8d8d4'), fineAt(x * 0.6, y * 3) + 0.05, x, y); return road(x, y, n, r, m); }
      if (lane(x, y)) return road(x, y, n, r, m);
      if (x < 12 || x >= W - 12 || y > H - 14) return step(CRAG, 0.2 + n * 0.8, x, y);
      return m + n * 0.25 > 0.68 ? high(x, y, n, r, m) : ichu(x, y, n, r, m);
    },
    tall: castersOf(S, S.area.c8.decor.filter(d => !/terrace/.test(d[0]))),
    then(t) {
      const { R, A, E } = t;
      A('#1a0c2a', 0.2, 0, 34, W, 5);
      terraces(t, 18, 40, 92, 2); terraces(t, 590, 40, 96, 2); terraces(t, 230, 40, 60, 1, 12); terraces(t, 412, 40, 64, 1, 12);
      // low walls round the noble compounds
      fitted(t, 84, 98, 44, 10); fitted(t, 160, 98, 44, 10); fitted(t, 516, 98, 44, 10); fitted(t, 592, 98, 36, 10);
      for (let y = 40; y < H; y += 13) for (const x of [0, W - 14]) { const k = hash(y, x, 3) * 4; E('#4e5868', x + 7 + k, y + 7, 10, 8); E('#8e98a2', x + 5 + k, y + 4, 7, 5); R('#c8d0d6', x + k, y, 6, 1); }
      for (let i = 0; i < 40; i++) { const x = 30 + hash(i, 1, 33) * 640, y = 120 + hash(i, 2, 33) * 320; if ('_,'.includes(at(x, y))) continue; for (let k = 0; k < 5; k++) { R('#7e8048', x + k, y - 3 - (k & 1) * 3, 1, 6); R('#e0d69c', x + k, y - 4 - (k & 1) * 3, 1, 2); } }
    },
  });
}
export const CUZCO = {
  ground: cuzcoGround, folk: FOLK, art: { ...pick('i_llama', 'i_cloths', 'i_tree', 'i_spuds', 'a_jars', 'a_rockhigh', 'a_produce'), c8_terrace: [52, 28, p => { p.R('#6a4c38', 0, 2, 52, 24); for (let k = 0; k < 2; k++) { for (let i = 1; i < 50; i += 4) for (let j = 0; j < 2; j++) { p.R('#5f9446', i, 3 + k * 13 + j * 4, 3, 3); p.R('#b4d068', i, 2 + k * 13 + j * 4, 2, 2); } fitted(p, 0, 10 + k * 13, 52, 5, -0.2); } }] },
  set: [['i_cloths', 236, 160, 13, 9, 16, 9], ['i_tree', 200, 116, 12, 6, 12, 6], ['i_tree', 500, 116, 31, 6, 31, 6], ['i_tree', 270, 460, 16, 28, 16, 28], ['i_tree', 480, 460, 30, 28, 30, 28], ['i_tree', 110, 462, 6, 28, 6, 28], ['a_jars', 612, 158, 37, 8, 39, 8], ['i_spuds', 416, 456, 25, 28, 27, 28], ['k_woodpile', 214, 366, 12, 21, 14, 22], ['a_produce', 640, 318, 39, 18, 41, 18], ['a_jars', 74, 330, 4, 19, 5, 20], ['a_rockhigh', 640, 200, 39, 11, 40, 11], ['a_rockhigh', 60, 212, 3, 12, 4, 12], ['a_rockhigh', 480, 366, 29, 22, 30, 22]],
  tiles: {}, busy: [['i_woman', 268, 172, 1], ['i_farmer', 100, 78, 0], ['i_mason', 506, 384, 0], ['i_farmer', 660, 82, 1], ['i_woman', 440, 398, 1]],
  rise: ZRISE, haze: [130, '#d4e2f0', 0.45], drop: ['c8_terrace@3', 'c8_terrace@40'], walls: [[2, 26, 4, 26]], front: [['i_tree', 40, 500], ['i_tree', 330, 506], ['a_rockhigh', 380, 490], ['i_tree', 640, 502], ['a_rockhigh', 200, 490]],
  walks: [{ sprite: 'i_llama', path: [[2, 15.4], [12, 15.4]], speed: 14, beat: 300, pause: 3400 }, { sprite: 'i_porter', path: [[40, 15.6], [32, 15.4], [29, 15.4]], speed: 20, pause: 2200 }, { sprite: 'i_llama', path: [[18, 24.6], [15, 23.6]], speed: 7, beat: 380, pause: 5200 }, { sprite: 'i_man', path: [[26, 19], [16, 18.8]], speed: 17, pause: 2600 }, { sprite: 'i_kid', path: [[30, 23.6], [28, 23], [32, 23.4]], speed: 33, pause: 1000 }],
  smoke: [[140, 312], [560, 328], [574, 98]],
};

// the road climbs onto high ground twice and dips to the bridge between
const RRISE = [
  { on: [[0, 0, 22, 12]], h: 2, look: GORGE, rough: 6, tread: INCASTEP, steps: [[17, 18]] },
  { on: [[0, 0, 26, 6]], h: 2, look: FITTED, tread: INCASTEP, steps: [[8, 9], [17, 18]] },
  { on: [[38, 0, 59, 8]], h: 2, look: FITTED, tread: INCASTEP, steps: [[45, 46], [52, 53]] },
  { on: [[48, 9, 59, 15]], h: 2, look: GORGE, rough: 6, tread: INCASTEP, joins: true, steps: [[55, 56]] },
];
RRISE.sky = 36;
function roadGround(S) {
  const at = zones(S), W = S.map.width, H = S.map.height, f = peaks(W, 25, 1), b = peaks(W, 13, 3);
  const L = Array.from({ length: H }, (_, y) => 433 + (noise(0, y, 26, 3) - 0.5) * 12), Rr = Array.from({ length: H }, (_, y) => 479 + (noise(9, y, 22, 5) - 0.5) * 12);
  const river = water(pal('#1f5a78', '#2c7490', '#4490a4', '#6cb0ba', '#eafaf8'), { calm: 0.6 });
  return land(S, 'c8_roadland', { rise: RRISE,
    at(x, y, n, r, m) {
      if (y >= 32 && x > L[y] - 2 && x < Rr[y] + 2) {   // the gorge: cliff faces, haze, a fast river far below
        const a = x - L[y], c = Rr[y] - x, d = Math.min(a, c);
        if (d < 2) return [212, 200, 170];
        if (d < 14 - (n - 0.5) * 8) return mix(step(pal('#4a4450', '#5e5660', '#766c70', '#928682'), (a < c ? 0.55 : 0.25) + noise(x * 0.5, y, 5, 8) * 0.5, x, y), [38, 58, 84], 0.12 + d / 34);
        return river(y * 0.8 + 60, x * 1.4, n, r, m);
      }
      if (y < 34) return mountain(x, y, n, r, f, b);
      const z = at(x, y);
      if (z === ',' || z === 'v') { const g = (dx, dy) => { const c = at(x + dx, y + dy); return c === ',' || c === 'v' || c === '~'; }; const u = x & 15, v = y & 15, kerb = (u < 3 || u > 12 || v < 3 || v > 12) && (!g(-3, 0) || !g(3, 0) || !g(0, -3) || !g(0, 3)); return kerb ? (r > 0.12 ? pal('#c4bcb4')[0] : pal('#7a7478')[0]) : road(x, y, n, r, m); }
      if (x < 12 || x >= W - 12 || y > H - 28) return step(CRAG, 0.2 + n * 0.8, x, y);
      if (n > 0.42 && (at(x + 10, y) === ',' || at(x - 10, y) === ',' || at(x, y + 10) === ',' || at(x, y - 10) === ',')) return rough(x, y, n, r, m);
      return m + n * 0.25 > 0.6 ? high(x, y, n, r, m) : ichu(x, y, n, r, m);
    },
    tall: castersOf(S, S.area.c8.decor.filter(d => !/terrace|bridge/.test(d[0]))),
    dim: (x, y) => y >= 34 && y < 44 ? 0.2 * (1 - (y - 34) / 10) : 0,
    then(t) {
      const { R, E, A } = t;
      terraces(t, 20, 40, 108, 2, 12); terraces(t, 312, 38, 108, 2, 12); terraces(t, 20, 246, 118, 2, 12); terraces(t, 312, 246, 84, 1, 13); terraces(t, 496, 46, 64, 2, 12); terraces(t, 760, 134, 60, 2, 13); terraces(t, 832, 38, 96, 2, 12);
      for (let i = 0; i < 7; i++) A('#e4f2f4', 0.13, 440 + hash(i, 1, 3) * 10, 50 + i * 40, 30, 5);   // spray and haze
      for (let i = 0; i < 70; i++) { const x = 20 + hash(i, 1, 43) * 920, y = 60 + hash(i, 2, 43) * 250; if (',v~'.includes(at(x, y)) || ',v~'.includes(at(x, y - 6)) || (x > 420 && x < 492)) continue; for (let k = 0; k < 5; k++) { R('#7e8048', x + k, y - 3 - (k & 1) * 3, 1, 6); R('#e0d69c', x + k, y - 4 - (k & 1) * 3, 1, 2); } }
      for (let y = 36; y < H; y += 13) for (const x of [0, W - 14]) { if (!x && y > 150 && y < 194) continue; const k = hash(y, x, 3) * 4; E('#4e5868', x + 7 + k, y + 7, 10, 8); E('#8e98a2', x + 5 + k, y + 4, 7, 5); R('#c8d0d6', x + k, y, 6, 1); }
    },
  });
}
const span = p => {   // the hanging bridge of twisted grass rope
  const { R, A } = p; A('#1a0c2a', 0.3, 0, 34, 58, 5);
  for (let x = 0; x < 58; x++) { const s = Math.round(Math.sin(x / 57 * Math.PI) * 3); for (let y = 8; y < 36; y++) R(x % 4 === 0 ? '#6a4a30' : (x * 3 + y) % 11 === 0 ? '#8a6640' : x % 4 === 1 ? '#d0aa70' : '#b08a54', x, y + s - 2); for (const y of [5, 34]) { R('#e0c890', x, y + s - 1, 1, 2); R('#7a5a38', x, y + s + 1); if (x % 6 === 0) R('#c8a868', x, y + s - (y < 9 ? 0 : 5), 1, 5); } R('#f0dca8', x, s + (x % 2), 1, 1); }
  for (const x of [0, 52]) for (const y of [0, 28]) { R('#4a2e1c', x, y, 6, 12); R('#8a5a34', x, y, 3, 11); }
};
export const ROAD = {
  ground: roadGround, folk: FOLK, art: { ...pick('i_llama', 'i_tree', 'i_spuds', 'i_cloths', 'a_jars', 'a_rockhigh', 'a_produce'), c8_ropebridge: [58, 42, span], c8_terrace: CUZCO.art.c8_terrace },
  tiles: { K: 'a_rockhigh' },
  set: [['a_jars', 38, 128, 1, 7, 2, 7], ['i_tree', 250, 286, 15, 17, 15, 17], ['i_cloths', 330, 198, 19, 11, 22, 11], ['i_tree', 530, 152, 33, 8, 33, 8], ['k_marble', 736, 90, 44, 5, 47, 5], ['i_tree', 900, 250, 56, 15, 56, 15]],
  busy: [['i_farmer', 60, 82, 0], ['i_farmer', 120, 284, 0], ['i_farmer', 530, 92, 1], ['i_mason', 744, 104, 1], ['i_mason', 650, 100, 0], ['i_woman', 340, 208, 1]],
  rise: RRISE, haze: [100, '#d4e2f0', 0.45], front: [['i_tree', 90, 372], ['a_rockhigh', 140, 360], ['i_tree', 380, 374], ['a_rockhigh', 560, 360], ['i_tree', 610, 372], ['a_rockhigh', 820, 362], ['i_tree', 890, 374]],
  walks: [{ sprite: 'i_llama', path: [[12, 10.4], [15, 11.4]], speed: 7, beat: 380, pause: 5200 }, { sprite: 'i_porter', path: [[24.4, 10.6], [35, 10.6]], speed: 19, pause: 2600 }, { sprite: 'i_llama', path: [[48, 15.4], [36, 16.4]], speed: 13, beat: 300, pause: 4200 }, { sprite: 'i_kid', path: [[37, 14], [39, 12], [36.4, 9.6]], speed: 32, pause: 1200 }, { sprite: 'i_llama', path: [[50.4, 11.6], [49.2, 13]], speed: 6, beat: 380, pause: 5600 }],
  smoke: [[84, 108], [232, 18], [676, 204], [900, 140]],
};

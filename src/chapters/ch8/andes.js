// The Andes in chapter 8.
//   Cuzco   thin gold grass, grey fitted stone, a sanded square, snow peaks and planted terraces
//   road    a paved road over a blue gorge, terraces stepping down every slope, llama trains

import { sh } from '../../core/paintkit.js';
import { land, pal, slab, cobble, earth, grass, water, planks, mix, hash, noise, step, fineAt, zones, castersOf } from '../../core/terrain.js';
import { roadMap } from '../../core/land.js';
import { FOLK, GOODS } from './folk.js';

const pick = (...k) => Object.fromEntries(k.flatMap(n => [n, n + '_w']).filter(n => GOODS[n]).map(n => [n, GOODS[n]]));
const ICHU = pal('#6c7040', '#7e8048', '#929052', '#a8a260', '#beb674', '#d2c88c'), HIGH = pal('#4f6644', '#60774c', '#748a56', '#8a9e64', '#a2b276'), STONE = pal('#76747c', '#878590', '#9a98a0', '#acaaae', '#bebcbc'), GOLDSAND = pal('#b89a68', '#caac78', '#d8bc88', '#e4cc9c');
const MAIZE = pal('#4c7a3a', '#6a9a46', '#92bc58', '#c4d47c'), SOIL = pal('#6a4c38', '#7c5a42', '#8e6a4e');
const ichu = grass(ICHU), high = grass(HIGH, { flowers: pal('#e8c040', '#d8586a', '#e8e0f0'), rare: 0.988 }), sand = earth(GOLDSAND), paving = slab(STONE, 13, 9, pal('#5a5862')[0], { moss: HIGH[1] }), road = cobble(pal('#8a8488', '#9c9698', '#aea8a6', '#c0b8b2'), pal('#66606a')[0]), rough = earth(pal('#9a8260', '#ac9470', '#bea680', '#ccb692'));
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

function cuzcoGround(S) {
  const at = zones(S), W = S.map.width, f = peaks(W, 26, 1), b = peaks(W, 14, 2), H = S.map.height;
  const LANES = [[[136, 168], [136, 240]], [[568, 168], [568, 240]], [[136, 262], [136, 372], [200, 400], [560, 400]], [[552, 262], [552, 384]], [[360, 340], [360, 400]]];
  const near = roadMap(W, H, LANES), lane = (x, y) => near(x, y) < 9;
  return land(S, 'c8_cuzcoland', {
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
      terraces(t, 18, 400, 62, 2, 12); terraces(t, 612, 412, 70, 2, 11);
      // low walls round the noble compounds
      fitted(t, 84, 98, 44, 10); fitted(t, 160, 98, 44, 10); fitted(t, 516, 98, 44, 10); fitted(t, 592, 98, 36, 10); fitted(t, 272, 158, 16, 14); fitted(t, 432, 158, 16, 14);
      for (let y = 40; y < H; y += 13) for (const x of [0, W - 14]) { const k = hash(y, x, 3) * 4; E('#4e5868', x + 7 + k, y + 7, 10, 8); E('#8e98a2', x + 5 + k, y + 4, 7, 5); R('#c8d0d6', x + k, y, 6, 1); }
      for (let i = 0; i < 40; i++) { const x = 30 + hash(i, 1, 33) * 640, y = 120 + hash(i, 2, 33) * 320; if ('_,'.includes(at(x, y))) continue; for (let k = 0; k < 5; k++) { R('#7e8048', x + k, y - 3 - (k & 1) * 3, 1, 6); R('#e0d69c', x + k, y - 4 - (k & 1) * 3, 1, 2); } }
    },
  });
}
export const CUZCO = {
  ground: cuzcoGround, folk: FOLK, art: { ...pick('i_llama', 'i_cloths', 'i_tree', 'i_spuds', 'a_jars', 'a_rockhigh', 'a_produce'), c8_terrace: [52, 28, p => { p.R('#6a4c38', 0, 2, 52, 24); for (let k = 0; k < 2; k++) { for (let i = 1; i < 50; i += 4) for (let j = 0; j < 2; j++) { p.R('#5f9446', i, 3 + k * 13 + j * 4, 3, 3); p.R('#b4d068', i, 2 + k * 13 + j * 4, 2, 2); } fitted(p, 0, 10 + k * 13, 52, 5, -0.2); } }] },
  set: [['i_cloths', 236, 160, 13, 9, 16, 9], ['i_tree', 200, 116, 12, 6, 12, 6], ['i_tree', 500, 116, 31, 6, 31, 6], ['i_tree', 226, 440, 13, 26, 14, 26], ['i_tree', 480, 440, 30, 26, 30, 26], ['a_jars', 612, 158, 37, 8, 39, 8], ['i_spuds', 402, 424, 24, 25, 26, 25], ['k_woodpile', 214, 366, 12, 21, 14, 22], ['a_produce', 640, 318, 39, 18, 41, 18], ['a_jars', 74, 330, 4, 19, 5, 20], ['a_rockhigh', 640, 200, 39, 11, 40, 11], ['a_rockhigh', 60, 212, 3, 12, 4, 12], ['a_rockhigh', 480, 366, 29, 22, 30, 22], ['i_cloths', 616, 224, 37, 13, 40, 13]],
  tiles: {}, busy: [['i_woman', 268, 172, 1], ['i_farmer', 100, 78, 0], ['i_mason', 506, 384, 0], ['i_farmer', 660, 82, 1], ['i_woman', 440, 424, 1]],
  walks: [{ sprite: 'i_llama', path: [[2, 15.4], [12, 15.4]], speed: 14, beat: 300, pause: 3400 }, { sprite: 'i_porter', path: [[40, 15.6], [32, 15.4], [30, 14]], speed: 20, pause: 2200 }, { sprite: 'i_llama', path: [[18, 24.6], [15, 23.6]], speed: 7, beat: 380, pause: 5200 }, { sprite: 'i_man', path: [[26, 19], [16, 18.8]], speed: 17, pause: 2600 }, { sprite: 'i_kid', path: [[30, 24], [28, 26], [32, 26]], speed: 33, pause: 1000 }],
  smoke: [[140, 312], [560, 314], [594, 92]],
};

function roadGround(S) {
  const at = zones(S), W = S.map.width, H = S.map.height, f = peaks(W, 25, 1), b = peaks(W, 13, 3);
  const L = Array.from({ length: H }, (_, y) => 433 + (noise(0, y, 26, 3) - 0.5) * 12), Rr = Array.from({ length: H }, (_, y) => 479 + (noise(9, y, 22, 5) - 0.5) * 12);
  const river = water(pal('#1f5a78', '#2c7490', '#4490a4', '#6cb0ba', '#eafaf8'), { calm: 0.6 });
  return land(S, 'c8_roadland', {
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
      terraces(t, 20, 40, 108, 2, 12); terraces(t, 312, 38, 108, 2, 12); terraces(t, 170, 222, 82, 3, 13); terraces(t, 20, 214, 118, 3, 13); terraces(t, 496, 46, 64, 2, 12); terraces(t, 596, 214, 96, 2, 13); terraces(t, 736, 212, 92, 3, 13); terraces(t, 760, 134, 60, 2, 13); terraces(t, 832, 38, 96, 2, 12);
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
  set: [['a_jars', 38, 128, 1, 7, 2, 7], ['i_tree', 232, 238, 14, 14, 14, 14], ['i_cloths', 330, 214, 19, 13, 22, 13], ['i_tree', 530, 152, 33, 8, 33, 8], ['k_marble', 736, 90, 44, 5, 47, 5], ['i_tree', 900, 250, 56, 15, 56, 15]],
  busy: [['i_farmer', 60, 82, 0], ['i_farmer', 220, 258, 0], ['i_farmer', 530, 92, 1], ['i_mason', 744, 104, 1], ['i_mason', 650, 100, 0], ['i_woman', 370, 226, 1]],
  walks: [{ sprite: 'i_llama', path: [[14, 9.8], [15, 13.6]], speed: 7, beat: 380, pause: 5200 }, { sprite: 'i_porter', path: [[24.4, 10.6], [35, 10.6]], speed: 19, pause: 2600 }, { sprite: 'i_llama', path: [[48, 15.4], [36, 16.4]], speed: 13, beat: 300, pause: 4200 }, { sprite: 'i_kid', path: [[37, 12], [39, 10], [36, 8.6]], speed: 32, pause: 1200 }, { sprite: 'i_llama', path: [[49.6, 8.6], [48.4, 11]], speed: 6, beat: 380, pause: 5600 }],
  smoke: [[84, 108], [232, 18], [676, 204], [900, 140]],
};

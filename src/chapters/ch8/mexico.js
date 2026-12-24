// Mexico in chapter 8: the marsh where the Mexica settled, Tula in ruins,
// Tenochtitlan on its lake, and the garden beds to the south.
//   marsh   misty olive and pewter, reeds, a wide still lake
//   Tula    red dust, scorched plaster, cactus
//   city    white plaster, red bands, jade canals
//   gardens black mud beds, woven edges, marigolds, willows

import { sh } from '../../core/paintkit.js';
import { land, pal, slab, cobble, earth, grass, planks, water, furrow, mix, hash, noise, step, fineAt, zones, shoreMap, castersOf } from '../../core/terrain.js';
import { masonry, bank } from '../../core/height.js';
import { roadMap } from '../../core/land.js';
import { FOLK, GOODS, willow, corn, reeds } from './folk.js';

const pick = (o, ...k) => Object.fromEntries(k.flatMap(n => [n, n + '_w']).filter(n => o[n]).map(n => [n, o[n]]));
const WOOD = pal('#5a3e2c', '#7a583c', '#92694a', '#a87c58', '#bb9068'), bridge = planks(WOOD, 6, false);
// floating round leaves and flowers, kept away from the shore line
function lilies(t, edge, n, seed, near = -8, far = -30) { for (let i = 0; i < n; i++) { const x = hash(i, 1, seed) * t.W, y = hash(i, 2, seed) * t.H, d = edge(x, y); if (d > near || d < far) continue; for (let k = 0; k < 5; k++) { const a = x + (hash(i, k, seed + 1) - 0.5) * 26, b = y + (hash(k, i, seed + 2) - 0.5) * 11; if (edge(a, b) > near) continue; t.E('#2f5f4a', a, b + 1, 4, 2); t.E(k % 2 ? '#5a9a5a' : '#74b068', a, b, 3.6, 1.7); if (k === 0) { t.R('#f4c8d8', a - 1, b - 2, 3, 2); t.R('#fff4f0', a, b - 2); } } } }

// far shore with snow-topped volcanoes, pale with distance
function volcanoes(t, x0, x1, base, tones) {
  const [far, mid, low] = tones;
  for (let x = x0; x < x1; x++) {
    const u = x - x0, w = x1 - x0; let h = 0; for (const [c, top, k] of [[0.3, 38, 0.62], [0.62, 30, 0.5], [0.95, 22, 0.42], [0.04, 20, 0.4]]) h = Math.max(h, top - Math.abs(u - c * w) * k);
    h += (noise(x, 3, 9, 7) - 0.5) * 5; if (h > 2) { t.R(far, x, base - h, 1, h); if (h > 20) t.R('#f2f6f8', x, base - h, 1, (h - 20) * 0.55 + hash(x, 1, 7) * 4); }
    const g = 7 + noise(x, 5, 14, 7) * 9; t.R(mid, x, base - g, 1, g); t.R(low, x, base - 4 - noise(x, 8, 6, 7) * 4, 1, 6);
  }
}
// ------------------------------------------------------------ the marsh, 1325
const MARSH = pal('#4a5a3c', '#566845', '#64774c', '#768856', '#8a9a64', '#a2ac76'), DAMP = pal('#5c5444', '#6e6450', '#82765e', '#968970'), MILK = pal('#2c5a68', '#38697a', '#48798a', '#5f8f9a', '#80aaae', '#bcd8d2');
const mgrass = grass(MARSH, { flowers: pal('#e8e4c0', '#d8b8d0'), rare: 0.99 }), damp = earth(DAMP), still = water(MILK, { calm: 0.79 });
const PEAT = bank(pal('#3c3a30', '#504a3c', '#665c48', '#7e7056', '#948668')), LASHED = pal('#b89a6c', '#8a6e4a', '#46382a');
// the first huts stand on the dry ridge, the fields and the lake lie below
const RIDGE = [
  { on: [[0, 0, 20, 17]], h: 2, look: PEAT, rough: 7, tread: LASHED, steps: [[9, 11], [16, 17]], side: [{ at: 'e', rows: [11, 12], w: 2 }] },
  { on: [[0, 0, 12, 4]], h: 1, look: PEAT, rough: 5, tread: LASHED, steps: [[7, 9]] },
];
const PATHS = [[[84, 390], [150, 340], [172, 290], [180, 240], [190, 180]], [[40, 76], [110, 130], [180, 184]], [[180, 190], [260, 196], [360, 190], [440, 184]], [[190, 200], [268, 260], [272, 330], [310, 344]], [[110, 160], [140, 184]]];
const PUDDLE = [[262, 78, 34, 15], [60, 232, 26, 11], [214, 392, 38, 15], [326, 120, 20, 9]];
function marshGround(S) {
  const edge = shoreMap(S), near = roadMap(S.map.width, S.map.height, PATHS);
  return land(S, 'c8_marshland', { rise: RIDGE,
    at(x, y, n, r, m) {
      const e = edge(x, y) + (n - 0.5) * 24 + (noise(x, y, 26, 8) - 0.5) * 12 + 2;
      if (e < 0) { const isle = x > 430 && y > 120 && y < 260; if (e > -1.2) return [168, 196, 190]; if (e > -9) return mix(still(x, y, n, r, m), DAMP[2], 0.45 + e * 0.04); return still(x, y, n, r, m + (isle ? 0.05 : -0.05)); }
      if (e < 7) return damp(x, y, n * 0.7, r, m);
      for (const [a, b, w, h] of PUDDLE) { const d = Math.hypot((x - a) / w, (y - b) / h) + (n - 0.5) * 0.4; if (d < 0.8) return still(x, y, n, r, m + 0.15); if (d < 1) return damp(x, y, n * 0.6, r, m); }
      if (x > 290 && x < 338 && y > 322 && y < 366) return furrow(DAMP, 8, pal('#5a8a44', '#7aa852', '#a4c468'))(x, y, n, r);   // the farmer's first maize
      const d = near(x, y) + (n - 0.5) * 12; if (d < 8) return damp(x, y, n + 0.1, r, m);
      if (e < 24 && n > 0.55) return MARSH[1];
      return mgrass(x, y, n, r, m);
    },
    tall: castersOf(S, S.area.c8.decor.filter(d => /hut/.test(d[0]))).concat([[34, 62, 128, 60], [90, 120, 60, 60], [250, 280, 410, 60]]),
    then(t) {
      lilies(t, edge, 46, 5);
      const { R, E, A } = t;
      for (let i = 0; i < 26; i++) { const x = 360 + hash(i, 1, 6) * 270, y = 10 + hash(i, 2, 6) * 430; if (edge(x, y) > -20) continue; A('#dcebe4', 0.16, x - 30, y, 70, 3); A('#dcebe4', 0.12, x - 14, y + 3, 50, 2); }   // mist lying on the lake
      for (let i = 0; i < 60; i++) { const x = hash(i, 3, 6) * 350, y = hash(i, 4, 6) * 440; if (near(x, y) < 14 || edge(x, y) < 20) continue; for (let k = 0; k < 5; k++) { R('#4a5a3c', x + k * 2, y - 4 - (k & 1) * 3, 1, 7); R('#b4bc80', x + k * 2, y - 5 - (k & 1) * 3, 1, 3); } }
    },
  });
}
export const MARSHWORLD = {
  ground: marshGround, art: { ...pick(GOODS, 'a_rock', 'a_boatC', 'a_reeds', 'a_jars'), c8_willow: [42, 63, willow], c8_reeds: [26, 33, reeds(0)] }, folk: FOLK,
  tiles: { K: 'a_rock', o: 'a_rock' },
  set: [['c8_willow', 48, 128, 2, 7, 3, 7], ['c8_willow', 104, 62, 6, 3, 6, 3], ['c8_willow', 266, 410, 16, 25, 16, 25], ['c8_willow', 326, 62, 20, 3, 20, 3], ['k_racks', 264, 158, 15, 8, 17, 9], ['a_jars', 116, 232, 6, 13, 7, 14], ['k_woodpile', 214, 212, 12, 12, 14, 12],
    ['a_reeds', 372, 108], ['a_reeds', 378, 236], ['a_reeds', 366, 330], ['a_reeds', 380, 400], ['a_reeds', 420, 60], ['a_reeds', 612, 224], ['a_reeds', 448, 300], ['a_reeds', 560, 330], ['a_reeds', 526, 40], ['a_reeds', 58, 236], ['a_reeds', 244, 82], ['a_reeds', 240, 398], ['k_upboat', 372, 262, 22, 15, 23, 16]],
  rise: RIDGE, haze: [120, '#cfdcd8', 0.5], front: [['a_reeds', 60, 474], ['a_reeds', 84, 480], ['a_reeds', 200, 478], ['c8_willow', 330, 490], ['a_reeds', 300, 476], ['a_reeds', 420, 478], ['a_reeds', 444, 474], ['a_reeds', 560, 478]],
  busy: [['a_woman', 146, 192, 0], ['a_farmer', 312, 348, 0], ['k_islander', 356, 250, 0]],
  walks: [{ sprite: 'a_porter', path: [[8, 22], [10, 19], [10, 16], [12, 15]], speed: 18, pause: 2600 }, { sprite: 'a_kid', path: [[6, 21], [4, 22.6], [7, 23.6]], speed: 32, pause: 1200 }, { sprite: 'a_turkey', path: [[14, 12.6], [17, 13.4]], speed: 6, beat: 340, pause: 3600 }, { sprite: 'a_turkey', path: [[13, 5], [16, 5.4]], speed: 6, beat: 340, pause: 4400 }],
  sways: [{ key: 'a_boatC', x: 430, y: 330, to: { x: 560, y: 346 }, ms: 30000 }],
  smoke: [[168, 176], [120, 108]],
};

// ------------------------------------------------------------ Tula in ruins
const DUST = pal('#a86a48', '#ba7a52', '#cb8d60', '#d8a072', '#e4b488'), PLASTER = pal('#b09a86', '#c2ad98', '#d2bfa8', '#e0d0ba'), COURT = pal('#94483a', '#a65644', '#b66450', '#c4765e'), SCRUB = pal('#8a7a48', '#a08e54', '#b4a264');
const dust = earth(DUST, { chip: pal('#f0cfa8')[0] }), plaster = slab(PLASTER, 26, 18, pal('#8a7060')[0], { worn: 1 }), court = slab(COURT, 16, 16, pal('#743428')[0]), scrub = grass(SCRUB);
const REDROCK = bank(pal('#6a3430', '#84483a', '#9e5c46', '#b87456', '#d0906c')), ADOBE = masonry(pal('#6a3c34', '#a06a54', '#b47c62', '#c69074', '#d8a88a'), 14, 8), OLDSTEP = pal('#e0c4a4', '#b89478', '#6e463c');
// the temple platform with its wide stair, two red mesas, and the scrub below the city
const TRISE = [
  { on: [[0, 0, 35, 20]], h: 1, look: REDROCK, rough: 5, tread: OLDSTEP, steps: [[4, 6], [17, 19], [28, 30]] },
  { on: [[12, 0, 24, 9]], h: 2, look: ADOBE, tread: OLDSTEP, steps: [[12, 24]] },
  { on: [[0, 0, 8, 5]], h: 2, look: REDROCK, rough: 7, tread: OLDSTEP, steps: [[6, 7]] },
  { on: [[27, 0, 35, 6]], h: 2, look: REDROCK, rough: 7, tread: OLDSTEP, steps: [[29, 30]] },
];
function tulaGround(S) {
  const at = zones(S, 'X*w@u12Ko');
  return land(S, 'c8_tulaland', { rise: TRISE,
    at(x, y, n, r, m) {
      const z = at(x, y), px = Math.min(x - 80, 496 - x), py = Math.min(y - 160, 336 - y), burnt = fineAt(x * 0.6 + 40, y * 0.6) > 0.66;
      let c;
      if (y < 30) c = step(pal('#8a5648', '#a06a54', '#b88064'), noise(x, y * 2, 20, 4), x, y);
      else if (z === 's' || (y < 64 && x > 192 && x < 400)) { const b = Math.min(x - 192, 416 - x, 160 - y); c = b < 4 ? [226, 206, 180] : court(x, y, n, r); }
      else if (Math.min(px, py) > (n - 0.5) * 14 - 2 && !(fineAt(x, y + 70) > 0.7 && Math.min(px, py) < 34)) c = Math.min(px, py) < 9 ? (r > 0.1 ? COURT[2] : COURT[0]) : plaster(x, y, n, r);
      else c = m > 0.68 && r > 0.12 ? scrub(x, y, n, r, m) : dust(x, y, n, r, m);
      return burnt && y > 60 && x > 70 && x < 510 ? mix(c, [52, 34, 40], 0.34) : c;
    },
    tall: castersOf(S, S.area.c8.decor.filter(d => !/temple/.test(d[0]))).concat([[60, 76, 180, 50], [492, 508, 220, 50]]),
    dim: (x, y) => y < 40 ? 0.12 : 0,
    then({ R, A, E }) {
      // red hills behind, and broken walls round the sacred court
      const wall = (x, y, w, h) => { for (let j = 0; j < h; j += 7) for (let i = (j / 7) % 2 ? -5 : 0; i < w; i += 11) { const top = h - 6 - Math.floor(hash((x + i) >> 4, y, 8) * h * 0.75); if (h - j > top + 9 && j < h - 14) continue; const a = Math.max(0, i), c = sh('#c49a7c', hash(x + i, y + j, 5) * 1.2 - 0.8 - j / h * 0.4); R(sh(c, -1.6), x + a, y + j, Math.min(11, w - a, 11 + i - a), 7); R(c, x + a, y + j, Math.min(10, w - a, 10 + i - a), 6); R(sh(c, 0.8), x + a, y + j, Math.min(10, w - a, 10 + i - a), 1); } A('#1a0c2a', 0.28, x + 4, y + h, w, 5); };
      wall(82, 142, 96, 20); wall(432, 150, 64, 18); wall(20, 384, 60, 14); wall(420, 382, 96, 14);
      for (let i = 0; i < 44; i++) { const x = 40 + hash(i, 1, 13) * 490, y = 66 + hash(i, 2, 13) * 310; if (x > 200 && x < 410 && y < 300) continue; const w = 3 + hash(i, 3, 13) * 6; E('#6a4038', x + 1, y + 2, w, w * 0.5); E(i % 3 ? '#c49a7c' : '#a65644', x, y, w, w * 0.5); R('#ecd8ba', x - w * 0.6, y - w * 0.4, w * 0.8, 1); }   // fallen stones
      for (const [x, y] of [[118, 326], [452, 184], [300, 356]]) { E('#3a2a30', x, y, 16, 7, 0.55); E('#5a4a4a', x, y - 1, 9, 3.6, 0.7); for (let k = 0; k < 5; k++) R('#2a1c22', x - 9 + k * 4, y - 2 + (k % 2) * 2, 7, 2); }   // old burnt beams
      for (let y = 0; y < 400; y += 12) for (const x of [2, 566]) { const k = hash(y, x, 2) * 5; E('#6a4038', x + 5 + k, y + 7, 11, 8); E('#a8705a', x + 3 + k, y + 4, 8, 5); R('#d8a482', x - 2 + k, y, 7, 1); }
    },
  });
}
export const TULA = {
  ground: tulaGround, art: pick(GOODS, 'a_agave', 'a_nopal', 'a_rockred', 'a_jars', 'a_produce'), folk: FOLK,
  tiles: { K: ['a_rockred', 'a_agave', 'a_nopal'], o: 'a_rockred' },
  set: [['a_nopal', 40, 82, 2, 4, 2, 4], ['a_agave', 62, 334, 3, 20, 4, 20], ['a_nopal', 540, 268, 33, 16, 33, 16], ['a_agave', 540, 98, 33, 5, 34, 5], ['a_agave', 180, 72, 10, 4, 11, 4], ['a_nopal', 150, 382, 9, 23, 9, 23], ['a_agave', 400, 366, 24, 22, 25, 22], ['a_jars', 456, 284, 27, 17, 29, 17], ['a_produce', 110, 330, 6, 20, 8, 20], ['k_marble', 246, 336, 14, 20, 16, 20], ['c8_colonnade', 456, 336, 27, 20, 29, 20]],
  rise: TRISE, haze: [110, '#f0c8a0', 0.4], front: [['a_nopal', 30, 430], ['a_agave', 90, 432], ['a_nopal', 330, 434], ['a_agave', 290, 432], ['a_nopal', 540, 430], ['a_agave', 500, 434]],
  swap: {}, busy: [['a_sweeper', 130, 226, 0], ['k_mason', 214, 332, 0], ['a_woman', 120, 344, 1]],
  walks: [{ sprite: 'a_porter', path: [[4, 22.4], [14, 22.6], [21, 23]], speed: 17, pause: 2800 }, { sprite: 'a_man', path: [[26, 12.4], [22, 12], [12, 12.2]], speed: 14, pause: 3400 }, { sprite: 'a_turkey', path: [[2, 9], [4, 9.6]], speed: 6, beat: 340, pause: 3800 }],
  smoke: [[118, 318, 0x8a8084], [452, 176, 0x8a8084]],
};

// ------------------------------------------------------------ Tenochtitlan
const JADE = pal('#1c5a5e', '#246a6c', '#307c7a', '#42908a', '#5fa89c', '#b8e2d4'), LIME = pal('#bfb09a', '#d0c2ac', '#dfd3be', '#ece2d0'), SWEPT = pal('#a88058', '#ba9266', '#caa476', '#d8b688'), BED = pal('#456a38', '#558044', '#6a9650', '#86ac5e', '#a4c272');
const jade = water(JADE), lime = slab(LIME, 20, 13, pal('#98886f')[0], { moss: pal('#8a9a60')[0] }), precinct = slab(pal('#cdbfa8', '#dacdb8', '#e6dbc8', '#f0e7d6'), 32, 32, pal('#b06a50')[0]), swept = earth(SWEPT), bed = grass(BED, { flowers: pal('#f0a030', '#e85a4a', '#f4ecd8'), rare: 0.94 }), trade = cobble(pal('#b09a7c', '#c0aa8a', '#cfba9a', '#dccaac'), pal('#8c765c')[0]);
function quayFace(S, wet) { const g = zones(S); return (x, y, h = 9) => { if (y < h || !wet.includes(g(x, y))) return -1; for (let k = 1; k <= h; k++) if (!wet.includes(g(x, y - k))) return k; return -1; }; }
// the sacred precinct stands on its own platform
const CRISE = [{ on: [[25, 13, 38, 21]], h: 1, look: masonry(pal('#8a7a66', '#c4b49c', '#d4c6b0', '#e2d6c2', '#eee4d2'), 13, 7), tread: pal('#f4ecdc', '#cfc0a8', '#8a7660'), steps: [[29, 34]] }];
function cityGround(S) {
  const at = zones(S), edge = shoreMap(S), face = quayFace(S, '~');
  return land(S, 'c8_cityland', { rise: CRISE,
    at(x, y, n, r, m) {
      const z = at(x, y), e = edge(x, y);
      if (z === '~') { const f = face(x, y, 17); if (f > 0) return f > 14 ? (f === 17 ? [196, 230, 216] : [70, 104, 84]) : mix(slab(LIME, 14, 6, pal('#8a7a66')[0])(x, y, n, r), [38, 34, 66], (f < 3 ? 0.12 : 0.26) + f * 0.018); const k = Math.min(1, -e / 34); return jade(x, y, n, r, m + 0.22 - k * 0.3); }
      if (z === 'v') return bridge(x, y, n);
      if (z === 'm') { const b = Math.min(x - 400, 624 - x, y - 208, 368 - y); return b < 5 ? pal('#b0483a')[0] : b < 8 ? LIME[3] : precinct(x - 8, y, n, r); }
      if (z === '.') {
        if (e < 5) return e < 2 ? pal('#8a6a48')[0] : LIME[1];
        const gx = x % 64, gy = (y + 40) % 80, plot = e < 26 || (n * 0.5 + m * 0.6 > 0.62);
        return plot && gx > 1 && gy > 1 ? bed(x, y, n, r, m) : swept(x, y, n, r, m);
      }
      if (e < 3) return e < 1.4 ? pal('#8a7a66')[0] : LIME[3];
      if (y < 160) return trade(x, y, n, r, m);
      return lime(x, y, n, r);
    },
    tall: castersOf(S, S.area.c8.decor.filter(d => !/aviary/.test(d[0]))),
    then(t) {
      const { R, A, E } = t; lilies(t, edge, 60, 15, -9, -22); volcanoes(t, 436, 896, 44, ['#8fb8c0', '#5f948c', '#3f7468']); volcanoes(t, 0, 76, 34, ['#8fb8c0', '#5f948c', '#3f7468']);
      for (let i = 0; i < 40; i++) { const x = hash(i, 1, 16) * 896, y = hash(i, 2, 16) * 640; if (edge(x, y) > -26) continue; A('#8ed0c0', 0.25, x, y, 22 + hash(i, 3, 16) * 30, 1); }
      // striped mats laid out between the market stalls
      for (const [x, y] of [[92, 58], [92, 122], [174, 58], [174, 122], [254, 58], [254, 122], [334, 58], [334, 122]]) for (let j = 0; j < 9; j++) R(j % 3 ? '#c8a050' : '#a84a3a', x, y + j, 28, 1);
      for (let i = 0; i < 30; i++) { const x = 90 + hash(i, 4, 16) * 330, y = 40 + hash(i, 5, 16) * 118; R(['#e8c060', '#c8503a', '#6a9a50'][i % 3], x, y, 2, 1); }
    },
  });
}
export const CITY = {
  ground: cityGround, folk: FOLK, art: { ...pick(GOODS, 'a_jars', 'a_produce', 'a_boatA', 'a_boatB', 'a_boatC', 'a_turkey', 'a_reeds', 'i_cloths'), c8_willow: [42, 63, willow] },
  set: [
    ['a_produce', 170, 142, 10, 8, 11, 8], ['a_jars', 252, 78, 15, 4, 16, 4], ['a_produce', 334, 78, 20, 4, 21, 4], ['a_jars', 332, 142, 20, 8, 21, 8],
    ['a_jars', 288, 494, 17, 30, 18, 30], ['a_produce', 384, 494, 23, 30, 25, 30], ['k_south', 584, 494, 35, 30, 37, 30], ['a_jars', 768, 540, 46, 33, 47, 33],
    ['c8_willow', 328, 366, 20, 22, 20, 22], ['c8_willow', 236, 400, 14, 24, 14, 24], ['c8_willow', 672, 430, 41, 26, 41, 26], ['c8_willow', 500, 430, 31, 26, 31, 26], ['c8_willow', 136, 318, 8, 19, 8, 19],
    ['a_reeds', 420, 150], ['a_reeds', 612, 180], ['a_reeds', 100, 240], ['a_reeds', 104, 420], ['a_reeds', 800, 440], ['a_reeds', 360, 580], ['a_reeds', 790, 250],
  ],
  busy: [['a_woman', 184, 106, 0], ['a_woman', 266, 40 + 14, 1], ['a_man', 344, 108, 0], ['a_porter', 150, 152, 0], ['a_sweeper', 610, 350, 1], ['a_farmer', 224, 366, 1], ['a_woman', 306, 510, 1]],
  walks: [
    { sprite: 'a_man', path: [[17, 5.8], [17, 9.4], [16.4, 13.4], [15, 18.4]], speed: 19, pause: 2200 },
    { sprite: 'a_porter', path: [[27.4, 38], [27.4, 32.6], [30.4, 29], [30.4, 23.4]], speed: 22, pause: 1800 },
    { sprite: 'a_woman', path: [[9, 23], [24, 23], [39, 23.2]], speed: 17, pause: 2600 },
    { sprite: 'a_man', path: [[53, 20.8], [48, 20.8], [40, 22.4]], speed: 20, pause: 2400 },
    { sprite: 'a_kid', path: [[13, 23.2], [13.4, 30.6], [19, 31]], speed: 34, pause: 1100 },
    { sprite: 'a_turkey', path: [[12, 23.8], [12.4, 27]], speed: 6, beat: 340, pause: 4200 },
  ],
  rise: CRISE, haze: [150, '#cfe6e4', 0.45], front: [['a_reeds', 250, 668], ['a_reeds', 276, 672], ['c8_willow', 560, 686], ['a_reeds', 600, 670], ['a_reeds', 330, 670]],
  sways: [{ key: 'a_boatA', x: 560, y: 78, to: { x: 760, y: 92 }, ms: 34000 }, { key: 'a_boatB', x: 60, y: 560, to: { x: 330, y: 600 }, ms: 38000 }, { key: 'a_boatC', x: 830, y: 500, to: { x: 812, y: 600 }, ms: 24000 }, { key: 'a_boatA', x: 520, y: 150, to: { x: 700, y: 140 }, ms: 32000, flip: 1 }],
};

// ------------------------------------------------------------ the floating gardens
const MUD = pal('#3c2c2a', '#4c3830', '#5e4638', '#725644'), SHADEWATER = pal('#1f4a46', '#285a52', '#336a5e', '#427c6a', '#5a937a', '#a8d0b0'), PATH = pal('#9a7a56', '#ac8c64', '#be9e74', '#ccb086');
const mudrow = furrow(MUD, 8), glass = water(SHADEWATER, { calm: 0.77 }), trail = earth(PATH), GREENS = [pal('#4a7a3c', '#6a9e4c', '#94c060'), pal('#3a6a4a', '#548a58', '#7cb070'), pal('#7a8a3a', '#a0aa4c', '#c4c468')], FLOWERS = [pal('#f0962a', '#f8b840'), pal('#d8485a', '#f0889a'), pal('#e8c040', '#f8e078')];
const EXTRA = [[48, 354, 208, 380], [248, 354, 376, 380]];
function gardenGround(S) {
  const at = zones(S, 'X*w@'), edge = shoreMap(S), wetAt = (x, y) => at(x, y) === '~' && !EXTRA.some(b => x >= b[0] && x < b[2] && y >= b[1] && y < b[3]);
  return land(S, 'c8_gardenland', {
    at(x, y, n, r, m) {
      if (wetAt(x, y)) {
        for (let k = 1; k < 12; k++) if (y >= k && !wetAt(x, y - k)) return k > 9 ? [30, 52, 50] : (Math.floor(x / 3) + (k >> 1)) % 2 ? pal('#8a6a42')[0] : pal('#6a4c30')[0];   // woven cane sides
        return glass(x, y, n, r, m * 0.8);
      }
      const z = at(x, y); if (z === 'v') return bridge(x, y, n); if (z === '_') return lime(x, y, n, r); if (z === ',') return trail(x, y, n, r, m);
      const ty = y >> 4, bedNo = Math.floor((y - 8) / 48), side = x > 280 ? 1 : 0, ly = y % 16, kind = (bedNo * 2 + side + 6) % 5, u = Math.floor(x / 9), v = Math.floor(y / 8);
      const inside = !wetAt(x - 4, y) && !wetAt(x + 4, y) && !wetAt(x, y - 4) && !wetAt(x, y + 3);
      if (!inside) return trail(x, y, n * 0.7, r, m);
      const d = Math.hypot((x % 9) - 4, (y % 8) - 4 + (u % 2)), h = hash(u, v, 23);
      if (kind === 1 && d < 3.6 && h > 0.1) return d < 1.6 ? FLOWERS[0][r > 0.5 ? 1 : 0] : GREENS[0][d < 2.7 ? 1 : 0];
      if (kind === 3 && d < 3.9 && h > 0.15) return step(GREENS[1], 0.9 - d / 5 + n * 0.2, x, y);
      if (kind === 4 && d < 3.4 && h > 0.2) return r > 0.8 ? FLOWERS[1][0] : GREENS[0][d < 1.8 ? 2 : 1];
      return mudrow(x, y, n, r);
    },
    then(t) { lilies(t, edge, 60, 25, -4, -40); const v = ['#7fb0b0', '#4f8a7a', '#33695a']; volcanoes(t, 0, 270, 40, v); volcanoes(t, 306, 576, 40, v); },
  });
}
export const GARDENS = {
  ground: gardenGround,
  after: S => S.c8.crops.forEach(c => { const b = Math.floor((c.img.y - 8) / 48) * 2 + (c.img.x > 280 ? 1 : 0) + 6; if (b % 5 !== 0 && b % 5 !== 2) c.img.setVisible(false); }),   // corn on some beds, other crops on the rest
  folk: FOLK, art: { ...pick(GOODS, 'a_boatB', 'a_boatA', 'a_produce', 'a_reeds', 'a_jars'), c8_willow: [42, 63, willow], c8_corn: [16, 16, corn(0), { noLine: true }], c8_corn_ripe: [16, 16, corn(1), { noLine: true }], c8_reeds: [26, 33, reeds(0)] },
  set: [['a_produce', 344, 334, 20, 20, 22, 20, { zy: 330 }], ['a_reeds', 30, 120], ['a_reeds', 548, 200], ['a_reeds', 34, 270], ['a_reeds', 552, 330], ['a_reeds', 546, 90]],
  busy: [['a_farmer', 120, 236, 0], ['a_woman', 420, 90, 1], ['a_farmer', 440, 230, 1], ['a_farmer', 90, 318, 0]],
  walks: [{ sprite: 'a_porter', path: [[17.5, 18.6], [17.5, 12], [17.5, 4.6]], speed: 22, pause: 2000 }, { sprite: 'a_woman', path: [[22, 16.6], [27, 16.8]], speed: 14, pause: 3000 }],
  haze: [120, '#c4dcd0', 0.45], front: [['c8_willow', 40, 416], ['a_reeds', 80, 406], ['c8_willow', 236, 424], ['a_reeds', 330, 408], ['c8_willow', 420, 420], ['a_reeds', 460, 406], ['c8_willow', 556, 414]],
  sways: [{ key: 'a_boatB', x: 60, y: 104, to: { x: 236 }, ms: 26000 }, { key: 'a_boatA', x: 500, y: 248, to: { x: 330 }, ms: 28000, flip: 1 }, { key: 'a_boatB', x: 90, y: 352, to: { x: 210 }, ms: 30000 }],
};

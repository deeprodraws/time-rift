// The painted places of chapter 14. Each has its own season.
//   Moscow       deep winter: blue snow, red brick, slush on the roads
//   steppe       late summer: silver feather grass, red poppies, a wide river
//   village      autumn mud: rust birches, stubble, smoke
//   Petersburg   cold rain: wet blue granite, pastel fronts, a steel harbour
//   court        bright spring: clipped green, pale gravel, flower patterns

import { sh, snowCap } from '../../core/paintkit.js';
import { houseRow } from '../../core/town.js';
import { land, pal, slab, cobble, earth, grass, planks, water, furrow, mix, hash, noise, step, fineAt, zones, shoreMap, castersOf, stamp } from '../../core/terrain.js';
import { masonry, bank } from '../../core/height.js';
import { roadMap } from '../../core/land.js';
import { FOLK, GOODS } from './folk.js';

const pick = (...k) => Object.fromEntries(k.flatMap(n => [n, n + '_w']).filter(n => GOODS[n]).map(n => [n, GOODS[n]]));
const tall = (S, no, set) => castersOf(S, S.area.c14.decor.filter(d => !no.test(d[0])), set);
// trees along the back and both sides, painted into the ground. The front row is short enough to look over.
function woods(t, S, keys, front, gaps = () => false) {
  for (let x = -6; x < t.W + 20; x += 19) stamp(t, S, keys[Math.floor(hash(x, 1, 91) * keys.length)], x, 17 + hash(x, 2, 91) * 5, hash(x, 3, 91) > 0.5);
  for (let y = 26; y < t.H; y += 15) for (const x of [2, t.W - 3]) if (!gaps(x, y)) stamp(t, S, keys[Math.floor(hash(x, y, 92) * keys.length)], x + (hash(y, x, 93) - 0.5) * 7, y + 8, hash(y, 4, 91) > 0.5);
  if (front) for (let x = 0; x < t.W; x += 15) front(t, x, t.H - 7);
}
const bush = (dark, mid, lite) => ({ E }, x, y) => { E(dark, x, y + 3, 11, 8); E(mid, x - 1, y, 9, 6); E(lite, x - 3, y - 2, 5, 3); };

// ------------------------------------------------------------ Moscow in the snow
const SNOWED = ['k_woodpile', 'k_well', 'k_cart', 'k_stallA'];
const CAPPED = ['c14_palace', 'c14_iconstand', 'c14_kwall', 'c14_ktower', 'c14_boyarhouse', 'c14_furstall', 'c14_izba', 'c14_izba2'];
export const snowCopies = scene => { CAPPED.forEach(k => { if (scene.textures.exists(k)) snowCap(scene, k, k + '_snow', /wall|tower/.test(k) ? 4 : 8); }); 
  const t = scene.textures.get('c14_boyarhouse_snow'), c = t.getContext && t.getContext();   // timber towers under the two loose spires
  if (c) { const d = c.getImageData(0, 0, t.width, t.height).data, solid = (x, y) => d[(y * t.width + x) * 4 + 3] > 200; for (let x = 0; x < t.width; x++) { let y = 0; while (y < 30 && !solid(x, y)) y++; let e = y; while (e < 40 && solid(x, e)) e++; if (y > 26 || e > 38) continue; for (let q = e; q < t.height && !solid(x, q); q++) { c.fillStyle = (q - e) % 5 === 4 ? '#5e4030' : x % 9 < 6 ? '#96683e' : '#7e5636'; c.fillRect(x, q, 1, 1); } } t.refresh(); }
  for (const k of SNOWED) snowCap(scene, k, k + '_snow', 5); };
const SNOW = pal('#a4b8d8', '#b8c9e4', '#ccdaee', '#dde7f5', '#ecf2fb', '#f8fbff'), SLUSH = pal('#77707c', '#8a828a', '#a0989c', '#b8b2b4', '#d0ced2'), ICE = pal('#86b0c8', '#9cc4d6', '#b4d6e2', '#d0e8ee');
const drift = earth(SNOW, { chip: pal('#ffffff')[0] }), slush = earth(SLUSH, { chip: pal('#eef2f8')[0] }), kstone = cobble(pal('#6e7288', '#7e8296', '#9094a6', '#a4a8b8'), pal('#565a70')[0]);
const MPATHS = [[[368, 250], [368, 176], [280, 176], [96, 180]], [[368, 176], [440, 176], [536, 172], [680, 160]], [[200, 180], [200, 172]], [[344, 176], [344, 164]], [[368, 260], [368, 460]], [[16, 320], [740, 320]], [[152, 440], [220, 420], [368, 400], [460, 452]], [[552, 400], [664, 390], [664, 330]], [[648, 452], [600, 410], [552, 400]], [[256, 330], [256, 400]]];
const OLDSTONE = masonry(pal('#5e6078', '#7c7e94', '#8e90a4', '#a0a2b4', '#b4b6c6')), FROZEN = bank(pal('#4e4a62', '#605c72', '#767084', '#8e8898', '#aaa6b4')), TREADS = pal('#e8eef8', '#b4bccc', '#6a6c84');
// the Kremlin: two walled terraces with a low yard between them. The town lies below the hill.
const MRISE = [
  { on: [[0, 0, 45, 20]], h: 2, look: FROZEN, rough: 5, tread: TREADS, steps: [[21, 24], [15, 16], [41, 42]] },
  { on: [[0, 0, 17, 11]], h: 2, look: OLDSTONE, tread: TREADS, side: [{ at: 'e', rows: [10, 11], w: 2 }] },
  { on: [[27, 0, 45, 11]], h: 2, look: OLDSTONE, tread: TREADS, side: [{ at: 'w', rows: [10, 11], w: 2 }] },
];
function moscow(S) {
  const near = roadMap(S.map.width, S.map.height, MPATHS);
  return land(S, 'c14_moscowland', { rise: MRISE,
    at(x, y, n, r, m) {
      const d = near(x, y) + (n - 0.5) * 11, main = (y > 300 && y < 334) || (Math.abs(x - 368) < 17 && y > 225);
      const ice = Math.hypot((x - 628) / 62, (y - 291) / 10) + (n - 0.5) * 0.15;
      if (ice < 1) return ice > 0.9 ? SNOW[5] : fineAt(x * 0.5, y * 3) > 0.7 ? SNOW[4] : step(ICE, n, x, y);
      if (main && d < 16) { const rut = y > 300 && y < 340 ? Math.abs(Math.abs(y - 320) - 7) : Math.abs(Math.abs(x - 368) - 7); return rut < 2 ? SLUSH[0] : slush(x, y, n * 0.8, r, m); }
      if (y < 240 && d < 8) return n > 0.34 ? kstone(x, y, n, r, m) : SNOW[2];
      if (d < 9) return slush(x, y, n + 0.15, r, m);
      if (d < 12 && r > 0.45) return SNOW[1];
      return drift(x, y, n * 0.8 + 0.06, r, m);
    },
    tall: tall(S, /iconstand|kwall/, MOSCOW.set).concat([[0, 736, 272, 34]]),
    then(t) {
      const { R, E, A } = t;
      for (let i = 0; i < 38; i++) { const x = 20 + hash(i, 1, 21) * 700, y = 30 + hash(i, 2, 21) * 430; if (near(x, y) < 20 || (y > 170 && y < 275) || (y > 330 && y < 376)) continue; const w = 10 + hash(i, 3, 21) * 18; E('#a4b8d8', x + 2, y + 2, w, 3.4); E('#f8fbff', x, y, w, 3); }   // wind-blown drifts
      for (const [ax, ay, bx, by] of [[100, 210, 180, 190], [420, 196, 520, 96], [440, 300, 560, 280], [270, 360, 300, 440], [660, 300, 700, 380]]) for (let k = 0; k < 14; k++) { const u = k / 14; E('#a4b8d8', ax + (bx - ax) * u + (k % 2) * 4, ay + (by - ay) * u, 1.6, 1.1); }   // footprints
      stamp(t, S, 'r_skyline', 360, 58); R('#8fa2c6', 288, 56, 144, 2);
      for (const [x, y] of [[60, 200], [150, 200], [230, 200], [520, 200], [610, 200], [690, 200]]) { E('#2a2036', x, y + 8, 8, 9); R('#2a2036', x - 8, y + 8, 16, 12); for (let a = 0; a < 9; a++) R('#c4c6d4', x + Math.cos(3.14 + a * 0.39) * 9 - 1, y + 8 + Math.sin(3.14 + a * 0.39) * 10 - 1, 3, 3); }   // cellar arches
      for (const [x, y] of [[104, 354], [420, 356], [600, 352], [300, 354]]) for (let i = 0; i < 9; i++) R(i % 3 ? '#e8f2fc' : '#c4dcf0', x + i * 3, y - 14, 2, 4 + hash(i, x, 3) * 9);   // icicles
      woods(t, S, ['r_snowfir'], bush('#8a9cc0', '#d4e0f2', '#ffffff'));
    },
  });
}
export const MOSCOW = {
  ground: moscow, folk: FOLK, flakes: 60, more: SNOWED,
  art: pick('r_kremwall', 'r_bell', 'r_chapel', 'r_skyline', 'r_snowfir', 'r_bare', 'r_sleigh', 'r_furs'),
  rise: MRISE, haze: [130, '#b8c8ea', 0.5], drop: ['c14_birch@4', 'c14_birch@18', 'c14_birch@24', 'c14_birch@42'], walls: [[18, 0, 26, 3], [1, 14, 17, 14], [27, 14, 44, 14]],
  front: [['r_snowfir', 26, 484], ['r_snowfir', 54, 492, { flip: 1 }], ['r_snowfir', 100, 496], ['r_snowfir', 552, 492], ['r_snowfir', 584, 498, { flip: 1 }], ['r_snowfir', 690, 490], ['r_snowfir', 716, 482, { flip: 1 }]],
  swap: { ...Object.fromEntries(CAPPED.map(k => [k, k + '_snow'])), c14_kwall: 'r_kremwall', c14_fir: 'r_snowfir', c14_birch: 'r_bare' },
  set: [['r_bell', 656, 96, 39, 4, 42, 5], ['r_chapel', 90, 98, 4, 4, 6, 5], ['k_well_snow', 376, 104, 23, 6, 23, 6], ['k_woodpile_snow', 336, 228, 20, 13, 21, 13], ['k_stallA_snow', 440, 398, 25, 24, 29, 24], ['r_furs', 616, 392, 37, 23, 39, 24], ['k_cart_snow', 258, 404, 15, 24, 17, 25], ['r_snowfir', 700, 160, 43, 9, 43, 9], ['r_snowfir', 24, 180, 1, 10, 1, 11], ['k_woodpile_snow', 312, 462, 18, 28, 20, 28], ['k_pyre', 392, 200, 24, 12, 24, 12], ['r_bare', 424, 88, 26, 5, 26, 5], ['r_bare', 312, 96, 19, 5, 19, 5], ['r_snowfir', 60, 384, 3, 23, 3, 23], ['r_snowfir', 480, 336, 30, 20, 30, 20], ['r_snowfir', 100, 334, 6, 20, 6, 20]],
  busy: [['r_woman', 452, 412, 1], ['r_logs', 330, 246, 0], ['r_blue', 372, 118, 0]],
  walks: [{ sprite: 'r_sleigh', path: [[4, 18.6], [20, 18.6], [38, 18.6]], speed: 34, beat: 170, pause: 3600 }, { sprite: 'r_blue', path: [[20, 10], [14, 10.2], [8, 10.2]], speed: 17, pause: 2600 }, { sprite: 'r_man', path: [[24, 10.2], [30, 10.2], [38, 9.6]], speed: 17, pause: 2600 }, { sprite: 'r_kid', path: [[37, 17.2], [41.6, 17.2]], speed: 40, beat: 420, pause: 700 }, { sprite: 'r_kid', path: [[42, 17.6], [37.6, 17.5]], speed: 34, beat: 420, pause: 900 }, { sprite: 'r_logs', path: [[22.4, 27], [22.4, 21], [22.4, 11.4]], speed: 20, pause: 2000 }, { sprite: 'k_crow', path: [[7, 2], [9, 2.4]], speed: 5, beat: 800, pause: 4000 }],
  smoke: [[392, 176], [470, 392], [662, 390], [180, 380]], fires: [[392, 192, 30]],
};

// ------------------------------------------------------------ the southern steppe
const FEATHER = pal('#7a7c4c', '#90905a', '#a8a66a', '#c0bc80', '#d6d09c', '#e8e2b8'), LOW = pal('#5a6e3e', '#6c8048', '#829456', '#9caa68'), TRACK = pal('#a47c54', '#b68e62', '#c8a274', '#d8b68a'), BLACKSOIL = pal('#3e302c', '#4e3c34', '#62493c'), RIVER = pal('#2c5f86', '#366f94', '#4783a2', '#6099b0', '#86b6c2', '#d8ecec');
const lowland = grass(LOW, { flowers: pal('#d8402e', '#e8583a', '#8a6ab0'), rare: 0.972 }), track = earth(TRACK), dnieper = water(RIVER, { calm: 0.74 }), plough = furrow(BLACKSOIL, 7, pal('#6a8a3e', '#94ae54'));
const SPATHS = [[[16, 208], [836, 208]], [[144, 208], [144, 410]], [[620, 208], [632, 190]], [[144, 330], [230, 330], [340, 330]], [[560, 200], [560, 160]], [[680, 160], [660, 200]], [[80, 170], [100, 208]], [[656, 214], [664, 290], [740, 296]], [[336, 214], [336, 128], [330, 80]], [[560, 160], [640, 76]]];
const LOESS = bank(pal('#6e4a38', '#865c42', '#9e7450', '#b48c62', '#ceaa7c')), PLANKS = pal('#c89a68', '#a07448', '#5c3c2c');
// high plain, with hills on it, and a river valley cut below
const SRISE = [
  { on: [[0, 0, 63, 14], [25, 0, 38, 18], [50, 0, 63, 17]], h: 2, look: LOESS, rough: 7, tread: PLANKS, steps: [[7, 10], [20, 21], [40, 42]] },
  { on: [[11, 0, 27, 5]], h: 2, look: LOESS, rough: 6, tread: PLANKS, steps: [[20, 21]] },
  { on: [[12, 0, 18, 2]], h: 1, look: LOESS, rough: 4, tread: PLANKS, steps: [[16, 17]] },
  { on: [[41, 0, 63, 4]], h: 2, look: LOESS, rough: 6, tread: PLANKS, side: [{ at: 'w', rows: [3, 4], w: 2 }] },
];
function steppeGround(S) {
  const near = roadMap(S.map.width, S.map.height, SPATHS), edge = shoreMap(S), W = S.map.width;
  return land(S, 'c14_steppeland', { rise: SRISE,
    at(x, y, n, r, m) {
      const e = edge(x, y) + (n - 0.5) * 16 + (noise(x, y, 30, 8) - 0.5) * 10 + 1;
      if (e < 0 && y > 280) { if (e > -1.5) return [226, 238, 232]; if (e > -12) return mix(dnieper(x, y, n, r, m), TRACK[2], 0.4 + e * 0.03); return dnieper(x, y, n, r, m); }
      if (e < 14 && y > 270 && x > 560) return earth(pal('#d0b88c', '#dec89c', '#ead8b0'))(x, y, n, r, m);
      if (x > 212 && x < 338 && y > 336 && y < 392 && Math.abs(noise(x, y, 9, 3) - 0.5) < 0.42) return plough(x, y, n, r);
      const d = near(x, y) + (n - 0.5) * 12;
      if (d < 13) return d > 4 && d < 7 ? TRACK[0] : track(x, y, n, r, m); if (d < 17 && r > 0.4) return LOW[1];
      if (x > W - 74 - (n - 0.5) * 24 && y < 300) return step(pal('#6a7486', '#7e8898', '#98a0ac', '#b4bac0'), noise(x, y, 14, 5) * 0.7 + n * 0.3, x, y);
      if (m * 0.8 + n * 0.25 > 0.62) return lowland(x, y, n, r, m);
      const wind = fineAt(x * 0.34 + y * 0.7, y * 1.5), blade = hash(x, Math.floor(y / 4), 31);   // combed by the wind
      return blade > 0.95 ? FEATHER[5] : step(FEATHER, wind * 0.85 + (n - 0.5) * 0.25 + 0.02, x, y);
    },
    tall: tall(S, /grass|kurgan|post|fire/, STEPPE.set),
    dim: (x, y) => y < 18 ? 0.12 : 0,
    then(t) {
      const { R, E, A } = t;
      for (let i = 0; i < 90; i++) { const x = 20 + hash(i, 1, 51) * 920, y = 24 + hash(i, 2, 51) * 380; if (near(x, y) < 18 || edge(x, y) < 18 || (x > 200 && x < 350 && y > 325)) continue; for (let k = 0; k < 7; k++) { const h = 6 + (k % 3) * 3; for (let j = 0; j < h; j++) R(j > h - 4 ? '#f2ecd2' : '#8c8c56', x + k * 1.5 + (j / h) ** 2 * 5, y - j); } }
      for (let i = 0; i < 9; i++) { const x = 40 + hash(i, 4, 51) * 560, y = 40 + hash(i, 5, 51) * 340; if (near(x, y) < 24) continue; for (let k = 0; k < 12; k++) { const a = x + (hash(i, k, 52) - 0.5) * 46, b = y + (hash(k, i, 53) - 0.5) * 20; R('#5a6e3e', a, b, 1, 3); R('#d8402e', a - 1, b - 2, 3, 2); R('#f08060', a - 1, b - 2); } }   // poppies
      for (let y = 20; y < 416; y += 13) { const k = hash(y, 1, 3) * 5; E('#5e6450', 4 + k, y + 5, 12, 8); E('#98a078', 2 + k, y + 2, 9, 5); }
      for (let x = 0; x < W; x += 15) { if (x > 112 && x < 172) continue; const k = hash(x, 1, 4) * 4; if (x < 580) { E('#5e6450', x, 410 + k, 12, 8); E('#a8ac80', x - 1, 407 + k, 9, 5); } E('#6a745a', x, 6 + k, 13, 9); E('#a4aa7c', x - 1, 3 + k, 10, 6); }
    },
  });
}
export const STEPPE = {
  ground: steppeGround, folk: FOLK, art: pick('c14_urals', 'r_reeds', 'r_pavilion', 'r_tower', 'r_cabin', 'r_horse', 'r_grey', 'r_furs', 'c14_grass', 'r_fir'),
  rise: SRISE, haze: [120, '#efe2c4', 0.45],
  front: [['r_reeds', 40, 440], ['r_reeds', 260, 446, { flip: 1 }], ['r_reeds', 470, 442], ['r_reeds', 700, 448, { flip: 1 }], ['r_reeds', 960, 444]],
  set: [['r_pavilion', 112, 142, 5, 7, 8, 8], ['r_tower', 472, 142, 28, 8, 30, 8], ['r_cabin', 280, 318, 15, 18, 18, 19], ['k_woodpile', 330, 316, 20, 19, 21, 19], ['k_upboat', 688, 302, 42, 18, 44, 18], ['k_racks', 752, 302, 46, 18, 48, 18], ['r_furs', 660, 112, 40, 6, 42, 6], ['k_cart', 60, 318, 3, 19, 4, 19], ['k_basket', 652, 176], ['r_fir', 890, 236, 55, 14, 55, 14], ['r_fir', 934, 270, 58, 16, 58, 16], ['r_fir', 830, 70, 51, 4, 51, 4], ['r_fir', 944, 92, 58, 5, 58, 5], ['r_fir', 204, 78, 12, 4, 12, 4], ['r_fir', 224, 88, 13, 5, 13, 5], ['r_fir', 186, 92, 11, 5, 11, 5], ['r_fir', 452, 84, 28, 4, 28, 4], ['r_fir', 470, 94, 29, 5, 29, 5], ['r_fir', 24, 300, 1, 18, 1, 18], ['r_fir', 44, 290, 2, 17, 2, 17], ['r_fir', 380, 372, 23, 22, 23, 22], ['r_fir', 404, 384, 25, 23, 25, 23], ['k_barge', 780, 366], ['k_rowboat', 660, 376]],
  busy: [['r_cossack', 96, 156, 0], ['r_farmer', 256, 344, 0], ['r_farmer', 312, 368, 1], ['r_logs', 318, 330, 0], ['k_fisher', 726, 302, 0]],
  walks: [{ sprite: 'r_horse', path: [[23, 8.4], [26, 9.2], [23, 10]], speed: 12, beat: 260, pause: 3800 }, { sprite: 'r_grey', path: [[37, 5], [33, 4]], speed: 10, beat: 280, pause: 4600 }, { sprite: 'r_cossack', path: [[47, 14.4], [33, 14.6]], speed: 20, pause: 2800 }, { sprite: 'k_sheep', path: [[27, 14.6], [30, 15.2]], speed: 7, beat: 380, pause: 4800 }, { sprite: 'k_sheep', path: [[31, 17], [28, 17.6]], speed: 6, beat: 380, pause: 5600 }],
  sways: [{ key: 'k_skiff', x: 930, y: 384, to: { x: 850, y: 376 }, ms: 24000 }], smoke: [[632, 180], [280, 266]],
};

// ------------------------------------------------------------ the serf village
const FALL = pal('#5e5c38', '#70693c', '#847844', '#988850', '#ae9c60'), ROADMUD = pal('#4c3c34', '#5c483c', '#6e5646', '#806652', '#947a62'), STUB = pal('#8a6a34', '#a5823f', '#bf9b4e', '#d6b464', '#e8cc80'), LAWN = pal('#4a6a3c', '#5a7c46', '#6c9050', '#84a460');
const meadow = grass(FALL), road = earth(ROADMUD, { chip: pal('#b89a7c')[0] }), neat = grass(LAWN), drive = earth(pal('#b8a07c', '#c8b28c', '#d6c29e', '#e2d2b2'));
const VPATHS = [[[368, 0], [368, 460]], [[0, 240], [736, 240]], [[88, 168], [88, 230]], [[184, 180], [240, 200], [368, 206]], [[600, 180], [600, 230]], [[448, 180], [420, 200], [368, 206]], [[504, 360], [470, 300], [368, 262]], [[488, 460], [420, 448], [368, 430]], [[648, 460], [560, 400], [504, 372]], [[424, 288], [392, 262]]];
const CLAY = bank(pal('#3e302c', '#54423a', '#6a5446', '#826a56', '#9c846c')), FIELDSTONE = masonry(pal('#4c4a44', '#6e6a60', '#827c70', '#969082', '#aaa494'), 11, 7), LOGSTEP = pal('#b08a62', '#8a6848', '#4a3628');
// the landlord above everyone, the church on its knoll, the serfs' field lowest of all
const VRISE = [
  { on: [[0, 0, 37, 16], [38, 0, 45, 18]], h: 1, look: CLAY, rough: 3, tread: LOGSTEP, steps: [[21, 24], [10, 12], [34, 35], [40, 41]] },
  { on: [[0, 0, 8, 11]], h: 2, look: CLAY, rough: 5, tread: LOGSTEP, steps: [[4, 6]] },
  { on: [[32, 0, 45, 11]], h: 2, look: FIELDSTONE, tread: pal('#d8d0bc', '#aca490', '#5c564c'), steps: [[36, 38]] },
];
const POND = [476, 58, 50, 21];
function villageGround(S) {
  const near = roadMap(S.map.width, S.map.height, VPATHS), brook = water(pal('#3a4a50', '#46585c', '#566a6a', '#6e8280', '#a8b8b0'));
  return land(S, 'c14_villageland', { rise: VRISE,
    at(x, y, n, r, m) {
      if (x > 32 && x < 304 && y > 288 && y < 448) { const f = (y + Math.round(fineAt(x, y) * 3)) % 6; return f === 0 ? ROADMUD[1] : (x * 5 + f * 3) % 7 < 2 && f < 4 ? STUB[4] : step(STUB, n * 0.8 + (f < 3 ? 0.15 : -0.1), x, y); }
      const q = Math.hypot((x - POND[0]) / POND[2], (y - POND[1]) / POND[3]) + (n - 0.5) * 0.25; if (q < 0.9) return brook(x, y, n, r, m); if (q < 1.12) return road(x, y, n * 0.6, r, m);
      if (x > 518 && x < 716 && y > 92 && y < 212) { if (y > 158 && (Math.abs(x - 600) < 20 || y > 184)) return drive(x, y, n, r, m); if (y > 162 && y < 184 && x > 528 && x < 700) { if (y < 165 || y > 180 || Math.abs(x - 600) < 23) return pal('#2f5a38', '#457a48')[r > 0.5 ? 1 : 0]; return hash(x >> 1, y >> 1, 9) > 0.55 ? pal('#d85a4a', '#e8b84a', '#c87aa0')[(x >> 4) % 3] : neat(x, y, n * 0.5, r, m); } return neat(x, y, n, r, m); }   // the landlord keeps a neat garden
      for (const [a, b, c, d] of [[214, 128, 236, 176], [120, 184, 232, 212], [400, 186, 440, 212]]) if (x > a && x < c && y > b && y < d) return furrow(ROADMUD, 8, pal('#6a8a4e', '#8aa862', '#b0c484'))(x, y, n, r);   // cabbages
      const d = near(x, y) + (n - 0.5) * 13, wide = x > 340 && x < 396 || y > 218 && y < 262;
      if (d < (wide ? 16 : 8)) { const rut = wide && d > 5 && d < 8; if (rut && n < 0.42) return [112, 122, 130]; return road(x, y, rut ? n * 0.5 : n, r, m); }
      if (d < (wide ? 20 : 11) && r > 0.4) return ROADMUD[3];
      return meadow(x, y, n, r, m);
    },
    tall: tall(S, /fence|stook/, VILLAGE.set),
    then(t) {
      const { R, E, A } = t;
      for (let i = 0; i < 420; i++) { const c = [[48, 64], [328, 72], [408, 72], [696, 72], [700, 300], [20, 200], [716, 420]][i % 7], a = hash(i, 1, 61) * 6.3, q = Math.sqrt(hash(i, 2, 61)) * 46, x = c[0] + Math.cos(a) * q, y = c[1] + Math.sin(a) * q * 0.6; R(['#d07a30', '#e8a23c', '#b0522a', '#f0c050'][i % 4], x, y, 2, 1); }   // fallen leaves
      for (const [x, y] of [[250, 250], [560, 234], [372, 330], [366, 100], [640, 250]]) { E('#4a5258', x, y, 12, 3.6); E('#8a989e', x - 2, y - 1, 7, 1.6); }
      woods(t, S, ['r_fall', 'r_fall2', 'r_fir', 'r_fall'], bush('#5a3a24', '#a8602c', '#e0a040'), (x, y) => (x > 400 && y > 205 && y < 275));
      for (let y = 0; y < 18; y++) for (let x = 350; x < 386; x++) if (hash(x, y, 7) > 0.35) R('#6e5646', x, y);
    },
  });
}
export const VILLAGE = {
  ground: villageGround, folk: FOLK, art: pick('r_fall', 'r_fall2', 'r_fir', 'r_cow', 'r_goose', 'r_horse', 'c14_field'),
  swap: { c14_birch: 'r_fall' }, rise: VRISE, haze: [120, '#d8c8b0', 0.4], drop: [3, 6, 9, 12, 15, 18].map(x => 'c14_fence@' + x),
  front: [['r_fall', 40, 500], ['r_fall2', 70, 508, { flip: 1 }], ['r_fall', 330, 506], ['r_fir', 404, 500], ['r_fall2', 560, 508], ['r_fall', 690, 500, { flip: 1 }], ['r_fir', 720, 494]],
  set: [['k_woodpile', 240, 178, 14, 10, 15, 10, { zy: 176 }], ['k_woodpile', 540, 430, 33, 26, 34, 26], ['k_cart', 440, 354, 26, 21, 28, 21], ['r_fall2', 260, 72, 16, 4, 16, 4], ['r_fall', 560, 58, 34, 3, 35, 3], ['k_stone', 38, 184, 2, 11, 2, 11], ['k_stone', 116, 116, 7, 6, 7, 6], ['k_grave', 128, 140, 8, 7, 8, 8], ['k_hedge', 700, 206, 42, 11, 44, 11], ['c14_fence', 56, 273], ['c14_fence', 104, 273], ['c14_fence', 136, 273], ['c14_fence', 236, 273], ['c14_fence', 284, 273]],
  walls: [[27, 2, 32, 4]],
  busy: [['r_farmer', 60, 330, 0], ['r_farmer', 220, 372, 1], ['r_blue', 226, 200, 0], ['r_logs', 566, 412, 1], ['r_woman', 440, 98, 1]],
  walks: [{ sprite: 'r_goose', path: [[27.4, 6], [31, 5.8]], speed: 7, beat: 320, pause: 3000 }, { sprite: 'r_goose', path: [[29, 6.6], [32, 7]], speed: 7, beat: 320, pause: 4200 }, { sprite: 'r_cow', path: [[42.6, 17.6], [39.6, 17]], speed: 6, beat: 460, pause: 5600 }, { sprite: 'r_woman', path: [[26, 15], [12, 14.8], [11, 12.6]], speed: 15, pause: 3000 }, { sprite: 'r_kid', path: [[27, 12.6], [31, 13], [30, 16]], speed: 33, pause: 1000 }, { sprite: 'r_logs', path: [[33, 23], [36, 24.4], [38.6, 21.6]], speed: 17, pause: 2600 }, { sprite: 'k_crow', path: [[4, 25], [8, 23.4]], speed: 5, beat: 700, pause: 3600 }],
  smoke: [[204, 98], [298, 98], [474, 98], [512, 370], [672, 370]],
};

// ------------------------------------------------------------ St. Petersburg in the rain
const GRAN = pal('#66707e', '#747f8d', '#848f9c', '#96a1ac', '#abb5be'), NEVA = pal('#2a3f54', '#344c62', '#425c72', '#567084', '#728c9c', '#c4d4dc'), WETMUD = pal('#5a5048', '#6c6056', '#7e7064', '#928476');
const granite = slab(GRAN, 24, 15, pal('#4e5866')[0]), neva = water(NEVA, { calm: 0.73 }), avenue = cobble(pal('#566070', '#64707e', '#74808e', '#8a96a2'), pal('#424c5a')[0]), wetmud = earth(WETMUD);
const FRONTS = [[104, '#d8b868'], [232, '#c88870'], [360, '#d8b050'], [488, '#b8b0b0'], [616, '#90acc8'], [728, '#d8b868']];
const QUAY = masonry(pal('#3e4856', '#5c6674', '#6c7684', '#7c8692', '#909aa4'), 20, 9), GRANSTEP = pal('#b4bec8', '#8a96a2', '#48525e');
// the city stands on a granite terrace, the shipyard works below it
const PRISE = [{ on: [[0, 0, 49, 14], [36, 0, 49, 15]], h: 2, look: QUAY, tread: GRANSTEP, steps: [[2, 3], [27, 30], [40, 41]] }];
function petersGround(S) {
  const muddy = (x, y, a, b, c, d) => Math.min(x - a, c - x, y - b, d - y) / 26;   // 0 at the edge of a yard, more inside
  const pool = (x, y) => fineAt(x * 0.55 + 90, y * 1.3 + 20);
  return land(S, 'c14_petersland', { rise: PRISE,
    at(x, y, n, r, m) {
      if (y >= 368) return neva(x, y, n, r, m);
      if (y >= 340) { if (y < 343) return [190, 200, 208]; const f = slab(GRAN, 30, 9, pal('#3c4654')[0])(x, y - 3, n, r); return mix(f, [24, 32, 50], 0.2 + (y - 343) * 0.014); }
      const lane = y > 150 && y < 196, ym = Math.max(muddy(x, y, 40, 256, 330, 346), muddy(x, y, 500, 262, 690, 344)), yard = ym > 0;
      let c = yard && ym + (n - 0.5) * 1.7 + (r - 0.5) * 0.12 > 0.3 ? wetmud(x, y, n, r, m) : lane ? (y < 153 || y > 193 ? GRAN[4] : avenue(x, y, n, r, m)) : granite(x, y, n, r);
      // the wet stone mirrors the house fronts and the pale sky
      if (y > 112 && y < 176) for (const [fx, col] of FRONTS) { const d = Math.abs(x - fx + Math.sin(y / 3) * 1.5); if (d < 42) { const v = pal(col)[0]; c = mix(c, v, 0.26 * (1 - (y - 112) / 64) * (fineAt(x * 1.4, y * 0.3) > 0.42 ? 1 : 0.3)); } }
      const p = pool(x, y); if (!yard && p > 0.66) c = p < 0.675 ? mix(c, [40, 48, 66], 0.35) : mix(c, y < 200 ? [168, 182, 194] : [150, 170, 188], 0.55);
      return c;
    },
    tall: tall(S, /timber|anchor/, PETERSBURG.set.slice(1)), dim: (x, y) => 0.05,
    then(t) {
      const { R, E, A, W } = t;
      for (const x of [230, 330, 540]) { R('#1c2430', x - 9, 251, 18, 19); E('#1c2430', x, 251, 9, 9); for (let a = 0; a < 9; a++) R('#a4aeb8', x + Math.cos(3.14 + a * 0.39) * 10 - 1, 251 + Math.sin(3.14 + a * 0.39) * 11 - 1, 3, 3); for (let i = 0; i < 4; i++) R('#4a5664', x - 7 + i * 4, 244, 1, 26); }   // store vaults in the terrace
      for (let x = 44; x < 780; x += 3) if (!(x > 430 && x < 498) && !(x > 636 && x < 676)) R(x % 12 === 8 ? '#dfe6ec' : '#26303c', x, (x < 576 ? 233 : 249), x % 12 === 8 ? 1 : 3, x % 12 === 8 ? 6 : 1);
      for (let x = 24; x < W; x += 48) { R('#3a4452', x, 330, 5, 12); R('#8a96a2', x, 330, 2, 11); R('#b4bec6', x - 1, 328, 7, 3); if (x + 48 < W) { for (let k = 0; k < 44; k++) R('#2e3642', x + 5 + k, 333 + Math.sin(k / 43 * 3.14) * 3, 1, 2); } }   // chains along the embankment
      for (let i = 0; i < 50; i++) { const x = hash(i, 1, 71) * W, y = 374 + hash(i, 2, 71) * 100; A('#c4d4dc', 0.35, x - 3, y, 7, 1); A('#c4d4dc', 0.5, x - 1, y - 1, 3, 1); }   // rain rings
      for (const x of [0, W - 16]) for (let y = 16; y < 352; y += 8) { if (y >= 158 && y < 194) continue; const c = sh('#8a94a2', hash(y, x, 5) - 0.4); R(sh(c, -1.6), x, y, 16, 8); R(c, x + 1, y, 14, 7); R(sh(c, 0.8), x + 1, y, 14, 1); }
    },
  });
}
const PETROW = p => houseRow(p, 800, 40, { seed: 12, cols: ['#d8bc78', '#c89484', '#a8bccc', '#c8ccc0', '#d8a878', '#b0c0a8'], roofs: ['#4a5a6a', '#56606c', '#5a4a52'], shuts: ['#e8e4dc', '#d8d4cc'] });
export const PETERSBURG = {
  ground: petersGround, folk: FOLK, art: { ...pick('r_scaffold', 'r_driver', 'r_frigate', 'r_carriage'), c14_petrow: [800, 40, PETROW] },
  set: [['c14_petrow', 400, 38, 1, 1, 48, 1], ['r_scaffold', 744, 256, 44, 13, 48, 15], ['r_driver', 584, 304, 35, 17, 37, 18], ['k_marble', 540, 316, 32, 19, 34, 19, { zy: 316 }], ['k_marble', 690, 334, 41, 20, 44, 20], ['k_cargo', 756, 320, 46, 18, 48, 19], ['k_timber', 320, 330, 18, 20, 21, 20], ['k_tar', 52, 330, 2, 19, 3, 20], ['k_saw', 266, 290, 16, 17, 17, 17],
    ['k_lamp', 72, 144, 4, 8, 4, 8], ['k_lamp', 168, 144, 10, 8, 10, 8], ['k_lamp', 296, 144, 18, 8, 18, 8], ['k_lamp', 424, 144, 26, 8, 26, 8], ['k_lamp', 552, 144, 34, 8, 34, 8], ['k_lamp', 680, 144, 42, 8, 42, 8], ['k_barge', 200, 410], ['k_rowboat', 420, 440], ['k_barge', 90, 456, { flip: 1 }]],
  rise: PRISE, haze: [120, '#a8b8c8', 0.45],
  lamps: [72, 168, 296, 424, 552, 680].map(x => [x, 111, { drop: 32, r: 44, a: 0.24 }]),
  busy: [['r_builder', 560, 292, 0], ['r_builder', 610, 296, 1], ['r_builder', 700, 250, 0], ['r_sailor', 250, 328, 1], ['r_builder', 288, 296, 1]],
  walks: [{ sprite: 'r_carriage', path: [[4, 11], [30, 11], [45, 11]], speed: 38, beat: 160, pause: 4200 }, { sprite: 'r_dame', path: [[25, 7.6], [33, 7.6]], speed: 14, pause: 3000 }, { sprite: 'r_gent', path: [[16, 7.8], [9, 7.8], [3, 9]], speed: 16, pause: 2600 }, { sprite: 'r_sailor', path: [[30, 19], [28, 17], [28, 13.4]], speed: 21, pause: 1900 }, { sprite: 'r_kid', path: [[37, 12.8], [43, 13.4], [38, 8]], speed: 33, pause: 1000 }],
  sways: [{ key: 'r_frigate', x: 520, y: 476, to: { x: 660 }, ms: 36000 }, { key: 'k_skiff', x: 330, y: 400, to: { x: 270, y: 412 }, ms: 20000 }], smoke: [[52, 296, 0x6a6a74]], fires: [[46, 324, 20]],
};

// ------------------------------------------------------------ Catherine's garden
const TURF = pal('#3f7a3c', '#4c8a42', '#5b9a4a', '#6eac54', '#88c066'), GRAVEL = pal('#cdb994', '#dac8a6', '#e6d6b8', '#f0e4cc'), BOX = pal('#24503a', '#2f6242', '#3f784a', '#588f56');
const turf = grass(TURF), gravel = earth(GRAVEL, { chip: pal('#fbf4e4')[0] }), box = grass(BOX), BLOOM = [pal('#d8405a', '#f08a9a'), pal('#f0b030', '#f8d868'), pal('#8a5ac0', '#b48ae0'), pal('#f4f0f4', '#ffffff')];
const BEDS = [[48, 48, 192, 112], [544, 48, 688, 112], [48, 326, 192, 392], [544, 326, 688, 392]];
const MARBLE = masonry(pal('#a89a84', '#cbbda4', '#d8ccb6', '#e4dac6', '#efe7d6'), 18, 8), MSTEP = pal('#fbf5e8', '#d8ccb4', '#8a7c68');
// three garden terraces stepping down from the palace, with a cascade in the middle
const CRISE = [
  { on: [[0, 0, 45, 17]], h: 2, look: MARBLE, tread: MSTEP, steps: [[18, 20], [25, 27], [5, 6], [39, 40]] },
  { on: [[0, 0, 45, 12]], h: 1, look: MARBLE, tread: MSTEP, steps: [[20, 25], [8, 9], [37, 38]] },
];
function courtGround(S) {
  const at = zones(S);
  return land(S, 'c14_courtland', { rise: CRISE,
    at(x, y, n, r, m) {
      for (let k = 0; k < 4; k++) {   // each bed is a pattern of clipped box and flowers on gravel
        const [a, b, c, d] = BEDS[k]; if (x < a - 6 || x >= c + 6 || y < b - 6 || y >= d + 6) continue;
        const e = Math.min(x - a + 6, c + 5 - x, y - b + 6, d + 5 - y); if (e < 2) return GRAVEL[0]; if (e < 7) return gravel(x, y, n, r, m); if (e < 11) return box(x, y, n, r, m);
        const u = Math.abs(x - (a + c) / 2), v = Math.abs(y - (b + d) / 2), q = Math.hypot(u, v), w = Math.sin(u / 9 + Math.cos(v / 7) * 1.6) * 9 + v;
        if (q < 15) return q < 4 ? BLOOM[3][0] : q < 9 ? BLOOM[(k + 1) % 4][r > 0.5 ? 1 : 0] : q < 12 ? box(x, y, n, r, m) : gravel(x, y, n, r, m);
        const g = ((w % 20) + 20) % 20; if (g < 3) return box(x, y, n, r, m); if (g > 7 && g < 16 && u > 18) return r > 0.2 ? BLOOM[(k + (w > 20 ? 1 : 0)) % 4][n > 0.5 ? 1 : 0] : TURF[1]; return gravel(x, y, n, r, m);
      }
      const z = at(x, y), pathEdge = z === '_' && (at(x - 3, y) !== '_' || at(x + 3, y) !== '_' || at(x, y - 3) !== '_' || at(x, y + 3) !== '_');
      if (z === '_') return pathEdge ? pal('#b0a08a')[0] : gravel(x, y, n, r, m);
      if (y > 144 && y < 162 && x > 236 && x < 516) return gravel(x, y, n, r, m);
      if (Math.abs(Math.hypot(x - 368, (y - 340) * 1.15) - 78) < 7 && y > 318 || y > 318 && y < 334 && x > 288 && x < 448) return gravel(x, y, n, r, m);
      if (Math.hypot(x - 368, (y - 340) * 1.15) < 52 && y > 318) return gravel(x, y, n, r, m);
      const stripe = Math.floor((x + y) / 22) % 2; return turf(x, y, n * 0.8 + (stripe ? 0.16 : 0), r, m);   // mown in bands
    },
    tall: tall(S, /cage|fountain/, COURT.set),
    then(t) {
      const { R, E, A, W, H } = t;
      const hedge = (x, y, w, h) => { R('#1c4030', x, y, w, h); for (let i = 0; i < w; i += 2) for (let j = 0; j < h - 6; j += 2) R(['#2f6242', '#3f784a', '#588f56'][Math.floor(hash(x + i, y + j, 8) * 3)], x + i, y + j, 2, 2); R('#7ab06a', x, y, w, 1); A('#1a0c2a', 0.25, x + 2, y + h, w, 4); };
      hedge(0, 0, W, 22); for (let y = 0; y < H; y += 20) for (const x of [0, W - 15]) { if (!x && y > 205 && y < 256) continue; hedge(x, y, 15, 20); }
      for (let x = 0; x < W; x += 40) hedge(x, 462, 40, 18);
      for (const [y, gaps] of [[286, [[288, 336], [400, 448], [80, 112], [624, 656]]], [206, [[320, 416], [128, 160], [592, 624]]]]) for (let x = 16; x < W - 16; x += 1) { if (gaps.some(g => x >= g[0] - 3 && x < g[1] + 3)) continue; R('#fbf5e8', x, y - 9, 1, 2); if (x % 5 < 2) R(x % 5 ? '#c4b69c' : '#efe7d6', x, y - 7, 1, 7); R('#d8ccb4', x, y, 1, 2); if (x % 48 === 0) { R('#efe7d6', x - 2, y - 12, 6, 14); R('#a89a84', x + 3, y - 12, 1, 14); E('#d8604a', x + 1, y - 14, 4, 3); E('#3f784a', x, y - 12, 4, 2); } }   // balustrades with flower urns
      for (let i = 0; i < 6; i++) { const a = 14 + i * 2.4, y = 284 + i * 6; R('#efe7d6', 368 - a - 2, y, a * 2 + 4, 6); R('#4a90b0', 368 - a, y, a * 2, 5); for (let x = -a; x < a; x += 1) if (hash(Math.round(x), i, 5) > 0.35) R(hash(Math.round(x), i, 6) > 0.5 ? '#e8f6fa' : '#9cd0e0', 368 + x, y, 1, 4); R('#c4b69c', 368 - a - 2, y + 5, a * 2 + 4, 1); }   // the cascade
      E('#d8ccb4', 368, 332, 40, 13); E('#efe7d6', 368, 330, 39, 12); E('#3f86a8', 368, 331, 35, 9); E('#7cc0d4', 362, 329, 20, 4); for (let i = 0; i < 16; i++) R('#eaf8fc', 350 + hash(i, 1, 4) * 36, 322 + hash(i, 2, 4) * 6, 3, 1);
      for (let i = 0; i < 80; i++) { const a = [[70, 170], [650, 170], [250, 420], [500, 420], [280, 180], [460, 180]][i % 6], x = a[0] + (hash(i, 1, 81) - 0.5) * 80, y = a[1] + (hash(i, 2, 81) - 0.5) * 34; R(['#f4a8b8', '#ffffff', '#f8d868'][i % 3], x, y, 1 + (i % 2), 1); }
    },
  });
}
const ring = [[20, 10], [25, 10], [20, 16], [25, 16], [20, 23], [25, 23], [20, 27], [25, 27]];
export const COURT = {
  ground: courtGround, folk: FOLK, art: pick('r_tub', 'r_cone', 'r_rotunda', 'r_glass', 'r_peacock', 'r_carriage'),
  swap: { c14_fir: 'r_cone' }, rise: CRISE, haze: [110, '#dceaf4', 0.4], drop: ['c14_fountain@23'], walls: [[20, 19, 25, 21]],
  front: [['r_cone', 40, 500], ['k_hedge', 90, 486], ['r_cone', 250, 506], ['k_hedge', 300, 488], ['k_hedge', 450, 488], ['r_cone', 500, 506], ['r_cone', 700, 500], ['k_hedge', 650, 486]],
  set: [['r_rotunda', 104, 172, 4, 8, 8, 10], ['r_glass', 632, 168, 36, 8, 42, 10], ...ring.map(([x, y]) => ['r_tub', x * 16 + (x === 20 ? 4 : 12), y * 16 + 16, x, y, x, y]), ['k_hedge', 232, 176, 13, 10, 15, 10], ['k_hedge', 500, 176, 30, 10, 32, 10], ['k_roses', 264, 376, 16, 23, 16, 23], ['k_roses', 488, 376, 30, 23, 30, 23], ['k_hedge', 250, 452, 14, 27, 16, 27], ['k_hedge', 480, 452, 29, 27, 31, 27], ['r_cone', 168, 286, 10, 17, 10, 17], ['r_cone', 584, 286, 36, 17, 36, 17]],
  busy: [['r_gardener', 256, 188, 1], ['r_gardener', 208, 366, 1], ['r_gardener', 528, 366, 0], ['r_gent', 312, 380, 0]],
  walks: [{ sprite: 'r_carriage', path: [[4, 15.2], [17, 15.2]], speed: 22, beat: 220, pause: 6000 }, { sprite: 'r_dame', path: [[30, 15], [42, 14.8]], speed: 14, pause: 2800 }, { sprite: 'r_gent', path: [[27, 9.4], [34, 9.4]], speed: 15, pause: 3000 }, { sprite: 'r_peacock', path: [[27, 24], [32, 24.4]], speed: 8, beat: 380, pause: 4600 }, { sprite: 'r_peacock', path: [[12.6, 11.4], [17, 11]], speed: 8, beat: 380, pause: 5200 }],
};
export const WORLDS = { moscow: MOSCOW, steppe: STEPPE, village: VILLAGE, petersburg: PETERSBURG, court: COURT };

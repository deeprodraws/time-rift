// Hawaii: green ridges and a smoking mountain, a waterfall whose stream feeds the taro ponds,
// red earth, black lava walls, and a warm blue lagoon behind its reef.

import { sh } from '../../core/paintkit.js';
import { tree, leaves } from '../../core/town.js';
import { bank, masonry } from '../../core/height.js';
import { land, pal, dirt, earth, grass, water, furrow, mix, inBox, hash, noise, step, fineAt } from '../../core/terrain.js';
import { roadMap } from '../../core/land.js';

const GREEN = pal('#3c6a34', '#4c7c3a', '#5f9044', '#78a650', '#94ba62'), FOREST = pal('#1f4630', '#2a5636', '#38683c', '#4a7c44', '#62924e'), RED = pal('#8a4a34', '#9c583c', '#ae6848', '#c07a56', '#d08e68'), SAND = pal('#dcc490', '#e8d2a0', '#f0deb2', '#f8eac8');
const LAGOON = pal('#1c6f94', '#2488a4', '#34a4b4', '#54bec0', '#84d4c8', '#d8f6ec'), POND = pal('#3a5a4e', '#456a58', '#527a64'), LEAF = pal('#3f7a3a', '#5f9e4a', '#8cc464'), SOIL = pal('#5e3628', '#744636', '#8a5642');
const turf = grass(GREEN, { flowers: pal('#f4f0dc', '#f0b84a', '#e8607a'), rare: 0.992 }), fern = grass(FOREST, { flowers: pal('#d8503a', '#8ac060') }), clay = dirt(RED), sand = earth(SAND, { chip: pal('#fff8e8')[0] }), rows = furrow(SOIL, 8, LEAF), lag = water(LAGOON, { calm: 0.76, lift: (x, y) => Math.max(-0.25, 0.42 - (y - 384) / 130) });
const ROADS = [[[50, 304], [130, 268], [260, 262], [330, 256], [430, 252], [560, 256]], [[326, 246], [296, 300], [296, 360]], [[430, 252], [470, 310], [452, 352]], [[330, 256], [262, 214], [256, 146], [470, 140], [630, 152], [630, 200]], [[416, 146], [416, 250]], [[130, 268], [196, 310], [208, 360]]];
const TARO = [64, 192, 176, 256], BEDS = [480, 192, 608, 256];
const RIDGE = [];   // height of three mountain ranges
const peak = (x, k) => { const c = [[210, 480, 640], [90, 330, 570], [20, 250, 420, 640]][k], h = [96, 78, 56][k]; let t = 0; c.forEach((a, i) => { t = Math.max(t, h * (0.75 + hash(i, k, 4) * 0.4) - Math.abs(x - a) * (0.52 + hash(i, k, 5) * 0.3)); }); return 112 - k * 0 - Math.max(18, t) - noise(x, k * 9, 14, 6) * 9; };
const streamX = y => 226 + Math.sin(y / 34) * 9 + (y > 250 ? (y - 250) * 0.06 : 0);

// high forest, farm land, beach: the stream falls over both edges
const basalt = bank(pal('#2e2a36', '#423c48', '#585060', '#6e6470', '#86785e'));
const fall = y0 => (x, t, H, n) => { const s = Math.abs(x - streamX(y0)); return s < 9 ? s > 7.6 ? [120, 176, 186] : (x * 3 + (t >> 2)) % 7 < 2 || t > H - 4 ? [244, 255, 252] : [168, 220, 226] : t < 7 + hash(x, 3, 8) * 5 ? step(FOREST, n, x, t) : basalt(x, t, H, n); };
const HSTAIR = pal('#a49a98', '#746c74', '#38323e');
const RISE = [
  { on: [[0, 0, 41, 20]], h: 1, look: fall(340), rough: 4, tread: HSTAIR, steps: [[12, 13], [17, 19], [28, 29]] },
  { on: [[0, 0, 41, 9]], h: 2, tall: [[37, 41, 1]], look: fall(172), rough: 7, tread: HSTAIR, steps: [[15, 16], [25, 26], [38, 39]] },
];
RISE.sky = 100;
function ground(S) {
  const near = roadMap(S.map.width, S.map.height, ROADS), W = S.map.width;
  for (let k = 0; k < 3; k++) RIDGE[k] = Array.from({ length: W + 8 }, (_, x) => peak(x, k));
  const shore = Array.from({ length: W }, (_, x) => 380 + Math.sin(x / 50) * 4 + noise(x, 0, 16, 3) * 5), dune = Array.from({ length: W }, (_, x) => 354 + Math.sin(x / 70 + 1) * 4 + noise(x, 2, 14, 5) * 5);
  return land(S, 'c9_hawailand', { rise: RISE,
    at(x, y, n, r, m) {
      if (y < 96) {
        let k = 2; while (k >= 0 && y < RIDGE[k][x]) k--;
        if (k < 0) { const t = y / 70, cloud = fineAt(x * 0.5, y * 1.4); return cloud > 0.62 ? [250, 246, 238] : mix([118, 186, 214], [226, 232, 214], Math.min(1, t)); }
        const slope = RIDGE[k][x + 5] - RIDGE[k][x], fold = noise(x + y * 0.25, y * 0.12 + k * 50, 9, 7), base = [pal('#6f9a9a', '#8ab0a4', '#a4c4b0'), pal('#3f7258', '#54895f', '#74a56a'), pal('#275238', '#37683e', '#548648')][k];
        return step(base, 0.12 + (slope > 0 ? -0.05 : 0.22) + fold * 0.7 + (n - 0.5) * 0.4, x, y);
      }
      const st = Math.abs(x - streamX(y));
      if (y < shore[x] + 4 && st < 10) return st > 8.4 ? pal('#8a7a68')[0] : st > 7 ? [206, 238, 232] : lag(x * 1.6, y * 0.5 + 300, n, r, m * 0.7 - 0.12);
      if (y >= shore[x]) { const d = y - shore[x]; if (d < 2 || (d > 7 && d < 9 && fineAt(x, 5) > 0.45)) return [248, 255, 250]; const reef = 446 + noise(x, 1, 30, 8) * 14; if (Math.abs(y - reef) < 2.4 + noise(x, y, 5, 9) * 3) return r > 0.25 ? [244, 253, 250] : [150, 216, 214]; if (y > reef) return lag(x, y + 60, n, r, m); return lag(x, y, n, r, m); }
      if (y > dune[x]) return shore[x] - y < 6 ? mix(sand(x, y, n, r, m), [150, 120, 84], 0.35) : sand(x, y, n, r, m);
      if (x < 16 || x >= 656) return fern(x, y, n * 0.7, r, m);
      if (inBox(x, y, TARO)) {   // still ponds between low banks, with taro standing in them
        const lx = (x - 64) % 56, ly = (y - 192) % 32; if (lx < 4 || ly < 4) return clay(x, y, n, r, m);
        const px = (lx - 4) % 13, py = (ly - 4) % 14, d = Math.hypot(px - 6, (py - 6) * 1.2); if (d < 4.2 && hash(Math.floor((x - 68) / 13), Math.floor(y / 14), 3) > 0.12) return LEAF[d < 1.2 ? 0 : py < 6 ? 2 : 1]; return r > 0.985 ? [190, 222, 214] : step(POND, n + (py < 3 ? 0.2 : 0), x, y);
      }
      if (inBox(x, y, BEDS)) return (x - 480) % 64 < 5 ? clay(x, y, n, r, m) : rows(x, y, n, r);
      if (inBox(x, y, [482, 290, 606, 350])) return step(pal('#4a4650', '#5a5660', '#6c6870'), n, x, y);
      const d = near(x, y) + (n - 0.5) * 12, forest = 160 + (noise(x, 3, 40, 2) - 0.5) * 26;
      if (d < 10) return clay(x, y, n, r, m); if (d < 12.5 && r > 0.4) return RED[1];
      return y < forest ? fern(x, y, n, r, m) : turf(x, y, n, r, m);
    },
    tall: [[276, 384, 224, 72], [514, 588, 332, 52], [142, 192, 316, 42]],
    dim: (x, y) => y >= 96 && y < 112 ? 0.35 * (1 - (y - 96) / 16) : y > 96 && y < 352 && x < 24 ? 0.2 : 0,
    then({ R, A, E }) {
      // the smoking mountain's glow, and the waterfall down to its pool
      R('#e8683a', 208, 14, 8, 2); R('#ffc060', 210, 14, 4, 1);
      for (let y = 40; y < 100; y++) for (let i = -5; i < 6; i++) { const e = Math.abs(i) + (hash(y >> 2, 1, 3) > 0.5 ? 1 : 0); if (e < 6) R(e > 4 ? '#9ad4d8' : (i * 3 + y) % 7 < 2 ? '#c4ecec' : '#f4fffc', 226 + i, y); }
      E('#2c94a8', 226, 104, 24, 8); E('#6accd0', 226, 103, 18, 5); E('#f4fffc', 226, 100, 11, 3.4);
      for (const [x, y, w] of [[200, 100, 9], [208, 110, 7], [248, 102, 9], [244, 111, 6]]) { E('#3a3640', x, y + 1, w, w * 0.6); E('#6a6670', x - 1, y - 1, w * 0.7, w * 0.35); }
      // stepping stones where the paths meet the stream
      for (const y of [262, 150, 318]) for (let i = 0; i < 3; i++) { const x = streamX(y) - 7 + i * 7; E('#3a5a62', x, y + 1, 3.5, 2.4); E('#8a8690', x, y, 3, 1.8); R('#b8b4b8', x - 1, y - 1, 2, 1); }
      for (let i = 0; i < 34; i++) { const x = 20 + hash(i, 1, 91) * 630, y = 356 + hash(i, 2, 91) * 18; R(['#f8f4ec', '#e8a08a', '#8a7a5a'][i % 3], x, y, 2, 1); }
      for (let i = 0; i < 16; i++) { const x = 18 + hash(i, 3, 91) * 630, y = 392 + hash(i, 4, 91) * 40; E('#1f7a8a', x, y, 6, 2.4, 0.5); E(['#e07a6a', '#d8a04a', '#a86a9a'][i % 3], x, y, 3, 1.4, 0.55); }
      // black lava cliffs at the sides
      for (let y = 96; y < 352; y += 11) for (const x of [6, 664]) { const k = hash(y, x, 2) * 6 - 3; E('#28242e', x + k, y + 4, 12, 8); E('#4a4652', x + k - 2, y + 1, 8, 4.5); R('#6a6674', x + k - 6, y - 2, 6, 1); }
    },
  });
}

const FERNS = ['#1f4630', '#2f5e38', '#437a40', '#62964c', '#8cb860'];
const hala = p => tree(p, 58, 64, [[16, 26, 13, 10], [40, 24, 14, 11], [28, 14, 16, 11], [28, 32, 13, 8]], FERNS, { t: 7, bark: '#7a6452' });
const bush = p => { p.cast(3, 20, 28, 3); for (let a = 0; a < 11; a++) { const an = Math.PI * (1 + a / 10), l = 14 + hash(a, 1, 2) * 3; for (let i = 0; i < l; i++) { const x = 17 + Math.cos(an) * i, y = 19 + Math.sin(an) * i * 0.9 + i * i * 0.028; p.R(FERNS[a % 2 ? 3 : 2], x, y, 1, 1); if (i > 3) { p.R(FERNS[a % 2 ? 2 : 1], x - 1, y + 1, 3, 3); p.R(FERNS[a % 2 ? 4 : 3], x, y - 1, 2, 2); } } } };
const lava = p => { const { E, R } = p; p.cast(0, 21, 14, 2); for (const [x, y, w, h] of [[4, 17, 5, 4.4], [12, 17, 5, 4.4], [8, 11, 6, 4.4], [3, 8, 4, 3.6], [13, 8, 4, 3.6]]) { E('#26222c', x, y, w, h); E('#4c4854', x - 0.6, y - 0.8, w * 0.75, h * 0.65); R('#76727e', x - 2, y - 3, 3, 1); } };
const hut = p => { const { R, A } = p; p.cast(4, 52, 48, 4); R('#4a4652', 4, 44, 46, 8); for (let i = 0; i < 9; i++) R(i % 2 ? '#6a6674' : '#5a5664', 4 + i * 5, 44, 5, 4); R('#a8885c', 9, 28, 36, 17); for (let i = 10; i < 45; i += 3) R('#8a6a44', i, 28, 1, 17); R('#241a22', 22, 31, 10, 14); A('#ffb050', 0.25, 23, 39, 8, 5); p.thatch('#c4a868', 2, 5, 50, 26, { peak: 0.36 }); };
const imu = p => { const { E } = p; p.cast(2, 19, 26, 3); E('#4a4652', 15, 13, 14, 7); for (let a = 0; a < 10; a++) { const x = 15 + Math.cos(a * 0.63) * 11, y = 13 + Math.sin(a * 0.63) * 5; E('#6a6674', x, y, 3.4, 2.6); E('#8a8692', x - 1, y - 1, 1.5, 1); } E('#3a2020', 15, 13, 8, 3.4); E('#e0642c', 15, 13, 6, 2.4); E('#ffc060', 14, 13, 3, 1.4); };
const crafts = p => { const { R } = p; p.cast(2, 20, 34, 2); for (let x = 2; x < 36; x++) for (let y = 6; y < 18; y++) R(((x >> 2) + (y >> 1)) % 2 ? '#c8a868' : '#b08c50', x, y); for (const [x, c] of [[6, '#e8d8a8'], [16, '#a8543a'], [26, '#e8d8a8']]) { R(c, x, 7, 8, 9); for (let k = 0; k < 8; k += 2) R(c === '#a8543a' ? '#3a2a22' : '#a8543a', x + k, 9 + (k % 4), 1, 3); } };
function foam(S) { return land(S, 'c9_hawfoam', { at: (x, y) => { const e = 383 + Math.sin(x / 50) * 4 + noise(x, 0, 16, 3) * 5; return Math.abs(y - e) < 1.4 && fineAt(x, 40) > 0.38 ? [255, 255, 252, 220] : null; } }); }

export const HAWAII = {
  ground,
  art: { c9_hala: [58, 64, hala], c9_fern: [34, 22, bush], c9_lava: [17, 23, lava], c9_hhut: [56, 56, hut], c9_imu: [32, 22, imu], c9_tapa: [40, 22, crafts] },
  set: [
    ['b_haleA', 168, 334, 9, 19, 11, 20], ['b_haleB', 392, 330, 23, 19, 25, 20], ['c9_imu', 280, 300, 17, 18, 18, 18], ['c9_tapa', 350, 334],
    ['c9_hala', 100, 144, 6, 8, 6, 8], ['c9_hala', 330, 128, 20, 7, 20, 7], ['c9_hala', 520, 150, 32, 9, 32, 9], ['c9_hala', 640, 146, 39, 8, 39, 8],
    ['c9_fern', 60, 156], ['c9_fern', 180, 134], ['c9_fern', 270, 128], ['c9_fern', 384, 148], ['c9_fern', 486, 124], ['c9_fern', 590, 132], ['c9_fern', 40, 200], ['c9_fern', 628, 214], ['c9_fern', 450, 206],
    ['k_palm', 70, 368, 4, 22, 4, 22], ['k_palmB', 372, 372, 23, 22, 23, 22], ['k_palm', 618, 370, 38, 22, 38, 22], ['k_upboat', 330, 378, 19, 23, 21, 23], ['k_rowboat', 120, 436],
  ],
  tiles: { T: 'c9_hala', Q: ['k_palm', 'k_palmB'], W: 'c9_lava' },
  rise: RISE, haze: [130, '#d8ecec', 0.45], front: [['k_palm', 40, 512], ['c9_fern', 90, 492], ['k_palmB', 270, 514], ['c9_fern', 420, 494], ['k_palm', 480, 514], ['k_palmB', 640, 512]],
  busy: [['k_islewoman', 304, 304, 1], ['k_islewoman', 326, 332, 0], ['k_islander', 86, 208, 0], ['k_islander', 148, 240, 1], ['k_islander', 556, 226, 0]],
  walks: [
    { sprite: 'k_pig', path: [[7, 17.6], [11, 17.2], [12.4, 18]], speed: 9, beat: 300, pause: 3800 },
    { sprite: 'k_pig', path: [[27.4, 20.4], [26.2, 20.6]], speed: 8, beat: 300, pause: 5200 },
    { sprite: 'k_islekid', path: [[16, 23], [18.6, 22.6], [14.6, 22.6]], speed: 34, pause: 1000 },
    { sprite: 'k_islander', path: [[33, 9], [26.4, 8.8], [26.4, 12.6]], speed: 18, pause: 2600 },
  ],
  under: [{ make: foam, to: { y: -5, alpha: 0.3 }, ms: 2600 }],
  sways: [{ key: 'k_skiff', x: 500, y: 470, to: { x: 590 }, ms: 26000 }],
  smoke: [[212, 12, 0x9a9298], [216, 8, 0x8a8288], [280, 286]], fires: [[280, 292, 18]],
};

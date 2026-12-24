// Genoa: a steep harbour city. Tall painted houses stand shoulder to shoulder over a
// street of round stones, a pale piazza with brick bands, a working quay and the harbour light.

import { sh } from '../../core/paintkit.js';
import { houseRow } from '../../core/town.js';
import { bank, masonry } from '../../core/height.js';
import { land, pal, slab, cobble, planks, water, weave, mix, hash } from '../../core/terrain.js';

const STONE = pal('#a08c78', '#b39f88', '#c4b098', '#d2c0a8', '#dfd0ba'), STREET = pal('#6e6670', '#807680', '#92878c', '#a49a9a', '#b6aca6'), GROUT = pal('#87756a')[0], DARKG = pal('#554c5a')[0];
const BRICK = pal('#9a5846', '#ac6650', '#bd765c', '#cc886a'), QUAY = pal('#8c8890', '#9c989c', '#aca8a8', '#bcb8b2'), WOOD = pal('#5a3e2c', '#7a583c', '#92694a', '#a87c58', '#bb9068');
const SEA = pal('#1d5468', '#24647a', '#2c768a', '#38899a', '#4a9ca8', '#8ed0d0');
const DOCKS = [[128, 160, 416], [352, 384, 448], [576, 608, 416]];   // left, right, end

const street = cobble(STREET, DARKG), piazza = slab(STONE, 21, 14, GROUT), band = weave(BRICK, pal('#7a463a')[0]), quay = slab(QUAY, 34, 13, pal('#66626e')[0]), deck = planks(WOOD, 6), sea = water(SEA, { lift: (x, y) => y < 356 ? -0.2 : 0 });

// the city climbs from the quay in two steps; under the merchants' street the tall wall is hollowed into arched stores
const WALLSTONE = masonry(pal('#6c5e58', '#9c8a78', '#ae9b86', '#c0ad96', '#d0bea6'), 15, 7);
const vaults = (x, t, H, n) => { const u = x % 40 - 20, a = Math.abs(u), top = t - 17; if (H < 20 || a > 12) return WALLSTONE(x, t, H, n); const d = top < 0 ? Math.hypot(u, top) : a; return d < 9 ? (d > 7.6 ? [40, 26, 46] : (Math.floor(x / 40) % 3 ? mix([64, 42, 54], [38, 24, 44], Math.abs(top) / 14) : mix([226, 150, 76], [96, 56, 56], a / 9))) : d < 12 ? pal(Math.floor(Math.atan2(top, u) * 5) & 1 && top < 0 ? '#c8b49a' : '#dccab0')[0] : WALLSTONE(x, t, H, n); };
const STAIR = pal('#e4d6c0', '#b8a792', '#6e605c');
const RISE = [
  { on: [[0, 0, 45, 15]], h: 1, look: WALLSTONE, tread: STAIR, steps: [[8, 11], [21, 24], [33, 36]] },
  { on: [[0, 0, 45, 9]], h: 1, tall: [[30, 45, 2]], look: vaults, tread: STAIR, steps: [[3, 4], [11, 12], [22, 25], [32, 34], [40, 42]] },
];
function ground(S) {
  return land(S, 'c9_genoaland', { rise: RISE,
    at(x, y, n, r, m) {
      for (const [a, b, end] of DOCKS) if (y >= 320 && y < end && x >= a && x < b) return x < a + 2 || x >= b - 2 ? WOOD[0] : deck(x, y, n);
      if (y >= 334) return sea(x, y, n, r, m);
      if (y >= 320) return y > 330 && hash(x >> 1, y, 3) > 0.4 ? pal('#4f6a4a')[0] : mix(quay(x, y - 6, n, r), [30, 24, 48], 0.42);
      if (y >= 272) return quay(x, y, n, r);
      const lane = 148 + Math.sin(x / 60) * 5;
      if (y < lane) { const gut = Math.abs(y - 128); return gut < 2 ? DARKG : street(x, y, n, r, m); }
      if (y < lane + 3) return pal('#b8aca0')[0];
      const gx = (x + 8) % 112, gy = (y - 160) % 62;
      if ((gx < 10 || (gy >= 0 && gy < 10)) && x > 90 && x < 690) return band(x, y, n);
      return piazza(x, y, n, r);
    },
    tall: [[78, 190, 110, 86], [272, 318, 95, 58], [352, 398, 95, 58], [464, 578, 110, 88], [624, 670, 95, 58], [478, 530, 238, 34], [222, 262, 318, 66]],
    dim: (x, y) => y < 80 ? 0.2 : y >= 334 && y < 344 ? 0.3 : 0,
    then({ R, A, E }) {
      // puddles, straw and fallen goods, only where people work
      for (let i = 0; i < 26; i++) { const x = 100 + hash(i, 1, 61) * 560, y = 292 + hash(i, 2, 61) * 22; R(['#d8c8a4', '#a8885c', '#c0623a'][i % 3], x, y, 2 + (i % 2), 1); }
      for (const [x, y] of [[652, 306], [636, 298], [180, 304], [330, 300]]) { E('#4a7088', x, y, 11, 3, 0.5); E('#a8d0d8', x - 2, y - 1, 6, 1.2, 0.5); }
      for (const [a, b, end] of DOCKS) { for (let y = 338; y < end + 6; y += 26) for (const x of [a - 3, b - 1]) { R('#3a2a2a', x, y - 4, 4, 14); R('#8a6448', x, y - 4, 2, 11); R('#b89068', x, y - 5, 4, 2); } A('#1a0c2a', 0.35, a, end, b - a, 5); A('#1a0c2a', 0.25, b, 338, 6, end - 338); }
      // mooring rings on the quay wall
      for (let x = 40; x < 720; x += 72) { E('#2a2430', x, 326, 3, 3); E('#7a7480', x, 325, 1.6, 1.6); }
      // the city wall on both sides, with the gate to Florence on the right
      for (let y = 0; y < 320; y += 8) for (const x of [0, 720]) { if (x && y >= 200 && y < 240) continue; const c = sh('#a89a8c', hash(y, x, 5) - 0.3); R(sh(c, -1.6), x, y, 16, 8); R(c, x + 1, y, 14, 7); R(sh(c, 0.8), x + 1, y, 14, 1); if (y % 24 === 0) { R(sh(c, 1), x + (x ? 0 : 9), y, 7, 6); R(sh(c, -1.2), x + (x ? 0 : 9), y + 6, 7, 2); } }
      for (const y of [186, 240]) { R('#6a5e5a', 710, y, 26, 14); R('#cabca8', 710, y, 26, 4); R('#b0a290', 710, y + 4, 24, 8); }
    },
  });
}
function glints(S) { return land(S, 'c9_genoaglint', { at: (x, y) => y > 346 && !DOCKS.some(d => x > d[0] - 8 && x < d[1] + 8 && y < d[2] + 6) && hash(x >> 3, y >> 1, 9) > 0.985 && y % 2 && (x & 7) > 1 ? [214, 246, 240, 190] : null }); }

const OCHRES = ['#d8a05a', '#c87a5e', '#e0bc84', '#c89a86', '#b8624a', '#e4cfa4', '#d89078'];
export const GENOA = {
  ground,
  art: { c9_hillrow: [640, 70, p => houseRow(p, 640, 70, { seed: 4, cols: OCHRES, roofs: ['#b05a40', '#a04e3a', '#bc6a48'], shuts: ['#3f6f5a', '#4a6a86', '#7a4a34', '#5f7a4a'] })] },
  set: [
    ['c9_hillrow', 400, 68, 5, 1, 44, 3], ['k_light', 62, 474],
    ['k_stallA', 272, 192, 14, 11, 19, 11], ['k_stallB', 448, 192, 27, 11, 28, 11], ['k_fishstall', 640, 288, 39, 17, 41, 17],
    ['k_fountain', 504, 238, 30, 13, 32, 14], ['k_hoist', 262, 319, 14, 19, 15, 19], ['k_ropeposts', 152, 190, 6, 11, 10, 11],
    ['k_cargo', 664, 318, 40, 19, 42, 19], ['k_cart', 582, 207, 35, 12, 37, 12], ['k_basket', 676, 276], ['k_south', 336, 208, 20, 12, 21, 12, { zy: 207 }], ['k_racks', 200, 318, 11, 19, 13, 19],
    ['k_barge', 440, 366], ['k_rowboat', 218, 372], ['k_rowboat', 520, 456, { flip: 1 }], ['k_barge', 300, 470, { flip: 1 }],
  ],
  tiles: { L: 'k_lamp' },
  rise: RISE, haze: [120, '#f4d8bc', 0.4], front: [['k_cargo', 60, 502], ['k_barge', 250, 500], ['k_ropeposts', 420, 506], ['k_cargo', 560, 504, { flip: 1 }], ['k_barge', 690, 500, { flip: 1 }]],
  busy: [['k_roper', 92, 194, 0], ['k_roper', 214, 194, 1], ['k_baker', 628, 292, 0], ['k_lady', 480, 246, 0], ['k_fisher', 172, 314, 0]],
  walks: [
    { sprite: 'k_docker', path: [[36.5, 24], [35.6, 18.4], [35, 14.8]], speed: 25, pause: 1500 },
    { sprite: 'k_porter', path: [[22, 23], [22.4, 18.4], [22.4, 14.8]], speed: 22, pause: 1900 },
    { sprite: 'k_mule', path: [[42, 14.6], [27, 15.4]], speed: 15, beat: 300, pause: 3600 },
    { sprite: 'k_gent', path: [[25, 8.2], [38, 8.6]], speed: 18, pause: 3000 },
    { sprite: 'k_kid', path: [[33.6, 9], [33.4, 12.6], [30, 15.2]], speed: 36, pause: 900 },
  ],
  under: [{ make: glints, to: { x: 5, alpha: 0.25 }, ms: 1900 }],
  sways: [{ key: 'k_skiff', x: 330, y: 440, to: { x: 260, y: 428 }, ms: 21000 }],
  smoke: [[122, 26], [370, 20], [640, 24]],
  lamps: [[62, 342, { r: 52, halo: 24 }]],
};

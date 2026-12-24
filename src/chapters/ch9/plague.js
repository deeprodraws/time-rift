// A French town in the plague year: trodden mud, leaning timber houses with their shutters
// closed, a churchyard with too many new graves, smoke, crows, and the sisters' warm ward.

import { sh } from '../../core/paintkit.js';
import { houseRow, timberHouse, stall } from '../../core/town.js';
import { bank, masonry } from '../../core/height.js';
import { land, pal, cobble, earth, grass, planks, mix, inBox, hash } from '../../core/terrain.js';
import { lineDist, roadMap } from '../../core/land.js';

const MUD = pal('#5c4c42', '#69574a', '#776352', '#86705c', '#957e68'), MOSS = pal('#48523c', '#545f42', '#626e4a', '#727d54', '#848c60'), STONE = pal('#66626a', '#757078', '#858086', '#969094'), WOOD = pal('#5a3c2a', '#7e583a', '#93694a', '#a87c58', '#b98e66');
const mud = earth(MUD, { chip: pal('#a8927a')[0] }), moss = grass(MOSS), stones = cobble(STONE, pal('#4a4650')[0], { moss: MOSS[1] }), boards = planks(WOOD, 8);
const ROADS = [[[168, 196], [168, 236], [250, 244], [330, 232], [420, 262], [470, 330], [560, 380]], [[420, 262], [500, 250], [500, 150], [380, 146]], [[96, 330], [96, 400], [230, 376]], [[384, 330], [384, 392]], [[560, 330], [560, 400]], [[168, 236], [130, 322], [300, 340], [470, 330]], [[300, 340], [330, 240]]];
const YARD = [528, 112, 624, 218], WARD = [32, 32, 320, 208];

// the church stands on its old mound behind a field-stone wall, and the poorest lane lies in the hollow
const PSTAIR = pal('#a8a09c', '#7e7678', '#443e48');
const RISE = [
  { on: [[0, 0, 39, 21]], h: 1, look: bank(pal('#3e332e', '#54463c', '#6a594a', '#806d5a', '#9a8870')), rough: 5, tread: PSTAIR, steps: [[5, 7], [23, 25], [34, 36]] },
  { on: [[23, 0, 39, 13]], h: 1, tall: [[33, 39, 2]], look: masonry(pal('#46424a', '#6c676c', '#7c777a', '#8e888a', '#a09a98'), 10, 6), rough: 2, tread: PSTAIR, steps: [[30, 32]] },
];
function ground(S) {
  const near = roadMap(S.map.width, S.map.height, ROADS);
  return land(S, 'c9_plagueland', { rise: RISE,
    at(x, y, n, r, m) {
      if (inBox(x, y, WARD)) {
        if (x < 48 || x >= 304) return pal('#6a625c')[0];
        if (y < 48) return pal('#d8ccb0')[0];
        if (y < 192) return boards(x, y, n);
        if (x < 160 || x >= 192) return pal('#cabda0')[0];
        return boards(x, y, n);
      }
      let d = near(x, y); if (d < 34) d += (n - 0.5) * 16;
      if (inBox(x, y, YARD)) return d < 9 ? mud(x, y, n, r, m) : moss(x, y, n, r, m);
      if (Math.hypot((x - 340) / 1.5, y - 236) < 46 + (n - 0.5) * 22) return stones(x, y, n, r, m);   // the old paved square
      if (d < 17) { const rut = d > 5 && d < 8; return mud(x, y, n - (rut ? 0.35 : 0), r, m); }
      return m + n * 0.35 > 0.66 ? moss(x, y, n, r, m) : mud(x, y, n * 0.75, r, m);
    },
    tall: [[434, 540, 128, 110], [96, 172, 304, 60], [32, 318, 204, 40], [182, 254, 414, 60], [272, 352, 414, 62], [554, 628, 270, 62], [448, 510, 414, 60]],
    dim: (x, y) => inBox(x, y, WARD) ? (y >= 48 && y < 58 && x >= 48 && x < 304 ? 0.3 : x >= 48 && x < 54 && y < 192 ? 0.2 : 0) : 0.05 + (y < 70 && x > 320 ? 0.12 : 0),
    then({ R, A, E }) {
      // the ward: thick walls cut open at the top, whitewashed back wall, timbered front
      for (let x = 48; x < 304; x += 26) { R('#6a4a34', x, 32, 3, 16); R('#8a6648', x, 32, 1, 16); } R('#54382a', 48, 46, 256, 2); R('#6a4a34', 48, 32, 256, 2);
      for (const x of [62, 114, 218]) { R('#54382a', x, 34, 13, 11); R('#9ac0cc', x + 1, 35, 11, 9); R('#54382a', x + 6, 35, 1, 9); R('#54382a', x + 1, 39, 11, 1); A('#ffeeb8', 0.13, x - 2, 58, 24, 44); }
      const top = (x, y, w, h) => { R('#4a4448', x, y, w, h); R('#8a8280', x + 1, y + 1, w - 2, h - 2); R('#a8a09a', x + 1, y + 1, w - 2, 1); for (let i = 0; i < w * h / 40; i++) R(hash(i, x, 3) > 0.5 ? '#9a928c' : '#746c6c', x + 2 + hash(i, y, 1) * (w - 5), y + 2 + hash(i, x, 2) * (h - 4), 2, 1); };
      top(32, 26, 288, 7); top(32, 32, 16, 160); top(304, 32, 16, 160);
      for (const [a, b] of [[32, 160], [192, 320]]) { top(a, 184, b - a, 7); R('#d0c3a6', a, 191, b - a, 17); R('#54382a', a, 191, b - a, 2); R('#8a8078', a, 204, b - a, 4); for (let x = a; x <= b - 2; x += 21) { R('#54382a', x, 191, 3, 14); R('#7a563e', x, 191, 1, 14); } for (let x = a + 27; x < b - 14; x += 42) { R('#3a2a22', x, 195, 9, 8); R('#ffc870', x + 1, 196, 7, 6); R('#3a2a22', x + 4, 196, 1, 6); } A('#1a0c2a', 0.3, a + 4, 208, b - a, 4); }
      R('#54382a', 157, 186, 4, 22); R('#54382a', 191, 186, 4, 22); A('#1a0c2a', 0.3, 160, 192, 32, 4);
      R('#8a3a34', 184, 96, 26, 58); for (let y = 98; y < 152; y += 6) R(y % 12 ? '#a8584a' : '#d8b878', 186, y, 22, 2);   // a woven rug between the beds
      // wheel ruts, puddles, straw, fallen leaves
      for (let i = 0; i < 9; i++) { const [x, y] = [[232, 240], [410, 262], [448, 300], [220, 340], [380, 344], [520, 352], [352, 196], [120, 236], [400, 180]][i]; E('#3f4652', x, y, 11, 3.6); E('#6a7888', x - 1, y - 0.6, 8, 2.2); E('#a8b4bc', x - 4, y - 1.4, 3, 0.8); }
      for (let i = 0; i < 120; i++) { const x = 20 + hash(i, 1, 81) * 600, y = 214 + hash(i, 2, 81) * 200; R(['#b89a5c', '#8a6a3c', '#a8543a'][i % 3], x, y, 1 + (i % 3), 1); }
      // the churchyard wall, open toward the church door
      const wall = (x, y, w, h) => { for (let i = 0; i < w; i += 9) for (let j = 0; j < h; j += 6) { const c = sh('#8a868a', hash(x + i, y + j, 5) - 0.4); R(sh(c, -1.6), x + i, y + j, Math.min(9, w - i), 6); R(c, x + i, y + j, Math.min(8, w - i), 5); R(sh(c, 0.9), x + i, y + j, Math.min(8, w - i), 1); } };
      wall(528, 214, 96, 12); wall(528, 176, 8, 40);
      // a stone wall and roofs closing the town
      for (const x of [0, 624]) wall(x + (x ? 7 : 0), 0, 9, 448); wall(0, 432, 640, 16);
    },
  });
}

const closed = (o) => (p) => timberHouse(p, p.w, p.h, { closed: 1, ...o });
export const PLAGUE = {
  ground,
  art: {
    c9_plrow: [304, 26, p => houseRow(p, 304, 26, { seed: 6, beams: 1, cols: ['#b8ac94', '#a89c88', '#c4b69a'], roofs: ['#5f4c48', '#6e5448', '#54484c'], shuts: ['#5a4a3c'] })],
    c9_plstall: [100, 42, p => stall(p, 100, 42, '#7a5a50', '#b8ac94', ['#a88a50', '#8a8468', ['#7a8a4a', '#96a058'], '#b09a78'])],   // little left to sell
    c9_thA: [78, 74, closed({ w: 78, h: 74, door: 2, chimney: 12 })], c9_thB: [84, 78, p => timberHouse(p, 84, 78, { door: 0, chimney: 58, wall: '#c4b494', roof: '#6a5048' })], c9_thC: [80, 74, closed({ door: 1, chimney: 56, thatch: '#a8905c', wall: '#ccc0a4' })],
  },
  set: [
    ['c9_plrow', 472, 24, 20, 1, 38, 1],
    ['b_wardL', 40, 192, { flat: 1 }], ['b_wardR', 312, 192, { flat: 1 }], ['b_wardback', 176, 48, { zy: 47 }], ['b_wardfrontA', 96, 210], ['b_wardfrontB', 256, 210],
    ['b_townA', 218, 416, 11, 24, 15, 25], ['b_townB', 312, 416, 17, 24, 21, 25], ['b_townC', 592, 272, 34, 15, 38, 16], ['b_townD', 480, 416, 28, 24, 31, 25],
    ['k_stone', 548, 150, 34, 8, 34, 8], ['k_grave', 572, 148, 35, 8, 35, 8], ['k_grave', 596, 150, 37, 8, 37, 8], ['k_grave', 548, 180, 34, 10, 34, 10], ['k_stone', 574, 182, 35, 10, 35, 10], ['k_dug', 600, 190, 36, 10, 38, 11],
    ['b_wellN', 224, 262, 13, 15, 14, 15], ['k_pyre', 424, 336, 25, 19, 27, 20], ['k_woodpile', 384, 334, 23, 20, 24, 20], ['k_cart', 74, 250, 3, 14, 5, 15], ['k_basket', 494, 262], ['b_stallP', 432, 256],
  ],
  tiles: { T: 'k_bare' },
  rise: RISE, haze: [110, '#a8a4b0', 0.45], front: [['k_bare', 30, 470], ['k_woodpile', 140, 464], ['k_bare', 262, 476], ['k_bare', 440, 474, { flip: 1 }], ['k_stone', 560, 458], ['k_bare', 626, 470]],
  walls: [[33, 13, 38, 13], [33, 11, 33, 12]],
  busy: [['k_digger', 582, 200, 0], ['k_mourner', 560, 204, 0], ['k_mourner', 540, 316, 1], ['k_villager', 244, 270, 1]],
  walks: [
    { sprite: 'k_mourner', path: [[22, 9.5], [25, 8.6], [27, 8.8]], speed: 11, beat: 380, pause: 3600 },
    { sprite: 'k_villager', path: [[10.4, 13.4], [15.8, 17.4], [18, 20.6]], speed: 14, pause: 3200 },
    { sprite: 'k_mule', path: [[21.6, 20.8], [22.4, 18.2]], speed: 9, beat: 360, pause: 6000 },
    { sprite: 'k_crow', path: [[34.4, 7.4], [37.4, 7.2]], speed: 5, beat: 900, pause: 4000 },
    { sprite: 'k_crow', path: [[4, 24.4], [8, 23.8]], speed: 5, beat: 800, pause: 5000 },
  ],
  smoke: [[424, 306, 0x8a8488], [432, 300, 0x7a7478], [337, 331, 0xb8b0ac], [264, 26]],
  fires: [[424, 328, 30]],
};

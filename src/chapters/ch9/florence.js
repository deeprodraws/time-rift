// Florence: warm brick paving with white stone lines, the unfinished cathedral and its bell
// tower, a busy building yard, dyers' cloth in the sun and a clipped garden at the south end.

import { sh, archWin } from '../../core/paintkit.js';
import { houseRow, tree } from '../../core/town.js';
import { bank, masonry } from '../../core/height.js';
import { land, pal, slab, weave, earth, grass, mix, inBox, hash } from '../../core/terrain.js';

const BRICK = pal('#b26a50', '#bb7458', '#c57f61', '#cd8a6b', '#d59676'), MARB = pal('#b4ac9c', '#c6bfae', '#d6d0c0', '#e6e1d2'), GREY = pal('#8a8078', '#9c9288', '#aea498', '#c0b6a8');
const DUST = pal('#a88460', '#ba9670', '#cba882', '#dab994', '#e6c9a6'), LAWN = pal('#4c6a38', '#5c7c40', '#6e8e4a', '#82a056', '#98b264'), GRAVEL = pal('#c0a880', '#d0ba92', '#ddc9a4', '#e8d8b8');
const brick = weave(BRICK, pal('#9e5a46')[0]), marble = slab(MARB, 24, 16, pal('#8e8678')[0]), grey = slab(GREY, 18, 11, pal('#665c5a')[0]), dust = earth(DUST), lawn = grass(LAWN, { flowers: pal('#f4ead0', '#e8a0a8') }), gravel = earth(GRAVEL);
const LINE = pal('#d8d0bc', '#ece6d6'), GARDEN = [208, 338, 464, 398];

// the cathedral on its marble platform, the town below it, and the garden lowest of all
const FSTAIR = pal('#f2ead8', '#c8bca6', '#7e7268');
const RISE = [
  { on: [[0, 0, 39, 19]], h: 1, look: masonry(pal('#7a5a48', '#b48a68', '#c49a76', '#d2aa86', '#e0bc98'), 14, 7), tread: FSTAIR, steps: [[6, 8], [19, 22], [32, 34]] },
  { on: [[15, 0, 29, 9]], h: 1, look: (x, t, H, n) => t > 5 && t < 11 && x % 20 > 3 ? (x % 20 < 5 || t < 7 ? [188, 178, 160] : [92, 122, 104]) : masonry(pal('#9a9080', '#d0c6b2', '#ddd4c0', '#e8e0ce'), 20, 14)(x, t, H, n), tread: FSTAIR, steps: [[17, 23]] },
];
function ground(S) {
  return land(S, 'c9_florland', { rise: RISE,
    at(x, y, n, r, m) {
      const wob = (n - 0.5) * 14;
      if (inBox(x, y, GARDEN)) {
        const cx = Math.abs(x - 336), cy = Math.abs(y - 368), d = Math.hypot(cx, cy * 1.25);
        if (x < 212 || x >= 460 || y < 342 || y >= 394) return LINE[(x + y) & 1];
        if (cx < 9 || cy < 8 || (d < 36 && d > 20)) return gravel(x, y, n, r, m);
        return lawn(x, y, n, r, m);
      }
      if (x < 236 + wob && y < 146 + wob && y > 60) return dust(x, y, n, r, m);          // the building yard
      if (x > 238 && x < 482 && y < 176) return y > 157 || x < 243 || x > 477 ? LINE[0] : marble(x, y, n, r);
      if (y > 180 && y < 222) return y < 183 || y > 218 ? LINE[1] : grey(x, y, n, r);    // the street from the gate
      if (y < 80) return grey(x, y, n, r);
      const gx = (x + 24) % 80, gy = (y + 16) % 72;
      if (gx < 3 || gy < 3) return LINE[(x + y) & 1];
      return brick(x, y, n);
    },
    tall: [[254, 404, 144, 118], [434, 464, 128, 118], [494, 562, 110, 70], [64, 166, 288, 62], [430, 530, 270, 78], [298, 320, 254, 40]],
    dim: (x, y) => y < 72 ? 0.18 : 0,
    then({ R, A, E }) {
      for (let i = 0; i < 60; i++) { const x = 24 + hash(i, 1, 71) * 200, y = 70 + hash(i, 2, 71) * 72; R(['#c4664a', '#efe9da', '#94683f'][i % 3], x, y, 2 + i % 3, 1 + i % 2); }
      for (const y of [92, 99]) for (let x = 100; x < 238; x += 1) if (hash(x, y, 3) > 0.25) A('#7a5a3e', 0.45, x, y + Math.sin(x / 18) * 3, 1, 2);   // cart ruts
      // the city wall
      for (let y = 0; y < 416; y += 8) for (const x of [0, 624]) { if (!x && y >= 184 && y < 224) continue; const c = sh('#b09a7e', hash(y, x, 5) - 0.3); R(sh(c, -1.6), x, y, 16, 8); R(c, x + 1, y, 14, 7); R(sh(c, 0.8), x + 1, y, 14, 1); }
      for (let x = 0; x < 640; x += 14) { const c = sh('#b09a7e', hash(x, 3, 5) - 0.2); R(sh(c, -1.6), x, 398, 14, 18); R(c, x, 399, 13, 8); R(sh(c, 0.9), x, 398, 13, 2); R(sh(c, -0.5), x, 408, 13, 7); }
      for (const y of [168, 224]) { R('#6a5a4a', 0, y, 26, 14); R('#d8c6a4', 0, y, 26, 4); R('#b8a282', 0, y + 4, 24, 8); }
      A('#1a0c2a', 0.22, 16, 0, 5, 398);
    },
  });
}

const tower = p => {   // the slim bell tower in white, green and pink
  const { R, A, block } = p, m = '#ece4d4'; p.cast(4, 122, 34, 4);
  block(m, 5, 10, 32, 112);
  for (let i = 0; i < 4; i++) {
    const y = 14 + i * 27; R('#4a7060', 5, y - 2, 32, 2); R('#d8a098', 5, y + 21, 32, 3);
    for (const x of [8, 32]) { R('#6a8a78', x, y + 3, 2, 16); }
    R('#e4b0a4', 13, y + 2, 1, 18); R('#e4b0a4', 28, y + 2, 1, 18);
    if (i < 3) { archWin(p, i ? 15 : 14, y + 4, 5, 13, { frame: '#cfc4b0' }); archWin(p, i ? 22 : 23, y + 4, 5, 13, { frame: '#cfc4b0' }); if (!i) { p.E('#c89a4a', 17, y + 12, 2, 2.4); p.E('#c89a4a', 26, y + 12, 2, 2.4); } } else p.door(16, y + 6, 10, 21, '#5a3a2a');
  }
  A('#1a0c2a', 0.2, 28, 10, 9, 112); A('#fff6dc', 0.3, 5, 10, 4, 112); block('#e0d6c4', 2, 5, 38, 6); for (let x = 3; x < 38; x += 4) R('#a89c88', x, 9, 2, 2); R('#b8583c', 6, 2, 30, 3);
};
const statue = p => {   // a marble figure at ease, a cloak over one shoulder
  const { R, E, A, block, cast } = p, m = '#eee6d4', d = sh(m, -0.7), l = '#fffaf0'; cast(3, 54, 22, 3);
  block('#b0a48e', 3, 42, 22, 12); block('#c4b8a0', 5, 39, 18, 4); R('#8a7e6a', 8, 46, 12, 1); R('#8a7e6a', 8, 49, 9, 1);
  for (let y = 26; y < 39; y++) { R(m, 9, y, 5, 1); R(d, 13, y, 1, 1); R(m, 15 + (y > 32 ? 1 : 0), y, 4, 1); R(d, 18 + (y > 32 ? 1 : 0), y, 1, 1); } R(m, 8, 37, 6, 2); R(m, 16, 37, 6, 2);
  for (let y = 11; y < 28; y++) { const w = y < 15 ? 13 : y < 21 ? 11 : 12, x = 14 - Math.floor(w / 2); for (let i = 0; i < w; i++) R(i < 3 ? l : i > w - 4 ? d : m, x + i, y); }
  for (let y = 12; y < 30; y++) { R(sh(m, y % 4 === 0 ? -0.9 : -0.25), 6, y, 4, 1); R(l, 6, y); } for (let i = 0; i < 12; i++) R(sh(m, -0.9), 9 + i, 13 + Math.floor(i * 0.9), 2, 1);
  R(m, 20, 12, 3, 8); R(d, 22, 12, 1, 8); R(m, 19, 19, 4, 3); R('#d8cdb6', 17, 18, 5, 4);
  R(m, 12, 9, 4, 3); E(m, 14, 6, 4, 4.4); R(l, 11, 4, 2, 4); R(d, 16, 5, 2, 4); for (let i = 0; i < 7; i++) R(i % 2 ? '#d8cdb6' : '#c4b8a0', 10 + i, 1 + (i % 3 === 0 ? 1 : 0), 1, 3); R(d, 12, 6); R(d, 15, 6); R(d, 13, 9, 2, 1);
};
const cypress = p => tree(p, 20, 58, [[10, 44, 7, 9], [10, 33, 7, 10], [10, 22, 5.6, 10], [10, 12, 3.6, 9]], ['#1c3a2c', '#27492f', '#356038', '#4a7a44', '#68985a'], { t: 4 });

export const FLORENCE = {
  ground,
  art: { c9_florrow: [496, 66, p => houseRow(p, 496, 66, { seed: 9, cols: ['#dcb880', '#cf9f68', '#e4cfa6', '#c8906a', '#d8c294'], roofs: ['#b8603f', '#a95538', '#c4704a'], shuts: ['#5f7a5a', '#7a5238', '#6a5a48'] })], c9_belltower: [44, 126, tower], c9_cypress: [20, 58, cypress], c9_statueB: [30, 58, statue] },
  set: [
    ['c9_florrow', 336, 62, 6, 1, 36, 3], ['c9_belltower', 448, 130, 27, 5, 28, 7],
    ['k_bricks', 60, 126, 2, 7, 4, 7], ['k_marble', 126, 112, 7, 6, 8, 6], ['k_lime', 178, 104, 10, 6, 11, 6], ['k_timber', 188, 142, 10, 8, 12, 8], ['k_bricks', 92, 92, 5, 5, 6, 5], ['k_saw', 60, 158, 3, 9, 4, 9],
    ['k_stallB', 344, 318, 20, 19, 22, 19], ['k_cloths', 576, 212, 34, 12, 37, 12], ['k_cloths', 576, 250, 34, 14, 37, 14],
    ['k_hedge', 238, 350, 13, 20, 16, 21], ['k_hedge', 436, 350, 25, 20, 28, 21], ['k_hedge', 238, 394, 13, 23, 14, 24, { flip: 1 }], ['k_hedge', 436, 394, 26, 23, 28, 24, { flip: 1 }],
    ['k_fountain', 336, 374, 20, 22, 21, 22], ['k_roses', 290, 344], ['k_roses', 384, 344], ['k_roses', 384, 392], ['k_well', 80, 356, 4, 21, 5, 21],
    ['k_cart', 184, 384, 10, 23, 12, 23],
  ],
  swap: { 'c9_statue@19': 'c9_statueB' },
  tiles: { C: 'c9_cypress', F: 'k_fountain' }, walls: [[5, 4, 5, 4]],
  rise: RISE, haze: [110, '#f8dcb4', 0.4], front: [['c9_cypress', 40, 436], ['k_roses', 120, 430], ['c9_cypress', 196, 440], ['k_hedge', 300, 430], ['c9_cypress', 470, 440], ['k_roses', 540, 430], ['c9_cypress', 604, 436]],
  busy: [['k_mason', 132, 130, 0], ['k_mason', 176, 122, 1], ['k_wright', 40, 160, 0], ['k_lady', 400, 312, 1], ['k_dyer', 550, 226, 0], ['k_pupil', 220, 280, 0]],
  folk: { k_dyer: { skin: 'tan', robe: '#8a4a5a', top: '#e8dcc0', hat: 'scarf', hatCol: '#c8963a' } },
  walks: [
    { sprite: 'k_docker', path: [[5, 10.4], [10.6, 10.8], [15, 9.6]], speed: 21, pause: 1600 },
    { sprite: 'k_gent', path: [[8, 12.6], [22, 12.2], [32, 12.6]], speed: 19, pause: 2600 },
    { sprite: 'k_lady', path: [[33.4, 18.6], [33.4, 21.6], [30.6, 23]], speed: 15, pause: 3000 },
    { sprite: 'k_kid', path: [[21, 9.6], [21, 12], [31, 12.4]], speed: 34, pause: 900 },
    { sprite: 'k_mule', path: [[2.4, 13.4], [17, 13.6]], speed: 14, beat: 310, pause: 4200 },
  ],
  smoke: [[180, 20], [500, 18]],
};

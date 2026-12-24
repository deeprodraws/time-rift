// The six places of chapter 22. Each has its own light, ground, height and daily life.
//   Sarajevo   a warm July day: coloured houses under green hills, a stone river wall and two bridges, a train waiting
//   Front      brown churned mud above a deep trench, dead trees against a red sky, grass and poppies only behind the lines
//   Home       a brick shell works up on its terrace, a floor of presses and belts, the road and rails below
//   Paris      Versailles on its terrace, steps down to clipped gardens, flowers and fountains
//   Bombay     the rains: pink and yellow houses with balconies on two levels above a green harbour
//   Cairo      gold afternoon: pyramids far off, fields and the Nile, the old town stepping up to the British residence
import { land, pal, slab, cobble, earth, grass, planks, water, weave, mix, noise, hash, step } from '../../core/terrain.js';
import { masonry, bank } from '../../core/height.js';
import { swell, wob, ridges, hills, scatter, tuft } from '../ch3/worlds.js';
import { some, at, one, casts, roads, surf, river, DECK, far, quay } from '../ch18/worlds.js';
import { GOODS as EAST } from '../ch4/goods.js';
import { GOODS as TRADE } from '../ch5/goods.js';
import { GOODS as FARMS } from '../ch6/goods.js';
import { GOODS as SAHEL } from '../ch7/goods.js';
import { GOODS as SPICE } from '../ch10/goods.js';
import { GOODS as SHAH } from '../ch15/goods.js';
import { BUILDINGS as SHAHB } from '../ch15/buildings.js';
import { GOODS as EMPIRE } from '../ch18/goods.js';
import { FOLK, GOODS } from './goods.js';
import { BUILDINGS } from './buildings.js';

const art = {
  ...GOODS, ...BUILDINGS, ...some(EAST, 'v_banana', 'v_buffalo', 'v_duck', 'v_plane', 'v_frontB'), ...some(TRADE, 'w_jars', 'w_bench', 'b5_dhow', 'w_reeds', 'w_stCloth', 'w_stFruit', 'w_stSpice', 'w_frontJ', 'w_chess', 'w_grain'),
  ...some(FARMS, 'q_barrels', 'q_bush', 'q_horse'), ...some(SAHEL, 't_bush', 't_dugout', 't_front', 'v_mortar'), ...some(SPICE, 'm_banyan'), ...some(SHAH, 'y_mango', 'y_mangoB', 'y_marig', 'y_roseB', 'y_cyp', 'y_cypB', 'y_lotus', 'y_kettle'),
  ...some(SHAHB, 'y_stPots', 'y_stFruit', 'y_stCotton'), ...some(EMPIRE, 'x_flagU', 'x_fire', 'x_kegs', 'x_net'),
};
const folk = FOLK, EXTRA = ['k_palm', 'k_palmB', 'k_goat', 'k_fountain', 'k_lamp'], solidAt = (k, x, y, c0, r0, c1, r1, o) => [k, x, y, c0, r0, c1, r1, o || {}];

// ------------------------------------------------------------ Sarajevo
const SCOB = pal('#7a6a66', '#94827a', '#ae9c90', '#c8b8a8', '#e4d8c6'), SPAVE = pal('#a08c78', '#b8a48e', '#d0bea4', '#e4d4ba', '#f6ecd6'), SGR = pal('#3a6e44', '#50884c', '#70a656', '#9cc46c', '#d0e094'), SRIV = pal('#2a5a5c', '#387070', '#4e8a80', '#7cae98', '#b0d0b4', '#eef8ec');
const scob = cobble(SCOB), spave = slab(SPAVE, 16, 9, pal('#8c7a68')[0], { worn: 1 }), sgr = grass(SGR, { flowers: pal('#ffffff', '#f4d04a', '#e86a8a'), rare: 0.98 }), sriv = water(SRIV);
const SSKY = [pal('#7aa0b0', '#8cb0b8', '#a4c0bc'), pal('#4c8068', '#5e926c', '#7aa878'), pal('#3a7048', '#4e8650', '#6ea05c')], SWALL = masonry(pal('#6e5e5a', '#8a7870', '#a69488', '#c0b0a0', '#dccebc')), STREAD = pal('#f8ecd8', '#d0bea6', '#8c7a6c');
const SRISE = [{ on: [[0, 2, 14, 7]], h: 1, look: SWALL, tread: STREAD, steps: [[7, 9]] }, { on: [[28, 2, 41, 6]], h: 1, look: SWALL, tread: STREAD, steps: [[33, 35], [38, 41]] }]; SRISE.sky = 32;
function sarajevo(S) {
  const tall = casts(S, SARAJEVO); if (S.textures.exists('zg_sarajevo')) return 'zg_sarajevo'; const W = S.map.width, sl = swell(W, S.map.height, 56, 7), R = ridges(W, 3, 8, 11, 31);
  return land(S, 'zg_sarajevo', { rise: SRISE, tall,
    at(x, y, n, r, m) {
      if (y < 32) { const c = hills(R, SSKY, pal('#b8d8e4', '#f4ecd4'), x, y, n, 32); if (y > R[1][x] + 3 && hash(x >> 2, y >> 2, 6) > 0.93) return (y & 3) < 2 ? pal('#c8684a')[0] : pal('#f0e4c8')[0]; return c; } const s = sl(x, y);   // roofs on the far hills
      if (y >= 232 && y < 328) {
        for (const x0 of [128, 464]) if (x >= x0 && x < x0 + 80) { const u = x - x0; if (u < 16 || u >= 64) { const a = u < 16 ? u : u - 64; return a < 1 || a > 14 ? SCOB[0] : a < 4 ? SPAVE[4] : (y % 14 === 0) ? SPAVE[0] : step(SPAVE, 0.62 + n * 0.3 - a * 0.02, x, y); } return scob(x, y, n * 0.8 + 0.14, r, m); }
        if (y < 242) return y < 235 ? SPAVE[4] : quay(SPAVE, x, y, n); if (y < 254) return quay(SCOB, x, y, n * 0.6); if (y >= 304) return y < 307 ? SPAVE[4] : y < 312 ? quay(SPAVE, x, y, n) : scob(x, y, n * 0.8 + 0.1 + s, r, m);
        for (const x0 of [128, 464]) if (x >= x0 + 80 && x < x0 + 94) return step(SRIV, n * 0.2, x, y); return surf(sriv, SRIV[5], Math.min(y - 253, 304 - y), x, y, n, r, m, 0.04);
      }
      if (y > 412) { const j = y - 416, tie = x % 11; if (j === 3 || j === 11) return pal('#c8ccd4')[0]; if (j === 4 || j === 12) return pal('#5a5864')[0]; if (j >= 0 && tie < 5) return step(pal('#5a4234', '#765844', '#927058'), 0.3 + n * 0.5, x, y); return step(SCOB, n * 0.6, x, y); }
      if (y < 126 && (x < 236 || x > 444)) { const g = noise(x, y, 26, 5) * 0.8 + n * 0.12; if (g > 0.44) return sgr(x, y, n * 0.8 + 0.1 + s, r, m); return scob(x, y, n * 0.8 + 0.1 + s, r, m); }
      if (x > 238 && x < 446 && y < 210) { const q = Math.min(x - 238, 446 - x, 210 - y); return q < 2 ? SPAVE[0] : q < 6 ? SPAVE[4] : spave(x, y, n * 0.84 + 0.12 + s * 0.6, r, m); }
      const pk = Math.min(x - 344, 660 - x, 412 - y, y - 330) + wob(x, y, 7); if (pk > 0 && !(y < 356 && x < 420)) { if (y > 398 || Math.abs(x - 424) < 9 || Math.abs(x - 536) < 9) return spave(x, y, n * 0.8 + 0.1, r, m); return sgr(x, y, n * 0.8 + 0.1 + s, r, m); }
      return scob(x, y, n * 0.84 + 0.1 + s, r, m);
    },
    then(t) { scatter(30, 31, (x, y) => tuft(t, x, y, ['#3a6e44', '#5e9850', '#94c068', '#d4e494']), [450, 344, 652, 392]); },
  });
}
const SARAJEVO = {
  ground: sarajevo, folk, art, more: EXTRA, rise: SRISE, haze: [60, '#f4f0dc', 0.32], after: far(2),
  set: [
    ['z_read', 96, 96], ['z_bakery', 192, 96], ['z_clock', 504, 80], ['z_sailor', 600, 96], ['z_hall', 344, 128], ['z_coffee', 80, 176], ['z_print', 192, 176], ['z_lodge', 528, 176], ['z_kiosk', 616, 192], ['z_station', 136, 418], ['z_homeA', 424, 400], ['z_homeB', 536, 400],
    at('z_motor', 20, 13, 24, 13), one('z_lamp', 14, 12), one('z_lamp', 27, 12), ['z_flagA', 250, 142], ['z_flagA', 442, 142], at('z_papers', 13, 24, 15, 24), solidAt('z_engine', 350, 432, 18, 26, 25, 26), at('z_board', 16, 21, 18, 21), at('w_bench', 38, 21, 40, 21), at('w_chess', 1, 13, 3, 13), at('q_barrels', 2, 24, 3, 24),
    ['v_plane', 0, 124], one('v_plane', 39, 4), one('v_plane', 27, 5), one('y_roseB', 14, 5), one('q_bush', 34, 5), ['v_plane', 334, 372, 20, 22, 21, 22], one('v_plane', 38, 25), one('y_roseB', 30, 24), ['v_plane', 8, 210], ['q_bush', 664, 330], one('q_bush', 1, 11),
    ['v_duck', 300, 286, undefined, 0, 0, 0, { zy: 1 }], ['v_duck', 322, 278, undefined, 0, 0, 0, { zy: 1 }], ['t_dugout', 400, 294, undefined, 0, 0, 0, { zy: 2 }],
  ],
  busy: [['z_gent', 262, 206, 0], ['z_lady', 372, 196, 1], ['z_austrian', 298, 142, 0], ['z_austrian', 390, 142, 1], ['z_bosnian', 158, 206, 1], ['z_boy', 296, 344, 0], ['z_lady', 646, 372, 1], ['z_gent', 230, 362, 1]],
  walks: [{ sprite: 'z_lady', path: [[30, 12.6], [36, 12.6]], speed: 12, pause: 2800 }, { sprite: 'z_boy', path: [[31, 13.4], [31, 20.4], [25, 20.4]], speed: 17, pause: 2000 }, { sprite: 'z_bosnian', path: [[3, 7.4], [14, 7.4]].map(([a]) => [a, 12.8]), speed: 13, pause: 3000 }],
  hens: [], smoke: [[374, 372, 0xe8e4e0], [16, 20, 0xd8d0cc]], front: [['v_frontB', 40, 474, {}], ['v_frontB', 640, 478, { flip: 1 }]],
};

// ------------------------------------------------------------ The Western Front
const FMUD = pal('#4a3830', '#5e483a', '#745a46', '#8c7056', '#a88c6e'), FDK = pal('#33282a', '#443432', '#58443a', '#6e5846', '#8a7058'), FGR = pal('#4a5c38', '#607044', '#7c8850', '#9ca464', '#c4c488'), FWAT = pal('#4a5a66', '#5e7078', '#7c8e90', '#a8b4ac', '#d8d8c4'), FROAD = pal('#6e5844', '#866c52', '#9e8264', '#b89c7c', '#d2b898');
const fmud = earth(FMUD), fdk = earth(FDK), fgr = grass(FGR, { flowers: pal('#d8382e', '#e84a3a'), rare: 0.965 }), froad = earth(FROAD), fduck = planks(pal('#4a3628', '#664a34', '#846446', '#a08058', '#bc9c70'), 6, true);
const FSKY = [pal('#a85a48', '#b86a50', '#c87e5c'), pal('#6a4448', '#7a4e4a', '#8a5c50'), pal('#3e3036', '#4a383a', '#5a4642')];
const FRISE = [{ on: [[0, 1, 8, 9], [9, 1, 23, 11], [24, 1, 43, 9]], h: 1, look: bank(pal('#33282a', '#4a3832', '#64503f', '#7e664e', '#9a8064')), rough: 4, tread: pal('#c0a078', '#8a6e52', '#4a3a32'), steps: [[15, 17], [34, 36]] }]; FRISE.sky = 16;
const CRATERS = [[168, 88, 26, 11], [376, 56, 24, 10], [540, 104, 30, 12], [280, 146, 24, 10], [66, 140, 20, 8], [470, 138, 20, 8], [612, 42, 24, 10], [100, 66, 16, 7], [664, 118, 18, 8], [424, 392, 22, 9], [134, 372, 20, 8], [240, 60, 14, 6], [440, 40, 15, 6]];
const PITS = Array.from({ length: 28 * 44 }, (_, i) => CRATERS.filter(([cx, cy, rx, ry]) => Math.abs(cx - (i % 44) * 16 - 8) < rx * 1.4 + 8 && Math.abs(cy - (i / 44 | 0) * 16 - 8) < ry * 1.4 + 8)).map(l => l.length ? l : null);   // the craters near each tile
function front(S) {
  const tall = casts(S, FRONT); if (S.textures.exists('zg_front')) return 'zg_front'; const W = S.map.width, sl = swell(W, S.map.height, 50, 17), R = ridges(W, 5, 4, 5, 41);
  return land(S, 'zg_front', { rise: FRISE, tall,
    at(x, y, n, r, m) {
      if (y < 16) return hills(R, FSKY, pal('#f0a868', '#f8d098'), x, y, n, 16); const s = sl(x, y);
      const pits = PITS[(y >> 4) * 44 + (x >> 4)]; if (pits) for (const [cx, cy, rx, ry] of pits) { const u = (x - cx) / rx, v = (y - cy) / ry; if (u * u + v * v > 1.9) continue; const d = Math.sqrt(u * u + v * v) + (noise(x, y, 6, 3) - 0.5) * 0.16; if (d < 0.6) return step(FWAT, n * 0.5 + (v < 0 ? 0.1 : 0.4) + (noise(x, y * 3, 9, 5) > 0.66 ? 0.3 : 0), x, y); if (d < 1) return v < 0 ? step(FDK, 0.1 + n * 0.2, x, y) : step(FMUD, 0.4 + n * 0.3, x, y); if (d < 1.28) return step(FMUD, (v < 0 ? 0.95 : 0.5) + n * 0.1, x, y); }
      if (y < 192) { const g = noise(x, y, 16, 23); return g > 0.62 ? fdk(x, y, n * 0.8 + 0.12 + s, r, m) : fmud(x, y, n * 0.8 + 0.02 + s * 1.3, r, m); }
      if (y < 290) { if (y > 211 && y < 281 && x > 12 && x < 692) { const e = Math.min(y - 214, 278 - y) + wob(x, y, 2); if (e > 0) return (x % 62) < 2 ? FDK[0] : fduck(y, x, n * 0.9 + 0.1, r, m); } return fdk(x, y, n * 0.7 + 0.06, r, m); }
      const p = Math.min(y - 334, 382 - y) + wob(x, y, 8); if (p > 0) { const t = Math.abs((y - 346) % 18); return t < 3 ? step(FROAD, n * 0.3, x, y) : froad(x, y, n * 0.8 + 0.1 + s, r, m); }
      const g = noise(x, y, 34, 27) * 0.8 + n * 0.16 + (y > 384 ? 0.18 : 0); return g > 0.52 ? fgr(x, y, n * 0.8 + 0.08 + s, r, m) : fmud(x, y, n * 0.8 + 0.06 + s, r, m);
    },
    then(t) { scatter(40, 31, (x, y) => tuft(t, x, y, ['#4a5c38', '#70804a', '#a0a868', '#d0cc94']), [16, 392, 690, 440]); scatter(26, 9, (x, y) => { t.R('#8a7a6a', x, y, 4, 1); t.R('#c8b8a0', x + 1, y - 1, 2, 1); }, [20, 24, 690, 150]); },
  });
}
const FRONT = {
  ground: front, folk, art, more: EXTRA, rise: FRISE, haze: [80, '#f0b078', 0.24],
  set: [
    ['z_dugout', 344, 256], ['z_bags112', 72, 164], ['z_bags96', 192, 196], ['z_bags96', 336, 196], ['z_bags96', 440, 164], ['z_bags80', 520, 164], ['z_bags96', 640, 164], ['z_bags80', 56, 304], ['z_bags96', 192, 304], ['z_bags96', 272, 320], ['z_bags96', 416, 320], ['z_bags80', 504, 304], ['z_bags96', 640, 304],
    ['z_wire', 104, 128], ['z_wire', 288, 96], ['z_wire', 464, 128], ['z_wire', 608, 80], ['z_wire', 128, 64], one('z_deadA', 5, 5), one('z_deadB', 18, 2), one('z_deadA', 31, 3), one('z_deadB', 12, 8), one('z_deadA', 39, 8),
    ['z_gun', 584, 416], ['z_gun', 376, 416], ['z_ammo', 56, 416], ['z_ammo', 224, 416], ['z_ammo', 640, 384], at('z_kitchen', 9, 24, 11, 24), at('z_stretcher', 16, 25, 19, 25), at('z_tentM', 27, 25, 30, 25), at('z_shovels', 2, 20, 3, 20), at('z_shovels', 40, 13, 41, 13), at('z_ammo', 25, 13, 27, 13), at('q_horse', 1, 23, 2, 23),
    ['z_poppies', 176, 440], ['z_poppies', 330, 442], ['z_poppies', 500, 440], ['z_poppies', 560, 336], ['z_poppies', 30, 438], ['z_poppies', 660, 440], ['z_poppies', 290, 340], ['q_bush', 690, 420],
  ],
  busy: [['z_tommy', 62, 226, 0], ['z_tommyB', 118, 270, 1], ['z_poilu', 494, 226, 0], ['z_poilu', 600, 268, 1], ['z_senegal', 330, 378, 1], ['z_nurse', 304, 390, 1], ['z_tommy', 152, 392, 1], ['z_senegal', 560, 386, 0]],
  walks: [{ sprite: 'z_tommyB', path: [[7, 21.5], [7, 17.4]], speed: 14, pause: 2400 }, { sprite: 'z_poilu', path: [[26, 16.6], [38, 16.6]], speed: 13, pause: 2600 }, { sprite: 'z_tommy', path: [[3, 16.4], [16, 16.4]], speed: 12, pause: 3000 }],
  smoke: [[360, 40, 0x8a7c78], [650, 34, 0x8a7c78], [90, 36, 0x8a7c78], [182, 352, 0xd8d0c8]], fires: [[354, 236, 40]], front: [['z_poppies', 60, 466, { s: 1.6 }], ['z_poppies', 650, 468, { s: 1.6, flip: 1 }]],
};

// ------------------------------------------------------------ The home front
const WFLOOR = pal('#5a5a68', '#6c6e7a', '#82848e', '#9c9ea4', '#bebeba'), WBRICK = pal('#5e5660', '#746a70', '#8c8080', '#a89a92', '#c8baa8'), WROAD = pal('#6a5e5c', '#80726c', '#988880', '#b0a096', '#ccbeb0'), WGR = pal('#48663e', '#5e7e48', '#7c9a56', '#a4b870', '#d0d49a');
const wfloor = slab(WFLOOR, 16, 16, pal('#4a4a58')[0]), wbrick = weave(WBRICK, pal('#4a444e')[0]), wroad = cobble(WROAD), wgr = grass(WGR, { flowers: pal('#f4e8c0', '#f0c040'), rare: 0.985 });
const WSKY = [pal('#c89a80', '#d4a888', '#e0b894'), pal('#94706c', '#a47e74', '#b48e7e'), pal('#6a5058', '#785c60', '#8a6c6a')], WLOOK = masonry(pal('#5e3a36', '#7a4c42', '#945e50', '#b07864', '#cc9a80')), WTREAD = pal('#f0dcc0', '#c0a894', '#7a6660');
const WRISE = [{ on: [[0, 2, 39, 16]], h: 1, look: WLOOK, tread: WTREAD, steps: [[9, 12], [18, 22], [28, 31]] }, { on: [[0, 2, 39, 7]], h: 1, look: WLOOK, tread: WTREAD, steps: [[11, 13], [18, 22], [27, 29]] }]; WRISE.sky = 32;
function home(S) {
  const tall = casts(S, HOME); if (S.textures.exists('zg_home')) return 'zg_home'; const W = S.map.width, sl = swell(W, S.map.height, 56, 27);
  const roofs = k => { const w = [46, 30][k], y0 = [12, 21][k]; return x => { const a = Math.floor((x + k * 13) / w), u = (x + k * 13) % w, h = y0 - hash(a, k, 5) * 7; if (u > w * 0.6 && u < w * 0.6 + 4 && hash(a, k, 7) > 0.35) return h - 11; return h + Math.abs(u - w / 2) * (hash(a, k, 6) > 0.5 ? 0.24 : 0); }; }, A = roofs(0), B = roofs(1);
  return land(S, 'zg_home', { rise: WRISE, tall,
    at(x, y, n, r, m) {
      if (y < 32) { if (y > B(x)) return hash(x >> 2, y >> 2, 3) > 0.86 && y > B(x) + 3 ? pal('#ffd890')[0] : step(WSKY[2], n * 0.7, x, y); if (y > A(x)) return hash(x >> 2, y >> 2, 4) > 0.9 && y > A(x) + 3 ? pal('#f8c888')[0] : step(WSKY[1], n * 0.7, x, y); return mix(pal('#e8b890')[0], pal('#f8e0b4')[0], y / 32 + (noise(x, y * 3, 26, 5) - 0.5) * 0.7); } const s = sl(x, y);   // rooftops and chimneys in the smoke
      if (y < 128) { const q = Math.min(Math.abs(x - 328) - 22, Math.abs(y - 118) - 6); return q < 0 || y > 108 ? wroad(x, y, n * 0.8 + 0.1 + s, r, m) : wbrick(x, y, n * 0.8 + 0.08 + s, r, m); }
      if (y < 272) { const e = Math.min(x - 20, 620 - x); if (e < 0) return wbrick(x, y, n * 0.7, r, m); const line = Math.abs(x - 288) < 2 || Math.abs(x - 368) < 2; if (line && y > 146) return n > 0.2 ? pal('#e8b84a')[0] : WFLOOR[1]; const oil = noise(x, y, 14, 61); return oil > 0.78 ? step(WFLOOR, n * 0.3, x, y) : (x % 16 === 3 || x % 16 === 12) && (y % 16 === 3 || y % 16 === 12) ? WFLOOR[4] : wfloor(x, y, n * 0.8 + 0.12 + s * 0.6, r, m); }
      if (y < 338) return y > 332 ? (y === 333 ? WROAD[4] : WROAD[1]) : wroad(x, y, n * 0.84 + 0.12 + s + (Math.abs(((y - 288) % 22) - 11) < 2 ? -0.12 : 0), r, m);
      if (y >= 384 && y < 400) { const j = y - 384; if (j === 3 || j === 11) return pal('#d0d4da')[0]; if (j === 4 || j === 12) return pal('#4e4c58')[0]; if (x % 11 < 5) return step(pal('#5a4234', '#765844', '#927058'), 0.3 + n * 0.5, x, y); return step(WROAD, n * 0.5, x, y); } if (y > 378 && y < 406) return step(WROAD, 0.1 + n * 0.5, x, y);
      const g = noise(x, y, 30, 27) * 0.8 + n * 0.14; return g > 0.46 ? wgr(x, y, n * 0.8 + 0.08 + s, r, m) : wbrick(x, y, n * 0.8 + 0.1 + s, r, m);
    },
  });
}
const HOME = {
  ground: home, folk, art, more: EXTRA, rise: WRISE, haze: [80, '#f0c898', 0.3], after: far(2),
  set: [
    ['z_factory', 328, 114], solidAt('z_shedA', 88, 127, 1, 6, 9, 7), solidAt('z_shedB', 552, 127, 30, 6, 38, 7), ['z_belt', 160, 175], ['z_belt', 480, 175], ['z_belt', 160, 255], ['z_belt', 480, 255], ['z_press', 320, 224], ['z_shells', 48, 224], ['z_shells', 592, 224], ['z_bench', 120, 224], ['z_bench', 520, 224],
    solidAt('z_terA', 104, 434, 3, 25, 9, 26), solidAt('z_terB', 216, 434, 10, 25, 16, 26), solidAt('z_terC', 586, 434, 33, 25, 39, 26), ['z_wagon', 504, 396], at('z_engine', 20, 24, 27, 24, { flip: 1 }), one('z_lamp', 3, 22), one('z_lamp', 19, 22), one('z_lamp', 12, 7), one('z_lamp', 26, 7), at('z_board', 6, 19, 8, 19), at('z_board', 34, 21, 36, 21), at('z_ammo', 23, 22, 25, 22), at('q_barrels', 36, 9, 37, 9, {}), at('x_flagU', 15, 7, 15, 7),
    one('q_bush', 18, 26), one('y_roseB', 29, 26), one('q_bush', 1, 23), at('z_shells', 14, 13, 15, 13), at('z_shells', 26, 13, 27, 13), at('w_bench', 22, 26, 24, 26),
  ],
  busy: [['z_mun', 84, 196, 0], ['z_mun', 144, 196, 1], ['z_munB', 224, 194, 1], ['z_mun', 540, 194, 0], ['z_munB', 412, 274, 0], ['z_mun', 210, 272, 0], ['z_loader', 474, 388, 0], ['z_kid', 262, 366, 0], ['z_kid', 288, 370, 1], ['z_lady', 146, 326, 1]],
  walks: [{ sprite: 'z_loader', path: [[28, 9], [28, 21.6]], speed: 15, pause: 2400 }, { sprite: 'z_munB', path: [[17, 13.6], [17, 8.6]], speed: 13, pause: 2600 }, { sprite: 'z_lady', path: [[2, 20], [16, 20]], speed: 12, pause: 3000 }],
  smoke: [[253, 6, 0x9a8c88], [389, 8, 0x9a8c88], [348, 340, 0xe8e0dc], [318, 136, 0xe8e4e0], [150, 366, 0xb0a4a0]], lamps: [[57, 318], [313, 318]], fires: [[320, 198, 26]], front: [['v_frontB', 30, 472, {}], ['v_frontB', 620, 474, { flip: 1 }]],
};

// ------------------------------------------------------------ Versailles
const VPAV = pal('#c0a888', '#d4bea0', '#e6d4b6', '#f4e6cc', '#fff8e6'), VGRV = pal('#c8aa82', '#d8be96', '#e8d2ac', '#f4e2c2', '#fff2da'), VGR = pal('#3f8048', '#56984e', '#76b45a', '#a4d070', '#d8ec9c'), VWAT = pal('#3a7a94', '#4a90a4', '#66a8b4', '#94c8c8', '#d0ece4', '#ffffff'), VDIA = pal('#b88a78', '#cc9e8a', '#e0b8a0', '#eccab4', '#f8e0cc');
const vpav = slab(VPAV, 16, 16, pal('#b09a7c')[0]), vdia = slab(VDIA, 16, 16, pal('#b09a7c')[0]), vgrv = earth(VGRV), vgr = grass(VGR), vwat = water(VWAT);
const VLOOK = masonry(pal('#8c7a66', '#aa9680', '#c8b498', '#e0ceb0', '#f6e8cc')), VTREAD = pal('#fffaec', '#e4d4b8', '#a08c74');
const VRISE = [{ on: [[0, 1, 41, 26]], h: 1, look: VLOOK, tread: VTREAD, steps: [[18, 23]] }, { on: [[0, 1, 41, 9]], h: 1, look: VLOOK, tread: VTREAD, steps: [[18, 23]] }];
const BLOOM = pal('#e84a5a', '#f8c848', '#f4f0f4', '#c868b8');
function paris(S) {
  const tall = casts(S, PARIS); if (S.textures.exists('zg_paris')) return 'zg_paris'; const sl = swell(S.map.width, S.map.height, 60, 37);
  return land(S, 'zg_paris', { rise: VRISE, tall,
    at(x, y, n, r, m) {
      const s = sl(x, y); if (y < 20) return step(VGR, n * 0.4 + 0.1 + (hash(x >> 2, y >> 2, 4) - 0.5) * 0.3, x, y);
      if (y < 160) { const c = ((x >> 4) + (y >> 4)) % 2; return (c ? vpav : vdia)(x, y, n * 0.8 + 0.14 + s * 0.6, r, m); }
      if (x >= 304 && x < 368 && y >= 240 && y < 368) { const q = Math.min(x - 304, 367 - x, y - 240, 367 - y); return q < 4 ? (q < 1 ? VPAV[0] : VPAV[4]) : q < 6 ? VWAT[0] : surf(vwat, VWAT[5], q + 4, x, y, n, r, m, 0.02); }
      if (x >= 294 && x < 378 && y >= 230 && y < 378) return vpav(x, y, n * 0.8 + 0.16, r, m);
      for (const x0 of [96, 432]) if (x >= x0 && x < x0 + 144 && y >= 240 && y < 336) {   // a pattern of clipped beds
        const u = x - x0 - 72, v = y - 288, d = Math.hypot(u / 1.5, v), a = Math.atan2(v, u / 1.5), ring = 22 + Math.sin(a * 6) * 5; if (d < 9) return d < 7 ? BLOOM[Math.floor(hash(x >> 1, y >> 1, 3) * 4)] : VGRV[4]; if (Math.abs(u) < 5 || Math.abs(v) < 4) return vgrv(x, y, n * 0.8 + 0.2, r, m); if (Math.abs(d - ring) < 2.6) return step(VGR, n * 0.35, x, y); if (d < ring && d > 11) return hash(x >> 1, y >> 1, 7) > 0.6 ? BLOOM[(u > 0 ? 1 : 0) + (v > 0 ? 2 : 0)] : vgr(x, y, n * 0.8 + 0.1, r, m); const e = Math.min(72 - Math.abs(u), 48 - Math.abs(v)); if (e > 3 && e < 7) return hash(x >> 1, y >> 1, 9) > 0.5 ? BLOOM[(Math.floor(x / 24) + Math.floor(y / 24)) % 4] : VGR[1]; return vgr(x, y, n * 0.8 + 0.12 + s, r, m); }
      for (const [a, c] of [[14, 70], [602, 658]]) { const q = Math.min(x - a, c - x, y - 222, 362 - y); if (q > 0) return q < 3 ? VPAV[4] : vgr(x, y, n * 0.8 + 0.1 + s, r, m); }
      if (y > 440) return ((x >> 4) + (y >> 4)) % 2 ? vpav(x, y, n * 0.8, r, m) : vdia(x, y, n * 0.8, r, m);
      return vgrv(x, y, n * 0.76 + 0.12 + s * 0.8 + (y % 9 === 0 && n > 0.5 ? 0.1 : 0), r, m);
    },
  });
}
const PARIS = {
  ground: paris, folk, art, more: EXTRA, rise: VRISE, haze: [50, '#fff4d8', 0.24],
  set: [
    ['z_palace', 344, 115], ['z_confer', 168, 112], ['z_confer', 504, 112], ['z_hedgeW', 160, 240], ['z_hedgeW', 160, 352], ['z_hedgeV', 88, 340], ['z_hedgeW', 512, 240], ['z_hedgeW', 512, 352], ['z_hedgeV', 584, 340], one('z_lamp', 16, 12), one('z_lamp', 25, 12), one('z_lamp', 16, 23), one('z_lamp', 25, 23),
    ['z_jet', 336, 296], ['z_jet', 336, 350], ['z_flagF', 256, 156], ['z_flagUS', 432, 156], ['x_flagU', 232, 156], ['z_flagF', 456, 156], one('z_statue', 2, 17), one('z_statue', 2, 21), one('z_statue', 39, 17), one('z_statue', 39, 21), one('z_statue', 13, 3), one('z_statue', 29, 3), at('z_flowers', 1, 5, 4, 5), at('z_flowers', 36, 7, 39, 7),
    one('y_cyp', 3, 18), one('y_cyp', 38, 18), one('y_cyp', 6, 2), one('y_cyp', 9, 2), one('y_cyp', 33, 2), one('y_cypB', 36, 2), one('y_cypB', 2, 23), one('y_cypB', 39, 23), at('z_motor', 30, 26, 34, 26, {}), at('w_bench', 9, 23, 11, 23), at('w_bench', 31, 23, 33, 23), ['z_flowers', 216, 220], ['z_flowers', 456, 220],
  ],
  busy: [['z_dip', 136, 128, 0], ['z_dip', 210, 128, 1], ['z_dip', 470, 128, 0], ['z_dip', 548, 128, 1], ['z_poilu', 322, 124, 0], ['z_poilu', 370, 124, 1], ['z_reporter', 286, 206, 0], ['z_reporter', 392, 210, 1], ['z_gardener', 122, 330, 0], ['z_gardener', 552, 262, 1]],
  walks: [{ sprite: 'z_paris', path: [[24, 13], [24, 22]], speed: 12, pause: 3000 }, { sprite: 'z_dip', path: [[17, 21], [17, 13.4]], speed: 12, pause: 2600 }, { sprite: 'z_reporter', path: [[8, 25.4], [18, 25.4]], speed: 14, pause: 2600 }],
  front: [['v_frontB', 40, 496, {}], ['v_frontB', 640, 498, { flip: 1 }]],
};

// ------------------------------------------------------------ Bombay
const OSTONE = pal('#8a6e64', '#a48678', '#be9e8c', '#d4b8a2', '#eed8c0'), OEARTH = pal('#7e4c38', '#985e44', '#b07454', '#c89070', '#e0b294'), OSEA = pal('#1c5058', '#28666a', '#3a8080', '#64a49a', '#a0ccb8', '#eefaf0'), OGR = pal('#2c6442', '#3f7e4a', '#5c9c54', '#8cbc6c', '#c4dc94'), OSAND = pal('#c09a74', '#d4b28a', '#e6caa2', '#f4e0bc', '#fff2d8');
const ostone = slab(OSTONE, 16, 9, pal('#74584e')[0], { worn: 1 }), oearth = earth(OEARTH), osea = water(OSEA), ogr = grass(OGR, { flowers: pal('#ffffff', '#f0a040', '#e84a6a'), rare: 0.982 }), osand = earth(OSAND);
const OLOOK = masonry(pal('#5e4844', '#7a5e56', '#96786a', '#b29482', '#d0b4a0')), OTREAD = pal('#fbe8d0', '#ceb09a', '#84685c');
const ORISE = [{ on: [[9, 1, 41, 17]], h: 1, look: OLOOK, tread: OTREAD, steps: [[10, 12], [16, 20], [30, 32]] }, { on: [[9, 1, 41, 7]], h: 1, look: OLOOK, tread: OTREAD, steps: [[16, 18], [23, 25], [34, 36]] }];
const OROAD = roads([[128, 146, 660, 146, 12], [270, 160, 282, 440, 11], [270, 274, 660, 278, 8], [128, 298, 660, 308, 10], [490, 160, 500, 300, 9], [310, 420, 330, 448, 14], [376, 104, 392, 146, 9], [576, 96, 590, 146, 7], [210, 96, 222, 146, 7]]);
function bombay(S) {
  const tall = casts(S, BOMBAY); if (S.textures.exists('zg_bombay')) return 'zg_bombay'; const sl = swell(S.map.width, S.map.height, 56, 47);
  return land(S, 'zg_bombay', { rise: ORISE, tall,
    at(x, y, n, r, m) {
      const s = sl(x, y); if (x >= 48 && x < 144 && y >= 304 && y < 352) return y < 306 || y > 349 ? pal('#3a2a28')[0] : DECK(y, x, n, r, m);
      if (x < 112) return surf(osea, OSEA[5], 111 - x + wob(x, y, 1), x, y, n, r, m, 0.02);
      if (x < 144) { const u = x - 112; return u % 11 === 0 ? OSTONE[4] : u % 11 === 10 ? OSTONE[0] : y % 24 === Math.floor(u / 11) * 9 % 24 ? OSTONE[0] : step(OSTONE, 0.24 + Math.floor(u / 11) * 0.22 + n * 0.24, x, y); }
      if (x >= 320 && x < 464 && y >= 196 && y < 272) { const q = Math.min(x - 320, 463 - x, y - 196, 271 - y); return q < 3 ? OSTONE[4] : osand(x, y, n * 0.8 + 0.12 + s, r, m); }
      const p = OROAD(x, y) + wob(x, y, 3); if (p > 0) { if (noise(x, y * 2, 12, 44) > 0.77) return step(OSEA.slice(2), 0.2 + n * 0.5, x, y); return p < 1.4 ? OSTONE[0] : ostone(x, y, n * 0.84 + 0.1 + s, r, m); }
      const g = noise(x, y, 34, 41) * 0.8 + n * 0.14 + s; return g > 0.44 ? ogr(x, y, n * 0.8 + 0.08 + s, r, m) : oearth(x, y, n * 0.82 + 0.1 + s, r, m);
    },
    then(t) { scatter(60, 31, (x, y) => OROAD(x, y) > -3 || (x > 312 && x < 470 && y > 190 && y < 278) || tuft(t, x, y, ['#2c6442', '#4c8c50', '#84b868', '#ccdc94']), [152, 20, 660, 440]); scatter(26, 15, (x, y) => t.R(x % 3 > 1 ? '#f0a030' : '#f4f0e4', x, y, 2, 1), [330, 200, 456, 268]); },
  });
}
const BOMBAY = {
  ground: bombay, folk, art, more: EXTRA, rise: ORISE,
  set: [
    ['z_clerk', 211, 96], ['z_trade', 392, 114], ['z_law', 576, 96], ['z_spin', 208, 240], ['z_soldier', 592, 224], ['z_farmer', 208, 384], ['z_poet', 584, 384], ['z_study', 400, 400], ['w_stSpice', 264, 272], ['z_khadi', 536, 272], ['w_stFruit', 248, 416], ['z_charkha', 200, 416], ['z_charkha', 154, 414], ['z_cottonbales', 160, 80],
    at('z_platform', 22, 12, 26, 12), at('z_khadi', 30, 25, 33, 25), at('z_khadi', 29, 12, 32, 12), one('k_palm', 40, 4), one('k_palmB', 17, 2), one('v_banana', 31, 5), one('v_banana', 10, 7), ['m_banyan', 624, 288, 38, 16, 39, 17], one('y_mango', 28, 20), one('v_banana', 21, 24), one('k_palm', 40, 23), one('k_palmB', 10, 23), one('y_roseB', 34, 15), one('v_banana', 32, 22), one('y_mangoB', 39, 10), one('k_palmB', 10, 16), one('q_bush', 29, 23), at('q_barrels', 9, 20, 10, 20), at('z_cottonbales', 10, 18, 12, 18, {}),
    ['b5_dhow', 40, 150], ['b5_dhow', 56, 420], ['t_dugout', 58, 246], ['t_dugout', 30, 380], ['k_palm', 664, 60], ['k_palmB', 668, 330], ['v_banana', 664, 440],
  ],
  busy: [['z_sari', 322, 288, 0], ['z_congress', 344, 246, 0], ['z_congress', 432, 246, 1], ['z_sariB', 336, 224, 0], ['z_bkid', 446, 228, 1], ['z_umbrella', 470, 152, 1], ['z_docker', 116, 330, 1], ['z_sariB', 306, 424, 1], ['z_congress', 420, 432, 1]],
  walks: [{ sprite: 'z_umbrella', path: [[13, 8.6], [22, 8.6]], speed: 12, pause: 3000 }, { sprite: 'z_docker', path: [[5, 20], [13, 20]], speed: 15, pause: 2200 }, { sprite: 'z_sari', path: [[37, 18.8], [24, 18.8]], speed: 12, pause: 2800 }],
  hens: [[300, 368], [312, 376]], front: [['w_frontJ', 60, 474, {}], ['k_palm', 650, 494, { s: 1.4 }]],
};

// ------------------------------------------------------------ Cairo
const KEARTH = pal('#a8764e', '#c08e60', '#d4a676', '#e6c092', '#f6dab0'), KPAVE = pal('#a8845c', '#c09c70', '#d4b488', '#e6caa0', '#f6e2be'), KNILE = pal('#1f5c6c', '#2c7480', '#409094', '#70b2a4', '#acd4bc', '#f4fcf0'), KGR = pal('#3a7040', '#528a48', '#74a852', '#a4c868', '#d8e498'), KSOIL = pal('#5a4030', '#74543e', '#8e6c50', '#a88664');
const kearth = earth(KEARTH), kpave = slab(KPAVE, 14, 9, pal('#98744e')[0], { worn: 1 }), knile = water(KNILE), kgr = grass(KGR);
const KSKY = [pal('#e8c8a0', '#ecd0a8', '#f0d8b0'), pal('#d8ac7c', '#e0b888', '#e8c498'), pal('#5a8a50', '#6c9c58', '#88b068')], KLOOK = masonry(pal('#7e5a40', '#9a7252', '#b48c66', '#cca882', '#e6caa0')), KTREAD = pal('#fff0d0', '#dcbc92', '#94714f');
const KRISE = [{ on: [[20, 2, 43, 12]], h: 1, look: KLOOK, tread: KTREAD, steps: [[21, 24], [29, 31], [35, 39]] }, { on: [[24, 2, 43, 7]], h: 1, look: KLOOK, tread: KTREAD, steps: [[33, 35]] }]; KRISE.sky = 32;
const KROAD = roads([[0, 222, 704, 226, 14], [350, 170, 370, 222, 8], [380, 126, 700, 136, 7], [540, 110, 556, 136, 9], [440, 240, 456, 420, 8], [340, 330, 480, 340, 7], [540, 240, 556, 420, 8], [470, 410, 660, 422, 9], [560, 330, 680, 340, 7]]);
function cairo(S) {
  const tall = casts(S, CAIRO); if (S.textures.exists('zg_cairo')) return 'zg_cairo'; const W = S.map.width, sl = swell(W, S.map.height, 56, 57), rows = S.rows.map(r => r.replace(/v/g, '~').replace(/ /g, '.')), edge = river({ ...S, rows, map: S.map }), R = ridges(W, 22, 3, 5, 71);
  const PYR = [[52, 26, 25], [104, 20, 19], [140, 13, 12]];
  return land(S, 'zg_cairo', { rise: KRISE, tall,
    at(x, y, n, r, m) {
      if (y < 32) { if (y <= R[0][x] + 4) for (const [cx, h, w] of PYR) { const j = y - (28 - h), e = j / h * w * 1.3; if (j >= 0 && Math.abs(x - cx) <= e) return x < cx + e * 0.2 ? step(pal('#e0b880', '#ecc890', '#f8dca8'), 0.5 + n * 0.4 - (y % 3 === 0 ? 0.2 : 0), x, y) : step(pal('#a87c5c', '#b88a66', '#c89a74'), 0.4 + n * 0.4 - (y % 3 === 0 ? 0.2 : 0), x, y); } return hills(R, KSKY, pal('#a8d0e0', '#fbe8c4'), x, y, n, 32); } const s = sl(x, y);
      const e = edge(x, y) + wob(x, y, 5); if (y >= 208 && y < 256 && x >= 156 && x < 308) return y < 212 || y > 252 ? (y === 211 || y === 253 ? KPAVE[4] : y < 212 ? KPAVE[1] : KPAVE[0]) : (x % 40) < 2 ? KPAVE[0] : kpave(x, y, n * 0.8 + 0.14, r, m);
      if (e < 0) return surf(knile, KNILE[5], -e, x, y, n, r, m, 0.02); if (e < 10 && x < 330) return e < 2 ? KSOIL[0] : kgr(x, y, n * 0.6 + 0.02, r, m);
      const p = KROAD(x, y) + wob(x, y, 5); if (p > 0) return p < 1.4 ? KEARTH[0] : y > 200 && y < 246 ? kpave(x, y, n * 0.8 + 0.14 + s, r, m) : kearth(x, y, n * 0.8 + 0.2 + s, r, m);
      if (x < 320 && e > 0 && x < 260) { const a = Math.floor((x + wob(y, x, 3)) / 62), bed = (x + wob(y, x, 3)) % 62, rw = Math.floor(y / 56); if (bed < 4 || y % 56 < 4) return bed > 1 && bed < 3 ? KNILE[2] : step(KSOIL, 0.6 + n * 0.4, x, y); const c = hash(a, rw, 5); if (c < 0.36) { const f = y % 7; return f < 2 ? KSOIL[0] : hash(x >> 1, y >> 1, 8) > 0.72 ? pal('#fbf6ec')[0] : step(KGR, (f > 4 ? 0.7 : 0.35) + n * 0.3, x, y); } if (c < 0.68) { const f = (x + y) % 6; return step(pal('#8a7a34', '#b09a44', '#d0bc5c', '#ecdc8c'), (f < 2 ? 0 : 0.4) + n * 0.6, x, y); } const f = y % 6; return f < 2 ? step(KSOIL, n * 0.5, x, y) : kgr(x, y, n * 0.8 + (f > 3 ? 0.16 : 0), r, m); }   // cotton, wheat and beans in squares between ditches
      if (y > 32 && y < 126 && x > 392) { const g = Math.min(y - 100, 0); return noise(x, y, 26, 9) > 0.52 && y < 112 ? kgr(x, y, n * 0.8 + 0.1 + s, r, m) : kpave(x, y, n * 0.8 + 0.12 + s, r, m); }
      return kearth(x, y, n * 0.82 + 0.1 + s, r, m);
    },
    then(t) { scatter(30, 31, (x, y) => KROAD(x, y) > 0 || tuft(t, x, y, ['#7a8a48', '#a0ac58', '#ccc87c', '#f0e4a4']), [340, 260, 690, 440]); },
  });
}
const CAIRO = {
  ground: cairo, folk, art, more: EXTRA, rise: KRISE, haze: [64, '#fcecc8', 0.34], after: far(2),
  set: [
    ['z_schol', 344, 80], ['z_resid', 552, 112], ['z_laund', 352, 176], ['z_teach', 448, 176], ['z_cotton', 536, 192], ['z_donk', 640, 192], ['z_soup', 392, 320], ['z_refuge', 488, 336], ['z_lodger', 648, 320], ['z_guest', 568, 352], ['z_mosque', 408, 400], ['z_student', 536, 400], ['z_mudA', 72, 112], ['z_mudB', 56, 336], ['z_mudC', 104, 368], ['w_jars', 336, 112], ['w_grain', 472, 208], ['y_stFruit', 600, 288],
    at('z_shaduf', 12, 21, 13, 21), at('z_shaduf', 8, 10, 9, 10), one('k_palm', 1, 5), one('k_palmB', 7, 2), one('k_palm', 1, 9), one('k_palmB', 9, 17), one('k_palm', 1, 17), one('k_palmB', 9, 25), one('q_bush', 23, 4), one('k_palmB', 41, 5), one('y_roseB', 28, 6), one('y_roseB', 40, 7), one('k_palm', 24, 10), at('z_donkey', 35, 12, 36, 12, {}), at('z_donkey', 33, 16, 34, 16, { flip: 1 }), at('y_stPots', 40, 13, 42, 13), at('z_board', 41, 15, 42, 15, {}), one('z_flagE', 20, 16), one('z_flagE', 31, 16), one('x_flagU', 28, 4), one('k_palm', 30, 26), one('k_palmB', 42, 22), at('z_cottonbales', 31, 13, 32, 13, {}), ['v_buffalo', 146, 300], one('q_bush', 37, 25),
    ['b5_dhow', 200, 130], ['b5_dhow', 274, 330], ['t_dugout', 306, 420], ['w_reeds', 180, 330], ['w_reeds', 330, 300], ['w_reeds', 150, 70], ['w_reeds', 250, 190],
  ],
  busy: [['z_flagman', 404, 266, 0], ['z_veil', 424, 256, 0], ['z_worker', 346, 260, 0], ['z_effendi', 442, 264, 1], ['z_worker', 502, 258, 1], ['z_galab', 640, 282, 1], ['z_fellah', 122, 152, 1], ['z_fellah', 60, 270, 0], ['z_jug', 150, 372, 1], ['z_tommy', 500, 130, 0], ['z_tommy', 606, 130, 1], ['z_ckid', 520, 270, 0]],
  walks: [{ sprite: 'z_veil', path: [[25, 15.8], [38, 15.8]], speed: 12, pause: 2400 }, { sprite: 'z_galab', path: [[4, 14.2], [16, 14.2]], speed: 13, pause: 2800 }, { sprite: 'z_ckid', path: [[37, 23], [32, 21.8]], speed: 16, pause: 2200 }],
  hens: [[90, 130], [100, 138], [140, 390]], smoke: [[64, 60, 0xe8dcc8]], front: [['t_front', 60, 472, {}], ['k_palm', 680, 496, { s: 1.4 }]],
};

export const WORLDS = { sarajevo: SARAJEVO, front: FRONT, home: HOME, paris: PARIS, bombay: BOMBAY, cairo: CAIRO };

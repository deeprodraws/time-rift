// The six places of chapter 19. Each has its own light, ground, height and daily life.
//   Mexico 1810        a hot clear morning: pink parish church, painted houses round a stone plaza, corn below
//   The Andes 1817     thin cold light: a cliff road, a gorge with rope bridges, the camp in the snow
//   Mexico 1867        late golden afternoon: the government palace, the Hill of Bells, a village
//   Buenos Aires 1890  a bright sea morning: the customs house, iron houses, docks stepping down to the river
//   Rio 1888           a warm blue bay: steep rocks in the sea, tiled houses, coffee on terraces
//   Panama 1914        wet green jungle, red earth, the walls of the canal
import { land, pal, slab, cobble, dirt, rut, earth, grass, planks, water, mix, noise, hash, step, fineAt } from '../../core/terrain.js';
import { masonry, bank } from '../../core/height.js';
import { swell, wob, ridges, hills, scatter, tuft } from '../ch3/worlds.js';
import { some, at, one, casts, roads, surf, DECK, quay } from '../ch18/worlds.js';
import { GOODS as EAST } from '../ch4/goods.js';
import { GOODS as TOWN } from '../ch6/goods.js';
import { GOODS as SAHEL } from '../ch7/goods.js';
import { GOODS as SPICE } from '../ch10/goods.js';
import { GOODS as SHAH } from '../ch15/goods.js';
import { BUILDINGS as SHAHB } from '../ch15/buildings.js';
import { GOODS as EMPIRE } from '../ch18/goods.js';
import { BUILDINGS as EMPIREB } from '../ch18/buildings.js';
import { GOODS as WAR } from '../ch22/goods.js';
import { FOLK, GOODS } from './goods.js';
import { BUILDINGS } from './buildings.js';

const art = {
  ...GOODS, ...BUILDINGS, ...some(EAST, 'v_duck', 'v_jungle', 'v_banana', 'v_plane', 'v_frontB', 'v_frontG'), ...some(TOWN, 'q_barrels', 'q_bush', 'q_horse', 'q_cart', 'q_net', 'q_stfruit', 'q_stpots', 'q_stcloth', 'q_firB'), ...some(SAHEL, 't_front', 't_fern', 't_dugout', 't_tree', 'z_rock', 'z_rocks'), ...some(SPICE, 'l_corn', 'l_agave', 'l_ichu', 'l_orange', 'l_barrow', 'l_mat', 'm_banyan'),
  ...some(SHAH, 'y_rose', 'y_roseB', 'y_judas', 'y_melons', 'y_cypB', 'y_lotus'), ...some(SHAHB, 'c15_crates'), ...some(EMPIRE, 'x_fire', 'x_pole', 'x_wash', 'x_cannon', 'x_kegs', 'x_table', 'x_flagU'), ...some(EMPIREB, 'x_indiaman', 'x_steamer'), ...some(WAR, 'z_cottonbales', 'z_donkey', 'z_motor', 'z_papers', 'z_flagUS'),
};
const folk = FOLK, EXTRA = ['k_palm', 'k_palmB', 'k_goat', 'k_fountain', 'k_lamp'];
const put = (list, ...keys) => list.map(([c, r], i) => [keys[i % keys.length], c * 16 + 8, r * 16 + 16]);   // things standing on tiles that the map already closes
const solid = (k, x, y, c0, r0, c1, r1, o) => [k, x, y, c0, r0, c1, r1, o || {}];
const cloudy = (a, b, c, h) => (x, y, n) => { const f = y / h + (noise(x, y * 3.4, 40, 8) - 0.5) * 0.16, w = noise(x, y * 3.6, 34, 91), s = mix(a, b, Math.max(0, Math.min(1, f))); return w > 0.58 ? mix(s, c, Math.min(1, (w - 0.58) * 6)) : s; };
// far hills with a painted sky behind them; the last colours are nearest
const view = (R, cols, sky, x, y, n, snow) => { for (let k = R.length - 1; k >= 0; k--) if (y >= R[k][x]) { const lit = R[k][x + 5] < R[k][x], d = y - R[k][x]; if (snow && k < snow.length && d < 5 + noise(x, y, 6, 4) * 14 && noise(x * 1.5, y, 8, 6) > 0.26) return snow[k][lit ? 1 : 0]; const g = Math.max(-1, Math.min(1, (R[k][Math.max(0, x - 7)] - R[k][Math.min(R[k].length - 1, x + 7)]) * 0.09)); return step(cols[k], 0.42 + g * 0.24 + n * 0.4 - d * 0.004, x, y); } return sky(x, y, n); };
const peaks = (W, base, tall, wide, seed) => { const T = new Float32Array(W + 8).fill(base); for (let i = 0, c = 0; c < W + wide; i++, c += wide * (0.45 + hash(i, 1, seed) * 0.6)) { const h = tall * (0.5 + hash(i, 2, seed) * 0.5), w = wide * (0.7 + hash(i, 3, seed) * 0.5); for (let x = Math.max(0, Math.floor(c - w)); x < Math.min(W + 8, c + w); x++) T[x] = Math.min(T[x], base - h * (1 - Math.abs(x - c) / w) + (noise(x, i, 6, seed) - 0.5) * 6); } return T; };
const domes = (W, base, list) => { const T = new Float32Array(W + 8).fill(base); for (const [c, w, h] of list) for (let x = Math.max(0, Math.floor(c - w)); x < Math.min(W + 8, c + w); x++) T[x] = Math.min(T[x], base - h * (1 - Math.abs((x - c) / w) ** 2.4) ** 0.5 + (noise(x, c, 7, 5) - 0.5) * 3); return T; };

// ------------------------------------------------------------ Mexico, 1810
const HS = pal('#a07a68', '#b8907a', '#d0a890', '#e4c4a8', '#f8e0c4'), HE = pal('#b0743c', '#c88c4c', '#dca664', '#ecc080', '#fadca4'), HG = pal('#5a7a3c', '#7a9448', '#a0b058', '#ccc878', '#f0e6a4'), HW = pal('#1f6a86', '#2c8299', '#48a0ac', '#80c4bc', '#bce4d4', '#f8fffa'), HC = pal('#a8503c', '#c0644a', '#d47e5c');
const hs = cobble(HS), he = dirt(HE), hg = grass(HG), hw = water(HW), HLOOK = masonry(pal('#7a4a3c', '#96604c', '#b27c60', '#cc9a7a', '#e8bc98')), TREAD = pal('#fff0d8', '#dcbc9c', '#96705c');
const HRISE = [{ on: [[0, 6, 43, 18]], h: 1, look: HLOOK, tread: TREAD, steps: [[4, 5], [15, 18], [20, 24], [30, 33]] }]; HRISE.sky = 96;
function hidalgo(S) {
  const tall = casts(S, HIDALGO); if (S.textures.exists('lg_hidalgo')) return 'lg_hidalgo'; const W = S.map.width, sl = swell(W, S.map.height, 56, 7), R = [peaks(W, 84, 62, 74, 5), ...ridges(W, 52, 13, 20, 31).slice(1), ridges(W, 82, 0, 10, 41)[0]], SK = cloudy(...pal('#58a8e0', '#fbe8c0', '#ffffff'), 96), C = [pal('#9a94c0', '#aca4c8', '#c4b8d0'), pal('#a08098', '#b4929c', '#caa8a4'), pal('#9a7258', '#b08a64', '#c8a478'), pal('#6a8448', '#829a54', '#a0b468')];
  return land(S, 'lg_hidalgo', { rise: HRISE, tall,
    at(x, y, n, r, m) {
      if (y < 96) return view(R, C, SK, x, y, n); const s = sl(x, y);
      if (y >= 320 && y < 336 && x < 272) { const br = (x >= 64 && x < 96) || (x >= 240 && x < 272); if (br) return y < 322 || y > 333 ? HS[4] : hs(x, y, n * 0.8 + 0.16, r, m); const d = Math.min(y - 320, 335 - y); return d < 2 ? HS[d ? 1 : 3] : surf(hw, HW[5], d, x, y, n, r, m, 0.02); }
      if (y > 312 && y < 344 && x < 280) return step(HG, 0.3 + n * 0.5, x, y);
      if (x > 92 && x < 628 && y > 204 && y < 304) { const d = Math.hypot((x - 360) / 1.5, y - 250), k = d % 40; const e = Math.min(x - 93, 627 - x, y - 204, 303 - y); if (e < 3) return HS[e ? 1 : 4]; if (k < 5 || (d < 50 && Math.abs(Math.sin(Math.atan2(y - 250, (x - 360) / 1.5) * 4)) < 0.09)) return step(HC, n, x, y); return hs(x, y, n * 0.84 + 0.14 + s, r, m); }
      const rd = Math.min(y - 206, 242 - y) + wob(x, y, 5), dn = Math.min(x - 334, 385 - x) + wob(y, x, 5); if (rd > 0 || (y > 318 && dn > 0)) return (rd > 0 ? rut(y - 206, x, y) : rut(x - 334, y, x)) ? HE[r > 0.4 ? 1 : 0] : he(x, y, n * 0.8 + 0.22 + s, r, m);
      const f = Math.min(x - 26, 300 - x, y - 356, 462 - y); if (f > 0 && (y + wob(x, y, 1.6)) % 9 < 3) return HE[r > 0.8 ? 2 : r > 0.25 ? 1 : 0];
      const g = noise(x, y, 28, 5) * 0.8 + n * 0.12; return g > 0.5 ? hg(x, y, n * 0.8 + 0.1 + s, r, m) : he(x, y, n * 0.84 + 0.08 + s, r, m);
    },
    then(t) { scatter(44, 31, (x, y) => (x > 90 && x < 630 && y > 200 && y < 306) || tuft(t, x, y, ['#6a7a38', '#94a048', '#c8c068', '#f0e6a0']), [16, 104, 690, 460]); },
  });
}
const HIDALGO = {
  ground: hidalgo, folk, art, more: EXTRA, rise: HRISE, haze: [110, '#fff0d0', 0.3],
  set: [
    ['la_parish', 360, 208], ['la_casaA', 136, 208], ['la_casaB', 232, 208], ['la_casaC', 488, 208], ['la_casaD', 584, 208], ['la_casaE', 152, 400], ['la_casaF', 568, 384], ['la_casaG', 472, 448], ['k_fountain', 248, 256], ...put([[11, 17], [30, 17]], 'q_stfruit', 'q_stpots'), ...put([[3, 25], [15, 25], [17, 23], [4, 28], [14, 28]], 'l_corn'), ...put([[2, 11], [41, 11], [2, 17], [41, 19], [27, 22], [17, 27], [40, 27], [40, 17], [26, 25]], 'la_prickly', 'la_cactus', 'l_agave', 'la_cactus', 'l_agave', 'la_prickly', 'la_cactus', 'z_rock', 'z_rock'),
    one('y_judas', 4, 8), one('y_judas', 39, 7), at('q_cart', 38, 15, 41, 15), at('q_stcloth', 34, 17, 35, 17), at('z_donkey', 36, 17, 38, 17), one('l_agave', 38, 26), one('k_goat', 23, 27), at('l_mat', 12, 18, 14, 18, {}), one('y_roseB', 26, 21), one('la_prickly', 33, 27),
    ...Array.from({ length: 11 }, (_, i) => [i % 3 ? 'l_agave' : 'la_prickly', i % 2 ? 4 : 700, 130 + i * 32]), ['la_bunt', 184, 174, { zy: 900 }], ['la_bunt', 536, 174, { zy: 900 }],
  ],
  busy: [['la_campo', 326, 286, 0], ['la_campo', 414, 262, 1], ['la_campoB', 434, 276, 1], ['la_rebozo', 196, 286, 1], ['la_rebozoB', 512, 284, 1], ['la_criollo', 268, 236, 0], ['la_redcoat', 552, 252, 1], ['la_nino', 352, 292, 0], ['la_player', 262, 272, 0], ['la_campoB', 86, 376, 0], ['la_rebozo', 520, 404, 0]],
  walks: [{ sprite: 'la_rebozoB', path: [[16, 20.6], [16, 16.6], [13, 15.4]], speed: 12, pause: 2800 }, { sprite: 'la_campoB', path: [[22, 27], [22, 20.6]], speed: 13, pause: 2600 }, { sprite: 'la_criollo', path: [[26, 16.4], [38, 14.4]], speed: 11, pause: 3200 }],
  hens: [[210, 420], [430, 400], [600, 420]], front: [['l_agave', 60, 492, { s: 2 }], ['la_prickly', 660, 494, { s: 2 }]],
};

// ------------------------------------------------------------ The Andes, 1817
const AR = pal('#4a4a6a', '#5e5e80', '#7a7a98', '#9a9ab2', '#c0c2d4'), AS = pal('#a4b8dc', '#bccce8', '#d4e2f4', '#eaf2fc', '#ffffff'), AP = pal('#6a6478', '#827a8a', '#9c94a0', '#b8b0b8', '#d8d2d6'), AW = pal('#1f4a78', '#2c6294', '#4884b0', '#80b0cc', '#bcdcec', '#ffffff');
const asn = earth(AS), aro = earth(AR), apa = dirt(AP), awa = water(AW), ALOOK = bank(pal('#34345a', '#4a4a70', '#646488', '#8484a4', '#a8a8c0')), ATREAD = pal('#ffffff', '#c0c8dc', '#686c90');
const ARISE = [{ on: [[0, 0, 43, 21]], h: 1, look: ALOOK, rough: 3, tread: ATREAD, steps: [[5, 8], [19, 22], [24, 27], [37, 39]] }, { on: [[0, 0, 43, 7]], h: 1, look: ALOOK, rough: 3, tread: ATREAD, steps: [] }]; ARISE.sky = 112;
const rope = (x, y, n) => { const u = x & 31, j = y % 6; return u < 2 || u > 29 ? pal('#5a4034', '#c8a070')[y % 5 < 3 ? 1 : 0] : j < 1 ? pal('#241c38')[0] : step(pal('#7a5238', '#9a6c48', '#b88a5c', '#d0a878'), 0.35 + hash(y / 6 | 0, x >> 5, 4) * 0.4 + n * 0.3, x, y); };
function andes(S) {
  const tall = casts(S, ANDES); if (S.textures.exists('lg_andes')) return 'lg_andes'; const W = S.map.width, sl = swell(W, S.map.height, 56, 17), R = [peaks(W, 104, 92, 96, 7), peaks(W, 110, 66, 70, 13), peaks(W, 116, 34, 44, 19)], SK = cloudy(...pal('#2f64ac', '#bcdcf4', '#ffffff'), 100), C = [pal('#7c90c0', '#94a6d0', '#acbce0'), pal('#54649a', '#6c7cae', '#8a98c4'), pal('#3f4674', '#545c88', '#7078a0')], SN = [pal('#c8d8f4', '#ffffff'), pal('#a8bce4', '#f4f8ff'), pal('#94a8d4', '#dce8fa')];
  return land(S, 'lg_andes', { rise: ARISE, tall,
    at(x, y, n, r, m) {
      if (y < 112) return view(R, C, SK, x, y, n, SN); const s = sl(x, y);
      if (y < 128) return asn(x, y, n * 0.8 + 0.2, r, m);
      if (y < 190) { const d = Math.min(y - 143, 176 - y) + wob(x, y, 4); if (d > 0) return rut(y - 146, x, y, 14) ? AP[r > 0.4 ? 1 : 0] : apa(x, y, n * 0.8 + 0.2 + s, r, m); return noise(x, y, 14, 3) > 0.42 ? asn(x, y, n * 0.8 + 0.16 + s, r, m) : aro(x, y, n * 0.8 + 0.1, r, m); }
      if (y < 256) { if ((x >= 128 && x < 160) || (x >= 480 && x < 512)) return y < 194 || y > 252 ? step(AR, 0.7 + n * 0.3, x, y) : rope(x, y, n); const e = 192 + wob(x, 3, 5), f = 226 + wob(x, 9, 7), g = 250 + wob(x, 5, 4); if (y < e) return AS[4]; if (y < f) { const t = (y - e) / (f - e), k = noise(x, y * 0.5, 7, 41) * 0.6 + noise(x * 2, y * 0.6, 9, 42) * 0.4; return noise(x, y * 0.7, 9, 12) > 0.72 && t < 0.5 ? AS[2] : step(pal('#28284c', '#3a3a62', '#50507a', '#6c6c92', '#9090ac'), k * 0.9 - t * 0.45 + 0.24, x, y); } if (y < g) return surf(awa, AW[5], Math.min(y - f, g - y) + 1, x, y, n, r, m, 0.03); return step(AR, 0.55 + n * 0.4, x, y); }   // the gorge
      const pt = Math.min(x - 96, 150 - x) + wob(y, x, 9), p2 = Math.min(y - 324, 346 - y) + wob(x, y, 9), k = noise(x, y, 34, 5) * 0.8 + noise(x, y, 11, 6) * 0.28; if (p2 > 0 && y < 350) return k > 0.72 ? asn(x, y, n * 0.8 + 0.1, r, m) : apa(x, y, n * 0.8 + 0.12 + s, r, m); if (k > 0.42) return asn(x, y, n * 0.76 + 0.1 + s * 1.2, r, m); return k > 0.39 ? AS[1] : aro(x, y, n * 0.84 + 0.12 + s, r, m);
    },
    then(t) { scatter(40, 31, (x, y) => { t.R('#5e5e80', x, y, 5, 2); t.R('#9a9ab2', x, y - 1, 4, 1); t.R('#ffffff', x + 1, y - 2, 3, 1); }, [16, 262, 690, 460]); },
  });
}
const ANDES = {
  ground: andes, folk, art, more: EXTRA, rise: ARISE, haze: [120, '#d8e8fa', 0.34], flakes: 60,
  set: [
    ['la_tentA', 104, 320], ['la_tentB', 216, 320], ['la_tentB', 632, 320], ['x_fire', 168, 352], ['x_cannon', 408, 304], ['la_flagArg', 360, 320], ['la_packs', 152, 432], ['z_donkey', 514, 400], ['z_donkey', 556, 402], ['la_cragA', 56, 464], ['la_cragB', 376, 448], ['la_cragC', 664, 464], ['la_cragB', 264, 400], ...put([[3, 11], [19, 11], [26, 11], [40, 11], [5, 17], [28, 22], [12, 28], [38, 27]], 'z_rock', 'z_rocks'), ...put([[36, 17], [2, 22], [21, 25]], 'l_ichu'),
    one('z_rocks', 10, 24), at('x_kegs', 28, 18, 29, 18), at('la_packs', 40, 21, 42, 21), at('q_horse', 16, 20, 17, 20), at('q_horse', 14, 21, 15, 21, { flip: 1 }), one('l_ichu', 29, 26), one('l_ichu', 9, 17), one('l_ichu', 33, 17), at('z_rocks', 30, 27, 31, 27), one('x_fire', 34, 20), at('z_donkey', 13, 10, 15, 10, {}), at('z_donkey', 34, 9, 36, 9, {}),
    ...Array.from({ length: 12 }, (_, i) => ['z_rock', i % 2 ? 2 : 702, 290 + i * 16]),
  ],
  busy: [['la_granad', 352, 344, 0], ['la_granad', 392, 340, 1], ['la_granadB', 436, 326, 1], ['la_cookA', 184, 356, 1], ['la_granadB', 146, 350, 0], ['la_mulero', 486, 408, 0], ['la_muleroB', 584, 410, 1], ['la_granad', 526, 346, 0], ['la_mulero', 252, 176, 0], ['la_muleroB', 600, 160, 1]],
  walks: [{ sprite: 'la_granadB', path: [[8.6, 10], [8.6, 16.4]], speed: 11, pause: 2800 }, { sprite: 'la_muleroB', path: [[30.6, 16.4], [30.6, 10.4]], speed: 11, pause: 3200 }, { sprite: 'la_granad', path: [[31, 18.6], [36.4, 18.6]], speed: 12, pause: 2600 }],
  fires: [[168, 340, 34], [552, 324, 30]], front: [['z_rocks', 50, 490, { s: 2.4, tint: 0xb8c0e0 }], ['z_rock', 670, 494, { s: 2.2, tint: 0xb8c0e0 }]],
};

// ------------------------------------------------------------ Mexico, 1867
const ME = pal('#a86c3c', '#c0844a', '#d69e5e', '#e8b878', '#fad8a0'), MG = pal('#6a7038', '#8a8c42', '#b0a850', '#d8c670', '#f8e8a4'), MS = pal('#9a7060', '#b48874', '#cca28a', '#e2bea2', '#f8dcc0'), MH = pal('#94482c', '#b0603a', '#c87c4c', '#dc9a66', '#f0bc8a');
const me = dirt(ME), mg = grass(MG, { flowers: pal('#f8f0dc', '#f0a030', '#e0506a'), rare: 0.975 }), ms = slab(MS, 16, 16, pal('#8a6254')[0]), mh = dirt(MH), MLOOK = bank(pal('#6a3428', '#864634', '#a45e42', '#c07c56', '#dc9e74')), MLOOK2 = masonry(pal('#7a5040', '#966850', '#b08468', '#caa084', '#e4c0a0'));
const MRISE = [{ on: [[0, 0, 43, 19]], h: 1, look: MLOOK2, tread: TREAD, steps: [[4, 7], [20, 26], [37, 40]] }, { on: [[26, 0, 43, 10]], h: 2, look: MLOOK, rough: 4, tread: TREAD, steps: [[30, 32]] }]; MRISE.sky = 64;
function mexico(S) {
  const tall = casts(S, MEXICO); if (S.textures.exists('lg_mexico')) return 'lg_mexico'; const W = S.map.width, sl = swell(W, S.map.height, 56, 27), R = [peaks(W, 58, 50, 110, 25), ridges(W, 40, 0, 16, 51)[0], ridges(W, 52, 0, 11, 61)[0]], SK = cloudy(...pal('#78a4d8', '#ffdc98', '#ffe8c8'), 60), C = [pal('#a48cb8', '#b89cbc', '#d0b4c0'), pal('#b07a6c', '#c49078', '#d8a886'), pal('#8a7a48', '#a49454', '#c0ae68')], SN = [pal('#e4d4e4', '#fff8ec')];
  return land(S, 'lg_mexico', { rise: MRISE, tall,
    at(x, y, n, r, m) {
      if (y < 64) return view(R, C, SK, x, y, n, SN); const s = sl(x, y);
      if (x >= 410 + wob(y, x, 9) && y < 208) { const p = Math.min(x - 474, 536 - x) + wob(y, x, 7); if (p > 0 || (Math.abs(y - 152) < 14 + wob(x, y, 5))) return me(x, y, n * 0.8 + 0.22 + s, r, m); return noise(x, y, 26, 5) * 0.8 + n * 0.14 > 0.56 ? mg(x, y, n * 0.8 + 0.1 + s, r, m) : mh(x, y, n * 0.84 + 0.1 + s, r, m); }
      if (x > 42 && x < 338 && y > 146 && y < 208) { const e = Math.min(x - 43, 337 - x, y - 147, 207 - y); return e < 3 ? MS[e ? 1 : 4] : ms(x, y, n * 0.84 + 0.14 + s, r, m); }
      const rd = Math.min(y - 208, 242 - y) + wob(x, y, 5), dn = Math.min(x - 334, 385 - x) + wob(y, x, 5), sq = Math.min(y - 292, 316 - y) + wob(x, y, 5); if (rd > 0 || sq > 0 || (y > 238 && dn > 0)) return (rd > 0 ? rut(y - 208, x, y) : rut(x - 334, y, x)) ? ME[r > 0.4 ? 1 : 0] : me(x, y, n * 0.8 + 0.2 + s, r, m);
      const g = noise(x, y, 28, 5) * 0.8 + n * 0.12; return g > 0.36 ? mg(x, y, n * 0.8 + 0.1 + s, r, m) : me(x, y, n * 0.84 + 0.08 + s, r, m);
    },
    then(t) { scatter(60, 31, (x, y) => (x > 40 && x < 340 && y > 144 && y < 210) || tuft(t, x, y, ['#7a7038', '#a89a48', '#d8c468', '#fae8a4']), [16, 72, 690, 460]); },
  });
}
const MEXICO = {
  ground: mexico, folk, art, more: EXTRA, rise: MRISE, haze: [100, '#ffe0a8', 0.32],
  set: [
    ['la_natpal', 168, 160], ['la_desk', 280, 192], ['la_hillwall', 584, 128], ['la_bell', 472, 128], ['la_casaB', 104, 304], ['la_casaE', 216, 304], ['la_casaA', 488, 304], ['la_school', 632, 304], ['la_casaF', 248, 432], ['la_chapel', 552, 400], ...put([[28, 22], [28, 27], [40, 26]], 'l_corn'), ...put([[2, 17], [25, 6], [27, 10], [41, 10], [4, 24], [25, 27], [2, 27], [23, 6], [38, 27], [11, 28]], 'la_cactus', 'l_agave', 'la_prickly', 'la_cactus', 'la_prickly', 'l_agave', 'la_cactus', 'z_rock', 'z_rocks', 'z_rock'), ...put([[3, 10], [20, 10]], 'y_rose', 'y_roseB'),
    ['la_flagMex', 60, 168], ['la_flagMex', 292, 164], one('y_judas', 3, 7), one('y_judas', 19, 7), one('la_cactus', 34, 5), ...put([[25, 4], [25, 8], [25, 9], [25, 10]], 'la_prickly', 'z_rock', 'q_bush', 'z_rocks'), one('la_prickly', 40, 5), at('q_cart', 25, 17, 27, 17), at('l_mat', 7, 22, 9, 22, {}), one('k_goat', 19, 24), one('k_goat', 18, 26), one('y_judas', 41, 22), one('l_orange', 5, 21), at('q_stfruit', 33, 17, 34, 17), one('l_agave', 36, 5), one('y_roseB', 37, 24),
    ...Array.from({ length: 11 }, (_, i) => [i % 3 ? 'l_agave' : 'la_prickly', i % 2 ? 4 : 700, 100 + i * 34]), ['la_bunt', 160, 268, { zy: 900 }], ['la_bunt', 560, 268, { zy: 900 }],
  ],
  busy: [['la_juarista', 126, 174, 0], ['la_juarista', 212, 174, 1], ['la_juarista', 578, 172, 0], ['la_juarista', 602, 172, 0], ['la_juarista', 656, 170, 1], ['la_maestra', 658, 318, 1], ['la_nina', 610, 318, 0], ['la_nino', 678, 322, 1], ['la_rebozo', 540, 292, 0], ['la_campoB', 454, 400, 1], ['la_rebozoB', 152, 380, 0], ['la_player', 268, 318, 0]],
  walks: [{ sprite: 'la_rebozo', path: [[8, 14.4], [24, 14.4]], speed: 12, pause: 2800 }, { sprite: 'la_campo', path: [[22, 27], [22, 16]], speed: 13, pause: 2600 }, { sprite: 'la_juarista', path: [[31, 9.6], [31, 14]], speed: 12, pause: 3000 }],
  hens: [[120, 330], [300, 420], [500, 330]], front: [['la_prickly', 50, 494, { s: 2 }], ['l_agave', 664, 492, { s: 2 }]],
};

// ------------------------------------------------------------ Buenos Aires, 1890
const BS = pal('#8a8490', '#a49ca4', '#bebab8', '#d8d2ca', '#f4ecdf'), BC = pal('#6a6474', '#827a88', '#9c949c', '#b8b0b2', '#d6cecb'), BWD = planks(pal('#543c30', '#7a5842', '#9a7654', '#ba966c', '#d6b88a'), 9), BG = pal('#347048', '#4c8a50', '#70aa5a', '#a0ca74', '#d4e89a'), BW = pal('#3a6278', '#4e7a8c', '#6c98a0', '#98bcb4', '#c8dccc', '#fafff8');
const bs = slab(BS, 16, 16, pal('#7a7482')[0]), bc = cobble(BC), bg = grass(BG, { flowers: pal('#ffffff', '#f4d04a', '#e8586a'), rare: 0.97 }), bw = water(BW), BLOOK = masonry(pal('#5e5868', '#7a7280', '#968e98', '#b4acb0', '#d2cac8')), BTREAD = pal('#ffffff', '#cfc8c4', '#7c7484');
const BRISE = [{ on: [[0, 0, 43, 15]], h: 1, look: BLOOK, tread: BTREAD, steps: [[4, 8], [18, 25], [33, 37]] }, { on: [[0, 0, 43, 7]], h: 1, look: BLOOK, tread: BTREAD, steps: [[8, 8], [17, 27], [36, 36]] }]; BRISE.sky = 30;
function buenosaires(S) {
  const tall = casts(S, BUENOS); if (S.textures.exists('lg_buenos')) return 'lg_buenos'; const W = S.map.width, sl = swell(W, S.map.height, 56, 37), SK = cloudy(...pal('#6cb4e8', '#e8f4f4', '#ffffff'), 34), T = new Float32Array(W + 8); for (let x = 0, i = 0; x < W + 8; i++) { const w = 14 + hash(i, 1, 6) * 22, h = 24 - hash(i, 2, 6) * 13, k = hash(i, 3, 6); for (let q = 0; q < w && x < W + 8; q++, x++) T[x] = h - (k < 0.2 ? Math.sqrt(Math.max(0, 1 - ((q - w / 2) / (w / 2)) ** 2)) * 8 : k < 0.5 ? Math.max(0, 5 - Math.abs(q - w / 2) * 0.5) : q > 3 && q < 7 ? 5 : 0); }
  const RF = pal('#7c90a8', '#94a6b8', '#b0bcc8');
  return land(S, 'lg_buenos', { rise: BRISE, tall,
    at(x, y, n, r, m) {
      if (y < 30) return y >= T[x] ? ((x % 6) > 3 && (y % 5) > 2 && y > T[x] + 3 && hash(x / 6 | 0, y / 5 | 0, 4) > 0.5 ? pal('#f4e8c0')[0] : step(RF, 0.5 + n * 0.5, x, y)) : SK(x, y, n); const s = sl(x, y);
      if (y >= 352) { if (x >= 320 && x < 368 && y < 432) return x < 322 || x > 365 ? pal('#3a2a28')[0] : DECK(y, x, n, r, m); if (y < 370) return y < 355 ? BS[4] : quay(BS, x, y, n); return surf(bw, BW[5], y - 369, x, y, n, r, m, 0.02); }
      if (y < 128) { const gd = Math.max(Math.min(x - 24, 72 - x), Math.min(x - 200, 262 - x), Math.min(x - 458, 520 - x), Math.min(x - 640, 684 - x)); if (gd > 0 && y > 34 && y < 104) return gd < 2 ? BS[4] : bg(x, y, n * 0.8 + 0.12 + s, r, m); return bs(x, y, n * 0.86 + 0.12 + s, r, m); }
      if (y < 256) { const c = Math.hypot(x - 376, (y - 168) * 1.3); if (c < 46) return c > 43 ? BS[4] : c > 24 ? (Math.abs(Math.sin(Math.atan2((y - 168) * 1.3, x - 376) * 2)) < 0.16 ? bs(x, y, n * 0.8 + 0.16, r, m) : bg(x, y, n * 0.8 + 0.12 + s, r, m)) : bs(x, y, n * 0.84 + 0.16, r, m); if (y > 202 && y < 246) { if (y === 214 || y === 226) return BC[4]; if (y === 215 || y === 227) return BC[0]; return bc(x, y, n * 0.86 + 0.08 + s, r, m); } return bs(x, y, n * 0.86 + 0.12 + s, r, m); }
      if (y < 302) return bc(x, y, n * 0.86 + 0.12 + s, r, m); return BWD(x, y, n * 0.9 + 0.08 + s, r, m);
    },
  });
}
const BUENOS = {
  ground: buenosaires, folk, art, more: EXTRA, rise: BRISE, haze: [70, '#f0f8fa', 0.28],
  set: [
    ['la_customs', 360, 112], ['la_town', 136, 112], ['la_cafe', 584, 112], ['la_ironA', 88, 192], ['la_ironB', 184, 192], ['la_ironC', 536, 192], ['la_ironD', 632, 192], ...put([[14, 9], [30, 9], [5, 15], [38, 15]], 'k_lamp'), ...put([[15, 3], [29, 3], [2, 9], [42, 9]], 'l_orange'), ['k_fountain', 376, 180], ['la_steamer', 504, 446], ['x_indiaman', 136, 464], ['la_beef', 104, 320], ['la_pen', 600, 320], ['z_cottonbales', 440, 336],
    at('la_cafeset', 39, 8, 41, 8, {}), at('la_trunks', 11, 20, 13, 20), at('q_barrels', 24, 20, 25, 20), at('q_cart', 28, 14, 31, 14), at('la_trunks', 16, 18, 18, 18), one('l_orange', 18, 11), one('l_orange', 27, 11), at('q_stfruit', 19, 9, 20, 9), at('z_papers', 27, 9, 28, 9), at('q_horse', 40, 20, 41, 20), at('l_barrow', 30, 20, 32, 20), at('q_net', 14, 18, 15, 18, {}), one('y_rose', 2, 6), one('y_roseB', 41, 6), ['v_duck', 392, 400, { zy: 1 }], ['la_flagArg', 296, 126], ['la_flagArg', 432, 126], ['t_dugout', 260, 456, { zy: 2 }],
  ],
  busy: [['la_docker', 132, 326, 1], ['la_dockerB', 298, 338, 0], ['la_docker', 420, 356, 1], ['la_italian', 206, 346, 0], ['la_italiana', 184, 348, 0], ['la_bimbo', 250, 352, 1], ['la_dama', 446, 184, 1], ['la_senor', 464, 188, 1], ['la_tango', 616, 142, 1], ['la_tangoB', 548, 142, 0], ['la_gaucho', 560, 296, 0], ['la_dama', 284, 134, 0]],
  walks: [{ sprite: 'la_dockerB', path: [[21, 24], [21, 20.6], [10, 20.8]], speed: 15, pause: 2200 }, { sprite: 'la_senor', path: [[10, 13.6], [26, 13.6]], speed: 12, pause: 2800 }, { sprite: 'la_italian', path: [[36, 14.4], [36, 17.8], [30, 17.8]], speed: 12, pause: 3000 }],
  smoke: [[494, 352, 0x8a8490], [148, 18, 0xd8d8dc]], front: [['v_frontB', 40, 494, {}], ['v_frontB', 670, 496, { flip: 1 }]],
};

// ------------------------------------------------------------ Rio de Janeiro, 1888
const RW = pal('#0f5a94', '#1c74a8', '#3496bc', '#64bcca', '#a8e0dc', '#ffffff'), RP = pal('#f4ecdc', '#fffaf0'), RB = pal('#3f3a50', '#524c62'), RG = pal('#1f6a3c', '#348846', '#58a850', '#90ca62', '#d0ec92'), RE = pal('#94452c', '#ae5c38', '#c47848', '#d8965e', '#ecb884'), RC = pal('#8a7a7c', '#a49294', '#bcacaa', '#d4c6be', '#ece0d2');
const rw = water(RW), rg = grass(RG, { flowers: pal('#ffffff', '#f4c83a', '#e8588a'), rare: 0.972 }), re = dirt(RE), rc = cobble(RC), RLOOK = bank(pal('#5a2c24', '#76402e', '#945a3a', '#b0744a', '#cc9464')), RTREAD = pal('#fff0d8', '#dcb894', '#8a5a44');
const RRISE = [{ on: [[0, 0, 43, 16], [20, 17, 43, 23]], h: 1, look: RLOOK, rough: 2, tread: RTREAD, steps: [[3, 5], [15, 18], [24, 25], [30, 31], [37, 39]] }, { on: [[20, 17, 43, 19]], h: 1, look: RLOOK, rough: 2, joins: true, tread: RTREAD, steps: [[24, 25], [37, 38]] }]; RRISE.sky = 72;
function rio(S) {
  const tall = casts(S, RIO); if (S.textures.exists('lg_rio')) return 'lg_rio'; const W = S.map.width, sl = swell(W, S.map.height, 56, 47), SK = cloudy(...pal('#4ca4e4', '#fdeccc', '#ffffff'), 66), R = [domes(W, 66, [[70, 60, 26], [190, 74, 34], [350, 90, 22], [520, 60, 40], [650, 90, 30]]), domes(W, 70, [[30, 44, 30], [262, 34, 56], [310, 50, 22], [440, 60, 18], [596, 30, 48], [690, 50, 28]]), ridges(W, 58, 0, 12, 71)[0]], C = [pal('#9cbcd8', '#acc8dc', '#c0d6e0'), pal('#6a8cae', '#7c9cb8', '#94b0c2'), pal('#3f7a68', '#528e72', '#70a884')];
  return land(S, 'lg_rio', { rise: RRISE, tall,
    at(x, y, n, r, m) {
      if (y < 72) return view(R, C, SK, x, y, n); const s = sl(x, y);
      if (x >= 448 && x < 496 && y >= 92 && y < 160) return x < 450 || x > 493 ? pal('#3a2a28')[0] : DECK(y, x, n, r, m);
      if (y < 152) return y < 144 ? surf(rw, RW[5], Math.min(y - 70, 146 - y), x, y, n, r, m, 0.03) : y < 147 ? RC[4] : quay(RC, x, y, n);
      if (y < 192 || (y >= 256 && y < 272)) { const w = Math.sin(x / 11) * 4, k = Math.floor((y + w) / 7) % 2; return y < 154 ? RC[4] : k ? RP[(x + y) % 5 ? 1 : 0] : RB[(x + y) % 4 ? 0 : 1]; }   // the wavy black and white paving
      if (y < 256) return rc(x, y, n * 0.86 + 0.12 + s, r, m);
      if (x >= 316 + wob(y, x, 8)) { const p = Math.max(Math.min(x - 382, 416 - x), Math.min(y - 344, 366 - y), Math.min(y - 408, 424 - y), y < 320 ? Math.min(y - 272, 290 - y) : -9) + wob(y, x, 9); if (p > 0) return re(x, y, n * 0.84 + 0.14 + s, r, m); return (y + 16 + wob(x, y, 2.4)) % 16 < 4 && fineAt(x * 0.8, y * 0.8) > 0.4 ? re(x, y, n * 0.4, r, m) : rg(x, y, n * 0.8 + 0.1 + s, r, m); }
      const pl = Math.min(y - 384, 402 - y, 330 - x) + wob(x, y, 3), dr = Math.min(x - 148, 188 - x, y - 384); if (pl > 0 || dr > 0) return rc(x, y, n * 0.84 + 0.16 + s, r, m); const pa = Math.min(x - 240, 296 - x, 404 - y) + wob(x, y, 5); if (pa > 0) return re(x, y, n * 0.8 + 0.2 + s, r, m); return rg(x, y, n * 0.8 + 0.12 + s, r, m);
    },
    then(t) { scatter(44, 31, (x, y) => tuft(t, x, y, ['#1f6a3c', '#48984a', '#8ac85e', '#d8ee98']), [16, 290, 690, 464]); },
  });
}
const RIO = {
  ground: rio, folk, art, more: EXTRA, rise: RRISE, haze: [90, '#fff4dc', 0.3],
  set: [
    ['x_indiaman', 120, 146], ['la_isle', 296, 142], ['x_steamer', 600, 146], ...[[5, 'A'], [11, 'B'], [17, 'C'], [23, 'D'], [35, 'B'], [40, 'A']].map(([c, k]) => ['la_sob' + k, c * 16 + 8, 256]), ['la_ipalace', 168, 384], ...put([[21, 19], [28, 19], [32, 19], [41, 19], [21, 23], [28, 23], [34, 23], [21, 27], [25, 27], [29, 27]], 'la_coffee'), ['la_fazenda', 616, 464], ['la_sacks', 504, 464], ['la_beans', 594, 302, { flat: 1 }], ...put([[2, 17], [19, 18], [2, 20], [17, 27]], 'k_palm', 'y_roseB', 'k_palmB', 'y_rose'), ...put([[3, 23], [18, 23]], 'y_rose', 'y_roseB'),
    ...Array.from({ length: 11 }, (_, i) => [i % 2 ? 'k_palm' : 'k_palmB', i % 2 ? 0 : 704, 180 + i * 30]), one('v_banana', 1, 26), ...put([[19, 19], [19, 20], [19, 21], [19, 22]], 'z_rock', 'q_bush', 't_fern', 'z_rocks'), one('q_bush', 42, 23), one('l_orange', 28, 13), one('l_orange', 32, 13), at('q_stfruit', 29, 15, 30, 15), at('la_sacks', 25, 9, 27, 9, {}), at('q_barrels', 32, 9, 33, 9), at('q_net', 13, 9, 15, 9, {}), at('q_cart', 40, 21, 42, 21), one('y_lotus', 8, 27, { flat: 1 }), ['la_flagBra', 74, 392], ['la_flagBra', 262, 392], ['t_dugout', 410, 138, { zy: 2 }], ['la_bunt', 232, 212, { zy: 900 }],
  ],
  busy: [['la_stevedor', 456, 134, 0], ['la_stevedor', 436, 180, 0], ['la_seller', 462, 268, 0], ['la_sellerB', 208, 272, 0], ['la_menino', 232, 276, 1], ['la_bguard', 128, 398, 0], ['la_bguard', 206, 398, 1], ['la_picker', 372, 306, 1], ['la_pickerB', 480, 356, 0], ['la_picker', 524, 298, 0], ['la_picker', 428, 444, 1], ['la_dama', 326, 176, 1]],
  walks: [{ sprite: 'la_stevedor', path: [[29, 7.4], [29, 11.4], [36, 11.4]], speed: 15, pause: 2200 }, { sprite: 'la_senor', path: [[6, 10.6], [24, 10.6]], speed: 12, pause: 2800 }, { sprite: 'la_pickerB', path: [[24.4, 22], [24.4, 25.4], [32, 25.4]], speed: 12, pause: 2800 }],
  smoke: [[612, 48, 0xa8a0a8]], hens: [[540, 420]], front: [['t_front', 40, 494, {}], ['v_frontG', 664, 492, { flip: 1 }]],
};

// ------------------------------------------------------------ Panama, 1914
const PG = pal('#14543c', '#267048', '#44924e', '#7cb85a', '#c0dc80'), PE = pal('#7e3626', '#9a4a30', '#b4643e', '#cc8252', '#e4a874'), PC = pal('#848088', '#9e9a9c', '#b8b4b0', '#d2cec4', '#ecE8da'), PW = pal('#0f5a5e', '#1c7472', '#348f84', '#68b09a', '#a4d4b8', '#f4fff4');
const pg = grass(PG), pe = dirt(PE), pc = slab(PC, 48, 16, pal('#8e8a8e')[0]), pw = water(PW), PLOOK = bank(pal('#54241c', '#703428', '#904a34', '#ae6644', '#cc865c')), PTREAD = pal('#f0d8b0', '#c89c70', '#7a4a38');
const PRISE = [{ on: [[0, 3, 43, 9]], h: 1, look: PLOOK, rough: 4, tread: PTREAD, steps: [[6, 10], [14, 19], [26, 27], [37, 38]] }]; PRISE.sky = 48;
function panama(S) {
  const tall = casts(S, PANAMA); if (S.textures.exists('lg_panama')) return 'lg_panama'; const W = S.map.width, sl = swell(W, S.map.height, 56, 57), SK = cloudy(...pal('#7cb4c8', '#e4f0dc', '#ffffff'), 44), R = [ridges(W, 14, 0, 18, 81)[0], ridges(W, 26, 0, 16, 91)[0], ridges(W, 38, 0, 11, 101)[0]], C = [pal('#8ab8b4', '#9cc6bc', '#b4d6c8'), pal('#4c8c7c', '#5e9c84', '#78b092'), pal('#266048', '#387450', '#54905c')];
  return land(S, 'lg_panama', { rise: PRISE, tall,
    at(x, y, n, r, m) {
      if (y < 48) return view(R, C, SK, x, y, n); const s = sl(x, y);
      if (y >= 256 && y < 384) {
        if (x >= 496 && x < 528 && y >= 252) return x < 498 || x > 525 ? pal('#4a4a56')[0] : (y % 8) === 0 ? PC[0] : pc(x, y, n * 0.7 + 0.2, r, m);
        if (y < 268 || y >= 370) { const e = y < 268 ? 267 - y : y - 370; return e < 2 ? PC[e ? 1 : 4] : pc(x, y, n * 0.8 + 0.16, r, m); }
        if (y < 294) { const t = (y - 268) / 26; if (x % 88 > 40 && x % 88 < 46) return y % 5 < 2 ? pal('#a8763c')[0] : pal('#4a4650')[0]; return step(pal('#4e4c58', '#66646e', '#827f86', '#a09c9e'), 0.62 - t * 0.4 + n * 0.3 - (x % 48 === 0 ? 0.3 : 0) - (y % 9 === 0 ? 0.16 : 0), x, y); }   // the inside of the far wall
        if (Math.abs(x - 512) < 26) return step(pal('#2e3a4a', '#40505e', '#5a6a74', '#7c8a8e'), 0.5 + n * 0.3 - (y % 14 < 2 ? 0.3 : 0) - (x % 13 === 0 ? 0.2 : 0), x, y);   // the steel gates under the walkway
        return surf(pw, PW[5], Math.min(y - 293, 40), x, y, n, r, m, 0.02);
      }
      if (y > 172 && y < 190 && x > 290 && x < 690) { const j = y - 174; if (j === 2 || j === 11) return pal('#d8d4dc')[0]; if (j === 3 || j === 12) return pal('#4c4654')[0]; if (j >= 0 && j < 15 && x % 10 < 5) return step(pal('#4a3430', '#6a4c3e', '#86644e'), 0.3 + n * 0.5, x, y); return step(PC, n * 0.6, x, y); }
      const rd = Math.min(y - 190, 240 - y) + wob(x, y, 5); if (rd > 0) return rut(y - 196, x, y, 20) ? PE[r > 0.4 ? 1 : 0] : pe(x, y, n * 0.84 + 0.16 + s, r, m);
      const cut = y < 176 ? Math.max(Math.min(x - 370, 690 - x) + wob(x, y, 26), Math.min(x - 128, 164 - x, y - 124)) : y > 384 ? Math.max(Math.min(x - 84, 640 - x, 440 - y) + wob(x, y, 24)) : -9; if (cut > 0) return pe(x, y, n * 0.84 + 0.1 + s, r, m); return pg(x, y, n * 0.8 + 0.1 + s, r, m);
    },
    then(t) { scatter(80, 31, (x, y) => (y > 244 && y < 390) || (y > 172 && y < 242) || tuft(t, x, y, ['#14543c', '#358048', '#78b858', '#c8e08a']), [16, 60, 690, 464]); },
  });
}
const PANAMA = {
  ground: panama, folk, art, more: EXTRA, rise: PRISE, haze: [80, '#e8f4e4', 0.36],
  set: [
    ['la_office', 152, 128], ['la_shovel', 488, 144], ['la_shovel', 312, 448], ['x_steamer', 232, 366], ...put([[8, 26], [38, 26], [25, 9], [35, 5]], 'la_spoil'), ...put([[3, 4], [16, 4], [20, 6], [41, 5], [2, 10], [40, 10], [5, 15], [37, 15], [3, 25], [27, 25], [14, 27], [41, 27]], 'k_palm', 'v_jungle', 'v_banana', 'k_palmB', 'v_jungle', 'k_palm', 'k_palm', 'k_palmB', 'v_banana', 'k_palm', 'v_jungle', 'k_palmB'),
    at('la_dump', 29, 11, 31, 11), at('la_dump', 23, 11, 25, 11), at('x_table', 17, 7, 18, 7, {}), at('c15_crates', 3, 8, 4, 8), at('q_barrels', 14, 5, 15, 5, {}), one('v_banana', 23, 5), one('v_jungle', 26, 4), one('t_fern', 13, 12, {}), at('l_barrow', 31, 25, 32, 25), at('l_barrow', 11, 25, 12, 25), at('c15_crates', 21, 26, 22, 26), one('v_banana', 35, 28), one('t_fern', 24, 28), one('v_jungle', 18, 4), ['z_flagUS', 480, 268], ['z_flagUS', 548, 268], ['v_duck', 440, 340, { zy: 1 }],
    ...Array.from({ length: 13 }, (_, i) => [['v_jungle', 'k_palm', 'v_banana'][i % 3], i % 2 ? 2 : 702, 80 + i * 34]),
  ],
  busy: [['la_digger', 414, 152, 0], ['la_diggerB', 442, 166, 1], ['la_digger', 592, 116, 1], ['la_diggerC', 538, 164, 1], ['la_survey', 272, 124, 1], ['la_usman', 118, 146, 0], ['la_usman', 548, 254, 1], ['la_panama', 96, 222, 0], ['la_diggerB', 154, 440, 0], ['la_digger', 580, 440, 0], ['la_diggerC', 398, 420, 1], ['la_survey', 440, 420, 0]],
  walks: [{ sprite: 'la_diggerC', path: [[31.6, 15], [31.6, 24.6]], speed: 13, pause: 2600 }, { sprite: 'la_panama', path: [[10, 13.6], [24, 13.6]], speed: 12, pause: 2800 }, { sprite: 'la_diggerB', path: [[27, 14], [40, 14]], speed: 14, pause: 2400 }],
  smoke: [[458, 74, 0xe8e4e0], [282, 378, 0xe8e4e0], [244, 268, 0xa8a4a4]], front: [['v_frontG', 50, 490, {}], ['t_front', 660, 494, { flip: 1 }]],
};

export const WORLDS = { hidalgo: HIDALGO, andes: ANDES, mexico: MEXICO, buenosaires: BUENOS, rio: RIO, panama: PANAMA };

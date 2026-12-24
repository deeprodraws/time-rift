// The painted places of chapter 5, outdoors first, then four rooms. Each has its own light, ground and height.
//   Mocha       a port on the Red Sea by night: coffee terraces cut into the hill, tower houses above the quay
//   Baghdad     the palace on its platform, the crowded city below it, the Tigris at its feet
//   the fields  dry farmland beside the river, cracked where the water no longer comes
//   scholars    a sunny street of learning on a terrace, with a walled garden
//   Delhi       the bare plain outside the wall, the red city inside, stone steps down to the Jumna
//   the sea     green islands with white beaches, seen from the deck of a dhow
import { land, pal, slab, cobble, earth, grass, planks, water, furrow, mix, hash, noise, step, castersOf, shoreMap, zones } from '../../core/terrain.js';
import { masonry, bank } from '../../core/height.js';
import { soft, swell, wob, ridges, hills, scatter, tuft } from '../ch3/worlds.js';
import { GOODS as STEPPE } from '../ch3/goods.js';
import { GOODS as EAST } from '../ch4/goods.js';
import { GOODS as SHAH } from '../ch15/goods.js';
import { FOLK, GOODS } from './goods.js';
import { BUILDINGS } from './buildings.js';

const some = (from, ...k) => Object.fromEntries(k.map(n => { if (!from[n]) throw new Error('no picture ' + n); return [n, from[n]]; }));
const art = { ...GOODS, ...BUILDINGS, ...some(STEPPE, 'm_camel', 'm_camel_w', 'm_bales', 'm_rock', 'm_fence', 'm_saddles'), ...some(EAST, 'v_plane', 'v_banana', 'v_buffalo', 'v_buffalo_w', 'v_duck', 'v_duck_w', 'v_cloth'), ...some(SHAH, 'y_orange') };
const folk = { ...FOLK };
const casts = (S, w) => castersOf(S, [], [...(w.set || []).filter(s => !/wall|w_[bcs][NSTL]$|w_c[LS]|w_dW|rug|beans|cloves|dhow|duck|rice/.test(s[0])), ...(w.house || [])]);
const GR = '.:,_xrmj=~-';
// trees and other pictures where the map has their letter
const grow = (S, plan, w) => { if (w.own) return; w.own = w.set; const out = [], last = S.rows.length - 1; S.rows.forEach((r, y) => [...r].forEach((ch, x) => { const k = plan[ch]; if (!k || (plan.not || []).includes(x + ',' + y) || !y || y === last) return; const up = ch === 'W' && r[x - 1] !== 'W' && r[x + 1] !== 'W';   // a fence that runs up the map is a low wall
  out.push([up ? 'w_wallV' : k[Math.floor(hash(x, y, 78) * k.length)], x * 16 + 8 + (ch === 'L' || ch === 'W' ? 0 : Math.round((hash(x, y, 5) - 0.5) * 4)), y * 16 + 16, { flip: ch !== 'L' && hash(x, y, 79) > 0.5 }]); })); w.set = [...w.own, ...out]; };
const at = (k, c0, r0, c1, r1, o) => [k, (c0 + c1 + 1) * 8, (r1 + 1) * 16, c0, r0, c1, r1, o || {}];
const EXTRA = ['k_lamp', 'k_well', 'k_goat', 'k_fountain', 'k_palm', 'k_palmB'];   // placed by letter, so they must be asked for
const PALMS = ['k_palm', 'k_palmB'];
// Water against a shore. d: distance out from land. wall: the colors of the drop where land stands just above the water.
const surf = (sea, F, wall, d, up, x, y, n, r, m, calm = 0) => { if (up) return wall(x, y, n); if (d < 2 + n * 2) return F; const k = 8 + noise(x, y, 12, 61) * 5; if (d > k && d < k + 1.3 && fine(x, y) > 0.35) return F; return sea(x, y, Math.max(0, n * 0.86 + (d < 16 ? 0.16 * (1 - d / 16) : 0) - calm), r, m); };
const fine = (x, y) => noise(x, y, 5, 19);

// ------------------------------------------------------------ Mocha
const ROCK = pal('#4a3e48', '#665660', '#84706e', '#a48c80', '#c4aa94'), LOAM = pal('#4a5a34', '#627440', '#7e8c4c', '#9ca45e', '#c0c07c'), MSAND = pal('#a88460', '#c4a078', '#dcbc90', '#ecd2a8', '#fae8c4'), MPAVE = pal('#7a6c6c', '#94847e', '#ae9c90', '#c8b6a4', '#e0d0ba'), RSEA = pal('#123a5a', '#1a5074', '#246c8a', '#3a8ea2', '#74c0c4', '#f0faf2'), NSKY = [pal('#54587c', '#646a8c', '#767e9c'), pal('#5a5068', '#6a5e74', '#7c7084'), pal('#4e4454', '#62545e', '#786870')];
const loam = grass(LOAM, { rare: 0.998 }), msand = earth(MSAND), mpave = cobble(MPAVE, pal('#5a4e54')[0], 7), rsea = water(RSEA), deck = planks(pal('#543c30', '#74543e', '#947052', '#b28e68', '#ceb084'), 7, true), DRY = masonry(pal('#4e444c', '#6a5c60', '#867672', '#a29084', '#c0ac98'));
const MRISE = [{ on: [[0, 0, 13, 10], [14, 0, 30, 9]], h: 1, look: DRY, tread: pal('#d0bea6', '#a08c7e', '#6a5c60'), steps: [[6, 8], [15, 20], [25, 28]] }, { on: [[0, 0, 12, 4]], h: 1, look: DRY, rough: 2, tread: pal('#d0bea6', '#a08c7e', '#6a5c60'), steps: [[4, 6], [10, 10]] }];
function mocha(S) {
  grow(S, { L: ['k_lamp'], Q: PALMS, K: ['m_rock'], W: ['w_wallV'] }, MOCHA); const tall = casts(S, MOCHA); if (S.textures.exists('c5_mocha')) return 'c5_mocha'; const W = S.map.width, sl = swell(W, S.map.height, 56, 5), R = ridges(W, 4, 8, 9, 31), road = soft(S, '_', GR), edge = shoreMap(S, '~-'), Z = zones(S);
  return land(S, 'c5_mocha', { rise: MRISE, tall,
    at(x, y, n, r, m) {
      if (Z(x, y) === '=') { const e = Math.min(y - 192, 223 - y); return e < 2 ? pal('#3a2a28')[0] : deck(x, y, n, r, m); } const e = edge(x, y) + wob(x, y, y > 150 && y < 228 ? 0 : 3.4);
      if (e < 0) { const up = edge(x, y - 6) > 0 && y > 200; return surf(rsea, RSEA[5], (a, b, q) => ROCK[q > 0.5 ? 1 : 0], x > 540 ? 40 : -e, up, x, y, n, r, m, y > 222 && y < 230 && x < 545 ? 0.3 : 0); }
      if (y < 34 && x < 500) return hills(R, NSKY, pal('#5a6aa0', '#a8a0b8'), x, y, n, 34); const s = sl(x, y), g = Math.min(x - 26 - wob(y, x, 5), 386 - y - wob(x, y, 5)); if (g < 0) { const k = noise(x, y, 14, 7) + noise(x, y, 5, 3) * 0.4; return step(ROCK, k * 0.7 + n * 0.2 - (g > -3 ? 0.25 : 0) + Math.min(0.2, -g / 90), x, y); }
      if (x < 212 && y < 224) { const row = ((y + wob(x, y, 1.6) + 400) % 8) < 1.4, path = Math.abs(x - 118 - wob(y, x, 9)) < 7 + n * 3 || (Math.abs(y - 136 - wob(x, y, 3)) < 6 + n * 3 && x > 110); return path ? msand(x, y, n * 0.8 + 0.02, r, m) : row && n < 0.7 ? LOAM[0] : loam(x, y, n * 0.76 + s + 0.06, r, m); }
      const p = road(x, y) + wob(x, y, 0.12); if (p > 0.5) return p < 0.57 ? MPAVE[0] : mpave(x, y, n * 0.84 + 0.06 + s * 0.6, r, m); if (e < 9 && y < 160) return step(MSAND, 0.42 - n * 0.2, x, y); return msand(x, y, n * 0.84 + 0.08 + s + (((x * 0.5 + y + wob(x, y, 9) + 900) % 17) < 1.2 ? -0.2 : 0), r, m);
    },
    then(t) { scatter(60, 31, (x, y) => tuft(t, x, y, ['#465a34', '#6a7c44', '#94a058', '#c4c07c']), [40, 50, 200, 216]); scatter(24, 34, (x, y) => tuft(t, x, y, ['#7a6a3c', '#a08c4c', '#c8b068', '#e8d494']), [40, 250, 220, 378]); scatter(26, 12, (x, y) => { t.R('#7a5c48', x, y, 3, 2); t.R('#f4e0b8', x, y, 2, 1); }, [240, 60, 470, 380]); },
  });
}
const NIGHT = [0x0a0c30, 0.4];   // light enough to see the work in the buildings
const MOCHA = {
  night: NIGHT,
  ground: mocha, folk, art, more: EXTRA, rise: MRISE, as: { b5_yhouse: ['b5_yhouse', 'w_yB', 'w_yC'], b5_mosque: ['w_mmosque'] }, house: [['b5_lodge', 288, 160], ['b5_yhouse', 384, 144], ['w_yB', 448, 144], ['w_yC', 272, 352], ['w_mmosque', 424, 352]],
  set: [
    ['w_stCoffee', 256, 224], ['w_beans', 330, 60, { flat: 1 }], ['w_beans', 88, 262, { flat: 1 }], ['w_beans', 152, 268, { flat: 1 }], at('w_grain', 23, 9, 24, 9), ['w_jars', 392, 256], ['w_grain', 432, 240], ['w_jars', 460, 240], ['w_chests', 408, 256],
    ['w_dhow', 586, 182], ['b5_dhow', 548, 268], ['w_dhowR', 584, 346], at('m_camel', 3, 18, 6, 19), at('m_camel', 9, 20, 12, 21, { flip: 1 }), at('m_saddles', 3, 21, 5, 21), at('m_bales', 9, 15, 11, 15), at('w_leaves', 6, 22, 6, 22), at('w_pails', 11, 17, 12, 17),
  ],
  busy: [['w_picker', 104, 62, 1], ['w_pickerB', 184, 172, 0], ['w_mtrader', 276, 226, 1], ['w_docker', 452, 206, 0], ['w_picker', 118, 282, 1]],
  walks: [{ sprite: 'w_docker', path: [[20, 15], [20, 22]], speed: 15, pause: 2600 }, { sprite: 'w_pickerB', path: [[6, 14], [12, 14]], speed: 12, pause: 3000 }],
  smoke: [[288, 66, 0xb8b4c8]], front: [['w_frontJ', 40, 420, { tint: 0x5a6090 }]],
};

// ------------------------------------------------------------ Baghdad
const BPAVE = pal('#80685c', '#9c8270', '#b69a82', '#ceb498', '#e6d0b2'), BEARTH = pal('#80603f', '#9c7a52', '#b89468', '#d0ae82', '#e6c89c'), BMARB = pal('#a89c98', '#beb2aa', '#d2c8bc', '#e4dcce', '#f6f0e2'), TIG = pal('#16405a', '#1e566e', '#2a7084', '#46909a', '#80bcb8', '#e8f4e8'), BBRICK = masonry(pal('#6e4a38', '#8e6448', '#ac805c', '#c89c74', '#e0b890'));
const bpave = slab(BPAVE, 13, 7, pal('#6e5850')[0], { worn: 1 }), bearth = earth(BEARTH), bmarb = slab(BMARB, 16, 16, pal('#988a86')[0], { worn: 1 }), tigris = water(TIG);
const BRISE = [{ on: [[16, 0, 29, 9]], h: 1, look: BBRICK, tread: pal('#f0e4cc', '#c8b498', '#8a7468'), steps: [[19, 26]] }, { on: [[1, 0, 14, 12]], h: 1, look: BBRICK, tread: pal('#e6d0b2', '#b69a82', '#80685c'), steps: [[4, 9]] }, { on: [[31, 0, 44, 8]], h: 1, look: BBRICK, tread: pal('#e6d0b2', '#b69a82', '#80685c'), steps: [[33, 41]] }];
const tile8 = (x, y) => { const a = ((x % 16) + 16) % 16 - 7.5, b = ((y % 16) + 16) % 16 - 7.5, d = Math.abs(a) + Math.abs(b), q = Math.max(Math.abs(a), Math.abs(b)); return Math.min(d / 1.41, q); };
function baghdad(S) {
  grow(S, { L: ['k_lamp'], Q: PALMS, Z: ['w_flagB'] }, BAGHDAD); const tall = casts(S, BAGHDAD); if (S.textures.exists('c5_baghdad')) return 'c5_baghdad'; const W = S.map.width, sl = swell(W, S.map.height, 60, 5), road = soft(S, '_', GR), BL = pal('#24609a', '#3f86b4', '#e8c060');
  return land(S, 'c5_baghdad', { rise: BRISE, tall,
    at(x, y, n, r, m) {
      const s = sl(x, y);
      if (y >= 416 && y < 448 && x >= 320 && x < 416) { const e = Math.min(x - 320, 415 - x); if (y > 445 || e < 2) return pal('#3a2a28')[0]; return deck(x, y, n, r, m); }
      if (y >= 432) { const e = y - 432; if (e < 13) return e < 2 ? BPAVE[4] : e % 4 === 1 || (x + (e >> 2) * 5) % 11 === 0 ? BEARTH[0] : step(BEARTH, 0.72 - e * 0.04 + n * 0.2, x, y); return surf(tigris, TIG[5], () => BPAVE[0], e - 13, 0, x, y, n, r, m, x > 314 && x < 424 && y < 460 ? 0.3 : 0); }
      if (x > 246 && x < 488 && y > 30 && y < 250) { if (y < 168) return y > 160 || (x + y) % 40 < 0 ? BMARB[3] : bmarb(x, y, n * 0.8 + 0.1, r, m); const e = Math.min(x - 256, 479 - x, y - 172, 239 - y), k = tile8(x, y); if (e > 3 && e < 11) return (Math.abs(((x + y) % 12) - 6) < 2) ? BL[0] : e === 4 || e === 10 ? BL[2] : BL[1]; if (e >= 11 && k < 4) return k < 1.6 ? BL[2] : BL[(n > 0.6) + 0]; return bmarb(x, y, n * 0.76 + 0.16, r, m); }
      const p = road(x, y) + wob(x, y, 0.1); if (p > 0.5) { const mid = y > 250 && y < 292 ? Math.abs(y - 272) : Math.abs(x - 368); return p < 0.56 ? BPAVE[0] : Math.abs(mid - 11) < 1 ? BPAVE[1] : bpave(x, y, n * 0.84 + 0.08 + s * 0.6, r, m); }
      if (y > 172 && y < 212 && x > 20 && x < 200) return bmarb(x, y, n * 0.7 + 0.04, r, m); const rut = Math.abs(noise(x, y, 26, 14) - 0.5) < 0.02; return m * 0.7 + s + n * 0.2 > 0.72 ? bpave(x, y, n * 0.6 - 0.04, r, m) : bearth(x, y, n * 0.86 + 0.08 + s - (rut ? 0.24 : 0), r, m);
    },
    then(t) { scatter(46, 33, (x, y) => { t.R('#7a5c44', x, y, 3, 2); t.R('#e4c8a0', x, y, 2, 1); }, [20, 210, 716, 420]); scatter(22, 14, (x, y) => tuft(t, x, y, ['#5a6a38', '#84904c', '#b0b064', '#d8d090']), [20, 366, 716, 424]); for (let x = 12; x < 736; x += 52) if (x < 310 || x > 422) { t.R('#3a3034', x, 428, 7, 9); t.R('#8a7a74', x, 426, 7, 3); } },
  });
}
const BAGHDAD = {
  night: NIGHT,
  ground: baghdad, folk, art, more: EXTRA, rise: BRISE, house: [['b5_palace', 368, 160], ['b5_mosque', 104, 176], ['b5_house3', 552, 144], ['b5_house1', 640, 144], ['b5_shop', 176, 352], ['b5_house4', 648, 352], ['b5_house2', 560, 368], ['b5_house4', 248, 432]],
  set: [
    ['w_bN', 368, 28], ['w_bS', 8, 256], ['w_bS', 728, 256], ['w_bT', 8, 432], ['w_bT', 728, 432], ['w_cS', 248, 240], ['w_cS', 488, 240], ['w_cL', 296, 256], ['w_cL', 440, 256], ['k_fountain', 296, 208], ['k_fountain', 440, 208],
    ['w_stSpice', 56, 320], ['w_stFruit', 120, 320], ['w_jars', 260, 322], ['w_grain', 232, 356], ['w_jars', 40, 352], at('w_stLamp', 25, 19, 27, 19), at('w_stCloth', 28, 22, 30, 22), at('w_oven', 40, 23, 42, 24), ['w_dhow', 474, 492], ['b5_dhow', 160, 494], ['w_dhowR', 634, 500],
    at('m_bales', 28, 25, 30, 25), at('w_jars', 33, 25, 34, 25), at('w_grain', 10, 25, 12, 25), at('m_camel', 33, 11, 36, 11, { flip: 1 }), at('m_saddles', 38, 11, 40, 11), ['w_reeds', 30, 446], ['w_reeds', 268, 448], ['w_reeds', 540, 446], ['w_reeds', 712, 448], ['v_duck', 230, 480], ['v_duck', 250, 488, { flip: 1 }],
  ],
  busy: [['w_lamper', 440, 338, 1], ['w_lady', 410, 338, 0], ['w_baker', 640, 404, 1], ['w_kid', 616, 410, 0], ['w_lady', 96, 340, 0], ['w_porter', 500, 418, 0]],
  walks: [{ sprite: 'w_porter', path: [[27, 24], [42, 24.6]], speed: 15, pause: 2600 }, { sprite: 'w_lady', path: [[34, 10.4], [41, 10.4]], speed: 11, pause: 3200 }],
  smoke: [[644, 366, 0xb8b0c0], [190, 270, 0xa8a4b8]], fires: [[638, 392, 18]], lamps: [[430, 296, { r: 26 }], [470, 340, { r: 26 }], [56, 292, { r: 26 }], [120, 292, { r: 26 }]],
};

// ------------------------------------------------------------ the farmland by the Tigris
const FGR = pal('#6a6c34', '#88883e', '#a6a24e', '#c4bc66', '#e2d88e'), LUSH = pal('#3e6a34', '#548440', '#72a04e', '#96bc62', '#c4d888'), FDUST = pal('#9a7448', '#b68e5c', '#cea874', '#e2c08c', '#f2d8a8'), FCR = pal('#8a6444', '#aa8058', '#c49a6e', '#d8b488', '#ecd0a6'), FTIG = pal('#1e5a72', '#2a7488', '#3c909c', '#62b0b0', '#a0d4c8', '#f2faee');
const fgr = grass(FGR, { rare: 0.997 }), lush = grass(LUSH, { flowers: pal('#fff4d8', '#f0c84a', '#e87a5a'), rare: 0.985 }), fdust = earth(FDUST), fcr = earth(FCR), ftig = water(FTIG), FBANK = bank(pal('#6a4630', '#8a6242', '#a87e56', '#c49a6c', '#dcb886'));
const FRISE = [{ on: [[0, 0, 39, 20]], h: 1, look: FBANK, rough: 4, tread: pal('#e6c896', '#bc945e', '#8a6644'), steps: [[5, 8], [23, 26], [33, 35]] }];
function fields(S) {
  grow(S, { Q: PALMS, K: ['m_rock'], J: ['w_reeds'], O: ['k_well'], W: ['m_fence'], not: ['8,18', '23,15'] }, FIELDS); const tall = casts(S, FIELDS); if (S.textures.exists('c5_fields')) return 'c5_fields'; const W = S.map.width, sl = swell(W, S.map.height, 70, 5), road = soft(S, ',', GR), dry = soft(S, 'x', GR);
  return land(S, 'c5_fields', { rise: FRISE, tall,
    at(x, y, n, r, m) {
      const sh = 58 + wob(x, y, 6), s = sl(x, y); if (y < sh) return surf(ftig, FTIG[5], () => FCR[0], sh - y, 0, x, y, n, r, m, 0); if (y < sh + 5) return step(FCR, 0.2 + n * 0.3, x, y);
      const q = dry(x, y) + wob(x, y, 0.07); if (q > 0.5) { if (q < 0.6) return FCR[4 - (n > 0.6)]; const a = noise(x, y, 11, 41), b = noise(x, y, 11, 77), c = Math.abs(a - 0.5) < 0.022 || Math.abs(b - 0.5) < 0.022; const f = (y % 8) < 1.2; return c ? FCR[0] : fcr(x, y, n * 0.8 + 0.1 + s - (f ? 0.28 : 0), r, m); }
      if (x > 156 + wob(y, x, 7) && x < 356 + wob(y, x, 5) && y > 62 && y < 228 + wob(x, y, 6)) return step(FDUST, 0.36 + n * 0.3 + s + (noise(x, y, 9, 4) - 0.5) * 0.3, x, y); const p = road(x, y) + wob(x, y, 0.3) + (n - 0.5) * 0.2, tr = Math.abs(y - 216 - wob(x, y, 7)) < 9 + n * 5 && x > 350 || Math.abs(x - 392 - wob(y, x, 8)) < 6 + n * 4 && y > 210; if (p > 0.5 || tr) { const e = Math.abs((y - 208) % 14 - 7); return Math.abs(e - 5) < 1 && x > 500 ? FDUST[1] : fdust(x, y, n * 0.84 + 0.12 + s, r, m); }
      const wet = 1 - (y - sh) / 46 + (m - 0.5) * 0.9; return wet > 0.3 ? lush(x, y, n * 0.86 + 0.06 + s, r, m) : m * 0.8 + s + n * 0.2 > 0.44 ? fgr(x, y, n * 0.86 + 0.08 + s, r, m) : fdust(x, y, n * 0.8 + 0.1 + s, r, m);
    },
    then(t) { scatter(60, 31, (x, y) => tuft(t, x, y), [10, 230, 630, 376]); scatter(34, 35, (x, y) => tuft(t, x, y, ['#3e6a34', '#6a9a48', '#98c060', '#c8dc8c']), [6, 66, 634, 90]); scatter(22, 33, (x, y) => { t.R('#7a5a40', x, y, 3, 2); t.R('#ecd4a4', x, y, 2, 1); }, [20, 230, 620, 376]); scatter(26, 51, (x, y) => tuft(t, x, y, ['#7a6438', '#a88c4c', '#c8ac64', '#dcc47c']), [54, 150, 150, 222]); },
  });
}
const FIELDS = {
  ground: fields, folk, art, more: EXTRA, rise: FRISE, haze: [80, '#fbe8c0', 0.34], as: { b5_ruin: ['b5_ruin', 'w_ruinB'] }, house: [['b5_ruin', 64, 336], ['b5_ruin2', 440, 320], ['w_ruinB', 560, 320], ['b5_wheel', 112, 96]],
  set: [
    ['w_grain', 216, 256], at('w_pails', 28, 15, 29, 15), at('v_buffalo', 1, 10, 2, 11, { flip: 1 }), at('k_goat', 34, 15, 35, 15), at('k_goat', 37, 16, 38, 16, { flip: 1 }), at('w_jars', 30, 18, 31, 18), at('w_leaves', 36, 21, 36, 21), at('w_logs', 6, 14, 8, 14), at('w_grain', 36, 10, 38, 10),
    ['b5_dhow', 330, 44], ['v_duck', 180, 40], ['v_duck', 206, 50, { flip: 1 }], ['v_duck', 560, 36], ['w_reeds', 22, 72], ['w_reeds', 292, 66], ['w_reeds', 470, 68], ['k_palm', 344, 80, 21, 4, 21, 4], ['w_leaves', 376, 256], ['w_leaves', 136, 304],
  ],
  busy: [['w_hoer', 420, 118, 1], ['w_farmwife', 456, 250, 0], ['w_hoer', 92, 192, 0]],
  walks: [{ sprite: 'w_farmwife', path: [[34, 12.4], [24, 13.4]], speed: 14, pause: 3000 }, { sprite: 'w_hoer', path: [[21, 20], [30, 20]], speed: 11, pause: 3200 }],
  front: [['w_frontJ', 600, 396, { tint: 0xa8a070 }]],
};

// ------------------------------------------------------------ the scholars' quarter
const SPAVE = pal('#a4846a', '#bc9c80', '#d2b496', '#e4caae', '#f6e2c6'), SEARTH = pal('#a07c58', '#ba946c', '#d0ae84', '#e2c49c', '#f2dab6'), SGARD = pal('#3f6a3a', '#568446', '#74a054', '#9abc6a', '#c8dc92'), SMARB = pal('#b4a89c', '#c8bcae', '#dad0c0', '#eae2d2', '#fbf6e8');
const spave = slab(SPAVE, 15, 8, pal('#8e7060')[0], { worn: 1 }), searth = earth(SEARTH), sgard = grass(SGARD, { flowers: pal('#ffffff', '#f07a9a', '#f0c84a', '#e85a4a'), rare: 0.955 }), smarb = slab(SMARB, 14, 14, pal('#a09488')[0], { worn: 1 }), SSTONE = masonry(pal('#8a6450', '#a88068', '#c49c80', '#dab698', '#eed0b2')), SWAT = water(pal('#1f6a80', '#2a8494', '#3f9ea8', '#6cbcbc', '#a8dcd0', '#f4fcf0'));
const SRISE = [{ on: [[0, 0, 41, 9]], h: 1, look: SSTONE, tread: pal('#fbeccf', '#d2b496', '#9c7c66'), steps: [[2, 6], [9, 13], [16, 21], [25, 30], [33, 40]] }];
function scholars(S) {
  grow(S, { L: ['k_lamp'], Q: PALMS, T: ['v_plane'], B: ['y_orange'] }, SCHOLARS); const tall = casts(S, SCHOLARS); if (S.textures.exists('c5_scholars')) return 'c5_scholars'; const W = S.map.width, sl = swell(W, S.map.height, 60, 5);
  return land(S, 'c5_scholars', { rise: SRISE, tall,
    at(x, y, n, r, m) {
      const s = sl(x, y); if (y < 160) return y < 34 ? searth(x, y, n * 0.6, r, m) : m * 0.6 + s + n * 0.2 > 0.62 ? sgard(x, y, n * 0.7, r, m) : searth(x, y, n * 0.84 + 0.1 + s, r, m);
      if (y < 210 + wob(x, y, 1.5)) { const e = Math.abs(y - 191); return Math.abs(e - 14) < 1.2 ? SPAVE[0] : e > 15 && ((x + 4) % 22 < 11) && e < 18 ? pal('#5a8a98')[0] : spave(x, y, n * 0.84 + 0.1 + s * 0.6, r, m); }
      const gx = x - 16, gy = y - 224; if (gx >= -6 && gx < 214 && gy >= -6 && gy < 134) { const e = Math.min(gx + 6, 213 - gx, gy + 6, 133 - gy); if (e < 6) return e < 1 ? SMARB[0] : smarb(x, y, n * 0.8 + 0.1, r, m); const cx = Math.abs(x - 120), cy = Math.abs(y - 280), q = Math.max(cx, cy); if (cx < 4 && cy > 26 || cy < 4 && cx > 28) return cx === 3 || cy === 3 ? SMARB[0] : SWAT(x, y, n * 0.9, r, m); if (cx < 11 || cy < 11 || q < 30) return smarb(x, y, n * 0.8 + 0.1, r, m); return e < 9 || cx < 13 || cy < 13 || q < 32 ? SGARD[0] : sgard(x, y, n * 0.84 + 0.08 + s, r, m); }
      const c = Math.hypot((x - 500) / 1.5, y - 270); if (c < 62 + n * 3) return Math.abs(c - 44) < 2 || Math.abs(c - 58) < 1.5 ? pal('#4f8a98')[0] : spave(x, y, n * 0.8 + 0.12 + s * 0.5, r, m); return m * 0.6 + s + n * 0.25 > 0.7 ? sgard(x, y, n * 0.8, r, m) : searth(x, y, n * 0.84 + 0.1 + s, r, m);
    },
    then(t) { scatter(40, 33, (x, y) => { t.R('#8a6a50', x, y, 3, 2); t.R('#fae6c4', x, y, 2, 1); }, [240, 220, 660, 356]); scatter(22, 36, (x, y) => tuft(t, x, y, ['#4a7038', '#7aa04c', '#a8c068', '#d8dc98']), [236, 214, 660, 360]); },
  });
}
const SCHOLARS = {
  ground: scholars, folk, art, more: EXTRA, rise: SRISE, haze: [60, '#fdeccb', 0.26], as: { b5_house1: ['w_sA'], b5_house2: ['w_sB'], b5_house3: ['w_books'], b5_house4: ['w_s4'], b5_shop: ['w_papers'], b5_mosque_d: ['w_college'] }, house: [['b5_lab', 80, 160], ['w_books', 184, 160], ['b5_hospital', 304, 160], ['w_college', 440, 160], ['w_sA', 560, 160], ['w_sB', 624, 160], ['w_papers', 432, 336], ['w_s4', 600, 352]],
  set: [
    ['w_sN', 336, 32], ['w_sN', 336, 388], ['k_fountain', 120, 288], ['w_bench', 488, 290], ['w_jars', 472, 320], at('w_chess', 21, 18, 22, 18), at('w_bench', 17, 20, 19, 20),
    ['w_astro', 640, 288, 39, 17, 40, 17], ['y_orange', 44, 304, 2, 18, 2, 18], ['y_orange', 200, 304, 12, 18, 12, 18], ['w_leaves', 254, 100], ['k_palm', 120, 96, 7, 5, 7, 5], ['k_palmB', 232, 80, 14, 4, 14, 4], ['k_palm', 520, 84, 32, 4, 32, 4],
  ],
  busy: [['w_player', 334, 308, 1], ['w_playerB', 376, 308, 0], ['w_stars', 616, 290, 1], ['w_student', 300, 340, 1], ['w_gard', 72, 262, 0]],
  walks: [{ sprite: 'w_student', path: [[8, 13.6], [30, 13.6]], speed: 15, pause: 2600 }, { sprite: 'w_studentB', path: [[34, 20.6], [28, 21.6]], speed: 12, pause: 3000 }],
};

// ------------------------------------------------------------ Delhi
const PLAIN = pal('#94704a', '#b08a5c', '#c8a472', '#dcbc8a', '#eed4a6'), PGR = pal('#74703a', '#928c48', '#b0a65a', '#ccc074', '#e6da9a'), DROAD = pal('#a05c48', '#b87260', '#cc8a74', '#dea48c', '#f0c4aa'), DEARTH = pal('#a87850', '#c09064', '#d6aa7c', '#e6c298', '#f6dab2'), DCOURT = pal('#b8a89c', '#ccbeb0', '#ded2c2', '#eee4d4', '#fcf6ea'), JUM = pal('#2a6478', '#36808c', '#4c9a9c', '#74b8ae', '#b0d8c4', '#f6faea'), DSTONE = masonry(pal('#7a3c34', '#9c5444', '#b86c56', '#d08a70', '#e6aa8c')), DSKY = [pal('#a8b0c8', '#b8bccc', '#ccc8cc'), pal('#a89c90', '#b8aa98', '#c8baa4'), pal('#94845c', '#a89668', '#bca978')];
const plain = earth(PLAIN), pgr = grass(PGR, { rare: 0.998 }), droad = slab(DROAD, 16, 9, pal('#8a4c40')[0], { worn: 1 }), dearth = earth(DEARTH), dcourt = slab(DCOURT, 14, 14, pal('#a08c84')[0], { worn: 1 }), jumna = water(JUM);
const DRISE = [{ on: [[2, 17, 9, 22]], h: 1, look: DSTONE, tread: pal('#fbead6', '#dea48c', '#9c5444'), steps: [[2, 9]] }, { on: [[33, 17, 39, 22]], h: 1, look: DSTONE, tread: pal('#fbead6', '#dea48c', '#9c5444'), steps: [[33, 37]] }];
function delhi(S) {
  grow(S, { L: ['k_lamp'], Q: PALMS, T: ['v_plane'], K: ['m_rock'], W: ['m_fence'] }, DELHI); const tall = casts(S, DELHI); if (S.textures.exists('c5_delhi')) return 'c5_delhi'; const W = S.map.width, sl = swell(W, S.map.height, 70, 5), R = ridges(W, 4, 7, 8, 31), road = soft(S, '_', GR), court = soft(S, 'm', GR);
  return land(S, 'c5_delhi', { rise: DRISE, tall,
    at(x, y, n, r, m) {
      if (y < 32) return hills(R, DSKY, pal('#8cc4e8', '#fbeac8'), x, y, n, 32); const s = sl(x, y);
      if (y < 204) { const tr = Math.abs(x - 352 - wob(y, x, 12) * (1.2 - y / 200) - (190 - Math.min(190, y)) * 0.3) < 17 + n * 6; if (tr) { const e = Math.abs(x - 352 - (190 - Math.min(190, y)) * 0.3); return Math.abs(e - 8) < 1.4 ? PLAIN[1] : plain(x, y, n * 0.8 + 0.2 + s, r, m); } const c = Math.abs(noise(x, y, 17, 41) - 0.5) < 0.012; return c ? PLAIN[0] : m * 0.8 + s + n * 0.2 > 0.6 ? pgr(x, y, n * 0.84 + 0.1 + s, r, m) : plain(x, y, n * 0.84 + 0.1 + s, r, m); }
      if (y >= 432) { const e = y - 432, bay = 0; if (e < 24 + bay) { const k = e % 6; return x % 128 < 5 ? DROAD[1 + (k > 3 ? 0 : 1)] : k === 0 ? DROAD[4] : k > 3 ? DROAD[0] : step(DROAD, 0.62 - e * 0.012 + n * 0.2, x, y); } return surf(jumna, JUM[5], () => DROAD[0], e - 24, 0, x, y, n, r, m); }
      const p = road(x, y) + wob(x, y, 0.08); if (p > 0.5) return p < 0.56 ? DROAD[0] : droad(x, y, n * 0.84 + 0.1 + s * 0.6, r, m); const c = court(x, y); if (c > 0.5) { const k = tile8(x, y); return c < 0.6 ? DROAD[1] : k < 3 ? DROAD[2] : dcourt(x, y, n * 0.76 + 0.14, r, m); }
      return m * 0.7 + s + n * 0.2 > 0.74 ? pgr(x, y, n * 0.8 + 0.1, r, m) : dearth(x, y, n * 0.84 + 0.1 + s, r, m);
    },
    then(t) { scatter(80, 31, (x, y) => tuft(t, x, y), [10, 40, 690, 184]); scatter(40, 33, (x, y) => { t.R('#7a5a40', x, y, 3, 2); t.R('#f0d8b0', x, y, 2, 1); }, [10, 40, 690, 420]); for (const [x, y] of [[96, 98], [300, 60], [470, 132], [610, 84], [180, 160]]) for (let k = 0; k < 9; k++) t.R('#a07e54', x + k * 7 + hash(k, x, 2) * 3, y + (k % 2) * 3, 2, 2); },
  });
}
const DELHI = {
  ground: delhi, folk, art, more: EXTRA, rise: DRISE, haze: [90, '#fdeccc', 0.36], as: { b5_redhouse: ['b5_redhouse', 'w_redC'], b5_redhouse2: ['w_redC', 'b5_redhouse2'] }, fade: ['b5_fort'], house: [['b5_redhouse2', 480, 320], ['b5_temple', 592, 368], ['b5_mosque_d', 88, 368], ['b5_redhouse', 208, 336], ['b5_tomb', 272, 368], ['b5_redhouse2', 64, 432], ['w_redC', 672, 432]],
  set: [
    ['w_dW', 152, 208], ['w_dW', 552, 208], ['w_arrows', 120, 96, { flat: 1 }], ['w_arrows', 420, 120, { flat: 1 }], ['w_arrows', 560, 72, { flat: 1 }], ['w_arrows', 250, 130, { flat: 1 }], 
    ['w_stPan', 416, 416], ['w_jars', 424, 432], ['b5_dhow', 200, 474], at('m_bales', 11, 15, 13, 15), at('w_grain', 29, 21, 31, 21), at('k_goat', 13, 22, 14, 22), 
    ['w_bull', 448, 382, 27, 23, 28, 23],
  ],
  busy: [['w_bowman', 240, 184, 0], ['w_bowman', 470, 184, 1], ['w_sari', 440, 404, 1], ['w_devotee', 536, 392, 0], ['w_sariB', 200, 426, 0]],
  walks: [{ sprite: 'w_sari', path: [[24, 19], [30, 21.6]], speed: 13, pause: 2800 }, { sprite: 'w_sariB', path: [[9, 26], [24, 26]], speed: 13, pause: 3000 }, { sprite: 'w_bowman', path: [[26, 14.4], [41, 14.4]], speed: 17, pause: 2400 }],
  front: [['w_frontJ', 40, 490, { tint: 0x7a9070 }]],
};

// ------------------------------------------------------------ the islands
const JUNG = pal('#2f5a38', '#417444', '#5a9050', '#7eae5e', '#b0d07c'), BEACH = pal('#c4a070', '#dcbc88', '#eed4a4', '#f8e6c0', '#fff6dc'), TSEA = pal('#0f5a80', '#16749a', '#2492ae', '#48b2be', '#8ed8d0', '#f8fff6'), JCOURT = pal('#a88e74', '#bea68a', '#d2bca0', '#e4d2b8', '#f6eacf'), CLIFF = pal('#5a4038', '#7a5a48', '#9a785c', '#b89876');
const jung = grass(JUNG, { flowers: pal('#fff4e0', '#f07a8a', '#f8d04a', '#e8584a'), rare: 0.972 }), beach = earth(BEACH), tsea = water([...TSEA.slice(0, 5), pal('#a4e2da')[0]]), jcourt = slab(JCOURT, 15, 9, pal('#8e745e')[0], { worn: 1 });
const YARDS = [[152, 414, 62], [240, 82, 40], [376, 96, 60], [48, 354, 40], [528, 500, 62], [704, 162, 40], [880, 540, 34], [696, 500, 40]];
function islands(S) {
  grow(S, { C: PALMS, T: ['v_banana', 'v_plane'], K: ['m_rock'], not: ['8,28'] }, SEA); const tall = casts(S, SEA); if (S.textures.exists('c5_sea')) return 'c5_sea'; const W = S.map.width, H = S.map.height, sl = swell(W, H, 60, 5), rim = shoreMap(S, '~-'), deep = shoreMap(S, '~'), edge = (x, y) => Math.max(rim(x, y), deep(x, y) - 9), Z = zones(S);   // fills the small bays between beach tiles
  return land(S, 'c5_sea', { tall,
    at(x, y, n, r, m) {
      const z = Z(x, y); if (z === '=') return deck(y, x, n, r, m); const e = edge(x, y) + wob(x, y, 5);
      if (e < 0) { const up = edge(x, y - 7) + wob(x, y - 7, 5) > 0, d = -e; if (z !== '-' && d > 34) { return tsea(x, y, Math.max(0, n * 0.82 - noise(x, y, 90, 5) * 0.24), r, m); } return surf(tsea, TSEA[5], (a, b, q) => step(CLIFF, q * 0.8, a, b), d, up, x, y, n, r, m, -0.1); }
      const s = sl(x, y); if (e < 11 + noise(x, y, 18, 3) * 9) return e < 3 ? BEACH[1] : beach(x, y, n * 0.8 + 0.16 + s * 0.6, r, m);
      let c = 9; for (const [a, b, q] of YARDS) c = Math.min(c, Math.hypot((x - a) / q, (y - b) / (q * 0.42)) + wob(x, y, 0.07)); if (c < 1) return c > 0.93 ? JCOURT[0] : jcourt(x, y, n * 0.84 + 0.1, r, m); const path = Math.abs(noise(x, y, 80, 23) - 0.5) < 0.026 + n * 0.012; if (path) return beach(x, y, n * 0.6 - 0.04, r, m);
      const grove = noise(x, y, 26, 8); return jung(x, y, n * 0.8 + 0.08 + s + (grove - 0.5) * 0.36, r, m);
    },
    then(t) { S.rows.forEach((row, y) => [...row].forEach((ch, x) => { if (ch !== 'j' || hash(x, y, 9) < 0.62) return; for (let k = 0; k < 2; k++) tuft(t, x * 16 + hash(x, y, k) * 14, y * 16 + 6 + hash(x, y, k + 4) * 9, ['#28523a', '#458a48', '#6cac58', '#a8d078']); })); S.rows.forEach((row, y) => [...row].forEach((ch, x) => { if (ch !== ':' || hash(x, y, 12) < 0.78) return; const X = x * 16 + 5, Y = y * 16 + 8; t.R(hash(x, y, 3) > 0.5 ? '#f08a7a' : '#ffffff', X, Y, 3, 2); t.R('#b88a6a', X, Y + 2, 3, 1); })); },
  });
}
const SEA = {
  ground: islands, folk, art, more: EXTRA, as: { b5_stilt: ['b5_stilt', 'w_stiltC'], b5_mosque: ['w_sumatra'], b5_mosque_d: ['w_malacca'] }, house: [['b5_stilt', 48, 352], ['w_sumatra', 152, 416], ['b5_stilt2', 240, 80], ['w_malacca', 376, 96], ['b5_demak', 528, 496], ['w_stiltC', 704, 160], ['b5_candi', 880, 544]],
  set: [
    ...[[9, 10], [19, 9], [36, 20], [47, 15], [54, 21]].map(([c, r]) => ['b5_dhow', c * 16 + 8, r * 16 + 18]),
    at('w_stCloth', 7, 16, 9, 16), at('w_stSpice', 8, 28, 10, 28), at('w_jars', 1, 27, 2, 27), at('w_logs', 2, 31, 4, 31), ['w_leaves', 90, 296], at('w_stFruit', 17, 2, 19, 2), 
    at('w_gongs', 44, 28, 46, 28), at('w_logs', 25, 27, 27, 27), at('w_logs', 25, 31, 27, 31), at('v_buffalo', 41, 25, 42, 26), at('k_goat', 26, 29, 27, 29), 
    at('w_jars', 47, 9, 48, 9), at('w_offer', 52, 28, 52, 28),
    at('v_banana', 7, 29, 7, 29), at('k_palmB', 6, 32, 6, 32), at('v_banana', 1, 23, 1, 23), at('k_palm', 11, 34, 11, 34), at('v_banana', 9, 33, 9, 33), at('k_palmB', 1, 34, 1, 34),
    ...[35, 38, 40, 43, 46].map((c, i) => [['k_palm', 'v_banana', 'k_palmB'][i % 3], c * 16 + 8, 30 + (i % 2) * 8]), at('v_banana', 28, 32, 28, 32), at('v_banana', 38, 32, 38, 32), at('k_palmB', 50, 9, 50, 9), at('v_banana', 20, 1, 20, 1), at('k_palmB', 22, 0, 22, 0),
  ],
  busy: [['w_market', 136, 268, 1], ['w_marketB', 144, 462, 0], ['w_market', 296, 58, 1], ['w_sawyer', 440, 454, 0], ['w_sawyer', 414, 520, 1], ['w_batik', 724, 460, 1], ['w_kidJ', 676, 512, 1], ['w_kidJ', 716, 514, 0], ['w_marketB', 756, 166, 0]],
  walks: [{ sprite: 'w_netman', path: [[3, 14.6], [12, 14.6]], speed: 13, pause: 3000 }, { sprite: 'w_batik', path: [[37, 27.6], [46, 30]], speed: 12, pause: 3000 }],
};

// ------------------------------------------------------------ the rooms
// One painter for all four: a plaster wall with a band of tiles, a worn floor, carpets, and light falling in from the windows.
const RUGS = { red: pal('#6a141c', '#8f1f26', '#b83a34', '#e4b048', '#f0e4c8', '#2c56a4'), blue: pal('#16305e', '#244a86', '#3a6cb0', '#e4b048', '#f0e4c8', '#a8302c'), green: pal('#1a4a3c', '#2a6a52', '#3f8a6a', '#e4b048', '#f0e4c8', '#a8302c') };
const carpet = (c, x, y, w, h, n) => { const e = Math.min(x, w - 1 - x, y, h - 1 - y); if ((y < 2 || y >= h - 2)) return x % 2 ? c[4] : null; if (e < 3) return c[3]; if (e < 9) return e === 8 ? c[3] : ((x + y) % 8 < 3) ? c[4] : c[5]; const a = Math.abs(x - w / 2) / (w / 2 - 9), b = Math.abs(y - h / 2) / (h / 2 - 9), q = a + b; if (q < 0.2) return c[3]; if (q < 0.42) return c[5]; if (q < 0.47) return c[4]; if (((x + 300) % 14 === 0 && y % 12 < 5) || (y % 12 === 2 && (x + 302) % 14 < 5)) return c[3]; return n > 0.62 ? c[2] : c[1]; };
const room = (key, o) => S => {
  const w = o.world(); if (!w.own) { w.own = w.set; const out = []; S.rows.forEach((r, y) => [...r].forEach((ch, x) => { const k = w.fit[ch]; if (k) out.push([k, x * 16 + 8, y * 16 + 16]); })); w.set = [...w.own, ...out]; }
  if (S.textures.exists(key)) return key; const W = S.map.width, H = S.map.height, wins = []; [...S.rows[1]].forEach((ch, x) => { if (ch === 'W') wins.push(x * 16 + 8); }); const door = S.rows[S.rows.length - 1].indexOf('x') * 16 + 8, P = o.plaster, D = o.dado, TOP = pal('#2c2030', '#3c2c3a', '#4e3c46');
  return land(S, key, { at(x, y, n, r, m) {
    const inDoor = Math.abs(x + 0.5 - door) < 8; if (x < 11 || x >= W - 11 || y < 3 || y >= H - 11) { if (y >= H - 11 && inDoor) return step(P, 0.5 - (y - H + 11) * 0.04 + n * 0.2, x, y); const e = Math.min(Math.abs(x - 10), Math.abs(x - W + 11), Math.abs(y - H + 11), Math.abs(y - 2)); return e < 1 && !inDoor && x > 9 && x < W - 9 && y > 1 && y < H - 9 ? P[3] : TOP[n > 0.7 ? 2 : 1]; }
    if (y < 32) { if (y < 5) return P[4]; if (y > 22) { const j = y - 23, i = x % 8; if (j === 0 || j === 8) return pal('#e4b048')[0]; const q = Math.abs(i - 3.5) + Math.abs(j - 4); return q < 1.6 ? D[3] : q < 3.4 ? D[2] : (q | 0) === 4 ? D[1] : D[0]; } return step(P, 0.86 - (y < 9 ? 0.4 - (y - 5) * 0.08 : 0) - n * 0.14 + (noise(x, y, 14, 5) - 0.5) * 0.2, x, y); }
    let l = 0; for (const wx of wins) { const cx = wx + (y - 32) * 0.42, a = Math.abs(x - cx); if (a < 9 && y < 104) l = Math.max(l, (0.34 - (y - 32) * 0.0034) * (Math.abs(a % 6 - 3) < 0.7 ? 0.4 : 1)); }
    const dk = Math.max(0, 0.34 - (y - 32) / 22) + Math.max(0, 0.26 - (x - 11) / 40) * 0.8 + Math.max(0, 0.2 - (W - 11 - x) / 40);
    let c; for (const [k, x0, y0, w0, h0] of o.rugs) if (x >= x0 && x < x0 + w0 && y >= y0 && y < y0 + h0) { const q = carpet(RUGS[k], x - x0, y - y0, w0, h0, n); if (q) c = q; else c = null; } else if (!c && x >= x0 + 2 && x < x0 + w0 + 2 && y >= y0 + h0 && y < y0 + h0 + 2) l -= 0.3;
    if (!c) c = o.floor(x, y, Math.max(0, Math.min(1, n * 0.7 + 0.22 + l * 0.8)), r, m); const k = 1 - dk + Math.max(-0.2, l) * 0.55; return [Math.min(255, c[0] * k * (l > 0 ? 1.04 : 1)), Math.min(255, c[1] * k), Math.min(255, c[2] * k * (l > 0 ? 0.92 : 1))];
  } });
};
const FIT = { W: 'r_win', V: 'r_niche', H: 'r_hang', A: 'r_niche', L: 'r_lamp', P: 'r_plant', C: 'r_cush', K: 'r_chest', I: 'r_col', B: 'r_bed', S: 'r_shelf', O: 'r_throne' };
const PLA = pal('#a88468', '#c4a080', '#dcbc98', '#ecd4b0', '#fae8c8'), WHI = pal('#a89c94', '#c4b8ac', '#dcd0c0', '#ece2d2', '#fbf4e6'), WOOD = planks(pal('#6a4430', '#8a5c40', '#a87650', '#c49266', '#dcb086'), 8, false), BRK = slab(pal('#9a7050', '#b48a64', '#cca47c', '#e0bc94', '#f2d6b0'), 13, 7, pal('#84604a')[0], { worn: 1 }), MRB = slab(pal('#a89c98', '#c0b4ac', '#d6cabe', '#e8ded0', '#f8f0e4'), 16, 16, pal('#968a88')[0], { worn: 1 }), STO = slab(pal('#6c5e60', '#84746e', '#9c8a7e', '#b4a290', '#ccbaa4'), 17, 10, pal('#5a4c52')[0], { worn: 1 });
const LODGE = {
  ground: room('c5_lodge', { world: () => LODGE, plaster: PLA, dado: pal('#1f5a50', '#2f7a68', '#f0e4c8', '#e4b048'), floor: STO, rugs: [['red', 52, 58, 104, 62], ['blue', 20, 84, 26, 34], ['green', 160, 84, 28, 34]] }), folk, art, more: Object.values(FIT).concat('r_cushB'), fit: { ...FIT, C: 'r_cushB' }, inside: 1,
  set: [['r_tray', 104, 80, 6, 4, 6, 4], ['r_drum', 184, 90, 11, 5, 11, 5], ['w_jars', 40, 44], ['w_bench', 170, 46]], busy: [], walks: [], lamps: [],
};
const PALACE = {
  ground: room('c5_palace', { world: () => PALACE, plaster: WHI, dado: pal('#1c4a8a', '#2f6ab0', '#f0e4c8', '#e4b048'), floor: MRB, rugs: [['red', 96, 44, 80, 130], ['blue', 34, 66, 40, 60], ['blue', 198, 66, 40, 60]] }), folk, art, more: Object.values(FIT).concat('r_cushB'), fit: { ...FIT, a: null }, inside: 1,
  set: [['r_plant', 24, 46], ['r_plant', 248, 46]], busy: [], walks: [],
};
const RAZI = {
  ground: room('c5_razilab', { world: () => RAZI, plaster: WHI, dado: pal('#2f5a7a', '#4a86a0', '#f0e4c8', '#d8763c'), floor: WOOD, rugs: [['green', 66, 92, 78, 36]] }), folk, art, more: Object.values(FIT).concat('r_cushB'), fit: { ...FIT, N: null, J: null, T: null }, inside: 1,
  set: [['r_counter', 40, 48], ['r_jars', 168, 48], ['r_lab', 104, 80], ['w_astro', 160, 112, 9, 6, 10, 6]], busy: [], walks: [],
};
const HOSPITAL = {
  ground: room('c5_hospital', { world: () => HOSPITAL, plaster: WHI, dado: pal('#1f6a6a', '#2f8a88', '#f0e4c8', '#e4b048'), floor: BRK, rugs: [['green', 92, 64, 56, 66]] }), folk, art, more: Object.values(FIT).concat('r_cushB'), fit: FIT, inside: 1,
  set: [['r_med', 72, 46], ['r_med', 170, 46], ['r_screen', 176, 100, 10, 5, 11, 5], ['w_pails', 172, 132, 10, 7, 11, 7]], busy: [], walks: [],
};
export const WORLDS = { mocha: MOCHA, baghdad: BAGHDAD, fields: FIELDS, scholars: SCHOLARS, delhi: DELHI, sea: SEA, lodge: LODGE, palace: PALACE, razilab: RAZI, hospital: HOSPITAL };

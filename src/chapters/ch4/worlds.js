// The painted places of chapter 4. Each has its own light, ground and height.
//   Dadu            clear autumn day: pale avenues between grey walls, the palace city two steps above the market
//   the fields      ripe gold millet under far blue hills
//   the countryside dusty and starved in the 1350s, green again once the Ming begin
//   the fort        Japanese spring: a stone platform in its moat, cherry trees, a hill with the great Buddha
//   the Red River   wet season: jade water, flooded paddies, limestone peaks in the mist
// What the story changes (the Ming founding, burnt and eaten paddies) is painted when first needed and shown by flags.
import { land, pal, slab, cobble, dirt, grass, planks, water, mix, hash, noise, step, castersOf, stamp } from '../../core/terrain.js';
import { masonry, bank } from '../../core/height.js';
import { soft, swell, wob, ridges, hills, scatter, tuft } from '../ch3/worlds.js';
import { GOODS as STEPPE, FOLK as RIDERS } from '../ch3/goods.js';
import { GOODS as PORT } from '../ch10/goods.js';
import { FOLK as MINE, GOODS } from './goods.js';
import { BUILDINGS, cityRun, citySide, fenceJ, fenceJV } from './buildings.js';
import { herd } from '../../core/herd.js';

const some = (from, ...k) => Object.fromEntries(k.map(n => { if (!from[n]) throw new Error('no picture ' + n); return [n, from[n]]; }));
const art = {
  ...GOODS, ...BUILDINGS, ...some(STEPPE, 'm_camel', 'm_camel_w', 'm_bales', 'm_shields', 'm_willow', 'm_fence', 'm_fenceV', 'q_bush', 'q_bushA', 'm_wares', 'm_well', 'm_rock', 'm_airag', 'm_saddles', 'm_hearth', 'm_crag_green42', 'm_crag_green33', 'm_crag_green32', 'm_crag_green22', 'm_crag_green21', 'm_crag_green12', 'm_crag_green11', 'm_crag_green53'),
  ...some(PORT, 'm_bamboo', 'm_sampan', 'm_banyan', 'm_stand', 'm_jars'), v_wN: cityRun(768), v_wA: cityRun(352), v_wB: cityRun(368), v_sA: citySide(15), v_sB: citySide(26), v_sC: citySide(4), v_fN: fenceJ(288), v_fA: fenceJ(128), v_fV: fenceJV(14),
};
const folk = { ...MINE, ...some(RIDERS, 'm_seller') };
const G4 = '.,_:~mrd=';
const inside = (x, y, [a, b, w, h], k = 5) => { const u = x + wob(x, y, 0.3) * k * 2, v = y + wob(y, x, 0.3) * k * 2; return Math.min(u - a * 16, (a + w) * 16 - u, v - b * 16, (b + h) * 16 - v); };
const shows = (S, x, y) => (S.rows[y >> 4] || '')[x >> 4] === '.';
const casts = (S, w) => castersOf(S, [], (w.set || []).filter(s => s && !/horse|fence|duck|v_w|v_s[ABC]|v_f[NAV]|raft|sampan|junk/.test(s[0])));
// trees and other pictures where the map has their letter, borders left out
const grow = (S, plan, w) => { if (w.own) return; w.own = w.set; const out = []; S.rows.forEach((r, y) => [...r].forEach((ch, x) => { const k = plan[ch]; if (!k || (plan.not || []).includes(x + ',' + y)) return; const low = y === S.rows.length - 1; if (!y || (!plan.edge && (!x || x === r.length - 1 || low))) return; if ((!x || x === r.length - 1) && y % 2 && !low) return;   // no trunks over the far hills, a looser row down the sides
  if (low && 'TSP'.includes(ch)) { out.push([w === FIELDS && hash(x, y, 6) > 0.6 ? 'q_bushA' : 'q_bush', x * 16 + 8, y * 16 + 18, { flip: hash(x, y, 79) > 0.5 }]); return; } out.push([k[Math.floor(hash(x, y, 78) * k.length)], x * 16 + 8 + Math.round((hash(x, y, 5) - 0.5) * 5), y * 16 + 16, { flip: hash(x, y, 79) > 0.5 }]); })); w.set = [...w.own, ...out]; };
const at = (k, c0, r0, c1, r1, o) => [k, (c0 + c1 + 1) * 8, (r1 + 1) * 16, c0, r0, c1, r1, o || {}];

// ---- crops. y runs down the rows of the field
const grainOf = (soil, leaf, ear) => (x, y, n) => { const r = Math.floor((y + 2) / 8), f = (y + 2) % 8, k = hash(x >> 1, r, 8), top = 2 + (k * 3 | 0); return f > 6 ? soil[(x + r) % 5 ? 0 : 1] : f < top ? (hash(x, r, 9) > 0.35 ? step(ear, 0.3 + n * 0.5 + (f === top - 1 ? 0 : 0.2), x, y) : leaf[2]) : (x + (k * 2 | 0)) % 3 === 0 ? leaf[0] : step(leaf, 0.75 - f * 0.08 + n * 0.3, x, y); };
const cracked = p => (x, y, n) => { const c = Math.abs(noise(x, y, 13, 41) - 0.5) < 0.026 || Math.abs(noise(x + 60, y, 9, 42) - 0.5) < 0.02; return c ? p[0] : (y % 8 === 4 && hash(x >> 1, y, 4) > 0.72) ? pal('#b89a58')[0] : step(p, 0.5 + n * 0.4 + (y % 8 < 2 ? -0.16 : 0), x, y); };
const paddy = (wat, green, tip) => (x, y, n) => { const r = Math.floor(y / 6), u = x + (r % 2) * 3, f = y % 6, tuftAt = u % 6 < 3; if (tuftAt && f < 4 && hash(Math.floor(u / 6), r, 6) > 0.05) return f === 0 ? tip[u % 6 === 1 ? 1 : 0] : green[Math.min(3, f + (u % 6 === 0 ? 0 : 1))]; return hash(x >> 2, y, 3) > 0.94 ? wat[4] : step(wat, 0.35 + n * 0.45, x, y); };

// ------------------------------------------------------------ Dadu
const AVE = pal('#a89a8c', '#beb0a0', '#d0c4b2', '#e0d6c4', '#f0e8d8'), LANE = pal('#86705e', '#a08872', '#b69e86', '#ccb69c', '#e0ceb4'), MARBLE = pal('#c0b8b4', '#d4ccc6', '#e4ded6', '#f0ebe2', '#fcf8f0'), PARK = pal('#4a6c40', '#628850', '#80a45e', '#a4c074', '#d0dc98'), COB = pal('#827a80', '#989094', '#aca4a6', '#c0b8b6', '#d6cec8');
const avenue = slab(AVE, 18, 10, pal('#8c7e74')[0], { worn: 1 }), alley = dirt(LANE), marble = slab(MARBLE, 16, 16, pal('#a8a0a4')[0], {}), park = grass(PARK, { flowers: pal('#ffffff', '#f0c050', '#d86a8a'), rare: 0.972 }), setts = cobble(COB, pal('#6a626c')[0], 6);
const DRISE = [{ on: [[0, 0, 47, 21]], h: 1, look: masonry(pal('#6a6470', '#847c84', '#9c9498', '#b4acac', '#ccc4c0')), tread: pal('#f0e8dc', '#b8aca4', '#746a74'), steps: [[23, 23]] }, { on: [[0, 0, 47, 9]], h: 1, look: masonry(pal('#6a6470', '#847c84', '#9c9498', '#b4acac', '#ccc4c0')), tread: pal('#f0e8dc', '#b8aca4', '#746a74'), steps: [[23, 23]] }];
function dadu(S) {
  grow(S, { T: ['v_ginkgo', 'v_plane', 'm_willow', 'v_pineB'], edge: 0 }, DADU); const tall = casts(S, DADU); if (S.textures.exists('c4_daduland')) return 'c4_daduland'; const sl = swell(S.map.width, S.map.height, 60, 5), court = soft(S, 'm', G4);
  return land(S, 'c4_daduland', { rise: DRISE, tall,
    at(x, y, n, r, m) {
      if (y < 160) {
        const c = court(x, y) + wob(x, y, 0.02), cx = Math.abs(x - 392); if (c > 0.5) { if (cx < 22 && y > 108) return cx > 18 ? pal('#d8a840')[0] : step(pal('#8a2c30', '#a83a38', '#c04a40'), 0.35 + n * 0.5, x, y); return c < 0.62 ? MARBLE[0] : marble(x, y, n * 0.84 + 0.1, r, m); }
        if (x > 570 && y > 96 && y < 112 && x < 690) return avenue(x, y, n, r, m); const p = Math.min(Math.abs(y - 150 - wob(x, y, 5)), x < 240 ? Math.hypot((x - 130) / 2.1, y - 104) + 2 : 99); return p < 8 + n * 3 ? alley(x, y, n, r, m) : park(x, y, n * 0.8 + 0.1 + sl(x, y), r, m * 0.8);
      }
      const cx = Math.abs(x - 376), wa = Math.abs(y - 272), ea = Math.abs(y - 448); if (cx < 34) return cx > 31 ? AVE[0] : cx < 9 && y < 356 ? (cx > 7 ? AVE[1] : slab(MARBLE, 14, 12, AVE[1])(x, y, n * 0.8, r)) : avenue(x, y, n * 0.86 + 0.08, r, m); if (y < 368 && wa < 17) return wa > 14 ? AVE[0] : avenue(x, y, n * 0.86, r, m);
      if (y > 368) { if (ea < 16 && x > 376) return ea > 13 ? AVE[0] : avenue(x, y, n * 0.84, r, m); if (x < 300 && y > 378 && y < 500) { const g = noise(x, y, 28, 8) + wob(x, y, 0.1); return g > 0.62 ? alley(x, y, n, r, m) : setts(x, y, n * 0.8 + 0.1, r, m); } }
      const g = m + wob(x, y, 0.16) + sl(x, y); if (g > 0.86 || (g < 0.2 && r > 0.3)) return park(x, y, n * 0.7, r, m); return hash(x >> 2, y >> 2, 3) > 0.992 ? COB[1] : alley(x, y, n * 0.9 + sl(x, y) * 0.7, r, m);
    },
    then(t) { scatter(60, 21, (x, y) => t.R(['#e0b040', '#c8862c', '#f0d070'][Math.floor(hash(x, y, 1) * 3)], x, y, 2, 1), [20, 180, 740, 520]); for (let x = 24; x < 750; x += 11) if (hash(x, 1, 2) > 0.5) tuft(t, x, 176 + hash(x, 2, 2) * 5, ['#4a6c40', '#80a45e', '#a4c074', '#d0dc98']); },
  });
}
const DADU = {
  ground: dadu, folk, art, more: [], rise: DRISE, haze: [60, '#f4ecd8', 0.25],
  drop: ['c4_palace', 'c4_ger', 'c4_temple', 'c4_lantern', 'c4_horse', 'c4_gatehouse', 'c4_observatory', 'c4_hospital', 'c4_office', 'c4_examhall', 'c4_house', 'c4_stage'],
  set: [
    ['v_wN', 384, 16], ['v_wA', 176, 176], ['v_wB', 584, 176], ['v_wA', 176, 368], ['v_wB', 584, 368], ['v_wB', 184, 544], ['v_wB', 584, 544], ['v_sA', 8, 256, { zy: 20 }], ['v_sA', 8, 528, { zy: 290 }], ['v_sB', 760, 432, { zy: 20 }], ['v_sC', 760, 528, { zy: 470 }],
    ['v_corner', 12, 544], ['v_corner', 756, 544], ['v_corner', 12, 256], ['v_corner', 12, 304, { zy: 290 }], ['v_corner', 756, 432], ['v_corner', 756, 480, { zy: 466 }], ['v_gate', 376, 176, { fade: 1 }], ['v_gateB', 376, 368, { fade: 1 }], ['v_gateW', 384, 544, { fade: 1 }],
    ['v_palace', 392, 112], ['v_temple', 632, 96], ['u_gerA', 88, 80], ['u_gerB', 168, 80], ['u_gerC', 120, 144], ['v_obs', 136, 256], ['v_hospital', 280, 224], ['v_office', 504, 224], ['v_exam', 664, 224], ['v_houseA', 72, 336], ['v_houseB', 584, 336], ['v_houseE', 712, 336], ['v_houseD', 296, 432], ['v_houseC', 456, 496], ['v_stage', 584, 432],
    ['v_stSilk', 64, 416], ['v_stTea', 96, 416], ['v_stPot', 144, 416], ['v_stSoup', 184, 416], ['v_stBook', 64, 480], ['v_stSilk', 96, 480], ['v_stSoup', 152, 480], ['v_stPot', 192, 480],
    ['v_lion', 336, 128, 20, 7, 20, 7], ['v_lion', 444, 128, 27, 7, 27, 7, { flip: 1 }], at('v_kiln', 9, 31, 11, 31), at('v_tea', 19, 25, 21, 25), at('v_cloth', 25, 25, 28, 25), at('m_bales', 41, 24, 43, 24), at('m_camel', 43, 26, 45, 26), at('v_tea', 40, 19, 42, 19), at('m_airag', 13, 3, 13, 3), ['v_byuan', 344, 208], ['v_byuan', 408, 208], ['v_byuan', 344, 400], ['v_byuan', 408, 400], ['v_pine', 552, 112, 34, 6, 34, 6], ['v_ginkgo', 736, 144, 45, 8, 45, 8], at('m_jars', 26, 20, 28, 20),
  ],
  busy: [['v_cook', 184, 402, 0], ['v_scholar', 78, 490, 1], ['v_kid', 330, 414, 1]], walls: [], lamps: [[296, 120], [488, 120], [520, 420], [648, 420]],
  walks: [
    { sprite: 'v_porter', path: [[28, 17], [43, 17.2]], speed: 17, pause: 2600 }, { sprite: 'v_lady', path: [[26, 14.8], [38, 14.9]], speed: 13, pause: 3400 }, { sprite: 'v_townman', path: [[5, 26.6], [14, 26.9]], speed: 15, pause: 3000 }, { sprite: 'v_kid2', path: [[24, 26], [28, 27.4], [25, 29]], speed: 34, pause: 900 }, { sprite: 'v_camelman', path: [[45, 27.6], [31, 28.4]], speed: 15, pause: 3200 }, { sprite: 'v_sweeper', path: [[26, 8.6], [32, 8.7]], speed: 10, pause: 4200 },
  ],
  hens: [[260, 340], [272, 346]], smoke: [[176, 384, 0xf0ece4], [160, 446, 0xf0ece4], [166, 452, 0xd8c8b8], [88, 24, 0xf0ece4]],
};

// ------------------------------------------------------------ the fields
const TURF = pal('#5a7238', '#768c44', '#98a854', '#bcc46c', '#dedc94'), SOIL = pal('#6e4e3a', '#866048', '#a07a58', '#ba946c', '#d2b088'), GOLDEN = pal('#8a6a2c', '#b48c34', '#d8b044', '#f0d064', '#fcec9c'), LEAFY = pal('#5a6a30', '#7a883c', '#9ca24a', '#b8b458'), ROADB = pal('#90704e', '#a8885e', '#c0a072', '#d6ba8c', '#e8d2a8');
const turf = grass(TURF, { flowers: pal('#ffffff', '#e87a5a', '#8a8ae0'), rare: 0.975 }), roadB = dirt(ROADB), grain = grainOf(SOIL, LEAFY, GOLDEN), FSKY = [pal('#8a9cb8', '#9cacc0', '#b0bcc8'), pal('#7e9a9c', '#92ac9e', '#a8bea4'), pal('#7a9458', '#92a862', '#acbc70')];
const FIELDBOX = [[2, 2, 20, 6], [1, 11, 22, 3], [18, 15, 5, 3]];
function fields(S) {
  grow(S, { T: ['v_plane', 'v_ginkgo', 'v_maple'], edge: 1 }, FIELDS); const tall = casts(S, FIELDS); if (S.textures.exists('c4_fieldsland')) return 'c4_fieldsland'; const W = S.map.width, sl = swell(W, S.map.height, 60, 15), R = ridges(W, 2, 5, 8, 23);
  return land(S, 'c4_fieldsland', { tall,
    at(x, y, n, r, m) {
      if (y < 18) return hills(R, FSKY, pal('#8cbce0', '#f8ecd0'), x, y, n, 18); const d = Math.abs(y - 160 - Math.sin(x / 60) * 3) + (n - 0.5) * 5; if (d < 15) return Math.abs(d - 7) < 1.3 ? ROADB[1] : roadB(x, y, n, r, m);
      if (d < 19) return SOIL[1]; let e = -99; for (const b of FIELDBOX) e = Math.max(e, inside(x, y, b)); const path = Math.abs((x - 180) % 116) < 4 && y < 150; if (e > 3 && !path) return grain(x, y, n); if (e > 0 && !path) return SOIL[e > 1.5 ? 1 : 3];
      if (x > 398 && x < 466 && y > 60 && y < 128) return m > 0.6 ? turf(x, y, n * 0.6, r, m) : dirt(SOIL)(x, y, n, r, m); return turf(x, y, n * 0.8 + 0.1 + sl(x, y), r, m * 0.8);
    },
    then(t) { scatter(46, 31, (x, y) => tuft(t, x, y), [16, 176, 380, 300]); },
  });
}
const FIELDS = {
  ground: fields, folk, art, more: ['m_fence', 'm_fenceV'], haze: [50, '#f8f0d8', 0.4],
  drop: ['c4_granary', 'c4_farmhouse', 'c4_school'],
  set: [
    ['v_granary', 424, 272], ['v_farmA', 72, 272], ['v_school', 232, 272], ['v_sB', 504, 144, { zy: 10 }], ['v_sB', 504, 592, { zy: 180 }], ['v_corner', 500, 144], ['v_corner', 500, 200, { zy: 180 }], at('v_stook', 7, 15, 7, 15), at('v_stook', 8, 16, 8, 16), at('v_stook', 20, 18, 20, 18), ['m_jars', 176, 240],
    ...Array.from({ length: 6 }, (_, i) => ['m_fence', 392 + i * 16, 64]), ...[24, 25, 28, 29].map(c => ['m_fence', c * 16 + 8, 144]), ...[4, 5, 6, 7].flatMap(r => [['m_fenceV', 392, r * 16 + 16], ['m_fenceV', 472, r * 16 + 16]]), ['v_buffalo', 100, 222],
  ],
  busy: [['v_farmhand', 150, 214, 0], ['v_farmwife', 300, 98, 1], ['v_farmhand', 80, 92, 0]], walls: [],
  walks: [{ sprite: 'v_farmwife', path: [[4, 9.4], [15, 9.6]], speed: 15, pause: 3000 }, { sprite: 'v_kid2', path: [[12, 17.6], [17, 17.8], [15, 18.2]], speed: 33, pause: 900 }], hens: [[58, 284], [98, 288], [104, 280]], smoke: [[80, 222, 0xf0ece4]],
};

// ------------------------------------------------------------ the countryside
const DRYG = pal('#6e6238', '#887a44', '#a49456', '#bcac6c', '#d6c88c'), DUSTY = pal('#7c5c44', '#967254', '#b08a66', '#c8a47c', '#dec098'), CRACK = pal('#6a4c3c', '#8e6c50', '#a88462', '#bc9874', '#ccac88'), RIVERC = pal('#3a6470', '#4a7880', '#5e8e92', '#7ca6a2', '#a4c0b4', '#eef4e4'), LUSH = pal('#416a38', '#578544', '#76a454', '#9cc06c', '#ccdc94');
const dryg = grass(DRYG, { rare: 0.999 }), dustyRoad = dirt(DUSTY), riverC = water(RIVERC), lush = grass(LUSH, { flowers: pal('#ffffff', '#f0c050', '#e07a9a'), rare: 0.972 }), crack = cracked(CRACK), rice = grainOf(pal('#5a4a3a', '#6e5a44'), pal('#4a7a38', '#649444', '#84ae54', '#a4c468'), pal('#8a9c3c', '#b4b84c', '#d8d064', '#f0e890'));
const CBOX = [[24, 8, 14, 4], [24, 16, 10, 9], [13, 19, 7, 4]], CRISE = [{ on: [[0, 0, 40, 11]], h: 1, look: bank(pal('#5e4a3c', '#7a604a', '#967a5c', '#b09472', '#cab08c')), rough: 4, tread: pal('#ecd4a8', '#b09470', '#665044'), steps: [[6, 9], [20, 23], [34, 40]] }];
CRISE.sky = 20;
const CSKY = [pal('#9a94a0', '#aaa4a8', '#bab4b0'), pal('#948c74', '#a69e80', '#b8b090'), pal('#8a8050', '#a0945c', '#b4a86c')], MSKY = [pal('#8aa0b8', '#9cb0c4', '#b0c0cc'), pal('#789a88', '#8cac94', '#a2bea2'), pal('#648c4c', '#7ca45a', '#98ba6c')];
const lands = (S, key, ming, tall) => {
  const W = S.map.width, sl = swell(W, S.map.height, 70, 25), R = ridges(W, 1, 6, 10, 33), way = soft(S, ',', G4), shore = (x, y) => 656 + wob(x, y, 9);
  return land(S, key, { rise: CRISE, tall,
    at(x, y, n, r, m) {
      if (y < 20) return hills(R, ming ? MSKY : CSKY, ming ? pal('#8cc0e4', '#f4ecd4') : pal('#b0a49c', '#ecd8b4'), x, y, n, 20); const s = x - shore(x, y); if (s > 16) return s < 19 ? RIVERC[5] : riverC(x, y, n, r, m); if (s > 0) return s > 11 ? DUSTY[1] : step(DUSTY, 0.6 + n * 0.4, x, y);
      const p = way(x, y) + wob(x, y, 0.16); if (p > 0.5) return Math.abs(p - 0.84) < 0.05 && r > 0.3 ? DUSTY[1] : dustyRoad(x, y, n, r, m); if (p > 0.42 && r > 0.4) return DUSTY[1];
      let e = -99; for (const b of CBOX) e = Math.max(e, inside(x, y, b)); if (e > 3) return ming ? rice(x, y, n) : crack(x, y, n); if (e > 0) return DUSTY[e > 1.5 ? 0 : 2];
      const g = sl(x, y); if (ming) return m + wob(x, y, 0.1) > 0.86 ? dustyRoad(x, y, n, r, m) : lush(x, y, n * 0.8 + 0.1 + g, r, m * 0.8); return m + wob(x, y, 0.2) > 0.56 ? dustyRoad(x, y, n * 0.9 + g, r, m) : dryg(x, y, n * 0.8 + 0.1 + g, r, m);
    },
    then(t) { scatter(80, 41, (x, y) => { if (way(x, y) < 0.2 && !CBOX.some(b => inside(x, y, b) > -4)) tuft(t, x, y, ming ? ['#416a38', '#76a454', '#9cc06c', '#e0e8a0'] : undefined); }, [20, 30, 640, 470]); for (let y = 30; y < 470; y += 17) tuft(t, 652 + hash(y, 1, 3) * 8, y, ['#4a6a48', '#7a9a58', '#a8bc70', '#d8d898']); },
  });
};
function country(S) { grow(S, { T: ['v_dry', 'v_pineB'], K: ['m_rock'], edge: 1 }, COUNTRY); COUNTRY.tall = casts(S, COUNTRY); return lands(S, 'c4_countryland', false, COUNTRY.tall); }
const COUNTRY = {
  ground: country, folk, art, more: [], rise: CRISE, haze: [70, '#ecdcc0', 0.4],
  drop: ['c4_monastery', 'c4_farmhouse', 'c4_storehut', 'c4_storehouse', 'c4_lotus', 'c4_examhall'],
  set: [
    ['v_monastery', 136, 112], ['v_farmA', 72, 304], ['v_farmB', 168, 304], ['v_farmC', 72, 416], ['v_farmD', 248, 400], ['v_hut', 152, 400], ['v_store', 536, 128], ['v_shrine', 456, 288], ['v_exam', 504, 448, { hide: 'ming' }], ['v_examO', 504, 448, { hide: '!ming' }], ['v_junk', 710, 212, { zy: 206 }], ['m_sampan', 714, 330, { zy: 100 }],
    at('v_toro', 4, 7, 4, 7), at('v_toro', 12, 7, 12, 7), at('v_pine', 14, 5, 14, 5), ['v_cherry', 48, 144, 2, 8, 2, 8, { hide: '!ming' }], ['v_dry', 304, 96, 18, 5, 18, 5], ['v_byuan', 464, 144, { hide: 'ming' }], ['v_byuan', 608, 144, { hide: 'ming' }], at('m_bales', 27, 6, 28, 6), ['v_stook', 392, 232, { hide: '!ming' }], at('m_well', 11, 21, 12, 21), at('v_stook', 18, 24, 18, 24), at('v_cloth', 34, 25, 37, 25), ['v_buffalo', 330, 340, { hide: '!ming' }],
  ],
  busy: [['v_hungry', 104, 332, 0, 'ming'], ['v_farmhand', 440, 340, 0, '!ming'], ['v_farmhand', 500, 180, 1, '!ming']], walls: [],
  walks: [{ sprite: 'v_jmonk', path: [[4, 9.6], [12, 9.8]], speed: 11, pause: 4000 }, { sprite: 'v_farmwife', path: [[3, 22], [15, 22.4]], speed: 14, pause: 3200 }, { sprite: 'v_kid', path: [[5, 27], [13, 27.2], [9, 26.6]], speed: 32, pause: 1000 }, { sprite: 'v_porter', path: [[24, 14.4], [39, 14.2]], speed: 17, pause: 2600, hide: '!ming' }, { sprite: 'v_kid2', path: [[23, 26], [27, 28]], speed: 33, pause: 900, hide: '!ming' }],
  hens: [[120, 318], [130, 312]], smoke: [[180, 254, 0xe8e0d8], [84, 366, 0xe8e0d8]],
  after(S) { let img = null; S.c4turn = () => { const on = S.ok('ming'); if (on && !img) { img = S.add.image(0, 0, lands(S, 'c4_mingland', true, COUNTRY.tall)).setOrigin(0); S.shadows.addAt(img, 1); } if (img) img.setVisible(on); }; S.c4turn(); },
};

// ------------------------------------------------------------ the bushi fort
const MOSS = pal('#3f6444', '#558050', '#729c5c', '#98b870', '#c8d898'), MOAT = pal('#2c5668', '#3a6a7a', '#4e8290', '#6c9ea4', '#98c0bc', '#e8f4ee'), GRAVEL = pal('#a89c98', '#bcb0a8', '#cec4b8', '#ded6c8', '#eee8da'), PATHJ = pal('#80685a', '#9a806c', '#b29882', '#c8b098', '#deccb4'), PADW = pal('#3a6070', '#4c7884', '#66949a', '#8cb2b0', '#c0dad0');
const moss = grass(MOSS, { flowers: pal('#f8c8d4', '#ffffff', '#f0d060'), rare: 0.968 }), moat = water(MOAT), pathJ = dirt(PATHJ), rapeseed = paddy(PADW, pal('#3e7a3c', '#549444', '#72ae50', '#92c462'), pal('#a8d070', '#d4e898')), bridgeJ = planks(pal('#6a3a30', '#8a4c3a', '#a86448', '#c4805c', '#dca078'), 6);
const JRISE = [{ on: [[32, 0, 43, 17]], h: 1, look: bank(pal('#4e4a48', '#6a625a', '#867a6c', '#a49684', '#c0b49c')), rough: 4, tread: pal('#ece0c8', '#a89c8c', '#605860'), steps: [[36, 39]] }, { on: [[13, 6, 30, 20]], h: 1, look: masonry(pal('#5c5664', '#78707a', '#948c90', '#b0a8a6', '#ccc4bc')), tread: pal('#e8dccc', '#a89c94', '#5c5460'), steps: [[21, 22]] }];
JRISE.sky = 18;
const JSKY = [pal('#8c9cc0', '#a0aeca', '#b4bed2'), pal('#7e98a8', '#92aab0', '#a8bcb8'), pal('#64885c', '#7ca068', '#98b678')];
function fort(S) {
  grow(S, { S: ['v_cherry', 'v_cherryB'], T: ['v_pineB', 'v_plane'], P: ['v_pine'], edge: 1 }, FORT); const tall = casts(S, FORT); if (S.textures.exists('c4_fortland')) return 'c4_fortland'; const W = S.map.width, sl = swell(W, S.map.height, 66, 35), R = ridges(W, 1, 5, 9, 43), way = soft(S, ',', G4);
  return land(S, 'c4_fortland', { rise: JRISE, tall,
    at(x, y, n, r, m) {
      if (y < 18) { if (y > 2 && Math.abs(x - 250) < (y - 1) * 3.6 && y < 16) return y < 8 + Math.sin(x) * 1.4 ? pal('#ffffff', '#dce4f0')[x > 254 ? 1 : 0] : step(JSKY[0], x > 254 ? 0.2 : 0.7, x, y); return hills(R, JSKY, pal('#94b8e0', '#fce0dc'), x, y, n, 18); }
      const ix = Math.min(x - 192, 511 - x), iy = Math.min(y - 80, 367 - y), e = Math.min(ix, iy); if (e >= 0) { if (y >= 352 && x >= 336 && x < 368) return x < 339 || x > 364 ? pal('#dca078')[0] : bridgeJ(y, x, n); if (e < 16 || (y >= 336 && (x < 336 || x >= 368))) return e < 2 ? GRAVEL[1] : e < 4 ? MOAT[0] : hash(x >> 3, y >> 2, 4) > 0.985 ? pal('#6aa060')[0] : moat(x, y, n, r, m); const k = Math.abs(x - 352) < 13 ? 1 : 0; return k ? slab(GRAVEL, 13, 9, PATHJ[1], { worn: 1 })(x, y, n * 0.8, r, m) : m + wob(x, y, 0.12) > 0.72 ? pathJ(x, y, n * 0.9 + 0.1, r, m) : (Math.sin((y + Math.sin(x / 40) * 5) / 1.9) > 0.72 && y > 200) ? GRAVEL[1] : step(GRAVEL, 0.45 + n * 0.5, x, y); }
      const q = inside(x, y, [2, 24, 10, 4], 2); if (q > 0) { const u = Math.abs((x - 32) % 54 - 27), v = Math.abs((y - 384) % 33 - 16); if (q < 4 || u > 24 || v > 14.5) return q < 1.5 || u > 26 ? MOSS[1] : PATHJ[1]; return rapeseed(x, y, n); }
      const p = way(x, y) + wob(x, y, 0.16); if (p > 0.5) return pathJ(x, y, n, r, m); if (p > 0.42 && r > 0.4) return PATHJ[1]; const h = Math.abs(x - 612 - Math.sin(y / 30) * 8) + (n - 0.5) * 6; if (y > 262 && y < 380 && h < 12) return pathJ(x, y, n, r, m); if (y > 262 && Math.abs(y - 378) < 9 && x > 350 && x < 616) return pathJ(x, y, n, r, m);
      return moss(x, y, n * 0.8 + 0.1 + sl(x, y), r, m * 0.8);
    },
    then(t) { scatter(200, 51, (x, y) => t.R(hash(x, y, 2) > 0.5 ? '#f8c8d4' : '#fff0f2', x, y, 2, 1), [10, 24, W - 10, 460]); scatter(46, 52, (x, y) => { if (x < 180 || x > 520) tuft(t, x, y, ['#3f6444', '#729c5c', '#98b870', '#dce8b0']); }, [18, 40, W - 18, 370]); },
  });
}
const FORT = {
  ground: fort, folk, art, more: [], rise: JRISE, haze: [70, '#fcecec', 0.4], front: [['v_frontP', 120, 484, { s: 1.4 }], ['v_frontP', 560, 486, { s: 1.5, flip: 1 }]],
  drop: ['c4_palisade', 'c4_palisade_s', 'c4_gate_jp', 'c4_hall_jp', 'c4_kura', 'c4_forge', 'c4_stable', 'c4_armory', 'c4_well'],
  set: [
    ['v_fN', 352, 112], ['v_fA', 272, 340], ['v_fA', 432, 340], ['v_fV', 214, 336, { zy: 113 }], ['v_fV', 490, 336, { zy: 113 }], ['v_lookout', 214, 118, { zy: 116 }], ['v_lookout', 490, 118, { zy: 116 }], ['v_lookout', 214, 346, { zy: 342 }], ['v_lookout', 490, 346, { zy: 342 }], ['v_gateJ', 352, 354, { fade: 1, zy: 345 }],
    ['v_hallJ', 360, 176], ['v_kura', 264, 176], ['v_forge', 440, 176], ['v_stableJ', 264, 304], ['v_armoryJ', 440, 304], ['v_wellJ', 360, 256], ['v_buddha', 616, 240], ['v_torii', 616, 322, { fade: 1 }], at('v_toro', 34, 14, 34, 14), at('v_toro', 42, 14, 42, 14),
    ['v_butt', 464, 256, 28, 15, 29, 15], at('v_armor', 24, 19, 24, 19), ['v_bcol', 328, 366, 20, 22, 20, 22], ['v_bcol', 378, 366, 23, 22, 23, 22], ['v_bcol', 300, 192], ['v_bcol', 420, 192], ['m_bamboo', 664, 208, 41, 12, 41, 12], ['m_bamboo', 536, 160, 33, 9, 33, 9], ['v_buffalo', 272, 416, 16, 25, 17, 25], at('v_stook', 41, 26, 41, 26), at('v_stook', 34, 27, 34, 27), ['v_farmD', 456, 432, 27, 25, 29, 26], ['v_duck', 200, 200, { zy: 60 }], ['v_duck', 504, 260, { zy: 60 }], ['v_duck', 206, 214, { zy: 60 }],
  ],
  busy: [['v_jfarm', 72, 410, 0], ['v_jfarm', 140, 438, 1], ['v_bowman', 410, 246, 0]], walls: [],
  walks: [{ sprite: 'v_guardJ', path: [[15, 13.4], [28, 13.6]], speed: 17, pause: 2800 }, { sprite: 'v_jlady', path: [[23, 13.6], [29, 16.8]], speed: 11, pause: 4000 }, { sprite: 'v_jmonk', path: [[35, 16.6], [41, 16.8]], speed: 11, pause: 4200 }, { sprite: 'v_guardJ', path: [[19, 23], [25, 23.4]], speed: 16, pause: 3000 }],
  hens: [[424, 442], [500, 440]], smoke: [[434, 116, 0xc8c0c0], [440, 380, 0xf0ece4]], fires: [[432, 172, 26]],
  after(S) { const o = S.rows; o.forEach((r, y) => [...r].forEach((ch, x) => { if (ch === 'h') { const i = S.add.image(x * 16 + 8, y * 16 + 16, 'v_stook').setOrigin(0.5, 1); S.layer.add(i); } })); },
};

// ------------------------------------------------------------ the Red River
const JUNG = pal('#2c5e44', '#3c7848', '#54944e', '#78b05c', '#aace80'), REDW = pal('#7a5a4c', '#94705a', '#ac876a', '#c2a07e', '#d6ba98', '#f8f0dc'), REDM = pal('#7a4838', '#945a44', '#ac7254', '#c28c6a', '#d8a888'), FLAG = pal('#a88c7c', '#bca08c', '#ceb49e', '#dec8b2', '#eedcc8'), CHAMS = pal('#94704c', '#ae885c', '#c6a070', '#dab88a', '#ecd0a6'), PADV = pal('#4a7c84', '#60949a', '#7cacac', '#a0c4bc', '#d4e8dc');
const jung = grass(JUNG, { flowers: pal('#f8e070', '#ffffff', '#e8607a'), rare: 0.975 }), redRiver = water(REDW), redMud = dirt(REDM), flagV = slab(FLAG, 14, 14, pal('#8c6c60')[0], { moss: pal('#7a9460')[0] }), chams = dirt(CHAMS), plantV = paddy(PADV, pal('#2f7a44', '#44944a', '#62b052', '#84c862'), pal('#a0d868', '#d8f09c'));
const VRISE = [{ on: [[0, 0, 51, 16]], h: 1, look: bank(pal('#5e3e38', '#7a5044', '#966654', '#b08068', '#c89c80')), rough: 4, tread: pal('#ecc8a4', '#ac8066', '#5e4040'), steps: [[4, 6], [17, 20], [27, 30], [40, 44]] }];
const states = [plantV, (x, y, n) => hash(x >> 1, y >> 1, 4) > 0.985 ? pal('#f08a40')[0] : y % 6 < 2 && hash(x >> 1, y / 6 | 0, 3) > 0.4 ? pal('#2a2430')[0] : step(pal('#3a3038', '#4c4044', '#625250', '#7a6860'), 0.2 + n * 0.7, x, y), (x, y, n) => (x + (y / 6 | 0) * 3) % 6 === 0 && y % 6 < 3 ? pal('#a8a45c')[0] : step(REDM, 0.15 + n * 0.5, x, y)];
// one rice field: 0 ripe, 1 burnt, 2 eaten bare. A picture with a mud bank round it, a little larger than its tiles
const paddyPic = (S, i, w, h, s) => {
  const key = `c4_pad${i}_${s}`; if (S.textures.exists(key)) return key; const W = w * 16 + 8, H = h * 16 + 8, t = S.textures.createCanvas(key, W, H), c = t.getContext(), img = c.createImageData(W, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const X = x + i * 160, e = Math.min(x, W - 1 - x, y, H - 1 - y) + wob(X, y, 0.4) * 4, n = noise(X, y, 6, 3) * 0.6 + hash(X, y, 5) * 0.4, o = (y * W + x) * 4, mid = Math.abs(x - W * 0.5 - wob(y, X, 1) * 4); if (e < 1) continue; const q = e < 5 || (mid < 2 && w > 5) ? step(REDM, e < 3 ? 0.75 : 0.4 + n * 0.3, x, y) : states[s](x, y, n); img.data[o] = q[0]; img.data[o + 1] = q[1]; img.data[o + 2] = q[2]; img.data[o + 3] = 255; }
  c.putImageData(img, 0, 0); t.refresh(); return key;
};
function river(S) {
  if (!RIVER.own) { RIVER.set.push(...crags(S)); } grow(S, { B: ['m_bamboo'], T: ['v_jungle', 'v_banana', 'm_bamboo'], K: ['m_rock'], edge: 1 }, RIVER); const tall = casts(S, RIVER); if (S.textures.exists('c4_riverland')) return 'c4_riverland';
  const W = S.map.width, H = S.map.height, way = soft(S, ',', G4), court = soft(S, 'm', G4), sandy = soft(S, 'd', G4), sl = swell(W, H, 70, 45);
  return land(S, 'c4_riverland', { rise: VRISE, tall,
    at(x, y, n, r, m) {
      const b = 48 + wob(x, y, 7); if (y < b) return y < 8 ? mix(REDW[4], pal('#e4ece4')[0], 0.7 - y / 16) : y > b - 3 ? REDW[5] : redRiver(x, y, n, r, m); if (y < b + 14) return y < b + 4 ? REDM[1] : step(REDM, 0.5 + n * 0.5, x, y);
      const c = court(x, y); if (c > 0.5) return c < 0.6 ? FLAG[0] : Math.abs(x - 152) < 14 && y > 140 ? (Math.abs(x - 152) > 11 ? pal('#d8a840')[0] : step(pal('#8a2c30', '#a83a38', '#c04a40'), 0.35 + n * 0.5, x, y)) : flagV(x, y, n * 0.8 + 0.1, r, m);
      const p = way(x, y) + wob(x, y, 0.16); if (p > 0.5) return r > 0.99 ? PADV[2] : noise(x, y, 15, 9) > 0.78 && p > 0.8 ? step(PADV, 0.4 + n * 0.5, x, y) : redMud(x, y, n, r, m); if (p > 0.42 && r > 0.35) return REDM[1];
      const d = sandy(x, y) + wob(x, y, 0.2); if (d > 0.52) return chams(x, y, n + sl(x, y) * 0.4, r, m); if (d > 0.44 && r > 0.4) return CHAMS[0]; return jung(x, y, n * 0.8 + 0.08 + sl(x, y), r, m * 0.86);
    },
    then(t) { for (const [x, f] of [[60, 0], [190, 1], [330, 0], [520, 1], [700, 0]]) { t.c.globalAlpha = 0.8; stamp(t, S, 'v_karst', x, 26, f); t.c.globalAlpha = 1; } scatter(130, 61, (x, y) => { if (way(x, y) < 0.2 && court(x, y) < 0.2 && sandy(x, y) < 0.3) tuft(t, x, y, ['#2c5e44', '#54944e', '#8ac468', '#cce890']); }, [50, 70, W - 14, H - 24]); scatter(14, 62, (x, y) => { if (way(x, y) < 0.1 && court(x, y) < 0.1 && sandy(x, y) < 0.2) { t.E('#4a7c84', x, y, 13, 4, 0.8); t.E('#a0c4bc', x - 3, y - 1, 6, 1, 0.8); } }, [60, 90, W - 40, H - 40]); },
  });
}
// rocky high ground on the west side: the biggest crags first
const crags = S => { const left = new Set(), out = []; S.rows.forEach((r, y) => { if (y > 3) [...r].forEach((ch, x) => { if (ch === 'M') left.add(x + ',' + y); }); }); for (const [w, h] of [[3, 3], [3, 2], [2, 2], [2, 1], [1, 2], [1, 1]]) S.rows.forEach((r, y) => { for (let x = 0; x < r.length; x++) { const c = []; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) c.push((x + i) + ',' + (y + j)); if (!c.every(k => left.has(k))) continue; c.forEach(k => left.delete(k)); out.push(['m_crag_green' + w + h, (x + w / 2) * 16, (y + h) * 16, x, y, x + w - 1, y + h - 1, { flip: hash(x, y, 3) > 0.5 }]); } }); return out; };
const RIVER = {
  ground: river, folk, art, more: ['k_palm', 'k_palmB'], rise: VRISE, paddy: paddyPic, haze: [90, '#e0ece4', 0.5], front: [['v_frontB', 150, 520, { s: 1.3 }], ['v_frontB', 620, 524, { s: 1.4, flip: 1 }]],
  drop: ['c4_tranpalace', 'c4_lantern', 'c4_palm', 'c4_stilt', 'c4_viettemple', 'c4_chamtower'],
  set: [
    ['v_tran', 152, 144], ['v_stiltA', 712, 96], ['v_stiltB', 584, 96], ['v_pagodaV', 376, 496], ['v_chamA', 712, 416], ['v_chamB', 776, 400],
    ...[[34, 5], [46, 4], [5, 15], [6, 20], [29, 4], [47, 21], [19, 28], [41, 28]].map(([c, r], i) => [['k_palm', 'k_palmB', 'v_banana'][i % 3], c * 16 + 8, r * 16 + 16]),
    ['v_bviet', 92, 176], ['v_bviet', 216, 176], ['m_banyan', 736, 304, 45, 18, 46, 18], ['v_buffalo', 200, 330, 11, 20, 13, 20], ['v_buffalo', 510, 264], at('v_cloth', 39, 5, 42, 5), ['m_jars', 528, 96], ['m_sampan', 420, 44, { zy: 30 }], ['v_raft', 620, 34, { zy: 30 }], ['m_sampan', 250, 36, { zy: 30, flip: 1 }], ['v_toro', 336, 496], ['v_toro', 424, 480], ['v_jungle', 96, 368, 5, 22, 6, 22], ['v_stiltA', 584, 440, 35, 26, 37, 27], ['v_banana', 632, 432, 39, 26, 39, 26], ['v_duck', 540, 326, { zy: 100 }], ['v_duck', 526, 334, { zy: 100 }], ['v_duck', 280, 340, { zy: 100 }],
  ],
  busy: [['v_vfarm', 350, 226, 0], ['v_vfarm', 558, 190, 1], ['v_vfarm', 292, 350, 0]], walls: [],
  walks: [{ sprite: 'v_vwoman', path: [[33, 8.2], [38, 8.4]], speed: 15, pause: 3200 }, { sprite: 'v_vguard', path: [[7, 10.6], [13, 10.7]], speed: 14, pause: 3000 }, { sprite: 'v_vkid', path: [[42, 8], [46, 8.6], [43, 8.8]], speed: 33, pause: 900 }, { sprite: 'v_vwoman', path: [[41, 28.6], [49, 27.4]], speed: 14, pause: 3400 }],
  hens: [[600, 112], [728, 112]], smoke: [[716, 40, 0xe8ece8], [588, 384, 0xe8ece8]],
};

// animals the chapter's own code moves about, from the shared herd
COUNTRY.art = { ...COUNTRY.art, ...herd('c4_pony') };
export const WORLDS = { dadu: DADU, fields: FIELDS, country: COUNTRY, fort: FORT, river: RIVER };

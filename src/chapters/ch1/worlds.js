// The painted places of chapter 1. Each has its own light, ground and height.
//   The rock shelter    dusk under a huge cliff, a camp on its ledge, the river cut below
//   Lascaux             dark brown rock lit by small lamps, herds painted on every wall
//   The first village   soft spring green, houses on a low rise, ploughed soil and a goat pen
//   The first city      hot and pale: gold wheat between canals outside, streets of mud brick on the mound inside
import { land, pal, slab, cobble, dirt, earth, grass, furrow, water, mix, hash, noise, step, castersOf } from '../../core/terrain.js';
import { masonry, bank } from '../../core/height.js';
import { soft, swell, wob, ridges, hills, scatter, tuft } from '../ch3/worlds.js';
import { GOODS as STEPPE } from '../ch3/goods.js';
import { GOODS as WEST } from '../ch6/goods.js';
import { GOODS as EAST } from '../ch4/goods.js';
import { FOLK as folk, GOODS } from './goods.js';
import { BUILDINGS, wallV } from './buildings.js';
import { herd, HERD } from '../../core/herd.js';

const some = (from, ...k) => Object.fromEntries(k.map(n => { if (!from[n]) throw new Error('no picture ' + n); return [n, from[n]]; }));
const art = { ...GOODS, ...BUILDINGS, ...some(STEPPE, 'm_willow', 'm_rock', 'm_well'), ...some(EAST, 'v_plane', 'v_pineB'), ...some(WEST, 'q_bush', 'q_sheep', 'q_sheep_w'), n_wallA: wallV(6), n_wallB: wallV(7) };
const G1 = '.,_:~vrfgd', inside = (x, y, [a, b, w, h], k = 5) => { const u = x + wob(x, y, 0.3) * k * 2, v = y + wob(y, x, 0.3) * k * 2; return Math.min(u - a * 16, (a + w) * 16 - u, v - b * 16, (b + h) * 16 - v); };
const ramp = (x, a, b) => { const k = Math.max(0, Math.min(1, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
const casts = (S, w) => castersOf(S, [], w.set.filter(s => !/dog|donkey|sheep|wallA|wallB|canoe|reed|flint|wattle/.test(s[0])));
const grow = (S, plan, w) => { if (w.own) return; w.own = w.set; const out = []; S.rows.forEach((r, y) => [...r].forEach((ch, x) => { const k = plan[ch]; if (!k || (plan.not || []).includes(x + ',' + y)) return; out.push([k[Math.floor(hash(x, y, 78) * k.length)], x * 16 + 8 + Math.round((hash(x, y, 5) - 0.5) * 4), y * 16 + 16, { flip: hash(x, y, 79) > 0.5 }]); })); w.set = [...w.own, ...out]; };

// ------------------------------------------------------------ the rock shelter
const SCRUB = pal('#8a7448', '#a68e58', '#c0a86c', '#d6c088', '#ecdcb0'), DUST = pal('#96744e', '#b08c60', '#c8a474', '#dcbc8c', '#eed4ac'), CLIFF = pal('#7a5a4c', '#a07a5e', '#c49c74', '#e0bc8e', '#f6dcb0'), ASH = pal('#6a5448', '#806656', '#987c66', '#b09478', '#c8ac8e'), PECOS = pal('#24505e', '#316676', '#438090', '#62a0a6', '#94c8c0', '#e4f4e8');
const scrub = grass(SCRUB, { rare: 0.999 }), dust = dirt(DUST), ash = earth(ASH), pecos = water(PECOS);
const SRISE = [{ on: [[0, 0, 33, 12]], h: 1, look: bank(pal('#6a4a3c', '#88644e', '#a88062', '#c49c78', '#deb890')), rough: 4, tread: pal('#f0d4a4', '#b8946c', '#6a4c40'), steps: [[4, 7], [14, 17], [26, 29]] }, { on: [[0, 0, 33, 6]], h: 1, look: bank(pal('#6a4a3c', '#88644e', '#a88062', '#c49c78', '#deb890')), rough: 3, tread: pal('#f0d4a4', '#b8946c', '#6a4c40'), steps: [[1, 3], [12, 17], [27, 30]] }];
const cliff = (x, y, n) => { const but = noise(x, 3, 34, 7) * 0.6 + noise(x, 9, 11, 8) * 0.4, v = y + (but - 0.5) * 9, r = Math.floor(v / 9), d = v - r * 9, crack = hash(Math.floor((x + wob(x, y, 2)) / 13 + r * 0.4), r, 5); let k = 0.22 + but * 0.62 + (d < 1.6 ? 0.26 : d > 7.6 ? -0.3 : 0) + (n - 0.5) * 0.3; if (Math.floor(x + wob(y, x, 2)) % 13 === 0 && crack > 0.5) k -= 0.36; if (hash(x >> 2, 4, 6) > 0.86) k -= 0.14; return step(CLIFF, k, x, y); };
function shelter(S) {
  grow(S, { Y: ['n_yucca', 'n_yucca', 'n_yuccaB'], K: ['n_sand'], b: ['n_berry'], l: ['n_log'], z: ['n_wood'] }, SHELTER); const tall = casts(S, SHELTER); if (S.textures.exists('c1_shelterland')) return 'c1_shelterland'; const sl = swell(S.map.width, S.map.height, 60, 3), way = soft(S, ',', G1);
  return land(S, 'c1_shelterland', { rise: SRISE, tall,
    at(x, y, n, r, m) {
      const cave = x > 92 + wob(y, x, 4) && x < 420 + wob(y, x + 40, 4), e = Math.min(x - 92, 420 - x), foot = cave ? 34 - Math.min(10, e * 0.3) + wob(x, y, 4) : 58 + wob(x, y, 6); if (y < foot) { const c = cliff(x, y, n); return y > foot - 3 ? CLIFF[4] : c; }
      if (cave && y < 66) { const d = (y - foot) / (66 - foot); return y < 46 ? step(pal('#2e1e26', '#4a3230', '#6c4c40', '#8c6850'), d * 0.8 + n * 0.3 + (hash(x >> 3, 1, 3) - 0.5) * 0.2, x, y) : mix(ash(x, y, n * 0.8, r, m), pal('#2e1e26')[0], 0.5 * (1 - d)); } if (!cave && y < foot + 5) return CLIFF[0];
      const b = 246 + wob(x, y, 9) + ramp(x, 150, 215) * 12 - ramp(x, 400, 460) * 24 - 4; if (y > b) return y < b + 2 ? PECOS[5] : pecos(x, y, n, r, m); if (y > b - 9) return step(DUST, 0.1 + n * 0.4, x, y);
      if (y < 116 && Math.min(x - 100, 412 - x) + wob(x, y, 14) + (r - 0.5) * 12 > 0) return ash(x, y, n * 0.8 + 0.1 + (Math.hypot(x - 248, (y - 90) * 1.5) < 40 ? 0.2 : 0), r, m); const p = way(x, y) + wob(x, y, 0.2); if (p > 0.45) return dust(x, y, n, r, m); return m + wob(x, y, 0.18) > 0.56 ? dust(x, y, n * 0.9 + sl(x, y), r, m) : scrub(x, y, n * 0.8 + 0.1 + sl(x, y), r, m);
    },
    then(t) { scatter(90, 11, (x, y) => tuft(t, x, y, ['#7a7040', '#a09650', '#c8bc70', '#ece0a0']), [10, 126, 530, 200]); scatter(26, 12, (x, y) => { t.E('#8a6a50', x + 1, y + 1, 3, 1.4); t.E('#d8bc94', x, y, 2.6, 1.4); }, [10, 126, 530, 232]); for (const [x, c] of [[150, '#a8462c'], [176, '#2c1c20'], [204, '#a8462c'], [330, '#a8462c'], [356, '#c8883c']]) { t.R(c, x, 41, 9, 3); t.R(c, x - 3, 39, 4, 3); for (const q of [0, 2, 6, 8]) t.R(c, x + q, 44, 1, 3); } },
  });
}
const SHELTER = {
  ground: shelter, folk, art, more: [], rise: SRISE, haze: [70, '#f0c8a0', 0.18],
  set: [
    ['n_hutA', 64, 112], ['n_hutB', 456, 112], ['n_hutC', 488, 160], ['n_rack', 344, 74, { zy: 60 }], ['n_stretch', 372, 80, 23, 4, 23, 4], ['n_flint', 312, 90], ['n_grind', 130, 110], ['n_basket', 156, 112, 9, 6, 9, 6], ['n_mesq', 520, 132, 32, 7, 32, 7], ['n_mesq', 20, 200, 1, 11, 1, 11], ['n_fish', 176, 234, 10, 14, 11, 14], ['n_canoe', 330, 262, { zy: 200 }], ['n_reeds', 192, 262], ['n_reeds', 382, 244], ['n_reeds', 30, 258], ['n_dog', 224, 88], ['n_mesq', 400, 218, 24, 12, 25, 12],
  ],
  busy: [['n_hides', 398, 86, 1], ['n_fisher', 210, 236, 0]], fires: [], hens: [], smoke: [],
  walks: [{ sprite: 'n_gather', path: [[13, 9], [16, 11.2], [21, 9.4]], speed: 14, pause: 3200 }, { sprite: 'n_kidA', path: [[8, 5], [13, 4.6], [10, 4.2]], speed: 32, pause: 900 }, { sprite: 'n_kidB', path: [[21, 6], [25, 5.9]], speed: 30, pause: 1200 }],
};

// ------------------------------------------------------------ Lascaux
const FLOOR = pal('#3c2c2c', '#4e3a36', '#624a42', '#785c4e', '#947462'), STONE = pal('#4e3a38', '#6e5448', '#927260', '#b4947a', '#d6b898'), TOP = pal('#1a1218', '#241a20', '#30242a', '#3e3034');
const caveF = earth(FLOOR);
// is this spot cave floor (not rock)? cavelight.js asks too, so the light stops where the rock is painted
export function caveOpen(S) {
  const W = S.map.width, H = S.map.height, open = (x, y) => { const r = S.rows[Math.floor(y / 16)], ch = r && r[Math.floor(x / 16)]; return !!ch && ch !== 'R' && ch !== 'H'; };
  return (x, y) => open(Math.max(0, Math.min(W - 1, x + (noise(y, 5, 11, 31) - 0.5) * 11)), Math.max(0, Math.min(H - 1, y + (noise(x, 7, 13, 32) - 0.5) * 5)));
}
function cave(S) {
  grow(S, { K: ['n_dark', 'n_dark', 'n_darkB'] }, CAVE); const tall = casts(S, CAVE); if (S.textures.exists('c1_caveland')) return 'c1_caveland'; const W = S.map.width, H = S.map.height, at = caveOpen(S), floor = new Uint8Array(W * H).map((_, i) => at(i % W, i / W | 0) ? 1 : 0), isF = (x, y) => floor[Math.max(0, Math.min(H - 1, y | 0)) * W + Math.max(0, Math.min(W - 1, x | 0))] === 1;
  return land(S, 'c1_caveland', { tall,
    at(x, y, n, r, m) {
      if (isF(x, y)) { const up = isF(x, y - 9) ? 0 : 0.35, side = isF(x - 6, y) && isF(x + 6, y) ? 0 : 0.2, c = caveF(x, y, n * 0.9 + 0.05, r, m); return up + side ? mix(c, TOP[0], up + side) : c; }
      let d = 0; for (let k = 2; k <= 34; k += 2) if (isF(x, y + k)) { d = k; break; } const lim = 29 + (noise(x, 2, 15, 33) - 0.5) * 10; if (d && d < lim) { const v = 1 - d / 34, big = noise(x, y, 16, 21), fine = noise(x, y, 5, 22), ledge = Math.abs(noise(x, y * 2.4, 14, 23) - 0.5) < 0.03; return d > lim - 3 ? STONE[hash(x >> 1, 1, 3) > 0.3 ? 4 : 3] : step(STONE, 0.3 + v * 0.1 + big * 0.42 + (fine - 0.5) * 0.34 - (ledge ? 0.34 : 0) - (d < 4 ? 0.3 : 0), x, y); }
      const near = isF(x, y - 7) || isF(x - 7, y) || isF(x + 7, y); return near ? step(TOP, 0.7 + n * 0.3, x, y) : step(TOP, noise(x, y, 13, 25) * 0.7 + (Math.abs(noise(x, y, 18, 26) - 0.5) < 0.03 ? -0.3 : 0), x, y);
    },
    then(t) { const st = (k, x, foot, flip) => { const i = S.textures.get(k).getSourceImage(); t.c.save(); t.c.globalAlpha = 0.86; if (flip) { t.c.translate(x + i.width / 2, foot - i.height * 0.72); t.c.scale(-0.72, 0.72); t.c.drawImage(i, 0, 0); } else { t.c.translate(x - i.width * 0.36, foot - i.height * 0.72); t.c.scale(0.72, 0.72); t.c.drawImage(i, 0, 0); } t.c.restore(); };
      st('n_bull', 196, 47); st('n_horse', 246, 46); st('n_bullR', 296, 47, 1); st('n_deer', 338, 46); st('n_bullR', 386, 46); st('n_deer', 424, 46, 1); st('n_horse', 120, 142); st('n_deer', 160, 143, 1); st('n_bull', 210, 143); st('n_horse', 256, 142, 1); st('n_bullR', 342, 206); st('n_horse', 440, 206, 1); st('n_deer', 488, 206); st('n_horse', 60, 238, 1);
      scatter(60, 13, (x, y) => { if (isF(x, y) && isF(x, y - 6)) { t.E('#241a20', x + 1, y + 1, 3, 1.4, 0.6); t.E('#8a6c5c', x, y, 2.4, 1.3); } }, [10, 40, W - 10, H - 20]); },
  });
}
const CAVE = {
  ground: cave, folk, art, more: [],
  set: [['n_basket', 72, 250, 4, 14, 4, 14], ['n_dark', 330, 80], ['n_flint', 130, 268], ['n_darkB', 408, 96], ['n_log', 98, 288], ['n_darkB', 122, 176], ['n_dark', 240, 256], ['n_darkB', 296, 172]],
  busy: [], walks: [],
};

// ------------------------------------------------------------ the first village
const MEADOW = pal('#4c7038', '#668c44', '#86aa54', '#aeca70', '#dce69c'), LANE = pal('#94704c', '#ae885c', '#c6a072', '#dab88a', '#eed2a8'), LOAM = pal('#54382e', '#6c4a3a', '#865e48', '#a2765a', '#be9474'), SEA = pal('#2e6684', '#3c7e9c', '#5298b0', '#76b8c4', '#a8dcd8', '#f0faf0');
const meadow = grass(MEADOW, { flowers: pal('#ffffff', '#f4d050', '#e87a6a', '#a08ae0'), rare: 0.965 }), lane = dirt(LANE), loam = furrow(LOAM), sea = water(SEA), VSKY = [pal('#8aa6bc', '#9cb6c8', '#b0c6d0'), pal('#769e8c', '#8cb09a', '#a4c2a8'), pal('#668e50', '#7ea45e', '#98ba70')];
const VRISE = [{ on: [[5, 0, 24, 5]], h: 1, look: bank(pal('#5e4636', '#7a5c44', '#987654', '#b4926a', '#ceb088')), rough: 4, tread: pal('#ecd2a4', '#ac8c64', '#604838'), steps: [[7, 9], [11, 13], [20, 23]] }]; VRISE.sky = 18;
function village(S) {
  grow(S, { O: ['v_plane', 'v_plane', 'm_willow'], b: ['n_berry'], o: ['n_pots'], z: ['n_wood'], not: [...S.rows[0]].flatMap((_, x) => ['0', '1'].map(y => x + ',' + y)).concat('8,7', '22,15') }, VILLAGE); const tall = casts(S, VILLAGE); if (S.textures.exists('c1_villageland')) return 'c1_villageland'; const W = S.map.width, sl = swell(W, S.map.height, 60, 7), R = ridges(W, 1, 5, 9, 17), way = soft(S, ',', G1);
  return land(S, 'c1_villageland', { rise: VRISE, tall,
    at(x, y, n, r, m) {
      const b = (y > 90 && y < 210 ? 62 : 47) + wob(y, x, 7) + Math.sin(y / 27) * 4; if (x < b) return x > b - 2 ? SEA[5] : sea(x, y, n, r, m); if (x < b + 13) return step(LANE, 0.55 + n * 0.5, x, y); if (y < 18) return hills(R, VSKY, pal('#8cc4e8', '#f4f0d8'), x, y, n, 18);
      const e = x > 90 && x < 326 && y > 170 ? inside(x, y, [7, 12, 12, 6], 3) : -9; if (e > 2) return loam(x, y, n, r, m); if (e > -2) return LOAM[e > 0 ? 1 : 3]; const p = way(x, y) + wob(x, y, 0.16), to = Math.min(Math.abs(y - 178 - wob(x, y, 5)) + (x < 290 ? 30 : 0), Math.abs(y - 90 - wob(x, y, 4)) + (x < 190 || x > 392 ? 30 : 0)) + (n - 0.5) * 5; if (p > 0.5 || to < 7) return lane(x, y, n, r, m); if (p > 0.42 && r > 0.4) return LANE[1];
      if (x > 424 && x < 512 && y > 44 && y < 112) return m + wob(x, y, 0.2) > 0.5 ? lane(x, y, n, r, m) : meadow(x, y, n * 0.6, r, m); return meadow(x, y, n * 0.8 + 0.1 + sl(x, y), r, m * 0.8);
    },
    then(t) { scatter(130, 23, (x, y) => { if (way(x, y) < 0.2 && inside(x, y, [7, 12, 12, 6]) < -6) tuft(t, x, y, ['#4c7038', '#86aa54', '#aeca70', '#e8f0b0']); }, [80, 30, W - 8, 312]); },
  });
}
const VILLAGE = {
  ground: village, folk, art, more: [], rise: VRISE, haze: [60, '#f0f4dc', 0.35],
  set: [
    ['n_farm', 248, 80], ['n_many', 344, 80], ['n_shed', 424, 160], ...[6, 9, 12, 15, 18, 25, 28, 31].map((c, i) => [['v_pineB', 'v_plane', 'v_pineB'][i % 3], c * 16 + 8, 36 + (i % 3) * 3, { zy: 20, flip: i % 2 }]), ['n_oven', 296, 80, 18, 4, 18, 4], ['n_potter', 196, 82], ['n_pots', 392, 96],
    ...[26, 27, 28, 29, 30, 31, 32].map(c => ['n_wattle', c * 16 + 8, 48]), ...[26, 27, 31, 32].map(c => ['n_wattle', c * 16 + 8, 112]), ...[3, 4, 5, 6].flatMap(r => [['n_wattleV', 420, r * 16 + 18], ['n_wattleV', 524, r * 16 + 18]]), ['n_grind', 100, 78, 5, 4, 6, 4], ['n_sheaf', 320, 304], ['n_sheaf', 336, 312], ['n_reeds', 60, 136], ['n_reeds', 68, 182], ['n_reeds', 60, 232], ['n_canoe', 34, 262, { zy: 100 }], ['n_basket', 376, 226, 23, 13, 23, 13], ['n_dog', 408, 196], ['q_bush', 360, 256], ['m_well', 216, 160, 13, 9, 13, 9],
  ],
  busy: [['n_reaper', 98, 306, 0], ['n_sower', 330, 276, 1]], smoke: [[256, 24, 0xf0ece4], [296, 46, 0xe0d8d0]],
  walks: [{ sprite: 'n_water', path: [[6, 10.4], [15, 10.5]], speed: 14, pause: 3000 }, { sprite: 'n_kidB', path: [[19, 8], [24, 8.6], [21, 7.6]], speed: 32, pause: 900 }, { sprite: 'n_sower', path: [[24, 11.6], [31, 11.8]], speed: 13, pause: 3400 }],
  after(S) { const g = S.props.find(p => p.def.sprite === 'ch1_granary'); if (!g) return; const x = g.img.x, y = g.img.y; g.img.setAlpha(0); const a = S.add.image(x, y, 'n_gran').setOrigin(0.5, 1); S.layer.add(a); S.c1turn = () => a.setTexture(S.ok('granary_full') ? 'n_granF' : 'n_gran'); S.c1turn(); },
};

// ------------------------------------------------------------ the city between the rivers
const SILT = pal('#a4845a', '#be9e6e', '#d4b684', '#e6cc9e', '#f6e4c0'), PAVE = pal('#a07450', '#b88a62', '#cca076', '#deb68c', '#f0d0a8'), WHEAT = pal('#9a7028', '#c49434', '#e2b848', '#f6d868', '#fff0a4'), STALK = pal('#7a7434', '#988e40', '#b8a84c', '#d0bc5c'), CANAL = pal('#2e6276', '#3c7a8c', '#5494a0', '#7cb4b4', '#b0dccc', '#f0faec'), EUPH = pal('#4a6a6c', '#5c8080', '#749896', '#98b6ac', '#c4d6c4', '#f4f6e4');
const silt = dirt(SILT), pave = slab(PAVE, 10, 6, pal('#8a6044')[0], { worn: 1 }), canal = water(CANAL), euph = water(EUPH);
const dryLawn = grass(pal('#7a8048', '#949a56', '#b2b46a', '#d0cc88', '#ece4b0'), { rare: 0.99 });
const corn = (x, y, n) => { const r = Math.floor((y + 2) / 8), f = (y + 2) % 8, k = hash(x >> 1, r, 8), top = 2 + (k * 3 | 0); return f > 6 ? SILT[(x + r) % 5 ? 0 : 1] : f < top ? step(WHEAT, 0.25 + n * 0.5 + (f === top - 1 ? 0 : 0.22), x, y) : (x + (k * 2 | 0)) % 3 === 0 ? STALK[0] : step(STALK, 0.75 - f * 0.08 + n * 0.3, x, y); };
const CRISE = [{ on: [[15, 2, 33, 7]], h: 1, look: masonry(pal('#8a5c3e', '#a87850', '#c49466', '#dcb080', '#f0cca0')), tread: pal('#f6dcb0', '#bc9468', '#74503a'), steps: [[16, 18], [21, 24], [29, 31]] }];
function city(S) {
  grow(S, { not: ['17,16', '31,16'], Q: ['k_palm', 'k_palmB'], J: ['n_pots'], o: ['n_pots'] }, CITY); const tall = casts(S, CITY); if (S.textures.exists('c1_cityland')) return 'c1_cityland'; const W = S.map.width, H = S.map.height, street = soft(S, '_,', G1), sl = swell(W, H, 60, 9), isH = (x, y) => (S.rows[Math.floor(y / 16)] || '')[Math.floor(x / 16)] === 'h', wheat = (x, y) => { let e = 99; for (const [a, b] of [[0, 0], [5, 0], [-5, 0], [0, 5], [0, -5]]) if ((S.rows[(y + b) >> 4] || '')[(x + a) >> 4] !== 'g') e = 0; return e; };
  return land(S, 'c1_cityland', { rise: CRISE, tall,
    at(x, y, n, r, m) {
      const b = 34 + wob(x, y, 6) + Math.sin(x / 40) * 3; if (y < b) return y > b - 2 ? EUPH[5] : euph(x, y, n, r, m); if (y < b + 5) return SILT[0]; const gx = x + wob(x, y, 1.6), gy = y + wob(y, x, 1.6);
      if (isH(x, y)) { let d = 9; for (let k = 1; k < 9; k++) if (!isH(x + k, y) || !isH(x - k, y) || !isH(x, y + k) || !isH(x, y - k)) { d = k; break; } return d < 3 ? step(PAVE, d === 1 ? 0.95 : 0.6 + n * 0.2, x, y) : d < 4 ? PAVE[0] : !isH(x, y - 6) ? CANAL[0] : canal(x, y, n, r, m); }
      if (x < 224) { if ((S.rows[gy >> 4] || '')[gx >> 4] === 'g') return wheat(gx, gy) ? corn(x, y, n) : SILT[1]; const g = m + wob(x, y, 0.2); return g < 0.42 && y < 290 ? dryLawn(x, y, n, r, m) : silt(x, y, n * 0.9 + sl(x, y), r, m); }
      const p = street(x, y) + wob(x, y, 0.1); if (p > 0.5) return p < 0.58 ? PAVE[0] : pave(x, y, n * 0.86 + 0.08, r, m); if (Math.hypot((x - 440) / 58, (y - 106) / 13) < 1) return pave(x, y, n * 0.9 + 0.1, r, m); if (y > 292 + (noise(x, 4, 26, 41) - 0.5) * 34 + (r - 0.5) * 5 && m < 0.4 + wob(x, y, 0.1)) return dryLawn(x, y, n, r, m); return silt(x, y, n * 0.9 + 0.05 + sl(x, y) * 0.8, r, m);
    },
    then(t) { scatter(40, 33, (x, y) => tuft(t, x, y, ['#6a7a3a', '#94a04c', '#bcc068', '#e8e0a0']), [8, 44, 60, 300]); scatter(30, 34, (x, y) => tuft(t, x, y, ['#6a7a3a', '#94a04c', '#bcc068', '#e8e0a0']), [8, 292, W - 8, H - 6]); scatter(22, 35, (x, y) => { t.E('#a88058', x + 1, y + 1, 2.4, 1.2); t.E('#ecd4a8', x, y, 2, 1.1); }, [250, 130, W - 8, 300]); },
  });
}
const CITY = {
  ground: city, folk, art, more: ['k_palm', 'k_palmB'], rise: CRISE, haze: [60, '#f8ecc8', 0.3],
  set: [
    ['n_zig', 440, 96], ['n_tax', 506, 97], ['n_home', 280, 96], ['n_school', 280, 240], ['n_store', 456, 240], ['n_wallA', 232, 158, { zy: 60 }], ['n_wallB', 232, 302, { zy: 200 }], ['n_tower', 232, 146], ['n_tower', 232, 226, { fade: 1 }], ['n_stallA', 336, 128], ['n_stallB', 424, 192, 26, 11, 26, 11],
    ['n_stele', 394, 126, 24, 7, 24, 7], ['n_cage', 344, 256, 21, 15, 21, 15], ['q_bush', 504, 274], ['n_basket', 280, 272], ['n_tablets', 262, 290, 15, 17, 16, 17], ['n_forge', 528, 212, 32, 12, 33, 12], ['n_cart', 412, 286, 24, 17, 27, 17], ['n_donkey', 458, 290, 27, 17, 28, 17, { flip: 1 }], ['n_reed', 330, 34, { zy: 30 }], ['n_reed', 120, 30, { zy: 30, flip: 1 }], ['n_reeds', 30, 46], ['n_reeds', 200, 44], ['n_sheaf', 176, 306], ['n_sheaf', 190, 312], ['n_basket', 152, 300],
  ],
  busy: [['n_farmer', 84, 232, 0], ['n_farmer', 150, 200, 1], ['n_trader', 336, 116, 0]], lamps: [], smoke: [[522, 172, 0xa8a0a0], [440, 14, 0xf0e8dc]], fires: [[520, 208, 22]],
  walks: [{ sprite: 'n_woman', path: [[16, 9.3], [22, 9.4]], speed: 14, pause: 3000 }, { sprite: 'n_brickman', path: [[24, 9.5], [32, 9.7]], speed: 15, pause: 2800 }, { sprite: 'n_guard', path: [[15, 12], [21, 12.2]], speed: 13, pause: 3600 }, { sprite: 'n_kidA', path: [[24, 12.4], [30, 11.8]], speed: 32, pause: 900 }],
};

// animals the chapter's own code moves about, from the shared herd
Object.assign(VILLAGE.art, herd('ch1_goat'), { ch1_goat_1: HERD.ch1_goat_w });
export const WORLDS = { shelter: SHELTER, cave: CAVE, village: VILLAGE, city: CITY };

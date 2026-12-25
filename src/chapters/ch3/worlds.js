// The painted places of chapter 3. Each has its own light, ground and height.
//   The steppe      early summer morning, rolling green grass, blue snow peaks, a river in its cut
//   Khwarazm        a hot dusty evening, the siege camp and its burnt orchards before the blue tiled city
//   Karakorum       late golden light, the palace tent on its rise above a wide road
//   Russia          blue winter, a frozen river under its bank, log walls (and brown mud when the thaw comes)
//   The Silk Road   rose coloured dunes, green oases, the caravans' rest station
// The story changes these maps (area "changes" in the data): what follows it is hidden or shown by flags here.
import { land, pal, slab, cobble, dirt, earth, grass, planks, water, mix, hash, noise, step, castersOf } from '../../core/terrain.js';
import { masonry, bank } from '../../core/height.js';
import { FOLK, NEW, CRAGS, pick } from './goods.js';
import { BUILDINGS, wallRun, wallSide } from './buildings.js';
import { FOLK as WEST } from '../ch6/goods.js';
import { horseKey as HORSE } from './horse.js';

const art = {
  ...pick(...NEW, 'q_tug', 'q_sheep', 'q_sheep_w'), ...BUILDINGS,
  w_kTop: wallRun(352, 'khw', 34), w_kA: wallSide(13, 'khw', 26), w_kB: wallSide(1, 'khw'), w_kC: wallSide(16, 'khw', 26), w_kD: wallSide(5, 'khw', 26), w_kE: wallSide(6, 'khw', 26), w_kF: wallSide(8, 'khw', 26), w_kG: wallSide(9, 'khw', 26),
  w_rTop: wallRun(336, 'log', 32), w_rA: wallSide(5, 'log', 26), w_rB: wallSide(6, 'log', 26), w_rC: wallSide(12, 'log', 26),
  w_sTop: wallRun(128, 'serai', 24), w_sL: wallRun(48, 'serai', 24), w_sR: wallRun(64, 'serai', 24), w_sV: wallSide(3, 'serai', 10),
};
const folk = { ...FOLK, q_ruswoman: WEST.q_ruswoman, q_kid2: WEST.q_kid2 };

// ------------------------------------------------------------ reading the map
const FELT = ['u_gerA', 'u_gerB', 'u_gerC', 'u_gerD'];
const rowsOf = S => S.area._base || S.rows;
// how strongly a kind of ground is felt at a point: 1 in the middle of it, 0 outside, a smooth slope between
export const soft = (S, chars, GROUND = '.,:_~iua') => {
  const rows = rowsOf(S), H = rows.length, W = rows[0].length, g = new Float32Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let k = x; while (k > 0 && !GROUND.includes(rows[y][k])) k--; g[y * W + x] = chars.includes(rows[y][GROUND.includes(rows[y][k]) ? k : x]) ? 1 : 0; }
  const at = (x, y) => g[Math.max(0, Math.min(H - 1, y)) * W + Math.max(0, Math.min(W - 1, x))];
  return (x, y) => { const u = x / 16 - 0.5, v = y / 16 - 0.5, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j; return (at(i, j) * (1 - a) + at(i + 1, j) * a) * (1 - b) + (at(i, j + 1) * (1 - a) + at(i + 1, j + 1) * a) * b; };
};
// the lie of the land: light on slopes that face up and left, shade behind them
export const swell = (W, H, size, s) => { const w = (W >> 2) + 3, g = new Float32Array(w * ((H >> 2) + 3)), e = (x, y) => noise(x, y * 1.7, size, s) + noise(x, y * 1.7, size * 0.4, s + 1) * 0.3; for (let y = 0; y < (H >> 2) + 3; y++) for (let x = 0; x < w; x++) g[y * w + x] = (e(x * 4 + 5, y * 4 + 5) - e(x * 4 - 5, y * 4 - 5)) * size * 0.05; return (x, y) => { const u = x / 4, v = y / 4, i = u | 0, j = v | 0, a = u - i, b = v - j, n = j * w + i; return (g[n] * (1 - a) + g[n + 1] * a) * (1 - b) + (g[n + w] * (1 - a) + g[n + w + 1] * a) * b; }; };
export const wob = (x, y, k) => (noise(x, y, 22, 71) - 0.5) * k * 2 + (noise(x, y, 6, 72) - 0.5) * k * 0.7;
export const ridges = (W, base, gap, big, seed) => [0, 1, 2].map(k => Array.from({ length: W + 8 }, (_, x) => base + k * gap + noise(x, k * 9, 64 - k * 14, seed) * big + noise(x, k * 9, 9, seed + 1) * 2));
export const hills = (R, cols, sky, x, y, n, h, snow) => { let k = 2; while (k >= 0 && y < R[k][x]) k--; if (k < 0) return mix(sky[0], sky[1], y / h); if (!k && snow && y < R[0][x] + 2 + n * 3 && y < h * 0.4 + noise(x, y, 7, 4) * 3) return snow[R[0][x + 5] < R[0][x] ? 1 : 0]; return step(cols[k], (R[k][x + 5] < R[k][x] ? 0.45 : 0.1) + n * 0.45, x, y); };
export const scatter = (n, seed, f, [a, b, c, d]) => { for (let i = 0; i < n; i++) f(a + hash(i, 1, seed) * (c - a), b + hash(i, 2, seed) * (d - b), i); };

// a tuft of long grass, a few thin blades with pale tips
export const tuft = (t, x, y, c = ['#5c7a38', '#8a9c48', '#c8c070', '#f0e2a0']) => { x = Math.round(x); y = Math.round(y); for (let i = 0; i < 7; i++) { const h = 4 + Math.floor(hash(x + i, y, 4) * 6), lean = (i - 3) * 0.13; for (let k = 0; k < h; k++) t.R(c[Math.min(3, Math.floor(k / h * 3.99))], x + i * 1.6 - 5 + lean * k * k * 0.3, y - k, 1, 1); } };

// what the letters of the map stand for: tents, wagons, log houses and small things are put where the map has them
const from = (S, o = {}) => {
  const out = [], rows = rowsOf(S);
  rows.forEach((r, y) => [...r].forEach((ch, x) => {
    const f = y * 16 + 16, k = Math.floor(hash(x, y, 12) * 8), X = x * 16 + 8;
    if (ch === 'T') out.push([(o.tents || FELT)[k % (o.tents || FELT).length], X + 16, f, x, y, x + 2, y]);
    else if (ch === 'W') out.push([o.wagon || (k % 2 ? 'u_wagon' : 'u_wagonB'), X + 8, f, x, y, x + 1, y]);
    else if (ch === 'V') out.push([k % 2 ? 'u_izbaA' : 'u_izbaB', X + 8, f, x, y, x + 1, y]);
    else if (ch === 'R') out.push(['m_relay', X, f, x, y, x, y]);
    else if (ch === 'K') out.push([o.rock || 'm_rock', X, f, x, y, x, y, { flip: k % 2 }]);
    else if (ch === 'O') out.push(['m_hearth', X, f, x, y, x, y]);
    else if (ch === 'P') out.push([['m_pine', 'm_pineB', 'm_pineC'][k % 3], X, f, x, y, x, y, { flip: k > 4 }]);
    else if (ch === 'N') out.push([o.stalls[(x >> 1) % o.stalls.length], X, f, x, y, x, y]);
    else if (ch === 'F') { const side = r[x - 1] === 'F' || r[x + 1] === 'F'; out.push([side ? 'm_fence' : 'm_fenceV', X, f, x, y, x, y]); }
  }));
  // rocky high ground: the biggest crags first, then smaller ones in what is left
  if (o.crag) {
    const left = new Set(); rows.forEach((r, y) => { if (y > 1) [...r].forEach((ch, x) => { if (ch === 'M') left.add(x + ',' + y); }); });
    for (const [w, h] of CRAGS) rows.forEach((r, y) => { for (let x = 0; x < r.length; x++) { let ok = true; for (let j = 0; j < h && ok; j++) for (let i = 0; i < w && ok; i++) ok = left.has((x + i) + ',' + (y + j)); if (!ok) continue; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) left.delete((x + i) + ',' + (y + j)); out.push(['m_crag_' + o.crag + w + h, (x + w / 2) * 16, (y + h) * 16, x, y, x + w - 1, y + h - 1, { flip: hash(x, y, 3) > 0.5 }]); } });
  }
  return out;
};
// joins the things written out for a place with the ones read from its map, once
const fill = (S, w, o) => { if (!w.own) { w.own = w.set; w.set = [...w.own, ...from(S, o)]; w.fires = [...(w.fires || []), ...w.set.filter(s => s[0] === 'm_hearth').map(s => [s[1], s[2] - 8, 34])]; } return castersOf(S, [], w.set.filter(s => !/camel|horse|h3|grass|embers|fence|drown/.test(s[0]))); };
const block = (c0, r0, c1, r1) => [c0, r0, c1, r1];

// ------------------------------------------------------------ the steppe
const MEAD = pal('#4c7a3c', '#649248', '#82aa52', '#a6c264', '#d2dc88'), TRACK = pal('#7e6448', '#987a56', '#b09066', '#c6a87c', '#dcc298'), RIVER = pal('#2a5c7c', '#387494', '#4e90a8', '#70acb8', '#a0ccc8', '#f0fbf4'), PLANK = pal('#5a4030', '#7a5a40', '#987450', '#b49066', '#ceac80');
const meadow = grass(MEAD, { flowers: pal('#ffffff', '#f8dc58', '#e87890', '#8a9af0'), rare: 0.972 }), track = dirt(TRACK), river = water(RIVER), bridge = planks(PLANK, 6);
const SSKY = [pal('#8098b8', '#94aac4', '#a8bccc'), pal('#7a9c9c', '#8cae9c', '#a2c0a4'), pal('#6a9458', '#80a862', '#9cbe70')];
const carpet = (x, y, n) => {   // the great felt carpet of the kuriltai, 13 by 6 tiles
  const u = x - 208, v = y - 384, e = Math.min(u, 207 - u, v, 95 - v); if (e < 2) return pal('#e8d8b0')[0]; const t = c => step(c, 0.3 + n * 0.6, x, y), RED = pal('#8a2c30', '#a83a38', '#c04a40'), NAVY = pal('#26385c', '#34507a', '#446690'), GO = pal('#b8862c', '#d8a840', '#f0cc68');
  if (e < 5) return t(RED); if (e < 14) return Math.abs((u + v) % 14 - 7) + Math.abs(e - 9) < 4 ? t(GO) : t(NAVY); if (e < 16) return t(GO);
  const a = Math.abs((u % 52) - 26) / 1.2 + Math.abs((v % 48) - 24); return a < 5 ? t(NAVY) : a < 9 ? t(GO) : a < 17 ? (Math.floor(a * 1.4) % 4 ? t(NAVY) : t(GO)) : a < 19 ? t(GO) : (u % 13 < 2 && v % 12 < 2) ? t(GO) : t(RED);
};
function steppe(S) {
  const tall = fill(S, STEPPE, { crag: 'green', stalls: [] }); if (S.textures.exists('c3_steppeland')) return 'c3_steppeland';
  const W = S.map.width, H = S.map.height, R = ridges(W, 1, 8, 15, 13), wet = soft(S, '~'), way = soft(S, ','), dry = soft(S, ':'), sl = swell(W, H, 74, 5);
  return land(S, 'c3_steppeland', {
    at(x, y, n, r, m) {
      if (y < 28) return hills(R, SSKY, pal('#78b0dc', '#f4ead0'), x, y, n, 28, pal('#ffffff', '#d4e2f0'));
      if (x >= 208 && x < 416 && y >= 384 && y < 480) return carpet(x, y, n);
      const over = x > 590 && x < 676 && ((y >= 190 && y < 226) || (y >= 430 && y < 466)); if (over) { const t = y < 300 ? y - 190 : y - 430; return t < 3 || t > 32 ? PLANK[t < 1 || t > 34 ? 0 : 4] : x % 24 < 3 && (t < 6 || t > 29) ? PLANK[1] : bridge(y, x, n); }
      const w = wet(x, y) + wob(x, y, 0.07); if (w > 0.5) return w < 0.56 ? RIVER[5] : wet(x, y - 9) < 0.5 ? RIVER[0] : river(x, y, n, r, m); if (w > 0.36) return w > 0.45 ? TRACK[0] : step(TRACK, 0.35 + n * 0.5, x, y);
      const p = way(x, y) + wob(x, y, 0.16), d = dry(x, y) + wob(x, y, 0.2); if (p > 0.5) return (Math.abs(p - 0.86) < 0.05 && r > 0.3) ? TRACK[1] : track(x, y, n, r, m); if (p > 0.42 && r > 0.4) return TRACK[1];
      const g = sl(x, y); return d > 0.72 && r > 0.25 ? track(x, y, n + g * 0.6, r, m) : meadow(x, y, n * 0.8 + 0.1 + g * 0.8, r, m * 0.8 + (d > 0.45 ? 0.24 : 0));
    }, tall,
    then(t) {
      scatter(90, 21, (x, y) => { if (wet(x, y) < 0.2 && way(x, y) < 0.3 && !(x > 200 && x < 424 && y > 376 && y < 492)) tuft(t, x, y); }, [40, 60, W - 20, H - 6]);
      for (let i = 0; i < 26; i++) { const y = 40 + i * 21, x = hash(i, 1, 6) > 0.5 ? 598 - hash(i, 2, 6) * 6 : 676 + hash(i, 2, 6) * 8; if (wet(x, y) < 0.45) tuft(t, x, y); }
    },
  });
}
const STEPPE = {
  ground: steppe, folk, more: ['k_goat'], art, haze: [90, '#e8f0f0', 0.4], front: [['m_front', 120, 592, { s: 1.4 }], ['m_front', 470, 596, { s: 1.5, flip: 1 }], ['m_front', 800, 592, { s: 1.4 }]],
  sprites: { sheep: 'q_sheep', goat: 'k_goat', ox: 'm_ox', game: 'm_game' },
  set: [
    ['q_tug', 200, 400, 12, 24, 12, 24], ['q_tug', 424, 400, 26, 24, 26, 24], ['q_tug', 200, 488, 12, 29, 12, 29], ['q_tug', 424, 488, 26, 29, 26, 29], ['m_airag', 208, 112, 12, 6, 13, 6], ['m_felt', 536, 240, 32, 14, 34, 14], ['m_butt', 536, 176, 33, 10, 33, 10],
    ['m_saddles', 208, 240, 11, 14, 14, 14], [HORSE('dun'), 176, 184, 10, 10, 11, 10], [HORSE('bay'), 552, 288, 33, 17, 35, 17], [HORSE('grey'), 576, 312, 35, 18, 36, 18, { flip: 1 }], [HORSE('black'), 776, 232, 47, 13, 49, 13], [HORSE('bay'), 806, 250, 49, 14, 51, 14, { flip: 1 }], [HORSE('dun'), 756, 420, 46, 25, 48, 25],
    ['m_airag', 488, 416, 30, 25, 30, 25], ['m_shields', 480, 480, 29, 29, 31, 29], ['m_larch', 720, 112, 44, 6, 45, 6], ['m_larch', 744, 124, 46, 7, 46, 7], ['m_larch', 856, 352, 53, 21, 53, 21], ['m_larch', 88, 352, 5, 21, 5, 21], ['m_larch', 872, 380, 54, 23, 54, 23],
  ],
  busy: [['m_milk', 326, 204, 0], ['m_archer', 562, 186, 1], ['m_felter', 508, 246, 0]], walls: [],
  walks: [
    { sprite: 'm_rope', path: [[36, 16], [33, 16.4], [32, 19]], speed: 16, pause: 2800 }, { sprite: 'm_kid', path: [[12, 14], [14, 16.6], [22, 16.8]], speed: 34, pause: 900 }, { sprite: 'q_sheep', path: [[47, 28], [52, 26.4], [49, 32]], speed: 8, beat: 300, pause: 3600 }, { sprite: 'q_sheep', path: [[50, 29], [53, 30]], speed: 7, beat: 320, pause: 4200 },
  ],
  hens: [], smoke: [[248, 40, 0xe0e0e4], [152, 56, 0xe0e0e4], [456, 72, 0xe0e0e4], [424, 232, 0xe0e0e4]],
};

// ------------------------------------------------------------ Khwarazm
const DUST = pal('#a07048', '#b88658', '#cc9c68', '#deb47e', '#eecc9a'), FIELD = pal('#5c6e34', '#74863c', '#90a04a', '#b0b85e', '#d0d07c'), CANAL = pal('#2a6070', '#367888', '#4a94a0', '#6cb0b0', '#9cccbc', '#f4f8e4'), PAVE = pal('#a87e5c', '#bc926a', '#d0a67c', '#e0bc92', '#f0d2ac'), SAND2 = pal('#946848', '#ac7e56', '#c49668', '#d8ae7e', '#ecc89a');
const dust = dirt(DUST), field = grass(FIELD, { flowers: pal('#f0e0a0', '#d86848'), rare: 0.985 }), canal = water(CANAL), tile = slab(PAVE, 13, 8, pal('#8c6448')[0], { worn: 1 }), dust2 = dirt(SAND2), kbridge = planks(pal('#5a4030', '#7a5a40', '#987450', '#b49066', '#ceac80'), 6);
const KRISE = [{ on: [[0, 0, 23, 33]], h: 1, look: bank(pal('#7a4e3a', '#966448', '#b07c58', '#c8966c', '#deb084')), rough: 4, tread: pal('#f0cc98', '#b88c60', '#6e4836'), steps: [[1, 5], [13, 18]] }];
KRISE.sky = 14;
const KSKY = [pal('#b48c94', '#c09a98'), pal('#b87c6c', '#c48c74', '#d09c80'), pal('#a87050', '#bc845c', '#d09a6c')];
function khwarazm(S) {
  const tall = fill(S, KHWARAZM, { crag: 'sand', stalls: ['m_stspice', 'm_stmelon', 'm_stsilk', 'm_stjar'] }); if (S.textures.exists('c3_khwarazmland')) return 'c3_khwarazmland';
  const W = S.map.width, H = S.map.height, R = ridges(W, 2, 4, 5, 27), green = soft(S, '.'), sl = swell(W, H, 60, 15);
  return land(S, 'c3_khwarazmland', { rise: KRISE,
    at(x, y, n, r, m) {
      if (y < 14) return hills(R, KSKY, pal('#8a7aa0', '#f8c888'), x, y, n, 14);
      if (x >= 736 && x < 784) { if (y > 238 && y < 274) return y < 242 || y > 270 ? pal('#ceac80')[0] : kbridge(y, x, n); const e = Math.min(x - 736, 783 - x) + (n - 0.5) * 3; return e < 2 ? PAVE[4] : e < 5 ? PAVE[0] : e < 7 ? CANAL[5] : canal(x, y, n, r, m); }
      if (x >= 384 && x < 736 && y >= 32 && y < 576) {
        const c = Math.hypot(x - 592, (y - 256) * 1.25); if (c < 46) { const a = Math.atan2((y - 256) * 1.25, x - 592), k = Math.floor((a + 3.2) * 12 / 6.28 * 2); return c > 43 || (c > 22 && c < 24) ? pal('#2f5a8a')[0] : c > 24 ? step(k % 2 ? pal('#3f8a9a', '#58a4ac', '#78bcbc') : PAVE, 0.3 + n * 0.6, x, y) : step(PAVE, 0.4 + n * 0.5, x, y); }
        return m + wob(x, y, 0.1) > 0.74 ? dust(x, y, n, r, m) : tile(x, y, n * 0.84 + 0.06, r, m);
      }
      if (x >= 784) { const q = x % 34, k = Math.floor(x / 34) + Math.floor(y / 60); if (x < 790) return DUST[0]; if (y > 30 && y < 560 && m > 0.52 && y % 60 > 8 && k % 2 && x > 796) return y % 6 < 2 ? SAND2[0] : field(x, y, n, r, m); return dust2(x, y, n, r, m); }
      const g = green(x, y) + wob(x, y, 0.24), s = sl(x, y);
      const lane = Math.abs(y - 296 - Math.sin(x / 40) * 7) + (n - 0.5) * 7; if (x < 384 && lane < 13) return Math.abs(lane - 6) < 1.4 ? DUST[1] : step(DUST, 0.62 + n * 0.4, x, y);
      if (g > 0.56) return y % 9 < 2 && m > 0.4 ? SAND2[0] : field(x, y, n + s * 0.5, r, m); if (g > 0.48 && r > 0.5) return FIELD[0];
      return r > 0.993 ? pal('#5a4040')[0] : dust(x, y, n * 0.8 + 0.1 + s, r, m);
    }, tall,
    then(t) {
      const { R, E } = t; for (const [x, y, a] of [[340, 440, 30], [300, 130, 26], [360, 250, 22], [250, 510, 24], [364, 330, 18]]) E('#3a2428', x, y, a, a * 0.3, 0.35);
      scatter(60, 23, (x, y, i) => { R('#8a5a3c', x, y, 9, 1); R(i % 3 ? '#e8d8b8' : '#c8402c', x + 8, y - 1, 3, 2); }, [250, 60, 372, 520]);   // spent arrows before the wall
      scatter(50, 24, (x, y) => tuft(t, x, y), [10, 60, 240, 520]); for (let y = 40; y < 590; y += 26) tuft(t, 789 + hash(y, 1, 2) * 5, y);
    },
  });
}
const KH = (k, c0, r0, c1, r1, x, o) => ['u_' + k, x || (c0 + c1 + 1) * 8, (r1 + 1) * 16, c0, r0, c1, r1, o || {}];
const EAST = [KH('khS', 51, 4, 53, 6), KH('khT', 55, 4, 56, 7), KH('khG', 51, 10, 54, 12), KH('khS', 51, 20, 53, 22, 0, { flip: 1 }), KH('khT', 55, 22, 56, 24, 0, { flip: 1 }), KH('khA', 51, 28, 54, 30)];
const KHWARAZM = {
  ground: khwarazm, folk, more: ['k_palm'], art, rise: KRISE, haze: [80, '#f8d0a0', 0.36], front: [['m_dune', 90, 640, { s: 1.4 }], ['m_front', 250, 638, { s: 1.3, tint: 0xb09080 }]],
  sprites: { camel: 'm_camel', ox: 'm_ox', catapult: 'm_mangonel', ram: 'm_ram', rubble: 'm_rubble', gate_broken: 'm_gate' },
  set: [
    ['w_kTop', 560, 48, ...block(24, 2, 45, 2)], ['w_kTop', 560, 576, ...block(24, 35, 45, 35)],
    ['w_kA', 392, 256, { zy: 64 }], ['w_kB', 392, 288], ['w_kC', 392, 560, { zy: 320 }], ['w_kD', 728, 128, { zy: 64 }], ['w_kE', 728, 240, { zy: 160 }], ['w_kF', 728, 400, { zy: 288 }], ['w_kG', 728, 560, { zy: 432 }],
    ['u_tower', 392, 160], ['u_tower', 392, 272, { hide: 'tower_down' }], ['u_tower', 392, 336, { zy: 287 }], ['u_tower', 392, 448], ['u_tower', 392, 60], ['u_tower', 728, 60], ['u_tower', 392, 582], ['u_tower', 728, 582], ['u_gate', 392, 305, { hide: 'gate_open' }],
    KH('khC', 27, 5, 30, 7), KH('khB', 33, 5, 37, 7), KH('khA', 27, 11, 30, 13), KH('khD', 27, 22, 30, 25), KH('khE', 33, 24, 36, 26), KH('khF', 27, 29, 32, 31), KH('khG', 38, 29, 41, 31), ...EAST,
    ['m_sluice', 760, 144], ['m_sluice', 760, 416], ['m_bales', 672, 112, 41, 6, 43, 6], ['m_rugs', 672, 352, 41, 21, 43, 21], ['m_wares', 560, 512, 34, 31, 36, 31], ['k_palm', 696, 208, 43, 12, 43, 12], ['k_palm', 408, 352, 25, 21, 25, 21], ['m_poplar', 696, 96, 43, 5, 43, 5], ['k_palm', 696, 464, 43, 28, 43, 28],
    ['m_poplar', 200, 352, 12, 21, 12, 21], ['m_poplarB', 232, 384, 14, 23, 14, 23], ['m_poplar', 264, 368, 16, 22, 16, 22], ['m_poplarB', 184, 400, 11, 24, 11, 24], ['m_embers', 344, 448, 20, 27, 22, 27], ['m_embers', 232, 192, 13, 11, 15, 11], ['m_shields', 328, 64, 19, 3, 21, 3], ['m_saddles', 104, 240, 5, 14, 7, 14], [HORSE('dun'), 72, 208, 3, 12, 5, 12], [HORSE('bay'), 56, 384, 2, 23, 4, 23, { flip: 1 }], ['m_willow', 808, 160, 50, 9, 50, 9], ['m_willow', 808, 320, 50, 19, 50, 19], ['m_willow', 808, 520, 50, 32, 50, 32],
    ...EAST.map(([, x, y, c0, , c1]) => ['m_drown', x, y + 6, { hide: '!flood', zy: y + 1 }]),
  ],
  under: [{ make: flood, to: { alpha: 0.999 }, ms: 4000 }],
  busy: [['m_water', 576, 352, 1], ['m_seller', 648, 356, 0], ['m_soldier', 304, 74, 0], ['m_soldier', 126, 160, 0]], walls: [],
  walks: [
    { sprite: 'm_townman', path: [[31, 9.6], [42, 9.8]], speed: 16, pause: 3000 }, { sprite: 'm_seller', path: [[34, 15.4], [40, 17], [42, 20]], speed: 15, pause: 3200 }, { sprite: 'm_kid2', path: [[33, 21], [38, 22], [36, 20.6]], speed: 33, pause: 900 }, { sprite: 'm_soldier', path: [[2, 18.6], [14, 18.4]], speed: 18, pause: 2600 }, { sprite: 'm_water', path: [[50, 14], [55, 14.4], [55, 18]], speed: 15, pause: 3000, hide: 'flood' },
  ],
  hens: [[520, 344], [530, 350]], smoke: [[346, 414, 0x5a4a50], [234, 160, 0x5a4a50], [368, 30, 0x5a4a50], [150, 90, 0xd8c8bc]],
  after(S) { for (let y = 0; y < 34; y++) if (y !== 16) S.solid.delete('24,' + y);   // the wall blocks by itself, and its gate must open
    const i = S.shadows.list.find(o => o.texture && o.texture.key === 'c3_flood'); if (i) S.c3turn = () => i.setVisible(S.ok('flood')); S.c3turn && S.c3turn(); },
};
// the river let loose over the old capital, a picture laid over the east bank once the gates are open
function flood(S) {
  if (S.textures.exists('c3_flood')) return 'c3_flood';
  const W = 192, H = 594, t = S.textures.createCanvas('c3_flood', 928, 608), c = t.getContext(), img = c.createImageData(W, H), F = pal('#4a6468', '#5a7c80', '#709498', '#92b0a8', '#bccab4'), w = water([...F, pal('#f4f4e4')[0]]);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const X = x + 736, n = noise(X, y * 2, 12, 4) * 0.6 + hash(X, y, 2) * 0.4, q = w(X, y, n, hash(X, y, 5), noise(X, y, 40, 6)), i = (y * W + x) * 4; img.data[i] = q[0]; img.data[i + 1] = q[1]; img.data[i + 2] = q[2]; img.data[i + 3] = X < 742 + n * 4 || (X < 784 && y > 224 && y < 262) ? 0 : 255; }
  c.putImageData(img, 736, 14); t.refresh(); return 'c3_flood';
}

// ------------------------------------------------------------ Karakorum
const GOLDG = pal('#6a7a3a', '#849246', '#a2aa56', '#c4c06c', '#e8dc94'), ROAD = pal('#8c6c50', '#a48262', '#bc9a76', '#d2b48e', '#e6cea8');
const golden = grass(GOLDG, { flowers: pal('#fff4d0', '#e8785a', '#b07ac0'), rare: 0.976 }), kroad = cobble(ROAD, pal('#7a5c46')[0], 6), kdirt = dirt(ROAD), court = slab(pal('#a08064', '#b89676', '#ccac8a', '#dec29e', '#f0dab8'), 16, 10, pal('#846650')[0], { worn: 1 });
const ARISE = [{ on: [[0, 0, 51, 10]], h: 1, look: bank(pal('#66543c', '#806c48', '#9c8658', '#b8a26e', '#d2be88')), rough: 4, tread: pal('#f0d8a4', '#b89870', '#6c5440'), steps: [[4, 8], [22, 29], [41, 45]] }];
ARISE.sky = 24;
const ASKY = [pal('#a094b4', '#b0a4bc', '#c0b2c0'), pal('#a09c94', '#b0aa94', '#c0b898'), pal('#8a9450', '#a0a65a', '#b8b868')];
function karakorum(S) {
  const tall = fill(S, KARAKORUM, { crag: 'green', stalls: ['m_stsilk', 'm_stspice', 'm_stjar', 'm_stmelon'] }); if (S.textures.exists('c3_karakorumland')) return 'c3_karakorumland';
  const W = S.map.width, H = S.map.height, R = ridges(W, 1, 7, 13, 39), way = soft(S, '_'), dry = soft(S, ':'), sl = swell(W, H, 80, 25);
  return land(S, 'c3_karakorumland', { rise: ARISE,
    at(x, y, n, r, m) {
      if (y < 24) return hills(R, ASKY, pal('#9a98c8', '#fcdca8'), x, y, n, 24, pal('#fff0e0', '#dccce0'));
      const p = way(x, y) + wob(x, y, 0.12), g = sl(x, y);
      if (y > 142 && y < 180 && x > 256 && x < 576 && p > 0.5) { const a = Math.abs((x - 424) % 40) / 2 + Math.abs(y - 160); return Math.abs(x - 424) < 28 ? step(Math.abs(Math.abs(x - 424) - 23) < 2 ? pal('#d8a840') : pal('#8a2c30', '#a83a38', '#c04a40'), 0.3 + n * 0.6, x, y) : a < 3 ? pal('#b8705a')[0] : court(x, y, n * 0.84 + 0.1, r, m); }   // a red carpet to the great tent
      if (p > 0.5) return m + wob(x, y, 0.1) > 0.5 ? kdirt(x, y, n, r, m) : kroad(x, y, n * 0.8 + 0.1, r, m); if (p > 0.4 && r > 0.4) return ROAD[1];
      const d = dry(x, y) + wob(x, y, 0.2); return d > 0.7 && r > 0.2 ? kdirt(x, y, n + g * 0.5, r, m) : golden(x, y, n * 0.8 + 0.1 + g, r, m * 0.8 + (d > 0.45 ? 0.24 : 0));
    }, tall,
    then(t) { scatter(80, 31, (x, y) => { if (way(x, y) < 0.15) tuft(t, x, y); }, [20, 60, W - 20, H - 8]); scatter(50, 32, (x, y) => t.R('#d8b070', x, y, 3, 1), [380, 190, 456, 560]); },
  });
}
const KARAKORUM = {
  ground: karakorum, folk, more: [], art, rise: ARISE, haze: [96, '#fce4c8', 0.4], front: [['m_front', 150, 594, { s: 1.4, tint: 0xa09078 }], ['m_front', 640, 594, { s: 1.5, tint: 0xa09078 }]],
  sprites: { sheep: 'q_sheep', camel: 'm_camel' },
  set: [
    ['u_palace', 424, 144, 23, 5, 29, 8], ...[[376, 240], [472, 240], [376, 368], [472, 368], [376, 496], [472, 496]].map(([x, y]) => ['q_tug', x, y, x >> 4, (y >> 4) - 1, x >> 4, (y >> 4) - 1]), ['q_tug', 328, 160, 20, 9, 20, 9], ['q_tug', 520, 160, 32, 9, 32, 9],
    ['m_wares', 264, 272, 15, 16, 17, 16], ['m_rugs', 96, 272, 5, 16, 6, 16], ['m_bales', 680, 256, 41, 15, 43, 15], ['m_felt', 344, 416, 20, 25, 22, 25], ['m_shields', 560, 448, 34, 27, 36, 27], ['m_airag', 120, 384, 7, 23, 7, 23], ['m_saddles', 512, 528, 31, 32, 33, 32], ['m_hearth', 200, 352, 12, 21, 12, 21], ['m_butt', 792, 416, 49, 25, 49, 25],
    [HORSE('grey'), 552, 224, 34, 13, 34, 13], [HORSE('dun'), 760, 256, 47, 15, 48, 15], [HORSE('black'), 728, 336, 44, 20, 46, 20], ['m_larch', 24, 128, 1, 7, 1, 7], ['m_larch', 48, 144, 3, 8, 3, 8], ['m_larch', 560, 80, 35, 4, 35, 4], ['m_larch', 808, 144, 50, 8, 50, 8], ['m_larch', 56, 480, 3, 29, 3, 29], ['m_larch', 32, 500, 2, 30, 2, 30], ['m_camel', 296, 336, 17, 20, 19, 20],
  ],
  busy: [['m_smith', 224, 354, 1], ['m_felter', 316, 422, 0], ['m_lady', 122, 278, 1]], walls: [],
  walks: [
    { sprite: 'm_monk', path: [[18, 10], [22, 9.8]], speed: 11, pause: 4200 }, { sprite: 'm_lady', path: [[32, 10], [35, 9.6]], speed: 12, pause: 3800 }, { sprite: 'm_seller', path: [[8, 16.4], [14, 16.6], [20, 17.6]], speed: 16, pause: 2800 }, { sprite: 'm_soldier', path: [[27, 14], [27, 31]], speed: 18, pause: 2400 }, { sprite: 'm_kid', path: [[33, 22], [36, 24], [32, 25]], speed: 34, pause: 900 }, { sprite: 'm_townman', path: [[44, 17.4], [30, 19.4]], speed: 15, pause: 3000 },
  ],
  hens: [], smoke: [[88, 24, 0xe8dcd4], [392, 26, 0xe8dcd4], [208, 312, 0xe8dcd4], [656, 24, 0xe8dcd4], [200, 324, 0x8a8088]],
};

// ------------------------------------------------------------ Russia
const SNOWG = pal('#9cacce', '#b4c2de', '#ccd8ea', '#e2eaf6', '#f8fbff'), ICE = pal('#7aa8c8', '#90bcd6', '#a8d0e2', '#c2e2ec', '#dcf2f6'), KIEV = pal('#8a8290', '#a29aa4', '#bab2b8', '#d0cacc', '#e6e2e4'), MUD = pal('#5a463e', '#70584a', '#866c56', '#9c8268', '#b49c80'), GRASSB = pal('#5e6238', '#767842', '#90904e', '#aeac62', '#ccc880'), SPRING = pal('#2f4e64', '#3e647c', '#547e94', '#7498a4', '#a0b8b8', '#eef4f0');
const thawed = grass(GRASSB, { flowers: pal('#ffffff', '#c8a0e0'), rare: 0.985 }), mud = dirt(MUD), melt = water(SPRING), snowcap = pal('#ffffff', '#d0dcf0');
const RRISE = [{ on: [[0, 0, 57, 13]], h: 1, look: bank(pal('#6c6a86', '#8482a0', '#a4a6c0', '#c4cade', '#e4eaf4')), rough: 4, tread: pal('#f8faff', '#b4bcd8', '#747890'), steps: [[3, 7], [15, 21], [27, 31], [44, 49]] }];
RRISE.sky = 20;
const RSKY = [pal('#8894b8', '#98a4c4', '#a8b4ce'), pal('#6c809c', '#7c90a8', '#90a2b4'), pal('#566e84', '#688094', '#7e94a4')];
const rusLand = (S, key, thaw, tall) => {
  const W = S.map.width, H = S.map.height, R = ridges(W, 1, 6, 12, 53), ice = soft(S, 'i'), sl = swell(W, H, 70, 35), town = (x, y) => x >= 592 && x < 896 && y > 366 && y < 562;
  const lane = (x, y) => Math.min(Math.abs(y - 330 - Math.sin(x / 50) * 6), Math.abs(x - 464 - Math.sin(y / 30) * 5) + (y > 176 ? 90 : 0), x < 580 ? Math.abs(y - 464 + (580 - x) * 0.18) : 99, y > 330 ? Math.abs(x - 40) : 99);
  return land(S, key, { rise: RRISE,
    at(x, y, n, r, m) {
      if (y < 20) return hills(R, RSKY, thaw ? pal('#a0b8d0', '#f0e8d8') : pal('#8898c8', '#f0d8dc'), x, y, n, 20, snowcap);
      const g = sl(x, y), w = ice(x, y) + wob(x, y, 0.08);
      if (w > 0.5) {
        if (thaw) return w < 0.56 ? SPRING[5] : (noise(x, y, 15, 8) > 0.72 && m > 0.4) ? step(SNOWG, 0.5 + n * 0.5, x, y) : melt(x, y, n, r, m);
        if (w < 0.55) return SNOWG[4]; const k = Math.abs(noise(x, y * 1.6, 26, 9) - 0.5); return k < 0.006 ? pal('#f4fcff')[0] : k < 0.014 ? ICE[0] : noise(x, y * 2, 30, 4) > 0.66 ? step(SNOWG, 0.62 + n * 0.4, x, y) : step(ICE, 0.32 + n * 0.3 + ((x + y * 2) % 46 < 5 ? 0.3 : 0), x, y);
      }
      if (town(x, y)) { const q = noise(x, y, 26, 12) + (n - 0.5) * 0.3; return thaw || q > 0.6 ? cobbleK(x, y, n, r, m) : step(SNOWG, 0.42 + n * 0.5, x, y); }
      const d = lane(x, y) + (n - 0.5) * 7;
      if (thaw) { if (noise(x, y, 24, 14) > 0.7) return step(SNOWG, 0.4 + n * 0.6, x, y); return d < 14 || m > 0.46 ? (r > 0.985 ? SPRING[3] : mud(x, y, n + g * 0.5, r, m)) : thawed(x, y, n + g * 0.6, r, m); }
      if (d < 12) return Math.abs(d - 6) < 1.3 ? SNOWG[0] : step(SNOWG, 0.36 + n * 0.3, x, y); return r > 0.996 ? pal('#8a86a0')[0] : step(SNOWG, 0.66 + (n - 0.5) * 0.36 + g * 0.95 + (Math.sin((x + y * 2.4) / 9 + noise(x, y, 30, 5) * 9) > 0.9 ? -0.16 : 0), x, y);
    }, tall,
    then(t) { if (!thaw) for (let i = 0; i < 46; i++) { const x = 250 + i * 6, y = 344 + Math.sin(i / 5) * 9; t.R('#a4b2d2', x, y + (i % 2) * 5, 3, 2); } else scatter(34, 41, (x, y) => { t.E('#5a7486', x, y, 8, 2.4, 0.7); t.E('#b8ccd0', x - 2, y - 1, 4, 0.8, 0.7); }, [30, 380, 560, 590]); },
  });
};
const cobbleK = cobble(KIEV, pal('#747080')[0], 6);
function rus(S) { const tall = fill(S, RUS, { tents: ['u_gerS', 'u_gerT'], wagon: 'u_wagonS', stalls: [] }); RUS.tall = tall; return rusLand(S, 'c3_rusland', false, tall); }
const LOG = [
  ['w_rTop', 744, 368, ...block(36, 22, 56, 22)], ['w_rTop', 744, 576, ...block(36, 35, 56, 35)], ['w_rA', 584, 448, { zy: 384 }], ['w_rB', 584, 560, { zy: 480 }], ['w_rC', 904, 560, { zy: 384 }],
  ['u_towerR', 584, 400], ['u_towerR', 584, 528, { zy: 446 }], ['u_towerR', 904, 376], ['u_towerR', 904, 582], ['u_towerR', 584, 582], ['u_gateR', 584, 465, { hide: 'kiev' }],
];
const RUS = {
  ground: rus, folk, more: ['k_woodpile'], art, rise: RRISE, haze: [90, '#e4e4f4', 0.42], front: [['m_pineC', 200, 640, { s: 1.6 }], ['m_pine', 500, 636, { s: 1.5 }], ['m_pineC', 540, 646, { s: 1.6 }]],
  sprites: { ox: 'm_ox', gate_broken: 'm_gate' },
  set: [...LOG, ['u_sophia', 768, 432, 46, 24, 50, 26], ['m_sled', 872, 400, 53, 24, 55, 24], ['m_well', 800, 480, 49, 29, 50, 29], ['m_sled', 752, 176, 45, 10, 48, 10], ['k_woodpile', 608, 112, 37, 6, 38, 6], ['m_shields', 336, 480, 20, 29, 22, 29], ['m_saddles', 128, 432, 7, 26, 9, 26], [HORSE('dun'), 200, 464, 11, 28, 13, 28], [HORSE('black'), 288, 416, 17, 25, 19, 25], ['m_hearth', 216, 416, 13, 25, 13, 25],
    ['m_embers', 776, 544, { hide: '!kiev' }], ['m_embers', 872, 464, { hide: '!kiev' }], ['m_embers', 700, 416, { hide: '!kiev' }]],
  busy: [['m_rusman', 584, 116, 0], ['m_soldier', 240, 420, 1], ['m_rusold', 824, 484, 1]], walls: [],
  walks: [
    { sprite: 'm_rusman', path: [[24, 7], [30, 9.6]], speed: 15, pause: 3200 }, { sprite: 'q_kid2', path: [[27, 9.8], [32, 10], [29, 7]], speed: 33, pause: 900 }, { sprite: 'q_ruswoman', path: [[39, 28.8], [43, 31.6], [48, 33]], speed: 15, pause: 3000 }, { sprite: 'm_soldier', path: [[9, 21], [25, 21.4]], speed: 18, pause: 2600 }, { sprite: 'm_rusold', path: [[52, 28.4], [46, 28.6]], speed: 10, pause: 4200 },
  ],
  hens: [], smoke: [[410, 30, 0xf0f0f8], [474, 30, 0xf0f0f8], [570, 30, 0xf0f0f8], [650, 398, 0xf0f0f8], [104, 306, 0xf0f0f8]],
  after(S) {   // the spring thaw is a second picture of the same ground, painted the first time it is needed
    let img = null; S.c3turn = () => { const on = S.ok(['thaw', '!winter2']); if (on && !img) { img = S.add.image(0, 0, rusLand(S, 'c3_rusthaw', true, RUS.tall)).setOrigin(0); S.shadows.addAt(img, 1); } if (img) img.setVisible(on); }; S.c3turn();
  },
};

// ------------------------------------------------------------ the Silk Road
const DUNE = pal('#b87c60', '#cc9470', '#dcac84', '#eac49c', '#f8dcb8'), TRAIL = pal('#946650', '#ac7c60', '#c29474', '#d6ac8a', '#e8c4a4'), OASIS = pal('#42703e', '#5a8a48', '#7aa654', '#9ec068', '#c8d88c');
const dune = earth(DUNE), trail = dirt(TRAIL), oasis = grass(OASIS, { flowers: pal('#f8e070', '#e86a8a', '#ffffff'), rare: 0.965 }), yard = slab(pal('#a87454', '#bc8864', '#d09e78', '#e0b48c', '#f0cca8'), 14, 8, pal('#8c5c48')[0], { worn: 1 }), pool = water(CANAL);
const ORISE = [{ on: [[0, 0, 65, 26]], h: 1, look: bank(pal('#8a5448', '#a86c58', '#c08468', '#d69e7c', '#eab894')), rough: 5, tread: pal('#fce0b4', '#c89470', '#7a5040'), steps: [[8, 12], [28, 33], [52, 56]] }];
ORISE.sky = 28;
const OSKY = [pal('#a08cac', '#b09cb4', '#c0acbc'), pal('#c08a80', '#cc9a88', '#daae98'), pal('#c88c68', '#d6a078', '#e6b88e')];
function silk(S) {
  const tall = fill(S, SILK, { crag: 'sand', stalls: ['m_stsilk', 'm_stspice', 'm_stjar'] }); if (S.textures.exists('c3_silkland')) return 'c3_silkland';
  const W = S.map.width, H = S.map.height, R = ridges(W, 1, 8, 15, 67), way = soft(S, ','), green = soft(S, '.'), sl = swell(W, H, 84, 45);
  return land(S, 'c3_silkland', { rise: ORISE,
    at(x, y, n, r, m) {
      if (y < 28) return hills(R, OSKY, pal('#8e9ccc', '#fcd8c0'), x, y, n, 28, pal('#fff4ec', '#dcccdc'));
      if (x > 360 && x < 476 && y > 76 && y < 134) return yard(x, y, n * 0.84 + 0.1, r, m);
      const pq = Math.hypot((x - 1000) / 1.7, y - 260) + (n - 0.5) * 3; if (pq < 13) return pq > 11.4 ? CANAL[5] : pool(x, y, n, r, m);
      const p = way(x, y) + wob(x, y, 0.16), g = sl(x, y); if (p > 0.5) return Math.abs(p - 0.82) < 0.04 && r > 0.3 ? TRAIL[0] : trail(x, y, n * 0.9 + 0.05, r, m); if (p > 0.42 && r > 0.4) return TRAIL[1];
      const a = green(x, y) + wob(x, y, 0.22) + (pq < 34 ? 0.4 : 0); if (a > 0.55) return oasis(x, y, n * 0.9 + g * 0.5, r, m); if (a > 0.44 && r > 0.45) return OASIS[1];
      const rip = Math.sin((y * 1.2 + x * 0.35 + noise(x, y, 34, 7) * 34) / 3.1); return r > 0.997 ? pal('#8a6058')[0] : step(DUNE, 0.56 + g * 0.8 + (n - 0.5) * 0.24 + (rip > 0.6 ? 0.17 : rip < -0.75 ? -0.15 : 0), x, y);
    }, tall,
    then(t) { scatter(70, 51, (x, y) => { if (green(x, y) > 0.5 && way(x, y) < 0.2) tuft(t, x, y); }, [200, 60, W - 20, H - 60]); scatter(60, 52, (x, y) => { if (way(x, y) > 0.7) { t.R('#946650', x, y, 3, 2); t.R('#946650', x + 6, y + 3, 3, 2); } }, [30, 150, W - 10, 380]); },
  });
}
const SILK = {
  ground: silk, folk, more: ['k_palm'], art, rise: ORISE, haze: [100, '#fce0d0', 0.42], front: [['m_dune', 220, 566, { s: 1.5 }], ['m_dune', 640, 568, { s: 1.7, flip: 1 }], ['m_dune', 980, 566, { s: 1.4 }]],
  sprites: { camel: 'm_camel' },
  set: [
    ['w_sTop', 416, 80, ...block(22, 4, 29, 4)], ['u_iwan', 416, 88, ...block(24, 4, 27, 4)], ['w_sV', 360, 128, { zy: 96 }], ['w_sV', 472, 128, { zy: 96 }], ['w_sL', 376, 144], ['w_sR', 448, 144], ['u_arch', 408, 145], ['u_turret', 360, 88], ['u_turret', 472, 88], ['u_turret', 360, 148], ['u_turret', 472, 148], ['m_bales', 448, 120, 26, 6, 28, 6],
    ['m_camel', 320, 160, 19, 9, 21, 9], ['m_bales', 520, 144, 31, 8, 33, 8], ['m_camel', 512, 176, 31, 10, 32, 10, { flip: 1 }], ['m_rugs', 192, 336, 11, 20, 12, 20], ['m_wares', 48, 336, 2, 20, 4, 20], ['m_wares', 984, 336, 60, 20, 62, 20], ['m_rugs', 856, 336, 52, 20, 54, 20],
    ['m_poplar', 888, 192, 55, 11, 55, 11], ['m_poplarB', 912, 208, 56, 12, 56, 12], ['m_poplar', 872, 224, 54, 13, 54, 13], ['m_poplar', 968, 192, 60, 11, 60, 11], ['m_poplarB', 992, 208, 61, 12, 61, 12], ['k_palm', 1032, 240, 64, 14, 64, 14], ['k_palm', 968, 384, 60, 23, 60, 23], ['m_poplar', 280, 96, 17, 5, 17, 5], ['m_poplarB', 304, 112, 18, 6, 18, 6], ['m_poplar', 664, 80, 41, 4, 41, 4], ['m_poplarB', 696, 96, 43, 5, 43, 5], ['k_palm', 520, 480, 32, 29, 32, 29], ['m_poplar', 552, 496, 34, 30, 34, 30], ['m_poplarB', 456, 496, 28, 30, 28, 30],
  ],
  busy: [['m_seller', 556, 176, 1], ['m_water', 976, 268, 0], ['m_seller', 168, 340, 0], ['m_lady', 896, 342, 1]], walls: [],
  walks: [
    { sprite: 'm_monk', path: [[3, 16.6], [15, 16.8]], speed: 14, pause: 3000 }, { sprite: 'm_townman', path: [[36, 11.6], [48, 10.4]], speed: 15, pause: 2800 }, { sprite: 'm_soldier', path: [[52, 16.6], [63, 17.4]], speed: 18, pause: 2600 }, { sprite: 'm_kid2', path: [[53, 21.4], [56, 23.4], [60, 22]], speed: 33, pause: 900 },
  ],
  hens: [], smoke: [[88, 58, 0xf0e0d8], [936, 42, 0xf0e0d8], [152, 362, 0xf0e0d8]],
};

export const WORLDS = { steppe: STEPPE, khwarazm: KHWARAZM, karakorum: KARAKORUM, rus: RUS, silk: SILK };

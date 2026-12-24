// Every building of chapter 12, drawn with src/core/facade.js. Each city has its own way of building:
//   Cuzco white plaster on Inca stone, Mexico red volcanic stone, Havana pastel walls and tall wooden grilles,
//   Seville whitewash and iron bars, Brazil white walls with bright painted trim.
import { build, brick, ashlar, plaster, inca, rubble, wood, plain, round, thatched, tones } from '../../core/facade.js';
import { hash, step } from '../../core/land.js';

const INCA = '#8e8890', TERRA = '#b8583c', TEZ = '#9a4a42';
const make = (w, h, f) => [w, h, p => { p.cast(6, h - 3, w - 18, 4); build(p, f); }];
// a gable with curling shoulders. curve(u) from 0 at the edge to 1 in the middle
const gable = (b, x, y, w, h, z, m, hex, curve) => { const on = (i, j) => { const u = 1 - Math.abs((i + 0.5) / w * 2 - 1); return j >= h - curve(u) * h; }; b.fill(x - 2, y - 2, w + 4, h + 2, z + 3, plain(hex, 0.7), (i, j) => on(Math.min(w - 1, Math.max(0, i - 2)), Math.min(h - 1, j))); b.fill(x + 1, y + 2, w - 2, h - 2, z, m, (i, j) => on(i + 1, j)); };
const scroll = u => u < 0.16 ? 0.24 : u < 0.5 ? 0.24 + ((u - 0.16) / 0.34) ** 2 * 0.4 : u < 0.56 ? 0.72 : 0.72 + Math.sqrt(1 - ((1 - u) / 0.44) ** 2) * 0.28, plainGable = u => u;

// a town house: o.wall, o.base, o.trim, o.door, o.up (upper floor)
const house = o => make(112, o.h || 80, b => {
  const F = b.H - 3, top = o.top || 24, x = 6, w = 100;
  b.box(x, top, w, F - top, 0, o.wall); if (o.base) b.box(x - 1, F - (o.bh || 9), w + 2, o.bh || 9, 1.5, o.base);
  if (o.quoin) { b.quoins(x, top + 6, F - top - 14, o.quoin); b.quoins(x + w, top + 6, F - top - 14, o.quoin, 1); }
  b.door(49, F - 28, 14, 26, { col: o.door, frame: o.trim, ...o.doorway }); o.more(b, F, top);
  if (o.roof) b.roof(1, o.ry || 8, 110, top - (o.ry || 8), o.roof, { peak: 0.07, moss: o.moss, ...o.tile }); if (o.after) o.after(b, F, top);
});

export const BUILDINGS = {
  // ---------------------------------------------------------- Cuzco
  c12_cathedral: make(176, 148, b => {
    const F = 145, S = '#b89a86', wall = ashlar(S, 11, 7), T = '#d2b8a0';
    b.ball(88, 44, 22, 22, -14, '#a8705a', true); b.box(66, 44, 44, 20, -14, wall); b.box(86, 16, 4, 7, -13, round(T));   // the dome behind
    b.box(42, 60, 92, F - 60, 0, wall); b.roof(42, 54, 92, 9, TERRA, { peak: 0, z: 4, noRidge: 1, noRafters: 1 });
    gable(b, 56, 26, 64, 38, 3, wall, T, scroll); b.cross(88, 14, 12);
    b.box(56, 64, 64, F - 64, 3, ashlar('#c0a28c', 9, 6)); b.trim(54, 62, 68, T, 3, 8); b.trim(54, 97, 68, T, 3, 8);
    for (const x of [58, 67, 105, 114]) { b.column(x, 66, 4, 31, T, 7); b.column(x, 101, 4, F - 103, T, 7); }
    b.arch(80, 36, 16, 20, 4.5, plain(T, 0.7)); b.arch(82, 38, 12, 17, -1, '#2e2640'); b.ball(88, 45, 3, 3, 1, '#e0c890'); b.box(86, 48, 5, 7, 1, round('#5a6a9a'));   // a saint in a niche
    b.ball(88, 78, 9, 9, 5, T); b.ball(88, 78, 7, 7, 0, '#3a4a7a'); for (let a = 0; a < 8; a++) for (let r = 2; r < 7; r++) b.box(88 + Math.cos(a * 0.785) * r, 78 + Math.sin(a * 0.785) * r, 1, 1, 2, a % 2 ? '#d85a4a' : '#e8c060'); b.ball(88, 78, 2, 2, 3, '#f0d890');
    b.door(77, 108, 22, 34, { frame: T, col: '#80482c', z: 3, d: 5 }); b.shield(88, 92);
    b.tower(5, 16, 40, F, wall, T, { roof: '#b0705a' }); b.tower(131, 16, 40, F, wall, T, { roof: '#b0705a' });
    for (const x of [18, 144]) { b.win(x + 2, 76, 10, 16, { arch: 1, frame: T, z: 4, bars: '#3a3440' }); }
    for (const x of [2, 124]) b.box(x, F - 26, 50, 26, 7, inca(INCA)); b.trim(1, F - 28, 51, '#a49ca0', 2, 9); b.trim(124, F - 28, 51, '#a49ca0', 2, 9);
    b.steps(72, F - 3, 32, 2, '#c8bcb0'); b.leaf(4, F - 34, 9, 6); b.leaf(160, F - 33, 12, 5);
  }),
  c12_serrahouse: make(176, 112, b => {
    const F = 109; b.box(8, 26, 160, 50, 0, plaster('#f0e8d8', { worn: 0.17, seed: 4, under: brick('#a87a5a', 9, 5) })); b.box(6, F - 40, 164, 40, 2.5, inca(INCA)); b.trim(5, F - 42, 166, '#a8a0a4', 2, 5);
    for (const x of [24, 48, 116, 140]) b.win(x, 40, 10, 24, { frame: '#5a86a0', panes: '#8a5a3c', lit: x === 48 });
    b.win(28, F - 28, 9, 12, { frame: '#a8a0a4', bars: '#2e2a38', z: 2.5 }); b.win(138, F - 28, 9, 12, { frame: '#a8a0a4', bars: '#2e2a38', z: 2.5 });
    b.balcony(14, 54, 60, 13, '#3f7a94', { posts: 4, up: 20 }); b.balcony(102, 54, 60, 13, '#3f7a94', { posts: 4, up: 20 });
    b.box(74, 44, 28, 26, 3, ashlar('#cdbba4', 9, 6)); b.trim(72, 42, 32, '#dccab0', 2, 6); b.shield(88, 50);
    b.column(72, 70, 5, F - 70, '#cdbba4', 7); b.column(99, 70, 5, F - 70, '#cdbba4', 7); b.trim(70, 67, 36, '#dccab0', 3, 9); b.door(80, 78, 16, 29, { frame: '#cdbba4', col: '#7a4428', z: 2.5, d: 3 });
    b.roof(2, 8, 172, 18, TERRA, { peak: 0.05, moss: 1 }); b.box(136, 1, 9, 13, 10, plaster('#e0d0b8', { worn: 0.1 })); b.trim(135, 0, 11, TERRA, 2, 12);
    b.pot(20, 47); b.pot(152, 47, '#b8623f', '#f0b040'); b.lantern(107, 78); b.leaf(6, F - 46, 12, 8); b.leaf(158, 60, 12, 26, '#c84a8a', 7);
  }),
  c12_incacasa: make(144, 98, b => {
    const F = 95; b.box(11, 44, 122, F - 44, 0, inca(INCA)); for (const [x, w] of [[8, 9], [127, 9]]) b.box(x, 50, w, F - 50, 2, inca('#968f96'));
    const trap = (cx, y, w, h, z, m) => b.fill(cx - w / 2 - 3, y, w + 6, h, z, m, (i, j) => Math.abs(i + 0.5 - w / 2 - 3) < w / 2 - 1 + j / h * 3);
    trap(72, 56, 24, F - 56, 2.5, inca('#a49ca2')); trap(72, 60, 17, F - 60, 0.5, plain('#6e6874', 0.5)); trap(72, 62, 13, F - 62, -5, (x, y, i, j, w, h) => j > h * 0.5 && hash(i, 1, 2) > 0.3 && j < h * 0.9 ? [92, 50, 44] : [26, 18, 34]); trap(72, 62, 12, 9, -2, (x, y, i, j) => j > 6 ? null : tones(['#b83a34', '#e8c050', '#3f7a8a'][Math.floor(j / 2) % 3])[2]);   // a woven cloth over the way in
    b.box(58, 54, 28, 5, 5, plain('#b4acb0', 0.6)); for (const cx of [30, 114]) { trap(cx, 60, 15, 18, 1.5, plain('#a49ca2', 0.6)); trap(cx, 62, 9, 14, -4, () => [30, 22, 40]); } b.box(112, 71, 4, 5, 1, round('#d8a848')); b.box(28, 72, 5, 4, 1, round('#a85a3a'));
    b.roof(3, 8, 138, 38, '#c8a45c', { mat: thatched('#c8a45c'), peak: 0.13, noRidge: 1, noRafters: 1 });
    for (let i = 0; i < 100; i += 8) { b.box(24 + i, 6, 5, 6, 11, thatched('#a8843f')); b.box(26 + i, 12, 1, 4, 10, '#7a5a34'); } b.box(21, 5, 102, 3, 12, round('#b8924c', false)); for (let i = 5; i < 138; i += 7) b.box(3 + i, 47, 3, 3, 6, round('#7a5638'));
    b.leaf(8, F - 10, 10, 8); b.leaf(120, 88, 14, 7, '#e8c050');
  }),
  c12_incawall: make(144, 38, b => { b.box(4, 8, 136, 27, 0, inca(INCA)); b.box(3, 6, 138, 4, 2, inca('#a09aa0')); for (let i = 0; i < 11; i++) b.leaf(5 + i * 12, 3 + hash(i, 1, 2) * 3, 8 + hash(i, 2, 2) * 6, 5 + hash(i, 3, 2) * 5, i % 4 ? null : '#e8c050', i); }),
  b_casacuz: house({ wall: plaster('#f2ecdf', { worn: 0.2, seed: 9, under: brick('#a87a5a', 9, 5) }), base: inca(INCA), bh: 16, trim: '#b0a8a8', door: '#3a7090', roof: TERRA, moss: 1, more: (b, F, t) => {
    for (const x of [18, 84]) { b.win(x, t + 11, 9, 14, { frame: '#3f7a94', panes: '#8a5a3c', lit: x === 84 }); b.balcony(x - 4, t + 20, 18, 8, '#3f7a94'); } b.win(51, t + 7, 9, 9, { frame: '#3f7a94', panes: '#8a5a3c' });
    b.pot(12, F - 6); b.pot(72, F - 6, '#b8623f', '#f0b040'); for (let i = 0; i < 5; i++) b.box(74 + i * 2, t + 34 + (i % 2), 2, 6, 2, ['#c83a30', '#e07a34'][i % 2]); b.leaf(5, t + 8, 9, 30, '#c84a8a', 5);
  } }),
  // ---------------------------------------------------------- Mexico City
  c12_church_new: make(112, 132, b => {
    const F = 129, T = '#d8ccb8', W = rubble(TEZ, 7); b.box(26, 60, 82, F - 60, 0, W); b.quoins(108, 64, F - 66, T, 1);
    gable(b, 30, 34, 76, 30, 0, W, T, scroll); b.trim(26, 62, 82, T, 3, 5); b.cross(68, 22, 12); b.ball(68, 52, 7, 7, 1.5, T); b.ball(68, 52, 5, 5, -4, '#2a2440');
    b.box(50, 78, 36, F - 78, 2, ashlar(T, 9, 6)); b.trim(48, 76, 40, '#e8dcc8', 3, 7); for (const x of [51, 81]) b.column(x, 80, 4, F - 82, '#e0d4c0', 6); b.door(59, 92, 18, 34, { frame: '#e0d4c0', col: '#74452c', z: 2, d: 3 }); b.shield(68, 67, '#e8dcc0', '#7a4a34');
    b.win(92, 82, 8, 15, { arch: 1, frame: T, bars: '#3a3038' }); b.win(36, 82, 8, 15, { arch: 1, frame: T, bars: '#3a3038' });
    b.box(28, F - 9, 21, 9, 2.5, ashlar('#8a6a68', 13, 9)); b.box(87, F - 9, 21, 9, 2.5, ashlar('#8a6a68', 13, 9)); b.box(91, F - 8, 8, 7, 3, '#5a3034'); b.box(93, F - 6, 4, 3, 4, '#c8a084');   // carved stones from the old temple, used again
    b.tower(2, 18, 27, F, rubble('#a8524a', 7), T, { roof: '#c87a5a', z: 5 }); b.win(11, 84, 8, 12, { arch: 1, frame: T, z: 5 });
    for (const y of [46, 62, 78]) b.box(88, y, 24, 2, 11, round('#c09058', false)); for (const x of [90, 108]) b.box(x, 34, 2, F - 34, 10, round('#a87848')); for (let i = 0; i < 15; i++) b.box(92 + i, 78 - i, 2, 1, 10.5, '#8a6038'); b.box(96, 41, 8, 5, 12, ashlar(T, 4, 5));
  }),
  c12_scaffold: make(80, 72, b => {
    const F = 69, T = '#d8ccb8'; b.fill(6, 30, 68, F - 30, 0, rubble(TEZ, 7), (i, j) => j > [14, 14, 6, 6, 0, 0, 4, 10, 10][Math.floor(i / 8)] + (hash(i >> 2, 1, 2) * 3)); b.quoins(6, 46, 20, T); b.quoins(74, 42, 24, T, 1);
    b.arch(30, 38, 20, F - 38, 2, ashlar(T, 7, 5)); b.arch(33, 41, 14, F - 41, -6, (x, y) => step([[34, 24, 40], [56, 40, 52]], (y - 40) / 30, x, y)); b.box(33, 52, 14, 2, 0, wood('#a87848', 2, false));
    for (const x of [2, 26, 51, 75]) { b.box(x, 6, 3, F - 6, 10, round('#b0804c')); for (const y of [22, 44]) b.box(x - 1, y, 5, 2, 11.5, '#6a4a30'); } for (const y of [18, 40]) { b.box(0, y, 80, 3, 12, wood('#c89a60', 9, false)); b.box(0, y + 3, 80, 1, 11, '#5a3e2a'); }
    for (let i = 0; i < 24; i++) { b.box(4 + i, 40 - i * 0.9, 2, 2, 13, '#9a6e40'); if (i % 4 === 0) b.box(3 + i, 38 - i * 0.9, 6, 1, 13.5, '#d8b078'); }
    b.box(8, 12, 9, 6, 13, ashlar(T, 9, 6)); b.box(18, 13, 8, 5, 13, ashlar(T, 8, 5)); b.box(56, 34, 11, 6, 13, rubble(TEZ, 5)); b.box(40, 2, 30, 2, 13, round('#b0804c', false)); b.box(62, 4, 1, 16, 13, '#e0d0a8'); b.box(58, 20, 9, 7, 14, ashlar(T, 9, 7)); b.box(44, 34, 7, 6, 13, round('#8a6038'));
  }),
  c12_pyramid: make(176, 108, b => {
    const F = 105, S = '#a89a90', wall = (x, y, i, j, w, h) => hash(x >> 3, y >> 2, 8) > 0.68 ? plaster('#dccfbc', { worn: 0.3 })(x, y, i, j, w, h) : rubble(S, 8)(x, y);
    [[4, 80, 168, 25], [19, 57, 138, 24], [34, 35, 108, 23], [48, 16, 80, 20]].forEach(([x, y, w, h], k) => {
      const z = 9 - k * 6; b.fill(x, y, w, h, z, wall, (i, j) => (i > w * 0.66 && j < noiseEdge(i, k, h) ? false : true)); b.fill(x - 1, y, w + 2, 3, z + 2, plain('#d0c2b0', 0.6), i => (i > w * 0.66 && noiseEdge(i, k, h) > 1 ? false : true));
      b.fill(x + 2, y + 6, w - 4, 5, z + 1.5, (X, Y, i, j) => { const c = tones(k % 2 ? '#3a7a9a' : '#b8403a'); return hash(X >> 2, Y >> 1, 4) > 0.74 ? null : i % 13 < 5 && j > 0 && j < 4 ? tones('#e8dcc4')[2] : c[2 + (j === 0)]; }, i => (i > w * 0.6 ? false : true));
      for (let i = 0; i < 8; i++) b.leaf(x + hash(i, k, 3) * w, y + h - 6, 7, 6, null, i);
    });
    b.box(64, 12, 48, F - 12, 14, (x, y, i, j) => { const n = hash(i >> 2, j >> 2, 6); return j % 4 === 3 ? tones(S)[0] : step(tones('#c4b6a6'), (j % 4 === 0 ? 0.9 : 0.52) - (n > 0.94 ? 0.3 : 0) - Math.abs(i / 48 - 0.4) * 0.2, x, y); }); for (const x of [59, 111]) { b.box(x, 12, 6, F - 12, 18, (X, Y, i, j) => hash(i >> 2, j >> 3, x) > 0.8 ? tones('#a89a90')[1] : plain('#e4d8c4', 0.55)(X, Y)); b.box(x - 2, F - 13, 10, 13, 21, round('#7e9a88')); b.box(x - 1, F - 15, 3, 3, 22, '#a8443c'); b.box(x + 4, F - 15, 3, 3, 22, '#a8443c'); b.box(x + 1, F - 9, 2, 2, 23, '#e8dcc4'); b.box(x - 1, F - 4, 8, 2, 23, '#e8dcc4'); }   // serpent heads at the foot of the stair
    b.box(52, 4, 22, 14, -8, plaster('#e0d4c0', { worn: 0.4, under: rubble(S, 6) })); b.box(60, 9, 8, 9, -13, '#2a2034'); b.box(50, 2, 20, 4, -5, plain('#b8403a', 0.5));   // what is left of a shrine
    b.box(152, 4, 3, F - 20, 20, round('#a87848')); b.box(120, 4, 35, 3, 21, round('#b88a54', false)); b.box(123, 7, 1, 14, 20, '#e0d0a8'); b.box(118, 21, 12, 9, 22, ashlar('#c4b6a6', 12, 9)); for (const [x, y] of [[126, F - 9], [140, F - 7], [158, F - 10], [148, F - 13]]) b.box(x, y, 12, 9, 20, ashlar('#b4a698', 12, 9));
  }),
  b_casamex: house({ wall: rubble(TEZ, 7), base: ashlar('#8e7c7c', 13, 10), bh: 10, quoin: '#dccfba', trim: '#e4d8c4', door: '#7a4a30', top: 20, h: 76, more: (b, F, t) => {
    b.trim(4, t, 104, '#dccfba', 4, 6); for (let i = 0; i < 9; i++) b.box(6 + i * 12, t - 7, 7, 7, 2, ashlar('#dccfba', 7, 7)); for (const x of [16, 40, 68, 92]) { b.box(x, t + 6, 3, 3, 8, round('#c8a888')); b.box(x, t + 9, 2, 3, 6, '#7a5a50'); }
    for (const x of [20, 82]) b.win(x, t + 18, 11, 16, { frame: '#e4d8c4', bars: '#3a3038', lit: x === 20 }); b.box(52, F - 40, 9, 8, 3, plain('#e4d8c4', 0.7)); b.cross(56, F - 39, 7, '#8a4a40'); b.pot(68, F - 6, '#b8623f', '#f0b040'); b.pot(37, F - 6); b.leaf(98, t + 20, 10, 32, '#e8703a', 6);
  } }),
  b_casamex2: house({ wall: plaster('#d88a5c', { worn: 0.3, seed: 6, under: rubble(TEZ, 6) }), base: rubble('#7e4644', 6), bh: 12, trim: '#e8dcc8', door: '#4a6a4a', top: 20, h: 76, more: (b, F, t) => {
    b.trim(4, t, 104, '#e8dcc8', 3, 6); b.box(6, t - 5, 100, 5, 1, plaster('#d88a5c', { worn: 0.1 })); b.trim(5, t - 7, 102, '#e8dcc8', 2, 4); for (const x of [18, 84]) { b.win(x, t + 16, 10, 17, { frame: '#e8dcc8', shut: '#4a7a5a', panes: '#7a5238' }); } b.shield(56, t + 9, '#c8a04a', '#8a3a34');
    for (let i = 0; i < 22; i++) b.box(30 + i * 2.4, t + 4 + Math.sin(i / 21 * 3.14) * 5, 2, 2, 3, ['#e8c050', '#c83a4a', '#4a8a9a'][i % 3]); b.pot(12, F - 6); b.pot(94, F - 6, '#8a5a7a', '#e8e0f0'); b.box(70, F - 9, 10, 9, 5, wood('#a87848', 3)); b.leaf(69, F - 13, 12, 6, '#e8b040');
  } }),
  // ---------------------------------------------------------- Havana
  c12_counting: make(144, 106, b => {
    const F = 103, T = '#f2e6cc'; b.box(6, 26, 132, 40, 0, plaster('#e8b880', { worn: 0.16, seed: 3, under: rubble('#c8a884', 6) })); b.box(6, 64, 132, F - 64, 3, ashlar('#dcc8a4', 11, 7)); b.quoins(6, 30, 32, T); b.quoins(138, 30, 32, T, 1);
    for (let i = 0; i < 5; i++) { const x = 15 + i * 25; b.arch(x - 3, 68, 20, F - 68, 4.5, plain(T, 0.65)); b.arch(x, 71, 14, F - 71, -8, (X, Y, u, v) => v > 22 ? [70, 52, 52] : step([[30, 22, 40], [46, 34, 52]], v / 30, X, Y)); if (i !== 2) { b.box(x + 2, F - 9, 9, 9, -3, wood(['#a87848', '#8a6a4a'][i % 2], 3)); b.box(x + 1, F - 6, 11, 1, -2, '#4a3a38'); } }
    b.door(65, 74, 14, F - 76, { frame: T, col: '#3a6a7a', z: 3, d: 3 }); for (let i = 0; i < 6; i++) b.column(8 + i * 25 - (i === 5 ? 1 : 0), 78, 4, F - 78, T, 8); b.trim(4, 62, 136, T, 3, 8);
    for (const x of [16, 41, 93, 118]) b.win(x, 36, 10, 24, { frame: T, shut: '#2f7a80', panes: '#e8d8b8', lit: x === 93 }); b.win(66, 36, 12, 24, { frame: T, arch: 1, panes: '#e8d8b8' });
    b.balcony(9, 49, 126, 11, '#7a5238', { posts: 8, up: 17 }); b.box(58, 27, 28, 9, 11, plain('#f4ecd8', 0.6)); for (let i = 0; i < 3; i++) b.box(61, 29 + i * 2, [22, 16, 19][i], 1, 11.2, '#4a3a4a');
    b.roof(1, 9, 142, 16, TERRA, { peak: 0.06 }); b.box(66, 0, 12, 12, 11, ashlar(T, 6, 5)); b.ball(72, 6, 3, 3, 12, '#f4f0e0'); b.box(72, 4, 1, 3, 13, '#2a2030'); b.trim(64, 0, 16, TERRA, 2, 13); b.lantern(84, 76); b.leaf(4, 44, 10, 22, '#d8508a', 4);
  }),
  c12_fort: make(144, 112, b => {
    const F = 109, S = ashlar('#c8b08c', 13, 7), T = '#dcc8a4'; b.box(38, 18, 60, 30, -10, ashlar('#b8a07e', 11, 7)); for (let i = 0; i < 5; i++) b.box(38 + i * 13, 11, 8, 8, -10, S); b.win(62, 28, 9, 10, { arch: 1, frame: T, z: -10 }); b.box(46, 0, 2, 20, -8, '#6a4a34'); b.fill(48, 1, 22, 13, -7, (x, y, i, j) => Math.abs(i * 0.6 - j) < 1.2 || Math.abs((21 - i) * 0.6 - j) < 1.2 ? [190, 50, 44] : [240, 234, 218], (i, j) => j > Math.sin(i / 3) && j < 12 + Math.sin(i / 3));
    b.fill(2, 40, 140, F - 40, 0, S, (i, j) => { const e = 9 - j / (F - 40) * 9; return i >= e && i < 140 - e ? 0 : false; });
    const slant = (x, w) => b.fill(x, 40, w, F - 40, 5, (X, Y, i, j, W2) => { const c = S(X, Y); return i > W2 * 0.72 ? c.map(v => v * 0.8) : c; }, (i, j) => { const e = 6 - j / (F - 40) * 6; return i >= e && i < w - e; }); slant(0, 40); slant(104, 40);   // two arrow bastions
    b.trim(8, 46, 128, T, 3, 8); for (let i = 0; i < 9; i++) { const x = 8 + i * 15; b.box(x, 33, 9, 9, 4, S); b.box(x - 1, 32, 11, 2, 6, plain(T, 0.7)); } b.box(8, 41, 128, 5, 3, S);
    for (const x of [18, 50, 86, 118]) { b.box(x, 40, 9, 3, 11, round('#3a3440', false)); b.box(x + 7, 39, 3, 5, 12, '#2a2430'); }   // guns
    for (const x of [42, 90]) { b.box(x, 64, 11, 6, -5, '#2a2034'); b.box(x - 2, 62, 15, 2, 2, plain(T, 0.6)); } for (const [x, y] of [[14, 70], [26, 86], [116, 74], [126, 90]]) { b.box(x, y, 7, 4, -1, '#6e5a4c'); b.box(x + 1, y + 1, 3, 2, -3, '#3a2c38'); }   // scars of old shots
    b.box(56, 66, 32, F - 66, 3, ashlar(T, 9, 6)); b.trim(53, 63, 38, T, 4, 8); b.shield(72, 69); b.door(63, 82, 18, 25, { frame: '#e4d4b4', col: '#6a4028', z: 3, d: 3 }); b.column(56, 68, 4, F - 68, '#e4d4b4', 7); b.column(84, 68, 4, F - 68, '#e4d4b4', 7);
    b.box(122, 22, 17, 22, 9, round('#d0b892')); b.box(120, 40, 21, 4, 12, plain(T, 0.6)); b.box(124, 44, 13, 3, 9, plain(T, 0.4)); b.ball(130.5, 22, 10, 11, 11, '#c89a78', true); b.box(128, 28, 4, 9, 4, '#2a2034'); b.box(130, 7, 1, 5, 11, '#4a3a3a'); b.leaf(2, F - 14, 12, 9); b.leaf(96, F - 8, 12, 7);
  }),
  b_casahav: house({ wall: plaster('#7fb4b4', { worn: 0.24, seed: 5, under: rubble('#d0b48c', 6) }), base: ashlar('#d8c4a0', 13, 9), quoin: '#f2e6cc', trim: '#f4e8d0', door: '#7a4a30', roof: TERRA, doorway: { d: 4 }, more: (b, F, t) => {
    for (const x of [17, 82]) { b.box(x - 4, t + 12, 21, F - t - 15, 2, plain('#f4e8d0', 0.6)); b.win(x, t + 15, 13, F - t - 22, { z: 1, sill: '#f4e8d0', lit: x === 17 }); for (let i = 0; i < 5; i++) b.box(x + i * 3, t + 15, 1, F - t - 20, 7, round('#8a5636')); for (const y of [t + 15, t + 26, F - 8]) b.box(x - 1, y, 15, 2, 8, plain('#a06a44', 0.7)); b.box(x - 3, t + 11, 19, 3, 9, plain('#8a5636', 0.6)); }
    b.box(47, t + 6, 18, 9, 1.5, plain('#f4e8d0', 0.6)); b.fill(49, t + 7, 14, 8, -1, (X, Y, i, j) => tones(['#d84a3a', '#e8b840', '#3a6ac0', '#4a9a5a'][Math.floor((Math.atan2(j - 8, i - 7) + 3.2) * 2.4) % 4])[2 + (Math.hypot(i - 7, j - 8) > 5)], (i, j) => Math.hypot(i - 6.5, j - 8) < 7.5, 1); b.pot(37, F - 6); b.pot(70, F - 6, '#b8623f', '#f0b040'); b.lantern(66, F - 26);
  } }),
  b_casahav2: house({ wall: plaster('#e8a890', { worn: 0.2, seed: 8, under: rubble('#d0b48c', 6) }), base: ashlar('#d8c4a0', 13, 9), trim: '#f8eed8', door: '#2f6a80', roof: '#c06a48', more: (b, F, t) => {
    b.trim(5, t + 23, 102, '#f8eed8', 2, 3); for (const x of [16, 50, 85]) b.win(x, t + 8, 11, 14, { frame: '#f8eed8', shut: x === 50 ? null : '#2f7a90', panes: '#e8dcc4', lit: x === 85 }); b.balcony(40, t + 13, 32, 9, '#3a6a7a', { iron: 1 });
    for (const x of [19, 84]) b.win(x, F - 26, 10, 15, { frame: '#f8eed8', bars: '#7a4a34' }); b.pot(12, F - 6, '#b8623f', '#f0b040'); b.leaf(94, t + 4, 13, 44, '#d8408a', 9); b.leaf(76, t + 2, 22, 9, '#d8408a', 4);
  } }),
  // ---------------------------------------------------------- Spain
  c12_tradehouse: make(176, 114, b => {
    const F = 111, T = '#f0dcb0', B = brick('#b8684a', 7, 4); b.box(6, 28, 164, F - 28, 0, B); b.quoins(6, 34, F - 36, T); b.quoins(170, 34, F - 36, T, 1); b.trim(4, 66, 168, T, 4, 6); b.trim(4, 26, 168, T, 4, 8);
    for (let i = 0; i < 7; i++) { const x = 15 + i * 22 + (i > 3 ? 1 : 0) - (i < 3 ? 1 : 0), mid = i === 3; b.win(x + 1, 38, 11, 21, { frame: T, panes: '#e8d8b8', lit: i === 1 || i === 5 }); b.box(x - 2, 33, 17, 2, 5, plain(T, 0.7)); b.fill(x + 1, 29, 11, 5, 3, plain(T, 0.6), (u, v) => Math.abs(u - 5) < v + 1.5);
      if (!mid) { b.arch(x - 2, 73, 17, F - 73, 3, ashlar(T, 7, 5)); b.arch(x, 75, 13, F - 75, -8, (X, Y, u, v) => step([[34, 24, 42], [58, 42, 54]], v / 36, X, Y)); if (i % 2) b.box(x + 2, F - 8, 8, 8, -3, wood('#a87848', 3)); else { b.ball(x + 5, F - 5, 4, 5, -3, '#d8c8a0'); b.ball(x + 9, F - 4, 3, 4, -2, '#c8b488'); } } }
    for (let i = 0; i < 6; i++) if (i !== 2 && i !== 3) b.column(i < 3 ? 32 + i * 22 : 31 + i * 22 + 5, 78, 3, F - 78, '#fbf0d4', 6);
    b.box(70, 24, 36, F - 24, 4, ashlar('#e4cc9c', 9, 6)); b.trim(67, 64, 42, T, 4, 10); b.trim(67, 24, 42, T, 4, 10); for (const x of [71, 101]) { b.column(x, 28, 4, 36, '#fbf0d4', 8); b.column(x, 69, 4, F - 69, '#fbf0d4', 8); } b.win(82, 40, 12, 21, { arch: 1, frame: T, z: 4, panes: '#e8d8b8', lit: 1 }); b.balcony(78, 52, 20, 8, '#3a3440', { iron: 1 }); b.door(79, 78, 18, F - 80, { frame: '#fbf0d4', col: '#6e4028', z: 4, d: 3 });
    b.roof(2, 10, 168, 14, TERRA, { peak: 0.03, noRafters: 1 }); gable(b, 68, 4, 40, 21, 11, ashlar('#e4cc9c', 9, 6), T, scroll); b.shield(88, 12); for (const x of [6, 48, 126, 168]) { b.box(x, 14, 4, 10, 12, round(T)); b.ball(x + 2, 12, 3, 3, 13, T); }
    b.lantern(108, 80);
  }),
  b_casasev: house({ wall: plaster('#fbf6ea', { worn: 0.1, seed: 12, under: brick('#c08058') }), base: plain('#e0a848', 0.5), bh: 10, trim: '#e0a848', door: '#4a6a3a', roof: '#c07048', more: (b, F, t) => {
    b.trim(5, t + 23, 102, '#e0a848', 2, 2.5); for (const x of [18, 85]) { b.win(x, t + 7, 9, 14, { frame: '#e0a848', panes: '#6a4a34', lit: x === 18, box: '#e0405a' }); b.win(x - 1, F - 27, 11, 16, { frame: '#e0a848', bars: '#2a2634' }); b.box(x - 3, F - 30, 15, 2, 6, plain('#2a2634', 0.7)); } b.win(51, t + 6, 9, 13, { frame: '#e0a848', panes: '#6a4a34' }); b.balcony(44, t + 13, 24, 8, '#2a2634', { iron: 1 });
    for (const [x, y] of [[36, 32], [36, 40], [70, 32], [70, 40], [74, 24], [34, 24]]) { b.box(x, t + y - 2, 4, 3, 3, round('#3a6ac0')); b.leaf(x - 1, t + y - 6, 6, 5, '#e0405a', x); }   // blue pots of geraniums on the wall
    b.fill(49, F - 37, 14, 6, 2, (X, Y, i, j) => tones((i + j) % 4 < 2 ? '#3a6ac0' : '#f4ecd8')[2 + (j === 0)]); b.lantern(66, F - 24);
  }, after: (b) => { b.box(78, 0, 24, 14, 6, plaster('#fbf6ea', { worn: 0.05 })); b.arch(83, 4, 5, 9, 0, '#3a3048'); b.arch(92, 4, 5, 9, 0, '#3a3048'); b.trim(76, 0, 28, '#c07048', 3, 9); } }),
  c12_hall: make(208, 136, b => {
    const F = 133, S = ashlar('#cbb694', 11, 7), T = '#e6d6b4', slate = '#5a6c84'; b.box(30, 46, 148, F - 46, 0, S); b.trim(28, 88, 152, T, 2, 4); b.box(28, F - 10, 152, 10, 3, ashlar('#a89478', 14, 10));
    for (const x of [40, 60, 138, 158]) { b.arch(x - 1, 56, 12, 28, 1.5, plain(T, 0.65)); b.arch(x + 1, 58, 8, 25, -4, (X, Y, i, j) => i === 4 || j % 7 === 6 ? [60, 50, 60] : tones(['#3a5aa0', '#a83a44', '#d8a040', '#3a7a6a'][Math.floor(hash(i >> 1, j / 3.5 | 0, x) * 4)])[2], 1); b.win(x + 1, 98, 8, 13, { frame: T, bars: '#2e2a38' }); }
    for (const x of [33, 53, 73, 131, 151, 171]) { b.box(x, 54, 5, F - 54, 6, S); b.fill(x - 1, 48, 7, 7, 6, plain(T, 0.6), (i, j) => Math.abs(i - 3) <= j * 0.6); b.box(x - 1, 90, 7, 3, 9, plain(T, 0.6)); b.box(x - 1, F - 14, 7, 14, 8, S); }   // buttresses
    b.box(80, 44, 48, F - 44, 5, ashlar('#d8c4a0', 9, 6)); gable(b, 80, 16, 48, 32, 5, ashlar('#d8c4a0', 9, 6), T, plainGable); b.ball(104, 34, 7, 7, 7, T); b.ball(104, 34, 5, 5, 0, '#3a5aa0'); b.ball(104, 34, 2, 2, 2, '#e8c060'); b.trim(78, 48, 52, T, 3, 10);
    for (let k = 0; k < 7; k++) for (const s of [-1, 1]) b.box(104 + s * (4 + k * 3.4) - 1, 16 + k * 4.4, 3, 3, 11, plain(T, 0.8)); b.cross(104, 5, 11);
    b.box(84, 56, 40, 30, 3, plain(T, 0.55)); for (let i = 0; i < 4; i++) { b.arch(86 + i * 9.4, 59, 8, 25, 0, '#3a3048'); b.box(88 + i * 9.4, 66, 4, 14, 3, round(['#d8c4a0', '#c8b490'][i % 2])); b.ball(90 + i * 9.4, 65, 2, 2, 4, '#e6d6b4'); } b.shield(104, 83);
    b.door(92, 100, 24, F - 102, { frame: T, col: '#74452c', z: 5, d: 6 }); b.box(81, 96, 4, F - 96, 10, round(T)); b.box(123, 96, 4, F - 96, 10, round(T)); b.steps(86, F - 3, 36, 2, '#d8ccb4');
    b.roof(26, 30, 56, 16, TERRA, { peak: 0, noRafters: 1 }); b.roof(126, 30, 56, 16, TERRA, { peak: 0, noRafters: 1 });
    for (const x of [2, 176]) { b.tower(x, 26, 30, F, S, T, { spire: 14, roof: slate, bh: 24, metal: '#d8b050' }); b.win(x + 11, 84, 8, 16, { arch: 1, frame: T, z: 4 }); b.win(x + 11, 112, 8, 11, { frame: T, z: 4, bars: '#2e2a38' }); }
  }),
  // ---------------------------------------------------------- Brazil
  c12_church_gold: make(144, 112, b => {
    const F = 109, W = plaster('#fbf6ea', { worn: 0.07, seed: 2 }), G = '#d8a03c'; b.box(34, 50, 76, F - 50, 0, W); gable(b, 38, 18, 68, 36, 0, W, G, scroll); b.trim(32, 52, 80, G, 3, 6); b.cross(72, 6, 12, '#e0b040');
    b.ball(72, 38, 8, 8, 3, G); for (let a = 0; a < 12; a++) for (let r = 8; r < 11; r++) b.box(72 + Math.cos(a * 0.524) * r, 38 + Math.sin(a * 0.524) * r, 1, 1, 3, '#f0c860'); b.ball(72, 38, 5, 5, 4, '#f8e8b0');
    b.box(35, 56, 4, F - 56, 3, plain(G, 0.55)); b.box(105, 56, 4, F - 56, 3, plain(G, 0.55));
    for (const x of [46, 88]) { b.win(x, 62, 10, 16, { arch: 1, frame: G, panes: '#f0e4c8', lit: x === 46 }); b.balcony(x - 3, 72, 16, 6, '#3a6a9a'); }
    b.fill(56, 60, 32, 18, 3, (X, Y, i, j) => step(tones('#a8b4a0'), 0.4 + hash(i >> 1, j >> 1, 5) * 0.5, X, Y), (i, j) => Math.hypot((i - 15.5) / 16, (j - 17) / 17) < 1 && hash(i >> 2, j >> 2, 3) > 0.1 ? hash(i >> 1, j >> 1, 2) * 3 : false); b.ball(72, 69, 5, 6, 6, '#f0c860');   // carved soapstone over the door
    b.box(57, 78, 6, F - 78, 5, round('#a8b4a0')); b.box(81, 78, 6, F - 78, 5, round('#a8b4a0')); b.trim(55, 76, 34, '#b8c4ae', 3, 8); b.door(64, 82, 16, F - 84, { frame: '#a8b4a0', col: '#3a6a9a', d: 2, z: 2 });
    b.tower(2, 18, 34, F, W, G, { roof: '#e8dcc8', bh: 24, metal: '#e0b040' }); b.tower(108, 18, 34, F, W, G, { roof: '#e8dcc8', bh: 24, metal: '#e0b040' }); for (const x of [15, 121]) { b.win(x, 68, 8, 13, { frame: G, z: 4, arch: 1 }); b.win(x + 1, 90, 6, 8, { frame: G, z: 4, bars: '#3a3440' }); }
    b.box(1, F - 6, 36, 6, 6, ashlar('#a89a90', 11, 6)); b.box(107, F - 6, 36, 6, 6, ashlar('#a89a90', 11, 6)); b.steps(60, F - 3, 24, 2, '#c8bcb0');
  }),
  c12_church_coast: make(144, 118, b => {
    const F = 115, W = plaster('#f2ead6', { worn: 0.26, seed: 7, under: rubble('#c8a880', 7) }), T = '#d0b890'; b.box(2, 78, 24, F - 78, -4, W); b.roof(0, 66, 28, 11, '#a8553c', { peak: 0.08, z: 3, moss: 1 }); b.win(9, 88, 8, 11, { frame: T, shut: null, bars: '#3a3440', z: -4 });   // the side room
    b.box(24, 56, 96, F - 56, 0, W); b.quoins(24, 62, F - 64, T); gable(b, 24, 24, 96, 36, 0, W, T, plainGable); b.trim(22, 58, 100, T, 3, 6); b.cross(72, 12, 12); b.win(68, 36, 9, 12, { arch: 1, frame: T });
    for (const x of [38, 96]) b.win(x, 68, 10, 17, { arch: 1, frame: T, shut: '#3a7a6a', lit: x === 96 }); b.win(68, 63, 9, 11, { frame: T, shut: '#3a7a6a' }); b.door(63, 85, 18, F - 87, { frame: T, col: '#3a7a6a' });
    b.box(23, F - 9, 32, 9, 2, rubble('#a89478', 7)); b.box(89, F - 9, 24, 9, 2, rubble('#a89478', 7)); b.tower(112, 20, 31, F, plaster('#f2ead6', { worn: 0.18, seed: 3, under: rubble('#c8a880', 7) }), T, { roof: '#b8a890' }); b.win(123, 74, 8, 14, { arch: 1, frame: T, z: 4 });
    b.pot(54, F - 6); b.leaf(21, 80, 12, 28, '#e8803a', 6); b.leaf(102, F - 18, 10, 16); b.steps(58, F - 3, 28, 2, '#c8b898');
  }),
  c12_mill: make(176, 96, b => {
    const F = 93, B = brick('#a8543c', 7, 4), O = '#7a5236'; b.box(36, 40, 80, F - 40, -16, (x, y) => step([[52, 36, 48], [68, 48, 54], [84, 60, 60]], (y - 40) / 60 + hash(x >> 2, 1, 3) * 0.3, x, y)); for (let i = 0; i < 6; i++) b.box(42 + i * 13, 44, 2, 30, -14, '#8a6444');
    b.box(36, F - 5, 80, 5, -6, plain('#8a5a44', 0.4)); b.box(58, 50, 34, 5, -4, round('#8a6040', false)); b.box(58, F - 10, 34, 7, -3, wood('#8a6040', 5, false)); for (let i = 0; i < 3; i++) { b.box(61 + i * 10, 54, 8, 30, 0, round(['#a8794c', '#b88858', '#9a6c42'][i])); for (const y of [57, 79]) b.box(61 + i * 10, y, 8, 2, 1, '#4a3c40'); b.box(63 + i * 10, 48, 3, 5, 0, round('#6a4a34')); }   // three upright rollers
    for (let i = 0; i < 9; i++) b.box(38 + i, 68 + (i % 4) * 2, 24, 1, 2, i % 2 ? '#a8c860' : '#7a9a48'); b.box(92, 74, 16, 6, 1, round('#5a6a60')); b.box(94, 74, 12, 2, 2, '#c8b878'); b.box(98, 80, 5, 10, 0, wood('#8a6040', 3));   // cane in, juice out
    for (const x of [35, 74, 112]) { b.box(x, 38, 5, F - 38, 7, round(O)); for (let i = 0; i < 7; i++) { b.box(x + 5 + i, 46 - i, 2, 2, 7, O); if (x > 36) b.box(x - 2 - i, 46 - i, 2, 2, 7, O); } b.box(x - 1, F - 4, 7, 4, 8, plain('#a89a90', 0.5)); }
    b.fill(0, 34, 40, 40, 3, (X, Y, i, j) => { const d = Math.hypot(i - 19.5, j - 19.5), a = Math.atan2(j - 19.5, i - 19.5); if (d > 17) return Math.floor((a + 4) * 5.1) % 2 ? tones('#8a6040')[3] : tones('#5a3c2c')[2]; if (d > 13.5) return tones('#9a6c44')[d > 15 ? 2 : 3]; if (d < 4) return tones('#6a4a34')[d < 2 ? 4 : 2]; return Math.abs(((a + 7) * 1.273) % 1 - 0.5) < 1.4 / d ? tones('#8a6040')[3] : null; }, (i, j) => Math.hypot(i - 19.5, j - 19.5) < 20); b.box(0, 31, 34, 3, 8, wood('#7a5236', 9, false)); b.box(0, 30, 32, 1, 9, '#8ac4cc'); for (let i = 0; i < 22; i++) b.box(3 + (i % 3) + i * 0.1, 34 + i, 3, 1, 9, i % 3 ? '#a8d8dc' : '#e8f8f8'); b.box(20, 52, 40, 3, 5, round('#6a4a34', false));
    b.box(116, 44, 56, F - 44, 0, B); b.quoins(116, 50, F - 52, '#c8a888'); b.quoins(172, 50, F - 52, '#c8a888', 1); b.win(156, 58, 8, 10, { frame: '#c8a888', bars: '#3a3038' }); b.arch(126, 60, 20, F - 60, 3, ashlar('#c0a084', 6, 5)); b.arch(129, 63, 14, F - 63, -6, (X, Y, i, j) => { const f = hash(i, j >> 1, 3) + j / 30; return f > 1.35 ? [255, 226, 130] : f > 1 ? [240, 150, 60] : f > 0.75 ? [176, 74, 44] : [70, 30, 40]; }, 1);
    b.box(150, 4, 13, 40, 6, B); b.trim(148, 3, 17, '#c8a888', 3, 9); b.box(152, 1, 9, 2, 4, '#3a2430');
    b.roof(30, 22, 88, 18, TERRA, { peak: 0.05, moss: 1 }); b.roof(112, 28, 63, 16, '#a85038', { peak: 0.04 }); b.box(150, 12, 13, 18, 12, B); b.box(148, 28, 17, 2, 13, '#7a6a68'); b.ball(108, F - 5, 5, 4, 9, '#d8c8a0');
  }),
  b_casabra: house({ wall: plaster('#fcf6e8', { worn: 0.12, seed: 14, under: rubble('#b86a4c', 6) }), base: plain('#3a6ab0', 0.5), bh: 7, trim: '#3a6ab0', door: '#e0b048', roof: '#b0563c', moss: 1, more: (b, F, t) => {
    b.box(5, t, 4, F - t, 2, plain('#3a6ab0', 0.55)); b.box(103, t, 4, F - t, 2, plain('#3a6ab0', 0.55)); b.trim(5, t + 24, 102, '#3a6ab0', 2, 3);
    for (const x of [18, 50, 84]) { b.win(x, t + 8, 11, 13, { frame: '#3a6ab0', panes: '#f4ead4', lit: x === 50 }); b.fill(x - 1, t + 3, 13, 4, 3, plain('#e0b048', 0.65), (i, j) => Math.hypot((i - 6) / 7, (j - 4) / 4) < 1); } b.balcony(42, t + 14, 28, 8, '#e0b048');
    for (const x of [18, 84]) b.win(x, F - 25, 11, 15, { frame: '#3a6ab0', shut: '#e0b048', panes: '#f4ead4' }); b.pot(33, F - 6, '#b8623f', '#f0508a'); b.pot(72, F - 6); b.lantern(66, F - 25); b.box(60, t - 1, 1, 1, 9, '#3a6ab0');
  } }),
};
function noiseEdge(i, k, h) { return Math.max(0, (hash(i >> 2, k, 9) - 0.35) * h * 0.5); }

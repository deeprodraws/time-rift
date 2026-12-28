// The buildings of chapter 27, Latin America in the 1900s, drawn with core/facade.js. They stand in for the older,
// flatter pictures under the same c27_ names, so the map does not change.
//   Mexico       the red stone palace with its arcade, a cream church with tiled domes
//   The coast    the fruit warehouse, a planter's house, thatched huts
//   Cuba         a new village school
//   Santiago     the long white palace, concrete flats, a bank
//   Brazil       hillside houses stacked on each other's roofs
import { brick, ashlar, plaster, rubble, wood, plain, round, tones, thatched } from '../../core/facade.js';
import { hash, noise, step } from '../../core/land.js';
import { make, line, sack, dark, glow, awning, cloth, bulb, finial } from '../ch15/buildings.js';
import { crenel, barrel } from '../ch11/buildings.js';
import { stairs, rail, pediment, flag, face } from '../ch18/buildings.js';
import { pane, panel, tin, text } from '../ch26/facades.js';

const WHITE = '#f8f2e2', CREAM = '#f2dfb4', GOLD = '#e8b448', GREEN = '#2f8a5a', COBALT = '#2f58b0', TERRA = '#c4572e', PINK = '#d6457a', TEAL = '#3f9c90', SUN = '#f4c040', INKY = '#2e2636';
const upright = (a, c, d) => (i, j, l) => tones([a, c, d][Math.min(2, Math.floor(i / l * 3))])[3];

// ---------------------------------------------------------------- Mexico
const palace = make(192, 106, (b, F) => {   // dark red volcanic stone, pale carved frames, an arcade along the street
  const m = ashlar('#a8483a', 11, 6), T = '#f0dcb0'; b.box(8, 32, 176, F - 32, 0, m); b.box(5, 29, 182, 4, 7, plain(T, 0.75)); for (let k = 0; k < 22; k++) if (k < 9 || k > 12) { b.box(8 + k * 8, 24, 4, 5, 4, m); b.box(9 + k * 8, 22, 2, 2, 4, plain(T, 0.8)); }
  b.box(8, 64, 176, 3, 6, plain(T, 0.7)); b.quoins(8, 36, F - 44, T); b.quoins(184, 36, F - 44, T, 1);
  for (let k = 0; k < 10; k++) { const x = 13 + k * 14 + (k > 4 ? 28 : 0); b.win(x + 2, 39, 6, 16, { frame: T, panes: '#e8dcc0', lit: hash(k, 4) < 0.4 }); b.balcony(x - 1, 54, 12, 6, '#3a3444', { iron: 1 }); b.arch(x, 73, 10, F - 78, 2, plain(T, 0.5)); b.arch(x + 1, 74, 8, F - 79, -5, dark); if (k % 2) b.lantern(x + 3, 73); }
  b.box(80, 16, 32, F - 16, 6, m); for (const x of [80, 107]) b.box(x, 20, 5, F - 26, 8, ashlar(T, 9, 6)); b.fill(78, 5, 36, 12, 9, plain(T, 0.65), (i, j) => Math.abs(i - 17.5) <= 6 + j * 1.1); b.box(77, 16, 38, 3, 11, plain(T, 0.8)); b.bell(96, 6); face(b, 96, 28, 6, 9); b.win(91, 40, 10, 17, { frame: T, z: 6, lit: 1, arch: 1, panes: '#e8dcc0' }); b.balcony(86, 56, 20, 7, '#3a3444', { iron: 1 });
  b.door(88, F - 33, 16, 30, { frame: T, col: '#6e3c28', d: 4, z: 7 }); stairs(b, 96, F, 30, 3, '#dcccaa', 14); b.box(8, F - 5, 70, 5, 5, ashlar('#8a6a5c', 12, 5)); b.box(114, F - 5, 70, 5, 5, ashlar('#8a6a5c', 12, 5)); flag(b, 96, -1, 8, upright('#2f8a5a', WHITE, '#d03038'), 14, 16);
});
const tiled = (a, c) => (u, v, X, Y) => { const k = Math.floor((Math.asin(Math.max(-1, Math.min(1, u))) / 1.57 + 1) * 5) % 2; return step(tones(Math.floor(v * 12) % 4 === 0 ? c : k ? a : WHITE), 0.88 - Math.abs(u + 0.34) * 0.6, X, Y); };
const church = make(104, 116, (b, F) => {   // two bell towers with tiled domes, a carved front between them
  const m = plaster('#f2e4c2', { worn: 0.08, seed: 4, under: brick('#b8684c') }), T = '#e0c48c'; b.box(16, 48, 72, F - 48, 0, m); b.fill(24, 26, 56, 24, 2, m, (i, j) => { const u = Math.abs(i - 27.5); return u < 9 || j > 8 + (u - 9) * 0.9 - Math.sin(u / 3) * 2; }); for (let i = 0; i < 27; i++) { const y = 26 + (i < 9 ? 0 : 8 + (i - 9) * 0.9 - Math.sin(i / 3) * 2); b.box(52 + i, y - 1, 1, 3, 5, plain(T, 0.8)); b.box(51 - i, y - 1, 1, 3, 5, plain(T, 0.8)); }
  for (const x of [4, 78]) { b.box(x, 34, 22, F - 34, 5, m); b.quoins(x, 60, F - 66, T); b.quoins(x + 22, 60, F - 66, T, 1); for (const y of [32, 55, 80]) b.box(x - 2, y, 26, 3, 10, plain(T, 0.7)); b.arch(x + 6, 38, 10, 17, -2, dark); b.bell(x + 11, 41); b.win(x + 7, 63, 8, 11, { frame: T, arch: 1, z: 5 }); b.win(x + 7, 87, 8, 12, { frame: T, z: 5, bars: '#5a4a4a' }); b.box(x + 4, 27, 14, 5, 8, round('#f2e4c2')); bulb(b, x + 11, 28, 9, 14, 9, tiled('#e0a030', COBALT), 2); b.cross(x + 11, 4, 9, '#5a4038'); }
  b.cross(52, 13, 12, '#5a4038'); b.fill(42, 39, 20, 20, 5, plain(T, 0.6), (i, j) => Math.hypot(i - 9.5, j - 9.5) <= 10); b.fill(44, 41, 16, 16, 1, (X, Y, i, j) => { const d = Math.hypot(i - 7.5, j - 7.5), a = Math.floor((Math.atan2(j - 7.5, i - 7.5) + 3.2) * 1.28); return d < 2.4 ? tones(SUN)[4] : d % 4 < 0.9 ? tones('#6a4a3a')[1] : tones([COBALT, '#d04a40', SUN, TEAL][a % 4])[3]; }, (i, j) => Math.hypot(i - 7.5, j - 7.5) <= 8);
  for (const x of [30, 67]) { b.column(x, 62, 6, F - 68, WHITE, 7); } for (const x of [38, 61]) { b.arch(x - 1, 66, 7, 14, 1, plain('#c4a070', 0.4)); b.ball(x + 2.5, 70, 1.6, 1.8, 3, '#d8a078'); b.box(x + 1, 72, 3, 7, 3, plain(x < 50 ? COBALT : '#a83a40', 0.7)); } b.box(27, 59, 50, 3, 9, plain(T, 0.8)); b.door(43, F - 31, 18, 28, { frame: T, col: '#7a4428', d: 5, z: 4 }); stairs(b, 52, F, 30, 3, '#d8c8a4', 13); b.box(16, F - 5, 24, 5, 4, ashlar('#b8a078', 9, 5)); b.box(64, F - 5, 24, 5, 4, ashlar('#b8a078', 9, 5));
});

// ---------------------------------------------------------------- the coast and Cuba
const warehouse = make(160, 77, (b, F) => {   // the fruit company: boards, an iron roof, crates of green bananas
  b.box(8, 23, 144, F - 27, 0, wood('#e0d2ac', 6)); b.roof(2, 4, 156, 18, '#93a0a4', { peak: 0.05, mat: tin('#93a0a4', 5), z: 11 }); b.box(3, F - 5, 154, 5, 9, wood('#8a6a4a', 7)); for (let k = 0; k < 9; k++) b.box(6 + k * 18, F - 1, 4, 1, 10, INKY);
  b.box(46, 25, 68, 10, 7, plain(COBALT, 0.6)); b.box(46, 25, 68, 1, 9, '#d8e0f0'); b.box(46, 34, 68, 1, 9, '#d8e0f0'); for (const x of [56, 80, 104]) for (let k = 0; k < 4; k++) b.box(x - 4 + k * 2, 28 + (k === 0 || k === 3 ? 0 : 2) + (k % 2), 2, 3, 9, '#f8d048');
  for (const x of [16, 130]) { b.win(x, 30, 12, 12, { frame: WHITE, panes: WHITE, shut: GREEN }); } b.box(61, 37, 38, F - 42, 3, plain('#f0e6c8', 0.7)); b.box(64, 40, 32, F - 45, -5, dark); b.box(94, 39, 20, F - 44, 5, wood('#4a8468', 5)); line(b, 96, 41, 112, F - 7, 6, '#38684e', 2); 
  const crate = (x, y, z) => { b.box(x, y, 16, 11, z, wood('#c08a50', 4, false)); b.box(x, y, 2, 11, z + 1, '#a0703c'); b.box(x + 14, y, 2, 11, z + 1, '#a0703c'); for (let k = 0; k < 5; k++) b.ball(x + 3 + k * 2.6, y - 1, 2, 3, z + 2, k % 2 ? '#a8cc50' : '#7cb040'); }; for (const [x, y, z] of [[12, F - 16, 12], [30, F - 16, 12], [21, F - 28, 13], [116, F - 16, 12], [134, F - 16, 12], [70, F - 16, -2]]) crate(x, y, z); b.lantern(54, 39);
});
const finca = make(128, 88, (b, F) => {   // the planter's house behind its deep shady porch
  const m = plaster('#f6e6bc', { worn: 0.05, seed: 6 }); b.box(12, 34, 104, F - 42, 0, m); b.box(12, F - 22, 104, 6, 0.6, plain(TEAL, 0.6)); b.roof(20, 8, 88, 12, TERRA, { peak: 0.1, z: 12, moss: 1 }); b.roof(3, 22, 122, 14, TERRA, { peak: 0.08, z: 16, moss: 1 });
  for (const x of [20, 40, 96]) b.win(x + 2, 45, 9, 17, { frame: WHITE, panes: WHITE, shut: GREEN, lit: x === 40 }); b.door(72, F - 35, 12, 27, { frame: WHITE, col: '#3a7a58', d: 3, z: 1, arch: false }); b.box(4, F - 8, 120, 3, 13, wood('#b88858', 6, false)); b.box(4, F - 5, 120, 5, 12, rubble('#a89078', 6));
  for (const x of [8, 32, 56, 92, 117]) { b.box(x, 38, 3, F - 46, 14, round('#8a5a38')); b.box(x - 2, 38, 7, 2, 15, plain('#8a5a38', 0.7)); } for (const [x, w] of [[11, 21], [35, 21], [95, 22]]) { b.box(x, F - 17, w, 2, 13, plain('#a87048', 0.8)); for (let k = 2; k < w; k += 4) b.box(x + k, F - 15, 1, 7, 12, plain('#a87048', 0.6)); } stairs(b, 78, F, 18, 3, '#c8b494', 16); for (const x of [64, 88]) b.pot(x, F - 12, TERRA, PINK); b.lantern(60, 42); line(b, 38, 44, 54, 50, 12, '#e8d8b0', 1);
});
const hut = make(56, 58, (b, F) => {   // mud walls, a shaggy palm roof
  b.box(7, 24, 42, F - 24, 0, plaster('#cf9c68', { worn: 0.22, seed: 8, under: rubble('#a8744a', 4) })); for (const x of [6, 47]) b.box(x, 22, 3, F - 22, 3, round('#7a5234')); b.fill(1, 3, 54, 22, 9, thatched('#d4a850'), (i, j) => { const e = Math.max(0, 11 - j * 0.62); return i >= e && i < 54 - e && j < 19 + hash(i >> 1, 3) * 4; }); b.box(12, 2, 32, 3, 12, plain('#a87c3c', 0.6)); for (let k = 0; k < 5; k++) line(b, 15 + k * 6, 1, 13 + k * 6, 5, 13, '#8a6430', 1);
  b.box(20, F - 25, 15, 25, 1.5, plain('#8a5a38', 0.6)); b.box(22, F - 23, 11, 23, -3, dark); b.box(22, F - 23, 5, 23, 0, (X, Y, i, j) => tones(['#d85a4a', '#f0c850', '#3a9484'][Math.floor(j / 4) % 3])[i % 3 ? 3 : 2]); for (const x of [11, 39]) { b.box(x - 1, 31, 8, 8, 1.5, plain('#8a5a38', 0.6)); b.box(x, 32, 6, 6, -3, dark); b.box(x + 3, 32, 1, 6, 0, '#a87448'); } b.pot(9, F - 5, TERRA, '#f0c040'); b.ball(43, F - 4, 4, 4, 8, '#b8683c'); b.box(41, F - 9, 4, 2, 9, plain('#d08850', 0.6));
});
const school = make(88, 82, (b, F) => {   // a village school in fresh paint
  b.box(8, 30, 72, F - 30, 0, wood('#86cce4', 6, false)); b.box(8, F - 16, 72, 12, 1, plain('#f6d470', 0.65)); b.box(8, F - 4, 72, 4, 4, ashlar('#b0a088', 9, 4)); b.roof(2, 14, 84, 15, '#d06a48', { peak: 0.1, z: 11 }); b.box(38, 3, 12, 12, 13, wood(WHITE, 4)); b.arch(40, 5, 8, 9, 10, dark); b.bell(44, 5); b.roof(35, -1, 18, 5, '#d06a48', { peak: 0.3, z: 15, noRafters: 1 });
  b.box(13, 36, 30, 20, 5, wood('#a8743f', 3)); b.box(15, 38, 26, 16, 4, plain('#2f5a48', 0.5)); text(b, 'ABC', 18, 41, 5, WHITE); b.box(18, 49, 12, 1, 5, '#c8d8cc'); b.box(33, 47, 5, 1, 5, '#f0d060'); b.win(51, 38, 9, 13, { frame: WHITE, panes: WHITE, shut: '#e06a50' }); b.door(68, F - 32, 11, 28, { frame: WHITE, col: '#e06a50', d: 2, z: 1, arch: false }); stairs(b, 73, F, 13, 2, '#c8b898', 9);
  flag(b, 14, 0, 16, (i, j, l) => { const u = i, v = Math.abs(j - 3.5); return u < 5 - v * 1.2 ? tones('#d03038')[u < 2 && v < 1 ? 4 : 3] : tones(j % 3 === 1 ? WHITE : COBALT)[3]; }, 14, 8); b.pot(44, F - 5, '#d8d0c0', '#e84a5a');
});

// ---------------------------------------------------------------- Santiago
const moneda = make(192, 108, (b, F) => {   // the long white palace
  const m = ashlar('#e4ddca', 15, 7), T = '#fbf6e6', bay = (x, w, z) => { b.box(x, 34, w, F - 34, z, m); b.box(x - 2, 32, w + 4, 4, z + 7, plain(T, 0.8)); rail(b, x, 24, w, 9, z + 3, T, 4); b.box(x, 66, w, 3, z + 4, plain(T, 0.65)); };
  bay(8, 176, 0); for (let k = 0; k < 10; k++) { const x = 14 + k * 14 + (k > 4 ? 26 : 0); if (k !== 0 && k !== 5) b.box(x - 4, 37, 3, F - 42, 2.5, plain(T, 0.6)); b.win(x + 1, 43, 8, 17, { frame: T, bars: null, panes: '#f0e8d4', lit: hash(k, 6) < 0.3 }); b.box(x - 1, 39, 12, 2, 4, plain(T, 0.8)); b.win(x + 1, 74, 8, 18, { frame: T, bars: '#4a4c58' }); }
  bay(76, 40, 6); pediment(b, 96, 17, 44, 14, 15, T); b.ball(96, 26, 3, 3, 15, GOLD); for (const x of [79, 87, 101, 109]) b.column(x, 37, 4, F - 43, T, 11); b.win(92, 43, 8, 18, { frame: T, z: 6, lit: 1, arch: 1, panes: T }); b.balcony(86, 61, 20, 6, '#4a4c58', { iron: 1 }); b.door(90, F - 29, 12, 26, { frame: T, col: '#4a4450', d: 3, z: 7 }); stairs(b, 96, F, 28, 3, '#d4cbb4', 14); for (const x of [8, 118]) b.box(x, F - 6, 66, 6, 4, ashlar('#b8b0a0', 13, 6));
  flag(b, 96, 1, 17, (i, j, l) => j < 4 ? tones(i < 5 ? (i === 2 && j === 2 ? WHITE : COBALT) : WHITE)[3] : tones('#d03038')[3], 15, 18);
});
const block = make(80, 116, (b, F) => {   // concrete flats, washing on the balconies
  b.box(6, 12, 68, F - 12, 0, panel('#beb49c', 34, 14, 0.4)); b.box(3, 8, 74, 4, 7, plain('#d8ceb4', 0.7)); b.box(28, 1, 16, 8, 4, plain('#a89e8a', 0.5)); b.ball(58, 5, 6, 4, 4, '#8aa0a8'); b.box(12, 0, 1, 9, 4, INKY); b.box(9, 1, 7, 1, 4, INKY); b.box(10, 4, 5, 1, 4, INKY); b.box(33, 14, 14, F - 14, 3, plain('#a86a50', 0.55));
  for (let r = 0; r < 6; r++) { const y = 15 + r * 14; b.win(37, y + 1, 6, 9, { frame: '#d8ceb4', z: 3, lit: hash(r, 5) < 0.4 }); for (const [x, k] of [[8, 0], [50, 1]]) { b.box(x + 1, y, 20, 10, -4, dark); b.win(x + 3, y, 6, 9, { lit: hash(r, k, 3) < 0.35, z: -2 }); b.win(x + 13, y, 6, 9, { lit: hash(r, k, 8) < 0.3, z: -2 }); b.box(x, y + 9, 22, 2, 9, plain('#e4dac0', 0.8)); b.box(x, y + 5, 22, 4, 8, plain((r + k) % 2 ? '#7a9a9c' : '#c89868', 0.6)); if ((r * 2 + k) % 5 === 1) for (let q = 0; q < 4; q++) b.box(x + 3 + q * 4, y + 1, 3, 5, 9, tones(['#f4f0e0', '#d85a50', '#4a78b8', '#e8c050'][q])[3]); if ((r + k * 3) % 5 === 3) b.leaf(x + 2, y + 1, 9, 5, '#e85a70'); } }
  b.box(26, F - 17, 28, 3, 14, plain('#d8ceb4', 0.8)); b.box(32, F - 14, 16, 12, 4, plain('#d8ceb4', 0.5)); b.box(34, F - 13, 12, 13, 1, glow, 1); b.box(40, F - 13, 1, 13, 3, '#4a4458'); b.box(34, F - 7, 12, 1, 3, '#4a4458'); stairs(b, 40, F, 18, 1, '#b8ae98', 11); b.box(6, F - 4, 24, 4, 3, ashlar('#968c7c', 9, 4)); b.box(50, F - 4, 24, 4, 3, ashlar('#968c7c', 9, 4));
});
const bank = make(96, 90, (b, F) => {
  const m = ashlar('#dccca4', 13, 7), T = '#f8ecca'; b.box(7, 26, 82, F - 26, 0, m); b.box(3, 20, 90, 4, 14, plain(T, 0.8)); b.box(6, 24, 84, 6, 9, plain('#e8d8b0', 0.6)); b.box(20, 10, 56, 10, 6, m); b.box(17, 8, 62, 3, 11, plain(T, 0.8)); b.ball(48, 15, 4, 4, 10, GOLD); b.box(47, 12, 1, 7, 12, '#8a6424'); b.box(26, 14, 14, 2, 8, plain(GOLD, 0.6)); b.box(56, 14, 14, 2, 8, plain(GOLD, 0.6));
  b.box(9, 30, 78, F - 36, -2, plain('#b49c74', 0.5)); for (const x of [17, 71]) b.win(x, 38, 9, 24, { frame: T, bars: '#4a4450', lit: 1, z: -1 }); b.door(41, F - 38, 14, 34, { frame: T, col: '#5a4434', d: 4, z: 0 }); for (const x of [9, 28, 61, 80]) b.column(x, 30, 7, F - 36, T, 11); stairs(b, 48, F, 64, 3, '#d0c09c', 12); b.lantern(36, 48); b.lantern(56, 48);
});

// ---------------------------------------------------------------- Brazil: each family builds on the roof below
const morro = (cols, seed, dx) => make(72, 84, (b, F) => {
  const R = brick('#c4694a', 7, 4), cell = (x, y, w, h, z, c, k) => { const raw = c === 0; b.box(x, y, w, h, z, raw ? R : plaster(c, { worn: 0.16, seed: seed + k, under: brick('#b8644a') })); b.box(x - 1, y - 2, w + 2, 3, z + 4, plain('#b8aea0', 0.7)); if (raw) for (const X of [x, x + w - 3]) b.box(X, y, 3, h, z + 1, plain('#a8a098', 0.5)); };
  // top, middle, ground: [x, y, w, h, colour]
  cell(24, 13, 26, 20, -4, cols[0], 1); cell(8, 32, 25, 22, -1, cols[1], 2); cell(32, 31, 30, 23, 0, cols[2], 3); cell(3, 54, 32, F - 54, 4, cols[3], 4); cell(34, 53, 35, F - 53, 5, cols[4], 5);
  b.win(28, 17, 6, 8, { frame: WHITE, z: -4, lit: 1 }); b.box(39, 18, 7, 15, -3, wood('#4a8a9c', 3)); b.win(13, 37, 7, 9, { frame: WHITE, z: -1, shut: '#4a7ab0', lit: seed % 2 }); b.win(37, 37, 7, 9, { frame: WHITE, lit: 1 }); b.win(50, 37, 6, 9, { frame: WHITE, box: '#e84a6a' }); rail(b, 34, 27, 26, 5, 6, '#5a7a88', 3);
  const door = 36 + dx, left = dx < 0; b.door(door - 5, F - 22, 10, 20, { frame: WHITE, col: ['#3a7ab0', '#d0503c', '#3a8a5c'][seed % 3], d: 2, z: left ? 5 : 6, arch: false }); stairs(b, door, F, 13, 1, '#b8aea0', 10); if (left) { b.win(46, 60, 9, 9, { frame: WHITE, z: 5, lit: 1 }); awning(b, 42, 57, 22, 5, 12, '#e0503c', WHITE, 5); b.box(40, F - 10, 24, 3, 11, wood('#a8743f', 5, false)); for (let k = 0; k < 6; k++) b.ball(43 + k * 4, F - 11, 2, 2, 12, ['#f0b030', '#6ab048', '#e05a3c'][k % 3]); } else { b.win(10, 60, 8, 9, { frame: WHITE, z: 4, lit: 1 }); b.win(40, 60, 8, 9, { frame: WHITE, z: 5, bars: '#4a4458' }); b.pot(24, F - 5, TERRA, '#f0c040'); }
  b.box(52, 22, 11, 9, 6, round('#3f78b8')); b.box(51, 20, 13, 3, 8, plain('#6aa0d8', 0.8)); b.box(27, 5, 1, 9, 0, INKY); b.box(24, 6, 7, 1, 0, INKY); b.box(25, 9, 5, 1, 0, INKY); line(b, 4, 45, 9, 45, 2, '#e8dcc0', 1); line(b, 8, 27, 24, 24, -2, '#e8dcc0', 1); [PINK, SUN, WHITE].forEach((c, k) => b.box(10 + k * 5, 27 - k, 4, 5, -1, tones(c)[3])); line(b, 60, 32, 66, 54, 7, '#8a8078', 1); for (let k = 0; k < 3; k++) b.box(64 + (k % 2), 45 + k * 3, 5, 1, 7, plain('#a89c8c', 0.6));
});

export const BUILDINGS = {
  c27_palace: palace, c27_church: church, c27_warehouse: warehouse, c27_finca: finca, c27_hut: hut, c27_school: school, c27_moneda: moneda, c27_block: block, c27_bank: bank,
  c27_morro: morro([TEAL, 0, SUN, PINK, '#f0e4c8'], 1, 26), c27_morro2: morro([0, '#8ac8e0', TERRA, '#f0e4c8', SUN], 2, 26), c27_morro3: morro([SUN, PINK, 0, COBALT, TEAL], 3, -16),
};

// The buildings and big machines of chapter 24, the Second World War and the end of empires.
//   London 1940       brick terraces with taped, blacked-out windows, a bombed house, the radar hut and its mast, a street shelter
//   Stalingrad 1942   a shelled factory, broken walls, flat wagons with machines under canvas, a knocked-out tank, all under snow
//   Pacific 1942      the carrier's tower, parked navy planes, a landing boat, an island bunker
//   Yalta 1945        the white limestone palace in winter, the round table, a memorial stone
//   Delhi 1947        the red sandstone gate of the fort with its row of small marble domes, long barracks, canvas tents, a well
//   Accra 1957        the meeting hall in white concrete, the rally stage, market stalls
// The names are the ones the chapter data asks for, so these stand in for the older, flatter pictures (see paintArt in art.js).
// Every door keeps its old place. Shared tools live in core/facade.js.
import { YARD } from './yard.js';
import { tree } from '../ch17/goods.js';
import { brick, ashlar, plaster, rubble, wood, plain, round, tones, tiles } from '../../core/facade.js';
import { hash, noise, step } from '../../core/land.js';
import { make, line, sack, dark, awning, cloth, heap, merlons, niche, cusped, bulb, smooth } from '../ch15/buildings.js';
import { slate, gable, stack, drum, barrel } from '../ch11/buildings.js';
import { stairs, rail, flag, tent, union } from '../ch18/buildings.js';

const WHITE = '#efe9da', IRON = '#3a3c48', STEEL = '#76828e', SAND = '#a8966c', CREAM = '#f0e6cc', SNOW = '#e8eef6';
// ---- tools of this chapter
const bags = (b, x, y, w, rows, z = 6, hex = SAND, gap) => { for (let r = 0; r < rows; r++) for (let X = x + (r % 2) * 5; X + 9 <= x + w; X += 10) { if (gap && X + 9 > gap[0] && X < gap[1]) continue; const Y = y - 5 - r * 5; b.fill(X, Y, 11, 6, z + (r % 2) * 0.6, (px, py, i, j) => step(tones(hex), 0.86 - j / 8 + (hash(X, Y, 3) - 0.5) * 0.3 - (i > 8 ? 0.2 : 0) + (hash(px, py, 4) - 0.5) * 0.14, px, py), (i, j) => !((i === 0 || i === 10) && (j === 0 || j === 5))); } };
const snow = (b, x, y, w, z, h = 3, s = 1) => b.fill(x, y - h, w, h + 3, z + 1.4, plain(SNOW, 0.85), (i, j) => { const t = noise(i + x, s * 9, 9, s) * h * 1.2; return j >= h - t && j < h + noise(i + x, s * 5, 4, s + 2) * 3; });
const wheel = (b, cx, cy, r, z, hex = '#4a4a54') => { b.ball(cx, cy, r, r, z, '#2c2a32'); b.ball(cx, cy, r - 1.6, r - 1.6, z + 1, hex); b.box(cx - 0.5, cy - 0.5, 1, 1, z + 2, '#b0b0b8'); };
const broken = (top, s, k = 12) => (i, j) => j >= top + (noise(i, s * 7, 17, s) - 0.3) * k * 1.4 + (hash(i >> 2, 2, s) - 0.5) * 5;   // the torn top of a wall
const soot = m => (X, Y, i, j, w, h) => { const c = m(X, Y, i, j, w, h), k = noise(X, Y * 0.6, 19, 13); return k > 0.56 ? c.map(v => v * (1 - Math.min(0.4, (k - 0.56) * 2.4))) : c; };
const metal = (hex, s = 11, r = 9) => (X, Y, i, j, w, h) => { const t = tones(hex); return i % s === s - 1 || j % r === r - 1 ? t[1] : step(t, 0.66 - i / w * 0.22 + (noise(X, Y, 8, 5) - 0.5) * 0.34 + (j % r === 0 ? 0.12 : 0), X, Y); };
const debris = (b, x, y, w, h, n, cols, s = 1) => { for (let k = 0; k < n; k++) { const u = hash(k, 1, s), v = hash(k, 2, s) ** 0.7, W = 3 + hash(k, 4, s) * 6; b.box(x + u * (w - W), y + v * h * (0.5 + Math.abs(u - 0.5)) + h * (0.5 - Math.abs(u - 0.5)) * 0.2, W, 2 + hash(k, 5, s) * 3, 4 + v * 7, plain(cols[k % cols.length], 0.35 + hash(k, 6, s) * 0.5)); } };
const taped = (b, x, y, w, h, o = {}) => { b.win(x, y, w, h, { frame: WHITE, panes: '#b8b4a8', ...o }); line(b, x, y + 1, x + w - 1, y + h - 2, (o.z || 0) + 0.6, '#d8cfb4'); line(b, x + w - 1, y + 1, x, y + h - 2, (o.z || 0) + 0.6, '#d8cfb4'); };

// ---------------------------------------------------------------- London
const terrace = o => make(176, 106, (b, F) => {   // three brick houses in a row. The middle door is the one you use
  const m = soot(brick(o.wall, 6, 4)), T = WHITE;
  for (const x of [28, 84, 140]) stack(b, x, 7, 14, 26, 5, brick('#7a4438', 5, 3), '#8a7c70', 3);
  b.box(6, 34, 164, F - 34, 0, m); b.roof(2, 16, 172, 18, o.tile, { peak: 0.02, z: 9, mat: slate(o.tile) });
  for (const x of [0, 58, 114, 170]) { b.box(x, 13, 5, 23, 12, brick('#7a4438', 5, 3)); b.box(x - 1, 11, 7, 3, 13, plain('#a89c8c', 0.6)); } b.box(4, 36, 168, 2, 6, plain(IRON, 0.6));
  for (let k = 0; k < 3; k++) {
    const x = 8 + k * 54, col = o.doors[k];
    taped(b, x + 9, 43, 10, 15, { lit: k === 1 }); taped(b, x + 35, 43, 10, 15); if (k !== 1) for (const X of [x + 9, x + 35]) b.box(X, 43, 10, k ? 7 : 11, -2.6, plain('#24222c', 0.5));
    b.box(x + 53, 38, 2, F - 38, 4, round('#4a4a52')); b.box(x, 64, 53, 2, 2.5, plain(T, 0.5));
    if (o.shop && k === 1) { b.box(x + 2, F - 33, 29, 28, 3, wood('#3c5a4c', 4)); b.box(x + 5, F - 24, 23, 15, -2, dark); for (let q = 0; q < 6; q++) b.box(x + 6 + q * 3.6, F - 13 - (q % 2) * 2, 3, 4 + (q % 2) * 2, -1, plain(['#c8a050', '#b8b4a8', '#a04a3a'][q % 3], 0.6)); b.box(x + 16, F - 24, 1, 15, 1, '#3c5a4c'); awning(b, x + 1, F - 33, 31, 8, 9, '#6a7a5a', '#c8bfa4', 4); }
    else { b.box(x + 4, F - 31, 22, 27, 6, m); b.box(x + 3, F - 34, 24, 4, 9, plain(T, 0.6)); taped(b, x + 8, F - 27, 5, 14, { z: 6 }); taped(b, x + 17, F - 27, 5, 14, { z: 6 }); b.box(x + 3, F - 6, 24, 6, 7, ashlar('#8a8478', 9, 5)); }
    b.box(x + 32, F - 32, 20, 4, 8, plain(T, 0.7)); b.door(x + 36, F - 25, 12, 23, { frame: '#cbc3ae', col, d: 3, arch: k === 1 && !o.shop ? undefined : false }); b.box(x + 38, F - 22, 8, 4, 1, plain('#6a7484', 0.5)); stairs(b, x + 42, F, 16, 2, '#b0aaa0', 9);
  }
  bags(b, 61, F, 31, 1, 11);
});
const ruin = make(144, 84, (b, F) => {   // a bombed house: one wall still stands, with its fireplaces and wallpaper
  const m = soot(brick('#8a4c3c', 6, 4));
  b.fill(10, 8, 46, F - 8, 0, m, broken(4, 3, 13)); b.fill(56, 34, 40, F - 34, -8, (X, Y, i, j) => step(tones(j < 22 ? '#6f8a80' : '#a08a6a'), 0.4 + (noise(X, Y, 9, 4) - 0.5) * 0.6 + ((i % 7 === 3) ? 0.12 : 0), X, Y), broken(4, 6, 18)); b.fill(96, 28, 38, F - 28, 0, m, broken(5, 8, 16));
  b.win(20, 26, 11, 16, { frame: WHITE }); b.win(38, 28, 11, 14, { frame: WHITE }); b.win(108, 46, 11, 14, { frame: WHITE }); b.win(21, 54, 10, 14, { frame: WHITE });
  b.box(70, 50, 14, 14, -4, plain('#cbc3ae', 0.6)); b.box(73, 53, 8, 11, -7, dark); b.box(68, 48, 18, 3, -2, plain(WHITE, 0.6));   // an upstairs fireplace hangs in the air
  for (const [x, y, u, v] of [[54, 47, 98, 58], [58, 40, 80, 66], [92, 36, 66, 72], [44, 62, 86, 70]]) line(b, x, y, u, v, 6, '#6a4c36', 3);
  heap(b, 74, F, 24, '#7a5a4e', 5); debris(b, 6, F - 30, 132, 28, 130, ['#8a4c3c', '#6e6a64', '#a0604a', '#54505a', '#9a8a78'], 5); for (const [x, y] of [[36, F - 8], [104, F - 11]]) { b.box(x, y, 13, 6, 14, wood('#5a4432', 3)); } b.box(118, F - 13, 9, 11, 13, plain('#50685c', 0.5)); b.box(119, F - 12, 7, 1, 14, '#c8c0a8');
  b.ball(74, F - 9, 5, 3, 16, '#c8542a'); b.ball(74, F - 9, 2.5, 1.6, 17, '#f0a050');
});
const shelter = make(112, 62, (b, F) => {   // corrugated iron, earth and sandbags. The door is a dark hole with one lamp
  b.fill(12, 10, 88, F - 10, 2, (X, Y, i, j) => { const q = i % 5; return step(tones('#6c756e'), [0.4, 0.8, 0.95, 0.6, 0.2][q] - Math.abs(i - 30) / 130 + (noise(X, Y, 7, 3) - 0.5) * 0.3, X, Y); }, (i, j) => { const u = (i - 43.5) / 44, v = 1 - j / (F - 10); return u * u + v * v <= 1 ? (1 - v) * 4 : false; });
  for (let k = 0; k < 40; k++) { const u = (hash(k, 1, 4) - 0.5) * 1.5, X = 56 + u * 44, Y = 10 + (1 - Math.sqrt(1 - u * u)) * (F - 10) + hash(k, 2, 4) * 6; b.leaf(X - 4, Y - 3, 8, 6, null, k); }
  b.box(40, 22, 32, F - 22, 7, wood('#5c4a38', 5)); b.box(37, 19, 38, 5, 10, plain('#6e5a44', 0.6)); b.box(46, 28, 20, F - 28, -3, dark); for (let k = 0; k < 3; k++) b.box(46, F - 9 + k * 3, 20, 2, 1 + k * 2, plain('#8a7c6c', 0.6)); b.lantern(52, 28);
  b.box(42, 8, 28, 10, 12, plain(WHITE, 0.7)); b.box(44, 10, 24, 6, 13, plain('#a8322c', 0.6)); b.box(51, 12, 10, 2, 14, WHITE);
  bags(b, 1, F, 42, 5, 11); bags(b, 69, F, 42, 5, 11); bags(b, 8, F - 25, 26, 1, 10); bags(b, 78, F - 25, 26, 1, 10);
});
const radar = make(80, 108, (b, F) => {   // a wooden hut, and the lattice mast that listens for planes
  const t = '#8a90a0'; for (const [x, u] of [[58, 48], [70, 60]]) line(b, x + (x < 60 ? -4 : 4), F - 6, u + (x < 60 ? 3 : -1), 12, 0, t, 2); for (let k = 0; k < 9; k++) { const y = 18 + k * 9, w = 6 + k * 1.2; line(b, 55 - w / 1.4, y + 8, 56 + w / 1.4, y, -1, '#6a7080', 1); line(b, 56 + w / 1.4, y + 8, 55 - w / 1.4, y, -1, '#6a7080', 1); b.box(55 - w / 1.4, y, w * 1.45, 1, 1, t); }
  for (const y of [8, 20]) { b.box(34, y, 44, 2, 4, plain('#a8b0c0', 0.7)); for (let x = 35; x < 78; x += 6) b.box(x, y - 4, 1, 10, 5, '#c0c8d4'); } b.box(54, 2, 3, 14, 3, round('#a8b0c0'));
  b.box(5, 62, 58, F - 62, 6, wood('#5e6c4c', 5)); for (const x of [5, 60]) b.box(x, 62, 3, F - 62, 8, plain('#6e7c5a', 0.6)); b.roof(1, 48, 66, 14, '#3e4450', { peak: 0.05, z: 13, mat: slate('#3e4450', 8, 5) });
  b.win(11, 71, 15, 12, { z: 6, frame: '#8a9470' }); b.ball(18.5, 77, 4.5, 4.5, 4, '#2c7a50'); b.box(18, 73, 1, 5, 5, '#a0f0c0'); b.door(34, F - 27, 13, 26, { frame: '#8a9470', col: '#4c4636', arch: false, d: 2, z: 6 }); b.box(33, F - 32, 16, 3, 12, plain('#8a9470', 0.7)); stairs(b, 40.5, F, 14, 2, '#8a7c6c', 13);
  line(b, 60, 66, 68, 56, 9, '#22242c', 1); b.box(64, F - 14, 13, 14, 9, metal('#5a6470', 7, 7)); b.box(66, F - 11, 4, 3, 10, '#b8c0c8'); bags(b, 3, F, 27, 2, 13);
});
const light = make(48, 56, (b, F) => {
  b.box(20, F - 24, 10, 14, 6, metal('#4a505c', 9, 6)); b.box(8, F - 34, 3, 16, 7, round('#5a6270')); b.box(38, F - 34, 3, 16, 7, round('#5a6270')); b.box(8, F - 19, 33, 3, 8, plain('#5a6270', 0.6));
  b.fill(10, 12, 29, 26, 8, metal('#6a7280', 40, 6), (i, j) => { const e = j < 3 ? 1 : (j - 3) * 0.32; return i >= e && i < 29 - e; }); b.ball(24.5, 12, 15, 6.5, 12, '#8a92a0'); b.ball(24.5, 11.5, 12.5, 5, 13, '#fff0c0'); b.ball(23, 10.5, 7, 2.8, 14, '#fffdf0'); b.box(24, 6, 1, 11, 15, '#a8a898');
  bags(b, 1, F, 46, 3, 13); b.box(1, F - 27, 5, 8, 5, metal('#4a505c', 6, 5));
});

// ---------------------------------------------------------------- Stalingrad
const factory = make(208, 126, (b, F) => {   // a shelled works: saw-tooth roofs with the glass gone, one stack cut short
  const m = soot(brick('#8e5c48', 6, 4)), T = '#a89484';
  for (const [x, y, cut] of [[26, 2, 0], [58, 26, 1], [166, 6, 0]]) { b.fill(x, y, 15, 60, -4, (X, Y, i, j) => round('#8a4e3e')(X, Y, i, j, 15, 60).map(v => v * (Y % 4 === 3 ? 0.78 : 1)), cut ? broken(3, 5, 12) : null); if (!cut) { b.box(x - 2, y, 19, 4, -2, plain('#5a4a4c', 0.6)); snow(b, x - 2, y + 1, 19, -2); } for (const q of [14, 30]) b.box(x - 1, y + q, 17, 2, -2, plain('#5a4a4c', 0.5)); }
  for (let k = 0; k < 6; k++) { if (k === 3) continue; const x = 10 + k * 31.5; b.fill(x, 36, 32, 20, 2, (X, Y, i, j) => i < 9 ? tones(j % 6 === 5 || i % 4 === 3 ? '#6a7078' : '#2c303c')[j % 6 === 5 ? 3 : 1] : slate('#626a74', 7, 5)(X, Y, i, j), (i, j) => i < 9 ? j >= 20 - i * 2.2 : j >= (i - 9) * 0.78); b.fill(x + 7, 33, 25, 22, 4, plain(SNOW, 0.85), (i, j) => { const q = j - i * 0.78; return i < 24 && q >= 0.5 && q < 3.5 + noise(i, k, 5, 3) * 3; }); }
  b.fill(8, 54, 192, F - 54, 0, m, (i, j) => { const u = Math.abs(i - 112) / 22; return u > 1 || j > (1 - u * u) * 24 + hash(i >> 2, 3, 4) * 6; });
  b.box(8, 54, 84, 3, 4, plain(T, 0.6)); b.box(142, 54, 58, 3, 4, plain(T, 0.6)); snow(b, 8, 55, 84, 5, 3, 2); snow(b, 142, 55, 58, 5, 3, 4);
  for (let x = 98; x < 140; x += 7) line(b, x, 78, x + (hash(x, 1) - 0.5) * 14, 44 + hash(x, 2) * 20, -5, '#5a4a48', 2); line(b, 94, 62, 146, 74, -4, '#6a5a58', 3);
  for (let k = 0; k < 9; k++) { const x = 13 + k * 20.6, y = 64; b.box(x - 5, 57, 3, F - 57, k > 3 && k < 6 ? -9 : 3, m); if (k < 4 || k > 6) { b.win(x, y, 12, 17, { frame: T, panes: '#6a6a74', arch: 1 }); if (hash(k, 3) > 0.5) b.fill(x, y + 4, 6, 8, -3, plain('#7a90a4', 0.6), (i, j) => i + j < 8); snow(b, x - 2, y + 18, 16, 4, 2, k + 1); } if (k !== 4 && k !== 5) { b.win(x, 92, 12, 15, { frame: T, panes: '#6a6a74' }); snow(b, x - 2, 108, 16, 4, 2, k + 9); } }
  b.arch(88, F - 38, 34, 38, 3, plain(T, 0.5)); b.arch(91, F - 34, 28, 34, -8, dark); b.fill(91, F - 30, 12, 30, -3, wood('#5a5448', 4), (i, j) => i < 12 - j * 0.12); line(b, 106, F - 26, 118, F - 3, 2, '#5a5448', 3);
  for (const [x, y, r] of [[60, 86, 6], [152, 96, 7], [182, 70, 5]]) { b.ball(x, y, r + 1.5, r, 1, '#6a4a40'); b.fill(x - r, y - r, r * 2, r * 2, -7, dark, (i, j) => Math.hypot(i - r + 0.5, j - r + 0.5) < r - 1 + hash(i, j, 3) * 1.4); }
  debris(b, 70, F - 14, 80, 13, 46, ['#8e5c48', '#6e6a6c', '#a87058', '#5a5460'], 7); for (const [x, w, s] of [[4, 60, 2], [140, 64, 5], [92, 40, 8]]) snow(b, x, F - 1, w, 12, 5, s);
});
const ruinwall = make(112, 52, (b, F) => {
  const m = soot(plaster('#b49c84', { worn: 0.62, seed: 4, under: brick('#8e5c48', 6, 4) })); b.fill(5, 5, 102, F - 5, 0, m, broken(5, 9, 13)); b.fill(5, 5, 102, F - 5, 3, plain(SNOW, 0.85), (i, j) => { const f = broken(5, 9, 13); return f(i, j) && !f(i, j - 3); });
  for (const x of [16, 38, 66, 88]) { b.win(x, 21, 11, 14, { frame: '#a89484' }); snow(b, x - 2, 36, 15, 4, 2, x); } b.fill(16, 22, 11, 10, -2, wood('#5a4a3c', 5, false), (i, j) => j < 4 || j > 6); line(b, 66, 22, 77, 34, -2, '#5a4838', 2); line(b, 53, 40, 72, 16, 6, '#5a4032', 3); line(b, 28, 8, 46, 30, 5, '#5a4032', 2);
  debris(b, 3, F - 13, 106, 12, 46, ['#8e5c48', '#6e6a6c', '#a87058', '#b49c84'], 3); snow(b, 1, F - 1, 52, 12, 4, 3); snow(b, 62, F - 1, 48, 12, 4, 7);
});
const train = make(176, 64, (b, F) => {   // flat wagons, with whole machines roped under canvas
  for (let k = 0; k < 3; k++) {
    const x = 5 + k * 57; if (k) { b.box(x - 7, F - 14, 9, 3, 3, plain(IRON, 0.6)); b.ball(x - 2.5, F - 12.5, 2, 3, 5, '#5a5a66'); }
    b.box(x, F - 18, 52, 4, 9, wood('#6e5a48', 9, false)); b.box(x, F - 14, 52, 5, 6, metal('#4c4a52', 13, 6)); for (const q of [2, 17, 33, 48]) b.box(x + q, F - 28, 2, 11, 9, plain('#7a6650', 0.6));
    if (k === 1) { b.box(x + 5, F - 40, 42, 22, 3, wood('#7e6850', 5, false)); for (const q of [5, 25, 44]) b.box(x + q, F - 41, 3, 23, 5, plain('#94795a', 0.6)); line(b, x + 8, F - 21, x + 26, F - 39, 5, '#94795a', 2); line(b, x + 28, F - 21, x + 45, F - 39, 5, '#94795a', 2); snow(b, x + 4, F - 40, 44, 6, 4, 5); }
    else { const h = k ? 32 : 36; b.fill(x + 3, F - 18 - h, 46, h, 4, (X, Y, i, j) => step(tones('#78806c'), 0.86 - i / 70 - Math.abs(Math.sin(i / 4 + j / 11)) * 0.34 + (hash(X, Y, 3) - 0.5) * 0.12, X, Y), (i, j) => { const e = k ? Math.max(0, 12 - j) * (i > 23 ? 1.5 : 0.7) : j < 14 ? (i < 15 ? 14 - j * 0.2 : i > 33 ? 99 : 0) : 0; return (e === 99 ? j >= 13 : i >= e && i < 46 - (k ? e : 0)) ? Math.sin(i / 46 * 3.1) * 4 : false; }); for (const q of [12, 26, 40]) b.box(x + q, F - 34, 1, 16, 9, '#b8a888'); b.box(x + 3, F - 27, 46, 1, 9.5, '#b8a888'); snow(b, x + (k ? 14 : 16), F - 17 - h, k ? 20 : 18, 8, 4, 3 + k); }
    for (const q of [9, 19, 33, 43]) wheel(b, x + q, F - 5, 5, 7); b.box(x + 7, F - 9, 14, 3, 11, plain('#5a5862', 0.6)); b.box(x + 31, F - 9, 14, 3, 11, plain('#5a5862', 0.6)); snow(b, x, F - 17, 52, 10, 2, k + 1);
  }
});
const tank = make(80, 48, (b, F) => {   // knocked out: hatch open, one track thrown, soot over the engine
  const G = '#66745a'; b.fill(4, F - 16, 72, 14, 7, metal('#4a4842', 5, 20), (i, j) => { const u = Math.min(i, 71 - i); return j < 7 ? u >= (7 - j) * 0.9 : u >= (j - 7) * 0.9; }); for (let k = 0; k < 5; k++) wheel(b, 14 + k * 13, F - 8, 5.5, 10, '#6e7262'); for (let k = 0; k < 6; k++) b.box(60 + k * 3.4, F - 3 + (k % 2), 3, 2, 13, plain('#4a4842', 0.6));
  b.fill(6, F - 27, 68, 12, 5, soot(metal(G, 17, 13)), (i, j) => i >= (11 - j) * 1.5 && i < 68 - (11 - j) * 0.8); b.box(5, F - 17, 70, 2, 10, plain('#78866a', 0.6));
  b.fill(24, F - 40, 30, 14, 9, metal(G, 15, 14), (i, j) => i >= (13 - j) * 0.55 && i < 30 - (13 - j) * 0.7 ? 2 : false); b.box(50, F - 36, 27, 4, 8, round('#5c6a50', false)); b.box(52, F - 37, 6, 6, 9, plain('#5c6a50', 0.6)); b.box(75, F - 37, 3, 6, 9, plain('#4a5240', 0.6)); b.fill(29, F - 45, 9, 6, 7, plain('#4c5842', 0.5), (i, j) => i > 1 || j > 2); b.box(33, F - 41, 11, 2, 11, '#201c26');
  for (const [i, j] of [[2, 0], [0, 1], [1, 1], [2, 1], [3, 1], [4, 1], [1, 2], [2, 2], [3, 2], [1, 3], [3, 3]]) b.box(37 + i, F - 34 + j, 1, 1, 13, '#c83a34'); b.ball(18, F - 22, 6, 3, 9, '#2c2830'); for (const [x, y] of [[12, F - 24], [20, F - 26]]) b.box(x, y, 7, 2, 10, '#2c2830');
  snow(b, 40, F - 39, 12, 11, 2, 3); snow(b, 54, F - 26, 18, 7, 2, 5); snow(b, 0, F - 1, 44, 14, 3, 7);
});

// ---------------------------------------------------------------- the Pacific
const island = make(80, 134, (b, F) => {   // the tower of an aircraft carrier: steel plates, bridge, funnel, radar mast
  const G = '#7c8a98'; b.box(39, 2, 3, 46, 0, round('#8e9aa8')); b.box(24, 18, 33, 2, 2, plain('#8e9aa8', 0.7)); b.box(30, 30, 21, 2, 2, plain('#8e9aa8', 0.7)); line(b, 40, 6, 24, 18, 0, '#6a7684', 1); line(b, 41, 6, 56, 18, 0, '#6a7684', 1);
  b.fill(27, 5, 26, 11, 4, (X, Y, i, j) => i % 3 === 0 || j % 3 === 0 ? tones('#a8b4c0')[3] : null, (i, j) => Math.hypot((i - 12.5) / 13, (j - 5) / 5.6) <= 1); for (const x of [25, 55]) b.box(x, 12, 1, 7, 3, '#a8b4c0');
  b.box(50, 40, 20, 34, 1, metal('#6c7a88', 10, 8)); b.box(48, 38, 24, 4, 4, plain('#4a505c', 0.6)); b.box(52, 36, 16, 3, 2, '#2c2c36');
  b.box(16, 48, 36, 26, 5, metal(G, 12, 10)); b.box(13, 58, 42, 8, 9, plain('#1e2a38', 0.6)); for (let x = 15; x < 54; x += 6) { b.box(x, 58, 1, 8, 10, '#8e9aa8'); b.box(x + 2, 59, 2, 3, 9.5, '#8ab4c8'); } b.box(12, 55, 44, 3, 11, plain('#9aa8b4', 0.7)); b.box(12, 66, 44, 2, 11, plain('#9aa8b4', 0.6)); rail(b, 14, 41, 38, 8, 6, '#a8b4c0', 5);
  b.box(8, 76, 64, F - 76, 3, metal(G, 13, 11)); b.box(5, 74, 70, 3, 9, plain('#9aa8b4', 0.7)); rail(b, 6, 67, 9, 7, 8, '#a8b4c0', 4); rail(b, 56, 67, 18, 7, 8, '#a8b4c0', 4);
  for (const x of [14, 25, 56, 65]) for (const y of [84, 100]) { b.ball(x, y, 3.6, 3.6, 5, '#a0aeba'); b.ball(x, y, 2.2, 2.2, 6, '#1e2a38'); b.box(x - 1, y - 1, 1, 1, 8, '#9ad0e0'); }
  b.box(33, 86, 14, 3, 6, plain('#a0aeba', 0.7)); b.fill(34, F - 26, 12, 25, -1, metal('#5c6876', 20, 12)); b.ball(43, F - 14, 1.6, 1.6, 3, '#c8d0d8'); b.box(34, 78, 12, 8, 3.6, plain(WHITE, 0.7)); b.box(37, 79, 2, 6, 5, '#2a3444'); b.box(41, 79, 2, 6, 5, '#2a3444');   // the ship's number
  for (let y = 78; y < F - 2; y += 4) b.box(51, y, 4, 1, 6, '#b8c4ce'); for (const x of [50, 55]) b.box(x, 76, 1, F - 78, 6, '#b8c4ce'); b.box(9, F - 18, 9, 15, 8, round('#8a3a34')); b.box(60, F - 17, 11, 14, 8, metal('#5a6874', 6, 6)); b.box(6, F - 3, 68, 3, 8, plain('#4c5662', 0.6));
});
const plane = make(80, 58, (b, F) => {   // a navy plane parked on the deck, looked down on from in front of its tail
  const B = '#4e6c8c', L = '#6c8aa8'; b.fill(6, 26, 74, 16, -30, plain('#3a3440', 0.4), (i, j) => { const u = Math.abs(i - 36) / 37; return j > 3 + u * 3 && j < 15 - u * 6; });
  b.fill(2, 15, 76, 19, 1, (X, Y, i, j) => { const t = tones(B), u = Math.abs(i - 37.5); return j > 12 - u * 0.05 && u > 7 ? tones(L)[i % 9 === 8 ? 0 : 2] : u % 11 < 1 ? t[1] : step(t, 0.95 - j / 17 - i / 260 + (noise(X, Y, 7, 4) - 0.5) * 0.24, X, Y); }, (i, j) => { const u = Math.abs(i - 37.5) / 38; return j >= u * u * 4 && j <= 18 - u * 9 ? (1 - u) * 3 : false; });
  for (const cx of [15, 65]) { b.ball(cx, 22, 5, 5, 3, '#f0ece0'); b.ball(cx, 22, 4, 4, 3.4, '#2c4a86'); for (const [i, j] of [[0, -3], [-1, -1], [0, -1], [1, -1], [-3, -1], [3, -1], [-2, 0], [-1, 0], [0, 0], [1, 0], [2, 0], [-1, 1], [0, 1], [1, 1], [-2, 2], [2, 2]]) b.box(cx + i, 22 + j, 1, 1, 6, '#f4f0e4'); }
  b.fill(25, 43, 30, 9, 3, plain(B, 0.66), (i, j) => { const u = Math.abs(i - 14.5) / 15; return j >= u * u * 3 && j <= 8 - u * 3; }); b.box(25, 48, 30, 1, 5, '#2e4258');
  b.fill(35, 7, 10, F - 9, 4, (X, Y, i, j, w) => step(tones(B), 1 - Math.abs(i / w - 0.3) * 1.2 + (j % 9 === 8 ? -0.2 : 0), X, Y), (i, j) => { const u = Math.abs(i - 4.5), w = j < 24 ? 5 : 5 - (j - 24) * 0.17; return u <= w ? 6 - u * 0.8 : false; }); b.box(39, 40, 2, F - 41, 13, plain('#7a98b4', 0.8));
  b.ball(40, 8, 6.5, 6, 9, '#5a6470'); b.ball(40, 7, 4, 3.6, 11, '#3a3a46'); b.box(21, 3, 38, 2, 14, plain('#3a3640', 0.6)); b.box(21, 3, 3, 2, 15, '#d8b050'); b.box(56, 3, 3, 2, 15, '#d8b050'); b.ball(40, 4, 2.4, 2.4, 16, '#b0b4bc');
  b.fill(36.5, 18, 7, 18, 11, (X, Y, i, j) => j % 5 === 4 ? tones('#c8d4dc')[3] : step(tones('#5a9ab0'), 0.95 - i / 9, X, Y), (i, j) => Math.hypot((i - 3) / 3.6, (j - 8.5) / 9) <= 1); for (const x of [26, 53]) b.box(x, 32, 2, 4, 2, '#2c2a32');
});
const bunker = make(112, 50, (b, F) => {
  const m = (X, Y, i, j) => { const c = step(tones('#8a8a78'), 0.7 - i / 260 + (noise(X, Y, 11, 3) - 0.5) * 0.6 - (j % 9 === 8 ? 0.24 : 0), X, Y); return noise(X * 0.8, Y * 0.3, 6, 7) > 0.68 ? c.map(v => v * 0.82) : c; };
  b.fill(8, 14, 96, 14, 9, m, (i, j) => { const u = Math.min(i, 95 - i); return u >= (13 - j) * 0.9; }); b.box(4, 25, 104, 4, 12, plain('#a0a08a', 0.6)); b.fill(5, 29, 102, F - 29, 3, m, (i, j) => { const u = Math.min(i, 101 - i); return u >= 0 && j < 40; });
  b.box(26, 30, 60, 10, 6, plain('#a0a08a', 0.55)); b.box(30, 32, 52, 6, -8, dark); b.box(53, 33, 6, 4, -2, '#3a3a44'); b.box(56, 35, 26, 2, 10, round('#4a4a54', false)); b.box(80, 34, 4, 4, 11, '#3a3a44');
  for (const x of [5, 92]) b.fill(x, 27, 15, F - 27, 6, m, (i, j) => (x < 50 ? i : 14 - i) >= 8 - j * 0.6); for (const [x, y, r] of [[22, 42, 3], [94, 34, 4], [70, 43, 2.4]]) b.fill(x - r, y - r, r * 2, r * 2, -1, dark, (i, j) => Math.hypot(i - r + 0.5, j - r + 0.5) < r);
  for (let k = 0; k < 15; k++) { const x = 9 + hash(k, 1, 3) * 88; b.leaf(x, 8 + hash(k, 2, 3) * 7 + Math.max(0, 14 - Math.min(x - 8, 100 - x)) * 0.5, 13, 8, null, k + 2); } for (const [x, l] of [[18, 14], [44, 7], [88, 11], [99, 15]]) b.leaf(x, 25, 5, l, null, x); for (const x of [2, 14, 90, 101]) b.leaf(x, F - 7, 11, 8, null, x);
  bags(b, 30, F, 52, 1, 13); 
});
const craft = make(80, 46, (b, F) => {   // a landing boat: flat bow that drops, high sides, the wheel at the back
  const G = '#66786a'; b.fill(3, 17, 70, F - 17, 3, (X, Y, i, j) => j > 20 ? step(tones('#7a4438'), 0.6 - i / 160, X, Y) : wood(G, 5, false)(X, Y, i, j), (i, j) => i >= Math.max(0, (j - 12)) * 0.9 && i < 70 - Math.max(0, j - 17) * 0.6 ? 2 : false); b.box(2, 15, 70, 3, 8, plain('#8a9a88', 0.7)); b.box(9, 11, 58, 4, -6, plain('#3a4440', 0.4));
  b.fill(66, 9, 9, F - 11, 7, metal('#7a8a80', 5, 6), (i, j) => i >= 2 - j / 14 && i < 9 - Math.max(0, j - 24) * 0.8); for (const y of [15, 24]) b.box(65, y, 10, 2, 10, plain('#98a898', 0.7)); line(b, 58, 15, 67, 10, 9, '#c0c8c0', 1);
  b.box(7, 8, 13, 9, 5, metal('#7a8a80', 6, 5)); b.box(9, 9, 9, 3, 2, '#1e2a38'); b.box(12, 0, 1, 9, 4, '#a8b0a8'); b.fill(13, 0, 8, 5, 4, (X, Y, i, j) => tones(i < 4 && j < 3 ? '#2c4a86' : j % 2 ? '#c8443c' : '#f0ece0')[3]);
  for (const x of [28, 37, 46, 55]) { b.ball(x, 11, 4, 4, 1, '#5c6a4c'); b.box(x - 4, 12, 8, 1, 3, '#48543c'); } b.box(26, 21, 20, 9, 5, plain('#e0dccc', 0.6)); for (const x of [29, 34, 40]) b.box(x, 23, 3, 5, 7, '#3a4048'); for (const x of [18, 50, 60]) b.ball(x, 24, 3.4, 3.4, 8, '#34303a');
  b.fill(1, F - 6, 78, 7, 12, (X, Y, i, j) => tones(Math.sin(i / 2.7 + j) > 0.2 ? '#dcecf0' : '#6c9cb4')[3], (i, j) => j >= 2 + Math.sin(i / 3.4) * 1.6 && j < 5 + Math.sin(i / 2.2));
});

// ---------------------------------------------------------------- Yalta
const LIMEST = '#e6e2dc', palace = make(272, 142, (b, F) => {   // white limestone, arcades, a square tower at one side, blue slate, a little snow
  const m = ashlar(LIMEST, 14, 7), T = '#fbf8f2', R = '#66788c';
  b.box(218, 8, 32, 60, -2, m); b.roof(214, 1, 40, 9, R, { peak: 0.26, z: 8, mat: slate(R) }); b.box(216, 12, 36, 3, 4, plain(T, 0.7)); for (const x of [222, 232, 242]) b.win(x - 1, 19, 6, 15, { arch: 1, frame: T, z: -2 });
  for (const x of [34, 70, 176, 204]) stack(b, x, 22, 9, 18, 2, m, '#c8c0b8', 2);
  b.box(12, 52, 248, F - 52, 0, m); b.roof(6, 32, 260, 15, R, { peak: 0.03, z: 10, mat: slate(R) }); b.trim(8, 49, 256, T, 4, 7); rail(b, 10, 45, 252, 6, 9, T, 5); for (let x = 12; x < 260; x += 6) b.box(x, 54, 3, 2, 5, plain(T, 0.6));
  b.quoins(12, 60, F - 66, T); b.quoins(260, 60, F - 66, T, 1); b.trim(10, 93, 252, T, 3, 5);
  for (let k = 0; k < 12; k++) { const x = 20 + k * 20.4; if (x > 96 && x < 166) continue; b.win(x, 62, 9, 22, { arch: 1, frame: T, panes: '#d8dce0', lit: k % 5 === 1 }); b.box(x - 3, 88, 15, 3, 6, plain(T, 0.7)); for (let q = 0; q < 5; q++) b.box(x - 2 + q * 3, 82, 1, 6, 6, '#5a5c68'); b.box(x - 3, 81, 15, 1, 7, '#5a5c68'); b.win(x, 103, 9, 20, { arch: 1, frame: T, panes: '#d8dce0' }); }
  b.box(94, 30, 84, F - 30, 5, m); b.trim(90, 27, 92, T, 4, 13); rail(b, 92, 20, 88, 8, 12, T, 5); b.box(118, 14, 36, 14, 10, plain(T, 0.65)); b.shield(136, 17, '#5a7494', '#e8e0c8'); for (const x of [92, 176]) { b.box(x, 17, 4, 11, 14, plain(T, 0.7)); b.ball(x + 2, 15, 3, 3, 15, T); }
  for (let k = 0; k < 5; k++) { const x = 101 + k * 15; b.win(x, 40, 9, 22, { arch: 1, frame: T, panes: '#d8dce0', z: 5, lit: k === 2 }); } b.balcony(98, 65, 76, 9, T, {}); 
  for (let k = 0; k < 3; k++) { const x = 100 + k * 25; b.arch(x - 1, 84, 23, F - 84, 7, plain(T, 0.6)); b.arch(x + 2, 88, 17, F - 88, -5, dark); } for (const x of [97, 122, 147, 170]) { b.column(x, 95, 5, F - 100, T, 11); b.box(x - 1, F - 6, 7, 6, 12, plain('#cfc8c0', 0.6)); }
  b.door(129, F - 29, 14, 28, { frame: T, col: '#70482e', d: 1, z: 0 }); stairs(b, 136, F, 58, 3, '#dcd8d2', 13);
  for (const [x, f] of [[20, (i, j, l) => tones(i < 7 && j < 4 ? '#2c4a86' : j % 2 ? '#c8443c' : '#f4f0e4')[3]], [136, union], [250, (i, j) => tones(i > 1 && i < 5 && j > 0 && j < 4 ? '#ecc050' : '#c8342e')[3]]]) flag(b, x, x === 136 ? 0 : x > 200 ? 0 : 12, x === 136 ? 15 : x > 200 ? 8 : 22, f, 16, 22);
  for (const [x, y, w, s] of [[10, 35, 80, 2], [182, 35, 32, 3], [100, 28, 74, 5], [14, 50, 76, 7], [186, 50, 70, 8]]) snow(b, x, y, w, 12, 2, s); for (const x of [18, 60, 188, 232]) { b.leaf(x, F - 9, 22, 10, null, x); snow(b, x + 3, F - 7, 15, 10, 2, x); }
});
const table = make(112, 46, (b, F) => {   // the round table, seen a little from above
  for (const [x, y] of [[14, 3], [34, -1], [70, -1], [90, 3]]) { b.box(x, y + 2, 11, 15, -3, wood('#7a5236', 4)); b.box(x + 2, y + 4, 7, 9, -2, plain('#8a3a3a', 0.5)); }
  b.box(48, 24, 16, F - 24, 2, round('#6e4630')); b.fill(36, F - 5, 40, 5, 6, plain('#7e5438', 0.6), (i, j) => Math.abs(i - 19.5) < 14 + j * 1.6); for (const x of [16, 92]) b.box(x, 24, 5, F - 26, 3, round('#6e4630'));
  b.fill(4, 10, 104, 28, 7, plain('#d8d4cc', 0.42), (i, j) => { const u = (i - 51.5) / 52; return Math.abs(u) < 1 && j > 10 && j < 13 + Math.sqrt(1 - u * u) * 11 + Math.sin(i / 3.2) * 1.2; }); b.fill(3, 6, 106, 25, 10, (X, Y, i, j) => { const q = Math.hypot((i - 52.5) / 53, (j - 12) / 12.5); return step(tones('#f0ece4'), q > 0.93 ? 0.95 : q > 0.88 ? 0.4 : 0.76 - i / 420 + (noise(X, Y, 9, 2) - 0.5) * 0.16, X, Y); }, (i, j) => Math.hypot((i - 52.5) / 53, (j - 12) / 12.5) <= 1);
  for (const [x, y] of [[22, 11], [44, 8], [66, 8], [86, 12], [30, 22], [54, 24], [76, 21]]) { b.box(x - 4, y, 9, 5, 11, (X, Y, i, j) => tones(j % 2 ? '#a8a49c' : '#fbf8ee')[3]); b.box(x + 6, y + 1, 2, 3, 12, '#9ab8c4'); }
  b.ball(56, 16, 7, 3, 11, '#c8b890'); for (const [x, c, f] of [[45, '#2c4a86', (i, j) => tones(i < 4 && j < 3 ? '#2c4a86' : j % 2 ? '#c8443c' : '#f4f0e4')[3]], [55, '', (i, j) => tones(i === 3 || j === 2 ? '#d83a34' : (i + j) % 3 ? '#2f4a94' : '#f0ece0')[3]], [65, '', () => tones('#c8342e')[3]]]) { b.box(x, 5, 1, 12, 13, '#8a6a44'); b.fill(x + 1, 5, 7, 5, 13, (X, Y, i, j) => f(i, j)); }
});
const memorial = make(48, 58, (b, F) => {
  b.box(4, F - 7, 40, 7, 9, ashlar('#8c8c96', 12, 7)); b.box(8, F - 12, 32, 5, 6, ashlar('#9a9aa4', 11, 5)); b.fill(12, 4, 24, F - 16, 2, (X, Y, i, j) => step(tones('#8e909c'), 0.72 - i / 50 + (noise(X, Y, 8, 3) - 0.5) * 0.4, X, Y), (i, j) => j >= Math.pow(Math.abs(i - 11.5) / 12, 2) * 7); b.fill(15, 9, 18, 26, -1, plain('#767884', 0.5), (i, j) => j >= Math.pow(Math.abs(i - 8.5) / 9, 2) * 5);
  for (let k = 0; k < 5; k++) b.box(18 + (k % 2), 17 + k * 4, 12 - (k % 2) * 2, 1, 1, '#c4c6d0'); snow(b, 13, 7, 22, 4, 3, 4); snow(b, 5, F - 7, 12, 11, 2, 6);
  for (const x of [5, 38]) { b.box(x, F - 14, 3, 7, 11, plain('#f0ead8', 0.7)); b.box(x + 1, F - 17, 1, 3, 12, '#ffd880', 1); } b.fill(17, F - 16, 14, 10, 13, plain('#4c6a4c', 0.5), (i, j) => { const r = Math.hypot((i - 6.5) / 7, (j - 4.5) / 5); return r < 1.05 && r > 0.45; }); for (const [x, y] of [[18, F - 13], [23, F - 15], [28, F - 12], [24, F - 8]]) b.ball(x, y, 1.6, 1.6, 15, '#c04a4a');
});

// ---------------------------------------------------------------- Delhi
const REDS = '#b4543c', PALE = '#d8a080', MARB = '#ece6de';
// a small marble roof on posts, with a marble tip
const kiosk = (b, cx, base, w, z) => { b.box(cx - w / 2, base - 10, w, 10, z - 6, dark); for (let k = 0; k < 4; k++) b.box(cx - w / 2 + k * (w - 2) / 3, base - 10, 2, 10, z, round(MARB)); b.box(cx - w / 2 - 2, base - 12, w + 4, 2, z + 5, plain(MARB, 0.8)); b.box(cx - w / 2 - 1, base - 1, w + 2, 2, z + 2, plain(MARB, 0.6)); bulb(b, cx, base - 12, w / 2 - 1, w * 0.76, z + 2, smooth(MARB), 0); b.box(cx - 0.5, base - 31, 1, 6, z + 5, MARB); b.ball(cx, base - 26, 1.6, 1.4, z + 6, MARB); };
const fort = make(208, 120, (b, F) => {   // the great gate of the Red Fort
  const m = ashlar(REDS, 13, 7), panel = (x, y, w, h, z) => { b.box(x - 1, y - 1, w + 2, h + 2, z + 1, plain(PALE, 0.5)); niche(b, x + 1, y + 3, w - 2, h - 3, z, REDS, (X, Y, i, j) => step(tones('#7e3a30'), 0.3 + j / h * 0.4, X, Y), cusped, 3); };
  b.box(4, 44, 200, F - 44, 0, m); merlons(b, 4, 38, 64, 2, '#c8684a', 8); merlons(b, 140, 38, 64, 2, '#c8684a', 8); for (const x of [4, 140]) { b.box(x, 44, 64, 3, 4, plain(PALE, 0.6)); b.box(x, 66, 64, 2, 3, plain(PALE, 0.5)); for (let k = 0; k < 4; k++) { panel(x + 4 + k * 15, 51, 11, 13, 0); niche(b, x + 4 + k * 15, 76, 11, 24, 0, PALE, dark, cusped, 6); } b.box(x, F - 8, 64, 8, 4, ashlar('#9a4634', 11, 5)); }
  b.box(66, 34, 76, F - 34, 5, m); b.box(66, 32, 76, 3, 9, plain(PALE, 0.7));   // the block over the arch, with a row of seven small domes
  b.box(74, 20, 60, 12, -4, dark); for (let k = 0; k < 8; k++) b.box(74 + k * 8.3, 21, 2, 12, 6, round(MARB)); b.box(72, 19, 64, 2, 9, plain(MARB, 0.75)); for (let k = 0; k < 7; k++) { const cx = 78.6 + k * 8.4; b.ball(cx, 19, 3.8, 5.5, 8, MARB, true); b.box(cx - 0.5, 11, 1, 3, 9, MARB); } for (const x of [70, 134]) { b.box(x, 8, 4, 26, 10, round('#d8d0c6')); b.ball(x + 2, 8, 3, 4, 11, MARB, true); }
  for (const x of [52, 134]) { drum(b, x, 32, 22, F - 32, 10, m); for (const y of [32, 54, 78]) b.box(x - 1, y, 24, 3, 14, plain(PALE, 0.65)); for (const [y, h] of [[38, 14], [60, 16], [84, 20]]) { for (const [q, w] of [[2, 4], [8, 7], [17, 4]]) niche(b, x + q, y, w, h, 10, PALE, (X, Y, i, j) => step(tones('#5c2a28'), 0.3 + j / h * 0.4, X, Y), cusped, 4); } b.box(x - 2, F - 9, 26, 9, 15, ashlar('#9a4634', 9, 5)); kiosk(b, x + 11, 32, 18, 14); }
  for (const x of [78, 119]) panel(x, 40, 11, 14, 5); b.box(92, 38, 24, 14, 8, plain(PALE, 0.55)); for (const x of [94, 105]) niche(b, x, 41, 8, 10, 8, MARB, dark, cusped, 5);
  b.fill(81, 56, 46, F - 56, 8, plain(PALE, 0.6), cusped(46)); b.fill(84, 60, 40, F - 60, 2, m, cusped(40)); b.fill(88, 65, 32, F - 65, -7, dark, cusped(32)); b.fill(92, F - 43, 24, 42, -3, (X, Y, i, j) => i % 5 === 2 && j % 6 === 3 ? tones('#a8865a')[3] : i === 12 ? tones('#7a4c32')[0] : wood('#7a4c32', 5)(X, Y, i, j), cusped(24));   // iron studs, kept dull so the game does not take them for lamps
  for (const x of [86, 119]) b.box(x, F - 14, 4, 14, 11, round(MARB)); stairs(b, 104, F, 40, 2, '#c89478', 12);
});
// long barracks of the fort. They take the place of two short stretches of wall, so they carry the wall's own picture names
const barrack = d => make(64, 74, (b, F) => {
  const m = ashlar(REDS, 12, 6); b.box(1, 12, 62, 18, 0, (X, Y, i, j) => step(tones('#c07a5c'), 0.66 - i / 200 + (noise(X, Y, 7, 3) - 0.5) * 0.3 - (j % 6 === 5 ? 0.16 : 0), X, Y)); merlons(b, 1, 7, 62, 1, '#c8684a', 8); b.box(1, 28, 62, F - 28, 4, m); b.box(0, 27, 64, 3, 11, plain(PALE, 0.7)); b.box(1, 30, 62, 3, 8, plain('#8a4030', 0.5)); for (let x = 3; x < 62; x += 6) b.box(x, 30, 2, 4, 9, plain(PALE, 0.5));
  for (let k = 0; k < 4; k++) { const x = 1 + k * 16; if (x + 7 === d) { niche(b, x + 2, F - 32, 12, 32, 5, MARB, dark, cusped, 8); b.box(x + 3, F - 22, 10, 22, 1, wood('#4e6a58', 3)); b.box(x + 7, F - 22, 1, 22, 2, '#2e3c34'); } else { niche(b, x + 2, F - 31, 12, 22, 4, PALE, dark, cusped, 8); for (let q = 0; q < 3; q++) b.box(x + 4 + q * 3, F - 24, 1, 15, 0, '#8a7a6c'); b.box(x + 1, F - 10, 14, 3, 8, plain(PALE, 0.6)); } }
  b.box(0, F - 5, d - 8, 5, 8, ashlar('#9a4634', 9, 5)); b.box(d + 8, F - 5, 56 - d, 5, 8, ashlar('#9a4634', 9, 5)); for (const x of [6, 58]) { b.box(x - 1, 4, 3, 10, 3, round(MARB)); b.ball(x + 0.5, 4, 3, 3.4, 4, MARB, true); }
});
const camp = tent(80, 54, '#cfc09a', '#b8a880', { dw: 16, flat: 3 }), family = [80, 54, p => { camp[2](p); }];
const well = make(48, 54, (b, F) => {
  for (const x of [5, 38]) b.box(x, 13, 5, F - 20, 3, round('#8a6040')); b.roof(1, 4, 46, 11, '#b8704a', { peak: 0.12, z: 11 }); b.box(6, 19, 36, 3, 5, round('#a87848', false)); b.ball(24, 20, 4, 4, 7, '#7a5236'); b.box(23, 23, 1, 10, 7, '#d8c8a0'); b.box(20, 31, 8, 7, 8, wood('#9a6a40', 3)); b.box(20, 33, 8, 1, 9, IRON);
  b.fill(3, F - 19, 42, 19, 8, rubble('#b08c74', 6), (i, j) => Math.abs(i - 20.5) <= 21 - (j > 14 ? (j - 14) * 1.4 : 0)); b.fill(2, F - 24, 44, 11, 11, plain('#cfae94', 0.7), (i, j) => Math.hypot((i - 21.5) / 22, (j - 5) / 5.5) <= 1); b.fill(7, F - 22, 34, 7, 4, (X, Y, i, j) => Math.sin(i / 3 + j) > 0.8 ? tones('#a8ccd0')[3] : step(tones('#3c6474'), 0.3 + j / 9, X, Y), (i, j) => Math.hypot((i - 16.5) / 17, (j - 3) / 3.5) <= 1); for (const [x, h] of [[0, '#b8683f'], [39, '#a85a3a']]) { b.ball(x + 4.5, F - 4, 4.4, 4, 13, h); b.box(x + 2, F - 9, 5, 2, 14, plain(h, 0.8)); }
});
const stage = make(112, 58, (b, F) => {   // the rally stage: boards on posts, a cloth roof, flowers along the front, a microphone
  for (const x of [20, 88]) b.box(x, 8, 3, F - 26, 2, round('#8a6040')); b.box(22, 14, 67, 22, -8, (X, Y, i, j) => step(tones(i % 9 < 1 ? '#b8a080' : '#dcd4c0'), 0.8 - j / 60 - Math.abs(Math.sin(i / 4.5)) * 0.24, X, Y)); b.fill(16, 2, 80, 10, 10, (X, Y, i, j) => step(tones(Math.floor(i / 10) % 2 ? '#f0e8d4' : '#3f8458'), 0.86 - j / 24, X, Y), (i, j) => j >= 2 + Math.sin(i / 80 * 3.14) * -2 && i >= 5 - j / 2 && i < 75 + j / 2); for (let i = 0; i < 80; i += 10) b.fill(16 + i, 12, 10, 4, 10, plain((i / 10) % 2 ? '#f0e8d4' : '#3f8458', 0.6), (u, v) => Math.hypot((u - 4.5) / 5, v / 4) < 1);
  b.box(4, F - 21, 104, 4, 12, wood('#b08452', 9, false)); b.box(5, F - 17, 102, 17, 4, wood('#76523a', 6)); for (const x of [5, 38, 71, 103]) b.box(x, F - 17, 4, 17, 8, round('#94683f')); for (let i = 0; i < 104; i += 8) b.fill(4 + i, F - 17, 8, 7, 13, plain(['#bc7e34', '#ece4d0', '#3f8458'][(i / 8) % 3], 0.66), (u, v) => Math.hypot((u - 3.5) / 4.3, v / 6.5) < 1); for (let i = 0; i < 26; i++) b.ball(6 + i * 4, F - 18 + (i % 2), 2, 1.8, 14, i % 3 ? '#b8702c' : '#b0562c');
  b.box(56, 18, 1, F - 39, 8, '#4a4854'); b.box(54, 14, 5, 5, 9, plain('#8a8a94', 0.6)); b.box(53, F - 23, 7, 2, 13, '#4a4854'); for (const x of [28, 76]) { b.box(x, F - 33, 9, 12, 0, wood('#8a5a3a', 4)); } b.box(90, F - 32, 13, 10, 9, plain('#5a5460', 0.5)); b.ball(96.5, F - 27, 4, 4, 11, '#2e2a34'); stairs(b, 14, F, 12, 4, '#a87c50', 13);
});

// ---------------------------------------------------------------- Accra
const hall = make(208, 114, (b, F) => {   // white concrete and shade: fins, pierced blocks, a wide thin roof
  const T = '#f6f0e0', m = plaster('#ecdfc2', { worn: 0.03, seed: 5 }), lace = (X, Y, i, j) => { const u = i % 7, v = j % 7; return u === 6 || v === 6 ? tones(T)[3] : Math.hypot(u - 2.5, v - 2.5) < 2 ? [46, 34, 50] : tones('#d8c8a4')[u + v < 5 ? 3 : 1]; };
  b.box(12, 42, 184, F - 42, 0, m); b.fill(20, 24, 168, 14, 8, (X, Y, i, j) => step(tones('#5f9a86'), 0.86 - j / 24 - (i % 8 === 7 ? 0.4 : 0), X, Y), (i, j) => { const u = (i - 83.5) / 84; return j >= u * u * 11; }); b.box(6, 38, 196, 5, 14, plain(T, 0.75)); b.box(6, 43, 196, 2, 12, plain('#a08c70', 0.4)); 
  b.box(12, 48, 184, 7, 3, (X, Y, i, j) => { const k = Math.floor(i / 8) % 4; return tones(j < 1 || j > 5 ? T : (Math.abs(i % 8 - 3.5) + Math.abs(j - 3) < 3.4) ? ['#c8403a', '#e0a838', '#3f8458', '#34303c'][k] : '#e8d8b0')[2]; });
  for (const x of [18, 126]) for (let k = 0; k < 4; k++) { const X = x + k * 17; b.box(X, 59, 13, 20, -3, lace); b.box(X, 84, 13, 17, -5, dark); b.box(X, 84, 13, 1, 2, plain(T, 0.6)); for (let j = 0; j < 5; j++) b.box(X, 86 + j * 3, 13, 1, 0, '#7a9a8c'); b.box(X - 3, 56, 3, F - 56, 8, plain(T, 0.7)); if (k === 3) b.box(X + 14, 56, 3, F - 56, 8, plain(T, 0.7)); }
  b.box(86, 50, 36, F - 50, 4, plain(T, 0.55)); b.box(80, 74, 48, 4, 17, plain(T, 0.8)); for (const x of [82, 123]) b.box(x, 78, 3, F - 78, 15, round('#dcd0b4')); b.box(96, 82, 16, F - 83, -3, wood('#8a5434', 4)); b.box(103, 82, 2, F - 83, -2, '#4a2c20'); b.box(94, 80, 20, 2, 7, plain('#c8a878', 0.7)); b.fill(97, 55, 14, 14, 6, plain('#34303c', 0.6), (i, j) => { const u = Math.abs(i - 6.5), a = [0.8, 1.4, 2, 2.6, 7, 5.4, 4, 3.6, 4, 4.8, 5, 3.4, 5.4, 6][j]; return j < 11 ? u <= a : u <= a && u > (j - 10) * 1.3; });
  stairs(b, 104, F, 34, 3, '#d8ccb0', 13); for (const x of [30, 62, 146, 178]) b.pot(x - 2, F - 5, '#b8623f', '#e0606a'); b.box(12, F - 4, 74, 4, 6, ashlar('#b89878', 11, 4)); b.box(122, F - 4, 74, 4, 6, ashlar('#b89878', 11, 4));
  const ban = [['#c8403a', '#e0a838', '#3f8458'], ['#3f8458', '#f4f0e4', '#c8403a'], ['#2f5a9a', '#e8c050', '#c8403a'], ['#e08a34', '#f4f0e4', '#3f8458']]; [40, 72, 128, 160].forEach((x, k) => flag(b, x, 6, 24, (i, j) => tones(ban[k][Math.min(2, Math.floor(j / 2.7))])[3], 15, 16));
});
const stall = make(48, 58, (b, F) => {   // a market stall: cloth roof, baskets of cocoa pods and fruit, folded cloth hanging
  for (const x of [4, 41]) b.box(x, 14, 3, F - 14, 2, round('#8a6040')); b.box(5, 18, 37, 18, -9, plain('#6a4636', 0.35)); cloth(b, 9, 32, ['#c8403a', '#2f7a8a', '#d8a038', '#3f8458'], 9, -5); cloth(b, 29, 32, ['#d8a038', '#7a3f6a', '#e0d8c0'], 9, -5);
  awning(b, 1, 6, 46, 12, 12, '#c8443c', '#ecc05c', 6); b.box(1, 5, 46, 2, 14, plain('#f0d890', 0.7)); b.box(3, F - 21, 42, 4, 9, wood('#b88c5c', 8, false)); b.box(5, F - 17, 38, 17, 3, wood('#8a5e40', 5)); b.box(3, F - 17, 42, 5, 8, (X, Y, i, j) => tones(Math.abs(i % 8 - 3.5) + j < 5 ? '#d8a038' : '#3f6a58')[2]);
  for (const [x, c, d] of [[11, '#c8702a', '#d89a3a'], [24, '#8a4a30', '#a86038'], [37, '#7a9a44', '#c8b048']]) { for (let k = 0; k < 7; k++) b.ball(x - 4 + (k % 4) * 2.8 + (k > 3 ? 1.4 : 0), F - 24 - (k > 3 ? 2.4 : 0), 2, 2.2, 11 + (k > 3 ? 1 : 0), k % 2 ? c : d); b.box(x - 6, F - 23, 12, 4, 13, (X, Y, i, j) => tones('#b08850')[(i + j) % 2 ? 3 : 1]); }
  sack(b, 1, F, 11, '#c8b080'); barrel(b, 36, F - 10, 13);
});

export const BUILDINGS = {
  ...YARD,
  c24_banyan: tree(64, 74, '#5f8a48', 5),   // trees
  c24_terrace: terrace({ wall: '#94503e', tile: '#4a5268', doors: ['#34584a', '#6a3030', '#2c3e58'] }), c24_terrace2: terrace({ wall: '#a4745a', tile: '#544e62', doors: ['#5a3a50', '#3c5a4c', '#6a3a2c'], shop: 1 }),
  c24_ruin: ruin, c24_shelter: shelter, c24_radarhut: radar, c24_searchlight: light,
  c24_factory: factory, c24_ruinwall: ruinwall, c24_train: train, c24_tank: tank,
  c24_island: island, c24_plane: plane, c24_bunker: bunker, c24_landingcraft: craft,
  c24_palace: palace, c24_table: table, c24_memorial: memorial,
  c24_fort: fort, c24_w_sandstone_4x2_0: barrack(40), c24_w_sandstone_4x2_2: barrack(24), c24_tent: family, c24_well: well, c24_stage: stage,
  c24_hall: hall, c24_stall: stall,
};

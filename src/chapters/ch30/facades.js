// Single buildings of chapter 30 (1989 to today), drawn with core/facade.js. They stand in for the older, flatter
// pictures under the same c30_ names. The long street fronts live in buildings.js, the cathedral, bank and restaurant in props.js.
import { brick, ashlar, plaster, wood, plain, round, tones } from '../../core/facade.js';
import { hash, step } from '../../core/land.js';
import { make, awning } from '../ch15/buildings.js';
import { slate } from '../ch11/buildings.js';
import { stairs, flag } from '../ch18/buildings.js';
import { pane, panel } from '../ch26/facades.js';

const WHITE = '#f4f1e8', RED = '#c83a34', GOLD = '#e4b048', INKY = '#2a2836';

// The summit hall: a glass front under one thin roof, slim fins, a globe in a ring of leaves
const hall = make(224, 112, (b, F) => {
  b.box(10, 24, 204, F - 24, -4, (X, Y, i, j) => { const c = Math.floor(i / 12), r = Math.floor(j / 17), on = r > 1 ? hash(c, r, 3) < 0.86 : hash(c, r, 3) < 0.5, k = (i + j) % 29; return j % 17 > 14 ? tones('#5a6680')[j % 17 === 15 ? 3 : 1] : on ? step(tones('#f0c068'), 0.42 + (j % 17) / 36 - (i % 12 > 7 && r % 2 ? 0.16 : 0), X, Y) : k < 3 ? tones('#5a7cb0')[4] : step(tones('#3c5688'), 0.62 - (j % 17) / 34, X, Y); }, 1);
  for (let k = 0; k <= 17; k++) { const x = 10 + k * 12; if (x > 88 && x < 134) continue; b.box(x - 1, 24, 2, F - 28, 7, plain('#c4ccda', 0.75)); } for (const y of [40, 57, 74]) for (const [x, w] of [[10, 78], [136, 78]]) b.box(x, y, w, 2, 3, plain('#a4aec0', 0.7));
  b.box(1, 14, 222, 6, 15, plain('#f4f0e8', 0.8)); b.box(5, 20, 214, 3, 10, plain('#a8a49c', 0.5)); b.box(40, 9, 30, 5, 8, plain('#8a94a8', 0.6)); b.box(150, 9, 44, 5, 8, plain('#8a94a8', 0.6)); for (let k = 0; k < 5; k++) b.fill(152 + k * 8, 5, 8, 6, 9, plain('#3a5a94', 0.7), (i, j) => i >= 5 - j);
  const st = ashlar('#e0d8c8', 14, 8); b.box(88, 23, 48, F - 23, 6, st); b.fill(93, 27, 38, 38, 8, (X, Y, i, j) => { const u = i - 18.5, v = j - 18.5, d = Math.hypot(u, v), l = 0.95 - Math.hypot(u + 5, v + 5) / 24; if (d > 14) { const a = Math.atan2(v, u) * 9.5; return Math.abs(u) < 4 && v < 0 || Math.sin(a) + (d - 16) * 0.3 < -0.1 ? null : step(tones('#5aa058'), l + 0.2, X, Y); } const land = Math.sin(u * 0.42 + 1) + Math.cos(v * 0.5 + u * 0.16) > 0.62; return land ? step(tones('#62ac5c'), l, X, Y) : Math.abs(v) < 0.6 || Math.abs(Math.abs(u) - Math.sqrt(Math.max(0, 1 - (v / 14) ** 2)) * 6) < 0.5 ? tones('#3a74bc')[3] : step(tones('#2f64ac'), l, X, Y); }, (i, j) => Math.hypot(i - 18.5, j - 18.5) <= 18.5);
  b.box(84, 68, 56, 3, 17, plain('#f4f0e8', 0.85)); for (const x of [87, 134]) b.box(x, 71, 3, F - 73, 15, round('#c4ccda')); pane(b, 96, 74, 32, F - 76, { z: 6, cw: 8, lit: true, frame: '#5a6478', sill: false }); for (const x of [109, 114]) b.box(x, 86, 1, 7, 9, GOLD); stairs(b, 112, F, 56, 3, '#d8d0c4', 15); b.box(8, F - 4, 70, 4, 9, st); b.box(146, F - 4, 70, 4, 9, st);
});
const office = make(96, 72, (b, F) => {   // the rights office: a small tiled house, a candle in the window
  b.box(5, 24, 86, F - 24, 0, plaster('#bcd4b4', { worn: 0.14, seed: 6, under: brick('#b8684c') })); b.box(5, F - 13, 86, 9, 0.8, plain('#6a9480', 0.6)); b.box(5, F - 4, 86, 4, 3, ashlar('#a89c88', 9, 4)); b.roof(0, 6, 96, 17, '#c0603c', { peak: 0.08, z: 11, moss: 1 });
  for (const x of [13, 69]) { b.win(x + 1, 33, 11, 16, { frame: WHITE, panes: WHITE, lit: x > 40, bars: '#4a4450' }); b.pot(x + 3, F - 4, '#b8603c', x > 40 ? '#f4f0f0' : '#e05a78'); } b.door(41, F - 32, 13, 29, { frame: WHITE, col: '#3a6a7a', d: 3, z: 1 }); stairs(b, 47, F, 19, 2, '#ccc0a8', 8); b.box(34, 24, 27, 7, 6, plain('#f4e8cc', 0.8)); b.box(37, 26, 21, 1, 7, INKY); b.box(37, 28, 14, 1, 7, '#8a8490'); b.lantern(59, 35);
});
const firehouse = make(80, 92, (b, F) => {   // two red doors, tall windows, a stone cornice
  const m = brick('#a8503e', 6, 4), T = '#e0d4bc'; b.box(4, 12, 72, F - 12, 0, m); b.box(0, 7, 80, 5, 9, plain(T, 0.8)); for (let k = 0; k < 9; k++) b.box(5 + k * 8.4, 12, 3, 4, 6, plain(T, 0.6)); b.fill(28, 0, 24, 8, 6, plain(T, 0.65), (i, j) => Math.abs(i - 11.5) <= 4 + j * 1.2); b.quoins(4, 18, F - 24, T); b.quoins(76, 18, F - 24, T, 1);
  for (const x of [15, 35, 55]) { b.win(x, 20, 10, 15, { frame: T, arch: 1, panes: WHITE, lit: x === 35 }); } b.box(10, 40, 60, 6, 7, plain('#f0e4c8', 0.7)); b.box(37, 41, 6, 4, 8, RED); b.box(16, 42, 16, 1, 8, '#b08a3a'); b.box(48, 42, 16, 1, 8, '#b08a3a');
  for (const x of [11, 42]) { b.box(x - 2, 48, 31, F - 48, 4, plain(T, 0.55)); b.box(x, 50, 27, F - 50, -2, (X, Y, i, j) => { const t = tones('#d03a32'); return j % 9 === 8 || i % 9 === 8 ? t[0] : step(t, 0.62 + (j % 9 === 0 || i % 9 === 0 ? 0.26 : 0), X, Y); }); for (let k = 0; k < 3; k++) b.box(x + 1 + k * 9, 59, 7, 8, -1, (X, Y, i, j) => step(tones('#f0c068'), 0.5 + j / 16, X, Y), 1); b.box(x + 12, F - 9, 4, 1, 1, '#f0d8a0'); }
  b.box(38, 58, 3, F - 58, 6, plain(T, 0.6)); b.ball(39.5, 54, 3, 3, 9, '#ff6a50'); flag(b, 60, 0, 16, (i, j, l) => i < 6 && j < 4 ? tones('#34508a')[(i + j) % 2 ? 2 : 4] : tones(j % 2 ? WHITE : RED)[3], 14, 12); b.box(4, F - 4, 5, 4, 5, ashlar('#8a8480', 6, 4)); b.box(71, F - 4, 5, 4, 5, ashlar('#8a8480', 6, 4));
});
const tower = make(36, 92, (b, F) => {   // a watch tower by the wall
  b.box(11, 36, 14, F - 36, 1, panel('#a8a69e', 14, 11, 0.45)); for (let k = 0; k < 8; k++) b.box(20, 40 + k * 5, 4, 1, 4, '#5a5c64'); b.box(13, F - 17, 7, 17, 3, plain('#55655c', 0.6)); b.box(3, 14, 30, 21, 6, panel('#b8b6ac', 15, 10, 0.35)); b.box(1, 33, 34, 3, 11, plain('#8c8c88', 0.6)); pane(b, 6, 18, 24, 9, { z: 7, cw: 8, frame: '#5a5e66', hex: '#4a6c8c', sill: false }); b.box(15, 21, 6, 6, 6, glowing, 1);
  b.box(0, 10, 36, 4, 13, plain('#c4c2b8', 0.75)); rail(b, 2, 4); b.box(14, 4, 8, 6, 12, plain('#3e404c', 0.6)); b.ball(18, 6, 3, 3, 14, '#ffffff'); b.box(8, F - 3, 20, 3, 6, plain('#8c8a80', 0.6));
});
function glowing(X, Y, i, j) { return step(tones('#ffd888'), 0.6 + j / 14, X, Y); }
function rail(b, x, y) { b.box(x, y, 9, 1, 12, '#6a6e78'); b.box(x + 23, y, 9, 1, 12, '#6a6e78'); for (const k of [0, 4, 8, 23, 27, 31]) b.box(x + k, y, 1, 6, 12, '#6a6e78'); }
const booth = make(44, 46, (b, F) => {   // the crossing: a control hut behind sandbags
  b.box(5, 14, 34, F - 14, 0, wood('#e0d8c4', 5)); b.box(2, 8, 40, 6, 10, plain('#5c7264', 0.7)); b.box(2, 8, 40, 1, 12, '#9cb4a0'); pane(b, 8, 18, 12, 11, { cw: 6, lit: true, frame: '#6a7c74' }); pane(b, 25, 18, 11, 11, { cw: 6, lit: true, frame: '#6a7c74' }); b.box(11, 3, 22, 7, 13, plain(WHITE, 0.85)); b.box(14, 5, 16, 1, 14, INKY); b.box(14, 7, 10, 1, 14, RED);
  b.box(17, F - 12, 10, 12, 2, wood('#4a6254', 3)); for (let r = 0; r < 2; r++) for (let k = 0; k < 6 - r; k++) { const x = 5 + k * 7 + r * 3; if (r && k === 2) continue; b.ball(x, F - 2.5 - r * 4, 4, 2.6, 11 - r, (k + r) % 2 ? '#b8a478' : '#a89468'); }
});
const kiosk = make(40, 46, (b, F) => {
  b.box(4, 14, 32, F - 14, 0, wood('#447a68', 4)); b.box(7, 17, 26, 12, -4, glowing, 1); for (let k = 0; k < 6; k++) b.box(8 + k * 4, 18, 3, 5, 0, plain(['#d85a4a', '#f4ecd8', '#5a88c0'][k % 3], 0.8)); b.box(2, 29, 36, 3, 9, plain('#c8a468', 0.8)); for (let k = 0; k < 7; k++) { b.box(4 + k * 5, 32, 4, 6, 3, plain('#f0e8d4', 0.8)); b.box(4 + k * 5, 32, 4, 2, 4, plain(k % 2 ? RED : '#3a5a8c', 0.7)); }
  awning(b, 1, 10, 38, 5, 14, '#2f5c50', '#e8d8a8', 5); b.box(3, 5, 34, 5, 10, plain('#2f5c50', 0.7)); b.box(3, 5, 34, 1, 12, GOLD); b.ball(20, 5, 3, 3, 13, GOLD); b.box(4, F - 3, 32, 3, 3, plain('#24443c', 0.5));
});
const news = make(40, 44, (b, F) => {
  b.box(4, 15, 32, F - 15, 0, wood('#587ca0', 4)); b.roof(0, 4, 40, 10, '#345880', { peak: 0.14, z: 11, mat: slate('#345880'), noRafters: 1 }); b.box(7, 18, 26, 13, -3, glowing, 1); for (let r = 0; r < 2; r++) for (let k = 0; k < 4; k++) { b.box(8 + k * 6, 18 + r * 7, 5, 6, 0, plain('#f4eedc', 0.8)); b.box(9 + k * 6, 19 + r * 7, 3, 1, 1, INKY); b.box(9 + k * 6, 21 + r * 7, 3, 2, 1, tones(['#c85a50', '#8a94a8', '#d0a050'][(k + r) % 3])[2]); }
  b.box(2, 31, 36, 3, 9, plain('#d8c8a0', 0.8)); for (const x of [6, 16, 27]) b.box(x, 28, 7, 3, 10, (X, Y, i, j) => tones('#f4eedc')[j % 2 ? 1 : 4]); b.box(4, F - 3, 32, 3, 3, plain('#3a5068', 0.5));
});

export const BUILDINGS = { c30_hall: hall, c30_office: office, c30_firehouse: firehouse, c30_tower: tower, c30_booth: booth, c30_kiosk: kiosk, c30_news: news };

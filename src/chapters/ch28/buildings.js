// The buildings of chapter 28: new nations and old power from 1945 to the 1990s.
//   Delhi          the round parliament with its ring of columns, a bungalow with a deep verandah, a cinema, a polling booth
//   Megacity       a lit hotel and tired flats over a town of tin, boards and plastic
//   Accra          the party hall with its speaking balcony, the cocoa shed, the jail, the leader's statue
//   Cairo          the king's palace, a striped mosque, a white clinic, a steel works, a bread oven
//   Tehran         a tiled mosque, a teahouse, bazaar stalls, an oil truck
//   South Africa   a school used for voting, a mine tower, waste rock, iron-roofed houses
// They keep the names, widths and doors that the chapter data asks for. Shared tools live in core/facade.js.
import { tree } from '../ch17/goods.js';
import { GOODS as SAVANNA } from '../ch7/goods.js';
import { GOODS as OLD } from '../ch10/goods.js';
import { brick, ashlar, plaster, rubble, wood, plain, round, tones } from '../../core/facade.js';
import { hash, noise, step } from '../../core/land.js';
import { make, line, sack, dark, glow, point, glazed, vine, finial, bulb, smooth, arabesque, merlons, niche, planks2, awning, hang, cloth, heap, rug } from '../ch15/buildings.js';
import { gable, stack, barrel, bale, sign } from '../ch11/buildings.js';
import { stairs, louvre, rail, pediment, flag } from '../ch18/buildings.js';
import { washing, jarOn } from '../ch5/buildings.js';

const WHITE = '#f4f1e6', CREAM = '#f0e2c4', GOLD = '#e4b048', IRON = '#3a3848', TEAK = '#6a402c', TIN = '#98a0a8', TURQ = '#2f9ea4', COBALT = '#2c56a4', GR = '#c8303a', GY = '#ecb83c', GG = '#2f8a50';
const three = (a, c, d) => (i, j) => tones(j < 3 ? a : j < 5 ? c : d)[3];
// corrugated iron: ribs, overlapping sheets, rust that runs down
const tin = (hex = TIN, s = 1, rust = 0.3) => (X, Y, i, j) => { const n = noise(X, Y * 0.5, 9, s) + (hash(X >> 1, Y >> 1, s) - 0.5) * 0.2, sheet = hash(Math.floor(X / 18), s, 4), t = tones(n > 1 - rust * (0.7 + sheet) ? '#a8603c' : hex); return Y % 15 === 14 ? t[0] : step(t, [0.86, 0.6, 0.26][X % 3] + (sheet - 0.5) * 0.24 - (hash(X, 2, s) < 0.05 ? 0.2 : 0), X, Y); };
const conc = (hex, s = 1) => (X, Y, i, j) => step(tones(hex), 0.56 + (noise(X, Y * 0.4, 12, s) - 0.5) * 0.5 - (hash(X >> 1, 3, s) < 0.12 ? 0.16 : 0) + (hash(X, Y, s) - 0.5) * 0.12, X, Y);
const glass = (hex = '#4a7a90') => (X, Y, i, j) => (i + j) % 15 < 3 ? tones(hex)[4] : step(tones(hex), 0.66 - j / 60, X, Y);
const lamp = (b, x, y, z = 12) => { b.box(x - 1, y - 2, 5, 2, z + 1, plain(IRON, 0.6)); b.box(x, y, 3, 3, z, '#ffe49a', 1); };
const dish = (b, x, y, z = 8) => { b.box(x, y, 1, 7, z, '#50505c'); b.ball(x + 1, y - 1, 4, 4, z + 1, '#c8ccd0'); b.box(x + 1, y - 2, 2, 1, z + 3, '#50505c'); };
const tank = (b, x, y, z = 6, hex = '#4a5058') => { b.box(x, y, 13, 11, z, round(hex)); b.box(x - 1, y - 1, 15, 2, z + 1, plain(hex, 0.9)); b.box(x + 1, y + 11, 2, 3, z - 1, IRON); b.box(x + 10, y + 11, 2, 3, z - 1, IRON); };
const pots = (b, F, ...xs) => xs.forEach((x, k) => b.pot(x, F - 5, k % 2 ? '#b8623f' : '#8a6a50', ['#e0506a', '#f0a030', '#f4e4f0'][k % 3]));
const bunt = (b, x0, x1, y, z, cols, sag = 5) => { for (let x = x0; x < x1; x++) { const u = (x - x0) / (x1 - x0), Y = Math.round(y + Math.sin(u * 3.14) * sag); b.box(x, Y, 1, 1, z, '#e8dcc0'); if ((x - x0) % 8 === 2) for (let k = 0; k < 5; k++) b.box(x + (k >> 1), Y + 1 + k, 5 - (k >> 1) * 2, 1, z, tones(cols[Math.floor((x - x0) / 8) % cols.length])[k ? 2 : 3]); } };

// ---------------------------------------------------------------- Delhi
const RS = '#b8644c', BUFF = '#e0bc8c';
// a wall that runs round a circle, seen from a little above. mat(u, v, X, Y) returns a colour, or [colour, depth]
const ringWall = (b, cx, y, R, h, bow, z, mat, push) => { const off = i => bow * Math.sqrt(Math.max(0, 1 - ((i + 0.5 - R) / R) ** 2)), ang = i => Math.asin(Math.max(-1, Math.min(1, (i + 0.5 - R) / R))); b.fill(cx - R, y, R * 2, h + bow, z, (X, Y, i, j) => { const a = ang(i), c = mat(a * R, Math.floor(j - off(i)), X, Y), k = 1.07 - Math.max(0, a + 0.1) * 0.3 - (a < -1.25 ? 0.12 : 0); return c.map(v => v * k); }, (i, j) => { const v = j - off(i); return v >= 0 && v < h ? (push ? push(ang(i) * R, v) : 0) : false; }); };
const oval = (b, cx, cy, rx, ry, z, m) => b.fill(cx - rx, cy - ry, rx * 2, ry * 2, z, m, (i, j) => Math.hypot((i + 0.5 - rx) / rx, (j + 0.5 - ry) / ry) <= 1);
const parliament = make(216, 142, (b, F) => {
  const red = ashlar(RS, 12, 6), col = u => ((u % 9) + 9) % 9;
  oval(b, 108, 44, 100, 14, 4, (X, Y) => { const d = Math.hypot((X - 108) / 100, (Y - 44) / 14), a = Math.atan2((Y - 44) * 7, X - 108); return d > 0.95 ? tones(BUFF)[4] : d > 0.9 ? tones(BUFF)[1] : step(tones('#cfa27c'), 0.62 - (Math.abs((a * 7) % 1) < 0.08 ? 0.3 : 0) + (hash(X, Y, 3) - 0.5) * 0.14, X, Y); });
  oval(b, 108, 43, 66, 8, 3, (X, Y) => step(tones('#5a4048'), 0.35 + (Y - 35) / 40, X, Y));   // the open courts
  b.box(50, 40, 116, 5, 6, plain('#cfa27c', 0.7)); b.box(98, 40, 20, 12, 7, plain('#cfa27c', 0.8));
  drumAt(b, 108, 26, 27, 18, 9); b.ball(108, 27, 26, 19, 11, '#d8c4a0', true); for (const x of [-15, -5, 6, 16]) line(b, 108 + x * 0.3, 9, 108 + x, 26, 11.4, '#b89c7c', 1); b.box(103, 5, 10, 4, 14, plain(BUFF, 0.9)); flag(b, 108, -1, 14, three('#ee9a3c', '#f8f4ea', '#3a8a4a'), 13, 18);
  ringWall(b, 108, 44, 100, 13, 14, 5, (u, v, X, Y) => v < 2 ? tones(BUFF)[4] : col(u) > 2 && col(u) < 6 && v > 4 && v < 10 ? (hash(Math.floor(u / 9), 1, 6) > 0.6 ? tones('#f0b452')[3] : [44, 32, 52]) : ashlar(BUFF, 9, 5)(X, Y), (u, v) => col(u) > 2 && col(u) < 6 && v > 4 && v < 10 ? -4 : 0);
  ringWall(b, 108, 57, 100, 4, 14, 12, (u, v) => tones('#f0d4a8')[v ? 2 : 4]);
  ringWall(b, 108, 61, 100, 35, 14, 6, (u, v, X, Y) => { const c = col(u); if (c < 4) return v < 3 || v > 31 ? tones('#f8e4c0')[3] : step(tones('#f0d4ac'), 0.95 - c * 0.2, X, Y); return v < 5 ? tones(BUFF)[2] : v > 29 ? (v === 30 ? tones(BUFF)[4] : tones(BUFF)[(v + Math.floor(u)) % 2 ? 0 : 2]) : c > 4 && c < 8 && v > 11 && v < 28 && Math.floor(u / 9) % 2 ? (hash(Math.floor(u / 9), 2, 6) > 0.45 ? step(tones('#f0b452'), 0.8 - v / 60, X, Y) : [52, 36, 52]) : step(tones('#8a5448'), 0.3 + v / 70, X, Y); }, (u, v) => col(u) < 4 || v < 5 ? 0 : v > 29 ? -1 : -8);
  ringWall(b, 108, 96, 100, 3, 14, 11, (u, v) => tones('#e8c090')[v ? 2 : 4]);
  ringWall(b, 108, 99, 100, F - 113, 14, 7, (u, v, X, Y) => { const c = ((u % 18) + 18) % 18; return v > 19 ? tones('#8a4a3c')[v % 3 ? 2 : 1] : c > 6 && c < 12 && v > 5 && v < 15 ? (v === 6 ? tones(BUFF)[4] : [48, 32, 46]) : red(X, Y); }, (u, v) => { const c = ((u % 18) + 18) % 18; return v > 19 ? 2 : c > 6 && c < 12 && v > 5 && v < 15 ? -4 : 0; });
  b.box(82, 82, 52, F - 82, 16, red); b.box(78, 78, 60, 5, 21, plain('#f0d4a8', 0.8)); pediment(b, 108, 66, 56, 12, 20, BUFF); for (const x of [84, 92, 120, 128]) b.column(x, 84, 5, F - 88, '#f0d4ac', 19); b.arch(97, 88, 22, F - 88, 18, plain('#f0d4a8', 0.7)); b.arch(99, 92, 18, F - 92, 10, glow, 1); b.box(107, 101, 2, F - 101, 12, plain(TEAK, 0.5)); stairs(b, 108, F, 34, 4, '#dcb08c', 21); for (const x of [88, 126]) lamp(b, x, 106, 21);
});
function drumAt(b, cx, y, r, h, z) { b.box(cx - r, y, r * 2, h, z, (X, Y, i, j) => { const u = (i + 0.5 - r) / r, k = 1.1 - Math.max(0, u + 0.3) * 0.4; return (i % 7 > 2 && i % 7 < 6 && j > 4 && j < 13 ? tones('#6a4848')[1] : tones('#d8b48c')[j < 2 ? 4 : i % 7 === 0 ? 1 : 2]).map(v => v * k); }); }
const bungalow = make(150, 108, (b, F) => {
  const w = plaster('#f0e6d0', { worn: 0.1, seed: 5 }); stack(b, 112, 6, 10, 24, 6, brick('#a85a42', 5, 3), '#d8ccb4', 2); b.box(14, 40, 122, F - 40, -2, w);
  b.roof(16, 6, 118, 22, '#b4583c', { peak: 0.24, z: 13, moss: 1 }); b.roof(3, 30, 144, 17, '#c0623f', { peak: 0.09, z: 17, moss: 1 }); b.box(3, 49, 144, 3, 15, plain('#f8f0dc', 0.7)); for (let k = 0; k < 24; k++) b.fill(4 + k * 6, 52, 5, 4, 15, plain('#f8f0dc', 0.5), (i, j) => Math.abs(i - 2) + j < 4);
  for (const x of [22, 44, 98, 120]) { b.box(x - 1, 60, 12, 26, 0, plain('#fff8e4', 0.7)); b.box(x + 1, 62, 8, 23, -4, x === 44 || x === 98 ? glow : dark, x === 44 || x === 98); louvre(b, x - 4, 62, 4, 23, 3, '#4a7a5a'); louvre(b, x + 10, 62, 4, 23, 3, '#4a7a5a'); }
  b.door(66, F - 32, 18, 26, { frame: '#f8f0dc', col: '#5a7a58', d: 3, z: 1 }); b.box(4, F - 7, 142, 7, 11, ashlar('#b89c80', 11, 4)); b.box(3, F - 8, 144, 2, 13, plain('#e0c8a4', 0.8));
  for (const x of [6, 30, 56, 88, 114, 138]) b.column(x, 52, 6, F - 58, '#fff6e0', 12); for (const [x, l] of [[13, 16], [37, 18], [95, 18], [121, 16]]) rail(b, x, F - 19, l, 11, 11, '#f4ead4', 4);
  b.box(18, F - 17, 16, 3, 6, wood('#a87444', 4)); b.box(19, F - 27, 3, 16, 5, round('#8a5a38')); stairs(b, 75, F, 26, 4, '#dcc4a4', 17); pots(b, F, 8, 48, 98, 136); hang(b, 60, 55, 14); hang(b, 86, 55, 14);
  for (let x = 4; x < 22; x++) b.leaf(4, 58 + x, 7, 8, x % 7 ? '#e8507a' : null, x);
});
const poster = (X, Y, i, j, w, h) => {   // two film stars before a low sun
  const d = (x, y, rx, ry) => Math.hypot((i - x) / rx, (j - y) / ry), T = (c, v) => step(tones(c), v, X, Y);
  if (d(30, 21, 9, 11) < 1 && j > 13) { if ((i === 26 || i === 34) && j === 20) return [30, 18, 34]; if (j === 27 && i > 27 && i < 33) return [120, 40, 48]; return T('#c88a5c', i < 31 ? 0.8 : 0.4); } if (d(30, 14, 11, 8) < 1) return T('#33243c', 0.5 + (i % 4 === 0 ? 0.3 : 0)); if (d(30, 44, 22, 14) < 1) return T('#3a62a4', 0.75 - Math.abs(i - 22) / 50);
  if (d(66, 24, 8, 10) < 1 && j > 17) { if ((i === 63 || i === 70) && j === 23) return [30, 18, 34]; if (j === 29 && i > 63 && i < 69) return [190, 40, 60]; if (i === 66 && j === 19) return [200, 40, 50]; return T('#dca070', i < 67 ? 0.8 : 0.45); } if (d(66, 21, 13, 15) < 1) return T('#4a2438', 0.5 + (i % 4 === 0 ? 0.24 : 0)); if (d(66, 46, 20, 13) < 1) return T('#d8386a', 0.8 - Math.abs(i - 60) / 44 + ((i + j) % 7 === 0 ? 0.3 : 0));
  return d(86, 13, 9, 9) < 1 ? T('#ffe48a', 0.8) : j > 32 ? T('#5a3a6a', 0.7 - (j - 32) / 20) : T(j < 14 ? '#e8743c' : j < 24 ? '#f09a48' : '#f0c060', 0.6 + Math.sin(i / 7 + j) * 0.12);
};
const cinema = make(150, 124, (b, F) => {
  const w = plaster('#ecd4a4', { worn: 0.05, seed: 7 }); b.box(5, 30, 140, F - 30, 0, w); for (const [x, y, W] of [[22, 22, 106], [40, 13, 70], [56, 5, 38]]) { b.box(x, y, W, 40, 3 - y / 12, w); b.box(x - 1, y - 2, W + 2, 3, 8, plain('#d8584a', 0.7)); b.box(x, y + 2, W, 1, 7, plain('#fff0d0', 0.8)); }
  for (let k = 0; k < 7; k++) b.box(60 + k * 5, 10, 2, 13, 7, plain(k % 2 ? '#4aa0a0' : '#d8584a', 0.7)); for (const x of [7, 130]) { b.box(x, 34, 13, 52, 4, plain('#d8584a', 0.55)); for (let k = 0; k < 3; k++) b.box(x + 2 + k * 4, 30, 2, 56, 7, plain('#fbe8c0', 0.75)); }
  b.box(25, 33, 100, 50, 8, plain('#7a3a34', 0.6)); b.box(27, 35, 96, 46, 9, poster); for (const x of [40, 74, 108]) { b.box(x, 29, 1, 5, 12, IRON); b.box(x - 1, 28, 4, 2, 13, '#ffe8a0', 1); }
  b.box(12, 85, 126, 12, 19, plain('#9a2838', 0.6)); b.box(12, 85, 126, 2, 20, plain(GOLD, 0.8)); b.box(12, 95, 126, 2, 20, plain(GOLD, 0.7)); for (let x = 15; x < 136; x += 5) { b.box(x, 87, 2, 2, 21, '#fff0a8', 1); b.box(x + 2, 92, 2, 2, 21, '#ffd870', 1); }
  b.box(14, 97, 122, F - 97, -4, plain('#7a4a42', 0.5)); b.box(50, 99, 50, F - 99, -6, glow, 1); for (const x of [51, 63, 76, 88]) { b.box(x, 101, 11, F - 103, -3, (X, Y, i, j) => i < 1 || i > 9 || j < 1 ? tones('#c88a4a')[3] : (i + j) % 9 < 2 ? tones('#ffe0a0')[4] : tones('#e8a848')[2]); b.box(x + (x % 2 ? 8 : 2), 111, 1, 5, -1, GOLD); }
  for (const x of [18, 32, 106, 120]) { b.box(x, 101, 11, 15, 0, plain(GOLD, 0.7)); b.box(x + 1, 102, 9, 13, 1, (X, Y, i, j) => j > 8 ? tones('#5a3a6a')[2] : Math.hypot(i - 4, j - 5) < 3 ? tones('#d89a68')[3] : tones(x % 3 ? '#e87a4a' : '#4a9aa0')[2]); } for (const x of [46, 101]) b.column(x, 97, 4, F - 100, '#f0dcb0', 8); stairs(b, 75, F, 56, 2, '#d8c4a0', 12);
});
const booth = make(82, 62, (b, F) => {
  for (const x of [5, 74]) b.box(x, 12, 3, F - 12, 6, round('#9a7048')); b.box(6, 20, 70, F - 24, -8, (X, Y, i, j) => step(tones('#d8b488'), 0.5 - (i % 9 < 2 ? 0.2 : 0) - j / 120, X, Y)); awning(b, 2, 5, 78, 13, 12, '#ec8a34', '#fbf2dc', 6); b.box(2, 3, 78, 3, 13, plain('#4a8a4a', 0.7));
  b.box(9, 24, 26, F - 26, 2, (X, Y, i) => step(tones('#f4ead4'), 0.6 + Math.sin(i * 1.1) * 0.25, X, Y)); b.box(8, 22, 28, 2, 4, round('#8a6040', false)); b.box(12, F - 19, 20, 3, 6, wood('#a87444', 5, false));   // the cloth that keeps a vote secret
  b.box(39, F - 19, 36, 4, 10, wood('#b88452', 6, false)); b.box(41, F - 15, 32, 13, 7, (X, Y, i) => step(tones('#4a7a9a'), 0.6 + Math.sin(i * 0.9) * 0.2, X, Y)); b.box(48, F - 33, 17, 14, 13, plain('#6a7280', 0.6)); b.box(47, F - 34, 19, 3, 15, plain('#8a94a0', 0.8)); b.box(53, F - 34, 7, 1, 17, '#1a1824'); b.box(55, F - 38, 4, 5, 16, plain('#fbf6e8', 0.8)); b.box(54, F - 27, 5, 5, 15, plain('#f4ead4', 0.8)); b.box(42, F - 21, 5, 2, 12, plain('#fbf6e8', 0.8)); b.box(68, F - 22, 3, 3, 12, '#4a3a8a'); hang(b, 70, 21, 14);
});
const tubewell = make(44, 46, (b, F) => {
  b.box(4, 15, 27, F - 15, 0, plaster('#dcc4a0', { worn: 0.3, seed: 3 })); b.box(2, 11, 31, 5, 7, conc('#a8a49c')); b.win(20, 21, 6, 7, { frame: '#f0dcb8', bars: '#5a5a68' }); b.box(8, F - 19, 9, 19, 2, (X, Y, i, j) => tones('#3f7a88')[j % 5 === 4 || i === 4 ? 1 : 3]); b.box(16, F - 11, 1, 2, 4, GOLD);
  b.box(27, F - 17, 14, 5, 9, round('#5a8a9a', false)); b.box(38, F - 18, 4, 7, 11, round('#4a7484')); b.fill(37, F - 11, 5, 9, 8, (X, Y, i, j) => tones('#8ccce0')[(i * 2 + j) % 3 ? 3 : 4]); b.box(30, F - 4, 14, 4, 10, ashlar('#a89c8c', 6, 4)); b.box(32, F - 4, 10, 2, 11, plain('#a4dcec', 0.8)); b.box(6, 7, 7, 4, 5, round('#5a6a7a', false)); b.box(24, 6, 3, 5, 5, round('#5a6a7a'));
});

// ---------------------------------------------------------------- the megacity
const lit = (x, y, s, k) => hash(x, y, s) < k;
const hotel = make(150, 142, (b, F) => {
  const w = conc('#d4ccc4', 3); b.box(8, 14, 104, F - 14, 0, w); b.box(110, 6, 32, F - 6, 5, ashlar('#b0705a', 9, 5)); b.box(108, 3, 36, 4, 10, plain('#e8dcc8', 0.8)); b.box(6, 11, 104, 5, 6, plain('#e8dcc8', 0.8)); b.box(24, 5, 38, 7, 1, conc('#a8a49c')); rail(b, 8, 5, 102, 7, 4, '#c8c0b8', 5); b.box(74, 0, 1, 12, 2, IRON); b.box(73, 0, 3, 2, 3, '#ff5a5a', 1);
  for (let r = 0; r < 7; r++) { const y = 18 + r * 12; for (let k = 0; k < 8; k++) { const x = 11 + k * 12.4, on = lit(k, r, 4, 0.55); b.box(x, y, 11, 8, -5, on ? (X, Y, i, j) => i < 3 ? tones('#d87a5a')[2] : step(tones('#f8c868'), 0.9 - j / 14, X, Y) : glass('#40587a'), on); b.box(x + 5, y, 1, 8, -4, '#e8e4dc'); } b.box(8, y + 8, 103, 2, 7, plain('#f4ece0', 0.8)); b.box(9, y + 4, 101, 4, 5, (X, Y, i) => i % 12 === 0 ? tones('#e8e0d4')[3] : tones('#5a9aa4')[(i + Y) % 7 < 2 ? 4 : 2]); for (let k = 0; k <= 8; k++) b.box(9 + k * 12.4, y - 2, 1, 10, 6, plain('#e8e0d4', 0.7)); }
  for (let r = 0; r < 8; r++) { b.box(120, 24 + r * 10, 12, 6, 1, r % 3 ? glass('#40587a') : glow, r % 3 === 0); b.box(119, 30 + r * 10, 14, 1, 8, plain('#d8a084', 0.8)); } for (let k = 0; k < 5; k++) b.box(126 - Math.abs(k - 2) * 2 + 0, 9 + k * 2, 2, 2, 12, '#ffd860', 1); b.fill(120, 8, 12, 12, 11, '#ffd860', (i, j) => { const a = Math.atan2(j - 5.5, i - 5.5), d = Math.hypot(i - 5.5, j - 5.5); return d < 3 + Math.max(0, Math.cos(a * 5 + 1.57)) * 3; }, 1);
  b.box(6, 102, 138, 4, 14, plain('#e8dcc8', 0.7)); b.box(14, 106, 122, F - 106, -3, (X, Y, i, j) => i % 15 < 2 ? tones('#8a6a4a')[3] : step(tones('#ffcc70'), 0.9 - j / 50 - (i % 15 === 8 ? 0.2 : 0), X, Y), 1); for (const x of [22, 108]) { b.fill(x, 116, 18, 14, 0, plain('#a86a5a', 0.5), (i, j) => j > 6 || (i > 1 && i < 5) || (i > 12 && i < 16)); }
  b.box(40, 98, 70, 9, 21, plain(GOLD, 0.6)); b.box(40, 98, 70, 2, 22, plain('#ffe8a8', 0.9)); for (let x = 44; x < 108; x += 6) b.box(x, 103, 2, 2, 23, '#fff4c8', 1); for (const x of [43, 104]) b.box(x, 107, 3, F - 107, 18, round(GOLD));
  b.box(62, 111, 26, F - 111, 1, plain('#e8c070', 0.8)); b.box(64, 113, 22, F - 113, -1, glass('#ffd890'), 1); b.box(74, 113, 2, F - 113, 1, plain('#c89a48', 0.7)); b.box(58, F - 2, 34, 3, 12, plain('#b8303a', 0.6)); for (const x of [30, 114]) { b.box(x, F - 8, 9, 8, 12, round('#b8623f')); b.leaf(x - 5, F - 25, 19, 18, null, x); }
});
const highrise = make(118, 142, (b, F) => {
  const w = conc('#b8a898', 5); b.box(5, 14, 108, F - 14, 0, w); b.box(3, 11, 112, 4, 5, conc('#d0c4b4')); tank(b, 16, 0, 4); tank(b, 32, 1, 4, '#6a8a98'); b.box(74, 1, 22, 11, 3, plaster('#c8a890', { seed: 4 })); dish(b, 104, 4); dish(b, 56, 5); line(b, 100, 0, 100, 11, 5, IRON);
  for (let r = 0; r < 7; r++) { const y = 18 + r * 14; b.box(5, y + 11, 108, 2, 4, conc('#8a8078')); for (let k = 0; k < 6; k++) { const x = 9 + k * 17.4, on = lit(k, r, 7, 0.5), h = hash(k, r, 8), c = ['#c87a5a', '#6a9aa0', '#d8b060', '#8a9a6a'][Math.floor(hash(k, r, 3) * 4)];
    b.box(x, y, 13, 11, -6, dark); b.box(x + 1, y + 1, 6, 9, -5, on ? glow : glass('#3a4a68'), on); b.box(x + 8, y + 1, 4, 10, -4, wood('#7a5a48', 4)); b.box(x - 1, y + 6, 15, 5, 6, h < 0.3 ? tin(c, k + r) : h < 0.65 ? plain(c, 0.6) : (X, Y, i) => i % 3 ? null : tones('#8a94a0')[3]); b.box(x - 1, y + 5, 15, 1, 8, plain('#d8ccbc', 0.8));
    if (h > 0.45) for (let q = 0; q < 4; q++) b.box(x + q * 3, y + 6, 3, 4 + (q + k) % 3, 9, (X, Y, i) => tones(['#e8dcc8', '#d85a4a', '#5a8ac0', '#f0c050'][(q + k + r) % 4])[i === 2 ? 1 : 3]); if (h < 0.2 || h > 0.86) { b.box(x + 13, y, 4, 5, 7, plain('#d8d8d4', 0.7)); b.box(x + 14, y + 2, 2, 2, 8, '#6a6a74'); } } }
  for (const [x, c] of [[8, '#4a8a80'], [80, '#b85a48']]) { b.box(x, F - 23, 30, 23, -2, tin(c, x, 0.2)); awning(b, x - 2, F - 27, 34, 6, 12, c, '#f0e4cc', 5); } b.box(10, F - 17, 24, 17, -4, glow, 1); for (let k = 0; k < 7; k++) b.box(11 + k * 3, F - 12, 2, 4, -2, plain(['#d85a4a', '#5a9a5a', '#e8c050'][k % 3], 0.7)); b.box(9, F - 8, 28, 8, 5, wood('#8a6244', 5));
  b.box(44, F - 25, 30, 25, 5, conc('#d0c4b4')); b.box(48, F - 20, 22, 20, -2, glow, 1); b.box(48, F - 20, 10, 20, 2, (X, Y, i, j) => i % 3 === 0 || j % 8 === 0 ? tones('#5a6a78')[3] : null); b.box(41, F - 28, 36, 4, 13, conc('#e0d4c4')); stairs(b, 59, F, 24, 2, '#c8bcac', 8); lamp(b, 58, F - 24, 13);
});
const billboard = make(84, 82, (b, F) => {
  for (const x of [12, 40, 67]) { b.box(x, 34, 4, F - 34, 0, round('#5a5a6c')); line(b, x + 2, 50, x + (x < 60 ? 18 : -14), F, -3, '#44445a', 2); } b.box(10, 55, 62, 2, 2, plain('#6a6a7c', 0.7)); b.box(2, 4, 80, 45, 5, plain('#4a4a5c', 0.6));
  b.box(5, 7, 74, 38, 7, (X, Y, i, j) => { const d = (x, y, rx, ry) => Math.hypot((i - x) / rx, (j - y) / ry), T = (c, v) => step(tones(c), v, X, Y);
    if ((i > 9 && i < 22 && j > 15) || (i > 13 && i < 18 && j > 6 && j <= 11) || (j > 11 && j <= 15 && Math.abs(i - 15.5) < 2 + (j - 11))) return j < 9 ? T('#e8484a', 0.7) : j > 21 && j < 30 ? T('#fff4e0', 0.8) : T('#2a9ab0', i < 13 ? 0.95 : 0.4);
    if (d(44, 20, 8, 10) < 1 && j > 13) { if ((i === 41 || i === 48) && j === 19) return [40, 24, 44]; if (j > 23 && j < 27 && Math.abs(i - 44) < 4 - (j - 24)) return [255, 250, 240]; return T('#d89a6a', i < 45 ? 0.85 : 0.5); } if (d(44, 15, 12, 11) < 1) return T('#3a2040', 0.5 + (i % 4 ? 0 : 0.3)); if (d(44, 41, 19, 12) < 1) return T('#ffd048', 0.7);
    return d(66, 9, 7, 7) < 1 ? T('#fff0a8', 0.9) : T((Math.floor(Math.atan2(j - 9, i - 66) * 5) & 1) ? '#f0609a' : '#d8447e', 0.75 - j / 90); }, 1);
  for (let x = 6; x < 80; x += 8) { b.box(x, 1, 1, 4, 9, IRON); b.box(x - 1, 0, 4, 2, 10, '#fff0b8', 1); } b.box(0, 49, 84, 2, 11, wood('#8a8a98', 7, false)); rail(b, 0, 44, 84, 6, 10, '#7a7a8c', 9); for (let y = 51; y < F; y += 5) b.box(68, y, 9, 1, 4, '#8a8a9c'); b.box(76, 50, 1, F - 50, 4, '#8a8a9c');
});
const ration = make(118, 78, (b, F) => {
  b.box(6, 24, 106, F - 24, 0, plaster('#d8b888', { worn: 0.3, seed: 9 })); b.roof(1, 7, 116, 17, TIN, { peak: 0.03, z: 13, mat: tin(TIN, 2), noRidge: 1 }); for (const [x, y] of [[20, 11], [62, 9], [96, 14]]) b.ball(x, y, 4, 3, 15, '#8a8078');
  b.box(12, 30, 62, 29, -6, glow, 1); for (const y of [37, 46]) { b.box(13, y, 60, 2, -2, wood('#8a5a38', 6, false)); for (let k = 0; k < 8; k++) b.ball(18 + k * 7, y - 2, 3.4, 3, -1, y < 40 ? '#d89a50' : ['#5a8ab0', '#c85a48', '#e0c068'][k % 3]); } b.box(10, 28, 66, 3, 5, plain('#4a8a7a', 0.7)); b.box(8, 57, 70, 5, 11, wood('#a87448', 7, false)); b.box(10, 62, 66, F - 62, 7, wood('#6a8a78', 5)); for (const x of [18, 28, 56]) { b.ball(x, 55, 4, 3, 13, '#d8a058'); }
  b.box(46, 48, 9, 9, 13, plain('#5a6a80', 0.7)); b.box(44, 47, 13, 2, 14, plain('#b8c0c8', 0.8));   // the scales
  b.box(82, 30, 24, 20, 4, wood('#7a4a34', 6)); b.box(84, 32, 20, 16, 5, plain('#2f4a44', 0.5)); for (let k = 0; k < 4; k++) { b.box(86, 34 + k * 3.6, 8 - k % 2 * 2, 1, 6, '#e8e0cc'); b.box(98, 34 + k * 3.6, 4, 1, 6, '#f0c860'); } sack(b, 82, F, 14, '#e0cca0'); sack(b, 94, F, 13, '#d0b888'); sack(b, 88, F - 9, 12, '#ecdcb4'); for (const x of [3, 109]) b.box(x, 26, 4, F - 26, 10, round('#8a6244')); lamp(b, 78, 28, 13); b.box(108, F - 12, 8, 12, 12, round('#4a78a8'));
});
const shack = k => make(84, 60, (b, F) => {   // built from whatever could be found
  const A = ['#a0a4a4', '#8a98a8', '#b89468'][k], C = ['#4a8a94', '#c07850', '#5a88b0'][k], m = tin(A, k + 2, 0.4), top = [19, 22, 20][k];
  b.box(5, top, 74, F - top, 0, m); b.box([8, 24, 6][k], top + 3, 20, F - top - 5, 2, k === 1 ? tin(C, 9, 0.2) : wood(C, 5)); b.box([28, 7, 27][k], top + 10, 15, F - top - 12, 1.5, k === 2 ? tin('#c86a58', 3, 0.1) : wood(k ? '#9a7a54' : '#b08a5c', 4, false)); b.box(68, top + 2, 11, F - top - 3, 2.5, k === 1 ? wood('#a88458', 4) : tin(['#d8a848', '', '#7a9a78'][k] || A, 6, 0.3));
  const wx = [12, 9, 30][k]; b.win(wx, top + 7, 10, 8, { frame: '#d8c4a0', lit: k !== 1, panes: '#7a5a44', z: 3 }); if (k === 1) b.box(wx - 1, top + 6, 12, 10, 5, (X, Y, i, j) => tones('#78a8c4')[(i + j) % 6 === 0 ? 4 : 2]);
  b.box(48, F - 29, 18, 29, 4, wood('#7a5a40', 3)); b.box(50, F - 27, 14, 27, -4, glow, 1); b.box(50, F - 27, 14, 19, 1, (X, Y, i, j) => { const c = [['#d84a48', '#f0c060'], ['#3a9a88', '#f0e4c8'], ['#e8a438', '#b84a78']][k]; return step(tones(j % 7 < 2 ? c[1] : c[0]), 0.6 + Math.sin(i * 1.2) * 0.3, X, Y); }, (i, j) => i < 13 - j / 4 || j < 3);
  b.fill(1, 5, 82, top - 4, 12, (X, Y, i, j) => k === 1 && i > 34 && i < 62 ? step(tones('#3f78b0'), 0.6 + Math.sin(i / 2 + j) * 0.16, X, Y) : tin(i < 38 ? A : ['#b87858', A, '#98a4a8'][k], k + 5, 0.5)(X, Y, i, j), (i, j) => i >= (top - 4 - j) * 0.35 && i < 82 - (top - 4 - j) * 0.35); b.box(1, top + 1, 82, 2, 13, plain('#6a5a54', 0.6));
  for (const [x, y] of [[14, 9], [40 + k * 5, 14], [72, 8]]) b.ball(x, y, 4, 3, 15, '#a89c90'); if (k !== 1) { b.ball(30 + k * 12, 9, 7, 4, 15, '#3a3844'); b.ball(30 + k * 12, 8, 3, 1.5, 16, A); } line(b, 66, 0, 66, 9, 14, '#6a6a78'); for (const j of [1, 4]) b.box(62, j, 9, 1, 14, '#8a8a98');
  if (k === 0) { jarOn(b, 36, F, 8); jarOn(b, 44, F, 9, '#a87048'); b.box(70, F - 14, 9, 14, 9, round('#4a7ab0')); } if (k === 1) { b.box(68, F - 12, 11, 12, 8, wood('#a87c4c', 4, false)); pots(b, F - 12, 71); pots(b, F, 38); } if (k === 2) { washing(b, 6, F - 14, 22, ['#e8dcc8', '#d85a4a', '#5a9ab8']); b.box(71, F - 13, 9, 13, 9, round('#c87848')); }
});

// ---------------------------------------------------------------- Accra
const partyhall = make(150, 122, (b, F) => {
  const w = plaster('#f4e4bc', { worn: 0.04, seed: 11 }); b.box(6, 20, 138, F - 20, 0, w); b.box(3, 16, 144, 5, 8, plain('#fff4d8', 0.8)); b.box(46, 8, 58, 12, 4, w); b.box(43, 5, 64, 4, 10, plain('#fff4d8', 0.85)); for (const [k, c] of [[0, GR], [1, GY], [2, GG]]) b.box(6, 22 + k * 3, 138, 3, 2, plain(c, 0.7));
  b.fill(68, 8, 13, 12, 7, plain('#2a2434', 0.4), (i, j) => { const a = Math.atan2(j - 6, i - 6), d = Math.hypot(i - 6, j - 6); return d < 2.6 + Math.max(0, Math.cos(a * 5 + 1.57)) * 3.8; });   // the black star
  flag(b, 26, 0, 17, three(GR, GY, GG), 15, 12); flag(b, 118, 0, 17, three(GR, GY, GG), 15, 12);
  for (const x of [12, 30, 110, 128]) { b.win(x, 38, 11, 20, { frame: '#fff4d8', panes: '#8a6a50', lit: x === 30 || x === 128 }); louvre(b, x - 5, 38, 4, 20, 3, '#3f7a68'); louvre(b, x + 12, 38, 4, 20, 3, '#3f7a68'); b.box(x - 6, 33, 23, 3, 9, plain('#fff4d8', 0.7)); b.win(x, 78, 11, 20, { frame: '#fff4d8', bars: '#6a7a78', lit: x === 12 || x === 110 }); }
  for (const x of [52, 88]) b.win(x, 36, 10, 24, { frame: '#fff4d8', lit: 1, panes: '#8a6a50' }); b.box(67, 35, 16, 27, 2, plain('#fff4d8', 0.7)); b.box(69, 37, 12, 25, -4, glow, 1);
  b.box(42, 72, 66, 4, 17, plain('#fff4d8', 0.8)); rail(b, 42, 61, 66, 12, 16, '#f0dcb0', 5); for (const [k, c] of [[0, GR], [1, GY], [2, GG]]) b.fill(50 + k * 17, 63, 16, 13, 19, (X, Y, i, j) => step(tones(c), 0.75 + Math.sin(i / 2) * 0.12 - j / 40, X, Y), (i, j) => j < 12 - Math.abs(i - 8) / 4); b.box(74, 54, 1, 8, 20, IRON); b.box(73, 52, 3, 3, 21, '#8a8a98');
  for (const x of [44, 54, 92, 102]) b.column(x, 76, 5, F - 80, '#fff4d8', 13); b.box(6, F - 14, 138, 14, 3, ashlar('#c89868', 12, 6)); b.door(65, F - 32, 20, 29, { frame: '#fff0cc', col: '#7a4a2c', d: 3, z: 2 }); stairs(b, 75, F, 38, 3, '#e8d4a8', 15); bunt(b, 8, 46, 68, 14, [GR, GY, GG]); bunt(b, 104, 143, 68, 14, [GR, GY, GG]); pots(b, F, 22, 120, 38, 106); lamp(b, 60, 82, 15); lamp(b, 87, 82, 15);
});
const buying = make(118, 90, (b, F) => {
  b.box(8, 30, 102, F - 34, -10, wood('#a07850', 6)); b.box(8, 30, 102, 14, -9, dark); b.roof(1, 9, 116, 20, TIN, { peak: 0.1, z: 14, mat: tin(TIN, 6, 0.4) }); for (const x of [4, 40, 74, 109]) { b.box(x, 31, 5, F - 31, 8, round('#8a6040')); line(b, x + 2, 42, x + (x < 100 ? 12 : -8), 32, 7, '#7a5438', 2); } b.box(3, F - 5, 112, 5, 4, wood('#8a6448', 8, false));
  for (let r = 0; r < 3; r++) for (let k = 0; k < 4 - r; k++) sack(b, 8 + k * 9 + r * 4, F - 4 - r * 9, 13, ['#dcc090', '#c8a878', '#e4d0a4'][(k + r) % 3]); b.ball(49, F - 7, 8, 6, 9, '#a87848'); heap(b, 49, F - 9, 7, '#8a4a30', 11);
  b.box(64, 38, 2, F - 42, 4, round('#5a5a6c')); b.box(54, 41, 22, 2, 6, plain('#8a8a9c', 0.8)); for (const [x, y] of [[55, 58], [74, 53]]) { line(b, x, 43, x - 4, y, 6, '#8a8a9c'); line(b, x, 43, x + 4, y, 6, '#8a8a9c'); b.ball(x, y + 1, 6, 2.5, 8, '#c8a050'); } heap(b, 55, 58, 4, '#8a4a30', 10); b.box(72, 49, 4, 4, 10, '#4a4a58');
  b.box(82, F - 21, 27, 4, 11, wood('#b88452', 6, false)); b.box(84, F - 17, 23, 13, 8, wood('#8a5c3c', 5)); b.box(87, F - 24, 10, 3, 13, plain('#f4ead0', 0.8)); b.box(100, F - 26, 5, 5, 13, plain('#5a8a6a', 0.7)); b.box(84, 38, 20, 13, -5, plain('#f0dcb0', 0.7)); b.fill(91, 40, 6, 9, -4, plain('#c86a34', 0.7), (i, j) => Math.hypot((i - 2.5) / 3, (j - 4) / 4.5) < 1); hang(b, 78, 32, 14); hang(b, 48, 32, 13);
});
const jail = make(84, 82, (b, F) => {
  const w = ashlar('#c0b094', 11, 6); b.box(5, 18, 74, F - 18, 0, w); b.box(2, 14, 80, 5, 7, plain('#e0d0b0', 0.7)); b.box(28, 6, 28, 12, 3, w); b.box(26, 3, 32, 4, 8, plain('#e0d0b0', 0.8)); for (let x = 4; x < 80; x += 4) { b.box(x, 10 + (x % 8 ? 1 : 0), 3, 1, 9, '#8a8a98'); b.box(x + 1, 9, 1, 4, 9, '#6a6a7a'); }
  b.quoins(5, 22, F - 28, '#e0d0b0'); b.quoins(79, 22, F - 28, '#e0d0b0', 1); for (const x of [12, 58]) { b.win(x, 32, 14, 13, { frame: '#dcc8a4', bars: '#5a5a6c' }); b.box(x + 2, 58, 10, 6, -3, dark); for (let k = 0; k < 4; k++) b.box(x + 2 + k * 3, 58, 1, 6, 1, '#6a6a7a'); }
  b.box(31, F - 34, 22, 34, 4, plain('#e0d0b0', 0.6)); b.box(34, F - 30, 16, 30, -1, (X, Y, i, j) => j % 9 === 0 ? tones('#7a8494')[1] : (i % 7 === 2 && j % 9 === 4) ? tones('#b0b8c4')[4] : step(tones('#5a6a7c'), 0.6 - i / 50, X, Y)); b.box(38, F - 25, 8, 5, 1, dark); for (const x of [40, 43]) b.box(x, F - 25, 1, 5, 2, '#a0a8b4'); b.box(46, F - 13, 2, 4, 2, GOLD); b.box(34, 24, 16, 4, 6, plain('#8a94a4', 0.7)); b.box(40, 28, 5, 4, 7, '#e0e8ff', 1); b.box(5, F - 7, 74, 7, 2, ashlar('#94887a', 12, 6)); stairs(b, 42, F, 22, 2, '#d0c0a4', 7);
});
const statue = make(44, 84, (b, F) => {
  const c = '#6f9a80'; b.box(3, F - 6, 38, 6, 6, ashlar('#c8bca4', 9, 5)); b.box(7, F - 30, 30, 25, 3, ashlar('#e4d8bc', 10, 6)); b.box(4, F - 33, 36, 4, 8, plain('#f4e8cc', 0.8)); b.box(12, F - 24, 20, 11, 5, plain('#b08a3c', 0.7)); b.box(14, F - 21, 16, 1, 6, '#e8c870'); b.box(14, F - 18, 12, 1, 6, '#e8c870');
  for (const x of [15, 23]) { b.box(x, F - 47, 6, 14, 5, round(c)); b.box(x - 1, F - 35, 8, 3, 7, plain(c, 0.6)); } b.fill(12, F - 66, 20, 24, 8, (X, Y, i, j) => step(tones(c), 0.9 - i / 26 - ((i * 2 + j) % 9 < 2 ? 0.3 : 0), X, Y), (i, j) => i > 1 - j / 12 && i < 18 + j / 20); line(b, 13, F - 64, 27, F - 46, 11, '#8ab89c', 2); b.ball(22, F - 71, 5, 6, 10, c); b.box(17, F - 77, 10, 3, 11, plain('#527a64', 0.6)); line(b, 30, F - 62, 38, F - 76, 11, '#7faa8e', 4); b.ball(39, F - 78, 2.6, 3, 12, '#8ab89c'); b.box(9, F - 62, 5, 17, 10, round(c));
});

// ---------------------------------------------------------------- Cairo
const palace = make(182, 126, (b, F) => {
  const w = ashlar('#ead2a0', 13, 6), T = '#fbf0d0'; b.box(5, 28, 172, F - 28, 0, w); b.box(2, 24, 178, 5, 9, plain(T, 0.8)); rail(b, 4, 16, 174, 9, 6, '#f0dcb0', 5);
  for (const x of [8, 146]) { b.box(x, 26, 28, F - 26, 5, w); pediment(b, x + 14, 13, 32, 13, 11, '#f0dcb0'); } b.box(62, 24, 58, F - 24, 8, w); b.box(58, 20, 66, 5, 16, plain(T, 0.85)); b.box(72, 9, 38, 12, 8, w); for (let k = 0; k < 5; k++) b.arch(75 + k * 7, 11, 4, 9, 4, dark); b.ball(91, 11, 17, 11, 12, '#5a9a80', true); finial(b, 91, 2, 4, 15); flag(b, 128, 4, 18, (i, j) => tones(j < 3 ? '#d83a3a' : j < 5 ? '#f8f4e8' : '#2a2434')[3], 14, 14); 
  for (const [x, z] of [[17, 5], [40, 0], [51, 0], [126, 0], [137, 0], [155, 5]]) { b.win(x, 38, 8, 19, { arch: 1, frame: T, z, lit: x % 3 === 0, panes: '#8a7460' }); b.box(x - 4, 60, 16, 2, z + 5, plain(T, 0.8)); b.win(x, 76, 8, 20, { frame: T, z, lit: x % 2, panes: '#8a7460' }); b.box(x - 3, 71, 14, 3, z + 5, plain(T, 0.8)); }
  b.box(5, 65, 172, 3, 6, plain(T, 0.65)); for (const x of [65, 76, 101, 112]) b.column(x, 26, 6, 44, T, 13); for (const [x, L] of [[85, 1]]) { b.win(x, 34, 12, 26, { arch: 1, frame: T, z: 8, lit: L, panes: '#8a7460' }); } b.balcony(66, 62, 50, 8, '#f0dcb0', {}); for (const x of [65, 76, 101, 112]) b.column(x, 76, 6, F - 80, T, 14);
  b.arch(81, 82, 20, F - 82, 12, plain(T, 0.7)); b.arch(83, 85, 16, F - 85, 4, glow, 1); b.box(90, 95, 2, F - 95, 6, plain(TEAK, 0.6)); b.box(5, F - 9, 57, 9, 3, ashlar('#c0a478', 12, 5)); b.box(120, F - 9, 57, 9, 3, ashlar('#c0a478', 12, 5)); stairs(b, 91, F, 40, 4, '#f0dcb4', 18); for (const x of [57, 119]) { b.box(x, F - 9, 7, 9, 14, round('#b8764a')); b.leaf(x - 3, F - 21, 13, 14, null, x); }
});
const mosque = make(150, 128, (b, F) => {
  const ab = (X, Y) => { const s = Math.floor(Y / 6) % 2, t = tones(s ? '#c4704c' : '#ecd4a4'), r = Math.floor(Y / 6), u = (X + (r % 2) * 7) % 14; return Y % 6 === 5 || u === 13 ? t[1] : step(t, 0.55 + (hash(Math.floor((X + (r % 2) * 7) / 14), r, 4) - 0.5) * 0.3, X, Y); }, T = '#f4e2b8';
  b.box(6, 54, 108, F - 54, 0, ab); merlons(b, 6, 47, 108, 4, T, 8); b.box(4, 53, 112, 3, 7, plain(T, 0.8)); b.box(26, 40, 44, 14, -2, ashlar(T, 8, 5)); for (let k = 0; k < 4; k++) b.arch(30 + k * 10, 42, 6, 11, -6, k % 2 ? glow : dark, k % 2); bulb(b, 48, 41, 20, 34, 6, (u, v, X, Y) => { const a = Math.asin(Math.max(-1, Math.min(1, u))) * 5, l = 0.95 - Math.abs(u + 0.34) * 0.6, q = Math.abs(((v * 7 + a) % 2 + 2) % 2 - 1), p = Math.abs(((v * 7 - a) % 2 + 2) % 2 - 1); return step(tones(q < 0.16 || p < 0.16 ? '#fbeac0' : '#cda873'), l, X, Y); }, 8);
  const mx = 128; b.box(mx - 12, 60, 24, F - 60, 5, ab); b.box(mx - 14, 57, 28, 4, 10, plain(T, 0.8)); b.box(mx - 8, 33, 16, 24, 6, round('#ecd4a4')); for (const x of [-5, 2]) b.arch(mx + x, 38, 4, 13, 3, dark); b.box(mx - 10, 30, 20, 4, 11, plain(T, 0.8)); rail(b, mx - 10, 25, 20, 6, 10, T, 3); b.box(mx - 5, 14, 10, 16, 6, round('#ecd4a4')); b.box(mx - 7, 12, 14, 3, 9, plain(T, 0.85)); bulb(b, mx, 13, 5, 9, 8, smooth('#ecd4a4'), 3); 
  b.box(53, 50, 44, F - 50, 7, ab); merlons(b, 53, 44, 44, 10, T, 8); b.box(51, 49, 48, 3, 13, plain(T, 0.85)); b.box(56, 53, 38, 5, 9, vine(COBALT, '#f4e8c8', GOLD, 12));
  niche(b, 60, 61, 30, F - 61, 7, T, (X, Y, i, j) => j < 20 && (i + Math.floor(j / 4) * 3) % 6 < 2 ? tones('#e8c890')[3] : step(tones('#a87458'), 0.4 + j / 120, X, Y), point, 7); niche(b, 66, F - 34, 18, 34, 1, GOLD, glow, point, 2); stairs(b, 75, F, 28, 2, '#e4cc9c', 13);
  for (const x of [12, 32, 102]) { const w = x > 100 ? 8 : 13; niche(b, x, 66, w, 24, x > 100 ? 0 : 0, T, (X, Y, i, j) => (i % 3 === 0 || j % 4 === 0) ? tones('#a87848')[2] : tones('#f0b850')[2], point, 4); if (w > 9) b.win(x + 2, F - 24, 9, 14, { frame: T, bars: '#5a4a48' }); } hang(b, 50, 78, 12); hang(b, 98, 78, 12);
});
const clinic = make(118, 84, (b, F) => {
  const w = plaster('#f6f2e6', { worn: 0.03, seed: 2 }); b.box(5, 18, 108, F - 18, 0, w); b.box(2, 14, 114, 5, 9, plain('#ffffff', 0.7)); b.box(5, 20, 108, 3, 2, plain('#5aa0a8', 0.7)); b.box(40, 7, 38, F - 7, 5, w); b.box(37, 4, 44, 4, 11, plain('#ffffff', 0.75)); tank(b, 14, 1, 2, '#8aa8b4'); rail(b, 84, 8, 28, 6, 5, '#b8c0c4', 4);
  b.fill(52, 12, 15, 15, 8, plain('#d8383a', 0.7), (i, j) => { const a = Math.hypot(i - 7, j - 7) < 7.4, c = Math.hypot(i - 10, j - 7) < 5.8; return a && !c; });   // the red crescent
  for (const x of [11, 25, 84, 98]) { b.win(x, 30, 9, 12, { frame: '#d4e4e4', panes: '#ffffff', lit: x === 25 || x === 98 }); b.box(x - 3, 27, 15, 2, 8, plain('#dce8e8', 0.8)); b.win(x, 54, 9, 13, { frame: '#d4e4e4', panes: '#ffffff', lit: x === 11 }); } for (const x of [43, 67]) b.win(x, 33, 8, 11, { frame: '#d4e4e4', panes: '#ffffff', z: 5, lit: 1 });
  b.box(5, 47, 108, 2, 4, plain('#5aa0a8', 0.6)); b.box(36, 47, 46, 4, 17, plain('#ffffff', 0.7)); for (const x of [38, 77]) b.box(x, 51, 3, F - 51, 14, round('#dce4e4')); b.box(48, 53, 22, F - 53, 7, plain('#5aa0a8', 0.6)); b.box(50, 55, 18, F - 55, 2, glow, 1); b.box(58, 55, 2, F - 55, 4, '#f4f8f8'); b.box(50, 68, 18, 2, 4, '#f4f8f8'); stairs(b, 59, F, 30, 2, '#dcdcd4', 12);
  for (const x of [8, 86]) { b.box(x, F - 9, 24, 3, 9, wood('#8a6a4c', 6, false)); for (const q of [2, 19]) b.box(x + q, F - 6, 2, 6, 8, IRON); } pots(b, F, 34, 80);
});
const factory = make(150, 118, (b, F) => {
  const m = brick('#b86c4c', 6, 4); for (const x of [21, 37]) { b.fill(x - 7, 2, 14, 60, -2, (X, Y, i, j) => { const u = (i + 0.5) / 14; return (j > 8 && j < 14 ? tones('#f0e0c4') : tones('#b0583f'))[Y % 4 === 3 ? 1 : u < 0.3 ? 4 : u < 0.6 ? 2 : 1]; }, (i, j) => Math.abs(i - 6.5) <= 5 + j / 30); b.box(x - 7, 0, 14, 4, 1, plain('#5a4450', 0.6)); }
  for (let k = 0; k < 5; k++) { const x = 48 + k * 19; b.fill(x, 20, 20, 22, 1, (X, Y, i, j) => i > 14 ? (j % 5 === 4 || i === 15 ? tones('#d8dce0')[3] : lit(k, j / 5 | 0, 3, 0.6) ? tones('#f8c868')[3] : tones('#6a98ac')[3]) : tin('#a0a4a8', 4)(X, Y, i, j), (i, j) => i > 14 ? j >= 0 : j >= (14 - i) * 1.35); b.box(x + 18, 19, 3, 23, 4, plain('#5a5a6a', 0.6)); }
  b.box(5, 41, 140, F - 41, 3, m); b.box(3, 39, 144, 4, 10, plain('#ecd8b0', 0.7)); b.box(5, F - 8, 140, 8, 5, conc('#a89c90')); for (const x of [8, 30, 52, 96, 118, 140]) b.box(x - 2, 43, 5, F - 43, 6, m);
  for (const x of [14, 36, 102, 124]) { b.win(x, 50, 13, 16, { frame: '#ecd8b0', panes: '#6a6470', z: 3, lit: x !== 36 }); b.box(x + 3, 50, 1, 16, 1, '#6a6470'); b.box(x + 10, 50, 1, 16, 1, '#6a6470'); b.win(x, 78, 13, 13, { frame: '#ecd8b0', panes: '#6a6470', z: 3, lit: x === 36 }); }
  b.box(56, 46, 38, 9, 9, plain('#3f7a86', 0.6)); b.fill(68, 44, 14, 13, 11, plain(GOLD, 0.75), (i, j) => { const a = Math.atan2(j - 6, i - 6.5), d = Math.hypot(i - 6.5, j - 6); return d > 2 && d < (Math.cos(a * 8) > 0 ? 6.6 : 4.9); });   // a gear wheel
  b.box(58, 63, 34, F - 63, 10, conc('#d0c0a8')); b.arch(61, 66, 28, F - 66, -4, (X, Y, i, j) => step([[70, 30, 40], [190, 70, 40], [250, 140, 50], [255, 214, 110]], j / 46 + (noise(X, Y, 7, 3) - 0.5) * 0.4, X, Y), 1); b.box(66, 88, 18, 11, 0, plain('#4a3a48', 0.5)); b.box(69, 84, 12, 5, 1, '#fff0a0', 1); for (const x of [59, 82]) b.box(x, 70, 9, F - 70, 13, (X, Y, i, j) => tones('#5a7a84')[j % 6 === 5 ? 0 : i < 2 ? 4 : 2]);
  for (const y of [70, 73]) b.box(6, y, 50, 2, 10, round('#8a98a0', false)); b.box(10, 70, 3, F - 70, 11, round('#8a98a0')); barrel(b, 98, F - 10, 13); barrel(b, 108, F - 10, 13); barrel(b, 103, F - 19, 13); lamp(b, 74, 60, 14);
});
const bakery = make(84, 66, (b, F) => {
  b.box(4, 16, 76, F - 16, 0, plaster('#e4c08c', { worn: 0.3, seed: 6 })); b.box(2, 12, 80, 5, 7, plain('#f4dcb0', 0.7)); b.box(12, 2, 14, 12, 3, brick('#b86c4c', 5, 3)); b.box(10, 0, 18, 3, 6, plain('#6a5050', 0.6)); for (let k = 0; k < 5; k++) b.ball(50 + k * 6, 11, 3.2, 2.4, 9, k % 2 ? '#d8b070' : '#c89858'); 
  b.arch(8, 24, 32, F - 24, 4, (X, Y, i, j) => brick('#c87850', 5, 3)(X, Y)); b.arch(13, 30, 22, 18, -5, (X, Y, i, j) => step([[90, 34, 40], [214, 84, 40], [255, 160, 60], [255, 236, 150]], j / 18 + (noise(X, Y, 5, 4) - 0.5) * 0.5, X, Y), 1); b.box(9, 48, 30, 3, 9, plain('#8a7a78', 0.7)); for (const x of [14, 22, 30]) b.ball(x, 47, 4, 2, 11, '#e8b468'); b.box(14, 53, 20, 5, -2, dark); for (let k = 0; k < 6; k++) b.ball(15 + k * 3.4, 57, 1.8, 1.8, 0, '#a87448');
  awning(b, 42, 20, 39, 9, 14, '#3f8a7a', '#f4e8cc', 5); b.box(45, 32, 32, 14, -5, glow, 1); b.box(45, 38, 32, 2, -1, wood('#8a5a38', 6, false)); for (let k = 0; k < 5; k++) b.ball(48 + k * 6.4, 36, 3, 2, 0, '#d89a50'); b.box(43, 46, 37, 4, 11, wood('#b07c4c', 6, false)); b.box(45, 50, 33, F - 50, 6, wood('#5a8a80', 5)); for (const [x, y] of [[49, 45], [57, 45], [65, 45], [73, 45], [53, 42], [61, 42], [69, 42]]) b.ball(x, y, 4, 2, 13, '#dca45c'); sack(b, 36, F, 11, '#ecdcb8'); hang(b, 41, 26, 15);
});

// ---------------------------------------------------------------- Tehran
const PB = '#d8a878', persian = make(150, 140, (b, F) => {
  const w = brick('#d09a6a', 6, 3), gl = glazed(TURQ, '#f4ecd0', GOLD, 10), blue = glazed(COBALT, TURQ, '#f4ecd0', 10);
  for (const cx of [20, 130]) { b.box(cx - 5, 34, 10, F - 34, 4, (X, Y, i, j) => { const k = 1.12 - i / 10 * 0.5, q = ((X * 1.6 + Y) % 12 + 12) % 12; return (q < 3 ? tones(TURQ)[3] : q > 9 ? tones(COBALT)[2] : tones(PB)[Y % 3 === 2 ? 1 : 3]).map(v => v * k); }); b.box(cx - 8, 30, 16, 5, 10, blue); rail(b, cx - 8, 24, 16, 6, 9, '#f0dcb4', 3); b.box(cx - 3, 13, 6, 17, 5, round(TURQ)); b.box(cx - 5, 11, 10, 3, 8, plain('#f0dcb4', 0.8)); bulb(b, cx, 12, 4, 7, 7, smooth(GOLD), 3); b.box(cx - 7, F - 16, 14, 16, 6, ashlar('#e8c898', 7, 5)); }
  b.box(52, 40, 46, 16, -1, vine(COBALT, '#f4ecd0', GOLD, 14)); bulb(b, 75, 42, 26, 38, 6, arabesque(TURQ, '#f4ecd0', '#1f5a94'), 8);
  b.box(26, 66, 98, F - 66, 0, w); b.box(25, 62, 100, 5, 5, gl); for (const x of [30, 106]) for (const y of [71, 100]) { niche(b, x, y, 14, 25, 0, TURQ, y > 90 ? (x < 50 ? glow : dark) : blue, point, 4); }
  b.box(46, 50, 58, F - 50, 7, PB); b.box(46, 50, 58, F - 50, 7.2, gl); b.box(52, 56, 46, F - 56, 8, blue); b.box(48, 47, 54, 4, 13, plain('#f0dcb4', 0.8)); b.box(54, 58, 42, 7, 9, (X, Y, i, j) => j === 0 || j === 6 ? tones('#f4ecd0')[3] : (Math.sin(i * 1.3) + Math.sin(i * 0.6 + j)) > 0.5 ? tones('#f8f4e4')[4] : tones('#24428a')[1]);
  niche(b, 57, 70, 36, F - 70, 7, '#f4ecd0', (X, Y, i, j) => { if (j < 26) { const r = Math.floor(j / 5), u = (i + (r % 2) * 4) % 8; return u === 0 || j % 5 === 4 ? tones('#1f4a84')[1] : tones(r % 2 ? '#4ab4b8' : '#e8dcb8')[u < 4 ? 3 : 2]; } return step(tones('#2c6a9a'), 0.6 - j / 150, X, Y); }, point, 9); niche(b, 66, F - 32, 18, 32, 0, GOLD, glow, point, 2); stairs(b, 75, F, 30, 2, '#e8d0a8', 13); hang(b, 73, 74, 6);
});
const teahouse = make(84, 68, (b, F) => {
  b.box(4, 15, 76, F - 15, 0, brick('#c8845c', 6, 3)); b.box(2, 11, 80, 5, 7, plain('#e8c898', 0.7)); for (const x of [18, 42, 66]) { b.ball(x, 11, 9, 8, 5, '#c89468', true); b.box(x - 2, 2, 4, 2, 7, '#ffd890', 1); } b.box(5, 17, 74, 4, 2, glazed(TURQ, '#f4ecd0', GOLD, 6));
  niche(b, 11, 26, 30, F - 26, 0, '#e8c898', glow, point, 7); b.box(14, F - 14, 24, 3, -2, wood('#8a5a38', 6, false)); b.box(20, F - 28, 9, 11, 0, round(GOLD)); b.ball(24, F - 29, 6, 3, 1, '#f0c860'); b.box(23, F - 35, 3, 5, 1, round(GOLD)); b.box(21, F - 17, 7, 3, 1, plain('#c89038', 0.7)); b.box(29, F - 24, 4, 2, 2, '#f0c860'); for (const x of [14, 33]) b.box(x, F - 17, 3, 3, 0, '#f4ecdc');
  niche(b, 47, 27, 28, F - 27, 0, '#e8c898', (X, Y, i, j) => step(tones('#7a4a48'), 0.3 + j / 60, X, Y), point, 6); rug(b, 50, 34, 22, 13, -2, '#a02838', GOLD); b.box(44, F - 13, 34, 8, 8, (X, Y, i, j) => (i + j) % 8 < 2 ? tones(GOLD)[3] : tones(j < 2 ? '#d84a4a' : '#a02838')[2]); b.box(45, F - 5, 32, 5, 5, wood('#7a4a30', 6)); for (const x of [50, 60]) { b.box(x, F - 16, 3, 3, 11, '#f4ecdc'); } b.box(68, F - 17, 7, 5, 11, plain('#3a7a94', 0.7));
  for (const x of [8, 43, 77]) hang(b, x, 22, 11); 
});
const stall = make(50, 48, (b, F) => {
  for (const x of [3, 44]) b.box(x, 10, 3, F - 10, 4, round('#8a5a38')); b.box(5, 16, 40, F - 20, -9, plain('#5a3440', 0.4)); awning(b, 1, 4, 48, 11, 12, '#a83038', '#f0dcb0', 6); b.box(0, 2, 50, 3, 13, wood('#7a4a30', 6, false));
  for (const [x, c] of [[8, '#c87a3a'], [17, '#d89a50'], [31, '#c87a3a'], [39, '#b86838']]) { b.box(x, 19, 1, 3, -2, '#8a7068'); b.ball(x, 25, 3.4, 3.6, -1, c); b.box(x - 2, 20, 4, 2, 0, plain(c, 0.9)); } b.box(22, 18, 6, 12, -3, glazed('#a02838', GOLD, COBALT, 6)); hang(b, 24, 13, 13);
  b.box(3, F - 15, 44, 4, 9, wood('#a87048', 6, false)); b.box(5, F - 11, 40, 11, 5, wood('#7a4a34', 5)); [['#d8482c'], ['#f0b030'], ['#8a5a30'], ['#6a9a48'], ['#e8d8a0']].forEach(([c], k) => { heap(b, 9 + k * 8, F - 14, 4, c, 12); b.box(5 + k * 8, F - 14, 8, 2, 11, plain('#d8b888', 0.7)); });
});
const fountain = make(50, 38, (b, F) => {
  oval(b, 25, F - 10, 24, 10, 3, glazed('#d8b888', TURQ, COBALT, 7)); oval(b, 25, F - 13, 24, 9, 6, plain('#f0dcb8', 0.75)); oval(b, 25, F - 13, 20, 6.5, 1, (X, Y) => step(tones('#38a0b0'), 0.6 + Math.sin(X / 2.4 + Y) * 0.3, X, Y)); b.box(22, F - 25, 7, 13, 8, round('#e8d4b0')); oval(b, 25, F - 26, 10, 3, 10, plain('#f0dcb8', 0.8)); oval(b, 25, F - 27, 8, 1.8, 11, plain('#6cc4cc', 0.8)); b.box(25, 1, 1, 9, 12, '#e4f8fc'); for (const s of [-1, 1]) for (let k = 0; k < 7; k++) b.box(25 + s * (2 + k), 2 + k * k * 0.28, 1, 2, 12, '#cdeef4'); for (const x of [16, 34]) b.box(x, F - 25, 1, 10, 11, '#cdeef4');
});
const truck = make(84, 50, (b, F) => {
  b.box(3, F - 13, 76, 4, 0, plain('#4a4858', 0.6)); b.fill(2, F - 35, 54, 22, 6, (X, Y, i, j) => { const v = 1.04 - Math.abs(j / 22 - 0.28) * 1.0; return j > 8 && j < 13 ? step(tones('#d8483c'), v, X, Y) : i % 18 === 17 ? tones('#c8ccd0')[1] : step(tones('#eceae0'), v, X, Y); }, (i, j) => { const e = Math.min(i, 53 - i), d = Math.abs(j - 10.5); return e > 3 || d < 7 + e; });
  for (const x of [14, 36]) { b.box(x, F - 39, 8, 4, 8, plain('#a8b0b8', 0.7)); b.box(x + 2, F - 41, 4, 2, 9, plain('#6a6a7a', 0.7)); } rail(b, 6, F - 39, 44, 5, 5, '#8a929a', 8); b.box(8, F - 13, 40, 5, 3, plain('#8a4038', 0.5));
  b.fill(58, F - 34, 22, 25, 7, plain('#3f78a8', 0.65), (i, j) => i < 15 || j > 9 || i < 15 + j / 2); b.box(57, F - 36, 17, 3, 9, plain('#6aa0c8', 0.8)); b.fill(63, F - 31, 13, 10, 2, glass('#8ac0d4'), (i, j) => i < 9 + j / 2); b.box(63, F - 19, 1, 9, 8, '#2a4a70'); b.box(65, F - 18, 3, 1, 9, '#e0e4e8'); b.box(78, F - 17, 4, 4, 9, '#fff0b8', 1); b.box(76, F - 11, 7, 3, 10, plain('#c8ccd0', 0.8)); b.box(55, F - 38, 2, 22, 4, round('#8a8a98'));
  for (const x of [13, 27, 68]) { b.ball(x, F - 6, 6.4, 6.4, 10, '#34323e'); b.ball(x, F - 6, 3, 3, 12, '#c8c4bc'); b.box(x - 1, F - 7, 2, 2, 13, '#5a5a68'); }
});
const oilsign = make(40, 60, (b, F) => {
  b.box(17, 26, 5, F - 26, 2, round('#8a929c')); b.box(10, F - 5, 20, 5, 6, conc('#b8aca0')); b.box(2, 3, 36, 27, 7, plain('#f0ece0', 0.7)); b.box(4, 5, 32, 23, 8, plain('#2a4a84', 0.6)); for (const s of [-1, 1]) line(b, 20 + s * 8, 26, 20 + s * 1.5, 11, 10, GOLD, 1); for (const y of [15, 19, 23]) b.box(20 - (y - 8) / 2, y, y - 7, 1, 10, GOLD); line(b, 14, 23, 23, 17, 10, GOLD); line(b, 26, 23, 17, 17, 10, GOLD);
  b.fill(16, 4, 8, 9, 11, (X, Y, i, j) => tones(j > 5 ? '#ffe890' : '#ff8a3a')[3], (i, j) => Math.abs(i - 3.5) < (j < 5 ? j * 0.7 : 9 - j), 1); b.box(0, 1, 40, 3, 11, plain('#d8483c', 0.7)); lamp(b, 7, 32, 8); lamp(b, 30, 32, 8);
});

// ---------------------------------------------------------------- South Africa
const school = make(182, 112, (b, F) => {
  const m = brick('#c0704c', 6, 4), T = '#f4e6c8'; b.box(5, 34, 172, F - 34, 0, m); for (const x of [26, 148]) stack(b, x, 4, 9, 14, 8, brick('#a85a42', 5, 3), '#d8c8ac'); b.roof(1, 9, 180, 23, '#a8b0b4', { peak: 0.05, z: 13, mat: tin('#a8b0b4', 8, 0.22) }); gable(b, 66, 5, 50, 29, 17, m, T, 3); b.box(84, 14, 14, 13, 17.5, plain(T, 0.7)); b.bell(91, 17); b.box(66, 34, 50, F - 34, 5, m); b.box(5, 60, 172, 2, 3, plain(T, 0.6));
  for (const x of [11, 28, 45, 124, 141, 158]) { b.win(x, 43, 12, 24, { frame: T, panes: '#fbf4e0', lit: x === 28 || x === 141 }); b.box(x + 3, 43, 1, 24, -3, '#fbf4e0'); b.box(x + 9, 43, 1, 24, -3, '#fbf4e0'); } b.box(5, F - 15, 172, 15, 2, plain('#3f7a78', 0.5)); b.box(5, F - 16, 172, 2, 4, plain(T, 0.7));
  b.box(58, 39, 66, 17, 12, (X, Y, i, j) => step(tones('#fbf6e6'), 0.7 + Math.sin(i / 3) * 0.1, X, Y)); b.box(62, 41, 13, 13, 13, plain('#2f4a94', 0.6)); b.box(64, 43, 9, 9, 14, '#fbf6e6'); line(b, 65, 44, 71, 50, 15, '#d8383a', 2); line(b, 71, 44, 65, 50, 15, '#d8383a', 2); [['#2f8a50', 0], ['#e8b830', 1], ['#2f4a94', 2], ['#d8483c', 3]].forEach(([c, k]) => { b.box(80 + k * 10, 43, 7, 9, 13, plain(c, 0.7)); });   // a cross in a box shows where to vote
  b.box(69, 60, 44, 4, 18, plain(T, 0.75)); for (const x of [71, 107]) b.column(x, 63, 4, F - 66, T, 14); b.box(79, 67, 24, F - 67, 7, plain(T, 0.65)); b.box(82, 70, 18, F - 70, -1, glow, 1); b.box(82, 70, 5, F - 70, 4, wood('#3f7a78', 5)); b.box(95, 70, 5, F - 70, 4, wood('#3f7a78', 5)); stairs(b, 91, F, 38, 2, '#dcc8a4', 15); lamp(b, 90, 65, 15); for (const x of [10, 128]) { b.box(x, F - 9, 36, 3, 9, wood('#a87848', 8, false)); for (const q of [3, 30]) b.box(x + q, F - 6, 3, 6, 7, round('#7a5438')); }
});
const headframe = make(84, 124, (b, F) => {
  const S = '#7a8494', s2 = '#5a6474'; line(b, 46, 18, 80, F - 2, -4, s2, 3); line(b, 40, 18, 68, F - 2, -6, s2, 2); for (let k = 1; k < 7; k++) line(b, 40 + k * 4, 18 + k * 14, 46 + k * 4.8, 18 + k * 14, -5, s2, 2);
  const L = y => 24 - (y - 18) * 0.12, R = y => 48 + (y - 18) * 0.12; for (let y = 24, k = 0; y < 98; y += 15, k++) { b.box(L(y), y, R(y) - L(y), 3, 5, plain(S, 0.7)); line(b, L(y), y + 2, R(y + 15), y + 15, 2, s2, 2); line(b, R(y), y + 2, L(y + 15), y + 15, 3, S, 2); } line(b, 24, 16, 13, F - 2, 7, S, 4); line(b, 48, 16, 60, F - 2, 7, S, 4); b.box(35, 24, 1, 74, 1, '#3a3848'); b.box(38, 24, 1, 74, 1, '#3a3848');
  b.box(17, 19, 40, 4, 10, plain('#a86a48', 0.7)); rail(b, 15, 12, 44, 7, 9, '#c8a070', 6); for (const x of [30, 44]) { b.fill(x - 10, 1, 20, 20, x < 40 ? 11 : 8, (X, Y, i, j) => { const d = Math.hypot(i - 9.5, j - 9.5); return d > 7.4 ? tones('#c85a44')[i < 9 ? 3 : 1] : tones('#a8a0a0')[3]; }, (i, j) => { const d = Math.hypot(i - 9.5, j - 9.5), a = Math.atan2(j - 9.5, i - 9.5); return d <= 10 && (d > 7.4 || d < 2.4 || Math.abs((a * 3 / 3.1416 + 6) % 1 - 0.5) < 0.12); }); } line(b, 52, 5, 82, F - 24, -8, '#3a3848'); b.box(36, 0, 2, 3, 13, '#ff6a4a', 1);
  b.box(8, F - 25, 60, 25, 9, brick('#b87452', 6, 4)); b.roof(5, F - 33, 66, 9, TIN, { peak: 0.06, z: 17, mat: tin(TIN, 5, 0.4), noRidge: 1 }); b.box(31, F - 19, 15, 19, 3, dark); b.box(33, F - 15, 11, 9, 5, plain('#d8a840', 0.6)); b.box(34, F - 13, 9, 3, 6, glow, 1); b.win(14, F - 18, 10, 9, { frame: '#e8d4ac', lit: 1, panes: '#7a5a4a', z: 9 }); b.win(52, F - 18, 10, 9, { frame: '#e8d4ac', lit: 1, panes: '#7a5a4a', z: 9 }); for (const x of [28, 46]) b.box(x, F - 21, 3, 21, 14, round('#8a6040'));
});
const dump = [84, 58, p => { p.E('#1a0c2a', 44, 54, 40, 4, 0.3); make(84, 58, (b, F) => {   // yellow waste rock, cut by the rain
  b.fill(1, 9, 82, F - 9, 0, (X, Y, i, j) => { const f = F - 9, u = (i - 41) / (24 + j * 0.42), g = noise(u * 34, j * 0.08, 3, 4), band = noise(X * 0.12, Y, 5, 8); return j < 3 + noise(X, 1, 8, 2) * 3 ? step(tones('#f0d48c'), 0.85 + (hash(X, Y, 1) - 0.5) * 0.2, X, Y) : step(tones(band > 0.62 ? '#c89850' : '#dcb868'), 0.8 - u * 0.3 - (g > 0.56 ? 0.34 : 0) + (hash(X, Y, 3) - 0.5) * 0.24 - j / f * 0.14, X, Y); }, (i, j) => Math.abs(i - 41) <= 22 + j * 0.42 + (noise(j, i < 41 ? 1 : 9, 5, 3) - 0.5) * 5 ? (hash(i, j, 5) > 0.97 ? 1.4 : 0) : false);
  for (let k = 0; k < 14; k++) { const x = 6 + hash(k, 1, 3) * 70; b.ball(x, F - 2 - hash(k, 2, 3) * 3, 2 + hash(k, 3, 3) * 2, 2, 4, '#c0985c'); }
})[2](p); }];
const home = make(82, 56, (b, F) => {
  b.box(5, 20, 72, F - 20, 0, brick('#d0a884', 7, 4)); b.box(5, F - 8, 72, 8, 1.5, plain('#a86a50', 0.55)); stack(b, 64, 2, 8, 12, 6, brick('#a85a42', 5, 3), '#c8b8a0'); b.roof(1, 6, 80, 14, TIN, { peak: 0.05, z: 12, mat: tin('#a4acb0', 3, 0.34) }); for (const x of [16, 48]) b.ball(x, 10, 3.4, 2.4, 14, '#a09488'); b.box(25, 3, 1, 6, 13, '#6a6a78'); b.box(21, 3, 9, 1, 13, '#8a8a98'); b.box(22, 5, 7, 1, 13, '#8a8a98');
  b.win(12, 28, 12, 12, { frame: '#f0e4c8', panes: '#8a6a50', lit: 1, shut: '' }); b.win(58, 28, 12, 12, { frame: '#f0e4c8', panes: '#8a6a50' }); b.box(58, 28, 5, 12, -2, (X, Y, i) => tones('#e8a0a0')[i % 2 ? 1 : 3]); b.box(31, F - 28, 20, 3, 11, tin('#b87858', 4, 0.2)); b.box(33, F - 24, 16, 24, 3, plain('#f0e4c8', 0.6)); b.box(35, F - 22, 12, 22, -1, (X, Y, i, j) => (i === 0 || i === 11 || (j % 10 > 2 && i > 2 && i < 9 && (j % 10 === 3 || i === 3)) ? tones('#4a80a0')[1] : tones('#4a80a0')[3])); b.box(44, F - 12, 2, 2, 1, GOLD); b.box(32, F - 2, 18, 2, 8, plain('#d8c8a8', 0.8)); pots(b, F, 24, 52); b.box(70, F - 11, 7, 11, 8, round('#5a84a0'));
});

export const BUILDINGS = {
  c28_tree: tree(52, 70, '#5f8a48', 5), c28_banyan: OLD.m_banyan, c28_acacia: SAVANNA.s_acacia,   // trees
  c28_parliament: parliament, c28_bungalow: bungalow, c28_cinema: cinema, c28_booth: booth, c28_tubewell: tubewell,
  c28_hotel: hotel, c28_highrise: highrise, c28_billboard: billboard, c28_ration: ration, c28_shack1: shack(0), c28_shack2: shack(1), c28_shack3: shack(2),
  c28_partyhall: partyhall, c28_buying: buying, c28_jail: jail, c28_statue: statue,
  c28_palace: palace, c28_mosque: mosque, c28_clinic: clinic, c28_factory: factory, c28_bakery: bakery,
  c28_mosque_ir: persian, c28_teahouse: teahouse, c28_stall: stall, c28_fountain: fountain, c28_truck: truck, c28_oilsign: oilsign,
  c28_school: school, c28_headframe: headframe, c28_dump: dump, c28_house: home,
};

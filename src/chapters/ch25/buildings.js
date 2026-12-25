// The buildings of chapter 25, the connected world from the 1970s to the 2000s.
//   Kerala    tiled houses with deep verandahs, a TV shop, the bottling plant, the village stage
//   Halls     the round council table, desks, the press stand
//   Port      the company office in glass and concrete, dock cranes, a container truck
//   Seattle   brick blocks with shops below, a burger bar, a bus shelter
//   Rising    a saw-tooth factory, a tower going up behind bamboo and green net, a building site
//   Planet    the domed summit hall, a health tent, two desert towers, the ruined power station
// The c25_ names and widths are the ones the map asks for, and every door stands over the tile you walk into.
import { brick, ashlar, plaster, wood, plain, round, tones, tiles } from '../../core/facade.js';
import { hash, noise, step } from '../../core/land.js';
import { make, line, sack, dark, glow, awning } from '../ch15/buildings.js';
import { gable, stack, drum } from '../ch11/buildings.js';
import { stairs, rail } from '../ch18/buildings.js';
import { GOODS as LEAFY } from '../ch17/goods.js';

const WHITE = '#f4f1e6', CREAM = '#f0e6cc', IRON = '#343644', STEEL = '#9aa6b4', RED = '#c23a34', ORANGE = '#d8722e', YELLOW = '#f0c038', TERRA = '#b8512f', TEAK = '#7a4a2c', NIGHT = '#2a2c3c', RUST = '#a85a34';

// ---- skins
// a curtain of glass: each pane holds a piece of sky or a lit room, with thin metal between
const curtain = (tint, cw = 7, ch = 9, lit = 0.12, s = 1, bar = '#d4dce0') => (X, Y, i, j, w, h) => {
  const a = i % cw, d = j % ch, c = Math.floor(i / cw), r = Math.floor(j / ch), t = tones(tint);
  if (d === ch - 1) return tones(bar)[1]; if (a === cw - 1) return tones(bar)[i > w * 0.7 ? 1 : 2];
  if (hash(c, r, s) < lit) return d > ch - 4 && hash(c, r, s + 4) < 0.5 ? tones('#8a5a3c')[2] : step(tones('#f4c468'), 0.9 - d / ch * 0.5, X, Y);
  const sky = noise(X + Y * 0.6, Y * 1.7, 24, s) - 0.5, glint = ((X + Y) % 61) < 7 || ((X + Y) % 61) === 10; return step(t, 0.72 - j / h * 0.42 + sky * 0.5 + (hash(c, r, s + 2) - 0.5) * 0.2 + (glint ? 0.3 : 0) - (i > w * 0.76 ? 0.2 : 0), X, Y);
};
const corr = (hex, n = 4, up = true) => (X, Y, i, j) => { const k = (up ? i : j) % n, s = up ? j : i; return step(tones(hex), [0.86, 0.6, 0.34, 0.5][k % 4] + (noise(X, Y, 13, 5) - 0.5) * 0.2 - (s % 27 === 26 ? 0.24 : 0) - (noise(X * 3, Y * 0.4, 9, 7) > 0.8 ? 0.2 : 0), X, Y); };
const conc = (hex, w = 22, h = 14) => (X, Y, i, j) => { const e = i % w === w - 1 || j % h === h - 1; return step(tones(hex), 0.56 + (noise(X, Y, 11, 4) - 0.5) * 0.3 + (hash(X, Y, 3) - 0.5) * 0.12 - (e ? 0.3 : 0) - (hash(X >> 1, 4, 2) < 0.14 ? 0.12 : 0), X, Y); };
const shutter = hex => (X, Y, i, j) => step(tones(hex), [0.8, 0.55, 0.25][j % 3], X, Y);
const canvas = (hex, n = 13) => (X, Y, i, j) => step(tones(hex), 0.72 + Math.sin(i / n * 6.28) * 0.15 - j / 160 + (noise(X, Y, 8, 3) - 0.5) * 0.14, X, Y);
const ell = (b, cx, cy, rx, ry, z, m, hole) => b.fill(cx - rx, cy - ry, rx * 2, ry * 2, z, typeof m === 'string' ? plain(m, 0.6) : m, (i, j) => { const q = Math.hypot((i + 0.5 - rx) / rx, (j + 0.5 - ry) / ry); return q <= 1 && (!hole || q >= hole); });
const tyre = (b, cx, F, r, z = 10) => { b.ball(cx, F - r, r, r, z, '#3a3842'); b.ball(cx, F - r, r * 0.5, r * 0.5, z + 2, '#b4b8c0'); };
const dish = (b, cx, y, r, z = 14) => {   // a bowl tipped to the upper left on a short mast
  b.box(cx, y, 2, r + 7, z - 3, round('#6a707c')); b.box(cx - 3, y + r + 6, 8, 2, z - 2, plain('#5a5e6a')); ell(b, cx, y, r, Math.round(r * 0.86), z, '#8a94a2'); ell(b, cx - 1, y - 1, r - 1, Math.round(r * 0.8), z + 1.4, (X, Y, i, j) => step(tones('#dfe4ea'), 0.3 + Math.hypot(i / r - 0.7, j / r - 0.6) * 0.5, X, Y));
  line(b, cx, y, cx + r - 2, y - r + 1, z + 5, '#5a606c', 1); b.box(cx + r - 3, y - r, 3, 3, z + 6, '#3a3e4a');
};
const tvs = ['#3ad0c0', '#e85a8a', '#f4b43a', '#6a8aff'];
const tv = (b, x, y, w, h, z, s) => { b.box(x, y, w, h, z, plain('#4a4452', 0.6)); b.box(x + 1, y + 1, w - 4, h - 3, z + 0.4, (X, Y, i, j, W, H) => j > H * 0.62 ? tones(tvs[(s + 1) % 4])[2] : i > W * 0.35 && i < W * 0.62 && j > 1 ? tones('#fff2d0')[3] : tones(tvs[s % 4])[j ? 3 : 4], 1); b.box(x + w - 2, y + 2, 1, 1, z + 1, '#e8e0d0'); };
// draw a picture with its top rows cut away, for places where someone stands just behind
const low = (w, h, cut, f) => make(w, h - cut, (b, F) => { const fill = b.fill; b.fill = (x, y, ...a) => fill(x, y - cut, ...a); f(b, F + cut); });
const lights = (b, x, y, w, z, cols) => { for (let k = 0; k * 5 < w; k++) b.box(x + k * 5, y + (k % 3 === 1 ? 1 : 0), 2, 2, z, cols[k % cols.length], 1); };
const lamps = (b, xs, y, z = 12) => { for (const x of xs) { b.box(x, y, 1, 4, z, IRON); b.box(x - 2, y + 4, 5, 2, z + 1, plain('#4a5a52', 0.7)); b.box(x - 1, y + 6, 3, 2, z, '#ffe08a', 1); } };
const lattice = (b, x, y, w, h, z, hex) => {   // a steel leg or beam with crossed bracing
  const t = tones(hex); b.fill(x, y, w, h, z, (X, Y, i, j) => { const up = h > w, q = up ? j : i, a = up ? i : j, L = up ? w : h; if (a < 2) return t[a ? 3 : 4]; if (a >= L - 2) return t[a === L - 1 ? 0 : 1]; const p = q % (L * 2), d = p < L ? p : L * 2 - p; return Math.abs(d - a) < 1.3 ? t[2] : null; });
};

// ---------------------------------------------------------------- Kerala, the 1970s
const LATER = brick('#b0603e', 9, 5), kerala = o => make(80, 86, (b, F) => {
  b.box(9, 42, 62, F - 42, 0, plaster(o.wall, { worn: 0.14, seed: o.s, under: LATER })); b.box(5, F - 7, 70, 7, 8, LATER); b.box(4, F - 9, 72, 3, 10, plain(o.floor, 0.7));
  gable(b, 24, 3, 32, 15, 6, wood('#8a5a38', 3), '#6a3e26', 3); for (let k = 0; k < 4; k++) b.box(33 + k * 4, 11, 2, 6, 4, dark); b.box(39, 0, 2, 4, 9, plain('#d8b058', 0.7));
  b.roof(2, 17, 76, 22, TERRA, { peak: 0.13, z: 12, moss: o.moss, beam: '#7a4a30' });
  for (const x of [15, 57]) b.win(x, F - 32, 8, 13, { frame: WHITE, bars: '#6a4a3a', shut: o.shut }); b.door(35, F - 34, 11, 24, { frame: WHITE, col: o.door, arch: false, d: 2 });
  for (const x of [10, 27, 50, 67]) b.column(x, 43, 4, F - 51, o.post, 9); rail(b, 13, F - 17, 14, 8, 8, o.post, 3); rail(b, 54, F - 17, 14, 8, 8, o.post, 3);
  stairs(b, 40, F, 18, 3, '#c8a88c', 11); b.box(40, 43, 1, 5, 10, '#6a4a34'); b.box(39, 48, 3, 4, 10, '#ffd880', 1); b.pot(2, F - 8, '#b8623f', '#4f8a3c'); b.pot(72, F - 8, '#b8623f', o.bloom);
  if (o.dish) dish(b, 65, 11, 7); if (o.wash) { line(b, 11, F - 26, 27, F - 26, 9, '#d8ccb0', 1); for (let k = 0; k < 3; k++) b.box(14 + k * 4, F - 25, 4, 7 - k % 2 * 2, 9, plain(['#e8a02e', '#d84a7a', '#f4f0e0'][k], 0.7)); }
});
const tvshop = low(112, 104, 13, (b, F) => {   // a new concrete shop full of glowing sets
  b.box(6, 24, 100, F - 24, 0, plaster('#e4d8b8', { worn: 0.07, seed: 6, under: brick('#b06a4c', 6, 3) })); rail(b, 6, 14, 100, 11, 5, '#d8ccb0', 6); b.box(4, 24, 104, 4, 9, plain('#f4ecd0', 0.7));
  b.box(10, 30, 92, 15, 6, plain('#1f7a88', 0.6)); b.box(10, 30, 92, 2, 7, plain('#8ad8d0', 0.8)); b.box(10, 43, 92, 2, 7, plain(YELLOW, 0.8));
  for (const [x, s] of [[17, 0], [85, 2]]) tv(b, x, 32, 12, 10, 9, s); for (let q = 0; q < 2; q++) for (const [x, y, w, h] of q ? [[62, 33, 2, 6], [64, 37, 2, 3], [66, 33, 2, 6]] : [[48, 33, 8, 2], [51, 33, 2, 8]]) b.box(x, y, w, h, 9, '#fff4d0'); b.box(65, 40, 1, 1, 9, '#fff4d0'); b.box(64, 39, 2, 2, 9, '#fff4d0');
  b.box(12, 48, 88, F - 55, -7, dark); b.box(12, 47, 88, 5, 4, shutter('#8a92a0')); for (let r = 0; r < 3; r++) { for (let k = 0; k < 6; k++) tv(b, 16 + k * 14, 55 + r * 13, 11, 10, -3, k + r * 3); b.box(13, 65 + r * 13, 86, 2, 0, plain('#8a6040', 0.7)); }
  for (const x of [6, 101]) b.box(x, 45, 6, F - 45, 6, plain('#2a94a0', 0.6)); b.box(3, F - 7, 106, 7, 9, conc('#b0a48c', 18, 7)); for (const x of [15, 90]) { b.box(x, F - 15, 10, 9, 12, wood('#b88a54', 5, false)); b.box(x + 4, F - 15, 2, 9, 12.5, plain('#e4d0a0', 0.7)); }
  dish(b, 37, 21, 7); dish(b, 76, 21, 6);
});
const plant = make(148, 118, (b, F) => {   // the bottling plant: sheet iron, a steel tank, bottles on a belt
  drum(b, 110, 24, 32, F - 24, 4, corr('#a8b4c0', 9, false)); b.ball(126, 24, 16, 6, 6, '#c8d2dc'); for (const y of [38, 60, 82]) b.box(109, y, 34, 2, 7, plain('#6a7480', 0.6)); for (let k = 0; k < 14; k++) b.box(134, 26 + k * 6, 6, 1, 9, '#5a606c'); for (const x of [133, 140]) b.box(x, 22, 1, F - 26, 9, '#5a606c');
  stack(b, 76, 5, 9, 30, 4, brick('#9a5a48', 4, 3), '#c8b8a4', 1); b.box(6, 48, 102, F - 48, 0, corr('#b8c0c4')); b.roof(2, 29, 110, 18, '#a85a40', { peak: 0.05, z: 10, mat: corr('#a85a40'), beam: '#5a4a48' });
  for (const x of [30, 58]) { drum(b, x, 24, 10, 7, 13, corr('#c4ccd4')); b.ball(x + 5, 24, 6, 3, 14, '#d8e0e4'); }
  b.box(6, F - 14, 102, 14, 2, brick('#a86048', 6, 4)); b.box(66, 55, 34, 24, 4, plain('#f0e6cc', 0.7)); b.box(68, 57, 30, 20, 4.5, plain('#2f7a64', 0.6)); for (const x of [75, 82, 89]) { b.box(x, 61, 3, 4, 6, plain('#d8f0d8', 0.8)); b.box(x - 1, 65, 5, 10, 6, round('#a8dcc0')); }
  for (const x of [11, 73, 87]) b.win(x, 86, 9, 11, { frame: '#d8d4c4', panes: '#d8d4c4', lit: x > 70 });
  b.box(25, 64, 34, F - 64, 3, plain('#5a646c', 0.6)); b.box(28, 68, 28, F - 68, -7, glow, 1); b.box(28, 66, 28, 6, 4, shutter('#8a94a0')); b.box(28, F - 21, 11, 3, -3, plain('#4a4e58')); for (let k = 0; k < 3; k++) { b.box(29 + k * 4, F - 28, 2, 7, -2, '#7ac0a0'); b.box(29 + k * 4, F - 30, 1, 2, -2, '#d8f4e4'); } b.box(39, F - 25, 16, 25, -3, wood('#4a6a60', 4)); b.box(46, F - 25, 1, 25, -2, '#26382f');
  b.box(100, 58, 24, 5, 10, round('#c08040', false)); b.box(98, 58, 5, F - 58, 10, round('#c08040')); for (const y of [70, 92]) b.box(97, y, 7, 3, 11, plain('#8a5a30', 0.6)); ell(b, 118, 60, 5, 5, 12, '#c23a34', 0.55);
  for (let k = 0; k < 3; k++) { b.box(64 + k * 11, F - 11, 10, 11, 9, wood('#c89a5c', 4, false)); for (let q = 0; q < 3; q++) b.box(65 + k * 11 + q * 3, F - 14, 2, 4, 8, '#8ad0b0'); } b.box(3, F - 3, 142, 3, 8, conc('#a89c88', 20, 9));
});
const stage = make(112, 58, (b, F) => {   // the village stage with its curtain and marigolds
  b.box(11, 12, 90, 27, -3, (X, Y, i, j) => step(tones('#9c2f48'), 0.6 + Math.sin(i / 1.6) * 0.3 - j / 120, X, Y)); for (const x of [8, 100]) { b.box(x, 5, 4, F - 24, 6, round('#8a5a38')); b.ball(x + 2, 5, 3, 3, 8, '#e8b848'); }
  b.box(6, 8, 100, 5, 7, plain('#d89038', 0.7)); for (let k = 0; k < 12; k++) b.fill(8 + k * 8, 13, 8, 6, 6, plain(k % 2 ? '#f0c040' : '#3a8a6a', 0.6), (i, j) => j < 4 || (i > 1 && i < 6)); for (let k = 0; k < 30; k++) { const y = 21 + Math.sin((k % 10) / 9 * Math.PI) * 6; b.ball(13 + k * 3, y, 1.8, 1.8, 7, k % 2 ? '#f49a28' : '#ffd23c'); }
  lights(b, 12, 5, 88, 10, ['#fff0b8', '#ffd070']); b.box(3, F - 21, 106, 5, 10, wood('#b88454', 8)); b.box(4, F - 16, 104, 16, 8, wood('#8a5a3a', 6)); for (let k = 0; k < 7; k++) b.fill(6 + k * 15, F - 16, 13, 8, 9.5, plain(k % 2 ? '#f0e0b0' : '#d84a5a', 0.65), (i, j) => j < 4 + Math.sin(i / 12 * Math.PI) * 4);
  b.box(27, F - 33, 1, 12, 12, '#5a606c'); b.ball(27.5, F - 34, 2, 2, 13, '#3a3e4a'); b.box(82, F - 32, 12, 11, 12, plain('#3a3440', 0.6)); ell(b, 88, F - 26, 4, 4, 13, '#8a8494'); stairs(b, 56, F, 24, 4, '#c08a58', 13);
});
const teastall = make(46, 50, (b, F) => {
  for (const x of [4, 39]) b.box(x, 12, 3, F - 12, 5, round('#8a6040')); b.box(8, 20, 30, F - 34, -3, wood('#7a5438', 5)); b.box(9, 24, 28, 2, 1, plain('#b88c5c', 0.7)); for (let k = 0; k < 5; k++) b.box(11 + k * 5, 19, 3, 5, 0, round(['#c23a34', '#e0a838', '#4a8a6a', '#d8d0b8', '#8a5a9a'][k]));
  awning(b, 1, 5, 44, 11, 11, '#2e7a5a', CREAM, 6); b.box(2, F - 19, 42, 4, 9, wood('#c09060', 8, false)); b.box(4, F - 15, 38, 15, 6, corr('#7ab0b0')); ell(b, 13, F - 23, 5, 4, 12, round('#c8ccd4')); b.box(17, F - 25, 4, 2, 12, '#b0b4bc'); b.box(12, F - 29, 3, 2, 12, '#5a5a62'); b.box(9, F - 19, 9, 2, 12, '#ff9a4a', 1);
  for (const x of [25, 30, 35]) { b.box(x, F - 23, 3, 4, 12, '#f4ece0'); b.box(x, F - 23, 3, 1, 12.5, '#a8683c'); } b.box(22, 19, 1, 3, 9, IRON); b.box(21, 22, 3, 4, 9, '#ffd98a', 1);
});
const well = make(30, 40, (b, F) => {
  for (const x of [3, 24]) b.box(x, 5, 3, F - 14, 5, round('#7a5236')); b.box(1, 4, 28, 3, 8, wood('#9a6a44', 7, false)); ell(b, 15, F - 16, 13, 5, 6, ashlar('#c07a58', 6, 4)); ell(b, 15, F - 16, 9, 3, 1, '#243848'); b.fill(2, F - 15, 26, 15, 5, brick('#a85a40', 6, 4), (i, j) => j > 4 - Math.sqrt(Math.max(0, 1 - ((i - 12.5) / 13) ** 2)) * 1 && j < 11 + Math.sqrt(Math.max(0, 1 - ((i - 12.5) / 13) ** 2)) * 4);
  ell(b, 15, 9, 3, 3, 9, '#5a5a62', 0.4); line(b, 16, 10, 16, F - 23, 9, '#e0cc9c', 1); b.box(13, F - 25, 7, 6, 10, round('#8a929c'));
});

// ---------------------------------------------------------------- the halls
const chair = (b, x, y, z = 8) => { b.box(x - 4, y - 8, 8, 6, z, plain('#3a5080', 0.6)); b.box(x - 3, y - 2, 6, 3, z + 2, plain('#4a64a0', 0.7)); };
const council = make(156, 70, (b, F) => {   // a ring of polished wood round a deep red floor
  for (let k = 0; k < 15; k++) { const a = Math.PI * (1.03 + k / 14 * 0.94); chair(b, 78 + Math.cos(a) * 68, 34 + Math.sin(a) * 23, 4); }
  const top = (X, Y, i, j) => step(tones('#a8683c'), 0.62 + (noise(X * 0.5, Y * 3, 7, 2) - 0.5) * 0.4 - j / 200, X, Y); b.fill(8, 30, 140, 34, 7, wood('#6a3a28', 6), (i, j) => Math.hypot((i - 69.5) / 70, (j - 9) / 24) <= 1); ell(b, 78, 36, 71, 23, 10, top); ell(b, 78, 36, 71, 23, 11, '#d8a060', 0.965); ell(b, 78, 38, 52, 14, 3, '#7a4028'); ell(b, 78, 39, 50, 13, 0, (X, Y, i, j) => { const q = Math.hypot((i - 50) / 50, (j - 13) / 13); return q > 0.86 && q < 0.93 ? tones('#d8b058')[3] : step(tones('#8a3048'), 0.5 + (noise(X, Y, 6, 3) - 0.5) * 0.4, X, Y); });
  b.box(65, 48, 26, F - 48, 1, plain('#8a3048', 0.55)); for (const x of [63, 91]) b.box(x, 48, 2, F - 49, 11, plain('#d8a060', 0.7)); for (let k = 0; k < 15; k++) { const a = Math.PI * (1.03 + k / 14 * 0.94), x = 78 + Math.cos(a) * 61, y = 37 + Math.sin(a) * 18; b.box(x - 3, y - 1, 6, 3, 13, plain(WHITE, 0.8)); if (k % 3 === 1) { b.box(x + 4, y - 4, 1, 4, 13, '#4a4a56'); b.box(x + 3, y - 6, 3, 2, 14, '#ffe09a', 1); } }
  for (const x of [20, 40, 116, 136]) { b.box(x - 4, x < 30 || x > 126 ? 50 : 57, 8, 2, 13, plain('#f4f0e4', 0.7)); }
});
const desk = make(54, 40, (b, F) => {
  b.box(2, F - 22, 50, 7, 9, (X, Y, i, j) => step(tones('#a87448'), 0.72 + (noise(X * 0.6, Y * 3, 6, 2) - 0.5) * 0.36, X, Y)); b.box(3, F - 15, 48, 12, 3, wood('#7a4c30', 8)); b.box(5, F - 13, 14, 11, 6, wood('#8a5838', 14, false)); for (const y of [F - 11, F - 6]) b.box(10, y, 4, 1, 8, '#e4c068'); b.box(37, F - 13, 12, 13, 6, wood('#8a5838', 12, false));
  b.box(33, F - 35, 14, 11, 12, plain('#4a4c5a', 0.6)); b.box(34, F - 34, 12, 8, 12.5, (X, Y, i, j) => j % 3 === 1 && i < 9 ? tones('#d8fff4')[3] : tones('#2aa4a0')[j < 2 ? 3 : 2], 1); b.box(38, F - 24, 4, 3, 11, '#4a4c5a'); for (let k = 0; k < 3; k++) b.box(8 + k, F - 25 - k * 2, 11, 2, 11 + k, plain(k % 2 ? '#e0d8c0' : WHITE, 0.8)); b.box(24, F - 24, 6, 3, 11, plain('#c23a34', 0.6)); b.box(23, F - 26, 8, 2, 12, plain('#e05a4c', 0.7));
  b.box(20, F - 12, 15, 9, 10, plain('#3a5080', 0.6)); b.box(18, F - 4, 19, 3, 12, plain('#4a64a0', 0.7)); b.box(26, F - 1, 3, 1, 10, '#3a3e4a');
});
const press = make(88, 64, (b, F) => {
  b.box(8, 3, 72, F - 24, -2, (X, Y, i, j) => step(tones('#3a64a0'), 0.56 + Math.sin(i / 2.2) * 0.16, X, Y)); b.box(6, 2, 76, 3, 5, round('#c8ccd4', false)); for (const x of [16, 32, 56, 72]) ell(b, x, 20, 5, 5, 0, '#b4d0f0', 0.7); for (const x of [6, 79]) b.box(x, 2, 3, F - 18, 5, round('#c8ccd4'));
  b.box(3, F - 20, 82, 5, 9, plain('#5a7090', 0.7)); b.box(4, F - 15, 80, 15, 6, wood('#3f5478', 10)); b.box(37, F - 40, 16, 5, 13, wood('#b87c4c', 8, false)); b.box(39, F - 35, 12, 18, 11, wood('#96603c', 6)); ell(b, 45, F - 27, 4, 4, 12, '#d8b858', 0.5); for (const x of [41, 45, 49]) { b.box(x, F - 45, 1, 6, 14, '#4a4c5a'); b.box(x - 1, F - 47, 3, 3, 15, '#2c2e3a'); }
  for (const x of [12, 74]) { for (const d of [-6, 0, 6]) line(b, x, F - 15, x + d, F - 1, 12, '#6a6e7a', 1); b.box(x - 6, F - 23, 13, 9, 14, plain('#3a3c48', 0.6)); ell(b, x + (x < 40 ? 6 : -6), F - 19, 3, 3, 16, '#8ab4d0'); b.box(x - 2, F - 26, 6, 3, 14, '#2c2e3a'); b.box(x - 5, F - 22, 2, 2, 15, '#ff5a4a', 1); } for (const x of [14, 74]) { b.box(x - 4, 7, 8, 5, 8, plain(IRON, 0.7)); b.box(x - 3, 12, 6, 2, 8, '#fff8dc', 1); }
});

// ---------------------------------------------------------------- the port
const office = make(152, 126, (b, F) => {   // glass floors on concrete legs, a lit lobby below
  b.box(6, 24, 140, F - 24, 0, conc('#b8bcc4')); b.box(3, 21, 146, 5, 10, plain('#e0e2e4', 0.7)); b.box(3, 26, 146, 3, 9, plain(ORANGE, 0.7)); for (let f = 0; f < 3; f++) { const y = 31 + f * 21; b.box(10, y, 132, 17, -4, curtain('#5c98b4', 9, 18, 0.3, 3 + f)); b.box(5, y + 17, 142, 4, 6, conc('#d0d2d2', 36, 9)); } for (const x of [5, 38, 71, 104, 139]) b.box(x, 29, 8, 65, 4, conc('#c4c6c8', 9, 21));
  b.box(12, 98, 128, F - 98, -9, (X, Y, i, j) => step(tones('#4a5468'), 0.6 - j / 60, X, Y)); for (const [x, w] of [[16, 34], [102, 34]]) { b.box(x, 100, w, F - 104, -7, curtain('#d8b070', 11, 22, 0.75, 8)); b.box(x + 6, F - 12, 12, 7, -5, plain('#7a5238', 0.6)); }
  b.box(54, 96, 44, F - 96, 4, conc('#d0d2d2', 44, 9)); b.box(58, 101, 36, F - 101, -5, glow, 1); for (const x of [58, 75.5, 92]) b.box(x, 101, 2, F - 101, -2, plain('#4a5464', 0.7)); for (const x of [72, 79]) b.box(x, F - 14, 1, 6, 0, '#f4e8c0'); b.box(48, 93, 56, 4, 13, plain(ORANGE, 0.7)); for (const x of [8, 138]) b.box(x, 95, 7, F - 95, 6, conc('#c8caca', 8, 11));
  b.box(24, 10, 34, 11, 4, corr('#aab4bc')); for (const x of [30, 46]) { ell(b, x, 14, 5, 3, 6, '#5a626e'); } b.box(64, 13, 16, 8, 3, conc('#a8acb0')); dish(b, 116, 9, 8); line(b, 92, 0, 92, 21, 6, '#7a828e', 1); b.box(91, 0, 3, 2, 7, '#ff5a4a', 1); rail(b, 6, 15, 140, 6, 2, '#a0a8b0', 7); stairs(b, 76, F, 38, 3, '#c4c4bc', 11); b.pot(46, F - 8, '#8a8e96', '#4f8a3c'); b.pot(100, F - 8, '#8a8e96', '#4f8a3c');
});
const crane = make(92, 142, (b, F) => {   // a dock crane astride the quay
  const O = '#d4642c'; for (const x of [2, 81]) { lattice(b, x, 42, 9, F - 52, x < 40 ? 5 : 3, O); b.box(x - 2, F - 11, 13, 6, 8, plain('#4a4e5a', 0.6)); for (const d of [0, 8]) tyre(b, x + d, F, 4, 10); b.box(x - 1, F - 24, 11, 3, 7, plain(YELLOW, 0.8)); }
  line(b, 12, 60, 24, 44, 4, O, 3); line(b, 80, 60, 68, 44, 4, O, 3); lattice(b, 0, 32, 92, 11, 9, O); b.box(0, 30, 92, 3, 11, plain('#f08a48', 0.8)); line(b, 46, 6, 6, 30, 6, '#c0c6d0', 1); line(b, 46, 6, 86, 30, 6, '#c0c6d0', 1); lattice(b, 41, 6, 10, 26, 7, O); b.box(43, 2, 6, 4, 9, plain('#f08a48', 0.7)); b.box(45, 0, 2, 2, 10, '#ff5a4a', 1);
  b.box(34, 43, 24, 15, 13, plain('#e4e2d8', 0.65)); b.box(36, 46, 20, 7, 12, curtain('#6ab0c8', 7, 8, 0, 3)); b.box(33, 42, 26, 2, 15, plain('#4a4e5a', 0.7)); for (const x of [40, 52]) b.box(x, 58, 1, 31, 8, '#5a606c'); b.box(33, 88, 26, 3, 10, plain(YELLOW, 0.7)); b.box(31, 91, 30, 16, 8, corr('#2f74a4')); b.box(31, 91, 30, 2, 9, plain('#5a9cc4', 0.8)); b.box(31, 105, 30, 2, 9, plain('#1f4a70', 0.5));
  for (let k = 0; k < 11; k++) b.box(76, 46 + k * 7, 5, 1, 9, '#e8d8b0');
});
const truck = make(60, 42, (b, F) => {
  b.box(1, 4, 40, 25, 4, corr(ORANGE)); b.box(1, 3, 40, 2, 7, plain('#f08a48', 0.8)); b.box(1, 27, 40, 2, 7, plain('#8a4020', 0.6)); for (const x of [1, 39]) b.box(x, 3, 2, 26, 7, plain('#e87c3c', 0.6)); b.box(2, 29, 56, 4, 5, plain('#3a3c48', 0.6));
  b.box(43, 9, 15, 21, 8, plain('#3f68a0', 0.65)); b.box(43, 8, 14, 2, 10, plain('#7aa0d0', 0.8)); b.box(47, 12, 10, 8, 5, curtain('#8ac0d4', 11, 9, 0, 2)); b.box(48, 22, 1, 5, 9, '#28446c'); b.box(56, 23, 3, 3, 11, '#fff0b0', 1); b.box(41, 5, 2, 20, 9, round('#c8ccd4')); b.box(54, 28, 5, 3, 10, plain('#c8ccd4', 0.7)); for (const x of [9, 19, 50]) tyre(b, x, F, 5);
});

// ---------------------------------------------------------------- Seattle, 1999
const sash = (b, x, y, w, h, T, lit) => { b.win(x, y, w, h, { frame: T, lit }); b.box(x, y + (h >> 1), w, 1, -1, plain(T, 0.7)); };
const street = o => make(120, 96, (b, F) => {   // shops below, rooms above, holiday lights along the cornice
  const m = brick(o.wall, 6, 4), G = F - 40; b.box(4, 14, 112, F - 14, 0, m); b.box(1, 8, 118, 5, 10, plain(o.trim, 0.7)); b.box(3, 13, 114, 3, 6, plain(o.trim, 0.45)); for (let k = 0; k < 14; k++) b.box(5 + k * 8, 13, 3, 4, 9, plain(o.trim, 0.65)); lights(b, 5, 19, 110, 5, ['#ff5a4a', '#ffd44a', '#6ae08a']);
  for (let k = 0; k < 5; k++) { const x = 13 + k * 21; sash(b, x, 26, 11, 17, o.trim, hash(k, o.s, 5) > 0.45); b.box(x - 3, 22, 17, 3, 3, plain(o.trim, 0.75)); } for (const x of [4, 111]) b.quoins(x === 4 ? 4 : 116, 18, 28, o.trim, x > 9);
  b.box(3, G - 8, 114, 9, 7, plain(o.sign, 0.55)); b.box(3, G - 9, 114, 2, 9, plain('#e8c878', 0.7)); o.mark(b, G - 7); lamps(b, [28, 92], G - 14, 13); b.box(4, G + 1, 112, F - G - 1, 2, plain(o.shop, 0.5)); b.box(10, G + 5, 66, F - G - 14, -6, glow, 1); o.goods(b, F); for (const x of [8, 31, 54, 76]) b.box(x, G + 3, 3, F - G - 10, 5, plain(o.shop, 0.85)); awning(b, 6, G + 1, 74, 7, 13, o.awn, WHITE, 6); b.box(8, F - 9, 70, 9, 5, plain(o.shop, 0.7)); for (let k = 0; k < 3; k++) b.box(12 + k * 22, F - 7, 17, 5, 3, plain(o.shop, 0.35));
  b.box(82, G + 3, 21, F - G - 3, 5, plain(o.shop, 0.85)); b.box(85, G + 6, 15, F - G - 6, -5, wood(o.door, 7)); b.box(87, G + 9, 11, 13, -4, glow, 1); b.box(97, F - 12, 2, 3, 0, '#f0cc68'); stairs(b, 92, F, 18, 2, '#b8b0ac', 9); b.box(106, G + 8, 8, 14, 5, plain('#e8dcc0', 0.7)); b.box(107, G + 10, 6, 5, 5.5, plain('#4a8aa0', 0.6)); b.box(107, G + 17, 5, 1, 6, '#8a7a6a');
});
const food = street({ wall: '#9c5644', trim: '#dcc8a4', s: 2, sign: '#2a5a48', shop: '#33614e', awn: '#2f7a54', door: '#7a4630', mark: (b, y) => { for (const [x, c, l] of [[50, '#e04a3a', 1], [58, '#f0a830', 0], [66, '#8ac04a', 1]]) { b.ball(x, y + 4, 3, 3, 9, c); if (l) b.box(x, y, 2, 1, 10, '#a8d86a'); } }, goods: (b, F) => { for (let k = 0; k < 9; k++) { b.box(12 + k * 7, F - 18, 6, 5, -2, wood('#a87848', 3, false)); for (let q = 0; q < 2; q++) b.ball(14 + k * 7 + q * 3, F - 19, 2, 2, 0, ['#e04a3a', '#f0a830', '#7ab84a', '#c85ab0'][k % 4]); } } });
const music = street({ wall: '#7a5a72', trim: '#c8b8b0', s: 7, sign: '#5a2f5c', shop: '#6a3a50', awn: '#c23a4a', door: '#3f4a6a', mark: (b, y) => { for (const x of [46, 60, 74]) { b.ball(x, y + 6, 2, 2, 9, '#ffe08a'); b.box(x + 1, y, 1, 6, 9, '#ffe08a'); b.box(x + 1, y, 4, 2, 9, '#ffe08a'); } }, goods: (b, F) => { for (let k = 0; k < 5; k++) { const x = 18 + k * 13; if (k % 2) { b.ball(x, F - 14, 4, 4, 0, '#c8783a'); b.ball(x, F - 19, 3, 3, 0, '#c8783a'); b.box(x - 0.5, F - 30, 2, 11, 1, '#5a3a2a'); ell(b, x, F - 16, 1.5, 1.5, 1, '#3a2428'); } else { b.box(x - 5, F - 25, 10, 10, 0, plain(['#e85a6a', '', '#4a9ac0', '', '#e8b840'][k], 0.6)); ell(b, x, F - 20, 4, 4, 1, '#2a2430'); b.box(x - 1, F - 21, 2, 2, 2, '#f0d070'); } } } });
const burger = make(152, 100, (b, F) => {   // the burger bar, bright as a lantern in the rain
  b.box(4, 26, 144, F - 26, 0, brick('#b86a50', 7, 4)); b.box(4, 34, 144, 6, 4, plain('#f4e4c0', 0.7)); b.fill(1, 18, 150, 16, 11, (X, Y, i, j) => j < 3 || j > 13 ? tones(YELLOW)[j < 3 ? 3 : 1] : step(tones(RED), 0.82 - j / 30 + (i % 6 === 0 ? -0.26 : 0), X, Y)); lights(b, 5, 31, 142, 14, ['#fff0b0', '#ffd070']);
  b.box(8, 42, 92, 38, 3, plain('#f4e4c0', 0.6)); b.box(11, 45, 86, 32, -6, glow, 1); for (let k = 0; k < 4; k++) { const x = 15 + k * 21; b.box(x + 6, 45, 1, 5, -3, '#5a4a48'); b.box(x + 3, 50, 7, 3, -2, plain(RED, 0.6)); b.box(x + 4, 53, 5, 1, -2, '#fffbe0', 1); b.box(x - 1, 63, 4, 14, -3, plain(RED, 0.65)); b.box(x + 12, 63, 4, 14, -3, plain(RED, 0.55)); b.box(x + 4, 66, 8, 2, -1, plain('#f4f0e4', 0.8)); b.box(x + 7, 68, 2, 9, -2, '#8a8e9a'); b.box(x + 5, 63, 2, 3, 0, '#e04a3a'); } for (const x of [32, 53, 74]) b.box(x, 43, 2, 36, 1, plain('#f4e4c0', 0.7));
  for (let k = 0; k < 23; k++) b.box(8 + k * 4, F - 15, 4, 8, 4, plain(k % 2 ? WHITE : RED, 0.65)); b.box(4, F - 6, 144, 6, 5, conc('#a89c94', 20, 8));
  b.box(108, 42, 32, F - 42, 4, plain('#f4e4c0', 0.6)); b.box(113, 60, 22, F - 60, -5, glow, 1); for (const x of [113, 123.5, 133]) b.box(x, 60, 2, F - 60, -2, plain(RED, 0.6)); for (const x of [121, 127]) b.box(x, 76, 1, 7, 0, '#fff4c8'); b.box(104, 56, 40, 4, 13, plain(RED, 0.7));
  ell(b, 124, 43, 17, 12, 15, '#ffd44a'); ell(b, 124, 43, 15, 10, 16, '#fff0c4'); b.ball(124, 41, 10, 7, 17, '#d8883c', true); b.box(114, 41, 20, 2, 18, '#7ac04a'); b.box(114, 43, 20, 3, 18, plain('#7a3f28', 0.6)); b.box(115, 46, 19, 3, 18, plain('#d8883c', 0.6)); for (const x of [120, 125, 129]) b.box(x, 37, 1, 1, 19, '#fff0c4'); stairs(b, 124, F, 26, 2, '#c0b4a8', 9); drum(b, 34, 8, 12, 10, 6, corr('#8a929c')); drum(b, 62, 11, 18, 7, 6, corr('#9aa2ac', 4, false));
});
const block = make(152, 100, (b, F) => {   // a taller block of meeting rooms
  const T = '#d4bca4'; b.box(4, 6, 144, F - 6, 0, brick('#8a5262', 6, 4)); b.box(1, 2, 150, 5, 9, plain(T, 0.7)); for (const x of [4, 50, 98, 140]) b.box(x, 7, 7, F - 7, 4, brick('#9c6070', 6, 4)); lights(b, 5, 21, 142, 7, ['#ff5a4a', '#ffd44a']);
  for (let r = 0; r < 2; r++) { const y = 26 + r * 20; b.box(4, y + 16, 144, 2, 5, plain(T, 0.6)); for (const x of [15, 33, 62, 80, 109, 126]) sash(b, x, y, 10, 13, T, hash(x, r, 4) < 0.5); }
  b.box(4, 66, 144, 5, 8, plain(T, 0.7)); b.box(4, 71, 144, F - 71, 1, ashlar('#a8948c', 14, 6)); for (const x of [13, 107]) { b.box(x, 75, 33, 16, 3, plain(T, 0.65)); b.box(x + 2, 77, 29, 12, -5, glow, 1); for (const q of [10, 20]) b.box(x + q, 77, 2, 12, -1, plain(T, 0.6)); for (let k = 0; k < 3; k++) { b.ball(x + 7 + k * 9, 85, 2, 2, -3, '#5a3a40'); b.box(x + 5 + k * 9, 86, 5, 3, -3, ['#4a6a8a', '#8a4a4a', '#4a7a5a'][k]); } }
  b.box(56, 70, 40, 5, 14, plain('#44304a', 0.7)); b.box(59, 75, 34, F - 75, 5, ashlar('#d0baa8', 9, 6)); b.box(65, 77, 22, F - 77, -5, wood('#5a3a34', 5)); for (const x of [67, 78]) b.box(x, 79, 7, 9, -4, glow, 1); b.box(75.5, 77, 1, F - 77, -3, '#281a20'); lamps(b, [61, 90], 76, 13); stairs(b, 76, F, 26, 2, '#c8bcb4', 9);
});
const shelter = make(44, 46, (b, F) => {
  b.box(4, 12, 36, F - 20, -2, curtain('#7aa8bc', 12, 14, 0, 4)); b.box(0, 6, 44, 5, 12, plain('#4a5a6a', 0.7)); b.box(0, 11, 44, 1, 11, '#fff0c0', 1); for (const x of [2, 39]) b.box(x, 11, 3, F - 11, 8, round('#5a6a7a')); b.box(29, 14, 9, 14, 3, plain('#f0e8d4', 0.7)); b.box(30, 16, 7, 5, 3.5, plain('#c23a4a', 0.6)); b.box(30, 23, 6, 1, 4, '#8a7a6a'); b.box(30, 25, 5, 1, 4, '#8a7a6a');
  b.box(6, F - 12, 30, 3, 8, wood('#b07c4c', 8, false)); b.box(6, F - 18, 30, 3, 5, wood('#966440', 8, false)); for (const x of [8, 32]) b.box(x, F - 9, 2, 9, 6, round('#4a4e5a'));
});
const car = make(40, 28, (b, F) => {
  b.fill(8, 4, 23, 10, 5, plain('#4a78b0', 0.7), (i, j) => i >= 5 - j * 0.6 && i <= 18 + j * 0.6); b.fill(11, 6, 8, 7, 3, curtain('#a8d0e0', 9, 8, 0, 3), (i, j) => i >= 3 - j * 0.6); b.fill(21, 6, 7, 7, 3, curtain('#a8d0e0', 9, 8, 0, 5), (i, j) => i <= 3 + j * 0.6); b.box(1, 13, 38, 8, 8, (X, Y, i, j) => step(tones('#3f6aa0'), 0.86 - j / 12, X, Y)); b.box(2, 12, 36, 2, 9, plain('#7aa4d4', 0.8)); b.box(20, 14, 1, 6, 8.5, '#24406a'); b.box(22, 15, 3, 1, 9.5, '#dce4ec'); b.box(0, 19, 40, 3, 10, plain('#c0c6ce', 0.6)); b.box(36, 15, 3, 3, 11, '#fff0b0', 1); b.box(1, 15, 2, 3, 11, '#ff5a4a', 1); for (const x of [9, 30]) tyre(b, x, F, 5);
});

// ---------------------------------------------------------------- the rising cities
const factory = make(184, 134, (b, F) => {   // toys and phones by the million under a saw-tooth roof
  const m = conc('#cfc4ac', 28, 17); b.box(6, 46, 172, F - 46, 0, m); for (let k = 0; k < 7; k++) { const x = 5 + k * 25; b.fill(x, 24, 25, 23, 5, corr('#8a96a4', 4, false), (i, j) => i < 19 && j >= 21 - i * 1.1); b.box(x + 19, 25, 6, 22, 2, curtain('#e8c880', 7, 6, 0.5, k)); b.box(x + 18, 23, 8, 2, 9, plain('#5a6472', 0.7)); } b.box(3, 46, 178, 4, 9, plain('#8a7a68', 0.7));
  for (let r = 0; r < 2; r++) for (let k = 0; k < 11; k++) { const x = 11 + k * 15; b.win(x, 55 + r * 19, 11, 11, { frame: '#e4dcc8', panes: '#8a94a0', lit: hash(k, r, 3) < 0.66 }); if (k % 4 === 2 && r) { b.box(x + 1, 80, 9, 6, 7, plain('#d8d8d0', 0.7)); ell(b, x + 6, 83, 2, 2, 8, '#6a727c'); } } for (const y of [70, 89]) b.box(6, y, 172, 3, 4, plain('#a89c84', 0.7)); b.box(176, 50, 4, F - 50, 6, round('#6a7480'));
  b.box(3, F - 5, 178, 5, 8, conc('#a89c8c', 22, 9)); b.box(66, 93, 52, F - 93, 5, conc('#b4a890', 50, 12)); b.box(71, 98, 42, F - 98, -8, glow, 1); b.box(71, 98, 42, 8, 2, shutter('#8a94a0')); for (const [x, y, c] of [[73, 14, '#d8722e'], [100, 14, '#3a7ab0'], [102, 24, '#d8a83a']]) b.box(x, F - y, 10, 10, -4, wood(c, 5, false)); b.box(62, 91, 60, 4, 14, corr('#c23a34', 4)); for (const x of [68, 114]) for (let k = 0; k < 5; k++) b.box(x, F - 25 + k * 5, 3, 5, 7, plain(k % 2 ? IRON : YELLOW, 0.7));
  b.box(126, 95, 46, 16, 6, plain('#c23a34', 0.6)); b.box(126, 95, 46, 2, 7, plain('#f0a060', 0.8)); b.ball(136, 103, 4, 5, 8, '#f0c878'); for (const x of [132, 140]) b.ball(x, 98, 2, 2, 9, '#f0c878'); b.box(145, 98, 7, 11, 8, plain('#3a3e4e', 0.6)); b.box(146, 99, 5, 4, 8.5, '#8ae0d0', 1); for (let k = 0; k < 6; k++) b.box(146 + (k % 3) * 2, 105 + (k >> 1 & 1) * 2, 1, 1, 9, '#f4f0e0'); b.box(157, 101, 10, 5, 8, '#ffd44a'); for (const x of [159, 165]) b.ball(x, 107, 2, 2, 9, '#3a3440');
  for (let k = 0; k < 4; k++) b.box(12 + k * 12, F - 15, 11, 12, 10, wood(['#c89a5c', '#b88850'][k % 2], 6, false)); for (let k = 0; k < 2; k++) b.box(18 + k * 13, F - 26, 11, 11, 9, wood('#d0a468', 6, false)); for (const x of [130, 142, 154]) b.box(x, F - 16, 9, 13, 10, round(['#3a7a8a', '#c86a3a', '#3a7a8a'][(x - 130) / 12]));
});
const rising = make(120, 156, (b, F) => {   // glass creeps up behind the bamboo and the green net
  const T = 74; b.box(12, T, 96, F - T, 0, conc('#a4aab0')); b.box(16, T + 4, 88, F - T - 22, -2, curtain('#4c94b4', 9, 11, 0.16, 5)); for (const x of [12, 56, 104]) b.box(x, T, 5, F - T, 4, plain('#d8dcdc', 0.65));
  b.box(20, F - 17, 80, 17, -6, dark); for (let k = 0; k < 9; k++) b.box(12 + k * 11, F - 17, 10, 17, 5, corr(k % 2 ? '#3a7ab0' : '#5a94c0')); b.box(10, F - 19, 100, 3, 8, plain(YELLOW, 0.7));
  for (let f = 0; f < 4; f++) { const y = 22 + f * 13; b.box(16, y + 3, 88, 10, -9, (X, Y, i, j) => step(tones('#6a6670'), 0.2 + j / 40, X, Y)); b.box(11, y, 98, 4, 6, conc('#c0b8a8', 26, 9)); for (let k = 0; k < 6; k++) b.box(14 + k * 18, y + 4, 4, 9, 2, round('#a8a094')); } for (let k = 0; k < 12; k++) b.box(14 + k * 8, 15, 1, 7, 3, '#a85a38');
  b.box(70, 24, 40, 62, 9, (X, Y, i, j) => (i + j) % 9 === 0 || j % 15 === 14 ? tones('#2a6a48')[1] : (hash(X, Y, 3) < 0.13 ? null : step(tones('#4a9a68'), 0.62 + Math.sin(i / 3 + j / 9) * 0.2, X, Y))); for (let k = 0; k < 7; k++) b.box(8 + k * 9, 18, 1, 66, 11, '#c8a45c'); for (let k = 0; k < 6; k++) b.box(6, 26 + k * 11, 62, 1, 12, '#e0c07c'); for (let k = 0; k < 3; k++) line(b, 8 + k * 18, 82, 26 + k * 18, 40, 10, '#b08c48', 1);
  lattice(b, 58, 8, 7, 78, 13, YELLOW); lattice(b, 6, 8, 112, 6, 15, YELLOW); b.box(8, 14, 14, 9, 14, conc('#8a8a8c', 7, 9)); b.box(66, 14, 9, 9, 16, plain('#f4e8c0', 0.7)); b.box(68, 16, 6, 4, 14, '#5a94ac'); line(b, 61, 0, 14, 8, 14, '#c8ccd0', 1); line(b, 61, 0, 104, 8, 14, '#c8ccd0', 1); b.box(60, 0, 3, 8, 14, plain(YELLOW, 0.7)); b.box(83, 4, 2, 2, 17, '#ff5a4a', 1); b.box(97, 14, 1, 20, 16, '#3a3e4a'); b.box(91, 34, 13, 4, 16, round('#a85a38', false));
});
const site = low(120, 106, 10, (b, F) => {   // columns, steel rods, a cement silo and its tower of scaffolding
  b.box(4, F - 34, 112, 34, 0, (X, Y, i, j) => step(tones('#a07c58'), 0.5 + (noise(X, Y, 7, 3) - 0.5) * 0.8 + (hash(X, Y, 2) - 0.5) * 0.24 - j / 160, X, Y), (i, j) => j > 4 + noise(i, 2, 9, 4) * 7 - Math.sin(i / 111 * Math.PI) * 4);
  b.box(8, F - 46, 68, 7, 5, conc('#bab2a4', 17, 9)); for (let k = 0; k < 4; k++) { const x = 10 + k * 19; b.box(x, F - 68, 8, 58, 4, conc('#b0a898', 9, 14)); for (const d of [1, 4, 6]) b.box(x + d, F - 82, 1, 15, 3, '#a8502e'); b.box(x, F - 74, 8, 1, 4, '#c86a40'); } b.box(8, F - 28, 68, 5, 5, conc('#aaa294', 17, 9)); for (let k = 0; k < 9; k++) b.box(6 + k * 9, F - 86, 1, 74, 9, '#c8a45c'); for (const y of [80, 58, 36]) b.box(4, F - y, 76, 1, 10, '#e4c680'); b.box(6, F - 60, 34, 2, 11, wood('#b88a58', 8, false));
  drum(b, 84, 19, 28, 49, 6, corr('#d8d4c8', 14, false)); b.ball(98, 19, 14, 7, 8, '#ece8dc'); b.fill(84, 68, 28, 14, 6, round('#b0aca4'), (i, j) => i >= j * 0.85 && i < 28 - j * 0.85); for (const x of [84, 109]) b.box(x, 66, 3, F - 68, 8, round('#5a6472')); line(b, 86, 70, 109, F - 6, 7, '#6a7480', 1); line(b, 109, 70, 86, F - 6, 7, '#6a7480', 1); b.box(84, 28, 28, 6, 8, plain('#3a7ab0', 0.65)); for (let k = 0; k < 11; k++) b.box(109, 20 + k * 5, 5, 1, 10, '#7a828e');
  for (const [x, y] of [[14, 0], [28, 0], [42, 0], [21, 8], [35, 8], [28, 16]]) { b.ball(x + 6, F - 5 - y, 7, 4, 13, '#d4c8b0'); b.box(x + 2, F - 6 - y, 8, 2, 16, plain('#3a7ab0', 0.6)); } for (let k = 0; k < 4; k++) b.box(60, F - 5 - k * 3, 26, 3, 12 - k, wood('#b88454', 13, false)); for (let k = 0; k < 4; k++) b.box(91, F - 4 - k * 2, 24, 1, 12, '#a8502e');
});
const mixer = make(62, 46, (b, F) => {
  b.box(3, F - 15, 56, 5, 4, plain('#3a3e4a', 0.6)); b.fill(3, 6, 42, 26, 6, (X, Y, i, j, w, h) => { const k = Math.floor((i + j * 0.8) / 7) % 3 === 0; return step(tones(k ? ORANGE : '#ece6d8'), 0.98 - Math.abs(j / h - 0.3) * 1.1, X, Y); }, (i, j) => { const e = i < 15 ? 6 + i * 0.5 : 13 - Math.max(0, i - 30) * 0.45; return Math.abs(j - 13) <= e; }); b.box(0, 14, 6, 9, 9, round('#8a929e')); line(b, 3, 22, 0, F - 9, 9, '#a8b0ba', 3); b.box(40, 16, 4, 16, 8, plain('#6a7480', 0.6));
  b.box(45, 13, 15, 23, 9, plain(ORANGE, 0.65)); b.box(45, 11, 14, 3, 11, plain('#f4a060', 0.8)); b.box(49, 16, 10, 8, 6, curtain('#8ac0d4', 11, 9, 0, 2)); b.box(57, 27, 3, 3, 12, '#fff0b0', 1); b.box(46, 27, 1, 6, 10, '#8a4420'); for (const x of [11, 22, 52]) tyre(b, x, F, 5);
});
const smokestack = make(18, 96, (b, F) => { const t = tones('#a05c48'); b.fill(1, 3, 16, F - 3, 2, (X, Y, i, j) => { const u = (i - 7.5) / (5 + j / 40); return Y % 4 === 3 ? t[u < 0.2 ? 1 : 0] : step(t, 0.9 - Math.max(0, u + 0.4) * 0.6 + (hash((i + (Y >> 2) % 2 * 2) >> 2, Y >> 2, 3) - 0.5) * 0.28 - (j < 22 ? (22 - j) / 50 : 0), X, Y); }, (i, j) => Math.abs(i - 7.5) <= 5 + j / 38); b.box(3, 1, 12, 4, 6, plain('#4a3c44', 0.6)); for (const y of [12, 18]) b.box(3, y, 13, 3, 4, plain('#e4d8c4', 0.7)); for (let k = 0; k < 13; k++) b.box(11, 24 + k * 5, 4, 1, 6, '#4a4048'); b.box(1, F - 9, 16, 9, 6, brick('#8a4c3e', 5, 3)); });

// ---------------------------------------------------------------- one planet
const dome = make(184, 126, (b, F) => {   // the summit hall under its dome of glass
  const G = 66, R = 82, H = 56; b.fill(92 - R, G - H, R * 2, H, 3, (X, Y, i, j) => { const u = (i + 0.5 - R) / R, v = 1 - (j + 0.5) / H, wide = Math.sqrt(Math.max(0.01, 1 - v * v)), a = Math.asin(Math.max(-1, Math.min(1, u / wide))), l = Math.asin(v), p = (a / 1.571 * 7 + 21) % 1, q = l / 1.571 * 6 % 1; if (p < 0.09 || q < 0.1) return tones('#e8eef0')[u < 0.2 ? 3 : 1]; return step(tones('#5ca4bc'), 0.86 - Math.hypot(u + 0.4, 0.62 - v) * 0.52 + (noise(X, Y * 2, 18, 3) - 0.5) * 0.3, X, Y); }, (i, j) => Math.hypot((i + 0.5 - R) / R, 1 - (j + 0.5) / H) <= 1);
  b.box(86, 6, 12, 5, 8, plain('#f4f0e4', 0.8)); b.box(91, 0, 1, 7, 8, '#c8ccd0'); b.box(5, G - 2, 174, 6, 10, plain('#fbf4e0', 0.75)); b.box(5, G + 4, 174, 3, 7, plain('#4a8aa0', 0.6)); b.box(8, G + 7, 168, F - G - 7, -4, curtain('#6aa8b4', 12, 15, 0.42, 6)); for (let k = 0; k < 14; k++) { const x = 9 + k * 12.5; if (x > 70 && x < 108) continue; b.column(x, G + 7, 5, F - G - 14, '#f4ecd8', 6); }
  b.box(66, G + 6, 52, F - G - 6, 3, ashlar('#e4dac4', 13, 7)); b.box(74, G + 13, 36, F - G - 13, -6, glow, 1); for (const x of [74, 85, 91, 97, 108]) b.box(x, G + 13, 2, F - G - 13, -2, plain('#4a6a78', 0.6)); for (const x of [89, 95]) b.box(x, F - 18, 1, 7, 0, '#fff4d0'); b.box(60, G + 5, 64, 5, 15, plain('#fbf4e0', 0.8)); ell(b, 92, G - 1, 10, 6, 16, '#5a9ac0'); b.box(83, G - 1, 18, 1, 17, '#d8ecf0'); ell(b, 92, G - 1, 4, 6, 17, '#d8ecf0', 0.8); b.box(4, F - 7, 176, 7, 7, ashlar('#c8bea8', 18, 7)); stairs(b, 92, F, 42, 4, '#ece2cc', 11);
  for (const x of [54, 126]) { b.box(x - 6, F - 11, 13, 6, 12, plain('#b0a898', 0.6)); b.leaf(x - 7, F - 18, 15, 9, '#e8586a'); }
});
const tent = make(120, 82, (b, F) => {   // white canvas, a lit ward inside, a blue cross-stitch of ropes
  b.box(58, 1, 3, 18, 4, round('#a07850')); b.fill(6, 8, 108, 38, 8, canvas('#ece6d4', 18), (i, j) => i >= 14 - j * 0.55 && i <= 94 + j * 0.55 && j >= 9 - Math.abs(Math.abs(i - 54) - 20) * 0 - (54 - Math.abs(i - 54)) * 0.16); b.box(8, 45, 104, F - 45, 0, canvas('#dcd4c0', 9)); for (let k = 0; k < 13; k++) b.fill(5 + k * 8.5, 45, 9, 5, 10, plain(k % 2 ? '#4a94a8' : WHITE, 0.65), (i, j) => j < 3 || (i > 1 && i < 7));
  b.fill(42, 49, 36, F - 49, -7, glow, (i, j) => Math.abs(i - 17.5) <= 12 + j * 0.2, 1); for (const s of [0, 1]) b.fill(s ? 72 : 36, 48, 12, F - 48, 7, canvas('#f4eedc', 5), (i, j) => s ? i > 5 - j * 0.14 : i < 6 + j * 0.14); b.box(52, F - 13, 18, 4, -3, plain('#5aa8a0', 0.7)); b.box(52, F - 15, 6, 3, -2, plain(WHITE, 0.8)); for (const x of [53, 67]) b.box(x, F - 9, 1, 8, -3, '#5a606c');
  for (const x of [15, 92]) { b.box(x, 53, 14, 11, -3, glow, 1); b.box(x - 1, 52, 16, 2, 3, plain('#8a8474', 0.7)); b.box(x + 7, 53, 1, 11, -1, '#c8c0a8'); } b.fill(53, 22, 14, 14, 11, plain('#2f7ab0', 0.65), (i, j) => Math.hypot(i - 6.5, j - 6.5) < 7); b.box(58, 24, 4, 10, 12, '#fbf6e8'); b.box(55, 27, 10, 4, 12, '#fbf6e8');
  for (const s of [-1, 1]) { line(b, 60 + s * 50, 42, 60 + s * 58, F - 1, 10, '#c8b48c', 1); b.box(60 + s * 58 - 1, F - 5, 3, 5, 11, '#7a5236'); } b.box(12, F - 12, 16, 11, 11, plain('#e8ecec', 0.7)); b.box(12, F - 12, 16, 3, 12, plain('#4a94c0', 0.7)); b.box(92, F - 10, 14, 9, 11, wood('#b88a58', 5, false)); b.box(94, F - 18, 10, 8, 10, wood('#c89a68', 5, false));
});
const spires = make(152, 176, (b, F) => {   // two glass towers over the sand, one still growing
  const tower = (x, w, top, s, tint) => { const mid = x + w / 2; b.box(x, top, w, F - top - 6, 2, curtain(tint, 6, 7, 0.09, s)); b.box(x + w * 0.62, top, w * 0.38, F - top - 6, 1, curtain(tint, 6, 7, 0.06, s + 3, '#8aa0ac')); for (const q of [x, mid - 2, x + w - 4]) b.box(q, top - 2, 4, F - top - 4, 6, plain('#e4e6e2', 0.68)); for (let y = top + 27; y < F - 20; y += 28) b.box(x - 1, y, w + 2, 4, 7, plain('#eef0ea', 0.7)); b.box(x - 2, F - 14, w + 4, 14, 8, ashlar('#d8bc8c', 11, 7)); b.box(mid - 8, F - 12, 16, 12, -2, glow, 1); b.box(mid - 11, F - 14, 22, 3, 13, plain('#f4ecd4', 0.8)); };
  tower(12, 54, 56, 3, '#4c9cc0'); tower(80, 58, 48, 6, '#58a8b8'); b.fill(18, 36, 42, 20, 5, curtain('#6ab0cc', 6, 7, 0, 4), (i, j) => Math.abs(i - 20.5) <= 4 + j * 0.85); b.box(38, 18, 2, 20, 7, round('#dce4e8')); b.box(37, 17, 4, 2, 8, '#ff5a4a', 1);
  for (let f = 0; f < 2; f++) { b.box(82, 36 + f * 9, 54, 3, 6, conc('#c0b8a8', 18, 9)); for (let k = 0; k < 6; k++) b.box(84 + k * 9.6, 29 + f * 9, 2, 7, 3, round('#a8a094')); } lattice(b, 124, 20, 6, 42, 11, YELLOW); lattice(b, 90, 19, 60, 5, 13, YELLOW); b.box(140, 24, 9, 6, 13, conc('#8a8a8c', 5, 7)); b.box(97, 24, 1, 14, 13, '#4a4e5a');
  b.fill(0, F - 6, 152, 6, 10, (X, Y, i, j) => step(tones('#d8b47c'), 0.6 + Math.sin(i / 5 + j) * 0.12 + (hash(X, Y, 3) - 0.5) * 0.2, X, Y), (i, j) => j > 2 - Math.sin(i / 9) * 2);
});
const reactor = make(120, 106, (b, F) => {   // the power station after the accident: a hole torn in the hall
  const m = conc('#a8a294', 19, 13); b.box(8, 48, 104, F - 48, 0, m); b.box(14, 34, 34, 15, -2, m); b.box(5, 46, 40, 4, 8, plain('#c4bcaa', 0.6)); b.box(86, 46, 28, 4, 8, plain('#c4bcaa', 0.6));
  b.fill(42, 28, 46, 52, 3, (X, Y, i, j) => step([[24, 18, 30], [40, 30, 40], [66, 46, 46]], j / 60 + noise(X, Y, 6, 3) * 0.3, X, Y), (i, j) => { const e = noise(i * 1.3, 4, 6, 2) * 12, f = noise(i, 9, 5, 3) * 10; return j > 10 + e && j < 48 - f && i > 2 + noise(j, 1, 5, 5) * 6 && i < 43 - noise(j, 3, 5, 6) * 6; }); for (const [x0, y0, x1, y1] of [[46, 40, 64, 56], [84, 38, 68, 60], [52, 66, 80, 48]]) line(b, x0, y0, x1, y1, 7, '#8a5a44', 2); for (let k = 0; k < 6; k++) b.box(47 + k * 7, 33 + (k * 5) % 9, 1, 13, 5, '#7a4a38');
  for (let k = 0; k < 4; k++) b.ball(53 + k * 9, 72 + (k % 2) * 3, 7, 5, 8, k % 2 ? '#8a8478' : '#9c9484'); for (const x of [15, 27, 97]) { b.win(x, 56, 8, 10, { frame: '#bcb4a4' }); line(b, x, 57, x + 6, 65, 1, '#8a8a94', 1); } drum(b, 90, 3, 15, 45, 6, corr('#c8c0b0', 11, false)); for (const y of [7, 21]) b.box(89, y, 17, 6, 8, plain('#c84a3a', 0.6)); b.box(96, 0, 3, 3, 9, '#ff5a4a', 1); for (const x of [87, 107]) b.box(x, 6, 1, 42, 8, '#8a5a4a'); for (let k = 0; k < 4; k++) line(b, 87, 9 + k * 10, 107, 17 + k * 10, 9, '#8a5a4a', 1);
  b.leaf(10, F - 20, 16, 13); b.leaf(94, F - 18, 15, 12); for (let k = 0; k < 9; k++) b.box(4 + k * 14, F - 21, 2, 21, 12, round('#7a7468')); b.fill(4, F - 19, 114, 15, 11, (X, Y, i, j) => (i + j) % 5 === 0 || (i - j + 60) % 5 === 0 ? tones('#a0a4a4')[2] : null); for (const y of [20, 5]) b.box(3, F - y, 115, 1, 12, '#b8bcbc');
  b.fill(50, F - 21, 20, 17, 14, plain(YELLOW, 0.7), (i, j) => Math.abs(i - 9.5) <= (j + 1) * 0.6); b.box(59, F - 15, 2, 5, 15, '#2a2430'); b.box(59, F - 8, 2, 2, 15, '#2a2430');
});
const aircart = make(34, 44, (b, F) => {
  for (const [x, c] of [[4, '#4a9ab8'], [12, '#5ab0c4'], [20, '#4a9ab8']]) { b.box(x, 12, 8, 16, 7, round(c)); b.ball(x + 4, 12, 4, 3, 7, c); b.box(x + 2, 6, 4, 4, 8, round('#c8ccd4')); b.box(x, 18, 8, 2, 8, plain(WHITE, 0.8)); } b.box(2, 24, 29, 4, 9, plain('#e8e4d4', 0.7)); b.box(3, 28, 27, 8, 6, wood('#4a7090', 7)); line(b, 25, 9, 32, 17, 11, '#3a3e4a', 1); line(b, 32, 17, 30, 25, 11, '#3a3e4a', 1); b.ball(30, 26, 2, 3, 13, '#f0f4f4'); for (const x of [8, 25]) tyre(b, x, F, 5);
});
const column = make(18, 66, (b, F) => { b.box(5, 8, 8, F - 18, 3, (X, Y, i, j) => step(tones('#e0d6c4'), [0.9, 0.7, 0.95, 0.5, 0.75, 0.35, 0.5, 0.2][i] + (noise(X * 2, Y, 9, 2) - 0.5) * 0.24, X, Y)); b.box(2, 4, 14, 4, 7, plain('#ece4d2', 0.75)); b.box(1, 1, 16, 3, 9, plain('#f4ecda', 0.8)); for (const x of [3, 14]) b.ball(x + 0.5, 7, 2, 2, 9, '#ece4d2'); b.box(3, F - 10, 12, 4, 6, plain('#e4dac8', 0.7)); b.box(1, F - 6, 16, 6, 8, ashlar('#ccc0ac', 9, 7)); });

export const BUILDINGS = {
  c25_house: kerala({ wall: '#efe0b4', s: 3, floor: '#c86a4a', shut: '#4a7a6a', door: '#7a3f28', post: '#f4ecd4', bloom: '#e0506a', moss: 1, wash: 1 }), c25_house2: kerala({ wall: '#9accc0', s: 8, floor: '#d8d0bc', shut: '#c8683a', door: '#3f5a80', post: '#fbf6e4', bloom: '#f0a030', dish: 1 }),
  c25_tvshop: tvshop, c25_plant: plant, c25_stage: stage, c25_teastall: teastall, c25_well: well,
  c25_council: council, c25_desk: desk, c25_press: press, c25_column: column,
  c25_office: office, c25_crane: crane, c25_truck: truck,
  c25_burger: burger, c25_block: block, c25_shop: food, c25_shop2: music, c25_shelter: shelter, c25_car: car,
  c25_factory: factory, c25_tower: rising, c25_site: site, c25_mixtruck: mixer, c25_stack: smokestack,
  c25_dome: dome, c25_tent: tent, c25_towers: spires, c25_reactor: reactor, c25_cart: aircart, c25_tree: LEAFY.i_limeB,
};

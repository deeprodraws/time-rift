// Every building of chapter 1, drawn with src/core/facade.js.
//   the rock shelter   small huts of bent branches, brush and hides
//   the first village  mud walls over woven sticks, thatch, a flat roof you climb to by ladder, a raised granary
//   the first city     mud brick with flat roofs, poles poking out, reed mats, a stepped temple, a thick town wall
import { build, brick, ashlar, plaster, rubble, wood, plain, round, tones, thatched } from '../../core/facade.js';
import { hash, noise, step } from '../../core/land.js';

const MUD = '#c89a6c', BRICK = '#c08c5c', PALE = '#e0c49a', POLE = '#7a5236', REED = '#d8b468', BLUE = '#3f78a0', RED = '#b04a34', BONE = '#efe4cc';
const make = (w, h, f) => [w, h, p => { p.cast(6, h - 3, w - 16, 4); build(p, b => f(b, h - 3)); }];
const dark = (X, Y, i, j, w, h) => step([[34, 22, 34], [52, 34, 44], [84, 56, 54]], j / h * 0.9 + hash(X, Y, 1) * 0.14, X, Y);
const glow = (X, Y, i, j, w, h) => step(tones('#e89a48'), 0.3 + j / h * 0.5 + (hash(X, Y, 2) - 0.5) * 0.12, X, Y);
const mud = (hex = MUD, seed = 1, worn = 0.2, under) => plaster(hex, { seed, worn, under: under || brick('#a87048', 7, 4) });
const pot = (b, x, F, r, hex, z = 16) => { b.ball(x, F - r, r, r, z, hex); b.box(x - r * 0.45, F - r * 2 - 2, r * 0.9, 3, z + 1, plain(hex, 0.75)); if (r > 3) b.box(x - r + 1, F - r - 1, r * 2 - 2, 1, z + 2, tones(hex)[0] && plain('#5a3428', 0.5)); };
const poles = (b, x, y, w, n) => { for (let k = 0; k < n; k++) b.box(x + 4 + k * (w - 11) / (n - 1), y, 4, 4, 7, (X, Y, i, j) => (i === 1 && j === 1 ? tones(POLE)[4] : tones(POLE)[j > 2 ? 0 : 2])); };
const doorway = (b, cx, F, w, h, o = {}) => { b.box(cx - w / 2 - 2, F - h - 4, w + 4, 4, 5, wood(POLE, 9, false)); b.box(cx - w / 2 - 2, F - h, 2, h, 3, plain(POLE, 0.6)); b.box(cx + w / 2, F - h, 2, h, 3, plain(POLE, 0.4)); b.box(cx - w / 2, F - h, w, h, -5, o.lit ? glow : dark); if (o.mat) b.box(cx - w / 2, F - h, w, o.mat, 2, (X, Y, i, j) => tones(o.col || REED)[(j + (i >> 1)) % 3 ? (j % 5 === 0 ? 1 : 3) : 2]); b.box(cx - w / 2 - 3, F - 2, w + 6, 2, 6, plain('#d8c4a4', 0.6)); };
const slit = (b, x, y, w = 6, h = 6, lit) => { b.box(x - 1, y - 2, w + 2, 2, 3, plain(POLE, 0.5)); b.box(x, y, w, h, -4, lit ? glow : dark); };
const ladder = (b, x, y, h, z = 12) => { for (const X of [x, x + 8]) b.box(X, y, 2, h, z, round('#a87848')); for (let j = 4; j < h - 2; j += 6) b.box(x + 1, y + j, 8, 2, z - 1, plain('#c89860', 0.6)); };
// a flat roof seen from a little above: a rim of mud round trodden clay
const flat = (b, x, y, w, h, hex, z = 6) => { b.box(x, y, w, h, z, (X, Y, i, j) => step(tones(hex), 0.74 + (noise(X, Y, 9, 3) - 0.5) * 0.4, X, Y)); b.box(x, y, w, 3, z + 3, plain(hex, 0.95)); b.box(x, y, 3, h, z + 3, plain(hex, 0.85)); b.box(x + w - 3, y, 3, h, z + 3, plain(hex, 0.45)); b.box(x, y + h - 3, w, 4, z + 3, plain(hex, 0.8)); };
const mat = (b, x, y, w, h, c, z = 11) => b.box(x, y, w, h, z, (X, Y, i, j) => i < 1 || i > w - 2 ? tones(c)[1] : tones(c)[((i >> 1) + (j >> 1)) % 2 ? 3 : 2]);
const awning = (b, x, y, w, h, c1, c2, F) => { for (const X of [x + 1, x + w - 4]) b.box(X, y + 2, 3, F - y - 2, 13, round(POLE)); b.fill(x, y, w, h, 18, (X, Y, i, j) => step(tones((i / 6 | 0) % 2 ? c1 : c2), j > h - 3 ? 0.3 : 0.8 - j / h * 0.3, X, Y), (i, j) => j < h - 2 || i % 6 < 4); };

// ---------------------------------------------------------------- the rock shelter
const brush = (s, hides) => make(46, 42, (b, F) => {
  b.fill(2, F - 36, 42, 36, 4, (X, Y, i, j) => { const u = (i - 21) / (j + 6), k = Math.floor(u * 17 + hash(j >> 3, s, 2)), n = hash(k, (j + hash(k, 1, s) * 9) / 8 | 0, s); return step(tones(n > 0.75 ? '#8a8a4c' : '#a88850'), 0.25 + n * 0.5 - (j % 9 === 8 ? 0.25 : 0) - u * 0.14, X, Y); }, (i, j) => Math.abs(i - 20.5) < 5 + 16 * Math.sqrt(j / 36) + (hash(j, i > 20, s) - 0.5) * 3);
  for (const [a, d] of [[14, -5], [20, 1], [27, 5]]) for (let k = 0; k < 14; k++) b.box(20 + d * (1 - k / 14) + (a - 20) * k / 20, F - 40 + k, 2, 1, 10, POLE);
  if (hides) { b.fill(25, F - 28, 16, 22, 9, (X, Y, i, j) => step(tones(i + j > 26 ? '#7a5238' : '#a87450'), 0.5 + (noise(X, Y, 5, s) - 0.5) * 0.7, X, Y), (i, j) => i > (22 - j) * 0.28 && i < 13 + Math.sin(j) * 1.2 && j < 20 + Math.sin(i / 2) * 2); }
  b.fill(14, F - 19, 13, 19, -4, dark, (i, j) => Math.abs(i - 6) < 2 + j * 0.3); b.box(13, F - 2, 16, 2, 9, plain('#c8a878', 0.6)); for (const [x, r] of [[4, 3], [38, 3], [42, 2]]) b.ball(x, F - r, r + 1, r, 12, '#b0a08c');
});

// ---------------------------------------------------------------- the first village
const thatch = (b, x, y, w, h, hex, z = 16) => { b.fill(x, y, w, h, z, (X, Y, i, j) => { const m = w / 2; return step(tones(hex), 0.62 - (i - m) / w * 0.4 + (hash(i, j >> 2, 5) - 0.5) * 0.5 - ((j + (hash(i >> 1, 1, 3) * 3 | 0)) % 8 === 7 ? 0.32 : 0), X, Y); }, (i, j) => Math.abs(i + 0.5 - w / 2) < w * 0.24 + w * 0.26 * (j / h) ** 0.8 && j < h - hash(i, 2, 7) * 3); b.box(x + w * 0.25, y - 2, w * 0.5, 4, z + 4, (X, Y, i, j) => tones(hex)[i % 6 < 2 ? 0 : j ? 2 : 4]); for (let i = 0; i < 4; i++) b.box(x + w * 0.27 + i * w * 0.14, y - 5, 2, 5, z + 5, plain(POLE, 0.7)); };
// ---------------------------------------------------------------- the first city
const cityHouse = (w, h, o) => make(w, h, (b, F) => {
  const wl = o.wall || 30, x = 4, W = w - 8, m = mud(o.hex || PALE, o.seed || 2, 0.24); flat(b, x, F - wl - 13, W, 14, o.hex || PALE); b.box(x, F - wl, W, wl, 0, m); b.box(x - 1, F - 6, W + 2, 6, 2, brick(BRICK, 8, 3)); poles(b, x, F - wl + 4, W, o.n || 6);
  doorway(b, w / 2, F, 12, 19, o.door || {}); for (const X of o.slits || []) slit(b, X, F - wl + 13, 6, 6, o.lit); if (o.more) o.more(b, F, wl);
});

export const BUILDINGS = {
  n_hutA: brush(3, 1), n_hutB: brush(6, 0), n_hutC: brush(9, 1),

  n_farm: make(64, 66, (b, F) => {
    b.box(7, F - 28, 50, 28, 0, mud('#d0a070', 4, 0.3, (X, Y) => tones('#8a5c3c')[(X >> 1) % 3 === 0 ? 0 : (Y + (X >> 2)) % 3 ? 2 : 3])); b.box(6, F - 5, 52, 5, 2, rubble('#a89480', 6)); doorway(b, 32, F, 12, 19, { mat: 6, col: '#a86a48' }); slit(b, 13, F - 20, 7, 7, 1); slit(b, 45, F - 20, 7, 7, 1);
    thatch(b, 0, F - 56, 64, 32, '#c8a050'); for (let i = 0; i < 4; i++) { b.box(48 + i * 2, F - 28 + 4, 1, 6 + i % 2 * 3, 18, plain('#c84a34', 0.7)); } pot(b, 6, F, 5, '#b06040', 20); pot(b, 15, F, 3, '#8a4c38', 20); for (let i = 0; i < 3; i++) b.box(50, F - 3 - i * 3, 11, 3, 20, round('#8a6040', false));
  }),
  n_many: make(74, 74, (b, F) => {   // two rooms high, the family climbs up through the roof
    flat(b, 22, F - 66, 46, 12, '#dcb48a'); b.box(22, F - 54, 46, 20, -2, mud('#d8ac80', 6, 0.22)); poles(b, 22, F - 52, 46, 5); slit(b, 32, F - 45, 7, 7, 1); b.box(52, F - 50, 10, 16, -5, dark); b.box(50, F - 53, 14, 3, 3, plain(POLE, 0.6));
    flat(b, 4, F - 40, 66, 14, '#dcb48a', 5); b.box(4, F - 28, 66, 28, 0, mud('#d0a074', 7, 0.26)); poles(b, 4, F - 24, 66, 7); doorway(b, 37, F, 13, 19, {}); slit(b, 14, F - 16); slit(b, 55, F - 16, 6, 6, 1); ladder(b, 20, F - 52, 50, 16); mat(b, 8, F - 38, 11, 7, '#c0603c'); for (const [x, c] of [[46, '#e0b048'], [50, '#c8842c'], [54, '#e0b048']]) b.ball(x, F - 34, 2, 2, 12, c); pot(b, 64, F - 28, 4, '#a85a3c', 14); pot(b, 66, F, 5, '#b86a44', 18);
    b.fill(40, F - 27, 3, 0, 1, POLE); for (const [x, c] of [[29, '#b04a34'], [29, '#e8d8b0']]) b.box(x, F - 27, 1, 1, 1, c);
  }),
  n_shed: make(56, 56, (b, F) => {
    b.box(5, F - 26, 46, 26, 0, (X, Y, i, j) => j % 9 === 3 ? tones(POLE)[2] : step(tones('#c8a060'), 0.34 + hash(X, 1, 4) * 0.5 + (i % 3 === 0 ? -0.24 : 0), X, Y)); for (const X of [4, 49]) b.box(X, F - 28, 4, 28, 5, round(POLE)); doorway(b, 28, F, 15, 19, {}); thatch(b, 0, F - 49, 56, 26, '#b08c4c');
    for (const [x, l] of [[8, 18], [13, 16]]) { b.box(x, F - l, 2, l, 14, plain('#a87848', 0.6)); b.box(x - 2, F - l, 6, 4, 15, plain('#8a8490', 0.7)); } b.box(43, F - 17, 2, 17, 14, plain('#a87848', 0.6)); b.fill(43, F - 19, 8, 5, 15, plain('#a0989c', 0.7), (i, j) => j < 5 - i * 0.4); b.ball(39, F - 4, 5, 4, 14, '#c89860');
  }),
  ...Object.fromEntries([['n_gran', 0], ['n_granF', 1]].map(([k, full]) => [k, make(38, 52, (b, F) => {   // raised on stones so mice and damp stay out
    for (const x of [7, 17, 27]) b.box(x, F - 7, 6, 7, 1, rubble('#a89480', 5)); b.box(4, F - 9, 32, 3, 6, wood(POLE, 10, false)); b.fill(6, F - 34, 28, 26, 2, (X, Y, i, j, W) => step(tones('#d0a474'), 0.95 - Math.abs(i / W - 0.3) * 1.1 + (noise(X, Y, 6, 5) - 0.5) * 0.3, X, Y)); for (let i = 0; i < 9; i++) b.box(7 + i * 3, F - 29 + (i % 2) * 2, 2, 2, 5, RED); b.box(6, F - 24, 28, 1, 4, '#8a4a30');
    b.box(14, F - 21, 11, 9, 5, plain(POLE, 0.6)); b.box(16, F - 19, 7, 6, -1, dark); if (full) { b.box(16, F - 17, 7, 5, 6, (X, Y) => tones('#e8b840')[1 + (hash(X, Y, 3) * 4 | 0)]); b.ball(20, F - 3, 7, 4, 14, '#e0b040'); b.ball(9, F - 4, 5, 4, 15, '#c8a070'); }
    b.fill(1, F - 48, 36, 16, 12, (X, Y, i, j) => step(tones('#d0a850'), 0.66 - (i - 18) / 36 * 0.5 + (hash(i, j >> 2, 5) - 0.5) * 0.5 - (j % 6 === 5 ? 0.3 : 0), X, Y), (i, j) => Math.abs(i - 17.5) < 3 + j * 1.05);
  })])),

  // a stepped temple of mud brick: three stages, a long stair, a small shrine on top
  n_zig: make(94, 95, (b, F) => {
    const stage = (x, y, w, h, z, hex) => { b.box(x, y, w, h, z, brick(hex, 8, 4)); for (let i = 5; i < w - 6; i += 10) b.box(x + i, y + 3, 4, h - 3, z + 2.5, brick(hex, 8, 4)); b.box(x - 1, y - 2, w + 2, 4, z + 5, plain('#ecd0a0', 0.75)); b.box(x, y + 2, w, 1, z + 1, '#8a5638'); };
    b.box(32, F - 86, 30, 20, -14, (X, Y, i, j) => j < 3 ? tones(BLUE)[3] : step(tones(BLUE), 0.4 + hash(X >> 2, Y >> 2, 3) * 0.4, X, Y)); b.box(30, F - 90, 34, 4, -9, plain('#e8c888', 0.8)); for (const x of [30, 41, 50, 60]) b.box(x, F - 92, 4, 3, -8, plain('#e8c888', 0.7)); b.box(42, F - 80, 10, 14, -18, glow); b.box(40, F - 82, 14, 2, -11, plain('#e8b048', 0.7));
    stage(22, F - 66, 50, 18, -10, '#cc9866'); stage(12, F - 48, 70, 22, -4, '#c48e5e'); stage(2, F - 26, 90, 26, 2, BRICK);
    for (let i = 0; i < 20; i++) b.box(38 - i * 0.12, F - 66 + i * 2.35, 18 + i * 0.24, 3, 8 + i * 0.5, (X, Y, u, j) => tones('#e4c090')[j === 0 ? 4 : j === 1 ? 2 : 0]); for (const s of [0, 1]) b.box(s ? 57 : 34, F - 66, 4, 48, 20, brick('#d8a878', 5, 4));
    b.box(35, F - 21, 24, 21, 21, plaster('#e4c49a', { seed: 3, worn: 0.14 })); b.box(33, F - 24, 28, 4, 25, plain(BLUE, 0.7)); for (let i = 0; i < 7; i++) b.box(35 + i * 4, F - 23, 2, 2, 26, '#f0d890'); doorway(b, 47, F, 12, 17, { lit: 1 });
    for (const x of [28, 64]) { b.box(x, F - 9, 5, 9, 14, round('#b88858')); b.fill(x - 1, F - 15, 7, 6, 15, '#ffb850', (i, j) => Math.abs(i - 3) < 1 + j * 0.5, 1); } for (const [x, c] of [[8, RED], [80, BLUE]]) { b.box(x, F - 26 - 18, 2, 40, 12, round(POLE)); b.fill(x + 2, F - 43, 8, 16, 12, (X, Y, i, j) => tones(c)[j % 6 === 3 ? 4 : 2], (i, j) => j < 13 + i % 3); }
  }),
  n_home: cityHouse(62, 62, { seed: 2, slits: [10, 46], lit: 1, more: (b, F, wl) => { mat(b, 9, F - wl - 10, 14, 7, '#b85038'); b.box(38, F - wl - 22, 17, 13, 4, mud('#d8b080', 5)); b.box(37, F - wl - 24, 19, 4, 8, plain('#e8cca0', 0.8)); b.box(43, F - wl - 18, 6, 9, 0, dark); pot(b, 29, F - wl - 3, 3, '#a85a3c', 14); pot(b, 8, F, 5, '#b86a44', 18); pot(b, 55, F, 4, '#9a5438', 18); b.leaf(47, F - 13, 11, 9, '#e8c050'); } }),
  n_weave: cityHouse(62, 62, { seed: 8, slits: [46] }),
  n_tax: cityHouse(58, 64, { seed: 4, hex: '#d8b488', slits: [9, 43], door: { mat: 5, col: BLUE }, more: (b, F, wl) => { for (let i = 0; i < 9; i++) b.box(5 + i * 5.5, F - wl - 15, 3, 4, 12, plain('#ecd0a0', 0.8)); b.box(4, F - wl + 1, 50, 3, 3, (X, Y, i) => tones(i % 8 < 4 ? BLUE : '#ecd8b0')[2]); for (const [x, r] of [[8, 5], [16, 4], [50, 5]]) { b.ball(x, F - r, r, r, 18, '#d0ac78'); b.box(x - 1, F - r * 2 - 2, 3, 3, 19, '#a07848'); } b.box(24, F - 29, 10, 6, 5, plain('#d8a878', 0.7)); for (let i = 0; i < 4; i++) b.box(25 + i * 2, F - 27 + i % 2, 1, 2, 6, '#7a4830'); } }),
  n_school: cityHouse(66, 60, { seed: 6, hex: '#e4cca4', slits: [10, 50], lit: 1, more: (b, F, wl) => { awning(b, 36, F - wl - 22, 24, 7, '#b04a34', '#ecd8b0', F - wl - 2); for (let i = 0; i < 5; i++) b.box(39 + i * 4, F - wl - 5, 3, 3, 15, plain('#b87850', 0.7)); b.box(6, F - 8, 15, 2, 18, plain('#a87848', 0.7)); for (let i = 0; i < 3; i++) { b.box(7 + i * 5, F - 13, 4, 5, 19, plain('#c08458', 0.7)); b.box(8 + i * 5, F - 11, 2, 1, 20, '#7a4830'); } b.box(7, F - 6, 2, 6, 17, POLE); b.box(18, F - 6, 2, 6, 17, POLE); } }),
  n_store: cityHouse(74, 64, { seed: 9, hex: '#d4a878', wall: 32, n: 7, slits: [10], more: (b, F, wl) => { for (const x of [12, 22, 32]) pot(b, x, F - wl - 2, 4, ['#b8643c', '#8a4c38', '#c88854'][x % 3], 14); awning(b, 44, F - 26, 28, 9, BLUE, '#ecd8b0', F); for (const [x, r, c] of [[50, 5, '#b8643c'], [60, 5, '#c88854'], [66, 4, '#8a4c38'], [55, 3, '#d8a870']]) pot(b, x, F, r, c, 19); b.box(6, F - 10, 13, 10, 14, wood('#a87848', 4, false)); } }),

  // the gate in the town wall: one squat tower on each side of the road
  n_tower: make(38, 66, (b, F) => { flat(b, 4, F - 58, 30, 13, '#d8b080', 4); b.box(4, F - 46, 30, 46, 0, brick(BRICK, 8, 4)); for (const x of [4, 15, 28]) b.box(x, F - 42, 6, 42, 2.5, brick('#cc9866', 7, 4)); for (let i = 0; i < 5; i++) b.box(4 + i * 6.4, F - 62, 4, 6, 9, plain('#e0ba88', 0.8)); b.box(3, F - 46, 32, 3, 6, plain('#ecd0a0', 0.8)); slit(b, 22, F - 34, 5, 9, 1); b.box(3, F - 7, 32, 7, 5, rubble('#a8927c', 6)); b.box(17, F - 60 - 0, 1, 1, 9, RED); }),
  n_stallA: make(42, 40, (b, F) => { b.box(5, F - 13, 32, 13, 2, mud('#c89468', 3, 0.16)); b.box(3, F - 15, 36, 3, 8, wood('#b08050', 9, false)); [['#c8503c', 7], ['#e0b040', 14], ['#4a80a8', 21], ['#e8dcc0', 28]].forEach(([c, x]) => { b.box(x, F - 19, 6, 4, 9, plain(c, 0.7)); b.box(x, F - 17, 6, 1, 10, plain(c, 0.3)); }); awning(b, 0, F - 36, 42, 11, '#b84a34', '#f0dcb0', F); }),
  n_stallB: make(36, 38, (b, F) => { b.box(4, F - 12, 28, 12, 2, mud('#c89468', 5, 0.16)); b.box(2, F - 14, 32, 3, 8, wood('#b08050', 9, false)); for (const [x, c] of [[8, '#e0a040'], [14, '#c85a3a'], [20, '#e0a040'], [26, '#8aa04a']]) b.ball(x, F - 16, 3, 3, 9, c); awning(b, 0, F - 34, 36, 10, BLUE, '#f0dcb0', F); }),
};
BUILDINGS.n_weave = cityHouse(62, 62, { seed: 8, slits: [46], more: (b, F, wl) => { for (const [x, c] of [[8, '#b04a34'], [20, '#e0b048'], [34, '#4a80a8'], [46, '#e8dcc0']]) b.fill(x, F - wl - 14, 10, 17, 14, (X, Y, i, j) => tones(c)[j % 6 === 4 ? 0 : i < 2 ? 4 : 3], (i, j) => j < 15 + i % 2); } });

// the town wall running away from us, seen from the south: walk on top, a rim on each side
export const wallV = (rows, face = 14) => [26, rows * 16 + face, p => build(p, b => { const h = rows * 16, t = '#d0a272'; b.box(1, 0, 24, h, 4, (X, Y) => step(tones(t), 0.66 + (noise(X, Y, 8, 3) - 0.5) * 0.4 - (hash(X >> 1, Y >> 1, 2) > 0.95 ? 0.3 : 0), X, Y)); b.box(0, 0, 4, h, 9, plain('#e4be8c', 0.8)); b.box(22, 0, 4, h, 9, plain('#c8986a', 0.5)); for (let y = 3; y < h - 4; y += 12) { b.box(0, y, 4, 6, 13, plain('#ecca98', 0.9)); b.box(22, y, 4, 6, 13, plain('#d8a878', 0.6)); } b.box(0, h - 2, 26, face + 2, 6, brick(BRICK, 8, 4)); b.box(0, h - 3, 26, 3, 10, plain('#ecd0a0', 0.8)); })];

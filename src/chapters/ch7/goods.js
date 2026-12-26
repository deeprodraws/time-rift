// Pictures and people of chapter 7: book and cloth stalls, desert tents and salt for Timbuktu, a baobab, millet and
// mortars for the village, tusks, gold and nets for Kilwa, granite boulders and a cattle pen for Great Zimbabwe.
import { hash, noise, step, leaves } from '../../core/land.js';
import { build, plain, round, wood, tones, rubble } from '../../core/facade.js';
import { GOODS as FOREST, FOLK as WOODS } from '../ch13/goods.js';

const load = (c, d) => P => { P(c, 0, 14, 7, 7, true); P(d, 0, 14, 7, 2, true); P('#4a3a34', 1, 17, 5, 1, true); };
const tusk = P => { P('#f4ecd8', 0, 11, 2, 9, true); P('#e0d0b0', 1, 18, 5, 2, true); };
const pot = P => { P('#7a3a2a', 0, 17, 7, 5, true); P('#b86a44', 0, 16, 7, 3, true); };
const spear = P => { P('#8a5a3c', 2, 2, 1, 22, true); P('#d0d4e0', 1, 0, 3, 5, true); };
export const FOLK = {
  ...WOODS,
  s_scholar: { skin: 'dark', robe: '#f0ead8', hat: 'turban', hatCol: '#f8f4e8', sash: '#3f7a6a', item: 'book' },
  s_scholar2: { skin: 'brown', robe: '#4a6a9a', hat: 'turban', hatCol: '#f0ead8', sash: '#e8d8b0', item: 'book' },
  s_trader: { skin: 'dark', robe: '#c8843c', hat: 'cap', hatCol: '#f0e4c8', hair: '#1e1614', sash: '#7a2a3a', item: load('#e8e4dc', '#ffffff') },
  s_nomad: { skin: 'brown', robe: '#33508a', hat: 'turban', hatCol: '#2a3f74', sash: '#d8b058', item: spear },
  s_woman: { skin: 'dark', robe: '#b8482e', top: '#e8b84a', hat: 'scarf', hatCol: '#e8b84a', item: pot },
  s_woman2: { skin: 'dark', robe: '#3f7a7a', top: '#f0dcb0', hat: 'scarf', hatCol: '#c8562e', item: load('#c89a5c', '#e8c460') },
  s_kid: { skin: 'dark', tunic: '#e0a83c', legs: '#7a4a34', hair: '#1a1214', kid: 1 },
  v_farmer: { skin: 'dark', tunic: '#a87848', legs: '#5a4438', hat: 'brim', hatCol: '#d8b868', item: 'hammer' },
  w_captain: { skin: 'brown', robe: '#f0e8d8', hat: 'turban', hatCol: '#c8402c', sash: '#c8402c', trim: '#e8c060' },
  w_lady: { skin: 'dark', robe: '#7a3a6a', top: '#e8b84a', hat: 'scarf', hatCol: '#7a3a6a', trim: '#e8c060', item: load('#f4f4f0', '#3a62a8') },
  w_porter: { skin: 'dark', tunic: '#e8dcc0', legs: '#8a5a3c', hat: 'cap', hatCol: '#3f7a8a', hair: '#1a1214', item: tusk },
  w_fisher: { skin: 'dark', tunic: '#5a8a92', legs: '#e0d0ac', hat: 'cap', hatCol: '#e8dcc0', hair: '#1a1214', item: load('#a87c44', '#b8c4cc') },
  z_mason: { skin: 'dark', tunic: '#a8683c', legs: '#5a3a30', hat: 'band', hatCol: '#e8dcc0', hair: '#1a1214', item: 'hammer' },
  z_woman: { skin: 'dark', robe: '#8a3a34', top: '#d8a04c', hat: 'band', hatCol: '#e8d060', hair: '#1a1214', item: pot },
  z_guard: { skin: 'dark', tunic: '#c8963c', legs: '#6a3a30', hat: 'band', hatCol: '#f0e4c8', hair: '#1a1214', item: spear },
  z_trader: { skin: 'dark', robe: '#4a5a8a', hat: 'cap', hatCol: '#f0e8d8', hair: '#1a1214', sash: '#e8b84a', item: load('#8a5a3c', '#f0c850') },
};
const lit = (w, h, f, foot = 3) => [w, h, p => { p.cast(3, h - foot, w - 6, 3); build(p, f); }];
const awning = (b, w, a, c, y = 3) => { b.fill(0, y, w, 13, 14, (X, Y, i, j) => tones(Math.floor(i / 6) % 2 ? a : c)[j > 9 ? 1 : i % 6 === 0 ? 1 : 3], (i, j) => j < 10 ? i >= 3 - j * 0.3 && i <= w - 4 + j * 0.3 : j < 10 + 3 - Math.abs(i % 6 - 2.5)); };
const stall = (w, a, c, f) => lit(w, 46, b => { for (const x of [4, w - 7]) b.box(x, 14, 3, 29, 3, round('#8a5a3c')); b.box(3, 30, w - 6, 13, 5, (X, Y, i, j) => (Math.abs(i % 8 - 4) + j) % 8 < 2 ? tones('#e8d4a4')[2] : tones('#a8683c')[2]); b.box(2, 28, w - 4, 3, 9, plain('#d8a868', 0.8)); f(b); awning(b, w, a, c); });
const books = (b, x, y, n, s) => { for (let i = 0; i < n; i++) b.box(x + (i % 2), y - i * 2, 9, 2, 10, plain(['#a8382e', '#3f6a8a', '#d8a03c', '#4a7a54'][(i + s) % 4], 0.7)); };
const heap = (b, x, y, r, c) => b.fill(x - r, y - r, r * 2, r, 10, (X, Y, i, j) => step(tones(c), 0.35 + (1 - j / r) * 0.4 + hash(X, Y, 3) * 0.3, X, Y), (i, j) => Math.abs(i - r + 0.5) <= j + 1);
const stone = (hex, s) => (X, Y, i, j, w, h) => { const n = noise(X, Y, 9, s); return Math.abs(noise(X, Y, 14, s + 3) - 0.5) < 0.016 ? tones(hex)[0] : n > 0.74 ? tones('#a89a6c')[2] : step(tones(hex), 0.94 - Math.hypot((i + 0.5) / w - 0.3, (j + 0.5) / h - 0.25) * 0.95 + (n - 0.5) * 0.35, X, Y); };
const rock = (b, x, y, w, h, z, s) => b.fill(x, y, w, h, z, stone('#ac9c90', s), (i, j) => { const u = (i + 0.5) / w * 2 - 1, v = (j + 0.5) / h * 2 - 1, d = u * u + v * v * (v > 0 ? 0.62 : 1) + (noise(i, j, 7, s) - 0.5) * 0.16; return d <= 1 ? Math.sqrt(1 - d) * Math.min(w, h) * 0.25 : false; });
const trunk = (p, x, y0, y1, w0, w1, seed) => { for (let y = y0; y < y1; y++) { const k = (y - y0) / (y1 - y0), w = Math.round(w0 + (w1 - w0) * k + Math.sin(y / 5 + seed) * 0.6); for (let i = 0; i < w; i++) { const u = i / w, v = noise(i * 2 + seed, y, 5, seed); p.R(u < 0.08 || u > 0.94 ? '#4a3438' : ['#6a4e4a', '#8a6a5c', '#a88874', '#c4a68c'][Math.max(0, Math.min(3, Math.floor(3.4 - u * 3.2 + (v - 0.5) * 2)))], Math.round(x - w / 2) + i, y); } } };
const SAV = ['#3f5a34', '#587440', '#78904a', '#9cac5a', '#c4c878'];
const limb = (p, x0, y0, x1, y1, w) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let i = 0; i <= n; i++) { const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n); p.R('#4a3438', x - 1, y, w + 2, 1); p.R('#a88874', x, y, Math.max(1, w - 1), 1); p.R('#6a4e4a', x + w - 1, y, 1, 1); } };
const acacia = (w, h, s, tops) => [w, h, p => { const c = w / 2; p.cast(c - 12, h - 3, 24, 3); trunk(p, c, h * 0.52, h - 2, 4, 6, s); for (const [x, y] of tops) limb(p, c, h * 0.56, x, y + 3, 2); leaves(p.R, tops.map(([x, y, a, b]) => [x, y, a, b]), SAV, s); }];

const OWN = {
  // Timbuktu
  s_books: stall(48, '#3f7a8a', '#f0e4c8', b => { books(b, 7, 26, 4, 0); books(b, 18, 26, 6, 1); books(b, 30, 26, 3, 2); b.fill(27, 16, 12, 6, 6, plain('#f8f0d8', 0.8)); for (let i = 0; i < 4; i++) b.box(29 + i * 2, 18, 1, 2, 7, '#8a5a4a'); b.box(9, 34, 12, 8, 8, wood('#8a5a3c', 4, false)); }),
  s_cloth: stall(48, '#c8402c', '#f0d8a0', b => { ['#c8562e', '#e8b84a', '#33508a', '#3f7a6a'].forEach((c, k) => b.fill(7 + k * 9, 15, 7, 13, 6, (X, Y, i, j) => j % 5 === 2 ? tones('#f4e8c8')[3] : tones(c)[i < 2 ? 3 : 2])); for (let k = 0; k < 4; k++) b.box(8 + k * 9, 25, 8, 3, 10, plain(['#f0e4c8', '#a8382e', '#d8a03c', '#4a6a9a'][k], 0.7)); }),
  s_grain: stall(48, '#d8a03c', '#8a3a34', b => { for (const [x, c] of [[11, '#e8c460'], [24, '#b8683c'], [37, '#e0d4b8']]) { heap(b, x, 28, 6, c); b.ball(x, 38, 6, 5, 9, '#b88c54'); } }),
  s_saltstall: stall(48, '#f0e8d8', '#4a6a9a', b => { for (const [x, y] of [[7, 22], [18, 22], [29, 22], [12, 16], [24, 16]]) b.box(x, y, 11, 6, 9 + (y < 20), (X, Y, i, j) => tones('#e8eaf0')[j === 0 ? 4 : i === 10 ? 1 : 3]); b.box(41, 18, 1, 9, 9, '#8a5a3c'); b.box(37, 18, 9, 1, 9, '#c8a050'); heap(b, 38, 28, 3, '#f0c040'); heap(b, 44, 28, 2, '#f0c040'); }),
  s_tent: [82, 52, p => { p.cast(4, 48, 74, 4); build(p, b => {   // a caravan tent of woven hair
    b.box(8, 24, 66, 25, -12, plain('#4a3038', 0.3)); b.box(12, 42, 56, 6, -4, (X, Y, i, j) => (Math.abs(i % 10 - 5) + j) % 5 < 2 ? tones('#e8b84a')[3] : tones('#a8382e')[2]); b.ball(24, 40, 6, 4, 0, '#3f7a8a'); b.ball(52, 40, 6, 4, 0, '#d8a03c');
    b.fill(0, 4, 82, 45, 6, (X, Y, i, j) => { const k = Math.floor((i - 41) / (0.5 + j * 0.052) / 8); return j % 45 > 38 && (i + j) % 4 === 0 ? tones('#f0dcb0')[3] : tones(k % 2 ? '#7a4438' : '#9a5a44')[i < 30 ? 3 : i < 52 ? 2 : 1]; }, (i, j) => { const e = Math.abs(i - 40.5), top = e < 18 ? Math.abs(e - 9) * 0.35 : 6 + (e - 18) * 0.62; return j >= top && (e > 27 || j < 22 + Math.sin(i / 6) * 1.5) && j < 45; });
    for (const x of [30, 50]) b.box(x, 1, 2, 47, 3, round('#c89a5c')); }); }],
  c7_saltslabs: lit(30, 26, b => { for (const [x, y, w] of [[2, 16, 13], [15, 16, 13], [5, 9, 12], [17, 9, 10], [9, 2, 12]]) b.box(x, y, w, 7, 3 + (y > 14 ? 3 : 0), (X, Y, i, j) => j < 2 ? tones('#f4f6fa')[4] : i === w - 1 || (i + j * 3) % 11 === 0 ? tones('#c4ccd8')[1] : tones('#e4e8f0')[3]); b.box(2, 19, 26, 1, 8, '#a87c4c'); b.box(8, 12, 1, 11, 8, '#a87c4c'); }),
  c7_pots: lit(30, 26, b => { for (const [x, y, r, c] of [[8, 15, 7, '#b0603c'], [22, 16, 6, '#c8844c'], [15, 20, 4, '#8a4a34']]) { b.ball(x, y, r, r, 4 + (y > 18 ? 5 : 0), c); b.box(x - r * 0.55, y - r - 1, r * 1.1, 3, 8, plain(c, 0.8)); b.box(x - r + 1, y - 1, r * 2 - 2, 1, 12, '#f0dcb0'); } }),
  c7_baskets: lit(30, 22, b => { for (const [x, y, r, c] of [[8, 13, 7, '#e8c460'], [22, 14, 7, '#c8562e']]) { b.box(x - r, y, r * 2, 7, 4, (X, Y, i, j) => (i + j) % 3 ? tones('#b88c54')[2] : tones('#b88c54')[0]); b.ball(x, y, r, 3.5, 6, c); for (let i = 0; i < 6; i++) b.box(x - 4 + hash(i, x, 2) * 8, y - 2 + hash(i, x, 3) * 3, 1, 1, 12, '#fff0c0'); } }),
  c7_shrub: [22, 18, p => { p.cast(4, 16, 14, 2); for (let i = 0; i < 17; i++) { const a = (i / 16 - 0.5) * 2.5, l = 7 + hash(i, 1, 5) * 7; for (let k = 2; k < l; k++) p.R(k > l - 3 ? '#d8c880' : i % 3 ? '#8a9048' : '#6a7440', 11 + Math.sin(a) * k, 16 - Math.cos(a) * k); } }],
  s_far: [704, 34, p => {   // the desert past the edge of town, with a caravan going by
    const x0 = 452; for (let i = 0; i < 9; i++) { const x = x0 + i * 15, y = 22 + Math.round(Math.sin((x - 380) / 40) * 2); p.R('#8a5a48', x, y, 7, 3); p.R('#8a5a48', x + 2, y - 2, 3, 2); p.R('#8a5a48', x - 2, y - 3, 2, 4); p.R('#8a5a48', x - 4, y - 3, 3, 1); p.R('#7a4a44', x, y + 3, 1, 3); p.R('#7a4a44', x + 5, y + 3, 1, 3); p.R(i % 2 ? '#e8e4dc' : '#b8483a', x + 1, y - 1, 5, 2); } }],
  // the village
  c7_bigtree: [100, 94, p => {   // a baobab: a huge pale trunk and small stubby branches
    p.cast(24, 90, 54, 4); trunk(p, 50, 34, 91, 22, 30, 3); for (const [x, w] of [[34, 5], [44, 6], [58, 6], [67, 4]]) trunk(p, x, 84 - w, 92, w, w + 3, x); for (const [a, c, d, e, w] of [[44, 38, 20, 22, 5], [54, 38, 80, 22, 5], [48, 36, 38, 12, 5], [54, 36, 62, 10, 4], [28, 28, 10, 24, 3], [72, 28, 90, 26, 3]]) limb(p, a, c, d, e, w);
    leaves(p.R, [[18, 18, 17, 9], [36, 9, 17, 8], [60, 8, 18, 8], [81, 18, 17, 9], [50, 18, 14, 7], [7, 26, 7, 5], [92, 27, 8, 5]], SAV, 4); p.R('#e8dcb0', 25, 27, 2, 4); p.R('#e8dcb0', 74, 27, 2, 4); p.R('#e8dcb0', 52, 26, 2, 4); }],
  c7_tree: acacia(56, 54, 5, [[17, 14, 16, 6], [39, 12, 16, 6], [28, 7, 17, 6]]),
  s_acacia: acacia(66, 60, 9, [[18, 19, 17, 6], [48, 17, 17, 6], [33, 8, 21, 7]]),
  v_millet: [20, 34, p => { p.cast(3, 32, 14, 2); for (const [x, h] of [[4, 27], [10, 30], [15, 26]]) { p.R('#6a8040', x, 33 - h, 1, h); p.R('#94a854', x + 1, 33 - h, 1, h); for (let k = 0; k < 4; k++) { const d = k % 2 ? 1 : -1, y = 38 - h + k * 6; for (let q = 1; q < 5; q++) p.R(q < 3 ? '#9cb05c' : '#728a44', x + d * q, y - (q < 3 ? q : 5 - q), 1, 2); } p.R('#a8683c', x - 1, 32 - h, 4, 6); p.R('#d8964c', x, 31 - h, 2, 6); } }],
  v_mortar: lit(24, 26, b => { b.box(11, 0, 2, 16, 9, round('#c89a5c')); b.fill(4, 12, 16, 12, 4, round('#8a5a3c'), (i, j) => j < 6 || Math.abs(i - 7.5) < 5 + (j > 9 ? 2 : 0)); b.ball(12, 12, 8, 2.5, 5, '#e8d090'); }),
  v_drum: lit(26, 26, b => { for (const [x, y, r, h] of [[8, 6, 7, 17], [20, 13, 4, 10]]) { b.fill(x - r, y, r * 2, h, 4, (X, Y, i, j) => j > 1 && j < h * 0.45 && (i + j) % 4 === 0 ? tones('#f0e0b0')[3] : round('#a85a34')(X, Y, i, j, r * 2, h), (i, j) => Math.abs(i - r + 0.5) < r * (j < h * 0.5 ? 1 - j / h * 0.9 : 0.5 + (j / h - 0.5) * 0.5)); b.ball(x, y, r, 2.2, 7, '#f4e8c8'); } }),
  v_screen: lit(34, 26, b => { b.box(1, 4, 32, 19, 3, (X, Y, i, j) => Math.floor(i / 4) % 2 === Math.floor(j / 3) % 2 ? tones('#c8a45c')[2] : tones('#a8844c')[2]); for (const x of [0, 16, 31]) b.box(x, 1, 3, 23, 6, round('#7a5438')); }),
  // Kilwa
  c7_ivory: lit(34, 24, b => { for (const [x, y, s] of [[2, 12, 1], [6, 7, 2], [4, 3, 3]]) b.fill(x, y, 27, 10, 3 + s * 2, (X, Y, i) => step(tones('#f4e8cc'), 0.9 - i / 60 - (i > 23 ? 0.4 : 0), X, Y), (i, j) => { const c = 7 - Math.sin(i / 27 * 2.6) * 6, r = 2.6 - i / 27 * 1.6; return Math.abs(j - c) <= r; }); }),
  c7_goldpile: lit(28, 22, b => { b.box(4, 8, 20, 11, 4, wood('#8a4a34', 5, false)); b.box(4, 8, 20, 2, 7, plain('#e8c060')); heap(b, 14, 9, 8, '#f0c040'); b.box(12, 11, 4, 4, 7, '#f8e090'); for (const [x, y] of [[3, 18], [25, 17], [20, 19]]) b.box(x, y, 2, 1, 9, '#f8d850'); }),
  c7_woodpile: lit(34, 24, b => { for (let j = 0; j < 3; j++) for (let i = 0; i < 4 - j; i++) { b.box(3 + j * 3, 15 - j * 6, 28 - j * 6, 6, 3 + j, round(['#7a3034', '#54343c'][j % 2], false)); } for (let j = 0; j < 3; j++) { b.ball(4 + j * 3, 18 - j * 6, 3, 3, 9, '#c87a54'); b.ball(4 + j * 3, 18 - j * 6, 1.4, 1.4, 11, '#8a4a3c'); } b.box(17, 3, 2, 18, 10, '#d8b878'); }),
  w_jars: lit(48, 28, b => { for (const [x, y, r, c] of [[8, 15, 7, 0], [38, 16, 6, 0], [23, 14, 7, 1]]) { b.ball(x, y, r, r, 4, c ? '#3f7a72' : '#f4f4f0'); b.box(x - 3, y - r - 2, 6, 4, 6, plain(c ? '#4f8a80' : '#ffffff', 0.7)); if (!c) { b.box(x - r + 1, y - 2, r * 2 - 2, 1, 12, '#3a62a8'); b.box(x - 2, y + 1, 4, 3, 12, '#3a62a8'); } } b.box(12, 20, 24, 5, 9, plain('#d8a868', 0.7)); for (const x of [15, 21, 28]) b.fill(x, 16, 7, 4, 10, plain('#f4f4f0', 0.8), (i, j) => i >= j * 0.8 && i < 7 - j * 0.8); }),
  w_net: lit(62, 34, b => { for (const x of [2, 56]) b.box(x, 2, 3, 29, 6, round('#7a5438')); b.box(1, 3, 60, 2, 8, round('#a87c4c', false)); b.fill(4, 5, 54, 21, 4, (X, Y, i, j) => { const y = j + Math.floor(Math.sin(i / 9) * 2) + 80; return (i + y) % 5 === 0 || (i - y + 200) % 5 === 0 ? [222, 206, 164] : null; }, (i, j) => j < 16 + Math.sin(i / 54 * Math.PI) * 5); for (const x of [14, 30, 45]) b.fill(x, 14, 8, 4, 9, round('#a8b8c4', false), (i, j) => i < 6 ? Math.abs(j - 1.5) < 2.2 - Math.abs(i - 2.5) * 0.4 : true); }),
  w_far: [640, 30, p => { for (const [x, s] of [[70, 1], [212, 0.7], [360, 0.8], [588, 0.7]]) { const R = (c, a, b, w, h) => p.R(c, x + a * s, 22 + b * s, w * s, h * s); R('#7a5a5a', -9, 0, 18, 3); R('#7a5a5a', -7, 3, 14, 2); for (let k = 0; k < 14; k++) R('#fbf4e4', -k * 0.35, -15 + k, 1 + k * 0.75, 1.6); } }],
  // Great Zimbabwe
  z_rock: [38, 34, p => { p.cast(3, 31, 32, 3); build(p, b => { rock(b, 1, 6, 25, 26, 0, 4); rock(b, 17, 15, 20, 17, 5, 8); }); }],
  z_rockB: [30, 40, p => { p.cast(3, 37, 24, 3); build(p, b => { rock(b, 2, 19, 26, 19, 0, 12); rock(b, 5, 1, 20, 21, 3, 15); }); }],
  z_rocks: [46, 26, p => { p.cast(3, 24, 40, 3); build(p, b => { rock(b, 0, 6, 20, 18, 0, 21); rock(b, 15, 2, 19, 21, 2, 23); rock(b, 28, 9, 18, 15, 5, 25); }); }],
  z_euph: [32, 44, p => { p.cast(8, 41, 16, 3); for (const [x, y, h] of [[15, 14, 28], [9, 12, 16], [21, 10, 18], [5, 17, 9], [26, 16, 10], [12, 6, 14], [18, 5, 14]]) { p.R('#2f4a38', x - 1, y, 5, h); p.R('#5e8a50', x, y, 3, h); p.R('#94b46c', x, y, 1, h); p.R('#b8cc84', x, y - 1, 3, 1); } p.R('#2f4a38', 6, 27, 20, 2); p.R('#5e8a50', 6, 25, 20, 2); p.R('#6a5444', 14, 34, 5, 8); }],   // a candelabra tree
  z_kraal: [110, 34, p => { p.cast(4, 31, 102, 3); for (let i = 0; i < 36; i++) { const x = 3 + i * 3 , h = 13 + hash(i, 1, 6) * 9; p.R('#4a3438', x, 32 - h, 3, h); p.R(['#8a6a50', '#a88464', '#7a5a48'][i % 3], x, 32 - h, 2, h); p.R('#c8a880', x, 32 - h, 1, 3); } p.R('#6a4a3c', 3, 24, 105, 2); p.R('#a8845c', 3, 23, 105, 1); }],
  z_cut: lit(50, 30, b => { for (let j = 0; j < 4; j++) for (let i = 0; i < 5 - j; i++) b.box(4 + i * 8 + j * 4 + (j % 2), 21 - j * 6, 8, 6, 3 + (3 - j), (X, Y, u, v) => v === 0 ? tones('#c8bcac')[4] : u === 7 || v === 5 ? tones('#8a7e74')[0] : step(tones('#a89a8c'), 0.4 + hash(i, j, 5) * 0.4, X, Y)); for (const [x, y] of [[44, 24], [42, 20]]) b.box(x, y, 5, 3, 6, rubble('#a89a8c', 4)); }),
  z_goods: lit(44, 26, b => { b.box(3, 11, 17, 12, 4, wood('#8a4a34', 5, false)); heap(b, 11, 12, 6, '#f0c040'); b.fill(20, 13, 22, 9, 6, plain('#f4e8cc', 0.7), (i, j) => Math.abs(j - (7 - Math.sin(i / 22 * 2.6) * 6)) < 2.6 - i / 14); b.ball(35, 17, 5, 5, 8, '#f4f4f0'); b.box(31, 16, 8, 1, 14, '#3a62a8'); }),
};
export const GOODS = { ...FOREST, ...OWN };
export const pick = (...k) => Object.fromEntries(k.map(n => { if (!GOODS[n]) throw new Error('no picture ' + n); return [n, GOODS[n]]; }));
export const NEW = Object.keys(OWN);

// Pictures and people of chapter 10 that no other chapter has: far white villages, a banyan and bamboo for Macao,
// silk, porcelain and tea, river boats, maize, mountain rocks, and what lies about inside a mine.
import { hash, noise, step, leaves } from '../../core/land.js';
import { houseRow, tree } from '../../core/town.js';
import { build, plain, round, wood, tones, brick } from '../../core/facade.js';
import { GOODS as SPANISH, FOLK as ANDES } from '../ch12/goods.js';
import { GOODS as FOREST } from '../ch13/goods.js';

const BAN = ['#1f4436', '#2c5a40', '#3f744a', '#5c9058', '#86b068'];
const bundle = (c, d) => P => { P(c, 0, 14, 7, 7, true); P(d, 0, 14, 7, 2, true); P('#4a3a34', 1, 17, 5, 1, true); };
const planksUp = P => { P('#c89a5c', 0, 12, 9, 3, true); P('#a87840', 0, 15, 9, 2, true); };
const porcelain = P => { P('#f4f4f0', 1, 14, 6, 7, true); P('#3a62a8', 1, 17, 6, 1, true); P('#ffffff', 2, 13, 4, 1, true); };
export const FOLK = {
  ...ANDES,
  h_shipwright: { skin: 'tan', tunic: '#c8a87c', legs: '#5a4a44', hat: 'cap', hatCol: '#a83a34', hair: '#3a2a24', sash: '#6a4a34', item: 'hammer' },
  h_sawyer: { skin: 'tan', tunic: '#8aa0a4', legs: '#6a5444', hat: 'band', hatCol: '#e8dcc0', hair: '#4a3024', item: planksUp },
  h_fishwife: { skin: 'tan', robe: '#3f6a8a', top: '#e8dcc0', hat: 'scarf', hatCol: '#d8a03c', sash: '#c8562e', item: bundle('#a87c44', '#b8c4cc') },
  h_sailor: { skin: 'brown', tunic: '#e8e0cc', legs: '#4a5a7a', hat: 'band', hatCol: '#3f6fa8', hair: '#2a1c1a', item: bundle('#d8c8a0', '#efe4c4') },
  h_priest: { skin: 'tan', robe: '#3a3440', hat: 'cap', hatCol: '#2a2430', hair: '#6a5444', sash: '#e8e0d0', item: 'book' },
  i_planter: { skin: 'brown', tunic: '#e0d0ac', legs: '#c0a478', hat: 'band', hatCol: '#d6432e', hair: '#1a1218', item: bundle('#a87c44', '#e8c450') },
  p_miner: { skin: 'brown', tunic: '#b0a08c', legs: '#5a4a44', hat: 'cap', hatCol: '#7a4a34', hair: '#1a1218', sash: '#a83a34', item: 'hammer' },
  p_carrier: { skin: 'brown', tunic: '#94705a', legs: '#4a3c3a', hat: 'cap', hatCol: '#3f6a6a', hair: '#1a1218', item: bundle('#7e7c90', '#c8ccdc') },
  m_porter: { skin: 'tan', tunic: '#4a6a8a', legs: '#e0d4bc', hat: 'kasa', hatCol: '#d8b868', hair: '#1a1420', sash: '#2a3a5a', item: porcelain },
  m_lady: { skin: 'fair', robe: '#b84a6a', top: '#e8c8c0', hat: 'longhair', hair: '#1a1420', sash: '#e8c060', trim: '#f0d8a0' },
  m_scholar: { skin: 'fair', robe: '#4a7a72', hat: 'cap', hatCol: '#2a2634', hair: '#1a1420', sash: '#e8dcc0', trim: '#e8dcc0', item: 'book' },
  m_fisher: { skin: 'tan', tunic: '#a08a6a', legs: '#6a5a4a', hat: 'kasa', hatCol: '#c8a85c', hair: '#1a1420', item: bundle('#8a6a44', '#b8c4cc') },
  m_cook: { skin: 'tan', tunic: '#e0d4bc', legs: '#4a4458', hat: 'band', hatCol: '#c8402c', hair: '#1a1420', sash: '#8a3a34' },
  m_kid: { skin: 'tan', tunic: '#d8603a', legs: '#3f5a7a', hair: '#1a1420', kid: 1 },
};
const lit = (w, h, f, foot = 3) => [w, h, p => { p.cast(3, h - foot, w - 6, 3); build(p, f); }];
const wet = (w, h, f) => [w, h, p => { p.E('#0c2a4a', w / 2, h - 3, w * 0.44, 3, 0.4); build(p, f); }];
// the far side of a Chinese port: grey roofs over white walls, a pagoda standing above them
const chinaRow = p => build(p, b => {
  for (const back of [1, 0]) for (let x = -12, i = back * 40; x < 680; i++) { const w = 34 + Math.floor(hash(i, 1, 9) * 24), y = back ? 8 + hash(i, 2, 9) * 6 : 18 + hash(i, 2, 9) * 7, z = back ? -20 : 0, c = back ? '#7a8a94' : ['#5c6c7c', '#6a6f7c', '#4f7a70'][i % 3];
    b.box(x + 3, y + 5, w - 6, 50 - y, z, plain(back ? '#c0c4c0' : ['#e8dcc8', '#d8c0a8', '#c86a54'][i % 3], 0.5)); b.fill(x, y, w, 9, z + 6, (X, Y, u, v) => tones(c)[v > 6 ? 0 : u % 3 === 0 ? 1 : u % 3 === 1 ? 3 : 2], (u, v) => { const e = Math.abs(u + 0.5 - w / 2) / (w / 2); return v <= 8 - Math.pow(e, 5) * 4 && e < 0.62 + v * 0.05; }); if (!back) for (let u = 7; u < w - 9; u += 9) b.box(x + u, y + 13, 5, 7, z - 2, hash(i, u, 3) > 0.7 ? '#f0c070' : '#4a3e4c'); x += w - 4; }
  for (let k = 0; k < 5; k++) { const w = 26 - k * 3, y = 34 - k * 8; b.box(512 - w / 2 + 3, y, w - 6, 8, 4, plain('#c87860', 0.5)); b.fill(512 - w / 2 - 2, y - 2, w + 4, 4, 9, plain('#4a6a70', 0.55), (u, v) => v > 0 || (u > 3 && u < w)); } b.box(511, -4, 2, 6, 6, '#d8b050');
});
const OWN = {
  h_row: [704, 50, p => houseRow(p, 704, 50, { seed: 71, cols: ['#f6f0e0', '#efe4cc', '#f8f4ea', '#e8d4ac', '#f2e8d8'], roofs: ['#b86244', '#a8583c', '#c47450'], shuts: ['#3f6a9a', '#5a8a6a', '#a8443c'] })],
  h_cork: [56, 52, p => tree(p, 56, 52, [[28, 16, 24, 13], [14, 22, 13, 9], [42, 23, 13, 9]], ['#3a4a34', '#506240', '#6c7c4c', '#8c9a5e', '#b0ba7e'], { t: 7, bark: '#9a5a40' })],
  h_frame: lit(58, 34, b => { for (const x of [3, 52]) b.box(x, 6, 3, 26, 6, round('#7a5438')); b.box(0, 5, 58, 3, 8, wood('#96693f', 20, false)); b.fill(4, 8, 50, 21, 4, (X, Y, i, j) => { const y = j + Math.sin(i / 8) * 2; return (i + Math.floor(y)) % 4 === 0 || (i - Math.floor(y) + 60) % 4 === 0 ? [206, 188, 146] : null; }, (i, j) => j < 20 - Math.sin(i / 50 * Math.PI) * -1 - (i % 17 === 0 ? 3 : 0)); for (const x of [12, 27, 41]) { b.ball(x, 9, 2, 2, 9, '#c8562e'); b.ball(x + 5, 27, 2, 1.5, 9, '#d8c8a0'); } }),   // a net hung out to mend
  h_masts: lit(92, 22, b => { for (let i = 0; i < 4; i++) b.box(4 + i * 2, 13 - i * 3 + (i === 3 ? 1 : 0), 84 - i * 5, 5, 6 - i, round(['#b8844c', '#c8945c', '#a87440', '#c08c54'][i], false)); for (const x of [16, 72]) { b.box(x, 4, 4, 15, 9, round('#6a4a34')); } }),
  i_maize: [18, 26, p => { const { R } = p; p.cast(3, 24, 12, 2); for (const [x, h] of [[4, 20], [9, 23], [14, 19]]) { R('#5a7a34', x, 25 - h, 1, h); R('#84a84a', x + 1, 25 - h, 1, h); for (let k = 0; k < 4; k++) { const y = 25 - h + 4 + k * 4, d = k % 2 ? 1 : -1; for (let q = 1; q < 5; q++) R(q < 3 ? '#8ab050' : '#6a9040', x + d * q, y - (q < 3 ? q : 5 - q), 1, 2); } R('#e8c450', x, 25 - h + 7, 2, 4); R('#e0c88c', x - 1, 23 - h, 3, 2); } }],
  p_rock: [30, 28, p => { p.cast(2, 26, 26, 3); build(p, b => { const M = (X, Y) => { const n = noise(X, Y, 7, 5); return step(tones('#9a7468'), 0.5 + (n - 0.5) * 0.7 - (Y / 28 - 0.5) * 0.3, X, Y); }; b.fill(1, 8, 20, 18, 0, M, (i, j) => { const d = Math.hypot((i - 10) / 10, (j - 12) / 12) + noise(i, j, 5, 2) * 0.3; return d < 1.05 ? (1 - d) * 9 : false; }); b.fill(12, 14, 17, 12, 4, M, (i, j) => { const d = Math.hypot((i - 8) / 8.5, (j - 8) / 8) + noise(i, j, 5, 8) * 0.3; return d < 1.05 ? (1 - d) * 8 : false; }); }); p.R('#c8ac60', 3, 25, 1, 2); p.R('#d8c070', 26, 24, 1, 3); }],
  p_props: lit(46, 26, b => { for (let j = 0; j < 3; j++) for (let i = 0; i < 4 - j; i++) b.ball(8 + i * 10 + j * 5, 20 - j * 6, 5, 4.5, 4 + j, ['#b8844c', '#a87440', '#c49058'][(i + j) % 3]); for (let j = 0; j < 3; j++) for (let i = 0; i < 4 - j; i++) b.ball(8 + i * 10 + j * 5, 20 - j * 6, 1.6, 1.5, 9, '#7a5030'); }),   // cut logs to hold up the tunnels
  p_ladder: [16, 46, p => build(p, b => { b.box(2, 0, 2, 44, 3, round('#a87c4c')); b.box(12, 0, 2, 44, 3, round('#8a6040')); for (let y = 4; y < 42; y += 6) b.box(1, y, 14, 2, 4, wood('#c49460', 9, false)); })],
  p_basket: lit(26, 18, b => { for (const [x, r] of [[7, 6], [18, 6]]) { b.box(x - r, 7, r * 2, 9, 4, (X, Y, i, j) => tones('#a87c44')[(i + j) % 3 ? 2 : 0]); b.ball(x, 7, r, 4, 6, '#7e7c90'); b.box(x - 2, 4, 2, 2, 8, '#e4e8f4'); b.box(x + 2, 6, 2, 1, 8, '#c8ccdc'); } }),
  m_row: [704, 50, chinaRow],
  m_banyan: [92, 82, p => { p.cast(20, 79, 52, 4); for (const [x, w] of [[40, 11], [30, 3], [55, 3], [24, 2], [63, 2], [50, 4]]) for (let y = 34; y < 80; y++) for (let i = 0; i < w; i++) p.R(['#54444a', '#74605a', '#8e786a', '#b09a84'][i === 0 ? 3 : i > w * 0.6 ? 0 : 1 + (hash(i, y >> 2, 3) > 0.5)], x + i + Math.round(Math.sin(y / 9 + x) * 1), y); leaves(p.R, [[46, 22, 40, 19], [18, 32, 17, 12], [74, 32, 17, 12], [46, 38, 26, 8]], BAN, 5); for (const x of [16, 27, 60, 70, 78]) for (let y = 40; y < 52 + x % 9; y++) p.R('#7a8a5c', x, y); p.R('#d8402c', 38, 58, 15, 3); p.R('#f0705a', 38, 58, 15, 1); }],
  m_bamboo: [36, 58, p => { p.cast(6, 55, 24, 3); for (const [x, h, l] of [[8, 46, -4], [14, 53, -1], [20, 50, 2], [26, 44, 5]]) for (let y = 0; y < h; y++) { const X = x + Math.round(l * (y / h) ** 2); p.R(y % 9 === 0 ? '#4a6a34' : '#8aae54', X, 56 - y, 1, 1); p.R(y % 9 === 0 ? '#3a5430' : '#5e8440', X + 1, 56 - y, 1, 1); } leaves(p.R, [[9, 13, 8, 9], [19, 8, 10, 7], [28, 16, 8, 9], [17, 22, 10, 6]], ['#2f5a3a', '#437444', '#629450', '#8cb45c', '#b8d47c'], 8); }],
  m_stand: lit(50, 46, b => { b.box(5, 14, 3, 29, 3, round('#8a4a34')); b.box(42, 14, 3, 29, 3, round('#8a4a34')); b.box(4, 28, 42, 15, 5, wood('#a8543c', 5)); b.box(3, 26, 44, 3, 9, plain('#d8a868', 0.75)); for (const [x, c] of [[8, '#f0ece0'], [17, '#8a5a3c'], [27, '#f0ece0'], [36, '#d8a03c']]) { b.box(x, 20, 7, 6, 6, round(c)); b.box(x + 1, 18, 5, 2, 7, plain('#5a4a44', 0.6)); } b.fill(0, 3, 50, 13, 12, (X, Y, i, j) => tones(Math.floor(i / 6) % 2 ? '#e8d4a4' : '#3f7a7a')[j < 3 ? 4 : j > 10 ? 1 : 2], (i, j) => i >= 5 - j * 0.45 && i < 45 + j * 0.45 && j < 11 + (i % 6 > 1 && i % 6 < 5 ? 2 : 0)); }),   // tea on a street corner
  m_silk: lit(74, 38, b => { for (const x of [3, 68]) b.box(x, 3, 3, 32, 4, round('#7a4a34')); b.box(0, 3, 74, 3, 8, wood('#a86844', 20, false)); ['#c8402c', '#e8b84a', '#3f7a9a', '#e8dcc8', '#7a4a8a', '#4a9a7a'].forEach((c, k) => b.fill(7 + k * 10, 5, 9, 25, 7, (X, Y, i, j) => (i === 4 && j % 6 === 3) || (j % 6 === 3 && (i === 3 || i === 5)) ? tones('#f8ecd0')[3] : step(tones(c), 0.75 - i / 14 + Math.sin(j / 3 + k) * 0.06, X, Y), (i, j) => j < 23 + (k * 7) % 5 - (i % 4 === 0 ? 1 : 0))); }),
  m_jars: lit(44, 26, b => { for (const [x, y, r, c] of [[8, 14, 6, 0], [21, 12, 8, 1], [35, 15, 6, 0]]) { b.ball(x, y + 3, r, r, 4, c ? '#3f7a72' : '#f4f4f0'); b.box(x - 3, y - r, 6, 4, 5, plain(c ? '#4f8a80' : '#ffffff', 0.7)); if (!c) { b.box(x - r + 1, y + 2, r * 2 - 2, 1, 9, '#3a62a8'); b.box(x - 2, y + 4, 4, 3, 9, '#3a62a8'); } } }),
  m_chests: lit(48, 30, b => { for (const [x, y, w] of [[2, 14, 22], [25, 14, 20], [12, 3, 21]]) { b.box(x, y, w, 12, 4 + (y < 9), wood('#a8543c', 6, false)); b.box(x, y, w, 2, 7, plain('#d8a04c')); b.box(x + w / 2 - 2, y + 4, 4, 4, 8, '#e8c060'); } }),
  m_sampan: wet(74, 34, b => { b.fill(1, 18, 72, 13, 4, (X, Y, i, j) => j < 2 ? tones('#c8945c')[3] : j % 4 === 3 ? tones('#8a5a38')[0] : tones('#8a5a38')[2], (i, j) => { const u = Math.abs(i - 36) / 36; return j >= u ** 3 * -1 && j >= 5 - u * u * 6 && i > j * 1.1 && i < 72 - j * 1.1; }); b.fill(22, 6, 30, 17, 9, (X, Y, i, j) => (i + j) % 5 === 0 || (i - j + 60) % 5 === 0 ? tones('#c8a860')[1] : tones('#c8a860')[i < 12 ? 3 : 2], (i, j) => Math.hypot((i - 14.5) / 15, (j - 15) / 14) < 1); b.box(60, 2, 1, 20, 7, '#7a5438'); }),
  m_wall: [18, 26, p => { p.cast(1, 24, 16, 2); build(p, b => { b.box(0, 8, 18, 15, 0, brick('#c8bcae', 6, 4)); b.box(-1, 5, 20, 4, 6, (X, Y, i, j) => tones('#4f7a70')[i % 4 === 3 ? 0 : j === 0 ? 4 : 2]); b.box(6, 12, 6, 6, -3, '#4a5a50'); }); }],
};
export const GOODS = { ...FOREST, ...SPANISH, ...OWN };
export const pick = (...k) => Object.fromEntries(k.map(n => { if (!GOODS[n]) throw new Error('no picture ' + n); return [n, GOODS[n]]; }));
export const NEW = Object.keys(OWN);

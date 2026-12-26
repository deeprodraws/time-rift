// Pictures and people of chapter 12 that no other chapter has: fitted Inca stone, highland plants, pack llamas,
// tiled rows for the far side of Cuzco, Havana and Seville, orange trees, market cloths. Rainforest things come from chapter 13.
import { sh } from '../../core/paintkit.js';
import { hash, leaves } from '../../core/land.js';
import { houseRow, tree } from '../../core/town.js';
import { GOODS as FOREST } from '../ch13/goods.js';

const OLIVE = ['#3f4a34', '#56643e', '#6f7e4c', '#8c9a60', '#aeb87e'], CITRUS = ['#23452c', '#2f5a34', '#3f7440', '#5a8f4c', '#84b062'], QUENA = ['#3a4a34', '#4c5e3c', '#647848', '#829458', '#a4b074'];
const bundle = P => { P('#8a5a34', 0, 14, 7, 7, true); P('#c89a5c', 0, 14, 7, 2, true); P('#d6432e', 1, 17, 5, 1, true); };
const basket = P => { P('#a87c44', 0, 17, 7, 5, true); P('#d8b060', 0, 16, 7, 2, true); P('#d8703a', 1, 15, 2, 2, true); P('#8aba50', 4, 15, 2, 2, true); };
export const FOLK = {
  l_market: { skin: 'brown', robe: '#8a2f4a', hat: 'brim', hatCol: '#5a4630', hair: '#1e1a24', sash: '#e8b84a', trim: '#e8b84a', item: basket },
  l_herder: { skin: 'brown', tunic: '#7a4a8a', legs: '#4a3a34', hat: 'band', hatCol: '#d6432e', hair: '#1e1a24', sash: '#e8c450', item: 'staff' },
  l_mason: { skin: 'brown', tunic: '#e8dcc0', legs: '#c9a870', hat: 'band', hatCol: '#3f8a7a', hair: '#1e1a24', item: 'hammer' },
  l_farmer: { skin: 'brown', tunic: '#d8c8a0', legs: '#8a6a44', hat: 'brim', hatCol: '#d8b868', item: basket },
  l_porter: { skin: 'tan', tunic: '#c8b48c', legs: '#4a4458', hat: 'band', hatCol: '#3f6fa8', item: bundle },
  l_lady: { skin: 'tan', robe: '#a83a3a', top: '#2a2430', hat: 'hood', hatCol: '#2a2430', item: basket },
  l_friar: { skin: 'tan', robe: '#6a4e38', hat: 'bald', hair: '#5a4434', sash: '#e8e0d0', item: 'book' },
  l_muleteer: { skin: 'tan', tunic: '#8a4a34', legs: '#4a3a34', hat: 'brim', hatCol: '#c8a468', sash: '#3f7a5a', item: bundle },
  l_kid: { skin: 'brown', tunic: '#c8562e', legs: '#5a4630', hair: '#1a1218', kid: 1 },
};
const row = (w, h, o) => [w, h, p => houseRow(p, w, h, o)];
const llama = up => p => {
  const { R, cast } = p, W = '#ece2cc', D = '#c4b494', B = '#8e7a60'; cast(4, 28, 22, 2);
  for (const [x, a] of [[6, up], [10, !up], [18, !up], [21, up]]) { R(D, x, 19, 2, a ? 8 : 9); R('#4a3a34', x, a ? 26 : 27, 2, 1); }
  R(W, 5, 11, 19, 9); R('#fbf4e2', 6, 11, 17, 2); R(D, 5, 18, 19, 2); R(W, 3, 12, 3, 5); R(W, 21, 3, 4, 10); R('#fbf4e2', 21, 3, 1, 10); R(W, 21, 2, 8, 5); R(D, 27, 5, 2, 2); R('#2a2028', 25, 3, 1, 1); R(B, 21, 0, 1, 3); R(B, 24, 0, 1, 3);
  R('#a83a34', 9, 9, 11, 6); R('#d8603a', 9, 9, 11, 2); R('#e8c450', 9, 12, 11, 1); R('#3f7a8a', 14, 9, 1, 6); R('#d6432e', 21, 8, 4, 1);
};
export const GOODS = {
  ...FOREST,
  l_cuzrow: row(640, 44, { seed: 51, cols: ['#e8dcc4', '#dcc8a4', '#f0e8d6', '#c8a884'], roofs: ['#a8583c', '#964c36', '#b86848'], shuts: ['#3f6a8a', '#7a4a34', '#4a7a6a'] }),
  l_havrow: row(640, 50, { seed: 63, cols: ['#f0dfba', '#e8c89c', '#f4ead4', '#d8a884', '#c8d4c4'], roofs: ['#b86244', '#a8583c', '#c47450'], shuts: ['#3f7a8a', '#5a8a6a', '#8a4a3a'] }),
  l_sevrow: row(672, 52, { seed: 77, cols: ['#f6efe0', '#f0e2c4', '#e8c890', '#fbf6ea'], roofs: ['#b8683f', '#a85a38', '#c47a4a'], shuts: ['#4a6a4a', '#7a4a34', '#3a5a7a'] }),
  l_giralda: [44, 62, p => {   // the tall bell tower above the roofs of Seville
    const { R, A } = p, m = '#d8a878'; for (let y = 34; y < 62; y++) for (let x = 6; x < 36; x++) R(sh(m, (x < 10 ? 0.5 : x > 29 ? -0.8 : 0) + ((x + y) % 6 < 1 && x > 12 && x < 30 && y > 42 ? -0.5 : 0) + (hash(x, y, 3) - 0.5) * 0.25), x, y);
    R('#f0dcb8', 4, 32, 34, 3); R('#a87850', 4, 35, 34, 1); for (const y of [44]) { R('#f0dcb8', 17, y - 1, 8, 13); R('#3a2a34', 18, y, 6, 12); R('#f0dcb8', 20, y, 1, 12); } p.block('#e8c89c', 9, 18, 24, 14); for (const x of [12, 18, 24]) { R('#3a2a34', x, 21, 4, 10); R('#e8b84a', x + 1, 25, 2, 3); } p.block('#e8c89c', 14, 9, 14, 9); R('#3a2a34', 18, 11, 6, 7); p.E('#c8a04a', 21, 7, 5, 4); R('#e8d070', 20, 0, 2, 5); A('#1a0c2a', 0.2, 28, 36, 8, 68);
  }],
  l_wall: [18, 24, p => { const { R, block } = p; p.cast(1, 22, 16, 2); block('#8e8a8c', 0, 6, 10, 8); block('#7e7a80', 10, 5, 8, 10); block('#9a9694', 0, 14, 7, 9); block('#86828a', 7, 15, 11, 8); R('#b8b4ae', 1, 6, 8, 1); R('#b0aca8', 11, 5, 6, 1); R('#6e8a4a', 3, 4, 5, 2); R('#8aa458', 12, 4, 3, 1); }],
  l_quena: [48, 50, p => tree(p, 48, 50, [[16, 20, 13, 9], [32, 17, 13, 9], [24, 10, 12, 8]], QUENA, { t: 6, bark: '#a8583c' })],
  l_ichu: [30, 22, p => { p.cast(4, 20, 20, 2); for (let i = 0; i < 22; i++) { const a = -Math.PI * (0.14 + i / 22 * 0.72), l = 11 + hash(i, 1, 3) * 7; for (let k = 0; k < l; k++) p.R(['#8a7a40', '#b09a50', '#d0bc6c', '#e8d890'][Math.min(3, Math.floor(k / l * 3 + (i % 2)))], 15 + Math.cos(a) * k, 20 + Math.sin(a) * k); } }],
  l_agave: [34, 26, p => { p.cast(4, 24, 26, 2); for (let i = 0; i < 9; i++) { const a = -Math.PI * (0.06 + i / 8 * 0.88), l = 15 + (i % 2) * 3; for (let k = 0; k < l; k++) { const w = Math.max(1, 4 - Math.floor(k / l * 4)), x = 17 + Math.cos(a) * k, y = 23 + Math.sin(a) * k; p.R(i % 2 ? '#5a8a7a' : '#4a7468', x - (w >> 1), y, w, 2); p.R('#9ac0a4', x - (w >> 1), y, 1, 1); } } }],
  l_corn: [48, 30, p => { p.cast(2, 28, 42, 2); for (let i = 0; i < 8; i++) { const x = 4 + i * 5.5, h = 18 + hash(i, 1, 6) * 8; for (let y = 0; y < h; y++) p.R('#7a9a40', x, 28 - y, 2, 1); for (let k = 0; k < 4; k++) { const y = 26 - k * h / 5, d = k % 2 ? 1 : -1; for (let q = 0; q < 6; q++) p.R(q > 3 ? '#a8c864' : '#5f8438', x + d * q, y - q * 0.6 + (q > 3 ? (q - 3) : 0), 2, 1); } p.R('#e8c050', x, 28 - h - 2, 2, 4); p.R('#e8b840', x + 2, 16, 2, 5); } }],
  l_mat: [58, 30, p => { const { R, E } = p; p.cast(2, 27, 52, 3); for (let y = 8; y < 25; y++) for (let x = 2; x < 54; x++) R(['#a83a34', '#e8c450', '#3f7a8a', '#a83a34', '#7a2f4a', '#e8dcc0'][((x >> 1) + (y > 23 ? 1 : 0)) % 13 % 6], x, y); for (const [x, c] of [[10, '#d8b080'], [22, '#e8b840'], [34, '#b0503a'], [46, '#7aa04a']]) { E('#6a4a30', x, 16, 5.4, 4); E(c, x, 14, 4.6, 2.8); E(sh(c, 0.9), x - 1, 13, 2, 1); } }],
  l_llama: [30, 30, llama(false)], l_llama_w: [30, 30, llama(true)],
  l_cypress: [22, 62, p => { p.cast(5, 60, 16, 2); p.R('#5a4434', 10, 54, 3, 7); for (let y = 2; y < 56; y++) { const w = Math.min(8.5, 1 + y * 0.32) * (y > 48 ? (58 - y) / 10 : 1); for (let i = -Math.round(w); i <= w; i++) p.R(sh('#3f5e40', -i / 7 + (hash(11 + i, y >> 1, 5) - 0.5) * 1.1), 11 + i, y); } }],
  l_olive: [50, 44, p => tree(p, 50, 44, [[16, 18, 13, 10], [33, 17, 13, 10], [24, 10, 12, 8]], OLIVE, { t: 6, bark: '#7a6a5a' })],
  l_orange: [36, 48, p => { tree(p, 36, 48, [[18, 15, 14, 13], [18, 22, 13, 9]], CITRUS, { t: 4, bark: '#7a5f48' }); for (const [x, y] of [[9, 14], [15, 8], [22, 12], [27, 19], [13, 23], [20, 26], [28, 9]]) { p.R('#d8702a', x, y, 3, 3); p.R('#f8b050', x, y, 1, 1); } }],
  l_tub: [24, 34, p => { p.cast(3, 32, 18, 2); leaves(p.R, [[12, 11, 10, 10]], CITRUS, 4); for (const [x, y] of [[7, 9], [14, 6], [15, 14]]) p.R('#e88a34', x, y, 2, 2); p.R('#6a4a34', 11, 20, 2, 5); p.block('#b8623f', 5, 24, 14, 9); p.R('#d88a5c', 4, 24, 16, 2); }],
  l_cane: [22, 24, p => { p.cast(3, 22, 16, 2); for (let i = 0; i < 6; i++) { const x = 2 + i * 3, h = 13 + hash(i, 1, 9) * 6; for (let y = 0; y < h; y++) p.R(y % 5 === 0 ? '#c8c070' : '#8aa04a', x, 22 - y, 2, 1); for (let k = 0; k < 5; k++) { p.R('#a8d070', x + k * 0.8, 22 - h + k * 0.7 - 2, 1, 2); p.R('#5f9a44', x - k * 0.8, 22 - h + k * 0.7 - 1, 1, 2); } } }],
  l_loaf: [40, 30, p => { const { R, E, cast } = p; cast(3, 28, 34, 2); R('#8a6444', 3, 24, 34, 3); R('#b88a5c', 3, 23, 34, 1); for (const [x, h] of [[10, 17], [21, 20], [31, 15]]) { for (let y = 0; y < h; y++) { const w = 1 + y / h * 4.6; for (let i = -Math.round(w); i <= w; i++) R(i < -w * 0.3 ? '#fffaf0' : i < w * 0.4 ? '#f0e4d0' : '#cdb8a8', x + i, 23 - h + y); } E('#fffaf0', x, 23 - h, 1.4, 1.2); } }],
  l_rubble: [40, 24, p => { const { block, E } = p; p.cast(2, 22, 34, 3); block('#a89c94', 3, 12, 12, 10); block('#8e8480', 15, 9, 11, 13); block('#b8aca0', 26, 14, 10, 8); block('#9a4a3c', 9, 6, 8, 6); E('#6a8a50', 32, 13, 4, 2); p.R('#3f8a8a', 17, 12, 6, 2); }],
  l_sluice: [64, 28, p => { const { R } = p; p.cast(4, 26, 56, 2); for (const x of [6, 30, 54]) R('#5a4030', x, 12, 3, 15); for (let x = 2; x < 62; x++) { const y = 6 + (x >> 4); R('#8a6444', x, y, 1, 8); R('#b88a5c', x, y, 1, 1); R(x % 5 < 2 ? '#a8d0d4' : '#6aa0a8', x, y + 2, 1, 3); } for (let i = 0; i < 6; i++) R('#f4d060', 8 + i * 9, 9 + (i >> 1), 2, 1); }],
  l_barrow: [40, 24, p => { const { R, E } = p; p.cast(3, 22, 34, 2); for (let i = 0; i < 9; i++) R('#a84a34', 4 + i * 3.4, 12 + (i % 2), 3, 7); R('#8a6444', 2, 15, 30, 2); E('#3a2a28', 9, 19, 4, 4); E('#a8784c', 9, 19, 2.4, 2.4); R('#8a6444', 28, 14, 11, 2); E('#e8c86a', 18, 11, 10, 3.5); E('#f8e8a8', 15, 10, 4, 1.4); }],
};
export const pick = (...k) => Object.fromEntries(k.map(n => [n, GOODS[n]]));

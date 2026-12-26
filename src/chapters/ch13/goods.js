// Pictures and people of chapter 13 that no other chapter has: forest giants, red-walled city houses,
// thatched rows for the far side of a town, market mats, beached canoes, gold pans.
import { sh } from '../../core/paintkit.js';
import { hash, leaves } from '../../core/land.js';
import { tree } from '../../core/town.js';

const JUNGLE = ['#1f3c2a', '#2d5233', '#40693a', '#5a8446', '#80a45a'], DRYLEAF = ['#4a5228', '#646c32', '#80883e', '#9ea450', '#bebe6c'];
const RED = '#a8583c', THATCH = '#b89a5c';
const spear = P => { P('#8a5a34', 2, 2, 1, 27, true); P('#c4cad4', 1, 0, 3, 3, true); };
const cloth = P => { P('#d8a838', 0, 16, 6, 8, true); P('#a83a34', 0, 18, 6, 1, true); P('#3a6a4a', 0, 21, 6, 1, true); };
const basket = P => { P('#a87c44', 0, 17, 7, 5, true); P('#d8b060', 0, 16, 7, 2, true); P('#7a5430', 1, 20, 5, 1, true); };
export const FOLK = {
  t_farmer: { skin: 'dark', tunic: '#c8a468', legs: '#6a4a34', hat: 'brim', hatCol: '#d8b868', item: basket },
  t_woman: { skin: 'dark', robe: '#3f6a7a', top: '#d8b04a', hat: 'scarf', hatCol: '#3a62a0', item: basket },
  t_woman2: { skin: 'dark', robe: '#a8482e', top: '#e8d8b0', hat: 'scarf', hatCol: '#3f7a5a', item: basket },
  t_cloth: { skin: 'dark', robe: '#d8c8a0', top: '#a83a34', hair: '#1e1614', item: cloth },
  t_guard: { skin: 'dark', tunic: '#a83a34', legs: '#d8c8a0', hat: 'band', hatCol: '#d8a838', hair: '#1e1614', item: spear },
  t_fisher: { skin: 'dark', tunic: '#5a7a86', legs: '#d8c8a0', hat: 'band', hatCol: '#c8a468', hair: '#1e1614', item: basket },
  t_potter: { skin: 'dark', robe: '#8a5a7a', top: '#e8d0a0', hat: 'scarf', hatCol: '#e0a838', item: P => { P('#7a3a2a', 0, 17, 7, 5, true); P('#b86a44', 0, 16, 7, 3, true); } },
  t_smith: { skin: 'dark', tunic: '#7a5a44', legs: '#4a3a34', hair: '#1e1614', item: 'hammer' },
};
// far houses in a row: earth walls under deep thatch
const thatchRow = (W, H, seed, walls, straw, band) => [W, H, p => {
  const { R, A } = p;
  for (const back of [1, 0]) for (let x = back ? -20 : -4, i = back ? 40 : 0; x < W; i++) {
    const w = 46 + Math.floor(hash(i, 1, seed) * 30), top = back ? Math.floor(hash(i, 2, seed) * 6) : 9 + Math.floor(hash(i, 2, seed) * 8), wall = sh(walls[i % walls.length], back ? -0.8 : 0), by = top + 20;
    R(wall, x + 5, by, w - 10, H - by); R(sh(wall, 0.6), x + 5, by, 3, H - by); R(sh(wall, -0.7), x + w - 11, by, 6, H - by); if (band) R(band, x + 5, H - 8, w - 10, 4);
    if (!back) { const d = x + (w >> 1) - 4; R('#2a1a20', d, by + 2, 8, H - by - 2); R('#7a4a34', d - 1, by + 1, 10, 1); }
    for (let y = 0; y < 22; y++) { const in0 = Math.round((1 - y / 22) * w * 0.3); for (let k = in0; k < w - in0; k++) { const g = hash(x + k, y >> 1, seed); R(sh(straw, (back ? -0.8 : 0) + (0.5 - k / w) * 1.2 + (g - 0.5) * 0.9 + (y > 19 ? -0.8 : 0)), x + k, top + y); } }
    A('#1a0c2a', 0.35, x + 5, by + 1, w - 10, 3); x += w + (back ? 4 : 2);
  }
}];
export const GOODS = {
  t_giant: [72, 92, p => { p.cast(20, 88, 34, 5); const { R } = p, c = '#8a7460'; for (let y = 40; y < 91; y++) { const w = 4 + (y > 72 ? (y - 72) * 0.5 : 0); for (let i = -Math.round(w); i < w; i++) R(sh(c, -i / w * 0.9 + (hash(i, y >> 2, 3) - 0.5) * 0.7), 36 + i, y); } leaves(R, [[18, 34, 15, 12], [54, 32, 16, 13], [36, 16, 20, 14], [36, 36, 20, 13], [24, 22, 14, 10], [50, 20, 14, 10]], JUNGLE, 5); }],
  t_tree: [52, 58, p => tree(p, 52, 58, [[17, 25, 14, 11], [35, 23, 14, 11], [26, 12, 14, 10], [26, 28, 15, 9]], JUNGLE, { t: 6, bark: '#7a6450' })],
  t_dry: [58, 50, p => tree(p, 58, 50, [[18, 16, 16, 7], [40, 14, 16, 7], [29, 9, 16, 7]], DRYLEAF, { t: 5, bark: '#7a5f48' })],
  t_bush: [30, 24, p => { p.cast(3, 21, 24, 3); leaves(p.R, [[9, 14, 8, 7], [20, 13, 9, 8], [15, 8, 8, 6]], JUNGLE, 3); }],
  t_fern: [32, 22, p => { p.cast(4, 20, 24, 2); for (let a = 0; a < 11; a++) { const an = Math.PI * (1 + a / 10), l = 13 + hash(a, 1, 2) * 3; for (let i = 0; i < l; i++) { const x = 16 + Math.cos(an) * i, y = 19 + Math.sin(an) * i * 0.9 + i * i * 0.03; p.R(JUNGLE[a % 2 ? 3 : 2], x, y); if (i > 3) { p.R(JUNGLE[1], x - 1, y + 1, 3, 2); p.R(JUNGLE[a % 2 ? 4 : 3], x, y - 1, 2, 1); } } } }],
  t_reeds: [26, 34, p => { const { R } = p; for (let i = 0; i < 12; i++) { const x = 2 + i * 2, h = 16 + hash(i, 1, 4) * 14, b = (hash(i, 2, 4) - 0.5) * 6; for (let y = 0; y < h; y++) R(JUNGLE[y > h * 0.6 ? 4 : i % 2 ? 2 : 3], x + b * (y / h) ** 2, 33 - y); if (i % 3 === 0) R('#8a6a3c', x + b, 33 - h - 4, 2, 5); } }],
  t_kongorow: thatchRow(704, 40, 7, ['#c49a68', '#b88c5c', '#cca878'], THATCH), t_beninrow: thatchRow(704, 44, 17, ['#a04e36', '#b05a3e', '#94442f'], '#8e7448'), t_kumarow: thatchRow(704, 40, 27, ['#c8a07c', '#d4b08c', '#bc9070'], '#a88c50', '#a04a34'),
  t_house: [92, 62, p => {   // a city house: ridged red walls, steep thatch, a carved door
    const { R, A, cast } = p; cast(5, 59, 82, 4); for (let y = 32; y < 60; y++) for (let x = 6; x < 86; x++) R(sh(RED, (y % 4 === 0 ? -0.6 : y % 4 === 1 ? 0.5 : 0) + (x < 10 ? 0.5 : x > 76 ? -0.8 : 0) + (hash(x, y, 4) - 0.5) * 0.3), x, y);
    p.block('#c4785a', 36, 34, 20, 26); R('#2a1a20', 39, 37, 14, 23); R('#6a4228', 40, 38, 5, 22); R('#8a5a34', 40, 38, 1, 22); for (const y of [42, 48, 54]) R('#d8a848', 42, y, 2, 2); for (const x of [16, 68]) { R('#c4785a', x - 1, 39, 10, 10); R('#2a1a20', x, 40, 8, 8); R('#8a5a34', x + 3, 40, 1, 8); }
    p.thatch('#a48850', 0, 4, 91, 32, { peak: 0.3 }); A('#1a0c2a', 0.3, 6, 35, 80, 3);
  }],
  t_mat: [52, 27, p => { const { R, E } = p; p.cast(2, 24, 46, 3); for (let y = 8; y < 22; y++) for (let x = 2; x < 48; x++) R((x >> 1) % 4 === 0 ? '#8a6a3c' : '#c0a064', x, y); for (const [x, c] of [[8, '#c8562e'], [19, '#e0a83a'], [30, '#6a8a42'], [41, '#8a5034']]) { E('#7a4e30', x, 14, 5, 4); E(c, x, 12, 4.4, 2.6); E(sh(c, 0.9), x - 1, 11, 2, 1); } }],
  t_pots: [44, 26, p => { const { E, R } = p; p.cast(2, 24, 38, 3); for (const [x, y, c] of [[8, 15, '#a85a38'], [21, 13, '#8a4a34'], [34, 15, '#b86a44'], [15, 19, '#c47a4e'], [28, 19, '#9a5038']]) { E(sh(c, -0.9), x + 1, y + 1, 6, 5); E(c, x, y, 5.6, 4.8); E(sh(c, 0.9), x - 2, y - 2, 2, 1.6); R(sh(c, -1.2), x - 3, y - 6, 6, 2); R('#2a1a20', x - 2, y - 6, 4, 1); R('#e8d0a0', x - 4, y + 1, 8, 1); } }],
  t_dugout: [72, 22, p => { const { R } = p; p.cast(4, 19, 62, 3); for (let y = 0; y < 13; y++) { const a = 3 + y * 0.7, b = 69 - y * 0.8; R(y < 2 ? '#b08050' : y < 5 ? '#3a241c' : sh('#7a5236', (6 - y) * 0.14), a, 6 + y, b - a, 1); } for (const x of [20, 36, 52]) R('#a87848', x, 8, 3, 4); R('#c89a62', 24, 4, 40, 1); }],
  t_fish: [54, 34, p => { const { R, cast } = p; cast(3, 32, 48, 2); for (const x of [3, 26, 49]) { R('#5a4030', x, 6, 2, 27); R('#8a6444', x, 6, 1, 27); } for (const y of [8, 20]) { R('#a88058', 2, y, 50, 1); for (let i = 0; i < 9; i++) { const x = 6 + i * 5; R('#8a98a4', x, y + 1, 3, 7); R('#c4ced4', x, y + 1, 1, 6); R('#5a6874', x, y + 8, 3, 1); } } }],
  t_yam: [48, 34, p => { const { R } = p; p.cast(2, 32, 42, 2); for (const x of [6, 18, 30, 42]) { R('#8a5f3c', x, 3, 1, 30); for (let y = 5; y < 30; y += 3) { const s = (y / 3) % 2 ? -4 : 1; R(JUNGLE[2 + (y % 2)], x + s, y, 4, 3); R(JUNGLE[4], x + s, y, 2, 1); } p.E('#6e4630', x, 32, 5, 2); } }],
  t_umbrella: [48, 64, p => { const { R, E, A } = p; p.cast(16, 62, 18, 2); R('#6a4a34', 23, 18, 2, 45); for (let i = -22; i < 22; i++) { const h = Math.round(Math.sqrt(1 - (i / 22.5) ** 2) * 15); R(['#c8402e', '#e0a838', '#2f6a4a'][Math.floor((i + 22) / 7) % 3], 24 + i, 20 - h, 1, h); R('#e8c860', 24 + i, 20, 1, i % 4 < 2 ? 4 : 2); } A('#fff6dc', 0.2, 6, 8, 12, 9); A('#1a0c2a', 0.22, 32, 6, 12, 14); E('#e8c050', 24, 4, 2.4, 3); }],
  t_pan: [30, 20, p => { const { E, R } = p; p.cast(3, 18, 22, 2); E('#5a3a28', 14, 12, 12, 6); E('#8a6040', 14, 11, 11, 5); E('#4a6a70', 14, 11, 8, 3.2); for (let i = 0; i < 9; i++) R('#f4d060', 8 + (i * 7) % 13, 9 + i % 4); }],
  t_front: [80, 50, p => leaves(p.R, [[14, 34, 13, 14], [34, 24, 18, 16], [58, 28, 16, 15], [68, 40, 11, 10], [40, 40, 24, 10]], JUNGLE, 9)],
};
export const pick = (...k) => Object.fromEntries(k.map(n => [n, GOODS[n]]));

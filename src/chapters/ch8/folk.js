// People, animals, plants and goods for the Americas (chapter 8).
import { sh } from '../../core/paintkit.js';
import { hash, leaves } from '../../core/land.js';

const pack = (P, E, o, back, k) => { E(k.hair, 11.5, 8, 6, 5, false, 9); P('#efe2c0', 6, 9, 11, 1, true); E('#c8a468', 14, 2.5, 7, 4); P('#8a6a3c', 13, 0, 1, 5, true); k.locks(); };
const basket = (P, E) => { P('#b8894e', 0, 20, 6, 5, true); P('#d8b070', 0, 20, 6, 1, true); P('#e8b040', 1, 18, 2, 2, true); P('#c8402e', 3, 18, 2, 2, true); };
const broom = (P, E) => { P('#8a5a34', 1, 9, 1, 17, true); P('#d8b86a', 0, 25, 3, 6, true); };
export const FOLK = {
  a_man: { skin: 'brown', robe: '#efe6d2', trim: '#c8402e', hair: '#1a1218', hat: 'band', hatCol: '#c8402e', collar: '#2f8a7a' },
  a_porter: { skin: 'brown', tunic: '#d8c8a4', legs: '#c98a5e', hair: '#1a1218', hat: pack },
  a_woman: { skin: 'brown', robe: '#c8402e', top: '#f4ecd8', hair: '#1a1218', hat: 'longhair', collar: '#e8b040', item: basket },
  a_sweeper: { skin: 'brown', robe: '#2f7a72', top: '#f4ecd8', hair: '#1a1218', hat: 'longhair', collar: '#e8b040', item: broom },
  a_farmer: { skin: 'brown', tunic: '#c98a5e', legs: '#e8dcc0', hair: '#1a1218', hat: 'band', hatCol: '#efe6d2', item: broom },
  a_kid: { skin: 'brown', tunic: '#e8b040', legs: '#c98a5e', hair: '#1a1218', kid: 1 },
  i_man: { skin: 'brown', tunic: '#a83a34', legs: '#c98a5e', hair: '#1a1218', hat: 'band', hatCol: '#e8b040', trim: '#e8b040' },
  i_porter: { skin: 'brown', tunic: '#4a6a9a', legs: '#c98a5e', hair: '#1a1218', hat: pack },
  i_woman: { skin: 'brown', robe: '#5a3a7a', top: '#d8485a', hair: '#1a1218', hat: 'longhair', collar: '#e8b040', sash: '#e8b040', item: basket },
  i_mason: { skin: 'brown', tunic: '#b08a5a', legs: '#c98a5e', hair: '#1a1218', hat: 'band', hatCol: '#a83a34', item: 'hammer' },
  i_farmer: { skin: 'brown', tunic: '#5f8a5a', legs: '#c98a5e', hair: '#1a1218', hat: 'band', hatCol: '#d8485a', item: broom },
  i_kid: { skin: 'brown', tunic: '#d8885a', legs: '#c98a5e', hair: '#1a1218', kid: 1 },
};

const agave = p => { const { R, cast } = p; cast(2, 19, 24, 3); for (let a = 0; a < 11; a++) { const an = Math.PI * (1.02 + a / 10 * 0.96), l = 13 + (a % 2) * 2; for (let i = 0; i < l; i++) { const w = i < l * 0.6 ? 3 : i < l - 2 ? 2 : 1; R(['#4f7a70', '#6a9684', '#8ab49a'][a % 3], 14 + Math.cos(an) * i - w / 2, 18 + Math.sin(an) * i * 0.95, w, 2); if (i % 4 === 0) R('#c8dcb8', 14 + Math.cos(an) * i - w / 2, 18 + Math.sin(an) * i * 0.95); } R('#5a3a34', 14 + Math.cos(an) * l, 18 + Math.sin(an) * l * 0.95); } };
const nopal = p => { const { E, R } = p; p.cast(4, 33, 22, 3); for (const [x, y, w, h] of [[15, 26, 5, 8], [9, 17, 5, 6], [21, 16, 5, 7], [5, 9, 4, 5], [14, 8, 4.4, 6], [25, 7, 4, 5]]) { E('#3a6a40', x + 1, y, w, h); E('#5a9050', x, y - 0.5, w - 0.8, h - 0.8); E('#84b468', x - 1.4, y - 2, w * 0.45, h * 0.45); for (let i = 0; i < 6; i++) R('#e4ecb8', x - w + 1 + hash(i, x, 3) * w * 1.7, y - h + 2 + hash(i, y, 4) * h * 1.6); } for (const [x, y] of [[4, 3], [14, 1], [26, 1], [10, 10]]) { E('#d8405a', x, y + 1, 2, 2); R('#f4889a', x - 1, y); } };
const rock = (a, b, c, s) => p => { const { E, R } = p; p.cast(1, 16, 16, 3); E(a, 10, 12, 9, 6); E(b, 9, 11, 8, 5.4); E(c, 6.6, 8.6, 4.4, 2.6); R(a, 11, 9, 1, 5); R(a, 12, 12, 3, 1); if (s) { R('#6f8a4c', 3, 13, 4, 2); R('#8aa65c', 14, 6, 3, 1); } };
const willow = p => {   // slender lakeside willow
  const { R } = p; p.cast(12, 60, 18, 3); for (let y = 24; y < 61; y++) { R('#5e4634', 19, y, 5, 1); R('#8a6c4e', 19, y, 2, 1); if (y % 5 === 0) R('#443024', 21, y, 2, 1); }
  leaves(R, [[21, 13, 12, 10], [13, 20, 9, 9], [30, 20, 9, 9], [21, 25, 12, 8]], ['#2c5238', '#3c6a40', '#54864a', '#78a85a', '#a4c870'], 6);
  for (let i = 0; i < 26; i++) { const x = 5 + i * 1.3, top = 18 + Math.abs(i - 13) * 0.5, l = 12 + hash(i, 1, 6) * 12; for (let k = 0; k < l; k++) if (k % 4 !== 3) R(k > l * 0.6 ? '#3c6a40' : i % 3 ? '#54864a' : '#8ab862', x + Math.sin(k / 6) * 0.8, top + k); }
};
const corn = ripe => p => { const { R } = p; for (const [x, y] of [[4, 15], [11, 13]]) { for (let i = 0; i < 12; i++) R(i % 3 ? '#6a9a44' : '#4a7a38', x, y - i); for (const [d, h] of [[-1, 3], [1, 5], [-1, 8], [1, 10]]) for (let i = 1; i < 5; i++) R(d < 0 ? '#8ac058' : '#4f8a3e', x + d * i, y - h - (i < 3 ? 1 : 0) + (i > 3 ? 1 : 0)); if (ripe) { R('#f0c040', x + 1, y - 8, 2, 4); R('#fbe08a', x + 1, y - 8, 1, 3); } R(ripe ? '#e0b060' : '#c8d890', x, y - 13, 1, 2); } };
const reeds = f => p => { const { R } = p; for (let i = 0; i < 13; i++) { const x = 2 + i * 1.7, h = 13 + hash(i, 1, 9) * 14, lean = (hash(i, 2, 9) - 0.5) * 5 + f; for (let k = 0; k < h; k++) R(k > h * 0.75 ? '#b8c070' : i % 3 ? '#6a8a4a' : '#4a6a40', x + lean * (k / h) ** 2, 30 - k); if (i % 3 === 0) R('#7a4a2e', x + lean, 29 - h, 2, 5); } p.E('#bfe4e0', 12, 31, 11, 1.4, 0.5); };
const dug = (goods, who) => p => { const { R, E } = p; p.A('#e0f4f0', 0.45, 4, 26, 56, 2); for (let y = 0; y < 9; y++) { const x0 = 2 + Math.round((y / 8) ** 2 * 7) - (y < 2 ? 1 : 0); R(sh('#8a5a34', y < 1 ? 1.2 : y > 6 ? -0.9 : 0), x0, 17 + y, 62 - x0 * 2, 1); } R('#5a3a28', 9, 18, 44, 2); goods.forEach((c, i) => { E(c, 26 + i * 6, 16, 4, 3.4); E(sh(c, 0.9), 25 + i * 6, 15, 2, 1.3); }); E('#c98a5e', 15, 6, 3.2, 3.2); R('#1a1218', 12, 2, 7, 3); R('#1a1218', 11, 4, 2, 4); R(who, 12, 9, 7, 9); R(sh(who, 0.7), 12, 9, 2, 9); R('#c98a5e', 18, 11, 5, 2); for (let i = 0; i < 24; i++) R('#a87848', 24 - i * 0.35, 6 + i, 1, 1); };
const jars = p => { const { E, R } = p; p.cast(2, 24, 34, 3); for (const [x, y, c] of [[8, 16, '#c0623a'], [20, 17, '#a84a34'], [31, 16, '#d08a4a'], [14, 8, '#c87848'], [26, 8, '#b8583c']]) { E(sh(c, -0.7), x + 1, y, 6, 6); E(c, x, y, 5.4, 5.6); E(sh(c, 0.8), x - 2, y - 2, 2, 2.4); R(sh(c, -0.4), x - 3, y - 7, 6, 2); R('#2a1a20', x - 2, y - 7, 4, 1); R('#f0e0b8', x - 4, y, 8, 1); } };
const produce = p => { const { E, R } = p; p.cast(2, 21, 40, 3); for (let y = 7; y < 20; y++) for (let x = 2; x < 44; x++) R((x + y) % 4 < 2 ? '#d0b070' : '#b8945a', x, y); for (const [x, cs] of [[9, ['#e8c040', '#f0d870']], [20, ['#c83a2e', '#e0603c']], [31, ['#5f8a3e', '#86b058']], [40, ['#6a3a2a', '#8a5238']]]) for (let i = 0; i < 9; i++) E(cs[i % 2], x - 4 + (i % 3) * 3, 16 - Math.floor(i / 3) * 3, 2, 1.7); };
const llama = f => p => { const { R, E } = p, c = '#e4d4b8'; p.cast(5, 32, 20, 2); for (const [x, d] of [[9, f], [12, -f], [21, -f], [24, f]]) { R(sh(c, -0.7), x + d, 22, 2, 10); R('#4a3a34', x + d, 31, 2, 1); } leaves(R, [[13, 18, 7, 5], [20, 18, 7, 5]], ['#a8906c', '#c4ae8a', '#dccaa8', '#efe2c8'], 5); for (let i = 0; i < 13; i++) { R(c, 24 + i * 0.15, 17 - i, 5, 1); R(sh(c, -0.8), 28 + i * 0.15, 17 - i, 1, 1); } E(c, 29, 5, 4, 2.6); R(sh(c, -0.9), 32, 5, 2, 2); R('#8a7050', 26, 0, 1, 4); R('#8a7050', 28, 0, 1, 4); R('#18101a', 29, 4); R('#c83a4a', 25, 9, 5, 2); R('#a83a34', 10, 12, 12, 5); R('#e8b040', 10, 14, 12, 1); R('#3f6a9a', 10, 16, 12, 1); R('#c83a4a', 27, 0, 1, 1); };
const turkey = f => p => { const { R, E } = p; p.cast(3, 14, 10, 2); E('#4a3a3a', 7, 9, 5, 3.6); E('#6a5448', 6, 8, 3, 2); for (let i = 0; i < 5; i++) R(i % 2 ? '#8a6a54' : '#3a2c30', 1 + (i > 2 ? 0 : 1), 3 + i * 1.6, 3, 1); R('#4a8aa0', 11, f ? 7 : 3, 2, 4); R('#c83a3a', 13, f ? 9 : 5, 1, 2); R('#d8a040', 6, 13, 1, 2); R('#d8a040', 9, 13, 1, 2); };
const cloths = p => { const { R } = p; p.cast(2, 32, 58, 2); for (const x of [2, 57]) { R('#4a2e1c', x, 4, 3, 28); R('#8a5a34', x, 4, 1, 28); } R('#8a5a34', 1, 5, 60, 2); for (const [x, a, b] of [[7, '#b83a3a', '#e8b040'], [24, '#3f5f9a', '#e8d8b0'], [41, '#e0903a', '#6a2f5a']]) for (let y = 0; y < 22; y++) for (let i = 0; i < 14; i++) { const d = Math.abs(i - 7) + Math.abs((y % 11) - 5); R(y % 11 === 10 ? b : d < 3 ? b : d === 4 ? sh(a, 0.7) : i > 10 ? sh(a, -0.5) : a, x + i, 7 + y); } };
const tree = p => { p.cast(12, 46, 22, 3); for (let y = 24; y < 47; y++) { p.R('#6a4c3a', 21, y, 5, 1); p.R('#94705a', 21, y, 2, 1); } leaves(p.R, [[22, 15, 15, 10], [12, 22, 9, 8], [34, 22, 9, 8], [23, 26, 13, 7]], ['#2f5638', '#43703e', '#5f8f48', '#88b25a', '#b4d078'], 7); };
const spuds = p => { const { E, R } = p; p.cast(1, 19, 38, 2); for (let y = 5; y < 18; y++) for (let x = 1; x < 42; x++) R((x >> 1) % 3 ? '#c8a868' : '#a88850', x, y); for (let i = 0; i < 40; i++) { const x = 4 + hash(i, 1, 4) * 34, y = 7 + hash(i, 2, 4) * 9; E(['#7a5a6a', '#d8b878', '#a87858'][i % 3], x, y, 1.8, 1.3); } };
const two = (k, w, h, f) => ({ [k]: [w, h, f(0)], [k + '_w']: [w, h, f(1)] });
export const GOODS = {
  a_agave: [30, 22, agave], a_nopal: [32, 36, nopal], a_rock: [21, 19, rock('#5a5660', '#837d82', '#aaa39e', 1)], a_rockred: [21, 19, rock('#6a4038', '#96604c', '#c08a68', 0)], a_rockhigh: [21, 19, rock('#4c5260', '#737a88', '#a4a8b0', 1)],
  a_jars: [40, 27, jars], a_produce: [46, 23, produce], i_cloths: [64, 34, cloths], i_tree: [46, 49, tree], i_spuds: [44, 21, spuds],
  a_boatA: [64, 30, dug(['#e8b040', '#c8402e', '#6a9a44'], '#efe6d2')], a_boatB: [64, 30, dug(['#f0a030', '#e8607a', '#f0a030', '#8ab858'], '#c8402e')], a_boatC: [64, 30, dug(['#a8b8c0'], '#c8b088')],
  ...two('i_llama', 38, 34, llama), ...two('a_turkey', 17, 17, turkey), ...two('a_reeds', 26, 33, reeds),
};
export { willow, corn, reeds };

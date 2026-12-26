// Pictures and people of chapter 11 that no other chapter has: printed sheets drying, a mine cart,
// tenter frames, a sedan chair, orange trees in tubs, roofs close to the camera.
import { sh, tileRoof } from '../../core/paintkit.js';
import { hash, leaves } from '../../core/land.js';
import { houseRow, tree, stall } from '../../core/town.js';

const OAK = '#8a5f3c', PAPER = '#f2ead4', INK = '#4a4050', IRON = '#5a5866';
const leafy = (w, h, blobs, pal, o) => [w, h, p => tree(p, w, h, blobs, pal, o)];
const ROUND = [[17, 24, 13, 11], [33, 22, 13, 11], [25, 12, 14, 10], [25, 28, 15, 9]], GOLD = ['#8a4a24', '#ac6428', '#cc8430', '#e4a63e', '#f4ca62'], RUST = ['#6e2f24', '#94422a', '#b85a30', '#d67c3c', '#eca254'], GREEN = ['#2c4a30', '#3c6038', '#527a42', '#6e9650', '#94b466'], MOOR = ['#34432c', '#465834', '#5e7040', '#7a8a4c', '#9aa662'];
const rake = P => { P('#8a5a34', 1, 8, 1, 21, true); P('#5a4030', 0, 28, 5, 1, true); for (const x of [0, 2, 4]) P('#5a4030', x, 29, 1, 2, true); };
const shears = P => { P('#aab4c0', 0, 16, 1, 7, true); P('#aab4c0', 3, 16, 1, 7, true); P('#8a5a34', 1, 23, 2, 4, true); };
const papers = P => { P(PAPER, 0, 17, 6, 7, true); P(INK, 1, 19, 4, 1, true); P(INK, 1, 21, 3, 1, true); };

export const FOLK = {
  e_farmer: { skin: 'fair', tunic: '#b8a070', legs: '#5a4a3a', hat: 'brim', hatCol: '#d0b068', beard: '#8a5a34', item: rake },
  e_maid: { skin: 'pale', robe: '#7a4a5a', top: '#e8dcc8', hat: 'scarf', hatCol: '#f1ece0', item: 'tray' },
  e_seller: { skin: 'fair', tunic: '#4a5a72', legs: '#3a3440', hat: 'cap', hatCol: '#7a3a34', item: papers },
  e_printer: { skin: 'fair', tunic: '#d8ccb0', legs: '#4a3a34', hair: '#5a3a28', beard: '#5a3a28', item: papers },
  e_gardener: { skin: 'fair', tunic: '#6a8a5a', legs: '#5a4a3a', hat: 'brim', hatCol: '#d8b86a', item: shears },
  e_miner: { skin: 'fair', tunic: '#6a6470', legs: '#3a3440', hat: 'cap', hatCol: '#d8ccb0', beard: '#3a2a22', item: 'hammer' },
};

const roofs = (w, seed, cols, chim) => p => {   // house backs right in front of the camera: only their roofs show
  const { R, A } = p;
  for (let x = -4, i = 0; x < w; i++) {
    const k = 44 + Math.floor(hash(i, 1, seed) * 26), t = 12 + Math.floor(hash(i, 2, seed) * 14);
    tileRoof(p, cols[i % cols.length], x, t, k, 60 - t, 0.12);
    const cx = x + 8 + Math.floor(hash(i, 3, seed) * (k - 22)); R(sh(chim, -1), cx, t - 9, 11, 20); R(chim, cx, t - 9, 8, 20); R(sh(chim, 0.8), cx - 1, t - 10, 13, 3); R('#2a2230', cx + 2, t - 11, 3, 2); R('#2a2230', cx + 6, t - 11, 3, 2);
    A('#1a0c2a', 0.3, x + k - 3, t, 3, 60 - t); x += k;
  }
};
const row = (w, h, o) => [w, h, p => houseRow(p, w, h, o)];

export const GOODS = {
  e_gold: leafy(50, 56, ROUND, GOLD, { t: 6 }), e_rust: leafy(50, 56, ROUND, RUST, { t: 6 }), e_green: leafy(50, 56, ROUND, GREEN, { t: 6 }),
  e_thorn: leafy(44, 38, [[14, 18, 12, 7], [28, 14, 13, 8], [36, 19, 7, 5]], MOOR, { t: 4, bark: '#6a5a50' }),
  e_german: row(640, 46, { seed: 12, beams: 1, cols: ['#dccfb0', '#d2bf98', '#c9b494', '#e2d6bc'], roofs: ['#a04a38', '#8e4234', '#b05840', '#7a4438'], shuts: ['#5a6a4a', '#7a3a34', '#5a4a3c'] }),
  e_tuscan: row(302, 46, { seed: 21, cols: ['#e4c99a', '#d8b078', '#ecd9b4', '#cf9f6c', '#dcbc8c'], roofs: ['#b8603f', '#a95538', '#c4704a'], shuts: ['#5f7a5a', '#7a5238', '#6a5a48'] }),
  e_durham: row(640, 40, { seed: 31, cols: ['#8a8784', '#9a958e', '#7e7c7e', '#a39c90'], roofs: ['#4e5260', '#5a5a64', '#625850'], shuts: ['#4a4a54', '#6a5a48'] }),
  e_brick: row(640, 48, { seed: 44, cols: ['#8e5448', '#9c6050', '#7e4c46', '#a87060', '#b0a090'], roofs: ['#4a4c5c', '#56505a', '#5e4a4a'], shuts: ['#d8d0c0', '#4a5a5a', '#c8bca8'] }),
  e_frontB: [640, 64, roofs(640, 5, ['#8a4a3c', '#7a4038', '#94543e'], '#8a7468')], e_frontL: [640, 64, roofs(640, 9, ['#4a4c5c', '#544e58', '#5c4644'], '#8a5448')],
  e_tower: [96, 78, p => {   // the parish church on the far hill
    const { R, block, grain } = p, m = '#96928e'; block(m, 4, 14, 28, 64); block(m, 30, 44, 60, 34); grain(m, 5, 15, 26, 62, 0.14, 3); grain(m, 31, 45, 58, 32, 0.14, 4);
    for (let x = 3; x < 33; x += 6) block(m, x, 9, 4, 6); tileRoof(p, '#56586a', 28, 32, 66, 14, 0.12);
    for (const y of [22, 46]) for (const x of [10, 20]) { R(sh(m, 0.8), x - 1, y - 1, 7, 13); R('#2a2838', x, y, 5, 12); R(m, x + 2, y, 1, 12); } for (let x = 38; x < 86; x += 12) { R(sh(m, 0.8), x - 1, 53, 7, 16); R('#3a3a50', x, 54, 5, 15); R('#e8c070', x + 1, 57, 1, 3); }
  }],
  e_sheets: [58, 34, p => {   // fresh pages hung up to dry
    const { R, A, cast } = p; cast(3, 32, 52, 2); for (const x of [3, 52]) { R('#5a3e2c', x, 6, 3, 27); R(OAK, x, 6, 1, 27); } for (const y of [8, 20]) { R('#c8b48c', 5, y, 48, 1);
      for (let i = 0; i < 6; i++) { const x = 7 + i * 8, s = hash(i, y, 3) > 0.6 ? 1 : 0; R('#cfc4a8', x + 1, y + 1, 6, 10); R(PAPER, x, y + s, 6, 10); R(INK, x + 1, y + 2 + s, 4, 1); for (let k = 4; k < 9; k += 2) A(INK, 0.6, x + 1, y + k + s, 3 + (k + i) % 2, 1); } }
  }],
  e_books: [48, 42, p => { stall(p, 48, 42, '#5a4a6a', '#d8ccb0', ['#8a3a34', '#3f5f6a', '#c09a4a', '#4a6a4a', PAPER]); for (let i = 0; i < 12; i++) p.R(['#8a3a34', '#3f5f6a', '#c09a4a', '#4a6a4a', '#6a4a6a'][i % 5], 6 + i * 3, 20 + (i % 3 === 0 ? 1 : 0), 2, 6); }],
  e_pewter: [50, 44, p => {   // plates, cups and spoons on a dresser
    const { R, E, cast } = p; cast(3, 42, 44, 2); R('#5a3e2c', 3, 6, 43, 37); p.planks('#7e583a', 5, 8, 39, 34); R('#a87c50', 2, 4, 45, 3); for (const y of [17, 28]) { R('#a87c50', 5, y, 39, 2); }
    for (let i = 0; i < 4; i++) { E('#8a909c', 10 + i * 10, 12, 4, 4); E('#c4cad4', 9.6 + i * 10, 11.6, 3, 3); E('#9aa2ae', 10 + i * 10, 12, 1.6, 1.6); R('#aab0bc', 8 + i * 10, 22, 5, 6); R('#dfe4ea', 8 + i * 10, 22, 1, 6); R('#7a808c', 13 + i * 10, 23, 2, 3); } for (let i = 0; i < 9; i++) R('#c4cad4', 8 + i * 4, 32, 1, 7);
  }],
  e_ore: [40, 28, p => {   // a mine cart on its rail
    const { R, E, cast } = p; cast(3, 26, 34, 2); R('#6a5a50', 0, 25, 40, 1); p.planks('#7a5638', 5, 11, 29, 11); R(IRON, 5, 11, 29, 2); R(IRON, 5, 20, 29, 2); for (const x of [5, 32]) R(IRON, x, 11, 2, 11); for (const x of [12, 27]) { E('#2a2834', x, 23, 4, 4); E('#8a8894', x, 23, 2, 2); }
    for (let i = 0; i < 9; i++) { const x = 9 + (i * 5) % 22, y = 9 - (i % 3) * 2; E('#4a4854', x + 1, y + 1, 4, 3); E(i % 3 ? '#7a7886' : '#a87a58', x, y, 3.2, 2.4); }
  }],
  e_tenter: [92, 30, p => {   // woven cloth stretched on hooks to dry
    const { R, A, cast } = p; cast(3, 28, 86, 2); for (let x = 2; x < 92; x += 21) { R('#5a4432', x, 3, 3, 26); R('#9a7650', x, 3, 1, 26); } R('#7a5a3e', 2, 5, 87, 2); R('#7a5a3e', 2, 23, 87, 2);
    for (const [x, c] of [[6, '#ece4d0'], [48, '#b8c4cc']]) { for (let i = 0; i < 38; i++) { const s = Math.round(Math.sin(i / 38 * 3.14) * 1.4); R(sh(c, (i % 9 < 2 ? -0.5 : 0) + (i % 9 === 5 ? 0.4 : 0)), x + i, 7 + s, 1, 15); } for (let i = 0; i < 38; i += 4) R(IRON, x + i, 6, 1, 2); A('#1a0c2a', 0.18, x, 19, 38, 3); }
  }],
  e_sedan: [66, 44, p => {   // a sedan chair with its carrying poles
    const { R, E, A, block, cast } = p; cast(16, 42, 36, 3); R('#5a3a28', 0, 27, 66, 2); R('#a87848', 0, 27, 66, 1); block('#7a2f3a', 20, 8, 26, 33); R('#d8b050', 20, 8, 26, 1); R('#d8b050', 20, 24, 26, 1); R('#d8b050', 20, 38, 26, 2); R('#2a2434', 24, 12, 11, 11); A('#a8c4d0', 0.5, 24, 12, 11, 11); R('#e8d8b0', 33, 12, 2, 11); R('#5a222c', 38, 12, 6, 25); R('#d8b050', 39, 24, 1, 2); E('#4a2030', 33, 7, 14, 4); E('#8a3a48', 32, 6, 11, 3); R('#e8c868', 32, 1, 2, 3);
  }],
  e_tub: leafy(24, 40, [[12, 12, 10, 9], [12, 18, 10, 7]], GREEN, { t: 3 }),
  e_cone: [22, 46, p => { const { R, cast } = p; cast(5, 44, 13, 3); for (let y = 2; y < 43; y++) { const w = 1 + y * 0.22; for (let i = -Math.round(w); i < w; i++) R(GREEN[Math.max(0, Math.min(4, Math.floor(2.4 - i / w * 1.6 + (hash(i, y, 4) - 0.5) * 2)))], 11 + i, y); } R('#5a4030', 10, 42, 3, 3); }],
  e_rick: [26, 30, p => { const { E, R, cast } = p; cast(3, 28, 20, 3); for (let y = 3; y < 28; y++) { const w = Math.min(11, 2 + y * 0.62); for (let i = -Math.round(w); i < w; i++) R(['#8a6a30', '#b08a3c', '#d0aa50', '#e8c86c'][Math.max(0, Math.min(3, Math.floor(2 - i / w * 1.3 + (hash(i, y >> 1, 2) - 0.4) * 1.6)))], 13 + i, y); } R('#6a4a2c', 12, 0, 2, 5); E('#8a6a30', 13, 13, 9, 1); }],
  e_rock: [20, 16, p => { const { E, R, cast } = p; cast(2, 14, 16, 2); E('#4e4c58', 10, 9, 9, 6); E('#7e7c86', 9, 8, 7.6, 5); E('#a4a2a8', 7, 6, 4.6, 2.6); R('#5a7044', 11, 11, 6, 2); }],
  e_wall: [17, 17, p => { const { R } = p; for (let y = 2; y < 17; y += 4) for (let x = (y % 8 ? -3 : 0); x < 17; x += 7) { const c = sh('#8e8a84', hash(x, y, 7) * 1.6 - 1); R('#45424a', x, y, 7, 4); R(c, x, y, 6, 3); R(sh(c, 0.8), x, y, 6, 1); } for (let x = 0; x < 17; x += 4) { R('#45424a', x, 0, 4, 3); R('#b4b0a6', x, 0, 3, 2); } }],
  e_ship: [104, 96, p => {   // a merchant ship at anchor, sails furled
    const { R, A } = p; for (const [x, t] of [[30, 12], [54, 2], [76, 16]]) { R('#4a3226', x, t, 3, 74 - t); R('#8a6444', x, t, 1, 74 - t); for (const y of [t + 10, t + 30]) { R('#5a3e2c', x - 14, y, 31, 2); for (let i = -13; i < 16; i += 5) { R('#e8dcc0', x + i, y + 2, 5, 3); R('#b8a888', x + i, y + 4, 5, 1); } } for (let y = t + 6; y < 70; y += 2) { A('#2a2030', 0.55, x - (y - t) * 0.24, y, 1, 1); A('#2a2030', 0.55, x + 3 + (y - t) * 0.24, y, 1, 1); } }
    R('#c83a34', 57, 2, 11, 6); R('#f0e8d8', 57, 4, 11, 1); for (let y = 66; y < 92; y++) { const k = y - 66, a = 8 + k * 0.5, b = 98 - k * 0.6; R(k < 3 ? '#c8a060' : k < 8 ? '#8a5a38' : k < 11 ? '#d0b060' : '#5e3e2c', a, y, b - a, 1); } R('#7a5034', 78, 56, 22, 12); R('#c8a060', 78, 56, 22, 2); for (let x = 82; x < 98; x += 5) R('#f0c870', x, 60, 3, 4); for (let x = 20; x < 76; x += 9) { R('#2a2030', x, 76, 4, 3); } for (let x = 14; x < 92; x += 3) A('#d8f0f0', 0.6, x, 91 + (x % 2), 2, 1);
  }],
};
{ const [w, h, paint] = GOODS.e_tub; GOODS.e_tub = [w, h, p => { paint(p); const { R, E } = p; R('#e8ddc8', 6, 28, 12, 11); R('#b8a88c', 14, 28, 4, 11); R('#8a7a60', 6, 31, 12, 1); R('#8a7a60', 6, 36, 12, 1); for (const [x, y] of [[7, 12], [13, 8], [16, 15], [10, 18]]) E('#f0983a', x, y, 1.6, 1.6); }]; }
export const pick = (...k) => Object.fromEntries(k.map(n => [n, GOODS[n]]));

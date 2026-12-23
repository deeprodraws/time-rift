// Buildings, trees, gear, animals and working people for worldkit.js. Any chapter may use them.
// Each entry is [width, height, paint]. A name with _w added is its second step.

import { sh, tileRoof, tex } from './paintkit.js';
import { hash, noise, leaves } from './land.js';

const ROCK = '#a89a82', LIME = '#f2ead8', ROOF = '#c0623a', OAK = '#8a5a34', DARK = '#4a2e1c', SHADE = '#1a0c2a', BLUE = '#3f6aa8';
const PINE = ['#22402e', '#2f5636', '#40703e', '#568a48', '#78a656'], OLIVE = ['#3f4e3a', '#566a4a', '#71865c', '#91a474', '#b4c294'], CYP = ['#1c3428', '#274636', '#355c40', '#4a764c'], SHRUB = ['#3c5530', '#50703a', '#6a8a44', '#8aa655'];

// a wooden hull seen from the side, its bow to the right
function hull({ R }, x, y, w, h, col, o = {}) {
  for (let j = 0; j < h; j++) {
    const t = j / Math.max(1, h - 1), x0 = x + Math.round(t * t * h * 0.9), x1 = x + w - Math.round(t * h * (o.bow ?? 1.4));
    R(j < 2 ? sh(col, 0.7) : t > 0.7 ? sh(col, -0.9) : col, x0, y + j, x1 - x0, 1);
    if (j % 3 === 2) R(sh(col, -0.6), x0 + 1, y + j, x1 - x0 - 2, 1);
  }
  if (o.trim) R(o.trim, x + 2, y + 1, w - 6, 1);
}

export function house(p, w, h, o = {}) {
  const { R, A, block, grain, door, cast } = p, wallH = 27, y = h - wallH - 2, x = 5, ww = w - 10;
  cast(4, h - 2, w - 8, 3);
  if (o.chimney) { const cx = o.chimney; block(LIME, cx, 3, 8, 14); R(ROOF, cx - 1, 2, 10, 2); R(DARK, cx + 2, 1, 4, 1); }
  block(LIME, x, y, ww, wallH); grain(LIME, x + 1, y + 1, ww - 2, wallH - 2, 0.08, w);
  A(SHADE, 0.12, x + ww - 9, y, 9, wallH);                                            // the side turned from the sun
  R(o.band || BLUE, x, h - 8, ww, 6); R(sh(o.band || BLUE, 0.8), x, h - 8, ww, 1); A(SHADE, 0.2, x + ww - 9, h - 8, 9, 6);
  for (let i = 0; i < 5; i++) A('#8a7a5a', 0.4, x + 3 + hash(i, w, 3) * (ww - 8), y + 6 + hash(i, w, 4) * 8, 3, 1);   // bare patches in the lime
  tileRoof(p, o.roof || ROOF, 1, 12, w - 2, y - 9, 0.1);
  for (let i = 0; i < 6; i++) A(i % 2 ? '#e8a070' : '#6a7a3a', 0.45, 8 + hash(i, w, 5) * (w - 18), 15 + hash(i, w, 6) * (y - 18), 3, 1);   // moss and pale tiles
  const d = o.door || Math.floor(w / 2) - 5;
  R(sh(LIME, -1), d - 2, h - 23, 14, 21); door(d, h - 21, 10, 19, o.doorCol || '#4f7a6a');
  for (const wx of o.windows || []) { R(sh(LIME, -1.2), wx - 1, h - 22, 9, 9); R('#2a2838', wx, h - 21, 7, 7); A('#ffd58a', 0.35, wx + 1, h - 20, 5, 5); R(sh(LIME, -0.8), wx + 3, h - 21, 1, 7); R(o.shut || '#4f7a6a', wx - 4, h - 22, 3, 9); R(o.shut || '#4f7a6a', wx + 8, h - 22, 3, 9); R('#8a5a34', wx - 1, h - 13, 9, 2); for (let i = 0; i < 4; i++) R(i % 2 ? '#d6432e' : '#6a8a44', wx + i * 2, h - 15, 2, 2); }
}
export const barrel = (p, x, y) => { const { R } = p; R(OAK, x, y, 11, 13); R(sh(OAK, 1), x + 1, y + 1, 2, 11); R(sh(OAK, -1), x + 8, y, 3, 13); R('#3a3640', x, y + 3, 11, 1); R('#3a3640', x, y + 9, 11, 1); R(sh(OAK, 0.6), x + 1, y - 1, 9, 2); };
export const sack = (p, x, y, col = '#c9b48a') => { const { E, R } = p; E(col, x + 5, y + 6, 5.5, 5.5); E(sh(col, 0.8), x + 3.5, y + 4, 2.5, 2.5); R(sh(col, -1), x + 4, y, 3, 2); };
export const crate = (p, x, y, w, h) => { p.planks('#a87c4c', x, y, w, h, false); p.R(sh('#a87c4c', -1.4), x, y, 2, h); p.R(sh('#a87c4c', 0.6), x + 1, y, w - 2, 1); p.R(sh('#a87c4c', -1.4), x + w - 2, y, 2, h); };

export const PROPS = {
  k_cotA: [66, 62, p => house(p, 66, 62, { chimney: 48, windows: [12, 47], door: 28 })],
  k_cotB: [64, 60, p => house(p, 64, 60, { band: '#d9a04e', windows: [44], door: 16, doorCol: '#8a3a2a', shut: '#8a3a2a', roof: '#b8583a', chimney: 8 })],
  k_cotC: [62, 60, p => house(p, 62, 60, { band: '#b8584a', windows: [11], door: 38, doorCol: '#3f6aa8', shut: '#3f6aa8', roof: '#c86c42' })],
  k_chapel: [60, 88, p => {
    const { R, A, E, block, grain, door, cast, steps } = p;
    cast(4, 86, 54, 4);
    block(LIME, 6, 38, 48, 46); grain(LIME, 7, 39, 46, 44, 0.07, 9);
    for (let i = 0; i < 24; i++) R(i < 12 ? sh(LIME, 0.3) : LIME, 30 - i, 16 + i, i * 2, 1);                 // the gable
    for (let i = 0; i < 24; i++) { R(ROOF, 28 - i, 16 + i, 3, 2); R(sh(ROOF, -0.8), 29 + i, 16 + i, 3, 2); }
    block(LIME, 22, 5, 16, 18); E('#2a2838', 30, 13, 4, 4); R('#2a2838', 26, 13, 8, 7); R('#c08a3a', 28, 12, 4, 5); R('#e8c870', 28, 12, 1, 4); R('#c08a3a', 27, 16, 6, 2);
    R(ROOF, 21, 3, 18, 3); R('#e8b84a', 29, -1, 2, 5); R('#e8b84a', 27, 0, 6, 1);
    E('#9a8f78', 30, 44, 6, 6); E('#3f6aa8', 30, 44, 4.5, 4.5); R('#e8b84a', 29, 40, 1, 9); R('#e8b84a', 26, 44, 9, 1); R('#f4a87a', 31, 45, 2, 2);
    A(SHADE, 0.12, 44, 40, 10, 44); R('#d9a04e', 6, 78, 48, 6); R('#d9a04e', 6, 38, 3, 40); R(sh('#d9a04e', -0.8), 51, 38, 3, 40);
    E('#c8bea8', 30, 62, 9, 9); R('#c8bea8', 21, 62, 18, 20); E('#5a3a26', 30, 63, 7, 7); door(23, 62, 14, 20, '#6a4028');
    steps('#d6cdb8', 21, 82, 18, 2);
  }],
  k_mill: [58, 74, p => {
    const { R, A, E, cast, door } = p;
    cast(6, 72, 46, 5);
    for (let y = 20; y < 72; y++) { const half = 14 + (y - 20) * 0.17, x0 = Math.round(29 - half), w = Math.round(half * 2); for (let i = 0; i < w; i++) { const u = i / w, k = hash(i, y, 6); R(sh(LIME, (u < 0.3 ? 0.35 : u > 0.82 ? -1.3 : u > 0.62 ? -0.6 : 0) + (k > 0.94 ? -0.5 : 0)), x0 + i, y, 1, 1); } }
    for (let y = 64; y < 72; y++) { const half = 14 + (y - 20) * 0.17; R(y === 64 ? sh(BLUE, 0.8) : BLUE, Math.round(29 - half), y, Math.round(half * 2), 1); A(SHADE, 0.25, 44, y, Math.round(half) - 15, 1); }
    for (let j = 0; j < 17; j++) { const half = 1 + j * 1.02; for (let i = -Math.round(half); i < half; i++) R(sh('#6a4a36', (i < 0 ? 0.6 : -0.6) + (hash(i, j, 8) - 0.5)), 29 + i, 4 + j, 1, 1); }
    A(SHADE, 0.3, 14, 21, 30, 3); R('#2a2838', 26, 34, 6, 8); A('#ffd58a', 0.4, 27, 35, 4, 6); R('#8a5a34', 25, 42, 8, 1);
    door(24, 53, 11, 19, '#4f7a6a'); E('#a89a82', 8, 69, 6, 4); E('#c8bea8', 7, 68, 3, 2);
  }],
  k_sails: [84, 84, p => {
    const { R, c } = p;
    for (let a = 0; a < 4; a++) {
      const X = (u, v) => [[u, v], [-v, u], [-u, -v], [v, -u]][a];
      for (let u = 4; u < 40; u++) { const [x, y] = X(u, 0); R('#5a3a26', 42 + x, 42 + y, 2, 2); }
      for (let u = 13; u < 39; u++) for (let v = 2; v < 12; v++) { const [x, y] = X(u, v), rib = u % 6 === 0 || v === 11; R(rib ? '#8a6a48' : hash(u, v, a) > 0.85 ? '#d8c8a4' : u % 6 === 1 ? '#fbf4e0' : '#efe3c4', 42 + x, 42 + y, 1, 1); }
    }
    p.E('#5a3a26', 42.5, 42.5, 4, 4); p.E('#a8784a', 41.5, 41.5, 2, 2);
  }],
  k_pine: [60, 66, p => {
    const { R, cast } = p;
    cast(16, 64, 26, 4);
    for (let y = 22; y < 64; y++) { const bend = Math.round(Math.sin(y / 15) * 2); R('#6a4632', 28 + bend, y, 5, 1); R('#94684a', 28 + bend, y, 2, 1); R('#452a1e', 32 + bend, y, 1, 1); if (hash(y, 1, 2) > 0.7) R('#452a1e', 29 + bend, y, 2, 1); }
    for (let i = 0; i < 12; i++) { R('#6a4632', 30 - i, 34 - i, 2, 2); R('#553626', 31 + i, 37 - i, 2, 2); }
    leaves(R, [[30, 24, 27, 9], [15, 19, 14, 9], [44, 20, 14, 9], [30, 14, 19, 11], [22, 12, 10, 7]], PINE, 3);
  }],
  k_olive: [44, 44, p => {
    const { R, cast } = p;
    cast(10, 42, 22, 3);
    for (let y = 24; y < 42; y++) { const w = 4 + (y > 37 ? 3 : 0); R('#6a5a4a', 20 - (y > 37 ? 1 : 0), y, w, 1); R('#968470', 20, y, 1, 1); R('#3e342c', 23, y, 1, 1); }
    leaves(R, [[22, 24, 17, 8], [12, 19, 10, 8], [32, 18, 10, 9], [22, 12, 13, 9]], OLIVE, 5);
    for (let i = 0; i < 9; i++) R('#3a3450', 8 + hash(i, 2, 6) * 28, 12 + hash(i, 3, 6) * 16, 1, 2);
  }],
  k_cyp: [18, 52, p => { const { R, cast } = p; cast(3, 50, 11, 3); R('#5a3a26', 8, 44, 3, 6); leaves(R, [[9, 36, 7, 11], [9, 26, 6.5, 12], [9, 15, 4.5, 12]], CYP, 7); }],
  k_bush: [26, 17, p => { p.cast(3, 15, 18, 3); leaves(p.R, [[8, 9, 7, 6], [17, 10, 7, 5], [13, 7, 7, 5]], SHRUB, 9); for (let i = 0; i < 6; i++) p.R('#e8b84a', 4 + hash(i, 4, 9) * 17, 4 + hash(i, 5, 9) * 8, 1, 1); }],
  k_racks: [58, 36, p => {   // nets and split fish drying
    const { R, A, cast } = p;
    cast(3, 34, 50, 3);
    for (const x of [4, 28, 52]) { R(DARK, x, 6, 2, 28); R(OAK, x, 6, 1, 28); }
    R(OAK, 2, 7, 54, 2); R(DARK, 2, 9, 54, 1);
    for (let x = 6; x < 28; x++) for (let y = 9; y < 26 + Math.sin(x / 4) * 4; y++) if ((x + y) % 4 === 0 || (x - y + 40) % 4 === 0) R('#6a5a42', x, y, 1, 1); else A('#c9b48a', 0.4, x, y, 1, 1);
    for (let i = 0; i < 6; i++) { const x = 31 + i * 4; R('#a8b8c4', x, 10, 2, 9); R('#e4ecf0', x, 10, 1, 8); R('#7a8a98', x, 19, 3, 1); }
  }],
  k_upboat: [50, 24, p => {   // a boat turned over to be tarred
    const { R, cast } = p;
    cast(4, 22, 42, 3);
    for (let y = 0; y < 15; y++) { const half = Math.round(22 * Math.sqrt(1 - (1 - y / 15) ** 2 * 0.92)); for (let x = -half; x < half; x++) R(sh('#3f7a8a', (y < 4 ? 0.8 : y > 10 ? -0.8 : 0) + (y % 4 === 3 ? -0.9 : 0) + (x > half * 0.6 ? -0.5 : 0)), 24 + x, 5 + y, 1, 1); }
    R('#efe3c4', 5, 18, 38, 1); R(DARK, 8, 4, 32, 1); R('#a87848', 9, 3, 30, 1);
  }],
  k_skiff: [44, 44, p => {   // a small boat under sail
    const { R, E, A } = p;
    E('#e8f8fa', 22, 40, 20, 2.5, 0.5); hull(p, 3, 32, 38, 8, '#b8584a', { bow: 0.9, trim: '#efe3c4' });
    R(DARK, 21, 3, 2, 30); for (let j = 0; j < 25; j++) { const w = Math.round(3 + j * 0.62); R(j % 6 === 5 ? '#d8c8a4' : '#f4e8cc', 24, 5 + j, w, 1); R('#cdb98e', 23 + w, 5 + j, 1, 1); }
    R('#eca97c', 11, 27, 3, 3); R('#3f6fa8', 10, 30, 5, 3); A('#ffffff', 0.5, 5, 41, 8, 1);
  }],
  k_galley: [92, 40, p => {   // the old galley: low, long, rowed, falling apart
    const { R, A, cast } = p;
    cast(4, 38, 82, 4);
    for (let y = 0; y < 14; y++) { const x0 = 3 + Math.round(y * y * 0.05), x1 = 88 - Math.round(y * 1.5); for (let x = x0; x < x1; x++) { const gone = (x > 48 && x < 64 && y < 8 + noise(x, y, 4, 3) * 5) || hash(x >> 2, y >> 1, 4) > 0.95; R(gone ? (x % 7 < 2 ? '#8a7560' : '#2a2028') : sh('#8c7a66', (y < 3 ? 0.8 : y > 9 ? -0.9 : 0) + (y % 4 === 3 ? -0.8 : 0) + (hash(x, y, 5) - 0.5) * 0.7), x, 22 + y, 1, 1); } }
    for (const x of [12, 21, 30, 39, 70, 77]) R('#2a2028', x, 27, 3, 2);
    for (let i = 0; i < 17; i++) { R('#b09a7c', 14 + i, 29 + Math.floor(i * 0.5), 1, 1); R('#b09a7c', 32 + i, 29 + Math.floor(i * 0.5), 1, 1); }
    for (let i = 0; i < 5; i++) { R('#6f5e4e', 50 + i * 4, 10 + i, 2, 13); R('#a48e74', 50 + i * 4, 10 + i, 1, 12); }
    R('#6f5e4e', 26, 2, 3, 21); R('#a48e74', 26, 2, 1, 20); A('#d8c8a4', 0.9, 29, 5, 9, 7); A('#d8c8a4', 0.9, 29, 12, 5, 4);
    A('#6a8a44', 0.7, 8, 32, 14, 2); A('#6a8a44', 0.7, 60, 33, 10, 2);
  }],
  k_cart: [54, 34, p => {   // an ox cart loaded for the ships
    const { R, E, cast } = p;
    cast(4, 32, 44, 3); barrel(p, 10, 4); barrel(p, 22, 4); sack(p, 34, 6);
    p.planks('#9a6a3a', 6, 16, 40, 8, false); R(DARK, 6, 24, 40, 2); for (let x = 8; x < 46; x += 9) R(OAK, x, 12, 2, 6);
    for (const x of [15, 36]) { E(DARK, x, 26, 6.5, 6.5); E('#a87848', x, 26, 5, 5); R(DARK, x - 5, 25, 10, 1); R(DARK, x, 21, 1, 10); E('#4a2e1c', x, 26, 1.5, 1.5); }
    R(OAK, 46, 22, 7, 2);
  }],
  k_cargo: [46, 30, p => { p.cast(2, 28, 40, 3); crate(p, 3, 12, 16, 16); crate(p, 6, 1, 13, 11); barrel(p, 20, 15); barrel(p, 31, 14); p.R('#c9b48a', 21, 11, 9, 3); p.R('#8a7448', 22, 12, 7, 1); }],
  k_south: [44, 28, p => {   // pepper sacks and a chest
    const { R, E } = p; p.cast(2, 26, 38, 3);
    sack(p, 2, 14, '#b89a6a'); sack(p, 12, 13, '#c9b48a'); E('#2e2428', 17, 14, 4, 2); sack(p, 7, 5, '#b08c5c');
    R('#6a3a26', 25, 12, 17, 14); R(sh('#6a3a26', 0.9), 25, 12, 17, 2); R('#c08a3a', 25, 17, 17, 1); R('#c08a3a', 32, 16, 3, 4); R('#c08a3a', 25, 12, 1, 14); R('#8a6026', 41, 12, 1, 14);
  }],
  k_timber: [48, 24, p => { const { R, E } = p; p.cast(2, 22, 42, 3); for (const [x, y] of [[2, 15], [2, 8], [5, 1]]) { R('#a87848', x + 3, y, 36, 6); R(sh('#a87848', 0.9), x + 3, y, 36, 1); R(sh('#a87848', -0.9), x + 3, y + 5, 36, 1); for (let i = 0; i < 5; i++) R(sh('#a87848', -0.6), x + 7 + i * 7, y + 2 + (i % 2), 4, 1); E('#d8b07c', x + 3, y + 3, 3, 3); E('#a87848', x + 3, y + 3, 1.2, 1.2); } }],
  k_saw: [42, 22, p => { const { R } = p; p.cast(3, 20, 34, 3); for (const x of [8, 30]) { for (let i = 0; i < 10; i++) { R(DARK, x - i / 2, 10 + i, 2, 1); R(OAK, x + 2 + i / 2, 10 + i, 2, 1); } } R('#c9a06c', 1, 7, 39, 4); R('#e4c290', 1, 7, 39, 1); R('#94683f', 1, 10, 39, 1); for (let i = 0; i < 9; i++) R('#ecd0a0', 13 + hash(i, 1, 1) * 15, 17 + hash(i, 2, 1) * 4, 2, 1); }],
  k_tar: [26, 28, p => { const { R, E } = p; p.cast(3, 26, 18, 3); for (let i = 0; i < 4; i++) R(i % 2 ? '#6a4632' : '#4a2e1c', 5 + i * 4, 22, 5, 3); E('#e8702a', 13, 21, 6, 3); E('#ffd060', 13, 21, 3, 2); E('#2e2a34', 13, 13, 8.5, 7); E('#4e4a58', 10, 11, 3, 3); R('#1a161e', 5, 7, 16, 3); R('#5e5a68', 5, 6, 16, 1); }],
  k_well: [30, 42, p => {
    const { R, E } = p; p.cast(3, 40, 22, 3);
    R(DARK, 4, 12, 2, 20); R(DARK, 24, 12, 2, 20); R(OAK, 5, 17, 20, 2); R('#c9b48a', 14, 19, 1, 8); R(OAK, 12, 26, 5, 5); R('#3a3640', 12, 28, 5, 1);
    tileRoof(p, ROOF, 1, 3, 28, 9, 0.2); E('#8b806c', 15, 31, 12, 4); E('#1e2838', 15, 31, 9, 2.6);
    for (let i = 0; i < 24; i++) { const e = Math.abs(i - 12) > 9 ? 2 : 0; R(sh(ROCK, (i < 9 ? 0.8 : i > 17 ? -0.7 : 0.2) + (i % 6 === 5 ? -1 : 0)), 3 + i, 32, 1, 8 - e); R(sh(ROCK, -0.9), 3 + i, 36, 1, 1); }
  }],
  k_oven: [34, 32, p => { const { R, A, E } = p; p.cast(3, 30, 26, 3); E(LIME, 16, 17, 14, 13); R(LIME, 2, 17, 28, 13); for (let i = 0; i < 8; i++) A(SHADE, 0.08, 22 + i, 6 + i, 8 - i, 24 - i); R('#9a8f78', 2, 27, 28, 3); E('#3a2028', 15, 21, 6, 6); R('#3a2028', 9, 21, 12, 6); R('#e8702a', 11, 24, 8, 3); R('#ffd060', 13, 24, 3, 2); R(LIME, 22, 1, 5, 8); R(ROOF, 21, 0, 7, 2); }],
  k_table: [40, 30, p => {   // charts weighed down in the wind
    const { R, E } = p; p.cast(3, 28, 32, 3); for (const x of [4, 33]) { R(DARK, x, 16, 3, 12); R(OAK, x, 16, 1, 12); }
    R('#9a6a3a', 1, 8, 38, 9); R('#b98650', 1, 8, 38, 1); R('#6b4630', 1, 16, 38, 2); R('#efe2bc', 5, 5, 24, 10); R('#d2bf8e', 5, 14, 24, 1); R('#7ab0b8', 5, 5, 11, 9);
    for (let i = 0; i < 9; i++) R('#8a6a3a', 15 + Math.round(noise(i, 1, 2, 3) * 4), 5 + i, 1, 1); R('#b8312a', 8, 8, 5, 1); R('#b8312a', 10, 6, 1, 5); R('#c8bea8', 4, 4, 3, 3); R('#c8bea8', 27, 12, 3, 3); E('#c08a3a', 33, 9, 3, 3); E('#f4e8a8', 33, 9, 1.5, 1.5);
  }],
  k_basket: [18, 15, p => { const { R, E } = p; p.cast(2, 13, 13, 2); for (let y = 5; y < 13; y++) for (let x = 2; x < 15; x++) R(sh('#b8894e', ((x + y) % 3 ? 0.2 : -0.9) + (x > 11 ? -0.6 : 0)), x, y, 1, 1); for (let i = 0; i < 4; i++) { E(i % 2 ? '#a8b8c4' : '#8a9cac', 4 + i * 3, 4, 2.2, 2); R('#eef4f6', 3 + i * 3, 3, 1, 1); } }],
  k_hen: [12, 11, p => { const { R, E } = p; E('#b8703a', 5, 6, 4, 3); E('#d8925a', 4, 5, 2, 1.5); R('#b8703a', 8, 2, 2, 4); R('#d6432e', 8, 1, 2, 1); R('#e8b84a', 10, 3, 1, 1); R('#7a4022', 1, 3, 2, 3); R('#e8b84a', 5, 9, 1, 1); }],
  k_hen_w: [12, 11, p => { const { R, E } = p; E('#b8703a', 5, 6, 4, 3); E('#d8925a', 4, 5, 2, 1.5); R('#b8703a', 8, 6, 3, 2); R('#d6432e', 9, 5, 2, 1); R('#e8b84a', 11, 8, 1, 1); R('#7a4022', 1, 2, 2, 3); R('#e8b84a', 4, 9, 1, 1); }],
};
// two frames of washing in the wind
[0, 1].forEach(f => { PROPS['k_wash' + (f ? '_w' : '')] = [66, 32, p => {
  const { R } = p; p.cast(3, 30, 58, 2); for (const x of [3, 61]) { R(DARK, x, 3, 2, 27); R(OAK, x, 3, 1, 27); } for (let x = 4; x < 62; x++) R('#d8c8a4', x, 5 + Math.round(Math.sin((x - 4) / 57 * Math.PI) * 2), 1, 1);
  for (const [x, w, h, col] of [[8, 13, 15, '#f4efe2'], [23, 9, 11, '#d6705a'], [34, 12, 16, '#e8dcc0'], [48, 10, 12, '#5a86b8']]) for (let j = 0; j < h; j++) { const s = Math.round(Math.sin(j / 4 + f * 2.4 + x) * j / h * 2.4); for (let i = 0; i < w; i++) R(sh(col, i % 5 === 4 ? -0.6 : i % 5 === 1 ? 0.5 : j > h - 3 ? -0.5 : 0), x + i + s, 7 + j, 1, 1); }
}]; });
// lean animals, two steps each, looking right
[0, 1].forEach(f => {
  PROPS['k_ox' + (f ? '_w' : '')] = [50, 28, p => {   // the ox and its plough
    const { R, E } = p, co = '#a8683c'; p.cast(16, 26, 28, 2);
    for (const [x, d] of [[22, f], [26, -f], [36, -f], [39, f]]) { R(sh(co, -0.8), x + d, 17, 2, 8); R('#3a2a22', x + d, 24, 2, 2); }
    E(co, 31, 13, 10.5, 4.6); E(sh(co, 0.8), 28, 11, 7, 2); R(co, 38, 7, 5, 7); E(co, 44, 8, 3.6, 2.8); R(sh(co, -1), 46, 9, 2, 2); R('#f4ead0', 42, 3, 1, 3); R('#f4ead0', 45, 3, 1, 3); R('#1a1018', 44, 7, 1, 1); R(sh(co, -1), 20, 11, 1, 8);
    R('#6b4630', 37, 7, 3, 2); for (let i = 0; i < 18; i++) R('#6b4630', 20 - i, 15 + Math.floor(i / 5), 1, 1); R('#6b4630', 3, 11, 2, 9); R('#8a94a0', 5, 20, 7, 3); R('#5a6470', 4, 22, 7, 2);
  }];
  PROPS['k_sheep' + (f ? '_w' : '')] = [22, 16, p => { const { R } = p; p.cast(3, 14, 14, 2); for (const [x, d] of [[6, f], [8, -f], [13, -f], [15, f]]) R('#4a3a32', x + d, 11, 1, 4); leaves(R, [[7, 8, 4.5, 4], [12, 8, 4.5, 4], [10, 6, 5, 3.6]], ['#a8987e', '#c8baa0', '#e2d8c2', '#f4eee0'], 4); R('#4a3a32', 16, 5, 4, 4); R('#6a5648', 16, 5, 3, 1); R('#120a18', 18, 6, 1, 1); }];
});

const netItem = (P, E) => { E('#b8a47a', 1.5, 23, 3, 3.5); P('#7a6846', 0, 21, 1, 4, true); P('#7a6846', 2, 22, 1, 3, true); };
const load = (P, E, o, back, k) => { E(k.hair, 11.5, 7.5, 6, 4.5, false, 9); E('#c9b48a', 13.5, 2.5, 8, 4); P('#a08a5c', 13, 0, 1, 6, true); k.locks(); };
const jar = (P, E) => { E('#c0623a', 1.5, 20, 3, 4); P('#e08a5a', 0, 18, 1, 3, true); P('#8a3a22', 0, 15, 4, 1, true); };
export const PEOPLE_AT_WORK = {
  k_fisher: { skin: 'tan', tunic: '#e4d8bc', legs: '#4a6a8a', hat: 'band', hatCol: '#b8312a', hair: '#2a1c18', beard: '#2a1c18', item: netItem },
  k_porter: { skin: 'tan', tunic: '#b88a5a', legs: '#5a4630', hat: load, hair: '#3a2a22' },
  k_woman: { skin: 'tan', robe: '#5a7a9a', top: '#f1ece0', hat: 'scarf', hatCol: '#d9a04e', item: jar },
  k_baker: { skin: 'fair', robe: '#a85a4a', top: '#f1ece0', hat: 'scarf', hatCol: '#f1ece0', item: 'tray' },
  k_plough: { skin: 'tan', tunic: '#8a9a5a', legs: '#6a4a36', hat: 'brim', hatCol: '#d8b86a', moustache: '#3a2a22' },
  k_wright: { skin: 'brown', tunic: '#c8a878', legs: '#4a5a6a', hat: 'band', hatCol: '#efe3c4', hair: '#2a1c18', item: 'hammer' },
  k_priest: { skin: 'fair', robe: '#3a3440', hat: 'bald', collar: '#f1ece0', item: 'book' },
  k_kid: { skin: 'tan', tunic: '#d6705a', legs: '#5a4630', hair: '#4a2e1c', kid: 1 },
};

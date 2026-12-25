// The buildings of chapter 26, Europe after 1945, drawn with core/facade.js. They stand in for the older, flatter
// pictures under the same c26_ names, so the map does not change.
//   Berlin 1948   the airport with its glass cab, a coal and flour depot, patched apartment houses
//   The boom      new flats with balconies, a clinic, the Common Market hall, a cafe, a shop full of new things
//   Protest       the university, a television shop, a record shop
//   East          grey panel blocks, a state factory, bare state shops, watch towers
//   Moscow        a church with coloured onion domes, the red granite tomb
import { tree } from '../ch17/goods.js';
import { brick, ashlar, plaster, rubble, wood, plain, round, tones } from '../../core/facade.js';
import { hash, noise, step } from '../../core/land.js';
import { make, line, sack, dark, glow, awning, cloth, heap, bulb } from '../ch15/buildings.js';
import { slate, gable, stack, dormer, crenel } from '../ch11/buildings.js';
import { stairs, rail, pediment, flag, face } from '../ch18/buildings.js';
import { house } from '../ch22/buildings.js';

const WHITE = '#f4f1e6', CREAM = '#f4ead2', RED = '#b8322e', GOLD = '#e4b048', STEEL = '#8c96a0', INKY = '#2e2c3a', SNOW = '#eef4fa';
// ---- tools shared with chapters 27 and 30
const FONT = { A: '010101111101101', B: '110101110101110', C: '011100100100011', D: '110101101101110', E: '111100110100111', F: '111100110100100', I: '111010010010111', K: '101101110101101', N: '101111111111101', O: '010101101101010', R: '110101110101101', T: '111010010010010', V: '101101101101010', L: '100100100100111', S: '011100010001110', U: '101101101101111', Y: '101101010010010', M: '101111111101101', 1: '010110010010111', 0: '111101101101111' };
export const text = (b, str, x, y, z, hex, s = 1) => [...str].forEach((ch, k) => [...(FONT[ch] || '')].forEach((on, n) => { if (on === '1') b.box(x + (k * 4 + n % 3) * s, y + Math.floor(n / 3) * s, s, s, z, tones(hex)[3]); }));
// a wide pane: the sky slides across it, thin bars stand in front, warm light behind when lit
export const pane = (b, x, y, w, h, o = {}) => {
  const z = o.z || 0, f = o.frame || '#d8d4c8', cw = o.cw || 9, rh = o.rh || 99, t = tones(o.hex || '#6f97ac'), l = tones('#f0b860');
  b.box(x - 1, y - 1, w + 2, h + 2, z + 1.5, plain(f, 0.6));
  b.box(x, y, w, h, z - 3, (X, Y, i, j) => { const c = Math.floor(i / cw), r = Math.floor(j / rh), on = o.lit === true || (o.lit && hash(c + x, r + y, 7) < o.lit), k = (i + j) % 17; return on ? step(l, 0.45 + j / h * 0.4, X, Y) : k < 3 ? t[4] : k < 5 ? t[3] : step(t, 0.62 - j / h * 0.5, X, Y); }, o.lit === true);
  for (let i = cw; i < w - 2; i += cw) b.box(x + i, y, 1, h, z, plain(f, 0.7)); for (let j = rh; j < h - 2; j += rh) b.box(x, y + j, w, 1, z, plain(f, 0.6)); if (o.sill !== false) b.box(x - 2, y + h + 1, w + 4, 2, z + 3, plain(f, 0.8));
};
// prefabricated concrete: big slabs, dark joints, streaks of rain and soot
export const panel = (hex, w = 16, h = 14, dirt = 0.3) => (X, Y, i, j) => { const t = tones(hex), a = i % w, d = j % h, c = Math.floor(i / w), r = Math.floor(j / h); if (a === w - 1 || d === h - 1) return t[0]; const drip = hash(X >> 1, 3, 5) < 0.3 ? (d / h) * dirt : 0; return step(t, 0.56 + (hash(c, r, 6) - 0.5) * 0.24 + (d === 0 || a === 0 ? 0.14 : 0) - drip + (noise(X, Y, 11, 4) - 0.5) * 0.3, X, Y); };
export const tin = (hex, w = 5) => (X, Y, i, j, W, H) => { const t = tones(hex), a = i % w; return noise(X, Y, 9, 3) > 0.74 ? step(tones('#9a5c3a'), 0.3 + a / w * 0.4, X, Y) : step(t, [0.95, 0.7, 0.5, 0.3, 0.12][a % 5] + 0.1 - j / H * 0.14, X, Y); };
const snow = (b, x, y, w, z) => { b.fill(x, y, w, 4, z, (X, Y, i, j) => tones(SNOW)[j < 2 ? 4 : 2], (i, j) => j < 2 + hash(i >> 1, x, 2) * 2.6 && !(j === 0 && (i < 1 || i > w - 2))); };
const plinth = (b, x, F, w, hex = '#8c867e', h = 5, z = 2) => b.box(x, F - h, w, h, z, ashlar(hex, 11, 5));
const bar3 = (a, c, d, up) => (i, j, l) => tones([a, c, d][Math.min(2, Math.floor(up ? i / l * 3 : j / 2.7))])[3];

// ---------------------------------------------------------------- Berlin, 1948
const terminal = make(176, 112, (b, F) => {   // the airport: long wings, a tower with a glass cab
  const m = ashlar('#c8bca4', 14, 7), T = '#e8dfc8';
  b.box(8, 48, 160, F - 48, 0, m); b.box(4, 43, 168, 5, 7, plain(T, 0.7)); b.box(8, 48, 160, 2, 2, plain('#8a8070', 0.4));
  for (let k = 0; k < 10; k++) { const x = 14 + k * 16; if (x > 64 && x < 108) continue; b.win(x, 55, 8, 17, { frame: T, panes: WHITE, lit: k === 2 || k === 8 }); b.win(x, 82, 8, 13, { frame: T, panes: WHITE, lit: hash(k, 2) < 0.4 }); b.box(x + 11, 50, 3, F - 56, 2.5, plain(T, 0.55)); }
  b.box(68, 22, 40, F - 22, 6, m); for (const x of [68, 105]) b.box(x, 26, 3, F - 26, 8, plain(T, 0.65)); for (const y of [34, 48]) for (const x of [75, 85, 95]) b.win(x, y, 6, 9, { frame: T, z: 6 });
  b.box(62, 6, 52, 16, 10, plain('#4a5868', 0.6)); pane(b, 65, 8, 46, 9, { z: 11, cw: 8, frame: '#c8d0d4', hex: '#6aa8c0', sill: false }); b.box(60, 3, 56, 4, 14, plain('#d8d0bc', 0.8)); b.box(62, 20, 52, 3, 13, plain('#d8d0bc', 0.6)); b.box(87, -1, 1, 5, 14, '#3a3a48'); b.ball(82, 2, 4, 2, 13, '#c8ccd0');
  face(b, 88, 69, 5, 9); b.box(72, 78, 32, 4, 15, plain('#5a6470', 0.8)); for (const x of [74, 100]) b.box(x, 82, 2, F - 84, 13, round('#7a848c')); b.box(78, 84, 20, F - 84, 3, plain(T, 0.6)); pane(b, 80, 86, 16, F - 87, { z: 4, cw: 8, lit: true, frame: '#5a4a40', sill: false }); stairs(b, 88, F, 26, 2, '#b8b0a0', 11); plinth(b, 8, F, 58); plinth(b, 110, F, 58);
});
const depot = make(120, 80, (b, F) => {   // flour in sacks, coal in heaps
  const m = brick('#96604a', 7, 4); b.box(8, 32, 104, F - 32, 0, m); for (const x of [8, 40, 74, 108]) b.box(x - (x > 100 ? 1 : 0), 32, 5, F - 32, 3, brick('#a87056', 5, 4)); b.roof(3, 12, 114, 18, '#62606e', { peak: 0.06, mat: slate('#62606e'), z: 10 });
  for (const x of [30, 82]) { b.box(x, 8, 12, 8, 13, wood('#6a5444', 3)); b.roof(x - 2, 4, 16, 5, '#62606e', { peak: 0.2, z: 15, mat: slate('#62606e'), noRafters: 1 }); }
  [15, 47, 81].forEach((x, k) => { const w = 23; b.box(x - 2, 38, w + 4, 4, 5, plain('#c8b498', 0.6)); b.box(x, 42, w, F - 42, -5, dark); b.box(x + w - 1, 42, 5, F - 44, 5, wood('#5a7060', 3)); b.box(x - 4, 42, 4, F - 44, 5, wood('#5a7060', 3)); if (k === 1) { heap(b, x + 11.5, F, 11, '#5e5c70', 1); for (let q = 0; q < 9; q++) b.box(x + 4 + q * 1.9, F - 3 - (q * 5) % 7, 2, 1, 2.4, '#a4a8bc'); } else for (let r = 0; r < 3; r++) for (let q = 0; q < 3 - (r > 1 ? 1 : 0); q++) b.ball(x + 5 + q * 7 + r, F - 4 - r * 6, 4, 3.6, 1 + r, '#e0d0aa'); });
  b.box(4, F - 3, 112, 3, 6, plain('#a09080', 0.6)); b.lantern(38, 34); b.lantern(72, 34);
});
// apartment houses, one corner filled in with fresh brick after the bombs
const flat = (w, wall, tile, s, chim) => make(w, 86, (b, F) => {
  const m = plaster(wall, { worn: 0.3, seed: s, under: brick('#a8644c', 6, 4) }), T = '#e4d8bc', fresh = brick('#c0745a', 6, 4); b.box(6, 21, w - 12, F - 21, 0, m); b.fill(w - 34, 25, 28, 28, 0.6, fresh, (i, j) => i + j > 5 + hash(i >> 2, j >> 2, s) * 9);
  for (const c of chim) stack(b, c, 3, 9, 12, 5, brick('#a05c48', 5, 3), '#8a7c70', 2); b.roof(2, 6, w - 4, 14, tile, { peak: 0.12, z: 10, mat: slate(tile, 5, 4) }); for (let x = 24; x < w - 20; x += 32) dormer(b, x, 9, 11, 10, 13, plain(T, 0.6), tile, { frame: T, lit: x > 40 });
  const n = Math.floor((w - 14) / 16), g = (w - 14) / n; for (let r = 0; r < 3; r++) { const y = 27 + r * 18; if (r) b.box(6, y - 6, w - 12, 2, 2.5, plain(T, 0.55)); for (let k = 0; k < n; k++) { const x = Math.round(7 + g * (k + 0.5) - 4); if (r === 2 && Math.abs(x + 4 - w / 2) < 14) continue; if (hash(k, r, s + 4) < 0.16) { b.win(x, y, 8, 11, { frame: T }); b.box(x - 1, y, 10, 11, 1, wood('#8a6a4c', 3, false)); } else b.win(x, y, 8, 11, { frame: T, panes: WHITE, lit: hash(k, r, s) < 0.4, box: r === 1 && k === 1 ? '#d8607a' : null }); } }
  b.door(w / 2 - 6, F - 23, 12, 21, { frame: T, col: '#5a6a58', d: 3, z: 1 }); stairs(b, w / 2, F, 17, 2, '#b8b0a0', 8); plinth(b, 6, F, w / 2 - 17); plinth(b, w / 2 + 11, F, w / 2 - 17); b.box(w - 9, 22, 2, F - 25, 3, round('#6a6c74')); 
});
const hangar = make(88, 74, (b, F) => {   // a curved iron roof over sliding doors
  const arc = (i, j, r, h) => Math.hypot((i + 0.5 - r) / r, 1 - j / h) <= 1; b.fill(3, 8, 82, F - 8, 5, tin('#8a96a0'), (i, j) => j >= 34 || arc(i, j, 41, 34)); b.fill(9, 15, 70, F - 15, 7, plain('#b8c0c4', 0.6), (i, j) => j >= 29 || arc(i, j, 35, 29)); b.fill(12, 19, 64, F - 19, -4, dark, (i, j) => j >= 26 || arc(i, j, 32, 26));
  for (const x of [12, 56]) b.fill(x, 28, 20, F - 28, 2, tin('#5e7480', 4), (i, j) => x < 40 ? j + i > 5 : j - i > -14); b.box(12, 26, 64, 2, 5, plain('#4a525c', 0.7));
  b.fill(32, F - 30, 24, 20, -1, round('#c4ccd2'), (i, j) => Math.hypot((i - 11.5) / 12, (j - 10) / 10) <= 1); b.ball(44, F - 20, 4, 4, 1, '#5a6470'); b.box(43, F - 32, 2, 24, 2, '#3a3c48'); b.box(26, F - 14, 36, 3, 0, plain('#a8b2ba', 0.7)); for (const x of [36, 50]) b.box(x, F - 9, 3, 9, 1, '#2e2e38'); b.box(3, F - 4, 9, 4, 8, ashlar('#9a948a', 6, 4)); b.box(76, F - 4, 9, 4, 8, ashlar('#9a948a', 6, 4));
});

// ---------------------------------------------------------------- the ruins
const church = make(88, 80, (b, F) => {   // a bombed church: the tower snapped, the nave open to the sky
  const m = ashlar('#a89c88', 10, 6), rag = (h, s) => (i, j) => j > h * noise(i, s, 7, s) + (hash(i >> 1, s) * 3); b.fill(3, 22, 30, F - 22, 0, m, rag(22, 3)); b.fill(54, 24, 31, F - 24, 0, m, rag(26, 8)); b.fill(27, 2, 34, F - 2, 4, m, rag(18, 5)); b.quoins(27, 24, F - 28, '#c8bca4'); b.quoins(61, 24, F - 28, '#c8bca4', 1);
  for (const x of [10, 68]) { b.arch(x, 44, 12, 22, 2, plain('#c8bca4', 0.6)); b.arch(x + 2, 46, 8, 19, -5, (X, Y, i, j) => step(tones('#7a86a0'), 0.8 - j / 30, X, Y)); b.box(x + 5, 47, 1, 18, -2, plain('#c8bca4', 0.5)); }
  b.arch(37, 16, 14, 18, 6, plain('#c8bca4', 0.6)); b.arch(39, 18, 10, 16, -4, dark); b.box(27, 38, 34, 3, 7, plain('#c8bca4', 0.65)); for (const [x, y] of [[31, 46], [54, 31], [8, 36]]) b.fill(x, y, 6, 5, 4.4, plain('#4a4048', 0.4), (i, j) => Math.hypot(i - 2.5, j - 2) < 2.6);
  b.door(37, F - 28, 14, 26, { frame: '#d4c8ae', col: '#6a4634', d: 4, z: 4 }); stairs(b, 44, F, 22, 3, '#b4aa98', 12); for (const [x, r] of [[8, 8], [22, 5], [66, 9], [79, 7]]) b.fill(x - r, F - r, r * 2, r, 9, rubble('#968a7a', 5), (i, j) => Math.hypot(i + 0.5 - r, r - j) <= r); line(b, 60, F - 4, 76, F - 14, 12, '#5a4030', 2); line(b, 10, 30, 28, 26, 2, '#5a4030', 2);
});

// ---------------------------------------------------------------- the boom years
const newflats = make(144, 96, (b, F) => {   // state housing: light, clean, a balcony for everyone
  const m = plaster('#ecdcc0', { worn: 0.02, seed: 4 }), P = ['#78a8a4', '#d88a6a', '#e0b85c']; b.box(6, 10, 132, F - 10, 0, m); b.box(2, 6, 140, 4, 8, plain(WHITE, 0.8)); b.box(60, 2, 24, 5, 4, plain('#c8b8a0', 0.6)); for (const x of [16, 122]) { b.box(x, 1, 1, 6, 5, INKY); b.box(x - 3, 2, 7, 1, 5, INKY); }
  b.box(62, 10, 20, F - 10, 4, plain('#d8e4dc', 0.6)); pane(b, 65, 14, 14, F - 42, { z: 4, cw: 7, rh: 9, lit: 0.3, frame: '#8a9c9c', sill: false });
  for (let r = 0; r < 4; r++) { const y = 14 + r * 19; for (let k = 0; k < 6; k++) { const x = (k < 3 ? 8 : 84) + (k % 3) * 18; b.win(x + 3, y, 11, 13, { frame: WHITE, panes: WHITE, lit: hash(k, r, 4) < 0.3 }); b.box(x + 1, y + 13, 15, 2, 9, plain(WHITE, 0.8)); b.box(x + 1, y + 7, 15, 6, 8, plain(P[(k + r) % 3], 0.7)); if ((k * 3 + r) % 5 === 0) b.leaf(x + 3, y + 3, 11, 5, '#e85a6a'); if ((k + r * 2) % 7 === 3) for (let q = 0; q < 3; q++) b.box(x + 3 + q * 4, y + 3, 3, 5, 9, tones(['#f4f0e4', '#d85a5a', '#5a8ac0'][q])[3]); } }
  b.box(56, F - 23, 32, 3, 13, plain('#e0826a', 0.8)); b.box(64, F - 20, 16, 18, 2, plain(WHITE, 0.6)); pane(b, 66, F - 18, 12, 16, { cw: 6, z: 3, lit: true, frame: '#4a6a7a', sill: false }); stairs(b, 72, F, 20, 2, '#c8c0b0', 11); for (const x of [8, 90]) b.leaf(x, F - 7, 44, 8, x > 50 ? '#f0c850' : '#e87a8a');
});
const clinic = make(112, 96, (b, F) => {   // the health clinic, white and bright
  const m = panel('#f0ebe0', 20, 15, 0.12); b.box(6, 18, 100, F - 18, 0, m); b.box(2, 13, 108, 5, 8, plain('#ffffff', 0.8)); b.box(40, 8, 32, F - 8, 5, plain('#fbf8f0', 0.65)); b.box(37, 5, 38, 4, 11, plain('#ffffff', 0.85));
  b.box(48, 13, 16, 16, 7, plain('#ffffff', 0.9)); b.box(54, 15, 4, 12, 8.5, plain('#d03038', 0.7)); b.box(50, 19, 12, 4, 8.5, plain('#d03038', 0.7));
  for (let r = 0; r < 2; r++) for (const x of [9, 77]) pane(b, x + 1, 25 + r * 25, 26, 13, { cw: 9, lit: r ? 0.5 : 0.2, frame: '#7aa8b0' }); for (let r = 0; r < 2; r++) for (const x of [9, 77]) b.box(x - 1, 22 + r * 25, 30, 2, 6, plain('#8ac0c0', 0.7)); pane(b, 44, 34, 24, 14, { z: 5, cw: 8, lit: 0.6, frame: '#7aa8b0' });
  b.box(36, 58, 40, 4, 16, plain('#5aa0a4', 0.8)); for (const x of [38, 72]) b.box(x, 62, 2, F - 64, 14, round('#d8dce0')); pane(b, 45, 64, 22, F - 66, { z: 4, cw: 11, lit: true, frame: '#4a7a84', sill: false }); b.box(54, 78, 1, 4, 7, GOLD); b.box(57, 78, 1, 4, 7, GOLD); stairs(b, 56, F, 28, 2, '#d8d4c8', 11); for (const x of [8, 80]) b.leaf(x, F - 7, 24, 8, '#f4f0f4');
});
const FL = [bar3('#3a3444', '#d03a38', '#f0c440'), bar3('#3a5ab0', WHITE, '#d03a38', 1), bar3('#3a9458', WHITE, '#d03a38', 1), bar3('#3a3444', '#f0c440', '#d03a38', 1), bar3('#d03a38', WHITE, '#3a5ab0'), bar3('#d03a38', WHITE, '#6ab0e0')];
const market = make(150, 114, (b, F) => {   // the Common Market hall under the flags of its six founders
  const m = ashlar('#e4d8bc', 16, 8); FL.forEach((f, k) => flag(b, 12 + k * 23, 3, 36, f, 14, 3)); b.box(8, 44, 134, F - 44, 0, m); b.box(2, 36, 146, 6, 12, plain('#fbf4e0', 0.75)); b.box(6, 42, 138, 3, 8, plain('#d0c2a0', 0.5));
  for (let k = 0; k < 9; k++) { const x = 13 + k * 14; if (k === 4) continue; pane(b, x + 2, 52, 9, F - 62, { cw: 5, rh: 12, lit: hash(k, 3) < 0.35, frame: '#5a7a88', sill: false }); } for (let k = 0; k <= 9; k++) if (k !== 4.5) b.box(11 + k * 14 - (k > 4 ? 0 : 0), 45, 3, F - 49, 9, round('#fbf4e0'));
  b.box(66, 52, 18, F - 54, 3, plain('#5a7a88', 0.6)); b.arch(68, 55, 14, 14, 2, glow, 1); pane(b, 68, 70, 14, F - 72, { z: 3, cw: 7, lit: true, frame: '#3a5a78', sill: false }); b.box(62, 66, 26, 3, 14, plain('#3a6090', 0.8)); stairs(b, 75, F, 28, 3, '#d8d0bc', 12); b.box(8, F - 5, 52, 5, 10, ashlar('#c4b898', 12, 5)); b.box(91, F - 5, 51, 5, 10, ashlar('#c4b898', 12, 5));
});
const cafe = make(112, 88, (b, F) => {
  const m = plaster('#e8c090', { worn: 0.06, seed: 5 }), T = CREAM; b.box(6, 20, 100, F - 28, 0, m); b.box(6, 18, 100, 3, 6, plain(T, 0.7)); b.roof(2, 4, 108, 13, '#b8604a', { peak: 0.08, z: 10, moss: 1 }); stack(b, 88, 1, 9, 10, 8, brick('#a85a42', 5, 3), '#8a7c70', 2);
  for (const x of [15, 34, 70, 89]) b.win(x, 25, 8, 9, { frame: T, panes: T, lit: x === 34, shut: '#4a7a78' }); b.box(45, 22, 22, 11, 7, plain('#6a3a34', 0.6)); text(b, 'CAFE', 48, 25, 8, '#ffe0a0');
  b.box(6, 39, 100, F - 47, 2, wood('#8a4a3a', 6)); for (const x of [12, 66]) pane(b, x, 47, 34, 20, { z: 3, cw: 11, lit: true, frame: '#e8c890' }); b.door(50, F - 34, 12, 26, { frame: '#e8c890', col: '#4a7a78', d: 2, z: 2, arch: false }); awning(b, 5, 37, 102, 9, 14, '#c8463c', CREAM, 6); b.box(6, F - 12, 100, 4, 4, ashlar('#a0907c', 10, 4));
  for (const x of [20, 40, 78, 98]) { b.ball(x, F - 11, 8, 2.4, 20, '#fbf6e8'); b.box(x - 1, F - 9, 2, 8, 18, '#4a4854'); b.box(x - 3, F - 14, 2, 3, 21, '#f4e8d0'); b.box(x + 2, F - 14, 2, 3, 21, '#d86a4a'); } for (const x of [10, 30, 68, 88]) { b.box(x - 1, F - 14, 2, 13, 19, plain('#b87848', 0.7)); b.box(x, F - 7, 5, 2, 20, plain('#d89858', 0.8)); b.box(x + 4, F - 5, 1, 4, 19, '#8a5a38'); }
});
const shop = make(80, 72, (b, F) => {   // the new things people could buy: a refrigerator, a television, a scooter
  b.box(4, 16, 72, F - 16, 0, plaster('#9cc8c0', { worn: 0.03, seed: 7 })); b.box(1, 12, 78, 4, 8, plain(WHITE, 0.8)); b.box(14, 4, 40, 9, 5, plain('#e07a6a', 0.7)); for (let k = 0; k < 5; k++) b.ball(20 + k * 7, 8.5, 2, 2, 7, k % 2 ? '#fff4d0' : '#ffd060');
  pane(b, 8, 27, 42, 32, { cw: 60, lit: true, frame: WHITE }); b.box(9, 55, 40, 4, -1, plain('#b88a5c', 0.7)); b.box(12, 35, 11, 20, 1, plain('#fdfcf6', 0.8)); b.box(12, 41, 11, 1, 1.5, '#a8b4b8'); b.box(20, 36, 1, 4, 2, '#7a868c'); b.box(20, 44, 1, 5, 2, '#7a868c'); b.box(26, 40, 13, 11, 1, plain('#8a5634', 0.7)); b.box(28, 42, 8, 7, 2, (X, Y, i, j) => tones('#9ce0e8')[(i + j) % 5 === 0 ? 4 : 3]); b.box(28, 51, 1, 4, 0, INKY); b.box(36, 51, 1, 4, 0, INKY);
  b.ball(42, 54, 2, 2, 3, INKY); b.box(42, 46, 4, 6, 2, plain('#e0503c', 0.8)); b.box(44, 43, 4, 2, 2, INKY); awning(b, 5, 19, 48, 7, 13, '#e07a6a', WHITE, 6); b.box(54, F - 34, 18, 32, 2, plain(WHITE, 0.7)); pane(b, 57, F - 31, 12, 28, { z: 2, cw: 6, frame: '#3a6470', lit: 0.5, sill: false }); b.box(52, F - 38, 22, 3, 11, plain('#e07a6a', 0.8)); stairs(b, 63, F, 18, 1, '#c8c0b0', 8); plinth(b, 4, F, 48, '#6a9c98');
});

// ---------------------------------------------------------------- 1968
const univ = make(176, 112, (b, F) => {   // the university, with bedsheet banners from its windows
  const m = ashlar('#d8c49c', 13, 7), T = '#f4e8c8'; b.box(8, 36, 160, F - 36, 0, m); b.roof(3, 18, 170, 16, '#66707e', { peak: 0.05, z: 9, mat: slate('#66707e') }); b.box(6, 36, 164, 3, 5, plain(T, 0.7)); b.quoins(8, 42, F - 50, T); b.quoins(168, 42, F - 50, T, 1); for (const x of [26, 48, 128, 150]) dormer(b, x, 23, 11, 10, 13, plain(T, 0.6), '#66707e', { frame: T, lit: x === 48 });
  for (let k = 0; k < 8; k++) { const x = 15 + k * 13 + (k > 3 ? 50 : 0); b.win(x, 45, 7, 17, { frame: T, panes: WHITE, arch: 1, lit: k !== 2 && k !== 5 }); b.win(x, 78, 7, 16, { frame: T, panes: WHITE, lit: k % 3 === 0 }); } b.box(8, 69, 160, 3, 3, plain(T, 0.65));
  b.box(62, 30, 52, F - 30, 5, m); pediment(b, 88, 8, 60, 21, 12, T); b.box(58, 29, 60, 5, 12, plain(T, 0.8)); b.box(62, 34, 52, 60, -1, plain('#a08c6a', 0.4)); for (const x of [65, 77, 94, 106]) b.column(x, 34, 5, F - 40, '#fbf0d4', 11); face(b, 88, 48, 6, 6); b.ball(88, 21, 4, 4, 12, GOLD);
  b.door(80, F - 34, 16, 30, { frame: T, col: '#7a4a34', d: 3, z: 2 }); stairs(b, 88, F, 44, 3, '#ccc0a4', 13); for (const [x, y] of [[18, 62], [132, 62]]) { b.fill(x, y, 26, 13, 8, plain('#f6f0e0', 0.8), (i, j) => j < 12 + Math.sin(i / 4) * 1.2); if (x < 90) { b.box(x + 4, y + 3, 5, 6, 8.2, RED); b.box(x + 11, y + 4, 11, 1, 8.2, INKY); b.box(x + 11, y + 7, 8, 1, 8.2, INKY); } else { b.ball(x + 13, y + 6, 4, 4, 8.2, RED); b.box(x + 5, y + 5, 3, 2, 8.2, INKY); b.box(x + 19, y + 5, 3, 2, 8.2, INKY); } } plinth(b, 8, F, 54, '#b0a084', 6); plinth(b, 114, F, 54, '#b0a084', 6);
});
const setTv = (b, x, y, z, k) => { b.box(x, y, 14, 12, z, plain('#8a5634', 0.7)); b.box(x + 2, y + 2, 8, 7, z + 1, (X, Y, i, j) => j > 4 && i > 1 && i < 6 ? tones('#3a5a78')[1] : (i - 3.5) ** 2 + (j - 3) ** 2 < 3 ? tones('#3a5a78')[2] : tones('#b4ecf4')[(j + k) % 3 ? 3 : 4], 1); b.box(x + 11, y + 3, 2, 2, z + 1.5, GOLD); b.box(x + 11, y + 6, 2, 1, z + 1.5, '#e8d8b0'); };
const tvshop = make(112, 88, (b, F) => {
  b.box(5, 14, 102, F - 14, 0, brick('#96604e', 7, 4)); b.box(2, 9, 108, 5, 8, plain('#d8c8b0', 0.7)); for (const x of [14, 34, 66, 86]) b.win(x, 18, 9, 11, { frame: '#d8c8b0', panes: WHITE, lit: x === 66 }); for (const x of [30, 76]) { b.box(x, 0, 1, 10, 3, INKY); for (let k = 0; k < 3; k++) b.box(x - 5 + k, 1 + k * 2, 11 - k * 2, 1, 3, INKY); }
  b.box(4, 34, 104, 13, 9, plain('#2c4470', 0.6)); b.box(4, 34, 104, 1, 11, '#7ae0f0'); b.box(4, 46, 104, 1, 11, '#7ae0f0'); text(b, 'TV', 46, 36, 10, '#ffe070', 2); for (const x of [14, 26, 74, 86]) b.box(x, 40, 8, 1, 10, '#ff90c8', 1);
  pane(b, 10, 51, 62, 29, { cw: 90, frame: '#5a7088', hex: '#34506a' }); for (let k = 0; k < 6; k++) setTv(b, 13 + (k % 3) * 20, 52 + (k > 2 ? 15 : 0), 0, k); b.box(11, 64, 60, 2, 1, plain('#a87848', 0.7)); b.door(81, F - 32, 14, 30, { frame: '#d8c8b0', col: '#3a5a7a', d: 2, z: 1, arch: false }); stairs(b, 88, F, 18, 1, '#b8b0a0', 8); plinth(b, 5, F, 70, '#7a6a68', 3);
});
const disc = (b, x, y, r, z, hex) => { b.fill(x - r, y - r, r * 2, r * 2, z, (X, Y, i, j) => { const d = Math.hypot(i + 0.5 - r, j + 0.5 - r); return d < 1.2 ? tones(WHITE)[4] : d < r * 0.42 ? tones(hex)[3] : tones('#34303e')[Math.abs(i - j) < 2 ? 4 : d % 2 < 1 ? 1 : 2]; }, (i, j) => Math.hypot(i + 0.5 - r, j + 0.5 - r) <= r); };
const records = make(80, 88, (b, F) => {   // rock and roll from America and Britain
  b.box(4, 14, 72, F - 14, 0, plaster('#d08ab8', { worn: 0.05, seed: 9 })); b.box(1, 10, 78, 4, 8, plain('#f8e0ec', 0.7)); for (const x of [11, 61]) b.win(x, 19, 8, 11, { frame: '#f8e0ec', panes: WHITE, lit: x > 20 }); disc(b, 40, 18, 15, 11, '#f0504c');
  b.box(3, 36, 74, 10, 9, plain('#4c2c68', 0.6)); for (let k = 0; k < 6; k++) { const x = 9 + k * 11; b.box(x, 39 - (k % 2), 1, 5, 11, '#7af0d4', 1); b.box(x, 39 - (k % 2), 4, 1, 11, '#7af0d4', 1); b.ball(x, 44 - (k % 2), 1.6, 1.4, 11, '#7af0d4'); }
  pane(b, 8, 51, 38, 28, { cw: 90, lit: true, frame: '#f8e0ec' }); [['#f0504c', 15, 58], ['#5ab0e0', 27, 62], ['#f0c040', 39, 58], ['#6ac078', 17, 71], ['#e07ab0', 37, 71]].forEach(([c, x, y]) => disc(b, x, y, 6, 0, c)); b.door(54, F - 32, 13, 30, { frame: '#f8e0ec', col: '#5a3a80', d: 2, z: 1, arch: false }); stairs(b, 60, F, 18, 1, '#b8a8b8', 8); plinth(b, 4, F, 46, '#8a6a88', 3);
});

// ---------------------------------------------------------------- the Wall
const kiosk = make(72, 62, (b, F) => {   // the western side: papers and colour
  b.box(5, 18, 62, F - 18, 0, wood('#d8a458', 5)); b.box(7, 25, 58, 21, -4, glow, 1); for (let r = 0; r < 2; r++) for (let k = 0; k < 8; k++) { const c = ['#e05044', '#4a80c0', '#f4ecd8', '#5aa868'][(k + r * 3) % 4]; b.box(9 + k * 7, 27 + r * 10, 6, 8, 1, plain('#fbf4e0', 0.8)); b.box(9 + k * 7, 27 + r * 10, 6, 3, 1.5, plain(c, 0.7)); b.box(10 + k * 7, 32 + r * 10, 4, 1, 1.4, '#8a8490'); }
  b.box(2, 46, 68, 4, 11, plain('#f0d8a0', 0.8)); for (let k = 0; k < 5; k++) b.box(8 + k * 12, 43, 9, 3, 12, plain(['#fbf4e0', '#e8d0c0', '#d0e0e8'][k % 3], 0.8)); awning(b, 1, 13, 70, 9, 15, '#3a70b4', WHITE, 7); b.box(8, 4, 56, 9, 8, plain('#3a70b4', 0.6)); for (let k = 0; k < 7; k++) b.ball(14 + k * 7.5, 8.5, 1.8, 1.8, 10, '#ffe08a'); b.box(5, F - 4, 62, 4, 3, plain('#8a6040', 0.5)); 
});
const wtower = make(36, 84, (b, F) => {   // a watch tower over the cleared strip
  b.box(11, 32, 14, F - 32, 1, panel('#a4a29a', 14, 11, 0.45)); for (let k = 0; k < 8; k++) b.box(22, 36 + k * 5, 4, 1, 4, '#5a5c64'); b.box(25, 34, 1, F - 36, 4, '#5a5c64'); b.box(14, F - 17, 7, 16, 3, plain('#5a6a60', 0.6)); b.box(3, 12, 30, 21, 6, panel('#b2b0a8', 15, 10, 0.4)); b.box(2, 31, 32, 3, 10, plain('#8a8a88', 0.6)); pane(b, 6, 16, 24, 8, { z: 7, cw: 8, frame: '#5a5e66', hex: '#4c7488', sill: false });
  b.box(0, 8, 36, 4, 12, plain('#c0beb4', 0.7)); b.box(16, 3, 4, 5, 10, '#4a4c56'); b.ball(18, 3, 4, 3, 13, '#fff4c8'); b.box(8, F - 3, 20, 3, 6, plain('#8a8880', 0.6));
});
const booth = make(44, 52, (b, F) => {
  b.box(4, 14, 25, F - 14, 0, wood('#dcd6c4', 5)); b.box(1, 9, 31, 5, 9, plain('#6a727c', 0.7)); b.box(1, 9, 31, 1, 11, '#c0c8cc'); pane(b, 7, 19, 19, 11, { cw: 9, frame: '#5a6a74', lit: 0.5 }); b.box(9, 34, 9, F - 35, 2, wood('#5a7a84', 3)); b.box(20, 36, 7, 7, 2, plain('#e8c050', 0.7));
  b.box(31, 29, 4, F - 29, 8, round('#5a5e68')); b.box(28, 30, 16, 4, 11, (X, Y, i, j) => tones(Math.floor((i + j) / 4) % 2 ? '#f8f4ea' : '#d03a34')[3]); b.box(30, 27, 5, 9, 10, plain('#4a4e58', 0.6)); b.box(2, F - 3, 34, 3, 5, plain('#9a968c', 0.6));
});
const eblock = make(144, 96, (b, F) => {   // panel housing: the same slab again and again
  b.box(6, 9, 132, F - 9, 0, panel('#a8a69e', 22, 17, 0.5)); b.box(3, 5, 138, 5, 6, plain('#8a8a88', 0.65)); for (const x of [22, 112]) b.box(x, 1, 12, 5, 4, plain('#9a9890', 0.5)); for (const x of [50, 96]) { b.box(x, 0, 1, 6, 4, INKY); b.box(x - 3, 1, 7, 1, 4, INKY); }
  for (let r = 0; r < 4; r++) for (let k = 0; k < 6; k++) { const x = 6 + k * 22, y = 12 + r * 17; if (r === 3 && (k === 2 || k === 3)) continue; if (k % 5 === 1 || k % 5 === 4) { b.box(x + 3, y, 16, 12, -4, dark); b.win(x + 5, y, 7, 11, { lit: hash(k, r, 8) < 0.3, z: -2 }); b.box(x + 2, y + 6, 18, 7, 7, panel(['#98a49c', '#a89c8c'][r % 2], 18, 7, 0.5)); b.box(x + 2, y + 5, 18, 1, 8, plain('#c8c6bc', 0.7)); if ((r + k) % 3 === 0) for (let q = 0; q < 3; q++) b.box(x + 4 + q * 5, y + 2, 3, 4, 5, tones(['#d8d4c8', '#7a90a8', '#a86a60'][q])[2]); } else for (const d of [2, 12]) b.win(x + d, y + 1, 7, 10, { frame: '#c4c2b8', panes: '#c4c2b8', lit: hash(k * 2 + d, r, 9) < 0.2 }); }
  line(b, 30, 28, 36, 48, 0.4, '#6a6864', 1); b.box(56, F - 25, 32, 4, 14, plain('#9a9a94', 0.7)); for (const x of [58, 84]) b.box(x, F - 21, 2, 19, 12, round('#7a7c80')); b.box(62, F - 21, 20, 19, 1, plain('#c4c2b8', 0.5)); pane(b, 65, F - 19, 14, 17, { z: 1, cw: 7, frame: '#6a7a74', hex: '#5a7078', sill: false }); stairs(b, 72, F, 22, 1, '#a8a69e', 10); plinth(b, 6, F, 48, '#7e7c78'); plinth(b, 90, F, 48, '#7e7c78');
});
const efactory = make(112, 108, (b, F) => {   // heavy industry came first in the plans
  for (const [x, y] of [[16, 8], [90, 2]]) { b.box(x - 6, y, 12, 60 - y, -2, (X, Y, i, j) => { const t = tones('#a0604c'); return Y % 4 === 3 ? t[0] : step(t, 1 - Math.abs(i - 3.5) / 9 - (j < 14 ? 0.4 : 0), X, Y); }); b.box(x - 7, y, 14, 3, 2, plain('#5a4a50', 0.6)); b.box(x - 7, y + 14, 14, 2, 1, plain('#c0a890', 0.6)); }
  for (let k = 0; k < 4; k++) { const x = 6 + k * 25; b.fill(x, 32, 25, 20, 3, slate('#6c727e'), (i, j) => j >= 19 - i * 0.9); b.fill(x + 20, 33, 5, 18, 5, (X, Y, i, j) => (j % 6 === 5 ? tones('#5a6470')[2] : step(tones('#8ab8c4'), 0.8 - j / 30, X, Y))); }
  b.box(6, 51, 100, F - 51, 0, brick('#94705e', 7, 4)); b.box(4, 50, 104, 3, 5, plain('#b8a894', 0.6)); for (const x of [6, 37, 71, 102]) b.box(x, 53, 4, F - 53, 3, brick('#a67e6a', 4, 4)); for (const x of [14, 76]) pane(b, x, 60, 22, 22, { cw: 6, rh: 6, lit: 0.45, frame: '#6a6c74' });
  b.box(43, 60, 26, F - 62, 2, plain('#b8a894', 0.5)); b.box(46, 66, 20, F - 68, -3, dark); for (const x of [45, 57]) b.box(x, 66, 10, F - 68, 1, tin('#5c6e78', 5)); b.box(42, 54, 28, 8, 8, plain(RED, 0.6)); b.ball(56, 58, 3, 3, 10, GOLD); b.box(46, 57, 5, 1, 9, '#f0d890'); b.box(61, 57, 5, 1, 9, '#f0d890'); plinth(b, 6, F, 36, '#746c68'); plinth(b, 70, F, 36, '#746c68'); b.box(29, 84, 10, 14, 5, round('#7a8488')); b.box(28, 87, 12, 1, 6, '#c0c8c8');
});
const eshop = make(80, 66, (b, F) => {   // a state shop with almost nothing in the window
  b.box(4, 14, 72, F - 14, 0, panel('#b0aa9c', 24, 16, 0.45)); b.box(1, 9, 78, 5, 8, plain('#8c8c8a', 0.7)); b.box(8, 17, 40, 7, 3, plain('#5c6c74', 0.6)); b.box(12, 20, 5, 2, 4, '#d8d4c4'); b.box(20, 20, 22, 1, 4, '#a8a89c'); pane(b, 8, 29, 40, 22, { cw: 20, frame: '#7c8488', hex: '#5c7884' });
  b.box(9, 47, 38, 3, 0, plain('#9a8a74', 0.6)); b.box(14, 40, 6, 7, 1, round('#b8a088')); b.box(15, 39, 4, 1, 1, '#d8d0c0'); b.box(32, 43, 8, 4, 1, plain('#a87858', 0.6)); b.door(55, F - 32, 12, 30, { frame: '#8c8c8a', col: '#5a6a68', d: 2, z: 1, arch: false }); stairs(b, 61, F, 17, 1, '#a4a098', 8); plinth(b, 4, F, 46, '#807c74', 4); b.box(72, 15, 2, F - 18, 3, round('#707278'));
});

// ---------------------------------------------------------------- Moscow
const swirl = (a, c, n) => (u, v, X, Y) => { const s = Math.asin(Math.max(-1, Math.min(1, u))) / 1.57, k = Math.floor((s + v * 0.9) * n + 40) % 2, e = 0.86 - Math.abs(u + 0.34) * 0.6; return step(tones(k ? a : c), e + (hash(X, Y, 3) - 0.5) * 0.06, X, Y); };
const zig = (a, c) => (u, v, X, Y) => step(tones((Math.floor(v * 9 + Math.abs(((u * 4 + 8) % 2) - 1) * 1.6)) % 2 ? a : c), 0.86 - Math.abs(u + 0.34) * 0.6, X, Y);
const dome = make(112, 126, (b, F) => {   // red brick, white trim, and domes like coloured onions
  const m = brick('#b4543e', 6, 4), W = '#f4e8d4', drumAt = (cx, y, w, h, z, skin, r, H) => { b.box(cx - w / 2, y, w, h, z, (X, Y, i, j) => { const t = tones('#b4543e'); return j % 9 === 8 ? tones(W)[2] : step(t, 0.9 - Math.abs(i / w - 0.3) * 1.1, X, Y); }); for (let k = 0; k < 3; k++) b.arch(cx - w / 2 + 2 + k * (w - 3) / 3, y + h - 15, 4, 10, z - 2, dark); b.box(cx - w / 2 - 1, y - 1, w + 2, 3, z + 4, plain(W, 0.7)); bulb(b, cx, y, r, H, z + 3, skin, 4); b.box(cx - 0.5, y - H - 9, 1, 11, 20, GOLD); b.box(cx - 2.5, y - H - 6, 5, 1, 20, GOLD); };
  drumAt(56, 44, 20, 22, 2, swirl('#d04a3c', '#f0d8a8', 5), 14, 27); drumAt(27, 56, 16, 16, 5, zig('#3a9470', '#e8d068'), 11, 20); drumAt(85, 56, 16, 16, 5, swirl('#3a6cb0', '#f0ead8', 4), 11, 20);
  b.box(10, 68, 92, F - 68, 0, m); b.box(7, 65, 98, 4, 7, plain(W, 0.75)); for (let k = 0; k < 7; k++) { const x = 11 + k * 13; b.fill(x, 70, 12, 9, 4, plain(W, 0.6), (i, j) => Math.hypot(i - 5.5, (8 - j) * 0.9) <= 6); b.fill(x + 2, 72, 8, 7, 1, plain(k % 2 ? '#3a8468' : '#3a6cb0', 0.6), (i, j) => Math.hypot(i - 3.5, 6 - j) <= 4); }
  b.quoins(10, 82, F - 90, W); b.quoins(102, 82, F - 90, W, 1); for (const x of [19, 33, 71, 85]) b.win(x, 87, 8, 18, { frame: W, arch: 1, lit: x === 33 || x === 71, panes: '#c8a060' }); b.box(44, 80, 24, F - 80, 5, m); gable(b, 40, 68, 32, 13, 9, plain('#3a8468', 0.6), W, 3); b.door(48, F - 32, 16, 29, { frame: W, col: '#7a4430', d: 4, z: 6 }); stairs(b, 56, F, 28, 3, '#ccc4b8', 14); plinth(b, 10, F, 30, '#a49a90', 6); plinth(b, 72, F, 30, '#a49a90', 6);
  snow(b, 7, 63, 98, 12); snow(b, 48, 20, 11, 22); snow(b, 20, 39, 8, 24); snow(b, 78, 39, 8, 24); snow(b, 41, 78, 5, 14); snow(b, 66, 78, 5, 14);
});
const tomb = make(80, 50, (b, F) => {   // the low tomb of red granite on the square
  const g = h => (X, Y, i, j) => { const t = tones(h); return j % 7 === 6 || (i + Math.floor(j / 7) * 9) % 18 === 17 ? t[0] : step(t, 0.5 + (hash(X, Y, 3) - 0.5) * 0.3 + (j % 7 === 0 ? 0.2 : 0) + ((i + j) % 23 < 2 ? 0.3 : 0), X, Y); };
  b.box(3, F - 16, 74, 16, 6, g('#96483e')); b.box(9, F - 24, 62, 8, 3, g('#84403a')); b.box(15, F - 30, 50, 6, 0, g('#96483e')); b.box(21, F - 35, 38, 5, -3, g('#84403a')); for (let k = 0; k < 6; k++) b.box(25 + k * 6, F - 41, 2, 6, -5, plain('#6a3632', 0.6)); b.box(22, F - 44, 36, 4, -1, g('#96483e')); b.box(3, F - 9, 74, 2, 7, plain('#4a3038', 0.5));
  b.box(28, F - 21, 24, 7, 8, plain('#3a2a34', 0.4)); b.box(32, F - 18, 16, 1, 9, '#d85a4a'); b.box(32, F - 13, 16, 13, 8, plain('#4a3038', 0.6)); b.box(34, F - 11, 12, 11, 1, dark); stairs(b, 40, F, 18, 1, '#a89a94', 12); snow(b, 3, F - 18, 26, 9); snow(b, 52, F - 18, 25, 9); snow(b, 9, F - 26, 62, 6); snow(b, 15, F - 32, 50, 3); snow(b, 22, F - 46, 36, 2);
});

export const BUILDINGS = {
  c26_tree: tree(56, 72, '#6f9a4c', 5),   // trees
  c26_terminal: terminal, c26_depot: depot, c26_flat: flat(112, '#d0bc94', '#6a6478', 1, [22, 84]), c26_flat2: flat(80, '#b8b0a0', '#8a5a4c', 2, [54]), c26_hangar: hangar, c26_church: church,
  c26_block: newflats, c26_clinic: clinic, c26_market: market, c26_cafe: cafe, c26_shop: shop, c26_univ: univ, c26_tvshop: tvshop, c26_records: records,
  c26_kiosk: kiosk, c26_tower: wtower, c26_booth: booth, c26_e_block: eblock, c26_e_factory: efactory, c26_e_shop: eshop, c26_dome: dome, c26_mausoleum: tomb,
};

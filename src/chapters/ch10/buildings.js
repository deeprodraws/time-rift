// Every building and ship of chapter 10, drawn with src/core/facade.js. Each port has its own way of building:
//   Portugal whitewash with ochre bands and pale stone, Hispaniola palm thatch beside the first Spanish houses,
//   Potosi mud brick and straw high in the cold, Macao Portuguese arcades next to red halls with glazed roofs.
import { build, brick, ashlar, plaster, rubble, wood, plain, round, thatched, tones } from '../../core/facade.js';
import { hash, noise, step } from '../../core/land.js';

const TERRA = '#b8583c', LIME = '#e8dcc0', WHITE = '#f6f0e2', OCHRE = '#dca03c', TIMBER = '#7a5236', DARK = [30, 22, 40];
export const make = (w, h, f) => [w, h, p => { p.cast(6, h - 3, w - 18, 4); build(p, f); }];
export const afloat = (w, h, f) => [w, h, p => { p.E('#0c2a4a', w / 2, h - 4, w * 0.46, 4, 0.4); build(p, f); p.E('#dff4f0', w * 0.2, h - 3, w * 0.12, 1, 0.8); p.E('#dff4f0', w * 0.7, h - 2, w * 0.16, 1, 0.7); }];
export const line = (b, x0, y0, x1, y1, z, hex) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let k = 0; k <= n; k++) b.box(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, 1, 1, z, hex); };
export const hollow = (b, x, y, w, h, z = -8, arch) => (arch ? b.arch : b.box)(x, y, w, h, z, (X, Y, i, j) => step([DARK, [48, 36, 52], [74, 54, 58]], j / h * 0.9 + hash(X, Y, 1) * 0.15, X, Y));
const barrel = (b, x, y, z = 6) => { b.box(x, y, 9, 11, z, (X, Y, i, j) => j === 2 || j === 8 ? tones('#4a4450')[2] : round('#9a6a40')(X, Y, i, j, 9, 11)); b.box(x + 1, y - 1, 7, 2, z + 1, plain('#6a4830', 0.6)); };
export const crate = (b, x, y, w, h, z = 6) => { b.box(x, y, w, h, z, wood('#a87c4c', 4, false)); b.box(x, y, 2, h, z + 1, plain('#8a6038')); b.box(x + w - 2, y, 2, h, z + 1, plain('#8a6038')); };
export const sack = (b, x, y, r = 5, hex = '#d8c8a0') => { b.ball(x, y, r, r, 6, hex); b.box(x - 1, y - r - 1, 3, 3, 7, plain('#b09c74')); };

// ---------------------------------------------------------------- roofs of thatch and of glazed tile
// a cone or ridge of palm thatch with a ragged edge. rw is the length of the ridge
export const thatch = (b, x, y, w, h, rw, hex, z = 8) => {
  const T = thatched(hex), half = j => rw / 2 + (w - rw) / 2 * Math.pow(j / (h - 4), 0.92);
  b.fill(x, y, w, h, z, (X, Y, i, j) => { const u = (i - w / 2) / Math.max(4, half(j)), c = T(X, Y, i + Math.floor(u * 3), j, w, h); return c.map(v => v * (u < -0.2 ? 1.04 : 1 - (u + 0.2) * 0.26)); }, (i, j) => { if (j > h - 4 + (hash(i, 4, x) > 0.5 ? 2 : 0) - (hash(i >> 1, 2, x) > 0.7 ? 3 : 0)) return false; return Math.abs(i + 0.5 - w / 2) <= half(Math.min(j, h - 4)) ? j / h * 2 : false; });
  b.box(x + w / 2 - rw / 2 - 1, y - 2, rw + 2, 5, z + 3, (X, Y, i, j) => i % 7 === 3 ? tones('#6a4a30')[1] : tones(hex)[j < 2 ? 4 : 2]);
};
// a Chinese roof: it sweeps down in a curve, turns up at the corners and shines
const glazed = (b, x, y, w, h, rw, hex, o = {}) => {
  const z = o.z ?? 9, t = tones(hex), up = o.up ?? 6, half = j => rw / 2 + (w - rw) / 2 * Math.pow(Math.min(1, j / (h - up)), 1.7), lip = i => { const u = Math.abs(i + 0.5 - w / 2) / (w / 2); return h - 1 - up * Math.pow(u, 5) * 1.1 - up * 0.12; };
  b.fill(x, y, w, h, z, (X, Y, i, j) => { const e = lip(i) - j, a = ((i - w / 2) % 4 + 4) % 4, u = Math.abs(i + 0.5 - w / 2); if (half(j) - u < 2.5) return t[j % 3 ? 4 : 2]; if (e < 1.5) return a < 2 ? t[4] : t[0]; if (e < 3) return t[1]; return step(t, [0.45, 0.95, 0.6, 0.12][a] + (hash(X >> 2, Y >> 2, 4) - 0.5) * 0.22 - ((j + (X >> 2)) % 5 === 0 ? 0.24 : 0) - (i > w * 0.6 ? 0.1 : 0), X, Y); }, (i, j) => Math.abs(i + 0.5 - w / 2) <= half(j) && j <= lip(i) ? j / h * 3 : false);
  if (o.plainRidge) return; const X = x + w / 2 - rw / 2; b.box(X, y - 4, rw, 6, z + 3, (px, py, i, j) => j === 0 ? t[4] : j === 5 ? t[0] : i % 8 === 4 ? tones('#e8c060')[3] : t[2]);
  for (const s of [0, 1]) { const q = s ? X + rw - 5 : X; b.box(q, y - 9, 5, 11, z + 4, plain(o.gold || '#e0b04c', 0.6)); b.box(s ? q - 2 : q + 5, y - 9, 2, 3, z + 4, plain(o.gold || '#e0b04c', 0.8)); b.box(q + 1, y - 7, 1, 1, z + 5, '#3a2430'); }
};
const lattice = (b, x, y, w, h, frame, lit) => { b.box(x - 2, y - 2, w + 4, h + 4, 2, plain(frame, 0.6)); b.box(x, y, w, h, -2, (X, Y, i, j) => (i % 4 === 0 || j % 4 === 0) ? tones(frame)[2] : lit ? step(tones('#f0c070'), 0.4 + j / h * 0.4, X, Y) : tones('#e8dcc0')[2 + (hash(i >> 2, j >> 2, 3) > 0.7)], lit); };
const paper = (b, x, y, hex = '#d8402c') => { b.box(x + 3, y - 4, 1, 4, 9, '#3a2430'); b.ball(x + 3.5, y + 4, 4.5, 4.5, 10, hex); b.box(x + 1, y - 1, 5, 2, 11, '#e8c060'); b.box(x + 1, y + 7, 5, 2, 11, '#e8c060'); b.box(x + 3, y + 9, 1, 3, 10, '#e8a040'); };

// ---------------------------------------------------------------- ships
// a hull seen from the side. top(u) gives the deck line, bow and stern how far the ends curve in
export const hull = (b, x, y, w, h, z, hex, o) => {
  const t = tones(hex), wale = tones(o.wale || '#5a3a28');
  b.fill(x, y, w, h, z, (X, Y, i, j) => { const d = j - o.top(i / w); if (d < 2) return tones(o.rail || '#c89858')[d < 1 ? 4 : 2]; if (h - j < 4) return tones('#3a2c34')[1]; if (h - j < 8) return tones(o.low || '#4a3430')[hash(X >> 3, j, 2) > 0.5 ? 2 : 1]; const r = Math.floor(d / 4); if (r === 1 || r === 3) return wale[d % 4 === 0 ? 3 : d % 4 === 3 ? 0 : 2]; if (o.band && r === 2) return o.band(i, d % 4); return d % 4 === 3 || (i + r * 17) % 29 === 0 ? t[0] : step(t, 0.45 + (noise(i, r * 9, 14, 3) - 0.5) * 0.6 + (d % 4 === 0 ? 0.16 : 0), X, Y); },
    (i, j) => { const u = i / w, v = (j / h); if (j < o.top(u)) return false; const L = o.bow * v * v, R = o.stern * v * v; return i >= L && i < w - R ? Math.sin(v * 2.2) * 5 : false; });
};
export const mast = (b, x, y, h, z = 6) => { b.box(x, y, 3, h, z, round('#7a5438')); b.box(x - 2, y + 6, 7, 3, z + 2, plain('#5a3e2c')); };
export const pennant = (b, x, y, w, c1, c2) => b.fill(x, y, w, 7, 9, (X, Y, i, j) => tones(j < 4 ? c1 : c2)[2 + (Math.sin(i / 3) > 0.2 ? 1 : 0)], (i, j) => { const s = Math.round(Math.sin(i / 4) * 1.2) + 1; return j >= s && j < s + 5 - i / w * 3; });
// the same drawing facing the other way, still lit from the upper left
const mirror = (b, f) => { const fill = b.fill; b.fill = (x, y, w, h, z, m, inside, glow) => { x = Math.round(x); w = Math.round(w); fill(b.W - x - w, y, w, h, z, typeof m === 'string' ? m : (X, Y, i, j, a, c) => m(b.W - 1 - X, Y, w - 1 - i, j, a, c), inside && ((i, j) => inside(w - 1 - i, j)), glow); }; f(b); b.fill = fill; };
// a square sail, full of wind
const sail = (b, x, y, w, h, o = {}) => {
  b.box(x - 3, y - 2, w + 6, 3, 12, round('#8a6040', false));
  b.fill(x - 4, y, w + 8, h, 11, (X, Y, i, j) => { const u = (i - 4) / w; if (o.mark) { const c = o.mark(i - 4 - w / 2, j - h * 0.48); if (c) return tones(c)[u < 0.5 ? 3 : 2]; } if (Math.round((i - 4) % (w / 4)) === 0) return tones('#cdbf9e')[1]; if (j % 11 === 10 && i % 2) return tones('#cdbf9e')[1]; return step(tones(o.col || '#f0e6cc'), 0.86 - Math.abs(u - 0.34) * 0.7 - (j > h - 5 ? 0.24 : 0) + (noise(i, j, 9, 6) - 0.5) * 0.2, X, Y); },
    (i, j) => { const v = j / h, belly = Math.sin(v * Math.PI) * 4, foot = h - 1 - Math.sin((i - 4) / w * Math.PI) * 4; return i >= 4 - belly && i < w + 4 + belly && j <= foot ? Math.sin(v * Math.PI) * 3 : false; });
};
// a lateen: a three cornered sail on a slanting yard
export const lateen = (b, x, y, w, h, hex = '#f0e6cc') => { b.fill(x, y, w, h, 11, (X, Y, i, j) => (i + j) % 13 === 0 ? tones('#cdbf9e')[1] : step(tones(hex), 0.86 - i / w * 0.5 + (noise(i, j, 8, 5) - 0.5) * 0.2, X, Y), (i, j) => i / w <= j / h + 0.02 && j < h - Math.sin(i / w * Math.PI) * 3 ? Math.sin(i / w * 3) * 2 : false); line(b, x - 3, y - 4, x + w + 2, y + h + 1, 13, '#7a5438'); line(b, x - 3, y - 3, x + w + 2, y + h + 2, 13, '#5a3e2c'); };
const cross = (dx, dy) => { const a = Math.abs(dx), c = Math.abs(dy); return (a < 2 && c < 10) || (c < 2 && a < 10) || (c > 7 && c < 10 && a < 4) || (a > 7 && a < 10 && c < 4) ? '#c8382c' : null; };

// ---------------------------------------------------------------- small houses
const spanish = o => make(82, 68, b => {
  const F = 65, T = o.trim; b.box(6, 24, 70, F - 24, 0, o.wall); b.box(5, F - 8, 72, 8, 1.5, rubble(o.base || '#b0987c', 6)); b.door(34, F - 26, 13, 24, { col: o.door, frame: T, arch: o.arch, d: 3 }); o.more(b, F);
  if (o.straw) thatch(b, 0, 5, 82, 24, 58, o.straw); else b.roof(1, 9, 80, 15, o.roof || TERRA, { peak: 0.1, moss: 1 }); if (o.after) o.after(b, F);
});
const bohio = o => make(50, 50, b => {
  const F = 47; if (o.wide) b.box(6, 27, 38, F - 27, 0, wood(o.pole, 3)); else b.fill(8, 27, 34, F - 27, 0, wood(o.pole, 3), i => -Math.abs(i - 17) * 0.18);
  for (const y of [32, 41]) b.box(8, y, 34, 1, 1.5, '#c8a468'); hollow(b, 19, 30, 12, F - 30); b.box(17, 28, 2, F - 28, 3, round('#7a5a3a')); b.box(31, 28, 2, F - 28, 3, round('#7a5a3a'));
  thatch(b, 0, 4, 50, 28, o.wide ? 26 : 5, o.straw); o.more(b, F);
});
export const mud = (hex, s) => (x, y, i, j, w, h) => { const t = tones(hex), n = noise(x, y, 20, s); if (n > 0.72) return y % 5 === 4 || (x + (Math.floor(y / 5) % 2) * 5) % 10 === 9 ? t[0] : t[2 + (hash(Math.floor(x / 10), Math.floor(y / 5), s) > 0.5)]; if (hash(x >> 1, y, s) > 0.965) return tones('#e0bc78')[3]; return step(t, 0.52 + (n - 0.5) * 0.5 - (j > h - 5 ? 0.2 : 0), x, y); };
const adobe = o => make(82, 56, b => {
  const F = 53; b.box(5, 22, 72, F - 22, 0, mud(o.wall, o.seed)); b.box(4, F - 7, 74, 7, 1.5, rubble('#8a7e78', 6)); hollow(b, 35, F - 24, 12, 24); b.box(33, F - 27, 16, 3, 3, wood(TIMBER, 9, false)); if (o.cloth) b.box(35, F - 24, 12, 11, -2, (X, Y, i, j) => tones(o.cloth[Math.floor(j / 3) % o.cloth.length])[i % 4 === 3 ? 1 : 2]); else b.box(35, F - 24, 5, 24, -3, wood('#8a5a38', 5));
  for (let i = 0; i < 6; i++) b.box(11 + i * 12, 23, 3, 3, 4, plain('#6a4a34')); o.more(b, F); if (o.tile) b.roof(1, 8, 80, 14, o.tile, { peak: 0.08, moss: 0 }); else thatch(b, 0, 4, 82, 23, 62, o.straw);
});
const hole = (b, x, y, w = 8, h = 8) => { b.box(x - 1, y - 2, w + 2, 2, 2, plain('#8a6444')); hollow(b, x, y, w, h, -5); b.box(x + (w >> 1), y, 1, h, -1, '#7a5a40'); };

export const BUILDINGS = {
  // ---------------------------------------------------------- the Portuguese harbor
  c10_henryhouse: make(150, 112, b => {
    const F = 109, W = plaster(WHITE, { worn: 0.16, seed: 3, under: rubble('#c8ac84', 7) }), S = ashlar('#dccba8', 10, 6);
    b.box(6, 40, 108, F - 40, 0, W); b.box(5, F - 10, 110, 10, 1.5, plain(OCHRE, 0.5)); b.quoins(6, 46, F - 58, LIME); b.trim(5, 70, 108, LIME, 3, 4);
    for (let i = 0; i < 4; i++) { const x = 13 + i * 13; b.arch(x - 2, 45, 13, 22, 2.5, plain(LIME, 0.65)); hollow(b, x, 47, 9, 20, -6, 1); b.column(x - 3, 50, 3, 18, LIME, 5); } b.column(62, 50, 3, 18, LIME, 5); b.box(10, 61, 54, 2, 6, plain(LIME, 0.8)); for (let i = 0; i < 17; i++) b.box(12 + i * 3, 63, 1, 5, 5, plain(LIME, 0.6));   // the open gallery
    b.win(80, 48, 10, 15, { frame: LIME, panes: '#8a6a48', arch: 1, lit: 1 }); b.win(99, 48, 8, 14, { frame: LIME, panes: '#8a6a48', arch: 1 });
    b.box(62, 72, 26, F - 72, 3, S); b.trim(60, 70, 30, LIME, 3, 8); b.door(67, 80, 16, F - 82, { frame: LIME, col: '#7a4a2c', z: 3, d: 4 }); b.ball(75, 75, 0.1, 0.1, 4, LIME); for (const x of [16, 36]) b.win(x, 82, 10, 12, { frame: LIME, bars: '#3a3440' }); b.win(98, 82, 9, 11, { frame: LIME, bars: '#3a3440' });
    b.roof(1, 24, 118, 16, TERRA, { peak: 0.07, moss: 1 });
    b.box(112, 24, 32, F - 24, 5, S); b.quoins(112, 30, F - 32, LIME); b.quoins(144, 30, F - 32, LIME, 1); b.trim(110, 26, 36, LIME, 3, 10); b.trim(111, 62, 34, LIME, 2, 9); for (let i = 0; i < 4; i++) { const x = 111 + i * 9; b.box(x, 17, 7, 9, 8, S); b.fill(x, 13, 7, 4, 8, plain(LIME, 0.7), (u, v) => Math.abs(u - 3) <= v + 0.5); }
    b.win(123, 38, 10, 16, { frame: LIME, arch: 1, z: 5 }); b.box(127, 38, 2, 16, 4, plain(LIME)); b.win(124, 72, 7, 14, { frame: LIME, arch: 1, z: 5, bars: '#3a3440' }); b.box(127, 0, 2, 18, 9, round('#7a5438')); b.fill(129, 1, 17, 11, 10, (X, Y, i, j) => (Math.abs(i - 8) < 1.5 && j > 1 && j < 10) || (Math.abs(j - 5.5) < 1.2 && i > 3 && i < 13) ? [200, 56, 44] : [246, 240, 226], (i, j) => { const s = Math.sin(i / 3); return j >= 1 + s && j < 9.5 + s; });
    b.pot(56, F - 6, '#b8623f', '#f0b040'); b.pot(90, F - 6); b.leaf(3, 72, 12, 32, '#d8508a', 6); b.lantern(90, 84); b.steps(66, F - 2, 18, 1, LIME);
  }),
  c10_charthouse: make(118, 92, b => {
    const F = 89, W = plaster('#f0dcae', { worn: 0.18, seed: 5, under: rubble('#c8ac84', 6) }); b.box(6, 24, 106, F - 24, 0, W); b.box(5, F - 9, 108, 9, 1.5, rubble('#b8a080', 6)); b.quoins(6, 30, F - 40, LIME); b.quoins(112, 30, F - 40, LIME, 1);
    b.trim(5, 52, 108, LIME, 2, 4); for (const x of [16, 90]) b.win(x, 32, 11, 14, { frame: LIME, shut: '#a8443c', panes: '#f0e4c8', lit: x === 90 });
    b.box(40, 28, 38, 20, 2, plain(TIMBER, 0.6)); b.box(42, 30, 34, 16, 2.5, (X, Y, i, j) => { const n = noise(i * 1.6, j * 2, 12, 9); return (i + j * 2) % 19 === 0 || (i - j * 2 + 60) % 19 === 0 ? [176, 110, 80] : n > 0.56 ? [206, 170, 100] : n > 0.5 ? [120, 90, 60] : [226, 212, 170]; }); b.ball(69, 40, 4, 4, 3.5, '#c8382c'); b.box(68, 35, 2, 10, 4, '#f4e8c8'); b.box(64, 39, 10, 2, 4, '#f4e8c8');   // a painted sea chart over the door
    b.door(52, 59, 14, F - 61, { frame: LIME, col: '#3a6a7a' }); b.win(14, 60, 22, 16, { frame: TIMBER, panes: TIMBER, lit: 1 }); b.box(17, 70, 16, 4, -2, '#f0e4c4'); b.box(22, 66, 6, 4, -2, '#8a5a34'); b.win(84, 60, 20, 16, { frame: TIMBER, panes: TIMBER }); b.ball(94, 70, 4, 4, -2, '#c89c58');   // drawing table, and a globe
    b.box(10, F - 9, 30, 3, 8, wood('#9a6c42', 9, false)); b.box(12, F - 6, 3, 6, 6, plain(TIMBER)); b.box(35, F - 6, 3, 6, 6, plain(TIMBER)); for (let i = 0; i < 4; i++) b.box(14 + i * 6, F - 12 - i % 2, 5, 3 + i % 2, 9, round('#ecdcb4', false));   // rolled charts on the bench
    b.roof(1, 9, 116, 15, '#b0603c', { peak: 0.07, moss: 1 }); b.box(20, 2, 9, 12, 11, W); b.trim(19, 1, 11, TERRA, 2, 12); b.pot(80, F - 6, '#b8623f', '#f0f0e0'); b.lantern(70, 60);
  }),
  c10_forge: make(118, 96, b => {
    const F = 93, S = rubble('#a0948a', 7); b.box(6, 32, 106, F - 32, 0, S); b.quoins(6, 38, F - 40, '#c0b4a4'); b.quoins(112, 38, F - 40, '#c0b4a4', 1);
    b.arch(12, 44, 34, F - 44, 3, ashlar('#c0b4a4', 7, 5)); hollow(b, 16, 48, 26, F - 48, -12, 1); b.fill(19, 66, 20, F - 72, -10, (X, Y, i, j) => { const f = hash(i, j >> 1, 3) * 0.7 + j / 26; return f > 1.1 ? [255, 230, 140] : f > 0.8 ? [244, 160, 66] : [190, 78, 44]; }, (i, j) => j > 14 - Math.sin(i / 20 * Math.PI) * 14 + hash(i, 2, 5) * 6, 1); b.box(18, F - 7, 23, 7, -8, brick('#8a4a3c', 6, 3)); b.box(22, F - 17, 13, 3, 4, plain('#5a5866', 0.8)); b.box(26, F - 14, 5, 7, 3, plain('#4a4856')); b.box(23, F - 7, 11, 7, 3, round('#7a5438'));   // the hearth and an anvil
    b.door(52, F - 32, 15, 30, { frame: '#c0b4a4', col: '#5a4034' }); b.win(80, 46, 16, 13, { frame: '#c0b4a4', bars: '#2e2a38', lit: 1 });
    for (const x of [74, 92]) { b.box(x, F - 14, 18, 6, 9, round('#5a5868', false)); b.box(x - 1, F - 15, 3, 8, 10, plain('#76748a', 0.8)); b.box(x + 9, F - 15, 2, 8, 10, plain('#76748a', 0.7)); for (const q of [3, 12]) { b.ball(x + q + 1.5, F - 4, 4, 4, 11, '#8a6040'); b.box(x + q + 1, F - 5, 2, 2, 12, '#3a2c30'); } }   // two guns on their carriages
    for (let i = 0; i < 5; i++) b.box(72 + i * 8, 66, 1, 7 + i % 3 * 2, 3, '#4a4856'); b.box(70, 65, 36, 2, 4, plain(TIMBER, 0.6)); b.ball(73, 74, 2, 2, 4, '#7a788a');
    b.roof(1, 17, 116, 15, '#8a5a4c', { peak: 0.06, moss: 1 }); b.box(80, 2, 20, 24, 12, brick('#96604c', 7, 4)); b.trim(78, 1, 24, '#c0b4a4', 3, 14); b.box(84, 0, 12, 2, 8, '#2a1c28');
  }),
  c10_loft: make(118, 94, b => {
    const F = 91, W = wood('#96704c', 5); b.box(6, 28, 106, F - 28, 0, W); for (const y of [30, 56]) b.box(5, y, 108, 4, 2.5, wood('#6a4a34', 20, false)); for (const x of [6, 38, 76, 108]) b.box(x, 30, 4, F - 30, 3, round('#6a4a34')); b.box(5, F - 7, 108, 7, 2, rubble('#a89880', 6));
    b.box(44, 34, 30, 20, 1, plain('#5a3e2c')); hollow(b, 46, 36, 26, 18, -8); b.fill(48, 36, 22, 16, 2, (X, Y, i, j) => i % 6 === 5 ? tones('#cdbf9e')[1] : step(tones('#f0e6cc'), 0.8 - i / 40, X, Y), (i, j) => j < 15 - Math.sin(i / 3.5) * 2);   // sailcloth hung in the loft door
    b.box(57, 20, 4, 13, 12, round('#5a3e2c')); b.box(58, 33, 1, 5, 12, '#d8c090');
    b.arch(48, 63, 22, F - 63, 3, plain('#5a3e2c', 0.6)); hollow(b, 50, 65, 18, F - 65, -10, 1); b.box(52, F - 10, 14, 10, -6, (X, Y, i, j) => tones('#e8dcc0')[1 + (j % 3 === 0 ? 0 : 2)]);
    b.fill(82, 60, 24, 24, 5, (X, Y, i, j) => i % 5 === 4 ? tones('#cdbf9e')[1] : step(tones('#f4ead0'), 0.85 - i / 40, X, Y), (i, j) => i >= j * 0.9 - 1 && j < 23); b.box(81, 59, 27, 2, 6, plain('#8a6040')); b.fill(11, 60, 26, 20, 5, (X, Y, i, j) => cross((i - 13) * 1.4, (j - 9) * 1.3) ? tones('#c8382c')[2] : step(tones('#f4ead0'), 0.85 - i / 40, X, Y), (i, j) => j < 18 + Math.sin(i / 4) * 1.5); b.box(9, 59, 30, 2, 6, plain('#8a6040'));
    for (const [x, r] of [[16, 5], [27, 4], [100, 5]]) { b.ball(x, F - r, r + 1, r, 8, '#c8a468'); b.ball(x, F - r - 1, 2, 1.5, 7, '#5a4030'); b.box(x - r, F - r + 1, r * 2, 1, 9, '#8a6a3c'); }   // coils of rope
    b.roof(1, 11, 116, 17, '#a8583c', { peak: 0.06, moss: 1 }); b.lantern(72, 66);
  }),
  h_hull: make(146, 80, b => {   // a new ship on the slip: keel, ribs, and planks only half way up
    const F = 77, top = u => 8 + Math.pow(Math.abs(u - 0.52) * 2, 2.4) * -7 + 6, W = 126; for (let i = 0; i < 8; i++) { b.box(18 + i * 15, F - 9, 6, 9, 2, wood('#6a4a34', 3, false)); } b.box(16, F - 11, 112, 4, 4, wood('#8a6040', 9, false));
    b.fill(10, 12, W, 56, -4, (X, Y, i, j) => step([DARK, [64, 46, 50], [92, 66, 58]], j / 60, X, Y), (i, j) => { const v = j / 56; return i >= 26 * v * v && i < W - 16 * v * v && j >= top(i / W); });
    for (let k = 0; k < 15; k++) { const i0 = 5 + k * 8.2; for (let j = 0; j < 56; j++) { const v = j / 56, i = i0 + (0.5 - i0 / W) * 22 * v * v; if (j < top(i0 / W) - 3 - (k % 3) || i < 26 * v * v || i > W - 16 * v * v) continue; b.box(10 + i, 12 + j, 3, 1, 4, round(k % 4 ? '#c08c58' : '#d09c64')); } }
    b.fill(10, 38, W, 30, 6, (X, Y, i, j) => j % 5 === 4 || (i + Math.floor(j / 5) * 23) % 37 === 0 ? tones('#7a5236')[0] : step(tones('#c49460'), 0.5 + (hash(Math.floor(j / 5), Math.floor((i + Math.floor(j / 5) * 23) / 37), 3) - 0.5) * 0.6, X, Y), (i, j) => { const v = (j + 26) / 56, r = Math.floor(j / 5); return i >= 26 * v * v && i < W - 16 * v * v && i < 126 - (r < 3 ? (3 - r) * 24 : 0); });
    for (const x of [22, 58, 96, 126]) { b.box(x, 4, 3, F - 4, 12, round('#8a6040')); } b.box(16, 30, 118, 3, 13, wood('#a87c4c', 20, false)); line(b, 34, F - 2, 56, 34, 13, '#a87c4c'); line(b, 37, F - 2, 59, 34, 13, '#a87c4c'); for (let k = 0; k < 6; k++) b.box(36 + k * 3.5, F - 7 - k * 7, 4, 1, 14, '#c89c64');
    crate(b, 104, 22, 10, 8, 14); b.box(66, 27, 9, 3, 15, round('#c8a468'));
  }),
  c10_caravel: afloat(150, 118, B => mirror(B, b => {
    mast(b, 57, 6, 84); mast(b, 98, 22, 66); mast(b, 124, 36, 46); for (const [a, c] of [[58, 22], [58, 40], [58, 78], [58, 94]]) line(b, a, 14, c, 84, 3, '#5a4a48'); line(b, 58, 12, 12, 76, 3, '#5a4a48'); line(b, 99, 26, 84, 84, 3, '#5a4a48'); line(b, 99, 26, 114, 84, 3, '#5a4a48');
    hull(b, 8, 70, 134, 43, 4, '#a4703f', { top: u => u < 0.2 ? 3 + u * 40 : u > 0.72 ? 1 : 12, bow: 24, stern: 9, band: (i, r) => i > 20 && i < 116 && i % 16 < 6 ? (r === 0 ? [90, 60, 44] : DARK) : tones('#b8824c')[2 + (r === 0)] });
    b.box(105, 74, 34, 2, 11, plain('#d8a860', 0.7)); for (let i = 0; i < 9; i++) b.box(106 + i * 4, 66, 2, 6, 7, plain('#8a6040', 0.7)); b.box(104, 64, 36, 2, 8, plain('#d8a860', 0.8)); b.win(112, 80, 5, 6, { z: 6, frame: '#d8a860', lit: 1 }); b.win(124, 80, 5, 6, { z: 6, frame: '#d8a860', lit: 1 });
    line(b, 16, 74, 0, 62, 10, '#7a5438'); line(b, 16, 75, 0, 63, 10, '#5a3e2c'); line(b, 24, 84, 22, 92, 11, '#4a4856'); b.box(19, 92, 7, 2, 11, '#4a4856');
    sail(b, 36, 18, 44, 42, { mark: (x, y) => cross(x, y) }); lateen(b, 86, 28, 30, 40); lateen(b, 119, 42, 22, 24); pennant(b, 60, 1, 18, '#c8382c', '#c8382c'); pennant(b, 127, 31, 14, '#f4ead0', '#c8382c'); for (let i = 0; i < 5; i++) b.ball(50 + i * 12, 86, 0.1, 0.1, 9, '#d8a860'); barrel(b, 82, 72, 3);
  })),
  // ---------------------------------------------------------- Hispaniola
  c10_casa: spanish({ wall: plaster(WHITE, { worn: 0.3, seed: 4, under: rubble('#c8a078', 6) }), trim: '#d8c09a', door: '#7a4a2c', more: (b, F) => { b.win(15, F - 28, 10, 12, { frame: '#a07a50', bars: '#7a5236' }); b.win(57, F - 28, 10, 12, { frame: '#a07a50', shut: '#8a5a3c', lit: 1 }); b.lantern(51, F - 26); }, after: (b, F) => { barrel(b, 60, F - 11); sack(b, 14, F - 5); sack(b, 23, F - 4, 4, '#c8b488'); b.cross(66, 1, 9); } }),
  b_casaB: spanish({ wall: (x, y, i, j) => (i % 17 < 3) || (j % 17 < 3 && j > 3) ? wood('#6a4a34', 3)(x, y, i, j) : plaster('#e8d0a0', { worn: 0.2, seed: 9, under: wood('#b08a5c', 3, false) })(x, y, i, j, 70, 41), trim: '#8a6444', arch: false, door: '#8a5a38', straw: '#c0a058', more: (b, F) => { b.win(14, F - 27, 10, 10, { frame: '#8a6444', shut: '#5a7a5a' }); b.win(58, F - 27, 9, 10, { frame: '#8a6444', bars: '#6a4a34' }); }, after: (b, F) => { crate(b, 54, F - 10, 13, 10); crate(b, 58, F - 17, 10, 7, 7); b.leaf(4, F - 14, 13, 13); } }),   // the first houses were timber and straw
  c10_casa2: spanish({ wall: plaster('#e8b474', { worn: 0.24, seed: 7, under: rubble('#c8a078', 6) }), trim: '#f0e0bc', door: '#3a6a5a', more: (b, F) => { b.win(14, F - 27, 10, 13, { frame: '#f0e0bc', panes: '#8a6444', lit: 1 }); b.win(58, F - 27, 10, 13, { frame: '#f0e0bc', panes: '#8a6444' }); }, after: (b, F) => { b.fill(2, 27, 78, 7, 13, thatched('#c8a860'), (i, j) => j < 5 + (hash(i >> 1, 1, 6) > 0.5 ? 2 : 0)); for (const x of [5, 27, 52, 75]) b.box(x, 32, 3, F - 32, 11, round('#7a5a3c')); b.pot(9, F - 6); b.box(56, F - 7, 17, 2, 12, wood('#a87c4c', 9, false)); b.box(58, F - 5, 2, 5, 11, TIMBER); b.box(69, F - 5, 2, 5, 11, TIMBER); } }),
  c10_storehouse: make(114, 78, b => {
    const F = 75, S = rubble('#c0a684', 7); b.box(6, 25, 102, F - 25, 0, S); b.quoins(6, 30, F - 32, LIME); b.quoins(108, 30, F - 32, LIME, 1); for (const x of [24, 86]) b.fill(x, 34, 6, F - 34, 5, S, (i, j) => -Math.max(0, 6 - j) * 0.6);
    b.arch(41, 32, 32, F - 32, 3, ashlar(LIME, 7, 5)); hollow(b, 45, 36, 24, F - 36, -10, 1); b.box(42, 48, 5, F - 48, 5, wood('#8a5a38', 3)); b.box(67, 48, 5, F - 48, 5, wood('#8a5a38', 3)); crate(b, 48, F - 11, 10, 11, -5); sack(b, 63, F - 5, 5); b.box(48, F - 18, 9, 7, -6, wood('#c08c58', 3, false));
    b.win(12, 38, 8, 8, { frame: LIME, bars: '#3a3440' }); b.win(95, 38, 8, 8, { frame: LIME, bars: '#3a3440' }); b.roof(1, 9, 112, 16, '#a8543c', { peak: 0.08, moss: 1 }); barrel(b, 77, F - 11, 8); barrel(b, 96, F - 11, 8); barrel(b, 91, F - 20, 7); crate(b, 8, F - 11, 14, 11, 8); sack(b, 34, F - 5, 5, '#c8b488');
  }),
  c10_hut: bohio({ pole: '#a8845a', straw: '#c8a85c', more: (b, F) => { b.ball(42, F - 4, 4, 4, 6, '#b06a44'); b.box(40, F - 9, 5, 2, 7, plain('#c88458', 0.8)); b.leaf(2, F - 10, 9, 9); } }),
  b_hutB: bohio({ wide: 1, pole: '#94704a', straw: '#b49a58', more: (b, F) => { for (let i = 0; i < 4; i++) b.box(35 + i * 2, 35, 1, 6, 4, ['#d8b040', '#c8562e', '#d8b040', '#e8c860'][i]); b.box(4, F - 5, 10, 5, 6, (X, Y, i, j) => tones('#c89c5c')[(i + j) % 3 ? 2 : 1]); b.box(5, F - 7, 8, 3, 5, '#d8c080'); } }),   // maize hung to dry
  b_hutC: bohio({ pole: '#b08c60', straw: '#d0b468', more: (b, F) => { b.box(35, 33, 9, 9, 4, (X, Y, i, j) => (i + j) % 4 === 0 || (i - j + 20) % 4 === 0 ? [214, 190, 140] : null); b.box(3, F - 13, 2, 13, 5, TIMBER); b.box(3, F - 14, 9, 1, 6, TIMBER); for (const x of [5, 8]) b.fill(x, F - 13, 2, 6, 6, round('#a8b4b8')); } }),   // a net and drying fish
  // ---------------------------------------------------------- Potosi
  c10_adobe: adobe({ wall: '#c08a58', seed: 3, straw: '#b89a54', cloth: ['#b83a34', '#e0a83c', '#3a6a7a'], more: (b, F) => { hole(b, 16, 30); hole(b, 58, 30); b.ball(66, F - 5, 5, 5, 6, '#a8583c'); b.box(63, F - 11, 6, 2, 7, plain('#c87850', 0.8)); b.ball(57, F - 4, 4, 4, 7, '#8a4a34'); } }),
  b_adB: adobe({ wall: '#b07a54', seed: 6, tile: '#a85a40', more: (b, F) => { hole(b, 17, 31); hole(b, 59, 31); b.box(54, F - 9, 18, 9, 5, (X, Y, i, j) => Math.hypot(i % 6 - 3, j % 5 - 2.5) < 2.6 ? tones('#a87850')[i % 6 < 3 ? 3 : 2] : tones('#5a3e30')[1]); b.box(14, F - 14, 2, 14, 5, '#7a5a40'); b.box(12, F - 16, 7, 3, 5, plain('#8a8894')); } }),   // firewood, a pick by the door
  b_adC: adobe({ wall: '#c89868', seed: 9, straw: '#c8a85c', more: (b, F) => { hole(b, 60, 31, 9, 9); b.box(10, 32, 18, 1, 6, '#6a4a34'); for (const [x, c] of [[11, '#b83a34'], [16, '#e0c070'], [21, '#4a7a6a']]) b.box(x, 33, 5, 9, 5, (X, Y, i, j) => tones(j % 4 === 3 ? '#f0e0b8' : c)[2]); b.box(56, F - 5, 17, 5, 6, rubble('#94887e', 4)); } }),   // woven cloths hung in the sun
  c10_adobe2: adobe({ wall: '#a87458', seed: 12, straw: '#a88c50', cloth: ['#4a7a6a', '#e0c070', '#b83a34'], more: (b, F) => { hole(b, 17, 31, 9, 7); b.fill(54, F - 16, 20, 16, 5, mud('#b88460', 4), (i, j) => Math.hypot((i - 9.5) / 10, (j - 15) / 15) < 1); hollow(b, 60, F - 8, 8, 8, 1, 1); b.box(62, F - 4, 4, 3, 2, '#f0a040', 1); } }),   // a bread oven
  b_adE: adobe({ wall: '#b88460', seed: 15, tile: '#985040', cloth: ['#3a5a8a', '#e0c070'], more: (b, F) => { hole(b, 15, 30); hole(b, 58, 30); for (const x of [10, 17, 24]) { b.box(x, F - 10, 6, 10, 6, round(['#a8583c', '#b86a48', '#8a4a34'][x % 3])); b.box(x - 1, F - 11, 8, 2, 7, plain('#c87850', 0.7)); } } }),
  c10_assay: make(118, 88, b => {
    const F = 85, S = ashlar('#b8a898', 11, 7), T = '#d8ccb8'; b.box(6, 30, 106, F - 30, 0, S); b.box(5, F - 8, 108, 8, 2, ashlar('#8e8480', 14, 8)); b.quoins(6, 36, F - 46, T); b.quoins(112, 36, F - 46, T, 1);
    b.box(42, 30, 34, F - 30, 3, ashlar('#c8b8a4', 9, 6)); b.fill(38, 16, 42, 15, 4, ashlar('#c8b8a4', 9, 6), (i, j) => Math.abs(i - 21) < j * 1.4 + 6); b.trim(36, 30, 46, T, 3, 8); b.column(41, 34, 5, F - 36, T, 7); b.column(72, 34, 5, F - 36, T, 7);
    b.door(51, F - 32, 16, 30, { frame: T, col: '#6a4430', z: 3, d: 3 }); b.box(58, 36, 2, 8, 6, '#d8a840'); b.box(51, 37, 16, 1, 6, '#f0cc68'); for (const x of [52, 65]) { line(b, x, 38, x - 2, 42, 6, '#d8a840'); line(b, x, 38, x + 2, 42, 6, '#d8a840'); b.box(x - 3, 42, 7, 2, 7, '#f0cc68'); }   // the scales of the assayer
    b.ball(59, 24, 5, 5, 6, '#d8d8e0'); b.box(58, 21, 2, 6, 7, '#8a8a98'); b.box(56, 23, 6, 2, 7, '#8a8a98'); for (const x of [18, 90]) { b.win(x, 42, 12, 16, { frame: T, bars: '#2e2a38', lit: x === 90 }); }
    b.roof(1, 15, 38, 15, '#9a5240', { peak: 0.1 }); b.roof(79, 15, 38, 15, '#9a5240', { peak: 0.1 }); b.box(88, 2, 14, 20, 12, brick('#8a5a4c', 6, 4)); b.trim(86, 1, 18, T, 3, 14); b.box(91, 0, 8, 1, 6, '#2a1c28');
    for (let j = 0; j < 3; j++) for (let i = 0; i < 4 - j; i++) b.box(12 + i * 7 + j * 3, F - 4 - j * 4, 7, 4, 7 + j * 0.2, (X, Y, u, v) => tones('#c0c4d0')[v === 0 ? 4 : u === 6 ? 0 : 2]); b.box(84, F - 9, 22, 9, 7, wood('#7a5236', 5, false)); b.box(84, F - 9, 22, 2, 8, '#8a8894'); b.box(93, F - 6, 4, 4, 9, '#e0b858');   // bars stacked by the wall, and a strongbox
  }),
  c10_minegate: make(50, 60, b => {
    b.fill(0, 4, 50, 53, 0, rubble('#8a6458', 8), (i, j) => j > 8 + Math.abs(i - 25) * 0.3 + noise(i, 2, 5, 4) * 6 - 4 && i > noise(2, j, 6, 2) * 5 - 1 && i < 51 - noise(9, j, 6, 2) * 5); hollow(b, 11, 20, 28, 37, -16); b.fill(16, 27, 18, 30, -20, (X, Y, i, j) => step([[22, 14, 28], [60, 38, 40], [120, 76, 52]], 0.75 - Math.hypot(i - 9, j - 16) / 20, X, Y));
    b.box(7, 18, 6, 39, 8, round('#8a6040')); b.box(37, 18, 6, 39, 8, round('#8a6040')); b.box(3, 13, 44, 7, 10, wood('#96693f', 20, false)); b.box(5, 20, 40, 2, 4, '#4a3028'); for (const x of [9, 39]) { b.box(x - 1, 14, 3, 3, 12, '#5a5866'); } for (let i = 0; i < 6; i++) { b.box(13 + i, 27 - i, 2, 2, 7, '#7a5236'); b.box(35 - i, 27 - i, 2, 2, 7, '#7a5236'); }
    b.box(17, 21, 1, 5, 9, '#3a2c30'); b.box(15, 26, 5, 6, 10, '#ffcf70', 1); b.box(14, 25, 7, 1, 11, '#3a2c30'); b.box(14, 32, 7, 1, 11, '#3a2c30');
  }),
  c10_orepile: make(50, 30, b => { b.fill(1, 3, 48, 25, 2, (X, Y) => hash(X >> 1, Y >> 1, 6) > 0.88 ? [226, 232, 244] : rubble('#7e7c90', 6)(X, Y), (i, j) => j > 23 - Math.sin(i / 48 * Math.PI) * 20 - noise(i, 2, 5, 3) * 5 ? noise(i, j, 6, 4) * 5 : false); b.box(40, 6, 2, 21, 8, round('#a87c4c')); b.box(36, 5, 10, 3, 9, plain('#8a8a9a', 0.8)); }),
  c10_cart: make(28, 28, b => { b.fill(4, 1, 20, 9, 1, (X, Y) => hash(X >> 1, Y >> 1, 5) > 0.84 ? [230, 236, 248] : rubble('#7e7c90', 5)(X, Y), (i, j) => j > 8 - Math.sin(i / 20 * Math.PI) * 8); b.fill(2, 8, 24, 12, 4, wood('#8a6040', 4, false), (i, j) => i >= j * 0.25 && i < 24 - j * 0.25); b.box(1, 7, 26, 2, 6, plain('#6a6878', 0.7)); b.box(8, 8, 2, 12, 6, plain('#6a6878')); b.box(18, 8, 2, 12, 6, plain('#6a6878')); for (const x of [8, 20]) { b.ball(x, 21, 4, 4, 8, '#6a5a54'); b.box(x - 1, 20, 2, 2, 9, '#2a2030'); } }),
  c10_beam: make(58, 40, b => {   // pit props across the tunnel
    b.box(4, 8, 7, 29, 4, round('#96693f')); b.box(47, 8, 7, 29, 4, round('#8a6040')); b.box(1, 3, 56, 7, 7, wood('#a87a4a', 20, false)); b.box(2, 1, 9, 3, 6, plain('#6a4a34')); b.box(46, 1, 10, 3, 6, plain('#6a4a34')); for (let i = 0; i < 8; i++) { b.box(11 + i, 17 - i, 3, 3, 5, '#7a5236'); b.box(44 - i, 17 - i, 3, 3, 5, '#7a5236'); }
    for (const x of [7, 50]) { b.box(x - 1, 5, 3, 3, 9, '#5a5866'); b.box(x - 4, 26, 8, 2, 6, '#c8a468'); } b.box(2, 34, 11, 3, 6, rubble('#6a6474', 4)); b.box(45, 34, 11, 3, 6, rubble('#6a6474', 4));
  }),
  // ---------------------------------------------------------- Macao
  c10_leasehouse: make(150, 108, b => {
    const F = 105, T = '#f4ecd8', W = plaster('#ecc27c', { worn: 0.18, seed: 6, under: brick('#8a7c7c', 7, 4) }); b.box(6, 32, 138, F - 32, 0, W); b.quoins(6, 38, 26, T); b.quoins(144, 38, 26, T, 1); b.trim(4, 64, 142, T, 3, 7);
    for (let i = 0; i < 6; i++) { const x = 13 + i * 22 + (i > 2 ? 3 : 0); b.win(x, 41, 11, 18, { frame: T, shut: '#3f7a6a', panes: T, lit: i === 1 || i === 4 }); }
    for (let i = 0; i < 6; i++) { const x = 9 + i * 20 + (i > 2 ? 17 : 0); b.arch(x - 1, 70, 17, F - 70, 3, plain(T, 0.65)); hollow(b, x + 1, 72, 13, F - 72, -10, 1); if (i % 3 === 0) crate(b, x + 2, F - 11, 10, 11, -5); else if (i % 3 === 1) { b.ball(x + 7, F - 6, 4, 5, -5, '#f0f0ea'); b.box(x + 3, F - 7, 8, 1, -4, '#3a62a8'); } else sack(b, x + 7, F - 5, 5); }
    b.box(64, 66, 23, F - 66, 4, ashlar(T, 8, 6)); b.door(68, 74, 15, F - 76, { frame: T, col: '#8a3a34', z: 4, d: 3 }); b.trim(62, 65, 27, T, 3, 10); b.box(60, 22, 31, 18, 9, W); b.fill(58, 10, 35, 14, 10, plain(T, 0.65), (i, j) => Math.abs(i - 17) < j * 1.35 + 2); b.trim(58, 23, 35, T, 2, 12); b.shield(75, 27, '#3a62a8');   // the raised front
    b.roof(1, 16, 60, 16, '#b0583e', { peak: 0.1, moss: 1 }); b.roof(90, 16, 59, 16, '#b0583e', { peak: 0.1, moss: 1 }); b.box(74, 0, 2, 12, 11, round('#7a5438')); pennant(b, 76, 0, 18, '#f4ead0', '#c8382c'); paper(b, 56, 72); paper(b, 88, 72); b.pot(62, F - 6, '#3a62a8', '#e0506a'); b.pot(84, F - 6, '#3a62a8', '#e0506a'); b.leaf(3, 66, 9, 28, '#d8408a', 5);
  }),
  c10_customs: make(150, 112, b => {
    const F = 109, R = '#b83a30', G = '#2f8a6a'; b.box(3, F - 12, 144, 12, 6, (X, Y, i, j) => j < 2 ? [226, 218, 204] : ashlar('#b8b0a4', 16, 10)(X, Y)); b.box(12, 52, 126, F - 64, 0, plain('#a83428', 0.45));
    b.box(12, F - 20, 126, 8, 1, ashlar('#8e8a90', 12, 8)); for (const x of [20, 42, 90, 112]) lattice(b, x, 58, 18, 24, '#8a2c28', x === 42 || x === 90); for (const x of [13, 37, 60, 86, 109, 133]) { b.box(x, 50, 5, F - 62, 6, round('#d0483a')); b.box(x - 1, F - 15, 7, 3, 7, plain('#d8d0c4', 0.7)); b.box(x - 2, 50, 9, 4, 8, plain('#3a6ab0', 0.6)); }
    b.box(12, 46, 126, 5, 7, (X, Y, i, j) => { const q = i % 14; return q < 2 ? tones('#e0b04c')[3] : j === 0 || j === 4 ? tones('#2f6a8a')[1] : tones(q < 8 ? '#3a7ab0' : '#3a9a7a')[q % 6 === 4 ? 4 : 2]; });   // painted beams
    b.box(65, 56, 20, F - 68, 3, plain('#7a2420', 0.6)); b.box(67, 58, 16, F - 70, -2, (X, Y, i, j) => i === 7 || i === 8 ? tones('#6a1c1c')[1] : (i % 4 === 2 && j % 6 === 3) ? [240, 200, 96] : step(tones('#c23a30'), 0.6 + hash(X, Y, 2) * 0.15, X, Y)); b.box(64, F - 14, 22, 2, 8, plain('#d8d0c4', 0.8)); b.steps(62, F - 10, 26, 4, '#cfc6b8');
    glazed(b, 0, 34, 150, 18, 112, G, { up: 7, plainRidge: 1, z: 9 }); b.box(24, 27, 102, 9, 2, (X, Y, i) => i % 10 < 2 ? tones('#d0483a')[2] : tones('#7a2420')[i % 3 ? 2 : 1]); glazed(b, 10, 11, 130, 20, 74, G, { up: 7, z: 14 });
    b.box(60, 36, 30, 11, 18, plain('#e0b04c', 0.6)); b.box(62, 38, 26, 7, 18.5, plain('#22406a', 0.5)); b.ball(75, 41.5, 3, 3, 19, '#f0d080'); b.ball(75, 41.5, 1, 1, 20, '#c8402c'); for (const x of [64, 82]) { b.box(x, 41, 5, 1, 19, '#f0d080'); b.box(x + 2, 39, 1, 5, 19, '#f0d080'); } paper(b, 53, 58); paper(b, 91, 58);
    for (const x of [52, 92]) { b.box(x - 1, F - 7, 9, 7, 14, plain('#b8b0a4', 0.6)); b.ball(x + 3.5, F - 11, 4, 5, 15, '#cfc6b8'); b.box(x + 2, F - 14, 1, 1, 17, '#3a3040'); b.box(x + 5, F - 14, 1, 1, 17, '#3a3040'); }   // stone lions
  }),
  c10_shop: make(118, 92, b => {
    const F = 89, N = '#46608a'; b.box(8, 38, 102, F - 38, 0, brick('#8e8a90', 8, 4)); b.box(16, 42, 86, 34, -8, plain('#4a2c2a', 0.4)); for (let j = 0; j < 3; j++) b.box(16, 52 + j * 10, 86, 2, -4, plain('#8a5a3a', 0.7));
    for (let j = 0; j < 3; j++) for (let i = 0; i < 9; i++) { const x = 19 + i * 9 + (i > 3 ? 2 : 0), y = 52 + j * 10, k = Math.floor(hash(i, j, 8) * 4), h = [8, 5, 7, 6][k], w = [6, 7, 5, 7][k]; if (Math.abs(x - 59) < 7 && j > 0) continue; b.ball(x + w / 2, y - h / 2, w / 2, h / 2, -2, '#f4f4f0'); b.box(x + 1, y - h + (k === 1 ? 1 : 0), w - 2, 2, -1, '#f8f8f4'); b.box(x + 1, y - Math.ceil(h / 2), w - 2, 1, -1, '#3a62a8'); b.box(x + 2, y - Math.ceil(h / 2) + 1, 1, 1, -1, '#3a62a8'); }
    for (const x of [8, 49, 65, 105]) b.box(x, 38, 5, F - 38, 6, round('#c0402f')); hollow(b, 54, 58, 11, F - 58, -10); b.box(54, 56, 11, 3, 1, plain('#8a2c28')); for (const x of [14, 72]) { b.box(x, F - 14, 33, 14, 8, wood('#8a4a34', 6)); b.box(x - 1, F - 16, 35, 3, 10, plain('#c08850', 0.8)); }
    for (const [x, k] of [[18, 0], [27, 1], [37, 0], [77, 1], [87, 0], [97, 1]]) { b.ball(x + 3, F - 20, k ? 4 : 3, k ? 3 : 4.5, 11, '#f6f6f2'); b.box(x + 1, F - 20, 5, 1, 12, '#3a62a8'); if (!k) b.box(x + 2, F - 26, 3, 2, 11, '#f6f6f2'); }
    glazed(b, 0, 16, 118, 25, 74, N, { up: 7, gold: '#c8ccd8' }); b.box(41, 34, 36, 12, 18, plain('#7a2420', 0.6)); b.box(43, 36, 32, 8, 18.5, plain('#d8a840', 0.55)); b.ball(59, 40, 4, 3.5, 19, '#f4f4f0'); b.box(56, 40, 7, 1, 20, '#3a62a8'); for (const x of [47, 67]) b.box(x, 39, 5, 2, 19, '#5a2420'); paper(b, 32, 46); paper(b, 80, 46);
  }),
  c10_junk: afloat(126, 92, b => {
    mast(b, 28, 24, 42); mast(b, 62, 4, 62); mast(b, 98, 22, 42);
    hull(b, 6, 56, 114, 32, 4, '#9a6238', { top: u => u < 0.5 ? Math.max(0, 9 - Math.pow((0.5 - u) * 2, 2) * 9) : Math.max(0, 9 - Math.pow((u - 0.5) * 2, 2) * 12), bow: 18, stern: 10, wale: '#6a3a28', rail: '#c8402c', band: (i, r) => i % 20 < 10 && i > 12 && i < 100 ? tones('#c8402c')[r === 0 ? 3 : 2] : tones('#e8d8b0')[2] });
    b.ball(20, 70, 4, 4, 9, '#f8f4e8'); b.ball(19, 70, 2, 2, 10, '#1a1424'); b.box(88, 50, 26, 12, 5, wood('#a8683c', 5)); b.win(94, 53, 5, 5, { z: 5, lit: 1 }); b.win(104, 53, 5, 5, { z: 5, lit: 1 }); b.box(86, 47, 30, 4, 10, round('#8a3a2c', false));   // the painted eye
    const bat = (x, y, w, h) => { b.fill(x, y, w, h, 11, (X, Y, i, j) => j % 7 === 0 ? tones('#6a4028')[2] : j % 7 === 1 ? tones('#e0a060')[4] : step(tones('#c87a44'), 0.82 - i / w * 0.55 + (noise(i, j, 7, 3) - 0.5) * 0.2, X, Y), (i, j) => { const v = j / h; return i >= 5 * (1 - v) && i < w - 7 * (1 - v) * (1 - v) + (j % 7 === 0 ? 2 : 0) && j >= (1 - i / w) * 5 ? Math.sin(v * 3) * 2 : false; }); }; bat(12, 28, 30, 30); bat(42, 8, 42, 50); bat(86, 26, 26, 22); pennant(b, 65, 0, 16, '#c8402c', '#e8b040');
    crate(b, 48, 58, 10, 7, 3); b.box(118, 60, 3, 26, 9, wood('#7a4a30', 3));
  }),
  c10_dutchship: afloat(150, 124, b => {
    mast(b, 42, 6, 86); mast(b, 82, 2, 90); mast(b, 120, 26, 60); for (const [m, l, r] of [[43, 24, 60], [83, 66, 102]]) for (const q of [l, l + 8, r - 8, r]) line(b, m, 12, q, 90, 3, '#5a4a48');
    hull(b, 6, 72, 138, 47, 4, '#8a5a38', { top: u => u < 0.16 ? 6 : u > 0.86 ? 0 : u > 0.7 ? 6 : 14, bow: 18, stern: 6, wale: '#3a2830', rail: '#e0b04c', band: (i, r) => i > 12 && i < 124 && i % 13 < 6 ? (r === 0 ? [226, 178, 80] : DARK) : tones('#e0b04c')[r === 0 ? 3 : 2] });
    for (let i = 0; i < 6; i++) b.box(28 + i * 13, 98, 5, 5, 9, (X, Y, u, v) => u === 0 || v === 0 ? [150, 60, 44] : DARK); for (const x of [108, 118, 128]) b.win(x, 78, 6, 7, { z: 8, frame: '#e0b04c', lit: 1 }); b.box(104, 74, 36, 2, 12, plain('#e0b04c', 0.7)); b.box(138, 62, 4, 7, 8, '#ffd880', 1); b.box(137, 60, 6, 2, 9, '#4a3a3a');
    line(b, 14, 80, 0, 66, 10, '#7a5438'); line(b, 14, 81, 0, 67, 10, '#5a3e2c'); b.ball(9, 84, 4, 4, 9, '#e0b04c'); sail(b, 28, 12, 30, 24); sail(b, 24, 42, 38, 34); sail(b, 68, 8, 32, 26); sail(b, 63, 40, 42, 38); lateen(b, 110, 34, 28, 30);
    const flag = (x, y, w) => b.fill(x, y, w, 10, 13, (X, Y, i, j) => { const k = j - Math.round(Math.sin(i / 3)); return tones(k < 4 ? '#d8762c' : k < 7 ? '#f4f0e4' : '#3a62a8')[2 + (Math.sin(i / 3) > 0 ? 1 : 0)]; }, (i, j) => { const s = Math.round(Math.sin(i / 3)); return j >= 1 + s && j < 9 + s; }); flag(45, 0, 16); flag(85, 0, 14); flag(123, 20, 20);
  }),
};
export { sail, mirror, cross };   // shared with chapter 16

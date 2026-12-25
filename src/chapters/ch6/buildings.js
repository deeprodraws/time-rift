// Every building of chapter 6, drawn with src/core/facade.js. Each place has its own way of building:
//   London          oak frames leaning over the street, red tiles, grey stone for the great halls
//   England 1100s   round arches, thick stone, split oak boards and thatch, a century and more older than London
//   Constantinople  bands of red brick and pale stone, lead domes, soot from the sack of 1204
//   Russia          round logs and wood shingles, then white stone and gold once Moscow grows rich
//   France          the cream stone of Amiens cathedral, tall slate roofs, painted plaster
import { build, brick, ashlar, plaster, rubble, wood, plain, round, thatched, tones } from '../../core/facade.js';
import { hash, step, noise } from '../../core/land.js';
import { make, keep, slate, scales, thatch, lites, frame, jetty, gable, cone, drum, crenel, stack, dormer, pointed, lancet, barrel, bale, sign, hollow } from '../ch11/buildings.js';
import { boards, onion, tent, logWall, carved, plankDoor, woodpile, scales as shingles } from '../ch14/buildings.js';

const OAK = '#4c3226', GOLD = '#e0b048', IRON = '#2e2a38', SLATE = '#55627a', TILE = '#a4503a';
const PORT = keep(ashlar('#c0b8a8', 12, 7)), WARM = keep(ashlar('#d6c8a6', 12, 7)), FLINT = keep(rubble('#9a948c', 6)), OLDST = keep(ashlar('#bcae90', 9, 6)), AMIENS = keep(ashlar('#e4d6b4', 11, 7)), FOOT = keep(ashlar('#918b8a', 13, 8));
const banded = (stone, red, s = 1) => keep((x, y) => { const d = y % 17; return d < 7 ? brick(red, 6, 3)(x, y + 2) : ashlar(stone, 11, 5)(x, y); });
const BYZ = banded('#dcc4a0', '#b4644c'), BYZ2 = banded('#e6d4b4', '#c07a5c');
const line = (b, x0, y0, x1, y1, z, m, t = 2) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let k = 0; k <= n; k++) b.box(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, t, t, z, m); };
const pole = (b, x, y, h, z, w = 2) => b.box(x, y, w, h, z, round('#9a7248'));
const rail = (b, x, y, w, z) => b.box(x, y, w, 2, z, wood('#c09a64', 7, false));
// a statue in its niche: a crown, a face, a long robe
const king = (b, x, y, h, z, T) => { b.fill(x, y, 7, h, z - 3, plain('#5c5058', 0.5), pointed(7)); b.box(x + 2, y + 5, 3, h - 5, z + 1, round(T)); b.box(x + 2, y + 2, 3, 3, z + 1.6, plain(T, 0.9)); b.box(x + 1, y + 7, 5, 4, z + 1.4, round(T)); };
// a great wheel of coloured glass, stone spokes between the petals
const rose = (b, cx, cy, r, z, T, n = 12) => {
  const G = ['#3a5cb0', '#b83a48', '#e0a848', '#3f86a8']; b.ball(cx, cy, r + 3, r + 3, z + 2, T); b.ball(cx, cy, r + 1, r + 1, z + 0.5, '#8a7a66');
  b.fill(cx - r, cy - r, r * 2, r * 2, z - 3, (X, Y, i, j) => { const u = i + 0.5 - r, v = j + 0.5 - r, d = Math.hypot(u, v), a = (Math.atan2(v, u) / 6.2832 + 1) * n % n, f = a % 1; if (d < r * 0.24) return tones(G[2])[d < 1.4 ? 4 : 3]; if (d < r * 0.32 || Math.abs(d - r * 0.68) < 0.8 || f * d * 0.52 < 0.9) return tones(T)[2]; const k = Math.floor(a) + (d > r * 0.68 ? 1 : 0); return tones(G[k % 4])[1 + Math.floor(hash(X >> 1, Y >> 1, 3) * 3)]; }, (i, j) => Math.hypot(i + 0.5 - r, j + 0.5 - r) <= r, 1);
};
// a round arch cut into thick stone, with zigzag carving
const norman = (b, cx, y, w, h, z, T) => { for (const [k, d] of [[8, 4], [4, 2.5]]) b.arch(cx - w / 2 - k, y - k, w + k * 2, h + k, z + d, (X, Y, i, j) => { const W = w + k * 2, a = Math.atan2(j - W / 2, i - W / 2), q = j < W / 2 ? a * W / 4 : j / 2; return tones(T)[Math.abs(((q % 3) + 3) % 3 - 1.5) < 0.8 ? (k > 4 ? 1 : 2) : 3]; }); };

// ---------------------------------------------------------------- London town houses: narrow, tall, each floor leaning out
const town = (h, o) => make(56, h, (b, F) => {
  const O = o.oak || OAK, W = o.wall, t1 = F - 26, t2 = t1 - 20;
  if (o.stone) { b.box(7, t1, 42, 26, 0, o.stone); } else frame(b, 7, t1, 42, 26, 0, W, '  ', { oak: O }); b.box(6, F - 5, 44, 5, 2.5, FLINT);
  b.door(o.dx ?? 22, F - 21, 12, 19, { frame: O, col: o.door, d: 2, arch: !!o.arch }); o.front(b, F, O);
  jetty(b, 4, t1 - 3, 48, 2, O); frame(b, 5, t2, 46, 18, 4, W, o.brace || '/ \\', { oak: O }); lites(b, 20, t2 + 4, 16, 9, 3, O, { z: 4, bare: 1, lit: o.lit });
  if (o.gable) {
    const g = t2 - 24; jetty(b, 2, t2 - 3, 52, 6, O); if (o.stack) stack(b, o.stack, g + 1, 7, 20, 5, FLINT, '#a89c8c', 0); gable(b, 2, g, 52, 26, 8, W, O, 4); b.box(10, g + 18, 36, 2, 9.5, plain(O)); b.box(27, g + 5, 2, 13, 9.5, plain(O)); for (const s of [-1, 1]) line(b, 28 + s * 3, g + 17, 28 + s * 9, g + 9, 9.4, plain(O)); lites(b, 24, g + 19, 8, 6, 2, O, { z: 8, bare: 1, lit: o.loft }); b.box(27, g - 5, 2, 6, 12, plain(O));
  } else { const r = t2 - 19; if (o.stack) stack(b, o.stack, r - 8, 8, 18, 12, FLINT, '#a89c8c', 0); b.roof(0, r, 56, 18, o.roof || TILE, { mat: (o.mat || scales)(o.roof || TILE, 1), peak: 0.08 }); if (o.dorm) dormer(b, o.dorm, r + 5, 11, 10, 11, W, o.roof || TILE, { frame: O, lit: o.loft }); }
  if (o.more) o.more(b, F, t1, t2, O);
});
const LIMEW = (hex, s, worn = 0.12) => plaster(hex, { worn, seed: s, under: wood('#a88458', 2, false) });
// a clothier's open shop front: a board let down on chains, rolls and folded cloth on it
const counter = (cols, hang) => (b, F, O) => {
  b.box(8, F - 21, 13, 12, -8, hollow(F - 22, 14)); for (let i = 0; i < 3; i++) { b.box(9 + i * 4, F - 20, 3, 7, -4, (X, Y, u) => tones(cols[i % cols.length])[u === 0 ? 3 : u === 2 ? 1 : 2]); }
  b.box(6, F - 10, 17, 3, 8, wood('#a87c4c', 6, false)); cols.forEach((c, i) => { b.box(7 + i * 4, F - 13 + (i % 2), 4, 3 - (i % 2), 9, (X, Y, u, v) => tones(c)[v === 0 ? 4 : 2]); }); b.box(7, F - 7, 1, 5, 4, '#6a4a34'); b.box(20, F - 7, 1, 5, 4, '#6a4a34');
  b.box(5, F - 25, 19, 4, 9, (X, Y, i, j) => tones(j < 1 ? O : Math.floor(i / 3) % 2 ? '#efe2c4' : cols[0])[j === 3 ? 1 : 3]);
  lites(b, 39, F - 19, 7, 8, 2, O, { bare: 1, lit: 1 }); if (hang) { b.box(36, F - 26, 14, 2, 9, plain(O, 0.7)); b.box(38, F - 24, 10, 13, 9, (X, Y, i, j) => tones(hang)[i % 4 === 3 ? 1 : i % 4 === 0 ? 4 : 2]); }
};
const plainFront = (lit, pot) => (b, F, O) => { lites(b, 11, F - 19, 7, 8, 2, O, { bare: 1, lit }); lites(b, 38, F - 19, 7, 8, 2, O, { bare: 1, lit: !lit }); if (pot) b.pot(11, F - 6, '#9a5a40', pot); };
const wool = (b, x, y, z = 9) => { b.ball(x + 5, y + 4, 5, 4, z, '#efe6d2'); b.box(x + 3, y + 1, 1, 7, z + 0.5, '#9a8058'); b.box(x + 7, y + 1, 1, 7, z + 0.5, '#9a8058'); };

// ---------------------------------------------------------------- old thatched cottages, low and thick walled
const cruck = (h, o) => make(56, h, (b, F) => {
  const t = F - 27; b.box(7, t, 42, 27, 0, o.wall); if (o.crucks) { for (const s of [0, 1]) line(b, s ? 46 : 8, F - 6, s ? 36 : 18, t, 2, plain('#5a3c2a')); } b.box(5, F - 6, 46, 6, 2.5, FLINT); plankDoor(b, 23, F - 20, 10, 18, { frame: '#6a4a30', col: o.door });
  for (const x of [11, 38]) { b.win(x, t + 9, 6, 7, { frame: '#6a4a30', lit: x === o.lit }); b.box(x + 3, t + 9, 1, 7, 1, '#6a4a30'); } thatch(b, 0, 6, 56, t - 5, o.straw, o.peak || 0.26); b.fill(25, 3, 7, 5, 13, (X, Y) => step([[34, 24, 32], [62, 46, 46]], hash(X, Y, 1), X, Y));
  if (o.more) o.more(b, F, t);
});
const STRAW = '#c4a05a';

// ---------------------------------------------------------------- Byzantine houses
const byz = (h, o) => make(56, h, (b, F) => {
  const t = 17; b.box(6, t, 44, F - t, 0, o.wall); b.box(5, F - 5, 46, 5, 2, ashlar('#a89c90', 10, 6)); b.door(22, F - 23, 12, 21, { frame: '#d8c4a0', col: o.door, d: 3 });
  for (const x of [10, 39]) b.win(x, F - 20, 7, 10, { arch: 1, frame: '#d8c4a0', lit: x === o.lit, bars: IRON }); const y = t + 5; o.up(b, y, F);
  b.trim(4, t - 3, 48, '#dcc8a4', 2, 5); for (let i = 0; i < 12; i++) b.box(5 + i * 4, t, 2, 2, 5, plain('#b06a50', 0.4 + (i % 2) * 0.3)); if (o.flat) { b.box(5, t - 8, 46, 6, 2, o.wall); b.trim(4, t - 10, 48, '#dcc8a4', 2, 5); for (const x of [9, 40]) b.pot(x, t - 14, '#b8623f', o.flat); } else b.roof(2, t - 15, 52, 12, '#b0563c', { peak: 0.12 }); if (o.more) o.more(b, F);
});
// a lead dome with ribs, standing on a ring of windows
const leadDome = (b, cx, y, rx, ry, z, o = {}) => {
  const t = tones(o.hex || '#8c9cb0'); b.fill(cx - rx, y, rx * 2, ry, z, (X, Y, i, j) => { const v = (ry - j - 0.5) / ry, w = Math.sqrt(1 - v * v) * rx, u = Math.max(-1, Math.min(1, (i + 0.5 - rx) / w)), a = (Math.asin(u) / 3.1416 + 0.5) * (o.n || 14); if (a % 1 < 0.12) return t[u < 0 ? 4 : 1]; return step(t, 0.92 - Math.abs(u + 0.4) * 0.6 - (j > ry - 3 ? 0.14 : 0) + (noise(X, Y, 7, 4) - 0.5) * 0.3, X, Y); }, (i, j) => { const u = (i + 0.5 - rx) / rx, v = (ry - j - 0.5) / ry; return u * u + v * v <= 1 ? (1 - Math.abs(u)) * 3 : false; });
};
const ringWin = (b, x, y, w, h, n, z, T) => { b.box(x, y, w, h, z, plain(T, 0.55)); for (let i = 0; i < n; i++) { const X = Math.round(x + (i + 0.5) * w / n) - 1; b.arch(X - 1, y + 2, 5, h - 3, z + 1.4, plain(T, 0.85)); b.arch(X, y + 3, 3, h - 4, z - 4, i % 3 === 1 ? '#f0c060' : '#2c2440', i % 3 === 1); } };

// ---------------------------------------------------------------- mosaic of Christ the Redeemer, torn or whole
const mosaic = whole => make(116, 82, (b, F) => {
  b.box(6, 22, 104, F - 22, 0, BYZ); b.box(4, F - 6, 108, 6, 3, FOOT); b.trim(4, 20, 108, '#e4d2ae', 3, 5); for (let i = 0; i < 17; i++) b.box(8 + i * 6, 25, 3, 2, 4, plain('#e4d2ae', 0.6));
  for (const x of [9, 94]) { b.arch(x, 36, 13, F - 44, 2, plain('#e0cca4', 0.7)); b.arch(x + 2, 38, 9, F - 47, -3, BYZ2); b.box(x + 5, 46, 3, 14, -1, '#d8a848'); b.box(x + 2, 50, 9, 3, -1, '#d8a848'); }
  b.arch(27, 2, 62, F - 6, 5, (X, Y, i, j) => tones('#dcc8a0')[(i + j) % 6 < 2 ? 1 : 3]); for (const x of [25, 85]) b.column(x, 34, 6, F - 40, '#b06a5a', 9);
  const cx = 58, holes = [[40, 21], [71, 16], [46, 46], [66, 55], [36, 58]];
  b.arch(32, 7, 52, F - 13, 1, (X, Y, i, j) => {
    if (!whole) for (const [a, c] of holes) if (Math.hypot(X - a - 3, (Y - c - 3) * 1.1) < 4.6 + hash(X >> 1, Y >> 1, 3) * 1.8) return tones('#8a6a5c')[hash(X, Y, 1) > 0.5 ? 1 : 0];
    const u = X + 0.5 - cx, v = Y, h = Math.hypot(u, v - 27), T = (hex, k = 0) => { const q = hash(X >> 1, Y >> 1, 9); return tones(hex)[Math.max(0, Math.min(4, 2 + k + (q > 0.72 ? 1 : q < 0.24 ? -1 : 0)))]; }, face = Math.hypot(u / 7, (v - 27) / 9);
    if (face < 1) { if (v === 25 && Math.abs(Math.abs(u) - 3) < 1.6) return [44, 26, 34]; if (v === 23 && Math.abs(Math.abs(u) - 3) < 2) return [92, 56, 38]; if (Math.abs(u) < 0.8 && v > 24 && v < 30) return T('#c89068'); if (v > 31 && Math.abs(u) < 5.4) return v === 33 && Math.abs(u) < 2 ? T('#b8564a') : T('#6a4230'); return T('#ecc49c', u > 3 ? -1 : 0); }
    if (Math.hypot(u / 9.4, (v - 25) / 9.6) < 1 || (Math.abs(Math.abs(u) - 8) < 2.4 && v > 24 && v < 40)) return T('#6a4230');
    if (h < 17) { if (h > 15) return T('#8a2f34'); return (Math.abs(u) < 2.4 || Math.abs(v - 27) < 2.4) ? T('#c8463e') : T('#f8dc88', 1); }
    if (Math.hypot(u + 17, v - 52) < 4 || (Math.abs(u + 17) < 1.8 && v > 44 && v < 52)) return T('#ecc49c'); if (u > 9 && u < 21 && v > 48 && v < 64) return u < 11 || u > 19 || v < 50 || v > 62 || (Math.abs(u - 15) < 1 && v > 52 && v < 60) || (Math.abs(v - 55) < 1 && u > 12 && u < 18) ? T('#e8b84a', 1) : T('#8a2f34');
    if (v > 38 && Math.abs(u) < 9 + (v - 38) * 0.75) { const fold = Math.sin(u * 0.7 + v * 0.12) * 1.1; return u > -7 + (v - 40) * 0.36 && u < 12 + (v - 40) * 0.1 ? T(Math.abs(u - 2) < 1.4 ? '#e8b84a' : '#7e2c4a', Math.round(fold)) : T('#35549e', Math.round(fold)); }
    return T('#dfae44', hash(X, Y, 12) > 0.9 ? 2 : 0);
  });
  if (!whole) { for (let i = 0; i < 12; i++) b.box(34 + i * 4 + (i % 3), F - 4 + (i % 2) * 2, 2, 2, 7, tones(['#dfae44', '#35549e', '#7e2c4a'][i % 3])[3].reduce((s, v) => s + Math.round(v).toString(16).padStart(2, '0'), '#')); } else { for (const x of [28, 82]) { b.box(x, F - 14, 6, 11, 10, round('#d8a848')); b.box(x + 2, F - 18, 2, 4, 10, '#fff0b0', 1); } }
});

// ---------------------------------------------------------------- Moscow: log town, then white stone and gold
const moscow = rich => make(156, 132, (b, F) => {
  if (rich) {
    const T = '#f6f0e2', W = keep(ashlar('#e8e0d0', 11, 6)), D = (cx, y, r, dw, base, z) => { const h = Math.round(r * 2.5); onion(b, cx, y, r, z, '#dca63c', 'ribs'); drum(b, cx - dw / 2, y + h - 2, dw, base - y - h + 2, z - 1, W); b.trim(cx - dw / 2 - 1, y + h - 2, dw + 2, T, 2, z + 1); for (let i = 0; i < Math.max(1, Math.floor(dw / 7)); i++) b.arch(cx - dw / 2 + 3 + i * 7, y + h + 3, 3, base - y - h - 5, z - 5, '#2c2440'); };
    D(52, 32, 8, 12, 72, -14); D(104, 32, 8, 12, 72, -14); D(78, 13, 13, 20, 70, -12); b.box(42, 68, 72, 30, -10, W); for (let i = 0; i < 3; i++) { b.fill(42 + i * 24, 60, 24, 13, -8, plain(T, 0.7), (u, v) => Math.hypot(u - 11.5, v - 12.5) < 12.4); b.fill(45 + i * 24, 63, 18, 10, -9, plain(['#4a6a9a', '#c8604a', '#4a6a9a'][i], 0.6), (u, v) => Math.hypot(u - 8.5, v - 9.5) < 8.6); lancet(b, 50 + i * 24, 76, 7, 14, T, -9, i !== 1); }
    for (const [x, c] of [[8, '#7a5a44'], [126, '#6a5a4e']]) { b.box(x, 68, 24, 24, -12, W); b.roof(x - 3, 56, 30, 13, c, { mat: shingles(c, 5, 4), peak: 0.2, z: -6 }); }
    b.box(4, 90, 148, F - 90, 0, W); b.box(3, F - 9, 150, 9, 3, FOOT); for (let x = 5; x < 148; x += 10) { b.fill(x, 81, 7, 10, 1, W, (u, v) => v > 2 || Math.abs(u - 3) > 2 - v); b.box(x - 1, 90, 9, 1, 3, plain(T, 0.7)); } for (const x of [22, 40, 112, 130]) b.win(x, 104, 3, 9, { frame: T });
    for (const x of [2, 138]) { drum(b, x, 80, 16, F - 80, 6, W); b.trim(x - 1, 86, 18, T, 2, 9); tent(b, x + 8, 58, 18, 21, 8, '#a8483c', {}); b.box(x + 7, 50, 2, 9, 9, GOLD); b.win(x + 6, 98, 4, 9, { frame: T, z: 6 }); b.box(x - 1, F - 9, 18, 9, 9, FOOT); }
    b.box(58, 66, 40, F - 66, 6, W); b.quoins(58, 82, F - 84, '#c8b8a4'); b.quoins(98, 82, F - 84, '#c8b8a4', 1); b.trim(56, 78, 44, T, 3, 10); for (let i = 0; i < 4; i++) { const X = 58 + i * 11; b.fill(X, 58, 7, 9, 8, W, (u, v) => v > 2 || Math.abs(u - 3) > 2 - v); } tent(b, 78, 34, 30, 25, 9, '#3f7f62', {}); b.box(77, 24, 2, 11, 10, GOLD); b.box(79, 25, 8, 5, 10, '#c23a34');
    b.box(71, 84, 14, 11, 9, plain('#e4b850', 0.7)); b.box(73, 85, 10, 9, 8, '#2f4a8a'); b.ball(78, 89, 3, 3, 9, '#f0d49a'); b.box(76, 91, 4, 3, 9, '#a83a34'); b.arch(66, F - 34, 24, 34, 9, plain(T, 0.7)); b.door(69, F - 28, 18, 27, { frame: '#c8b8a4', col: '#80482e', z: 5, d: 1 }); b.steps(64, F - 2, 28, 1, '#ccc4bc');
  } else {
    const L = '#94643e', D = '#7c5438'; logWall(b, 54, 44, 48, 40, -10, '#a87448'); b.roof(48, 34, 60, 16, '#6e5a4c', { mat: boards('#75604e'), peak: 0.14, z: -4 }); onion(b, 78, 16, 7, -2, '#7e8894', 'scales'); b.box(75, 32, 7, 5, -3, wood(L, 3));
    logWall(b, 12, 62, 32, 26, -11, D); b.roof(8, 48, 40, 18, '#8a7a5a', { mat: thatched('#a08c58'), peak: 0.18, z: -5, noRidge: 1 }); for (let i = 0; i < 5; i++) b.box(116 + i * 6, 58 + Math.round(hash(i, 2, 4) * 16), 4, 30, -11, wood('#3e2e34', 2));   // a house that burned in the raid
    for (let i = 0; i < 27; i++) { const x = 4 + i * 5.5, top = 74 + Math.round(hash(i, 1, 6) * 4) + (i > 21 && i < 25 ? 9 : 0); b.fill(x, top, 5, F - top, 0 + (i % 2), (X, Y, u, v) => i > 20 && i < 26 && v < 16 ? tones('#4a3638')[1 + (hash(X, Y, 2) > 0.6)] : v % 23 === 22 ? tones(L)[1] : round(i % 3 ? L : '#a67448')(X, Y, u, v, 5, 40), (u, v) => Math.abs(u - 2) <= v); } for (const y of [90, 112]) b.box(3, y, 150, 3, 3, round('#6a4632', false));
    logWall(b, 56, 58, 44, F - 58, 6, L, { end: '#c8965e' }); b.box(52, 72, 52, 4, 11, wood('#a87848', 6, false)); for (let i = 0; i < 9; i++) b.box(53 + i * 6, 64, 3, 9, 12, round('#a87848')); b.box(56, 60, 44, 6, 2, hollow(56, 16)); b.roof(48, 42, 60, 18, '#6a5648', { mat: boards('#705c4c'), peak: 0.24, z: 14 }); b.box(77, 30, 2, 12, 15, '#5a4030'); b.fill(79, 31, 12, 7, 15, plain('#8a7a5a'), (u, v) => u < 9 || v % 4 !== 2);
    b.box(66, F - 30, 24, 28, -4, hollow(F - 34, 34)); for (const x of [66, 84]) b.box(x, F - 30, 6, 28, 5, wood('#7a5236', 3)); b.box(62, F - 34, 32, 5, 10, round('#b08450', false)); for (const x of [62, 90]) b.box(x, F - 30, 4, 28, 9, round('#a87848')); woodpile(b, 112, F - 6, 5, 3, 8); barrel(b, 40, F - 11, 7); barrel(b, 30, F - 10, 7); b.box(13, 96, 14, 14, 4, wood('#a87c50', 4, false));
  }
});
const izba = (h, o) => make(56, h, (b, F) => {
  const t = F - 31; b.box(5, F - 3, 46, 3, 2, FLINT); logWall(b, 7, t, 42, 29, 0, o.log, { end: o.end || '#c8965e' }); for (const x of [11, 38]) carved(b, x, t + 12, 6, 8, { c: '#cdb88e', a: o.a, lit: x === o.lit }); plankDoor(b, 23, F - 20, 10, 18, { col: o.door, frame: '#a87c50' });
  if (o.straw) { thatch(b, 0, 9, 56, t - 7, o.straw, 0.2); for (const x of [12, 26, 40]) line(b, x, 8, x + 4, t - 2, 12, round('#7a5c40'), 1); } else { b.roof(0, 10, 56, t - 10, o.roof, { mat: boards(o.roof), peak: 0.16 }); }
  for (const s of [0, 1]) { b.box(s ? 44 : 8, 5, 4, 5, 13, round('#8a6440')); b.box(s ? 47 : 5, 5, 4, 2, 13, plain('#8a6440')); } if (o.more) o.more(b, F, t);
});

// ---------------------------------------------------------------- Amiens cathedral, half built and finished
const cathedral = done => make(216, 158, (b, F) => {
  const T = '#f2e6c6', W = AMIENS, D = '#b8a488';
  // the long body behind, its windows, and the flying supports that hold it up
  b.box(30, 78, 156, F - 78, -16, W); b.roof(26, 52, 164, 26, SLATE, { mat: slate(SLATE), peak: 0.02, z: -10 }); for (const x of [36, 176]) lancet(b, x - 4, 88, 9, 30, T, -16);
  if (done) { cone(b, 108, 14, 9, 42, '#6a7a8c', -9, { up: 6 }); }
  for (const s of [0, 1]) { const X = v => s ? 215 - v : v; for (const [px, top] of [[5, 92], [24, 82]]) { const x = s ? X(px) - 9 : px; b.box(x, top, 10, F - top, -6 + (px > 9 ? -3 : 0), W); b.box(x - 1, top + 22, 12, 3, -3, plain(T, 0.7)); b.box(x - 1, F - 22, 12, 22, -2, W); cone(b, x + 5, top - 17, 9, 18, '#e4d6b4', -3, { up: 2, metal: T }); }
    for (const [y0, l, z] of [[92, 34, -5], [112, 34, -5]]) for (let k = 0; k <= l; k++) { const y = y0 - k * 0.62 + Math.sin(k / l * 3.14) * -3, x = X(12 + k); b.box(x, y, 1, 5, z, k % 6 ? plain(T, 0.7) : plain(D)); b.box(x, y + 5, 1, 2, z - 1, plain(D, 0.3)); } }
  // the west front
  b.box(50, 60, 116, F - 60, 0, W); b.box(48, F - 7, 120, 7, 5, ashlar('#c4b494', 12, 7));
  b.fill(84, 32, 48, 30, 0, W, (i, j) => Math.abs(i + 0.5 - 24) <= (j + 1) * 0.8); gable(b, 84, 32, 48, 29, 0, W, T); b.cross(108, 22, 10, T); lancet(b, 105, 44, 6, 10, T, 0, 1); rose(b, 108, 78, 14, 1, T);
  b.trim(48, 95, 120, T, 2, 5); for (let i = 0; i < 13; i++) king(b, 52 + i * 8.7, 98, 14, 4, T); b.trim(48, 112, 120, T, 2, 6);
  // three deep doorways, ring inside ring
  for (const [cx, w, h] of [[67, 30, 34], [149, 30, 34], [108, 40, 41]]) {
    gable(b, cx - w / 2 - 2, F - h - 13, w + 4, Math.round(w * 0.62), 8, W, T); b.ball(cx, F - h - 2, 3, 3, 12, T);
    for (let k = 0; k < 5; k++) b.fill(cx - w / 2 + k * 2, F - h + k * 2, w - k * 4, h - k * 2, 7 - k * 2, (X, Y, i, j) => tones(k % 2 ? D : T)[(i + j) % 4 === 0 ? 1 : k > 2 ? 2 : 3], pointed(w - k * 4)); const n = w - 20; b.fill(cx - n / 2, F - h + 10, n, h - 10, -6, hollow(F - h, h), pointed(n));
    b.box(cx - n / 2, F - h + 18, n, 3, -2, plain(T, 0.6)); b.box(cx - n / 2, F - h + 21, n, h - 21, -4, wood('#8a4c30', 3)); b.box(cx - 0.5, F - h + 21, 1, h - 21, -3, '#4a2820'); for (const s of [-1, 1]) king(b, cx + s * (n / 2 + 4) - 3, F - 20, 18, 5, T); }
  const tower = (x, top) => {
    b.box(x, top, 36, F - top, 6, W); for (const X of [x - 3, x + 32]) { b.box(X, top + 4, 7, F - top - 4, 10, W); for (const y of [top + 44, 96, 126]) if (y < F) b.box(X - 1, y, 9, 3, 13, plain(T, 0.75)); }
    for (const y of [top + 6, top + 48]) if (y < 92) { for (const X of [x + 7, x + 20]) { b.fill(X - 1, y - 1, 11, 38, 7.5, plain(T, 0.75), pointed(11)); b.fill(X + 1, y + 2, 7, 34, -2, (px, py, i, j) => j % 5 === 4 && y < top + 20 ? tones('#8a7a78')[1] : [40, 32, 54], pointed(7)); b.box(X + 4, y + 8, 1, 28, 4, plain(T)); } b.trim(x - 3, y + 38, 42, T, 2, 12); }
    for (let i = 0; i < 6; i++) b.box(x + i * 6.4, top - 5, 4, 5, 8, plain(T, 0.7)); b.trim(x - 3, top - 1, 42, T, 2, 12);
    for (const X of [x - 3, x + 32]) cone(b, X + 3.5, top - 12, 8, 15, '#e4d6b4', 11, { up: 1, metal: T });
  };
  // the towers stand on the side doorways, so they stop above them
  const keepF = b.fill, clip = y1 => { b.fill = (x, y, w, h, z, m, inside, glow) => keepF(x, y, w, h, z, m, inside ? (i, j) => Math.round(y) + j < y1 && inside(i, j) : (i, j) => Math.round(y) + j < y1, glow); };
  clip(95); tower(49, 18);
  if (done) { tower(131, 25); b.fill = keepF; }
  else {
    clip(95); b.box(131, 66, 36, 32, 6, W); for (const X of [138, 151]) b.fill(X, 72, 9, 26, -2, () => [40, 32, 54], pointed(9)); for (let i = 0; i < 9; i++) b.box(131 + i * 4, 62 + (i * 5) % 7 - 2, 4, 6, 6, W); b.fill = keepF;
    for (const x of [127, 141, 156, 170]) pole(b, x, 28, 68, 16); for (const y of [38, 56, 74, 90]) { rail(b, 124, y, 52, 17); for (let i = 0; i < 3; i++) line(b, 128 + i * 15, y + 14, 141 + i * 15, y + 2, 15, round('#8a6440'), 1); } for (let j = 0; j < 9; j++) b.box(144, 40 + j * 5, 7, 1, 18, '#c09a64'); pole(b, 143, 38, 52, 18, 1); pole(b, 151, 38, 52, 18, 1);
    for (const [x, y] of [[130, 52], [160, 52], [135, 70]]) b.box(x, y, 8, 5, 19, ashlar('#e4d6b4', 8, 5));
    // the crane a man turns by walking inside its wheel
    pole(b, 176, 12, 84, 18, 3); rail(b, 146, 12, 38, 19); line(b, 176, 30, 160, 14, 18, round('#8a6440')); b.box(148, 14, 1, 20, 18, '#d8c090'); b.box(143, 32, 11, 7, 19, W); b.ball(184, 58, 13, 13, 18, '#8a6040'); b.ball(184, 58, 10, 10, 15, '#4a342c'); for (let a = 0; a < 8; a++) line(b, 184, 58, 184 + Math.cos(a * 0.785) * 11, 58 + Math.sin(a * 0.785) * 11, 17, round('#a87c50'), 1); b.box(182, 55, 4, 9, 19, '#4a6a8a'); b.box(182, 51, 4, 4, 19, '#e0b890'); b.box(172, 95, 20, 3, 18, wood('#a87c50', 5, false)); pole(b, 174, 98, F - 98, 17, 3); pole(b, 188, 98, F - 98, 17, 3);
  }
  b.fill = keepF; b.steps(92, F - 2, 32, 1, '#cdbf9e');
});

export const BUILDINGS = {
  // ================================================================ London
  c6_parliament: make(192, 111, (b, F) => {
    const T = '#dcd2bc'; b.box(26, 58, 140, F - 58, 0, PORT); b.box(24, F - 8, 144, 8, 3, FOOT); b.trim(26, 88, 140, T, 2, 3);
    for (let i = 0; i < 6; i++) { const x = 33 + i * 20 + (i > 2 ? 16 : 0); lancet(b, x, 64, 9, 21, T, 0, i % 2); b.box(x - 6, 60, 4, F - 60, 5, PORT); b.box(x - 7, 78, 6, 2, 8, plain(T, 0.7)); if (i < 2 || i > 3) b.win(x + 1, 93, 7, 7, { frame: T, bars: IRON }); }
    b.roof(20, 30, 152, 27, SLATE, { mat: slate(SLATE), peak: 0.02 }); for (const x of [46, 70, 122, 146]) dormer(b, x, 42, 9, 9, 11, plain('#6a5a50'), SLATE); b.box(91, 17, 10, 14, 12, wood('#6a5a54', 3)); b.arch(93, 20, 6, 9, 7, '#2a2034'); cone(b, 96, 2, 14, 16, SLATE, 13, { up: 1 });
    // the porch, wide open for the lords and the townsmen
    b.box(76, 58, 40, F - 58, 6, PORT); gable(b, 74, 36, 44, 24, 6, PORT, T); b.shield(96, 47, '#b8342e', '#b8342e'); b.box(93, 50, 6, 1, 10, GOLD); b.box(93, 54, 6, 1, 10, GOLD); for (const x of [79, 107]) king(b, x, 64, 17, 9, T);
    for (let k = 0; k < 4; k++) b.fill(83 + k * 2, F - 41 + k * 2, 26 - k * 4, 41 - k * 2, 9 - k * 2, plain(k % 2 ? '#a89c8c' : T, 0.7), pointed(26 - k * 4)); b.door(88, F - 28, 16, 26, { frame: T, col: '#6e3e28', z: 2, d: 1 }); b.steps(84, F - 2, 24, 1, '#b8b0a4');
    for (const x of [3, 163]) { b.box(x, 26, 26, F - 26, 8, PORT); b.quoins(x, 34, F - 44, T); b.quoins(x + 26, 34, F - 44, T, 1); crenel(b, x - 1, 16, 28, 11, PORT, T); lancet(b, x + 9, 36, 8, 17, T, 8, x > 9); b.trim(x - 1, 62, 28, T, 2, 11); b.box(x + 12, 72, 2, 12, 5, '#241c30'); b.box(x + 10, 76, 6, 2, 5, '#241c30'); b.box(x - 1, F - 8, 28, 8, 11, FOOT); }
    b.box(15, 1, 2, 16, 12, '#5a4030'); b.fill(17, 2, 15, 9, 12, (X, Y, i, j) => (i % 5 > 1 && i % 5 < 4 && (j === 2 || j === 6)) ? tones('#e8c050')[3] : tones('#b8302c')[i % 5 === 4 ? 1 : 2], (i, j) => j > Math.sin(i / 2.4) && j < 8 + Math.sin(i / 2.4)); b.leaf(30, F - 18, 12, 18, null, 5); b.leaf(150, F - 13, 13, 12, null, 8);
  }),
  c6_church: make(150, 111, (b, F) => {
    const T = '#e8dcbc'; b.box(10, 66, 90, F - 66, 0, WARM); b.box(9, F - 7, 92, 7, 3, FOOT); for (const x of [18, 74]) lancet(b, x, 74, 10, 22, T, 0, x > 30); b.box(12, 58, 86, 10, -6, WARM); for (const x of [10, 33, 65, 91]) { b.box(x, 72, 6, F - 72, 6, WARM); b.fill(x - 1, 66, 8, 7, 6, plain(T, 0.7), (i, j) => Math.abs(i - 3.5) <= j * 0.7); b.box(x - 1, F - 17, 8, 17, 8, WARM); }
    b.roof(5, 34, 98, 30, '#7a6a5c', { mat: scales('#8a5646', 1), peak: 0.07 }); b.cross(12, 22, 10, T);
    b.box(40, 72, 26, F - 72, 6, WARM); gable(b, 38, 56, 30, 18, 6, WARM, T); for (let k = 0; k < 3; k++) b.fill(43 + k * 2, F - 33 + k * 2, 20 - k * 4, 33 - k * 2, 9 - k * 2, plain(k % 2 ? '#b0a080' : T, 0.7), pointed(20 - k * 4)); b.door(47, F - 25, 12, 23, { frame: T, col: '#5a4230', z: 3, d: 1 }); b.lantern(60, 84);
    // the tower with the city clock
    b.box(98, 28, 42, F - 28, 9, WARM); for (const x of [95, 135]) { b.box(x, 40, 8, F - 40, 13, WARM); b.box(x - 1, 72, 10, 3, 16, plain(T, 0.7)); b.box(x - 1, F - 16, 10, 16, 16, WARM); } b.trim(96, 68, 46, T, 2, 13); crenel(b, 97, 19, 44, 12, WARM, T); cone(b, 119, 1, 22, 20, '#6a7a8c', 10, { up: 1 });
    for (const x of [106, 124]) { b.fill(x - 1, 27, 9, 13, 10.5, plain(T, 0.7), pointed(9)); b.fill(x, 28, 7, 12, 2, (X, Y, i, j) => j % 3 === 2 ? tones('#6a5a54')[1] : [38, 30, 50], pointed(7)); }
    b.ball(119, 54, 13, 13, 12, '#5a4638'); b.ball(119, 54, 12, 12, 13, '#e0b048'); b.fill(109, 44, 20, 20, 12, (X, Y, i, j) => { const u = i - 9.5, v = j - 9.5, d = Math.hypot(u, v), a = (Math.atan2(v, u) / 6.2832 + 1) * 12; if (Math.abs(u) < 0.8 && v < 1 && v > -7) return [40, 24, 34]; if (Math.abs(v - u * 0.5) < 0.9 && u > 0 && u < 5) return [40, 24, 34]; if (d > 7 && d < 9 && (a % 1 < 0.22 || a % 1 > 0.82)) return [60, 40, 60]; return tones(d > 6.6 ? '#f4ead0' : '#4a6cae')[d > 6.6 ? 3 : 2 + (hash(X >> 1, Y >> 1, 3) > 0.86 ? 2 : 0)]; }, (i, j) => Math.hypot(i - 9.5, j - 9.5) < 9.8);
    lancet(b, 114, 76, 10, 24, T, 9); b.box(95, F - 7, 48, 7, 18, FOOT); b.leaf(6, F - 20, 11, 20, null, 4); b.leaf(80, F - 10, 13, 9, '#e8c050', 6);
  }),
  c6_guildhall: make(124, 104, (b, F) => {
    const T = '#d8ccb0', W = LIMEW('#f0e4c8', 3); b.box(10, 66, 104, F - 66, 0, PORT); b.box(9, F - 7, 106, 7, 3, FOOT); b.quoins(10, 70, F - 78, T); b.quoins(114, 70, F - 78, T, 1);
    // open arches below: the hall where wool is weighed and shared out
    for (const x of [15, 34, 77, 96]) { b.fill(x - 2, 68, 18, F - 72, 3, plain(T, 0.65), pointed(18)); b.fill(x, 70, 14, F - 75, -8, hollow(68, 34), pointed(14)); b.box(x - 1, F - 8, 16, 2, 5, plain(T, 0.8)); } wool(b, 17, F - 16, -3); wool(b, 98, F - 16, -3); b.box(36, F - 14, 10, 6, -3, wood('#8a6040', 5)); for (const [i, c] of [[0, '#b8463a'], [1, '#3f6a9a'], [2, '#6a8a4a']]) b.box(79 + i * 4, F - 20, 3, 12, -3, (X, Y, u) => tones(c)[3 - u]);
    b.box(50, 64, 24, F - 64, 5, PORT); for (let k = 0; k < 3; k++) b.fill(52 + k * 2, F - 34 + k * 2, 20 - k * 4, 34 - k * 2, 8 - k * 2, plain(k % 2 ? '#a89c88' : T, 0.7), pointed(20 - k * 4)); b.door(56, F - 26, 12, 24, { frame: T, col: '#7a4628', z: 2, d: 1 });
    jetty(b, 5, 61, 114, 3); frame(b, 6, 40, 112, 22, 5, W, '/x/\\\\x\\'.replace('\\\\', '\\')); for (const x of [16, 34, 80, 98]) lites(b, x, 45, 10, 11, 2, OAK, { z: 5, bare: 1, lit: x === 34 || x === 98 ? 1 : 0 });
    b.roof(0, 15, 124, 24, TILE, { mat: scales(TILE, 1), peak: 0.06 }); stack(b, 14, 5, 8, 18, 12, FLINT); stack(b, 102, 5, 8, 18, 12, FLINT);
    jetty(b, 39, 39, 46, 9); frame(b, 41, 30, 42, 32, 10, W, '  '); gable(b, 38, 4, 48, 28, 10, W, OAK, 4); b.box(44, 23, 36, 2, 12, plain(OAK)); b.box(61, 9, 2, 14, 11.6, plain(OAK)); lites(b, 48, 36, 28, 17, 5, OAK, { z: 10, bare: 1, lit: 1 }); for (const x of [48, 70]) lites(b, x, 25, 6, 5, 1, OAK, { z: 10, bare: 1 });
    b.box(56, 11, 13, 12, 14, plain('#3a5a8a', 0.6)); b.box(57, 12, 11, 10, 14.5, plain('#4a6ea0')); wool(b, 57, 13, 15);   // the guild's sign: a bale of wool
    sign(b, 108, 63, 10, '#8a3a34', 10, 11); b.pot(44, F - 6); b.pot(74, F - 6, '#b8623f', '#e8c050'); b.steps(54, F - 2, 16, 1, '#b8b0a4');
  }),
  c6_shop: town(78, { wall: LIMEW('#f2e6ca', 3), door: '#4a6a5a', dx: 25, gable: 1, stack: 40, lit: 3, loft: 1, front: counter(['#b8463a', '#e8d8b0', '#4a6a9a', '#c89a3a'], '#b8463a') }),
  b_shopB: town(74, { wall: LIMEW('#e8c890', 6), door: '#7a3a30', dx: 25, brace: 'x  x', stack: 8, dorm: 28, loft: 1, lit: 1, front: counter(['#3f7a6a', '#e8d8b0', '#8a4a7a', '#3f7a6a'], '#3f7a6a'), more: (b, F, t1, t2) => sign(b, 43, t1 - 1, 10, '#e8d8b0', 9, 9) }),
  b_shopC: town(80, { wall: LIMEW('#e4b8a0', 9), oak: '#3e2c2a', door: '#3f5a7a', dx: 25, gable: 1, stack: 10, brace: '\\ /', lit: 0, front: counter(['#4a5a9a', '#d8a848', '#4a5a9a', '#efe2c4'], '#d8a848'), more: (b, F, t1) => { b.leaf(19, t1 - 6, 18, 5, '#e0506a'); } }),
  b_shopD: town(74, { wall: LIMEW('#d8dcc0', 12), door: '#8a5a30', dx: 25, brace: '/ x \\'.replace(/ /g, ''), roof: '#7e6a5e', mat: slate, stack: 40, dorm: 20, lit: 2, front: counter(['#8a4a7a', '#efe2c4', '#b8803a', '#6a3a5a'], '#8a4a7a'), more: (b, F) => wool(b, 42, F - 9) }),
  c6_house: town(76, { wall: LIMEW('#f0e2c0', 4), door: '#6a4a30', gable: 1, stack: 42, lit: 1, front: plainFront(1, '#e0506a') }),
  b_lonB: town(70, { wall: keep(brick('#b0624a', 6, 3)), door: '#3f6a5a', brace: '/ \\', stack: 40, lit: 2, roof: SLATE, mat: slate, front: plainFront(0, '#f0c040') }),
  b_lonC: town(78, { wall: LIMEW('#e8d4a4', 14, 0.2), stone: keep(rubble('#a8a09a', 6)), door: '#8a3a34', gable: 1, brace: 'x x', lit: 0, loft: 1, stack: 9, front: (b, F, O) => { b.win(11, F - 18, 6, 7, { frame: '#cfc4ac', bars: IRON }); b.win(39, F - 18, 6, 7, { frame: '#cfc4ac', bars: IRON }); barrel(b, 39, F - 10, 7); } }),
  c6_cross: make(24, 52, (b, F) => { const T = '#d8ccb0'; for (let i = 0; i < 3; i++) b.box(3 + i * 3, F - 4 - i * 4, 18 - i * 6, 5, 6 - i * 2, ashlar('#b4aa9a', 9, 5)); b.box(8, 22, 8, F - 34, 0, round(T)); b.trim(6, 20, 12, T, 2, 4); gable(b, 5, 8, 14, 13, 2, plain(T, 0.6), T, 2); b.box(8, 13, 8, 8, -3, '#3a3048'); b.box(11, 14, 3, 7, -1, plain(T, 0.8)); b.cross(12, 0, 9, T); }),
  c6_lamp: make(14, 34, (b, F) => { b.box(6, 13, 2, F - 13, 0, round('#5a3e2c')); b.box(4, F - 3, 6, 3, 2, plain('#8a8480')); b.box(2, 3, 10, 10, 2, plain('#3a3040')); b.box(4, 5, 6, 7, 1, (x, y) => step(tones('#f4c868'), 0.7 + hash(x, y, 1) * 0.3, x, y), 1); b.box(6, 5, 1, 7, 3, '#3a3040'); gable(b, 1, 0, 12, 4, 3, plain('#5a5464')); }),
  c6_crane: make(54, 74, (b, F) => {
    for (const x of [6, 26]) b.box(x, 30, 4, F - 30, 4, round('#7a5236')); b.box(3, F - 4, 32, 4, 6, wood('#8a6040', 6, false)); b.box(5, 28, 28, 4, 6, round('#8a6040', false)); b.fill(1, 12, 34, 17, 7, slate('#7a6a5c', 5, 4), (i, j) => Math.abs(i + 0.5 - 17) <= 4 + j * 0.8);
    b.ball(18, 48, 13, 13, 2, '#8a6040'); b.ball(18, 48, 10, 10, -2, '#3e2c2a'); for (let a = 0; a < 8; a++) line(b, 17, 47, 17 + Math.cos(a * 0.785) * 11, 47 + Math.sin(a * 0.785) * 11, 1, round('#a87c50'), 1);
    line(b, 28, 26, 48, 4, 9, round('#9a6c42'), 3); line(b, 30, 14, 40, 13, 8, round('#6a4632'), 2); b.box(48, 6, 1, 34, 9, '#d8c090'); wool(b, 43, 40, 10); wool(b, 41, 46, 10); b.box(47, 38, 3, 3, 11, IRON);
  }),
  // ================================================================ England, 1100s
  c6_cottage: cruck(66, { wall: LIMEW('#dcc89c', 5, 0.3), crucks: 1, door: '#7a5a3a', lit: 38, straw: STRAW, more: (b, F, t) => { b.leaf(2, F - 12, 9, 12, '#e8c050'); b.box(43, F - 8, 9, 8, 6, wood('#a87848', 3)); b.box(42, F - 9, 11, 2, 7, plain('#c09058')); b.box(45, F - 11, 3, 3, 7, plain('#8ab8c8')); b.box(17, t + 2, 1, 5, 8, '#c8b088'); b.box(16, t + 5, 3, 5, 8, round('#d8a848')); } }),
  c6_feasthall: make(124, 98, (b, F) => {
    const T = '#cdb98e', B = wood('#8a6444', 5); b.box(8, 50, 108, F - 50, 0, B); b.box(6, F - 13, 112, 13, 3, FLINT); for (let i = 0; i < 8; i++) { const x = 7 + i * 15.3; if (i === 3 || i === 4) continue; b.box(x, 48, 5, F - 48, 4, round('#6a4632')); }
    for (const x of [16, 31, 82, 97]) { b.arch(x - 1, 55, 11, 19, 3, plain('#6a4632')); b.arch(x + 1, 57, 7, 17, -3, (X, Y, i, j) => step(tones('#f0b048'), 0.5 + j * 0.03, X, Y), 1); b.box(x + 4, 57, 1, 17, 1, '#6a4632'); }
    // round painted shields of the merchants' ships
    for (const [x, a, c] of [[24, '#b8463a', '#ecd8a8'], [90, '#3f6a8a', '#e8c050'], [103, '#4a7a4a', '#ecd8a8']]) b.fill(x, 72, 10, 10, 7, (X, Y, i, j) => Math.hypot(i - 4.5, j - 4.5) < 1.7 ? tones('#c8ccd4')[4] : tones((i < 5) === (j < 5) ? a : c)[2], (i, j) => Math.hypot(i - 4.5, j - 4.5) < 5);
    thatch(b, 0, 16, 124, 34, '#b8964e', 0.08); for (const x of [30, 86]) { b.box(x, 9, 14, 9, 13, wood('#6a4a34', 3)); b.box(x + 2, 11, 10, 5, 8, '#2a1c24'); b.roof(x - 3, 3, 20, 6, '#a88848', { mat: thatched('#a88848'), peak: 0.2, z: 16, noRidge: 1, noRafters: 1 }); }   // smoke holes over the hearths
    b.box(44, 52, 36, F - 52, 6, wood('#9a7048', 5)); gable(b, 40, 26, 44, 28, 8, wood('#9a7048', 5), '#5e3e2a', 5); for (const s of [-1, 1]) { line(b, 62 + s * 2, 26, 62 + s * 9, 17, 14, plain('#5e3e2a'), 3); b.ball(62 + s * 10, 17, 3, 2, 15, '#d8a848'); } b.box(60, 36, 4, 14, 11, round('#5e3e2a')); b.box(50, 45, 24, 3, 11, round('#5e3e2a', false));
    norman(b, 62, F - 30, 16, 28, 4, T); b.door(54, F - 30, 16, 28, { frame: T, col: '#74442c', z: 4, d: 1 }); for (const x of [42, 78]) { b.box(x, F - 36, 4, 34, 12, (X, Y, i, j) => tones('#a87848')[(i + j) % 5 < 2 ? 1 : 3]); b.ball(x + 2, F - 38, 3, 3, 13, '#d8a848'); } barrel(b, 90, F - 11, 8); barrel(b, 99, F - 11, 8); b.box(12, F - 9, 22, 2, 9, wood('#a87848', 8, false)); b.box(14, F - 7, 2, 7, 8, '#5e3e2a'); b.box(30, F - 7, 2, 7, 8, '#5e3e2a'); b.box(17, F - 13, 4, 4, 9, round('#9a7a50')); b.box(24, F - 12, 4, 3, 9, round('#9a7a50'));
  }),
  b_engA: cruck(72, { wall: LIMEW('#e8d8b0', 7, 0.18), crucks: 1, door: '#4a6a5a', lit: 11, straw: '#b8964e', peak: 0.2, more: (b, F, t) => { jetty(b, 14, t - 4, 28, 10, '#5a3c2a'); gable(b, 13, t - 24, 30, 21, 11, LIMEW('#e8d8b0', 8, 0.1), '#a88848', 4); b.win(25, t - 14, 6, 7, { z: 11, frame: '#6a4a30', lit: 1 }); b.pot(9, F - 6, '#9a5a40', '#e8c050'); } }),
  b_engB: cruck(68, { wall: keep(rubble('#b0a48c', 7)), door: '#8a4a34', lit: 38, straw: '#c8a864', peak: 0.12, more: (b, F, t) => { barrel(b, 40, F - 10, 7); b.box(8, F - 16, 1, 14, 6, '#8a6440'); b.box(5, F - 16, 7, 3, 6, plain('#8a8e98')); b.leaf(33, t - 1, 14, 7, '#d8e0f0'); } }),
  c6_chapel: make(88, 108, (b, F) => {   // thick walls, small round windows, a square tower: the old style before pointed arches
    const T = '#dccba4'; b.box(8, 58, 72, F - 58, 0, OLDST); b.box(6, F - 7, 76, 7, 3, FOOT); for (const x of [14, 66]) { b.arch(x - 2, 66, 12, 21, 2, plain(T, 0.7)); b.arch(x, 68, 8, 18, -5, (X, Y, i, j) => (i + j) % 4 === 0 ? [90, 70, 80] : tones(['#3a5aa0', '#a83a44', '#d8a040'][Math.floor(hash(i >> 1, j >> 2, x) * 3)])[2], 1); }
    b.roof(3, 38, 82, 19, '#6e6a72', { mat: slate('#726e78', 8, 5, 0, 1), peak: 0.06 }); for (let i = 0; i < 15; i++) b.box(6 + i * 5.2, 59, 3, 3, 4, plain(T, 0.5 + (i % 2) * 0.3));
    b.box(27, 22, 34, F - 22, 6, OLDST); for (const x of [25, 57]) b.box(x, 24, 6, F - 24, 9, OLDST); b.trim(24, 50, 40, T, 2, 12); b.trim(24, 20, 40, T, 2, 12); for (const x of [32, 46]) { b.arch(x, 27, 11, 20, 8, plain(T, 0.7)); b.arch(x + 2, 29, 7, 18, -2, '#2c2238'); b.bell(x + 5, 33); } b.fill(23, 4, 42, 16, 10, slate('#726e78', 6, 4, 0, 1), (i, j) => Math.abs(i + 0.5 - 21) <= 3 + j * 1.2); b.cross(44, 0, 8, GOLD);
    norman(b, 44, F - 30, 14, 30, 7, T); b.arch(37, F - 30, 14, 30, 6, plain('#c8505a', 0.6)); b.arch(40, F - 27, 8, 6, 6.6, '#e8c878'); b.door(38, F - 22, 12, 21, { frame: T, col: '#5e4230', z: 6, d: 0, arch: false }); b.ball(44, 60, 5, 5, 8, T); b.ball(44, 60, 3, 3, 3, '#3a5aa0'); b.leaf(4, F - 24, 12, 24, null, 5); b.leaf(70, F - 10, 13, 9, '#f0f0e0', 7); b.steps(36, F - 2, 16, 1, '#b8ac94');
  }),
  c6_shrine: make(30, 46, (b, F) => { const T = '#dccba4'; b.box(3, F - 6, 24, 6, 5, FOOT); b.box(6, 17, 18, F - 22, 0, OLDST); b.arch(9, 20, 12, 18, 2, plain(T, 0.75)); b.arch(11, 22, 8, 16, -4, plain('#3a4a7a', 0.5)); b.box(13, 28, 4, 10, -1, round('#d8c8a0')); b.box(13, 24, 4, 4, 0, plain('#ecc8a0', 0.8)); b.box(12, 22, 6, 1, 1, GOLD); b.roof(2, 6, 26, 10, '#726e78', { mat: slate('#726e78', 5, 4, 0, 1), peak: 0.28 }); b.cross(15, 0, 8, GOLD); b.leaf(2, F - 8, 8, 8, '#e0506a', 4); b.leaf(20, F - 9, 8, 9, '#f0e060', 6); }),
  c6_hut: make(56, 56, (b, F) => {   // a hermit's shelter: turf and branches against a rock
    const W = wood('#6e5640', 4); b.fill(4, 22, 48, F - 22, 0, W, (i, j) => Math.abs(i - 23.5) < 17 + j * 0.2); b.box(5, F - 5, 46, 5, 2, FLINT); b.box(21, F - 21, 14, 21, -6, hollow(F - 24, 26)); for (const x of [18, 35]) b.box(x, F - 23, 3, 23, 4, round('#8a6a48')); b.box(16, F - 25, 24, 3, 6, round('#8a6a48', false)); b.box(21, F - 21, 5, 21, -2, (X, Y, i, j) => tones('#8a7a5a')[i % 3 ? 2 : 0]);
    b.fill(0, 5, 56, 28, 9, (X, Y, i, j) => noise(X, Y, 8, 3) + j / 90 > 0.52 ? step(tones('#6a8444'), 0.3 + hash(X, Y >> 1, 4) * 0.6, X, Y) : thatched('#93824e')(X, Y, i, j), (i, j) => { const q = Math.abs(i + 0.5 - 28); return q <= 9 + j * 0.78 && j < 27 - (hash(i >> 1, 3, 5) * 4) ? 3 - q * 0.08 : false; }); b.box(26, 1, 2, 9, 13, '#6a4a34'); b.box(23, 3, 8, 2, 13, '#6a4a34'); b.box(8, F - 14, 7, 1, 5, '#d8c8a0'); b.box(9, F - 13, 5, 6, 5, plain('#c8b080')); woodpile(b, 38, F - 5, 3, 2, 7);
  }),
  // ================================================================ Constantinople
  c6_bigchurch: make(216, 143, (b, F) => {
    const T = '#ecdcb8'; b.cross(108, 0, 9, GOLD); leadDome(b, 108, 9, 42, 28, 4, { n: 18 }); ringWin(b, 68, 36, 80, 10, 15, 2, '#e4d0a8'); b.trim(66, 45, 84, T, 2, 6);
    for (const cx of [48, 168]) { leadDome(b, cx, 44, 30, 20, 1, { n: 10 }); ringWin(b, cx - 28, 63, 56, 8, 9, 0, '#e4d0a8'); } b.box(74, 47, 68, 30, 0, BYZ2);
    // the huge arch under the dome, full of windows
    b.fill(70, 48, 76, 40, 3, (X, Y, i, j) => tones(T)[Math.floor((Math.atan2(j - 38, i - 38) + 7) * 9) % 2 ? 2 : 3], (i, j) => { const d = Math.hypot(i - 37.5, (j - 38) * 1.02); return d < 38 && d > 32; }); for (const [y, n, w] of [[58, 4, 30], [70, 6, 48]]) for (let i = 0; i < n; i++) { const X = Math.round(108 - w / 2 + (i + 0.5) * w / n) - 2; b.arch(X - 1, y - 1, 6, 10, 1.5, plain(T, 0.7)); b.arch(X, y, 4, 8, -4, i % 2 ? '#f0b850' : '#2c2440', i % 2); }
    for (const x of [58, 142]) { b.box(x, 38, 16, F - 38, 7, BYZ); b.box(x - 1, 36, 18, 3, 10, plain(T, 0.7)); b.fill(x, 28, 16, 9, 8, plain('#8c9cb0', 0.6), (i, j) => Math.abs(i - 7.5) <= 2 + j * 0.8); b.trim(x - 1, 68, 18, T, 2, 10); b.win(x + 6, 48, 4, 11, { arch: 1, frame: T, z: 7 }); }   // the piers that hold the dome
    b.box(14, 70, 188, F - 70, 3, BYZ); b.roof(10, 71, 196, 8, '#8c9cb0', { mat: plain('#8c9cb0'), peak: 0.03, noRidge: 1, noRafters: 1, z: 7 }); b.trim(12, 81, 192, T, 2, 7);
    for (let i = 0; i < 12; i++) { const x = 21 + i * 15.6; if (Math.abs(x + 4 - 108) < 24) continue; b.arch(x - 2, 86, 12, 19, 4.5, plain(T, 0.7)); b.arch(x, 88, 8, 17, -1, (X, Y, u, v) => (u % 3 === 2 || v % 4 === 3) ? tones('#a08c74')[2] : i % 4 === 1 ? [240, 186, 84] : [42, 34, 60], i % 4 === 1); }
    b.trim(12, 108, 192, T, 2, 6); for (let i = 0; i < 9; i++) { const x = 18 + i * 21; if (Math.abs(x + 7 - 108) < 26) continue; b.arch(x - 2, F - 26, 18, 26, 4.6, plain(T, 0.65)); b.arch(x, F - 24, 14, 24, -4, hollow(F - 28, 30)); b.column(x + 5, F - 18, 3, 17, '#6a8a7a', 3); }
    // the porch and the imperial door
    b.box(82, 82, 52, F - 82, 9, BYZ2); gable(b, 80, 70, 56, 14, 9, BYZ2, T); for (const [x, w, h] of [[85, 11, 24], [120, 11, 24], [99, 18, 32]]) { b.arch(x - 3, F - h - 3, w + 6, h + 3, 11, plain(T, 0.7)); b.door(x, F - h, w, h - 1, { frame: T, col: w > 12 ? '#a8763a' : '#7a4a30', z: 8, d: 1 }); } b.arch(98, 88, 20, 13, 10.5, plain('#e4b850', 0.7)); b.box(106, 90, 4, 10, 11, '#35549e'); b.box(106, 90, 4, 3, 11.5, '#f0cc9c'); b.box(82, 85, 3, F - 85, 12, round('#8a5a6a')); b.box(131, 85, 3, F - 85, 12, round('#8a5a6a'));
    b.box(12, F - 6, 68, 6, 7, FOOT); b.box(136, F - 6, 68, 6, 7, FOOT); b.steps(92, F - 3, 32, 2, '#d8ccb8');
  }),
  c6_mosaic: mosaic(false), c6_mosaic_whole: mosaic(true),
  c6_column: make(30, 100, (b, F) => { const T = '#ece0c4'; for (let i = 0; i < 3; i++) b.box(2 + i * 3, F - 5 - i * 5, 26 - i * 6, 6, 9 - i * 2, ashlar('#d0c2a6', 10, 6)); b.box(9, 24, 12, F - 40, 0, (X, Y, i, j) => { const k = (j + i * 0.8) % 11; return k < 1.4 ? tones(T)[1] : k > 3 && k < 9 && hash(i >> 1, Math.floor((j + i * 0.8) / 3), 4) > 0.6 ? tones('#c8b490')[1] : round(T)(X, Y, i, j, 12, 60); }); b.trim(6, 18, 18, T, 4, 6); b.box(8, 22, 14, 2, 3, plain(T)); b.box(12, 7, 6, 11, 4, round('#7a9a88')); b.box(13, 3, 4, 4, 5, plain('#7a9a88', 0.8)); b.box(10, 9, 2, 5, 5, plain('#7a9a88')); b.box(18, 5, 2, 7, 5, plain('#7a9a88')); b.box(18, 1, 3, 3, 6, GOLD); }),
  c6_byzhouse: byz(66, { wall: BYZ, door: '#6a4a34', lit: 39, up: (b, y) => { for (const x of [11, 38]) b.win(x, y + 2, 6, 10, { arch: 1, frame: '#e4d2ae', shut: null }); b.balcony(17, y + 9, 22, 8, '#8a5a3c'); b.arch(23, y - 1, 10, 16, 1.5, plain('#e4d2ae', 0.7)); b.arch(25, y + 1, 6, 14, -5, '#f0b850', 1); } }),
  b_byzB: byz(70, { wall: plaster('#d89a78', { worn: 0.26, seed: 5, under: BYZ }), door: '#3f6a7a', lit: 10, flat: '#e0506a', up: (b, y) => { for (const x of [11, 24, 37]) b.win(x, y + 1, 7, 11, { arch: 1, frame: '#ecdcb8', lit: x === 24 }); }, more: (b, F) => { b.leaf(2, 24, 9, F - 30, null, 5); b.box(17, F - 27, 22, 4, 9, (X, Y, i) => tones(Math.floor(i / 4) % 2 ? '#ece0c4' : '#a83a44')[2]); } }),
  b_byzC: byz(68, { wall: plaster('#e8d4a4', { worn: 0.36, seed: 9, under: BYZ }), door: '#8a4a34', lit: 0, up: (b, y) => { for (const x of [10, 38]) b.win(x, y + 2, 7, 10, { frame: '#ecdcb8', shut: x === 10 ? '#4a7a86' : null }); b.ball(28, y + 7, 6, 6, 2, '#ecdcb8'); b.ball(28, y + 7, 4, 4, -3, '#2c2440'); }, more: b => { line(b, 37, 44, 46, 33, 5, wood('#8a6444', 3), 2); line(b, 37, 33, 46, 44, 5, wood('#8a6444', 3), 2); } }),
  // ================================================================ Russia
  c6_moscow: moscow(false), c6_moscow_new: moscow(true),
  c6_rchurch: make(92, 138, (b, F) => {
    const L = '#a8744a', R = '#6a5e54'; onion(b, 46, 14, 11, 0, '#7f98ac', 'scales'); drum(b, 41, 39, 10, 10, -1, wood(L, 3)); logWall(b, 32, 58, 28, 22, 2, '#b07c50'); tent(b, 46, 46, 32, 13, 6, R, { mat: shingles('#7c6e60', 5, 4) });
    for (const x of [17, 75]) { onion(b, x, 58, 6, 6, '#6f8f82', 'scales'); b.box(x - 3, 72, 6, 7, 5, wood(L, 3)); }
    b.win(43, 64, 6, 9, { arch: 1, frame: '#cdb88e', lit: 1, z: 2 }); logWall(b, 12, F - 45, 68, 43, 4, L); b.box(9, F - 4, 74, 4, 6, FOOT); b.roof(4, F - 60, 84, 15, R, { mat: shingles('#7c6e60', 6, 4), peak: 0.16, z: 13 }); for (let i = 0; i < 84; i++) if (i % 5 < 3) b.box(4 + i, F - 44, 1, 2 + (i % 5 === 1), 12, plain('#cdb88e', 0.7));
    for (const x of [19, 65]) carved(b, x, F - 32, 8, 12, { c: '#d8c496', a: '#3f6a8a', z: 4, lit: x === 65, round: 1 }); b.box(33, F - 40, 26, 38, 6, wood('#8e5e3a', 4)); plankDoor(b, 39, F - 25, 14, 23, { col: '#7a3a30', frame: '#cdb88e', z: 7 }); b.arch(41, F - 39, 10, 10, 9, plain('#e4b850', 0.7)); b.box(44, F - 37, 4, 7, 9.5, '#2f4a8a'); b.box(44, F - 37, 4, 3, 10, '#f0cc9c');
    for (const x of [30, 58]) { b.box(x, F - 38, 4, 37, 15, round('#c08a54')); b.ball(x + 2, F - 22, 4, 3, 16, '#d8a468'); } b.fill(24, F - 53, 44, 16, 18, (X, Y, i, j) => j > 13 || 6 + j * 1.2 - Math.abs(i + 0.5 - 22) < 2.4 ? tones('#cdb88e')[j > 13 && i % 4 > 1 ? 1 : 3] : shingles('#7c6e60', 5, 4)(X, Y, i, j), (i, j) => Math.abs(i + 0.5 - 22) <= 6 + j * 1.2 && (j < 15 || i % 4 < 2)); for (let i = 0; i < 2; i++) b.box(32 - i * 3, F - 4 + i * 2, 28 + i * 6, 2, 16 + i * 3, wood('#b88a58', 5, false));
  }),
  c6_izba: izba(66, { log: '#96683f', a: '#b8463a', door: '#6a4430', lit: 38, roof: '#7a6656', more: (b, F) => woodpile(b, 3, F - 5, 3, 3, 7) }),
  b_izbaB: izba(68, { log: '#a87848', a: '#3f7a6a', door: '#7a5036', lit: 11, straw: '#b09a58', more: (b, F) => { barrel(b, 42, F - 10, 7); b.box(36, F - 26, 15, 1, 8, '#6a4a34'); for (let i = 0; i < 3; i++) b.fill(37 + i * 5, F - 25, 4, 9, 8, (X, Y, u, v) => tones(['#8a5a34', '#5e4030', '#a87848'][i])[hash(X, Y, 2) > 0.5 ? 3 : 1], (u, v) => v < 8 || u % 3); } }),
  b_izbaC: izba(64, { log: '#7e5c44', a: '#c89a3a', door: '#4a5a6a', lit: 38, roof: '#6a6258', more: (b, F) => { b.box(3, F - 20, 2, 18, 6, '#8a6440'); b.box(1, F - 20, 6, 2, 6, '#8a6440'); b.leaf(43, F - 9, 10, 8, '#c8463a', 5); } }),
  c6_tatartent: make(88, 74, (b, F) => {
    const FELT = '#ece0c8', t = tones(FELT), wall = (X, Y, i, j, w, h) => { const u = (i + 0.5) / w; if (j < 3 || (j > 17 && j < 20)) return tones('#a83a34')[u < 0.6 ? 3 : 1]; if (j === 5 || j === 15) return tones('#3f5f8a')[2]; if (j > 5 && j < 15) { const q = Math.abs(((i + 6) % 14) - 7) + Math.abs(j - 10); if (q < 2.4) return tones('#d8a848')[3]; if (q < 4) return tones('#a83a34')[2]; } return step(t, 0.92 - Math.abs(u - 0.32) * 0.95 + (noise(X, Y, 6, 3) - 0.5) * 0.3, X, Y); };
    b.fill(7, 35, 74, F - 35, 0, wall, i => 6 - Math.abs(i - 37) * 0.17); b.fill(3, 10, 82, 28, 5, (X, Y, i, j) => { const u = (i + 0.5 - 41) / (10 + j * 1.15), a = (u + 1) * 5; return j > 24 ? tones('#a83a34')[(i >> 1) % 3 ? 2 : 4] : a % 1 < 0.1 ? tones('#8a6a48')[1] : step(t, 0.9 - Math.abs(u + 0.36) * 0.62 + (noise(X, Y, 7, 5) - 0.5) * 0.24, X, Y); }, (i, j) => Math.abs(i + 0.5 - 41) <= 10 + j * 1.15 ? 5 - Math.abs(i - 41) * 0.12 : false);
    b.fill(33, 5, 22, 7, 11, (X, Y, i, j) => j > 4 ? tones('#8a5a3a')[2] : i % 4 === 0 ? tones('#8a5a3a')[2] : [54, 38, 48], (i, j) => Math.abs(i - 10.5) < 6 + j); b.box(43, 0, 2, 8, 12, '#8a5a3a'); b.ball(44, 1, 2, 2, 13, GOLD); for (const x of [18, 70]) line(b, x, 36, x + (x < 44 ? 9 : -9), 14, 10, '#8a6a48', 1);
    b.box(34, F - 27, 20, 27, 8, plain('#a83a34', 0.6)); b.box(36, F - 25, 16, 24, 5, (X, Y, i, j) => i === 7 || i === 8 ? tones('#5a2a2a')[1] : Math.abs(i % 8 - 3.5) + Math.abs(j % 12 - 6) < 3.4 ? tones('#e0b048')[3] : tones('#3f6a7a')[2]); b.box(31, F - 30, 26, 4, 11, (X, Y, i) => tones(i % 5 < 2 ? '#e0b048' : '#a83a34')[3]); b.box(34, F - 1, 20, 2, 12, plain('#8a4a3a')); b.box(5, F - 3, 28, 3, 7, plain('#b8a488', 0.4)); b.box(56, F - 3, 27, 3, 7, plain('#b8a488', 0.4));
  }),
  // ================================================================ France
  c6_cathedral: cathedral(false), c6_cathedral_done: cathedral(true),
  c6_school: make(90, 96, (b, F) => {
    const T = '#e8dcc0', W = keep(ashlar('#c8bca4', 11, 7)); b.box(8, 46, 74, F - 46, 0, W); b.box(7, F - 7, 76, 7, 3, FOOT); for (const x of [15, 62]) lites(b, x, 55, 13, 22, 2, T, { lit: x === 62 ? 1 : 0 }); for (const x of [7, 77]) { b.box(x, 50, 6, F - 50, 6, W); b.box(x - 1, 66, 8, 2, 9, plain(T, 0.7)); }
    b.roof(2, 20, 86, 25, SLATE, { mat: slate(SLATE), peak: 0.07 }); dormer(b, 20, 32, 10, 9, 11, plain('#8a7868'), SLATE, { lit: 1 }); dormer(b, 70, 32, 10, 9, 11, plain('#8a7868'), SLATE); b.box(28, 40, 34, F - 40, 6, W); gable(b, 26, 14, 38, 28, 6, W, T); b.quoins(28, 46, F - 54, T); b.quoins(62, 46, F - 54, T, 1); b.box(40, 1, 10, 12, 12, W); b.arch(42, 3, 6, 9, 5, '#2a2034'); b.bell(45, 4);
    b.box(36, 31, 18, 12, 9, plain('#6e3a30', 0.6)); b.box(38, 32, 7, 10, 10, plain('#f4ead0', 0.8)); b.box(46, 32, 7, 10, 10, plain('#f4ead0', 0.7)); for (const x of [39, 47]) for (const y of [34, 36, 38]) b.box(x, y, 5 - (y === 38 ? 2 : 0), 1, 10.2, '#6a5a5c');   // an open book over the door
    for (let k = 0; k < 3; k++) b.fill(34 + k * 2, F - 37 + k * 2, 22 - k * 4, 37 - k * 2, 9 - k * 2, plain(k % 2 ? '#a89a80' : T, 0.7), pointed(22 - k * 4)); b.door(38, F - 28, 14, 26, { frame: T, col: '#5e4632', z: 3, d: 1 }); b.leaf(3, 58, 9, F - 62, null, 5); b.pot(20, F - 6); b.pot(66, F - 6, '#b8623f', '#8a9ae0'); b.steps(34, F - 2, 22, 1, '#c8bca4');
  }),
  b_frA: town(80, { wall: LIMEW('#f0dcb4', 21), oak: '#5e4030', door: '#3f5f8a', gable: 1, brace: 'x x', lit: 1, stack: 41, front: plainFront(0, '#8a9ae0') }),
  b_frB: town(74, { wall: LIMEW('#d8e0d8', 23), oak: '#4a4a58', stone: keep(ashlar('#ddcfae', 10, 6)), door: '#7a3a34', brace: '\\ /', roof: SLATE, mat: slate, dorm: 28, loft: 1, stack: 6, lit: 0, arch: 1, front: (b, F) => { for (const x of [11, 39]) b.win(x, F - 18, 6, 9, { frame: '#ece0c4', shut: null, lit: x > 20 }); b.leaf(8, F - 9, 11, 5, '#e0506a'); } }),
  b_frC: town(72, { wall: LIMEW('#eac0a0', 25), oak: '#6a4632', door: '#4a6a4a', brace: '/\\/', roof: '#6a7488', mat: slate, stack: 41, lit: 3, front: plainFront(1, '#f0f0e0'), more: (b, F, t1) => { sign(b, 44, t1, 10, '#e8d8b0', 9, 9); b.box(47, t1 + 6, 5, 5, 12, '#8a3a34'); } }),
  b_frD: town(82, { wall: LIMEW('#e8e0c8', 27), oak: '#3e4a5a', door: '#b8803a', gable: 1, brace: '/x\\', lit: 2, loft: 1, front: plainFront(1, '#e0506a'), more: (b, F, t1) => b.leaf(18, t1 - 6, 20, 5, '#8a9ae0') }),
  b_frE: cruck(70, { wall: LIMEW('#ecd8ac', 29, 0.2), crucks: 1, door: '#4a6a8a', lit: 11, straw: '#c0a05c', peak: 0.16, more: (b, F, t) => { barrel(b, 40, F - 10, 7); barrel(b, 4, F - 10, 7); b.leaf(9, t - 2, 38, 6, '#7a4a8a'); } }),
};
export { banded, leadDome, ringWin };   // shared with chapter 2
export { logWall, carved, plankDoor, boards, woodpile };   // shared with chapter 21

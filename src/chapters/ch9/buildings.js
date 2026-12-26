// Every building of chapter 9, drawn with src/core/facade.js. Each place has its own way of building:
//   Portugal whitewash with coloured bands and clay roofs, Genoa tall painted fronts and striped stone, Florence brown
//   stone under wide eaves, the French town grey timber and plaster, Hawaii lashed poles and grass on black lava stone,
//   East Africa coral stone under palm thatch.
import { build, brick, ashlar, plaster, rubble, wood, plain, round, tiles, thatched, tones } from '../../core/facade.js';
import { hash, noise, step, rgb } from '../../core/land.js';

const TERRA = '#b8583c', INKY = '#2a2030', ROPE = '#d8c498';
const make = (w, h, f) => [w, h, p => { p.cast(6, h - 3, w - 14, 4); build(p, f); }];
const ivy = (b, x, y, w, h, s) => { const t = tones('#66704e'); b.fill(x, y, w, h, 12, (X, Y) => step(t, 0.1 + hash(X >> 1, Y >> 1, s) * 0.7, X, Y), (i, j) => noise(i + x, j + y, 5, s) + (0.5 - Math.abs((i + 0.5) / w - 0.5)) * 0.5 + (0.5 - Math.abs((j + 0.5) / h - 0.5)) * 0.4 > 0.62 ? hash(i, j, 2) * 2 : false); };
const line = (b, x0, y0, x1, y1, t, z, m) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) b.box(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, t, t, z, m); };
const disc = (b, cx, cy, rx, ry, z, m, glow) => b.fill(cx - rx, cy - ry, rx * 2, ry * 2, z, m, (i, j) => ((i + 0.5 - rx) / rx) ** 2 + ((j + 0.5 - ry) / ry) ** 2 <= 1, glow);
const tri = (b, x, y, w, h, z, m) => b.fill(x, y, w, h, z, m, (i, j) => Math.abs(i + 0.5 - w / 2) <= (j + 1) / h * w / 2);
const dark = (y0, h) => (X, Y) => step([[26, 18, 34], [42, 30, 48], [66, 48, 58]], (Y - y0) / h * 0.9 + hash(X, Y, 1) * 0.12, X, Y);
// a gable end with sloping copings
const gable = (b, x, y, w, h, z, m, hex) => { tri(b, x - 3, y - 3, w + 6, h + 3, z + 3, plain(hex, 0.65)); tri(b, x + 1, y + 1, w - 2, h, z, m); };
// a pointed arch
const point = w => (i, j) => { const k = w * 0.87; return j >= k || Math.abs(i + 0.5 - w / 2) <= Math.sqrt(Math.max(0, w * w - (k - j) ** 2)) - w / 2; };
const lancet = (b, x, y, w, h, z, m, glow) => b.fill(x, y, w, h, z, m, point(w), glow);
const glass = (cols, s) => (X, Y, i, j) => (i % 4 === 3 || j % 6 === 5 ? [44, 36, 52] : step(tones(cols[Math.floor(hash(Math.floor(i / 4), Math.floor(j / 6), s) * cols.length)]), 0.35 + hash(X, Y, 2) * 0.3, X, Y));
const bands = (a, c, h = 4) => { const A = ashlar(a, 13, h), C = ashlar(c, 13, h); return (X, Y, i, j) => (Math.floor(Y / h) % 2 ? A : C)(X, Y, i, j); };
// a woven or thatched skirt hanging uneven below an eave
const fringe = (b, x, y, w, hex, z = 8, l = 4) => { const m = thatched(hex); for (let i = 0; i < w; i++) b.box(x + i, y, 1, 1 + hash(i >> 1, y, 4) * l, z, m); };
const thatch = (b, x, y, w, h, hex, peak, z = 8) => { b.roof(x, y, w, h, hex, { mat: thatched(hex), peak, noRidge: 1, noRafters: 1, z }); fringe(b, x, y + h, w, hex, z); };
// boards nailed over a window or a door
const boarded = (b, x, y, w, h, z = 3) => { b.box(x, y, w, h, z - 5, dark(y, h)); const c = wood('#8a7660', 4, false); for (let j = 1; j < h - 2; j += 5) b.box(x - 2, y + j, w + 4, 4, z, c); line(b, x - 2, y + h - 4, x + w - 1, y + 1, 3, z + 1.5, plain('#7a6652', 0.6)); };
const chimney = (b, x, y, w, h, m, cap, z = 11) => { b.box(x, y, w, h, z, m); b.trim(x - 1, y, w + 2, cap, 2, z + 2); b.box(x + 2, y - 2, w - 4, 2, z, INKY); };

// ---------------------------------------------------------------- Portugal
const LIME = '#f6f0e2', limed = (seed, worn = 0.12) => plaster(LIME, { worn, seed, under: rubble('#b8a284', 7) });
// a low whitewashed cottage with a coloured band round its foot: o.d door x, o.win window xs
const cottage = (w, h, o) => make(w, h, b => {
  const F = h - 3, t = 30, x = 5, W = w - 10; b.box(x, t, W, F - t, 0, limed(o.seed)); b.box(x - 1, F - 8, W + 2, 8, 1.5, plain(o.band, 0.5)); b.box(x - 1, F - 9, W + 2, 1, 2, plain(o.band, 0.9));
  if (o.corner) for (const X of [x, x + W - 4]) b.box(X, t, 4, F - t - 8, 1, plain(o.band, 0.5));
  b.door(o.d, F - 23, 11, 21, { col: o.door, frame: o.stone || '#e0d0b0', d: 3, arch: !o.square });
  for (const X of o.win) b.win(X, F - 24, 8, 9, { frame: o.stone || '#e0d0b0', panes: '#6a4a34', shut: o.shut, lit: o.lit === X, box: o.box }); if (o.more) o.more(b, F, t);
  b.roof(1, 11, w - 2, t - 11, o.roof || TERRA, { peak: 0.1, moss: o.moss });
  if (o.chim) { chimney(b, o.chim, 3, 10, 15, limed(3, 0.05), o.roof || TERRA); for (let j = 0; j < 2; j++) b.box(o.chim + 2, 7 + j * 4, 6, 2, 11.5, plain(o.band, 0.5)); } if (o.after) o.after(b, F, t);
});

// ---------------------------------------------------------------- Genoa
// tall and narrow, four floors under one small roof, false columns and window tops painted on the plaster
const genoese = (o) => make(52, 72, b => {
  const F = 69, x = 4, W = 44, t = 13; b.box(x, t, W, F - t, 0, plaster(o.wall, { worn: 0.1, seed: o.seed, under: brick('#a8644c') }));
  if (o.base) b.box(x - 1, F - 22, W + 2, 22, 1, o.base); for (const X of [x, x + W - 3]) b.box(X, t, 3, F - t - (o.base ? 22 : 0), 0.95, plain(o.paint, 0.6));
  b.trim(x - 1, F - 24, W + 2, o.trim, 2, 3); b.trim(x, F - 40, W, o.paint, 1, 2);
  b.door(20, F - 19, 12, 17, { col: o.door, frame: o.trim, d: 3, z: 1 });
  for (const X of [9, 36]) b.win(X, F - 16, 7, 8, { frame: o.trim, bars: '#3a3440', z: 1 });
  for (const [k, y] of [[0, F - 35], [1, F - 51]]) for (const [n, X] of [[0, 13], [1, 24], [2, 35]]) { if (o.loggia && k) continue; b.win(X, y, 5, 8, { sill: o.paint, panes: '#8a6a50', shut: n === 1 ? null : o.shut, lit: o.lit === k * 3 + n }); b.box(X - 1, y - 2, 7, 1, 2, plain(o.paint, 0.7)); }
  if (o.loggia) { b.box(8, F - 54, 36, 12, -6, dark(F - 54, 14)); for (let i = 0; i < 5; i++) b.column(8 + i * 8.4, F - 55, 3, 12, '#f0e4cc', 3); b.box(7, F - 45, 38, 3, 4, plain(o.trim, 0.6)); b.leaf(9, F - 49, 8, 5, '#e0506a', 2); b.leaf(33, F - 49, 9, 5, '#f0b040', 5); }
  o.more(b, F); b.roof(0, 6, 52, t - 6, o.roof, { peak: 0.08 }); if (o.chim) chimney(b, o.chim, 2, 8, 9, brick('#b0684c', 5, 3), '#d8c8a8');
});
const stall = (w, h, a, c, goods, o = {}) => make(w, h, b => {
  const F = h - 3, post = round('#8a5c38'); b.box(6, 14, w - 13, F - 20, -9, wood(o.back || '#5a4034', 5)); b.box(6, F - 6, w - 13, 6, -9, dark(F - 6, 8)); for (const x of [3, w - 7]) b.box(x, 10, 3, F - 10, 4, post);
  b.box(1, F - 13, w - 3, 5, 9, wood('#c08e58', 5, false)); b.box(2, F - 8, w - 5, 7, 6, wood('#96683e', 6)); if (o.cloth) for (let i = 0; i < w - 8; i++) b.box(4 + i, F - 8, 1, 4 + Math.abs((i % 10) - 5) * 0.6, 7, plain(o.cloth, 0.5));
  let x = 4; for (let i = 0; x < w - 13; i++, x += 11) { const g = goods[i % goods.length]; if (!g) continue; const [kind, u, v] = g;
    if (kind === 'pile') { b.box(x, F - 14, 10, 3, 11, wood('#b88c50', 2, false)); for (let k = 0; k < 7; k++) b.ball(x + 2.5 + (k > 3 ? k - 4 : k) * 2.4 + (k > 3 ? 1 : 0), F - (k > 3 ? 18 : 15), 2, 2, 12, k % 2 ? u : v || u); }
    if (kind === 'jar') { for (const q of [0, 5]) { b.box(x + q, F - 20, 5, 8, 11, round(q ? v || u : u)); b.box(x + 1 + q, F - 22, 3, 2, 12, plain(u, 0.8)); } }
    if (kind === 'cloth') for (let k = 0; k < 3; k++) b.box(x + k, F - 15 - k * 3, 9 - k, 3, 11 - k, round([u, v, u][k], false));
    if (kind === 'loaf') for (let k = 0; k < 3; k++) b.ball(x + 3 + k * 3, F - 14 - (k === 1 ? 2 : 0), 3, 2, 11, k % 2 ? u : v);
    if (kind === 'fish') for (let k = 0; k < 3; k++) { b.ball(x + 4 + k, F - 13 - k * 2, 4, 1.6, 11 + k, k % 2 ? u : v); b.box(x + 8 + k, F - 14 - k * 2, 2, 3, 11, v); }
  }
  if (o.hang) for (let i = 10; i < w - 10; i += 9) { b.box(i, 15, 1, 3, 2, '#3a2a24'); b.box(i - 1, 18, 3, 5 + (i % 3), 3, round(o.hang[i % o.hang.length])); }
  b.fill(0, 1, w - 1, 15, 14, (X, Y, i, j) => { const s = Math.floor(i / 7) % 2 ? a : c; return step(tones(s), 0.75 - j * 0.028 + (i % 7 === 0 ? 0.14 : i % 7 === 6 ? -0.2 : 0) + (noise(X, Y, 6, 3) - 0.5) * 0.24, X, Y); }, (i, j) => { const e = Math.round((1 - j / 12) * 4); return i >= e && i < w - 1 - e && (j < 12 || (i % 7 > 0 && i % 7 < 6 && (j < 14 || (i % 7 > 1 && i % 7 < 5)))) ? j * 0.25 : false; }); b.box(4, 0, w - 9, 2, 15, round('#c09058', false));
});
const well = (o) => make(30, 46, b => { const F = 43; disc(b, 15, 30, 12, 4, 2, plain(o.rim, 0.8)); b.fill(3, 30, 24, F - 30, 2, o.stone, (i, j) => j < F - 34 + 4 * Math.sqrt(1 - ((i - 11.5) / 12.5) ** 2) ? (1 - Math.abs(i - 11.5) / 12) * 2 : false); disc(b, 15, 30, 9, 2.6, -5, '#182234'); for (const x of [4, 23]) b.box(x, 12, 3, 20, 5, round('#7a5236')); b.box(4, 17, 22, 3, 6, round('#a87848', false)); b.box(12, 17, 5, 3, 6.5, round(ROPE, false)); b.box(14, 20, 1, 7, 6, ROPE); b.box(12, 26, 6, 5, 7, round('#8a5c38')); b.box(12, 28, 6, 1, 7.5, '#4a4650'); b.box(25, 15, 2, 6, 7, '#5a4236'); if (o.thatch) thatch(b, 1, 3, 28, 10, o.thatch, 0.22); else b.roof(1, 4, 28, 9, o.roof, { peak: 0.18, moss: o.moss, noRafters: 1 }); });

// ---------------------------------------------------------------- Florence
const PIETRA = '#b0885c', MARB = '#efe8d8', GREEN = '#3f6e54', PINK = '#d8988c';
// rough blocks that swell out of the wall, as on the great Florentine houses
const rustic = hex => (X, Y) => { const r = Math.floor(Y / 7), u = X + (r % 2) * 7, a = u % 14, d = Y % 7, k = hash(Math.floor(u / 14), r, 7), t = tones(hex); if (a === 13 || d === 6) return t[0]; return step(t, 0.3 + k * 0.3 + (d < 2 ? 0.22 : d > 4 ? -0.1 : 0) + (a < 2 ? 0.12 : a > 10 ? -0.12 : 0) + (hash(X, Y, 3) - 0.5) * 0.28, X, Y); };
// two lights under one round arch
const bifora = (b, x, y, w, h, hex, o = {}) => { const z = o.z || 0; b.arch(x - 3, y - 3, w + 6, h + 3, z + 1.5, ashlar(hex, 5, 5)); b.arch(x, y, w, h, z + 0.6, plain(hex, 0.75)); const q = (w - 2) >> 1; for (const X of [x, x + q + 2]) b.arch(X, y + 4, q, h - 4, z - 4, (px, py, i, j) => o.lit ? step(tones('#e8a848'), 0.35 + j / h * 0.5, px, py) : step([[26, 20, 38], [44, 38, 62]], j / h, px, py), o.lit); b.box(x + q, y + 7, 2, h - 7, z + 1, plain('#f4ead4', 0.7)); b.ball(x + w / 2, y + 3, 1.6, 1.6, z - 2, INKY); b.box(x - 4, y + h, w + 8, 2, z + 4, plain(hex, 0.85)); };
// flat eaves reaching far out on carved rafters
const wideEaves = (b, x, y, w, h, hex) => { b.roof(x, y, w, h, hex, { peak: 0.05, z: 12, noRafters: 1 }); for (let i = 3; i < w - 4; i += 5) { b.box(x + i, y + h + 2, 3, 3, 9, plain('#7a5236', 0.6)); b.box(x + i, y + h + 5, 2, 1, 6, plain('#5a3a28', 0.5)); } };
const panels = (w, h) => (X, Y, i, j) => { const u = i % w, v = j % h, e = Math.min(u, w - 1 - u, v, h - 1 - v); if (e === 1) return tones(GREEN)[1 + (X % 3 > 0)]; if (e === 0) return tones(MARB)[1]; if (e > 2 && Math.abs(u - (w - 1) / 2) < w * 0.16 && v > 4 && v < h - 5) return tones(PINK)[2 + (hash(X, Y, 2) > 0.6)]; return step(tones(MARB), 0.56 + (noise(X, Y, 6, 2) - 0.5) * 0.4, X, Y); };
const duomo = done => make(156, 144, b => {
  const F = 141, S = panels(11, 17), cx = 78; const half = j => 41 * Math.pow(Math.max(0, 1 - (1 - j / 46) ** 2.25), 0.5);
  if (done) {   // the dome: brick shells under red tiles, eight marble ribs, a lantern at the top
    b.fill(cx - 41, 13, 82, 46, 2, (X, Y, i, j) => { const u = (i + 0.5 - 41) / half(j), f = u < -0.4 ? 0.86 : u < 0.4 ? 0.62 : 0.3, k = Math.floor((i + (j >> 2) % 2 * 2) / 4); return j % 4 === 3 ? tones('#c05c3c')[u < 0.4 ? 1 : 0] : step(tones('#c05c3c'), f + (hash(k, j >> 2, 4) - 0.5) * 0.3 + (j % 4 === 0 ? 0.1 : 0), X, Y); }, (i, j) => { const u = (i + 0.5 - 41) / half(j); return Math.abs(u) <= 1 ? 6 * Math.sqrt(1 - u * u) : false; });
    for (const f of [-0.95, -0.4, 0.4, 0.95]) for (let j = 1; j < 46; j++) b.box(cx + f * half(j) - 1.5, 13 + j, 3, 1, 11, plain(MARB, 0.75));
    b.box(cx - 8, 13, 16, 3, 13, plain(MARB, 0.7)); b.box(cx - 5, 5, 10, 9, 11, plain(MARB, 0.6)); for (const x of [-3, 1]) b.arch(cx + x, 7, 2, 7, 6, INKY); tri(b, cx - 5, 0, 10, 6, 13, plain('#d8cdb4', 0.6)); b.box(cx - 1, 0, 2, 2, 14, '#ffd870', 1);
    for (const [x, y] of [[52, 36], [77, 34], [102, 36]]) b.box(x, y, 2, 3, 6, INKY);
  } else {      // the great open hole that no one could roof, with the workmen's stage round it
    disc(b, cx, 55, 40, 7, 1, plain('#c8bca4', 0.6)); disc(b, cx, 55, 36, 5, -8, dark(46, 14)); for (const x of [44, 58, 74, 90, 106]) { b.box(x, 42, 5, 13 + (x === 74 ? 4 : 0), 6, brick('#c0603f', 5, 3)); b.box(x, 41, 5, 2, 7, plain(MARB, 0.7)); }
    for (const x of [38, 66, 86, 114]) b.box(x, 34, 2, 28, 9, round('#b08050')); b.box(35, 46, 86, 2, 10, round('#c89a60', false)); b.box(35, 38, 34, 2, 10, round('#c89a60', false)); line(b, 39, 60, 65, 48, 2, 9.5, plain('#8a6040', 0.5)); line(b, 88, 48, 113, 60, 2, 9.5, plain('#8a6040', 0.5)); b.box(48, 34, 9, 4, 11, brick('#c0603f', 4, 2)); b.box(96, 42, 8, 4, 11, ashlar(MARB, 4, 4));
  }
  b.fill(37, 58, 82, 34, 3, panels(12, 24), (i) => i < 18 ? i / 6 : i > 63 ? (81 - i) / 6 : 3); b.trim(35, 57, 86, MARB, 3, 8); for (const x of [45, 63, 78, 93, 111]) { const r = x === 45 || x === 111 ? 3.4 : 5; disc(b, x, 70, r + 2, 7, 7, plain(MARB, 0.75)); disc(b, x, 70, r, 5, -3, dark(64, 14)); }
  for (const x of [25, 131]) { b.ball(x, 88, 17, 14, 2, '#c05c3c', true); for (const f of [-0.5, 0.35]) for (let j = 0; j < 13; j++) b.box(x + f * 17 * Math.sqrt(1 - (1 - j / 14) ** 2), 75 + j, 1, 1, 4, plain(MARB, 0.7)); b.box(x - 1, 71, 3, 4, 4, plain(MARB, 0.7)); }   // the half domes at the sides
  b.box(8, 88, 140, F - 88, 5, S); b.box(47, 78, 62, F - 78, 8, S); gable(b, 50, 66, 56, 15, 8, panels(9, 12), MARB); b.trim(6, 87, 41, MARB, 3, 9); b.trim(109, 87, 41, MARB, 3, 9); b.trim(45, 78, 66, MARB, 3, 13); b.trim(6, 107, 144, MARB, 2, 11);
  disc(b, cx, 94, 11, 11, 12, plain(MARB, 0.75)); disc(b, cx, 94, 9, 9, 3, (X, Y, i, j) => { const a = Math.atan2(j - 8.5, i - 8.5), r = Math.hypot(j - 8.5, i - 8.5); return r < 2 ? rgb('#f0d078') : Math.abs((a + 7) * 1.91 % 1 - 0.5) > 0.36 || Math.abs(r - 6) < 0.6 ? [226, 214, 190] : tones(['#3a5aa0', '#a83a44', '#6a4a8a'][Math.floor((a + 7) * 1.91) % 3])[2]; });
  for (const [x, w, y] of [[21, 14, 113], [121, 14, 113], [68, 20, 109]]) { const z = w > 15 ? 8 : 5, m = Math.ceil(w * 0.5); lancet(b, x - 5, y - 6, w + 10, F - y + 6, z + 2.5, ashlar(MARB, 6, 6)); lancet(b, x - 3, y - 3, w + 6, F - y + 3, z + 1, plain(PINK, 0.5)); lancet(b, x - 1, y - 1, w + 2, F - y + 1, z + 2, plain(GREEN, 0.5)); lancet(b, x, y, w, F - y, z - 4, wood('#7a4a30', 4)); lancet(b, x, y, w, m, z - 1, (X, Y, i, j) => step(tones('#4a6aa8'), 0.5 + hash(X, Y, 3) * 0.3, X, Y)); b.ball(x + w / 2, y + m - 2, 2.4, 3, z, '#e8c060'); b.box(x, y + m, w, 2, z, plain(MARB, 0.6)); b.box(x + w / 2 - 1, y + m + 2, 2, F - y - m - 2, z - 3.5, '#3a2430'); }
  for (const x of [6, 45, 106, 145]) { const z = x === 45 || x === 106 ? 13 : 10; b.box(x, 82, 5, F - 82, z, plain(MARB, 0.6)); for (let y = 90; y < F - 8; y += 14) b.box(x + 1, y, 3, 9, z + 0.6, plain(y % 28 ? GREEN : PINK, 0.5)); tri(b, x - 1, 74, 7, 9, z + 1, plain(MARB, 0.75)); }
  b.steps(60, F - 3, 36, 2, '#d8cdb8');
});

// ---------------------------------------------------------------- the French town
const CLAY = '#b4aa98', OAK = '#5e4c44', STONE = '#908c92', SLATE = '#565a68';
// a timber frame over a stone foot: posts, rails and slanting braces, the upper floor leaning out
const frame = (b, x, y, w, h, z, wall, seed, bays) => { b.box(x, y, w, h, z, plaster(wall, { worn: 0.2, seed, under: wood('#8a7458', 3, false) })); const m = wood(OAK, 3), q = (w - 3) / bays; for (let i = 0; i <= bays; i++) b.box(x + i * q, y, 3, h, z + 1.6, m); b.box(x, y, w, 3, z + 2, wood(OAK, 3, false)); b.box(x, y + h - 3, w, 3, z + 2, wood(OAK, 3, false)); line(b, x + 3, y + h - 5, x + q, y + 3, 2, z + 1.3, plain(OAK, 0.5)); line(b, x + w - 5, y + h - 5, x + w - q - 2, y + 3, 2, z + 1.3, plain(OAK, 0.5)); };
const shingle = hex => tiles(hex, { moss: 1 });
const town = (w, h, o) => make(w, h, b => {
  const F = h - 3, x = 6, W = w - 12, mid = F - 24, t = o.t || 30; b.box(x + 1, mid, W - 2, 24, 0, o.stone ? rubble(STONE, 7) : plaster(o.wall, { worn: 0.32, seed: o.seed, under: rubble(STONE, 7) })); b.box(x, F - 6, W, 6, 1.5, rubble('#7c787e', 6));
  if (!o.stone) for (const X of [x, x + W - 3]) b.box(X, mid, 3, 19, 1.5, wood(OAK, 3));
  if (o.shutDoor) { b.box(o.d - 3, F - 23, 17, 23, 2, plain(OAK, 0.5)); boarded(b, o.d, F - 20, 11, 19, 3); line(b, o.d + 1, F - 19, o.d + 8, F - 4, 3, 5, plain('#94806a', 0.6)); } else b.door(o.d, F - 21, 11, 19, { arch: false, col: o.door || '#6a4c3a', frame: '#7a6656', d: 2 });
  for (const X of o.low) o.shutDoor ? boarded(b, X, F - 18, 9, 9) : b.win(X, F - 18, 9, 9, { frame: '#7a6656', panes: '#6a5444', lit: o.lit });
  frame(b, x - 2, t, W + 4, mid - t, 3, o.wall, o.seed + 1, o.bays); b.box(x - 2, mid, W + 4, 2, 5, plain(OAK, 0.6)); for (let i = 2; i < W; i += 9) b.box(x + i, mid + 2, 3, 2, 3, plain(OAK, 0.4));
  for (const X of o.up) o.shutDoor ? boarded(b, X, t + 5, 8, 9, 6) : b.win(X, t + 5, 8, 9, { z: 3, frame: '#7a6656', panes: '#6a5444', shut: '#6a6a70' });
  if (o.gable) { const g = t - 6; tri(b, 0, 2, w, g + 8, 9, shingle(o.roof)); tri(b, 7, 11, w - 14, g - 1, 4, plaster(o.wall, { worn: 0.2, seed: 5, under: wood('#8a7458', 3, false) })); b.box(w / 2 - 1, 12, 3, g - 2, 6, wood(OAK, 3)); line(b, w / 2, t - 14, w / 2 - 14, t - 1, 2, 5.4, plain(OAK, 0.5)); line(b, w / 2, t - 14, w / 2 + 14, t - 1, 2, 5.4, plain(OAK, 0.5)); b.box(w / 2 - 14, t - 13, 29, 3, 5.8, wood(OAK, 3, false)); b.box(1, t, 6, 4, 9, shingle(o.roof)); b.box(w - 7, t, 6, 4, 9, shingle(o.roof)); }
  else if (o.thatch) { thatch(b, 0, 9, w - 1, t - 10, o.thatch, 0.16, 11); b.box(10, 7, w - 21, 4, 13, thatched('#8a7a58')); for (let i = 12; i < w - 16; i += 6) line(b, i, 11, i + 4, 14, 1, 13.5, '#5e4c44'); }
  else b.roof(1, 9, w - 2, t - 10, o.roof, { peak: 0.13, mat: shingle(o.roof), z: 11, beam: OAK });
  if (o.chim) chimney(b, o.chim, 3, 10, 19, rubble('#8a8488', 5), '#75707a', 14); if (o.after) o.after(b, F, t);
});

// ---------------------------------------------------------------- Hawaii
const LAVA = '#5c5866', PILI = '#c4a664';
const poles = hex => (X, Y, i, j) => { const k = Math.floor(i / 4), a = i % 4, t = tones(hex); return j % 9 === 4 ? (a < 3 ? rgb(ROPE) : t[1]) : a === 3 ? t[0] : step(t, [0.6, 0.8, 0.4][a] + (hash(k, 1, 3) - 0.5) * 0.3, X, Y); };
const ridge = (b, x, y, w, hex) => { b.box(x, y, w, 5, 12, thatched(hex)); for (let i = 2; i < w - 2; i += 6) { b.box(x + i, y - 1, 2, 7, 13, plain('#7a5a38', 0.6)); } };
const purlins = (b, x, y, w, h, peak, n) => { for (let k = 1; k <= n; k++) { const j = Math.round(k * h / (n + 1)), e = Math.round((1 - j / h) * w * peak) + 2; for (let i = e; i < w - e; i++) if (i % 9 < 7) b.box(x + i, y + j, 1, 1, 8.8, i % 9 ? '#8a6c40' : '#5e4630'); } };
// a round thatched roof seen from the side
const cone = (b, cx, y, w, h, hex, z = 8) => { const on = (i, j) => { const u = (i + 0.5) / w * 2 - 1, k = (j + 1) / h, e = Math.sqrt(Math.max(0, 1 - u * u)) * 4; return Math.abs(u) <= Math.pow(k, 0.85) && j < h - 4 + e ? (1 - Math.abs(u)) * 4 : false; }; b.fill(cx - w / 2, y, w, h, z, thatched(hex), on); for (let k = 1; k < 4; k++) { const j = Math.round(h * k / 4), r = Math.pow((j + 1) / h, 0.85) * w / 2 - 2; for (let i = -Math.round(r); i < r; i++) b.box(cx + i, y + j + Math.sqrt(Math.max(0, 1 - (i / r) ** 2)) * 2, 1, 1, z + 4.6, '#8a6a3c'); } b.box(cx - 3, y - 2, 6, 5, z + 6, thatched(hex)); b.box(cx - 3, y + 2, 6, 1, z + 7, '#7a5634'); };
const CORAL = '#d8c8ac', coral = (s, worn = 0.34) => plaster('#ece0c8', { worn, seed: s, under: rubble(CORAL, 6) }), PALM = '#b4985e';

// ---------------------------------------------------------------- the fleet
const sail = (b, x, y, w, h, hex, z) => { b.fill(x, y, w, h, z, (X, Y, i, j) => { const s = (j - i * 0.14 + 40) % 8; return s < 1 ? tones('#7a4a30')[2] : step(tones(hex), 0.72 - i / w * 0.34 - s * 0.035 + (noise(X, Y, 7, 3) - 0.5) * 0.3, X, Y); }, (i, j) => j >= i * 0.14 && j < h - (w - i) * 0.05 && i >= (1 - j / h) * 3 && i < w - (1 - j / h) * 4 ? Math.sin(((j - i * 0.14 + 40) % 8) / 8 * 3.14) * 1.4 : false); for (let j = 10; j < h - 2; j += 8) b.box(x + w - 2, y + j, 3, 1, z + 1, ROPE); };
const shipHull = (b, x, y, w, h, hex, rise, trim) => { const up = i => { const u = i / w; return Math.round((u < 0.3 ? (0.3 - u) ** 2 * 11 : u > 0.72 ? (u - 0.72) ** 2 * 9 : 0) * rise); }; b.fill(x, y - rise, w, h + rise, 6, (X, Y, i, j) => { const v = j - rise + up(i), t = tones(hex); if (v < 2) return tones(trim)[v ? 2 : 4]; if (v > 4 && v < 7) return tones('#d8a848')[v === 5 ? 3 : 1]; if (j > h + rise - 5) return step(tones('#8a5a40'), 0.2 + (noise(X, Y, 5, 2)) * 0.3, X, Y); return v % 4 === 3 ? t[0] : step(t, 0.72 - v / h * 0.5 + (hash(Math.floor((i + (v >> 2) * 9) / 19), v >> 2, 4) - 0.5) * 0.26, X, Y); }, (i, j) => { const v = j - rise + up(i), k = Math.max(0, j - rise) / h; return v >= 0 && i >= k * k * h * 0.55 && i < w - k * k * h * 0.9 ? -k * 3 : false; }); b.fill(x + 6, y + h - 1, w - 18, 3, 1, (X, Y, i, j) => hash(i >> 2, j, 3) > 0.35 ? [232, 246, 248] : null); return up; };
const eye = (b, x, y) => { disc(b, x, y, 5, 3.5, 8, '#f6f0e0'); disc(b, x + 1, y, 2.4, 2.6, 9, '#22202e'); b.box(x, y - 2, 1, 1, 9.5, '#ffffff'); };

export const BUILDINGS = {
  // ---------------------------------------------------------- Portugal
  c9_tower: make(116, 112, b => {
    const F = 109, T = '#d8c49c', B = '#3f6aa8'; b.box(9, 62, 98, F - 62, 0, limed(4, 0.14)); b.quoins(9, 68, F - 78, T); b.quoins(107, 68, F - 78, T, 1); b.box(8, F - 8, 100, 8, 1.5, plain(B, 0.45)); b.box(8, F - 9, 100, 1, 2, plain(B, 0.9));
    for (const x of [22, 86]) { b.win(x, 71, 9, 14, { frame: T, shut: B, panes: '#8a5a3c', lit: x === 22, box: '#e0506a' }); }
    b.win(23, F - 19, 8, 8, { frame: T, bars: '#2e2a38' }); b.win(86, F - 19, 8, 8, { frame: T, bars: '#2e2a38' });
    b.roof(4, 47, 108, 14, TERRA, { peak: 0.06, moss: 1 });
    // the round tower, bulging toward us, with a gallery at the top
    const cyl = (x, y, w, h, z, m) => b.fill(x, y, w, h, z, (X, Y, i, j) => { const c = m(X, Y, i, j, w, h), u = (i + 0.5) / w; const k = u < 0.6 ? 0 : (u - 0.6) * 0.75; return [c[0] * (1 - k), c[1] * (1 - k), c[2] * (1 - k * 0.8)]; }, i => Math.sqrt(1 - ((i + 0.5) / w * 2 - 1) ** 2) * 5);
    cyl(39, 20, 38, F - 20, 5, limed(8, 0.13)); for (let j = 0; j < 8; j++) cyl(39, F - 8 + j, 38, 1, 6, plain(B, 0.45)); cyl(39, 60, 38, 3, 6.5, plain(T, 0.7)); cyl(36, 18, 44, 4, 9, plain(T, 0.7)); for (let i = 0; i < 6; i++) b.box(38 + i * 7, 22, 3, 3, 10, plain(T, 0.45)); for (let i = 0; i < 6; i++) b.box(36 + i * 7.7, 11, 5, 8, 11, limed(2, 0.05)); for (let i = 0; i < 6; i++) b.box(36 + i * 7.7, 10, 5, 1, 12, plain(T, 0.8));
    b.win(54, 29, 9, 15, { arch: 1, frame: T, z: 10, panes: '#8a5a3c', lit: 1 }); b.win(54, 53, 9, 5, { frame: T, z: 10 }); b.shield(58, 68, B, '#f6f0e0');
    b.door(51, F - 26, 15, 24, { frame: T, col: '#6e4228', z: 10, d: 4 }); b.steps(46, F - 3, 24, 2, '#d8cdb4'); b.lantern(72, F - 24);
    const g = '#d8a440'; for (let a = 0; a < 6.28; a += 0.1) { b.box(58 + Math.cos(a) * 7, 8 + Math.sin(a) * 7, 1.4, 1.4, 9, plain(g, 0.7)); b.box(58 + Math.cos(a) * 7, 8 + Math.sin(a) * 2.4, 1, 1, 10, plain(g, 0.9)); b.box(58 + Math.cos(a) * 3, 8 + Math.sin(a) * 7, 1, 1, 10, plain(g, 0.5)); } disc(b, 58.5, 8.5, 2, 2, 11, '#f8e8a8'); b.box(57, 15, 3, 4, 9, plain(g, 0.4));   // an armillary sphere, for the stars
    b.pot(40 - 8, F - 6); b.pot(78, F - 6, '#b8623f', '#f0b040'); b.leaf(100, 66, 9, 34, '#c84a8a', 7);
  }),
  c9_shipyard: make(120, 92, b => {
    const F = 89, oak = '#8a5c36', wd = '#d09c60'; b.box(7, 26, 106, F - 26, -16, wood('#543c34', 6)); b.box(7, F - 16, 106, 16, -14, plain('#a07c54', 0.45)); for (let i = 0; i < 40; i++) b.box(9 + hash(i, 1, 3) * 100, F - 13 + hash(i, 2, 3) * 11, 3, 1, -13, '#ecca94');
    for (const [x, w] of [[14, 20], [92, 14]]) { b.box(x, 38, w, 2, -10, wood(oak, 2, false)); for (let i = 1; i < w - 3; i += 5) b.box(x + i, 33 + (i % 2), 3, 5, -10, round(['#7a8a94', '#b87a44', '#c8b48a'][i % 3])); } line(b, 40, 34, 58, 40, 2, -11, plain('#b8b4b0', 0.6)); b.box(37, 32, 4, 4, -10, wood('#8a5c36', 2));
    for (const x of [30, 48, 66, 84]) { b.box(x - 6, F - 5, 13, 5, 2, wood('#6a4630', 3, false)); b.box(x - 3, F - 9, 7, 4, 1, wood('#7a5236', 3, false)); }
    b.fill(12, 34, 94, 50, 2, (X, Y, i, j) => { const u = (i - 46) / 46, top = 14 - Math.round(u * u * 12), on = j > 26 + Math.sin(i / 9) * 2 + (i > 56 ? 4 : 0); if (j < top + 3) return tones(wd)[j === top ? 4 : 2]; if (!on) return i % 8 < 3 ? tones('#b88450')[[3, 2, 1][i % 8]] : j === 24 || j === 25 ? tones('#b88450')[2] : [40, 28, 38]; return (j - top) % 5 === 4 ? tones(wd)[0] : (i + 3) % 8 === 0 && (j - top) % 5 === 2 ? tones(wd)[1] : step(tones(wd), 0.86 - (j - top) / 42 * 0.6 + (hash(Math.floor((i + (j / 5 | 0) * 13) / 26), j / 5 | 0, 6) - 0.5) * 0.24, X, Y); },
      (i, j) => { const u = (i - 46) / 46, top = 14 - Math.round(u * u * 12), low = 47 - Math.round(Math.abs(u) ** 2.4 * 28); return j >= top && j <= low ? (j > 26 || i % 8 < 3 || j < top + 3 ? 4 + (1 - Math.abs(u)) * 5 : 0) : false; });
    for (let j = 0; j < 40; j++) b.box(11 - Math.min(4, j / 7) + (j > 24 ? (j - 24) * 0.7 : 0), 32 + j, 4, 1, 1, plain(oak, 0.7));
    for (const [x, y] of [[17, 60], [90, 58]]) { b.box(x, y, 2, F - y, 5, round(oak)); b.box(x + 12, y, 2, F - y, 5, round(oak)); b.box(x - 3, y, 20, 3, 7, wood('#c09058', 3, false)); line(b, x, F - 4, x + 12, y + 5, 1, 4.6, plain(oak, 0.4)); } b.box(92, 54, 6, 4, 8, round('#6a4630')); for (let k = 0; k < 8; k++) b.box(56, F - 38 + k * 4, 9, 1, 6, plain(oak, 0.7)); b.box(55, F - 42, 2, 41, 6, round(oak)); b.box(64, F - 42, 2, 41, 6, round(oak));
    for (const x of [6, 39, 74, 109]) { b.box(x, 24, 5, F - 24, 8, wood(oak, 5)); b.box(x - 1, F - 5, 7, 5, 9, ashlar('#b0a48e', 7, 5)); if (x < 100) line(b, x + 5, 36, x + 13, 28, 2, 8, plain(oak, 0.5)); if (x > 10) line(b, x - 2, 36, x - 10, 28, 2, 8, plain(oak, 0.5)); } b.box(4, 24, 112, 4, 9, wood(oak, 4, false));
    b.roof(0, 5, 120, 18, '#b0583a', { peak: 0.06, moss: 1, z: 13 });
    for (let i = 0; i < 3; i++) disc(b, 112, F - 12 + i * 4, 5, 3, 10, plain(ROPE, 0.3 + i * 0.2));
  }),
  b_mill: make(58, 86, b => {
    const F = 83, B = '#3f6aa8', hw = j => 14 + j * 0.17; const body = (y, h, z, m) => b.fill(4, y, 50, h, z, (X, Y, i, j) => { const u = (i - 24.5) / hw(Y - 28), c = m(X, Y, i, j, 50, h), k = u > 0.2 ? (u - 0.2) * 0.42 : 0; return [c[0] * (1 - k), c[1] * (1 - k), c[2] * (1 - k * 0.8)]; }, (i, j) => { const u = (i + 0.5 - 25) / hw(y + j - 28); return Math.abs(u) <= 1 ? Math.sqrt(1 - u * u) * 5 : false; });
    body(27, F - 27, 0, limed(6, 0.17)); body(F - 8, 8, 1, plain(B, 0.45)); body(F - 9, 1, 1.5, plain(B, 0.9)); body(28, 3, 1.2, plain(B, 0.6));
    b.win(25, 38, 8, 9, { frame: '#d8c49c', z: 5, panes: '#6a4a34', shut: B }); b.door(24, F - 24, 11, 22, { col: '#3f7a6a', frame: '#d8c49c', z: 5, d: 3 }); b.win(13, 55, 5, 6, { frame: '#d8c49c', z: 3 });
    b.fill(9, 8, 40, 20, 9, (X, Y, i, j) => { const v = (j + Math.abs(i - 20) * 0.12) % 5; return v >= 4 ? tones('#7a5640')[0] : step(tones('#8a6248'), 0.78 - i / 40 * 0.55 + (hash(i >> 2, (j / 5) | 0, 5) - 0.5) * 0.35, X, Y); }, (i, j) => Math.abs(i + 0.5 - 20) <= Math.sqrt((j + 1) / 20) * 20 ? (1 - Math.abs(i - 20) / 20) * 4 : false); fringe(b, 10, 28, 38, '#7a5640', 9, 2); b.box(28, 5, 2, 4, 12, plain('#d8a440', 0.7)); b.box(25, 23, 9, 8, 14, wood('#6a4630', 3)); 
    for (let i = 0; i < 3; i++) { b.ball(9 + i * 4, F - 4 - (i % 2) * 2, 4, 4, 9 + i, '#d8c49c'); } b.box(12, F - 8, 3, 1, 14, '#8a7448'); disc(b, 47, F - 6, 6, 6, 7, plain('#a8a098', 0.6)); disc(b, 47, F - 6, 1.6, 1.6, 6, INKY);   // flour sacks and a spare millstone
  }),
  b_sails: [84, 84, p => build(p, b => {
    for (let a = 0; a < 4; a++) { const X = (u, v) => [[u, v], [-v, u], [-u, -v], [v, -u]][a], put = (u, v, z, m) => { const [x, y] = X(u, v); b.box(42 + x, 42 + y, 1, 1, z, typeof m === 'string' ? m : () => m); };
      for (let u = 13; u < 40; u++) for (let v = 2; v < 13; v++) put(u, v, u % 6 === 0 || v === 12 || v === 7 ? 1.2 : 0, u % 6 === 0 || v === 12 || v === 7 ? '#94704c' : tones('#f0e4c4')[hash(u, v, a) > 0.9 ? 1 : (u % 6 < 3 ? 3 : 2) + (v < 4 ? 1 : 0)]);
      for (let u = 2; u < 41; u++) for (let v = -1; v < 2; v++) put(u, v, 2.4, ['#a87848', '#7a5236', '#5a3a28'][v + 1]); for (let u = 14; u < 38; u += 12) for (let v = -2; v < 2; v++) put(u, v, 3, ROPE); }
    disc(b, 42, 42, 5, 5, 6, plain('#8a5c38', 0.5)); disc(b, 42, 42, 2.4, 2.4, 7, '#4a4650');
  })],
  b_chapel: make(60, 86, b => {
    const F = 83, G = '#e0a848', W = limed(3, 0.08); b.box(6, 36, 48, F - 36, 0, W); gable(b, 5, 12, 50, 26, 0, W, G); b.box(5, F - 8, 50, 8, 1.5, plain(G, 0.45)); for (const x of [6, 50]) b.box(x, 38, 4, F - 46, 1.2, plain(G, 0.55)); b.trim(5, 36, 50, G, 2, 3);
    b.box(20, 7, 20, 17, 5, W); b.trim(18, 22, 24, G, 2, 8); b.arch(25, 9, 10, 13, -2, dark(8, 16)); b.bell(30, 11); b.fill(17, 1, 26, 7, 8, tiles(TERRA), (i, j) => Math.abs(i - 12.5) <= (j + 2) * 1.5); b.cross(30, 0, 7, '#e8c060');
    disc(b, 30, 43, 8, 8, 2, plain('#d8c49c', 0.7)); disc(b, 30, 43, 6, 6, -4, (X, Y, i, j) => i === 5 || i === 6 || j === 5 || j === 6 ? rgb('#e8d8b0') : tones(['#3a6ac0', '#d85a4a', '#e8b848', '#4a9a7a'][(i > 6) + (j > 6) * 2])[2]);
    b.door(23, F - 27, 14, 25, { frame: '#d8c49c', col: '#6a4028', d: 4 }); for (const x of [12, 43]) b.win(x, F - 27, 5, 10, { arch: 1, frame: '#d8c49c' }); b.pot(10, F - 6); b.pot(44, F - 6, '#b8623f', '#f0b040'); b.steps(20, F - 3, 20, 2, '#d8cdb4');
  }),
  b_cotA: cottage(66, 74, { seed: 2, band: '#3f6fb0', d: 28, win: [12, 47], door: '#3f7a6a', shut: '#3f7a6a', lit: 47, box: '#e0405a', chim: 47, moss: 1, after: (b, F) => { b.leaf(2, 34, 9, 30, '#c84a8a', 5); b.pot(19, F - 6); } }),
  b_cotB: cottage(64, 72, { seed: 7, band: '#e0a444', d: 15, win: [45], door: '#8a3a2a', shut: '#8a3a2a', roof: '#b0503a', chim: 9, corner: 1, square: 1, more: (b, F) => { b.box(28, F - 21, 14, 2, 4, round('#a87848', false)); for (let i = 0; i < 5; i++) b.box(29 + i * 2.6, F - 19, 2, 7 - (i % 2) * 2, 3, i % 2 ? '#f0e4c0' : '#d8583a'); b.box(28, F - 7, 16, 3, 7, wood('#9a6a40', 3, false)); b.box(30, F - 4, 2, 4, 6, '#5a3a28'); b.box(40, F - 4, 2, 4, 6, '#5a3a28'); } }),   // garlic and peppers drying over a bench
  b_cotC: cottage(62, 72, { seed: 11, band: '#c0584a', d: 38, win: [12], door: '#3f6aa8', shut: '#3f6aa8', roof: '#c86c42', lit: 12, moss: 1, more: (b, F) => { b.win(25, F - 24, 6, 6, { frame: '#e0d0b0' }); }, after: (b, F) => { b.box(34, F - 32, 20, 3, 9, round('#8a5c38', false)); b.leaf(31, F - 39, 26, 11, '#7a4a9a', 4); for (let i = 0; i < 4; i++) b.box(35 + i * 5, F - 30, 2, 4, 9, '#6a3a7a'); b.box(22, F - 8, 7, 8, 6, round('#c8764a')); b.box(23, F - 10, 5, 2, 7, plain('#c8764a', 0.8)); } }),   // a vine over the door and a water jar
  b_wellP: well({ rim: '#e8dcc0', stone: limed(5, 0.4), roof: TERRA, moss: 1 }),
  // ---------------------------------------------------------- Genoa
  c9_workshop: make(120, 104, b => {
    const F = 101, T = '#e8dcc0', P = '#f0d098'; b.box(8, 28, 104, F - 28, 0, plaster('#d89c50', { worn: 0.13, seed: 3, under: brick('#a8644c') })); b.box(7, F - 40, 106, 40, 1.5, bands('#ece2cc', '#66667a', 5)); b.trim(6, F - 42, 108, T, 3, 5);
    for (const x of [8, 44, 72, 108]) b.box(x, 30, 4, 29, 0.9, plain(P, 0.6)); for (const x of [20, 56, 90]) { tri(b, x - 5, 31, 19, 6, 0.9, plain(P, 0.8)); b.win(x, 40, 9, 15, { arch: x === 56, frame: P, panes: '#8a5a3c', shut: x === 56 ? null : '#3f7a62', lit: x === 56 }); }
    // the way in, wide and light, with a painted compass rose over it
    b.door(48, F - 32, 24, 30, { frame: T, col: '#74452c', d: 5, z: 1.5 }); disc(b, 60, F - 44, 9, 9, 7, plain('#e8c060', 0.6)); disc(b, 60, F - 44, 8, 8, 7.4, plain('#f4ead0', 0.7)); for (let a = 0; a < 8; a++) for (let r = 1; r < (a % 2 ? 4 : 7); r++) b.box(59.5 + Math.cos(a * 0.785) * r, F - 44.5 + Math.sin(a * 0.785) * r, 1.5, 1.5, 8, a % 2 ? '#3f6f9a' : '#b8312a');
    // charts hung out to dry on both sides
    for (const x of [14, 82]) { b.box(x - 1, F - 32, 26, 2, 7, round('#8a5c38', false)); b.fill(x, F - 30, 24, 19, 5, (X, Y, i, j) => { const n = noise(i, j, 6, x); return j === 0 || j === 18 || i === 0 || i === 23 ? tones('#e8d8a8')[1] : (i % 8 === 0 || j % 7 === 0) && n < 0.5 ? [150, 176, 182] : n > 0.52 ? tones(n > 0.7 ? '#a88a50' : '#8aa060')[2] : tones('#a8c8cc')[3]; }); b.box(x - 1, F - 12, 26, 2, 7, round('#8a5c38', false)); }
    b.lantern(75, F - 34); b.box(35, F - 7, 6, 7, 8, round('#a8643c')); for (let i = 0; i < 3; i++) b.box(35 + i * 2, F - 14 + (i % 2) * 2, 2, 8, 5, round('#f0e4c0'));   // rolled charts in a jar
    b.roof(2, 11, 116, 16, TERRA, { peak: 0.07 }); chimney(b, 40, 4, 11, 13, brick('#b0684c', 5, 3), T); b.box(74, 6, 22, 12, 11, plaster('#d89c50', { worn: 0.1 })); b.win(81, 9, 8, 7, { z: 11, frame: P, lit: 1 }); b.roof(71, 2, 28, 5, TERRA, { peak: 0.12, z: 14, noRafters: 1 });
  }),
  b_genA: genoese({ seed: 2, wall: '#dc8672', paint: '#f0d8b4', trim: '#ece0c8', shut: '#3f7a62', door: '#5a3a28', roof: '#b0563c', lit: 1, base: ashlar('#c8b8a0', 10, 6), more: (b, F) => { b.box(8, F - 38, 36, 1, 5, ROPE); for (const [x, w, h, c] of [[12, 6, 8, '#f4efe2'], [20, 5, 6, '#5a86b8'], [27, 7, 9, '#e8dcc0'], [36, 5, 6, '#d6705a']]) b.box(x, F - 37, w, h, 5, wood(c, 4)); } }),
  b_genB: genoese({ seed: 5, wall: '#e8c67c', paint: '#5a8a80', trim: '#ece2cc', shut: '#3f6a8a', door: '#3f6a5a', roof: '#a84e3a', lit: 3, chim: 16, base: bands('#ece2cc', '#66667a', 4), more: (b, F) => { b.balcony(17, F - 32, 19, 6, '#3a3440', { iron: 1 }); b.leaf(17, F - 35, 9, 5, '#e0506a', 4); } }),
  b_genC: genoese({ seed: 9, wall: '#bc5c4c', paint: '#ecc890', trim: '#e8d8b8', shut: '#5a7a4a', door: '#6a4028', roof: '#bc6444', lit: 0, chim: 14, loggia: 1, base: rubble('#a89a8c', 7), more: (b, F) => { b.arch(22, F - 38, 9, 13, 2, plain('#ecc890', 0.7)); b.arch(24, F - 36, 5, 10, -1, '#3a5a90'); b.box(25, F - 34, 3, 7, 1, round('#f0e4d0')); } }),
  c9_palazzo: make(120, 110, b => {
    const F = 107, T = '#f2e8d2', S = bands('#efe6d4', '#5c5c70', 5), P = '#e8b868'; b.box(8, 22, 104, F - 22, 0, S); b.box(10, 30, 100, 35, 0.5, plaster('#dca08a', { worn: 0.06, seed: 4 }));
    for (let i = 0; i < 6; i++) { const x = 10 + i * 19.2; b.box(x, 30, 4, 35, 1.4, plain('#f4e4c0', 0.6)); b.box(x - 1, 30, 6, 2, 2, plain(P, 0.8)); }
    for (let i = 0; i < 5; i++) { const x = 17 + i * 19.2; if (i !== 2) { b.box(x - 1, 34, 13, 2, 1.5, plain(P, 0.8)); bifora(b, x, 40, 11, 21, '#f0e4cc', { lit: i === 1 || i === 4 }); } }
    b.trim(6, 65, 108, T, 4, 7); for (let i = 0; i < 5; i++) { const x = 12 + i * 20; if (i === 2) continue; b.arch(x - 2, 73, 20, F - 73, 2.5, bands('#efe6d4', '#5c5c70', 5)); b.arch(x, 75, 16, F - 75, -9, dark(75, 34)); b.box(x + 3, F - 11, 10, 11, -5, i % 2 ? wood('#a87848', 3) : plain('#c8b088', 0.5)); if (i % 2) b.box(x + 3, F - 8, 10, 1, -4, '#4a4048'); else { b.ball(x + 8, F - 12, 5, 4, -4, '#dcc8a0'); b.box(x + 7, F - 17, 2, 2, -3, '#8a7448'); } }
    for (const x of [8, 29, 87, 108]) b.column(x, 76, 4, F - 76, T, 7);
    b.box(47, 24, 26, F - 24, 4, S); b.trim(45, 65, 30, T, 4, 10); b.win(54, 40, 12, 20, { arch: 1, frame: T, z: 4, panes: '#d8c8a8', lit: 1 }); b.balcony(49, 53, 22, 9, '#e8dcc4'); b.door(52, F - 31, 16, 29, { frame: T, col: '#5e3826', z: 4, d: 4 }); b.steps(48, F - 3, 24, 2, '#d8ccb8');
    b.trim(5, 21, 110, T, 4, 8); for (let i = 0; i < 12; i++) if (i < 5 || i > 6) { b.box(6 + i * 9.3, 11, 6, 11, 5, S); b.box(5 + i * 9.3, 10, 8, 2, 6, plain(T, 0.75)); }
    b.box(50, 6, 20, 17, 7, S); b.trim(48, 4, 24, T, 3, 11); b.box(52, 9, 16, 11, 9, '#f6f2e6'); b.box(59, 9, 2, 11, 9.5, '#c2322c'); b.box(52, 13, 16, 2, 9.5, '#c2322c'); b.lantern(72, F - 26);   // the red cross of the city
  }),
  b_hoist: make(84, 98, b => {
    const F = 95; b.box(5, 58, 36, F - 58, 0, wood('#8e6440', 5)); for (const x of [5, 37]) b.box(x, 57, 4, F - 57, 2, wood('#6a4630', 4)); b.box(4, F - 5, 38, 5, 3, ashlar('#a8a0a0', 9, 5)); disc(b, 23, 77, 14, 14, 3, wood('#5e4030', 3)); disc(b, 23, 77, 11.5, 11.5, 1, wood('#b8905c', 3, false)); disc(b, 23, 77, 9.5, 9.5, -6, dark(66, 22)); for (let a = 0; a < 8; a++) line(b, 23, 77, 23 + Math.cos(a * 0.785) * 11, 77 + Math.sin(a * 0.785) * 11, 2, 2.4, plain('#b08050', 0.6)); disc(b, 23.5, 77.5, 3, 3, 5, plain('#4a4650', 0.7));
    b.roof(1, 47, 44, 10, '#8a6048', { mat: wood('#9a7050', 5), peak: 0.1, noRidge: 1 });
    b.box(20, 10, 7, 40, 5, wood('#7a5236', 7)); b.box(18, 44, 11, 5, 7, wood('#5e4030', 5)); line(b, 22, 32, 79, 7, 4, 6, wood('#a87848', 4, false)); line(b, 26, 48, 50, 21, 3, 4, plain('#7a5236', 0.55)); for (const [x, y] of [[23, 30], [50, 19]]) b.box(x, y - 1, 4, 7, 8, plain('#4a4650', 0.6)); disc(b, 79, 9, 4, 4, 9, plain('#6a4630', 0.6)); line(b, 23, 10, 78, 6, 1, 7, ROPE); line(b, 23, 12, 23, 47, 1, 8, ROPE);
    b.box(80, 12, 1, 38, 8, ROPE); line(b, 80, 46, 73, 53, 1, 8, ROPE); line(b, 80, 46, 81, 53, 1, 8, ROPE); b.box(70, 54, 14, 13, 8, wood('#b8864e', 4, false)); b.box(70, 54, 2, 13, 9, '#7a5236'); b.box(81, 54, 2, 13, 9, '#7a5236');
  }),
  b_light: [92, 168, p => build(p, b => {   // the harbour light on its rock
    const F = 162, S = ashlar('#ddd0b8', 11, 6), T = '#ece0c8';
    for (let i = 0; i < 34; i++) { const x = 9 + hash(i, 1, 3) * 72, y = F - 22 + hash(i, 2, 3) * 18; b.ball(x, y, 6 + hash(i, 4, 3) * 3, 5 + hash(i, 5, 3) * 2, i * 0.18, i % 3 ? '#8a8284' : '#9c9288'); } for (let i = 0; i < 9; i++) b.leaf(8 + i * 9, F - 8, 8, 5, null, i);
    b.box(23, 88, 46, F - 98, 8, S); b.quoins(23, 94, F - 106, T); b.quoins(69, 94, F - 106, T, 1); b.trim(20, 85, 52, T, 4, 14); for (let i = 0; i < 7; i++) b.box(20 + i * 7.6, 78, 5, 8, 12, S);
    b.box(29, 50, 34, 37, 5, S); b.quoins(29, 56, 28, T); b.quoins(63, 56, 28, T, 1); b.trim(26, 47, 40, T, 4, 11); for (let i = 0; i < 6; i++) b.box(26 + i * 7, 40, 5, 8, 10, S);
    b.box(37, 20, 18, 28, 4, plain('#5a4e58', 0.5)); b.box(39, 23, 14, 23, 5, (X, Y, i, j) => step([rgb('#f0a040'), rgb('#ffd070'), rgb('#fff4c8')], 1.2 - Math.hypot(i - 6.5, j - 13) / 11, X, Y), 1); for (const x of [43, 48]) b.box(x, 23, 1, 23, 7, '#5a4e58'); b.box(39, 34, 14, 1, 7, '#5a4e58'); b.fill(33, 7, 26, 14, 9, tiles('#a84e3a'), (i, j) => Math.abs(i - 12.5) <= (j + 1) * 0.93); b.ball(46, 6, 2.5, 2.5, 10, '#e8c060'); b.box(45, 0, 2, 5, 10, '#e8c060');
    b.win(43, 57, 6, 10, { arch: 1, frame: T, z: 5 }); for (const y of [97, 117]) b.win(43, y, 6, 10, { arch: 1, frame: T, z: 8, lit: y === 117 }); b.box(29, 71, 34, 14, 6.5, '#f6f2e6'); b.box(44, 71, 4, 14, 7, '#c2322c'); b.box(29, 76, 34, 4, 7, '#c2322c'); b.door(39, F - 29, 14, 21, { frame: T, col: '#6a4a34', z: 8, d: 3 }); b.steps(36, F - 7, 20, 3, '#c8bcaa');
  })],
  b_stallG: stall(100, 48, '#b8463a', '#f4ead2', [['pile', '#e08a34', '#f0b050'], ['pile', '#c8402e', '#d8583a'], ['jar', '#5a86b8', '#e8dcc0'], ['pile', '#7aa83e', '#5a8a34'], ['loaf', '#c8904e', '#e0b070'], ['cloth', '#7a4a7a', '#d8b060'], ['pile', '#6a3a7a', '#8a5a9a']], { cloth: '#d8b468' }),
  b_stallS: stall(44, 46, '#3f6a9a', '#f4ead2', [['cloth', '#d8a83c', '#a83a44'], ['jar', '#c08a3a', '#8a5a34'], ['cloth', '#3a7a8a', '#e8dcc0']], { cloth: '#8a3a44', hang: ['#c08a3a', '#a83a34'] }),
  b_stallF: stall(52, 46, '#4a8a8a', '#f0e8d4', [['fish', '#a8b8c0', '#c8d4d8'], ['pile', '#d8d0c0', '#a8a0a0'], ['fish', '#e0a090', '#d88a78'], ['fish', '#8a9aa8', '#b8c4cc']], { hang: ['#b8c8d0', '#8a9aa8'] }),
  // ---------------------------------------------------------- Florence
  c9_duomo: duomo(false), c9_duomo2: duomo(true),
  b_bell: make(44, 130, b => {   // the slim bell tower in white, green and pink
    const F = 127; b.box(6, 13, 31, F - 13, 0, panels(10, 20)); for (const x of [3, 34]) { b.box(x, 13, 6, F - 13, 3, plain(MARB, 0.6)); for (let y = 17; y < F - 6; y += 9) b.box(x + 1, y, 4, 6, 3.5, plain(y % 2 ? GREEN : PINK, 0.5)); }
    for (const y of [36, 62, 88]) { b.trim(1, y, 41, MARB, 3, 7); b.box(3, y + 4, 37, 1, 4, plain(PINK, 0.4)); }
    lancet(b, 11, 16, 21, 19, 1.5, plain(MARB, 0.75)); lancet(b, 13, 18, 17, 17, -7, dark(16, 20)); for (const x of [18, 24]) b.box(x, 24, 1.5, 11, 0, plain(MARB, 0.7)); b.bell(22, 22);
    for (const y of [43, 69]) for (const x of [11, 23]) { lancet(b, x - 1, y - 1, 10, 17, 1.5, plain(MARB, 0.75)); lancet(b, x + 1, y + 1, 6, 14, -5, dark(y, 18)); b.box(x + 3.5, y + 6, 1, 9, 0, plain(MARB, 0.7)); }
    b.door(15, F - 25, 13, 23, { col: '#6a4430', frame: MARB, d: 3 });
    b.trim(0, 9, 43, MARB, 4, 9); for (let i = 1; i < 42; i += 5) b.box(i, 13, 3, 3, 6, plain(MARB, 0.5)); for (let i = 0; i < 43; i += 5) b.box(i, 5, 3, 4, 8, plain(MARB, 0.7)); b.fill(4, 0, 35, 7, 4, tiles('#c05c3c'), (i, j) => Math.abs(i - 17) <= 4 + j * 2.3);
  }),
  c9_crane: make(44, 92, b => {
    const F = 89, w = '#a87848'; line(b, 18, 60, 6, F - 3, 3, 1, plain('#7a5236', 0.5)); line(b, 21, 60, 34, F - 3, 3, 1, plain('#7a5236', 0.5)); b.box(2, F - 4, 38, 4, 3, wood('#6a4630', 4, false)); b.box(18, 8, 5, F - 11, 3, wood('#8a5c38', 5)); b.box(16, 5, 9, 5, 5, wood('#6a4630', 4));
    line(b, 19, 12, 39, 6, 3, 5, plain(w, 0.6)); line(b, 22, 32, 34, 9, 2, 3.5, plain('#7a5236', 0.5)); disc(b, 39, 9, 3.5, 3.5, 7, plain('#6a4630', 0.7)); b.box(40, 12, 1, 32, 6, ROPE); line(b, 40, 44, 36, 49, 1, 6, ROPE); line(b, 40, 44, 42, 49, 1, 6, ROPE); b.box(33, 49, 11, 2, 7, plain(w, 0.7)); b.box(34, 44, 9, 5, 6.5, brick('#c0603f', 4, 2));
    line(b, 21, 11, 21, 62, 1, 5, ROPE); disc(b, 20, 70, 13, 13, 5, wood('#6a4630', 3)); disc(b, 20, 70, 10.5, 10.5, 3, wood('#c09460', 3, false)); disc(b, 20, 70, 8.5, 8.5, -5, dark(60, 20)); for (let a = 0; a < 6; a++) line(b, 20, 70, 20 + Math.cos(a * 1.047) * 10, 70 + Math.sin(a * 1.047) * 10, 2, 4.4, plain('#b08050', 0.6)); disc(b, 20.5, 70.5, 3, 3, 7, plain('#4a4650', 0.7));
  }),
  c9_bank: make(84, 84, b => {
    const F = 81, T = '#d0aa78'; b.box(8, 20, 68, F - 20, 0, ashlar('#c49c6c', 12, 6)); b.box(7, F - 34, 70, 34, 2, rustic(PIETRA)); b.trim(6, F - 36, 72, T, 3, 6);
    for (const x of [17, 56]) bifora(b, x, 27, 11, 16, T, { lit: x === 56 }); b.shield(42, 29, '#d8a83c', '#a83a34');
    b.door(34, F - 27, 16, 25, { col: '#5a3a28', frame: T, d: 5, z: 2 }); for (const x of [13, 61]) { b.win(x, F - 27, 9, 9, { frame: T, bars: '#2e2a38', z: 2 }); }
    // the money changer's bench outside: green cloth, coins, scales and a book
    b.box(8, F - 11, 22, 4, 12, plain('#3f7a54', 0.5)); for (let i = 0; i < 22; i++) b.box(8 + i, F - 7, 1, 3 + (i % 6 === 0) * 2, 11, plain('#3f7a54', 0.3)); b.box(10, F - 4, 2, 4, 9, '#5a3a28'); b.box(26, F - 4, 2, 4, 9, '#5a3a28'); for (let i = 0; i < 4; i++) b.box(10 + i * 3, F - 13 - (i % 2) * 2, 2, 2 + (i % 2) * 2, 13, plain('#f0c850', 0.7)); b.box(23, F - 13, 6, 2, 13, '#f0e4c0'); b.box(55, F - 11, 15, 11, 9, wood('#7a4a30', 4, false)); b.box(55, F - 7, 15, 1, 10, '#d8a83c'); b.box(61, F - 8, 3, 4, 10.5, '#e8c060');
    wideEaves(b, 1, 6, 82, 11, '#b0563a'); chimney(b, 58, 1, 9, 9, brick('#a8644c', 5, 3), T, 14); b.lantern(54, F - 28); for (const x of [31, 53]) b.box(x, F - 33, 2, 5, 6, '#3a3440');
  }),
  c9_studio: make(120, 94, b => {
    const F = 91, T = '#c8a070', W = plaster('#e0b070', { worn: 0.2, seed: 6, under: ashlar('#a8825a', 11, 6) }); b.box(8, 24, 104, F - 24, 0, W); b.quoins(8, 28, F - 30, T); b.quoins(112, 28, F - 30, T, 1); b.box(7, F - 7, 106, 7, 1.5, ashlar('#a8825a', 13, 7)); b.trim(6, 45, 108, T, 2, 3);
    for (const x of [18, 38, 73, 93]) b.win(x, 29, 9, 12, { frame: T, shut: '#8a5a3c', panes: '#e8d8b4', lit: x === 73 }); b.box(55, 27, 11, 14, 2, plain('#e8c060', 0.6)); b.box(57, 29, 7, 10, 2.5, plain('#4a6ab0', 0.5)); b.ball(60.5, 33, 2, 2, 3, '#f0d0a8'); b.box(59, 35, 4, 4, 3, '#a83a44');
    // the wide shop front, open to the street
    b.box(24, 49, 72, F - 49, 3, ashlar(T, 9, 6)); b.box(29, 54, 62, F - 54, -11, plain('#7a5440', 0.4)); b.box(29, F - 9, 62, 9, -9, wood('#a87c54', 5, false)); b.box(31, 60, 58, 2, -7, wood('#8a5c38', 2, false)); for (let i = 0; i < 9; i++) b.box(33 + i * 6, 56 + (i % 2), 3, 4 - (i % 2), -6, round(['#c8402e', '#3f6fb0', '#e8b848', '#4a8a5a', '#f0e4c8'][i % 5]));
    for (const [x, c, k] of [[34, '#3f6fb0', 0], [54, '#e0b04c', 1], [74, '#3f8a5a', 2]]) { b.box(x - 2, F - 7, 2, 7, -2, '#6a4630'); b.box(x + 12, F - 7, 2, 7, -2, '#6a4630'); b.box(x - 2, 64, 16, 19, -3, plain('#d8a840', 0.6)); tri(b, x - 2, 60, 16, 5, -3, plain('#d8a840', 0.8)); b.box(x, 66, 12, 15, -2.5, plain(c, 0.55)); b.ball(x + 6, 71, 2.6, 2.6, -2, '#f0cfa4'); b.box(x + 3, 74, 7, 7, -2, plain(['#a83a44', '#3a5aa0', '#e8dcc0'][k], 0.55)); if (k < 2) b.box(x + 4, 69, 5, 1, -1.8, '#f8e080'); }
    b.box(24, 49, 72, 5, 9, wood('#8a5c38', 5, false)); for (const x of [24, 91]) b.box(x, 54, 5, F - 54, 4, ashlar(T, 9, 6)); b.fill(22, 53, 76, 7, 12, (X, Y, i, j) => step(tones(Math.floor(i / 8) % 2 ? '#a8483a' : '#ecd8ac'), 0.7 - j * 0.05, X, Y), (i, j) => j < 5 || (i % 8 > 1 && i % 8 < 6) ? j * 0.5 : false);
    b.box(11, F - 12, 11, 12, 5, wood('#9a6c44', 4)); for (let i = 0; i < 3; i++) b.box(12 + i * 3, F - 16 + (i % 2), 3, 4, 6, round(['#c8402e', '#e8b848', '#3f6fb0'][i])); b.pot(101, F - 6);
    wideEaves(b, 0, 7, 120, 13, '#b8603e'); chimney(b, 22, 2, 10, 9, brick('#a8644c', 5, 3), T, 14);
  }),
  c9_palace: make(120, 108, b => {
    const F = 105, T = '#d8b482'; b.box(8, 18, 104, F - 18, 0, ashlar('#cca676', 14, 6)); b.box(8, 46, 104, 28, 1, ashlar('#bc9464', 13, 7)); b.box(7, 72, 106, F - 72, 3, rustic('#a87e54')); b.trim(6, 44, 108, T, 3, 6); b.trim(5, 70, 110, T, 4, 8);
    for (let i = 0; i < 5; i++) { const x = 15 + i * 20; bifora(b, x, 25, 11, 16, T, { lit: i === 3 }); bifora(b, x, 51, 11, 16, T, { z: 1, lit: i === 0 || i === 2 }); }
    for (const x of [18, 88]) { b.arch(x - 4, 78, 22, F - 78, 5, rustic('#b48a5e')); b.win(x + 1, 86, 12, 9, { bars: '#2a2634', z: 5, frame: T }); }
    b.door(50, F - 27, 20, 25, { col: '#54362a', frame: '#c09868', d: 6, z: 3 }); for (const x of [40, 78]) { b.box(x, 80, 2, 6, 8, '#2e2a38'); b.box(x - 1, 76, 4, 5, 9, plain('#ffb848', 0.7), 1); disc(b, x + 1, 92, 2.4, 2.4, 6, '#3a3440'); disc(b, x + 1, 92, 1.3, 1.3, 5, plain('#a87e54')); }
    b.fill(112 - 12, 48, 13, 17, 8, (X, Y, i, j) => tones(i < 1 || j < 1 || j > 15 ? '#e8c060' : '#d8a83c')[2], (i, j) => j < 11 || Math.abs(i - 6) < 17 - j); for (const [x, y] of [[103, 51], [108, 51], [102, 56], [109, 56], [105.5, 60]]) b.ball(x + 0.5, y + 1, 1.8, 1.8, 10, '#b83a34');   // the family's arms on the corner
    b.box(3, F - 5, 40, 5, 8, plain('#c8a47a', 0.6)); b.box(77, F - 5, 40, 5, 8, plain('#c8a47a', 0.6));   // stone benches along the foot of the wall
    wideEaves(b, 0, 5, 120, 9, '#b0563a'); b.box(8, 15, 104, 3, 5, plain(T, 0.5));
  }),
  b_stallT: stall(44, 46, '#8a5a3c', '#f0e0bc', [['cloth', '#a83a44', '#e8c060'], ['loaf', '#c8904e', '#e0b070'], ['jar', '#4a7a5a', '#c0703c']], { cloth: '#3f6e54', back: '#6a4c3a' }),
  b_wellF: well({ rim: '#d0aa78', stone: ashlar('#b8926a', 7, 5), roof: '#b0563a' }),
  // ---------------------------------------------------------- the French town
  c9_church: make(126, 126, b => {
    const F = 123, S = ashlar(STONE, 11, 7), T = '#aaa6aa', G = ['#4a5a90', '#7a4a68', '#8a8a60', '#46707a']; b.box(28, 62, 84, F - 62, 0, S);
    b.roof(30, 38, 84, 24, SLATE, { peak: 0.12, z: 2, noRafters: 1, mat: (X, Y, i, j) => { const u = i + (Math.floor(j / 4) % 2) * 3; return j % 4 === 3 || u % 6 === 5 ? tones(SLATE)[0] : step(tones(SLATE), 0.3 + hash(Math.floor(u / 6), Math.floor(j / 4), 4) * 0.5, X, Y); } });
    b.box(40, 56, 46, F - 56, 4, S); gable(b, 40, 24, 46, 34, 4, S, T); for (let k = 0; k < 6; k++) for (const s of [-1, 1]) b.box(62 + s * (3 + k * 4), 23 + k * 6, 3, 3, 9, plain(T, 0.8)); b.cross(63, 11, 11, '#5a545e');
    disc(b, 63, 64, 14, 14, 7, plain(T, 0.7)); disc(b, 63, 64, 12, 12, 0, (X, Y, i, j) => { const a = Math.atan2(j - 11.5, i - 11.5), r = Math.hypot(j - 11.5, i - 11.5), q = (a + 7) * 1.91; return r < 3 ? tones('#c8a860')[3] : Math.abs(r - 3.6) < 0.7 || Math.abs(q % 1 - 0.5) > 0.4 - r * 0.012 || Math.abs(r - 8.4) < 0.5 ? tones(T)[2] : tones(G[Math.floor(q) % 4])[1 + (r > 8)]; });
    b.trim(38, 81, 50, T, 3, 9); b.trim(27, 90, 86, T, 2, 5);
    for (const [x, w, y, z] of [[54, 18, 91, 4], [94, 12, 98, 0]]) { lancet(b, x - 6, y - 7, w + 12, F - y + 7, z + 3, plain(T, 0.65)); lancet(b, x - 3, y - 4, w + 6, F - y + 4, z + 1.4, plain('#86828a', 0.5)); lancet(b, x - 1, y - 1, w + 2, F - y + 1, z + 2.4, plain(T, 0.6)); lancet(b, x, y, w, F - y, z - 4, wood('#5c4438', 4)); b.box(x + w / 2 - 1, y + 8, 2, F - y - 8, z - 3, '#2e2230'); for (const Y of [y + 13, y + 23]) if (Y < F - 3) b.box(x + 1, Y, w - 2, 1, z - 2.6, '#38323e'); b.box(x + w / 2 + 2, F - 12, 2, 2, z - 1, '#b8a070'); }
    lancet(b, 95, 68, 10, 20, 1.5, plain(T, 0.65)); lancet(b, 97, 70, 6, 17, -4, glass(G, 5));
    for (const x of [38, 84, 108]) { b.box(x, 62, 6, F - 62, x > 100 ? 6 : 10, S); tri(b, x - 1, 50, 8, 13, x > 100 ? 7 : 11, plain(T, 0.65)); b.box(x - 1, 92, 8, 3, x > 100 ? 9 : 13, plain(T, 0.7)); b.box(x - 1, F - 12, 8, 12, x > 100 ? 8 : 12, S); }
    // the bell tower on the left, with a slate spire
    b.box(6, 48, 30, F - 48, 6, S); b.quoins(6, 54, F - 60, T); b.quoins(36, 54, F - 60, T, 1); b.trim(4, 46, 34, T, 3, 12); b.trim(4, 78, 34, T, 2, 10); for (const x of [11, 23]) { lancet(b, x - 1, 52, 10, 24, 7.5, plain(T, 0.7)); lancet(b, x + 1, 54, 6, 21, -2, dark(52, 26)); } b.bell(26, 60); b.bell(14, 60); lancet(b, 15, 85, 12, 22, 7.5, plain(T, 0.7)); lancet(b, 17, 87, 8, 19, 1, glass(G, 9));
    b.fill(5, 6, 32, 41, 10, (X, Y, i, j) => { const q = (i - 15.5) / (j / 41 * 15 + 0.6); return j % 4 === 3 ? tones(SLATE)[0] : step(tones(SLATE), (q < -0.35 ? 0.85 : q < 0.35 ? 0.6 : 0.22) + (hash(i >> 1, j >> 2, 3) - 0.5) * 0.2, X, Y); }, (i, j) => Math.abs(i + 0.5 - 16) <= (j + 2) / 42 * 16); b.cross(21, 0, 8, '#5a545e'); for (const x of [5, 32]) tri(b, x, 38, 5, 9, 14, plain(T, 0.65));
    b.box(4, F - 7, 34, 7, 11, rubble('#7c787e', 7)); ivy(b, 28, F - 36, 10, 30, 6); b.steps(50, F - 3, 26, 2, '#a8a2a6');
  }),
  c9_school: make(84, 76, b => {
    const F = 73; b.box(8, 34, 68, F - 34, 0, rubble(STONE, 7)); b.box(7, F - 6, 70, 6, 1.5, rubble('#7c787e', 6)); frame(b, 7, 32, 70, 22, 1.5, '#c0b69e', 4, 5);
    for (const x of [15, 60]) { b.win(x, F - 32, 9, 14, { z: 1.5, frame: '#7a6656', panes: '#c8b890', lit: x === 60 }); } b.box(9, F - 13, 24, 3, 6, wood('#7a604c', 3, false)); b.box(11, F - 10, 2, 5, 5, '#4a3a34'); b.box(29, F - 10, 2, 5, 5, '#4a3a34');
    b.door(35, F - 22, 14, 20, { arch: false, col: '#5e4a40', frame: '#7a6656', d: 3, z: 1 }); b.box(27, F - 35, 30, 9, 6, wood('#4e3c36', 9, false)); b.box(29, F - 33, 26, 5, 6.5, '#ddd0b0'); for (const [x, w] of [[31, 4], [37, 2], [41, 4], [47, 2], [50, 3]]) { b.box(x, F - 32, w, 1, 7, '#4a3a34'); b.box(x, F - 30, w - 1, 1, 7, '#4a3a34'); }
    b.roof(2, 11, 80, 19, '#7a6660', { peak: 0.14, mat: shingle('#7a6660'), beam: OAK, z: 10 }); tri(b, 30, 7, 24, 12, 14, shingle('#7a6660')); b.box(35, 18, 14, 9, 11, plaster('#c0b69e', { worn: 0.1 })); b.win(38, 19, 8, 6, { z: 11, frame: OAK, lit: 1 }); chimney(b, 64, 3, 9, 16, rubble('#8a8488', 5), '#75707a', 13);
  }),
  c9_hearth: make(48, 52, b => {
    const F = 49, S = ashlar('#8e8480', 9, 6); b.fill(9, 0, 30, 18, 4, S, (i, j) => i >= (17 - j) * 0.35 && i < 30 - (17 - j) * 0.35); b.box(5, 20, 38, F - 20, 3, S); b.fill(12, 27, 24, F - 27, -9, dark(24, 26), (i, j) => j > 3 || (i > 3 - j && i < 20 + j)); b.box(12, F - 6, 24, 3, -7, brick('#7a4a40', 5, 3)); b.box(3, 17, 42, 5, 10, wood('#6a5040', 5, false));
    for (const [x, h] of [[17, 7], [21, 11], [25, 9], [29, 6]]) b.fill(x, F - 5 - h, 5, h, -4, (X, Y, i, j) => rgb(j > h * 0.6 ? '#fff0a8' : j > h * 0.3 ? '#ffc048' : '#f0702c'), (i, j) => Math.abs(i - 2) <= j / h * 2.6, 1); for (const y of [F - 6, F - 4]) b.box(15, y, 19, 2, -2, round('#6a4634', false));
    b.box(23, 24, 1, 6, -2, '#4a4650'); b.box(18, 30, 12, 8, 0, round('#4a4652')); b.box(17, 29, 14, 2, 1, plain('#6a6672', 0.7)); for (const [x, c] of [[7, '#a8643c'], [14, '#c8b48a'], [31, '#8a8a92'], [37, '#a8643c']]) { b.box(x, 12, 5, 5, 11, round(c)); b.box(x + 1, 10, 3, 2, 11.5, plain(c, 0.8)); } b.box(2, F - 4, 44, 4, 8, ashlar('#a09890', 11, 4)); for (let i = 0; i < 3; i++) b.ball(41, F - 7 + i * 0.5 - i * 2, 4, 2, 11, '#8a5c40');
  }),
  c9_bed: [26, 24, p => bed(p, 0)], c9_bed_fed: [26, 24, p => bed(p, 1)],
  // the hospital, cut open so we can see the ward: back wall, side walls and timbered front
  b_wardback: [288, 46, p => build(p, b => {
    const F = 46; b.box(0, 8, 288, 38, 0, S9()); b.box(16, 12, 256, 34, -4, plaster('#dcd2ba', { worn: 0.1, seed: 5, under: rubble('#9a9490', 6) })); b.box(16, F - 5, 256, 5, -2.5, wood('#7e604a', 6)); for (let i = 0; i < 9; i++) { const x = 16 + i * 31.6; b.box(x, 10, 4, 36, 0, wood('#6a4e3c', 4)); if (i < 8) { line(b, x + 4, 20, x + 11, 13, 2, -1, plain('#6a4e3c', 0.5)); line(b, x + 27, 13, x + 32, 20, 2, -1, plain('#6a4e3c', 0.5)); } }
    for (const x of [28, 60, 92, 188, 254]) { lancet(b, x - 2, 14, 13, 25, -2, plain('#a09a98', 0.65)); lancet(b, x, 16, 9, 21, -7, (X, Y, i, j) => i === 4 || j % 6 === 5 ? [92, 84, 92] : step([rgb('#7a9ab0'), rgb('#a8c4cc'), rgb('#d8e4e0')], 1 - j / 22 + (hash(i, j, 2) - 0.5) * 0.3, X, Y), 1); b.box(x - 3, 38, 15, 2, 0, plain('#a09a98', 0.8)); }
    b.cross(137, 13, 14, '#5a4238'); for (let i = 0; i < 3; i++) b.box(166 + i * 6, 24, 3, 8 + (i % 2) * 2, -1, round(['#8a9a68', '#a88a58', '#7a8a5c', '#9a7a68'][i])); b.box(162, 22, 21, 2, 0, wood('#6a4e3c', 2, false));   // herbs hung up to dry
    b.box(0, 4, 288, 7, 5, wood('#5e463a', 7, false)); b.box(0, 0, 288, 5, 8, tiles('#6e5a58'));
  })],
  b_wardL: side(3), b_wardR: side(8), b_wardfrontA: front(2), b_wardfrontB: front(7),
  b_townA: town(78, 84, { seed: 3, wall: CLAY, roof: '#6a5450', bays: 4, d: 40, low: [16], up: [14, 33, 53], shutDoor: 1, chim: 12, after: (b, F) => { ivy(b, 60, F - 22, 13, 22, 4); } }),
  b_townB: town(84, 84, { seed: 6, wall: '#c0b294', roof: '#705850', bays: 5, d: 15, low: [38, 59], up: [21, 53], chim: 62, lit: 1, door: '#5a6660', after: (b, F) => { b.box(34, F - 7, 8, 7, 6, round('#7a6048')); b.box(33, F - 8, 10, 2, 7, '#8a7058'); b.box(66, F - 5, 11, 5, 6, wood('#8a6a50', 3, false)); } }),
  b_townC: town(80, 82, { seed: 9, wall: '#c4baa4', thatch: '#a49068', bays: 4, d: 20, low: [48], up: [16, 55], shutDoor: 1, stone: 1, chim: 56, t: 32 }),
  b_townD: town(78, 84, { seed: 12, wall: '#a8a294', roof: '#5e5458', bays: 4, d: 33, low: [15, 54], up: [16, 34, 53], shutDoor: 1, gable: 1, t: 36 }),
  b_stallP: stall(100, 46, '#786058', '#b8ae9c', [['pile', '#7a8a4a', '#94985c'], null, ['loaf', '#a08458', '#b09468'], null, null, ['jar', '#8a7a6a', '#7a6a64'], null, ['pile', '#a08a64', '#8a7458']], { back: '#4e423e' }),
  b_wellN: well({ rim: '#a8a2a6', stone: rubble(STONE, 5), thatch: '#8a7a5c' }),
  // ---------------------------------------------------------- Hawaii
  c9_hale: make(116, 92, b => {
    const F = 89; b.box(4, F - 15, 108, 15, 4, rubble(LAVA, 8)); b.box(5, F - 16, 106, 3, 5, rubble('#7a7684', 6)); b.box(15, 42, 86, F - 58, -2, poles('#9a7448')); for (const x of [15, 37, 76, 97]) b.box(x, 42, 5, F - 58, 2, round('#7a5636'));
    b.box(46, 48, 25, F - 64, 3, poles('#a87f50')); b.box(50, 52, 17, F - 68, -8, dark(50, 26)); b.box(45, 48, 27, 4, 6, round('#8a6440', false)); b.box(51, 52, 6, F - 70, -3, (X, Y, i, j) => (i + j) % 4 < 2 ? tones('#c8a868')[2] : tones('#a8543a')[2]);   // a woven mat across half the way in
    thatch(b, 2, 9, 112, 38, PILI, 0.24); purlins(b, 2, 9, 112, 38, 0.24, 4); ridge(b, 28, 6, 60, '#a88a50'); for (const x of [26, 86]) { line(b, x, 8, x + (x < 50 ? -5 : 5), 1, 2, 13, plain('#7a5636', 0.6)); line(b, x + 3, 8, x + (x < 50 ? 6 : -1), 1, 2, 12, plain('#8a6440', 0.6)); }
    for (let k = 0; k < 3; k++) b.box(47 - k * 2, F - 15 + k * 5, 23 + k * 4, 5, 7 + k * 3, rubble(k ? '#7a7684' : '#86828e', 8)); for (const x of [17, 92]) { b.ball(x + 4, F - 20, 5, 5, 9, '#c89a5c'); b.box(x + 2, F - 26, 4, 3, 9, plain('#c89a5c', 0.6)); b.box(x, F - 21, 9, 1, 14, '#7a5636'); }   // gourds
    b.box(80, 53, 14, 2, 3, round('#7a5636', false)); for (let i = 0; i < 4; i++) b.box(81 + i * 3, 55, 2, 8 - (i % 2) * 2, 3, round(['#d8b040', '#a83a34', '#4a7a4a', '#e8dcc0'][i])); b.leaf(5, F - 9, 9, 8, null, 2); b.leaf(100, F - 8, 11, 7, '#e8584a', 5);
  }),
  c9_heiau: make(84, 72, b => {
    const F = 69, R = c => rubble(c, 7); for (const [x, y, w, h, z, c] of [[4, F - 14, 76, 14, 10, '#5a5664'], [12, F - 27, 60, 14, 5, '#666270'], [20, F - 39, 44, 13, 0, '#726e7c']]) { b.box(x, y, w, h, z, R(c)); b.box(x, y, w, 3, z + 1, plain('#8a8694', 0.6)); b.box(x + 1, y + 1, w - 2, 1, z + 1.2, rubble('#9a96a2', 5)); }
    for (let k = 0; k < 9; k++) b.box(33 - (k > 5 ? 1 : 0), F - 39 + k * 4.4, 18 + (k > 5 ? 2 : 0), 4.4, 3 + k * 1.6, (X, Y, i, j) => step(tones('#8a8694'), (j ? 0.35 : 0.85) + (hash(i >> 2, Y, 3) - 0.5) * 0.3, X, Y));
    // the tall offering frame, wrapped in white bark cloth
    b.box(34, 8, 16, 23, -2, (X, Y, i, j) => j % 6 === 5 ? tones('#b8a070')[1] : step(tones('#e8dcb8'), 0.7 - i / 16 * 0.4 + (hash(i, j, 3) - 0.5) * 0.2, X, Y)); for (const x of [32, 41, 49]) b.box(x, 3, 3, 28, 0, round('#7a5636')); for (const y of [7, 25]) b.box(31, y, 22, 2, 1, round('#9a7448', false));
    for (const x of [23, 57]) { b.box(x, 13, 5, 18, 2, round('#6e4a32')); b.box(x - 1, 9, 7, 6, 4, round('#7e5438')); tri(b, x - 1, 3, 7, 7, 4, plain('#8a5c3c', 0.6)); b.box(x, 11, 2, 1, 5, '#f0e4c4'); b.box(x + 3, 11, 2, 1, 5, '#f0e4c4'); b.box(x + 1, 13, 3, 1, 4.5, '#2a1a20'); b.box(x - 1, 18, 7, 2, 3.5, plain('#8a5c3c', 0.6)); b.box(x - 1, 24, 7, 2, 3.5, plain('#8a5c3c', 0.5)); }   // carved posts
    b.leaf(5, F - 20, 7, 7, null, 4); b.leaf(70, F - 5, 10, 6, null, 8); b.box(16, F - 32, 9, 2, 9, round('#c8a868', false)); b.ball(19, F - 33, 2, 2, 10, '#d8a040'); b.ball(23, F - 33, 2, 2, 10, '#7a9a4a');
  }),
  b_haleA: make(56, 60, b => {   // the narrow end, thatched from the ridge almost to the ground
    const F = 57; b.box(3, F - 8, 50, 8, 3, rubble(LAVA, 6)); b.box(4, F - 9, 48, 2, 4, rubble('#7a7684', 5)); b.box(9, 26, 38, F - 35, 0, poles('#a07a4c')); tri(b, 0, 4, 56, 40, 8, thatched(PILI)); tri(b, 9, 16, 38, 27, 3, thatched('#a88a50')); fringe(b, 0, 43, 10, PILI, 8, 5); fringe(b, 46, 43, 10, PILI, 8, 5); for (const j of [16, 24, 32, 40]) { const e = j / 40 * 28; for (const s of [-1, 1]) for (let i = 0; i < 8; i++) b.box(28 + s * (e - i - 1), 3 + j, 1, 1, 9, '#8a6c40'); }
    b.box(20, 28, 17, F - 37, 5, poles('#8a6440')); b.box(23, 31, 11, F - 40, -8, dark(30, 22)); b.box(19, 28, 19, 3, 8, round('#8a6440', false)); line(b, 27, 7, 22, 0, 2, 12, plain('#7a5636', 0.6)); line(b, 28, 7, 33, 0, 2, 12, plain('#8a6440', 0.6)); b.box(25, 5, 7, 5, 12, thatched('#a88a50')); b.ball(43, F - 11, 4, 4, 10, '#c89a5c'); b.box(41, F - 16, 4, 2, 10, '#a87848'); b.leaf(2, F - 7, 8, 7, null, 3);
  }),
  b_haleB: make(56, 60, b => {
    const F = 57; b.box(3, F - 8, 50, 8, 3, rubble(LAVA, 6)); b.box(4, F - 9, 48, 2, 4, rubble('#7a7684', 5)); b.box(8, 30, 40, F - 39, 0, poles('#a8824e')); for (const x of [8, 44]) b.box(x, 30, 4, F - 39, 2, round('#7a5636')); b.box(15, 35, 12, F - 44, -7, dark(34, 20)); b.box(13, 33, 16, 3, 4, round('#8a6440', false));
    b.box(32, 36, 11, 1, 3, '#7a5636'); for (let i = 0; i < 4; i++) { b.box(33 + i * 3, 37, 1, 6, 3, '#b0c0c4'); b.box(32.5 + i * 3, 42, 2, 2, 3, '#8aa0a8'); } thatch(b, 1, 7, 54, 25, '#b89a5c', 0.22); purlins(b, 1, 7, 54, 25, 0.22, 3); ridge(b, 13, 4, 30, '#94784a'); b.box(41, F - 14, 9, 6, 9, wood('#b89458', 2, false)); for (let i = 0; i < 3; i++) b.ball(43 + i * 2.6, F - 15, 2, 2, 10, i % 2 ? '#8a5a8a' : '#a8704a');
  }),
  // ---------------------------------------------------------- the East African coast
  b_coralA: make(58, 66, b => {   // the ruler's house
    const F = 63, T = '#f0e6d0'; b.box(6, 28, 46, F - 28, 0, coral(4, 0.24)); b.box(5, F - 7, 48, 7, 1.6, rubble(CORAL, 6)); b.box(18, F - 31, 22, 31, 2, plain(T, 0.6)); b.box(20, F - 29, 18, 2, 3, (X, Y, i) => tones(i % 4 < 2 ? '#c8a878' : '#f0e6d0')[2]); b.door(23, F - 24, 12, 22, { arch: false, col: '#6e4228', frame: '#a87a4c', d: 2, z: 2 });
    for (const x of [9, 43]) { b.win(x, F - 26, 6, 9, { frame: T }); for (let k = 0; k < 3; k++) b.box(x, F - 25 + k * 3, 6, 1, 0, plain('#8a5c38', 0.6)); } b.box(4, F - 5, 14, 5, 7, plain('#e4d8bc', 0.6)); b.box(41, F - 5, 14, 5, 7, plain('#e4d8bc', 0.6)); for (let i = 4; i < 54; i += 6) b.box(i, 32, 2, 3, 7, round('#7a5636'));
    thatch(b, 0, 6, 58, 24, PALM, 0.17); b.box(10, 4, 38, 4, 11, thatched('#94784a')); for (let i = 13; i < 46; i += 7) line(b, i, 3, i + 3, 9, 1, 12, '#6a4a30'); b.ball(47, F - 9, 4, 4, 9, '#b8623f'); b.box(45, F - 15, 4, 2, 9, plain('#b8623f', 0.7)); b.ball(11, F - 8, 3, 3, 9, '#5a86b8');
  }),
  b_coralB: make(58, 64, b => {   // flat roof on mangrove poles
    const F = 61, T = '#f0e6d0'; b.box(6, 14, 46, F - 14, 0, coral(9, 0.4)); b.box(5, F - 7, 48, 7, 1.6, rubble('#c8b494', 6)); b.trim(4, 21, 50, T, 2, 4); for (let i = 8; i < 50; i += 5) { b.box(i, 25, 3, 3, 6, round('#8a5c38')); } for (let i = 0; i < 7; i++) { b.box(5 + i * 7, 9, 5, 7, 1, coral(2, 0.1)); }
    b.door(23, F - 23, 12, 21, { col: '#5e4030', frame: T, d: 3 }); for (const x of [10, 42]) { b.box(x - 1, F - 27, 8, 12, 1.5, plain(T, 0.65)); b.box(x, F - 25, 6, 9, -4, (X, Y, i, j) => (i + j) % 3 ? [44, 30, 44] : tones('#c8a070')[2]); }
    b.box(1, F - 31, 56, 2, 9, round('#8a5c38', false)); for (const x of [2, 54]) b.box(x, F - 31, 2, 31, 11, round('#7a5636')); b.roof(0, F - 38, 58, 7, PALM, { mat: thatched(PALM), peak: 0.05, noRidge: 1, noRafters: 1, z: 12 }); fringe(b, 0, F - 30, 58, PALM, 12, 3);   // a shady porch
    b.box(7, 5, 10, 5, 5, round('#b8623f')); b.box(9, 3, 6, 2, 6, plain('#b8623f', 0.8)); for (let i = 0; i < 4; i++) b.box(34 + i * 4, 9, 3, 7 - (i % 2) * 2, 5, wood(['#c8562e', '#e8c060', '#3f6a8a', '#e8dcc0'][i], 3)); b.ball(46, F - 5, 5, 4, 10, '#c89a5c'); b.ball(46, F - 8, 4, 2, 11, '#e0a83a');
  }),
  b_coralC: make(58, 62, b => {   // a round house of poles and clay
    const F = 59, cyl = (y, h, z, m) => b.fill(10, y, 38, h + 4, z, (X, Y, i, j) => { const c = m(X, Y, i, j, 38, h), k = Math.max(0, i / 38 - 0.55) * 0.7; return [c[0] * (1 - k), c[1] * (1 - k), c[2] * (1 - k)]; }, (i, j) => { const u = (i + 0.5) / 19 - 1, e = Math.sqrt(1 - u * u); return j < h + e * 3 ? e * 5 : false; }); cyl(26, F - 29, 0, plaster('#c8926c', { worn: 0.28, seed: 4, under: wood('#8a6040', 4) })); cyl(F - 16, 4, 0.8, (X, Y, i, j) => tones((i + j) % 6 < 3 ? '#f4e6cc' : '#a8482e')[2]); cyl(F - 6, 3, 1, plain('#a8704e', 0.5));
    b.box(21, 31, 16, F - 31, 6, round('#8a5c38')); b.box(23, 34, 12, F - 34, -6, dark(33, 26)); b.box(20, 31, 18, 3, 8, round('#a87848', false)); b.box(23, F - 13, 12, 13, -1, wood('#a87c50', 3, false)); cone(b, 29, 4, 56, 30, '#c0a060'); b.ball(47, F - 5, 5, 5, 9, '#b0543a'); b.box(45, F - 12, 4, 3, 10, plain('#b0543a', 0.7)); b.box(6, F - 9, 6, 9, 8, round('#b88c54')); b.box(5, F - 10, 8, 2, 9, plain('#d0a868', 0.7));
  }),
  c9_treasure: [176, 112, p => build(p, b => {
    const y = 82, C = '#c8623c'; for (const [x, t] of [[36, 24], [62, 4], [98, 0], [130, 12]]) b.box(x, t, 3, y - t, 0, round('#7a5236')); sail(b, 26, 22, 22, 34, C, 1); sail(b, 124, 12, 30, 58, C, 1); sail(b, 46, 6, 34, 64, '#d06c42', 2); sail(b, 81, 3, 38, 68, C, 3); for (const [x, t] of [[62, 1], [98, 0], [130, 8]]) { b.box(x + 3, t, 11, 5, 4, '#b8312a'); b.box(x + 5, t + 1, 3, 3, 4.4, '#e8c060'); }
    const up = shipHull(b, 6, y, 164, 24, '#8a4230', 13, '#d8a848');
    // the stern castle, two floors under blue tiles
    b.box(9, y - 28, 34, 24, 4, wood('#8e4a32', 5)); for (const x of [9, 20, 31, 41]) b.box(x, y - 28, 3, 22, 6, round('#b8312a')); for (const x of [13, 24, 35]) b.fill(x, y - 24, 6, 11, 2, (X, Y, i, j) => i % 3 === 2 || j % 4 === 3 ? tones('#7a3a2a')[1] : rgb('#ffd078'), null, 1); b.balcony(8, y - 11, 37, 7, '#c8443a'); b.roof(4, y - 37, 44, 8, '#3f6aa8', { peak: 0.08, z: 12 }); b.box(14, y - 47, 24, 9, 5, wood('#8e4a32', 5)); b.box(18, y - 45, 5, 6, 3, '#ffd078', 1); b.box(29, y - 45, 5, 6, 3, '#ffd078', 1); b.roof(9, y - 53, 34, 6, '#3f6aa8', { peak: 0.12, z: 13 });
    // the garden on deck, in rows of tubs
    for (let i = 0; i < 9; i++) { const x = 51 + i * 7; b.leaf(x - 1, y - 13 - (i % 3), 9, 10, i % 3 === 1 ? '#e8607a' : i % 3 ? '#f0c040' : null, i + 2); b.box(x, y - 5, 6, 6, 7, wood('#8a5c38', 3)); }
    b.box(118, y - 9, 24, 9, 5, wood('#9a5a3a', 4)); b.box(122, y - 7, 5, 5, 3, '#ffd078', 1); b.box(132, y - 7, 5, 5, 3, '#ffd078', 1); b.roof(115, y - 14, 30, 5, '#3f6aa8', { peak: 0.1, z: 9, noRafters: 1 }); for (let i = 48; i < 150; i += 6) b.box(i, y - 2, 2, 4, 9, round('#c8443a')); b.box(46, y - 3, 106, 1, 10, plain('#e8b058', 0.7));
    for (let i = 24; i < 140; i += 13) { disc(b, i, y + 12, 2.6, 2.6, 8, plain('#d8a848', 0.6)); disc(b, i, y + 12, 1.4, 1.4, 3, '#2a1c28'); } eye(b, 153, y + 4); line(b, 160, y - 2, 163, y + 13, 1, 8, ROPE); b.box(160, y + 11, 7, 2, 8, '#4a4650'); b.box(163, y + 7, 2, 8, 8, '#4a4650');
  })],
  c9_junk: [80, 64, p => build(p, b => {
    const y = 48; for (const [x, t] of [[30, 3], [54, 11]]) b.box(x, t, 2, y - t, 0, round('#7a5236')); sail(b, 46, 12, 22, 31, '#c88050', 1); sail(b, 15, 4, 30, 40, '#d08a58', 2); b.box(32, 0, 8, 4, 4, '#b8312a'); shipHull(b, 4, y, 72, 11, '#86482f', 7, '#d8a848'); b.box(8, y - 11, 16, 9, 4, wood('#8e5a3a', 4)); b.box(11, y - 9, 4, 5, 2, '#ffd078', 1); b.box(18, y - 9, 4, 5, 2, '#ffd078', 1); b.roof(5, y - 16, 22, 5, '#4a6a94', { peak: 0.1, z: 9, noRafters: 1 }); for (let i = 27; i < 64; i += 5) b.box(i, y - 2, 1, 3, 8, '#c8443a'); b.box(26, y - 3, 40, 1, 9, '#e8b058'); eye(b, 67, y + 2); for (let i = 0; i < 3; i++) b.box(44 + i * 5, y - 6, 4, 4, 5, round(['#b8864e', '#a8643c', '#c8a868'][i]));
  })],
};

function S9() { return ashlar('#8e888c', 12, 7); }
// the side walls of the ward, seen from above where they were cut
function side(seed) { return [16, 166, p => build(p, b => { b.box(0, 0, 16, 166, 0, plain('#4a4448', 0.5)); b.box(1, 0, 14, 166, 2, rubble('#8e888c', 6)); for (let y = 0; y < 166; y += 13) { b.box(1, y, 4, 12, 3, plain('#a8a2a4', 0.4 + hash(y, seed, 1) * 0.3)); b.box(11, y + 5, 4, 12, 3, plain('#a09a9c', 0.4 + hash(y, seed, 2) * 0.3)); } ivy(b, 1, 90 + seed * 5, 10, 12, seed); })]; }
function front(seed) { return make(128, 34, b => {
  const F = 31; b.box(0, 0, 128, 7, 3, rubble('#8e888c', 6)); for (let x = 0; x < 128; x += 13) b.box(x, 0, 12, 3, 4, plain('#a8a2a4', 0.4 + hash(x, seed, 1) * 0.3)); frame(b, 0, 7, 128, 20, 0, '#c4baa2', seed, 8); b.box(0, 25, 128, 6, 3, ashlar('#8a848a', 11, 6));
  for (let i = 1; i < 7; i += 2) { const x = 4 + i * 15.6; b.win(x + 2, 12, 8, 8, { frame: '#7a6656', panes: '#6a5040', lit: i !== 5, shut: '#5e6a70' }); } ivy(b, seed * 14, 10, 13, 20, seed);
}); }
function bed(p, fed) { p.cast(1, 21, 24, 2); build(p, b => {
  const F = 21; b.box(1, 3, 24, F - 4, 2, wood('#7a5a42', 3, false)); for (const [x, h] of [[0, 1], [22, 6]]) { b.box(x, h, 3, F - h, 5, round('#6a4a36')); b.box(x, h - 1, 3, 2, 6, plain('#94704c', 0.7)); } b.box(3, 5, 19, 12, 4, plain('#ece4d2', 0.6)); b.box(4, 6, 6, 8, 5.5, plain('#faf4e6', 0.7)); b.ball(7.5, 10, 2.4, 2.6, 6.5, '#e0a882'); b.box(6, 7, 4, 1, 7, '#6a4a3a');
  b.fill(10, 5, 12, 13, 5.5, (X, Y, i, j) => (i % 5 === 4 || j % 5 === 4) ? tones(fed ? '#6a88b8' : '#666c84')[1] : step(tones(fed ? '#8aa8d0' : '#7e849c'), 0.65 - j * 0.03, X, Y), (i, j) => Math.sin(j / 12 * 3.1) * 1.5); b.box(10, 5, 2, 13, 7, '#f4eee0');
  if (fed) { b.box(14, 8, 7, 4, 8, round('#b88a58')); b.box(14, 7, 7, 2, 8.5, '#f0cc8c'); b.box(16, 3, 1, 3, 9, '#fff8ec', 1); b.box(18, 2, 1, 3, 9, '#fff8ec', 1); }
}); }

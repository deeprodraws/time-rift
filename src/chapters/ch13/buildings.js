// Every building of chapter 13, drawn with src/core/facade.js. Each place has its own way of building:
//   Kongo    walls of woven palm and earth, deep straw roofs, a reed fence woven in diamonds, one new white church
//   Benin    red earth walls polished into ridges, steep shingled roofs, bronze plaques on the pillars
//   Kumasi   white walls on a red foot, both covered in raised patterns, very steep thatch
//   El Mina  a grey, stained and heavy fort. Nothing cheerful, nobody shown
//   Palmares stakes, wattle and mud, palm leaf roofs, food drying under the eaves
import { build, brick, ashlar, plaster, rubble, wood, plain, round, tones } from '../../core/facade.js';
import { hash, noise, step } from '../../core/land.js';

const make = (w, h, f) => [w, h, p => { p.cast(6, h - 3, w - 18, 4); build(p, b => { const fill = b.fill; b.fill = (x, y, W, H, z, m, ...r) => fill(x, y, W, H, z, Array.isArray(m) ? () => m : m, ...r); f(b); }); }];   // a ready [r, g, b] works as a colour too
const STRAW = '#c9a250', PALM = '#a89a54', POST = '#6e4a30', DARKP = '#54382a', RED = '#a8503a', BRONZE = '#b8843c', CLAY = '#b0683f';

// ---------------------------------------------------------------- materials
// sticks tied across posts, what shows where mud has fallen off
const wattle = (x, y) => y % 4 === 3 || x % 6 === 5 ? tones('#5a3c2a')[0] : step(tones('#9a6e44'), 0.3 + hash(x >> 2, y >> 2, 4) * 0.5, x, y);
const mud = (hex, seed = 1, worn = 0.17) => plaster(hex, { seed, worn, under: wattle });
// palm strips woven into diamonds, steps or bars
const weave = (a, c, kind = 0, s = 12) => (x, y, i, j) => {
  const u = Math.abs(i % s - s / 2), v = Math.abs(j % s - s / 2), on = kind === 0 ? (u + v) % 6 < 3 : kind === 1 ? (i + (j % s < s / 2 ? j : s - j)) % 8 < 4 : (i % s < s / 2) === (j % s < s / 2);
  const t = tones(on ? a : c); return step(t, 0.5 + ((x + y) % 2 ? 0.14 : -0.1) + (hash(x >> 1, y, 4) - 0.5) * 0.34, x, y);
};
const reeds = hex => (x, y, i, j) => { const t = tones(hex), k = i >> 1; return j % 9 === 8 ? t[0] : j % 9 === 0 ? t[4] : step(t, (i % 2 ? 0.3 : 0.66) + (hash(k, 2, 7) - 0.5) * 0.4, x, y); };
// red earth, rubbed smooth into long level ridges
const ridged = (hex, h = 5) => (x, y, i, j) => { const t = tones(hex), d = j % h; return step(t, [0.95, 0.72, 0.5, 0.3, 0.04, 0.04][d] + (noise(x, y, 16, 3) - 0.5) * 0.34 + (hash(x, y, 2) - 0.5) * 0.1, x, y); };
const shingle = hex => (x, y, i, j) => { const t = tones(hex), r = Math.floor(j / 5), u = i + (r % 2) * 3, k = Math.floor(u / 6), d = j % 5; return d === 4 || u % 6 === 5 ? t[0] : step(t, 0.42 + (hash(k, r, 6) - 0.5) * 0.6 + (d === 0 ? 0.2 : 0), x, y); };
const basketry = hex => (x, y, i, j) => { const t = tones(hex); return (i >> 1) % 2 === (j >> 1) % 2 ? t[3] : t[j % 2 ? 0 : 1]; };
const dark = (x, y, i, j, w, h) => step([[24, 16, 28], [40, 26, 36], [66, 42, 44]], j / h * 0.7 + hash(x, y, 1) * 0.14, x, y);

// ---------------------------------------------------------------- parts
// a deep straw roof: strands that run down from the ridge, laid in ragged courses, with a fringe at the eaves
function thatch(b, x, y, w, h, hex, o = {}) {
  const t = tones(hex), k = o.peak ?? 0.3, L = o.course || 8, s = o.seed || 1, z = o.z ?? 9, e = j => (1 - j / (h - 1)) ** (o.bow || 1) * w * k;
  b.fill(x, y, w, h, z, (X, Y, i, j) => {
    const half = w / 2 - e(j), u = (i + 0.5 - w / 2) / Math.max(1, half), q = Math.floor(u * w / 3.1), off = Math.floor(hash(q, 1, s) * 5), r = Math.floor((j + off) / L), d = (j + off) % L, n = hash(q, r, s + 3);
    if (n > 0.955 && d > 2) return t[0]; if (o.green && hash(q >> 2, r, s) > 0.86) return tones('#7e8a48')[d === L - 1 ? 0 : 2];
    const v = (o.cone ? 0.82 - Math.abs(u + 0.35) * 0.62 : 0.56 - u * 0.12) + (n - 0.5) * 0.5 - (d === L - 1 ? 0.42 : d === L - 2 ? 0.12 : d === 0 ? 0.16 : 0) + (0.5 - j / h) * 0.14 - (j > h - 4 ? 0.2 : 0);
    return step(t, v + (noise(X, Y, 15, s) - 0.5) * 0.3, X, Y);
  }, (i, j) => i >= e(j) - hash(j >> 1, 2, s) && i < w - e(j) + hash(j >> 1, 3, s) && j < h - hash(i >> 1, 5, s) * 4);
  const a = Math.round(e(0)), rw = w - a * 2;
  if (o.cone) { b.box(x + w / 2 - 4, y - 1, 8, 5, z + 2, plain(hex, 0.8)); b.box(x + w / 2 - 4, y + 4, 8, 1, z + 2, '#5a3c26'); b.box(x + w / 2 - 2, y - 5, 4, 4, z + 2, round(hex)); }
  else if (o.ridge !== false) {   // a fat roll of straw along the top, tied down
    b.box(x + a - 2, y - 2, rw + 4, 6, z + 2, (X, Y, i, j) => i % 9 === 4 ? tones('#5a3c26')[2] : step(tones(hex), [0.95, 0.85, 0.65, 0.5, 0.3, 0.1][j] + (hash(X, Y, 3) - 0.5) * 0.3, X, Y));
    if (o.ties) for (let i = 4; i < rw; i += 9) { b.box(x + a + i - 3, y + 4, 1, 5, z + 1, '#6a4a2c'); b.box(x + a + i + 1, y + 4, 1, 7, z + 1, '#6a4a2c'); }
  }
}
const poleH = (b, x, y, w, z, hex = POST, h = 3) => b.box(x, y, w, h, z, round(hex, false));
const poleV = (b, x, y, h, z, hex = POST, w = 3) => b.box(x, y, w, h, z, round(hex));
// round pot, basket, gourd, all standing on foot
const pot = (b, cx, foot, r, hex = CLAY, band) => { b.ball(cx, foot - r, r, r, 6, hex); if (band) b.box(cx - r + 1, foot - r - 1, r * 2 - 2, 1, 6, band); b.box(cx - (r >> 1) - 1, foot - r * 2 - 1, (r >> 1) * 2 + 2, 2, 7, plain(hex, 0.8)); b.box(cx - (r >> 1), foot - r * 2, (r >> 1) * 2, 1, 7, '#2a1820'); };
const basket = (b, x, foot, w, h, hex = '#b88c4c', heap) => { if (heap) b.fill(x + 1, foot - h - 4, w - 2, 6, 5, (X, Y) => step(tones(heap), hash(X >> 1, Y >> 1, 5), X, Y), (i, j) => j >= Math.abs(i - w / 2 + 1) * 0.7 - 0.5); b.fill(x, foot - h, w, h, 6, basketry(hex), (i, j) => i >= j * 0.2 && i < w - j * 0.2); b.box(x - 1, foot - h - 1, w + 2, 2, 7, plain(hex, 0.8)); };
const logs = (b, x, foot, n, rows) => { for (let r = 0; r < rows; r++) for (let i = 0; i < n - r; i++) { b.ball(x + 3 + i * 5 + r * 2.5, foot - 3 - r * 4, 2.5, 2.5, 6, '#c08a54'); b.box(x + 3 + i * 5 + r * 2.5, foot - 3 - r * 4, 1, 1, 6, '#6a4228'); } };
const cobs = (b, x, y, n, hex = '#e0b040') => { for (let i = 0; i < n; i++) { b.box(x + i * 4, y, 1, 2, 5, '#6a4a2c'); b.fill(x - 1 + i * 4, y + 2, 3, 6, 6, (X, Y) => tones(hex)[1 + (X + Y) % 3], (u, v) => v < 5 || u === 1); } };
const ladder = (b, x, y, w, h, z, hex = '#a87c4c') => { poleV(b, x, y, h, z, hex, 2); poleV(b, x + w - 2, y, h, z, hex, 2); for (let j = 4; j < h - 2; j += 5) poleH(b, x, y + j, w, z + 1, hex, 2); };
const mortar = (b, x, foot) => { b.fill(x, foot - 11, 9, 11, 6, round('#8a5c38'), (i, j) => Math.abs(i - 4) < (j < 5 ? 5 : j < 8 ? 3 : 4)); b.box(x + 1, foot - 11, 7, 1, 7, '#3a2420'); b.box(x + 5, foot - 25, 2, 15, 7, round('#b88a58')); };
// a way in: dark inside, wooden jambs, and a mat, cloth or board leaf drawn half aside
function way(b, x, y, w, h, o = {}) {
  const z = o.z || 0, f = o.frame || POST; b.box(x, y, w, h, z - 6, dark);
  if (o.leaf === 'mat') b.box(x, y, Math.round(w * 0.45), h - 2, z - 2, weave(o.a || '#d4b068', o.c || '#8a5a34', 0, 8));
  if (o.leaf === 'cloth') b.fill(x, y, w, Math.round(h * 0.6), z - 1.5, (X, Y, i, j) => tones(o.cols[Math.floor(j / 3) % o.cols.length])[i % 4 === 3 ? 0 : i % 4 === 0 ? 3 : 2], (i, j) => j < h * 0.6 - Math.abs((i % 6) - 3) * 0.6);
  if (o.leaf === 'board') b.box(x, y, Math.round(w * 0.5), h, z - 2, wood(o.a || '#8a5834', 4));
  poleV(b, x - 3, y - 2, h + 2, z + 2.5, f); poleV(b, x + w, y - 2, h + 2, z + 2.5, f); poleH(b, x - 5, y - 4, w + 10, z + 4, f, 4); b.box(x - 4, y + h, w + 8, 2, z + 5, plain(o.sill || '#a87c58', 0.6));
}
// raised patterns pressed into wet clay
const PAT = {
  spiral: (i, j, s = 15) => { const a = i % s - (s >> 1), c = j % s - (s >> 1), r = Math.hypot(a, c); return r < 7.4 && ((r / 3.4 + Math.atan2(c, a) / 6.2832 * (Math.floor(i / s) % 2 ? 1 : -1) + 4) % 1) < 0.5; },
  diamond: (i, j) => (Math.abs(i % 14 - 7) + Math.abs(j % 14 - 7)) % 7 < 2.6,
  zig: (i, j) => (j + Math.abs(i % 12 - 6)) % 7 < 3,
  rings: (i, j) => { const r = Math.hypot(i % 13 - 6, j % 13 - 6); return r < 2 || (r > 3.6 && r < 6.2); },
  lattice: (i, j) => (i + j) % 9 < 3 || (i - j + 900) % 9 < 3,
  steps: (i, j) => ((i >> 1) + (j >> 1) * (Math.floor(i / 16) % 2 ? 1 : -1) + 90) % 6 < 3,
  bars: (i, j) => i % 12 < 8 && (i % 12 === 0 || i % 12 === 7 || j % 6 < 3),
};
const relief = (b, x, y, w, h, kind, hex, z = 0) => { b.box(x - 2, y - 2, w + 4, h + 4, z + 2, plain(hex, 0.66)); b.box(x, y, w, h, z, plain(hex, 0.2)); b.fill(x, y, w, h, z + 1.8, plain(hex, 0.7), PAT[kind]); };
// a bronze plaque: a small figure on a patterned ground. who: 0 ruler, 1 soldier, 2 trader
const plaque = (b, x, y, who, z = 6) => {
  b.box(x, y, 10, 14, z, (X, Y, i, j) => tones(BRONZE)[i === 0 || j === 0 ? 4 : i === 9 || j === 13 ? 0 : (i + j) % 3 ? 0 : 1]);
  const G = plain('#d09a4c', 0.7); b.box(x + 4, y + 3, 3, 3, z + 1.5, plain('#e8bc6c', 0.7)); b.box(x + 3, y + 7, 5, 3, z + 1.5, G); b.box(x + 3, y + 10, 2, 3, z + 1, G); b.box(x + 6, y + 10, 2, 3, z + 1, G); b.box(x + 5, y + 6, 1, 1, z + 1, G);
  if (who === 0) b.box(x + 4, y + 1, 3, 2, z + 2, '#f0cc78'); if (who === 1) { b.box(x + 3, y + 2, 5, 1, z + 2, '#f0cc78'); b.box(x + 1, y + 3, 1, 10, z + 2, '#f0cc78'); } if (who === 2) { b.box(x + 2, y + 2, 7, 1, z + 2, '#f0cc78'); b.box(x + 4, y + 1, 3, 1, z + 2, '#f0cc78'); }
};
const bronzeHead = (b, cx, foot, z = 5) => {   // cap of beads, calm face, high collar
  const L = '#d8a050'; b.box(cx - 5, foot - 6, 11, 6, z, (X, Y, i, j) => tones('#94602e')[j % 2 ? 0 : i < 4 ? 4 : 2]); b.fill(cx - 4, foot - 14, 9, 9, z + 1, (X, Y, i) => step(tones(L), 1 - i * 0.09, X, Y), (i, j) => j < 6 || (i > 0 && i < 8));
  b.fill(cx - 5, foot - 19, 11, 5, z + 1.6, (X, Y, i, j) => tones('#9a6430')[(i + j) % 2 ? 1 : 4], (i, j) => j > 1 || (i > 1 && i < 9)); b.box(cx - 1, foot - 21, 3, 2, z + 2, L);
  for (const x of [cx - 3, cx + 2]) { b.box(x, foot - 12, 2, 1, z + 2, '#3a2018'); b.box(x, foot - 13, 2, 1, z + 2, '#8a5828'); } b.box(cx, foot - 12, 1, 3, z + 2.5, '#f0c880'); b.box(cx - 1, foot - 8, 3, 1, z + 2, '#6a3c20');
};

// ---------------------------------------------------------------- shared shapes
// a small house of the country. o.low makes it shorter, so people behind it still show. o.wall, o.roof, o.peak, o.top (where the wall starts), o.more(b, F, top)
const hut = o => make(84, o.low ? 68 : 78, b => {
  const F = b.H - 3, ry = o.low ? 5 : 9, top = o.low ? 34 : o.top || 42, x = o.x || 11, w = 84 - x * 2; b.box(x, top, w, F - top, 0, o.wall); if (o.foot) b.box(x - 1, F - 5, w + 2, 5, 2, o.foot);
  if (o.posts) for (let i = 0; i <= o.posts; i++) { const X = Math.round(x - 1 + i * (w - 1) / o.posts); if (X < 30 || X > 50) poleV(b, X, top, F - top, 2.5, o.post || POST); }
  way(b, 36, F - 24, 12, 24, o.way); o.more(b, F, top); thatch(b, 2, ry, 80, top + 5 - ry, o.roof, { peak: 0.24, ...o.thatch }); if (o.after) o.after(b, F, top);
});
// an Asante house. o.low and o.high are patterns, o.kind changes the middle
const asante = o => make(116, o.short ? 83 : 100, b => {
  const F = b.H - 3, W = o.white || '#ece2d0', R = o.red || '#a4482e', mid = F - 21, top = F - 49, ry = o.short ? 4 : 9; b.box(9, top, 98, F - top, 0, plaster(W, { worn: 0.05, seed: o.seed, under: plain('#c89a78') })); b.box(7, mid, 102, 21, 3, plain(R, 0.55)); b.box(5, F - 4, 106, 4, 5, plain(R, 0.4)); b.trim(6, mid - 2, 104, R, 2, 6);
  for (const x of [13, 77]) { relief(b, x, mid + 4, 26, 11, o.low, R, 3); if (o.kind !== 'open') relief(b, x + (o.kind === 'win' ? 0 : 1), top + 9, o.kind === 'win' ? 9 : 24, 15, o.high, o.tint || W); }
  if (o.kind === 'win') for (const x of [27, 91]) { b.box(x - 2, top + 8, 15, 18, 2, plain(W, 0.8)); b.box(x, top + 10, 11, 14, -5, dark); b.fill(x, top + 10, 11, 14, 0, plain('#8a5834', 0.6), (i, j) => (i + j) % 5 === 0 || (i - j + 50) % 5 === 0); }
  if (o.kind === 'open') for (const x of [12, 76]) { b.box(x, top + 8, 28, mid - top - 10, -7, dark); for (const q of [0, 12, 24]) { b.box(x + q, top + 6, 4, mid - top - 8, 2, round(W)); b.box(x + q - 1, mid - 5, 6, 3, 3, plain(R, 0.6)); } b.box(x + 5, mid - 9, 6, 6, -2, round('#c89048')); b.box(x + 17, mid - 6, 6, 3, -2, plain('#d8a848', 0.6)); }
  for (const x of [41, 71]) b.box(x, top, 4, F - top, 4, round(W)); for (const x of [40, 70]) b.box(x, mid, 6, F - mid, 6, plain(R, 0.6));
  way(b, 49, F - 34, 18, 34, { frame: '#7a4a30', z: 1, ...o.way }); b.fill(45, F - 46, 26, 8, 3, plain(W, 0.8), (i, j) => PAT.zig(i, j)); b.steps(48, F - 2, 20, 2, '#b8866a');
  thatch(b, 1, ry, 114, top + 6 - ry, o.roof || STRAW, { peak: o.peak || 0.27, course: 9, seed: o.seed, ties: 1, ...o.thatch }); if (o.more) o.more(b, F, top, mid);
});
// a Benin house: ridged red walls, a steep shingled or thatched roof, a carved door
const redHouse = o => make(92, 74, b => {
  const F = 71, top = 38; b.box(6, top, 80, F - top, 0, ridged(o.hex, 5)); for (const x of [5, 80]) b.box(x, top, 7, F - top, 2.5, ridged(o.hex, 5)); b.box(4, F - 4, 84, 4, 4, plain(o.hex, 0.35)); b.box(34, top, 24, F - top, 3, ridged(o.hex, 5));
  way(b, 40, F - 25, 12, 25, { z: 3, frame: '#7a4228', ...o.way }); o.more(b, F, top);
  if (o.shingle) b.roof(1, 6, 90, 36, o.roof, { mat: shingle(o.roof), peak: 0.24, noRafters: 0, beam: '#6a4430' }); else thatch(b, 0, 7, 92, 37, o.roof, { peak: 0.26, seed: o.seed, course: 7 });
});
const slit = (b, x, y, w, h, hex) => { b.box(x - 2, y - 2, w + 4, h + 4, 2, plain(hex, 0.7)); b.box(x, y, w, h, -5, dark); for (let i = 2; i < w; i += 3) b.box(x + i, y, 1, h, 0, '#7a4e34'); };
const stall = (goods, top) => make(52, 58, b => {
  const F = 55; b.box(6, 18, 40, 24, -8, wood('#6a4632', 5)); for (const x of [4, 45]) poleV(b, x, 14, F - 14, 5); b.box(2, 38, 48, 3, 8, wood('#c08c58', 8, false)); b.box(4, 41, 44, F - 43, 3, wood('#8e6040', 5)); poleH(b, 4, 47, 44, 4.5, '#7a5236', 2); goods(b, F); top(b);
});
const awning = (a, c) => b => { b.fill(0, 8, 52, 14, 10, (X, Y, i, j) => step(tones(Math.floor(i / 6.5) % 2 ? c : a), 0.85 - j / 14 * 0.6 + (hash(X, Y, 2) - 0.5) * 0.1, X, Y), (i, j) => i >= (13 - j) * 0.35 && i < 52 - (13 - j) * 0.35 && (j < 11 || Math.abs(i % 6.5 - 3.2) < 14.5 - j)); poleH(b, 4, 7, 44, 12, POST, 2); };
const merlons = (b, x, y, w, z, m) => { for (let i = 0; i + 8 <= w; i += 12) { b.box(x + i, y - 7, 8, 8, z, m); b.box(x + i - 1, y - 8, 10, 2, z + 1, plain('#a6a6ae', 0.6)); } };
// a row of sharpened stakes. It runs from edge to edge so the next piece joins on, and the light is kept even across it
const stakes = seed => [54, 60, p => {
  const W = 72, data = new Uint8ClampedArray(W * 60 * 4);
  build({ w: W, h: 60, cast() {}, c: { getImageData: () => ({ data }), putImageData() {} } }, b => {
    for (let k = 0; k < 12; k++) { const q = k % 8, s = q > 0 ? seed : 0, hgt = 5 + Math.floor(hash(q, s, 4) * 7), col = ['#8a5e3c', '#7a5236', '#966a46', '#70492f'][Math.floor(hash(q, s, 6) * 4)], z = q % 2 ? 1 : 3; b.fill(k * 6, hgt, 6, 57 - hgt, z, (X, Y, i, j) => j < 8 ? tones('#c89a68')[i < 3 ? 3 : 1] : (hash(k % 8, j >> 1, s + 2) > 0.965 && i > 1 && i < 4) ? tones(col)[0] : step(tones(col), 0.92 - Math.abs(i - 1.6) * 0.2 + (noise(q * 9 + i, j, 6, s) - 0.5) * 0.4, X, Y), (i, j) => j >= Math.abs(i - 2.5) * 2.4 - 1); }
    for (const y of [21, 40]) { b.box(0, y, W, 4, 5, (X, Y, i, j) => step(tones('#a07850'), [0.95, 0.65, 0.4, 0.1][j] + (hash(i >> 2, y, 2) - 0.5) * 0.2, X, Y)); for (let i = 4; i < W; i += 12) { b.box(i, y - 1, 2, 6, 6.5, '#d0b078'); b.box(i + 2, y, 1, 5, 6, '#8a6a40'); } }
    if (seed === 2) b.leaf(18, 48, 14, 9); if (seed === 3) { b.leaf(20, 49, 10, 8); b.leaf(8, 52, 9, 5, '#e8c050', 6); } b.box(0, 54, W, 3, 6, (X, Y) => hash(X >> 2, Y, 3) > 0.35 ? step(tones('#7e5a3c'), hash(X, Y, 4), X, Y) : tones('#5a7a3c')[2]);
  });
  p.cast(0, 57, 54, 3); const img = p.c.getImageData(0, 0, 54, 60); for (let y = 0; y < 60; y++) for (let x = 0; x < 54 * 4; x++) img.data[y * 216 + x] = data[y * W * 4 + x]; p.c.putImageData(img, 0, 0);
}];

export const BUILDINGS = {
  // ---------------------------------------------------------- Kongo
  c13_palace: make(230, 144, b => {
    const F = 141; for (const [x, y, w] of [[4, 72, 50], [178, 70, 50]]) { b.box(x + 7, y + 20, w - 14, 30, -26, mud('#b8804e', 4)); thatch(b, x, y, w, 28, '#b8964c', { cone: 1, peak: 0.42, z: -18, seed: x }); }   // smaller houses inside
    b.box(50, 62, 130, 44, -16, weave('#d8b46c', '#a87238', 0, 14)); for (let x = 50; x < 182; x += 16) poleV(b, x, 62, 44, -13, '#7a4a2c', 4); b.box(50, 66, 130, 3, -12, plain('#8a3a2c', 0.6)); for (let x = 54; x < 178; x += 6) b.box(x, 67, 2, 1, -11, '#f0dca8');
    thatch(b, 32, 42, 166, 26, STRAW, { peak: 0.13, ridge: false, z: -6, seed: 5 }); thatch(b, 52, 13, 126, 35, '#d4b060', { peak: 0.25, z: 0, seed: 7, ties: 1 });
    for (const x of [86, 142]) { b.box(x, 3, 3, 12, 4, round('#7a4a2c')); b.ball(x + 1.5, 3, 3, 3, 5, '#f0e2c0'); } b.box(112, 1, 6, 14, 5, round('#8a4a2c')); for (const y of [4, 8]) b.box(111, y, 8, 2, 6, '#e8c878'); b.box(110, 0, 10, 2, 6, '#f0e2c0');
    // the fence, every length woven in its own pattern
    for (let k = 0; k < 9; k++) { const x = 5 + k * 25; if (k === 4) continue; const w = k === 8 ? 20 : 25; b.box(x, 98, w, F - 98, 0, k % 2 ? weave('#dcbc78', '#9a6a38', k === 3 || k === 5 ? 0 : 1, 14) : reeds('#c49c58')); if (k % 2 === 0) b.box(x, 112, w, 12, 1, weave('#8a4430', '#dcbc78', 0, 12)); }
    for (const y of [99, F - 8]) poleH(b, 5, y, 220, 2, '#8a6038'); for (let k = 0; k < 10; k++) { const x = Math.min(221, 3 + k * 25); if (k === 4 || k === 5) continue; poleV(b, x, 91, F - 91, 5, DARKP, 5); b.box(x, 91, 5, 2, 6, '#c8a068'); b.box(x, 100, 5, 1, 6, '#d8bc80'); }
    // the gate under its own little roof
    b.box(100, 104, 30, F - 104, -7, (X, Y, i, j, w, h) => j > h * 0.62 ? step(tones('#b87a4a'), 0.2 + j / h * 0.5, X, Y) : dark(X, Y, i, j, w, h)); for (const [x, w] of [[100, 6], [124, 6]]) b.box(x, 104, w, F - 106, -2, (X, Y, i, j) => tones(['#8a3a2c', '#e8d4a0', '#3a2c34'][Math.floor(j / 4) % 3])[i % 3 ? 2 : 1]);
    for (const x of [92, 130]) { b.box(x, 92, 8, F - 92, 7, round('#7a4a30')); for (let y = 104; y < 134; y += 8) { b.fill(x + 1, y, 6, 6, 8.5, plain('#d8ac6c', 0.6), (i, j) => Math.abs(i - 2.5) + Math.abs(j - 2.5) < 3.4); } b.box(x - 1, F - 4, 10, 4, 9, plain('#5a3828', 0.5)); }
    poleH(b, 88, 97, 54, 9, '#8a5a38', 5); thatch(b, 80, 78, 70, 21, '#d4b060', { peak: 0.24, z: 11, seed: 3, course: 6 }); b.steps(100, F - 2, 30, 2, '#b8946a');
    pot(b, 82, F, 5, '#b0603c', '#f0dca8'); pot(b, 150, F, 5, '#8a4a34', '#f0dca8'); basket(b, 158, F, 11, 7);
  }),
  c13_church: make(116, 118, b => {
    const F = 115, W = '#f0e8d8', Q = ashlar('#b87a56', 8, 6), wall = plaster(W, { worn: 0.17, seed: 5, under: brick('#b0683f', 8, 4) }), T = '#b8543a';
    b.box(10, 70, 96, F - 70, 0, wall); b.fill(24, 40, 68, 76, 3, wall, (i, j) => j >= Math.abs(i - 33.5) * 0.9); for (let i = 0; i < 36; i++) for (const s of [0, 1]) b.box(s ? 92 - i : 23 + i, 71 - Math.round(i * 0.9), 2, 4, 6, tones(T)[i % 4 === 3 ? 0 : s ? 2 : 3]);
    b.box(44, 18, 28, 28, 5, wall); b.arch(51, 24, 14, 20, 6.5, plain('#d8c4a4', 0.7)); b.arch(53, 26, 10, 18, -3, '#2a2034'); b.bell(58, 29); b.trim(42, 44, 32, '#d8c4a4', 3, 9); b.roof(42, 13, 32, 6, T, { peak: 0.2, noRafters: 1, z: 9 }); b.cross(58, 1, 12, '#6a4430');
    b.quoins(24, 74, F - 76, '#c88a64'); b.quoins(92, 74, F - 76, '#c88a64', 1); b.ball(58, 62, 7, 7, 5, '#d8c4a4'); b.ball(58, 62, 5, 5, -3, '#2c3458'); b.box(57, 57, 2, 10, 1, '#d8c4a4'); b.box(53, 61, 10, 2, 1, '#d8c4a4');
    b.door(48, F - 33, 20, 31, { frame: '#d0a888', col: '#7a4228', z: 3 }); for (const x of [31, 77]) b.win(x, 82, 8, 14, { arch: 1, frame: '#d8c4a4', z: 3, bars: '#5a3a30' }); for (const x of [13, 96]) b.win(x, 88, 6, 11, { arch: 1, frame: '#d8c4a4' });
    b.box(9, F - 7, 98, 7, 1.5, Q); b.box(23, F - 7, 21, 7, 5, Q); b.box(72, F - 7, 21, 7, 5, Q); b.roof(4, 68, 22, 10, T, { peak: 0 }); b.roof(90, 68, 22, 10, T, { peak: 0 }); b.steps(48, F - 2, 20, 2, '#c8b498');
    ladder(b, 98, 66, 9, F - 66, 12); basket(b, 84, F, 11, 6, '#b88c4c', '#f0e8d8'); for (let i = 0; i < 3; i++) b.box(6 + i * 5, F - 4 - (i === 1 ? 4 : 0), 7, 4, 7 + i % 2, ashlar('#c88a64', 7, 4));   // still being finished
  }),
  c13_granary: make(30, 52, b => {
    const F = 49; for (const x of [6, 21]) { poleV(b, x, 32, F - 32, 1, DARKP); b.box(x - 1, 34, 5, 2, 4, '#c8a878'); } poleH(b, 3, 31, 24, 5, '#8a6038'); b.fill(4, 17, 22, 15, 2, basketry('#c09450'), (i, j) => i >= j * 0.12 && i < 22 - j * 0.12); for (const y of [21, 27]) poleH(b, 4, y, 22, 3.5, '#8a6038', 1);
    b.box(11, 21, 8, 8, 4, '#7a5030'); b.box(12, 22, 6, 6, -2, dark); b.box(12, 25, 6, 3, 1, (X, Y) => tones('#e0b858')[1 + Math.floor(hash(X, Y, 3) * 4)]); thatch(b, 0, 5, 30, 17, STRAW, { cone: 1, peak: 0.42, course: 5, seed: 4 }); ladder(b, 11, 30, 8, F - 30, 7);
  }),
  b_hutk1: hut({ wall: weave('#d8b670', '#a87440', 0, 14), roof: STRAW, posts: 4, way: { leaf: 'mat', a: '#8a4430' }, thatch: { seed: 2, ties: 1 }, more: (b, F) => { pot(b, 21, F, 5, CLAY, '#f0dca8'); basket(b, 60, F, 11, 7, '#b88c4c', '#c8683c'); } }),
  b_hutk2: hut({ wall: mud('#c48c5a', 3), roof: '#b8944c', foot: plain('#8a5236', 0.5), top: 44, way: { leaf: 'cloth', cols: ['#8a3a2c', '#e0c890', '#3a4a6a'] }, thatch: { peak: 0.36, seed: 6 }, more: (b, F, t) => { for (const x of [17, 58]) slit(b, x, t + 10, 8, 8, '#a86c44'); mortar(b, 56, F); }, after: (b, F) => { for (const x of [5, 76]) poleV(b, x, 46, F - 46, 7); } }),
  b_hutk3: hut({ low: 1, wall: reeds('#c8a058'), roof: '#d0ac5c', posts: 5, way: { leaf: 'board' }, thatch: { peak: 0.18, seed: 9 }, more: (b, F, t) => { b.box(12, t + 12, 22, 8, 1.5, weave('#e0c080', '#8a5a34', 1, 12)); b.box(50, t + 12, 22, 8, 1.5, weave('#e0c080', '#8a5a34', 1, 12)); logs(b, 55, F, 4, 3); pot(b, 25, F, 4, '#8a4a34'); } }),
  b_hutk4: hut({ low: 1, wall: mud('#b87c4e', 8, 0.24), roof: '#c49a48', way: { leaf: 'mat' }, thatch: { peak: 0.4, cone: 1, seed: 11 }, posts: 2, more: (b, F, t) => { slit(b, 18, t + 10, 9, 8, '#a06840'); for (let i = 0; i < 3; i++) { b.box(56 + i * 6, t + 9, 1, 4, 3, '#6a4a2c'); b.ball(56.5 + i * 6, t + 16, 2.5, 3.5, 4, '#c8a048'); } pot(b, 60, F, 6, '#a85a38', '#e0c890'); pot(b, 70, F, 3, '#8a4a34'); } }),
  // ---------------------------------------------------------- Benin
  c13_beninpalace: make(250, 144, b => {
    const F = 141, W = ridged(RED), W2 = ridged('#b45a40'), S = '#6a4838';
    b.box(8, 84, 234, F - 84, 0, W); b.box(56, 92, 138, F - 92, -9, (X, Y, i, j, w, h) => dark(X, Y, i, j, w, h)); b.roof(44, 68, 162, 20, '#5e4032', { mat: shingle('#5e4032'), peak: 0, z: 6, beam: '#8a5a3c' });
    for (const x of [62, 76, 166, 180]) { b.box(x, 90, 8, F - 90, 1, round('#8a4a30')); b.box(x - 1, F - 8, 10, 8, 3, W2); plaque(b, x - 1, 97, x % 3); plaque(b, x - 1, 114, (x + 1) % 3); }
    for (const x of [5, 193]) {   // the two end halls
      b.box(x, 78, 52, F - 78, 5, W2); for (const q of [0, 45]) b.box(x + q, 78, 7, F - 78, 8, ridged('#bc6246')); b.box(x - 1, F - 7, 54, 7, 9, plain('#7a3a2c', 0.45));
      b.box(x + 16, 96, 20, 26, 7, plain('#c47050', 0.6)); b.box(x + 19, 99, 14, 20, -3, dark); for (let i = 1; i < 14; i += 4) b.box(x + 19 + i, 99, 2, 20, 3, round('#8a5a3a')); b.box(x + 19, 108, 14, 2, 4, '#c89058'); b.box(x + 14, 121, 24, 3, 10, plain('#c47050', 0.7)); for (let i = 0; i < 5; i++) b.ball(x + 11 + i * 7.5, 90, 2, 2, 7, '#d8a450');
      b.roof(x - 4, 34, 60, 46, S, { mat: shingle(S), peak: 0.36, z: 13, beam: '#8a5a3c' }); }
    // the tall gatehouse in the middle
    b.box(86, 50, 78, F - 50, 8, W2); for (const x of [86, 156]) b.box(x, 50, 8, F - 50, 12, ridged('#bc6246')); b.box(84, F - 7, 82, 7, 13, plain('#7a3a2c', 0.45)); b.trim(84, 80, 82, '#c47050', 4, 14);
    for (let i = 0; i < 3; i++) plaque(b, 103 + i * 17, 60, i, 11); for (const x of [96, 144]) for (let i = 0; i < 2; i++) plaque(b, x, 92 + i * 19, (i + (x > 99)) % 3, 11);
    b.box(107, 90, 36, F - 90, 11, plain('#8a4a2c', 0.6)); b.box(110, 94, 30, F - 96, 0, dark); for (const x of [110, 131]) b.box(x, 94, 9, F - 96, 5, (X, Y, i, j) => j % 11 > 1 && j % 11 < 9 && i > 1 && i < 7 ? tones('#c88a4c')[(i + j) % 3 + 1] : tones('#7a4a30')[i ? 2 : 3]); for (let x = 109; x < 142; x += 6) b.ball(x + 1, 92, 1.5, 1.5, 13, '#e8c070');
    b.roof(76, 6, 98, 44, S, { mat: shingle(S), peak: 0.39, z: 20, beam: '#8a5a3c' }); b.box(111, 3, 28, 5, 23, round('#8a5a3a', false)); for (const x of [110, 123, 136]) b.box(x, 2, 4, 8, 24, round('#c8924a'));
    b.steps(110, F - 3, 30, 3, '#b07054'); pot(b, 80, F, 5, '#8a4a34', '#e0b070'); pot(b, 171, F, 5, '#8a4a34', '#e0b070');
  }),
  c13_foundry: make(150, 112, b => {
    const F = 109, z = -10; b.box(12, 46, 126, F - 47, z - 8, dark); b.box(12, 80, 48, 24, z - 2, ridged('#94442f')); b.box(90, 80, 48, 24, z - 2, ridged('#94442f')); b.box(12, 103, 126, F - 104, z, plain('#8a5440', 0.4));
    // shelf of finished work
    b.box(92, 78, 44, 3, z + 5, wood('#a87848', 9, false)); for (const x of [100, 114, 128]) bronzeHead(b, x, 78, z + 3); for (let i = 0; i < 3; i++) plaque(b, 60 + i * 11, 58, i, z - 4);
    // the clay furnace, burning
    b.fill(17, 62, 38, F - 62, 0, (X, Y, i, j) => step(tones('#b4623e'), 0.85 - Math.abs(i - 13) * 0.024 + (noise(X, Y, 8, 2) - 0.5) * 0.4, X, Y), (i, j) => { const u = Math.abs(i - 18.5); return u < (j < 14 ? 7 + j * 0.2 : Math.min(19, 10 + Math.sqrt(j - 13) * 2.2)); }); b.box(27, 60, 17, 4, 2, plain('#c8784e', 0.7)); b.box(30, 60, 11, 2, 2, '#ffb050', 1);
    b.arch(26, 82, 20, F - 85, 2, plain('#8a4630', 0.5)); b.arch(29, 85, 14, F - 88, -3, (X, Y, i, j, w, h) => { const q = j / h + (hash(X >> 1, Y >> 1, 4) - 0.5) * 0.5; return q > 0.75 ? [255, 236, 150] : q > 0.45 ? [255, 168, 60] : q > 0.2 ? [226, 92, 38] : [120, 36, 34]; }, 1); for (const y of [74, 80]) b.box(20, y, 32, 1, 1, '#7a3c2a');
    basket(b, 6, F, 13, 8, '#8a6a44', '#3a3038'); b.fill(52, F - 9, 14, 9, 2, plain('#7a4a34', 0.5), (i, j) => j > i * 0.4); b.box(46, F - 5, 10, 2, 3, round('#b88a58', false));   // charcoal and a skin bellows
    // moulds, crucibles and a bench
    b.box(94, 92, 42, 3, 3, wood('#b88454', 10, false)); for (const x of [96, 131]) poleV(b, x, 95, F - 95, 1); for (const [x, h] of [[99, 8], [109, 6]]) { b.fill(x, 92 - h, 8, h, 5, round('#a8765a'), (i, j) => i >= (h - j) * 0.3 && i < 8 - (h - j) * 0.3); } b.box(120, 88, 4, 4, 5, round('#5a5060')); b.box(124, 89, 9, 2, 5, '#7a5236');
    for (const [x, hot] of [[88, 1], [102, 0], [113, 0]]) { b.fill(x, F - 8, 9, 8, 6, round('#7e5a4c'), (i, j) => i >= j * 0.25 && i < 9 - j * 0.25); b.box(x + 1, F - 8, 7, 1, 7, hot ? '#ffc060' : '#2a1c24', hot); } plaque(b, 122, F - 14, 1, 5); plaque(b, 134, F - 14, 0, 4);
    for (const x of [8, 62, 84, 138]) { poleV(b, x, 44, F - 44, 8, DARKP, 5); b.box(x - 1, F - 3, 7, 3, 9, plain('#8a7468', 0.5)); } poleH(b, 6, 47, 138, 9, '#7a5236', 4);
    thatch(b, 0, 16, 150, 36, '#c09a50', { peak: 0.2, z: 14, seed: 8, ridge: false }); b.box(42, 15, 66, 5, 10, '#2a1c24'); for (const x of [46, 74, 101]) poleV(b, x, 12, 8, 15); thatch(b, 34, 4, 82, 13, '#ccaa5c', { peak: 0.16, z: 19, seed: 3, course: 5 });   // a raised ridge lets the smoke out
  }),
  c13_stall_pepper: stall((b, F) => { for (const [x, c] of [[6, '#c03a2c'], [20, '#5a8a38'], [34, '#8a5a34']]) basket(b, x, 38, 12, 6, '#c09a58', c); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) b.box(11 + i * 9 + j % 2, 23 + j * 2, 2, 2, 0, '#c03a2c'); basket(b, 3, F, 11, 7, '#a87c44', '#7a4a30'); }, awning('#c04a34', '#f0e0bc')),
  c13_stall_cloth: stall((b, F) => { const C = ['#3a559a', '#e0b448', '#b03a30', '#ece2cc']; C.forEach((c, k) => b.box(8 + k * 9, 22, 9, 13, -2, (X, Y, i, j) => tones(j % 5 === 2 ? C[(k + 1) % 4] : c)[i === 0 ? 4 : i > 6 ? 0 : 2])); for (let k = 0; k < 3; k++) for (let j = 0; j < 3; j++) b.box(6 + k * 14, 35 - j * 3, 12, 3, 9, round(C[(k + j) % 4], false)); b.box(20, 41, 12, 11, 9, (X, Y, i, j) => tones(C[Math.floor(j / 3) % 4])[i % 4 ? 2 : 1]); }, awning('#38508c', '#d8c89c')),
  c13_stall_ivory: stall((b, F) => {
    const tusk = (x, y, w, z) => { for (let i = 0; i < w; i++) { const u = i / w, h = Math.max(1, Math.round(4 - u * 3)); b.box(x + i, y - Math.round(u * u * 8), 1, h, z, tones('#ece0c4')[i % 5 === 4 && i < w * 0.6 ? 1 : 4]); } }; tusk(6, 35, 18, 9); tusk(17, 35, 16, 10); b.box(35, 28, 5, 10, 9, round('#ece0c4')); for (const y of [30, 33]) b.box(35, y, 5, 1, 9, '#a89068'); b.box(42, 32, 4, 6, 9, round('#e0d0ac')); tusk(8, 50, 22, 8); basket(b, 36, F, 11, 7);
  }, b => { thatch(b, 0, 7, 52, 18, PALM, { peak: 0.2, course: 6, seed: 5 }); }),
  c13_bronzes: make(50, 50, b => {   // an altar of polished red earth, with the family's heads in bronze
    const F = 47; b.box(3, 28, 44, F - 28, 2, ridged('#b45a40', 4)); b.box(1, F - 6, 48, 6, 6, ridged('#9a4632', 3)); b.box(2, 26, 46, 3, 5, plain('#c87858', 0.7)); for (const x of [11, 25, 39]) bronzeHead(b, x, x === 25 ? 24 : 26, x === 25 ? 5 : 4); b.box(18, 24, 14, 3, 6, plain('#c87858', 0.6)); for (let i = 0; i < 6; i++) b.ball(7 + i * 7.2, 35, 1.8, 1.8, 4, '#dcae5c');
  }),
  t_house: redHouse({ hex: RED, roof: '#a08048', seed: 2, way: { leaf: 'board' }, more: (b, F, t) => { slit(b, 17, t + 11, 9, 9, '#c06a4c'); slit(b, 66, t + 11, 9, 9, '#c06a4c'); pot(b, 26, F, 4); } }),
  b_red2: redHouse({ hex: '#b45c40', roof: '#6a4838', shingle: 1, way: { leaf: 'cloth', cols: ['#ece2cc', '#3a559a', '#ece2cc', '#b03a30'] }, more: (b, F, t) => { for (const x of [13, 61]) { b.box(x, t + 12, 18, 14, 2, plain('#c8765a', 0.6)); b.fill(x + 2, t + 14, 14, 10, 0, plain('#8a3c2c', 0.4)); b.fill(x + 2, t + 14, 14, 10, 2, plain('#c8765a', 0.7), PAT.lattice); } mortar(b, 66, F); } }),
  b_red3: redHouse({ hex: '#9c4834', roof: '#b08e50', seed: 7, way: { leaf: 'board', a: '#a06a3c' }, more: (b, F, t) => { for (const x of [16, 24, 63, 71]) b.box(x, t + 6, 5, F - t - 6, 3, round('#7e4a34')); b.box(14, t + 8, 18, 18, -5, dark); b.box(61, t + 8, 18, 18, -5, dark); for (const x of [16, 25, 63, 72]) b.box(x, t + 6, 4, 22, 3, round('#8a5238')); logs(b, 60, F, 4, 2); basket(b, 14, F, 10, 6, '#b88c4c', '#8a5a34'); } }),
  b_red4: redHouse({ hex: '#ae543c', roof: '#5e4436', shingle: 1, way: { leaf: 'mat' }, more: (b, F, t) => { slit(b, 15, t + 12, 12, 8, '#c06a4c'); for (let i = 0; i < 4; i++) b.ball(64 + i * 5, t + 14, 2, 2, 3, '#d89a70'); pot(b, 66, F, 5, '#8a4a34', '#e0b070'); pot(b, 76, F, 4, CLAY); } }),
  // ---------------------------------------------------------- Kumasi
  c13_asantehouse: asante({ seed: 2, low: 'spiral', high: 'diamond', way: { leaf: 'cloth', cols: ['#e0a838', '#2f7a4a', '#b83a2c', '#2a2430'] } }),
  b_asante2: asante({ seed: 4, low: 'zig', high: 'rings', kind: 'open', roof: '#b8964c', peak: 0.3, more: (b, F) => { pot(b, 20, F, 5, '#8a4630'); } }),
  b_asante3: asante({ seed: 6, low: 'rings', high: 'steps', kind: 'win', roof: '#d0aa58', red: '#b0543a', way: { leaf: 'board' }, more: (b, F) => { basket(b, 88, F, 13, 8, '#b88c4c', '#c8683c'); } }),
  b_asante4: asante({ seed: 9, low: 'lattice', high: 'spiral', tint: '#dcb898', red: '#94402c', peak: 0.33, roof: '#bc9444', way: { leaf: 'mat' }, more: (b, F) => { mortar(b, 92, F); pot(b, 24, F, 4); } }),
  b_asante5: asante({ short: 1, seed: 12, low: 'steps', high: 'lattice', kind: 'win', roof: '#c4a04e', peak: 0.24, white: '#e8d8c0', way: { leaf: 'cloth', cols: ['#3a559a', '#e0a838', '#ece2cc'] }, more: (b, F) => { logs(b, 86, F, 4, 3); } }),
  b_asante6: asante({ short: 1, peak: 0.41, seed: 15, low: 'diamond', high: 'zig', red: '#a84c34', roof: '#b48e48', tint: '#e0c0a0', way: { leaf: 'board', a: '#a06a3c' }, more: (b, F) => { pot(b, 86, F, 5, CLAY, '#ece2cc'); pot(b, 96, F, 4, '#7a4030'); } }),
  c13_stool: make(52, 52, b => {   // the golden stool on a stepped platform of white and red clay, never touching the ground
    const F = 49, G = '#ecb83c'; b.box(3, F - 9, 46, 9, 2, plain('#a4482e', 0.5)); b.fill(5, F - 7, 42, 5, 3.5, plain('#c86a48', 0.7), PAT.zig); b.box(7, F - 18, 38, 9, 0, plain('#ece2d0', 0.6)); b.fill(9, F - 16, 34, 6, 1.5, plain('#fff6e4', 0.7), PAT.lattice); b.box(6, F - 20, 40, 3, 4, plain('#a4482e', 0.7)); b.steps(17, F - 5, 18, 2, '#c08868');
    b.box(11, F - 21, 30, 3, 5, (X, Y, i, j) => tones(['#b83a2c', '#2f7a4a', '#e0a838'][Math.floor(i / 4) % 3])[2]);
    b.box(14, F - 25, 24, 4, 6, round(G, false)); b.box(22, F - 37, 8, 12, 7, round(G)); for (const x of [15, 34]) b.box(x, F - 37, 3, 12, 6, round(G)); for (let j = 0; j < 10; j += 3) for (const x of [19, 31]) b.box(x, F - 36 + j, 2, 2, 5, '#c88a28');
    for (let i = 0; i < 34; i++) { const y = F - 40 - Math.round(((i - 16.5) / 16.5) ** 2 * 6); b.box(9 + i, y, 1, 5, 9, (X, Y, u, j) => tones(G)[[4, 4, 3, 1, 0][j]]); } for (const x of [10, 40]) { b.box(x, F - 41, 1, 5, 9, '#c88a28'); b.ball(x + 0.5, F - 34, 2, 2.5, 9, G); }
  }),
  c13_loom: make(50, 54, b => {
    const F = 51, K = ['#e8b83c', '#2f7a4a', '#c03a2c', '#e8b83c', '#2a2430']; for (const x of [4, 41]) { poleV(b, x, 6, F - 6, 4, POST, 4); b.box(x - 1, 5, 6, 3, 6, plain('#a07048', 0.7)); } poleH(b, 2, 9, 46, 7, '#8a5e3c', 4); poleH(b, 4, 26, 42, 6, '#a07048', 3); poleH(b, 4, 45, 42, 5, '#8a5e3c', 3);
    for (let i = 0; i < 12; i++) b.box(13 + i * 2, 13, 1, 13, 1, tones(['#ece2cc', '#e8b83c'][i % 3 ? 0 : 1])[3]); b.box(11, 17, 27, 2, 4, '#6a4228'); b.box(12, 21, 25, 3, 5, wood('#c89a68', 2)); for (const x of [16, 32]) { b.box(x, 12, 1, 6, 4, '#d8c8a0'); }
    b.box(15, 29, 20, F - 31, 8, (X, Y, i, j) => { const r = Math.floor(j / 5), q = Math.floor(i / 5); return tones((r + q) % 2 ? K[(r + 2) % 5] : j % 2 ? K[r % 5] : K[(r + 1) % 5])[i === 0 ? 4 : i === 19 ? 0 : 2]; }); b.box(13, 28, 24, 2, 9, round('#c89a68', false));
    for (let i = 0; i < 3; i++) b.ball(9 + i * 0.1, 48 - i * 5, 3, 2.5, 7, K[i]); b.box(37, F - 8, 9, 3, 8, plain('#a87848', 0.6)); b.box(38, F - 5, 2, 5, 7, POST); b.box(43, F - 5, 2, 5, 7, POST);
  }),
  c13_yams: make(52, 44, b => {   // yams laid in rows on a raised rack, so air gets round them
    const F = 41, yam = (x, y, k) => b.fill(x, y, 12, 7, 7 + (k % 2) * 2, (X, Y, i, j) => hash(X, Y, 8) > 0.94 || Math.hypot((i - 5) / 5.6, (j - 2.6) / 3.2) > 1 ? tones('#5a3826')[0] : step(tones(['#a87048', '#8a5a3c', '#b88058'][k % 3]), 1 - j * 0.16, X, Y), (i, j) => Math.hypot((i - 5.5) / 6.2, (j - 3) / 3.6) < 1);
    b.box(5, 8, 42, 30, -6, dark); for (const y of [19, 33]) { poleH(b, 2, y, 48, 6, '#b08050', 3); for (let i = 0; i < 4; i++) yam(3 + i * 11 + (y > 20 ? 1 : 0), y - 6, i + y); for (let i = 0; i < 3; i++) yam(8 + i * 11, y - 11, i * 2 + 1 + y); }
    for (const x of [2, 46]) { poleV(b, x, 5, F - 5, 11, POST, 4); b.box(x - 1, 4, 6, 2, 12, '#c8a070'); } thatch(b, 0, 1, 52, 9, STRAW, { peak: 0.08, course: 4, ridge: false, z: 13 });
  }),
  c13_drums: make(50, 48, b => {
    const F = 45, drum = (cx, r, h, hex, c, z) => { b.fill(cx - r, F - h, r * 2, h, z, (X, Y, i, j) => j > h * 0.42 && j < h * 0.58 ? tones(c)[(i + j) % 4 < 2 ? 3 : 1] : step(tones(hex), 0.95 - Math.abs(i / (r * 2) - 0.3) * 1.1, X, Y), (i, j) => { const u = j / h; return Math.abs(i + 0.5 - r) < r * (u < 0.6 ? 1 - u * 0.25 : u < 0.85 ? 0.62 : 0.8); }); b.ball(cx, F - h, r, 3, z + 2, '#ecd8b0'); b.box(cx - r, F - h + 3, r * 2, 1, z + 2, '#5a3828'); for (let i = 0; i < r * 2; i += 4) { b.box(cx - r + i, F - h + 6, 3, 2, z + 3, '#d8a860'); b.box(cx - r + i + 1, F - h + 4, 1, 3, z + 2.5, '#e8d8b0'); } };
    drum(12, 9, 38, '#8a4c30', '#d8a848', 2); drum(31, 8, 32, '#9a5a36', '#ece2cc', 4); drum(42, 7, 19, '#74402c', '#b83a2c', 7); b.box(20, F - 2, 12, 2, 8, round('#c89a68', false)); b.box(22, F - 4, 11, 2, 8, round('#a87848', false));
  }),
  // ---------------------------------------------------------- El Mina
  c13_fort: make(310, 160, b => {
    const F = 157, L = '#8c8a90', stone = ashlar(L, 13, 7), old = (seed, worn = 0.4) => plaster('#a09ea2', { seed, worn, under: ashlar('#84828a', 13, 7) }), T = '#a2a2aa';
    const grate = (x, y, w, h, z) => { b.box(x - 2, y - 2, w + 4, h + 4, z + 1.5, plain(T, 0.5)); b.box(x, y, w, h, z - 5, '#16121e'); for (let i = 1; i < w; i += 3) b.box(x + i, y, 1, h, z, '#4a4854'); b.box(x, y + (h >> 1), w, 1, z + 0.5, '#4a4854'); };
    const gun = (x, y, z) => { b.box(x - 1, y - 2, 10, 9, z + 1.5, plain('#7e7e88', 0.4)); b.box(x + 1, y, 6, 6, z - 4, '#16121e'); b.ball(x + 4, y + 3, 3, 3, z + 5, '#4a4a56'); b.box(x + 3, y + 2, 2, 2, z + 5, '#0e0c14'); };
    // the keep
    b.box(88, 34, 134, 48, -14, old(3)); merlons(b, 90, 34, 134, -12, stone); b.trim(86, 34, 138, T, 3, -9); b.quoins(88, 40, 40, T); b.quoins(222, 40, 40, T, 1); for (const x of [102, 124, 178, 200]) b.win(x, 46, 7, 13, { frame: '#8a8a94', z: -14, bars: '#3a3844' }); b.win(150, 44, 10, 15, { frame: '#8a8a94', z: -14, bars: '#3a3844', arch: 1 });
    b.box(154, 2, 2, 32, -8, round('#5a4c4a')); b.fill(156, 4, 15, 16, -8, (X, Y, i, j) => tones(['#a0704e', '#b4b2b0', '#4c5a7c'][Math.min(2, Math.floor((j - i * 0.35) / 4))] || '#a0704e')[i % 5 === 4 ? 0 : i % 5 === 0 ? 3 : 2], (i, j) => j >= i * 0.35 && j < 12 + i * 0.35);   // the flag hangs slack
    // the curtain wall, leaning back as it climbs
    b.box(44, 78, 222, 78, 0, old(8, 0.46)); merlons(b, 64, 78, 186, 2, stone); b.trim(44, 78, 222, T, 3, 4); b.box(44, 106, 222, 2, 2, plain(T, 0.4)); for (const x of [70, 94, 208, 232]) { gun(x, 88, 0); grate(x + 1, 118, 7, 8, 0); }
    // corner bastions
    for (const [x, s] of [[4, 5], [250, 14]]) { b.fill(x, 58, 56, 94, 9, old(s, 0.5), (i, j) => i >= (94 - j) * 0.06 && i < 56 - (94 - j) * 0.06); merlons(b, x + 7, 58, 46, 11, stone); b.trim(x + 3, 58, 50, T, 3, 13); b.box(x + 2, 90, 52, 3, 11, plain(T, 0.45)); b.quoins(x + 3, 96, 48, '#9a9aa4'); b.quoins(x + 53, 96, 48, '#9a9aa4', 1); gun(x + 11, 72, 9); gun(x + 36, 72, 9); grate(x + 23, 108, 9, 12, 9); }
    for (const x of [6, 286]) { b.box(x, 34, 18, 26, 14, stone); b.box(x + 6, 41, 6, 9, 8, '#16121e'); b.trim(x - 1, 32, 20, T, 3, 17); b.ball(x + 9, 32, 9, 9, 15, '#74747e', true); b.box(x + 8, 20, 2, 4, 16, '#5a5a64'); }
    // the gate: thick stone, closed doors
    b.box(126, 92, 58, 56, 6, ashlar('#92929c', 11, 7)); b.trim(123, 90, 64, T, 4, 10); b.box(143, 97, 24, 8, 8, plain('#7c7c86', 0.5)); b.box(145, 99, 20, 4, 6, plain('#8e8e98', 0.4)); b.door(138, 110, 34, 38, { frame: '#a6a6ae', col: '#5a4238', z: 6, d: 5 }); for (const y of [126, 138]) b.box(138, y, 34, 2, 5, '#33303c');
    // rain has streaked it for years
    for (let k = 0; k < 70; k++) { const x = 6 + Math.floor(hash(k, 1, 9) * 298), y0 = x < 60 || x > 250 ? 62 : 82, n = 8 + hash(k, 2, 9) * 30; if (x > 120 && x < 190) continue; for (let j = 0; j < n; j++) { const y = Math.round(y0 + j); if (hash(k, j, 3) < 0.75 - j / n * 0.4) b.box(x, y, 1, 1, x < 60 || x > 250 ? 9 : 0, '#6e6e7a'); } }
    // black rock under it all
    b.fill(1, 138, 308, 19, 16, rubble('#4e4c5a', 10), (i, j) => j > 4 + (noise(i, 1, 14, 5) - 0.3) * 13 && (i < 122 || i > 186)); b.steps(132, 147, 46, 4, '#8a8a94'); b.box(124, 155, 62, 2, 18, plain('#7a7a84', 0.4));
  }),
  // ---------------------------------------------------------- Palmares
  c13_palisade: stakes(1), b_stakes2: stakes(2), b_stakes3: stakes(3),
  c13_hut: hut({ wall: mud('#a8704a', 4, 0.3), roof: PALM, posts: 4, way: { leaf: 'mat' }, thatch: { seed: 3, green: 1 }, more: (b, F, t) => { cobs(b, 16, t + 7, 4); pot(b, 20, F, 5, CLAY); }, after: b => b.leaf(60, 30, 9, 6) }),
  b_hutp2: hut({ low: 1, wall: wood('#94683f', 5), roof: '#98904c', foot: plain('#7a5238', 0.5), way: { leaf: 'cloth', cols: ['#c8b890', '#7a4a3a'] }, thatch: { peak: 0.42, seed: 5, green: 1 }, more: (b, F, t) => { slit(b, 18, t + 11, 9, 8, '#7a5236'); logs(b, 55, F, 4, 3); b.box(60, t + 8, 1, 14, 3, '#c8a070'); b.box(57, t + 8, 7, 3, 4, '#5a5a66'); } }),
  b_hutp3: hut({ wall: mud('#b88058', 9, 0.2), roof: '#b4a258', way: { leaf: 'mat', a: '#c8a860', c: '#6a7a44' }, thatch: { peak: 0.4, cone: 1, seed: 7, green: 1 }, posts: 2, more: (b, F, t) => { slit(b, 58, t + 10, 8, 8, '#946040'); for (let i = 0; i < 3; i++) { b.box(17 + i * 6, t + 7, 1, 5, 3, '#6a4a2c'); b.ball(17.5 + i * 6, t + 15, 2.5, 3.5, 4, '#b8984c'); } mortar(b, 58, F); } }),
  b_hutp4: hut({ wall: wattle, roof: PALM, posts: 5, way: { leaf: 'board' }, thatch: { seed: 10, green: 1, peak: 0.28 }, more: (b, F, t) => { b.fill(12, t, 22, F - t, 1, mud('#a8704a', 6, 0.05), (i, j) => j > 12 + noise(i, 3, 6, 2) * 12); b.fill(50, t, 22, F - t, 1, mud('#a8704a', 6, 0.05), (i, j) => j > 4 + noise(i, 9, 6, 2) * 14); basket(b, 14, F, 12, 7, '#b88c4c', '#d8a848'); pot(b, 66, F, 4, '#8a4a34'); } }),   // walls still being filled with mud
  b_hutp5: hut({ low: 1, wall: mud('#9c6644', 13, 0.26), roof: '#a08e4c', top: 45, way: { leaf: 'cloth', cols: ['#a8503a', '#d8c08c'] }, thatch: { seed: 13, green: 1, peak: 0.2 }, more: (b, F, t) => { cobs(b, 57, t + 8, 4, '#c8683c'); slit(b, 17, t + 9, 9, 7, '#7a5236'); }, after: (b, F) => { for (const x of [4, 24, 57, 77]) poleV(b, x, 38, F - 38, 7, '#7a5236'); poleH(b, 57, F - 12, 23, 8, '#a07850', 2); poleH(b, 4, F - 12, 23, 8, '#a07850', 2); } }),
  b_hutp6: hut({ low: 1, wall: weave('#b8a060', '#7e6a3c', 1, 14), roof: '#aca05c', posts: 3, way: { leaf: 'mat' }, thatch: { seed: 16, green: 1, peak: 0.33 }, more: (b, F, t) => { pot(b, 19, F, 4, '#8a4a34'); pot(b, 28, F, 3); basket(b, 58, F, 12, 8, '#a88448', '#8a5a38'); cobs(b, 54, t + 7, 3); } }),
  c13_watch: make(50, 96, b => {
    const F = 93; for (const [x, z] of [[13, -9], [33, -9]]) poleV(b, x, 40, F - 46, z, '#5a3c2c'); for (const x of [6, 39]) { poleV(b, x, 18, F - 18, 4, POST, 5); b.box(x - 1, F - 4, 7, 4, 6, plain('#7e6a5c', 0.5)); }
    for (const [y, s] of [[50, 1], [70, 0]]) for (let i = 0; i < 30; i++) b.box(10 + i, y + Math.round((s ? i : 30 - i) * 0.5), 2, 3, 1, tones('#7a5236')[i % 7 === 6 ? 0 : 3]); for (const y of [48, 68]) { poleH(b, 4, y, 42, 5, '#8a6040'); for (const x of [6, 40]) { b.box(x, y - 1, 2, 5, 8, '#d0b078'); } }
    b.box(8, 20, 34, 22, -10, dark); b.box(2, 41, 46, 4, 9, wood('#b08050', 7, false)); for (let i = 0; i < 9; i++) if (i < 4 || i > 4) b.fill(3 + i * 5, 29 + i % 2, 4, 12, 8, round(['#94683f', '#805636'][i % 2]), (u, v) => v > Math.abs(u - 1.5) * 1.2 - 1); poleH(b, 2, 34, 46, 9.5, '#a87c50', 2);
    ladder(b, 19, 32, 12, F - 32, 12); thatch(b, 0, 6, 50, 19, PALM, { cone: 1, peak: 0.42, course: 6, seed: 6, green: 1, z: 13 });
  }),
};

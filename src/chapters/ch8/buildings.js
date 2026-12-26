// Every building of chapter 8, drawn with src/core/facade.js. Each people has its own way of building:
//   the marsh: walls of tied reeds under shaggy straw
//   Tula: warm stone with red bands and carved jaguars and eagles
//   Tenochtitlan: white lime plaster, flat roofs with gardens, bands of red and blue, stepped platforms
//   the Andes: stones cut to fit without mortar, doors and niches wider at the foot, thick straw roofs
import { build as raw, ashlar, plaster, inca, rubble, wood, plain, round, tones } from '../../core/facade.js';
import { hash, noise, step, rgb } from '../../core/land.js';

// a colour may also be given as [r, g, b]
const build = (p, f) => raw(p, b => { const fill = b.fill; b.fill = (x, y, w, h, z, m, on, glow) => fill(x, y, w, h, z, Array.isArray(m) ? () => m : m, on, glow); f(b); });
const make = (w, h, f) => [w, h, p => { p.cast(4, h - 3, w - 12, 4); build(p, f); }];
const RED = '#b8402e', BLUE = '#2f6fa8', TURQ = '#2f9c94', GOLD = '#e0ac40', CREAM = '#f2e8d2', LIME = '#efe6d2', STONE = '#cfc0a4', DARK = '#3a2430', CEDAR = '#8a5434', REED = '#c0a05c', STRAW = '#c69c50', JADE = '#3aa57a', ORANGE = '#e08a34';

// ---------------------------------------------------------------- shared parts
const PIT = [[26, 18, 36], [38, 28, 48], [56, 42, 60]];
const pit = (x, y, i, j, w, h) => step(PIT, j / h * 0.9 + hash(x, y, 1) * 0.15, x, y);
// a room lit by a fire on the floor
const GLOW = ['#2c1a28', '#4a2830', '#7a4230', '#b06c34', '#e09c48', '#f4c468'].map(rgb), lit = (x, y, i, j, w, h) => step(GLOW, 1.02 - Math.hypot((i + 0.5 - w / 2) / w * 0.9, (j - h * 0.86) / h * (j < h * 0.86 ? 0.95 : 1.8)) * 1.15 + (hash(x, y, 1) - 0.5) * 0.08, x, y);
// lime plaster over red volcanic stone, a little of it worn off near the ground
const lime = (hex, seed = 1, worn = 0.13) => plaster(hex, { seed, worn, under: rubble('#a8644e', 5) });
// a small picture from rows of letters. dot is left clear
const stamp = (b, x, y, rows, pal, z) => rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) { const c = pal[r[i]]; if (c) b.box(x + i, y + j, 1, 1, z, c); } });
const FRET = ['#######..', '#.....#..', '#.###.#..', '#.#...#..', '#.#####..', '#........'];
// painted bands: fret, disc, step, bars, zig
const band = (bg, fg, kind) => { const B = tones(bg), T = tones(fg); return (x, y, i, j, w, h) => {
  let on = false; const m = Math.floor((w % 9) / 2), a = i - m;
  if (kind === 'fret') on = a >= 0 && a < Math.floor(w / 9) * 9 && j < 6 && FRET[j][a % 9] === '#';
  else if (kind === 'disc') { const d = Math.hypot((i % 8) - 3.5, j - h / 2 + 0.5); on = d < 2.9 && d > 0.9; }
  else if (kind === 'step') { const u = Math.abs((i % 10) - 4.5); on = j >= Math.floor(u) && u < 5; }
  else if (kind === 'bars') on = i % 6 < 3; else if (kind === 'zig') on = Math.abs((i % 8) - 3.5) + 0.5 > j && Math.abs((i % 8) - 3.5) - 2 < j;
  return step(on ? T : B, 0.55 + (hash(x, y, 4) - 0.5) * 0.3, x, y);
}; };
const strip = (b, x, y, w, h, z, bg, fg, kind) => { b.box(x, y, w, h, z, band(bg, fg, kind)); b.box(x, y - 1, w, 1, z + 1, plain(bg, 0.85)); b.box(x, y + h, w, 1, z + 1, plain(bg, 0.25)); };
// teeth along the edge of a flat roof
const TEETH = { step: ['..#..', '.###.', '#####'], shell: ['.##.', '####', '#..#', '####'], tau: ['###', '.#.', '###'], leafy: ['.#.', '###', '.#.'] };
const crest = (b, x, y, w, kind, hex, z, gap = 2) => { const T = TEETH[kind], tw = T[0].length + gap, n = Math.floor((w + gap) / tw), o = Math.floor((w + gap - n * tw) / 2); for (let k = 0; k < n; k++) b.fill(x + o + k * tw, y, T[0].length, T.length, z, plain(hex, 0.7), (i, j) => T[j][i] === '#'); };
// the lip of a flat roof
const parapet = (b, x, y, w, hex, z = 5, h = 4) => { b.box(x, y, w, h, z, plain(hex, 0.7)); b.box(x + 1, y + h, w - 2, 1, z - 2, plain(hex, 0.25)); };
const beams = (b, x, y, w, gap = 7, hex = CEDAR) => { for (let i = 3; i < w - 3; i += gap) { b.box(x + i, y, 3, 3, 5, round(hex)); } };
// a way in: stone posts, a cedar lintel, dark inside and a cloth tied to one side
const way = (b, cx, F, w, h, o = {}) => {
  const x = Math.round(cx - w / 2), f = o.frame || STONE, z = o.z || 0, t = o.t ?? 3, c = o.cloth;
  b.box(x - t, F - h - t, w + t * 2, h + t, z + 2, ashlar(f, 9, 6)); b.box(x - t - 1, F - h - t - 2, w + t * 2 + 2, 3, z + 3.5, o.lintel ? wood(o.lintel, 9) : plain(f, 0.75));
  b.box(x, F - h, w, h, z - 5, o.lit ? lit : pit, o.lit);
  if (c) { b.fill(x, F - h, w, h - 2, z - 1.5, (X, Y, i, j) => { const s = Math.floor(j / 3) % c.length; return tones(c[s])[i % 3 === 0 ? 1 : i % 3 === 1 ? 3 : 2]; }, (i, j) => o.full ? j < h * 0.42 : i < w * 0.42 - (j > h * 0.4 && j < h * 0.62 ? 1.5 : 0) || j < 2); }
  b.box(x - t - 1, F, w + t * 2 + 2, 2, z + 4, plain(f, 0.75));
};
// a small square window
const slot = (b, x, y, w, h, o = {}) => { const z = o.z || 0; b.box(x - 1, y - 2, w + 2, h + 3, z + 1.5, plain(o.frame || STONE, 0.6)); b.box(x, y, w, h, z - 4, o.lit ? lit : pit, o.lit); if (o.bars) for (let i = 1; i < w; i += 2) b.box(x + i, y, 1, h, z - 1, plain(o.bars, 0.6)); b.box(x - 2, y + h, w + 4, 2, z + 3, plain(o.frame || STONE, 0.75)); };
// flowers strung along a wall
const garland = (b, x, y, w, sag = 4, z = 3, n = 1) => { for (let k = 0; k < n; k++) for (let i = 0; i < w / n; i++) { const X = x + k * w / n + i, dy = Math.sin(i / (w / n) * Math.PI) * sag; b.box(X, y + dy, 1, 2, z, i % 2 ? '#4a8a3e' : '#38703a'); if (i % 3 === 1) b.box(X, y + dy + 1, 2, 2, z + 1, [ORANGE, '#f0d050', '#e0506a'][(i / 3 | 0) % 3]); } };
const bloomSet = [ORANGE, '#e0506a', '#f0d050', null];
// a garden along a flat roof
const garden = (b, x, y, w, seed = 1, z = -2) => { for (let i = 0; i < w - 5; i += 6) { const h = 6 + hash(i, seed, 2) * 5; b.leaf(x + i, y - h + 3, 10, h, bloomSet[Math.floor(hash(i, seed, 5) * 4)], seed + i); } };
const jar = (b, x, y, s = 1, hex = '#b8623f', mark) => { const w = 6 + s * 2, h = 7 + s * 2; b.fill(x, y - h, w, h, 6, round(hex), (i, j) => j < 2 ? i > 1 && i < w - 2 : j === 2 ? i > 2 && i < w - 3 : Math.abs(i + 0.5 - w / 2) < w / 2 - Math.max(0, 1.6 - Math.abs(j - 3) * 0.8) * (j < 5 ? 1 : 0) - (j > h - 3 ? 1.2 : 0)); b.box(x + 3, y - h, w - 6 + 1, 1, 5, '#2a1a24'); if (mark) b.box(x + 1, y - h + 5, w - 2, 1, 6, mark); };
const basket = (b, x, y, w, h, full, hex = REED) => { b.fill(x, y - h, w, h, 6, (X, Y, i, j) => tones(hex)[(i + (j >> 1) * 2) % 4 < 2 ? 3 : 1], (i, j) => i >= j * 0.3 - 0.5 && i < w - j * 0.3 + 0.5); if (full) b.fill(x + 1, y - h - 2, w - 2, 3, 6, (X, Y) => step(tones(full), 0.2 + hash(X, Y, 3) * 0.8, X, Y), (i, j) => j > 0 || (i > 1 && i < w - 4)); };
const mat = (hex = REED) => (x, y, i, j) => tones(hex)[((i >> 1) + (j >> 1)) % 2 ? 3 : 1];
const ladder = (b, x, y, h, hex = '#9a6c40') => { for (const u of [0, 6]) b.box(x + u, y, 2, h, 6, round(hex)); for (let j = 3; j < h - 1; j += 5) b.box(x + 1, y + j, 6, 1, 7, plain(hex, 0.8)); };
const stair = (b, x, y, w, h, z, hex, runner) => b.box(x, y, w, h, z, (X, Y, i, j) => { const r = j % 4, k = runner && i > w * 0.3 && i < w * 0.7; const t = tones(k ? runner : hex); return r === 3 ? t[0] : step(t, (r === 0 ? 0.98 : 0.5) - Math.abs(i / w - 0.4) * 0.24 + (hash(i >> 2, j >> 2, 6) - 0.5) * 0.16, X, Y); });
// a stone serpent head at the foot of a stair, looking out
const serpent = (b, cx, y, hex, z = 24) => { const x = cx - 5; for (let i = 0; i < 5; i++) b.box(x + i * 2, y - 2 - (i === 2 ? 1 : 0), 2, 4, z - 1, i % 2 ? RED : '#e8dcc0'); b.fill(x, y, 10, 9, z, round(hex), (i, j) => j > 0 || (i > 0 && i < 9)); for (const e of [1, 7]) { b.box(x + e, y + 2, 2, 2, z + 1, '#f8f0d8'); b.box(x + e + (e > 4 ? 0 : 1), y + 3, 1, 1, z + 1, '#2a1a24'); } b.box(x + 1, y + 6, 8, 2, z - 3, '#6a2428'); for (const e of [1, 4, 5, 8]) b.box(x + e, y + 6, 1, 1 + (e % 4 === 1 || e === 8 ? 1 : 0), z, '#f8f0d8'); b.box(x - 1, y + 9, 12, 2, z + 1, plain(hex, 0.6)); };
const JAG = ['..##.......##...', '.#yo#.....#oy#..', '.#yoo#####ooy#..', '..#yyyyyyyyy#...', '.#ykyyykyyyky#..', '#yyyyyyyyyyyyy#.', '#yk##yyyy##kyy#.', '#yy#w#yy#w#yyy#.', '#yyyyynnyyyyky#.', '.#ykywnnwyyyy#..', '.#yywwwwwwyky#..', '..#yrrrrrryy#...', '..#ywrrrrwy#....', '...#yyyyyy#.....', '....######......'];
const EAG = ['.....#g#g#g#....', '....#gwgwgwg#...', '...#nnnnnnnng#..', '..#nnmnnnnnnwg#.', '.#nnnnnnnnmnnwg#', '.#nww##nnnnnnng#', '##nw#k#nnmnnnnw#', '#aann#nnnnnnnng#', '#aaaannnnnnmnnn#', '#aaaaannnnnnnng#', '#aa##annnmnnnn#.', '#a#..#nnnnnnnng#', '.#...#nnnnmnnn#.', '....#nmnnnnnnng#', '....###########.'];
const beasts = { '#': '#3a2028', y: '#e8b040', o: '#c0703a', k: '#4a2c24', w: '#f8f0dc', n: '#8a5c38', r: '#c23a34', g: '#2f8f6a', m: '#b08050', a: '#f0b838' };
const carved = hex => ({ '#': tones(hex)[0], y: '#d0a050', o: tones(hex)[1], k: tones(hex)[0], w: tones(hex)[4], n: '#9a6c4c', r: '#a8402e', g: tones(hex)[1], m: tones(hex)[2], a: '#d0a050' });

// a stepped platform: walls lean in, each step has a lip and a painted band. tiers: [x, y, w, h]
const tiers = (b, list, m, lip, bands, top = 9, slope = 3) => list.forEach(([x, y, w, h], k) => { const z = top - k * 5, on = (i, j) => { const e = (1 - j / h) * slope; return i >= e && i < w - e; }; b.fill(x, y, w, h, z, m, on); const q = bands[k % bands.length]; if (q) { b.fill(x + slope, y + 6, w - slope * 2, 6, z + 1, band(...q)); } b.box(x + 1, y, w - 2, 4, z + 2.5, plain(lip, 0.72)); b.box(x + 2, y + 4, w - 4, 1, z + 1, plain(lip, 0.25)); b.box(x, y + h - 2, w, 2, z + 1.5, plain(lip, 0.5)); });

// ---------------------------------------------------------------- straw and reeds
// thick straw laid in courses, each with a ragged lower edge
const straw = (hex, c = 8) => (x, y, i, j, w, h) => { const t = tones(hex), v = j + Math.floor(hash(i >> 1, 1, 3) * 4) + Math.floor(noise(i, 2, 17, 5) * 5), r = Math.floor(v / c), d = v % c; return step(t, 0.6 + (hash(i, r, 5) - 0.5) * 0.44 + (noise(i, j, 14, 8) - 0.5) * 0.3 - (d === c - 1 ? 0.5 : d === c - 2 ? 0.22 : d < 2 ? -0.16 : 0) - (i / w - 0.4) * 0.22, x, y); };
// o.peak: how far the ends lean in. o.round: a humped roof
const thatch = (b, x, y, w, h, hex, o = {}) => {
  const k = o.peak ?? 0.16, z = o.z ?? 6, inset = j => { const u = j / (h - 1); return Math.round((o.round ? 1 - Math.sqrt(1 - (1 - u) ** 2) : 1 - u) * w * k); };
  b.fill(x, y, w, h, z, straw(hex, o.c), (i, j) => { const e = inset(j); if (i < e + (hash(j >> 1, i < w / 2 ? 1 : 2, 4) > 0.6 ? 1 : 0) || i >= w - e) return false; if (j > h - 5 && j > h - 4 + hash(i >> 1, 7, 2) * 4) return false; return j / h * 4; });
  if (o.ropes) for (let r = 1; r <= o.ropes; r++) { const j = Math.round(h * r / (o.ropes + 1)); for (let i = inset(j); i < w - inset(j); i++) if (i % 9 < 8) b.box(x + i, y + j + (i % 9 > 6 ? 1 : 0), 1, 1, z + 0.6 + j / h * 4, tones(hex)[0]); }
  const e = inset(0); if (o.ridge !== false) { b.box(x + e - 2, y - 2, w - e * 2 + 4, 5, z + 4, (X, Y, i, j) => step(tones(hex), 0.85 - j * 0.14 + (hash(i, j, 3) - 0.5) * 0.3, X, Y)); for (let i = 4; i < w - e * 2; i += 8) { b.box(x + e + i, y - 2, 1, 5, z + 5, '#6a4628'); b.box(x + e + i + 1, y - 1, 1, 4, z + 5, '#8a6038'); } }
};
const reedWall = hex => (x, y, i, j) => { if (j % 9 === 4) return tones('#7a5230')[i % 3 ? 2 : 3]; const t = tones(hex); return i % 3 === 2 ? t[0] : step(t, 0.36 + hash(Math.floor(i / 3), 1, 6) * 0.36 + (i % 3 === 0 ? 0.2 : 0) + (noise(i * 5, j, 7, 3) - 0.5) * 0.24, x, y); };
// a reed hut of the marsh. o.more draws what stands about it
const hut = o => make(50, o.h || 50, b => { const F = b.H - 3, wt = F - 22; b.box(7, wt, 36, 22, 0, reedWall(o.wall)); for (const x of [6, 41]) b.box(x, wt, 3, 22, 3, round('#7a5232')); for (const x of [17, 30]) b.box(x, wt, 2, 22, 2.5, round('#6a4630')); b.box(19, F - 15, 11, 15, -5, o.lit ? lit : pit, o.lit); b.box(18, F - 17, 13, 2, 3, round('#8a6038', false)); if (o.flap) b.fill(19, F - 15, 6, 14, -1, mat(o.flap), (i, j) => i < 6 - j * 0.12); b.box(6, F - 1, 38, 2, 1.5, plain('#6e5a40', 0.4)); if (o.roof) o.roof(b, F); else thatch(b, 1, 5, 48, wt + 4 - 5 + 3, o.straw, o.shape); o.more(b, F, wt); });

// ---------------------------------------------------------------- houses of the city wards
const casa = o => make(50, o.h || 52, b => {
  const F = b.H - 3, top = o.top || 19; b.box(5, top, 40, F - top, 0, lime(o.wall, o.seed, o.worn)); b.box(4, F - 6, 42, 6, 1.5, o.base || plain(RED, 0.5));
  garden(b, 6, top - 4, o.gw || 38, o.seed); if (o.up) o.up(b, top); parapet(b, 3, top - 4, 44, o.lip || LIME); if (o.band) strip(b, 5, top + 3, 40, 5, 1, ...o.band); if (o.beams) beams(b, 5, top + 2, 40);
  way(b, 25, F, 10, 17, { cloth: o.cloth, lintel: CEDAR, lit: o.lit, full: o.full }); o.more(b, F, top);
});

// ---------------------------------------------------------------- market stalls: a mat or cloth on four poles
const stall = o => make(52, 46, b => {
  const F = 43, t = tones(o.a), u = tones(o.b || o.a); b.box(6, 14, 40, 18, -14, (x, y, i, j) => step(tones(o.back || '#6a4a3a'), 0.2 + (i % 5 === 0 ? 0.2 : 0) + j / 30, x, y));   // shade at the back
  for (const x of [5, 44]) b.box(x, 8, 3, F - 8, 5, round(CEDAR)); if (o.hang) o.hang(b);
  b.box(3, 29, 46, 3, 7, wood('#b07c4a', 9, false)); b.box(4, 32, 44, F - 33, 2, o.front || mat('#b08c50')); b.box(4, F - 2, 44, 2, 4, plain('#8a6440', 0.5)); o.goods(b, 29, F);
  b.fill(1, 3, 50, 13, 6, (x, y, i, j) => { const k = o.kind === 'mat' ? ((i >> 1) + (j >> 1)) % 2 : o.kind === 'check' ? (Math.floor(i / 5) + Math.floor(j / 4)) % 2 : o.kind === 'zig' ? Math.floor((j + Math.abs(i % 10 - 5)) / 3) % 2 : Math.floor(i / 5) % 2; return step(k ? t : u, 0.72 - Math.abs(j / 13 - 0.25) * 0.5 + (hash(i, j, 2) - 0.5) * 0.12, x, y); }, (i, j) => { const e = Math.max(0, 3 - j); return i >= e && i < 50 - e && (j < 10 || j < 10 + (o.kind === 'mat' ? hash(i, 1, 4) * 3 : [0, 2, 3, 2, 0][i % 5])) ? j * 0.1 : false; });
  b.box(3, 2, 44, 2, 8, round('#a8743f', false)); for (const x of [4, 45]) b.box(x, 0, 2, 5, 8, round(CEDAR));
});
const heap = (b, x, y, r, hex, dots) => b.fill(x - r, y - r, r * 2, r, 9, (X, Y, i, j) => step(tones(dots && hash(X >> 1, Y >> 1, 5) > 0.7 ? dots : hex), 0.25 + hash(X, Y, 3) * 0.5 + (i < r ? 0.2 : 0), X, Y), (i, j) => Math.hypot((i + 0.5 - r) / r, (r - j) / r) < 1.02);
const folded = (b, x, y, cols, w = 9) => cols.forEach((c, k) => { b.box(x + (k % 2), y - 3 - k * 3, w, 3, 9, (X, Y, i, j) => tones(c)[j === 2 ? 0 : i % 4 === 1 ? 4 : 3]); });

// ---------------------------------------------------------------- the Andes
const trap = (b, cx, y, w, h, z, m, lean = 3, glow) => b.fill(cx - w / 2 - lean, y, w + lean * 2, h, z, m, (i, j) => Math.abs(i + 0.5 - w / 2 - lean) < w / 2 - 0.5 + j / h * lean, glow);
const gate = (b, cx, F, w, h, hex, o = {}) => { const z = o.z || 0; trap(b, cx, F - h - 4, w + 9, h + 4, z + 2.5, inca(hex)); trap(b, cx, F - h, w + 3, h, z + 0.5, plain(hex, 0.25)); trap(b, cx, F - h + 1, w, h - 1, z - 6, o.lit ? lit : pit, 3, o.lit); b.box(cx - w / 2 - 6, F - h - 5, w + 12, 5, z + 5, plain(hex, 0.78)); const c = o.cloth; if (c) trap(b, cx, F - h + 1, w, Math.round(h * 0.34), z - 2, (x, y, i, j) => (i % 7 === 0 ? tones(c[0])[1] : tones(c[Math.floor(j / 2) % c.length])[2 + (i & 1)]), 1); b.box(cx - w / 2 - 6, F, w + 12, 2, z + 5, plain(hex, 0.75)); };
const niche = (b, cx, y, w, h, hex, thing, z = 0) => { trap(b, cx, y - 2, w + 4, h + 3, z + 1.5, plain(hex, 0.68), 2); trap(b, cx, y, w, h, z - 4, pit, 2); b.box(cx - w / 2 - 4, y + h, w + 8, 2, z + 3, plain(hex, 0.8)); if (thing) { b.box(cx - 2, y + h - 5, 4, 5, z + 1, round(thing)); b.box(cx - 1, y + h - 6, 2, 1, z + 1, plain(thing, 0.8)); } };
const inn = o => make(o.w, o.h, b => {   // one hall of fitted stone under straw. o.wt: height of the wall
  const F = o.h - 3, W = o.w, wt = F - o.wt, S = o.stone; b.box(6, wt - 4, W - 12, F - wt + 4, 0, (o.cut || inca)(S)); for (const x of [4, W - 11]) b.fill(x, wt, 7, F - wt, 2.5, inca(o.edge || S), (i, j) => x < 9 ? i >= 2 - j / 9 : i < 5 + j / 9);
  if (o.pre) o.pre(b, F, wt); gate(b, W / 2, F, o.dw || 11, o.dh || o.wt - 5, o.edge || S, { cloth: o.cloth, lit: o.lit }); for (let i = 8; i < W - 8; i += 7) b.box(i, wt - 1, 3, 3, 6, round('#7a5438')); thatch(b, 1, o.ry ?? 4, W - 2, wt + 2 - (o.ry ?? 4), o.straw, o.shape); if (o.more) o.more(b, F, wt);
});
const vent = (b, x, y, hex) => { b.box(x - 4, y, 9, 5, 14, straw(hex)); b.box(x - 2, y + 2, 5, 3, 9, '#2a1a24'); b.box(x - 5, y - 1, 11, 2, 16, plain(hex, 0.9)); };   // where the hearth smoke gets out
const cords = (b, x, y, n = 7) => { b.box(x, y, n * 2 + 2, 2, 5, round(CEDAR, false)); for (let i = 0; i < n; i++) { const c = [RED, GOLD, CREAM, BLUE, JADE, '#8a5a3a'][i % 6], h = 9 + hash(i, 3, 4) * 6; b.box(x + 1 + i * 2, y + 2, 1, h, 4, c); for (let k = 0; k < 2; k++) b.box(x + 1 + i * 2, y + 4 + hash(i, k, 6) * (h - 4), 1, 1, 5, DARK); } };

export const BUILDINGS = {
  // ---------------------------------------------------------- the marsh, 1325
  c8_reedhut: hut({ wall: '#b89c58', straw: '#b8934e', shape: { peak: 0.3, round: 1, ropes: 2 }, flap: '#a88848', more: (b, F, t) => { jar(b, 0, F, 0); basket(b, 38, F, 11, 6, '#8a9ab0'); for (let i = 0; i < 4; i++) { b.box(32 + i * 3, t + 6, 1, 2, 3, '#6a4630'); b.box(31 + i * 3, t + 8, 2, 6, 4, round(i % 2 ? '#9aa8b0' : '#b8b8a4')); } b.box(31, t + 5, 12, 1, 4, plain('#6a4630', 0.7)); } }),   // fish hung to dry
  b_hut2: hut({ h: 52, wall: '#a8a05c', straw: '#c8a65a', shape: { peak: 0.36 }, lit: 1, more: (b, F, t) => { for (let i = 0; i < 9; i++) b.box(37 + i, F - 22 + (i * 7) % 5, 1, 22 - (i * 7) % 5, 6, i % 2 ? '#8a9a4c' : '#a8ac60'); b.box(36, F - 10, 11, 2, 7, plain('#7a5232', 0.7)); basket(b, 2, F, 12, 6, '#7a5a3a'); b.fill(9, t + 6, 8, 10, 4, (x, y, i, j) => (i + j) % 3 && (i - j + 12) % 3 ? null : tones('#d8c8a0')[2]); } }),   // a net on the wall, cut reeds
  b_hut3: hut({ h: 50, wall: '#c0a266', straw: '#a88a4c', shape: { peak: 0.24, ropes: 1 }, flap: '#c0a060', more: (b, F, t) => { b.fill(1, F - 20, 5, 20, 7, round('#8a5a36'), (i, j) => j > 1 || (i > 0 && i < 4)); b.box(2, F - 32, 2, 12, 7, round('#8a5a36')); jar(b, 34, F, 1, '#a8563a', '#f0e0c0'); jar(b, 42, F, 0, '#8a6a4a'); b.leaf(33, t + 1, 9, 10, '#d8503a', 4); } }),   // a paddle, peppers drying
  // ---------------------------------------------------------- Tula
  ...Object.fromEntries([['c8_toltemple', 0], ['c8_toltemple_roof', 1]].map(([k, whole]) => [k, make(212, 64, b => {
    const F = 61, S = '#c0a080', L = '#d8bc98', wall = plaster('#d2b490', { seed: 6, worn: 0.22, under: ashlar('#a8765c', 11, 6) });
    tiers(b, [[1, 48, 210, 13], [9, 36, 194, 14]], ashlar(S, 13, 5), L, [[RED, L, 'step'], null], 9, 2);
    b.box(20, 16, 172, 22, 0, wall); for (const x of [18, 186]) b.box(x, 14, 8, 24, 3, ashlar(S, 8, 6));
    strip(b, 27, 18, 158, 5, 1, '#9a3a2a', '#e0c08c', 'zig');
    for (let k = 0; k < 6; k++) { const x = [30, 49, 68, 125, 144, 163][k]; b.box(x, 23, 19, 14, 1.5, plain(k % 2 ? '#b0503a' : '#c08c50', 0.45)); b.box(x, 22, 19, 1, 3, plain(L, 0.8)); b.box(x, 23, 1, 14, 3, plain(L, 0.6)); stamp(b, x + 2, 23, (k % 2 ? EAG : JAG).filter((_, j) => j !== 13), carved('#a8785a'), 3); }
    for (const x of [90, 117]) { b.box(x, 16, 5, 22, 6, round('#a8604a')); b.box(x - 1, 30, 7, 8, 7, plain('#8a9a80', 0.55)); b.box(x, 32, 2, 2, 8, CREAM); b.box(x + 3, 32, 2, 2, 8, CREAM); b.box(x, 36, 5, 1, 8, '#6a2a2a'); }   // serpent columns
    b.box(95, 16, 22, 22, -6, pit); b.box(88, 14, 36, 3, 8, plain(L, 0.7));
    stair(b, 84, 38, 44, 23, 16, L); for (const x of [79, 128]) { b.box(x, 36, 5, 25, 20, ashlar('#c8a484', 6, 6)); b.box(x - 1, 36, 7, 3, 22, plain(RED, 0.6)); }
    if (whole) { b.box(12, 4, 188, 10, 12, band('#9a3a2a', '#e8c890', 'fret')); b.box(10, 2, 192, 3, 14, plain(L, 0.75)); b.box(10, 13, 192, 3, 14, plain(L, 0.6)); crest(b, 12, 0, 188, 'tau', '#e0c8a0', 11, 5); beams(b, 14, 16, 184, 8, '#8a5a3c'); }
    else { for (const [x, y, w, a] of [[24, 11, 34, 0.1], [62, 12, 22, -0.18], [132, 9, 26, 0.2], [166, 13, 26, -0.12]]) b.fill(x, y - 5, w, 12, 11, (X, Y, i) => i % 6 === 5 ? tones('#8a5a3c')[0] : step(tones(i % 12 < 6 ? '#a8745a' : '#b89070'), 0.4 + hash(i, Y, 3) * 0.4, X, Y), (i, j) => j >= 5 + i * a && j < 9 + i * a + hash(i >> 2, 1, 3) * 2); for (let i = 0; i < 26; i++) { const x = 18 + hash(i, 3, 8) * 172, y = i % 3 ? 35 + hash(i, 4, 8) * 3 : 46; if (x > 76 && x < 132) continue; b.box(x, y, 4 + hash(i, 5, 8) * 4, 3, 13, plain(i % 2 ? '#b08a6c' : '#a0523c', 0.55)); } b.box(60, 3, 3, 13, 10, round('#7a4c30')); b.box(150, 2, 3, 14, 10, round('#7a4c30')); b.leaf(176, 30, 12, 7, null, 4); }
  })])),
  c8_porchroof: [168, 14, p => build(p, b => { b.box(0, 0, 168, 3, 6, plain('#d8bc98', 0.75)); b.box(1, 3, 166, 6, 3, band('#9a3a2a', '#e8c890', 'fret')); b.box(0, 9, 168, 2, 6, plain('#d8bc98', 0.55)); for (let x = 3; x < 166; x += 8) b.box(x, 11, 4, 3, 4, round('#8a5a3c')); })],
  c8_column: [18, 52, p => { p.cast(3, 50, 10, 2); build(p, b => {   // a warrior of stone
    const S = '#b09a7c', L = '#cdb898'; b.box(3, 45, 12, 6, 4, ashlar(S, 6, 5)); for (const x of [4, 10]) { b.box(x, 34, 4, 12, 2, round(S)); b.box(x, 42, 5, 4, 4, plain(L, 0.5)); b.box(x, 37, 4, 1, 3, tones(S)[0]); }
    b.box(8, 32, 2, 12, 3.5, plain(L, 0.6)); b.fill(4, 27, 10, 8, 3, plain(S, 0.6), (i, j) => j < 7 || i % 3); b.box(4, 26, 10, 2, 5, band('#9a4a34', L, 'bars'));
    b.box(4, 13, 10, 14, 3, round(S)); b.box(1, 14, 3, 15, 4.5, round(S)); b.box(14, 14, 3, 15, 4.5, round('#a08a70')); b.box(0, 27, 3, 5, 6, plain(L, 0.5)); b.box(1, 22, 1, 10, 7, plain('#8a7860', 0.4)); b.box(15, 25, 2, 9, 6, plain(L, 0.4));
    stamp(b, 4, 15, ['l........l', 'll.l..l.ll', '.llllllll.', '..lrrrrl..', '...llll...', '....ll....'], { l: tones(L)[4], r: '#a8503a' }, 5.5);   // the butterfly on his chest
    b.box(5, 5, 8, 9, 5, round(L)); b.box(6, 8, 2, 1, 4, DARK); b.box(10, 8, 2, 1, 4, DARK); b.box(8, 8, 2, 3, 6, plain(L, 0.7)); b.box(7, 12, 4, 1, 4, DARK); for (const x of [3, 13]) b.box(x, 7, 2, 5, 6, plain('#a8503a', 0.6));
    b.box(4, 3, 10, 3, 7, band('#9a4a34', L, 'bars')); for (let i = 0; i < 5; i++) b.box(4 + i * 2, i % 2 ? 1 : 0, 2, 3 + i % 2, 6, plain(i % 2 ? L : S, 0.6));
  }); }],
  c8_socket: [18, 12, p => build(p, b => { b.box(0, 1, 18, 10, 2, ashlar('#b0967a', 6, 4)); b.box(0, 0, 18, 2, 4, plain('#d8bc98', 0.7)); b.box(3, 3, 12, 6, -3, plain('#5a4438', 0.4)); b.box(4, 7, 10, 1, -2, plain('#e0b458', 0.6)); })],
  c8_colonnade: make(52, 46, b => {
    const F = 43, S = '#c4a07c', L = '#dcc09a'; b.box(3, 12, 46, F - 12, 0, ashlar(S, 10, 6)); b.box(1, F - 6, 50, 6, 3, ashlar('#a87c62', 11, 6)); b.box(2, F - 7, 48, 2, 5, plain(L, 0.7));
    strip(b, 3, 12, 46, 5, 1.5, '#9a3a2a', '#e8c890', 'step'); b.box(1, 7, 50, 4, 6, plain(L, 0.7)); crest(b, 2, 3, 48, 'step', L, 4);
    for (const [x, c, art] of [[5, '#b05a3c', JAG], [27, '#8a9a84', EAG]]) { b.box(x - 1, 18, 21, 18, 2.5, plain(L, 0.7)); b.box(x, 19, 19, 16, -1, plain(c, 0.4)); stamp(b, x + 2, 19, art, beasts, 1); }
    b.leaf(43, F - 9, 9, 8, null, 6);
  }),
  // ---------------------------------------------------------- Tenochtitlan
  c8_templo: make(152, 164, b => {
    const F = 161, W = lime('#ece2cc', 3, 0.1), L = '#faf2e0';
    tiers(b, [[1, 136, 150, 25], [9, 112, 134, 26], [17, 88, 118, 26], [25, 64, 102, 26]], W, L, [[RED, CREAM, 'fret'], [BLUE, CREAM, 'disc'], [RED, CREAM, 'step'], [TURQ, CREAM, 'disc']]);
    for (const x of [2, 143]) b.box(x, F - 8, 7, 8, 13, ashlar(STONE, 7, 4));
    // the two shrines: rain on the left, sun on the right
    b.box(27, 60, 98, 6, 4, plain(L, 0.7));
    for (const [x, wall, wc, fg, kind, tooth, post] of [[33, '#f4eede', BLUE, '#f8f4e8', 'bars', 'shell', TURQ], [79, '#c8492f', RED, '#f6e6c4', 'disc', 'step', GOLD]]) {
      b.box(x + 2, 34, 36, 26, 0, lime(wall, x, 0.03)); b.box(x + 1, 54, 38, 6, 1.5, plain(wc, 0.5));
      b.fill(x, 9, 40, 22, 4, (X, Y, i, j, w, h) => kind === 'bars' ? step(tones(i % 8 < 4 ? wc : fg), 0.62 - i / 160, X, Y) : (() => { const a = (i + (Math.floor(j / 7) % 2) * 4) % 8 - 3.5, d = j % 7 - 3; return step(tones(Math.hypot(a, d) < 2.1 ? fg : wc), 0.62 - i / 160, X, Y); })(), (i, j) => i >= (1 - j / 22) * 3 && i < 40 - (1 - j / 22) * 3);
      b.box(x - 1, 30, 42, 3, 8, plain(L, 0.75)); b.box(x + 1, 7, 38, 3, 7, plain(L, 0.75)); crest(b, x + 2, tooth === 'shell' ? 3 : 4, 36, tooth, L, 5); strip(b, x + 3, 35, 34, 4, 1.5, wc, fg, 'zig');
      way(b, x + 20, 60, 12, 17, { frame: L, lit: 1, cloth: [wc, fg], full: 1, z: 0 }); for (const u of [5, 32]) b.box(x + u, 40, 3, 20, 5, round(post)); b.box(x + 4, 38, 5, 2, 6, plain(GOLD, 0.8)); b.box(x + 31, 38, 5, 2, 6, plain(GOLD, 0.8));
    }
    for (const [x, c] of [[42, BLUE], [89, RED]]) { stair(b, x, 64, 21, F - 64, 15, '#e4d8c0'); for (const u of [x - 6, x + 21]) { b.box(u, 70, 6, F - 70, 19, lime('#f4ead4', u, 0.05)); b.box(u + 2, 80, 2, F - 92, 20, plain(c, 0.55)); b.box(u - 1, 64, 8, 12, 21, plain(L, 0.65)); b.box(u, 66, 6, 2, 22, plain(c, 0.6)); b.box(u - 1, 75, 8, 2, 22, plain(L, 0.9)); serpent(b, u + 3, F - 11, c === BLUE ? '#6a9c94' : '#a88c70', 25); } }
    b.box(69, 70, 14, F - 70, 13, lime('#e8dcc4', 9, 0.05)); for (let k = 0; k < 3; k++) { const y = 76 + k * 20; b.fill(70, y - 1, 12, 12, 14.5, (X, Y, i, j) => { const d = Math.hypot(i - 5.5, j - 5.5), u = Math.abs(i - 5.5), v = Math.abs(j - 5.5); return step(tones(d > 4.6 ? STONE : u < 1 && v < 1 ? GOLD : u < 1 || v < 1 ? CREAM : k % 2 ? BLUE : RED), 0.55, X, Y); }, (i, j) => Math.hypot(i - 5.5, j - 5.5) < 6); }
    way(b, 76, F, 9, 17, { frame: L, t: 2, z: 13, lit: 1 });
  }),
  c8_brazier: [16, 28, p => { p.cast(3, 26, 10, 2); build(p, b => { b.fill(2, 13, 12, 13, 3, round('#a89884'), (i, j) => i >= 2 - Math.abs(j - 7) * 0.3 && i < 10 + Math.abs(j - 7) * 0.3); b.box(3, 17, 10, 4, 4, band(RED, CREAM, 'bars')); b.box(2, 24, 12, 3, 5, plain('#a89884', 0.6)); b.box(1, 11, 14, 3, 6, plain('#c8b8a0', 0.7)); b.box(3, 10, 10, 2, 1, '#5a2a24', 1);
    b.fill(3, 1, 10, 11, 7, (x, y, i, j) => { const d = Math.abs(i - 4.5) + (10 - j) * 0.35; return rgb(d < 2.2 ? '#fff0b0' : d < 3.6 ? '#ffc040' : '#f0702a'); }, (i, j) => Math.abs(i - 4.5 + Math.sin(j) * 0.8) < 0.8 + j * 0.42, 1); }); }],
  c8_palace: make(120, 100, b => {
    const F = 97, L = '#faf2e0', W = lime('#f2e9d6', 5, 0.08);
    garden(b, 28, 10, 66, 2); b.box(26, 14, 68, 26, 0, W); parapet(b, 23, 9, 74, L, 6); crest(b, 25, 5, 70, 'step', L, 5); strip(b, 26, 15, 68, 6, 1.5, TURQ, CREAM, 'fret');
    for (let k = 0; k < 5; k++) slot(b, 32 + k * 13, 26, 5, 9, { frame: L, lit: k === 1 || k === 4 }); garland(b, 27, 22, 66, 3, 3, 5);
    garden(b, 4, 38, 22, 4); garden(b, 94, 38, 22, 7); for (const x of [8, 106]) jar(b, x, 41, 0, '#b8623f', CREAM);
    b.box(9, 44, 102, F - 52, 0, W); b.box(12, 54, 96, F - 62, -9, (x, y, i, j) => step(tones('#a85a40'), 0.2 + j / 90 + (hash(x, y, 2) - 0.5) * 0.1, x, y));   // the deep red wall behind the pillars
    parapet(b, 5, 39, 110, L, 9); strip(b, 7, 45, 106, 6, 6, RED, CREAM, 'fret'); b.box(7, 52, 106, 2, 8, plain(L, 0.75));
    way(b, 60, F - 10, 16, 26, { frame: L, cloth: [TURQ, GOLD, RED, CREAM], full: 1, z: -7, lit: 1 }); for (const x of [30, 84]) slot(b, x, 62, 6, 9, { z: -8, frame: '#d8b090', lit: 1 });
    for (const x of [9, 24, 41, 72, 89, 104]) { b.box(x, 54, 7, F - 62, 4, lime('#f6eeda', x, 0.05)); b.box(x - 1, 54, 9, 3, 6, plain(L, 0.75)); b.box(x, 60, 7, 4, 5, band(TURQ, CREAM, 'bars')); b.box(x - 1, F - 14, 9, 5, 6, plain(RED, 0.5)); }
    b.box(3, F - 9, 114, 9, 11, ashlar('#d8cbb2', 14, 8)); b.box(2, F - 10, 116, 2, 13, plain(L, 0.75)); b.steps(50, F - 9, 20, 4, '#eadfc8'); for (const x of [38, 77]) jar(b, x, F - 9, 1, TURQ, GOLD);
    stamp(b, 53, 0, ['.....g.g.....', '...g.gtg.g...', '.g.gtgtgtg.g.', '.gtgtgtgtgtg.', '..gtggogggt..', '...ooooooo...', '...oroooro...'], { g: '#2f9a6a', t: '#4fc0a8', o: GOLD, r: RED }, 9);
  }),
  c8_shrine: make(52, 66, b => {
    const F = 63, L = '#faf2e0'; tiers(b, [[1, 48, 50, 15], [6, 36, 40, 14]], lime('#e8dcc4', 4, 0.12), L, [[TURQ, CREAM, 'disc'], null], 8, 2);
    b.box(11, 18, 30, 18, 0, lime('#f0e4cc', 7, 0.04)); b.fill(9, 5, 34, 11, 4, (x, y, i, j) => step(tones((i % 9 < 5) === (j % 6 < 3) ? '#c8862f' : '#e0a848'), 0.55, x, y), (i, j) => i >= (11 - j) * 0.3 && i < 34 - (11 - j) * 0.3); b.box(8, 15, 36, 3, 8, plain(L, 0.7)); crest(b, 10, 1, 32, 'step', L, 5); strip(b, 12, 19, 28, 3, 1.5, RED, CREAM, 'bars');
    way(b, 26, 36, 8, 12, { frame: L, t: 2, lit: 1 }); for (const x of [13, 36]) b.box(x, 22, 3, 14, 4, round(RED)); stair(b, 19, 36, 14, F - 36, 14, '#e8dcc6'); for (const x of [15, 33]) { b.box(x, 36, 4, F - 36, 18, plain('#f4ead4', 0.6)); b.box(x - 1, 36, 6, 4, 20, plain(RED, 0.55)); } jar(b, 3, 48, -1, '#a8563a'); b.leaf(42, 41, 9, 8, ORANGE, 5);
  }),
  c8_school: make(52, 52, b => {
    const F = 49, L = '#f6ecd6'; garden(b, 5, 13, 16, 7); garden(b, 34, 13, 14, 9); b.box(4, 17, 44, F - 17, 0, lime('#e6d8ba', 8, 0.16)); b.box(3, F - 7, 46, 7, 1.5, plain(BLUE, 0.45));
    parapet(b, 2, 12, 48, L, 6); crest(b, 4, 9, 44, 'step', L, 4); strip(b, 4, 18, 44, 6, 1.5, BLUE, CREAM, 'fret'); way(b, 26, F, 10, 17, { frame: L, lintel: CEDAR, lit: 1 }); for (const x of [8, 38]) slot(b, x, 29, 6, 7, { frame: L, bars: '#c8a060' });
    b.box(2, F - 5, 15, 2, 7, wood('#a87848', 9, false)); for (const x of [4, 13]) b.box(x, F - 3, 2, 3, 6, plain(CEDAR, 0.4)); b.box(5, F - 8, 9, 3, 7, (x, y, i) => rgb(['#f4ead0', '#c8503a', '#f4ead0', '#3f7ab0', '#f4ead0', '#e0b050'][(i >> 1) % 6]));   // a folded painted book on the bench
    for (let i = 0; i < 3; i++) b.box(41 + i * 2, F - 14 + i, 1, 14 - i, 6, plain('#9a6c40', 0.7));
  }),
  c8_house: casa({ wall: '#ece0c6', seed: 2, band: [RED, CREAM, 'step'], cloth: [RED, CREAM], more: (b, F, t) => { slot(b, 36, 32, 5, 6); jar(b, 1, F, 0); jar(b, 7, F, -1, '#8a6a4a'); garland(b, 7, t + 9, 36, 2, 2, 3); } }),
  b_casa2: casa({ wall: '#d8b48a', seed: 5, beams: 1, base: rubble('#8a6a62', 6), lip: '#e0c49c', gw: 20, cloth: ['#c8a468', '#a88448'], full: 1, up: (b, t) => { ladder(b, 38, t - 14, 14); basket(b, 28, t - 4, 9, 4, '#e8c050'); }, more: (b, F) => { slot(b, 7, 32, 5, 6, { frame: '#c8a47c' }); ladder(b, 37, F - 34, 34); jar(b, 3, F, 1, '#a8563a', '#f0e0c0'); } }),   // adobe, with corn drying on the roof
  b_casa3: casa({ wall: '#f2ead8', seed: 9, band: [BLUE, CREAM, 'disc'], base: plain(BLUE, 0.45), cloth: [BLUE, CREAM, GOLD], full: 1, lit: 1, h: 54, top: 21, more: (b, F, t) => { slot(b, 8, 35, 5, 6, { lit: 1 }); b.box(34, t + 11, 13, 2, 8, round(CEDAR, false)); for (let i = 0; i < 3; i++) b.box(35 + i * 4, t + 13, 3, 10 + i, 7, (x, y, u, v) => tones([RED, CREAM, TURQ][i])[v % 4 === 3 ? 1 : 3]); b.leaf(1, F - 8, 9, 9, '#f0d050', 5); } }),   // dyed yarn hung out
  b_casa4: casa({ wall: '#e6c8b0', seed: 13, band: [TURQ, CREAM, 'zig'], base: rubble('#a8644e', 6), lip: '#f2dcc4', cloth: [TURQ, CREAM], up: (b, t) => { for (const x of [8, 26]) b.box(x, t - 17, 2, 14, 2, round(CEDAR)); b.fill(5, t - 18, 26, 6, 4, mat('#c8a860'), (i, j) => j < 5 || hash(i, 1, 2) > 0.5); }, gw: 38, more: (b, F, t) => { slot(b, 36, 31, 5, 6, { frame: '#f2dcc4' }); basket(b, 33, F, 10, 6, '#e8c050'); jar(b, 2, F, 1, '#7a5a4a'); } }),   // a shade of mats on the roof
  b_casa5: casa({ wall: '#efe4cc', seed: 17, worn: 0.24, beams: 1, base: plain(ORANGE, 0.4), cloth: [ORANGE, '#7a3a34'], h: 50, top: 18, more: (b, F, t) => { slot(b, 7, 29, 5, 6); slot(b, 38, 29, 5, 6, { lit: 1 }); b.leaf(0, t + 5, 9, 26, '#e0506a', 8); b.box(35, F - 6, 12, 2, 7, plain('#8a7c74', 0.7)); b.box(37, F - 4, 2, 4, 6, plain('#6a5e5a', 0.5)); b.box(43, F - 4, 2, 4, 6, plain('#6a5e5a', 0.5)); b.box(38, F - 8, 6, 2, 8, round('#a89a90', false)); } }),   // a vine, a grinding stone
  c8_noblehouse: make(84, 84, b => {
    const F = 81, L = '#faf2e0', W = lime('#f4ebd8', 11, 0.09); garden(b, 15, 11, 54, 5); b.box(13, 14, 58, 26, 0, W); parapet(b, 11, 10, 62, L, 6); crest(b, 13, 7, 58, 'tau', '#e8c070', 4, 4); strip(b, 13, 15, 58, 6, 1.5, TURQ, CREAM, 'step');
    for (const x of [19, 58]) slot(b, x, 26, 7, 8, { frame: L, lit: x > 30 }); b.box(34, 24, 16, 16, -6, pit); for (const x of [32, 41, 50]) b.box(x, 23, 3, 16, 2, round(CEDAR)); b.box(31, 21, 23, 3, 4, wood(CEDAR, 9, false)); b.box(31, 35, 23, 2, 5, plain(CEDAR, 0.8)); garland(b, 33, 25, 20, 3, 4);   // a cedar porch upstairs
    garden(b, 1, 38, 13, 6); garden(b, 69, 38, 13, 8); b.box(4, 43, 76, F - 43, 0, W); b.box(3, F - 8, 78, 8, 1.5, plain(RED, 0.45)); parapet(b, 1, 39, 82, L, 7); beams(b, 4, 45, 76, 6); strip(b, 4, 50, 76, 5, 1.5, RED, CREAM, 'disc');
    way(b, 42, F, 13, 21, { frame: L, lintel: CEDAR, cloth: [RED, GOLD, CREAM], lit: 1 }); for (const x of [14, 62]) slot(b, x, 61, 8, 8, { frame: L, bars: '#a87848', lit: x < 20 }); garland(b, 5, 56, 28, 5); garland(b, 51, 56, 28, 5); jar(b, 26, F, 1, TURQ, CREAM); jar(b, 51, F, 1, TURQ, CREAM); b.leaf(26, F - 17, 10, 9, ORANGE); b.leaf(51, F - 17, 10, 9, ORANGE);
  }),
  c8_knighthall: make(84, 68, b => {
    const F = 65, L = '#f4e8cc'; b.box(5, 16, 74, F - 16, 0, lime('#e2cfa6', 14, 0.12)); parapet(b, 2, 11, 80, L, 7); crest(b, 4, 7, 76, 'step', RED, 5); strip(b, 5, 17, 74, 6, 1.5, RED, CREAM, 'fret'); b.box(4, F - 10, 76, 10, 2, ashlar('#b09880', 13, 9)); b.box(4, F - 12, 76, 2, 4, plain(GOLD, 0.6));
    for (const [x, c, art] of [[8, '#a83c2e', JAG], [56, '#2f6f98', EAG]]) { b.box(x - 1, 26, 22, 25, 2.5, plain(L, 0.7)); b.box(x + 1, 28, 18, 21, -1, plain(c, 0.45)); stamp(b, x + 2, 31, art, beasts, 1.5); for (let i = 0; i < 9; i++) b.box(x + 1 + i * 2, 47, 1, 2, 1, GOLD); }
    way(b, 42, F, 13, 23, { frame: L, lintel: CEDAR, cloth: ['#d8a840', '#7a4028'], full: 1, lit: 1 });
    b.fill(35, 25, 14, 14, 6, (x, y, i, j) => { const d = Math.hypot(i - 6.5, j - 6.5); return tones(d > 5.4 ? '#e8c050' : j < 7 ? (i % 4 < 2 ? RED : '#c85038') : Math.abs(i % 6 - 2.5) < j - 7 ? CREAM : TURQ)[2]; }, (i, j) => Math.hypot(i - 6.5, j - 6.5) < 6.9); for (let i = 0; i < 6; i++) b.box(37 + i * 2, 38, 1, 4 + (i % 2), 4, i % 2 ? JADE : '#e8c050');   // a feathered shield over the door
    for (const x of [31, 51]) { b.box(x, 24, 2, F - 26, 6, round(CEDAR)); b.fill(x - 1, 18, 4, 8, 8, plain(x < 40 ? '#e0b040' : JADE, 0.6), (i, j) => i > (j < 2 ? 0 : -1) && i < 4 - (j > 5 ? 1 : 0)); }
  }),
  c8_storehouse: make(52, 56, b => {
    const F = 53, L = '#efe2c4'; b.box(4, 17, 44, F - 17, 0, lime('#dcc9a0', 16, 0.2)); b.box(3, F - 9, 46, 9, 1.5, ashlar('#a8907c', 12, 8)); parapet(b, 2, 12, 48, L, 7); beams(b, 4, 18, 44, 6); strip(b, 4, 24, 44, 5, 1.5, '#8a5234', '#ecd09a', 'zig');
    way(b, 26, F, 15, 22, { frame: L, lintel: CEDAR }); folded(b, 19, F, [CREAM, RED, CREAM, BLUE], 7); folded(b, 27, F, [TURQ, CREAM, GOLD], 6); for (const x of [7, 40]) slot(b, x, 34, 5, 6, { frame: L, bars: CEDAR });
    folded(b, 6, 12, [CREAM, BLUE, CREAM], 10); basket(b, 21, 12, 11, 6, '#6a3a28'); jar(b, 35, 12, 0); basket(b, 1, F, 11, 6, '#f0e4c8'); jar(b, 40, F, 1, '#a8563a', '#f0e0c0');
  }),
  c8_aviary: make(84, 72, b => {
    const F = 69, L = '#faf2e0', green = tones('#3f7a4a'); b.box(6, 16, 72, F - 26, -12, (x, y, i, j) => noise(x, y, 9, 4) + j / 160 > 0.68 ? green[(hash(x >> 1, y >> 1, 2) * 2) | 0] : step([[30, 32, 46], [38, 48, 58], [54, 74, 78]], j / 60 + hash(x, y, 1) * 0.2, x, y));
    for (const [x, y, w] of [[11, 33, 24], [48, 29, 25], [22, 46, 16], [56, 47, 18]]) b.box(x, y, w, 2, -8, round('#8a5c38', false));
    const bird = (x, y, a, t, f) => { const m = u => f ? x - u : x + u; b.box(Math.min(m(0), m(5)), y - 5, 6, 5, -5, plain(a, 0.6), 1); b.box(Math.min(m(4), m(6)), y - 8, 3, 4, -4.5, plain(a, 0.8), 1); b.box(m(7), y - 7, 1, 2, -4, GOLD, 1); b.box(m(5), y - 7, 1, 1, -4, DARK, 1); for (let k = 0; k < 6; k++) b.box(m(-1 - (k >> 1)), y - 3 + k * 1.5, 2, 2, -5, plain(t, 0.6), 1); b.box(Math.min(m(1), m(3)), y - 4, 3, 2, -4, plain(t, 0.7), 1); };
    bird(16, 33, '#d8402e', '#e8b840'); bird(31, 33, '#2f9a6a', '#4fc8a8', 1); bird(53, 29, '#3f7ab8', '#e8b840'); bird(68, 29, '#2f9a6a', '#d8402e', 1); bird(26, 46, '#e8c040', '#3f9a5a'); bird(64, 47, '#d8402e', '#3f7ab8');
    for (let x = 6; x < 78; x += 5) b.box(x, 15, 1, F - 26, 1, plain('#d8b468', 0.6)); for (const y of [25, 40]) b.box(5, y, 74, 1, 2, plain('#a87c40', 0.6)); for (const x of [4, 27, 54, 76]) b.box(x, 14, 4, F - 22, 5, round(CEDAR));
    parapet(b, 1, 11, 82, L, 8); garden(b, 4, 11, 76, 12); parapet(b, 1, 11, 82, L, 8); strip(b, 4, 16, 76, 5, 4, TURQ, CREAM, 'disc');
    b.box(3, F - 14, 78, 14, 4, lime('#efe5cf', 19, 0.12)); b.box(2, F - 16, 80, 3, 7, plain(L, 0.75)); strip(b, 4, F - 11, 76, 6, 5, RED, CREAM, 'fret'); way(b, 42, F, 11, 24, { frame: '#a87848', t: 2, z: 5 }); for (let i = 0; i < 11; i += 2) b.box(37 + i, F - 24, 1, 24, 4, plain('#d8b468', 0.6)); for (const y of [F - 16, F - 8]) b.box(37, y, 11, 1, 5, plain('#a87c40', 0.6));
  }),
  c8_dais: make(20, 26, b => { const F = 23; b.box(1, F - 7, 18, 7, 3, lime('#e8dcc4', 4, 0.1)); strip(b, 1, F - 6, 18, 3, 4, RED, CREAM, 'bars'); b.box(0, F - 9, 20, 2, 6, plain('#faf2e0', 0.7)); b.box(4, 3, 12, 12, 1, mat('#d0ac60')); b.box(4, 2, 12, 2, 3, plain(RED, 0.6)); b.box(4, F - 11, 12, 3, 7, mat('#c09848')); for (let i = 0; i < 4; i++) b.box(5 + i * 3, 0, 2, 3, 2, i % 2 ? GOLD : JADE); }),
  // the market: eight sellers, eight stalls
  c8_stall: stall({ a: REED, kind: 'mat', goods: (b, y) => { basket(b, 6, y, 12, 5, '#7a4028'); basket(b, 20, y, 12, 5, '#5a2e22'); basket(b, 34, y, 11, 5, '#8a5030'); for (const x of [8, 40]) jar(b, x, 43, -1); }, hang: b => { for (let i = 0; i < 5; i++) b.fill(12 + i * 6, 15, 4, 7, 2, round(i % 2 ? '#a8603a' : '#c8923c'), (u, v) => v > 0 && v < 6 || (u > 0 && u < 3)); } }),   // cacao
  b_stall_feather: stall({ a: '#d8583c', b: CREAM, back: '#5a4a48', hang: b => { for (let i = 0; i < 9; i++) { const c = [JADE, '#d8402e', '#3f8ac0', '#e8c040', TURQ][i % 5]; b.fill(9 + i * 4, 16, 3, 11 - (i % 3), 3, (x, y, u, v) => tones(c)[u === 1 ? 4 : 2], (u, v) => v > 0 || u === 1); b.box(10 + i * 4, 25 - (i % 3), 1, 2, 4, GOLD); } }, goods: (b, y) => { for (let k = 0; k < 3; k++) for (let i = 0; i < 9; i++) b.box(7 + k * 14 + i, y - 2 - (i % 2), 1, 3 + (i % 2), 9, [JADE, '#d8402e', '#3f8ac0'][k]); }, front: band('#a83c2e', CREAM, 'fret') }),
  b_stall_cloth: stall({ a: BLUE, b: CREAM, kind: 'check', hang: b => { [RED, CREAM, TURQ, GOLD].forEach((c, k) => b.box(9 + k * 9, 15, 7, 12, 2, (x, y, i, j) => tones(j % 5 === 3 ? DARK : j % 5 === 1 ? '#f4ead0' : c)[i % 2 ? 3 : 2])); }, goods: (b, y) => { folded(b, 6, y, [CREAM, RED]); folded(b, 17, y, [BLUE, CREAM]); folded(b, 28, y, [GOLD, CREAM]); folded(b, 38, y, [TURQ, RED], 7); folded(b, 9, 43, [CREAM, BLUE, CREAM], 13); folded(b, 29, 43, [RED, CREAM], 13); } }),
  b_stall_jade: stall({ a: TURQ, b: '#e8dcc0', kind: 'zig', back: '#4a3a44', hang: b => { for (let k = 0; k < 3; k++) for (let i = 0; i < 9; i++) b.box(10 + k * 12 + i, 17 + Math.sin(i / 8 * Math.PI) * 6, 2, 2, 3, i % 3 === 2 ? GOLD : ['#4fc09a', '#4fb8c8', '#d8583c'][k]); }, goods: (b, y) => { b.box(6, y - 1, 40, 2, 8, plain('#a83c2e', 0.5)); for (let i = 0; i < 9; i++) b.box(8 + i * 4, y - 3, 3, 3, 9, (x, yy, u, v) => tones(['#3fae8a', '#48a8b8', GOLD, '#4a4258'][i % 4])[v ? 2 : 4]); } }),
  c8_stall2: stall({ a: '#c08a4c', b: '#a8683c', back: '#5e4236', goods: (b, y, F) => { jar(b, 6, y, 0, '#b8623f', CREAM); jar(b, 15, y, 1, '#8a4a34', GOLD); jar(b, 27, y, 0, '#c87a4a', DARK); jar(b, 36, y, 1, '#a8563a', CREAM); jar(b, 8, F, 1, '#a04c34', CREAM); jar(b, 34, F, 1, '#b8703f', BLUE); } }),   // pots
  b_stall_food: stall({ a: '#d8a040', b: '#8a9a4c', hang: b => { for (let i = 0; i < 6; i++) b.box(10 + i * 6, 15, 3, 8 + i % 3, 2, (x, y, u, v) => tones(i % 2 ? '#c8362c' : '#e8c050')[(u + v) % 3 + 1]); }, goods: (b, y, F) => { heap(b, 12, y, 6, '#e8c040', '#f6e490'); heap(b, 25, y, 6, '#c8402c', '#7a9a3c'); heap(b, 38, y, 6, '#6a3a34', '#c8a070'); basket(b, 7, F, 13, 6, '#5a9a4a'); basket(b, 30, F, 13, 6, '#e0903a'); } }),   // corn, peppers, beans
  b_stall_mats: stall({ a: '#d0b468', b: '#b0904a', kind: 'zig', back: '#6e5a40', hang: b => { b.box(10, 15, 14, 12, 1, mat('#c8a458')); b.box(28, 15, 14, 12, 1, (x, y, i, j) => tones((i + j) % 6 < 3 ? '#a8804a' : '#d8bc78')[2]); }, goods: (b, y, F) => { basket(b, 6, y, 12, 6); basket(b, 21, y, 10, 5, null, '#a8804a'); basket(b, 34, y, 12, 7, null, '#d0b070'); for (let i = 0; i < 3; i++) b.box(7 + i * 14, F - 7, 12, 5, 7 + i, round(i % 2 ? '#b89450' : '#d0ac64', false)); } }),
  b_stall_knives: stall({ a: '#8a5070', b: '#e0cdb0', kind: 'check', back: '#4a3c42', hang: b => { for (let i = 0; i < 6; i++) b.box(10 + i * 6, 15, 3, 9, 1, plain(i % 2 ? '#a88a78' : '#8a6a5a', 0.6)); }, goods: (b, y, F) => { for (let i = 0; i < 7; i++) b.fill(7 + i * 6, y - 6, 4, 6, 9, (x, yy, u, v) => u === 1 ? [150, 140, 176] : u === 0 ? [74, 66, 96] : [38, 32, 52], (u, v) => v > Math.abs(u - 1.5) * 1.6); heap(b, 14, F, 6, '#3a3448', '#8a80a8'); heap(b, 30, F, 5, '#3a3448', '#8a80a8'); basket(b, 37, F, 9, 6, '#e8e0d0'); } }),   // black glass blades, salt
  // ---------------------------------------------------------- Cuzco
  c8_suntemple: make(152, 126, b => {
    const F = 123, S = '#b0a294', L = '#d0c4b4', wall = ashlar(S, 14, 8, { dry: 1 }), gold = (x, y, i, j, w, h) => step(tones('#e8b43c'), 0.92 - j / h * 0.7 + (i % 12 === 11 ? -0.4 : 0) + (hash(x, y, 2) - 0.5) * 0.16, x, y);
    b.box(10, 54, 132, F - 62, 0, wall); for (const x of [7, 134]) b.fill(x, 56, 11, F - 64, 3, ashlar('#bcae9e', 11, 8, { dry: 1 }), (i, j) => x < 50 ? i >= 2 - j / 24 : i < 9 + j / 24);
    b.box(9, 61, 134, 6, 5, gold); b.box(9, 60, 134, 1, 6, '#ffe89a'); b.box(9, 67, 134, 1, 3, '#9a6420');   // the band of gold sheets
    for (const x of [27, 46, 106, 125]) { niche(b, x, 76, 8, 19, L); b.box(x - 2, 88, 4, 7, 0, round('#e0ac3c')); b.box(x - 1, 86, 2, 2, 0, '#ffe08a'); b.box(x - 3, 91, 6, 1, 1, '#b87c28'); }
    gate(b, 76, F - 9, 17, 34, '#c4b6a6', { cloth: [RED, GOLD, '#8a3a6a', CREAM], lit: 1 }); b.box(63, 74, 26, 3, 7, gold);
    b.box(2, F - 9, 148, 9, 9, inca('#a09488')); b.box(1, F - 10, 150, 2, 11, plain(L, 0.7)); b.steps(62, F - 9, 28, 4, '#d8ccbc');
    for (let i = 14; i < 138; i += 8) b.box(i, 55, 4, 4, 6, round('#7a5438')); thatch(b, 1, 8, 150, 50, '#cca252', { peak: 0.17, ropes: 3, c: 10 });
    const sx = 76, sy = 32; for (let a = 0; a < 16; a++) for (let r = 12; r < (a % 2 ? 16 : 19); r++) b.box(sx + Math.cos(a * Math.PI / 8) * r - 1, sy + Math.sin(a * Math.PI / 8) * r - 1, 2, 2, 14, a % 2 ? '#e8b43c' : '#ffd860'); b.ball(sx, sy, 13, 13, 15, '#c88a28'); b.ball(sx, sy, 11, 11, 17, '#f0bc40');
    for (const x of [-5, 3]) { b.box(sx + x, sy - 3, 3, 2, 16, '#8a5418'); b.box(sx + x - 1, sy - 5, 4, 1, 18, '#ffe89a'); } b.box(sx - 1, sy - 2, 2, 5, 19, '#ffe08a'); b.box(sx - 4, sy + 5, 8, 2, 16, '#8a5418'); b.box(sx - 5, sy + 4, 1, 1, 16, '#8a5418'); b.box(sx + 4, sy + 4, 1, 1, 16, '#8a5418');
    b.leaf(139, F - 16, 10, 8, '#e0506a', 8);
  }),
  c8_weavehouse: inn({ w: 84, h: 68, wt: 27, stone: '#a49a94', edge: '#b4aaa2', straw: '#c8a458', shape: { peak: 0.13, ropes: 2 }, cloth: [RED, GOLD, BLUE, CREAM], lit: 1, more: (b, F, t) => {
    niche(b, 17, t + 7, 6, 8, '#b8aea6', RED); niche(b, 67, t + 7, 6, 8, '#b8aea6', BLUE); b.box(3, F - 22, 2, 22, 8, round(CEDAR)); b.box(26, F - 22, 2, 22, 8, round(CEDAR)); b.box(2, F - 22, 27, 2, 9, round(CEDAR, false)); b.box(2, F - 6, 27, 2, 9, round(CEDAR, false));
    b.box(6, F - 20, 19, 14, 6, (x, y, i, j) => j < 6 ? (i % 2 ? tones(CREAM)[3] : null) : (i + j) % 6 < 2 ? tones(GOLD)[3] : tones([RED, '#7a3060', RED, BLUE][(j >> 1) % 4])[2]); b.box(4, F - 14, 23, 1, 9, plain('#c89858', 0.8));   // cloth on the loom
    for (let i = 0; i < 4; i++) b.ball(60 + i * 6, F - 3, 3, 3, 8, [RED, GOLD, CREAM, BLUE][i]); } }),
  c8_incahouse: inn({ w: 84, h: 64, wt: 25, stone: '#968e90', edge: '#a69ea0', straw: '#b8934c', shape: { peak: 0.17, ropes: 1 }, cloth: ['#7a3060', GOLD, CREAM], more: (b, F, t) => { niche(b, 18, t + 7, 6, 8, '#aaa2a4', '#c07a3c'); niche(b, 66, t + 7, 6, 8, '#aaa2a4', GOLD); jar(b, 26, F, 1, '#b8623f', CREAM); basket(b, 5, F, 12, 6, '#e8c040'); b.leaf(68, F - 7, 12, 7, '#f0d050', 5); } }),   // a noble's hall
  b_incahouse2: inn({ w: 84, h: 62, wt: 24, stone: '#a8947c', edge: '#b4a088', cut: rubble, straw: '#a88c50', shape: { peak: 0.1, c: 7 }, cloth: [JADE, CREAM], lit: 1, more: (b, F, t) => { vent(b, 50, 7, '#a88c50'); niche(b, 20, t + 7, 6, 7, '#c0ae96'); for (let i = 0; i < 9; i++) b.box(56 + i * 2, t + 6 + (i % 2), 2, 4 + (i % 3), 5, i % 3 ? '#e8c040' : '#a8502e'); b.box(55, t + 5, 20, 1, 6, plain(CEDAR, 0.8)); jar(b, 5, F, 1, '#a8563a'); jar(b, 14, F, -1, '#8a6a50'); b.box(66, F - 12, 2, 12, 8, round(CEDAR)); b.box(64, F - 3, 6, 2, 9, plain('#6a5a50', 0.6)); basket(b, 70, F, 11, 6, '#b08a5a'); } }),   // field-stone house with corn hung up and a foot plough
  c8_quipuhouse: inn({ w: 52, h: 58, wt: 23, stone: '#9c9698', edge: '#aca6a6', straw: '#c09a50', shape: { peak: 0.2, ropes: 1 }, cloth: [BLUE, CREAM], lit: 1, more: (b, F, t) => { cords(b, 35, t + 5, 6); niche(b, 10, t + 7, 5, 7, '#b4aeae', GOLD); basket(b, 2, F, 11, 6, RED); } }),
  c8_terrace: [52, 28, p => build(p, b => {   // two beds behind walls. The stones run straight on into the next piece
    for (let k = 0; k < 2; k++) { const y = 1 + k * 14; b.box(0, y, 52, 9, 0, (x, yy, i, j) => step(tones('#6a4832'), 0.2 + j * 0.07 + (hash(x, yy, 2) - 0.5) * 0.3, x, yy)); b.box(0, y + 8, 52, 2, 5, (x, yy) => step(tones('#b0a8a2'), 0.6 + (hash(x >> 2, k, 3) - 0.5) * 0.3, x, yy)); b.box(0, y + 10, 52, 4, 3, (x, yy, i, j) => { const u = (i + k * 5 + (j > 1 ? 3 : 0)) % 52, w = [7, 9, 6, 10, 8, 12]; let a = u, q = 0; while (a >= w[q % 6]) { a -= w[q % 6]; q++; } return a === w[q % 6] - 1 || j === 3 ? tones('#8e8682')[0] : step(tones('#9a928c'), 0.4 + hash(q, k * 2 + (j > 1), 4) * 0.35, x, yy); });
      for (let i = 0; i < 13; i++) for (let r = 0; r < 2; r++) { const x = i * 4 + r * 2, Y = y + 1 + r * 4, c = k ? '#6aa04a' : '#86ae46'; b.box(x, Y + 1, 3, 2, 1, plain(c, 0.55)); b.box(x, Y, 2, 2, 1.5, plain(c, 1)); if ((i + r) % 2) b.box(x + 1, Y - 1, 1, 2, 2, k ? '#d86a9a' : '#f4d860'); } }
  })],
  // ---------------------------------------------------------- the road: four way stations
  c8_tambo: inn({ w: 52, h: 56, wt: 22, stone: '#968e90', edge: '#a69ea0', straw: '#b8934c', shape: { peak: 0.2 }, cloth: [RED, CREAM], more: (b, F, t) => { vent(b, 37, F - 37, '#b8934c'); basket(b, 1, F, 12, 7, '#e8c040'); folded(b, 38, F, [CREAM, RED, GOLD], 11); } }),
  b_tambo2: inn({ w: 52, h: 48, wt: 19, ry: 3, stone: '#a49a94', edge: '#b0a69e', straw: '#c8a65a', shape: { peak: 0.24, round: 1, ropes: 1 }, cloth: [GOLD, '#7a3060'], lit: 1, more: (b, F) => { vent(b, 37, F - 36, '#c8a65a'); jar(b, 2, F, 1, '#a8563a', CREAM); jar(b, 40, F, 0, '#b8703f'); } }),
  b_tambo3: inn({ w: 52, h: 58, wt: 23, stone: '#a08a74', edge: '#b09a82', cut: rubble, straw: '#a88848', shape: { peak: 0.12, ropes: 2 }, cloth: [BLUE, CREAM, RED], lit: 1, more: (b, F, t) => { vent(b, 37, F - 38, '#a88848'); for (let i = 0; i < 4; i++) b.box(36 + i * 3, F - 16 + i, 2, 16 - i, 8, round('#8a5c38')); basket(b, 2, F, 11, 6, '#8a6a50'); niche(b, 10, t + 6, 4, 6, '#c0aa90'); } }),
  b_tambo4: inn({ w: 52, h: 56, wt: 22, stone: '#8e8c94', edge: '#a09ea6', straw: '#d0ac60', shape: { peak: 0.26 }, cloth: [JADE, GOLD], more: (b, F, t) => { vent(b, 37, F - 37, '#d0ac60'); cords(b, 37, t + 5, 5); folded(b, 2, F, ['#a87a4a', CREAM, '#a87a4a'], 11); jar(b, 42, F, 0); } }),
  c8_ropebridge: [58, 42, p => { build(p, b => {
    for (let x = 0; x < 58; x++) { const s = Math.round(Math.sin(x / 57 * Math.PI) * 3); b.box(x, 8 + s - 2, 1, 27, -2, (X, Y, i, j) => x % 5 === 4 ? tones('#6a4a30')[0] : step(tones(Math.floor(x / 5) % 2 ? '#b48a52' : '#a87e48'), 0.45 + (x % 5 === 0 ? 0.3 : 0) + (noise(x * 4, Y, 5, 2) - 0.5) * 0.5 - (j < 4 || j > 23 ? 0.2 : 0), X, Y)); }
    for (const [y, z] of [[1, 6], [27, 8]]) for (let x = 0; x < 58; x++) { const s = Math.round(Math.sin(x / 57 * Math.PI) * 3); if (x % 5 === 2) b.box(x, y + s + 2, 1, 5, z - 1, '#c8a868'); if (x % 10 < 7) b.box(x, y + 2 + s + (x % 10) * 0.8, 1, 1, z - 2, '#a88850'); b.box(x, y + s, 1, 3, z, (X, Y, i, j) => tones('#d8b878')[(x + j) % 3 === 0 ? 1 : j ? 2 : 4]); }
    for (const x of [0, 50]) for (const y of [0, 27]) { b.box(x, y + 2, 8, 13, 9, inca('#9a9298')); b.box(x, y, 8, 3, 11, plain('#b4acb0', 0.75)); b.box(x, y + 5, 8, 2, 11, plain('#e0c890', 0.6)); }
  }); }],
  c8_wallwork: make(84, 36, b => {   // the wall going up: great stones, a ramp of earth, one block still on its rollers
    const F = 33, S = '#a49c9a'; b.box(3, F - 12, 54, 12, 0, inca(S)); b.box(3, F - 21, 38, 9, 0, inca('#aca4a0')); b.box(3, F - 28, 20, 8, 0, inca(S)); for (const [x, y, w] of [[3, F - 29, 20], [23, F - 22, 18], [41, F - 13, 16]]) b.box(x, y, w, 2, 2, plain('#c4bcb6', 0.75)); niche(b, 14, F - 18, 6, 10, '#b8b0aa'); b.box(20, F - 7, 5, 5, 1, plain('#b8b0aa', 0.7));
    for (const x of [31, 46]) b.box(x, 0, 2, F, 7, round(CEDAR)); b.box(28, 6, 23, 2, 8, round('#a87848', false)); b.box(29, F - 17, 20, 2, 8, wood('#b08450', 9, false)); for (const y of [6, F - 17]) for (const x of [30, 45]) b.box(x, y - 1, 4, 4, 9, plain('#d8bc80', 0.6));
    b.box(60, F - 17, 19, 14, 6, plain('#b0a8a4', 0.55)); b.box(60, F - 17, 19, 3, 8, plain('#c8c0b8', 0.8)); b.box(65, F - 17, 2, 14, 8, plain('#d8bc80', 0.6)); b.box(73, F - 17, 2, 14, 8, plain('#d8bc80', 0.6)); for (let i = 0; i < 4; i++) b.ball(62 + i * 6, F - 1, 2, 2, 9, '#a87848'); for (let i = 0; i < 6; i++) b.box(55 + hash(i, 1, 3) * 26, F + hash(i, 2, 3) * 2, 2, 1, 5, '#c8c0b8');
  }),
};

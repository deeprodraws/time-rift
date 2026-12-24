// Every building of chapter 3, drawn with src/core/facade.js. Each land builds in its own way:
//   the steppe      felt tents over a wooden lattice, tents on wagons, and the great palace tent of Karakorum
//   Khwarazm        sun baked brick, blue glazed tiles, domes, wind towers, a city wall with round towers
//   Russia          round logs and palisades under snow, and the white cathedral of Saint Sophia with its gold domes
//   the Silk Road   a fired brick rest station with a tall pointed gate
import { build, brick, ashlar, wood, plain, round, tones } from '../../core/facade.js';
import { hash, step, noise } from '../../core/land.js';
import { mud, line } from '../ch10/buildings.js';
import { boards, onion, logWall, carved, plankDoor, woodpile, winter, snowy } from '../ch14/buildings.js';

const GOLD = '#e0b048', FELT = '#ece0c8', BRICK = '#d2a26c', ADOBE = '#d8b284', BLUE = '#2f8a9e', DEEP = '#2f5a9a';
const make = (w, h, f) => [w, h, p => { p.cast(6, h - 3, w - 16, 4); build(p, b => f(b, h - 3)); }];
const cold = (w, h, f, deep = 4) => winter(w, h, b => f(b, h - 3), deep);
const diamond = (a, c, d, n = 12) => (X, Y, i, j, w, h) => { const q = Math.abs((i % n) - n / 2 + 0.5) + Math.abs(j - h / 2 + 0.5); return q < 1.6 ? tones(d)[4] : q < 3.6 ? tones(a)[3] : q < 4.8 ? tones(d)[2] : tones(c)[2]; };
const point = w => (i, j) => { const k = w * 0.8; return j >= k || Math.abs(i + 0.5 - w / 2) <= Math.sqrt(Math.max(0, w * w - (k - j) ** 2 * 1.2)) - w / 2; };
const dark = (X, Y, i, j, w, h) => step([[34, 24, 42], [56, 38, 54], [84, 58, 62]], j / h * 0.9 + hash(X, Y, 1) * 0.14, X, Y);

// ---------------------------------------------------------------- tents
const felt = (s = 3) => (X, Y, i, j, w) => { const u = (i + 0.5) / w; return step(tones(FELT), 0.96 - Math.abs(u - 0.3) * 0.95 + (noise(X, Y, 6, s) - 0.5) * 0.34, X, Y); };
// the round body, the roof of felt panels, the smoke ring, the ropes. cx is the middle, w the width at the eaves
const yurt = (b, cx, F, w, o) => {
  const wall = o.wall || 19, r = o.roof || 18, z = o.z || 0, W = w - 6, y = F - wall, T = tones(o.felt || FELT);
  b.fill(cx - W / 2, y, W, wall, z, (X, Y, i, j) => { if (j > 4 && j < 11) return diamond(o.a, FELT, o.c, 10)(X, Y, i, j - 5, W, 6); if (j === 4 || j === 11) return tones(o.a)[2]; return j > 13 && (i + j) % 4 === 0 ? tones('#a8865c')[2] : felt()(X, Y, i, j, W); }, i => 6 - Math.abs(i - W / 2) * 0.2);
  b.fill(cx - w / 2, y - r, w, r + 3, z + 5, (X, Y, i, j) => { const u = (i + 0.5 - w / 2) / (w * 0.12 + j / (r + 2) * w * 0.38), a = (u + 1) * 4; if (j > r - 1) return tones(o.a)[(i >> 1) % 3 ? 2 : 4]; return a % 1 < 0.09 ? tones('#9a7a54')[1] : step(T, 0.94 - Math.abs(u + 0.36) * 0.6 + (noise(X, Y, 7, 5) - 0.5) * 0.3 - (Math.abs(j - r * 0.55) < 1 ? 0.2 : 0), X, Y); }, (i, j) => Math.abs(i + 0.5 - w / 2) <= w * 0.12 + j / (r + 2) * w * 0.38 ? 5 - Math.abs(i - w / 2) * 0.14 : false);
  b.fill(cx - 7, y - r - 4, 14, 6, z + 11, (X, Y, i, j) => j > 3 ? tones('#8a5a3a')[2] : i % 3 === 0 ? tones('#a06a40')[3] : [54, 38, 48], (i, j) => Math.abs(i - 6.5) < 4 + j * 0.7);
  for (const s of [-1, 1]) line(b, cx + s * w * 0.36, y + 2, cx + s * w * 0.13, y - r + 2, z + 10, '#9a7a54', 1);
};
const flap = (b, cx, F, col, c, z = 8, h = 19) => { b.box(cx - 8, F - h - 2, 16, h + 2, z, plain('#8a5230', 0.65)); b.box(cx - 6, F - h, 12, h - 1, z - 3, (X, Y, i, j) => i === 5 || i === 6 ? tones(col)[0] : Math.abs(i % 6 - 2.5) + Math.abs(j % 10 - 5) < 2.6 ? tones(c)[3] : tones(col)[i % 6 === 0 ? 3 : 2]); b.box(cx - 10, F - h - 4, 20, 3, z + 3, (X, Y, i) => tones(i % 5 < 2 ? c : col)[3]); b.box(cx - 9, F - 1, 18, 2, z + 4, plain('#a87848', 0.6)); };
const ger = o => (o.kind || make)(64, 58, (b, F) => {
  yurt(b, 32, F, 58, o); flap(b, 32, F, o.a, o.c); b.box(30, F - 42, 4, 3, 12, '#8a5a3a');
  if (o.saddle) { b.ball(10, F - 7, 5, 4, 12, '#8a3a34'); b.box(6, F - 8, 9, 2, 13, plain(GOLD, 0.7)); b.box(8, F - 4, 2, 4, 11, '#5a3a28'); }
  if (o.skins) for (const [x, c] of [[47, '#a8784a'], [53, '#7a5236']]) { b.box(x, F - 16, 4, 9, 11, plain(c, 0.6)); b.box(x + 1, F - 18, 2, 2, 11, '#5a3a28'); }
  if (o.pail) { b.box(48, F - 7, 7, 7, 12, wood('#b08450', 3)); b.box(48, F - 8, 7, 2, 13, '#fbf4e4'); }
  if (o.dung) woodpile(b, 45, F - 5, 3, 2, 12); if (o.bow) { line(b, 11, F - 20, 14, F - 11, 12, '#6a4030', 1); line(b, 14, F - 11, 11, F - 2, 12, '#6a4030', 1); b.box(11, F - 20, 1, 18, 12, '#e8dcc0'); b.box(6, F - 15, 4, 11, 12, plain('#8a3a34')); }
});
const wheel = (b, cx, cy, r, z) => { b.fill(cx - r, cy - r, r * 2, r * 2, z, (X, Y, i, j) => { const u = i + 0.5 - r, v = j + 0.5 - r, d = Math.hypot(u, v), a = ((Math.atan2(v, u) / 6.283 + 1) * 8) % 1; return d > r - 2.4 ? tones('#9a6a40')[u + v < 0 ? 3 : 1] : d < 2.4 ? tones('#6a4030')[2] : a < 0.34 ? tones('#c09058')[2] : null; }, (i, j) => Math.hypot(i + 0.5 - r, j + 0.5 - r) <= r); };
const wagon = o => (o.kind || make)(56, 62, (b, F) => {
  yurt(b, 29, F - 15, 46, { ...o, wall: 15, roof: 14 }); flap(b, 29, F - 15, o.a, o.c, 8, 14); b.box(4, F - 17, 48, 4, 13, wood('#a87848', 8, false)); b.box(4, F - 13, 48, 3, 11, plain('#6a4630', 0.5)); for (const x of [14, 42]) wheel(b, x, F - 9, 9, 16); b.box(0, F - 13, 8, 2, 14, wood('#8a6040', 5, false)); b.ball(48, F - 21, 3, 4, 14, '#c89a5c');
});
const palace = make(156, 122, (b, F) => {
  const R = '#a83a34', cx = 78;
  for (const [x, w] of [[24, 46], [132, 46]]) yurt(b, x, F - 4, w, { a: DEEP, c: GOLD, z: -10, wall: 26, roof: 20 });
  // the great tent: cloth walls between gilded pillars, two roofs one above the other
  b.box(12, F - 44, 132, 44, 0, (X, Y, i, j, w, h) => { const f = i % 15; if (j > h - 8) return diamond(R, GOLD, '#f4e8cc', 10)(X, Y, i, j - h + 8, w, 8); return step(tones('#f0e2c4'), 0.5 + Math.sin(f / 15 * 6.28) * 0.36 + (noise(X, Y, 5, 2) - 0.5) * 0.2, X, Y); });
  for (let k = 0; k < 10; k++) { const x = 12 + k * 14; if (k === 4 || k === 5) continue; b.box(x, F - 44, 5, 44, 9, round(GOLD)); b.box(x - 1, F - 46, 7, 4, 10, plain('#f4d070', 0.8)); b.box(x - 1, F - 4, 7, 4, 10, plain('#b8862c', 0.6)); for (const j of [12, 24]) b.box(x, F - 44 + j, 5, 2, 10, plain(R, 0.6)); }
  const roof = (x, y, w, h, top, z) => b.fill(x, y, w, h, z, (X, Y, i, j) => { const hw = top + (w / 2 - top) * (j / h) ** 1.25, u = (i + 0.5 - w / 2) / hw, a = (u + 1) * 7; if (j > h - 5) return tones(i % 8 < 4 ? R : GOLD)[j === h - 1 ? 1 : 3]; if (j === h - 6) return tones(DEEP)[2]; return a % 1 < 0.09 ? tones(GOLD)[2] : step(tones(FELT), 0.96 - Math.abs(u + 0.34) * 0.6 + (noise(X, Y, 8, 5) - 0.5) * 0.24, X, Y); }, (i, j) => Math.abs(i + 0.5 - w / 2) <= top + (w / 2 - top) * (j / h) ** 1.25 && (j < h - 1 || i % 8 < 6));
  roof(2, F - 74, 152, 33, 46, 14); b.box(40, F - 82, 76, 12, 10, diamond(R, '#f0e2c4', GOLD, 12)); roof(28, F - 106, 100, 27, 9, 20); b.box(cx - 8, F - 109, 16, 5, 25, plain('#8a5a3a', 0.7)); b.ball(cx, F - 111, 4, 4, 26, GOLD); b.box(cx - 1, F - 119, 2, 6, 26, GOLD);
  // the door under its own canopy, guarded by two horsetail standards
  b.box(cx - 13, F - 38, 26, 38, 12, plain('#8a5230', 0.6)); b.box(cx - 10, F - 34, 20, 33, 7, (X, Y, i, j) => i === 9 || i === 10 ? tones(R)[0] : Math.abs(i % 10 - 4.5) + Math.abs(j % 12 - 6) < 3.6 ? tones(GOLD)[3] : tones(R)[2]); b.fill(cx - 20, F - 49, 40, 14, 22, (X, Y, i, j) => j > 10 ? tones(GOLD)[i % 4 ? 3 : 1] : tones(i % 10 < 5 ? DEEP : '#4a7ab0')[j < 3 ? 4 : 2], (i, j) => Math.abs(i - 19.5) < 13 + j * 0.5 && (j < 12 || i % 5 < 3)); for (const x of [cx - 19, cx + 17]) b.box(x, F - 38, 3, 38, 20, round(GOLD));
  for (let k = 0; k < 3; k++) b.box(cx - 15 - k * 3, F - 4 + k * 2, 30 + k * 6, 2, 22 + k * 2, plain(k ? '#c8a878' : R, 0.7));
});

// ---------------------------------------------------------------- Khwarazm: baked earth and blue tiles
const tileBand = (b, x, y, w, z, a = BLUE, h = 7) => { b.box(x, y, w, h, z, diamond(a, DEEP, '#f0e6cc', 9)); b.box(x, y - 1, w, 1, z + 1, plain('#f0d8a8', 0.8)); b.box(x, y + h, w, 1, z + 1, plain('#b08454', 0.5)); };
const slit = (b, x, y, z = 0, lit) => { b.fill(x - 2, y - 2, 10, 16, z + 1.5, plain('#ecc894', 0.7), point(10)); b.fill(x, y, 6, 13, z - 4, lit ? '#f0b850' : dark, point(6), lit); b.box(x + 2, y + 3, 1, 10, z - 3, '#8a5a3a'); b.box(x, y + 7, 6, 1, z - 3, '#8a5a3a'); };
const arched = (b, cx, F, w, h, z = 0, col = '#7a4a30') => { b.fill(cx - w / 2 - 3, F - h - 4, w + 6, h + 4, z + 3, diamond(BLUE, '#e8c894', '#f0e6cc', 7), point(w + 6)); b.fill(cx - w / 2, F - h, w, h, z - 3, (X, Y, i, j) => j < w * 0.5 ? (i % 3 === 1 ? tones('#c89a5c')[2] : [44, 30, 46]) : i === (w >> 1) ? tones(col)[0] : (j % 7 === 3 && i % 5 === 2) ? tones(GOLD)[3] : tones(col)[i % 5 === 4 ? 1 : 2], point(w)); b.box(cx - w / 2 - 4, F - 1, w + 8, 2, z + 6, plain('#c8a070', 0.7)); };
const dome = (b, cx, y, r, z, hex) => { const h = Math.round(r * 1.25), t = tones(hex); b.fill(cx - r, y - h, r * 2, h, z, (X, Y, i, j) => { const v = (j + 1) / h, u = (i + 0.5 - r) / (r * Math.sqrt(1 - (1 - v) ** 2)), k = (Math.asin(Math.max(-1, Math.min(1, u))) / 3.14 + 0.5) * 9; return j > h - 4 ? tones(j === h - 2 ? '#f0e6cc' : DEEP)[2] : step(t, 0.96 - Math.abs(u + 0.36) * 0.66 - (k % 1 < 0.2 ? 0.28 : 0), X, Y); }, (i, j) => Math.abs(i + 0.5 - r) <= r * Math.sqrt(1 - (1 - (j + 1) / h) ** 2) + 0.3); b.box(cx - 1, y - h - 6, 2, 7, z + 1, GOLD); b.ball(cx, y - h - 4, 2, 2, z + 2, GOLD); };
const parapet = (b, x, y, w, z, hex = '#e2bc88') => { b.box(x, y, w, 3, z, plain(hex, 0.75)); for (let i = 0; i + 4 <= w; i += 7) b.fill(x + i, y - 4, 5, 5, z, plain(hex, 0.7), (u, v) => Math.abs(u - 2) <= v * 0.8 + 0.4); };
const poles = (b, x, y, w, z) => { for (let i = 4; i < w - 3; i += 8) { b.box(x + i, y, 3, 3, z + 4, round('#8a5a38')); b.box(x + i, y + 3, 2, 1, z - 1, '#8a6040'); } };
const catcher = (b, x, y, w, h, z) => { b.box(x, y, w, h, z, mud('#dcb888', 4)); b.trim(x - 1, y, w + 2, '#ecca98', 2, z + 2); for (let i = 2; i < w - 2; i += 4) b.box(x + i, y + 4, 2, 10, z - 4, dark); b.trim(x - 1, y + 15, w + 2, '#ecca98', 1, z + 2); };   // a tower that catches the wind to cool the house
const wash = (b, x, y, w, z) => { b.box(x, y, w, 1, z, '#8a6a4a'); ['#a83a44', '#ece0c8', '#3f6f9a', '#d8a040'].forEach((c, i) => { if (i * 7 + 6 < w) b.box(x + 1 + i * 7, y + 1, 6, 9, z, (X, Y, u, v) => tones(c)[v > 7 ? 1 : u % 3 ? 2 : 3]); }); };
const awning = (b, x, y, w, a, c, z = 14) => b.fill(x, y, w, 9, z, (X, Y, i, j) => tones(Math.floor(i / 4) % 2 ? a : c)[j < 2 ? 4 : j > 6 ? 1 : 2], (i, j) => (j < 7 || i % 4 < 3) && j * 0.4);
const jars = (b, x, F, n, z = 12) => { for (let i = 0; i < n; i++) { const c = ['#b0643c', '#3f8a94', '#c88a50'][i % 3]; b.ball(x + i * 7, F - 5, 3.4, 5, z, c); b.box(x + i * 7 - 1, F - 12, 3, 3, z + 1, plain(c, 0.8)); } };

const BUILD = {
  // tents
  u_gerA: ger({ a: '#b8402c', c: GOLD, saddle: 1, skins: 1 }), u_gerB: ger({ a: '#2f6a9a', c: '#e8c060', pail: 1, bow: 1 }), u_gerC: ger({ a: '#2f7a58', c: '#e8c060', dung: 1, felt: '#e2d2b4' }), u_gerD: ger({ a: '#a87828', c: '#8a2f34', skins: 1, bow: 1 }),
  u_gerS: ger({ a: '#b8402c', c: GOLD, dung: 1, kind: cold }), u_gerT: ger({ a: '#2f6a9a', c: '#e8c060', saddle: 1, kind: cold }),
  u_wagon: wagon({ a: '#b8402c', c: GOLD }), u_wagonB: wagon({ a: '#2f6a9a', c: '#e8c060' }), u_wagonS: wagon({ a: '#2f7a58', c: '#e8c060', kind: cold }), u_palace: palace,

  // Khwarazm houses, by width of the block they stand on
  u_khA: make(68, 82, (b, F) => {   // 4 wide: a cloth merchant, wind tower behind, door a little to the left
    const W = mud(ADOBE, 2); catcher(b, 44, 2, 18, 30, -4); b.box(4, 28, 60, F - 28, 0, W); parapet(b, 3, 27, 62, 3); poles(b, 4, 36, 60, 0); tileBand(b, 4, 44, 60, 1.5); slit(b, 48, 56, 0, 1); slit(b, 10, 56); arched(b, 26, F, 12, 23, 1); awning(b, 42, F - 26, 20, '#b8463a', '#f0e2c4'); jars(b, 46, F, 3); wash(b, 8, 16, 30, -1); b.box(8, 14, 2, 14, -1, '#8a5a38'); b.box(37, 14, 2, 14, -1, '#8a5a38');
  }),
  u_khB: make(84, 92, (b, F) => {   // 5 wide: the school with its blue dome and tall front
    const W = mud(BRICK, 6); dome(b, 42, 40, 19, -8, '#3f9aa8'); b.box(22, 38, 40, 8, -8, diamond(DEEP, BLUE, '#f0e6cc', 8)); b.box(4, 46, 76, F - 46, 0, W); parapet(b, 3, 45, 78, 3); tileBand(b, 4, 52, 76, 1.5); for (const x of [10, 68]) slit(b, x, 66, 0, x > 40); for (const x of [1, 75]) { b.box(x, 32, 8, F - 32, 6, brick('#d8a878', 6, 3)); tileBand(b, x, 40, 8, 7.5, BLUE, 5); b.ball(x + 4, 32, 5, 6, 7, '#3f9aa8', true); }
    b.box(24, 34, 36, F - 34, 8, diamond(BLUE, DEEP, '#f0e6cc', 9)); b.box(27, 38, 30, F - 38, 9, brick('#dcb080', 6, 3)); b.trim(23, 33, 38, '#ecca98', 3, 11); b.fill(31, 44, 22, F - 44, 2, (X, Y, i, j) => j < 16 ? tones((i + j) % 4 < 2 ? '#4aa0ac' : DEEP)[j < 5 ? 1 : 2] : tones('#c89a68')[1], point(22)); arched(b, 42, F, 12, 21, 4);
  }),
  u_khC: make(68, 78, (b, F) => {   // 4 wide: two floors, a carved wooden balcony
    const W = mud('#e0c094', 9); b.box(4, 16, 60, F - 16, 0, W); parapet(b, 3, 15, 62, 3); poles(b, 4, 23, 60, 0); for (const x of [12, 28, 48]) slit(b, x, 29, 0, x === 28); b.balcony(8, 40, 52, 8, '#9a6238', { posts: 3, up: 15 }); arched(b, 26, F, 12, 22, 1); b.win(46, F - 21, 9, 9, { frame: '#ecca98', bars: '#8a5a38' }); b.pot(38, F - 6, '#3f8a94', '#e0506a'); b.pot(56, F - 6);
  }),
  u_khD: make(68, 96, (b, F) => {   // 4 wide, 4 deep: a small mosque with its minaret
    const W = mud('#e4c69a', 12); b.box(50, 14, 10, F - 14, -3, brick('#dcae7c', 5, 3)); for (const y of [24, 40, 56]) tileBand(b, 50, y, 10, -1.5, BLUE, 5); b.box(47, 18, 16, 3, 0, plain('#ecca98', 0.7)); b.arch(52, 8, 6, 10, -3, '#3a2838'); b.ball(55, 9, 5, 6, -2, '#3f9aa8', true); b.box(54, 0, 2, 4, -1, GOLD);
    dome(b, 26, 48, 16, -5, '#4aa6a2'); b.box(9, 46, 34, 7, -5, diamond(DEEP, BLUE, '#f0e6cc', 8)); b.box(4, 53, 60, F - 53, 0, W); parapet(b, 3, 52, 62, 3); tileBand(b, 4, 58, 60, 1.5); for (const x of [8, 40, 52]) slit(b, x, 72, 0, x === 40); arched(b, 27, F, 14, 24, 2);
  }),
  u_khE: make(68, 80, (b, F) => {   // 4 wide: the potter's house, door a little to the right
    const W = mud('#d4a878', 15); b.box(4, 26, 60, F - 26, 0, W); parapet(b, 3, 25, 62, 3); poles(b, 4, 34, 60, 0); b.box(8, 10, 24, 17, -6, mud('#dcb888', 3)); parapet(b, 7, 10, 26, -4); b.win(15, 16, 8, 8, { z: -6, lit: 1 }); for (const x of [10, 24]) slit(b, x, 44, 0, x === 24); arched(b, 42, F, 12, 23, 1); jars(b, 9, F, 4); jars(b, 57, F, 1); b.box(6, F - 21, 26, 2, 8, wood('#9a6a40', 6, false)); for (let i = 0; i < 4; i++) b.ball(10 + i * 6, F - 24, 2.4, 3, 8, i % 2 ? '#3f8a94' : '#b0643c');
  }),
  u_khF: make(100, 92, (b, F) => {   // 6 wide: the covered market under three domes
    const W = brick(BRICK, 7, 4); for (const [x, r] of [[24, 14], [76, 14], [50, 18]]) dome(b, x, 44, r, r > 15 ? -5 : -7, r > 15 ? '#3f9aa8' : '#d0a070'); b.box(4, 42, 92, F - 42, 0, W); parapet(b, 3, 41, 94, 3); tileBand(b, 4, 47, 92, 1.5); for (const [x, c, d] of [[8, '#b8463a', '#f0e2c4'], [72, '#3f6f9a', '#f0e2c4']]) { b.fill(x, F - 32, 20, 32, -5, dark, point(20)); b.box(x + 1, F - 9, 18, 9, 3, wood('#9a6a40', 5)); for (let i = 0; i < 3; i++) b.ball(x + 4 + i * 6, F - 11, 3, 3, 3, x < 30 ? ['#c8463a', '#e0a040', '#7a9a3e'][i] : ['#a85a8a', '#3f8a94', '#e8dcc0'][i]); awning(b, x - 1, F - 30, 22, c, d); }
    b.box(33, 38, 34, F - 38, 6, diamond(BLUE, DEEP, '#f0e6cc', 9)); b.box(36, 41, 28, F - 41, 7, W); b.fill(40, 50, 20, F - 50, -3, dark, point(20)); b.lantern(46, 60); b.box(41, F - 12, 6, 12, 3, plain('#a83a44', 0.6)); b.box(53, F - 14, 5, 14, 3, plain('#d8a040', 0.6));
  }),
  u_khG: make(68, 76, (b, F) => {   // 4 wide: a garden house with a date palm over the wall
    const W = mud('#e2c49a', 18); b.box(12, 6, 3, 26, -9, round('#8a6444')); for (let k = 0; k < 9; k++) { const a = k * 0.7; for (let i = 0; i < 12; i++) b.box(13 + Math.cos(a) * i, 8 + Math.sin(a) * i * 0.5 + i * i * 0.05, 2, 2, -8, plain(k % 2 ? '#4f8240' : '#6a9a4a', 0.6)); } b.box(26, 18, 38, F - 18, 0, W); parapet(b, 25, 17, 40, 3); poles(b, 26, 25, 38, 0); b.box(4, 36, 24, F - 36, 2, W); parapet(b, 3, 35, 25, 4); b.fill(4, 32, 22, 8, 7, (X, Y, i, j) => hash(X, Y, 3) > 0.82 ? tones('#e0507a')[3] : step(tones('#4f8240'), hash(X >> 1, Y >> 1, 2), X, Y), (i, j) => j < 4 + hash(i, 1, 2) * 4); tileBand(b, 26, 34, 38, 1.5); slit(b, 34, 44, 0, 1); slit(b, 52, 44); arched(b, 40, F, 12, 20, 1); arched(b, 14, F, 10, 18, 3, '#3f6a6a');
  }),
  u_khS: make(52, 70, (b, F) => { const W = mud('#d8b084', 21); catcher(b, 8, 1, 14, 24, -4); b.box(4, 22, 44, F - 22, 0, W); parapet(b, 3, 21, 46, 3); poles(b, 4, 29, 44, 0); slit(b, 10, 38, 0, 1); slit(b, 34, 38); arched(b, 26, F, 12, 21, 1); jars(b, 40, F, 1); }),   // 3 wide
  u_khT: make(36, 72, (b, F) => { const W = mud('#e0be90', 24); b.box(3, 16, 30, F - 16, 0, W); parapet(b, 2, 15, 32, 3); poles(b, 3, 23, 30, 0); tileBand(b, 3, 30, 30, 1.5, BLUE, 5); slit(b, 6, 40, 0, 1); slit(b, 22, 40); arched(b, 18, F, 10, 18, 1); }),   // 2 wide

  // city walls. The long runs are made by wallRun below
  u_tower: make(40, 74, (b, F) => { const W = mud('#d6ac7a', 5), r = (X, Y, i, j, w, h) => { const c = W(X, Y, i, j, w, h), u = i / w; return c.map(q => q * (1.1 - Math.abs(u - 0.32) * 0.62)); }; b.box(4, 20, 32, F - 20, 4, r); b.box(2, F - 8, 36, 8, 6, r); b.box(1, 12, 38, 12, 8, r); parapet(b, 1, 11, 38, 10); tileBand(b, 4, 27, 32, 6); b.box(18, 38, 4, 12, -2, dark); b.box(18, 56, 4, 9, -2, dark); b.box(19, 0, 2, 12, 3, '#8a5a38'); b.fill(21, 0, 13, 7, 3, (X, Y, i, j) => tones('#2f7a58')[2 + (i % 5 > 2)], (i, j) => j < 7 - Math.floor(i / 4)); }),
  u_turret: make(30, 52, (b, F) => { const W = brick('#c89464', 6, 4); b.box(4, 12, 22, F - 12, 5, (X, Y, i, j, w, h) => W(X, Y, i, j, w, h).map(q => q * (1.1 - Math.abs(i / w - 0.32) * 0.6))); tileBand(b, 4, 18, 22, 6, BLUE, 6); b.box(2, 9, 26, 5, 8, plain('#e0b888', 0.65)); parapet(b, 2, 8, 26, 9, '#e0b888'); b.box(13, 30, 4, 9, -1, dark); }),
  u_gate: make(34, 58, (b, F) => { b.box(1, 8, 32, F - 8, 6, brick('#cfa070', 7, 4)); parapet(b, 0, 7, 34, 8); tileBand(b, 2, 12, 30, 7.5, BLUE, 6); b.fill(6, 22, 22, F - 22, 1, (X, Y, i, j) => i === 10 || i === 11 ? [44, 28, 36] : j % 9 === 4 ? tones('#4a4450')[2] : (j % 9 === 0 && i % 5 === 2) ? tones(GOLD)[2] : wood('#7a4a30', 5)(X, Y, i, j, 22, 36), point(22)); b.box(7, F - 18, 20, 4, 5, wood('#9a6a40', 7, false)); }),
  u_gateR: cold(34, 60, (b, F) => { for (const x of [1, 27]) b.box(x, 10, 6, F - 10, 8, round('#8a6444')); b.box(0, 12, 34, 6, 10, wood('#a07448', 7, false)); b.fill(-2, 2, 38, 11, 12, boards('#6e5a4c'), (i, j) => Math.abs(i - 18.5) < 9 + j); b.box(7, 18, 20, F - 18, 1, wood('#7a5438', 5)); for (const y of [26, 44]) b.box(7, y, 20, 2, 3, '#4a4450'); b.box(8, F - 20, 18, 4, 5, wood('#a07448', 6, false)); }),
  u_towerR: cold(44, 84, (b, F) => { logWall(b, 7, 34, 30, F - 34, 3, '#8a6242'); b.box(3, 22, 38, 14, 8, wood('#9a7048', 4)); for (const x of [8, 20, 32]) b.box(x, 27, 4, 5, 2, '#2a2034'); b.fill(0, 2, 44, 20, 12, boards('#6a5648'), (i, j) => Math.abs(i + 0.5 - 22) <= 3 + j * 1.02); b.box(20, 50, 4, 10, -1, '#2a2034'); b.box(21, -2, 2, 6, 14, '#8a6444'); }, 5),
  u_arch: make(48, 66, (b, F) => { b.fill(4, 6, 40, F - 6, 6, brick('#cc9a68', 7, 4), (i, j) => !(j > 18 && Math.abs(i - 19.5) < 11) && !(j > 10 && j <= 18 && Math.abs(i - 19.5) < (j - 9) * 1.3)); parapet(b, 3, 5, 42, 9); tileBand(b, 5, 9, 38, 7.5, BLUE, 5); for (const x of [2, 40]) { b.box(x, 2, 6, F - 2, 8, round('#d8a878')); b.ball(x + 3, 3, 4, 4, 9, '#3f9aa8', true); } }),   // the open gate of the rest station
  u_iwan: make(70, 44, (b, F) => { b.box(3, 8, 64, F - 8, 0, brick('#c89868', 7, 4)); parapet(b, 2, 7, 66, 3); for (let i = 0; i < 4; i++) { const x = 7 + i * 15; b.fill(x - 1, 14, 13, F - 14, 2, plain('#ecca98', 0.65), point(13)); b.fill(x + 1, 17, 9, F - 17, -5, i === 2 ? '#e8a848' : dark, point(9), i === 2); } b.box(24, F - 6, 8, 6, 5, plain('#a83a44')); }),   // sleeping rooms round the yard

  // Russia under snow
  u_izbaA: cold(56, 66, (b, F) => izba(b, F, { log: '#96683f', a: '#b8463a', lit: 38, roof: '#7a6656', more: () => woodpile(b, 3, F - 5, 3, 3, 7) })),
  u_izbaB: cold(56, 68, (b, F) => izba(b, F, { log: '#7e5c44', a: '#3f7a8a', lit: 11, roof: '#6a5a50', more: () => { b.box(43, F - 13, 9, 13, 7, wood('#a87c4c', 3)); b.box(43, F - 10, 9, 1, 8, '#4a4450'); } })),
  u_sophia: cold(136, 146, (b, F) => {
    const T = '#f4f0ea', W = (X, Y, i, j) => step(tones('#ece6e0'), 0.62 + (noise(X, Y, 14, 3) - 0.5) * 0.7, X, Y), G = '#e4ae3c', R = '#b8a898';
    const bay = (x, y, w, h, z) => { b.box(x, y, w, h, z, W); b.fill(x - 1, y - 8, w + 2, 10, z + 1, plain(T, 0.8), (i, j) => Math.hypot((i + 0.5 - w / 2 - 1) / (w / 2 + 1), (j - 10) / 10) <= 1); b.fill(x + 1, y - 6, w - 2, 8, z - 1, plain('#c89a5c', 0.6), (i, j) => Math.hypot((i + 0.5 - w / 2 + 1) / (w / 2 - 1), (j - 8) / 8) <= 1); };
    const top = (cx, y, r, z, w, h) => { onion(b, cx, y, r, z, G); b.box(cx - w / 2, y + r * 2.5 - 2, w, h, z - 1, round(T)); for (const q of [-w / 4, w / 4]) b.arch(cx + q - 1, y + r * 2.5 + 2, 2, h - 5, z - 5, '#4a4258'); b.trim(cx - w / 2 - 1, y + r * 2.5 - 3, w + 2, T, 2, z + 1); };
    top(68, 13, 13, 0, 18, 22); for (const x of [44, 92]) top(x, 32, 9, -1, 13, 20); for (const x of [24, 112]) top(x, 48, 7, 2, 10, 18); for (const x of [56, 80]) top(x, 46, 6, 4, 9, 14);
    b.box(10, 82, 116, F - 82, 0, W); for (const [x, w] of [[10, 22], [34, 20], [82, 20], [104, 22]]) bay(x, 78, w, F - 78, 2); bay(55, 72, 26, F - 72, 6); for (const x of [16, 39, 87, 110]) { for (const y of [88, 108]) { b.arch(x, y, 9, 15, 4, plain(T, 0.8)); b.arch(x + 2, y + 2, 5, 12, -2, y > 100 && x > 50 ? '#f0b850' : dark, y > 100 && x > 50); } }
    b.trim(9, 104, 46, R, 2, 8); b.trim(81, 104, 46, R, 2, 8); for (const y of [80]) { b.arch(62, y, 12, 14, 8, plain('#d8a848', 0.7)); b.ball(68, y + 6, 2.4, 2.4, 10, '#f0cc9c'); b.box(65, y + 8, 6, 5, 10, '#35549e'); }
    for (let k = 0; k < 3; k++) b.arch(56 + k * 2, F - 38 + k * 2, 24 - k * 4, 38 - k * 2, 12 - k * 2, plain(k % 2 ? '#a83a34' : T, 0.7)); b.door(62, F - 30, 12, 28, { frame: T, col: '#7a4a2c', z: 6, d: 1 }); b.box(8, F - 4, 120, 4, 9, plain('#c8bcb4', 0.6)); for (let k = 0; k < 2; k++) b.box(54 - k * 3, F - 4 + k * 2, 28 + k * 6, 2, 15 + k * 3, plain('#d8ccc4', 0.8));
  }, 4),
};
function izba(b, F, o) {
  const t = F - 31; b.box(5, F - 3, 46, 3, 2, plain('#8a8480', 0.5)); logWall(b, 7, t, 42, 29, 0, o.log, { end: '#c8965e' }); for (const x of [11, 38]) carved(b, x, t + 12, 6, 8, { c: '#cdb88e', a: o.a, lit: x === o.lit }); plankDoor(b, 23, F - 20, 10, 18, { col: '#6a4430', frame: '#a87c50' });
  b.roof(0, 10, 56, t - 10, o.roof, { mat: snowy(boards(o.roof), 0.75, 3), peak: 0.16 }); for (const s of [0, 1]) { b.box(s ? 44 : 8, 5, 4, 5, 13, round('#8a6440')); b.box(s ? 47 : 5, 5, 4, 2, 13, plain('#8a6440')); } b.box(34, 2, 8, 12, 14, brick('#a8604a', 5, 3)); o.more();
}

// ---------------------------------------------------------------- walls as long as the map needs
const LOOK = {
  khw: { top: mud('#dcb684', 7), face: mud('#cfa272', 5), rim: '#ecca98', band: 1 }, serai: { top: brick('#d0a270', 7, 4), face: brick('#c08c5c', 7, 4), rim: '#e0b888', band: 1 },
};
export const wallRun = (len, kind, h = 30) => [len, h + 14, p => build(p, b => {   // from west to east, seen from the front
  if (kind === 'log') { for (let x = 0; x < len; x += 6) { const y = 4 + Math.floor(hash(x, 1, 3) * 3); b.box(x, y + 4, 6, h + 10 - y, 2, round('#8a6242')); b.fill(x, y, 6, 5, 2, plain('#c89a68', 0.7), (i, j) => Math.abs(i - 2.5) <= j * 0.7); b.box(x + 1, y, 4, 2, 3, plain('#f0f4fc', 0.8)); } for (const y of [15, 32]) { b.box(0, y, len, 3, 5, wood('#a07448', 9, false)); b.box(0, y - 1, len, 1, 5, plain('#e8eef8', 0.8)); } return; }
  const L = LOOK[kind]; b.box(0, 5, len, 9, 0, L.top); b.box(0, 12, len, h + 2, 4, L.face); for (let x = 0; x < len; x += 10) { b.fill(x, 6, 7, 8, 6, plain(L.rim, 0.7), (i, j) => j > 1 || (i > 0 && i < 6)); b.box(x + 3, 9, 1, 3, 2, '#5a3a34'); } if (L.band) tileBand(b, 0, 19, len, 5); for (let x = 22; x < len - 12; x += 48) { b.box(x, 14, 9, h, 7, L.face); b.box(x, 13, 9, 2, 8, plain(L.rim, 0.7)); }
})];
export const wallSide = (rows, kind, h = 30) => [20, rows * 16, p => build(p, b => {   // from north to south, seen from above, with its front at the south end
  const H = rows * 16, f = Math.max(0, H - h);
  if (kind === 'log') { for (let y = 0; y < f; y += 5) { b.fill(5, y, 10, 6, 3, round('#a07448'), (i, j) => i + j > 1); b.box(6, y, 7, 2, 4, plain('#f0f4fc', 0.8)); } for (let x = 4; x < 16; x += 6) b.box(x, f, 6, h, 4, round('#8a6242')); b.box(3, f + 8, 14, 3, 6, wood('#a07448', 6, false)); return; }
  const L = LOOK[kind]; b.box(2, 0, 16, f, 0, L.top); for (let y = 0; y < f; y += 10) for (const x of [0, 15]) { b.box(x, y, 5, 7, 4, plain(L.rim, 0.75)); b.box(x, y + 6, 5, 2, 3, plain(L.rim, 0.3)); } b.box(1, f, 18, h, 4, L.face); if (L.band) tileBand(b, 1, f + 5, 18, 5);
})];
export const BUILDINGS = BUILD;

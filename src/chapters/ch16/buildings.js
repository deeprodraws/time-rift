// The buildings of chapter 16: Asia in an age of ships.
//   Calicut    a prince's palace under stepped tile roofs with carved gables, thatched and two-floor shops, awning stalls
//   Malacca    the stone fort and its round-cornered bastions, a mission chapel, a warehouse, houses on stilts
//   Beijing    the great red gate, grey brick courtyard houses, a craft workshop, the long rows of examination cells
//   Nagasaki   the town hall, samurai and merchant houses, shops with cloth curtains, a gunsmith, the Dutch house
//   at sea     a carrack, a Dutch trader and a Chinese junk
// Every door stands over the tile you walk into. Tools shared by many chapters live in core/facade.js.
import { brick, ashlar, plaster, rubble, wood, plain, round, tones, tiles } from '../../core/facade.js';
import { hash, noise, step } from '../../core/land.js';
import { make, dark, glow, awning, heap, cloth, hang, finial } from '../ch15/buildings.js';
import { sweep, beamE, pillars, lattice, doors, board, redLamp, terrace, hall, jarsE } from '../ch4/buildings.js';
import { afloat, hull, mast, lateen, pennant, line, crate, sack, thatch, sail, mirror, cross } from '../ch10/buildings.js';
import { barrel, crenel, stack, lancet } from '../ch11/buildings.js';
import { stairs, rail, flag } from '../ch18/buildings.js';

const GOLD = '#e4b048', WHITE = '#f4ecdc', CREAM = '#ecdcbc', LATER = '#b4603f', TILE = '#b8583a', TEAK = '#7a4c30', SLATE = '#5c6880', RED = '#b03a30', FORT = '#b8aa94', PAPER = '#f2e8d0', DARKWOOD = '#5a4034', JADE = '#3f8a6a', BLUE = '#3a5f9a';
const tri = (w, h) => (i, j) => Math.abs(i + 0.5 - w / 2) <= (j + 1) / h * w / 2;

// ---------------------------------------------------------------- Calicut
// the little carved gable that lets the heat out of a Malabar roof
const gablet = (b, cx, y, w, h, z) => {
  b.fill(cx - w / 2 - 4, y - 4, w + 8, h + 4, z, plain('#8a3f2a', 0.7), tri(w + 8, h + 4)); b.fill(cx - w / 2, y, w, h, z - 3, (X, Y, i, j) => j > h - 3 ? tones('#c08a50')[3] : (i + j) % 4 === 0 || (i - j + 60) % 4 === 0 ? tones('#c08a50')[3] : tones('#5a3424')[1], tri(w, h)); b.ball(cx, y + h * 0.62, 2, 2, z, GOLD); finial(b, cx, y - 3, 7, z + 2, GOLD);
};
const eaveEnds = (b, x, y, w, z) => { for (let i = 3; i < w - 4; i += 6) b.box(x + i, y, 3, 2, z, plain('#a8703f', 0.75)); };
const palaceK = make(176, 96, (b, F) => {   // the ruler of Calicut's palace: roof over roof, deep porches, turned pillars
  const L = ashlar(LATER, 11, 6), W = plaster(WHITE, { worn: 0.12, seed: 3, under: ashlar(LATER, 9, 5) }), cx = 88;
  b.box(8, F - 48, 160, 42, 0, W); b.box(42, F - 74, 92, 28, 0, W); b.box(42, F - 58, 92, 3, 4, plain('#c08a50', 0.7));
  for (let k = 0; k < 9; k++) { const x = 47 + k * 9.6; if (k % 2) b.win(x, F - 71, 6, 10, { frame: '#9a6238', bars: TEAK, lit: k === 3 || k === 5 }); else b.box(x, F - 73, 5, 15, 2, wood('#8a5634', 5)); }
  for (const [x, l] of [[17, 1], [37, 0], [57, 0], [111, 0], [131, 0], [151, 1]]) { b.win(x, F - 32, 8, 14, { frame: '#9a6238', bars: TEAK, lit: l }); b.box(x - 2, F - 11, 12, 4, 2, plain('#c08a50', 0.5)); }
  b.box(75, F - 38, 26, 32, 3, wood('#8a5634', 4)); b.door(80, F - 31, 16, 25, { frame: '#c08a50', col: '#7a3a28', d: 2, z: 4, arch: false }); for (const x of [77, 97]) for (let k = 0; k < 4; k++) b.ball(x + 1, F - 33 + k * 7, 1.4, 1.4, 8, GOLD);
  b.box(4, F - 7, 168, 7, 8, L); b.box(3, F - 9, 170, 3, 11, plain('#d8a888', 0.7)); for (let k = 0; k < 10; k++) { const x = 9 + k * 17.2; if (k === 4 || k === 5) continue; b.box(x, F - 40, 4, 32, 12, round('#8a5230')); b.box(x - 1, F - 40, 6, 3, 13, plain('#c08a50', 0.8)); b.box(x - 1, F - 24, 6, 2, 13, plain('#c08a50', 0.8)); b.box(x - 1, F - 11, 6, 3, 13, plain('#e0c8a0', 0.7)); }
  b.box(12, F - 18, 60, 1, 11, '#c08a50'); b.box(104, F - 18, 60, 1, 11, '#c08a50');
  b.roof(0, F - 58, 176, 17, TILE, { peak: 0.2, z: 18, moss: 1 }); eaveEnds(b, 2, F - 38, 172, 15); b.roof(34, F - 89, 108, 17, TILE, { peak: 0.24, z: 14, moss: 1 }); eaveEnds(b, 36, F - 69, 104, 11);
  gablet(b, 88, F - 60, 34, 17, 27); for (const x of [30, 146]) gablet(b, x, F - 55, 16, 10, 25); for (const x of [68, 108]) finial(b, x, F - 89, 6, 20, GOLD); for (const x of [72, 102]) hang(b, x, F - 37, 20); stairs(b, 88, F, 30, 4, '#e0b898', 14); for (const x of [68, 108]) { b.box(x - 2, F - 17, 4, 9, 16, round('#d8a040')); b.box(x - 4, F - 18, 8, 2, 17, plain(GOLD, 0.8)); b.ball(x, F - 20, 1.6, 2.4, 18, '#ffe090'); }
});
// what each shop sells, heaped on the counters at both sides of its door
const SELL = {
  glass: (b, x, y, s) => { for (let k = 0; k < 4; k++) { const c = ['#4f9ac0', '#5ab08a', '#c86a9a', '#e0c060'][(k + s) % 4]; b.ball(x + 3 + k * 5, y - 3, 2.4, 3, 12, c); b.box(x + 2.5 + k * 5, y - 8, 1, 3, 12, tones(c)[4]); } },
  spice: (b, x, y, s) => { for (let k = 0; k < 3; k++) heap(b, x + 4 + k * 6.4, y, 4, ['#e8a02c', '#2e2630', '#c8462e', '#8a5a2c'][(k + s) % 4], 12); },
  cloth: (b, x, y, s) => { for (let k = 0; k < 2; k++) cloth(b, x + 1 + k * 10, y, [['#c8322e', '#e8b040', '#2f7a8a'], ['#6a3f8a', '#e0d0b0', '#3f8a5a']][(k + s) % 2], 8, 12); },
  ivory: (b, x, y, s) => { for (let k = 0; k < 4; k++) b.fill(x + k * 4, y - 11 + k, 9, 11 - k, 12 + k * 0.3, round('#f4ead4'), (i, j) => Math.abs(i - Math.pow(j / (11 - k), 0.5) * 7) < 1.6); },
  pilot: (b, x, y, s) => { b.box(x + 1, y - 7, 11, 7, 12, (X, Y, i, j) => (i * 3 + j * 5) % 11 < 3 ? tones('#4f8aa0')[2] : tones('#ecdcb0')[3]); b.ball(x + 16, y - 4, 3.4, 3.4, 13, GOLD); b.ball(x + 16, y - 4, 1.6, 1.6, 14, '#3a4a6a'); },
  home: (b, x, y, s) => { b.ball(x + 5, y - 3, 4, 3.6, 12, '#d8a040'); b.box(x + 3, y - 8, 5, 2, 13, plain(GOLD, 0.9)); b.ball(x + 14, y - 3, 3, 3, 12, '#b8623f'); b.box(x + 12, y - 7, 5, 2, 13, plain('#d08050', 0.8)); },
};
const shopK = (kind, o) => make(80, 72, (b, F) => {   // white walls on a red stone foot, under a deep thatch
  b.box(9, F - 41, 62, 41, 0, plaster(o.wall || WHITE, { worn: 0.2, seed: o.s, under: ashlar(LATER, 8, 5) })); b.box(8, F - 8, 64, 8, 1.5, ashlar(LATER, 9, 4)); b.box(9, F - 37, 62, 2, 3, wood(TEAK, 9, false));
  b.box(33, F - 32, 14, 32, 1, wood('#8a5634', 3)); b.box(35, F - 29, 10, 29, -7, dark); b.fill(35, F - 29, 10, 10, 2, (X, Y, i, j) => tones(o.cloth)[i % 5 === 4 ? 1 : j < 2 ? 4 : 2], (i, j) => j < 8 || i % 5 < 3);
  for (const [x, s] of [[12, 0], [48, 2]]) { b.box(x, F - 31, 20, 17, -8, s ? glow : dark, s); b.box(x, F - 26, 20, 1, -6, '#a8703f'); for (let k = 0; k < 4; k++) b.ball(x + 3 + k * 5, F - 28, 1.6, 1.8, -5, ['#c8623f', '#d8a040', '#5a8a7a'][(k + o.s) % 3]); b.box(x - 1, F - 14, 22, 9, 7, wood('#a8703f', 5)); b.box(x - 2, F - 15, 24, 2, 11, plain('#d8a464', 0.8)); SELL[kind](b, x + 1, F - 15, s); }
  thatch(b, 0, 2, 80, 32, 46, o.straw || '#c8a04c', 13); for (const x of [6, 30, 48, 72]) b.box(x, F - 40, 3, 40, 10, round('#9a6a40')); for (const x of [16, 30, 48, 62]) line(b, x + (x < 40 ? 4 : -4), 3, x, 26, 17, '#8a6438'); hang(b, 30, F - 38, 14); o.more(b, F);
});
const shopT = (kind, o) => make(80, 80, (b, F) => {   // two floors, a wooden balcony and a tiled roof
  b.box(10, F - 64, 60, 34, 0, plaster(o.wall, { worn: 0.18, seed: o.s, under: ashlar(LATER, 8, 5) })); b.box(8, F - 31, 64, 31, 0, wood('#94603a', 4)); b.box(8, F - 6, 64, 6, 2, ashlar(LATER, 9, 4));
  for (const [x, l] of [[17, 0], [36, 1], [55, 0]]) { b.win(x, F - 55, 8, 15, { frame: '#c08a50', panes: TEAK, lit: l || x === o.lit }); for (const s of [-1, 1]) b.box(x + (s < 0 ? -6 : 10), F - 54, 4, 13, 3, (X, Y, i, j) => tones(o.shut)[j % 2 ? 1 : 3]); }
  b.box(4, F - 34, 72, 4, 12, wood('#a8703f', 9, false)); rail(b, 4, F - 42, 72, 8, 14, '#c08a50', 4); for (const x of [5, 25, 52, 72]) b.box(x, F - 62, 3, 28, 13, round('#8a5634')); for (let x = 9; x < 72; x += 9) b.box(x, F - 30, 3, 3, 9, plain('#7a4a2c', 0.7));
  b.box(34, F - 25, 12, 25, -7, dark); b.fill(34, F - 25, 12, 9, 2, (X, Y, i, j) => tones(o.cloth)[i % 6 === 5 ? 0 : j < 2 ? 4 : 2], (i, j) => j < 7 || i % 6 < 4); for (const x of [31, 46]) b.box(x, F - 27, 3, 27, 4, round('#7a4a2c'));
  for (const [x, s] of [[10, 0], [50, 1]]) { b.box(x, F - 25, 19, 13, -8, s ? glow : dark, s); b.box(x - 1, F - 12, 21, 8, 6, wood('#b07c48', 5)); b.box(x - 2, F - 13, 23, 2, 10, plain('#d8a464', 0.8)); SELL[kind](b, x, F - 13, s); awning(b, x - 2, F - 29, 23, 5, 13, o.cloth, CREAM, 4); }
  b.roof(0, F - 74, 80, 15, TILE, { peak: 0.2, z: 18, moss: o.s % 2 }); eaveEnds(b, 2, F - 57, 76, 15); gablet(b, 40, F - 74, 18, 10, 25); if (o.more) o.more(b, F);
});
const stall = (a, kinds) => make(60, 52, (b, F) => {   // four poles, a striped awning, sacks heaped to the brim
  for (const x of [5, 52]) b.box(x, 9, 3, F - 9, 4, round('#8a5a34')); b.box(8, 18, 44, 13, -6, dark); for (let k = 0; k < 5; k++) { if (kinds[0]) b.box(11 + k * 8, 17, 6, 8 + k % 2 * 3, 1, plain(['#e8a02c', '#f0e4c8', '#c8322e', '#5a8a4a', '#3a6a8a'][(k + kinds[1]) % 5], 0.6)); else b.ball(14 + k * 8, 22, 3, 3, 1, ['#d8a040', '#b8623f', '#7a8a9a'][(k + kinds[1]) % 3]); }
  b.box(3, F - 18, 54, 9, 8, wood('#a06a3c', 6)); b.box(2, F - 20, 56, 3, 11, plain('#d8a464', 0.8)); for (let k = 0; k < 6; k++) heap(b, 9 + k * 8.6, F - 20, 4, ['#e8a02c', '#c8462e', '#6a8a2a', '#3a2c2c', '#d8c088', '#8a4a24'][(k + kinds[1] * 2) % 6], 13);
  for (let k = 0; k < 4; k++) { const x = 9 + k * 14, c = ['#c8462e', '#e8a02c', '#7a3a1a', '#6a8a2a'][(k + kinds[1]) % 4]; b.ball(x, F - 5, 6.4, 5.4, 15, '#c8a870'); b.box(x - 5, F - 11, 10, 2, 16, plain('#e8cc98', 0.8)); heap(b, x, F - 10, 4, c, 17); }
  for (let j = 0; j < 12; j++) b.box(3 - (j >> 2), 2 + j, 54 + (j >> 2) * 2, 1, 14 + j * 0.4, (X, Y) => step(tones(Math.floor((X + 2) / 7) % 2 ? WHITE : a), 0.86 - j / 26, X, Y)); for (let k = 0; k < 9; k++) b.fill(-2 + k * 7, 14, 7, 4, 18, plain(Math.floor((k * 7) / 7) % 2 ? WHITE : a, 0.42), (i, j) => Math.abs(i - 3) + j < 5);
});

// ---------------------------------------------------------------- Malacca
const STONEY = rubble(FORT, 8);
const redCross = (b, cx, cy, z, s = 5) => { b.box(cx - 1, cy - s, 3, s * 2 + 1, z, '#c0342c'); b.box(cx - s, cy - 1, s * 2 + 1, 3, z, '#c0342c'); };
const cannonOut = (b, x, y, z) => { b.box(x - 5, y - 4, 10, 8, z - 6, dark); b.ball(x, y, 3, 3, z + 5, '#4a4854'); b.ball(x, y, 1.4, 1.4, z + 6, '#16121c'); };
const wallFlag = (i, j, l) => tones((Math.abs(i - 6) < 1.4 || Math.abs(j - 4) < 1.2) && i > 2 && i < 11 ? '#c0342c' : '#f4ecdc')[3];
const fortM = make(144, 104, (b, F) => {   // the great gate of the fort, with the coat of arms over the arch
  const M = ashlar(FORT, 12, 7); b.box(4, F - 56, 136, 56, 0, M); b.box(4, F - 14, 136, 14, 2, rubble('#9c8e7c', 8)); crenel(b, 4, F - 66, 136, 1, M, '#dccfb8'); b.box(4, F - 52, 136, 3, 4, plain('#dccfb8', 0.7));
  b.box(42, F - 80, 60, 80, 7, M); b.quoins(42, F - 78, 76, '#dccfb8'); b.quoins(102, F - 78, 76, '#dccfb8', 1); crenel(b, 40, F - 91, 64, 9, M, '#e8dcc4'); b.box(40, F - 82, 64, 3, 11, plain('#dccfb8', 0.75)); for (let x = 43; x < 100; x += 8) b.box(x, F - 79, 4, 4, 11, plain('#a89a84', 0.6));
  b.arch(57, F - 39, 30, 39, 10, ashlar('#d8c8ac', 7, 5)); b.arch(61, F - 34, 22, 34, -6, dark); b.fill(61, F - 26, 22, 26, 2, (X, Y, i, j) => i === 11 ? tones('#4a2c20')[0] : i % 5 === 2 && j % 6 === 3 ? tones('#c8a860')[4] : step(tones('#8a5634'), i % 5 === 4 ? 0.1 : 0.5 + (noise(X * 3, Y, 5, 2) - 0.5) * 0.3, X, Y)); b.box(61, F - 27, 22, 2, 4, plain('#5a4034', 0.7));
  b.shield(72, F - 58, '#c0342c', '#f4ecdc'); b.box(62, F - 64, 20, 2, 10, plain('#dccfb8', 0.8)); for (const x of [50, 90]) { b.arch(x - 1, F - 66, 7, 15, 9, plain('#dccfb8', 0.6)); b.arch(x + 1, F - 64, 3, 12, 2, dark); }
  for (const x of [16, 30, 114, 128]) cannonOut(b, x, F - 40, 1); for (const x of [16, 126]) b.win(x - 3, F - 29, 7, 9, { frame: '#dccfb8', bars: '#3a3440', lit: 1 }); for (const x of [53, 91]) b.box(x - 1, F - 30, 2, 9, 9, '#5a4034'); for (const x of [53, 91]) { b.ball(x, F - 32, 2.6, 3.4, 12, '#ffb040'); b.ball(x, F - 31, 1.2, 2, 13, '#fff0b0'); }
  b.leaf(6, F - 22, 14, 20, '#e0c050', 5); b.leaf(124, F - 18, 14, 16, null, 8); flag(b, 72, 0, F - 90, wallFlag, 17, 14); crate(b, 24, F - 11, 12, 11, 9); barrel(b, 106, F - 10, 9); barrel(b, 114, F - 10, 9);
});
const bastion = make(64, 104, (b, F) => {   // a gun tower with rounded corners and a tiled lookout
  const rnd = (m, w) => (X, Y, i, j) => { const u = (i + 0.5) / w, k = u < 0.1 ? 0.9 + u : 1.1 - Math.max(0, u - 0.3) * 0.6; return m(X, Y, i, j).map(v => v * k); }, M = rubble(FORT, 8);
  b.fill(8, F - 74, 48, 74, 0, rnd(M, 48), (i, j) => { const u = Math.abs(i + 0.5 - 24) / 24; return 6 * Math.sqrt(1 - u * u); }); b.fill(5, F - 20, 54, 20, 2, rnd(rubble('#9c8e7c', 8), 54), (i, j) => i >= (20 - j) * 0.15 && i < 54 - (20 - j) * 0.15); b.box(6, F - 77, 52, 4, 10, plain('#dccfb8', 0.72)); for (let x = 9; x < 54; x += 8) b.box(x, F - 73, 4, 4, 9, plain('#a89a84', 0.6)); crenel(b, 5, F - 88, 54, 9, M, '#e8dcc4');
  b.box(20, F - 92, 24, 14, 4, plaster('#e8d8b8', { worn: 0.2, seed: 4, under: M })); b.box(28, F - 89, 8, 8, -2, dark); b.roof(16, F - 99, 32, 9, TILE, { peak: 0.36, z: 12 }); for (const x of [18, 46]) cannonOut(b, x, F - 58, 5); cannonOut(b, 32, F - 58, 8);
  b.box(9, F - 48, 46, 2, 8, plain('#dccfb8', 0.6)); for (const x of [16, 45]) { b.box(x - 1, F - 42, 4, 12, 6, plain('#dccfb8', 0.5)); b.box(x, F - 41, 2, 10, -2, dark); } b.shield(32, F - 42, '#c0342c', '#f4ecdc'); b.door(25, F - 24, 14, 22, { frame: '#dccfb8', col: '#7a4a2c', d: 4, z: 6, arch: true }); b.lantern(42, F - 26); b.leaf(7, F - 14, 9, 13, '#e0c050', 3);
});
const chapel = make(80, 104, (b, F) => {   // the mission chapel: whitewash, a bell tower, a painted saint's niche
  const W = plaster(WHITE, { worn: 0.1, seed: 8, under: rubble(FORT, 6) }); b.box(5, F - 48, 56, 48, 0, W); b.fill(9, F - 70, 48, 24, 1, W, (i, j) => Math.abs(i + 0.5 - 24) <= 10 + Math.pow(j / 23, 1.6) * 15); b.fill(7, F - 73, 52, 27, 0, plain('#d8a878', 0.72), (i, j) => Math.abs(i + 0.5 - 26) <= 12 + Math.pow(j / 26, 1.6) * 15);
  b.box(5, F - 48, 56, 3, 4, plain('#d8a878', 0.75)); for (const x of [6, 21, 49]) b.box(x, F - 45, 5, 45, 3, plain('#e0b88c', 0.62)); b.box(56, F - 82, 21, 82, 5, W); for (const y of [F - 84, F - 58, F - 32]) b.box(54, y, 25, 3, 9, plain('#d8a878', 0.75)); b.arch(60, F - 77, 13, 18, -2, dark); b.ball(66.5, F - 67, 4, 4, 3, '#d8a040'); b.box(63, F - 64, 8, 2, 4, plain(GOLD, 0.8)); b.box(66, F - 76, 1, 6, 3, '#6a4a34'); b.roof(52, F - 95, 29, 11, TILE, { peak: 0.4, z: 14 }); b.cross(66, F - 101, 8, '#e8c060');
  b.cross(33, F - 82, 11, '#e8c060'); b.ball(33, F - 57, 7, 7, 4, '#d8a878'); b.ball(33, F - 57, 5, 5, 1, '#3a6a9a'); b.box(32.5, F - 62, 1, 10, 5, WHITE); b.box(28, F - 57, 10, 1, 5, WHITE); for (const [x, c] of [[13, '#4f8ab0'], [45, '#c8583e']]) { b.win(x, F - 36, 7, 15, { frame: '#d8a878', arch: 1 }); b.arch(x + 1, F - 34, 5, 12, 1, (X, Y, i, j) => j % 4 === 3 || i === 2 ? tones('#3a3040')[1] : tones((j >> 2) % 2 ? c : GOLD)[3], 1); }
  b.door(33, F - 30, 15, 28, { frame: '#d8a878', col: '#5a3a28', d: 4, z: 5, arch: true }); b.fill(28, F - 42, 25, 7, 7, plain('#d8a878', 0.75), tri(25, 7)); stairs(b, 40.5, F, 24, 3, '#d8ccb8', 12); b.box(4, F - 5, 52, 5, 2, rubble(FORT, 6)); b.win(63, F - 24, 7, 10, { frame: '#d8a878', bars: '#4a3a3a', z: 5 }); b.leaf(3, F - 20, 13, 19, '#e0506a', 4); b.pot(56, F, '#b8623f', '#f0c040');
});
const factory = make(112, 70, (b, F) => {   // a trading post: a strong store below, tiled roof, goods coming and going
  const W = plaster('#ecdcc0', { worn: 0.26, seed: 5, under: rubble(FORT, 6) }); b.box(6, F - 44, 100, 44, 0, W); b.quoins(6, F - 40, 40, '#d0b48c'); b.quoins(106, F - 40, 40, '#d0b48c', 1); for (const x of [32, 74]) b.fill(x, F - 38, 7, 38, 5, rubble(FORT, 6), (i, j) => -Math.max(0, 6 - j) * 0.7);
  b.arch(43, F - 33, 26, 33, 4, ashlar('#d0b48c', 7, 5)); b.arch(46, F - 30, 20, 30, -9, dark); for (const x of [43, 64]) b.box(x, F - 24, 5, 24, 6, wood('#7a5a3a', 3)); crate(b, 49, F - 10, 7, 10, -4); sack(b, 61, F - 4, 4, '#d8c090'); for (const x of [15, 88]) { b.win(x, F - 31, 9, 11, { frame: '#d0b48c', bars: '#3a3440', shut: '#4a6a5a', lit: x < 50 }); }
  b.box(41, F - 41, 30, 6, 8, wood('#8a5634', 7, false)); for (let k = 0; k < 4; k++) b.box(44 + k * 7, F - 39, 4, 2, 9, GOLD); b.roof(0, F - 61, 112, 18, TILE, { peak: 0.12, z: 14, moss: 1 }); for (const x of [30, 82]) { b.box(x - 5, F - 60, 10, 9, 20, W); b.box(x - 2, F - 57, 5, 6, 12, dark); b.roof(x - 8, F - 65, 16, 6, TILE, { peak: 0.36, z: 25 }); }
  barrel(b, 6, F - 10, 10); barrel(b, 14, F - 10, 10); barrel(b, 10, F - 19, 9); crate(b, 84, F - 11, 13, 11, 10); crate(b, 96, F - 9, 12, 9, 11); crate(b, 88, F - 20, 11, 9, 9); sack(b, 78, F - 5, 5); b.lantern(71, F - 30);
});
const stilt = o => make(80, 86, (b, F) => {   // a Malay house: woven walls, a saddle of palm thatch, a ladder to the porch
  b.box(8, F - 20, 64, 16, -10, dark); for (const x of [8, 26, 51, 69]) b.box(x, F - 23, 4, 23, 5, round('#8a6444')); b.box(4, F - 27, 72, 5, 11, wood('#b88a58', 11, false)); const t = tones(o.mat); b.box(9, F - 46, 62, 20, 0, (X, Y, i, j) => ((i >> 2) + (j >> 2)) % 2 ? t[2 + (i % 4 === 0)] : t[1 + (j % 4 === 0)]);
  b.box(33, F - 44, 14, 18, -5, dark); b.fill(33, F - 44, 14, 9, 2, (X, Y, i, j) => tones(o.cloth)[(i + j) % 5 === 0 ? 4 : i % 7 === 6 ? 1 : 2], (i, j) => j < 7 || i % 7 < 5); for (const x of [15, 55]) { b.win(x, F - 42, 10, 10, { frame: '#8a5e3a', lit: o.lit === x }); b.box(x - 1, F - 45, 12, 4, 6, thatched2('#b8944c')); }
  rail(b, 4, F - 34, 26, 8, 14, '#c89a60', 5); rail(b, 50, F - 34, 26, 8, 14, '#c89a60', 5); for (const x of [4, 28, 49, 73]) b.box(x, F - 46, 3, 20, 13, round('#8a6444')); b.box(35, F - 27, 2, 27, 15, round('#9a7048')); b.box(44, F - 27, 2, 27, 15, round('#9a7048')); for (let k = 0; k < 6; k++) b.box(35, F - 24 + k * 4, 11, 2, 15 + k * 0.6, plain('#e0b478', 0.75));
  sweep(b, 0, 7, 80, 23, o.roof, { thatch: 1, top: 30, lift: 7, bend: 1.05, plain: 1, trim: '#e0c484', z: 18 }); for (const s of [-1, 1]) { line(b, 40 + s * 30, 7, 40 + s * 38, 0, 23, '#8a6444'); line(b, 40 + s * 31, 8, 40 + s * 36, 0, 23, '#c89a60'); } for (const x of [20, 40, 58]) line(b, x, 8, x + (x - 40) * 0.2, 27, 22, '#8a6a3c'); o.more(b, F);
});
const thatched2 = hex => (X, Y, i, j) => step(tones(hex), 0.7 - j * 0.12 + (hash(i, j, 4) - 0.5) * 0.4, X, Y);

// ---------------------------------------------------------------- Beijing
const PINKW = (X, Y, i, j) => step(tones('#b03630'), 0.6 + (noise(X, Y, 14, 5) - 0.5) * 0.4 - (j % 8 === 7 ? 0.16 : 0), X, Y), GLAZE = '#d89a30';
const gateB = make(240, 111, (b, F) => {   // the great gate of the palace, yellow tile over red walls
  b.box(2, F - 49, 236, 49, 0, PINKW); b.box(0, F - 52, 240, 4, 7, plain('#e0a030', 0.8)); b.box(0, F - 48, 240, 2, 5, plain('#4f8a6a', 0.7)); b.box(1, F - 7, 238, 7, 4, ashlar('#d8d0c4', 14, 5)); b.box(1, F - 9, 238, 2, 6, plain('#f0e8dc', 0.8)); rail(b, 2, F - 60, 236, 8, 6, '#f0e8dc', 6);
  for (const [cx, w, h] of [[24, 14, 24], [72, 18, 29], [120, 26, 34], [168, 18, 29], [216, 14, 24]]) { b.arch(cx - w / 2 - 4, F - h - 4, w + 8, h + 4, 6, ashlar('#e8e0d0', 6, 5)); b.arch(cx - w / 2, F - h, w, h, -10, dark); b.fill(cx - w / 2, F - h * 0.7, w, Math.ceil(h * 0.7), -3, (X, Y, i, j) => i === w >> 1 ? tones('#5a1a1c')[0] : i % 4 === 2 && j % 5 === 2 ? tones(GOLD)[4] : tones('#a02c2a')[2]); }
  b.box(34, F - 73, 172, 15, 2, plain('#7a2c2c', 0.45)); for (let k = 0; k < 11; k++) { const x = 38 + k * 15.2; if (k === 5) continue; lattice(b, Math.round(x), F - 71, 11, 13, RED, 4, k % 3 === 0); } doors(b, 120, F - 58, 13, 12, '#8a2a28', 6); pillars(b, 34, F - 73, 172, 15, 11, RED, 11); beamE(b, 34, F - 76, 172, 12);
  sweep(b, 20, F - 88, 200, 13, GLAZE, { z: 26, top: 74, lift: 7, trim: '#f0cc68', plain: 1 }); b.box(58, F - 92, 124, 6, 22, plain('#7a2c2c', 0.45)); beamE(b, 56, F - 92, 128, 24); sweep(b, 44, F - 102, 152, 13, GLAZE, { z: 38, top: 44, lift: 6, trim: '#f0cc68' }); board(b, 120, F - 85, 26, 44); for (const x of [48, 94, 140, 186]) redLamp(b, x, F - 44, 14);
});
const hutong = (w, o) => make(80, 72, (b, F) => {   // the street gate of a courtyard house in grey brick
  const G = brick('#949098', 7, 4); b.box(5, F - 32, 70, 32, 0, G); b.box(4, F - 36, 72, 5, 5, tiles(SLATE)); b.box(5, F - 6, 70, 6, 2, ashlar('#a8a29c', 10, 5)); b.box(22, F - 42, 36, 42, 5, G); b.box(26, F - 34, 28, 34, 2, plain('#7a2c2c', 0.5)); doors(b, 40, F, 18, 24, '#b03028', 6); beamE(b, 24, F - 38, 32, 10, o.a, o.c); pillars(b, 24, F - 36, 32, 36, 1, RED, 11);
  sweep(b, 12, F - 61, 56, 22, SLATE, { top: 20, lift: 6, trim: '#b0acb0', z: 22 }); for (const x of [8, 62]) { b.fill(x, F - 24, 11, 12, 3, plain('#d8cfc0', 0.6), o.moon ? (i, j) => Math.hypot(i - 5, j - 5.5) < 5.8 : null); b.fill(x + 1, F - 23, 9, 10, -3, (X, Y, i, j) => (i + j) % 4 === 0 || (i - j + 40) % 4 === 0 ? tones('#6a4a3a')[1] : (o.lit === x ? glow : dark)(X, Y, i, j, 9, 10), o.moon ? (i, j) => Math.hypot(i - 4, j - 4.5) < 4.7 : null, o.lit === x); }
  for (const x of [25, 49]) redLamp(b, x, F - 33, 20); board(b, 40, F - 32, 18, 13, '#2a2438'); for (const x of [24, 56]) { b.ball(x, F - 5, 4, 5, 15, '#c8c0b4'); b.box(x - 4, F - 3, 8, 3, 16, plain('#a8a29c', 0.6)); } stairs(b, 40, F, 22, 2, '#d8d0c4', 13); o.more(b, F);
});
const pagoda = o => make(48, o.h || 96, (b, F) => {   // three floors, each with its own curved roof
  const cx = 24, fl = (y, w, h, z, open) => { b.box(cx - w / 2, y, w, h, z, plain(o.wall, 0.5)); if (!open) for (const x of [-1, 1]) lattice(b, Math.round(cx + x * w * 0.24 - 3.5), y + 3, 7, h - 4, o.col, z + 1, x > 0 || o.lit); pillars(b, cx - w / 2, y, w, h, 2, o.col, z + 5, [1]); beamE(b, cx - w / 2, y - 1, w, z + 5, o.a, o.c); };
  b.box(3, F - 7, 42, 7, 14, ashlar('#c8c0b4', 9, 4)); b.box(2, F - 8, 44, 2, 17, plain('#ece4d8', 0.8)); fl(F - 28, 30, 21, 0, 1); for (const x of [11, 31]) lattice(b, x, F - 24, 6, 16, o.col, 2, 1); doors(b, 24, F - 7, 9, 15, o.door, 3); stairs(b, 24, F, 14, 3, '#e0d8cc', 18); sweep(b, 0, F - 41, 48, 13, o.roof, { top: 14, lift: 6, plain: 1, z: 20, trim: o.trim });
  fl(F - 52, 24, 13, 12); sweep(b, 4, F - 64, 40, 12, o.roof, { top: 11, lift: 6, plain: 1, z: 30, trim: o.trim }); fl(F - 73, 18, 11, 24); sweep(b, 8, F - 84, 32, 11, o.roof, { top: 4, lift: 5, plain: 1, z: 40, trim: o.trim }); b.box(23, F - 93, 2, 11, 44, GOLD); for (let k = 0; k < 3; k++) b.ball(24, F - 85 - k * 3, 3 - k * 0.7, 1, 45, GOLD); for (const x of [1, 44]) b.ball(x + 1, F - 28, 1.3, 2, 24, GOLD);
});
const workshopB = make(144, 88, (b, F) => {   // a craft workshop: open bays with the work laid out, a clock over the door
  b.box(8, F - 44, 128, 40, 0, brick('#a09aa0', 7, 4)); b.box(6, F - 6, 132, 6, 8, ashlar('#c8c0b4', 13, 5)); b.box(5, F - 7, 134, 2, 10, plain('#ece4d8', 0.8));
  for (const [x, s] of [[14, 0], [38, 1], [86, 2], [110, 3]]) { b.box(x, F - 37, 20, 30, -8, s % 3 ? glow : dark, s % 3); b.box(x, F - 25, 20, 1, -4, '#a87c50'); for (let k = 0; k < 4; k++) b.ball(x + 3 + k * 5, F - 28, 2, 2.6, -3, s === 0 ? ['#4f7ab0', '#f0ece0'][k % 2] : s === 1 ? ['#c8322e', GOLD][k % 2] : s === 2 ? ['#8ab0a0', '#e0e8dc'][k % 2] : ['#d8a040', '#7a4a2c'][k % 2]); b.box(x + 1, F - 15, 18, 8, 3, wood('#94603a', 6)); b.box(x, F - 16, 20, 2, 6, plain('#c89a60', 0.8)); if (s === 1) cloth(b, x + 5, F - 16, ['#3a6a9a', '#d8b050'], 9, 8); else if (s === 2) { b.ball(x + 6, F - 20, 3, 4, 8, '#f0ece0'); b.ball(x + 14, F - 19, 3, 3, 8, '#4f7ab0'); } else if (s === 3) { b.ball(x + 9, F - 20, 4, 4, 8, GOLD); b.ball(x + 9, F - 20, 2, 2, 9, '#4a3a4a'); } else jarsE(b, x + 6, F - 14, 2); }
  b.box(62, F - 42, 20, 38, 1, plain('#7a2c2c', 0.5)); doors(b, 72, F - 6, 15, 23, '#3a5a7a', 6); pillars(b, 9, F - 42, 126, 36, 5, RED, 13); beamE(b, 9, F - 46, 126, 14, JADE, BLUE); sweep(b, 0, F - 74, 144, 28, SLATE, { top: 52, lift: 8, trim: '#c8b068', z: 28, bend: 1.5 });
  b.ball(72, F - 46, 8, 8, 40, GOLD); b.ball(72, F - 46, 6, 6, 41, '#f8f2dc'); b.box(71.5, F - 51, 1, 5, 42, '#3a3040'); b.box(72, F - 47, 4, 1, 42, '#3a3040'); for (const x of [57, 82]) redLamp(b, x, F - 39, 22); stairs(b, 72, F, 24, 3, '#e0d8cc', 14); b.box(94, F - 80, 11, 14, 22, brick('#a09aa0', 5, 3)); b.box(92, F - 82, 15, 3, 25, plain('#c8c0b4', 0.7));
});
const cellsB = make(208, 48, (b, F) => {   // one little cell for each candidate, a board to write on and a blanket
  b.box(3, F - 29, 202, 29, 0, plaster('#d8ccb8', { worn: 0.2, seed: 6, under: brick('#949098', 6, 3) })); for (let k = 0; k < 14; k++) { const x = 7 + k * 14, mid = k === 6 || k === 7; if (mid) { if (k === 6) { b.box(94, F - 27, 21, 27, 3, plain('#7a2c2c', 0.5)); doors(b, 104, F, 13, 20, '#8a2f2c', 6); } continue; }
    b.box(x, F - 23, 11, 20, -9, k % 5 === 2 ? glow : dark, k % 5 === 2); b.box(x, F - 11, 11, 2, 2, plain('#b88a58', 0.8)); if (k % 3 === 0) b.box(x + 2, F - 13, 6, 2, 3, '#f4ecd8'); else if (k % 3 === 1) { b.ball(x + 5, F - 14, 2.6, 2.6, -2, '#d8a47c'); b.box(x + 2, F - 18, 6, 3, -1, '#22202c'); b.box(x + 2, F - 12, 7, 2, -2, '#3a5a8a'); } else b.box(x + 7, F - 15, 1, 4, 3, '#8a5a34');
    b.box(x + 3, F - 28, 5, 4, 3, plain('#ece0c8', 0.6)); b.box(x + 4, F - 27, 3, 1, 4, '#8a2f2c'); b.box(x + 11, F - 25, 3, 25, 4, round('#a09aa0')); }
  b.box(3, F - 3, 202, 3, 5, ashlar('#b0a89c', 12, 3)); b.fill(0, F - 44, 208, 15, 13, tiles(SLATE), (i, j) => i >= (14 - j) * 0.5 && i < 208 - (14 - j) * 0.5); b.box(0, F - 30, 208, 2, 13, (X, Y, i) => i % 4 < 2 ? tones('#a8b0bc')[3] : tones(SLATE)[0]); b.box(5, F - 46, 198, 3, 16, (X, Y, i, j) => i % 7 === 6 ? tones(SLATE)[0] : tones(SLATE)[j ? 2 : 4]); for (const x of [3, 199]) b.box(x, F - 48 + 3, 6, 5, 17, plain('#a8b0bc', 0.7)); redLamp(b, 92, F - 26, 18); redLamp(b, 113, F - 26, 18);
});
const towerB = make(48, 80, (b, F) => {   // the examiners look down on the rows from here
  b.box(9, F - 22, 30, 22, 0, brick('#949098', 6, 4)); b.box(7, F - 4, 34, 4, 3, ashlar('#b0a89c', 8, 4)); doors(b, 24, F, 11, 16, '#8a2f2c', 3); b.box(4, F - 27, 40, 4, 12, wood('#a87048', 9, false)); rail(b, 4, F - 34, 40, 8, 14, '#c8583e', 5); b.box(11, F - 44, 26, 18, 0, plain('#7a2c2c', 0.4)); for (const x of [13, 27]) lattice(b, x, F - 43, 8, 15, RED, 2, 1); b.box(21, F - 43, 6, 16, -4, dark); pillars(b, 6, F - 45, 36, 20, 1, RED, 13); beamE(b, 6, F - 47, 36, 13); sweep(b, 0, F - 65, 48, 18, SLATE, { top: 12, lift: 6, trim: '#c8b068', z: 24, pearl: 1 }); redLamp(b, 3, F - 43, 26); redLamp(b, 40, F - 43, 26);
});

// ---------------------------------------------------------------- Nagasaki
const shoji = (b, x, y, w, h, z, lit) => b.box(x, y, w, h, z, (X, Y, i, j) => i % 12 === 0 || i === w - 1 || j === 0 || j === h - 1 ? tones(DARKWOOD)[1] : i % 4 === 0 || j % 6 === 0 ? tones('#a88a68')[2] : lit && (i / 12 | 0) % 2 === lit - 1 ? tones('#f8d890')[3] : step(tones(PAPER), 0.6 + (hash(X, Y, 1) - 0.5) * 0.12, X, Y), lit);
const gableJ = (b, cx, y, w, h, z) => b.fill(cx - w / 2, y, w, h, z, (X, Y, i, j) => { const e = (w / 2) * ((j + 1) / h) ** 1.5 - Math.abs(i + 0.5 - w / 2); return e < 2.4 ? tones('#a8b0bc')[e < 1 ? 1 : 3] : j > h - 3 ? tones(DARKWOOD)[2] : Math.abs(i - w / 2) < 1.5 ? tones(DARKWOOD)[3] : tones(PAPER)[2]; }, (i, j) => Math.abs(i + 0.5 - w / 2) <= (w / 2) * ((j + 1) / h) ** 1.5);
const koshi = (b, x, y, w, h, z, lit) => { b.box(x, y, w, h, z - 3, lit ? glow : dark, lit); for (let i = 0; i < w; i += 3) b.box(x + i, y, 1, h, z, tones('#7a5a44')[3]); b.box(x - 1, y - 1, w + 2, 2, z + 1, plain('#8a6448', 0.7)); b.box(x - 1, y + h - 1, w + 2, 2, z + 1, plain('#8a6448', 0.6)); };
const noren = (b, x, y, w, h, z, c, mark = WHITE) => { b.box(x - 1, y - 1, w + 2, 1, z + 1, '#a87c50'); b.fill(x, y, w, h, z, (X, Y, i, j) => Math.hypot((i % 9) - 4, j - h / 2) < 2 ? tones(mark)[3] : tones(c)[i % 9 === 8 ? 0 : j < 2 ? 4 : 2], (i, j) => j < 3 || i % 9 < 8); };
const crest = (b, x, y, z, c = '#2f3f6a') => { b.box(x, y, 9, 17, z, plain(c, 0.55)); b.ball(x + 4.5, y + 7, 3, 3, z + 1, '#f4ecd8'); b.ball(x + 4.5, y + 7, 1.2, 1.2, z + 2, c); };
const hallN = make(176, 104, (b, F) => {   // the town hall: raised floor, paper screens, a great roof with its porch
  for (let x = 8; x < 168; x += 10) b.box(x, F - 8, 4, 8, 6, round(DARKWOOD)); b.box(6, F - 8, 164, 6, -8, dark); b.box(10, F - 40, 156, 30, 0, plain(PAPER, 0.4)); shoji(b, 13, F - 37, 49, 27, 1.5, 1); shoji(b, 114, F - 37, 49, 27, 1.5, 2); b.box(4, F - 12, 168, 5, 12, wood('#b88a5c', 13, false)); b.box(74, F - 38, 28, 28, -7, dark);
  b.box(78, F - 34, 20, 15, -6, (X, Y, i, j) => { const m = 8 + Math.sin(i / 3) * 2; return Math.hypot(i - 14, j - 4) < 2.4 ? tones('#d8503c')[3] : j > m ? tones('#4a7a7a')[2] : tones('#e8d090')[3]; }); for (const x of [10, 36, 62, 72, 101, 112, 138, 163]) b.box(x, F - 42, 3, 32, 9, round(DARKWOOD)); b.box(8, F - 46, 160, 5, 10, wood('#6a4a3c', 14, false));
  sweep(b, 0, F - 87, 176, 38, SLATE, { top: 60, lift: 8, trim: '#a8b0bc', z: 22, bend: 1.4 }); gableJ(b, 88, F - 80, 44, 21, 30); b.ball(88, F - 66, 3, 3, 33, GOLD); sweep(b, 56, F - 56, 64, 15, SLATE, { top: 9, lift: 7, trim: '#c8b068', z: 36, plain: 1, bend: 1.2 }); for (const x of [64, 109]) { b.box(x, F - 40, 4, 40, 24, round('#6a4a3c')); b.box(x - 1, F - 3, 6, 3, 26, plain('#a8a29c', 0.7)); } crest(b, 48, F - 42, 14); crest(b, 119, F - 42, 14);
  b.box(70, F - 41, 36, 8, 26, plain('#4a3a5c', 0.5)); for (let k = 0; k < 4; k++) b.ball(74.5 + k * 9, F - 37, 2, 2, 27, '#f4ecd8'); stairs(b, 88, F, 30, 5, '#d0a472', 18); for (const x of [66, 107]) hang(b, x, F - 38, 30);
});
const houseJ = o => make(112, 76, (b, F) => {   // a wide low house round a garden gate, white plaster and dark beams
  b.box(8, F - 36, 96, 36, 0, plaster(o.wall || '#f0eadc', { worn: 0.06, seed: o.s })); b.box(8, F - 9, 96, 9, 1.5, o.foot ? ((X, Y, i, j) => (i + j) % 8 < 2 || (i - j + 128) % 8 < 2 ? tones('#f0eadc')[3] : tones('#4a5064')[2]) : ashlar('#8a8680', 10, 5)); for (const x of [8, 40, 69, 101]) b.box(x, F - 36, 3, 36, 3, round(DARKWOOD)); b.box(8, F - 38, 96, 3, 4, wood('#6a4a3c', 12, false));
  if (o.lattice) { koshi(b, 14, F - 29, 22, 17, 3, 1); koshi(b, 76, F - 29, 22, 17, 3); } else { shoji(b, 13, F - 31, 25, 21, 1.5, 1); shoji(b, 74, F - 31, 25, 21, 1.5, 2); } b.box(45, F - 30, 22, 30, -7, dark); b.box(45, F - 30, 9, 30, -3, (X, Y, i, j) => i % 4 === 0 || j % 7 === 0 ? tones('#8a6448')[2] : tones('#e8c888')[3], 1); noren(b, 45, F - 31, 22, 11, 5, o.c, o.m);
  b.box(3, F - 12, 40, 3, 11, wood('#b88a5c', 10, false)); b.box(69, F - 12, 40, 3, 11, wood('#b88a5c', 10, false)); for (const x of [5, 38, 71, 104]) b.box(x, F - 9, 3, 9, 9, round('#7a5a44')); sweep(b, 0, F - 70, 112, 33, o.roof || SLATE, { top: 36, lift: 6, trim: '#a8b0bc', z: 20, bend: 1.4 }); gableJ(b, 56, F - 66, 28, 14, 27); sweep(b, 35, F - 45, 42, 9, o.roof || SLATE, { top: 7, lift: 4, trim: '#a8b0bc', z: 28, plain: 1 }); b.box(44, F - 2, 24, 2, 10, plain('#b8b0a4', 0.8)); o.more(b, F);
});
const machiya = o => make(80, 80, (b, F) => {   // a shop with rooms above: slatted windows, a cloth curtain, goods inside
  b.box(6, F - 64, 68, 64, 0, wood('#8a6448', 5)); for (const x of [6, 25, 52, 71]) b.box(x, F - 62, 3, 62, 3, round(DARKWOOD)); koshi(b, 11, F - 54, 13, 14, 3, o.lit === 1); koshi(b, 30, F - 54, 20, 14, 3, 1); koshi(b, 56, F - 54, 13, 14, 3, o.lit === 2); b.fill(1, F - 38, 78, 10, 13, tiles(SLATE), (i, j) => i >= (9 - j) * 0.6 && i < 78 - (9 - j) * 0.6); b.box(1, F - 28, 78, 2, 13, (X, Y, i) => i % 4 < 2 ? tones('#a8b0bc')[3] : tones(SLATE)[0]);
  b.box(28, F - 26, 24, 26, -8, dark); for (const y of [F - 19, F - 12]) b.box(29, y, 9, 1, -5, '#a87c50'); for (let k = 0; k < 6; k++) b.ball(31 + (k % 3) * 3, F - 21 + (k / 3 | 0) * 7, 1.4, 1.8, -4, ['#c8583e', '#e0d8c0', '#5a7a9a'][k % 3]); noren(b, 28, F - 27, 25, 10, 5, o.c, o.m); koshi(b, 9, F - 24, 16, 16, 3); koshi(b, 56, F - 24, 15, 16, 3, 1); b.box(6, F - 4, 22, 4, 4, ashlar('#8a8680', 8, 4)); b.box(53, F - 4, 21, 4, 4, ashlar('#8a8680', 8, 4)); b.box(28, F - 2, 24, 2, 6, plain('#b8b0a4', 0.8));
  sweep(b, 0, F - 77, 80, 19, SLATE, { top: 28, lift: 4, trim: '#a8b0bc', z: 20, bend: 1.3 }); o.more(b, F);
});
const forgeN = make(80, 58, (b, F) => {   // the gunsmith's forge, open to the street, barrels in a rack
  b.box(7, F - 32, 66, 32, 0, wood('#7a5a44', 5)); b.box(11, F - 27, 58, 27, -9, dark); b.box(13, F - 19, 21, 19, -3, rubble('#8a7a70', 6)); b.arch(17, F - 14, 13, 14, -5, (X, Y, i, j) => step(tones('#f08a30'), 0.3 + j / 16 + (hash(X, Y, 3) - 0.5) * 0.3, X, Y), 1); b.ball(23, F - 5, 4, 3, 1, '#ffe080'); b.box(19, F - 47, 10, 22, 17, rubble('#8a7a70', 5)); b.box(17, F - 49, 14, 3, 20, plain('#6a6068', 0.7));
  b.box(38, F - 9, 9, 3, 4, plain('#6a7280', 0.8)); b.box(40, F - 6, 5, 6, 3, plain('#4a4c58', 0.6)); b.box(36, F - 10, 4, 2, 4, plain('#8a94a0', 0.8)); b.box(51, F - 24, 16, 2, -1, '#a87c50'); b.box(51, F - 9, 16, 2, -1, '#a87c50'); for (let k = 0; k < 5; k++) { b.box(52 + k * 3, F - 25, 1, 18, 1, tones('#a8b4c0')[3]); b.box(52 + k * 3, F - 10, 2, 7, 1, tones('#8a5634')[3]); }
  for (const x of [7, 34, 48, 70]) b.box(x, F - 33, 3, 33, 6, round(DARKWOOD)); b.box(5, F - 35, 70, 3, 8, wood('#6a4a3c', 11, false)); noren(b, 51, F - 33, 19, 6, 9, '#3a4a5c'); sweep(b, 0, F - 53, 80, 18, SLATE, { top: 30, lift: 4, trim: '#a8b0bc', z: 16, bend: 1.3 }); b.box(66, F - 9, 9, 9, 9, round('#8a6448')); b.box(67, F - 9, 7, 2, 10, '#6aa0b0'); for (let k = 0; k < 4; k++) b.ball(4 + k * 3, F - 3 - (k % 2) * 2, 3, 2.6, 10, '#3a3440');
});
const dutchhouse = make(112, 88, (b, F) => {   // a merchant's house from Holland: a stepped brick gable and tall windows
  const B = brick('#b0503c', 7, 4); b.box(6, F - 42, 100, 42, 0, B); b.roof(2, F - 58, 108, 17, '#8a4a3c', { peak: 0.08, z: 8 }); b.box(6, F - 5, 100, 5, 2, ashlar('#b8b0a4', 11, 5)); for (const x of [6, 36, 74, 104]) b.quoins(x, F - 40, 36, '#ecdcc0', x === 36 || x === 104);
  const st = (g, z, m) => { for (let k = 0; k < 5; k++) b.box(56 - 20 + k * 4 - g, F - 50 - k * 7 - g, 40 - k * 8 + g * 2, 60, z, m); }; st(2, 10, plain('#ecdcc0', 0.75)); st(0, 11, B); b.box(37, F - 46, 38, 46, 11, B); b.box(35, F - 45, 42, 3, 14, plain('#ecdcc0', 0.75));
  for (const x of [13, 84]) { b.win(x, F - 34, 14, 21, { frame: '#f4ecdc', panes: '#f4ecdc', shut: '#2f6a4a', lit: x < 50 }); b.box(x - 3, F - 38, 20, 3, 4, plain('#ecdcc0', 0.7)); } for (const x of [43, 60]) b.win(x, F - 62, 9, 13, { frame: '#f4ecdc', panes: '#f4ecdc', z: 11, lit: x > 50 }); b.win(52, F - 76, 8, 8, { frame: '#f4ecdc', arch: 1, z: 11 }); b.box(54.5, F - 79, 3, 2, 18, '#5a4034'); line(b, 56, F - 78, 56, F - 68, 18, '#c8b088');
  b.door(48, F - 30, 16, 28, { frame: '#ecdcc0', col: '#2f6a4a', d: 4, z: 12, arch: true }); stairs(b, 56, F, 26, 3, '#d8ccb8', 18); for (const x of [40, 70]) b.lantern(x, F - 28); stack(b, 90, F - 68, 9, 16, 12, B, '#ecdcc0', 2); stack(b, 14, F - 68, 9, 16, 12, B, '#ecdcc0', 2); barrel(b, 27, F - 10, 12); crate(b, 78, F - 10, 12, 10, 12); b.leaf(98, F - 26, 9, 25, '#e0506a', 6);
  flag(b, 56, 0, 9, (i, j) => tones(j < 3 ? '#d8762c' : j < 5 ? '#f4f0e4' : '#3a62a8')[3], 15, 20);
});

// ---------------------------------------------------------------- ships
const carrack = afloat(144, 104, b => {   // high castles fore and aft, red crosses on the sails
  mast(b, 40, 14, 60); mast(b, 72, 2, 74); mast(b, 110, 18, 54); for (const [m, l, r] of [[41, 24, 58], [73, 58, 92]]) for (const q of [l, l + 8, r - 8, r]) line(b, m, 10, q, 76, 3, '#5a4a48'); line(b, 111, 22, 126, 60, 3, '#5a4a48');
  hull(b, 6, 60, 132, 40, 4, '#9a6238', { top: u => u < 0.2 ? 2 + u * 20 : u > 0.72 ? 0 : 13, bow: 26, stern: 9, wale: '#4a3028', rail: '#d8a04c', band: (i, r) => i > 26 && i < 118 && i % 15 < 6 ? (r === 0 ? [216, 160, 76] : [30, 20, 34]) : tones('#b87a48')[2 + (r === 0)] });
  b.box(98, 50, 36, 12, 6, wood('#a86c40', 5)); b.box(96, 48, 40, 3, 11, plain('#d8a04c', 0.8)); for (const x of [103, 113, 123]) b.win(x, 53, 5, 6, { z: 6, frame: '#d8a04c', lit: 1 }); b.box(10, 54, 24, 9, 6, wood('#a86c40', 5)); b.box(8, 52, 28, 3, 10, plain('#d8a04c', 0.8)); b.box(134, 40, 3, 9, 8, '#5a4034'); b.box(132, 36, 7, 7, 10, '#ffd880', 1); for (const x of [104, 116, 128]) b.win(x, 66, 5, 6, { z: 8, frame: '#d8a04c', lit: 1 });
  line(b, 14, 58, 0, 44, 10, '#7a5438'); line(b, 14, 59, 0, 45, 10, '#5a3e2c'); sail(b, 26, 20, 30, 16, {}); sail(b, 24, 38, 34, 22, { mark: cross }); sail(b, 60, 8, 28, 18, {}); sail(b, 55, 30, 38, 32, { mark: cross }); lateen(b, 98, 24, 28, 26); pennant(b, 43, 9, 14, '#c0342c', '#f4ecdc'); pennant(b, 75, 0, 18, '#c0342c', '#c0342c'); pennant(b, 113, 13, 12, '#f4ecdc', '#c0342c');
});
const dutchship = afloat(112, 92, b => {   // a stout trader under the orange, white and blue
  mast(b, 32, 8, 54); mast(b, 62, 2, 60); mast(b, 90, 18, 42); for (const [m, l, r] of [[33, 20, 46], [63, 50, 78]]) for (const q of [l, l + 7, r - 7, r]) line(b, m, 10, q, 66, 3, '#5a4a48');
  hull(b, 5, 54, 102, 34, 4, '#7a4c34', { top: u => u < 0.16 ? 5 : u > 0.84 ? 0 : u > 0.7 ? 5 : 11, bow: 15, stern: 5, wale: '#2e2430', rail: '#e0b04c', band: (i, r) => i > 10 && i < 92 && i % 12 < 5 ? (r === 0 ? [226, 178, 80] : [30, 20, 34]) : tones('#d8a848')[r === 0 ? 3 : 2] }); for (const x of [80, 88, 96]) b.win(x, 59, 5, 6, { z: 8, frame: '#e0b04c', lit: 1 }); b.box(77, 55, 28, 2, 12, plain('#e0b04c', 0.8)); b.box(103, 45, 3, 6, 9, '#ffd880', 1);
  line(b, 11, 60, 0, 50, 10, '#7a5438'); line(b, 11, 61, 0, 51, 10, '#5a3e2c'); b.ball(8, 63, 3, 3, 9, '#e0b04c'); sail(b, 22, 14, 24, 16); sail(b, 19, 34, 29, 22); sail(b, 51, 8, 25, 18); sail(b, 47, 30, 32, 26); lateen(b, 83, 24, 21, 24);
  for (const [x, y] of [[35, 1], [65, 0], [92, 12]]) b.fill(x, y, 13, 8, 13, (X, Y, i, j) => { const k = j - Math.round(Math.sin(i / 3)); return tones(k < 3 ? '#d8762c' : k < 5 ? '#f4f0e4' : '#3a62a8')[2 + (Math.sin(i / 3) > 0 ? 1 : 0)]; }, (i, j) => { const s = Math.round(Math.sin(i / 3)); return j >= 1 + s && j < 7 + s; });
});
const junk = afloat(112, 92, b => {   // battened sails like folded fans, an eye painted on the bow
  mast(b, 24, 24, 40); mast(b, 54, 4, 60); mast(b, 88, 24, 36); hull(b, 4, 54, 104, 34, 4, '#8a4f30', { top: u => u < 0.5 ? Math.max(0, 10 - Math.pow((0.5 - u) * 2, 2) * 10) : Math.max(0, 10 - Math.pow((u - 0.5) * 2, 2) * 13), bow: 16, stern: 8, wale: '#5a2e24', rail: '#c8402c', band: (i, r) => i % 18 < 9 && i > 12 && i < 92 ? tones('#3f8a7a')[r === 0 ? 3 : 2] : tones('#e8d8b0')[2] });
  b.ball(17, 68, 4, 4, 9, '#f8f4e8'); b.ball(16, 68, 2, 2, 10, '#1a1424'); b.box(78, 46, 24, 14, 5, wood('#a8683c', 5)); for (const x of [82, 91]) b.win(x, 50, 5, 6, { z: 5, lit: 1, frame: '#d8a464' }); b.box(75, 42, 30, 5, 10, tiles('#5a6a7a')); b.box(103, 56, 3, 28, 9, wood('#7a4a30', 3));
  const bat = (x, y, w, h) => b.fill(x, y, w, h, 11, (X, Y, i, j) => j % 7 === 0 ? tones('#5a3024')[2] : j % 7 === 1 ? tones('#e09060')[4] : step(tones('#b85a3a'), 0.84 - i / w * 0.55 + (noise(i, j, 7, 3) - 0.5) * 0.2, X, Y), (i, j) => { const v = j / h; return i >= 5 * (1 - v) && i < w - 7 * (1 - v) * (1 - v) + (j % 7 === 0 ? 2 : 0) && j >= (1 - i / w) * 6 ? Math.sin(v * 3) * 2 : false; }); bat(8, 26, 28, 29); bat(36, 8, 40, 48); bat(78, 24, 22, 17); pennant(b, 57, 0, 16, '#c8402c', '#e8b040'); crate(b, 44, 57, 9, 7, 3); sack(b, 60, 60, 4);
});


export const BUILDINGS = {
  c16_kpalace: palaceK,
  c16_kshop: shopK('glass', { s: 2, cloth: '#2f7a8a', more: (b, F) => { b.pot(2, F, '#b8623f', '#e8b040'); } }),
  c16_kshopB: shopK('spice', { s: 5, cloth: '#c8583e', straw: '#b8944a', more: (b, F) => { sack(b, 5, F - 4, 4, '#d8c090'); sack(b, 75, F - 4, 4, '#c8a870'); } }),
  c16_kshopC: shopK('home', { s: 7, cloth: '#6a4a8a', wall: '#ecd8b0', straw: '#d0ac58', more: (b, F) => { b.leaf(68, F - 26, 10, 25, '#e0506a', 3); b.pot(1, F); } }),
  c16_kshop2: shopT('cloth', { s: 1, wall: '#f0e4cc', shut: '#2f7a8a', cloth: '#c8322e', lit: 17 }),
  c16_kshop2B: shopT('ivory', { s: 2, wall: '#e8c89a', shut: '#8a3a2c', cloth: '#2f7a5a', lit: 55, more: (b, F) => b.leaf(68, F - 30, 9, 29, '#e8c050', 5) }),
  c16_kshop2C: shopT('pilot', { s: 5, wall: '#d8dcd0', shut: '#3a5a8a', cloth: '#3a5a8a', lit: 17, more: (b, F) => { barrel(b, 1, F - 10, 14); } }),
  c16_stall0: stall('#c8322e', [1, 0]), c16_stall1: stall('#2a7a80', [0, 1]), c16_stall2: stall('#3a4a8a', [1, 2]),
  c16_fort: fortM, c16_bastion: bastion, c16_chapel: chapel, c16_factory: factory,
  c16_stilt: stilt({ mat: '#d0b070', cloth: '#c84a4a', roof: '#b8965a', lit: 15, more: (b, F) => { jarsE(b, 14, F, 2); b.box(56, F - 9, 14, 9, 6, plain('#c8a45a', 0.6)); } }),
  c16_stiltB: stilt({ mat: '#c09a68', cloth: '#3a6a9a', roof: '#a08452', lit: 55, more: (b, F) => { crate(b, 12, F - 11, 12, 11, 7); crate(b, 54, F - 9, 11, 9, 7); sack(b, 69, F - 5, 5); } }),
  c16_stiltC: stilt({ mat: '#c8b080', cloth: '#d8a040', roof: '#a89058', lit: 15, more: (b, F) => { b.fill(9, F - 9, 24, 8, 8, wood('#9a6a44', 8, false), (i, j) => Math.abs(i - 12) < 12 - j * j * 0.14); for (let k = 0; k < 4; k++) b.fill(54 + k * 4, F - 34, 3, 9, 16, round('#b0bcc4'), (i, j) => j < 7 || i !== 1); b.box(52, F - 35, 20, 1, 17, '#8a6444'); } }),
  c16_gate: gateB, c16_hutong: hutong(80, { a: JADE, c: BLUE, lit: 62, more: (b, F) => { b.leaf(3, F - 14, 9, 13, null, 4); } }), c16_hutongB: hutong(80, { a: BLUE, c: '#8a3a5a', moon: 1, lit: 8, more: (b, F) => { b.leaf(64, F - 46, 14, 14, '#f0c040', 6); jarsE(b, 66, F, 2); } }),
  c16_pagoda: pagoda({ roof: SLATE, wall: '#8a3230', col: '#c03a30', door: '#6a2428', a: JADE, c: BLUE, trim: '#c8b068', lit: 0 }),
  c16_pagodaJ: pagoda({ roof: '#4a5670', wall: '#e8dcc4', col: '#b8402f', door: '#6a3a30', a: '#8a4a34', c: GOLD, trim: '#a8b0bc', lit: 1 }),
  c16_workshop: workshopB, c16_cells: cellsB, c16_tower: towerB, c16_hall: hallN,
  c16_jhouse: houseJ({ s: 3, c: '#2f3f6a', foot: 1, more: (b, F) => { crest(b, 36, F - 36, 14, '#2f3f6a'); crest(b, 68, F - 36, 14, '#2f3f6a'); b.leaf(98, F - 18, 12, 17, null, 6); } }),
  c16_jhouseB: houseJ({ s: 6, c: '#8a3a2c', wall: '#d8c0a0', lattice: 1, roof: '#5a5668', more: (b, F) => { barrel(b, 4, F - 21, 14); barrel(b, 13, F - 21, 14); barrel(b, 9, F - 30, 13); sack(b, 90, F - 16, 4, '#d8b878'); sack(b, 98, F - 16, 4, '#d8b878'); hang(b, 40, F - 30, 16); hang(b, 70, F - 30, 16); } }),
  c16_machiya: machiya({ c: '#2f4a78', lit: 1, more: (b, F) => { hang(b, 24, F - 26, 15); b.pot(62, F, '#5a6a7a', '#e88a9a'); } }),
  c16_machiyaB: machiya({ c: '#8a3a2c', lit: 2, more: (b, F) => { hang(b, 53, F - 26, 15); barrel(b, 8, F - 10, 9); barrel(b, 16, F - 10, 9); } }),
  c16_machiyaC: machiya({ c: '#3f6a4a', lit: 0, more: (b, F) => { for (let k = 0; k < 3; k++) b.ball(60 + k * 5, F - 3, 2.6, 3, 10, ['#e0d8c8', '#5a7a9a', '#8a5a44'][k]); b.leaf(2, F - 22, 8, 21, null, 7); } }),
  c16_forge: forgeN, c16_dutchhouse: dutchhouse,
  c16_carrack: carrack, c16_dutchship: dutchship, c16_junk: junk,
};
export { shoji, gableJ, koshi, noren, crest };   // shared with chapter 21

// Unit 9, first island: Cold War Age. A rainy night in a divided world. The
// Brandenburg Gate and the Wall stand to the north under searchlights
// (chapter 26), a neon harbour lies to the west (chapter 25) and a lantern lit
// plaza to the east (chapter 27).

import { TILE } from '../tiles.js';
import { grid, homeGate, topic, O } from '../islandkit.js';
import { pen, road, paintLand, scatter, noise, rnd } from './unit6.js';
import { CAST as C25 } from '../../chapters/ch25/art.js';
import { CAST as C26 } from '../../chapters/ch26/art.js';
import { CAST as C27 } from '../../chapters/ch27/art.js';

const STEEL = ['#dfe6ee', '#a8b2c0', '#6c768a'];
const CONC = ['#c2c0c4', '#98969e', '#64626e'];
const DARK = ['#5a5668', '#3c3848', '#282432'];
const STONE = ['#e8dcc0', '#bfae90', '#837258'];
const WHITE = ['#fbf4e4', '#e4d8bc', '#b4a488'];
const TERRA = ['#e08a5a', '#bc5e38', '#7e3a24'];
const WOOD = ['#a8805a', '#76543c', '#4a3428'];
const GLOW = '#ffe0a0';

// ---------- the north ----------

// A far off city, only its shapes and a few windows. 120 x 84.
export const skyline = (seed, warm) => k => {
  const { P } = pen(k);
  for (let i = 0, x = 2; x < 110; i++) {
    const w = 14 + Math.floor(rnd(i, seed) * 14), t = 6 + Math.floor(rnd(i, seed, 1) * 40);
    P(O, x - 1, t - 1, w + 2, 85 - t); P(i % 2 ? '#2e2b4a' : '#3a3658', x, t, w, 84 - t); P('#504a74', x, t, 2, 84 - t);
    if (rnd(i, seed, 2) < 0.5) { P(O, x + (w >> 1) - 1, t - 7, 3, 7); P('#ff6a6a', x + (w >> 1), t - 7, 1, 2); }
    for (let y = t + 4; y < 78; y += 6) for (let wx = x + 3; wx < x + w - 3; wx += 5) if (rnd(wx, y, seed) < 0.28) P(warm ? '#e8b468' : '#8ab4d8', wx, y, 2, 3);
    x += w - 2;
  }
};

// The Brandenburg Gate with its chariot, lit from below. 196 x 122.
function brandenburg(k) {
  const { P, box, ball, line } = pen(k);
  k.shadow(8, 115, 184, 7, 0.5);
  box(4, 108, 188, 13, CONC); box(10, 103, 176, 7, STONE);
  for (const x of [0, 164]) {   // the two side houses
    box(x + 2, 66, 28, 40, STONE); box(x, 60, 32, 8, STONE);
    for (const wx of [8, 19]) { P(O, x + wx - 1, 76, 8, 20); P('#4a3a58', x + wx, 77, 6, 18); P(GLOW, x + wx, 88, 6, 7); }
  }
  for (let i = 0; i < 6; i++) {   // six columns, warm light between them
    const x = 34 + i * 25;
    if (i < 5) { P('#1e1830', x + 9, 46, 16, 58); P('rgba(255,190,110,0.32)', x + 9, 78, 16, 26); P('rgba(255,215,150,0.4)', x + 11, 92, 12, 12); }
    box(x, 46, 10, 58, STONE); for (const dx of [3, 6]) P(STONE[2], x + dx, 50, 1, 50);
    box(x - 2, 42, 14, 6, STONE); box(x - 2, 100, 14, 5, STONE);
  }
  box(28, 30, 140, 13, STONE); for (let x = 34; x < 162; x += 9) P(STONE[2], x, 33, 4, 7);
  box(42, 20, 112, 11, STONE); box(76, 14, 44, 7, STONE);
  const G = ['#8ad0b8', '#4e9a88', '#2e665c'];   // the green bronze chariot
  for (const dx of [-17, -6, 6, 17]) { ball(98 + dx, 10, 4, 3, G); line(98 + dx - 2, 12, 98 + dx - 3, 15, G[2], 2); line(98 + dx + 2, 12, 98 + dx + 2, 15, G[2], 2); ball(98 + dx + 3, 6, 2, 2, G); }
  box(95, 2, 7, 10, G); line(102, 3, 108, 0, G[0], 2); ball(98, 2, 2, 2, G);
  k.L(98, 96, 74, [255, 190, 110], 0.85); k.L(40, 92, 30, [255, 190, 110], 0.5); k.L(156, 92, 30, [255, 190, 110], 0.5);
}

// A run of the Wall: round top, sprayed all over. 92 x 40.
const wallRun = seed => k => {
  const { P, line, ball } = pen(k);
  k.shadow(2, 36, 90, 4, 0.5);
  const COL = ['#ff5a6a', '#ffc830', '#40c8f0', '#6ae070', '#e070e0', '#ff8a30'];
  for (let i = 0; i < 9; i++) {
    const x = 1 + i * 10;
    P(O, x, 7, 11, 31); P(CONC[1], x + 1, 8, 9, 29); P(CONC[0], x + 1, 8, 2, 29); P(CONC[2], x + 8, 8, 2, 29);
    P(O, x - 1, 3, 13, 6); P(CONC[0], x, 4, 11, 4); P(CONC[2], x, 7, 11, 1);
  }
  for (let i = 0; i < 16; i++) {
    const x = 3 + Math.floor(rnd(i, seed) * 80), y = 12 + Math.floor(rnd(i, seed, 1) * 18), c = COL[i % 6], w = 4 + Math.floor(rnd(i, seed, 2) * 9);
    if (i % 3 === 0) ball(x + 3, y + 3, 4, 3, [c, c, c], O);
    else if (i % 3 === 1) { line(x, y + 8, x + w, y, c, 2); line(x, y, x + w, y + 8, COL[(i + 2) % 6], 1); }
    else { P(c, x, y, w, 4); P('#ffffff', x + 1, y + 1, 2, 1); P(c, x + 2, y + 4, 1, 4); }
  }
};

// A watchtower, its lamp swung out over the strip. 46 x 92.
function tower(k) {
  const { P, box, line, trap } = pen(k);
  k.shadow(10, 86, 30, 5, 0.5);
  trap(23, 34, 12, 18, 56, CONC);
  for (const y of [46, 62]) { P(O, 20, y, 7, 7); P('#20182c', 21, y + 1, 5, 5); }
  box(4, 16, 38, 20, CONC); P(O, 7, 20, 32, 10); P(GLOW, 8, 21, 30, 8); for (const x of [15, 23, 31]) P(O, x, 20, 1, 10);
  P(O, 14, 23, 4, 6); P('#3a3048', 15, 24, 2, 5);
  box(2, 10, 42, 8, DARK); P(O, 22, 2, 2, 9); P('#ff5a5a', 21, 0, 4, 3);
  line(4, 12, 1, 6, O, 5); P('#fff4c8', 0, 3, 5, 5);
  k.L(3, 6, 26, [255, 244, 200], 1); k.L(23, 26, 30, [255, 210, 130], 0.6);
}

// A war broken house, a fire still going inside. 70 x 62.
function ruin(k) {
  const { P, box, bricks, line } = pen(k);
  k.shadow(4, 56, 62, 5, 0.5);
  [10, 6, 16, 26, 36, 30].forEach((t, i) => { const x = 8 + i * 9; P(O, x - 1, t - 1, 11, 59 - t); bricks(x, t, 9, 57 - t, '#8a6a68', '#54404a', '#a07c74'); P('#c0a8a0', x, t, 9, 2); });
  for (const [x, y] of [[13, 20], [13, 40], [33, 36]]) { P(O, x, y, 10, 13); P('#1c1020', x + 1, y + 1, 8, 11); }
  P('#e8602e', 34, 43, 8, 5); P('#ffc040', 36, 45, 4, 3);
  line(18, 14, 42, 38, O, 4); line(18, 15, 42, 38, WOOD[1], 2);
  for (const [x, y, w] of [[0, 50, 11], [50, 52, 13], [28, 54, 9], [61, 47, 8], [14, 55, 7]]) box(x, y, w, 7, CONC);
  k.L(38, 44, 30, [255, 140, 70], 0.8);
}

// Crossed steel beams that stop a tank. 30 x 22.
function hedgehog(k) {
  const { line } = pen(k);
  k.shadow(3, 17, 24, 3, 0.4);
  for (const [a, b, c, d] of [[3, 19, 27, 4], [4, 3, 26, 19], [15, 1, 15, 20]]) { line(a, b, c, d, O, 4); line(a, b, c, d, '#7a5a50', 2); line(a, b, c, d, '#c09a80', 1); }
}

// The checkpoint hut with its sign and sandbags. 44 x 46.
function checkpoint(k) {
  const { P, box, ball } = pen(k);
  k.shadow(3, 41, 40, 4, 0.45);
  box(6, 14, 30, 29, WHITE); box(3, 8, 36, 7, DARK);
  P(O, 10, 19, 22, 12); P(GLOW, 11, 20, 20, 10); P(O, 20, 19, 2, 12);
  box(8, 0, 26, 9, WHITE); P('#2a4a9a', 11, 3, 20, 1); P('#c8262c', 11, 5, 20, 2);
  for (const [x, y] of [[6, 41], [17, 42], [28, 41], [38, 41], [12, 36], [33, 36]]) ball(x, y, 5, 3, ['#cdb88a', '#a8936a', '#75654a']);
  k.L(21, 25, 30, [255, 215, 140], 0.7);
}

// The striped barrier arm, raised. 40 x 34.
function barrier(k) {
  const { P, box, line } = pen(k);
  k.shadow(3, 30, 16, 3, 0.4);
  box(3, 18, 9, 14, CONC);
  line(8, 20, 34, 3, O, 6); line(8, 20, 34, 3, '#f4f1e8', 4);
  for (let t = 0.12; t < 1; t += 0.26) P('#c8262c', Math.round(8 + 26 * t), Math.round(20 - 17 * t), 5, 4);
}

// A rocket on its pad, steaming, held by a red gantry. 60 x 100.
function rocket(k) {
  const { P, box, trap, ball, line } = pen(k);
  k.shadow(4, 92, 52, 6, 0.5);
  box(3, 86, 54, 13, CONC);
  for (let x = 7; x < 52; x += 8) P('#f4c430', x, 92, 4, 3);
  for (const x of [42, 52]) { P(O, x, 14, 4, 73); P('#d8503c', x + 1, 15, 2, 71); }
  for (let y = 18; y < 84; y += 10) { line(43, y, 54, y + 9, '#b83c30'); line(54, y, 43, y + 9, '#b83c30'); }
  line(42, 36, 32, 38, '#d8503c', 2);
  trap(23, 4, 2, 14, 16, TERRA); box(16, 19, 15, 58, STEEL); ball(23, 32, 3, 3, ['#c8f0ff', '#5a9ad8', '#2a5a9a']);
  box(16, 46, 15, 6, TERRA); box(16, 68, 15, 5, DARK);
  trap(12, 64, 1, 9, 19, TERRA); trap(34, 64, 1, 9, 19, TERRA); trap(23, 77, 9, 15, 7, DARK);
  for (const [x, y, r] of [[10, 85, 7], [23, 87, 8], [37, 84, 6], [3, 89, 4]]) ball(x, y, r, r - 2, ['#f4f1f8', '#c8c4d8', '#94909e'], null);
  k.L(23, 84, 38, [255, 170, 90], 0.9); k.L(48, 14, 18, [255, 90, 80], 0.8);
}

// ---------- the west ----------

// The great dish on its control hut. 108 x 100.
function dish(k) {
  const { P, box, ball, line } = pen(k);
  k.shadow(8, 93, 94, 7, 0.5);
  box(12, 62, 82, 35, STEEL); box(8, 57, 90, 7, CONC); box(6, 93, 94, 6, CONC);
  for (const x of [18, 34, 66, 80]) { P(O, x, 70, 12, 12); P('#7df0ff', x + 1, 71, 10, 10); P('#d8fbff', x + 2, 72, 3, 8); P('#3a7a9a', x + 6, 71, 1, 10); }
  P(O, 49, 72, 13, 23); P('#3a3a5a', 50, 73, 11, 22);
  line(54, 58, 54, 40, O, 10); line(54, 58, 54, 40, STEEL[1], 8); line(42, 58, 52, 44, STEEL[2], 3); line(68, 58, 57, 44, STEEL[2], 3);
  ball(47, 29, 36, 25, STEEL); ball(49, 31, 29, 19, ['#7a86a0', '#9aa6bc', '#c8d2e0'], null);
  for (const r of [10, 20]) for (let a = 0; a < 6.28; a += 0.06) P('#8a96ac', Math.round(49 + Math.cos(a) * r * 1.4), Math.round(31 + Math.sin(a) * r * 0.9));
  for (const [x, y] of [[20, 24], [46, 8], [72, 38]]) line(49, 31, x, y, '#5c667a');
  line(49, 31, 79, 6, O, 3); line(49, 31, 79, 6, STEEL[0], 1); ball(81, 5, 4, 4, ['#ffb0a0', '#e0503c', '#8a2a20']);
  for (let r = 9; r <= 19; r += 5) for (let a = -0.9; a < 0.5; a += 0.07) P('#7df0ff', Math.round(83 + Math.cos(a) * r), Math.round(7 + Math.sin(a) * r), 2, 1);
  k.L(52, 78, 46, [125, 240, 255], 0.75); k.L(81, 5, 18, [255, 100, 80], 0.9);
}

// A row of bright shops: televisions, records, a drinks sign. 100 x 66.
function shops(k) {
  const { P, box, ball } = pen(k);
  k.shadow(4, 60, 94, 5, 0.5);
  box(3, 20, 46, 44, ['#7a6aa8', '#564a82', '#382e58']); box(51, 14, 46, 50, ['#4a8a94', '#306470', '#1e424e']);
  box(1, 16, 50, 6, DARK); box(49, 9, 50, 7, DARK);
  for (const x of [8, 22, 36]) { P(O, x, 26, 9, 9); P(GLOW, x + 1, 27, 7, 7); }
  for (let x = 4; x < 48; x += 8) { P('#ff6aa8', x, 39, 4, 6); P('#fbf4e4', x + 4, 39, 4, 6); }
  P(O, 7, 46, 38, 17); P('#141020', 8, 47, 36, 15);
  for (const [x, c] of [[10, '#7df0ff'], [22, '#ff9ad8'], [34, '#ffe066']]) { box(x, 49, 9, 9, DARK); P(c, x + 2, 51, 5, 5); P('#ffffff', x + 2, 51, 2, 1); }
  P(O, 55, 19, 38, 14); P('#ff3a7a', 56, 20, 36, 12); for (const x of [60, 68, 76, 84]) { P('#ffffff', x, 23, 5, 7); P('#ff3a7a', x + 2, 25, 1, 3); }
  P(O, 57, 39, 34, 24); P('#ffd88a', 58, 40, 32, 22); P(O, 74, 39, 1, 24);
  ball(65, 50, 6, 6, ['#484060', '#28203c', '#181028']); ball(65, 50, 2, 2, ['#ffc830', '#e89a20', '#a86a10']);
  for (const y of [45, 52]) for (let x = 78; x < 88; x += 3) P(['#e8503c', '#3aa0d8', '#5ab85a', '#c060c8'][(x + y) % 4], x, y, 2, 5);
  k.L(73, 26, 34, [255, 70, 140], 0.9); k.L(26, 54, 30, [125, 220, 255], 0.7); k.L(74, 52, 30, [255, 205, 120], 0.6);
}

// Stacked shipping containers. 66 x 50.
function containers(k) {
  const { P, box } = pen(k);
  k.shadow(3, 45, 60, 4, 0.5);
  for (const [x, y, set] of [[2, 30, ['#e0705a', '#b84430', '#7a2a1c']], [34, 30, ['#5ab0c8', '#2f7f9a', '#1c5468']], [16, 13, ['#f4c860', '#d09a28', '#8a6414']]]) {
    box(x, y, 30, 17, set);
    for (let i = 4; i < 27; i += 4) P(set[2], x + i, y + 2, 1, 13);
    P('#f4f1e8', x + 10, y + 6, 10, 4); P(set[2], x + 11, y + 7, 8, 2);
  }
}

// A container ship tied up in the harbour. 112 x 58.
function ship(k) {
  const { P, box, line, trap } = pen(k);
  for (const [x, w] of [[10, 34], [62, 40], [28, 20]]) P('rgba(10,8,30,0.45)', x, 54, w, 3);
  trap(56, 34, 108, 84, 20, ['#8a4a58', '#62303e', '#40202c']); P('#f4f1e8', 4, 35, 104, 2);
  let i = 0;
  for (const y of [24, 14]) for (let x = y === 24 ? 8 : 20; x < 66; x += 15, i++) {
    const c = ['#e0705a', '#5ab0c8', '#f4c860', '#7ac070'][i % 4];
    box(x, y, 14, 11, [c, c, '#4a3448']); P(O, x + 4, y + 2, 1, 7); P(O, x + 9, y + 2, 1, 7);
  }
  box(78, 10, 24, 25, WHITE); box(75, 7, 30, 5, DARK);
  for (const y of [15, 25]) for (const x of [82, 89, 96]) P(GLOW, x, y, 4, 4);
  box(88, 0, 8, 8, TERRA); line(72, 33, 72, 2, O, 2); P('#ff5a5a', 71, 0, 4, 3);
  for (let x = 14; x < 100; x += 14) P(GLOW, x, 42, 3, 3);
  k.L(90, 22, 30, [255, 215, 140], 0.7); k.L(72, 2, 14, [255, 90, 80], 0.8);
}

// A dockside crane with a container on the hook. 62 x 96.
function crane(k) {
  const { P, box, line } = pen(k);
  k.shadow(8, 91, 34, 4, 0.45);
  for (const x of [10, 26]) { P(O, x, 18, 5, 75); P('#e8b030', x + 1, 19, 3, 73); }
  for (let y = 22; y < 88; y += 12) { line(12, y, 28, y + 11, '#b8841c'); line(28, y, 12, y + 11, '#b8841c'); }
  box(6, 8, 28, 13, ['#f8cc50', '#e8b030', '#9a7018']); P(GLOW, 10, 11, 9, 6);
  box(30, 10, 31, 5, ['#f8cc50', '#e8b030', '#9a7018']); line(20, 2, 58, 11, '#6c768a'); line(20, 2, 20, 9, O, 2);
  line(52, 15, 52, 36, '#20182c'); box(42, 36, 20, 12, ['#5ab0c8', '#2f7f9a', '#1c5468']);
  k.L(14, 14, 20, [255, 215, 140], 0.8);
}

// ---------- the east ----------

// A palace whose front is one long mural, flag on top. 114 x 100.
function mural(k) {
  const { P, box, ball, line } = pen(k);
  k.shadow(8, 93, 102, 6, 0.5);
  box(7, 36, 100, 59, ['#f0b888', '#d8905c', '#9a5a3a']); box(3, 29, 108, 9, TERRA); box(37, 18, 40, 13, TERRA); box(3, 93, 108, 6, STONE);
  P(O, 56, 0, 2, 19); ['#2f8a4a', '#fbf4e4', '#c8262c'].forEach((c, i) => P(c, 58 + i * 7, 1, 7, 11)); P('#8a5a2a', 67, 5, 3, 3);
  P(O, 14, 43, 86, 27); P('#3a7ab8', 15, 44, 84, 25);
  ball(57, 55, 10, 9, ['#fff0a0', '#f4c430', '#d89018'], null);
  for (let a = Math.PI; a < Math.PI * 2; a += 0.35) line(57, 55, Math.round(57 + Math.cos(a) * 21), Math.round(55 + Math.sin(a) * 10), '#f4c430');
  for (let x = 15; x < 99; x++) { const h = 8 + Math.round(Math.sin(x / 7) * 3); P(x % 30 < 15 ? '#3f8a4a' : '#2a6a3a', x, 69 - h, 1, h); }
  for (const [x, c] of [[23, '#c8262c'], [37, '#e8802e'], [77, '#c8262c'], [89, '#f4d03f']]) { P(O, x - 1, 54, 8, 15); P(c, x, 59, 6, 10); P('#8a5a3a', x + 1, 55, 4, 4); line(x + 3, 61, x + 9, 51, '#8a5a3a', 2); }
  for (const x of [13, 31, 75, 93]) { P(O, x, 75, 9, 14); P(GLOW, x + 1, 76, 7, 12); P('#7a4a2a', x + 4, 76, 1, 12); }
  P(O, 48, 73, 18, 21); P('#6a3a24', 49, 74, 16, 20); P('#8a5234', 50, 75, 6, 19); P(O, 57, 74, 1, 20);
  k.L(57, 80, 56, [255, 190, 110], 0.85); k.L(57, 46, 46, [255, 220, 160], 0.45);
}

// The church's bell tower. 46 x 118.
function belltower(k) {
  const { P, box, ball, trap } = pen(k);
  k.shadow(5, 112, 38, 5, 0.5);
  box(8, 40, 30, 74, ['#f8d890', '#e0b060', '#9a743c']); box(4, 110, 38, 7, STONE); box(5, 62, 36, 5, WHITE);
  box(10, 20, 26, 22, ['#f8d890', '#e0b060', '#9a743c']); box(7, 38, 32, 5, WHITE);
  P(O, 16, 24, 14, 17); P('#2a1c30', 17, 25, 12, 16); ball(23, 33, 5, 5, ['#f4d060', '#c89a30', '#8a6418']);
  box(8, 17, 30, 5, WHITE); ball(23, 14, 11, 9, TERRA); box(21, 1, 4, 7, STONE); P(O, 19, 3, 8, 2);
  ball(23, 52, 6, 6, WHITE); P(O, 23, 48, 1, 5); P(O, 23, 52, 4, 1);
  P(O, 16, 86, 14, 27); P('#5a3424', 17, 87, 12, 26); P(O, 23, 87, 1, 26);
  P(O, 19, 72, 8, 9); P(GLOW, 20, 73, 6, 7);
  k.L(23, 34, 24, [255, 200, 110], 0.8); k.L(23, 100, 30, [255, 190, 110], 0.6);
}

// A market stall under a striped awning. 46 x 36.
export const stall = (a, goods) => k => {
  const { P, box, ball } = pen(k);
  k.shadow(3, 31, 40, 4, 0.45);
  for (const x of [4, 39]) box(x, 8, 3, 26, WOOD);
  box(3, 22, 40, 10, WOOD);
  for (let i = 0; i < 9; i++) ball(9 + i * 4, 20 - (i % 2) * 3, 2, 2, goods[i % goods.length]);
  for (let x = 1; x < 44; x += 7) { P(O, x, 1, 8, 11); P(x % 14 === 1 ? a : '#fbf4e4', x + 1, 2, 6, 8); P(x % 14 === 1 ? a : '#fbf4e4', x + 2, 10, 4, 2); }
  P(GLOW, 22, 12, 3, 4);
  k.L(23, 16, 28, [255, 200, 110], 0.75);
};

// Two poles strung with paper flags and lanterns. 150 x 52.
function bunting(k) {
  const { P, box, line, ball } = pen(k);
  for (const x of [2, 145]) { k.shadow(x - 2, 49, 9, 2, 0.4); box(x, 4, 4, 47, WOOD); }
  const sag = x => 6 + Math.round(Math.sin((x - 4) / 143 * Math.PI) * 12);
  for (let x = 4; x < 147; x++) P('#2a1c24', x, sag(x));
  ['#ff5a8a', '#ffc830', '#40d0e0', '#8ae060', '#c080ff'].forEach((c, i) => {
    for (let x = 9 + i * 9; x < 138; x += 45) { P(O, x - 1, sag(x), 8, 8); P(c, x, sag(x) + 1, 6, 6); P(O, x + 2, sag(x) + 3, 2, 2); P(O, x + 1, sag(x) + 7, 4, 1); }
  });
  for (const x of [30, 75, 120]) { line(x, sag(x), x, sag(x) + 9, '#2a1c24'); ball(x, sag(x) + 13, 4, 5, ['#ffe8a0', '#ffb040', '#d86a20']); k.L(x, sag(x) + 13, 22, [255, 180, 90], 0.8); }
}

// A wall plastered with revolution posters. 54 x 40.
function posters(k) {
  const { P, box, bricks } = pen(k);
  k.shadow(3, 36, 50, 3, 0.45);
  P(O, 2, 3, 50, 34); bricks(3, 4, 48, 32, '#a86a50', '#6a4038', '#bc8060'); box(0, 1, 54, 5, STONE);
  for (const [x, y, c, d] of [[6, 9, '#e8403c', '#181028'], [21, 12, '#f4d03f', '#c8262c'], [36, 8, '#3aa0a0', '#fbf4e4']]) {
    P(O, x - 1, y - 1, 14, 20); P(c, x, y, 12, 18); P(d, x + 3, y + 3, 6, 6); P(d, x + 2, y + 9, 8, 4); P(d, x + 8, y + 1, 2, 6); P(d, x + 2, y + 15, 8, 1);
  }
}

function fountain(k) {
  const { P, box, ball } = pen(k);
  k.shadow(2, 29, 44, 3, 0.45);
  ball(24, 24, 22, 8, STONE); ball(24, 22, 18, 5, ['#c8f0ff', '#62b4e0', '#2a6a9a'], null);
  box(21, 10, 7, 14, STONE); ball(24, 11, 9, 3, STONE); box(23, 4, 3, 6, STONE);
  for (const [x, y] of [[24, 1], [19, 4], [29, 4], [16, 11], [32, 11], [13, 17], [35, 17], [20, 14], [28, 14]]) P('#d8f4ff', x, y, 1, 3);
  k.L(24, 20, 30, [120, 210, 255], 0.7);
}

function palm(k) {
  const { P, line, ball } = pen(k);
  k.shadow(10, 62, 28, 4, 0.45);
  for (let y = 62; y > 20; y -= 5) { const x = 22 + Math.round(Math.sin((62 - y) / 24) * 6); P(O, x - 1, y - 5, 8, 6); P('#9a744e', x, y - 4, 6, 4); P('#6e4e36', x + 4, y - 4, 2, 4); }
  for (const [dx, dy] of [[-22, 8], [-17, -8], [0, -15], [17, -10], [22, 7], [-9, 14], [12, 14]]) { line(26, 20, 26 + dx, 20 + dy, O, 6); line(26, 20, 26 + dx, 20 + dy, '#3f8a4a', 4); line(26, 19, 26 + dx, 19 + dy, '#8cd06a', 1); }
  for (const [x, y] of [[23, 22], [29, 23]]) ball(x, y, 3, 3, ['#b08a50', '#7a5a2c', '#4a3418']);
}

// ---------- street things ----------

// A tall street lamp with one bent arm. 20 x 44.
export const streetLamp = (hot, glow) => k => {
  const { P, box, line } = pen(k);
  k.shadow(3, 40, 10, 3, 0.4);
  box(4, 8, 4, 35, DARK); box(2, 39, 8, 5, DARK); line(6, 8, 13, 4, O, 4); line(6, 8, 13, 4, '#5a5668', 2);
  P(O, 10, 3, 9, 7); P(hot, 11, 5, 7, 4); P('#ffffff', 13, 6, 3, 2);
  k.L(14, 10, 38, glow, 0.95); k.L(12, 40, 24, glow, 0.45);
};

// A small round car of the time. 34 x 22.
export const car = set => k => {
  const { P, box, ball } = pen(k);
  k.shadow(2, 18, 32, 3, 0.45);
  box(8, 2, 18, 9, set); P('#9ad8f0', 11, 4, 5, 5); P('#9ad8f0', 18, 4, 5, 5);
  box(1, 9, 32, 9, set); P('#fff4c0', 30, 11, 3, 3); P('#e8403c', 1, 11, 2, 3);
  for (const x of [8, 26]) { ball(x, 18, 3, 3, ['#4a4658', '#28242e', '#141018']); P('#c8ccd8', x, 18); }
  k.L(33, 13, 14, [255, 240, 180], 0.8);
};

export default function unit9() {
  const COLS = 34, ROWS = 30;
  const g = grid(COLS, ROWS);
  g.area(2, 20, 8, 6, '~');   // the harbour
  g.area(10, 22, 2, 4, '~');
  const map = g.done(), W = COLS * TILE, H = ROWS * TILE;
  const way = road(W, H,
    [[272, 348], [270, 312], [272, 276]],
    [[272, 276], [228, 286], [176, 292], [130, 278]],
    [[272, 276], [272, 232], [272, 190]],
    [[272, 276], [316, 286], [370, 292], [416, 278]]);
  const north = (x, y) => y < 190 + Math.sin(x / 31) * 8;
  const east = (x, y) => x > 296 + Math.sin(y / 19) * 14;
  const pick = (n, set) => set[n < 0.36 ? 0 : n < 0.52 ? 1 : n < 0.68 ? 2 : 3];
  const colorAt = (x, y) => {
    const d = way(x, y) + (noise(x, y, 7, 4) - 0.5) * 2;
    const n = noise(x, y, 24, 61) * 0.7 + noise(x, y, 7, 62) * 0.3;
    if (d < 15) {   // wet setts, warm ones in the plaza
      const row = y >> 2, off = row % 2 ? 4 : 0, col = Math.floor((x + off) / 8);
      const set = east(x, y) ? ['#a4766a', '#b4867a', '#c4968a', '#6a4448'] : ['#6e6a86', '#7a7694', '#8884a2', '#46425c'];
      if ((y & 3) === 3 || (x + off) % 8 === 0) return set[3];
      return set[Math.floor(rnd(col, row, 5) * 3)];
    }
    if (d < 18) return d < 16.5 ? '#b8b4cc' : '#2a2638';
    if (north(x, y)) {   // the bare strip along the Wall, raked sand
      if (y > 140) return y % 5 === 0 ? '#57525c' : pick(n, ['#6a6468', '#726c70', '#7a7476', '#66606a']);
      return (x % 24 === 0 || y % 16 === 0) ? '#3a3850' : pick(n, ['#4a4862', '#504e68', '#56546e', '#46445e']);
    }
    if (east(x, y)) {   // plaza brick
      const row = y >> 3, off = row % 2 ? 8 : 0;
      if (y % 8 === 0 || (x + off) % 16 === 0) return '#6e3e36';
      return pick(rnd((x + off) >> 4, row, 3), ['#9a5848', '#a86450', '#b47058', '#8e5044']);
    }
    // slabs of the western street
    if (x % 18 === 0 || y % 14 === 0) return '#2c3048';
    return pick(rnd(x / 18 | 0, y / 14 | 0, 7), ['#3c4464', '#434b6c', '#4a5274', '#384060']);
  };
  const land = paintLand(map, colorAt, ['#1a1830', '#8a8698']);

  const ground = k => {
    const P = k.P;
    land(k);
    scatter(map, 9, 23, (x, y, r) => {
      if (way(x, y) < 19) return;
      if (north(x, y)) { if (r < 0.14) { P('#34303c', x, y, 3, 2); P('#a8a4b0', x, y - 1, 2, 1); } }
      else if (east(x, y)) { if (r < 0.08) { P('#5a8a40', x, y, 1, 3); P('#86b458', x + 1, y - 1, 1, 3); } else if (r < 0.13) P(['#ff6a9a', '#ffd040', '#60d0e0'][x % 3], x, y, 2, 1); }
      else if (r < 0.12) { P('#232844', x, y, 3, 2); P('#7a84a8', x, y, 2, 1); }
    });
    // the plaza's great tiled round
    k.mosaic(392, 250, 30, ['#2f8a8a', '#f4c430', '#c8462c', '#fbf0d8']);
    // neon and lamp light smeared on the wet ground
    for (const [x, y, n, c] of [[196, 250, 20, '255,70,140'], [172, 252, 14, '125,220,255'], [112, 222, 22, '125,240,255'], [56, 300, 12, '255,180,90'], [272, 196, 30, '150,170,255'], [272, 360, 16, '190,130,255'], [432, 222, 24, '255,180,100'], [250, 290, 14, '255,215,140'], [330, 296, 12, '255,215,140']]) {
      for (let i = 0; i < n; i++) {
        const px = x + Math.floor(rnd(i, x, y) * 44) - 22, py = y + Math.floor(rnd(i, y, x) * 30);
        P(`rgba(${c},${0.5 - (py - y) / 80})`, px, py, 1, 2 + Math.floor(rnd(i, 3, x) * 4)); P(`rgba(${c},0.18)`, px - 3, py + 2, 7, 1);
      }
    }
    // puddles
    for (const [x, y, w] of [[214, 270, 26], [306, 258, 20], [150, 300, 22], [252, 214, 18], [340, 306, 24], [112, 244, 18]]) { P('#23284a', x + 2, y, w - 4, 1); P('#2c3258', x, y + 1, w, 4); P('#23284a', x + 3, y + 5, w - 7, 1); P('#9ab4f0', x + 4, y + 2, w >> 2, 1); }
    // tram rails along the west street, and the crossing
    for (let x = 62; x < 250; x++) for (const dy of [-7, 5]) { const y = Math.round(x < 176 ? 278 + (x - 130) * 0.3 : 292 - (x - 176) * 0.14) + dy; if (x > 108) { P('#cfd2e8', x, y); P('#24203a', x, y + 1); } }
    for (let y = 236; y < 262; y += 7) P('rgba(240,240,255,0.55)', 259, y, 26, 3);
    // white line and yellow hazard paint at the checkpoint
    for (let x = 216; x < 330; x += 6) { P('#f4c430', x, 212, 3, 3); P('#181028', x + 3, 212, 3, 3); }
    // the quay: stone edge and iron bollards round the harbour
    for (let x = 32; x < 162; x += 10) { P(O, x, 314, 10, 8); P('#9a96ac', x + 1, 315, 8, 3); P('#5e5a76', x + 1, 318, 8, 3); }
    for (const x of [52, 96, 140]) { P(O, x, 309, 6, 7); P('#4a4660', x + 1, 310, 4, 5); P('#c8c4dc', x + 1, 310, 4, 1); }
    // the searchlights' long pale pools on the strip
    for (const [x0, y0, x1, y1] of [[150, 118, 250, 170], [396, 118, 306, 184]]) for (let i = 0; i <= 40; i++) {
      const t = i / 40, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t, w = 3 + t * 30;
      P('rgba(255,244,200,0.06)', Math.round(x - w / 2), Math.round(y), Math.round(w), 4);
    }
  };

  const plaque = (x, y, name, ...lines) => ({ x, y, name, plaque: true, lines });
  return {
    name: 'Cold War Age', unit: 9, gate: 'unit9', tex: 'u9', map,
    ground,
    shelves: [{ cx: 272, cy: 232, rx: 256, ry: 160 }, { cx: 272, cy: 148, rx: 184, ry: 122 }, { cx: 396, cy: 272, rx: 140, ry: 118 }, { cx: 146, cy: 276, rx: 134, ry: 118 }],
    light: { ambient: [0.56, 0.54, 0.76] },
    weather: 'rain',
    smoke: [[190, 118], [343, 138], [362, 142], [66, 300]],
    glows: [[196, 228, 0xff4a8c, 1.1, 0.35], [112, 140, 0x7df0ff, 0.9, 0.3], [272, 104, 0xffb060, 2, 0.25], [153, 92, 0xfff0c0, 0.9, 0.5], [393, 92, 0xfff0c0, 0.9, 0.5], [432, 214, 0xffb060, 1.6, 0.25]],
    cast: { c25_dishman: C25.c25_dishman, c26_local: Object.values(C26)[0], c27_local: Object.values(C27)[0] },
    portals: {
      home: homeGate(272, 344),
      c25: topic(128, 268, '#3c9cd4', 'ch25-globalization'),
      c26: topic(272, 180, '#7a8ae0', 'ch26-cold-war-west-east'),
      c27: topic(416, 268, '#d8682e', 'ch27-latin-america')
    },
    props: [
      ['city1', 120, 86, 112, 160, skyline(3, false), [62, 138, 100, 22]],
      ['city2', 120, 86, 430, 160, skyline(9, true), [380, 138, 100, 22]],
      ['gate', 196, 122, 272, 124, brandenburg, [178, 88, 188, 36]],
      ['wall1', 92, 40, 208, 188, wallRun(4), [164, 174, 90, 14]],
      ['wall2', 92, 40, 338, 188, wallRun(12), [292, 174, 90, 14]],
      ['tower1', 46, 92, 176, 170, tower, [166, 156, 26, 14]],
      ['tower2', 46, 92, 396, 172, tower, [386, 160, 24, 12]],
      ['ruin', 70, 62, 208, 154, ruin, [178, 132, 58, 22]],
      ['hog1', 30, 22, 190, 208, hedgehog, [179, 200, 22, 8]],
      ['hog2', 30, 22, 350, 206, hedgehog, [339, 198, 22, 8]],
      ['check', 44, 46, 228, 222, checkpoint, [208, 208, 40, 14]],
      ['barrier', 40, 34, 320, 220, barrier, [302, 213, 12, 7]],
      ['rocket', 60, 100, 344, 164, rocket, [318, 146, 52, 18]],
      ['dish', 108, 100, 104, 232, dish, [58, 204, 90, 28]],
      ['shops', 100, 66, 188, 250, shops, [140, 230, 96, 20]],
      ['crane', 62, 96, 190, 362, crane, [168, 350, 28, 12]],
      ['ship', 112, 58, 98, 376, ship, null],
      ['containers', 66, 50, 58, 300, containers, [28, 284, 62, 16]],
      ['mural', 114, 100, 436, 222, mural, [380, 192, 108, 30]],
      ['bell', 46, 118, 504, 258, belltower, [485, 244, 38, 14]],
      ['bunting', 150, 52, 420, 324, bunting, null],
      ['stall1', 46, 36, 364, 346, stall('#e8403c', [['#ffb060', '#e8702a', '#a84a18'], ['#a8e070', '#62a83a', '#3a6a24']]), [343, 332, 42, 14]],
      ['stall2', 46, 36, 436, 350, stall('#2f8ac8', [['#ffe070', '#e8b830', '#a87c18'], ['#ff8080', '#d83c3c', '#8a2020']]), [415, 336, 42, 14]],
      ['posters', 54, 40, 494, 316, posters, [468, 304, 52, 12]],
      ['fountain', 48, 34, 344, 256, fountain, [322, 242, 44, 14]],
      ['palm1', 52, 66, 488, 342, palm, [482, 336, 10, 6]],
      ['palm2', 52, 66, 390, 384, palm, [384, 378, 10, 6]],
      ['car1', 34, 22, 214, 326, car(['#a8e0d0', '#6ab8a8', '#3a7a70']), [198, 316, 32, 9]],
      ['car2', 34, 22, 330, 324, car(['#f8d890', '#e0b050', '#946c28']), [314, 314, 32, 9]],
      ['lamp1', 20, 44, 246, 262, streetLamp('#cfe8ff', [160, 200, 255]), [242, 257, 7, 5]],
      ['lamp2', 20, 44, 300, 238, streetLamp(GLOW, [255, 200, 120]), [296, 233, 7, 5]],
      ['lamp3', 20, 44, 160, 268, streetLamp('#cfe8ff', [160, 200, 255]), [156, 263, 7, 5]],
      ['lamp4', 20, 44, 386, 272, streetLamp(GLOW, [255, 190, 110]), [382, 267, 7, 5]],
      ['lamp5', 20, 44, 244, 330, streetLamp(GLOW, [255, 200, 120]), [240, 325, 7, 5]],
      ['lamp6', 20, 44, 456, 280, streetLamp(GLOW, [255, 190, 110]), [452, 275, 7, 5]],
      ['crate1', 12, 12, 160, 322, k => k.crate(1, 1), [155, 315, 10, 7]],
      ['barrel1', 10, 14, 38, 312, k => k.barrel(1, 1), [34, 305, 8, 7]],
      ['sign', 14, 20, 304, 364, k => k.sign(1, 1), [301, 359, 8, 5]]
    ],
    signs: [
      { x: 304, y: 368, name: 'Signpost', lines: ['UNIT 9: GLOBALIZATION, THE COLD WAR AGE', 'Three chapters wait here: 25, the world wired together. 26, the West and the East. 27, Latin America.'] },
      plaque(142, 242, 'The Big Dish', 'By the mid-1960s a system of satellites linked the continents. TV pictures and phone calls could cross the world.', 'In 1990 the World Wide Web joined in. Messages could now arrive almost at once.'),
      plaque(214, 258, 'TV Shop Window', 'Shows and music from many countries play here. India has its own huge film industry, called Bollywood.'),
      plaque(166, 212, 'Bombed Houses', 'The war left large parts of Europe in ruins. Homes, bridges and railways were broken.', 'For about two years after 1945, nobody could be sure that Europe would recover.'),
      plaque(318, 204, 'The Wall', 'In 1961 East Germany built the Berlin Wall to stop people fleeing west.', 'The wall divided Berlin for 28 years, until 1989.'),
      plaque(474, 236, 'The Mural Wall', 'After the revolution Mexico told its story on public walls. A mural costs a lot and takes a long time.', 'Later, rebels in Cuba and Nicaragua turned to posters. They were cheap and reached many people.'),
      plaque(392, 238, 'The Palace', 'One party, the PRI, ruled Mexico from the 1940s to 2000. It offered calm and steady government.')
    ],
    people: [
      { name: 'Dish Engineer', sprite: 'c25_dishman', x: 80, y: 250, talks: [['One satellite, and a phone call jumps an ocean.', 'That is what people mean by globalization: everything wired to everything.']] },
      { name: 'Berliner', sprite: 'c26_local', x: 250, y: 206, talks: [['For years two great powers faced each other, and Europe was split down the middle.', 'They called it the Cold War.']] },
      { name: 'Townsperson', sprite: 'c27_local', x: 450, y: 300, flip: true, talks: [['Revolution here, reaction there. Latin America has seen both.', 'The painted walls remember which was which.']] }
    ]
  };
}

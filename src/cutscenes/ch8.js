// Chapter 8, the Americas: the wanderers at Lake Texcoco, Tenochtitlan, the
// heroes on a quay, the stone at rest and the Inca runners, 1492 and 1520, and
// the rift closing. Original art, painted in code. Story facts follow Stearns,
// World Civilizations, 8th ed., chapter 8.

import { rect, poly, oval, blob, curve, stroke, onto, rnd, wash, mix } from '../core/anime.js';
import { W, H, ease, zoomTo, riftTear } from './kit.js';
import { sky, glow, camera, water, sheet as spare, tone } from './scenery.js';
import { cloud, fire, plume, thread } from './smoke.js';
import { bird, tuft } from './ch3people.js';
import { tones } from './closeup.js';
import { party, range } from './ch3.js';
import { view, burst, moon, twinkle } from './ch5.js';
import { closeUp } from './ch7.js';
import { walker, facePaint } from './ch6.js';

const smear = (c, k, fn) => { c.globalAlpha = k; fn(); c.globalAlpha = 1; };

// ---------------------------------------------------------------- people

// Feathers standing up behind a head, painted before the head itself.
const crest = (paint, cols, n, len) => (c, blink, sway) => {
  for (let i = 0; i < n; i++) {
    const a = -2.75 + i / (n - 1) * 2.35, x = 90 + Math.cos(a) * 34, y = 56 + Math.sin(a) * 30, tx = 90 + Math.cos(a) * (34 + len) + Math.sin(sway + i) * 1.5, ty = 56 + Math.sin(a) * (30 + len * 0.9);
    const col = cols[i % cols.length];
    stroke(c, '#1c1024', curve([[x, y], [(x + tx) / 2 + 2, (y + ty) / 2 - 2], [tx, ty]]), 13, 4);
    stroke(c, col, curve([[x, y], [(x + tx) / 2 + 2, (y + ty) / 2 - 2], [tx, ty]]), 10, 2);
    stroke(c, mix(col, '#ffffff', 0.4), [[x, y], [tx, ty]], 1);
  }
  paint(c, blink, sway);
  const band = curve([[57, 50], [74, 42], [94, 39], [114, 42], [128, 50]]);
  stroke(c, '#1c1024', band, 11); stroke(c, '#e8bc48', band, 8); band.forEach(([x, y], i) => { if (i % 4 === 1) oval(c, '#2ca088', x, y, 2.4, 2.4); });
  for (const x of [61]) { oval(c, '#1c1024', x, 92, 6, 6); oval(c, '#2ca088', x, 92, 4.6, 4.6); oval(c, '#e8fff4', x - 1, 90, 1.6, 1.6); }
};
const COPPER = tones('#b8784c', '#80483c', '#e0a870'), OLD = tones('#a86c4c', '#70403c', '#d09870');
const RULER = crest(facePaint({ t: COPPER, robe: '#2c8478', trim: '#e8bc48', hair: '#1c1018', brow: '#1c1018', look: [1, 0], clasp: '#c83c38', blush: 0.05 }), ['#1c9c78', '#2cb890', '#147860', '#38c8a0'], 13, 46);
const ELDER = facePaint({ t: OLD, robe: '#a8784c', trim: '#2c8478', hair: '#b8b0b8', brow: '#8c8490', look: [2, -2], blush: 0.04, lip: '#8c5048' });
const STEWARD = crest(facePaint({ t: COPPER, robe: '#8c2c3c', trim: '#f0e0c0', hair: '#1c1018', brow: '#1c1018', look: [2, 1], clasp: '#2c8478', blush: 0.03, lip: '#7c3c38' }), ['#c83c38', '#f4ecd8', '#e8a038'], 5, 30);

const folk = (coat, extra = {}) => ({ coat, legs: '#8c5840', skin: '#b8784c', hair: '#1c1018', shoe: '#6c4434', glowCol: '#ffd090', darkCol: '#241438', ...extra });
const bundle = col => (g, x, y, s) => { oval(g, col, x - 12 * s, y - 18 * s, 12 * s, 11 * s); stroke(g, '#5c3c30', [[x - 18 * s, y - 24 * s], [x - 2 * s, y - 8 * s]], Math.max(1, 2 * s)); };

// ---------------------------------------------------------------- the land and the city

function volcanoes(c, base, haze) {
  const a = tone('#6c5c8c', haze, 0.35), b = tone('#44385c', haze, 0.3);
  range(c, [[40, base - 36], [96, base - 72], [118, base - 68], [170, base - 26], [250, base - 40], [330, base - 30], [392, base - 80], [460, base - 28]], base, [a, b, tone('#f8f0ff', haze, 0.12), tone('#c0b0e0', haze, 0.2)]);
}
// A stepped pyramid with two shrines at the top, red for war and blue for rain.
function temple(c, cx, base, s) {
  const stone = ['#f4d4b0', '#d0a08c', '#8c6070'];
  for (let i = 0; i < 5; i++) {
    const w = (74 - i * 10) * s, y = base - i * 15 * s, h = 15 * s;
    poly(c, stone[1], [[cx - w, y], [cx - w + 5 * s, y - h], [cx + w - 5 * s, y - h], [cx + w, y]]);
    poly(c, stone[2], [[cx + w * 0.35, y], [cx + w * 0.35, y - h], [cx + w - 5 * s, y - h], [cx + w, y]]);
    rect(c, stone[0], cx - w + 5 * s, y - h, (w - 5 * s) * 2, 2);
    rect(c, i % 2 ? '#b8443c' : '#2c7c78', cx - w + 4 * s, y - h + 3 * s, (w - 4 * s) * 2, Math.max(1, 2 * s));
  }
  // the great stair
  poly(c, '#e8c4a0', [[cx - 22 * s, base], [cx - 12 * s, base - 75 * s], [cx + 12 * s, base - 75 * s], [cx + 22 * s, base]]);
  for (let y = base - 72 * s; y < base; y += 4) rect(c, '#a87468', cx - 12 * s - (y - base + 75 * s) * 0.13, y, 24 * s + (y - base + 75 * s) * 0.26, 1);
  stroke(c, '#8c5060', [[cx, base], [cx, base - 75 * s]], Math.max(1, 3 * s));
  for (const [d, roof, mark] of [[-1, '#b8343c', '#f4ecd8'], [1, '#2c5ca8', '#e8fff4']]) {
    const x = cx + d * 13 * s, y = base - 75 * s;
    rect(c, '#e8ccb0', x - 11 * s, y - 16 * s, 22 * s, 16 * s); rect(c, '#2c1424', x - 4 * s, y - 11 * s, 8 * s, 11 * s);
    poly(c, roof, [[x - 13 * s, y - 16 * s], [x - 9 * s, y - 32 * s], [x + 9 * s, y - 32 * s], [x + 13 * s, y - 16 * s]]);
    for (let a = -8; a <= 8; a += 5) rect(c, mark, x + a * s - 1, y - 26 * s, 2, Math.max(2, 5 * s));
    rect(c, mark, x - 12 * s, y - 18 * s, 24 * s, Math.max(1, 2 * s));
  }
}
function palace(c, x, base, w, h, trim) {
  rect(c, '#e8ccb4', x, base - h, w, h); rect(c, '#fce8d0', x, base - h, 4, h); rect(c, '#b08480', x + w - 7, base - h, 7, h);
  rect(c, trim, x - 2, base - h - 3, w + 4, 5); for (let a = x; a < x + w - 3; a += 8) rect(c, '#fce8d0', a, base - h - 7, 4, 4);
  for (let a = x + 6; a < x + w - 8; a += 11) rect(c, '#54283c', a, base - h * 0.62, 5, h * 0.62);
}
// Tenochtitlan seen across its canals. Drawn to the waterline at y 168.
function island(c) {
  volcanoes(c, 134, '#f0a080');
  rect(c, '#7c6470', 0, 132, W, 36);
  const r = rnd(8);
  for (let x = -6; x < 486; x += 13 + r() * 12) { const h = 6 + r() * 12; rect(c, r() > 0.5 ? '#d8b0a0' : '#c09088', x, 146 - h, 11 + r() * 8, h); rect(c, r() > 0.6 ? '#b8443c' : '#8c6068', x, 146 - h - 2, 12, 2); if (r() > 0.5) rect(c, '#54283c', x + 4, 140, 3, 6); }
  temple(c, 134, 150, 0.45); temple(c, 372, 148, 0.38);
  temple(c, 240, 162, 1);
  palace(c, 28, 166, 80, 30, '#b8443c'); palace(c, 112, 168, 48, 20, '#2c7c78'); palace(c, 322, 168, 60, 22, '#2c7c78'); palace(c, 388, 164, 84, 32, '#b8443c');
  for (let i = 0; i < 26; i++) { const x = r() * 470, y = 160 + r() * 8; if (Math.abs(x - 240) < 76) continue; rect(c, '#3c2c34', x, y - 5, 2, 7); oval(c, i % 2 ? '#3c6c48' : '#54844c', x + 1, y - 9, 6, 5); oval(c, '#88a858', x - 1, y - 11, 3, 2); }
  rect(c, '#e8c8a8', 0, 165, W, 3);
}
// The floating gardens: a raised bed of maize held by willow posts.
function chinampa(c, x, y, w, seed) {
  const r = rnd(seed);
  poly(c, '#3c2430', [[x, y], [x + w, y], [x + w - 4, y + 8], [x + 4, y + 8]]); rect(c, '#8c5c40', x, y - 2, w, 3);
  for (let a = x + 4; a < x + w - 3; a += 7) { const h = 9 + r() * 7; stroke(c, '#5c8c3c', [[a, y - 1], [a + 1, y - h]], 2, 1); stroke(c, '#88b850', [[a, y - h * 0.4], [a - 4, y - h * 0.8]], 1); stroke(c, '#88b850', [[a, y - h * 0.5], [a + 5, y - h * 0.8]], 1); rect(c, '#f0c848', a + 1, y - h - 1, 2, 3); }
  for (const a of [x + 1, x + w - 3]) rect(c, '#2c1820', a, y - 8, 2, 16);
}
function canoe(c, x, y, s, f, load) {
  const bob = Math.round(Math.sin(f / 7 + x) * 0.8);
  smear(c, 0.35, () => oval(c, '#241838', x, y + 6 * s, 30 * s, 3 * s));
  // the paddler, standing at the stern
  const px = x - 16 * s, py = y + bob;
  poly(c, '#e8d8bc', [[px - 4 * s, py], [px - 5 * s, py - 16 * s], [px + 4 * s, py - 16 * s], [px + 5 * s, py]]); oval(c, '#a86c48', px, py - 20 * s, 3.6 * s, 4 * s); oval(c, '#1c1018', px - s, py - 22 * s, 4 * s, 2.6 * s);
  stroke(c, '#5c3428', [[px + 7 * s, py - 16 * s], [px - 6 * s + Math.sin(f / 6) * 3 * s, py + 6 * s]], Math.max(1, 1.6 * s));
  if (load) for (let i = 0; i < 4; i++) { oval(c, ['#f0b830', '#c84830', '#5c9c48'][i % 3], x + (i * 6 - 6) * s, py - 2 * s, 4 * s, 3.4 * s); rect(c, '#fff0c0', x + (i * 6 - 7) * s, py - 4 * s, 2, 1); }
  poly(c, '#2c1420', [[x - 27 * s, py - 4 * s], [x + 30 * s, py - 5 * s], [x + 20 * s, py + 5 * s], [x - 19 * s, py + 5 * s]]); poly(c, '#8c5030', [[x - 24 * s, py - 2 * s], [x + 27 * s, py - 3 * s], [x + 19 * s, py + 3 * s], [x - 18 * s, py + 3 * s]]); rect(c, '#c88c58', x - 24 * s, py - 3 * s, 50 * s, 1);
}
function duskSky(c) {
  sky(c, { cols: ['#342458', '#6c3c6c', '#b8586c', '#f08c5c', '#ffcc80'], y1: 140, stars: 20, sun: { at: [424, 92], r: 14, col: '#ffe0a0' }, clouds: [[80, 26, 1.3, 5, ['#4c2c5c', '#8c4870', '#f0986c']], [330, 18, 1.5, 9, ['#4c2c5c', '#8c4870', '#f0986c']], [180, 56, 0.7, 2, ['#8c4870', '#d8746c', '#ffc884']]] });
}
function cityShot(c) {
  duskSky(c);
  const top = spare(g => { duskSky(g); island(g); });
  island(c);
  water(c, 0, top, { y0: 168, y1: H, tint: '#241c48', strength: 0.3, glints: [], seed: 4 });
}
// Water that keeps moving over a baked picture.
const ripples = (c, f, y0, col, n = 60) => { for (let i = 0; i < n; i++) { const k = (i * 0.618) % 1, y = y0 + k * k * (H - y0); rect(c, col, ((i * 67 + Math.sin(f / 7 + i) * 6 + f * 0.3) % 500) - 10, y, 3 + k * 14, 1); } };

// The great calendar stone: a face in the middle, rings of signs round it.
function sunStone(c, R) {
  const m = R + 4, disc = (col, r) => oval(c, col, m, m, r, r);
  disc('#1c1020', R + 3); disc('#a8887c', R); disc('#54384c', R * 0.93); disc('#c0a090', R * 0.89);
  for (let i = 0; i < 40; i++) { const a = i / 40 * 6.283; oval(c, '#6c4c58', m + Math.cos(a) * R * 0.81, m + Math.sin(a) * R * 0.81, R * 0.04, R * 0.04); }
  disc('#54384c', R * 0.73); disc('#b4948a', R * 0.69);
  for (let i = 0; i < 20; i++) { const a = i / 20 * 6.283, x = m + Math.cos(a) * R * 0.57, y = m + Math.sin(a) * R * 0.57, s = R * 0.07; rect(c, '#54384c', x - s, y - s, s * 2, s * 2); rect(c, i % 3 ? '#d8bca8' : '#8c6c70', x - s + 1, y - s + 1, s * 2 - 2, s - 1); rect(c, '#c8a898', x, y, s - 1, s - 1); }
  disc('#54384c', R * 0.46); disc('#a8887c', R * 0.43);
  for (let i = 0; i < 4; i++) { const a = i / 4 * 6.283 + 0.785, x = m + Math.cos(a) * R * 0.31, y = m + Math.sin(a) * R * 0.31; rect(c, '#54384c', x - R * 0.1, y - R * 0.1, R * 0.2, R * 0.2); rect(c, '#c8a898', x - R * 0.07, y - R * 0.07, R * 0.14, R * 0.14); oval(c, '#54384c', x, y, R * 0.03, R * 0.03); }
  for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; poly(c, '#d8bca8', [[m + Math.cos(a - 0.12) * R * 0.46, m + Math.sin(a - 0.12) * R * 0.46], [m + Math.cos(a) * R * 0.7, m + Math.sin(a) * R * 0.7], [m + Math.cos(a + 0.12) * R * 0.46, m + Math.sin(a + 0.12) * R * 0.46]]); }
  disc('#54384c', R * 0.23); disc('#d0b4a0', R * 0.2);
  for (const d of [-1, 1]) { rect(c, '#3c2434', m + d * R * 0.08 - R * 0.03, m - R * 0.06, R * 0.06, R * 0.04); stroke(c, '#54384c', [[m + d * R * 0.03, m - R * 0.1], [m + d * R * 0.14, m - R * 0.09]], 2); }
  rect(c, '#54384c', m - R * 0.02, m - R * 0.04, R * 0.04, R * 0.08); rect(c, '#3c2434', m - R * 0.09, m + R * 0.07, R * 0.18, R * 0.06); rect(c, '#e8d0b8', m - R * 0.04, m + R * 0.1, R * 0.08, R * 0.08);
  // one light from the upper left
  c.globalCompositeOperation = 'source-atop'; smear(c, 0.28, () => oval(c, '#2c1438', m + R * 0.55, m + R * 0.6, R, R)); smear(c, 0.18, () => oval(c, '#ffe0b0', m - R * 0.5, m - R * 0.55, R * 0.7, R * 0.6)); c.globalCompositeOperation = 'source-over';
}
const bakeStone = (A, key, R) => A.bake(key, R * 2 + 8, R * 2 + 8, c => sunStone(c, R));

// ---------------------------------------------------------------- about 1325: the sign at Lake Texcoco

function lakeShot(c) {
  const above = g => {
    sky(g, { cols: ['#2c2c64', '#5c4c8c', '#b86c90', '#f4a080', '#ffd8a0'], y1: 146, stars: 26, sun: { at: [344, 108], r: 19, col: '#fff0b8', reach: 11 }, clouds: [[90, 30, 1.3, 7, ['#443870', '#80588c', '#f4a890']], [250, 22, 0.9, 3, ['#443870', '#80588c', '#f4a890']], [440, 52, 1.1, 11, ['#80588c', '#c87890', '#ffd0a0']]] });
    volcanoes(g, 146, '#f4a888');
    poly(g, '#54486c', curve([[-10, 148], [40, 138], [100, 146], [160, 141], [220, 148], [-10, 150]], true));
    rect(g, '#54486c', 0, 146, W, 3);
  };
  above(c);
  water(c, 0, spare(above), { y0: 149, y1: H, tint: '#2c2c5c', strength: 0.26, glints: [], seed: 5 });
  // the marshy island and its rock
  poly(c, '#3c4434', curve([[268, 182], [292, 170], [344, 164], [400, 170], [428, 182], [380, 188], [310, 188]], true));
  poly(c, '#6c7444', curve([[280, 178], [300, 171], [344, 167], [392, 172], [412, 178], [344, 180]], true));
  poly(c, '#8c7078', [[318, 172], [326, 150], [344, 142], [362, 152], [372, 172]]); poly(c, '#c89c90', [[318, 172], [326, 150], [344, 142], [340, 160], [332, 172]]); poly(c, '#54405c', [[356, 150], [362, 152], [372, 172], [352, 172]]);
  // the prickly pear: flat pads with spines and red fruit
  for (const [a, b] of [[[344, 146], [344, 136]], [[344, 136], [331, 124]], [[344, 136], [357, 122]], [[331, 124], [322, 112]], [[357, 122], [366, 108]]]) stroke(c, '#2c5c3c', [a, b], 5);
  for (const [x, y, rx, ry] of [[344, 136, 8, 11], [331, 124, 9, 7], [357, 122, 8, 10], [322, 112, 6, 8], [366, 108, 6, 7]]) { oval(c, '#1c2c24', x, y, rx + 1, ry + 1); oval(c, '#3c7c4c', x, y, rx, ry); oval(c, '#78b060', x - rx * 0.3, y - ry * 0.3, rx * 0.45, ry * 0.45); for (let i = 0; i < 5; i++) rect(c, '#f4f0c0', x - rx + 2 + (i * 5) % (rx * 2 - 3), y - ry + 2 + (i * 7) % (ry * 2 - 3), 1, 1); oval(c, '#d8384c', x + rx * 0.3, y - ry, 2, 2.4); }
}
// The eagle with a snake in its beak. It stands on the cactus, wings lifting.
function eagle(c, x, y, f) {
  const up = Math.sin(f / 9) * 4;
  for (const d of [-1, 1]) {
    const wing = [[x + d * 5, y - 16], [x + d * 18, y - 32 - up], [x + d * 38, y - 42 - up * 1.6], [x + d * 34, y - 30 - up], [x + d * 40, y - 30 - up], [x + d * 32, y - 20 - up * 0.6], [x + d * 36, y - 18 - up * 0.6], [x + d * 24, y - 11], [x + d * 7, y - 6]];
    stroke(c, '#1c0c14', wing.concat([wing[0]]), 2); poly(c, d < 0 ? '#8c5434' : '#6c3c2c', wing);
    stroke(c, '#c88c4c', [[x + d * 7, y - 17], [x + d * 19, y - 30 - up], [x + d * 36, y - 40 - up * 1.6]], 2);
    for (const k of [20, 28]) stroke(c, '#3c1c1c', [[x + d * 10, y - 14], [x + d * k, y - 20 - up * 0.7]], 1);
  }
  oval(c, '#1c0c14', x, y - 11, 9, 13); oval(c, '#7c4830', x, y - 11, 8, 12); oval(c, '#a8703c', x - 2, y - 14, 4, 6);
  poly(c, '#4c2820', [[x - 6, y - 2], [x + 6, y - 2], [x + 4, y + 7], [x - 4, y + 7]]);
  for (const d of [-3, 3]) { rect(c, '#f0b830', x + d - 1, y, 3, 5); rect(c, '#f0b830', x + d - 2, y + 4, 5, 1); }
  oval(c, '#1c0c14', x + 1, y - 27, 7, 7); oval(c, '#e8d8b0', x + 1, y - 27, 6, 6); oval(c, '#c8a878', x - 1, y - 25, 4, 3); rect(c, '#1c0c14', x + 2, y - 29, 2, 2);
  poly(c, '#f0b830', [[x + 5, y - 28], [x + 12, y - 26], [x + 11, y - 22], [x + 9, y - 24], [x + 5, y - 23]]);
  const s = Math.sin(f / 4) * 2, snake = curve([[x + 10, y - 24], [x + 17, y - 18 + s], [x + 12, y - 10 - s], [x + 18, y - 3 + s], [x + 14, y + 3]]);
  stroke(c, '#1c2c24', snake, 5, 3); stroke(c, '#58a058', snake, 3, 1); rect(c, '#f4e088', x + 14, y - 19 + s, 2, 2);
}
function lake(A) {
  let at = -1;
  A.image(A.bake('c8_lake', W, H, lakeShot));
  A.live((c, f) => {
    ripples(c, f, 190, '#f0b0a0', 34);
    glow(c, '#fff0b0', 344, 112, 46 + Math.sin(f / 10) * 3, 40, 0.3);
    eagle(c, 344, 101, f);
    for (let i = 0; i < 7; i++) bird(c, ((i * 80 + f) % 560) - 40, 40 + (i * 19) % 50, 0.5, f, i, '#4c346c');
  });
  // the near shore
  A.image(A.bake('c8_shore', W, H, c => {
    const edge = curve([[-6, 196], [80, 192], [160, 202], [240, 212], [330, 232], [486, 248]]);
    poly(c, '#5c4838', [...edge, [486, 275], [-6, 275]]); stroke(c, '#c89c68', edge, 3);
    const r = rnd(12); for (let i = 0; i < 160; i++) { const x = r() * 420, y = 200 + x * 0.1 + r() * 60; rect(c, i % 2 ? '#8c6c48' : '#382838', x, y, 3 + r() * 7, 1); }
    for (const [x, y] of [[262, 224], [282, 232], [308, 238], [420, 250], [448, 246]]) for (let i = 0; i < 7; i++) { stroke(c, '#4c6c3c', [[x + i * 3 - 9, y], [x + i * 3 - 12 + i, y - 22 - (i * 7) % 16]], 2, 1); if (i % 3 === 0) rect(c, '#7c4c30', x + i * 3 - 12 + i, y - 28 - (i * 7) % 16, 3, 8); }
  }));
  // ten thousand wanderers: the ones we can see
  const people = [['w1', 46, folk('#c8a070', { gown: true, hold: bundle('#8c5c48'), arm: 'carry' })], ['w2', 50, folk('#e8d8bc', { sash: '#b8443c', hold: (g, x, y, s) => stroke(g, '#6c4430', [[x, y + 30 * s], [x, y - 36 * s]], Math.max(1, 3 * s)) })], ['w3', 48, folk('#2c7c78', { gown: true, hat: 'wrap', hatCol: '#d8b078', hold: bundle('#c89c68'), arm: 'carry' })], ['w4', 30, folk('#b8603c', {})], ['w5', 50, folk('#a8784c', { sash: '#2c7c78', bend: 0.12, hold: bundle('#7c6450'), arm: 'carry' })]].map(([k, h, o], i) => ({ move: walker(A, k, h, o), x: 108 + i * 34, y: 208 + i * 4 }));
  const elder = closeUp(A, 'c8_elder', false, -28, 48, ELDER, 2);
  A.live((c, f) => { for (let i = 0; i < 12; i++) tuft(c, 200 + i * 26, 232 + (i % 3) * 9, 10 + i % 5, Math.sin(f / 6 + i) * 2, ['#4c6c3c', '#88a858', '#d0c878']); });
  return {
    tick(t, say) {
      if (say.line >= 1 && at < 0) at = t;
      const go = Math.min(34, t * 0.006);
      people.forEach((p, i) => p.move(p.x + go, p.y, t < 5600 ? t / 200 + i : 0));
      elder(t);
      if (at < 0) zoomTo(A, 1 + 0.04 * ease(t / 9000), 240, 130); else zoomTo(A, 1.04 + 0.2 * ease((t - at) / 4000), 344, 92);
    }
  };
}

// ---------------------------------------------------------------- about 1510: Tenochtitlan

// What floats on the water in front of the city.
function boats(c, f) {
  chinampa(c, 4, 186, 66, 3); chinampa(c, 410, 184, 62, 9); chinampa(c, 92, 178, 40, 5); chinampa(c, 352, 177, 40, 7);
  canoe(c, ((f * 0.7 + 90) % 620) - 60, 182, 0.56, f, true);
  canoe(c, 560 - ((f * 1.1 + 200) % 640), 196, 0.85, f, true);
  canoe(c, ((f * 0.5 + 380) % 620) - 60, 207, 0.9, f, false);
}
function city(A) {
  let cut = -1, quake = -1, now = 0;
  A.image(A.bake('c8_city', W, H, cityShot));
  A.live((c, f) => {
    ripples(c, f, 172, '#ffb080', 46);
    for (const [x, y] of [[212, 80], [268, 80]]) { fire(c, f, x, y, { w: 6, h: 9, seed: x, sparks: 1 }); thread(c, f + x, x, y - 6, { h: 46, wind: 16, cols: ['#7c4870', '#b8788c', '#f4c0a0'] }); }
    for (let i = 0; i < 8; i++) bird(c, ((i * 70 + f * 1.2) % 560) - 40, 30 + (i * 23) % 52, 0.5, f, i, '#442c5c');
    boats(c, f);
  });
  // tribute carried in along the causeway in front
  A.image(A.bake('c8_cause', W, H, c => { rect(c, '#3c2434', 0, 220, W, 14); rect(c, '#a87c68', 0, 216, W, 6); rect(c, '#e8c4a0', 0, 216, W, 2); for (let x = 4; x < W; x += 18) { rect(c, '#6c4850', x, 224, 14, 4); rect(c, '#8c6464', x + 8, 229, 14, 4); } }));
  const carriers = [['c1', '#e8d8bc', '#c84838'], ['c2', '#c8a070', '#2c7c78'], ['c3', '#d8b888', '#e8a038'], ['c4', '#e8d8bc', '#5c9c48']].map(([k, coat, load], i) => ({ move: walker(A, k, 44, folk(coat, { arm: 'carry', bend: 0.14, sash: '#8c3440', hold: bundle(load) })), off: i * 64 }));
  const lord = closeUp(A, 'c8_ruler', true, 310, 56, RULER, 3);
  const stone = A.image(bakeStone(A, 'c8_stone', 62), 58, 26);
  A.live((c, f) => {
    if (quake < 0) return;
    const q = (now - quake) / 1000;
    for (let i = 0; i < 26; i++) { const k = (q * 0.9 + i * 0.137) % 1; rect(c, i % 3 ? '#e8d0ff' : '#ffffff', 124 + Math.cos(i * 2.4) * (50 + k * 40), 92 + Math.sin(i * 2.4) * (50 + k * 40), 2, 2); }
    smear(c, 0.22 * Math.max(0, 1 - Math.abs(q - 0.5) * 2), () => rect(c, '#c8a0ff', 0, 0, W, H));
  });
  return {
    tick(t, say) {
      now = t; if (say.line >= 1 && cut < 0) cut = t; if (say.line >= 2 && quake < 0) quake = t;
      lord(t);
      carriers.forEach((p, i) => p.move(((t * 0.02 + p.off) % 330) - 20, 219, t / 190 + i));
      const rise = quake < 0 ? 0 : ease((t - quake) / 900), sh = quake < 0 ? 0 : (Math.floor(t / 70) % 2) * 2 - 1;
      stone.setAlpha(rise).setPosition(58 + sh * 2, Math.round(26 + (1 - rise) * 30));
      zoomTo(A, cut < 0 ? 1.04 - 0.04 * ease(t / 8000) : 1 + 0.04 * ease((t - cut) / 6000), 240, 110);
    }
  };
}

// ---------------------------------------------------------------- the heroes on the quay

function quayShot(c) {
  cityShot(c);
  // the quay: a timber edge, then fitted stone
  rect(c, '#2c1828', 0, 198, W, 72);
  const cam = camera(240, 160);
  wash(c, ['#b4887c', '#8c6468', '#5c4054', '#2c1c38'], 204, H);
  for (let y = 205, d = 4; y < H; y += d, d *= 1.3) rect(c, '#3c2440', 0, y, W, 1);
  for (let i = -9; i <= 9; i++) stroke(c, '#3c2440', [[240 + i * 34, 204], [cam.vx + i * 86, 270]], 1);
  rect(c, '#8c5434', 0, 198, W, 7); rect(c, '#d89c64', 0, 198, W, 2);
  for (let x = 8; x < W; x += 46) { rect(c, '#2c1420', x, 186, 9, 20); rect(c, '#8c5434', x + 1, 187, 6, 18); rect(c, '#d89c64', x + 1, 187, 6, 2); }
  for (const [x, y] of [[420, 214], [448, 222], [398, 226]]) { oval(c, '#2c1420', x, y, 14, 9); oval(c, '#c89c68', x, y - 1, 12, 7); for (let i = -9; i < 10; i += 4) rect(c, '#7c5438', x + i, y - 6, 1, 11); oval(c, '#f0b830', x - 3, y - 7, 4, 3); oval(c, '#c84830', x + 4, y - 7, 4, 3); }
}
function quay(A) {
  let now = 0;
  A.image(A.bake('c8_quay', W, H, quayShot));
  A.live((c, f) => {
    ripples(c, f, 170, '#ffb080', 16);
    canoe(c, ((f * 0.8 + 140) % 620) - 60, 184, 0.7, f, true);
    for (const [x, y] of [[212, 80], [268, 80]]) { fire(c, f, x, y, { w: 6, h: 9, seed: x, sparks: 1 }); }
    for (let i = 0; i < 6; i++) bird(c, ((i * 90 + f * 1.2) % 560) - 40, 34 + (i * 23) % 46, 0.5, f, i, '#442c5c');
    const open = 1 - ease((now - 3200) / 1400) * 0.6;
    riftTear(c, f, 240, 70, open * 0.9);
  });
  const four = party(A, { light: '#e8d0ff', ground: 218, land: 500 });
  const man = closeUp(A, 'c8_steward', false, -40, 56, STEWARD, 6);
  return { tick(t) { now = t; four.tick(t); man(t); zoomTo(A, 1.06 - 0.06 * ease(t / 6000), 240, 100); } };
}

// ---------------------------------------------------------------- the stone at rest, and the runners

function plaza(c) {
  sky(c, { cols: ['#1c1c4c', '#44306c', '#8c4c7c', '#d87868', '#f8b878'], y1: 160, stars: 60, clouds: [[90, 30, 1.2, 15, ['#2c2458', '#5c3c74', '#d88480']], [380, 52, 1.3, 19, ['#2c2458', '#5c3c74', '#d88480']]] });
  volcanoes(c, 160, '#d87878');
  temple(c, 72, 184, 1.1); palace(c, 370, 180, 120, 40, '#b8443c');
  wash(c, ['#a87c74', '#7c5864', '#503854', '#241838'], 180, H);
  for (let y = 182, d = 3; y < H; y += d, d *= 1.28) rect(c, '#2c1c38', 0, y, W, 1);
  for (let i = -9; i <= 9; i++) stroke(c, '#2c1c38', [[240 + i * 36, 180], [240 + i * 92, 270]], 1);
  // the stone's platform
  for (const [w, y] of [[92, 196], [78, 186]]) { rect(c, '#54384c', 240 - w, y, w * 2, 12); rect(c, '#c89c88', 240 - w, y, w * 2, 3); for (let x = 240 - w + 8; x < 240 + w - 8; x += 18) rect(c, '#8c6468', x, y + 5, 10, 4); }
}
function mountains(c) {
  sky(c, { cols: ['#0c1030', '#1c2458', '#384480', '#6c6ca0', '#c8949c'], y1: 170, stars: 130, clouds: [[120, 108, 1.1, 8, ['#38406c', '#646898', '#d0b0c0']], [360, 60, 0.8, 4, ['#283058', '#48548c', '#9c98c0']]] });
  moon(c, 410, 40, 14);
  wash(c, ['#343a68', '#283058', '#1c2040'], 170, H);
  range(c, [[30, 74], [90, 118], [150, 46], [220, 110], [286, 66], [350, 122], [420, 80], [470, 112]], 172, ['#545c8c', '#343a68', '#e8ecff', '#a8acd4']);
  // terraces cut into the near slope, then the road of stone
  poly(c, '#283848', curve([[-10, 150], [90, 138], [200, 178], [280, 214], [300, 280], [-10, 280]], true));
  for (let i = 0; i < 6; i++) { const y = 160 + i * 17; stroke(c, '#8c8ca0', curve([[-10, y], [70, y - 9], [130 + i * 14, y + 12], [180 + i * 18, y + 32]]), 4, 2); stroke(c, '#48685c', curve([[-10, y - 4], [70, y - 13], [130 + i * 14, y + 8], [180 + i * 18, y + 28]]), 3, 1); }
  poly(c, '#1c2438', curve([[240, 280], [300, 226], [380, 196], [486, 160], [486, 280]], true));
  const road = curve([[150, 280], [250, 232], [340, 205], [410, 182], [486, 150]]);
  stroke(c, '#4c486c', road, 30, 10); stroke(c, '#9c94ac', road, 22, 7);
  for (let i = 0; i < road.length; i += 2) { const [x, y] = road[i]; rect(c, '#54486c', x - 8, y, 16, 1); rect(c, '#d8cce0', x - 6, y - 3, 6, 1); }
  // a way station with a thatched roof
  rect(c, '#54486c', 414, 158, 36, 20); rect(c, '#7c708c', 414, 158, 10, 20); rect(c, '#ffc060', 428, 164, 9, 14); poly(c, '#8c6c48', [[408, 160], [432, 140], [456, 160]]); for (let x = 412; x < 454; x += 5) stroke(c, '#c8a060', [[432, 142], [x, 160]], 1);
}
function still(A) {
  const temp = view(A, B => {
    B.image(B.bake('c8_plaza', W, H, plaza));
    B.live((c, f) => {
      twinkle(c, f, 6, 70);
      for (const x of [132, 348]) { rect(c, '#54384c', x - 7, 170, 14, 30); rect(c, '#c89c88', x - 10, 166, 20, 6); glow(c, '#ffa040', x, 158, 34, 30, 0.4); fire(c, f, x, 166, { w: 16, h: 20, seed: x }); thread(c, f + x, x, 148, { h: 60, wind: 12, cols: ['#3c2c5c', '#7c5874', '#c89494'] }); }
      for (let i = 0; i < 5; i++) bird(c, ((i * 100 + f * 0.9) % 560) - 40, 30 + (i * 23) % 40, 0.5, f, i, '#1c1438');
    });
    const stone = B.image(bakeStone(B, 'c8_stone2', 52), 184, 80);
    const priest = walker(B, 'priest', 74, folk('#241c34', { gown: true, hair: '#0c0810', arm: 'up', dir: 1, sash: '#b8443c', glowCol: '#ffa858' }));
    const king = walker(B, 'ruler', 76, folk('#2c8478', { gown: true, hat: 'felt', hatCol: '#1c9c78', dir: -1, sash: '#e8bc48', glowCol: '#ffa858' }));
    return { stone, priest, king };
  });
  const andes = view(A, B => {
    B.image(B.bake('c8_andes', W, H, mountains));
    B.live((c, f) => { twinkle(c, f, 9, 60); thread(c, f, 448, 144, { h: 36, wind: -10, cols: ['#38406c', '#7c7ca8', '#c8c4e0'] }); for (let i = 0; i < 10; i++) tuft(c, 290 + i * 21, 262 - (i % 3) * 8, 10 + i % 4, Math.sin(f / 5 + i) * 2.4, ['#38485c', '#68807c', '#b0c0a8']); });
    const run = walker(B, 'runner', 64, folk('#e8d8bc', { sash: '#b8443c', hat: 'wrap', hatCol: '#c83c38', arm: 'carry', dir: 1, bend: 0.16, glowCol: '#c8d0ff', hold: bundle('#c89c68') }));
    const next = walker(B, 'runner2', 36, folk('#c8a070', { hat: 'wrap', hatCol: '#2c5ca8', arm: 'up', dir: -1, glowCol: '#c8d0ff' }));
    return { run, next };
  });
  andes.show(false);
  let cut = -1;
  return {
    tick(t, say) {
      if (say.line >= 1 && cut < 0) cut = t;
      temp.show(cut < 0); andes.show(cut >= 0);
      const sh = t < 2400 ? ((Math.floor(t / 80) % 2) * 2 - 1) * Math.round(3 * (1 - t / 2400)) : 0;
      temp.stone.setPosition(184 + sh, 80 - Math.round(16 * (1 - ease(t / 2200))));
      temp.priest(116, 214, t / 700); temp.king(370, 216, t / 900);
      if (cut >= 0) { const k = ((t - cut) % 7000) / 7000; andes.run(190 + k * 190, 252 - k * 58, t / 90); andes.next(402, 184, t / 420); }
      zoomTo(A, cut < 0 ? 1 + 0.05 * ease(t / 8000) : 1.05 - 0.05 * ease((t - cut) / 6000), 240, 120);
    }
  };
}

// ---------------------------------------------------------------- 1492, then 1520

function ship(c, x, y, s, f, i) {
  const bob = Math.sin(f / 11 + i * 2) * 2 * s, Y = y + bob, sw = Math.sin(f / 8 + i) * 2 * s;
  poly(c, '#1c0c1c', [[x - 44 * s, Y - 24 * s], [x - 26 * s, Y - 12 * s], [x + 30 * s, Y - 14 * s], [x + 46 * s, Y - 24 * s], [x + 34 * s, Y + 4 * s], [x - 34 * s, Y + 4 * s]]);
  poly(c, '#7c4430', [[x - 40 * s, Y - 20 * s], [x - 26 * s, Y - 10 * s], [x + 30 * s, Y - 12 * s], [x + 43 * s, Y - 20 * s], [x + 33 * s, Y + 2 * s], [x - 32 * s, Y + 2 * s]]);
  for (const v of [-7, -2]) rect(c, '#3c1c24', x - 32 * s, Y + v * s, 66 * s, Math.max(1, 1.6 * s)); rect(c, '#d8945c', x - 26 * s, Y - 11 * s, 56 * s, 1);
  for (const [a, h, w] of [[-20, 58, 17], [6, 80, 23], [30, 52, 14]]) {
    stroke(c, '#3c1c24', [[x + a * s, Y - 10 * s], [x + a * s, Y - h * s]], Math.max(1, 2.4 * s)); rect(c, '#3c1c24', x + (a - w) * s, Y - (h - 6) * s, w * 2 * s, Math.max(1, 1.6 * s));
    const sail = curve([[x + (a - w) * s, Y - (h - 8) * s], [x + (a + w) * s, Y - (h - 8) * s], [x + (a + w - 2) * s + sw, Y - (h - 26) * s], [x + (a + w - 4) * s, Y - (h - 42) * s], [x + (a - w + 3) * s, Y - (h - 42) * s], [x + (a - w) * s + sw, Y - (h - 26) * s]], true);
    poly(c, '#f4e4cc', sail); stroke(c, '#c89c90', [sail[0], sail[sail.length - 1]], 1);
    rect(c, '#b8303c', x + (a - 2) * s + sw, Y - (h - 14) * s, 4 * s, 22 * s); rect(c, '#b8303c', x + (a - 8) * s + sw, Y - (h - 21) * s, 16 * s, 4 * s);
    poly(c, '#c8383c', [[x + a * s, Y - h * s], [x + (a + 12) * s, Y - (h - 2 + Math.sin(f / 4 + a)) * s], [x + a * s, Y - (h - 5) * s]]);
  }
  for (let k = 0; k < 7; k++) rect(c, '#f8fcff', x - 40 * s - k * 9 * s - (f + k) % 5, Y + 3 * s + (k % 3), 8 * s, 1);
}
function openSea(c) {
  sky(c, { cols: ['#2c2454', '#6c3c6c', '#c05c68', '#f49458', '#ffd488'], y1: 140, sun: { at: [236, 120], r: 22, col: '#ffe8a8', reach: 11 }, stars: 24, clouds: [[70, 40, 1.4, 3, ['#44285c', '#8c4870', '#f8a068']], [400, 30, 1.6, 8, ['#44285c', '#8c4870', '#f8a068']], [330, 96, 0.8, 15, ['#8c4870', '#d8706c', '#ffd088']]] });
  wash(c, ['#c86c6c', '#6c4470', '#34305c', '#141c40'], 140, H);
}
// The causeway running straight across the lake to the city.
function causewayShot(c) {
  const above = g => {
    sky(g, { cols: ['#4c78b8', '#7ca8d8', '#c0dce8', '#ffe8c8'], y1: 130, sun: { at: [84, 56], r: 13, col: '#fff4c0' }, clouds: [[180, 30, 1.2, 6, ['#a8b8e0', '#e0e8f8', '#ffffff']], [400, 58, 1.3, 2, ['#a8b8e0', '#e0e8f8', '#ffffff']]] });
    volcanoes(g, 118, '#c0dce8');
    rect(g, '#8c90a0', 0, 116, W, 14);
    temple(g, 240, 130, 0.62); temple(g, 172, 130, 0.3); temple(g, 312, 130, 0.34);
    palace(g, 96, 130, 56, 16, '#b8443c'); palace(g, 332, 130, 66, 18, '#2c7c78'); palace(g, 196, 132, 22, 10, '#b8443c'); palace(g, 268, 132, 26, 11, '#2c7c78');
    for (let x = 64; x < 420; x += 17) { oval(g, '#54845c', x, 130, 6, 4); oval(g, '#88a86c', x - 2, 128, 3, 2); }
  };
  above(c);
  water(c, 0, spare(above), { y0: 133, y1: H, tint: '#2c5c84', strength: 0.34, glints: [], seed: 7 });
  poly(c, '#5c4454', [[226, 134], [254, 134], [420, 270], [60, 270]]); poly(c, '#d8b498', [[230, 134], [250, 134], [382, 270], [98, 270]]);
  for (let y = 136, d = 2; y < H; y += d, d *= 1.2) { const k = (y - 134) / 136; rect(c, '#a87c74', 230 - 132 * k, y, 20 + 264 * k, 1); }
  for (const d of [-1, 1]) stroke(c, '#f4d8b8', [[240 + d * 10, 134], [240 + d * 142, 270]], 2, 4);
  chinampa(c, 16, 168, 60, 4); chinampa(c, 396, 176, 64, 11); chinampa(c, 90, 148, 36, 2); chinampa(c, 348, 150, 36, 13);
}
function isolation(A) {
  const sea = view(A, B => {
    B.image(B.bake('c8_sea', W, H, openSea));
    B.live((c, f) => {
      for (let y = 143; y < 270; y += 2) { const k = (y - 140) / 130, w = 6 + k * 30; smear(c, 0.85 - k * 0.5, () => rect(c, '#ffd488', 236 - w / 2 + Math.sin(f / 5 + y * 0.6) * (3 + k * 12), y, w, 1)); }
      for (let i = 0; i < 46; i++) { const k = (i * 0.618) % 1, y = 146 + k * k * 112; stroke(c, i % 3 ? '#8c5c8c' : '#e89c84', [[((i * 67 + f * (0.3 + k)) % 520) - 20, y], [((i * 67 + f * (0.3 + k)) % 520) - 8 + k * 18, y - 1]], 1); }
      const go = f * 0.22;
      ship(c, 96 + go, 164, 0.55, f, 1); ship(c, 390 + go * 0.4, 158, 0.4, f, 2); ship(c, 190 + go * 1.4, 214, 1.15, f, 0);
      for (let i = 0; i < 6; i++) bird(c, ((i * 88 + f * 1.5) % 560) - 40, 40 + (i * 23) % 56, 0.55, f, i, '#341c48');
      for (let i = 0; i < 22; i++) { const x = ((i * 47 + f * 2) % 520) - 20; oval(c, '#141c40', x, 262 + Math.sin(f / 4 + i) * 3, 26, 8); rect(c, '#8c7ca8', x - 14, 256 + Math.sin(f / 4 + i) * 3, 22, 1); }
    });
    return {};
  });
  const walk = view(A, B => {
    B.image(B.bake('c8_causeway', W, H, causewayShot));
    B.live((c, f) => { ripples(c, f, 140, '#c8ecf4', 30); canoe(c, ((f * 0.6 + 60) % 180) - 50, 188, 0.7, f, true); canoe(c, 530 - ((f * 0.8) % 190), 212, 0.9, f, false); for (let i = 0; i < 7; i++) bird(c, ((i * 76 + f) % 560) - 40, 26 + (i * 19) % 46, 0.5, f, i, '#48608c'); });
    const soldier = (coat, extra = {}) => ({ view: 'back', coat, legs: '#4c3c4c', skin: '#e0a880', hair: '#5c3828', hat: 'cap', hatCol: '#a8b0c4', sash: '#8c5c38', arm: 'carry', glowCol: '#fff0c8', ...extra });
    const spear = (g, x, y, s) => { stroke(g, '#6c4430', [[x, y + 30 * s], [x, y - 52 * s]], Math.max(1, 2.6 * s)); poly(g, '#e8ecf8', [[x - 3 * s, y - 52 * s], [x, y - 66 * s], [x + 3 * s, y - 52 * s]]); };
    const line = [['s1', 36, soldier('#8c2c38', { hold: spear }), 228, 156], ['s2', 38, soldier('#5c6478'), 254, 160], ['s3', 52, soldier('#8c8490', { hold: spear }), 214, 184], ['s4', 54, soldier('#8c2c38'), 262, 190], ['s5', 80, soldier('#5c6478', { hold: spear }), 196, 236], ['s6', 84, soldier('#a83c38', { hold: spear }), 286, 242]].map(([k, h, o, x, y]) => ({ move: walker(B, k, h, o, 1), x, y }));
    return { line };
  });
  walk.show(false);
  let cut = -1;
  return {
    tick(t, say) {
      if (say.line >= 1 && cut < 0) cut = t;
      sea.show(cut < 0); walk.show(cut >= 0);
      if (cut >= 0) walk.line.forEach((p, i) => p.move(p.x, p.y - (Math.floor((t + i * 90) / 260) % 2), t / 260 + i));
      if (cut < 0) zoomTo(A, 1 + 0.06 * ease(t / 9000), 240, 130); else zoomTo(A, 1 + 0.14 * ease((t - cut) / 8000), 240, 110);
    }
  };
}

// ---------------------------------------------------------------- the rift closes, one more knot

function nightLake(c) {
  const above = g => {
    sky(g, { cols: ['#0c0c2c', '#1c1c54', '#383880', '#6c58a0', '#b87c9c'], y1: 160, stars: 120, clouds: [[120, 36, 1.1, 6, ['#201c4c', '#3c3874', '#8c74b4']], [330, 70, 1.2, 14, ['#201c4c', '#3c3874', '#8c74b4']]] });
    moon(g, 60, 44, 13);
    volcanoes(g, 158, '#6c58a0');
    rect(g, '#383058', 0, 154, W, 8);
    temple(g, 372, 162, 0.55); temple(g, 116, 162, 0.3); palace(g, 290, 164, 40, 16, '#5c2c54'); palace(g, 424, 164, 50, 20, '#5c2c54');
    smear(g, 0.45, () => rect(g, '#141438', 0, 100, W, 66));
    for (const x of [301, 316, 436, 452, 368]) rect(g, '#ffc060', x, 155, 3, 4);
  };
  above(c);
  water(c, 0, spare(above), { y0: 165, y1: H, tint: '#10143c', strength: 0.3, glints: [], seed: 9 });
  rect(c, '#1c1434', 0, 196, W, 74); wash(c, ['#6c5c84', '#48406c', '#2c2450', '#140c2c'], 201, H); rect(c, '#b0a0d0', 0, 196, W, 3); rect(c, '#54487c', 0, 199, W, 3);
  for (let y = 206, d = 5; y < H; y += d, d *= 1.3) rect(c, '#1c1438', 0, y, W, 1);
}
function closed8(A) {
  let now = 0;
  A.image(A.bake('c8_nightlake', W, H, nightLake));
  A.live((c, f) => {
    twinkle(c, f, 9, 90);
    ripples(c, f, 168, '#8c80c8', 26);
    const open = 1 - ease((now - 1300) / 900);
    riftTear(c, f, 240, 82, open);
    burst(c, (now - 2250) / 600, 240, 82);
    // the quipu: a main cord, and coloured strings with their knots
    stroke(c, '#c8a878', curve([[404, 160], [420, 166], [440, 162]]), 2);
    ['#f0e0c0', '#c84848', '#f0c848', '#48a890', '#c890d8', '#f0e0c0', '#d87c38'].forEach((col, i) => {
      const x = 407 + i * 5, y = 162 + Math.sin(i / 6 * 3.14) * 4, sw = Math.sin(f / 9 + i) * 1.6, len = 30 + (i * 13) % 20;
      stroke(c, col, curve([[x, y], [x + sw * 0.4, y + len * 0.5], [x + sw, y + len]]), 1);
      for (let k = 1; k <= 1 + (i * 2) % 3; k++) oval(c, col, x + sw * k / 3, y + k * len / 4, 1.8, 1.8);
    });
    if (now > 3200) { const k = Math.min(1, (now - 3200) / 600); glow(c, '#fff0c0', 422, 188, 12, 12, 0.7 * (1 - k * 0.5)); oval(c, '#ffffff', 422, 188, 2.4 * k, 2.4 * k); }
    for (const x of [30]) { rect(c, '#54487c', x - 4, 192, 9, 18); glow(c, '#ffa040', x, 186, 30, 24, 0.4); fire(c, f, x, 192, { w: 11, h: 15, seed: 2 }); }
  });
  const four = party(A, { light: '#e8d0ff', ground: 214 });
  const keeper = walker(A, 'keeper', 70, folk('#8c3c48', { gown: true, hat: 'wrap', hatCol: '#e8c060', hair: '#c8c0c8', arm: 'carry', dir: -1, sash: '#48a890', glowCol: '#c8b8ff' }));
  return { tick(t) { now = t; four.tick(t); keeper(448, 214, t / 800); zoomTo(A, 1 + 0.05 * ease(t / 6000), 260, 100); } };
}

export default { lake, city, quay, still, isolation, closed8 };

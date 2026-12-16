// Chapter 21's boss, the Twin Engines. Two latecomers to industry share one rail
// yard: a huge armored Russian locomotive on the long track across the top, and
// a small, quick Japanese engine down on the Meiji coal quay. Two bosses, one
// shared health bar split in two halves (see "the fight" below for the rules).
//
// The yard is split down the middle. Left: a snowy Russian yard at dusk, cold
// blue light, pine forest behind. Right: a Meiji port at dusk, warm light off
// the bay, brick warehouses, a coal pier and a coal barge. One track runs across
// the top of both halves (over a trestle on the port side), so it reads as two
// places but one arena.
//
// History (Stearns ch21, chapter21-text.txt line numbers):
//  - Crimean War loss: the West won by its industrial edge, ships and guns (~352-362).
//  - Perry's warships in Edo Bay in 1853 forced Japan open (~1092-1097).
//  - The trans-Siberian railroad joined European Russia to the Pacific (~496-501).
//    Russia ranked fourth in the world in steel (~583).
//  - 1904: Japan won. Russia "could not move its fleet quickly to the Pacific" (~866-869).
//  - Defeat set off the Revolution of 1905: strikes and risings at home (~893-896).
//  - Japan: state-built railroads (~1357), Western techniques with a Japanese
//    spirit (~1480), "resource-poor", imported coal, paid for imports with
//    exports, above all silk (~1431-1437).
//  - Both used the state to sponsor change (~97-98).
// Design: docs/boss-designs/ch21.md (boss-designs branch).

import { W, H } from '../../config.js';
import { rect, poly, oval, blob, curve, stroke, rnd, wash, cloud, onto, mix } from '../../core/anime.js';
import { txt, burst, floatText } from '../../core/ui.js';
import { sfx } from '../../core/sfx.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export const TRACK_Y = 100;                  // the top rail, where the Russian train runs
export const FLOOR = { top: 124, bottom: 250 };
export const SEAM = 240;                     // where snow gives way to the quay
export const QUAY_EDGE = 410;                // the quay wall; the bay is to its right
export const SIDING_Y = 172;                 // the short siding the Japanese engine uses
export const PIER = { x0: QUAY_EDGE, x1: 478, y: 196 };
export const RUS_W = 134, RUS_H = 86, CAR_W = 34, CAR_H = 40, JAP_W = 94, JAP_H = 68;

const RUS = { base: '#4c5c56', dark: '#2e3a3a', deep: '#1c2428', light: '#7c8e84', hi: '#b8c8bc', brass: '#c8943c', brassHi: '#f0c870' };
const JAP = { base: '#2e2a3c', dark: '#1c1a28', deep: '#110f1a', light: '#5c5878', hi: '#b0acd0', red: '#d6412c', redHi: '#ff7a5a', brass: '#e2b450', brassHi: '#fff0a0' };
const SNOW = { deep: '#5e5c90', shade: '#77759f', base: '#9290bc', lit: '#aeaad0', hi: '#d2cee8' };
const HOT = ['#7a1a1a', '#e0482a', '#ff9a3a', '#ffe08a'];   // Russian furnace glow
const COOL = ['#14504c', '#2fb0a0', '#9ef0dc', '#e8fff8'];  // Japanese lamp glow

const glow = (c, col, x, y, rx, ry, n = 8, a = 0.07) => {
  for (let i = n; i >= 1; i--) { c.globalAlpha = a; oval(c, col, x, y, rx * i / n, ry * i / n); }
  c.globalAlpha = 1;
};

// ---------------------------------------------------------------- the yard

export function paintYard(c) {
  const r = rnd(21), q = rnd(7);
  // dusk sky: indigo above, rose and amber at the horizon
  wash(c, ['#141230', '#2a2050', '#4e2e66', '#8a3e70', '#d0626a', '#f49a6a', '#ffc884'], 0, 84);
  // the left half is colder: a blue veil that fades out toward the middle
  for (let x = 0; x < 300; x += 6) { c.globalAlpha = Math.max(0, 0.34 * (1 - x / 300)); rect(c, '#24306e', x, 0, 6, 84); }
  c.globalAlpha = 1;
  // the low sun over the bay, behind the port
  glow(c, '#ffb070', 352, 80, 150, 60, 12, 0.06);
  oval(c, '#ffd890', 352, 78, 15, 15); oval(c, '#fff0c0', 352, 78, 11, 11);
  // long streaky dusk clouds, lit from below
  for (let y = 8; y < 64; y += 3) for (let x = -30; x < W; x += 30 + q() * 60) {
    if (q() < 0.42) { const warm = x > 200; rect(c, warm ? (y > 40 ? '#e07a72' : '#7a3e6a') : (y > 40 ? '#6a5a92' : '#2e2a5e'), x, y, 16 + q() * 54, 1); }
  }
  cloud(c, 70, 30, 0.9, ['#1e1c46', '#3a3470', '#6a64a0'], 4);
  cloud(c, 420, 24, 1.0, ['#5a2a5a', '#a8506a', '#f09078'], 11);
  cloud(c, 250, 14, 0.6, ['#2e2256', '#5a3a74', '#9a5a80'], 6);
  // a few early stars over the cold side
  for (let i = 0; i < 18; i++) rect(c, r() < 0.5 ? '#d8d4ff' : '#9a98d8', r() * 220, r() * 30, 1, 1);

  // ---- far left: snowy hills and dark pine forest
  blob(c, '#4e4a84', [[-20, 84], [-10, 62], [40, 54], [100, 60], [150, 52], [210, 62], [260, 70], [270, 90], [-20, 90]]);
  onto(c, () => { for (let k = 0; k < 40; k++) rect(c, '#6a66a0', r() * 260, 54 + r() * 12, 8 + r() * 20, 1); });
  const pine = (x, base, h, dark, tip) => {
    for (let k = 0; k < 4; k++) { const y = base - h + k * h / 4, w = 3 + k * h / 9; poly(c, dark, [[x, y - 2], [x + w, y + h / 3], [x - w, y + h / 3]]); rect(c, tip, x - w + 2, y + h / 3 - 1, w * 2 - 4, 1); }
    rect(c, dark, x - 1, base, 2, 3);
  };
  for (let x = -6; x < 250; x += 5 + r() * 6) pine(x, 76 + r() * 4, 14 + r() * 10, '#232244', '#4a4884');
  rect(c, '#232244', 0, 80, 252, 6);
  for (let x = 2; x < 250; x += 7 + r() * 8) pine(x, 84, 10 + r() * 8, '#1a1a36', '#3a3a70');
  // a depot shed with a snowy roof and warm windows, and a water tower
  poly(c, '#1c1c38', [[18, 96], [18, 70], [24, 64], [120, 64], [126, 70], [126, 96]]);
  poly(c, SNOW.lit, [[14, 70], [24, 62], [120, 62], [130, 70], [124, 72], [20, 72]]);
  for (let x = 26; x < 120; x += 13) { rect(c, '#3a2a3a', x, 76, 7, 10); rect(c, '#ffb860', x + 1, 77, 5, 8); rect(c, '#ffe0a0', x + 1, 77, 2, 3); }
  glow(c, '#ffb060', 72, 84, 70, 16, 6, 0.05);
  rect(c, '#1c1c38', 156, 56, 3, 40); rect(c, '#1c1c38', 176, 56, 3, 40);
  for (const y of [66, 80]) stroke(c, '#1c1c38', [[157, y], [178, y + 12]], 1);
  poly(c, '#262446', [[150, 58], [154, 36], [182, 36], [186, 58]]);
  for (let y = 40; y < 58; y += 4) rect(c, '#3a3866', 152, y, 32, 1);
  poly(c, SNOW.lit, [[148, 38], [168, 28], [188, 38], [182, 40], [154, 40]]);

  // ---- far right: a snow-capped mountain, the bay and a port town
  poly(c, '#5e3e6e', [[350, 84], [420, 40], [436, 36], [454, 44], [500, 76], [500, 84]]);
  onto(c, () => { poly(c, '#f2b8b0', [[410, 46], [420, 40], [436, 36], [454, 44], [462, 50], [448, 52], [440, 47], [430, 54], [420, 49], [412, 53]]); poly(c, '#7a4e7a', [[436, 36], [500, 76], [500, 84], [450, 84]]); });
  // the bay, mirroring the sky
  wash(c, ['#e8866a', '#a05470', '#5a3462', '#3a2a52'], 84, 130, 250, W);
  for (let y = 86; y < 130; y += 2) for (let x = 250 + (y * 7) % 13; x < W; x += 12 + r() * 30) rect(c, r() < 0.5 ? '#2a2046' : '#7a4a6a', x, y, 4 + r() * 12, 1);
  for (let y = 85; y < 130; y += 2) { const w = 10 + (y - 84) * 1.2; for (let n = 0; n < 3; n++) rect(c, r() < 0.5 ? '#ffd890' : '#ffa068', 352 + (r() - 0.5) * w * 2, y, 2 + r() * 6, 1); }
  // the town along the far shore: brick warehouses, a clock tower, a chimney
  const ROOF = '#3e2440', WALL = '#5a2e44';
  for (let i = 0; i < 11; i++) {
    const x = 262 + i * 20 + (r() * 4 | 0), h = 7 + (r() * 8 | 0);
    rect(c, WALL, x, 84 - h, 17, h + 1); poly(c, ROOF, [[x - 2, 85 - h], [x + 8, 80 - h], [x + 19, 85 - h]]);
    if (r() < 0.7) { rect(c, '#ffc070', x + 4, 86 - h + 2, 2, 2); rect(c, '#ffc070', x + 10, 86 - h + 2, 2, 2); }
  }
  rect(c, WALL, 300, 58, 8, 26); poly(c, ROOF, [[298, 58], [304, 50], [310, 58]]); oval(c, '#ffe0a0', 304, 63, 2, 2);
  rect(c, '#3a1e36', 330, 54, 5, 30); cloud(c, 334, 48, 0.25, ['#5a3a5e', '#8a5a74', '#c08088'], 2);
  // ships at anchor out in the bay
  for (const [x, s] of [[392, 1], [452, 0.8]]) {
    poly(c, '#2a1a36', [[x - 14 * s, 92], [x + 14 * s, 92], [x + 10 * s, 97], [x - 10 * s, 97]]);
    rect(c, '#2a1a36', x - 2, 80, 2, 12); rect(c, '#2a1a36', x + 5 * s, 83, 2, 9); rect(c, '#2a1a36', x - 9 * s, 85, 4, 7);
  }
  // a lighthouse on the far breakwater
  rect(c, '#3a2a40', 466, 70, 6, 16); rect(c, '#e8d8c8', 466, 74, 6, 3); oval(c, '#fff0b0', 469, 69, 3, 3); glow(c, '#ffe0a0', 469, 69, 22, 10, 5, 0.08);

  // ---- the top track. Left: a snowy embankment. Right: a steel trestle over the water.
  // embankment slope, with the train's cast shadow on it
  poly(c, SNOW.shade, [[-4, 104], [250, 104], [260, 128], [-4, 128]]);
  onto(c, () => { for (let k = 0; k < 60; k++) rect(c, r() < 0.5 ? SNOW.base : SNOW.deep, r() * 260, 106 + r() * 20, 6 + r() * 16, 1); });
  c.globalAlpha = 0.45; rect(c, '#2a2850', 0, 104, 252, 6); c.globalAlpha = 1;
  // the trestle: girders, X bracing and piers down into the bay
  for (let x = 250; x < W + 20; x += 34) {
    rect(c, '#2a1e36', x, 106, 4, 26); rect(c, '#4a3a52', x, 106, 1, 26);
    stroke(c, '#2a1e36', [[x + 2, 108], [x + 34, 124]], 2); stroke(c, '#2a1e36', [[x + 34, 108], [x + 2, 124]], 2);
  }
  rect(c, '#2a1e36', 250, 104, W - 250, 4); rect(c, '#5a4660', 250, 104, W - 250, 1);
  // ballast, sleepers and two rails all the way across
  rect(c, '#3a3450', 0, 96, W, 8);
  for (let x = 0; x < W; x += 6) rect(c, x < 250 ? '#5a4a48' : '#4a3a3a', x, 97, 4, 6);
  for (const [y, col] of [[96, '#8a8ca8'], [101, '#6a6c88']]) { rect(c, '#1c1a2c', 0, y, W, 2); rect(c, col, 0, y, W, 1); }
  for (let x = 0; x < 250; x += 9 + r() * 14) rect(c, SNOW.hi, x, 95 + (r() * 2 | 0), 3 + r() * 6, 1);

  // ---- the ground of the yard
  // snow on the left: soft light from the lamps, blue shade under the embankment
  wash(c, ['#6c6a9a', SNOW.base, SNOW.base, '#86849f'], 118, H, 0, 262);
  for (const [x, y, rx, ry] of [[120, 196, 120, 46], [30, 220, 60, 30]]) { c.globalAlpha = 0.18; oval(c, SNOW.lit, x, y, rx, ry); oval(c, SNOW.lit, x, y, rx * 0.7, ry * 0.7); }
  c.globalAlpha = 1;
  for (let k = 0; k < 260; k++) {   // soft wind ripples in the snow
    const x = r() * 250, y = 126 + r() * 144, w = 3 + r() * 10;
    rect(c, r() < 0.5 ? mix(SNOW.base, SNOW.lit, 0.6) : mix(SNOW.base, SNOW.shade, 0.6), x, y, w, 1);
  }
  // sledge runners curving across the yard, and a line of footprints
  for (const off of [0, 5]) stroke(c, mix(SNOW.base, SNOW.deep, 0.45), curve([[-4, 236 + off], [60, 222 + off], [130, 230 + off], [200, 212 + off], [252, 206 + off]]), 1);
  for (let k = 0; k < 14; k++) { const x = 40 + k * 13, y = 180 - Math.sin(k / 2) * 8 + (k % 2) * 3; rect(c, SNOW.shade, x, y, 2, 1); rect(c, SNOW.deep, x, y + 1, 2, 1); }
  // drifts banked against the edges of the yard, with blue shadows
  for (const [x, y, rx, ry] of [[-4, 262, 46, 14], [58, 270, 40, 10], [150, 272, 54, 10], [-6, 150, 16, 22]]) {
    oval(c, SNOW.shade, x + 3, y + 2, rx, ry); oval(c, SNOW.lit, x, y, rx, ry); oval(c, SNOW.hi, x - rx * 0.25, y - ry * 0.4, rx * 0.55, ry * 0.4);
  }
  // a snow fence along the foot of the embankment
  for (let x = 4; x < 236; x += 5) { rect(c, '#3a3050', x, 112, 2, 9); rect(c, '#6a5a70', x, 112, 1, 9); }
  for (const y of [114, 118]) rect(c, '#3a3050', 2, y, 234, 1);
  for (let x = 2; x < 236; x += 7 + r() * 9) rect(c, SNOW.hi, x, 111, 3 + r() * 5, 1);
  oval(c, SNOW.lit, 120, 123, 130, 3);
  // the quay on the right: warm stone setts, a little bigger toward the front, wet at dusk
  const Q = ['#5e4858', '#644c5c', '#5a4454', '#614a58'], MORTAR = '#4c3a48';
  rect(c, MORTAR, 236, 122, QUAY_EDGE - 236, H - 122);
  for (let y = 124, row = 0; y < H + 4; row++) {   // rounded cobbles, a little bigger toward the front
    const s2 = 4 + (y - 122) / 50;
    for (let x = 238 + (row % 2) * s2 * 0.6; x < QUAY_EDGE + 4; x += s2 * 1.25 + r() * 2) {
      oval(c, Q[(r() * 4) | 0], x, y, s2 * 0.62 + r(), s2 * 0.42);
      if (r() < 0.5) rect(c, '#6e5664', x - 1, y - s2 * 0.3, 2, 1);
    }
    y += s2 * 0.85;
  }
  rect(c, '#2a1e2a', QUAY_EDGE, 122, 6, H - 122);
  // wet sheen: long warm reflections under the lamps and the sunset
  for (const [x, w] of [[292, 10], [352, 18]]) for (let y = 140; y < H; y += 2) if (r() < 0.55) { c.globalAlpha = 0.35 * (1 - (y - 140) / 160); rect(c, '#ffb070', x - w / 2 + (r() - 0.5) * w, y, 2 + r() * 4, 1); }
  c.globalAlpha = 1;
  // the snow edge where the two halves meet: ragged, lit on top, shadow on the stone
  const edge = [], r2 = rnd(4);
  for (let y = 120; y <= H + 4; y += 3) edge.push([246 + Math.sin(y / 17) * 6 + Math.sin(y / 5.3) * 2.5 + (r2() - 0.5) * 3, y]);
  poly(c, '#3e3044', [[200, 118], ...edge.map(([x, y]) => [x + 4, y + 2]), [200, H + 4]]);
  poly(c, SNOW.base, [[-2, 118], ...edge, [-2, H + 4]]);
  for (const [x, y] of edge) if (r2() < 0.7) rect(c, SNOW.lit, x - 4 - r2() * 3, y, 3 + r2() * 3, 1);
  for (let k = 0; k < 8; k++) { const y = 136 + k * 16 + r() * 8, x = 262 + r() * 22, w = 5 + r() * 7; oval(c, '#3e3050', x, y, w, 1.5); rect(c, '#b890a0', x - w / 2, y - 1, w * 0.6, 1); }
  // a semaphore signal where the two yards meet
  rect(c, '#1c1a2a', 258, 58, 3, 46); rect(c, '#4a4660', 258, 58, 1, 46);
  rect(c, '#1c1a2a', 250, 62, 18, 4); rect(c, '#e8e0d8', 252, 63, 7, 2); rect(c, '#c8403a', 259, 63, 7, 2);
  oval(c, '#ff5a3a', 254, 70, 2, 2); oval(c, '#7af0c0', 264, 70, 2, 2);
  glow(c, '#ff6a4a', 254, 70, 10, 8, 4, 0.1); glow(c, '#7af0c0', 264, 70, 10, 8, 4, 0.1);
  rect(c, '#2a2638', 252, 102, 12, 2);

  // the siding across the yard: buried in snow on the left, clear on the quay
  for (let x = 0; x < QUAY_EDGE - 6; x += 7) rect(c, x < 248 ? '#7a7498' : '#3a2a34', x, SIDING_Y - 2, 4, 7);
  for (const y of [SIDING_Y - 2, SIDING_Y + 3]) {
    rect(c, '#2a2638', 0, y, QUAY_EDGE - 8, 1);
    rect(c, '#9a9cb8', 0, y - 1, QUAY_EDGE - 8, 1);
  }
  onto(c, () => { for (let x = 0; x < 246; x += 6 + r() * 10) rect(c, SNOW.lit, x, SIDING_Y - 3, 3 + r() * 9, 3); });
  // buffer stop at the end of the siding, red and white
  rect(c, '#2a1a24', QUAY_EDGE - 16, SIDING_Y - 10, 8, 14); rect(c, '#d84a3a', QUAY_EDGE - 16, SIDING_Y - 10, 8, 4); rect(c, '#f4e6d0', QUAY_EDGE - 14, SIDING_Y - 10, 3, 4);

  // the quay wall and the bay at the right edge
  rect(c, '#2a1e2a', QUAY_EDGE, 124, 6, H - 124); rect(c, '#8a6a66', QUAY_EDGE, 124, 1, H - 124);
  for (let y = 128; y < H; y += 7) rect(c, '#1c141e', QUAY_EDGE + 1, y, 5, 1);
  wash(c, ['#4a2e56', '#30264a', '#1e1a3a', '#141430'], 124, H, QUAY_EDGE + 6, W);
  for (let y = 126; y < H; y += 2) for (let x = QUAY_EDGE + 6 + (y * 5) % 9; x < W; x += 8 + r() * 16) rect(c, r() < 0.4 ? '#5a3e6a' : '#262044', x, y, 3 + r() * 8, 1);
  for (let y = 126; y < H; y += 3) if (r() < 0.6) rect(c, r() < 0.5 ? '#ffb070' : '#e07060', QUAY_EDGE + 12 + r() * 50, y, 2 + r() * 5, 1);
  // the coal pier: planks on piles, with the coal heaped on the quay beside it
  for (let x = PIER.x0 + 6; x < PIER.x1; x += 14) { rect(c, '#1e1622', x, PIER.y + 6, 3, 20); rect(c, '#3e2e36', x, PIER.y + 6, 1, 20); }
  rect(c, '#1e1622', PIER.x0, PIER.y + 12, PIER.x1 - PIER.x0, 6);
  for (let x = PIER.x0; x < PIER.x1; x += 4) { rect(c, '#6a4a3e', x, PIER.y, 3, 7); rect(c, '#8e6a52', x, PIER.y, 3, 1); }
  rect(c, '#2a1e22', PIER.x0, PIER.y + 7, PIER.x1 - PIER.x0, 1);
  for (const x of [PIER.x0 + 10, PIER.x1 - 4]) { rect(c, '#2a1e22', x - 2, PIER.y - 6, 4, 7); rect(c, '#e2b450', x - 2, PIER.y - 7, 4, 1); }
  const heap = (x, y, w, h) => {
    blob(c, '#121018', [[x - w, y], [x - w * 0.5, y - h * 0.7], [x - 2, y - h], [x + w * 0.5, y - h * 0.6], [x + w, y]]);
    onto(c, () => { for (let k = 0; k < 26; k++) rect(c, r() < 0.5 ? '#2e2c44' : '#4c4a6a', x - w + r() * w * 2, y - h + r() * h, 2, 1); poly(c, '#5a4a62', [[x - 2, y - h], [x + w, y], [x + w * 0.6, y]]); });
    for (let k = 0; k < 4; k++) rect(c, '#a8a4d0', x - w * 0.6 + r() * w, y - h * 0.8 + r() * h * 0.6, 1, 1);
  };
  heap(386, 196, 20, 16); heap(364, 200, 13, 10);
  // a small derrick crane at the pier head for the coal baskets
  stroke(c, '#2a1e2a', [[468, PIER.y], [468, 152]], 3); stroke(c, '#2a1e2a', [[468, 154], [440, 166]], 2);
  stroke(c, '#5a4a52', [[440, 166], [440, 184]], 1); rect(c, '#3a2a2a', 436, 184, 8, 5);

  // stacked steel rails half buried in snow at the front of the yard
  blob(c, SNOW.lit, [[2, 254], [14, 240], [34, 238], [48, 246], [50, 258], [2, 262]]); blob(c, SNOW.hi, [[10, 244], [24, 239], [38, 242], [24, 245]]);
  for (let k = 0; k < 4; k++) { const y = 254 - k * 4, x = 30 + k * 3, w = 40 - k * 6; rect(c, '#1e1e30', x, y - 1, w + 1, 4); rect(c, '#5a5e78', x, y, w, 2); rect(c, '#a8aec8', x, y, w, 1); rect(c, '#2e3248', x + w - 2, y, 2, 3); rect(c, SNOW.hi, x + 4, y - 1, w * 0.5, 1); }
  oval(c, SNOW.shade, 52, 258, 26, 3);
  // crates and a rope coil on the quay, near the front
  const crate = (x, y, w, h) => { rect(c, '#2a1a1c', x - 1, y - 1, w + 2, h + 2); rect(c, '#8a5a3a', x, y, w, h); rect(c, '#b07a4c', x, y, w, 2); rect(c, '#5a3a28', x, y + h - 2, w, 2); stroke(c, '#5a3a28', [[x + 1, y + 2], [x + w - 2, y + h - 3]], 1); };
  oval(c, '#2a1e2a', 342, 266, 26, 4); crate(322, 250, 16, 14); crate(338, 254, 14, 11); crate(327, 240, 12, 10);
  oval(c, '#2a1a1c', 372, 262, 8, 4); oval(c, '#c8a070', 372, 261, 7, 3); oval(c, '#8a6a48', 372, 261, 4, 1.5); oval(c, '#2a1a1c', 372, 261, 1.5, 0.8);

  // lamp posts with warm pools of light on the ground
  for (const [x, y, warm] of [[208, 132, false], [292, 132, true], [26, 200, false]]) {
    glow(c, warm ? '#ffb468' : '#f0c0b0', x, y + 18, 50, 16, 7, 0.08);
    rect(c, '#1c1a2a', x - 1, y - 22, 2, 24); rect(c, '#1c1a2a', x - 3, y + 1, 6, 2);
    poly(c, '#1c1a2a', [[x - 4, y - 22], [x + 4, y - 22], [x + 2, y - 28], [x - 2, y - 28]]);
    rect(c, '#ffe0a0', x - 2, y - 26, 4, 3);
    glow(c, '#ffd890', x, y - 24, 12, 10, 5, 0.1);
  }

  // colour grade: darker corners and edges
  for (let i = 0; i < 16; i++) { c.globalAlpha = 0.03; const k = 30 - i * 2; rect(c, '#0c0a1e', 0, 0, k, H); rect(c, '#0c0a1e', W - k, 0, k, H); rect(c, '#0c0a1e', 0, H - k, W, k); }
  c.globalAlpha = 1;
}

// Falling snow on the cold side and drifting steam and embers on the warm side.
// f is the animation frame (12 a second).
export function paintWeather(c, f) {
  const r = rnd(33);
  for (let i = 0; i < 70; i++) {
    const x0 = r() * 260, sp = 0.6 + r() * 0.8, y = (r() * H + f * sp) % H, x = x0 + Math.sin((f + i * 7) / 14) * 4;
    rect(c, r() < 0.3 ? '#ffffff' : '#d4d2f0', x, y, r() < 0.2 ? 2 : 1, 1);
  }
  for (let i = 0; i < 14; i++) {
    const x = 260 + r() * 220, y = 260 - ((f * (0.4 + r() * 0.5) + i * 37) % 160);
    rect(c, r() < 0.5 ? '#ffb060' : '#ffe0a0', x, y, 1, 1);
  }
}

// A puff of steam: soft, lit warm or cold depending on the side.
export function paintSteam(c, x, y, s, warm) {
  const cols = warm ? ['#b88a98', '#e2c4c4', '#fff0e4'] : ['#8a8ab8', '#c4c4e4', '#f0f0ff'];
  c.globalAlpha = 0.8; cloud(c, x, y, s, cols, (x * 7 + y) | 0); c.globalAlpha = 1;
}

// ---------------------------------------------------------------- the Russian engine

// Faces right. A huge armored locomotive: plated boiler, armored skirt over the
// wheels, a ram prow with a hot visor eye and a big headlamp, a tall stack, the
// firebox glowing under the cab, snow on top.
export function paintRusEngine(c) {
  const G = 82;   // rail level
  const wheel = (x, y, rr, hub) => {
    oval(c, RUS.deep, x, y, rr, rr); oval(c, '#3a4440', x, y, rr - 2, rr - 2);
    for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; stroke(c, '#6a7a72', [[x, y], [x + Math.cos(a) * (rr - 2), y + Math.sin(a) * (rr - 2)]], 1); }
    oval(c, hub, x, y, rr * 0.28, rr * 0.28); rect(c, RUS.hi, x - rr + 2, y - 2, 1, 3);
  };
  // the firebox glowing under the cab
  rect(c, '#1c0c0e', 6, G - 22, 26, 12);
  for (const [k, col] of [[0, HOT[0]], [2, HOT[1]], [4, HOT[2]]]) rect(c, col, 7 + k, G - 21 + k, 24 - k * 2, 10 - k * 2);
  for (let x = 8; x < 32; x += 4) rect(c, '#1c0c0e', x, G - 21, 1, 10);
  wheel(18, G - 9, 9, RUS.brass);
  for (const x of [46, 70, 94]) wheel(x, G - 12, 12, '#c8463c');
  wheel(116, G - 7, 7, RUS.brass);
  stroke(c, RUS.brassHi, [[46, G - 8], [94, G - 8]], 2);
  rect(c, RUS.deep, 4, G - 26, 122, 6);
  // the boiler: a long plated cylinder
  poly(c, RUS.deep, [[30, 62], [30, 28], [36, 22], [114, 22], [118, 28], [118, 62]]);
  poly(c, RUS.base, [[32, 60], [32, 29], [37, 24], [114, 24], [116, 29], [116, 60]]);
  onto(c, () => {
    rect(c, RUS.light, 32, 28, 86, 5); rect(c, RUS.hi, 38, 29, 70, 1);
    rect(c, RUS.dark, 32, 46, 86, 16);
    for (let x = 46; x < 116; x += 15) { rect(c, RUS.deep, x, 24, 1, 38); rect(c, RUS.brass, x + 1, 24, 2, 38); rect(c, RUS.brassHi, x + 1, 30, 1, 4); }
    for (let x = 38; x < 114; x += 7) { rect(c, RUS.hi, x, 37, 1, 1); rect(c, RUS.light, x, 52, 1, 1); }
  });
  // domes and the tall stack, glowing inside
  oval(c, RUS.dark, 60, 23, 8, 6); oval(c, RUS.brass, 60, 22, 7, 5); rect(c, RUS.brassHi, 56, 19, 4, 1);
  oval(c, RUS.dark, 78, 23, 6, 5); oval(c, RUS.light, 77, 22, 4, 3);
  poly(c, RUS.deep, [[94, 24], [92, 7], [87, 2], [111, 2], [106, 7], [104, 24]]);
  poly(c, RUS.base, [[95, 24], [94, 7], [98, 4], [100, 4], [100, 24]]);
  rect(c, RUS.brass, 88, 6, 22, 2); rect(c, RUS.brassHi, 88, 6, 8, 1);
  rect(c, HOT[1], 91, 1, 16, 2); rect(c, HOT[3], 95, 1, 8, 1);
  // the cab at the back: armored, a slit window lit by the fire
  poly(c, RUS.deep, [[2, 64], [2, 16], [6, 12], [34, 12], [34, 64]]);
  poly(c, RUS.base, [[4, 62], [4, 17], [7, 14], [20, 14], [20, 62]]);
  onto(c, () => { poly(c, RUS.dark, [[20, 14], [34, 14], [34, 64], [20, 64]]); rect(c, RUS.hi, 5, 18, 1, 40); for (let y = 30; y < 60; y += 6) { rect(c, RUS.light, 8, y, 1, 1); rect(c, RUS.light, 28, y, 1, 1); } });
  rect(c, '#0c0c14', 8, 22, 20, 6); rect(c, HOT[2], 9, 23, 18, 4); rect(c, HOT[3], 10, 23, 6, 1);
  rect(c, RUS.dark, 0, 9, 37, 4); rect(c, RUS.light, 0, 9, 37, 1);
  // the armored skirt over the wheels, riveted, with brass trim
  poly(c, RUS.deep, [[26, 72], [26, 54], [124, 54], [128, 64], [122, 72]]);
  poly(c, RUS.dark, [[28, 70], [28, 56], [122, 56], [125, 64], [120, 70]]);
  onto(c, () => { rect(c, RUS.base, 28, 56, 98, 3); for (let x = 32; x < 122; x += 6) { rect(c, RUS.hi, x, 58, 1, 1); rect(c, RUS.light, x, 66, 1, 1); } });
  rect(c, RUS.brass, 26, 70, 98, 2);
  // the ram prow: a heavy wedge with a hot visor eye and a big headlamp
  poly(c, RUS.deep, [[114, 16], [122, 20], [132, 52], [132, 70], [114, 70]]);
  poly(c, RUS.base, [[115, 19], [121, 22], [129, 50], [129, 68], [115, 68]]);
  onto(c, () => { poly(c, RUS.light, [[115, 19], [118, 20], [118, 68], [115, 68]]); for (let y = 46; y < 68; y += 5) rect(c, RUS.hi, 125, y, 1, 1); });
  poly(c, '#0c0c14', [[115, 31], [126, 34], [128, 42], [115, 41]]);
  poly(c, HOT[1], [[116, 32], [125, 35], [127, 40], [116, 39]]);
  rect(c, HOT[2], 117, 35, 9, 2); rect(c, HOT[3], 120, 35, 4, 1);
  oval(c, RUS.deep, 121, 16, 6, 6); oval(c, RUS.brass, 121, 16, 5, 5); oval(c, '#fff0b0', 122, 16, 3.5, 3.5); oval(c, '#ffffff', 123, 15, 1.5, 1.5);
  // the cowcatcher: heavy iron bars
  poly(c, RUS.deep, [[110, 70], [131, 70], [134, 80], [110, 82]]);
  for (let x = 112; x < 133; x += 4) stroke(c, RUS.light, [[x, 71], [x + 1, 80]], 1);
  rect(c, RUS.brass, 110, 70, 22, 1);
  // snow lying on the cab roof, boiler top and skirt
  blob(c, SNOW.hi, [[0, 9], [8, 6], [22, 6], [37, 9], [33, 11], [4, 11]]);
  for (const [x, w] of [[40, 12], [66, 6], [82, 8]]) poly(c, '#e8e6f8', [[x, 24], [x + 2, 21], [x + w, 21], [x + w + 2, 24]]);
  for (const x of [34, 58, 82, 104]) rect(c, '#e8e6f8', x, 54, 9, 1);
}

// A car of the long train: a riveted boxcar with snow on its roof. The open one
// is the rear car caught on a turn, its doors slid wide and its core showing.
export const paintCar = open => c => {
  const G = 37;
  for (const x of [8, 26]) { oval(c, RUS.deep, x, G - 4, 4.5, 4.5); oval(c, '#5a6a62', x, G - 4, 2.5, 2.5); rect(c, RUS.brass, x - 1, G - 5, 2, 2); }
  rect(c, RUS.deep, 2, G - 9, 30, 3);
  poly(c, '#2a1a1e', [[1, 30], [1, 7], [33, 7], [33, 30]]);
  poly(c, '#6a3a34', [[2, 29], [2, 8], [32, 8], [32, 29]]);
  onto(c, () => {
    rect(c, '#8e5244', 2, 8, 30, 3); rect(c, '#4a2826', 2, 24, 30, 5);
    for (let x = 6; x < 32; x += 6) rect(c, '#4a2826', x, 11, 1, 13);
    for (const y of [10, 27]) for (let x = 4; x < 32; x += 4) rect(c, '#c09070', x, y, 1, 1);
  });
  rect(c, '#1c1418', 0, 5, 34, 3); rect(c, '#9a8a8c', 0, 5, 34, 1);
  if (open) {
    rect(c, '#1c0c0e', 9, 11, 16, 17);
    for (const [k, col] of [[0, HOT[0]], [2, HOT[1]], [4, HOT[2]]]) rect(c, col, 10 + k, 12 + k, 14 - k * 2, 15 - k * 2);
    poly(c, HOT[3], [[17, 14], [21, 19], [17, 25], [13, 19]]); poly(c, '#ffffff', [[17, 17], [19, 19], [17, 22], [15, 19]]);
    for (const x of [2, 26]) { rect(c, '#3a2022', x, 10, 6, 19); rect(c, '#7a4a40', x, 10, 6, 2); stroke(c, '#2a1416', [[x, 11], [x + 5, 28]], 1); }
  } else {
    rect(c, '#3a2022', 10, 11, 14, 17); stroke(c, '#7a4a40', [[11, 12], [22, 26]], 1); stroke(c, '#7a4a40', [[22, 12], [11, 26]], 1);
    rect(c, '#9a8a8c', 16, 11, 2, 17);
  }
  blob(c, SNOW.hi, [[0, 5], [8, 2], [20, 3], [34, 4], [32, 7], [2, 7]]);
};

// ---------------------------------------------------------------- the Japanese engine

// Faces left. Small and neat: gloss black with vermilion trim and brass, calm
// jade eyes, a coal hopper on its back, and two tall silk banners above it.
export function paintJapEngine(c) {
  // two silk banners on tall poles, streaming back on the wind as it runs
  const banner = (px, top, len, ph) => {
    rect(c, JAP.deep, px, top, 2, 34 - top); oval(c, JAP.brass, px + 1, top - 1, 2, 2);
    const mid = [], up = [], dn = [];
    for (let k = 0; k <= 10; k++) {
      const t = k / 10, x = px + 2 + t * len, y = top + 3 + Math.sin(t * 4.2 + ph) * 2.2 + t * 3, w = 7 * (1 - t) + 2;
      mid.push([x, y]); up.push([x, y - w / 2]); dn.push([x, y + w / 2]);
    }
    poly(c, '#f6e8cc', [...up, ...dn.reverse()]);
    dn.reverse();
    poly(c, '#d8c2a0', [...mid.map(([x, y], k) => [x, (y + dn[k][1]) / 2 + 0.5]), ...dn.slice().reverse()]);
    stroke(c, JAP.red, mid, 2, 1);
    poly(c, '#2e3e86', [[px + 2, up[0][1]], [px + 5, up[1][1]], [px + 5, dn[1][1]], [px + 2, dn[0][1]]]);
    rect(c, '#fffaf0', px + 6, up[1][1] + 1, 6, 1);
  };
  banner(58, 1, 30, 0);
  banner(70, 12, 22, 1.9);
  c.save(); c.translate(0, 10);
  const G = 58;
  const wheel = (x, y, rr) => {
    oval(c, JAP.deep, x, y, rr, rr); oval(c, JAP.red, x, y, rr - 1.5, rr - 1.5); oval(c, '#7a1e1a', x, y, rr - 3, rr - 3);
    for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; stroke(c, JAP.red, [[x, y], [x + Math.cos(a) * (rr - 2), y + Math.sin(a) * (rr - 2)]], 1); }
    oval(c, JAP.brass, x, y, 1.5, 1.5);
  };
  // the coal hopper on its back, heaped with coal
  poly(c, JAP.deep, [[54, 50], [52, 26], [77, 26], [76, 50]]);
  poly(c, JAP.base, [[55, 48], [54, 28], [75, 28], [74, 48]]);
  onto(c, () => { rect(c, JAP.light, 54, 28, 22, 2); rect(c, JAP.dark, 54, 41, 22, 9); rect(c, JAP.red, 54, 37, 22, 2); for (const x of [58, 66, 72]) rect(c, JAP.brass, x, 31, 1, 1); });
  blob(c, '#121018', [[53, 28], [57, 21], [63, 18], [70, 19], [76, 23], [77, 28]]);
  for (const [x, y] of [[58, 22], [63, 20], [69, 22], [61, 25], [73, 25]]) { rect(c, '#4c4a6a', x, y, 2, 1); rect(c, '#b8b4e0', x, y - 1, 1, 1); }
  // wheels: three small drivers in vermilion
  for (const x of [20, 34, 48]) wheel(x, G - 7, 7);
  wheel(66, G - 6, 5);
  stroke(c, JAP.brassHi, [[20, G - 5], [48, G - 5]], 1);
  // footplate with the vermilion line
  rect(c, JAP.deep, 4, G - 18, 72, 5); rect(c, JAP.red, 4, G - 18, 72, 2); rect(c, JAP.redHi, 6, G - 18, 30, 1);
  // the boiler, glossy black with brass bands
  poly(c, JAP.deep, [[12, 41], [12, 24], [16, 20], [44, 20], [46, 24], [46, 41]]);
  poly(c, JAP.base, [[13, 40], [13, 25], [17, 22], [44, 22], [45, 25], [45, 40]]);
  onto(c, () => {
    rect(c, JAP.light, 13, 25, 33, 2); rect(c, JAP.hi, 18, 25, 18, 1);
    rect(c, JAP.dark, 13, 34, 33, 7);
    for (const x of [22, 32, 42]) { rect(c, JAP.brass, x, 22, 2, 19); rect(c, JAP.brassHi, x, 23, 1, 3); }
  });
  oval(c, JAP.brass, 30, 21, 4, 3); rect(c, JAP.brassHi, 28, 19, 2, 1);
  // the stack at the front, straight and neat
  poly(c, JAP.deep, [[15, 22], [14, 9], [11, 6], [23, 6], [20, 9], [19, 22]]);
  rect(c, JAP.brass, 11, 6, 12, 2); rect(c, JAP.light, 15, 10, 1, 11);
  // the cab: neat, with eaves that turn up a little at the ends
  poly(c, JAP.deep, [[44, 44], [44, 16], [58, 16], [58, 44]]);
  poly(c, JAP.base, [[45, 43], [45, 17], [52, 17], [52, 43]]);
  rect(c, '#0e0c16', 47, 21, 9, 7); rect(c, COOL[2], 48, 22, 7, 5); rect(c, COOL[3], 48, 22, 3, 2);
  poly(c, JAP.deep, [[40, 16], [42, 12], [60, 12], [62, 16], [60, 14], [42, 14]]);
  poly(c, JAP.red, [[41, 15], [43, 13], [59, 13], [61, 15]]);
  // the smokebox face: round door, calm jade eyes, brass rim
  oval(c, JAP.deep, 10, 32, 7, 10); oval(c, JAP.dark, 10, 32, 5.5, 8.5);
  stroke(c, JAP.brass, [[4, 24], [4, 40]], 1);
  rect(c, COOL[0], 6, 28, 8, 3); rect(c, COOL[1], 6, 29, 8, 1); rect(c, COOL[3], 7, 29, 2, 1); rect(c, COOL[3], 11, 29, 2, 1);
  stroke(c, JAP.light, [[6, 36], [9, 37], [13, 36]], 1);
  rect(c, JAP.brass, 8, 22, 4, 2); rect(c, COOL[3], 9, 21, 2, 1);
  // a small cowcatcher in front
  poly(c, JAP.deep, [[0, G - 2], [8, G - 13], [12, G - 13], [12, G - 2]]);
  for (let x = 3; x < 12; x += 3) stroke(c, JAP.light, [[x, G - 3], [x + 2, G - 11]], 1);
  c.restore();
}

// ---------------------------------------------------------------- props

// The coal barge coming in to the pier. Low in the water, heaped with coal,
// a lantern on the bow so it reads as the thing to hit.
export function paintBarge(c) {
  poly(c, '#2a1a1a', [[1, 18], [63, 18], [58, 28], [6, 28]]);
  poly(c, '#9a6a4a', [[3, 18], [61, 18], [57, 26], [7, 26]]);
  onto(c, () => { rect(c, '#c89060', 3, 18, 58, 2); rect(c, '#e2523e', 3, 21, 58, 2); rect(c, '#6a4434', 3, 24, 58, 3); for (let x = 8; x < 60; x += 9) rect(c, '#6a4434', x, 19, 1, 5); });
  blob(c, '#18161f', [[6, 18], [14, 9], [26, 4], [38, 6], [50, 10], [58, 18]]);
  const r = rnd(5);
  onto(c, () => { for (let k = 0; k < 44; k++) rect(c, r() < 0.5 ? '#36344e' : '#5a5878', 8 + r() * 48, 4 + r() * 13, 2, 1); poly(c, '#605c80', [[26, 4], [58, 18], [46, 18]]); });
  for (let k = 0; k < 8; k++) rect(c, '#dcd8ff', 12 + r() * 40, 7 + r() * 8, 1, 1);
  for (const x of [12, 32, 52]) { oval(c, '#e8c890', x, 23, 2, 2); oval(c, '#8a6a4a', x, 23, 1, 1); }
  rect(c, '#1c1418', 58, 6, 2, 12); rect(c, '#ffd070', 57, 2, 4, 5); rect(c, '#fff4c0', 58, 3, 2, 2);
}

// Clue prop: a rail map on a board in the snow. One long line from the west to
// the Pacific, with a little fleet stuck at the far end.
export function paintRailMap(c) {
  for (const x of [5, 29]) { rect(c, '#2a1e24', x, 14, 3, 20); rect(c, '#5a4040', x, 14, 1, 20); }
  rect(c, '#3a2a2e', 0, 2, 36, 22); rect(c, '#6a4a40', 0, 2, 36, 2);
  rect(c, '#e8dcc0', 2, 5, 32, 17); rect(c, '#c8b898', 2, 19, 32, 3);
  rect(c, '#8ab4d0', 28, 5, 6, 17);
  stroke(c, '#2a2426', [[4, 15], [12, 13], [20, 14], [28, 11]], 1);
  for (const x of [4, 12, 20]) rect(c, '#c8463c', x - 1, x === 12 ? 12 : x === 4 ? 14 : 13, 2, 2);
  rect(c, '#2a2426', 30, 14, 3, 1); rect(c, '#2a2426', 31, 12, 1, 2);
  blob(c, SNOW.hi, [[-1, 3], [8, 0], [20, 1], [37, 2], [36, 4], [0, 4]]);
}

// Clue prop: the coal ledger on a crate at the quay, with a lump of coal and a
// bolt of silk beside it: coal bought, silk sold to pay for it.
export function paintLedger(c) {
  rect(c, '#3a2420', 2, 12, 26, 13); rect(c, '#9a6440', 3, 12, 24, 11);
  onto(c, () => { for (const y of [15, 19]) rect(c, '#6a4028', 3, y, 24, 1); rect(c, '#c08858', 3, 12, 24, 1); });
  poly(c, '#2a1e20', [[4, 12], [6, 6], [24, 6], [26, 12]]);
  poly(c, '#f2e8d0', [[5, 11], [7, 7], [15, 7], [15, 11]]); poly(c, '#e4d8bc', [[15, 11], [15, 7], [23, 7], [25, 11]]);
  for (const y of [8, 10]) { rect(c, '#5a5068', 8, y, 6, 1); rect(c, '#5a5068', 17, y, 6, 1); }
  oval(c, '#121018', 4, 5, 3, 2.5); rect(c, '#8a88b0', 3, 4, 1, 1);
  oval(c, '#f6e2d8', 26, 5, 3, 4); oval(c, '#e89aa0', 26, 5, 1.5, 2.5); rect(c, '#fff8f0', 25, 2, 1, 2);
}

// Russian steel rain: a hot steel rail tumbling down.
export function paintSteel(c) {
  rect(c, '#2a3036', 2, 0, 6, 22); rect(c, '#7a8a94', 3, 0, 4, 22); rect(c, '#c8d4dc', 3, 0, 1, 22);
  rect(c, '#2a3036', 0, 0, 10, 3); rect(c, '#2a3036', 0, 19, 10, 3);
  rect(c, HOT[1], 2, 19, 6, 3); rect(c, HOT[2], 3, 20, 4, 1);
}

// Japanese gear fan: a spinning brass and vermilion gear.
export function paintGear(c) {
  for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; poly(c, JAP.brass, [[7 + Math.cos(a - 0.25) * 4, 7 + Math.sin(a - 0.25) * 4], [7 + Math.cos(a - 0.2) * 7, 7 + Math.sin(a - 0.2) * 7], [7 + Math.cos(a + 0.2) * 7, 7 + Math.sin(a + 0.2) * 7], [7 + Math.cos(a + 0.25) * 4, 7 + Math.sin(a + 0.25) * 4]]); }
  oval(c, JAP.brass, 7, 7, 5, 5); oval(c, JAP.red, 7, 7, 3.5, 3.5); oval(c, JAP.brassHi, 7, 7, 1.5, 1.5);
  rect(c, '#fff8c0', 4, 3, 2, 1);
}

// A ground shadow for the heroes: they run about the yard, not in a boat.
const paintFoot = c => { c.globalAlpha = 0.3; oval(c, '#14102a', 15, 8, 12, 3.5); c.globalAlpha = 0.5; oval(c, '#14102a', 15, 8, 7, 2); c.globalAlpha = 1; };

// The small engine stalled with no coal: its smokebox door swings open and the
// jade core shows. Drawn over the engine, the same size, so it lines up.
export function paintJapCore(c) {
  c.save(); c.translate(0, 10);
  oval(c, JAP.deep, 10, 32, 7.5, 10.5);
  glow(c, COOL[1], 10, 32, 14, 16, 5, 0.09);
  oval(c, COOL[0], 10, 32, 6, 9); oval(c, COOL[1], 10, 32, 4.5, 7); oval(c, COOL[2], 10, 32, 3, 5);
  oval(c, COOL[3], 10, 32, 1.6, 3); rect(c, '#ffffff', 10, 30, 1, 3);
  // the door, swung out on its hinge
  poly(c, JAP.dark, [[-1, 22], [3, 20], [3, 44], [-1, 42]]); rect(c, JAP.brass, 3, 20, 1, 24);
  // jade light leaking out of the seams of the boiler
  for (const x of [21, 31, 41]) { c.globalAlpha = 0.85; rect(c, COOL[2], x, 23, 1, 17); }
  c.globalAlpha = 1;
  c.restore();
}

// A jade spark the small engine flicks at you.
function paintSpark(c) {
  glow(c, COOL[1], 5, 5, 5, 5, 4, 0.18);
  poly(c, COOL[2], [[5, 1], [8, 5], [5, 9], [2, 5]]); poly(c, COOL[3], [[5, 3], [6, 5], [5, 7], [4, 5]]);
}

// A patch of the 1905 fires burning on the snow.
function paintFire(c) {
  c.globalAlpha = 0.55; oval(c, '#2a1424', 12, 11, 11, 3.5); c.globalAlpha = 1;
  const r = rnd(9);
  for (let k = 0; k < 6; k++) {
    const x = 3 + k * 3.4 + r() * 2, h = 5 + r() * 6;
    poly(c, HOT[1], [[x - 2.5, 12], [x, 12 - h], [x + 2.5, 12]]);
    poly(c, HOT[2], [[x - 1.5, 12], [x, 12 - h * 0.6], [x + 1.5, 12]]);
    rect(c, HOT[3], x, 11 - h * 0.3, 1, 1);
  }
}

const paintPuff = warm => c => paintSteam(c, 22, 16, 0.3, warm);

// ---------------------------------------------------------------- the fight
//
// Two engines, one shared health bar. Each phase the bar is the two engines
// side by side: the left half is the Russian engine, the right half the
// Japanese engine (drawn over the arena's bar, with a name under each half).
// Break both halves to end the phase.
//  - The Russian train chases the hero nearest its engine along the top track,
//    slowly. When it has to change direction, the order takes time to travel
//    down its long line: its rear car stays open for a few seconds. Bait the
//    turn, then hit the rear car. Its armored front only takes a scratch.
//  - The Japanese engine is quick and dodges on the Meiji quay. It runs on
//    imported coal. A coal barge comes to the pier every 20 seconds: sink it
//    and the engine stalls, its core open.
//  - The engines take turns being aggressive, so a solo player never faces
//    both at full strength. With friends the calm one still fires, slowly.
//  1 Latecomers: steel rain and rail-car charges, dash strikes and gear fans.
//  2 1904: the two charge each other along the middle siding. After the
//    crash the long train's rear opens (it "could not move its fleet quickly").
//  3 1905: the small engine speeds up, and sparks of the 1905 unrest fly from
//    the train's cars. Its rear stays open longer, but the snow under it burns.
// 1 to 4 players: every computer runs the same yard. Damage to each engine
// and hits on each barge add up across the team (G.mine / G.theirs), and the
// phase's health is worked out from them (progress).

const RAIL_Y = TRACK_Y + 3;                  // the train's wheels sit here
const CARS = 3;
const PROW_MIN = 250, PROW_MAX = 466;        // where the front of the engine can go
const JBOX = { x0: 276, x1: 392, y0: 150, y1: 236 };   // the small engine's quay
const DOCK = { x: 446, y: 238 }, BARGE_FROM = 540;
const HERO_MAX_X = QUAY_EDGE - 8;            // the heroes stay off the water
const HALF = 50;                             // each engine's share of the bar
const OPEN_DMG = 3, SCRATCH = 0.1;
const MAP = { x: 62, y: 158 }, LEDGER = { x: 392, y: 146 };
const P = {
  1: { open: 5000, stall: 6500, every: 20000, first: 3500, dock: 7000, speedR: 26, speedJ: 70, atkR: 2700, atkJ: 2500, aggro: 8500, clash: 0, sparks: false, planR: ['steel', 'charge', 'steel'], planJ: ['dash', 'gears'] },
  2: { open: 5000, stall: 6500, every: 20000, first: 9000, dock: 7000, speedR: 30, speedJ: 85, atkR: 2500, atkJ: 2300, aggro: 8000, clash: 15000, clashFirst: 3500, sparks: false, planR: ['steel', 'charge'], planJ: ['dash', 'gears', 'sparks'] },
  3: { open: 7000, stall: 6000, every: 17000, first: 3500, dock: 6000, speedR: 30, speedJ: 115, atkR: 2400, atkJ: 1800, aggro: 8000, clash: 17000, clashFirst: 11000, sparks: true, planR: ['steel', 'charge'], planJ: ['sparks', 'dash', 'gears', 'sparks'] }
};
const SAY_R = ['Steel and rails!', 'Rails to the Pacific!', 'Fourth in the world in steel!'];
const SAY_J = ['Borrow the tools, keep the spirit.', 'Quick and neat.', 'Western tools, our own spirit.'];
const CLUES = [
  { ...MAP, line: 'The trans-Siberian railroad joined European Russia to the Pacific. But in 1904 Russia could not move its fleet quickly to the Pacific.' },
  { ...LEDGER, line: 'Japan was resource-poor. It imported coal and paid for imports with exports, above all silk sold to the West.' }
];

let ST = null;

// ---------- the team's numbers ----------

const scale = G => G.hpScale();
const teamDmg = (G, e) => (ST.my[e] || 0) + G.theirs('d' + e).reduce((a, v) => a + (+v || 0), 0);
const left = (G, e) => Math.max(0, HALF - teamDmg(G, e) / scale(G));
const bargeNeed = G => 2 + Math.max(1, G.teamSize());
const bargeHits = (G, n) => (ST.myB[n] || 0) + G.theirs('bh').reduce((a, o) => a + (+(o && o[n]) || 0), 0);

// Hit an engine for n: the bar half drops by the change, never past empty.
function hurtEngine(G, e, n) {
  const before = left(G, e);
  if (before <= 0) return;
  ST.my[e] = (ST.my[e] || 0) + n;
  G.mine('d' + e, ST.my[e]);
  G.damage(before - left(G, e));
}

// ---------- little helpers ----------

function tag(G, x, y, str, color, ms = 1600) {
  const t = txt(G, x, y, str, { size: 12, ox: 0.5, oy: 0.5, color }).setDepth(285);
  t.setStroke('#120a18', 3);
  G.tweens.add({ targets: t, alpha: 0, delay: ms, duration: 400, onComplete: () => t.destroy() });
  ST.tags.push(t);
  return t;
}

function say(G, line) {
  if (ST.note) { ST.note.destroy(); ST.noteBack.destroy(); }
  ST.note = txt(G, W / 2, 40, line, { size: 12, ox: 0.5, wrap: 420, align: 'center', color: '#ffe9a0' }).setDepth(425);
  ST.noteBack = G.add.rectangle(W / 2, 40 + (ST.note.height || 12) / 2, 436, (ST.note.height || 12) + 8, 0x140f26, 0.92).setStrokeStyle(1, 0xffd75e).setDepth(424);
  const n = ST.note, b = ST.noteBack;
  G.time.delayedCall(6500, () => { if (ST && ST.note === n) { n.destroy(); b.destroy(); ST.note = null; } });
}

function fakeShot(G, from, to, then) {
  const s = G.add.rectangle(from.x, from.y - 14, 7, 3, 0xff8a8a).setStrokeStyle(1, 0x2a1420).setDepth(410);
  s.rotation = Math.atan2(to.y - from.y + 14, to.x - from.x);
  sfx.play('select');
  G.tweens.add({ targets: s, x: to.x, y: to.y, duration: 140, onComplete: () => { s.destroy(); then(); } });
}

function puff(G, x, y, warm, big = 1) {
  if (ST.puffs > 14) return;
  ST.puffs++;
  const p = G.add.image(x, y, warm ? 'anim_te_steamW' : 'anim_te_steamC').setDepth(46).setScale(0.6 * big).setAlpha(0.9);
  G.tweens.add({ targets: p, y: y - 22 - 14 * big, x: x - 10, scaleX: 1.3 * big, scaleY: 1.3 * big, alpha: 0, duration: 1500, onComplete: () => { p.destroy(); if (ST) ST.puffs--; } });
}

// ---------- the Russian train ----------

const rearX = R => R.prow - RUS_W - (CARS - 0.5) * CAR_W;
const engX = R => R.prow - RUS_W / 2;

function placeTrain() {
  const R = ST.rus, jolt = R.turnLeft > 0 ? Math.sin(ST.t / 40) : 0;
  R.eng.setPosition(R.prow - RUS_W, RAIL_Y);
  R.cars.forEach((c, i) => c.setPosition(R.prow - RUS_W - (i + 1) * CAR_W + (i === CARS - 1 ? jolt : 0), RAIL_Y));
  R.links.forEach((l, i) => l.setPosition(R.prow - RUS_W - i * CAR_W, RAIL_Y - 7));
}

function openRear(G, ms, why) {
  const R = ST.rus;
  if (R.broken) return;
  R.rearLeft = Math.max(R.rearLeft, ms);
  R.cars[CARS - 1].setTexture('anim_te_car1');
  if (why && !ST.demo) tag(G, clamp(rearX(R), 90, 390), RAIL_Y - 52, why, '#ffd75e', 1500);
  if (ST.phase === 3) for (let i = 0; i < 2; i++) fire(G, rearX(R) + (i - 0.5) * 34 + (Math.random() - 0.5) * 10, FLOOR.top + 14 + Math.random() * 18, 400 + i * 200, ms);
}

function trainStep(G, dt) {
  const R = ST.rus;
  if (R.broken) return;
  R.turnCool -= dt;
  if (R.rearLeft > 0) {
    R.rearLeft -= dt;
    if (R.rearLeft <= 0) R.cars[CARS - 1].setTexture('anim_te_car0');
  }
  if (R.turnLeft > 0) { R.turnLeft -= dt; placeTrain(); return; }
  // chase the hero nearest the engine, with the engine over them
  const hs = G.heroes();
  if (!R.lock && hs.length) {
    const e = engX(R), h = hs.slice().sort((a, b) => Math.abs(a.x - e) - Math.abs(b.x - e))[0];
    R.goal = clamp(h.x + RUS_W / 2, PROW_MIN, PROW_MAX);
  }
  const d = R.goal - R.prow;
  if (Math.abs(d) < 14) { R.moving = false; placeTrain(); return; }
  const want = Math.sign(d);
  if (want !== R.dir) {
    if (R.turnCool > 0) { R.moving = false; placeTrain(); return; }   // still passing the order down the line
    R.dir = want;
    R.turnLeft = 800;
    R.turnCool = P[ST.phase].open + 1500;
    sfx.play('alert');
    openRear(G, P[ST.phase].open, 'It turns. The rear car is open!');
    placeTrain();
    return;
  }
  R.moving = true;
  R.prow = clamp(R.prow + want * P[ST.phase].speedR * dt / 1000, PROW_MIN, PROW_MAX);
  placeTrain();
  ST.rusPuff -= dt;
  if (ST.rusPuff <= 0) { ST.rusPuff = 650; puff(G, R.prow - 35, RAIL_Y - 86, false); }
}

// ---------- the Japanese engine ----------

function placeJap() {
  const J = ST.jap;
  J.img.setPosition(J.x, J.y).setDepth(J.y).setFlipX(J.face > 0);
  J.core.setPosition(J.x, J.y).setDepth(J.y + 0.5).setFlipX(J.face > 0).setVisible(J.stall > 0 && !J.broken);
  J.shadow.setPosition(J.x, J.y - 1).setDepth(J.y - 1);
}

function japStep(G, dt) {
  const J = ST.jap, p = P[ST.phase];
  if (J.broken) return;
  if (J.stall > 0) {
    J.stall -= dt;
    if (J.stall <= 0) { J.core.setVisible(false); tag(G, J.x, J.y - 78, 'Fresh coal. It runs again.', '#9ef0dc'); }
    placeJap();
    return;
  }
  if (J.state === 'warn') {
    J.left -= dt;
    if (J.left <= 0) J.state = 'dash';
  } else if (J.state === 'dash') {
    const dx = J.to.x - J.x, dy = J.to.y - J.y, d = Math.hypot(dx, dy), step = 360 * dt / 1000;
    if (d <= step) { J.x = J.to.x; J.y = J.to.y; J.state = 'roam'; J.goal = null; }
    else { J.x += dx / d * step; J.y += dy / d * step; }
    if (Math.random() < 0.5) burst(G, J.x, J.y - 4, 0xe8fff8, 2, 10);
    const h = G.hero;
    if (!G.down && Math.abs(h.x - J.x) < 26 && Math.abs(h.y - J.y) < 12) G.hurt();
  } else if (J.state === 'roam' && !J.lock) {
    J.wait -= dt;
    if (!J.goal || J.wait <= 0) { J.goal = { x: JBOX.x0 + Math.random() * (JBOX.x1 - JBOX.x0), y: JBOX.y0 + Math.random() * (JBOX.y1 - JBOX.y0) }; J.wait = 1500 + Math.random() * 1200; }
    moveJap(J, J.goal, (J.hop > 0 ? 200 : p.speedJ) * dt / 1000);
    J.hop -= dt;
    const h = G.hero;
    J.face = h.x > J.x + 10 ? 1 : h.x < J.x - 10 ? -1 : J.face;
  }
  placeJap();
  ST.japPuff -= dt;
  if (ST.japPuff <= 0) { ST.japPuff = 800; puff(G, J.x + (J.face > 0 ? 30 : -30), J.y - 54, true, 0.7); }
}

function moveJap(J, to, step) {
  const dx = to.x - J.x, dy = to.y - J.y, d = Math.hypot(dx, dy);
  if (d <= step) { J.x = to.x; J.y = to.y; return true; }
  J.x += dx / d * step; J.y += dy / d * step;
  return false;
}

// ---------- the coal barge ----------

function bargeStep(G, dt) {
  const p = P[ST.phase], J = ST.jap;
  if (J.broken) { if (ST.barge) dropBarge(G, false); return; }
  ST.bargeIn -= dt;
  if (!ST.barge && ST.bargeIn <= 0) {
    ST.bargeIn = p.every / (1 + 0.15 * (G.teamSize() - 1));   // a bigger team gets them a little sooner
    newBarge(G, ST.bargeN++);
  }
  const b = ST.barge;
  if (!b || b.sunk) return;
  if (b.state === 'in') { b.x -= 34 * dt / 1000; if (b.x <= DOCK.x) { b.x = DOCK.x; b.state = 'dock'; b.left = b.dock; } }
  else if (b.state === 'dock') { b.left -= dt; if (b.left <= 0) { b.state = 'out'; if (!ST.demo) tag(G, DOCK.x - 20, DOCK.y - 40, 'The coal got through.', '#ffd0a0'); } }
  else { b.x += 46 * dt / 1000; if (b.x > BARGE_FROM) dropBarge(G, false); }
  if (ST.barge) b.img.setPosition(b.x, b.y + Math.sin(ST.t / 300) * 0.8);
  // the team's hits sink it
  if (ST.barge && bargeHits(G, b.n) >= bargeNeed(G)) sinkBarge(G);
}

function newBarge(G, n, o = {}) {
  const img = G.add.image(BARGE_FROM, DOCK.y, 'anim_te_barge').setOrigin(0.5, 1).setDepth(DOCK.y);
  ST.barge = { n, x: o.x || BARGE_FROM, y: DOCK.y, state: 'in', img, left: 0, dock: o.dock || P[ST.phase].dock, sunk: false };
  if (!ST.demo && n === 0 && ST.phase === 1) tag(G, 430, DOCK.y - 44, 'Coal barge!', '#ffd75e');
  return ST.barge;
}

function dropBarge(G, sunk) {
  const b = ST.barge;
  if (!b) return;
  ST.barge = null;
  if (!sunk) { b.img.destroy(); return; }
  G.tweens.add({ targets: b.img, y: b.y + 12, alpha: 0, duration: 900, onComplete: () => b.img.destroy() });
}

function sinkBarge(G) {
  const b = ST.barge, J = ST.jap;
  b.sunk = true;
  burst(G, b.x, b.y - 10, 0x9ab4d8, 16, 30);
  burst(G, b.x, b.y - 14, 0x18161f, 10, 22);
  sfx.play('boom');
  dropBarge(G, true);
  if (J.broken) return;
  J.stall = P[ST.phase].stall;
  J.state = 'roam'; J.goal = null;
  J.core.setVisible(true);
  sfx.play('crack');
  if (!ST.demo) tag(G, J.x, J.y - 80, 'Out of coal! Its core is open!', '#9ef0dc', 2200);
}

// ---------- its attacks ----------

// Russia: hot rails dropped from the engine around your hero
function steel(G) {
  const h = G.hero, n = ST.phase === 1 ? 3 : 4;
  for (let i = 0; i < n; i++) {
    const x = clamp(h.x + (i - (n - 1) / 2) * 40 + (Math.random() - 0.5) * 16, 24, HERO_MAX_X), y = clamp(h.y + (Math.random() - 0.5) * 34, FLOOR.top + 10, FLOOR.bottom);
    ST.rain.push({ x, y, left: 950 + i * 150, fall: 260, img: null });
  }
  sfx.play('alert');
}

// Russia: a loose boxcar kicked down the siding across the yard
function charge(G) {
  ST.charge = { left: 1150, x: -24, img: null, hit: false };
  sfx.play('alert');
}

// Japan: a quick dash along a red line, through where you stand
function dash(G) {
  const J = ST.jap, h = G.hero;
  if (J.state !== 'roam' || J.stall > 0) return gears(G);
  const dx = h.x - J.x, dy = h.y - J.y, d = Math.hypot(dx, dy) || 1;
  J.to = { x: clamp(h.x + dx / d * 50, 40, HERO_MAX_X), y: clamp(h.y + dy / d * 30, FLOOR.top + 6, FLOOR.bottom) };
  J.face = dx > 0 ? 1 : -1;
  J.state = 'warn'; J.left = ST.phase === 3 ? 600 : 780;
  sfx.play('alert');
}

// Japan: a fan of spinning gears
function gears(G) {
  const J = ST.jap, h = G.hero, from = { x: J.x, y: J.y - 30 };
  const n = ST.phase === 1 ? 4 : 5, base = Math.atan2(h.y - 10 - from.y, h.x - from.x);
  ST.aims.push({ fan: n, base, x: from.x, y: from.y, left: 600, fire: () => {
    for (let i = 0; i < n; i++) {
      const a = base + (i - (n - 1) / 2) * 0.3;
      shot(G, 'anim_te_gear', from, a, 100, 7, 8);
    }
    sfx.play('whoosh');
  } });
}

// Japan: three quick jade sparks aimed at you
function sparks(G) {
  const J = ST.jap, from = { x: J.x, y: J.y - 34 };
  for (let i = 0; i < 3; i++) ST.aims.push({ x: G.hero.x, y: G.hero.y - 10, from, left: 500 + i * 220, fire() {
    const a = Math.atan2(this.y - from.y, this.x - from.x);
    shot(G, 'anim_te_spark', from, a, 175, 5, 0);
    sfx.play('select');
  } });
}

function shot(G, key, from, a, v, r, spin) {
  const img = G.add.image(from.x, from.y, key).setDepth(400);
  ST.shots.push({ img, x: from.x, y: from.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r, spin });
}

// 1905: sparks from the long train set the snow burning
function fire(G, x, y, warn, burn = 3600) {
  x = clamp(x, 20, HERO_MAX_X);
  ST.fires.push({ x, y, warn, burn, img: null });
}

const ATK = { steel, charge, dash, gears, sparks };

function attackStep(G, dt) {
  const p = P[ST.phase], R = ST.rus, J = ST.jap;
  if (ST.clash) return;
  // whose turn it is to press the attack
  ST.aggroIn -= dt;
  if (ST.aggroIn <= 0) {
    ST.aggroIn = p.aggro;
    const next = ST.aggro === 'r' ? 'j' : 'r';
    if (!(next === 'r' ? R.broken : J.broken)) {
      ST.aggro = next;
      const say2 = next === 'r' ? SAY_R : SAY_J, at = next === 'r' ? { x: clamp(engX(R), 70, 410), y: RAIL_Y + 14 } : { x: J.x, y: J.y - 78 };
      tag(G, at.x, at.y, say2[ST.sayN++ % say2.length], next === 'r' ? '#d8e4dc' : '#ffb0a0', 1400);
    }
  }
  if (R.broken && !J.broken) ST.aggro = 'j';
  if (J.broken && !R.broken) ST.aggro = 'r';
  const solo = G.teamSize() < 2;
  for (const e of ['r', 'j']) {
    if (e === 'r' ? R.broken : J.broken) continue;
    const lead = ST.aggro === e;
    if (!lead && solo) continue;
    ST['atk' + e] -= dt;
    if (ST['atk' + e] > 0) continue;
    const plan = e === 'r' ? p.planR : p.planJ;
    const kind = plan[ST['n' + e]++ % plan.length];
    if (e === 'j' && J.stall > 0) { ST['atk' + e] = 600; continue; }
    if (kind === 'charge' && ST.charge) { ST['atk' + e] = 600; continue; }
    ATK[kind](G);
    ST['atk' + e] = (e === 'r' ? p.atkR : p.atkJ) * (lead ? 1 : 2.2);
  }
  // 1905: the long train throws sparks onto the snow
  if (p.sparks && !R.broken) {
    ST.sparkIn -= dt;
    if (ST.sparkIn <= 0) {
      ST.sparkIn = 2300;
      const cx = R.prow - RUS_W - (Math.floor(Math.random() * CARS) + 0.5) * CAR_W;
      fire(G, cx + (Math.random() - 0.5) * 30, FLOOR.top + 10 + Math.random() * 60, 800);
    }
  }
}

// ---------- 1904: they charge each other through the middle ----------

function clashStep(G, dt) {
  const p = P[ST.phase], R = ST.rus, J = ST.jap;
  if (!p.clash || R.broken || J.broken) return;
  if (!ST.clash) {
    ST.clashIn -= dt;
    if (ST.clashIn > 0 || J.stall > 0 || J.state !== 'roam' || ST.charge) return;
    ST.clash = { stage: 'gather', left: 1600, car: null };
    J.lock = true;
    floatText(G, 240, 150, '1904!', '#ffd75e');
    return;
  }
  const C = ST.clash, lane = SIDING_Y + 5;
  if (J.stall > 0 && C.stage !== 'run') {
    if (C.car) C.car.destroy();
    J.img.clearTint(); J.lock = false;
    ST.clash = null; ST.clashIn = 5000;
    return;
  }
  if (C.stage === 'gather') {
    C.left -= dt;
    J.face = -1;
    const there = moveJap(J, { x: JBOX.x1, y: lane }, 220 * dt / 1000);
    placeJap();
    if (there || C.left <= 0) {
      J.x = JBOX.x1; J.y = lane;
      C.stage = 'warn'; C.left = 1300;
      C.car = G.add.image(-24, lane, 'anim_te_car0').setOrigin(0.5, 1).setDepth(lane).setTint(0xffc8a0);
      J.img.setTint(0xffd8c0);
      sfx.play('alert');
    }
  } else if (C.stage === 'warn') {
    C.left -= dt;
    if (C.left <= 0) { C.stage = 'run'; C.x = -24; sfx.play('whoosh'); }
  } else if (C.stage === 'run') {
    const step = 330 * dt / 1000;
    C.x += step; J.x -= step;
    C.car.setPosition(C.x, lane);
    placeJap();
    const h = G.hero;
    if (!G.down && Math.abs(h.y - lane) < 14 && (Math.abs(h.x - C.x) < 22 || Math.abs(h.x - J.x) < 28)) G.hurt();
    if (J.x - C.x < 58) {
      // the crash: Japan bounces off, the long train's line is stretched
      const mx = (C.x + J.x) / 2;
      burst(G, mx, lane - 16, 0xffd75e, 20, 40); burst(G, mx, lane - 16, 0x9ef0dc, 12, 30); burst(G, mx, lane - 16, 0xff6a3a, 12, 30);
      sfx.play('boom');
      G.cameras.main.shake(380, 0.01);
      G.tweens.add({ targets: C.car, alpha: 0, x: C.x - 30, duration: 700, onComplete: (car => () => car.destroy())(C.car) });
      J.img.clearTint();
      J.lock = false; J.goal = { x: JBOX.x0 + 30, y: lane + 20 }; J.hop = 700; J.wait = 1500;
      ST.clash = null;
      ST.clashIn = p.clash;
      R.turnCool = 0;
      openRear(G, p.open, null);
      if (!ST.demo) tag(G, clamp(rearX(R), 170, 310), RAIL_Y - 52, 'Russia could not move its strength quickly. Its rear is open!', '#ffd75e', 2200);
    }
  }
}

// ---------- moving things, hits on heroes ----------

function hazardStep(G, dt) {
  const h = G.hero;
  ST.aims = ST.aims.filter(a => { a.left -= dt; if (a.left > 0) return true; a.fire(); return false; });
  ST.shots = ST.shots.filter(s => {
    s.x += s.vx * dt / 1000; s.y += s.vy * dt / 1000;
    s.img.setPosition(s.x, s.y);
    if (s.spin) s.img.rotation += s.spin * dt / 1000;
    let gone = s.x < -10 || s.x > W + 10 || s.y > H + 10 || s.y < 0;
    if (!gone && !G.down && Math.hypot(h.x - s.x, h.y - 10 - s.y) < s.r + 3) { G.hurt(); burst(G, s.x, s.y, 0xff6a50, 6, 14); gone = true; }
    if (gone) s.img.destroy();
    return !gone;
  });
  ST.rain = ST.rain.filter(r => {
    if (r.left > 0) { r.left -= dt; return true; }
    if (!r.img) { r.img = G.add.image(r.x, r.y - 90, 'anim_te_steel').setOrigin(0.5, 1).setDepth(400); sfx.play('whoosh'); }
    r.fall -= dt;
    const k = 1 - Math.max(0, r.fall) / 260;
    r.img.setPosition(r.x, r.y - 90 * (1 - k * k));
    if (r.fall > 0) return true;
    burst(G, r.x, r.y, 0xff9a3a, 10, 20);
    sfx.play('crack');
    if (!G.down && Math.hypot(h.x - r.x, (h.y - r.y) * 1.7) < 16) G.hurt();
    const img = r.img;
    G.tweens.add({ targets: img, alpha: 0, duration: 400, onComplete: () => img.destroy() });
    return false;
  });
  const c = ST.charge;
  if (c) {
    if (c.left > 0) {
      c.left -= dt;
      if (c.left <= 0) { c.img = G.add.image(c.x, SIDING_Y + 5, 'anim_te_car0').setOrigin(0.5, 1).setDepth(SIDING_Y + 5); sfx.play('whoosh'); }
    } else {
      c.x += 340 * dt / 1000;
      c.img.setPosition(c.x, SIDING_Y + 5);
      if (!c.hit && !G.down && Math.abs(h.y - SIDING_Y - 2) < 13 && Math.abs(h.x - c.x) < 22) { c.hit = true; G.hurt(); }
      if (c.x > QUAY_EDGE - 30) {
        burst(G, c.x + 10, SIDING_Y - 10, 0xffb060, 14, 26);
        sfx.play('boom');
        const img = c.img;
        G.tweens.add({ targets: img, alpha: 0, duration: 500, onComplete: () => img.destroy() });
        ST.charge = null;
      }
    }
  }
  ST.fires = ST.fires.filter(f => {
    if (f.warn > 0) { f.warn -= dt; if (f.warn <= 0) f.img = G.add.image(f.x, f.y + 4, 'anim_te_fire').setOrigin(0.5, 1).setDepth(f.y - 2); return true; }
    f.burn -= dt;
    f.img.setAlpha(0.75 + Math.sin(ST.t / 70 + f.x) * 0.25).setScale(1, 0.9 + Math.sin(ST.t / 90 + f.y) * 0.12);
    if (!G.down && Math.hypot(h.x - f.x, (h.y - f.y) * 1.6) < 15) G.hurt();
    if (f.burn > 0) return true;
    f.img.destroy();
    return false;
  });
}

// the heroes stay on the quay, out of the bay; and the clue props
function heroStep(G) {
  const h = G.hero;
  if (h.x > HERO_MAX_X) { h.x = HERO_MAX_X; if (G.target && G.target.x > HERO_MAX_X) G.target.x = HERO_MAX_X; }
  ST.clues.forEach(c => {
    const on = Math.abs(h.x - c.x) < 20 && Math.abs(h.y - (c.y + 6)) < 16;
    if (on && !c.on) { sfx.play('ok'); say(G, c.line); }
    c.on = on;
  });
}

// ---------- breaking ----------

function breakStep(G, dt) {
  const R = ST.rus, J = ST.jap;
  if (!R.broken && left(G, 'r') <= 0) {
    R.broken = true; R.rearLeft = 0; R.cars[CARS - 1].setTexture('anim_te_car0');
    [R.eng, ...R.cars].forEach(i => i.setTint(0x9a9aac));
    burst(G, engX(R), RAIL_Y - 40, 0xc4c4e4, 20, 40);
    sfx.play('boom');
    if (!J.broken) floatText(G, clamp(engX(R), 90, 390), RAIL_Y + 20, 'The long train is broken!', '#d8e4dc');
  }
  if (!J.broken && left(G, 'j') <= 0) {
    J.broken = true; J.stall = 0; J.state = 'roam'; J.core.setVisible(false);
    J.img.setTint(0x9a9aac);
    burst(G, J.x, J.y - 30, 0xe2c4c4, 20, 40);
    sfx.play('boom');
    if (ST.barge) dropBarge(G, false);
    if (!R.broken) floatText(G, J.x, J.y - 80, 'The small engine is broken!', '#ffb0a0');
  }
  // broken engines vent steam
  ST.ventIn -= dt;
  if (ST.ventIn <= 0) {
    ST.ventIn = 500;
    if (R.broken) puff(G, R.prow - 35, RAIL_Y - 84, false, 1.2);
    if (J.broken) puff(G, J.x + (J.face > 0 ? 30 : -30), J.y - 52, true, 1);
  }
}

// ---------- what you see ----------

// The target your next shot would hit, as the arena picks it.
function aimOf(G, from) {
  const o = { x: from.x, y: from.y - 14 };
  const best = engines.targets(G).map(t => ({ t, d: Math.hypot(t.x - o.x, t.y - o.y) })).filter(c => c.d <= 130).sort((a, b) => (b.t.open - a.t.open) || a.d - b.d)[0];
  return best ? best.t : null;
}

const RUS_COL = 0x5e8a74, JAP_COL = 0xd6412c;

function drawFx(G, dt) {
  const fx = ST.fx, ui = ST.ui, R = ST.rus, J = ST.jap, h = G.hero;
  fx.clear(); ui.clear();
  const blink = k => (Math.floor(ST.t / k) % 2 ? 0.55 : 1);
  // whose turn: a red glow behind the engine pressing the attack
  if (!ST.clash && !G.frozen) {
    const a = 0.16 + Math.sin(ST.t / 160) * 0.06;
    if (ST.aggro === 'r' && !R.broken) fx.fillStyle(0xff4a3a, a).fillEllipse(engX(R), RAIL_Y - 4, RUS_W + 20, 16);
    if (ST.aggro === 'j' && !J.broken) fx.fillStyle(0xff4a3a, a).fillEllipse(J.x, J.y - 1, 76, 16);
  }
  // steel rain warnings
  ST.rain.forEach(r => { fx.lineStyle(2, 0xff5a3a, r.img ? 1 : blink(90)).strokeEllipse(r.x, r.y, 30, 12); });
  // the charge's red line along the siding
  const c = ST.charge;
  if (c && c.left > 0) {
    const on = blink(100);
    fx.fillStyle(0xff4a3a, on * 0.28).fillRect(0, SIDING_Y - 11, QUAY_EDGE - 8, 20);
    for (let x = 0; x < QUAY_EDGE - 8; x += 10) fx.fillStyle(0xff6a50, on).fillRect(x, SIDING_Y - 12, 6, 1).fillRect(x, SIDING_Y + 9, 6, 1);
  }
  // the 1904 lane
  const C = ST.clash;
  if (C && (C.stage === 'warn' || C.stage === 'run')) {
    const on = C.stage === 'run' ? 1 : blink(90);
    fx.fillStyle(0xff8a30, on * 0.3).fillRect(0, SIDING_Y - 11, QUAY_EDGE - 6, 24);
    for (let x = 0; x < QUAY_EDGE - 6; x += 10) fx.fillStyle(0xffb040, on).fillRect(x, SIDING_Y - 12, 6, 1).fillRect(x, SIDING_Y + 12, 6, 1);
  }
  // the dash line
  if (J.state === 'warn' && J.to) {
    const on = blink(90);
    ui.lineStyle(2, 0xff5a3a, on).lineBetween(J.x, J.y - 4, J.to.x, J.to.y - 4);
    ui.lineStyle(1, 0xff5a3a, on).strokeRect(J.to.x - 6, J.to.y - 10, 12, 12);
  }
  // aim lines
  ST.aims.forEach(a => {
    const on = blink(90);
    if (a.fan) for (let i = 0; i < a.fan; i++) { const ang = a.base + (i - (a.fan - 1) / 2) * 0.3; ui.lineStyle(1, 0xff6a50, on).lineBetween(a.x, a.y, a.x + Math.cos(ang) * 40, a.y + Math.sin(ang) * 40); }
    else { ui.lineStyle(1, 0xff6a50, on * 0.8).lineBetween(a.from.x, a.from.y, a.x, a.y); ui.lineStyle(1, 0xff6a50, on).strokeRect(a.x - 4, a.y - 4, 8, 8); }
  });
  // 1905 sparks about to land
  ST.fires.forEach(f => { if (f.warn > 0) fx.lineStyle(1, 0xffa040, blink(80)).strokeEllipse(f.x, f.y, 26, 10); });
  // the open rear car: a timer bar under it
  if (R.rearLeft > 0 && !R.broken) {
    const x = Math.round(rearX(R)), k = R.rearLeft / (ST.phase === 3 ? P[3].open : P[1].open);
    ui.fillStyle(0x140f26, 0.9).fillRect(x - 15, RAIL_Y + 3, 30, 5);
    ui.fillStyle(R.rearLeft < 1500 ? 0xff5a3a : 0xffd75e, 1).fillRect(x - 14, RAIL_Y + 4, Math.round(28 * Math.min(1, k)), 3);
  }
  // the stalled engine: its timer
  if (J.stall > 0 && !J.broken) {
    const k = J.stall / P[ST.phase].stall;
    ui.fillStyle(0x140f26, 0.9).fillRect(J.x - 16, J.y + 4, 32, 5);
    ui.fillStyle(J.stall < 1500 ? 0xff5a3a : 0x9ef0dc, 1).fillRect(J.x - 15, J.y + 5, Math.round(30 * k), 3);
  }
  // hits each barge still needs
  const b = ST.barge;
  if (b && !b.sunk && b.x < W - 8) {
    const need = bargeNeed(G), got = Math.min(need, bargeHits(G, b.n)), w = need * 5 - 1, x0 = Math.round(b.x - w / 2);
    for (let i = 0; i < need; i++) { ui.fillStyle(0x140f26, 1).fillRect(x0 + i * 5 - 1, b.y + 1, 6, 6); ui.fillStyle(i < need - got ? 0xffd75e : 0x3a3050, 1).fillRect(x0 + i * 5, b.y + 2, 4, 4); }
    if (b.state === 'dock') { const k = b.left / b.dock; ui.fillStyle(0x140f26, 0.9).fillRect(b.x - 22, b.y - 36, 44, 4); ui.fillStyle(0xffb060, 1).fillRect(b.x - 21, b.y - 35, Math.round(42 * k), 2); }
  }
  // a little bracket on what FIRE would hit
  if (!G.frozen && !G.down && !G.over) {
    const t = aimOf(G, h);
    if (t) {
      const x = Math.round(t.x), y = Math.round(t.y), r = t.barge ? 14 : 12;
      ui.fillStyle(t.open ? 0xffffff : 0x8a86a8, t.open ? 0.95 : 0.6);
      for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { ui.fillRect(x + sx * r - (sx > 0 ? 3 : 0), y + sy * r, 4, 1); ui.fillRect(x + sx * r, y + sy * r - (sy > 0 ? 3 : 0), 1, 4); }
    }
  }
  // the shared bar, split in two: Russia on the left, Japan on the right,
  // drawn taller over the arena's bar with each engine's name inside its half
  const hud = ST.hud, lr = left(G, 'r'), lj = left(G, 'j'), bw = 73;
  hud.clear();
  hud.fillStyle(0x140f26, 1).fillRect(175, 3, 150, 14);
  hud.fillStyle(0x2c2440, 1).fillRect(176, 4, 148, 12);
  hud.fillStyle(RUS_COL, 1).fillRect(176, 4, Math.round(bw * lr / HALF), 12);
  hud.fillStyle(JAP_COL, 1).fillRect(251, 4, Math.round(bw * lj / HALF), 12);
  hud.fillStyle(0xffffff, 0.3).fillRect(176, 4, Math.round(bw * lr / HALF), 2).fillRect(251, 4, Math.round(bw * lj / HALF), 2);
  hud.fillStyle(0x000000, 0.22).fillRect(176, 13, Math.round(bw * lr / HALF), 3).fillRect(251, 13, Math.round(bw * lj / HALF), 3);
  hud.lineStyle(1, 0xffffff, 1).strokeRect(175, 3, 150, 14);
  hud.fillStyle(0xffffff, 1).fillRect(249, 3, 2, 14);
  for (const [t, e] of [[ST.rTag, 'r'], [ST.jTag, 'j']]) {
    const broke = (e === 'r' ? lr : lj) <= 0, hot = ST.aggro === e && !broke && !G.frozen;
    t.setText(broke ? 'BROKEN' : (e === 'r' ? 'RUSSIA' : 'JAPAN')).setColor(broke ? '#9a96b8' : hot ? '#ffe680' : '#ffffff');
  }
}

// ---------- phases ----------

function clearPhase(G) {
  ST.shots.forEach(s => s.img.destroy());
  ST.rain.forEach(r => r.img && r.img.destroy());
  ST.fires.forEach(f => f.img && f.img.destroy());
  if (ST.charge && ST.charge.img) ST.charge.img.destroy();
  if (ST.clash && ST.clash.car) ST.clash.car.destroy();
  if (ST.barge) ST.barge.img.destroy();
  ST.tags.forEach(t => t.destroy());
  ST.shots = []; ST.rain = []; ST.fires = []; ST.aims = []; ST.tags = [];
  ST.charge = null; ST.clash = null; ST.barge = null;
  G.clearShells();
  ST.fx.clear(); ST.ui.clear();
}

function startPhase(G, n) {
  const p = P[n];
  ST.phase = n;
  ST.t = 0; ST.my = { r: 0, j: 0 }; ST.myB = {};
  ST.aggro = 'r'; ST.aggroIn = p.aggro; ST.atkr = 2200; ST.atkj = 2600; ST.nr = 0; ST.nj = 0; ST.sayN = 0;
  ST.bargeIn = p.first; ST.bargeN = 0; ST.clashIn = p.clashFirst || 0; ST.sparkIn = 1500;
  ST.rusPuff = 0; ST.japPuff = 0; ST.ventIn = 0;
  const R = ST.rus, J = ST.jap;
  Object.assign(R, { prow: 400, dir: 1, goal: 400, turnLeft: 0, turnCool: 0, rearLeft: 0, broken: false, lock: false, moving: false });
  R.cars.forEach(c => c.setTexture('anim_te_car0').clearTint()); R.eng.clearTint();
  Object.assign(J, { x: 336, y: 206, face: -1, state: 'roam', goal: null, wait: 0, hop: 0, stall: 0, broken: false, lock: false, to: null });
  J.img.clearTint(); J.core.setVisible(false);
  placeTrain(); placeJap();
}

// ---------- the demos: each phase shows its trick, with no fighting ----------

function demoScript(G, n) {
  const h = G.hero, R = ST.rus, J = ST.jap;
  if (n === 1) {
    let b;
    return [
      [100, () => floatText(G, 240, 150, 'Latecomers', '#ffd75e')],
      [900, () => floatText(G, 130, 136, 'Russia lost the Crimean War. The West had the better ships and guns.', '#d8e4dc')],
      [2900, () => floatText(G, 330, 236, 'In 1853 Perry\'s warships forced Japan to open its ports.', '#ffb0a0')],
      [4900, () => { R.lock = true; R.goal = 300; R.turnCool = 0; floatText(G, 150, 150, 'When the long train turns, its rear car stays open. Hit it there.', '#ffd75e'); }],
      [6100, () => fakeShot(G, h, { x: rearX(R), y: RAIL_Y - 18 }, () => burst(G, rearX(R), RAIL_Y - 18, 0xffd75e, 10, 20))],
      [7600, () => { b = newBarge(G, 99, { x: 500, dock: 9000 }); }],
      [8600, () => floatText(G, 330, 236, 'Japan had to import coal. Sink the coal barge and the engine stalls.', '#9ef0dc')],
      [9400, () => fakeShot(G, h, { x: b.x, y: b.y - 12 }, () => burst(G, b.x, b.y - 12, 0xffd75e, 8, 16))],
      [9900, () => fakeShot(G, h, { x: b.x, y: b.y - 12 }, () => { sinkBarge(G); })],
      [11000, () => floatText(G, 240, 196, 'Armor and quick dodges only take a scratch.', '#e8dcb8')],
      [13200, null]
    ];
  }
  if (n === 2) {
    return [
      [100, () => floatText(G, 240, 150, 'The War of 1904', '#ffd75e')],
      [600, () => { ST.clashIn = 0; }],
      [1400, () => floatText(G, 240, 214, 'Both engines charge along the middle. Get off that line!', '#ffd0c8')],
      [5600, () => floatText(G, 240, 150, 'Japan won. Russia could not move its fleet quickly to the Pacific.', '#d8e4dc')],
      [8600, null]
    ];
  }
  return [
    [100, () => floatText(G, 240, 150, '1905', '#ffd75e')],
    [800, () => floatText(G, 150, 150, 'Defeat set off the Revolution of 1905 at home. Sparks fly from the long train.', '#ffd0a0')],
    [1200, () => { for (let i = 0; i < 3; i++) fire(G, 70 + i * 50, 150 + (i % 2) * 18, 300 + i * 200, 3000); }],
    [3600, () => floatText(G, 330, 236, 'The small engine speeds up. Its barges come faster too.', '#ffb0a0')],
    [6200, null]
  ];
}

// ---------- the exported fight ----------

export const engines = {
  name: 'The Twin Engines',
  phases: 3,
  home: { x: 200, y: 214 },
  area: { top: FLOOR.top + 8, bottom: FLOOR.bottom },
  bossAt: { x: 240, y: 110 },
  teamHp: 0.55,
  winTitle: 'BOTH ENGINES STOP',
  recap: 'Russia and Japan both started to industrialize after a shock from the West. Russia lost the Crimean War, and Perry\'s warships forced Japan open in 1853. In both, the state led the way, with railroads and borrowed Western tools. Russia was big but slow to move its strength, and lost the war of 1904. Japan was fast but short of coal, and paid for its imports with silk.',
  lost: 'The engines hold the yard. Bait the long train to turn and hit its rear car. Sink the coal barge to stall the small engine.',
  wonLine: time => `Both engines stopped: ${time}`,

  paint(G) {
    const A = G.A;
    A.image(A.bake('te_yard', W, H, paintYard));
    A.bake('te_rus', RUS_W, RUS_H, paintRusEngine, { outline: true });
    A.bake('te_car0', CAR_W, CAR_H, paintCar(false), { outline: true });
    A.bake('te_car1', CAR_W, CAR_H, paintCar(true), { outline: true });
    A.bake('te_jap', JAP_W, JAP_H, paintJapEngine, { outline: true });
    A.bake('te_jcore', JAP_W, JAP_H, paintJapCore);
    A.bake('te_barge', 64, 30, paintBarge, { outline: true });
    A.bake('te_map', 36, 34, paintRailMap, { outline: true });
    A.bake('te_ledger', 30, 26, paintLedger, { outline: true });
    A.bake('te_steel', 10, 22, paintSteel, { outline: true });
    A.bake('te_gear', 14, 14, paintGear, { outline: true });
    A.bake('te_spark', 10, 10, paintSpark);
    A.bake('te_fire', 24, 14, paintFire);
    A.bake('te_foot', 30, 14, paintFoot);
    A.bake('te_steamC', 44, 30, paintPuff(false));
    A.bake('te_steamW', 44, 30, paintPuff(true));
    A.live((c, f) => paintWeather(c, f));
    // the clue props
    const clues = CLUES.map(c => {
      G.add.ellipse(c.x, c.y, c === CLUES[0] ? 36 : 28, 6, 0x14102a, 0.4).setDepth(c.y - 1);
      G.add.image(c.x, c.y, c === CLUES[0] ? 'anim_te_map' : 'anim_te_ledger').setOrigin(0.5, 1).setDepth(c.y);
      return { ...c, on: false };
    });
    // the long train: engine, cars and the links between them
    const eng = G.add.image(0, RAIL_Y, 'anim_te_rus').setOrigin(0, 1).setDepth(42);
    const cars = Array.from({ length: CARS }, () => G.add.image(0, RAIL_Y, 'anim_te_car0').setOrigin(0, 1).setDepth(41));
    const links = Array.from({ length: CARS }, () => G.add.rectangle(0, 0, 4, 2, 0x1c1418).setDepth(43));
    // the small engine, its open core and its shadow
    const shadow = G.add.ellipse(0, 0, 76, 10, 0x14102a, 0.5);
    const jimg = G.add.image(0, 0, 'anim_te_jap').setOrigin(0.5, 1);
    const core = G.add.image(0, 0, 'anim_te_jcore').setOrigin(0.5, 1).setVisible(false);
    const fx = G.add.graphics().setDepth(3), ui = G.add.graphics().setDepth(300), hud = G.add.graphics().setDepth(422);
    const rTag = txt(G, 213, 10, 'RUSSIA', { size: 12, ox: 0.5, oy: 0.5 }).setDepth(423).setStroke('#140f26', 3);
    const jTag = txt(G, 288, 10, 'JAPAN', { size: 12, ox: 0.5, oy: 0.5 }).setDepth(423).setStroke('#140f26', 3);
    this.view = { fx, ui, hud, rTag, jTag, clues, rus: { eng, cars, links }, jap: { img: jimg, core, shadow } };
    ST = { ...this.view, phase: 1, t: 0, puffs: 0, shots: [], rain: [], fires: [], aims: [], tags: [], my: { r: 0, j: 0 }, myB: {} };
    startPhase(G, 1);
  },

  start(G) {
    ST = { ...ST, ...this.view, gone: false, demo: false, t: 0, clang: 0 };
    const hull = G.hero.list[G.hero.list.length - 1];
    hull.setTexture('anim_te_foot').setScale(1);
    startPhase(G, G.phase);
  },

  nextPhase(G) {
    clearPhase(G);
    startPhase(G, G.phase);
  },

  demo(G, done) {
    const n = G.phase, steps = demoScript(G, n), end = steps[steps.length - 1][0];
    ST.demo = true;
    ST.rus.lock = true; ST.rus.goal = ST.rus.prow;
    let t = 0;
    const ticking = G.time.addEvent({ delay: 30, loop: true, callback: () => {
      t += 30;
      ST.t += 30;
      steps.forEach(([ms, fn]) => { if (fn && t >= ms && t - 30 < ms) fn(); });
      trainStep(G, 30); japStep(G, 30); hazardStep(G, 30);
      if (n === 2) clashStep(G, 30);
      if (ST.barge) { const b = ST.barge; if (b.state === 'in') { b.x = Math.max(DOCK.x, b.x - 60 * 0.03); if (b.x <= DOCK.x) b.state = 'dock'; } b.img.setPosition(b.x, b.y); }
      drawFx(G, 30);
      if (t >= end) {
        ticking.remove();
        ST.demo = false;
        clearPhase(G);
        startPhase(G, n);
        done();
      }
    } });
  },

  targets(G) {
    if (!ST) return [];
    const R = ST.rus, J = ST.jap, list = [];
    if (!R.broken) {
      list.push({ x: rearX(R), y: RAIL_Y - 18, rus: true, rear: true, open: R.rearLeft > 0 });
      list.push({ x: engX(R) + 20, y: RAIL_Y - 40, rus: true, open: false });
    }
    if (!J.broken) list.push({ x: J.x - J.face * 8, y: J.y - 28, jap: true, open: J.stall > 0 });
    const b = ST.barge;
    if (b && !b.sunk && b.x < W - 12) list.push({ x: b.x, y: b.y - 12, barge: true, n: b.n, open: true });
    return list;
  },

  hit(G, t) {
    const R = ST.rus, J = ST.jap;
    if (t.barge) {
      const b = ST.barge;
      if (!b || b.sunk || b.n !== t.n) return;
      ST.myB[b.n] = (ST.myB[b.n] || 0) + 1;
      G.mine('bh', ST.myB);
      burst(G, b.x, b.y - 12, 0xffd0a0, 6, 14);
      b.img.setTint(0xffc0a0); G.time.delayedCall(80, () => b.img.clearTint());
      sfx.play('crack');
      return;
    }
    if (t.rus) {
      if (R.broken) return;
      const open = t.rear && R.rearLeft > 0;
      hurtEngine(G, 'r', open ? OPEN_DMG : OPEN_DMG * SCRATCH);
      burst(G, t.x, t.y, open ? 0xffd75e : 0xb8c8bc, open ? 10 : 4, open ? 22 : 12);
      const img = t.rear ? R.cars[CARS - 1] : R.eng;
      img.setTint(open ? 0xffffff : 0xc8c8d0); G.time.delayedCall(70, () => ST && !R.broken && img.clearTint());
      if (open) sfx.play('crack');
      else if (ST.t - ST.clang > 1800) { ST.clang = ST.t; tag(G, clamp(t.x, 60, 420), RAIL_Y + 14, 'Armored. Only a scratch.', '#b8c8bc', 900); }
      return;
    }
    if (t.jap) {
      if (J.broken) return;
      const open = J.stall > 0;
      hurtEngine(G, 'j', open ? OPEN_DMG : OPEN_DMG * SCRATCH);
      burst(G, t.x, t.y, open ? 0x9ef0dc : 0xb0acd0, open ? 10 : 4, open ? 22 : 12);
      J.img.setTint(open ? 0xffffff : 0xd0d0e0); G.time.delayedCall(70, () => ST && !J.broken && J.img.clearTint());
      if (open) { sfx.play('crack'); return; }
      // too quick: it hops aside
      if (J.state === 'roam' && !J.lock && Math.random() < 0.5) {
        const a = Math.random() * Math.PI * 2;
        J.goal = { x: clamp(J.x + Math.cos(a) * 34, JBOX.x0, JBOX.x1), y: clamp(J.y + Math.sin(a) * 22, JBOX.y0, JBOX.y1) }; J.hop = 300; J.wait = 900;
      }
      if (ST.t - ST.clang > 1800) { ST.clang = ST.t; tag(G, J.x, J.y - 78, 'Too quick. Only a scratch.', '#b0acd0', 900); }
    }
  },

  progress(G) {
    if (!ST || !ST.my) return null;
    return 100 - left(G, 'r') - left(G, 'j');
  },

  update(G, dt) {
    ST.t += dt;
    heroStep(G);
    const ph = G.phase;
    trainStep(G, dt);
    japStep(G, dt);
    bargeStep(G, dt);
    clashStep(G, dt);
    attackStep(G, dt);
    hazardStep(G, dt);
    breakStep(G, dt);
    if (G.phase !== ph || G.over) return;
    drawFx(G, dt);
  },

  // Both engines stop and vent steam.
  finale(G, done) {
    ST.gone = true;
    clearPhase(G);
    const R = ST.rus, J = ST.jap;
    [R.eng, ...R.cars, J.img].forEach(i => i.setTint(0x9a9aac));
    J.core.setVisible(false);
    sfx.play('boom');
    G.cameras.main.shake(500, 0.01);
    let n = 0;
    const ev = G.time.addEvent({ delay: 160, loop: true, callback: () => {
      if (!ST) return ev.remove();
      puff(G, R.prow - 35 + (Math.random() - 0.5) * 30, RAIL_Y - 80, false, 1.4);
      puff(G, J.x + (Math.random() - 0.5) * 30, J.y - 50, true, 1.2);
      if (++n > 18) ev.remove();
    } });
    floatText(G, 240, 150, 'Both engines stop and vent steam.', '#ffd75e');
    G.time.delayedCall(3600, done);
  }
};

// For the watch page's bots: what they need to read the yard.
export const TE = { RAIL_Y, CARS, JBOX, DOCK, HERO_MAX_X, OPEN_DMG, SCRATCH, SIDING_Y, FLOOR, rearX, engX, aimOf, left, bargeNeed, bargeHits };

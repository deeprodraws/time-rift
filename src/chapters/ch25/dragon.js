// Chapter 25's boss, the Yellow Dragon: a cheerful, hungry dragon built from
// shipping containers, crane parts and factory pieces, with smokestacks on its back.
// It breathes yellow smog. Design: docs/boss-designs/ch25.md (boss-designs branch).
//
// The place: a container port at night. Across the water a big city skyline glows,
// gantry cranes frame the quay and a smog layer creeps over the city. The heroes fight
// on the floodlit concrete quay. When it is beaten the sky turns blue.
// The fight and the history it uses are explained at "the fight" below.

import { W, H } from '../../config.js';
import { rect, poly, oval, blob, curve, stroke, rnd, wash, cloud, onto, mix } from '../../core/anime.js';
import { txt, burst, floatText } from '../../core/ui.js';
import { sfx } from '../../core/sfx.js';

// ---------------------------------------------------------------- layout

const WL = 100;          // the far shore and skyline sit on this line
const EDGE_Y = 140;      // the water meets the quay wall
const CAP_Y = 147;       // top of the quay's edge, where the bollards stand
const FLOOR_TOP = 153;
const BODY_WL = 124;     // where the dragon's coils cut the water
// Where its head comes ashore in phases 1, 2 and 3: past the coils, then in the gaps
// between them. The two gap docks sit so the horns and crown stack clear the segments.
const DOCKS = [404, 257, 153];
const STONES = [{ x: 78, y: 206 }, { x: 240, y: 240 }, { x: 402, y: 206 }];
const STACKS = [{ x: 34, y: 186 }, { x: 446, y: 186 }]; // the tall smokestack switches
const SEGMENTS = [{ x: 130, y: 63 }, { x: 234, y: 59 }, { x: 338, y: 63 }];  // factory segments: middle of their base, on a hump's back

const CRANE = { base: '#3c7ea4', light: '#78bede', dark: '#22506e', deep: '#12304a', hi: '#c4ecff' };
const GOLD = { base: '#e0a828', light: '#ffd868', dark: '#9a6418', deep: '#5a3410' };
const STEEL = { base: '#5c6478', light: '#8c96ac', dark: '#383e50', deep: '#20242e', hi: '#c8d0e0' };
const BOX = ['#b8442e', '#2e5ea4', '#3a8a52', '#d07a2a', '#2a8c8c', '#8a4a9a', '#c8c4b8'];
const SMOG = { deep: '#6a5c24', dark: '#9a8a34', base: '#c4ae48', light: '#e6d670', hi: '#fff2a8' };
const INK = '#14101e';

// ---------------------------------------------------------------- brushes

const shade = (col, k) => mix(col, '#0a0814', k);
const tint = (col, k) => mix(col, '#ffffff', k);

// A shipping container seen from the side: ribbed walls, corner castings, a roof edge.
function container(c, x, y, w, h, col, { doors = 0, rib = 2 } = {}) {
  x = Math.round(x); y = Math.round(y);
  rect(c, shade(col, 0.55), x, y, w, h);
  rect(c, col, x + 1, y + 1, w - 2, h - 2);
  for (let k = x + 2; k < x + w - 2; k += rib) {
    rect(c, tint(col, 0.18), k, y + 2, 1, h - 4);
    rect(c, shade(col, 0.22), k + 1, y + 2, 1, h - 4);
  }
  rect(c, tint(col, 0.45), x + 1, y + 1, w - 2, 1);
  rect(c, shade(col, 0.38), x + 1, y + h - 2, w - 2, 1);
  for (const [cx, cy] of [[x, y], [x + w - 3, y], [x, y + h - 3], [x + w - 3, y + h - 3]]) rect(c, shade(col, 0.65), cx, cy, 3, 3);
  if (doors) {   // the door end: two lock bars on each door
    const dx = doors < 0 ? x + 1 : x + w - 9;
    rect(c, shade(col, 0.12), dx, y + 2, 8, h - 4);
    for (const bx of [dx + 1, dx + 3, dx + 5, dx + 7]) rect(c, STEEL.light, bx, y + 2, 1, h - 4);
    rect(c, STEEL.hi, dx + 1, Math.round(y + h / 2), 7, 1);
  }
}

// A lattice girder from a to b, w thick, for cranes and horns.
function lattice(c, pal, [ax, ay], [bx, by], w = 4) {
  const len = Math.hypot(bx - ax, by - ay), nx = -(by - ay) / len, ny = (bx - ax) / len;
  const top = [[ax, ay], [bx, by]], bot = [[ax + nx * w, ay + ny * w], [bx + nx * w, by + ny * w]];
  stroke(c, pal.dark, top, 1); stroke(c, pal.dark, bot, 1);
  const n = Math.max(2, Math.round(len / (w * 1.4)));
  for (let i = 0; i < n; i++) {
    const t0 = i / n, t1 = (i + 1) / n;
    const p = t => [ax + (bx - ax) * t, ay + (by - ay) * t];
    const [x0, y0] = p(t0), [x1, y1] = p(t1);
    stroke(c, pal.base, [[x0, y0], [x1 + nx * w, y1 + ny * w]], 1);
  }
  stroke(c, pal.light, top, 1);
}

function glow(c, col, x, y, rx, ry, n = 8, a = 0.06) {
  for (let i = n; i >= 1; i--) { c.globalAlpha = a; oval(c, col, x, y, rx * i / n, ry * i / n); }
  c.globalAlpha = 1;
}

// A puff of smog, used for its breath and the smog tiles.
export function puff(c, x, y, s, seed = 1, pal = SMOG) {
  const r = rnd(seed), parts = [];
  for (let i = 0; i < 6; i++) parts.push([x + (r() - 0.5) * 16 * s, y + (r() - 0.5) * 8 * s, (4 + r() * 5) * s]);
  for (const [px, py, pr] of parts) oval(c, pal.dark, px, py + 1.5 * s, pr * 1.15, pr * 0.8);
  for (const [px, py, pr] of parts) oval(c, pal.base, px, py, pr, pr * 0.72);
  for (const [px, py, pr] of parts) oval(c, pal.light, px - pr * 0.3, py - pr * 0.3, pr * 0.55, pr * 0.38);
}

// ---------------------------------------------------------------- the port

function paintSky(c, day) {
  if (day) {
    // the clear morning after the win: blue sky, a low sun, white clouds
    wash(c, ['#3a7ed0', '#4e92dc', '#68a8e6', '#88bcee', '#a8d0f4', '#c8e2f6', '#ffe8c8'], 0, WL + 2);
    glow(c, '#fff4c8', 330, WL - 6, 120, 50, 10, 0.06);
    oval(c, '#fff8e0', 330, WL - 16, 10, 10); oval(c, '#ffffff', 330, WL - 16, 7, 7);
    cloud(c, 90, 30, 1.3, ['#9ac0e8', '#d4e6f8', '#ffffff'], 4);
    cloud(c, 400, 22, 1.1, ['#9ac0e8', '#d4e6f8', '#ffffff'], 7);
    cloud(c, 230, 48, 0.7, ['#a8c8ec', '#dcecfa', '#ffffff'], 11);
    return;
  }
  wash(c, ['#05061a', '#0a0e2c', '#141a44', '#262256', '#45285e', '#6e3460', '#8e4a58'], 0, WL + 2);
  const r = rnd(3);
  for (let i = 0; i < 46; i++) { const y = r() * 60; rect(c, r() > 0.7 ? '#c8d0ff' : '#5a64a0', r() * W, y, 1, 1); }
  // low clouds, lit from below by the city
  cloud(c, 90, 30, 1.3, ['#1a1840', '#2c2654', '#4a3468'], 4);
  cloud(c, 400, 22, 1.1, ['#1a1840', '#2c2654', '#4a3468'], 7);
  cloud(c, 250, 44, 0.8, ['#2a2050', '#3e2c5e', '#6a3e6a'], 11);
}

function tower(c, r, x, base, w, h, body, lit, crown) {
  rect(c, body, x, base - h, w, h);
  rect(c, mix(body, '#ffffff', 0.08), x, base - h, 1, h);
  // lit windows
  for (let yy = base - h + 3; yy < base - 2; yy += 3) for (let xx = x + 2; xx < x + w - 1; xx += 2) {
    if (r() < lit) rect(c, r() < 0.62 ? '#ffd88a' : r() < 0.6 ? '#8ae6ff' : '#ff9ad8', xx, yy, 1, 1);
  }
  if (crown === 'spire') { stroke(c, body, [[x + w / 2, base - h], [x + w / 2, base - h - 14]], 1); rect(c, '#ff3a3a', x + w / 2, base - h - 15, 1, 1); }
  if (crown === 'step') { rect(c, body, x + 2, base - h - 4, w - 4, 4); rect(c, body, x + 4, base - h - 7, w - 8, 3); rect(c, '#8ae6ff', x + 2, base - h - 4, w - 4, 1); }
  if (crown === 'slant') poly(c, body, [[x, base - h], [x + w, base - h - 10], [x + w, base - h]]);
  if (crown === 'neon') { rect(c, '#ff5ac0', x + 1, base - h - 3, w - 2, 2); }
}

function paintSkyline(c, day) {
  // by day the towers are hazy blue-grey and only a few windows catch the light
  const K = day ? { far: '#8aa0c4', haze: '#b4cce8', near: '#4a5c86', glass: '#506a96', ground: '#4a5676', box: '#8aa0c4', crane: '#3a4a6a', lit: 0.25 }
    : { far: '#2e2a5c', haze: '#7a4a78', near: '#171636', glass: '#1c1a40', ground: '#14142e', box: '#1a1838', crane: '#101028', lit: 1 };
  // the far city, pale with haze
  const r = rnd(21);
  for (let x = -4; x < W; x += 6 + r() * 10) tower(c, r, x, WL, 8 + r() * 12, 14 + r() * 30, K.far, 0.12 * K.lit, null);
  c.globalAlpha = 0.35; rect(c, K.haze, 0, WL - 22, W, 22); c.globalAlpha = 1;
  // the near city: taller towers with lit windows
  const q = rnd(8);
  const crowns = ['spire', 'step', 'slant', 'neon', null, null];
  for (let x = 120; x < 372; x += 7 + q() * 9) {
    const mid = 1 - Math.abs(x - 246) / 140;
    tower(c, q, x, WL, 7 + q() * 9, 10 + q() * 26 + mid * 30, K.near, 0.3 * K.lit, crowns[q() * crowns.length | 0]);
  }
  // a broadcast tower in the middle, and one tall glass tower beside it
  stroke(c, K.near, [[262, WL], [262, 14]], 2);
  oval(c, K.near, 262, 46, 6, 5); rect(c, '#8ae6ff', 257, 46, 11, 1); oval(c, K.near, 262, 30, 3, 3);
  rect(c, '#ff3a3a', 262, 12, 1, 2);
  poly(c, K.glass, [[214, WL], [216, 26], [228, 18], [230, WL]]);
  for (let y = 30; y < WL; y += 3) rect(c, y % 9 ? '#5ac0e0' : '#2a5a8a', 218, y, 10, 1);
  // a container terminal on the far shore, both sides
  for (const [x0, x1] of [[0, 128], [356, W]]) {
    rect(c, K.ground, x0, WL - 4, x1 - x0, 6);
    const s = rnd(x0 + 5);
    for (let x = x0 + 2; x < x1 - 8; x += 9) for (let k = 0; k < 1 + (s() * 3 | 0); k++) {
      rect(c, mix(BOX[s() * 6 | 0], K.box, 0.62), x, WL - 7 - k * 3, 8, 3);
    }
    for (let x = x0 + 14; x < x1 - 10; x += 46) {   // small far cranes
      stroke(c, K.crane, [[x, WL - 4], [x + 2, WL - 26]], 1); stroke(c, K.crane, [[x + 10, WL - 4], [x + 8, WL - 26]], 1);
      stroke(c, K.crane, [[x - 6, WL - 25], [x + 22, WL - 25]], 1);
      rect(c, '#ff3a3a', x + 5, WL - 29, 1, 1); rect(c, '#ffd88a', x + 3, WL - 24, 3, 1);
    }
  }
  // the smog rolling in over the city (gone once the sky clears: a soft blue haze instead)
  for (let i = 0; i < 9; i++) { c.globalAlpha = day ? 0.05 : 0.07; rect(c, day ? '#a8cce8' : '#c4ae58', 0, WL - 28 + i * 3, W, 40 - i * 4); }
  c.globalAlpha = 1;
}

function paintWater(c, day) {
  if (day) {
    wash(c, ['#7ab4e0', '#4a88c0', '#2e6aa4', '#245a90'], WL, EDGE_Y + 2);
    const r = rnd(12);
    for (let i = 0; i < 90; i++) { c.globalAlpha = 0.6; rect(c, r() < 0.5 ? '#c8e4f8' : '#5a98cc', r() * W, WL + 3 + r() * 36, 3 + r() * 12, 1); }
    for (let y = WL + 2; y < EDGE_Y; y += 2) { c.globalAlpha = 0.3; rect(c, '#fff4c8', 326 + Math.sin(y) * 3, y, 6, 1); }
    c.globalAlpha = 1;
    return;
  }
  wash(c, ['#1a1c44', '#10163a', '#0c1230', '#0a0e26'], WL, EDGE_Y + 2);
  const r = rnd(12);
  // the city's lights stretched into streaks on the water
  for (let i = 0; i < 170; i++) {
    const x = 120 + r() * 250, y = WL + 2 + r() * (EDGE_Y - WL - 6);
    const col = r() < 0.6 ? '#c89a5a' : r() < 0.6 ? '#4a9ac0' : '#a8508a';
    c.globalAlpha = 0.55 - (y - WL) / 90; rect(c, col, x, y, 1 + r() * 3, 1);
  }
  for (let i = 0; i < 60; i++) { c.globalAlpha = 0.5; rect(c, '#262c5c', r() * W, WL + 3 + r() * 36, 4 + r() * 14, 1); }
  c.globalAlpha = 1;
  // the tower's beam on the water
  for (let y = WL + 2; y < EDGE_Y; y += 2) { c.globalAlpha = 0.25; rect(c, '#8ae6ff', 260 + Math.sin(y) * 2, y, 3, 1); }
  c.globalAlpha = 1;
}

// A gantry crane seen side-on, its boom reaching out over the water to the right.
function paintCrane(c) {
  const P = CRANE, foot = CAP_Y + 2, gy = 58;
  // light from its floodlights falling on the quay
  c.globalAlpha = 0.07; for (let i = 0; i < 6; i++) poly(c, '#ffc870', [[40 - i, gy + 7], [62 + i, gy + 7], [92 + i * 5, FLOOR_TOP + 40], [10 - i * 5, FLOOR_TOP + 40]]);
  c.globalAlpha = 1;
  // the far pair of legs, darker, then the near pair
  for (const [off, pal] of [[5, { base: P.dark, light: P.base, dark: P.deep }], [0, P]]) {
    for (const lx of [14 + off, 62 + off]) {
      rect(c, pal.dark, lx - 1, gy, 7, foot - gy);
      rect(c, pal.base, lx, gy, 5, foot - gy);
      rect(c, pal.light, lx, gy, 1, foot - gy);
    }
    rect(c, pal.dark, 14 + off, 104, 54, 6); rect(c, pal.base, 14 + off, 104, 54, 2);
    stroke(c, pal.base, [[18 + off, 110], [64 + off, gy + 6]], 2);
  }
  // wheels on the rail
  for (const x of [12, 22, 60, 70]) { rect(c, STEEL.deep, x - 1, foot - 2, 7, 4); oval(c, STEEL.base, x + 2, foot, 2, 2); }
  // the main girder out over the water
  rect(c, P.deep, 0, gy - 1, 176, 9);
  lattice(c, P, [0, gy], [176, gy], 7);
  rect(c, P.light, 0, gy, 176, 1);
  // the A-frame on top and its stays
  stroke(c, P.dark, [[30, gy], [46, 20]], 3); stroke(c, P.base, [[62, gy], [48, 20]], 3);
  stroke(c, P.light, [[30, gy], [46, 20]], 1);
  stroke(c, P.dark, [[48, 21], [176, gy]], 1); stroke(c, P.dark, [[46, 21], [120, gy]], 1); stroke(c, P.dark, [[46, 21], [2, gy]], 1);
  // machinery house with a lit window
  rect(c, P.deep, 4, gy - 14, 28, 14); rect(c, '#e8eef4', 5, gy - 13, 26, 12); rect(c, '#b4c0cc', 5, gy - 4, 26, 3);
  rect(c, '#ffd88a', 8, gy - 10, 6, 3); rect(c, '#ffd88a', 18, gy - 10, 6, 3);
  // the trolley and its spreader, hanging over the water
  rect(c, STEEL.dark, 122, gy + 7, 16, 5); rect(c, STEEL.light, 122, gy + 7, 16, 1);
  for (const x of [125, 134]) stroke(c, STEEL.dark, [[x, gy + 12], [x, gy + 34]], 1);
  rect(c, GOLD.dark, 118, gy + 34, 24, 4); rect(c, GOLD.base, 118, gy + 34, 24, 2);
  // warning lights
  rect(c, '#ff3a3a', 46, 17, 2, 2); rect(c, '#ff3a3a', 174, gy - 2, 2, 2);
  glow(c, '#ff4a4a', 47, 18, 6, 6, 4, 0.1); glow(c, '#ff4a4a', 175, gy - 1, 5, 5, 4, 0.1);
  for (const x of [44, 58]) { rect(c, '#fff4c8', x, gy + 7, 3, 2); }
}

function paintQuay(c) {
  // the quay wall, with rubber fenders hanging on it
  rect(c, '#1a1a26', 0, EDGE_Y, W, CAP_Y - EDGE_Y);
  for (let x = 0; x < W; x += 4) rect(c, '#22222e', x, EDGE_Y + 1, 2, CAP_Y - EDGE_Y - 2);
  for (let x = 18; x < W; x += 38) { rect(c, '#0a0a10', x, EDGE_Y - 2, 8, 9); rect(c, '#2a2a34', x + 1, EDGE_Y - 1, 2, 7); }
  // foam where the water slaps the wall
  for (let x = 0; x < W; x += 3) if ((x * 7) % 11 < 6) rect(c, '#5a6a9a', x, EDGE_Y - 1, 2, 1);
  // the concrete floor, in slabs that run away from us
  wash(c, ['#4a4c5c', '#3e404e', '#363846', '#2c2e3a'], CAP_Y, H);
  rect(c, '#5c5e6c', 0, CAP_Y, W, 2); rect(c, '#7a7c88', 0, CAP_Y, W, 1);
  const vx = 240, vy = 40;   // the slab joints lead to here
  for (let x = -480; x <= 960; x += 60) {
    const pts = [];
    for (let y = FLOOR_TOP; y < H; y += 1) pts.push([vx + (x - vx) * (y - vy) / (H - vy), y]);
    stroke(c, '#2a2c38', pts, 1);
  }
  for (const y of [160, 170, 183, 199, 219, 243]) { rect(c, '#2a2c38', 0, y, W, 1); rect(c, '#4a4c5a', 0, y + 1, W, 1); }
  // speckle and stains
  const r = rnd(31);
  for (let i = 0; i < 600; i++) rect(c, r() < 0.5 ? '#32343f' : '#474956', r() * W, FLOOR_TOP + r() * (H - FLOOR_TOP), 1, 1);
  for (let i = 0; i < 10; i++) { c.globalAlpha = 0.18; oval(c, '#1c1c26', r() * W, 170 + r() * 90, 8 + r() * 16, 2 + r() * 3); }
  c.globalAlpha = 1;
  // the crane rails, just back from the edge
  for (const y of [150, 156]) { rect(c, '#1c1e28', 0, y, W, 2); rect(c, '#9aa2b4', 0, y, W, 1); }
  // bollards on the edge
  for (let x = 40; x < W; x += 80) { oval(c, '#0e0e16', x, CAP_Y + 1, 5, 2); rect(c, '#2c2c3a', x - 3, CAP_Y - 5, 6, 6); oval(c, '#3c3c4c', x, CAP_Y - 5, 4, 2); rect(c, '#6a6a80', x - 2, CAP_Y - 5, 2, 1); }
  // painted lines: yellow lanes, and a white berth mark at each dock
  for (let x = 0; x < W; x += 14) rect(c, '#c8a030', x, 176, 8, 1);
  for (let x = 6; x < W; x += 14) rect(c, '#9a7a28', x, 230, 8, 1);
  for (const d of DOCKS) {
    for (let k = 0; k < 3; k++) poly(c, '#b8bcc8', [[d - 12 + k * 9, 162], [d - 6 + k * 9, 162], [d - 3 + k * 9, 167], [d - 9 + k * 9, 167]]);
    rect(c, '#b8bcc8', d - 14, 168, 28, 1);
  }
  // hatched no-go boxes under the cranes
  for (const x0 of [6, W - 54]) for (let k = 0; k < 48; k += 6) stroke(c, '#7a6a30', [[x0 + k, 166], [x0 + k + 5, 160]], 1);
}

// Containers stacked on the quay between the crane legs.
function paintStacks(c) {
  for (const [x, flip] of [[20, false], [W - 64, true]]) {
    container(c, x, CAP_Y - 24, 44, 12, BOX[flip ? 1 : 0], { doors: flip ? -1 : 1 });
    container(c, x + 4, CAP_Y - 12, 40, 12, BOX[flip ? 2 : 3], { doors: flip ? -1 : 1 });
  }
}

// Lighting over the whole floor: floodlight pools, and dark edges.
function paintLight(c, day) {
  if (day) {   // daylight: just a soft darkening at the edges
    for (let i = 0; i < 8; i++) { c.globalAlpha = 0.03; rect(c, '#04040c', 0, H - 4 - i * 2, W, 4 + i * 2); rect(c, '#04040c', 0, 0, 6 + i * 3, H); rect(c, '#04040c', W - 6 - i * 3, 0, 6 + i * 3, H); }
    c.globalAlpha = 1;
    return;
  }
  for (const [x, y] of [[96, 204], [240, 212], [384, 204]]) glow(c, '#ffcc78', x, y, 120, 46, 10, 0.035);
  for (let i = 0; i < 12; i++) {
    c.globalAlpha = 0.045;
    rect(c, '#04040c', 0, H - 4 - i * 2, W, 4 + i * 2);
    rect(c, '#04040c', 0, 0, 8 + i * 4, H); rect(c, '#04040c', W - 8 - i * 4, 0, 8 + i * 4, H);
  }
  c.globalAlpha = 1;
}

export function paintPort(c, day = false) {
  paintSky(c, day);
  paintSkyline(c, day);
  paintWater(c, day);
  paintQuay(c);
  paintCrane(c);
  c.save(); c.translate(W, 0); c.scale(-1, 1); paintCrane(c); c.restore();
  paintStacks(c);
  paintLight(c, day);
}
export const paintDay = c => paintPort(c, true);

// ---------------------------------------------------------------- the dragon

// Resample a path into points 1 pixel apart, each with its direction.
function along(pts) {
  const out = [];
  for (let i = 1; i < pts.length; i++) {
    const [ax, ay] = pts[i - 1], [bx, by] = pts[i], d = Math.hypot(bx - ax, by - ay);
    for (let k = 0; k < d; k++) out.push([ax + (bx - ax) * k / d, ay + (by - ay) * k / d]);
  }
  return out.map((p, i) => {
    const a = out[Math.max(0, i - 3)], b = out[Math.min(out.length - 1, i + 3)];
    return [p[0], p[1], Math.atan2(b[1] - a[1], b[0] - a[0])];
  });
}

// A body made of shipping containers, end to end along a path: each box is turned to
// follow the curve, with steel couplings in the joints and a gold fin on its back.
function chain(c, pts, T, L, cols, { fins = true, skip = [] } = {}) {
  const P = along(curve(pts, false, 10)), boxes = [];
  for (let s = L / 2, i = 0; s < P.length - L / 2; s += L + 1, i++) boxes.push([P[Math.round(s)], i]);
  // couplings first, so they fill the gaps on the outside of each bend
  for (const [[x, y, a]] of boxes) for (const e of [-1, 1]) {
    const jx = x + Math.cos(a) * e * (L / 2), jy = y + Math.sin(a) * e * (L / 2);
    oval(c, STEEL.deep, jx, jy, T / 2 - 1, T / 2 - 1); oval(c, STEEL.dark, jx, jy - 1, T / 2 - 3, T / 2 - 3);
  }
  for (const [[x, y, a], i] of boxes) {
    if (skip.includes(i)) continue;
    const col = cols[i % cols.length], dx = Math.cos(a), dy = Math.sin(a), nx = -dy, ny = dx;
    const q = (u, v) => [x + dx * u + nx * v, y + dy * u + ny * v];
    const box = (u, v) => [q(-u, -v), q(u, -v), q(u, v), q(-u, v)];
    poly(c, shade(col, 0.6), box(L / 2, T / 2));
    poly(c, col, box(L / 2 - 1, T / 2 - 1));
    // ribs across the box
    for (let u = -L / 2 + 3; u < L / 2 - 2; u += 3) stroke(c, tint(col, 0.2), [q(u, -T / 2 + 2.5), q(u, T / 2 - 3)], 1);
    // lit top edge, dark belly, corner castings
    stroke(c, tint(col, 0.5), [q(-L / 2 + 1, -T / 2 + 1), q(L / 2 - 1, -T / 2 + 1)], 1);
    stroke(c, shade(col, 0.45), [q(-L / 2 + 1, T / 2 - 1.5), q(L / 2 - 1, T / 2 - 1.5)], 2);
    for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const [px, py] = q(u * (L / 2 - 1.5), v * (T / 2 - 1.5)); rect(c, shade(col, 0.7), px - 1, py - 1, 3, 3); }
    if (fins) {
      const b0 = q(-4, -T / 2), tip = q(3, -T / 2 - 9), b1 = q(5, -T / 2);
      poly(c, GOLD.dark, [b0, tip, b1]);
      poly(c, GOLD.base, [q(-2, -T / 2), q(3, -T / 2 - 6), b1]);
    }
  }
  return P;
}

// Its coils in the water: a chain of containers rising and diving, with a ship's
// propeller for a tail. W by H, laid over the water. The tops of the three humps
// carry the factory segments.
export const BODY_PATH = [[94, BODY_WL - 22], [104, BODY_WL - 38], [130, BODY_WL - 51], [164, BODY_WL - 14], [176, BODY_WL + 26],
  [194, BODY_WL - 20], [234, BODY_WL - 55], [274, BODY_WL - 18], [286, BODY_WL + 26],
  [302, BODY_WL - 20], [338, BODY_WL - 51], [372, BODY_WL - 14], [384, BODY_WL + 40]];
export function paintCoils(c) {
  chain(c, BODY_PATH, 21, 19, [BOX[0], BOX[1], BOX[3], BOX[2], BOX[4], BOX[5], BOX[1], BOX[3]]);
  // nothing shows below the water...
  c.clearRect(0, BODY_WL, W, H - BODY_WL);
  // ...but its reflection, broken by the ripples
  const d = c.getImageData(0, BODY_WL - 40, W, 40).data;
  for (let y = 0; y < 22; y++) for (let x = 0; x < W; x++) {
    const i = ((39 - y) * W + x) * 4;
    if (d[i + 3] > 120 && (y % 3 !== 2)) { c.globalAlpha = 0.28 - y * 0.011; c.fillStyle = `rgb(${d[i] * 0.6 | 0},${d[i + 1] * 0.5 | 0},${d[i + 2] * 0.8 | 0})`; c.fillRect(x + Math.round(Math.sin(y * 1.3) * 1.5), BODY_WL + y + 1, 1, 1); }
  }
  c.globalAlpha = 1;
  // foam where the humps cut the water
  for (const fx of [172, 192, 282, 300, 378]) for (let k = -9; k < 10; k += 3) rect(c, k % 2 ? '#9aa8d8' : '#dfe8ff', fx + k, BODY_WL - 1 + (k & 1), 2, 1);
  // the tail: a ship's propeller on the last box, seen from behind
  const [tx, ty] = BODY_PATH[0];
  rect(c, STEEL.deep, tx - 4, ty - 2, 6, 5); rect(c, STEEL.base, tx - 4, ty - 2, 6, 2);
  for (let k = 0; k < 3; k++) {
    const a = -Math.PI / 2 + k * Math.PI * 2 / 3 + 0.3, ca = Math.cos(a), sa = Math.sin(a), px = -sa, py = ca;
    const at = (u, v) => [tx - 6 + ca * u + px * v, ty + sa * u + py * v];
    poly(c, GOLD.dark, [at(2, -2), at(9, -4.5), at(13, -1), at(11, 3), at(2, 2)]);
    poly(c, GOLD.base, [at(3, -1.5), at(9, -3.5), at(12, -0.5), at(4, 1)]);
  }
  oval(c, GOLD.deep, tx - 6, ty, 3, 3); oval(c, GOLD.light, tx - 6.5, ty - 0.5, 1.5, 1.5);
  // the city's cool light from behind, the smog's yellow light from below
  onto(c, () => { c.globalAlpha = 0.14; rect(c, '#8ae6ff', 0, 0, W, BODY_WL - 50); c.globalAlpha = 0.12; rect(c, '#e8d060', 0, BODY_WL - 20, W, 20); c.globalAlpha = 1; });
}
export const COILS_W = W, COILS_H = H;

// A factory segment on its back: the thing you break. Smokestack, sawtooth roof,
// lit windows and a furnace door that glows. Its base sits on a container of the body.
export const SEG_W = 38, SEG_H = 34;
export const paintSegment = broken => c => {
  const wall = broken ? '#4a484e' : '#8a8274';
  // the factory block, on a steel deck
  rect(c, STEEL.deep, 1, 29, 36, 4); rect(c, STEEL.base, 2, 29, 34, 1);
  rect(c, shade(wall, 0.5), 3, 14, 26, 16); rect(c, wall, 4, 15, 24, 14);
  rect(c, tint(wall, 0.25), 4, 15, 1, 14);
  // sawtooth roof
  for (let k = 0; k < 3; k++) {
    const x = 4 + k * 8;
    if (broken && k === 1) { poly(c, '#2a2a30', [[x, 15], [x + 4, 12], [x + 8, 15]]); continue; }
    poly(c, STEEL.dark, [[x, 15], [x, 7], [x + 8, 15]]);
    poly(c, STEEL.light, [[x + 1, 14], [x + 1, 9], [x + 5, 14]]);
    rect(c, broken ? '#2a2830' : '#ffe08a', x, 8, 1, 7);
  }
  // windows
  for (let k = 0; k < 4; k++) {
    rect(c, broken ? '#24222a' : '#ffcc5a', 6 + k * 5 + (k > 1 ? 2 : 0), 17, 3, 3);
    if (!broken) rect(c, '#fff4c0', 6 + k * 5 + (k > 1 ? 2 : 0), 17, 3, 1);
  }
  // the furnace door: glowing hot while it is whole
  if (!broken) {
    rect(c, '#3a1410', 12, 21, 9, 8); rect(c, '#e05a22', 13, 22, 7, 7); rect(c, '#ffb040', 14, 23, 5, 5); rect(c, '#fff0a0', 15, 24, 3, 3);
  } else {
    rect(c, '#1a1418', 12, 21, 9, 8); stroke(c, '#0a0a0e', [[5, 16], [11, 22], [9, 28]], 1); stroke(c, '#0a0a0e', [[25, 15], [21, 21], [27, 27]], 1);
  }
  // the smokestack, brick with white bands, snapped when broken
  const top = broken ? 12 : 0;
  rect(c, '#5a1e18', 29, top, 7, 30 - top); rect(c, '#a8402c', 30, top, 5, 30 - top); rect(c, '#d86a48', 30, top, 1, 30 - top);
  if (!broken) { for (const y of [3, 9]) rect(c, '#e8e0d8', 29, y, 7, 2); rect(c, '#2a0e0c', 28, 0, 9, 2); }
  else poly(c, '#5a1e18', [[29, 12], [32, 9], [34, 13], [36, 10], [36, 13]]);
};

// Its head, facing left: a red container skull, crane jibs for horns, a mane of
// container steel, a floodlight eye and an open grin full of smog glow. Its neck
// rises from the water, so the bottom of the picture sits on the waterline.
export const HEAD_W = 124, HEAD_H = 92;
export function paintHead(c) {
  const RED = '#c4402c', REDL = '#e8684a', REDD = '#7a2018', REDK = '#4a1210';
  // neck: containers curving up out of the water
  chain(c, [[104, 118], [104, 96], [100, 74], [92, 54], [84, 42]], 20, 15, [BOX[1], BOX[2], BOX[4]], { fins: false });
  c.clearRect(0, HEAD_H - 1, HEAD_W, 4);
  for (let k = 0; k < 28; k += 3) rect(c, k % 2 ? '#9aa8d8' : '#dfe8ff', 90 + k, HEAD_H - 2, 2, 1);
  // mane: spiky plates of many colours behind the skull
  const mane = [[96, 16, BOX[1]], [102, 26, BOX[2]], [104, 37, BOX[4]], [102, 48, BOX[5]]];
  for (const [x, y, col] of mane) {
    poly(c, shade(col, 0.5), [[x - 8, y - 5], [x + 22, y - 2], [x - 4, y + 7]]);
    poly(c, col, [[x - 6, y - 3], [x + 18, y - 2], [x - 4, y + 4]]);
    rect(c, tint(col, 0.4), x - 4, y - 3, 12, 1);
  }
  // horns: two yellow crane jibs sweeping back, with hooks hanging from the tips
  for (const [ax, ay, bx, by] of [[80, 24, 120, 3], [70, 24, 100, 5]]) {
    stroke(c, GOLD.deep, [[ax, ay], [bx, by]], 5);
    stroke(c, GOLD.base, [[ax, ay - 1], [bx, by - 1]], 3);
    stroke(c, GOLD.light, [[ax, ay - 2], [bx, by - 2]], 1);
    for (let t = 0.15; t < 0.95; t += 0.17) { const x = ax + (bx - ax) * t, y = ay + (by - ay) * t; stroke(c, GOLD.dark, [[x - 1, y + 1], [x + 1, y - 2]], 1); }
    stroke(c, STEEL.dark, [[bx, by + 1], [bx, by + 9]], 1);
    stroke(c, STEEL.light, [[bx - 2, by + 9], [bx - 2, by + 12], [bx + 1, by + 13], [bx + 2, by + 11]], 1);
  }
  // skull: a big red container
  container(c, 42, 18, 56, 30, RED, { rib: 3 });
  onto(c, () => poly(c, REDD, [[42, 40], [98, 34], [98, 48], [42, 48]]));
  // upper jaw: a long container snout with its doors at the front
  container(c, 5, 26, 44, 18, RED, { doors: -1, rib: 3 });
  rect(c, REDL, 7, 27, 38, 1);
  // nostrils: two round vents on top of the snout, leaking smog
  for (const x of [15, 25]) { oval(c, REDK, x, 26, 3.5, 2); oval(c, '#2a0c0a', x, 26, 2, 1); }
  oval(c, SMOG.base, 12, 21, 3, 2); oval(c, SMOG.light, 11, 20, 2, 1); oval(c, SMOG.base, 23, 19, 3, 2);
  // the open mouth, glowing with smog inside
  poly(c, '#2a0a10', [[7, 44], [52, 44], [54, 54], [14, 66]]);
  poly(c, '#8a5a1c', [[16, 46], [50, 46], [50, 52], [20, 60]]);
  poly(c, '#e8c24a', [[24, 47], [46, 47], [46, 51], [28, 55]]);
  rect(c, '#fff2a8', 32, 48, 10, 2);
  // upper teeth: steel brackets along the underside of the snout
  for (let x = 9; x < 48; x += 5) { poly(c, '#d8dce4', [[x, 44], [x + 4, 44], [x + 2, 49]]); rect(c, '#ffffff', x + 1, 44, 1, 2); }
  // lower jaw: a steel girder hinged under the skull, with hazard stripes and teeth
  for (let k = 0; k < 7; k++) { const x = 13 + k * 6, y = 66 - k * 2.5; poly(c, '#d8dce4', [[x, y], [x + 4, y - 1], [x + 3, y - 6]]); }
  poly(c, STEEL.deep, [[54, 48], [60, 56], [18, 74], [5, 70]]);
  poly(c, STEEL.base, [[52, 50], [56, 55], [18, 71], [8, 69]]);
  for (let k = 0; k < 5; k++) { const t = k / 5, x = 12 + t * 40, y = 69 - t * 17; poly(c, GOLD.base, [[x, y], [x + 4, y - 2], [x + 6, y + 1], [x + 2, y + 3]]); }
  stroke(c, STEEL.light, [[9, 68], [52, 50]], 1);
  // a grin: the corner of the mouth curls up into the cheek
  stroke(c, REDK, [[52, 46], [58, 42], [60, 37]], 2);
  // brow plate and a big floodlight eye, bright and happy
  poly(c, REDK, [[46, 20], [72, 16], [74, 22], [48, 25]]);
  poly(c, GOLD.base, [[48, 20], [71, 17], [72, 20], [49, 23]]);
  oval(c, STEEL.deep, 61, 32, 9, 8);
  oval(c, GOLD.dark, 61, 32, 8, 7); oval(c, '#fff0b0', 61, 32, 6.5, 5.5); oval(c, '#ffffff', 60, 31, 4, 3);
  oval(c, INK, 57, 31, 2.5, 3); rect(c, '#ffffff', 56, 29, 1, 1);
  // a happy lower lid: the cheek pushes up into a smile
  oval(c, RED, 61, 40, 9, 4.5); stroke(c, REDK, curve([[52, 38], [57, 35.5], [61, 35], [65, 35.5], [70, 38]]), 1);
  stroke(c, REDL, [[55, 40], [66, 40]], 1);
  // whiskers: two black hoses from the snout
  stroke(c, '#16141c', curve([[7, 40], [2, 50], [2, 62], [7, 72], [4, 84]]), 2);
  stroke(c, '#16141c', curve([[30, 44], [26, 56], [32, 68], [28, 80], [34, 90]]), 2);
  stroke(c, '#4a4a5a', curve([[7, 40], [2, 50], [2, 60]]), 1);
  // a little smokestack on its crown
  rect(c, '#5a1e18', 62, 4, 8, 15); rect(c, '#a8402c', 63, 4, 6, 15); rect(c, '#e8e0d8', 62, 8, 8, 2); rect(c, '#2a0e0c', 61, 3, 10, 2);
  // the city's cool light on its top edges, smog light from below
  onto(c, () => {
    c.globalAlpha = 0.2; rect(c, '#8ae6ff', 0, 0, HEAD_W, 22); c.globalAlpha = 0.16; rect(c, '#e8d060', 0, 52, HEAD_W, 40); c.globalAlpha = 1;
  });
}

// ---------------------------------------------------------------- props

// The tall smokestack switch. Pull it and the stack shoots up and blows your smog away.
export const STACK_W = 30, STACK_H = 72;
export const paintStack = on => c => {
  const top = on ? 2 : 26;
  // concrete pad
  rect(c, '#24242e', 1, 64, 28, 7); rect(c, '#5a5c68', 2, 64, 26, 2);
  // the stack
  rect(c, '#4a1a14', 16, top, 10, 66 - top); rect(c, '#9a3a28', 17, top, 8, 66 - top); rect(c, '#d06a48', 17, top, 2, 66 - top);
  for (let y = top + 4; y < 62; y += 10) rect(c, '#e8e0d8', 16, y, 10, 2);
  rect(c, '#1e0e0c', 14, top - 1, 14, 3); rect(c, '#5a5a66', 14, top - 1, 14, 1);
  if (on) for (let y = top + 22; y < 60; y += 6) rect(c, '#f0f0f0', 25, y, 1, 3);
  // the control box and its lever
  rect(c, STEEL.deep, 2, 44, 14, 20); rect(c, STEEL.base, 3, 45, 12, 18); rect(c, STEEL.light, 3, 45, 12, 1);
  for (let k = 0; k < 12; k += 4) poly(c, '#e0a828', [[3 + k, 58], [5 + k, 58], [3 + k, 62]]);
  if (on) { stroke(c, '#c8c8d0', [[9, 50], [4, 40]], 2); oval(c, '#ffa030', 4, 39, 3, 3); rect(c, '#ffe090', 4, 51, 3, 2); }
  else { stroke(c, '#c8c8d0', [[9, 50], [13, 36]], 2); oval(c, '#e8323c', 13, 35, 3, 3); oval(c, '#ff9a9a', 12, 34, 1, 1); rect(c, '#5a2020', 4, 51, 3, 2); }
};

// An agreement stone: a stone globe on a pedestal. Lit, the globe glows.
export const STONE_W = 28, STONE_H = 34;
export const paintStone = lit => c => {
  const S = lit ? { deep: '#1a4a50', dark: '#2e8a88', base: '#5ad0c0', light: '#b4fff0' } : { deep: '#262a3a', dark: '#454c62', base: '#6a7288', light: '#9aa2b8' };
  // the pedestal: a squat stone drum
  rect(c, '#1c1c26', 3, 30, 22, 4);
  rect(c, '#3e4050', 5, 20, 18, 11); rect(c, '#6a6c7a', 5, 20, 18, 2); rect(c, '#2a2c38', 19, 22, 4, 9);
  rect(c, '#545666', 3, 28, 22, 3); rect(c, '#7a7c8a', 3, 28, 22, 1);
  for (const x of [8, 14]) rect(c, '#2a2c38', x, 23, 2, 4);
  // the globe
  const gx = 14, gy = 11;
  oval(c, S.deep, gx, gy, 10, 10); oval(c, S.dark, gx, gy, 9, 9); oval(c, S.base, gx - 1, gy - 1, 7.5, 7.5);
  oval(c, S.light, gx - 4, gy - 4, 2.5, 2);
  const g = lit ? '#e8fffa' : S.deep;
  stroke(c, g, [[gx - 9, gy], [gx + 9, gy]], 1);
  stroke(c, g, curve([[gx - 8, gy - 4], [gx, gy - 6], [gx + 8, gy - 4]]), 1);
  stroke(c, g, curve([[gx - 8, gy + 4], [gx, gy + 6], [gx + 8, gy + 4]]), 1);
  stroke(c, g, curve([[gx, gy - 9], [gx - 4, gy], [gx, gy + 9]]), 1);
  stroke(c, g, curve([[gx, gy - 9], [gx + 4, gy], [gx, gy + 9]]), 1);
  if (lit) rect(c, '#ffffff', gx - 5, gy - 5, 2, 2);
};

// One tile of smog. The fight lays these on a grid over the quay, so neighbours
// overlap into one yellow blanket with lumpy tops.
export const TILE_W = 32, TILE_H = 28, CELL_W = 24, CELL_H = 18;   // a tile spills 4 pixels past its cell on each side
export const paintSmog = thick => c => {
  const r = rnd(thick ? 7 : 3), P = SMOG;
  const lumps = [[16, 17, 15, 9], [8, 13, 7, 6], [24, 12, 7, 6], [15, 9, 8, 6], [10, 20, 7, 5], [23, 20, 7, 5]].map(([x, y, rx, ry]) => [x + (r() - 0.5) * 3, y + (r() - 0.5) * 2, rx, ry]);
  if (thick) for (const [x, y, rx, ry] of lumps) oval(c, P.dark, x, y + 1.5, rx, ry);
  for (const [x, y, rx, ry] of lumps) oval(c, P.base, x, y, rx, ry);
  for (const [x, y, rx, ry] of lumps.slice(1, 4)) oval(c, P.light, x - rx * 0.3, y - ry * 0.4, rx * 0.5, ry * 0.4);
  for (let i = 0; i < 16; i++) rect(c, r() < 0.5 ? P.dark : P.light, 5 + r() * 22, 6 + r() * 16, 1, 1);
};

// A falling container, for container rain.
export const CRATE_W = 34, CRATE_H = 30;
export const paintDrop = col => c => {
  // the roof, seen from above, then the side
  rect(c, shade(col, 0.5), 1, 2, 32, 9); rect(c, tint(col, 0.2), 2, 3, 30, 7);
  for (let x = 4; x < 31; x += 4) rect(c, tint(col, 0.35), x, 4, 2, 5);
  container(c, 1, 10, 32, 16, col, { doors: 1, rib: 3 });
  for (const x of [3, 29]) rect(c, '#3a3a46', x, 0, 2, 3);
};

// A lump of coal it spits, glowing at the cracks.
export const COAL_W = 10, COAL_H = 10;
export const paintCoal = c => {
  blob(c, '#14121a', [[1, 5], [3, 1], [7, 1], [9, 5], [7, 9], [3, 9]]);
  blob(c, '#2c2a36', [[2, 5], [4, 2], [6, 2], [6, 6], [3, 7]]);
  stroke(c, '#ff7a28', [[3, 6], [5, 5], [7, 7]], 1); rect(c, '#ffd070', 5, 5, 1, 1);
  rect(c, '#6a6878', 4, 2, 2, 1);
};

// A puff of its breath in flight, for the smog fans.
export const PUFF_W = 40, PUFF_H = 28;
export const paintPuff = c => puff(c, 20, 14, 0.85, 5);

// The wave its tail kicks over the top of the quay: a curling crest with foam.
export const WAVE_W = 46, WAVE_H = 34;
export function paintWave(c) {
  blob(c, '#1c3a6a', [[2, 33], [6, 18], [16, 8], [30, 3], [42, 6], [45, 14], [38, 12], [32, 16], [40, 33]]);
  blob(c, '#3a6aa8', [[6, 33], [10, 20], [18, 11], [30, 6], [40, 8], [36, 12], [30, 18], [34, 33]]);
  blob(c, '#6aa0d8', [[12, 30], [16, 20], [24, 13], [32, 10], [28, 18], [26, 30]]);
  // foam on the crest and at the foot
  for (const [x, y, r] of [[32, 5, 4], [39, 7, 3], [26, 7, 3], [44, 11, 2], [20, 11, 2.5]]) { oval(c, '#dfeeff', x, y, r, r * 0.8); oval(c, '#ffffff', x - 1, y - 1, r * 0.5, r * 0.4); }
  for (let x = 2; x < 42; x += 4) oval(c, x % 8 ? '#dfeeff' : '#ffffff', x, 31, 3, 2);
  stroke(c, '#c8e0ff', curve([[10, 24], [16, 15], [26, 9], [36, 8]]), 1);
}

// The win: the dragon curls up into a quiet cargo ship, its stacks cold.
export const SHIP_W = 170, SHIP_H = 56;
export function paintShip(c) {
  // the hull: dark red below, a white stripe, the bow on the left
  poly(c, '#3a1414', [[4, 38], [166, 38], [160, 54], [20, 54]]);
  poly(c, '#8a2a20', [[6, 38], [164, 38], [159, 52], [21, 52]]);
  rect(c, '#e8e4dc', 8, 39, 155, 2);
  rect(c, '#5a1a14', 22, 48, 136, 2);
  poly(c, '#1e2a3a', [[20, 52], [159, 52], [157, 55], [23, 55]]);
  // containers on deck, of many colours, two high
  const r = rnd(9);
  for (let x = 16; x < 126; x += 15) for (let k = 0; k < 2; k++) {
    if (k === 1 && r() < 0.25) continue;
    container(c, x, 26 - k * 10, 14, 10, BOX[(r() * 7) | 0], { rib: 2 });
  }
  // the bridge at the stern, with a quiet funnel
  rect(c, '#9aa0aa', 132, 14, 30, 24); rect(c, '#eceae4', 133, 15, 28, 22); rect(c, '#c4c4c4', 133, 30, 28, 2);
  for (let x = 136; x < 160; x += 5) rect(c, '#2a4a6a', x, 18, 3, 3);
  rect(c, '#9aa0aa', 128, 10, 38, 4); rect(c, '#eceae4', 129, 10, 36, 2);
  rect(c, '#3a3a44', 148, 0, 9, 10); rect(c, '#c4402c', 149, 1, 7, 8); rect(c, '#e8e0d8', 148, 4, 9, 2);
  // a little gold dragon on its bow, curled up asleep
  oval(c, GOLD.dark, 14, 34, 5, 3); oval(c, GOLD.base, 13, 33, 4, 2); rect(c, GOLD.light, 11, 32, 2, 1);
  stroke(c, '#ffffff', [[160, 40], [163, 44]], 1);
}

// The little shadow each hero stands on, in place of the arena's boat.
export const paintFoot = c => { c.globalAlpha = 0.32; oval(c, '#06060e', 15, 8, 12, 3.5); c.globalAlpha = 0.5; oval(c, '#06060e', 15, 8, 7, 2); c.globalAlpha = 1; };

export const __ART = {
  paintPort, paintDay, paintCoils, paintSegment, paintHead, paintStack, paintStone, paintSmog, paintDrop, paintCoal, puff, paintPuff, paintWave, paintShip, paintFoot,
  sizes: { SEG_W, SEG_H, HEAD_W, HEAD_H, STACK_W, STACK_H, STONE_W, STONE_H, TILE_W, TILE_H, CELL_W, CELL_H, CRATE_W, CRATE_H, COAL_W, COAL_H, PUFF_W, PUFF_H, WAVE_W, WAVE_H, SHIP_W, SHIP_H },
  DOCKS, STONES, STACKS, SEGMENTS, BOX, SMOG, BODY_WL, EDGE_Y, CAP_Y, FLOOR_TOP,
};


// ================================================================ the fight
//
// Break the three factory segments on its back. Each has its own share of the
// phase bar, and the team's hits on each add up (G.mine / G.theirs, like ch21).
// The smog is a grid of cells over the quay. Its growth spurts breathe puffs that
// land as smog, and smog spreads cell by cell. Standing in it makes you cough and
// costs hearts, and while it covers much of the quay the dragon heals (it feeds on
// growth). Two ways out:
//  - A tall smokestack switch (one at each end of the quay) blows your end's smog
//    away at once, but into the middle, onto whoever stands there. The total never
//    drops (p. 748).
//  - Three agreement stones. Touch one to light it for a while (8s solo, 6s with
//    two, 4s with three or four). With all three lit together the smog clears
//    everywhere and for a while the dragon can neither heal nor breathe smog (p. 749).
// Phases (its head comes ashore at a new dock each time, pp. 736-737):
//  1 Ten percent a year: coal shots and smog fans.
//  2 Cheaper wages: the head moves, its tail kicks a wave over the top of the quay,
//    containers rain down, the smog spreads faster.
//  3 The Yellow Dragon: the head moves again, bigger smog fans, thicker smog.
// 1 to 4 players: every computer runs its own smog grid. What is shared: hits on
// each segment, and counts of stones lit and stacks pulled, so a teammate's stone
// or stack happens on everyone's quay.
//
// History used, chapter25-text.txt line numbers:
//  - Three causes of the new surge after World War II: new institutions, new
//    technology, more countries taking part (138-145).
//  - Cars assembled from parts made in Japan, Korea, Mexico and elsewhere (273).
//  - Firms looked for cheap labor; many pulled jobs from Mexico to China or
//    Vietnam, where wages were lower (268-270, 338-340).
//  - China's output grew 10 percent a year by the 1990s (786). Growth brought new
//    wealth to many people (788-789). Chinese cities were choked with industrial
//    gases, called the Yellow Dragon (792-793).
//  - Taller smokestacks only moved the pollution to Scandinavia or Canada (939-941).
//  - The 1987 Montreal Protocol phased out the chemicals, and the ozone layer was
//    gradually restored (987-992).


const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

const COLS = 20, ROWS = 6, GY0 = 158;           // the smog grid over the quay
const ZONE = col => (col < 7 ? 0 : col < 13 ? 1 : 2);
const SHARES = [34, 33, 33];                    // each segment's part of the phase bar
const HIT = 2;                                  // one shot on a segment
const CLEAN_MS = 7000;                          // clean air after an agreement
const STACK_COOL = 5000;
const P = {
  1: { atk: 2700, plan: ['coal', 'coal', 'rain'], grow: 8500, seeds: 4, spread: 1050, pSpread: 0.33, maxNew: 4, thick: 0.15, first: 3 },
  2: { atk: 2400, plan: ['coal', 'sweep', 'rain'], grow: 8000, seeds: 5, spread: 950, pSpread: 0.36, maxNew: 5, thick: 0.25, first: 4 },
  3: { atk: 2100, plan: ['coal', 'rain', 'sweep', 'coal', 'rain'], grow: 7200, seeds: 6, spread: 850, pSpread: 0.4, maxNew: 6, thick: 0.4, first: 5 }
};
const SAY = ['Ten percent a year!', 'Grow! Grow! Grow!', 'More, bigger, faster!', 'Parts from everywhere!', 'Mmm, coal!'];
const STONE_LINE = 'In 1987 countries agreed in Montreal to phase out the chemicals that harmed the ozone layer. The ozone layer was gradually restored.';
const STACK_LINE = 'Taller smokestacks did not stop the smoke. They only moved it to other places, like Scandinavia or Canada.';

let ST = null;

const stoneMs = G => (G.teamSize() <= 1 ? 8000 : G.teamSize() === 2 ? 6000 : 4000);
const cellOf = (x, y) => ({ c: clamp(Math.floor(x / CELL_W), 0, COLS - 1), r: clamp(Math.floor((y + 4 - GY0) / CELL_H), 0, ROWS - 1) });
const cellXY = i => ({ x: (i % COLS) * CELL_W + CELL_W / 2, y: GY0 + Math.floor(i / COLS) * CELL_H + CELL_H / 2 });
const mouth = () => ({ x: ST.head.x - HEAD_W / 2 + 30, y: ST.head.y - HEAD_H + 50 });
const TAIL = { x: BODY_PATH[0][0], y: BODY_PATH[0][1] };

// ---------- the team's numbers ----------

const scale = G => G.hpScale();
const teamDmg = (G, i) => (ST.my[i] || 0) + G.theirs('d').reduce((a, v) => a + (+(v && v[i]) || 0), 0);
const left = (G, i) => (ST.segs[i].broken ? 0 : clamp(SHARES[i] - teamDmg(G, i) / scale(G), 0, SHARES[i]));

function hurtSeg(G, i, n) {
  const before = left(G, i);
  if (before <= 0) return;
  ST.my[i] += n;
  G.mine('d', ST.my.slice());
  G.damage(before - left(G, i));
}

function healSeg(G, i, n) {
  const before = left(G, i);
  if (ST.segs[i].broken || before >= SHARES[i]) return;
  ST.my[i] -= n * scale(G);
  G.mine('d', ST.my.slice());
  G.heal(left(G, i) - before);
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
  ST.note = txt(G, W / 2, 104, line, { size: 12, ox: 0.5, wrap: 420, align: 'center', color: '#ffe9a0' }).setDepth(425);
  ST.noteBack = G.add.rectangle(W / 2, 104 + (ST.note.height || 12) / 2, 436, (ST.note.height || 12) + 8, 0x140f26, 0.92).setStrokeStyle(1, 0xffd75e).setDepth(424);
  const n = ST.note, b = ST.noteBack;
  G.time.delayedCall(6500, () => { if (ST && ST.note === n) { n.destroy(); b.destroy(); ST.note = null; } });
}

function fakeShot(G, from, to, then) {
  const s = G.add.rectangle(from.x, from.y - 14, 7, 3, 0xff8a8a).setStrokeStyle(1, 0x2a1420).setDepth(410);
  s.rotation = Math.atan2(to.y - from.y + 14, to.x - from.x);
  sfx.play('select');
  G.tweens.add({ targets: s, x: to.x, y: to.y, duration: 140, onComplete: () => { s.destroy(); then && then(); } });
}

// smoke rising from a factory's stack, into the sky
function smoke(G, x, y, s = 1) {
  if (ST.puffs > 16) return;
  ST.puffs++;
  const p = G.add.image(x, y, 'anim_yd_puff').setDepth(10).setScale(0.35 * s).setAlpha(0.85);
  G.tweens.add({ targets: p, y: y - 26, x: x + 8, scaleX: 0.8 * s, scaleY: 0.8 * s, alpha: 0, duration: 1700, onComplete: () => { p.destroy(); if (ST) ST.puffs--; } });
}

// ---------- the smog grid ----------

function setCell(i, lv) {
  lv = clamp(lv, 0, 2);
  if (ST.grid[i] === lv) return;
  ST.grid[i] = lv;
  const img = ST.cells[i];
  if (!lv) img.setVisible(false);
  else img.setVisible(true).setTexture(lv > 1 ? 'anim_yd_smog1' : 'anim_yd_smog0').setAlpha(lv > 1 ? 0.74 : 0.58);
}

const smogCount = () => ST.grid.reduce((a, v) => a + (v ? 1 : 0), 0);
const smogLoad = () => ST.grid.reduce((a, v) => a + (v > 1 ? 1.5 : v), 0) / (COLS * ROWS);

function clearSmog(G, burstIt) {
  for (let i = 0; i < ST.grid.length; i++) {
    if (ST.grid[i] && burstIt && Math.random() < 0.3) { const p = cellXY(i); burst(G, p.x, p.y, 0x9ef0e8, 3, 16); }
    setCell(i, 0);
  }
}

function spreadStep(G, dt) {
  const p = P[G.phase];
  ST.spreadIn -= dt;
  if (ST.spreadIn > 0) return;
  ST.spreadIn = p.spread;
  if (ST.clean > 0) return;
  const on = [];
  ST.grid.forEach((v, i) => v && on.push(i));
  let made = 0;
  for (let k = on.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [on[k], on[j]] = [on[j], on[k]]; }
  for (const i of on) {
    if (made >= p.maxNew) break;
    if (Math.random() > p.pSpread) continue;
    const c = i % COLS, r = Math.floor(i / COLS);
    const opts = [[c - 1, r], [c + 1, r], [c, r - 1], [c, r + 1]].filter(([a, b]) => a >= 0 && a < COLS && b >= 0 && b < ROWS);
    const [a, b] = opts[Math.floor(Math.random() * opts.length)];
    const j = b * COLS + a;
    if (!ST.grid[j]) { setCell(j, 1); made++; }
    else if (ST.grid[j] === 1 && Math.random() < p.thick) setCell(j, 2);
  }
}

// a puff of its breath flies to a cell and lands as smog
function breathe(G, i, lv = 1, ms = 800) {
  const m = mouth(), to = cellXY(i);
  const img = G.add.image(m.x, m.y, 'anim_yd_puff').setDepth(200).setScale(0.5).setAlpha(0.95);
  ST.flying.push({ img, fx: m.x, fy: m.y, x: to.x, y: to.y, i, lv, t: 0, ms });
}

function flyStep(G, dt) {
  ST.flying = ST.flying.filter(f => {
    f.t += dt;
    const k = Math.min(1, f.t / f.ms);
    f.img.setPosition(f.fx + (f.x - f.fx) * k, f.fy + (f.y - f.fy) * k - Math.sin(k * Math.PI) * 30).setScale(0.5 + k * 0.5);
    if (k < 1) return true;
    f.img.destroy();
    if (ST.clean <= 0 || ST.demo) setCell(f.i, Math.max(ST.grid[f.i], f.lv));
    return false;
  });
}

// a growth spurt: a fan of smog puffs from its mouth, landing around your hero
function growth(G, n) {
  const h = G.hero, at = cellOf(h.x, h.y), m = cellOf(mouth().x, 170);
  sfx.play('whoosh');
  tag(G, clamp(mouth().x, 70, 410), mouth().y - 34, SAY[ST.sayN++ % SAY.length], '#ffe680', 1400);
  for (let k = 0; k < n; k++) {
    const near = k < n - 1 ? at : m;
    const c = clamp(near.c + Math.round((Math.random() - 0.5) * 6), 0, COLS - 1);
    const r = clamp(near.r + Math.round((Math.random() - 0.5) * 3), 0, ROWS - 1);
    breathe(G, r * COLS + c, G.phase === 3 && Math.random() < 0.4 ? 2 : 1, 700 + k * 90);
  }
}

function growthStep(G, dt) {
  ST.growIn -= dt;
  if (ST.growIn > 0) return;
  const p = P[G.phase];
  ST.growIn = p.grow;
  if (ST.clean > 0) { tag(G, clamp(mouth().x, 70, 410), mouth().y - 34, 'Hey! I cannot breathe smog!', '#9ef0e8', 1400); return; }
  growth(G, p.seeds);
}

// The dragon feeds on its growth: with much of the quay in smog it heals.
function healStep(G, dt) {
  if (ST.clean > 0) return;
  const f = smogLoad();
  if (f < 0.2) return;
  const rate = (f - 0.2) * 5 / G.teamSize(), alive = ST.segs.filter(s => !s.broken);
  alive.forEach(s => healSeg(G, s.i, rate * dt / 1000 / alive.length));
  ST.healFx -= dt;
  if (ST.healFx <= 0 && alive.length) {
    ST.healFx = 1400;
    const s = alive[Math.floor(Math.random() * alive.length)];
    floatText(G, s.x, s.y - 34, '+', '#8ade6a');
  }
}

// ---------- coughing in smog ----------

function coughStep(G, dt) {
  const h = G.hero;
  if (G.down) { ST.cough = 0; return; }
  const { c, r } = cellOf(h.x, h.y), lv = ST.grid[r * COLS + c];
  if (lv) {
    ST.cough += dt * (lv > 1 ? 1.6 : 1);
    if (ST.cough >= 2600) { ST.cough = 0; if (G.safeFor <= 0) floatText(G, h.x, h.y - 40, 'Cough!', '#e6d670'); G.hurt(); }
  } else ST.cough = Math.max(0, ST.cough - dt * 1.5);
}

// ---------- stacks and stones ----------

function pullStack(G, k, mine) {
  const s = ST.stacks[k], zone = k === 0 ? 0 : 2;
  s.cool = STACK_COOL; s.tall = 1800;
  ST.pulls = (ST.pulls || 0) + 1;
  s.img.setTexture('anim_yd_stack1');
  if (mine) { ST.mySp[k]++; G.mine('sp', ST.mySp.slice()); }
  sfx.play('boom');
  burst(G, s.x + 6, s.y - 70, 0xc4ae48, 14, 30);
  // its zone's smog is blown away... into the middle, thicker
  let moved = 0;
  ST.grid.forEach((v, i) => { if (v && ZONE(i % COLS) === zone) { moved += v; setCell(i, 0); } });
  const mid = [];
  for (let i = 0; i < ST.grid.length; i++) if (ZONE(i % COLS) === 1) mid.push(i);
  mid.sort(() => Math.random() - 0.5);
  for (const i of mid) { if (moved <= 0) break; if (ST.grid[i] < 2) { const add = Math.min(moved, 2 - ST.grid[i]); setCell(i, ST.grid[i] + add); moved -= add; } }
  if (!ST.demo) {
    tag(G, 240, 150, 'The smog just moved next door!', '#e6d670', 1800);
    if (!ST.saidStack) { ST.saidStack = true; say(G, STACK_LINE); }
  }
}

function lightStone(G, k, mine) {
  const s = ST.stones[k];
  if (ST.clean > 0 && !ST.demo) return;
  const was = s.left > 0;
  s.left = ST.demo ? 8000 : stoneMs(G);
  s.img.setTexture('anim_yd_stone1');
  if (mine) { ST.mySl[k]++; G.mine('sl', ST.mySl.slice()); }
  if (!was) { sfx.play('ok'); burst(G, s.x, s.y - 16, 0x7affd8, 8, 18); }
  if (mine && !ST.saidStone && !ST.demo) { ST.saidStone = true; say(G, STONE_LINE); }
  if (ST.stones.every(t => t.left > 0)) agree(G);
}

function agree(G) {
  ST.agrees = (ST.agrees || 0) + 1;
  ST.clean = CLEAN_MS;
  ST.stones.forEach(s => { s.left = 0; });
  clearSmog(G, true);
  ST.flying.forEach(f => f.img.destroy()); ST.flying = [];
  sfx.play('heal');
  G.cameras.main.flash(300, 160, 255, 230);
  if (!ST.demo) floatText(G, 240, 150, 'Agreed! The smog clears everywhere.', '#9ef0e8');
}

function propStep(G, dt) {
  const h = G.hero;
  ST.clean = Math.max(0, ST.clean - dt);
  ST.stacks.forEach((s, k) => {
    s.cool -= dt; s.tall -= dt;
    if (s.tall <= 0 && s.img.texture.key !== 'anim_yd_stack0') s.img.setTexture('anim_yd_stack0');
    const on = !G.down && Math.abs(h.x - s.x) < 18 && Math.abs(h.y - (s.y + 4)) < 14;
    if (on && !s.on && s.cool <= 0) pullStack(G, k, true);
    s.on = on;
  });
  ST.stones.forEach((s, k) => {
    if (s.left > 0) { s.left -= dt; if (s.left <= 0) { s.img.setTexture('anim_yd_stone0'); if (!ST.demo) tag(G, s.x, s.y - 44, 'It went dark.', '#9aa2b8', 900); } }
    if (ST.clean > 0) s.img.setTexture('anim_yd_stone1');
    else if (s.left <= 0 && s.img.texture.key !== 'anim_yd_stone0') s.img.setTexture('anim_yd_stone0');
    const on = !G.down && Math.abs(h.x - s.x) < 16 && Math.abs(h.y - (s.y + 6)) < 12;
    if (on && !s.on && ST.clean <= 0) lightStone(G, k, true);
    s.on = on;
  });
  // what the others did on their computers happens here too
  const sum = (key, k) => G.theirs(key).reduce((a, v) => a + (+(v && v[k]) || 0), 0);
  for (let k = 0; k < 3; k++) { const n = sum('sl', k); if (n > ST.peerSl[k]) lightStone(G, k, false); ST.peerSl[k] = n; }
  for (let k = 0; k < 2; k++) { const n = sum('sp', k); if (n > ST.peerSp[k]) pullStack(G, k, false); ST.peerSp[k] = n; }
}

// ---------- its attacks ----------

// three lumps of coal spat at you, one after another
function coal(G) {
  const from = mouth();
  for (let i = 0; i < 3; i++) ST.aims.push({ x: G.hero.x, y: G.hero.y - 10, from, left: 520 + i * 240, fire() {
    const a = Math.atan2(this.y - from.y, this.x - from.x);
    const img = G.add.image(from.x, from.y, 'anim_yd_coal').setDepth(400);
    ST.shots.push({ img, x: from.x, y: from.y, vx: Math.cos(a) * 155, vy: Math.sin(a) * 155, r: 5 });
    sfx.play('select');
  } });
}

// containers dropped from the cranes around you
function rain(G) {
  const h = G.hero, n = G.phase === 3 ? 4 : 3;
  for (let i = 0; i < n; i++) {
    const x = clamp(h.x + (i - (n - 1) / 2) * 42 + (Math.random() - 0.5) * 14, 24, W - 24), y = clamp(h.y + (Math.random() - 0.5) * 34, FLOOR_TOP + 12, 250);
    ST.rain.push({ x, y, left: 950 + i * 160, fall: 280, img: null });
  }
  sfx.play('alert');
}

// its propeller tail kicks a wave over the top of the quay
function sweep(G) {
  if (ST.wave) return coal(G);
  ST.wave = { left: 1300, x: -30, img: null, hit: false };
  burst(G, TAIL.x, TAIL.y, 0xdfeeff, 14, 26);
  sfx.play('alert');
}
const WAVE_Y = 196;   // the wave covers the quay above this line

const ATK = { coal, rain, sweep };

function attackStep(G, dt) {
  const p = P[G.phase];
  ST.atkIn -= dt;
  if (ST.atkIn > 0) return;
  ST.atkIn = p.atk;
  ATK[p.plan[ST.atkN++ % p.plan.length]](G);
}

function hazardStep(G, dt) {
  const h = G.hero;
  ST.aims = ST.aims.filter(a => { a.left -= dt; if (a.left > 0) return true; a.fire(); return false; });
  ST.shots = ST.shots.filter(s => {
    s.x += s.vx * dt / 1000; s.y += s.vy * dt / 1000;
    s.img.setPosition(s.x, s.y); s.img.rotation += 6 * dt / 1000;
    let gone = s.x < -10 || s.x > W + 10 || s.y > H + 10;
    if (!gone && !G.down && Math.hypot(h.x - s.x, h.y - 10 - s.y) < s.r + 3) { G.hurt(); burst(G, s.x, s.y, 0xff7a28, 6, 14); gone = true; }
    if (gone) s.img.destroy();
    return !gone;
  });
  ST.rain = ST.rain.filter(r => {
    if (r.left > 0) { r.left -= dt; return true; }
    if (!r.img) { r.img = G.add.image(r.x, r.y - 100, 'anim_yd_drop').setOrigin(0.5, 1).setDepth(400).setTexture('anim_yd_drop'); sfx.play('whoosh'); }
    r.fall -= dt;
    const k = 1 - Math.max(0, r.fall) / 280;
    r.img.setPosition(r.x, r.y + 6 - 100 * (1 - k * k));
    if (r.fall > 0) return true;
    burst(G, r.x, r.y, 0xc8d4f4, 10, 22);
    sfx.play('crack');
    G.cameras.main.shake(90, 0.004);
    if (!G.down && Math.hypot(h.x - r.x, (h.y - r.y) * 1.7) < 17) G.hurt();
    const img = r.img;
    G.tweens.add({ targets: img, alpha: 0, delay: 250, duration: 350, onComplete: () => img.destroy() });
    return false;
  });
  const w = ST.wave;
  if (w) {
    if (w.left > 0) {
      w.left -= dt;
      if (w.left <= 0) { w.img = G.add.image(w.x, WAVE_Y + 2, 'anim_yd_wave').setOrigin(0.5, 1).setDepth(WAVE_Y + 2).setScale(1, 1.15); sfx.play('whoosh'); }
    } else {
      w.x += 380 * dt / 1000;
      w.img.setPosition(w.x, WAVE_Y + 2);
      if (Math.random() < 0.5) burst(G, w.x - 14, WAVE_Y - 30 + Math.random() * 30, 0xdfeeff, 2, 12);
      if (!w.hit && !G.down && h.y < WAVE_Y + 2 && Math.abs(h.x - w.x) < 20) { w.hit = true; G.hurt(); }
      if (w.x > W + 30) { w.img.destroy(); ST.wave = null; }
    }
  }
}

// ---------- the boss itself ----------

function bodyStep(G, dt) {
  const hd = ST.head;
  if (!ST.moving) hd.setPosition(ST.dock, EDGE_Y + 1 + Math.sin(ST.t / 520) * 1.2);
  ST.segs.forEach(s => {
    if (s.broken) return;
    s.smokeIn -= dt;
    if (s.smokeIn <= 0) { s.smokeIn = 700 + Math.random() * 300; smoke(G, s.x + 13, s.y - 34, ST.clean > 0 ? 0.6 : 1); }
  });
  // its crown stack smokes too
  ST.crownIn -= dt;
  if (ST.crownIn <= 0) { ST.crownIn = 900; smoke(G, hd.x + 4, hd.y - HEAD_H + 2, 0.8); }
}

function breakStep(G) {
  ST.segs.forEach(s => {
    if (s.broken || left(G, s.i) > 0) return;
    s.broken = true;
    s.img.setTexture('anim_yd_seg1');
    burst(G, s.x, s.y - 16, 0xffb040, 18, 36); burst(G, s.x, s.y - 16, 0x5a5860, 10, 26);
    sfx.play('boom');
    G.cameras.main.shake(260, 0.008);
    if (ST.segs.some(t => !t.broken)) floatText(G, s.x, s.y + 30, 'A factory segment breaks!', '#ffd75e');
  });
}

// ---------- what you see ----------

function aimOf(G, from) {
  const o = { x: from.x, y: from.y - 14 };
  const best = dragon.targets(G).map(t => ({ t, d: Math.hypot(t.x - o.x, t.y - o.y) })).filter(c => c.d <= 130).sort((a, b) => (b.t.open - a.t.open) || a.d - b.d)[0];
  return best ? best.t : null;
}

function drawFx(G) {
  const fx = ST.fx, ui = ST.ui, h = G.hero;
  fx.clear(); ui.clear();
  const blink = k => (Math.floor(ST.t / k) % 2 ? 0.55 : 1);
  // the wave's band over the top of the quay
  const w = ST.wave;
  if (w && w.left > 0) {
    const on = blink(100);
    fx.fillStyle(0xff4a3a, on * 0.22).fillRect(0, FLOOR_TOP + 2, W, WAVE_Y - FLOOR_TOP - 2);
    for (let x = 0; x < W; x += 10) fx.fillStyle(0xff6a50, on).fillRect(x, WAVE_Y, 6, 1);
  }
  // falling containers: a ring where each lands
  ST.rain.forEach(r => {
    const on = r.img ? 1 : blink(90);
    fx.lineStyle(2, 0xff4a3a, on).strokeEllipse(r.x, r.y, 34, 12);
    fx.lineStyle(1, 0xff4a3a, on).strokeEllipse(r.x, r.y, 14, 5);
  });
  // coal aim lines
  ST.aims.forEach(a => { const on = blink(90); ui.lineStyle(1, 0xff7a28, on * 0.8).lineBetween(a.from.x, a.from.y, a.x, a.y); ui.lineStyle(1, 0xff7a28, on).strokeRect(a.x - 4, a.y - 4, 8, 8); });
  // coal glows as it flies
  ST.shots.forEach(s => fx.fillStyle(0xff7a28, 0.25).fillCircle(s.x, s.y, 7));
  // lit stones: a glow and a timer ring under each
  ST.stones.forEach(s => {
    const lit = s.left > 0 || ST.clean > 0;
    if (lit) { fx.fillStyle(0x7affd8, 0.12 + Math.sin(ST.t / 150) * 0.04).fillEllipse(s.x, s.y - 14, 46, 36); fx.fillStyle(0x7affd8, 0.1).fillEllipse(s.x, s.y + 2, 40, 10); }
    if (s.left > 0) {
      const k = s.left / (ST.demo ? 8000 : stoneMs(G));
      ui.fillStyle(0x140f26, 0.9).fillRect(s.x - 15, s.y + 3, 30, 5);
      ui.fillStyle(s.left < 1500 ? 0xff5a3a : 0x7affd8, 1).fillRect(s.x - 14, s.y + 4, Math.round(28 * clamp(k, 0, 1)), 3);
    } else if (ST.clean <= 0 && !G.frozen) {
      ui.lineStyle(1, 0x9ef0e8, blink(500) * 0.7).strokeEllipse(s.x, s.y + 2, 30, 9);
    }
  });
  // the stacks: cooling down
  ST.stacks.forEach(s => {
    if (s.cool <= 0) return;
    const k = s.cool / STACK_COOL;
    ui.fillStyle(0x140f26, 0.9).fillRect(s.x - 13, s.y + 3, 26, 4);
    ui.fillStyle(0x9a8a34, 1).fillRect(s.x - 12, s.y + 4, Math.round(24 * k), 2);
  });
  // each segment's own health, under it
  ST.segs.forEach(s => {
    if (s.broken) return;
    const k = left(G, s.i) / SHARES[s.i], x = s.x - 14, y = s.y + 2;
    ui.fillStyle(0x140f26, 1).fillRect(x - 1, y - 1, 30, 5);
    ui.fillStyle(0xe0503c, 1).fillRect(x, y, Math.round(28 * k), 3);
    ui.fillStyle(0xffffff, 0.35).fillRect(x, y, Math.round(28 * k), 1);
  });
  // your cough: a yellow bar over your head while you breathe smog
  if (ST.cough > 200 && !G.down) {
    ui.fillStyle(0x140f26, 0.9).fillRect(h.x - 12, h.y - 44, 24, 5);
    ui.fillStyle(0xe6d670, 1).fillRect(h.x - 11, h.y - 43, Math.round(22 * Math.min(1, ST.cough / 2600)), 3);
  }
  // a little bracket on what FIRE would hit
  if (!G.frozen && !G.down && !G.over) {
    const t = aimOf(G, h);
    if (t) {
      const x = Math.round(t.x), y = Math.round(t.y), r = 12;
      ui.fillStyle(0xffffff, 0.95);
      for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { ui.fillRect(x + sx * r - (sx > 0 ? 3 : 0), y + sy * r, 4, 1); ui.fillRect(x + sx * r, y + sy * r - (sy > 0 ? 3 : 0), 1, 4); }
    }
  }
  // clean air: how long it lasts
  const show = ST.clean > 0 && !ST.demo;
  ST.cleanTag.setVisible(show);
  if (show) ST.cleanTag.setText('Clean air: ' + Math.ceil(ST.clean / 1000));
  // the smog breathes a little
  const a = Math.sin(ST.t / 400) * 0.05;
  for (let i = 0; i < ST.grid.length; i++) if (ST.grid[i]) ST.cells[i].setAlpha((ST.grid[i] > 1 ? 0.74 : 0.58) + a * ((i % 3) - 1));
}

// ---------- phases ----------

function clearPhase(G) {
  ST.shots.forEach(s => s.img.destroy());
  ST.rain.forEach(r => r.img && r.img.destroy());
  ST.flying.forEach(f => f.img.destroy());
  if (ST.wave && ST.wave.img) ST.wave.img.destroy();
  ST.tags.forEach(t => t.destroy());
  ST.shots = []; ST.rain = []; ST.flying = []; ST.aims = []; ST.tags = []; ST.wave = null;
  clearSmog(G, false);
  G.clearShells();
  ST.fx.clear(); ST.ui.clear();
}

function startPhase(G, n) {
  const p = P[n];
  ST.phase = n; ST.t = 0;
  ST.my = [0, 0, 0]; ST.mySl = [0, 0, 0]; ST.mySp = [0, 0]; ST.peerSl = [0, 0, 0]; ST.peerSp = [0, 0];
  ST.atkIn = 2600; ST.atkN = 0; ST.growIn = 4500; ST.spreadIn = p.spread; ST.healFx = 0; ST.crownIn = 0;
  ST.clean = 0; ST.cough = 0;
  ST.dock = DOCKS[n - 1]; ST.moving = false;
  ST.head.setPosition(ST.dock, EDGE_Y + 1).setAlpha(1);
  ST.segs.forEach(s => { s.broken = false; s.img.setTexture('anim_yd_seg0'); s.smokeIn = Math.random() * 600; });
  ST.stacks.forEach(s => { s.cool = 0; s.tall = 0; s.on = false; s.img.setTexture('anim_yd_stack0'); });
  ST.stones.forEach(s => { s.left = 0; s.on = false; s.img.setTexture('anim_yd_stone0'); });
  // a little smog under its mouth to start
  const m = cellOf(mouth().x, 170);
  for (let k = 0; k < p.first; k++) setCell(clamp(m.r + (k % 2), 0, ROWS - 1) * COLS + clamp(m.c + Math.floor(k / 2) - 1 + (k % 2), 0, COLS - 1), 1);
}

// the head dives and comes up at its new dock
function moveHead(G, to) {
  const hd = ST.head;
  ST.moving = true;
  burst(G, hd.x, EDGE_Y - 10, 0xdfeeff, 14, 30);
  G.tweens.add({ targets: hd, y: EDGE_Y + 60, alpha: 0, duration: 600, onComplete: () => {
    hd.setPosition(to, EDGE_Y + 60);
    G.tweens.add({ targets: hd, y: EDGE_Y + 1, alpha: 1, duration: 700, onComplete: () => { ST.moving = false; ST.dock = to; burst(G, to, EDGE_Y - 10, 0xdfeeff, 14, 30); } });
  } });
}

// ---------- the demos: each phase shows its trick, with no fighting ----------

function demoScript(G, n) {
  const h = G.hero, S = ST.stones, seg = ST.segs;
  if (n === 1) {
    return [
      [100, () => floatText(G, 240, 120, 'After World War II, trade surged', '#ffd75e')],
      [1300, () => floatText(G, 240, 196, 'Three causes: new world bodies like the World Bank, new technology like jets and satellites, and more countries joining in.', '#e8dcb8')],
      [4600, () => { floatText(G, 300, 120, 'China\'s output grew 10 percent a year. Its cities were choked with smog.', '#ffe680'); growth(G, 5); }],
      [6800, () => floatText(G, 240, 210, 'Smog spreads cell by cell. Standing in it makes you cough.', '#e6d670')],
      [8400, () => { floatText(G, 240, 120, 'Break the three factories on its back.', '#ffd75e'); fakeShot(G, h, { x: seg[2].x, y: seg[2].y - 12 }, () => burst(G, seg[2].x, seg[2].y - 12, 0xffd75e, 10, 20)); }],
      [10200, () => { floatText(G, 240, 196, 'Light all three stones in time and the smog clears everywhere.', '#9ef0e8'); lightStone(G, 0, false); }],
      [10800, () => lightStone(G, 2, false)],
      [11400, () => lightStone(G, 1, false)],
      [12600, () => floatText(G, 240, 196, 'The tall smokestacks only push your smog next door.', '#e6d670')],
      [14400, null]
    ];
  }
  if (n === 2) {
    return [
      [100, () => floatText(G, 240, 120, 'Cheaper wages', '#ffd75e')],
      [500, () => moveHead(G, DOCKS[1])],
      [1300, () => floatText(G, 240, 196, 'Firms moved factories to where wages were lower, like from Mexico to China or Vietnam. The head moves to a new dock.', '#e8dcb8')],
      [4600, () => { ST.wave = null; sweep(G); floatText(G, 240, 220, 'Its tail kicks a wave over the top of the quay. Step back from the edge!', '#dfeeff'); }],
      [8000, null]
    ];
  }
  return [
    [100, () => floatText(G, 240, 120, 'The Yellow Dragon', '#ffd75e')],
    [500, () => moveHead(G, DOCKS[2])],
    [1300, () => floatText(G, 240, 196, 'Chinese cities were choked with industrial gases called the Yellow Dragon. Its smog comes thicker now.', '#ffe680')],
    [3000, () => growth(G, 6)],
    [6400, null]
  ];
}

// ---------- the exported fight ----------

export const dragon = {
  name: 'The Yellow Dragon',
  phases: 3,
  home: { x: 240, y: 222 },
  area: { top: FLOOR_TOP + 8, bottom: 252 },
  bossAt: { x: 240, y: 90 },
  teamHp: 0.6,
  winTitle: 'THE SKY CLEARS',
  recap: 'After World War II new institutions, new technology and more countries joining in made trade surge. China\'s output grew 10 percent a year, and growth brought new wealth to many people. But pollution crosses borders. Taller smokestacks only moved the smoke to places like Scandinavia and Canada. When countries agreed, as in Montreal in 1987, the ozone layer was gradually restored. Moving it never worked. Agreeing did.',
  lost: 'The smog took the quay. Light all three stones together to clear it. The tall smokestacks only move it next door.',
  wonLine: time => `The smog cleared: ${time}`,

  paint(G) {
    const A = G.A;
    A.image(A.bake('yd_port', W, H, paintPort));
    const coils = A.image(A.bake('yd_coils', W, H, paintCoils, { outline: true }));
    A.bake('yd_day', W, H, paintDay);
    A.bake('yd_head', HEAD_W, HEAD_H, paintHead, { outline: true });
    A.bake('yd_seg0', SEG_W, SEG_H, paintSegment(false), { outline: true });
    A.bake('yd_seg1', SEG_W, SEG_H, paintSegment(true), { outline: true });
    A.bake('yd_stack0', STACK_W, STACK_H, paintStack(false), { outline: true });
    A.bake('yd_stack1', STACK_W, STACK_H, paintStack(true), { outline: true });
    A.bake('yd_stone0', STONE_W, STONE_H, paintStone(false), { outline: true });
    A.bake('yd_stone1', STONE_W, STONE_H, paintStone(true), { outline: true });
    A.bake('yd_smog0', TILE_W, TILE_H, paintSmog(false));
    A.bake('yd_smog1', TILE_W, TILE_H, paintSmog(true));
    A.bake('yd_drop', CRATE_W, CRATE_H, paintDrop(BOX[1]), { outline: true });
    A.bake('yd_coal', COAL_W, COAL_H, paintCoal, { outline: true });
    A.bake('yd_puff', PUFF_W, PUFF_H, paintPuff);
    A.bake('yd_wave', WAVE_W, WAVE_H, paintWave, { outline: true });
    A.bake('yd_ship', SHIP_W, SHIP_H, paintShip, { outline: true });
    A.bake('yd_foot', 30, 14, paintFoot);
    const segs = SEGMENTS.map((p, i) => {
      const img = G.add.image(p.x, p.y, 'anim_yd_seg0').setOrigin(0.5, 1).setDepth(9);
      return { i, x: p.x, y: p.y, img, broken: false, smokeIn: 0 };
    });
    const head = G.add.image(DOCKS[0], EDGE_Y + 1, 'anim_yd_head').setOrigin(0.5, 1).setDepth(12);
    const cells = Array.from({ length: COLS * ROWS }, (_, i) => G.add.image((i % COLS) * CELL_W - 4, GY0 + Math.floor(i / COLS) * CELL_H - 6, (i * 7) % 3 ? 'anim_yd_smog1' : 'anim_yd_smog0').setOrigin(0).setDepth(140).setVisible(false));
    const stacks = STACKS.map(p => {
      G.add.ellipse(p.x + 2, p.y - 2, 30, 8, 0x06060e, 0.45).setDepth(p.y - 1);
      return { x: p.x, y: p.y, img: G.add.image(p.x, p.y, 'anim_yd_stack0').setOrigin(0.5, 1).setDepth(p.y), cool: 0, tall: 0, on: false };
    });
    const stones = STONES.map(p => {
      G.add.ellipse(p.x, p.y - 2, 26, 8, 0x06060e, 0.45).setDepth(p.y - 1);
      return { x: p.x, y: p.y, img: G.add.image(p.x, p.y, 'anim_yd_stone0').setOrigin(0.5, 1).setDepth(p.y), left: 0, on: false };
    });
    const fx = G.add.graphics().setDepth(150), ui = G.add.graphics().setDepth(300);
    const cleanTag = txt(G, 64, 30, '', { size: 12, ox: 0.5, oy: 0.5, color: '#9ef0e8' }).setDepth(423).setStroke('#140f26', 3).setVisible(false);
    this.view = { coils, segs, head, cells, stacks, stones, fx, ui, cleanTag };
    ST = { ...this.view, phase: 1, t: 0, puffs: 0, grid: new Array(COLS * ROWS).fill(0), shots: [], rain: [], flying: [], aims: [], tags: [], wave: null, sayN: 0, my: [0, 0, 0] };
    startPhase(G, 1);
  },

  start(G) {
    ST = { ...ST, ...this.view, gone: false, demo: false, t: 0, saidStone: false, saidStack: false };
    const hull = G.hero.list[G.hero.list.length - 1];
    hull.setTexture('anim_yd_foot').setScale(1);
    clearPhase(G);
    startPhase(G, G.phase);
  },

  nextPhase(G) {
    clearPhase(G);
    const from = ST.dock;
    startPhase(G, G.phase);
    // the demo brings the head over from its old dock
    ST.head.setPosition(from, EDGE_Y + 1);
    ST.dock = from;
  },

  demo(G, done) {
    const n = G.phase, steps = demoScript(G, n), end = steps[steps.length - 1][0];
    ST.demo = true;
    let t = 0;
    const ticking = G.time.addEvent({ delay: 30, loop: true, callback: () => {
      t += 30;
      ST.t += 30;
      steps.forEach(([ms, fn]) => { if (fn && t >= ms && t - 30 < ms) fn(); });
      ST.clean = Math.max(0, ST.clean - 30);
      ST.stones.forEach(s => { if (s.left > 0) s.left -= 30; });
      flyStep(G, 30); hazardStep(G, 30); bodyStep(G, 30);
      if (t > 5200 && n === 1) spreadStep(G, 30);
      drawFx(G);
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
    if (!ST || !ST.segs) return [];
    return ST.segs.filter(s => !s.broken).map(s => ({ x: s.x, y: s.y - 12, seg: s.i, open: true }));
  },

  hit(G, t) {
    const s = ST.segs[t.seg];
    if (!s || s.broken) return;
    hurtSeg(G, s.i, HIT);
    burst(G, t.x, t.y, 0xffb040, 8, 18);
    s.img.setTint(0xffffff); G.time.delayedCall(70, () => ST && s.img.clearTint());
    sfx.play('crack');
  },

  progress(G) {
    if (!ST || !ST.my) return null;
    return 100 - ST.segs.reduce((a, s) => a + left(G, s.i), 0);
  },

  update(G, dt) {
    ST.t += dt;
    const ph = G.phase;
    bodyStep(G, dt);
    propStep(G, dt);
    flyStep(G, dt);
    spreadStep(G, dt);
    growthStep(G, dt);
    healStep(G, dt);
    coughStep(G, dt);
    attackStep(G, dt);
    hazardStep(G, dt);
    breakStep(G);
    if (G.phase !== ph || G.over) return;
    // the last segment: make sure the bar reads empty
    if (ST.segs.every(s => s.broken) && G.hp > 0 && !G.team) G.damage(G.hp);
    drawFx(G);
  },

  // The smog clears, the sky goes blue, and the dragon curls up into a quiet cargo ship.
  finale(G, done) {
    ST.gone = true;
    clearPhase(G);
    ST.cleanTag.setVisible(false);
    if (ST.note) { ST.note.destroy(); ST.noteBack.destroy(); ST.note = null; }
    ST.stones.forEach(s => s.img.setTexture('anim_yd_stone1'));
    sfx.play('heal');
    const day = G.add.image(0, 0, 'anim_yd_day').setOrigin(0).setDepth(1).setAlpha(0);
    const ship = G.add.image(240, BODY_WL + 8, 'anim_yd_ship').setOrigin(0.5, 1).setDepth(13).setAlpha(0);
    G.tweens.add({ targets: day, alpha: 1, duration: 1800 });
    G.tweens.add({ targets: [ST.head, ...ST.segs.map(s => s.img)], alpha: 0, y: '+=20', duration: 1200 });
    G.tweens.add({ targets: ship, alpha: 1, delay: 1000, duration: 1200 });
    floatText(G, 240, 196, 'The smog clears. The dragon curls up into a quiet cargo ship.', '#9ef0e8');
    G.time.delayedCall(3800, done);
  }
};

// For the watch page's bots: what they need to read the quay.
export const YD = { COLS, ROWS, GY0, ZONE, HIT, SHARES, WAVE_Y, STONES, STACKS, SEGMENTS, cellOf, cellXY, left, stoneMs, smogCount, smogLoad, mouth, aimOf };

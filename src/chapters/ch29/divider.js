// Chapter 29's boss, the Dividing Line. A glowing line of barbed light coiled
// into a dragon on the mainland shore, with a shore battery on its back. Its
// tail runs out into the strait as the front. It never gives ground, but it
// cares a lot about saving face.
//  The calendar over the water flips every 8 seconds. On firing days the Line
//  shells the strait without stopping. On quiet days it holds fire completely.
//  Carry supply crates from the harbor to the islands on quiet days. A full
//  island turns into a battery that shoots the Line. On firing days hide on an
//  island, or past the red water, and shoot the knots on the front from cover.
//  1 Alternate days: supply Quemoy. Until its battery fires, the Line will not
//    break.
//  2 The front moves: the front lunges toward the harbor, falls back toward the
//    mainland, then settles near where it began. Supply Matsu. Leaflet walls
//    drift across on quiet days and knock crates loose.
//  3 Two days of fire, then one long quiet day: the barrage knocks both
//    batteries out. Resupply both and break the Line.
// Carrying a crate slows you and you cannot shoot, so a team splits into
// carriers and shooters. (Stearns ch29, p.854: in 1955 and 1958 the communists
// bombarded Quemoy and Matsu; China agreed to fire on them only on alternate
// days while U.S. ships supplied them on the off days, salvaging national
// honor; conflict eased into mutual bombardments of propaganda leaflets.
// p.853: the Korean War front moved north and south and stabilized in 1952
// near the original north-south border; armistice in 1953.)
// Design: docs/boss-designs/ch29.md (on the boss-designs branch).
// 1 to 4 players (src/fight/team.js): crates delivered are counted per hero and
// summed for each island, and an island needs two more crates for each extra
// hero. Batteries are shared out so a team's batteries hit as hard as one
// player's. Anyone can pick up a crate at the harbor, so nobody waits.

import { W, H } from '../../config.js';
import { rect, poly, oval, blob, curve, stroke, rnd, wash, cloud, onto, mix } from '../../core/anime.js';
import { burst, floatText, txt } from '../../core/ui.js';
import { sfx } from '../../core/sfx.js';

const AREA = { top: 104, bottom: 250 };
const SHORE = 108;
const DAY_MS = 8000, LONG_MS = 22000, WARN_MS = 2000;
// 0 Quemoy, near the harbor (phase 1). 1 Matsu, near the front (phase 2).
const ISLES = [{ x: 300, y: 222, name: 'QUEMOY' }, { x: 236, y: 146, name: 'MATSU' }];
const SAFE_RX = 30, SAFE_RY = 18;
const HARBOR = { x: 440, y: 180 };
const HARBOR_X = 418;                // past here the Line's guns never reach
const FRONT_START = 172;
// phase 2: where the front goes on each day (lunge, fall back, lunge, settle)
const FRONT_MOVES = [172, 266, 124, 214, 176];
const RANGE = 230;                   // how far past the front the shells land
const CARRY_SPEED = 0.62;
const MUZZLE = { x: 74, y: 50 }, MOUTH = { x: 136, y: 58 };
const LINE_SPOTS = [{ x: 62, y: 120 }, { x: 44, y: 182 }, { x: 88, y: 84 }, { x: 72, y: 228 }, { x: 40, y: 98 }];
const SHOT_DMG = 1;
const BAT_DMG = { 1: 5, 2: 5, 3: 6 }, BAT_MS = 1500;
const SHELL_MS = { 1: 640, 2: 560, 3: 520 }, BARRAGE_MS = 300;
const RED = '#ff3a5a', HOT = '#ffc0cc', DEEPRED = '#7a1028';

// ---------------------------------------------------------------- painting

function paintStrait(c) {
  // a grey, windy morning in the strait: low cloud over a cold, choppy sea
  wash(c, ['#4e5c70', '#5e6c80', '#717f91', '#8794a2', '#9eaab4', '#b4bec4'], 0, 90);
  const r = rnd(4), q = rnd(11);
  // where the sun is, behind the cloud in the east, the overcast is a little paler
  for (let i = 12; i >= 1; i--) { c.globalAlpha = 0.045; oval(c, '#e2e6e4', 410, 66, 24 + i * 12, 8 + i * 4); }
  c.globalAlpha = 1;
  // the cloud deck, combed into streaks by the wind
  for (let y = 22; y < 86; y += 2) for (let x = -40; x < W; x += 22 + q() * 46) {
    if (q() > 0.42) continue;
    const k = y / 86;
    rect(c, q() < 0.55 ? mix('#45526a', '#7c8a98', k) : mix('#6c7a8e', '#c2cace', k), x, y, 26 + q() * 80, 1);
  }
  // heavy low cloud, dark undersides, lit faintly from above
  cloud(c, 336, 42, 1.25, ['#4a566a', '#66748a', '#8e9aaa'], 6);
  cloud(c, 470, 30, 0.9, ['#46536a', '#5e6c84', '#848fa2'], 2);
  cloud(c, 214, 30, 0.9, ['#4a576c', '#5c6a80', '#7a8898'], 9);
  cloud(c, 420, 78, 0.7, ['#7c8a98', '#94a0ac', '#b4bcc2'], 4);
  // the far coast across the strait, flat and hazy at the horizon
  for (let x = 150; x < W; x += 2) { const h = 2 + Math.round(2 * Math.sin(x / 41) + 1.5 * Math.sin(x / 11)); rect(c, '#7e8b97', x, 88 - h, 2, h + 2); }
  // the water: hazy steel near the horizon, cold and dark up close
  wash(c, ['#62778a', '#4c6378', '#3a5268', '#2c4459', '#22394c', '#1a2f40'], 90, H);
  rect(c, '#c4ccd0', 0, 90, W, 1);
  for (let y = 92; y < H; y += 2) {
    const k = (y - 90) / (H - 90);
    // rows of chop: a lit face over a dark trough
    for (let x = (y * 7) % 13 - 13; x < W; x += 10 + r() * (18 + k * 40)) {
      const w = 3 + r() * (6 + k * 16);
      rect(c, mix('#6e8496', '#3e586e', k), x, y, w, 1);
      rect(c, mix('#465c70', '#14283a', k), x + 2, y + 1, w, 1);
    }
  }
  // wind streaks: long pale lanes of foam blown along the water
  for (let i = 0; i < 16; i++) {
    const y = 98 + q() * 168, x = q() * W - 60, len = 60 + q() * 120, k = (y - 90) / (H - 90);
    c.globalAlpha = 0.22 + k * 0.18;
    for (let s = 0; s < len; s += 1) if (q() < 0.8) rect(c, '#9eb2c0', x + s, y + s * 0.07, 1, 1);
  }
  c.globalAlpha = 1;
  // whitecaps, bigger and more of them close up
  for (let i = 0; i < 70; i++) {
    const y = 94 + Math.pow(q(), 0.7) * 172, k = (y - 90) / (H - 90), x = q() * W, w = 2 + Math.round(k * 5 + q() * 3);
    rect(c, '#1a2e40', x, y + 1, w + 2, 1);
    rect(c, k > 0.3 ? '#e6eef0' : '#b8c6ce', x, y, w, 1);
    if (k > 0.45) { rect(c, '#e6eef0', x + 1, y - 1, Math.max(1, w - 3), 1); rect(c, '#9cb0bc', x + w, y + 1, 2, 1); }
  }
  paintMainland(c);
  paintHarbor(c);
}

// The mainland: dark rock cliffs on the left, a concrete gun casemate dug into them.
function paintMainland(c) {
  const r = rnd(7);
  const ridge = [[0, 40], [30, 34], [62, 44], [96, 56], [124, 74], [138, 90]];
  poly(c, '#5c6874', [...ridge, [0, 90]]);   // the far ridge, greyed by the haze
  stroke(c, '#8a96a0', ridge, 1);
  for (let i = 0; i < 30; i++) { const x = r() * 120, y = 46 + r() * 40; if (y > 40 + x * 0.36) rect(c, '#4e5a66', x, y, 4 + r() * 10, 1); }
  const coast = [];
  for (let y = 84; y <= H; y += 6) coast.push([SHORE - 4 + Math.round(5 * Math.sin(y / 17) + 3 * Math.sin(y / 7)), y]);
  poly(c, '#353d46', [[0, 70], [40, 62], [80, 72], [112, 84], ...coast, [0, H]]);
  poly(c, '#252b32', [[0, 112], [50, 104], [86, 118], ...coast.filter(p => p[1] > 118).map(([x, y]) => [x - 6, y]), [0, H]]);
  stroke(c, '#5e6a74', [[0, 70], [40, 62], [80, 72], [112, 84]], 1);
  // the rock: heaped boulders and buttresses, lit from above, cracked in shadow
  const cx = y => SHORE - 4 + Math.round(5 * Math.sin(y / 17) + 3 * Math.sin(y / 7));
  const rocks = [];
  for (let i = 0; i < 64; i++) { const y = 74 + r() * (H - 64), big = r(); rocks.push([r() * (cx(y) - 4) - 6, y, 5 + big * big * 18, 0.45 + r() * 0.35]); }
  rocks.sort((a, b) => a[1] - b[1]);
  for (const [x, y, rw, flat] of rocks) {
    const k = (y - 76) / (H - 76), rh = rw * flat;
    const pts = [[x - rw, y + rh * 0.6], [x - rw * 0.7, y - rh * 0.5], [x - rw * 0.1, y - rh], [x + rw * 0.8, y - rh * 0.6], [x + rw, y + rh * 0.4], [x + rw * 0.2, y + rh]];
    poly(c, mix('#39424b', '#293037', k), pts);
    poly(c, mix('#4e5963', '#3a434b', k), [[x - rw * 0.7, y - rh * 0.5], [x - rw * 0.1, y - rh], [x + rw * 0.8, y - rh * 0.6], [x + rw * 0.4, y - rh * 0.1], [x - rw * 0.3, y - rh * 0.2]]);
    poly(c, mix('#252b31', '#1a1e23', k), [[x - rw, y + rh * 0.6], [x - rw * 0.7, y - rh * 0.1], [x - rw * 0.4, y + rh * 0.4], [x + rw * 0.2, y + rh]]);
    rect(c, '#12161a', x - rw * 0.6, y + rh * 0.7, rw * 1.2, 1);
  }
  for (let i = 0; i < 18; i++) { const x = 4 + r() * 90, y = 80 + r() * 170; if (x < cx(y) - 10) stroke(c, '#14181c', [[x, y], [x + 3 - r() * 6, y + 6 + r() * 8]], 1); }
  // the east faces catch the grey light off the sea; wet black rock at the waterline
  for (let y = 84; y < H; y++) { const x = cx(y); rect(c, '#55606a', x - 9 + (y % 5 === 0 ? 1 : 0), y, 3, 1); rect(c, '#151c24', x - 2, y, 3, 1); }
  // surf breaking hard along the shore, spray blown off it
  for (let y = 84; y < H; y += 2) {
    const x = cx(y), w = 1 + Math.round(r() * 4);
    rect(c, '#e6eef0', x + 1, y, w, 1);
    if (r() < 0.6) rect(c, '#a8bac6', x + 1 + w, y + 1, 2 + r() * 4, 1);
    if (r() < 0.25) rect(c, '#d2dde2', x + 5 + r() * 8, y, 1 + r() * 2, 1);
  }
  // wiry scrub clinging to the ledges
  for (let i = 0; i < 18; i++) { const x = 6 + r() * 92, y = 66 + r() * 190; oval(c, '#2c3a2e', x, y, 3 + r() * 3, 1.6); rect(c, '#4a5e46', x - 1, y - 1, 2, 1);   // the coastal gun casemate: poured concrete in the cliff, its gun aimed out to sea
  const gx = 52, gy = 86;
  c.globalAlpha = 0.5; poly(c, '#14181c', [[gx - 4, gy + 14], [gx + 40, gy + 14], [gx + 44, gy + 18], [gx - 2, gy + 18]]); c.globalAlpha = 1;
  poly(c, '#6e7376', [[gx, gy], [gx + 34, gy - 2], [gx + 38, gy + 14], [gx - 2, gy + 14]]);
  poly(c, '#959a9a', [[gx, gy], [gx + 34, gy - 2], [gx + 35, gy + 2], [gx + 1, gy + 4]]);
  rect(c, '#4c5256', gx + 30, gy + 2, 7, 12);
  rect(c, '#14181c', gx + 8, gy + 6, 20, 4);
  stroke(c, '#2a3036', [[gx + 20, gy + 8], [gx + 50, gy + 4]], 3, 2);
  stroke(c, '#7a8288', [[gx + 22, gy + 7], [gx + 49, gy + 3]], 1);
  for (let i = 0; i < 6; i++) { oval(c, '#7e7458', gx - 4 + i * 7, gy + 15, 3.6, 2.2); rect(c, '#52492f', gx - 7 + i * 7, gy + 16, 6, 1); }
  // smaller pillboxes lower down the cliffs, slits dark
  for (const [x, y] of [[44, 206], [70, 138]]) {
    poly(c, '#5a6064', [[x, y], [x + 16, y - 1], [x + 18, y + 8], [x - 1, y + 8]]);
    rect(c, '#868c8e', x, y, 16, 1); rect(c, '#101418', x + 4, y + 3, 9, 2);
  }
}
}

// The supply harbor on the right: a concrete pier on piles, a breakwater and a grey freighter.
function paintHarbor(c) {
  // the breakwater along the horizon, with a plain light tower at its end
  poly(c, '#6e7880', [[382, 92], [W, 90], [W, 98], [384, 98]]);
  rect(c, '#a2aaae', 382, 91, W - 382, 1);
  for (let x = 386; x < W; x += 9) rect(c, '#5a646c', x, 93, 1, 5);
  rect(c, '#c4c8c8', 386, 74, 6, 18); rect(c, '#8a9094', 390, 74, 2, 18); rect(c, '#3a4248', 385, 72, 8, 2); rect(c, '#5a646c', 387, 70, 4, 2);
  // the freighter, moored above the pier, and its dark shadow on the water
  const sx = 400, sy = 116;
  c.globalAlpha = 0.45; poly(c, '#0e1c28', [[sx + 4, 150], [sx + 76, 150], [sx + 72, 164], [sx + 12, 164]]); c.globalAlpha = 1;
  for (let y = 151; y < 166; y += 2) { c.globalAlpha = 0.5 - (y - 151) / 32; rect(c, '#122434', sx + 10 + (y % 4), y, 58 - (y - 151), 1); }
  c.globalAlpha = 1;
  poly(c, '#46505a', [[sx, 132], [sx + 76, 132], [sx + 70, 150], [sx + 8, 150]]);
  poly(c, '#606a74', [[sx, 132], [sx + 76, 132], [sx + 74, 137], [sx + 2, 137]]);
  rect(c, '#b4bcc0', sx, 132, 76, 1);
  rect(c, '#22282e', sx + 7, 145, 64, 2);       // the waterline
  rect(c, '#4a2e2a', sx + 8, 147, 62, 3);       // red-oxide bottom paint
  for (let x = sx + 12; x < sx + 34; x += 7) rect(c, '#2a3036', x, 135, 2, 2);
  // the bridge house, white-grey with dark windows
  rect(c, '#c2c6c8', sx + 40, 118, 22, 14); rect(c, '#e0e2e2', sx + 40, 118, 22, 3); rect(c, '#868c92', sx + 58, 118, 4, 14);
  for (let x = sx + 43; x < sx + 58; x += 5) rect(c, '#2a3238', x, 124, 3, 3);
  rect(c, '#5e666c', sx + 64, 112, 6, 20); rect(c, '#22282e', sx + 64, 110, 6, 3);   // the funnel
  // mast and cargo boom
  rect(c, '#2a3036', sx + 50, 104, 2, 14); rect(c, '#2a3036', sx + 30, 110, 2, 22); stroke(c, '#2a3036', [[sx + 31, 110], [sx + 51, 104]], 1);
  stroke(c, '#2a3036', [[sx + 31, 112], [sx + 18, 124]], 1);
  for (let i = 0; i < 3; i++) { rect(c, '#9a6a3a', sx + 10 + i * 9, 126, 8, 6); rect(c, '#d8a868', sx + 10 + i * 9, 126, 8, 1); rect(c, '#5a3a20', sx + 10 + i * 9, 131, 8, 1); }
  // the pier: a grey concrete deck on square piles
  c.globalAlpha = 0.5; rect(c, '#0c1824', 402, 188, W - 402, 16); c.globalAlpha = 1;
  for (const x of [410, 430, 450, 470]) {
    rect(c, '#5c6268', x, 184, 5, 20); rect(c, '#7c8286', x, 184, 1, 20); rect(c, '#2c363e', x, 196, 5, 8);
    rect(c, '#e6eef0', x - 2, 203, 9, 1); rect(c, '#9cb0bc', x + 5, 204, 4, 1);
  }
  poly(c, '#8e9496', [[404, 168], [W, 166], [W, 184], [404, 184]]);
  for (let x = 416; x < W; x += 16) rect(c, '#7a8082', x, 167, 1, 17);
  for (let i = 0; i < 26; i++) rect(c, (i % 2) ? '#82888a' : '#9ca2a2', 406 + (i * 37) % 72, 170 + (i * 13) % 12, 2 + (i % 3), 1);
  rect(c, '#bcc2c2', 404, 166, W - 404, 2);
  rect(c, '#5e6468', 404, 184, W - 404, 4); rect(c, '#3e464c', 404, 188, W - 404, 1);
  // rubber tyre fenders and iron bollards
  for (const x of [418, 446, 474]) { oval(c, '#1c2024', x, 189, 3, 3); oval(c, '#5e6468', x, 189, 1.3, 1.3); }
  for (const x of [412, 470]) { rect(c, '#22282e', x, 162, 4, 5); rect(c, '#5a6268', x, 162, 4, 1); }
}

// The wind, 12 times a second: whitecaps breaking and blowing east, low scud
// racing over the cliffs and the sky.
function paintWind(c, f) {
  const r = rnd(5);
  for (let i = 0; i < 34; i++) {
    const y = 96 + r() * 168, k = (y - 90) / (H - 90), x = (r() * 500 + f * (0.6 + k * 1.2)) % 500 - 10;
    const age = (f + i * 5) % 30;
    if (age > 14 || x < SHORE + 6) continue;
    const w = 2 + Math.round(k * 4) + (age < 5 ? age : age < 10 ? 5 : 14 - age) / 2;
    rect(c, '#e6eef0', x, y, w, 1);
    if (k > 0.35 && age < 9) rect(c, '#b8c8d0', x + w, y + 1, 3, 1);
  }
  const s = rnd(8);
  for (let i = 0; i < 6; i++) {
    const y = 56 + s() * 30, w = 40 + s() * 50, x = (s() * 640 + f * (1.2 + s() * 0.8)) % 640 - 100;
    c.globalAlpha = 0.28; oval(c, '#8e9aa8', x, y, w / 2, 3 + s() * 2);
    c.globalAlpha = 0.22; oval(c, '#b8c0c6', x - 6, y - 2, w / 3, 1.5);
  }
  c.globalAlpha = 1;
}

// The Line: barbed light coiled into a dragon, a shore battery on its back.
const DRAGON_Y = 26;
const COIL = [[108, 244], [84, 250], [50, 246], [24, 228], [18, 202], [32, 182], [62, 174], [90, 166], [104, 148], [98, 128], [72, 118], [42, 118], [22, 104], [20, 84], [34, 68], [58, 60], [86, 58], [104, 56]];
function paintDragon(c) {
  const at = p => [p[0], p[1] - DRAGON_Y];
  const path = curve(COIL.map(at), false, 6);
  // its glow on the cliffs behind it
  c.globalAlpha = 0.16; stroke(c, RED, path, 16); c.globalAlpha = 0.22; stroke(c, '#ff6a7a', path, 10); c.globalAlpha = 1;
  stroke(c, DEEPRED, path, 7);
  stroke(c, RED, path, 5, 4);
  stroke(c, HOT, path.map(([x, y]) => [x - 1, y - 1]), 1);
  // a second wire twisting round the first: barbed wire
  const twist = path.map(([x, y], i) => [x + Math.sin(i * 1.3) * 3, y + Math.cos(i * 1.3) * 3]);
  stroke(c, '#ff8a9a', twist, 1);
  // barbs
  for (let i = 3; i < path.length - 2; i += 3) {
    const [x, y] = path[i], [nx, ny] = path[i + 1], a = Math.atan2(ny - y, nx - x) + Math.PI / 2;
    const ex = Math.cos(a) * 6, ey = Math.sin(a) * 6;
    stroke(c, '#ffe0e6', [[x - ex, y - ey], [x + ex, y + ey]], 1);
    stroke(c, '#ffe0e6', [[x - ey * 0.6, y + ex * 0.6], [x + ey * 0.6, y - ex * 0.6]], 1);
    rect(c, '#ffffff', x - 1, y - 1, 2, 2);
  }
  // the shore battery on its back
  const bx = 46, by = 58 - DRAGON_Y;
  poly(c, '#2a2e40', [[bx - 16, by + 10], [bx - 12, by - 2], [bx + 14, by - 2], [bx + 18, by + 10]]);
  poly(c, '#4a5068', [[bx - 12, by - 2], [bx + 14, by - 2], [bx + 12, by + 3], [bx - 10, by + 3]]);
  rect(c, '#8a92aa', bx - 12, by - 2, 26, 1);
  stroke(c, '#2a2e40', [[bx + 4, by - 2], [MUZZLE.x, MUZZLE.y - DRAGON_Y]], 5, 4);
  stroke(c, '#7a8298', [[bx + 4, by - 4], [MUZZLE.x, MUZZLE.y - DRAGON_Y - 2]], 1);
  rect(c, '#ff5a4a', bx - 8, by + 4, 3, 3); rect(c, '#ff5a4a', bx + 8, by + 4, 3, 3);
  // the head: angular, jaws open with fire in them
  const hx = 112, hy = 50 - DRAGON_Y;
  c.globalAlpha = 0.3; oval(c, '#ffb030', hx + 18, hy + 9, 14, 8); c.globalAlpha = 1;
  poly(c, DEEPRED, [[hx - 12, hy - 4], [hx, hy - 12], [hx + 16, hy - 8], [hx + 30, hy + 2], [hx + 24, hy + 6], [hx + 8, hy + 7], [hx - 6, hy + 12]]);
  poly(c, DEEPRED, [[hx - 4, hy + 12], [hx + 10, hy + 11], [hx + 26, hy + 14], [hx + 20, hy + 18], [hx - 2, hy + 18]]);
  poly(c, '#ffb030', [[hx + 8, hy + 7], [hx + 24, hy + 6], [hx + 26, hy + 13], [hx + 10, hy + 11]]);
  poly(c, '#ffe880', [[hx + 12, hy + 8], [hx + 22, hy + 8], [hx + 22, hy + 11], [hx + 13, hy + 10]]);
  onto(c, () => {
    poly(c, RED, [[hx - 12, hy - 4], [hx, hy - 12], [hx + 16, hy - 8], [hx + 30, hy + 2], [hx + 14, hy - 2], [hx - 4, hy + 2]]);
    stroke(c, HOT, [[hx - 2, hy - 10], [hx + 16, hy - 7], [hx + 28, hy + 1]], 1);
    stroke(c, RED, [[hx - 2, hy + 13], [hx + 24, hy + 15]], 1);
  });
  for (const [x, y, s] of [[hx + 22, hy + 6, 1], [hx + 16, hy + 6, 1], [hx + 18, hy + 12, -1], [hx + 12, hy + 11, -1]]) rect(c, '#fff4e0', x, y - (s < 0 ? 2 : 0), 1, 2);
  // the eye and horns of wire
  oval(c, '#ffe880', hx + 6, hy - 4, 3, 2); rect(c, '#ffffff', hx + 6, hy - 5, 1, 1);
  stroke(c, RED, [[hx - 4, hy - 9], [hx - 18, hy - 20], [hx - 26, hy - 18]], 2, 1);
  stroke(c, RED, [[hx - 10, hy - 4], [hx - 24, hy - 10], [hx - 30, hy - 6]], 2, 1);
  for (const [x, y] of [[hx - 16, hy - 18], [hx - 22, hy - 9]]) { rect(c, '#ffe0e6', x - 2, y, 5, 1); rect(c, '#ffe0e6', x, y - 2, 1, 5); }
  for (let k = 0; k < 4; k++) poly(c, RED, [[hx - 2 + k * 6, hy - 10 + k], [hx + 1 + k * 6, hy - 15 + k], [hx + 4 + k * 6, hy - 9 + k]]);
}

// An island: a crag of grey rock with scrub and a sandbag position, a shingle
// beach and surf all round it.
function paintIsle(c) {
  c.globalAlpha = 0.55; oval(c, '#0a1824', 41, 35, 36, 8); c.globalAlpha = 1;
  // surf round the base, spray on the windward side
  for (let k = 0; k < 3; k++) stroke(c, k === 0 ? '#e6eef0' : k === 1 ? '#a8bac6' : '#5a7286', curve([[3 + k * 2, 29 + k], [18, 36 + k], [38, 38 + k], [58, 36 + k], [73 - k * 2, 29 + k]], false, 6), 1);
  for (const [x, y] of [[4, 26], [2, 30], [72, 26], [74, 31], [10, 34]]) rect(c, '#e6eef0', x, y, 2, 1);
  // the shingle beach
  oval(c, '#4a4c4a', 38, 29, 33, 8);
  oval(c, '#8a8676', 38, 27, 31, 7);
  oval(c, '#aaa592', 40, 26, 24, 4);
  // the crag
  const crag = [[9, 28], [12, 19], [19, 15], [23, 9], [31, 6], [37, 2], [45, 5], [51, 3], [59, 11], [65, 18], [68, 28], [40, 30]];
  poly(c, '#565c62', crag);
  onto(c, () => {
    poly(c, '#848a8e', [[37, 2], [45, 5], [51, 3], [59, 11], [56, 14], [46, 10], [38, 8]]);
    poly(c, '#6e7478', [[59, 11], [65, 18], [68, 28], [60, 26], [56, 14]]);
    poly(c, '#33383e', [[9, 28], [12, 19], [19, 15], [26, 22], [24, 30]]);
    for (const [x, y, w] of [[18, 22, 7], [34, 18, 8], [48, 20, 7], [28, 25, 6]]) { rect(c, '#2a2e34', x, y, w, 1); rect(c, '#7a8084', x, y - 1, w - 2, 1); }
    rect(c, '#9ea4a6', 38, 2, 5, 1); rect(c, '#9ea4a6', 51, 3, 4, 1);
  });
  // scrub on the ledges
  for (const [x, y, s] of [[20, 16, 5], [58, 17, 5], [14, 24, 3.5], [30, 22, 4], [62, 24, 3.5]]) { oval(c, '#22322a', x, y + 1, s, s * 0.6); oval(c, '#3c5440', x - 1, y, s * 0.75, s * 0.45); rect(c, '#62785a', x - 2, y - 2, 2, 1); }
  // the sandbag position on top, a dark firing slit facing the mainland
  for (let i = 0; i < 6; i++) { oval(c, '#b0a47e', 29 + i * 4, 12, 2.6, 1.9); rect(c, '#6e6446', 27 + i * 4, 13, 4, 1); }
  for (let i = 0; i < 4; i++) { oval(c, '#c4b892', 31 + i * 4, 9, 2.6, 1.8); rect(c, '#7a7050', 29 + i * 4, 10, 4, 1); }
  rect(c, '#14181c', 31, 11, 5, 1);
}

// A battery on an island: sandbags and a gun aimed at the mainland. off: knocked out.
const paintGun = off => c => {
  for (let i = 0; i < 5; i++) { oval(c, off ? '#5a5244' : '#b8a678', 5 + i * 5, 15, 3.4, 2.6); rect(c, off ? '#3a3428' : '#7a6a48', 3 + i * 5, 17, 5, 1); }
  if (off) {
    stroke(c, '#3a3a44', [[16, 12], [6, 15]], 3);
    for (const [x, y] of [[12, 6], [16, 3], [20, 7]]) oval(c, '#4a4450', x, y, 3, 2);
    return;
  }
  c.globalAlpha = 0.35; oval(c, '#8af0ff', 4, 4, 4, 4); c.globalAlpha = 1;
  oval(c, '#4a6a8a', 16, 11, 7, 4.5); oval(c, '#7a9ac0', 15, 10, 5, 2.5);
  stroke(c, '#3a4a6a', [[15, 10], [3, 3]], 4, 3);
  stroke(c, '#d8ecff', [[15, 8], [4, 2]], 1);
  oval(c, '#8af0ff', 3, 3, 2.4, 2.4); rect(c, '#ffffff', 2, 2, 1, 1);
  rect(c, '#2a3048', 24, 0, 1, 10); poly(c, '#8af0ff', [[25, 0], [29, 2], [25, 4]]);
};

const paintCrate = c => {
  rect(c, '#5a3012', 0, 1, 14, 11);
  rect(c, '#d08a3a', 1, 2, 12, 9);
  rect(c, '#f0b050', 1, 2, 12, 2);
  rect(c, '#ffe090', 1, 5, 12, 1); rect(c, '#ffe090', 6, 2, 2, 9);
  rect(c, '#8a4a1a', 1, 10, 12, 1);
  rect(c, '#fff4d0', 2, 2, 2, 1);
};

const paintSmallCrate = c => {
  rect(c, '#5a3012', 0, 0, 8, 7); rect(c, '#d08a3a', 1, 1, 6, 5); rect(c, '#ffe090', 1, 3, 6, 1); rect(c, '#ffe090', 3, 1, 2, 5);
};

function paintStack(c) {
  c.globalAlpha = 0.4; oval(c, '#120818', 17, 26, 16, 3); c.globalAlpha = 1;
  const box = (x, y) => { c.save(); c.translate(x, y); paintCrate(c); c.restore(); };
  box(2, 14); box(17, 14); box(9, 3);
  rect(c, '#e8e4d0', 22, 4, 8, 8); rect(c, '#2a4a8a', 23, 5, 6, 3); rect(c, '#c83a3a', 23, 9, 6, 2);   // a stencilled tag
}

const paintSpark = c => {
  c.globalAlpha = 0.4; oval(c, RED, 6, 6, 6, 6); c.globalAlpha = 1;
  oval(c, '#ff6a3a', 6, 6, 3.6, 3.6); oval(c, '#ffe08a', 5.5, 5.5, 2, 2); rect(c, '#ffffff', 5, 5, 1, 1);
};

const paintBall = c => {
  c.globalAlpha = 0.45; oval(c, '#8af0ff', 5, 5, 5, 5); c.globalAlpha = 1;
  oval(c, '#3ac8e8', 5, 5, 3, 3); oval(c, '#e8ffff', 4.5, 4.5, 1.6, 1.6);
};

const paintBoat = c => {
  poly(c, '#e8dcc0', [[1, 3], [33, 3], [27, 12], [7, 12]]);
  poly(c, '#b8a888', [[6, 9], [28, 9], [27, 12], [7, 12]]);
  rect(c, '#2aa8a0', 2, 4, 30, 2); rect(c, '#fff8e8', 1, 3, 32, 1);
};

// A calendar page. fire: red with a shell burst. quiet: pale with a supply crate.
const paintPage = fire => c => {
  rect(c, '#1a1020', 0, 4, 108, 54);
  rect(c, fire ? '#c8283a' : '#e4f4e8', 1, 5, 106, 52);
  rect(c, fire ? '#e8484e' : '#9ad8b8', 1, 5, 106, 7);
  rect(c, fire ? '#8a1424' : '#a8c8b8', 1, 55, 106, 2);
  poly(c, fire ? '#8a1424' : '#b8d4c4', [[96, 57], [107, 46], [107, 57]]);
  poly(c, fire ? '#f0707a' : '#ffffff', [[96, 57], [107, 46], [97, 47]]);
  for (const x of [18, 88]) { rect(c, '#2a1a2a', x - 3, 0, 6, 9); rect(c, '#c8c0d0', x - 1, 0, 2, 9); }
  const cx = 26, cy = 33;
  if (fire) {
    const pts = [];
    for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, rr = i % 2 ? 9 : 18; pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); }
    poly(c, '#ffb030', pts);
    poly(c, '#ffe060', pts.map(([x, y]) => [cx + (x - cx) * 0.6, cy + (y - cy) * 0.6]));
    oval(c, '#1a1020', cx, cy, 5, 4); rect(c, '#8a8a96', cx - 2, cy - 2, 2, 1);
  } else {
    rect(c, '#3a2010', cx - 13, cy - 10, 26, 21);
    rect(c, '#d08a3a', cx - 12, cy - 9, 24, 19);
    rect(c, '#f0b050', cx - 12, cy - 9, 24, 4);
    rect(c, '#8a4a1a', cx - 12, cy + 1, 24, 2); rect(c, '#8a4a1a', cx - 2, cy - 9, 4, 19);
    rect(c, '#ffe090', cx - 12, cy - 1, 24, 1);
    // a small wave under it: it goes by sea
    stroke(c, '#2a8a9a', [[cx - 14, cy + 15], [cx - 8, cy + 13], [cx - 2, cy + 15], [cx + 4, cy + 13], [cx + 10, cy + 15], [cx + 14, cy + 13]], 2);
  }
};

// ---------------------------------------------------------------- the fight

let ST;

const isQuiet = () => !ST.fire;
const nearIsle = (p, i, k = 1) => { const s = ISLES[i]; return Math.pow((p.x - s.x) / (SAFE_RX * k), 2) + Math.pow((p.y - s.y) / (SAFE_RY * k), 2) < 1; };
const overrun = i => ST.front.x > ISLES[i].x - 14;
const sheltered = p => p.x >= HARBOR_X || [0, 1].some(i => !overrun(i) && nearIsle(p, i));
const edge = () => ST.barrage ? HARBOR_X - 4 : Math.min(HARBOR_X - 4, ST.front.x + RANGE);

// Crates an island needs. Two more for each extra hero, so a team has more to carry.
function need(G, i) {
  const more = G.teamSize() - 1;
  return ST.phase === 3 ? 2 + more : 3 + 2 * more;
}
// Which island takes crates this phase.
const takes = i => ST.phase === 3 ? !ST.bat[i] : ST.phase === 1 ? i === 0 && !ST.bat[0] : i === 1 && !ST.bat[1];
// Crates on an island from the whole team.
const fill = (G, i) => ST.mine[i] + G.theirs('c').reduce((a, list) => a + (+(list && list[i]) || 0), 0);

// The Line will not break to small arms alone: a battery has to fire first.
function floor() {
  if (ST.phase === 1) return ST.bat[0] ? 0 : 55;
  if (ST.phase === 2) return ST.bat[1] ? 0 : 45;
  return ST.bat[0] || ST.bat[1] ? 0 : 50;
}

// Hurt the Line, but never below its floor. true when it took damage.
function hurtLine(G, n) {
  const f = floor();
  if (G.hp <= f + 0.05) return false;
  G.damage(Math.min(n, (G.hp - f) * G.hpScale()));
  return true;
}

// ---------- the calendar ----------

function daySpec(i) {
  if (ST.phase === 3) {
    if (i < 2) return { fire: true, len: DAY_MS };
    if (i === 2) return { fire: false, len: LONG_MS };
    return { fire: (i - 3) % 2 === 0, len: DAY_MS };
  }
  return { fire: i % 2 === 1, len: DAY_MS };
}

function setDay(G, no, fire, len, flip = true) {
  ST.dayNo = no; ST.fire = fire; ST.dayLen = len; ST.dayLeft = len;
  ST.barrage = ST.phase === 3 && fire && ST.dayIdx < 2;
  const cal = ST.cal;
  const apply = () => {
    cal.page.setTexture(fire ? 'anim_dl_page1' : 'anim_dl_page0');
    cal.day.setText('DAY ' + no).setColor(fire ? '#fff4e8' : '#1a4a44');
    cal.word.setText(fire ? 'FIRE' : len > DAY_MS ? 'QUIET+' : 'QUIET').setColor(fire ? '#ffe060' : '#1a7a5a');
  };
  if (!flip) { apply(); return; }
  G.tweens.add({ targets: cal.box, scaleY: 0, duration: 110, onComplete: () => { apply(); G.tweens.add({ targets: cal.box, scaleY: 1, duration: 140, ease: 'Back.easeOut' }); } });
  if (fire) { sfx.play('alert'); G.cameras.main.flash(220, 255, 70, 80); }
  else sfx.play('ok');
}

function nextDay(G) {
  ST.dayIdx++;
  const s = daySpec(ST.dayIdx);
  setDay(G, ST.dayNo + 1, s.fire, s.len);
  if (ST.phase === 2) moveFront(G, FRONT_MOVES[Math.min(ST.dayIdx, FRONT_MOVES.length - 1)]);
  if (ST.phase === 3 && ST.dayIdx === 1) floatText(G, 240, 120, 'It fires again!', '#ff8a7a');
  if (ST.phase === 3 && ST.dayIdx === 2) floatText(G, 240, 120, 'One long quiet day. Push!', '#8ade6a');
  ST.shellIn = 700; ST.sparkIn = 900; ST.wallIn = 1600;
}

function drawCal(G) {
  const cal = ST.cal, k = 1 - ST.dayLeft / ST.dayLen;
  const nextFire = daySpec(ST.dayIdx + 1).fire;
  const warn = ST.dayLeft < WARN_MS && nextFire !== ST.fire;
  cal.box.setAngle(warn ? Math.sin(G.clock / 50) * 3 : 0);
  cal.bar.clear();
  cal.bar.fillStyle(0x140f26, 0.9).fillRect(186, 80, 108, 5);
  cal.bar.fillStyle(ST.fire ? 0xff5a4a : 0x5ade9a, 1).fillRect(187, 81, Math.round(106 * (1 - k)), 3);
  cal.next.setVisible(warn && Math.floor(G.clock / 160) % 2 === 0);
  if (warn && cal.nextKey !== nextFire) { cal.nextKey = nextFire; cal.next.setText(nextFire ? 'NEXT: FIRE!' : 'NEXT: QUIET').setColor(nextFire ? '#ff8a7a' : '#8ade9a'); }
}

// ---------- the front ----------

function moveFront(G, to, ms = 2200) {
  if (Math.abs(to - ST.front.x) < 2) return;
  ST.front.from = ST.front.x; ST.front.to = to; ST.front.t = 0; ST.front.ms = ms;
  sfx.play('whoosh');
  floatText(G, Phaser.Math.Clamp(to, 120, 380), 196, to > ST.front.x ? 'The front lunges!' : 'The front falls back', to > ST.front.x ? '#ff8a7a' : '#8ade6a');
}

function stepFront(dt) {
  const f = ST.front;
  if (f.ms <= 0) return;
  f.t += dt;
  const k = Math.min(1, f.t / f.ms), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
  f.x = f.from + (f.to - f.from) * e;
  if (k >= 1) f.ms = 0;
}

// The front, its knots, the leaflets and the rings, redrawn every frame.
function drawFront(G) {
  const g = ST.fx, x0 = ST.front.x, t = G.clock;
  g.clear();
  if (ST.gone) return;
  const top = AREA.top - 18, bot = AREA.bottom + 10;
  const xAt = y => x0 + Math.sin(y / 9 + t / 300) * 2;
  // the tail from the dragon runs along the water to the front
  for (let k = 0; k <= 1; k += 0.03) {
    const x = SHORE + (x0 - SHORE) * k, y = 248 - Math.sin(k * Math.PI) * 6;
    g.fillStyle(0xff3a5a, 0.25).fillRect(x - 3, y - 3, 6, 6);
    g.fillStyle(0xff3a5a, 1).fillRect(x - 1, y - 1, 3, 2);
  }
  for (let y = top; y < bot; y += 2) {
    const x = xAt(y);
    g.fillStyle(0xff3a5a, 0.18).fillRect(x - 5, y, 10, 2);
    g.fillStyle(0xff3a5a, 1).fillRect(x - 1, y, 3, 2);
    g.fillStyle(0xffe0e8, 1).fillRect(x, y, 1, 2);
    if (y % 10 === 0) { g.fillStyle(0xffd0d8, 1).fillRect(x - 4, y - 1, 9, 1).fillRect(x - 3, y + 1, 7, 1); }
  }
  knots().forEach((k, i) => {
    const r = 4 + Math.abs(Math.sin(t / 200 + i)) * 2;
    g.fillStyle(0xffb030, 0.35).fillCircle(k.x, k.y, r + 3);
    g.fillStyle(0xffb030, 1).fillCircle(k.x, k.y, r);
    g.fillStyle(0xfff4c0, 1).fillCircle(k.x, k.y, r - 2);
  });
  // leaflet walls: paper drifting across, with one gap
  ST.walls.forEach(w => {
    for (let y = AREA.top - 6; y < AREA.bottom + 6; y += 9) {
      if (Math.abs(y - w.gap) < 24) continue;
      const x = w.x + Math.sin(y / 7 + t / 140) * 3, tilt = Math.floor(t / 180 + y) % 2;
      g.fillStyle(0x1a1020, 1).fillRect(x - 4, y - 1, 9, 7);
      g.fillStyle(0xf4eee0, 1).fillRect(x - 3, y, 7, 5);
      g.fillStyle(0xc83a3a, 1).fillRect(x - 2, y + 1 + tilt, 5, 1);
      g.fillStyle(0x4a4450, 1).fillRect(x - 2, y + 3, 4, 1);
    }
  });
  // where to go: islands that want crates glow on quiet days, shelters on firing days
  [0, 1].forEach(i => {
    const s = ISLES[i];
    if (overrun(i)) return;
    if (ST.fire) { g.fillStyle(0x7df0d0, 0.12).fillEllipse(s.x, s.y, SAFE_RX * 2, SAFE_RY * 2); g.lineStyle(2, 0x7df0d0, 0.6 + 0.3 * Math.sin(t / 150)).strokeEllipse(s.x, s.y, SAFE_RX * 2, SAFE_RY * 2); }
    else if (takes(i)) { g.lineStyle(2, 0xffd75e, 0.5 + 0.4 * Math.sin(t / 130)).strokeEllipse(s.x, s.y, SAFE_RX * 2, SAFE_RY * 2); }
  });
  if (!ST.fire && (takes(0) || takes(1)) && !ST.carry) g.lineStyle(2, 0xffd75e, 0.5 + 0.4 * Math.sin(t / 130)).strokeCircle(HARBOR.x, HARBOR.y, 18);
}

const knots = () => ST.gone ? [] : [AREA.top + 18, (AREA.top + AREA.bottom) / 2, AREA.bottom - 18].map(y => ({ x: ST.front.x + Math.sin(y / 9 + (ST.clock || 0) / 300) * 2, y }));

// ---------- crates ----------

function pickUp(G) {
  ST.carry = true;
  G.mine('k', 1);
  sfx.play('select');
  ST.held.setVisible(true);
}

function dropCrate(G, why) {
  if (!ST.carry) return;
  ST.carry = false;
  G.mine('k', 0);
  ST.held.setVisible(false);
  const x = Phaser.Math.Clamp(G.hero.x, ST.front.x + 14, W - 16), y = Phaser.Math.Clamp(G.hero.y + 6, AREA.top, AREA.bottom);
  ST.crates.push({ x, y, img: G.add.image(x, y, 'anim_dl_crate').setDepth(y) });
  if (ST.crates.length > 5) ST.crates.shift().img.destroy();
  if (why) floatText(G, G.hero.x, G.hero.y - 40, why, '#ffb07a');
}

function deliver(G, i) {
  ST.carry = false;
  G.mine('k', 0);
  ST.held.setVisible(false);
  ST.mine[i]++;
  G.mine('c', ST.mine.slice());
  burst(G, ISLES[i].x, ISLES[i].y - 8, 0xffd75e, 10, 22);
  sfx.play('ok');
  floatText(G, ISLES[i].x, ISLES[i].y - 40, '+1 crate', '#ffd75e', { quick: true });
  islandView(G);
}

function battery(G, i) {
  ST.bat[i] = true;
  ST.batIn[i] = 500 + i * 700;
  const s = ISLES[i];
  ST.guns[i].setTexture('anim_dl_gun').setVisible(true).setScale(0.2);
  G.tweens.add({ targets: ST.guns[i], scale: 1.3, duration: 420, ease: 'Back.easeOut' });
  burst(G, s.x, s.y - 12, 0x8af0ff, 18, 34);
  sfx.play('boom');
  G.cameras.main.shake(260, 0.006);
  floatText(G, s.x, s.y - 46, s.name + ' fires back!', '#8af0ff');
  islandView(G);
}

function islandView(G) {
  [0, 1].forEach(i => {
    const s = ISLES[i], n = Math.min(fill(G, i), need(G, i)), want = need(G, i);
    const show = takes(i);
    ST.slots[i].forEach((img, k) => img.setVisible(show && k < want).setAlpha(k < n ? 1 : 0.3).setX(s.x + (k - (want - 1) / 2) * 12));
    let label = s.name;
    if (show) label += ` ${n}/${want}`;
    else if (ST.bat[i]) label += ' GUN';
    const col = ST.bat[i] ? '#8af0ff' : show ? '#ffe27a' : '#c8c0d8';
    if (ST.labelKey[i] !== label + col) { ST.labelKey[i] = label + col; ST.labels[i].setText(label).setColor(col); }
    ST.labels[i].setAlpha(overrun(i) ? 0.45 : 1);
    ST.isles[i].setAlpha(overrun(i) ? 0.6 : 1);
  });
}

// ---------- the Line's attacks ----------

function shellSpot(G) {
  const e = edge();
  for (let k = 0; k < 8; k++) {
    const p = { x: ST.front.x + 18 + Math.random() * (e - ST.front.x - 18), y: AREA.top + 6 + Math.random() * (AREA.bottom - AREA.top - 8) };
    if (![0, 1].some(i => !overrun(i) && nearIsle(p, i, 1.25))) return p;
  }
  return null;
}

// Aimed fire comes in pairs: one where you are, one where you are heading,
// so a carrier has to turn or stop to get out from under it.
function lineFires(G) {
  const h = G.hero, p = { x: h.x, y: h.y }, warn = ST.barrage ? 850 : 950;
  const aimed = !G.down && !sheltered(p) && p.x < edge() && Math.random() < (ST.carry ? 0.85 : 0.6);
  if (!aimed) { const at = shellSpot(G); if (at) G.shell(MUZZLE.x, MUZZLE.y, at.x, at.y, warn); return; }
  const lead = (warn + 320) / 1000 * 0.85;
  const q = { x: Phaser.Math.Clamp(p.x + ST.vx * lead, ST.front.x + 16, W - 16), y: Phaser.Math.Clamp(p.y + ST.vy * lead, AREA.top, AREA.bottom) };
  G.shell(MUZZLE.x, MUZZLE.y, p.x, p.y, warn);
  if (Math.hypot(q.x - p.x, q.y - p.y) > 20 && !sheltered(q)) G.shell(MUZZLE.x, MUZZLE.y, q.x, q.y, warn);
}

function spark(G) {
  const h = G.hero, far = Math.hypot(h.x - MOUTH.x, h.y - MOUTH.y) / 140 * 0.7;
  const dx = h.x + ST.vx * far - MOUTH.x, dy = h.y + ST.vy * far - 12 - MOUTH.y, d = Math.hypot(dx, dy) || 1;
  const img = G.add.image(MOUTH.x, MOUTH.y, 'anim_dl_spark').setDepth(400);
  ST.sparks.push({ img, vx: dx / d * 140, vy: dy / d * 140, life: 4000 });
  sfx.play('whoosh');
}

function stepSparks(G, dt) {
  ST.sparks = ST.sparks.filter(s => {
    s.life -= dt;
    s.img.x += s.vx * dt / 1000; s.img.y += s.vy * dt / 1000;
    if (Math.hypot(G.hero.x - s.img.x, G.hero.y - 12 - s.img.y) < 9 && !G.down) { burst(G, s.img.x, s.img.y, 0xff8a3a, 8, 16); G.hurt(); s.img.destroy(); return false; }
    if (s.life <= 0 || s.img.x > W + 10 || s.img.y > H + 10 || s.img.y < 0) { s.img.destroy(); return false; }
    return true;
  });
}

function stepWalls(G, dt) {
  ST.walls = ST.walls.filter(w => {
    w.x += 38 * dt / 1000;
    const h = G.hero;
    if (!w.hit && !G.down && Math.abs(h.x - w.x) < 7 && Math.abs(h.y - w.gap) > 22) {
      w.hit = true;
      ST.slow = 900;
      if (ST.carry) dropCrate(G, 'Leaflets! Crate dropped');
      else floatText(G, h.x, h.y - 40, 'leaflets!', '#f4eee0', { quick: true });
      sfx.play('bad');
    }
    return w.x < W + 10;
  });
}

// The islands' guns shoot the Line.
function stepBatteries(G, dt) {
  [0, 1].forEach(i => {
    if (!ST.bat[i] || overrun(i)) return;
    ST.batIn[i] -= dt;
    if (ST.batIn[i] > 0) return;
    ST.batIn[i] = BAT_MS;
    const s = ISLES[i], to = LINE_SPOTS[Math.floor(Math.random() * LINE_SPOTS.length)];
    ST.balls.push({ x0: s.x - 10, y0: s.y - 18, x1: to.x, y1: to.y, t: 0, ms: 650, img: G.add.image(s.x - 10, s.y - 18, 'anim_dl_ball').setDepth(405) });
    burst(G, s.x - 12, s.y - 18, 0x8af0ff, 5, 10);
    sfx.play('crack');
  });
  ST.balls = ST.balls.filter(b => {
    b.t += dt;
    const k = Math.min(1, b.t / b.ms);
    b.img.setPosition(b.x0 + (b.x1 - b.x0) * k, b.y0 + (b.y1 - b.y0) * k - Math.sin(k * Math.PI) * 34);
    if (k < 1) return true;
    b.img.destroy();
    burst(G, b.x1, b.y1, 0x8af0ff, 12, 22);
    ST.flash = 90;
    // each player's computer fires its own batteries, so a team shares the damage out
    const n = BAT_DMG[ST.phase] * G.hpScale() / G.teamSize();
    if (hurtLine(G, n)) ST.batDealt += n;
    else floatText(G, b.x1 + 30, b.y1, 'dug in', '#c9c4d8', { quick: true });
    return false;
  });
}

// ---------- phase setup ----------

function clearPhase(G) {
  ST.crates.forEach(c => c.img.destroy()); ST.crates = [];
  ST.sparks.forEach(s => s.img.destroy()); ST.sparks = [];
  ST.balls.forEach(b => b.img.destroy()); ST.balls = [];
  ST.walls = [];
  ST.carry = false;
  ST.held.setVisible(false);
}

function startPhase(G, n) {
  ST.phase = n;
  ST.t = 0; ST.dayIdx = 0; ST.mine = [0, 0]; ST.batDealt = 0; ST.slow = 0;
  ST.bat = [n === 2, false];
  ST.batIn = [600, 1300];
  ST.front.x = n === 3 ? 182 : FRONT_START; ST.front.ms = 0;
  const s = daySpec(0);
  const no = n === 1 ? 2 : n === 2 ? Math.max(10, ST.dayNo + 1 + ((ST.dayNo + 1) % 2)) : Math.max(21, ST.dayNo + 1 + ((ST.dayNo) % 2));
  setDay(G, no, s.fire, s.len, false);
  ST.shellIn = 900; ST.sparkIn = 1200; ST.wallIn = 2500;
  [0, 1].forEach(i => ST.guns[i].setVisible(n === 3 || ST.bat[i]).setTexture(n === 3 ? 'anim_dl_gun_off' : 'anim_dl_gun').setScale(1.3));
  G.mine('c', [0, 0]); G.mine('k', 0);
  islandView(G);
}

// ---------- the exported fight ----------

export const divider = {
  name: 'The Dividing Line',
  phases: 3,
  home: { x: 396, y: 214 },
  area: AREA,
  bossAt: { x: 70, y: 130 },
  teamHp: 0.5,
  boss: null,
  winTitle: 'THE LINE SNAPS',
  recap: 'In 1955 and 1958 the communists bombarded Quemoy and Matsu, two small islands held by the Nationalists. China agreed to fire on them only on alternate days, while U.S. ships supplied them on the off days, which salvaged national honor. In Korea the front moved north and south, then stabilized near the original border.',
  lost: 'The Line holds the strait. Watch the calendar: carry on quiet days, take cover on firing days.',
  wonLine: time => `The strait is quiet: ${time}`,

  paint(G) {
    const A = G.A;
    A.image(A.bake('dl_strait', W, H, paintStrait));
    A.bake('dl_isle', 76, 44, paintIsle, { outline: true });
    A.bake('dl_gun', 30, 20, paintGun(false), { outline: true });
    A.bake('dl_gun_off', 30, 20, paintGun(true), { outline: true });
    A.bake('dl_crate', 14, 12, paintCrate, { outline: true });
    A.bake('dl_crate_s', 8, 7, paintSmallCrate);
    A.bake('dl_stack', 34, 28, paintStack, { outline: true });
    A.bake('dl_spark', 12, 12, paintSpark);
    A.bake('dl_ball', 10, 10, paintBall);
    A.bake('dl_boat', 34, 14, paintBoat, { outline: true });
    A.bake('dl_page0', 108, 58, paintPage(false), { outline: true });
    A.bake('dl_page1', 108, 58, paintPage(true), { outline: true });
    // the danger water on firing days, and the glints
    A.live((c, f) => {
      paintWind(c, f);
      if (!ST || ST.gone || !ST.fire) return;
      const x0 = Math.round(ST.front.x), x1 = Math.round(edge()), k = 0.12 + 0.05 * Math.sin(f / 2);
      c.globalAlpha = k; rect(c, '#ff2a3a', x0, AREA.top - 10, x1 - x0, AREA.bottom - AREA.top + 20);
      c.globalAlpha = 0.3; c.fillStyle = '#ff5a4a';
      for (let y = AREA.top - 10; y < AREA.bottom + 10; y++) for (let x = x0 + (10 - (x0 + y + (f % 10)) % 10) % 10; x < x1; x += 10) c.fillRect(x, y, 2, 1);
      c.globalAlpha = 1;
      for (let y = AREA.top - 10; y < AREA.bottom + 10; y += 8) rect(c, '#ff6a50', x1, y, 2, 4);
    });
    const dragon = G.add.image(0, DRAGON_Y, A.bake('dl_dragon', 160, 228, paintDragon, { outline: true })).setOrigin(0).setDepth(4);
    this.boss = G.add.container(0, 0, [dragon]).setDepth(4);
    const isles = ISLES.map(s => G.add.image(s.x, s.y - 6, 'anim_dl_isle').setDepth(5));
    // the gun sits on the near beach, in front of anyone sheltering there
    const guns = ISLES.map(s => G.add.image(s.x + 18, s.y + 1, 'anim_dl_gun').setDepth(s.y + 14).setScale(1.3).setVisible(false));
    // the crates an island still needs, in a row over its name
    const slots = ISLES.map(s => Array.from({ length: 9 }, (_, k) => G.add.image(s.x + (k - 4) * 12, s.y - 47, 'anim_dl_crate_s').setScale(1.3).setDepth(300).setVisible(false)));
    const labels = ISLES.map(s => txt(G, s.x, s.y - 34, s.name, { size: 12, ox: 0.5, oy: 0.5, color: '#ffe27a' }).setDepth(300).setStroke('#120a18', 3));
    G.add.image(HARBOR.x, HARBOR.y - 4, 'anim_dl_stack').setDepth(HARBOR.y - 10);
    const fx = G.add.graphics().setDepth(8);
    // the calendar hangs over the water from two strings
    const page = G.add.image(0, 0, 'anim_dl_page0');
    const day = txt(G, 18, -8, 'DAY 1', { size: 16, ox: 0.5, oy: 0.5, color: '#1a4a44' });
    const word = txt(G, 18, 10, 'QUIET', { size: 16, ox: 0.5, oy: 0.5, color: '#1a7a5a' });
    const box = G.add.container(240, 50, [page, day, word]).setDepth(300);
    const strings = G.add.graphics().setDepth(299);
    strings.fillStyle(0x24182a, 1).fillRect(203, 20, 1, 10).fillRect(273, 20, 1, 10);
    const bar = G.add.graphics().setDepth(301);
    const next = txt(G, 240, 92, '', { size: 12, ox: 0.5, oy: 0.5, color: '#ff8a7a' }).setDepth(301).setStroke('#120a18', 3);
    const held = G.add.image(0, 0, 'anim_dl_crate').setDepth(420).setVisible(false);
    this.view = { dragon, isles, guns, slots, labels, fx, held, cal: { box, page, day, word, bar, next } };
  },

  start(G) {
    ST = { ...this.view, phase: 1, t: 0, clock: 0, dayNo: 1, dayIdx: 0, fire: false, dayLen: DAY_MS, dayLeft: DAY_MS, barrage: false,
      front: { x: FRONT_START, from: FRONT_START, to: FRONT_START, t: 0, ms: 0 }, carry: false, crates: [], sparks: [], balls: [], walls: [],
      mine: [0, 0], bat: [false, false], batIn: [0, 0], batDealt: 0, slow: 0, flash: 0, px: null, py: null, vx: 0, vy: 0, hearts: G.hearts, peerCrates: [], labelKey: [], gone: false };
    // the heroes sail light boats, easy to pick out on the dark water
    const hull = G.hero.list[G.hero.list.length - 1];
    hull.setTexture('anim_dl_boat').setScale(1);
    startPhase(G, G.phase);
  },

  nextPhase(G) {
    clearPhase(G);
    startPhase(G, G.phase);
  },

  // Each phase shows its trick, then hands over.
  demo(G, done) {
    const n = G.phase;
    let t = 0, box = null;
    const base = ST.dayNo;
    const at = (ms, fn) => { if (t >= ms && t - 30 < ms) fn(); };
    const length = { 1: 6600, 2: 6400, 3: 6400 }[n];
    const shell = (x, y) => G.shell(MUZZLE.x, MUZZLE.y, x, y, 700);
    const ticking = G.time.addEvent({ delay: 30, loop: true, callback: () => {
      t += 30;
      ST.clock = G.clock;
      if (n === 1) {   // a firing day: shells everywhere but the islands. A quiet day: a crate goes across.
        at(30, () => { setDay(G, 1, true, 3000); floatText(G, 240, 130, 'FIRING DAY: take cover', '#ff8a7a'); });
        [300, 800, 1300, 1800].forEach((ms, k) => at(ms, () => shell(...[[200, 190], [262, 120], [230, 238], [300, 160]][k])));
        at(3100, () => { setDay(G, 2, false, 3500); floatText(G, 240, 130, 'QUIET DAY: carry crates', '#8ade6a'); });
        at(3400, () => { box = G.add.image(HARBOR.x, HARBOR.y, 'anim_dl_crate').setDepth(300); });
        if (box && t > 3400) { const k = Math.min(1, (t - 3400) / 2200); box.setPosition(HARBOR.x + (ISLES[0].x - HARBOR.x) * k, HARBOR.y + (ISLES[0].y - HARBOR.y) * k - Math.sin(k * Math.PI) * 10); }
        at(5700, () => { if (box) { box.destroy(); box = null; } ST.slots[0][0].setAlpha(1); burst(G, ISLES[0].x, ISLES[0].y, 0xffd75e, 10, 22); sfx.play('ok'); });
        ST.dayLeft = Math.max(0, ST.dayLeft - 30);
      } else if (n === 2) {   // the front lunges, falls back and settles; leaflets drift across
        at(30, () => moveFront(G, 266, 1500));
        at(1800, () => moveFront(G, 124, 1500));
        at(3600, () => moveFront(G, 176, 1400));
        at(2600, () => { ST.walls.push({ x: 140, gap: 200, hit: true }); floatText(G, 300, 130, 'Leaflets knock crates loose', '#f4eee0'); });
        stepFront(30);
        ST.walls.forEach(w => { w.x += 38 * 0.03 * 2; });
      } else {   // two days of fire knock the guns out, then one long quiet day
        at(30, () => { setDay(G, ST.dayNo, true, 2000); floatText(G, 240, 130, 'Two days of fire...', '#ff8a7a'); });
        [200, 500, 800, 1100, 1400, 2300, 2600, 2900, 3200].forEach((ms, k) => at(ms, () => shell(150 + (k * 53) % 240, 120 + (k * 37) % 120)));
        at(2100, () => setDay(G, ST.dayNo + 1, true, 2000));
        at(4200, () => { setDay(G, ST.dayNo + 1, false, LONG_MS); floatText(G, 240, 130, '...then one long quiet day', '#8ade6a'); });
        ST.dayLeft = Math.max(0, ST.dayLeft - 30);
      }
      G.fire(30);
      drawFront(G);
      drawCal(G);
      if (t >= length) {
        ticking.remove();
        if (box) box.destroy();
        clearPhase(G);
        ST.dayNo = base - 1;
        startPhase(G, n);
        done();
      }
    } });
  },

  targets(G) {
    return knots().map(k => ({ ...k, knot: true, open: true }));
  },

  hit(G, t) {
    if (!t.knot || ST.gone) return;
    if (hurtLine(G, SHOT_DMG)) {
      burst(G, t.x, t.y, 0xffd75e, 8, 18);
      sfx.play('crack');
      ST.flash = 60;
    } else {
      burst(G, t.x, t.y, 0x9c98a8, 4, 12);
      sfx.play('crack');
      if (G.clock - (ST.clang || 0) > 1400) { ST.clang = G.clock; floatText(G, t.x + 20, t.y - 14, 'dug in: it needs a battery', '#c9c4d8'); }
    }
  },

  update(G, dt) {
    const h = G.hero;
    ST.t += dt; ST.clock = G.clock;
    // a crate is heavy, and leaflets in your face slow you down
    if (ST.px != null && !G.down) {
      const dx = h.x - ST.px, dy = h.y - ST.py, k = (ST.carry ? CARRY_SPEED : 1) * (ST.slow > 0 ? 0.5 : 1);
      if (k < 1 && Math.hypot(dx, dy) < 40) { h.x = ST.px + dx * k; h.y = ST.py + dy * k; }
    }
    ST.slow -= dt;
    if (ST.carry) G.shotCool = Math.max(G.shotCool, 100);   // both hands on the crate
    if (G.hearts < ST.hearts || G.down) dropCrate(G, G.down ? null : 'Crate dropped');
    ST.hearts = G.hearts;

    // the calendar
    ST.dayLeft -= dt;
    if (ST.dayLeft <= 0) nextDay(G);
    drawCal(G);

    // the front: nobody crosses it, and it shoves what is in its way
    stepFront(dt);
    const wall = ST.front.x + 12;
    if (h.x < wall) h.x = wall;
    ST.crates.forEach(c => { if (c.x < wall) c.x = wall; c.img.setPosition(c.x, c.y + Math.sin(G.clock / 300 + c.x) * 1.5); });

    // pick up, carry, deliver
    const wanted = takes(0) || takes(1);
    if (!ST.carry && !G.down && wanted) {
      if (Math.hypot(h.x - HARBOR.x, h.y - HARBOR.y) < 22) pickUp(G);
      else {
        const c = ST.crates.find(c => Math.hypot(h.x - c.x, h.y - c.y) < 14);
        if (c) { c.img.destroy(); ST.crates = ST.crates.filter(x => x !== c); pickUp(G); }
      }
    }
    if (ST.carry && !wanted) {   // nobody needs it now: it goes into the island's stores
      ST.carry = false; G.mine('k', 0); ST.held.setVisible(false);
      floatText(G, h.x, h.y - 40, 'spare crate stored', '#ffe27a', { quick: true });
    }
    if (ST.carry) {
      ST.held.setPosition(h.x, h.y - 34 + Math.sin(G.clock / 120)).setVisible(true);
      [0, 1].forEach(i => { if (ST.carry && takes(i) && !overrun(i) && nearIsle(h, i)) deliver(G, i); });
    }
    [0, 1].forEach(i => { if (takes(i) && fill(G, i) >= need(G, i)) battery(G, i); });
    islandView(G);
    drawPeerCrates(G);

    // the Line's attacks
    if (ST.fire) {
      ST.shellIn -= dt;
      if (ST.shellIn <= 0) { ST.shellIn = ST.barrage ? BARRAGE_MS : SHELL_MS[ST.phase]; lineFires(G); }
      ST.sparkIn -= dt;
      if (ST.carry && h.x < HARBOR_X && ST.sparkIn <= 0) { ST.sparkIn = ST.phase === 3 ? 900 : 1100; spark(G); }
    } else if (ST.phase > 1) {
      ST.wallIn -= dt;
      if (ST.wallIn <= 0) { ST.wallIn = 4600; ST.walls.push({ x: ST.front.x + 10, gap: AREA.top + 24 + Math.random() * (AREA.bottom - AREA.top - 48), hit: false }); }
    }
    stepSparks(G, dt);
    stepWalls(G, dt);
    stepBatteries(G, dt);
    if (G.over || G.phase !== ST.phase) return;

    ST.flash -= dt;
    ST.dragon.setAlpha(ST.flash > 0 ? 0.7 : 1);
    drawFront(G);
    if (ST.px != null && dt > 0) {   // how fast you are going, for the Line's aim
      const k = Math.min(1, dt / 200);
      ST.vx += ((h.x - ST.px) / dt * 1000 - ST.vx) * k; ST.vy += ((h.y - ST.py) / dt * 1000 - ST.vy) * k;
      if (Math.abs(ST.vx) > 200) ST.vx = 0;
      if (Math.abs(ST.vy) > 200) ST.vy = 0;
    }
    ST.px = h.x; ST.py = h.y;
  },

  // Both batteries fire together, the Line snaps and fades into the sea.
  finale(G, done) {
    clearPhase(G);
    ST.fire = false;
    [0, 1].forEach(i => ST.guns[i].setTexture('anim_dl_gun').setVisible(true));
    for (let k = 0; k < 8; k++) G.time.delayedCall(k * 180, () => {
      const s = ISLES[k % 2], to = LINE_SPOTS[k % LINE_SPOTS.length];
      const b = G.add.image(s.x - 10, s.y - 18, 'anim_dl_ball').setDepth(405);
      G.tweens.add({ targets: b, x: to.x, y: to.y, duration: 600, onComplete: () => { b.destroy(); burst(G, to.x, to.y, 0x8af0ff, 14, 26); sfx.play('boom'); } });
    });
    G.time.delayedCall(1700, () => {
      ST.gone = true;
      drawFront(G);
      sfx.play('boom');
      G.cameras.main.shake(700, 0.01);
      G.cameras.main.flash(300, 255, 200, 210);
      for (let x = SHORE; x < 300; x += 14) burst(G, x, 150 + Math.sin(x / 20) * 60, 0xff3a5a, 6, 20);
      G.tweens.add({ targets: this.boss, y: 60, alpha: 0, duration: 2200, ease: 'Sine.easeIn' });
    });
    G.time.delayedCall(4200, done);
  }
};

// Crates the others carry, held over their heads.
function drawPeerCrates(G) {
  const peers = G.team ? G.team.peers().filter(p => p.ph === G.phase && p.o && p.o.k && !p.dn) : [];
  while (ST.peerCrates.length < peers.length) ST.peerCrates.push(G.add.image(0, 0, 'anim_dl_crate').setDepth(419));
  ST.peerCrates.forEach((img, i) => {
    const p = peers[i];
    if (!p) { img.setVisible(false); return; }
    const g = G.ghosts && G.ghosts[p.uid];
    img.setVisible(true).setPosition(g ? g.box.x : p.x, (g ? g.box.y : p.y) - 34);
  });
}

// For the watch page's bots.
export const DL = { ISLES, HARBOR, HARBOR_X, AREA, need: (G, i) => need(G, i), takes: i => takes(i), fill: (G, i) => fill(G, i), overrun: i => overrun(i), sheltered: p => sheltered(p), edge: () => edge(), nearIsle, BAT_DMG, SHOT_DMG, floor: () => floor() };

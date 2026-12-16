// Chapter 22's boss, The Endless Stalemate. A war machine dug into a trench
// across the top of the field. It barely talks. It just keeps going.
//  1 Cross no man's land: the open middle is swept by machine-gun fire and shots
//    from your own trench bounce off. Walk behind the slow tank, clear the wire
//    in front of it, and step out near the enemy line to wreck the three nests.
//  2 The big gun: artillery shells and drifting gas. Keep the tank rolling.
//  3 The 1918 rush: storm troopers pour over the top. Hold until help arrives,
//    then break the big gun.
// (Stearns ch22: the Marne ended the hope of a quick war and the Western Front
// dug in, p. 634. Artillery, machine guns, barbed wire and poison gas "favored
// the defensive", p. 634, and mass charges were "suicidal", p. 635. Storm
// troopers, then tanks and fresh American troops, p. 641.)
// Design: docs/boss-designs/ch22.md.
// The open middle (from their wire down to our sandbags) is raked by
// machine-gun sweeps: a red line warns where a sweep starts and which way it
// goes. Anyone in the open is cut down unless they stand in the patch behind a
// tank, or are in our trench, or dash through the line. The nests and the big
// gun only take hits from close up: from far off, shots bounce off.
// The tank rolls forward while anyone is behind it and creeps on its own, so
// nobody waits. Wire stops it until someone shoots the wire ahead.
// 1 to 4 players (src/fight/team.js): wire, nest and gun hits add up across the
// team and each hero adds to what they need. At 3 or more heroes there are two
// tanks in two lanes. Storm troopers come faster with more heroes, and a shot
// any hero fires at a trooper takes it down on every screen. The 30 second hold
// goes by whoever has held longest.

import { W, H } from '../../config.js';
import { rect, poly, oval, blob, stroke, rnd, wash, cloud, onto, mix } from '../../core/anime.js';
import { burst, floatText, txt } from '../../core/ui.js';
import { sfx } from '../../core/sfx.js';

const OUR_LINE = 212;      // top of our sandbags
const FIELD = { top: 104, bottom: 252 };
const NESTS = [{ x: 128, y: 86 }, { x: 240, y: 100 }, { x: 352, y: 86 }];
const GAS = [{ x: 46, y: 66 }, { x: 434, y: 66 }];
const FLARE = { x: 132, y: 16 };
const POOL = { x: 176, y: 150 };   // where the flare light lands hardest
const TANK_W = 60, TANK_H = 66;

const MUD = { deep: '#140f0e', far: '#221c1e', mid: '#352a25', near: '#4a3727', lip: '#56412f', lit: '#7c6650' };
const IRON = { deep: '#14151b', dark: '#272a32', base: '#40444d', light: '#666d76', rim: '#c2dccc' };
const SAND = { dark: '#463d2c', base: '#76694c', light: '#9c8e6c', hi: '#c6ba92' };
const GREY = { dark: '#2e2d2a', base: '#504e48', light: '#77756c', hi: '#a6a89c' };   // their sandbags
const OLIVE = { deep: '#22261a', dark: '#383e24', base: '#565e34', light: '#7e8a4c', hi: '#c2d098' };
const EMBER = ['#5a0e0c', '#b02a16', '#ff6a2a', '#ffc070'];
const FLARE_LIT = '#d6f0d2';

// ---------------------------------------------------------------- helpers

function glow(c, col, x, y, rx, ry, n = 8, a = 0.06) {
  for (let i = n; i >= 1; i--) { c.globalAlpha = a; oval(c, col, x, y, rx * i / n, ry * i / n); }
  c.globalAlpha = 1;
}

function bag(c, x, y, w, h, P) {
  blob(c, P.dark, [[x, y + h * 0.5], [x + 2, y + 0.5], [x + w * 0.5, y], [x + w - 2, y + 0.5], [x + w, y + h * 0.5], [x + w - 2, y + h], [x + w * 0.5, y + h + 0.5], [x + 2, y + h]]);
  blob(c, P.base, [[x + 1, y + h * 0.45], [x + 3, y + 1.5], [x + w * 0.5, y + 1], [x + w - 3, y + 1.5], [x + w - 1, y + h * 0.45], [x + w - 3, y + h - 2], [x + w * 0.5, y + h - 1.5], [x + 3, y + h - 2]]);
  stroke(c, P.light, [[x + 3, y + 2], [x + w * 0.5, y + 1.5], [x + w - 4, y + 2]], 1);
  rect(c, P.hi, x + 4, y + 1, Math.max(2, Math.round(w * 0.3)), 1);
  rect(c, mix(P.base, P.dark, 0.45), x + 3, y + h - 3, w - 6, 1);
  rect(c, P.dark, x + 1, y + h * 0.4, 2, 1); rect(c, P.dark, x + w - 3, y + h * 0.4, 2, 1);
  rect(c, mix(P.base, P.dark, 0.3), x + Math.round(w * 0.55), y + 3, 1, h - 6);
}

// A wall of slumped sandbags, no two quite the same.
function bagWall(c, y0, rows, P, seed, x0 = -12, x1 = W + 4, step = 7) {
  const r = rnd(seed), big = step > 8;
  for (let row = 0; row < rows; row++) {
    let x = x0 + (row % 2) * 9 - r() * 6;
    while (x < x1) {
      const w = (big ? 17 : 13) + (r() * (big ? 9 : 6) | 0), h = big ? 10 + (r() < 0.3 ? 1 : 0) : 9;
      const dy = (r() * 3 | 0) - 1 + Math.round(Math.sin(x / 37 + row) * 1.2), k = r() * 0.6 - 0.3;
      bag(c, x, y0 + row * step + dy, w, h, { ...P, base: mix(P.base, k > 0 ? P.light : P.dark, Math.abs(k)) });
      x += w - 2;
    }
  }
}

// A shell hole: clods of mud thrown out, a ragged lip, the far wall of the hole
// lit by the flare, and rainwater at the bottom that catches its light.
function crater(c, x, y, rx, ry, seed) {
  const r = rnd(seed);
  const ring = (sx, sy, jit, dy = 0) => { const pts = []; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, k = 1 + (r() - 0.5) * jit; pts.push([x + Math.cos(a) * sx * k, y + dy + Math.sin(a) * sy * k]); } return pts; };
  for (let i = 0; i < 6 + rx / 2; i++) { const a = r() * Math.PI * 2, d = 1.3 + r() * 0.6; oval(c, r() < 0.5 ? MUD.lip : '#1c1614', x + Math.cos(a) * rx * d, y + Math.sin(a) * ry * d, 1 + r() * 2.5, 1); }
  oval(c, '#1a1412', x + 2, y + ry * 0.5 + 2, rx + 6, ry + 2);           // shadow the mound casts
  const lip = ring(rx + 5, ry + 3, 0.45);
  blob(c, '#4e3c2c', lip);
  blob(c, MUD.lip, ring(rx + 3, ry + 2, 0.35, -1));
  for (let k = 0; k < 9; k++) { const a = Math.PI * (1.05 + k * 0.09); rect(c, MUD.lit, x + Math.cos(a) * (rx + 3), y - 1 + Math.sin(a) * (ry + 2), 2 + r() * 3, 1); }
  blob(c, MUD.deep, ring(rx, ry, 0.3));
  // the far wall of the hole, facing us and the flare
  oval(c, '#3c2e26', x - 1, y - ry * 0.28, rx * 0.86, ry * 0.58);
  oval(c, '#4c3a2e', x - rx * 0.25, y - ry * 0.38, rx * 0.5, ry * 0.36);
  for (let k = 0; k < rx; k += 3) rect(c, '#2a201a', x - rx * 0.7 + k * 1.3, y - ry * 0.55 + (k % 2), 2, 1);
  // the pool at the bottom
  oval(c, '#16202a', x, y + ry * 0.3, rx * 0.74, ry * 0.42);
  oval(c, '#2a3c42', x - 1, y + ry * 0.26, rx * 0.62, ry * 0.3);
  rect(c, '#bfe2cc', x - rx * 0.44, y + ry * 0.16, Math.max(2, rx * 0.34), 1);
  rect(c, '#6c9488', x - rx * 0.02, y + ry * 0.36, Math.max(2, rx * 0.22), 1);
  // the near lip, a bank of mud in front of the water
  oval(c, '#3e2e22', x, y + ry * 0.98, rx * 0.9, ry * 0.3);
  rect(c, '#5e4a38', x - rx * 0.5, y + ry * 0.72, rx * 0.8, 1);
}

function picket(c, x, y, h, col = '#18130f', lit = '#6a5a48') {
  stroke(c, col, [[x - 3, y], [x + 3, y - h]], 1);
  stroke(c, col, [[x + 3, y], [x - 3, y - h]], 1);
  rect(c, lit, x - 3, y - h, 1, 1);
}

// ---------------------------------------------------------------- the field

function paintField(c) {
  const r = rnd(22), q = rnd(5);
  // the night sky, low cloud lit from below by the flare
  wash(c, ['#06080c', '#0c1016', '#151c22', '#1e2628'], 0, 36);
  cloud(c, 120, 14, 1.3, ['#121820', '#24302e', '#465a4e'], 4);
  cloud(c, 380, 8, 1.1, ['#0c1016', '#182026', '#28323a'], 7);
  // guns flashing far off on the horizon
  for (const [x, k] of [[24, 1], [300, 0.7], [458, 0.9]]) glow(c, '#ff8a3a', x, 32, 50 * k, 10 * k, 7, 0.07);
  // the horizon: shattered trees and a ruined farm
  rect(c, '#0b0b0e', 0, 30, W, 8);
  for (let x = 6; x < W; x += 18 + q() * 30) {
    const h = 6 + q() * 16;
    stroke(c, '#0b0b0e', [[x, 32], [x + (q() - 0.5) * 3, 32 - h]], 2, 1);
    if (q() < 0.6) stroke(c, '#0b0b0e', [[x, 32 - h * 0.6], [x + 4, 32 - h * 0.8]], 1);
  }
  poly(c, '#0d0d11', [[404, 32], [404, 18], [412, 12], [418, 18], [422, 14], [426, 22], [430, 32]]);
  rect(c, '#2a2016', 410, 22, 3, 3);

  // mud, darker and bluer far away, warmer close up
  wash(c, ['#1a1618', MUD.far, MUD.mid, MUD.near, '#523d2b'], 36, H);
  for (let y = 38; y < OUR_LINE + 4; y++) {
    const k = (y - 38) / (OUR_LINE - 38);
    const dk = mix('#141012', '#3a2a1e', k), lt = mix('#2c2426', '#5a4430', k);
    for (let x = -10 + (y * 7) % 13; x < W; x += 4 + r() * (10 + k * 16)) {
      if (r() < 0.55) rect(c, r() < 0.5 ? dk : lt, x, y, 1 + r() * (2 + k * 6), 1);
    }
  }
  // the tank's old tracks, coming out of our trench
  for (const [x0, x1] of [[222, 232], [258, 248]]) {
    stroke(c, '#2a1e16', [[x0, OUR_LINE], [x1, 118]], 7, 3);
    for (let y = 120; y < OUR_LINE; y += 4) { const t = (y - 118) / (OUR_LINE - 118); rect(c, '#46362a', x1 + (x0 - x1) * t - 2 - t, y, 4 + t * 3, 1); }
  }
  // churned lumps of mud, each lit on top and shadowed below
  for (let i = 0; i < 70; i++) {
    const y = 112 + r() * 96, k = (y - 100) / 110, x = r() * W, w = 3 + r() * 8 * (0.5 + k);
    oval(c, mix('#120e0e', '#2a1e18', k), x + 1, y + 1, w, 1.5 + k);
    oval(c, mix('#2e2626', '#5a4432', k), x, y, w * 0.8, 1 + k * 0.8);
    rect(c, mix('#4a4442', '#86725a', k), x - w * 0.4, y - 1, w * 0.5, 1);
  }
  // shell holes, smaller with distance
  for (const [i, [x, y, rx, ry]] of [[58, 118, 18, 5], [302, 114, 14, 4], [428, 128, 20, 6], [108, 160, 28, 8], [362, 170, 30, 9],
    [184, 140, 16, 5], [56, 198, 34, 10], [424, 202, 30, 9], [306, 194, 20, 6], [158, 196, 14, 5]].entries()) crater(c, x, y, rx, ry, 7 + i * 13);
  // puddles in the ruts
  for (const [x, y, w] of [[236, 172, 10], [246, 132, 6], [140, 126, 8], [402, 150, 10]]) { oval(c, '#22303a', x, y, w, 2); rect(c, '#7ea89a', x - w / 2, y - 1, w / 2, 1); }

  // the flare's light: a pale green-white pool on the field
  glow(c, FLARE_LIT, POOL.x, POOL.y, 240, 96, 14, 0.045);
  glow(c, '#eaffea', POOL.x, POOL.y - 6, 110, 40, 6, 0.03);
  // and the far side of the field falls into the dark
  for (let x = 0; x < 140; x++) { c.globalAlpha = 0.28 * (x / 140) ** 1.5; rect(c, '#07090f', W - 140 + x, 38, 1, OUR_LINE - 38); }
  c.globalAlpha = 1;

  // cold mist lying low over the far ground
  for (let y = 36; y < 130; y++) { c.globalAlpha = 0.16 * Math.max(0, 1 - Math.abs(y - 92) / 40); rect(c, '#5a6a70', 0, y, W, 1); }
  c.globalAlpha = 1;
  // their parapet: a long mound of earth and grey sandbags
  blob(c, '#120e0e', [[-10, 98], [-10, 70], [60, 64], [140, 68], [240, 62], [340, 68], [420, 64], [490, 70], [490, 98], [240, 104]]);
  blob(c, '#1e1817', [[-10, 98], [-10, 76], [80, 72], [240, 70], [400, 72], [490, 76], [490, 98], [240, 102]]);
  bagWall(c, 80, 2, GREY, 3, -12, W + 4, 7);
  onto(c, () => { for (let x = 0; x < W; x++) { c.globalAlpha = Math.max(0, 0.5 - Math.abs(x - 150) / 420); rect(c, FLARE_LIT, x, 80, 1, 2); } c.globalAlpha = 1; });
  // their wire belt in front of the parapet
  for (let x = 8; x < W; x += 22) picket(c, x + (r() - 0.5) * 4, 110, 14, '#120e0c', '#9aae9e');
  for (let x = 0; x < W; x++) {
    for (const [y0, a, b] of [[101, 5, 3], [105, 4, 3.5], [99, 7, 2]]) {
      const y = y0 + Math.sin(x / a) * b;
      rect(c, '#120e0c', x, y, 1, 1);
      if (Math.sin(x / a) > 0.85 && x % 3 === 0) rect(c, '#b8d0c4', x, y - 1, 1, 1);
    }
    if (x % 6 === 0) { rect(c, '#120e0c', x, 100 + Math.sin(x / 5) * 3 - 1, 1, 3); }
  }

  // shattered trees in the field, lit on the flare side
  const trunk = (x, y, h, w) => {
    poly(c, '#181210', [[x - w, y], [x - w * 0.7, y - h], [x - 1, y - h - 6], [x + 1, y - h + 2], [x + w * 0.4, y - h - 4], [x + w * 0.7, y - h + 3], [x + w, y]]);
    poly(c, '#2c221c', [[x - w + 1, y], [x - w * 0.7 + 1, y - h + 1], [x - w * 0.3, y - h], [x - w * 0.3, y]]);
    rect(c, '#9cb4a4', x - w * 0.7, y - h + 2, 1, h - 4);
    stroke(c, '#181210', [[x - w, y], [x - w - 6, y + 2]], 2, 1); stroke(c, '#181210', [[x + w, y], [x + w + 5, y + 2]], 2, 1);
  };
  trunk(26, 178, 44, 5); trunk(458, 150, 26, 3); trunk(318, 128, 14, 2);
  // stakes and planks
  for (const [x, y, a] of [[90, 176, -0.3], [392, 186, 0.25], [196, 118, 0.2], [270, 150, -0.2]]) {
    stroke(c, '#1e1712', [[x, y], [x + Math.sin(a) * 14, y - 12]], 2, 1); rect(c, '#7a6650', x + Math.sin(a) * 14, y - 12, 1, 1);
  }
  for (const [x, y] of [[132, 210], [338, 136]]) { poly(c, '#3a2c20', [[x, y], [x + 16, y - 3], [x + 17, y - 1], [x + 1, y + 2]]); rect(c, '#6a5640', x + 2, y - 1, 12, 1); }

  // our trench: the sandbag parapet
  rect(c, '#211910', 0, OUR_LINE + 2, W, 30);
  bagWall(c, OUR_LINE, 3, SAND, 9, -12, W + 4, 9);
  // a sheet of corrugated iron and some timber props shoring it up
  for (const [x, w] of [[58, 30], [262, 24], [404, 26]]) {
    poly(c, '#2a2622', [[x, OUR_LINE + 2], [x + w, OUR_LINE], [x + w + 1, OUR_LINE + 20], [x + 1, OUR_LINE + 22]]);
    for (let k = 1; k < w; k += 3) { rect(c, '#5a564c', x + k, OUR_LINE + 2 - k / w * 2, 1, 19); rect(c, '#7e786a', x + k, OUR_LINE + 2 - k / w * 2, 1, 2); }
    rect(c, '#6a3a22', x + 4, OUR_LINE + 8, 6, 2); rect(c, '#6a3a22', x + w - 9, OUR_LINE + 14, 5, 3);
  }
  for (const x of [118, 212, 362, 446]) { rect(c, '#1e160e', x, OUR_LINE - 4, 4, 34); rect(c, '#5e4a32', x, OUR_LINE - 4, 1, 34); rect(c, '#7a6446', x, OUR_LINE - 4, 4, 1); }
  onto(c, () => { for (let x = 0; x < W; x++) { c.globalAlpha = Math.max(0, 0.45 - Math.abs(x - 190) / 520); rect(c, FLARE_LIT, x, OUR_LINE, 1, 2); } c.globalAlpha = 1; });
  // its inner wall of planks, the fire step and the duckboards
  rect(c, '#2a1e14', 0, OUR_LINE + 29, W, 9);
  for (let x = 0; x < W; x += 7) { rect(c, '#3e2e1e', x, OUR_LINE + 30, 5, 8); rect(c, '#55402a', x, OUR_LINE + 30, 1, 8); }
  rect(c, '#4a3826', 0, OUR_LINE + 37, W, 3); rect(c, '#6e5638', 0, OUR_LINE + 37, W, 1);
  rect(c, '#1c140e', 0, OUR_LINE + 40, W, H - OUR_LINE - 40);
  for (let y = OUR_LINE + 42; y < H - 6; y += 4) {
    for (let x = (y % 8 ? 0 : 20); x < W; x += 40) { rect(c, '#4e3c28', x + 1, y, 37, 3); rect(c, '#6a5436', x + 1, y, 37, 1); rect(c, '#2e2216', x + 1, y + 2, 37, 1); }
  }
  for (const [x, y, w] of [[96, 258, 14], [372, 254, 18], [214, 262, 10]]) { oval(c, '#1e2a30', x, y, w, 2); rect(c, '#6a8e86', x - w / 3, y - 1, w / 2, 1); }
  rect(c, '#140e0a', 0, H - 5, W, 5); for (let x = 0; x < W; x += 9) rect(c, '#2a1e14', x, H - 6, 6, 2);
  // ladders up the parapet, to go over the top
  for (const x of [150, 330]) {
    stroke(c, '#2e2216', [[x - 6, OUR_LINE + 38], [x - 4, OUR_LINE - 6]], 2); stroke(c, '#2e2216', [[x + 6, OUR_LINE + 38], [x + 4, OUR_LINE - 6]], 2);
    for (let y = OUR_LINE - 2; y < OUR_LINE + 36; y += 6) { rect(c, '#6a5232', x - 5, y, 10, 2); rect(c, '#9a7e52', x - 5, y, 10, 1); }
  }
  // lamps on posts at the ends of our trench: a warm light against the cold flare
  for (const x of [22, 458]) {
    rect(c, '#1a120c', x - 1, OUR_LINE - 14, 2, 50);
    glow(c, '#ffb060', x, OUR_LINE + 4, 70, 36, 9, 0.05);
    rect(c, '#2a1c12', x - 4, OUR_LINE - 12, 8, 9); rect(c, '#ffd27a', x - 3, OUR_LINE - 10, 6, 5); rect(c, '#fff2c0', x - 1, OUR_LINE - 9, 2, 3);
  }
  // a little side darkness at the very edges
  for (let x = 0; x < 24; x++) { c.globalAlpha = 0.3 * (1 - x / 24); rect(c, '#05060a', x, 36, 1, H - 36); rect(c, '#05060a', W - 1 - x, 36, 1, H - 36); }
  c.globalAlpha = 1;
}

// ---------------------------------------------------------------- the machine

// The war machine: a riveted casemate dug into their line, rows of gun slits,
// two smokestacks and a domed head with the big gun for a nose. W x 100.
function paintMachine(c) {
  const cx = 240;
  // the casemate
  poly(c, IRON.deep, [[64, 90], [80, 44], [400, 44], [416, 90]]);
  poly(c, IRON.dark, [[70, 88], [84, 47], [396, 47], [410, 88]]);
  poly(c, IRON.base, [[76, 74], [86, 50], [394, 50], [404, 74]]);
  onto(c, () => {
    for (let x = 84; x < 400; x += 26) { rect(c, IRON.deep, x, 47, 1, 42); rect(c, IRON.light, x + 1, 50, 1, 22); }
    rect(c, IRON.rim, 84, 47, 150, 1); rect(c, '#86a092', 234, 47, 80, 1);
    poly(c, IRON.light, [[86, 50], [120, 50], [104, 74], [78, 74]]);
    for (let x = 90; x < 396; x += 8) { rect(c, IRON.light, x, 52, 1, 1); rect(c, IRON.deep, x, 76, 1, 1); }
    rect(c, IRON.deep, 70, 74, 340, 2);
  });
  // the top deck, seen from above, catching the flare
  poly(c, IRON.light, [[84, 42], [396, 42], [398, 48], [82, 48]]);
  onto(c, () => { for (let x = 82; x < 400; x++) { c.globalAlpha = Math.max(0, 0.9 - Math.abs(x - 150) / 260); rect(c, IRON.rim, x, 42, 1, 1); } c.globalAlpha = 1; });
  for (let x = 90; x < 396; x += 10) rect(c, IRON.dark, x, 45, 2, 1);
  // rivet rows on the seams and rust where the rain runs
  const rr = rnd(17);
  for (let x = 84; x < 400; x += 26) for (let y = 52; y < 86; y += 5) rect(c, IRON.light, x + 2, y, 1, 1);
  for (let i = 0; i < 40; i++) { const x = 86 + rr() * 310, y = 52 + rr() * 30; rect(c, rr() < 0.5 ? '#4a2a1e' : '#6a3a24', x, y, 1 + rr() * 3, 1 + rr() * 2); }
  // armoured drums at both ends give it its bulk
  for (const x of [80, 400]) {
    rect(c, IRON.deep, x - 14, 36, 28, 54); oval(c, IRON.deep, x, 36, 14, 5);
    rect(c, IRON.dark, x - 13, 37, 26, 52);
    rect(c, IRON.base, x - 11, 37, 9, 52); rect(c, IRON.light, x - 9, 37, 3, 52); rect(c, x < 240 ? IRON.rim : IRON.light, x - 8, 37, 1, 50);
    oval(c, IRON.light, x, 36, 13, 4); oval(c, IRON.base, x + 1, 36.5, 11, 3);
    for (let y = 44; y < 88; y += 10) { rect(c, IRON.deep, x - 13, y, 26, 1); for (let k = -10; k <= 10; k += 5) rect(c, IRON.light, x + k, y + 2, 1, 1); }
    rect(c, '#08070a', x - 6, 58, 12, 4); rect(c, EMBER[1], x - 5, 59, 10, 2);
  }
  // two rows of machine-gun slits, a barrel poking out of each
  for (const [y, xs] of [[58, [100, 118, 136, 154, 172, 308, 326, 344, 362, 380]], [80, [92, 110, 160, 178, 196, 284, 302, 320, 370, 388]]]) {
    for (const x of xs) {
      rect(c, IRON.light, x - 6, y - 3, 12, 1);
      rect(c, '#08070a', x - 6, y - 2, 12, 5); rect(c, EMBER[0], x - 5, y - 1, 10, 3); rect(c, EMBER[1], x - 5, y, 3, 1); rect(c, EMBER[1], x + 2, y, 3, 1);
      oval(c, IRON.deep, x, y + 1, 3, 2.5); oval(c, IRON.light, x - 0.5, y + 0.5, 2, 1.6); oval(c, '#06050a', x, y + 1, 1, 1);
      rect(c, '#5a2a1c', x - 1, y + 3, 1, 4 + (x % 3));   // rust weeping from the slit
    }
  }
  // smokestacks
  for (const x of [150, 330]) {
    poly(c, IRON.deep, [[x - 7, 48], [x - 5, 16], [x + 5, 16], [x + 7, 48]]);
    rect(c, IRON.base, x - 5, 18, 3, 30); rect(c, IRON.rim, x - 5, 18, 1, 30);
    rect(c, IRON.dark, x - 8, 13, 16, 4); rect(c, IRON.light, x - 8, 13, 16, 1);
    rect(c, EMBER[1], x - 3, 14, 6, 1);
  }
  // grime gathering low on the plates
  onto(c, () => { for (let y = 70; y < 92; y++) { c.globalAlpha = (y - 70) / 30; rect(c, '#140e0c', 60, y, 360, 1); } c.globalAlpha = 1; });
  // it is dug in: a bank of mud and grey sandbags piled against its foot
  blob(c, '#181210', [[56, 100], [60, 86], [120, 82], [200, 86], [240, 84], [280, 86], [360, 82], [420, 86], [424, 100]]);
  blob(c, '#2a201a', [[62, 98], [66, 88], [120, 85], [200, 88], [240, 86], [280, 88], [360, 85], [416, 88], [418, 98]]);
  for (let x = 66; x < 410; x += 3) if ((x * 7) % 5 < 2) rect(c, '#4a3a2c', x, 87 + (x % 4), 2, 1);
  bagWall(c, 88, 1, GREY, 12, 64, 412, 7);
  // pipes that feed the gas banks into the machine
  for (const s2 of [-1, 1]) {
    const x0 = 240 + s2 * 170, x1 = 240 + s2 * 150;
    stroke(c, IRON.deep, [[x0 + s2 * 2, 40], [x0 + s2 * 2, 32], [x1, 32], [x1, 42]], 4);
    stroke(c, IRON.light, [[x0 + s2 * 2, 39], [x0 + s2 * 2, 31], [x1, 31]], 1);
    rect(c, '#9aac34', x0 + s2 * 2 - 2, 34, 4, 2);
  }
  // the neck collar the head sits on
  oval(c, IRON.deep, cx, 54, 56, 12); oval(c, IRON.dark, cx, 52, 52, 10);
  for (let k = -5; k <= 5; k++) rect(c, IRON.light, cx + k * 9, 47, 2, 2);
  // the head: a heavy riveted dome with a brim
  blob(c, IRON.deep, [[cx - 50, 50], [cx - 47, 28], [cx - 28, 17], [cx + 28, 17], [cx + 47, 28], [cx + 50, 50]]);
  blob(c, IRON.dark, [[cx - 46, 48], [cx - 43, 29], [cx - 26, 20], [cx + 26, 20], [cx + 43, 29], [cx + 46, 48]]);
  blob(c, IRON.base, [[cx - 42, 44], [cx - 39, 29], [cx - 24, 21], [cx + 2, 20], [cx + 6, 44]]);
  onto(c, () => {
    poly(c, IRON.light, [[cx - 40, 32], [cx - 28, 22], [cx - 20, 21], [cx - 32, 40], [cx - 40, 40]]);
    stroke(c, IRON.rim, [[cx - 45, 40], [cx - 43, 30], [cx - 34, 22], [cx - 20, 18], [cx - 2, 17]], 1);
    stroke(c, '#8aa49a', [[cx - 44, 42], [cx - 41, 30], [cx - 32, 23]], 1);
    poly(c, IRON.deep, [[cx + 22, 18], [cx + 52, 30], [cx + 52, 52], [cx + 18, 52]]);
    for (const y of [36]) stroke(c, IRON.deep, [[cx - 50, y + 6], [cx, y], [cx + 50, y + 6]], 2);
    for (let a = -1.2; a <= 1.21; a += 0.2) rect(c, IRON.light, cx + Math.sin(a) * 40, 39 + (1 - Math.cos(a)) * 6, 1, 1);
  });
  // the brim and two narrow eyes that glow like a furnace
  stroke(c, IRON.deep, [[cx - 48, 30], [cx, 24], [cx + 48, 30]], 4);
  stroke(c, IRON.light, [[cx - 46, 28], [cx - 10, 23]], 1);
  for (const s of [-1, 1]) {
    poly(c, '#08060a', [[cx + s * 8, 30], [cx + s * 30, 27], [cx + s * 28, 35], [cx + s * 10, 35]]);
    poly(c, EMBER[2], [[cx + s * 10, 31], [cx + s * 27, 29], [cx + s * 26, 33], [cx + s * 11, 33]]);
    rect(c, EMBER[3], cx + (s < 0 ? -22 : 12), 31, 10, 1);
  }
  // the big gun, pointed straight at our trench
  for (const [y, rx, ry] of [[40, 11, 6], [46, 12, 7], [52, 13, 8], [58, 14, 9]]) {
    oval(c, IRON.deep, cx, y, rx + 1, ry + 1); oval(c, IRON.dark, cx, y, rx, ry);
    oval(c, IRON.base, cx - 2, y - 1, rx * 0.7, ry * 0.7); rect(c, IRON.rim, cx - rx + 2, y - 2, 2, 3);
  }
  oval(c, IRON.deep, cx, 68, 18, 12); oval(c, IRON.light, cx, 67, 17, 11); oval(c, IRON.base, cx + 1, 68, 15, 9.5);
  stroke(c, IRON.rim, [[cx - 15, 70], [cx - 13, 62], [cx - 6, 58]], 1);
  oval(c, '#060406', cx, 68, 11, 7.5);
  oval(c, EMBER[0], cx, 69, 8, 5.5); oval(c, EMBER[1], cx, 70, 5.5, 3.6); oval(c, EMBER[2], cx, 70, 3, 2); rect(c, EMBER[3], cx - 1, 70, 2, 1);
}

// Gas tanks: three cylinders with valves, yellow-green with black bands. 44 x 48.
function paintGasTanks(c) {
  const can = (x, y, w, h) => {
    rect(c, '#343c12', x, y + 3, w, h - 3); oval(c, '#343c12', x + w / 2, y + 3, w / 2, 3);
    rect(c, '#7c8c2a', x + 1, y + 3, w - 2, h - 4); oval(c, '#a4b444', x + w / 2, y + 3, w / 2 - 1, 2.5);
    rect(c, '#98aa3a', x + 2, y + 4, 3, h - 6); rect(c, '#d4e47a', x + 2, y + 4, 1, h - 6); rect(c, '#525e1c', x + w - 4, y + 4, 3, h - 6);
    for (let k = 0; k < 3; k++) rect(c, '#4a4a1c', x + 4 + k * 3, y + h - 8 + k, 1, 6 - k);
    for (const k of [0.35, 0.7]) { rect(c, '#1a1a12', x + 1, y + h * k, w - 2, 3); rect(c, '#3a3a24', x + 1, y + h * k, w - 2, 1); }
    rect(c, '#2a2c1c', x + w / 2 - 1, y - 3, 3, 5); oval(c, '#c8341e', x + w / 2, y - 3, 3.5, 1.5);
  };
  can(4, 6, 12, 36); can(28, 6, 12, 36); can(15, 12, 14, 34);
  stroke(c, '#2a2c1c', [[22, 9], [22, 2], [42, 2]], 2);
}

// A machine-gun nest: a squat concrete pillbox with a lit firing slit and a gun
// poking out, on a skirt of sandbags. Wrecked, it is split open and dark. 52 x 38.
const CONC = { deep: '#262a30', dark: '#464c54', base: '#6c747a', light: '#96a2a4', rim: '#d2e6da' };
const paintNest = broken => c => {
  const dome = [[5, 32], [6, 18], [14, 8], [26, 5], [38, 8], [46, 18], [47, 32]];
  if (broken) {
    blob(c, CONC.deep, [[4, 34], [6, 22], [14, 14], [22, 18], [24, 34]]);
    blob(c, CONC.dark, [[6, 33], [8, 23], [14, 16], [21, 19], [22, 33]]);
    blob(c, CONC.deep, [[28, 34], [30, 20], [38, 12], [46, 20], [48, 34]]);
    blob(c, CONC.dark, [[30, 33], [32, 21], [38, 14], [45, 21], [46, 33]]);
    rect(c, CONC.light, 9, 22, 1, 8); rect(c, CONC.light, 33, 20, 1, 9);
    for (const [x, y] of [[20, 28], [26, 30], [16, 32], [30, 31]]) rect(c, CONC.base, x, y, 4, 3);
    oval(c, EMBER[0], 26, 27, 5, 4); oval(c, EMBER[1], 26, 28, 3, 2.5); rect(c, EMBER[2], 25, 27, 2, 2);
    stroke(c, IRON.deep, [[20, 30], [26, 25], [33, 33]], 2); rect(c, IRON.light, 24, 26, 2, 1);
    for (let k = 0; k < 4; k++) bag(c, 2 + k * 12, 30 + (k % 2), 12, 7, GREY);
    return;
  }
  blob(c, CONC.deep, dome);
  blob(c, CONC.dark, [[7, 31], [8, 19], [15, 10], [26, 7], [37, 10], [44, 19], [45, 31]]);
  blob(c, CONC.base, [[8, 28], [9, 19], [16, 11], [26, 8], [30, 9], [26, 28]]);
  onto(c, () => {
    poly(c, CONC.light, [[8, 26], [9, 18], [16, 10], [22, 8], [14, 20], [12, 28]]);
    stroke(c, CONC.rim, [[8, 22], [12, 14], [20, 8]], 1);
    poly(c, CONC.deep, [[36, 8], [48, 18], [48, 34], [34, 34]]);
    for (const [x, y] of [[18, 14], [30, 12], [24, 18], [36, 16], [14, 24]]) rect(c, CONC.dark, x, y, 1, 1);
    stroke(c, CONC.deep, [[28, 6], [30, 11], [29, 15]], 1);
  });
  // the firing slit, glowing, and the gun's barrel jacket poking out at us
  poly(c, '#07060a', [[11, 19], [41, 19], [39, 26], [13, 26]]);
  rect(c, EMBER[0], 13, 21, 26, 4); rect(c, EMBER[1], 14, 22, 24, 2); rect(c, EMBER[2], 18, 22, 6, 1); rect(c, EMBER[2], 30, 22, 5, 1);
  rect(c, CONC.rim, 11, 18, 14, 1);
  oval(c, IRON.deep, 26, 26, 5, 4); oval(c, IRON.base, 25.5, 25.5, 4, 3); oval(c, IRON.deep, 26, 26.5, 2.4, 1.8); rect(c, EMBER[3], 25, 26, 2, 1);
  for (const a of [0.6, 1.6, 2.6, 3.6, 4.6, 5.6]) rect(c, IRON.light, 26 + Math.cos(a) * 3.4, 25.5 + Math.sin(a) * 2.6, 1, 1);
  // the sandbag skirt
  for (let k = 0; k < 4; k++) bag(c, 1 + k * 12.5, 29 + (k % 2), 13, 8, GREY);
};

// A coil of barbed wire on two stakes, steel lit by the flare. It stops the
// tank. 44 x 22.
function paintWire(c) {
  for (const x of [4, 40]) { stroke(c, '#22180f', [[x, 21], [x + (x < 20 ? -1 : 1), 2]], 2); rect(c, '#8a7458', x - 1, 2, 1, 3); }
  // back halves of the loops first, dark, then the front halves in bright steel
  const loops = 8, at = k => 5 + k * 4.8;
  for (const front of [false, true]) for (let k = 0; k < loops; k++) {
    for (let a = 0; a < Math.PI * 2; a += 0.08) {
      const isFront = Math.sin(a + 0.9) > 0;
      if (isFront !== front) continue;
      const px = at(k) + Math.cos(a) * 5.5, py = 12 + Math.sin(a) * 8;
      rect(c, front ? (Math.sin(a) < -0.2 ? '#d6e6de' : '#7e8c88') : '#2e2a26', px, py, 1, 1);
    }
  }
  for (let k = 0; k < loops; k++) for (const [dx, dy] of [[-2, -7], [3, 6], [5, -2]]) { rect(c, '#1c1814', at(k) + dx - 1, 12 + dy, 3, 1); rect(c, '#1c1814', at(k) + dx, 12 + dy - 1, 1, 3); }
}

// The slow tank, seen from behind as it grinds toward their line. Its two tracks
// run the length of the hull and the guns stick out of the side boxes.
// TANK_W x TANK_H.
function paintTank(c) {
  // the tracks, with the front horns striped so it reads as ours
  for (const x of [3, 44]) {
    const lit = x < 10;
    rect(c, '#18150f', x, 8, 13, 54); oval(c, '#18150f', x + 6.5, 8, 6.5, 6); oval(c, '#18150f', x + 6.5, 62, 6.5, 3);
    rect(c, '#3a3428', x + 1, 6, 11, 56);
    for (let y = 6; y < 62; y += 3) { rect(c, '#5a5240', x + 1, y, 11, 1); rect(c, '#221e16', x + 1, y + 2, 11, 1); }
    rect(c, lit ? OLIVE.hi : '#4a4434', x, 8, 1, 50);
    for (const [y, col] of [[6, '#e8e4d8'], [9, '#c4302a'], [12, '#e8e4d8']]) rect(c, col, x + 1, y, 11, 3);
    rect(c, '#4a3826', x + 1, 54, 11, 8);    // mud caked on the back
    for (let k = 0; k < 4; k++) rect(c, '#6a5038', x + 2 + k * 3, 54 + (k % 2) * 2, 2, 1);
  }
  // the hull between the tracks
  rect(c, OLIVE.deep, 15, 12, 30, 50);
  rect(c, OLIVE.dark, 16, 14, 28, 46);
  rect(c, OLIVE.base, 17, 16, 26, 30);
  onto(c, () => {
    rect(c, OLIVE.light, 17, 16, 9, 30);
    rect(c, OLIVE.dark, 36, 16, 7, 30);
    rect(c, OLIVE.hi, 17, 16, 26, 1);
    const m = rnd(4);
    for (let i = 0; i < 26; i++) rect(c, m() < 0.5 ? '#4a3826' : '#3a2c1e', 16 + m() * 28, 36 + m() * 12, 1 + m() * 3, 1);
    for (let y = 22; y < 46; y += 8) rect(c, OLIVE.dark, 17, y, 26, 1);
    for (let y = 18; y < 46; y += 4) { rect(c, OLIVE.dark, 19, y, 1, 1); rect(c, OLIVE.dark, 41, y, 1, 1); }
  });
  // the cab up front with its vision slits, and the roof hatch
  rect(c, OLIVE.deep, 21, 6, 18, 12); rect(c, OLIVE.base, 22, 7, 16, 10); rect(c, OLIVE.hi, 22, 7, 16, 1); rect(c, OLIVE.light, 22, 8, 5, 9);
  rect(c, '#0e100a', 24, 10, 12, 2); rect(c, '#d8e8a0', 25, 10, 2, 1);
  oval(c, OLIVE.deep, 30, 32, 6, 4); oval(c, OLIVE.dark, 30, 31, 5, 3); rect(c, OLIVE.hi, 27, 30, 3, 1);
  // the back wall: a door, exhaust pipes and the tow hook
  rect(c, '#1c2010', 16, 46, 28, 16); rect(c, '#2e3618', 17, 47, 26, 14);
  rect(c, '#1c2010', 25, 49, 10, 11); rect(c, '#3e4822', 26, 50, 8, 9); rect(c, OLIVE.light, 26, 50, 1, 9); rect(c, '#c8b060', 32, 54, 1, 2);
  for (const x of [19, 39]) { rect(c, '#14120e', x, 44, 3, 8); rect(c, '#5a5048', x, 44, 1, 8); rect(c, '#14120e', x - 1, 42, 5, 2); }
  rect(c, '#14120e', 28, 61, 4, 3);
  // the gun boxes on each side
  for (const s of [-1, 1]) {
    const x = s < 0 ? 0 : 51;
    rect(c, OLIVE.deep, x, 24, 9, 18); rect(c, s < 0 ? OLIVE.light : OLIVE.dark, x + 1, 25, 7, 16);
    rect(c, s < 0 ? OLIVE.hi : OLIVE.base, x + 1, 25, 7, 1);
    stroke(c, '#14120e', [[x + 4.5, 26], [x + 4.5 + s * 2, 16]], 2); rect(c, '#8a8a7a', x + 4 + s * 2, 16, 1, 1);
  }
}

// A storm trooper coming over the top: steel helmet, field-grey coat, rifle with
// a bayonet, rim lit by the flare. 18 x 26.
function paintTrooper(c) {
  for (const x of [5, 10]) { rect(c, '#24241e', x, 18, 4, 7); rect(c, '#4a4a40', x, 18, 1, 6); rect(c, '#14120e', x, 24, 4, 2); }
  poly(c, '#5a6460', [[3, 20], [4, 10], [14, 10], [15, 20]]);
  rect(c, '#808c86', 4, 11, 4, 9); rect(c, '#c4d4cc', 4, 11, 1, 8); rect(c, '#2e3432', 12, 11, 3, 9);
  rect(c, '#1e1c18', 3, 15, 12, 2); rect(c, '#8a7a4a', 8, 15, 2, 2);
  rect(c, '#2a2a22', 13, 12, 3, 5);                 // the bag on his hip
  rect(c, '#b08a6c', 7, 6, 5, 4); rect(c, '#5a4234', 7, 8, 5, 2);
  poly(c, '#1e2024', [[2, 8], [3, 3], [9, 0], [15, 3], [16, 8], [13, 7], [5, 7]]);
  rect(c, '#626a6e', 4, 3, 5, 1); rect(c, '#c4d4cc', 5, 2, 3, 1);
  stroke(c, '#3a2a1a', [[1, 21], [15, 7]], 2); stroke(c, '#d8e4e0', [[15, 7], [17, 3]], 1);
}

// The letter tucked into our sandbags ("The front is a cage..."). 16 x 12.
function paintLetter(c) {
  poly(c, '#d8ccaa', [[1, 3], [14, 1], [15, 10], [2, 11]]);
  poly(c, '#f2e8c8', [[2, 3], [13, 2], [14, 9], [3, 10]]);
  for (const y of [4, 6, 8]) rect(c, '#7a6a52', 4, y, 8, 1);
  rect(c, '#b83a2a', 11, 7, 2, 2);
}

// The flare hanging from its little parachute. 12 x 20.
function paintFlare(c) {
  poly(c, '#a8b8ac', [[1, 6], [3, 2], [6, 1], [9, 2], [11, 6]]); rect(c, '#e0ece2', 3, 2, 4, 1);
  for (const x of [2, 6, 10]) stroke(c, '#7a8a80', [[x, 6], [6, 13]], 1);
  oval(c, '#eafff0', 6, 15, 3, 3); oval(c, '#ffffff', 6, 15, 1.5, 1.5);
}

// The moving layer: rain, smoke drifting over the field, the flare's halo
// breathing and drips in the puddles. f counts animation frames.
function paintWeather(c, f) {
  const r = rnd(31);
  // smoke
  for (let i = 0; i < 6; i++) {
    const x = ((r() * W + f * (0.3 + r() * 0.4)) % (W + 160)) - 80, y = 110 + r() * 90;
    c.globalAlpha = 0.07; oval(c, '#8a8a80', x, y, 50 + r() * 40, 9 + r() * 6);
    c.globalAlpha = 0.05; oval(c, '#b0b4a8', x - 10, y - 3, 30 + r() * 20, 5);
  }
  // the flare and its halo
  const fy = FLARE.y + Math.sin(f / 15) * 1.5, k = 1 + Math.sin(f / 3) * 0.06;
  glow(c, FLARE_LIT, FLARE.x, fy + 4, 34 * k, 24 * k, 7, 0.07);
  // rain
  c.globalAlpha = 0.32;
  for (let i = 0; i < 150; i++) {
    const x = (r() * (W + 40) - f * 2 + 4000) % (W + 40) - 20, y = (r() * H + f * 9) % H, len = 4 + r() * 5;
    stroke(c, i % 3 ? '#8ea4ac' : '#c4d6d8', [[x, y], [x - len * 0.3, y + len]], 1);
  }
  c.globalAlpha = 0.6;
  for (let i = 0; i < 24; i++) { const x = r() * W, y = 112 + r() * 140; if ((f + i * 3) % 12 < 3) rect(c, '#b8cccc', x, y, 2, 1); }
  c.globalAlpha = 1;
}

// A fresh American soldier coming up out of our trench: flat steel helmet,
// khaki coat, rifle carried forward. Warm colours, so he never reads as one of
// theirs. 16 x 24.
// What the heroes stand on instead of a boat: a splash of mud. 26 x 8.
function paintBoots(c) {
  oval(c, '#1a1210', 13, 4, 12, 3); oval(c, '#3a2c20', 12, 3.5, 9, 2); rect(c, '#6a5640', 6, 2, 5, 1); rect(c, '#7ea89a', 16, 4, 3, 1);
}

function paintAlly(c) {
  for (const x of [4, 9]) { rect(c, '#4a3e26', x, 17, 4, 6); rect(c, '#6e5e3a', x, 17, 1, 5); rect(c, '#1e160e', x, 22, 4, 2); }
  poly(c, '#8a7a4a', [[2, 18], [3, 9], [13, 9], [14, 18]]);
  rect(c, '#b4a46a', 3, 10, 4, 8); rect(c, '#e2d49a', 3, 10, 1, 7); rect(c, '#5a4e2e', 11, 10, 3, 8);
  rect(c, '#3a2e1a', 2, 14, 12, 2); rect(c, '#c8a050', 7, 14, 2, 2);
  rect(c, '#c89a74', 6, 5, 5, 4); rect(c, '#7a5440', 6, 7, 5, 2);
  // the flat, wide-brimmed helmet
  rect(c, '#3e4426', 1, 4, 15, 2); rect(c, '#6a7444', 3, 2, 10, 2); rect(c, '#a4ae78', 4, 2, 4, 1);
  stroke(c, '#4a3018', [[0, 13], [15, 6]], 2); stroke(c, '#e6ece0', [[15, 6], [16, 4]], 1);
}

// ---------------------------------------------------------------- the fight

// Where things are. The open middle runs from their wire to our sandbags.
const OPEN_TOP = FIELD.top, OPEN_BOTTOM = OUR_LINE + 2;
const GUN = { x: 240, y: 70 };
const LETTER = { x: 392, y: OUR_LINE + 10 };
const TANK_START = 196, TANK_END = 158;       // the tank's centre, from our parapet to their wire
const TANK_GO = 4, TANK_CREEP = 1.3, TANK_RUSH = 12;   // pixels a second: with a hero behind, alone, in the last push
const COVER_X = 27, COVER_Y0 = 8, COVER_Y1 = 78;       // the patch behind a tank the guns cannot reach
// How close you must be for a shot to count. From farther it bounces off.
const NEST_RANGE = 100, GUN_RANGE = 100, PUSH_RANGE = 120;
// Hits each hero adds to a job, so the team works longer but nobody waits.
const NEST_HITS = 4, GUN_HITS = 10, PUSH_HITS = 6;
const HOLD_MS = 30000, PENALTY_MS = 2000, HOLD_PART = 40;   // phase 3: the hold fills the first 40% of the bar
const TROOPER_MS = 1700;

let ST = null;

const lanesFor = G => (G.teamSize() >= 3 ? [168, 312] : [240]);
const solo = G => G.teamSize() <= 1;
const from = h => ({ x: h.x, y: h.y - 14 });
const near = (h, p, r) => Math.hypot(p.x - h.x, p.y - (h.y - 14)) <= r;
const sumOf = (G, key, i) => G.theirs(key).reduce((a, v) => a + (i == null ? (+v || 0) : (v && +v[i]) || 0), 0);

// ---------- the tank and its cover ----------

const coverOf = (t, p) => Math.abs(p.x - t.x) <= COVER_X && p.y - t.y >= COVER_Y0 && p.y - t.y <= COVER_Y1;
const covered = p => !!ST && ST.tanks.some(t => coverOf(t, p));
const inTrench = p => p.y >= OPEN_BOTTOM;

function makeTank(G, x, y) {
  const img = G.add.image(x, y, 'anim_st_tank').setDepth(y + 30);
  const shade = G.add.ellipse(x + 2, y + 31, 66, 12, 0x05040a, 0.5).setDepth(6);
  return { x, y, img, shade, moving: false, puff: 0, gun: 1600, stuck: false };
}

// The wire coil in front of a tank, if any, and where the tank has to stop for it.
function wireAhead(t) {
  return ST.wires.filter(w => !w.dead && Math.abs(w.x - t.x) < 20 && w.y < t.y).sort((a, b) => b.y - a.y)[0] || null;
}
const stopFor = w => w.y + 42;

function stepTanks(G, dt) {
  const heroes = G.heroes();
  ST.tanks.forEach(t => {
    const w = ST.push ? null : wireAhead(t);
    const stop = Math.max(TANK_END, w ? stopFor(w) : TANK_END);
    const behind = heroes.some(h => coverOf(t, h));
    const v = ST.push ? TANK_RUSH : behind ? TANK_GO : TANK_CREEP;
    const was = t.y;
    if (ST.phase === 3 && !ST.push) { /* the rush pins it down */ }
    else if (t.y > stop) t.y = Math.max(stop, t.y - v * dt / 1000);
    t.moving = t.y < was - 0.001;
    // stopped by wire: say so once, the first time
    const stuck = !!w && t.y <= stop + 0.01;
    if (stuck && !t.stuck && !ST.saidWire) { ST.saidWire = true; floatText(G, t.x, w.y - 22, 'Wire! Shoot it', '#ffd75e'); }
    t.stuck = stuck;
    tankView(G, t);
  });
}

function tankView(G, t) {
  const bob = t.moving ? Math.round(Math.sin(G.clock / 90) * 0.6) : 0;
  t.img.setPosition(Math.round(t.x), Math.round(t.y) + bob).setDepth(t.y + 30);
  t.shade.setPosition(t.x + 2, t.y + 31);
  if (t.moving) {
    t.puff -= 16;
    if (t.puff <= 0) { t.puff = 260; burst(G, t.x + (Math.random() < 0.5 ? -10 : 10), t.y + 16, 0x5a5650, 2, 10); }
  }
}

// The hero cannot walk through a tank: it is pushed out of the hull.
function bump(G) {
  const h = G.hero;
  ST.tanks.forEach(t => {
    const l = h.x - (t.x - 27), r = t.x + 27 - h.x, u = h.y - (t.y - 31), d = t.y + 27 - h.y;
    if (l <= 0 || r <= 0 || u <= 0 || d <= 0) return;
    const m = Math.min(l, r, u, d);
    if (m === l) h.x -= l; else if (m === r) h.x += r; else if (m === u) h.y -= u; else h.y += d;
  });
}

// ---------- the wire ----------

function makeWire(G, x, y) {
  const img = G.add.image(x, y, 'anim_st_wire').setScale(1.25).setDepth(y + 10);
  const shade = G.add.ellipse(x + 2, y + 10, 50, 6, 0x05040a, 0.35).setDepth(5);
  return { x, y, img, shade, hits: 0, dead: false };
}
const wireNeed = G => 2 + G.teamSize();
const wireHits = (G, w) => w.hits + sumOf(G, 'w', ST.wires.indexOf(w));

function cutWire(G, w) {
  w.dead = true;
  burst(G, w.x, w.y, 0xd6e6de, 14, 26);
  sfx.play('crack');
  G.tweens.add({ targets: [w.img, w.shade], alpha: 0, duration: 300 });
  floatText(G, w.x, w.y - 16, 'wire cut', '#d6e6de', { quick: true });
}

// ---------- the nests and the big gun ----------

const nestNeed = G => NEST_HITS * G.teamSize();
const nestHits = (G, i) => ST.nests[i].hits + sumOf(G, 'n', i);
const nestsLeft = () => ST.nests.filter(n => !n.broken).length;

function breakNest(G, n) {
  n.broken = true;
  n.img.setTexture('anim_st_nest1');
  burst(G, n.x, n.y, 0xff8a3a, 18, 34);
  burst(G, n.x, n.y, 0x6c747a, 10, 24);
  sfx.play('boom');
  G.cameras.main.shake(220, 0.007);
  floatText(G, n.x, n.y + 30, 'nest wrecked', '#ffd75e');
}

const gunNeed = G => (ST.phase === 3 ? PUSH_HITS : GUN_HITS) * G.teamSize();
const gunHits = G => ST.gunHits + sumOf(G, 'g');
const gunRange = () => (ST.phase === 3 ? PUSH_RANGE : GUN_RANGE);

// Phase 3: the hold is shared, the team goes by whoever has held longest.
const teamHold = G => Math.max(ST.hold, ...G.theirs('h').map(v => +v || 0));

function progressOf(G) {
  if (!ST || ST.gone) return 100;
  if (ST.phase === 1) return ST.nests.reduce((a, n, i) => a + Math.min(1, nestHits(G, i) / nestNeed(G)), 0) * 100 / 3;
  if (ST.phase === 2) return Math.min(100, gunHits(G) * 100 / gunNeed(G));
  const held = Math.min(1, teamHold(G) / HOLD_MS) * HOLD_PART;
  return ST.push ? HOLD_PART + Math.min(1, gunHits(G) / gunNeed(G)) * (100 - HOLD_PART) : Math.min(HOLD_PART - 1, held);
}

// Alone, the health bar is set from the jobs too (with a team the arena asks progress()).
function sync(G) {
  if (G.team || G.over) return;
  const want = 100 - progressOf(G);
  if (want < G.hp - 0.01) G.damage(G.hp - want);
  else if (want > G.hp + 0.01) G.heal(want - G.hp);
}

// ---------- the sweeps ----------

// A machine-gun sweep rakes the open middle, from their wire down to our
// sandbags or back up. A red line warns where it starts and which way it goes.
function rake(G, dir) {
  const team = !solo(G);
  ST.rakes.push({ dir, y: dir > 0 ? OPEN_TOP : OPEN_BOTTOM, warn: team ? 1000 : 1200, speed: team ? 88 : 72, g: G.add.graphics().setDepth(3), hitMe: false });
  sfx.play('alert');
}

function rakeGap(r) {
  return ST.tanks.filter(t => r.y >= t.y - 33 && r.y <= t.y + COVER_Y1).map(t => [t.x - COVER_X, t.x + COVER_X, r.y < t.y + 30]);
}

function stepRakes(G, dt) {
  const h = G.hero;
  ST.rakes = ST.rakes.filter(r => {
    const g = r.g;
    g.clear();
    if (r.warn > 0) {
      r.warn -= dt;
      const on = Math.floor(r.warn / 110) % 2 ? 0.5 : 1;
      g.fillStyle(0xff3a2a, 0.12 * on).fillRect(0, r.y - 6, W, 12);
      g.fillStyle(0xff6a4a, on);
      for (let x = 2; x < W; x += 9) g.fillRect(x, r.y - 1, 5, 2);
      // arrows show which way it will rake
      for (const x of [14, 120, 240, 360, 466]) g.fillTriangle(x - 5, r.y + r.dir * 4, x + 5, r.y + r.dir * 4, x, r.y + r.dir * 11);
      if (r.warn <= 0) { sfx.play('rumble'); ST.firing = 260; }
      return true;
    }
    const was = r.y;
    r.y += r.dir * r.speed * dt / 1000;
    ST.firing = 200;
    const gaps = rakeGap(r);
    const lo = Math.min(was, r.y) - 4, hi = Math.max(was, r.y) + 4;
    if (!r.hitMe && !G.down && !G.frozen && h.y >= lo && h.y <= hi && !inTrench(h) && !covered(h)) {
      r.hitMe = true;
      const hearts = G.hearts;
      G.hurt();
      if (G.hearts < hearts) cutDown(G);
    }
    // the line of bullets, broken where a tank stands in the way
    const seg = (x0, x1) => {
      if (x1 <= x0) return;
      g.fillStyle(0xff4a2a, 0.22).fillRect(x0, r.y - 4 - r.dir * 3, x1 - x0, 6);
      g.fillStyle(0xffb050, 1).fillRect(x0, r.y - 1, x1 - x0, 2);
      g.fillStyle(0xfff0b0, 1);
      for (let x = x0 + ((G.clock / 12) % 7); x < x1; x += 7) g.fillRect(x, r.y - 1, 2, 1);
    };
    let x = 0;
    gaps.sort((a, b) => a[0] - b[0]).forEach(([a, b, onHull]) => {
      seg(x, a); x = Math.max(x, b);
      if (onHull && Math.random() < 0.5) burst(G, a + Math.random() * (b - a), r.y, 0xffe08a, 1, 8);
    });
    seg(x, W);
    if (Math.random() < 0.7) burst(G, Math.random() * W, r.y + 2, 0x7a6650, 1, 10);   // mud kicked up
    if (r.y < OPEN_TOP - 2 || r.y > OPEN_BOTTOM + 2) { g.destroy(); return false; }
    return true;
  });
  // muzzle flashes on every nest still firing
  ST.firing -= dt;
  ST.flashes.forEach((f, i) => {
    const live = ST.phase === 1 ? !ST.nests[i].broken : ST.phase === 2;
    f.setAlpha(ST.firing > 0 && live && Math.floor(G.clock / 50) % 2 ? 0.9 : 0);
  });
}

// The first time the guns catch you in the open, the history says why.
function cutDown(G) {
  if (ST.hinted) return;
  ST.hinted = true;
  say(G, 'Charging machine guns in the open was suicidal. Stay behind the tank.', 5000);
}

// ---------- gas and shells ----------

function gasCloud(G) {
  const left = ST.gasSide = !ST.gasSide;
  const x = left ? GAS[0].x + 10 : GAS[1].x - 10;
  ST.gases.push({ x, y: 112, vx: (left ? 1 : -1) * (14 + Math.random() * 6), vy: 9, age: 0, life: 11000 });
  sfx.play('whoosh');
}

function stepGas(G, dt) {
  const g = ST.gasFx, h = G.hero;
  g.clear();
  ST.gases = ST.gases.filter(s => {
    s.age += dt;
    s.x += s.vx * dt / 1000;
    s.y = Math.min(196, s.y + s.vy * dt / 1000);
    const grow = Math.min(1, s.age / 2500), fade = Math.min(1, (s.life - s.age) / 1500);
    s.rx = 14 + grow * 22; s.ry = 9 + grow * 10;
    const a = Math.max(0, fade);
    for (let k = 0; k < 4; k++) {
      const wob = Math.sin(G.clock / 500 + k * 1.7 + s.x / 30) * 5;
      g.fillStyle(k % 2 ? 0xc8dc5a : 0x9ab83a, 0.16 * a).fillEllipse(s.x + wob + (k - 1.5) * 9, s.y + Math.cos(k) * 3, s.rx * 1.3, s.ry * 1.3);
    }
    g.fillStyle(0xe4f08a, 0.12 * a).fillEllipse(s.x - 4, s.y - 3, s.rx, s.ry * 0.8);
    // breathing it in hurts, the thin edge of the cloud does not
    if (!G.down && !G.frozen && a > 0.3 && ((h.x - s.x) / s.rx) ** 2 + ((h.y - s.y) / s.ry) ** 2 < 0.6) G.hurt();
    return s.age < s.life && s.x > -60 && s.x < W + 60;
  });
}

// The big gun lobs a shell at a hero, leading them a little.
function bigShell(G, warn) {
  const hs = G.heroes();
  const p = hs.length ? hs[Math.floor(Math.random() * hs.length)] : { x: 240, y: 180 };
  const x = Phaser.Math.Clamp(p.x + (Math.random() - 0.5) * 50, 20, W - 20);
  const y = Phaser.Math.Clamp(p.y + (Math.random() - 0.5) * 30, OPEN_TOP + 6, 246);
  G.shell(GUN.x, GUN.y + 6, x, y, warn);
  ST.gunFlash = 220;
}

// ---------- storm troopers and reinforcements ----------

function trooper(G, x) {
  const img = G.add.image(x, OPEN_TOP - 6, 'anim_st_trooper').setDepth(OPEN_TOP);
  const shade = G.add.ellipse(x, OPEN_TOP + 6, 12, 4, 0x05040a, 0.45).setDepth(5);
  return { x, y: OPEN_TOP - 6, img, shade, v: 22 + Math.random() * 8, aim: x, think: 0 };
}

function dropTrooper(G, s, col = 0xc4d4cc) {
  burst(G, s.x, s.y - 8, col, 8, 18);
  s.img.destroy(); s.shade.destroy();
}

function stepTroopers(G, dt) {
  const h = G.hero, heroes = G.heroes();
  ST.troopers = ST.troopers.filter(s => {
    s.think -= dt;
    if (s.think <= 0) {
      s.think = 900;
      const prey = heroes.filter(p => Math.abs(p.y - s.y) < 120).sort((a, b) => Math.abs(a.x - s.x) - Math.abs(b.x - s.x))[0];
      s.aim = prey ? prey.x : s.aim;
    }
    s.x += Phaser.Math.Clamp(s.aim - s.x, -1, 1) * 16 * dt / 1000;
    s.y += s.v * dt / 1000;
    s.img.setPosition(Math.round(s.x), Math.round(s.y - 12 + Math.abs(Math.sin(G.clock / 110 + s.x)) * -1.5)).setDepth(s.y);
    s.shade.setPosition(s.x, s.y + 1);
    if (!G.down && Math.hypot(h.x - s.x, (h.y - s.y) * 1.3) < 13) { G.hurt(); dropTrooper(G, s); return false; }
    if (s.y >= OPEN_BOTTOM + 4) {
      ST.hold = Math.max(0, ST.hold - PENALTY_MS);
      floatText(G, s.x, OUR_LINE - 8, 'Into our trench! -2s', '#ff8a7a', { quick: true });
      sfx.play('bad');
      dropTrooper(G, s, 0xff8a7a);
      return false;
    }
    return true;
  });
  // each tank's side guns take the nearest trooper close to it
  ST.tanks.forEach(t => {
    t.gun -= dt;
    if (t.gun > 0) return;
    const s = ST.troopers.filter(s => Math.hypot(s.x - t.x, s.y - t.y) < 80).sort((a, b) => Math.hypot(a.x - t.x, a.y - t.y) - Math.hypot(b.x - t.x, b.y - t.y))[0];
    if (!s) { t.gun = 300; return; }
    t.gun = 1600;
    const side = s.x < t.x ? -26 : 26;
    const fx = ST.tracer;
    fx.clear().lineStyle(1, 0xfff0b0, 0.9).lineBetween(t.x + side, t.y - 8, s.x, s.y - 10);
    G.time.delayedCall(90, () => fx.clear());
    sfx.play('crack');
    ST.troopers = ST.troopers.filter(x => x !== s);
    dropTrooper(G, s);
  });
}

// Shots the others fired land on their own screens. A shot that went to one of
// our troopers takes that trooper down here too, so everyone's shots count.
function peerShots(G) {
  if (!G.team) return;
  G.team.peers().filter(p => p.ph === G.phase).forEach(p => {
    const k = p.k || 0, seen = ST.seenK[p.uid];
    ST.seenK[p.uid] = k;
    if (seen == null || k <= seen) return;
    const s = ST.troopers.filter(s => Math.hypot(s.x - p.tx, s.y - 12 - p.ty) < 18).sort((a, b) => Math.hypot(a.x - p.tx, a.y - p.ty) - Math.hypot(b.x - p.tx, b.y - p.ty))[0];
    if (s) { ST.troopers = ST.troopers.filter(x => x !== s); dropTrooper(G, s); }
  });
}

function reinforce(G) {
  ST.push = true;
  say(G, 'Fresh American troops arrive! The final push is on.', 4500);
  sfx.play('arrive');
  G.cameras.main.flash(300, 255, 236, 190);
  ST.troopers.forEach(s => G.tweens.add({ targets: [s.img, s.shade], y: OPEN_TOP - 10, alpha: 0, duration: 1400, onComplete: () => { s.img.destroy(); s.shade.destroy(); } }));
  ST.troopers = [];
  for (let k = 0; k < 8; k++) {
    const x = 40 + k * 57 + (Math.random() - 0.5) * 16;
    const img = G.add.image(x, OUR_LINE + 26, 'anim_st_ally').setDepth(OUR_LINE + 26);
    ST.allies.push(img);
    G.tweens.add({ targets: img, y: OPEN_TOP + 14 + (k % 3) * 10, duration: 5200 + k * 140, delay: k * 120 });
  }
}

// ---------- words over the field ----------

function say(G, line, ms = 4000) {
  ST.title.setText(line).setAlpha(1).setVisible(true);
  ST.titleLeft = ms;
}

function stepWords(G, dt) {
  ST.titleLeft -= dt;
  ST.title.setAlpha(Phaser.Math.Clamp(ST.titleLeft / 600, 0, 1));
  // the soldier's letter on our sandbags
  ST.letter.setY(LETTER.y + (ST.read ? 0 : Math.round(Math.sin(G.clock / 300))));
  ST.mark.setVisible(!ST.read).setY(LETTER.y - 14 + Math.sin(G.clock / 200) * 2);
  if (!ST.read && !G.down && Math.hypot(G.hero.x - LETTER.x, G.hero.y - LETTER.y) < 20) {
    ST.read = true;
    say(G, '"The front is a cage in which we must await fearfully whatever may happen." A German soldier', 6500);
    sfx.play('pickup');
  }
  const counter = ST.phase === 1 ? `Nests wrecked: ${3 - nestsLeft()}/3`
    : ST.phase === 2 ? 'Break the big gun up close'
    : ST.push ? 'Final push: break the big gun' : `Hold the line: ${Math.max(0, Math.ceil((HOLD_MS - teamHold(G)) / 1000))}s`;
  ST.counter.setText(counter);
}

// ---------- phase setup ----------

function clearPhase(G) {
  ST.rakes.forEach(r => r.g.destroy()); ST.rakes = [];
  ST.gases = []; ST.gasFx.clear();
  ST.troopers.forEach(s => { s.img.destroy(); s.shade.destroy(); }); ST.troopers = [];
  ST.allies.forEach(a => a.destroy()); ST.allies = [];
  ST.wires.forEach(w => { w.img.destroy(); w.shade.destroy(); }); ST.wires = [];
  ST.tanks.forEach(t => { t.img.destroy(); t.shade.destroy(); }); ST.tanks = [];
  ST.tracer.clear();
  ST.flashes.forEach(f => f.setAlpha(0));
  G.clearShells();
}

function startPhase(G, n) {
  ST.phase = n;
  ST.t = 0; ST.gunHits = 0; ST.hold = 0; ST.push = false; ST.firing = 0; ST.gunFlash = 0;
  ST.seenK = {};
  ST.rakeIn = 1600; ST.rakeDir = 1; ST.shellIn = 2400; ST.gasIn = 1800; ST.trooperIn = 800;
  ST.saidWire = n > 1;
  const lanes = lanesFor(G);
  ST.tanks = lanes.map(x => makeTank(G, x, n === 3 ? TANK_START + 4 : TANK_START));
  ST.wires = n === 1 ? lanes.map(x => makeWire(G, x, 140)) : n === 2 ? lanes.flatMap(x => [makeWire(G, x, 150), makeWire(G, x, 126)]) : [];
  ST.nests.forEach(nest => { if (n > 1) { nest.broken = true; nest.img.setTexture('anim_st_nest1'); } });
  ST.tanks.forEach(t => tankView(G, t));
}

// ---------- the exported fight ----------

export const stalemate = {
  name: 'The Endless Stalemate',
  phases: 3,
  home: { x: 240, y: 246 },
  area: { top: FIELD.top, bottom: FIELD.bottom },
  bossAt: { x: 240, y: 36 },
  teamHp: 0,   // the jobs grow with the team, not its health
  progress(G) { return ST ? progressOf(G) : null; },
  boss: null,
  winTitle: 'THE GUNS GO QUIET',
  recap: 'Charging trenches was suicidal. In 1918 storm troopers broke the stalemate, but tanks, counteroffensives and fresh American troops stalled Germany\'s last push. At least 10 million soldiers died.',
  lost: 'The open ground belongs to the machine guns. Stay behind the tank, then try again.',
  wonLine: time => `The deadlock broke: ${time}`,

  paint(G) {
    const A = G.A;
    A.image(A.bake('st_field', W, H, paintField));
    const body = A.bake('st_machine', W, 100, paintMachine, { outline: true });
    A.bake('st_gas', 44, 48, paintGasTanks, { outline: true });
    A.bake('st_nest0', 52, 38, paintNest(false), { outline: true });
    A.bake('st_nest1', 52, 38, paintNest(true), { outline: true });
    A.bake('st_wire', 44, 22, paintWire, { outline: true });
    A.bake('st_tank', TANK_W, TANK_H, paintTank, { outline: true });
    A.bake('st_trooper', 18, 26, paintTrooper, { outline: true });
    A.bake('st_ally', 17, 24, paintAlly, { outline: true });
    A.bake('st_boots', 26, 8, paintBoots);
    A.bake('st_letter', 16, 12, paintLetter, { outline: true });
    A.bake('st_flare', 12, 20, paintFlare, { outline: true });
    const gas = GAS.map(p => G.add.image(p.x, p.y, 'anim_st_gas'));
    const nests = NESTS.map(p => ({ ...p, img: G.add.image(p.x, p.y, 'anim_st_nest0'), hits: 0, broken: false }));
    const flashes = NESTS.map(p => G.add.ellipse(p.x, p.y + 6, 16, 6, 0xffd070, 0));
    const glow = G.add.ellipse(GUN.x, GUN.y, 34, 22, 0xff6a2a, 0);
    const eyes = [-1, 1].map(s => G.add.rectangle(240 + s * 19, 32, 22, 7, 0x0a080c, 0));
    this.boss = G.add.container(0, 0, [G.add.image(0, 0, body).setOrigin(0), ...gas, ...nests.map(n => n.img), ...flashes, glow, ...eyes]).setDepth(10);
    // the rain and smoke fall over everything on the field
    const weather = A.live(paintWeather);
    weather.setVisible(false);
    G.add.image(0, 0, weather.texture.key).setOrigin(0).setDepth(415);
    const flare = G.add.image(FLARE.x, FLARE.y, 'anim_st_flare').setDepth(12);
    const letter = G.add.image(LETTER.x, LETTER.y, 'anim_st_letter').setDepth(LETTER.y - 2);
    const mark = txt(G, LETTER.x, LETTER.y - 14, '!', { size: 12, ox: 0.5, oy: 0.5, color: '#ffe27a' }).setDepth(300).setStroke('#120a18', 3);
    const title = txt(G, W / 2, 24, '', { size: 12, ox: 0.5, oy: 0, color: '#ffe9b0', wrap: 430, align: 'center' }).setDepth(421).setStroke('#120a18', 3);
    const counter = txt(G, 6, H - 18, '', { size: 12, color: '#ffe27a' }).setDepth(421).setStroke('#120a18', 3);
    const gasFx = G.add.graphics().setDepth(405);
    const tracer = G.add.graphics().setDepth(300);
    this.view = { nests, flashes, glow, eyes, flare, letter, mark, title, counter, gasFx, tracer };
    ST = { ...this.view, phase: G.phase || 1, tanks: [], wires: [], rakes: [], gases: [], troopers: [], allies: [], titleLeft: 0 };
  },

  start(G) {
    ST = { ...this.view, phase: 1, t: 0, tanks: [], wires: [], rakes: [], gases: [], troopers: [], allies: [], seenK: {},
      gunHits: 0, hold: 0, push: false, firing: 0, gunFlash: 0, titleLeft: 0, hinted: false, read: false, gasSide: false, gone: false, downSeen: false };
    // the heroes cross on foot: no boat, just a splash of mud
    const hull = G.hero.list[G.hero.list.length - 1];
    hull.setTexture('anim_st_boots').setScale(1);
    startPhase(G, G.phase);
  },

  nextPhase(G) {
    clearPhase(G);
    startPhase(G, G.phase);
  },

  // Each phase shows its trick, then hands over.
  demo(G, done) {
    const n = G.phase;
    let t = 0;
    const at = (ms, fn) => { if (t >= ms && t - 30 < ms) fn(); };
    const length = { 1: 6400, 2: 6400, 3: 6000 }[n];
    const tank = ST.tanks[0];
    const ticking = G.time.addEvent({ delay: 30, loop: true, callback: () => {
      t += 30;
      if (n === 1) {   // a sweep rakes the field and breaks around the tank, which creeps forward
        at(30, () => say(G, 'At the Marne, Germany\'s quick win failed. Both sides dug in.', 6400));
        at(500, () => rake(G, 1));
        if (t > 1600 && t < 4000) tank.y = Math.max(stopFor(ST.wires[0]), tank.y - TANK_GO * 0.03);
        at(2900, () => floatText(G, tank.x + 64, tank.y + 20, 'Stay behind the tank', '#8ade6a'));
        at(4200, () => floatText(G, ST.wires[0].x, ST.wires[0].y - 20, 'Shoot the wire ahead', '#ffd75e'));
        at(5300, () => floatText(G, 240, 132, 'From far off, shots bounce. Get close.', '#c9c4d8'));
      } else if (n === 2) {   // a counterattack takes the ground back, then gas and shells
        at(30, () => say(G, 'Counterattack! The ground is lost again.', 2400));
        if (t < 1200) ST.tanks.forEach(k => { k.y = TANK_END + (TANK_START - TANK_END) * t / 1200; });
        at(1300, () => ST.wires.forEach(w => burst(G, w.x, w.y, 0xd6e6de, 8, 16)));
        at(2400, () => say(G, 'Artillery, machine guns, barbed wire and poison gas favored the defense.', 4000));
        at(2000, () => gasCloud(G));
        at(2800, () => G.shell(GUN.x, GUN.y + 6, 330, 190, 700));
        at(3600, () => G.shell(GUN.x, GUN.y + 6, 160, 170, 700));
        at(4600, () => floatText(G, 240, 120, 'The big gun only breaks up close', '#ffd75e'));
        if (t >= 1200) ST.wires.forEach(w => w.img.setAlpha(1));
        else ST.wires.forEach(w => w.img.setAlpha(0));
      } else {   // the 1918 rush: storm troopers pour over the top
        at(30, () => say(G, '1918: storm troopers broke the stalemate. Hold until help comes.', 6000));
        [400, 900, 1300, 1900, 2400].forEach((ms, k) => at(ms, () => ST.troopers.push(trooper(G, 80 + k * 80))));
        at(3400, () => floatText(G, 240, 196, 'Hold for 30 seconds', '#ffd75e'));
        stepTroopers(G, 30);
      }
      ST.tanks.forEach(k => tankView(G, k));
      stepRakes(G, 30);
      stepGas(G, 30);
      stepWords(G, 30);
      G.fire(30);
      if (t >= length) {
        ticking.remove();
        clearPhase(G);
        startPhase(G, n);
        done();
      }
    } });
  },

  targets(G) {
    const h = G.hero, list = [{ x: 240, y: 52, body: true, open: false }];
    ST.wires.filter(w => !w.dead).forEach(w => list.push({ x: w.x, y: w.y - 2, wire: w, open: true }));
    if (ST.phase === 1) ST.nests.filter(n => !n.broken).forEach(n => list.push({ x: n.x, y: n.y + 4, nest: n, open: near(h, n, NEST_RANGE) }));
    else if (ST.phase === 2 || ST.push) list.push({ x: GUN.x, y: GUN.y, gun: true, open: near(h, GUN, gunRange()) });
    ST.troopers.forEach(s => list.push({ x: s.x, y: s.y - 12, trooper: s, open: true }));
    return list;
  },

  hit(G, t) {
    if (ST.gone) return;
    const h = G.hero;
    if (t.body) {
      burst(G, t.x + (Math.random() - 0.5) * 40, t.y, 0x9c98a8, 4, 12);
      sfx.play('crack');
      if (G.clock - (ST.clang || 0) > 1200) { ST.clang = G.clock; floatText(G, t.x, t.y + 34, 'CLANG', '#c9c4d8', { quick: true }); }
      return;
    }
    if (t.wire) {
      const w = t.wire;
      if (w.dead) return;
      w.hits++;
      G.mine('w', ST.wires.map(x => x.hits));
      burst(G, w.x, w.y, 0xd6e6de, 5, 12);
      sfx.play('crack');
      w.img.setTint(0xffe0a0); G.time.delayedCall(80, () => w.img.clearTint());
      if (wireHits(G, w) >= wireNeed(G)) cutWire(G, w);
      return;
    }
    if (t.trooper) {
      const s = t.trooper;
      if (!ST.troopers.includes(s)) return;
      ST.troopers = ST.troopers.filter(x => x !== s);
      dropTrooper(G, s);
      sfx.play('crack');
      return;
    }
    // the nests and the gun: armour stops anything fired from far off
    const at = t.nest || GUN, range = t.nest ? NEST_RANGE : gunRange();
    if (!near(h, at, range)) {
      burst(G, t.x, t.y, 0x9c98a8, 5, 12);
      sfx.play('crack');
      if (G.clock - (ST.bounce || 0) > 1500) { ST.bounce = G.clock; floatText(G, t.x, t.y + 28, 'It bounces off. Get closer!', '#c9c4d8'); }
      return;
    }
    if (t.nest) {
      const nest = t.nest;
      if (nest.broken) return;
      nest.hits++;
      G.mine('n', ST.nests.map(x => x.hits));
      burst(G, t.x, t.y, 0xffd75e, 8, 18);
      sfx.play('crack');
      nest.img.setTint(0xffc0a0); G.time.delayedCall(80, () => nest.img.clearTint());
      if (nestHits(G, ST.nests.indexOf(nest)) >= nestNeed(G)) breakNest(G, nest);
    } else {
      ST.gunHits++;
      G.mine('g', ST.gunHits);
      burst(G, GUN.x, GUN.y, 0xffb050, 10, 22);
      sfx.play('crack');
      ST.glow.setAlpha(0.8); G.time.delayedCall(90, () => ST.glow.setAlpha(0));
      if (G.clock - (ST.ping || 0) > 1600) { ST.ping = G.clock; floatText(G, GUN.x + 40, GUN.y + 20, 'it cracks!', '#ffd75e', { quick: true }); }
    }
    sync(G);
  },

  update(G, dt) {
    const ph = ST.phase;
    ST.t += dt;
    // nests break once the team's hits add up, whoever fired the last one
    if (ph === 1) ST.nests.forEach((n, i) => { if (!n.broken && nestHits(G, i) >= nestNeed(G)) breakNest(G, n); });
    ST.wires.forEach(w => { if (!w.dead && wireHits(G, w) >= wireNeed(G)) cutWire(G, w); });

    stepTanks(G, dt);
    if (!G.down) bump(G);
    ST.flare.setPosition(FLARE.x + Math.sin(G.clock / 1400) * 3, FLARE.y + Math.sin(G.clock / 900) * 1.5);

    // the machine's attacks, by phase
    const team = !solo(G);
    if (ph < 3) {
      ST.rakeIn -= dt;
      if (ST.rakeIn <= 0) {
        const left = ph === 1 ? nestsLeft() : 1;
        ST.rakeIn = (ph === 1 ? [6400, 6400, 5200, 4200][left] : 6200) * (team ? 0.85 : 1);
        rake(G, ST.rakeDir); ST.rakeDir = -ST.rakeDir;
      }
    }
    if (ph >= 2) {
      ST.shellIn -= dt;
      if (ST.shellIn <= 0) {
        ST.shellIn = ph === 2 ? (team ? 2000 : 2600) : ST.push ? 3200 : 4400;
        bigShell(G, ph === 2 ? 1000 : 1100);
      }
    }
    if (ph === 2) {
      ST.gasIn -= dt;
      if (ST.gasIn <= 0) { ST.gasIn = team ? 5200 : 6500; gasCloud(G); }
    }
    if (ph === 3 && !ST.push) {
      ST.trooperIn -= dt;
      if (ST.trooperIn <= 0) {
        ST.trooperIn = TROOPER_MS / (0.55 + 0.45 * G.teamSize());
        ST.troopers.push(trooper(G, 30 + Math.random() * 420));
      }
      ST.hold += dt;
      G.mine('h', Math.round(ST.hold));
      if (teamHold(G) >= HOLD_MS) reinforce(G);
    }
    peerShots(G);
    stepTroopers(G, dt);
    stepRakes(G, dt);
    stepGas(G, dt);
    ST.gunFlash -= dt;
    if (ST.gunFlash > 0) ST.glow.setAlpha(0.6);
    else if (ST.glow.alpha > 0.5 && ST.gunFlash < -100) ST.glow.setAlpha(0);

    // knocked down: the history says why, once
    if (G.down && !ST.downSeen) { ST.downSeen = true; if (!ST.hinted) cutDown(G); }
    stepWords(G, dt);
    sync(G);
  },

  // The big gun goes quiet and the field falls silent.
  finale(G, done) {
    clearPhase(G);
    ST.gone = true;
    ST.counter.setText('');
    sfx.play('boom');
    G.cameras.main.shake(700, 0.01);
    G.cameras.main.flash(300, 255, 210, 170);
    ST.glow.setAlpha(0);
    ST.eyes.forEach(e => G.tweens.add({ targets: e, alpha: 1, duration: 1400 }));
    for (let i = 0; i < 16; i++) G.time.delayedCall(i * 170, () => {
      const p = [GUN, ...NESTS][i % 4];
      const puff = G.add.circle(p.x + (Math.random() - 0.5) * 16, p.y, 4, 0x8a8a80, 0.6).setDepth(14);
      G.tweens.add({ targets: puff, y: puff.y - 50, scale: 3.5, alpha: 0, duration: 1600, onComplete: () => puff.destroy() });
    });
    G.time.delayedCall(1200, () => say(G, 'The big gun goes quiet. The field falls silent.', 3200));
    G.time.delayedCall(4200, done);
  }
};

// For the watch page's bots.
export const SM = {
  GUN, NESTS, TANK_END, TANK_START, OPEN_BOTTOM, OUR_LINE, NEST_RANGE, GUN_RANGE, PUSH_RANGE, COVER_X,
  covered: p => covered(p), inTrench, near, coverOf,
  nestNeed: G => nestNeed(G), nestHits: (G, i) => nestHits(G, i), wireNeed: G => wireNeed(G), wireHits: (G, w) => wireHits(G, w),
  gunNeed: G => gunNeed(G), gunHits: G => gunHits(G), gunRange: () => gunRange(), wireAhead: t => wireAhead(t), stopFor
};

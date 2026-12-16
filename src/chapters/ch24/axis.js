// Chapter 24's boss, the Axis of Aggression. A made-up war machine that stands
// for a system of aggression, not for any real person, army or flag. It uses no
// real symbols, and the war's atrocities stay in the chapter text, never here.
// (Stearns ch24: WWII came from "deliberate aggressions" (p. 705), blitzkrieg
// was tanks and aircraft moving fast together (p. 708), the Soviets "retreated
// eastward rather than surrender" and moved industry across the Urals, winter
// stalled the drive east, and by 1943 the front was "overextended,
// undermanned, and vulnerable" (pp. 709-710).)
// Design: docs/boss-designs/ch24.md on the boss-designs branch.
//
// STAGE 1: this file holds the art only (the plain, the machine, its depots,
// the factory you carry, its ground markers, the bomber) and a stub script so
// it imports cleanly. The fight itself comes in stage 2.
//
// The look: a wide summer plain running west to east in the afternoon. The
// west (left) is where the machine comes from: a dark weather front over smoke
// on the horizon. The east (right) is ours: factories, a rail line and the
// blue Ural ridge behind them. Snow comes later in the fight.

import { W, H } from '../../config.js';
import { rect, poly, oval, blob, curve, stroke, rnd, wash, cloud, onto, mix } from '../../core/anime.js';
import { burst, floatText, txt } from '../../core/ui.js';
import { sfx } from '../../core/sfx.js';

export const FIELD = { top: 134, bottom: 254 };   // where heroes can walk
export const RAIL_Y = 124;                       // the rail line along the back of the plain
const SUPPLY = { core: '#fff0b0', glow: '#ffb43c', deep: '#c86a1c' };   // the supply line's light
const STEEL = { deep: '#1a1f2a', dark: '#2e3646', base: '#46526a', light: '#74829e', hi: '#b0bcd2' };
const HOT = { deep: '#7a1a10', base: '#e0461e', light: '#ff9a3a', core: '#ffe08a' };
const RED = { deep: '#4a0c14', base: '#8a1c24', light: '#c43a36' };   // its plain marker colour

function glow(c, col, x, y, rx, ry, n = 8, a = 0.06) {
  for (let i = n; i >= 1; i--) { c.globalAlpha = a; oval(c, col, x, y, rx * i / n, ry * i / n); }
  c.globalAlpha = 1;
}

// ---------------------------------------------------------------- the plain

function paintPlain(c) {
  const r = rnd(24), q = rnd(7);

  // the sky: clear summer blue to the east, warm at the horizon
  wash(c, ['#2e5a92', '#4a7cb4', '#7aa4cc', '#b4cce0', '#e8e0c8', '#f4dcb0'], 0, 96);
  // the sun, high in the east behind thin cloud
  glow(c, '#fff4d0', 410, 22, 150, 60, 12, 0.05);
  oval(c, '#fff6dc', 410, 22, 12, 12); oval(c, '#ffffff', 410, 22, 8, 8);
  // tall white summer clouds over the east, lit from the right
  cloud(c, 312, 40, 1.15, ['#94a8c4', '#d6e0ec', '#ffffff'], 11);
  cloud(c, 448, 52, 0.85, ['#9aaec8', '#dce4ee', '#ffffff'], 3);
  cloud(c, 214, 26, 0.7, ['#8ea4c2', '#cad8e8', '#f4f8ff'], 6);

  // the west: a dark front of cloud and smoke rolling in over a burning horizon
  for (let x = 0; x < 280; x++) {
    const k = Math.max(0, 1 - x / 280) ** 1.3;
    c.globalAlpha = 0.75 * k; rect(c, '#28243a', x, 0, 1, 96);
  }
  c.globalAlpha = 1;
  glow(c, '#ff8a3a', 70, 94, 170, 26, 10, 0.055);
  glow(c, '#ffc060', 50, 94, 70, 8, 6, 0.08);
  // smoke plumes rising soft and leaning east in the wind, into the front
  for (const [x, h, w] of [[22, 62, 11], [74, 52, 9], [128, 40, 7], [178, 26, 5]]) {
    for (let k = 0; k < h; k++) {
      const t = k / h, y = 92 - k, rr = 1.5 + w * t ** 0.8, dx = k * 0.6 + Math.sin(k / 8 + x) * 2.5;
      c.globalAlpha = 0.16; oval(c, mix('#6a4a44', '#3a3650', t), x + dx, y, rr, 3);
      c.globalAlpha = 0.08; oval(c, mix('#a06a50', '#5a5470', t), x + dx - rr * 0.3, y - 1, rr * 0.6, 2);
    }
    c.globalAlpha = 1;
    glow(c, '#ffb050', x, 93, 12, 3, 4, 0.22);
    rect(c, '#ffe08a', x - 1, 92, 3, 1);
  }
  // the front itself: a long low bank, lit violet on top and orange from the fires below
  const bank = [[-30, 40, 1.6, 4], [50, 30, 1.5, 7], [140, 42, 1.2, 2], [210, 54, 0.8, 9]];
  for (const [x, y, s, seed] of bank) glow(c, '#c0603a', x, y + 22 * s, 60 * s, 10 * s, 5, 0.06);
  for (const [x, y, s, seed] of bank) cloud(c, x, y, s, ['#1a1826', '#2e2a3e', '#504a66'], seed);

  // the Urals: a low blue ridge far off in the east
  const ridge = curve([[250, 96], [286, 84], [320, 78], [350, 72], [384, 76], [412, 66], [440, 70], [470, 62], [500, 70], [500, 96]], false, 8);
  poly(c, '#7c8cb4', [...ridge, [500, 96], [250, 96]]);
  const ridge2 = curve([[300, 96], [338, 86], [372, 82], [404, 80], [436, 78], [470, 74], [500, 80], [500, 96]], false, 8);
  poly(c, '#6a7aa2', [...ridge2, [500, 96], [300, 96]]);
  onto(c, () => { for (const [x, y] of [[352, 72], [412, 66], [470, 62]]) poly(c, '#a8b4d4', [[x - 2, y], [x + 14, y + 8], [x + 4, y + 10]]); });

  // the horizon: long lines of birch woods, dark far away
  rect(c, '#4e6a5a', 0, 90, W, 8);
  for (let x = -6; x < W; x += 5 + q() * 7) {
    const h = 3 + q() * 7, col = x < 200 ? '#3a4a46' : '#4a6656';
    oval(c, col, x, 92 - h / 2, 4 + q() * 4, h / 2 + 1);
  }
  for (let x = 220; x < W; x += 4 + q() * 9) if (q() < 0.6) rect(c, '#dcdcd0', x, 90 + q() * 5, 1, 2 + q() * 3);   // birch trunks

  // the far fields: strips of sunflower, wheat and grass, wider as they come close
  const bands = [[96, 4, '#7a9a5a'], [100, 4, '#d8b444'], [104, 5, '#8aaa60'], [109, 5, '#c8a84a'], [114, 6, '#7e9e58']];
  for (const [y, h, col] of bands) {
    rect(c, col, 0, y, W, h);
    for (let x = (y * 5) % 9; x < W; x += 3 + r() * 6) rect(c, mix(col, r() < 0.5 ? '#2e4a30' : '#fff0b0', 0.25), x, y + r() * h, 1 + r() * 3, 1);
  }
  for (let x = 0; x < W; x += 2 + r() * 3) if (r() < 0.7) { rect(c, '#f0c838', x, 100 + r() * 3, 1, 1); }   // sunflower heads
  // the west fields lie under the shadow of the front
  for (let x = 0; x < 220; x++) { c.globalAlpha = 0.5 * Math.max(0, 1 - x / 220) ** 1.2; rect(c, '#1e1c2a', x, 90, 1, 30); }
  c.globalAlpha = 1;

  // a lone farm in the middle distance, and a far village in the east
  const farm = (x, y, s, wall, roof) => {
    rect(c, wall, x, y - 6 * s, 12 * s, 6 * s);
    poly(c, roof, [[x - 2 * s, y - 6 * s], [x + 6 * s, y - 11 * s], [x + 14 * s, y - 6 * s]]);
    rect(c, '#3a2a1e', x + 3 * s, y - 4 * s, 2 * s, 2 * s); rect(c, '#3a2a1e', x + 8 * s, y - 4 * s, 2 * s, 2 * s);
  };
  farm(196, 110, 1, '#b89a74', '#6a4a36');
  farm(290, 104, 0.7, '#c4a888', '#7a5a40'); farm(302, 104, 0.6, '#c4a888', '#6a4a36');
  // a white church tower in that village
  rect(c, '#e8e2d4', 318, 92, 5, 12); poly(c, '#5a7a8a', [[317, 92], [320.5, 86], [324, 92]]);

  // birch trees standing whole between the far fields and the rail
  const birch = (x, base, h, seed) => {
    const b = rnd(seed);
    for (let k = 0; k < 7; k++) { const t = k / 6; oval(c, ['#3e5a2e', '#56763a', '#7a9640'][k % 3], x + 1 + (b() - 0.5) * 7, base - h + 3 + t * h * 0.45, 3 + b() * 2, 4 + b() * 2); }
    for (let k = 0; k < 7; k++) rect(c, b() < 0.5 ? '#b8c858' : '#d8b840', x + (b() - 0.5) * 8, base - h + 2 + b() * h * 0.5, 1, 1);
    rect(c, '#e8e6dc', x, base - h * 0.6, 2, h * 0.6); rect(c, '#9a9890', x + 1, base - h * 0.6, 1, h * 0.6);
    for (let y = base - h * 0.55; y < base; y += 3 + b() * 3) rect(c, '#2a2a2a', x, y, 2, 1);
    oval(c, '#3e5230', x + 3, base, 6, 1.5);
  };
  birch(150, 119, 26, 3); birch(160, 119, 22, 5); birch(290, 119, 24, 8); birch(342, 119, 20, 9);
  // the rail line along the back of the plain: gravel bed, sleepers, rails
  rect(c, '#8a7e6a', 0, RAIL_Y - 4, W, 8);
  rect(c, '#a89a80', 0, RAIL_Y - 4, W, 1);
  for (let x = 0; x < W; x += 5) rect(c, '#4a3a2a', x, RAIL_Y - 2, 3, 5);
  for (const y of [RAIL_Y - 2, RAIL_Y + 2]) { rect(c, '#3a3a40', 0, y, W, 1); rect(c, '#c8ccd4', 0, y - 1, W, 1); }
  // telegraph poles beside the line, with sagging wires
  const poles = [];
  for (let x = 14; x < W; x += 58) poles.push(x);
  for (let i = 0; i + 1 < poles.length; i++) for (const dy of [0]) {
    const a = poles[i], b = poles[i + 1];
    stroke(c, '#2e2a2a', curve([[a, 100 + dy], [(a + b) / 2, 104 + dy], [b, 100 + dy]], false, 6), 1);
  }
  for (const x of poles) { rect(c, '#3e2c20', x - 1, 98, 2, RAIL_Y - 100); rect(c, '#6a4a32', x - 1, 98, 1, RAIL_Y - 100); rect(c, '#3e2c20', x - 4, 100, 8, 1); }

  // the factory in the east, on our side: brick hall with a sawtooth roof and two stacks
  paintWorks(c, 362, RAIL_Y - 4);

  // the plain itself: calm sage grass, a little lighter in the middle
  wash(c, ['#7e9a5e', '#748e56', '#6a8450', '#5e7848', '#4e6640'], RAIL_Y + 4, H);
  for (let y = RAIL_Y + 5; y < H; y++) {
    const k = (y - RAIL_Y) / (H - RAIL_Y);
    for (let x = (y * 7) % 11 - 11; x < W; x += 5 + r() * (14 + k * 26)) {
      if (r() < 0.5) rect(c, r() < 0.55 ? mix('#5e7a48', '#4a623c', k) : mix('#8eaa68', '#7a9658', k), x, y, 2 + r() * (4 + k * 10), 1);
    }
  }
  // long furrows running west to east
  for (const y of [146, 162, 182, 206, 234]) {
    const k = (y - RAIL_Y) / (H - RAIL_Y);
    for (let x = 0; x < W; x += 2) if (Math.sin(x / 23 + y) > -0.7) rect(c, mix('#5a7244', '#46603a', k), x, y + Math.round(Math.sin(x / 60 + y) * 1.5), 2, 1);
    for (let x = 0; x < W; x += 2) if (Math.sin(x / 23 + y) > -0.2) rect(c, mix('#90ac6c', '#7c9a5e', k), x, y - 1 + Math.round(Math.sin(x / 60 + y) * 1.5), 2, 1);
  }
  // the dirt road the machine comes down: from the west edge, curving east
  const road = curve([[-10, 196], [80, 192], [170, 184], [260, 188], [350, 196], [420, 194], [490, 188]], false, 10);
  for (const [x, y] of road) { oval(c, '#7a6a4a', x, y + 1, 9, 5); }
  for (const [x, y] of road) { oval(c, '#a8946a', x, y, 8, 4); }
  for (const [x, y] of road) { if (r() < 0.6) rect(c, '#c4b088', x - 4 + r() * 6, y - 2 + r() * 3, 2 + r() * 3, 1); rect(c, '#8a7650', x - 3, y + 1, 1, 1); }
  for (const [x, y] of road) if (r() < 0.4) rect(c, '#6a5a3c', x - 2, y - 1 + (r() < 0.5 ? -1 : 2), 4, 1);   // old wheel ruts
  // tufts and small flowers, darker and taller near the front
  for (let i = 0; i < 160; i++) {
    const y = RAIL_Y + 8 + r() * (H - RAIL_Y - 8), k = (y - RAIL_Y) / (H - RAIL_Y), x = r() * W, h = 1 + k * 4;
    if (Math.abs(y - (192 + Math.sin(x / 70) * 6)) < 7) continue;
    stroke(c, mix('#4e6a3c', '#3a5230', k), [[x, y], [x - 1, y - h]], 1);
    stroke(c, mix('#90b06a', '#6e8e52', k), [[x + 1, y], [x + 2, y - h * 0.8]], 1);
    if (r() < 0.12) rect(c, r() < 0.5 ? '#f4e8c0' : '#e8c040', x + 1, y - h - 1, 1, 1);
  }
  // soft cloud shadows drifting over the plain
  for (const [x, y, rx, ry] of [[60, 160, 90, 16], [250, 236, 110, 14], [200, 146, 60, 8]]) { c.globalAlpha = 0.09; oval(c, '#1c2a1c', x, y, rx, ry); oval(c, '#1c2a1c', x + 10, y + 2, rx * 0.7, ry * 0.7); }
  c.globalAlpha = 1;
  // the sun warms the east of the plain, the front darkens the west
  for (let x = 0; x < W; x++) {
    const west = Math.max(0, 1 - x / 240) ** 1.6;
    c.globalAlpha = 0.34 * west; rect(c, '#1c1a2c', x, RAIL_Y + 4, 1, H - RAIL_Y - 4);
  }
  c.globalAlpha = 1;
  glow(c, '#fff0c0', 400, 168, 140, 50, 10, 0.022);
  // hay stooks by the rail line in the west, each with its shadow
  for (const [x, y] of [[40, 138], [70, 134], [118, 140], [252, 136]]) {
    oval(c, '#3a4a2c', x + 4, y + 1, 9, 2.5);
    poly(c, '#8a6a30', [[x - 7, y], [x - 3, y - 12], [x, y - 15], [x + 3, y - 12], [x + 7, y]]);
    poly(c, '#c8a04a', [[x - 6, y], [x - 3, y - 11], [x - 1, y - 14], [x + 1, y - 2]]);
    for (let k = -5; k <= 5; k += 2) rect(c, '#e0bc60', x + k * 0.6 - 1, y - 13 + Math.abs(k), 1, 3);
    rect(c, '#5a4420', x - 5, y - 7, 10, 1);
  }
  // clumps of sunflowers at the front corners, whole, framing the field
  const flower = (x, y, h, lit) => {
    stroke(c, '#3a5a2a', [[x, y], [x + 1, y - h]], 1);
    oval(c, '#4e7a36', x - 2, y - h * 0.5, 2, 1); oval(c, '#4e7a36', x + 3, y - h * 0.6, 2, 1);
    oval(c, '#b07a1a', x + 1, y - h, 4, 4); oval(c, lit ? '#ffd040' : '#e8b030', x + 1, y - h, 3.4, 3.4);
    oval(c, '#5a3a1a', x + 1.5, y - h + 0.5, 1.6, 1.6);
  };
  const fr = rnd(31);
  for (const [cx, n] of [[16, 7], [462, 8]]) for (let i = 0; i < n; i++) flower(cx + (fr() - 0.5) * 30, H - 2 - fr() * 6, 10 + fr() * 9, cx > 240);
  // a low dark rim of grass along the front edge, for depth
  for (let x = 0; x < W; x += 2) { const h = 3 + Math.abs(Math.sin(x * 0.37)) * 5; rect(c, '#2e4228', x, H - h, 2, h); }
  for (let x = 1; x < W; x += 5) rect(c, '#567a44', x, H - 4 - Math.abs(Math.sin(x * 0.37)) * 4, 1, 2);
  for (let y = H - 22; y < H; y++) { c.globalAlpha = 0.18 * (y - (H - 22)) / 22; rect(c, '#101a14', 0, y, W, 1); }
  c.globalAlpha = 1;
}

// The factory works on our side: whole, from roof to base, standing on the line.
function paintWorks(c, x0, base) {
  const BR = { deep: '#4a1e18', dark: '#6e2e22', base: '#9a4630', light: '#c46a48', hi: '#e8a07a' };
  // two tall stacks behind the hall, with pale smoke drifting east
  for (const [x, top] of [[x0 + 26, 22], [x0 + 70, 34]]) {
    poly(c, BR.deep, [[x - 6, base - 20], [x - 4, top], [x + 4, top], [x + 6, base - 20]]);
    poly(c, BR.base, [[x - 5, base - 20], [x - 3, top + 1], [x + 1, top + 1], [x + 1, base - 20]]);
    for (let y = top + 6; y < base - 22; y += 9) rect(c, BR.dark, x - 4, y, 9, 1);
    rect(c, '#2a1a18', x - 5, top - 2, 11, 3); rect(c, '#5a3a30', x - 5, top - 2, 11, 1);
    for (let k = 0; k < 8; k++) cloudlet(c, x + 4 + k * 6, top - 6 - k * 2.5, 3 + k * 0.9);
  }
  // the hall: brick walls under a sawtooth roof of glass
  const w = 112, hh = 34, top = base - hh;
  rect(c, BR.dark, x0, top, w, hh);
  rect(c, BR.base, x0, top, w - 8, hh);
  for (let y = top + 3; y < base; y += 4) for (let x = x0 + ((y / 4) % 2 ? 0 : 4); x < x0 + w - 8; x += 8) rect(c, BR.dark, x, y, 1, 1);
  onto(c, () => { rect(c, BR.light, x0, top, 2, hh); rect(c, BR.deep, x0 + w - 10, top, 10, hh); });
  for (let k = 0; k < 6; k++) {
    const sx = x0 + 2 + k * 18;
    poly(c, '#3a3e4a', [[sx, top], [sx + 6, top - 10], [sx + 18, top]]);
    poly(c, '#9ab8cc', [[sx + 1, top - 1], [sx + 6, top - 9], [sx + 6, top - 1]]);
    rect(c, '#e8f4ff', sx + 4, top - 6, 1, 3);
  }
  rect(c, '#2a2028', x0 - 2, top - 1, w + 4, 2);
  // tall windows lit warm, and big doors open to the rail line
  for (let k = 0; k < 5; k++) {
    const wx = x0 + 6 + k * 20;
    rect(c, BR.deep, wx - 1, top + 6, 10, 15);
    rect(c, '#f0b860', wx, top + 7, 8, 13); rect(c, '#ffe2a0', wx, top + 14, 8, 6);
    rect(c, BR.deep, wx + 3, top + 7, 1, 13); rect(c, BR.deep, wx, top + 12, 8, 1);
  }
  rect(c, '#1e1418', x0 + 44, base - 10, 22, 10);
  rect(c, '#ffcf80', x0 + 46, base - 8, 18, 8);
  rect(c, '#fff0c0', x0 + 50, base - 5, 10, 5);
  glow(c, '#ffd080', x0 + 55, base, 26, 6, 6, 0.06);
  // a water tower and a crane by the siding
  for (const dx of [-12, -4]) rect(c, '#3a2a24', x0 + dx, base - 26, 1, 26);
  oval(c, '#5a4a40', x0 - 8, base - 30, 8, 6); oval(c, '#7a6656', x0 - 9, base - 31, 6, 4);
  rect(c, '#4a3a34', x0 - 15, base - 36, 15, 2);
}

const cloudlet = (c, x, y, s) => { oval(c, '#b8b4b8', x, y + 1, s * 1.2, s * 0.7); oval(c, '#e6e2e2', x - 0.5, y, s, s * 0.6); rect(c, '#ffffff', x - s * 0.5, y - s * 0.3, s * 0.6, 1); };

// ---------------------------------------------------------------- the machine

// The Axis of Aggression, facing east (right). Long treads, a wedge hull, two
// swept wings that end in gun barrels, a slit visor, and a map table on its back
// with pins stuck in the ground it has grabbed. No real symbols anywhere.
export const BOSS_W = 172, BOSS_H = 116;
function paintBoss(c) {
  const ty = 90;   // top of the treads
  const SUN = '#e8e0cc', FIRE = '#e07a44';   // warm sun from the east, fire glow from the west
  // one raised wing: a fan of armoured plates on an arm, with a gun at the wrist
  const wing = (sx, sy, ex, ey, tx, tyy, tone, front) => {
    // long feather plates hang back from the arm, the longest at the tip
    const plates = 6;
    for (let k = plates - 1; k >= 0; k--) {
      const t = k / (plates - 1);
      const px = ex + (tx - ex) * t, py = ey + (tyy - ey) * t;          // root on the arm
      const len = 18 + t * 18, ang = 2.0 + t * 1.45;                     // a fan: hanging at the wrist, spread back at the tip
      const qx = px + Math.cos(ang) * len, qy = py + Math.sin(ang) * len;
      const nx = -Math.sin(ang) * 5, ny = Math.cos(ang) * 5;            // plate half-width
      const col = k % 2 ? tone.dark : tone.base;
      poly(c, tone.deep, [[px - nx * 1.3, py - ny * 1.3], [px + nx * 1.3, py + ny * 1.3], [qx + nx * 0.4, qy + ny * 0.4], [qx - nx * 0.6, qy - ny * 0.6]]);
      poly(c, col, [[px - nx, py - ny], [px + nx, py + ny], [qx + nx * 0.2, qy + ny * 0.2], [qx - nx * 0.4, qy - ny * 0.4]]);
      stroke(c, front ? SUN : tone.light, [[px - nx, py - ny], [qx - nx * 0.4, qy - ny * 0.4]], 1);
      if (front) rect(c, FIRE, qx - 1, qy, 2, 1);
    }
    // the arm's upper bone, wrist to tip
    stroke(c, tone.deep, [[ex, ey], [tx, tyy]], 5, 3);
    stroke(c, front ? SUN : tone.light, [[ex, ey - 2], [tx, tyy - 1]], 1);
    // the arm itself: shoulder to wrist
    stroke(c, tone.deep, [[sx, sy], [ex, ey]], 7, 5);
    stroke(c, tone.base, [[sx, sy - 1], [ex, ey - 1]], 4, 3);
    stroke(c, front ? SUN : tone.light, [[sx, sy - 3], [ex, ey - 3]], 1);
    oval(c, tone.deep, sx, sy, 6, 6); oval(c, tone.light, sx - 1, sy - 1, 3, 3);
    // the gun at the wrist, pointing east
    rect(c, tone.deep, ex - 4, ey - 5, 12, 9); rect(c, tone.base, ex - 3, ey - 4, 10, 4);
    stroke(c, tone.deep, [[ex + 6, ey - 1], [ex + 40, ey - 4]], 4);
    stroke(c, front ? SUN : tone.light, [[ex + 6, ey - 2], [ex + 38, ey - 5]], 1);
    rect(c, tone.deep, ex + 38, ey - 7, 6, 6); rect(c, HOT.base, ex + 43, ey - 6, 2, 4);
  };
  const FAR = { deep: '#12151c', dark: '#20252f', base: '#2e3544', light: '#4c566e' };
  wing(94, 46, 94, 16, 44, 4, FAR, false);
  // treads: a long low belt over road wheels
  const tl = 8, tr = 160;
  blob(c, STEEL.deep, [[tl, ty + 6], [tl + 8, ty - 2], [tr - 8, ty - 2], [tr, ty + 6], [tr - 6, ty + 21], [tl + 6, ty + 21]]);
  poly(c, '#2e2c2c', [[tl + 4, ty + 2], [tr - 4, ty + 2], [tr - 8, ty + 18], [tl + 8, ty + 18]]);
  for (let x = tl + 6; x < tr - 6; x += 4) { rect(c, '#57524e', x, ty, 2, 2); rect(c, '#4a4644', x + 1, ty + 19, 2, 2); }
  for (let k = 0; k < 8; k++) {
    const wx = tl + 16 + k * 18.5;
    oval(c, '#16161a', wx, ty + 10, 7, 6.5); oval(c, '#5c5a5a', wx, ty + 9, 5.5, 5); oval(c, '#2a2828', wx, ty + 10, 2, 2); rect(c, '#a8a29a', wx - 3, ty + 5, 4, 1);
  }
  for (let x = tl + 10; x < tr - 10; x += 7) rect(c, '#5a4a30', x, ty + 18, 3, 1);   // mud caught in the treads
  rect(c, '#6a7a4a', tl + 30, ty + 18, 2, 1); rect(c, '#6a7a4a', tl + 90, ty + 18, 2, 1);   // and grass
  // the hull: a low wedge with a ram at the nose, pointed east
  poly(c, STEEL.deep, [[16, ty + 2], [22, 58], [76, 48], [124, 50], [150, 62], [168, 80], [160, ty + 4]]);
  poly(c, STEEL.dark, [[20, ty], [26, 60], [76, 51], [122, 53], [148, 64], [164, 80], [156, ty + 2]]);
  poly(c, STEEL.base, [[26, 62], [76, 53], [120, 55], [146, 66], [100, 68], [32, 72]]);
  // the side armour: lit on top, falling into shade toward the treads
  poly(c, STEEL.base, [[24, 72], [148, 68], [160, 80], [158, ty - 1], [24, ty - 1]]);
  onto(c, () => {
    poly(c, STEEL.light, [[104, 54], [122, 54], [148, 66], [132, 68]]);
    poly(c, SUN, [[118, 54], [122, 54], [146, 65], [142, 65]]);
    stroke(c, STEEL.light, [[26, 72], [148, 68]], 1);
    poly(c, STEEL.dark, [[18, 84], [170, 84], [170, ty + 4], [18, ty + 4]]);
    for (let x = 52; x < 150; x += 32) stroke(c, STEEL.dark, [[x, 72], [x - 2, ty - 2]], 1);   // plate seams
    poly(c, STEEL.light, [[148, 68], [152, 68], [162, 80], [158, 80]]);
    for (let x = 32; x < 156; x += 10) rect(c, STEEL.hi, x, 86, 1, 1);   // rivets on the skirt
        stroke(c, FIRE, [[22, 62], [22, 86]], 1);   // the western fires catch its back edge
    // chevron plates on the ram
    for (let k = 0; k < 3; k++) stroke(c, STEEL.light, [[150 + k * 4, 68 + k * 4], [156 + k * 4, 76 + k * 3]], 1);
  });
  // side vents glowing with engine heat
  for (let k = 0; k < 5; k++) { rect(c, '#14080a', 38 + k * 15, 76, 11, 4); rect(c, HOT.base, 39 + k * 15, 77, 9, 2); rect(c, HOT.core, 40 + k * 15, 77, 3, 1); }
  // exhaust stacks at the back, hot at the tips
  for (const [x, y] of [[18, 62], [26, 56]]) { rect(c, STEEL.deep, x - 2, y - 14, 6, 14); rect(c, STEEL.light, x - 2, y - 14, 1, 14); rect(c, HOT.base, x - 1, y - 16, 4, 2); rect(c, HOT.core, x, y - 16, 2, 1); }
  // the map table on its back deck: a tilted board with a pale map and pins
  poly(c, '#24180f', [[34, 66], [38, 42], [88, 38], [92, 62]]);
  poly(c, '#5a3e2a', [[36, 64], [40, 44], [87, 40], [90, 60]]);
  poly(c, '#eadfbc', [[40, 61], [43, 46], [84, 43], [86, 58]]);
  blob(c, '#a8ba88', [[46, 50], [58, 47], [70, 49], [78, 46], [82, 52], [74, 57], [58, 59], [48, 57]]);
  blob(c, '#ccb282', [[54, 52], [64, 50], [70, 54], [62, 57]]);
  rect(c, '#9ab0c4', 41, 57, 9, 3); rect(c, '#9ab0c4', 79, 44, 5, 2);
  stroke(c, RED.base, [[46, 56], [60, 53], [76, 49]], 1);   // an arrow of advance
  poly(c, RED.base, [[76, 46], [81, 49], [75, 52]]);
  for (const [px, py] of [[50, 51], [62, 48], [68, 55], [78, 53]]) { rect(c, '#2a1a18', px, py - 3, 1, 4); rect(c, RED.light, px - 1, py - 5, 3, 2); }
  for (const [px, py] of [[37, 63], [40, 45], [86, 41], [89, 59]]) rect(c, '#d8b070', px, py, 1, 1);
  stroke(c, '#3a2a1e', [[88, 38], [94, 30]], 1); oval(c, '#e0b050', 95, 29, 3, 2); rect(c, '#fff0b0', 94, 30, 3, 1);   // a brass lamp
  // the head: a forward turret with a slit visor
  poly(c, STEEL.deep, [[100, 58], [104, 36], [128, 34], [146, 46], [144, 62], [108, 66]]);
  poly(c, STEEL.base, [[104, 58], [107, 38], [126, 37], [142, 47], [140, 60], [110, 63]]);
  onto(c, () => { poly(c, STEEL.light, [[120, 37], [128, 37], [142, 47], [134, 48]]); stroke(c, SUN, [[124, 37], [140, 46]], 1); poly(c, STEEL.dark, [[104, 54], [142, 56], [140, 64], [104, 64]]); });
  poly(c, '#0a0608', [[112, 44], [142, 46], [141, 53], [112, 52]]);
  rect(c, HOT.base, 114, 47, 26, 3); rect(c, HOT.light, 118, 47, 20, 2); rect(c, HOT.core, 126, 47, 9, 1);
  stroke(c, STEEL.deep, [[108, 38], [100, 12]], 2, 1); rect(c, HOT.light, 99, 10, 2, 2);   // antenna
  // the near wing, raised over the deck
  wing(110, 50, 118, 22, 70, 0, STEEL, true);
}

// Its long cast shadow. Drawn by itself so it can grow with each grab.
export const paintBossShadow = c => { c.globalAlpha = 0.45; oval(c, '#0a1008', 80, 14, 78, 12); c.globalAlpha = 0.3; oval(c, '#0a1008', 70, 14, 90, 14); c.globalAlpha = 1; };

// ---------------------------------------------------------------- props

// A supply depot on the line: crates and fuel drums on timbers, with a lamp on a
// pole that glows the line's colour. Broken: split crates, lamp out.
export const DEPOT_W = 40, DEPOT_H = 40;
const paintDepot = broken => c => {
  glow(c, broken ? '#000000' : SUPPLY.glow, 20, 33, 20, 6, 6, broken ? 0.05 : 0.08);
  rect(c, '#3a2a1c', 4, 31, 32, 5); rect(c, '#7a5a3a', 4, 31, 32, 2);   // the timber platform
  const crate = (x, y, w, h) => {
    rect(c, '#6a4a2a', x, y, w, h); rect(c, '#a87a48', x, y, w, 2); rect(c, '#4a321c', x + w - 2, y, 2, h);
    stroke(c, '#4a321c', [[x + 1, y + 2], [x + w - 2, y + h - 1]], 1); rect(c, '#c8985a', x + 1, y + 1, 1, h - 2);
  };
  const drum = (x, y) => {
    rect(c, '#3e4a3a', x, y, 7, 10); rect(c, '#5e6e56', x + 1, y, 2, 10); rect(c, '#28322a', x + 5, y, 2, 10);
    rect(c, '#1e261e', x, y + 3, 7, 1); rect(c, '#1e261e', x, y + 7, 7, 1); oval(c, '#7a8a70', x + 3.5, y, 3.5, 1.2);
  };
  if (!broken) {
    crate(6, 20, 12, 11); crate(18, 22, 10, 9); crate(10, 11, 10, 9);
    drum(28, 21);
    // the lamp post and its lamp
    rect(c, '#2a1e16', 31, 4, 2, 18); rect(c, '#2a1e16', 29, 4, 6, 1);
    oval(c, SUPPLY.deep, 34, 7, 3, 3); oval(c, SUPPLY.glow, 34, 7, 2, 2); rect(c, SUPPLY.core, 33, 6, 2, 2);
  } else {
    // split boards and a toppled drum, smoke still rising
    for (const [x, y, a] of [[6, 27, 0.3], [14, 29, -0.2], [22, 26, 0.6]]) stroke(c, '#5a3e24', [[x, y], [x + 9 * Math.cos(a), y + 9 * Math.sin(a) * 0.4]], 2);
    crate(10, 24, 9, 7);
    rect(c, '#3e4a3a', 24, 26, 10, 6); oval(c, '#7a8a70', 34, 29, 1.5, 3);
    rect(c, '#2a1e16', 31, 12, 2, 10); stroke(c, '#2a1e16', [[32, 12], [36, 8]], 1);
    for (let k = 0; k < 4; k++) oval(c, '#5a5660', 16 + k * 2, 20 - k * 5, 3 + k, 2 + k * 0.6);
  }
};

// The factory you carry east: a small works on a sledge, chimney smoking.
export const FACTORY_W = 30, FACTORY_H = 30;
function paintFactory(c) {
  rect(c, '#3a2a1c', 2, 25, 26, 2); stroke(c, '#5a4030', [[1, 24], [3, 27]], 1); stroke(c, '#5a4030', [[29, 24], [27, 27]], 1);   // the sledge
  rect(c, '#6e2e22', 4, 13, 22, 12); rect(c, '#9a4630', 4, 13, 18, 12); rect(c, '#c46a48', 4, 13, 1, 12);
  for (let y = 16; y < 25; y += 3) rect(c, '#6e2e22', 6 + (y % 2) * 3, y, 14, 1);
  for (let k = 0; k < 3; k++) { poly(c, '#3a3e4a', [[4 + k * 7, 13], [8 + k * 7, 7], [11 + k * 7, 13]]); poly(c, '#9ab8cc', [[5 + k * 7, 12], [8 + k * 7, 8], [8 + k * 7, 12]]); }
  rect(c, '#4a1e18', 21, 2, 4, 11); rect(c, '#9a4630', 21, 2, 2, 11);
  oval(c, '#e6e2e2', 24, 1.5, 3, 1.5);
  rect(c, '#f0b860', 7, 18, 4, 4); rect(c, '#f0b860', 14, 18, 4, 4); rect(c, '#ffe2a0', 7, 20, 4, 2);
  // a gear sign, so it reads as industry
  oval(c, '#e0b050', 23, 19, 3, 3); oval(c, '#6e2e22', 23, 19, 1, 1);
}

// The stake it plants on ground it grabs: a plain dark red pennant, no emblem.
export const MARKER_W = 14, MARKER_H = 24;
function paintMarker(c) {
  oval(c, '#1a2416', 5, 22, 4, 1.5);
  rect(c, '#2a2226', 4, 2, 2, 21); rect(c, '#6a5a60', 4, 2, 1, 21);
  poly(c, RED.base, [[6, 3], [13, 6], [6, 10]]);
  poly(c, RED.light, [[6, 3], [11, 5], [6, 5]]);
  rect(c, '#c8b8a0', 3, 1, 4, 2);
}

// The bomber that follows a rush down the same lane: a dark plane seen from
// above, no markings. Its shadow is drawn on the ground by the fight.
export const BOMBER_W = 64, BOMBER_H = 56;
function paintBomber(c) {
  const cy = 28;
  // the long wings, swept a little, with two engines each
  poly(c, STEEL.deep, [[26, 2], [34, 2], [42, cy - 3], [42, cy + 3], [34, 54], [26, 54], [30, cy + 3], [30, cy - 3]]);
  poly(c, STEEL.base, [[28, 4], [33, 4], [39, cy - 3], [32, cy - 3]]);
  poly(c, STEEL.dark, [[32, cy + 3], [39, cy + 3], [33, 52], [28, 52]]);
  stroke(c, STEEL.hi, [[33, 4], [39, cy - 4]], 1);
  // the body, nose east
  blob(c, STEEL.deep, [[4, cy], [12, cy - 4], [48, cy - 4], [60, cy], [48, cy + 4], [12, cy + 4]]);
  blob(c, STEEL.base, [[7, cy], [12, cy - 3], [48, cy - 3], [57, cy], [48, cy + 1], [12, cy + 1]]);
  stroke(c, STEEL.hi, [[14, cy - 2], [48, cy - 2]], 1);
  rect(c, '#9ab8cc', 52, cy - 1, 4, 2); rect(c, '#e8f4ff', 54, cy - 1, 1, 1);   // the glass nose
  // the tail
  poly(c, STEEL.deep, [[3, cy - 10], [9, cy - 10], [13, cy], [9, cy + 10], [3, cy + 10], [7, cy]]);
  rect(c, STEEL.light, 4, cy - 9, 4, 1);
  // engines with spinning props
  for (const y of [11, 19, 37, 45]) {
    rect(c, STEEL.dark, 33, y - 2, 11, 4); rect(c, STEEL.light, 33, y - 2, 11, 1);
    stroke(c, '#d8dce4', [[45, y - 4], [45, y + 4]], 1); rect(c, '#14080a', 32, y - 1, 1, 2);
  }
}

export const BOMB_W = 8, BOMB_H = 12;
function paintBomb(c) {
  poly(c, STEEL.deep, [[1, 1], [7, 1], [4, 4]]);
  oval(c, STEEL.dark, 4, 7, 3, 4); oval(c, STEEL.light, 3, 6, 1, 2);
}

// The clue at the far depot: a signpost with a paper notice nailed to it.
export const CLUE_W = 22, CLUE_H = 26;
function paintClue(c) {
  oval(c, '#1a2416', 11, 24, 7, 1.5);
  rect(c, '#3e2c20', 10, 10, 2, 14); rect(c, '#6a4a32', 10, 10, 1, 14);
  rect(c, '#4a3424', 1, 2, 20, 11); rect(c, '#7a5a3c', 1, 2, 20, 2);
  rect(c, '#f0e6c8', 3, 4, 16, 8);
  for (const y of [6, 8, 10]) rect(c, '#6a5a48', 5, y, 12 - (y === 10 ? 4 : 0), 1);
  rect(c, '#c43a36', 3, 4, 2, 2);
}

// A hero's feet: a soft shadow on the grass.
export const paintFoot = c => { c.globalAlpha = 0.4; oval(c, '#0c160a', 15, 6, 11, 3); c.globalAlpha = 1; };

// The supply line from where the machine started to where it stands now: a
// glowing band along the ground. k (0 to 1) is how stretched it is, so the line
// thins and dims as the machine pushes on.
export function drawSupply(c, pts, k = 0, f = 0) {
  if (pts.length < 2) return;
  const w = 6 - k * 3.5;
  stroke(c, '#2a1a10', pts.map(([x, y]) => [x, y + 2]), w + 2);
  c.globalAlpha = 0.35 - k * 0.15; stroke(c, SUPPLY.glow, pts, w + 6); c.globalAlpha = 1;
  stroke(c, SUPPLY.deep, pts, w);
  stroke(c, SUPPLY.glow, pts, Math.max(1, w - 2));
  // bright pulses run along it toward the machine
  let len = 0; const seg = [];
  for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push([len, d]); len += d; }
  for (let p = (f * 3) % 26; p < len; p += 26) {
    for (let i = 0; i < seg.length; i++) if (p >= seg[i][0] && p < seg[i][0] + seg[i][1]) {
      const t = (p - seg[i][0]) / seg[i][1], [ax, ay] = pts[i], [bx, by] = pts[i + 1];
      rect(c, SUPPLY.core, ax + (bx - ax) * t - 2, ay + (by - ay) * t - 1, 4, 2);
    }
  }
}

// ---------------------------------------------------------------- the seasons

// Late in the year (phase 2): the grass turns gold and brown, leaves fall.
function paintAutumn(c) {
  const r = rnd(41);
  for (let y = 96; y < H; y++) {
    if (y >= RAIL_Y - 4 && y < RAIL_Y + 4) continue;
    c.globalAlpha = y < RAIL_Y ? 0.2 : 0.26; rect(c, y < RAIL_Y ? '#c09040' : '#b07a34', 0, y, W, 1);
  }
  c.globalAlpha = 0.5;
  for (let i = 0; i < 260; i++) {
    const y = RAIL_Y + 6 + r() * (H - RAIL_Y - 8);
    rect(c, ['#c86a2a', '#e0a040', '#8a4a22'][i % 3], r() * W, y, 1 + (r() < 0.3 ? 1 : 0), 1);
  }
  c.globalAlpha = 1;
}

// Winter (phase 3): grey sky, snow over the fields and the plain. Grass and the
// road still show through a little, so the ground keeps its shape.
function paintSnow(c) {
  const r = rnd(53);
  for (let y = 0; y < 96; y++) { c.globalAlpha = 0.5 - y / 96 * 0.2; rect(c, '#7a8498', 0, y, W, 1); }
  for (let y = 88; y < RAIL_Y - 4; y++) for (let x = 0; x < W; x += 4) {
    c.globalAlpha = 0.78 * Math.max(0, Math.min(1, (360 - x) / 24));   // fades out behind the works
    if (c.globalAlpha > 0) rect(c, mix('#c8d2e0', '#e8eef6', (y - 88) / 32), x, y, 4, 1);
  }
  // snow caps on the works' roofs and the far ridge
  c.globalAlpha = 0.9;
  for (let k = 0; k < 6; k++) poly(c, '#f2f6fa', [[364 + k * 18, RAIL_Y - 38], [370 + k * 18, RAIL_Y - 48], [376 + k * 18, RAIL_Y - 38]]);
  rect(c, '#f2f6fa', 360, RAIL_Y - 40, 116, 2);
  const ridge = curve([[250, 96], [286, 84], [320, 78], [350, 72], [384, 76], [412, 66], [440, 70], [470, 62], [500, 70], [500, 96]], false, 8);
  c.globalAlpha = 0.5; poly(c, '#e4ecf4', [...ridge, [500, 96], [250, 96]]);
  c.globalAlpha = 0.7; for (const [x, y] of ridge) rect(c, '#f6f9fc', x - 2, y, 5, 2);
  // the plain under snow, a little blue in the shadows
  for (let y = RAIL_Y + 4; y < H; y++) {
    const k = (y - RAIL_Y) / (H - RAIL_Y);
    c.globalAlpha = 0.84; rect(c, mix('#e6edf4', '#cad6e4', k), 0, y, W, 1);
  }
  c.globalAlpha = 1;
  // drifts: soft humps lit on top, blue underneath
  for (let i = 0; i < 26; i++) {
    const x = r() * W, y = RAIL_Y + 14 + r() * (H - RAIL_Y - 20), w = 14 + r() * 26;
    c.globalAlpha = 0.5; oval(c, '#b4c2d6', x + 2, y + 2, w, 3);
    c.globalAlpha = 0.8; oval(c, '#f6f9fc', x, y, w * 0.9, 2.5);
  }
  // the road, a grey track of slush
  const road = curve([[-10, 196], [80, 192], [170, 184], [260, 188], [350, 196], [420, 194], [490, 188]], false, 10);
  c.globalAlpha = 0.45; for (const [x, y] of road) oval(c, '#9aa4b2', x, y, 7, 3);
  c.globalAlpha = 0.5; for (const [x, y] of road) if (r() < 0.5) rect(c, '#6e7888', x - 3, y + (r() < 0.5 ? -2 : 2), 4, 1);
  // grass poking through, and the dark rim at the front
  c.globalAlpha = 0.7;
  for (let i = 0; i < 140; i++) { const x = r() * W, y = RAIL_Y + 8 + r() * (H - RAIL_Y - 12); stroke(c, '#5a6a4e', [[x, y], [x - 1, y - 2 - r() * 2]], 1); }
  c.globalAlpha = 0.6; for (let x = 0; x < W; x += 2) { const h = 2 + Math.abs(Math.sin(x * 0.37)) * 4; rect(c, '#46563e', x, H - h, 2, h); }
  c.globalAlpha = 1;
}

// A ring round the bomb's landing spot, darker in the middle.
const paintBlast = c => { glow(c, '#ffb050', 16, 8, 16, 8, 6, 0.12); oval(c, '#ffe08a', 16, 8, 5, 3); };

// ---------------------------------------------------------------- the fight
//
// Three phases, one rule: overextension. Its front is nearly armored shut up
// close, and every push east stretches the glowing supply line behind it.
//  1 LIGHTNING WAR. It rolls out of the west in blitz rushes: a red lane, the
//    machine charges down it, and a bomber follows down the same lane. Its
//    front shrugs off shots. The job is to fall back east: carry the factories
//    on the plain across the Urals line on the right before a rush grabs them.
//    Every grab plants a marker and its shadow grows. (Solo 5 factories, 3 more
//    for each extra hero, counted for the team.)
//  2 OVEREXTENDED. It is deep in the east and its line runs all the way back
//    west, with supply depots on it (solo 4, one more per extra hero). Break a
//    depot (team hits) and the line goes dark from there: the machine stalls and
//    its front opens. The far depot is the root: a longer stall. A signpost there
//    quotes the book. Bombs and shells keep everyone moving.
//  3 WINTER. Snow builds up and slows everyone, the machine most, and its line
//    grows two new depots. Break every depot at once and the whole line goes
//    dark: a long stall with the front wide open. The line goes dark at the end.
// History (Stearns ch24, line numbers of chapter24-text.txt): "deliberate
// aggressions", lines 426-427; "aggression would succeed and at little cost",
// lines 433-434; blitzkrieg, "lightning war", tanks with aircraft and bombers,
// lines 647-650; the Soviets "retreated eastward rather than surrender" and
// industry moved across the Urals, lines 712-714; winter stalled the drive
// east and caught the invaders unprepared, lines 716-718; the 1943 front
// "overextended, undermanned, and vulnerable", lines 770-771; the United
// Nations, lines 1269-1270; the Cold War, lines 1303-1304.
// 1 to 4 players: every computer runs its own machine, aimed at its own hero.
// The team shares factories saved (phase 1) and hits on each depot (by number),
// so depots stand in the same places for everyone.

const SCALE = 0.8, FOOT = 111 / BOSS_H;            // the body is drawn smaller so lanes stay readable
const AREA = { top: FIELD.top, bottom: FIELD.bottom };
const EAST = 434;                                  // past here a factory is safe across the Urals
const LANE = { top: 150, bottom: 246, half: 15 };  // where rush lanes can run, and how wide
const TUNE = {
  1: { rest: 1600, warn: 1150, speed: 290, len: 230, adv: 46, cap: 226 },
  2: { rest: 2700, warn: 1150, speed: 240, len: 150, adv: 12, cap: 290, rain: 3600, shell: 4600 },
  3: { rest: 3400, warn: 1600, speed: 120, len: 110, adv: 0, cap: 300, rain: 2800, shell: 3800 }
};
// how long it stalls when a depot breaks, when the far (root) one breaks, and when every depot is down at once
const STALL = { 2: 4200, 3: 2400 }, ROOT_STALL = { 2: 7000, 3: 3600 }, DARK_STALL = 9000;
const REBUILD = { 2: 15000, 3: 21000 };
const DMG = { 2: { shut: 1, open: 3.2, dark: 3.2 }, 3: { shut: 1.2, open: 3.2, dark: 5 } };
const SNOW_SLOW = 0.28;                            // phase 3: heroes keep 72% of their speed
const CARRY_SLOW = 0.2;                            // a factory on your back slows you too
const BOMB_R = 17;

// The machine's path into the east, fixed so depots sit in the same places on
// every computer. It ends at the machine's back.
const PATH2 = [[-12, 198], [30, 172], [76, 152], [112, 166], [122, 206], [146, 236], [176, 228], [188, 196], [188, 178]];
const PATH3 = [[-12, 198], [30, 172], [76, 152], [112, 166], [122, 206], [146, 236], [182, 238], [214, 218], [238, 196], [238, 174]];
const START = { 1: { x: 78, y: 192 }, 2: { x: 250, y: 182 }, 3: { x: 300, y: 178 } };

const need = G => 5 + 3 * (G.teamSize() - 1);                  // factories to save in phase 1
const depotCount = (G, n) => Math.min(7, 4 + (G.teamSize() - 1)) + (n === 3 ? 2 : 0);
const depotNeed = G => (G.teamSize() > 1 ? 4 : 3);           // team hits to break one depot
const solo = G => G.teamSize() < 2;
const tune = G => {
  const t = TUNE[ST.phase] || TUNE[1];
  // every factory it grabs makes it bolder and faster (phase 1)
  const bold = 1 + Math.min(0.3, (ST.bold || 0) * 0.06);
  return { ...t, warn: t.warn * (solo(G) ? 1.15 : 1), speed: t.speed * bold * (solo(G) ? 0.85 : 1) };
};

// Hurt the hero, and if it landed, a carried factory falls.
function hurtMe(G) {
  const was = G.hearts, down = G.down;
  G.hurt();
  if (G.hearts < was || G.down !== down) dropFactory(G);
}

// ---------- small geometry ----------

function lengthOf(pts) { let n = 0; for (let i = 1; i < pts.length; i++) n += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return n; }
function pointAt(pts, s) {
  for (let i = 1; i < pts.length; i++) {
    const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    if (s <= d || i === pts.length - 1) { const t = d ? Math.min(1, s / d) : 0; return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * t, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * t]; }
    s -= d;
  }
  return pts[pts.length - 1];
}
// split a line at length s: the part before and the part after
function cutAt(pts, s) {
  const a = [pts[0]];
  let left = s, i = 1;
  for (; i < pts.length; i++) {
    const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    if (left <= d) break;
    left -= d; a.push(pts[i]);
  }
  if (i >= pts.length) return [a, []];
  const p = pointAt([pts[i - 1], pts[i]], left);
  return [[...a, p], [p, ...pts.slice(i)]];
}

const rear = () => [ST.b.x - 62, ST.b.y - 6];
const front = () => ({ x: ST.b.x + 34, y: ST.b.y - 44 });
const uidOf = G => (G.team ? G.team.uid : 'me');

// ---------- team numbers ----------

const savedAll = G => ST.saved + G.theirs('sv').reduce((a, v) => a + (+v || 0), 0);
function depotHits(G, i) {
  let n = ST.myDh[i] || 0;
  G.theirs('dh').forEach(o => { if (o && o[i]) n += +o[i] || 0; });
  return n;
}

function progressOf(G) {
  if (!ST) return 0;
  if (ST.phase === 1) return Math.min(100, savedAll(G) * 100 / need(G));
  return null;
}

// Alone, phase 1's bar follows the factories saved (with a team the arena asks progress()).
function syncSolo(G) {
  if (G.team || G.over || ST.phase !== 1) return;
  const want = 100 - progressOf(G);
  if (want < G.hp - 0.01) G.damage(G.hp - want);
}

// ---------- drawing the machine ----------

function placeBoss(G) {
  const b = ST.b;
  const shake = b.mode === 'rush' || b.mode === 'enter' ? Math.sin(G.clock / 30) : b.mode === 'stall' ? Math.sin(G.clock / 90) * 0.5 : 0;
  ST.body.setPosition(Math.round(b.x), Math.round(b.y + shake)).setDepth(b.y);
  ST.shadow.setPosition(Math.round(b.x - 6), Math.round(b.y - 2)).setScale(SCALE * (1 + Math.min(0.6, ST.grabs * 0.07)), SCALE);
  const stalled = b.mode === 'stall' || ST.gone;
  if (ST.flash > 0) ST.body.setTintFill(0xffffff);
  else if (stalled) ST.body.setTint(ST.phase === 3 ? 0xb8c4dc : 0xa8a8b8);
  else if (b.mode === 'aim') ST.body.setTint(Math.floor(G.clock / 120) % 2 ? 0xffc0b0 : 0xffffff);
  else ST.body.clearTint();
  // the front: a ring while it is open
  const f = front(), g = ST.ring.clear();
  if (stalled && !ST.gone) {
    const rr = 9 + Math.abs(Math.sin(G.clock / 150)) * 3;
    g.lineStyle(3, 0x1a1420, 0.7).strokeEllipse(f.x, f.y, rr * 2 + 2, rr * 2 + 2);
    g.lineStyle(1.5, ST.dark > 0 ? 0x9cd8ff : 0xffe27a, 1).strokeEllipse(f.x, f.y, rr * 2, rr * 2);
  }
}

// The supply line: lit from its western root to the first cut, dark after it.
function paintLine(c, f) {
  if (!ST || !ST.line) return;
  const pts = ST.line.concat([rear()]);
  const k = ST.phase === 1 ? Math.min(1, Math.max(0, (ST.b.x - START[1].x) / 260)) : ST.phase === 2 ? 0.7 : 0.9;
  let cut = Infinity;
  ST.depots.forEach(d => { if (d.broken && d.s < cut) cut = d.s; });
  if (ST.gone || ST.dark > 0 || (ST.depots.length && ST.depots.every(d => d.broken))) cut = 0;
  if (cut === Infinity) return drawSupply(c, pts, k, f);
  const [lit, dark] = cutAt(pts, cut);
  if (lit.length > 1 && cut > 0) drawSupply(c, lit, k, f);
  if (dark.length > 1) {
    const w = 6 - k * 3.5;
    stroke(c, '#1a1210', dark.map(([x, y]) => [x, y + 2]), w + 2);
    stroke(c, '#3a2a22', dark, w);
    stroke(c, '#5a4232', dark, Math.max(1, w - 3));
  }
}

// ---------- the rush, the bomber and the bombs ----------

function setMode(m) { ST.b.mode = m; ST.b.mt = 0; }

function startAim(G, y) {
  const b = ST.b, T = tune(G);
  b.lane = Math.max(LANE.top, Math.min(LANE.bottom, Math.round(y)));
  b.fromY = b.y;
  b.endX = Math.min(b.x + T.len, 360);
  b.warn = T.warn;
  setMode('aim');
  sfx.play('whoosh');
}

function drawLane(G) {
  const b = ST.b, g = ST.band.clear();
  if (b.mode !== 'aim' && b.mode !== 'rush') return;
  const x0 = b.x + 52, x1 = b.endX + 70, y = b.lane;
  if (x1 <= x0) return;
  const blink = b.mode === 'aim' && Math.floor(b.mt / 110) % 2;
  g.fillStyle(0xe8281a, b.mode === 'rush' ? 0.4 : 0.28).fillRect(x0, y - LANE.half, x1 - x0, LANE.half * 2);
  g.fillStyle(0x2a0a0a, 0.5).fillRect(x0, y - LANE.half - 1, x1 - x0, 1).fillRect(x0, y + LANE.half + 1, x1 - x0, 1);
  g.fillStyle(0xff5a3a, blink ? 0.55 : 1).fillRect(x0, y - LANE.half, x1 - x0, 2).fillRect(x0, y + LANE.half - 2, x1 - x0, 2);
  // chevrons pointing the way it will charge
  for (let x = x0 + 10; x < x1 - 10; x += 24) for (let k = 0; k < 5; k++) g.fillStyle(0xffd0a0, blink ? 0.45 : 0.9).fillRect(x + k, y - 4 + Math.abs(k - 2) * 0 + k, 2, 1).fillRect(x + k, y + 4 - k, 2, 1);
  g.fillStyle(0xff5a3a, 1).fillRect(x1 - 3, y - LANE.half, 3, LANE.half * 2);
}

function grab(G, x, y, what) {
  ST.grabs++;
  const m = G.add.image(x, y + 2, 'anim_ax_marker').setOrigin(0.5, 22 / 24).setDepth(y);
  ST.markers.push(m);
  if (ST.markers.length > 14) ST.markers.shift().destroy();
  if (what) floatText(G, x, y - 40, what, '#ff9a8a', { quick: true });
}

function stepRush(G, dt, live) {
  const b = ST.b, T = tune(G), h = G.hero;
  if (b.mode === 'aim') {
    // it swings its nose into the lane, then waits a moment
    const dy = b.lane - b.y;
    b.y += Math.sign(dy) * Math.min(Math.abs(dy), 150 * dt / 1000);
    if (b.mt >= b.warn) { setMode('rush'); sfx.play('boom'); G.cameras.main.shake(160, 0.004); }
  } else if (b.mode === 'rush') {
    b.y = b.lane;
    b.x += T.speed * dt / 1000;
    if (Math.random() < 0.5) burst(G, b.x - 50, b.y + 2, 0xb8a078, 2, 12);
    // anything left on the ground in its lane is grabbed
    ST.facs.slice().forEach(f => {
      if (Math.abs(f.y - b.lane) < LANE.half + 4 && f.x < b.x + 66 && f.x > b.x - 40) {
        ST.facs.splice(ST.facs.indexOf(f), 1);
        f.img.destroy(); f.shade.destroy();
        ST.bold = (ST.bold || 0) + 1;
        grab(G, f.x, f.y, 'Grabbed! Aggression paid at little cost.');
        ST.facIn = Math.min(ST.facIn, 1400);
      }
    });
    if (live && !G.down && Math.abs(h.y - b.lane) < LANE.half + 2 && h.x > b.x - 60 && h.x < b.x + 70) hurtMe(G);
    if (b.x >= b.endX) {
      grab(G, b.x + 70, b.lane);
      // a bomber follows down the same lane
      ST.bomber = { x: -40, y: b.lane, next: 24, img: G.add.image(-40, b.lane - 74, 'anim_ax_bomber').setDepth(408), shade: G.add.ellipse(-40, b.lane, 46, 9, 0x0a1008, 0.3).setDepth(4) };
      sfx.play('whoosh');
      b.backTo = Math.min(T.cap, b.x - (b.endX - b.x0) + T.adv);
      setMode('back');
    }
  } else if (b.mode === 'back') {
    b.x -= 120 * dt / 1000;
    if (b.x <= b.backTo) {
      b.x = b.backTo; b.x0 = b.x;
      if (ST.phase === 1 || T.adv) ST.line.push(rear());
      setMode('rest');
    }
  }
}

function stepBomber(G, dt, live) {
  const p = ST.bomber;
  if (!p) return;
  p.x += 330 * dt / 1000;
  p.img.setPosition(Math.round(p.x), Math.round(p.y - 74 + Math.sin(p.x / 40) * 2));
  p.shade.setPosition(p.x + 6, p.y);
  if (p.x >= p.next && p.x < W - 10) { p.next += 52; dropBomb(G, p.x + 4, p.y + (Math.random() - 0.5) * 6, 620); }
  if (p.x > W + 60) { p.img.destroy(); p.shade.destroy(); ST.bomber = null; }
}

function dropBomb(G, x, y, warn) {
  ST.bombs.push({ x, y, warn, all: warn, g: G.add.graphics().setDepth(4), img: G.add.image(x, y - 70, 'anim_ax_bomb').setDepth(406).setVisible(false) });
}

function stepBombs(G, dt, live) {
  const h = G.hero;
  ST.bombs = ST.bombs.filter(p => {
    p.warn -= dt;
    const k = Math.max(0, p.warn) / p.all, blink = Math.floor(p.warn / 90) % 2;
    p.g.clear().fillStyle(0x2a1010, 0.18).fillEllipse(p.x, p.y, BOMB_R * 2, BOMB_R).lineStyle(1.5, 0xff5a3a, blink ? 0.55 : 0.95).strokeEllipse(p.x, p.y, BOMB_R * 2 * (0.6 + 0.4 * k), BOMB_R * (0.6 + 0.4 * k));
    if (p.warn < 420) p.img.setVisible(true).setPosition(p.x, p.y - 4 - 66 * Math.max(0, p.warn) / 420);
    if (p.warn > 0) return true;
    burst(G, p.x, p.y - 3, 0xffb050, 10, 20); burst(G, p.x, p.y - 3, 0x5a5050, 6, 14);
    sfx.play('crack');
    if (live && !G.down && ((h.x - p.x) / BOMB_R) ** 2 + ((h.y - p.y) / (BOMB_R * 0.6)) ** 2 < 1) hurtMe(G);
    p.g.destroy(); p.img.destroy();
    return false;
  });
}

// Between rushes: bombs scattered round you and shells from its wing guns.
function attacks(G, dt) {
  const T = tune(G);
  if (!T.rain || G.down) return;
  const h = G.hero;
  ST.rainIn -= dt; ST.shellIn -= dt;
  if (ST.rainIn <= 0) {
    ST.rainIn = T.rain;
    for (let i = 0; i < 3; i++) {
      const a = Math.random() * Math.PI * 2, d = i ? 30 + Math.random() * 34 : 6;
      dropBomb(G, Math.max(20, Math.min(W - 20, h.x + Math.cos(a) * d)), Math.max(AREA.top + 4, Math.min(AREA.bottom, h.y + Math.sin(a) * d * 0.6)), 950 + i * 120);
    }
  }
  if (ST.shellIn <= 0 && ST.b.mode !== 'stall') {
    ST.shellIn = T.shell;
    G.shell(ST.b.x + 60, ST.b.y - 76, h.x + (Math.random() - 0.5) * 16, h.y + 2, 950);
  }
}

// ---------- phase 1: the factories ----------

function spawnFactory(G) {
  const r = ST.rnd;
  const lo = Math.min(300, ST.b.x + 92), x = lo + r() * Math.min(110, 400 - lo), y = AREA.top + 12 + r() * (AREA.bottom - AREA.top - 18);
  ST.facs.push({ x, y, img: G.add.image(x, y + 2, 'anim_ax_factory').setOrigin(0.5, 27 / 30).setDepth(y), shade: G.add.ellipse(x + 2, y + 1, 30, 7, 0x0a1008, 0.32).setDepth(3) });
}

function dropFactory(G) {
  if (!ST.carry) return;
  const h = G.hero, x = Math.min(h.x, EAST - 20), y = h.y;
  ST.carry.destroy(); ST.carry = null;
  ST.facs.push({ x, y, img: G.add.image(x, y + 2, 'anim_ax_factory').setOrigin(0.5, 27 / 30).setDepth(y), shade: G.add.ellipse(x + 2, y + 1, 30, 7, 0x0a1008, 0.32).setDepth(3) });
  floatText(G, h.x, h.y - 40, 'Dropped it!', '#ff9a8a', { quick: true });
}

function stepFactories(G, dt, live) {
  const h = G.hero;
  ST.zone.setAlpha(0.75 + 0.25 * Math.sin(G.clock / 260));
  if (ST.facs.length < 2) { ST.facIn -= dt; if (ST.facIn <= 0) { ST.facIn = 1600; spawnFactory(G); } }
  if (!live || G.down) return;
  if (!ST.carry) {
    const f = ST.facs.find(f => Math.abs(f.x - h.x) < 16 && Math.abs(f.y - h.y) < 12);
    if (f) {
      ST.facs.splice(ST.facs.indexOf(f), 1);
      f.img.destroy(); f.shade.destroy();
      ST.carry = G.add.image(h.x, h.y - 30, 'anim_ax_factory').setOrigin(0.5, 1).setDepth(415);
      sfx.play('select');
      floatText(G, h.x, h.y - 64, 'Carry it east!', '#9cd8ff', { quick: true });
    }
  } else {
    ST.carry.setPosition(Math.round(h.x), Math.round(h.y - 28 + Math.sin(G.clock / 120)));
    if (h.x >= EAST) {
      ST.carry.destroy(); ST.carry = null;
      ST.saved++;
      G.mine('sv', ST.saved);
      sfx.play('ok');
      burst(G, h.x, h.y - 30, 0x9cd8ff, 12, 22);
      floatText(G, h.x - 30, h.y - 50, `Factory saved: ${savedAll(G)} of ${need(G)}`, '#9cd8ff', { quick: true });
      syncSolo(G);
    }
  }
}

// ---------- phases 2 and 3: the depots ----------

function placeDepots(G, n) {
  const path = n === 3 ? PATH3 : PATH2, len = lengthOf(path), count = depotCount(G, n);
  const a = n === 3 ? 0.13 : 0.15, z = n === 3 ? 0.83 : 0.86;
  ST.depots = Array.from({ length: count }, (_, i) => {
    const s = len * (a + (z - a) * (count > 1 ? i / (count - 1) : 0));
    const [x, y] = pointAt(path, s);
    const img = G.add.image(x, y + 5, 'anim_ax_depot0').setOrigin(0.5, 1).setDepth(y + 5);
    return { i, x, y, s, img, broken: false, gen: 0, back: 0, flash: 0 };
  });
  ST.pips = G.add.graphics().setDepth(414);
  const d0 = ST.depots[0];
  ST.clue = G.add.image(d0.x + 2, d0.y + 30, 'anim_ax_clue').setOrigin(0.5, 24 / 26).setDepth(d0.y + 30);
  ST.clueAt = { x: d0.x + 2, y: d0.y + 30 };
}

function breakDepot(G, d) {
  const root = d.i === 0;
  d.broken = true; d.back = REBUILD[ST.phase];
  d.img.setTexture('anim_ax_depot1');
  burst(G, d.x, d.y - 14, 0xffb43c, 16, 28); burst(G, d.x, d.y - 14, 0x5a5660, 8, 18);
  sfx.play('boom'); G.cameras.main.shake(180, 0.005);
  if (ST.depots.every(o => o.broken) && ST.phase === 3) {
    ST.dark = DARK_STALL;
    stall(G, DARK_STALL);
    floatText(G, 240, 96, 'THE WHOLE LINE GOES DARK! It is stuck in the snow.', '#9cd8ff');
    return;
  }
  stall(G, root ? ROOT_STALL[ST.phase] : STALL[ST.phase]);
  floatText(G, d.x, d.y - 46, root ? 'Cut at the root! A long stall' : 'Depot down! It stalls', '#ffe27a', { quick: true });
}

function stall(G, ms) {
  const b = ST.b;
  ST.band.clear();
  if (b.mode === 'aim' || b.mode === 'rush') { b.x0 = Math.min(b.x0, b.x); }
  if (b.mode !== 'stall') { b.stallFrom = b.mode === 'rest' ? null : b.mode; setMode('stall'); }
  b.stall = Math.max(b.stall || 0, ms);
}

function stepDepots(G, dt, live) {
  const h = G.hero, want = depotNeed(G), g = ST.pips.clear();
  ST.depots.forEach(d => {
    d.flash -= dt;
    if (d.broken) {
      d.back -= dt;
      if (Math.random() < 0.05) burst(G, d.x - 4, d.y - 18, 0x6a6670, 1, 10);
      if (d.back <= 0) {
        d.broken = false; d.gen++;
        d.img.setTexture('anim_ax_depot0');
        // hits fired while it was down don't carry over
        d.base = depotHits(G, d.i);
        floatText(G, d.x, d.y - 46, 'Depot rebuilt', '#ffb07a', { quick: true });
      }
    } else if (depotHits(G, d.i) - (d.base || 0) >= want) breakDepot(G, d);
    if (!d.broken) {
      const got = Math.max(0, depotHits(G, d.i) - (d.base || 0));
      for (let k = 0; k < want; k++) g.fillStyle(0x1a1420, 0.85).fillRect(d.x - want * 3 + k * 6 - 1, d.y - 44, 5, 4).fillStyle(k < got ? 0xffe27a : 0xb8a888, k < got ? 1 : 0.7).fillRect(d.x - want * 3 + k * 6, d.y - 43, 3, 2);
    }
    if (d.flash > 0) d.img.setTintFill(0xffffff); else d.img.clearTint();
  });
  // the signpost at the far depot
  ST.clueCool -= dt;
  if (live && ST.clueAt && ST.clueCool <= 0 && Math.abs(h.x - ST.clueAt.x) < 30 && Math.abs(h.y - ST.clueAt.y) < 22) {
    ST.clueCool = 9000;
    floatText(G, Math.max(130, h.x), h.y - 54, 'The sign reads: in 1943 the front was "overextended, undermanned, and vulnerable." Cut the line at its root!', '#f0e6c8');
  }
}

// ---------- phase 3: winter ----------

function stepSnow(G, dt) {
  ST.snowT += dt;
  ST.snowImg.setAlpha(Math.min(1, ST.snowT / 9000));
  const g = ST.flakes.clear();
  const wind = 18 + Math.sin(G.clock / 1400) * 8;
  ST.flk.forEach(f => {
    f.y += f.v * dt / 1000; f.x += wind * dt / 1000 * f.v / 40;
    if (f.y > H) { f.y = 20; f.x = Math.random() * W; }
    if (f.x > W) f.x -= W;
    g.fillStyle(0xffffff, f.a).fillRect(Math.round(f.x), Math.round(f.y), f.s, f.s);
  });
}

// Snow and a factory on your back drag at your feet: undo part of this frame's step.
function drag(G) {
  const h = G.hero, p = ST.lastHero, k = (ST.snowT >= 0 ? SNOW_SLOW : 0) + (ST.carry ? CARRY_SLOW : 0);
  if (p && k && !G.down) {
    const dx = h.x - p.x, dy = h.y - p.y;
    if (Math.hypot(dx, dy) < 30) { h.x -= dx * k; h.y -= dy * k; }
  }
  ST.lastHero = { x: h.x, y: h.y };
}

// ---------- phase setup ----------

function clearPhase(G) {
  ST.facs.forEach(f => { f.img.destroy(); f.shade.destroy(); }); ST.facs = [];
  if (ST.carry) { ST.carry.destroy(); ST.carry = null; }
  ST.depots.forEach(d => d.img.destroy()); ST.depots = [];
  if (ST.pips) { ST.pips.destroy(); ST.pips = null; }
  if (ST.clue) { ST.clue.destroy(); ST.clue = null; ST.clueAt = null; }
  ST.bombs.forEach(p => { p.g.destroy(); p.img.destroy(); }); ST.bombs = [];
  if (ST.bomber) { ST.bomber.img.destroy(); ST.bomber.shade.destroy(); ST.bomber = null; }
  ST.markers.forEach(m => m.destroy()); ST.markers = [];
  ST.band.clear(); ST.ring.clear();
}

function startPhase(G, n) {
  ST.phase = n; ST.t = 0; ST.flash = 0; ST.dark = 0;
  ST.myDh = {}; G.mine('dh', ST.myDh);
  ST.saved = 0; G.mine('sv', 0);
  ST.rainIn = 2400; ST.shellIn = 3200; ST.facIn = 0; ST.clueCool = 0;
  ST.rnd = rnd(240 + n);
  const s = START[n];
  ST.b = { x: s.x, y: s.y, x0: s.x, mode: 'rest', mt: 0, lane: s.y, endX: s.x, stall: 0 };
  ST.zone.setVisible(n === 1); ST.zoneText.setVisible(n === 1);
  ST.autumn.setAlpha(n === 2 ? 1 : 0);
  ST.snowImg.setAlpha(0); ST.snowT = n === 3 ? 0 : -1; ST.flakes.clear(); ST.lastHero = null;
  if (n === 1) {
    ST.line = [[-12, s.y - 6]];
    ST.grabs = 0; ST.bold = 0;
    ST.facs = []; spawnFactory(G); spawnFactory(G);
  } else {
    ST.line = (n === 3 ? PATH3 : PATH2).slice(0, -1);
    ST.grabs = n === 2 ? 5 : 8;
    placeDepots(G, n);
    // the ground it already holds
    const r = rnd(90 + n);
    for (let i = 0; i < (n === 2 ? 6 : 8); i++) grab(G, 60 + r() * (s.x - 40), AREA.top + 10 + r() * (AREA.bottom - AREA.top - 14));
    ST.grabs = n === 2 ? 5 : 8;
  }
  placeBoss(G);
}

// One step of everything. live false: nothing hurts the hero and the machine starts nothing (the demos).
function step(G, dt, live) {
  ST.t += dt; ST.flash -= dt;
  const b = ST.b, T = tune(G);
  b.mt += dt;
  if (ST.dark > 0) ST.dark -= dt;
  if (b.mode === 'stall') {
    b.stall -= dt;
    if (Math.random() < 0.15) burst(G, b.x - 40 + Math.random() * 60, b.y - 70, 0x6a6670, 1, 14);
    if (b.stall <= 0) { b.stall = 0; ST.dark = 0; b.x0 = b.x; setMode('rest'); }
  } else if (b.mode === 'rest') {
    if (live && b.mt >= T.rest && !G.down) { b.x0 = b.x; startAim(G, G.hero.y); }
  } else stepRush(G, dt, live);
  drawLane(G);
  if (live) attacks(G, dt);
  stepBomber(G, dt, live);
  stepBombs(G, dt, live);
  if (ST.phase === 1) stepFactories(G, dt, live);
  else stepDepots(G, dt, live);
  if (ST.snowT >= 0) stepSnow(G, dt);
  if (live) drag(G);
  placeBoss(G);
}

let ST = null;

export const axis = {
  name: 'The Axis of Aggression',
  phases: 3,
  home: { x: 400, y: 214 },
  area: AREA,
  bossAt: { x: 110, y: 170 },
  teamHp: 0.75,
  winTitle: 'THE LINE GOES DARK',
  recap: 'Blitzkrieg won fast, then stretched too thin. The war ended with the United Nations and a new Cold War.',
  lost: 'The machine rolls on. Get out of the red lane and the bomber behind it, fall back east, then cut its supply line.',
  wonLine: time => `The line went dark: ${time}`,

  paint(G) {
    const A = G.A;
    A.image(A.bake('ax_plain', W, H, paintPlain));
    const autumn = A.image(A.bake('ax_autumn', W, H, paintAutumn)).setAlpha(0);
    const snowImg = A.image(A.bake('ax_snow', W, H, paintSnow)).setAlpha(0);
    A.live((c, f) => paintLine(c, f));
    A.bake('ax_boss', BOSS_W, BOSS_H, paintBoss, { outline: true });
    A.bake('ax_shadow', 160, 30, paintBossShadow);
    A.bake('ax_depot0', DEPOT_W, DEPOT_H, paintDepot(false), { outline: true });
    A.bake('ax_depot1', DEPOT_W, DEPOT_H, paintDepot(true), { outline: true });
    A.bake('ax_factory', FACTORY_W, FACTORY_H, paintFactory, { outline: true });
    A.bake('ax_marker', MARKER_W, MARKER_H, paintMarker, { outline: true });
    A.bake('ax_bomber', BOMBER_W, BOMBER_H, paintBomber, { outline: true });
    A.bake('ax_bomb', BOMB_W, BOMB_H, paintBomb, { outline: true });
    A.bake('ax_clue', CLUE_W, CLUE_H, paintClue, { outline: true });
    A.bake('ax_foot', 30, 12, paintFoot);
    const s = START[1];
    const shadow = G.add.image(s.x, s.y, 'anim_ax_shadow').setDepth(3).setScale(SCALE);
    const body = G.add.image(s.x, s.y, 'anim_ax_boss').setOrigin(0.5, FOOT).setScale(SCALE).setDepth(s.y);
    this.boss = body;
    // the line east of which factories are safe: across the Urals
    const zone = G.add.graphics().setDepth(2);
    zone.fillStyle(0x9cd8ff, 0.14).fillRect(EAST, AREA.top - 4, W - EAST, AREA.bottom - AREA.top + 12);
    for (let y = AREA.top; y < AREA.bottom + 6; y += 8) zone.fillStyle(0x9cd8ff, 0.8).fillRect(EAST, y, 2, 4);
    for (const y of [160, 200, 240]) zone.fillStyle(0xe8f6ff, 0.8).fillRect(EAST + 12, y, 8, 2).fillRect(EAST + 18, y - 2, 2, 6).fillRect(EAST + 20, y - 1, 2, 4);
    const zoneText = txt(G, EAST + 22, AREA.top - 8, 'URALS', { size: 12, ox: 0.5, oy: 0.5, color: '#bfe6ff' }).setDepth(416).setStroke('#120a18', 3);
    const band = G.add.graphics().setDepth(4);
    const ring = G.add.graphics().setDepth(413);
    const flakes = G.add.graphics().setDepth(405);
    this.view = { body, shadow, zone, zoneText, band, ring, flakes, autumn, snowImg };
    const r = rnd(77);
    ST = { ...this.view, phase: 1, t: 0, flash: 0, dark: 0, gone: false, b: { x: s.x, y: s.y, x0: s.x, mode: 'rest', mt: 0, lane: s.y, endX: s.x, stall: 0 },
      line: [[-12, s.y - 6]], depots: [], facs: [], bombs: [], markers: [], bomber: null, carry: null, myDh: {}, saved: 0, grabs: 0, rnd: rnd(241),
      snowT: -1, flk: Array.from({ length: 70 }, () => ({ x: r() * W, y: 20 + r() * (H - 20), v: 22 + r() * 30, s: r() < 0.3 ? 2 : 1, a: 0.5 + r() * 0.5 })) };
    placeBoss(G);
  },

  start(G) {
    ST = { ...ST, ...this.view, gone: false };
    const hull = G.hero.list[G.hero.list.length - 1];
    hull.setTexture('anim_ax_foot').setScale(1);
    startPhase(G, G.phase);
  },

  nextPhase(G) {
    clearPhase(G);
    startPhase(G, G.phase);
  },

  // Each phase shows its trick before you have to use it.
  demo(G, done) {
    const n = G.phase;
    let t = 0;
    const at = (ms, fn) => { if (t >= ms && t - 30 < ms) fn(); };
    const say = (ms, line, col = '#ffffff', y = 96) => at(ms, () => floatText(G, 240, y, line, col));
    const length = n === 1 ? 7800 : 5200;
    const s = START[n];
    if (n === 1) { ST.b.x = -90; ST.b.x0 = -90; }
    const ticking = G.time.addEvent({ delay: 30, loop: true, callback: () => {
      t += 30;
      if (n === 1) {
        // it rolls out of the west, then shows one rush and the bomber behind it
        if (t <= 1200) { ST.b.x = -90 + (s.x + 90) * (t / 1200); ST.b.mode = 'enter'; ST.line = [[-12, s.y - 6]]; }
        at(1230, () => { ST.b.x = s.x; ST.b.x0 = s.x; setMode('rest'); grab(G, s.x + 40, s.y + 22); sfx.play('boom'); });
        say(1300, 'BLITZKRIEG, "lightning war": tanks and planes strike fast together.', '#ffe27a');
        at(2300, () => startAim(G, 214));
        say(2400, 'A red lane means a rush, and a bomber follows down the same lane.', '#ff9a8a', 116);
        say(5200, 'Its front is too strong up close. The Soviets retreated east and moved industry across the Urals.', '#9cd8ff', 116);
        say(6400, 'Carry the factories east past the blue line!', '#ffffff', 140);
      } else if (n === 2) {
        say(100, 'OVEREXTENDED: it pushed deep east, and its supply line stretches all the way back west.', '#ffe27a');
        at(1600, () => ST.depots.forEach(d => { d.flash = 500; burst(G, d.x, d.y - 16, 0xffb43c, 8, 18); }));
        say(1700, 'Break a depot to cut the line. It stalls and its front opens. Hit it then!', '#ffffff', 116);
        at(3400, () => ST.clue && burst(G, ST.clueAt.x, ST.clueAt.y - 16, 0xf0e6c8, 10, 18));
        say(3500, 'The far depot is the root. Read the sign there.', '#f0e6c8', 136);
      } else {
        say(100, 'WINTER: the drive east stalls. Winter caught the invaders unprepared.', '#9cd8ff');
        say(1700, 'Snow slows everyone, the machine most. Its line grows two new depots.', '#ffffff', 116);
        at(1800, () => ST.depots.slice(-2).forEach(d => { d.flash = 600; burst(G, d.x, d.y - 16, 0xffb43c, 10, 20); }));
        say(3500, 'Break every depot at once and the whole line goes dark.', '#ffe27a', 136);
      }
      step(G, 30, false);
      if (t >= length) {
        ticking.remove();
        ST.band.clear();
        if (ST.b.mode === 'aim' || ST.b.mode === 'rush' || ST.b.mode === 'enter') { ST.b.x0 = ST.b.x; setMode('rest'); }
        ST.b.mt = 0;
        done();
      }
    } });
  },

  targets(G) {
    if (!ST || ST.gone) return [];
    const stalled = ST.b.mode === 'stall', busy = stalled && (ST.phase === 2 || ST.dark > 0);
    const list = [{ ...front(), front: true, open: stalled }];
    ST.depots.forEach(d => { if (!d.broken) list.push({ x: d.x + 2, y: d.y - 14, depot: d, open: !busy }); });
    return list;
  },

  hit(G, t) {
    if (!ST || ST.gone) return;
    if (t.depot) {
      const d = t.depot;
      if (d.broken) return;
      ST.myDh[d.i] = (ST.myDh[d.i] || 0) + 1;
      G.mine('dh', ST.myDh);
      d.flash = 90;
      burst(G, t.x, t.y, 0xffd75e, 6, 14);
      sfx.play('crack');
      if (depotHits(G, d.i) - (d.base || 0) >= depotNeed(G)) breakDepot(G, d);
      return;
    }
    if (!t.front) return;
    if (ST.phase === 1) {
      burst(G, t.x, t.y, 0xc9ccd6, 4, 10); sfx.play('crack');
      if (G.clock - (ST.clang || 0) > 1400) { ST.clang = G.clock; floatText(G, t.x, t.y + 26, 'CLANG! Too strong up close. Carry factories east', '#c9c4d8', { quick: true }); }
      return;
    }
    const D = DMG[ST.phase], open = ST.b.mode === 'stall';
    const dmg = !open ? D.shut : ST.dark > 0 ? D.dark : D.open;
    if (!open && G.clock - (ST.clang || 0) > 1400) { ST.clang = G.clock; floatText(G, t.x, t.y + 26, 'Barely a dent. Cut a depot first', '#c9c4d8', { quick: true }); }
    ST.flash = 70;
    burst(G, t.x, t.y, open ? 0xffd75e : 0xc9ccd6, open ? 10 : 4, open ? 24 : 10);
    sfx.play('crack');
    if (dmg >= 3) floatText(G, t.x, t.y + 22, '-' + Math.round(dmg), '#ffd75e');
    G.damage(dmg);
  },

  progress(G) { return progressOf(G); },

  update(G, dt) {
    step(G, dt, true);
    syncSolo(G);
  },

  // The whole line goes dark, it stalls in the snow and the last strike lands.
  finale(G, done) {
    ST.gone = true;
    ST.bombs.forEach(p => { p.g.destroy(); p.img.destroy(); }); ST.bombs = [];
    if (ST.bomber) { ST.bomber.img.destroy(); ST.bomber.shade.destroy(); ST.bomber = null; }
    ST.band.clear(); ST.ring.clear();
    ST.depots.forEach(d => { d.broken = true; d.img.setTexture('anim_ax_depot1'); });
    ST.b.mode = 'stall';
    placeBoss(G);
    this.bossAt = { x: ST.b.x, y: ST.b.y - 40 };
    floatText(G, 240, 96, 'The supply line goes dark. The machine stalls in the snow.', '#9cd8ff');
    G.time.delayedCall(1200, () => {
      const f = front();
      burst(G, f.x, f.y, 0xffe27a, 26, 44); burst(G, ST.b.x, ST.b.y - 30, 0x6a6670, 18, 50);
      sfx.play('boom'); G.cameras.main.shake(400, 0.01); G.cameras.main.flash(300, 255, 240, 200);
      G.tweens.add({ targets: [ST.body, ST.shadow], alpha: 0.35, duration: 900 });
    });
    G.time.delayedCall(2600, done);
  }
};

// For the watch page's bots.
export const AX = {
  AREA, EAST, LANE, BOMB_R, front: () => front(), need: G => need(G), depotNeed: G => depotNeed(G),
  depotHits: (G, i) => depotHits(G, i), DMG
};

export { paintPlain, paintWorks, paintBoss, paintDepot, paintFactory, paintMarker, paintBomber, paintBomb, paintClue, paintAutumn, paintSnow };

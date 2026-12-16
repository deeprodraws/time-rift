// Chapter 18's boss, the Iron Leviathan. Industrial weapons made colonial wars
// lopsided, and the machine rebuilds itself into one invention at a time.
// The name comes from the textbook: an African witness said the cannon at
// Pangani made "a shuddering like Leviathan". The Leviathan is a made-up machine
// that stands for industrial conquest, not a real person.
//
// Read the invention. It rises in the sea, then rebuilds into one weapon, and
// each one needs its own answer. After it attacks, it leaves a weak point open.
//   IRONCLAD     in the sea. Its huge guns shell the far half of the beach, so
//                get close to the hull. Then the boiler opens.
//   FIELD GUN    on the beach. Shells land where you are going, and burst bigger
//                when heroes bunch up: zigzag and spread out. Then the carriage.
//   MACHINE GUN  on the beach. A long sweep across the sand: hide behind a crate
//                (each takes two sweeps, then breaks) or dash through it. Then
//                the ammunition feed.
//   RAILROAD     a rail lights up and the engine rams along it at full speed.
//                Get off the rail. It stalls with its firebox open.
//  1 The four forms in a fixed order. The first time round each one says what
//    it is. After that only its shape tells you.
//  2 Short warnings, any order, and two inventions at once (rails plus machine
//    gun, ironclad plus field gun).
//  3 The armor closes: shots to the body do nothing. Each form opens its weak
//    point for two seconds. Break all four and it sinks.
// (Stearns ch18 text lines 1592-1599 light artillery made massed charges
// suicidal, 1600-1603 machine gun by the 1880s, 1604-1605 railroads gave the
// speed of the swiftest cavalry, 1607-1610 steam, iron hulls, guns that hit
// from miles away, 1612-1616 lopsided wars, 1692-1697 the Pangani quote,
// 1981-1983 guerrilla resistance and sabotage worked best.)
// 1 to 4 players (src/fight/team.js): phases 1 and 2 share the boss's health
// (each player adds 60%). Shells aim at every hero and grow when heroes bunch,
// so the team spreads out. In phase 3 weak point hits add up across the team
// and each hero adds one hit to what each one needs, so nobody waits.
// Design: docs/boss-designs/ch18.md (boss-designs branch).

import { W, H } from '../../config.js';
import { rect, poly, oval, blob, curve, stroke, rnd, wash, cloud, onto, mix } from '../../core/anime.js';
import { burst, floatText, txt } from '../../core/ui.js';
import { sfx } from '../../core/sfx.js';

const HORIZON = 62, SHORE = 136;
const AREA = { top: 152, bottom: 256 };
const RAILS = [182, 238];
// four crates, clear of the rails and of the guns that come ashore
const CRATES = [{ x: 80, y: 162 }, { x: 400, y: 162 }, { x: 120, y: 210 }, { x: 360, y: 210 }];
const BOSS_AT = { x: 240, y: 72 };
const SUN = { x: 368, y: 46 };

const IRON = { deep: '#141218', dark: '#26232a', base: '#3c373c', light: '#5e5656', hi: '#8c7e76', rim: '#c0805a', rimHi: '#f0b47a' };
const RUST = { dark: '#4e2418', base: '#7e3c22', light: '#a85a34' };
const BRASS = { dark: '#5e4218', base: '#a6823a', light: '#e2c272' };
const FIRE = ['#4a0e0c', '#9e2412', '#e85a1c', '#ffa63a', '#fff0b4'];
const WOOD = { deep: '#2a1a12', dark: '#4a3020', base: '#7a5634', light: '#a47a4a', hi: '#caa068' };

// ---------------------------------------------------------------- brushes

function glow(c, col, x, y, rx, ry, n = 8, a = 0.07) {
  for (let i = n; i >= 1; i--) { c.globalAlpha = a; oval(c, col, x, y, rx * i / n, ry * i / n); }
  c.globalAlpha = 1;
}

// soft dark smoke: a few overlapping ovals
function puff(c, x, y, s, cols, seed = 1) {
  const r = rnd(seed);
  const parts = [];
  for (let i = 0; i < 6; i++) parts.push([x + (r() - 0.5) * 22 * s, y + (r() - 0.5) * 10 * s, (6 + r() * 7) * s]);
  for (const [px, py, pr] of parts) oval(c, cols[0], px + s, py + 2 * s, pr * 1.2, pr * 0.85);
  for (const [px, py, pr] of parts) oval(c, cols[1], px, py, pr * 1.05, pr * 0.78);
  for (const [px, py, pr] of parts) oval(c, cols[2], px + 1.5 * s, py - 2 * s, pr * 0.6, pr * 0.42);
}

function rivetRow(c, x0, x1, y, step = 6, col = IRON.hi) {
  for (let x = x0; x <= x1; x += step) { rect(c, col, x, y, 1, 1); rect(c, IRON.deep, x, y + 1, 1, 1); }
}

// a glowing furnace grate: the weak point every form keeps somewhere
function grate(c, x, y, w, h, bars = 4) {
  rect(c, IRON.deep, x - 2, y - 2, w + 4, h + 4);
  rect(c, BRASS.dark, x - 1, y - 1, w + 2, h + 2);
  const stops = [FIRE[1], FIRE[2], FIRE[3], FIRE[4], FIRE[3]];
  for (let k = 0; k < h; k++) rect(c, stops[Math.min(4, Math.floor(k / h * 5))], x, y + k, w, 1);
  for (let b = 1; b <= bars; b++) { const bx = x + Math.round(b * w / (bars + 1)); rect(c, IRON.deep, bx - 1, y, 2, h); }
  rect(c, BRASS.light, x - 1, y - 1, w + 2, 1);
}

// a riveted iron wheel seen side on
function wheel(c, x, y, r, spokes = 10, hub = BRASS) {
  oval(c, IRON.deep, x, y, r, r);
  oval(c, IRON.base, x, y, r - 1.5, r - 1.5);
  oval(c, IRON.dark, x, y, r - 3, r - 3);
  for (let k = 0; k < spokes; k++) {
    const a = k * Math.PI * 2 / spokes;
    stroke(c, IRON.light, [[x + Math.cos(a) * 3, y + Math.sin(a) * 3], [x + Math.cos(a) * (r - 3), y + Math.sin(a) * (r - 3)]], r > 16 ? 2 : 1);
  }
  oval(c, hub.dark, x, y, Math.max(2, r * 0.26), Math.max(2, r * 0.26));
  oval(c, hub.base, x - 0.5, y - 0.5, Math.max(1.5, r * 0.18), Math.max(1.5, r * 0.18));
  // the low sun catches the top right of the rim
  onto(c, () => { for (let k = -8; k <= 2; k++) { const a = k * 0.16; rect(c, IRON.rim, x + Math.cos(a - 0.9) * (r - 1) - 1, y + Math.sin(a - 0.9) * (r - 1) - 1, 2, 2); } });
}

// ---------------------------------------------------------------- the shore

function track(c, y) {
  // ballast, sleepers, two rails, and the shadow the rails cast
  for (let x = 0; x < W; x += 2) rect(c, (x * 7 + y) % 5 ? '#5e4a3a' : '#6e5844', x, y - 7, 2, 14);
  const r = rnd(y);
  for (let i = 0; i < 160; i++) rect(c, r() < 0.5 ? '#4a3a2e' : '#80684e', r() * W, y - 7 + r() * 14, 1, 1);
  for (let x = 2; x < W; x += 9) {
    rect(c, WOOD.deep, x - 1, y - 7, 6, 15);
    rect(c, WOOD.dark, x, y - 7, 4, 14);
    rect(c, WOOD.base, x, y - 7, 4, 1);
  }
  for (const ry of [y - 4, y + 3]) {
    rect(c, '#1a1414', 0, ry + 2, W, 1);
    rect(c, '#3a3434', 0, ry, W, 2);
    rect(c, '#b8a896', 0, ry, W, 1);
    for (let x = 0; x < W; x += 40) rect(c, '#1a1414', x, ry, 1, 2);
  }
}

function paintShore(c) {
  // the sky: brown smoke over a low red sun
  wash(c, ['#120e10', '#21181a', '#38261e', '#583826', '#835232', '#a66a3c'], 0, HORIZON);
  const q = rnd(11), r = rnd(5);
  for (let y = 2; y < HORIZON - 6; y += 2) for (let x = -30; x < W; x += 16 + q() * 46) {
    if (q() < 0.45) rect(c, q() < 0.6 ? '#2a1e1a' : '#4a3222', x, y, 18 + q() * 70, 1);
  }
  glow(c, '#d88a48', SUN.x, SUN.y, 120, 46, 12, 0.05);
  glow(c, '#f0a85a', SUN.x, SUN.y, 34, 22, 6, 0.08);
  oval(c, '#e08a44', SUN.x, SUN.y, 13, 13);
  oval(c, '#f4b264', SUN.x, SUN.y, 10.5, 10.5);
  oval(c, '#ffd690', SUN.x - 1, SUN.y - 1, 7, 7);
  // smoke drifting across the sun
  for (const [y, w, a] of [[46, 46, 0.55], [52, 30, 0.4], [57, 52, 0.6]]) { c.globalAlpha = a; rect(c, '#4a3020', SUN.x - w / 2 - 10, y, w, 2); }
  c.globalAlpha = 1;
  // big banks of brown smoke, far ones lighter
  cloud(c, 70, 22, 1.25, ['#2a1c18', '#46301f', '#6a4628'], 4);
  cloud(c, 230, 14, 1.0, ['#22181a', '#3a2820', '#5a3c26'], 7);
  cloud(c, 452, 26, 1.1, ['#2a1c18', '#4a3222', '#7a5030'], 12);
  // the far shore on the left: a headland with a fort and a lighthouse
  poly(c, '#2a1e1c', [[0, HORIZON], [0, 46], [22, 42], [48, 44], [76, 50], [104, 56], [132, 62], [150, HORIZON]]);
  poly(c, '#22181a', [[0, HORIZON], [0, 54], [40, 52], [80, 58], [120, 63], [140, HORIZON]]);
  rect(c, '#1c1416', 26, 34, 40, 12);
  for (let x = 26; x < 66; x += 6) rect(c, '#1c1416', x, 31, 4, 3);
  rect(c, '#1c1416', 38, 26, 12, 8);
  for (const x of [32, 44, 56]) rect(c, '#ffb050', x, 39, 2, 2);
  rect(c, '#1c1416', 92, 32, 6, 22); poly(c, '#1c1416', [[90, 32], [95, 26], [100, 32]]);
  glow(c, '#ffd070', 95, 30, 10, 6, 5, 0.12); rect(c, '#fff0b0', 94, 29, 3, 2);
  // the port on the right: warehouses, a crane, a customs house
  poly(c, '#261c1c', [[392, HORIZON], [392, 52], [430, 52], [430, 46], [452, 46], [452, 50], [W, 50], [W, HORIZON]]);
  poly(c, '#2e2220', [[398, 52], [411, 44], [424, 52]]);
  poly(c, '#2e2220', [[434, 46], [452, 38], [470, 46]]);
  for (const x of [400, 408, 416, 440, 448, 458, 468]) if (r() < 0.7) rect(c, '#e8a04a', x, 56, 2, 2);
  // a dock crane: a lattice tower and its boom
  rect(c, '#1c1416', 414, 24, 2, HORIZON - 24); rect(c, '#1c1416', 422, 24, 2, HORIZON - 24);
  for (let y = 26; y < HORIZON - 4; y += 6) stroke(c, '#1c1416', [[415, y], [423, y + 6]], 1);
  stroke(c, '#1c1416', [[418, 24], [458, 16]], 2); stroke(c, '#1c1416', [[418, 24], [404, 28]], 2);
  rect(c, '#1c1416', 402, 27, 5, 4);
  stroke(c, '#1c1416', [[456, 17], [456, 34]], 1); rect(c, '#1c1416', 454, 34, 5, 3);
  // steamships on the horizon, each dragging its own smoke
  const steamer = (x, s, seed) => {
    poly(c, '#1a1416', [[x - 18 * s, HORIZON - 1], [x - 15 * s, HORIZON - 5 * s], [x + 16 * s, HORIZON - 5 * s], [x + 20 * s, HORIZON - 1]]);
    rect(c, '#1a1416', x - 6 * s, HORIZON - 8 * s, 12 * s, 3 * s);
    rect(c, '#1a1416', x - 2 * s, HORIZON - 14 * s, 3 * s, 7 * s);
    rect(c, '#1a1416', x + 6 * s, HORIZON - 12 * s, 2 * s, 5 * s);
    for (let k = 0; k < 6; k++) { c.globalAlpha = 0.8 - k * 0.1; oval(c, k % 2 ? '#2a201c' : '#33261e', x + k * 7 * s, HORIZON - 16 * s - k * 2.5 * s, (3 + k * 1.6) * s, (2 + k * 0.9) * s); }
    c.globalAlpha = 1;
  };
  steamer(168, 0.8, 1); steamer(300, 1.0, 2); steamer(432, 0.6, 3);

  // the sea: dark, catching the brown sky, a dull red road under the sun
  wash(c, ['#5a4636', '#3e3a34', '#2c3230', '#232b2a', '#1c2424'], HORIZON, SHORE);
  rect(c, '#8a6040', 0, HORIZON, W, 1);
  for (let y = HORIZON + 2; y < SHORE - 4; y += 2) {
    const k = (y - HORIZON) / (SHORE - HORIZON);
    for (let x = (y * 13) % 17 - 17; x < W; x += 12 + r() * (30 + k * 50)) rect(c, r() < 0.55 ? '#1a2020' : '#4a4a42', x, y, 4 + r() * (8 + k * 24), 1);
    for (let n = 0; n < 3 + 3 * (1 - k); n++) rect(c, r() < 0.4 ? '#f0a860' : '#a85a34', SUN.x + (r() - 0.5) * (16 + k * 90), y, 2 + r() * 7, 1);
  }
  // the pier on the right, out into the water, with a stack of cargo
  for (const x of [412, 426, 440, 454]) { rect(c, WOOD.deep, x, 96, 3, SHORE - 92); rect(c, '#1c2424', x, SHORE - 10, 3, 2); }
  poly(c, WOOD.dark, [[404, 90], [466, 90], [470, 98], [400, 98]]);
  for (let x = 404; x < 466; x += 5) rect(c, WOOD.base, x, 91, 4, 6);
  rect(c, WOOD.hi, 404, 90, 62, 1);
  rect(c, '#1a1a1c', 400, 98, 70, 2);

  // the shore: a line of surf, then wet sand that holds a little of the sky
  rect(c, '#3a342e', 0, SHORE - 4, W, 10);
  for (let x = 0; x < W; x += 2) {
    const fy = SHORE - 5 + Math.round(Math.sin(x / 13) * 1.6 + Math.sin(x / 5.3) * 0.8);
    rect(c, '#8a8070', x, fy - 1, 2, 1);
    rect(c, '#cfc2a8', x, fy, 2, 2);
    if ((x / 2) % 5 === 0) rect(c, '#f0e4c8', x, fy, 2, 1);
  }
  // the sand: muted and smooth so the heroes stand out on it
  wash(c, ['#4e4034', '#7a6048', '#8c6e50', '#94744f', '#86684a', '#6a5240'], SHORE + 2, H);
  for (let i = 0; i < 520; i++) {
    const x = r() * W, y = SHORE + 6 + r() * (H - SHORE - 6);
    rect(c, r() < 0.5 ? '#7e6246' : '#a07e58', x, y, 2 + r() * 6, 1);
  }
  for (let y = SHORE + 10; y < H; y += 7) for (let x = (y * 5) % 23; x < W; x += 24 + r() * 30) stroke(c, '#80644a', [[x, y], [x + 4, y - 1], [x + 9, y]], 1);
  // the sun's light across the sand, from the right
  for (let i = 10; i >= 1; i--) { c.globalAlpha = 0.03; oval(c, '#ffb870', 380, 160, 40 + i * 18, 14 + i * 6); }
  c.globalAlpha = 1;
  // old shell holes, scorched into the sand
  for (const [x, y, s] of [[150, 258, 1], [262, 206, 0.8], [448, 220, 0.9], [40, 160, 0.7]]) {
    oval(c, '#5a4636', x, y, 13 * s, 4.5 * s); oval(c, '#3e3028', x, y + 0.5, 9 * s, 3 * s);
    oval(c, '#2e241e', x, y + 1, 5 * s, 1.6 * s); stroke(c, '#a8865e', [[x - 12 * s, y - 2], [x, y - 4.5 * s], [x + 12 * s, y - 2]], 1);
  }
  // the rails across the beach
  for (const y of RAILS) track(c, y);
  // the beach's edges: tufts of dark grass, a heap of cargo bottom left, telegraph poles
  for (const [x0, x1] of [[0, 46], [430, W]]) for (let x = x0; x < x1; x += 3 + r() * 4) {
    const h = 4 + r() * 8;
    stroke(c, '#2e2a1c', [[x, H], [x + (r() - 0.5) * 4, H - h]], 1);
    if (r() < 0.4) stroke(c, '#4a4426', [[x + 1, H], [x + 2, H - h * 0.7]], 1);
  }
  // a beached boat on the left, barrels and rope by the pier on the right
  poly(c, WOOD.deep, [[22, SHORE + 2], [30, SHORE - 6], [70, SHORE - 6], [78, SHORE + 2], [66, SHORE + 8], [32, SHORE + 8]]);
  poly(c, WOOD.base, [[27, SHORE], [32, SHORE - 4], [68, SHORE - 4], [72, SHORE], [64, SHORE + 5], [34, SHORE + 5]]);
  rect(c, WOOD.hi, 32, SHORE - 4, 36, 1); rect(c, WOOD.dark, 34, SHORE + 1, 30, 1);
  for (const [x, y] of [[436, SHORE + 2], [448, SHORE + 4], [442, SHORE - 6]]) {
    oval(c, WOOD.deep, x, y, 6, 7); oval(c, WOOD.base, x - 1, y, 4.5, 6);
    rect(c, IRON.dark, x - 6, y - 3, 12, 1); rect(c, IRON.dark, x - 6, y + 3, 12, 1); rect(c, IRON.rim, x + 3, y - 4, 2, 8);
  }
  oval(c, '#3a2c1e', 462, SHORE + 6, 7, 3); oval(c, '#8a7050', 462, SHORE + 5, 5, 2); oval(c, '#3a2c1e', 462, SHORE + 5, 2, 1);
  // a colour grade: corners pulled down into the smoke
  for (let i = 0; i < 14; i++) {
    c.globalAlpha = 0.035;
    rect(c, '#0a0608', 0, 0, 10 + i * 6, H); rect(c, '#0a0608', W - 10 - i * 6, 0, 10 + i * 6, H);
    rect(c, '#0a0608', 0, H - 4 - i * 2, W, 4 + i * 2);
  }
  c.globalAlpha = 1;
}

// smoke that drifts over the shore, repainted on the animation beat
function paintHaze(c, f) {
  for (let i = 0; i < 4; i++) {
    const x = ((f * (0.4 + i * 0.15) + i * 157) % (W + 200)) - 100, y = 18 + i * 14;
    c.globalAlpha = 0.12; puff(c, x, y, 1.4 + i * 0.2, ['#3a2a20', '#54402e', '#6e5038'], i + 1);
  }
  c.globalAlpha = 0.07;
  for (let i = 0; i < 3; i++) oval(c, '#3a2a20', ((f * 0.6 + i * 190) % (W + 160)) - 80, 150 + i * 36, 90, 8);
  c.globalAlpha = 1;
  const r = rnd(3);
  for (let i = 0; i < 16; i++) rect(c, r() < 0.5 ? '#ff9a4a' : '#ffd890', (r() * W + f * (0.8 + r())) % W, 120 - ((f * (0.4 + r() * 0.5) + i * 23) % 110), 1, 1);
}

// The rows of the sea in front of the machine, drawn over its bottom edge so it
// stands in the water, not on top of it.
export const FRONT_Y = 120;
function paintFront(c) {
  paintShore(c);
  for (let x = 0; x < W; x++) c.clearRect(x, 0, 1, FRONT_Y + Math.round(Math.sin(x / 9) * 1.5 + Math.sin(x / 3.7)));
  c.clearRect(0, SHORE + 6, W, H);
}

// ---------------------------------------------------------------- the machine

// a ridge of iron fins: the mark every form of the machine keeps
function fins(c, x0, x1, y, h, step = 10) {
  for (let x = x0; x <= x1; x += step) {
    poly(c, IRON.deep, [[x - 5, y + 2], [x - 1, y - h], [x + 5, y + 2]]);
    poly(c, x > (x0 + x1) / 2 ? IRON.rim : IRON.light, [[x - 3, y + 1], [x - 1, y - h + 2], [x + 1, y + 1]]);
  }
}

export const LEV_W = 236, LEV_H = 128;
export const STACKS = [[86, 2], [150, 0]];   // stack tops, in the picture

// Its own shape: a great iron back rising out of the sea, plated like scales,
// two crane arms planted in the surf, two stacks, guns in its flanks and a
// furnace grate where a heart would be. It has no face.
function paintLeviathan(c) {
  const cx = 118, base = LEV_H - 2;
  const hump = x => 33 + Math.pow((x - cx) / 96, 2) * 74;
  // the arms, behind the body: shoulder, elbow up high, a claw down in the water
  for (const s of [-1, 1]) {
    const sh = [cx + s * 56, 74], el = [cx + s * 94, 44], cl = [cx + s * 104, 110];
    for (const [w, col] of [[12, IRON.deep], [8, IRON.dark], [3, IRON.base]]) { stroke(c, col, [sh, el], w); stroke(c, col, [el, cl], w); }
    if (s > 0) { stroke(c, IRON.rim, [[sh[0] + 1, sh[1] - 4], [el[0] + 1, el[1] - 4]], 1); stroke(c, IRON.rim, [[el[0] + 4, el[1] + 2], [cl[0] + 4, cl[1] - 4]], 1); }
    stroke(c, BRASS.dark, [[sh[0] + s * 4, sh[1] + 10], [el[0] - s * 2, el[1] + 12]], 3);
    stroke(c, BRASS.light, [[sh[0] + s * 4, sh[1] + 9], [el[0] - s * 4, el[1] + 11]], 1);
    oval(c, IRON.deep, el[0], el[1], 7, 7); oval(c, IRON.dark, el[0], el[1], 5.5, 5.5); oval(c, IRON.light, el[0] - 1, el[1] - 1, 2, 2);
    // the claw: three iron prongs dug into the surf
    for (const d of [-1, 0, 1]) {
      const tip = [cl[0] + d * 8 + s * 2, cl[1] + 14 - Math.abs(d) * 3];
      poly(c, IRON.deep, [[cl[0] - 5 + d * 3, cl[1] - 2], [cl[0] + 5 + d * 3, cl[1] - 2], tip]);
      poly(c, IRON.light, [[cl[0] - 3 + d * 3, cl[1] - 1], [cl[0] + d * 3, cl[1] - 1], [tip[0] - d, tip[1] - 4]]);
    }
    rect(c, IRON.deep, cl[0] - 9, cl[1] - 6, 18, 6); rect(c, IRON.hi, cl[0] - 9, cl[1] - 6, 18, 1);
  }
  // the side guns, poking out of the flanks
  for (const s of [-1, 1]) {
    const gx = cx + s * 70;
    stroke(c, IRON.deep, [[gx, 90], [gx + s * 20, 92]], 7);
    stroke(c, IRON.base, [[gx, 89], [gx + s * 19, 91]], 3);
    rect(c, BRASS.base, gx + s * 19 - 1, 87, 3, 8);
  }
  // the back
  blob(c, IRON.deep, [[22, base], [26, 92], [44, 60], [76, 40], [cx, 32], [160, 40], [192, 60], [210, 92], [214, base]]);
  const inner = [[26, base], [30, 92], [47, 62], [78, 43], [cx, 36], [158, 43], [189, 62], [206, 92], [210, base]];
  blob(c, IRON.dark, inner);
  // the low sun along its right shoulder: a rim the body's shape leaves showing
  c.save(); c.beginPath(); c.rect(cx + 8, 0, LEV_W, 92); c.clip();
  blob(c, IRON.rim, inner);
  blob(c, IRON.dark, inner.map(([x, y]) => [x - 2, y + 2]));
  c.restore();
  onto(c, () => {
    // form: lit left of centre, falling off into shadow
    poly(c, IRON.base, [[30, base], [36, 82], [60, 54], [98, 40], [136, 40], [128, base]]);
    poly(c, IRON.light, [[52, 84], [70, 58], [98, 45], [116, 42], [90, 60], [70, 94]]);
    // rows of overlapping plates, curved like scales over a dome
    for (const y0 of [50, 64, 78, 92, 106]) {
      const pts = []; for (let x = 20; x <= 216; x += 4) pts.push([x, y0 + Math.pow((x - cx) / 96, 2) * 20]);
      stroke(c, IRON.deep, pts, 2);
      stroke(c, IRON.light, pts.map(([x, y]) => [x, y + 2]), 1);
      for (let x = 24; x < 214; x += 7) rect(c, IRON.hi, x, y0 + Math.pow((x - cx) / 96, 2) * 20 - 3, 1, 1);
      for (let x = 32 + (y0 % 28 ? 12 : 0); x < 206; x += 26) rect(c, IRON.deep, x, y0 + Math.pow((x - cx) / 96, 2) * 20 + 2, 1, 12);
    }
    // the low sun along its right shoulder
    // rust running down from the seams
    const q = rnd(21);
    for (let i = 0; i < 28; i++) { const x = 30 + q() * 176, y = hump(x) + 8 + q() * 50; rect(c, q() < 0.5 ? RUST.base : RUST.dark, x, y, 1, 4 + q() * 10); }
    // the waterline: rust red, then wet and dark
    rect(c, RUST.dark, 0, base - 16, LEV_W, 4); rect(c, RUST.base, 0, base - 16, LEV_W, 1);
    rect(c, '#101418', 0, base - 12, LEV_W, 14);
  });
  for (let x = 58; x <= 178; x += 13) {
    const t = hump(x) - 1, h = 10 - Math.abs(x - cx) / 14;
    poly(c, IRON.deep, [[x - 6, t + 3], [x - 1, t - h], [x + 6, t + 3]]);
    poly(c, x > cx ? IRON.rim : IRON.light, [[x - 4, t + 2], [x - 1, t - h + 2], [x + 1, t + 2]]);
  }
  // two stacks, banded in brass
  for (const [sx, top] of STACKS) {
    poly(c, IRON.deep, [[sx - 8, 50], [sx - 7, top + 4], [sx + 7, top + 4], [sx + 8, 50]]);
    poly(c, IRON.base, [[sx - 6, 50], [sx - 5, top + 5], [sx - 1, top + 5], [sx - 1, 50]]);
    rect(c, IRON.rim, sx + 4, top + 6, 2, 40);
    for (const by of [top + 14, top + 30]) { rect(c, BRASS.dark, sx - 8, by, 16, 3); rect(c, BRASS.light, sx - 8, by, 16, 1); }
    rect(c, IRON.deep, sx - 10, top, 20, 5); rect(c, IRON.hi, sx - 10, top, 20, 1);
    rect(c, '#0a0608', sx - 6, top + 1, 12, 2);
    rect(c, FIRE[2], sx - 4, top + 1, 8, 1);
  }
  // the furnace heart, behind a grate in its chest
  glow(c, '#ff7a2a', cx, 80, 34, 22, 7, 0.06);
  poly(c, IRON.deep, [[cx - 22, 62], [cx + 22, 62], [cx + 26, 98], [cx - 26, 98]]);
  poly(c, IRON.dark, [[cx - 20, 64], [cx + 20, 64], [cx + 23, 96], [cx - 23, 96]]);
  rivetRow(c, cx - 18, cx + 18, 65, 6);
  grate(c, cx - 14, 70, 28, 20, 4);
  // an iron ram below it, like a warship's bow coming at you
  poly(c, IRON.deep, [[cx - 32, 99], [cx + 32, 99], [cx + 8, 120], [cx - 8, 120]]);
  poly(c, IRON.base, [[cx - 28, 101], [cx - 1, 101], [cx - 1, 118], [cx - 6, 118]]);
  poly(c, IRON.dark, [[cx + 1, 101], [cx + 28, 101], [cx + 6, 118], [cx + 1, 118]]);
  stroke(c, IRON.hi, [[cx, 101], [cx, 118]], 1);
  rivetRow(c, cx - 24, cx + 24, 103, 6);
  // chains from its flanks into the sea
  for (const s of [-1, 1]) for (let k = 0; k < 7; k++) {
    const x = cx + s * (40 + k * 1.5), y = 92 + k * 4;
    oval(c, IRON.deep, x, y, 2, 2.5); oval(c, k % 2 ? IRON.light : IRON.base, x, y, 1, 1.5);
  }
}

// Ironclad: a low iron hull with a ram, a turret of two huge guns, one stack.
// The boiler glows through a hatch amidships.
export const CLAD_W = 224, CLAD_H = 96;
function paintIronclad(c) {
  const wl = 84;
  // hull
  poly(c, IRON.deep, [[4, wl + 6], [14, wl - 18], [200, wl - 20], [220, wl - 8], [214, wl + 6]]);
  poly(c, IRON.dark, [[8, wl + 4], [17, wl - 16], [198, wl - 18], [216, wl - 8], [210, wl + 4]]);
  onto(c, () => {
    poly(c, IRON.base, [[8, wl - 16], [120, wl - 16], [110, wl - 6], [8, wl - 6]]);
    rect(c, IRON.rim, 150, wl - 18, 70, 2);
    rect(c, RUST.dark, 0, wl - 2, CLAD_W, 4); rect(c, RUST.base, 0, wl - 2, CLAD_W, 1);
    rect(c, '#101418', 0, wl + 2, CLAD_W, 8);
    for (let x = 22; x < 210; x += 22) rect(c, IRON.deep, x, wl - 16, 1, 14);
    rivetRow(c, 12, 206, wl - 14, 5);
    const q = rnd(4); for (let i = 0; i < 16; i++) rect(c, RUST.base, 14 + q() * 190, wl - 12 + q() * 6, 1, 3 + q() * 4);
  });
  // the ram bow, low at the waterline
  poly(c, IRON.deep, [[0, wl + 2], [14, wl - 12], [18, wl + 2]]);
  poly(c, IRON.light, [[3, wl + 1], [13, wl - 9], [14, wl]]);
  // deck and superstructure
  rect(c, IRON.deep, 30, wl - 26, 150, 8); rect(c, IRON.base, 30, wl - 26, 150, 2); rect(c, IRON.rim, 130, wl - 26, 50, 1);
  fins(c, 34, 104, wl - 26, 6, 10);
  // the turret and its two guns, pointing ahead
  oval(c, IRON.deep, 64, wl - 36, 24, 16);
  oval(c, IRON.dark, 64, wl - 37, 22, 14);
  onto(c, () => { oval(c, IRON.base, 58, wl - 40, 16, 10); rect(c, IRON.rim, 80, wl - 46, 8, 20); rivetRow(c, 44, 84, wl - 32, 5); });
  for (const dy of [-4, 4]) {
    stroke(c, IRON.deep, [[48, wl - 38 + dy], [6, wl - 44 + dy]], 6);
    stroke(c, IRON.base, [[48, wl - 39 + dy], [7, wl - 45 + dy]], 3);
    rect(c, IRON.deep, 2, wl - 49 + dy, 6, 7); rect(c, '#0a0608', 3, wl - 47 + dy, 3, 3);
  }
  // the bridge, a mast, the funnel
  rect(c, IRON.deep, 110, wl - 46, 26, 22); rect(c, IRON.dark, 112, wl - 44, 22, 18); rect(c, IRON.rim, 132, wl - 44, 2, 18);
  for (const x of [115, 121, 127]) rect(c, '#ffcc70', x, wl - 40, 3, 3);
  stroke(c, IRON.deep, [[123, wl - 46], [123, 6]], 3); rect(c, IRON.deep, 116, 14, 15, 4); rect(c, IRON.hi, 116, 14, 15, 1);
  poly(c, IRON.deep, [[150, wl - 24], [152, 14], [170, 14], [172, wl - 24]]);
  poly(c, IRON.base, [[153, wl - 24], [155, 16], [160, 16], [159, wl - 24]]);
  rect(c, IRON.rim, 166, 16, 3, wl - 40);
  for (const by of [24, 40]) { rect(c, BRASS.dark, 151, by, 20, 3); rect(c, BRASS.light, 151, by, 20, 1); }
  rect(c, IRON.deep, 148, 10, 26, 5); rect(c, '#0a0608', 151, 11, 20, 2); rect(c, FIRE[2], 154, 11, 14, 1);
  // the boiler, glowing through a hatch in the side: the weak point
  glow(c, '#ff7a2a', 178, wl - 11, 20, 10, 6, 0.08);
  grate(c, 168, wl - 15, 22, 9, 3);
}

// Field gun: light, mobile artillery on big wheels, the barrel lifted to lob
// shells up the beach. The cradle on its axle is where it opens.
export const GUN_W = 172, GUN_H = 116;
function paintFieldGun(c) {
  // the trail, running back to the right and resting on the sand
  poly(c, IRON.deep, [[70, 72], [168, 104], [166, 112], [64, 86]]);
  poly(c, IRON.base, [[72, 74], [164, 104], [163, 107], [70, 80]]);
  rect(c, IRON.deep, 156, 100, 14, 14); rect(c, IRON.light, 156, 100, 14, 2);
  // the far wheel, peeking out behind
  oval(c, IRON.deep, 98, 80, 30, 30); oval(c, '#1e1b20', 98, 80, 27, 27);
  // barrel: long, lifted, with the recoil cylinder under it
  stroke(c, IRON.deep, [[96, 56], [12, 16]], 15);
  stroke(c, IRON.dark, [[96, 55], [13, 15]], 11);
  stroke(c, IRON.base, [[94, 52], [14, 13]], 5);
  stroke(c, IRON.hi, [[90, 49], [18, 12]], 1);
  stroke(c, IRON.deep, [[98, 66], [40, 38]], 7);
  stroke(c, IRON.light, [[96, 64], [42, 37]], 3);
  for (const t of [0.25, 0.55]) { const x = 96 - 84 * t, y = 56 - 40 * t; stroke(c, BRASS.dark, [[x - 3, y - 7], [x + 3, y + 6]], 3); stroke(c, BRASS.light, [[x - 3, y - 7], [x - 1, y - 2]], 1); }
  poly(c, IRON.deep, [[4, 6], [16, 2], [24, 20], [12, 26]]);
  poly(c, IRON.light, [[7, 7], [15, 4], [17, 9], [9, 12]]);
  oval(c, '#0a0608', 11, 15, 3, 4);
  // breech block at the back
  rect(c, IRON.deep, 92, 46, 20, 20); rect(c, IRON.dark, 94, 48, 16, 16); rect(c, IRON.rim, 108, 48, 2, 16);
  fins(c, 66, 82, 28, 7, 8);
  // the gun shield: a slanted iron plate
  poly(c, IRON.deep, [[60, 32], [84, 24], [90, 84], [62, 92]]);
  poly(c, IRON.dark, [[63, 35], [82, 28], [87, 82], [65, 89]]);
  onto(c, () => { poly(c, IRON.light, [[63, 35], [70, 33], [72, 90], [65, 89]]); rivetRow(c, 64, 86, 40, 5); rivetRow(c, 64, 86, 76, 5); });
  // the near wheel, big and spoked
  wheel(c, 108, 84, 30, 12);
  // the cradle on the axle: the weak point
  glow(c, '#ff7a2a', 108, 84, 18, 18, 6, 0.08);
  oval(c, IRON.deep, 108, 84, 10, 10); oval(c, FIRE[2], 108, 84, 7.5, 7.5); oval(c, FIRE[3], 107, 83, 5, 5); oval(c, FIRE[4], 106, 82, 2.5, 2.5);
  for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + 0.4; rect(c, IRON.deep, 108 + Math.cos(a) * 6 - 1, 84 + Math.sin(a) * 6 - 1, 2, 2); }
}

// Machine gun: seen from the front, a ring of barrels in a crank housing on a
// wheeled carriage, its ammunition feeding in from a box on top.
export const MG_W = 164, MG_H = 116;
function paintMachineGun(c) {
  const cx = 82, cy = 66;
  // axle and wheels seen nearly edge on
  rect(c, IRON.deep, 14, 92, 136, 7); rect(c, IRON.light, 14, 92, 136, 1);
  for (const s of [-1, 1]) {
    const wx = cx + s * 62;
    oval(c, IRON.deep, wx, 84, 11, 30); oval(c, IRON.base, wx - s, 84, 8, 27); oval(c, IRON.dark, wx - s, 84, 5, 24);
    for (let k = -3; k <= 3; k++) rect(c, IRON.light, wx - s * 2 - 1, 84 + k * 7, 2, 2);
    oval(c, BRASS.base, wx, 84, 3, 4);
    if (s > 0) onto(c, () => rect(c, IRON.rim, wx + 4, 56, 4, 50));
  }
  // the body behind the barrels
  poly(c, IRON.deep, [[cx - 44, 40], [cx + 44, 40], [cx + 48, 100], [cx - 48, 100]]);
  poly(c, IRON.dark, [[cx - 41, 43], [cx + 41, 43], [cx + 45, 97], [cx - 45, 97]]);
  onto(c, () => { poly(c, IRON.base, [[cx - 41, 43], [cx - 20, 43], [cx - 24, 97], [cx - 45, 97]]); rect(c, IRON.rim, cx + 36, 43, 10, 56); rivetRow(c, cx - 38, cx + 38, 47, 6); rivetRow(c, cx - 42, cx + 42, 93, 6); });
  fins(c, cx - 38, cx - 24, 41, 7, 7); fins(c, cx + 24, cx + 38, 41, 7, 7);
  // the crank on the right side
  stroke(c, IRON.deep, [[cx + 46, cy], [cx + 60, cy - 2], [cx + 64, cy - 16]], 4);
  stroke(c, IRON.hi, [[cx + 47, cy - 1], [cx + 59, cy - 3]], 1);
  oval(c, BRASS.dark, cx + 64, cy - 18, 4, 4); oval(c, BRASS.light, cx + 63, cy - 19, 2, 2);
  // the barrel cluster: a ring of muzzles you can read from anywhere
  oval(c, IRON.deep, cx, cy, 28, 26); oval(c, IRON.base, cx, cy, 25.5, 23.5); oval(c, IRON.dark, cx + 1, cy + 1, 21, 19);
  onto(c, () => { for (let k = 0; k < 6; k++) rect(c, IRON.rim, cx + 18 + k, cy - 18 + k * 5, 2, 4); });
  oval(c, BRASS.dark, cx, cy, 6, 6); oval(c, BRASS.base, cx - 1, cy - 1, 4, 4);
  for (let k = 0; k < 8; k++) {
    const a = k * Math.PI / 4 - Math.PI / 2, bx = cx + Math.cos(a) * 14, by = cy + Math.sin(a) * 13;
    oval(c, IRON.deep, bx, by, 5.5, 5.5); oval(c, IRON.light, bx - 0.5, by - 0.5, 4.5, 4.5); oval(c, '#0a0608', bx, by, 2.5, 2.5);
  }
  // the ammunition box and the feed down into the gun: the weak point
  rect(c, IRON.deep, cx - 4, 30, 8, 14); rect(c, BRASS.base, cx - 3, 30, 6, 14);
  for (let y = 31; y < 44; y += 3) rect(c, BRASS.light, cx - 3, y, 6, 1);
  glow(c, '#ffb040', cx, 20, 26, 16, 6, 0.08);
  rect(c, IRON.deep, cx - 20, 4, 40, 28); rect(c, BRASS.dark, cx - 18, 6, 36, 24);
  rect(c, FIRE[3], cx - 15, 9, 30, 6);
  for (let x = cx - 14; x < cx + 15; x += 4) { rect(c, BRASS.light, x, 10, 2, 4); rect(c, FIRE[4], x, 10, 2, 1); }
  rect(c, BRASS.light, cx - 18, 6, 36, 1);
  rivetRow(c, cx - 16, cx + 16, 25, 6, BRASS.light);
}

// Locomotive: an iron engine on the rails, facing left. It rams along the
// lit track, then stalls with its firebox open.
export const LOCO_W = 176, LOCO_H = 96;
function paintLocomotive(c) {
  const rail = 88;
  // the frame, the red buffer beam and the cowcatcher
  rect(c, IRON.deep, 14, rail - 26, 156, 8); rect(c, IRON.light, 14, rail - 26, 156, 1);
  rect(c, '#2a0c0c', 6, rail - 30, 12, 10); rect(c, '#9a2a1c', 7, rail - 29, 10, 5);
  poly(c, IRON.deep, [[2, rail - 2], [16, rail - 22], [30, rail - 22], [30, rail - 2]]);
  for (let x = 6; x < 30; x += 4) stroke(c, IRON.light, [[x, rail - 3], [Math.min(29, x + 8), rail - 20]], 1);
  // the boiler: a long banded cylinder
  rect(c, IRON.deep, 22, rail - 62, 104, 38);
  rect(c, IRON.dark, 24, rail - 60, 100, 34);
  onto(c, () => {
    rect(c, IRON.base, 24, rail - 58, 100, 10); rect(c, IRON.light, 24, rail - 56, 100, 3);
    rect(c, IRON.rim, 24, rail - 60, 100, 1);
    rect(c, IRON.deep, 24, rail - 32, 100, 6);
    for (const x of [44, 72, 100]) { rect(c, BRASS.dark, x, rail - 60, 3, 34); rect(c, BRASS.light, x, rail - 60, 1, 34); }
    const q = rnd(8); for (let i = 0; i < 10; i++) rect(c, RUST.base, 26 + q() * 96, rail - 46 + q() * 12, 1, 3 + q() * 5);
  });
  fins(c, 92, 118, rail - 61, 7, 9);
  // smokebox door and the headlamp
  oval(c, IRON.deep, 22, rail - 43, 8, 19); oval(c, IRON.base, 21, rail - 43, 6, 17); oval(c, IRON.dark, 21, rail - 43, 3, 10);
  glow(c, '#ffe08a', 12, rail - 64, 16, 10, 6, 0.1);
  rect(c, IRON.deep, 12, rail - 72, 14, 12); rect(c, '#fff0b0', 13, rail - 70, 6, 8); rect(c, '#ffc860', 19, rail - 70, 4, 8);
  // the tall stack, the brass dome, the sand box
  poly(c, IRON.deep, [[36, rail - 62], [32, rail - 82], [28, rail - 90], [52, rail - 90], [48, rail - 82], [44, rail - 62]]);
  poly(c, IRON.base, [[38, rail - 62], [35, rail - 82], [32, rail - 88], [38, rail - 88], [39, rail - 62]]);
  rect(c, IRON.rim, 44, rail - 86, 3, 22);
  rect(c, '#0a0608', 31, rail - 92, 18, 3); rect(c, FIRE[2], 33, rail - 92, 14, 1);
  oval(c, BRASS.dark, 84, rail - 64, 9, 8); oval(c, BRASS.base, 83, rail - 65, 7, 6); oval(c, BRASS.light, 81, rail - 67, 3, 2);
  rect(c, IRON.deep, 58, rail - 68, 12, 8); rect(c, IRON.light, 58, rail - 68, 12, 1);
  // the cab at the back, its window lit by the fire inside
  rect(c, IRON.deep, 122, rail - 78, 50, 56);
  rect(c, IRON.dark, 124, rail - 74, 46, 50);
  rect(c, IRON.deep, 118, rail - 82, 58, 6); rect(c, IRON.hi, 118, rail - 82, 58, 1); rect(c, IRON.rim, 150, rail - 82, 26, 1);
  rect(c, '#0a0608', 130, rail - 68, 16, 16); rect(c, '#ffa63a', 131, rail - 64, 14, 11); rect(c, '#ffd890', 132, rail - 63, 6, 4);
  onto(c, () => rect(c, IRON.rim, 164, rail - 76, 6, 52));
  // the firebox under the cab, its door open: the weak point
  glow(c, '#ff7a2a', 146, rail - 22, 26, 12, 6, 0.08);
  grate(c, 134, rail - 30, 24, 10, 3);
  // wheels: a small leading wheel, three big drivers, the rod that ties them
  wheel(c, 36, rail - 8, 8, 8);
  for (const x of [70, 102, 134]) wheel(c, x, rail - 15, 14, 10);
  rect(c, IRON.deep, 30, rail - 16, 12, 8); rect(c, IRON.light, 30, rail - 16, 12, 2);
  stroke(c, '#1a1414', [[38, rail - 12], [138, rail - 11]], 4);
  stroke(c, BRASS.base, [[38, rail - 13], [138, rail - 12]], 2);
  for (const x of [70, 102, 134]) { oval(c, BRASS.dark, x + 4, rail - 12, 2.5, 2.5); oval(c, BRASS.light, x + 4, rail - 13, 1, 1); }
}

// A shipping crate on the sand. It stops bullets, then breaks.
export const CRATE_W = 28, CRATE_H = 28;
const paintCrate = broken => c => {
  const x = 2, y = 4, w = 24, fh = 16, th = 7;
  if (broken) {
    // what is left: the bottom half and splinters
    rect(c, WOOD.deep, x, y + th + 8, w, fh - 7);
    rect(c, WOOD.base, x + 1, y + th + 9, w - 2, fh - 9);
    for (const [a, b] of [[x + 2, 6], [x + 8, 2], [x + 14, 5], [x + 20, 3]]) poly(c, WOOD.light, [[a, y + th + 10], [a + 2, y + th + 10 - b], [a + 4, y + th + 10]]);
    rect(c, WOOD.dark, x + 1, y + th + 14, w - 2, 1);
    for (const [px, py] of [[1, 22], [24, 24], [12, 26]]) rect(c, WOOD.light, px, py, 3, 1);
    return;
  }
  // the top face, lit
  poly(c, WOOD.deep, [[x, y + th], [x + 4, y], [x + w + 2, y], [x + w, y + th]]);
  poly(c, WOOD.light, [[x + 1, y + th - 1], [x + 4.5, y + 1], [x + w + 1, y + 1], [x + w - 1, y + th - 1]]);
  for (let k = 1; k < 4; k++) stroke(c, WOOD.base, [[x + 1 + k * 6, y + th - 1], [x + 4 + k * 6, y + 1]], 1);
  // the front face
  rect(c, WOOD.deep, x, y + th, w, fh);
  rect(c, WOOD.base, x + 1, y + th + 1, w - 2, fh - 2);
  for (const yy of [y + th + 5, y + th + 10]) rect(c, WOOD.dark, x + 1, yy, w - 2, 1);
  stroke(c, WOOD.dark, [[x + 2, y + th + fh - 2], [x + w - 3, y + th + 2]], 2);
  stroke(c, WOOD.hi, [[x + 2, y + th + fh - 3], [x + w - 3, y + th + 1]], 1);
  // iron corner bands, catching the sun on the right
  for (const bx of [x, x + w - 3]) rect(c, IRON.dark, bx, y + th, 3, fh);
  rect(c, IRON.rim, x + w - 1, y + th, 1, fh);
  rect(c, IRON.dark, x + w, y + 1, 2, th);
  rect(c, '#2a1a12', x + 7, y + th + 6, 10, 3);
};

// a puff of stack smoke, and the sand the heroes kick up as they run
function paintPuff(c) { puff(c, 15, 11, 0.62, ['#2a1e1a', '#4a3628', '#6e5038'], 5); }
function paintBoots(c) {
  oval(c, '#3e3026', 13, 4, 12, 3); oval(c, '#6a5440', 12, 3.5, 9, 2); rect(c, '#a8865e', 6, 2, 5, 1); rect(c, '#c8a878', 16, 3, 3, 1);
}

// ---------------------------------------------------------------- the fight

// Where each form stands, its weak point and what it is called.
const ORDER = ['clad', 'gun', 'mg', 'loco'];
const FORM = {
  clad: { at: { x: 234, y: 86 }, key: 'anim_lv_clad', depth: 10, weak: { x: 301, y: 111 }, name: 'IRONCLAD', open: 'Boiler open!',
    stacks: [{ x: 283, y: 46 }], guns: [{ x: 124, y: 70 }, { x: 124, y: 78 }] },
  gun: { at: { x: 240, y: 144 }, key: 'anim_lv_gun', depth: 199, weak: { x: 262, y: 170 }, name: 'FIELD GUN', open: 'Gun carriage open!',
    muzzle: { x: 165, y: 101 }, box: { x0: 198, x1: 330, y0: 140, y1: 197 }, shade: { x: 254, y: 199, w: 156, h: 13 } },
  mg: { at: { x: 240, y: 148 }, key: 'anim_lv_mg', depth: 205, weak: { x: 240, y: 108 }, name: 'MACHINE GUN', open: 'Ammo feed open!',
    box: { x0: 170, x1: 310, y0: 140, y1: 203 }, shade: { x: 236, y: 205, w: 156, h: 12 } },
  loco: { key: 'anim_lv_loco', name: 'RAILROAD', open: 'Firebox open!' }
};
const BASE_STACKS = [{ x: 208, y: 8 }, { x: 272, y: 6 }];
const MUZZLE = { x: 240, y: 156 };          // the machine gun's barrels
const RAIL_HALF = 13;                        // this close to a lit rail, the engine hits you
const APPEAR = 400, REBUILD = 1000;
const DMG = { 1: 3, 2: 3.5 };                // a weak point hit, phases 1 and 2
const CRATE_HP = 2;

// What each form says the first time round (phase 1 only).
const WARN = {
  clad: 'IRONCLAD. Its huge guns hit ships miles away. Get close to the hull!',
  gun: 'FIELD GUN. Light artillery made massed charges suicidal. Zigzag and spread out!',
  mg: 'MACHINE GUN. By the 1880s it was an effective battlefield weapon. Hide behind a crate!',
  loco: 'RAILROAD. It moves as fast as the swiftest cavalry. Get off the lit rail!'
};

let ST = null;

const solo = G => G.teamSize() <= 1;
const near = (h, p, r) => Math.hypot(p.x - h.x, p.y - (h.y - 14)) <= r;
const sumOf = (G, key, i) => G.theirs(key).reduce((a, v) => a + ((v && +v[i]) || 0), 0);
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const ease = k => 1 - (1 - k) * (1 - k);

// ---------- timing ----------

function warnFor(G) {
  const s = solo(G);
  if (ST.phase === 1) return ST.cycle === 1 ? (s ? 3000 : 2600) : (s ? 2000 : 1800);
  return ST.phase === 2 ? (s ? 1600 : 1400) : (s ? 1500 : 1300);
}
const openFor = G => (solo(G) ? { 1: 3800, 2: 3200, 3: 2400 } : { 1: 3200, 2: 2800, 3: 2000 })[ST.phase];
const fireFor = id => ({ clad: 1900, gun: 3000, mg: ST.phase === 2 ? 3900 : 1900, loco: 2200 })[id];
const zoneY = () => (ST.phase === 1 ? 202 : 194);

// ---------- the weak points of phase 3 ----------

const wpNeed = G => 3 + G.teamSize();
const wpHits = (G, i) => ST.wp[i] + sumOf(G, 'w', i);
const brokenCount = () => ORDER.filter(id => ST.broken[id]).length;

function progressOf(G) {
  if (!ST || ST.gone) return 100;
  return ORDER.reduce((a, id, i) => a + (ST.broken[id] ? 1 : Math.min(1, wpHits(G, i) / wpNeed(G))), 0) * 25;
}

// Alone, phase 3's health bar is set from the weak points (a team's arena asks progress()).
function sync(G) {
  if (G.team || G.over || ST.phase !== 3) return;
  const want = 100 - progressOf(G);
  if (want < G.hp - 0.01) G.damage(G.hp - want);
}

// ---------- where things are on a turn ----------

function locoAt(T) {
  // the engine's centre and whether it is in a rail's way
  const f = T.t - T.warnEnd;
  const enter = T.dir < 0 ? W + 62 : -62, leave = T.dir < 0 ? -110 : W + 110;
  if (T.t < T.warnEnd) return { x: enter + Math.sin(T.t / 40) * (T.t > T.warnEnd - 700 ? 1.5 : 0), hot: false };
  if (f < 850) return { x: enter + (leave - enter) * (f / 850), hot: true };
  if (f < 1100) return { x: leave, hot: false };
  if (f < 2000) return { x: leave + (T.stallX - leave) * ease((f - 1100) / 900), hot: false };
  return { x: T.stallX, hot: false };
}

function weakOf(id, T) {
  if (id !== 'loco') return FORM[id].weak;
  return { x: T.stallX - T.dir * 58, y: T.rail - 27 };
}

function boxOf(id, T) {
  if (id !== 'loco') return FORM[id].box;
  if (T.t < T.warnEnd + 1100) return null;
  const x = locoAt(T).x;
  return { x0: x - 84, x1: x + 84, y0: T.rail - 30, y1: T.rail + 5 };
}

// ---------- the turns ----------

function nextIds(G) {
  if (ST.phase === 1) {
    const id = ORDER[ST.idx % 4];
    ST.cycle = Math.floor(ST.idx / 4) + 1;
    ST.idx++;
    return [id];
  }
  if (ST.phase === 2) {
    if (!ST.queue.length) {
      ST.queue = shuffle([['clad'], ['gun'], ['mg'], ['loco'], ['mg', 'loco'], ['clad', 'gun']]);
      if (ST.last && ST.queue[0].join() === ST.last) ST.queue.push(ST.queue.shift());
    }
    return ST.queue.shift();
  }
  const left = ORDER.filter(id => !ST.broken[id]);
  let pick = shuffle(left.slice());
  if (pick.length > 1 && pick[0] === ST.last) pick.push(pick.shift());
  return [pick[0] || 'clad'];
}

function begin(G, ids) {
  const T = { ids, t: 0, state: 'warn', warn: warnFor(G), fire: Math.max(...ids.map(fireFor)), open: openFor(G),
    rail: RAILS[0], dir: -1, stallX: 240, gunIn: 0, aimAt: 0, waves: 0, sweeps: [], said: false };
  T.warnEnd = APPEAR + T.warn; T.fireEnd = T.warnEnd + T.fire; T.openEnd = T.fireEnd + T.open; T.end = T.openEnd + REBUILD;
  if (ids.includes('loco')) {
    T.rail = ids.includes('mg') ? RAILS[1] : RAILS[Math.random() < 0.5 ? 0 : 1];
    T.dir = ST.phase === 1 ? -1 : (Math.random() < 0.5 ? -1 : 1);
    T.stallX = 200 + Math.round(Math.random() * 80);
    sfx.play('alert');
  }
  if (ids.includes('mg')) {
    const d = Math.random() < 0.5 ? 1 : -1;
    const one = (at, dir) => ({ at, len: 1700, a0: dir > 0 ? 0 : Math.PI, a1: dir > 0 ? Math.PI : 0, last: null, hitMe: false, used: new Set() });
    T.sweeps = ST.phase === 2 ? [one(0, d), one(2100, -d)] : [one(100, d)];
    // a fresh crate is unloaded when one is gone
    const gone = ST.crates.filter(c => c.hp <= 0);
    if (gone.length) fixCrate(G, gone[Math.floor(Math.random() * gone.length)]);
  }
  ST.turn = T;
  ST.last = ids.join();
  const word = ST.phase === 1 && ST.cycle === 1;
  if (word) say(G, WARN[ids[0]], T.warnEnd + 300);
  ids.forEach(id => {
    if (id === 'loco') return;
    const f = FORM[id];
    burst(G, f.at.x, f.at.y + 20, 0x6e5038, 12, 40);
  });
  burst(G, BOSS_AT.x, BOSS_AT.y + 10, 0x6e5038, 10, 50);
  sfx.play('drum');
  G.cameras.main.shake(260, 0.004);
}

// ---------- what the turn does each frame ----------

function stepTurn(G, dt) {
  const T = ST.turn;
  if (!T) { if ((ST.wait -= dt) <= 0) begin(G, nextIds(G)); return; }
  const was = T.t;
  T.t += dt;
  const f = T.t - T.warnEnd, f0 = was - T.warnEnd;
  const state = T.t < T.warnEnd ? 'warn' : T.t < T.fireEnd ? 'fire' : T.t < T.openEnd ? 'open' : 'rebuild';
  if (state !== T.state) {
    T.state = state;
    if (state === 'open') opened(G, T);
    if (state === 'rebuild') { sfx.play('drum'); burst(G, BOSS_AT.x, BOSS_AT.y + 20, 0x6e5038, 12, 50); }
  }
  // the attacks
  if (state === 'fire') {
    if (T.ids.includes('clad')) for (const at of [0, 650, 1300]) if (f >= at && f0 < at) salvo(G);
    if (T.ids.includes('gun')) {
      T.gunIn -= dt;
      if (T.gunIn <= 0 && f < T.fire - 900) { T.gunIn = solo(G) ? 760 : 620; fieldShell(G, T); }
    }
    if (T.ids.includes('mg')) T.sweeps.forEach(s => stepSweep(G, s, f));
    if (T.ids.includes('loco')) stepRam(G, T, f, f0);
  }
  if (T.t >= T.end) { ST.turn = null; ST.wait = 0; }
}

function opened(G, T) {
  sfx.play('ok');
  T.ids.forEach(id => {
    if (ST.phase === 3 && ST.broken[id]) return;
    const p = weakOf(id, T);
    floatText(G, p.x, p.y - 22, FORM[id].open, '#ffe27a', { quick: true });
  });
}

// IRONCLAD: the guns shell everything past the near band, three times.
function salvo(G) {
  const y0 = zoneY(), h = G.hero;
  sfx.play('boom');
  G.cameras.main.shake(320, 0.009);
  FORM.clad.guns.forEach(p => burst(G, p.x, p.y, 0xffc070, 8, 18));
  for (let i = 0; i < 9; i++) burst(G, 20 + Math.random() * (W - 40), y0 + 8 + Math.random() * (AREA.bottom - y0), i % 3 ? 0x8a6a4a : 0xffa63a, 6, 22);
  ST.flash = 160;
  if (!G.down && h.y >= y0 - 2) { G.hurt(); hint(G, 'clad'); }
}

// FIELD GUN: a shell that lands where a hero is heading, bigger on a crowd.
function fieldShell(G, T) {
  const hs = G.heroes();
  if (!hs.length) return;
  const p = hs[T.aimAt++ % hs.length];
  const v = ST.vel[p.uid] || { vx: 0, vy: 0 };
  const lead = 0.85;
  const x = Phaser.Math.Clamp(p.x + v.vx * lead, 20, W - 20), y = Phaser.Math.Clamp(p.y + v.vy * lead, AREA.top + 2, AREA.bottom);
  const crowd = hs.filter(o => o !== p && Math.hypot(o.x - p.x, o.y - p.y) < 50).length;
  const warn = ST.phase === 1 ? (solo(G) ? 950 : 850) : (solo(G) ? 820 : 720);
  ST.blasts.push({ x, y, r: 19 + crowd * 11, left: warn, warn });
  ST.recoil = 200;
  sfx.play('crack');
}

function stepBlasts(G, dt) {
  const h = G.hero;
  ST.blasts = ST.blasts.filter(b => {
    b.left -= dt;
    if (b.left > 0) return true;
    burst(G, b.x, b.y, 0xffa63a, 12, b.r + 8);
    burst(G, b.x, b.y, 0x6e5038, 8, b.r);
    sfx.play('boom');
    G.cameras.main.shake(150, 0.005);
    if (!G.down && Math.hypot(h.x - b.x, (h.y - b.y) * 1.8) < b.r) { G.hurt(); hint(G, 'gun'); }
    return false;
  });
}

// MACHINE GUN: one long sweep. A crate between the barrels and you takes it.
const angOf = p => Math.atan2(Math.max(0, p.y - MUZZLE.y), p.x - MUZZLE.x);
function coverFor(p) {
  const dh = Math.hypot(p.x - MUZZLE.x, p.y - MUZZLE.y), ah = angOf(p);
  return ST.crates.find(c => {
    if (c.hp <= 0) return false;
    const q = { x: c.x, y: c.y + 4 }, dc = Math.hypot(q.x - MUZZLE.x, q.y - MUZZLE.y);
    return dh > dc + 6 && Math.abs(ah - angOf(q)) < Math.atan2(15, dc);
  }) || null;
}

function stepSweep(G, s, f) {
  const k = (f - s.at) / s.len;
  if (k < 0 || k > 1) { if (k > 1 && s.last != null) s.last = null; return; }
  const a = s.a0 + (s.a1 - s.a0) * k, prev = s.last == null ? s.a0 : s.last;
  s.last = a;
  s.now = a;
  ST.mgFire = 120;
  if (Math.random() < 0.5) sfx.play('crack');
  const lo = Math.min(prev, a) - 0.03, hi = Math.max(prev, a) + 0.03;
  // heroes the line crosses this frame: mine is hurt here, theirs on their own screens
  const h = G.hero;
  if (!G.down && !s.hitMe && Math.hypot(h.x - MUZZLE.x, h.y - MUZZLE.y) > 22) {
    const ah = angOf(h);
    if (ah >= lo && ah <= hi) {
      const c = coverFor(h);
      if (c) { if (!s.used.has(c)) { s.used.add(c); chip(G, c); } }
      else if (G.dashFor <= 0) { s.hitMe = true; G.hurt(); hint(G, 'mg'); }
    }
  }
}

function chip(G, c) {
  c.hp--;
  burst(G, c.x, c.y, 0xcaa068, 10, 18);
  sfx.play('crack');
  if (c.hp <= 0) {
    c.img.setTexture('anim_lv_crate1');
    floatText(G, c.x, c.y - 18, 'crate broken', '#e8c890', { quick: true });
  } else {
    c.img.setTint(0xffd8a0);
    G.time.delayedCall(90, () => c.img.clearTint());
  }
}

function fixCrate(G, c) {
  c.hp = CRATE_HP;
  c.img.setTexture('anim_lv_crate0').setAlpha(0);
  G.tweens.add({ targets: c.img, alpha: 1, duration: 500 });
}

// RAILROAD: the engine rams along the lit rail, then backs in and stalls.
function stepRam(G, T, f, f0) {
  const at = locoAt(T);
  if (f0 < 0 && f >= 0) { sfx.play('rumble'); G.cameras.main.shake(800, 0.007); }
  if (f >= 1100 && f0 < 1100) sfx.play('whoosh');
  const h = G.hero;
  if (at.hot && !G.down && Math.abs(h.y - T.rail) < RAIL_HALF && Math.abs(h.x - at.x) < 86) { G.hurt(); hint(G, 'loco'); }
  if (at.hot && Math.random() < 0.6) burst(G, at.x - T.dir * 70, T.rail + 2, 0x8a6a4a, 2, 14);
}

// The first time an invention hurts you, the history says why.
function hint(G, id) {
  if (ST.hinted[id] || G.hearts < 1) return;
  ST.hinted[id] = true;
  const line = {
    clad: 'Steam warships hit from miles away. Up close, the guns pass over you.',
    gun: 'It aims where you are going. Change direction, and do not bunch up.',
    mg: 'Nothing in the open survives the sweep. Get a crate between you and the gun.',
    loco: 'Railroads moved as fast as cavalry. Step off the lit rail.'
  }[id];
  say(G, line, 4200);
}

// ---------- heroes running ----------

// How fast each hero is going, so the field gun can lead them.
function trackHeroes(G, dt) {
  const seen = {};
  G.heroes().forEach(p => {
    const o = ST.track[p.uid];
    seen[p.uid] = { x: p.x, y: p.y };
    if (!o || dt <= 0) return;
    const v = ST.vel[p.uid] || (ST.vel[p.uid] = { vx: 0, vy: 0 });
    const k = Math.min(1, dt / 220);
    v.vx += ((p.x - o.x) / dt * 1000 - v.vx) * k;
    v.vy += ((p.y - o.y) / dt * 1000 - v.vy) * k;
  });
  ST.track = seen;
}

// A hero cannot walk through the guns, the engine or a crate.
function bump(G) {
  const h = G.hero, T = ST.turn, boxes = [];
  if (T && T.t > APPEAR && T.t < T.openEnd) T.ids.forEach(id => { const b = boxOf(id, T); if (b) boxes.push(b); });
  ST.crates.forEach(c => { if (c.hp > 0) boxes.push({ x0: c.x - 12, x1: c.x + 12, y0: c.y - 4, y1: c.y + 16 }); });
  boxes.forEach(b => {
    const l = h.x - b.x0, r = b.x1 - h.x, u = h.y - b.y0, d = b.y1 - h.y;
    if (l <= 0 || r <= 0 || u <= 0 || d <= 0) return;
    const opts = [[l, () => { h.x -= l; }], [r, () => { h.x += r; }], [d, () => { h.y += d; }]];
    if (b.y0 > AREA.top + 2) opts.push([u, () => { h.y -= u; }]);
    opts.sort((a, b2) => a[0] - b2[0])[0][1]();
  });
}

// ---------- drawing ----------

function view(G, dt) {
  const T = ST.turn, k = Math.min(1, dt / 200);
  const toward = (o, a) => o.setAlpha(o.alpha + (a - o.alpha) * k);
  const shown = id => !!T && T.ids.includes(id) && T.t >= APPEAR * 0.4 && T.t < T.openEnd;
  const baseUp = !T || T.t < APPEAR * 0.6 || T.t >= T.openEnd;
  toward(ST.base, ST.gone ? ST.base.alpha : baseUp ? 1 : 0);
  ST.base.setPosition(BOSS_AT.x + (T && T.t < APPEAR ? Math.sin(T.t / 25) * 1.5 : 0), ST.base.y);
  // a hero behind a form on the beach sees through it
  const behind = (x0, x1, y1) => G.heroes().some(h => h.x > x0 && h.x < x1 && h.y < y1);
  ORDER.forEach(id => {
    const img = ST.img[id], on = shown(id);
    // phase 3: the armor is shut, cold grey iron, until the weak point opens
    if (ST.phase === 3) img.setTint(T && T.state === 'open' ? 0xffffff : 0xa8a4bc);
    if (id === 'loco') {
      if (on) {
        const at = locoAt(T);
        img.setPosition(Math.round(at.x), T.rail - 42).setScale(T.dir < 0 ? 1 : -1, 1).setDepth(T.rail + 12);
        img.setAlpha(!at.hot && behind(at.x - 84, at.x + 84, T.rail + 6) ? 0.55 : 1);
        ST.shade.loco.setPosition(at.x - 4, T.rail + 4).setAlpha(0.45);
      } else { toward(img, 0); ST.shade.loco.setAlpha(Math.min(ST.shade.loco.alpha, img.alpha * 0.45)); }
      return;
    }
    const see = id !== 'clad' && behind(FORM[id].box.x0 - 16, FORM[id].box.x1 + 16, FORM[id].box.y1);
    toward(img, on ? (see ? 0.55 : 1) : 0);
    const shake = on && T.state === 'warn' && T.t > T.warnEnd - 500 ? Math.sin(T.t / 30) : 0;
    const kick = id === 'gun' && ST.recoil > 0 ? 2 : 0;
    img.setPosition(FORM[id].at.x + shake + kick, FORM[id].at.y);
    if (ST.shade[id]) ST.shade[id].setAlpha(on ? Math.min(0.45, img.alpha) : img.alpha * 0.45);
  });
  ST.recoil -= dt;
  ST.flash -= dt;

  // the telegraphs on the sand
  const g = ST.fx;
  g.clear();
  if (T && (T.state === 'warn' || T.state === 'fire') && T.t > APPEAR) {
    const late = ST.phase > 1 || ST.cycle > 1;
    const show = !late || T.t > APPEAR + T.warn * 0.35 || T.state === 'fire';
    const blink = T.state === 'warn' ? (Math.floor(T.t / 120) % 2 ? 0.55 : 1) : 0.8;
    if (show && T.ids.includes('clad')) {
      const y0 = zoneY();
      g.fillStyle(0xff3a2a, 0.2 * blink).fillRect(0, y0, W, H - y0);
      g.fillStyle(0xff6a4a, blink);
      for (let x = 2; x < W; x += 9) g.fillRect(x, y0 - 1, 5, 2);
      for (const x of [40, 160, 320, 440]) g.fillTriangle(x - 6, y0 - 4, x + 6, y0 - 4, x, y0 - 12);
      if (ST.flash > 0) g.fillStyle(0xffd080, 0.25).fillRect(0, y0, W, H - y0);
    }
    if (show && T.ids.includes('loco')) {
      const y = T.rail;
      g.fillStyle(0xff3a2a, 0.2 * blink).fillRect(0, y - 10, W, 20);
      g.fillStyle(0xff6a4a, blink);
      for (let x = 2; x < W; x += 10) { g.fillRect(x, y - 11, 6, 1); g.fillRect(x, y + 10, 6, 1); }
      for (const x of [60, 180, 300, 420]) g.fillTriangle(x + T.dir * 7, y, x - T.dir * 3, y - 6, x - T.dir * 3, y + 6);
      if (T.state === 'warn') { const ex = T.dir < 0 ? W - 6 : 6; g.fillStyle(0xffe08a, 0.3 * blink).fillEllipse(ex, y - 30, 40, 26); }
    }
    if (show && T.ids.includes('mg') && T.state === 'warn') {
      // the fan it will sweep, and the shadows the crates throw
      const s = T.sweeps[0], R = 330;
      g.fillStyle(0xff3a2a, 0.11 * blink);
      for (let i = 0; i < 18; i++) { const a = i * Math.PI / 18, b = (i + 1) * Math.PI / 18; g.fillTriangle(MUZZLE.x, MUZZLE.y, MUZZLE.x + Math.cos(a) * R, MUZZLE.y + Math.sin(a) * R, MUZZLE.x + Math.cos(b) * R, MUZZLE.y + Math.sin(b) * R); }
      g.fillStyle(0xfff0c0, 0.16);
      ST.crates.forEach(c => {
        if (c.hp <= 0) return;
        const q = { x: c.x, y: c.y + 4 }, dc = Math.hypot(q.x - MUZZLE.x, q.y - MUZZLE.y), a = angOf(q), w = Math.atan2(15, dc);
        const p = (ang, d) => [MUZZLE.x + Math.cos(ang) * d, MUZZLE.y + Math.sin(ang) * d];
        const [x0, y0] = p(a - w, dc + 8), [x1, y1] = p(a + w, dc + 8), [x2, y2] = p(a + w, dc + 70), [x3, y3] = p(a - w, dc + 70);
        g.fillTriangle(x0, y0, x1, y1, x2, y2); g.fillTriangle(x0, y0, x2, y2, x3, y3);
      });
      // an arrow round the arc: which way it sweeps
      g.fillStyle(0xff6a4a, blink);
      const dir = s.a1 > s.a0 ? 1 : -1;
      for (let i = 1; i < 6; i++) { const a = (dir > 0 ? i : 6 - i) * Math.PI / 6, r = 40; const x = MUZZLE.x + Math.cos(a) * r, y = MUZZLE.y + Math.sin(a) * r, tx = -Math.sin(a) * dir, ty = Math.cos(a) * dir; g.fillTriangle(x + tx * 6, y + ty * 6, x - ty * 4, y + tx * 4, x + ty * 4, y - tx * 4); }
    }
    if (show && T.ids.includes('gun') && T.state === 'warn' && !G.down) {
      // a crosshair where the gun expects you to be
      const v = ST.vel[G.team ? G.team.uid : 'me'] || { vx: 0, vy: 0 };
      const x = G.hero.x + v.vx * 0.85, y = G.hero.y + v.vy * 0.85;
      g.lineStyle(1, 0xffb04a, blink).strokeEllipse(x, y, 26, 12).lineBetween(x - 16, y, x - 6, y).lineBetween(x + 6, y, x + 16, y);
    }
  }
  // the machine gun's line of bullets, cut short by a crate
  const b = ST.beam;
  b.clear();
  if (T && T.state === 'fire' && T.ids.includes('mg')) T.sweeps.forEach(s => {
    const k2 = (T.t - T.warnEnd - s.at) / s.len;
    if (k2 < 0 || k2 > 1 || s.now == null) return;
    const a = s.now;
    let len = 340;
    ST.crates.forEach(c => {
      if (c.hp <= 0) return;
      const q = { x: c.x, y: c.y + 4 }, dc = Math.hypot(q.x - MUZZLE.x, q.y - MUZZLE.y);
      if (Math.abs(a - angOf(q)) < Math.atan2(13, dc) && dc < len) { len = dc - 6; if (Math.random() < 0.5) burst(G, c.x, c.y, 0xffe08a, 1, 8); }
    });
    const ex = MUZZLE.x + Math.cos(a) * len, ey = MUZZLE.y + Math.sin(a) * len;
    b.lineStyle(7, 0xff4a2a, 0.25).lineBetween(MUZZLE.x, MUZZLE.y, ex, ey);
    b.lineStyle(3, 0xffb050, 1).lineBetween(MUZZLE.x, MUZZLE.y, ex, ey);
    b.lineStyle(1, 0xfff0b0, 1).lineBetween(MUZZLE.x, MUZZLE.y, ex, ey);
    b.fillStyle(0xfff0b0, 1);
    for (let d = 20 + (G.clock / 6) % 14; d < len; d += 14) b.fillRect(MUZZLE.x + Math.cos(a) * d - 1, MUZZLE.y + Math.sin(a) * d - 1, 2, 2);
    if (Math.random() < 0.6) burst(G, ex, ey, 0x8a6a4a, 1, 10);
  });
  // shells coming down: a ring that closes and flashes
  ST.blasts.forEach(s => {
    const k3 = s.left / s.warn, on = Math.floor(s.left / 90) % 2 ? 0.6 : 1;
    b.fillStyle(0xff3a2a, 0.14).fillEllipse(s.x, s.y, s.r * 2, s.r * 1.1);
    b.lineStyle(2, 0xff6a50, on).strokeEllipse(s.x, s.y, s.r * 2, s.r * 1.1);
    b.lineStyle(1, 0xffd08a, on).strokeEllipse(s.x, s.y, s.r * 2 * k3, s.r * 1.1 * k3);
  });
  // flashes at the muzzles
  ST.mgFire -= dt;
  ST.muzzle.setPosition(MUZZLE.x, MUZZLE.y).setAlpha(ST.mgFire > 0 && Math.floor(G.clock / 40) % 2 ? 0.9 : 0);
  ST.gunFlash.setAlpha(ST.recoil > 80 ? 0.9 : 0);

  // the open weak points: a ring of light that pulses
  const r = ST.ring;
  r.clear();
  if (T && T.state === 'open') T.ids.forEach(id => {
    if (ST.phase === 3 && ST.broken[id]) return;
    const p = weakOf(id, T), left = (T.openEnd - T.t) / T.open, pulse = 1 + Math.sin(G.clock / 90) * 0.15;
    r.fillStyle(0xffe27a, 0.18).fillEllipse(p.x, p.y, 34 * pulse, 24 * pulse);
    r.lineStyle(2, 0xffe27a, 0.95).strokeEllipse(p.x, p.y, 30 * pulse, 20 * pulse);
    r.fillStyle(0x1a1214, 0.8).fillRect(p.x - 16, p.y + 14, 32, 3);
    r.fillStyle(0xffe27a, 1).fillRect(p.x - 16, p.y + 14, Math.round(32 * left), 3);
  });

  // smoke from the stacks of whatever is up
  ST.puffIn -= dt;
  if (ST.puffIn <= 0 && !ST.gone) {
    ST.puffIn = 240;
    const from = [];
    if (ST.base.alpha > 0.5) from.push(...BASE_STACKS.map(p => ({ ...p, d: 12 })));
    if (ST.img.clad.alpha > 0.5) from.push(...FORM.clad.stacks.map(p => ({ ...p, d: 12 })));
    if (ST.img.loco.alpha > 0.5 && T) { const x = ST.img.loco.x + (T.dir < 0 ? -48 : 48); if (x > -10 && x < W + 10) from.push({ x, y: T.rail - 88, d: T.rail + 14 }); }
    from.forEach(p => smoke(G, p.x, p.y, p.d));
  }
  ST.puffs = ST.puffs.filter(p => {
    p.age += dt;
    const k4 = p.age / p.life;
    p.img.setPosition(p.x + p.age * 0.012, p.y - p.age * 0.014).setScale(0.7 + k4 * 1.1).setAlpha(Math.max(0, 0.85 * (1 - k4)));
    if (k4 < 1) return true;
    p.img.destroy();
    return false;
  });
}

function smoke(G, x, y, depth) {
  if (ST.puffs.length > 26) return;
  const img = G.add.image(x, y, 'anim_lv_puff').setDepth(depth);
  ST.puffs.push({ img, x: x + (Math.random() - 0.5) * 4, y, age: 0, life: 1800 + Math.random() * 600 });
}

// ---------- words over the beach ----------

function say(G, line, ms = 4000) {
  ST.title.setText(line).setAlpha(1).setVisible(true);
  ST.titleLeft = ms;
}

function stepWords(G, dt) {
  ST.titleLeft -= dt;
  ST.title.setAlpha(Phaser.Math.Clamp(ST.titleLeft / 600, 0, 1));
  const T = ST.turn;
  let line = '';
  if (ST.phase === 3) line = `Weak points broken: ${brokenCount()}/4`;
  else if (ST.phase === 1 && ST.cycle === 1 && T && T.t < T.openEnd) line = FORM[T.ids[0]].name;
  else if (ST.phase === 1) line = 'Read its shape';
  else line = T && T.ids.length > 1 ? 'Two at once: read both shapes' : '';
  ST.counter.setText(line);
}

// ---------- phase setup ----------

function clearPhase(G) {
  ST.turn = null;
  ST.blasts = [];
  ST.fx.clear(); ST.beam.clear(); ST.ring.clear();
  ORDER.forEach(id => { ST.img[id].setAlpha(0); if (ST.shade[id]) ST.shade[id].setAlpha(0); });
  ST.base.setAlpha(1);
  G.clearShells();
}

function startPhase(G, n) {
  ST.phase = n;
  ST.idx = 0; ST.cycle = 1; ST.queue = []; ST.last = null;
  ST.turn = null; ST.wait = 900;
  ST.wp = [0, 0, 0, 0];
  ST.crates.forEach(c => { if (c.hp < CRATE_HP) { c.hp = CRATE_HP; c.img.setTexture('anim_lv_crate0').setAlpha(1); } });
  ORDER.forEach(id => ST.img[id].clearTint());
}

// ---------- the exported fight ----------

export const leviathan = {
  name: 'The Iron Leviathan',
  phases: 3,
  home: { x: 240, y: 214 },
  area: { top: AREA.top, bottom: AREA.bottom },
  bossAt: { x: BOSS_AT.x, y: BOSS_AT.y },
  teamHp: 0.6,
  progress(G) { return ST && ST.phase === 3 ? progressOf(G) : null; },
  winTitle: 'THE LEVIATHAN SINKS',
  recap: 'Industry made colonial wars lopsided. Steam warships had guns that hit from miles away, light artillery made massed charges suicidal, machine guns were effective battlefield weapons by the 1880s, and railroads moved armies as fast as cavalry. Guerrilla resistance and sabotage worked best against it.',
  lost: 'The Leviathan holds the shore. Read its shape, then try again.',
  wonLine: time => `The machine sank silent: ${time}`,
  boss: null,

  paint(G) {
    const A = G.A;
    A.image(A.bake('lv_shore', W, H, paintShore));
    A.live(paintHaze);
    const front = A.bake('lv_front', W, H, paintFront);
    const key = A.bake('lv_body', LEV_W, LEV_H, paintLeviathan, { outline: true });
    A.bake('lv_clad', CLAD_W, CLAD_H, paintIronclad, { outline: true });
    A.bake('lv_gun', GUN_W, GUN_H, paintFieldGun, { outline: true });
    A.bake('lv_mg', MG_W, MG_H, paintMachineGun, { outline: true });
    A.bake('lv_loco', LOCO_W, LOCO_H, paintLocomotive, { outline: true });
    A.bake('lv_crate0', CRATE_W, CRATE_H, paintCrate(false), { outline: true });
    A.bake('lv_crate1', CRATE_W, CRATE_H, paintCrate(true), { outline: true });
    A.bake('lv_puff', 30, 22, paintPuff);
    A.bake('lv_boots', 26, 8, paintBoots);
    // the shadows lean left, away from the low sun
    const shadow = (x, y, w, h) => G.add.ellipse(x, y, w, h, 0x140c0a, 0).setDepth(6);
    const base = G.add.image(BOSS_AT.x, BOSS_AT.y, key).setDepth(10);
    const img = {
      clad: G.add.image(FORM.clad.at.x, FORM.clad.at.y, 'anim_lv_clad').setDepth(10).setAlpha(0),
      gun: G.add.image(FORM.gun.at.x, FORM.gun.at.y, 'anim_lv_gun').setDepth(FORM.gun.depth).setAlpha(0),
      mg: G.add.image(FORM.mg.at.x, FORM.mg.at.y, 'anim_lv_mg').setDepth(FORM.mg.depth).setAlpha(0),
      loco: G.add.image(W + 200, RAILS[0] - 42, 'anim_lv_loco').setDepth(RAILS[0] + 12).setAlpha(0)
    };
    const shade = {
      gun: shadow(FORM.gun.shade.x, FORM.gun.shade.y, FORM.gun.shade.w, FORM.gun.shade.h),
      mg: shadow(FORM.mg.shade.x, FORM.mg.shade.y, FORM.mg.shade.w, FORM.mg.shade.h),
      loco: shadow(0, 0, 172, 12)
    };
    G.add.image(0, 0, front).setOrigin(0).setDepth(11);   // the sea over its feet
    const crates = CRATES.map(c => ({ ...c, hp: CRATE_HP,
      shade: G.add.ellipse(c.x - 4, c.y + 11, 30, 8, 0x140c0a, 0.5).setDepth(6),
      img: G.add.image(c.x, c.y, 'anim_lv_crate0').setDepth(c.y + 10) }));
    const fx = G.add.graphics().setDepth(5);
    const beam = G.add.graphics().setDepth(7);
    const ring = G.add.graphics().setDepth(300);
    const muzzle = G.add.ellipse(MUZZLE.x, MUZZLE.y, 30, 26, 0xffd070, 0).setDepth(FORM.mg.depth + 1);
    const gunFlash = G.add.ellipse(FORM.gun.muzzle.x, FORM.gun.muzzle.y, 18, 14, 0xffd070, 0).setDepth(FORM.gun.depth + 1);
    const title = txt(G, W / 2, 24, '', { size: 12, ox: 0.5, oy: 0, color: '#ffe9b0', wrap: 430, align: 'center' }).setDepth(421).setStroke('#120a18', 3);
    const counter = txt(G, 6, H - 18, '', { size: 12, color: '#ffe27a' }).setDepth(421).setStroke('#120a18', 3);
    this.boss = base;
    this.view = { base, img, shade, crates, fx, beam, ring, muzzle, gunFlash, title, counter };
    ST = { ...this.view, phase: G.phase || 1, turn: null, blasts: [], puffs: [], track: {}, vel: {}, broken: {}, hinted: {}, wp: [0, 0, 0, 0], titleLeft: 0, puffIn: 0, recoil: 0, flash: 0, mgFire: 0, wait: 0, idx: 0, cycle: 1, queue: [] };
  },

  start(G) {
    ST = { ...this.view, phase: 1, turn: null, blasts: [], puffs: [], track: {}, vel: {}, broken: {}, hinted: {}, wp: [0, 0, 0, 0],
      titleLeft: 0, puffIn: 0, recoil: 0, flash: 0, mgFire: 0, wait: 0, idx: 0, cycle: 1, queue: [], gone: false };
    // on foot on the sand: no boat, just the sand kicked up
    const hull = G.hero.list[G.hero.list.length - 1];
    hull.setTexture('anim_lv_boots').setScale(1);
    G.hero.list[0].setFillStyle(0x140c0a, 0.45);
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
    const length = { 1: 6600, 2: 5600, 3: 6400 }[n];
    const ticking = G.time.addEvent({ delay: 30, loop: true, callback: () => {
      t += 30;
      if (n === 1) {
        at(30, () => { say(G, '"We heard a shuddering like Leviathan, the voice of many cannon." A witness at Pangani', 3600); sfx.play('rumble'); G.cameras.main.shake(900, 0.006); });
        at(3700, () => say(G, 'It rebuilds into one invention at a time. Read its shape: each one needs a different answer.', 2900));
        at(4300, () => floatText(G, BOSS_AT.x, BOSS_AT.y + 66, 'When it attacks, find the safe spot. Then hit the glowing weak point.', '#ffd75e'));
      } else if (n === 2) {
        at(30, () => { say(G, 'It learns. Short warnings, any order, and two inventions at once.', 5000); sfx.play('phase'); });
        at(900, () => { ST.img.mg.setAlpha(0.6); ST.img.loco.setPosition(300, RAILS[1] - 42).setScale(1, 1).setAlpha(0.6); });
        at(3600, () => floatText(G, 240, 214, 'Read both shapes', '#ffd75e'));
        if (t > 4600) { ST.img.mg.setAlpha(Math.max(0, ST.img.mg.alpha - 0.05)); ST.img.loco.setAlpha(Math.max(0, ST.img.loco.alpha - 0.05)); }
      } else {
        at(30, () => { say(G, 'The armor closes. Head on attacks do nothing now.', 2800); sfx.play('phase'); });
        at(2900, () => say(G, 'Against European guns, guerrilla resistance and sabotage worked best. Strike each weak point in the moment it opens.', 3500));
        at(3600, () => floatText(G, 240, 196, 'Break all four weak points', '#ffd75e'));
      }
      ST.base.setPosition(BOSS_AT.x + (n > 1 && t < 900 ? Math.sin(t / 25) * 2 : 0), BOSS_AT.y);
      stepWords(G, 30);
      if (t >= length) {
        ticking.remove();
        ST.img.mg.setAlpha(0); ST.img.loco.setAlpha(0);
        done();
      }
    } });
  },

  targets(G) {
    const T = ST && ST.turn, list = [];
    if (!T || ST.gone) return [{ x: BOSS_AT.x, y: BOSS_AT.y + 16, body: true, open: false }];
    const inPlace = T.t > APPEAR && T.t < T.openEnd;
    T.ids.forEach(id => {
      if (ST.phase === 3 && ST.broken[id]) return;
      if (id === 'loco' ? T.state !== 'open' : !inPlace) return;
      const p = weakOf(id, T);
      list.push({ x: p.x, y: p.y, weak: id, open: T.state === 'open' });
    });
    if (inPlace) {
      const id = T.ids.find(i => i !== 'loco');
      if (id) list.push({ x: FORM[id].at.x, y: FORM[id].at.y + 10, body: true, open: false });
      else if (T.state === 'open') list.push({ x: T.stallX, y: T.rail - 40, body: true, open: false });
    } else list.push({ x: BOSS_AT.x, y: BOSS_AT.y + 16, body: true, open: false });
    return list;
  },

  hit(G, t) {
    if (ST.gone) return;
    const T = ST.turn;
    if (t.body || !t.weak || !T || T.state !== 'open') {
      burst(G, t.x + (Math.random() - 0.5) * 30, t.y, 0x9c98a8, 4, 12);
      sfx.play('crack');
      if (G.clock - (ST.clang || 0) > 1400) {
        ST.clang = G.clock;
        floatText(G, t.x, t.y + 26, ST.phase === 3 ? 'Head on does nothing. Wait for the weak point.' : 'CLANG', '#c9c4d8', { quick: ST.phase !== 3 });
      }
      return;
    }
    const p = weakOf(t.weak, T);
    burst(G, p.x, p.y, 0xffd75e, 8, 18);
    sfx.play('crack');
    ST.ring.fillStyle(0xffffff, 0.6).fillEllipse(p.x, p.y, 22, 16);
    if (ST.phase < 3) { G.damage(DMG[ST.phase]); return; }
    const i = ORDER.indexOf(t.weak);
    ST.wp[i]++;
    G.mine('w', ST.wp.slice());
    if (wpHits(G, i) >= wpNeed(G)) breakPoint(G, t.weak);
    sync(G);
  },

  update(G, dt) {
    if (ST.gone) return;
    trackHeroes(G, dt);
    // phase 3: a weak point breaks once the team's hits add up, whoever fired the last one
    if (ST.phase === 3) ORDER.forEach((id, i) => { if (!ST.broken[id] && wpHits(G, i) >= wpNeed(G)) breakPoint(G, id); });
    stepTurn(G, dt);
    stepBlasts(G, dt);
    if (!G.down) bump(G);
    view(G, dt);
    if (G.down && !ST.downSeen) { ST.downSeen = true; say(G, 'Knocked down! Your team fights on. Read the next shape.', 3000); }
    stepWords(G, dt);
    sync(G);
  },

  // It does not explode. Its smoke thins and it sinks silent into the sea.
  finale(G, done) {
    const T = ST.turn;
    ST.gone = true;
    ST.blasts = [];
    ST.fx.clear(); ST.beam.clear(); ST.ring.clear();
    ST.counter.setText('');
    ORDER.forEach(id => G.tweens.add({ targets: [ST.img[id], ST.shade[id]].filter(Boolean), alpha: 0, duration: 600 }));
    ST.base.setAlpha(0);
    G.tweens.add({ targets: ST.base, alpha: 1, duration: 700 });
    sfx.play('rumble');
    G.cameras.main.shake(1200, 0.006);
    G.time.delayedCall(900, () => {
      say(G, 'Its smoke thins. The Leviathan sinks silent into the sea.', 3600);
      G.tweens.add({ targets: ST.base, y: BOSS_AT.y + 70, alpha: 0, duration: 3000 });
    });
    for (let i = 0; i < 10; i++) G.time.delayedCall(900 + i * 280, () => burst(G, BOSS_AT.x + (Math.random() - 0.5) * 180, 118, 0xcfc2a8, 4, 16));
    G.time.delayedCall(4300, done);
    if (T) T.ids = [];
  }
};

function breakPoint(G, id) {
  if (ST.broken[id]) return;
  ST.broken[id] = true;
  const T = ST.turn;
  const p = T && T.ids.includes(id) ? weakOf(id, T) : (FORM[id].weak || { x: 240, y: 180 });
  burst(G, p.x, p.y, 0xffa63a, 18, 34);
  burst(G, p.x, p.y, 0x6e5038, 12, 28);
  sfx.play('boom');
  G.cameras.main.shake(300, 0.008);
  floatText(G, p.x, p.y - 28, `${FORM[id].name} broken!`, '#ffd75e');
  // the form is done for: it falls apart now
  if (T && T.ids.includes(id) && T.t < T.openEnd && T.ids.every(i => ST.broken[i])) {
    T.warnEnd = Math.min(T.warnEnd, T.t); T.fireEnd = Math.min(T.fireEnd, T.t); T.openEnd = T.t; T.end = T.t + REBUILD;
  }
}

// For the watch page's bots.
export const LV = {
  ORDER, FORM, MUZZLE, RAILS, RAIL_HALF, AREA, CRATES,
  weakOf, boxOf, locoAt, angOf, coverFor: p => coverFor(p), zoneY: () => zoneY(),
  wpNeed: G => wpNeed(G), wpHits: (G, i) => wpHits(G, i)
};

// for the still pictures (stage 1)
export const __ART = { paintShore, paintFront, FRONT_Y, STACKS, paintHaze, paintLeviathan, paintIronclad, paintFieldGun, paintMachineGun, paintLocomotive, paintCrate, puff, glow, RAILS, CRATES, BOSS_AT, SHORE, HORIZON, AREA,
  sizes: { LEV_W, LEV_H, CLAD_W, CLAD_H, GUN_W, GUN_H, MG_W, MG_H, LOCO_W, LOCO_H, CRATE_W, CRATE_H } };

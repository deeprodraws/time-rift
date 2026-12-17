// Chapter 28, the two rift shots: a giant ruler drawing borders over Delhi, and
// the rift closing over a river town as the drawn lines fade. Facts: Stearns 8th
// ed. (arbitrary colonial boundaries; India). Original art, painted in code.

import { rect, poly, oval, curve, stroke, rnd, wash } from '../core/anime.js';
import { W, H, ease, zoomTo, riftTear, heroParty } from './kit.js';
import { thread, mist } from './smoke.js';
import { tone, hash, sheet, camera, glow, sky, ribbedDome, columns, paving, water, clothFlag, flagPole, FLAGS, person } from './scenery.js';

function tree(c, x, y, s, cols, seed) {
  stroke(c, '#1c1420', [[x, y], [x, y - 14 * s]], 3 * s, 2 * s);
  const r = rnd(seed);
  for (let i = 0; i < 70; i++) { const a = r() * 6.28, d = Math.sqrt(r()), px = x + Math.cos(a) * d * 14 * s, py = y - 22 * s + Math.sin(a) * d * 11 * s; oval(c, cols[py < y - 26 * s ? 2 : py < y - 19 * s ? 1 : 0], px, py, 3 * s, 2 * s); }
}

// A small roofed pavilion on thin posts, the kind that crowns Delhi's old stone.
function pavilion(c, x, foot, s, [deep, mid, lit]) {
  rect(c, mid, x - 8 * s, foot - 3 * s, 16 * s, 3 * s);
  for (const d of [-7, -2, 3]) { rect(c, mid, x + d * s, foot - 13 * s, 2 * s, 10 * s); rect(c, lit, x + d * s, foot - 13 * s, 1, 10 * s); }
  rect(c, lit, x - 10 * s, foot - 15 * s, 20 * s, 2 * s); ribbedDome(c, x, foot - 15 * s, 7 * s, 8 * s, [deep, mid, lit], [0.2, 0.9], 5); rect(c, lit, x, foot - 27 * s, 1, 4 * s);
}

// ---------------------------------------------------------------- the rift over Delhi

const RED = ['#3c1c38', '#8c4448', '#e89868'], SAND = ['#4c2c44', '#a8707c', '#f4c090'];

function delhi(c) {
  sky(c, { cols: ['#0a0c2c', '#1c1c4c', '#3c2c60', '#6c4068', '#a86068'], y1: 182, stars: 130, seed: 5, sun: { at: [414, 34], r: 9, col: '#e4e0f4', core: '#fffcf4', reach: 6 },
    clouds: [[70, 40, 1.2, 4, ['#181838', '#34285c', '#70508c'], [0.9, -0.2]], [330, 70, 0.9, 13, ['#181838', '#34285c', '#70508c'], [0.6, -0.5]]] });
  for (let x = 0; x < W; x += 16) { const h = 8 + hash(x, 3) * 18; rect(c, '#44284c', x, 156 - h, 15, h + 20); if (hash(x, 4) > 0.6) oval(c, '#44284c', x + 7, 156 - h, 5, 6); if (hash(x, 5) > 0.5) rect(c, '#ffc868', x + 5, 160 - h, 2, 3); }
  // the round parliament house and its long ring of columns, lit from the ground
  const wall = SAND[1];
  rect(c, wall, 92, 126, 296, 56); for (let i = 0; i < 700; i++) rect(c, i % 2 ? '#bc848c' : '#8c5870', 92 + hash(i, 1) * 296, 128 + hash(i, 2) * 52, 3, 1);
  for (let x = 92; x < 388; x++) { const k = Math.abs(x - 240) / 148; c.globalAlpha = k * k * 0.6; rect(c, '#1c0c30', x, 126, 1, 56); } c.globalAlpha = 1;
  columns(c, 98, 382, 136, 174, 26, ['#2c1434', '#8c5468', '#d8948c', '#ffd8a0'], 1);
  for (const [y, x0, w] of [[124, 88, 304], [131, 92, 296], [174, 90, 300], [180, 84, 312]]) { rect(c, '#ffd0a0', x0, y, w, 2); rect(c, '#5c2c48', x0, y + 2, w, 3); }
  for (let x = 96; x < 384; x += 8) rect(c, '#e8a88c', x, 118, 4, 6); rect(c, '#ffd0a0', 92, 116, 296, 2);
  rect(c, wall, 196, 100, 88, 16); columns(c, 200, 280, 102, 115, 12, ['#2c1434', '#8c5468', '#d8948c', '#ffd8a0'], 1); ribbedDome(c, 240, 101, 40, 28, ['#2c1838', '#4c2c4c', '#744460', '#a86874', '#dc9880', '#ffc89c'], [0.2, 0.9], 13); rect(c, '#ffd0a0', 240, 66, 1, 8);
  // the two secretariat blocks of red and pale stone at the sides
  for (const [x0, x1, d] of [[-10, 78, 1], [402, 490, -1]]) {
    rect(c, RED[1], x0, 138, x1 - x0, 46); rect(c, SAND[1], x0, 116, x1 - x0, 22); columns(c, x0 + 4, x1 - 4, 119, 136, 8, ['#2c1434', '#8c5468', '#d8948c', '#ffd8a0'], d);
    for (let x = x0 + 6; x < x1 - 8; x += 13) { rect(c, '#2c1030', x, 150, 7, 18); oval(c, '#2c1030', x + 3.5, 150, 3.5, 4); if (hash(x, d) > 0.5) rect(c, '#ffc060', x + 1, 156, 5, 11); }
    for (const y of [114, 138, 172]) { rect(c, SAND[2], x0, y, x1 - x0, 2); rect(c, RED[0], x0, y + 2, x1 - x0, 2); }
    pavilion(c, d > 0 ? 22 : 458, 114, 1.4, SAND); pavilion(c, d > 0 ? 62 : 418, 114, 1, SAND);
  }
  // lawns, lamps and trees along the long avenue
  wash(c, ['#243438', '#182430', '#0c1424'], 182, H);
  const r = rnd(8); for (let i = 0; i < 600; i++) rect(c, r() > 0.5 ? '#3c544c' : '#101c28', r() * W, 184 + r() * 86, 1 + r() * 3, 1);
  poly(c, '#744c64', [[222, 184], [258, 184], [356, H], [124, H]]); for (let y = 186; y < H; y += 7) { const k = (y - 184) / 86; rect(c, '#54344c', 222 - k * 98, y, 36 + k * 196, 1); }
  for (let i = 0; i < 6; i++) for (const d of [-1, 1]) tree(c, 240 + d * (60 + i * 38), 190 + (i % 2) * 3, 1.1, ['#101c24', '#1c3034', '#4c5c5c'], i * 3 + d + 9);
}

export function rift(A) {
  A.image(A.bake('c28_r_delhi', W, H, delhi, { outline: '#0c0618' }));
  const mirror = sheet(delhi);
  A.live((c, f) => {
    for (const [x0, x1] of [[16, 130], [350, 464]]) {          // the long pools beside the avenue
      rect(c, '#c8948c', x0 - 3, 193, x1 - x0 + 6, 25);
      water(c, f, mirror, { y0: 196, y1: 215, tint: '#241c4c', strength: 0.22, squash: 3, sway: 2, lines: '#c8b4f0', x0, x1 });
    }
    glow(c, '#ffc070', 240, 180, 190, 26, 0.45);
    for (const x of [140, 188, 292, 340]) { const y = x === 188 || x === 292 ? 190 : 200; rect(c, '#1c1020', x, y - 24, 2, 26); glow(c, '#ffc060', x + 1, y - 26, 14, 12, 0.7); oval(c, '#fff0b0', x + 1, y - 26, 2.4, 3); }
    for (let i = 0; i < 6; i++) { const x = (f * 2 + i * 41) % 560 - 40, y = 90 - i * 7 + Math.sin(f / 4 + i) * 4, up = (f + i) % 4 < 2 ? -3 : 1; stroke(c, '#c8b8e0', [[x - 4, y + up], [x, y], [x + 4, y + up]], 1); }
  });
  // a giant ruler sweeps the sky and draws red borders across it
  let now = 0;
  A.live((c, f) => {
    const k = ease(now / 2200);
    [[[20, 34], [200, 100]], [[470, 24], [296, 108]], [[96, 124], [430, 60]]].forEach(([a, b], i) => {
      const p = Math.max(0, Math.min(1, k * 3 - i)); if (!p) return;
      const x = a[0] + (b[0] - a[0]) * p, y = a[1] + (b[1] - a[1]) * p;
      c.globalAlpha = 0.35; stroke(c, '#ff3a3a', [a, [x, y]], 7); c.globalAlpha = 1; stroke(c, '#ff5a4a', [a, [x, y]], 3); stroke(c, '#ffd0a0', [a, [x, y]], 1);
      if (p < 1) {
        const ang = Math.atan2(b[1] - a[1], b[0] - a[0]), ux = Math.cos(ang), uy = Math.sin(ang), at = (d, o) => [x + ux * d - uy * o, y + uy * d + ux * o];
        poly(c, '#4c2c24', [at(-80, -1), at(24, -1), at(24, 17), at(-80, 17)]); poly(c, '#d8ac64', [at(-78, 0), at(22, 0), at(22, 14), at(-78, 14)]); poly(c, '#f4d490', [at(-78, 0), at(22, 0), at(22, 4), at(-78, 4)]);
        for (let j = 0; j < 20; j++) stroke(c, '#5c3c28', [at(-74 + j * 5, 0), at(-74 + j * 5, j % 2 ? 4 : 7)], 1);
      }
    });
    riftTear(c, f, 240, 76, ease((now - 2400) / 1600));
  });
  const party = heroParty(A, { light: '#f0c8d8', land: 3700 });
  let shook = false;
  return { tick(t) { now = t; party.tick(t); if (!shook && t > 2500) { shook = true; A.scene.cameras.main.shake(700, 0.006); } zoomTo(A, 1 + 0.1 * ease(t / 6000), 240, 100); } };
}

// ---------------------------------------------------------------- the rift closes

const HORIZON = 152;

function riverTown(c) {
  sky(c, { cols: ['#1c1c54', '#44346c', '#94547c', '#e48064', '#ffbc74', '#ffe4a0'], y1: HORIZON, stars: 40, seed: 12, sun: { at: [96, 134], r: 15, col: '#ffcc78', reach: 10 },
    clouds: [[74, 38, 1.3, 2, ['#3c2c64', '#9c5078', '#ffa080'], [0.3, 0.9]], [250, 24, 1.6, 6, ['#3c2c64', '#8c4c78', '#f08c80'], [-0.6, 0.7]], [404, 50, 1.4, 9, ['#3c2c64', '#8c4c78', '#f08c80'], [-0.8, 0.5]]] });
  for (const [pts, col] of [[[[-10, 140], [70, 108], [160, 138], [260, 100], [350, 134], [430, 104], [490, 124]], '#8c5474'], [[[-10, 150], [120, 128], [220, 150], [330, 124], [490, 146]], '#5c3460']]) { poly(c, col, curve(pts).concat([[490, HORIZON], [-10, HORIZON]])); stroke(c, '#f89c70', curve(pts), 1); }
  // the town on both banks: flat roofs, domes, a tower, every window that is lit
  const house = (x, foot, w, h, seed) => {
    const col = ['#a8647c', '#8c5474', '#bc7880', '#744870'][seed % 4];
    rect(c, col, x, foot - h, w, h); rect(c, '#f4a47c', x, foot - h, 3, h); rect(c, tone(col, '#180830', 0.35), x + w * 0.65, foot - h, w * 0.35, h); rect(c, '#ffbc8c', x - 1, foot - h - 2, w + 2, 2);
    for (let y = foot - h + 4; y < foot - 6; y += 8) for (let X = x + 5; X < x + w - 5; X += 7) { const lit = hash(X, y, seed) > 0.55; rect(c, lit ? '#ffd478' : '#341c44', X, y, 3, 5); }
    if (seed % 5 === 1) ribbedDome(c, x + w / 2, foot - h - 2, w * 0.3, w * 0.34, ['#4c2850', '#8c5070', '#d8847c', '#ffbc8c'], [-0.8, -0.2], 7);
  };
  for (let i = 0, x = -10; x < W; i++) { const w = 18 + hash(i, 1, 2) * 20; if (x < 150 || x > 320) house(x, HORIZON + 8, w, 14 + hash(i, 2, 2) * 26, i); x += w + 2; }
  rect(c, '#bc7880', 396, 94, 12, 66); rect(c, '#f4a47c', 396, 94, 3, 66); pavilion(c, 402, 94, 1, ['#4c2850', '#8c5070', '#ffbc8c']);
}

const banks = c => {          // the near hill we stand on
  poly(c, '#3c2444', curve([[-10, 204], [90, 196], [200, 206], [300, 200], [400, 210], [490, 198]]).concat([[490, H], [-10, H]]));
  stroke(c, '#c8705c', curve([[-10, 204], [90, 196], [200, 206], [300, 200], [400, 210], [490, 198]]), 2);
  const r = rnd(3);
  for (let i = 0; i < 700; i++) { const x = r() * W, y = 208 + r() * 62; rect(c, r() > 0.6 ? '#6c3c50' : '#241434', x, y, 1 + r() * 3, 1); }
  for (let i = 0; i < 90; i++) { const x = r() * W, y = 204 + r() * 30; for (let j = -1; j < 2; j++) stroke(c, j < 0 ? '#c87458' : '#54344c', [[x, y], [x + j * 2, y - 3 - r() * 4]], 1); }
  tree(c, 22, 214, 2.6, ['#180c24', '#341c38', '#c86c54'], 5); tree(c, 466, 216, 3, ['#180c24', '#341c38', '#8c4c54'], 7);
};

export function seal(A) {
  A.image(A.bake('c28_s_town', W, H, riverTown, { outline: '#1c0c2c' }));
  const mirror = sheet(riverTown);
  A.live((c, f) => {
    water(c, f, mirror, { y0: HORIZON + 8, y1: 212, tint: '#3c2c60', strength: 0.18, squash: 1.5, sway: 3, lines: '#ffd0a0', glints: [[96, 22, '#ffd488'], [96, 9, '#fff0c0']] });
    for (const [x, y, s, d] of [[180, 184, 1, 1], [330, 172, 0.7, -1]]) {          // boats on the river
      const X = x + d * f * 0.12, Y = y + (f % 16 < 8 ? 0 : 1);
      poly(c, '#241034', [[X - 18 * s, Y - 3 * s], [X + 18 * s, Y - 3 * s], [X + 10 * s, Y + 4 * s], [X - 10 * s, Y + 4 * s]]); stroke(c, '#241034', [[X, Y - 3 * s], [X, Y - 32 * s]], 1);
      poly(c, '#e8a080', curve([[X + 1, Y - 31 * s], [X + 12 * s, Y - 18 * s], [X + 15 * s, Y - 6 * s], [X + 1, Y - 5 * s]]));
    }
  });
  // the borders drawn in the sky fade away
  let now = 0;
  A.live((c, f) => {
    const fade = 1 - ease((now - 600) / 2600);
    if (fade > 0.02) { c.globalAlpha = fade; for (const [a, b] of [[[20, 34], [200, 100]], [[470, 24], [296, 108]], [[96, 124], [430, 60]]]) { stroke(c, '#ff5a4a', [a, b], 3); stroke(c, '#ffd0a0', [a, b], 1); } c.globalAlpha = 1; }
    riftTear(c, f, 240, 76, 1 - ease((now - 1000) / 1500));
    const k = (now - 2400) / 1400;
    if (k > 0 && k < 1) for (let i = 0; i < 30; i++) {
      const ang = i * 2.4, R = 8 + k * (60 + (i * 37) % 110), s = (1 - k) * (2 + (i % 3) * 2), x = 240 + Math.cos(ang) * R * 1.3, y = 76 + Math.sin(ang) * R * 0.8;
      poly(c, i % 3 ? '#c8a8ff' : '#fff4c0', [[x, y - s], [x + s * 0.7, y], [x, y + s], [x - s * 0.7, y]]);
    }
    for (let i = 0; i < 9; i++) { const x = (f + i * 23 + (i % 3) * 40) % 560 - 40, y = 66 + (i % 4) * 8 + Math.sin(f / 6 + i) * 3, up = (f + i) % 4 < 2 ? -3 : 1; stroke(c, '#341c4c', [[x - 4, y + up], [x, y], [x + 4, y + up]], 1); }
  });
  // people who live there, on the hill, watching
  A.image(A.bake('c28_s_hill', W, H, c => {
    banks(c);
    const o = { glowCol: '#ffa860', darkCol: '#1c0c34', view: 'back', light: -1 };
    person(c, 56, 222, 62, { ...o, coat: '#8c4c54', gown: true, legs: '#3c5464', skin: '#8c5440', hat: 'scarf', hatCol: '#c86c44' });
    person(c, 76, 224, 38, { ...o, view: 'side', dir: 1, coat: '#c89c5c', legs: '#44344c', skin: '#8c5440' });
    person(c, 428, 224, 66, { ...o, view: 'side', dir: -1, coat: '#e8d4bc', legs: '#54445c', skin: '#a86c4c', hat: 'turban', hatCol: '#d87440' });
  }, { outline: '#14081c' }));
  A.live((c, f) => {
    mist(c, f, { y: HORIZON + 10, h: 7, speed: 0.2, seed: 6, gap: 0.45, alpha: 0.35, cols: ['#744870', '#b46c80', '#f0a488'] });
    thread(c, f, 340, 132, { h: 40, w: 3, wind: -12, sway: 4, seed: 3, alpha: 0.7, light: [-1, 0], cols: ['#54345c', '#94607c', '#e09c90'] });
    flagPole(c, 452, 120, 206, 2); clothFlag(c, f, 453, 122, 22, 14, { design: FLAGS.india, seed: 4, dir: -1 });
  });
  const party = heroParty(A, { light: '#f0c8b0' });
  let flashed = false;
  return {
    tick(t) {
      now = t; party.tick(t);
      if (!flashed && t > 2400) { flashed = true; A.scene.cameras.main.flash(420, 255, 214, 170); A.scene.cameras.main.shake(500, 0.008); }
      zoomTo(A, 1 + 0.08 * ease(t / 7000), 240, 120);
    }
  };
}

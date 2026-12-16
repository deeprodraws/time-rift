// Chapter 24, the two ending shots: a ruined European city in 1945, then the dawn
// of the new nations. Facts: Stearns 8th ed., chapter 24 (India 1947, Indonesia,
// Ghana 1957, Nigeria, Algeria 1962). Original art, painted in code.

import { rect, poly, oval, curve, stroke, rnd } from '../core/anime.js';
import { W, H, ease, zoomTo, riftTear, heroParty } from './kit.js';
import { plume, fire, thread, mist } from './smoke.js';
import { tone, hash, sheet, camera, glow, sky, sideWall, frontWall, houseFront, jagged, ribbedDome, columns, rubble, paving, water, clothFlag, flagPole, FLAGS, person } from './scenery.js';

// ---------------------------------------------------------------- ending 1: 1945

const SUN = [318, 150], DUST = '#e0b498', CAM = camera(300, 152);

// A wall seen against the sun: cool in front, warm where the light gets round it.
const against = (fog, edge = null) => (t, u, up, z) => {
  const n = tone(t, '#2c2444', 0.5);
  return tone(edge && edge(u) ? tone(n, '#ffc088', 0.5) : n, '#c88c78', Math.max(0, 0.16 - up / 1800) + fog);
};

export function ruins(A) {
  const back = c => {
    sky(c, { cols: ['#48587c', '#84869e', '#c4a49a', '#ecc09a', '#fcdca4'], y1: 172, seed: 4, sun: { at: SUN, r: 13, col: '#fff0c0', reach: 10 },
      clouds: [[60, 26, 1.2, 9, ['#686c8c', '#9c8ca0', '#e0b8a4'], [0.6, 0.4]], [236, 40, 1.4, 17, ['#686c8c', '#9c8ca0', '#e8c0a4'], [0.4, 0.8]], [420, 24, 1.1, 3, ['#686c8c', '#a08ca0', '#e8bca4'], [-0.6, 0.5]]] });
  };
  const far = c => {
    // the city as far as you can see, two depths of it, with no roofs left
    for (const [s, foot, fog, seed] of [[0.14, 170, 0.62, 3], [0.22, 178, 0.4, 7]]) {
      const r = rnd(seed); let x = -6;
      while (x < W) { const b = 2 + (r() * 3 | 0), w = Math.round(b * 46 * s), h = (90 + r() * 210) * s, k = seed * 31 + x; frontWall(c, { x, foot, w, h, s, haze: DUST, fog, paint: houseFront({ col: '#7c5c5c', foot: 0, h: h / s, seed: k, doors: 0, win: (i, j) => hash(i, j, k) > 0.25 ? 'sky' : 'dark', lost: jagged(k, h / s * 0.6, 34), lamp: t => tone(t, '#3c3050', 0.4) }) }); x += w + r() * 14 * s * 4; }
    }
    // a burnt-out church: its tower stands, its dome is only ribs
    const X = 196, D = '#7c6474', L = '#e8b48c';
    for (let i = 0; i < 15; i++) { const k = i / 14, a = Math.PI * k; if (i % 2 === 0) stroke(c, D, curve([[X - Math.cos(a) * 24, 132], [X - Math.cos(a) * 18, 118], [X - Math.cos(a) * 4, 108]]), 1); }
    stroke(c, D, curve([[X - 21, 124], [X, 127], [X + 21, 124]]), 1); rect(c, D, X - 3, 101, 6, 8); rect(c, L, X + 2, 101, 1, 8);
    rect(c, D, X - 28, 132, 56, 46); columns(c, X - 25, X + 25, 136, 150, 11, ['#e0b498', '#5c4c64', D, L], 1); for (let x = X - 20; x < X + 22; x += 11) { rect(c, '#e8c09c', x, 158, 5, 12); oval(c, '#e8c09c', x + 2.5, 158, 2.5, 3); }
    for (let i = 0; i < 160; i++) rect(c, i % 2 ? '#6c5668' : '#8c7078', X - 28 + hash(i, 1) * 56, 151 + hash(i, 2) * 26, 2, 1); rect(c, L, X + 27, 132, 1, 44);
  };
  // the walls near us. Through their windows you see straight out to the sky.
  const near = c => {
    const gape = (seed, n) => (i, j) => hash(i, j, seed) > n ? 'sky' : 'hole';
    sideWall(c, CAM, { k: -258, z0: 0.8, z1: 1.9, top: -190, foot: 60, deep: 240, paint: houseFront({ col: '#8c5c54', trim: '#a08c90', foot: 60, h: 250, bay: 54, floor: 64, seed: 6, win: gape(6, 0.3), lost: u => jagged(5, 120, 50)(u) + Math.max(0, u - 130) * 0.5, lamp: against(0.03) }) });
    frontWall(c, { x: 372, foot: 200, w: 112, h: 178, s: 0.72, paint: houseFront({ col: '#80504c', trim: '#a08c90', foot: 0, h: 178 / 0.72, bay: 40, floor: 50, seed: 11, win: gape(11, 0.35), lost: u => jagged(12, 80, 36)(u) + Math.max(0, 60 - u) * 1.1, lamp: against(0, u => u < 5) }) });
    frontWall(c, { x: 152, foot: 192, w: 52, h: 66, s: 0.5, haze: DUST, fog: 0.1, paint: houseFront({ col: '#80504c', trim: '#a08c90', foot: 0, h: 132, bay: 34, floor: 44, seed: 14, doors: 0, win: gape(14, 0.3), lost: jagged(17, 60, 26), lamp: against(0.04, u => u > 100) }) });
    // bare floor beams and bent iron where a room used to be
    for (const y of [96, 130, 162]) { stroke(c, '#34283c', [[374, y], [350 - (y % 7), y + 7]], 3); stroke(c, '#e0a078', [[374, y - 1], [350 - (y % 7), y + 6]], 1); }
    stroke(c, '#34283c', curve([[404, 56], [400, 40], [408, 30], [405, 22]]), 1); stroke(c, '#34283c', curve([[60, 92], [66, 78], [62, 70]]), 1);
  };
  const ground = c => {
    c.save(); c.beginPath(); c.rect(0, 176, W, H); c.clip();
    paving(c, CAM, 176, ['#d09c80', '#9c7470', '#6c5460', '#443848', '#2c2436'], { line: '#34283c', light: '#ffd8a8', seed: 6 });
    c.globalAlpha = 0.2; poly(c, '#ffe0a0', [[SUN[0] - 12, 176], [SUN[0] + 12, 176], [SUN[0] + 60, H], [SUN[0] - 90, H]]); c.globalAlpha = 1; c.restore();
    rubble(c, { x0: -20, x1: 170, y0: 180, y1: 204, n: 190, seed: 4, size: [2, 8], light: '#ffd0a0', side: 1, shape: q => 34 * (1 - q) ** 1.4 });
    rubble(c, { x0: 346, x1: 500, y0: 184, y1: 210, n: 190, seed: 8, size: [2, 8], light: '#ffd0a0', side: -1, shape: q => 36 * Math.min(1, q * 1.6) });
    rubble(c, { x0: 140, x1: 360, y0: 178, y1: 188, n: 80, seed: 12, size: [1.5, 4], light: '#ffd0a0' });
  };
  A.image(A.bake('c24_ruins_sky', W, H, back));
  A.live((c, f) => {          // whole districts still burning, far off
    const dim = { kind: 'city', cols: ['#6c6478', '#8c7c88', '#b4988f', '#e8c09c'], glow: null, life: 190, rough: 0.5 };
    plume(c, f, 104, 168, { ...dim, h: 96, r0: 4, r1: 13, wind: 50, n: 16, seed: 4, light: [1, 0.3] });
    plume(c, f + 70, 262, 168, { ...dim, h: 120, r0: 5, r1: 16, wind: 60, n: 18, seed: 9, light: [0.5, 0.8] });
  });
  A.image(A.bake('c24_ruins_far', W, H, far));
  A.live((c, f) => {          // the big house on the right is still alight inside
    plume(c, f + 31, 424, 104, { kind: 'city', h: 140, r0: 8, r1: 23, wind: 50, n: 20, life: 130, seed: 2, heat: 0.75, reach: 0.34, light: [-1, -0.15], cols: ['#1f1a26', '#3c323e', '#66525a', '#a07c74', '#dcab8c'], glow: ['#6c2420', '#c84c20', '#ff9c3c'] });
    glow(c, '#ff8030', 428, 150, 44, 50, 0.7);
    for (const [x, y, w, h, i] of [[422, 190, 56, 36, 1], [440, 160, 44, 34, 3], [424, 128, 40, 30, 5]]) fire(c, f, x, y, { w, h, seed: i, sparks: 0 });
  });
  A.image(A.bake('c24_ruins_near', W, H, c => { near(c); ground(c); }));
  // a bomb crater full of rainwater
  const mirror = sheet(c => { back(c); far(c); }), PIT = [250, 203, 74, 10];
  A.live((c, f) => {
    const [x, y, rx, ry] = PIT;
    oval(c, '#3c2c3c', x, y, rx + 5, ry + 3); c.globalAlpha = 0.6; oval(c, '#e0a484', x - 4, y + 2, rx + 4, ry + 2); c.globalAlpha = 1; oval(c, '#2c2234', x, y, rx + 1, ry + 1);
    c.save(); c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.clip();
    water(c, f, mirror, { y0: 190, y1: 216, tint: '#4c4868', strength: 0.18, squash: 3.4, sway: 1.5, lines: '#fff0c8', glints: [[304, 16, '#ffe8a8']], x0: 170, x1: 330 }); c.restore();
  });
  A.image(A.bake('c24_ruins_lip', W, H, c => { for (const [side, n, seed] of [[-1, 26, 21], [1, 34, 22]]) for (let i = 0, r = rnd(seed); i < n; i++) { const k = r() * 2 - 1, x = 250 + k * 82, d = Math.sqrt(1 - k * k * 0.9) * 11 * side; rubble(c, { x0: x, x1: x + 1, y0: 203 + d, y1: 204 + d, n: 1, seed: seed * 40 + i, size: [3, 6], light: '#ffd0a0' }); } }));
  // people clearing the street by hand, passing buckets down a line
  const pail = (full) => (c, x, y, s) => { poly(c, '#5c5464', [[x - 7 * s, y + 4 * s], [x + 7 * s, y + 4 * s], [x + 5 * s, y + 18 * s], [x - 5 * s, y + 18 * s]]); stroke(c, '#c8a090', [[x + 6 * s, y + 5 * s], [x + 5 * s, y + 17 * s]], 1); stroke(c, '#3c3444', [[x - 6 * s, y + 4 * s], [x, y - 2 * s], [x + 6 * s, y + 4 * s]], 1); if (full) for (let i = -1; i < 2; i++) rect(c, i ? '#a8705c' : '#c88870', x + i * 4 * s - 2 * s, y + 1 * s + (i ? 0 : -2 * s), 5 * s, 4 * s); };
  const spade = (c, x, y, s) => { stroke(c, '#8c6450', [[x - 8 * s, y - 20 * s], [x + 12 * s, y + 24 * s]], Math.max(1, 3 * s)); poly(c, '#6c6878', [[x + 8 * s, y + 22 * s], [x + 18 * s, y + 18 * s], [x + 24 * s, y + 34 * s], [x + 16 * s, y + 38 * s]]); };
  const team = [0, 1, 2, 3].map(v => A.bake('c24_ruins_team' + v, W, H, c => {
    const ph = v * Math.PI / 2, o = { glowCol: '#ffc890', darkCol: '#2c2040' }, p = (x, y, h, q) => { c.globalAlpha = 0.4; poly(c, '#241a30', x < 318 ? [[x - 8, y - 1], [x + 8, y - 1], [x - 4 - (318 - x) * 0.14, y + 13], [x - 22 - (318 - x) * 0.14, y + 12]] : [[x - 8, y - 1], [x + 8, y - 1], [x + 22, y + 12], [x + 4, y + 13]]); c.globalAlpha = 1; person(c, x, y, h, { ...o, light: x < 318 ? 1 : -1, ...q }); };
    p(30, 190, 60, { dir: 1, coat: '#6c5c54', legs: '#4c4450', skin: '#d8a084', hat: 'cap', hatCol: '#5c4c50', arm: 'carry', bend: 0.25 + (v % 2) * 0.1, ph, hold: spade });
    p(84, 206, 78, { dir: 1, coat: '#5c6c88', gown: true, legs: '#54485c', sash: '#c8b4a4', skin: '#e0a888', hat: 'scarf', hatCol: '#b84c48', arm: 'carry', ph, hold: pail(v < 2) });
    p(128, 209, 76, { dir: 1, coat: '#8c5c58', gown: true, legs: '#4c4458', skin: '#dca080', hair: '#8c6448', hat: 'scarf', hatCol: '#5c7c58', arm: 'carry', ph: ph + 2, hold: pail(v > 1) });
    p(166, 210, 60, { dir: -1, coat: '#6c7c64', legs: '#4c4450', skin: '#e0ac90', hair: '#a87c50', arm: 'down', ph: 0.5 });
    p(352, 211, 80, { dir: -1, coat: '#706458', legs: '#443c4c', skin: '#d09878', hair: '#a8a0a4', hat: 'felt', hatCol: '#5c4c54', arm: 'carry', ph, hold: pail(v > 0 && v < 3) });
    p(402, 209, 74, { dir: -1, coat: '#4c5c80', gown: true, legs: '#5c4450', sash: '#b8a4a0', skin: '#dca486', hat: 'scarf', hatCol: '#7c9c9c', arm: 'carry', ph: ph + 2, hold: pail(v % 3 === 0) });
    p(446, 205, 70, { dir: -1, coat: '#6c5450', legs: '#443c50', skin: '#d49c80', hat: 'cap', hatCol: '#4c4454', arm: 'carry', bend: 0.3 - (v % 2) * 0.1, ph, hold: spade });
  }));
  const crew = A.image(team[0], 0, 0);
  // smoke from the rubble, dust in the street, ash coming down, birds coming back
  A.live((c, f) => {
    for (const [x, y, s] of [[330, 186, 2], [58, 176, 6]]) thread(c, f, x, y, { h: 54, w: 4, wind: 18, sway: 6, light: [1, 0], seed: s, alpha: 0.75, cols: ['#5c4c54', '#8c7478', '#c8a494'] });
    mist(c, f, { y: 219, h: 8, speed: 0.3, seed: 8, gap: 0.45, alpha: 0.4, cols: ['#5c4a50', '#8c7068', '#c89c80'], light: [0.4, -1] });
    for (let i = 0; i < 34; i++) { const q = ((f * (0.5 + i % 3 * 0.2) + i * 19) % 130) / 130; rect(c, i % 5 ? '#c8b0a4' : '#ff9c50', (i * 53 + q * 70 + Math.sin(q * 9 + i) * 8) % W, i % 5 ? q * 220 : 200 - q * 180, 1, 1); }
    for (let i = 0; i < 6; i++) { const x = (f * 2 + i * 34 + (i % 2) * 40) % 560 - 40, y = 56 + i * 8 + Math.sin(f / 5 + i) * 3, up = (f + i) % 4 < 2; stroke(c, '#3c3444', [[x - 5, y + (up ? -3 : 2)], [x, y], [x + 5, y + (up ? -3 : 2)]], 1); }
  });
  return { tick(t) { crew.setTexture(team[Math.floor(t / 420) % 4]); zoomTo(A, 1 + 0.07 * ease(t / 9000), 300, 140); } };
}

// ---------------------------------------------------------------- ending 2: new flags

const DAWN = [240, 136], SEA = 148, WARM = { glowCol: '#ffd090', darkCol: '#3c2048' };

function palm(c, x, foot, h, lean, s) {
  const top = [x + lean, foot - h], trunk = curve([[x, foot], [x + lean * 0.3, foot - h * 0.5], top]);
  stroke(c, '#54304c', trunk, 5 * s, 3 * s); stroke(c, '#e8946c', trunk.map(([a, b]) => [a + 1.6 * s, b]), 1); for (let i = 1; i < 12; i++) { const p = trunk[Math.floor(i / 12 * (trunk.length - 1))]; rect(c, '#341c38', p[0] - 2 * s, p[1], 4 * s, 1); }
  for (const [a, l] of [[-2.9, 26], [-2.4, 24], [-1.9, 18], [-1.2, 18], [-0.7, 24], [-0.2, 27], [0.35, 22], [2.8, 22]]) {
    const rib = curve([top, [top[0] + Math.cos(a) * l * 0.55 * s, top[1] + Math.sin(a) * l * 0.5 * s], [top[0] + Math.cos(a) * l * s, top[1] + Math.sin(a) * l * 0.45 * s + 9 * s]]);
    stroke(c, '#34344c', rib.map(([u, v]) => [u, v + 1.5 * s]), 4.5 * s, 1);
    rib.forEach(([u, v], i) => { const k = i / rib.length, d = (7 - k * 4) * s; stroke(c, i % 2 ? '#3c4454' : '#2c3048', [[u, v], [u - Math.sign(Math.cos(a)) * 2 * s, v + d]], 1); }); stroke(c, Math.cos(a) > 0 ? '#c8905c' : '#6c6858', rib, 1);
  }
  for (const d of [-2, 1, 3]) { oval(c, '#6c3c3c', top[0] + d * s, top[1] + 3 * s, 2 * s, 2.4 * s); rect(c, '#f0a068', top[0] + d * s, top[1] + 2 * s, 1, 1); }
}

export function flags(A) {
  const back = c => sky(c, { cols: ['#28387c', '#5c64a8', '#b47c9c', '#f0a07c', '#fcd090', '#fff0b8'], y1: SEA, stars: 22, seed: 9, sun: { at: DAWN, r: 17, col: '#ffe8a0', reach: 9 },
    clouds: [[70, 34, 1.2, 5, ['#6c5c98', '#b47ca0', '#ffc8a0'], [0.7, 0.5]], [410, 28, 1.3, 11, ['#6c5c98', '#b47ca0', '#ffc8a0'], [-0.7, 0.5]], [150, 92, 0.7, 8, ['#b87094', '#e89484', '#ffe0a8'], [0.8, 0.3]], [340, 88, 0.8, 13, ['#b87094', '#e89484', '#ffe0a8'], [-0.8, 0.3]]] });
  const shore = c => {
    for (let x = 0; x < W; x++) { const h = 9 + Math.sin(x / 31) * 4 + Math.sin(x / 13 + 2) * 2 - Math.max(0, 14 - Math.abs(x - 240) / 7); if (h > 0) { rect(c, '#b47488', x, SEA - h, 1, h); rect(c, '#f0a884', x, SEA - h, 1, 1); } }
  };
  // Africa on the left: the old governor's house above the harbour, its flagpole changed
  const left = c => {
    const wall = '#e8c8b8', dim = '#9c6c84', deep = '#5c3458', lit = '#fff0d0';
    rect(c, dim, 8, 108, 94, 66); for (let i = 0; i < 260; i++) rect(c, i % 2 ? '#b07c8c' : '#8c5c7c', 8 + hash(i, 1, 5) * 94, 108 + hash(i, 2, 5) * 60, 2, 1);
    poly(c, '#8c4454', [[2, 108], [18, 90], [92, 90], [108, 108]]); for (let i = 0; i < 16; i++) stroke(c, i % 2 ? '#a85458' : '#703450', [[4 + i * 6.6, 107], [18 + i * 4.8, 91]], 1); stroke(c, '#ffb880', [[92, 90], [108, 108]], 2); rect(c, '#ffb880', 18, 90, 74, 1);
    for (const y of [114, 144]) for (let i = 0; i < 6; i++) { const x = 13 + i * 15; rect(c, deep, x, y + 5, 10, 20); oval(c, deep, x + 5, y + 5, 5, 5); rect(c, wall, x + 10, y, 5, 26); rect(c, lit, x + 14, y, 1, 26); if (y < 140) { rect(c, wall, x, y + 17, 10, 1); for (let k = 0; k < 5; k++) rect(c, '#c898a0', x + k * 2, y + 18, 1, 7); } }
    rect(c, wall, 6, 139, 98, 4); rect(c, lit, 6, 139, 98, 1); rect(c, '#744868', 6, 143, 98, 1); rect(c, lit, 101, 108, 2, 64);
  };
  // Asia on the right: a domed hall with a slim tower
  const right = c => {
    const ramp = ['#54305c', '#744468', '#985c74', '#c07c80', '#e8a488', '#ffd0a0', '#fff0c8'], [deep, shade, mid, glowing] = ['#4c2c54', '#8c5874', '#c48890', '#ffe0b0'];
    rect(c, mid, 366, 116, 100, 60); for (let i = 0; i < 260; i++) rect(c, i % 2 ? '#d09c9c' : '#b07888', 366 + hash(i, 1, 6) * 100, 116 + hash(i, 2, 6) * 56, 2, 1);
    rect(c, shade, 448, 116, 18, 60); rect(c, glowing, 364, 114, 104, 2); rect(c, shade, 364, 116, 104, 1);
    for (let i = 0; i < 5; i++) { const x = 372 + i * 18, w = i === 2 ? 14 : 11, t = i === 2 ? 128 : 136; poly(c, deep, curve([[x, 176], [x, t + 8], [x + w * 0.2, t + 3], [x + w / 2, t - 3], [x + w * 0.8, t + 3], [x + w, t + 8], [x + w, 176]])); stroke(c, glowing, curve([[x - 1, t + 10], [x + w * 0.2, t + 2], [x + w / 2, t - 4]]), 1); rect(c, glowing, x - 1, t + 10, 1, 36); }
    rect(c, mid, 396, 100, 40, 14); columns(c, 398, 434, 102, 112, 9, [deep, shade, mid, glowing], -1); ribbedDome(c, 416, 101, 23, 27, ramp, [-0.85, -0.1], 11); poly(c, ramp[4], [[411, 76], [421, 76], [416, 66]]); rect(c, '#fff0c0', 416, 58, 1, 10); oval(c, '#ffd880', 416, 64, 1.6, 1.6);
    for (const x of [376, 456]) { rect(c, mid, x - 7, 106, 14, 8); ribbedDome(c, x, 107, 8, 10, ramp, [-0.85, -0.1], 7); rect(c, '#fff0c0', x, 91, 1, 6); }
    rect(c, mid, 350, 66, 8, 110); rect(c, glowing, 350, 66, 2, 110); rect(c, shade, 355, 66, 3, 110); for (const y of [64, 92, 122]) { rect(c, glowing, 347, y, 14, 2); rect(c, deep, 348, y + 2, 12, 1); } columns(c, 350, 358, 54, 64, 3, [deep, shade, mid, glowing], -1); ribbedDome(c, 354, 54, 5, 7, ramp, [-0.85, -0.1], 5); rect(c, '#fff0c0', 354, 43, 1, 5);
  };
  A.image(A.bake('c24_flags_sky', W, H, back));
  A.live((c, f) => { for (let i = 0; i < 8; i++) { const x = (f * 1.2 + i * 17 + (i % 3) * 30) % 560 - 40, y = 96 - i * 4 + Math.sin(f / 6 + i) * 3, up = (f + i) % 4 < 2 ? -2 : 1; stroke(c, '#5c3c68', [[x - 4, y + up], [x, y], [x + 4, y + up]], 1); } });
  const mirror = sheet(c => { back(c); shore(c); left(c); right(c); });
  A.image(A.bake('c24_flags_shore', W, SEA, shore));
  A.live((c, f) => {
    water(c, f, mirror, { y0: SEA, y1: 182, tint: '#4c4c88', strength: 0.2, squash: 1.5, sway: 2, lines: '#ffe0b0', glints: [[240, 34, '#ffe8a8'], [240, 14, '#fffbe0']] });
    for (const [x, y, s, d] of [[150, 158, 1, 1], [296, 154, 0.75, -1]]) {           // fishing boats going out
      const X = x + d * f * 0.05, Y = y + (f % 20 < 10 ? 0 : 1);
      poly(c, '#5c3050', [[X - 14 * s, Y - 3 * s], [X + 14 * s, Y - 3 * s], [X + 9 * s, Y + 3 * s], [X - 9 * s, Y + 3 * s]]); stroke(c, '#3c2040', [[X, Y - 3 * s], [X, Y - 34 * s]], 1);
      poly(c, '#e8a888', curve([[X + d, Y - 33 * s], [X + d * 10 * s, Y - 18 * s], [X + d * 15 * s, Y - 6 * s], [X + d, Y - 5 * s]])); poly(c, '#a8607c', [[X - d, Y - 30 * s], [X - d * 8 * s, Y - 6 * s], [X - d, Y - 6 * s]]);
    }
  });
  A.image(A.bake('c24_flags_land', W, H, c => {
    left(c); right(c); palm(c, 116, 178, 78, 8, 1); palm(c, 4, 180, 104, 10, 1.2); palm(c, 474, 180, 86, -8, 1.1);
    paving(c, camera(240, SEA), 172, ['#f0b088', '#c07c78', '#845468', '#543858', '#342444'], { line: '#4c2c50', light: '#ffe0b0', seed: 5 });
  }));
  // the crowd: everyone in their own clothes, three rows deep, arms going up in turn
  const CLOTH = ['#c84c4c', '#e8a43c', '#3c8c74', '#4c6cb0', '#f0e0cc', '#a84c84', '#d87440', '#6c9c4c'], SKIN = ['#8c5440', '#6c3c34', '#a86c4c', '#c08860', '#7c4838'], HAT = ['none', 'wrap', 'kufi', 'turban', 'scarf', 'straw', 'none'];
  const ROWS = [[181, 36, 15, 0.34, 5], [192, 48, 21, 0.16, 8], [206, 62, 30, 0, 3]];
  const crowd = [0, 1, 2, 3].map(v => A.bake('c24_flags_crowd' + v, W, H, c => {
    for (const [y, h, gap, far, seed] of ROWS) for (let x = -4, i = 0; x < W + 10; x += gap, i++) {
      const n = k => hash(i, k, seed), pick = (list, k) => list[Math.floor(n(k) * list.length)], hop = (i + v) % 4 === 0 ? 1 : 0, fade = col => tone(col, '#f0a884', far), woman = n(6) > 0.5, hat = pick(HAT, 3);
      person(c, x + n(1) * 8, y - hop, h * (0.9 + n(2) * 0.16), { ...WARM, view: n(7) > 0.3 ? 'back' : 'side', dir: x < 240 ? 1 : -1, light: x < 240 ? 1 : -1, coat: fade(pick(CLOTH, 4)), legs: fade(woman ? pick(CLOTH, 5) : '#6c5468'), gown: woman, sash: n(9) > 0.5 ? fade(pick(CLOTH, 8)) : undefined, skin: fade(pick(SKIN, 10)), hair: '#241420', hat: woman && hat === 'turban' ? 'wrap' : hat, hatCol: fade(pick(CLOTH, 11)), arm: n(12) > 0.55 ? 'cheer' : n(12) > 0.25 ? 'up' : 'down', ph: v * Math.PI / 2 + i });
    }
  }));
  const people = A.image(crowd[0], 0, 0);
  // five flags the textbook's new nations raised, run up their poles one after another
  const FLY = [['india', 24, 50, 58], ['ghana', 106, 38, 56], ['indonesia', 284, 38, 54], ['nigeria', 352, 56, 46], ['algeria', 410, 34, 48]];
  let now = 0;
  A.live((c, f) => {
    FLY.forEach(([kind, x, y, w], i) => { const k = ease((now - 200 - i * 260) / 1100), Y = y + (1 - k) * 110; flagPole(c, x, y - 4, 214, 3); clothFlag(c, f, x + 2, Y, w, Math.round(w * 0.62), { design: FLAGS[kind], seed: i, cool: '#401840' }); });
  });
  // faces in the front row, turned to the flags
  const paper = kind => (c, x, y, s) => { stroke(c, '#5c3844', [[x, y + 4 * s], [x + 2 * s, y - 24 * s]], 1); clothFlag(c, 0, x + 2 * s, y - 24 * s, 18 * s, 12 * s, { design: FLAGS[kind], seed: x }); };
  const front = [0, 1].map(v => A.bake('c24_flags_front' + v, W, H, c => {
    const o = { ...WARM, smile: true }, ph = v ? 1.4 : -1.4;
    person(c, 36, 218, 98, { ...o, dir: 1, light: 1, coat: '#d87c38', gown: true, legs: '#2c7c6c', sash: '#f0c850', skin: '#7c4838', hat: 'wrap', hatCol: '#d04c50', arm: 'up', ph, hold: paper('ghana') });
    person(c, 78, 219, 60, { ...o, dir: 1, light: 1, coat: '#f0e4d4', legs: '#4c6ca0', skin: '#8c5440', hair: '#20121c', arm: 'up', ph: -ph, hold: paper('nigeria') });
    person(c, 444, 218, 98, { ...o, dir: -1, light: -1, coat: '#f4e8d8', gown: true, legs: '#e8d8cc', sash: '#f0943c', skin: '#b07c54', hair: '#241420', hat: 'turban', hatCol: '#e88838', arm: 'up', ph, hold: paper('india') });
  }));
  const faces = A.image(front[0], 0, 0);
  A.live((c, f) => { riftTear(c, f, 222, 66, 1 - ease((now - 2600) / 1600)); });
  const party = heroParty(A, { light: '#ffe8c8', ground: 218 });
  return {
    tick(t) {
      now = t; people.setTexture(crowd[Math.floor(t / 230) % 4]); faces.setTexture(front[Math.floor(t / 300) % 2]);
      party.tick(t); zoomTo(A, 1 + 0.07 * ease(t / 8000), 240, 130);
    }
  };
}

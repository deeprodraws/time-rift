// Chapter 28, three daytime shots: new flags going up at dawn, the growing city of
// high-rises and shacks, and the queue for South Africa's first democratic
// election in 1994. Facts: Stearns 8th ed. (India 1947, Ghana 1957, the
// high-rises beside shantytowns, the 1994 election). Original art, painted in code.

import { rect, poly, oval, blob, curve, stroke, rnd, wash } from '../core/anime.js';
import { W, H, ease, zoomTo } from './kit.js';
import { thread } from './smoke.js';
import { tone, hash, sheet, camera, glow, sky, frontWall, ribbedDome, columns, paving, water, clothFlag, flagPole, FLAGS, person } from './scenery.js';
import { tones } from './closeup.js';
import { face, put } from './ch27plaza.js';

const CLOTH = ['#c84c4c', '#e8a43c', '#3c8c74', '#4c6cb0', '#f0e0cc', '#a84c84', '#d87440', '#6c9c4c'];
const birds = (c, f, y0, col) => { for (let i = 0; i < 8; i++) { const x = (f * 1.2 + i * 19 + (i % 3) * 31) % 560 - 40, y = y0 + (i % 4) * 7 + Math.sin(f / 6 + i) * 3, up = (f + i) % 4 < 2 ? -3 : 1; stroke(c, col, [[x - 4, y + up], [x, y], [x + 4, y + up]], 1); } };

// One of a crowd: everyone in their own clothes.
function one(c, i, x, y, h, seed, o = {}) {
  const n = k => hash(i, k, seed), woman = n(1) > 0.5, pick = (list, k) => list[Math.floor(n(k) * list.length)];
  const hat = woman ? (n(2) > 0.45 ? 'wrap' : 'none') : pick(['none', 'none', 'kufi', 'felt', 'turban', 'cap'], 3);
  c.globalAlpha = 0.3; oval(c, '#180c24', x + 3, y, h * 0.24, h * 0.045); c.globalAlpha = 1;
  person(c, x, y, h, { view: n(4) > 0.6 ? 'front' : 'side', dir: x < 240 ? 1 : -1, light: x < 240 ? 1 : -1, glowCol: '#ffd090', darkCol: '#301c48', coat: pick(CLOTH, 5), legs: woman ? pick(CLOTH, 6) : '#54445c', gown: woman, sash: n(7) > 0.55 ? pick(CLOTH, 8) : undefined, skin: pick(['#8c5440', '#6c3c34', '#a86c4c', '#c08860'], 9), hair: '#20121c', hat, hatCol: pick(CLOTH, 10), smile: true, ...o });
}

// ---------------------------------------------------------------- shot 1: new flags

const DAWN = [238, 128];

function ceremony(c) {
  sky(c, { cols: ['#242c6c', '#54549c', '#b06c94', '#f4986c', '#ffd088', '#fff0bc'], y1: 164, stars: 24, seed: 5, sun: { at: DAWN, r: 18, col: '#ffe49c', reach: 10 },
    clouds: [[66, 36, 1.2, 4, ['#5c4890', '#b46c98', '#ffc49c'], [0.7, 0.5]], [414, 30, 1.3, 12, ['#5c4890', '#b46c98', '#ffc49c'], [-0.7, 0.5]], [150, 90, 0.7, 7, ['#b4648c', '#e88880', '#ffe0a4'], [0.8, 0.2]], [344, 84, 0.8, 15, ['#b4648c', '#e88880', '#ffe0a4'], [-0.8, 0.2]]] });
  // the old city against the dawn
  const r = rnd(9);
  for (let x = -6; x < W; x += 14) { const h = 6 + r() * 20 + (Math.abs(x - 240) < 60 ? -4 : 0); rect(c, '#a8607c', x, 156 - h, 15, h + 8); rect(c, '#e89c80', x + (x < 240 ? 14 : 0), 156 - h, 1, h); if (r() > 0.75) { oval(c, '#a8607c', x + 7, 156 - h, 6, 6); rect(c, '#a8607c', x + 7, 144 - h, 1, 7); } }
  // two wings of the government house, pale stone, arcades and a dome each
  const ramp = ['#5c3460', '#7c4c70', '#a46c7c', '#cc9088', '#f0b894', '#ffdcb0'];
  for (const [x0, x1, d] of [[-10, 128, 1], [352, 490, -1]]) {
    const wall = '#c8948c', cx = d > 0 ? 58 : 422;
    rect(c, wall, x0, 104, x1 - x0, 68); for (let i = 0; i < 500; i++) rect(c, i % 2 ? '#dcac9c' : '#a87480', x0 + hash(i, 1, d + 4) * (x1 - x0), 106 + hash(i, 2, d + 4) * 64, 3, 1);
    columns(c, x0 + 8, x1 - 8, 112, 166, 9, ['#4c2850', '#8c5c74', wall, '#ffe0bc'], d);
    for (const y of [100, 108, 166]) { rect(c, '#ffd8b4', x0, y, x1 - x0, 3); rect(c, '#744064', x0, y + 3, x1 - x0, 2); }
    for (let x = x0 + 4; x < x1; x += 9) rect(c, '#e8b8a0', x, 93, 4, 7); rect(c, '#ffd8b4', x0, 91, x1 - x0, 3);
    rect(c, wall, cx - 24, 76, 48, 16); columns(c, cx - 21, cx + 21, 78, 91, 8, ['#4c2850', '#8c5c74', wall, '#ffe0bc'], d); ribbedDome(c, cx, 76, 25, 30, ramp, [d * 0.85, -0.15], 11); rect(c, wall, cx - 4, 39, 8, 8); rect(c, '#ffe0a0', cx, 28, 1, 11);
  }
}

export function flags(A) {
  A.image(A.bake('c28_f_sky', W, H, ceremony, { outline: '#2c1438' }));
  A.live((c, f) => birds(c, f, 60, '#4c2c60'));
  A.image(A.bake('c28_f_ground', W, H, c => {
    paving(c, camera(240, 150), 170, ['#f4ac84', '#c47474', '#885068', '#543458', '#301c40'], { line: '#4c244c', light: '#ffe0ac', seed: 9 });
    c.globalAlpha = 0.25; poly(c, '#ffe8a0', [[226, 170], [250, 170], [330, H], [150, H]]); c.globalAlpha = 1;
    // the far crowd, packed before the steps
    for (let i = 0; i < 46; i++) one(c, i, 4 + i * 10.6, 180 + hash(i, 1) * 4, 26 + hash(i, 2) * 5, 2);
  }));
  const rows = [0, 1, 2].map(v => A.bake('c28_f_crowd' + v, W, H, c => {
    for (let i = 0; i < 22; i++) one(c, i, -2 + i * 23 + hash(i, 5) * 8, 196 + hash(i, 6) * 5 - ((i + v) % 3 === 0 ? 2 : 0), 40 + hash(i, 7) * 9, 4, (i + v) % 3 === 0 ? { arm: 'cheer', ph: v * 2 + i } : { ph: i });
  }));
  const crowd = A.image(rows[0]);
  // the old colonial flag comes down as the new ones are run up
  let now = 0;
  A.live((c, f) => {
    const down = ease(now / 2400), up = ease((now - 1200) / 2600);
    flagPole(c, 240, 20, 196, 4);
    c.globalAlpha = 1 - ease((now - 1900) / 700);
    if (c.globalAlpha > 0) clothFlag(c, f, 243, 24 + down * 110, 44, 28, { design: (k, q) => Math.abs(q - 0.5) < 0.13 || Math.abs(k - 0.5) < 0.09 ? '#8c8498' : '#444058', cool: '#1c1030' });
    c.globalAlpha = 1;
    clothFlag(c, f, 243, 140 - up * 116, 62, 38, { design: FLAGS.ghana, seed: 2 });
    [['india', 150, 50, 46], ['indonesia', 100, 74, 34], ['nigeria', 318, 50, 46], ['algeria', 376, 74, 34]].forEach(([kind, x, y, w], i) => {
      const k = ease((now - 1600 - i * 250) / 1800);
      flagPole(c, x, y - 4, 190, 3); clothFlag(c, f, x + 2, y + (1 - k) * 90, w, Math.round(w * 0.62), { design: FLAGS[kind], seed: i * 2 + 3, cool: '#401840' });
    });
  });
  const front = [0, 1].map(v => A.bake('c28_f_front' + v, W, H, c => {
    put(c, face({ T: tones('#8c5840', '#54303c', '#f0a46c'), shirt: '#e8a43c', woman: true, hat: 'none', blink: v, look: [2, -2] }), -36, 74);
    put(c, face({ T: tones('#a87050', '#643c40', '#ffb878'), shirt: '#f0e4d4', hat: 'none', tash: true, old: 1, blink: v, look: [2, -2] }), 364, 82, 1, true);
  }));
  const faces = A.image(front[0]);
  A.live((c, f) => { for (let i = 0; i < 70; i++) { const k = ((f * (0.6 + i % 3 * 0.2) + i * 13) % 90) / 90; if (now > 2400) rect(c, ['#f0902a', '#f4f0e8', '#2a8a3a', '#f4c440', '#c8262c'][i % 5], (i * 67) % W + Math.sin(k * 9 + i) * 9, k * 220, 2, 2); } });
  return { tick(t) { now = t; crowd.setTexture(rows[(t / 260 | 0) % 3]); faces.setTexture(front[(t % 3900) > 3740 ? 1 : 0]); zoomTo(A, 1 + 0.07 * ease(t / 6500), 240, 120); } };
}

// ---------------------------------------------------------------- shot 2: the growing city

// A high-rise: slabs, balconies and windows, warm on the side toward the low sun.
function highrise(c, x, top, w, foot, col, seed, haze) {
  const t = v => haze ? tone(v, '#d89088', haze) : v, side = Math.round(w * 0.28);
  rect(c, t(col), x, top, w, foot - top); rect(c, t(tone(col, '#ffc088', 0.45)), x, top, side, foot - top);
  for (let y = top + 6, j = 0; y < foot - 6; y += 9, j++) {
    for (let X = x + side + 3, i = 0; X < x + w - 4; X += 8, i++) { const n = hash(i, j, seed); rect(c, t(n > 0.78 ? '#ffdc90' : n > 0.4 ? '#34284c' : '#4c4468'), X, y, 5, 5); if (n < 0.16) rect(c, t(CLOTH[i % 8]), X + 1, y + 2, 3, 3); }
    for (let X = x + 2; X < x + side - 3; X += 6) rect(c, t(hash(X, j, seed) > 0.8 ? '#fff0b0' : '#8c5460'), X, y, 3, 5);
    rect(c, t(tone(col, '#ffe0c0', 0.35)), x, y + 6, w, 1); rect(c, t(tone(col, '#140820', 0.35)), x + side, y + 7, w - side, 1);
  }
  rect(c, t('#f4c8a0'), x - 1, top - 3, w + 2, 3); rect(c, t(col), x + w * 0.2, top - 11, w * 0.24, 8); rect(c, t('#34284c'), x + w * 0.66, top - 16, 1, 13);
}

// A shack of scrap: corrugated roof held down by stones, patched walls, a lit door.
function shack(c, x, y, w, h, seed) {
  const n = k => hash(seed, k, 3), wall = ['#a46c54', '#7c8c8c', '#b48c64', '#8c6474', '#6c7c5c'][n(1) * 5 | 0], tin = ['#9ca4b0', '#c07c58', '#8c94a0', '#a8685c'][n(2) * 4 | 0];
  c.globalAlpha = 0.35; rect(c, '#180c20', x + w, y + 3, 6, h - 3); c.globalAlpha = 1;
  rect(c, wall, x, y, w, h); for (let X = x + 2; X < x + w; X += 4) rect(c, tone(wall, '#180c20', 0.22), X, y, 1, h);
  rect(c, tone(wall, '#ffc890', 0.35), x, y, 3, h); rect(c, ['#c84c4c', '#4c7cb0', '#e8b848'][n(3) * 3 | 0], x + w * 0.55, y + h * 0.45, w * 0.3, h * 0.3);
  rect(c, '#241424', x + w * 0.15, y + h * 0.35, w * 0.22, h * 0.65); if (n(4) > 0.45) rect(c, '#ffc868', x + w * 0.17, y + h * 0.4, w * 0.18, h * 0.6);
  rect(c, '#241424', x + w * 0.56, y + 3, 6, 5); if (n(5) > 0.5) rect(c, '#ffd888', x + w * 0.56 + 1, y + 4, 4, 3);
  poly(c, tin, [[x - 4, y], [x + 3, y - 7], [x + w + 5, y - 8], [x + w + 4, y - 1]]);
  for (let X = x; X < x + w + 2; X += 4) stroke(c, tone(tin, '#180c20', 0.35), [[X - 2, y], [X + 4, y - 7]], 1);
  stroke(c, tone(tin, '#ffe0b0', 0.55), [[x + 3, y - 7], [x + w + 5, y - 8]], 1); rect(c, tone(tin, '#180c20', 0.5), x - 4, y, w + 8, 1);
  oval(c, '#5c4854', x + w * 0.3, y - 6, 3, 2); oval(c, '#5c4854', x + w * 0.75, y - 7, 2.5, 2);
}

function town(c) {
  sky(c, { cols: ['#44387c', '#8c5890', '#d47c80', '#f4a874', '#ffd494'], y1: 168, seed: 8, sun: { at: [52, 76], r: 15, col: '#ffd488', reach: 10 },
    clouds: [[150, 30, 1.1, 6, ['#6c4484', '#c87088', '#ffbc90'], [-0.8, 0.3]], [330, 22, 0.8, 11, ['#6c4484', '#c87088', '#ffbc90'], [-0.9, 0.2]]] });
  for (let x = 0; x < W; x += 19) { const h = 14 + hash(x, 1) * 40; rect(c, '#b4708c', x, 140 - h, 16, h + 30); }
  highrise(c, 212, 74, 40, 186, '#8c687c', 3, 0.35); highrise(c, 422, 62, 46, 186, '#8c687c', 4, 0.3);
  highrise(c, 258, 40, 52, 190, '#80607c', 5, 0); highrise(c, 318, 66, 44, 190, '#a8848c', 6, 0); highrise(c, 366, 22, 54, 190, '#6c5878', 7, 0); highrise(c, 450, 90, 44, 190, '#94707c', 8, 0);
  // cranes still building more
  for (const [x, top] of [[336, 30], [440, 18]]) { rect(c, '#e8a84c', x, top, 2, 60); for (let y = top; y < top + 58; y += 5) stroke(c, '#8c5c34', [[x, y], [x + 2, y + 5]], 1); rect(c, '#e8a84c', x - 34, top, 56, 2); stroke(c, '#5c3c34', [[x - 30, top + 2], [x - 30, top + 16]], 1); rect(c, '#5c3c34', x - 33, top + 16, 7, 4); rect(c, '#744c3c', x + 14, top + 2, 8, 6); }
  // a wall between the two cities
  rect(c, '#c49490', 236, 180, 254, 12); rect(c, '#f4c8a8', 236, 180, 254, 2); for (let x = 240; x < W; x += 14) rect(c, '#94647c', x, 182, 1, 10);
  // the hill of shacks, row above row
  poly(c, '#7c4c54', curve([[-10, 112], [70, 106], [150, 132], [230, 168], [260, 196]]).concat([[260, 210], [-10, 210]]));
  for (let row = 0; row < 6; row++) for (let i = 0, x = -12 + (row % 2) * 14; x < 236; i++) {
    const w = 22 + row * 2 + hash(i, row, 8) * 12, y = 100 + row * 15 + Math.max(0, x - 40) * 0.3 + hash(i, row, 9) * 5;
    if (x + w < 250 - (5 - row) * 14 && y < 186) shack(c, x, y, w, 12 + row * 1.6, row * 20 + i);
    x += w + 3 + hash(i, row, 10) * 5;
  }
  // the ground: red earth, a dirt road, a drain full of water
  wash(c, ['#a86858', '#744854', '#4c3048', '#2c1c38'], 190, H);
  poly(c, '#c89070', curve([[238, 190], [266, 190], [330, 230], [400, H], [170, H], [236, 226]], true));
  const r = rnd(4); for (let i = 0; i < 800; i++) rect(c, r() > 0.5 ? '#c8886c' : '#3c2440', r() * W, 192 + r() * 78, 1 + r() * 3, 1);
  // poles and sagging wires
  for (const [x, foot, top] of [[120, 204, 84], [232, 192, 104]]) { rect(c, '#3c2434', x, top, 3, foot - top); rect(c, '#e89c6c', x, top, 1, foot - top); rect(c, '#3c2434', x - 8, top + 4, 19, 2); }
  for (const [a, b] of [[[113, 88], [225, 108]], [[129, 88], [242, 108]], [[-10, 96], [113, 88]], [[242, 108], [490, 90]]]) stroke(c, '#34203c', curve([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 12], b]), 1);
}

const POND = [386, 212, 62, 12];

export function city(A) {
  A.image(A.bake('c28_c_town', W, H, town, { outline: '#24102c' }));
  const mirror = sheet(town);
  A.live((c, f) => {
    const [x, y, rx, ry] = POND;
    oval(c, '#4c2c44', x, y, rx + 3, ry + 2); c.save(); c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.clip();
    water(c, f, mirror, { y0: y - ry, y1: y + ry, tint: '#64406c', strength: 0.22, squash: 4, sway: 2, lines: '#ffd8a8', x0: x - rx, x1: x + rx }); c.restore();
    // washing on lines between the roofs
    for (const [x0, y0] of [[20, 152], [96, 172]]) { stroke(c, '#34203c', curve([[x0, y0], [x0 + 22, y0 + 5], [x0 + 44, y0]]), 1); for (let j = 0; j < 4; j++) { const sw = Math.round(Math.sin(f / 4 + j + x0) * 1.5); poly(c, CLOTH[(j * 3 + x0) % 8], [[x0 + 5 + j * 9, y0 + 3], [x0 + 12 + j * 9, y0 + 3], [x0 + 12 + j * 9 + sw, y0 + 13], [x0 + 5 + j * 9 + sw, y0 + 12]]); } }
    for (const [x, y, s] of [[70, 100, 1], [160, 140, 5]]) thread(c, f, x, y, { h: 44, w: 3, wind: 16, sway: 5, seed: s, alpha: 0.7, light: [-1, 0], cols: ['#6c4c64', '#a87884', '#e8b4a0'] });
    birds(c, f, 46, '#4c2c5c');
  });
  // newcomers walking in from the countryside with their bundles
  const walk = [0, 1, 2, 3].map(v => A.bake('c28_c_walk' + v, W, H, c => {
    const bundle = col => (g, x, y, s) => { oval(g, col, x + 2, y + 4 * s, 11 * s, 9 * s); stroke(g, tone(col, '#180c20', 0.4), [[x - 6 * s, y], [x + 8 * s, y + 8 * s]], 1); };
    const ph = v * Math.PI / 2, o = { view: 'side', dir: -1, light: 1, glowCol: '#ffc080', darkCol: '#2c1844' };
    const at = (x, y, h, q) => { c.globalAlpha = 0.35; poly(c, '#180c20', [[x - 8, y], [x + 8, y], [x + h * 0.7, y + 5], [x + h * 0.55, y + 8]]); c.globalAlpha = 1; person(c, x, y, h, { ...o, ...q }); };
    at(318, 212, 46, { coat: '#e8d8b8', legs: '#54445c', skin: '#8c5440', hat: 'turban', hatCol: '#d87440', arm: 'carry', ph: ph + 1, hold: bundle('#a87c4c') });
    at(280, 226, 64, { coat: '#c84c4c', gown: true, legs: '#3c6c74', sash: '#e8b848', skin: '#a86c4c', hat: 'wrap', hatCol: '#e8a43c', arm: 'up', ph: ph / 3, hold: bundle('#d8b080') });
    at(238, 232, 40, { coat: '#4c6cb0', legs: '#3c2c44', skin: '#a86c4c', hair: '#20121c', arm: 'down', ph: ph + 2 });
    at(206, 240, 72, { coat: '#3c8c74', legs: '#4c3c50', skin: '#8c5440', hat: 'cap', hatCol: '#5c4c54', arm: 'carry', ph, hold: bundle('#8c7460') });
  }));
  const people = A.image(walk[0]);
  const kid = [0, 1].map(v => A.bake('c28_c_near' + v, W, H, c => put(c, face({ T: tones('#a06848', '#5c3840', '#ffb070'), shirt: '#4c7c74', woman: true, hat: 'none', blink: v, look: [2, -2] }), -40, 92)));
  const her = A.image(kid[0]);
  return { tick(t) { people.setTexture(walk[(t / 260 | 0) % 4]); her.setTexture(kid[(t % 3700) > 3540 ? 1 : 0]); zoomTo(A, 1 + 0.08 * ease(t / 6000), 230, 140); } };
}

// ---------------------------------------------------------------- shot 3 of the ending: the vote

function township(c) {
  sky(c, { cols: ['#3c80c4', '#70b0e0', '#b4d8e4', '#f4e8c0', '#ffd898'], y1: 150, seed: 6, sun: { at: [66, 44], r: 17, col: '#fff0b0', core: '#fffef0', reach: 9 },
    clouds: [[176, 34, 1.1, 3, ['#90a8cc', '#e4e8f0', '#fffcf0'], [-0.8, -0.3]], [356, 26, 1.4, 10, ['#90a8cc', '#e4e8f0', '#fffcf0'], [-0.8, -0.3]]] });
  // the hills, and the township climbing them
  for (const [pts, col, n, seed] of [[[[-10, 118], [70, 96], [150, 112], [240, 88], [330, 110], [420, 92], [490, 108]], '#8c94b0', 0, 1], [[[-10, 134], [90, 112], [180, 130], [280, 108], [380, 128], [490, 114]], '#a8906c', 90, 2]]) {
    poly(c, col, curve(pts).concat([[490, 170], [-10, 170]])); stroke(c, tone(col, '#fff0c0', 0.5), curve(pts), 1);
    const line = curve(pts), r = rnd(seed + 14);
    for (let i = 0; i < n; i++) { const p = line[r() * line.length | 0], x = p[0] + r() * 16 - 8, y = p[1] + 4 + r() * 28; if (i % 5 === 0) { oval(c, '#5c7450', x, y, 4, 3); continue; } rect(c, ['#f0e0c4', '#d89c74', '#b4c4c4'][i % 3], x, y, 8, 5); rect(c, '#7c6470', x + 6, y, 2, 5); poly(c, '#a85c4c', [[x - 1, y], [x + 4, y - 3], [x + 9, y]]); rect(c, '#44303c', x + 2, y + 2, 2, 2); }
  }
  wash(c, ['#e8c078', '#d09c5c', '#a87444', '#7c5038'], 150, H);
  const r = rnd(17); for (let i = 0; i < 1300; i++) { const y = 152 + r() * 118; rect(c, r() < 0.5 ? '#f4d490' : '#8c5c34', r() * W, y, 1 + r() * (y - 140) / 30, 1); }
  for (let i = 0; i < 60; i++) { const x = r() * W, y = 156 + r() * 100; for (let j = -2; j < 3; j++) stroke(c, '#b48c3c', [[x, y], [x + j * 2, y - 4 - r() * 3]], 1); }
  // the school used as a polling station: brick, a tin roof, a veranda
  c.globalAlpha = 0.3; poly(c, '#3c1c24', [[316, 196], [480, 196], [500, 212], [346, 212]]); c.globalAlpha = 1;
  frontWall(c, { x: 316, foot: 196, w: 174, h: 84, s: 1, paint: (u, v) => { const up = -v, win = (u % 44) > 10 && (u % 44) < 34 && up > 26 && up < 58 && u > 40; if (win) return Math.abs((u % 44) - 22) < 1.5 || Math.abs(up - 42) < 1.5 ? '#f4e4c4' : (u % 44) - 10 + (up - 26) > 40 && (u % 44) - 10 + (up - 26) < 46 ? '#9cc4dc' : '#3c5474'; const row = Math.floor(up / 5), b = (u + (row % 2) * 6) % 12; return up % 5 < 1 || b < 1 ? '#8c4c3c' : up > 78 ? '#e8c8a0' : hash(Math.floor((u + row * 6) / 12), row, 4) > 0.7 ? '#d08058' : '#c06c4c'; } });
  poly(c, '#8c94a4', [[304, 114], [326, 90], [490, 88], [490, 114]]); for (let x = 308; x < 500; x += 7) stroke(c, '#646c80', [[x, 114], [x + 16, 90]], 1); rect(c, '#e4e8f0', 326, 89, 164, 2); rect(c, '#4c4458', 304, 114, 186, 3);
  rect(c, '#2c1820', 326, 132, 28, 64); rect(c, '#e8c8a0', 323, 129, 34, 4); rect(c, '#e8c8a0', 323, 132, 3, 64); rect(c, '#8c5c44', 356, 132, 8, 62);
  for (const x of [310, 366, 424, 476]) { rect(c, '#f0dcb8', x, 116, 4, 80); rect(c, '#a88470', x + 3, 116, 1, 80); }
  rect(c, '#f4f0e4', 372, 122, 46, 11); for (let x = 377; x < 414; x += 6) rect(c, '#34406c', x, 126, 4, 3);
  // the ballot table and its sealed box
  rect(c, '#8c5c34', 366, 180, 50, 4); rect(c, '#5c3c2c', 369, 184, 3, 20); rect(c, '#5c3c2c', 410, 184, 3, 20); rect(c, '#e8e4d8', 378, 164, 24, 16); rect(c, '#b4b0c0', 396, 164, 6, 16); rect(c, '#c8c4cc', 376, 162, 28, 3); rect(c, '#2c2030', 385, 162, 10, 1);
}

// The queue, from the far hill to the school door.
const LINE = curve([[150, 154], [214, 157], [276, 164], [262, 171], [196, 176], [144, 186], [150, 202], [206, 212], [272, 208], [338, 196]]);

function queue(c, v) {
  const n = LINE.length, people = [];
  let carry = 0;
  for (let i = n - 1; i > 0; i--) {
    const [x, y] = LINE[i], [px, py] = LINE[i - 1], h = Math.max(12, (y - 142) * 0.72);
    carry += Math.hypot(x - px, y - py);
    if (carry > h * 0.36) { carry = 0; people.push([x, y, h, people.length]); }
  }
  for (const [x, y, h, i] of people.sort((a, b) => a[1] - b[1])) {
    const shade = i % 11 === 6 ? { arm: 'up', ph: 1.6, hold: (g, hx, hy, s) => { stroke(g, '#3c2434', [[hx, hy], [hx, hy - 30 * s]], 1); poly(g, CLOTH[i % 8], curve([[hx - 26 * s, hy - 26 * s], [hx, hy - 44 * s], [hx + 26 * s, hy - 26 * s]])); } } : {};
    one(c, i, x, y + ((i + v) % 9 === 0 ? -1 : 0), h * (0.92 + hash(i, 3) * 0.16), 6, { view: hash(i, 4, 6) > 0.85 ? 'front' : 'side', dir: i % 13 === 5 ? -1 : 1, light: -1, arm: 'down', smile: false, ...shade });
  }
}

// South Africa's flag of 1994: red over blue, a green Y, a black triangle.
function SA(k, q) {
  const m = Math.abs(q - 0.5), arm = Math.max(0, (0.45 - k) * 1.1), d = Math.abs(m - arm);
  if (k < 0.34 && m < arm - 0.13) return m < arm - 0.19 ? '#181018' : '#f4c440';
  return d < 0.1 ? '#287c48' : d < 0.15 ? '#f8f4ec' : q < 0.5 ? '#d8402c' : '#2c449c';
}

export function vote(A) {
  A.image(A.bake('c28_v_land', W, H, township, { outline: '#2c1820' }));
  const line = [0, 1].map(v => A.bake('c28_v_queue' + v, W, H, c => queue(c, v)));
  const q = A.image(line[0]);
  A.live((c, f) => {
    flagPole(c, 298, 62, 196, 3); clothFlag(c, f, 300, 66, 40, 25, { design: SA, warm: '#ffe0a0' });
    for (let y = 152; y < 180; y += 5) for (let x = 0; x < 300; x += 28) { c.globalAlpha = 0.18; rect(c, '#fff8e0', x + Math.sin(f / 3 + y) * 7, y, 15, 1); c.globalAlpha = 1; }
    birds(c, f, 66, '#3c3c64');
  });
  // a first-time voter, an old man, holding his paper
  const man = [0, 1].map(v => A.bake('c28_v_elder' + v, W, H, c => {
    put(c, face({ T: tones('#6c4030', '#3c2030', '#d8884c'), shirt: '#4c5c74', hat: 'felt', hair: '#9c949c', old: 1, tash: true, blink: v, look: [2.2, 0] }), -34, 66);
    poly(c, '#f8f0dc', [[112, 178], [152, 170], [160, 214], [120, 222]]); rect(c, '#34406c', 120, 180, 26, 4); for (let i = 0; i < 4; i++) { stroke(c, '#8c8490', [[121 + i, 190 + i * 7], [146 + i, 186 + i * 7]], 1); rect(c, '#8c8490', 148 + i, 183 + i * 7, 5, 5); } stroke(c, '#181018', [[150, 190], [152, 193], [156, 186]], 1);
    oval(c, '#6c4030', 118, 204, 9, 10); oval(c, '#4c5c74', 106, 216, 14, 11);
  }, { outline: '#1c0c1c' }));
  const him = A.image(man[0]);
  return { tick(t) { q.setTexture(line[(t / 900 | 0) % 2]); him.setTexture(man[(t % 4000) > 3840 ? 1 : 0]); zoomTo(A, 1 + 0.08 * ease(t / 7000), 250, 150); } };
}

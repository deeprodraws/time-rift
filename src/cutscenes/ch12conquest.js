// Chapter 12, the two opening shots: the sack of Cuzco in 1533, when Mancio
// Serra takes the golden sun disk and loses it at dice that night, and his
// deathbed in 1589. Facts: Stearns 8th ed., chapter 12 opening.

import { rect, poly, oval, curve, stroke, rnd, wash } from '../core/anime.js';
import { W, H, ease, zoomTo, riftTear } from './kit.js';
import { hero, HERO_FRAMES, HERO_FOOT } from './heroes.js';
import { plume, fire, thread, mist } from './smoke.js';
import { tone, hash, sheet, camera, glow, sky, paving, person } from './scenery.js';
import { bigHead, tones, fullBeard, strands } from './closeup.js';
import { range, incaWall, trapezoid, thatch, sunDisk, morion, on, bust, put, shoulders } from './ch12kit.js';

// ---------------------------------------------------------------- shot 1: 1533

const CUZ = camera(250, 120), TEMPLE = { x: 196, y: 70, w: 188, h: 108 }, DISK = [290, 112];

// The city and its mountains. night: 0 at sunset, 1 after dark.
function town(c, night) {
  const k = (a, b) => tone(a, b, night);
  sky(c, { cols: night ? ['#0c0c28', '#181c44', '#2c2c60', '#4c3c6c'] : ['#3c3870', '#80508c', '#d06c78', '#f8a068', '#ffd488'], y1: 130, stars: night ? 90 : 6, seed: 6,
    sun: night ? { at: [66, 34], r: 9, col: '#d8e0ff', core: '#f8f8ff', reach: 6 } : { at: [84, 92], r: 13, col: '#ffe098', reach: 9 },
    clouds: night ? [[200, 30, 0.9, 4, ['#1c2048', '#30346c', '#5c64a0'], [-0.8, 0.2]]] : [[40, 24, 1.1, 8, ['#6c4478', '#b0607c', '#ffb084'], [0.4, 0.8]], [250, 34, 1.4, 12, ['#6c4478', '#b86878', '#ffbc88'], [-0.7, 0.6]], [430, 22, 1, 2, ['#6c4478', '#a85c80', '#ffa888'], [-0.8, 0.5]]] });
  range(c, [[0, 84], [50, 66], [96, 92], [150, 56], [214, 90], [280, 70], [340, 88], [396, 50], [446, 76], [480, 68]], 134, [k('#6c4c80', '#141838'), k('#8c5c84', '#1c2048'), k('#d88488', '#34386c')], { seed: 4, snow: 12, side: -1, cap: k('#ffe0d0', '#8c94c8'), capShade: k('#b88cac', '#4c5488') });
  range(c, [[0, 112], [70, 96], [140, 118], [220, 102], [300, 122], [380, 98], [480, 112]], 148, [k('#4c3458', '#0c1028'), k('#60405c', '#121634'), k('#a0645c', '#20244c')], { seed: 9, side: -1 });
  // the hillside the city climbs
  wash(c, [k('#6c4450', '#181430'), k('#94605c', '#242044'), k('#5c3448', '#100c24')], 130, 180);
  for (let i = 0; i < 420; i++) rect(c, i % 2 ? k('#b47c64', '#34305c') : k('#4c2840', '#0c0820'), hash(i, 1) * W, 132 + hash(i, 2) * 46, 3 + hash(i, 3) * 5, 1);
  // the city climbing the hill: stone houses under thatch
  for (const [y, n, s, seed] of [[136, 16, 0.55, 3], [146, 13, 0.75, 5], [160, 9, 1, 8]]) {
    const r = rnd(seed);
    for (let i = 0; i < n; i++) {
      const x = i * (W / n) - 8 + r() * 14, w = (22 + r() * 16) * s, h = (12 + r() * 8) * s, up = y + r() * 6;
      incaWall(c, x, up - h, w, h + 4, { base: k('#8c6468', '#2c2448'), light: k('#ffc090', '#6c74b0'), dark: k('#2c1838', '#080818'), rowH: 5 * s + 1, seed: seed + i, side: -1 });
      thatch(c, x, up - h, w, 13 * s, [k('#54303c', '#141030'), k('#946040', '#2c2440'), k('#e0a060', '#545888')], seed + i);
      rect(c, '#1c0c20', x + w * 0.42, up - 8 * s, 4 * s, 10 * s);
      if (night && r() > 0.55) { rect(c, '#ff9c48', x + w * 0.42 + 1, up - 6 * s, 2, 4 * s); glow(c, '#ff8030', x + w * 0.5, up - 4, 10, 8, 0.4); }
    }
  }
}

// The Temple of the Sun, and the ground before it.
function temple(c, night) {
  const k = (a, b) => tone(a, b, night), { x, y, w, h } = TEMPLE;
  const stone = { base: k('#a87868', '#342c50'), light: k('#ffc084', '#8088c0'), dark: k('#2c1430', '#08081c'), side: -1 };
  incaWall(c, x - 4, y, w + 8, h, { ...stone, batter: 6, rowH: 16, seed: 11 });
  incaWall(c, x + w - 4, y + 30, 110, h - 30, { ...stone, batter: 3, rowH: 13, seed: 17 });
  thatch(c, x, y, w, 36, [k('#5c3038', '#141030'), k('#a06c40', '#2c2440'), k('#f0b464', '#5c6090')], 21);
  thatch(c, x + w + 2, y + 30, 100, 26, [k('#5c3038', '#141030'), k('#8c5c40', '#261e3c'), k('#d89860', '#4c5080')], 25);
  for (const nx of [x + 24, x + w - 24]) trapezoid(c, nx, y + 62, 18, 26, k('#3c1c30', '#0c0c20'), k('#c08c74', '#444068'));
  trapezoid(c, x + w + 48, y + h, 26, 46, '#1c0c1c', k('#b8846c', '#3c3860'));
  rect(c, k('#f0b840', '#a88030'), x - 1, y + 13, w + 2, 3); rect(c, k('#fff0a0', '#d8b860'), x - 1, y + 13, w + 2, 1);     // the gold band of the temple
  paving(c, CUZ, 176, night ? ['#3c3458', '#28223c', '#181428', '#100c1c'] : ['#c88c6c', '#8c5c60', '#603c50', '#3c2440'], { line: k('#4c2c44', '#0c081c'), light: k('#ffc890', '#6c74a8'), seed: 8 });
}

const soldier = (c, x, y, h, o, v) => { person(c, x, y, h, { coat: '#6c6c84', legs: '#7c3c44', skin: '#d09474', sash: '#a83c3c', hair: '#2c1c1c', darkCol: '#2c1838', ...o }); morion(c, x, y, h, o.dir ?? 1); };

// The big face of the young Serra.
function youngSerra(blink) {
  const T = tones('#cc8c68', '#88504c', '#ffc890');
  return bust((c, s) => {
    shoulders(s, '#7c3440', { seed: 4 });
    s(g => { poly(g, '#a8b0c4', curve([[48, 140], [66, 116], [96, 126], [124, 112], [142, 140], [134, 220], [56, 220]], true)); poly(g, '#646c88', curve([[48, 140], [66, 116], [80, 122], [74, 220], [56, 220]], true)); stroke(g, '#f4ecdc', curve([[126, 122], [136, 146], [126, 214]]), 4, 2); stroke(g, '#646c88', [[98, 128], [96, 218]], 2); for (let y = 140; y < 210; y += 14) { rect(g, '#e8c070', 101, y, 3, 3); } });
    bigHead(c, s, { t: T, blink, look: [2.4, -1], iris: '#4a2c18', brow: '#2c1818', browW: 4, jaw: 'strong', stern: 1, blush: 0.2, lip: '#a0504c', mood: 'grave' });
    s(g => { poly(g, '#3c2024', curve([[60, 52], [76, 46], [80, 62], [72, 76], [70, 96], [60, 92], [56, 70]], true)); strands(g, ['#6c3c34', '#241018'], [[[72, 50], [64, 68], [66, 92]], [[78, 50], [72, 64], [70, 82]]]); });
    s(g => { for (let i = 0; i < 90; i++) rect(g, '#6c3c38', 92 + hash(i, 1) * 26, 101 + hash(i, 2) * 12, 1, 1); }, null);        // a first thin beard
    s(g => {                                                                                                                          // his helmet
      poly(g, '#9098b0', curve([[60, 52], [64, 26], [90, 14], [116, 24], [126, 52]], true));
      poly(g, '#606880', curve([[72, 22], [90, 1], [112, 20], [92, 16]], true));
      stroke(g, '#606880', curve([[78, 24], [70, 36], [68, 50]]), 8, 4); stroke(g, '#f4ecdc', curve([[108, 24], [118, 36], [121, 46]]), 3, 1);
      stroke(g, '#444c68', curve([[40, 36], [52, 54], [90, 50], [128, 54], [148, 34]]), 7, 7); stroke(g, '#c0c8d8', curve([[40, 34], [52, 50], [90, 46], [128, 50], [148, 32]]), 2);
      for (let x = 62; x < 126; x += 9) rect(g, '#e8c070', x, 45 + Math.abs(x - 92) / 14, 2, 2);
    });
  });
}

export function sack(A) {
  A.image(A.bake('c12_sack_town', W, H, c => town(c, 0)));
  A.live((c, f) => {
    const dim = { kind: 'city', cols: ['#382030', '#64384c', '#985860', '#e09070'], glow: ['#7c2c20', '#d05820', '#ffa840'], life: 150, rough: 0.6, heat: 0.5, reach: 0.3 };
    plume(c, f, 34, 148, { ...dim, h: 110, r0: 5, r1: 17, wind: 46, n: 16, seed: 4, light: [1, 0.2] });
    plume(c, f + 50, 434, 130, { ...dim, h: 96, r0: 4, r1: 14, wind: 34, n: 14, seed: 9, light: [-1, 0.3] });
  });
  A.image(A.bake('c12_sack_temple', W, H, c => temple(c, 0)));
  const night = A.image(A.bake('c12_sack_night', W, H, c => { town(c, 0.85); temple(c, 0.85); })).setAlpha(0);

  // the disk, two men prying it down, and Serra's comrades with pikes
  const work = [0, 1].map(v => A.bake('c12_sack_work' + v, W, H, c => {
    for (const [x, d] of [[232, 1], [348, -1]]) {
      stroke(c, '#5c3438', [[x - d * 6, 190], [x + d * 24, 118]], 3); stroke(c, '#d89860', [[x - d * 5, 190], [x + d * 25, 118]], 1);                      // ladders
      stroke(c, '#5c3438', [[x + d * 10, 190], [x + d * 34, 128]], 3); for (let i = 1; i < 6; i++) stroke(c, '#8c5c40', [[x - d * 6 + d * 30 * i / 6, 190 - 72 * i / 6], [x + d * 10 + d * 24 * i / 6, 190 - 62 * i / 6]], 2);
      soldier(c, x + d * 14 + v * d, 156, 46, { dir: d, light: -1, arm: 'up', ph: v * 3 });
    }
    soldier(c, 408, 207, 62, { dir: -1, light: -1, arm: 'carry', ph: v, hold: (g, x, y) => { stroke(g, '#6c4438', [[x - 2, y + 24], [x + 2, y - 60]], 2); poly(g, '#d8dce8', [[x - 1, y - 60], [x + 2, y - 74], [x + 5, y - 60]]); } });
    soldier(c, 446, 212, 68, { dir: -1, light: -1, coat: '#5c5468', legs: '#8c6438', arm: 'down', ph: v * 2 });
    soldier(c, 176, 204, 56, { dir: 1, light: -1, coat: '#74644c', legs: '#4c3448', arm: v ? 'cheer' : 'up', ph: v * 2 });
  }));
  const men = A.image(work[0]);
  let disk = 0, dark = 0, since = null, now = 0;
  A.live((c, f) => {
    const x = DISK[0] - disk * 6, y = DISK[1] + disk * disk * 46;
    if (dark < 0.5) {
      if (disk > 0.02) { oval(c, '#3c1c2c', DISK[0], DISK[1], 22, 22); oval(c, '#54283c', DISK[0] + 1, DISK[1] + 1, 19, 19); }          // the bare socket left on the wall
      glow(c, '#ffc848', x, y, 66, 52, 0.55 + Math.sin(f / 3) * 0.1);
      sunDisk(c, x, y, 23, disk * 0.35);
      for (let i = 0; i < 9; i++) { const a = i * 2.4 + f * 0.07, R = 26 + (i * 17 + f * 2) % 22, sx = x + Math.cos(a) * R, sy = y + Math.sin(a) * R * 0.8, s = (i + (f >> 1)) % 4; if (s < 2) { rect(c, '#fff8d0', sx - 2 - s, sy, 5 + s * 2, 1); rect(c, '#fff8d0', sx, sy - 2 - s, 1, 5 + s * 2); } }
    }
  });

  // that night: the dice game round a fire, the disk already changing hands
  const game = [0, 1].map(v => A.bake('c12_sack_game' + v, W, H, c => {
    sunDisk(c, 346, 170, 22, 0.25); stroke(c, '#7c4418', [[322, 195], [372, 195]], 1);
    const lit = { light: 1, glowCol: '#ffb050', darkCol: '#141030', bend: 0.3 };
    soldier(c, 214, 197, 58, { ...lit, dir: 1, arm: 'carry', ph: v * 2 }, v);
    soldier(c, 318, 199, 58, { ...lit, dir: -1, light: -1, coat: '#745c4c', arm: v ? 'cheer' : 'carry', ph: 1 });
    soldier(c, 392, 207, 62, { ...lit, dir: -1, light: -1, coat: '#54546c', legs: '#8c6438', arm: v ? 'up' : 'cheer', ph: 2 });
    poly(c, '#5c3c40', [[248, 196], [290, 196], [296, 206], [242, 206]]); rect(c, '#d89860', 248, 196, 42, 1);
    for (const [x, y] of [[256 + v * 5, 198 - v * 3], [270 - v * 3, 200], [279, 197 + v]]) { rect(c, '#f4ecd8', x, y, 4, 4); rect(c, '#1c0c1c', x + 1 + v, y + 1, 1, 1); }
  }));
  const dice = A.image(game[0]).setAlpha(0);
  A.live((c, f) => {
    if (dark > 0.05) { c.globalAlpha = dark; glow(c, '#ff8830', 268, 196, 92, 46, 0.7); fire(c, f, 268, 193, { w: 24, h: 26, seed: 4, sparks: 10 }); c.globalAlpha = 1; thread(c, f, 268, 170, { h: 70, w: 5, wind: 16, sway: 5, light: [0, 1], seed: 3, alpha: 0.5 * dark, cols: ['#2c2448', '#4c3c60', '#a8706c'] }); }
    else mist(c, f, { y: 192, h: 9, speed: 0.4, seed: 4, gap: 0.5, alpha: 0.35, cols: ['#4c2c3c', '#8c5460', '#e0906c'], light: [-0.6, -0.6] });
    for (let i = 0; i < 26; i++) { const q = ((f * (0.6 + i % 3 * 0.2) + i * 23) % 120) / 120; rect(c, i % 4 ? '#ffb050' : '#fff0c0', (i * 71 + q * 40 + Math.sin(q * 8 + i) * 6) % W, 190 - q * 170, 1, 1); }
  });
  const face = [0, 1].map(v => A.bake('c12_sack_serra' + v, W, H, c => put(c, youngSerra(v), -18, 54)));
  const him = A.image(face[0]);
  return {
    tick(t, say) {
      now = t;
      if (say.line >= 1 && since === null) since = t;
      const s = since === null ? 0 : t - since;
      disk = ease((s - 300) / 2200); dark = ease((s - 3200) / 1400);
      night.setAlpha(dark); dice.setAlpha(dark); men.setAlpha(1 - dark);
      men.setTexture(work[Math.floor(t / 320) % 2]); dice.setTexture(game[Math.floor(t / 520) % 2]);
      him.setTexture(face[(t % 3400) < 150 ? 1 : 0]);
      zoomTo(A, 1.1 - 0.07 * ease(now / 9000), 290, 140);
    }
  };
}

// ---------------------------------------------------------------- shot 2: 1589

const PANE = { x: 208, y: 36, w: 64, h: 72 }, CANDLE = [328, 118];

// What the window shows: night over Cuzco.
const outside = c => {
  sky(c, { cols: ['#101438', '#242c60', '#484884'], y1: 100, stars: 40, seed: 3, sun: { at: [258, 52], r: 6, col: '#d8e0ff', core: '#f8f8ff', reach: 5 } });
  range(c, [[190, 92], [220, 70], [244, 86], [268, 74], [300, 90]], 110, ['#1c2048', '#282c58', '#444c84'], { seed: 6, snow: 6 });
  for (let i = 0; i < 6; i++) { const x = 204 + i * 13; incaWall(c, x, 92 + (i % 3) * 3, 12, 20, { base: '#383058', light: '#7880b8', dark: '#0c0c20', rowH: 4, seed: i }); thatch(c, x, 92 + (i % 3) * 3, 12, 7, ['#181430', '#302848', '#585c8c'], i); if (i % 2) rect(c, '#ffa850', x + 5, 99 + (i % 3) * 3, 2, 3); }
};

const room = c => {
  const lit = (col, x, y) => tone(tone(col, '#180c28', Math.min(0.72, Math.hypot(x - CANDLE[0], (y - CANDLE[1]) * 1.3) / 330)), '#ffa050', Math.max(0, 0.28 - Math.hypot(x - CANDLE[0], y - CANDLE[1]) / 420));
  const { x: wx, y: wy, w: ww, h: wh } = PANE;
  // lime-washed wall above, the old Inca stones it was built on below
  for (let y = 0; y < 126; y += 3) for (let x = 0; x < W; x += 3) { if (x >= wx && x < wx + ww && y >= wy && y < wy + wh) continue; const n = hash(x, y, 2); rect(c, lit(tone('#c8a890', n > 0.8 ? '#e8d0b0' : '#8c6c68', Math.abs(n - 0.6) * 0.5), x, y), x, y, 3, 3); }
  for (const [x0, x1, base] of [[0, 140, '#6c4c54'], [140, 300, '#94685c'], [300, W, '#a07460']]) incaWall(c, x0, 124, x1 - x0, 56, { base, light: '#ffb878', dark: '#1c0c24', rowH: 17, seed: x0 + 3, side: x0 < CANDLE[0] - 40 ? 1 : -1 });
  rect(c, '#4c2c34', 0, 121, W, 5); rect(c, '#e8a468', 0, 121, W, 1);
  for (let x = 6; x < W; x += 54) { rect(c, '#3c2030', x, 0, 14, 16); rect(c, '#c88c58', x + 11, 0, 3, 16); oval(c, '#5c3438', x + 7, 16, 7, 3); }
  rect(c, '#3c2030', 0, 0, W, 7); rect(c, '#8c5c48', 0, 6, W, 2);
  // window frame and shutter
  rect(c, '#4c2834', wx - 7, wy - 7, ww + 14, 7); rect(c, '#e8a468', wx - 7, wy - 7, ww + 14, 1); rect(c, '#5c3438', wx - 5, wy, 5, wh); rect(c, '#c88458', wx + ww, wy, 5, wh); rect(c, '#6c3c38', wx - 9, wy + wh, ww + 18, 7); rect(c, '#f0b070', wx - 9, wy + wh, ww + 18, 2);
  rect(c, '#3c2030', wx + ww / 2 - 1, wy, 3, wh); rect(c, '#3c2030', wx, wy + wh / 2, ww, 2);
  poly(c, '#6c3c38', [[wx + ww + 6, wy], [wx + ww + 26, wy - 6], [wx + ww + 26, wy + wh + 8], [wx + ww + 6, wy + wh]]); for (let i = 1; i < 4; i++) stroke(c, '#3c2030', [[wx + ww + 6 + i * 5, wy - i], [wx + ww + 6 + i * 5, wy + wh + i]], 1);
  // a wooden cross on the wall
  rect(c, '#4c2430', 160, 36, 6, 40); rect(c, '#4c2430', 148, 46, 30, 6); rect(c, '#e8a468', 165, 36, 1, 40); rect(c, '#e8a468', 148, 46, 30, 1);
  // plank floor
  rect(c, '#5c3438', 0, 178, W, H - 178);
  for (let i = -12; i <= 12; i++) stroke(c, '#2c1424', [[240 + i * 26, 178], [240 + i * 60, H]], 1);
  for (let i = 0; i < 700; i++) { const y = 179 + hash(i, 4) * 90, x = hash(i, 5) * W; rect(c, lit(hash(i, 6) > 0.5 ? '#8c5848' : '#3c1c2c', x, y - 40), x, y, 3 + hash(i, 7) * 8, 1); }
  poly(c, '#7c2c38', [[190, 196], [360, 196], [384, 222], [168, 222]]); for (let i = 0; i < 5; i++) stroke(c, i % 2 ? '#d89848' : '#3c5c70', [[190 - i * 4, 200 + i * 5], [360 + i * 5, 200 + i * 5]], 1);
};

// The table with the will, the candle, ink and a small cross.
const desk = c => {
  poly(c, '#7c4838', [[290, 146], [372, 146], [380, 154], [284, 154]]); rect(c, '#f0b070', 290, 146, 82, 1); rect(c, '#54282c', 284, 154, 96, 6);
  for (const x of [292, 366]) { rect(c, '#4c2430', x, 160, 7, 34); rect(c, '#b87850', x + 5, 160, 2, 34); }
  poly(c, '#f4e4c0', [[332, 147], [364, 147], [368, 153], [329, 153]]); for (let i = 0; i < 4; i++) rect(c, '#7c5448', 335 + i * 2, 148 + i, 24 - i * 3, 1);
  rect(c, '#242038', 320, 141, 7, 8); rect(c, '#8890c0', 325, 142, 1, 5);
  rect(c, '#c89040', 323, 134, 3, 0); rect(c, '#c89040', CANDLE[0] - 4, 143, 9, 4); rect(c, '#f4ecd8', CANDLE[0] - 2, CANDLE[1] + 8, 5, 18); rect(c, '#c8b8a0', CANDLE[0] - 2, CANDLE[1] + 8, 2, 18);
};

// The bed: posts, a plain headboard, a woven blanket.
const bed = c => {
  rect(c, '#4c2430', 4, 92, 12, 118); rect(c, '#b87850', 13, 92, 3, 118); oval(c, '#8c5040', 10, 90, 8, 7);
  poly(c, '#5c2c34', curve([[14, 108], [60, 96], [112, 110], [112, 180], [14, 180]], true));
  poly(c, '#e8dcc8', curve([[14, 132], [40, 116], [92, 122], [108, 146], [96, 168], [14, 168]], true)); poly(c, '#b8a8a4', curve([[14, 150], [60, 154], [104, 150], [96, 170], [14, 170]], true));
};
const blanket = c => {
  poly(c, '#8c3440', curve([[8, 178], [70, 170], [130, 178], [182, 190], [232, 188], [250, 200], [250, 224], [8, 224]], true));
  for (const [y, col] of [[186, '#d89848'], [192, '#3c6470'], [200, '#e8d4b0'], [212, '#d89848']]) stroke(c, col, curve([[10, y], [80, y - 8], [150, y + 4], [200, y + 6], [248, y + 8]]), 3);
  for (let i = 0; i < 500; i++) { const x = 10 + hash(i, 1, 9) * 236, y = 184 + hash(i, 2, 9) * 40; rect(c, hash(i, 3, 9) > 0.5 ? '#b04c48' : '#5c2038', x, y, 2, 1); }
  stroke(c, '#ffb878', curve([[132, 178], [184, 189], [232, 187], [249, 200]]), 2);
  rect(c, '#4c2430', 250, 164, 10, 60); rect(c, '#e8a468', 257, 164, 3, 60); oval(c, '#8c5040', 255, 162, 7, 6);
};

function oldSerra(blink, talk) {
  const T = tones('#c8907c', '#885860', '#f8c8a0');
  return bust((c, s) => {
    shoulders(s, '#d8d0c8', { seed: 12 });
    s(g => { stroke(g, '#a89c9c', curve([[84, 118], [100, 140], [116, 116]]), 3); rect(g, '#d8a058', 99, 144, 3, 14); rect(g, '#d8a058', 94, 148, 13, 3); });
    bigHead(c, s, { t: T, blink: blink, look: [2, -1], iris: '#4c3830', brow: '#d8d0d4', browW: 4, old: 1, blush: 0.06, lip: '#a86860', eye: 5.2 });
    fullBeard(c, s, { col: '#c8c0c8', hi: '#f4f0f0', lo: '#8c8498', long: 16, talk });
    s(g => { poly(g, '#d0c8d0', curve([[58, 58], [70, 44], [88, 42], [74, 52], [72, 66], [70, 88], [58, 92], [52, 74]], true)); strands(g, ['#f4f0f0', '#8c8498'], [[[84, 44], [66, 54], [60, 88]], [[76, 46], [68, 64], [66, 84]], [[92, 42], [74, 48], [66, 60]]], 1, 1); });
  });
}

// The heroes drop in on the bare floor to the right: the bed fills the left half,
// so kit.js's evenly spread party would stand on the blanket.
function heroesByBed(A, land) {
  const rest = 220 - HERO_FOOT;
  const party = [['knight', 286, 1], ['archer', 324, 1], ['mage', 368, -1], ['healer', 410, -1]].map(([name, x, side]) => {
    const shade = A.add(A.scene.add.ellipse(x, 223, 40, 7, 0x08041a, 0.55).setAlpha(0));
    return { name, side, shade, img: A.image(hero(A, name, side, 0, '#d8b8ff'), x - 48, -130) };
  });
  return t => party.forEach((h, i) => {
    h.img.setTexture(hero(A, h.name, h.side, (Math.floor(t / 110) + i * 2) % HERO_FRAMES, '#d8b8ff'));
    const k = Math.max(0, Math.min(1, (t - (land + i * 190)) / 420));
    h.img.setY(-130 + (rest + 130) * k * k); h.shade.setAlpha(k);
  });
}

export function will(A) {
  A.image(A.bake('c12_will_out', W, H, outside));
  let open = 0, since = null;
  A.live((c, f) => {
    if (open > 0.01) { c.save(); c.beginPath(); c.rect(PANE.x, PANE.y, PANE.w, PANE.h); c.clip(); c.globalAlpha = 0.85; rect(c, '#2c1050', PANE.x, PANE.y, PANE.w, PANE.h * open); c.globalAlpha = 1; riftTear(c, f, 240, 72, open * 0.85); sunDisk(c, 240, 72, 13 * open, f * 0.09); c.restore(); }
  });
  A.image(A.bake('c12_will_room', W, H, c => { room(c); bed(c); }));
  // priest and notary
  const by = [0, 1].map(v => A.bake('c12_will_by' + v, W, H, c => {
    person(c, 210, 205, 104, { dir: -1, light: 1, coat: '#54383c', legs: '#44303c', gown: true, sash: '#d8c8a0', skin: '#c8907c', hair: '#4c3030', arm: 'carry', ph: v * 1.6, bend: 0.12, hold: (g, x, y, s) => { rect(g, '#d8a058', x - 1.5, y - 16 * s, 3, 20 * s); rect(g, '#d8a058', x - 6 * s, y - 12 * s, 12 * s, 3); rect(g, '#fff0b0', x + 1, y - 16 * s, 1, 10); } });
    person(c, 396, 205, 100, { dir: -1, light: -1, coat: '#343044', legs: '#241c30', skin: '#d8a080', hair: '#2c1820', hat: 'cap', hatCol: '#28202c', sash: '#e8e0d0', arm: 'carry', ph: v * 3, bend: 0.22, hold: (g, x, y, s) => { const q = v * 2; stroke(g, '#f8f4e8', [[x - 2 + q, y + 2], [x + 8 + q, y - 17]], 2); stroke(g, '#c8b8b0', [[x + 3 + q, y - 6], [x + 10 + q, y - 14]], 1); } });
    desk(c);
  }));
  const pair = A.image(by[0]);
  const lying = [[0, 0], [1, 0], [0, 1]].map(([b, m], i) => A.bake('c12_will_old' + i, W, H, c => put(c, oldSerra(b, m), -16, 76, { s: 0.9, turn: -0.16 })));
  const old = A.image(lying[0]);
  A.image(A.bake('c12_will_blanket', W, H, blanket));
  A.live((c, f) => {
    const [x, y] = CANDLE, k = f % 3;
    glow(c, '#ffa040', x, y, 66 + k * 3, 56 + k * 2, 0.5);
    poly(c, '#ff9030', curve([[x - 3, y + 6], [x - 2 + k - 1, y], [x + k - 1, y - 7 - k], [x + 3, y + 2], [x + 2, y + 6]], true)); oval(c, '#fff0b0', x, y + 3, 1.6, 3);
    thread(c, f, x, y - 8, { h: 50, w: 2, wind: 8, sway: 4, light: [0, 1], seed: 4, alpha: 0.45, cols: ['#4c3454', '#7c5c70', '#c8a0a0'] });
    for (let i = 0; i < 16; i++) { const q = ((f * 0.2 + i * 13) % 80) / 80; c.globalAlpha = 0.5; rect(c, '#ffd8a0', 240 + (i * 37) % 180 + Math.sin(q * 6 + i) * 5, 60 + q * 100, 1, 1); c.globalAlpha = 1; }
  });
  const violet = A.add(A.scene.add.rectangle(0, 0, W, H, 0x7040d0, 0).setOrigin(0));
  const party = heroesByBed(A, 900);
  return {
    tick(t, say) {
      if (say.line >= 1 && since === null) since = t;
      const s = since === null ? 0 : t - since;
      open = ease(s / 1600); violet.setAlpha(open * 0.14);
      party(since === null ? 0 : s);
      pair.setTexture(by[Math.floor(t / 380) % 2]);
      old.setTexture(lying[(t % 3600) < 160 ? 1 : say.talking && say.line === 0 && Math.floor(t / 200) % 3 === 0 ? 2 : 0]);
      zoomTo(A, 1.02 + 0.08 * ease(t / 9000), 200, 130);
    }
  };
}

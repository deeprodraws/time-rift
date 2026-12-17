// Chapter 26's ending. "split": one city cut by a concrete wall, bright shops on one
// side, steel works and a queue on the other, and the bomb's shadow in the clouds.
// "sputnik": a small beeping star crosses the night and the rift closes. Facts:
// Stearns 8th ed., chapter 26 (Western consumer boom, cars and television, the East's
// heavy industry and missing goods, the Berlin Wall of 1961, nuclear weapons) and
// the satellites of the space race. Original art, painted in code.

import { rect, poly, oval, curve, stroke, rnd, mix } from '../core/anime.js';
import { W, H, ease, zoomTo, riftTear, heroParty } from './kit.js';
import { plume, thread, mist } from './smoke.js';
import { tone, hash, camera, glow, sky, sideWall, frontWall, houseFront, paving, person } from './scenery.js';

// ---------------------------------------------------------------- ending 1: two Europes

const CAM = camera(236, 126), WALL = 30, LOW = [70, 112];
const east = (fog) => (t) => tone(t, '#38344c', 0.28 + fog);
const west = (t, u, up, z) => tone(tone(t, '#2c1c48', 0.2), '#ffa858', Math.max(0, 0.4 - up / 500));

export function split(A) {
  A.image(A.bake('c26_split_sky', W, H, c => {
    sky(c, { cols: ['#26305c', '#4c5084', '#9c6c8c', '#e8946c', '#fcc880'], y1: 150, stars: 16, seed: 6, sun: { at: LOW, r: 13, col: '#ffdc98', reach: 10 },
      clouds: [[40, 30, 1.3, 7, ['#3c3c6c', '#6c5c88', '#f4a884'], [0.3, 0.9]], [170, 56, 1.1, 19, ['#5c4874', '#9c6c88', '#ffc08c'], [-0.5, 0.8]], [450, 44, 1.5, 23, ['#3c3c6c', '#585480', '#c88488'], [-0.9, 0.4]]] });
    // far roofs of the whole city
    for (let x = -6; x < W; x += 15) { const h = 10 + hash(x, 5) * 26, e = x > 250; rect(c, e ? '#5c4c6c' : '#74506c', x, 134 - h, 14, h + 6); rect(c, '#e8a088', e ? x + 13 : x, 134 - h, 1, h); for (let y = 138 - h; y < 132; y += 6) for (let i = 0; i < 2; i++) if (hash(x + i, y, 2) > (e ? 0.9 : 0.55)) rect(c, '#ffd488', x + 3 + i * 6, y, 2, 3); }
  }));
  // the cloud that rises in the sky on the second line: the shadow of the bomb
  const bomb = A.image(A.bake('c26_split_bomb', 220, 150, c => {
    const D = '#2a1c3c', M = '#4c3050', L = '#a8586c';
    for (let y = 70; y < 146; y += 5) { const w = 16 + Math.abs(y - 112) * 0.3; oval(c, D, 110, y, w, 8); oval(c, M, 110 - w * 0.3, y - 1, w * 0.55, 6); rect(c, L, 110 - w + 2, y - 3, 3, 4); }
    for (const [x, y, r] of [[52, 56, 24], [168, 56, 24], [78, 38, 30], [144, 36, 30], [110, 28, 34], [88, 62, 26], [134, 62, 26], [110, 56, 32]]) { oval(c, D, x, y, r, r * 0.8); oval(c, M, x - r * 0.18, y - r * 0.12, r * 0.72, r * 0.55); oval(c, L, x - r * 0.45, y - r * 0.28, r * 0.3, r * 0.22); }
    oval(c, D, 110, 90, 50, 9); oval(c, M, 100, 88, 34, 5);
  }), 130, -10);
  A.image(A.bake('c26_split_city', W, H, c => {
    paving(c, CAM, 136, ['#a07484', '#6c5470', '#4c4060', '#342c4c', '#221c38'], { line: '#2c2444', light: '#ffd0a0', seed: 27 });
    // EAST, beyond the wall: the steel works, grey blocks and a shop with a queue
    for (const [x, w, h] of [[286, 26, 40], [316, 44, 28], [364, 30, 52]]) { rect(c, '#44384c', x, 138 - h, w, h); rect(c, '#e09080', x, 138 - h, 2, h); for (let i = 3; i < w - 4; i += 7) rect(c, '#ff9848', x + i, 130, 3, 5); }
    for (const [x, top] of [[296, 58], [330, 70], [346, 50]]) { poly(c, '#3c3048', [[x - 4, 126], [x - 3, top], [x + 3, top], [x + 4, 126]]); rect(c, '#e8a088', x - 3, top, 1, 126 - top); for (const y of [top + 3, top + 12]) rect(c, '#b84850', x - 3, y, 6, 3); }
    stroke(c, '#3c3048', [[312, 112], [360, 92]], 3);
    const block = (x, w, h, s, seed) => frontWall(c, { x, foot: 184, w, h, s, paint: houseFront({ col: '#7c7884', trim: '#9c98a0', foot: 0, h: h / s, bay: 30, floor: 34, seed, doors: 0, glassCol: '#1c1c30', win: (i, j) => hash(i, j, seed) > 0.9 ? 'lit' : 'dark', lamp: east(0) }) });
    block(396, 92, 120, 0.62, 71);
    // the shop: a long plain counter window with a loaf painted over the door
    rect(c, '#54485c', 318, 136, 78, 48); rect(c, '#e8a890', 318, 136, 2, 48); rect(c, '#241c34', 324, 154, 44, 22); rect(c, '#d8b878', 326, 156, 40, 2); for (let x = 328; x < 364; x += 12) rect(c, '#8c705c', x, 168, 8, 4); rect(c, '#3c2c40', 374, 150, 16, 34); rect(c, '#e0c8a8', 332, 140, 30, 11); oval(c, '#b87848', 347, 146, 10, 4); for (let i = -1; i < 2; i++) stroke(c, '#7c4830', [[345 + i * 5, 143], [348 + i * 5, 148]], 1);
    // a watchtower looking down on the strip
    for (const [a, b] of [[262, 265], [282, 279]]) stroke(c, '#241c30', [[a, 172], [b, 122]], 2);
    stroke(c, '#241c30', [[263, 164], [281, 134]], 1); stroke(c, '#241c30', [[281, 164], [263, 134]], 1);
    rect(c, '#4c4458', 258, 108, 28, 16); rect(c, '#1c1830', 261, 112, 22, 6); poly(c, '#2c2440', [[255, 108], [272, 99], [289, 108]]); rect(c, '#e8a890', 258, 108, 1, 16);
    // WEST: a street of shops
    sideWall(c, CAM, { k: -214, z0: 0.86, z1: 5, top: -124, foot: 76, deep: 240, haze: '#b0707c', far: 0.1, paint: houseFront({ col: '#a8605c', trim: '#e0c0a4', foot: 76, h: 200, bay: 46, floor: 50, seed: 33, doors: 5, win: (i, j) => j === 0 ? 'lit' : hash(i, j, 33) > 0.6 ? 'lit' : 'dark', lamp: west }) });
    // THE WALL: poured slabs with a round pipe along the top, painted on our side only
    for (let x = Math.ceil(CAM.x(WALL, 6)); x < W + 40 && x < CAM.x(WALL, 0.34); x++) {
      const z = WALL / (x - CAM.vx), top = CAM.y(30, z), foot = CAM.y(86, z), u = z * 130;
      if (x >= 334) break;
      rect(c, tone(u % 34 < 2.5 ? '#6c5c74' : '#c0a8ac', '#4c3c68', Math.min(0.5, (z - 0.4) * 0.09)), x, top, 1, foot - top);
      rect(c, '#e8d0c0', x, top - 2 / z - 1, 1, 2 / z + 2); rect(c, '#6c5870', x, top + 1, 1, Math.max(1, 2 / z));
      for (let y = top + 3; y < foot; y += 1) if (hash(x, y | 0, 4) > 0.96) rect(c, '#8c7488', x, y, 1, 1);
    }
  }));
  // smoke of the steel works, neon and lamps of the shops
  A.live((c, f) => {
    plume(c, f, 296, 58, { kind: 'chimney', h: 60, wind: 46, n: 14, seed: 2, light: [-1, 0.2], cols: ['#2c2440', '#4c3c58', '#8c6478', '#d89484'] });
    plume(c, f + 40, 346, 50, { kind: 'chimney', h: 50, wind: 52, n: 14, seed: 8, light: [-1, 0.2], cols: ['#2c2440', '#4c3c58', '#8c6478', '#d89484'] });
    glow(c, '#ff7830', 330, 126, 46, 14, 0.5 + 0.2 * Math.sin(f / 3));
    for (const [x, y, w, col] of [[26, 92, 40, '#ff5c7c'], [92, 112, 24, '#5ce8f0'], [136, 120, 15, '#ffd058']]) { const on = (f + x) % 41 > 2; glow(c, col, x, y, w, 10, on ? 0.55 : 0.2); rect(c, on ? col : '#3c2c4c', x - w / 2, y - 4, w, 7); for (let i = x - w / 2 + 3; i < x + w / 2 - 3; i += 5) rect(c, on ? '#fff8f0' : '#584860', i, y - 2, 3, 3); }
  });
  // a window full of televisions, all showing the same picture
  A.image(A.bake('c26_split_tvshop', W, H, c => {
    poly(c, '#3c2c44', [[2, 148], [76, 148], [76, 206], [2, 214]]); poly(c, '#ffe0a8', [[6, 153], [72, 153], [72, 200], [6, 208]]);
    rect(c, '#c84c54', 0, 140, 80, 9); for (let x = 4; x < 76; x += 12) rect(c, '#f4e4d4', x, 140, 6, 9);
    for (const [x, y] of [[10, 160], [40, 158], [10, 182], [40, 180]]) { rect(c, '#8c5c40', x, y, 26, 19); rect(c, '#c8946c', x, y, 26, 2); rect(c, '#202440', x + 3, y + 4, 16, 12); for (const d of [7, 12]) oval(c, '#e8d8c0', x + 23, y + d, 1.5, 1.5); }
  }));
  A.live((c, f) => { for (const [x, y] of [[10, 160], [40, 158], [10, 182], [40, 180]]) { rect(c, '#9cc8f0', x + 4, y + 5, 14, 10); rect(c, '#ffffff', x + 4, y + 5 + (f * 2 % 10), 14, 1); const h = (f / 6 | 0) % 3; oval(c, '#34486c', x + 9 + h * 2, y + 9, 2.5, 2.5); rect(c, '#34486c', x + 6 + h * 2, y + 12, 6, 3); } });
  // people and cars
  const car = (c, x, y, s, col) => {
    c.globalAlpha = 0.45; oval(c, '#140c24', x + 6, y + 2 * s, 36 * s, 4 * s); c.globalAlpha = 1;
    poly(c, col, curve([[x - 34 * s, y - 4 * s], [x - 33 * s, y - 16 * s], [x - 16 * s, y - 18 * s], [x - 9 * s, y - 29 * s], [x + 12 * s, y - 29 * s], [x + 22 * s, y - 18 * s], [x + 35 * s, y - 16 * s], [x + 34 * s, y - 3 * s], [x, y - s]], true));
    poly(c, '#4c5890', [[x - 12 * s, y - 19 * s], [x - 6 * s, y - 26 * s], [x, y - 26 * s], [x, y - 19 * s]]); poly(c, '#6c74a8', [[x + 3 * s, y - 26 * s], [x + 10 * s, y - 26 * s], [x + 17 * s, y - 19 * s], [x + 3 * s, y - 19 * s]]);
    stroke(c, '#ffe8c8', [[x - 31 * s, y - 16 * s], [x + 32 * s, y - 14 * s]], 1); poly(c, '#f0e4d8', [[x - 33 * s, y - 11 * s], [x + 34 * s, y - 11 * s], [x + 33 * s, y - 7 * s], [x - 33 * s, y - 7 * s]]);
    for (const d of [-20, 21]) { oval(c, '#140c1c', x + d * s, y - 2 * s, 7 * s, 7 * s); oval(c, '#c8c0c8', x + d * s, y - 2 * s, 3 * s, 3 * s); }
  };
  const life = [0, 1, 2, 3].map(v => A.bake('c26_split_life' + v, W, H, c => {
    const ph = v * Math.PI / 2, o = { glowCol: '#ffc888', darkCol: '#24143c' };
    const parcel = (col) => (g, x, y, s) => { poly(g, col, [[x - 7 * s, y], [x + 7 * s, y], [x + 8 * s, y + 16 * s], [x - 8 * s, y + 16 * s]]); rect(g, '#fff0d8', x - 7 * s, y + 5 * s, 14 * s, 2 * s); };
    car(c, 168, 178, 0.66, '#3c9c9c'); car(c, 118, 216, 1.15, '#c84c58');
    const p = (x, y, h, q) => { c.globalAlpha = 0.4; oval(c, '#140c24', x + 5, y, h * 0.22, 3); c.globalAlpha = 1; person(c, x, y, h, { ...o, ...q }); };
    p(86, 196, 52, { dir: 1, light: -1, coat: '#3c8c74', gown: true, legs: '#54386c', hat: 'none', hair: '#e8b860', arm: 'carry', ph, hold: parcel('#e85c6c'), smile: true });
    p(196, 210, 62, { dir: -1, light: -1, coat: '#e0a040', gown: true, legs: '#8c4c6c', hat: 'felt', hatCol: '#c85c58', arm: 'carry', ph: ph + 2, hold: parcel('#5cb0d0') });
    p(224, 213, 40, { dir: -1, light: -1, coat: '#c85458', legs: '#3c5c9c', hair: '#a86c3c', arm: v % 2 ? 'cheer' : 'down', ph });
    p(36, 221, 66, { dir: 1, light: 1, coat: '#4c5c8c', legs: '#3c3454', hat: 'felt', hatCol: '#5c4454', arm: 'down', ph });
    // the queue, not moving
    for (let i = 0; i < 6; i++) person(c, 376 - i * 13, 197 + (i % 2) * 2, 44 - (i === 3 ? 12 : 0), { ...o, dir: 1, light: -1, coat: ['#545060', '#5c5448', '#484c5c'][i % 3], gown: i % 2 === 0, legs: '#3c384c', hat: i % 2 ? 'cap' : 'scarf', hatCol: ['#6c4c50', '#4c4c5c', '#5c6054'][i % 3], arm: i === 0 ? 'carry' : 'down', ph: ph * (i === 0 ? 1 : 0), bend: 0.1 });
    person(c, 438, 214, 64, { ...o, dir: -1, light: -1, coat: '#6c684c', legs: '#48443c', hat: 'cap', hatCol: '#6c684c', arm: 'down', sash: '#4c2c28' });
  }));
  const folk = A.image(life[0], 0, 0);
  A.live((c, f) => {
    mist(c, f, { y: 218, h: 7, speed: 0.3, seed: 41, gap: 0.5, alpha: 0.3, x0: 240, cols: ['#38304c', '#5c5470', '#b89098'], light: [-0.9, -0.2] });
    for (let i = 0; i < 6; i++) { const x = (f * 1.4 + i * 37) % 560 - 40, y = 66 + i * 6 + Math.sin(f / 5 + i) * 3, up = (f + i) % 4 < 2; stroke(c, '#342448', [[x - 4, y + (up ? -3 : 2)], [x, y], [x + 4, y + (up ? -3 : 2)]], 1); }
  });
  let dark = 0;
  return {
    tick(t, say) {
      dark = say && say.line >= 1 ? Math.min(1, dark + 0.04) : dark;
      bomb.setPosition(172, 6 + 24 * (1 - ease(dark))).setAlpha(0.85 * dark);
      folk.setTexture(life[Math.floor(t / 420) % 4]);
      zoomTo(A, 1 + 0.07 * ease(t / 9000), 240, 140);
    }
  };
}

// ---------------------------------------------------------------- ending 2: a beeping star

const MOON = [412, 46];

export function sputnik(A) {
  A.image(A.bake('c26_sput_sky', W, H, c => {
    sky(c, { cols: ['#060824', '#101446', '#242c68', '#4c4880', '#8c648c'], y1: 176, stars: 220, seed: 57, sun: { at: MOON, r: 13, col: '#e0e8ff', core: '#ffffff', reach: 8 },
      clouds: [[50, 108, 1.2, 3, ['#181c48', '#2c2e60', '#8c84b4'], [0.9, -0.2]], [400, 112, 1.5, 8, ['#181c48', '#2c2e60', '#9c90c0'], [0.2, -0.9]]] });
    for (let i = 0; i < 260; i++) { const k = hash(i, 9), x = 30 + k * 420, y = 112 - k * 96 + (hash(i, 10) - 0.5) * 30; c.globalAlpha = 0.25 + hash(i, 11) * 0.5; rect(c, i % 7 ? '#a8b0e8' : '#ffe8d0', x, y, 1, 1); } c.globalAlpha = 1;   // the milky way
    for (const [x, y, dx, dy] of [[414, 40, 4, 4], [406, 50, 3, 2]]) rect(c, '#b8c4e8', x, y, dx, dy);
  }));
  // the city below the roof, both halves of it dark and lit
  A.image(A.bake('c26_sput_city', W, H, c => {
    for (const [base, hmin, hmax, col, edge, seed, odds] of [[174, 12, 34, '#2c2c5c', '#54548c', 2, 0.72], [188, 16, 46, '#1c1c44', '#48487c', 5, 0.66], [204, 14, 40, '#121230', '#3c3c6c', 9, 0.76]]) {
      for (let x = -8, i = 0; x < W; i++) {
        const w = 16 + hash(i, seed) * 26, h = hmin + hash(i, seed + 1) * (hmax - hmin); rect(c, col, x, base - h, w, h + 40); rect(c, edge, x + w - 1, base - h, 1, h);
        if (hash(i, seed + 2) > 0.5) { poly(c, col, [[x - 1, base - h], [x + w / 2, base - h - 9], [x + w + 1, base - h]]); stroke(c, edge, [[x + w / 2, base - h - 9], [x + w + 1, base - h]], 1); } else { rect(c, edge, x, base - h, w, 1); rect(c, col, x + 4, base - h - 6, 5, 6); }
        for (let y = base - h + 4; y < base - 4; y += 7) for (let u = x + 3; u < x + w - 4; u += 6) if (hash(u | 0, y | 0, seed) > odds) rect(c, hash(u | 0, y | 0, 4) > 0.3 ? '#ffd088' : '#9cc8f0', u, y, 2, 3);
        x += w + 1;
      }
    }
    rect(c, '#14122c', 232, 112, 12, 60); poly(c, '#14122c', [[230, 112], [238, 84], [246, 112]]); rect(c, '#54548c', 243, 112, 1, 60); rect(c, '#14122c', 237, 76, 2, 10);
  }));
  A.live((c, f) => {
    for (let i = 0; i < 22; i++) if ((f + i * 7) % 23 > 3) rect(c, i % 4 ? '#ffe0a0' : '#c8e0ff', (i * 67 + 11) % W, 168 + (i * 29) % 36, 2, 2);
    thread(c, f, 96, 160, { h: 44, w: 4, wind: 20, sway: 5, light: [1, -0.6], seed: 3, alpha: 0.6, cols: ['#181840', '#34346c', '#7c7cb4'] });
    thread(c, f, 366, 156, { h: 40, w: 4, wind: 16, sway: 5, light: [1, -0.8], seed: 7, alpha: 0.6, cols: ['#181840', '#34346c', '#7c7cb4'] });
  });
  // our roof: tiles, chimneys, aerials, and the neighbours out looking up
  const roof = v => A.bake('c26_sput_roof' + v, W, H, c => {
    poly(c, '#2c2444', [[-4, 206], [484, 206], [484, 274], [-4, 274]]); rect(c, '#8884bc', 0, 205, W, 2);
    for (let y = 208, r = 0; y < H; y += 7, r++) for (let x = (r % 2) * -6; x < W; x += 12) { rect(c, hash(x, y) > 0.6 ? '#3c3058' : '#342a50', x, y, 11, 6); rect(c, '#5c5488', x + 2, y, 8, 1); rect(c, '#1c1430', x, y + 5, 11, 1); }
    const chimney = (x, top) => { rect(c, '#4c3454', x, top, 22, 210 - top); rect(c, '#8c80b4', x + 20, top, 2, 210 - top); rect(c, '#6c5478', x - 3, top - 4, 28, 5); for (let y = top + 4; y < 204; y += 6) for (let u = x + ((y / 6 | 0) % 2) * 5; u < x + 20; u += 10) rect(c, '#342440', u, y, 1, 5); for (let y = top + 3; y < 204; y += 6) rect(c, '#342440', x, y, 20, 1); for (const d of [4, 13]) rect(c, '#7c5460', x + d, top - 11, 6, 7); };
    chimney(24, 164); chimney(446, 178);
    for (const [x, y] of [[64, 140], [436, 152]]) { stroke(c, '#0c0a20', [[x, 206], [x, y]], 2); for (let i = 0; i < 3; i++) { stroke(c, '#0c0a20', [[x - 12 + i * 2, y + 4 + i * 8], [x + 12 - i * 2, y + 4 + i * 8]], 1); rect(c, '#a8a8e0', x + 11 - i * 2, y + 3 + i * 8, 1, 2); } }
    const o = { glowCol: '#c8d8ff', darkCol: '#141038', view: 'back', light: 1 };
    person(c, 58, 212, 56, { ...o, coat: '#54506c', legs: '#343054', hat: 'felt', hatCol: '#443c54', arm: v ? 'up' : 'down', ph: v });
    person(c, 424, 214, 58, { ...o, coat: '#6c4c6c', gown: true, legs: '#3c3458', hat: 'scarf', hatCol: '#8c5460', arm: 'down' });
    person(c, 444, 214, 36, { ...o, coat: '#4c6c84', legs: '#343054', hair: '#8c6448', arm: v ? 'cheer' : 'up', ph: v * 2 });
  });
  const roofs = [roof(0), roof(1)], deck = A.image(roofs[0], 0, 0);
  let now = 0;
  A.live((c, f) => { riftTear(c, f, 190, 92, 1.05 * (1 - ease((now - 1600) / 4200))); });
  // the little moon that people made: a bright point, its four rods, a ring at each beep
  A.live((c, f) => {
    const k = Math.min(1, now / 9000), x = -14 + k * 500, y = 92 - Math.sin(k * Math.PI) * 58, beat = f % 9;
    for (let i = 1; i < 22; i++) { const q = k - i * 0.006; if (q < 0) break; c.globalAlpha = 0.5 * (1 - i / 22); rect(c, '#c8d8ff', -14 + q * 500, 92 - Math.sin(q * Math.PI) * 58, 2, 1); } c.globalAlpha = 1;
    if (beat < 6) { c.globalAlpha = 0.8 * (1 - beat / 6); c.strokeStyle = '#e8f0ff'; c.lineWidth = 1; c.beginPath(); c.arc(x, y, 5 + beat * 3.4, 0, Math.PI * 2); c.stroke(); c.globalAlpha = 1; }
    for (const [a, b] of [[-17, 7], [-15, 12], [-13, -7], [-11, -12]]) stroke(c, '#a8b4e0', [[x, y], [x + a, y + b]], 1);
    glow(c, '#e8f0ff', x, y, 12, 12, beat < 3 ? 1 : 0.5); oval(c, '#e8ecff', x, y, 3.5, 3.5); rect(c, '#ffffff', x, y - 2, 2, 2);
  });
  const party = heroParty(A, { light: '#d0d8ff', ground: 214 });
  return { tick(t) { now = t; party.tick(t); deck.setTexture(roofs[t > 2500 && Math.floor(t / 600) % 2 ? 1 : 0]); zoomTo(A, 1.08 - 0.08 * ease(t / 8000), 240, 90); } };
}

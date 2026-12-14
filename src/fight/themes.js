// The places the fights happen. Each theme paints three scrolling layers
// (far, mid and a sky with sun or moon) and says what the ground, weather,
// fire and light are like. Layers are 480 wide and repeat, so they can drift.
//
// Stage coordinates: the layers are painted at y = 0 and the ground starts at
// GROUND_Y. Fighters stand with their feet at about FEET_Y.

import { sh, ridgeLine, paintRidge, mixc } from './paint.js';
import * as P from './props.js';

export const LAYER_H = 104;
export const GROUND_Y = 90;
export const FEET_Y = 99;

const TAU = Math.PI * 2;
const ridge = (p, rnd, y, waves, col, o) => paintRidge(p, ridgeLine(480, y, waves), LAYER_H, col, rnd, o);

export const THEMES = {
  cave: {
    sky: ['#0c0710', '#2a1a1e'], glow: { x: 330, y: 70, r: 70, c: '#e0803a', a: 0.22 },
    far(p, w, h, rnd) {
      p.R('#2a1c20', 0, 0, w, h);
      for (let i = 0; i < 40; i++) p.R(sh('#2a1c20', rnd() < 0.5 ? -0.4 : 0.3), rnd() * w, rnd() * h, 3, 2);
      P.cavePainting(p, 60, 42, '#a8402a', 1.3); P.cavePainting(p, 170, 30, '#c07a30', 1);
      P.cavePainting(p, 260, 48, '#8a2a20', 1.6); P.cavePainting(p, 400, 36, '#c07a30', 1.1);
      for (let x = 0; x < w; x += 6) { const l = 4 + Math.round(rnd() * 12); p.P('#1a1014', [[x, 0], [x + 3, l], [x + 6, 0]]); }
    },
    mid(p, w, h, rnd) {
      for (let x = 10; x < w; x += 46 + rnd() * 30) {
        const sw = 6 + rnd() * 8, sh_ = 14 + rnd() * 22;
        p.P('#120a10', [[x - sw - 1, h], [x, h - sh_ - 1], [x + sw + 1, h]]);
        p.P('#3a2a28', [[x - sw, h], [x, h - sh_], [x + sw, h]]);
        p.P('#5a4238', [[x - sw, h], [x, h - sh_], [x - 1, h]]);
      }
      for (let x = 0; x < w; x += 9) { const l = 6 + Math.round(rnd() * 18); p.P('#140c10', [[x, 0], [x + 4, l], [x + 9, 0]]); }
    },
    ground: { c: '#3a2a26', top: '#5a4238' },
    weather: 'dust', fires: [[120, 78, 1], [360, 80, 1.2]], light: '#ffb060', vignette: 0.7
  },

  steppe: {
    sky: ['#3a2a5a', '#e8a060'], glow: { x: 360, y: 52, r: 16, c: '#ffd890', a: 1 }, clouds: '#c88070',
    far(p, w, h, rnd) { ridge(p, rnd, 72, [[6, 2, 0.4], [3, 5, 1]], '#6a5a8a', { texture: false }); },
    mid(p, w, h, rnd) {
      ridge(p, rnd, 82, [[4, 3, 2], [2, 7, 0]], '#8a7a4a');
      P.yurt(p, 70, 88); P.yurt(p, 96, 90, { w: 14 }); P.yurt(p, 300, 87, { w: 16 });
      P.banner(p, 120, 90, '#b8312a'); P.banner(p, 330, 89, '#2a4f7a');
      for (let i = 0; i < 70; i++) { const x = rnd() * w; p.R('#a8944a', x, 86 + rnd() * 14, 1, 2); }
    },
    ground: { c: '#7a7040', top: '#a89a5a' }, weather: 'dust', light: '#ffc070', vignette: 0.5
  },

  plague_town: {
    sky: ['#1a2420', '#5a6a52'], glow: { x: 120, y: 40, r: 12, c: '#c8d0a0', a: 0.7 }, clouds: '#3a4438',
    far(p, w, h, rnd) {
      ridge(p, rnd, 76, [[3, 2, 0]], '#3a4440', { texture: false });
      for (let x = 0; x < w; x += 20) { const hh = 8 + rnd() * 10; p.R('#2a3430', x, 76 - hh, 16, hh + 4); p.P('#2a3430', [[x - 2, 77 - hh], [x + 8, 70 - hh], [x + 18, 77 - hh]]); }
      p.R('#2a3430', 240, 40, 6, 40); p.P('#2a3430', [[238, 41], [243, 26], [248, 41]]);
    },
    mid(p, w, h, rnd) {
      const cols = ['#9a8a70', '#8a7a68', '#a89878'];
      for (let i = 0, x = 24; x < w; i++, x += 40 + rnd() * 20) P.house(p, x, 91, { w: 20 + rnd() * 10, h: 14 + rnd() * 8, wall: cols[i % 3], roof: '#4a3a30', lit: rnd() < 0.3 });
      for (let i = 0; i < 30; i++) p.A('#7a9a5a', 0.35, rnd() * w, 60 + rnd() * 30, 3, 2);
    },
    ground: { c: '#4a4438', top: '#6a6250' }, weather: 'spores', light: '#b8d890', vignette: 0.65
  },

  paddy: {
    sky: ['#3a4a5a', '#9aa8a0'], glow: { x: 90, y: 34, r: 30, c: '#e8e8d0', a: 0.35 }, clouds: '#6a7478',
    far(p, w, h, rnd) {
      const line = new Array(w).fill(0).map((_, x) => {
        let v = 80;
        [[40, 28, 34], [140, 44, 26], [220, 30, 40], [320, 50, 22], [420, 36, 30]].forEach(([cx, ht, rad]) => {
          const d = Math.min(Math.abs(x - cx), w - Math.abs(x - cx)) / rad;
          if (d < 1) v = Math.min(v, 80 - ht * Math.sqrt(1 - d * d));
        });
        return Math.round(v);
      });
      paintRidge(p, line, h, '#5a7a74', rnd, { rim: 1 });
    },
    mid(p, w, h, rnd) {
      ridge(p, rnd, 86, [[2, 3, 1]], '#4a7a3a');
      for (let x = 0; x < w; x += 3) p.R('#7aaa4a', x, 84 + ((x / 3) % 3), 1, 3);
      P.bamboo(p, 40, 90); P.bamboo(p, 200, 90, { h: 24 }); P.bamboo(p, 430, 90);
      P.house(p, 300, 90, { w: 18, h: 9, wall: '#a8885a', roof: '#c8a85a', windows: false });
    },
    ground: { c: '#4a6a5a', top: '#7a9a7a', water: true }, weather: 'rain', light: '#d0e0e8', vignette: 0.55
  },

  city_burning: {
    sky: ['#1a0814', '#a8302a'], glow: { x: 240, y: 90, r: 120, c: '#ff6a2a', a: 0.25 }, clouds: '#3a1418',
    far(p, w, h, rnd) {
      p.R('#2a1018', 0, 72, w, 32);
      [[40, 16], [110, 22], [190, 14], [260, 26], [350, 18], [430, 20]].forEach(([x, dw]) => {
        P.dome(p, x, 82, { w: dw + 10, h: 10, c: '#3a1820', top: '#2a1018' });
        P.minaret(p, x + dw, 82, { h: 30, c: '#3a1820', top: '#2a1018' });
      });
    },
    mid(p, w, h, rnd) {
      P.wall(p, 0, w, 92, 12, '#8a6a4a');
      P.dome(p, 90, 80, { w: 26, h: 12, c: '#c9a878', top: '#2a7a7a' });
      P.minaret(p, 120, 80, { h: 36, c: '#d8b888' });
      P.dome(p, 350, 80, { w: 22, h: 10, c: '#b89868', top: '#2a6a7a' });
      for (let i = 0; i < 20; i++) p.A('#ff8a3a', 0.5, rnd() * w, 82 + rnd() * 8, 2, 1);
    },
    ground: { c: '#5a4030', top: '#8a6a48' }, weather: 'embers',
    fires: [[60, 78, 1.2], [210, 76, 1], [300, 80, 1.4], [420, 78, 1]], light: '#ff8a3a', vignette: 0.65
  },

  battlefield_europe: {
    sky: ['#3a3e52', '#a8a49a'], glow: { x: 110, y: 40, r: 20, c: '#f0e0c0', a: 0.5 }, clouds: '#7a7a80',
    far(p, w, h, rnd) {
      ridge(p, rnd, 70, [[7, 2, 1], [3, 5, 0]], '#5a6a6a', { texture: false });
      P.tower(p, 330, 70, { w: 12, h: 22, c: '#6a6a74', roof: '#4a4a5a' });
      P.tower(p, 352, 70, { w: 10, h: 16, c: '#6a6a74' });
      P.wall(p, 336, 350, 70, 10, '#6a6a74');
    },
    mid(p, w, h, rnd) {
      ridge(p, rnd, 84, [[3, 3, 0.2], [2, 8, 1]], '#5a6a3a');
      P.tent(p, 60, 89, { flag: '#c8302a' }); P.tent(p, 88, 90, { w: 16, h: 10 });
      P.tent(p, 380, 89, { c: '#a8a0b8', flag: '#2a4ab8' });
      for (let x = 150; x < 260; x += 6) { p.P('#120a18', [[x, 92], [x + 2, 80], [x + 4, 92]]); p.P('#7a5a38', [[x + 1, 92], [x + 2, 81], [x + 3, 92]]); }
      P.banner(p, 140, 90, '#c8302a'); P.banner(p, 270, 90, '#2a4ab8');
    },
    ground: { c: '#4a5a32', top: '#6a7a42' }, weather: 'smoke', fires: [[200, 84, 0.8]], light: '#e0d0b0', vignette: 0.55
  },

  savanna: {
    sky: ['#e86a3a', '#f8d080'], glow: { x: 250, y: 66, r: 26, c: '#fff0b0', a: 1 },
    far(p, w, h, rnd) {
      ridge(p, rnd, 78, [[2, 2, 0]], '#c8784a', { texture: false });
      [[60, 18, 40], [300, 24, 60]].forEach(([x, ht, wd]) => {
        p.R('#b0603a', x - wd / 2, 78 - ht, wd, ht); p.R(sh('#b0603a', 0.6), x - wd / 2, 78 - ht, wd, 1); p.R(sh('#b0603a', -0.6), x + wd / 2 - 6, 78 - ht, 6, ht);
      });
    },
    mid(p, w, h, rnd) {
      ridge(p, rnd, 86, [[2, 3, 0]], '#b8944a');
      P.baobab(p, 90, 90); P.baobab(p, 390, 89);
      for (let i = 0; i < 120; i++) { const x = rnd() * w; p.R(rnd() < 0.5 ? '#d8b05a' : '#a8803a', x, 82 + rnd() * 16, 1, 3 + rnd() * 3); }
    },
    ground: { c: '#a8803a', top: '#d0a85a' }, weather: 'dust', light: '#ffd890', vignette: 0.45
  },

  mesoamerica: {
    sky: ['#1a1440', '#c8603a'], glow: { x: 400, y: 70, r: 18, c: '#ffc070', a: 0.9 }, stars: 30,
    far(p, w, h, rnd) {
      p.P('#3a2a4a', [[20, 80], [90, 34], [104, 34], [170, 80]]); p.P('#4a3a5a', [[20, 80], [90, 34], [94, 80]]);
      p.P('#3a2a4a', [[230, 80], [290, 44], [300, 44], [360, 80]]);
      ridge(p, rnd, 78, [[3, 4, 0]], '#2a3a3a', { texture: false });
    },
    mid(p, w, h, rnd) {
      ridge(p, rnd, 86, [[3, 6, 1]], '#2a5a3a');
      for (let x = 0; x < w; x += 14) { p.E('#1a3a2a', x, 84 + rnd() * 4, 8, 5); p.E('#3a7a4a', x - 2, 82 + rnd() * 3, 5, 3); }
      P.stepPyramid(p, 250, 90, { w: 90, steps: 6 });
    },
    ground: { c: '#6a5a3a', top: '#8a7a52' }, weather: 'embers', fires: [[250, 46, 0.8]], light: '#ffb070', vignette: 0.6
  },

  mine: {
    sky: ['#2a1a2a', '#c87a5a'], glow: { x: 80, y: 40, r: 14, c: '#ffe0a0', a: 0.8 },
    far(p, w, h, rnd) {
      p.P('#8a3a2a', [[120, 92], [250, 12], [270, 12], [400, 92]]);
      p.P(sh('#8a3a2a', 0.5), [[120, 92], [250, 12], [256, 92]]);
      p.P(sh('#8a3a2a', -0.6), [[330, 92], [270, 12], [400, 92]]);
      for (let i = 0; i < 14; i++) { const x = 190 + rnd() * 140, y = 40 + rnd() * 44; p.E('#1a0c14', x, y, 2, 1.5); }
      ridge(p, rnd, 84, [[3, 3, 0]], '#6a4a40', { texture: false });
    },
    mid(p, w, h, rnd) {
      ridge(p, rnd, 86, [[4, 4, 2]], '#7a5a48');
      P.headframe(p, 80, 90); P.headframe(p, 400, 89);
      P.house(p, 180, 90, { w: 16, h: 8, wall: '#9a7a5a', roof: '#5a3a2a' });
      for (let i = 0; i < 40; i++) p.R('#c8c8d8', rnd() * w, 86 + rnd() * 10, 1, 1);
    },
    ground: { c: '#6a4a3a', top: '#8a6a52' }, weather: 'dust', fires: [[100, 84, 0.6], [380, 84, 0.6]], light: '#ffc890', vignette: 0.65
  },

  andes: {
    sky: ['#2a5aa8', '#a8d0e8'], glow: { x: 100, y: 30, r: 14, c: '#fffbe0', a: 1 }, clouds: '#e8f0f8',
    far(p, w, h, rnd) {
      const line = ridgeLine(w, 50, [[16, 3, 0.5], [8, 7, 2], [4, 13, 1]]);
      paintRidge(p, line, h, '#5a6a8a', rnd, { texture: false });
      for (let x = 0; x < w; x++) if (line[x] < 46) p.R('#eef4ff', x, line[x], 1, Math.min(6, 46 - line[x] + 2));
    },
    mid(p, w, h, rnd) {
      for (let k = 0; k < 4; k++) { p.R('#5a7a3a', 0, 70 + k * 6, w, 6); p.R('#7a9a4a', 0, 70 + k * 6, w, 1); p.R('#6a5a4a', 0, 75 + k * 6, w, 1); }
      P.wall(p, 300, 420, 92, 14, '#8a8478');
      p.P('#24172e', [[350, 92], [352, 82], [358, 82], [360, 92]]);
      P.house(p, 120, 90, { w: 22, h: 10, wall: '#9a8a74', roof: '#c8a85a', windows: false });
    },
    ground: { c: '#6a6a4a', top: '#8a8a62' }, weather: 'clouds', light: '#ffffff', vignette: 0.4
  },

  coast_fort: {
    sky: ['#3a5a8a', '#d8c8a8'], glow: { x: 380, y: 50, r: 18, c: '#fff0c0', a: 0.9 }, clouds: '#c8c0b8',
    far(p, w, h, rnd) {
      p.R('#3a6a8a', 0, 70, w, 34); p.R('#5a8aa8', 0, 70, w, 1);
      for (let i = 0; i < 60; i++) p.R('#7aaac8', rnd() * w, 72 + rnd() * 20, 4, 1);
      P.ship(p, 420, 76, { w: 26, mh: 18 });
    },
    mid(p, w, h, rnd) {
      ridge(p, rnd, 86, [[3, 2, 1]], '#7a6a5a');
      P.wall(p, 230, 360, 88, 20, '#e8e0d0');
      P.tower(p, 230, 88, { w: 14, h: 28, c: '#e8e0d0', flag: '#d8d0c0' }); P.tower(p, 360, 88, { w: 14, h: 28, c: '#e8e0d0' });
      P.palm(p, 60, 90); P.palm(p, 120, 91, { h: 22 });
    },
    ground: { c: '#b8a07a', top: '#d8c098' }, weather: 'fog', light: '#ffe8c0', vignette: 0.5
  },

  snow_russia: {
    sky: ['#141a3a', '#6a7aa0'], glow: { x: 90, y: 34, r: 12, c: '#e8f0ff', a: 0.9 }, stars: 40,
    far(p, w, h, rnd) {
      ridge(p, rnd, 78, [[3, 3, 0]], '#3a4a6a', { texture: false });
      for (let x = 4; x < w; x += 9) P.pine(p, x, 80 + rnd() * 3, { h: 14 + rnd() * 8, c: '#2a3a4a', snow: true });
    },
    mid(p, w, h, rnd) {
      P.wall(p, 150, 470, 90, 16, '#a8403a');
      P.onionDome(p, 230, 74, { top: '#c8a038' }); P.onionDome(p, 250, 74, { top: '#2a8a5a', h: 24 }); P.onionDome(p, 270, 74, { top: '#c83a3a' });
      P.tower(p, 160, 90, { w: 12, h: 28, c: '#a8403a', roof: '#2a6a4a' }); P.tower(p, 420, 90, { w: 12, h: 28, c: '#a8403a', roof: '#2a6a4a' });
      p.R('#eef2ff', 150, 70, 320, 2);
    },
    ground: { c: '#c8d0e0', top: '#eef2ff', snow: true }, weather: 'snow', light: '#c8d8ff', vignette: 0.55
  },

  gunpowder_plain: {
    sky: ['#5a4a6a', '#e8b878'], glow: { x: 320, y: 50, r: 20, c: '#fff0c0', a: 0.8 }, clouds: '#d8a878',
    far(p, w, h, rnd) { ridge(p, rnd, 76, [[4, 2, 1], [2, 6, 0]], '#8a7a7a', { texture: false }); },
    mid(p, w, h, rnd) {
      ridge(p, rnd, 86, [[2, 3, 0]], '#a88a52');
      P.tent(p, 50, 90, { c: '#e8d8b8', flag: '#2a7a4a' }); P.tent(p, 80, 91, { c: '#c8a878' });
      [150, 190, 230].forEach(x => { P.cannon(p, x, 91); p.R('#5a3a28', x + 10, 82, 3, 9); });
      P.tent(p, 400, 90, { c: '#d8c8a8', flag: '#c8302a' });
    },
    ground: { c: '#a8884a', top: '#c8a868' }, weather: 'smoke', fires: [[190, 84, 0.7]], light: '#ffd890', vignette: 0.5
  },

  typhoon_sea: {
    sky: ['#0c1020', '#3a4a5a'], clouds: '#1a2230',
    far(p, w, h, rnd) {
      const line = ridgeLine(w, 64, [[10, 5, 0], [5, 11, 1.4]]);
      paintRidge(p, line, h, '#2a4a5a', rnd, { lit: '#8ab8c8', texture: false });
      P.ship(p, 140, 70, { w: 30, torn: true, mh: 20 }); P.ship(p, 360, 66, { w: 36, mh: 22 });
    },
    mid(p, w, h, rnd) {
      const line = ridgeLine(w, 80, [[6, 4, 1], [3, 9, 0]]);
      paintRidge(p, line, h, '#1a3a4a', rnd, { lit: '#c8e8f0', rim: 2, texture: false });
      P.wall(p, 0, 120, 92, 8, '#6a6a5a');
    },
    ground: { c: '#5a5a4a', top: '#7a7a62' }, weather: 'storm', light: '#a8c8e8', vignette: 0.7
  },

  rift: {
    sky: ['#0a0614', '#3a1a5a'], glow: { x: 360, y: 50, r: 50, c: '#b070ff', a: 0.4 }, stars: 70,
    far(p, w, h, rnd) {
      for (let i = 0; i < 10; i++) {
        const x = rnd() * w, y = 20 + rnd() * 50, s = 4 + rnd() * 8;
        p.P('#2a1a4a', [[x - s, y], [x, y - s * 0.6], [x + s, y], [x, y + s * 0.8]]);
        p.R('#6a4ab0', x - s * 0.6, y - 1, s * 0.6, 1);
      }
      ridge(p, rnd, 80, [[5, 3, 0]], '#1c1036', { lit: '#7b3fe4', texture: false });
    },
    mid(p, w, h, rnd) {
      ridge(p, rnd, 86, [[3, 5, 1]], '#2a1a48', { lit: '#9a6aff' });
      for (let i = 0; i < 6; i++) { const x = 30 + i * 80; p.R('#120a18', x - 2, 70, 5, 20); p.R('#7b3fe4', x - 1, 70, 1, 20); p.R('#c9b8ff', x - 1, 69, 3, 1); }
    },
    ground: { c: '#22163a', top: '#3a2a5a' }, weather: 'sparks', light: '#c9a8ff', vignette: 0.6
  },

  sea: {
    sky: ['#2a6ab8', '#b8e0f0'], glow: { x: 70, y: 30, r: 14, c: '#fffbe0', a: 1 }, clouds: '#ffffff',
    far(p, w, h, rnd) {
      p.R('#2a6a98', 0, 66, w, 40); p.R('#7ab8d8', 0, 66, w, 1);
      for (let i = 0; i < 80; i++) p.R('#5a98c0', rnd() * w, 68 + rnd() * 30, 3 + rnd() * 3, 1);
    },
    mid(p, w, h, rnd) {
      const line = ridgeLine(w, 86, [[2, 8, 0], [1, 19, 1]]);
      paintRidge(p, line, h, '#2a5a88', rnd, { lit: '#c8f0ff', texture: false });
    },
    ground: { c: '#2a5a88', top: '#5a9ac8', water: true }, weather: null, light: '#ffffff', vignette: 0.4
  },

  jungle: {
    sky: ['#1a3a3a', '#a8c890'], glow: { x: 300, y: 30, r: 40, c: '#f0f0c0', a: 0.3 },
    far(p, w, h, rnd) {
      for (let x = 0; x < w; x += 10) { p.E('#2a4a3a', x, 60 + rnd() * 10, 12, 14); p.E('#3a5a44', x - 3, 56 + rnd() * 8, 6, 5); }
      p.R('#2a4a3a', 0, 66, w, 40);
    },
    mid(p, w, h, rnd) {
      ridge(p, rnd, 86, [[2, 3, 1]], '#3a5a2a');
      P.palm(p, 50, 90); P.palm(p, 170, 90, { h: 30 }); P.palm(p, 330, 91); P.palm(p, 440, 90, { h: 22 });
      P.wall(p, 230, 300, 92, 10, '#7a5a38');
    },
    ground: { c: '#4a5a2a', top: '#6a7a3a' }, weather: 'fog', light: '#e0f0c0', vignette: 0.55
  }
};

export function themeOf(id) { return THEMES[id] || THEMES.rift; }

// Paint the ground: a lit lip along the top, then texture.
export function paintGround(p, w, h, g, rnd) {
  const line = ridgeLine(w, 3, [[1.5, 4, 0.3], [1, 11, 1]]);
  for (let x = 0; x < w; x++) {
    p.R(g.top, x, line[x], 1, 2);
    p.R(g.c, x, line[x] + 2, 1, h);
  }
  // darker the further down, so the eye stays on the fight
  for (let y = 20; y < h; y += 4) p.A('#120a18', Math.min(0.55, (y - 20) / 140), 0, y, w, 4);
  for (let i = 0; i < 260; i++) {
    const x = rnd() * w, y = 6 + rnd() * 40;
    if (g.water) { p.A('#e8f8ff', 0.25, x, y, 4 + rnd() * 6, 1); continue; }
    if (g.snow) { p.R(rnd() < 0.5 ? '#ffffff' : '#a8b8d0', x, y, 2, 1); continue; }
    p.R(rnd() < 0.5 ? sh(g.c, -0.4) : sh(g.c, 0.35), x, y, 2 + Math.floor(rnd() * 2), 1);
  }
  if (g.water) for (let x = 0; x < w; x += 3) p.A(mixc(g.c, '#ffffff', 0.4), 0.4, x, 3, 2, 1);
}

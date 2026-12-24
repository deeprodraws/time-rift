// The Descent's pictures: a shaft through eight buried ages, one cavern each,
// from a modern city at the top to the first farmers at the bottom. Every age
// is a far view and a near view (so they slide a little against each other)
// with its own moving life. What each age looks like is in descentages.js, the
// painter is raster.js. Pictures are painted once, at double detail, and shown
// at half size.

import { W } from '../config.js';
import { Pic, ramp, mix, tone, hash, noise, rockAt } from './raster.js';
import { AGES_ART, farViews, nearViews, hangings, buried, PW, GY, HOLE } from './descentages.js';
import { addFire, lightTex } from './fire.js';
import { zoom } from '../core/pixel.js';

export const BAND = 300;               // height of one age
export const G = GY / 2;               // where its ground is
const FAR = 24;                        // the far view hangs over by this much
const LAST = AGES_ART.length - 1;
const COUNT = AGES_ART.length;

// At an odd zoom half-size pixels fall between screen pixels, so soften those.
const show = (scene, pic, key) => pic.texture(scene, key, zoom % 2 === 1);

function paintFar(scene, i) {
  const key = `descent_far${i}`;
  if (scene.textures.exists(key)) return key;
  const p = new Pic(PW, (BAND + FAR) * 2);
  p.sky(AGES_ART[i].sky);
  farViews[i](p);
  return show(scene, p, key);
}

const ROCK = AGES_ART.map(a => ramp(...a.rock)), TOP = AGES_ART.map(a => ramp(...a.top));

function paintNear(scene, i) {
  const key = `descent_near${i}`;
  if (scene.textures.exists(key)) return key;
  const p = new Pic(PW, BAND * 2), end = BAND * 2, R = ROCK[i], T = TOP[i], below = ROCK[Math.min(i + 1, LAST)], last = i === LAST;
  nearViews[i](p);

  // the cavern: a roof of rock, walls at both sides, the ground, and the shaft
  // going on through it, with its back wall in shadow
  const ceiling = x => (i ? 14 + ((x - 480) / 480) ** 2 * 34 + noise(x / 34, i) * 20 + noise(x / 9, i + 5) * 7 : 0);
  const side = y => (i ? 9 : Math.max(0, (y - 400) / 14)) + (i ? 1 : Math.min(1, y / 500)) * (noise(y / 40, i + 20) * 24 + noise(y / 10, i + 30) * 8);
  const lip = (y, s) => (last ? -1e4 * s : (noise(y / 13, i + 40 + s) - 0.4) * 15 - (y - GY < 10 ? (10 - (y - GY)) * 0.5 : 0));
  for (let y = 0; y < end; y++) {
    const s0 = side(y), s1 = side(y + 300), l = HOLE[0] + lip(y, 1), e = HOLE[1] - lip(y, -1);
    for (let x = 0; x < PW; x++) {
      const L = x < 480 ? 1 : -1, d = y - GY, roof = ceiling(x) - y, wall = Math.max(s0 - x, s1 - (PW - 1 - x));
      const inside = last ? false : x >= l && x < e;
      if (d >= 0 && !inside) {
        const grain = noise(x / 5, y / 3) - 0.5;
        if (d < 9 + noise(x / 12, i) * 7) p.px(tone(T, 0.82 - d / 17 + grain * 0.5, x, y), x, y);
        else p.px(tone(noise(x / 8, y / 6) * 0.5 + (y - GY) / 76 > 1.02 ? below : R, rockAt(x + i * 137, y + i * 61, L) + 0.06 - (d < 20 ? 0.12 : 0), x, y), x, y);
      } else if (d >= 0) {
        const n = Math.min(x - l, e - x) / 150;
        p.px(tone(d > 52 ? below : R, rockAt(x + 400 + i * 137, y + i * 61, 0, 34, 20) * 0.42 + n * 0.1 - 0.02 - (d < 6 ? 0.1 : 0), x, y), x, y);
      } else if (roof > 0 || wall > 0) {
        const in1 = roof > 0 && x > HOLE[0] + 6 && x < HOLE[1] - 6;
        p.px(tone(R, in1 ? rockAt(x + 400 + i * 137, y + i * 61, 0, 34, 20) * 0.42 : rockAt(x + i * 137, y + i * 61, L) - Math.min(0.2, Math.max(roof, wall) / 160), x, y), x, y);
      }
    }
  }
  if (i) hangings(p, i, ceiling);
  if (!last) {
    // old carved signs on the back wall, still glowing
    for (let k = 0; k < 9; k++) {
      const x = 384 + k * 24, y = 562 - Math.round(Math.cos((k - 4) / 4) * 8);
      for (let b = 0; b < 12; b++) if (hash(k * 5 + i, b) > 0.42) { const u = b % 3, v = Math.floor(b / 3); p.rect('#4cc8e8', x - 5 + u * 4, y + v * 4, 3, 2); if (hash(b, k) > 0.5) p.rect('#4cc8e8', x - 5 + u * 4, y + v * 4, 2, 5); }
      p.lamp(x, y + 7, 20, '#40b8e8', 0.32);
    }
  }
  [44, 150, 236, 676, 792, 884].forEach((x, k) => {
    const a = x + hash(k, i) * 30, b = GY + 28 + hash(k, i + 9) * 16;
    p.oval(R[0], a + 9, b + 9, 16, 13); p.oval(R[1], a + 9, b + 10, 14, 11);
    if (k % 3 === i % 3) for (const [u, h, t] of [[2, 15, -4], [9, 20, 0], [16, 13, 4]]) {      // a pocket of crystals
      const C = ramp('#183c6c', '#48b8e0', '#e8ffff');
      p.slab([[a + u - 3, b + 18], [a + u - 3 + t, b + 21 - h], [a + u + t, b + 16 - h], [a + u + 3 + t, b + 21 - h], [a + u + 3, b + 18]], C, { side: 0.8 }); p.lamp(a + 9, b + 9, 22, '#48b8e0', 0.14);
    } else buried[i](p, a, b);
  });
  p.finish({ rim: AGES_ART[i].light, a: i === LAST ? 0.34 : 0.46, line: AGES_ART[i].line });
  return show(scene, p, key);
}

// The stone disc the diver rides down on, `s` times the plain size.
function disc(s, deep) {
  const p = new Pic(64 * s, (deep ? 32 : 22) * s), cx = 32 * s, cy = 8 * s, rx = 30 * s, ry = 7 * s, thick = 6 * s;
  const S = ramp('#17122e', '#5a5290', '#cfc6f6'), C = ramp('#1c5c9c', '#5ae0ff', '#f0ffff'), O = ramp('#5c3414', '#d8a03c', '#fff4a8');
  if (deep) for (let y = 14 * s; y < 31 * s; y++) {     // the crystal that carries it
    const k = (31 * s - y) * 0.52;
    for (let x = Math.round(cx - k); x < cx + k; x++) p.px(tone(C, 0.5 + ((x - cx) / k > 0.3 ? 0.3 : (x - cx) / k < -0.4 ? -0.3 : 0) - (y - 14 * s) / (60 * s), x, y), x, y);
  }
  for (let y = 0; y < 22 * s; y++) for (let x = 0; x < p.w; x++) {
    const u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry, q = Math.hypot(u, v), a = Math.atan2(v, u) / Math.PI * 8;
    if (q < 1) {
      const seam = Math.abs(a - Math.round(a)) < 0.07;
      const lit = 0.56 - u * 0.12 - v * 0.14 + (noise(x / 3, y / 2) - 0.5) * 0.16;
      p.px(q > 0.93 ? tone(O, 0.7 - v * 0.2, x, y) : q > 0.72 ? tone(S, seam ? 0.12 : lit + 0.08, x, y) : q > 0.6 ? tone(C, 0.62 + (hash(Math.floor(a * 3), 2) > 0.5 ? 0.24 : 0), x, y) : q > 0.55 ? S[1] : q < 0.16 ? C[7] : (Math.abs(a / 2 - Math.round(a / 2)) < 0.1 * q + 0.05 ? tone(C, 0.5, x, y) : tone(S, lit - 0.1, x, y)), x, y);
    } else if (Math.abs(u) < 1) {
      const low = cy + ry * Math.sqrt(1 - u * u), d = y - low, t = thick * (1 - u * u * 0.3);
      if (d < 0 || d > t) continue;
      const turn = Math.asin(u) * 6;
      p.px(d < s ? tone(O, 0.42 - u * 0.2, x, y) : d > t - s ? S[0] : Math.abs(turn - Math.round(turn)) < 0.17 && d > 1.6 * s && d < t - 1.6 * s ? C[6] : tone(S, 0.4 - u * 0.2 - d / t * 0.22, x, y), x, y);
    }
  }
  return p;
}
export function paintDisc(scene) {
  return scene.textures.exists('descent_disc') ? 'descent_disc' : disc(1).texture(scene, 'descent_disc');
}
function paintBigDisc(scene) {
  return scene.textures.exists('descent_disc2') ? 'descent_disc2' : show(scene, disc(2, true).finish({ rim: '#d8f4ff', a: 0.4, line: '#0a0818' }), 'descent_disc2');
}

// ---------- little moving things, all at double detail ----------

const WOOD = ramp('#24140e', '#74482a', '#c89858'), IRON = ramp('#14121c', '#484c60', '#b0b8cc');

// Four strides of a walk: how far each leg swings.
function legs(p, xs, y, len, c, f) {
  xs.forEach(([x, far], k) => { const a = Math.sin((f / 4 + [0, 0.5, 0.25, 0.75][k]) * 6.283) * len * 0.42, up = Math.max(0, Math.cos((f / 4 + [0, 0.5, 0.25, 0.75][k]) * 6.283)) * 2; p.line(far ? c[2] : c[4], x, y, x + a * 0.4, y + len * 0.5, 2); p.line(far ? c[2] : c[4], x + a * 0.4, y + len * 0.5, x + a, y + len - up, 2); });
}
function rider(p, f) {
  const H = ramp('#24120e', '#7c4828', '#d49858'), y = f % 2;
  legs(p, [[10, 1], [30, 1], [8, 0], [32, 0]], 23 + y, 14, H, f);
  p.slab([[5, 16 + y], [12, 13 + y], [30, 14 + y], [36, 6 + y], [42, 5 + y], [48, 11 + y], [45, 14 + y], [40, 12 + y], [36, 22 + y], [28, 26 + y], [8, 25 + y]], H, { v: 0.56 });
  p.line('#1c1010', 5, 17 + y, -2 + y * 2, 24, 3); p.line('#1c1010', 31, 13 + y, 37, 4 + y, 2);
  p.slab([[16, 14 + y], [17, 3 + y], [25, 3 + y], [27, 14 + y]], ramp('#142c4c', '#3c74b0', '#a0d0f0'), {}); p.rect('#c8483c', 16, 11 + y, 11, 2); p.rect('#e8b088', 19, -3 + y + 1, 5, 5); p.slab([[17, 1 + y], [20, -5 + y], [24, -5 + y], [27, 1 + y]], WOOD, {}); p.line('#e8b088', 25, 7 + y, 32, 10 + y, 2);
}
function camel(p, f) {
  const C = ramp('#4c2618', '#b07444', '#ffcc8c');
  legs(p, [[14, 1], [32, 1], [11, 0], [35, 0]], 28, 18, C, f);
  p.slab([[7, 24], [10, 18], [16, 14], [20, 6], [26, 6], [30, 14], [38, 17], [42, 9], [42, 2], [50, 1], [54, 5], [52, 8], [47, 8], [46, 20], [40, 28], [32, 31], [12, 31]], C, { v: 0.55 });
  p.slab([[12, 18], [19, 5], [27, 5], [33, 17], [32, 27], [13, 27]], ramp('#4c1420', '#b83c3c', '#ffa060'), {}); p.rect('#f8d060', 13, 25, 20, 2); p.wall(9, 16, 9, 9, WOOD, {}); p.wall(27, 16, 9, 9, WOOD, {}); p.px('#180c0c', 50, 4); p.line(C[2], 7, 20, 5, 29);
}
const sprites = {
  plane: [76, 28, p => {
    const M = ramp('#4c5478', '#d4dcf0', '#ffffff');
    p.slab([[4, 14], [2, 2], [9, 2], [18, 11]], ramp('#1c3c78', '#3c78c8', '#a0d0ff'), {}); p.slab([[4, 12], [58, 10], [68, 13], [73, 17], [66, 20], [12, 19]], M, { v: 0.62, bot: -0.4 }); p.slab([[30, 17], [44, 17], [28, 27], [21, 27]], M, { v: 0.4 }); p.rect('#3c78c8', 12, 17, 54, 1);
    for (let x = 18; x < 60; x += 4) p.rect('#2c3c60', x, 13, 2, 2); p.slab([[62, 12], [68, 13], [70, 15], [62, 15]], ramp('#1c2c50', '#406088', '#c0e0ff'), {}); p.wall(32, 20, 10, 4, M, { v: 0.4 });
  }],
  airship: [132, 52, p => {
    const S = ramp('#4c2c2c', '#c89468', '#fff0c0');
    for (let y = -17; y <= 17; y++) for (let x = -60; x <= 60; x++) { const q = (x / 60) ** 2 + (y / 17) ** 2; if (q < 1) p.px(tone(S, 0.5 - y / 17 * 0.42 + (Math.abs(((Math.asin(y / 17.1) * 4) % 1)) < 0.12 ? -0.12 : 0) - (x % 20 === 0 ? 0.1 : 0), x + 66, y + 20), x + 66, y + 20); }
    p.slab([[2, 6], [16, 12], [16, 28], [2, 34]], ramp('#401818', '#a03c30', '#f08c58'), { m: (a, b) => (b % 7 === 0 ? -0.15 : 0) }); p.wall(56, 39, 28, 8, WOOD, { v: 0.6 }); for (let x = 59; x < 82; x += 5) p.rect('#ffd880', x, 41, 3, 3); for (const x of [58, 80]) p.line('#2c1c1c', x, 34, x, 40); p.oval(IRON[5], 52, 43, 1, 6);
  }],
  train: [230, 44, p => {
    const red = ramp('#300c10', '#a43c30', '#f49864'), green = ramp('#0c1c18', '#34644c', '#98cc98'), gold = '#f0c058';
    for (const x of [2, 80]) { p.wall(x, 10, 74, 24, green, { v: 0.5 }); p.wall(x - 2, 6, 78, 5, WOOD, { v: 0.6 }); p.rect(gold, x, 27, 74, 1); for (let k = 0; k < 6; k++) p.window(x + 5 + k * 11, 14, 8, 9, { frame: '#1c1010', lit: '#ffd888', bars: 0, spill: 0 }); p.rect('#140c0e', x + 74, 30, 4, 3); }
    p.wall(158, 16, 18, 18, red, {}); p.slab([[158, 16], [162, 11], [172, 11], [176, 16]], ramp('#08060a', '#24202c', '#5c5868'), {}); p.wall(178, 6, 16, 28, red, {}); p.wall(175, 3, 22, 4, WOOD, {}); p.window(182, 11, 8, 8, { frame: '#1c1010', lit: '#ffd070', bars: 0, spill: 0 });
    for (let y = 0; y < 16; y++) for (let x = 194; x < 224; x++) p.px(tone(red, 0.76 - Math.abs(y - 5) / 14, x, y), x, 15 + y); p.cyl(216, 3, 9, 6, 13, IRON); p.rect(gold, 211, 2, 11, 2); p.dome(204, 16, 4, 6, ramp('#7c4414', '#e8a838', '#fff4a8'), {}); p.rect(gold, 200, 15, 1, 16); p.oval('#fff4c0', 225, 20, 2); p.slab([[218, 34], [224, 31], [229, 40], [218, 40]], IRON, {});
    p.wall(0, 33, 224, 3, IRON, { v: 0.3 }); for (const x of [12, 26, 52, 66, 90, 104, 130, 144, 163, 172, 186, 199, 212]) { p.oval('#100a10', x, 38, 5); p.oval(IRON[5], x, 38, 3); p.oval(gold, x, 38, 1); }
  }],
  ship: [104, 92, p => {
    const S = ramp('#8c7c78', '#f0e4c8', '#ffffff');
    for (const [x, y, s] of [[26, 24, 1], [52, 10, 1.2], [78, 28, 0.9]]) { p.cyl(x, y - 6, 2, 3, 74 - y, WOOD); let at = y; for (const [w, h] of [[14, 12], [19, 16], [23, 17]]) { for (let j = 0; j < h * s * 0.92; j++) { const k = (w - 2 + j / h * 3) * s / 2 + Math.sin(j / h * 3) * 1.5; for (let i = Math.round(-k); i < k; i++) p.px(tone(S, 0.72 - i / k * 0.24 - j / h * 0.14, i, j), x + i + 2, at + j); } p.rect(WOOD[2], x - w * s / 2, at - 1, w * s + 3 | 0, 1); at += h * s; } for (let i = 0; i < 9; i++) p.rect('#d04840', x + i, y - 7 + (i > 4 ? 1 : 0), 1, 4); }
    p.line(WOOD[4], 90, 66, 103, 56, 2); p.line('#3c2820', 78, 24, 103, 56); p.line('#3c2820', 52, 6, 78, 26); p.line('#3c2820', 26, 20, 6, 60);
    p.slab([[4, 56], [20, 58], [20, 65], [94, 66], [88, 78], [80, 86], [18, 86], [8, 76]], WOOD, { v: 0.5, m: (a, b) => (b % 5 === 0 ? -0.12 : 0) }); p.rect('#f0c458', 20, 65, 73, 1); for (let x = 24; x < 84; x += 8) { p.rect('#160c0a', x, 71, 4, 4); } p.rect('#ffe090', 8, 62, 3, 4); p.rect('#ffe090', 14, 62, 3, 4);
  }],
  galley: [96, 60, p => {
    const S = ramp('#7c3428', '#e08c54', '#fff0c0');
    p.cyl(46, 2, 3, 3, 40, WOOD); for (let j = 0; j < 28; j++) { const k = 21 + Math.sin(j / 28 * 3.1) * 4; for (let i = Math.round(-k); i < k; i++) p.px(tone(S, (Math.floor((i + 40) / 8) & 1 ? 0.78 : 0.5) - i / 100, i, j), 48 + i, 6 + j); } p.rect(WOOD[3], 24, 4, 46, 2);
    p.slab([[2, 28], [8, 26], [12, 40], [82, 41], [90, 36], [94, 43], [84, 50], [14, 50], [6, 42]], WOOD, { v: 0.55, m: (a, b) => (b % 5 === 0 ? -0.1 : 0) }); p.oval('#ffffff', 84, 44, 2); p.px('#1c1010', 85, 44); for (let x = 18; x < 78; x += 6) p.line(WOOD[6], x, 45, x - 5, 56); p.line('#c84838', 14, 42, 82, 43);
  }],
  puff: [40, 40, p => p.puffs([[14, 23, 11], [25, 24, 11], [20, 15, 12], [29, 16, 7]], ramp('#6c6470', '#c4b8b8', '#fff8ec'), { v: 0.5 })]
};
for (let f = 0; f < 4; f++) {
  sprites['rider' + f] = [52, 42, p => rider({ __proto__: p, ...shift(p, 1, 6) }, f)];
  sprites['camel' + f] = [58, 50, p => camel(p, f)];
  sprites['bird' + f] = [20, 14, p => { const a = [-5, -2, 3, -1][f]; for (const s of [-1, 1]) { p.line('#281c30', 10, 7, 10 + s * 4, 7 + a * 0.6, 2); p.line('#403048', 10 + s * 4, 7 + a * 0.6, 10 + s * 9, 7 + a * (f === 2 ? 1 : 0.7)); } p.rect('#281c30', 9, 6, 3, 3); }];
}
// Draws a sprite a little to the right and down, for parts above its top edge.
function shift(p, dx, dy) {
  const go = {};
  go.rect = (c, x, y, w, h, a) => p.rect(c, x + dx, y + dy, w, h, a);
  go.px = (c, x, y, a) => p.px(c, x + dx, y + dy, a);
  go.line = (c, x0, y0, x1, y1, w, a) => p.line(c, x0 + dx, y0 + dy, x1 + dx, y1 + dy, w, a);
  go.slab = (pts, R, o) => p.slab(pts.map(([x, y]) => [x + dx, y + dy]), R, o);
  return go;
}

// Builds the whole shaft. Move it with update(time, dt, top), where `top` is how
// far down the top of the screen is. The ages below are painted one at a time in
// the next moments, so opening the game never waits for all of them.
export function buildShaft(scene) {
  for (const k in sprites) {
    const key = 'descent_' + k, [w, h, draw] = sprites[k];
    if (scene.textures.exists(key)) continue;
    const p = new Pic(w, h);
    draw(p);
    show(scene, k === 'puff' || k.startsWith('bird') ? p : p.finish({ L: 1, rim: '#ffe8c0', a: 0.35, line: '#140c14' }), key);
  }
  const root = scene.add.container(0, 0), near = scene.add.container(0, 0), moves = [];
  const far = AGES_ART.map((_, i) => scene.add.container(0, i * BAND));
  const life = AGES_ART.map(() => scene.add.container(0, 0));
  root.add(far);
  root.add(near);
  const done = new Set(), todo = [];
  const paint = {
    far: i => far[i].addAt(scene.add.image(0, 0, paintFar(scene, i)).setOrigin(0).setScale(0.5), 0),
    near: i => near.addAt(scene.add.image(0, i * BAND, paintNear(scene, i)).setOrigin(0).setScale(0.5).setData('age', i), 0)
  };
  const need = (what, i) => { if (!done.has(what + i)) { done.add(what + i); paint[what](i); } };
  AGES_ART.forEach((_, i) => todo.push(['far', i], ['near', i]));
  need('far', 0); need('near', 0);
  near.add(life);
  const queue = scene.time.addEvent({ delay: 90, loop: true, callback: () => { while (todo.length && done.has(todo[0].join(''))) todo.shift(); if (todo.length) need(...todo.shift()); else queue.remove(); } });

  const put = (c, key, x, y) => { const o = scene.add.image(x, y, 'descent_' + key).setScale(0.5); c.add(o); return o; };
  const walk = { rider: 100, camel: 210, bird: 130 };
  const across = (age, key, x, y, speed, span = 640) => {
    const step = walk[key], o = put(far[age], step ? key + 0 : key, x, y), ph = Math.floor(x * 7 + y) % 4;
    moves.push([age, (t, dt) => {
      o.x += speed * dt / 1000;
      if (o.x > span - 80) o.x -= span; else if (o.x < -80) o.x += span;
      if (step) o.setTexture(`descent_${key}${(Math.floor(t / step) + ph) % 4}`);
    }]);
    if (speed < 0) o.setFlipX(true);
    return o;
  };
  const smoke = (age, c, at, tint, rise, size = 1) => {
    for (let k = 0; k < 7; k++) {
      const o = put(c, 'puff', 0, 0).setTint(tint).setAlpha(0), turn = k * 1.7;
      let born = k / 7, x = 0, y = 0;
      moves.push([age, (t, dt) => {
        born += dt / 3000;
        if (born >= 1) { born %= 1; [x, y] = at(); }
        o.setPosition(x - born * born * 26, y - born * rise).setScale((0.12 + born * 0.62) * size).setAngle(turn * 57 + born * 40).setAlpha(x ? 0.62 * (1 - born) * Math.min(1, born * 8) : 0);
      }]);
    }
  };
  // a soft light that breathes or flickers
  const shine = (age, c, x, y, w, h, tint, a, wild = 0.1, pace = 700) => {
    const o = scene.add.image(x, y, lightTex(scene, 'light_white', '255,255,255')).setBlendMode(Phaser.BlendModes.ADD).setDisplaySize(w, h).setTint(tint);
    c.add(o);
    moves.push([age, t => o.setAlpha(a * (1 - wild + wild * Math.sin(t / pace + x) * Math.sin(t / pace / 2.7 + y)))]);
    return o;
  };
  // dust, sparks, leaves or sand in the air
  const drift = (age, n, tint, vx, vy, { size = 1, a = 0.7, glow = false } = {}) => {
    for (let k = 0; k < n; k++) {
      const o = scene.add.rectangle(0, 0, size, k % 3 ? size : size / 2, Array.isArray(tint) ? tint[k % tint.length] : tint), x0 = hash(k, age) * W, y0 = hash(k, age + 9) * 236, s = 0.6 + hash(k, 3) * 0.8;
      if (glow) o.setBlendMode(Phaser.BlendModes.ADD);
      life[age].add(o);
      moves.push([age, t => {
        const u = t / 1000 * s, x = x0 + u * vx + Math.sin(u * 1.3 + k) * 7, y = y0 + u * vy + Math.sin(u * 0.9 + k * 2) * 4;
        o.setPosition(((x % W) + W) % W, age * BAND + 22 + (((y % 236) + 236) % 236)).setAlpha(a * (0.5 + 0.5 * Math.sin(u * 2 + k * 3)));
      }]);
    }
  };
  const at = (age, y) => age * BAND + y;

  // the light of each sky, spilling a little over what stands in front of it
  [[220, 0xff9058, 0.42], [215, 0xff8838, 0.4], [165, 0xfff0c0, 0.12], [204, 0xff9858, 0.42], [150, 0xf8f0c0, 0.1], [228, 0xff8048, 0.36], [150, 0xfff0c8, 0.12], [250, 0xff7830, 0.4]]
    .forEach(([y, tint, a], i) => shine(i, life[i], 240, at(i, y), i === LAST ? 420 : 380, 230, tint, a, 0.12, i === LAST ? 260 : 1500));

  // today
  const plane = across(0, 'plane', 60, 66, 22), blink = scene.add.rectangle(0, 0, 1.5, 1.5, 0xff5050);
  far[0].add(blink);
  moves.push([0, t => blink.setPosition(plane.x - 17, plane.y - 6).setAlpha(t % 1100 < 160 ? 1 : 0)]);
  for (let k = 0; k < 16; k++) {
    const car = scene.add.rectangle(k * 31, 242.5 + (k & 1), 2, 1, k & 1 ? 0xfff4c0 : 0xff5848), v = (k & 1 ? 1 : -1) * (17 + k % 5);
    far[0].add(car);
    moves.push([0, (t, dt) => { car.x = (car.x + v * dt / 1000 + W) % W; }]);
  }
  for (const [x, y] of [[52, 66], [381, 39]]) shine(0, life[0], x, y, 22, 22, 0xff4040, 0.8, 1, 420);
  shine(0, life[0], 83, 214, 44, 56, 0xff60b0, 0.35, 0.5, 90);

  // the age of steam
  const ship1 = across(1, 'airship', 150, 72, 5, 660), bob = ship1.y;
  moves.push([1, t => { ship1.y = bob + Math.sin(t / 1700) * 3; }]);
  const train = across(1, 'train', 120, 206, 34, 780);
  smoke(1, far[1], () => [train.x + 50, train.y - 12], 0xf0d0c0, 34, 0.8);
  smoke(1, life[1], () => [142, at(1, 112)], 0xc8a898, 74, 1.3);
  smoke(1, life[1], () => [408, at(1, 222)], 0xf0e0d8, 52, 0.9);
  shine(1, life[1], 71, at(1, 250), 84, 62, 0xff7828, 0.6, 0.5, 110);
  drift(1, 16, [0xffb050, 0xff7830], 3, -11, { a: 0.9, glow: true });

  // the age of sail
  for (const [x, y, s, v] of [[210, 224, 0.46, 5], [300, 236, 0.26, 3], [150, 238, 0.2, -2]]) {
    const o = across(2, 'ship', x, y, v).setScale(s).setOrigin(0.5, 0.92);
    moves.push([2, t => { o.y = y + Math.sin(t / 700 + x); o.angle = Math.sin(t / 900 + x) * 2; }]);
  }
  const beam = scene.add.graphics().setBlendMode(Phaser.BlendModes.ADD);
  life[2].add(beam);
  moves.push([2, t => {
    const k = Math.cos(t / 1900), y = at(2, 102);
    beam.clear();
    for (const s of [1, 0.65, 0.35]) beam.fillStyle(0xfff0a0, 0.07).fillTriangle(54, y, 54 + k * 460, y - 40 * s, 54 + k * 460, y + 40 * s);
  }]);
  for (let k = 0; k < 22; k++) {
    const o = scene.add.rectangle(170 + hash(k, 1) * 140, 246 + hash(k, 2) * 26, 3 + k % 4, 0.5, 0xffffff);
    far[2].add(o);
    moves.push([2, t => o.setAlpha(Math.max(0, Math.sin(t / 420 + k * 2.3)))]);
  }

  const flock = (age, y, n, v) => { for (let k = 0; k < n; k++) across(age, 'bird', 150 + Math.abs(k - (n >> 1)) * -9 + k * 2, y + (k - (n >> 1)) * 6, v); };
  flock(2, 96, 5, 13); flock(3, 104, 7, 10); flock(6, 92, 5, 12); flock(4, 84, 3, 9);

  // the gunpowder empires, and the lamps of the fort
  drift(3, 14, [0xffd890, 0xffb070], 5, -3, { a: 0.6 });
  for (const x of [376, 416]) shine(3, life[3], x, at(3, 230), 46, 46, 0xff9030, 0.6, 0.5, 120);

  // the Mongol age
  for (let k = 0; k < 5; k++) across(4, 'rider', 150 + k * 34, 254 + (k % 2) * 5, 42);
  smoke(4, life[4], () => [56, at(4, 200)], 0xf0f0e8, 58, 0.7);
  drift(4, 16, [0xf4f4d8, 0xd8e890], 14, 2, { a: 0.7 });

  // the age of caravans
  for (let k = 0; k < 6; k++) across(5, 'camel', 120 + k * 33, 243 + Math.sin(k) * 1.5, 8);
  drift(5, 24, [0xffd890, 0xf0a868], 26, 1, { a: 0.6 });
  const star = scene.add.rectangle(0, 0, 22, 1, 0xffffff).setAngle(24).setOrigin(1, 0.5);
  far[5].add(star);
  moves.push([5, t => { const u = t % 7000 / 700; star.setPosition(90 + u * 190, 46 + u * 84).setAlpha(u < 1 ? 1 - u : 0); }]);
  for (const x of [107, 158]) shine(5, life[5], x, at(5, 231), 50, 50, 0xffa030, 0.5, 0.4, 130);

  // the classical age
  const galley = across(6, 'galley', 190, 246, 4).setScale(0.42);
  moves.push([6, t => { galley.y = 246 + Math.sin(t / 800); galley.angle = Math.sin(t / 1000) * 1.5; }]);
  drift(6, 14, [0xf4d8e0, 0xf0f0c0], 9, 7, { a: 0.8 });
  shine(6, life[6], 88, at(6, 212), 56, 84, 0xffa840, 0.35, 0.4, 160);

  // the first farmers
  drift(7, 30, [0xffa040, 0xff6820, 0xffd880], 2, -15, { a: 1, glow: true });
  for (let k = 0; k < 5; k++) {                         // drops from the roof
    const o = scene.add.rectangle(70 + k * 83, 0, 1, 3, 0xa8d8f0);
    life[7].add(o);
    moves.push([7, t => { const u = (t / 1000 + k * 1.9) % (4 + k * 0.7); o.setY(at(7, 34 + u * u * 200)).setAlpha(u < 1.05 ? 0.7 : 0); }]);
  }

  for (const [x, y, age, size] of [[9, 243, 6, 0.7], [162, 243, 6, 0.7], [152, G, 4, 0.8], [146, G, 7, 0.9], [302, G, 7, 0.9]]) addFire(scene, x, at(age, y), { size, reach: 60, into: life[age] });

  return {
    root, disc: paintBigDisc(scene),
    update(time, dt, top) {
      root.y = -Math.round(top);
      // far views drift a little, and only what can be seen is drawn or moved
      const seen = i => i * BAND - top > -BAND - 20 && i * BAND - top < 300;
      far.forEach((c, i) => {
        c.y = i * BAND - 12 + Phaser.Math.Clamp((top - i * BAND) / 25, -12, 12);
        life[i].visible = c.visible = seen(i);
        if (c.visible) { need('far', i); need('near', i); }
      });
      for (const o of near.list) if (o.getData && o.data) o.visible = seen(o.getData('age'));
      for (const [age, move] of moves) if (seen(age)) move(time, dt);
    }
  };
}

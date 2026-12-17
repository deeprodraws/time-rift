// Chapter 30's animated shots: the Berlin Wall breached at night in 1989, a map
// where the Soviet Union breaks apart, the Paris summit hall where the last rift
// opens, the delegates signing the climate pact, and the rift closing for good.
// Original art, painted in code. See src/core/anime.js for the kit.

import { rect, poly, oval, blob, curve, stroke, onto, rnd, wash } from '../core/anime.js';
import { W, H, ease, zoomTo, riftTear, heroParty } from './kit.js';
import { burst } from './smoke.js';

// ---------------------------------------------------------------- shared pieces

// A figure seen from a little way off. o.arm raises one arm; o.item: 'flag' 'candle' 'hammer'.
function figure(c, x, y, s, coat, o = {}) {
  const { skin = '#d8a882', hair = '#3a2a22', arm = 0, item = null, itemCol = '#d83a2a' } = o;
  rect(c, '#22202a', x - 4 * s, y - 9 * s, 3 * s, 9 * s); rect(c, '#22202a', x + 1 * s, y - 9 * s, 3 * s, 9 * s);
  poly(c, coat, [[x - 6 * s, y - 8 * s], [x - 5 * s, y - 22 * s], [x, y - 24 * s], [x + 5 * s, y - 22 * s], [x + 6 * s, y - 8 * s]]);
  oval(c, skin, x, y - 28 * s, 4 * s, 4.5 * s);
  oval(c, hair, x, y - 31 * s, 4.2 * s, 2.6 * s);
  if (arm) {
    stroke(c, coat, [[x + 4 * s, y - 21 * s], [x + 8 * s, y - 32 * s]], 2.5 * s);
    const hx = x + 8 * s, hy = y - 33 * s;
    if (item === 'flag') { stroke(c, '#4a3a2a', [[hx, hy + 4 * s], [hx, hy - 16 * s]], 1.2 * s); poly(c, itemCol, [[hx, hy - 16 * s], [hx + 12 * s, hy - 13 * s + arm], [hx, hy - 9 * s]]); }
    if (item === 'hammer') { stroke(c, '#6a4a2a', [[hx, hy + 2 * s], [hx + 2 * s, hy - 8 * s]], 1.4 * s); rect(c, '#8a8a92', hx - 2 * s, hy - 11 * s, 7 * s, 3 * s); }
  }
  if (item === 'candle') { rect(c, '#f4ecd8', x - 1 * s, y - 20 * s, 2 * s, 5 * s); oval(c, '#ffd070', x, y - 22 * s, 1.4 * s, 2 * s); }
}

// The Wall: a long run of concrete slabs, painted on its western face in big
// separate pieces with bare grey between them, darker toward the foot.
function wallBand(c, x0, x1, top, bot, seed) {
  const r = rnd(seed);
  rect(c, '#a8a49c', x0, top, x1 - x0, bot - top);
  for (let x = x0; x < x1; x += 26) { rect(c, '#7a766e', x, top, 2, bot - top); rect(c, '#c4c0b8', x + 2, top, 1, bot - top); }
  onto(c, () => {
    const cols = ['#d83a4a', '#f0c030', '#3aa0d8', '#7ad05a', '#e870b8', '#f08a3a', '#9a6ad8'];
    for (let x = x0 + 8; x < x1 - 30; x += 60 + r() * 34) {          // one piece: a few fat bubble letters, shadowed, with a shine
      const n = 3 + Math.floor(r() * 2), lw = 9 + r() * 4, h = 16 + r() * 10, y = top + 12 + r() * (bot - top - h - 20), col = cols[Math.floor(r() * cols.length)];
      const letter = (lx, ly, cl) => { rect(c, cl, lx, ly + 3, lw, h - 6); rect(c, cl, lx + 3, ly, lw - 6, h); oval(c, cl, lx + 3, ly + 3, 3, 3); oval(c, cl, lx + lw - 3, ly + 3, 3, 3); oval(c, cl, lx + 3, ly + h - 3, 3, 3); oval(c, cl, lx + lw - 3, ly + h - 3, 3, 3); };
      for (let k = 0; k < n; k++) letter(x + k * (lw - 2) + 2, y + 2 + (k % 2) * 2, '#14101c');
      for (let k = 0; k < n; k++) letter(x + k * (lw - 2), y + (k % 2) * 2, col);
      for (let k = 0; k < n; k++) { rect(c, '#14101c', x + k * (lw - 2) + lw / 2 - 1, y + 5 + (k % 2) * 2, 2, h - 10); rect(c, '#ffffff', x + k * (lw - 2) + 3, y + 3 + (k % 2) * 2, 3, 2); }
      stroke(c, cols[(cols.indexOf(col) + 3) % cols.length], [[x - 2, y + h + 4], [x + n * (lw - 2) + 2, y + h + 1]], 2);
      for (let d = 0; d < 3; d++) rect(c, col, x + 3 + r() * (n * lw - 12), y + h - 1, 1, 3 + r() * 7);   // drips
    }
    for (let y = top; y < bot; y += 2) { c.globalAlpha = Math.max(0, (y - top) / (bot - top) - 0.25) * 0.55; rect(c, '#0c1024', x0, y, x1 - x0, 2); }
    c.globalAlpha = 1;
  });
  rect(c, '#c8c4bc', x0, top - 6, x1 - x0, 7); rect(c, '#ecE8e0', x0, top - 6, x1 - x0, 2);   // the round pipe on top, lit from above
  rect(c, '#4a4640', x0, bot - 3, x1 - x0, 3);
}

// Rows of flags on poles, as in the summit hall.
const FLAGS = [['#2a3a8a', '#ffffff', '#d83a2a'], ['#14141a', '#d83a2a', '#f0c030'], ['#d83a2a', '#ffffff', '#2a3a8a'], ['#2a8a4a', '#ffffff', '#d83a2a'], ['#ffffff', '#d83a2a', '#ffffff'], ['#3aa0d8', '#ffffff', '#3aa0d8']];
function flagRow(c, f, x0, x1, y, s, seed) {
  for (let i = 0, x = x0; x < x1; x += 30 * s, i++) {
    stroke(c, '#c8b88a', [[x, y], [x, y - 60 * s]], 1.5 * s);
    oval(c, '#f0d890', x, y - 61 * s, 1.6 * s, 1.6 * s);
    const cols = FLAGS[(i + seed) % FLAGS.length], w = 20 * s, h = 13 * s;
    for (let k = 0; k < 3; k++) {
      const pts = [];
      for (let j = 0; j <= 6; j++) { const t = j / 6, wv = Math.sin(f / 3 + i + t * 4) * 1.6 * s * t; pts.push([x + t * w, y - 58 * s + k * h / 3 + wv]); }
      for (let j = 6; j >= 0; j--) { const t = j / 6, wv = Math.sin(f / 3 + i + t * 4) * 1.6 * s * t; pts.push([x + t * w, y - 58 * s + (k + 1) * h / 3 + wv]); }
      poly(c, cols[k], pts);
    }
  }
}

// The summit hall: a high glass roof at dusk, warm lamps, a long blue stage.
function hall(A) {
  return A.bake('c30_cs_hall', W, H, c => {
    wash(c, ['#141838', '#2a2a5a', '#5a3a6a', '#a85a5a', '#e89a6a'], 0, 120);
    // the glass roof: steel ribs against the sky
    for (let x = -40; x < W + 40; x += 36) stroke(c, '#20203a', curve([[x, 120], [x + 40, 40], [x + 80, 0]]), 2);
    for (let y = 20; y < 120; y += 22) stroke(c, '#20203a', [[0, y], [W, y - 10]], 1);
    // the back wall with tall lit windows
    rect(c, '#3a2a3a', 0, 110, W, 70);
    for (let x = 14; x < W; x += 40) { rect(c, '#2a1a2a', x - 2, 118, 26, 46); rect(c, '#ffd890', x, 120, 22, 42); rect(c, '#fff0c8', x, 120, 22, 4); rect(c, '#e8b870', x + 10, 120, 2, 42); }
    // the stage and its banner
    rect(c, '#1a3a6a', 0, 176, W, 22); rect(c, '#3a6aa8', 0, 176, W, 3);
    rect(c, '#2a5a9a', 150, 128, 180, 26); rect(c, '#f4f0e8', 156, 134, 168, 14);
    for (let i = 0; i < 9; i++) rect(c, '#2a5a9a', 172 + i * 16, 138, 10, 6);
    // the floor, polished, catching the windows
    rect(c, '#2a2230', 0, 198, W, H - 198);
    onto(c, () => { for (let x = 14; x < W; x += 40) for (let k = 0; k < 8; k++) { c.globalAlpha = 0.18 * (1 - k / 8); rect(c, '#ffd890', x + 4 + (k % 2), 200 + k * 5, 14 - k, 5); } c.globalAlpha = 1; });
  }, { outline: '#100818' });
}

// ---------------------------------------------------------------- shot 1: the Wall at night, 1989

// A dark figure lit from behind on one side.
function rimmed(c, x, y, s, coat, rim, o) {
  figure(c, x, y, s, coat, o);
  onto(c, () => { c.globalAlpha = 0.5; rect(c, rim, x + 4 * s, y - 24 * s, 2 * s, 16 * s); rect(c, rim, x + 2.5 * s, y - 32 * s, 1.5 * s, 6 * s); c.globalAlpha = 1; });
}

function wall(A) {
  A.image(A.bake('c30_cs_night', W, H, c => {
    wash(c, ['#04061a', '#0c1430', '#1a2448', '#2a3058'], 0, 170);
    const r = rnd(3);
    for (let i = 0; i < 120; i++) rect(c, r() > 0.9 ? '#fff4d0' : '#7a8ab8', r() * W, r() * r() * 110, 1, 1);
    // East Berlin's blocks of flats beyond the Wall, a few windows still lit, the near ones lighter
    for (let i = 0; i < 9; i++) {
      const x = i * 56 - 10, h = 50 + (i * 37) % 40;
      rect(c, '#141830', x, 150 - h, 50, h); rect(c, '#1e2440', x, 150 - h, 36, h); rect(c, '#2a3050', x, 150 - h, 50, 2);
      for (let y = 154 - h; y < 146; y += 8) for (let k = 4; k < 46; k += 8) if (r() > 0.75) { rect(c, '#ffd890', x + k, y, 4, 4); rect(c, '#fff4d0', x + k, y, 2, 2); }
    }
    // the glow of floodlights on the eastern side, coming up behind the gap
    for (let k = 6; k > 0; k--) { c.globalAlpha = 0.07; oval(c, '#c8d8ff', 323, 132, 30 + k * 16, 14 + k * 9); }
    c.globalAlpha = 1;
    // the watchtower and its floodlight
    rect(c, '#2a2a34', 392, 70, 8, 80); rect(c, '#3a3a44', 392, 70, 3, 80); rect(c, '#4a4a54', 380, 54, 32, 18); rect(c, '#ffe8b0', 384, 58, 24, 8);
    for (let k = 4; k > 0; k--) { c.globalAlpha = 0.12; oval(c, '#fff0c8', 396, 62, 8 + k * 7, 5 + k * 4); }
    c.globalAlpha = 1;
  }, { outline: '#02020a' }));
  // floodlight beams sweeping across the death strip
  A.live((c, f) => {
    for (const [x, ph] of [[396, 0], [90, 2.4]]) {
      const a = Math.sin(f / 18 + ph) * 0.5 + 1.9;
      c.globalAlpha = 0.1;
      poly(c, '#e8f0ff', [[x, 62], [x + Math.cos(a - 0.1) * 400, 62 + Math.sin(a - 0.1) * 400], [x + Math.cos(a + 0.1) * 400, 62 + Math.sin(a + 0.1) * 400]]);
      c.globalAlpha = 1;
    }
  });
  A.image(A.bake('c30_cs_wall', W, H, c => {
    wallBand(c, -10, 300, 132, 196, 5); wallBand(c, 346, W + 10, 132, 196, 11);
    // the gap where slabs have come out: white light from the East pours through
    rect(c, '#e8eeff', 300, 128, 46, 68); rect(c, '#b8c4e8', 300, 128, 46, 4);
    rect(c, '#6a6660', 296, 126, 4, 70); rect(c, '#6a6660', 346, 126, 4, 70);       // broken slab edges, in shadow
    poly(c, '#8a867e', [[300, 196], [278, 212], [318, 220], [346, 200]]);            // a fallen slab
    rect(c, '#5a5650', 280, 210, 38, 4);
    // the ground on the western side, in the Wall's shadow near it
    rect(c, '#24222c', 0, 196, W, H - 196);
    onto(c, () => {
      const r = rnd(8); for (let i = 0; i < 90; i++) rect(c, r() > 0.5 ? '#302e38' : '#1a1820', r() * W, 198 + r() * 80, 4 + r() * 8, 1);
      c.globalAlpha = 0.6; rect(c, '#0a0a14', 0, 196, W, 10); c.globalAlpha = 1;
      // light spilling out of the gap onto the ground, fanning toward us
      for (let k = 0; k < 5; k++) { c.globalAlpha = 0.09; poly(c, '#e8eeff', [[300 + k * 2, 196], [346 - k * 2, 196], [420 - k * 12, H], [220 + k * 12, H]]); }
      c.globalAlpha = 1;
    });
    for (let i = 0; i < 14; i++) oval(c, ['#d83a4a', '#3aa0d8', '#f0c030', '#d8d4cc'][i % 4], 60 + i * 22, 218 + (i * 7) % 20, 3, 2);   // chips of painted concrete
  }, { outline: '#100818' }));
  // the crowd: up on the Wall against the sky, through the gap, and close to us in the dark
  const top = [[18, 1.0], [52, 1.15], [80, 0.95], [126, 1.1], [150, 1.0], [196, 1.2], [238, 0.95], [262, 1.1], [372, 1.05], [410, 1.15], [440, 0.95], [466, 1.1]];
  const near = [[28, 2.3, 262], [92, 2.0, 252], [150, 2.5, 270], [226, 2.1, 256], [404, 2.4, 266], [456, 2.0, 252]];
  A.live((c, f) => {
    top.forEach(([x, s], i) => {
      const bob = Math.abs(Math.sin(f / 3 + i * 1.7)) * 2;
      figure(c, x, 126 - bob, s, ['#3a5a9a', '#8a3a4a', '#4a6a4a', '#6a4a7a', '#7a6a4a'][i % 5], { arm: i % 3 !== 1 ? 2 : 0, item: i % 4 === 1 ? 'candle' : null, skin: ['#e8b890', '#c8906c', '#f0c8a0', '#a8785a'][i % 4] });
    });
    for (let i = 0; i < 3; i++) {   // people stepping through the gap from the East, dark against the light
      const k = ((f * 0.8 + i * 18) % 54) / 54;
      rimmed(c, 314 + i * 9 - k * 14, 190 + k * 34, 1.2 + k * 0.5, ['#2a2434', '#24283a', '#30282a'][i], '#e8eeff', {});
    }
    for (let i = 0; i < 6; i++) {   // chips flying off the slabs, and the puff of concrete dust at each blow
      const T = f * 1.5 + i * 9; burst(c, (T % 30) / 26, 58 + i * 70, 166, { kind: 'thud', r: 10, dir: -1.2, seed: i + Math.floor(T / 30), n: 8, cols: ['#4c4c5c', '#7c7c88', '#b0b0b8', '#dce0ec'] });
      const k = ((f * 1.5 + i * 9) % 30) / 30, x = 60 + i * 70 + k * 20, y = 170 - Math.sin(k * Math.PI) * 30;
      rect(c, ['#d83a4a', '#d8d4cc', '#3aa0d8'][i % 3], x, y, 3, 2);
    }
    near.forEach(([x, s, y], i) => {   // close to us: almost black, edged by the light from the gap
      const up = (f + i * 3) % 8 < 4 ? 3 : 1;
      rimmed(c, x, y, s, ['#16141e', '#1a1622', '#14161e'][i % 3], x < 300 ? '#8898c8' : '#c8d0f0', { arm: up, item: i % 2 ? 'hammer' : null, skin: '#3a2a2a', hair: '#0c0810' });
    });
  });
  return { tick(t) { zoomTo(A, 1.04 + 0.12 * ease(t / 9000), 320, 160); } };
}

// ---------------------------------------------------------------- shot 2: a new map

// A rough world: blobs of land on a dark sea. The Soviet Union is one red mass
// that cracks into many republics and drifts apart.
// The old union as pieces that fit together, then crack apart.
const SOVIET = [
  [[214, 60], [232, 52], [238, 66], [222, 72]],
  [[222, 72], [238, 66], [252, 70], [256, 92], [236, 98], [226, 90]],
  [[232, 52], [252, 48], [300, 44], [352, 40], [398, 48], [430, 62], [416, 82], [380, 80], [340, 76], [300, 74], [270, 72], [252, 70], [238, 66]],
  [[270, 72], [300, 74], [340, 76], [336, 96], [300, 100], [276, 94]],
  [[276, 94], [300, 100], [296, 110], [278, 104]],
  [[300, 100], [336, 96], [338, 108], [312, 110], [296, 110]],
  [[252, 70], [270, 72], [276, 94], [262, 100], [256, 92]],
  [[236, 98], [256, 92], [262, 100], [248, 106]],
];
function map(A) {
  A.image(A.bake('c30_cs_sea', W, H, c => {
    wash(c, ['#0a1a34', '#123050', '#0e2440'], 0, H);
    for (let y = 20; y < H; y += 30) stroke(c, '#1a3a5a', [[0, y], [W, y]], 1);
    for (let x = 20; x < W; x += 40) stroke(c, '#1a3a5a', [[x, 0], [x, H]], 1);
    const land = (pts, col = '#4a6a4a') => { blob(c, '#06101e', pts.map(([x, y]) => [x + 3, y + 5])); blob(c, '#2a4a3a', pts.map(([x, y]) => [x + 1, y + 2])); blob(c, col, pts); onto(c, () => { c.globalAlpha = 0.35; blob(c, '#7a9a6a', pts.map(([x, y]) => [x - 2, y - 2])); c.globalAlpha = 1; }); };
    land([[40, 50], [110, 40], [150, 62], [120, 110], [98, 150], [76, 120], [48, 90]]);                 // North America
    land([[100, 160], [134, 156], [150, 190], [128, 240], [112, 236], [104, 200]]);                     // South America
    land([[196, 56], [216, 52], [224, 88], [206, 100], [190, 84]]);                                       // Europe
    land([[200, 112], [252, 108], [270, 150], [250, 210], [226, 212], [206, 160]]);                       // Africa
    land([[300, 110], [370, 104], [420, 116], [440, 150], [398, 168], [350, 150], [310, 140]]);          // Asia south of the old union
    land([[400, 196], [450, 190], [462, 222], [420, 230]]);                                                // Australia
    for (let k = 0; k < 10; k++) { c.globalAlpha = 0.06; rect(c, '#02060e', 0, 0, W, k * 3); rect(c, '#02060e', 0, H - k * 3, W, k * 3); rect(c, '#02060e', 0, 0, k * 4, H); rect(c, '#02060e', W - k * 4, 0, k * 4, H); }
    c.globalAlpha = 1;
  }, { outline: '#06101e' }));
  const cx = 300, cy = 80;
  let now = 0;
  A.live((c, f) => {
    const k = ease((now - 1800) / 2600);
    SOVIET.forEach((pts, i) => {
      const mx = pts.reduce((a, p) => a + p[0], 0) / pts.length, my = pts.reduce((a, p) => a + p[1], 0) / pts.length;
      const d = Math.hypot(mx - cx, my - cy) || 1, dx = (mx - cx) / d * 4 * k, dy = (my - cy) / d * 3 * k;
      const col = k < 0.05 ? '#b8323a' : ['#d87a4a', '#c8a04a', '#c84a4a', '#8ab04a', '#4aa08a', '#6a8ad0', '#9a6ad0', '#d06aa0'][i];
      const P = pts.map(([x, y]) => [x + dx, y + dy]);
      if (k > 0.05) blob(c, '#06101e', P.map(([x, y]) => [x + 1.5, y + 2.5]));
      blob(c, col, P);
      if (k > 0.05) { c.globalAlpha = 0.35; poly(c, '#ffffff', P.map(([x, y]) => [mx + dx + (x - mx - dx) * 0.55, my + dy + (y - my - dy) * 0.55 - 2])); c.globalAlpha = 1; }
    });
    // one bright mark on America: the sole superpower
    const g = Math.max(0, Math.min(1, (now - 4600) / 900));
    if (g > 0) { c.globalAlpha = g * (0.6 + 0.3 * Math.sin(f / 2)); oval(c, '#ffe6a8', 96, 84, 22, 14); c.globalAlpha = 1; poly(c, '#fff4c0', [[96, 74], [99, 82], [107, 82], [100, 87], [103, 95], [96, 90], [89, 95], [92, 87], [85, 82], [93, 82]]); }
  });
  return { tick(t) { now = t; zoomTo(A, 1.18 - 0.14 * ease(t / 7000), 300, 90); } };
}

// ---------------------------------------------------------------- shot 3: the summit hall, the rift opens

function summit(A) {
  A.image(hall(A));
  A.live((c, f) => flagRow(c, f, 8, W, 196, 1, 0));
  let now = 0;
  A.live((c, f) => riftTear(c, f, 240, 70, ease((now - 600) / 1400)));
  // the rift's light: a purple glow over the hall and a pool on the floor
  A.live(c => {
    const k = Math.max(0, ease((now - 600) / 1400));
    if (!k) return;
    for (let i = 6; i > 0; i--) { c.globalAlpha = 0.05 * k; oval(c, '#b080ff', 240, 80, 60 + i * 30, 40 + i * 20); }
    for (let i = 4; i > 0; i--) { c.globalAlpha = 0.07 * k; oval(c, '#c8a0ff', 240, 214, 40 + i * 30, 6 + i * 4); }
    c.globalAlpha = 1;
  });
  // delegates in two rows, dark against the light, edged in purple as they look up
  A.live(c => {
    const k = Math.max(0, ease((now - 600) / 1400)), rim = k > 0.3 ? '#c8a8ff' : '#6a5a7a';
    const back = [[10, 1.4], [58, 1.5], [110, 1.35], [196, 1.45], [300, 1.4], [352, 1.5], [404, 1.35], [462, 1.45]];
    const front = [[30, 1.95], [92, 2.1], [150, 1.9], [338, 2.05], [398, 1.9], [452, 2.1]];
    back.forEach(([x, s], i) => rimmed(c, x, 252, s, ['#2a2a3a', '#3a3444', '#4a4a5a', '#2a3a4a'][i % 4], rim, { skin: '#2a2028', hair: '#14101a', arm: i === 3 ? 1 : 0 }));
    front.forEach(([x, s], i) => rimmed(c, x, H + 6, s, ['#14121c', '#1a1624', '#12141c'][i % 3], rim, { skin: '#1a1418', hair: '#0a080c' }));
  });
  const party = heroParty(A, { light: '#e8d0ff', ground: 210, land: 2600 });
  return {
    tick(t) {
      now = t;
      party.tick(t);
      if (t > 2600 && t < 2700) A.scene.cameras.main.shake(300, 0.006);
      zoomTo(A, 1.1 - 0.1 * ease(t / 8000), 240, 110);
    }
  };
}

// ---------------------------------------------------------------- shot 4: the signing

function signing(A) {
  A.image(hall(A));
  A.live((c, f) => flagRow(c, f, 8, W, 196, 1, 2));
  A.image(A.bake('c30_cs_dim', W, H, c => { c.globalAlpha = 0.4; rect(c, '#0a0614', 0, 0, W, H); c.globalAlpha = 1; }));
  const X = i => 64 + i * 88, cols = ['#2a2a3a', '#f4f2ec', '#5a6a88', '#e8702a', '#2a8a8a'];
  let now = 0;
  const turn = () => Math.floor(now / 1300) % 5, done = i => now >= (i + 1) * 1300;
  // the delegates, seated behind the table, the one signing leaning in
  A.live(c => {
    for (let i = 0; i < 5; i++) {
      const lean = turn() === i ? 5 : 0;
      figure(c, X(i), 204 + lean, 2.2, cols[i], { skin: ['#f0c8a0', '#c8906c', '#e8b890', '#8a5a3a', '#f0c8a0'][i], hair: ['#8a8a8a', '#14141a', '#c8a060', '#3a2a22', '#14141a'][i] });
      onto(c, () => { c.globalAlpha = 0.35; rect(c, '#0a0614', X(i) - 14, 120, 8, 90); c.globalAlpha = 0.3; rect(c, '#ffd890', X(i) + 4, 150 + lean, 10, 40); c.globalAlpha = 1; });   // lamp light from one side
    }
  });
  A.image(A.bake('c30_cs_table', W, H, c => {
    // the table top, seen from a little above, and its front panel
    poly(c, '#5a3a28', [[-10, 182], [490, 182], [490, 214], [-10, 214]]);
    onto(c, () => { for (let i = 0; i < 6; i++) stroke(c, i % 2 ? '#6a4630' : '#4a2e20', [[-10, 186 + i * 5], [490, 186 + i * 5]], 1); });
    rect(c, '#8a5a3a', -10, 212, 500, 3);
    rect(c, '#2a1810', -10, 215, 500, H - 215);
    for (let x = 20; x < W; x += 88) { rect(c, '#3a2418', x, 222, 60, 40); rect(c, '#1e120c', x, 222, 60, 2); }
    for (let i = 0; i < 5; i++) {
      const x = X(i);
      poly(c, '#14101a', [[x - 22, 198], [x + 22, 198], [x + 26, 212], [x - 26, 212]]);   // shadow under the papers
      poly(c, '#f4f0e8', [[x - 22, 194], [x + 22, 194], [x + 25, 209], [x - 25, 209]]);
      for (let k = 0; k < 3; k++) stroke(c, '#b8b4ac', [[x - 16, 198 + k * 3], [x + 16, 198 + k * 3]], 1);
      rect(c, ['#2a3a8a', '#d83a2a', '#2a8a4a', '#f0c030', '#3aa0d8'][i], x - 10, 186, 20, 6); rect(c, '#f4f0e8', x - 7, 188, 14, 2);   // name card in the delegate's colours
    }
    for (let i = 0; i < 6; i++) {   // reading lamps between the seats, glowing onto the wood
      const x = X(i) - 44;
      onto(c, () => { for (let k = 4; k > 0; k--) { c.globalAlpha = 0.1; oval(c, '#ffd890', x, 196, 10 + k * 8, 4 + k * 3); } c.globalAlpha = 1; });
      rect(c, '#8a7a4a', x - 1, 172, 2, 14); rect(c, '#b8a060', x - 4, 184, 8, 3);
      poly(c, '#2a6a3a', [[x - 9, 172], [x + 9, 172], [x + 6, 164], [x - 6, 164]]); rect(c, '#4a9a5a', x - 6, 164, 12, 2); rect(c, '#fff0c0', x - 8, 172, 16, 2);
    }
  }, { outline: '#100818' }));
  A.live((c, f) => {
    for (let i = 0; i < 6; i++) { const x = X(i) - 44; for (let k = 3; k > 0; k--) { c.globalAlpha = 0.1; oval(c, '#ffe6a8', x, 170, 8 + k * 6, 5 + k * 3); } c.globalAlpha = 1; }
    for (let i = 0; i < 5; i++) {
      const x = X(i);
      if (done(i)) stroke(c, '#1c1830', curve([[x - 12, 207], [x - 4, 203], [x + 6, 207], [x + 12, 204]]), 1);
      if (turn() === i && !done(i)) {
        stroke(c, cols[i], [[x + 9, 160], [x + 6 + (f % 3), 200]], 5);                   // the arm reaching to sign
        rect(c, '#14141a', x + 6 + (f % 3), 198, 2, 8);
        const k = (now % 1300) / 1300;
        stroke(c, '#1c1830', curve([[x - 12, 207], [x - 12 + 24 * k, 203 + (f % 2) * 2]]), 1);
      }
    }
    // camera flashes from the hall
    for (let i = 0; i < 6; i++) if ((f + i * 5) % 17 < 2) { for (let k = 3; k > 0; k--) { c.globalAlpha = 0.25; oval(c, '#ffffff', 30 + (i * 83) % 420, 140 + (i * 29) % 30, 2 + k * 3, 2 + k * 3); } c.globalAlpha = 1; }
  });
  return { tick(t) { now = t; zoomTo(A, 1.08 + 0.08 * ease(t / 9000), 240, 190); } };
}

// ---------------------------------------------------------------- shot 5: the last rift closes

function rift(A) {
  A.image(hall(A));
  A.live((c, f) => flagRow(c, f, 8, W, 196, 1, 4));
  const CX = 240, CY = 70;
  let now = 0;
  A.live((c, f) => {
    riftTear(c, f, CX, CY, 1 - ease((now - 1100) / 1500));
    const k = (now - 2500) / 1400;
    if (k > 0 && k < 1) for (let i = 0; i < 40; i++) {
      const a = i * 2.4, R = 8 + k * (60 + (i * 37) % 140), s = (1 - k) * (2 + (i % 3) * 2);
      const x = CX + Math.cos(a) * R * 1.3, y = CY + Math.sin(a) * R * 0.8 + k * k * 30;
      poly(c, i % 3 ? '#c8a8ff' : '#fff4c0', [[x, y - s], [x + s * 0.7, y], [x, y + s], [x - s * 0.7, y]]);
    }
    // after it closes, the evening sky comes back clear through the roof
    const g = Math.max(0, Math.min(1, (now - 3200) / 1500));
    for (let i = 5; i > 0 && g > 0; i--) { c.globalAlpha = 0.045 * g; oval(c, '#ffb070', CX, CY + 10, 30 + i * 22, 12 + i * 8); }
    c.globalAlpha = 1;
    const o = Math.max(0, 1 - ease((now - 1100) / 1500));     // the rift's purple light fades, warm evening light takes its place
    for (let i = 5; i > 0; i--) { c.globalAlpha = 0.05 * o; oval(c, '#b080ff', CX, CY + 30, 50 + i * 30, 30 + i * 22); c.globalAlpha = 0.06 * o; oval(c, '#c8a0ff', CX, 214, 40 + i * 30, 5 + i * 4); }
    for (let i = 4; i > 0; i--) { c.globalAlpha = 0.04 * g; oval(c, '#ffb070', CX, 214, 60 + i * 40, 6 + i * 5); }
    c.globalAlpha = 1;
  });
  const party = heroParty(A, { light: '#ffd8b0' });
  let flash = false;
  return {
    tick(t) {
      now = t;
      party.tick(t);
      if (!flash && t > 2500) { flash = true; A.scene.cameras.main.flash(420, 201, 184, 255); A.scene.cameras.main.shake(500, 0.008); }
      zoomTo(A, 1 + 0.1 * ease(t / 7000), 240, 120);
    }
  };
}

export default { wall, map, summit, signing, rift };

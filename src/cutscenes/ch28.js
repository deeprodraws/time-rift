// Chapter 28's animated shots: new flags going up at dawn, the growing city of
// towers and shacks, the border drawer's ruler over Delhi as the rift opens,
// the long queue of first-time voters in 1994, and the rift closing as the
// drawn borders fade.
// Original art, painted in code. See src/core/anime.js for the kit.

import { rect, poly, oval, stroke, onto, rnd, wash } from '../core/anime.js';
import { cloud } from './smoke.js';
import { W, H, ease, zoomTo, riftTear, heroParty } from './kit.js';

// ---------------------------------------------------------------- shared pieces

// A tiny figure seen from far off. s is its scale, skin its face colour.
function tiny(c, x, y, s, coat, skin = '#a8704a', o = {}) {
  poly(c, coat, [[x - 3 * s, y], [x - 2.5 * s, y - 9 * s], [x, y - 10 * s], [x + 2.5 * s, y - 9 * s], [x + 3 * s, y]]);
  oval(c, skin, x, y - 12 * s, 2 * s, 2.2 * s);
  if (o.wrap) oval(c, o.wrap, x, y - 13.5 * s, 2.4 * s, 1.4 * s);
  if (o.cap) rect(c, o.cap, x - 2.5 * s, y - 15 * s, 5 * s, 2 * s);
  if (o.arm) stroke(c, coat, [[x + 2 * s, y - 8 * s], [x + 4 * s, y - 14 * s]], 1.2 * s);
}

// A flag on a pole. stripes run top to bottom; mark draws on the cloth.
// up runs 0..1 as the flag is raised; wind waves it.
function flag(c, x, base, pole, up, w, h, stripes, f, mark) {
  rect(c, '#2a2026', x - 1, base - pole, 2, pole);
  oval(c, '#e8c860', x, base - pole - 1, 2, 2);
  const top = base - pole + 2 + (1 - up) * (pole - h - 6);
  for (let i = 0; i < w; i++) {
    const dy = Math.sin(i / 5 - f * 0.7) * 2.2 * (i / w);
    stripes.forEach((col, k) => rect(c, col, x + 1 + i, top + dy + k * h / stripes.length, 1, h / stripes.length + 1));
    if (mark) mark(i, top + dy, w, h);
  }
}

// A low shack of scrap: tin roof, a patched wall, a door that glows at night.
function shack(c, x, y, w, h, tin, wall, r) {
  rect(c, wall, x, y, w, h);
  onto(c, () => {
    for (let i = 0; i < 4; i++) rect(c, ['#7a5a3a', '#5a6a72', '#8a7a5a', '#6a4a3a'][(r() * 4) | 0], x + r() * (w - 8), y + r() * (h - 6), 6 + r() * 8, 4 + r() * 4);
    rect(c, '#00000040', x + w * 0.6, y, w * 0.4, h);
  });
  poly(c, tin, [[x - 3, y + 1], [x + w + 3, y - 3], [x + w + 3, y + 1], [x - 3, y + 4]]);
  for (let i = 0; i < w; i += 3) rect(c, '#ffffff22', x + i, y - 2, 1, 4);
  rect(c, '#1a120c', x + w * 0.3, y + h - 9, 5, 9);
}

// A tower of glass and concrete with rows of windows, some lit.
function tower(c, x, y, w, base, body, lit, r, on = 0.4) {
  rect(c, body, x, y, w, base - y);
  onto(c, () => {
    rect(c, '#00000038', x + w * 0.62, y, w * 0.38, base - y);
    rect(c, '#ffffff18', x, y, 2, base - y);
    for (let yy = y + 5; yy < base - 3; yy += 6) for (let xx = x + 3; xx < x + w - 3; xx += 4) rect(c, r() < on ? lit : '#1a2030', xx, yy, 2, 3);
  });
  rect(c, body, x + w * 0.4, y - 8, 2, 8);
}

// The national flags of the new states, painted plain.
const INDIA = ['#f0902a', '#f4f0e8', '#2a8a3a'];
const GHANA = ['#c8262c', '#f0c830', '#2a8a3a'];

// ---------------------------------------------------------------- shot 1: new flags

function flags(A) {
  A.image(A.bake('c28_flags_sky', W, H, c => {
    wash(c, ['#1a1a3a', '#4a3a6a', '#c8686a', '#f8a868', '#ffe0a0'], 0, 180);
    oval(c, '#fff0c0', 240, 168, 40, 40); oval(c, '#ffe8a8', 240, 168, 30, 30);
    cloud(c, 100, 60, 1.3, ['#6a4060', '#c8707a', '#f8b088'], 3); cloud(c, 390, 48, 1.1, ['#6a4060', '#c8707a', '#f8b088'], 8);
    // the stadium rim against the dawn
    poly(c, '#2a1e2a', [[0, 150], [120, 138], [240, 134], [360, 138], [W, 150], [W, 190], [0, 190]]);
    onto(c, () => { for (let x = 4; x < W; x += 9) rect(c, '#00000033', x, 140, 1, 50); });
    for (let x = 6; x < W; x += 30) { rect(c, '#1a1218', x, 120, 3, 30); oval(c, '#fff0b0', x + 1, 120, 4, 3); }
    // the field
    wash(c, ['#2a4a2a', '#1e3a22', '#14281a'], 188, H);
    onto(c, () => { for (let y = 192; y < H; y += 8) rect(c, '#ffffff10', 0, y, W, 1); });
    // the dais in the middle, lit from the front
    rect(c, '#5a3a2a', 150, 196, 180, 14); rect(c, '#8a5a3a', 150, 196, 180, 2); rect(c, '#2a1a14', 150, 210, 180, 3);
    oval(c, '#00000055', 240, 214, 110, 6);
  }, { outline: '#160c18' }));
  // the crowd, waving
  A.live((c, f) => {
    const r = rnd(7);
    for (let row = 0; row < 3; row++) for (let i = 0; i < 40; i++) {
      const s = 1 + row * 0.25, x = i * 12.5 + (row % 2) * 6 + (r() - 0.5) * 4, y = 166 + row * 9;
      tiny(c, x, y, s, ['#c84a3a', '#e8d8b8', '#3a6a9a', '#e0a030', '#2a7a4a', '#f4f0e8'][(i + row) % 6], ['#8a5a3a', '#6a4028', '#a8704a', '#4a2e1e'][i % 4], { arm: (i + Math.floor(f / 3)) % 3 === 0 });
    }
  });
  // the old flag comes down, the new ones go up
  let now = 0;
  A.live((c, f) => {
    const down = ease(now / 1800), up = ease((now - 1400) / 2600);
    flag(c, 240, 196, 92, 1 - down, 34, 20, ['#2a2a48', '#3a3a5a'], f);
    const marks = [
      [96, INDIA, (i, y, w, h) => { if (Math.abs(i - w / 2) < 3) oval(c, '#1a3a8a', 96 + 1 + i, y + h / 2, 1.2, 2.6); }],
      [168, GHANA, (i, y, w, h) => { if (Math.abs(i - w / 2) < 3) poly(c, '#141414', [[97 + 72 + i, y + h / 2 - 3], [97 + 72 + i + 1, y + h / 2 + 2], [97 + 72 + i - 1, y + h / 2 + 2]]); }],
      [312, ['#c8262c', '#f4f0e8', '#141414'], (i, y, w, h) => { if (i > w / 2 - 3 && i < w / 2 + 2) rect(c, '#2a8a3a', 313 + i, y + h / 2 - 1, 1, 2); }],
      [384, ['#2a8a3a', '#f4f0e8', '#c8262c'], null],
    ];
    marks.forEach(([x, cols, mk], k) => flag(c, x, 196, 84, Math.max(0, Math.min(1, up * 1.2 - k * 0.07)), 30, 18, cols, f + k * 3, mk));
  });
  return {
    tick(t) {
      now = t;
      zoomTo(A, 1 + 0.08 * ease(t / 6500), 240, 120);
    }
  };
}

// ---------------------------------------------------------------- shot 2: the growing city

function city(A) {
  A.image(A.bake('c28_city_sky', W, H, c => {
    wash(c, ['#2a2a48', '#6a5070', '#c87a6a', '#e8a878', '#d8b090'], 0, 170);
    // smog lying over the city
    for (let i = 0; i < 6; i++) oval(c, '#c8a08a44', 40 + i * 90, 120 + (i % 2) * 8, 80, 14);
    const r = rnd(19);
    // the new towers in the distance, catching the last light
    for (let x = 230; x < W; x += 28) tower(c, x, 60 + (x * 7) % 50, 24, 172, '#4a4a62', '#ffd890', r, 0.35);
    tower(c, 330, 30, 34, 172, '#56566e', '#ffe0a0', r, 0.5);
    tower(c, 420, 44, 30, 172, '#50506a', '#ffe0a0', r, 0.45);
    // cranes still building more
    for (const [x, h] of [[280, 70], [450, 90]]) { stroke(c, '#2a2030', [[x, 172], [x, 172 - h]], 2); stroke(c, '#2a2030', [[x - 30, 172 - h], [x + 20, 172 - h]], 2); stroke(c, '#2a2030', [[x + 16, 172 - h], [x + 16, 140]], 1); }
    // the shacks spill down the hill on the left
    poly(c, '#5a4234', [[0, 120], [90, 132], [200, 156], [260, 176], [0, 176]]);
    for (let row = 0; row < 5; row++) for (let i = 0; i < 9; i++) {
      const x = i * 26 - row * 4 + (r() - 0.5) * 6, y = 118 + row * 12 + i * 4;
      if (x > 240 - row * 10) continue;
      shack(c, x, y, 18 + r() * 8, 10 + r() * 4, ['#8a9098', '#a87a5a', '#7a8088', '#9a6a4a'][(r() * 4) | 0], ['#6a5040', '#7a6048', '#5a4a3a'][(r() * 3) | 0], r);
    }
    // the road in, and the ground in front
    wash(c, ['#4a3a30', '#3a2c24', '#2a2018'], 172, H);
    poly(c, '#8a7058', [[180, H], [250, 176], [270, 176], [330, H]]);
    onto(c, () => { for (let y = 180; y < H; y += 9) rect(c, '#00000022', 0, y, W, 1); });
  }, { outline: '#160c14' }));
  // lamps coming on in the shacks, washing hung between them
  A.live((c, f) => {
    const r = rnd(31);
    for (let i = 0; i < 26; i++) {
      const x = r() * 220, y = 126 + r() * 50;
      if ((i + Math.floor(f / 5)) % 7 === 0) continue;
      oval(c, '#ffb04a33', x, y, 6, 4); rect(c, '#ffd080', x, y, 2, 2);
    }
    for (let k = 0; k < 4; k++) {
      const x0 = 20 + k * 52, y0 = 140 + k * 8;
      stroke(c, '#2a2026', [[x0, y0], [x0 + 15, y0 + 3], [x0 + 30, y0]], 1);
      for (let j = 0; j < 4; j++) { const sway = Math.sin(f / 4 + j + k) * 1.2; rect(c, ['#c84a3a', '#e8d8b0', '#3a7ab0', '#e0b030'][(j + k) % 4], x0 + 4 + j * 6 + sway, y0 + 2, 4, 5); }
    }
  });
  // newcomers walking in from the countryside with their bundles
  let now = 0;
  A.live((c, f) => {
    for (let i = 0; i < 9; i++) {
      const k = ((now / 7000 + i / 9) % 1), y = H + 4 - k * 92, s = 2.2 - k * 1.5;
      const x = 252 + (1 - k) * (20 - i % 3 * 18) + Math.sin(i) * 6;
      const step = Math.floor(f / 3 + i) % 2;
      oval(c, '#00000044', x, y + 1, 4 * s, 1.2 * s);
      tiny(c, x, y - step * 0.6 * s, s, ['#c8a070', '#8a4a3a', '#e8d8b8', '#5a6a3a'][i % 4], '#8a5a3a', { wrap: i % 2 ? '#d8c0a0' : null });
      rect(c, '#a8804a', x - 3 * s, y - 16 * s, 6 * s, 3 * s);    // a bundle carried on the head
    }
  });
  return {
    tick(t) {
      now = t;
      zoomTo(A, 1 + 0.07 * ease(t / 6000), 200, 140);
    }
  };
}

// ---------------------------------------------------------------- shot 3: the rift over Delhi

function rift(A) {
  A.image(A.bake('c28_rift_sky', W, H, c => {
    wash(c, ['#0a0a1e', '#1a1a3a', '#3a2a4a', '#5a3a4a'], 0, 180);
    const r = rnd(5);
    for (let i = 0; i < 70; i++) rect(c, '#f4eeff', r() * W, r() * r() * 110, 1, 1);
    // the great round parliament, its colonnade lit from below
    oval(c, '#3a3044', 240, 168, 150, 30);
    rect(c, '#3a3044', 90, 150, 300, 40);
    onto(c, () => { for (let x = 96; x < 386; x += 8) { rect(c, '#6a5a64', x, 156, 3, 30); rect(c, '#f0c88a', x, 182, 3, 4); } });
    oval(c, '#2a2234', 240, 142, 46, 12); rect(c, '#2a2234', 236, 120, 8, 22);
    // trees and a long avenue
    for (let x = -10; x < W; x += 36) { oval(c, '#141a1a', x, 186, 22, 16); oval(c, '#1e2a24', x - 4, 182, 14, 10); }
    wash(c, ['#22202a', '#16141c'], 190, H);
    poly(c, '#3a3640', [[200, H], [232, 192], [248, 192], [280, H]]);
    for (let y = 198; y < H; y += 10) rect(c, '#d8b87a', 238, y, 4, 4);
  }, { outline: '#0a0612' }));
  // a giant ruler sweeps the sky and draws red borders across it
  let now = 0;
  A.live((c, f) => {
    const k = ease(now / 2200);
    const lines = [[[30, 40], [200, 100]], [[460, 30], [300, 110]], [[120, 130], [420, 70]]];
    lines.forEach(([a, b], i) => {
      const p = Math.max(0, Math.min(1, k * 3 - i));
      if (!p) return;
      const x = a[0] + (b[0] - a[0]) * p, y = a[1] + (b[1] - a[1]) * p;
      stroke(c, '#ff4a3a88', [a, [x, y]], 4); stroke(c, '#ff8a6a', [a, [x, y]], 1);
      if (p < 1) {
        const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
        const nx = -Math.sin(ang) * 10, ny = Math.cos(ang) * 10;
        poly(c, '#c8b078', [[x - Math.cos(ang) * 70 + nx, y - Math.sin(ang) * 70 + ny], [x + Math.cos(ang) * 20 + nx, y + Math.sin(ang) * 20 + ny], [x + Math.cos(ang) * 20, y + Math.sin(ang) * 20], [x - Math.cos(ang) * 70, y - Math.sin(ang) * 70]]);
        for (let j = 0; j < 9; j++) { const d = -66 + j * 10; rect(c, '#5a4a30', x + Math.cos(ang) * d, y + Math.sin(ang) * d, 1, 1); }
      }
    });
  });
  const CX = 240, CY = 82;
  A.live((c, f) => riftTear(c, f, CX, CY, ease((now - 2400) / 1600)));
  const party = heroParty(A, { light: '#f0c8d8', land: 3700 });
  let shook = false;
  return {
    tick(t) {
      now = t;
      party.tick(t);
      if (!shook && t > 2500) { shook = true; A.scene.cameras.main.shake(700, 0.006); }
      zoomTo(A, 1 + 0.1 * ease(t / 6000), 240, 100);
    }
  };
}

// ---------------------------------------------------------------- shot 4: the first free vote

function vote(A) {
  A.image(A.bake('c28_vote_land', W, H, c => {
    wash(c, ['#5a9ad0', '#8ac0e0', '#d8e0d0', '#f0dca8'], 0, 150);
    oval(c, '#fff8d8', 70, 40, 22, 22); oval(c, '#ffffff', 70, 40, 15, 15);
    cloud(c, 330, 50, 1.2, ['#a8b8c8', '#e0e8f0', '#ffffff'], 4);
    // far hills and a township on the slope
    poly(c, '#a89068', [[0, 130], [80, 114], [170, 124], [260, 108], [360, 120], [W, 112], [W, 150], [0, 150]]);
    const r = rnd(17);
    for (let i = 0; i < 40; i++) { const x = 220 + r() * 260, y = 116 + r() * 26; rect(c, ['#c8c0b0', '#a8a098', '#d8b890'][(r() * 3) | 0], x, y, 7, 4); rect(c, '#7a8088', x - 1, y - 1, 9, 1); }
    // the dry veld
    wash(c, ['#d8b870', '#c8a060', '#a8804a'], 148, H);
    onto(c, () => { for (let i = 0; i < 260; i++) rect(c, r() < 0.5 ? '#e8cc88' : '#9a7444', r() * W, 150 + r() * 120, 1 + r() * 3, 1); });
    // the school used as a polling station, on the right
    rect(c, '#e8dcc0', 340, 120, 120, 50); rect(c, '#b8583a', 334, 114, 132, 7);
    onto(c, () => { rect(c, '#00000030', 420, 120, 40, 50); for (const x of [354, 380, 430]) rect(c, '#5a7a9a', x, 132, 12, 12); });
    rect(c, '#5a3a22', 400, 140, 14, 30); rect(c, '#2a1a10', 402, 142, 10, 28);
    oval(c, '#00000033', 400, 172, 70, 6);
    rect(c, '#2a2026', 464, 80, 2, 40);
  }, { outline: '#2a1a14' }));
  // the queue: hundreds waiting in the heat, inching forward
  let now = 0;
  A.live((c, f) => {
    const path = k => [20 + k * 380, 230 - Math.sin(k * Math.PI * 1.5) * 40 - k * 50];
    const shift = (now / 9000) % (1 / 70);
    for (let i = 70; i >= 0; i--) {
      const k = i / 70 + shift;
      if (k > 1) continue;
      const [x, y] = path(k), s = 1.5 + (1 - k) * 0.8;
      oval(c, '#00000033', x + 2, y + 1, 4 * s, 1.2 * s);
      const sk = ['#5a3a24', '#7a4a30', '#3e2618', '#a8704a', '#e8c0a0'][i % 5];
      tiny(c, x, y, s, ['#c84a3a', '#3a6a9a', '#e8d8b8', '#e0a030', '#2a7a4a', '#8a5a9a'][i % 6], sk, { wrap: i % 4 === 1 ? '#e8b830' : null, cap: i % 7 === 3 ? '#2a2a30' : null });
      if (i % 9 === 4) { stroke(c, '#2a2026', [[x + 3 * s, y - 9 * s], [x + 3 * s, y - 18 * s]], 1); oval(c, ['#c84a3a', '#2a8a3a'][i % 2], x + 3 * s, y - 19 * s, 5 * s, 2 * s); }   // a sunshade
    }
    // heat shimmer over the veld
    for (let y = 150; y < 175; y += 4) for (let x = 0; x < W; x += 24) rect(c, '#fff8e014', x + Math.sin(f / 3 + y) * 6, y, 14, 1);
  });
  // a ballot dropped into the box at the door
  A.live((c, f) => {
    rect(c, '#2a3a5a', 388, 156, 18, 14); rect(c, '#4a5a7a', 388, 156, 18, 2); rect(c, '#141414', 394, 157, 6, 1);
    const k = (f % 24) / 24;
    if (k < 0.6) { const y = 140 + k * 26; rect(c, '#f8f4e8', 393, y, 8, 10); stroke(c, '#141414', [[395, y + 4], [397, y + 7], [400, y + 2]], 1); }
  });
  return { tick(t) { now = t; zoomTo(A, 1 + 0.07 * ease(t / 7000), 360, 150); } };
}

// ---------------------------------------------------------------- shot 5: the seal

function seal(A) {
  A.image(A.bake('c28_seal_sky', W, H, c => {
    wash(c, ['#0c0a1c', '#22183a', '#4a2a4a', '#8a4a4a', '#d8885a'], 0, 200);
    for (const [x, y, s, sd] of [[70, 50, 1.4, 2], [220, 34, 1.8, 5], [380, 56, 1.6, 7]]) cloud(c, x, y, s, ['#1a1428', '#3a2a40', '#6a4a5a'], sd);
    // a map of the world spread like a landscape: the continents in old paper
    wash(c, ['#2a3a5a', '#1a2a44'], 196, H);
    poly(c, '#8a7a58', [[20, 210], [90, 204], [150, 214], [130, 240], [60, 250], [10, 236]]);
    poly(c, '#8a7a58', [[180, 206], [260, 200], [300, 220], [270, 262], [220, 266], [196, 236]]);
    poly(c, '#8a7a58', [[320, 204], [420, 198], [470, 214], [440, 240], [360, 236]]);
    onto(c, () => { for (let y = 200; y < H; y += 3) rect(c, '#00000018', 0, y, W, 1); });
  }, { outline: '#0c0814' }));
  // the red borders fade from the map as the rift shuts
  const CX = 240, CY = 84;
  let now = 0;
  A.live((c, f) => {
    const fade = 1 - ease((now - 600) / 2600);
    if (fade > 0.02) {
      const a = Math.round(fade * 255).toString(16).padStart(2, '0');
      for (const pts of [[[60, 204], [96, 246]], [[200, 210], [290, 236]], [[240, 200], [230, 266]], [[350, 202], [420, 238]], [[400, 198], [380, 236]]]) stroke(c, '#ff4a3a' + a, pts, 2);
    }
    riftTear(c, f, CX, CY, 1 - ease((now - 1000) / 1500));
    const k = (now - 2400) / 1400;
    if (k > 0 && k < 1) for (let i = 0; i < 30; i++) {
      const ang = i * 2.4, R = 8 + k * (60 + (i * 37) % 110), s = (1 - k) * (2 + (i % 3) * 2);
      const x = CX + Math.cos(ang) * R * 1.3, y = CY + Math.sin(ang) * R * 0.8;
      poly(c, i % 3 ? '#c8a8ff' : '#fff4c0', [[x, y - s], [x + s * 0.7, y], [x, y + s], [x - s * 0.7, y]]);
    }
  });
  const party = heroParty(A, { light: '#f0c8b0' });
  let flashed = false;
  return {
    tick(t) {
      now = t;
      party.tick(t);
      if (!flashed && t > 2400) { flashed = true; A.scene.cameras.main.flash(420, 255, 214, 170); A.scene.cameras.main.shake(500, 0.008); }
      zoomTo(A, 1 + 0.1 * ease(t / 7000), 240, 110);
    }
  };
}

export default { flags, city, rift, vote, seal };

// Chapter 29's animated shots: East Asia in ruins in 1945, the crowds before
// the Gate of Heavenly Peace, the rift opening over a Tokyo being rebuilt,
// the towers of the Pacific Rim at night and the sun going down over the
// rice terraces as the rift closes.
// Original art, painted in code. See src/core/anime.js for the kit.

import { rect, poly, oval, blob, curve, stroke, onto, rnd, wash, mix } from '../core/anime.js';
import { W, H, ease, zoomTo, riftTear, heroParty } from './kit.js';
import { plume, fire, thread, mist, cloud } from './smoke.js';

// ---------------------------------------------------------------- shared pieces

// A soft light, painted as rings of falling strength.
function glow(c, col, x, y, rx, ry, a = 0.5) {
  for (let i = 8; i >= 1; i--) { c.globalAlpha = a * (1 - i / 9) * 0.5; oval(c, col, x, y, rx * i / 8, ry * i / 8); }
  c.globalAlpha = 1;
}

// A red flag on a pole, 30 x 60, waving. wave: 0..3.
function redflag(A, wave) {
  return A.bake('c29_cs_redflag' + wave, 30, 60, c => {
    rect(c, '#2c1c1c', 2, 2, 2, 58);
    const pts = [];
    for (let x = 0; x <= 24; x += 3) pts.push([4 + x, 4 + Math.sin(x / 6 + wave * 1.5) * 2]);
    for (let x = 24; x >= 0; x -= 3) pts.push([4 + x, 20 + Math.sin(x / 6 + wave * 1.5) * 2]);
    poly(c, '#c8262c', pts);
    for (let x = 0; x <= 24; x += 3) rect(c, '#8c1418', 4 + x, 16 + Math.sin(x / 6 + wave * 1.5) * 2, 3, 4);
    rect(c, '#f0c040', 7, 6 + Math.sin(0.5 + wave * 1.5) * 2, 3, 3);
  }, { outline: '#1c0c10' });
}

// ---------------------------------------------------------------- shot 1: 1945

// Someone clearing rubble, about 30 tall, seen against the sun: solid dark shapes with a
// warm edge. pose: 'lift' (bent to a block), 'pick' (swinging a pick), 'carry' (a basket).
function digger(c, x, y, pose, dir) {
  const D = '#1c1420', L = '#4c3638', P = pts => pts.map(([a, b]) => [x + a * dir, y + b]), edge = x < 330 ? 1 : -1;
  const X = (a, w) => dir > 0 ? x + a : x - a - w, R = (col, a, b, w, h) => rect(c, col, X(a, w), y + b, w, h);
  oval(c, '#1a141f', x, y + 1, 11, 2);
  if (pose === 'lift') {
    poly(c, D, P([[-7, 0], [-8, -10], [-4, -12], [-1, -8], [-2, 0]])); poly(c, D, P([[0, 0], [0, -9], [5, -10], [6, 0]]));
    poly(c, D, P([[-9, -11], [-5, -19], [4, -22], [8, -17], [4, -11], [-3, -9]])); poly(c, L, P([[-5, -18], [4, -21], [6, -19], [-4, -16]]));
    poly(c, D, P([[4, -19], [12, -8], [10, -6], [3, -14]])); R(D, 6, -27, 8, 8); R('#6c4c44', 12, -24, 2, 4); R('#54404a', 4, -28, 11, 2); R(L, 8, -7, 10, 7); R('#8c6858', 8, -7, 10, 1);
  } else {
    R(D, -5, -11, 4, 11); R(D, 1, -11, 4, 11); R(L, -5, -2, 5, 2); R(L, 1, -2, 5, 2);
    poly(c, D, P([[-6, -9], [-6, -21], [6, -21], [6, -9]])); R(L, -6, -12, 12, 2);
    R(D, -4, -30, 8, 9); R('#6c4c44', 3, -27, 2, 4);
    if (pose === 'pick') { R('#54404a', -6, -31, 12, 2); R(D, -3, -33, 6, 2); stroke(c, D, P([[4, -18], [10, -22], [13, -29]]), 3); stroke(c, '#6c4c3c', P([[8, -19], [16, -38]]), 1); stroke(c, D, P([[9, -36], [16, -39], [22, -35]]), 2); }
    else { R('#8c6858', -4, -31, 8, 2); R('#c8a08c', -4, -29, 8, 1); poly(c, L, P([[6, -18], [17, -18], [15, -9], [8, -9]])); for (let i = 0; i < 4; i++) R('#7c5c54', 7 + i * 2.4, -20 + i % 2, 2, 2); stroke(c, D, P([[3, -19], [8, -13], [13, -12]]), 3); }
  }
  rect(c, '#b87c5c', x + edge * (pose === 'lift' ? 4 : 5), y - 20, 1, 7);      // the sun along one side
}

function ruins(A) {
  // the sun sits low behind the city at (330, 166), so smoke is lit from that side
  A.image(A.bake('c29_ruins_sky', W, H, c => {
    wash(c, ['#4c5c7c', '#8c8ca0', '#c8a898', '#e8c09c', '#f4d8a8'], 0, 190);
    for (const [x, y, s, k] of [[96, 34, 1.5, 5], [268, 20, 1.1, 12], [430, 44, 1.4, 8], [196, 72, 0.7, 21]]) cloud(c, x, y, s, ['#686c8c', '#9c8ca0', '#e0b8a4'], k, { light: [0.5, 0.5] });
    glow(c, '#fff0c8', 330, 168, 120, 46, 0.9);
    oval(c, '#fff4d8', 330, 166, 16, 14);
  }));
  // whole districts still burning, far off: tall pale columns that lean together
  A.live((c, f) => {
    const far = { kind: 'city', cols: ['#6c6478', '#8c7c88', '#b4988f', '#e8c09c'], glow: null, life: 190, rough: 0.5 };
    plume(c, f, 140, 178, { ...far, h: 120, r0: 5, r1: 17, wind: 62, n: 17, seed: 2, light: [1, 0.3] });
    plume(c, f + 50, 252, 180, { ...far, h: 86, r0: 4, r1: 12, wind: 44, n: 15, seed: 7, light: [1, 0.2] });
    plume(c, f + 90, 352, 178, { ...far, h: 64, r0: 3, r1: 9, wind: 30, n: 14, seed: 5, light: [-0.4, 0.9] });
  });
  A.image(A.bake('c29_ruins_city', W, H, c => {
    // a far city with no roofs left
    const r = rnd(17);
    for (let x = -4; x < W; x += 12 + r() * 14) {
      const h = 10 + r() * 44, w = 10 + r() * 16;
      poly(c, '#6c5c6c', [[x, 182], [x, 182 - h], [x + w * 0.4, 182 - h + r() * 10], [x + w * 0.6, 182 - h - 6], [x + w, 182 - h + r() * 14], [x + w, 182]]);
      if (r() > 0.5) for (let wy = 186 - h; wy < 176; wy += 9) rect(c, '#f4d8a8', x + 3, wy, 3, 4);   // sky through the windows
    }
    wash(c, ['#5c4c54', '#3c3038', '#241c29'], 182, H);
  }));
  // the two nearest ruins are still alight inside
  const homes = [[56, 150, 26, 0], [404, 140, 30, 3]];
  A.live((c, f) => {
    for (const [x, y, w, i] of homes) {
      const big = w > 20, flick = 1 + Math.sin(f * 1.3 + i) * 0.06;
      plume(c, f + i * 31, x, y, { kind: 'city', h: big ? 165 : 110, r0: big ? 9 : 5, r1: big ? 25 : 15, wind: big ? 64 : 46, n: big ? 21 : 17, life: 130, seed: i + 1, heat: 0.75, reach: 0.34, light: [x < 330 ? 1 : -1, -0.15],
        cols: ['#1f1a26', '#3c323e', '#66525a', '#a07c74', '#dcab8c'], glow: ['#6c2420', '#c84c20', '#ff9c3c'] });
      glow(c, '#ff8030', x, y + 26, w * 1.5 * flick, 40 * flick, 0.75);
      fire(c, f, x, big ? y + 62 : 222, { w: big ? w * 1.9 : 26, h: big ? 46 : 26, seed: i, sparks: 0 });
      fire(c, f + 5, x + (big ? 4 : 0), y + (big ? 34 : 24), { w: big ? w * 1.3 : 18, h: big ? 34 : 24, seed: i + 2, sparks: 0 });
    }
  });
  A.image(A.bake('c29_ruins_near', W, H, c => {
    const r = rnd(45);
    // nearer shells of buildings, lit from behind, their windows blown clean through
    for (const [x, w, h] of [[20, 70, 120], [180, 40, 70], [360, 90, 140]]) {
      poly(c, '#241c29', [[x, 230], [x, 230 - h], [x + w * 0.12, 226 - h], [x + w * 0.2, 219 - h], [x + w * 0.3, 222 - h], [x + w * 0.36, 238 - h], [x + w * 0.5, 250 - h], [x + w * 0.58, 244 - h], [x + w * 0.7, 236 - h], [x + w * 0.8, 240 - h], [x + w * 0.88, 256 - h], [x + w, 260 - h], [x + w, 230]]);
      onto(c, () => {
        for (let k = 0; k < 60; k++) rect(c, r() > 0.5 ? '#30263a' : '#1a141f', x + r() * w, 230 - r() * h, 2 + r() * 4, 1);      // brick courses
        for (let y = 250 - h; y < 226; y += 18) rect(c, '#3a2c38', x, y - 5, w, 1);                                                // floor lines
        rect(c, '#4c3a3c', x < 330 ? x + w - 3 : x, 224 - h, 3, h);
      });
      c.save(); c.globalCompositeOperation = 'destination-out';
      for (let wy = 240 - h; wy < 212; wy += 18) for (let wx = x + 8; wx < x + w - 10; wx += 16) {
        if (r() < 0.3) continue;
        const hw = 5 + r() * 5, hh = 7 + r() * 6;
        poly(c, '#000', [[wx, wy + hh], [wx + r() * 2, wy + 1], [wx + hw * 0.6, wy + r() * 3], [wx + hw, wy + 2], [wx + hw, wy + hh]]);
      }
      c.restore();
      stroke(c, '#241c29', [[x + w * 0.5, 252 - h], [x + w * 0.53, 238 - h], [x + w * 0.6, 231 - h]], 1); stroke(c, '#241c29', [[x + w * 0.9, 260 - h], [x + w * 0.92, 246 - h]], 1);      // bent iron
    }
    for (let i = 0; i < 90; i++) { const x = r() * W, y = 226 + r() * 44, s = 2 + r() * 7; poly(c, r() > 0.5 ? '#3c3038' : '#4c3c40', [[x - s, y], [x - s * 0.2, y - s * 0.8], [x + s, y]]); }
    for (const [x, w] of [[55, 52], [405, 60]]) for (let i = 0; i < 40; i++) { const a = r() * 2 - 1, s = 2 + r() * 5, X = x + a * w, Y = 231 - (1 - a * a) * r() * 14; poly(c, ['#2c2230', '#3c3038', '#54403f'][i % 3], [[X - s, Y], [X, Y - s * 0.8], [X + s, Y]]); }   // what fell off them, heaped at the foot
    // people clearing the rubble by hand
    digger(c, 138, 238, 'lift', -1); digger(c, 166, 237, 'pick', 1); digger(c, 258, 239, 'lift', 1); digger(c, 303, 238, 'carry', -1);
    rect(c, '#1c1418', 186, 226, 22, 10); for (let i = 0; i < 4; i++) rect(c, '#4c3c40', 188 + i * 5, 222, 4, 4);   // a barrow of bricks
    // a shrine gate still standing in the ash, lit on its sunward side
    rect(c, '#1c1418', 236, 168, 5, 62); rect(c, '#1c1418', 276, 168, 5, 62);
    rect(c, '#5c3a34', 240, 168, 1, 62); rect(c, '#5c3a34', 280, 168, 1, 62);
    poly(c, '#1c1418', [[226, 162], [290, 162], [294, 156], [222, 156]]); rect(c, '#1c1418', 232, 172, 54, 4);
    rect(c, '#6c4038', 224, 156, 68, 1);
    oval(c, '#140e12', 258, 232, 40, 4);   // its shadow on the ground
  }));
  // embers in the rubble, dust lying along the street, ash coming down, birds coming back
  A.live((c, f) => {
    for (const [x, , w, i] of homes) for (let k = 0; k < 16; k++) { const on = (f + k * 5 + i) % 13; rect(c, on < 4 ? '#ffc050' : on < 9 ? '#d85424' : '#7c2c20', x - w + (k * 37 % (w * 2)), 221 + (k * 23) % 11, 1 + k % 2, 1); }
    for (const [x, s] of [[120, 1], [318, 4]]) thread(c, f, x, 232, { h: 58, w: 4, wind: 18, sway: 6, light: [1, 0], seed: s, alpha: 0.75, cols: ['#5c4c54', '#8c7478', '#c8a494'] });
    mist(c, f, { y: 236, h: 11, speed: 0.3, seed: 3, gap: 0.42, alpha: 0.55, cols: ['#5c4a50', '#8c7068', '#c89c80'], light: [0.4, -1] });
    for (let i = 0; i < 34; i++) { const q = ((f * (0.5 + i % 3 * 0.2) + i * 19) % 130) / 130; rect(c, i % 5 ? '#b8a098' : '#ff9c50', (i * 53 + q * 70 + Math.sin(q * 9 + i) * 8) % W, i % 5 ? q * 240 : 220 - q * 190, 1, 1); }
    for (let i = 0; i < 5; i++) {
      const x = (f * 2 + i * 70) % 560 - 40, y = 60 + i * 9 + Math.sin(f / 3 + i) * 3, up = (f + i) % 4 < 2;
      stroke(c, '#2c2930', [[x - 5, y + (up ? -3 : 2)], [x, y], [x + 5, y + (up ? -3 : 2)]], 1);
    }
  });
  return { tick(t) { zoomTo(A, 1 + 0.08 * ease(t / 9000), 300, 160); } };
}

// ---------------------------------------------------------------- shot 2: the Gate of Heavenly Peace

function gate(A) {
  A.image(A.bake('c29_gate_bg', W, H, c => {
    wash(c, ['#7cb0d8', '#a8c8e0', '#e8d8c0', '#f4e0b8'], 0, 180);
    glow(c, '#fff8e0', 120, 40, 110, 50, 0.6);
    const r = rnd(29);
    // the long walls running off to either side, and old trees behind them
    for (const [x0, x1] of [[0, 60], [420, W]]) {
      for (let x = x0; x < x1; x += 9) oval(c, '#5c6c5c', x + 4, 140 + r() * 6, 8, 10);
      rect(c, '#7c2a24', x0, 150, x1 - x0, 28); rect(c, '#9c3a2c', x0, 150, x1 - x0, 2);
      poly(c, '#b8902c', [[x0, 150], [x1, 150], [x1, 145], [x0, 145]]);
    }
    // the gate tower: a long red wall, two tiers of golden roofs, lit from the left
    rect(c, '#8c2c24', 60, 120, 360, 58);   // the wall
    rect(c, '#a83a2c', 60, 120, 360, 4);
    for (let x = 60; x < 420; x += 6) rect(c, '#7c2620', x, 126 + (x % 12 ? 0 : 1), 1, 50);
    for (const [x, w] of [[110, 22], [170, 26], [240, 34], [310, 26], [370, 22]]) {   // five arched gateways
      rect(c, '#1c0c0c', x - w / 2, 150, w, 28); oval(c, '#1c0c0c', x, 150, w / 2, 12);
      rect(c, '#4c1c18', x - w / 2, 150, 2, 28);
    }
    c.globalAlpha = 0.35; rect(c, '#3c0c10', 300, 120, 120, 58); rect(c, '#3c0c10', 60, 120, 360, 6); c.globalAlpha = 1;   // shade on the far end and under the hall
    rect(c, '#e8d8b8', 226, 128, 28, 18); rect(c, '#2c2c34', 230, 131, 20, 12);   // the portrait frame over the middle gate
    rect(c, '#9c2a24', 120, 92, 240, 28);   // the hall on top
    for (let x = 128; x < 356; x += 16) { rect(c, '#c8382c', x, 92, 4, 28); rect(c, '#6c1c18', x + 4, 92, 2, 28); }
    poly(c, '#c8a030', [[96, 94], [384, 94], [360, 78], [120, 78]]);   // lower roof
    poly(c, '#8c6a1c', [[96, 94], [384, 94], [380, 97], [100, 97]]);
    for (let x = 122; x < 360; x += 4) rect(c, '#a8862a', x, 80, 1, 13);
    c.globalAlpha = 0.4; rect(c, '#3c0c10', 120, 97, 240, 5); c.globalAlpha = 1;   // the eaves' shadow
    rect(c, '#9c2a24', 150, 62, 180, 16);
    poly(c, '#d8b038', [[132, 66], [348, 66], [324, 48], [156, 48]]);   // upper roof
    poly(c, '#8c6a1c', [[132, 66], [348, 66], [344, 69], [136, 69]]);
    for (let x = 158; x < 324; x += 4) rect(c, '#b8902c', x, 50, 1, 15);
    for (const [x, d] of [[132, -1], [348, 1], [96, -1], [384, 1]]) stroke(c, '#d8b038', [[x, x === 132 || x === 348 ? 66 : 94], [x + d * 6, (x === 132 || x === 348 ? 58 : 86)]], 2);
    // the shade the tower throws on the square, and the square itself
    wash(c, ['#a8988c', '#8c7c74', '#6c5c5c'], 178, H);
    poly(c, '#5c4c50', [[60, 178], [420, 178], [470, 200], [110, 200]]);
    for (let i = 0; i < 9; i++) stroke(c, '#7c6c68', [[240 + (i - 4) * 30, 200], [240 + (i - 4) * 110, H]], 1);
    for (let i = 0; i < 20; i++) rect(c, '#b8a898', r() * W, 205 + r() * 60, 6, 1);
  }));
  // banners on the wall, stirring in the wind
  const banners = A.live((c, f) => {
    for (const x of [86, 140, 340, 394]) {
      const sway = Math.sin(f / 5 + x) * 1.5;
      poly(c, '#c8262c', [[x, 122], [x + 12, 122], [x + 12 + sway, 172], [x + sway, 172]]);
      rect(c, '#8c1418', x + 9, 122, 3, 50);
      for (let y = 128; y < 166; y += 8) rect(c, '#f0d060', x + 4 + sway * (y - 122) / 50, y, 4, 4);
    }
  });
  // flags over the crowd
  const flags = [40, 100, 170, 300, 370, 440].map((x, i) => ({ img: A.image(redflag(A, 0), x, 150 + (i % 2) * 10), i }));
  // the crowd, row behind row, most holding up a little red book
  const crowd = A.live((c, f) => {
    for (let row = 0; row < 4; row++) {
      const r = rnd(40 + row), y0 = 206 + row * 18, s = 0.7 + row * 0.22, col = mix('#2c2c44', '#0c0c18', row / 3);
      for (let i = 0; i < 34 - row * 4; i++) {
        const x = r() * (W + 20) - 10, y = y0 + r() * 10, up = (f + i + row) % 8 < 4;
        oval(c, col, x, y - 22 * s, 5 * s, 6 * s);
        rect(c, mix(col, '#4c3c3c', 0.4), x - 4 * s, y - 27 * s, 8 * s, 2 * s);   // a cap
        poly(c, col, [[x - 12 * s, y + 30], [x - 9 * s, y - 14 * s], [x + 9 * s, y - 14 * s], [x + 12 * s, y + 30]]);
        if (r() > 0.4) {
          const hx = x + 9 * s, hy = y - (up ? 38 : 32) * s;
          stroke(c, col, [[x + 7 * s, y - 10 * s], [hx, hy]], 3 * s);
          rect(c, '#d8262c', hx - 2 * s, hy - 4 * s, 4 * s, 5 * s);
        }
      }
    }
  });
  return {
    tick(t) {
      flags.forEach(p => p.img.setTexture(redflag(A, Math.floor(t / 160 + p.i) % 4)).setY(150 + (p.i % 2) * 10 + Math.sin(t / 300 + p.i) * 2));
      zoomTo(A, 1 + 0.1 * ease(t / 9000), 240, 110);
    }
  };
}

// ---------------------------------------------------------------- shot 3: the rift over Tokyo

// A wooden house frame going up, w wide. lit: the sun side.
function frame(c, x, base, w, h, dark, lit) {
  for (let k = 0; k <= w; k += Math.max(10, w / 4)) { rect(c, dark, x + k, base - h, 3, h); rect(c, lit, x + k, base - h, 1, h); }
  rect(c, dark, x - 2, base - h, w + 6, 3); rect(c, dark, x - 2, base - h / 2, w + 6, 2);
  stroke(c, dark, [[x, base], [x + w / 2, base - h / 2]], 1);
  poly(c, dark, [[x - 6, base - h], [x + w / 2 + 1, base - h - 14], [x + w + 8, base - h]]);
  stroke(c, lit, [[x - 6, base - h], [x + w / 2 + 1, base - h - 14]], 1);
}

function tear(A) {
  A.image(A.bake('c29_tear_bg', W, H, c => {
    wash(c, ['#2c2c5c', '#5c4c7c', '#b86c6c', '#e8a070', '#f4c88c'], 0, 200);
    glow(c, '#ffe0a0', 400, 190, 140, 50, 0.9);
    const r = rnd(5);
    // the far city: new concrete blocks among old roofs, cranes over them
    for (let x = -6; x < W; x += 14 + r() * 20) {
      const h = 14 + r() * 36, w = 14 + r() * 22;
      if (r() > 0.5) { rect(c, '#5c4c64', x, 196 - h, w, h + 6); for (let wy = 200 - h; wy < 192; wy += 6) for (let wx = x + 3; wx < x + w - 3; wx += 5) if (r() > 0.7) rect(c, '#f4c88c', wx, wy, 2, 2); }
      else poly(c, '#5c4c64', [[x - 4, 196 - h * 0.4], [x + w / 2, 196 - h * 0.7], [x + w + 4, 196 - h * 0.4], [x + w, 202], [x, 202]]);
    }
    for (const x of [140, 330]) { rect(c, '#4c3c58', x, 120, 3, 80); rect(c, '#4c3c58', x - 30, 120, 70, 3); stroke(c, '#4c3c58', [[x + 30, 123], [x + 30, 150]], 1); }
    wash(c, ['#4c3a48', '#3c2c3c', '#241c29'], 200, H);
    // nearer: house frames going up, fresh timber catching the low sun
    frame(c, 20, 236, 70, 46, '#2c1c24', '#c88a5c');
    frame(c, 380, 230, 80, 52, '#2c1c24', '#c88a5c');
    // stacks of new boards and a cart
    for (let i = 0; i < 5; i++) rect(c, i % 2 ? '#8c5c3c' : '#a87048', 120, 240 - i * 3, 50, 3);
    oval(c, '#140c12', 145, 243, 32, 4);
    rect(c, '#1c1418', 300, 236, 34, 10); oval(c, '#0c080a', 306, 248, 5, 5); oval(c, '#0c080a', 328, 248, 5, 5);
    for (let i = 0; i < 40; i++) { const x = r() * W, y = 246 + r() * 26, s = 2 + r() * 4; poly(c, r() > 0.5 ? '#3c2c34' : '#2c2028', [[x - s, y], [x, y - s * 0.6], [x + s, y]]); }
  }));
  let now = 0;
  const CX = 240, CY = 86;
  A.live((c, f) => {
    // the clouds part and light pours down where the rift will open
    const k = ease(now / 1800);
    c.globalAlpha = 0.18 * k;
    poly(c, '#fff0d0', [[CX - 10, CY], [CX + 10, CY], [CX + 90, 240], [CX - 90, 240]]);
    c.globalAlpha = 1;
    riftTear(c, f, CX, CY, ease((now - 1200) / 1400));
  });
  const party = heroParty(A, { light: '#ffe0c0', ground: 236, land: 2600 });
  let flash = false;
  return {
    tick(t) {
      now = t;
      party.tick(t);
      if (!flash && t > 2500) { flash = true; A.scene.cameras.main.flash(360, 255, 220, 190); A.scene.cameras.main.shake(420, 0.007); }
      zoomTo(A, 1 + 0.1 * ease(t / 7000), 240, 150);
    }
  };
}

// ---------------------------------------------------------------- ending 1: the Pacific Rim at night

function skyline(A) {
  A.image(A.bake('c29_sky_bg', W, H, c => {
    wash(c, ['#0c0c2c', '#1c1c4c', '#3c2c5c', '#7c4c6c'], 0, 170);
    const r = rnd(33);
    for (let i = 0; i < 60; i++) rect(c, '#d8d8f0', r() * W, r() * r() * 90, 1, 1);
    // far towers, then nearer and taller ones, each with a lit and a shaded face
    const tower = (x, w, h, base, body, side, lit) => {
      rect(c, body, x, base - h, w, h);
      rect(c, side, x + w * 0.65, base - h, w * 0.35, h);
      for (let wy = base - h + 4; wy < base - 4; wy += 5) for (let wx = x + 2; wx < x + w - 2; wx += 4) if (r() < lit) rect(c, r() > 0.3 ? '#ffd890' : '#a8d8ff', wx, wy, 2, 2);
    };
    for (let x = -10; x < W; x += 16 + r() * 16) tower(x, 14 + r() * 12, 30 + r() * 50, 172, '#2c2848', '#221e3a', 0.25);
    for (const [x, w, h] of [[30, 34, 110], [90, 26, 80], [150, 40, 140], [250, 30, 96], [300, 44, 150], [380, 32, 120], [430, 40, 90]]) tower(x, w, h, 178, '#1c1a34', '#14122a', 0.4);
    // twin towers with spires, the tallest thing on the skyline
    for (const x of [196, 226]) { tower(x, 20, 160, 178, '#24223c', '#1a182e', 0.45); poly(c, '#24223c', [[x, 18], [x + 10, 4], [x + 20, 18]]); rect(c, '#c8c8d8', x + 9, -4, 2, 10); }
    rect(c, '#2c2a44', 214, 90, 14, 3);   // the bridge between them
    // the harbour, reflecting the lights in broken stripes
    wash(c, ['#141434', '#0c0c24', '#08081a'], 178, H);
    for (let i = 0; i < 160; i++) { const x = r() * W, y = 182 + r() * 70; c.globalAlpha = 0.5; rect(c, r() > 0.3 ? '#ffd890' : '#a8d8ff', x, y, 2 + r() * 6, 1); }
    c.globalAlpha = 1;
    // a tanker riding at anchor in the foreground
    poly(c, '#100e1c', [[60, 236], [330, 236], [344, 222], [52, 222]]);
    rect(c, '#5c1c1c', 56, 232, 280, 4);
    rect(c, '#1c1a2c', 270, 196, 40, 26); rect(c, '#1c1a2c', 280, 186, 20, 10);
    for (let x = 274; x < 306; x += 6) rect(c, '#ffd890', x, 202, 3, 2);
    for (let x = 80; x < 260; x += 30) { rect(c, '#2c2a3c', x, 216, 20, 6); }
    oval(c, '#08081a', 196, 240, 150, 5);
  }));
  // a plane crossing, its light blinking, and the harbour lights rippling
  A.live((c, f) => {
    const x = (f * 2.4) % 600 - 60;
    rect(c, '#c8c8d8', x, 40 + x * 0.04, 6, 1);
    if (f % 6 < 2) rect(c, '#ff4a4a', x + 6, 40 + x * 0.04, 2, 2);
    const r = rnd(f % 4 + 1);
    for (let i = 0; i < 30; i++) { c.globalAlpha = 0.4; rect(c, '#ffe8b0', r() * W, 184 + r() * 40, 3, 1); }
    c.globalAlpha = 1;
  });
  return { tick(t) { zoomTo(A, 1 + 0.08 * ease(t / 9000), 220, 120); } };
}

// ---------------------------------------------------------------- ending 2: sunset on the terraces

function terraces(A) {
  A.image(A.bake('c29_terr_bg', W, H, c => {
    wash(c, ['#3c3c7c', '#8c6c9c', '#e89a7c', '#f8c88c', '#fce0a8'], 0, 150);
    glow(c, '#fff4d0', 330, 120, 140, 50, 0.9);
    oval(c, '#fff8e0', 330, 122, 20, 18);
    // far hills, blue with distance
    for (let x = 0; x < W; x += 2) rect(c, '#7c6c9c', x, 118 + Math.round(10 * Math.sin(x / 40) + 6 * Math.sin(x / 13)), 2, 40);
    for (let x = 0; x < W; x += 2) rect(c, '#5c5080', x, 136 + Math.round(12 * Math.sin(x / 55 + 1)), 2, 40);
    // the terraces: each a curved strip of water that holds the sky, with a shaded bank below
    for (let k = 0; k < 7; k++) {
      const y = 150 + k * 17, amp = 6 + k * 1.5;
      for (let x = 0; x < W; x += 2) {
        const yy = y + Math.round(amp * Math.sin(x / (60 + k * 6) + k));
        rect(c, mix('#f8c88c', '#7c6c8c', k / 8), x, yy, 2, 12);   // water, the sky in it
        rect(c, mix('#5c7c3c', '#2c3c24', k / 7), x, yy + 12, 2, 5);   // the bank, in shade
        rect(c, '#c8d88c', x, yy - 1, 2, 1);   // its lit lip
        if ((x + k * 7) % 14 === 0) rect(c, '#4c6c2c', x, yy + 3, 1, 4);   // rice shoots
      }
    }
    // a farmer and a water buffalo walking home along a bank, dark against the glow
    const fy = 176, FX = 260;
    oval(c, '#1c141c', FX + 0, fy - 14, 14, 7); rect(c, '#1c141c', FX + -12, fy - 12, 4, 12); rect(c, '#1c141c', FX + 8, fy - 12, 4, 12);
    oval(c, '#1c141c', FX + 14, fy - 18, 5, 4); stroke(c, '#1c141c', [[FX + 16, fy - 22], [FX + 22, fy - 26]], 1);
    oval(c, '#1c141c', FX + 36, fy - 22, 4, 4); poly(c, '#1c141c', [[FX + 30, fy - 24], [FX + 36, fy - 31], [FX + 42, fy - 24]]);
    poly(c, '#1c141c', [[FX + 32, fy], [FX + 33, fy - 18], [FX + 39, fy - 18], [FX + 40, fy]]);
    stroke(c, '#1c141c', [[FX + 28, fy - 30], [FX + 46, fy - 14]], 1);   // a carrying pole
  }));
  A.live((c, f) => {   // glints moving on the water
    const r = rnd(7);
    for (let i = 0; i < 40; i++) { const x = (r() * W + f * 0.6) % W, k = r() * 7 | 0; c.globalAlpha = 0.5 * Math.abs(Math.sin(f / 6 + i)); rect(c, '#fff4d0', x, 152 + k * 17 + 6 * Math.sin(x / 60 + k), 4, 1); }
    c.globalAlpha = 1;
  });
  const CX = 240, CY = 70;
  let now = 0;
  A.live((c, f) => { riftTear(c, f, CX, CY, 1 - ease((now - 2600) / 1600)); });
  const party = heroParty(A, { light: '#ffe8c8', ground: 250 });
  return {
    tick(t) {
      now = t;
      party.tick(t);
      zoomTo(A, 1 + 0.08 * ease(t / 8000), 240, 140);
    }
  };
}

export default { ruins, gate, tear, skyline, terraces };

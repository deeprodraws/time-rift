// Chapter 24's animated shots: a 1930s rally of marching armies, London under
// the bombers in 1940, the rift opening between the searchlights, the ruins
// of 1945 and new flags rising over a world remade.
// Original art, painted in code. See src/core/anime.js for the kit.

import { rect, poly, oval, blob, curve, stroke, onto, rnd, wash } from '../core/anime.js';
import { W, H, ease, zoomTo, riftTear, heroParty } from './kit.js';
import { plume, fire, thread, mist, burst, cloud } from './smoke.js';

// ---------------------------------------------------------------- shared pieces

// A soft light, painted as rings of falling strength.
function glow(c, col, x, y, rx, ry, a = 0.5) {
  for (let i = 8; i >= 1; i--) { c.globalAlpha = a * (1 - i / 9) * 0.5; oval(c, col, x, y, rx * i / 8, ry * i / 8); }
  c.globalAlpha = 1;
}

// A searchlight beam from (x, y) leaning by angle a (0 is straight up).
function beam(c, x, y, a, len, w, col = '#e8ecff', alpha = 0.22) {
  const dx = Math.sin(a), dy = -Math.cos(a), nx = -dy, ny = dx;
  const ex = x + dx * len, ey = y + dy * len;
  c.globalAlpha = alpha;
  poly(c, col, [[x - nx * 2, y - ny * 2], [x + nx * 2, y + ny * 2], [ex + nx * w, ey + ny * w], [ex - nx * w, ey - ny * w]]);
  c.globalAlpha = alpha * 0.6;
  poly(c, '#ffffff', [[x, y], [ex + nx * w * 0.35, ey + ny * w * 0.35], [ex - nx * w * 0.35, ey - ny * w * 0.35]]);
  c.globalAlpha = 1;
}

// A row of rooftops and chimneys for the London skyline. lit: some windows glow.
function skyline(c, base, col, seed, lit, tall = 1) {
  const r = rnd(seed);
  let x = -10;
  while (x < W + 10) {
    const w = 22 + r() * 34, h = (18 + r() * 34) * tall;
    rect(c, col, x, base - h, w, h + 40);
    if (r() > 0.4) poly(c, col, [[x - 2, base - h], [x + w / 2, base - h - 10 * tall], [x + w + 2, base - h]]);
    for (let k = 0; k < 2; k++) if (r() > 0.4) rect(c, col, x + 4 + r() * (w - 10), base - h - 12 * tall, 4, 12 * tall);
    if (lit) for (let wy = base - h + 6; wy < base - 4; wy += 7) for (let wx = x + 4; wx < x + w - 4; wx += 7) if (r() > 0.93) rect(c, '#ffc870', wx, wy, 2, 3);
    x += w + r() * 4;
  }
}

// A twin-engine bomber from below, side on, 46 x 18.
function bomber(A, k) {
  return A.bake('c24_cs_bomber' + k, 46, 18, c => {
    poly(c, '#141420', [[2, 9], [10, 6], [40, 6], [46, 9], [40, 11], [8, 12]]);
    poly(c, '#141420', [[16, 8], [30, 8], [26, 1], [20, 1]]);
    poly(c, '#141420', [[16, 10], [30, 10], [26, 17], [20, 17]]);
    poly(c, '#141420', [[2, 9], [0, 3], [5, 3], [9, 8]]);
    rect(c, '#2c2c3c', 12, 7, 26, 1);
    if (k) rect(c, '#e8ecff', 40, 7, 2, 1);
  });
}

// ---------------------------------------------------------------- shot 1: the 1930s

// A marching soldier in grey seen from the side, 16 x 34. step: 0 or 1.
function marcher(A, step, col) {
  return A.bake(`c24_cs_march${step}${col}`, 16, 34, c => {
    oval(c, '#1c1820', 8, 6, 5, 3); rect(c, '#1c1820', 3, 6, 11, 2);          // helmet
    oval(c, '#c89478', 8, 10, 3, 3);
    rect(c, col, 4, 12, 8, 11);
    stroke(c, '#2c2420', [[13, 2], [11, 22]], 1);                               // rifle on the shoulder
    if (step) { stroke(c, col, [[6, 23], [3, 33]], 3); stroke(c, col, [[10, 23], [13, 33]], 3); }
    else { stroke(c, col, [[7, 23], [7, 33]], 3); stroke(c, col, [[9, 23], [10, 33]], 3); }
    rect(c, '#141014', 2, 32, 5, 2); rect(c, '#141014', 9, 32, 5, 2);
  }, { outline: '#0c0810' });
}

function march(A) {
  A.image(A.bake('c24_march_bg', W, H, c => {
    wash(c, ['#1a0c1c', '#3c1424', '#7c2828', '#c4502c', '#e88a3c'], 0, 170);
    const r = rnd(9);
    for (let i = 0; i < 40; i++) rect(c, '#f0c8a0', r() * W, r() * r() * 60, 1, 1);
    // a great hall and its columns on the skyline, with long red banners
    rect(c, '#28101c', 60, 96, 360, 74);
    poly(c, '#28101c', [[50, 98], [240, 70], [430, 98]]);
    for (let x = 76; x < 410; x += 26) { rect(c, '#40182a', x, 100, 10, 70); rect(c, '#5c2232', x, 100, 3, 70); }
    for (const x of [100, 178, 288, 366]) {
      rect(c, '#9c1c20', x, 102, 20, 56); onto(c, () => rect(c, '#c42a26', x, 102, 6, 56));
      poly(c, '#9c1c20', [[x, 158], [x + 10, 166], [x + 20, 158]]);
      rect(c, '#141014', x + 6, 120, 8, 8);
    }
    wash(c, ['#3c1820', '#24101a', '#140a12'], 168, H);
    // the parade ground in long lines toward the hall
    for (let i = 0; i < 9; i++) stroke(c, '#2c1420', [[240 + (i - 4) * 14, 170], [240 + (i - 4) * 70, H]], 1);
  }));
  // searchlights straight up, a wall of light
  A.live((c, f) => { for (let i = 0; i < 7; i++) beam(c, 70 + i * 57, 168, Math.sin(f / 30 + i) * 0.04 + (i - 3) * 0.05, 200, 14, '#ffe8c8', 0.12); });
  // rows of marchers crossing in front of the hall
  const rows = [];
  for (let row = 0; row < 3; row++) for (let i = 0; i < 16; i++) {
    const img = A.image(marcher(A, 0, ['#5c5c54', '#4c4c44', '#3c3c36'][row]), 0, 0).setScale(1 + row * 0.35);
    rows.push({ img, row, i });
  }
  // the crowd watching, dark against the light
  A.image(A.bake('c24_march_crowd', W, H, c => {
    const r = rnd(4);
    for (let i = 0; i < 70; i++) {
      const x = r() * W, y = 238 + r() * 30, s = 0.8 + r() * 0.5;
      oval(c, '#0c060c', x, y - 22 * s, 6 * s, 7 * s);
      poly(c, '#0c060c', [[x - 13 * s, y + 20], [x - 10 * s, y - 14 * s], [x + 10 * s, y - 14 * s], [x + 13 * s, y + 20]]);
      if (r() > 0.7) stroke(c, '#0c060c', [[x + 8 * s, y - 10 * s], [x + 16 * s, y - 34 * s]], 3);   // an arm raised
    }
  }));
  return {
    tick(t) {
      const step = Math.floor(t / 260) % 2;
      for (const m of rows) {
        const sp = 0.03 + m.row * 0.012, gap = 34 + m.row * 10;
        const x = ((m.i * gap + t * sp) % (16 * gap)) - 40;
        m.img.setTexture(marcher(A, (step + m.i) % 2, ['#5c5c54', '#4c4c44', '#3c3c36'][m.row]));
        m.img.setPosition(x, 150 + m.row * 26 - (m.i % 2));
      }
      zoomTo(A, 1 + 0.1 * ease(t / 9000), 240, 140);
    }
  };
}

// ---------------------------------------------------------------- shot 2: the Blitz

function blitz(A) {
  A.image(A.bake('c24_blitz_bg', W, H, c => {
    wash(c, ['#04050e', '#0c1028', '#1c1a3c', '#3c2440', '#6c3434'], 0, 200);
    const r = rnd(12);
    for (let i = 0; i < 90; i++) rect(c, '#c8ccf0', r() * W, r() * r() * 120, 1, 1);
    // fires glowing behind the far rooftops
    for (const [x, w] of [[90, 70], [300, 110], [430, 60]]) glow(c, '#ff7a2a', x, 176, w, 46, 0.9);
  }));
  // the docks are burning: black smoke lit from underneath, rolling away over the dome
  A.live((c, f) => {
    const night = { kind: 'city', light: [-0.1, 1], cols: ['#0d0b17', '#1d1726', '#35232e', '#5c3230', '#96482c'], glow: ['#5c1c18', '#c44a1c', '#ffa040'], reach: 0.42, heat: 0.8, life: 150 };
    plume(c, f, 96, 182, { ...night, h: 150, r0: 11, r1: 27, wind: 70, n: 21, seed: 3 });
    plume(c, f + 40, 432, 182, { ...night, h: 132, r0: 9, r1: 23, wind: 52, n: 19, seed: 8 });
    plume(c, f + 88, 312, 182, { ...night, h: 178, r0: 14, r1: 31, wind: 84, n: 24, seed: 5 });
    for (const [x, w, h, i] of [[90, 46, 30, 0], [304, 62, 40, 2], [344, 34, 26, 4], [430, 40, 28, 6]]) fire(c, f, x, 178, { w, h, seed: i, sparks: 7, wind: 6 });
  });
  A.image(A.bake('c24_blitz_city', W, H, c => {
    // the great dome and the far city
    skyline(c, 186, '#1a1424', 3, false, 0.8);
    oval(c, '#1a1424', 236, 140, 30, 26); rect(c, '#1a1424', 206, 140, 60, 46);
    rect(c, '#1a1424', 233, 100, 6, 18); oval(c, '#1a1424', 236, 100, 4, 5); rect(c, '#1a1424', 235, 90, 2, 6);
    for (const x of [186, 286]) { rect(c, '#1a1424', x - 6, 128, 12, 58); poly(c, '#1a1424', [[x - 7, 128], [x, 112], [x + 7, 128]]); }
    // the near street, darker, with a few blacked-out windows that leak light
    skyline(c, 232, '#0c0a14', 8, true, 1.3);
  }));
  // the fires catch the edges of the dome and the rooftops; shells burst among the planes
  A.live((c, f) => {
    const hot = (f * 5 % 7) < 4 ? '#c8582c' : '#a84424';
    for (let a = 0; a < 22; a++) { const k = -0.2 + a / 22 * 1.5; rect(c, hot, 236 + Math.sin(k) * 30, 140 - Math.cos(k) * 26, 2, 1); }
    rect(c, hot, 291, 128, 1, 46); rect(c, hot, 191, 128, 1, 30); rect(c, hot, 238, 102, 1, 14);
    for (let i = 0; i < 4; i++) {
      const T = f + i * 13, n = Math.floor(T / 52), k = (T % 52) / 52;
      burst(c, k, 60 + (n * 131 + i * 97) % 370, 26 + (n * 37 + i * 29) % 60, { kind: 'blast', r: 9, seed: n + i, n: 7, flash: 0.14, wind: 8, rise: 0.1, cols: ['#15131f', '#2a2634', '#484250', '#6c6470'] });
    }
    // sparks of the guns and a flash now and then
    if (f % 17 < 2) glow(c, '#fff0c0', 120 + (f * 37) % 260, 40 + (f * 13) % 50, 18, 12, 0.9);
  });
  // searchlights sweeping
  A.live((c, f) => { [[60, 0.5], [170, -0.2], [330, 0.3], [440, -0.45]].forEach(([x, a], i) => beam(c, x, 230, a + Math.sin(f / (16 + i * 3) + i) * 0.35, 260, 20)); });
  const planes = [0, 1, 2, 3, 4].map(i => A.image(bomber(A, i % 2), 0, 0).setScale(1 - (i % 3) * 0.2));
  // the near roof and chimney pots, the darkest thing in the shot
  A.image(A.bake('c24_blitz_near', W, H, c => {
    poly(c, '#06050a', [[-10, 246], [140, 222], [300, 236], [490, 214], [490, H], [-10, H]]);
    for (const [x, y] of [[60, 238], [96, 232], [372, 222]]) { rect(c, '#06050a', x, y - 22, 14, 24); for (let k = 0; k < 3; k++) rect(c, '#06050a', x + 1 + k * 4, y - 28, 3, 7); }
    stroke(c, '#3c2c34', [[-10, 246], [140, 222], [300, 236], [490, 214]], 1);
  }));
  return {
    tick(t) {
      planes.forEach((p, i) => p.setPosition(((t * (0.028 + i * 0.004) + i * 110) % 560) - 60, 30 + i * 16 + Math.sin(t / 700 + i) * 2));
      zoomTo(A, 1 + 0.08 * ease(t / 8000), 240, 120);
    }
  };
}

// ---------------------------------------------------------------- shot 3: the rift

function tear(A) {
  A.image(A.bake('c24_tear_bg', W, H, c => {
    wash(c, ['#04050e', '#0c0e26', '#1c1a3c', '#4c2c48'], 0, 210);
    const r = rnd(5);
    for (let i = 0; i < 70; i++) rect(c, '#c8ccf0', r() * W, r() * r() * 140, 1, 1);
    glow(c, '#ff7a2a', 380, 196, 90, 40, 0.8);
  }));
  A.live((c, f) => {          // the fire the raid left behind
    const night = { kind: 'city', light: [-0.1, 1], cols: ['#0d0b17', '#1b1626', '#30212e', '#56302f', '#8c442c'], glow: ['#5c1c18', '#c44a1c', '#ffa040'], reach: 0.4, life: 150 };
    plume(c, f, 386, 204, { ...night, h: 170, r0: 11, r1: 26, wind: 50, n: 22, seed: 6 }); plume(c, f + 60, 108, 204, { ...night, h: 120, r0: 6, r1: 17, wind: 40, n: 17, seed: 2 });
    fire(c, f, 384, 200, { w: 52, h: 34, seed: 1, wind: 5 }); fire(c, f, 106, 202, { w: 26, h: 22, seed: 4, wind: 5 });
  });
  A.image(A.bake('c24_tear_city', W, H, c => {
    const r = rnd(6);
    skyline(c, 206, '#141020', 21, true, 1);
    // a bombed street: broken walls, rubble, a fallen beam
    wash(c, ['#1c1620', '#100c14'], 210, H);
    poly(c, '#0a080e', [[0, 212], [40, 120], [54, 130], [62, 104], [88, 118], [92, 212]]);
    for (let y = 134; y < 200; y += 14) rect(c, '#2c1c24', 50, y, 18, 7);
    poly(c, '#0a080e', [[400, 212], [404, 140], [430, 126], [446, 150], [470, 118], [490, 120], [490, 212]]);
    for (let i = 0; i < 60; i++) { const x = r() * W, y = 214 + r() * 50, s = 2 + r() * 6; poly(c, r() > 0.5 ? '#3c2c34' : '#24181e', [[x - s, y], [x, y - s * 0.7], [x + s, y]]); }
    stroke(c, '#2c2026', [[120, 252], [200, 226]], 4);
  }));
  // the searchlights swing in and cross where the rift will open
  let now = 0;
  const CX = 240, CY = 86;
  A.live((c, f) => {
    const k = ease(now / 1600);
    [[40, 0.9], [150, 0.4], [330, -0.4], [440, -0.9]].forEach(([x, a], i) => {
      const toward = Math.atan2(CX - x, 228 - CY);
      beam(c, x, 228, a + (toward - a) * k + Math.sin(f / 12 + i) * 0.03 * (1 - k), 240, 18, '#e8ecff', 0.2 + 0.12 * k);
    });
    riftTear(c, f, CX, CY, ease((now - 1200) / 1400));
  });
  const party = heroParty(A, { light: '#d8dcff', ground: 236, land: 2600 });
  let flash = false;
  return {
    tick(t) {
      now = t;
      party.tick(t);
      if (!flash && t > 2500) { flash = true; A.scene.cameras.main.flash(360, 220, 210, 255); A.scene.cameras.main.shake(420, 0.007); }
      zoomTo(A, 1 + 0.1 * ease(t / 7000), 240, 150);
    }
  };
}

// ---------------------------------------------------------------- ending 1: 1945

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
  A.image(A.bake('c24_ruins_sky', W, H, c => {
    wash(c, ['#4c5c7c', '#8c8ca0', '#c8a898', '#e8c09c', '#f4d8a8'], 0, 190);
    for (const [x, y, s, k] of [[60, 26, 1.2, 9], [236, 44, 1.5, 17], [410, 22, 1.2, 3], [330, 78, 0.7, 14]]) cloud(c, x, y, s, ['#686c8c', '#9c8ca0', '#e0b8a4'], k, { light: [0.5, 0.5] });
    glow(c, '#fff0c8', 330, 168, 120, 46, 0.9);
    oval(c, '#fff4d8', 330, 166, 16, 14);
  }));
  // whole districts still burning, far off: tall pale columns that lean together
  A.live((c, f) => {
    const far = { kind: 'city', cols: ['#6c6478', '#8c7c88', '#b4988f', '#e8c09c'], glow: null, life: 190, rough: 0.5 };
    plume(c, f, 112, 178, { ...far, h: 96, r0: 4, r1: 13, wind: 50, n: 16, seed: 4, light: [1, 0.3] });
    plume(c, f + 70, 284, 180, { ...far, h: 128, r0: 5, r1: 17, wind: 66, n: 18, seed: 9, light: [0.5, 0.8] });
  });
  A.image(A.bake('c24_ruins_city', W, H, c => {
    // a far city with no roofs left
    const r = rnd(26);
    for (let x = -4; x < W; x += 12 + r() * 14) {
      const h = 10 + r() * 44, w = 10 + r() * 16;
      poly(c, '#6c5c6c', [[x, 182], [x, 182 - h], [x + w * 0.4, 182 - h + r() * 10], [x + w * 0.6, 182 - h - 6], [x + w, 182 - h + r() * 14], [x + w, 182]]);
      if (r() > 0.5) for (let wy = 186 - h; wy < 176; wy += 9) rect(c, '#f4d8a8', x + 3, wy, 3, 4);   // sky through the windows
    }
    wash(c, ['#5c4c54', '#3c3038', '#241c29'], 182, H);
  }));
  // the two nearest ruins are still alight inside
  const homes = [[404, 142, 30, 1], [204, 178, 18, 5]];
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
  A.image(A.bake('c24_ruins_near', W, H, c => {
    const r = rnd(31);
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
  }));
  // embers in the rubble, dust lying along the street, ash coming down, birds coming back
  A.live((c, f) => {
    for (const [x, , w, i] of homes) for (let k = 0; k < 16; k++) { const on = (f + k * 5 + i) % 13; rect(c, on < 4 ? '#ffc050' : on < 9 ? '#d85424' : '#7c2c20', x - w + (k * 37 % (w * 2)), 221 + (k * 23) % 11, 1 + k % 2, 1); }
    for (const [x, s] of [[330, 2], [128, 6]]) thread(c, f, x, 232, { h: 58, w: 4, wind: 18, sway: 6, light: [1, 0], seed: s, alpha: 0.75, cols: ['#5c4c54', '#8c7478', '#c8a494'] });
    mist(c, f, { y: 236, h: 11, speed: 0.3, seed: 8, gap: 0.42, alpha: 0.55, cols: ['#5c4a50', '#8c7068', '#c89c80'], light: [0.4, -1] });
    for (let i = 0; i < 34; i++) { const q = ((f * (0.5 + i % 3 * 0.2) + i * 19) % 130) / 130; rect(c, i % 5 ? '#b8a098' : '#ff9c50', (i * 53 + q * 70 + Math.sin(q * 9 + i) * 8) % W, i % 5 ? q * 240 : 220 - q * 190, 1, 1); }
    for (let i = 0; i < 5; i++) {
      const x = (f * 2 + i * 70) % 560 - 40, y = 60 + i * 9 + Math.sin(f / 3 + i) * 3, up = (f + i) % 4 < 2;
      stroke(c, '#2c2930', [[x - 5, y + (up ? -3 : 2)], [x, y], [x + 5, y + (up ? -3 : 2)]], 1);
    }
  });
  return { tick(t) { zoomTo(A, 1 + 0.08 * ease(t / 9000), 300, 160); } };
}

// ---------------------------------------------------------------- ending 2: new flags

// One flag on a pole, 40 x 90. kind: 'india', 'ghana', 'indonesia', 'blue'. wave: 0..3.
function flag(A, kind, wave) {
  return A.bake(`c24_flag_${kind}${wave}`, 44, 90, c => {
    rect(c, '#3c2c24', 2, 2, 3, 88); oval(c, '#e8c060', 3, 2, 2.5, 2.5);
    const band = (cols, ys) => cols.forEach((col, i) => {
      const pts = [];
      for (let x = 0; x <= 36; x += 3) pts.push([5 + x, 6 + ys[i] + Math.sin(x / 7 + wave * 1.5) * 2]);
      for (let x = 36; x >= 0; x -= 3) pts.push([5 + x, 6 + ys[i + 1] + Math.sin(x / 7 + wave * 1.5) * 2]);
      poly(c, col, pts);
    });
    if (kind === 'india') { band(['#f0902c', '#f8f4e8', '#2c8a3a'], [0, 8, 16, 24]); oval(c, '#1c2c8c', 23, 18 + Math.sin(18 / 7 + wave * 1.5) * 2, 3, 3); }
    if (kind === 'ghana') { band(['#c8262c', '#f0c040', '#2c8a3a'], [0, 8, 16, 24]); rect(c, '#141014', 21, 16 + Math.sin(18 / 7 + wave * 1.5) * 2, 4, 4); }
    if (kind === 'indonesia') band(['#c8262c', '#f8f4e8'], [0, 12, 24]);
    if (kind === 'blue') { band(['#4c8cd0'], [0, 24]); oval(c, '#f8f4e8', 23, 18 + Math.sin(18 / 7 + wave * 1.5) * 2, 5, 4); }
  }, { outline: '#1c1018' });
}

function flags(A) {
  A.image(A.bake('c24_flags_bg', W, H, c => {
    wash(c, ['#2c3c7c', '#6c74b0', '#e09a7c', '#f8c88c', '#fce0a8'], 0, 190);
    glow(c, '#fff4d0', 240, 190, 160, 60, 0.9);
    oval(c, '#fff8e0', 240, 192, 26, 20);
    // palms on one side, domes on the other: Africa and Asia in one dawn
    for (const x of [30, 70, 104]) { stroke(c, '#3c2c40', curve([[x, 200], [x + 4, 160], [x + 10, 120]]), 5, 3); for (const a of [-2.6, -2, -1.2, -0.5, 0.2]) stroke(c, '#3c2c40', curve([[x + 10, 120], [x + 10 + Math.cos(a) * 16, 116 + Math.sin(a) * 10], [x + 10 + Math.cos(a) * 28, 126 + Math.sin(a) * 6]]), 4, 1); }
    for (const [x, r] of [[380, 22], [430, 14], [348, 12]]) { rect(c, '#3c2c40', x - r, 178 - r, r * 2, r + 22); oval(c, '#3c2c40', x, 178 - r, r, r); rect(c, '#3c2c40', x - 1, 170 - r * 2, 2, 10); }
    wash(c, ['#5c3c4c', '#3c2834', '#24181e'], 198, H);
  }));
  // the crowd, waving
  const crowd = A.live((c, f) => {
    const r = rnd(8);
    for (let i = 0; i < 90; i++) {
      const x = r() * W, y = 226 + r() * 40, s = 0.7 + r() * 0.6, up = (f + i) % 6 < 3;
      oval(c, '#140c12', x, y - 22 * s, 5.5 * s, 6.5 * s);
      poly(c, '#140c12', [[x - 12 * s, y + 24], [x - 9 * s, y - 13 * s], [x + 9 * s, y - 13 * s], [x + 12 * s, y + 24]]);
      if (r() > 0.55) stroke(c, '#140c12', [[x + 7 * s, y - 10 * s], [x + (up ? 12 : 16) * s, y - 32 * s]], 3);
    }
  });
  const kinds = ['india', 'ghana', 'indonesia', 'blue', 'ghana', 'india'];
  const poles = kinds.map((k, i) => ({ k, img: A.image(flag(A, k, 0), 20 + i * 78, 300).setScale(1.3), x: 20 + i * 78 }));
  const CX = 240, CY = 70;
  let now = 0;
  A.live((c, f) => { riftTear(c, f, CX, CY, 1 - ease((now - 2600) / 1600)); });
  const party = heroParty(A, { light: '#ffe8c8', ground: 250 });
  return {
    tick(t) {
      now = t;
      poles.forEach((p, i) => {
        const k = ease((t - 300 - i * 260) / 900);
        p.img.setTexture(flag(A, p.k, Math.floor(t / 180 + i) % 4)).setPosition(p.x, 300 - (196 + (i % 2) * 14) * k);
      });
      crowd.setY(0);
      party.tick(t);
      zoomTo(A, 1 + 0.08 * ease(t / 8000), 240, 140);
    }
  };
}

export default { march, blitz, tear, ruins, flags };

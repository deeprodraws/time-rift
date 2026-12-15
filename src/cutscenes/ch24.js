// Chapter 24's animated shots: a 1930s rally of marching armies, London under
// the bombers in 1940, the rift opening between the searchlights, the ruins
// of 1945 and new flags rising over a world remade.
// Original art, painted in code. See src/core/anime.js for the kit.

import { rect, poly, oval, blob, curve, stroke, onto, rnd, wash } from '../core/anime.js';
import { W, H, ease, zoomTo, riftTear, heroParty } from './kit.js';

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
    // the great dome and the far city
    skyline(c, 186, '#1a1424', 3, false, 0.8);
    oval(c, '#1a1424', 236, 140, 30, 26); rect(c, '#1a1424', 206, 140, 60, 46);
    rect(c, '#1a1424', 233, 100, 6, 18); oval(c, '#1a1424', 236, 100, 4, 5); rect(c, '#1a1424', 235, 90, 2, 6);
    for (const x of [186, 286]) { rect(c, '#1a1424', x - 6, 128, 12, 58); poly(c, '#1a1424', [[x - 7, 128], [x, 112], [x + 7, 128]]); }
    // the near street, darker, with a few blacked-out windows that leak light
    skyline(c, 232, '#0c0a14', 8, true, 1.3);
  }));
  // smoke climbing from the fires
  A.live((c, f) => {
    for (let i = 0; i < 26; i++) {
      const src = [90, 300, 330, 430][i % 4], k = ((f * 0.7 + i * 11) % 90) / 90;
      c.globalAlpha = 0.35 * (1 - k);
      oval(c, i % 2 ? '#3c2c34' : '#5c3c3c', src + Math.sin(i + f / 20) * 10 + k * 40, 176 - k * 150, 10 + k * 26, 7 + k * 16);
    }
    c.globalAlpha = 1;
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

function ruins(A) {
  A.image(A.bake('c24_ruins_bg', W, H, c => {
    wash(c, ['#4c5c7c', '#8c8ca0', '#c8a898', '#e8c09c', '#f4d8a8'], 0, 180);
    glow(c, '#fff0c8', 330, 168, 120, 46, 0.9);
    oval(c, '#fff4d8', 330, 166, 16, 14);
    // a far city with no roofs left
    const r = rnd(17);
    for (let x = -4; x < W; x += 12 + r() * 14) {
      const h = 10 + r() * 44, w = 10 + r() * 16;
      poly(c, '#6c5c6c', [[x, 182], [x, 182 - h], [x + w * 0.4, 182 - h + r() * 10], [x + w * 0.6, 182 - h - 6], [x + w, 182 - h + r() * 14], [x + w, 182]]);
      if (r() > 0.5) for (let wy = 186 - h; wy < 176; wy += 9) rect(c, '#f4d8a8', x + 3, wy, 3, 4);   // sky through the windows
    }
    wash(c, ['#5c4c54', '#3c3038', '#241c24'], 182, H);
    // nearer shells of buildings, lit from behind
    for (const [x, w, h] of [[20, 70, 120], [180, 40, 70], [360, 90, 140]]) {
      poly(c, '#241c24', [[x, 230], [x, 230 - h], [x + w * 0.3, 230 - h - 8], [x + w * 0.5, 230 - h + 20], [x + w * 0.7, 230 - h + 6], [x + w, 230 - h + 30], [x + w, 230]]);
      rect(c, '#4c3a3c', x + w - 3, 236 - h, 3, h - 8);
      // blown-out holes where the sky shows through, no two alike
      for (let wy = 240 - h; wy < 214; wy += 18) for (let wx = x + 8; wx < x + w - 10; wx += 16) {
        if (r() < 0.45) continue;
        const hw = 4 + r() * 5, hh = 6 + r() * 6;
        poly(c, r() > 0.5 ? '#e8c09c' : '#c8a898', [[wx, wy + hh], [wx + r() * 2, wy + 1], [wx + hw * 0.6, wy + r() * 3], [wx + hw, wy + 2], [wx + hw, wy + hh]]);
      }
    }
    for (let i = 0; i < 90; i++) { const x = r() * W, y = 226 + r() * 44, s = 2 + r() * 7; poly(c, r() > 0.5 ? '#3c3038' : '#4c3c40', [[x - s, y], [x - s * 0.2, y - s * 0.8], [x + s, y]]); }
    // people clearing the rubble by hand
    for (const [x, s, bend] of [[140, 1, 1], [168, 0.9, 0], [262, 1.1, 1], [300, 1, 0]]) {
      const y = 238;
      oval(c, '#1c1418', x + (bend ? 4 : 0) * s, y - 26 * s, 4 * s, 4.5 * s);
      poly(c, '#1c1418', bend ? [[x - 6 * s, y], [x - 4 * s, y - 14 * s], [x + 6 * s, y - 24 * s], [x + 6 * s, y - 14 * s], [x + 4 * s, y]] : [[x - 6 * s, y], [x - 5 * s, y - 20 * s], [x + 5 * s, y - 20 * s], [x + 6 * s, y]]);
      if (!bend) stroke(c, '#1c1418', [[x + 5 * s, y - 18 * s], [x + 10 * s, y - 32 * s]], 2);
    }
    rect(c, '#1c1418', 186, 226, 22, 10); for (let i = 0; i < 4; i++) rect(c, '#4c3c40', 188 + i * 5, 222, 4, 4);   // a barrow of bricks
  }));
  // smoke still rising, birds coming back
  A.live((c, f) => {
    for (let i = 0; i < 14; i++) {
      const src = [60, 210, 400][i % 3], k = ((f * 0.5 + i * 13) % 80) / 80;
      c.globalAlpha = 0.3 * (1 - k);
      oval(c, '#6c6070', src + k * 50, 200 - k * 160, 8 + k * 22, 6 + k * 12);
    }
    c.globalAlpha = 1;
    for (let i = 0; i < 5; i++) {
      const x = (f * 2 + i * 70) % 560 - 40, y = 60 + i * 9 + Math.sin(f / 3 + i) * 3, up = (f + i) % 4 < 2;
      stroke(c, '#2c2430', [[x - 5, y + (up ? -3 : 2)], [x, y], [x + 5, y + (up ? -3 : 2)]], 1);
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

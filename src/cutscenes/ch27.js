// Chapter 27's animated shots: a Santiago kitchen radio at dawn in 1973, a rebel
// camp in the Cuban hills, a bare wall in a Mexico City plaza where the rift
// opens, the same wall painted at dusk, and the rift closing over it.
// Original art, painted in code. See src/core/anime.js for the kit.

import { rect, poly, oval, blob, curve, stroke, onto, rnd, wash, cloud } from '../core/anime.js';
import { W, H, ease, zoomTo, riftTear, heroParty } from './kit.js';

// ---------------------------------------------------------------- shared pieces

// A standing figure. hat: 'cap' 'beret' 'straw' 'helmet' or none. beard draws one.
function person(c, x, y, s, coat, o = {}) {
  const { hat, hatCol = '#2c3424', skin = '#c8906c', beard = false, rifle = false } = o;
  if (rifle) stroke(c, '#241a14', [[x + 7 * s, y - 34 * s], [x + 3 * s, y - 6 * s]], 2 * s);
  poly(c, coat, [[x - 7 * s, y], [x - 6 * s, y - 20 * s], [x, y - 23 * s], [x + 6 * s, y - 20 * s], [x + 7 * s, y]]);
  oval(c, skin, x, y - 28 * s, 4.5 * s, 5 * s);
  if (beard) blob(c, '#2a1c14', [[x - 5 * s, y - 29 * s], [x + 5 * s, y - 29 * s], [x + 4 * s, y - 23 * s], [x, y - 21 * s], [x - 4 * s, y - 23 * s]]);
  if (hat === 'cap') { rect(c, hatCol, x - 5 * s, y - 35 * s, 10 * s, 4 * s); rect(c, hatCol, x - 1 * s, y - 32 * s, 8 * s, 2 * s); }
  if (hat === 'beret') { oval(c, hatCol, x, y - 33 * s, 6 * s, 3 * s); rect(c, '#e8c048', x - 1, y - 34 * s, 2, 2); }
  if (hat === 'straw') { rect(c, '#d8c088', x - 9 * s, y - 32 * s, 18 * s, 2 * s); oval(c, '#d8c088', x, y - 34 * s, 5 * s, 3 * s); }
  if (hat === 'helmet') oval(c, hatCol, x, y - 32 * s, 6 * s, 4 * s);
}

// Bunting across the frame: a sagging cord with flags that sway on the beat.
function bunting(c, f, x0, y0, x1, y1, sag, seed) {
  const cols = ['#d8503a', '#f0c048', '#3a9a6a', '#4a7ad8', '#e87aa8', '#f4ece0'];
  const pts = [];
  for (let i = 0; i <= 24; i++) { const k = i / 24; pts.push([x0 + (x1 - x0) * k, y0 + (y1 - y0) * k + sag * 4 * k * (1 - k)]); }
  stroke(c, '#3c2c34', pts, 1);
  for (let i = 1; i < 24; i += 1) {
    const [x, y] = pts[i], sw = Math.sin(f / 3 + i * 0.9 + seed) * 2;
    poly(c, cols[(i + seed) % cols.length], [[x - 4, y], [x + 4, y], [x + sw, y + 9]]);
  }
}

// A jacaranda in bloom: a dark trunk and clouds of violet.
function jacaranda(c, x, y, s, seed) {
  stroke(c, '#3c2830', curve([[x, y], [x - 4 * s, y - 30 * s], [x + 6 * s, y - 52 * s]]), 7 * s, 3 * s);
  stroke(c, '#3c2830', [[x - 2 * s, y - 34 * s], [x - 22 * s, y - 50 * s]], 3 * s, 1);
  const r = rnd(seed);
  for (let i = 0; i < 26; i++) {
    const a = r() * Math.PI * 2, d = r() * 34 * s, px = x + Math.cos(a) * d * 1.3, py = y - 58 * s + Math.sin(a) * d * 0.7;
    oval(c, ['#5a3c8c', '#7a58b4', '#9a7ad0', '#b89ce0'][i % 4], px, py, 9 * s, 7 * s);
  }
}

// The National Palace style front: red stone, rows of windows, a balcony.
function palace(c, x0, x1, top, bot) {
  rect(c, '#9c4a3c', x0, top, x1 - x0, bot - top);
  onto(c, () => { const r = rnd(5); for (let i = 0; i < 160; i++) rect(c, r() > 0.5 ? '#b05a48' : '#84402e', x0 + r() * (x1 - x0), top + r() * (bot - top), 3, 2); });
  rect(c, '#e0d0b0', x0, top, x1 - x0, 4); rect(c, '#e0d0b0', x0, top + (bot - top) / 2, x1 - x0, 3);
  for (let x = x0 + 8; x < x1 - 10; x += 22) for (const k of [0.16, 0.6]) {
    const y = top + (bot - top) * k;
    rect(c, '#e0d0b0', x - 1, y - 1, 12, 20); rect(c, '#2c2034', x + 1, y + 1, 8, 16); rect(c, '#544c70', x + 1, y + 1, 3, 16);
  }
}

// ---------------------------------------------------------------- shot 1: the radio

function radioSet(A) {
  return A.bake('c27_cs_radioset', 170, 118, c => {
    blob(c, '#5a3420', curve([[6, 116], [4, 40], [24, 10], [85, 2], [146, 10], [166, 40], [164, 116]], true));
    onto(c, () => {
      blob(c, '#7c4a2c', curve([[14, 112], [12, 42], [30, 16], [85, 8], [140, 16], [158, 42], [156, 112]], true));
      for (let i = 0; i < 9; i++) stroke(c, '#6a3c22', curve([[16, 30 + i * 10], [80, 26 + i * 11], [156, 32 + i * 10]]), 1);
      rect(c, '#3c2014', 0, 104, 170, 14);
    });
    // the cloth speaker with its fretwork
    const cloth = curve([[38, 90], [36, 42], [54, 26], [85, 22], [116, 26], [134, 42], [132, 90]], true);
    blob(c, '#2a1810', curve([[32, 94], [30, 40], [50, 18], [85, 14], [120, 18], [140, 40], [138, 94]], true));
    poly(c, '#b8986c', cloth);
    for (let y = 26; y < 90; y += 3) for (let x = 40 + (y % 2) * 2; x < 131; x += 4) rect(c, '#a0805a', x, y, 2, 1);
    for (const x of [62, 85, 108]) rect(c, '#3c2014', x - 2, 22, 4, 68);
    stroke(c, '#3c2014', curve([[40, 60], [85, 42], [130, 60]]), 4);
    // the dial window and two knobs
    rect(c, '#2a1810', 30, 94, 110, 12); rect(c, '#f0d8a0', 32, 96, 106, 8);
    for (let x = 36; x < 136; x += 6) rect(c, '#7c5a34', x, 97, 1, x % 12 ? 2 : 4);
    for (const x of [18, 152]) { oval(c, '#2a1810', x, 100, 8, 8); oval(c, '#c8a060', x, 99, 6, 6); rect(c, '#2a1810', x - 1, 93, 2, 6); }
  }, { outline: true });
}

function radio(A) {
  // through the window: the Andes over the city at dawn
  A.image(A.bake('c27_cs_dawn', W, H, c => {
    wash(c, ['#1c1c44', '#5a3c6c', '#c46c6c', '#f8b880', '#ffe0a8'], 0, 150);
    oval(c, '#fff0c8', 380, 132, 16, 16);
    poly(c, '#6a5c84', curve([[220, 140], [270, 70], [300, 92], [340, 48], [380, 88], [420, 60], [470, 104], [480, 140]]));
    for (const [x, y] of [[270, 70], [340, 48], [420, 60]]) poly(c, '#f4ecf4', [[x - 14, y + 14], [x, y], [x + 16, y + 16], [x + 6, y + 12], [x - 2, y + 18]]);
    poly(c, '#4c3c5c', curve([[220, 150], [280, 110], [350, 124], [430, 104], [480, 120], [480, 160], [220, 160]]));
    const r = rnd(4);
    for (let i = 0; i < 40; i++) { const x = 240 + r() * 220, h = 8 + r() * 20; rect(c, i % 2 ? '#3a2c44' : '#2c2238', x, 150 - h, 10 + r() * 12, h); if (r() > 0.5) rect(c, '#ffd890', x + 3, 150 - h + 4, 2, 2); }
    rect(c, '#2c2230', 240, 150, 220, 20);
  }));
  // soldiers walking along the street below the window
  A.live((c, f) => {
    for (let i = 0; i < 5; i++) {
      const x = 470 - ((f * 1.2 + i * 26) % 260), y = 166;
      if (x < 252 || x > 448) continue;
      const step = (f + i * 3) % 6 < 3 ? 1 : 0;
      stroke(c, '#141018', [[x - 2, y], [x - 2 + step, y - 6]], 2); stroke(c, '#141018', [[x + 2, y], [x + 2 - step, y - 6]], 2);
      rect(c, '#1c2018', x - 3, y - 14, 7, 9); oval(c, '#1c2018', x, y - 17, 3, 3); oval(c, '#2c3424', x, y - 19, 4, 2);
      stroke(c, '#141018', [[x + 4, y - 20], [x + 3, y - 8]], 1);
    }
  });
  // the kitchen: dark wall, the window frame, curtains and the table
  A.image(A.bake('c27_cs_kitchen', W, H, c => {
    const wall = '#3c2a30';
    rect(c, wall, 0, 0, 250, H); rect(c, wall, 450, 0, 30, H); rect(c, wall, 250, 0, 200, 28); rect(c, wall, 250, 172, 200, 100);
    onto(c, () => { for (let x = 0; x < W; x += 18) rect(c, '#46323a', x, 0, 9, H); });
    rect(c, '#e8dcc4', 244, 22, 212, 6); rect(c, '#e8dcc4', 244, 170, 212, 6); rect(c, '#e8dcc4', 244, 22, 6, 154); rect(c, '#e8dcc4', 450, 22, 6, 154);
    rect(c, '#e8dcc4', 347, 26, 4, 146); rect(c, '#e8dcc4', 250, 96, 200, 4);
    for (const [x0, d] of [[230, 1], [470, -1]]) blob(c, '#c4572e', curve([[x0, 14], [x0 + d * 30, 16], [x0 + d * 22, 90], [x0 + d * 34, 186], [x0 - d * 4, 190]], true));
    for (const x of [236, 248, 452, 464]) stroke(c, '#9c3c20', curve([[x, 18], [x + 4, 100], [x - 2, 184]]), 2);
    rect(c, '#2c1c14', 220, 12, 260, 5);
    // a calendar on the wall: the month of the coup
    rect(c, '#f4ece0', 40, 40, 70, 84); rect(c, '#c4572e', 40, 40, 70, 18);
    for (let i = 0; i < 30; i++) rect(c, i === 10 ? '#c4572e' : '#9c8c84', 46 + (i % 7) * 9, 64 + (i / 7 | 0) * 11, 6, 6);
    // the table, near and wide
    poly(c, '#6a4428', [[-10, 196], [490, 186], [490, H], [-10, H]]);
    onto(c, () => { for (let i = 0; i < 14; i++) stroke(c, i % 2 ? '#5a3820' : '#7c5030', curve([[-10, 200 + i * 6], [240, 196 + i * 6.2], [490, 192 + i * 6.4]]), 1); });
    stroke(c, '#9c6c40', [[-10, 196], [490, 186]], 2);
    // the morning paper and a cup of coffee
    poly(c, '#e8e0d0', [[310, 214], [420, 204], [438, 250], [326, 262]]);
    for (let i = 0; i < 8; i++) stroke(c, '#8c8478', [[324 + i * 2, 226 + i * 4], [372 + i * 2, 222 + i * 4]], 1);
    rect(c, '#3c3438', 380, 214, 40, 18);
    oval(c, '#3c2014', 110, 236, 22, 7); rect(c, '#f4ece0', 92, 214, 36, 22); oval(c, '#f4ece0', 110, 236, 18, 6); oval(c, '#4c2c1c', 110, 214, 18, 5); oval(c, '#f4ece0', 132, 224, 7, 8); oval(c, wall, 132, 224, 4, 5);
  }, { outline: '#1c1018' }));
  const set = A.image(radioSet(A), 150, 92);
  let now = 0;
  A.live((c, f) => {
    for (let i = 0; i < 3; i++) {          // steam off the coffee
      const k = ((f + i * 7) % 20) / 20, x = 104 + i * 6 + Math.sin(f / 3 + i) * 4 * k;
      c.globalAlpha = 0.5 * (1 - k); stroke(c, '#f4ece0', [[x, 210 - k * 40], [x + 3, 204 - k * 40]], 2); c.globalAlpha = 1;
    }
    // the voice coming out of the speaker
    for (let i = 0; i < 4; i++) {
      const k = ((f + i * 4) % 16) / 16, R = 96 + k * 60;
      if ((now / 1000 | 0) % 5 === 4) continue;
      c.globalAlpha = 0.55 * (1 - k);
      for (const s of [-1, 1]) stroke(c, '#ffe6a8', curve([[235 + s * R * 0.9, 130 - 14 - k * 30], [235 + s * R, 146], [235 + s * R * 0.9, 162 + k * 30]]), 2);
      c.globalAlpha = 1;
    }
    c.globalAlpha = 0.25 + 0.15 * Math.sin(f / 2); rect(c, '#ffe6a8', 182, 188, 106, 8); c.globalAlpha = 1;   // the dial lamp
  });
  return {
    tick(t) {
      now = t;
      set.setY(92 + ((t / 140 | 0) % 7 === 0 ? 1 : 0));
      zoomTo(A, 1 + 0.16 * ease(t / 9000), 236, 150);
    }
  };
}

// ---------------------------------------------------------------- shot 2: the hills of Cuba

function sierra(A) {
  A.image(A.bake('c27_cs_sierra_bg', W, H, c => {
    wash(c, ['#060c20', '#122040', '#1c3a50', '#2c5054'], 0, 160);
    const r = rnd(11);
    for (let i = 0; i < 150; i++) rect(c, r() > 0.85 ? '#fff4d0' : '#9cb4d8', r() * W, r() * r() * 120, 1, 1);
    oval(c, '#f4f0d8', 390, 40, 15, 15); oval(c, '#c8d0c0', 386, 37, 4, 3); oval(c, '#c8d0c0', 395, 45, 3, 2);
    // three ridges of the Sierra Maestra, the moon on their edges
    const ridge = (pts, col, rim) => { poly(c, col, curve(pts).concat([[490, 200], [-10, 200]])); stroke(c, rim, curve(pts), 1); };
    ridge([[-10, 110], [60, 70], [120, 92], [190, 58], [260, 88], [330, 64], [400, 84], [490, 60]], '#1c3448', '#4c6c84');
    ridge([[-10, 128], [80, 96], [150, 118], [230, 90], [320, 116], [410, 94], [490, 110]], '#163024', '#3c6450');
    c.globalAlpha = 0.14;
    for (let i = 0; i < 26; i++) oval(c, '#9cb4c4', (i * 53) % W, 112 + (i * 7) % 18, 30 + (i * 13) % 30, 3 + (i % 3));
    c.globalAlpha = 1;
    ridge([[-10, 150], [70, 130], [160, 146], [250, 126], [350, 142], [430, 128], [490, 136]], '#0e2418', '#2c5038');
    for (let i = 0; i < 60; i++) { const x = r() * W, y = 132 + r() * 30; oval(c, i % 2 ? '#0a1c12' : '#143020', x, y, 6 + r() * 6, 4 + r() * 3); }
  }));
  // the clearing, the palms, a hammock and the rebels round the fire
  A.image(A.bake('c27_cs_sierra_camp', W, H, c => {
    poly(c, '#1a1c14', curve([[-10, 176], [100, 168], [240, 174], [380, 166], [490, 172]]).concat([[490, H], [-10, H]]));
    onto(c, () => { const r = rnd(3); for (let i = 0; i < 160; i++) rect(c, r() > 0.5 ? '#2a2a1c' : '#121208', r() * W, 172 + r() * 100, 3 + r() * 6, 1); });
    const palm = (x, y, top, lean) => {
      stroke(c, '#141810', curve([[x, y], [x + lean * 0.4, (y + top) / 2], [x + lean, top]]), 9, 5);
      const X = x + lean;
      for (const [dx, dy] of [[-46, 18], [-40, -8], [-14, -24], [16, -26], [42, -8], [46, 20]]) {
        const pts = curve([[X, top], [X + dx * 0.55, top + dy - 8], [X + dx, top + dy + 6]]);
        stroke(c, '#0c1810', pts, 8, 1); stroke(c, '#24402c', pts.map(([a, b]) => [a, b - 2]), 2, 1);
      }
    };
    palm(36, 214, 90, 20); palm(448, 206, 76, -18); palm(408, 196, 110, -8);
    // a hammock slung between the palms on the right
    stroke(c, '#5c4c34', curve([[410, 150], [432, 168], [452, 150]]), 3);
    for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; oval(c, '#4c4440', 246 + Math.cos(a) * 16, 228 + Math.sin(a) * 5, 4, 3); }
  }, { outline: '#06080a' }));
  // firelight on the ground, under the men
  A.live((c, f) => {
    const fl = 1 + Math.sin(f * 1.7) * 0.06 + ((f * 7) % 5) * 0.01;
    c.globalAlpha = 0.16; oval(c, '#ff9a3a', 246, 226, 130 * fl, 34 * fl); c.globalAlpha = 0.26; oval(c, '#ffb050', 246, 228, 64 * fl, 16 * fl); c.globalAlpha = 1;
  });
  // the rebels, seated round the fire: beards, caps, a beret, one on watch
  A.image(A.bake('c27_cs_rebels', W, H, c => {
    const seated = (x, y, s, coat, face, o) => {
      rect(c, '#2a2a1c', x - 2 * s * face, y - 3 * s, 14 * s, 4 * s);          // legs out toward the fire
      if (face > 0) rect(c, '#2a2a1c', x + 10 * s, y - 3 * s, 3 * s, 7 * s); else rect(c, '#2a2a1c', x - 13 * s, y - 3 * s, 3 * s, 7 * s);
      person(c, x, y, s, coat, o);
      onto(c, () => stroke(c, '#d8783c', [[x + face * 6 * s, y - 24 * s], [x + face * 7 * s, y - 2 * s]], 2 * s));
      oval(c, '#e89058', x + face * 3 * s, y - 28 * s, 1.5 * s, 3 * s);
    };
    // the legs sit on top of the body, so draw the body over a shorter coat
    seated(176, 228, 2.0, '#3c4430', 1, { hat: 'cap', beard: true, skin: '#5c3c2c' });
    seated(212, 238, 2.2, '#2c3424', 1, { hat: 'beret', hatCol: '#1c1c1c', beard: true, skin: '#5c3c2c' });
    seated(284, 238, 2.2, '#4c4c34', -1, { hat: 'cap', beard: true, skin: '#5c3c2c' });
    seated(318, 228, 2.0, '#343c2c', -1, { hat: 'straw', beard: true, skin: '#5c3c2c' });
    person(c, 392, 214, 2.0, '#2c3424', { hat: 'cap', beard: true, rifle: true, skin: '#4c3428' });
  }, { outline: '#06080a' }));
  let now = 0;
  A.live((c, f) => {
    // the fire itself, sparks and smoke
    for (let i = 0; i < 6; i++) {
      const h = 14 + ((f * 3 + i * 7) % 9) + (i % 2) * 6, x = 238 + i * 3.4;
      poly(c, i % 2 ? '#ff7a2a' : '#ffb848', [[x - 4, 228], [x + Math.sin(f + i) * 2, 228 - h], [x + 4, 228]]);
    }
    poly(c, '#fff0a0', [[243, 228], [247, 214 - (f % 3) * 2], [251, 228]]);
    for (let i = 0; i < 12; i++) {
      const k = ((f * 1.3 + i * 9) % 40) / 40, x = 246 + Math.sin(i * 2 + k * 6) * 10 * k, y = 214 - k * 90;
      if (k < 0.9) rect(c, i % 3 ? '#ffc060' : '#fff0c0', x, y, 1, 1);
    }
    for (let i = 0; i < 5; i++) {
      const k = ((f * 0.6 + i * 8) % 40) / 40;
      c.globalAlpha = 0.16 * (1 - k); oval(c, '#9c9ca8', 246 + k * 40 + Math.sin(k * 5 + i) * 6, 200 - k * 120, 6 + k * 18, 4 + k * 10); c.globalAlpha = 1;
    }
    // fireflies along the edge of the trees
    for (let i = 0; i < 14; i++) if ((f + i * 5) % 18 < 9) rect(c, '#d8f08a', (i * 61 + Math.sin(f / 6 + i) * 8) % W, 150 + (i * 13) % 30 + Math.sin(f / 4 + i) * 3, 1, 1);
  });
  return {
    tick(t) {
      now = t;
      zoomTo(A, 1.14 - 0.1 * ease(t / 8000), 246, 210);
    }
  };
}

// ---------------------------------------------------------------- shot 3: the blank wall

function plazaBack(A) {
  return A.bake('c27_cs_plaza_bg', W, H, c => {
    wash(c, ['#4c8cc8', '#8cc0dc', '#f0e4c4'], 0, 120);
    cloud(c, 80, 30, 1.1, ['#b4bcd0', '#f0ecec', '#fffcf4'], 5); cloud(c, 380, 22, 0.9, ['#b4bcd0', '#f0ecec', '#fffcf4'], 9);
    palace(c, -10, 200, 60, 150);
    // the cathedral's towers at the far end
    for (const x of [214, 248]) { rect(c, '#c8b49a', x, 40, 22, 110); rect(c, '#a8947a', x + 16, 40, 6, 110); oval(c, '#c8b49a', x + 11, 40, 11, 8); rect(c, '#3c3040', x + 7, 60, 8, 14); }
    rect(c, '#d8c4a8', 206, 90, 72, 60);
    wash(c, ['#c8b49a', '#b8a088'], 150, H);
    onto(c, () => { for (let i = 0; i < 18; i++) stroke(c, '#a89078', [[-10, 156 + i * 7], [490, 152 + i * 7.2]], 1); });
    jacaranda(c, 40, 170, 1.1, 3);
  }, { outline: '#24121e' });
}

// The great wall: bare plaster (or the finished mural) with the scaffold on it.
function muralWall(A, painted) {
  return A.bake(`c27_cs_wall${painted ? 1 : 0}`, 230, 170, c => {
    rect(c, '#e8dcc4', 0, 0, 230, 170); rect(c, '#c8b89c', 0, 0, 230, 8); rect(c, '#b8a88c', 0, 160, 230, 10);
    if (!painted) {
      onto(c, () => { const r = rnd(6); for (let i = 0; i < 40; i++) rect(c, '#d8ccb0', r() * 230, 8 + r() * 150, 4 + r() * 10, 1); });
      for (const [x, y] of [[40, 50], [130, 40], [80, 110]]) stroke(c, '#b8a88c', curve([[x, y], [x + 30, y - 10], [x + 60, y + 8]]), 1);   // the chalk lines of a sketch
      // the scaffold, the planks and the paint pots
      for (const x of [20, 110, 200]) rect(c, '#6a4a2a', x, 20, 5, 150);
      for (const y of [64, 118]) { rect(c, '#9c7444', 10, y, 210, 6); rect(c, '#6a4a2a', 10, y + 6, 210, 2); }
      for (const [x, col] of [[60, '#d8503a'], [76, '#f0c048'], [150, '#3a9a6a'], [166, '#4a7ad8']]) { rect(c, '#4c4c54', x, 108, 12, 10); rect(c, col, x + 1, 106, 10, 3); }
      return;
    }
    // the painted mural: land, schools, unity and faith, under one great sun
    wash(c, ['#f0b048', '#e8784a', '#c4572e'], 8, 70, 0, 230);
    oval(c, '#ffe07a', 115, 46, 30, 30); for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; stroke(c, '#ffe07a', [[115 + Math.cos(a) * 34, 46 + Math.sin(a) * 34], [115 + Math.cos(a) * 46, 46 + Math.sin(a) * 46]], 3, 1); }
    poly(c, '#4c8a3c', curve([[0, 90], [60, 70], [120, 84], [180, 66], [230, 80], [230, 160], [0, 160]]));
    for (let i = 0; i < 6; i++) stroke(c, '#3a6a2c', curve([[0, 100 + i * 10], [115, 90 + i * 12], [230, 98 + i * 10]]), 2);
    // farmers with corn on the left, a teacher and children with a book on the right
    for (const [x, s] of [[24, 1.6], [50, 1.8]]) { person(c, x, 150, s, '#e8dcc4', { hat: 'straw' }); for (let k = 0; k < 4; k++) oval(c, '#f0d048', x + 12, 104 + k * 6, 3, 4); stroke(c, '#5a8a3c', [[x + 12, 100], [x + 12, 132]], 2); }
    person(c, 190, 150, 1.8, '#4a7ad8', { skin: '#a06a4c' }); rect(c, '#f4ece0', 176, 108, 16, 12); stroke(c, '#c4572e', [[184, 108], [184, 120]], 1);
    for (const x of [206, 218]) person(c, x, 152, 1.1, '#d8503a', { skin: '#b07850' });
    // the people united, arm in arm, in the middle
    for (let i = 0; i < 5; i++) person(c, 84 + i * 15, 156, 1.5, ['#d8503a', '#3a9a6a', '#4a7ad8', '#f0c048', '#a868c8'][i], { skin: ['#c8906c', '#8c5c3c', '#b07850', '#d8a47c', '#7c4c34'][i] });
    stroke(c, '#7c4c34', [[78, 132], [150, 132]], 3);
    // a cross with rays above the crowd, and a dove
    rect(c, '#f4ece0', 112, 70, 6, 22); rect(c, '#f4ece0', 106, 76, 18, 5);
    blob(c, '#ffffff', [[150, 30], [160, 24], [172, 28], [162, 34], [176, 38], [160, 38]]);
    rect(c, '#5a3a24', 0, 0, 230, 3); rect(c, '#5a3a24', 0, 167, 230, 3);
  }, { outline: '#24121e' });
}

function mural(A) {
  A.image(plazaBack(A));
  A.image(muralWall(A, false), 228, 70);
  A.image(A.bake('c27_cs_plaza_near', W, H, c => {
    // the muralist, brush in hand, looking up at the wall
    person(c, 196, 246, 2.4, '#e8dcc4', { skin: '#a06a4c' });
    rect(c, '#2a1c14', 182, 168, 20, 4); oval(c, '#2a1c14', 192, 166, 8, 4);          // a felt hat
    stroke(c, '#7c5030', [[210, 200], [230, 168]], 2); rect(c, '#d8503a', 228, 164, 4, 5);
    // paint pots on the ground and a jacaranda in front
    for (const [x, col] of [[256, '#d8503a'], [272, '#f0c048'], [292, '#3a9a6a']]) { rect(c, '#4c4c54', x, 236, 14, 14); rect(c, col, x + 1, 234, 12, 3); }
    jacaranda(c, 452, 268, 1.6, 7);
  }, { outline: '#24121e' }));
  let now = 0, cut = null, party = null;
  const CX = 340, CY = 70;
  A.live((c, f) => {
    for (let i = 0; i < 18; i++) {          // jacaranda petals drifting down
      const k = ((f * 0.5 + i * 11) % 60) / 60, x = 380 + Math.sin(i * 3 + f / 8) * 30 - k * 160 + (i * 17) % 60, y = 120 + k * 150;
      rect(c, i % 2 ? '#b89ce0' : '#9a7ad0', x, y, 2, 1);
    }
    if (cut === null) return;
    const s = now - cut;
    riftTear(c, f, CX, CY, ease(s / 900));
  });
  return {
    tick(t, say) {
      now = t;
      if (say && say.line >= 1 && cut === null) { cut = t; A.scene.cameras.main.shake(400, 0.008); }
      if (cut !== null && !party && t - cut > 600) party = heroParty(A, { light: '#f0e0ff', land: t + 200 });
      if (party) party.tick(t);
      zoomTo(A, cut === null ? 1.04 + 0.08 * ease(t / 6000) : 1.12 - 0.12 * ease((t - cut) / 1200), 300, 140);
    }
  };
}

// ---------------------------------------------------------------- shot 4: the finished wall

function duskPlaza(A, near) {
  A.image(plazaBack(A));
  A.image(muralWall(A, true), 228, 70);
  const dusk = A.add(A.scene.add.rectangle(0, 0, W, H, 0x3a1c4a, 0.32).setOrigin(0));
  A.live((c, f) => {
    bunting(c, f, -10, 40, 236, 62, 18, 1);
    bunting(c, f, 236, 62, 490, 30, 20, 4);
    for (const x of [92, 470]) {            // lamps coming on
      c.globalAlpha = 0.22 + 0.05 * Math.sin(f / 4 + x); oval(c, '#ffd890', x, 126, 26, 22); c.globalAlpha = 1;
      rect(c, '#24202c', x - 1, 126, 3, 120); oval(c, '#fff0b8', x, 124, 4, 5);
    }
  });
  if (near) A.image(A.bake('c27_cs_crowd', W, H, c => {
    // people of the plaza looking up at the mural, backs to us
    const coats = ['#c4572e', '#3a6a8a', '#e8dcc4', '#6a4a7a', '#4c6a3c', '#d8a048', '#2c2c3c'];
    for (let i = 0; i < 16; i++) {
      const x = 10 + i * 30 + ((i * 13) % 11), y = 262 + (i % 3) * 6, s = 2.2 + (i % 3) * 0.2;
      person(c, x, y, s, coats[i % coats.length], { hat: i % 4 === 0 ? 'straw' : null, skin: ['#5a3c2c', '#3c2a20', '#4c3428'][i % 3] });
    }
  }, { outline: '#14081a' }));
  return dusk;
}

function plaza(A) {
  duskPlaza(A, true);
  return {
    tick(t) {
      const k = ease(t / 9000);
      zoomTo(A, 1.22 - 0.12 * k, 260 + 120 * k, 130);
    }
  };
}

// ---------------------------------------------------------------- shot 5: the rift closes

function rift(A) {
  duskPlaza(A, false);
  const CX = 340, CY = 70;
  let now = 0;
  A.live((c, f) => {
    riftTear(c, f, CX, CY, 1 - ease((now - 1100) / 1500));
    const k = (now - 2500) / 1400;
    if (k > 0 && k < 1) for (let i = 0; i < 34; i++) {
      const a = i * 2.4, R = 8 + k * (60 + (i * 37) % 120), s = (1 - k) * (2 + (i % 3) * 2);
      const x = CX + Math.cos(a) * R * 1.3, y = CY + Math.sin(a) * R * 0.8 + k * k * 30;
      poly(c, i % 3 ? '#c8a8ff' : '#fff4c0', [[x, y - s], [x + s * 0.7, y], [x, y + s], [x - s * 0.7, y]]);
    }
  });
  const party = heroParty(A, { light: '#ffd8b0' });
  let burst = false;
  return {
    tick(t) {
      now = t;
      party.tick(t);
      if (!burst && t > 2500) { burst = true; A.scene.cameras.main.flash(420, 201, 184, 255); A.scene.cameras.main.shake(500, 0.008); }
      zoomTo(A, 1 + 0.1 * ease(t / 7000), 300, 120);
    }
  };
}

export default { radio, sierra, mural, plaza, rift };

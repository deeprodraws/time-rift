// Chapter 23's animated shots: New York in the boom, three revolutions side by
// side, the ticker running wild as the rift opens, the city of banners and the
// rift closing under a gathering storm.
// Original art, painted in code. See src/core/anime.js for the kit.

import { rect, poly, oval, blob, curve, stroke, onto, rnd, wash } from '../core/anime.js';
import { cloud, mist } from './smoke.js';
import { W, H, ease, zoomTo, riftTear, heroParty } from './kit.js';

// ---------------------------------------------------------------- shared pieces

// A tower block with rows of windows, some lit. x is its left side, y its top.
function tower(c, x, y, w, base, body, lit, r, o = {}) {
  rect(c, body, x, y, w, base - y);
  onto(c, () => {
    rect(c, o.shade || '#00000033', x + w * 0.62, y, w * 0.38, base - y);
    for (let yy = y + 6; yy < base - 4; yy += 7) for (let xx = x + 3; xx < x + w - 3; xx += 5) {
      const on = r() < (o.on ?? 0.45);
      rect(c, on ? lit : '#1a1830', xx, yy, 2, 3);
    }
  });
  if (o.spire) { poly(c, body, [[x + w * 0.3, y], [x + w / 2, y - o.spire], [x + w * 0.7, y]]); rect(c, body, x + w / 2 - 1, y - o.spire - 10, 2, 10); }
  if (o.steps) for (let i = 1; i <= 3; i++) rect(c, body, x + i * 4, y - i * 6, w - i * 8, 6);
}

// A tiny figure for a crowd, seen from far off. s is its scale.
function tiny(c, x, y, s, coat, hat) {
  poly(c, coat, [[x - 3 * s, y], [x - 2.5 * s, y - 9 * s], [x, y - 10 * s], [x + 2.5 * s, y - 9 * s], [x + 3 * s, y]]);
  oval(c, '#d8a47c', x, y - 12 * s, 2 * s, 2.2 * s);
  if (hat === 'brim') { rect(c, '#1e1c24', x - 3.5 * s, y - 14 * s, 7 * s, 1 * s); rect(c, '#1e1c24', x - 2 * s, y - 16 * s, 4 * s, 2.5 * s); }
  if (hat === 'cap') rect(c, '#2a2a30', x - 2.5 * s, y - 15 * s, 5 * s, 2 * s);
  if (hat === 'sombrero') { oval(c, '#c8a060', x, y - 14 * s, 5 * s, 1.4 * s); oval(c, '#c8a060', x, y - 15.5 * s, 2 * s, 1.6 * s); }
}

// A flag on a pole that waves. cols run along the cloth from the pole.
function flag(c, x, y, w, h, cols, f, k = 1) {
  rect(c, '#2a2026', x - 1, y, 2, h * 3);
  for (let i = 0; i < w; i++) {
    const dy = Math.sin(i / 5 + f * 0.6 * k) * 2 * (i / w);
    rect(c, cols[Math.floor(i / w * cols.length)], x + 1 + i, y + dy, 1, h);
  }
}

// The banner of the strongmen in this game: an invented eye in a ring.
function banner(c, x, y, w, h) {
  rect(c, '#7a1418', x, y, w, h); rect(c, '#9a2026', x + 2, y, 3, h); rect(c, '#5a0c10', x + w - 3, y, 3, h);
  oval(c, '#1e1c22', x + w / 2, y + h * 0.36, w * 0.28, w * 0.28);
  oval(c, '#e8e4d8', x + w / 2, y + h * 0.36, w * 0.2, w * 0.2);
  oval(c, '#1e1c22', x + w / 2, y + h * 0.36, w * 0.1, w * 0.07);
  for (let i = 0; i < w; i += 6) poly(c, '#7a1418', [[x + i, y + h], [x + i + 3, y + h + 5], [x + i + 6, y + h]]);
}

// ---------------------------------------------------------------- shot 1: the boom

function boom(A) {
  A.image(A.bake('c23_boom_sky', W, H, c => {
    wash(c, ['#1c1448', '#4a2a6a', '#a84a6a', '#f08a5a', '#ffc878'], 0, 170);
    const r = rnd(5);
    for (let i = 0; i < 60; i++) rect(c, '#fff4e0', r() * W, r() * r() * 70, 1, 1);
    cloud(c, 120, 60, 1.2, ['#6a3a6a', '#b8607a', '#f0a080'], 4); cloud(c, 380, 44, 1.5, ['#6a3a6a', '#b8607a', '#f0a080'], 9);
  }));
  // searchlights over the skyline
  A.live((c, f) => {
    for (const [x, sp, ph] of [[120, 0.05, 0], [360, 0.04, 2]]) {
      const a = -Math.PI / 2 + Math.sin(f * sp + ph) * 0.5;
      poly(c, '#fff4d022', [[x - 3, 180], [x + 3, 180], [x + Math.cos(a + 0.06) * 320, 180 + Math.sin(a + 0.06) * 320], [x + Math.cos(a - 0.06) * 320, 180 + Math.sin(a - 0.06) * 320]]);
    }
  });
  A.image(A.bake('c23_boom_city', W, H, c => {
    const r = rnd(11);
    // far towers, then near ones
    for (let x = -10; x < W; x += 22) tower(c, x, 110 + (x * 13) % 40, 20, 200, '#3a2a4a', '#f0b070', r, { on: 0.25 });
    tower(c, 196, 34, 44, 200, '#4a3a58', '#ffd890', r, { spire: 26, steps: true, on: 0.5 });     // the tallest one
    tower(c, 60, 78, 46, 200, '#4a3450', '#ffd890', r, { steps: true });
    tower(c, 300, 66, 50, 200, '#52405e', '#ffd890', r, { steps: true, on: 0.55 });
    tower(c, 400, 92, 40, 200, '#463450', '#ffd890', r);
    // a radio mast on a roof, with its red light
    stroke(c, '#2a2030', [[426, 92], [432, 50], [438, 92]], 2); stroke(c, '#2a2030', [[428, 76], [436, 76]], 1); oval(c, '#ff4a4a', 432, 48, 2, 2);
    // the street
    rect(c, '#1e1a26', 0, 198, W, 72);
    rect(c, '#6a6474', 0, 196, W, 4); rect(c, '#8a8494', 0, 196, W, 1);
    rect(c, '#2a2432', 0, 200, W, 10);                                  // the sidewalk
    for (const x of [40, 160, 280, 400]) { oval(c, '#33283a', x, 206, 40, 7); oval(c, '#4a3634', x, 205, 24, 4); }  // lamp light on it
    rect(c, '#3e3846', 0, 210, W, 2);                                   // the kerb
    for (let x = 6; x < W; x += 32) rect(c, '#8a7a5a', x, 236, 16, 2);   // a painted line down the road
    for (const x of [40, 160, 280, 400]) {
      stroke(c, '#1a1620', [[x, 200], [x, 150]], 3);
      oval(c, '#ffd890', x - 6, 150, 4, 4); oval(c, '#ffd890', x + 6, 150, 4, 4); rect(c, '#1a1620', x - 8, 146, 16, 2);
    }
  }, { outline: '#120c1c' }));
  // jazz notes drift up from a club door
  A.live((c, f) => {
    for (let i = 0; i < 6; i++) {
      const k = ((f + i * 9) % 54) / 54, x = 96 + i * 4 + Math.sin(f / 6 + i) * 8, y = 196 - k * 90;
      if (k > 0.9) continue;
      rect(c, '#ffe0a0', x + 3, y - 7, 1, 7); rect(c, '#ffe0a0', x + 4, y - 7, 3, 1); oval(c, '#ffe0a0', x + 1, y, 2.5, 2);
    }
  });
  // a motor car crosses the street
  const car = A.image(A.bake('c23_boom_car', 70, 34, c => {
    poly(c, '#1a1a22', [[4, 24], [10, 14], [20, 12], [26, 2], [50, 2], [56, 12], [66, 16], [66, 26], [4, 26]]);
    onto(c, () => { rect(c, '#6a88a8', 30, 5, 8, 7); rect(c, '#6a88a8', 41, 5, 8, 7); rect(c, '#4a4a5a', 4, 20, 62, 1); });
    rect(c, '#fff4c0', 63, 17, 3, 3);
    for (const x of [16, 54]) { oval(c, '#0c0c10', x, 27, 6, 6); oval(c, '#8a8a96', x, 27, 2.5, 2.5); }
  }, { outline: '#0a0810' }), -80, 206);
  return {
    tick(t) {
      car.setX(-80 + ((t * 0.09) % (W + 160)));
      zoomTo(A, 1 + 0.08 * ease(t / 6000), 218, 120);
    }
  };
}

// ---------------------------------------------------------------- shot 2: three revolutions

function revolution(A) {
  const PW = W / 3;
  A.image(A.bake('c23_rev_panels', W, H, c => {
    const r = rnd(23);
    // Mexico: a dry plain at noon, a rider with the green, white and red
    wash(c, ['#f0c880', '#f8dca0', '#e8b878'], 0, 150, 0, PW);
    oval(c, '#fff4c0', 40, 40, 14, 14);
    poly(c, '#c88a58', curve([[-10, 150], [40, 128], [90, 140], [PW + 10, 124], [PW + 10, 160], [-10, 160]]));
    wash(c, ['#d8a868', '#b8844a'], 150, H, 0, PW);
    for (let i = 0; i < 4; i++) { const x = 20 + i * 38; rect(c, '#4a7a3a', x, 168 - (i % 2) * 6, 4, 22); rect(c, '#4a7a3a', x - 5, 174, 5, 3); rect(c, '#4a7a3a', x - 5, 168, 3, 8); rect(c, '#4a7a3a', x + 4, 172, 5, 3); rect(c, '#4a7a3a', x + 7, 166, 3, 8); }
    for (let i = 0; i < 9; i++) tiny(c, 30 + i * 14 + r() * 4, 238, 1.4, i % 2 ? '#f0e8d8' : '#c8b8a0', 'sombrero');
    // Russia: snow, onion domes and red flags
    wash(c, ['#4a5a8a', '#8a9ac0', '#c8d0e0'], 0, 160, PW, PW * 2);
    for (const [x, h] of [[PW + 40, 70], [PW + 80, 92], [PW + 120, 64]]) {
      rect(c, '#c8b8a8', x - 10, 160 - h, 20, h); oval(c, x % 2 ? '#3a7a5a' : '#c8a040', x, 160 - h - 6, 12, 12); poly(c, x % 2 ? '#3a7a5a' : '#c8a040', [[x - 4, 150 - h], [x, 136 - h], [x + 4, 150 - h]]);
      rect(c, '#e8d890', x - 1, 130 - h, 2, 8);
    }
    wash(c, ['#e8ecf4', '#c8d0e0'], 160, H, PW, PW * 2);
    for (let i = 0; i < 9; i++) tiny(c, PW + 18 + i * 15 + r() * 4, 240, 1.4, i % 3 ? '#3a3a44' : '#5a4a3a', 'cap');
    // China: an old city gate, students with white banners
    wash(c, ['#8a5a4a', '#c88a6a', '#e8b890'], 0, 150, PW * 2, W);
    rect(c, '#8a2a24', PW * 2 + 20, 90, 120, 60); poly(c, '#3a3a44', [[PW * 2 + 10, 92], [PW * 2 + 80, 66], [PW * 2 + 150, 92]]); rect(c, '#1e1820', PW * 2 + 66, 116, 28, 34);
    for (let x = PW * 2 + 26; x < PW * 2 + 140; x += 14) rect(c, '#c8a040', x, 98, 6, 8);
    wash(c, ['#b8a088', '#8a7460'], 150, H, PW * 2, W);
    for (let i = 0; i < 9; i++) tiny(c, PW * 2 + 18 + i * 15 + r() * 4, 240, 1.4, i % 2 ? '#e8e4d8' : '#3a3a4a', null);
    for (const x of [PW * 2 + 40, PW * 2 + 100]) { rect(c, '#2a2026', x, 196, 2, 30); rect(c, '#f4f0e8', x + 2, 198, 26, 12); for (let i = 0; i < 4; i++) rect(c, '#2a2026', x + 6 + i * 5, 201, 3, 6); }
    // thin dark lines between the panels
    for (const x of [PW, PW * 2]) { rect(c, '#1a1420', x - 2, 0, 4, H); rect(c, '#e8d8c0', x - 1, 0, 1, H); }
  }, { outline: '#1a1018' }));
  A.live((c, f) => {
    flag(c, 120, 110, 26, 14, ['#2a7a3a', '#f4f1e8', '#c8262c'], f);
    flag(c, PW + 30, 120, 24, 13, ['#c8262c', '#a81e24'], f, 1.3);
    flag(c, PW + 130, 116, 24, 13, ['#c8262c', '#a81e24'], f, 0.8);
    // dust in Mexico, snow in Russia
    c.save(); c.beginPath(); c.rect(0, 0, PW - 2, H); c.clip();
    mist(c, f, { x0: 0, x1: PW, y: 162, h: 13, speed: 1.1, seed: 2, gap: 0.25, alpha: 0.7, cols: ['#c08850', '#e0b074', '#f8dca4'] }); mist(c, f, { x0: 0, x1: PW, y: 250, h: 18, speed: 1.7, seed: 6, gap: 0.3, alpha: 0.65, cols: ['#b07c48', '#d8a468', '#f4d498'] });
    c.restore();
    for (let i = 0; i < 30; i++) { const x = (i * 37 + f * 2) % PW, y = 140 + ((i * 53) % 120); rect(c, '#f8e8c0aa', x, y, 2, 1); }
    for (let i = 0; i < 40; i++) { const x = PW + (i * 41 + Math.sin(f / 8 + i) * 6) % PW, y = (i * 29 + f * 2) % H; rect(c, '#ffffff', x, y, 2, 2); }
  });
  return { tick(t) { zoomTo(A, 1 + 0.05 * ease(t / 5000), 240, 135); } };
}

// ---------------------------------------------------------------- shot 3: the ticker

// A tiny 3 by 5 font for the numbers on the board.
const FONT = ['111101101101111', '010110010010111', '111001111100111', '111001111001111', '101101111001001', '111100111001111', '111100111101111', '111001001001001', '111101111101111', '111101111001111'];
function digits(c, v, x, y, col) {
  String(v).padStart(2, '0').split('').forEach((d, i) => {
    const g = FONT[+d];
    for (let k = 0; k < 15; k++) if (g[k] === '1') rect(c, col, x + i * 5 + (k % 3), y + Math.floor(k / 3), 1, 1);
  });
}

function ticker(A) {
  A.image(A.bake('c23_tick_room', W, H, c => {
    wash(c, ['#2a2430', '#3a3040', '#4a3c48'], 0, H);
    // the big board of prices, high on the wall
    rect(c, '#1a1a1e', 40, 24, 400, 120); rect(c, '#6a5a3a', 36, 20, 408, 4); rect(c, '#6a5a3a', 36, 144, 408, 4);
    for (let x = 50; x < 430; x += 64) for (let y = 34; y < 136; y += 18) rect(c, '#2a2a30', x, y, 56, 12);
    // tall windows and the city outside
    for (const x of [8, 452]) { rect(c, '#5a6a8a', x, 30, 20, 120); onto(c, () => { for (let y = 40; y < 150; y += 10) rect(c, '#ffd89066', x + 4, y, 3, 4); }); rect(c, '#2a2026', x + 9, 30, 2, 120); }
    rect(c, '#3a2a24', 0, 186, W, 84); rect(c, '#5a4030', 0, 186, W, 3);
  }, { outline: '#120c18' }));
  // prices that keep falling, in red
  A.live((c, f) => {
    for (let x = 50, i = 0; x < 430; x += 64) for (let y = 34; y < 136; y += 18, i++) {
      const v = Math.max(1, 99 - Math.floor((f * (1 + (i % 4))) / 3) - (i * 7) % 30);
      const red = (f + i) % 6 < 3;
      digits(c, v, x + 6, y + 3, red ? '#ff4a4a' : '#ffd060');
      poly(c, '#ff4a4a', [[x + 34, y + 3], [x + 42, y + 3], [x + 38, y + 9]]);
    }
  });
  // ticker tape pouring down
  A.live((c, f) => {
    for (let i = 0; i < 60; i++) {
      const x = (i * 71) % W + Math.sin(f / 5 + i) * 6, y = ((i * 43 + f * (3 + i % 3)) % (H + 40)) - 20;
      stroke(c, i % 4 ? '#f4f0e0' : '#d8d0b8', [[x, y], [x + Math.sin(i + f / 4) * 4, y + 8], [x + 2, y + 14]], 2);
    }
  });
  const CX = 240, CY = 84;
  let now = 0;
  A.live((c, f) => riftTear(c, f, CX, CY, ease((now - 2200) / 1600)));
  const party = heroParty(A, { light: '#f0d0b0', land: 3600 });
  let burst = false;
  return {
    tick(t) {
      now = t;
      party.tick(t);
      if (!burst && t > 2400) { burst = true; A.scene.cameras.main.shake(700, 0.006); }
      zoomTo(A, 1 + 0.1 * ease(t / 6000), 240, 90);
    }
  };
}

// ---------------------------------------------------------------- shot 4: the banners

function banners(A) {
  A.image(A.bake('c23_ban_hall', W, H, c => {
    wash(c, ['#0a0408', '#2a0a10', '#4a1418'], 0, 150);
    // the great grey hall with its columns
    rect(c, '#4a4a50', 60, 40, 360, 130); poly(c, '#5a5a60', [[50, 40], [240, 10], [430, 40]]);
    for (let x = 76; x < 410; x += 30) { rect(c, '#6a6a70', x, 52, 14, 118); rect(c, '#3a3a40', x + 10, 52, 4, 118); }
    for (const x of [96, 216, 336]) banner(c, x, 50, 48, 100);
    // a parade ground in hard stone
    wash(c, ['#3a3438', '#2a2428', '#1a1418'], 170, H);
    onto(c, () => { for (let y = 176; y < H; y += 12) rect(c, '#00000044', 0, y, W, 1); });
  }, { outline: '#0a0608' }));
  // two searchlights sweeping
  A.live((c, f) => {
    for (const [x, ph] of [[40, 0], [440, 3]]) {
      const a = -Math.PI / 2 + Math.sin(f * 0.04 + ph) * 0.55;
      poly(c, '#fff4e02a', [[x - 3, 260], [x + 3, 260], [x + Math.cos(a + 0.07) * 400, 260 + Math.sin(a + 0.07) * 400], [x + Math.cos(a - 0.07) * 400, 260 + Math.sin(a - 0.07) * 400]]);
    }
  });
  // rows of marchers, all in step
  A.live((c, f) => {
    const step = Math.floor(f / 2) % 2;
    for (let row = 0; row < 4; row++) for (let i = 0; i < 18; i++) {
      const s = 1.2 + row * 0.25, y = 196 + row * 18, x = ((i * 28 + f * 2 + row * 9) % (W + 60)) - 30;
      tiny(c, x, y - step * (i % 2), s, '#2a2a30', 'cap');
      rect(c, '#1a1a20', x - 2 * s + step * s, y, 1.5 * s, 2 * s);
    }
  });
  return { tick(t) { zoomTo(A, 1 + 0.06 * ease(t / 6000), 240, 110); } };
}

// ---------------------------------------------------------------- shot 5: the seal

function seal(A) {
  A.image(A.bake('c23_seal_sky', W, H, c => {
    wash(c, ['#0a0a14', '#1e1e2e', '#3a3448', '#5a4a5a'], 0, 190);
    for (const [x, y, s, sd] of [[60, 40, 1.6, 2], [200, 30, 2, 5], [360, 50, 1.8, 7], [460, 80, 1.4, 3], [130, 90, 1.3, 6]]) cloud(c, x, y, s, ['#141420', '#2a2836', '#4a4656'], sd);
    // the skyline in silhouette, with a few windows still lit
    const r = rnd(41);
    for (let x = -10; x < W; x += 26) { const h = 30 + (x * 17) % 50; rect(c, '#0c0a12', x, 200 - h, 24, h); if (r() < 0.6) rect(c, '#ffc870', x + 6 + r() * 10, 206 - h + r() * 20, 2, 3); }
    wash(c, ['#14101c', '#0a0810'], 200, H);
  }));
  // lightning far off
  A.live((c, f) => {
    if (f % 40 > 2) return;
    const x0 = 80 + (f * 37) % 320;
    stroke(c, '#e8e0ff', [[x0, 20], [x0 - 8, 50], [x0 + 4, 64], [x0 - 6, 100]], 2, 1);
  });
  const CX = 240, CY = 80;
  let now = 0;
  A.live((c, f) => {
    riftTear(c, f, CX, CY, 1 - ease((now - 1000) / 1500));
    const k = (now - 2400) / 1400;
    if (k > 0 && k < 1) for (let i = 0; i < 30; i++) {
      const a = i * 2.4, R = 8 + k * (60 + (i * 37) % 110), s = (1 - k) * (2 + (i % 3) * 2);
      const x = CX + Math.cos(a) * R * 1.3, y = CY + Math.sin(a) * R * 0.8;
      poly(c, i % 3 ? '#c8a8ff' : '#fff4c0', [[x, y - s], [x + s * 0.7, y], [x, y + s], [x - s * 0.7, y]]);
    }
  });
  const party = heroParty(A, { light: '#c8c0e0' });
  let burst = false;
  return {
    tick(t) {
      now = t;
      party.tick(t);
      if (!burst && t > 2400) { burst = true; A.scene.cameras.main.flash(420, 201, 184, 255); A.scene.cameras.main.shake(500, 0.008); }
      zoomTo(A, 1 + 0.1 * ease(t / 7000), 240, 110);
    }
  };
}

export default { boom, revolution, ticker, banners, seal };

// Chapter 23's animated shots: New York in the boom, three revolutions side by
// side, the ticker running wild as the rift opens, the city of banners and the
// rift closing under a gathering storm.
// Original art, painted in code. See src/core/anime.js for the kit.

import { rect, poly, oval, blob, curve, stroke, onto, rnd, wash, cloud } from '../core/anime.js';
import { W, H, ease, zoomTo, riftTear, heroParty } from './kit.js';
import { boom } from './ch23boom.js';
import { revolution } from './ch23rev.js';

// ---------------------------------------------------------------- shared pieces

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

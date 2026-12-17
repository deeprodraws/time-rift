// Chapter 29's animated shots: East Asia in ruins in 1945, the crowds before
// the Gate of Heavenly Peace, the rift opening over a Tokyo being rebuilt,
// the towers of the Pacific Rim at night and the sun going down over the
// rice terraces as the rift closes.
// Original art, painted in code. See src/core/anime.js for the kit.

import { rect, poly, oval, blob, curve, stroke, onto, rnd, wash, mix } from '../core/anime.js';
import { W, H, ease, zoomTo, riftTear, heroParty } from './kit.js';
import { ruins } from './ch29ruins.js';
import { gate } from './ch29gate.js';
import { tear } from './ch29tokyo.js';

// ---------------------------------------------------------------- shared pieces

// A soft light, painted as rings of falling strength.
function glow(c, col, x, y, rx, ry, a = 0.5) {
  for (let i = 8; i >= 1; i--) { c.globalAlpha = a * (1 - i / 9) * 0.5; oval(c, col, x, y, rx * i / 8, ry * i / 8); }
  c.globalAlpha = 1;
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

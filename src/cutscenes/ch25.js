// Chapter 25's animated shots: the planet tied together by satellites and jet
// routes, a rooftop dish in Kerala, the rift tearing out of a television, the
// two faces of the new world and one shared sky at the end.
// Original art, painted in code. See src/core/anime.js for the kit.

import { rect, poly, oval, blob, curve, stroke, onto, rnd, wash } from '../core/anime.js';
import { cloud, plume, mist } from './smoke.js';
import { W, H, ease, zoomTo, riftTear, heroParty } from './kit.js';
import { orbit } from './ch25orbit.js';
import { kerala } from './ch25kerala.js';

// ---------------------------------------------------------------- shared pieces

const STARS = (c, seed, n, y1 = H) => {
  const r = rnd(seed);
  for (let i = 0; i < n; i++) rect(c, r() > 0.85 ? '#fff4d8' : '#8c9cd8', r() * W, r() * y1, r() > 0.95 ? 2 : 1, 1);
};

// A small standing figure seen from a distance, for crowds and rooftops.
function figure(c, x, y, s, coat, skin = '#b07850', hair = '#1c1418') {
  poly(c, coat, [[x - 6 * s, y], [x - 5 * s, y - 18 * s], [x, y - 21 * s], [x + 5 * s, y - 18 * s], [x + 6 * s, y]]);
  oval(c, skin, x, y - 25 * s, 4 * s, 4.5 * s);
  oval(c, hair, x, y - 28 * s, 4.2 * s, 2.4 * s);
}

// ---------------------------------------------------------------- shot 3: the rift

function rift(A) {
  A.image(A.bake('c25_rift_room', W, H, c => {
    // a front room at night lit only by the set
    wash(c, ['#141428', '#1c1c38', '#24203c'], 0, 186);
    for (let y = 8; y < 186; y += 24) rect(c, '#1a1a34', 0, y, W, 2);
    for (const [rx, ry, col] of [[170, 120, '#1e2242'], [130, 92, '#22284c'], [96, 70, '#283058']]) oval(c, col, 240, 96, rx, ry);   // the set's glow on the wall
    rect(c, '#2c2440', 40, 30, 70, 56); rect(c, '#3c4c7c', 44, 34, 62, 48);       // a window with the night outside
    for (let i = 0; i < 8; i++) rect(c, '#8c9cd8', 46 + (i * 23) % 58, 38 + (i * 11) % 40, 1, 1);
    rect(c, '#2c2440', 74, 34, 2, 48); rect(c, '#2c2440', 44, 56, 62, 2);
    rect(c, '#3c2c34', 400, 40, 44, 60); rect(c, '#e8c890', 404, 44, 36, 52);    // a framed calendar
    for (let y = 58; y < 92; y += 7) for (let x = 407; x < 436; x += 6) rect(c, '#a8845c', x, y, 4, 4);
    wash(c, ['#3c2c34', '#24182c', '#140c1c'], 186, H);
    for (let x = -40; x < W; x += 30) stroke(c, '#2c2034', [[240 + (x - 240) * 0.3, 186], [x, H]], 1);
    // the cabinet and the set
    rect(c, '#4c3424', 150, 150, 180, 40); rect(c, '#6c4c34', 150, 150, 180, 4); rect(c, '#2c1c14', 156, 160, 80, 26); rect(c, '#2c1c14', 244, 160, 80, 26);
    rect(c, '#2c2c3c', 170, 46, 140, 104); rect(c, '#4c4c5c', 170, 46, 140, 4); rect(c, '#1c1c2c', 300, 46, 10, 104);
    rect(c, '#101018', 180, 54, 104, 80);
    for (const [x, col] of [[292, '#c8a84c'], [292, '#8c8c9c']]) oval(c, col, x + 2, col === '#c8a84c' ? 70 : 90, 4, 4);
    stroke(c, '#5c5c6c', [[220, 46], [196, 18]], 2); stroke(c, '#5c5c6c', [[250, 46], [276, 16]], 2);
  }, { outline: '#0c0814' }));
  const CX = 232, CY = 94;
  let now = 0;
  A.live((c, f) => {
    // static on the screen, with a song breaking through now and then
    const r = rnd(f + 1), open = ease((now - 1200) / 1600);
    for (let y = 56; y < 132; y += 2) for (let x = 182; x < 282; x += 4) { const v = r(); rect(c, v > 0.66 ? '#e8ecf4' : v > 0.33 ? '#8c90a4' : '#3c3c4c', x, y, 4, 2); }
    if (now < 1100 && f % 7 < 4) {             // a singer on a far-off stage flickers through
      rect(c, '#c84c8c', 184, 58, 96, 72); for (let i = 0; i < 5; i++) rect(c, '#ffd0e8', 190 + i * 20, 60, 6, 50 - i % 2 * 12);
      figure(c, 232, 128, 1.7, '#ffe070', '#c88c64', '#2c1c24'); stroke(c, '#2c2c34', [[238, 92], [243, 82]], 2);
    }
    // the set's cold light on the walls and floor
    c.globalAlpha = 0.07 + 0.03 * (f % 3);
    poly(c, '#bcd8ff', [[180, 190], [284, 190], [360, H], [100, H]]); c.globalAlpha = 1;
    riftTear(c, f, CX, CY, open * 1.25);
  });
  const party = heroParty(A, { light: '#c8dcff', land: 2600 });
  let flashed = false;
  return {
    tick(t) {
      now = t;
      party.tick(t);
      if (!flashed && t > 2400) { flashed = true; A.scene.cameras.main.flash(380, 200, 220, 255); A.scene.cameras.main.shake(400, 0.006); }
      zoomTo(A, 1.12 - 0.12 * ease(t / 3000), CX, CY);
    }
  };
}

// ---------------------------------------------------------------- shot 4: two faces

function planet(A) {
  A.image(A.bake('c25_two_bg', W, H, c => {
    // left: a new skyline of glass towers and cranes in clear morning light
    wash(c, ['#4c8cd8', '#94c8ec', '#e4f0f0'], 0, 170);
    cloud(c, 80, 40, 1.1, ['#b8c8e0', '#f0f4f8', '#ffffff'], 5);
    for (const [x, w, h, col] of [[10, 26, 96, '#7ca4c8'], [40, 18, 130, '#a8c8e0'], [62, 30, 84, '#5c84b0'], [96, 20, 150, '#c8dcec'], [120, 26, 110, '#7c9cc0'], [150, 22, 70, '#94b4d0'], [176, 30, 120, '#6c94bc']]) {
      rect(c, col, x, 170 - h, w, h); rect(c, '#f4fbff', x, 170 - h, 3, h); rect(c, '#2c4c74', x + w - 4, 170 - h, 4, h);
      for (let y = 176 - h; y < 166; y += 6) rect(c, '#e8f4ff', x + 4, y, w - 10, 1);
    }
    poly(c, '#c8dcec', [[96, 20], [106, 6], [116, 20]]); rect(c, '#c8dcec', 105, -4, 2, 12);
    for (const [x, top, arm] of [[132, 40, 60], [196, 58, -48]]) {      // tower cranes
      for (let y = top; y < 170; y += 6) { stroke(c, '#d8743c', [[x, y], [x + 5, y + 6]], 1); stroke(c, '#d8743c', [[x + 5, y], [x, y + 6]], 1); }
      rect(c, '#d8743c', x - 1, top, 2, 170 - top); rect(c, '#d8743c', x + 5, top, 2, 170 - top);
      rect(c, '#d8743c', Math.min(x, x + arm), top - 3, Math.abs(arm) + 6, 3); rect(c, '#3c3c4c', x - 2, top - 8, 10, 6);
    }
    wash(c, ['#8c9cac', '#6c7c8c', '#4c5868'], 170, H);
    for (let x = 0; x < 240; x += 20) rect(c, '#e8d890', x + 4, 200, 12, 2);
    // right: smokestacks and coal under a yellow-grey sky
    c.save(); c.beginPath(); c.moveTo(262, 0); c.lineTo(W, 0); c.lineTo(W, H); c.lineTo(222, H); c.closePath(); c.clip();
    const right = (x, y) => x > 262 - (y / H) * 40;
    for (let y = 0; y < H; y++) for (let x = 222; x < W; x++) if (right(x, y)) {
      const k = y / H; c.fillStyle = y < 170 ? ['#8c8460', '#a89c70', '#b8a878', '#a89468'][Math.min(3, Math.floor(k * 5))] : ['#5c5040', '#4c4034', '#3c3028'][Math.min(2, Math.floor((y - 170) / 34))];
      c.fillRect(x, y, 1, 1);
    }
    for (const [x, w, h] of [[270, 40, 46], [320, 60, 64], [392, 50, 52], [446, 40, 40]]) {
      rect(c, '#4c443c', x, 170 - h, w, h); rect(c, '#6c6050', x, 170 - h, w, 3);
      for (let i = x + 4; i < x + w - 6; i += 10) rect(c, '#ffb05c', i, 150 - h * 0.3, 5, 4);
    }
    for (const [x, h] of [[300, 120], [356, 140], [418, 110]]) { rect(c, '#5c4c44', x, 170 - h, 10, h); rect(c, '#a8343c', x, 176 - h, 10, 4); rect(c, '#3c3430', x - 1, 170 - h, 12, 3); }
    for (let i = 0; i < 6; i++) {          // coal heaps with a dull sheen and a few lumps
      const x = 250 + i * 40, top = 212 - (i % 3) * 6 - (i % 2) * 4;
      blob(c, '#1c1c1c', [[x, H], [x + 12, top + 6], [x + 34, top], [x + 50, H]]);
      blob(c, '#34343c', [[x + 12, top + 10], [x + 26, top + 2], [x + 34, top + 4], [x + 22, top + 14]]);
      const r = rnd(i + 40); for (let k = 0; k < 14; k++) rect(c, r() > 0.5 ? '#5c5c64' : '#0c0c0c', x + 8 + r() * 36, top + 10 + r() * 40, 2, 1);
    }
    c.restore();
    for (let y = 0; y < H; y++) for (let x = 222; x < W; x++) if (right(x, y) && !right(x - 1, y)) { rect(c, '#1c0c1c', x - 3, y, 6, 1); rect(c, '#f4e4b0', x - 1, y, 2, 1); }
  }));
  A.live((c, f) => {
    for (const [x, h, p] of [[423, 110, 9], [361, 140, 4], [305, 120, 0]]) plume(c, f + p * 7, x, 169 - h, { h: 64, r0: 5, r1: 23, wind: 128, bend: 1.2, n: 22, life: 120, seed: p, fade: 0.6, light: [-0.7, -0.6], cols: ['#221f1e', '#3f3a35', '#655d50', '#968a6c', '#c4b684'] });
  });
  const r = A.live((c, f) => {
    c.save(); c.beginPath(); c.moveTo(264, 0); c.lineTo(W, 0); c.lineTo(W, 176); c.lineTo(238, 176); c.closePath(); c.clip();
    mist(c, f, { x0: 262, x1: W, y: 156, h: 20, speed: 0.35, seed: 4, gap: 0.2, alpha: 0.5, cols: ['#746a4c', '#9c9064', '#c8b880'] });      // smog lying between the works
    c.restore();
    // haze that thickens over the factories
    c.globalAlpha = 0.16; for (let i = 0; i < 4; i++) { const y = 40 + i * 30 + Math.sin(f / 9 + i) * 4; poly(c, '#d8c890', [[262 - y * 0.15, y], [W, y - 6], [W, y + 18], [262 - (y + 18) * 0.15, y + 18]]); } c.globalAlpha = 1;
    // the cranes' loads swinging on the left
    for (const [x, len] of [[170, 70], [168, 54]]) { const sw = Math.sin(f / 6 + len) * 5; stroke(c, '#3c3c4c', [[x, 38], [x + sw, 38 + len]], 1); rect(c, '#c8643c', x + sw - 6, 38 + len, 12, 7); }
    for (let i = 0; i < 4; i++) { const x = ((f * 3 + i * 70) % 230) - 20; if (x > 196) continue; rect(c, ['#e84c3c', '#3c6cc8', '#f0c84c', '#e8e8e8'][i], x, 216 + (i % 2) * 14, 14, 6); rect(c, '#1c1c24', x + 2, 222 + (i % 2) * 14, 3, 2); rect(c, '#1c1c24', x + 9, 222 + (i % 2) * 14, 3, 2); }
  });
  return { tick(t) { zoomTo(A, 1 + 0.06 * ease(t / 9000), 240, 140); } };
}

// ---------------------------------------------------------------- shot 5: one sky

function close(A) {
  A.image(A.bake('c25_close_bg', W, H, c => {
    wash(c, ['#1c2c5c', '#4c5c94', '#a88cb4', '#f4b49c', '#ffe4b0'], 0, 168);
    const soft = ['#6c5c94', '#d89cb4', '#ffd8c8'];
    cloud(c, 90, 56, 1.2, soft, 2); cloud(c, 380, 40, 1.5, soft, 6); cloud(c, 250, 104, 0.8, soft, 13);
    STARS(c, 21, 60, 50);
    // the curve of the world, with far hills, a city and a field
    poly(c, '#5c4c7c', curve([[-10, 168], [80, 150], [170, 158], [260, 146], [360, 156], [490, 144], [490, 180], [-10, 180]]));
    for (let x = 300; x < 420; x += 12) { const h = 10 + (x * 7) % 22; rect(c, '#4c3c6c', x, 158 - h, 10, h); rect(c, '#ffd890', x + 3, 162 - h, 2, 2); }
    wash(c, ['#7c6c84', '#4c4864', '#2c2c44'], 176, H);
    for (let i = -8; i <= 8; i++) stroke(c, '#5c5470', [[240 + i * 10, 177], [240 + i * 70, H]], 1);
  }));
  const CX = 240, CY = 92;
  let now = 0;
  A.live((c, f) => {
    // the sun's rays come up as the rift shrinks away
    const day = ease((now - 1500) / 3500);
    if (day > 0) for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * 0.22; c.globalAlpha = 0.12 * day; poly(c, '#fff0c0', [[CX, 150], [CX + Math.cos(a - 0.05) * 400, 150 + Math.sin(a - 0.05) * 400], [CX + Math.cos(a + 0.05) * 400, 150 + Math.sin(a + 0.05) * 400]]); }
    c.globalAlpha = 1;
    if (day > 0) { oval(c, '#ffe8b0', CX, 150, 22 * day + 4, 14 * day + 2); oval(c, '#fffbe8', CX, 150, 14 * day + 2, 9 * day + 1); poly(c, '#5c4c7c', [[CX - 40, 152], [CX + 40, 150], [CX + 40, 176], [CX - 40, 176]]); }
    riftTear(c, f, CX, CY, 1 - ease(now / 2600));
    // birds crossing the shared sky
    for (let i = 0; i < 6; i++) { const x = ((f * 2 + i * 60) % 560) - 40, y = 60 + i * 9 + Math.sin(f / 3 + i) * 2, w = (f + i) % 4 < 2 ? 3 : 1; stroke(c, '#2c2440', [[x - 4, y - w], [x, y], [x + 4, y - w]], 1); }
  });
  const party = heroParty(A, { light: '#ffe0c0' });
  return {
    tick(t) {
      now = t;
      party.tick(t);
      zoomTo(A, 1.08 - 0.08 * ease(t / 6000), CX, 150);
    }
  };
}

export default { orbit, kerala, rift, planet, close };

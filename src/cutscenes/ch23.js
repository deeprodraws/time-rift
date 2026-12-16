// Chapter 23's animated shots: New York in the boom, three revolutions side by
// side, the ticker running wild as the rift opens, the city of banners and the
// rift closing under a gathering storm.
// Original art, painted in code. See src/core/anime.js for the kit.

import { rect, poly, oval, blob, curve, stroke, onto, rnd, wash, cloud } from '../core/anime.js';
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

// A fighter in black against the light, seen from the side, rifle or pole in hand. rim is the glow on his edge.
function rebel(c, x, y, s, col, rim, hat, pole) {
  poly(c, col, [[x - 5 * s, y], [x - 6 * s, y - 12 * s], [x - 4 * s, y - 19 * s], [x + 4 * s, y - 19 * s], [x + 6 * s, y - 12 * s], [x + 5 * s, y]]);
  rect(c, rim, x + 4 * s, y - 18 * s, 1, 16 * s);
  oval(c, col, x, y - 23 * s, 3.4 * s, 3.8 * s); rect(c, rim, x + 2.6 * s, y - 25 * s, 1, 3 * s);
  if (hat === 'sombrero') { oval(c, col, x, y - 26 * s, 9 * s, 1.8 * s); poly(c, col, [[x - 3.4 * s, y - 26 * s], [x - 2.6 * s, y - 32 * s], [x + 2.6 * s, y - 32 * s], [x + 3.4 * s, y - 26 * s]]); rect(c, rim, x - 8 * s, y - 27 * s, 3 * s, 1); }
  if (hat === 'ushanka') { rect(c, col, x - 4.4 * s, y - 29 * s, 8.8 * s, 4 * s); rect(c, col, x - 5.2 * s, y - 25 * s, 2 * s, 5 * s); rect(c, col, x + 3.2 * s, y - 25 * s, 2 * s, 5 * s); rect(c, rim, x - 3 * s, y - 29 * s, 6 * s, 1); }
  if (hat === 'cap') { rect(c, col, x - 4 * s, y - 28 * s, 8 * s, 3 * s); rect(c, col, x + 2 * s, y - 26 * s, 6 * s, 1.5 * s); }
  if (hat === 'straw') { poly(c, col, [[x - 8 * s, y - 25 * s], [x, y - 34 * s], [x + 8 * s, y - 25 * s]]); rect(c, rim, x - 6 * s, y - 26 * s, 3 * s, 1); }
  if (pole) stroke(c, '#0c080c', [[x + 4 * s, y - 12 * s], [x + 8 * s, y - 52 * s]], Math.max(1, s * 0.7));
  else stroke(c, '#0c080c', [[x - 2 * s, y - 10 * s], [x + 9 * s, y - 30 * s]], Math.max(1, s * 0.7));
}

function revolution(A) {
  const PW = W / 3;
  // ---- the far light: three skies, three skylines
  A.image(A.bake('c23_rev_back', W, H, c => {
    const r = rnd(23);
    // Mexico at sunset: a burning sky, jagged sierra, a village church
    wash(c, ['#34244e', '#8a3a58', '#e0704a', '#f8b060', '#ffd890'], 0, 150, 0, PW);
    for (let i = 5; i > 0; i--) oval(c, ['#ffe8b0', '#ffd08c', '#f8a868', '#e07850', '#b8505a'][5 - i], 104, 134, 6 + i * 10, 5 + i * 6);
    cloud(c, 40, 40, 1.1, ['#4a2a58', '#a8504e', '#f0985a'], 3); cloud(c, 120, 70, 0.8, ['#4a2a58', '#c8604e', '#ffc078'], 8);
    poly(c, '#4a2a48', curve([[-10, 150], [20, 112], [44, 124], [70, 96], [104, 130], [140, 108], [PW + 10, 130], [PW + 10, 160], [-10, 160]], false, 5));
    poly(c, '#2c1a34', curve([[-10, 160], [30, 136], [74, 148], [120, 132], [PW + 10, 150], [PW + 10, 170], [-10, 170]], false, 5));
    rect(c, '#2c1a34', 24, 120, 34, 44); poly(c, '#2c1a34', [[22, 120], [41, 104], [60, 120]]); rect(c, '#2c1a34', 38, 88, 8, 18); rect(c, '#f0a860', 40, 94, 4, 6); rect(c, '#ffe0a0', 38, 86, 8, 1);
    for (const x of [70, 86, 100]) { rect(c, '#2c1a34', x, 144, 12, 22); }
    wash(c, ['#a86a44', '#7a4838', '#4a2a2c'], 166, H, 0, PW);
    for (let i = 0; i < 50; i++) rect(c, '#00000030', r() * PW, 168 + r() * 100, 4 + r() * 12, 1);
    for (const x of [18, 58, 96, 138]) { rect(c, '#1e2a20', x, 176, 4, 18); rect(c, '#1e2a20', x - 5, 182, 5, 3); rect(c, '#1e2a20', x - 5, 178, 3, 6); rect(c, '#1e2a20', x + 4, 180, 5, 3); rect(c, '#1e2a20', x + 7, 176, 3, 6); }
    // Russia in a winter dusk: the palace front, columns, gold domes, a purple sky of snow
    wash(c, ['#1a2040', '#3a4a7a', '#7a88b8', '#c0c8e0'], 0, 160, PW, PW * 2);
    rect(c, '#8a90a8', PW + 6, 116, 148, 56);
    for (let x = PW + 12; x < PW * 2 - 8; x += 14) { rect(c, '#c8ccd8', x, 120, 6, 50); rect(c, '#a0a6b8', x + 4, 120, 2, 50); }
    rect(c, '#5a6280', PW + 2, 110, 156, 8); rect(c, '#e8d890', PW + 2, 110, 156, 1);
    for (let x = PW + 14; x < PW * 2 - 12; x += 14) { rect(c, '#ffd870', x, 136, 4, 8); }
    for (const [x, h, col] of [[PW + 40, 46, '#2a8a7a'], [PW + 80, 66, '#d8b040'], [PW + 120, 46, '#2a8a7a']]) {
      rect(c, '#9aa0b8', x - 9, 110 - h + 26, 18, h - 14); oval(c, col, x, 108 - h + 12, 10, 12); poly(c, col, [[x - 4, 100 - h + 10], [x, 80 - h + 8], [x + 4, 100 - h + 10]]); rect(c, '#f4e090', x - 1, 74 - h + 8, 2, 7);
    }
    wash(c, ['#d8dcec', '#a8aeca', '#6a7096'], 168, H, PW, PW * 2);
    for (let i = 0; i < 20; i++) rect(c, '#ffffff55', PW + r() * PW, 170 + r() * 90, 10 + r() * 24, 1);
    // China, early evening: a great red gate, golden roofs, lanterns on cords
    wash(c, ['#241a30', '#6a3a4a', '#d0805a', '#f8c890'], 0, 150, PW * 2, W);
    const gx = PW * 2 + 18;
    rect(c, '#9a2a24', gx, 106, 124, 62); rect(c, '#c04430', gx, 106, 124, 3); rect(c, '#6a1a1c', gx, 160, 124, 8);
    for (let k = 0; k < 2; k++) { const y = 88 - k * 22, hw = 80 - k * 16; poly(c, '#e8b83c', [[gx + 62 - hw, y + 22], [gx + 62 - hw + 14, y], [gx + 62 + hw - 14, y], [gx + 62 + hw, y + 22]]); rect(c, '#8a5a1c', gx + 62 - hw + 6, y + 20, hw * 2 - 12, 3); rect(c, '#fff0a0', gx + 62 - hw + 14, y, hw * 2 - 28, 1); }
    rect(c, '#8a2a24', gx + 24, 66, 76, 22);
    for (let x = gx + 8; x < gx + 118; x += 20) rect(c, '#d8a040', x, 112, 8, 10);
    rect(c, '#1a1018', gx + 52, 130, 20, 38); poly(c, '#1a1018', [[gx + 52, 130], [gx + 62, 122], [gx + 72, 130]]);
    wash(c, ['#8a6a58', '#5a443c', '#34262c'], 168, H, PW * 2, W);
    for (let i = 0; i < 30; i++) rect(c, '#00000030', PW * 2 + r() * PW, 170 + r() * 92, 5 + r() * 12, 1);
    // dark frames between the panels, each lit on its edge
    for (const x of [PW, PW * 2]) { rect(c, '#0e0a14', x - 3, 0, 6, H); rect(c, '#f0d8a8', x - 3, 0, 1, H); rect(c, '#f0d8a8', x + 2, 0, 1, H); }
  }, { outline: '#12081a' }));
  // ---- the movement of each: a rider, a surge of people with red flags, drums and banners
  const mid = A.live((c, f) => {
    // Mexico: a horseman at the gallop crosses the plain, throwing up dust
    const rk = ((f * 2.4) % 260) / 260, rx = -40 + rk * (PW + 80), g = Math.sin(f * 0.9) * 2;
    for (let i = 1; i < 9; i++) { c.globalAlpha = 0.26 - i * 0.025; oval(c, '#c8885a', rx - 8 - i * 7, 190 - (i % 3), 5 + i, 2 + i * 0.4); }
    c.globalAlpha = 1;
    poly(c, '#120a12', [[rx - 14, 182 + g], [rx - 6, 176 + g], [rx + 8, 178 + g], [rx + 16, 170 + g], [rx + 20, 172 + g], [rx + 14, 182 + g], [rx + 10, 192], [rx + 6, 192 - Math.sin(f) * 3], [rx - 6, 192 + Math.sin(f) * 3], [rx - 12, 192]]);
    rebel(c, rx + 2, 178 + g, 1.1, '#120a12', '#f0a860', 'sombrero'); rect(c, '#f0a860', rx + 14, 172 + g, 1, 5);
    // the tricolour on a tall pole behind the church
    for (let i = 0; i < 30; i++) { const dy = Math.sin(i / 5 - f * 0.5) * 3 * (i / 30); rect(c, i < 10 ? '#2a8a3a' : i < 20 ? '#f4f1e8' : '#c8262c', 99 + i, 100 + dy, 1, 15); }
    rect(c, '#120a12', 97, 96, 2, 80);
    // embers and dust in the sun's light
    for (let i = 0; i < 30; i++) { rect(c, i % 3 ? '#ffd890' : '#f09850', (i * 37 + f * 1.8) % PW, 150 + (i * 53) % 100 - (f * 0.6 + i * 9) % 30, 1, 1); }
    // Russia: a river of people toward the palace with red banners, torches, and heavy snow
    for (let i = 0; i < 44; i++) { const x = PW + 8 + (i * 3.4) % (PW - 16), y = 186 + ((i * 7) % 4) * 2; rect(c, '#14101c', x, y - 6 + Math.sin(f / 3 + i) * 0.8, 2, 6); rect(c, '#d8b890', x, y - 8 + Math.sin(f / 3 + i) * 0.8, 2, 2); }
    for (const [x, ph] of [[PW + 26, 0], [PW + 70, 2], [PW + 118, 4], [PW + 140, 1]]) { const sway = Math.sin(f / 6 + ph) * 2; stroke(c, '#120a12', [[x, 190], [x + sway, 150]], 1); for (let i = 0; i < 20; i++) { const dy = Math.sin(i / 3 - f * 0.55 + ph) * 2.4 * (i / 20); rect(c, i % 4 ? '#c8262c' : '#a81e24', x + sway + i, 150 + dy, 1, 11); } }
    for (const [x, y] of [[PW + 10, 150], [PW + 150, 148]]) { const h = 4 + (f % 3); poly(c, '#ff8a3a', [[x - 4, y], [x, y - h * 2.5], [x + 4, y]]); poly(c, '#ffe070', [[x - 2, y], [x, y - h], [x + 2, y]]); c.globalAlpha = 0.18; oval(c, '#ff9a40', x, y - 4, 22, 20); c.globalAlpha = 1; }
    for (let i = 0; i < 90; i++) { const x = PW + (i * 41 + Math.sin(f / 8 + i) * 8 + f * 1.4) % PW, y = (i * 29 + f * (1.6 + (i % 3) * 0.6)) % H; rect(c, '#ffffff', x, y, i % 5 ? 1 : 2, i % 5 ? 1 : 2); }
    // China: students march under the gate, white banners and drums; paper leaflets fly
    for (let i = 0; i < 40; i++) { const x = PW * 2 + 6 + (i * 3.8) % (PW - 12), y = 190 + ((i * 5) % 3) * 2, b = Math.sin(f / 3 + i) * 0.8; rect(c, '#14101c', x, y - 6 + b, 2, 6); rect(c, '#e0b890', x, y - 8 + b, 2, 2); }
    for (const [x, ph] of [[PW * 2 + 24, 0], [PW * 2 + 64, 1.5], [PW * 2 + 108, 3], [PW * 2 + 140, 2]]) { const sway = Math.sin(f / 7 + ph) * 2; stroke(c, '#120a12', [[x, 192], [x + sway, 140]], 1); rect(c, '#f4f0e8', x + sway + 1, 142, 22, 22); for (let k = 0; k < 3; k++) rect(c, '#1a1418', x + sway + 5 + k * 6, 146, 2, 14); }
    for (let i = 0; i < 12; i++) { const k = ((f * 1.2 + i * 11) % 80) / 80, x = PW * 2 + 6 + ((i * 41) % (PW - 12)) + Math.sin(k * 9 + i) * 10, y = 190 - k * 150; c.globalAlpha = 1 - k; rect(c, '#f4f0e8', x, y, 4, 3); c.globalAlpha = 1; }
    for (const x of [PW * 2 + 8, PW * 2 + 44, PW * 2 + 80, PW * 2 + 116, PW * 2 + 152]) { stroke(c, '#2a1418', [[x, 104], [x + 18, 100]], 1); oval(c, f % 8 < 4 ? '#ff5a3a' : '#f04a30', x + 18, 106, 3, 4); c.globalAlpha = 0.2; oval(c, '#ff7040', x + 18, 106, 9, 9); c.globalAlpha = 1; }
  });
  // ---- the foreground: big dark figures against the light, rifles and poles raised
  A.image(A.bake('c23_rev_front', W, H, c => {
    const rim = ['#ffb870', '#d8e4ff', '#ffa060'];
    [[16, 222, 3.3, 'sombrero', 0], [52, 226, 2.9, 'sombrero', 1], [100, 224, 3.5, 'sombrero', 0], [140, 228, 3, 'sombrero', 0]].forEach(([x, y, s, h, p]) => rebel(c, x, y, s, '#0a060c', rim[0], h, p));
    [[PW + 20, 224, 3.3, 'ushanka', 1], [PW + 62, 228, 3, 'ushanka', 0], [PW + 104, 224, 3.5, 'ushanka', 0], [PW + 142, 226, 3.1, 'ushanka', 1]].forEach(([x, y, s, h, p]) => rebel(c, x, y, s, '#0a060c', rim[1], h, p));
    [[PW * 2 + 18, 226, 3, 'cap', 0], [PW * 2 + 58, 224, 3.4, 'straw', 1], [PW * 2 + 102, 228, 3.1, 'cap', 0], [PW * 2 + 140, 224, 3.3, 'cap', 1]].forEach(([x, y, s, h, p]) => rebel(c, x, y, s, '#0a060c', rim[2], h, p));
    c.globalAlpha = 0.4; wash(c, ['#00000000', '#06020a'], 190, H); c.globalAlpha = 1;
  }, { outline: false }));
  return { tick(t) { zoomTo(A, 1 + 0.07 * ease(t / 6000), 240, 150); void mid; } };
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

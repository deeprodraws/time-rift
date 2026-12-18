// Chapter 25, shot 3: a front room in Kerala at night. The television that
// brings in the far-off music tears open, and the heroes drop in before it.
// Original art, painted in code.

import { rect, poly, oval, curve, stroke, onto, rnd, wash } from '../core/anime.js';
import { W, H, ease, zoomTo, riftTear, heroParty } from './kit.js';
import { tone, hash, camera, glow, sideWall, frontWall, person } from './scenery.js';
import { palm } from './ch25parts.js';

const CX = 240, CY = 94, CAM = camera(CX, 96), NIGHT = '#0e0a22';

// Light from the set: it falls off from the middle of the room.
const lit = (col, x, y, dim = 0.62) => {
  const k = Math.max(0, 1 - Math.hypot((x - CX) / 300, (y - 110) / 190));
  return tone(tone(col, NIGHT, dim * (1 - k)), '#8cb4ff', k * k * 0.34);
};

// Lime-washed plaster above a dado of painted planks.
const plaster = (u, v, z, at) => {
  if (v > 44) return at(((u % 16) + 16) % 16 < 2 ? '#3c2430' : v < 48 ? '#a87058' : hash(Math.floor(u / 16), 1) > 0.5 ? '#744038' : '#683834');
  if (v > 40) return at('#c89070');
  if (v < -70) return at(v < -74 ? '#7ca0a0' : '#4c6c78');
  return at(hash(Math.floor(u / 3), Math.floor(v / 2), 3) > 0.82 ? '#86b0a8' : hash(Math.floor(u / 7), Math.floor(v / 3), 5) < 0.2 ? '#6c948e' : '#7aa49c');
};

function paintRoom(c) {
  const x0 = 72, x1 = 408, top = 16, foot = 178;
  // the far wall
  frontWall(c, { x: x0, foot, w: x1 - x0, h: foot - top, paint: (u, v) => { const x = x0 + u, y = foot + v; return plaster(x * 1.0, y - 112, 1, t => lit(t, x, y, 0.5)); } });
  // the two side walls run toward us
  for (const k of [-168, 168]) sideWall(c, CAM, { k, z0: 0.6, z1: 1, top: -96, foot: 82, deep: 260, paint: (u, v, z) => plaster(u, v - 8, z, t => lit(t, CAM.x(k, z), CAM.y(v, z), 0.66)) });
  for (const x of [x0, x1 - 1]) rect(c, '#2c1c34', x, top, 1, foot - top);
  // a ceiling of dark beams
  poly(c, '#241424', [[0, 0], [W, 0], [W, 0], [x1, top], [x0, top], [0, 0]]); poly(c, '#241424', [[0, 0], [x0, top], [0, 0]]);
  for (let i = -5; i <= 5; i++) { poly(c, lit('#5c3430', CX + i * 30, 40, 0.3), [[CX + i * 34 - 4, top], [CX + i * 34 + 4, top], [CX + i * 80 + 9, 0], [CX + i * 80 - 9, 0]]); }
  rect(c, lit('#744438', CX, 20, 0.2), x0 - 8, top - 4, x1 - x0 + 16, 7); rect(c, lit('#a86c50', CX, 20, 0.2), x0 - 8, top + 2, x1 - x0 + 16, 1);
  // the floor: polished red squares that mirror the light
  c.save(); c.beginPath(); c.moveTo(x0, foot); c.lineTo(x1, foot); c.lineTo(W, 210); c.lineTo(W, H); c.lineTo(0, H); c.lineTo(0, 210); c.closePath(); c.clip();
  for (let y = 170; y < H; y++) {
    const z = 82 / (y - 96), row = Math.floor(z * 16);
    for (let x = 0; x < W; x += 2) { const u = Math.floor((x - CX) * z / 24 + 40); const t = (u + row) % 2 ? '#8c3438' : '#6c2834'; rect(c, lit(hash(u, row) > 0.8 ? tone(t, '#c86050', 0.3) : t, x, y - 40, 0.62), x, y, 2, 1); }
  }
  for (let i = -12; i <= 12; i++) { c.globalAlpha = 0.45; stroke(c, '#24101c', [[CX + i * 24, 178], [CX + i * 24 * 2.1, H]], 1); } c.globalAlpha = 1;
  for (let z = 1; z > 0.45; z -= 1 / 16) { c.globalAlpha = 0.45; rect(c, '#24101c', 0, 96 + 82 / z, W, 1); } c.globalAlpha = 1;
  for (let y = 190; y < H; y += 2) { const k = (y - 190) / 80; c.globalAlpha = 0.2 * (1 - k); rect(c, '#bcd8ff', CX - 52 - k * 40 + (y % 4 ? 3 : -3), y, 104 + k * 80, 1); } c.globalAlpha = 1;
  c.restore();
  // a barred window: the moon over the backwater and palms
  const wx = 82, wy = 36, ww = 56, wh = 66;
  rect(c, '#4c2830', wx - 6, wy - 7, ww + 12, wh + 14); rect(c, '#a86c50', wx - 4, wy - 5, ww + 8, wh + 10);
  c.save(); c.beginPath(); c.rect(wx, wy, ww, wh); c.clip();
  wash(c, ['#14184c', '#2c3c7c', '#5c74a8'], wy, wy + 44, wx, wx + ww); wash(c, ['#34487c', '#141c44'], wy + 44, wy + wh, wx, wx + ww);
  oval(c, '#f4f4d8', wx + 39, wy + 14, 7, 7); oval(c, '#2c3470', wx + 36, wy + 12, 6, 6);
  for (let i = 0; i < 16; i++) rect(c, '#d8e0ff', wx + hash(i, 1) * ww, wy + hash(i, 2) * 26, 1, 1);
  poly(c, '#10143c', curve([[wx - 4, wy + 44], [wx + 16, wy + 38], [wx + 34, wy + 43], [wx + 60, wy + 39], [wx + 60, wy + 48], [wx - 4, wy + 48]]));
  for (const [x, h, l] of [[10, 30, 4], [26, 20, -3], [54, 36, -8]]) palm(c, wx + x, wy + 46, h, l, 0.34, { trunk: ['#0c0c2c', '#0c0c2c', '#3c4c80'], leaf: ['#0c0c2c', '#10143c', '#3c5488'], nuts: false });
  for (let i = 0; i < 9; i++) rect(c, '#c8d4f0', wx + 32 + Math.sin(i * 2) * 4, wy + 49 + i * 2, 12 - i, 1);
  c.restore();
  for (let x = wx + 9; x < wx + ww; x += 13) rect(c, '#3c2434', x, wy, 2, wh); rect(c, '#3c2434', wx, wy + 30, ww, 2);
  poly(c, '#8c5844', [[wx - 9, wy + wh + 6], [wx + ww + 9, wy + wh + 6], [wx + ww + 5, wy + wh + 11], [wx - 5, wy + wh + 11]]);
  // family portraits under a flower garland
  for (const [x, y, shirt] of [[340, 40, '#e8e0d0'], [368, 46, '#c84c58']]) { rect(c, '#c8943c', x, y, 22, 28); rect(c, '#5c3428', x + 2, y + 2, 18, 24); rect(c, '#d8c0a0', x + 3, y + 3, 16, 22); oval(c, '#8c5440', x + 11, y + 13, 4, 5); oval(c, '#24101c', x + 11, y + 9, 4.6, 2.6); poly(c, shirt, [[x + 4, y + 25], [x + 7, y + 19], [x + 15, y + 19], [x + 18, y + 25]]); rect(c, '#24101c', x + 9, y + 12, 1, 1); rect(c, '#24101c', x + 13, y + 12, 1, 1); }
  for (let i = 0; i <= 20; i++) { const x = 338 + i * 2.7, y = 40 + Math.sin(i / 20 * Math.PI) * 9; oval(c, i % 3 ? '#f0a030' : '#f4ecd8', x, y, 2, 2); }
  // a shelf of brass pots and music cassettes
  rect(c, '#3c2030', 330, 92, 70, 4); rect(c, '#a86c50', 330, 91, 70, 2); for (const x of [334, 394]) poly(c, '#4c2830', [[x, 96], [x + 4, 96], [x, 106]]);
  for (const [x, r] of [[339, 7], [355, 5]]) { oval(c, '#a87430', x, 91 - r, r, r * 0.9); oval(c, '#e8b450', x - 1, 90 - r, r * 0.6, r * 0.55); rect(c, '#e8b450', x - r * 0.5, 91 - r * 2, r, 3); rect(c, '#fff0b0', x - r * 0.4, 88 - r, 1, 3); }
  for (let i = 0; i < 7; i++) { rect(c, ['#c84c58', '#e8a040', '#4c8ca0', '#e8e0d0'][i % 4], 364 + i * 4.6, 80 + (i % 3 ? 0 : 1), 4, 11); rect(c, '#2c1830', 364 + i * 4.6, 84, 4, 2); }
  // a wall clock case
  oval(c, '#4c2830', 162, 46, 13, 13); oval(c, '#e8e0c8', 162, 46, 10, 10); for (let a = 0; a < 6.2; a += Math.PI / 6) rect(c, '#4c2830', 162 + Math.cos(a) * 8, 46 + Math.sin(a) * 8, 1, 1); stroke(c, '#24101c', [[162, 46], [162, 39]], 1); stroke(c, '#24101c', [[162, 46], [167, 49]], 1); rect(c, '#4c2830', 156, 58, 12, 22); rect(c, '#1c1028', 158, 60, 8, 18);
  // the wooden cabinet and the set on it
  rect(c, '#2c1420', 158, 146, 164, 36); rect(c, '#6c3830', 156, 144, 168, 34); rect(c, '#b07050', 154, 142, 172, 4); rect(c, '#d89470', 154, 142, 172, 1);
  for (const x of [164, 242]) { rect(c, '#4c2428', x, 151, 74, 22); rect(c, '#8c5040', x + 2, 153, 70, 18); rect(c, '#5c2c2c', x + 8, 156, 58, 12); oval(c, '#e8b450', x + 37, 162, 2, 2); }
  for (const x of [160, 314]) rect(c, '#2c1420', x, 178, 6, 8);
  poly(c, '#4c2a30', [[168, 46], [312, 46], [316, 142], [164, 142]]); rect(c, '#8c5448', 168, 46, 144, 4); rect(c, '#b07860', 168, 46, 144, 1);
  rect(c, '#1c0c1c', 176, 52, 112, 86); rect(c, '#2c1c30', 291, 54, 18, 82);
  for (const y of [66, 84]) { oval(c, '#c8a850', 300, y, 6, 6); oval(c, '#7c5c30', 300, y, 3.4, 3.4); rect(c, '#fff0b0', 298, y - 4, 2, 1); }
  for (let y = 98; y < 132; y += 4) { rect(c, '#0c0818', 294, y, 13, 2); rect(c, '#7c5460', 294, y + 2, 13, 1); }
  // a lace cloth over the top, a vase of flowers, the aerial lead
  poly(c, '#d8d0e0', [[196, 45], [252, 45], [256, 50], [250, 48], [245, 56], [240, 49], [232, 55], [224, 49], [216, 56], [208, 49], [202, 54], [198, 48], [192, 50]]);
  oval(c, '#3c6c8c', 212, 40, 6, 6); rect(c, '#3c6c8c', 209, 30, 6, 6); rect(c, '#9cc8e0', 208, 37, 2, 4); for (const [x, y, col] of [[204, 24, '#f06070'], [214, 20, '#f4c040'], [220, 27, '#f06070'], [210, 28, '#f4ecd8']]) { stroke(c, '#3c6c48', [[212, 32], [x, y]], 1); oval(c, col, x, y, 3, 3); rect(c, '#fff0b0', x, y - 1, 1, 1); }
  stroke(c, '#3c2c44', curve([[310, 80], [326, 70], [322, 30], [330, 16]]), 1);
}

// What the far-off channel shows between the static.
function paintShow(c, v) {
  const x = 180, y = 56, w = 104, h = 78;
  wash(c, v ? ['#1c1c5c', '#2c6c9c', '#8cd8d0'] : ['#3c1450', '#c8407c', '#ffb070'], y, y + h, x, x + w);
  for (let i = 0; i < 5; i++) { c.globalAlpha = 0.25; poly(c, '#fff0d0', [[x + 12 + i * 20, y], [x + 18 + i * 20, y], [x + 32 + i * 18, y + h], [x + i * 18, y + h]]); c.globalAlpha = 1; }
  rect(c, '#24102c', x, y + h - 10, w, 10); for (let i = 0; i < 13; i++) rect(c, i % 2 ? '#ffd860' : '#ff70a0', x + 2 + i * 8, y + h - 8, 5, 2);
  const o = { light: 1, glowCol: '#ffe8c0' };
  if (v) {                                            // a player with an oud
    person(c, x + 52, y + h - 9, 58, { ...o, dir: 1, coat: '#f0e8d8', gown: true, legs: '#e8dcc8', skin: '#c8906c', hat: 'kufi', hatCol: '#a83c48', arm: 'carry', hold: (g, hx, hy) => { oval(g, '#8c4c2c', hx - 4, hy + 1, 9, 7); oval(g, '#e0a060', hx - 5, hy, 6, 4.6); oval(g, '#3c1c1c', hx - 4, hy, 2, 2); stroke(g, '#6c3820', [[hx + 3, hy - 2], [hx + 17, hy - 12]], 2); } });
  } else {                                            // a pop singer at a microphone
    person(c, x + 46, y + h - 9, 60, { ...o, view: 'front', smile: true, coat: '#f4d860', gown: true, legs: '#c83c6c', sash: '#f8f0e0', skin: '#d89c78', hair: '#24101c', arm: 'up', ph: 1 });
    stroke(c, '#1c1024', [[x + 66, y + 69], [x + 66, y + 38], [x + 58, y + 34]], 2); oval(c, '#c8ccd8', x + 57, y + 34, 2.6, 2.6);
  }
}

export function rift(A) {
  A.image(A.bake('c25_rift_room', W, H, paintRoom));
  const shows = [0, 1].map(v => A.bake('c25_rift_show' + v, 112, 86, c => { c.translate(-176, -52); paintShow(c, v); c.setTransform(1, 0, 0, 1, 0, 0); }));
  const show = A.image(shows[0], 176, 52);
  let now = 0;
  A.live((c, f) => {
    const open = ease((now - 1200) / 1600);
    // static, with the music breaking through before the glass gives way
    const r = rnd(f + 1), thin = now < 1100 && f % 14 < 9;
    for (let y = 56; y < 134; y += 2) for (let x = 180; x < 284; x += 4) { const v = r(); if (thin && v < 0.9) continue; rect(c, v > 0.66 ? '#e8ecf8' : v > 0.33 ? '#8c92b0' : '#3c3c58', x, y, 4, 2); }
    rect(c, '#ffffff', 180, 56 + (f * 5) % 76, 104, 1);
    for (const [x, y] of [[180, 54], [280, 54], [180, 134], [280, 134]]) rect(c, '#1c0c1c', x, y, 4, 2);
    // a pendulum, and the ceiling fan turning
    const sw = Math.sin(now / 320) * 2.6; stroke(c, '#c8943c', [[162, 60], [162 + sw, 72]], 1); oval(c, '#f4c858', 162 + sw, 73, 2.6, 2.6);
    rect(c, '#24101c', 118, 0, 3, 14);
    for (let i = 0; i < 3; i++) { const a = f * 0.9 + i * 2.094, bx = Math.cos(a) * 36, by = Math.sin(a) * 6.5; poly(c, Math.sin(a) > 0 ? '#8c9cb8' : '#56607c', [[119, 15], [119 + bx * 0.92 - by * 0.5, 15 + by - 2], [119 + bx, 15 + by + 3], [119, 19]]); }
    oval(c, '#3c2c44', 119, 17, 7, 4); oval(c, '#b8c4e0', 119, 16, 4, 2);
    glow(c, '#a8c8ff', CX - 6, 96, 120, 80, 0.3 + 0.08 * (f % 3));
    riftTear(c, f, CX - 6, CY, open * 1.3);
    if (open > 0.1) glow(c, '#b070ff', CX - 6, 196, 150 * open, 34 * open, 0.55);
    // loose papers and flowers torn into the air
    for (let i = 0; i < 18; i++) { const k = ((now - 2000) / 1600 + hash(i, 1)) % 1; if (now < 2000) break; const a = hash(i, 2) * 6.3 + k * 5, R = (1 - k) * (90 + hash(i, 3) * 150); const x = CX - 6 + Math.cos(a) * R * 1.3, y = CY + Math.sin(a) * R * 0.62 + (1 - k) * 30; rect(c, ['#f4ecd8', '#f0a030', '#f06070', '#e8d8b0'][i % 4], x, y, i % 4 ? 3 : 5, i % 4 ? 2 : 4); }
  });
  // the family: first listening, then flung back in fright
  const folk = [0, 1].map(v => A.bake('c25_rift_folk' + v, W, H, c => {
    const l = { glowCol: '#c8d8ff', darkCol: '#1c1040', light: 1, dir: 1 }, r = { ...l, light: -1, dir: -1 };
    for (const [x, y, w] of [[36, 217, 16], [76, 224, 12], [447, 218, 17]]) { c.globalAlpha = 0.5; oval(c, '#100820', x + (x < 240 ? -9 : 9), y, w + 8, 4); c.globalAlpha = 1; }
    person(c, 38, 216, 100, { ...l, coat: '#d8d0e0', gown: true, legs: '#c8c0d4', sash: '#d09838', skin: '#a86c58', hair: '#b8b0c4', arm: v ? 'up' : 'down', bend: v ? -0.1 : 0.14, ph: 0.4 });
    person(c, 76, 222, 62, { ...l, coat: '#e86c48', legs: '#4c3458', skin: '#b4745c', hair: '#140818', arm: v ? 'cheer' : 'down', bend: v ? -0.12 : 0, ph: 1.6 });
    person(c, 445, 217, 106, { ...r, coat: '#6ca098', gown: true, legs: '#e8e0e8', skin: '#98604c', hair: '#24101c', arm: v ? 'up' : 'down', bend: v ? -0.14 : 0, ph: -0.8 });
  }));
  const family = A.image(folk[0]);
  const party = heroParty(A, { light: '#d8d0ff', land: 2600 });
  let flashed = false;
  return {
    tick(t) {
      now = t;
      party.tick(t);
      show.setTexture(shows[Math.floor(t / 650) % 2]).setVisible(t < 2000);
      family.setTexture(folk[t > 2000 ? 1 : 0]);
      if (!flashed && t > 2400) { flashed = true; A.scene.cameras.main.flash(380, 200, 220, 255); A.scene.cameras.main.shake(400, 0.006); }
      zoomTo(A, 1.12 - 0.12 * ease(t / 3000), CX, CY);
    }
  };
}

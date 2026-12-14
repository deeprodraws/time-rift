// Cutscene backgrounds, painted with rectangles so they need no image files.
// A chapter's cutscene shot picks one with "bg": "<name>".
// The visible stage is the area between the letterbox bars: y 18 .. 196.
// Characters stand on GROUND_Y.

import { W, H } from '../config.js';

export const GROUND_Y = 168;
const TOP = 18, BOTTOM = 196;

function sky(g, top, bottom) {
  const bands = 14, h = (GROUND_Y - TOP) / bands;
  for (let i = 0; i < bands; i++) {
    const c = Phaser.Display.Color.Interpolate.ColorWithColor(
      Phaser.Display.Color.ValueToColor(top), Phaser.Display.Color.ValueToColor(bottom), bands - 1, i);
    g.fillStyle(Phaser.Display.Color.GetColor(c.r, c.g, c.b), 1).fillRect(0, TOP + i * h, W, h + 1);
  }
}
const ground = (g, color) => g.fillStyle(color, 1).fillRect(0, GROUND_Y, W, BOTTOM - GROUND_Y);

function hills(g, color, baseY, seed) {
  g.fillStyle(color, 1);
  for (let x = -20; x < W + 20; x += 40) {
    const h = 18 + ((x * 7 + seed * 53) % 23);
    g.fillTriangle(x - 30, baseY, x + 20, baseY - h, x + 70, baseY);
  }
}

function waves(scene, layer, color, alt) {
  for (let row = 0; row < 5; row++) {
    const y = GROUND_Y - 30 + row * 12;
    const strip = scene.add.graphics();
    // far rows pale, near rows deep; each swell has a lit crest and a shadowed trough
    const c = mix(alt, color, row / 4);
    strip.fillStyle(c, 1).fillRect(-20, y, W + 40, 14);
    strip.fillStyle(mix(c, 0xffffff, 0.22), 1).fillRect(-20, y, W + 40, 1);
    strip.fillStyle(mix(c, 0x000000, 0.22), 1).fillRect(-20, y + 10, W + 40, 2);
    strip.fillStyle(0xffffff, 0.3);
    for (let x = -20 + row * 9; x < W + 20; x += 34) strip.fillRect(x, y + 3, 10 + row * 2, 1);
    layer.add(strip);
    scene.tweens.add({ targets: strip, x: row % 2 ? 10 : -10, duration: 1500 + row * 200, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }
}

function ships(scene, layer, count, tilt) {
  for (let i = 0; i < count; i++) {
    const s = scene.add.graphics();
    s.fillStyle(0x2a1a12, 1).fillRect(-14, 0, 28, 6).fillRect(-10, 6, 20, 2);
    s.fillStyle(0x5a3d24, 1).fillRect(-1, -18, 2, 18);
    s.fillStyle(0xb0303a, 1).fillRect(-9, -16, 18, 11);
    s.setPosition(W - 150 + i * 46, GROUND_Y - 26 + (i % 3) * 13).setScale(1 + (i % 3) * 0.3);
    layer.add(s);
    scene.tweens.add({ targets: s, x: s.x - 170, duration: 9000, ease: 'Sine.easeOut' });
    scene.tweens.add({ targets: s, angle: { from: -tilt, to: tilt }, duration: 700 + i * 90, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }
}

// ---------- painting helpers for depth ----------

const rnd = (i, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const part = (c, k) => (c >> k) & 255;
const mix = (a, b, t) => (Math.round(part(a, 16) + (part(b, 16) - part(a, 16)) * t) << 16)
  | (Math.round(part(a, 8) + (part(b, 8) - part(a, 8)) * t) << 8) | Math.round(part(a, 0) + (part(b, 0) - part(a, 0)) * t);
const poly = (g, col, pts, a = 1) => g.fillStyle(col, a).fillPoints(pts.map(([x, y]) => ({ x, y })), true);

// A smooth vertical gradient: skies, water, walls and ground.
function grad(g, top, bottom, y0 = TOP, y1 = GROUND_Y, bands = 14, x = 0, w = W) {
  const h = (y1 - y0) / bands;
  for (let i = 0; i < bands; i++) g.fillStyle(mix(top, bottom, i / (bands - 1)), 1).fillRect(x, Math.floor(y0 + i * h), w, Math.ceil(h) + 1);
}

// Sun or moon with soft rings of light round it.
function glow(g, x, y, r, col, core = 0xfff6d8) {
  [[3.4, 0.06], [2.4, 0.1], [1.6, 0.16]].forEach(([k, a]) => g.fillStyle(col, a).fillCircle(x, y, r * k));
  g.fillStyle(core, 1).fillCircle(x, y, r);
}

// A jagged mountain range. `lit` paints the faces turned to the light.
function ridge(g, col, baseY, amp, step, seed, lit, toY = GROUND_Y) {
  const pts = [];
  for (let x = -step, i = 0; x <= W + step; x += step, i++) pts.push([x + (rnd(i, seed + 2) - 0.5) * step * 0.5, baseY - amp * (0.25 + 0.75 * rnd(i, seed)) * (i % 2 ? 1 : 0.3 + 0.4 * rnd(i, seed + 1))]);
  poly(g, col, [[-step, toY], ...pts, [W + step, toY]]);
  if (lit != null) for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
    if (y1 < y0) poly(g, lit, [[x0, y0], [x1, y1], [x1 - step * 0.2, y0]], 0.8);
  }
}

// Mist lying at the foot of a far layer, so each layer back is paler.
function haze(g, col, y, h, a = 0.5) {
  for (let k = 0; k < 5; k++) g.fillStyle(col, a * (k + 1) / 5).fillRect(0, y + k * h / 5, W, h / 5 + 1);
}

// Rolling hills.
function roll(g, col, baseY, seed, amp = 16, lit) {
  for (let i = 0; i < 7; i++) {
    const w = 110 + rnd(i, seed) * 90, x = i * 80 - 20 + rnd(i, seed + 2) * 30, h = amp * (1 + rnd(i, seed + 5));
    g.fillStyle(col, 1).fillEllipse(x, baseY, w, h);
    if (lit != null) g.fillStyle(lit, 0.7).fillEllipse(x - w * 0.12, baseY - h * 0.12, w * 0.6, h * 0.62);
  }
  g.fillStyle(col, 1).fillRect(0, baseY, W, GROUND_Y - baseY);
}

// Flat-topped tablelands with the rim catching the light.
function mesas(g, col, lit, baseY, seed) {
  for (let i = 0, x = -30; x < W; i++) {
    const w = 50 + rnd(i, seed) * 70, h = 10 + rnd(i, seed + 3) * 20;
    poly(g, col, [[x, baseY], [x + 8, baseY - h * 0.55], [x + 13, baseY - h], [x + w - 12, baseY - h], [x + w - 6, baseY - h * 0.5], [x + w, baseY]]);
    g.fillStyle(lit, 1).fillRect(x + 13, baseY - h, w - 25, 2);
    x += w + rnd(i, seed + 7) * 26 - 8;
  }
  g.fillStyle(col, 1).fillRect(0, baseY, W, GROUND_Y - baseY);
}

// The strip the cast stands on: lit at the back edge, darker toward the camera, flecked.
function earth(g, top, bottom, speck, seed = 1) {
  grad(g, top, bottom, GROUND_Y, BOTTOM, 6);
  g.fillStyle(mix(top, 0xffffff, 0.28), 1).fillRect(0, GROUND_Y, W, 1);
  for (let i = 0; i < 80; i++) {
    const y = GROUND_Y + 3 + Math.floor(rnd(i, seed) * 24);
    g.fillStyle(i % 3 ? speck : mix(top, 0xffffff, 0.22), 0.8).fillRect(Math.floor(rnd(i, seed + 9) * W), y, 2 + (i % 3) + ((y - GROUND_Y) >> 3), 1);
  }
}

function tufts(g, dark, light, seed, n = 26) {
  for (let i = 0; i < n; i++) {
    const x = Math.floor(rnd(i, seed) * W), y = GROUND_Y + 2 + Math.floor(rnd(i, seed + 4) * 24), k = 1 + ((y - GROUND_Y) >> 4);
    g.fillStyle(dark, 1).fillTriangle(x - 2 * k, y, x - k, y - 4 * k, x, y).fillTriangle(x + k, y, x + 3 * k, y - 3 * k, x + 3 * k, y);
    g.fillStyle(light, 1).fillTriangle(x - k, y, x + k, y - 5 * k, x + k, y);
  }
}

function boulder(g, x, y, r, col) {
  g.fillStyle(0x180c30, 0.3).fillEllipse(x + r * 0.3, y, r * 2.4, r * 0.5);
  g.fillStyle(mix(col, 0x000000, 0.4), 1).fillEllipse(x, y - r * 0.5, r * 2, r * 1.2);
  g.fillStyle(col, 1).fillEllipse(x - r * 0.15, y - r * 0.62, r * 1.5, r * 0.85);
  g.fillStyle(mix(col, 0xffffff, 0.35), 1).fillEllipse(x - r * 0.35, y - r * 0.8, r * 0.7, r * 0.3);
}

// A leafy tree: dark mass, lit crown, shadow on the grass.
function tree(g, x, y, r, dark, light) {
  g.fillStyle(0x180c30, 0.25).fillEllipse(x + r * 0.5, y, r * 2.4, r * 0.4);
  g.fillStyle(0x4a3424, 1).fillRect(x - 1, y - r, r > 8 ? 3 : 2, r);
  g.fillStyle(dark, 1).fillCircle(x, y - r * 1.5, r).fillCircle(x - r * 0.7, y - r * 1.1, r * 0.7).fillCircle(x + r * 0.7, y - r * 1.15, r * 0.72);
  g.fillStyle(light, 1).fillCircle(x - r * 0.3, y - r * 1.75, r * 0.55).fillCircle(x - r * 0.85, y - r * 1.3, r * 0.36);
}

// A flat-topped thorn tree of the grasslands.
function acacia(g, x, y, s, dark, light, trunk = 0x4a3424) {
  g.fillStyle(0x180c30, 0.22).fillEllipse(x + 4 * s, y, 30 * s, 3 * s);
  poly(g, trunk, [[x - s, y], [x + s, y], [x + 2 * s, y - 12 * s], [x + 9 * s, y - 20 * s], [x + 7 * s, y - 20 * s], [x + s, y - 14 * s], [x - 7 * s, y - 20 * s], [x - 9 * s, y - 19 * s], [x - s, y - 11 * s]]);
  g.fillStyle(dark, 1).fillEllipse(x, y - 21 * s, 34 * s, 7 * s).fillEllipse(x + 9 * s, y - 24 * s, 18 * s, 5 * s);
  g.fillStyle(light, 1).fillEllipse(x - 3 * s, y - 23 * s, 24 * s, 3 * s).fillEllipse(x + 8 * s, y - 25.5 * s, 12 * s, 2 * s);
}

function palm(g, x, y, h, dark, light) {
  g.fillStyle(0x6a4a2a, 1).fillRect(x, y - h, 2, h);
  g.fillStyle(0x8a6a3a, 1).fillRect(x, y - h, 1, h);
  [[-9, 2], [-7, -4], [0, -7], [7, -4], [9, 2]].forEach(([dx, dy], i) => g.fillStyle(i < 2 ? light : dark, 1).fillTriangle(x + 1, y - h, x + 1 + dx, y - h + dy, x + 1 + dx * 0.5, y - h + dy + 3));
}

// A round felt tent of the steppe herders.
function yurt(g, x, y, s) {
  g.fillStyle(0x180c30, 0.26).fillEllipse(x + 4 * s, y, 34 * s, 4 * s);
  g.fillStyle(0xe6dec8, 1).fillRect(x - 13 * s, y - 9 * s, 26 * s, 9 * s);
  g.fillStyle(0xb9ae94, 1).fillRect(x + 4 * s, y - 9 * s, 9 * s, 9 * s);
  poly(g, 0xd6ccb2, [[x - 14 * s, y - 9 * s], [x - 5 * s, y - 16 * s], [x + 5 * s, y - 16 * s], [x + 14 * s, y - 9 * s]]);
  poly(g, 0xf6f0de, [[x - 14 * s, y - 9 * s], [x - 5 * s, y - 16 * s], [x, y - 16 * s], [x - 4 * s, y - 9 * s]]);
  g.fillStyle(0x8a5a3a, 1).fillRect(x - 5 * s, y - 17 * s, 10 * s, Math.max(1, s)).fillRect(x - 13 * s, y - 6 * s, 26 * s, Math.max(1, s * 0.6));
  g.fillStyle(0x9a3428, 1).fillRect(x - 3 * s, y - 8 * s, 6 * s, 8 * s);
  g.fillStyle(0xe8b84a, 1).fillRect(x - 3 * s, y - 8 * s, 6 * s, Math.max(1, s * 0.6));
  g.fillStyle(0xffffff, 0.3).fillEllipse(x + 2 * s, y - 21 * s, 5 * s, 3 * s).fillEllipse(x + 5 * s, y - 26 * s, 7 * s, 3 * s);
}

// A tiled roof with upturned eaves; y is its lower edge.
function eave(g, cx, y, w, h, col) {
  poly(g, col, [[cx - w / 2 - 5, y - 3], [cx - w / 2, y], [cx + w / 2, y], [cx + w / 2 + 5, y - 3], [cx + w / 2 - 2, y - 2], [cx + w * 0.3, y - h], [cx - w * 0.3, y - h], [cx - w / 2 + 2, y - 2]]);
  poly(g, mix(col, 0xffffff, 0.22), [[cx - w / 2 - 5, y - 3], [cx - w / 2, y], [cx - w * 0.12, y], [cx - w * 0.1, y - h], [cx - w * 0.3, y - h], [cx - w / 2 + 2, y - 2]]);
  g.fillStyle(mix(col, 0xffffff, 0.45), 1).fillRect(cx - w * 0.3, y - h, w * 0.6, 1);
  g.fillStyle(mix(col, 0x000000, 0.5), 1).fillRect(cx - w / 2, y, w, 2);
}

// A small moored boat with a furled sail and its reflection.
function boat(g, x, y, s) {
  g.fillStyle(0x10203a, 0.3).fillEllipse(x, y + 3 * s, 26 * s, 3 * s);
  poly(g, 0x3a2a24, [[x - 12 * s, y - 3 * s], [x + 13 * s, y - 3 * s], [x + 9 * s, y + s], [x - 9 * s, y + s]]);
  g.fillStyle(0xc89a5a, 1).fillRect(x - 12 * s, y - 3 * s, 25 * s, 1);
  g.fillStyle(0x2a1a12, 1).fillRect(x - s, y - 20 * s, Math.max(1, s), 17 * s);
  poly(g, 0xe8dcc0, [[x - 8 * s, y - 6 * s], [x + 7 * s, y - 17 * s], [x + 8 * s, y - 15 * s], [x - 7 * s, y - 4 * s]]);
  g.fillStyle(0xb8a888, 1).fillRect(x - 7 * s, y - 5 * s, 6 * s, 1);
}

// A white plastered house with a tiled or flat roof, shaded on the side away from the light.
function house(g, x, y, w, h, wall, roof, pitch = 0) {
  g.fillStyle(wall, 1).fillRect(x, y - h, w, h);
  g.fillStyle(mix(wall, 0x2a2040, 0.3), 1).fillRect(x + w * 0.62, y - h, w * 0.38, h);
  if (pitch) {
    poly(g, roof, [[x - 2, y - h], [x + w / 2, y - h - pitch], [x + w + 2, y - h]]);
    poly(g, mix(roof, 0xffffff, 0.25), [[x - 2, y - h], [x + w / 2, y - h - pitch], [x + w * 0.4, y - h]]);
  } else {
    g.fillStyle(roof, 1).fillRect(x - 1, y - h - 2, w + 2, 3);
    g.fillStyle(mix(roof, 0xffffff, 0.3), 1).fillRect(x - 1, y - h - 2, w + 2, 1);
  }
  g.fillStyle(0x2a2040, 0.75).fillRect(x + Math.floor(w * 0.25), y - h + Math.floor(h * 0.35), 2, 3);
  if (w > 12) g.fillStyle(0x2a2040, 0.75).fillRect(x + Math.floor(w * 0.55), y - h + Math.floor(h * 0.35), 2, 3);
}

// Volcanoes over a highland lake. `city` adds the island city, its causeway and floating gardens.
function lakeScene(g, city) {
  grad(g, 0x58a0e0, 0xf4ecd2);
  glow(g, 92, 66, 9, 0xfff0c0);
  const peak = (x, top, half, humps) => {
    const l = [x - 6, top + 2], r = [x + 7, top + 3], at = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
    poly(g, 0x93a8cc, [[x - half, 134], l, [x, top], r, [x + half, 134]]);
    poly(g, 0xb4c4e0, [[x - half, 134], l, [x, top], [x - half * 0.15, 134]]);
    const a = at(l, [x - half, 134], humps ? 0.2 : 0.3), b = at(r, [x + half, 134], humps ? 0.18 : 0.26), d = 134 - top;
    poly(g, 0xf6f9ff, [a, l, [x, top], r, b, [x + 5, top + d * 0.2], [x + 1, top + d * 0.32], [x - 4, top + d * 0.2], [x - 9, top + d * 0.3]]);
    poly(g, 0xd4def0, [[x, top], r, b, [x + 5, top + d * 0.2], [x + 1, top + d * 0.32]]);
  };
  peak(430, 66, 78, true); peak(404, 72, 40, true);
  peak(318, 46, 76);
  g.fillStyle(0xffffff, 0.35).fillEllipse(324, 41, 12, 5).fillEllipse(334, 35, 18, 6).fillEllipse(350, 31, 22, 5);
  haze(g, 0xf0f0dc, 108, 26, 0.8);
  ridge(g, 0x7a9c90, 136, 15, 30, 6, 0x98b6a0);
  haze(g, 0xdce8cc, 126, 10, 0.45);
  grad(g, 0x9ccce0, 0x34749f, 134, GROUND_Y, 9);
  g.fillStyle(0xf0f6ea, 0.7).fillRect(0, 134, W, 1);
  poly(g, 0xffffff, [[282, 135], [356, 135], [326, 162], [314, 162]], 0.13);
  for (let i = 0; i < 34; i++) g.fillStyle(0xffffff, 0.16 + (i % 3) * 0.08).fillRect(Math.floor(rnd(i, 3) * W), 138 + Math.floor(rnd(i, 8) * 28), 6 + (i % 4) * 4, 1);
  if (city) {
    g.fillStyle(0x7f9a6a, 1).fillEllipse(250, 147, 330, 7);
    for (let i = 0; i < 25; i++) {
      const x = 92 + i * 13 + Math.floor(rnd(i, 2) * 5), h = 5 + Math.floor(rnd(i, 5) * 7), w = 8 + Math.floor(rnd(i, 7) * 5);
      house(g, x, 146, w, h, mix(0xf4ecd8, 0xc8d4dc, 0.25), i % 4 ? 0xd8ccb0 : 0xb8563e);
    }
    [[150, 0xb8503a], [352, 0x3f6fb0]].forEach(([x, top]) => {
      for (let k = 0; k < 3; k++) {
        g.fillStyle(0xdcd0b4, 1).fillRect(x - 13 + k * 4, 141 - k * 5, 26 - k * 8, 5);
        g.fillStyle(0xb0a488, 1).fillRect(x + 3 - k, 141 - k * 5, 10 - k * 3, 5);
        g.fillStyle(0xf6eed8, 1).fillRect(x - 13 + k * 4, 141 - k * 5, 26 - k * 8, 1);
      }
      g.fillStyle(top, 1).fillRect(x - 3, 126, 6, 5); g.fillStyle(0xf6eed8, 1).fillRect(x - 4, 125, 8, 1);
    });
    g.fillStyle(0x24506e, 0.5).fillRect(0, 153, 96, 2);
    g.fillStyle(0xe0d6bc, 1).fillRect(0, 151, 96, 2);
    g.fillStyle(0x34749f, 1).fillRect(30, 152, 4, 1).fillRect(66, 152, 4, 1);
    [[200, 158], [300, 162], [410, 156]].forEach(([x, y]) => {
      g.fillStyle(0x16324a, 0.4).fillRect(x - 7, y + 2, 15, 1);
      g.fillStyle(0x4a321c, 1).fillRect(x - 8, y, 17, 2); g.fillStyle(0x8a6a3a, 1).fillRect(x - 8, y, 17, 1);
      g.fillStyle(0x2a2040, 1).fillRect(x + 2, y - 4, 2, 4); g.fillStyle(0xf4ecd8, 1).fillRect(x + 2, y - 3, 2, 2);
    });
    [[0, 84], [396, 84]].forEach(([x0, w]) => {
      g.fillStyle(0x4f8a44, 1).fillRect(x0, 161, w, 7);
      g.fillStyle(0x7fb85a, 1).fillRect(x0, 161, w, 2);
      for (let x = x0 + 4; x < x0 + w; x += 5) g.fillStyle(x % 2 ? 0xe8d05a : 0x3a6a34, 1).fillRect(x, 163 + (x % 3), 1, 2);
      for (let x = x0 + 20; x < x0 + w; x += 21) g.fillStyle(0x2a5a7a, 1).fillRect(x, 161, 2, 7);
    });
    grad(g, 0xd6cab0, 0x8a7c62, GROUND_Y, BOTTOM, 6);
    g.fillStyle(0xf2ead4, 1).fillRect(0, GROUND_Y, W, 1);
    for (let row = 0; row < 4; row++) {
      g.fillStyle(0x6a5c48, 0.4).fillRect(0, GROUND_Y + 5 + row * 7, W, 1);
      for (let x = (row % 2) * 11; x < W; x += 22 + row * 3) g.fillStyle(0x6a5c48, 0.35).fillRect(x, GROUND_Y + 5 + row * 7, 1, 7);
    }
  } else {
    [[356, 152, 120], [120, 146, 70]].forEach(([x, y, w]) => {
      g.fillStyle(0x24506e, 0.4).fillEllipse(x, y + 3, w, 5);
      g.fillStyle(0x5f8a4e, 1).fillEllipse(x, y, w, 7);
      g.fillStyle(0x8fb86a, 1).fillEllipse(x - w * 0.1, y - 1, w * 0.7, 3);
      for (let i = 0; i < w / 6; i++) g.fillStyle(i % 2 ? 0x4f7a3a : 0x86ac58, 1).fillRect(x - w * 0.4 + i * 5 + rnd(i, y) * 3, y - 6 - rnd(i, 4) * 5, 1, 7);
    });
    for (let i = 0; i < 60; i++) {
      const x = (i < 30 ? 0 : 330) + Math.floor(rnd(i, 14) * 150), h = 7 + Math.floor(rnd(i, 6) * 12);
      g.fillStyle(i % 3 ? 0x4f7a3a : 0x86ac58, 1).fillRect(x, GROUND_Y - h, 1, h);
      if (i % 4 === 0) g.fillStyle(0x6a4a2a, 1).fillRect(x - 1, GROUND_Y - h - 2, 2, 4);
    }
    earth(g, 0x8c9c54, 0x52623a, 0x6a7a42, 5);
    tufts(g, 0x4f7a3a, 0x9cc066, 3, 18);
  }
}

// Light broken up on the water under the sun or moon. Sits on top of the waves.
function glitter(scene, layer, x, col, a) {
  const gl = scene.add.graphics();
  for (let k = 0; k < 11; k++) gl.fillStyle(col, a - k * 0.03).fillRect(x - 6 - k * 2.5 + (k % 2) * 5, GROUND_Y - 27 + k * 5, 12 + k * 5 - (k % 3) * 4, 1);
  layer.add(gl);
  scene.tweens.add({ targets: gl, alpha: 0.45, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
}

const PAINT = {
  // The Heian court in Kyoto: vermilion pillars under a sunset sky.
  court(scene, layer, g) {
    sky(g, 0xf2a66a, 0xffe2a8);
    hills(g, 0xc98a7a, GROUND_Y, 1);
    g.fillStyle(0x2a2a3a, 1).fillTriangle(60, 86, 240, 40, 420, 86).fillRect(80, 84, 320, 8);
    g.fillStyle(0xe8b84a, 1).fillRect(60, 86, 360, 2);
    g.fillStyle(0xf4ecd8, 1).fillRect(96, 92, 288, GROUND_Y - 92);
    g.fillStyle(0xb0303a, 1);
    for (let x = 96; x <= 376; x += 40) g.fillRect(x, 92, 8, GROUND_Y - 92);
    ground(g, 0x7a4a2a);
    g.fillStyle(0x5a3520, 1);
    for (let x = 0; x < W; x += 24) g.fillRect(x, GROUND_Y, 1, BOTTOM - GROUND_Y);
    [[30, 120], [450, 124]].forEach(([x, y]) => {
      g.fillStyle(0x5a3d24, 1).fillRect(x - 2, y, 4, GROUND_Y - y);
      g.fillStyle(0xf2a0c0, 1).fillCircle(x, y - 6, 20).fillCircle(x - 14, y + 4, 12).fillCircle(x + 14, y + 2, 13);
    });
  },

  // A private estate (shoen): rice paddies far from the capital.
  estate(scene, layer, g) {
    sky(g, 0x7fc4ee, 0xd8f0ff);
    g.fillStyle(0xfff2b0, 1).fillCircle(390, 52, 14);
    hills(g, 0x5a9a6a, 132, 2);
    hills(g, 0x3f8f4a, 150, 5);
    g.fillStyle(0x3f7f8a, 1).fillRect(0, 138, W, GROUND_Y - 138);
    g.fillStyle(0x8fd67a, 1);
    for (let y = 142; y < GROUND_Y; y += 6) for (let x = (y % 12) / 2; x < W; x += 8) g.fillRect(x, y, 2, 3);
    g.fillStyle(0x6b5a3a, 1);
    for (let x = 0; x < W; x += 96) g.fillRect(x, 138, 3, GROUND_Y - 138);
    g.fillStyle(0xe8dcc0, 1).fillRect(40, 112, 60, 30);
    g.fillStyle(0x8a6a3a, 1).fillTriangle(30, 114, 70, 92, 110, 114);
    ground(g, 0x6b5a3a);
  },

  // Dusk on a battlefield, clan banners flying.
  battle(scene, layer, g) {
    sky(g, 0x3a1424, 0xd0503a);
    g.fillStyle(0xffd0a0, 1).fillCircle(240, GROUND_Y - 6, 26);
    hills(g, 0x2a1820, GROUND_Y, 3);
    ground(g, 0x3a2a2a);
    [[40, 0xf4f0ff], [84, 0xf4f0ff], [392, 0xb0303a], [436, 0xb0303a]].forEach(([x, c]) => {
      g.fillStyle(0x14101f, 1).fillRect(x, 96, 2, GROUND_Y - 96);
      g.fillStyle(c, 1).fillRect(x + 2, 98, 12, 30);
    });
  },

  // Kamakura: the shogun's wooden headquarters under the mountains.
  kamakura(scene, layer, g) {
    sky(g, 0x5a7fb8, 0xc4dcf4);
    hills(g, 0x6a7a9a, 130, 4);
    hills(g, 0x4a6a5a, 150, 7);
    g.fillStyle(0x6b4a2a, 1).fillRect(60, 110, 360, GROUND_Y - 110);
    g.fillStyle(0x4a321c, 1);
    for (let x = 60; x < 420; x += 12) g.fillRect(x, 110, 1, GROUND_Y - 110);
    g.fillStyle(0x2a2a3a, 1).fillTriangle(180, 100, 240, 72, 300, 100).fillRect(190, 98, 100, 6);
    g.fillStyle(0x14101f, 1).fillRect(214, 120, 52, GROUND_Y - 120);
    [[120, 0x3b5fc4], [352, 0x3b5fc4]].forEach(([x, c]) => {
      g.fillStyle(0x14101f, 1).fillRect(x, 78, 2, 60);
      g.fillStyle(c, 1).fillRect(x + 2, 80, 14, 34);
      g.fillStyle(0xf4f0ff, 1).fillTriangle(x + 4, 100, x + 9, 90, x + 14, 100);
    });
    ground(g, 0x8a7a5a);
  },

  // The Mongol fleet crossing toward Kyushu.
  sea(scene, layer, g) {
    sky(g, 0x1c2a4a, 0xd88a5a);
    waves(scene, layer, 0x1f3f7a, 0x2a52a0);
    ships(scene, layer, 6, 3);
    g.fillStyle(0x12203a, 1).fillRect(0, GROUND_Y + 28, W, BOTTOM - GROUND_Y - 28);
  },

  // The typhoon.
  storm(scene, layer, g) {
    sky(g, 0x0b0f1c, 0x2a3450);
    waves(scene, layer, 0x14284a, 0x1c3866);
    ships(scene, layer, 6, 16);
    const rain = scene.add.graphics();
    rain.fillStyle(0xc4dcf4, 0.5);
    for (let i = 0; i < 90; i++) rain.fillRect((i * 53) % (W + 60) - 30, TOP - 40 + (i * 37) % 220, 1, 7);
    layer.add(rain);
    scene.tweens.add({ targets: rain, y: 40, x: -14, duration: 260, repeat: -1 });
    scene.time.addEvent({ delay: 1700, loop: true, callback: () => scene.cameras.main.flash(120, 220, 230, 255) });
  },

  // A skyline of domes and minarets at dusk.
  city(scene, layer, g) {
    sky(g, 0x2a2f6a, 0xf2a66a);
    g.fillStyle(0xffe9b0, 1).fillCircle(380, 70, 16);
    const dome = (x, r, col) => { g.fillStyle(col, 1).fillCircle(x, GROUND_Y - 22, r).fillRect(x - r, GROUND_Y - 22, r * 2, 22); g.fillStyle(0xe8b84a, 1).fillRect(x - 1, GROUND_Y - 22 - r - 6, 2, 6); };
    const tower = (x, h, col) => { g.fillStyle(col, 1).fillRect(x, GROUND_Y - h, 5, h).fillTriangle(x - 1, GROUND_Y - h, x + 2.5, GROUND_Y - h - 12, x + 6, GROUND_Y - h); g.fillRect(x - 2, GROUND_Y - h * 0.6, 9, 2); };
    [[60, 70], [118, 96], [200, 60], [282, 100], [362, 96], [430, 66]].forEach(([x, h]) => tower(x, h, 0x3a3558));
    dome(160, 26, 0x4a456a); dome(240, 40, 0x57527a); dome(320, 26, 0x4a456a); dome(90, 16, 0x3a3558); dome(400, 16, 0x3a3558);
    g.fillStyle(0x2a2644, 1).fillRect(0, GROUND_Y - 22, W, 22);
    for (let x = 8; x < W; x += 14) g.fillStyle(0xffd27a, 1).fillRect(x, GROUND_Y - 14 - (x % 3) * 3, 2, 3);
    ground(g, 0xc9b48a);
    for (let x = 0; x < W; x += 24) g.fillStyle(0xb39c72, 1).fillRect(x, GROUND_Y + 8 + (x % 48 ? 8 : 0), 14, 1);
  },
  // An open plain under gun smoke.
  plain(scene, layer, g) {
    sky(g, 0x8a8f9a, 0xe9d7a8);
    hills(g, 0xa89a78, GROUND_Y, 3); hills(g, 0x8f8262, GROUND_Y, 7);
    ground(g, 0xbfa46a);
    for (let i = 0; i < 9; i++) {
      const puff = scene.add.graphics();
      puff.fillStyle(0xe8e4dc, 0.55).fillCircle(0, 0, 9 + (i % 3) * 4).fillCircle(10, -4, 7);
      puff.setPosition(40 + i * 50, GROUND_Y - 30 - (i % 4) * 14);
      layer.add(puff);
      scene.tweens.add({ targets: puff, x: puff.x - 40, y: puff.y - 16, alpha: 0.2, duration: 3600 + i * 300, yoyo: true, repeat: -1 });
    }
    for (let x = 30; x < W; x += 60) { g.fillStyle(0x3a3a44, 1).fillRect(x, GROUND_Y - 6, 18, 5); g.fillStyle(0x5a3d24, 1).fillCircle(x + 5, GROUND_Y + 1, 4); }
  },
  // A walled garden with a white marble tomb and its reflection.
  garden(scene, layer, g) {
    sky(g, 0x8fc7e8, 0xffe6c8);
    g.fillStyle(0xf6f3ec, 1).fillRect(190, GROUND_Y - 60, 100, 60).fillCircle(240, GROUND_Y - 66, 26).fillRect(160, GROUND_Y - 8, 160, 8);
    g.fillStyle(0xd5d0c4, 1).fillRect(270, GROUND_Y - 60, 20, 60).fillTriangle(226, GROUND_Y - 6, 240, GROUND_Y - 40, 254, GROUND_Y - 6);
    [150, 176, 300, 326].forEach(x => { g.fillStyle(0xf6f3ec, 1).fillRect(x, GROUND_Y - 78, 5, 78).fillCircle(x + 2.5, GROUND_Y - 80, 4); });
    g.fillStyle(0xe8b84a, 1).fillRect(239, GROUND_Y - 102, 2, 10);
    ground(g, 0x5d9c4b);
    g.fillStyle(0x3fb5c4, 1).fillRect(214, GROUND_Y + 2, 52, 26); g.fillStyle(0xdff7f8, 0.6).fillRect(226, GROUND_Y + 4, 28, 20);
    [40, 90, 130, 350, 390, 440].forEach(x => { g.fillStyle(0x24552f, 1).fillTriangle(x - 7, GROUND_Y + 2, x, GROUND_Y - 44, x + 7, GROUND_Y + 2); });
  },
  // Outside a great city at first light: water, far domes, open ground for a siege.
  walls(scene, layer, g) {
    sky(g, 0x4a4f8a, 0xffc890);
    g.fillStyle(0xfff0c0, 1).fillCircle(96, GROUND_Y - 34, 13);
    g.fillStyle(0x6a6a9a, 1);
    [[250, 30], [300, 46], [356, 34], [410, 26], [452, 38]].forEach(([x, r]) => { g.fillCircle(x, GROUND_Y - 34, r * 0.55).fillRect(x - r * 0.55, GROUND_Y - 34, r * 1.1, 14); });
    [[226, 56], [276, 70], [330, 62], [386, 54], [436, 64]].forEach(([x, h]) => g.fillRect(x, GROUND_Y - 22 - h * 0.6, 3, h * 0.6));
    g.fillStyle(0x3a5f9a, 1).fillRect(0, GROUND_Y - 22, W, 22);
    g.fillStyle(0xffffff, 0.22); for (let x = 6; x < W; x += 26) g.fillRect(x + (x % 3) * 4, GROUND_Y - 18 + (x % 4) * 4, 10, 1);
    ground(g, 0x9a8f5a);
    g.fillStyle(0x857a48, 1); for (let x = 0; x < W; x += 18) g.fillRect(x + (x % 5), GROUND_Y + 5 + (x % 3) * 7, 8, 1);
  },
  // A palace hall: arches, lamps and a long carpet.
  hall(scene, layer, g) {
    g.fillStyle(0x2a1a3a, 1).fillRect(0, TOP, W, GROUND_Y - TOP);
    for (let x = 0; x < W; x += 80) {
      g.fillStyle(0x3d2850, 1).fillRect(x + 10, TOP + 30, 60, GROUND_Y - TOP - 30).fillCircle(x + 40, TOP + 32, 30);
      g.fillStyle(0x1c2a5a, 1).fillRect(x + 24, TOP + 44, 32, 46).fillCircle(x + 40, TOP + 44, 16);
      g.fillStyle(0xffe9b0, 0.5).fillRect(x + 28, TOP + 50, 2, 34).fillRect(x + 39, TOP + 40, 2, 44).fillRect(x + 50, TOP + 50, 2, 34);
      g.fillStyle(0xe8b84a, 1).fillRect(x + 8, TOP + 100, 64, 2);
      g.fillStyle(0x5a3a6a, 1).fillRect(x - 5, TOP, 10, GROUND_Y - TOP); g.fillStyle(0x7a5a8a, 1).fillRect(x - 5, TOP, 3, GROUND_Y - TOP);
    }
    g.fillStyle(0x2f8f8a, 1).fillRect(0, GROUND_Y - 12, W, 12);
    for (let x = 0; x < W; x += 12) g.fillStyle(x % 24 ? 0xf0e8d8 : 0x3a6ac4, 1).fillRect(x + 2, GROUND_Y - 9, 6, 6);
    ground(g, 0x6a4a3a);
    g.fillStyle(0xa02a34, 1).fillRect(0, GROUND_Y + 6, W, 16);
    g.fillStyle(0xe8b84a, 1).fillRect(0, GROUND_Y + 6, W, 1).fillRect(0, GROUND_Y + 21, W, 1);
    for (let x = 6; x < W; x += 20) g.fillRect(x, GROUND_Y + 12, 6, 4);
  },
  // An army camp at night under the stars.
  camp(scene, layer, g) {
    sky(g, 0x0a0d24, 0x2a2f5a);
    for (let i = 0; i < 46; i++) g.fillStyle(0xffffff, 0.5 + (i % 3) * 0.2).fillRect((i * 97) % W, TOP + (i * 41) % 90, 1, 1);
    g.fillStyle(0xf4f0d8, 1).fillCircle(400, 50, 11); g.fillStyle(0x0a0d24, 1).fillCircle(395, 47, 10);
    hills(g, 0x1a1c3a, GROUND_Y, 5);
    [[50, 0x3a2a4a], [120, 0x4a2a3a], [360, 0x3a2a4a], [430, 0x4a2a3a]].forEach(([x, c]) => { g.fillStyle(c, 1).fillTriangle(x - 20, GROUND_Y, x, GROUND_Y - 30, x + 20, GROUND_Y); g.fillStyle(0xffb060, 0.8).fillRect(x - 2, GROUND_Y - 8, 4, 8); });
    ground(g, 0x3a3428);
  },
  // A limestone rock shelter in a river canyon at dusk (Chapter 1). The overhang hangs over
  // the left of the picture; the canyon opens to the right.
  shelter(scene, layer, g) {
    grad(g, 0x2b2350, 0xf2a25e);
    glow(g, 410, 130, 11, 0xffc27a, 0xffe6b0);
    mesas(g, 0xb97f7c, 0xf0b48a, 138, 2);
    haze(g, 0xf2a878, 124, 16, 0.55);
    mesas(g, 0x8a566a, 0xd98f6e, 153, 6);
    // the far wall of the canyon, close on the right
    poly(g, 0x5e3c52, [[392, 168], [402, 124], [418, 100], [430, 72], [452, 60], [480, 52], [480, 168]]);
    poly(g, 0xc27a5e, [[402, 124], [418, 100], [430, 72], [452, 60], [455, 64], [436, 78], [425, 104], [411, 128]], 0.85);
    for (let i = 0; i < 9; i++) g.fillStyle(0x452a40, 0.8).fillRect(424 + Math.floor(rnd(i, 3) * 44), 76 + i * 10, 8 + Math.floor(rnd(i, 5) * 14), 1);
    // the river, far off, holding the last light
    poly(g, 0xf8cc92, [[236, 161], [318, 156], [392, 158], [392, 161], [318, 160], [236, 165]], 0.85);
    // the back wall of the hollow, deep in shadow
    poly(g, 0x35222c, [[0, 78], [214, 86], [198, 112], [180, 140], [170, 168], [0, 168]]);
    g.fillStyle(0x23141e, 1).fillEllipse(66, 150, 150, 74);
    g.fillStyle(0x1a0e18, 1).fillEllipse(52, 156, 100, 44);
    poly(g, 0x8a5a4a, [[214, 86], [198, 112], [180, 140], [170, 168], [162, 168], [172, 140], [190, 112], [203, 90]]);
    for (let i = 0; i < 22; i++) {
      const x = Math.floor(rnd(i, 21) * 150), y = 92 + Math.floor(rnd(i, 23) * 66);
      g.fillStyle(i % 3 ? 0x4a2f38 : 0x5e3d42, 1).fillRect(x, y, 5 + Math.floor(rnd(i, 25) * 10), 1);
    }
    earth(g, 0xb98a5c, 0x7a5236, 0x8f6844, 2);
    // the floor under the roof stays dim
    for (let k = 0; k < 6; k++) poly(g, 0x2a1620, [[0, GROUND_Y], [226 - k * 12, GROUND_Y], [200 - k * 14, GROUND_Y + 15 - k], [0, GROUND_Y + 15]], 0.1);
    g.fillStyle(0x8a6a3a, 1).fillEllipse(34, GROUND_Y + 7, 44, 5);
    for (let x = 16; x < 54; x += 5) g.fillStyle(0xb08e52, 1).fillRect(x, GROUND_Y + 6 + (x % 2), 3, 1);
    // the river along the front
    g.fillStyle(0x5a3c28, 1).fillRect(0, GROUND_Y + 15, W, 1);
    grad(g, 0x3d6f8c, 0x1c3a58, GROUND_Y + 16, BOTTOM, 4);
    for (let x = 4; x < W; x += 26) g.fillStyle(x > 230 ? 0xf2b27a : 0x8ec0d0, 0.65).fillRect(x + (x % 3) * 3, GROUND_Y + 18 + (x % 4) * 2, 9 + (x % 5), 1);
    // the overhanging roof of rock
    const under = [[0, 104], [24, 92], [60, 84], [110, 80], [150, 84], [176, 92], [196, 96], [212, 90], [226, 74], [246, 68], [268, 56], [300, 50], [318, 38], [340, 30], [352, 18]];
    poly(g, 0x7d5b50, [[0, TOP], ...[...under].reverse()]);
    poly(g, 0x452e34, [...under, ...[...under].reverse().map(([x, y]) => [x - 12, y - 11])]);
    poly(g, 0xe29a68, [...under.slice(7), ...under.slice(7).reverse().map(([x, y]) => [x - 3, y - 1])], 0.9);
    for (let i = 0; i < 44; i++) {
      const x = Math.floor(rnd(i, 31) * 330), y = TOP + 3 + Math.floor(rnd(i, 33) * 62), w = 8 + Math.floor(rnd(i, 35) * 22);
      if (y > (x < 200 ? 68 : 78 - (x - 200) * 0.45) - 10 || x + w > 340 - (y - TOP) * 1.9) continue;
      g.fillStyle(0x5a3f3c, 1).fillRect(x, y, w, 1);
      g.fillStyle(0x9c7864, 0.8).fillRect(x + 1, y + 1, w - 3, 1);
    }
    for (let k = 0; k < 6; k++) poly(g, 0x24162a, [[0, TOP], [200 - k * 30, TOP], [150 - k * 26, TOP + 30 - k * 3], [0, TOP + 70 - k * 8]], 0.09);
    // dry grass hanging from the lip
    [224, 244, 266, 298].forEach((x, i) => g.fillStyle(0x8a7a3a, 1).fillRect(x, under[8 + i][1] + 1, 1, 5 + (i % 2) * 3).fillRect(x + 3, under[8 + i][1] + 2, 1, 3));
    boulder(g, 196, GROUND_Y + 1, 9, 0x8a6a58);
    boulder(g, 424, GROUND_Y + 2, 7, 0x9a6e5a);
    // yucca on the flats: spiky leaves and a tall bloom stalk
    [276, 344, 384, 458].forEach((x, i) => {
      g.fillStyle(0x180c30, 0.25).fillEllipse(x + 3, GROUND_Y + 1, 16, 3);
      g.fillStyle(0x3f5a2c, 1).fillTriangle(x - 8, GROUND_Y - 4, x - 1, GROUND_Y, x + 1, GROUND_Y).fillTriangle(x - 5, GROUND_Y - 10, x - 1, GROUND_Y, x + 1, GROUND_Y);
      g.fillStyle(0x6f9448, 1).fillTriangle(x - 1, GROUND_Y, x + 1, GROUND_Y - 12, x + 2, GROUND_Y).fillTriangle(x, GROUND_Y, x + 6, GROUND_Y - 9, x + 2, GROUND_Y).fillTriangle(x, GROUND_Y, x + 9, GROUND_Y - 4, x + 2, GROUND_Y);
      const top = GROUND_Y - 30 - (i % 2) * 8;
      g.fillStyle(0x7a6a3a, 1).fillRect(x, top, 1, GROUND_Y - top - 8);
      g.fillStyle(0xd8c8a0, 1).fillRect(x - 1, top - 7, 3, 9);
      g.fillStyle(0xfff0d0, 1).fillRect(x + 1, top - 7, 1, 8);
    });
  },

  // The open grassland of Central Asia: far snow ranges, herds, round felt tents.
  steppe(scene, layer, g) {
    grad(g, 0x4f90d6, 0xe8f0dc);
    glow(g, 96, 56, 9, 0xfff2c0);
    ridge(g, 0xf2f6fc, 126, 40, 24, 3);
    ridge(g, 0xa4b8d6, 132, 40, 24, 3, 0xc4d2e6);
    haze(g, 0xe4ecdc, 108, 26, 0.8);
    ridge(g, 0x7f9c8c, 142, 18, 34, 8, 0x9cb898);
    haze(g, 0xd0e0bc, 132, 12, 0.5);
    roll(g, 0x8cb468, 150, 4, 12, 0xa4c878);
    // a river winding through the grass
    poly(g, 0xbfe0ee, [[150, 150], [214, 153], [262, 151], [330, 155], [330, 157], [262, 154], [214, 156], [150, 152]], 0.9);
    // herds far off
    for (let i = 0; i < 16; i++) {
      const x = 180 + Math.floor(rnd(i, 4) * 150), y = 158 + Math.floor(rnd(i, 6) * 6);
      g.fillStyle(i % 4 ? 0x4a3424 : 0xe6dec8, 1).fillRect(x, y, 3, 2).fillRect(x + 3, y - 1, 1, 1);
    }
    yurt(g, 92, 158, 0.7); yurt(g, 384, 157, 0.6);
    g.fillStyle(0x7aa457, 1).fillRect(0, 164, W, 4);
    g.fillStyle(0x8cb468, 1).fillRect(0, 164, W, 1);
    yurt(g, 34, 167, 1.25); yurt(g, 440, 167, 1.4);
    // a spirit banner of horse tails by the near tent
    g.fillStyle(0x2a1a12, 1).fillRect(404, 122, 2, 46);
    g.fillStyle(0xf4f0e0, 1).fillRect(401, 124, 8, 2).fillRect(402, 126, 1, 7).fillRect(404, 126, 1, 9).fillRect(407, 126, 1, 7);
    earth(g, 0x7fa650, 0x4a7436, 0x5d8840, 4);
    tufts(g, 0x4a7436, 0xa8cc6a, 2, 30);
    for (let i = 0; i < 14; i++) g.fillStyle(i % 2 ? 0xf4f0e0 : 0xf2d35b, 1).fillRect(Math.floor(rnd(i, 17) * W), GROUND_Y + 4 + Math.floor(rnd(i, 19) * 20), 1, 1);
  },

  // A walled Chinese city: misty peaks, a pagoda, palace roofs and a gate tower.
  china(scene, layer, g) {
    grad(g, 0x7fb0dc, 0xf6ead0);
    glow(g, 404, 50, 8, 0xfff0c0);
    ridge(g, 0xb9c8d8, 122, 54, 20, 11, 0xd2dde8);
    haze(g, 0xf0f0e2, 92, 34, 0.9);
    ridge(g, 0x8fa6b4, 132, 36, 28, 4, 0xaabfc8);
    haze(g, 0xe6ead8, 110, 24, 0.7);
    const wy = 122;
    // a pagoda inside the walls, paled by distance
    for (let k = 0; k < 5; k++) {
      const bw = 26 - k * 4, y = wy - k * 16;
      g.fillStyle(0xc4b4a8, 1).fillRect(84 - bw / 2, y - 11, bw, 11);
      g.fillStyle(0x9c8e90, 1).fillRect(84 + bw * 0.15, y - 11, bw * 0.35, 11);
      g.fillStyle(0x4a4458, 1).fillRect(83, y - 8, 2, 5);
      eave(g, 84, y - 11, bw + 10, 5, 0x5f7284);
    }
    g.fillStyle(0xe8b84a, 1).fillRect(83, wy - 92, 2, 12).fillRect(82, wy - 88, 4, 1).fillRect(82, wy - 85, 4, 1);
    // the palace hall: red pillars under yellow tiles
    const hall = (cx, top, w, h, tiles) => {
      g.fillStyle(0xb4483c, 1).fillRect(cx - w / 2, top, w, h);
      g.fillStyle(0x7c2c2c, 1).fillRect(cx + w * 0.18, top, w * 0.32, h);
      for (let x = cx - w / 2; x <= cx + w / 2 - 2; x += 9) g.fillStyle(0x5e1e24, 1).fillRect(x, top, 2, h);
      g.fillStyle(0x3f8f8a, 1).fillRect(cx - w / 2, top, w, 2);
      eave(g, cx, top, w + 14, Math.max(8, h * 0.7), tiles);
    };
    hall(206, wy - 16, 72, 16, 0xd8a43c);
    hall(206, wy - 36, 44, 9, 0xd8a43c);
    g.fillStyle(0xfff0b0, 1).fillRect(192, wy - 46, 2, 2).fillRect(218, wy - 46, 2, 2);
    // the city wall
    grad(g, 0xa3a1b4, 0x66647c, wy, GROUND_Y, 7);
    for (let x = 0; x < W; x += 10) { g.fillStyle(0x9a98ac, 1).fillRect(x, wy - 4, 6, 4); g.fillStyle(0xc8c6d6, 1).fillRect(x, wy - 4, 6, 1); g.fillStyle(0x6e6c84, 1).fillRect(x + 5, wy - 4, 1, 4); }
    g.fillStyle(0xc8c6d6, 1).fillRect(0, wy, W, 2);
    for (let row = 0; row < 8; row++) {
      g.fillStyle(0x4a4860, 0.3).fillRect(0, wy + 6 + row * 6, W, 1);
      for (let x = (row % 2) * 7; x < W; x += 14) g.fillStyle(0x4a4860, 0.22).fillRect(x, wy + 7 + row * 6, 1, 5);
    }
    g.fillStyle(0x4f6a4a, 0.5); for (let i = 0; i < 20; i++) g.fillRect(Math.floor(rnd(i, 41) * W), GROUND_Y - 3 - Math.floor(rnd(i, 43) * 6), 6 + (i % 4) * 3, 2);
    g.fillStyle(0x2a2438, 0.3).fillRect(0, GROUND_Y - 8, W, 8);
    // the gate and its tower
    const cx = 312;
    hall(cx, wy - 22, 70, 18, 0x4f6058);
    hall(cx, wy - 42, 46, 10, 0x4f6058);
    g.fillStyle(0xe8b84a, 1).fillRect(cx - 14, wy - 53, 2, 3).fillRect(cx + 12, wy - 53, 2, 3);
    g.fillStyle(0x7e7c94, 1).fillRect(cx - 22, wy + 2, 44, GROUND_Y - wy - 2);
    g.fillStyle(0xb4b2c4, 1).fillRect(cx - 22, wy + 2, 2, GROUND_Y - wy - 2);
    g.fillStyle(0x221c30, 1).fillRect(cx - 13, GROUND_Y - 28, 26, 28).fillCircle(cx, GROUND_Y - 28, 13);
    g.fillStyle(0x4c4664, 1).fillRect(cx - 7, GROUND_Y - 22, 14, 22).fillCircle(cx, GROUND_Y - 22, 7);
    g.fillStyle(0xf6ead0, 0.5).fillRect(cx - 3, GROUND_Y - 16, 6, 16);
    [cx - 30, cx + 28].forEach(x => {
      g.fillStyle(0xff9a4a, 0.16).fillCircle(x + 1, wy + 16, 9); g.fillStyle(0xff9a4a, 0.22).fillCircle(x + 1, wy + 16, 5);
      g.fillStyle(0x2a2438, 1).fillRect(x + 1, wy + 8, 1, 5);
      g.fillStyle(0xd63a2e, 1).fillRect(x - 1, wy + 13, 5, 6); g.fillStyle(0xffb060, 1).fillRect(x, wy + 15, 2, 2); g.fillStyle(0xe8b84a, 1).fillRect(x - 1, wy + 12, 5, 1).fillRect(x + 1, wy + 19, 1, 3);
    });
    [[30, 0xe8c040], [150, 0x3f8f8a], [434, 0xd63a2e]].forEach(([x, c]) => {
      g.fillStyle(0x2a2438, 1).fillRect(x, wy - 30, 1, 28);
      g.fillStyle(c, 1).fillTriangle(x + 1, wy - 30, x + 13, wy - 26, x + 1, wy - 21);
      g.fillStyle(mix(c, 0x000000, 0.35), 1).fillTriangle(x + 1, wy - 25, x + 13, wy - 26, x + 1, wy - 21);
    });
    // a willow by the wall
    g.fillStyle(0x180c30, 0.25).fillEllipse(456, GROUND_Y, 44, 5);
    poly(g, 0x4a3828, [[448, GROUND_Y], [454, GROUND_Y], [453, 140], [458, 120], [454, 120], [449, 140]]);
    g.fillStyle(0x4f7a4a, 1).fillEllipse(452, 112, 54, 22);
    g.fillStyle(0x86ac5c, 1).fillEllipse(446, 107, 34, 10);
    for (let i = 0; i < 12; i++) { const x = 428 + i * 4.5; g.fillStyle(i % 2 ? 0x4f7a4a : 0x78a054, 1).fillRect(x, 114, 1, 14 + Math.floor(rnd(i, 51) * 22)); }
    // paved ground
    grad(g, 0xc8bca4, 0x857864, GROUND_Y, BOTTOM, 6);
    g.fillStyle(0xe6dcc6, 1).fillRect(0, GROUND_Y, W, 1);
    for (let row = 0; row < 4; row++) {
      g.fillStyle(0x6a5e4c, 0.4).fillRect(0, GROUND_Y + 5 + row * 7, W, 1);
      for (let x = (row % 2) * 13; x < W; x += 26 + row * 4) g.fillStyle(0x6a5e4c, 0.32).fillRect(x, GROUND_Y + 5 + row * 7, 1, 7);
    }
    g.fillStyle(0xf6ead0, 0.2).fillRect(cx - 14, GROUND_Y + 1, 28, 27);
  },

  // The countryside of western Europe: strip fields, a village with its church, a castle on the hill.
  castle(scene, layer, g) {
    grad(g, 0x5a9cdc, 0xe8f2ee);
    glow(g, 244, 42, 9, 0xfff6d0);
    roll(g, 0xa6c2d8, 132, 5, 18, 0xb8d0e0);
    haze(g, 0xe6f0ea, 118, 18, 0.75);
    roll(g, 0x86b092, 142, 9, 14, 0x9cc09c);
    haze(g, 0xd8e8cc, 134, 10, 0.4);
    // the castle hill
    g.fillStyle(0x6f9f6e, 1).fillEllipse(376, 154, 250, 78);
    g.fillStyle(0x8cb87c, 1).fillEllipse(352, 146, 170, 52);
    g.fillStyle(0xd8cfa8, 0.8); [[300, 150], [318, 141], [336, 134], [350, 126]].forEach(([x, y]) => g.fillRect(x, y, 10, 2));
    const stone = 0xbdb6b0, dk = 0x8a8590, lt = 0xe2dcd2;
    const tower = (x, top, w, base, cone) => {
      g.fillStyle(stone, 1).fillRect(x, top, w, base - top); g.fillStyle(dk, 1).fillRect(x + w * 0.6, top, w * 0.4, base - top); g.fillStyle(lt, 1).fillRect(x, top, 2, base - top);
      if (cone) { poly(g, 0x4f5f86, [[x - 2, top], [x + w / 2, top - w * 1.3], [x + w + 2, top]]); poly(g, 0x7486b0, [[x - 2, top], [x + w / 2, top - w * 1.3], [x + w * 0.4, top]]); }
      else for (let c = x; c < x + w; c += 4) g.fillStyle(c - x < w * 0.6 ? stone : dk, 1).fillRect(c, top - 3, 2, 3);
      g.fillStyle(0x2a2440, 1).fillRect(x + Math.floor(w * 0.35), top + 6, 1, 4);
    };
    g.fillStyle(stone, 1).fillRect(330, 106, 96, 14); g.fillStyle(dk, 1).fillRect(388, 106, 38, 14); g.fillStyle(lt, 1).fillRect(330, 106, 96, 1);
    for (let x = 330; x < 426; x += 6) g.fillStyle(x < 388 ? stone : dk, 1).fillRect(x, 103, 3, 3);
    tower(322, 96, 11, 122, true); tower(422, 98, 11, 122, true);
    tower(358, 80, 30, 116, false);
    tower(350, 72, 10, 116, true); tower(386, 76, 9, 116, true);
    g.fillStyle(0x2a2440, 1).fillRect(370, 106, 6, 10).fillCircle(373, 106, 3);
    g.fillStyle(0x2a2440, 1).fillRect(372, 62, 1, 16); g.fillStyle(0xc8323a, 1).fillTriangle(373, 62, 384, 65, 373, 69);
    // strip fields
    const strips = [0x8fbf5a, 0xdcc860, 0x6fa64e, 0xb08e5c, 0x9ccc62, 0xd4bc58, 0x7ab054, 0xa88a58];
    for (let i = 0; i < 12; i++) {
      const x0 = -40 + i * 46, sk = x => 240 + (x - 240) * 1.45;
      poly(g, strips[i % strips.length], [[x0, 148], [x0 + 46, 148], [sk(x0 + 46), GROUND_Y], [sk(x0), GROUND_Y]]);
      poly(g, 0x3f6a34, [[x0, 148], [x0 + 2, 148], [sk(x0) + 3, GROUND_Y], [sk(x0), GROUND_Y]], 0.8);
      if (i % 4 === 3) for (let k = 0; k < 5; k++) poly(g, 0x7a6040, [[x0 + 6 + k * 8, 148], [x0 + 8 + k * 8, 148], [sk(x0 + 8 + k * 8), GROUND_Y], [sk(x0 + 6 + k * 8), GROUND_Y]], 0.6);
    }
    g.fillStyle(0xd8e8cc, 0.35).fillRect(0, 148, W, 5);
    g.fillStyle(0xd8e8cc, 0.18).fillRect(0, 153, W, 5);
    // the village and its church
    poly(g, 0xd8c8a0, [[150, 150], [162, 150], [214, GROUND_Y], [188, GROUND_Y]]);
    house(g, 30, 152, 18, 11, 0xe8e0cc, 0x8a4a34, 9); house(g, 52, 153, 15, 9, 0xe0d4b8, 0x9a5a3a, 8);
    house(g, 132, 152, 17, 10, 0xe8e0cc, 0x7a4630, 9); house(g, 154, 154, 14, 9, 0xe0d4b8, 0x8a4a34, 7);
    [[30, 18, 11], [132, 17, 10]].forEach(([x, w, h]) => { g.fillStyle(0x5a3d24, 1).fillRect(x, 152 - h, w * 0.62, 1).fillRect(x + 6, 152 - h, 1, h).fillRect(x, 152 - 5, w * 0.62, 1); });
    g.fillStyle(0xd8d0c0, 1).fillRect(76, 134, 34, 18); g.fillStyle(0xa8a0a0, 1).fillRect(98, 134, 12, 18);
    poly(g, 0x7a4234, [[74, 134], [80, 124], [108, 124], [112, 134]]); poly(g, 0xa85c44, [[74, 134], [80, 124], [94, 124], [90, 134]]);
    g.fillStyle(0xd8d0c0, 1).fillRect(108, 112, 11, 40); g.fillStyle(0xa8a0a0, 1).fillRect(115, 112, 4, 40);
    poly(g, 0x4f5f86, [[106, 112], [113.5, 88], [121, 112]]); poly(g, 0x7486b0, [[106, 112], [113.5, 88], [112, 112]]);
    g.fillStyle(0xe8b84a, 1).fillRect(113, 82, 1, 6).fillRect(111, 84, 5, 1);
    g.fillStyle(0x2a2440, 1).fillRect(112, 118, 3, 5).fillRect(82, 140, 2, 6).fillRect(90, 140, 2, 6);
    g.fillStyle(0xffffff, 0.3).fillEllipse(44, 134, 6, 3).fillEllipse(48, 128, 9, 4);
    tree(g, 16, 154, 7, 0x3f7a44, 0x7ab85a); tree(g, 176, 152, 5, 0x3f7a44, 0x7ab85a); tree(g, 232, 150, 4, 0x4f8a54, 0x86c06a);
    tree(g, 262, 151, 5, 0x4f8a54, 0x86c06a); tree(g, 296, 156, 6, 0x3f7a44, 0x7ab85a); tree(g, 458, 158, 8, 0x356e3c, 0x6fae52);
    earth(g, 0x6e9e4a, 0x3c6632, 0x55843e, 6);
    poly(g, 0xcdbc92, [[188, GROUND_Y], [214, GROUND_Y], [270, BOTTOM], [206, BOTTOM]]);
    poly(g, 0xa89468, [[206, GROUND_Y], [214, GROUND_Y], [270, BOTTOM], [252, BOTTOM]], 0.6);
    tufts(g, 0x3c6632, 0x9ccc62, 8, 22);
    for (let i = 0; i < 16; i++) g.fillStyle([0xf4f0e0, 0xf2d35b, 0xe86a7a][i % 3], 1).fillRect(Math.floor(rnd(i, 61) * W), GROUND_Y + 4 + Math.floor(rnd(i, 63) * 20), 1, 1);
  },

  // A Mediterranean port at first light: a hill town, a lighthouse on the mole, boats at the quay.
  harbor(scene, layer, g) {
    grad(g, 0x5a80c8, 0xffdcae);
    glow(g, 66, 120, 10, 0xffd08a, 0xfff0c8);
    ridge(g, 0x9aa2c8, 128, 24, 40, 13, 0xc4bcd0);
    haze(g, 0xf8d8b4, 110, 20, 0.7);
    // the hill the town climbs
    poly(g, 0x7f9684, [[226, 130], [262, 114], [312, 96], [368, 80], [430, 70], [480, 66], [480, 130]]);
    poly(g, 0xa4b490, [[262, 114], [312, 96], [368, 80], [430, 70], [480, 66], [480, 72], [430, 77], [370, 88], [314, 104]], 0.8);
    const walls = [0xf0d9a8, 0xe9b89a, 0xf4ecd8, 0xdca87a, 0xf2c8a0];
    for (let r = 3; r >= 0; r--) {
      const by = 129 - r * 13, pale = r * 0.16;
      for (let x = 258 + r * 36, i = 0; x < W; i++) {
        const w = 13 + Math.floor(rnd(i, r + 70) * 8), h = 11 + Math.floor(rnd(i, r + 75) * 7);
        house(g, x, by, w, h, mix(walls[(i + r) % walls.length], 0xc4c0d8, pale), mix(0xb8553a, 0xc4c0d8, pale), i % 3 ? 0 : 5);
        if ((i + r) % 4 === 0) g.fillStyle(0xffd27a, 1).fillRect(x + Math.floor(w * 0.25), by - h + Math.floor(h * 0.35), 2, 3);
        x += w + 1;
      }
    }
    g.fillStyle(0xe8dcc8, 1).fillRect(372, 52, 8, 40); g.fillStyle(0xb0a4a8, 1).fillRect(377, 52, 3, 40);
    poly(g, 0xb8553a, [[370, 52], [376, 42], [382, 52]]); g.fillStyle(0x2a2440, 1).fillRect(374, 56, 3, 5);
    // the mole and its lighthouse
    g.fillStyle(0x7a7488, 1).fillRect(150, 123, 90, 7); g.fillStyle(0xb0a8b4, 1).fillRect(150, 123, 90, 1);
    for (let x = 152; x < 240; x += 9) g.fillStyle(0x5a5468, 1).fillRect(x, 126 + (x % 2), 5, 3);
    poly(g, 0xe8dcc8, [[188, 124], [204, 124], [202, 84], [190, 84]]); poly(g, 0xb0a4a8, [[198, 124], [204, 124], [202, 84], [197, 84]]);
    g.fillStyle(0x8a8090, 1).fillRect(187, 82, 18, 3);
    poly(g, 0xe8dcc8, [[191, 82], [201, 82], [200, 60], [192, 60]]); poly(g, 0xb0a4a8, [[197, 82], [201, 82], [200, 60], [197, 60]]);
    g.fillStyle(0x8a8090, 1).fillRect(190, 58, 12, 2);
    glow(g, 196, 54, 3, 0xffe08a, 0xfff6c8);
    g.fillStyle(0x2a2440, 1).fillRect(193, 50, 1, 8).fillRect(198, 50, 1, 8); poly(g, 0xb8553a, [[191, 50], [196, 44], [201, 50]]);
    g.fillStyle(0x2a2440, 1).fillRect(195, 100, 2, 4).fillRect(195, 70, 2, 3);
    // the water
    grad(g, 0x8fb0d0, 0x2c5a94, 129, GROUND_Y, 9);
    g.fillStyle(0xfff0d0, 0.6).fillRect(0, 129, W, 1);
    for (let k = 0; k < 9; k++) g.fillStyle(0xffe2b0, 0.75 - k * 0.05).fillRect(66 - 5 - k * 2 + (k % 2) * 3, 131 + k * 4, 10 + k * 4, 1);
    for (let i = 0; i < 40; i++) g.fillStyle(0xffffff, 0.14 + (i % 3) * 0.07).fillRect(Math.floor(rnd(i, 81) * W), 132 + Math.floor(rnd(i, 83) * 34), 5 + (i % 4) * 4, 1);
    for (let x = 262; x < W; x += 7) g.fillStyle(walls[(x >> 2) % walls.length], 0.16).fillRect(x, 130, 5, 6 + (x % 5) * 2);
    g.fillStyle(0xe8dcc8, 0.2).fillRect(193, 130, 6, 22);
    boat(g, 36, 139, 0.7); boat(g, 250, 152, 1); boat(g, 318, 159, 1.3); boat(g, 428, 155, 1.15);
    // the quay
    grad(g, 0xcbb994, 0x7f6e54, GROUND_Y, BOTTOM, 6);
    g.fillStyle(0xeee2bc, 1).fillRect(0, GROUND_Y, W, 1);
    g.fillStyle(0x5a4c3a, 0.5).fillRect(0, GROUND_Y + 6, W, 1);
    for (let x = 0; x < W; x += 16) g.fillStyle(0x5a4c3a, 0.4).fillRect(x, GROUND_Y + 1, 1, 5);
    for (let row = 0; row < 3; row++) {
      g.fillStyle(0x5a4c3a, 0.35).fillRect(0, GROUND_Y + 13 + row * 7, W, 1);
      for (let x = (row % 2) * 12; x < W; x += 24) g.fillStyle(0x5a4c3a, 0.3).fillRect(x, GROUND_Y + 7 + row * 7, 1, 6);
    }
    [96, 276, 396].forEach(x => {
      g.fillStyle(0x180c30, 0.3).fillEllipse(x + 3, GROUND_Y + 2, 10, 3);
      g.fillStyle(0x2a2630, 1).fillRect(x - 2, GROUND_Y - 6, 5, 8).fillRect(x - 3, GROUND_Y - 7, 7, 2); g.fillStyle(0x6a6678, 1).fillRect(x - 2, GROUND_Y - 6, 1, 7);
    });
    [[8, 0], [22, 3]].forEach(([x, d]) => {
      g.fillStyle(0x180c30, 0.3).fillEllipse(x + 6, GROUND_Y + 10 + d, 14, 3);
      g.fillStyle(0x6b4a2a, 1).fillRect(x, GROUND_Y - 4 + d, 10, 14); g.fillStyle(0x9a7444, 1).fillRect(x, GROUND_Y - 4 + d, 3, 14);
      g.fillStyle(0x2a2630, 1).fillRect(x, GROUND_Y - 1 + d, 10, 1).fillRect(x, GROUND_Y + 6 + d, 10, 1);
    });
  },

  // The open sea by day: a far green coast, towering cloud, small sails on the horizon.
  ocean(scene, layer, g) {
    grad(g, 0x3a8adc, 0xd8f0f4, TOP, GROUND_Y - 28, 12);
    glow(g, 384, 50, 10, 0xfff4c8);
    [[250, 126, 1.2], [330, 130, 0.8], [440, 128, 1]].forEach(([x, y, s]) => {
      g.fillStyle(0xbfd0e4, 1).fillEllipse(x, y + 2 * s, 70 * s, 10 * s);
      g.fillStyle(0xf0f4fa, 1).fillEllipse(x, y - 2 * s, 64 * s, 12 * s).fillCircle(x - 14 * s, y - 9 * s, 10 * s).fillCircle(x + 2 * s, y - 15 * s, 13 * s).fillCircle(x + 18 * s, y - 8 * s, 9 * s);
      g.fillStyle(0xffffff, 1).fillCircle(x - 16 * s, y - 12 * s, 6 * s).fillCircle(x, y - 19 * s, 8 * s);
    });
    poly(g, 0x9cbcc4, [[-10, 140], [0, 124], [40, 117], [86, 121], [130, 129], [172, 134], [204, 140]]);
    poly(g, 0xb8d0cc, [[0, 124], [40, 117], [86, 121], [130, 129], [128, 131], [86, 125], [40, 122], [0, 128]]);
    poly(g, 0x5f9a78, [[-10, 140], [0, 130], [30, 126], [62, 131], [92, 140]]);
    poly(g, 0x86bc8a, [[0, 130], [30, 126], [62, 131], [56, 132], [30, 129], [0, 133]]);
    g.fillStyle(0xf4e6bc, 1).fillRect(0, 138, 96, 1);
    [14, 36, 52].forEach(x => palm(g, x, 133, 7, 0x3f7a54, 0x6fae6a));
    [[300, 136], [352, 137]].forEach(([x, y]) => { g.fillStyle(0x2a1a12, 1).fillRect(x - 4, y, 9, 2); g.fillStyle(0xf4ecd8, 1).fillTriangle(x - 3, y - 1, x + 3, y - 1, x - 1, y - 9); });
    waves(scene, layer, 0x1a5fa0, 0x4aa4d8);
    g.fillStyle(0x144a80, 1).fillRect(0, GROUND_Y + 28, W, BOTTOM - GROUND_Y - 28);
    glitter(scene, layer, 384, 0xffffff, 0.55);
  },

  // The open sea at night under a full moon.
  seanight(scene, layer, g) {
    grad(g, 0x060a20, 0x2c4080, TOP, GROUND_Y - 28, 12);
    for (let i = 0; i < 70; i++) g.fillStyle(i % 5 ? 0xffffff : 0xc9d4ff, 0.4 + (i % 3) * 0.25).fillRect(Math.floor(rnd(i, 91) * W), TOP + Math.floor(rnd(i, 93) * 96), 1, 1);
    glow(g, 132, 58, 13, 0x9ab4ff, 0xf4f2e0);
    g.fillStyle(0xd4d0bc, 1).fillCircle(128, 54, 3).fillCircle(137, 62, 2).fillCircle(126, 64, 1.5);
    [[300, 132, 1.3], [420, 134, 1], [30, 135, 0.8]].forEach(([x, y, s]) => {
      g.fillStyle(0x6a80c0, 1).fillEllipse(x, y - 1, 80 * s, 10 * s).fillCircle(x - 12 * s, y - 6 * s, 8 * s).fillCircle(x + 10 * s, y - 8 * s, 10 * s);
      g.fillStyle(0x1c2858, 1).fillEllipse(x, y + 1, 80 * s, 10 * s).fillCircle(x - 12 * s, y - 4 * s, 8 * s).fillCircle(x + 10 * s, y - 6 * s, 10 * s);
    });
    waves(scene, layer, 0x0c1f4a, 0x24488c);
    g.fillStyle(0x08142e, 1).fillRect(0, GROUND_Y + 28, W, BOTTOM - GROUND_Y - 28);
    glitter(scene, layer, 132, 0xd4e0ff, 0.6);
  },

  // A trading town of the West African grasslands: a great mud-brick mosque, flat roofs, thorn trees.
  savanna(scene, layer, g) {
    grad(g, 0x5a9ad8, 0xf8e4b0);
    glow(g, 408, 58, 11, 0xffe8a0);
    mesas(g, 0xc4b29e, 0xead6b4, 138, 12);
    haze(g, 0xf6e4bc, 124, 16, 0.75);
    roll(g, 0xcdb872, 148, 4, 10, 0xdcc884);
    [[248, 151, 0.45], [272, 153, 0.55], [18, 152, 0.5], [462, 152, 0.5]].forEach(([x, y, s]) => acacia(g, x, y, s, 0x7f9a66, 0xa4b87a, 0x7a6a58));
    haze(g, 0xf0dca8, 146, 8, 0.3);
    g.fillStyle(0xc8ae68, 1).fillRect(0, 154, W, 14);
    const mud = 0xc48e58, lit = 0xe2b078, shade = 0x8c5e3a;
    // flat-roofed houses, the far ones paler
    [[262, 156, 22, 16, 0.3], [296, 158, 18, 20, 0.25], [420, 157, 26, 18, 0.3], [452, 159, 30, 15, 0.2]].forEach(([x, y, w, h, p]) => house(g, x, y, w, h, mix(mud, 0xf0dca8, p), mix(lit, 0xf0dca8, p)));
    [[284, 30, 30], [322, 38, 40], [368, 30, 26], [402, 34, 34]].forEach(([x, w, h], i) => {
      house(g, x, GROUND_Y, w, h, i % 2 ? 0xcc9860 : mud, lit);
      g.fillStyle(shade, 0.35).fillRect(x, GROUND_Y - 7, w, 7);
      g.fillStyle(0x3a2418, 1).fillRect(x + 4, GROUND_Y - 12, 5, 12);
      for (let k = 0; k < 3; k++) { g.fillStyle(0x5a3d24, 1).fillRect(x + 5 + k * (w / 3.4), GROUND_Y - h + 2, 3, 1); g.fillStyle(shade, 0.6).fillRect(x + 5 + k * (w / 3.4), GROUND_Y - h + 3, 3, 1); }
    });
    g.fillStyle(0x5a3d24, 1).fillRect(350, GROUND_Y - 30, 1, 30).fillRect(356, GROUND_Y - 30, 1, 30); for (let y = 4; y < 30; y += 5) g.fillRect(350, GROUND_Y - y, 7, 1);
    // the great mosque: three towers, buttresses, palm sticks set in the walls
    g.fillStyle(mud, 1).fillRect(64, 120, 172, GROUND_Y - 120);
    g.fillStyle(shade, 1).fillRect(210, 120, 26, GROUND_Y - 120);
    for (let x = 66; x < 232; x += 12) {
      if (Math.abs(x - 100) < 12 || Math.abs(x - 150) < 14 || Math.abs(x - 200) < 12) continue;
      g.fillStyle(lit, 1).fillRect(x, 116, 3, GROUND_Y - 116); g.fillStyle(shade, 1).fillRect(x + 3, 118, 2, GROUND_Y - 118);
      poly(g, lit, [[x - 1, 116], [x + 1.5, 109], [x + 4, 116]]);
    }
    [[100, 88, 22], [150, 76, 26], [200, 90, 22]].forEach(([x, top, w]) => {
      poly(g, mud, [[x - w / 2, GROUND_Y], [x - w * 0.32, top], [x + w * 0.32, top], [x + w / 2, GROUND_Y]]);
      poly(g, shade, [[x + w * 0.12, GROUND_Y], [x + w * 0.1, top], [x + w * 0.32, top], [x + w / 2, GROUND_Y]]);
      poly(g, lit, [[x - w / 2, GROUND_Y], [x - w * 0.32, top], [x - w * 0.18, top], [x - w * 0.3, GROUND_Y]]);
      poly(g, mud, [[x - 4, top], [x, top - 12], [x + 4, top]]); poly(g, shade, [[x + 1, top], [x, top - 12], [x + 4, top]]);
      g.fillStyle(0xf8f4e4, 1).fillCircle(x, top - 13, 1.5);
      for (let y = top + 8; y < GROUND_Y - 22; y += 10) for (let k = -1; k <= 1; k++) {
        g.fillStyle(0x3a2418, 1).fillRect(x + k * w * 0.22 - 1, y, 3, 1); g.fillStyle(shade, 0.7).fillRect(x + k * w * 0.22 - 1, y + 1, 3, 2);
      }
    });
    g.fillStyle(0x2a1810, 1).fillRect(145, GROUND_Y - 20, 10, 20).fillCircle(150, GROUND_Y - 20, 5);
    g.fillStyle(0x2a1810, 1).fillRect(123, 134, 2, 5).fillRect(175, 134, 2, 5);
    g.fillStyle(shade, 0.4).fillRect(64, GROUND_Y - 8, 172, 8);
    // a great baobab
    g.fillStyle(0x180c30, 0.25).fillEllipse(470, GROUND_Y + 1, 50, 6);
    poly(g, 0x8a7868, [[452, GROUND_Y], [476, GROUND_Y], [472, 126], [478, 110], [470, 112], [466, 122], [462, 108], [456, 110], [458, 126]]);
    poly(g, 0xb09c84, [[452, GROUND_Y], [458, GROUND_Y], [461, 126], [456, 110], [459, 110], [463, 124]]);
    [[448, 106], [462, 100], [476, 104], [486, 112]].forEach(([x, y]) => { g.fillStyle(0x4f7a44, 1).fillEllipse(x, y, 18, 8); g.fillStyle(0x86ac5c, 1).fillEllipse(x - 2, y - 2, 11, 4); });
    acacia(g, 30, GROUND_Y, 1.1, 0x4f7a3a, 0x86ac58);
    earth(g, 0xd8aa68, 0x96683a, 0xb88648, 7);
    g.fillStyle(0x5a3020, 0.22).fillRect(64, GROUND_Y + 1, 180, 4).fillRect(284, GROUND_Y + 1, 156, 3);
    tufts(g, 0xa8843c, 0xecd07a, 9, 22);
  },

  // Sand sea: dune behind dune, each paler than the last, and a far oasis.
  desert(scene, layer, g) {
    grad(g, 0x4682d0, 0xfbe2ac);
    glow(g, 112, 62, 13, 0xffe9a8);
    const dune = (cx, by, w, h, lit, shade) => {
      g.fillStyle(lit, 1).fillEllipse(cx, by, w, h * 2);
      poly(g, shade, [[cx + w * 0.04, by - h], [cx + w * 0.18, by - h * 0.82], [cx + w * 0.34, by - h * 0.45], [cx + w * 0.47, by], [cx + w * 0.12, by], [cx + w * 0.1, by - h * 0.5]]);
    };
    const layerOf = (by, lit, shade, list) => { list.forEach(([cx, w, h]) => dune(cx, by, w, h, lit, shade)); g.fillStyle(lit, 1).fillRect(0, by, W, GROUND_Y - by); };
    ridge(g, 0xd8bca8, 132, 16, 44, 15, 0xecd4b8);
    haze(g, 0xfbe2ac, 120, 14, 0.7);
    layerOf(142, 0xf0d6ae, 0xd6b698, [[70, 210, 24], [262, 270, 32], [440, 220, 22]]);
    haze(g, 0xf8e0b4, 132, 12, 0.5);
    g.fillStyle(0x6ab0c0, 1).fillRect(236, 142, 30, 2); g.fillStyle(0xc8ecf0, 1).fillRect(240, 142, 14, 1);
    [232, 244, 254, 270].forEach((x, i) => palm(g, x, 143, 9 + (i % 2) * 4, 0x4f7a54, 0x86ac6a));
    layerOf(156, 0xe8ba7a, 0xc08c5a, [[130, 310, 18], [390, 290, 24]]);
    layerOf(170, 0xdea65e, 0xa87440, [[30, 280, 26], [300, 400, 20]]);
    grad(g, 0xdea65e, 0x9c6a38, GROUND_Y, BOTTOM, 6);
    g.fillStyle(0xf4cc8c, 1).fillRect(0, GROUND_Y, W, 1);
    for (let i = 0; i < 46; i++) {
      const x = Math.floor(rnd(i, 101) * W), y = GROUND_Y + 3 + Math.floor(rnd(i, 103) * 24), w = 10 + (i % 4) * 6;
      g.fillStyle(0xa87440, 0.7).fillRect(x, y, w, 1).fillRect(x + 3, y + 1, w - 6, 1);
      g.fillStyle(0xf4cc8c, 0.6).fillRect(x + 1, y - 1, w - 3, 1);
    }
    boulder(g, 448, GROUND_Y + 3, 6, 0xb88a5c);
  },

  // A highland lake under two snow volcanoes: reeds and marsh (Lake Texcoco before the city).
  lake(scene, layer, g) { lakeScene(g, false); },
  // The same lake two centuries on: an island city of white houses, temples, causeways and floating gardens.
  aztec(scene, layer, g) { lakeScene(g, true); },

  // The high Andes: snow peaks, a red mountain riddled with mines, a town at its foot.
  andes(scene, layer, g) {
    grad(g, 0x2660b8, 0xdce8f2);
    glow(g, 426, 44, 8, 0xfff6d8);
    ridge(g, 0xf4f8fd, 126, 50, 17, 21);
    ridge(g, 0x8f9cc4, 132, 50, 17, 21, 0xb0bcda);
    haze(g, 0xe0e8f0, 104, 30, 0.8);
    ridge(g, 0x8a7f96, 142, 28, 36, 5, 0xa89aa8);
    haze(g, 0xdcd8d8, 130, 12, 0.45);
    // the mountain of silver
    poly(g, 0xa85a3e, [[136, 160], [204, 114], [246, 80], [270, 60], [284, 52], [298, 58], [330, 86], [376, 124], [440, 160]]);
    poly(g, 0xd07e52, [[136, 160], [204, 114], [246, 80], [270, 60], [284, 52], [280, 82], [262, 116], [236, 160]]);
    poly(g, 0x7a3c30, [[298, 58], [330, 86], [376, 124], [440, 160], [384, 160], [342, 120], [306, 84]], 0.85);
    poly(g, 0xe8a878, [[270, 60], [284, 52], [283, 62], [276, 70]]);
    [[252, 96], [274, 110], [300, 100], [232, 122], [322, 124], [288, 132], [260, 138], [346, 140]].forEach(([x, y], i) => {
      poly(g, i % 2 ? 0xd8b490 : 0xc8beb4, [[x, y + 1], [x - 4 - i % 3, y + 10], [x + 5 + i % 2, y + 10]], 0.75);
      g.fillStyle(0x2a1620, 1).fillRect(x - 1, y - 1, 3, 3); g.fillStyle(0x5a3d24, 1).fillRect(x - 2, y - 2, 5, 1);
    });
    [[226, 150, 250, 138], [250, 138, 236, 126], [236, 126, 262, 114], [262, 114, 252, 100], [330, 150, 316, 134], [316, 134, 332, 122]].forEach(([x0, y0, x1, y1]) =>
      poly(g, 0xeac8a0, [[x0, y0], [x1, y1], [x1, y1 + 1], [x0, y0 + 1]], 0.8));
    haze(g, 0xe4d4c0, 148, 12, 0.4);
    roll(g, 0xb89c62, 158, 3, 9, 0xccb074);
    // the mining town
    for (let i = 0; i < 13; i++) {
      const x = 150 + i * 16 + Math.floor(rnd(i, 111) * 5);
      if (x > 216 && x < 266) continue;
      house(g, x, 160 + (i % 3), 12 + (i % 3) * 2, 7 + (i % 2) * 3, i % 3 ? 0xf0e6d0 : 0xd8b488, 0xb04a34, 4);
    }
    g.fillStyle(0xf0e6d0, 1).fillRect(236, 144, 24, 18); g.fillStyle(0xbcb0a4, 1).fillRect(252, 144, 8, 18);
    g.fillStyle(0xb04a34, 1).fillCircle(248, 144, 7);
    g.fillStyle(0xf0e6d0, 1).fillRect(236, 144, 24, 4);
    g.fillStyle(0xf0e6d0, 1).fillRect(232, 136, 7, 26).fillRect(257, 136, 7, 26); g.fillStyle(0xbcb0a4, 1).fillRect(261, 136, 3, 26).fillRect(236, 136, 3, 26);
    g.fillStyle(0xb04a34, 1).fillTriangle(231, 136, 235.5, 129, 240, 136).fillTriangle(256, 136, 260.5, 129, 265, 136);
    g.fillStyle(0x2a2040, 1).fillRect(246, 153, 4, 9).fillRect(234, 140, 2, 3).fillRect(259, 140, 2, 3);
    g.fillStyle(0xe8b84a, 1).fillRect(248, 133, 1, 5).fillRect(246, 135, 5, 1);
    earth(g, 0xc4a662, 0x7c683c, 0x9a8248, 11);
    tufts(g, 0x8a7438, 0xe2c874, 12, 26);
    boulder(g, 40, GROUND_Y + 4, 8, 0x9a8c84); boulder(g, 438, GROUND_Y + 2, 6, 0x9a8c84); boulder(g, 58, GROUND_Y + 8, 4, 0xa89a90);
  },

  // The tear in time itself.
  rift(scene, layer, g) {
    grad(g, 0x0b0816, 0x1c1238, TOP, BOTTOM, 10);
    for (let i = 0; i < 110; i++) g.fillStyle([0x5a4a9a, 0x9a6aff, 0xe4dcff][i % 3], 1).fillRect((i * 97) % W, TOP + (i * 61) % (BOTTOM - TOP), 1, 1);
    [[150, 0x221644], [116, 0x34226a], [84, 0x4a2e92], [52, 0x6e42c8], [28, 0x9a72f0], [13, 0xd4c4ff], [5, 0xffffff]].forEach(([r, c]) => {
      g.fillStyle(c, 1).fillEllipse(W / 2, 104, r * 2.2, r * 1.05);
    });
    // shards of light thrown out from the tear
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2 + 0.2, r0 = 34 + (i % 3) * 10, r1 = 120 + (i % 4) * 34, c = Math.cos(a), s = Math.sin(a) * 0.48;
      poly(g, i % 2 ? 0xc9b8ff : 0x9a72f0, [[W / 2 + c * r0 - s * 3, 104 + s * r0 + c * 1.5], [W / 2 + c * r0 + s * 3, 104 + s * r0 - c * 1.5], [W / 2 + c * r1, 104 + s * r1]], 0.3);
    }
    g.fillStyle(0x7b3fe4, 0.14).fillRect(0, GROUND_Y, W, BOTTOM - GROUND_Y);
    g.fillStyle(0xc9b8ff, 0.22).fillRect(0, GROUND_Y, W, 1);
    for (let i = 0; i < 16; i++) g.fillStyle(0xc9b8ff, 0.25).fillRect((i * 67) % W, GROUND_Y + 4 + (i * 11) % 22, 10 + (i % 3) * 8, 1);
  }
};

export const BACKDROPS = Object.keys(PAINT);

// Backdrops that are already dark: a night wash on top of these is turned well down.
export const NIGHT_BG = ['camp', 'rift', 'storm', 'seanight'];

// The still part of a backdrop is painted once into a texture ("bd_<name>") and shown as
// one image from then on. Moving parts (waves, ships, smoke) are added to the layer each time.
export function paintBackdrop(scene, layer, key) {
  const name = PAINT[key] ? key : 'rift', tex = 'bd_' + name;
  const g = scene.make.graphics({}, false);
  PAINT[name](scene, layer, g);
  let still = g;
  try {
    if (!scene.textures.exists(tex)) g.generateTexture(tex, W, H);
    if (scene.textures.exists(tex)) { still = scene.add.image(0, 0, tex).setOrigin(0); g.destroy(); }
  } catch (e) { still = g; }
  layer.addAt(still, 0);
  return still;
}

// Life and depth on top of a painted backdrop: drifting clouds, a flock of
// birds, dust in the light, and dark shapes close to the "camera" that slide a
// little against the scene behind them. `back` is behind the actors, `front`
// is in front of them.
export function paintAtmosphere(scene, back, front, key, n = 0) {
  const day = ['court', 'estate', 'kamakura', 'city', 'plain', 'garden', 'walls', 'steppe', 'china', 'castle', 'harbor', 'savanna', 'desert', 'lake', 'aztec', 'andes'].includes(key);
  if (day) {
    const tint = key === 'city' || key === 'harbor' ? 0xffc8a8 : key === 'plain' ? 0xd8d2c4 : key === 'desert' || key === 'savanna' ? 0xfff0d0 : 0xffffff;
    for (let i = 0; i < 3; i++) {
      const c = scene.add.graphics();
      c.fillStyle(0x8a94b8, 0.22).fillEllipse(2, 3, 54 + i * 14, 8);
      c.fillStyle(tint, 0.5).fillEllipse(0, 0, 54 + i * 14, 10).fillEllipse(-12, -5, 30, 9).fillEllipse(14, -4, 26, 8);
      c.fillStyle(0xffffff, 0.34).fillEllipse(-10, -7, 18, 4);
      c.setPosition(60 + i * 150 + (n % 2) * 40, TOP + 18 + (i * 17) % 34);
      back.addAt(c, 1);
      scene.tweens.add({ targets: c, x: c.x + 36, duration: 15000 + i * 2500, yoyo: true, repeat: -1 });
    }
  }
  const gulls = ['sea', 'ocean', 'harbor'].includes(key);
  if (gulls || ['city', 'garden', 'estate', 'court', 'lake', 'aztec', 'savanna', 'castle', 'china'].includes(key)) {
    const flock = scene.add.container(-40, TOP + 30 + (n % 3) * 10);
    for (let i = 0; i < 5; i++) {
      const b = scene.add.graphics();
      b.fillStyle(gulls ? 0xe8e8f0 : 0x2a2440, 0.9).fillRect(-3, 0, 2, 1).fillRect(-1, 1, 2, 1).fillRect(1, 0, 2, 1);
      b.setPosition(-i * 9 + (i % 2) * 3, (i % 3) * 5 - i);
      flock.add(b);
      scene.tweens.add({ targets: b, scaleY: -1, duration: 260 + i * 30, yoyo: true, repeat: -1 });
    }
    back.add(flock);
    scene.tweens.add({ targets: flock, x: W + 60, y: flock.y - 14, duration: 16000, repeat: -1, repeatDelay: 3000 });
  }
  // where feet meet the ground
  const seat = scene.add.graphics();
  seat.fillStyle(0x180c30, 0.16).fillRect(0, GROUND_Y - 3, W, 5);
  seat.fillStyle(0xffffff, 0.08).fillRect(0, GROUND_Y + 2, W, 1);
  back.add(seat);
  if (key !== 'storm') {
    for (let i = 0; i < 12; i++) {
      const m = scene.add.rectangle((i * 83 + n * 31) % W, GROUND_Y - 10 - (i * 29) % 110, 1, 1, key === 'rift' ? 0xc9b8ff : 0xfff2c8, 0.7);
      front.add(m);
      scene.tweens.add({ targets: m, x: m.x - 18, y: m.y - 22, alpha: 0, duration: 5200 + i * 380, repeat: -1, delay: i * 240 });
    }
  }
  // dark shapes near the camera
  const f = scene.add.graphics(), ink = 0x140c22;
  const blades = (step, tall) => { for (let x = -12; x < W + 12; x += step) f.fillTriangle(x, BOTTOM, x + step * 0.45, BOTTOM - tall - (Math.abs(x) * 7 % 9), x + step * 0.9, BOTTOM); };
  f.fillStyle(ink, 0.94);
  if (key === 'city') {
    f.fillRect(-16, TOP, 34, BOTTOM - TOP).fillRect(W - 18, TOP, 34, BOTTOM - TOP);
    f.fillTriangle(18, TOP, 62, TOP, 18, TOP + 46).fillTriangle(W - 18, TOP, W - 62, TOP, W - 18, TOP + 46);
    f.fillRect(40, TOP, 1, 26); f.fillStyle(0xffd27a, 1).fillRect(38, TOP + 26, 5, 7); f.fillStyle(0xfff3b8, 1).fillRect(39, TOP + 28, 3, 3);
  } else if (key === 'hall') {
    f.fillRect(-10, TOP, 30, BOTTOM - TOP).fillRect(W - 20, TOP, 30, BOTTOM - TOP).fillRect(0, TOP, W, 5);
    [70, 170, 310, 410].forEach((x, i) => { f.fillStyle(ink, 0.94).fillRect(x, TOP, 1, 14 + (i % 2) * 8); f.fillStyle(0xffd27a, 1).fillRect(x - 2, TOP + 14 + (i % 2) * 8, 5, 7); f.fillStyle(0xfff3b8, 1).fillRect(x - 1, TOP + 16 + (i % 2) * 8, 3, 3); });
  } else if (key === 'plain' || key === 'battle' || key === 'walls' || key === 'camp') {
    blades(9, 8);
    [14, 26, W - 22].forEach((x, i) => { f.fillRect(x, TOP + 30 + i * 12, 2, BOTTOM - TOP); f.fillTriangle(x - 2, TOP + 30 + i * 12, x + 1, TOP + 18 + i * 12, x + 4, TOP + 30 + i * 12); });
  } else if (key === 'steppe' || key === 'andes') {
    blades(8, 7);
    f.fillEllipse(-6, BOTTOM + 2, 70, 22).fillEllipse(W + 4, BOTTOM + 3, 90, 20);
  } else if (key === 'castle') {
    blades(9, 6);
    // an oak bough leaning in from the top corner
    f.fillRect(-12, TOP + 14, 76, 3).fillRect(34, TOP + 9, 44, 2).fillRect(18, TOP + 17, 3, 14);
    for (let i = 0; i < 18; i++) { f.fillStyle(i % 3 ? 0x2f5a34 : ink, 0.95); f.fillCircle((i * 23) % 90 - 8, TOP + 5 + (i * 13) % 30, 5 + (i % 3) * 2); }
    f.fillStyle(0x6fae52, 0.9); for (let i = 0; i < 7; i++) f.fillCircle((i * 31) % 80 - 4, TOP + 6 + (i * 17) % 22, 2);
  } else if (key === 'savanna') {
    blades(10, 9);
    // a thorn bough across the top corner
    f.fillEllipse(W - 24, TOP + 3, 180, 20).fillEllipse(W - 104, TOP + 10, 64, 9);
    [W - 120, W - 84, W - 52, W - 20].forEach((x, i) => f.fillRect(x, TOP + 10, 1, 8 + (i % 2) * 6).fillRect(x - 2, TOP + 17 + (i % 2) * 6, 5, 2));
    f.fillStyle(0x5a7a3a, 0.9).fillEllipse(W - 70, TOP + 12, 70, 2);
  } else if (key === 'desert') {
    f.fillEllipse(30, BOTTOM + 6, 180, 26).fillEllipse(W - 40, BOTTOM + 8, 220, 24);
    [[W - 70, 14], [W - 58, 9], [60, 11]].forEach(([x, h]) => f.fillTriangle(x - 2, BOTTOM - 4, x, BOTTOM - 4 - h, x + 2, BOTTOM - 4).fillTriangle(x, BOTTOM - 4, x + 6, BOTTOM - h, x + 3, BOTTOM - 4));
  } else if (key === 'shelter') {
    // the lip of the overhang above, boulders and a yucca close by
    f.fillTriangle(-14, TOP, 150, TOP, -14, TOP + 30).fillRect(-14, TOP, 250, 3);
    f.fillEllipse(-4, BOTTOM + 2, 96, 34).fillEllipse(58, BOTTOM + 5, 60, 18).fillEllipse(W + 2, BOTTOM + 4, 110, 26);
    [[-9, 2], [-6, 12], [-2, 17], [3, 15], [8, 8], [11, 1]].forEach(([dx, h]) => f.fillTriangle(W - 66 - 2, BOTTOM - 4, W - 66 + dx * 1.6, BOTTOM - 8 - h, W - 66 + 2, BOTTOM - 4));
  } else if (key === 'lake' || key === 'aztec') {
    // reeds and cattails at the water's edge
    for (let i = 0; i < 26; i++) {
      const x = (i < 13 ? -8 : W - 78) + (i % 13) * 7 + (i * 5) % 4, h = 16 + (i * 11) % 22;
      f.fillStyle(ink, 0.94).fillTriangle(x, BOTTOM, x + 1 + (i % 3) - 1, BOTTOM - h, x + 3, BOTTOM);
      if (i % 3 === 0) f.fillRect(x, BOTTOM - h - 5, 2, 7);
    }
  } else if (key === 'china') {
    // the corner of a roof above, willow strands on the other side
    f.fillTriangle(-16, TOP, 96, TOP, -16, TOP + 26).fillTriangle(60, TOP, 104, TOP - 2, 96, TOP + 8).fillRect(-16, TOP + 24, 22, 3);
    f.fillStyle(0xd63a2e, 1).fillRect(26, TOP + 20, 6, 8); f.fillStyle(0xffb060, 1).fillRect(28, TOP + 22, 2, 3); f.fillStyle(ink, 0.94).fillRect(28, TOP + 12, 1, 8);
    for (let i = 0; i < 12; i++) { f.fillStyle(i % 3 ? ink : 0x3f6a3a, 0.92); f.fillRect(W - 70 + i * 7, TOP, 2, 20 + (i * 13) % 34); f.fillCircle(W - 69 + i * 7, TOP + 20 + (i * 13) % 34, 2); }
  } else if (key === 'harbor') {
    // mooring posts and a slack rope
    f.fillRect(8, BOTTOM - 34, 7, 36).fillRect(6, BOTTOM - 36, 11, 4).fillRect(W - 20, BOTTOM - 26, 7, 28).fillRect(W - 22, BOTTOM - 28, 11, 4);
    for (let x = 16; x < W - 20; x += 4) { const t = (x - 16) / (W - 36); f.fillRect(x, BOTTOM - 30 + Math.sin(t * Math.PI) * 26 + t * 8, 4, 2); }
  } else if (key === 'sea' || key === 'storm' || key === 'ocean' || key === 'seanight') {
    f.fillRect(-10, BOTTOM - 10, W + 20, 10); for (let x = 20; x < W; x += 70) f.fillRect(x, BOTTOM - 22, 4, 14);
    f.fillRect(-10, BOTTOM - 18, W + 20, 2);
    if (key === 'ocean' || key === 'seanight') { f.fillStyle(key === 'ocean' ? 0x8a6a4a : 0x4a5a8a, 0.8).fillRect(-10, BOTTOM - 18, W + 20, 1); for (let x = 20; x < W; x += 70) f.fillRect(x, BOTTOM - 22, 1, 12); }
  } else if (key !== 'rift') {
    // a branch leaning in from the top corner
    f.fillRect(-12, TOP + 16, 78, 3).fillRect(40, TOP + 10, 40, 2).fillRect(20, TOP + 19, 3, 16);
    const leaf = key === 'court' ? 0xf4a9c6 : key === 'kamakura' ? 0xd9532b : 0x3f8f4a;
    for (let i = 0; i < 16; i++) { f.fillStyle(i % 3 ? leaf : ink, i % 3 ? 0.95 : 0.9); f.fillCircle((i * 23) % 84 - 2, TOP + 6 + (i * 13) % 30, 5 + (i % 3) * 2); }
    // a pillar of the building the camera stands in
    if (key === 'court' || key === 'kamakura') { f.fillStyle(ink, 0.94); f.fillRect(W - 12, TOP, 24, BOTTOM - TOP); f.fillRect(W - 22, TOP, 10, 6); }
  }
  front.add(f);
  if (scene.textures.exists('vignette')) front.add(scene.add.image(0, TOP, 'vignette').setOrigin(0).setDisplaySize(W, BOTTOM - TOP));
}

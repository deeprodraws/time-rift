// Constantinople around 1200: the Great Church over the land walls, silk
// changing hands on the quay, and a merchant close up. The model shot for
// docs/cutscene-guide.md. Its people are in ch2cityfolk.js. Original art in code.

import { W, H } from '../config.js';
import { rect, poly, oval, curve, stroke, onto, rnd, wash, mix } from '../core/anime.js';
import { cloud } from './smoke.js';
import { INK, ease, zoomTo, talkFace } from './kit.js';
import { HERO_FRAMES, HERO_FOOT } from './heroes.js';
import { layer, person, merchant } from './ch2cityfolk.js';

// ---------------------------------------------------------------- building pieces

// A lead dome, lit pixel by pixel from the low sun on the left. d: 0 for the
// whole dome, -1 or 1 for a half dome leaning on a wall at its right or left.
const LEAD = ['#453e6c', '#5e5688', '#7c76a4', '#9c98bc', '#c4b8cc', '#f4ccb0'];
function dome(c, cx, base, rx, ry, d = 0, ribs = [-0.92, -0.72, -0.42, 0, 0.42, 0.72, 0.92]) {
  for (let y = Math.floor(base - ry); y < base; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
    const nx = (x + 0.5 - cx) / rx, ny = (base - y - 0.5) / ry, q = nx * nx + ny * ny;
    if (q > 1 || nx * d < 0) continue;
    const light = -0.62 * nx + 0.5 * ny + 0.5 * Math.sqrt(1 - q);
    const t = Math.max(0, Math.min(5, light * 5.2 + 0.9)), i = Math.floor(t);
    rect(c, LEAD[Math.min(5, i + (t - i > 0.5 && (x + y) % 2 ? 1 : 0))], x, y);
  }
  for (const s of d ? ribs.filter(r => r * d > 0) : ribs) {      // seams of the lead: true lines of longitude
    const line = [];
    for (let k = 0; k <= 12; k++) { const a = k / 12 * Math.PI / 2 * 0.97; line.push([cx + rx * s * Math.cos(a), base - ry * Math.sin(a)]); }
    stroke(c, s < 0 ? '#8882ac' : '#4c4676', line, 1);
  }
}

const STONE = '#d8a088', LIT = '#f4c4a4', SHADE = '#a86c78', DEEP = '#744c68', BRICK = '#b05c50';

// A round headed window: stone surround, glowing glass, bars, a sill.
function arch(c, x, y, w, h, on = true) {
  const top = (col, x0, y0, w0, h0) => {
    const r = w0 / 2;
    for (let i = 0; i < h0; i++) { const half = i < r ? Math.sqrt(r * r - (r - i - 0.5) ** 2) : r; rect(c, col, x0 + r - half, y0 + i, Math.max(1, half * 2), 1); }
  };
  top(LIT, x - 1, y - 1, w + 2, h + 1);
  top(on ? '#ffb454' : '#4a2c50', x, y, w, h);
  if (on) { top('#ffe08c', x, y, w, Math.ceil(h * 0.45)); rect(c, '#f08848', x, y + h - 1, w, 1); }
  if (w >= 5) rect(c, on ? '#9c5848' : '#2e1a38', x + (w >> 1), y, 1, h);
  if (h >= 10) rect(c, on ? '#9c5848' : '#2e1a38', x, y + Math.round(h * 0.45), w, 1);
  rect(c, SHADE, x - 1, y + h, w + 2, 1);
}

// Courses of stone with bands of brick, the way the city built.
function masonry(c, x, y, w, h, col, seed, band = 4) {
  const r = rnd(seed), rows = Math.ceil(h / 3);
  rect(c, col, x, y, w, h);
  for (let j = 0; j < rows; j++) {
    const yy = y + j * 3, hh = Math.min(3, y + h - yy);
    if (j % band === band - 1) {
      rect(c, mix(BRICK, col, 0.3), x, yy, w, Math.min(2, hh));
      for (let i = (j % 2) * 2; i < w; i += 4) rect(c, mix(BRICK, INK, 0.2), x + i, yy, 1, 1);
      continue;
    }
    for (let i = 0; i < w;) {
      const n = Math.min(w - i, 4 + Math.floor(r() * 5)), k = r();
      rect(c, k > 0.7 ? mix(col, '#ffe8cc', 0.22) : k < 0.28 ? mix(col, '#6c3c5c', 0.18) : col, x + i, yy, n, hh);
      rect(c, mix(col, '#5c3450', 0.3), x + i + n - 1, yy, 1, hh);
      i += n;
    }
    rect(c, mix(col, '#5c3450', 0.22), x, yy + hh - 1, w, 1);
  }
}

// ---------------------------------------------------------------- the Great Church

function greatChurch(c) {
  const X = 236, flip = (d, x, w = 0) => d < 0 ? X - x - w : X + x;     // mirrored about the middle of the dome
  const tint = d => d < 0 ? STONE : mix(STONE, SHADE, 0.45);
  layer(c, g => {
    for (const d of [-1, 1]) {                                  // the outer half domes, and the aisles below them
      dome(g, flip(d, 74), 116, 24, 17, d, [-0.85, -0.5, 0.5, 0.85]);
      masonry(g, flip(d, 60, 40), 116, 40, 50, tint(d), 5 + d);
      for (let i = 0; i < 4; i++) arch(g, flip(d, 64 + i * 9, 5), 124, 5, 10, (i + d) % 3 !== 0);
      rect(g, LEAD[3], flip(d, 59, 42), 115, 42, 2);
    }
  });
  layer(c, g => {
    for (const d of [-1, 1]) {                                  // the two great half domes that lean on the main block
      dome(g, flip(d, 40), 90, 36, 28, d, [-0.9, -0.68, -0.38, 0.38, 0.68, 0.9]);
      masonry(g, flip(d, 38, 38), 90, 38, 76, tint(d), 9 + d);
      rect(g, LEAD[3], flip(d, 38, 39), 99, 39, 2); rect(g, LEAD[1], flip(d, 38, 39), 101, 39, 1);
      for (let i = 0; i < 5; i++) arch(g, flip(d, 46 + i * 6, 3), 91, 3, 6, (i * 2 + d) % 5 !== 0);
      for (let i = 0; i < 3; i++) arch(g, flip(d, 47 + i * 9, 5), 105, 5, 12, (i + d) % 3 !== 1);
      for (let i = 0; i < 3; i++) arch(g, flip(d, 47 + i * 9, 5), 124, 5, 12, (i + d) % 3 !== 0);
    }
  });
  layer(c, g => {                                               // the main block: one huge arch filled with windows
    masonry(g, X - 40, 62, 80, 104, STONE, 21);
    onto(g, () => {
      oval(g, SHADE, X, 94, 29, 28); rect(g, SHADE, X - 29, 94, 58, 40);
      oval(g, mix(STONE, SHADE, 0.3), X + 1, 95, 27, 26); rect(g, mix(STONE, SHADE, 0.3), X - 26, 95, 54, 40);
      for (let i = 0; i <= 16; i++) { const a = Math.PI + i / 16 * Math.PI; rect(g, i % 2 ? LIT : BRICK, X + Math.cos(a) * 29 - 1, 94 + Math.sin(a) * 28 - 1, 3, 3); }
    });
    for (let i = -2; i <= 2; i++) arch(g, X + i * 9 - 2, 78 + Math.abs(i) * 2, 5, 13 - Math.abs(i) * 2, i !== 1);
    for (let i = -2; i <= 2; i++) arch(g, X + i * 10 - 3, 99, 6, 13, i !== -2);
    for (let i = -2; i <= 2; i++) arch(g, X + i * 10 - 3, 121, 6, 14, i !== 0);
    rect(g, LIT, X - 26, 94, 53, 1); rect(g, LIT, X - 28, 115, 57, 2); rect(g, SHADE, X - 28, 117, 57, 1);
    rect(g, LEAD[4], X - 42, 60, 84, 2); rect(g, LEAD[2], X - 42, 62, 84, 2); rect(g, SHADE, X - 40, 64, 80, 1);
  });
  for (const d of [-1, 1]) layer(c, g => {                      // piers that carry the thrust, stepping outward
    const x = flip(d, 31, 13), low = d < 0 ? x - 3 : x, col = d < 0 ? mix(STONE, LIT, 0.35) : mix(STONE, SHADE, 0.3);
    masonry(g, x, 70, 13, 30, col, 31 + d); masonry(g, low, 98, 16, 70, col, 33 + d);
    onto(g, () => {
      rect(g, LIT, x, 70, 2, 28); rect(g, LIT, low, 98, 2, 70);
      g.globalAlpha = 0.45; rect(g, DEEP, x + 9, 70, 4, 28); rect(g, DEEP, low + 11, 98, 5, 70); g.globalAlpha = 1;
    });
    poly(g, LEAD[3], [[x - 1, 71], [x + 4, 65], [x + 14, 71]]); rect(g, LEAD[1], x - 1, 70, 15, 1);
    rect(g, LEAD[3], low - 1, 97, 18, 2); rect(g, LEAD[1], low - 1, 99, 18, 1);
    arch(g, x + 4, 78, 4, 9); arch(g, low + 5, 108, 4, 10, d < 0); arch(g, low + 5, 128, 4, 10);
  });
  layer(c, g => {                                               // the ring of windows, and the dome resting on it
    rect(g, STONE, X - 37, 46, 74, 14); rect(g, SHADE, X + 22, 46, 15, 14); rect(g, LIT, X - 37, 46, 4, 14);
    const at = i => X + Math.round(Math.sin(i / 5.6 * Math.PI / 2) * 36);
    for (let i = -5; i <= 5; i++) {
      arch(g, at(i) - 1, 48, 3, 9, i !== 2 && i !== -4);
      if (i < 5) rect(g, i < 2 ? LIT : DEEP, at(i + 0.5), 46, 1, 14);
    }
    dome(g, X, 46, 36, 27);
    rect(g, LEAD[4], X - 38, 45, 60, 2); rect(g, LEAD[2], X + 22, 45, 16, 2);
    rect(g, SHADE, X - 37, 59, 74, 1);
    rect(g, '#f4d060', X - 2, 16, 5, 3); rect(g, '#c8922c', X + 1, 16, 2, 3);
    rect(g, '#ffe48c', X, 4, 1, 13); rect(g, '#ffe48c', X - 3, 8, 7, 1);
  });
}

const TOWERS = [124, 186, 248, 310, 372, 434];
function walls(c) {
  const merlons = (g, x, y, w, col) => { for (let i = 0; i + 4 <= w; i += 7) { rect(g, col, x + i, y - 4, 4, 4); rect(g, mix(col, '#ffe8cc', 0.5), x + i, y - 4, 4, 1); } };
  const tower = (g, x, y, w, h, col, seed) => {
    masonry(g, x, y, w, h, col, seed); merlons(g, x - 1, y, w + 3, col);
    onto(g, () => { rect(g, mix(col, '#ffe8cc', 0.5), x, y, 2, h); g.globalAlpha = 0.5; rect(g, DEEP, x + w - 6, y - 4, 6, h + 4); g.globalAlpha = 1; });
    rect(g, mix(col, INK, 0.35), x - 1, y + 3, w + 2, 1);
    for (const yy of [y + 8, y + 20]) if (yy + 6 < y + h) { rect(g, INK, x + 5, yy, 2, 6); rect(g, mix(col, '#ffe8cc', 0.5), x + 4, yy, 1, 6); }
  };
  layer(c, g => { masonry(g, 118, 150, 372, 30, '#c89c88', 41); merlons(g, 118, 150, 372, '#c89c88'); });
  layer(c, g => TOWERS.forEach((x, i) => tower(g, x, 137, 18, 46, '#d8ac90', 50 + i)));
  layer(c, g => { masonry(g, 112, 172, 378, 18, '#b88880', 61); merlons(g, 112, 172, 378, '#b88880'); });
  layer(c, g => TOWERS.forEach((x, i) => tower(g, x + 31, 164, 13, 26, '#c4948a', 70 + i)));
  layer(c, g => { masonry(g, 106, 187, 384, 11, '#a0747c', 81); merlons(g, 106, 187, 384, '#a0747c'); });
}

// ---------------------------------------------------------------- sky, sea, hill and quay

function backdrop(c) {
  wash(c, ['#2a2862', '#5c4088', '#a8508c', '#e87468', '#ffb870', '#ffdc98'], 0, 130);
  const dusk = ['#6c3c7c', '#d86c80', '#ffc498'], low = ['#b85074', '#f08c70', '#ffe0a8'];
  cloud(c, 76, 34, 1.3, dusk, 3); cloud(c, 400, 26, 1.2, dusk, 6); cloud(c, 150, 64, 0.7, dusk, 13);
  cloud(c, 440, 76, 0.8, low, 17); cloud(c, 22, 92, 0.7, low, 23); cloud(c, 128, 100, 0.5, low, 29);
  c.globalAlpha = 0.25; oval(c, '#fff0b0', 66, 118, 34, 30); c.globalAlpha = 0.35; oval(c, '#fff0b0', 66, 118, 22, 20); c.globalAlpha = 1;
  oval(c, '#fff4c0', 66, 118, 13, 13);
  // the shore of Asia: two ridges, a lit edge, a village
  const far = curve([[-6, 118], [26, 110], [58, 120], [92, 108], [130, 116], [180, 106], [260, 120]]);
  poly(c, '#a8608c', [...far, [260, 136], [-6, 136]]); stroke(c, '#f0a088', far, 1);
  const near = curve([[-6, 126], [20, 121], [50, 127], [84, 122], [118, 128], [170, 124], [230, 130]]);
  poly(c, '#6c4478', [...near, [230, 138], [-6, 138]]); stroke(c, '#c87484', near, 1);
  const r = rnd(8);
  for (let i = 0; i < 16; i++) { const x = r() * 118, y = 128 + r() * 4; rect(c, '#8c5878', x, y, 4, 3); rect(c, '#54305c', x - 1, y - 1, 6, 1); if (i % 2) rect(c, '#ffd070', x + 1, y + 1, 1, 1); }
  wash(c, ['#f0a078', '#b86884', '#6c4c88', '#34346c', '#22285c'], 134, 206);
  // the hill, with trees and houses packed up its side
  const hill = curve([[96, 200], [112, 168], [134, 146], [170, 124], [230, 108], [320, 106], [400, 112], [490, 118]]);
  poly(c, '#5c3c64', [...hill, [490, 206], [96, 206]]); stroke(c, '#a8607c', hill, 1);
  const houses = [];
  for (let i = 0; i < 88; i++) { const x = 122 + r() * 360, top = x < 170 ? 168 - (x - 122) * 0.8 : 114; houses.push([x, top + r() * (158 - top), r(), r(), i]); }
  houses.sort((a, b) => a[1] - b[1]).forEach(([x, y, a, b, i]) => {
    const w = 10 + Math.floor(a * 8), h = 10, col = ['#c8988c', '#b47c80', '#d8b098', '#a87088'][i % 4], roof = ['#a0443c', '#8c3844', '#b85848'][i % 3];
    if (i % 9 === 4) { oval(c, '#2c3c48', x + 4, y, 6, 8); oval(c, '#446050', x + 3, y - 2, 4, 5); oval(c, '#6c8c5c', x + 1, y - 4, 2, 2); return; }
    rect(c, INK, x - 1, y - 1, w + 2, h + 1); rect(c, col, x, y, w, h); rect(c, mix(col, INK, 0.3), x + w - 3, y, 3, h); rect(c, mix(col, '#ffe8cc', 0.4), x, y, 1, h);
    poly(c, INK, [[x - 3, y + 1], [x + w * 0.35, y - 6], [x + w * 0.7, y - 6], [x + w + 3, y + 1]]);
    poly(c, roof, [[x - 2, y], [x + w * 0.35, y - 5], [x + w * 0.7, y - 5], [x + w + 2, y]]);
    for (let k = 0; k < w; k += 3) rect(c, mix(roof, INK, 0.3), x + k, y - 2, 1, 2);
    rect(c, mix(roof, '#ffc890', 0.5), x + w * 0.3, y - 5, w * 0.4, 1);
    rect(c, b > 0.4 ? '#ffd070' : '#4a2c50', x + 2, y + 3, 2, 4); if (w > 13) rect(c, b > 0.7 ? '#ffd070' : '#4a2c50', x + 7, y + 3, 2, 4);
  });
  greatChurch(c);
  walls(c);
  // the quay: worn slabs and a kerb
  wash(c, ['#c08c84', '#8c6070', '#5c4058', '#3c2c48'], 198, H);
  const s = rnd(15);
  for (let y = 202, hgt = 6; y < H; y += hgt, hgt += 3) {
    for (let x = -s() * 30; x < W;) {
      const w = (16 + s() * 14) * (1 + (y - 200) / 60), k = s();
      c.globalAlpha = 0.22; rect(c, k > 0.6 ? '#ffd8b8' : k < 0.3 ? '#402040' : '#a87080', x, y, w, hgt); c.globalAlpha = 1;
      rect(c, '#5c3c54', x + w - 1, y, 1, hgt); c.globalAlpha = 0.5; rect(c, '#f0b8a0', x, y, w - 1, 1); c.globalAlpha = 1;
      if (k > 0.8) stroke(c, '#5c3c54', [[x + w * 0.3, y + 2], [x + w * 0.45, y + hgt * 0.5], [x + w * 0.4, y + hgt - 2]], 1);
      x += w;
    }
    rect(c, '#5c3c54', 0, y + hgt - 1, W, 1);
  }
  rect(c, INK, 0, 196, W, 1); rect(c, '#f0c0a4', 0, 197, W, 2); rect(c, '#9c6c74', 0, 199, W, 2);
}

// ---------------------------------------------------------------- what moves

function ship(c, x, y, f) {
  const bob = Math.round(Math.sin(f / 7) * 1.2), X = v => x + v, Y = v => y + v + bob, P = pts => pts.map(([a, b]) => [X(a), Y(b)]);
  c.globalAlpha = 0.4; oval(c, '#2c1c48', x, y + 9, 40, 4); c.globalAlpha = 1;
  stroke(c, INK, P([[2, 0], [2, -48]]), 4); stroke(c, '#9c6038', P([[2, 0], [2, -48]]), 2);
  const puff = 4 + Math.sin(f / 5) * 1.5;
  const sail = [...curve(P([[-20, -44], [0, -46], [25, -44]])), ...curve(P([[25, -44], [27 + puff, -28], [22, -10]])), ...curve(P([[22, -10], [0, -7], [-19, -10]])), ...curve(P([[-19, -10], [-15 + puff, -28], [-20, -44]]))];
  stroke(c, INK, [...sail, sail[0]], 3); poly(c, '#c83c40', sail);
  for (const k of [-12, 0, 12]) { const s = curve(P([[k, -44], [k + puff, -28], [k, -8]])); stroke(c, '#962c44', s, 2); stroke(c, '#e86c58', s.map(([a, b]) => [a - 2, b]), 1); }
  stroke(c, '#f8dc80', curve(P([[-12, -27], [4 + puff, -25], [20, -27]])), 3); stroke(c, '#f8dc80', P([[4 + puff * 0.6, -38], [4 + puff, -25], [4 + puff * 0.6, -13]]), 3);
  stroke(c, INK, P([[-24, -45], [28, -45]]), 3); stroke(c, '#b87848', P([[-23, -45], [27, -45]]), 1);
  for (const a of [-28, 34]) stroke(c, '#54304c', P([[2, -46], [a, -4]]), 1);
  const hull = curve(P([[-40, -12], [-32, -5], [-10, -1], [18, -1], [34, -5], [48, -14], [40, 2], [26, 9], [-24, 9], [-36, 2]]), true, 4);
  stroke(c, INK, [...hull, hull[0]], 3); poly(c, '#8c5038', hull);
  c.save(); c.beginPath(); hull.forEach(([a, b], i) => i ? c.lineTo(a, b) : c.moveTo(a, b)); c.clip();
  rect(c, '#643448', X(-44), Y(5), 96, 6);
  for (const v of [-3, 1, 4]) stroke(c, v < 0 ? '#e0a058' : '#6c3c3c', curve(P([[-40, v - 8], [-10, v + 1], [18, v + 1], [48, v - 9]])), 1);
  for (let i = 0; i < 8; i++) { rect(c, ['#f4d060', '#3c6ca0', '#f0e4cc'][i % 3], X(-26 + i * 7), Y(-1), 4, 4); rect(c, INK, X(-25 + i * 7), Y(0), 1, 1); }
  c.restore();
  for (let i = 0; i < 8; i++) {                        // oars dip into the water
    const a = -24 + i * 7, q = Math.sin(f / 3 + i * 0.15) * 4;
    stroke(c, '#d89c60', [[X(a), Y(4)], [X(a - 5) + q, y + 14]], 1); rect(c, '#ffe0c0', X(a - 8) + q, y + 14, 5, 1);
  }
}

function gull(c, x, y, f, i) {
  const up = Math.sin(f / 2 + i * 2) * 3.4;
  stroke(c, '#fff0e4', [[x - 6, y - up], [x - 3, y - 1 - up * 0.3], [x, y]], 1); stroke(c, '#fff0e4', [[x, y], [x + 3, y - 1 - up * 0.3], [x + 6, y - up]], 1);
  rect(c, '#e8c8c8', x - 1, y, 3, 1);
}

// A swallowtail banner, each column of cloth riding the wave.
function banner(c, x, y, f, i) {
  rect(c, INK, x - 1, y - 22, 3, 22); rect(c, '#c8985c', x, y - 22, 1, 22); rect(c, '#ffe08c', x - 1, y - 23, 3, 2);
  const yy = k => Math.round(y - 20 + Math.sin(f / 2.2 - k * 0.6 + i) * 1.6 * Math.min(1, k / 5));
  for (let k = 0; k < 16; k++) {
    const slope = yy(k) - yy(k + 1), col = k === 5 || k === 6 ? '#f8d464' : slope > 0 ? '#d84850' : slope < 0 ? '#8c2040' : '#b42c48', n = Math.max(0, k - 11);
    for (const [a, b] of n ? [[0, 5 - n], [6 + n, 11]] : [[0, 11]]) { rect(c, INK, x + 2 + k, yy(k) + a - 1, 1, b - a + 2); rect(c, col, x + 2 + k, yy(k) + a, 1, b - a); }
    if (!n) rect(c, '#f8d464', x + 2 + k, yy(k) + 4, 1, 2);
  }
}

function watchFire(c, x, y, f, i) {
  const h = 5 + Math.sin(f / 1.3 + i) * 1.5, cx = x + Math.sin(f / 2 + i);
  c.globalAlpha = 0.16; oval(c, '#ffd070', x, y - 4, 14, 11); c.globalAlpha = 1;
  rect(c, INK, x - 4, y - 2, 9, 3); poly(c, '#e8502c', [[x - 4, y - 2], [cx, y - 3 - h * 1.7], [x + 5, y - 2]]); poly(c, '#ffc040', [[x - 2, y - 2], [cx, y - 3 - h], [x + 3, y - 2]]); rect(c, '#fff4c0', x - 1, y - 4, 3, 2);
  rect(c, '#ffb050', cx + (f * 3 + i * 5) % 7 - 3, y - 11 - (f * 2 + i * 7) % 16, 1, 1);
}

function guard(c, x, y, f, i) {
  const s = Math.sin(f / 2 + i) > 0 ? 1 : 0;
  rect(c, INK, x - 2, y - 11, 6, 10); rect(c, '#c0c8dc', x - 1, y - 10, 4, 2); rect(c, '#e0a47c', x, y - 8, 2, 2); rect(c, i % 2 ? '#b42c48' : '#3c5c94', x - 1, y - 6, 4, 5);
  rect(c, INK, x - 1 + s, y - 1, 1, 2); rect(c, INK, x + 2 - s, y - 1, 1, 2); rect(c, '#c8985c', x + 5, y - 15, 1, 15); rect(c, '#f0f4fc', x + 5, y - 17, 1, 3);
}

// Two tall jars, turned on a wheel: shaded round, glazed bands, a painted row.
function jar(g, x, y, s, col) {
  const half = k => (k < 0.1 ? 5 : 5 + 9 * Math.sin(Math.PI * Math.pow(k, 0.8))) * s, tall = Math.round(34 * s);
  for (let i = 0; i < tall; i++) {
    const h = Math.round(half(i / tall));
    for (let u = -h; u < h; u++) { const l = -u / h; rect(g, l > 0.55 ? mix(col, '#ffe0b8', 0.5) : l > -0.2 ? col : l > -0.7 ? mix(col, INK, 0.28) : mix(col, INK, 0.5), x + u, y - tall + i); }
  }
  const lip = Math.round(6 * s); rect(g, mix(col, '#ffe0b8', 0.4), x - lip, y - tall - 2, lip * 2, 3); rect(g, INK, x - lip + 2, y - tall - 2, lip * 2 - 4, 1);
  const row = k => [y - tall + Math.round(k * tall), Math.round(half(k)) - 1];
  for (const k of [0.3, 0.52]) { const [yy, h] = row(k); rect(g, '#f0d8b0', x - h, yy, h * 2 - 2, 1); }
  const [yy, h] = row(0.4); for (let u = -h + 2; u < h - 2; u += 4) { rect(g, '#5c2c34', x + u, yy, 2, 1); rect(g, '#5c2c34', x + u + 1, yy + 1, 2, 1); }
}

// ---------------------------------------------------------------- the shot

export function city(A) {
  let now = 0;
  A.image(A.bake('c2city_bg', W, H, backdrop));
  A.live((c, f) => {
    const r = rnd(6);                                  // light on the strait
    for (let i = 0; i < 70; i++) {
      const d = r(), y = 136 + d * 58, x = r() * 120, w = 2 + d * 10 + Math.sin(f / 5 + i) * 2;
      if (x + w < 118 - d * 14) rect(c, i % 3 ? '#4c3c78' : '#e89080', x, y, w, 1);
    }
    for (let i = 0; i < 22; i++) if ((f + i * 3) % 7 < 5) { const w = 22 - i * 0.5 + Math.sin(f / 3 + i) * 5; rect(c, i < 9 ? '#fff0b0' : '#ffc48c', 66 - w / 2 + Math.sin(f / 4 + i * 2) * 4, 136 + i * 2.6, w, 1); }
    ship(c, 84 + f * 0.03, 158, f);
    for (let i = 0; i < 5; i++) gull(c, (i * 97 + f * (1 + i * 0.2)) % 540 - 30, 34 + (i * 31) % 62 + Math.sin(f / 9 + i) * 4, f, i);
    TOWERS.forEach((x, i) => { if (i % 2 === 0) banner(c, x + 8, 133, f, i); else if (now > 300 + i * 260) watchFire(c, x + 9, 133, f, i); });
    for (let i = 0; i < 3; i++) guard(c, 150 + i * 96 + Math.sin(f / 40 + i * 2) * 22, 168, f, i);
  });
  A.image(A.bake('c2city_goods', W, H, c => {
    c.globalAlpha = 0.35; for (const [x, y, w] of [[44, 223, 25], [128, 224, 25], [206, 223, 23], [268, 225, 26]]) oval(c, '#1c0c2c', x + 4, y, w, 4); c.globalAlpha = 1;
    layer(c, g => jar(g, 262, 224, 1, '#c87048')); layer(c, g => jar(g, 283, 227, 0.8, '#d89058'));
  }));
  const folk = [['seller', 44, 222, 1, 0], ['buyer', 128, 223, -1, 3], ['woman', 206, 222, 1, 5]].map(([who, x, y, dir, off]) => ({ who, dir, off, im: A.image(person(A, who, dir, 0), x - 48, y - HERO_FOOT) }));
  for (const p of folk) for (let i = 1; i < HERO_FRAMES; i++) person(A, p.who, p.dir, i);
  const man = A.image(merchant(A, 0, 0), 302, 60);
  return {
    tick(t) {
      now = t;
      for (const p of folk) p.im.setTexture(person(A, p.who, p.dir, (Math.floor(t / 150) + p.off) % HERO_FRAMES));
      const [, blink, sway] = talkFace(t, false, 2);
      man.setTexture(merchant(A, blink, sway)).setPosition(302, 60 + Math.round(Math.sin(t / 1100) * 1.4));
      zoomTo(A, 1.07 - 0.07 * ease(t / 8000), 150, 0);
    }
  };
}

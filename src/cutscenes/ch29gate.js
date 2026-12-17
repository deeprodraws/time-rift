// Chapter 29, shot 2: the Gate of Heavenly Peace in Beijing on a bright morning,
// the sun low on the left. Textbook (Stearns 8th ed. ch 29): Mao proclaimed the
// People's Republic in Beijing in 1949, and Red Guard students waved "little red
// books" in the Cultural Revolution. Original art, painted in code.

import { rect, poly, oval, curve, stroke, onto, rnd, wash } from '../core/anime.js';
import { W, H, ease, zoomTo } from './kit.js';
import { tone, hash, sheet, camera, glow, sky, paving, water, flagPole, clothFlag, person } from './scenery.js';
import { head, peakCap, put, tones, birds, tiles, star5 } from './ch29parts.js';

const SHADE = '#3c1438', WARM = '#ffd890';

// A roof of yellow glazed tiles: eaves at base, the ends turned up.
function roof(c, x0, x1, top, base, inset) {
  const pts = [[x0 - 8, base - 7], [x0 + 4, base - 2], [x0 + 20, base], [x1 - 20, base], [x1 - 4, base - 2], [x1 + 8, base - 7], [x1 - inset, top], [x0 + inset, top]];
  tiles(c, pts, '#e0a830', { dark: '#6c2c20', lit: '#fff0a0', step: 6, row: 5 });
  c.globalAlpha = 0.3; poly(c, SHADE, [[x1 - inset, top], [x1 + 8, base - 7], [x1 - 4, base - 2], [x1 - 34, base], [x1 - inset - 30, top]]); c.globalAlpha = 1;
  // the ridge, the sloping ridges and the little beasts on them
  rect(c, '#a86c24', x0 + inset - 2, top - 4, x1 - x0 - inset * 2 + 4, 5); rect(c, '#ffe488', x0 + inset - 2, top - 4, x1 - x0 - inset * 2 + 4, 1);
  for (const [a, d] of [[x0 + inset, -1], [x1 - inset, 1]]) {
    poly(c, '#a86c24', [[a - 4, top - 3], [a + d * 3, top - 11], [a + d * 6, top - 8], [a + 4, top + 1]]);
    const end = d < 0 ? x0 - 8 : x1 + 8;
    stroke(c, '#a86c24', curve([[a, top], [(a + end) / 2 - d * 5, (top + base) / 2], [end, base - 7]]), 3);
    stroke(c, '#ffe488', curve([[a - 1, top - 1], [(a + end) / 2 - d * 5 - 1, (top + base) / 2 - 2], [end, base - 9]]), 1);
    for (let k = 0.45; k < 0.95; k += 0.14) rect(c, '#8c501c', a + (end - a) * k - 1, top + (base - 7 - top) * k - 4, 3, 4);
  }
  // round tile ends, painted beams and brackets under the eaves
  for (let x = x0 + 8; x < x1 - 8; x += 6) { oval(c, '#f4c040', x, base + 1, 2.2, 2.2); rect(c, '#8c4c1c', x, base + 1, 1, 1); }
  rect(c, '#2c6c6c', x0 + 14, base + 3, x1 - x0 - 28, 5); for (let x = x0 + 18; x < x1 - 18; x += 12) { rect(c, '#e8c450', x, base + 4, 5, 2); rect(c, '#28407c', x + 6, base + 4, 4, 3); }
  for (let x = x0 + 16; x < x1 - 16; x += 9) rect(c, '#1c3c4c', x, base + 8, 4, 3);
  c.globalAlpha = 0.4; rect(c, '#2c0c20', x0 + 14, base + 11, x1 - x0 - 28, 5); c.globalAlpha = 1;
}

function portrait(c, x, y) {
  rect(c, '#e8b840', x - 17, y - 2, 34, 40); rect(c, '#fff0a8', x - 17, y - 2, 34, 1); rect(c, '#8c5c24', x - 15, y, 30, 36); rect(c, '#9cb8cc', x - 13, y + 2, 26, 32);
  poly(c, '#6c6c74', [[x - 13, y + 34], [x - 11, y + 27], [x - 4, y + 23], [x + 4, y + 23], [x + 11, y + 27], [x + 13, y + 34]]);
  oval(c, '#e8b890', x, y + 15, 7, 9); poly(c, '#2c1c20', curve([[x - 8, y + 16], [x - 8, y + 7], [x, y + 4], [x + 8, y + 7], [x + 8, y + 16], [x + 5, y + 9], [x, y + 10], [x - 5, y + 9]], true));
  for (const d of [-3, 3]) rect(c, '#3c2024', x + d - 1, y + 14, 2, 1); rect(c, '#a86c5c', x - 2, y + 20, 5, 1); rect(c, '#c89070', x + 2, y + 12, 3, 8);
}

function gateTower(c) {
  sky(c, { cols: ['#3c70b8', '#6c9cd0', '#a8c4dc', '#f0d8b8', '#ffdca0'], y1: 170, seed: 29, sun: { at: [46, 62], r: 10, col: '#fff4c8', reach: 8 },
    clouds: [[92, 30, 1.1, 5, ['#8ca0c8', '#e8dce0', '#fff8e8'], [-0.9, -0.2]], [420, 34, 1.3, 9, ['#8ca0c8', '#e0d4dc', '#fff4e4'], [-0.9, -0.2]], [330, 14, 0.6, 14, ['#90a4cc', '#e4dce4', '#fff8ec'], [-0.9, -0.2]]] });
  // old trees and the palace roofs beyond the side walls
  for (let x = 0; x < W; x += 7) if (x < 64 || x > 412) { oval(c, '#2c5450', x, 132 + hash(x, 1) * 8, 9, 11); oval(c, '#5c8458', x - 3, 128 + hash(x, 1) * 8, 6, 6); }
  for (const [x0, x1] of [[-14, 46], [436, 494]]) { rect(c, '#a8382c', x0 + 8, 124, x1 - x0 - 16, 14); roof(c, x0 + 6, x1 - 6, 106, 122, 12); }
  // the side walls of the Imperial City
  for (const [x0, x1] of [[0, 66], [414, W]]) {
    rect(c, '#b04438', x0, 142, x1 - x0, 46); for (let i = 0; i < 90; i++) rect(c, i % 2 ? '#c4584444' : '#7c241c55', x0 + hash(i, x0) * (x1 - x0), 146 + hash(i, 2) * 40, 5, 1);
    tiles(c, [[x0, 146], [x1, 146], [x1, 137], [x0, 137]], '#e0a830', { dark: '#6c2c20', step: 5, row: 4 }); c.globalAlpha = 0.35; rect(c, SHADE, x0, 146, x1 - x0, 4); c.globalAlpha = 1;
  }
  // the great red base, sloping in at the sides, with five deep arches
  poly(c, '#b83c30', [[58, 188], [66, 122], [414, 122], [422, 188]]);
  const r = rnd(4); for (let i = 0; i < 700; i++) rect(c, r() > 0.5 ? '#d0584055' : '#7c1c2055', 66 + r() * 344, 124 + r() * 62, 4 + r() * 6, 1);
  poly(c, '#7c2428', [[404, 122], [414, 122], [422, 188], [410, 188]]); stroke(c, '#ffa070', [[59, 187], [66, 123]], 2);
  rect(c, '#f4e0c0', 64, 119, 352, 4); rect(c, '#a89088', 66, 123, 348, 2);
  for (let x = 66; x < 414; x += 7) { rect(c, '#fff0d8', x, 111, 3, 9); } rect(c, '#fff0d8', 66, 111, 348, 2);
  for (const [x, w, h] of [[112, 20, 38], [166, 24, 44], [240, 34, 52], [314, 24, 44], [368, 20, 38]]) {
    const arch = (col, dx, ww, hh) => { rect(c, col, x + dx - ww / 2, 188 - hh + ww / 2, ww, hh - ww / 2); oval(c, col, x + dx, 188 - hh + ww / 2, ww / 2, ww / 2); };
    arch('#f0c8a0', 0, w + 6, h + 3); arch('#6c1c20', 0, w, h); arch('#8c3428', 3, w - 7, h - 3); arch('#240810', 2, w - 10, h - 7);   // the thickness of the wall, lit on the far jamb
    rect(c, '#e8b840', x + 1, 188 - h + 20, 2, 2); for (let y = 188 - h + 16; y < 184; y += 6) rect(c, '#a87430', x - 2, y, 1, 1);
  }
  // the hall on top: red columns, lattice windows, two tiers of roof
  rect(c, '#6c1c24', 104, 84, 272, 28);
  for (let x = 108; x < 372; x += 22) {
    rect(c, '#4c101c', x + 5, 88, 16, 23); for (let k = 0; k < 4; k++) { rect(c, '#c87840', x + 7 + k * 4, 88, 1, 17); rect(c, '#c87840', x + 6, 90 + k * 5, 14, 1); }
    rect(c, '#d8402c', x, 82, 6, 29); rect(c, '#ff8860', x, 82, 2, 29); rect(c, '#8c2420', x + 4, 82, 2, 29);
  }
  portrait(c, 240, 130);
  roof(c, 92, 388, 66, 84, 26);
  rect(c, '#a8342c', 138, 56, 204, 12); for (let x = 144; x < 338; x += 17) { rect(c, '#e85438', x, 56, 4, 12); rect(c, '#4c101c', x + 7, 58, 8, 9); }
  roof(c, 128, 352, 30, 52, 34);
  rect(c, '#e8b840', 232, 56, 16, 13); oval(c, '#c8262c', 240, 62, 6, 6); star5(c, '#ffd850', 240, 61, 4);
  // white stone columns wound with carving
  for (const x of [46, 430]) {
    rect(c, '#e8e0d8', x, 118, 8, 74); rect(c, '#fffcf4', x, 118, 3, 74); rect(c, '#a8a0b0', x + 6, 118, 2, 74);
    for (let y = 122; y < 186; y += 7) stroke(c, '#b8aeb8', [[x, y], [x + 8, y - 4]], 1);
    poly(c, '#f4ece0', [[x - 10, 128], [x + 2, 122], [x + 18, 126], [x + 6, 133]]); rect(c, '#e8e0d8', x - 3, 114, 14, 5); oval(c, '#d8d0c8', x + 4, 110, 5, 4); rect(c, '#e8e0d8', x - 3, 188, 14, 8);
  }
}

function square(c) {
  paving(c, camera(240, 150), 188, ['#d8c0a8', '#b09890', '#8c747c', '#64505c', '#44344c'], { line: '#3c2840', light: '#fff0d0', seed: 9, specks: 700 });
  c.globalAlpha = 0.22; poly(c, SHADE, [[66, 188], [420, 188], [476, 200], [120, 200]]); c.globalAlpha = 1;
  // the stream in front of the gate and its white marble bridges
  rect(c, '#e8dcc8', 0, 197, W, 3); rect(c, '#5c7ca0', 0, 200, W, 9); rect(c, '#e8dcc8', 0, 209, W, 3); rect(c, '#94808c', 0, 212, W, 2);
}

function bridges(c) {
  for (const x of [112, 240, 368]) {
    const w = x === 240 ? 30 : 22;
    poly(c, '#d8ccc0', [[x - w, 214], [x - w + 5, 194], [x + w - 5, 194], [x + w, 214]]); for (let y = 198; y < 214; y += 4) rect(c, '#b8a8a8', x - w + 6, y, w * 2 - 12, 1);
    for (const d of [-1, 1]) {
      stroke(c, '#fff8ec', curve([[x + d * w, 208], [x + d * (w - 3), 196], [x + d * (w - 6), 189]]), 3);
      for (let k = 0; k < 4; k++) { const px = x + d * (w - k * 2), py = 206 - k * 6; rect(c, '#f4ece0', px - 1, py - 7, 3, 9); rect(c, '#a898a8', px + (d < 0 ? 1 : -1), py - 7, 1, 9); oval(c, '#fffcf4', px, py - 8, 2, 2); }
    }
  }
}

// ---------------------------------------------------------------- the people

const UP = 14;
const UNI = ['#5c7454', '#4c6478', '#687c5c', '#44506c', '#7c8c68', '#54687c'];
const book = (c, x, y, s) => { const w = Math.max(3, 11 * s), h = Math.max(4, 15 * s); rect(c, '#e0282c', x - w / 2, y - h, w, h); rect(c, '#ff7058', x - w / 2, y - h, Math.max(1, w * 0.3), h); rect(c, '#ffd860', x, y - h * 0.65, Math.max(1, w * 0.2), Math.max(1, h * 0.12)); };
function guard(c, i, x, y, h, v) {
  const n = k => hash(i, k, 8), up = n(1) > 0.3, woman = n(2) > 0.55, dir = x < 240 ? 1 : -1;
  c.globalAlpha = 0.3; oval(c, '#1c0c28', x + 5, y, h * 0.24, h * 0.045); c.globalAlpha = 1;
  person(c, x, y, h, { view: n(3) > 0.6 ? 'front' : n(3) > 0.45 ? 'back' : 'side', dir, light: -1, glowCol: '#ffe0a0', darkCol: '#241844', coat: UNI[i % 6], legs: UNI[(i + 3) % 6], sash: n(4) > 0.6 ? '#c8262c' : undefined,
    skin: ['#e0ac80', '#c89068', '#d89c70'][i % 3], hair: '#1c0c10', hat: woman && n(5) > 0.5 ? 'none' : 'cap', hatCol: UNI[(i + 1) % 6], arm: up ? 'up' : 'down', ph: i + v * 2.2, hold: up ? book : undefined });
}
const rows = (c, v) => {
  for (let i = 0; i < 21; i++) guard(c, i, 20 + i * 22 + hash(i, 1) * 9, 221 + (i % 3) * 3, 24 + hash(i, 2) * 3, v && i % 2);
  for (let i = 0; i < 13; i++) guard(c, i + 30, 138 + i * 27 + hash(i, 3) * 8, 242 + (i % 2) * 4, 40 + hash(i, 4) * 5, i % 2 ? v : 1 - v);
  for (let i = 0; i < 7; i++) guard(c, i + 60, 176 + i * 46 + hash(i, 5) * 10, 270 + (i % 2) * 5, 66 + hash(i, 6) * 6, i % 2 ? 1 - v : v);
};

// The nearest Red Guard, looking up at the gate and shouting.
function youth(blink, talk) {
  return head({ T: tones('#cc9470', '#80485c', '#ffd09c'), shirt: '#5c7454', hair: '#1c101c', blink, look: [2, -2] }, g => {
    peakCap('#647c58', '#e8e8a8')(g);
    poly(g, '#c8262c', [[40, 160], [66, 150], [74, 184], [46, 196]]); poly(g, '#ff6c4c', [[62, 152], [66, 150], [74, 184], [70, 185]]); for (let y = 164; y < 184; y += 6) rect(g, '#ffd850', 52 + (y - 164) / 4, y, 9, 2);
    poly(g, '#3c5040', [[96, 116], [112, 132], [124, 116], [132, 126], [114, 146], [88, 124]]);
    if (talk) { oval(g, '#5c1c24', 107, 99, 7, 5); rect(g, '#fff4e8', 103, 95, 9, 2); }
  });
}

const emblem = (k, q, r) => { const x = (k - 0.22) * r, y = q - 0.28; if (Math.hypot(x, y) < 0.14) return '#ffd850'; for (const [a, b] of [[0.45, 0.1], [0.55, 0.24], [0.55, 0.42], [0.45, 0.55]]) if (Math.hypot((k - a) * r, q - b) < 0.055) return '#ffd850'; return '#d8262c'; };
const lantern = (c, x, y, sway) => { stroke(c, '#3c1c18', [[x, y - 8], [x + sway, y]], 1); oval(c, '#c8202c', x + sway, y + 6, 8, 7); oval(c, '#f4503c', x + sway - 2, y + 4, 3, 4); for (const d of [-4, 4]) rect(c, '#8c1420', x + sway + d, y + 2, 1, 9); rect(c, '#e8b840', x + sway - 4, y - 1, 8, 2); rect(c, '#e8b840', x + sway - 4, y + 12, 8, 2); rect(c, '#ffd850', x + sway, y + 14, 1, 6); };

export function gate(A) {
  const scene = c => { rect(c, '#44344c', 0, 0, W, H); c.save(); c.translate(0, -UP); gateTower(c); square(c); c.restore(); };
  A.image(A.bake('c29_g_bg', W, H, scene, { outline: '#2c0c24' }));
  const mirror = sheet(scene);
  A.live((c, f) => {
    water(c, f, mirror, { y0: 200 - UP, y1: 209 - UP, tint: '#345c90', strength: 0.3, squash: 7, sway: 2, lines: '#fff0d0' });
    for (const [x, y] of [[146, 92], [196, 92], [284, 92], [334, 92]]) lantern(c, x, y - UP, Math.sin(f / 4 + x) * 2);
    birds(c, f, '#4c4c6c', { n: 7, y: 16, speed: 1.5, span: 4 });
  });
  A.image(A.bake('c29_g_bridges', W, H, c => { c.translate(0, -UP); bridges(c); c.translate(0, UP); }, { outline: '#4c3450' }));
  A.live((c, f) => {
    for (const [x, y, w, h, d, s] of [[34, 70, 46, 28, 1, 1], [446, 76, 46, 28, -1, 4]]) { flagPole(c, x, y - UP, 184, 3); clothFlag(c, f, x, y - UP, w, h, { design: emblem, dir: d, seed: s, warm: '#ffb060' }); }
    for (const [x, y, s] of [[92, 150, 2], [152, 160, 5], [326, 158, 7], [388, 148, 9]]) { flagPole(c, x, y - UP, 186, 1); clothFlag(c, f, x, y - UP, 26, 16, { design: () => '#d8262c', dir: 1, seed: s, warm: '#ffb060' }); }
  });
  const crowd = [0, 1].map(v => A.bake('c29_g_crowd' + v, W, H, c => rows(c, v)));
  const folk = A.image(crowd[0]);
  const faces = [0, 1, 2].map(v => A.bake('c29_g_youth' + v, W, H, c => put(c, youth(v === 2, v === 1), -30, 80)));
  const him = A.image(faces[0]);
  return {
    tick(t) {
      folk.setTexture(crowd[(t / 430 | 0) % 2]); him.setTexture(faces[(t % 3700) > 3560 ? 2 : (t / 520 | 0) % 2]);
      zoomTo(A, 1 + 0.09 * ease(t / 9000), 250, 120);
    }
  };
}

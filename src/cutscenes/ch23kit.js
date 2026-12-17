// Small painters shared by chapter 23's shots: lettering with hard pixel edges,
// motor cars and hats of the 1920s. Original art, painted in code.

import { rect, poly, oval, curve, stroke } from '../core/anime.js';
import { tone, sheet } from './scenery.js';

// Words in hard pixels: typed once, then every half-lit dot is made whole or gone.
export function lettering(c, text, x, y, size, col, font = 'monospace') {
  const w = Math.ceil(text.length * size * 1.2) + 6, h = Math.ceil(size * 1.5);
  const k = sheet(g => {
    g.font = `bold ${size}px ${font}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(text, w / 2, h / 2);
    const d = g.getImageData(0, 0, w, h);
    for (let i = 3; i < d.data.length; i += 4) d.data[i] = d.data[i] > 90 ? 255 : 0;
    g.putImageData(d, 0, 0);
  }, w, h);
  c.drawImage(k, Math.round(x - w / 2), Math.round(y - h / 2));
}

// Capitals five wide and seven tall, for signs too small for typed letters.
const ABC = {
  A: '01110100011000111111100011000110001', B: '11110100011000111110100011000111110', C: '01111100001000010000100001000001111',
  D: '11110100011000110001100011000111110', E: '11111100001000011110100001000011111', H: '10001100011000111111100011000110001',
  I: '11111001000010000100001000010011111', L: '10000100001000010000100001000011111', O: '01110100011000110001100011000101110',
  R: '11110100011000111110101001001010001', T: '11111001000010000100001000010000100', U: '10001100011000110001100011000101110',
  M: '10001110111010110101100011000110001', N: '10001110011010110011100011000110001', Y: '10001100010101000100001000010000100',
  S: '01111100001000001110000010000111110', K: '10001100101010011000101001001010001', P: '11110100011000111110100001000010000',
  G: '01111100001000010011100011000101111', Z: '11111000010001000100010001000011111', J: '00111000100001000010000101001001100', ' ': '',
  // and the few Russian ones
  'Х': '10001100010101000100010101000110001', 'Л': '00111010010100101001010010100110001', 'Е': '11111100001000011110100001000011111',
  'Б': '11111100001000011110100011000111110', 'М': '10001110111010110101100011000110001', 'И': '10001100011001110101110011000110001', 'Р': '11110100011000111110100001000010000'
};
export function signText(c, text, x, y, col, k = 1) {
  let X = Math.round(x - (text.length * 6 - 1) * k / 2);
  for (const ch of text) { const g = ABC[ch] || ''; for (let i = 0; i < g.length; i++) if (g[i] === '1') rect(c, col, X + (i % 5) * k, y - 3 * k + Math.floor(i / 5) * k, k, k); X += 6 * k; }
}

// A motor car of the 1920s from the side: tall cab, running board, spoked wheels.
// dir 1 drives right. x is its middle, y the road under its wheels.
export function motorCar(c, x, y, s, dir, col, { rim = '#ffc890', lamp = '#fff0b0', glass = '#38446c' } = {}) {
  const P = pts => pts.map(([u, v]) => [x + dir * u * s, y + v * s]), dk = tone(col, '#0c0814', 0.5), lit = tone(col, rim, 0.45);
  c.globalAlpha = 0.45; oval(c, '#0a0612', x, y, 38 * s, 4 * s); c.globalAlpha = 1;
  poly(c, col, P([[-27, -10], [-26, -34], [-21, -37], [6, -37], [9, -34], [11, -22], [28, -21], [32, -16], [33, -9], [-28, -7]]));       // cab and bonnet
  poly(c, dk, P([[-29, -40], [8, -40], [11, -36], [-28, -36]]));                                                               // the roof
  stroke(c, lit, P([[-27, -40], [8, -40]]), 1);
  for (const [a, b] of [[-23, -12], [-9, 4]]) {
    poly(c, glass, P([[a, -33], [b, -33], [b, -23], [a, -23]]));
    stroke(c, tone(glass, '#c8d8ff', 0.5), P([[a + 2, -24], [b - 2, -32]]), 1); stroke(c, dk, P([[a - 1, -22], [b + 1, -22]]), 1);
  }
  stroke(c, dk, P([[-7, -34], [-6, -10]]), 1); stroke(c, lit, P([[-25, -20], [10, -20]]), 1); stroke(c, lit, P([[11, -22], [28, -21]]), 1);
  rect(c, '#d8a860', ...P([[-10, -18]])[0], Math.max(1, 3 * s), 1);
  for (let u = 15; u < 27; u += 3) stroke(c, dk, P([[u, -18], [u, -12]]), 1);                                                  // louvres
  poly(c, '#c8b8a8', P([[31, -20], [34, -19], [34, -9], [31, -9]])); oval(c, lamp, ...P([[36, -17]])[0], 2.6 * s, 3 * s);        // radiator and headlamp
  for (const u of [-18, 22]) stroke(c, dk, curve(P([[u - 12, -6], [u - 9, -15], [u, -18], [u + 9, -15], [u + 12, -7]])), 3.4 * s);   // mudguards
  stroke(c, dk, P([[-8, -6], [12, -6]]), 3 * s); stroke(c, lit, P([[-8, -8], [12, -8]]), 1);                                   // running board
  for (const u of [-18, 22]) {
    const [wx, wy] = P([[u, -7]])[0];
    oval(c, '#0c0a10', wx, wy, 8.4 * s, 8.4 * s); oval(c, '#5c5460', wx, wy, 5.6 * s, 5.6 * s); oval(c, '#1c1620', wx, wy, 4.4 * s, 4.4 * s);
    for (let i = 0; i < 6; i++) stroke(c, '#a89c98', [[wx, wy], [wx + Math.cos(i * 1.05) * 5 * s, wy + Math.sin(i * 1.05) * 5 * s]], 1);
    oval(c, '#d8c0a0', wx, wy, 1.6 * s, 1.6 * s);
  }
}

// Hats that person() does not have, set on a head of a person h tall standing at (x, y).
export function topHat(c, kind, x, y, h, dir, col, lit) {
  const top = y - h, X = x + dir * h * 0.015, b = top + h * 0.11, dk = tone(col, '#140c1c', 0.4);
  if (kind === 'sombrero') {
    oval(c, dk, X, b + h * 0.015, h * 0.28, h * 0.055); oval(c, col, X, b - h * 0.005, h * 0.27, h * 0.045);
    poly(c, col, curve([[X - h * 0.11, b], [X - h * 0.08, top - h * 0.05], [X, top - h * 0.09], [X + h * 0.08, top - h * 0.05], [X + h * 0.11, b]]));
    stroke(c, '#a83c30', [[X - h * 0.1, b - h * 0.035], [X + h * 0.1, b - h * 0.035]], Math.max(1, h * 0.025));
    stroke(c, lit, curve([[X + h * 0.05, top - h * 0.07], [X + h * 0.1, top], [X + h * 0.11, b - h * 0.05]]), 1); stroke(c, lit, [[X + h * 0.14, b - h * 0.03], [X + h * 0.26, b]], 1);
  } else {                                        // a tall fur cap
    poly(c, col, curve([[X - h * 0.12, b], [X - h * 0.14, top - h * 0.03], [X, top - h * 0.07], [X + h * 0.14, top - h * 0.03], [X + h * 0.12, b]]));
    for (let i = 0; i < h; i++) rect(c, i % 3 ? dk : lit, X - h * 0.11 + ((i * 7.3) % (h * 0.22)), top - h * 0.03 + ((i * 3.7) % (h * 0.15)), 1, 1);
    stroke(c, lit, [[X + h * 0.12, top], [X + h * 0.11, b - 1]], 1);
  }
}

// A rifle held upright or sloped: butt at (x, y), muzzle up and along by (dx, -len).
export function rifle(c, x, y, len, dx, bayonet = true) {
  const at = k => [x + dx * k, y - len * k];
  stroke(c, '#3c2028', [at(0), at(0.3)], Math.max(2, len * 0.1), Math.max(1, len * 0.06)); stroke(c, '#7c4c34', [at(0.3), at(0.72)], Math.max(1, len * 0.06));
  stroke(c, '#2c2834', [at(0.72), at(1)], Math.max(1, len * 0.035)); stroke(c, '#c87848', [at(0.05), at(0.6)], 1);
  if (bayonet) stroke(c, '#e8ecf4', [at(1), at(1.2)], 1);
}

// A puddle or a lit window's halo is one call each; this one is a soft shadow on the ground.
export function shade(c, x, y, rx, a = 0.45) { c.globalAlpha = a; oval(c, '#100818', x, y, rx, Math.max(2, rx * 0.22)); c.globalAlpha = 1; }

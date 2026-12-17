// Five small moving pictures of the ages, each on its own sheet of paper, for
// the last two shots of chapter 30. Original art, painted in code.

import { rect, poly, oval, curve, stroke, wash, mix } from '../core/anime.js';
import { little } from './ch30reel.js';
import { flag } from './ch30paris.js';

export const PW = 104, PH = 74;
const X0 = 5, Y0 = 5, IW = PW - 10, IH = PH - 10, BEATS = 4;

// Somebody from long ago, about 16 tall, in a robe.
function soul(c, x, y, robe, skin, hair, lean = 0) {
  poly(c, '#1c1020', [[x - 4, y + 1], [x - 3 + lean, y - 11], [x + 3 + lean, y - 11], [x + 5, y + 1]]); poly(c, robe, [[x - 3, y], [x - 2 + lean, y - 10], [x + 2 + lean, y - 10], [x + 4, y]]);
  oval(c, '#1c1020', x + lean * 1.3, y - 13, 3.4, 3.8); oval(c, skin, x + lean * 1.3, y - 12.6, 2.6, 3); oval(c, hair, x + lean * 1.3, y - 14.6, 2.8, 1.8);
}

const SCENES = [
  (c, k) => {                                   // the first farmers, bringing in grain
    wash(c, ['#f0a050', '#ffd880', '#fff0b8'], 0, 36); oval(c, '#fff8e0', 72, 24, 8, 8); poly(c, '#b87848', curve([[0, 34], [24, 24], [50, 32], [80, 26], [104, 34], [104, 44], [0, 44]], true));
    for (let i = 0; i < 3; i++) { const x = 12 + i * 15; rect(c, '#a86c40', x, 30, 11, 8); poly(c, '#d8a850', [[x - 2, 31], [x + 5, 23], [x + 13, 31]]); rect(c, '#4c2818', x + 4, 33, 3, 5); }
    rect(c, '#c88830', 0, 38, PW, 40);
    for (let r = 0; r < 4; r++) for (let x = (r % 2) * 3; x < PW; x += 6) { const s = Math.round(Math.sin(k * Math.PI / 2 + x / 9 + r)); stroke(c, ['#8c5820', '#a87028', '#c08c34', '#d8a840'][r], [[x, 50 + r * 7], [x + s, 41 + r * 7]], 1); rect(c, '#ffe48c', x + s - 1, 39 + r * 7, 3, 4); }
    soul(c, 40, 62, '#8c4c34', '#b07850', '#2c1814', k % 2 + 1); stroke(c, '#5c3820', [[46, 54], [54, 60 + k % 2]], 2); stroke(c, '#e8e8e0', curve([[54, 60], [59, 58], [58, 53]]), 2); soul(c, 72, 60, '#e0c8a0', '#8c5838', '#1c1014'); rect(c, '#e8b848', 67, 50, 10, 5); rect(c, '#8c5c28', 71, 50, 2, 5);
  },
  (c, k) => {                                   // a caravan crossing the sand
    wash(c, ['#482c6c', '#a84c70', '#f09460'], 0, 46); oval(c, '#ffe0a0', 24, 22, 7, 7); poly(c, '#8c4458', curve([[0, 42], [30, 34], [60, 44], [104, 32], [104, 60], [0, 60]], true)); poly(c, '#d88c50', curve([[0, 52], [40, 46], [104, 54], [104, 80], [0, 80]], true)); stroke(c, '#ffc880', curve([[0, 52], [40, 46], [104, 54]]), 1);
    for (let i = 0; i < 3; i++) {
      const x = 20 + i * 27, y = 46 + (k + i) % 2, s = (k + i) % 4 < 2 ? 2 : -2, col = ['#a8683c', '#8c5434', '#b87848'][i];
      for (const [a, d] of [[-7, s], [-4, -s], [5, s], [8, -s]]) stroke(c, '#3c1c24', [[x + a, y + 5], [x + a + d, y + 15]], 2);
      oval(c, '#2c1420', x, y + 2, 11, 6); oval(c, col, x, y + 1, 10, 5); poly(c, '#2c1420', [[x - 5, y - 2], [x, y - 9], [x + 5, y - 2]]); poly(c, ['#d83c44', '#3c8ca8', '#e8b838'][i], [[x - 6, y - 1], [x - 4, y - 5], [x + 4, y - 5], [x + 6, y - 1], [x + 5, y + 5], [x - 5, y + 5]]);
      stroke(c, '#2c1420', curve([[x + 8, y + 1], [x + 13, y], [x + 14, y - 9]]), 4); stroke(c, col, curve([[x + 8, y + 1], [x + 13, y], [x + 14, y - 9]]), 3); rect(c, col, x + 13, y - 11, 6, 3);
    }
  },
  (c, k) => {                                   // ships under full sail
    wash(c, ['#3c7cc0', '#8cc8e8', '#e8f4e8'], 0, 48); for (const [x, y] of [[20, 16], [70, 12]]) for (let i = 0; i < 4; i++) oval(c, '#ffffff', x + i * 5 + k % 2, y + (i % 2) * 2, 5, 3);
    for (const [x, y, s] of [[76, 46, 0.6], [38, 52, 1]]) {
      const b = y + [0, 1, 1, 0][(k + (s < 1 ? 2 : 0)) % 4], P = p => p.map(([u, v]) => [x + u * s, b + v * s]);
      for (const [m, h, w] of [[-12, 34, 12], [2, 40, 14], [15, 30, 10]]) { stroke(c, '#4c2c1c', P([[m, 0], [m, -h]]), 1); for (const [u, v] of [[0.16, 0.5], [0.56, 0.9]]) { const p = P([[m - w / 2, -h * v], [m + w / 2, -h * v], [m + w / 2 + 2, -h * (u + v) / 2], [m + w / 2, -h * u], [m - w / 2, -h * u], [m - w / 2 + 2, -h * (u + v) / 2]]); poly(c, '#fff4dc', p); stroke(c, '#b89c80', [p[4], p[5], p[0]], 1); } rect(c, '#d83c44', ...P([[m, -h - 3]])[0], 5 * s, 2); }
      poly(c, '#2c1818', P([[-25, -5], [25, -7], [19, 8], [-19, 8]])); poly(c, '#9c5c30', P([[-23, -4], [23, -5], [18, 6], [-18, 6]])); stroke(c, '#f0c060', P([[-21, -1], [21, -2]]), 1);
    }
    rect(c, '#2c68a8', 0, 56, PW, 22); for (let i = 0; i < 16; i++) rect(c, i % 3 ? '#5ca0d0' : '#e0f4ff', (i * 23 + k * 3) % PW, 56 + (i * 7) % 14, 8, 1);
  },
  (c, k) => {                                   // the age of steam
    wash(c, ['#5c4c5c', '#b86c4c', '#f0b060'], 0, 56);
    for (const [x, h] of [[16, 38], [34, 44], [80, 40]]) { for (let i = 0; i < 6; i++) { const u = (i + k / 4) % 6; oval(c, mix('#4c404c', '#a88878', u / 6), x + 3 + u * 5, 56 - h - u * 4, 3 + u, 2.4 + u * 0.7); } rect(c, '#2c1820', x - 1, 56 - h, 9, h); rect(c, '#a0503c', x, 57 - h, 7, h); rect(c, '#d88058', x, 57 - h, 2, h); rect(c, '#2c1820', x - 1, 58 - h, 9, 2); }
    for (let i = 0; i < 4; i++) poly(c, '#4c3038', [[2 + i * 25, 48], [2 + i * 25, 36], [27 + i * 25, 48]]);
    rect(c, '#70382f', 0, 47, PW, 18); for (let i = 0; i < 12; i++) { rect(c, '#2c1820', 5 + i * 8, 51, 5, 7); rect(c, (i + k) % 5 ? '#ffd070' : '#ff9c48', 6 + i * 8, 52, 3, 5); } rect(c, '#342834', 0, 62, PW, 16);
    const x = 12 + k * 3; rect(c, '#1c141c', x, 55, 26, 9); rect(c, '#3c6c5c', x + 1, 56, 24, 6); rect(c, '#1c141c', x + 20, 49, 4, 7); rect(c, '#d8484c', x, 50, 9, 12); rect(c, '#ffe090', x + 2, 52, 4, 4); for (const a of [4, 13, 21]) { oval(c, '#1c141c', x + a, 65, 4, 4); oval(c, '#c89c58', x + a, 65, 2, 2); } oval(c, '#f4ece4', x + 24, 45, 4, 3); oval(c, '#f4ece4', x + 18, 41, 5, 3);
    rect(c, '#b8a088', 0, 69, PW, 1);
  },
  (c, k) => {                                   // this very room
    wash(c, ['#6c3850', '#c87c58', '#ffd890'], 0, 48); for (let i = 0; i < 5; i++) stroke(c, '#4c2840', curve([[4 + i * 4, 60], [PW / 2, 4 + i * 6], [PW - 4 - i * 4, 60]]), 2);
    for (let i = 0; i < 6; i++) { const x = 9 + i * 16; rect(c, '#d8b068', x, 24, 1, 30); flag(c, k * 3, x + 1, 25, 10, 8, i * 5 + 1); }
    for (let i = 0; i < 6; i++) little(c, 15 + i * 15, 64, 0.82, k * 2, i + 2, { still: 1, up: i % 3 === 1 });
    rect(c, '#2c1420', 4, 55, 96, 4); rect(c, '#2c5498', 5, 57, 94, 16); rect(c, '#e8f0ff', 5, 56, 94, 2); for (let i = 0; i < 6; i++) rect(c, '#ffffff', 12 + i * 15, 54, 6, 2);
  }
];

// Page i (0 farmers .. 4 this room, or 'blank') at beat f.
export const page = (A, i, f) => {
  const k = i === 'blank' ? 0 : Math.floor(f / 2) % BEATS;
  return A.bake(`c30_page_${i}_${k}`, PW, PH, c => {
    rect(c, '#3c2430', 0, 0, PW, PH); rect(c, '#fff4d8', 1, 1, PW - 2, PH - 2); rect(c, '#e0c8a0', 1, PH - 3, PW - 2, 2); rect(c, '#e0c8a0', PW - 3, 1, 2, PH - 2);
    if (i === 'blank') { for (let y = 12; y < 60; y += 7) rect(c, '#c8b090', 12, y, 50 + (y * 7) % 30, 2); return; }
    c.save(); c.beginPath(); c.rect(X0, Y0, IW, IH); c.clip(); SCENES[i](c, k); c.restore();
    c.strokeStyle = '#5c3840'; c.lineWidth = 1; c.strokeRect(X0 - 0.5, Y0 - 0.5, IW + 1, IH + 1);
  });
};

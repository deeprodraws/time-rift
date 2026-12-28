// What stands between the buildings in two places of chapter 24, so that they are not empty ground.
//   Stalingrad  burned-out blocks of flats, heaps of brick, steel beams against tanks, a wrecked truck, a bent lamp post
//   Yalta       the palace garden in winter: clipped hedges, bare trees, pines, stone urns, benches, staff cars on the drive
// ground() paints the flat things once into the floor: scattered brick, tank tracks, trodden paths, gravel walks and beds.
import { brick, plaster, wood, plain, round, tones, ashlar } from '../../core/facade.js';
import { hash, noise, step } from '../../core/land.js';
import { make, line, dark, heap } from '../ch15/buildings.js';
import { GOODS as EAST } from '../ch15/goods.js';
import { GOODS as WOODS } from '../ch4/goods.js';
import { GOODS as CITY } from '../ch17/goods.js';

const SNOW = '#e8eef6', IRON = '#4a4c58';
const snow = (b, x, y, w, z, h = 3, s = 1) => b.fill(x, y - h, w, h + 3, z + 1.4, plain(SNOW, 0.85), (i, j) => { const t = noise(i + x, s * 9, 9, s) * h * 1.2; return j >= h - t && j < h + noise(i + x, s * 5, 4, s + 2) * 3; });
const soot = m => (X, Y, i, j, w, h) => { const c = m(X, Y, i, j, w, h), k = noise(X, Y * 0.6, 19, 13); return k > 0.5 ? c.map(v => v * (1 - Math.min(0.5, (k - 0.5) * 2.6))) : c; };
const wheel = (b, x, y, r, z) => { b.ball(x, y, r, r, z, '#26242c'); b.ball(x, y, r - 2, r - 2, z + 1, '#6a6a74'); };

// a block of flats with the roof and floors gone. You see daylight through the top windows
const shell = (w, h, s, hex) => make(w, h, (b, F) => {
  const top = i => 5 + (noise(i, s * 7, 13, s) * 22 | 0) + (Math.abs(i - w * (s % 2 ? 0.7 : 0.3)) < w * 0.14 ? 14 : 0), m = soot(plaster(hex, { worn: 0.5, seed: s, under: brick('#8e5444', 6, 4) }));
  const n = Math.floor((w - 8) / 15), g = (w - 8) / n, hole = (i, j) => { for (let r = 0; r < 4; r++) for (let k = 0; k < n; k++) { const X = 4 + g * (k + 0.5) - 4, Y = 12 + r * 19; if (r < 2 && Y + 13 < F && i >= X && i < X + 8 && j >= Y && j < Y + 12) return true; } return false; };
  b.fill(0, 0, w, F, 0, m, (i, j) => j >= top(i) && !hole(i, j)); b.fill(0, 0, w, F, 1.5, plain(SNOW, 0.85), (i, j) => j >= top(i) && j < top(i) + 2 && !hole(i, j));
  for (let r = 0; r < 4; r++) for (let k = 0; k < n; k++) { const X = 4 + g * (k + 0.5) - 4, Y = 12 + r * 19; if (Y + 13 > F - 4) continue; if (r > 1) { b.box(X, Y, 8, 12, -2, dark); if (hash(k, r, s) > 0.5) line(b, X, Y + 1, X + 7, Y + 10, 1, '#5a4636', 2); } if (Y > top(X + 4)) { b.box(X - 1, Y + 12, 10, 2, 2, plain('#a89c90', 0.5)); snow(b, X - 1, Y + 12, 10, 1, 2, k + r); if (hash(k, r, s + 1) > 0.4) b.fill(X - 1, Y - 7, 10, 8, 1, plain('#2c2830', 0.4), (i, j) => j > 7 - (i % 5) - 2 && (i + j) % 2 === 0); } }
  heap(b, w * 0.3, F, w * 0.26, '#7a5a4e', 5); heap(b, w * 0.76, F, w * 0.2, '#6e6a68', 6); line(b, w * 0.2, F - 3, w * 0.5, F - 20, 8, '#5a4636', 3); snow(b, 2, F - 1, w - 4, 9, 4, s);
});
const pile = (w, h, s) => make(w, h, (b, F) => {   // bricks, a beam and a twisted bedstead under snow
  heap(b, w * 0.36, F, w * 0.32, '#7e5648', 3); heap(b, w * 0.72, F, w * 0.22, '#6e6468', 3);
  for (let k = 0; k < w * 2; k++) { const u = hash(k, 1, s), e = Math.max(0.15, 1 - Math.abs(u - 0.4) * 2.1), W = 3 + (hash(k, 2, s) * 5 | 0); b.box(2 + u * (w - 9), F - 3 - hash(k, 3, s) ** 0.6 * e * (h - 6), W, 3 + (k % 3 === 0), 5 + hash(k, 4, s) * 4, plain(['#9a5c4a', '#7a4a40', '#a89a90', '#6a6670'][k % 4], 0.6)); }
  line(b, w * 0.15, F - 4, w * 0.62, F - h + 5, 10, '#6a5240', 3); line(b, w * 0.86, F - 3, w * 0.6, F - h + 9, 11, '#4a4c58', 2); snow(b, w * 0.3, F - h * 0.62, w * 0.2, 11, 2, s); snow(b, 1, F - 1, w * 0.36, 11, 3, s + 3); snow(b, w * 0.62, F - 1, w * 0.36, 11, 3, s + 5);
});
const hedgehog = make(24, 24, (b, F) => {   // three steel beams bolted crosswise, to stop tanks
  for (const [x, y, u, v, z] of [[3, F - 2, 20, 3, 3], [20, F - 2, 3, 4, 5], [11, F - 1, 13, 2, 7]]) { line(b, x, y, u, v, z, '#5c6272', 3); line(b, x - 1, y, u - 1, v, z + 0.6, '#aab4c4', 1); line(b, x + 1, y, u + 1, v, z + 0.4, '#8a5a48', 1); } b.box(9, F - 13, 6, 5, 9, plain(IRON, 0.7)); snow(b, 1, F - 1, 22, 9, 2, 4);
});
const wreck = make(62, 38, (b, F) => {   // a burned truck: bare ribs where the cover was
  b.box(4, F - 14, 54, 4, 4, plain('#4a4644', 0.5)); b.box(4, F - 21, 34, 8, 3, wood('#54443a', 5, false)); for (const x of [6, 16, 26, 35]) { b.box(x, F - 34, 2, 15, 5, plain('#5a5452', 0.5)); } line(b, 6, F - 34, 26, F - 34, 5, '#5a5452', 2); line(b, 26, F - 34, 36, F - 27, 5, '#5a5452', 2);
  b.box(40, F - 30, 12, 17, 5, soot(plain('#6a6e5c', 0.6))); b.box(43, F - 28, 7, 7, 3, dark); b.box(50, F - 21, 9, 9, 6, soot(plain('#70745f', 0.6))); b.box(57, F - 18, 2, 6, 7, plain('#8a8c80', 0.5)); wheel(b, 13, F - 6, 6, 8); wheel(b, 28, F - 5, 6, 8); b.ball(50, F - 4, 6, 3, 8, '#26242c');
  snow(b, 40, F - 30, 12, 6, 3, 2); snow(b, 51, F - 21, 8, 7, 2, 3); snow(b, 5, F - 21, 30, 5, 3, 6); snow(b, 1, F - 1, 58, 10, 3, 8);
});
const post = make(26, 56, (b, F) => { b.box(5, F - 5, 7, 5, 4, plain('#5a5c68', 0.6)); line(b, 8, F - 4, 9, F - 28, 4, '#5a5c68', 3); line(b, 9, F - 28, 18, F - 46, 4, '#5a5c68', 2); line(b, 18, F - 46, 23, F - 42, 4, '#5a5c68', 2); b.ball(23, F - 40, 3, 3, 5, '#8a96a4'); snow(b, 2, F - 1, 13, 6, 2, 3); });

// ---- Yalta
const box = (w, s) => make(w, 20, (b, F) => {   // a clipped evergreen hedge with old snow on top
  b.fill(1, F - 15, w - 2, 15, 0, (X, Y, i, j) => step(tones('#4a6a48'), 0.82 - j / 24 + (hash(X >> 1, Y >> 1, s) - 0.5) * 0.7, X, Y), (i, j) => j > 1 || (i > 1 && i < w - 4)); for (let x = 4; x < w - 12; x += 17) snow(b, x, F - 14, 11, 3, 3, x + s);
});
const urn = make(18, 28, (b, F) => { b.box(3, F - 10, 12, 10, 0, ashlar('#c8c0b0', 12, 5)); b.box(2, F - 12, 14, 3, 2, plain('#e0d8c8', 0.7)); b.ball(9, F - 17, 6, 5, 3, '#d0c8b8'); b.box(2, F - 22, 14, 2, 5, plain('#ece4d4', 0.7)); b.ball(9, F - 23, 5, 3, 4, '#4a6a48'); snow(b, 5, F - 24, 8, 6, 2, 2); });
const bare = (w, h, s) => make(w, h, (b, F) => {   // a bare winter tree
  const limb = (x, y, a, l, t, d) => { const u = x + Math.cos(a) * l, v = y - Math.sin(a) * l; line(b, x, y, u, v, 4 - d, ['#7a6656', '#86705e', '#927c68', '#a08a76'][Math.min(3, d)], Math.max(1, t)); if (d < 4) for (const [k, q] of [[-1, 0.5], [1, 0.42], [0.1, 0.2]]) if (d < 2 || k !== 0.1) limb(u, v, a + k * (q + hash(x | 0, d, s) * 0.25), l * (0.66 + hash(y | 0, d, s) * 0.12), t - 1.4, d + 1); };
  limb(w / 2, F - 1, 1.57, h * 0.3, 5, 0); line(b, w / 2 - 4, F - 1, w / 2, F - 6, 3, '#6a5648', 2); line(b, w / 2 + 5, F - 1, w / 2 + 1, F - 6, 3, '#5a483c', 2); snow(b, w / 2 - 8, F, 17, 5, 2, s);
});
const car = make(58, 28, (b, F) => {   // a black staff car of the 1940s, with a small flag on the wing
  b.fill(3, F - 14, 53, 10, 2, (X, Y, i, j) => step(tones('#3a4050'), 0.95 - j / 11, X, Y), (i, j) => j > (i < 4 ? 4 - i : i > 47 ? (i - 47) * 0.7 : 0)); b.fill(16, F - 24, 25, 11, 1, (X, Y, i, j) => step(tones('#424858'), 0.95 - j / 14, X, Y), (i, j) => i >= (9 - j) * 0.6 && i < 25 - (9 - j) * 0.45);
  for (const [x, w] of [[20, 8], [30, 7]]) b.box(x, F - 21, w, 7, 3, (X, Y, i, j) => tones('#9ab0c0')[i + j < 6 ? 4 : 2]); b.box(4, F - 8, 50, 1, 4, plain('#a8b0bc', 0.8)); for (const x of [14, 45]) { b.fill(x - 9, F - 13, 18, 10, 4, (X, Y, i, j) => step(tones('#343a4a'), 0.95 - j / 12, X, Y), (i, j) => ((i - 9) / 9) ** 2 + ((j - 9) / 9) ** 2 < 1); wheel(b, x, F - 5, 5, 6); }
  b.ball(5, F - 10, 1.6, 2, 7, '#f0e6c0'); b.box(1, F - 6, 3, 2, 7, plain('#c0c8d0', 0.7)); b.box(54, F - 6, 3, 2, 7, plain('#c0c8d0', 0.7)); b.box(8, F - 23, 1, 12, 7, '#c0c8d0'); b.box(9, F - 23, 6, 4, 7, plain('#b83a34', 0.7));
});
export const YARD = {
  c24_shellA: shell(76, 74, 3, '#a89484'), c24_shellB: shell(62, 68, 6, '#9a8a8a'), c24_shellC: shell(46, 62, 9, '#b09a80'), c24_pile: pile(46, 26, 2), c24_pileB: pile(34, 22, 7), c24_hog: hedgehog, c24_wreck: wreck, c24_post: post,
  c24_boxhedge: box(80, 3), c24_boxhedgeB: box(48, 5), c24_urn: urn, c24_bare: bare(66, 74, 4), c24_bareB: bare(58, 66, 11), c24_car: car, c24_cypress: EAST.y_cyp, c24_pine: WOODS.v_pine, c24_pineB: WOODS.v_pineB, c24_bench: CITY.i_bench,
};

export function ground(id, R, A, E) {
  if (id === 'stalingrad') {
    for (const [y0, x0, x1, bend] of [[158, 20, 300, 9], [252, 170, 420, 5], [398, 60, 640, 6]]) for (let x = x0; x < x1; x += 3) for (const d of [0, 13]) { const y = y0 + d + Math.round(Math.sin(x / 60) * bend); A('#8a94aa', 0.8, x, y, 2, 6); A('#f4f8fc', 0.6, x, y - 1, 2, 1); }   // tank tracks pressed into the snow
    for (const [x, y, w, h, k] of [[330, 142, 118, 18, 70], [102, 124, 74, 14, 40], [550, 124, 74, 14, 40], [96, 62, 60, 12, 30], [560, 62, 60, 12, 30], [440, 66, 40, 10, 20], [272, 290, 70, 12, 40], [410, 302, 30, 14, 24], [560, 290, 50, 12, 30], [470, 176, 50, 12, 26], [200, 410, 80, 14, 26]]) {
      for (let i = 0; i < 9; i++) E('#8c7c78', x + (hash(i, 1, x) - 0.5) * w * 1.3, y + (hash(i, 2, x) - 0.5) * h, 12, 4, 0.16);
      for (let i = 0; i < k; i++) { const X = x + (hash(i, 3, x) + hash(i, 6, x) - 1) * w * 0.8 | 0, Y = y + (hash(i, 4, x) - 0.5) * h * 1.7 | 0, c = ['#8a5244', '#6e4a42', '#9a8c84', '#5c5a64'][i % 4], q = 2 + (i % 3); A('#4a4c66', 0.4, X + 1, Y + 1, q + 1, 2); R(c, X, Y, q, 2); R('#d8dce6', X, Y, q - 1, 1); }
    }
    for (const [x, y, u, v] of [[70, 172, 500, 178], [320, 236, 340, 420], [150, 100, 260, 172], [590, 98, 470, 180]]) { const n = Math.hypot(u - x, v - y) / 7; for (let i = 0; i < n; i++) { const X = x + (u - x) * i / n + Math.sin(i / 5) * 5, Y = y + (v - y) * i / n; A('#8e9ab4', 0.65, X + (i % 2 ? 3 : -2), Y, 3, 2); } }   // footprints
  } else if (id === 'yalta') {
    const walk = (x, y, w, h) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) R(['#9a948a', '#aaa49a', '#b8b2a6', '#8e887e'][hash(i, j, 3) * 4 | 0], i, j, 1, 1); A('#2a3226', 0.5, x, y - 1, w, 1); A('#2a3226', 0.4, x, y + h, w, 1); };
    const ringWalk = (cx, cy, rx, ry) => { for (let j = -ry; j <= ry; j++) for (let i = -rx; i <= rx; i++) { const d = Math.hypot(i / rx, j / ry); if (d > 1) continue; if (d > 0.95 || (d > 0.56 && d < 0.6)) R('#5a5a4c', cx + i, cy + j, 1, 1); else if (d >= 0.6) R(['#9a948a', '#aaa49a', '#b8b2a6', '#8e887e'][hash(i, j, 3) * 4 | 0], cx + i, cy + j, 1, 1); else { R(['#4c4238', '#564a3e', '#5e5244'][hash(i, j, 5) * 3 | 0], cx + i, cy + j, 1, 1); if ((i + 40) % 7 === 0 && (j + 40) % 5 === 0) { R('#7a5a4a', cx + i, cy + j - 2, 1, 3); R('#6a7a54', cx + i + 1, cy + j - 2, 1, 1); } } } };   // a round rose bed, cut back for winter
    walk(16, 332, 272, 13); walk(384, 332, 272, 13); walk(100, 24, 10, 152); walk(560, 24, 10, 152); walk(110, 96, 98, 10); walk(480, 96, 80, 10);
    ringWalk(208, 338, 34, 22); ringWalk(464, 338, 34, 22); ringWalk(105, 100, 30, 20); ringWalk(565, 100, 30, 20);
  }
}

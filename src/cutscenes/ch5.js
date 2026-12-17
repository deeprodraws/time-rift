// Chapter 5's animated shots: the Round City, the Buyids in the throne hall,
// Hulegu on the steppe, the rift over a Red Sea port, the fall of Baghdad and
// the Mamluks, Islam reaching the islands, and the rift closing. The people are
// in ch5people.js. Original art, painted in code.

import { rect, poly, oval, blob, curve, stroke, onto, rnd, wash, cloud, mix } from '../core/anime.js';
import { W, H, INK, ease, zoomTo, talkFace, riftTear } from './kit.js';
import { HERO_FRAMES } from './heroes.js';
import { layer } from './ch2cityfolk.js';
import { dk, lt, smear, bust, rider, tuft, steppe, bird, smoke } from './ch3people.js';
import { cast, range, party } from './ch3.js';
import { arch, brick, dome, palm, dhow, stamp, sack, jar, bale, EVE, NIGHT } from './ch2parts.js';
import { tiny } from './ch1people.js';
import { paintCaliph, paintBuyid, paintHulegu, person5, mamluk, MRIDE } from './ch5people.js';

export const clamp = k => k < 0 ? 0 : k > 1 ? 1 : k;
const GOLD = '#e8bc48';

// ---------------------------------------------------------------- tools both chapters use

// A close up that blinks and shifts. show(b) puts it on or off screen.
export function closeUp(A, key, flip, x, y, paint, seed) {
  const draw = (b, s) => bust(A, `${key}_${b}${s}`, flip, c => paint(c, b, s));
  for (const b of [0, 1]) for (const s of [0, 1]) draw(b, s);
  const foot = y < 42 && A.image(bust(A, `${key}_foot`, flip, c => { paint(c, 0, 0); c.clearRect(0, 0, 184, 190); }), x, 42);
  const im = A.image(draw(0, 0), x, y);
  return {
    show(b) { im.setVisible(b); foot && foot.setVisible(b); },
    tick(t) { const [, b, s] = talkFace(t, false, seed); im.setTexture(draw(b, s)).setPosition(x, y + Math.round(Math.sin(t / 1100 + seed) * 1.1)); }
  };
}
// Soft round light.
export function halo(c, x, y, R, col, k = 0.14) { for (let i = 5; i > 0; i--) { c.globalAlpha = k; oval(c, col, x, y, R * i / 5, R * i / 5); } c.globalAlpha = 1; }
export function stars(c, n, seed, y1, cols = ['#b8b0f0', '#ffffff']) { const r = rnd(seed); for (let i = 0; i < n; i++) rect(c, i % 5 ? cols[0] : cols[1], r() * W, r() * r() * y1, 1, 1); }
export function twinkle(c, f, n, y1) { for (let i = 0; i < n; i++) if ((f + i * 7) % 24 < 3) { const x = (i * 83 + 21) % 474, y = 8 + (i * 29) % y1; rect(c, '#ffffff', x - 1, y, 3, 1); rect(c, '#ffffff', x, y - 1, 1, 3); } }
// Flecks of light on water between y0 and y1, longer as they come nearer.
export function shimmer(c, f, y0, y1, cols, n = 60, x0 = 0, x1 = W) { for (let i = 0; i < n; i++) { const k = (i * 0.618) % 1, y = y0 + k * k * (y1 - y0), w = 3 + k * 12; rect(c, cols[i % cols.length], x0 + ((i * 67 + Math.sin(f / 7 + i) * 4) % (x1 - x0)), y, w, 1); } }
// The burst of light when a rift shuts, p running 0 to 1.
export function burst(c, p, x, y) { if (p <= 0 || p >= 1) return; c.globalAlpha = 1 - p; for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283, R = 12 + p * 90; stroke(c, i % 2 ? '#fffaff' : '#c898ff', [[x + Math.cos(a) * R, y + Math.sin(a) * R * 0.7], [x + Math.cos(a) * R * 1.25, y + Math.sin(a) * R * 0.88]], 2, 1); } oval(c, '#ffffff', x, y, 14 * (1 - p), 14 * (1 - p)); c.globalAlpha = 1; }
export function moon(c, x, y, r) {
  halo(c, x, y, r * 2.6, '#d8ccff', 0.06);
  for (let v = -r; v < r; v++) for (let u = -r; u < r; u++) if (u * u + v * v < r * r) { const l = (-u * 0.5 - v * 0.6) / r, n = Math.sin(u * 0.6 + 1) * Math.cos(v * 0.55) + Math.sin(u * 0.28 - v * 0.35); rect(c, n > 0.75 ? '#c4b8d8' : l < -0.45 ? '#c8bcdc' : l > 0.4 ? '#fffcf0' : '#f0e8e8', x + u, y + v); }
}
// Two whole views in one shot: everything made in make() belongs to that view.
export function view(A, make) {
  const mine = [], B = Object.create(A);
  B.image = (...a) => { const o = A.image(...a); mine.push(o); return o; };
  B.add = o => { mine.push(o); return A.add(o); };
  let on = true;
  B.live = paint => A.live((c, f) => { if (on) paint(c, f); });
  const v = make(B) ?? {};
  return { ...v, show(b) { if (b === on) return; on = b; mine.forEach(o => o.setVisible(b)); v.shown && v.shown(b); } };
}

// ---------------------------------------------------------------- shot 1: the Round City

const MUD = ['#ffdc9c', '#e8ac6c', '#b87454', '#74445c'];
// One half of a round wall seen from above, shaded by where each stretch faces.
function ring(g, cx, cy, rx, ry, h, front, [lit, col, shade, deep]) {
  for (let x = -rx; x <= rx; x++) {
    const q = Math.sqrt(Math.max(0, 1 - (x / rx) ** 2)), y = Math.round(cy + (front ? 1 : -1) * ry * q), k = front ? -x / rx : x / rx;
    const base = k > 0.5 ? lit : k > -0.15 ? mix(col, lit, (k + 0.15) * 0.8) : k > -0.7 ? mix(shade, col, (k + 0.7) * 1.6) : shade;
    rect(g, base, cx + x, y - h, 1, h); rect(g, mix(base, lit, 0.5), cx + x, y - h, 1, 1);
    for (let v = 3; v < h; v += 3) if ((x + v) % 5) rect(g, mix(base, deep, 0.22), cx + x, y - h + v, 1, 1);
    if (((x % 5) + 5) % 5 < 3) rect(g, base, cx + x, y - h - 3, 1, 3);
    rect(g, deep, cx + x, y - 1, 1, 1);
  }
}
const tower = (g, x, y, w, h, [lit, col, shade, deep]) => { rect(g, col, x - w, y - h, w * 2, h); rect(g, lit, x - w, y - h, Math.ceil(w * 0.7), h); rect(g, shade, x + w * 0.4, y - h, Math.ceil(w * 0.6), h); for (let a = -w; a < w; a += 3) rect(g, a < 0 ? lit : shade, x + a, y - h - 2, 2, 2); for (let v = 3; v < h; v += 4) rect(g, mix(col, deep, 0.3), x - w, y - h + v, w * 2, 1); rect(g, deep, x - 1, y - h + 4, 1, 3); };
function house(g, x, y, w, h, k, night) {
  const p = [MUD, ['#fff0cc', '#f0cca0', '#b88c7c', '#74506c'], ['#f8c888', '#d8945c', '#a0604c', '#643c54']][k % 3];
  rect(g, INK, x - 1, y - h - 1, w + 2, h + 1); rect(g, p[1], x, y - h, w, h); rect(g, p[0], x, y - h, Math.max(1, w * 0.4), h); rect(g, p[2], x + w * 0.65, y - h, w * 0.35, h); rect(g, p[0], x, y - h, w, 1);
  if (w > 5) { rect(g, night ?? p[3], x + 2, y - h + 3, 1, 2); rect(g, night ?? p[3], x + w - 3, y - h + 3, 1, 2); }
}
function roundCity(c) {
  wash(c, ['#f0a868', '#f8c078', '#ffd890', '#fff0b8', '#fff4cc'], 0, 84);
  for (const R of [84, 60, 40]) { c.globalAlpha = 0.2; oval(c, '#fffbe0', 96, 44, R, R * 0.9); } c.globalAlpha = 1; oval(c, '#fffef0', 96, 44, 17, 17);
  const g1 = ['#d88c6c', '#ffcc8c', '#fff4d0'], g2 = ['#c87870', '#f4b080', '#ffe8b8'];
  cloud(c, 330, 26, 1.5, g2, 5); cloud(c, 440, 46, 0.9, g1, 12); cloud(c, 210, 18, 0.8, g1, 21); cloud(c, 22, 64, 0.8, g1, 3); cloud(c, 270, 60, 0.6, g1, 8);
  wash(c, ['#e8b880', '#dca468', '#c88c54', '#a87448'], 80, 190);
  const r = rnd(5);
  for (let i = 0; i < 90; i++) { const k = r(), y = 82 + k * 22, x = r() * W, w = 10 + k * 34; c.globalAlpha = 0.7; oval(c, ['#c8a858', '#98a054', '#e0b470', '#7c9058'][i % 4], x, y, w, 1 + k * 2); } c.globalAlpha = 1;
  for (let i = 0; i < 46; i++) { const x = r() * W, y = 83 + r() * 14; rect(c, '#7c6c50', x, y - 4, 1, 4); oval(c, i % 3 ? '#6c8450' : '#94a05c', x + 0.5, y - 5, 2.6, 1.6); }         // date groves on the plain
  stroke(c, '#fff0c0', curve([[0, 98], [60, 92], [120, 96], [180, 88]]), 2, 1); stroke(c, '#fff0c0', curve([[480, 104], [420, 96], [350, 94], [300, 88]]), 2, 1);       // canals
  const X = 226, Y = 122;
  c.globalAlpha = 0.35; oval(c, '#643454', X + 8, Y + 8, 186, 52); c.globalAlpha = 1;
  layer(c, g => { oval(g, '#78a8a8', X, Y + 2, 182, 48); oval(g, '#c88c5c', X, Y, 176, 44); });                          // the moat
  layer(c, g => { ring(g, X, Y, 170, 42, 15, false, MUD); oval(g, '#d89c64', X, Y - 1, 168, 41); });
  const put = (a, q, i) => { const x = X + Math.cos(a) * 170 * q, y = Y + Math.sin(a) * 42 * q; house(c, Math.round(x - 5), Math.round(y), 8 + (i * 5) % 5, 7 + (i * 3) % 6, i); };
  for (let i = 0; i < 44; i++) put(Math.PI + (i + 0.5) / 44 * Math.PI, 0.9 - (i % 2) * 0.12, i);
  layer(c, g => { ring(g, X, Y, 112, 27, 11, false, MUD); oval(g, '#e8bc80', X, Y, 110, 26); for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283; oval(g, i % 2 ? '#7c9454' : '#98a860', X + Math.cos(a) * 98, Y + Math.sin(a) * 22, 4, 2.4); } });
  // the palace of the Golden Gate under its green dome, the mosque beside it
  layer(c, g => {
    brick(g, X - 46, Y - 24, 92, 28, '#e8b478', 4, '#7c3c54', '#fff0c8'); poly(g, '#fff0c8', [[X - 46, Y - 24], [X + 46, Y - 24], [X + 46, Y - 26], [X - 46, Y - 26]]);
    onto(g, () => { c.globalAlpha = 1; smear(g, 0.35, () => rect(g, '#74305c', X + 22, Y - 26, 26, 32)); });
    for (let a = -46; a < 46; a += 5) rect(g, '#f8d8a0', X + a, Y - 29, 3, 3);
    for (const a of [-40, -30, -20, 13, 23, 33]) arch(g, X + a, Y - 17, 7, 16, true, { rim: '#fff0c8', on: '#7c3c5c', hot: '#a8586c', bar: '#5c2c50' });
    brick(g, X - 11, Y - 34, 22, 38, '#f0c08c', 9, '#7c3c54', '#fff4d8'); arch(g, X - 8, Y - 28, 16, 31, true, { rim: GOLD, on: '#642c50', hot: '#8c4464', bar: '#642c50' });
  });
  layer(c, g => { brick(g, X - 18, Y - 48, 36, 20, '#f0c48c', 6, '#7c3c54', '#fff4d8'); for (const a of [-14, -5, 4]) arch(g, X + a, Y - 44, 8, 12, true, { rim: '#fff0c8', on: '#7c3c5c', hot: '#a8586c' }); });
  layer(c, g => dome(g, X, Y - 47, 19, ['#14443c', '#1c6450', '#2c8c68', '#58b480', '#98dca0', '#e0ffd0'], -0.6));
  layer(c, g => {           // the long low hall of the mosque and its court
    brick(g, X + 52, Y - 14, 42, 18, '#f0cc9c', 15, '#7c3c54', '#fffbe8'); for (let a = 55; a < 92; a += 6) arch(g, X + a, Y - 10, 4, 11, true, { rim: '#fff4d8', on: '#7c3c5c', hot: '#a8586c' }); for (let a = 52; a < 94; a += 4) rect(g, '#fff4d8', X + a, Y - 16, 2, 2);
    rect(g, '#f0cc9c', X + 86, Y - 40, 7, 28); rect(g, '#b87c6c', X + 91, Y - 40, 2, 28); rect(g, '#fff4d8', X + 85, Y - 42, 9, 2); rect(g, '#fff4d8', X + 85, Y - 30, 9, 1); poly(g, '#2c8c68', [[X + 86, Y - 42], [X + 89.5, Y - 49], [X + 93, Y - 42]]);
  });
  for (const [a, b, h] of [[-62, 10, 16], [-74, 4, 14], [46, 14, 15], [100, 4, 13], [-56, -6, 13]]) palm(c, X + a, Y + b, h, 0.4, { cols: ['#8c5840', '#4c7c48', '#b8c068'] });
  layer(c, g => ring(g, X, Y, 112, 27, 11, true, MUD));
  for (let i = 0; i < 40; i++) put((i + 0.5) / 40 * Math.PI, 0.78 + (i % 2) * 0.1, i + 3);
  layer(c, g => {
    ring(g, X, Y, 170, 42, 17, true, MUD);
    for (let i = 0; i < 17; i++) { const a = (i + 0.5) / 17 * Math.PI, x = X + Math.cos(a) * 170, y = Y + Math.sin(a) * 42; tower(g, Math.round(x), Math.round(y) + 1, 4, 22, MUD); }
  });
  for (const a of [0.72, 2.42]) layer(c, g => {           // two of the four great gates, each under its own small dome
    const x = Math.round(X + Math.cos(a) * 170), y = Math.round(Y + Math.sin(a) * 42) + 2; brick(g, x - 13, y - 30, 26, 30, a > 1.5 ? '#f4c488' : '#d89868', 8, '#74405c', '#fff0c8'); for (let u = -13; u < 13; u += 4) rect(g, '#ffe4b0', x + u, y - 33, 2, 3);
    arch(g, x - 6, y - 21, 12, 21, true, { rim: GOLD, on: '#54284c', hot: '#743c58', bar: '#54284c' }); dome(g, x, y - 31, 8, ['#14443c', '#1c6450', '#2c8c68', '#58b480', '#98dca0', '#e0ffd0'], -0.6);
  });
  // both banks of the Tigris
  layer(c, g => { poly(g, '#c89058', curve([[-6, 160], [60, 164], [130, 172], [240, 175], [330, 171], [410, 164], [486, 158], [486, 180], [330, 184], [240, 186], [120, 184], [-6, 176]], true)); onto(g, () => { for (let i = 0; i < 120; i++) rect(g, i % 3 ? '#a87048' : '#f0c484', r() * W, 158 + r() * 30, 4, 1); }); });
  for (const [x, y, h] of [[18, 168, 26], [40, 172, 20], [438, 168, 26], [462, 166, 20], [112, 178, 18], [352, 178, 18]]) palm(c, x, y, h, 0.6, { cols: ['#8c5840', '#447848', '#b0c068'] });
  for (const [x, y, i] of [[60, 174, 1], [72, 175, 2], [84, 176, 0], [376, 176, 2], [388, 175, 1], [400, 174, 0], [414, 173, 1]]) house(c, x, y, 11, 9 + i * 2, i);
}
const bridgeY = k => 182 + k * 34;
function cityRiver(c, f, black) {
  for (let y = 177; y < 226; y++) rect(c, mix('#f8cc88', '#4c7c94', (y - 177) / 40), 0, y, W, 1);
  shimmer(c, f, 179, 224, ['#fff0bc', '#8ca8a4', '#fffbe4', '#5c8498'], 80);
  for (let i = 0; i < 26; i++) { const y = 178 + i * 1.8; rect(c, '#fff8d0', 96 + Math.sin(f / 4 + i) * 5 - 14, y, 28, 1); }
  for (let i = 0; i < 9; i++) {              // the bridge of boats
    const k = i / 8, x = 246 + k * 46, y = bridgeY(k); layer2(c, `c5_pont`, 34, 16, x - 17, y - 8, g => { blob(g, '#74442c', [[2, 6], [16, 4], [32, 6], [26, 13], [8, 13]]); onto(g, () => { stroke(g, '#c08850', [[3, 7], [31, 7]], 1); stroke(g, '#4c2824', [[8, 12], [26, 12]], 2); }); });
  }
  poly(c, INK, [[235, 181], [255, 181], [306, 217], [276, 217]]); poly(c, '#c89058', [[237, 182], [253, 182], [302, 216], [279, 216]]);
  for (let i = 0; i < 16; i++) { const k = i / 16; stroke(c, '#8c5838', [[237 + k * 42, 182 + k * 34], [253 + k * 49, 182 + k * 34]], 1); }
  void black;
}
const layer2 = (c, key, w, h, x, y, paint) => stamp(c, key, w, h, x, y, 0, 0, g => layer(g, paint, INK, w, h));
// A round reed boat of the Tigris, tarred black, with a man at the paddle.
function quffa(c, f, x, y, s, cargo, i) {
  const b = Math.sin(f / 5 + i) * 0.8;
  c.globalAlpha = 0.35; oval(c, '#1c3850', x, y + 4 * s, 18 * s, 3 * s); c.globalAlpha = 1;
  tiny(c, x - 3 * s, y + b + 1, 25 * s, f, { top: ['#b84838', '#3c6c94', '#e8d8b0'][i % 3], skin: '#a86c44', hat: '#f4e8cc', hand: [0.34, 0.42 + Math.sin(f / 4 + i) * 0.05], hold: (g, hx, hy, h) => stroke(g, '#c89058', [[hx, hy - h * 0.2], [hx + h * 0.14, hy + h * 0.6]], 2, 1) });
  layer2(c, `c5_quffa${s}${cargo}`, 46 * s, 30 * s, x - 23 * s, y + b - 16 * s, g => {
    for (let u = 0; u < 4; u++) oval(g, u % 2 ? lt(cargo, 0.3) : cargo, (26 + u * 4) * s, (12 - (u % 2) * 2) * s, 4 * s, 4 * s);
    blob(g, '#4c3838', [[5 * s, 13 * s], [23 * s, 11 * s], [41 * s, 13 * s], [37 * s, 24 * s], [23 * s, 27 * s], [9 * s, 24 * s]]);
    onto(g, () => { for (let v = 13; v < 27; v += 3) stroke(g, '#241c28', curve([[4 * s, v * s], [23 * s, (v + 2) * s], [42 * s, v * s]]), 1); stroke(g, '#b08c64', curve([[5 * s, 14 * s], [23 * s, 12.6 * s], [41 * s, 14 * s]]), 2); });
  });
}
function stall(c, x, y, w, h, a, b) {
  layer(c, g => { for (const u of [x + 3, x + w - 5]) { rect(g, '#7c4c30', u, y - h, 3, h); rect(g, '#b87c4c', u, y - h, 1, h); } });
  layer(c, g => { rect(g, '#a86c40', x + 4, y - 15, w - 8, 15); onto(g, () => { rect(g, '#e0a868', x + 4, y - 15, w - 8, 2); for (let u = x + 8; u < x + w; u += 7) rect(g, '#7c4430', u, y - 13, 1, 13); }); });
  layer(c, g => { const n = Math.round(w / 8); for (let i = 0; i < n; i++) { const u = x - 4 + i * (w + 8) / n, v = (w + 8) / n; poly(g, i % 2 ? a : b, [[u + 3, y - h - 9], [u + v + 3, y - h - 9], [u + v, y - h + 3], [u + v / 2, y - h + 7], [u, y - h + 3]]); } onto(g, () => smear(g, 0.3, () => rect(g, '#5c1c40', x - 6, y - h, w + 16, 9))); });
}
function cityBank(c) {
  layer(c, g => { poly(g, '#b87c4c', curve([[-6, 206], [60, 204], [130, 209], [190, 215], [300, 216], [380, 210], [486, 204], [486, 276], [-6, 276]], true)); onto(g, () => { wash(g, ['#e0a868', '#b87848', '#8c5440', '#5c3438'], 202, 262); const r = rnd(17); for (let i = 0; i < 130; i++) rect(g, i % 2 ? '#f4cc8c' : '#8c5440', r() * W, 206 + r() * 60, 3 + r() * 5, 1); }); });
  stall(c, 14, 222, 62, 30, '#c83c3c', '#f8ecd0'); stall(c, 92, 224, 56, 28, '#2c6c94', '#f4d068'); stall(c, 402, 222, 62, 30, '#3c8460', '#f8ecd0');
  for (const [x, col] of [[26, '#f08830'], [38, '#c83c34'], [50, '#e8c040'], [62, '#f08830']]) { layer(c, g => { oval(g, '#9c6438', x, 206, 6, 3); for (let i = 0; i < 5; i++) oval(g, i % 2 ? lt(col, 0.3) : col, x - 4 + i * 2, 203 - (i % 2) * 2, 2, 2); }); }
  for (const [x, col] of [[104, '#8c2c4c'], [116, '#e8bc48'], [128, '#2c8c84'], [139, '#e8dcc8']]) layer(c, g => { stroke(g, col, [[x, 196], [x, 208]], 9); onto(g, () => { rect(g, lt(col, 0.4), x - 5, 191, 3, 18); for (let y = 194; y < 208; y += 4) rect(g, dk(col, 0.3), x - 4, y, 9, 1); }); });
  for (const [x, s, col] of [[414, 0.42, '#c87850'], [428, 0.5, '#3c8c9c'], [442, 0.42, '#e0b070'], [454, 0.46, '#b85840']]) jar(c, x, 208, s, col);
  sack(c, 166, 226, '#e0a030', 0.55); sack(c, 182, 228, '#b83c30', 0.55); bale(c, 384, 226, '#8c3c54', '#f0d8a0', 11, 13);
}
// The terrace of his palace: a tiled arch, a carved rail, a carpet over it.
function terrace(c) {
  layer(c, g => {            // the pointed arch that frames the view
    poly(g, '#d89868', [[-4, -4], [484, -4], [484, 274], [452, 274], [452, 92], [440, 62], [400, 36], [320, 20], [240, 12], [160, 20], [80, 36], [40, 62], [28, 92], [28, 274], [-4, 274]]);
    onto(g, () => {
      const edge = curve([[28, 274], [28, 92], [40, 62], [80, 36], [160, 20], [240, 12], [320, 20], [400, 36], [440, 62], [452, 92], [452, 274]]);
      for (let y = 0; y < 270; y += 5) for (let x = (y % 10) * 1.2; x < 480; x += 12) { rect(g, '#b87454', x, y, 11, 1); rect(g, '#f0bc88', x, y + 1, 1, 4); }
      stroke(g, '#14443c', edge, 18); stroke(g, '#2c8c84', edge, 14); stroke(g, '#7cd0bc', edge, 2); edge.forEach(([x, y], i) => { if (i % 3 === 0) { oval(g, GOLD, x, y, 3, 3); oval(g, '#fffbe0', x, y, 1.4, 1.4); } });
    });
  });
  layer(c, g => {            // the rail
    rect(g, '#f0d0a0', 20, 188, 440, 40); onto(g, () => { rect(g, '#fff4d8', 20, 188, 440, 5); rect(g, '#b88464', 20, 194, 440, 2); for (let x = 34; x < 460; x += 26) { oval(g, '#8c5450', x + 6, 212, 8, 10); oval(g, '#c88c64', x + 6, 213, 8, 10); poly(g, '#8c5450', [[x + 6, 203], [x + 10, 211], [x + 6, 219], [x + 2, 211]]); } });
  });
  layer(c, g => {            // a carpet laid over it in the sun
    poly(g, '#a82c3c', [[66, 184], [176, 184], [178, 232], [64, 232]]); onto(g, () => { rect(g, '#d85850', 60, 184, 124, 4); rect(g, '#1c4c6c', 72, 194, 98, 40); rect(g, GOLD, 70, 192, 102, 2); for (let x = 80; x < 170; x += 16) { poly(g, '#e8c468', [[x, 201], [x + 6, 208], [x, 215], [x - 6, 208]]); poly(g, '#a82c3c', [[x, 204], [x + 3, 208], [x, 212], [x - 3, 208]]); rect(g, '#f4e4c0', x + 7, 207, 3, 3); } });
  });
  layer(c, g => {            // brass bowl of fruit on the carpet
    for (const [x, y, col] of [[110, 174, '#d85c34'], [121, 170, '#e8a030'], [132, 174, '#b83448'], [117, 177, '#e8a030'], [127, 178, '#d85c34']]) { oval(g, col, x, y, 6, 6); oval(g, lt(col, 0.4), x - 2, y - 2, 2, 2); }
    poly(g, '#d89c38', curve([[100, 177], [106, 186], [114, 190], [128, 190], [136, 186], [142, 177]], false, 4)); onto(g, () => { rect(g, '#fff0a0', 100, 177, 42, 1); for (let x = 106; x < 140; x += 6) rect(g, '#8c5c1c', x, 181, 3, 2); });
  });
}

function baghdad(A) {
  let cut = -1;
  const city = A.image(A.bake('c5_round', W, H, roundCity));
  const wide = view(A, B => {
    B.live((c, f) => {
      cityRiver(c, f);
      // the black banners of the Abbasids go over the bridge and up to the gate
      for (let i = 0, n = 6, at = (f * 0.0036) % 0.2; i < n; i++) {
        const k = i * 0.2 - at + 0.1; if (k < 0 || k > 1) continue; const id = i + Math.floor(f * 0.0036 / 0.2);
        const s = 0.3 + k * 0.26, x = 245 + k * 46, y = 183 + k * 32;
        rider(c, x, y, s, f, id, { dir: -1, coat: '#24202c', horse: ['#8c5438', '#e8d8c0', '#b07848'][id % 3], cloth: '#2c2430', hat: 'fur', hatCol: '#2c2838', bow: false, speed: 0.7, trim: GOLD });
        stroke(c, '#4c2c20', [[x - 2, y - 18 * s * 1.6], [x - 2, y - 74 * s]], 1); const w = Math.sin(f / 2 + i) * 2; poly(c, '#1c1824', [[x - 2, y - 74 * s], [x + 18 * s, y - 72 * s + w], [x + 30 * s, y - 66 * s - w], [x + 16 * s, y - 58 * s + w], [x - 2, y - 58 * s]]);
      }
      quffa(c, f, 206 - Math.min(30, f * 0.12), 203, 0.72, '#8ca050', 1); quffa(c, f, 90 + Math.min(40, f * 0.14), 188, 0.5, '#c83c40', 2);
      dhow(c, 340 + Math.min(40, f * 0.16), 200, 0.36, f, 2, EVE);
      for (let i = 0; i < 6; i++) bird(c, (f * 1.1 + i * 23) % 560 - 40, 52 + i * 5 + Math.sin(f / 9 + i) * 4, 0.45, f, i, '#8c5464');
    });
    B.image(B.bake('c5_bank', W, H, cityBank));
    B.live((c, f) => {
      for (const [x, y, h, o] of [[30, 221, 22, { look: 1, top: '#3c7458', hat: '#f4e8cc', robe: true, skin: '#b07c54', hand: [0.26, 0.62 + Math.sin(f / 5) * 0.06] }], [84, 223, 23, { look: -1, top: '#e8dcc4', hat: '#b84838', robe: true, skin: '#a06840' }], [152, 224, 23, { look: -1, top: '#8c3c64', style: 'long', hair: '#8c3c64', robe: true, skin: '#d09c74' }], [396, 223, 23, { look: 1, top: '#4c6ca8', hat: '#f4e8cc', robe: true, skin: '#b8845c' }], [470, 222, 22, { look: -1, top: '#d88c38', hat: '#f8f0dc', robe: true, skin: '#9c6440', hand: [0.26, 0.6 + Math.sin(f / 6) * 0.07] }]]) tiny(c, x, y, h, f, o);
      for (let i = 0; i < 2; i++) { const x = (f * 0.7 + i * 260) % 560 - 40; tiny(c, x, 228 + i * 2, 25, f, { look: 1, walk: f / 3 + i, top: i ? '#b85838' : '#4c5c8c', hat: '#f0e0c0', robe: true, skin: '#a87048', hold: (g, hx, hy, h) => { oval(g, '#c88c50', hx - h * 0.2, hy - h * 0.1, h * 0.14, h * 0.16); } }); }
    });
  });
  const near = view(A, B => {
    B.live((c, f) => {
      for (let i = 0; i < 9; i++) bird(c, 40 + (f * 0.8 + i * 21) % 420, 40 + i * 4 + Math.sin(f / 8 + i) * 5, 0.5, f, i, '#7c4c5c');
      c.save(); c.beginPath(); c.rect(28, 100, 424, 90); c.clip();                // the river again, nearer, behind the rail
      for (let y = 168; y < 190; y++) rect(c, mix('#f8cc88', '#8ca8a0', (y - 168) / 24), 0, y, W, 1); shimmer(c, f, 169, 190, ['#fff0bc', '#8ca8a4', '#fffbe4'], 40); c.restore();
      for (let i = 0; i < 3; i++) smoke(c, [96, 214, 268][i], [112, 104, 118][i], f + i * 9, { r: 2, h: 26, n: 14, k: 0.4, cols: ['#c89070', '#f0c898', '#fff0d0'] });
    });
    B.image(B.bake('c5_terrace', W, H, terrace));
    const face = closeUp(B, 'c5_caliph', true, 292, 42, paintCaliph, 2);
    return { face };
  });
  near.show(false);
  return {
    tick(t, say) {
      if (say.line >= 1 && cut < 0) cut = t;
      const on = cut >= 0; wide.show(!on); near.show(on); near.face.tick(t);
      city.setScale(on ? 1.22 : 1).setPosition(on ? -86 : 0, on ? -18 : 0);
      if (on) zoomTo(A, 1 + 0.04 * ease((t - cut) / 6000), 340, 100); else zoomTo(A, 1.1 - 0.1 * ease(t / 7000), 226, 90);
    }
  };
}

// ---------------------------------------------------------------- shot 2: the Buyids in the throne hall, 945

// A hanging lamp of glass and brass. The chain ends at (x, 0).
function lamp(c, x, y, s) {
  stroke(c, INK, [[x, 0], [x, y - 12 * s]], 3); stroke(c, '#c8963c', [[x, 0], [x, y - 12 * s]], 1);
  for (const d of [-1, 1]) stroke(c, '#c8963c', [[x, y - 14 * s], [x + d * 8 * s, y - 3 * s]], 1);
  layer(c, g => { blob(g, '#e8a848', [[x - 10 * s, y - 4 * s], [x + 10 * s, y - 4 * s], [x + 9 * s, y + 5 * s], [x + 4 * s, y + 9 * s], [x, y + 13 * s], [x - 4 * s, y + 9 * s], [x - 9 * s, y + 5 * s]]); onto(g, () => { oval(g, '#fff4b8', x, y + 2 * s, 6 * s, 4 * s); rect(g, '#8c5c1c', x - 11 * s, y - 4 * s, 22 * s, 2); for (let a = -8; a < 10; a += 4) rect(g, '#8c3c30', x + a * s, y + 5 * s, 1, 3); }); });
}
function throneHall(c) {
  wash(c, ['#34142c', '#5c2838', '#8c4840', '#a85c48'], 0, 168);
  // carved stucco: a field of interlaced stars
  for (let y = 10, j = 0; y < 160; y += 14, j++) for (let x = (j % 2) * 10; x < W; x += 20) { const k = 1 - y / 220; stroke(c, mix('#5c2838', '#e0a070', 0.34 * k + 0.1), [[x, y - 7], [x + 10, y], [x, y + 7], [x - 10, y], [x, y - 7]], 1); rect(c, mix('#5c2838', '#f0c890', 0.4 * k + 0.1), x - 1, y - 1, 2, 2); }
  for (const [x, w, top] of [[148, 70, 46], [232, 70, 46], [326, 92, 34]]) layer(c, g => {           // deep arches, the last one a door to the night
    const pts = k => curve([[x - w / 2 - k, 170], [x - w / 2 - k, top + 34], [x - w * 0.36 - k * 0.8, top + 12 - k * 0.4], [x, top - 8 - k], [x + w * 0.36 + k * 0.8, top + 12 - k * 0.4], [x + w / 2 + k, top + 34], [x + w / 2 + k, 170]], false, 6);
    poly(g, '#f0c088', pts(9)); onto(g, () => { stroke(g, '#2c7c84', pts(5), 5); pts(5).forEach(([a, b], i) => { if (i % 4 === 0) { rect(g, GOLD, a - 1, b - 1, 3, 3); } }); });
  });
  for (const [x, w, top] of [[148, 70, 46], [232, 70, 46], [326, 92, 34]]) layer(c, g => {
    const pts = k => curve([[x - w / 2 - k, 170], [x - w / 2 - k, top + 34], [x - w * 0.36 - k * 0.8, top + 12 - k * 0.4], [x, top - 8 - k], [x + w * 0.36 + k * 0.8, top + 12 - k * 0.4], [x + w / 2 + k, top + 34], [x + w / 2 + k, 170]], false, 6);
    if (x < 300) { poly(g, '#5c2430', pts(0)); onto(g, () => { wash(g, ['#3c1428', '#6c2c38', '#8c4440'], top - 10, 170, x - 60, x + 60); for (let i = 0; i < 9; i++) stroke(g, i % 2 ? '#a83c44' : '#c85850', curve([[x - 40 + i * 10, top - 8], [x - 42 + i * 10.5, 110], [x - 40 + i * 10, 172]]), 5, 7); for (let i = 0; i < 9; i++) stroke(g, '#701c34', curve([[x - 36 + i * 10, top - 8], [x - 37 + i * 10.5, 110], [x - 35 + i * 10, 172]]), 2); rect(g, GOLD, x - 60, 150, 120, 2); for (let i = -4; i < 5; i++) poly(g, GOLD, [[x + i * 9, 140], [x + i * 9 + 4, 145], [x + i * 9, 150], [x + i * 9 - 4, 145]]); }); } else {
      poly(g, '#1c2458', pts(0)); onto(g, () => {
        wash(g, ['#141c54', '#2c3c80', '#5c5ca0', '#a87ca0'], top - 10, 150, x - 60, x + 60); const r = rnd(4); for (let i = 0; i < 30; i++) rect(g, '#e8e4ff', x - 46 + r() * 92, top + r() * 60, 1, 1);
        for (const [a, h, w2] of [[-40, 26, 16], [-22, 18, 14], [-6, 30, 12], [8, 20, 18], [28, 28, 16]]) { rect(g, '#2c2c60', x + a, 150 - h, w2, h + 24); rect(g, '#ffbc60', x + a + 4, 154 - h, 2, 3); } dome(g, x + 2, 122, 9, ['#141844', '#1c2458', '#28346c', '#34488c', '#4c64a4', '#7c94c8'], -0.4); rect(g, '#6c5070', x - 60, 150, 120, 24);
      });
    }
  });
  for (const x of [104, 190, 274, 386]) layer(c, g => {           // marble columns with gilt capitals
    rect(g, '#d8b49c', x - 6, 78, 12, 92); rect(g, '#fff0dc', x - 5, 78, 3, 92); rect(g, '#94646c', x + 2, 78, 4, 92); poly(g, GOLD, [[x - 11, 66], [x + 11, 66], [x + 7, 79], [x - 7, 79]]); rect(g, '#fff0a8', x - 11, 66, 22, 2); stroke(g, '#8c5c1c', curve([[x - 8, 72], [x, 76], [x + 8, 72]]), 1); rect(g, '#b08478', x - 9, 162, 18, 8);
  });
  layer(c, g => {              // the floor and its carpets
    rect(g, '#8c5c54', -4, 168, 488, 106); onto(g, () => {
      wash(g, ['#a87464', '#8c5450', '#5c3444', '#3c2038'], 168, 262); for (let i = -14; i < 18; i++) stroke(g, '#6c3c44', [[240 + i * 24, 168], [240 + i * 58, 270]], 1); for (const y of [176, 187, 202, 224, 250]) rect(g, '#6c3c44', 0, y, 480, 1);
      poly(g, '#142c4c', [[150, 178], [400, 178], [470, 258], [120, 258]]); poly(g, '#a82c40', [[157, 181], [394, 181], [458, 254], [132, 254]]); poly(g, '#7c1c34', [[170, 186], [382, 186], [436, 246], [154, 246]]);
      for (let j = 0; j < 4; j++) for (let i = 0; i < 8; i++) { const k = j / 4, y = 192 + j * 14, x = 182 - k * 14 + i * (27 + k * 8); poly(g, GOLD, [[x, y - 5], [x + 8, y], [x, y + 5], [x - 8, y]]); poly(g, '#2c6c8c', [[x, y - 3], [x + 5, y], [x, y + 3], [x - 5, y]]); rect(g, '#f4e4c0', x - 1, y, 2, 1); }
      for (let i = 0; i < 24; i++) { rect(g, '#f0d8a0', 160 + i * 9.8, 183, 4, 1); rect(g, '#f0d8a0', 136 + i * 13.6, 250, 6, 2); }
    });
  });
  // the throne: a broad couch of ebony and gold under a canopy
  layer(c, g => { for (const x of [8, 94]) { rect(g, '#c8963c', x - 2, 46, 5, 150); rect(g, '#fff0a8', x - 2, 46, 1, 150); for (let y = 60; y < 190; y += 18) oval(g, GOLD, x + 0.5, y, 4, 2.4); } });
  layer(c, g => { rect(g, '#5c1830', 12, 56, 80, 112); onto(g, () => { for (let i = 0; i < 9; i++) stroke(g, i % 2 ? '#8c2c44' : '#741c38', [[16 + i * 10, 50], [14 + i * 10.4, 170]], 6); for (let y = 66, j = 0; y < 160; y += 16, j++) for (let x = 20 + (j % 2) * 9; x < 92; x += 18) { poly(g, GOLD, [[x, y - 4], [x + 3, y], [x, y + 4], [x - 3, y]]); } }); });
  layer(c, g => { poly(g, '#2c2838', curve([[-2, 54], [4, 40], [26, 36], [50, 24], [76, 36], [98, 40], [104, 54]], false, 5)); for (let i = 0; i < 9; i++) poly(g, i % 2 ? '#4c4460' : GOLD, [[-2 + i * 11.8, 52], [9.8 + i * 11.8, 52], [3.9 + i * 11.8, 63]]); onto(g, () => stroke(g, GOLD, curve([[0, 50], [26, 46], [50, 34], [76, 46], [102, 50]]), 2)); oval(g, GOLD, 50, 22, 4, 5); });
  layer(c, g => { rect(g, '#5c3448', 0, 196, 106, 12); rect(g, '#c89c84', 0, 194, 106, 3); rect(g, '#3c2034', 0, 206, 106, 3); for (let x = 6; x < 104; x += 14) rect(g, '#8c5c5c', x, 199, 9, 5); });
  layer(c, g => {
    rect(g, '#2c1c2c', 14, 172, 76, 20); onto(g, () => { rect(g, GOLD, 14, 172, 76, 2); rect(g, GOLD, 14, 190, 76, 2); for (let x = 21; x < 90; x += 12) { poly(g, '#e8c468', [[x, 176], [x + 5, 182], [x, 188], [x - 5, 182]]); rect(g, '#2c8c84', x - 1, 181, 3, 3); } }); for (const x of [18, 86]) rect(g, '#c8963c', x - 2, 190, 5, 6);
  });
  layer(c, g => { blob(g, '#3c7c94', [[16, 172], [17, 164], [52, 161], [87, 164], [88, 172], [52, 175]]); blob(g, '#c83c4c', [[14, 162], [16, 146], [26, 142], [32, 152], [30, 164]]); blob(g, '#c83c4c', [[90, 162], [88, 146], [78, 142], [72, 152], [74, 164]]); onto(g, () => { stroke(g, '#8cc4d0', [[18, 165], [86, 165]], 1); for (const x of [22, 82]) oval(g, GOLD, x, 154, 3, 4); }); });
  for (const [x, y, s] of [[148, 34, 0.9], [232, 34, 0.9], [424, 50, 1.1]]) { halo(c, x, y, 46 * s, '#ffb850', 0.06); lamp(c, x, y, s); }
  layer(c, g => {              // an incense burner by the steps
    for (const d of [-1, 1]) stroke(g, '#b07c2c', [[130, 196], [130 + d * 7, 208]], 2); oval(g, GOLD, 130, 192, 8, 7); dome(g, 130, 190, 6, ['#6c4014', '#8c5c1c', '#b07c2c', '#d8a038', '#f0c860', '#fff0a8'], -0.4); rect(g, '#6c4014', 124, 191, 12, 1);
  });
}

function buyid(A) {
  let march = -1, cut = -1;
  A.image(A.bake('c5_hall', W, H, throneHall));
  const mk = person5('#ffcc88', 1);
  A.live((c, f) => {
    for (const [x, y] of [[148, 34], [232, 34], [424, 50]]) { const k = 0.1 + 0.03 * Math.sin(f / 2 + x); c.globalAlpha = k; oval(c, '#ffd070', x, y, 34, 28); oval(c, '#fff0b0', x, y, 14, 12); c.globalAlpha = k * 1.3; poly(c, '#ffc060', [[x - 8, y + 12], [x + 8, y + 12], [x + 44, 200], [x - 44, 200]]); c.globalAlpha = 1; }
    smoke(c, 130, 181, f, { r: 1.6, h: 60, n: 20, k: 0.35, cols: ['#7c5870', '#c89c9c', '#f0d8c8'] });
    if (march < 0) for (let i = 0; i < 4; i++) { const k = (f * 0.03 + i * 0.7) % 4; if (k < 1) { c.globalAlpha = 0.5; oval(c, '#ffb050', 300 + i * 16, 132, 3, 3); c.globalAlpha = 1; } }       // torches pass outside
  });
  const court = cast(A, mk, [{ who: 'lastcaliph', x: 52, y: 192, dir: 1 }, { who: 'vizier', x: 160, y: 208, dir: 1 }, { who: 'secretary', x: 212, y: 214, dir: 1 }]);
  court[0].sh.setVisible(false);
  const men = cast(A, mk, [{ who: 'daylam2', x: 560, y: 196, dir: -1 }, { who: 'daylam', x: 610, y: 204, dir: -1 }, { who: 'daylam2', x: 660, y: 212, dir: -1 }]);
  for (const w of ['daylam', 'daylam2']) for (let i = 0; i < HERO_FRAMES; i++) mk(A, w, -1, i, 1);
  const face = closeUp(A, 'c5_buyid', true, 296, 42, paintBuyid, 4); face.show(false);
  return {
    tick(t, say) {
      if (say.line >= 1 && march < 0) march = t;
      if (say.line >= 2 && cut < 0) { cut = t; face.show(true); men[1].im.setVisible(false); men[1].sh.setVisible(false); men[2].im.setVisible(false); men[2].sh.setVisible(false); }
      const back = march < 0 ? 0 : clamp((t - march - 600) / 1100);
      court[1].x = 160 - back * 12; court[2].x = 212 - back * 22; court[2].dir = 1;
      men.forEach((m, i) => { const goal = [262, 330, 400][i], from = goal + 260; const k = march < 0 ? 0 : clamp((t - march - i * 350) / 2900); m.x = k < 1 ? from - (from - goal) * k : goal; if (cut >= 0) m.x = 270; m.go = k > 0 && k < 1 && cut < 0 ? 1 : 0; });
      court.step(t); men.step(march < 0 ? 0 : t, p => p.go ?? 0); face.tick(t);
      if (cut < 0) zoomTo(A, 1 + 0.03 * ease(t / 9000), 160, 120); else zoomTo(A, 1.06 + 0.03 * ease((t - cut) / 5000), 400, 60);
    }
  };
}

// ---------------------------------------------------------------- shot 3: Hulegu on the march

function dustPlain(c) {
  wash(c, ['#6c4c5c', '#a86c5c', '#d8945c', '#f4bc70', '#ffdc98'], 0, 118);
  const s1 = ['#7c4c58', '#c07c5c', '#f4b878'], s2 = ['#94605c', '#d89868', '#ffd898'];
  cloud(c, 90, 22, 1.5, s1, 4); cloud(c, 300, 16, 1.3, s1, 17); cloud(c, 420, 44, 1.1, s1, 9); cloud(c, 200, 54, 0.8, s2, 6); cloud(c, 30, 70, 0.7, s2, 22); cloud(c, 360, 78, 0.6, s2, 13);
  range(c, [[14, 78], [50, 96], [92, 66], [132, 92], [176, 74], [214, 98], [262, 82], [306, 100], [350, 72], [396, 92], [436, 64], [474, 88]], 112, ['#a87468', '#7c5060', '#fff0dc', '#c89c9c']);
  range(c, [[40, 104], [110, 98], [170, 108], [250, 100], [330, 108], [400, 98], [460, 106]], 122, ['#b8805c', '#946050', null, null]);
  steppe(c, 118, 41, ['#d8a468', '#c08850', '#9c6840', '#6c4438'], '#f4cc88', ['#e0b870', '#c8a060', '#a87c48', '#f0d8a0']);
  const r = rnd(77); for (let i = 0; i < 120; i++) { const y = 128 + r() * 130, k = (y - 128) / 130; oval(c, i % 3 ? '#8c5c40' : '#c89058', r() * W, y, 1 + k * 4, 1 + k * 1.6); }
  for (let j = 0; j < 4; j++) stroke(c, '#a87048', curve([[-10, 158 + j * 12], [120, 152 + j * 13], [260, 160 + j * 14], [490, 148 + j * 18]]), 1, 2);               // the ground already cut by hooves
}
function hulegu(A) {
  let cut = -1;
  A.image(A.bake('c5_dust', W, H, dustPlain));
  const dust = (c, f, y, n, s, col, dir = 1, k = 0.3) => { for (let i = 0; i < n; i += 2) { const q = (f * 0.9 + i * 37) % 600 - 60; puff(c, dir > 0 ? 540 - q : q, y - Math.sin(f / 9 + i) * 2 - (i % 3) * 2, Math.round((0.16 + (i * 7 % 5) * 0.03) * s * 100) / 100, [mix(col[0], '#8c5c50', 0.4), col[0], mix(col[0], '#fff0d0', 0.5)], k + 0.15); } };
  const coats = ['#2c5464', '#8c4430', '#4c5c3c', '#6c3c54', '#b87838'];
  A.live((c, f) => {
    // three columns, the farthest only a dark line under the dust
    for (let i = 0; i < 30; i++) { const x = (i * 17 + f * 0.7) % 520 - 20, y = 132 + Math.sin(i * 2.1) * 2; rect(c, '#6c4448', x, y - 5, 6, 4); rect(c, '#543440', x + 2, y - 8, 2, 4); if (i % 6 === 0) rect(c, '#4c2c38', x + 3, y - 15, 1, 8); }
    dust(c, f, 132, 26, 0.8, ['#f4cc90', '#e0ac74']);
    for (let i = 0; i < 11; i++) { const x = (i * 52 + (i * 31) % 37 + f * 1.15) % 600 - 50; rider(c, x, 152 + (i * 5) % 9, 0.52, f, i, { coat: coats[i % 5], hat: i % 3 ? 'fur' : 'helm', bow: false, tug: i % 5 === 2, speed: 0.8 }); }
    dust(c, f + 60, 153, 24, 1.1, ['#f0c488', '#d89c68'], 1, 0.28);
  });
  const wide = view(A, B => {
    B.live((c, f) => {
      for (const i of [0, 3, 1, 4, 2]) { const x = (i * 118 + (i % 2) * 34 + f * 2) % 640 - 70; rider(c, x, 192 + (i * 3) % 5 * 5, 1.34, f, i, { coat: coats[(i + 2) % 5], hat: i % 2 ? 'helm' : 'fur', hatCol: '#5c4038', bow: i % 3 === 1, tug: i % 3 === 0, speed: 0.9, plume: '#e07c30' }); }
      dust(c, f + 20, 206, 26, 1.8, ['#e8b880', '#c88c60', '#f8dca8'], 1, 0.3);
    });
  });
  const near = view(A, B => {
    B.live((c, f) => {
      c.globalAlpha = 0.4; oval(c, '#3c2430', 246, 213, 22, 4); c.globalAlpha = 1;
      layer2(c, 'c5_pole', 60, 190, 216, 24, g => { rect(g, '#6c4028', 28, 12, 5, 176); rect(g, '#b07848', 28, 12, 2, 176); for (let y = 60; y < 180; y += 22) rect(g, '#e07c30', 27, y, 7, 4); poly(g, '#a8b4c8', [[24, 14], [30, 0], [37, 14]]); rect(g, GOLD, 22, 14, 17, 4); rect(g, '#fff0b0', 22, 14, 17, 1); });
      c.save(); c.beginPath(); c.rect(0, 0, W, 130); for (let i = -8; i <= 8; i++) { const a = 246 + i, sw = Math.sin(f / 4 + i * 0.3) * 3; stroke(c, INK, curve([[a, 41], [a + i * 0.7 - 2, 60], [a + i * 1.0 - 8 + sw, 82 - Math.abs(i)]]), 3, 2); } for (let i = -8; i <= 8; i++) { const a = 246 + i, sw = Math.sin(f / 4 + i * 0.3) * 3; stroke(c, i % 3 ? '#241c24' : '#5c4c54', curve([[a, 41], [a + i * 0.7 - 2, 60], [a + i * 1.0 - 8 + sw, 81 - Math.abs(i)]]), 2, 1); } c.restore();
      dust(c, f + 20, 214, 16, 1.6, ['#e8b880', '#c88c60'], 1, 0.2);
      for (let i = 0; i < 12; i++) tuft(c, 8 + i * 22, 218 + (i % 3) * 3, 8 + i % 4, Math.sin(f / 4 - i) * 2.4, ['#7c5038', '#b88850', '#f0d090']);
    });
    const face = closeUp(B, 'c5_hulegu', true, 294, 40, paintHulegu, 1);
    return { face };
  });
  near.show(false);
  return {
    tick(t, say) {
      if (say.line >= 1 && cut < 0) cut = t;
      wide.show(cut < 0); near.show(cut >= 0); near.face.tick(t);
      if (cut < 0) zoomTo(A, 1 + 0.05 * ease(t / 8000), 240, 120); else zoomTo(A, 1.03 + 0.04 * ease((t - cut) / 5000), 380, 80);
    }
  };
}

// ---------------------------------------------------------------- shot 4: a rift over a Red Sea port

const CORAL = ['#9c94cc', '#746ca8', '#504884', '#2c2858'];
// A merchant's house of coral stone, with boxes of carved wood lattice over the street.
function coralHouse(c, x, base, w, floors, lit, seed) {
  const r = rnd(seed), fh = 19, h = floors * fh + 6, top = base - h;
  layer(c, g => {
    rect(g, CORAL[1], x, top, w, h); onto(g, () => {
      wash(g, [CORAL[0], CORAL[1], CORAL[2]], top, base + 8, x, x + w); for (let y = top + 3; y < base; y += 5) for (let a = (y % 2) * 4; a < w; a += 9) rect(g, r() > 0.5 ? CORAL[2] : mix(CORAL[0], CORAL[1], 0.5), x + a, y, 5, 1);
      rect(g, CORAL[2], x + w * (lit > 0 ? 0 : 0.78), top, w * 0.22, h); rect(g, '#c4bcec', x + (lit > 0 ? w - 2 : 0), top, 2, h); for (let f = 1; f < floors; f++) { rect(g, '#5c3c54', x, base - f * fh - 2, w, 2); }
    });
    for (let a = 0; a < w - 3; a += 7) { poly(g, CORAL[0], [[x + a, top], [x + a + 2.5, top - 5], [x + a + 5, top]]); }
  });
  for (let f = 0; f < floors; f++) for (let k = 0; k < Math.floor(w / 21); k++) {
    const bx = x + 5 + k * ((w - 8) / Math.floor(w / 21)), by = base - f * fh - 17, glow = r() > 0.42;
    if (f === 0) { layer(c, g => { rect(g, '#4c3048', bx + 1, by + 1, 11, 17); arch(g, bx + 2, by + 2, 9, 16, glow, { rim: '#c4a0b4', on: '#f09848', hot: '#ffd888', off: '#2c1c3c', bar: '#6c4048' }); }); continue; }
    layer(c, g => { const t = glow ? '#b0683c' : '#6c4860'; rect(g, t, bx, by, 13, 13); poly(g, dk(t, 0.2), [[bx - 1, by], [bx + 2, by - 4], [bx + 11, by - 4], [bx + 14, by]]); poly(g, dk(t, 0.4), [[bx + 1, by + 13], [bx + 12, by + 13], [bx + 9, by + 16], [bx + 4, by + 16]]); for (let v = 2; v < 12; v += 2) for (let u = 1 + v % 4 / 2; u < 12; u += 2) rect(g, glow ? '#ffc868' : '#8c6880', bx + u, by + v, 1, 1); rect(g, lt(t, 0.3), bx, by, 13, 1); });
  }
}
function whiteTower(c, x, base, h, [lit, col, shade], cap) {
  layer(c, g => { poly(g, col, [[x - 6, base], [x - 4, base - h], [x + 4, base - h], [x + 6, base]]); onto(g, () => { poly(g, shade, [[x + 1, base], [x + 1, base - h], [x + 8, base - h], [x + 8, base]]); stroke(g, lit, [[x - 4, base], [x - 3, base - h]], 1); for (let y = base - h + 14; y < base; y += 12) rect(g, shade, x - 2, y, 2, 4); }); });
  layer(c, g => { rect(g, lit, x - 7, base - h - 1, 14, 3); rect(g, shade, x - 7, base - h + 2, 14, 1); rect(g, col, x - 3, base - h - 11, 6, 10); arch(g, x - 2, base - h - 9, 4, 8, true, { rim: lit, on: '#f09848', hot: '#ffd888' }); });
  dome(c, x, base - h - 11, 4, cap, -0.5);
}
function nightPort(c) {
  wash(c, ['#080a2c', '#14164c', '#2c2470', '#54388c', '#8c5898'], 0, 142);
  stars(c, 170, 12, 120); const cl = ['#1c1c58', '#3c3484', '#7460b0'];
  cloud(c, 60, 30, 1.2, cl, 4); cloud(c, 420, 26, 1.3, cl, 13); cloud(c, 360, 74, 0.6, cl, 9); cloud(c, 130, 78, 0.6, cl, 2); moon(c, 392, 46, 13);
  range(c, [[170, 128], [210, 118], [250, 126], [300, 112], [350, 124]], 138, ['#34306c', '#242058', null, null]);
  coralHouse(c, -14, 168, 50, 4, 1, 3); coralHouse(c, 38, 168, 44, 3, 1, 8); coralHouse(c, 126, 164, 34, 2, 1, 21);
  whiteTower(c, 102, 166, 62, CORAL, ['#141444', '#24246c', '#3c3c8c', '#5c5cac', '#8c8ccc', '#c8c8f0']);
  coralHouse(c, 444, 168, 50, 4, -1, 11); coralHouse(c, 398, 168, 44, 3, -1, 5); coralHouse(c, 364, 164, 32, 2, -1, 15);
  for (const [x, y, h] of [[90, 168, 30], [160, 166, 24], [358, 167, 28]]) palm(c, x, y, h, 0.6, { cols: ['#4c3858', '#1c3c5c', '#4c7c94'] });
  layer(c, g => { for (const [x0, x1] of [[-4, 172], [346, 484]]) { rect(g, '#6c6498', x0, 166, x1 - x0, 9); rect(g, '#a8a0d4', x0, 166, x1 - x0, 1); for (let x = x0; x < x1; x += 11) rect(g, '#3c3468', x, 168, 1, 6); } });
}
// A coffee bush: glossy dark leaves in pairs, the red berries close along the branches.
function coffee(c, x, y, s, seed) {
  const r = rnd(seed), B = []; for (let i = 0; i < 9; i++) B.push([(i - 4) * 5.6 + (r() - 0.5) * 4, -30 - r() * 20 + Math.abs(i - 4) * 4]);
  layer(c, g => stroke(g, '#5c4048', curve([[x, y], [x + 1 * s, y - 12 * s], [x - 1 * s, y - 24 * s]]), 4 * s, 2));
  for (const [a, b] of B) layer(c, g => {
    const tip = [x + a * s, y + b * s], line = curve([[x, y - 8 * s], [x + a * 0.6 * s, y + (b * 0.62) * s], tip]); stroke(g, '#4c3444', line, 2, 1);
    for (let i = 5; i < line.length; i += 3) { const [u, v] = line[i]; for (const d of [-1, 1]) { const col = d < 0 ? '#3c8468' : '#1c4c50'; blob(g, col, [[u, v], [u + d * 4 * s, v - 3 * s], [u + d * 9 * s, v + 1 * s], [u + d * 4 * s, v + 2.4 * s]]); stroke(g, d < 0 ? '#94d09c' : '#3c8468', [[u + d, v - 1], [u + d * 7 * s, v]], 1); } }
    for (let i = 7; i < line.length; i += 4) { const [u, v] = line[i]; for (const [p, q] of [[-2, 1], [2, 2], [0, 4]]) { oval(g, '#a81c38', u + p * s, v + q * s, 2.3 * s, 2.3 * s); oval(g, '#f04848', u + (p - 0.4) * s, v + (q - 0.4) * s, 1.6 * s, 1.6 * s); rect(g, '#ffd0c0', u + (p - 1) * s, v + (q - 1) * s, 1, 1); } }
  });
}
const berryBasket = (c, x, y, s) => {
  layer(c, g => { for (let i = 0; i < 26; i++) { const a = (i % 9 - 4) * 4.2 * s, b = -19 - (i / 9 | 0) * 3 + Math.abs(i % 9 - 4) * 0.8; oval(g, i % 3 ? '#c82840' : '#e84440', x + a, y + b * s, 2.8 * s, 2.8 * s); rect(g, '#ffc0b0', x + a - 1, y + b * s - 1, 1, 1); } });
  layer(c, g => { poly(g, '#a8784c', [[x - 21 * s, y - 18 * s], [x + 21 * s, y - 18 * s], [x + 16 * s, y], [x - 16 * s, y]]); onto(g, () => { for (let j = 0; j < 6; j++) for (let i = -6; i < 7; i++) rect(g, (i + j) % 2 ? '#d8a870' : '#7c4c3c', x + i * 3.6 * s, y - (17 - j * 3) * s, 3 * s, 2 * s); rect(g, '#e8c08c', x - 22 * s, y - 18 * s, 44 * s, 2); poly(g, '#54304c', [[x + 8 * s, y - 20 * s], [x + 26 * s, y - 20 * s], [x + 26 * s, y], [x + 11 * s, y]]); for (let j = 0; j < 6; j++) for (let i = 2; i < 7; i++) rect(g, (i + j) % 2 ? '#94646c' : '#54304c', x + i * 3.6 * s, y - (17 - j * 3) * s, 3 * s, 2 * s); }); });
};
function portQuay(c) {
  layer(c, g => { poly(g, '#6c6094', [[-4, 190], [484, 190], [484, 274], [-4, 274]]); onto(g, () => { wash(g, ['#8c80b8', '#64588c', '#3c3464', '#201c44'], 190, 264); const r = rnd(8); for (let j = 0; j < 7; j++) for (let x = -(j % 2) * 16; x < W; x += 34 + j * 3) { const y = 191 + j * j * 1.5 + j * 3; rect(g, '#443c70', x, y, 1, 4 + j * 3); } for (let j = 0; j < 7; j++) rect(g, '#443c70', 0, 190 + j * j * 1.5 + j * 3, W, 1); for (let i = 0; i < 70; i++) rect(g, i % 2 ? '#a498d0' : '#3c3468', r() * W, 194 + r() * 66, 2 + r() * 5, 1); rect(g, '#c4b8f0', 0, 190, W, 2); }); });
  coffee(c, 26, 218, 1.1, 5); coffee(c, 66, 220, 0.9, 9); coffee(c, 458, 219, 1.05, 14);
  berryBasket(c, 414, 219, 0.9);
}
function riftport(A) {
  let now = 0, red = -1;
  A.image(A.bake('c5_port', W, H, nightPort));
  A.live((c, f) => {
    const open = ease((now - 300) / 1500);
    for (let y = 139; y < 192; y++) rect(c, mix('#6c4c94', '#141648', (y - 139) / 52), y < 175 ? 173 : 0, y, y < 175 ? 173 : W, 1);
    shimmer(c, f, 141, 174, ['#a088d0', '#34307c', '#c8b0f0'], 40, 174, 345); shimmer(c, f + 9, 176, 191, ['#8c78c0', '#242464', '#d8c4ff'], 50);
    for (const [x, n] of [[20, 6], [60, 5], [140, 4], [380, 5], [420, 6], [462, 6]]) for (let i = 0; i < n; i++) rect(c, '#f0a058', x + Math.sin(f / 3 + i * 1.3 + x) * 3 - 3, 177 + i * 2.4, 7, 1);
    twinkle(c, f, 9, 70);
    if (open > 0.05) { c.globalAlpha = 0.34 * open; oval(c, '#b080ff', 240, 166, 64 * open, 22 * open); oval(c, '#ecd8ff', 240, 158, 36 * open, 12 * open); c.globalAlpha = 1; }
    dhow(c, 196 + Math.sin(f / 30) * 2, 168, 0.5, f, 0, NIGHT); dhow(c, 322 + Math.sin(f / 34 + 2) * 2, 160, 0.4, f, 1, NIGHT);
    for (const [x, y] of [[214, 154], [336, 149]]) { c.globalAlpha = 0.25; oval(c, '#ffb050', x, y, 8, 8); c.globalAlpha = 1; rect(c, '#ffe090', x - 1, y - 1, 3, 3); }
    riftTear(c, f, 250, 76, open * 0.84);
  });
  A.image(A.bake('c5_quay', W, H, portQuay));
  const four = party(A, { light: '#e8d0ff', ground: 216, land: 900 });
  A.live((c, f) => {                 // the strange red berry catches the rift's light
    if (red < 0) return; const k = ease((now - red) / 900);
    for (let i = 0; i < 14; i++) if ((f + i * 5) % 14 < 5) { const [x, y] = [[18, 180], [34, 172], [44, 188], [62, 186], [76, 190], [10, 190], [450, 178], [468, 184], [440, 190], [406, 198], [416, 196], [426, 199], [26, 196], [458, 170]][i]; c.globalAlpha = k; rect(c, '#fff4e0', x - 2, y, 5, 1); rect(c, '#fff4e0', x, y - 2, 1, 5); c.globalAlpha = 0.25 * k; oval(c, '#ff7060', x, y, 6, 6); c.globalAlpha = 1; }
  });
  return { tick(t, say) { now = t; if (say.line >= 1 && red < 0) red = t; four.tick(t); zoomTo(A, 1.07 - 0.07 * ease(t / 7000), 240, 100); } };
}

// ---------------------------------------------------------------- shot 5: the fall of Baghdad, 1258

const SMOKED = ['#b07c70', '#84566c', '#5c3c58', '#34243c'];
function wallLine(c, x0, x1, top, base, pal, seed, step = 46, towerH = 14) {
  layer(c, g => {
    rect(g, pal[1], x0, top, x1 - x0, base - top); for (let x = x0; x < x1; x += 7) rect(g, pal[1], x, top - 4, 4, 4);
    onto(g, () => { const r = rnd(seed); for (let y = top, j = 0; y < base; y += 3, j++) for (let x = x0 - (j % 2) * 3; x < x1; x += 6) { const k = r(); rect(g, k > 0.75 ? pal[0] : k < 0.3 ? pal[2] : pal[1], x, y, 5, 2); rect(g, mix(pal[2], pal[1], 0.3), x, y + 2, 6, 1); } smear(g, 0.4, () => wash(g, [pal[1], pal[3]], top + 6, base, x0, x1)); rect(g, pal[0], x0, top, x1 - x0, 1); });
  });
  for (let x = x0 + step / 2; x < x1; x += step) layer(c, g => { rect(g, pal[1], x - 8, top - towerH, 16, base - top + towerH + 1); onto(g, () => { const r = rnd(seed + x); for (let y = top - towerH, j = 0; y < base; y += 3, j++) { for (let u = -8 - (j % 2) * 3; u < 8; u += 6) rect(g, r() > 0.6 ? pal[0] : pal[1], x + u, y, 5, 2); rect(g, pal[2], x - 8, y + 2, 16, 1); } rect(g, pal[0], x - 8, top - towerH, 3, 80); rect(g, pal[2], x + 3, top - towerH, 5, 80); smear(g, 0.4, () => wash(g, [pal[1], pal[3]], top, base, x - 9, x + 9)); rect(g, pal[3], x - 1, top - 4, 2, 6); }); for (let u = -8; u < 8; u += 6) rect(g, pal[0], x + u, top - towerH - 4, 4, 4); });
}
function smokedCity(c) {
  wash(c, ['#34284c', '#5c3c5c', '#9c5858', '#d88858', '#f0b070'], 0, 150);
  const k1 = ['#2c2040', '#4c3450', '#84505c'], k2 = ['#5c3c54', '#945860', '#d08860'];
  cloud(c, 80, 26, 1.7, k1, 3); cloud(c, 280, 18, 1.9, k1, 11); cloud(c, 440, 32, 1.4, k1, 19); cloud(c, 180, 62, 1, k2, 7); cloud(c, 390, 74, 0.9, k2, 5); cloud(c, 20, 80, 0.8, k2, 15);
  // roofs, domes and minarets behind the wall
  const r = rnd(23); layer(c, g => { for (let i = 0; i < 46; i++) { const x = 8 + i * 10.4, h = 10 + r() * 15; rect(g, i % 3 ? '#5c3c58' : '#6c4860', x, 128 - h, 11, h + 10); rect(g, '#84566c', x, 128 - h, 11, 1); if (r() > 0.5) rect(g, '#f0a058', x + 4, 132 - h, 2, 3); } });
  const D = ['#24304c', '#2c4858', '#3c6868', '#5c8878', '#94a884', '#e0c89c'];
  for (const [x, rr] of [[150, 13], [262, 18], [372, 12]]) { layer(c, g => { rect(g, '#6c4860', x - rr - 2, 108, rr * 2 + 4, 26); for (let a = -rr; a < rr - 3; a += 7) arch(g, x + a + 1, 112, 5, 12, true, { rim: '#94687c', on: '#3c2444', hot: '#54304c' }); }); layer(c, g => dome(g, x, 108, rr, D, 0.6)); }
  for (const [x, h] of [[118, 56], [216, 66], [312, 60], [412, 54]]) layer(c, g => { rect(g, '#7c546c', x - 3, 130 - h, 6, h); rect(g, '#b07c70', x + 1, 130 - h, 2, h); rect(g, '#94687c', x - 5, 136 - h, 10, 2); poly(g, '#3c6868', [[x - 4, 130 - h], [x, 121 - h], [x + 4, 130 - h]]); });
  wallLine(c, -6, 486, 132, 158, SMOKED, 9, 52);
  layer(c, g => { brick(g, 236, 112, 48, 47, '#94646c', 4, '#34243c', '#e0a888'); for (let a = 236; a < 284; a += 7) rect(g, '#b07c70', a, 108, 4, 4); arch(g, 250, 128, 20, 31, true, { rim: '#d8a088', on: '#2c1c34', hot: '#3c2440', bar: '#2c1c34' }); });       // the gate, shut
  layer(c, g => { poly(g, '#7c5458', curve([[-6, 158], [80, 155], [200, 160], [320, 156], [486, 160], [486, 276], [-6, 276]], true)); onto(g, () => { wash(g, ['#b87c60', '#8c5c58', '#5c3c4c', '#34243c'], 154, 262); const q = rnd(31); for (let i = 0; i < 260; i++) { const y = 158 + q() * 104, k = (y - 158) / 104; rect(g, i % 2 ? '#6c4450' : '#c88c68', q() * W, y, 2 + k * 8, 1); } for (let i = 0; i < 26; i++) { const x = q() * W, y = 170 + q() * 80; oval(g, '#4c3044', x + 1, y + 1, 5, 2); oval(g, '#a87868', x, y, 4, 1.6); } }); });
}
// A counterweight engine, its arm at angle a (0 held down, 1 thrown). Feet at (x, y).
function engine(c, x, y, s, a, dir) {
  const st = Math.round(clamp(a) * 8), w = 150 * s, h = 150 * s;
  stamp(c, `c5_eng${s}${st}${dir}`, w, h, x, y, dir > 0 ? w * 0.5 : w * 0.5, h - 8, g => {
    if (dir < 0) { g.translate(w, 0); g.scale(-1, 1); } const P = p => p.map(([u, v]) => [w * 0.5 + u * s, h - 8 - v * s]), L = fn => layer(g, fn, INK, Math.ceil(w), Math.ceil(h));
    const ang = (-32 + st / 8 * 92) * Math.PI / 180, px = 0, py = 62, arm = k => [px - Math.cos(ang) * k, py + Math.sin(ang) * k];
    L(q => { for (const [u, v] of [[-26, 6], [26, 6]]) stroke(q, '#543038', P([[u, v], [0, 64]]), 6 * s, 5 * s); stroke(q, '#543038', P([[-32, 6], [32, 6]]), 6 * s); });
    L(q => { stroke(q, '#b07848', P([arm(64), arm(-20)]), 4 * s, 8 * s); onto(q, () => stroke(q, '#e0a868', P([arm(64).map((m, i) => m + i), arm(-20).map((m, i) => m + i)]), 1)); });
    const [bx, by] = arm(-22); L(q => { poly(q, '#6c4038', P([[bx - 11, by + 2], [bx + 11, by + 2], [bx + 9, by - 20], [bx - 9, by - 20]])); onto(q, () => { for (let k = 0; k < 3; k++) stroke(q, '#b07848', P([[bx - 12, by - 3 - k * 7], [bx + 12, by - 3 - k * 7]]), 1); }); });
    const [tx, ty] = arm(64); if (st < 5) { stroke(g, '#e0c8a0', P([[tx, ty], [tx + 8, Math.max(6, ty - 14)]]), 1); L(q => oval(q, '#a89ca0', ...P([[tx + 10, Math.max(6, ty - 16)]])[0], 5 * s, 5 * s)); }
    L(q => { for (const [u, v] of [[-36, 2], [36, 2]]) stroke(q, '#8c5840', P([[u, v], [0, 66]]), 7 * s, 6 * s); stroke(q, '#8c5840', P([[-40, 3], [40, 3]]), 7 * s); stroke(q, '#8c5840', P([[-18, 33], [18, 33]]), 5 * s); onto(q, () => { stroke(q, '#d89c64', P([[-37, 4], [-1, 67]]), 1); stroke(q, '#d89c64', P([[-40, 6], [40, 6]]), 1); }); oval(q, '#c8a05c', ...P([[0, 64]])[0], 4 * s, 4 * s); for (const u of [-30, 30]) { oval(q, '#54303c', ...P([[u, 2]])[0], 7 * s, 7 * s); oval(q, '#a87048', ...P([[u, 2]])[0], 5 * s, 5 * s); oval(q, '#54303c', ...P([[u, 2]])[0], 2 * s, 2 * s); } });
  });
}
function sunRidge(c) {
  wash(c, ['#4c9cc8', '#84c4d8', '#c8e4d0', '#fff0b8', '#ffdc90'], 0, 150);
  for (const R of [80, 56, 36]) { c.globalAlpha = 0.22; oval(c, '#fffbe0', 400, 84, R, R); } c.globalAlpha = 1; oval(c, '#fffef0', 400, 84, 15, 15);
  const cl = ['#a8c0c8', '#f0ecd8', '#ffffff'], lo = ['#e0b898', '#ffe8c0', '#fffbe8']; cloud(c, 90, 30, 1.4, cl, 4); cloud(c, 270, 24, 1, cl, 12); cloud(c, 200, 66, 0.7, lo, 8); cloud(c, 340, 58, 0.6, lo, 3); cloud(c, 460, 34, 0.9, cl, 19);
  range(c, [[30, 112], [90, 98], [150, 114], [220, 102], [300, 116], [360, 104], [430, 112]], 132, ['#d8a888', '#b48480', null, null]);
  layer(c, g => { const p = curve([[-6, 130], [80, 124], [170, 134], [280, 128], [380, 136], [486, 128], [486, 150]]).concat([[486, 204], [-6, 204]]); poly(g, '#e8b878', p); onto(g, () => wash(g, ['#f8d090', '#d8a068', '#b87c58'], 124, 178)); }, '#a8706c');
  // a green strip of river far below the ridge, with palms and a walled town
  layer(c, g => { poly(g, '#7ca868', curve([[-6, 150], [60, 146], [140, 152], [210, 150], [260, 156], [200, 160], [60, 162], [-6, 160]], true)); stroke(g, '#8cd0d8', curve([[-6, 156], [70, 153], [150, 156], [230, 155]]), 3, 1); }, '#5c7c58');
  for (let i = 0; i < 11; i++) house(c, 30 + i * 9, 150 + i % 2, 9, 6 + (i * 5) % 6, i); layer(c, g => { rect(g, '#f0d8a8', 70, 124, 4, 22); rect(g, '#f0d8a8', 100, 128, 4, 18); dome(g, 86, 142, 6, ['#7c5840', '#a87c50', '#d0a468', '#ecc888', '#fff0c0', '#ffffff'], 0.6); }); for (const [x, y, h] of [[16, 154, 15], [142, 155, 15], [168, 156, 12], [126, 152, 12]]) palm(c, x, y, h, 0.4, { cols: ['#8c5c40', '#4c8450', '#b8c868'] });
  layer(c, g => {              // the ridge the horsemen ride
    poly(g, '#d89c60', curve([[-6, 196], [60, 190], [150, 194], [250, 186], [350, 190], [430, 184], [486, 188], [486, 276], [-6, 276]], true)); onto(g, () => { wash(g, ['#ffd48c', '#e0a060', '#a86c50', '#6c4044'], 184, 262); const r = rnd(12); for (let i = 0; i < 200; i++) { const y = 188 + r() * 70; rect(g, i % 2 ? '#fff0b8' : '#b07850', r() * W, y, 4 + r() * 12, 1); } for (let i = 0; i < 20; i++) { const x = r() * W, y = 200 + r() * 50; oval(g, '#8c5848', x + 2, y + 1, 6, 2.4); oval(g, '#f0c08c', x, y, 5, 2); } });
  });
}
const puff = (c, x, y, s, col, k) => { c.globalAlpha = k; stamp(c, `c5_puff${col[1]}${s}`, 120 * s, 60 * s, x, y, 60 * s, 40 * s, g => cloud(g, 60 * s, 38 * s, s, col, 6)); c.globalAlpha = 1; };
function fall(A) {
  let cut = -1, now = 0;
  const city = view(A, B => {
    B.image(B.bake('c5_smoked', W, H, smokedCity));
    B.live((c, f) => {
      for (const [x, y, r, h] of [[96, 124, 6, 92], [196, 122, 5, 78], [300, 122, 7, 100], [396, 124, 6, 84], [446, 128, 4, 66]]) { c.globalAlpha = 0.28 + 0.08 * Math.sin(f / 2 + x); oval(c, '#ff9048', x, y + 3, r * 3.4, r * 1.8); c.globalAlpha = 1; smoke(c, x, y, f + x, { r, h, lean: 34, n: 13, k: 0.82, cols: ['#34243c', '#5c3c50', '#a0605c'], seed: x }); }
      // the last black banner over the gate comes down
      const d = clamp((now - 2600) / 3200) * 26, w = Math.sin(f / 3) * 1.5; stroke(c, '#34202c', [[260, 110], [260, 76]], 2); poly(c, '#14101c', [[261, 78 + d], [276, 77 + d + w], [289, 80 + d - w], [276, 88 + d + w], [261, 89 + d]]);
      for (let i = 0; i < 12; i++) { const x = (i * 47 + f * 0.6) % 540 - 30; rider(c, x, 172 + (i * 7) % 9, 0.46, f, i, { coat: ['#4c3c54', '#6c4048', '#3c4c54'][i % 3], hat: i % 3 ? 'fur' : 'helm', bow: false, tug: i % 5 === 0, speed: 0.7 }); }
      const th = (t0, p) => { const q = ((f + t0) % p) / p; return q < 0.62 ? 0 : q < 0.7 ? (q - 0.62) / 0.08 : q < 0.82 ? 1 : 1 - (q - 0.82) / 0.18; };
      const fly = (t0, p, x, y, s) => { const q = (((f + t0) % p) / p - 0.69) / 0.24; if (q > 0 && q < 1) { const X = x + q * 70 * (x < 240 ? 1 : -1), Y = y - 60 * s - Math.sin(q * 2.6) * 60; oval(c, INK, X, Y, 4, 4); oval(c, '#a89ca0', X, Y, 3, 3); } };
      engine(c, 218, 190, 0.5, th(30, 80), 1); fly(30, 80, 218, 190, 0.5); engine(c, 84, 214, 0.92, th(0, 90), 1); fly(0, 90, 84, 214, 0.92); engine(c, 396, 212, 0.86, th(50, 100), -1); fly(50, 100, 396, 212, 0.86);
      for (const [x, y, h, o] of [[132, 216, 24, { look: -1, top: '#5c4454', hat: '#8c6c58', hand: [0.26, 0.6] }], [150, 219, 24, { look: -1, top: '#7c4844', hat: '#4c3840' }], [340, 216, 24, { look: 1, top: '#3c4c5c', hat: '#8c6c58' }], [322, 219, 23, { look: 1, top: '#6c5040', hat: '#4c3840', hand: [0.26, 0.6] }], [246, 206, 17, { look: -1, top: '#5c4454', hat: '#4c3840' }]]) tiny(c, x, y, h, f, { skin: '#b07c58', ...o });
      for (let i = 0; i < 16; i++) { const q = (f * 1.6 + i * 37) % 150; rect(c, i % 2 ? '#ffb060' : '#f07838', (i * 61 + q * 0.9) % W, 150 - q, 1, 1); }
    });
  });
  const ridge = view(A, B => {
    B.image(B.bake('c5_ridge', W, H, sunRidge));
    B.live((c, f) => {
      const t = (now - cut) / 1000;
      for (let i = 0; i < 8; i++) { const x = 440 + i * 19 + (i % 3) * 7 + t * 11; if (x < 500) { rider(c, x, 172 - (i % 3) * 3, 0.42, f, i, { coat: ['#4c5c7c', '#6c4860', '#54604c'][i % 3], hat: 'fur', bow: false, speed: 1.3 }); } if (x < 520) puff(c, x - 14, 173, 0.2, ['#d8a878', '#f0d0a0', '#fff0cc'], 0.6); }        // the Mongols turn back
      for (let i = 0; i < 10; i++) { const x = -60 + i * 36 + (i % 3) * 9 + t * 22; rider(c, x, 181 + (i * 5) % 8, 0.6, f, i, { coat: i % 2 ? '#e0a830' : '#b8343c', horse: ['#e8dcc8', '#7c4c30', '#3c2824', '#c08850'][i % 4], cloth: '#2c6c88', hat: 'helm', plume: '#f0c030', bow: false, speed: 1.2 }); if (i % 3 === 0) { stroke(c, '#6c4030', [[x + 2, 166], [x - 2, 128]], 1); const w = Math.sin(f / 2 + i) * 2; poly(c, '#f0c030', [[x - 2, 129], [x - 16, 131 + w], [x - 25, 136 - w], [x - 15, 141 + w], [x - 1, 141]]); } }
      for (let i = 0; i < 9; i++) puff(c, -70 + i * 40 + t * 22, 186 + (i % 2) * 4, 0.32, ['#d89c68', '#f4cc90', '#fff0c4'], 0.55);
    });
    const men = [[0, 1, 150, 0], [1, 0, 40, 3], [2, 1, 262, 5]].map(([i, n, x, o]) => ({ i, n, x, o, im: B.image(mamluk(B, n, 0), 0, 0) }));
    for (const n of [0, 1]) for (let i = 0; i < 8; i++) mamluk(B, n, i);
    B.live((c, f) => { const t = (now - cut) / 1000; for (const m of men) for (let k = 0; k < 4; k++) { const q = ((f * 0.06 + k / 4) % 1); puff(c, m.x - 190 + t * 26 + 60 - q * 50, 219 - q * 8, 0.24 + (k % 3) * 0.08, ['#c88c60', '#f0c48c', '#fff0c8'], 0.75 * (1 - q)); } });
    return { men };
  });
  ridge.show(false);
  return {
    tick(t, say) {
      now = t; if (say.line >= 1 && cut < 0) cut = t;
      const on = cut >= 0; city.show(!on); ridge.show(on);
      if (on) { const d = (t - cut) / 1000; ridge.men.forEach(m => m.im.setTexture(mamluk(A, m.n, (Math.floor(t / 85) + m.o) % 8)).setPosition(Math.round(m.x - 190 + d * 26), 216 + (m.i % 2) * 4 - MRIDE.y)); }
      zoomTo(A, on ? 1.02 + 0.03 * ease((t - cut) / 6000) : 1 + 0.06 * ease(t / 8000), on ? 200 : 260, 120);
    }
  };
}

// ---------------------------------------------------------------- shot 6: what came after

const RUIN = ['#f0b088', '#b87c70', '#84506c', '#4c3458'];
function oldBaghdad(c) {
  wash(c, ['#34407c', '#74589c', '#c8789c', '#f4a088', '#ffd098'], 0, 150); stars(c, 40, 8, 46);
  const d = ['#6c508c', '#c8749c', '#ffc0a0'], l = ['#b8608c', '#f49488', '#ffe0b0']; cloud(c, 100, 28, 1.4, d, 5); cloud(c, 330, 22, 1.6, d, 14); cloud(c, 450, 58, 0.8, l, 3); cloud(c, 210, 64, 0.8, l, 9); cloud(c, 30, 76, 0.6, l, 20);
  for (const R of [50, 34, 22]) { c.globalAlpha = 0.25; oval(c, '#fff0b0', 312, 128, R, R); } c.globalAlpha = 1; oval(c, '#fff8d0', 312, 128, 13, 13);
  layer(c, g => { poly(g, '#8c5878', [[-6, 138], [90, 135], [200, 138], [330, 135], [486, 139], [486, 196], [-6, 196]]); onto(g, () => {          // the Tigris still runs, past fields gone to reeds
      wash(g, ['#b8708c', '#8c5878', '#74506c'], 136, 190); poly(g, '#f0a894', curve([[150, 146], [230, 143], [320, 142], [400, 145], [486, 143], [486, 158], [400, 162], [300, 168], [220, 178], [140, 178], [180, 160]], true)); for (let i = 0; i < 40; i++) { const k = i / 40; rect(g, i % 3 ? '#ffd8a8' : '#c8789c', 190 + (i * 67) % 270, 145 + k * 24, 6 + (i * 5) % 14, 1); } for (let i = 0; i < 14; i++) rect(g, '#fff4c8', 300 + (i * 7) % 18 - i * 2, 144 + i * 1.8, 16, 1);
    }); }, '#6c4468'); for (const [x, y, h] of [[168, 148, 22], [236, 144, 16], [380, 148, 18], [446, 147, 22]]) palm(c, x, y, h, 0.45, { cols: ['#54385c', '#443c64', '#b87888'] });
  for (const [x, w, h] of [[176, 16, 10], [196, 12, 14], [214, 18, 8], [356, 14, 11], [374, 18, 8], [398, 12, 13]]) { rect(c, '#7c4c70', x, 138 - h, w, h + 2); rect(c, '#c88088', x, 138 - h, w, 1); } for (const [x, y] of [[182, 132], [361, 131], [402, 130]]) rect(c, '#ffd880', x, y, 2, 2);
  // the great wall, breached, grass on its top, the green dome gone
  layer(c, g => {
    const top = [[-4, 84], [26, 82], [30, 92], [54, 90], [58, 78], [92, 80], [96, 96], [108, 102], [112, 118], [128, 124], [134, 142], [150, 148], [156, 168]]; poly(g, RUIN[1], [...top, [156, 186], [-4, 186]]);
    onto(g, () => { const r = rnd(6); for (let y = 76, j = 0; y < 186; y += 4, j++) for (let x = -4 - (j % 2) * 4; x < 160; x += 8) { const k = r(); rect(g, k > 0.7 ? RUIN[0] : k < 0.34 ? RUIN[2] : RUIN[1], x, y, 7, 3); rect(g, RUIN[2], x, y + 3, 8, 1); } smear(g, 0.42, () => wash(g, [RUIN[1], RUIN[3]], 96, 186, -4, 160)); stroke(g, '#ffd0a0', top, 2); for (const [x, y] of [[40, 118], [86, 110]]) { arch(g, x, y, 22, 44, true, { rim: RUIN[0], on: '#4c3058', hot: '#5c3c64', bar: '#4c3058' }); } });
  });
  layer(c, g => {              // a tower split from top to bottom
    const t = [[392, 186], [390, 78], [396, 70], [404, 76], [410, 92], [418, 98], [420, 120], [430, 128], [434, 186]]; poly(g, RUIN[1], t); onto(g, () => { const r = rnd(16); for (let y = 68, j = 0; y < 186; y += 4, j++) for (let x = 388 - (j % 2) * 4; x < 436; x += 8) { const k = r(); rect(g, k > 0.7 ? RUIN[0] : k < 0.34 ? RUIN[2] : RUIN[1], x, y, 7, 3); rect(g, RUIN[2], x, y + 3, 8, 1); } smear(g, 0.42, () => wash(g, [RUIN[1], RUIN[3]], 90, 186, 386, 436)); stroke(g, '#ffd0a0', [[391, 180], [391, 79]], 2); poly(g, RUIN[3], [[406, 118], [412, 110], [416, 122], [412, 140], [407, 136]]); });
  });
  layer(c, g => { for (const a of [-10, -5, 0, 5, 10]) stroke(g, '#7c5444', [[399 + a * 0.3, 70], [399 + a, 64]], 2); stroke(g, '#a87c58', [[388, 66], [411, 66]], 4); });               // a stork's nest
  layer(c, g => { poly(g, '#74506c', curve([[-6, 182], [100, 178], [220, 184], [360, 180], [486, 184], [486, 276], [-6, 276]], true)); onto(g, () => { wash(g, ['#b87878', '#84586c', '#54405c', '#2c2444'], 178, 262); const r = rnd(44); for (let i = 0; i < 200; i++) rect(g, i % 2 ? '#e0988c' : '#54405c', r() * W, 182 + r() * 78, 3 + r() * 6, 1); }); }, '#a8707c');
  for (const [x, y, w] of [[168, 190, 11], [186, 194, 7], [146, 196, 14], [372, 192, 9], [448, 190, 12], [438, 196, 7]]) layer(c, g => { poly(g, RUIN[1], [[x - w, y], [x - w + 2, y - w * 0.8], [x + w * 0.6, y - w], [x + w, y - 2], [x + w, y]]); onto(g, () => { rect(g, RUIN[0], x - w, y - w, w * 2, 2); poly(g, RUIN[2], [[x + 1, y - w], [x + w + 1, y - w], [x + w + 1, y], [x + 4, y]]); }); });
}
const SEA = ['#28707c', '#3c94a0', '#68c0b4', '#a8e0c8'];
// A roof of dark palm thatch on four slopes. y is the eave.
function thatch(g, cx, y, hw, top, h) {
  const pts = [[cx - hw - 4, y + 2], [cx - hw, y - 2], [cx - hw * 0.7, y - h * 0.4], [cx - top, y - h], [cx + top, y - h], [cx + hw * 0.7, y - h * 0.4], [cx + hw, y - 2], [cx + hw + 4, y + 2]];
  poly(g, '#8c5c44', pts); onto(g, () => { for (let i = -20; i <= 20; i++) { const k = i / 20; stroke(g, i % 3 ? (k > 0.2 ? '#6c4038' : '#a87450') : (k > 0.2 ? '#4c2c34' : '#d09c68'), [[cx + top * k, y - h], [cx + hw * 0.7 * k, y - h * 0.4], [cx + (hw + 4) * k, y + 2]], 2); } for (let q = 1; q < 4; q++) stroke(g, '#54303c', curve([[cx - hw, y - h * q / 4 + 3], [cx, y - h * q / 4 + 1], [cx + hw, y - h * q / 4 + 3]]), 1); rect(g, '#f0c88c', cx - hw - 5, y, hw * 2 + 10, 1); }, '#24122a');
}
function tierMosque(c, cx, base, s) {
  layer(c, g => { rect(g, '#a89c94', cx - 58 * s, base - 8 * s, 116 * s, 9 * s); rect(g, '#e0d4c0', cx - 58 * s, base - 8 * s, 116 * s, 2); for (let x = -56; x < 56; x += 9) rect(g, '#7c7078', cx + x * s, base - 5 * s, 1, 5 * s); poly(g, '#c4b8ac', [[cx - 12 * s, base - 8 * s], [cx + 12 * s, base - 8 * s], [cx + 16 * s, base + 2], [cx - 16 * s, base + 2]]); for (let k = 0; k < 3; k++) rect(g, '#8c7c80', cx - (13 + k) * s, base - (6 - k * 3) * s, (26 + k * 2) * s, 1); });
  layer(c, g => { rect(g, '#5c3438', cx - 44 * s, base - 32 * s, 88 * s, 25 * s); for (let x = -40; x < 40; x += 8) { rect(g, '#8c5440', cx + x * s, base - 30 * s, 6 * s, 22 * s); rect(g, '#b87850', cx + x * s, base - 30 * s, 1, 22 * s); } arch(g, cx - 8 * s, base - 29 * s, 16 * s, 22 * s, true, { rim: GOLD, on: '#34203c', hot: '#ffb860', bar: '#54303c' }); for (const x of [-50, -30, 26, 46]) { rect(g, '#c88c58', cx + x * s, base - 32 * s, 4 * s, 25 * s); rect(g, '#f0c890', cx + x * s, base - 32 * s, 1, 25 * s); } });
  layer(c, g => thatch(g, cx, base - 31 * s, 62 * s, 34 * s, 20 * s)); layer(c, g => { rect(g, '#8c5440', cx - 30 * s, base - 59 * s, 60 * s, 9 * s); for (let x = -28; x < 28; x += 7) rect(g, '#ffd080', cx + x * s, base - 57 * s, 4 * s, 4 * s); });
  layer(c, g => thatch(g, cx, base - 58 * s, 42 * s, 20 * s, 17 * s)); layer(c, g => { rect(g, '#8c5440', cx - 17 * s, base - 82 * s, 34 * s, 8 * s); for (let x = -15; x < 15; x += 7) rect(g, '#ffd080', cx + x * s, base - 80 * s, 4 * s, 4 * s); });
  layer(c, g => thatch(g, cx, base - 81 * s, 26 * s, 2, 22 * s)); layer(c, g => { rect(g, GOLD, cx - 1, base - 112 * s, 3, 10 * s); oval(g, GOLD, cx + 0.5, base - 106 * s, 4, 2.6); oval(g, '#fff0b0', cx + 0.5, base - 113 * s, 2, 2.4); });
}
function islands(c) {
  wash(c, ['#3c98c8', '#78c8dc', '#b8ecdc', '#fff4cc'], 0, 120);
  const cl = ['#8cb8d0', '#e8f4f0', '#ffffff'], lo = ['#b0ccd0', '#fff0d8', '#ffffff']; cloud(c, 70, 40, 1.3, cl, 3); cloud(c, 230, 26, 1.1, cl, 11); cloud(c, 160, 84, 0.8, lo, 6); cloud(c, 440, 30, 1.2, cl, 18); cloud(c, 20, 88, 0.6, lo, 2);
  layer(c, g => { poly(g, '#74a8b0', [[110, 122], [150, 96], [172, 72], [186, 70], [204, 88], [246, 112], [270, 122]]); onto(g, () => { poly(g, '#5c8ca0', [[184, 70], [206, 88], [250, 112], [270, 124], [196, 124], [190, 96]]); stroke(g, '#b0d8d0', [[150, 96], [173, 72]], 2, 1); }); }, '#5484a0');          // a volcano over the strait
  layer(c, g => { poly(g, '#4c9470', curve([[250, 124], [300, 104], [360, 96], [430, 88], [486, 80], [486, 160], [250, 140]], true)); onto(g, () => { const r = rnd(3); for (let i = 0; i < 170; i++) { const x = 250 + r() * 236, y = 88 + r() * 60; oval(g, ['#3c7c64', '#68b078', '#2c6458', '#94cc80'][i % 4], x, y, 6, 4); } }); });
}
function shore(c) {
  layer(c, g => { const p = curve([[150, 276], [176, 226], [210, 206], [250, 190], [300, 178], [360, 168], [430, 160], [486, 156], [486, 276]], false, 6); poly(g, '#f0d498', p.concat([[486, 276]])); onto(g, () => { wash(g, ['#fff0c0', '#f0cc8c', '#c89868', '#8c6454'], 158, 262, 130, 486); const r = rnd(9); for (let i = 0; i < 140; i++) rect(g, i % 2 ? '#fffbe0' : '#c89c68', 180 + r() * 300, 170 + r() * 90, 3 + r() * 5, 1); stroke(g, '#a87c58', p, 4); }); });
  for (const [x, y, h, s] of [[462, 170, 84, 1.1], [484, 186, 70, 1]]) palm(c, x, y, h, s, { cols: ['#8c6448', '#2c8058', '#a8d870'] });
  tierMosque(c, 396, 170, 0.92);
  for (const [x, y, s] of [[446, 222, 1], [468, 226, 1.1]]) bale(c, x, y, s > 1 ? '#8c3c54' : '#3c6c8c', '#f4e0b0', 12, 13);
  jar(c, 424, 220, 0.55, '#c88050');
}
function afterward(A) {
  let cut = -1, now = 0; const mk = person5('#fff0c0', -1);
  const old = view(A, B => {
    B.image(B.bake('c5_ruin', W, H, oldBaghdad));
    B.live((c, f) => {
      const s = Math.sin(f / 16) > 0.6 ? 1 : 0;              // the stork on the broken tower
      stamp(c, 'c5_stork' + s, 30, 34, 385, 34, 0, 0, g => layer(g, q => { for (const x of [12, 15]) stroke(q, '#d8503c', [[x, 22], [x, 31]], 1); blob(q, '#fff4e8', [[6, 20], [10, 14], [18, 13], [21, 18], [14, 24]]); poly(q, '#34284c', [[5, 21], [12, 18], [11, 24], [3, 24]]); stroke(q, '#fff4e8', curve([[18, 16], [20, 10], [18 + s, 6]]), 4, 3); oval(q, '#fff4e8', 19, 5, 3, 2.6); stroke(q, '#e8603c', s ? [[21, 5], [27, 9]] : [[21, 5], [29, 5]], 2, 1); rect(q, '#1c1028', 20, 4, 1, 1); }, INK, 30, 34));
      for (let i = 0; i < 7; i++) bird(c, 480 - (f * 0.8 + i * 13) % 560, 60 + i * 5 + Math.sin(f / 9 + i) * 3, 0.45, f, i, '#54386c');
      for (let i = 0; i < 22; i++) tuft(c, [4, 12, 22, 34, 46, 62, 70, 82, 92, 100, 118, 124, 140, 148, 160, 176, 200, 388, 430, 444, 460, 474][i], [85, 84, 83, 92, 91, 79, 79, 80, 81, 97, 120, 125, 144, 149, 190, 196, 190, 186, 186, 193, 190, 194][i], 7 + i % 4, Math.sin(f / 5 + i) * 2, ['#5c6c5c', '#94985c', '#e0c878']);
      for (let i = 0; i < 5; i++) { const x = 214 + i * 26 + Math.sin(f / 40 + i) * 4, y = 202 + (i % 3) * 5, n = (f + i * 11) % 50 < 34 ? 1 : 0; stamp(c, `c5_goat${i % 2}${n}`, 34, 26, x, y, 16, 23, g => layer(g, q => { const k = i % 2 ? '#e8d8c4' : '#6c4448'; for (const u of [9, 12, 20, 23]) stroke(q, dk(k, 0.3), [[u, 15], [u, 22]], 2); blob(q, k, [[7, 9], [15, 7], [25, 9], [26, 16], [16, 18], [7, 16]]); stroke(q, k, n ? [[24, 11], [29, 18]] : [[24, 11], [28, 5]], 5, 4); stroke(q, '#f0d8b0', n ? [[28, 15], [25, 12]] : [[27, 3], [24, 1]], 2, 1); rect(q, '#1c1028', n ? 30 : 29, n ? 18 : 5, 1, 1); }, INK, 34, 26)); }
      tiny(c, 352, 206, 25, f, { look: -1, top: '#5c6c94', hat: '#e8dcc0', robe: true, skin: '#a06c48', hand: [0.28, 0.6], hold: (g, hx, hy, h) => stroke(g, '#c89468', [[hx, hy - h * 0.4], [hx, hy + h * 0.6]], 1) });
      const k = clamp((now - 1500) / 2500);                  // lamps in the few houses left
      for (const [x, y] of [[182, 132], [201, 130], [361, 131], [402, 130], [222, 134]]) { c.globalAlpha = 0.3 * k; oval(c, '#ffc060', x + 1, y + 1, 5, 4); c.globalAlpha = 1; }
    });
  });
  const isle = view(A, B => {
    B.image(B.bake('c5_isles', W, H, islands));
    B.live((c, f) => {
      for (let y = 121; y < 270; y++) { const q = (y - 121) / 110, n = Math.min(2, Math.floor(q * 3)), v = clamp(q * 3 - n); rect(c, mix(SEA[3 - n], SEA[2 - n], v), 0, y, W, 1); }
      shimmer(c, f, 123, 224, ['#e8fff0', '#2c7c8c', '#ffffff'], 80);
      const t = now - cut, go = ease(clamp(t / 4200)), x = -20 + go * 128;
      dhow(c, x, 190, 1.12, f, 0);
      for (let i = 0; i < 6; i++) bird(c, (f * 1.2 + i * 29) % 520 - 20, 50 + i * 7 + Math.sin(f / 8 + i) * 4, 0.5, f, i, '#e8f4f4');
      // small waves run up the sand
      for (let i = 0; i < 3; i++) { const q = ((f * 0.02 + i / 3) % 1), d = (1 - q) * 20; c.globalAlpha = 0.8 * Math.sin(q * 3.1); stroke(c, '#f4fff8', curve([[150 - d, 270], [174 - d, 226], [208 - d, 204], [250 - d, 188 - d * 0.1], [300 - d, 176], [360 - d, 166]]), 2); c.globalAlpha = 1; }
    });
    B.image(B.bake('c5_shore', W, H, shore));
    B.live((c, f) => { for (let i = 0; i < 4; i++) tiny(c, 352 + i * 22 + (i > 1 ? 18 : 0), 182 + (i % 2) * 3, 20, f, { look: i % 2 ? 1 : -1, top: ['#c8503c', '#3c7c8c', '#e0a838', '#f4ecdc'][i], hat: i % 2 ? '#8c3040' : '#f8f0e0', skin: '#a87048', robe: i > 1, hand: [0.24, 0.55 + Math.sin(f / 6 + i) * 0.05] }); });
    const folk = cast(B, mk, [{ who: 'sufi', x: 222, y: 219, dir: 1 }, { who: 'gujarati', x: 276, y: 215, dir: 1 }, { who: 'islander', x: 344, y: 217, dir: -1 }], 0x6c4838);
    return { folk };
  });
  isle.show(false);
  return {
    tick(t, say) {
      now = t; if (say.line >= 1 && cut < 0) cut = t;
      old.show(cut < 0); isle.show(cut >= 0); isle.folk.step(t);
      if (cut < 0) zoomTo(A, 1 + 0.05 * ease(t / 8000), 240, 130); else zoomTo(A, 1.05 - 0.05 * ease((t - cut) / 6000), 250, 130);
    }
  };
}

// ---------------------------------------------------------------- shot 7: the rift closes over the quiet city

const NSTONE = ['#a498d0', '#7468a4', '#4c4480', '#2c2858'];
function nightCity(c) {
  wash(c, ['#060824', '#101444', '#24246c', '#48408c', '#7c5c9c', '#b87c9c'], 0, 136);
  stars(c, 190, 27, 118); const cl = ['#18184c', '#34347c', '#6c60a8']; cloud(c, 80, 44, 1.1, cl, 6); cloud(c, 410, 66, 1, cl, 15); cloud(c, 160, 84, 0.6, cl, 2); cloud(c, 330, 22, 0.8, cl, 9); moon(c, 74, 66, 14);
  layer(c, g => poly(g, '#3c387c', [[-4, 122], [60, 118], [150, 124], [250, 119], [340, 124], [430, 117], [486, 121], [486, 190], [-4, 190]]), '#2c2c68');
  const r = rnd(61);
  for (let row = 0; row < 4; row++) for (let i = 0; i < 24; i++) {
    const x = i * 21 - 8 + r() * 8 + row * 5, y = 132 + row * 11, w = 15 + r() * 8, h = 10 + r() * 9 + row * 2, k = mix(NSTONE[1], NSTONE[2], 0.75 - row * 0.2);
    layer3(c, x, y - h, w, h + 14, g => { rect(g, k, 0, 0, w, h + 14); rect(g, mix(k, NSTONE[0], 0.5), 0, 0, w * 0.35, h + 14); rect(g, NSTONE[0], 0, 0, w, 1); if (r() > 0.4) rect(g, '#ffb860', 4, 4, 2, 3); if (r() > 0.6) rect(g, '#ffd890', w - 6, 5, 2, 3); if (row > 1 && i % 4 === 0) { rect(g, NSTONE[2], w - 8, -0, 6, 3); } });
  }
  const D = ['#1c1c54', '#2c2c70', '#44448c', '#6460ac', '#948ccc', '#ccc8f0'];
  for (const [x, b, rr, n] of [[140, 142, 15, 1], [356, 140, 18, 2], [430, 152, 11, 3]]) {
    layer(c, g => { rect(g, NSTONE[1], x - rr - 5, b - 10, rr * 2 + 10, 34); onto(g, () => { rect(g, NSTONE[0], x - rr - 5, b - 10, 5, 34); rect(g, NSTONE[2], x + rr * 0.5, b - 10, 20, 34); for (let a = -rr; a < rr - 2; a += 8) arch(g, x + a, b - 4, 5, 14, true, { rim: NSTONE[0], on: '#f09848', hot: '#ffd888' }); }); rect(g, NSTONE[1], x - rr + 1, b - 16, rr * 2 - 2, 7); for (let a = -rr + 3; a < rr - 3; a += 6) rect(g, '#ffc070', x + a, b - 14, 2, 3); }); layer(c, g => dome(g, x, b - 16, rr, D, -0.6)); void n;
  }
  const mina = (x, b, h) => {          // a Cairo minaret: square, then eight sided, then a little open crown
    layer(c, g => { rect(g, NSTONE[1], x - 6, b - h * 0.5, 12, h * 0.5); rect(g, NSTONE[0], x - 6, b - h * 0.5, 3, h * 0.5); rect(g, NSTONE[2], x + 2, b - h * 0.5, 4, h * 0.5); arch(g, x - 2, b - h * 0.42, 4, 9, true, { rim: NSTONE[0], on: '#f09848', hot: '#ffd888' }); rect(g, NSTONE[0], x - 8, b - h * 0.5 - 3, 16, 4); rect(g, NSTONE[1], x - 4, b - h * 0.8, 9, h * 0.3); rect(g, NSTONE[0], x - 4, b - h * 0.8, 2, h * 0.3); rect(g, NSTONE[0], x - 6, b - h * 0.8 - 3, 13, 3); for (const a of [-3, 0, 3]) rect(g, NSTONE[0], x + a, b - h * 0.92, 1, h * 0.12); });
    layer(c, g => dome(g, x + 0.5, b - h * 0.91, 4, D, -0.6));
  };
  mina(112, 150, 80); mina(172, 152, 66); mina(322, 152, 74); mina(392, 154, 84); mina(466, 158, 62); mina(26, 152, 60);
}
const layer3 = (c, x, y, w, h, paint) => { const k = document.createElement('canvas'); k.width = Math.ceil(w); k.height = Math.ceil(h); paint(k.getContext('2d')); rect(c, '#1c1848', x - 1, y - 1, k.width + 2, k.height + 2); c.drawImage(k, Math.round(x), Math.round(y)); };
function roofTop(c) {
  layer(c, g => { poly(g, '#5c5490', [[-4, 192], [484, 192], [484, 274], [-4, 274]]); onto(g, () => { wash(g, ['#8078b0', '#564e8a', '#322e62', '#1c1a44'], 192, 262); for (let j = 0; j < 8; j++) rect(g, '#383068', 0, 196 + j * j * 1.2 + j * 2, W, 1); for (let i = -14; i < 15; i++) stroke(g, '#383068', [[240 + i * 24, 192], [240 + i * 46, 272]], 1); }); });
  layer(c, g => { rect(g, '#6c64a0', -4, 178, 488, 15); rect(g, '#b4acdc', -4, 178, 488, 2); rect(g, '#443c74', -4, 191, 488, 2); for (let x = 6; x < 480; x += 22) { poly(g, '#443c74', [[x, 182], [x + 5, 186], [x, 190], [x - 5, 186]]); poly(g, '#948ccc', [[x, 184], [x + 2.4, 186], [x, 188], [x - 2.4, 186]]); } for (let x = -4; x < 484; x += 22) poly(g, '#6c64a0', [[x + 4, 178], [x + 4, 174], [x + 7, 170], [x + 11, 167], [x + 15, 170], [x + 18, 174], [x + 18, 178]]); });
  // left behind on the roof: a carpet, a book, a star reader's brass disc, a coffee pot
  layer(c, g => { poly(g, '#7c2c54', [[14, 204], [86, 204], [76, 220], [-2, 220]]); onto(g, () => { stroke(g, GOLD, [[16, 206], [82, 206]], 1); stroke(g, GOLD, [[4, 217], [75, 217]], 1); for (let i = 0; i < 4; i++) poly(g, '#e8bc48', [[18 + i * 16, 208], [24 + i * 16, 212], [17 + i * 16, 216], [11 + i * 16, 212]]); }); });
  layer(c, g => { poly(g, '#f4e8cc', curve([[24, 204], [32, 200], [40, 203], [48, 200], [57, 204], [55, 212], [47, 208], [40, 211], [32, 208], [22, 212]], true, 4)); onto(g, () => { stroke(g, '#b09c8c', [[40, 202], [40, 211]], 1); for (let j = 0; j < 3; j++) { stroke(g, '#7c6078', [[27, 205 + j * 2], [37, 204 + j * 2]], 1); stroke(g, '#7c6078', [[43, 204 + j * 2], [53, 205 + j * 2]], 1); } }); });
  layer(c, g => { poly(g, '#b8703c', curve([[440, 218], [436, 208], [441, 198], [440, 190], [452, 190], [451, 198], [457, 208], [453, 218]], true, 5)); onto(g, () => { poly(g, '#6c3848', [[449, 186], [460, 186], [460, 220], [450, 220]]); stroke(g, '#f0b878', [[441, 212], [440, 206], [444, 198]], 2, 1); rect(g, '#f0b878', 438, 192, 14, 1); }); stroke(g, '#b8703c', curve([[456, 208], [463, 202], [465, 194]]), 4, 2); stroke(g, '#8c5040', curve([[440, 196], [432, 198], [434, 210]]), 2); poly(g, '#b8703c', [[440, 190], [446, 182], [452, 190]]); oval(g, GOLD, 446, 182, 1.6, 1.6); });
}
function closed5(A) {
  let now = 0;
  A.image(A.bake('c5_nightcity', W, H, nightCity));
  const shut = () => now < 1300 ? ease((now + 900) / 900) : 1 - ease((now - 1300) / 1300);
  A.live((c, f) => {
    twinkle(c, f, 9, 70); const o = shut();
    for (const [x, y] of [[140, 144], [356, 142], [430, 152], [112, 118], [392, 120]]) { c.globalAlpha = 0.12 + 0.03 * Math.sin(f / 3 + x); oval(c, '#ffb050', x, y, 16, 9); c.globalAlpha = 1; }
    if (o > 0.03) { c.globalAlpha = 0.34 * o; oval(c, '#b080ff', 244, 158, 120 * o, 18 * o); c.globalAlpha = 1; riftTear(c, f, 244, 80, o * 0.84); }
    burst(c, (now - 2400) / 700, 244, 80);
    if (now > 2700) {                                       // ideas travel on: points of light run out from the city to every side
      const q = (now - 2700) / 1000; for (let i = 0; i < 16; i++) { const a = -0.15 - (i + 0.5) / 16 * 2.85, d = (q * 0.16 + (i * 0.37) % 1) % 1, R = 14 + d * 240, x = 244 + Math.cos(a) * R, y = 128 + Math.sin(a) * R * 0.5; if (q * 0.16 < (i * 0.37) % 1 * 0.6) continue; c.globalAlpha = 0.3 * (1 - d); oval(c, '#ffb050', x, y, 7, 6); for (let k = 7; k >= 0; k--) { const u = Math.max(0, R - k * 5), n = k > 4 ? 1 : 2; c.globalAlpha = (1 - d * 0.7) * (1 - k * 0.11); rect(c, k ? '#ffc870' : '#fffbe0', 244 + Math.cos(a) * u, 128 + Math.sin(a) * u * 0.5, k ? n : 3, k ? n : 3); } } c.globalAlpha = 1;
    }
  });
  A.image(A.bake('c5_roof', W, H, roofTop));
  A.live((c, f) => smoke(c, 465, 190, f, { r: 1.4, h: 30, n: 12, k: 0.5, lean: 6, cols: ['#4c4484', '#8c80b8', '#d8ccf0'] }));
  const four = party(A, { light: '#e0d0ff', ground: 216 });
  return { tick(t) { now = t; four.tick(t); zoomTo(A, 1 + 0.07 * ease(t / 6000), 244, 92); } };
}

export default { baghdad, buyid, hulegu, riftport, fall, afterward, closed5 };

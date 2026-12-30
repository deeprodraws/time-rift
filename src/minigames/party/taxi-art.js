// The pictures of Taxis of Paris. Almost everything is drawn ahead of time by tools/shots/taxibake.mjs; only your own taxi is painted here, with your hero in it.
import { canvasTex, rng } from '../../fight/paint.js';
import { heroKey, myTone } from '../../core/skin.js';
import { sheetFor, heroFrame } from '../../core/heroanim.js';
import { ATLAS } from './taxi-atlas.js';
const INK = '#080c1c';
export const VX = 240, HY = 128, F = 360, NEAR = 8.06, TOP = 226, DEPTHS = Array.from({ length: 27 }, (_, i) => 8 * Math.pow(1.098, i));
export const sx = (X, Y) => VX + F * X / Y, sy = Y => HY + F * 3 / Y, sizeAt = Y => Math.max(0, Math.min(26, Math.round(Math.log(Y / 8) / Math.log(1.098))));
const SHEETS = { city: [64, 8, 480, TOP], road: [16, 4, 480, 140], field: [32, 8, 480, TOP], dirt: [16, 4, 480, 140], back: [3, 1, 480, 270], things: null };
export const FRAMES = { city: [64, 32], road: [16, 4], field: [32, 16], dirt: [16, 4] };       // how many pictures, and how many meters they cover
export function load(S, done) {
  const need = Object.keys(SHEETS).filter(n => !S.textures.exists('taxi_' + n)), go = () => {
    if (Object.keys(SHEETS).some(n => !S.textures.exists('taxi_' + n))) return;
    for (const n in SHEETS) { const t = S.textures.get('taxi_' + n), q = SHEETS[n]; if (q) { if (!t.has('f0')) for (let i = 0; i < q[0]; i++) t.add('f' + i, 0, (i % q[1]) * q[2], Math.floor(i / q[1]) * q[3], q[2], q[3]); } else if (!t.has('st_0')) for (const k in ATLAS) t.add(k, 0, ...ATLAS[k].slice(0, 4)); } done(); };
  if (!need.length) { go(); return; } need.forEach(n => S.load.image('taxi_' + n, `assets/minigames/taxi-${n}.png`)); S.load.once('complete', go); S.load.start();
}
// a plain night until the pictures arrive, so the title card is never empty
export const titleTex = S => canvasTex(S, 'taxi_title', 480, 270, ({ R }) => { for (let y = 0; y < 270; y++) R(['#0a1230', '#101c44', '#182c5c', '#234474', '#182c5c', '#101c44'][Math.floor(y / 45.1)], 0, y, 480, 1); });
export function titleFill(S) { const t = S.textures.get('taxi_title'), c = t.getContext && t.getContext(); if (!c) return; for (const [n, w, h, y] of [['back', 480, 270, 0], ['road', 480, 140, 130], ['city', 480, TOP, 0]]) c.drawImage(S.textures.get('taxi_' + n).getSourceImage(), 0, 0, w, h, 0, y, w, h); t.refresh(); }
export const put = (im, k) => { const a = ATLAS[k]; im.setFrame(k).setOrigin(a[4] / a[2], a[5] / a[3]); return im; };
// lean: -1 left, 0 straight, 1 right. The cabin tips a little while the wheels stay on the road.
export function myTaxi(S, lean) {
  const key = 'taxi_me~' + heroKey(S, S.myCls || 'knight', myTone()), flat = canvasTex(S, key, 170, 130, p => heroTaxi(S, p, 85, 122)); if (!lean) return flat;
  return canvasTex(S, key + '~' + lean, 170, 130, p => { const src = S.textures.get(flat).getSourceImage(); for (let y = 0; y < 130; y++) { const d = y < 40 ? 3 : y < 62 ? 2 : y < 88 ? 1 : 0; p.c.drawImage(src, 0, y, 170, 1, lean * d, y, 170, 1); } });
}
export function blast(S) {
  const k = canvasTex(S, 'taxi_blast', 150, 30, ({ E }) => { const B = [[0, 0, 7], [-7, 2, 5], [7, 2, 5], [-3, -6, 5], [4, -7, 4]], C = [['#8c4058', '#ff9c5c', '#fff4c0'], ['#8c4058', '#e87850', '#ffd880'], ['#6c4460', '#9c6478', '#e8a080'], ['#8c6078', '#a87c88', '#c89c98'], ['#a87c88', '#bc9090', '#bc9090']];
    C.forEach((c, i) => { const q = [0.7, 1, 1.15, 1, 0.7][i]; for (const [j, d] of [[0, 1], [1, 0.72], [2, 0.4]]) for (const [x, y, r] of B) E(c[j], i * 30 + 15 + x * q * (1 + i * 0.12), 26 - r * q + y - i * 2, r * q * d, r * q * d); }); });
  const t = S.textures.get(k); if (!t.has('b0')) for (let i = 0; i < 5; i++) t.add('b' + i, 0, i * 30, 0, 30, 30); return k;
}
export const bubble = (S, on) => canvasTex(S, 'taxi_bub' + (on ? 1 : 0), 204, 56, ({ R }) => { const e = on ? '#ffd75e' : INK; R(e, 2, 0, 200, 46); R(e, 0, 2, 204, 42); R('#fff8e4', 3, 2, 198, 42); R('#fff8e4', 2, 3, 200, 40); R('#d8ccb8', 3, 42, 198, 2); for (let i = 0; i < 9; i++) { R(e, 94 + i, 46 + i, 20 - i * 2, 1); if (i < 8) R('#fff8e4', 96 + i, 44 + i, 16 - i * 2, 2); } });
function heroTaxi(S, p, x, y) {
  const { R, E, A, c } = p, B = (col, a, b, w, h) => { R(INK, x + a - 1, y + b - 1, w + 2, h + 2); R(col, x + a, y + b, w, h); }, r = rng(2);
  for (let i = 5; i > 0; i--) E('#04081a', x, y - 1, 34 + i * 5, 4 + i, 0.24);
  // the driver leans out to see the road
  const k = heroKey(S, S.myCls || 'knight', myTone()), sh = sheetFor(S, k), f = S.textures.getFrame(sh || k, sh ? heroFrame(6, 0) : undefined); c.imageSmoothingEnabled = false; c.drawImage(f.source.image, f.cutX, f.cutY, f.cutWidth, f.cutHeight, x + 38 - Math.round(f.cutWidth / 2), y - 74, f.cutWidth, f.cutHeight); for (let i = 0; i < 22; i++) { const yy = -47 - Math.round(Math.sin(i / 21 * 2.7) * 5); R(INK, x + 28 + i, y + yy - 1, 1, 30); R('#1c2444', x + 28 + i, y + yy, 1, 28); R('#8ca8c4', x + 28 + i, y + yy, 1, 1); } B('#ffe0a0', 47, -53, 4, 6); R('#fff8dc', x + 48, y - 52, 2, 3);
  // wheels, axle and springs
  for (const s of [-1, 1]) { const wx = s < 0 ? -43 : 34; B('#141420', wx, -31, 9, 31); R('#3c4460', x + wx + (s < 0 ? 0 : 8), y - 29, 1, 27); for (let q = -29; q < -2; q += 4) R('#2c3048', x + wx + 2, y + q, 5, 1); } B('#30303c', -34, -15, 68, 3); E(INK, x, y - 13, 7, 6); E('#4c5068', x, y - 14, 5, 4); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) R('#5c6080', x + s * 24 - 7 + i, y - 20 + i * 2, 14 - i * 2, 1);
  // body: lower red panel swelling out, waist line, dark cabin above
  for (let j = 0; j < 27; j++) { const h = 31 + Math.round(Math.sin(j / 27 * 2.6) * 3); R(INK, x - h - 1, y - 47 + j, h * 2 + 2, 1); for (let q = -h; q < h; q++) { const t = q / h; R(j > 23 ? '#5c1828' : t < -0.9 ? '#ff9068' : t > 0.92 ? '#ffa078' : Math.abs(t) > 0.72 ? '#b42c38' : j < 3 ? '#f05c50' : j > 17 ? '#a02434' : '#d03c40', x + q, y - 47 + j); } } R(INK, x - 34, y - 20, 68, 1);
  R('#ffd070', x - 31, y - 41, 62, 1); R('#ffd070', x - 31, y - 25, 62, 1); B('#f0ece0', -13, -36, 26, 8); for (const [a, n] of [[-10, 3], [-5, 3], [1, 3], [7, 3]]) { R('#1c2040', x + a, y - 34, n, 4); R('#f0ece0', x + a + 1, y - 33, 1, 1 + (a > 0 ? 1 : 0)); }
  for (let j = 0; j < 31; j++) { const h = 30 - Math.round((30 - j) * 0.1); R(INK, x - h - 1, y - 78 + j, h * 2 + 2, 1); for (let q = -h; q < h; q++) { const t = q / h; R(t < -0.92 ? '#e88c6c' : t > 0.93 ? '#e88c6c' : Math.abs(t) > 0.8 ? '#5c1c30' : '#782438', x + q, y - 78 + j); } }
  // the back window, with two soldiers sitting inside in the lamplight
  B('#ffb850', -20, -72, 40, 20); R('#ffdc88', x - 20, y - 72, 40, 4); for (const a of [-10, 9]) { E('#b06840', x + a, y - 58, 6, 6.4); R('#2c4888', x + a - 8, y - 55, 16, 3); R('#c83440', x + a - 5, y - 67, 11, 6); R('#ec6458', x + a - 5, y - 67, 11, 1); R('#1c1828', x + a - 5, y - 61, 11, 1); } R('#782438', x - 1, y - 72, 2, 20); R('#fff4cc', x - 20, y - 72, 1, 20);
  // roof, with packs and rifles tied on. The moon lights every top edge.
  for (let j = 0; j < 5; j++) { const h = 34 - (j < 2 ? 2 - j : 0) * 3; R(INK, x - h - 1, y - 83 + j, h * 2 + 2, 1); R(j === 0 ? '#d8ecec' : j === 1 ? '#6c84a4' : '#20243c', x - h, y - 83 + j, h * 2, 1); } for (const [a, w, h, col, hi] of [[-27, 15, 9, '#6c5444', '#dccca8'], [-11, 13, 11, '#4c5c48', '#c4dcb8'], [3, 16, 8, '#785c44', '#e8d0a8'], [20, 9, 10, '#54483c', '#d0c0a0']]) { B(col, a, -83 - h, w, h); R(hi, x + a, y - 83 - h, w, 1); R('#2c2028', x + a + (w >> 1), y - 83 - h, 2, h); } for (const s of [0, 4]) { for (let i = 0; i < 46; i++) R(i > 30 ? '#8c98ac' : '#7c4c34', x - 24 + i, y - 86 - s - Math.round(i * 0.1), 1, 2); }
  // fenders, tail lamps, a puff from the pipe
  for (const s of [-1, 1]) for (let i = 0; i < 15; i++) { const u = i / 14, yy = -34 - Math.round(Math.sin(u * 3.14) * 3); R(INK, x + s * (31 + i) - (s < 0 ? 0 : 0), y + yy - 1, 1, 7); R('#2c3454', x + s * (31 + i), y + yy, 1, 4); R('#b8d0dc', x + s * (31 + i), y + yy, 1, 1); }
  for (const s of [-1, 1]) { for (let i = 3; i > 0; i--) E('#ff5040', x + s * 27, y - 44, 3 + i * 4, 3 + i * 4, 0.12); B('#ff4c40', s * 27 - 2, -47, 4, 6); R('#ffd0b0', x + s * 27 - 1, y - 46, 2, 2); } for (let i = 0; i < 22; i++) { const t = r(); E(t < 0.5 ? '#8ca4bc' : '#c4d4dc', x - 24 - t * 26, y - 5 - t * 10 - r() * 5, 1.5 + t * 3.4, 1.4 + t * 2.4, 0.3); } void A;
}

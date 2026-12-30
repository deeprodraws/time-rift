// The pictures of The Bicycle Craze. Everything is drawn by tools/pixel/bikes_game.py; this file loads it, cuts the road into slices,
// and gives whichever hero you play a pair of pedaling legs in that hero's own color.
import { canvasTex } from '../../fight/paint.js';
import { AT, SEAT } from './bikes-atlas.js';
export { AT, SEAT };
export const RW = 528, SW = 4;
const src = S => S.textures.get('bikes_pics').getSourceImage();
export function loadSprites(S, done) {
  const go = () => {
    const tx = S.textures.get('bikes_pics'); if (!tx.has('sky')) for (const k in AT) { const [x, y, w, h] = AT[k]; tx.add(k, 0, x, y, w, h); }
    if (!tx.has('road_0')) { const [x, y, , h] = AT.road; for (let i = 0; i * SW < RW; i++) tx.add('road_' + i, 0, x + i * SW, y, SW, h); }
    canvasTex(S, 'bikes_grass', 512, 34, p => { const [x, y, w, h] = AT.grass; p.c.drawImage(src(S), x, y, w, h, 0, 0, w, h); }); done();
  };
  const both = () => S.textures.exists('bikes_pics') && S.textures.exists('bikes_title'); if (both()) { go(); return; }
  S.load.image('bikes_pics', 'assets/minigames/bikes.png'); S.load.image('bikes_title', 'assets/minigames/bikes-title.png'); S.load.once('complete', () => { if (both()) go(); }); S.load.start();
}
// Where the hero's legs start, and six turns of the pedals for each leg. The saddle is at (12, 10) of every picture.
export function riderTex(S, img) {
  const f = img.frame, w = f.cutWidth, h = f.cutHeight, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(f.source.image, f.cutX, f.cutY, w, h, 0, 0, w, h);
  const d = g.getImageData(0, 0, w, h).data; let x0 = w, x1 = 0, y1 = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 99) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  const cut = y1 + 1 - 7, n = {}; for (let y = y1 - 7; y < y1 - 1; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; if (d[i + 3] > 99 && d[i] + d[i + 1] + d[i + 2] > 170) { const k = [d[i], d[i + 1], d[i + 2]].join(); n[k] = (n[k] || 0) + 1; } }
  const lum = k => { const q = k.split(',').reduce((o, v) => o + +v, 0); return q > 560 ? 0.01 : q ** 1.5; };      // the common color, but neither a shadow nor a white shine
  const col = (Object.keys(n).sort((a, b) => n[b] * lum(b) - n[a] * lum(a))[0] || '150,160,180').split(',').map(Number), sh = k => `rgb(${col.map(v => Math.min(255, Math.round(v * k + (k > 1 ? 24 : 0)))).join()})`, key = 'bikes_leg_' + col.join('_') + '_';
  for (let i = 0; i < 6; i++) for (const far of [0, 1]) canvasTex(S, key + i + (far ? 'f' : ''), 36, 40, p => {
    const R = (k, x, y, a = 1, b = 1) => { p.c.fillStyle = k; p.c.fillRect(Math.round(x), Math.round(y), a, b); }, ln = (k, ax, ay, bx, by, t) => { const m = Math.max(1, Math.round(Math.max(Math.abs(bx - ax), Math.abs(by - ay)))); for (let j = 0; j <= m; j++) R(k, ax + (bx - ax) * j / m, ay + (by - ay) * j / m, t, t); };
    const a = i * Math.PI / 3 + (far ? Math.PI : 0), px = 17 + 3 * Math.cos(a), py = 17.5 + 2.5 * Math.sin(a), kx = 19 + Math.cos(a), ky = 10 + 1.5 * Math.sin(a), hx = 12, hy = 7;
    for (const [t, k] of [[6, '#140c1c'], [4, sh(far ? 0.6 : 1)]]) { const o = (t - 4) / 2; ln(k, hx - o, hy - o, kx - o, ky - o, t); ln(k, kx - o, ky - o, px - o, py - 4 - o, t); }
    if (!far) { ln(sh(0.72), hx - 1, hy + 2, kx - 1, ky + 2, 1); ln(sh(0.72), kx - 1, ky + 2, px - 1, py - 2, 1); ln(sh(1.25), hx + 2, hy, kx + 2, ky, 1); R(sh(1.25), kx + 2, ky, 2, 3); } R('#140c1c', px - 3, py - 1, 10, 5); R(sh(far ? 0.4 : 0.6), px - 2, py, 8, 3); if (!far) R(sh(1.1), px + 3, py, 3, 1);
  });
  return { cut, dx: w / 2 - (x0 + x1 + 1) / 2, dy: h - cut, key };
}
// a canvas that fills in as soon as the files are here
function later(S, key, w, h, draw) {
  if (S.textures.exists(key)) return key; const t = S.textures.createCanvas(key, w, h), c = t.getContext(); c.fillStyle = '#bc5c90'; c.fillRect(0, 0, w, h); t.refresh();
  loadSprites(S, () => { if (!S.textures.exists(key)) return; const cut = (k, x, y) => { const [a, b, W, H, mx, my] = AT[k]; c.drawImage(src(S), a, b, W, H, Math.round(x - mx), Math.round(y - my), W, H); }; draw(c, cut); t.refresh(); }); return key;
}
export const titleTex = S => later(S, 'bikes_card', 480, 270, c => c.drawImage(S.textures.get('bikes_title').getSourceImage(), 0, 0));
export const pageTex = (S, i) => later(S, 'bikes_page_' + i, 120, 96, (c, cut) => {
  cut('sky', -270, -92); cut('road', i ? -60 : -200, 60);
  if (i) { cut('news', 22, 70); cut('ball', 58, 70); cut('bill', 94, 72); } else { const [s, r, b] = SEAT[0]; cut('green0_0', 60, 76); cut('aunt0', 60 + s[0], 76 + s[1]); cut('brolly', 60 + s[0] + 13, 76 + s[1] - 9); void r; void b; }
});

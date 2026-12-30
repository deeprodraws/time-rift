// The pictures of Last Gaucho Ride. Everything is painted by tools/pixel/gaucho_game_px.py; this file loads it and draws the rope.
import { AT, HAND, HORN, RAIL } from './gaucho-atlas.js';
export { AT, HAND, HORN, RAIL };
const FILES = { gaucho_pics: 'gaucho', gaucho_title: 'gaucho-title', gaucho_leap: 'gaucho-leap' };
export function loadSprites(S, done) {
  const all = () => Object.keys(FILES).every(k => S.textures.exists(k));
  const go = () => {
    const tx = S.textures.get('gaucho_pics'), lp = S.textures.get('gaucho_leap'); if (!tx.has('sky')) for (const k in AT) { const [x, y, w, h] = AT[k]; tx.add(k, 0, x, y, w, h); }
    if (!lp.has('f0')) for (let i = 0; i < 20; i++) lp.add('f' + i, 0, (i % 4) * 480, Math.floor(i / 4) * 270, 480, 270); done();
  };
  if (all()) { go(); return; }
  for (const k in FILES) if (!S.textures.exists(k)) S.load.image(k, `assets/minigames/${FILES[k]}.png`); S.load.once('complete', () => { if (all()) go(); }); S.load.start();
}
// a canvas that fills in as soon as the files are here
function later(S, key, w, h, draw) {
  if (S.textures.exists(key)) return key; const t = S.textures.createCanvas(key, w, h), c = t.getContext(); c.fillStyle = '#6c4464'; c.fillRect(0, 0, w, h); t.refresh();
  loadSprites(S, () => { if (!S.textures.exists(key)) return; draw(c, S.textures.get('gaucho_title').getSourceImage()); t.refresh(); }); return key;
}
export const titleTex = S => later(S, 'gaucho_card', 480, 270, (c, im) => c.drawImage(im, 0, 0));
export const pageTex = (S, i) => later(S, 'gaucho_page_' + i, 120, 96, (c, im) => { const [x, y] = i ? [206, 76] : [60, 32]; c.drawImage(im, x, y, 120, 96, 0, 0, 120, 96); });

// a rope of square pixels, two wide, with a dark edge so it shows on any sky
export function rope(g, pts) {
  const cells = []; let last = '';
  for (let i = 0; i + 1 < pts.length; i++) {
    const [ax, ay] = pts[i], [bx, by] = pts[i + 1], n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay)) / 2));
    for (let j = 0; j <= n; j++) { const x = Math.round((ax + (bx - ax) * j / n) / 2) * 2, y = Math.round((ay + (by - ay) * j / n) / 2) * 2, k = x + ',' + y; if (k !== last) cells.push([x, y]); last = k; }
  }
  g.fillStyle(0x3c2430, 1); for (const [x, y] of cells) { g.fillRect(x - 2, y, 6, 2); g.fillRect(x, y - 2, 2, 6); }
  g.fillStyle(0xf4e2b4, 1); for (const [x, y] of cells) g.fillRect(x, y, 2, 2);
}
export const bow = (a, b, up, n = 14) => { const o = []; for (let i = 0; i <= n; i++) { const t = i / n; o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - up * 4 * t * (1 - t)]); } return o; };
export const ring = (x, y, rx, ry, a = 0, n = 22) => { const o = []; for (let i = 0; i <= n; i++) { const t = a + i / n * Math.PI * 2; o.push([x + Math.cos(t) * rx, y + Math.sin(t) * ry]); } return o; };

// Small painting helpers shared by the five talk scenes of chapters 17 to 22 (bismarck, delhi, sudan, edo, bombay). Not a scene.
import { painter } from '../../../fight/paint.js';
const INK = '#150c18';
// one solid thing with a dark outline around it, painted at (x, y); inside, 0,0 is its own corner; after cut() paint only lands on what is there
export function solid(p, x, y, w, h, paint, line = INK) {
  const o = document.createElement('canvas'); o.width = w + 2; o.height = h + 2; const c = o.getContext('2d'); c.translate(1, 1);
  const q = painter(c); paint(q, () => { c.globalCompositeOperation = 'source-atop'; }); c.globalCompositeOperation = 'source-over'; c.setTransform(1, 0, 0, 1, 0, 0);
  if (line) { const d = c.getImageData(0, 0, w + 2, h + 2).data, on = (a, b) => a >= 0 && b >= 0 && a < w + 2 && b < h + 2 && d[(b * (w + 2) + a) * 4 + 3] > 0; c.fillStyle = line;
    for (let b = 0; b < h + 2; b++) for (let a = 0; a < w + 2; a++) if (!on(a, b) && (on(a - 1, b) || on(a + 1, b) || on(a, b - 1) || on(a, b + 1))) c.fillRect(a, b, 1, 1); }
  p.c.drawImage(o, Math.round(x) - 1, Math.round(y) - 1);
}
// flat bands of color from y0 to y1
export function bands(p, cols, x, w, y0, y1) { const n = cols.length; for (let i = 0; i < n; i++) { const a = Math.round(y0 + (y1 - y0) * i / n), b = Math.round(y0 + (y1 - y0) * (i + 1) / n); p.R(cols[i], x, a, w, b - a); } }
// short flat strokes scattered in a box
export function flecks(p, r, cols, n, x, y, w, h, a = 3, b = 12) { for (let i = 0; i < n; i++) { const l = a + r() * (b - a), fx = x + r() * Math.max(1, w - l); p.R(cols[Math.floor(r() * cols.length)], fx, y + r() * h, l, 1); } }
// paint only inside a box
export function inside(p, x, y, w, h, f) { p.c.save(); p.c.beginPath(); p.c.rect(x, y, w, h); p.c.clip(); f(); p.c.restore(); }
// a flat picture (w by h) laid on a table: corners tl, tr, br, bl on the screen, pixel by pixel
export function laid(p, w, h, [tl, tr, br, bl], paint) {
  const o = document.createElement('canvas'); o.width = w; o.height = h; const c = o.getContext('2d'); paint(painter(c)); const d = c.getImageData(0, 0, w, h).data;
  for (let y = tl[1]; y < bl[1]; y++) { const v = (y - tl[1]) / (bl[1] - tl[1]), a = tl[0] + (bl[0] - tl[0]) * v, b = tr[0] + (br[0] - tr[0]) * v;
    for (let x = Math.round(a); x < b; x++) { const i = (Math.min(h - 1, Math.floor(v * h)) * w + Math.max(0, Math.min(w - 1, Math.floor((x - a) / (b - a) * w)))) * 4; if (d[i + 3]) { p.c.fillStyle = `rgb(${d[i]},${d[i + 1]},${d[i + 2]})`; p.c.fillRect(x, y, 1, 1); } } }
}
// f paints a whole 480x270 view, and only the part inside the shape stays
export function masked(p, pts, f) {
  const mk = () => { const o = document.createElement('canvas'); o.width = 480; o.height = 270; return o; }, a = mk(), b = mk(); f(painter(a.getContext('2d'))); painter(b.getContext('2d')).P('#ffffff', pts);
  const c = a.getContext('2d'); c.globalCompositeOperation = 'destination-in'; c.drawImage(b, 0, 0); p.c.drawImage(a, 0, 0);
}
// at the end: the view outside changes from `shut` to `open`, with a soft flash of the given color
export function reveal(Q, T, col, alpha = 0.4) {
  T.shut.setVisible(false); T.light.setVisible(false); T.sun.setVisible(true); T.open.setVisible(true);
  const f = Q.S.add.rectangle(0, 0, 480, 270, col, alpha).setOrigin(0); Q.view.add(f); Q.tween({ targets: f, alpha: 0, duration: 1100 });
}

// The way through time: clock faces rushing past, turning against each other. It is a layer
// over the game made of a few small pictures that the browser moves by itself, so it keeps
// running smoothly while the game is busy opening the other era behind it.
import { W, H } from '../../config.js';

const SIZE = 340, FACES = 7, LOOP = 1900;
let art = null;

function canvas(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'));
  return c.toDataURL();
}
function paint() {
  if (art) return art;
  const m = SIZE / 2, R = m - 4;
  const face = canvas(SIZE, SIZE, c => {
    c.fillStyle = 'rgba(48,96,200,0.13)'; c.beginPath(); c.arc(m, m, R, 0, 7); c.fill();
    const dot = (a, r, s, col) => { c.fillStyle = col; c.fillRect(Math.round(m + Math.cos(a) * r - s / 2), Math.round(m + Math.sin(a) * r - s / 2), s, s); };
    for (let i = 0; i < 300; i++) dot(i * Math.PI / 150, R, 2, '#6fe6ff');
    for (let i = 0; i < 60; i++) if (i % 5) dot(i * Math.PI / 30, R - 9, 2, '#2a8fd0');
    for (let i = 0; i < 12; i++) for (let k = 0; k < 5; k++) dot(i * Math.PI / 6, R - 8 - k * 4, 4, i % 3 ? '#e8feff' : '#ffd75e');
  });
  const hands = canvas(SIZE, SIZE, c => {
    for (let r = 46; r < R - 34; r += 2) { c.fillStyle = '#e8feff'; c.fillRect(m + r, m - 1, 3, 3); }
    for (let r = 40; r < R - 74; r += 2) { c.fillStyle = '#ffd75e'; c.fillRect(m - 2, m - r, 4, 3); }
  });
  const hero = canvas(34, 30, c => {
    const F = (col, x, y, w, h) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
    F('rgba(111,230,255,0.18)', 5, 3, 24, 24); F('rgba(111,230,255,0.22)', 9, 0, 16, 30);
    F('#6fe6ff', 13, 3, 8, 24); F('#6fe6ff', 10, 10, 14, 10); F('#ffffff', 15, 5, 4, 20); F('#ffffff', 13, 11, 8, 8);
  });
  return art = { face, hands, hero };
}

// Opens hidden. show(ms) and hide(ms) fade it and resolve when done, close() takes it away.
export function openTunnel(S, name) {
  const cv = S.game.canvas, box = cv.getBoundingClientRect(), k = box.width / W, pics = paint();
  const el = (parent, css) => { const e = document.createElement('div'); e.style.cssText = 'position:absolute;' + css; parent.appendChild(e); return e; };
  const root = el(document.fullscreenElement || document.body, `position:fixed;overflow:hidden;pointer-events:none;z-index:4;opacity:0;will-change:opacity;background:#070d24;left:${box.left}px;top:${box.top + 16 * k}px;width:${box.width}px;height:${(H - 31) * k}px`);
  // everything inside is laid out in the game's own pixels
  const page = el(root, `left:0;top:0;width:${W}px;height:${H - 31}px;transform-origin:0 0;transform:scale(${k})`);
  const mid = el(page, `left:${W / 2}px;top:${H / 2 - 26}px;width:0;height:0;transform:scaleY(0.66)`);
  const pic = (parent, url) => el(parent, `left:${-SIZE / 2}px;top:${-SIZE / 2}px;width:${SIZE}px;height:${SIZE}px;background:url(${url});image-rendering:pixelated;will-change:transform`);
  const steps = Array.from({ length: 13 }, (_, i) => i / 12);
  for (let i = 0; i < FACES; i++) {
    const ring = el(mid, 'width:0;height:0;will-change:transform,opacity'), way = i % 2 ? 1 : -1;
    ring.animate(steps.map(d => ({ transform: `scale(${0.03 + d * d * 1.95})`, opacity: Math.min(1, d * 4) })), { duration: LOOP, iterations: Infinity, delay: -LOOP * i / FACES });
    const spin = (e, ms, from) => e.animate([{ transform: `rotate(${from}deg)` }, { transform: `rotate(${from + 360 * way}deg)` }], { duration: ms, iterations: Infinity });
    spin(pic(ring, pics.face), 9000, i * 40);
    if (i % 2 === 0) spin(pic(ring, pics.hands), 1500 + i * 130, i * 77);
  }
  const hero = el(page, `left:${W / 2 - 17}px;top:${H / 2 - 41}px;width:34px;height:30px;background:url(${pics.hero});image-rendering:pixelated;will-change:transform`);
  hero.animate([{ transform: 'scale(1,0.9)' }, { transform: 'scale(0.9,1.12)' }, { transform: 'scale(1,0.9)' }], { duration: 220, iterations: Infinity });
  const title = el(page, `left:0;width:${W}px;top:${H / 2 + 12}px;text-align:center;font:16px VT323,monospace;color:#e8feff;text-shadow:1px 1px 0 #0b1a3a,-1px 1px 0 #0b1a3a,1px -1px 0 #0b1a3a,-1px -1px 0 #0b1a3a`);
  title.textContent = name;

  let shut = false;
  const close = () => { if (shut) return; shut = true; S.events.off('shutdown', close); root.remove(); };
  S.events.once('shutdown', close);
  const fade = (to, ms) => new Promise(done => {
    root.animate([{ opacity: getComputedStyle(root).opacity }, { opacity: to }], { duration: ms, fill: 'forwards' });
    setTimeout(done, ms);          // a timer, so it also ends if the layer was taken away meanwhile
  });
  return { show: ms => fade(1, ms), hide: ms => fade(0, ms), close };
}

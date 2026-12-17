// Cutting between pictures inside one shot of chapter 30: each scene has its own
// layers, only the scene on screen is drawn, and a cut repaints at once.

import { rect, poly, oval, stroke, mix, SKIP } from '../core/anime.js';
import { W, H } from './kit.js';

export const clamp = k => k < 0 ? 0 : k > 1 ? 1 : k;
export const glide = k => { k = clamp(k); return k * k * (3 - 2 * k); };
export const span = (t, a, b) => clamp((t - a) / (b - a));

// A later scene's picture can be given as a function: it is then painted a little
// after the shot has begun, one at a time, so the shot starts without a long stop.
export function reel(A) {
  const all = [], waiting = []; let on = 0, clock = 0;
  const load = q => { q[1].setTexture(q[2]()); };
  const keep = (n, o) => { all.push([n, o]); o.setVisible(n === 0); return o; };
  const R = {
    since: 0, get on() { return on; },
    get now() { return clock; },
    set now(t) { if (waiting.length && t > 900 && Math.floor(t / 83) !== Math.floor(clock / 83)) load(waiting.shift()); clock = t; },
    img: (n, key, x = 0, y = 0) => {
      if (typeof key !== 'function') return keep(n, A.image(key, x, y));
      const o = keep(n, A.image('__DEFAULT', x, y)); waiting.push([n, o, key]); return o;
    },
    live: (n, paint) => keep(n, A.live((c, f) => on === n ? paint(c, f, R.now - R.since) : SKIP)),
    cut(n, t) { if (n === on) return false; on = n; R.since = clock = t; for (let i = waiting.length - 1; i >= 0; i--) if (waiting[i][0] === n) load(waiting.splice(i, 1)[0]); all.forEach(([k, o]) => o.setVisible(k === n)); A.frame = -1; A.beat(t); return true; }
  };
  return R;
}

// The camera: z is 1 or more, fx fy the point it closes in on, sx sy a shake in pixels.
export const look = (A, z, fx = W / 2, fy = H / 2, sx = 0, sy = 0) => A.layer.setScale(z).setPosition((1 - z) * fx + Math.round(sx), (1 - z) * fy + Math.round(sy));

// Beams of light fanning out of (x, y).
export function rays(c, f, x, y, n, long, col, a, from = 0, to = Math.PI * 2) {
  for (let i = 0; i < n; i++) {
    const q = from + (to - from) * (i + 0.5) / n + Math.sin(f / 9 + i * 2.1) * 0.05, w = (to - from) / n * (0.2 + 0.16 * Math.sin(f / 5 + i * 1.7));
    c.globalAlpha = a * (0.6 + 0.4 * Math.sin(f / 4 + i * 2.6)); poly(c, col, [[x, y], [x + Math.cos(q - w) * long, y + Math.sin(q - w) * long], [x + Math.cos(q + w) * long, y + Math.sin(q + w) * long]]);
  }
  c.globalAlpha = 1;
}
export function bloom(c, x, y, rx, ry, col, a, n = 6) { for (let i = n; i > 0; i--) { c.globalAlpha = a; oval(c, col, x, y, rx * i / n, ry * i / n); } c.globalAlpha = 1; }

// Somebody 20 to 45 pixels tall in modern clothes. up: arms in the air. s 1 is about 27 high.
const COATS = ['#4c70a4', '#a83848', '#4c7c58', '#c89838', '#7c5090', '#586074', '#b86838', '#3c8c94'], HAIRS = ['#4a2c1c', '#d8a048', '#1c1620', '#8c4828', '#b8b0b8'], SKINS = ['#e8b890', '#c8906c', '#f0c8a4', '#8c5a3c'];
export function little(c, x, y, s, f, i, o = {}) {
  const st = o.still ? 0 : Math.sin(f * 0.9 + i * 2.1), hop = o.up ? Math.abs(Math.sin(f / 2.4 + i * 1.7)) * 2.4 * s : Math.abs(st) * s * 0.7, Y = v => y - v * s - hop, X = v => x + v * s, d = o.dark ?? 0, t = col => d ? mix(col, o.night ?? '#0c1030', d) : col;
  const coat = t(COATS[(i * 5 + 3) % 8]), hair = t(HAIRS[(i * 3) % 5]), skin = t(SKINS[(i * 7) % 4]), pant = t(['#2c3448', '#3c3038', '#4c4c5c'][i % 3]), ink = '#140c1c';
  const leg = (a, b) => { stroke(c, ink, [[X(a), Y(10)], [X(a + b), y - (o.up ? hop : 0)]], 3.4 * s + 1); stroke(c, pant, [[X(a), Y(10)], [X(a + b), y - 1 - (o.up ? hop : 0)]], Math.max(1, 3.2 * s - 1)); };
  leg(-2, -1 - st * 2); leg(2, 1 + st * 2);
  const arm = k => {
    const e = o.up ? [k * 8, 22 + (i + k) % 3] : [k * 6.4, 13], h = o.up ? [k * (6 + Math.sin(f / 2 + i + k) * 1.6), 31] : [k * 6 + st * k, 8.5], p = [[X(k * 4.4), Y(18.5)], [X(e[0]), Y(e[1])], [X(h[0]), Y(h[1])]];
    stroke(c, ink, p, 3 * s + 1); stroke(c, coat, p, Math.max(1, 2.6 * s)); oval(c, skin, X(h[0]), Y(h[1]), 1.6 * s, 1.6 * s);
  };
  arm(-1); arm(1);
  const body = k => [[X(-5 - k), Y(8 - k)], [X(-5.4 - k), Y(18)], [X(-3), Y(21 + k)], [X(3), Y(21 + k)], [X(5.4 + k), Y(18)], [X(5 + k), Y(8 - k)]];
  poly(c, ink, body(1 / s)); poly(c, coat, body(0)); poly(c, mix(coat, '#100c28', 0.35), [[X(-5), Y(8)], [X(-5.4), Y(18)], [X(-3), Y(21)], [X(-1.5), Y(20)], [X(-2), Y(8)]]);
  if (i % 3 === 0) stroke(c, t('#d8404c'), [[X(-3.4), Y(20)], [X(3.4), Y(20)]], 2.2 * s);
  oval(c, ink, X(0), Y(25), 4 * s + 1, 4.4 * s + 1); oval(c, skin, X(0), Y(24.6), 3.7 * s, 4 * s);
  if (o.back) oval(c, hair, X(0), Y(25.2), 3.8 * s, 4 * s);
  else {
    oval(c, hair, X(0), Y(27.4), 4 * s, 2.3 * s);
    if (i % 4 === 1) { rect(c, hair, X(-4), Y(27), 1.6 * s, 6 * s); rect(c, hair, X(2.6), Y(27), 1.6 * s, 6 * s); }
    if (s > 0.9) { rect(c, '#1c1018', X(-1.8), Y(25), 1, 1.5); rect(c, '#1c1018', X(1.2), Y(25), 1, 1.5); }
  }
  if (i % 4 === 2) { oval(c, t('#c83c48'), X(0), Y(28), 4.1 * s, 2.5 * s); rect(c, t('#f0d090'), X(-4), Y(27.2), 8 * s, Math.max(1, s)); }
  if (o.rim) { c.globalAlpha = 0.8; const k = o.side ?? 1; rect(c, o.rim, X(k > 0 ? 4.6 : -5.4), Y(18), 1, 9 * s); rect(c, o.rim, X(k > 0 ? 3.2 : -4), Y(27), 1, 4 * s); c.globalAlpha = 1; }
}

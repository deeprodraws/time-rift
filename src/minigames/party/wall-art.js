// Wall Breakers (chapter 30): Berlin on a cold November night in 1989, in front of the Wall.
//
// The street is three screens long. From far to near: the sky (three times of night), the lit city, the
// open strip behind the Wall, the Wall itself slab by slab (each slab is a picture, because it can fall),
// and the pavement on our side. Every painting on the Wall is made up here.
import { canvasTex, painter, sh, mixc, rng, LINE } from '../../fight/paint.js';

export const PART = 480, LONG = PART * 3;                                  // one stretch of the Wall, and the whole street
export const TOP = 84, FOOT = 168;                                         // the top of the Wall, and where it stands on the ground
export const SW = 98, GAP = 22, SH = FOOT - TOP;                           // a slab with an answer, a plain narrow one between two, and how tall
export const CX = [60, 180, 300, 420];                                     // the middle of each answer slab in its stretch
const O = LINE, H2 = 270 - FOOT;
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; return { c, g, p: painter(g) }; };
const line = (p, col, x0, y0, x1, y1, w = 1) => { const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); for (let i = 0; i <= n; i++) p.R(col, x0 + (x1 - x0) * i / n - (w - 1) / 2, y0 + (y1 - y0) * i / n - (w - 1) / 2, w, w); };
const glow = (p, col, x, y, rx, ry, a = 0.1, n = 6) => { for (let k = n; k; k--) p.E(col, x, y, rx * k / n, ry * k / n, a); };

// ---------- the sky ----------
const SKY = [['#070b2a', '#111a4c', '#24336e', '#6a5478'], ['#0c1236', '#1e2560', '#4a4486', '#a0688a'], ['#3c4a94', '#9a6cae', '#f08ea0', '#ffc89a']];
export function skyTex(S, i) {
  return canvasTex(S, 'wl_sky' + i, 480, 172, p => {
    const C = SKY[i], r = rng(7), { R, A, E } = p;
    for (let y = 0; y < 172; y++) { const q = Math.min(2.99, y / 120 * 3), k = Math.floor(q); R(mixc(C[k], C[k + 1], Math.round((q - k) * 6) / 6), 0, y, 480, 1); }
    if (i < 2) { for (let k = 0; k < 90; k++) A('#ffffff', (0.35 + r() * 0.6) * (i ? 0.6 : 1), r() * 480, r() * 78, 1, 1); if (!i) { glow(p, '#a8b8ff', 432, 62, 26, 26, 0.05); E('#f4f0ff', 432, 62, 7, 7); E('#d4d0ec', 434, 64, 2, 1.6); E('#d4d0ec', 429, 60, 1.6, 1.2); } }
    for (let k = 0; k < 9; k++) { const x = r() * 480, y = 46 + r() * 52, w = 30 + r() * 50, c = mixc(C[2], i === 2 ? '#fff0d0' : C[3], 0.5); E(c, x, y, w, 2.4, 0.5); E(mixc(c, '#ffffff', 0.2), x + 8, y - 1, w * 0.6, 1.2, 0.5); }
  });
}

// ---------- the city beyond: moves half as fast as the Wall ----------
export const FARW = 960;
export function farTex(S) {
  return canvasTex(S, 'wl_far', FARW, 140, p => {                          // its foot is at y 170 on the screen, so y 30 is its top
    const { R, E, P, A } = p, r = rng(21), base = 118;
    // houses far away, and the thin television tower that everybody in Berlin could see
    for (let x = -6; x < FARW; x += 17 + r() * 16) { const h = 40 + r() * 28, w = 18 + r() * 14; R('#1c2756', x, base - h, w, h); if (r() < 0.4) R('#1c2756', x + w * 0.6, base - h - 5, 3, 6); for (let k = 0; k < 7; k++) if (r() < 0.45) R('#c89a68', x + 3 + r() * (w - 5), base - h + 4 + r() * 24, 1, 2); }
    R('#26326a', 311, 34, 5, 90); R('#3a4888', 314, 34, 1, 90); E('#26326a', 313.5, 36, 9, 8); E('#5a68a8', 315, 34, 5, 4); R('#ffd070', 306, 37, 15, 1); R('#26326a', 313, 8, 2, 22); R('#ff5a50', 313, 7, 2, 2);
    // the nearer row: old houses of the East and plain new blocks
    let x = 0; while (x < 700) {
      const old = r() < 0.55, w = 34 + Math.floor(r() * 22), h = 56 + Math.floor(r() * 24), y = base - h, c = old ? ['#4a3a62', '#3c3a6a', '#54405c'][Math.floor(r() * 3)] : ['#36426e', '#3e4a74'][Math.floor(r() * 2)];
      if (x > 280 && x < 326) { x += 46; continue; }                       // leave the tower free
      R(O, x - 1, y - 1, w + 2, h + 1); R(c, x, y, w, h); R(sh(c, 0.7), x + w - 2, y, 2, h); R(sh(c, -0.7), x, y, 4, h);
      if (old) { P(O, [[x - 2, y], [x + 5, y - 11], [x + w - 5, y - 11], [x + w + 2, y]]); P('#2c2448', [[x, y], [x + 6, y - 10], [x + w - 6, y - 10], [x + w, y]]); R('#5a4a80', x + 6, y - 10, w - 12, 1); R(O, x + 8, y - 16, 5, 7); R('#4a3a5a', x + 9, y - 15, 3, 6); for (const q of [0.35, 0.68]) { R(O, x + w * q, y - 8, 6, 7); R('#ffd890', x + w * q + 1, y - 7, 4, 5); } }
      else { R(sh(c, 1), x, y, w, 1); R(O, x + w * 0.5, y - 9, 1, 9); R(O, x + w * 0.5 - 4, y - 8, 9, 1); R(O, x + w * 0.5 - 3, y - 5, 7, 1); }
      for (let a = x + 5; a < x + w - 5; a += old ? 9 : 7) for (let b = y + 5; b < base - 6; b += old ? 13 : 9) { const lit = r() < 0.5, g = lit ? ['#ffd890', '#ffb868', '#fff0c0'][Math.floor(r() * 3)] : '#20284c'; R(sh(c, old ? 0.9 : 0.4), a - 1, b - 1, 6, old ? 9 : 6); R(g, a, b, 4, old ? 7 : 4); if (old) R(sh(c, 0.4), a + 2, b, 1, 7); if (lit && r() < 0.2) R('#5a3040', a + 1, b + 3, 2, 4); }
      x += w + (r() < 0.25 ? 9 : 1);
    }
    gate(p, 720, base - 10);
  });
}
// The Brandenburg Gate, lit from below: six pairs of columns and the four horses on top.
function gate(p, cx, y) {
  const { R, P, E, A } = p, s = '#ffdc9c', m = '#d89a68', d = '#7a4c5c', w = 62; glow(p, '#ffc070', cx, y - 26, 120, 60, 0.07, 8);
  for (const q of [-1, 1]) { const a = cx + q * 80; R(O, a - 13, y - 38, 26, 38); R(m, a - 12, y - 37, 24, 37); P(O, [[a - 16, y - 37], [a, y - 47], [a + 16, y - 37]]); P(s, [[a - 13, y - 38], [a, y - 45], [a + 13, y - 38]]); for (let k = 0; k < 4; k++) { R(s, a - 11 + k * 6, y - 34, 3, 34); R(d, a - 8 + k * 6, y - 34, 3, 34); } }
  R(O, cx - w - 1, y - 58, w * 2 + 2, 58); R(d, cx - w, y - 48, w * 2, 48);
  for (let k = 0; k < 6; k++) { const a = cx - w + 1 + k * 23.2; R('#4a3050', a - 1, y - 48, 9, 48); R(m, a, y - 48, 7, 48); R(s, a + 1, y - 48, 4, 48); R('#fff2c8', a + 2, y - 30, 2, 28); R(m, a - 1, y - 49, 9, 2); R(s, a - 1, y - 3, 9, 3); }
  for (let k = 0; k < 5; k++) { const a = cx - w + 9 + k * 23.2, q = k === 2 ? 17 : 15; R('#3a4480', a, y - 40, q, 34); A('#ffb060', 0.4, a, y - 14, q, 14); }
  R(m, cx - w - 1, y - 57, w * 2 + 2, 9); R(s, cx - w - 1, y - 57, w * 2 + 2, 2); for (let k = 0; k < 14; k++) R(d, cx - w + 3 + k * 9, y - 54, 3, 4); R(m, cx - w + 8, y - 65, w * 2 - 16, 8); R(s, cx - w + 8, y - 66, w * 2 - 16, 2); R(d, cx - 24, y - 62, 48, 4); R(s, cx - 13, y - 70, 26, 5); R(m, cx - 13, y - 67, 26, 2);
  const g = '#4a9a80', h = '#a8e0b8'; for (let k = 0; k < 4; k++) { const a = cx - 13 + k * 6; R(g, a, y - 76, 5, 4); R(g, a + (k < 2 ? -1 : 4), y - 79, 2, 5); R(h, a, y - 76, 4, 1); R(g, a, y - 73, 1, 3); R(g, a + 3, y - 73, 1, 3); } R(g, cx - 1, y - 86, 3, 11); E(h, cx + 0.5, y - 87, 1.6, 1.8); R(h, cx + 3, y - 90, 1, 15); R(h, cx + 1, y - 90, 5, 1); P(g, [[cx - 6, y - 85], [cx, y - 82], [cx, y - 78]]);
}

// ---------- the strip behind the Wall: sand, lamps, a second low wall, people who come ----------
export function backTex(S) {
  return canvasTex(S, 'wl_back', LONG, 66, p => {                          // y 104 to 170
    const { R, A, E } = p, r = rng(33);
    R('#6a6488', 0, 14, LONG, 16); R('#a8a0b8', 0, 13, LONG, 2); for (let x = 0; x < LONG; x += 26) R('#4e4a70', x, 15, 1, 15);       // the inner wall, already open in front of the Gate
    p.c.clearRect(960 + 126, 0, 230, 30); for (let y = 23; y < 30; y++) R(mixc('#4a4468', '#7a6a78', (y - 23) / 7), 960 + 126, y, 230, 1); for (const x of [960 + 122, 960 + 354]) { R(O, x, 10, 7, 21); R('#a8a0b8', x + 1, 11, 4, 19); }
    for (let y = 30; y < 66; y++) R(mixc('#7a6a78', '#c8986c', (y - 30) / 36), 0, y, LONG, 1);
    for (let k = 0; k < 900; k++) R(['#e0b480', '#7a6070', '#b08870'][k % 3], r() * LONG, 31 + r() * 35, 2 + r() * 5, 1); for (let x = 0; x < LONG; x += 3) { R('#8a7078', x, 47 + Math.sin(x * 0.05), 3, 1); R('#e8c090', x, 48 + Math.sin(x * 0.05), 3, 1); }
    for (let x = 90; x < LONG; x += 240) { glow(p, '#ffd890', x, 46, 90, 20, 0.07); }
    // the crowd on the other side, small and warm
    for (const [row, gap] of [[27, 11], [33, 13], [40, 17]]) for (let x = 3 + row % 5; x < LONG; x += gap * (0.7 + r() * 0.9)) {
      const y = row + r() * 4, k = row > 30 ? 1 : 0, w = 5 + k, c = ['#b84858', '#4a6aa8', '#d8a050', '#5a8a70', '#8a5a98', '#d8d0dc', '#c87048'][Math.floor(r() * 7)], s = ['#f0c098', '#c88a60', '#8a5a40'][Math.floor(r() * 3)], h = ['#3a2430', '#e0b060', '#7a4a30', '#c84050', '#e8e0f0'][Math.floor(r() * 5)], up = r() < 0.3;
      E('#2a1c38', x + 3, y + 17, 6, 1.6, 0.45); R(O, x - 1, y - 1, w + 2, 18); R('#2c2848', x, y + 9, w, 7); R(O, x + 2, y + 11, 1, 5); R(c, x, y, w, 10); R(sh(c, 0.8), x + w - 1, y, 1, 9); for (const q of [-1, 1]) { const a = q < 0 ? x - 2 : x + w; R(O, a - 1, up ? y - 6 : y, 4, 8); R(sh(c, -0.4), a, up ? y - 5 : y + 1, 2, 6); }
      E(O, x + w / 2, y - 4, 3.7, 4.2); E(h, x + w / 2, y - 4.4, 2.8, 3.2); R(s, x + 1, y - 4, w - 2, 3); if (!up && r() < 0.35) { A('#ffd070', 0.3, x + w - 1, y, 6, 6); R('#fff0a0', x + w + 1, y + 1, 1, 3); }
    }
  });
}
// The watchtower. Nobody stands in it any more; one window is open.
function tower(p) {
  const { R, E, P } = p, c = '#6a6c94'; R(O, 13, 26, 16, 98); R(c, 14, 26, 14, 98); R(sh(c, 0.8), 24, 26, 4, 98); R(sh(c, -0.7), 14, 26, 4, 98); for (let y = 40; y < 124; y += 14) R(sh(c, -0.8), 14, y, 14, 1); for (let y = 34; y < 120; y += 4) { R('#3a3c60', 19, y, 5, 1); }
  R(O, 2, 4, 38, 24); R(sh(c, 0.3), 3, 5, 36, 22); R('#1a2250', 5, 10, 32, 9); for (const x of [5, 13, 21, 29, 36]) R(sh(c, 0.6), x, 9, 1, 11); R('#3a4a80', 6, 11, 6, 2); R('#3a4a80', 22, 11, 6, 2); R(O, 29, 10, 8, 9); R('#2c3868', 30, 11, 6, 7); R(sh(c, 1.1), 2, 4, 38, 2); R(O, 0, 2, 42, 3); R(sh(c, 0.9), 1, 2, 40, 1); R(O, 20, 0, 2, 3); void E; void P;
}

// ---------- the Wall ----------
function concrete(p, w, seed) {                                            // one bare slab with the round pipe on top
  const { R, A } = p, r = rng(seed * 31 + 7), c = '#a6a4b2'; R(O, 0, 4, w, SH - 4); R(c, 1, 5, w - 2, SH - 5); for (let k = 0; k < w * 1.5; k++) R(r() < 0.5 ? '#b4b2be' : '#96949f', 1 + r() * (w - 5), 8 + r() * (SH - 10), 1 + r() * 4, 1); R('#c4c2cc', 1, 5, 1, SH - 6); R('#7c7a8c', w - 2, 5, 1, SH - 6);
  R(O, 0, 0, w, 8); R('#9492a4', 0, 1, w, 6); R('#d8d6de', 0, 1, w, 2); R('#6e6c82', 0, 6, w, 1); A('#2a2048', 0.35, 1, 8, w - 2, 2); for (let k = 0; k < 4; k++) A('#6a6878', 0.4, 4 + r() * (w - 8), 9, 1, 5 + r() * 14);      // rain has run down here
  A('#3a3058', 0.3, 1, SH - 4, w - 2, 4);
}
// Twelve loose wall paintings, one behind each answer. x, y, w, h: the free part of the slab.
const MOTIF = [
  (p, w, r) => { for (let k = 5; k; k--) p.E(['#ffe060', '#ff9a40', '#f04a5a', '#8a3ac0', '#3a4ae0'][k - 1], w / 2, SH, k * 11, k * 11); },                                                               // a rising sun
  (p, w) => { for (let y = 10; y < SH; y += 1) for (let x = 1; x < w - 1; x += 3) { const v = Math.floor((y + Math.sin(x * 0.11) * 6) / 9) % 3; p.R(['#20a0c8', '#f8f0d8', '#2a50b8'][v], x, y, 3, 1); } },     // waves
  (p, w, r) => { p.R('#f03a78', 1, 8, w - 2, SH); for (let k = 0; k < 9; k++) { const x = 8 + (k % 5) * 21, y = k < 5 ? 58 : 74; p.E('#ffd8e8', x - 3 + (k > 4 ? 10 : 0), y, 4, 4); p.E('#ffd8e8', x + 3 + (k > 4 ? 10 : 0), y, 4, 4); p.P('#ffd8e8', [[x - 7 + (k > 4 ? 10 : 0), y + 1], [x + 7 + (k > 4 ? 10 : 0), y + 1], [x + (k > 4 ? 10 : 0), y + 9]]); } },      // hearts
  (p, w) => { p.R('#3ab070', 1, 8, w - 2, SH); for (const [x, y, c] of [[16, 66, '#ffe050'], [48, 72, '#ff7a50'], [82, 64, '#ffffff']]) { for (let k = 0; k < 7; k++) p.E(c, x + Math.cos(k * 0.9) * 8, y + Math.sin(k * 0.9) * 8, 4.6, 4.6); p.E('#8a3a30', x, y, 4, 4); } },     // big flowers
  (p, w) => { const C = ['#f04a4a', '#ff9a3a', '#ffe050', '#4ac070', '#3a90e0', '#8a50d0']; for (let k = 0; k < 6; k++) p.E(C[k], w * 0.5, SH + 8, 62 - k * 7, 58 - k * 7); p.E('#a8d8f0', w * 0.5, SH + 8, 20, 16); },      // a rainbow
  (p, w) => { p.R('#3a3ab8', 1, 8, w - 2, SH); for (const [x, y, s] of [[20, 60, 1], [62, 68, 1.3], [84, 54, 0.8]]) { p.P('#ffffff', [[x - 14 * s, y - 6 * s], [x, y], [x + 14 * s, y - 7 * s], [x + 3 * s, y + 5 * s], [x - 4 * s, y + 5 * s]]); p.E('#ffffff', x + 5 * s, y + 2 * s, 6 * s, 3 * s); p.R('#ffb040', x + 11 * s, y + 2 * s, 2, 1); } },     // white birds
  (p, w, r) => { for (let y = 8; y < SH; y += 10) for (let x = 1; x < w - 1; x += 12) p.R(['#ffd040', '#e83a50', '#2a2a48', '#40b8b0'][Math.floor(r() * 4)], x, y, 12, 10); },                                        // colored squares
  (p, w) => { p.R('#ff8a3a', 1, 8, w - 2, SH); for (const x of [24, 74]) for (const s of [-1, 1]) { p.E('#5a2a98', x + s * 9, 60, 9, 8); p.E('#ffe060', x + s * 9, 60, 5, 4); p.E('#e83a78', x + s * 7, 73, 6.5, 6); } p.R('#2a1a30', 23, 54, 3, 26); p.R('#2a1a30', 73, 54, 3, 26); },     // butterflies
  (p, w) => { p.R('#1c2a68', 1, 8, w - 2, SH); for (let k = 0; k < 13; k++) { const x = 5 + (k * 37) % (w - 10), y = 48 + (k * 23) % 32, c = ['#ffe060', '#ffffff', '#ff90b8'][k % 3]; p.R(c, x - 3, y, 7, 1); p.R(c, x, y - 3, 1, 7); p.R(c, x - 1, y - 1, 3, 3); } },     // stars
  (p, w) => { for (let x = -40; x < w; x += 18) p.P(['#40c8c0', '#f8f0d0', '#f05a78'][((x + 40) / 18) % 3], [[x, 8], [x + 18, 8], [x + 62, SH], [x + 44, SH]]); },                                                     // slanting stripes
  (p, w) => { p.R('#58c0f0', 1, 8, w - 2, SH); for (const [x, c] of [[14, '#f04a5a'], [38, '#ffe050'], [62, '#8a50d0'], [86, '#40b870']]) { p.R('#ffffff', x, 66, 1, 18); p.E(c, x, 57, 8, 10); p.E(sh(c, 1.4), x + 3, 53, 2, 3); } },       // balloons
  (p, w) => { p.R('#c83a9a', 1, 8, w - 2, SH); for (let k = 0; k < 4; k++) { const x = 13 + k * 24; p.E(k === 2 ? '#c83a9a' : '#ffe880', x, 66, 13, 9); p.E('#c83a9a', x, 66, 8, 4.6); if (k === 2) { p.P('#ffe880', [[x - 13, 62], [x - 5, 60], [x - 8, 72], [x - 13, 70]]); p.P('#ffe880', [[x + 13, 62], [x + 6, 56], [x + 8, 66], [x + 13, 70]]); } } },     // a chain that breaks
];
export const EDGE = ['#f0a020', '#2a90d0', '#e0386c', '#2f9a58', '#e8602c', '#5a58d8', '#c83048', '#7a3ab0', '#d8a028', '#20a098', '#3a6ad0', '#b03090'];
function slabArt(p, i) {
  const r = rng(i * 17 + 3), { R, A } = p, c = p.c; concrete(p, SW, i + 1); c.save(); c.beginPath(); c.rect(1, 9, SW - 2, SH - 13); c.clip(); c.globalAlpha = 0.93; const m = canvas(SW, SH); MOTIF[i](m.p, SW, r);
  c.drawImage(m.c, 0, 0); c.globalAlpha = 1; for (let k = 0; k < 46; k++) R('#a6a4b2', r() * SW, 48 + r() * 34, 1 + r() * 3, 1); for (let k = 0; k < 6; k++) A('#ffffff', 0.25, 3 + r() * 90, 46, 1, 6 + r() * 20);      // the gray shows through, and paint has run
  c.restore();
  // the light patch where the answer is painted, with a brushed edge in the color of this slab
  for (let y = 6; y < 47; y++) { const a = 1 + Math.floor(r() * 3), b = 1 + Math.floor(r() * 3); R(EDGE[i], a, y, SW - a - b, 1); } for (let y = 9; y < 44; y++) { const a = 4 + Math.floor(r() * 2), b = 4 + Math.floor(r() * 2); R('#fff6e2', a, y, SW - a - b, 1); } for (let k = 0; k < 14; k++) R('#f4e4c4', 38 + r() * 50, 11 + r() * 30, 4 + r() * 8, 1);
}
function plainArt(p, i) { const { R } = p, r = rng(i + 60); concrete(p, GAP, i + 40); for (let k = 0; k < 5; k++) { const c = EDGE[Math.floor(r() * 12)], x = 3 + r() * 12, y = 16 + r() * 54; if (k % 2) { R(c, x, y, 2, 9); R(c, x, y, 6, 2); } else { p.E(c, x + 3, y, 4, 4); p.E('#a6a4b2', x + 3, y, 2, 2); } } }

// ---------- what a hammer does ----------
export const HIT = 60;                                                     // how high above the foot of a slab the middle of the cracks lies: from the top of the picture
function crackArt(p, level, from) {                                        // rays from the middle, longer with every blow. from: where a hole is already
  const cx = SW / 2, cy = 26, n = 10, L = [12, 26, 46][level - 1], C = p.c;
  for (const pass of [0, 1, 2]) for (let i = 0; i < n; i++) {
    const r = rng(i * 13 + 5), dir = i / n * 6.283 + r() * 0.4; let a = dir, x = cx + Math.cos(a) * from, y = cy + Math.sin(a) * from * 0.8; const len = L * (0.6 + r() * 0.55);
    for (let k = 0; k < len; k++) {
      if (k % 5 === 4) a = dir + (r() - 0.5) * 1.5; x += Math.cos(a); y += Math.sin(a) * 0.7; if (y > 47 || y < 2 || x < 3 || x > SW - 4) break; const w = k < len * 0.4 ? 2 : 1;
      if (pass === 0) { C.globalAlpha = 0.45; p.R('#ffffff', x + w, y + w, 1, 1); C.globalAlpha = 1; } else if (pass === 1) { p.R(O, x, y, w, w); if (k % 9 === 7) for (let j = 1; j < 5 + r() * 4; j++) p.R(O, x + Math.cos(a + 1) * j, y + Math.sin(a + 1) * j * 0.7, 1, 1); } else if (level === 3 && k < len * 0.55) p.R(k < len * 0.3 ? '#fff0b0' : '#ffb850', x, y, 1, 1);
    }
  }
  if (!from) { const q = [3, 6, 9][level - 1], r = rng(4), star = m => Array.from({ length: 11 }, (_, k) => { const a = k / 11 * 6.283, d = q * m * (0.72 + r() * 0.5); return [cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.85]; }); p.P(O, star(1.35)); p.P('#d0ccd8', star(1.1)); p.P('#5a5470', star(0.85)); if (level === 3) { p.P('#ffb850', star(0.62)); p.P('#fff4c0', star(0.35)); } }
}
function holeArt(p, big) {                                                 // light, and people waiting on the other side
  const { R, E, P } = p, w = big ? 62 : 40, cx = 33, r = rng(big ? 5 : 3), H = 44, left = [], right = []; for (let y = H; y >= 0; y -= 4) { const t = y / H, q = w / 2 * Math.sqrt(1 - Math.max(0, 0.42 - t) ** 2 * 5) * (y < 4 ? 0.72 : 1); left.push([cx - q + r() * 5 - 2, y]); right.unshift([cx + q + r() * 5 - 2, y]); }
  const at = k => [...left, ...right].map(([x, y]) => [cx + (x - cx) * k, y <= 4 ? y + (1 - k) * 22 : y]); P(O, at(1)); P('#c8c4d0', at(0.95)); P('#6a6480', at(0.88)); P('#ffcf80', at(0.8)); const c = p.c; c.save(); c.globalCompositeOperation = 'source-atop'; void c;
  c.restore(); const h = big ? 23 : 14; for (let y = 8; y < 40; y++) R(mixc('#fff2c4', '#f0a868', y / 40), cx - h, y, h * 2, 1);
  for (const [x, col, y] of big ? [[-17, '#8a4a68', 17], [-3, '#4a5a90', 14], [12, '#a8583c', 18]] : [[-7, '#8a4a68', 17], [6, '#4a5a90', 15]]) { E(sh(col, -0.5), cx + x, y, 3.6, 4); R(sh(col, 0.2), cx + x - 5, y + 4, 10, 30 - y + 10); }
  R('#e8b880', cx - h, 39, h * 2, 5); for (const [x, y, a] of [[-w / 2 + 2, 10, 7], [w / 2 - 3, 16, -6], [-w / 2 + 3, 26, 5]]) { line(p, O, cx + x, y, cx + x + a, y + 3, 2); line(p, '#b06a48', cx + x, y, cx + x + a, y + 3); }      // bent iron rods
}
function patchArt(p) { const { E, R } = p, r = rng(8); for (let k = 0; k < 9; k++) { const x = 32 + Math.cos(k) * 17 * r(), y = 17 + Math.sin(k * 1.7) * 10 * r(); E('#6e6c80', x + 1, y + 1, 11, 6.4); E('#8c8a9c', x, y, 10, 5.4); } for (let k = 0; k < 22; k++) R('#a2a0b0', 14 + r() * 34, 9 + r() * 16, 3 + r() * 6, 1); }

// ---------- our side of the Wall ----------
export function groundTex(S) {
  return canvasTex(S, 'wl_ground', LONG, H2, p => {
    const { R, A, E } = p, r = rng(12), C = ['#4a4e78', '#535884', '#434670', '#5a5c88', '#4c4a74']; R('#2c2c54', 0, 0, LONG, H2);
    for (let x = 0; x < LONG; x += 2) { const h = 5 + r() * 5; R(['#3a5a5a', '#2e4a54', '#4a6a5c'][Math.floor(r() * 3)], x, 0, 2, h); if (r() < 0.2) R('#c8d8e8', x, h - 1, 1, 1); }      // frozen grass along the foot
    let y = 10, k = 0; while (y < H2) { const t = y / H2, h = 4 + Math.round(t * 5), w = 13 + t * 15; for (let x = -w + (k % 2) * w / 2; x < LONG; x += w) { const c = C[Math.floor(r() * 5)], j = r() * 2; R(c, x + j, y, w - 1, h - 1); R(sh(c, 0.55), x + j + 1, y, w - 3, 1); if (r() < 0.13) R('#a8b8e0', x + j + 2 + r() * 6, y, 2 + r() * 4, 1); if (r() < 0.1) R(sh(c, -0.6), x + j + 3, y + 2, 5, 1); } y += h; k++; }
    A('#0c0a28', 0.45, 0, 0, LONG, 4); A('#0c0a28', 0.25, 0, 4, LONG, 5);
    for (let q = 0; q < 6; q++) { const x = q * 240 + 120; glow(p, '#ffb060', x, 44, 104, 34, 0.05, 7); }
    for (let q = 0; q < 9; q++) { const x = 60 + q * 163, b = 40 + (q * 29) % 44; E('#1c2048', x, b, 20, 4); E('#38407a', x, b, 18, 3); R('#e8b070', x - 6, b - 1, 12, 1); R('#ffe0a0', x - 2, b, 7, 1); }      // puddles
    // old tram rails, and two parked cars from the East
    for (const y of [67, 77]) { R('#24264a', 0, y, LONG, 3); R('#8a94c0', 0, y, LONG, 1); for (let x = 0; x < LONG; x += 60) { const d = Math.abs(((x + 120) % 240) - 120); if (d > 60) R('#ffd8a0', x, y, 60, 1); } }
    for (const x of [PART - 32, PART * 2 - 32]) { p.c.save(); p.c.translate(x, 56); car(p); p.c.restore(); }
    for (let q = 0; q < 70; q++) { const x = r() * LONG, b = 8 + r() * 14; R(O, x, b, 4, 3); R(['#a6a4b2', '#c8c4d0', '#e8a050'][q % 3], x, b, 3, 2); }      // chips of the Wall
    // flowers and candles that people have put down
    for (let q = 0; q < 13; q++) { const x = 118 + q * 120 + (q % 2 ? -9 : 9); for (let n = 0; n < 3; n++) { const a = x + n * 6 - 6; if ((q + n) % 3 === 0) { line(p, '#4a8a58', a, 9, a + 3, 4); E(['#ff6a80', '#ffe070', '#ffffff'][n], a + 3, 3, 2, 2); E('#ff9ab0', a + 1, 5, 1.6, 1.6); } else { glow(p, '#ffc060', a, 5, 7, 6, 0.09, 4); R('#f8f0e0', a, 6, 2, 4); R('#ffe070', a, 3, 1, 3); } } }
  });
}
function car(p) {                                                          // a small car from the East, a shape of our own
  const { R, P, E } = p, c = '#8ec4c0'; E('#120a28', 32, 31, 32, 3, 0.45); P(O, [[1, 28], [1, 16], [6, 13], [16, 12], [23, 2], [47, 2], [55, 12], [62, 15], [63, 28]]); P(c, [[2, 27], [2, 17], [7, 14], [17, 13], [24, 3], [46, 3], [54, 13], [61, 16], [62, 27]]); P('#e8f0e8', [[24, 3], [46, 3], [48, 6], [22, 6]]); P('#28366a', [[20, 12], [25, 6], [35, 6], [35, 12]]); P('#28366a', [[38, 6], [45, 6], [51, 12], [38, 12]]); P('#7a90c8', [[23, 9], [25, 7], [30, 7], [27, 11]]);
  R(sh(c, 0.9), 3, 16, 57, 1); R(sh(c, -0.9), 2, 23, 60, 4); R('#e8e8f0', 1, 25, 6, 2); R('#e8e8f0', 57, 25, 6, 2); R(sh(c, -0.7), 36, 13, 1, 11); R(O, 39, 16, 4, 1); E('#ffe8a0', 60, 18, 2, 2.6); R('#e84a4a', 2, 17, 2, 4); for (const x of [14, 50]) { E(O, x, 27, 6, 6); E('#9a98ac', x, 27, 2.8, 2.8); R('#e8e8f0', x - 1, 26, 2, 1); }
}

// ---------- people in winter coats ----------
export const FOLK = [
  { skin: '#f0c098', hair: '#6a4028', coat: '#c84858', low: '#3a4070', scarf: '#ffe070', hat: '#ffe070' },
  { skin: '#e0a880', hair: '#c8c4d0', coat: '#4a6a58', low: '#3a3450', scarf: '#d8d0e0', cap: '#3a4a48', old: 1 },
  { skin: '#8a5a40', hair: '#241a24', coat: '#e0a040', low: '#404a80', scarf: '#c83a4a' },
  { skin: '#f0c8a4', hair: '#e0b050', coat: '#4a70b8', low: '#6a4a70', scarf: '#ffffff', long: 1, skirt: 1 },
  { skin: '#e8b48c', hair: '#3a2430', coat: '#7a5aa8', low: '#32406a', scarf: '#58c0a0', hat: '#58c0a0' },
  { skin: '#f0c098', hair: '#d8d4dc', coat: '#a86a88', low: '#5a4868', scarf: '#f4e8d0', skirt: 1, bun: 1 },
  { skin: '#c88a60', hair: '#2a1c20', coat: '#d8d0c8', low: '#4a5078', scarf: '#e8603c', long: 1 },
  { skin: '#f0c8a4', hair: '#a86030', coat: '#38a098', low: '#4a3a60', scarf: '#ffb040', hat: '#e84860', kid: 1 },
];
export const PW = 30, PH = 44;
function person(p, o, st) {                                                // from the front. st: 0 stands, 1 and 2 two steps, 3 both arms up
  const { R, E, P } = p, x = 15, y = 42, leg = o.kid ? 7 : 11, body = o.kid ? 9 : 13, w = o.kid ? 4 : 5, shy = y - leg - body, hip = y - leg, hy = shy - 3.6, hi = sh(o.coat, 0.8), lo = sh(o.coat, -0.9), step = st === 1 ? 1 : st === 2 ? -1 : 0, boot = '#3a2638';
  for (const s of [-1, 1]) { const up = step === s ? 2 : 0, fx = x + s * 3 - 2; R(O, fx - 1, hip, 6, leg - up + 1); R(o.skirt ? '#5a4460' : s < 0 ? sh(o.low, -0.5) : o.low, fx, hip, 4, leg - up - 3); R(boot, fx, y - up - 4, 4, 3); R('#6a4a58', fx, y - up - 4, 4, 1); } if (o.skirt) { P(O, [[x - 6, hip], [x + 6, hip], [x + 8, y - 4], [x - 8, y - 4]]); P(o.low, [[x - 5, hip], [x + 5, hip], [x + 7, y - 5], [x - 7, y - 5]]); }
  const arm = s => { const ax = x + s * w, h = st === 3 ? [ax + s * 4, shy - 8] : [ax + s * 2, shy + body - 3]; line(p, O, ax, shy + 3, ...h, 6); line(p, s < 0 ? lo : hi, ax, shy + 3, ax + (h[0] - ax) * 0.75, shy + 3 + (h[1] - shy - 3) * 0.75, 4); E(o.scarf, h[0] + 0.5, h[1] + 0.5, 2.1, 2.1); };      // mittens
  P(O, [[x - w, shy - 1], [x + w, shy - 1], [x + w + 2, shy + 3], [x + w + 3, hip + 3], [x - w - 3, hip + 3], [x - w - 2, shy + 3]]); P(o.coat, [[x - w, shy], [x + w, shy], [x + w + 1, shy + 3], [x + w + 2, hip + 2], [x - w - 2, hip + 2], [x - w - 1, shy + 3]]); P(lo, [[x - w - 1, shy + 3], [x - w + 1, shy + 2], [x - w + 1, hip + 2], [x - w - 2, hip + 2]]); R(hi, x + w - 1, shy + 2, 2, body - 1); R(lo, x, shy + 4, 1, body - 3); for (let k = 5; k < body; k += 3) R('#ffe8b0', x + 2, shy + k, 1, 1);
  if (o.long) for (const a of [x - 7, x + 3]) { R(O, a, hy, 5, shy - hy + 6); R(o.hair, a + 1, hy, 3, shy - hy + 5); } arm(-1); arm(1); R(O, x - 5, shy - 2, 11, 5); R(o.scarf, x - 4, shy - 1, 9, 3); R(sh(o.scarf, -0.8), x - 4, shy + 1, 9, 1); R(O, x - 4, shy + 2, 4, 6); R(o.scarf, x - 3, shy + 2, 2, 5);
  E(O, x + 0.5, hy, 5.8, 5.8); E(o.hair, x + 0.5, hy - 0.4, 4.8, 4.8); if (o.bun) { E(O, x + 0.5, hy - 6, 3, 2.8); E(o.hair, x + 0.5, hy - 6, 2, 1.9); } E(o.skin, x + 0.5, hy + 1, 4.2, 3.8); R(o.hair, x - 4, hy - 4, 9, 2); R(O, x - 2, hy, 1, 2); R(O, x + 2, hy, 1, 2); R('#e88a80', x - 3, hy + 2, 1, 1); R('#e88a80', x + 3, hy + 2, 1, 1); R('#8a3c44', x - 1, hy + 3, 3, 1); if (o.old) R(o.hair, x - 2, hy + 2, 5, 1);
  if (o.hat) { E(O, x + 0.5, hy - 3, 6, 4); E(o.hat, x + 0.5, hy - 3, 5, 3); R(O, x - 5, hy - 3, 11, 3); R(sh(o.hat, 0.8), x - 4, hy - 3, 9, 2); E(O, x + 0.5, hy - 7, 2.6, 2.4); E('#ffffff', x + 0.5, hy - 7, 1.7, 1.5); } if (o.cap) { E(O, x + 0.5, hy - 3.4, 6, 3.4); E(o.cap, x + 0.5, hy - 3.6, 5, 2.4); R(O, x - 5, hy - 2, 11, 1); }
}
function sitter(p, o) {                                                    // sits on top of the Wall with dangling legs; the seat is at y 27
  const { R, E } = p, m = canvas(PW, PH); person(m.p, o, 3); p.c.drawImage(m.c, 0, 0, PW, 32, 0, 0, PW, 32); for (const s of [-1, 1]) { const x = 15 + s * 3 - 2; R(O, x - 1, 30, 6, 11); R(s < 0 ? sh(o.low, -0.5) : o.low, x, 30, 4, 7); R('#3a2638', x, 37, 4, 3); } void E;
}

// ---------- the pictures beside the answers: 30 by 34 ----------
const man = (p, x, y, c, s = '#e0a880', h = '#3a2430') => { p.R(O, x - 4, y - 7, 9, 9); p.R(c, x - 3, y - 6, 7, 8); p.E(O, x + 0.5, y - 10, 3.8, 4); p.E(h, x + 0.5, y - 10.4, 2.8, 3); p.E(s, x + 0.5, y - 9.6, 2.6, 2.4); };
const ICON = {
  // workers in helmets under one red banner
  Poland: p => { const { R, E } = p; R('#90b0d8', 0, 0, 30, 34); R('#5a6a90', 0, 14, 5, 20); R('#5a6a90', 24, 8, 4, 26); R(O, 2, 3, 2, 18); R(O, 26, 3, 2, 18); R(O, 2, 3, 26, 9); R('#e03040', 3, 4, 24, 7); for (const x of [6, 11, 16, 21]) R('#ffffff', x, 6, 3, 3); for (const [x, y, c] of [[7, 32, '#4a6ab8'], [23, 32, '#6a5a90'], [15, 33, '#d88a3a']]) { man(p, x, y, c); E(O, x + 0.5, y - 13, 4.8, 3); E('#ffd040', x + 0.5, y - 13, 3.8, 2); R(O, x - 5, y - 12, 11, 1); } },
  // a memorial flame, flowers, and the year
  Hungary: p => { const { R, E, P } = p; R('#584a80', 0, 0, 30, 34); for (let k = 5; k; k--) E('#ffb050', 15, 9, k * 3, k * 3, 0.15); P('#ff8a30', [[10, 14], [12, 6], [15, 1], [19, 7], [20, 14]]); P('#ffe880', [[13, 14], [15, 6], [18, 14]]); R(O, 8, 14, 14, 3); R('#c8a058', 9, 14, 12, 2); R(O, 2, 17, 26, 14); R('#d8d0dc', 3, 18, 24, 12); const D = { 1: ['010', '110', '010', '010', '111'], 9: ['111', '101', '111', '001', '111'], 5: ['111', '100', '111', '001', '111'], 6: ['111', '100', '111', '101', '111'] }; [1, 9, 5, 6].forEach((n, i) => D[n].forEach((q, b) => [...q].forEach((v, a) => v === '1' && R('#3a2a50', 5 + i * 5 + a + (i > 0 ? 1 : 0), 21 + b, 1, 1)))); for (const [x, c] of [[3, '#f04a5a'], [9, '#ffffff'], [15, '#40a060'], [21, '#f04a5a'], [26, '#ffffff']]) { R('#2f7a48', x, 31, 1, 3); E(c, x + 0.5, 31, 2, 2); } },
  // a stage with a curtain, and somebody with a sheet of paper
  Czechoslovakia: p => { const { R, E, P } = p; R('#ffe0a0', 0, 0, 30, 34); P('#fff8dc', [[11, 0], [19, 0], [26, 29], [4, 29]]); for (const s of [0, 1]) for (let k = 0; k < 3; k++) R(k % 2 ? '#e03a50' : '#b02440', s ? 28 - k * 3 : k * 3, 0, 3, 29); R('#b02440', 0, 0, 30, 4); for (let x = 1; x < 30; x += 5) E('#ffd050', x + 1, 4, 2.4, 1.8); R(O, 0, 28, 30, 6); R('#a86a40', 0, 29, 30, 5); R('#d89a60', 0, 29, 30, 1); R(O, 11, 24, 4, 5); R(O, 16, 24, 4, 5); man(p, 15, 24, '#3a4a80', '#e8b48c', '#c89050'); R(O, 18, 15, 8, 9); R('#ffffff', 19, 16, 6, 7); for (const y of [17, 19, 21]) R('#6a6a90', 20, y, 4, 1); },
  // two halves of one shape come together, and the wall between them is gone
  'East Germany': p => { const { R, P, E } = p; R('#a8d8e8', 0, 0, 30, 34); P(O, [[2, 9], [9, 4], [14, 5], [14, 29], [7, 30], [3, 24], [5, 17]]); P('#4a90d8', [[3, 10], [9, 5], [13, 6], [13, 28], [8, 29], [4, 24], [6, 17]]); P(O, [[16, 5], [23, 3], [28, 10], [26, 18], [28, 25], [20, 29], [16, 29]]); P('#f08a50', [[17, 6], [23, 4], [27, 10], [25, 18], [27, 24], [20, 28], [17, 28]]); for (const y of [11, 21]) { P('#ffffff', [[9, y], [13, y - 4], [13, y - 1], [17, y - 1], [17, y - 4], [21, y], [17, y + 4], [17, y + 1], [13, y + 1], [13, y + 4]]); } void E; },
  // an empty balcony with the flag at half height, and a candle: a quiet picture
  Romania: p => { const { R, E, P } = p; R('#4a5078', 0, 0, 30, 34); R('#6a7098', 3, 2, 24, 18); R(O, 11, 4, 8, 14); R('#1c2040', 12, 5, 6, 13); R(O, 2, 17, 26, 5); R('#9aa0c0', 3, 18, 24, 3); for (let x = 4; x < 27; x += 4) R(O, x, 18, 1, 3); P(O, [[4, 2], [12, 6], [8, 9], [4, 13]]); for (const [x, h] of [[7, 5], [15, 8], [23, 4]]) { for (let k = 3; k; k--) E('#ffc060', x, 32 - h, k * 2.2, k * 2.2, 0.2); R('#f8f0e0', x - 1, 33 - h, 3, h + 1); R('#ffe070', x, 29 - h, 1, 4); } },
  // a plan for shops and work, and a big hand-shaped stop sign: a barrier across it, with the year
  Bulgaria: p => { const { R, P } = p; R('#f0c878', 0, 0, 30, 34); R(O, 5, 1, 20, 23); R('#fffaf0', 6, 2, 18, 21); R('#3a8a60', 8, 15, 3, 6); R('#3a8a60', 13, 11, 3, 10); R('#3a8a60', 18, 7, 3, 14); R('#a8a0b8', 8, 4, 8, 1); R('#a8a0b8', 8, 6, 5, 1); R(O, 2, 15, 3, 18); R(O, 26, 15, 3, 18); R(O, 0, 18, 30, 8); for (let k = 0; k < 5; k++) P(k % 2 ? '#ffffff' : '#e03040', [[1 + k * 6, 25], [4 + k * 6, 19], [Math.min(29, 10 + k * 6), 19], [Math.min(29, 7 + k * 6), 25]]); },
  // a heavy portrait frame comes off the wall, and light falls in
  Albania: p => { const { R, P, E } = p; R('#7ab08a', 0, 0, 30, 34); P('#fff0b0', [[18, 0], [30, 0], [30, 16], [8, 34], [0, 34]], 0.65); R('#4a7a60', 4, 1, 14, 17); P(O, [[7, 9], [23, 5], [28, 26], [12, 31]]); P('#c89a40', [[8, 10], [22, 6], [27, 25], [13, 30]]); P('#4a4a68', [[11, 12], [20, 10], [24, 23], [15, 26]]); E('#2c2c44', 16.6, 16, 3, 3.4); P('#2c2c44', [[13, 23], [20, 19.6], [23, 23], [15, 25.6]]); R('#ffffff', 4, 0, 1, 3); line(p, O, 11, 2, 8, 9); line(p, O, 11, 2, 22, 6); },
  // a statue is pulled down with ropes
  Latvia: p => { const { R, P, E } = p; R('#ffc8a0', 0, 0, 30, 34); R('#d87a70', 0, 22, 30, 12); R(O, 9, 22, 14, 11); R('#b8b0c0', 10, 23, 12, 10); R('#e0dce8', 10, 23, 12, 2); P(O, [[12, 21], [18, 23], [27, 9], [20, 4]]); P('#6a7a80', [[13, 20.6], [17.4, 22], [25.6, 9.4], [20.6, 5.6]]); E(O, 25, 4.4, 3.8, 3.8); E('#8a9aa0', 25, 4.4, 2.8, 2.8); line(p, O, 21, 9, 13, 8, 3); line(p, '#6a7a80', 21, 9, 14, 8); line(p, '#fff6d8', 25, 7, 3, 24); man(p, 3, 33, '#4a6ab8'); },
};
export const iconTex = (S, name) => canvasTex(S, 'wl_i_' + name, 32, 36, p => { p.R(O, 0, 0, 32, 36); p.c.save(); p.c.translate(1, 1); p.c.beginPath(); p.c.rect(0, 0, 30, 34); p.c.clip(); (ICON[name] || ICON.Poland)(p); p.c.restore(); });

// ---------- everything that moves ----------
export function wallParts(S) {
  const T = (k, w, h, f) => canvasTex(S, k, w, h, f);
  for (let i = 0; i < 12; i++) T('wl_slab' + i, SW, SH, p => slabArt(p, i)); for (let i = 0; i < 4; i++) T('wl_thin' + i, GAP, SH, p => plainArt(p, i));
  for (const from of [0, 1]) for (const l of [1, 2, 3]) T(`wl_crack${from}_${l}`, SW, 50, p => crackArt(p, l, from * 21)); T('wl_hole1', 66, 44, p => holeArt(p, false)); T('wl_hole2', 66, 44, p => holeArt(p, true)); T('wl_patch', 66, 34, patchArt);
}
export function propTex(S) {
  const T = (k, w, h, f) => canvasTex(S, k, w, h, f);
  FOLK.forEach((o, i) => { for (const st of [0, 1, 2, 3]) T(`wl_man${i}_${st}`, PW, PH, p => person(p, o, st)); }); for (const i of [0, 3, 4, 7]) T('wl_sit' + i, PW, PH, p => sitter(p, FOLK[i]));
  T('wl_tower', 42, 124, tower); T('wl_car', 65, 34, car);
  T('wl_lamp', 22, 126, p => { const { R } = p; R(O, 9, 6, 4, 120); R('#7a7c9c', 10, 6, 2, 120); R(O, 2, 3, 18, 5); R('#9a9cb8', 3, 4, 16, 2); R('#fff4c0', 4, 6, 14, 2); });
  T('wl_halo', 90, 70, p => { for (let k = 9; k; k--) p.E('#ffc878', 45, 35, k * 4.6, k * 3.4, 0.045); });
  T('wl_hammer', 15, 33, p => { const { R } = p; R(O, 6, 8, 4, 25); R('#b87848', 7, 8, 2, 24); R('#e0a870', 8, 8, 1, 24); R('#c83a48', 7, 26, 2, 6); R(O, 0, 0, 15, 10); R('#8a90a8', 1, 1, 13, 8); R('#d8dcec', 1, 1, 13, 2); R('#5a6080', 1, 7, 13, 2); R('#5a6080', 6, 3, 3, 4); });      // its handle is held at the bottom
  T('wl_bang', 38, 38, p => { for (const [r, c] of [[19, '#ffe090'], [13, '#ffffff']]) { const a = []; for (let k = 0; k < 16; k++) { const q = k / 16 * 6.283, m = k % 2 ? r * 0.42 : r * (k % 4 ? 0.8 : 1); a.push([19 + Math.cos(q) * m, 19 + Math.sin(q) * m]); } p.P(c, a); } });
  for (let k = 0; k < 3; k++) T('wl_chip' + k, 6, 5, p => { const c = ['#c8c4d0', '#f0a040', '#58a8d8'][k]; p.P(O, [[0, 2], [3, 0], [6, 2], [5, 5], [1, 5]]); p.P(c, [[1, 2], [3, 1], [5, 2], [4, 4], [2, 4]]); });
  T('wl_beam', 130, 54, p => { for (let k = 6; k; k--) p.P('#ffc060', [[65 - 12 - k * 2, 0], [65 + 12 + k * 2, 0], [65 + 20 + k * 7, 54], [65 - 20 - k * 7, 54]], 0.075); });
  T('wl_hot', SW + 14, SH + 14, p => { for (const [q, c, a] of [[0, '#ffc030', 0.3], [2, '#ffd840', 0.55], [4, '#fff090', 1]]) { const w = SW + 14 - q * 2, h = SH + 14 - q * 2, n = 9 - q; for (const [x, y, u, v] of [[q, q, w, n], [q, q + h - n, w, n], [q, q + n, n, h - n * 2], [q + w - n, q + n, n, h - n * 2]]) p.A(c, a, x, y, u, v); } });
  T('wl_aim', SW + 4, SH + 2, p => { for (const [x, y, w, h] of [[0, 0, SW + 4, 2], [0, SH, SW + 4, 2], [0, 0, 2, SH], [SW + 2, 0, 2, SH]]) p.R('#ffffff', x, y, w, h); });
  T('wl_note', 430, 31, p => { const { R } = p; R(O, 1, 0, 428, 31); R(O, 0, 1, 430, 29); R('#fff8e6', 1, 1, 428, 29); R('#d8c8a8', 1, 28, 428, 2); R('#b0a090', 3, 3, 424, 1); });
  T('wl_candle', 26, 26, p => { glow(p, '#ffc050', 13, 13, 13, 13, 0.12, 5); p.R('#fff4d8', 12, 13, 3, 6); p.R('#ffe060', 12, 9, 2, 4); p.R('#ffffff', 12, 11, 1, 2); });
  for (let k = 0; k < 2; k++) T('wl_spark' + k, 22, 22, p => { glow(p, '#ffe8a0', 11, 11, 10, 10, 0.12, 4); const r = rng(k + 3); for (let i = 0; i < 9; i++) { const a = i * 0.7 + k * 0.35, l = 5 + r() * 5; line(p, '#fff4c0', 11 + Math.cos(a) * 3, 11 + Math.sin(a) * 3, 11 + Math.cos(a) * l, 11 + Math.sin(a) * l); } p.R('#ffffff', 10, 10, 3, 3); p.R('#8a7a90', 11, 13, 1, 9); });
  T('wl_flake', 3, 3, p => { p.R('#ffffff', 1, 0, 1, 3); p.R('#ffffff', 0, 1, 3, 1); });
  T('wl_hook', 20, 90, p => { const { R } = p; R(O, 9, 0, 2, 74); line(p, O, 10, 72, 1, 88, 2); line(p, O, 10, 72, 18, 88, 2); R(O, 6, 66, 8, 8); R('#ffd040', 7, 67, 6, 6); });
}

// ---------- behind the title card (0, night) and the last screen (1, morning, the Wall gone in front of the Gate) ----------
export function titleTex(S, i) {
  return canvasTex(S, 'wl_title' + i, 480, 270, p => {
    wallParts(S); propTex(S); const g = p.c, img = (k, x, y) => g.drawImage(S.textures.get(k).getSourceImage(), x, y), cam = i * 960; g.imageSmoothingEnabled = false;
    const m = canvas(480, 270), put = (k, x, y) => m.g.drawImage(S.textures.get(k).getSourceImage(), x, y); put(farTex(S), -cam / 2, 30); put(backTex(S), -cam, 104);
    for (let k = 0; k < 4; k++) if (!i || k === 0 || k === 3) { put('wl_slab' + (i * 8 + k), CX[k] - SW / 2, TOP); } for (let k = 0; k < 5; k++) if (!i || k === 0 || k === 4) put('wl_thin' + k % 4, k * 120 - GAP / 2, TOP);
    const keep = canvas(480, 270); keep.g.drawImage(m.c, 0, 0); m.g.globalCompositeOperation = 'multiply'; m.g.fillStyle = i ? '#ffdede' : '#b0b6e8'; m.g.fillRect(0, 0, 480, 270); m.g.globalCompositeOperation = 'destination-in'; m.g.drawImage(keep.c, 0, 0);
    img(skyTex(S, i * 2), 0, 0); g.drawImage(m.c, 0, 0); img(groundTex(S), -cam, FOOT); for (const x of [150, 390]) img('wl_halo', x - 45, 12); img('wl_man1_0', 0, 142); img('wl_man4_3', 446, 142); img('wl_man7_3', 432, 154);
  });
}

// ---------- small pictures for the story pages, 116 by 92 ----------
export function pageTex(S, i) {
  return canvasTex(S, 'wl_page' + i, 116, 92, p => {
    const { R } = p, c = p.c, img = (k, x, y, sx = 0, sy = 0, sw, sh2, z = 1) => { const s = S.textures.get(k).getSourceImage(); c.drawImage(s, sx, sy, sw || s.width, sh2 || s.height, x, y, (sw || s.width) * z, (sh2 || s.height) * z); };
    R(O, 0, 0, 116, 92); c.save(); c.beginPath(); c.rect(2, 2, 112, 88); c.clip(); c.imageSmoothingEnabled = false; img('wl_sky' + [0, 1, 2][i], 0, -20);
    if (i === 0) { img('wl_tower', 74, 6); for (let k = 0; k < 6; k++) img('wl_thin' + k % 4, k * 21 - 6, 30, 0, 0, 0, 0, 1); R('#4a4e78', 0, 78, 116, 14); R('#2c2c54', 0, 78, 116, 2); for (let k = 0; k < 19; k++) { line(p, '#c8c8dc', k * 6, 28, k * 6 + 6, 24); line(p, '#c8c8dc', k * 6, 24, k * 6 + 6, 28); } }
    if (i === 1) { img('wl_slab4', 9, 8); img('wl_hole2', 25, 48); img('wl_man0_3', 30, 48); img('wl_man4_3', 58, 48); R('#4a4e78', 0, 91, 116, 2); }
    if (i === 2) { img('wl_i_Poland', 6, 8, 0, 0, 0, 0, 1.5); img('wl_i_Latvia', 60, 30, 0, 0, 0, 0, 1.5); } c.restore();
  });
}

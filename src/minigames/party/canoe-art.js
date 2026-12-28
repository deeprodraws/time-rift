// Net Casters (chapter 28): the coast of Ghana near Accra, seen from a canoe that lies off the beach.
//
// The land and the clear water are painted once, in plain daylight (coast). Two times of day paint their own sky,
// lay the coast over it in the color of that hour, and put the sun on the water (sceneTex). Canoes are worked out
// from a real hull shape for nine headings and mirrored for the rest; each is two pictures, the inside and the near
// side, so that people and fish can stand between them.
import { canvasTex, painter, sh, mixc, rng, LINE } from '../../fight/paint.js';

const O = LINE, SEA = 108;                                                  // where the sand ends
export const TEAM = [['#e0404c', '#ffd040'], ['#2f9a5c', '#ffd040'], ['#7a5ae0', '#ffb0d0'], ['#f0a020', '#2a6ac0']];
export const KINDS = [{ col: '#ffc820', num: 0xffc820 }, { col: '#ff5a48', num: 0xff5a48 }, { col: '#c86aff', num: 0xc86aff }];      // the three kinds of fish: round, slim, tall
export const FLAT = 0.62, RX = 27, RY = 16;                                  // how much shorter a step up or down looks; half the size of an open net
export const SW = 104, SH = 31;                                             // a sign
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; return { c, g, p: painter(g) }; };
const line = (p, col, x0, y0, x1, y1, w = 1) => { const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); for (let i = 0; i <= n; i++) p.R(col, x0 + (x1 - x0) * i / n - (w - 1) / 2, y0 + (y1 - y0) * i / n - (w - 1) / 2, w, w); };
const ring = (p, col, x, y, rx, ry, w = 1, a = 1, gap = 0) => { const n = Math.ceil(7 * Math.max(rx, ry)); p.c.globalAlpha = a; for (let i = 0; i < n; i++) { if (gap && Math.floor(i / gap) % 2) continue; const q = i / n * 6.283; p.R(col, x + Math.cos(q) * rx - w / 2, y + Math.sin(q) * ry - w / 2, w, w); } p.c.globalAlpha = 1; };
// Lays src on dst with a dark outline around it.
function outlined(dst, src, x, y, col = O) {
  const m = canvas(src.width, src.height); m.g.drawImage(src, 0, 0); m.g.globalCompositeOperation = 'source-in'; m.p.R(col, 0, 0, src.width, src.height);
  for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dst.drawImage(m.c, x + a, y + b); dst.drawImage(src, x, y);
}

// ---------- the land ----------
function palm(p, x, y, h, lean, s = 1, seed = 1) {
  const { R, P } = p, r = rng(seed); let cx = x; for (let k = 0; k <= h; k++) { const t = k / h; cx = x + lean * t * t; const w = (3 - t) * s; R(O, cx - w / 2 - 1, y - k, w + 2, 1); R(k % 4 === 0 ? '#6a4640' : '#b08058', cx - w / 2, y - k, w, 1); R('#ecc088', cx + w / 2 - 1, y - k, 1, 1); }
  const top = y - h; for (const pass of [0, 1]) for (let i = 0; i < 9; i++) { const a = -2.9 + i * 0.68 + r() * 0.1, L = (13 + r() * 3) * s, bend = 8 * s; let px = cx, py = top; for (let k = 1; k <= 10; k++) { const t = k / 10, qx = cx + Math.cos(a) * L * t, qy = top + Math.sin(a) * L * 0.62 * t + bend * t * t, w = (1 - t * 0.7) * 3.4 * s; if (!pass) P(O, [[px, py - 2], [qx, qy - 1], [qx, qy + w + 1], [px, py + w + 1]]); else { P(i % 2 ? '#2f7a48' : '#46a052', [[px, py - 1], [qx, qy - 0.5], [qx, qy + w], [px, py + w]]); R('#b4e068', qx - 1, qy - 1, 2, 1); } px = qx; py = qy; } }
  R('#8a5030', cx - 2 * s, top, 2, 3); R('#c07a48', cx + s, top + 1, 2, 3);
}
function tree(p, x, y, s, seed) { const { E, R } = p, r = rng(seed); R('#5a4048', x - 1, y - 3, 3, 5); E('#1f5048', x + 1, y - 5 * s, 8 * s, 5.4 * s); E('#2f7a4c', x, y - 6 * s, 7 * s, 4.6 * s); E('#58aa54', x + 2 * s, y - 7.4 * s, 4.2 * s, 2.6 * s); for (let k = 0; k < 10 * s; k++) R(r() < 0.5 ? '#a0d468' : '#266048', x - 6 * s + r() * 12 * s, y - 9 * s + r() * 6 * s, 2, 1); }
// A white fort from the old days of the coast, on its rocks.
function fort(p) {
  const { R, A, P, E } = p, w = '#fbf4e4', d = '#cfc0cc', dd = '#a898b0', roof = '#c8583c', r = rng(4);
  P(O, [[0, 78], [22, 82], [60, 84], [104, 90], [118, 107], [0, 109]]); P('#5a5568', [[0, 80], [22, 83], [60, 85], [103, 91], [115, 106], [0, 108]]); for (let k = 0; k < 70; k++) { const x = r() * 110, y = 85 + r() * 21; if (y > 82 + x * 0.12) R(['#7a7488', '#48445a', '#928a98', '#6a9a68'][Math.floor(r() * 4)], x, y, 3 + r() * 5, 1 + r() * 2); }
  const teeth = (x, y, n) => { for (let k = 0; k < n; k++) { R(O, x + k * 5 - 1, y - 4, 5, 4); R(w, x + k * 5, y - 3, 3, 3); } };
  // the main house behind, the wall in front, a round corner tower
  R(O, 24, 55, 50, 26); R(w, 25, 56, 48, 25); R(d, 25, 56, 6, 25); P(O, [[21, 57], [27, 48], [71, 48], [77, 57]]); P(roof, [[23, 56], [28, 49], [70, 49], [75, 56]]); for (let x = 26; x < 73; x += 3) R('#e8805a', x, 50, 1, 6); R('#8a3a38', 24, 55, 50, 1);
  for (let k = 0; k < 6; k++) { const x = 32 + k * 7; R(dd, x - 1, 60, 5, 8); R('#3a5a80', x, 61, 3, 7); R('#7ab0d0', x, 61, 3, 1); E('#3a5a80', x + 1.5, 73, 2, 3); R('#3a5a80', x, 73, 3, 6); }
  R(O, 0, 72, 96, 18); R(w, 0, 73, 95, 16); R('#ffffff', 0, 73, 95, 2); for (let k = 0; k < 40; k++) R(r() < 0.6 ? '#e8dcd4' : '#f8f0e0', r() * 90, 76 + r() * 12, 3 + r() * 4, 1); teeth(1, 72, 19); for (const x of [14, 38, 62]) { R(O, x, 79, 5, 5); R('#4a4258', x + 1, 80, 3, 3); }
  R(O, 78, 62, 22, 31); R(w, 79, 63, 20, 29); R(d, 79, 63, 5, 29); R('#ffffff', 94, 63, 4, 29); teeth(79, 62, 4); for (const y of [70, 80]) { R('#4a4258', 88, y, 3, 5); } R(dd, 79, 76, 20, 1); R(d, 0, 87, 79, 2);
  R(O, 48, 40, 7, 12); R(w, 49, 41, 5, 10); R('#3a5a80', 50, 44, 3, 4);
}
// Low modern houses of the 1950s: long bands of windows, sun screens, thin roofs that stick out.
function modern(p, x, y, w, h, col, kind, seed) {
  const { R, A } = p, r = rng(seed), lo = sh(col, -0.7), hi = sh(col, 0.8); R(O, x - 1, y - h - 1, w + 2, h + 1); R(col, x, y - h, w, h); R(lo, x, y - h, 3, h); R(hi, x + w - 2, y - h, 2, h); R(O, x - 3, y - h - 3, w + 6, 3); R('#fff6e4', x - 2, y - h - 2, w + 4, 1);
  if (kind === 0) for (let a = y - h + 4; a < y - 5; a += 8) { R('#fff6e4', x + 3, a - 1, w - 6, 6); R('#3a6288', x + 4, a, w - 8, 4); R('#8cc4dc', x + 4, a, w - 8, 1); for (let b = x + 8; b < x + w - 5; b += 6) R('#fff6e4', b, a, 1, 4); }
  else if (kind === 1) { for (let a = y - h + 3; a < y - 6; a += 4) for (let b = x + 4; b < x + w - 5; b += 5) { R(lo, b, a, 4, 3); R(r() < 0.3 ? '#ffe49a' : '#4a5a80', b + 1, a + 1, 2, 2); } }
  else { for (let b = x + 4; b < x + w - 4; b += 6) { R('#3a6288', b, y - h + 4, 3, h - 10); R('#8cc4dc', b, y - h + 4, 1, h - 10); } R(hi, x + 2, y - h / 2, w - 4, 2); }
  for (let b = x + 5; b < x + w - 6; b += 12) { R(O, b, y - 6, 5, 6); R(['#c8584a', '#3a8a80', '#e0a040'][Math.floor(r() * 3)], b + 1, y - 5, 3, 5); } A('#3a1a48', 0.25, x, y - 2, w, 2);
}
const STAR = (p, x, y, r, c) => p.P(c, Array.from({ length: 10 }, (_, k) => { const a = -1.571 + k * 0.6283, q = k % 2 ? r * 0.42 : r; return [x + Math.cos(a) * q, y + Math.sin(a) * q]; }));
function arch(p, x, y) {                                                   // the big gate with the black star, built for the new nation
  const { R, A } = p, c = '#f4e6c8'; R(O, x - 21, y - 34, 42, 34); R(c, x - 20, y - 33, 40, 33); R(sh(c, -0.7), x - 20, y - 33, 4, 33); R('#fff8e4', x + 17, y - 33, 3, 33); R('#fff8e4', x - 20, y - 33, 40, 2); R(sh(c, -0.6), x - 20, y - 22, 40, 2);
  for (const [a, w] of [[-8, 16], [-16, 5], [11, 5]]) { R(O, x + a, y - 18, w, 18); R(a === -8 ? '#8cc4d8' : '#6a7a98', x + a + 1, y - 17, w - 2, 17); } R('#f0d49c', x - 7, y - 4, 14, 4); R(O, x - 8, y - 45, 16, 12); R(c, x - 7, y - 44, 14, 11); STAR(p, x, y - 38, 5.4, '#1a1424'); A('#3a1a48', 0.3, x - 20, y - 2, 40, 2);
}
function works(p, x, y) {                                                  // a new factory, half of it still in its scaffolding
  const { R, P } = p; for (const [a, h] of [[4, 34], [13, 29]]) { R(O, x + a - 1, y - h - 1, 7, h); R('#c86a50', x + a, y - h, 5, h); R('#f0a080', x + a + 3, y - h, 1, h); R('#fff0d8', x + a, y - h + 3, 5, 2); } R(O, x, y - 17, 46, 17); R('#d8a890', x + 1, y - 16, 44, 16);
  for (let k = 0; k < 4; k++) { P(O, [[x + k * 11, y - 16], [x + k * 11, y - 25], [x + 12 + k * 11, y - 16]]); P(k % 2 ? '#8ab8c8' : '#a0ccd4', [[x + 1 + k * 11, y - 16], [x + 1 + k * 11, y - 23], [x + 10 + k * 11, y - 16]]); } for (let k = 0; k < 6; k++) R('#4a6a90', x + 4 + k * 7, y - 11, 4, 5);
  for (let a = 46; a < 68; a += 5) R('#b88850', x + a, y - 28, 1, 28); for (let b = 0; b < 28; b += 7) R('#d8a868', x + 46, y - 28 + b, 21, 1); R('#c8bcc0', x + 48, y - 12, 17, 12); R('#a89ca8', x + 48, y - 12, 17, 2);
  R(O, x + 72, y - 44, 3, 44); for (let b = 0; b < 44; b += 3) R('#f0b030', x + 73, y - 44 + b, 1, 2); R(O, x + 50, y - 42, 32, 3); R('#f0b030', x + 51, y - 41, 30, 1); R(O, x + 55, y - 40, 1, 9); R('#8a6a50', x + 52, y - 31, 7, 3);
}
function umbrella(p, x, y, c, s = 1) { const { R, E, P } = p, w = 9 * s; R(O, x, y - 14, 1, 14); for (let a = 0; a < 6; a++) { const q = w * Math.sqrt((a + 1) / 6); R(O, x - q - 1, y - 20 + a, q * 2 + 3, 1); for (let k = 0; k < 6; k++) R(k % 2 ? '#fff4dc' : c, x - q + k * (q * 2 + 1) / 6, y - 20 + a, (q * 2 + 1) / 6 + 0.6, 1); } R(O, x - w - 1, y - 14, w * 2 + 3, 1); R(O, x, y - 22, 1, 2); E('#3a1a48', x, y + 0.5, w, 1.5, 0.3); void P; }
function stall(p, x, y, c) { const { R, E } = p; R(O, x - 8, y - 6, 17, 6); R('#c08850', x - 7, y - 5, 15, 4); R('#8a5a3c', x - 7, y - 2, 15, 1); for (let k = 0; k < 5; k++) { E(O, x - 6 + k * 3, y - 7, 2, 2); E([c, '#ff8a40', '#7ac050'][k % 3], x - 6 + k * 3, y - 7, 1.3, 1.3); } umbrella(p, x, y, c); }
function boat(p, x, y, c, c2, L = 21, tilt = 0) {                            // a painted canoe that lies on the sand
  const { R, E } = p; E('#5a3a48', x + 2, y + 1, L, 2, 0.35); for (let k = -L; k <= L; k++) { const u = Math.abs(k / L), top = y - 5 - 5 * u ** 3 + k * tilt, bot = y - 1.8 * u ** 4 * 2 + k * tilt; R(O, x + k, top - 1, 1, bot - top + 2); R(c, x + k, top, 1, bot - top); R('#fff4dc', x + k, top, 1, 1); if (((k + L) >> 2) % 2) R(c2, x + k, top + 2, 1, 2); R(sh(c, -1), x + k, bot - 1, 1, 1); }
}
export const FOLK = [['#7a4a30', '#ffd040', '#3a5ab0', 0], ['#6a3e28', '#e8584c', '#fff0d8', 1], ['#8a5434', '#58c0a8', '#e89a38', 1], ['#5e3826', '#fff4e0', '#8a4a9c', 0], ['#74462c', '#f07a3c', '#2f6a90', 0], ['#7e4e34', '#a87ae0', '#ffd75e', 1]];
// Somebody on the beach, 23 tall. st: 0 stands, 1 and 2 pull a rope to the right, 3 arms up, 4 a basket on the head.
function small(p, x, y, [skin, top, low, skirt], st = 0) {
  const { R, E, P } = p, lean = st === 1 ? 2 : st === 2 ? 4 : 0, hy = y - 19, hx = x + lean; R(O, x - 4, y - 9, 8, 10);
  if (skirt) { P(O, [[x - 4, y - 10], [x + 4, y - 10], [x + 5, y - 1], [x - 5, y - 1]]); P(low, [[x - 3, y - 10], [x + 3, y - 10], [x + 4, y - 2], [x - 4, y - 2]]); R(sh(top, 0.6), x - 4, y - 4, 8, 1); R(skin, x - 2, y - 1, 1, 1); R(skin, x + 1, y - 1, 1, 1); } else { R(low, x - 3, y - 9, 6, 5); R(skin, x - 3, y - 4, 2, 4); R(skin, x + 1, y - 4, 2, 4); R(O, x - 1, y - 6, 2, 7); }
  P(O, [[hx - 4, y - 17], [hx + 4, y - 17], [x + 4, y - 8], [x - 4, y - 8]]); P(top, [[hx - 3, y - 16], [hx + 3, y - 16], [x + 3, y - 9], [x - 3, y - 9]]); R(sh(top, -0.7), hx - 3, y - 15, 1, 5); const arm = (a, b, c, d) => { line(p, O, a, b, c, d, 3); line(p, skin, a, b, c, d, 1); };
  if (st === 1 || st === 2) { arm(hx - 2, y - 14, hx - 8, y - 12); arm(hx + 2, y - 13, hx - 6, y - 11); } else if (st === 3) { arm(hx - 4, y - 15, hx - 6, y - 23); arm(hx + 4, y - 15, hx + 6, y - 23); } else if (st === 4) { arm(hx - 4, y - 15, hx - 4, y - 23); arm(hx + 4, y - 15, hx + 4, y - 10); } else { arm(hx - 4, y - 15, hx - 4, y - 9); arm(hx + 4, y - 15, hx + 4, y - 9); }
  E(O, hx, hy - 1, 3.8, 3.9); E('#1e1620', hx, hy - 1.4, 2.8, 2.8); E(skin, hx, hy, 2.6, 2.4); R(O, hx - 2, hy - 1, 1, 1); R(O, hx + 1, hy - 1, 1, 1); if (skirt) { E(O, hx, hy - 3, 3.8, 2.2); E(top, hx, hy - 3, 2.9, 1.4); } if (st === 4) { E(O, hx, hy - 6, 6, 3); E('#d8a058', hx, hy - 6, 5, 2); for (let k = 0; k < 4; k++) R('#d8e4f0', hx - 4 + k * 2, hy - 8, 2, 1); }
}
let coastPic = null;
function coast() {
  if (coastPic) return coastPic; const { c, p } = canvas(480, 270), { R, A, E, P } = p, r = rng(17);
  // green hills inland
  P('#7aa4a8', [[70, 70], [130, 57], [190, 64], [260, 54], [330, 62], [400, 50], [480, 58], [480, 95], [70, 95]]); P('#4f8a78', [[90, 80], [150, 70], [220, 76], [300, 68], [380, 74], [440, 62], [480, 66], [480, 95], [90, 95]]); for (let k = 0; k < 90; k++) R(k % 2 ? '#68a07c' : '#407a70', 100 + r() * 380, 76 + r() * 12, 4, 2);
  for (const [x, y, s] of [[112, 88, 1], [208, 88, 1], [268, 87, 1.2], [340, 88, 1.1], [452, 86, 1.5], [474, 88, 1.4]]) tree(p, x, y, s, x);
  modern(p, 122, 90, 42, 27, '#f4d890', 0, 1); modern(p, 168, 90, 30, 20, '#a8d8c0', 1, 2); arch(p, 238, 91); modern(p, 280, 90, 52, 22, '#fbeee0', 2, 3); modern(p, 292, 68, 26, 12, '#f0b8a0', 0, 4); works(p, 350, 90);
  // the beach
  const edge = x => SEA - 1 + Math.sin(x * 0.021) * 2 + Math.sin(x * 0.07) * 0.8; for (let x = 0; x < 480; x++) { R('#d8b078', x, 88, 1, edge(x) - 88 + 4); R('#f4d8a0', x, 89, 1, edge(x) - 92); R('#c09468', x, edge(x) - 1, 1, 4); R('#e0bc88', x, edge(x) - 4, 1, 3); } for (let k = 0; k < 150; k++) R(['#ffe8bc', '#e0bc84', '#d0a470'][k % 3], r() * 480, 91 + r() * 11, 2 + r() * 4, 1);
  fort(p); palm(p, 118, 100, 38, -8, 0.8, 3); palm(p, 206, 98, 32, 7, 0.75, 6); palm(p, 271, 97, 30, -6, 0.7, 8); palm(p, 440, 98, 40, 6, 0.85, 2);
  stall(p, 134, 101, '#e8483c'); stall(p, 160, 98, '#2f8ad0'); stall(p, 184, 102, '#f0a020'); stall(p, 458, 100, '#e85a9a'); boat(p, 214, 105, '#2f7ac0', '#ffd040', 21, 0.03); boat(p, 254, 100, '#e0484c', '#fff0d0', 17, -0.03); boat(p, 408, 100, '#2f9a5c', '#ffd040', 21, 0.02); boat(p, 462, 107, '#e0484c', '#ffd040', 19, 0.03); boat(p, 88, 106, '#f0a020', '#e0404c', 14, 0.02);
  small(p, 148, 104, FOLK[1], 4); small(p, 172, 104, FOLK[0]); small(p, 197, 104, FOLK[5]); small(p, 432, 104, FOLK[2], 4); small(p, 446, 105, FOLK[3]);
  water(p, r, edge); void A; void E; return coastPic = c;
}
// Clear water: sand close to the beach, then deeper and deeper blue, with a reef you can look down on.
function water(p, r, edge) {
  const { R, E, A } = p, C = ['#a8ecd8', '#7ce0d4', '#54d0d4', '#3cc0d4', '#30aed0', '#289ccc', '#248ac4', '#2078b8', '#1c68aa', '#18589a', '#144a88', '#103e76'], Y = [106, 111, 117, 124, 133, 144, 157, 171, 186, 202, 219, 238];
  C.forEach((c, i) => { for (let x = 0; x < 480; x++) { const y = i ? Y[i] + Math.sin(x * 0.017 + i * 1.7) * (2 + i * 0.6) + Math.sin(x * 0.051 + i) * (1 + i * 0.25) : edge(x) + 2; R(c, x, y, 1, 271 - y); } });
  // sand banks, dark weed and rocks on the bottom: quiet, so that the fish stand out
  for (const [x, y, w, h] of [[60, 178, 54, 10], [210, 158, 60, 8], [350, 190, 66, 11], [450, 158, 40, 8], [150, 214, 60, 9], [290, 222, 50, 8]]) { E('#8ae4d8', x, y, w, h, 0.12); E('#a8f0dc', x + 5, y - 1, w * 0.7, h * 0.6, 0.12); for (let k = 0; k < 9; k++) A('#d0fff0', 0.14, x - w * 0.6 + r() * w, y - h * 0.5 + r() * h, 8 + r() * 10, 1); }
  for (const [x, y, s] of [[22, 160, 1], [168, 184, 1.1], [308, 164, 0.9], [462, 200, 1.3], [112, 236, 1.5], [402, 240, 1.7], [246, 246, 1.4], [14, 226, 1.5], [330, 252, 1.2], [474, 246, 1.4]]) { const dk = '#0f3c6c', deep = y > 212; E(dk, x, y, 19 * s, 6.4 * s, 0.3); for (let k = 0; k < 6 * s; k++) { const a = x - 13 * s + r() * 26 * s, b = y - 3 * s + r() * 5 * s, q = 3 + r() * 3.4 * s; E('#0f3c6c', a, b + 1, q + 1, q * 0.7 + 1, 0.42); E(['#2a6a96', '#3a7a90', '#5a6a9a'][k % 3], a, b, q, q * 0.7, 0.62); E(['#58a0b0', '#e88a90', '#d8a0c8'][Math.floor(r() * 3)], a - 0.5, b - q * 0.3, q * 0.55, q * 0.3, deep ? 0.65 : 0.4); } for (let k = 0; k < 7 * s; k++) { const a = x - 16 * s + r() * 32 * s; line(p, deep ? '#2f8a84' : '#2a8a98', a, y + 2, a + r() * 5 - 2, y - 4 - r() * 5 * s); } }
  for (let k = 0; k < 130; k++) { const y = 116 + r() * 150; A('#d8fff4', 0.1 + r() * 0.16, r() * 480, y, 3 + (y - 100) * 0.06 + r() * 8, 1); }
}

// ---------- two hours of the day ----------
const HOUR = [
  { sky: ['#6aa0d8', '#a8c4e0', '#ffd8b0', '#ffb888'], mul: ['#ffdcb8', '#d0bee6'], sun: [424, 34, '#fff4c8'], cloud: '#fff0e0' },
  { sky: ['#2f8ce0', '#5cb4f0', '#a0dcf0', '#fff0c0'], mul: ['#fff8dc', '#ffffff'], sun: [420, 8, '#fffbe0'], cloud: '#ffffff' },
];
export const sceneTex = (S, i) => canvasTex(S, 'cn_scene' + i, 480, 270, p => {
  const d = HOUR[i], { R, E, A } = p, g = p.c, r = rng(8); for (let y = 0; y < 92; y++) { const q = Math.min(2.99, y / 80 * 3), k = Math.floor(q); R(mixc(d.sky[k], d.sky[k + 1], Math.round((q - k) * 6) / 6), 0, y, 480, 1); }
  const [sx, sy, sc] = d.sun; for (const [q, a] of [[34, 0.12], [23, 0.2], [15, 0.35]]) E(sc, sx, sy, q, q, a); E(sc, sx, sy, 9, 9);
  for (const [x, y, w] of [[36, 22, 26], [120, 50, 22], [180, 54, 18], [330, 50, 26], [456, 56, 20], [292, 56, 14]]) { E(mixc(d.cloud, d.sky[1], 0.35), x, y + 2, w, 3); E(d.cloud, x - w * 0.3, y, w * 0.5, 4); E(d.cloud, x + w * 0.2, y - 1, w * 0.45, 5); E(d.cloud, x, y + 1, w * 0.85, 2.4); }
  const m = canvas(480, 270); m.g.drawImage(coast(), 0, 0); m.g.globalCompositeOperation = 'multiply'; const gr = m.g.createLinearGradient(480, 40, 40, 270); gr.addColorStop(0, d.mul[0]); gr.addColorStop(1, d.mul[1]); m.g.fillStyle = gr; m.g.fillRect(0, 0, 480, 270); m.g.globalCompositeOperation = 'destination-in'; m.g.drawImage(coast(), 0, 0); g.drawImage(m.c, 0, 0);
  // the sun on the water
  for (let k = 0; k < (i ? 60 : 120); k++) { const y = 112 + r() * 150, w = (y - 100) * (i ? 0.9 : 0.35) + 8; A(i ? '#ffffff' : '#ffe8b0', 0.25 + r() * 0.4, sx + (r() - 0.5) * 2 * w - (y - 110) * 0.25, y, 3 + r() * 6, 1); }
});

// ---------- the canoe ----------
export const CW = 96, CH = 68, CX = 48, CY = 42;                            // one picture, and the middle of the boat on the water in it
const LEN = 40;
const wide = u => 8.6 * Math.max(0, 1 - Math.abs(u) ** 2.5) ** 0.72, high = u => 7 + 11 * Math.abs(u) ** 3.6;
export const spotOn = (h, u, v = 0) => [Math.cos(h) * LEN * u - Math.sin(h) * v, (Math.sin(h) * LEN * u + Math.cos(h) * v) * FLAT];
function hull(h, [col, col2], front) {
  const { c, p } = canvas(CW, CH), { R } = p, dx = Math.cos(h), dy = Math.sin(h), at = (u, v, z) => [CX + dx * LEN * u - dy * v, CY + (dy * LEN * u + dx * v) * FLAT - z], N = 92;
  const near = (u, s) => { const w1 = (wide(u + 0.02) - wide(u - 0.02)) / 0.04; return dy * -w1 + dx * s * LEN > 0.01; };
  const wall = (u, s, z0, f) => { const w = wide(u), a = at(u, s * w, high(u)), b = at(u * 0.86, s * w * 0.7, z0), n = Math.max(2, Math.ceil(b[1] - a[1])); for (let k = 0; k <= n; k++) { const t = k / n; R(f(t, u), a[0] + (b[0] - a[0]) * t - 0.5, a[1] + (b[1] - a[1]) * t, 2, 1.4); } };
  // the painted side: a cream edge, a band of diamonds between stripes, a dark foot
  const paint = (t, u) => { if (t < 0.13) return '#fff4dc'; if (t > 0.8) return sh(col, -1.7); if (t > 0.7) return col2; const k = (u + 1) * 4 + 0.5, f = k - Math.floor(k), q = Math.abs(f - 0.5) * 2 + Math.abs((t - 0.42) / 0.34); return Math.abs(u) > 0.84 ? (Math.floor(Math.abs(u) * 34) % 2 ? '#fff4dc' : '#1c1830') : q < 0.36 ? '#fff4dc' : q < 0.82 ? col2 : col; };
  const wood = (t, u) => (Math.floor((u + 1) * 20) % 5 === 0 ? '#5a3428' : t < 0.12 ? '#ffdca0' : t < 0.5 ? '#a8683e' : '#7a4630');
  if (!front) {
    for (let i = 0; i <= N; i++) { const u = -0.93 + 1.86 * i / N, w = wide(u) * 0.86; for (let v = -w; v <= w; v += 0.7) { const q = at(u, v, 2.6); R(Math.abs(v) < 0.8 ? '#8a5638' : v * dx > w * 0.4 ? '#8a5638' : '#6a3c2c', q[0], q[1], 1.6, 1.2); } }
    for (let i = 0; i <= N; i++) { const u = -1 + 2 * i / N; for (const s of [-1, 1]) if (!near(u, s)) wall(u, s, 2.6, wood); }
    for (const u of [-0.62, 0.05, 0.62]) { const w = wide(u); for (let v = -w; v <= w; v += 0.5) { const q = at(u, v, 5); R('#5a3428', q[0] - 0.5, q[1] + 1, 2, 1); R('#e0a868', q[0] - 0.5, q[1], 2, 1); } }
  } else for (let i = 0; i <= N; i++) { const u = (-1 + 2 * i / N) * (dy < 0 ? -1 : 1); for (const s of [-1, 1]) if (near(u, s)) wall(u, s, -1, paint); }
  return c;
}
export function canoeTex(S, i) {                                            // nine headings from straight up to straight down (the right half); the rest are mirrored
  const key = 'cn_boat' + i; if (S.textures.exists(key)) return key;
  canvasTex(S, key, CW * 9, CH * 2, p => { for (let k = 0; k < 9; k++) for (const f of [0, 1]) outlined(p.c, hull((k - 4) * Math.PI / 8, TEAM[i], f), k * CW, f * CH); });
  const t = S.textures.get(key); for (let k = 0; k < 9; k++) for (const f of [0, 1]) t.add(`${f ? 'f' : 'b'}${k}`, 0, k * CW, f * CH, CW, CH); return key;
}
// The friend who paddles. Only what shows above the side of the boat. view: s to the right, f front, b back.
function paddler(p, view, st) {
  const { R, E, P } = p, x = 10, y = 24, skin = '#8a5636', top = '#fff0d8', side = view === 's', back = view === 'b'; P(O, [[x - 5, y - 13], [x + 5, y - 13], [x + 6, y], [x - 6, y]]); P(top, [[x - 4, y - 12], [x + 4, y - 12], [x + 5, y], [x - 5, y]]); for (const a of [-9, -5]) R('#e8803c', x - 5, y + a, 10, 2); R('#c8b8b0', x - 5, y - 12, 2, 12);
  const a = st ? 3 : 0; line(p, O, x + (side ? 1 : 4), y - 10, x + 8, y - 6 + a, 4); line(p, skin, x + (side ? 1 : 4), y - 10, x + 8, y - 6 + a, 2); if (!side) { line(p, O, x - 4, y - 10, x + 5, y - 4 + a, 3); line(p, skin, x - 4, y - 10, x + 5, y - 4 + a, 1); }
  E(O, x, y - 17, 5, 5); E(skin, x, y - 17, 4, 4); if (!back) { const q = side ? 2 : 0; R('#1e1018', x - (side ? -2 : 2), y - 18, 1, 2); if (!side) R('#1e1018', x + 1, y - 18, 1, 2); R('#a04a48', x - 1 + q, y - 15, 2, 1); } E(O, x, y - 19, 8, 2.6); E('#e8c070', x, y - 19.4, 7, 1.7); E(O, x, y - 21, 4.6, 3); E('#f4d890', x, y - 21, 3.6, 2.1); R('#c84a40', x - 3, y - 20, 7, 1);
}

// ---------- fish and net ----------
const WET = '#0c3a68';
// kind 0 round and golden, 1 slim and red, 2 tall and violet. st: two beats of the tail. ink: the outline.
function fish(p, x, y, kind, st, ink = WET, silver = false) {
  const { R, E, P } = p, c = KINDS[kind].col, hi = sh(c, 1.5), lo = sh(c, -1), b = silver ? '#c4d8ec' : c, w = st ? 1.5 : -1;
  if (kind === 0) { P(ink, [[x - 4, y], [x - 10, y - 5 + w], [x - 9, y + 5 + w]]); P(lo, [[x - 4, y], [x - 9, y - 3.6 + w], [x - 8, y + 4 + w]]); E(ink, x + 0.5, y, 6.6, 5.9); E(b, x + 0.5, y, 5.6, 4.9); if (silver) { E('#f4faff', x + 1, y + 1.6, 3.8, 2.4); E(c, x, y - 2.4, 4.6, 2.2); E(hi, x + 0.5, y - 3.4, 2.6, 1); R('#9ab4d0', x - 2, y, 1, 4); } else { E(hi, x + 0.5, y - 1.8, 4, 2); E(b, x, y - 3, 3.6, 1.4); R('#6a4a20', x - 1, y - 4, 2, 8); } R('#1a1424', x + 3, y - 2, 2, 2); R('#ffffff', x + 4, y - 2, 1, 1); }
  else if (kind === 1) { P(ink, [[x - 7, y], [x - 13, y - 4 + w], [x - 11, y + w], [x - 13, y + 4 + w]]); P(lo, [[x - 7, y], [x - 12, y - 3 + w], [x - 10, y + w], [x - 12, y + 3 + w]]); E(ink, x, y, 9.4, 3.8); E(b, x, y, 8.4, 2.8); R(silver ? c : hi, x - 5, y - 2, 10, 1); R(silver ? '#ffffff' : '#ffd8c8', x - 5, y + 1, 9, 1); P(ink, [[x - 2, y - 3], [x + 3, y - 3], [x - 2, y - 6]]); P(lo, [[x - 1, y - 2], [x + 2, y - 3], [x - 1, y - 5]]); R('#1a1424', x + 5, y - 1, 1, 1); R('#ffffff', x + 6, y - 1, 1, 1); }
  else { P(ink, [[x - 5, y], [x - 10, y - 6 + w], [x - 8, y + w], [x - 10, y + 6 + w]]); P(lo, [[x - 5, y], [x - 9, y - 4 + w], [x - 7, y + w], [x - 9, y + 4 + w]]); P(ink, [[x + 7.5, y + 0.5], [x + 1, y - 4], [x - 5, y - 9], [x - 5, y + 10], [x + 1, y + 5]]); P(b, [[x + 6, y + 0.5], [x + 0.5, y - 3], [x - 4, y - 7], [x - 4, y + 8], [x + 0.5, y + 4]]); P(silver ? c : hi, [[x + 1, y - 2], [x - 4, y - 7], [x - 3, y - 1]]); R(lo, x - 3, y - 4, 1, 9); R('#ffe070', x, y - 3, 1, 6); R('#1a1424', x + 3, y - 1, 1, 2); R('#ffffff', x + 4, y - 1, 1, 1); }
}
// A round net with its center hz above the rim. R: how far open. tone: below the water it turns blue.
function web(p, x, y, open, hz, col, turn, fill = 0.14, lead = '#3a3450') {
  const { R, P } = p, rx = RX * open, ry = RY * open, at = (r, a) => [x + Math.cos(a) * rx * r, y + Math.sin(a) * ry * r - hz * (1 - r * r)];
  P(col, Array.from({ length: 24 }, (_, k) => at(1, k * 0.2618)), fill); if (hz > 3) P(col, Array.from({ length: 24 }, (_, k) => at(0.6, k * 0.2618)), fill);
  p.c.globalAlpha = 0.75; for (const r of [0.28, 0.52, 0.76]) { const n = Math.ceil(5.5 * rx * r) + 4; for (let k = 0; k < n; k++) R(col, ...at(r, k / n * 6.283), 1, 1); } for (let a = 0; a < 12; a++) for (let k = 0; k <= 20; k++) R(col, ...at(k / 20, a * 0.5236 + turn), 1, 1); p.c.globalAlpha = 1;
  const n = Math.ceil(6.5 * rx); for (let k = 0; k < n; k++) { const q = at(1, k / n * 6.283); R(col, q[0], q[1], 1, 1); } for (let a = 0; a < 16; a++) { const q = at(1, a * 0.3927 + turn); R(lead, q[0] - 1, q[1], 2, 2); R('#ffd890', q[0] - 1, q[1], 1, 1); }
}
export const OPEN = 5;                                                     // pictures of a net that opens in the air
function bag(p, kind, st) {                                                // the net on its way home. kind: 0 1 2 full of that fish, 3 empty, 4 an old boot, 5 one small fish
  const { E, R, P } = p, x = 20, y = 19, full = kind < 3, w = full ? 16 : kind === 4 ? 13 : 8, h = full ? 12 : kind === 4 ? 11 : 7; P(O, [[x - 3, y - h - 4], [x + 3, y - h - 4], [x + w * 0.7, y - h * 0.4], [x - w * 0.7, y - h * 0.4]]); E(O, x, y, w + 1, h + 1); E(full ? '#2a5a88' : '#8ac0d0', x, y, w, h, full ? 1 : 0.7);
  if (full) { const r = rng(5 + st), c = p.c; c.save(); c.beginPath(); c.ellipse(x, y, w, h, 0, 0, 7); c.clip(); for (let k = 0; k < 9; k++) { c.save(); c.translate(Math.round(x - 11 + r() * 22), Math.round(y - 7 + r() * 14)); c.rotate((k + st) * 1.571); fish(p, 0, 0, kind, (k + st) % 2, '#24486c', true); c.restore(); } c.restore(); }
  if (kind === 4) { P(O, [[x - 5, y - 8], [x + 2, y - 8], [x + 2, y - 1], [x + 9, y + 1], [x + 9, y + 6], [x - 5, y + 6]]); P('#8a5a3c', [[x - 4, y - 7], [x + 1, y - 7], [x + 1, y], [x + 8, y + 2], [x + 8, y + 4], [x - 4, y + 4]]); R('#c08a5c', x - 4, y - 7, 5, 2); R('#4a2c28', x - 4, y + 4, 12, 1); for (const a of [-3, 0]) R('#ffe0a0', x - 1, y + a, 3, 1); line(p, '#2f8a58', x - 8, y + 3, x - 4, y - 4, 2); line(p, '#58b868', x + 7, y - 4, x + 10, y + 3, 2); } if (kind === 5) fish(p, x, y, 1, st, '#24486c', true);
  p.c.globalAlpha = full ? 0.42 : kind === 4 ? 0.45 : 0.9; for (let a = -3; a <= 3; a++) for (let k = -10; k <= 10; k++) { const u = k / 10, q = a / 3 * w * Math.sqrt(1 - u * u); R('#fff8e8', x + q, y + u * h, 1, 1); } for (let b = -2; b <= 2; b++) { const q = w * Math.sqrt(1 - (b / 3) ** 2); for (let k = -q; k < q; k += 1) R('#fff8e8', x + k, y + b / 3 * h + (1 - (k / q) ** 2) * 1.5, 1, 1); } p.c.globalAlpha = 1; P('#fff0d0', [[x - 2, y - h - 3], [x + 2, y - h - 3], [x + 4, y - h + 1], [x - 4, y - h + 1]]);
}

// ---------- pictures: 24 by 24 ----------
const man = (p, x, y, c, s = '#8a5434') => { p.R(O, x - 4, y - 7, 9, 8); p.R(c, x - 3, y - 6, 7, 7); p.E(O, x + 0.5, y - 10, 3.6, 3.8); p.E(s, x + 0.5, y - 10, 2.6, 2.9); };
const cross = p => { for (const [a, b] of [[O, 5], ['#f03048', 3]]) for (let k = 0; k < 20; k++) { p.R(a, 2 + k - (b >> 1), 2 + k - (b >> 1), b, b); p.R(a, 21 - k - (b >> 1), 2 + k - (b >> 1), b, b); } };
const down = (p, x, y, s = 1) => { p.P(O, [[x - 3 * s, y - 9 * s], [x + 3 * s, y - 9 * s], [x + 3 * s, y - 1], [x + 7 * s, y - 1], [x, y + 8 * s], [x - 7 * s, y - 1], [x - 3 * s, y - 1]]); p.P('#f03048', [[x - 2 * s, y - 8 * s], [x + 2 * s, y - 8 * s], [x + 2 * s, y], [x + 5 * s, y], [x, y + 6 * s], [x - 5 * s, y], [x - 2 * s, y]]); };
const ICON = {
  bin0: ({ R, P }) => { R('#58a8e0', 0, 0, 24, 24); P(O, [[1, 5], [20, 2], [23, 20], [4, 23]]); P('#2458b0', [[2, 6], [19, 3], [22, 19], [5, 22]]); const w = '#ffffff'; R(w, 7, 11, 10, 1); R(w, 7, 11, 1, 8); R(w, 16, 11, 1, 8); R(w, 7, 18, 10, 1); R(w, 11, 14, 1, 4); R(w, 13, 14, 1, 4); for (let k = 0; k < 6; k++) { R(w, 7 + k, 10 - k, 1, 1); R(w, 17 - k, 10 - k, 1, 1); } P(O, [[17, 17], [22, 8], [24, 10], [20, 19], [16, 21]]); P('#ffd040', [[18, 17], [22, 10], [23, 11], [19, 18]]); },
  bin1: p => { p.R('#ffd8a8', 0, 0, 24, 24); for (let k = 0; k < 4; k++) p.R('#d8a878', 0, 5 + k * 5, 24, 1); const q = [[2, 4], [7, 8], [11, 6], [16, 14], [20, 19]]; for (let w = 5; w > 1; w -= 2) for (let k = 0; k < 4; k++) line(p, w === 5 ? O : '#f03048', ...q[k], ...q[k + 1], w); p.P(O, [[23, 23], [12, 22], [22, 11]]); p.P('#f03048', [[22, 22], [15, 21], [21, 14]]); },
  bin2: p => { const { R, E, P } = p; R('#b89ae0', 0, 0, 24, 24); R(O, 5, 18, 14, 6); R('#d8d0e0', 6, 19, 12, 5); P(O, [[8, 8], [16, 8], [17, 19], [7, 19]]); P('#a89cb8', [[9, 9], [15, 9], [16, 18], [8, 18]]); line(p, O, 15, 10, 21, 3, 4); line(p, '#a89cb8', 15, 10, 21, 3, 2); E(O, 12, 5, 4, 4.4); E('#c8bcd4', 12, 5, 3, 3.4); R('#e8e0f0', 13, 3, 1, 14); for (const x of [2, 21]) { R(O, x - 2, 18, 5, 6); E('#5a3424', x + 0.5, 18.5, 1.6, 1.8); R(x < 9 ? '#ffd040' : '#e8584c', x - 1, 20, 3, 4); } },
  'Schooling for everyone': ({ R, P }) => { R('#8ad0f0', 0, 0, 24, 24); R('#7ac060', 0, 19, 24, 5); P(O, [[1, 11], [12, 3], [23, 11]]); P('#d85a48', [[3, 10], [12, 4], [21, 10]]); R(O, 3, 10, 18, 11); R('#fff0c8', 4, 11, 16, 9); R(O, 10, 13, 4, 7); R('#a86a40', 11, 14, 2, 6); for (const x of [5, 16]) { R('#3a6aa0', x, 13, 3, 4); } R(O, 11, 0, 2, 4); R('#ffd040', 13, 0, 5, 3); },
  'Build new industry': ({ R, P, E }) => { R('#ffd8a0', 0, 0, 24, 24); for (const x of [3, 9]) { R(O, x, 5, 5, 12); R('#c86a50', x + 1, 6, 3, 11); E('#a89cb8', x + 5, 3, 4, 2.4); } R(O, 1, 14, 22, 9); R('#7a9ac0', 2, 15, 20, 7); for (const x of [13, 18]) P(O, [[x - 1, 15], [x - 1, 9], [x + 5, 15]]); for (let k = 0; k < 4; k++) R('#ffe490', 4 + k * 5, 17, 3, 3); },
  'Share wealth through socialism': ({ R, E }) => { R('#68b890', 0, 0, 24, 24); for (const x of [4, 12, 20]) { for (let k = 0; k < 3; k++) { E(O, x, 12 - k * 3, 4, 2.6); E('#ffc830', x, 12 - k * 3, 3, 1.7); E('#fff0a0', x, 11.6 - k * 3, 2, 0.8); } E(O, x, 18, 2.8, 3); E(['#8a5434', '#5e3826', '#a8683e'][(x / 8) | 0], x, 18, 1.9, 2.1); R(O, x - 4, 20, 8, 4); R(['#e8584c', '#fff0d8', '#4a7ad0'][(x / 8) | 0], x - 3, 21, 6, 3); } },
  'Lead the nonaligned nations': p => { const { R, P } = p; R('#fff0c8', 0, 0, 24, 24); R('#4a80d8', 0, 0, 8, 24); R('#e05048', 16, 0, 8, 24); P('#ffffff', [[1, 7], [4, 3], [7, 7]]); P('#ffffff', [[17, 7], [20, 3], [23, 7]]); R('#ffffff', 3, 7, 2, 12); R('#ffffff', 19, 7, 2, 12); man(p, 11, 23, '#2f9a5c'); R(O, 10, 1, 5, 8); R('#ffd040', 11, 2, 3, 2); R('#2f9a5c', 11, 4, 3, 3); },
  'Cocoa prices fall': p => { const { R, E } = p; R('#ffe0a8', 0, 0, 24, 24); E(O, 7.5, 12, 6.4, 9.4); E('#c8602c', 7.5, 12, 5.4, 8.4); E('#f09a48', 6, 10, 1.4, 6); R('#7a3420', 9, 5, 1, 14); R('#2f8a48', 6, 1, 3, 4); down(p, 17, 13); },
  'Western investors stay away': p => { const { R, E } = p; R('#a8d0e8', 0, 0, 24, 24); man(p, 6, 20, '#4a5478', '#f0c090'); R(O, 3, 4, 8, 3); R(O, 10, 15, 8, 7); R('#a86a40', 11, 16, 6, 5); R('#ffd040', 13, 16, 2, 2); R('#4a5478', 3, 20, 3, 4); R('#4a5478', 7, 20, 3, 4); p.P(O, [[13, 5], [18, 5], [18, 2], [23.6, 7], [18, 12], [18, 9], [13, 9]]); p.P('#f03048', [[14, 6], [19, 6], [19, 4], [22.4, 7], [19, 10], [19, 8], [14, 8]]); E('#fff', 0, 0, 0, 0); },
  'Rival parties block his plans': p => { const { R } = p; R('#c8dca0', 0, 0, 24, 24); man(p, 5, 13, '#e8584c'); man(p, 17, 13, '#4a7ad0', '#5e3826'); R(O, 0, 12, 24, 7); for (let k = 0; k < 6; k++) p.P(k % 2 ? '#ffffff' : '#f03048', [[k * 4 + 1, 13], [k * 4 + 5, 13], [k * 4 + 3, 18], [k * 4 - 1, 18]]); R(O, 3, 19, 3, 5); R(O, 18, 19, 3, 5); },
  'Missing supplies': p => { const { R, P } = p; R('#d8c8e8', 0, 0, 24, 24); P(O, [[2, 9], [6, 5], [18, 5], [22, 9]]); P('#5a3428', [[4, 9], [7, 6], [17, 6], [20, 9]]); R(O, 2, 9, 20, 13); R('#d8a060', 3, 10, 18, 11); R('#a87040', 3, 15, 18, 1); R('#ffffff', 9, 11, 6, 2); R('#ffffff', 13, 12, 2, 3); R('#ffffff', 11, 14, 2, 3); R('#ffffff', 11, 18, 2, 2); },
  'Badly run projects': p => { const { R, P } = p; R('#f0c0a0', 0, 0, 24, 24); R('#a88868', 0, 20, 24, 4); P(O, [[5, 21], [9, 3], [22, 7], [18, 22]]); P('#c8ccd8', [[6, 21], [10, 4], [21, 8], [17, 21]]); for (const [x, y] of [[11, 8], [16, 9], [10, 13], [15, 14]]) R('#4a5478', x, y, 3, 3); line(p, O, 14, 5, 12, 10, 1); line(p, O, 12, 10, 15, 13, 1); line(p, O, 15, 13, 11, 20, 2); for (const x of [1, 20]) R('#8a7a88', x, 19, 3, 2); },
  'Rival parties banned': p => { const { R } = p; R('#e8e0f0', 0, 0, 24, 24); for (const [x, c] of [[4, '#4a7ad0'], [11, '#f0a030'], [18, '#2f9a5c']]) { R(O, x - 1, 4, 2, 19); R(O, x, 4, 7, 7); R(c, x + 1, 5, 5, 5); } cross(p); },
  'Opponents jailed': p => { const { R, E } = p; R('#8a90a8', 0, 0, 24, 24); R('#707690', 0, 8, 24, 1); R('#707690', 0, 17, 24, 1); R(O, 3, 3, 18, 18); R('#2a3050', 4, 4, 16, 16); R('#4a5478', 7, 14, 10, 6); E('#7a4a30', 12, 10.5, 3.6, 4); R('#1a1424', 10, 10, 1, 1); R('#1a1424', 13, 10, 1, 1); for (const x of [6, 11, 16]) { R('#c8d0e0', x, 4, 2, 16); R('#6a7490', x + 1, 4, 1, 16); } },
  'Staged shows, made-up traditions': p => { const { R, P, E } = p; R('#ffe8a0', 0, 0, 24, 24); R('#a86a40', 0, 19, 24, 5); for (const s of [0, 1]) { const x = s ? 17 : 0; R(O, x, 0, 7, 20); for (let k = 0; k < 3; k++) R(k % 2 ? '#a82838' : '#e84850', x + (s ? 1 : 0) + k * 2, 0, 2, 19); } R('#e84850', 0, 0, 24, 3); P(O, [[7, 9], [17, 9], [15, 21], [9, 21]]); P('#d88a40', [[8, 10], [16, 10], [14, 20], [10, 20]]); E(O, 12, 9, 5.4, 2.6); E('#fff4dc', 12, 9, 4.4, 1.7); for (let k = 0; k < 3; k++) R('#2f9a5c', 9 + k * 2.4, 13, 1, 5); },
  'Rule through one party': p => { const { R } = p; R('#ffd8b0', 0, 0, 24, 24); for (const [x, s] of [[2, 0], [16, 0]]) { R(O, x, 13, 7, 9); R('#b8a898', x + 1, 14, 5, 3); void s; } R(O, 6, 3, 12, 20); R('#d83c48', 7, 4, 10, 10); R('#8a2438', 7, 15, 10, 3); R(O, 9, 19, 6, 4); R('#ffd8b0', 9, 20, 6, 4); STAR(p, 12, 9, 4.4, '#ffe070'); },
};
ICON['Giant statues of himself'] = ICON.bin2;
export const iconTex = (S, name) => canvasTex(S, 'cn_i_' + name, 28, 28, p => { p.R(O, 0, 0, 28, 28); p.R('#fff4d8', 1, 1, 26, 26); p.c.save(); p.c.translate(2, 2); p.c.beginPath(); p.c.rect(0, 0, 24, 24); p.c.clip(); (ICON[name] || ICON.bin0)(p); p.c.restore(); });
export const hasIcon = name => !!ICON[name];

// ---------- everything that moves ----------
export function propTex(S) {
  const T = (k, w, h, f) => canvasTex(S, k, w, h, f);
  for (let k = 0; k < 3; k++) for (const st of [0, 1]) { T(`cn_fish${k}_${st}`, 28, 22, p => fish(p, 15, 11, k, st)); T(`cn_bag${k}_${st}`, 40, 34, p => bag(p, k, st)); T(`cn_leap${k}_${st}`, 28, 22, p => fish(p, 15, 11, k, st, O, true)); }
  for (const k of [3, 4, 5]) for (const st of [0, 1]) T(`cn_bag${k}_${st}`, 40, 34, p => bag(p, k, st));
  for (let f = 0; f < OPEN; f++) T('cn_net' + f, 64, 56, p => { const o = [0.24, 0.46, 0.68, 0.87, 1][f]; web(p, 32, 34, o, [7, 11, 13, 11, 6][f], '#fffaf0', f * 0.12, 0.2); });
  T('cn_lie', 64, 40, p => web(p, 32, 20, 1, 1.5, '#f4ffff', 0.5, 0.2)); for (const f of [0, 1]) T('cn_sink' + f, 64, 40, p => web(p, 32, 21 + f * 3, 0.88 - f * 0.2, -2, f ? '#8ad8ec' : '#c0f0f4', 0.5 + f * 0.1, 0.16, '#20507a'));
  T('cn_ring', 76, 48, p => { ring(p, '#ffffff', 38, 24, 34, 20.5, 2, 0.95); ring(p, '#c8fff8', 38, 24, 29, 17, 1, 0.6, 7); }); T('cn_ringx', 76, 48, p => ring(p, '#ffffff', 38, 24, 34, 20.5, 1, 0.7));
  T('cn_aim', 64, 42, p => { ring(p, '#103a68', 32, 22, RX, RY, 2, 0.6, 6); ring(p, '#ffffff', 32, 21, RX, RY, 2, 0.95, 6); }); T('cn_aimon', 64, 42, p => { p.E('#ffffff', 32, 21, RX, RY, 0.16); ring(p, '#103a68', 32, 22, RX, RY, 2, 0.6); ring(p, '#fff6a0', 32, 21, RX, RY, 2, 1); });
  T('cn_crown', 34, 26, p => { const r = rng(3); for (let k = 0; k < 11; k++) { const a = k / 10 * 3.14, L = 8 + r() * 5; line(p, '#ffffff', 17 + Math.cos(a) * 11, 23 - Math.sin(a) * 3, 17 + Math.cos(a) * 14, 23 - Math.sin(a) * L - 3, 2); p.R('#c0f4f4', 17 + Math.cos(a) * 15, 20 - Math.sin(a) * (L + 4), 2, 2); } p.E('#ffffff', 17, 22, 13, 3, 0.7); });
  for (const v of ['s', 'f', 'b']) for (const st of [0, 1]) T(`cn_man_${v}${st}`, 22, 26, p => paddler(p, v, st)); T('cn_paddle', 7, 32, p => { p.R(O, 2, 0, 3, 22); p.R('#d8a060', 3, 1, 1, 21); p.P(O, [[1, 19], [6, 19], [7, 29], [3.5, 32], [0, 29]]); p.P('#e8b870', [[2, 20], [5, 20], [6, 29], [3.5, 31], [1, 29]]); p.R('#e0404c', 1, 25, 5, 2); });
  for (let n = 1; n <= 5; n++) T('cn_heap' + n, 30, 20, p => { const r = rng(n + 3), w = 4 + n * 1.6; p.E(O, 15, 17, w + 1.6, 2.4 + n * 1.2); for (let k = 0; k < 4 + n * 4; k++) { const a = r() * 6.28, q = Math.sqrt(r()), x = 15 + Math.cos(a) * q * w, y = 16.6 - Math.abs(Math.sin(a)) * q * (1.6 + n * 1.5); p.E('#3a5a80', x, y + 0.6, 3.6, 1.7); p.E(['#e8f4ff', '#c0d8ec', '#ffffff'][k % 3], x, y, 3, 1.2); p.R(KINDS[k % 3].col, x - 2, y - 1, 3, 1); } });
  T('cn_shade', 84, 44, p => { for (let k = 4; k; k--) p.E('#08305c', 42, 22, 30 + k * 2.6, 6 + k * 1.6, 0.12); }); T('cn_deep', 100, 48, p => { for (let k = 5; k; k--) p.E('#062a58', 50, 24, 18 + k * 6, 8 + k * 3, 0.075); }); T('cn_foam', 12, 6, p => { p.E('#ffffff', 6, 3, 5, 2, 0.7); p.E('#c8fff4', 6, 3, 3, 1, 0.6); });
  T('cn_gleam', 124, 66, p => { for (let k = 7; k; k--) p.E('#ffe880', 62, 33, 18 + k * 6, 9 + k * 3.2, 0.09); });
  // a sign on its little raft: a painted board with the fish it belongs to
  KINDS.forEach((k, i) => T('cn_sign' + i, SW + 4, 52, p => { const { R, A, E } = p, y = SH; E('#0c4a70', 54, 47, 40, 4, 0.35); for (const x of [16, 90]) { R(O, x, y, 4, 12); R('#a87048', x + 1, y, 2, 12); } R(O, 12, 41, 86, 7); for (let a = 0; a < 7; a++) { R(a % 2 ? '#c08850' : '#d8a468', 13 + a * 12, 42, 11, 4); R('#8a5838', 13 + a * 12, 45, 11, 1); } A('#1a0c30', 0.35, 2, 3, SW, SH); R(O, 0, 0, SW + 1, SH + 1); R(k.col, 1, 1, SW - 1, SH - 1); R(sh(k.col, 1.6), 1, 1, SW - 1, 1); R(sh(k.col, -1), 1, SH - 1, SW - 1, 1); R('#fff6e0', 3, 3, SW - 5, SH - 5); R('#ecd8b4', 3, SH - 4, SW - 5, 2); for (const x of [38, 54, 70]) fish(p, x, 38, i, x === 54 ? 1 : 0, O); }));
  T('cn_hot', SW + 14, SH + 12, p => { p.A('#ffe860', 0.4, 0, 2, SW + 13, SH + 8); p.A('#ffe860', 0.7, 3, 0, SW + 7, SH + 12); p.R('#fff8b8', 4, 3, SW + 5, SH + 5); });
  KINDS.forEach((k, i) => T('cn_float' + i, 7, 7, p => { p.E(O, 3.5, 3.5, 3.5, 3.5); p.E(k.col, 3.5, 3.5, 2.5, 2.5); p.R('#ffffff', 2, 2, 2, 1); }));
  T('cn_note', 430, 30, p => { const { R } = p; R(O, 1, 0, 428, 30); R(O, 0, 1, 430, 28); R('#fff8e6', 1, 1, 428, 28); R('#d8c8a8', 1, 27, 428, 2); R('#b0a090', 3, 3, 424, 1); });
  // light that plays on the bottom, foam at the beach, the big swell
  T('cn_light', 128, 128, p => { const r = rng(12), g = p.c, im = g.createImageData(128, 128), q = Array.from({ length: 22 }, () => [r() * 128, r() * 128]); for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) { let a = 1e9, b = 1e9; for (const [u, v] of q) { let dx = Math.abs(u - x), dy = Math.abs(v - y); if (dx > 64) dx = 128 - dx; if (dy > 64) dy = 128 - dy; const d = dx * dx + dy * dy * 3; if (d < a) { b = a; a = d; } else if (d < b) b = d; } const e = Math.sqrt(b) - Math.sqrt(a), k = (y * 128 + x) * 4; im.data[k] = 210; im.data[k + 1] = 255; im.data[k + 2] = 240; im.data[k + 3] = e < 1.6 ? 150 : e < 3.2 ? 70 : 0; } g.putImageData(im, 0, 0); });
  for (const f of [0, 1]) T('cn_surf' + f, 512, 9, p => { const r = rng(f + 6); for (let x = 0; x < 512; x++) { const y = 3 + Math.sin(x * 0.0245 * (f + 1)) * 1.4 + Math.sin(x * 0.11) * 1; p.R('#ffffff', x, y, 1, 1 + (Math.sin(x * 0.19) > 0.2 ? 1 : 0)); if (r() < 0.5) p.A('#ffffff', 0.6, x, y + 2 + r() * 2, 2, 1); } });
  T('cn_swell', 480, 34, p => { const r = rng(2); for (let x = 0; x < 480; x++) { const y = 8 + Math.sin(x * 0.026) * 2.4 + Math.sin(x * 0.09) * 1; p.A('#e8fffa', 0.95, x, y, 1, 2); p.A('#b0f8ee', 0.8, x, y + 2, 1, 2); p.A('#6adfe2', 0.7, x, y + 4, 1, 4); p.A('#38b4d4', 0.6, x, y + 8, 1, 5); p.A('#1f86bc', 0.5, x, y + 13, 1, 5); p.A('#0c3c78', 0.42, x, y + 18, 1, 5); p.A('#0c3c78', 0.2, x, y + 23, 1, 4); if (x % 7 < 2) p.A('#d8fff8', 0.4, x, y + 5 + (x * 3) % 9, 1, 5); if (r() < 0.35) p.A('#ffffff', 0.9, x, y - 1 - r() * 3, 2, 2); if (r() < 0.2) p.A('#ffffff', 0.5, x, y + 4 + r() * 7, 1, 2); } });
  // the beach: fishers who pull in their long net, a flag, birds
  for (const f of [0, 1]) T('cn_pull' + f, 68, 30, p => { for (let k = 0; k < 60; k++) p.R('#fff0c8', k, 17 + (f ? 0 : 1) - k * 0.02, 1, 1); [1, 4, 0, 3].forEach((n, k) => small(p, 13 + k * 15, 28, FOLK[n], 1 + (k + f) % 2)); });
  for (let f = 0; f < 3; f++) T('cn_flag' + f, 22, 15, p => { for (let x = 0; x < 19; x++) { const y = 1.5 + Math.sin(x * 0.42 + f * 2.1) * (x / 14); p.R(O, x + 1, y - 1, 1, 13); p.R('#d8242c', x + 1, y, 1, 4); p.R('#ffd020', x + 1, y + 4, 1, 4); p.R('#1c8a48', x + 1, y + 8, 1, 3); } p.R(O, 20, 1, 1, 12); STAR(p, 10.5, 7.5 + Math.sin(10 * 0.42 + f * 2.1) * 0.7, 3, '#120a18'); }); T('cn_pole', 3, 26, p => { p.R(O, 0, 0, 3, 26); p.R('#fff4dc', 1, 0, 1, 26); });
  for (const f of [0, 1]) T('cn_bird' + f, 17, 9, p => { const w = f ? '#ffffff' : '#f4f8ff', y = f ? 2 : 6; line(p, '#5a6a90', 1, y + 1, 7, 4, 2); line(p, '#5a6a90', 15, y + 1, 9, 4, 2); line(p, w, 1, y, 7, 3, 2); line(p, w, 15, y, 9, 3, 2); p.R(w, 6, 3, 5, 2); p.R('#ff9a40', 11, 4, 2, 1); });
}
// ---------- small pictures for the story pages, 116 by 92 ----------
export const pageTex = (S, i) => canvasTex(S, 'cn_page' + i, 116, 92, p => { const { R } = p, c = p.c; R(O, 0, 0, 116, 92); R('#fff4d8', 1, 1, 114, 90); R(['#58a0c8', '#d89a68', '#9a80c8'][i], 3, 3, 110, 86); c.imageSmoothingEnabled = false; [['Schooling for everyone', 'Build new industry'], ['Cocoa prices fall', 'Badly run projects'], ['Giant statues of himself', 'Opponents jailed']][i].forEach((n, k) => { iconTex(S, n); c.drawImage(S.textures.get('cn_i_' + n).getSourceImage(), 6 + k * 48, 6 + k * 24, 56, 56); }); });
export function paintAll(S) { propTex(S); sceneTex(S, 0); sceneTex(S, 1); canoeTex(S, 0); canoeTex(S, 1); }      // for the test that times the art

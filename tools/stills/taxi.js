// One still picture for Taxis of Paris (chapter 22, September 1914). D judges it before anything is built. Seen from behind the taxi, down a long
// wet avenue. Light plan: one huge moon at the end of the street behind the Eiffel Tower, everything else deep blue, and small amber lamps.
import { canvasTex, mixc, rng } from '../../src/fight/paint.js';
import { heroKey } from '../../src/core/skin.js';
import { sheetFor, heroFrame } from '../../src/core/heroanim.js';
const VX = 240, HY = 128, CAM = 140, ROAD = 215, WALL = 292, INK = '#080c1c', AMB = '#ffc468', MOON = [240, 86, 54];

function sky({ R, E }) {
  const C = ['#0a1230', '#101c44', '#182c5c', '#234474', '#34608c', '#5084a0', '#7ca8b0'], r = rng(8); for (let y = 0; y < 140; y++) { const q = Math.min(5.99, y / 128 * 6), i = Math.floor(q); R(mixc(C[i], C[i + 1], Math.round((q - i) * 6) / 6), 0, y, 480, 1); }
  for (let i = 0; i < 60; i++) R(['#4c6c9c', '#8cacd0', '#e8f0ff'][Math.floor(r() * 3)], r() * 480, r() * 70);
  const [x, y, m] = MOON; for (let i = 9; i > 0; i--) E('#a8d0e0', x, y, m + i * 9, m + i * 8, 0.04); for (let v = -m; v <= m; v++) { const h = Math.round(Math.sqrt(m * m - v * v)); R(mixc('#fff8e0', '#ffe0a4', Math.round((v + m) / (m * 2) * 7) / 7), x - h, y + v, h * 2, 1); }
  for (const [a, b, w, h] of [[-22, -20, 12, 8], [-8, -32, 7, 4], [20, -14, 9, 6], [30, 8, 7, 9], [-32, 6, 6, 9], [12, -36, 5, 3], [24, 24, 9, 4]]) E('#f0cc98', x + a, y + b, w, h, 0.5);
  for (const [a, b, w, h] of [[120, 52, 150, 5], [176, 58, 110, 4], [352, 66, 170, 6], [310, 72, 100, 4], [236, 116, 130, 4]]) { E('#1c3460', a, b, w / 2, h / 2 + 1, 0.9); E('#c8d8d4', a, b - 1.4, w / 2.3, h / 3.4, 0.7); }
}
function eiffel({ R }) {
  const cx = 240, top = 20, base = 130, w = y => { const t = (y - top) / (base - top); return 1 + 30 * Math.pow(t, 2.7) + t * 2.4; }; const D = '#14244c', L = '#ffe8b8';
  for (let y = top; y < base; y++) { const h = w(y), t = (y - top) / (base - top), leg = t < 0.5 ? h : Math.max(4, h * 0.42); for (let x = -Math.ceil(h); x <= Math.ceil(h); x++) { const a = Math.abs(x); if (a > h) continue; const solid = a > h - 1.6 || (t >= 0.5 && Math.abs(a - (h - leg)) < 1), inLeg = a > h - leg; if (!inLeg && !(t > 0.72 && t < 0.78)) continue; if (solid || ((x + y) % 5 === 0) || ((x - y + 500) % 5 === 0) || t < 0.3) R(D, cx + x, y); } if (y % 2) R(L, cx - Math.ceil(h), y, 1, 1); }
  for (const [y, x] of [[54, 6], [55, 6], [86, 13], [87, 14], [88, 14], [109, 23], [110, 24], [111, 24], [112, 24]]) R(D, cx - x, y, x * 2 + 1, 1); R(L, cx - 6, 53, 12, 1); R(L, cx - 13, 85, 26, 1); R(L, cx - 23, 108, 46, 1); R(D, cx, 10, 1, 12);
  for (let x = -17; x <= 17; x++) R(D, cx + x, 113 + Math.round(x * x * 0.045), 1, 2);
}
// ---------- the street ----------
// Everything is drawn from its place in the street (meters): X across, Y away from us, Z up. Each thing has a few flat colors and hard edges.
const F = 360, EYE = 3, sx = (X, Y) => Math.round(VX + F * X / Y), sy = (Z, Y) => Math.round(HY - F * (Z - EYE) / Y);
const at = (off, z) => [Math.round(VX + off / z), Math.round(HY + CAM / z)];
const N = ['#0c1230', '#18204a', '#263468', '#3a4e88', '#5876a8', '#8cb0c4', '#dcecdc'], W = ['#3a2448', '#6c3c50', '#a86050', '#e09858', '#ffd080', '#fff4c0'], ROOF = ['#0e1634', '#1c2a54', '#2c4274', '#4c6c98', '#a4c8d0'];
const LIT = { front: [N[2], N[3], N[1], N[4]], side: [N[4], N[5], N[3], N[6]] };       // wall, its light edge, its shadow, its brightest line
const pane = (p, x, y, w, h, on) => { const { R } = p; R(N[0], x - 1, y - 1, w + 2, h + 2); if (on) { R(W[3], x, y, w, h); R(W[4], x, y, w, Math.ceil(h * 0.55)); R(W[5], x + 1, y + 1, Math.max(1, (w >> 1) - 2), 3); } else { R('#141c40', x, y, w, h); R(N[3], x + 1, y + 1, 2, Math.max(2, h >> 2)); R(N[2], x + 3, y + 3, 2, h >> 2); } R(on ? W[1] : N[2], x + (w >> 1), y, 1, h); R(on ? W[1] : N[2], x, y + Math.round(h * 0.36), w, 1); };
const rail = (p, x, y, w) => { const { R } = p; R(N[0], x, y - 9, w, 1); for (let q = x + 1; q < x + w - 1; q += 3) R(N[0], q, y - 8, 1, 8); for (let q = x + 4; q < x + w - 5; q += 12) { R(N[0], q, y - 6, 5, 1); R(N[0], q, y - 3, 5, 1); } R(N[5], x, y, w, 1); R(N[3], x, y + 1, w, 2); R(N[0], x, y + 3, w, 1); for (let q = x + 4; q < x + w - 3; q += 14) { R(N[3], q, y + 4, 4, 3); R(N[1], q + 3, y + 4, 1, 3); } };
// the front of a corner house, facing us. x0 to x1 on the screen, ground at y = 164.
function front(p, x0, x1, seed, shop) {
  const { R, E } = p, r = rng(seed), G = 164, w = x1 - x0, bay = 27, on = (f, b) => shop.lit.includes(f * 10 + b), n = Math.ceil(w / bay), at0 = shop.left ? x1 - 8 : x0 + 8, bx = b => (shop.left ? at0 - 17 - b * bay : at0 + b * bay);
  R(N[2], x0, 38, w, G - 38); for (let i = 0; i < 70; i++) { const x = x0 + r() * w, y = 46 + Math.floor(r() * 17) * 4; R(r() < 0.5 ? N[1] : '#304078', x, y, 3 + r() * 5, 1); }
  for (const y of [82, 118]) { R(N[4], x0, y, w, 1); R(N[3], x0, y + 1, w, 2); R(N[1], x0, y + 3, w, 1); }
  for (let b = 0; b < n; b++) for (const [f, y] of [[2, 50], [1, 87]]) { const x = bx(b); R(N[4], x - 3, y - 5, 23, 1); R(N[3], x - 2, y - 4, 21, 2); R(N[1], x - 2, y - 2, 21, 1); for (const q of [x - 5, x + 18]) { R('#2c5878', q, y, 5, 25); R('#48809c', q, y, 1, 25); for (let k = 2; k < 24; k += 3) R('#1c3c60', q + 1, y + k, 4, 1); } pane(p, x + 1, y, 15, 26, on(f, b)); }
  rail(p, x0, 114, w); rail(p, x0, 78, w); for (let b = 0; b < n; b++) for (const [f, y] of [[2, 69], [1, 105]]) if (on(f, b)) { const x = bx(b) + 1; for (let q = x0 + 1; q < x0 + w - 1; q += 3) if (q >= x && q < x + 15) R(W[0], q, y + 1, 1, 8); }
  // big stone blocks down the corner
  const cx = shop.left ? x1 - 6 : x0; for (let y = 42; y < 122; y += 8) { const k = (y >> 3) % 2 ? 6 : 4; R(N[3], shop.left ? x1 - k : cx, y, k, 7); R(N[5], shop.left ? x1 - 1 : cx, y, 1, 7); R(N[4], shop.left ? x1 - k : cx, y, k, 1); }
  // cornice, slate roof with round-topped windows, chimneys
  R(N[0], x0 - 3, 43, w + 6, 1); R(N[3], x0 - 3, 39, w + 6, 4); R(N[6], x0 - 3, 38, w + 6, 1); for (let q = x0; q < x1; q += 5) R(N[1], q, 41, 2, 2);
  for (let j = 0; j < 27; j++) { const k = Math.round(j * 0.3), a = shop.left ? x0 : x0 + k, b = shop.left ? x1 - k : x1; R(ROOF[1], a, 37 - j, b - a, 1); for (let q = a + ((j >> 2) % 2) * 3; q < b; q += 6) if (j % 4 === 0) R(ROOF[2], q, 37 - j, 4, 1); R(ROOF[4], shop.left ? b - 1 : a, 37 - j); } R(ROOF[4], shop.left ? x0 : x0 + 8, 10, w - 8, 1); R(ROOF[3], shop.left ? x0 : x0 + 8, 11, w - 8, 1);
  for (let b = 0; b < n; b++) { const x = bx(b) + 1; R(N[0], x - 2, 16, 19, 22); R(N[3], x - 1, 18, 17, 20); R(N[5], x - 1, 17, 17, 1); E(N[3], x + 7.5, 18, 8, 4); E(N[5], x + 7.5, 16, 7, 2); E(N[3], x + 7.5, 18, 7, 3); pane(p, x + 3, 20, 9, 16, on(3, b)); }
  for (const q of shop.chim) { R(N[0], q - 1, -1, 16, 12); R('#5c3454', q, 0, 14, 10); R('#84505c', q, 0, 3, 10); R(N[5], q - 1, 0, 16, 1); }
  // the shop: wide panes, a sign board, and an awning that sticks out over the pavement
  R(shop.dark, x0, 122, w, 42); R(shop.wood, x0, 122, w, 8); R(shop.hi, x0, 122, w, 1); for (let b = 0; b < n; b++) { const x = bx(b) - 2; R(N[0], x - 1, 133, 23, 31); if (shop.open) { R(W[3], x, 134, 21, 23); R(W[4], x, 134, 21, 15); R(W[5], x + 2, 136, 8, 4); R(W[2], x, 152, 21, 5); for (const [q, h] of [[3, 9], [13, 11]]) { E(W[1], x + q + 2, 157 - h, 2.6, 2.6); R(W[1], x + q, 158 - h, 5, h - 1); } } else { R('#141c40', x, 134, 21, 23); R(N[2], x + 3, 136, 3, 12); R(N[2], x + 7, 136, 1, 9); } R(shop.wood, x, 157, 21, 7); R(shop.hi, x, 157, 21, 1); R(shop.wood, x + 10, 134, 1, 23); }
  for (let q = x0; q < x1; q++) { const s = Math.floor((q - x0) / 7) % 2; for (let j = 0; j < 12; j++) R(s ? shop.a[j < 2 ? 0 : j < 9 ? 1 : 2] : shop.b[j < 2 ? 0 : j < 9 ? 1 : 2], q, 130 + j); if ((q - x0) % 7 > 0 && (q - x0) % 7 < 6) R(s ? shop.a[2] : shop.b[2], q, 142, 1, 2); } R(N[0], x0, 129, w, 1);
}
// the long side of a house going away down the avenue. The moon shines on these walls.
function side(p, s, X, Y0, Y1, floors, bays, seed, on) {
  const { R, P } = p, r = rng(seed), q = (c, a, b, z0, z1, d = 0) => { const x = s * (X - d); P(c, [[sx(x, a), sy(z1, a)], [sx(x, b), sy(z1, b)], [sx(x, b), sy(z0, b)], [sx(x, a), sy(z0, a)]]); }, L = Y1 - Y0, H = 4 + floors * 3, far = Y0 > 45, C = far ? ['#4c6c98', '#7898b4', '#38508a', '#a8c4cc'] : [N[4], N[5], N[3], N[6]];
  q(N[0], Y0, Y1, 0, H + 0.2); q(C[0], Y0 + 0.1, Y1 - 0.1, 0, H); q(C[2], Y0 + 0.1, Y1 - 0.1, 0, 3.6); for (let i = 0; i < bays; i++) { const u = Y0 + L * (i + 0.24) / bays, v = Y0 + L * (i + 0.76) / bays; q(N[0], u, v, 0.4, 3); for (let f = 0; f < floors; f++) { const l = on.includes(f * 10 + i); q(l ? W[4] : '#1c2850', u, v, 4.6 + f * 3, 6.6 + f * 3); } }
  for (const z of [4, 4 + (floors - 1) * 3]) { q(N[1], Y0, Y1, z, z + 0.9, 0.5); q(C[3], Y0, Y1, z + 0.95, z + 1.15, 0.5); q(C[1], Y0, Y1, z - 0.2, z, 0.5); } q(C[3], Y0, Y1, H, H + 0.35, 0.5); q(far ? '#2c4878' : ROOF[2], Y0, Y1, H + 0.35, H + 2.6); for (let i = 0; i < bays; i++) { const u = Y0 + L * (i + 0.28) / bays, v = Y0 + L * (i + 0.72) / bays; q(C[1], u, v, H + 0.6, H + 2); } q(ROOF[4], Y0, Y1, H + 2.5, H + 2.7); void r; void R;
}
// a plane tree: round clumps of leaves in four greens, the moon side lightest, with loose leaves round the edge
function tree(p, X, Y, k, seed) {
  const { R, E } = p, r = rng(seed), s = 12 * 30 / Y * k / 12, x = sx(X, Y), y = sy(0.16, Y), top = y - 62 * s, lx = X < 0 ? 1 : -1, C = ['#0c1a30', '#16384a', '#24585c', '#4c8c7c', '#a8d0a8'];
  E(N[1], x, y, 13 * s, 3 * s); R(N[0], x - 4 * s, top, 8 * s, y - top); R('#4c3c58', x - 3 * s, top, 6 * s, y - top); R('#8c7480', x + (lx > 0 ? 2 : -3) * s, top, Math.max(1, s), y - top); const B = [[0, -22, 20], [-19, -9, 15], [19, -10, 15], [-9, -4, 15], [10, -3, 14], [-10, -30, 13], [12, -29, 13]].map(([a, b, c]) => [x + a * s, top + b * s, c * s]);
  const D = []; for (const [a, b, c] of B) for (let i = 0; i < 9; i++) { const t = r() * 6.28, d = Math.sqrt(r()) * c * 0.95; D.push([a + Math.cos(t) * d, b + Math.sin(t) * d * 0.86, c * (0.2 + r() * 0.2)]); } D.sort((u, v) => v[1] - u[1] || u[0] - v[0]);
  // each clump: a dark underside, a body, a lit cap toward the moon. Flat shades only.
  for (const [a, b, c] of D) E(C[0], a, b, c + 2, c * 0.8 + 2); for (const [a, b, c] of D) { E(C[0], a, b + 1.5, c + 0.5, c * 0.8); E(C[1], a, b, c, c * 0.75); E(C[2], a + lx * c * 0.22, b - c * 0.24, c * 0.7, c * 0.46); const top2 = b < top - 8 * s || (lx * (a - x)) > 14 * s; if (top2 && c > 2.4) { R(C[3], a + lx * c * 0.3 - c * 0.35, b - c * 0.6, c * 0.8, 1); if (r() < 0.45) R(C[4], a + lx * c * 0.45, b - c * 0.72, 2, 1); } }
}
function lamp(p, X, Y) {
  const { R, E } = p, s = 30 / Y, x = sx(X, Y), y = sy(0.16, Y), h = Math.round(54 * s), n = v => Math.max(1, Math.round(v * s)), t = y - h; for (const [q, a] of [[26, 0.07], [18, 0.1], [11, 0.16]]) E('#ffb860', x, t - 4 * s, q * s, q * s, a);
  R(N[0], x - n(2) , t, n(2) * 2, h); R(N[4], x + (X < 0 ? n(2) - 1 : -n(2)), t, 1, h); R(N[0], x - n(5), y - n(7), n(5) * 2, n(7)); R(N[3], x - n(5), y - n(7), n(5) * 2, 1); R(N[0], x - n(4), y - n(26), n(4) * 2, n(2)); R(N[0], x - n(6), t - n(12), n(6) * 2, n(13)); R(W[4], x - n(4), t - n(11), n(4) * 2, n(10)); R(W[5], x - n(2), t - n(9), n(2) * 2, n(6)); R(N[0], x - n(7), t - n(14), n(7) * 2, n(2)); R(N[5], x - n(7), t - n(14), n(7) * 2, 1); R(N[0], x - n(3), t - n(17), n(3) * 2, n(3));
}
// wet cobbles: rows of stones get closer with distance. Only some stones are picked out, so the road stays calm.
function road(p) {
  const { R } = p, r = rng(21), C = ['#0e1636', '#18244c', '#223262', '#344c80', '#6488a4']; R(C[1], 0, 140, 480, 130); const X = (d, y) => VX + d * (y - HY) / EYE;
  for (let y = 130; y < 270; y++) { const a = Math.round(X(-6.5, y)), b = Math.round(X(6.5, y)), k = (y - HY) / 142; R(N[2], 0, y, 480, 1); R(C[1], a, y, b - a, 1); const w = Math.max(1, Math.round(4 * k + 1)); R(N[5], a - w, y, w, 1); R(N[5], b, y, w, 1); R(N[0], a, y, Math.max(1, Math.round(3 * k)), 1); R(N[0], b - Math.max(1, Math.round(3 * k)), y, Math.max(1, Math.round(3 * k)), 1); }
  for (let y = 144, i = 0; y < 270; i++) { const k = (y - HY) / 142, h = Math.max(2, Math.round(11 * k)), sw = 0.62; for (let j = -11; j < 11; j++) { const d = (j + (i % 2) * 0.5) * sw, x0 = Math.round(X(d, y + h / 2)), x1 = Math.round(X(d + sw, y + h / 2)); if (d < -6.2 || d + sw > 6.2) continue; const q = r(); if (q < 0.5) R(C[2], x0 + 1, y + 1, x1 - x0 - 1, h - 1); if (q < 0.17) { R(C[3], x0 + 1, y + 1, x1 - x0 - 2, 1); } if (k > 0.25) { R(C[0], x0 + 1, y + h - 1, x1 - x0 - 1, 1); R(C[0], x0, y + 1, 1, h - 2); } } y += h; }
  // paving stones on both sides
  for (const [y, h] of [[172, 1], [182, 1], [196, 2], [214, 2], [238, 2]]) { R(N[1], 0, y, X(-7, y), h); R(N[1], X(7, y), y, 480, h); } for (const s of [-1, 1]) for (const d of [8.6, 10.6, 12.8]) for (let y = 166; y < 270; y++) { const x = X(s * d, y); if (x > 0 && x < 480) R(N[1], x, y); }
  // light lying on the wet stones: broken bars, the moon in the middle and a lamp on each side
  // (a wet street mirrors a light straight down the picture, never along the road)
  const bars = (x, y0, y1, w0, w1, cols) => { for (let y = y0; y < y1; y += 2 + (y > 200 ? 1 : 0)) { const t = (y - y0) / (y1 - y0), w = w0 + (w1 - w0) * t; if (r() < 0.12) continue; const l = w * (0.55 + r() * 0.45), o = (r() - 0.5) * w * 0.35; R(cols[t < 0.3 ? 0 : t < 0.65 ? 1 : 2], x - l / 2 + o, y, l, 1 + (y > 200 ? 1 : 0)); if (r() < 0.6 && l > 8) R(cols[t < 0.45 ? 0 : 1], x - l * 0.2 + o, y, l * 0.4, 1); } };
  bars(240, 137, 262, 26, 96, ['#fff0c0', '#b8b4a4', '#5c6c90']); for (const q of [105, 375]) bars(q, 176, 246, 9, 20, [W[4], W[2], '#54385c']);
}
// a French soldier of 1914: long blue coat, red trousers, red cap
function soldier(p, x, y, wave, flip) {
  const cells = new Map(), q = (c, a, b, w, h) => { for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) cells.set((a + i) + ',' + (b + j), c); };
  // rifle on the far shoulder, then pack, legs, long coat with its front corners buttoned back, head, cap
  for (let i = 0; i < 25; i++) q(i < 14 ? '#7c4c38' : '#8ca0b4', -5 - (i >> 3), -14 - i, 1 + (i < 5 ? 1 : 0), 1); q('#5c4438', -7, -24, 4, 9); q('#a88868', -7, -24, 4, 2); q('#c8b088', -7, -26, 4, 2);
  q('#b83440', -3, -11, 3, 8); q('#e05850', -1, -11, 1, 7); q('#b83440', 1, -11, 3, 8); q('#e05850', 3, -11, 1, 7); q('#241c30', -3, -3, 4, 3); q('#241c30', 1, -3, 5, 3); q('#4c4458', 3, -3, 2, 1);
  q('#3458a8', -3, -24, 7, 10); q('#22387c', -4, -23, 2, 14); q('#3458a8', -3, -14, 3, 6); q('#22387c', -4, -13, 2, 5); q('#3458a8', 2, -14, 3, 4); q('#6c94d8', 3, -23, 1, 12); q('#6c94d8', -1, -24, 5, 1); q('#5c3c30', -4, -15, 9, 1); q('#e0b860', 1, -15, 1, 1); for (const b of [-22, -19]) q('#e0b860', 1, b, 1, 1);
  if (wave) { q('#3458a8', 4, -26, 2, 4); q('#6c94d8', 6, -31, 2, 6); q('#3458a8', 5, -28, 2, 4); q('#f4cca4', 6, -34, 2, 3); } else { q('#22387c', 4, -23, 2, 4); q('#3458a8', 5, -20, 2, 5); q('#f4cca4', 5, -15, 2, 2); }
  q('#d89c78', -1, -26, 4, 2); q('#f4cca4', -2, -32, 6, 6); q('#d89c78', -2, -32, 2, 6); q('#f4cca4', 4, -30, 1, 2); q('#241c30', 2, -31, 1, 2); q('#5c3828', -2, -32, 1, 3); q('#5c3828', 2, -28, 3, 1); q('#c83848', -2, -36, 6, 4); q('#f07468', -2, -36, 6, 1); q('#8c2438', -2, -35, 2, 3); q('#241c30', 3, -33, 3, 1); q('#e0b860', -2, -33, 5, 1);
  const { R } = p, X = a => (flip ? x - a : x + a); for (const k of cells.keys()) { const [a, b] = k.split(',').map(Number); for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!cells.has((a + u) + ',' + (b + v))) R(INK, X(a + u), y + b + v); } for (const [k, c] of cells) { const [a, b] = k.split(',').map(Number); R(c, X(a), y + b); }
}
// the taxi from behind: a red Renault with a closed cabin for riders and the driver out in front on the right
function taxi(S, p, x, y) {
  const { R, E, A, c } = p, B = (col, a, b, w, h) => { R(INK, x + a - 1, y + b - 1, w + 2, h + 2); R(col, x + a, y + b, w, h); }, r = rng(2);
  for (let i = 5; i > 0; i--) E('#04081a', x, y - 1, 34 + i * 5, 4 + i, 0.24);
  // the driver leans out to see the road
  const k = heroKey(S, 'knight', 0), sh = sheetFor(S, k), f = S.textures.getFrame(sh || k, sh ? heroFrame(6, 0) : undefined); c.imageSmoothingEnabled = false; c.drawImage(f.source.image, f.cutX, f.cutY, f.cutWidth, f.cutHeight, x + 38 - Math.round(f.cutWidth / 2), y - 74, f.cutWidth, f.cutHeight); for (let i = 0; i < 22; i++) { const yy = -47 - Math.round(Math.sin(i / 21 * 2.7) * 5); R(INK, x + 28 + i, y + yy - 1, 1, 30); R('#1c2444', x + 28 + i, y + yy, 1, 28); R('#8ca8c4', x + 28 + i, y + yy, 1, 1); } B('#ffe0a0', 47, -53, 4, 6); R('#fff8dc', x + 48, y - 52, 2, 3);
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
// taxis farther up the avenue: only a dark box, two red lamps and the glow in front
function farTaxi({ R, E }, off, z) {
  const [x, y] = at(off, z), s = 1 / z, w = Math.round(33 * s), h = Math.round(82 * s), n = v => Math.max(1, Math.round(v * s)); E(AMB, x, y - 7 * s, w * 2.1, 8 * s, 0.22); E('#04081a', x, y, w * 1.4, 4 * s, 0.6);
  for (const q of [-1, 1]) { const X = q < 0 ? x - n(43) : x + n(34); R(INK, X - 1, y - n(33), n(9) + 2, n(33)); R('#3c4460', q < 0 ? X : X + n(9) - 1, y - n(29), 1, n(25)); } R(INK, x - n(34), y - n(15), n(68), n(3));
  R(INK, x - w - 1, y - n(48), w * 2 + 2, n(29)); R('#c03840', x - w, y - n(47), w * 2, n(26)); R('#f05c50', x - w, y - n(47), w * 2, 1); R('#802030', x - w, y - n(27), w * 2, n(6)); R('#f0ece0', x - n(11), y - n(37), n(22), n(8)); const u = w - n(3); R(INK, x - u - 1, y - n(79), u * 2 + 2, n(32)); R('#6c2036', x - u, y - n(78), u * 2, n(31)); R('#ffb850', x - n(20), y - n(72), n(40), n(20)); for (const q of [-1, 1]) { R('#c83440', x + q * n(10) - n(5), y - n(65), n(10), n(6)); R('#a06040', x + q * n(10) - n(5), y - n(59), n(10), n(7)); }
  R(INK, x - w - 2, y - n(83), w * 2 + 4, n(5)); R('#d8ecec', x - w - 1, y - n(83), w * 2 + 2, 1); R('#6c5444', x - n(24), y - n(91), n(48), n(8)); R('#dccca8', x - n(24), y - n(91), n(48), 1); for (const q of [-1, 1]) { E('#ff5040', x + q * w * 0.85, y - n(43), 5, 5, 0.25); R('#ff8068', x + q * w * 0.85 - 1, y - n(45), Math.max(2, n(4)), Math.max(2, n(5))); }
}
export const still = S => canvasTex(S, 'still_taxi', 480, 270, p => {
  const { R, E, A } = p; sky(p); eiffel(p); for (let x = 160; x < 320; x++) { const h = 4 + Math.abs(Math.sin(x * 0.21) * 3 + Math.sin(x * 0.53) * 2.4); R('#1c3a60', x, 131 - h, 1, h + 12); R('#4c7c94', x, 131 - h); } road(p);
  side(p, -1, 11, 52, 74, 2, 6, 3, [12, 4]); side(p, 1, 11, 52, 74, 3, 6, 4, [1, 23]); for (const s of [-1, 1]) { tree(p, s * 8.6, 62, 1.15, 11 + s); lamp(p, s * 7.4, 56); }
  side(p, -1, 11, 30, 46, 3, 5, 5, [12, 3, 21]); side(p, 1, 11, 30, 46, 3, 5, 6, [1, 14, 22]); front(p, 0, 108, 7, { left: true, lit: [21, 10, 32], chim: [18, 74], dark: '#122038', wood: '#24504c', hi: '#5c9880', a: ['#7cb49c', '#3c7c70', '#24504c'], b: ['#7cb49c', '#3c7c70', '#24504c'] });
  front(p, 372, 480, 9, { left: false, open: true, lit: [20, 12, 31], chim: [396, 448], dark: '#3a1c34', wood: '#7c2c3c', hi: '#e07868', a: ['#ffb09c', '#d84848', '#8c2c44'], b: ['#fff8e4', '#e8d4c0', '#a88c98'] });
  for (const x of [0, 372]) for (let y = 0; y < 122; y += 1) A('#5c84b0', 0.2, x, y, 108, 1); for (const x of [0, 372]) A('#5c84b0', 0.08, x, 122, 108, 42);
  // the warm light of the cafe on the pavement
  for (let y = 165; y < 176; y++) for (let i = 0; i < 5; i++) { const x = 384 + i * 22 + (y * 7) % 5; R(y < 169 ? W[3] : W[2], x, y, 12 - (y - 165), 1); y += i === 4 ? 1 : 0; } for (const s of [-1, 1]) lamp(p, s * 7.4, 38);
  farTaxi(p, 60, 4.4); farTaxi(p, -140, 2.75); for (const s of [-1, 1]) lamp(p, s * 8.6, 23); tree(p, -13.4, 22, 1, 31); soldier(p, 372, 186, false, true); soldier(p, 348, 193, true, true);
  for (const [w, h, a] of [[70, 20, 0.08], [50, 14, 0.12]]) E(AMB, VX - 6, 188, w, h, a); taxi(S, p, VX - 6, 262); void LIT;
});

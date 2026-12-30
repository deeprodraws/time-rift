// Save the City (chapter 26): an airfield in the middle of West Berlin during the blockade.
//
// Two whole paintings of the same place: a burning summer sunset and a deep winter night under the moon. The game
// fades between them. The sun and the moon stand behind the city, so walls are dark, every top edge catches the
// light, and the wet ground really mirrors what is above it (mirror() copies the picture upside down). The windows
// are their own layer: they go out one by one when the coal runs low, so the city itself is the coal meter.
import { canvasTex, sh, mixc, rgb, rng, LINE } from '../../fight/paint.js';
import { makePerson } from '../../core/people.js';

const O = LINE;
export const POWER = { x: 418, y: 142 }, BAKERY = { x: 424, y: 214 }, LAMP = { x: 30, y: 146 }, STAND = { x: 214, y: 128 }, PADS = { coal: { x: 50, y: 182 }, food: { x: 50, y: 212 } };     // the feet of things
const hash = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const noise = (x, y, s) => { x /= s; y /= s; const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v; };
const at = (ramp, i) => ramp[Math.max(0, Math.min(ramp.length - 1, Math.round(i)))];
const along = (ramp, t) => { t = Math.max(0, Math.min(0.9999, t)) * (ramp.length - 1); const i = Math.floor(t); return mixc(ramp[i], ramp[i + 1], Math.round((t - i) * 6) / 6); };
const HZ = 103;                                                               // where the city stands

const MOOD = [
  { sky: ['#2a2466', '#4a3288', '#86449a', '#cc5a90', '#f58474', '#ffb468', '#ffe09a'], far: ['#b8608c', '#d87a80', '#f09a78'], wall: ['#2c1f52', '#3a285e', '#4c3068', '#643c70'], rim: '#ffc078', hot: '#fff0c0', cloud: ['#7a4494', '#d8648c', '#ffc890'], ground: ['#2e2450', '#40305e', '#58406c', '#745478', '#946c80'], wetK: 0.62 },
  { sky: ['#070b2c', '#0e1644', '#182660', '#26407e', '#3c619c', '#5e88b6', '#94b8d0'], far: ['#22366c', '#2c477e', '#3a5a90'], wall: ['#0c1034', '#121a44', '#1a2654', '#263668'], rim: '#a8ccf0', hot: '#f0fbff', cloud: ['#1a2a62', '#34548e', '#7ea4cc'], ground: ['#1c2860', '#283a78', '#364e90', '#4a66a8', '#6482be', '#8caad8'], wetK: 0.45 },
];
// One row of old apartment houses. The war left some as empty shells: the sky shows through their windows.
const HOUSES = (() => { const r = rng(33), out = []; for (let x = -6; x < 486;) { const w = 26 + Math.floor(r() * 18), h = 27 + Math.floor(r() * 23); out.push({ x, w, h, shell: r() < 0.36, gable: Math.floor(r() * 3), s: Math.floor(r() * 900) }); x += w; } return out; })();
const wins = (h, f) => { const r = rng(h.s + 1); for (let b = HZ - h.h + 7; b < HZ - 6; b += 9) for (let a = h.x + 4; a < h.x + h.w - 5; a += 7) f(a, b, r(), r()); };

function sky(p, m, cold) {
  const { R, E, A } = p, r = rng(cold ? 8 : 5); for (let y = 0; y < HZ + 2; y++) R(along(m.sky, y / HZ), 0, y, 480, 1);
  if (cold) {
    for (let i = 0; i < 150; i++) { const x = r() * 480, y = r() ** 1.3 * 88; A('#dcecff', 0.95 - y / 110, x, y, 1, 1); if (i % 12 === 0) { A('#ffffff', 0.45, x - 1, y, 3, 1); A('#ffffff', 0.45, x, y - 1, 1, 3); } }
    for (let i = 9; i > 0; i--) E('#a8d0ff', 58, 44, 13 + i * 9, 13 + i * 8, 0.045); E('#ffffff', 58, 44, 14.5, 14.5); E('#fff6d8', 58, 44, 13.4, 13.4); for (const [a, b, s] of [[-4, -3, 3.4], [4, 2, 4.2], [-2, 6, 2.4], [6, -6, 2]]) E('#e4dcc4', 58 + a, 44 + b, s, s * 0.9);
    // searchlights feel for the planes
    for (const [x, a, w] of [[118, -0.5, 9], [214, 0.32, 11], [330, -0.26, 10]]) for (let k = 0; k < 104; k++) { const q = k / 104, half = 1 + q * w; A('#c8e4ff', 0.2 * (1 - q), x + a * k - half, HZ - k, half * 2, 1); }
  } else { for (let i = 12; i > 0; i--) E('#ffd080', 74, 92, 14 + i * 15, 8 + i * 8, 0.055); E('#fff0b8', 74, 86, 21, 21, 0.6); E('#fffbe0', 74, 86, 17, 17); }
  // long clouds, lit from below
  for (const [x, y, w] of [[30, 58, 80], [112, 50, 70], [196, 64, 120], [262, 48, 80], [338, 60, 104], [440, 50, 90], [410, 74, 80], [150, 78, 70], [300, 80, 90], [18, 78, 50]]) { E(m.cloud[0], x, y, w / 2, 3.6, 0.85); E(m.cloud[1], x + 5, y + 1.6, w / 2.3, 2, 0.9); E(m.cloud[2], x + 8, y + 2.8, w / 3.2, 0.9, 0.95); for (let k = 0; k < 4; k++) E(m.cloud[0], x + (r() - 0.5) * w * 0.7, y - 2 - r() * 2, 6 + r() * 9, 2.4, 0.8); }
}
function city(p, m, cold) {
  const { R, E, A, P } = p, r = rng(12);
  // three veils of roofs and towers, paler the farther away
  for (let l = 0; l < 2; l++) { const c = m.far[2 - l], lit = mixc(c, m.hot, 0.4); for (let x = -4; x < 480;) { const w = 8 + r() * 16, h = 20 + r() * 14 + (1 - l) * 9; R(c, x, HZ - h, w + 1, h); if (r() < 0.6) P(c, [[x - 1, HZ - h + 1], [x + w / 2, HZ - h - 6 - r() * 4], [x + w + 1, HZ - h + 1]]); R(lit, x, HZ - h, w, 1); for (let k = 0; k < 3; k++) if (r() < 0.5) A(cold ? '#ffd890' : '#fff0c0', 0.5, x + 2 + r() * (w - 4), HZ - h + 5 + r() * (h - 8), 1, 2); x += w; }
    if (!l) { E(c, 206, HZ - 45, 15, 13); R(c, 191, HZ - 45, 30, 45); R(c, 204, HZ - 66, 4, 12); E(lit, 203, HZ - 53, 7, 3, 0.6); R(lit, 205, HZ - 66, 1, 9); P(c, [[298, HZ], [298, HZ - 52], [303, HZ - 72], [308, HZ - 52], [308, HZ]]); R(lit, 302, HZ - 70, 1, 20); }
    else { P(c, [[138, HZ], [138, HZ - 50], [141, HZ - 58], [144, HZ - 47], [148, HZ - 62], [152, HZ - 50], [152, HZ]]); R(lit, 147, HZ - 60, 1, 8); } }      // a church the bombs opened
  A(m.sky[6], 0.35, 0, HZ - 16, 480, 18);
  for (const h of HOUSES) {
    const y = HZ - h.h, base = m.wall, q = rng(h.s);
    for (let a = 0; a < h.w; a++) for (let b = 0; b < h.h; b++) R(at(base, 1.9 - b / h.h * 1.2 + noise(h.x + a, y + b, 7) * 1.7 - (a < 2 ? 1 : 0) - (hash(h.x + a, y + b) < 0.05 ? 1 : 0)), h.x + a, y + b, 1, 1);
    R(sh(base[2], 0.5), h.x, y + h.h * 0.42, h.w, 1); R(base[0], h.x, y + h.h * 0.42 + 1, h.w, 1); for (let a = h.x + 3; a < h.x + h.w - 2; a += 3) R(base[0], a, y + 3, 1, 1);
    if (h.shell) { wins(h, (a, b, u) => { if (b > y + 8 || u < 0.8) { R(along(m.sky, (b + 4) / HZ), a, b, 4, 5); R(m.rim, a, b + 4, 4, 1); if (u < 0.3) R(base[0], a + 1, b, 1, 5); } }); for (let a = 0; a < h.w; a++) { const d = Math.max(0, Math.round(noise(h.x + a, h.s, 5) * 19 - 3 + q() * 2)); for (let b = -1; b < d; b++) R(along(m.sky, (y + b) / HZ), h.x + a, y + b, 1, 1); R(m.rim, h.x + a, y + d, 1, 1); if (cold) R('#ffffff', h.x + a, y + d - 1, 1, 1); } for (let k = 0; k < 2; k++) { const a = h.x + 6 + q() * (h.w - 12); p.L ? p.L(base[0], a, y + 14, a + 5, y + 2) : R(base[0], a, y + 2, 1, 12); } }
    else {
      const t = 9 + h.gable * 2, rc = cold ? '#c4d8f4' : base[1]; for (let k = 0; k < t; k++) { const i = h.gable === 1 ? k * 0.35 : k * 0.8; R(k === t - 1 ? m.hot : cold ? mixc(rc, '#6a88c0', 1 - k / t) : mixc(base[1], m.rim, k / t * 0.4), h.x - 1 + i, y - k, h.w + 2 - 2 * i, 1); } R(m.rim, h.x - 1, y, h.w + 2, 1); R(base[0], h.x, y + 1, h.w, 1);
      const cx = h.x + 5 + q() * (h.w - 14); R(base[0], cx, y - t - 6, 5, 9); R(m.rim, cx, y - t - 6, 5, 1); R(m.rim, cx + 4, y - t - 6, 1, 7); if (h.w > 34) { const d = h.x + h.w / 2 - 4; R(base[0], d, y - 7, 8, 6); P(base[0], [[d - 1, y - 7], [d + 4, y - 11], [d + 9, y - 7]]); R(m.rim, d + 1, y - 8, 6, 1); }
      wins(h, (a, b, u) => { R(base[0], a - 1, b - 1, 6, 7); R(mixc(m.wall[2], m.sky[4], 0.35), a, b, 4, 5); R(mixc(m.wall[2], m.sky[5], 0.6), a, b, 4, 1); R(base[0], a + 2, b, 1, 5); R(sh(base[3], 0.4), a - 1, b + 6, 6, 1); });
    }
  }
}
// Copies what stands above the line `y0` upside down into the wet ground below it.
function mirror(p, y0, y1, m, cold) {
  const { c } = p, src = c.getImageData(0, 0, 480, y0).data, im = c.getImageData(0, y0, 480, y1 - y0), d = im.data, G = m.ground.map(rgb), warm = rgb(cold ? '#9cc8f0' : '#ffb070');
  for (let j = 0; j < y1 - y0; j++) for (let x = 0; x < 480; x++) {
    const y = y0 + j, run = y >= 112 && y < 135, near = j / (y1 - y0), n = noise(x, y * 2.8, 15 + near * 20), n2 = noise(x + 70, y * 3.4, 6), fine = hash(x, y);
    let g = cold && !run ? 2.1 + n * 1.9 + n2 * 1.1 + near * 0.5 : 0.7 + n * 1.5 + n2 * 0.9 + near * 0.5 + (cold ? -0.6 : 0); if (fine < 0.04) g -= 0.8; if (fine > 0.97) g += 0.9;
    let col = G[Math.max(0, Math.min(G.length - 1, Math.round(g)))];
    const pool = run ? 0.75 : Math.max(0, Math.min(1, (noise(x * 0.55, y * 2.1, 17) - (cold ? 0.66 : 0.42)) * 5)), wob = Math.round((noise(x * 0.4, y * 5, 5) - 0.5) * (2 + near * 9)), sy = Math.max(0, Math.round(y0 - 3 - j * 0.86)), sx = Math.max(0, Math.min(479, x + wob)), s = (sy * 480 + sx) * 4, k = pool * m.wetK * (1 - near * 0.35);
    col = [0, 1, 2].map(i => col[i] * (1 - k) + src[s + i] * k); if (pool > 0.02 && pool < 0.25 && !run) col = col.map((v, i) => v * 0.6 + warm[i] * 0.4);
    const o = (j * 480 + x) * 4; d[o] = col[0]; d[o + 1] = col[1]; d[o + 2] = col[2]; d[o + 3] = 255;
  }
  c.putImageData(im, 0, y0);
}
function field(p, cold) {
  const m = MOOD[cold], { R, A, E } = p, r = rng(7); sky(p, m, cold); city(p, m, cold);
  for (let x = 0; x < 480; x++) { const h = 3 + noise(x, 2, 11) * 5; R(cold ? '#5c74ac' : '#3a2456', x, HZ + 6 - h, 1, h + 3); R(cold ? '#e4f0ff' : '#ffb878', x, HZ + 6 - h, 1, 1); }      // rubble and bushes along the fence
  mirror(p, 109, 270, m, cold);
  R(cold ? '#0c1034' : '#1c1440', 0, 109, 480, 2); R(m.rim, 0, 111, 480, 1); R(cold ? '#20306a' : '#241a48', 0, 135, 480, 1); A(m.rim, 0.55, 0, 136, 480, 1);
  for (let x = 4; x < 480; x += 36) { A(m.hot, 0.75, x, 122, 20, 2); A(m.rim, 0.3, x, 124, 20, 1); }
  // seams between the slabs run toward the city; they open like a fan
  for (let k = -9; k <= 9; k++) for (let y = 138; y < 227; y++) if (hash(k, y) > 0.12) A(cold ? '#2c3c7c' : '#1c1440', 0.4, 240 + k * (30 + (y - 138) * 0.26), y, 1, 1); for (const y of [146, 158, 174, 196]) { A(cold ? '#2c3c7c' : '#1c1440', 0.38, 0, y, 480, 1); A(m.rim, 0.13, 0, y + 1, 480, 1); }
  // yellow guide lines: from the plane to both doors
  const paint = (x, y, w, h) => { for (let a = 0; a < w; a++) for (let b = 0; b < h; b++) if (hash(x + a, y + b) > (cold ? 0.55 : 0.14)) A('#ffc840', cold ? 0.7 : 0.85, x + a, y + b, 1, 1); }; paint(236, 158, 142, 2); paint(302, 160, 2, 60); paint(302, 219, 72, 2);
  if (cold) for (let k = 0; k < 26; k++) { const x = r() * 480, y = 150 + r() * 74, w = 9 + r() * 22; E('#5c78b8', x, y + 1, w, 2.8, 0.8); E('#a4c0ea', x + 1, y - 0.3, w * 0.86, 1.9, 0.9); E('#dcecff', x + 3, y - 1, w * 0.5, 0.9, 0.9); }
  else for (let k = 0; k < 34; k++) { const x = r() * 480, y = 139 + r() * 86; R('#2c2048', x, y, 1, 3); R('#e8a060', x + 1, y - 1, 1, 3); R('#6a8a50', x + 2, y, 1, 2); }
}
function lit(p) { for (const h of HOUSES) if (!h.shell) wins(h, (a, b, u, v) => { if (u > 0.2) { p.E('#ff9a30', a + 2, b + 3, 6, 6, 0.13); p.R(v < 0.5 ? '#ffc048' : '#ffdc80', a, b, 4, 5); p.R('#fff8d0', a, b + 1, 2, 2); p.R('#8a4a30', a + 2, b, 1, 5); p.A('#ffb040', 0.3, a, 112 + (HZ - b) * 0.42, 4, 2); } }); }

// ---------- the two big buildings ----------
const lumps = (p, x, y, w, h, r) => { for (let k = 0; k < w * h / 9; k++) { const u = r(), a = x + u * w, top = h * Math.sin(u * 3.14), b = y - r() * top; p.E(O, a, b, 3.2, 2.6); p.E(r() < 0.5 ? '#2c2448' : '#3c3260', a, b, 2.4, 1.9); p.R(r() < 0.3 ? '#ffb070' : '#7a6ca4', a - 1, b - 1.5, 2, 1); } };
const wallOf = (p, x, y, w, h, ramp, warmAt, cold) => { for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) { const row = Math.floor(b / 4), joint = b % 4 === 3 || (a + (row % 2) * 4) % 8 === 7; let g = 2.1 + noise(a + x, b, 9) * 1.5 + (hash(Math.floor((a + (row % 2) * 4) / 8), row) - 0.5) * 1.4 - (joint ? 1.1 : 0) - (1 - a / w) * 0.7; for (const [q, s, k] of warmAt) g += Math.max(0, 1 - Math.hypot(a + x - q, (b + y - s) * 0.8) / k) * 2.4; p.R(at(ramp, g), x + a, y + b, 1, 1); } };
const glass = (p, x, y, w, h) => { const { R, E } = p; R(O, x - 2, y - 2, w + 4, h + 4); for (let b = 0; b < h; b++) R(mixc('#fff2b0', '#ff7a28', b / h), x, y + b, w, 1); E('#fffbe0', x + w / 2, y + h * 0.35, w * 0.35, h * 0.24, 0.8); for (let a = 4; a < w; a += 5) R('#5a2430', x + a, y, 1, h); for (let b = 5; b < h; b += 6) R('#5a2430', x, y + b, w, 1); };
const BR = [['#24123c', '#3c1c48', '#5c2a50', '#823c54', '#ac5654', '#d87c5c', '#ffb478'], ['#161238', '#26204e', '#3a2c60', '#54406e', '#785678', '#a87870', '#f0b078']];
const snowcap = (p, x, y, w) => { for (let a = 0; a < w; a++) { const h = 2 + noise(x + a, y, 7) * 3; p.R('#f8fcff', x + a, y - h, 1, h + 1); p.R('#9cb8e8', x + a, y + 1, 1, 1); if (hash(x + a, 3) > 0.82) p.R('#dcecff', x + a, y + 1, 1, 2 + hash(a, y) * 4); } };
function power(p, cold) {                                                      // 126 x 150, a cathedral of coal
  const { R, E, A, P } = p, y = 146, ramp = BR[cold], rim = MOOD[cold].rim, r = rng(3);
  for (const [x, t] of [[66, 2], [93, 12]]) { for (let b = t; b < 80; b++) { const w = 15 + (b - t) * 0.05; for (let a = 0; a < w; a++) R(at(ramp, 1 + a / w * 3.6 + (hash(a, b) - 0.5) + (b % 5 === 0 ? -0.8 : 0)), x + a - (b - t) * 0.025, b, 1, 1); R(O, x - 1 - (b - t) * 0.025, b, 1, 1); R(O, x + w - (b - t) * 0.025, b, 1, 1); } for (const b of [t + 6, t + 16]) { R('#ffe8c0', x, b, 15, 4); R('#b88a90', x, b, 5, 4); } R(O, x - 2, t - 1, 19, 4); R(ramp[5], x - 1, t, 17, 2); if (cold) snowcap(p, x - 2, t - 1, 19); E('#ff5040', x + 7, t + 1, 1.6, 1.6); }
  R(O, 6, 63, 116, 85); wallOf(p, 7, 64, 114, 82, ramp, [[34, 126, 40], [80, 96, 34]], cold);
  for (let k = 0; k < 13; k++) { const i = 13 - k; R(O, 3 + i, 50 + k, 122 - 2 * i, 1); R(k < 2 ? rim : at(ramp, 1.4 + k / 7 + (k % 3 === 0 ? 0.8 : 0)), 5 + i, 50 + k, 118 - 2 * i, 1); } R(O, 1, 62, 124, 5); R(ramp[4], 2, 63, 122, 2); R(rim, 2, 63, 122, 1); if (cold) snowcap(p, 14, 50, 100);
  for (const x of [58, 78, 98]) { E(O, x + 7, 78, 9, 9); glass(p, x, 77, 14, 40); E('#ffe490', x + 7, 78, 6.6, 7); R('#5a2430', x + 6, 72, 1, 8); R(ramp[5], x - 3, 119, 20, 2); }
  for (const x of [52, 73, 93, 116]) { R(ramp[1], x - 1, 68, 1, 78); R(ramp[4], x, 68, 3, 78); R(ramp[5], x + 2, 68, 1, 78); }
  // the furnace door, wide open
  R(O, 14, 104, 34, 43); for (let b = 0; b < 40; b++) R(mixc('#5a1c2c', '#ffb040', (b / 40) ** 1.5), 17, 106 + b, 28, 1); E('#ff7a20', 31, 134, 13, 12, 0.7); E('#ffd860', 31, 137, 9, 9); E('#fffbd0', 31, 139, 5, 6); R(O, 17, 118, 28, 2); for (const a of [23, 31, 39]) R('#3a1428', a, 106, 1, 12); R(ramp[5], 12, 101, 38, 3); R('#ffd890', 12, 101, 38, 1);
  E(O, 31, 88, 11.5, 11.5); E('#ffe8c0', 31, 88, 10, 10); E('#f0c488', 31, 90, 8, 6); for (const [a, b, s] of [[27, 91, 4], [35, 91, 4], [31, 85, 4.4]]) { E(O, a, b, s, s * 0.85); E('#4a4070', a, b, s - 1.2, s * 0.85 - 1.2); R('#b8acd8', a - 2, b - 2, 2, 1); }
  lumps(p, 54, 147, 66, 18, r); if (cold) for (let k = 0; k < 16; k++) E('#f0f8ff', 62 + r() * 50, 140 - Math.sin((k + 1) / 17 * 3.14) * 6, 4, 1.2);
}
function bakery(p, cold) {                                                     // 116 x 62, the warmest place in the city
  const { R, E, A, P } = p, y = 60, r = rng(9), rim = MOOD[cold].rim, W = cold ? ['#2e2c58', '#46406c', '#6a5a7c', '#96788a', '#c89c90', '#f4cc98'] : ['#4c2c54', '#744460', '#a4646a', '#d08c74', '#f0b884', '#ffe0a4'];
  R(O, 4, 20, 108, 41); for (let b = 0; b < 39; b++) for (let a = 0; a < 106; a++) { const near = Math.max(0, 1 - Math.hypot(a - 66, (b - 20) * 1.4) / 56) + Math.max(0, 1 - Math.hypot(a - 13, (b - 22) * 1.2) / 24); R(at(W, 1.2 + noise(a, b, 8) * 1.2 + near * 2.7 + (hash(a, b) < 0.06 ? -1 : 0)), 5 + a, 21 + b, 1, 1); }
  R(O, 88, 0, 13, 14); for (let b = 0; b < 13; b++) for (let a = 0; a < 11; a++) R(at(BR[cold], 2 + a / 4 - (b % 4 === 3 ? 1 : 0)), 89 + a, 1 + b, 1, 1);
  for (let k = 0; k < 15; k++) { const i = (15 - k) * 0.8; R(O, i - 1, 7 + k, 116 - 2 * i + 2, 1); for (let a = i; a < 116 - i; a++) { const tile = (a + (Math.floor(k / 3) % 2) * 3) % 6; R(cold ? at(['#7c98d0', '#b4ccf0', '#e4f0ff', '#ffffff'], 2.6 - k / 8 + noise(a, k, 9)) : at(['#5a2048', '#8c3450', '#c04c50', '#ec7054', '#ffa468'], 3.6 - k / 6 - (k % 3 === 2 ? 1 : 0) - (tile === 5 ? 0.8 : 0) + hash(Math.floor(a / 6), Math.floor(k / 3)) * 0.8), a, 7 + k, 1, 1); } } R(rim, 12, 7, 92, 1); if (cold) { snowcap(p, 0, 22, 116); snowcap(p, 87, 1, 14); }
  // door
  R(O, 7, 30, 22, 31); for (let b = 0; b < 29; b++) R(mixc('#fff4b8', '#ffa038', b / 29), 9, 32 + b, 18, 1); R('#8a4a30', 9, 32, 2, 29); R('#8a4a30', 25, 32, 2, 29); E('#fffce0', 18, 42, 6, 9, 0.8);
  // the window full of bread
  R(O, 35, 31, 74, 24); for (let b = 0; b < 22; b++) R(mixc('#fff2b0', '#ff9c3c', b / 22), 36, 32 + b, 72, 1); for (let row = 0; row < 2; row++) { R('#7a3c30', 36, 42 + row * 10, 72, 2); for (let k = 0; k < 8; k++) { const x = 41 + k * 9, b = 40 + row * 10, long = (k + row) % 3 === 0; E('#6a2c24', x, b, long ? 5 : 4, long ? 2.8 : 3.6); E('#d8803c', x, b - 0.4, long ? 4.2 : 3.2, long ? 2 : 2.8); E('#ffc878', x - 0.6, b - 1.4, long ? 3 : 2, 1); } } for (const a of [60, 84]) R('#6a3430', a, 32, 2, 22);
  for (let k = 0; k < 13; k++) { const c = k % 2 ? '#fff0d8' : '#e8485c'; R(O, 33 + k * 6, 24, 6, 9); R(c, 33 + k * 6, 24, 6, 6); E(c, 36 + k * 6, 30, 3, 2.4); R(sh(c, -0.8), 33 + k * 6, 24, 6, 1); } if (cold) snowcap(p, 32, 24, 80);
  E(O, 18, 19, 11, 9); E('#ffe8c0', 18, 19, 9.6, 7.8); E('#7a3420', 18, 19.4, 7.4, 4.4); E('#e09444', 18, 18.8, 6.6, 3.6); E('#ffcc80', 17, 17.6, 4.6, 1.4); for (const k of [-3, 1, 5]) R('#7a3420', 18 + k, 16.6, 1, 3);
  R('#ffd080', 5, 60, 106, 1);
}

// ---------- the plane ----------
export const PW = 232, PH = 96;
function plane(p, cold) {                                                      // polished metal: it mirrors the sky above and the ground below
  const { R, E, P, A } = p, MET = cold ? ['#f4fcff', '#c8e0f8', '#94b8e0', '#5c80b8', '#34508c', '#26386e', '#4a5e98', '#7c94c4'] : ['#fff8e4', '#ffe0c0', '#e8b8c0', '#a888b8', '#6a5898', '#4a3a78', '#a0607c', '#f0a078'], hi = MET[0];
  // the tail
  P(O, [[12, 45], [2, 4], [22, 2], [56, 40]]); for (let b = 0; b < 38; b++) { const l = 5 + b * 0.24, w = 17 + b * 0.62; for (let a = 0; a < w; a++) R(at(MET, 1 + a / w * 3 + (hash(a, b) < 0.05 ? 0.8 : 0)), l + a, 5 + b, 1, 1); } P('#3458b0', [[6, 11], [28, 11], [33, 18], [8, 18]]); P('#ffffff', [[8, 18], [33, 18], [36, 22], [9, 22]]); P('#e04454', [[9, 22], [36, 22], [40, 27], [10, 27]]); R(hi, 5, 4, 17, 1); R(O, 21, 8, 1, 32);
  // the far wing and engine
  P(O, [[98, 34], [128, 34], [118, 26], [106, 26]]); P(MET[4], [[100, 34], [126, 34], [117, 28], [107, 28]]); E(O, 138, 33, 14, 6); E(MET[3], 138, 33, 13, 5); R(hi, 128, 29, 18, 1);
  // the body
  for (let x = 10; x < 222; x++) { const t = (x - 10) / 212, r = t < 0.36 ? 4.5 + Math.sin(t / 0.36 * 1.571) * 12.5 : t > 0.84 ? 17 * Math.sqrt(Math.max(0, 1 - ((t - 0.84) / 0.16) ** 2.3)) : 17, mid = 50 - (t < 0.36 ? (0.36 - t) * 22 : 0) + (t > 0.84 ? (t - 0.84) * 14 : 0), cab = x > 174 && x < 208 ? Math.sin((x - 174) / 34 * 3.14) * 5 : 0, up = mid - r - cab, dn = mid + r; R(O, x, up - 1, 1, dn - up + 2);
    for (let y = Math.floor(up); y < dn; y++) { const q = (y - up) / (dn - up); let g = q < 0.1 ? 0 : q < 0.22 ? 1 : q < 0.36 ? 2 : q < 0.5 ? 3 : q < 0.6 ? 5 : q < 0.78 ? 4 : q < 0.92 ? 6 : 7; g += (noise(x, y * 3, 13) - 0.5) * 1.1; R(at(MET, g), x, y, 1, 1); } if (x % 19 === 0) A(O, 0.3, x, up + 1, 1, dn - up - 1); if (x % 3 === 0) A(O, 0.22, x, mid - r * 0.35, 1, 1); }
  // windows with light in them, the cockpit, the open cargo door
  for (let x = 92; x < 168; x += 13) { R(O, x, 42, 8, 8); R('#ffc860', x + 1, 43, 6, 6); R('#fff4c0', x + 1, 43, 3, 2); } P(O, [[182, 40], [185, 30], [203, 33], [209, 42]]); P('#ffcf70', [[184, 39], [187, 32], [193, 33], [193, 39]]); P('#5a86c0', [[195, 33], [202, 34], [206, 40], [195, 40]]); R('#d8f4ff', 196, 34, 5, 1);
  R(O, 57, 37, 22, 27); for (let b = 0; b < 25; b++) R(mixc('#ffe08a', '#c05a30', b / 25), 59, 38 + b, 18, 1); R('#7a3428', 59, 56, 18, 7); R('#ffb050', 61, 53, 6, 6); R('#e88a40', 69, 51, 6, 8); R(hi, 56, 36, 1, 28);
  E('#2c4c9c', 45, 48, 7.5, 7.5); P('#ffffff', Array.from({ length: 10 }, (_, k) => { const a = -1.571 + k * 0.628, q = k % 2 ? 2.7 : 6.8; return [45 + Math.cos(a) * q, 48 + Math.sin(a) * q]; }));
  // the near wing sweeps toward us
  P(O, [[92, 58], [150, 58], [118, 80], [66, 82]]); for (let b = 0; b < 21; b++) { const l = 93 - b * 1.2, w = 55 - b * 0.35; for (let a = 0; a < w; a++) R(at(MET, 0.4 + b / 6.5 + (a % 17 === 0 ? 1.4 : 0) + noise(a, b * 3, 10)), l + a, 59 + b, 1, 1); } R(hi, 92, 59, 55, 1); R(O, 66, 80, 52, 2);
  // engine, propeller, wheels
  for (let x = 108; x < 158; x++) { const t = (x - 108) / 50, r = 4 + Math.sin(Math.min(1, t * 1.5) * 1.571) * 7.5; R(O, x, 66 - r - 1, 1, r * 2 + 2); for (let y = Math.floor(66 - r); y < 66 + r; y++) R(at(MET, (y - 66 + r) / (2 * r) * 7), x, y, 1, 1); } R(O, 141, 55, 1, 22); E(O, 158, 66, 4.5, 11.5); E('#38284e', 158, 66, 3.4, 10); E('#8a6a8c', 158, 66, 1.8, 5); E(O, 162, 66, 4, 4); E('#ffd060', 162, 66, 3, 3); R('#a03c30', 112, 74, 14, 2);
  for (const [x, y, s] of [[122, 86, 9], [24, 66, 4.6]]) { R(O, x - 2, y - 16, 5, 14); R(MET[2], x - 1, y - 16, 2, 14); E(O, x, y, s, s); E('#3c2e54', x, y, s - 1.6, s - 1.6); E(MET[1], x, y, s * 0.42, s * 0.42); R(MET[3], x - 4, y - s + 1, 7, 1); }
}
const prop = (p, k) => { const { A, E, R } = p; E('#fff0d0', 6, 26, 5, 25, 0.13); if (k) { A('#ffe8b0', 0.75, 5, 2, 2, 48); A('#fff', 0.5, 3, 12, 1, 28); } else { A('#ffe8b0', 0.75, 3, 9, 2, 34); A('#ffe8b0', 0.5, 8, 5, 2, 42); } R('#ffb030', 5, 1, 2, 2); R('#ffb030', 5, 49, 2, 2); };

// ---------- small things ----------
function crate(p, kind) {                                                      // 20 x 21
  const { R, E } = p; if (kind === 'coal') { R(O, 0, 7, 20, 14); for (let b = 0; b < 12; b++) R(at(['#ffc888', '#d88c58', '#b06a4c', '#8a4c44'], b / 3.4), 1, 8 + b, 18, 1); R('#5a2c38', 1, 12, 18, 1); R('#5a2c38', 1, 16, 18, 1); R('#8a4c44', 4, 8, 2, 12); R('#8a4c44', 14, 8, 2, 12); for (const [a, b, s] of [[5, 6, 4.2], [15, 6, 4.2], [10, 4, 4.6]]) { E(O, a, b, s, s * 0.82); E('#4c4272', a, b, s - 1.1, s * 0.82 - 1.1); R('#c4b8e8', a - 2, b - 2, 2, 1); R('#ffa860', a + 1, b - 1, 1, 1); } }
  else { E(O, 10, 13, 10, 8); R(O, 2, 4, 16, 14); E('#fff0cc', 10, 13, 8.8, 6.8); R('#fff0cc', 3, 5, 14, 10); R('#d8a890', 3, 5, 3, 12); E('#d8a890', 8, 18, 6, 1.6); R(O, 5, 0, 10, 5); R('#ffe0b0', 6, 1, 8, 3); R('#e0485c', 5, 5, 10, 1); E('#8a4424', 11, 12.6, 5.4, 3.2); E('#e89848', 11, 12.2, 4.6, 2.4); E('#ffd088', 10.4, 11.4, 3, 0.9); }
}
function mast(p, on, cold) {                                                   // the floodlights of the runway, and the box that switches them
  const { R, E, P } = p, m = MOOD[cold]; for (let b = 16; b < 88; b++) { const w = 4 + (b - 16) * 0.12; R(O, 26 - w - 1, b, 3, 1); R(O, 26 + w - 1, b, 3, 1); R('#6a5c8c', 26 - w, b, 1, 1); R(m.rim, 26 + w, b, 1, 1); if (b % 9 === 0) { R(O, 26 - w, b, w * 2, 2); R('#6a5c8c', 26 - w, b, w * 2, 1); } const q = ((b - 16) % 18) / 9; R('#4a3e70', 26 - w + (q < 1 ? q : 2 - q) * w * 2, b, 1, 1); }
  R(O, 6, 4, 40, 15); R('#4a3e70', 7, 5, 38, 13); for (const x of [13, 26, 39]) { E(O, x, 11, 6, 6); E(on ? '#ffe488' : '#7a70a0', x, 11, 4.8, 4.8); E(on ? '#fffff0' : '#b0a8d0', x - 0.6, 10, 2.6, 2.6); } if (cold) snowcap(p, 5, 4, 42);
  R(O, 15, 66, 22, 23); R('#c89028', 16, 67, 20, 21); R('#ffd860', 16, 67, 20, 2); R('#8a5820', 16, 86, 20, 2); P(O, [[27, 70], [20, 80], [25, 80], [23, 86], [32, 76], [27, 76], [30, 70]]); if (on) E('#80ff90', 33, 71, 2, 2); else E('#ff5048', 33, 71, 2, 2);
}
function pad(p, kind, on) {                                                    // 78 x 30: a big square on the ground. Walk on it and the radio asks for this
  const { R, A, E } = p, c = kind === 'coal' ? ['#6a5cb0', '#a898f0', '#e4dcff'] : ['#d87828', '#ffb848', '#fff0b0']; if (on) for (let k = 6; k > 0; k--) A(c[1], 0.07, 6 - k, 5 - k * 0.7, 66 + k * 2, 21 + k * 1.4);
  for (let b = 0; b < 21; b++) R(mixc(on ? c[0] : '#2c2450', on ? c[1] : '#443868', b / 21), 6, 5 + b, 66, 1); for (let a = 0; a < 66; a += 6) { R(on ? c[2] : '#8a7cb0', 6 + a, 4, 4, 2); R(on ? c[2] : '#8a7cb0', 6 + a, 25, 4, 2); } for (let b = 0; b < 20; b += 5) { R(on ? c[2] : '#8a7cb0', 5, 5 + b, 2, 3); R(on ? c[2] : '#8a7cb0', 71, 5 + b, 2, 3); }
}
const KID = [['pale', '#b04a48', '#8a5a3a'], ['fair', '#4a6a9a', '#d8a850'], ['fair', '#5a8a5a', '#5a3a28'], ['pale', '#c89a48', '#3a2a28'], ['tan', '#7a5a9a', '#a86a3a']];
export const KIDS = KID.map((_, i) => 'cb_kid' + i);

export function paintAll(S) {
  const T = (k, w, h, f) => canvasTex(S, 'cb_' + k, w, h, f);
  for (const c of [0, 1]) { T('field' + c, 480, 270, p => field(p, c)); T('power' + c, 126, 150, p => power(p, c)); T('bakery' + c, 116, 62, p => bakery(p, c)); T('plane' + c, PW, PH, p => plane(p, c)); T('prop' + c, 12, 52, p => prop(p, c)); for (const on of [0, 1]) T(`lamp${on}${c}`, 52, 90, p => mast(p, on, c)); }
  T('lit', 480, 150, lit); for (const k of ['coal', 'food']) { T(k, 20, 21, p => crate(p, k)); for (const on of [0, 1]) T(`pad_${k}${on}`, 78, 30, p => pad(p, k, on)); }
  T('fog', 520, 200, ({ E }) => { const r = rng(12); for (let k = 0; k < 90; k++) { const x = r() * 600 - 40, y = 50 + r() * 120, w = 40 + r() * 80; E('#c0d4f4', x, y, w, w * 0.2, 0.1); } });
  T('beam', 480, 30, ({ E }) => { for (let x = 14; x < 480; x += 30) for (const [y, s] of [[3, 0.8], [25, 1.2]]) { E('#ffb840', x, y, 10 * s, 5 * s, 0.22); E('#ffe890', x, y, 5 * s, 2.6 * s, 0.6); E('#ffffff', x, y, 2 * s, 1.4 * s); E('#ffe090', x, y + 6 * s, 1.5, 5 * s, 0.3); } });
  T('glow', 160, 90, ({ E }) => { for (let k = 14; k > 0; k--) E('#ff9a40', 80, 45, k * 5.6, k * 3.1, 0.06); });
  T('smoke', 18, 18, ({ E }) => { E('#ffffff', 9, 9, 8, 7, 0.5); E('#ffffff', 7, 7, 5, 4.4, 0.7); });
  T('tiny', 22, 9, ({ R }) => { R('#1c1440', 1, 4, 19, 2); R('#1c1440', 0, 0, 3, 5); R('#1c1440', 8, 3, 6, 5); R('#ffe8a0', 20, 4, 1, 1); R('#ff6050', 0, 0, 1, 1); });
  T('truck', 104, 52, ({ R, E }) => { for (let b = 0; b < 32; b++) for (let a = 0; a < 66; a++) R(at(['#2c3448', '#445060', '#64745c', '#94985c', '#e0b468'], 3.8 - b / 9 + (a % 11 === 0 ? -1.2 : 0) + noise(a, b, 9)), 2 + a, 4 + b, 1, 1); R(O, 1, 3, 68, 1); R(O, 1, 36, 68, 3); R(O, 1, 3, 1, 34); R(O, 68, 12, 32, 27); for (let b = 0; b < 24; b++) R(at(['#94985c', '#64745c', '#445060'], b / 9), 69, 13 + b, 30, 1); R(O, 76, 15, 18, 11); R('#ffc878', 77, 16, 16, 9); R('#fff0c0', 77, 16, 7, 3); E('#fff8c0', 98, 31, 3, 3); E('#ffe080', 100, 31, 6, 5, 0.4); for (const x of [16, 52, 84]) { E(O, x, 42, 9, 9); E('#4a4068', x, 42, 6.6, 6.6); E('#a898b8', x, 42, 3, 3); } });
  T('dot', 3, 3, ({ R }) => R('#fff', 0, 0, 3, 3));
  KID.forEach(([skin, tunic, hair], i) => makePerson(S, KIDS[i], { kid: true, skin, tunic, legs: '#4a4458', hat: i % 2 ? 'cap' : 'band', hatCol: i % 2 ? hair : '#e8e0d0', hair }));
}

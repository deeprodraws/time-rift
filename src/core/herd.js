// The farm, desert and grassland animals of every chapter, seen from the side. All are modelled like the donkey
// in animals.js: rounded solids and tapering limbs lit from the top left, so each has a real neck, a long head and
// legs with knees and hocks. Heights are counted up from the ground, and the animal faces right (dir -1 turns it,
// keeping the light where it was). Look at every new one with tools/shots/animals.mjs before it goes in a place.
import { hash, noise, step } from './land.js';
import { build, tones } from './facade.js';
import { lit, relief, shades } from './animals.js';

const C = Object.fromEntries(Object.entries({
  bay: ['#3a1c1a', '#5c2e22', '#80452c', '#a2603a', '#c0804e', '#d8a26c'], grey: ['#5a5462', '#7c7680', '#9e989c', '#bcb6b4', '#d6d0ca', '#ece6de'],
  dun: ['#5a3c2a', '#805a38', '#a87c4a', '#c89c62', '#dfba80', '#efd4a4'], white: ['#8a7c84', '#aca0a2', '#cabfb8', '#e0d8cc', '#f0eae0', '#fcf8f0'],
  black: ['#1c1722', '#2c2631', '#403842', '#574d56', '#70656a', '#8c8080'], red: ['#42201c', '#662f24', '#8a4530', '#a85e40', '#c27c56', '#d89c74'],
  buff: ['#4e3428', '#705038', '#94704c', '#b48e64', '#ccaa80', '#e0c49e'], slate: ['#2a2834', '#403d4b', '#585462', '#706b78', '#8a8490', '#a6a0a8'],
  umber: ['#241a1c', '#3a2a28', '#543e36', '#6e5446', '#8a6e5a', '#a88c74'], sand: ['#5c3c26', '#845c36', '#aa7e4a', '#c89e64', '#dcb880', '#ecd09e'],
  horn: ['#3e3634', '#5e524c', '#85776a', '#ab9c88', '#cdbfa8', '#e6dac6'],
  wool: ['#7c6e6c', '#a09488', '#c2b6a4', '#dcd2c0', '#eee6d6', '#fbf6ea'], pink: ['#7a4844', '#a46a62', '#c88e82', '#dcaa9c', '#ecc4b6', '#f6dace'],
}).map(([k, v]) => [k, shades(v)]));
const INK = '#1a1418', HOOF = '#2a2226', PALE = C.white, DARK = C.black;

// The frame every animal shares. o: w (canvas width), k (size), dir, ox (shift). It gives fill/box that count from the ground.
const beast = (b, F, o) => {
  const k = o.k || 1, W = o.w, d = o.dir || 1, ox = o.ox || 0, X = x => ox + (d > 0 ? x * k : W - x * k), g = {};
  g.shape = (fn, z, m, on) => { const at = (i, j) => [(d > 0 ? i + 0.5 : W - i - 0.5) / k, (F - j - 0.5) / k], turned = d > 0 ? fn : (x, u) => fn(W / k - x, u);
    b.fill(ox, 0, W, F, z, (x, y, i, j) => { const [ax, u] = at(i, j); return m(ax, u, lit(turned, (i + 0.5) / k, u), x, y); }, (i, j) => { const [ax, u] = at(i, j); return fn(ax, u) > -50 && (!on || on(ax, u)); }); };
  g.dot = (x, u, w, h, z, c) => b.box(Math.round(X(x) - w / 2), Math.round(F - u * k - h / 2), w, h, z, Array.isArray(c) ? () => c : c);
  g.line = (x0, u0, x1, u1, z, c, t = 1) => { const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(u1 - u0)) * k) || 1; for (let i = 0; i <= n; i++) g.dot(x0 + (x1 - x0) * i / n, u0 + (u1 - u0) * i / n, t, t, z, typeof c === 'function' ? c(i / n) : c); };
  g.hoof = (x, z, w = 4, c = HOOF) => g.dot(x, 1.5 / k, w, 3, z, c);
  g.ear = (x, u, dx, du, r, z, a, c) => { const f = relief([], [[x, u, r, x + dx * 0.5, u + du * 0.5, r * 1.1, 0], [x + dx * 0.5, u + du * 0.5, r * 1.1, x + dx, u + du, 0.5, 0]]); g.shape(f, z, (ax, au, l, i, j) => c && Math.hypot(ax - x - dx * 0.5, au - u - du * 0.5) < r * 0.7 ? c : step(a, l * 0.8 + 0.1, i, j)); };
  g.limbs = (l, z, a, v = 0.36, t = 0.06, mark) => g.shape(relief([], l), z, (x, u, s, i, j) => (mark && mark(x, u)) || step(a, s * v + t, i, j));
  return g;
};
const grain = (l, x, y, a = 0.1) => l * 0.86 + 0.08 + (noise(x, y, 4, 7) - 0.5) * a;

// ---- horse and zebra ----------------------------------------------------------------------------------------
// o.tack: 'saddle', 'collar' or nothing. o.zebra paints stripes. s swings the legs, f is the resting picture.
const horse = (o = {}) => (f, s) => (b, F) => {
  const g = beast(b, F, o), A = C[o.coat || 'bay'], M = o.mane ? C[o.mane] : DARK, z = o.zebra, nod = f && !s ? 1.4 : 0, sock = o.sock ? C[o.sock] : null;
  const stripe = (x, u) => z && (u < 17 ? Math.floor(u / 1.9) % 2 : x > 42 ? Math.floor((x * 0.75 + u * 0.7) / 1.9) % 2 : Math.floor((x + (u - 24) * (x - 30) * 0.03) / 2.1) % 2) ? DARK[1] : null;
  const leg = (x, u) => stripe(x, u) || (sock && u < 8 ? sock[3] : !z && !o.plain && u < 11 ? M[u < 5 ? 1 : 2] : null);
  g.line(11, 29, 6.5 - f * 0.8, 13, 0, t => M[t < 0.4 ? 2 : 1], 3); g.line(8, 22, 5.5 - f, 11, 0, M[1], 2);              // tail
  g.limbs([[22, 20, 4.4, 20.6, 13, 2.2, 0], [20.6, 13, 1.9, 22.4 - s, 3, 1.5, 0], [43, 20, 3, 45.4, 12, 1.8, 0], [45.4, 12, 1.6, 45 + s, 3, 1.4, 0]], 1, A, 0.36, 0.05, leg); g.hoof(22.6 - s, 2); g.hoof(45.2 + s, 2);
  g.ear(50, 44 - nod, -0.6, 5, 1.2, 3, A);
  const near = relief([[30, 24.4, 15, 6.8, 7, 0], [17.6, 25.6, 7.4, 7.2, 7, 1], [41, 25, 6.8, 7.6, 7, 1], [52.4, 40.4 - nod, 3.7, 3.4, 4, 4]],
    [[39.5, 28, 6, 50, 40 - nod, 3.3, 2], [52, 41 - nod, 3.2, 59.6, 34 - nod, 2.2, 4], [17, 22, 5.8, 14, 13, 2.4, 3], [14, 13, 2.1, 15.6 + s, 3, 1.6, 3], [39.6, 19, 3.7, 39, 11.5, 2, 3], [39, 11.5, 1.8, 38.8 - s, 3, 1.5, 3]]);
  g.shape(near, 5, (x, u, l, X, Y) => { const v = grain(l, X, Y);
    if (x > 58) return step(z ? DARK : C.umber, v + 0.12, X, Y); const c = u < 19 || z ? leg(x, u) : null; if (c && (z || x < 22 || x > 35)) return z && v < 0.3 ? DARK[0] : c;
    return step(o.dapple && u > 19 && x < 34 && hash(X >> 1, Y >> 1, 5) > 0.72 ? C.white : A, v, X, Y); });
  g.hoof(16 + s, 9); g.hoof(39 - s, 9);
  for (let i = 0; i <= 16; i++) { const t = i / 16, x = 37 + t * 12.6, u = 32.2 + t * (11.4 - nod); g.dot(x - 0.6, u, 3, 3, 8, z ? (i % 3 ? DARK[1] : PALE[4]) : M[i % 3 ? 1 : 3]); if (!z && i > 3 && i % 2) g.dot(x + 0.6, u - 2.2, 2, 3, 9, M[2]); }   // mane falling on the neck
  if (!z) g.line(50.6, 43.4 - nod, 53.4, 41.6 - nod, 9, M[1], 2);                                                           // forelock
  g.ear(50.8, 43 - nod, -0.6 - f, 5.6, 1.4, 12, A, A[1]); g.dot(53.6, 40.6 - nod, 2, 2, 14, INK); g.dot(53.1, 41.9 - nod, 2, 1, 13, A[4]); g.dot(60.4, 34 - nod, 1, 1, 14, INK); g.line(58, 31.9 - nod, 60, 32.2 - nod, 13, A[0]);
  if (o.tack) { const R = '#7a2f28'; g.line(56.6, 38 - nod, 55, 33.4 - nod, 13, R); g.line(51, 43 - nod, 51.6, 36.4 - nod, 13, R); g.line(51.6, 36.6 - nod, 56, 34.6 - nod, 13, R); }
  if (o.tack === 'saddle') { const on = tones(o.cloth || '#a83a34'); g.shape(near, 10, (x, u, l, X, Y) => u < 20.8 ? step(tones('#e4b048'), l, X, Y) : step(on, l * 0.9, X, Y), (x, u) => x > 21.5 && x < 35.5 && u > 19.4 && u < 34); g.shape(relief([[29, 32, 6, 3, 4, 0]], [[24, 33, 2, 23.2, 36.6, 1, 1], [34, 33, 1.8, 35, 36, 1, 1]]), 11, (x, u, l, X, Y) => step(tones('#6e4630'), l, X, Y)); g.line(30, 30, 30.4, 19, 12, '#4a2c22'); g.dot(30.4, 17.6, 3, 2, 12, '#8a8490'); g.line(36, 32, 51, 37 - nod, 12, '#5a3226'); }
  if (o.tack === 'collar') { g.line(40.6, 35, 45.4, 20, 11, '#5a3226', 3); g.line(41.2, 35, 46, 20, 12, '#c89040', 1); g.line(45, 25, 8, 22, 11, '#4a2c22', 1); g.line(29, 31, 29.5, 18, 11, '#5a3226', 2); }
};

// ---- cattle -------------------------------------------------------------------------------------------------
// o.kind: 'cow', 'ox', 'zebu', 'buffalo', 'yak'. o.graze puts the head down to the grass.
const cow = (o = {}) => (f, s) => (b, F) => {
  const g = beast(b, F, o), A = C[o.coat || 'red'], kind = o.kind || 'cow', buf = kind === 'buffalo', yak = kind === 'yak', low = o.graze && !s, n = f && !s ? 1 : 0;
  const patch = (X, Y, x, u) => o.patch && noise(X, Y, 9, o.patch) > 0.56 && u > 17, hy = low ? 9 + n : buf || yak ? 25 - n : 28.5 - n, hx = low ? 55.5 : 54.5;
  g.line(8.4, 27, 6.6 - f, 12, 1, A[1], 2); g.dot(6.4 - f, 10.6, 3, 5, 2, yak ? A[1] : DARK[1]);                              // tail and tuft
  g.limbs([[18, 17, 4.6, 18.4, 10, 2.3, 0], [18.4, 10, 2, 19.6 - s, 3, 1.8, 0], [47, 16, 3.6, 48.4, 9.5, 2.2, 0], [48.4, 9.5, 2, 48.4 + s, 3, 1.7, 0]], 1, A, 0.36, 0.05); g.hoof(19.8 - s, 2, 5); g.hoof(48.6 + s, 2, 5);
  const solids = [[29, 20.6, 16, 8.4, 7, 0], [14.4, 22, 7, 7.6, 7, 1], [42.5, 21.4, 7.6, 9, 7, 1], [hx, hy, 4.2, 4, 4, 4]];
  if (kind === 'zebu') solids.push([39, 30, 5, 4.6, 5, 1]); if (yak) solids.push([39, 28, 9, 6.4, 6, 1]);
  const near = relief(solids, [low ? [45, 21, 7, 53.5, 11.5, 4.2, 2] : [44.5, 22.5, 7, hx - 1.5, hy - 0.4, 4.4, 2], low ? [hx, 9 + n, 4, 60, 3.6 + n, 2.9, 4] : [hx, hy, 4, 61, hy - 6, 3, 4],
    [14, 18, 5.6, 12.4, 10, 2.6, 3], [12.4, 10, 2.3, 13.2 + s, 3, 1.9, 3], [43, 15, 4.2, 42.6, 9.5, 2.4, 3], [42.6, 9.5, 2.1, 42.4 - s, 3, 1.9, 3]]);
  if (kind === 'cow') { g.shape(relief([[20.6, 12.6, 4, 3.4, 4, 0]], []), 4, (x, u, l, X, Y) => step(C.pink, l * 0.8 + 0.1, X, Y)); g.dot(20, 9, 1, 2, 4, '#b07a70'); g.dot(22.6, 9, 1, 2, 4, '#b07a70'); }
  if (o.dewlap || kind === 'zebu') g.shape(relief([[49, 17.5, 4.4, 5, 3, 0]], []), 4, (x, u, l, X, Y) => step(A, l * 0.6, X, Y));
  g.shape(near, 5, (x, u, l, X, Y) => { const v = grain(l, X, Y, yak ? 0.24 : 0.12), tip = low ? u < 4.8 + n && x > 57 : x > 59.4;
    if (tip) return step(buf || yak ? DARK : C.pink, v * 0.7 + (buf || yak ? 0.25 : 0.2), X, Y); if (o.blaze && x > 55 && x < 58.4 && u > 6) return step(PALE, v + 0.1, X, Y); if (u < 7 && x < 50 && o.white) return step(PALE, v, X, Y);
    return step(patch(X, Y, x, u) ? (o.patchC ? C[o.patchC] : PALE) : A, v, X, Y); });
  if (yak) for (let i = 0; i < 46; i++) { const x = 8.4 + i * 0.95, q = hash(i, 3, 2), top = 16 + hash(i >> 1, 5, 2) * 7; g.line(x, top, x - 0.6, 6 + q * 5 - (i % 4 ? 0 : 1.6), 8, t => A[t > 0.75 ? 0 : t < 0.2 ? 3 : i % 3 === 0 ? 1 : 2]); }
  g.hoof(13.6 + s, 9, 5); g.hoof(42.6 - s, 9, 5);
  const H = o.horn || '#e8dcc0', T = '#6a5a50', hu = hy + 3.4, h2 = hx - 1;
  if (buf) for (const [q, z] of [[0, 16], [-2, 3]]) g.shape(relief([], [[h2 + 1 + q, hu - 0.4, 1.7, h2 - 6 + q, hu - 0.6, 1.9, 0], [h2 - 6 + q, hu - 0.6, 1.9, h2 - 11.6 + q, hu + 3, 1.6, 0], [h2 - 11.6 + q, hu + 3, 1.6, h2 - 13 + q, hu + 8, 1, 0], [h2 - 13 + q, hu + 8, 1, h2 - 11 + q, hu + 11, 0.5, 0]]), z, (x, u, l, X, Y) => step(C.horn, l * 0.9 + (z > 9 ? 0.16 : -0.1), X, Y));
  else if (kind === 'zebu') for (const [q, z] of [[0.6, 14], [-3, 3]]) { g.line(h2 + q, hu, h2 + q * 2 - 1.6, hu + 5, z, H, 2); g.line(h2 + q * 2 - 1.6, hu + 5, h2 + q * 2 + 1.4, hu + 11, z, t => t > 0.7 ? T : H, 1); }
  else for (const [q, z] of [[1, 14], [-2.4, 3]]) { g.line(h2 + q, hu, h2 + q + 1.8, hu + 2.4, z, H, 2); g.line(h2 + q + 1.8, hu + 2.4, h2 + q + 2, hu + (kind === 'ox' || yak ? 6.4 : 4.4), z, t => t > 0.6 ? T : H, 1); }
  g.ear(hx - 3, hy + 1.8, -5, low ? 1 : -1.6 + n, 1.3, 13, A, A[1]); g.dot(hx + 1.6, hy + 1, 2, 2, 14, INK); g.dot(hx + 1.2, hy + 2.3, 2, 1, 13, A[4]); const ny = low ? 3.8 + n : hy - 5.4; g.dot(low ? 61.6 : 62.4, ny, 1, 1, 14, INK);
  if (o.yoke) { g.line(47, 32, 48.4, 13, 12, '#6e4630', 2); g.dot(47, 32.6, 5, 4, 13, '#a87848'); }
};

// ---- camels: o.humps 1 or 2, o.load 'saddle', 'bales', 'salt' or nothing -------------------------------------
const camel = (o = {}) => (f, s) => (b, F) => {
  const g = beast(b, F, o), A = C[o.coat || 'sand'], two = (o.humps || 1) === 2, n = f && !s ? 1.2 : 0;
  g.line(13.6, 32, 11.4 - f, 20, 1, A[1], 2); g.dot(11.2 - f, 18.4, 3, 4, 2, A[0]);
  g.limbs([[22, 24, 5, 20.4, 15, 2.3, 0], [20.4, 15, 2, 22.6 - s, 3, 1.6, 0], [45.4, 24, 3.6, 47.2, 14.5, 2.3, 0], [47.2, 14.5, 2, 47 + s, 3, 1.6, 0]], 1, A, 0.36, 0.05); g.hoof(23 - s, 2, 6, '#4a3428'); g.hoof(47.4 + s, 2, 6, '#4a3428');
  g.ear(58, 45.4 - n, -2.6, 2.4, 1, 3, A);
  const hump = two ? [[23.4, 37.4, 5.4, 7.4, 5, 0], [38.4, 37.6, 5, 7.4, 5, 0]] : [[31, 37.4, 9, 8.4, 6, 0]];
  const near = relief([[31.5, 30, 16, 8, 7, 0], [19, 30, 7.4, 7.2, 7, 1], [43, 29.6, 7, 7.8, 7, 1], ...hump, [59.4, 43.6 - n, 3.6, 3.2, 4, 4]],
    [[45, 30.4, 6, 52, 27.6, 4.4, 2], [52, 27.6, 4.4, 56.4, 32, 3.6, 2], [56.4, 32, 3.6, 58.2, 43 - n, 2.8, 2], [59, 43.8 - n, 3.1, 66.4, 41 - n, 2.3, 4],
      [18.4, 26, 5.8, 15.2, 15.6, 2.5, 3], [15.2, 15.6, 2.2, 17 + s, 3, 1.8, 3], [42.4, 24, 4.4, 42, 14.6, 2.6, 3], [42, 14.6, 2.2, 41.8 - s, 3, 1.8, 3]]);
  const shag = (x, u) => (u > 40 && x < 48) || (x > 48 && x < 55 && u < 27) || (two && x > 37 && x < 47 && u < 25 && u > 17);
  g.shape(near, 5, (x, u, l, X, Y) => { const v = grain(l, X, Y, 0.14); return step(A, shag(x, u) ? v * 0.7 - 0.02 + hash(X, Y >> 1, 3) * 0.12 : x > 65 ? v + 0.14 : v, X, Y); });
  g.hoof(17.6 + s, 9, 6, '#4a3428'); g.hoof(42.4 - s, 9, 6, '#4a3428');
  g.ear(58.4, 45.6 - n, -3.4, 2, 1.2, 12, A, A[1]); g.dot(61, 44.4 - n, 2, 2, 14, INK); g.dot(60.6, 45.7 - n, 3, 1, 14, A[1]); g.dot(67.6, 41.6 - n, 1, 1, 14, INK); g.line(65, 39.4 - n, 67.4, 39.8 - n, 13, A[0]);
  g.line(63.6, 44 - n, 63, 39.6 - n, 13, '#8a3a2c'); g.line(59.4, 46 - n, 60, 41 - n, 13, '#8a3a2c'); g.line(60, 41.6 - n, 63.4, 41.8 - n, 13, '#8a3a2c');
  if (!o.load) return;
  const [x0, x1] = two ? [26.5, 36] : [22.5, 40], cl = tones(o.cloth || '#a83a34');
  g.shape(near, 10, (x, u, l, X, Y) => u < 25.8 ? step(tones('#e4b048'), l, X, Y) : step(Math.floor((x - x0) / 3) % 3 === 1 ? tones('#d8a04a') : cl, l * 0.92, X, Y), (x, u) => x > x0 && x < x1 && u > 24.4 && (two || u < 42));
  if (o.load === 'saddle') { g.shape(relief([[two ? 31 : 31, two ? 37 : 45.4, two ? 4.6 : 6.4, 3, 4, 0]], two ? [] : [[25.4, 45, 1.6, 24, 50, 0.9, 1], [36.6, 45, 1.6, 38, 49, 0.9, 1]]), 11, (x, u, l, X, Y) => step(tones('#7a4a30'), l, X, Y)); }
  else { const salt = o.load === 'salt', T = tones(salt ? '#dcd8d4' : '#b89868'); for (const [cx, cu, rx, ry] of two ? [[31, 31, 7, 6.4], [31, 39.6, 5, 3.6]] : [[31, 33, 9, 6.4], [31, 45.6, 6.6, 3.4]]) { g.shape(salt ? (x, u) => Math.abs(x - cx) < rx && Math.abs(u - cu) < ry * 0.8 ? 6 + Math.min(1.4, ry * 0.8 - Math.abs(u - cu)) : -99 : relief([[cx, cu, rx, ry, 5, 0]], []), 12, (x, u, l, X, Y) => step(T, l * 0.9 + (salt && Math.abs(u - cu) < 0.7 ? -0.3 : 0), X, Y)); for (const q of [-0.5, 0.5]) g.line(cx + rx * q, cu + ry * 0.8, cx + rx * q, cu - ry * 0.8, 14, '#6a4630'); } }
};

// ---- small stock --------------------------------------------------------------------------------------------
const sheep = (o = {}) => (f, s) => (b, F) => {
  const g = beast(b, F, o), A = C.wool, H = C[o.face || 'umber'], low = o.graze && !s, n = f && !s ? 0.8 : 0, hx = low ? 28 : 27.6, hu = low ? 6.8 + n : 17 - n;
  g.limbs([[10.6, 9, 1.5, 11 - s, 2, 1.1, 0], [22, 9, 1.5, 22.4 + s, 2, 1.1, 0]], 1, H, 0.4, 0.05);
  g.limbs([[8, 9, 1.7, 7.6 + s, 2, 1.2, 0], [19.6, 9, 1.7, 19.4 - s, 2, 1.2, 0]], 4, H, 0.7, 0.1); for (const [x, z] of [[11 - s, 2], [22.4 + s, 2], [7.8 + s, 6], [19.6 - s, 6]]) g.dot(x, 0.8, 3, 2, z, HOOF);
  const wool = relief([[14.5, 13, 11.4, 6.6, 6, 0], [7.4, 13.4, 5.6, 5.8, 6, 0.5], [20.6, 13.6, 5.8, 6.2, 6, 1], [3, 12, 1.8, 3, 2, 0]], [low ? [21, 12.6, 5, 25.6, 9, 3.2, 1] : [21.4, 14.6, 5, 25.6, 17, 3.2, 1]]);
  const curl = (x, u) => wool(x, u) + Math.abs(Math.sin(x * 1.25 + Math.sin(u * 0.8) * 0.9) * Math.sin(u * 1.35 + Math.sin(x * 0.7))) * 1.1;
  g.shape((x, u) => { const h = wool(x, u); return h < -50 ? h : curl(x, u); }, 7, (x, u, l, X, Y) => step(A, l * 0.74 + 0.2 - (u < 9.4 ? 0.14 : 0), X, Y));
  g.shape(relief([[hx, hu, 2.6, 2.5, 3, 3]], [low ? [hx, hu, 2.4, 30.6, 3 + n, 1.6, 3] : [hx, hu, 2.4, 32, hu - 3, 1.6, 3]]), 10, (x, u, l, X, Y) => step(H, l * 0.8 + 0.12, X, Y));
  g.ear(hx - 1, hu + 0.9, -3.4, -1.2 + n, 0.9, 13, H, H[1]); g.shape(relief([[hx - 1, hu + 2.4, 2.4, 1.5, 2, 0]], []), 12, (x, u, l, X, Y) => step(A, l * 0.7 + 0.24, X, Y)); g.dot(hx + 1.6, hu + 0.6, 1, 1, 14, o.face ? INK : '#f0e8d8');
};
const goat = (o = {}) => (f, s) => (b, F) => {
  const g = beast(b, F, o), A = C[o.coat || 'buff'], n = f && !s ? 0.9 : 0, P = o.patch, G = o.antelope;
  g.limbs([[10.4, 12, 2.4, 10, 7, 1.2, 0], [10, 7, 1.1, 10.8 - s, 1.6, 0.9, 0], [21.6, 12, 1.8, 22.4, 7, 1.2, 0], [22.4, 7, 1, 22.4 + s, 1.6, 0.9, 0]], 1, A, 0.36, 0.05); g.dot(11 - s, 0.8, 2, 2, 2, HOOF); g.dot(22.6 + s, 0.8, 2, 2, 2, HOOF);
  g.line(5, 17, 2.6, 20 + f, 6, t => A[t > 0.5 ? 4 : 2], 2);
  g.ear(25, 24.6 - n, -2, 1.4, 0.8, 3, A);
  const near = relief([[14.4, 14.4, 9.6, 4.9, 5, 0], [8.4, 15, 4.4, 4.5, 5, 0.6], [20.4, 15.2, 4.2, 5, 5, 0.6], [26, 24 - n, 2.4, 2.3, 3, 3]],
    [[20.6, 17, 3.6, 25.2, 23.4 - n, 2.1, 1.5], [26, 24 - n, 2.1, 31, 20.8 - n, 1.4, 3], [8, 13, 3.3, 6.8, 7.4, 1.5, 2], [6.8, 7.4, 1.2, 7.4 + s, 1.6, 1.1, 2], [19.8, 12, 2.4, 19.4, 7, 1.3, 2], [19.4, 7, 1.1, 19.2 - s, 1.6, 1.1, 2]]);
  g.shape(near, 5, (x, u, l, X, Y) => { const v = grain(l, X, Y, 0.12); if (G && u < 13 && x > 8 && x < 19) return step(PALE, v, X, Y); return step(P && noise(X, Y, 7, P) > 0.55 ? (o.patchC ? C[o.patchC] : C.umber) : u > 18.2 && x < 21 && !G ? A.slice(0, 5) : A, v, X, Y); });
  g.dot(7.6 + s, 0.8, 3, 2, 9, HOOF); g.dot(19.4 - s, 0.8, 3, 2, 9, HOOF);
  if (G) for (const [q, z] of [[0, 14], [-1.4, 3]]) { g.line(25.6 + q, 26 - n, 24.4 + q, 30.4 - n, z, '#4a3a36', 1); g.line(24.4 + q, 30.4 - n, 25.4 + q, 34 - n, z, '#2e2428', 1); }
  else for (const [q, z] of [[0, 14], [-1.6, 3]]) { g.line(25.6 + q, 25.8 - n, 23.8 + q, 29 - n, z, '#8a7a68', 2); g.line(23.8 + q, 29 - n, 20.6 + q, 30.4 - n, z, '#5e5048', 1); }
  g.ear(24.8, 24.2 - n, -3.4, -1 + n, 0.9, 13, A, A[1]); g.dot(27.4, 24.4 - n, 1, 1, 14, INK); g.dot(31.6, 21.4 - n, 1, 1, 14, INK);
  if (!G) g.line(28.8, 20 - n, 28.4, 16.6 - n, 12, t => t > 0.5 ? A[3] : A[4], 2);
};
const llama = (o = {}) => (f, s) => (b, F) => {
  const g = beast(b, F, o), A = C[o.coat || 'wool'], n = f && !s ? 0.8 : 0;
  g.limbs([[14, 16, 3.6, 13.4, 9.6, 1.6, 0], [13.4, 9.6, 1.4, 14.6 - s, 2, 1.1, 0], [28, 16, 2.6, 28.8, 9.4, 1.6, 0], [28.8, 9.4, 1.3, 28.8 + s, 2, 1.1, 0]], 1, A, 0.4, 0.06); g.dot(14.8 - s, 1, 3, 2, 2, HOOF); g.dot(29 + s, 1, 3, 2, 2, HOOF);
  g.ear(31.4, 42 - n, -0.4, 4, 0.8, 3, A);
  const near = relief([[18, 21, 12.6, 7, 6, 0], [10, 21.4, 6, 6.6, 6, 0.6], [25.4, 21.6, 6, 7, 6, 0.8], [4.4, 21.4, 2.4, 3.6, 3, 0], [32.6, 40.4 - n, 2.9, 2.6, 3, 3]],
    [[26, 24, 5.6, 30.6, 33, 3.6, 1.5], [30.6, 33, 3.6, 32, 40 - n, 2.7, 1.5], [33, 40.6 - n, 2.5, 38, 38.8 - n, 1.6, 3], [10, 18, 4.8, 9, 10, 1.9, 2], [9, 10, 1.6, 9.8 + s, 2, 1.3, 2], [25, 17, 3.4, 24.8, 9.8, 1.8, 2], [24.8, 9.8, 1.5, 24.6 - s, 2, 1.3, 2]]);
  const wool = (x, u) => (x < 31 && u > 14) || (x < 34.6 && u > 25 && u < 38);
  g.shape((x, u) => { const h = near(x, u); return h < -50 || !wool(x, u) ? h : h + Math.abs(Math.sin(x * 1.1 + u * 0.3) * Math.sin(u * 0.95 - x * 0.2)) * 0.9; }, 5, (x, u, l, X, Y) => step(A, l * 0.76 + 0.17 - (u < 16 ? 0.06 : 0), X, Y));
  g.dot(10 + s, 1, 4, 2, 9, HOOF); g.dot(24.8 - s, 1, 4, 2, 9, HOOF);
  g.ear(32, 42 - n, -0.2 - f * 0.6, 4.6, 1, 12, A, C.pink[2]); g.dot(34.6, 41 - n, 1, 2, 14, INK); g.dot(38.6, 39.4 - n, 1, 1, 14, INK);
  for (const [x, c] of [[31.8, '#c8402e'], [30.2, '#e8b84a']]) g.dot(x, 45.4 - n, 1, 2, 14, c);
  g.shape(near, 10, (x, u, l, X, Y) => step(tones(['#c23a34', '#e0a83c', '#2f7a9a', '#c23a34'][Math.min(3, Math.floor((x - 11.5) / 3))]), l * 0.95, X, Y), (x, u) => x > 11.5 && x < 23.4 && u > 18);   // woven saddle cloth
  if (o.load) { g.shape(relief([[17.4, 28.6, 7.4, 4.4, 4, 0]], []), 12, (x, u, l, X, Y) => step(tones('#c8a870'), l, X, Y)); g.line(13.6, 32, 13.6, 25, 14, '#6a4630'); g.line(21, 32, 21, 25, 14, '#6a4630'); }
};
const pig = (o = {}) => (f, s) => (b, F) => {
  const g = beast(b, F, o), A = C[o.coat || 'umber'], n = f && !s ? 1 : 0;
  g.limbs([[10, 7, 2.6, 10.4 - s, 2, 1.4, 0], [24, 7, 2.4, 24.4 + s, 2, 1.4, 0]], 1, A, 0.36, 0.05); g.line(3.6, 13, 1.4, 14.6 + f, 3, A[3]); g.dot(1.6, 12.6 + f, 2, 1, 3, A[2]);
  g.shape(relief([[15, 11, 12.4, 6.6, 6, 0], [8, 11.4, 5.8, 6, 6, 0.6], [22.6, 11.2, 5.6, 6.2, 6, 0.8], [28, 10.6 - n, 4, 4, 4, 2]], [[28, 10.4 - n, 3.4, 33.4, 7.6 - n, 1.9, 3], [7.6, 8, 3.4, 7.4 + s, 2, 1.6, 2], [21.4, 7.6, 2.8, 21.2 - s, 2, 1.6, 2]]), 5, (x, u, l, X, Y) => x > 33.6 ? C.pink[3] : step(o.belt && x > 19 && x < 24 ? C.pink : A, grain(l, X, Y, 0.2), X, Y));
  for (const [x, z] of [[10.6 - s, 2], [24.6 + s, 2], [7.4 + s, 9], [21.2 - s, 9]]) g.dot(x, 0.8, 3, 2, z, HOOF);
  g.ear(27.4, 13.4 - n, 3, -0.6 - f, 1.4, 12, A, A[1]); g.dot(30, 11 - n, 1, 1, 14, INK); g.dot(34.6, 7.6 - n, 2, 3, 14, C.pink[3]); g.dot(34.8, 7.6 - n, 1, 1, 15, '#6a3a38'); for (let i = 0; i < 9; i++) g.dot(12 + i * 1.5, 17 - Math.abs(i - 3) * 0.12, 1, 2, 6, A[i % 2 ? 0 : 1]);
};
const dog = (o = {}) => (f, s) => (b, F) => {
  const g = beast(b, F, o), A = C[o.coat || 'dun'];
  g.limbs([[9.4, 9, 2, 8.8, 5.4, 1.1, 0], [8.8, 5.4, 1, 10 - s, 1.4, 0.9, 0], [21.4, 9, 1.5, 22, 1.4, 0.9, 0]], 1, A, 0.36, 0.05);
  const w = f ? 1.4 : 0; g.limbs([[5.6, 13.4, 1.4, 2.6, 16 + w, 1.2, 0], [2.6, 16 + w, 1.2, 3.4 + w * 0.4, 19.6 + w, 0.8, 0]], 4, A, 0.8, 0.12);
  g.ear(24.4, 21, -0.8, 3.4, 0.9, 3, A);
  g.shape(relief([[13, 12, 8, 3.4, 4, 0], [19.4, 12, 4, 4.4, 4, 0.8], [7.4, 12.2, 3.2, 3.4, 4, 0.6], [25, 19.4, 2.6, 2.5, 3, 3]], [[20.4, 14, 2.9, 24, 18.4, 2, 1], [25.4, 19.4, 2, 30, 17.6, 1.2, 3], [7, 10.6, 2.6, 5.6, 5.6, 1.2, 2], [5.6, 5.6, 1, 6.6 + s, 1.4, 1, 2], [19.2, 9.6, 1.9, 19, 1.4, 1, 2]]), 5, (x, u, l, X, Y) => step(u < 10.6 && x > 9 && x < 24 && u > 6 ? PALE : A, grain(l, X, Y) + (x > 28 ? -0.24 : 0), X, Y));
  g.ear(25, 21.2, -0.6 - f, 3.8, 1.1, 12, A, A[1]); g.dot(26.6, 20, 1, 1, 14, INK); g.dot(31, 18.4, 2, 1, 14, INK); g.line(22.4, 18.4, 24, 15.6, 12, o.collar || '#a83a34');
};
const giraffe = () => (f, s) => (b, F) => {
  const o = { w: 52 }, g = beast(b, F, o), A = C.dun, n = f && !s ? 0.8 : 0;
  g.line(8.4, 34, 6.4 - f, 23, 1, A[1]); g.dot(6.2 - f, 21.4, 2, 4, 2, DARK[1]);
  g.limbs([[14, 27, 3.8, 13.4, 16, 1.9, 0], [13.4, 16, 1.6, 14.6 - s, 2.6, 1.2, 0], [29, 28, 2.8, 30, 16, 1.7, 0], [30, 16, 1.4, 30 + s, 2.6, 1.2, 0]], 1, A, 0.4, 0.08); g.hoof(14.8 - s, 2, 3); g.hoof(30.2 + s, 2, 3);
  const near = relief([[18.6, 33, 11.4, 6.2, 6, 0], [12, 32.4, 5.4, 5.6, 6, 0.6], [26, 35, 5.6, 7.4, 6, 0.8], [40, 66 - n, 2.7, 2.5, 3, 3]],
    [[26.6, 38, 5, 33.4, 52, 2.9, 1.5], [33.4, 52, 2.9, 39, 65 - n, 2.1, 1.5], [40, 66 - n, 2.3, 46, 62.6 - n, 1.5, 3], [11.4, 29, 4.4, 9.6, 16.4, 2, 2], [9.6, 16.4, 1.7, 10.2 + s, 2.6, 1.4, 2], [25.8, 29, 3.4, 25.6, 16.4, 1.9, 2], [25.6, 16.4, 1.6, 25.4 - s, 2.6, 1.4, 2]]);
  const cell = (x, u) => { let a = 9, c = 9; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const gx = Math.floor(x / 4.4) + i, gu = Math.floor(u / 4.4) + j, d = Math.hypot(x - (gx + 0.2 + hash(gx, gu, 1) * 0.6) * 4.4, u - (gu + 0.2 + hash(gx, gu, 2) * 0.6) * 4.4); if (d < a) { c = a; a = d; } else if (d < c) c = d; } return c - a; };
  g.shape(near, 5, (x, u, l, X, Y) => step(u > 13 && x < 39 && cell(x, u) > 1.1 ? C.red : C.dun, grain(l, X, Y, 0.06) + (u < 13 ? 0.12 : 0), X, Y)); g.hoof(10.4 + s, 9, 3); g.hoof(25.6 - s, 9, 3);
  for (let i = 0; i < 20; i++) g.dot(29.6 + i * 0.44 - 3.4 + i * 0.03, 45 + i * 1.12, 2, 1, 8, C.red[i % 2 ? 1 : 2]);
  for (const [q, z] of [[0, 14], [-1.6, 3]]) { g.line(39.6 + q, 68 - n, 39.2 + q, 71 - n, z, C.dun[2]); g.dot(39.2 + q, 71.6 - n, 2, 2, z, DARK[1]); }
  g.ear(38.4, 67 - n, -3.6, 0.6, 0.9, 12, A); g.dot(41.6, 66.8 - n, 1, 2, 14, INK); g.dot(46.8, 63.4 - n, 1, 1, 14, INK);
};

// ---- the pictures -------------------------------------------------------------------------------------------
// [draw, canvas width, height above the ground]. The canvas has 3 pixels under the feet for the shadow.
const pic = (draw, w, h, f, s) => [w, h + 3, p => { p.cast(Math.round(w * 0.14), h, Math.round(w * 0.72), 3); build(p, b => draw(f, s)(b, h)); }];
const both = (key, make, o, w, h, stride = 3) => {
  const draw = make({ ...o, w }); const right = make({ ...o, w, dir: 1 }); STRIDE[key] = { _a: pic(right, w, h, 0, stride), _b: pic(right, w, h, 1, -stride), _s: pic(right, w, h, 0, 0) };
  HERD[key] = pic(draw, w, h, 0, 0); HERD[key + '_w'] = o.walk ? pic(draw, w, h, 1, stride) : pic(draw, w, h, 1, 0);
};
export const HERD = {}, STRIDE = {};   // STRIDE: for animals that go along a path, two walking pictures and one standing, always facing right
export const herd = (...keys) => Object.fromEntries(keys.flatMap(k => [[k, HERD[k]], [k + '_w', HERD[k + '_w']]]));
// For pictures with an animal in them (a sleigh, a carriage, a pen): the same drawing, moved by dx and dz inside a bigger one.
const moved = (b, dx, dz) => ({ ...b, fill: (x, y, w, h, z, ...a) => b.fill(x + dx, y, w, h, z + dz, ...a), box: (x, y, w, h, z, ...a) => b.box(x + dx, y, w, h, z + dz, ...a) });
export const putHorse = (b, F, dx, dz, o, f, s = 0) => horse(o)(f, s)(moved(b, dx, dz), F), putCow = (b, F, dx, dz, o, f, s = 0) => cow(o)(f, s)(moved(b, dx, dz), F);
const L = { dir: -1 };
both('k_sheep', sheep, { graze: 1 }, 35, 23, 1.6); both('q_sheep', sheep, { ...L, face: 'wool' }, 35, 23, 1.6); both('c10_sheep', sheep, { walk: 1 }, 35, 23, 1.6);
both('k_goat', goat, { coat: 'buff' }, 34, 32, 2); both('c7_goat', goat, { coat: 'white', patch: 4, walk: 1 }, 34, 32, 2); both('ch1_goat', goat, { coat: 'buff', patch: 9, patchC: 'white', walk: 1, k: 0.8 }, 28, 26, 2);
both('m_game', goat, { ...L, coat: 'dun', antelope: 1 }, 34, 36, 2);
both('k_pig', pig, { coat: 'umber', belt: 1 }, 37, 19, 1.6); both('n_dog', dog, {}, 34, 26, 1.6);
both('q_cow', cow, { ...L, k: 0.9, patch: 5, blaze: 1, graze: 1 }, 58, 33); both('r_cow', cow, { k: 0.9, coat: 'white', patch: 5, patchC: 'red' }, 58, 33); both('c7_cow', cow, { k: 0.85, kind: 'zebu', coat: 'red', patch: 6, walk: 1 }, 55, 40);
both('m_ox', cow, { ...L, k: 0.92, kind: 'yak', coat: 'umber' }, 60, 37); both('v_buffalo', cow, { ...L, k: 0.92, kind: 'buffalo', coat: 'slate' }, 60, 36);
both('q_horse', horse, { ...L, k: 0.9, coat: 'dun', tack: 'saddle' }, 57, 46); both('r_horse', horse, { k: 0.9, coat: 'bay' }, 57, 46); both('r_grey', horse, { k: 0.9, coat: 'grey', mane: 'slate', dapple: 1 }, 57, 46);
both('c14_horse', horse, { k: 0.86, coat: 'bay', tack: 'saddle', walk: 1 }, 55, 44); both('c4_pony', horse, { k: 0.7, coat: 'dun', walk: 1 }, 45, 36, 4); both('c9_zebra', horse, { k: 0.76, coat: 'white', zebra: 1, walk: 1 }, 48, 39);
both('m_camel', camel, { ...L, k: 0.86, humps: 2, load: 'bales', coat: 'sand' }, 62, 43); both('h_camel', camel, { ...L, k: 0.86, load: 'saddle' }, 62, 45); both('c7_camel', camel, { k: 0.86, load: 'salt' }, 62, 45);
both('l_llama', llama, { load: 1 }, 42, 48, 2); both('i_llama', llama, { coat: 'buff' }, 42, 48, 2); both('c12_llama', llama, { coat: 'red', k: 0.9 }, 38, 43, 2); both('c9_giraffe', giraffe, { walk: 1 }, 52, 74);
// the plough ox: a red ox under a yoke, a beam behind it, and the plough with its iron share
const plough = f => [92, 41, p => { p.cast(30, 38, 54, 3); build(p, b => { const F = 38, g = (x0, y0, x1, y1, c, t) => { const n = Math.abs(x1 - x0) + Math.abs(y1 - y0); for (let i = 0; i <= n; i++) b.box(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), t, t, 12, c); };
  g(77, 14, 60, 18, '#5a3a28', 1); g(60, 18, 14, 27, '#8a5a38', 2); g(4, 13, 13, 31, '#8a5a38', 2); g(2, 13, 6, 13, '#a87848', 2); g(13, 30, 23, 35, '#6b4630', 3); g(18, 35, 26, 36, '#9aa4b0', 2); b.box(20, 34, 6, 1, 13, '#d0d8e0'); putCow(b, F, 32, 0, { w: 60, k: 0.92, kind: 'ox', coat: 'red', yoke: 1 }, f, f ? -3 : 3); }); }];
HERD.k_ox = plough(0); HERD.k_ox_w = plough(1);
// a cattle pen: a rail behind, three beasts, a rail in front and hay on the ground
const rail = (b, y, w, z) => { for (let x = 3; x < w - 3; x += 14) { b.box(x, y - 14, 3, 16, z + 1, '#7a5034'); b.box(x, y - 14, 1, 16, z + 2, '#b0805a'); } for (const q of [-11, -5]) { b.box(1, y + q, w - 2, 2, z, '#a8744a'); b.box(1, y + q, w - 2, 1, z, '#cc9a68'); b.box(1, y + q + 2, w - 2, 1, z, '#5a3a2a'); } };
const pen = f => [104, 54, p => { p.cast(6, 49, 90, 4); build(p, b => { rail(b, 30, 104, -40); putCow(b, 41, 2, -30, { w: 55, k: 0.86, coat: 'red', blaze: 1 }, f); putCow(b, 40, 46, -30, { w: 55, k: 0.86, dir: -1, coat: 'umber' }, 1 - f); putCow(b, 47, 24, 0, { w: 55, k: 0.86, coat: 'white', patch: 5, patchC: 'red' }, f); for (let i = 0; i < 60; i++) b.box(74 + hash(i, 1, 4) * 18 + (i % 5) - 2, 49 - hash(i, 2, 4) * 7 * (1 - Math.abs(hash(i, 1, 4) - 0.5) * 1.6), 3, 1, 18, i % 3 ? '#d8b050' : '#a88438'); rail(b, 51, 104, 40); }); }];
HERD.la_pen = pen(0); HERD.la_pen_w = pen(1);

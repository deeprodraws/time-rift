// A pack donkey seen from the side, facing right. It is modelled like the elephants of chapter 15,
// from rounded solids [x, up, rx, ry, thickness, lift] and limbs [x0, up0, r0, x1, up1, r1, lift], joined
// smoothly and lit from the top left. Slim legs with real hocks and knees, a deep chest, a long head,
// tall ears, a pale muzzle and belly, and the dark cross donkeys have on the shoulder.
import { noise, step } from './land.js';
import { round, tones } from './facade.js';

// solids and limbs to a height at every point, and the light on it (the same as in chapter 15)
export const relief = (solids, limbs) => (x, u) => {
  let h = -99; for (const [cx, cu, rx, ry, t, o] of solids) { const q = 1 - ((x - cx) / rx) ** 2 - ((u - cu) / ry) ** 2; if (q > 0) h = Math.max(h, o + t * Math.sqrt(q)); }
  for (const [x0, u0, r0, x1, u1, r1, o] of limbs) { const dx = x1 - x0, du = u1 - u0, t = Math.max(0, Math.min(1, ((x - x0) * dx + (u - u0) * du) / (dx * dx + du * du || 1))), r = r0 + (r1 - r0) * t, q = r * r - (x - x0 - dx * t) ** 2 - (u - u0 - du * t) ** 2; if (q > 0) h = Math.max(h, o + Math.sqrt(q)); }
  return h;
};
export const lit = (f, x, u) => { const h = f(x, u), e = 1.2, g = (a, b) => { const p = f(x + a, u + b); return p < -50 ? h - 3 : p; }, nx = g(-e, 0) - g(e, 0), nu = g(0, -e) - g(0, e), l = Math.hypot(nx, nu, 2 * e); return Math.max(0, (-0.48 * nx + 0.66 * nu + 0.58 * 2 * e) / l); };
const line = (b, x0, y0, x1, y1, z, hex, t = 1) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let k = 0; k <= n; k++) b.box(x0 + (x1 - x0) * k / n - (t - 1) / 2, y0 + (y1 - y0) * k / n - (t - 1) / 2, t, t, z, hex); };

export const shades = a => a.map(h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)));
const COATS = { grey: shades(['#4e4448', '#6e6260', '#8f827c', '#ac9f96', '#c4b8ac', '#d8cec0']), brown: shades(['#3c2a2a', '#5c4238', '#7c5a46', '#9a7458', '#b48e6e', '#cca886']) };
const PALE = ['#b0a090', '#d0c2b0', '#e8dece', '#f8f0e2'].map(h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)));
// f is the picture (0 or 1). o.walk moves the legs, o.coat is 'grey' or 'brown', o.bare leaves off the load.
const far = s => relief([], [[20, 18, 4, 18.5 - s * 0.4, 11, 2.1, 0], [18.5 - s * 0.4, 11, 1.8, 20.4 - s, 3, 1.4, 0], [37.5, 19, 2.8, 40.4 + s * 0.5, 11, 1.7, 0], [40.4 + s * 0.5, 11, 1.5, 39.8 + s, 3, 1.4, 0]]);
const near = s => relief([[26, 22.5, 12.5, 6.4, 7, 0], [15.5, 23.2, 6.6, 6.6, 7, 1], [35.5, 22.5, 6, 7.2, 7, 1], [46.4, 35.2, 3.7, 3.5, 4, 4]],
  [[36, 25.5, 5, 44.5, 35, 3, 2], [46, 35.4, 3.4, 53, 29.6, 2.3, 4], [15, 20, 5, 12.4 + s * 0.4, 11, 2.3, 3], [12.4 + s * 0.4, 11, 2.1, 14 + s, 3, 1.6, 3], [34.6, 18, 3.4, 33.8 - s * 0.5, 10.5, 1.8, 3], [33.8 - s * 0.5, 10.5, 1.6, 33.8 - s, 3, 1.5, 3]]);
export const donkey = (f, o = {}) => (b, F) => {
  const s = o.walk ? (f ? 3 : -3) : 0, FAR = far(s), NEAR = near(s), COAT = COATS[o.coat || 'grey'];
  const G = F + 5, up = j => { const u = F - j - 0.5; return u > 6 ? u + 5 : u; };   // short legs: a donkey is lower than a horse, so the shins skip five pixels
  const all = (g, z, m, on) => b.fill(0, 0, 58, F, z, (X, Y, i, j) => m(i + 0.5, up(j), X, Y), (i, j) => { const x = i + 0.5, u = up(j); return u > 1.5 && g(x, u) > -50 && (!on || on(x, u)); });
  const hoof = (x, z) => b.box(x - 2, F - 3, 4, 3, z, '#2a2226');
  line(b, 9.5, G - 25, 7 - f, G - 13, 1, () => COAT[2], 1); b.box(5 - f, G - 13, 3, 5, 2, '#2e262a');          // thin tail with a dark tuft
  all(FAR, 1, (x, u, X, Y) => step(COAT, lit(FAR, x, u) * 0.36 + 0.06, X, Y)); hoof(20.4 - s, 1); hoof(40 + s, 1);
  b.fill(45, G - 45 + f, 4, 9, 3, (X, Y, i) => COAT[i ? 2 : 1], (i, j) => Math.abs(i - 1.6) < 0.5 + Math.min(j, 9 - j * 0.6) * 0.34);   // far ear
  all(NEAR, 5, (x, u, X, Y) => {
    const l = lit(NEAR, x, u) * 0.86 + 0.08 + (noise(X, Y, 4, 7) - 0.5) * 0.1;
    if (x > 50.4) return step(PALE, l * 0.6 + 0.42, X, Y); if (x > 18.5 && x < 31 && u < 19.4 && u > 15.5) return step(PALE, l + 0.12, X, Y);      // muzzle and belly
    if (Math.abs(x - 34.8) < 0.8 && u > 19) return COAT[1];                                                 // shoulder stripe
    if (x < 37 && u < 13 && u > 7 && Math.floor(u) % 3 === 0) return COAT[1];                               // faint leg bars
    return step(COAT, l + (x > 43 ? 0.14 : 0), X, Y);
  }); hoof(14 + s, 9); hoof(34 - s, 9);
  for (let k = 0; k < 11; k++) b.box(33.5 + k * 0.85, G - 32.5 - k * 0.92, 2, 3, 8, () => COAT[k % 3 ? 0 : 1]);   // short upright mane
  b.fill(41 - f, G - 47, 5, 12, 12, (X, Y, i, j) => i > 1 && i < 4 && j > 3 && j < 9 ? PALE[1] : j < 3 ? COAT[1] : COAT[i < 2 ? 4 : 3], (i, j) => Math.abs(i - 2 - (j - 6) * 0.12) < 0.6 + Math.min(j * 0.42, (12 - j) * 0.6, 1.8));   // near ear
  b.box(47, G - 37, 2, 2, 14, '#1a1418'); b.box(46, G - 35, 3, 1, 13, () => PALE[2]); b.box(53, G - 31, 1, 1, 14, '#3a2c2c'); b.box(51, G - 28, 3, 1, 14, '#5a4a48');   // eye, nostril, mouth
  b.box(50, G - 35, 1, 6, 13, '#8a3a2c'); b.box(44, G - 33, 6, 1, 13, '#8a3a2c');                           // halter
  all(NEAR, 10, (x, u, X, Y) => { const l = lit(NEAR, x, u); return u < 20.6 ? step(tones('#e4b048'), l, X, Y) : step(tones(Math.floor((x - 19) / 3) % 2 ? '#a83a34' : '#c8503c'), l, X, Y); }, (x, u) => x > 18.5 && x < 32 && u > 19.4);   // saddle blanket
  if (!o.bare) { b.box(20, G - 31, 11, 4, 12, round('#8a5a34', false)); b.ball(25.5, G - 33, 7, 3.6, 13, '#d8c49a'); b.box(21, G - 36, 1, 6, 14, '#6a4630'); b.box(29, G - 36, 1, 6, 14, '#6a4630'); }   // one rolled load on the saddle
};

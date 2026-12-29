// The pictures of First Burger in Moscow, from the still D liked (tools/stills/moscow.js). The food is modeled in Blender (tools/blender/food.py).
// Light plan: one huge low winter sun behind the domes, blue snow, warm lamps on our side of the counter. At the end the burger sign takes over from the sun.
import { canvasTex, mixc, rng } from '../../fight/paint.js';
import { makePerson } from '../../core/people.js';
import { FOODS } from './moscow-rules.js';
const O = '#160e24', HZ = 132; export const SUN = [272, 92], LOOKS = 8, CASTN = 8, SIGN = [436, 84];
const GLOW = ['#fff2c4', '#ffdc94', '#ffbc70', '#fb9668', '#e87070', '#c4587c', '#964a86', '#6a4088', '#4a3880', '#343070', '#26285c'];
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const dith = (x, y) => BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47;
const pick = (C, q, x, y, k = 0.4) => C[Math.max(0, Math.min(C.length - 1, Math.floor(q + dith(x, y) * k)))];
// big pictures are filled pixel by pixel straight into memory, which is many times faster than drawing small squares
const U = {}, u32 = h => U[h] || (U[h] = (255 << 24 | parseInt(h.slice(5, 7), 16) << 16 | parseInt(h.slice(3, 5), 16) << 8 | parseInt(h.slice(1, 3), 16)) >>> 0);
function bigTex(S, key, w, h, fill, after) { return canvasTex(S, key, w, h, p => { const d = p.c.createImageData(w, h), a = new Uint32Array(d.data.buffer); fill((col, x, y) => { if (x >= 0 && y >= 0 && x < w && y < h) a[y * w + x] = u32(col); }); p.c.putImageData(d, 0, 0); if (after) after(p); }); }
const moved = ({ R, A, E }, dx, dy) => ({ R: (c, x, y, w = 1, h = 1) => R(c, x + dx, y + dy, w, h), A: (c, a, x, y, w = 1, h = 1) => A(c, a, x + dx, y + dy, w, h), E: (c, x, y, a, b, q) => E(c, x + dx, y + dy, a, b, q) });

export const skyTex = S => bigTex(S, 'mo_sky', 480, 270, px => { for (let y = 0; y < 270; y++) for (let x = 0; x < 480; x++) px(y < HZ ? pick(GLOW, Math.pow(Math.hypot((x - SUN[0]) / 270, (y - SUN[1]) / 118), 0.78) * 9.4 + 0.9, x, y) : '#3a2c58', x, y); }, ({ R }) => {
  const r = rng(4); for (let i = 0; i < 9; i++) { const cx = r() * 480, cy = 18 + r() * 62, w = 40 + r() * 70; for (let x = -w; x < w; x++) { const t = 1 - (x / w) ** 2, h = Math.round(t * (2 + Math.sin(x * 0.13 + i) * 1.4)); if (h < 1) continue; const d = Math.abs(cx + x - SUN[0]) / 260; R(mixc('#b0527c', '#3c3474', Math.min(1, d)), cx + x, cy - h, 1, h); R(mixc('#ffd08c', '#8c5890', Math.min(1, d)), cx + x, cy, 1, 1); } }
});
function city({ R }) {
  const r = rng(9);
  for (let x = -4; x < 480;) { const w = 16 + r() * 26, h = 12 + r() * 20, n = Math.max(0, 1 - Math.abs(x + w / 2 - SUN[0]) / 190), C = mixc('#3e3570', '#b85e74', n); for (let y = 0; y < h; y++) R(C, x, HZ - h + y, w, 1); R(mixc('#6a5a9c', '#ffc88c', n), x, HZ - h, w, 1); for (let a = 3; a < w - 3; a += 4) for (let b = 4; b < h - 3; b += 5) if (r() < 0.4) R(n > 0.4 ? '#8c4668' : '#ffcf78', x + a, HZ - h + b, 2, 2); x += w + r() * 5; }
  for (let x = 292; x < 480; x++) { const n = Math.max(0, 1 - (x - SUN[0]) / 190), up = x % 6 < 4 ? 3 : 0; R(mixc('#5a2a4c', '#8c3a48', n), x, HZ - 13 - up, 1, 13 + up); if (up) R(mixc('#8c5478', '#ffb080', n), x, HZ - 16); if (x % 3 === 0) R('#4a2242', x, HZ - 8, 1, 3); }
}
function spire({ R }, x, base, w, h) {                                               // the clock tower
  const y0 = base - h, body = h * 0.62; for (let y = 0; y < body; y++) { const Y = base - y; for (let q = 0; q < w; q++) R(q < 3 ? '#e87c5c' : q < w * 0.6 ? '#9c3c4c' : '#642c4c', x + q, Y); if (y % 11 === 10) R('#ffcfa0', x, Y, w * 0.6, 1); }
  for (let y = 0; y < h * 0.12; y++) R(y % 3 ? '#8c3448' : '#ffcfa0', x + 3, base - body - y, w - 6, 1);
  for (let y = 0; y < h * 0.27; y++) { const v = 1 - y / (h * 0.27), a = (w / 2 - 2) * v; R('#2c6a68', x + w / 2 - a, base - body - h * 0.12 - y, a * 2, 1); R('#6cc0a0', x + w / 2 - a, base - body - h * 0.12 - y, Math.max(1, a * 0.5), 1); }
  const cy = base - body + 12, cx = x + w / 2; for (let b = -5; b <= 5; b++) for (let a = -5; a <= 5; a++) { const d = Math.hypot(a, b); if (d < 5.4) R(d > 4.2 ? '#ffcc5c' : '#2a2038', cx + a, cy + b); } R('#ffe49c', cx, cy - 3, 1, 4); R('#ffe49c', cx, cy, 3, 1); R('#ff5c50', cx - 1, y0 - 3, 3, 3); R('#ffd0a0', cx, y0 - 5, 1, 7);
}
// an onion dome on its drum. The side toward the sun is bright. kind: 0 twisted stripes, 1 zigzag, 2 diamonds, 3 plain gold
function onion({ R }, cx, base, drum, w, h, C, kind) {
  for (let y = 0; y < drum; y++) for (let q = -w * 0.3; q <= w * 0.3; q++) { const v = q / (w * 0.3); R(y % 8 === 7 ? '#ffd8b0' : v > 0.45 ? '#f09070' : v > -0.3 ? '#a8485c' : '#6c3054', cx + q, base - y); } 
  for (let y = drum - 9; y > 6; y -= 14) { R('#32204a', cx - 1, base - y, 3, 6); R('#ffd8b0', cx - 1, base - y - 1, 3, 1); }
  const b = base - drum; for (let y = 0; y < h; y++) {
    const t = y / h, a = w / 2 * (t < 0.34 ? 0.66 + 0.34 * Math.sin(t / 0.34 * Math.PI / 2) : Math.pow(Math.cos((t - 0.34) / 0.66 * Math.PI / 2), 0.92) * (1 - 0.34 * Math.sin((t - 0.34) / 0.66 * Math.PI)));
    for (let q = Math.ceil(-a); q <= a; q++) { const v = a < 1 ? 0 : q / a, ph = Math.asin(Math.max(-1, Math.min(1, v))) * 2.3; const s = kind === 0 ? Math.sin(ph * 2.2 + y * 0.36) > 0 : kind === 1 ? (y + Math.abs(((ph * 3 + 20) % 4) - 2) * 2) % 7 < 3.5 : kind === 2 ? (Math.floor(ph * 2 + y / 4 + 20) + Math.floor(20 - ph * 2 + y / 4)) % 2 === 0 : false; const L = v * 0.62 + (t - 0.4) * 0.3; const c = s ? C[1] : C[0]; R(L + dith(cx + q | 0, b - y) * 0.24 > 0.42 ? mixc(c, '#ffe8b8', 0.6) : L > -0.1 ? c : mixc(c, '#2c1c50', 0.46), cx + q, b - y); }
  }
  R('#ffd878', cx, b - h - 6, 1, 7); R('#ffd878', cx - 1, b - h - 4, 3, 1);
}
// one person of the line: s is the height. Coat, hat, a warm edge toward the sun and a long shadow toward us
function mini({ R, A }, x, y, s, coat, hat, bag) {
  const side = x < SUN[0] ? 1 : -1, X = Math.round(x), Y = Math.round(y), dark = mixc(coat, '#1c1440', 0.45), rim = mixc(coat, '#ffd8a0', 0.75);
  for (let k = 0; k < s * 0.7; k++) A('#34306c', 0.4, X - 2 - side * k * 0.7, Y + k * 0.34, Math.max(3, s * 0.3), 1);
  if (s < 12) { R(O, X - 1, Y - 2, 3, 2); R(coat, X - 2, Y - s + 4, 4, s - 5); R(dark, side > 0 ? X - 2 : X + 1, Y - s + 4, 1, s - 5); R(rim, side > 0 ? X + 1 : X - 2, Y - s + 4, 1, s - 6); R('#e0a088', X - 1, Y - s + 2, 2, 2); R(hat, X - 1, Y - s, 2, 2); return; }
  // near ones: boots, a coat that widens to the hem, arms, a round head and a fur hat or a scarf
  const hh = Math.round(s * 0.36), top = Y - s, neck = top + hh, hem = Y - Math.max(2, Math.round(s * 0.12)), n = hem - neck, a = s * 0.17, b = s * 0.25, q = Math.round(s * 0.19), fur = hat !== '#a03c48' && hat !== '#e0c070';
  R('#241a38', X - Math.round(a), hem, Math.max(2, Math.round(a)), Y - hem); R('#241a38', X + 1, hem, Math.max(2, Math.round(a)), Y - hem);
  for (let k = 0; k < n; k++) { const w = Math.round((k === 0 ? a * 0.9 : a + (b - a) * k / n) + (k > 0 && k < n * 0.62 ? 1.4 : 0)); for (let v = -w; v <= w; v++) R(v * side > w - 1 ? rim : v * side < -w * 0.35 ? dark : coat, X + v, neck + k); }
  R(dark, X, neck + 2, 1, n - 2); R(mixc(hat, coat, 0.3), X - q + 1, neck, q * 2 - 1, 1); if (bag) { const w = Math.round(b) + 1; R('#c8905c', X - side * w - 1, hem - 5, 4, 4); R('#6c4450', X - side * w - 1, hem - 2, 4, 1); }
  for (let k = 0; k < hh; k++) { const v = (k + 0.5) / hh * 2 - 1, w = Math.max(1, Math.round(q * Math.sqrt(1 - v * v * 0.72))); for (let u = -w; u <= w; u++) { const isHat = k < hh * 0.46 || (Math.abs(u) >= w && k < hh - 1); R(isHat ? (u * side >= w ? mixc(hat, '#ffd8a0', 0.7) : u * side < -w * 0.4 ? mixc(hat, '#1c1440', 0.4) : hat) : u * side > 0 ? '#f8c0a0' : '#d89488', X + u, top + k); } }
  if (s > 17) { R('#3a2038', X - Math.round(q * 0.5), top + Math.round(hh * 0.62)); R('#3a2038', X + Math.round(q * 0.5), top + Math.round(hh * 0.62)); } if (fur && s > 15) R(mixc(hat, '#fff0d8', 0.3), X - q + 1, top + Math.round(hh * 0.4), q * 2 - 1, 1);
}
function bubble({ R }, x, y, w, h) { R(O, x - 1, y + 1, w + 2, h - 2); R(O, x + 1, y - 1, w - 2, h + 2); R('#fff6e0', x, y + 1, w, h - 2); R('#fff6e0', x + 1, y, w - 2, h); R('#e4cdb8', x + 1, y + h - 2, w - 2, 2); const m = Math.round(x + w / 2); for (let k = 0; k < 5; k++) { R(O, m - 4 + k, y + h + k, 9 - k * 2, 1); if (k < 4) R('#fff6e0', m - 3 + k, y + h + k, 7 - k * 2, 1); } }
// the line, front first: three long bends going back to the far right
export const POS = (() => { const r = rng(33), PATH = [[452, 137], [150, 141], [104, 146], [150, 151], [430, 155], [462, 163], [420, 171], [60, 174]], Q = []; let px = -99, py = 0; for (let i = 0; i < PATH.length - 1; i++) { const [a, b] = PATH[i], [c, d] = PATH[i + 1], n = Math.ceil(Math.hypot(c - a, d - b)); for (let k = 0; k < n; k++) { const x = a + (c - a) * k / n, y = b + (d - b) * k / n, s = 8 + (y - 137) * 0.42; if (Math.hypot(x - px, (y - py) * 3) < s * 0.72) continue; px = x; py = y; Q.push([Math.round(x + r() * 2), Math.round(y + r() * 1.4), Math.min(8, Math.round((s + r() * 1.2 - 8) / 2))]); } } return Q.reverse(); })();
const CW = 46, CH = 38; export const FOOT = [23 / CW, 30 / CH];
function minis(S) {
  if (S.textures.exists('mo_mini')) return; const COAT = ['#8c3c50', '#3c5484', '#5c4470', '#2f6468', '#94603c', '#4a4c78', '#a0486c', '#3c6c50'], HAT = ['#4a3038', '#c8bcc8', '#6c4c44', '#e0c070', '#35304c', '#a03c48', '#6c4c44', '#c8bcc8'];
  canvasTex(S, 'mo_mini', CW * LOOKS * 2, CH * 9, p => { for (let z = 0; z < 9; z++) for (let k = 0; k < LOOKS; k++) for (let d = 0; d < 2; d++) mini(moved(p, (k * 2 + d) * CW + 23 - (d ? 100 : 400), z * CH + 30), d ? 100 : 400, 0, 8 + z * 2, COAT[k], HAT[k], k % 3 === 0); });
  const t = S.textures.get('mo_mini'); for (let z = 0; z < 9; z++) for (let k = 0; k < LOOKS; k++) for (let d = 0; d < 2; d++) t.add(`${z}_${k}_${d}`, 0, (k * 2 + d) * CW, z * CH, CW, CH);
}
// the sign on its pole: dark and dead, or lit
function sign(S, key, lit) { canvasTex(S, key, 140, 150, q => { const { R, E } = moved(q, 70 - SIGN[0], 60 - SIGN[1]), [x, y] = SIGN;
  if (lit) for (let k = 5; k > 0; k--) E('#ffb040', x, y, 26 + k * 7, 20 + k * 6, 0.07); R(O, x - 3, y + 18, 7, 66); R('#6a5c90', x - 2, y + 18, 5, 66); R('#ffc890', x - 2, y + 18, 1, 66);
  R(O, x - 27, y - 21, 55, 42); R(lit ? '#c42c3c' : '#54304c', x - 26, y - 20, 53, 40); R(lit ? '#8c1c38' : '#3c2440', x - 26, y + 16, 53, 4); R(lit ? '#ff6c5c' : '#7c5068', x - 26, y - 20, 53, 1); R(lit ? '#5c1430' : '#30203c', x - 23, y - 17, 47, 32);
  const N = lit ? '#ffe070' : '#5c4c68', M = lit ? '#fff8d0' : '#705c78', G = lit ? '#8cf070' : '#54506c'; for (let a = -16; a <= 16; a++) { const h = Math.round(Math.sqrt(1 - (a / 17) ** 2) * 11); R(N, x + a, y - 3 - h, 1, 2); R(M, x + a, y - 3 - h); } R(N, x - 17, y - 4, 35, 2); for (let a = -18; a <= 18; a++) R(G, x + a, y + Math.round(Math.sin(a * 0.9) * 1.2), 1, 2); R(lit ? '#ff8c5c' : '#54405c', x - 17, y + 4, 35, 3); R(N, x - 16, y + 9, 33, 2); R(N, x - 16, y + 9, 2, 3); R(N, x + 15, y + 9, 2, 3); for (const [a, b] of [[-7, -9], [1, -11], [8, -8]]) R(M, x + a, y + b, 2, 1); }); }
export function paintBack(S) {
  if (S.textures.exists('mo_city')) return;
  bigTex(S, 'mo_sun', 84, 84, px => { for (let y = -41; y <= 41; y++) { const w = Math.round(Math.sqrt(1720 - y * y)); for (let x = -w; x < w; x++) px(pick(['#fffbe4', '#fff4cc', '#ffe8ac', '#ffd48c'], (y + 40) / 22, x + 42, y + 42, 0.9), x + 42, y + 42); } });
  canvasTex(S, 'mo_city', 480, 150, p => { const { R } = p; city(p); spire(p, 372, HZ, 20, 92);
    const B = HZ + 2; onion(p, 94, B, 30, 26, 27, ['#3c9c84', '#f0d070'], 0); onion(p, 190, B, 32, 26, 27, ['#e05c50', '#f4e4c8'], 1);
    for (let y = 0; y < 82; y++) { const a = y < 40 ? 13 : 13 * (1 - (y - 40) / 46); for (let q = -a; q <= a; q++) { const v = q / Math.max(1, a); R(y > 40 && y % 7 === 0 ? '#ffcfa0' : v > 0.5 ? '#f49470' : v > -0.3 ? '#b04c5c' : '#6c3054', 142 + q, B - y); } } onion(p, 142, B - 80, 2, 13, 14, ['#f8c04c', '#f8c04c'], 3);
    onion(p, 118, B, 20, 29, 31, ['#4878c8', '#f4ecd8'], 0); onion(p, 166, B, 22, 29, 31, ['#58a850', '#f0a848'], 2); for (let x = 80; x < 206; x++) { const h = 9 + (x % 12 < 6 ? x % 6 : 6 - x % 6); R(x > 170 ? '#d87860' : '#8c3c58', x, B - h, 1, h); R('#ffd8b0', x, B - h); }
  });
  const C = ['#ffe0b4', '#f4b8a4', '#c89ac0', '#9a8cd0', '#7a7cc4', '#6068b0', '#4c5498'];
  bigTex(S, 'mo_square', 480, 60, px => { for (let y = 0; y < 60; y++) for (let x = 0; x < 480; x++) { const v = y / 60, d = Math.abs(x - SUN[0] - Math.sin((y + HZ) * 0.9) * 3) / (34 + v * 60); px(pick(C, Math.min(6.4, d * 1.7 + v * 0.8 + Math.sin(x * 0.03 + y * 0.2) * 0.3), x, y, 0.7), x, y); } }, ({ A }) => { const r = rng(21); for (let i = 0; i < 80; i++) { const y = 3 + r() * 56, x = r() * 480; A(i % 2 ? '#fff0d8' : '#44488c', 0.35, x, y, 5 + r() * 18, 1); } });
  canvasTex(S, 'mo_halo', 200, 160, ({ c }) => { const g = c.createRadialGradient(100, 80, 10, 100, 80, 80); g.addColorStop(0, 'rgba(255,150,60,.55)'); g.addColorStop(0.5, 'rgba(230,90,60,.22)'); g.addColorStop(1, 'rgba(200,60,80,0)'); c.fillStyle = g; c.fillRect(0, 0, 200, 160); });
  sign(S, 'mo_sign0', false); sign(S, 'mo_sign1', true);
}
export function paintFront(S) {
  if (S.textures.exists('mo_awn')) return; minis(S);
  const fur = (P, E, o, back, { c, d, locks }) => { E(c, 11.5, 5, 6, 4); P(c, 5, 5, 14, 5); P(c, 5, 9, 2, 7); P(c, 17, 9, 2, 7); if (!back) { P(d, 7, 8, 10, 1, true); P(o.badge || d, 11, 4, 2, 2, true); } void locks; };
  const CAST = [{ skin: 'fair', robe: '#3c5c94', hat: fur, hatCol: '#7c5c50', beard: '#8c6c50' }, { skin: 'fair', robe: '#b03c50', hat: 'scarf', hatCol: '#f0d890' }, { skin: 'fair', robe: '#2f6c64', hat: fur, hatCol: '#4c4458', moustache: '#4a3430' }, { skin: 'fair', robe: '#c87c3c', hat: 'cap', hatCol: '#5ca8d8', hair: '#8c5030' }, { skin: 'fair', robe: '#7c4c8c', hat: fur, hatCol: '#d8ccd4', hair: '#b8783c' }, { skin: 'tan', robe: '#5c6c3c', hat: 'cap', hatCol: '#8c3c44', moustache: '#2c2028' }, { skin: 'fair', robe: '#4c8cac', hat: 'scarf', hatCol: '#e87c8c' }, { skin: 'fair', robe: '#8c4c40', hat: fur, hatCol: '#a08468', beard: '#d8ccc8' }];
  CAST.forEach((o, i) => makePerson(S, 'mo_c' + i, o));
  bigTex(S, 'mo_counter', 480, 26, px => { for (let x = 0; x < 480; x++) { const d = Math.abs(x - SUN[0]) / 200; px('#fff6e0', x, 0); for (let y = 1; y < 10; y++) px(pick(['#fff0cc', '#f4bca0', '#b89cc0', '#8c88b8', '#6c6ca0'], d * 2.6 + (y - 1) * 0.12 + Math.sin(x * 0.2) * 0.15, x, y, 0.8), x, y); px(O, x, 10); for (let y = 11; y < 26; y++) px(y < 13 ? '#c43c48' : y > 23 ? '#5c1834' : '#8c2438', x, y); } }, ({ R }) => { for (let x = 20; x < 480; x += 89) { R('#5c1834', x - 1, 13, 1, 11); R('#d85858', x, 13, 1, 11); } });
  bigTex(S, 'mo_floor', 480, 57, px => { for (let j = 0; j < 57; j++) for (let x = 0; x < 480; x++) { const y = j + 213, v = (y - 200) / 70, a = Math.floor((x - 240) / (14 + v * 18) + 100), b = Math.floor(Math.log(v * 6 + 0.4) * 5 + 40), lamp = Math.max(0, 1 - Math.hypot((x - 240) / 260, (y - 232) / 60)); px(pick((a + b) % 2 ? ['#5c3448', '#80485c', '#a46468', '#c4846c'] : ['#7c5468', '#a87c7c', '#d0a48c', '#ecc8a0'], lamp * 3.4, x, y, 0.9), x, j); } }, ({ A }) => A('#2c1434', 0.4, 0, 0, 480, 4));
  // the bench. Left: grey enamel, the old kitchen. Right: under a cloth, or new and red. These pictures start at y 214
  const slab = (R, a, b, top, lip, face, dark, line) => { R(O, a, 245, b - a, 1); R(lip, a, 246, b - a, 2); R(top, a, 248, b - a, 6); R(face, a, 254, b - a, 16); R(dark, a, 254, b - a, 2); void line; };
  const make = (key, paint) => canvasTex(S, key, 480, 56, q => { const p = moved(q, 0, -214), { R, E } = p;
    const steel = (x, y, w, h) => { R(O, x - 1, y - 1, w + 2, h + 1); for (let q = 0; q < w; q++) R(['#fffaf0', '#d8d4e8', '#a8a4c4', '#7c7aa0'][Math.min(3, Math.floor(q / w * 4))], x + q, y, 1, h); };
    paint(p, steel, R, E); });
  make('mo_benchL', (p, steel, R, E) => { slab(R, 0, 235, '#8c90a4', '#b0b4c4', '#5c607c', '#44485f'); R(O, 235, 245, 2, 25);
    steel(64, 229, 26, 17); R('#5c607c', 64, 233, 26, 1); R(O, 61, 226, 32, 4); R('#b0b4c4', 62, 227, 30, 2); R('#d83c4c', 66, 226, 22, 1); R(O, 60, 235, 4, 3); R(O, 90, 235, 4, 3);
    R(O, 135, 232, 34, 14); for (let k = 0; k < 3; k++) { R('#b8805c', 136, 233 + k * 4, 32, 3); R('#e0ac78', 136, 233 + k * 4, 32, 1); } for (const x of [142, 152, 162]) { E(O, x, 231, 6, 4); E('#5c3430', x, 231, 5, 3); E('#8c5848', x - 1, 230, 3, 1); }
  for (const x of [40, 116, 194]) E('#1c1430', x, 252, 17, 3, 0.4); });
  make('mo_benchR', (p, steel, R, E) => { slab(R, 237, 480, '#d8d4e8', '#fffaf0', '#c03448', '#841c3c');
    R(O, 308, 235, 38, 11); R('#54506c', 309, 236, 36, 4); R('#3c3854', 309, 240, 36, 6); for (let x = 311; x < 343; x += 5) { R('#ff7c34', x, 242, 3, 2); R('#ffe07c', x + 1, 242, 1, 1); } for (const x of [316, 327, 338]) { R(O, x - 4, 232, 9, 4); R('#7c4434', x - 3, 232, 7, 3); R('#b87050', x - 3, 232, 7, 1); }
    steel(386, 232, 28, 14); R(O, 388, 233, 24, 5); R('#f4a830', 389, 234, 22, 3); for (let x = 390; x < 410; x += 3) R('#ffe078', x, 231 + x % 2, 2, 4); R(O, 398, 224, 3, 9); R('#c03448', 399, 220, 2, 7);
    steel(456, 218, 18, 28); R('#f088a0', 458, 221, 14, 9); R('#ffc4d0', 458, 221, 14, 2); R(O, 460, 233, 8, 2); R('#f088a0', 463, 235, 2, 5);
  for (const x of [286, 364, 440]) E('#1c1430', x, 252, 17, 3, 0.4); });
  make('mo_benchC', (p, steel, R) => { for (let x = 237; x < 480; x++) { const bump = [[327, 26, 8], [400, 22, 12], [465, 16, 24]].reduce((m, [c, w, h]) => Math.max(m, h * Math.max(0, 1 - ((x - c) / w) ** 4)), 0), y = Math.round(245 - bump), f = Math.sin(x * 0.42) + Math.sin(x * 0.17 + 1); R(O, x, y - 1); R('#b0a4c4', x, y, 1, 2); R(f > 0.7 ? '#9488b0' : f > -0.6 ? '#7c7098' : '#645880', x, y + 2, 1, 270 - y); if (Math.sin(x * 0.42) > 0.93) R('#544a70', x, y + 5, 1, 270 - y); } });
  canvasTex(S, 'mo_awn', 480, 206, ({ R }) => { for (let x = 0; x < 480; x++) { const k = Math.floor(x / 20) % 2, q = (x % 20 - 9.5) / 10, h = 8 + Math.round(Math.sqrt(1 - q * q) * 5); R(k ? '#e8d4d0' : '#b43048', x, 0, 1, h); R(k ? '#b898ac' : '#7c1c3c', x, 0, 1, 3); R(O, x, h); } for (const x of [0, 474]) { R('#7c6c94', x, 0, 6, 187); R('#4c3c68', x ? x + 4 : x, 0, 2, 187); R('#ffc890', x ? x : x + 5, 14, 1, 173); } });
  canvasTex(S, 'mo_bub', 36, 40, p => bubble(moved(p, 1, 1), 0, 0, 34, 32));
  canvasTex(S, 'mo_board', 42, 54, ({ R }) => { for (const x of [8, 33]) R('#4c3c68', x, 0, 1, 6); R(O, 0, 5, 42, 49); R('#8c90a4', 1, 6, 40, 47); R('#b0b4c4', 1, 6, 40, 1); R('#5c607c', 1, 51, 40, 2); R('#d8d4dc', 4, 19, 34, 31); R('#f0ecec', 4, 19, 34, 1); });
}
export function loadSprites(S, done) {
  const go = () => { if (!S.textures.exists('moscow_food')) return; const t = S.textures.get('moscow_food'); if (!t.has('soup')) ['burger', 'fries', 'shake', 'soup', 'bread', 'tea'].forEach((k, i) => t.add(k, 0, i * 32, 0, 32, 32)); done(FOODS); };
  if (S.textures.exists('moscow_food')) { go(); return; } S.load.image('moscow_food', 'assets/minigames/moscow-food.png'); S.load.once('complete', go); S.load.start();
}

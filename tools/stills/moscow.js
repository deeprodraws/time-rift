// One still picture, not used by the game yet: First Burger in Moscow (Russia, winter 1990, chapter 30). D judges it first.
// We stand in the kitchen and look out over the counter. Light plan: one huge low winter sun behind the domes; blue snow; warm lamps on our side.
// Foods are Blender sprites (tools/blender/food.py): the picture in a bubble is the very thing on the bench.
import { canvasTex, mixc, rng } from '../../src/fight/paint.js';
import { makePerson } from '../../src/core/people.js';
const O = '#160e24', SUN = [272, 92], HZ = 132, FOOD = ['burger', 'fries', 'shake', 'soup', 'bread', 'tea'];
const GLOW = ['#fff2c4', '#ffdc94', '#ffbc70', '#fb9668', '#e87070', '#c4587c', '#964a86', '#6a4088', '#4a3880', '#343070', '#26285c'];
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const dith = (x, y) => BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47;
const pick = (C, q, x, y, k = 0.4) => C[Math.max(0, Math.min(C.length - 1, Math.floor(q + dith(x, y) * k)))];

function sky({ R }) {
  const r = rng(4);
  for (let y = 0; y < HZ; y++) for (let x = 0; x < 480; x++) R(pick(GLOW, Math.pow(Math.hypot((x - SUN[0]) / 270, (y - SUN[1]) / 118), 0.78) * 9.4 + 0.9, x, y), x, y);
  for (let i = 0; i < 9; i++) {                                                     // long thin clouds, lit from below
    const cx = r() * 480, cy = 18 + r() * 62, w = 40 + r() * 70; for (let x = -w; x < w; x++) { const t = 1 - (x / w) ** 2, h = Math.round(t * (2 + Math.sin(x * 0.13 + i) * 1.4)); if (h < 1) continue; const d = Math.abs(cx + x - SUN[0]) / 260; R(mixc('#b0527c', '#3c3474', Math.min(1, d)), cx + x, cy - h, 1, h); R(mixc('#ffd08c', '#8c5890', Math.min(1, d)), cx + x, cy, 1, 1); }
  }
  for (let y = -40; y <= 40; y++) { const w = Math.round(Math.sqrt(1640 - y * y)); for (let x = -w; x < w; x++) R(pick(['#fffbe4', '#fff4cc', '#ffe8ac', '#ffd48c'], (y + 40) / 22, SUN[0] + x, SUN[1] + y, 0.9), SUN[0] + x, SUN[1] + y); }
}
// a far row of plain apartment blocks, then the old fortress wall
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
function square({ R, A }) {
  const r = rng(21), C = ['#ffe0b4', '#f4b8a4', '#c89ac0', '#9a8cd0', '#7a7cc4', '#6068b0', '#4c5498'];
  for (let y = HZ; y < 192; y++) for (let x = 0; x < 480; x++) { const v = (y - HZ) / 60, d = Math.abs(x - SUN[0] - Math.sin(y * 0.9) * 3) / (34 + v * 60); R(pick(C, Math.min(6.4, d * 1.7 + v * 0.8 + Math.sin(x * 0.03 + y * 0.2) * 0.3), x, y, 0.7), x, y); }
  for (let i = 0; i < 80; i++) { const y = HZ + 3 + r() * 56, x = r() * 480; A(i % 2 ? '#fff0d8' : '#44488c', 0.35, x, y, 5 + r() * 18, 1); }
}
// one person of the far line: s is the height. Coat, hat, a warm edge toward the sun and a long shadow toward us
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
function line(p) {
  const r = rng(33), COAT = ['#8c3c50', '#3c5484', '#5c4470', '#2f6468', '#94603c', '#4a4c78', '#a0486c'], HAT = ['#4a3038', '#6c4c44', '#c8bcc8', '#35304c', '#a03c48', '#e0c070'], Q = [];
  // three long bends, coming nearer: far right to left, back to the right, and in to the counter
  const PATH = [[452, 137], [150, 141], [104, 146], [150, 151], [430, 155], [462, 163], [420, 171], [60, 174]];
  let px = -99, py = 0; for (let i = 0; i < PATH.length - 1; i++) { const [a, b] = PATH[i], [c, d] = PATH[i + 1], n = Math.ceil(Math.hypot(c - a, d - b)); for (let k = 0; k < n; k++) { const x = a + (c - a) * k / n, y = b + (d - b) * k / n, s = 8 + (y - 137) * 0.42; if (Math.hypot(x - px, (y - py) * 3) < s * 0.66) continue; px = x; py = y; Q.push([x + r() * 2, y + r() * 1.4, s + r() * 1.4]); } }
  Q.sort((a, b) => a[1] - b[1]); for (const [x, y, s] of Q) mini(p, x, y, Math.round(s), COAT[Math.floor(r() * 7)], HAT[Math.floor(r() * 6)], r() < 0.3);
}
function sign({ R, A, E }, x, y) {                                                  // a neon burger on a pole, the brightest thing after the sun
  for (let k = 5; k > 0; k--) E('#ffb040', x, y, 26 + k * 7, 20 + k * 6, 0.06); R(O, x - 3, y + 18, 7, 150 - y); R('#6a5c90', x - 2, y + 18, 5, 150 - y); R('#ffc890', x - 2, y + 18, 1, 150 - y);
  R(O, x - 27, y - 21, 55, 42); R('#c42c3c', x - 26, y - 20, 53, 40); R('#8c1c38', x - 26, y + 16, 53, 4); R('#ff6c5c', x - 26, y - 20, 53, 1); R('#5c1430', x - 23, y - 17, 47, 32);
  const N = '#ffe070'; for (let q = -16; q <= 16; q++) { const h = Math.round(Math.sqrt(1 - (q / 17) ** 2) * 11); R(N, x + q, y - 3 - h, 1, 2); R('#fff8d0', x + q, y - 3 - h); } R(N, x - 17, y - 4, 35, 2); for (let q = -18; q <= 18; q++) R('#8cf070', x + q, y + Math.round(Math.sin(q * 0.9) * 1.2), 1, 2); R('#ff8c5c', x - 17, y + 4, 35, 3); R(N, x - 16, y + 9, 33, 2); R(N, x - 16, y + 9, 2, 3); R(N, x + 15, y + 9, 2, 3); for (const [a, b] of [[-7, -9], [1, -11], [8, -8]]) R('#fff8d0', x + a, y + b, 2, 1); void A;
}
function bubble({ R }, x, y, w, h) { R(O, x - 1, y + 1, w + 2, h - 2); R(O, x + 1, y - 1, w - 2, h + 2); R('#fff6e0', x, y + 1, w, h - 2); R('#fff6e0', x + 1, y, w - 2, h); R('#e4cdb8', x + 1, y + h - 2, w - 2, 2); const m = Math.round(x + w / 2); for (let k = 0; k < 5; k++) { R(O, m - 4 + k, y + h + k, 9 - k * 2, 1); if (k < 4) R('#fff6e0', m - 3 + k, y + h + k, 7 - k * 2, 1); } }

export async function still(S) {
  if (!S.textures.exists('moscow_food')) await new Promise(ok => { S.load.image('moscow_food', 'assets/minigames/moscow-food.png'); S.load.once('complete', ok); S.load.start(); });
  const fur = (P, E, o, back, { c, d, locks }) => { E(c, 11.5, 5, 6, 4); P(c, 5, 5, 14, 5); P(c, 5, 9, 2, 7); P(c, 17, 9, 2, 7); if (!back) { P(d, 7, 8, 10, 1, true); P(o.badge || d, 11, 4, 2, 2, true); } void locks; };
  const CAST = [{ skin: 'fair', robe: '#3c5c94', hat: fur, hatCol: '#7c5c50', beard: '#8c6c50' }, { skin: 'fair', robe: '#b03c50', hat: 'scarf', hatCol: '#f0d890' }, { skin: 'fair', robe: '#2f6c64', hat: fur, hatCol: '#4c4458', badge: '#e84848', moustache: '#4a3430' }, { skin: 'fair', tunic: '#e0903c', legs: '#4c4874', hat: 'cap', hatCol: '#5ca8d8', kid: true }, { skin: 'fair', robe: '#7c4c8c', hat: fur, hatCol: '#d8ccd4', hair: '#b8783c' }];
  CAST.forEach((o, i) => makePerson(S, 'mo_' + i, o));
  canvasTex(S, 'still_moscow', 480, 270, p => {
    const { R, A, E, c } = p, r = rng(3), F = S.textures.get('moscow_food').getSourceImage(), food = (k, x, y) => c.drawImage(F, FOOD.indexOf(k) * 32, 0, 32, 32, Math.round(x - 16), Math.round(y - 32), 32, 32);
    sky(p); city(p); spire(p, 372, HZ, 20, 92);
    // the cathedral: a tall tent tower in the middle and domes of every color about it
    const B = HZ + 2; onion(p, 94, B, 30, 26, 27, ['#3c9c84', '#f0d070'], 0); onion(p, 190, B, 32, 26, 27, ['#e05c50', '#f4e4c8'], 1);
    for (let y = 0; y < 82; y++) { const a = y < 40 ? 13 : 13 * (1 - (y - 40) / 46); for (let q = -a; q <= a; q++) { const v = q / Math.max(1, a); R(y > 40 && y % 7 === 0 ? '#ffcfa0' : v > 0.5 ? '#f49470' : v > -0.3 ? '#b04c5c' : '#6c3054', 142 + q, B - y); } } onion(p, 142, B - 80, 2, 13, 14, ['#f8c04c', '#f8c04c'], 3);
    onion(p, 118, B, 20, 29, 31, ['#4878c8', '#f4ecd8'], 0); onion(p, 166, B, 22, 29, 31, ['#58a850', '#f0a848'], 2); for (let x = 80; x < 206; x++) { const h = 9 + (x % 12 < 6 ? x % 6 : 6 - x % 6); R(x > 170 ? '#d87860' : '#8c3c58', x, B - h, 1, h); R('#ffd8b0', x, B - h); }
    square(p); sign(p, 436, 84); line(p);
    // the five at the counter
    const X = [62, 151, 240, 329, 418], WANT = ['burger', 'soup', 'fries', 'shake', 'burger']; X.forEach((x, i) => { const f = S.textures.getFrame('mo_' + i), im = f.source.image; c.drawImage(im, f.cutX, f.cutY, f.cutWidth, f.cutHeight, Math.round(x - f.cutWidth / 2), (i === 3 ? 185 : 191) - f.cutHeight, f.cutWidth, f.cutHeight); });
    X.forEach((x, i) => { bubble(p, x - 17, 116, 34, 32); food(WANT[i], x, 148); });
    // the counter, from our side: a steel top that holds the sunset, then its shelves in the lamp light
    for (let x = 0; x < 480; x++) { const d = Math.abs(x - SUN[0]) / 200; for (let y = 188; y < 197; y++) R(pick(['#fff0cc', '#f4bca0', '#b89cc0', '#8c88b8', '#6c6ca0'], d * 2.6 + (y - 188) * 0.12 + Math.sin(x * 0.2) * 0.15, x, y, 0.8), x, y); } R('#fff6e0', 0, 187, 480, 1); R(O, 0, 197, 480, 1);
    R('#8c2438', 0, 198, 480, 15); R('#c43c48', 0, 198, 480, 2); R('#5c1834', 0, 211, 480, 2); for (let x = 20; x < 480; x += 89) { R('#5c1834', x - 1, 200, 1, 11); R('#d85858', x, 200, 1, 11); }
    // the floor: tiles, warm under the lamps
    for (let y = 213; y < 270; y++) for (let x = 0; x < 480; x++) { const v = (y - 200) / 70, a = Math.floor((x - 240) / (14 + v * 18) + 100), b = Math.floor(Math.log(v * 6 + 0.4) * 5 + 40), lamp = Math.max(0, 1 - Math.hypot((x - 240) / 260, (y - 232) / 60)), k = (a + b) % 2; R(pick(k ? ['#5c3448', '#80485c', '#a46468', '#c4846c'] : ['#7c5468', '#a87c7c', '#d0a48c', '#ecc8a0'], lamp * 3.4, x, y, 0.9), x, y); }
    A('#2c1434', 0.4, 0, 213, 480, 4);
    // the bench: grey enamel and what the plan says on the left, new red and steel on the right
    for (let x = 0; x < 480; x++) { const L = x < 236; R(L ? '#8c90a4' : '#d8d4e8', x, 246, 1, 8); R(L ? '#b0b4c4' : '#fffaf0', x, 246, 1, 2); R(O, x, 245); R(L ? '#5c607c' : '#c03448', x, 254, 1, 16); R(L ? '#44485f' : '#841c3c', x, 254, 1, 2); } R(O, 235, 245, 2, 25);
    for (let x = 14; x < 230; x += 72) { R('#44485f', x, 259, 60, 1); R('#767a94', x, 260, 60, 1); } for (let x = 250; x < 470; x += 76) { R('#841c3c', x, 259, 62, 1); R('#ff7464', x, 260, 62, 1); }
    // what each food comes from, standing behind it: soup pot, crate, stove | hot grill, fryer, shake machine
    const steel = (x, y, w, h) => { R(O, x - 1, y - 1, w + 2, h + 1); for (let q = 0; q < w; q++) R(['#fffaf0', '#d8d4e8', '#a8a4c4', '#7c7aa0'][Math.min(3, Math.floor(q / w * 4))], x + q, y, 1, h); };
    steel(64, 229, 26, 17); R('#5c607c', 64, 233, 26, 1); R(O, 61, 226, 32, 4); R('#b0b4c4', 62, 227, 30, 2); R('#d83c4c', 66, 226, 22, 1); R(O, 60, 235, 4, 3); R(O, 90, 235, 4, 3);
    R(O, 135, 232, 34, 14); for (let k = 0; k < 3; k++) { R('#b8805c', 136, 233 + k * 4, 32, 3); R('#e0ac78', 136, 233 + k * 4, 32, 1); } for (const x of [142, 152, 162]) { E(O, x, 231, 6, 4); E('#5c3430', x, 231, 5, 3); E('#8c5848', x - 1, 230, 3, 1); }
    R(O, 308, 235, 38, 11); R('#54506c', 309, 236, 36, 4); R('#3c3854', 309, 240, 36, 6); for (let x = 311; x < 343; x += 5) { R('#ff7c34', x, 242, 3, 2); R('#ffe07c', x + 1, 242, 1, 1); } for (const x of [316, 327, 338]) { R(O, x - 4, 232, 9, 4); R('#7c4434', x - 3, 232, 7, 3); R('#b87050', x - 3, 232, 7, 1); }
    steel(386, 232, 28, 14); R(O, 388, 233, 24, 5); R('#f4a830', 389, 234, 22, 3); for (let x = 390; x < 410; x += 3) R('#ffe078', x, 231 + x % 2, 2, 4); R(O, 398, 224, 3, 9); R('#c03448', 399, 220, 2, 7);
    steel(456, 218, 18, 28); R('#f088a0', 458, 221, 14, 9); R('#ffc4d0', 458, 221, 14, 2); R(O, 460, 233, 8, 2); R('#f088a0', 463, 235, 2, 5);
    const T = [[40, 'soup'], [116, 'bread'], [194, 'tea'], [286, 'burger'], [364, 'fries'], [440, 'shake']]; for (const [x, k] of T) { E('#1c1430', x, 252, 17, 3, 0.4); food(k, x, 256); }
    // the hero, back to work, with a burger held high
    const hk = Object.keys(S.textures.list).find(k => /knight.*_8/.test(k)); if (hk) { const f = S.textures.getFrame(hk, 0); E('#2c1434', 240, 241, 13, 3, 0.55); c.drawImage(f.source.image, f.cutX, f.cutY, f.cutWidth, f.cutHeight, Math.round(240 - f.cutWidth / 2), 242 - f.cutHeight, f.cutWidth, f.cutHeight); food('burger', 240, 217); window.__hero = [hk]; }
    for (const x of [78, 327]) for (let k = 0; k < 4; k++) E('#fff0e0', x + Math.sin(k * 1.7) * 3, 222 - k * 5, 3 - k * 0.4, 2, 0.22 - k * 0.04);
    // the awning over our window, and snow outside only
    for (let i = 0; i < 130; i++) { const x = r() * 480, y = 14 + r() * 170; A('#fff4ec', 0.4 + r() * 0.5, x, y, r() < 0.15 ? 2 : 1, 1); }
    for (let x = 0; x < 480; x++) { const k = Math.floor(x / 20) % 2, q = (x % 20 - 9.5) / 10, h = 8 + Math.round(Math.sqrt(1 - q * q) * 5); R(k ? '#e8d4d0' : '#b43048', x, 0, 1, h); R(k ? '#b898ac' : '#7c1c3c', x, 0, 1, 3); R(O, x, h); }
    for (const x of [0, 474]) { R('#7c6c94', x, 0, 6, 197); R('#4c3c68', x ? x + 4 : x, 0, 2, 197); R('#ffc890', x ? x : x + 5, 14, 1, 183); }
  });
}

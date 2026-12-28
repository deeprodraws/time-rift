// A great white castle above Edo (chapter 16): the sky from dawn at the bottom to evening at
// the top, Mount Fuji and the town, and the castle itself in one tall picture. The shape of
// every roof lives here too (surfY), so castle.js walks people along the tiles you see.
import { canvasTex, painter, sh, mixc, rng, LINE } from '../../fight/paint.js';
import { makePerson } from '../../core/people.js';

export const FH = 104, TOP = 16, GROUND = 1884, WH = 1954, CX = 292;          // height of a floor, how many, where the courtyard is
export const HW = l => (l < 1 ? 240 : 178 - 8 * Math.floor((Math.min(l, TOP) - 1) / 4));      // half the width of the roof at floor l
export const lv = l => GROUND - l * FH;
export const SLOTS = [CX - 101, CX, CX + 101], RAIL = 50;                     // where the banners hang, and how high their rail is
const lift = u => (u > 0.62 ? Math.pow((u - 0.62) / 0.38, 2) * 9 : 0);        // the corners of a roof sweep up
export const surfY = (l, x) => (l < 1 ? GROUND : lv(l) - lift(Math.min(1, Math.abs(x - CX) / HW(l))));
const SKY_H = 800, stamps = {};
export const LAND_Y = 104;
export const skyY = camY => -(camY / (WH - 270)) * (SKY_H - 270);

const fold = (stops, q) => { const s = Math.max(0, Math.min(stops.length - 1.001, q * (stops.length - 1))), i = Math.floor(s); return mixc(stops[i], stops[i + 1], s - i); };
const stamp = (key, w, h, paint) => stamps[key] || (stamps[key] = (() => { const c = document.createElement('canvas'); c.width = w; c.height = h; paint(painter(c.getContext('2d'))); return c; })());

// ---------- far away ----------
export const skyTex = S => canvasTex(S, 'cas_sky', 480, SKY_H, ({ R, E }) => {
  // from the top down: night blue, violet, rose, gold, the blue of day, a pink dawn
  const c = ['#1f2152', '#3a2f74', '#7a4a92', '#d06f8c', '#f8a878', '#ffd59a', '#cfe0ea', '#86c0ee', '#6fb0ea', '#8cc4ee', '#c4d6ee', '#f6cfd4', '#ffc2ae', '#ffdcb4', '#ffe9c8'], r = rng(5);
  for (let y = 0; y < SKY_H; y += 2) R(fold(c, y / SKY_H), 0, y, 480, 2);
  for (let i = 0; i < 90; i++) { const y = r() * r() * 170; R(r() < 0.3 ? '#ffffff' : '#a8a0dc', r() * 480, y); }
  // long quiet clouds, lit from the sun's side
  for (let i = 0; i < 46; i++) {
    const y = 60 + i / 46 * 700 + r() * 14, x = r() * 480, w = 26 + r() * 60, base = fold(c, y / SKY_H), hi = mixc(base, y < 330 ? '#ffd0a0' : '#ffffff', 0.55), lo = mixc(base, y < 330 ? '#6a3f86' : '#8a90c8', 0.25);
    for (let k = 0; k < 5; k++) { const dx = (r() - 0.5) * w * 1.3; E(lo, x + dx, y + 2, w * 0.4, 2.6, 0.5); E(hi, x + dx - 3, y, w * 0.36, 2, 0.7); }
  }
});

function house(p, x, y, w, k, r) {                  // a wooden town house with a tiled roof; k: 0 far to 1 near
  const { R, P } = p, h = 3 + k * 7, rf = 2 + k * 6, roof = mixc('#a8b2d2', ['#5c668c', '#6c6484', '#566e88', '#7a6a80'][Math.floor(r() * 4)], k);
  R(mixc('#d8c4c8', '#a87a5c', k), x, y - h, w, h); R(mixc('#b8a4b8', '#6e4a44', k), x + w * 0.65, y - h, w * 0.35, h);
  P(roof, [[x + rf * 0.7, y - h - rf], [x + w - rf * 0.7, y - h - rf], [x + w + 1 + k, y - h + 1], [x - 1 - k, y - h + 1]]);
  R(sh(roof, 1.6), x + rf * 0.7, y - h - rf, w - rf * 1.4, 1); R(sh(roof, -1), x - k, y - h, w + 2 * k, 1);
  if (k > 0.35) { for (let i = 3; i < w; i += 4) R(sh(roof, 0.7), x + i, y - h - rf + 2, 1, rf - 2); for (let i = 2; i < w - 3; i += 5) R(r() < 0.6 ? '#ffe0a0' : '#5a4048', x + i, y - h + 2, 3, h - 4); }
}
function tree(p, x, y, s, col) {
  const { E } = p; E(sh(col, -1.3), x + s * 0.15, y + s * 0.2, s, s * 0.75); E(col, x, y, s * 0.92, s * 0.66); E(sh(col, 1.2), x - s * 0.25, y - s * 0.2, s * 0.5, s * 0.32);
}
export const landTex = S => canvasTex(S, 'cas_land', 480, 300, p => {
  const { R, A, E, P } = p, r = rng(31);
  // Mount Fuji, with snow running down its gullies
  const fx = 62, top = 8, foot = 92, half = y => 9 + Math.pow((y - top) / (foot - top), 1.55) * 120;
  for (let y = top; y < foot; y++) {
    const w = half(y), q = (y - top) / (foot - top);
    R(fold(['#7f8cc8', '#8f9cd2', '#b4b8e0'], q), fx - w, y, w * 2, 1); R(fold(['#6673b4', '#7a86c2', '#a8acda'], q), fx + w * 0.15, y, w * 0.85, 1);
  }
  for (let x = -40; x < 41; x++) { const len = 26 + 11 * Math.sin(x * 0.9) + 7 * Math.sin(x * 2.3 + 1) - Math.abs(x) * 0.25; for (let y = top; y < top + len; y++) if (Math.abs(x) < half(y)) R(x > 3 ? '#d6dcf4' : '#ffffff', fx + x, y); }
  R('#eef0ff', fx - 8, top, 5, 1); R('#aab4de', fx - 2, top, 5, 2);
  // hills and mist at its feet
  for (const [y0, a, col, s] of [[84, 7, '#a8b4da', 0.021], [92, 6, '#8fa8c8', 0.034], [99, 5, '#7c9cb0', 0.05]]) { for (let x = 0; x < 480; x++) R(col, x, y0 - a * Math.sin(x * s + y0) - a * 0.4 * Math.sin(x * s * 2.7), 1, 40); for (let i = 0; i < 12; i++) E('#ffffff', r() * 480, y0 + 9, 30 + r() * 40, 3, 0.16); }
  // the town, row behind row, each nearer row larger
  R('#9aa88c', 0, 104, 480, 200);
  let y = 108;
  for (let k = 0; k < 1; k += 0.082) {
    const b = Math.round(y);
    A('#ecd8bc', 0.25 + k * 0.45, 0, b + k * 3, 480, 2 + k * 4);
    for (let x = -8 - r() * 8; x < 480;) { const w = 9 + k * 26 + r() * (6 + k * 20); if (r() < 0.2) { for (let i = 0; i < 3; i++) tree(p, x + w * (0.2 + i * 0.3), b - 3 - k * 6 - (i % 2) * 3, 4 + k * 8, r() < 0.4 ? mixc('#e8b4cc', '#f0a4c0', k) : mixc('#94b0a4', '#5f8a64', k)); } else house(p, x, b + Math.round((r() - 0.5) * k * 6), w, k, r); x += w + 1 + (r() < 0.2 ? 5 + k * 8 : r() * 3); }
    if (k > 0.2) for (let i = 0; i < 9; i++) { const x = r() * 480; R('#3a2c48', x, b + 1, 1 + k, 2 + k * 2); R(['#d8503c', '#3f6fa8', '#f0e4cc'][i % 3], x, b + 2, 1 + k, 1 + k); }
    A('#ffe6d8', 0.24 * (1 - k), 0, b - 10, 480, 16); y += 8 + k * 19;
  }
  // a river with a red bridge winds through, and a temple tower stands over the roofs
  for (let yy = 118; yy < 300; yy++) { const q = (yy - 118) / 180, x = 104 + Math.sin(q * 5) * 26 - q * 60, w = 5 + q * 30; R('#6f9cc4', x - w / 2, yy, w, 1); R('#a8cfe4', x - w / 2, yy, w * 0.3, 1); if (yy % 5 === 0) R('#dff0f8', x + (r() - 0.5) * w * 0.7, yy, 3 + q * 4, 1); R('#7c7a70', x - w / 2 - 1, yy, 1, 1); }
  for (const [bx, by, bw] of [[116, 150, 24], [78, 212, 46]]) for (let i = 0; i <= bw; i++) { const h = Math.sin(i / bw * Math.PI) * bw * 0.17; R('#7a2430', bx - bw / 2 + i, by - h, 1, 4); R('#e0563c', bx - bw / 2 + i, by - h, 1, 2); if (i % 5 === 0) R('#e0563c', bx - bw / 2 + i, by - h - 4, 1, 4); if (i % 5) R('#f08a5c', bx - bw / 2 + i, by - h - 3, 1, 1); }
  for (let t = 0; t < 5; t++) { const w = 26 - t * 3.6, yy = 156 - t * 9; R('#a8483c', 24 - w * 0.3, yy - 8, w * 0.6, 8); R('#f0d8b0', 24 - w * 0.14, yy - 6, w * 0.28, 5); P('#3f4666', [[24 - w * 0.3, yy - 12], [24 + w * 0.3, yy - 12], [24 + w * 0.62, yy - 6], [24 - w * 0.62, yy - 6]]); R('#8a96be', 24 - w * 0.3, yy - 12, w * 0.6, 1); }
  R('#e8c05a', 23, 98, 2, 12);
});

// ---------- the castle ----------
// A tiled roof seen from the front, painted column by column: round tiles run down to the
// eaves, the corners sweep up, and the eaves throw a deep shadow. y is where feet stand.
function roof(p, cx, y, hw, gable) {
  const { R, A, E } = p, rib = ['#363c5c', '#8b98ba', '#c6d0e4', '#93a0c0', '#66718f', '#555e80', '#474f70'];
  for (let i = -hw + 24; i < hw - 24; i++) { A('#3a2c66', 0.55, cx + i, y + 24, 1, 5); A('#3a2c66', 0.34, cx + i, y + 29, 1, 5); A('#3a2c66', 0.16, cx + i, y + 34, 1, 7); }      // shade on the wall below
  for (let i = -hw; i <= hw; i++) {
    const a = Math.abs(i), u = a / hw, up = lift(u), t0 = y - 12 + Math.max(0, a - hw + 22) - up, b0 = y + 13 - up, m = ((i % 7) + 7) % 7, x = cx + i;
    R('#2c2748', x, b0 + 2, 1, 9 - Math.max(0, a - hw + 14) * 0.6); if (m < 2 && a < hw - 6) R('#e8e0e8', x, b0 + 5, 1, 3);        // the white ends of the rafters, in shade
    R(rib[m], x, t0, 1, b0 - t0); A('#231d42', 0.3, x, t0, 1, Math.min(4, b0 - t0));
    if (m !== 2) for (let k = t0 + 5 + (m > 3 ? 2 : 0); k < b0 - 3; k += 6) A('#262a48', 0.45, x, k, 1, 1);
    R('#f4ecec', x, b0, 1, 2); R((m && m < 4 ? '#dfe6f2' : '#3a4060'), x, b0 - 3, 1, 3); if (m === 2) R('#5a6488', x, b0 - 2, 1, 1);
    R(a > hw - 22 ? '#d4dcec' : '#aab6d0', x, t0 - 2, 1, 2); R('#2f3454', x, t0, 1, 1);
  }
  for (const s of [-1, 1]) { const x = cx + s * hw; E('#3a4060', x - s * 2, y - 3, 3, 4); E('#d8a848', x - s * 2, y - 4, 1.6, 2); R('#c89a3c', x - s * 3, y + 9, 2, 1); R('#e8c060', x - s * 3.5, y + 10, 3, 4); }
  if (gable === 'gable') tri(p, cx, y + 3, hw > 100 ? 58 : 24, hw > 100 ? 44 : 20);
  if (gable === 'twin') { tri(p, cx - hw * 0.52, y + 3, 38, 30); tri(p, cx + hw * 0.52, y + 3, 38, 30); }
  if (gable === 'wave') {                             // the soft, curling kind of gable
    for (let i = -62; i <= 62; i++) { const u = Math.abs(i) / 62, h = 30 * (0.5 + 0.5 * Math.cos(Math.min(1, u * 1.15) * Math.PI)) + (u > 0.8 ? (u - 0.8) * 18 : 0), top = y - 8 - h; R('#fff8f0', cx + i, top + 6, 1, Math.max(0, y - top - 8)); A('#4a3a7a', 0.4, cx + i, top + 6, 1, 4); R(rib[((i % 7) + 7) % 7], cx + i, top - 3, 1, 8); R('#dfe6f2', cx + i, top + 5, 1, 1); R('#aab6d0', cx + i, top - 4, 1, 1); }
    E('#d8a848', cx, y - 26, 7, 4); E('#fff0b0', cx - 1, y - 27, 4, 2); R('#b8863a', cx - 20, y - 18, 40, 1); for (let i = -2; i < 3; i++) { R('#6a4a5c', cx + i * 11 - 3, y - 15, 6, 8); R('#f4e0b4', cx + i * 11 - 2, y - 14, 4, 6); }
  }
}
function tri(p, cx, y, hw, h) {        // the sharp triangle gable, white inside, with a gold ornament
  const { R, P, A, E } = p;
  P('#fbf4f2', [[cx, y - h + 4], [cx + hw - 8, y - 5], [cx - hw + 8, y - 5]]); A('#4a3a7a', 0.35, cx - hw + 14, y - 7, hw * 2 - 28, 2);
  if (h > 25) { for (let i = -3; i < 4; i++) { const t = y - h + 16 + Math.abs(i) * 6; if (t < y - 8) { R('#8a7088', cx + i * 7 - 1, t, 3, y - 7 - t); R('#c8b0b8', cx + i * 7 - 1, t, 1, y - 7 - t); } } R('#8a7088', cx - hw * 0.45, y - 15, hw * 0.9, 2); }
  for (const s of [-1, 1]) for (let i = 0; i <= hw; i++) { const q = i / hw, yy = y - h + h * Math.pow(q, 1.12) - (q > 0.8 ? (q - 0.8) * 16 : 0), x = cx + s * i; A('#3a2c66', 0.45, x, yy + 4, 1, 4); R('#fff8f4', x, yy + 2, 1, 2); R((i % 5 < 2 ? '#c6d0e4' : '#6a7596'), x, yy - 3, 1, 5); R('#e4eaf6', x, yy - 4, 1, 1); }
  E('#3a4060', cx, y - h - 3, 4, 4); E('#d8a848', cx, y - h - 3, 2, 2);
  P('#c8963c', [[cx - 5, y - h + 9], [cx + 5, y - h + 9], [cx, y - h + 17]]); R('#ffe9a0', cx - 2, y - h + 9, 3, 3);
}
const glows = [];                                      // lamps are lit behind these: they stay bright when evening comes
function windowAt(p, x, y, w, h, lit) {
  const { R } = p; if (lit) glows.push([x, y, w, h]); R('#b8a8c8', x - 1, y - 1, w + 3, h + 3); R('#fffdf8', x - 2, y - 2, w + 3, 1); R('#fffdf8', x - 2, y - 2, 1, h + 3); R(lit ? '#ffc05a' : '#4a4270', x, y, w, h); if (lit) R('#ffe9a8', x, y + h * 0.4, w, h * 0.6); else R('#2e2850', x, y, w, 3);
  for (let i = 2; i < w - 1; i += 4) { R(lit ? '#a85a3c' : '#e8e0ee', x + i, y, 2, h); } R(lit ? '#a85a3c' : '#b8a8c8', x, y + h * 0.5, w, 1);
}
function bell(p, x, y, lit) {                         // the bell-shaped window of a castle's best rooms
  const { R, E } = p; if (lit) glows.push([x - 6, y - 12, 13, 15]); E('#2a2038', x, y - 9, 8, 7); R('#2a2038', x - 8, y - 9, 17, 14); R('#2a2038', x - 10, y + 3, 21, 3); E(lit ? '#ffc05a' : '#6a5a86', x, y - 8, 6, 5); R(lit ? '#ffd888' : '#6a5a86', x - 6, y - 8, 13, 11); R('#2a2038', x, y - 13, 1, 16); R('#2a2038', x - 6, y - 4, 13, 1); R('#d8a848', x - 10, y + 3, 21, 1);
}
function wall(p, l, r) {
  const { R, A, E } = p, hw = HW(l + 1) - 24, top = lv(l + 1) + 14, bot = lv(l) - 10, x0 = CX - hw, w = hw * 2, lit = l > 10;
  R('#fbf3ee', x0, top, w, bot - top); R('#fffdf8', x0, top, w * 0.2, bot - top); R('#e2d8ea', x0 + w * 0.72, top, w * 0.28, bot - top); R('#cbbfe0', x0 + w * 0.92, top, w * 0.08, bot - top);
  for (let i = 0; i < 26; i++) A(r() < 0.5 ? '#ffffff' : '#c8bcdc', 0.5, x0 + r() * w, top + 14 + r() * (bot - top - 16), 6 + r() * 16, 1);
  const kind = l % 4;
  if (kind === 2 || kind === 3) {                     // dark boards along the foot of the wall, against the rain
    const b = kind === 2 ? 30 : 20; R('#54404e', x0 - 2, bot - b, w + 4, b); R('#8f6f70', x0 - 2, bot - b, w + 4, 2); R('#3a2a40', x0 - 2, bot - b + 2, w + 4, 1);
    for (let i = 3; i < w; i += 9) { R('#6e545c', x0 + i, bot - b + 3, 7, b - 3); R('#7f636a', x0 + i, bot - b + 3, 1, b - 3); R('#3a2a40', x0 + i + 7, bot - b + 3, 1, b - 3); } for (let y = bot - b + 11; y < bot; y += 9) A('#2a1c34', 0.5, x0 - 2, y, w + 4, 1);
  }
  R('#c8a878', x0, top + 34, w, 1); R('#fffaf2', x0, top + 35, w, 2); A('#8a78b0', 0.5, x0, top + 37, w, 1);
  const ys = top + 42;
  for (const q of kind === 1 ? [-0.84, -0.36, 0.36, 0.84] : [-0.86, -0.34, 0.34, 0.86]) {
    const x = CX + q * hw, on = lit || r() < 0.18;
    if (kind === 1 || l > 12) bell(p, Math.round(x), ys + 12, on); else windowAt(p, Math.round(x) - 9, ys, 18, kind === 2 ? 11 : 16, on);
  }
  for (const q of [-0.6, -0.1, 0.12, 0.6]) { const x = Math.round(CX + q * hw), y = ys + 4; R('#5a5080', x - 2, y, 5, kind % 2 ? 5 : 8); R('#fffdf8', x - 3, y - 1, 1, 8); }      // little openings to look (and shoot arrows) out of
  for (const s of [-1, 1]) { const x = CX + s * hw; R('#8a6a5c', x - (s > 0 ? 3 : 0), top, 3, bot - top); R('#b8947c', x - (s > 0 ? 3 : 0), top, 1, bot - top); }
}
function stones(p, l, r) {                            // the sloping base of fitted stones
  const { R, A } = p, y0 = lv(l + 1) + 14, y1 = l ? lv(l) - 8 : GROUND;
  R('#5f5a78', CX - HW(1) + 16 - 0, y0, HW(1) * 2 - 32, y1 - y0);
  for (let y = y0; y < y1; y += 11) {
    const flare = Math.pow(Math.max(0, (y - lv(2)) / (GROUND - lv(2))), 2) * 26, a = CX - HW(1) + 20 - flare, b = CX + HW(1) - 20 + flare;
    R('#4f4a68', a, y, b - a, 11);
    for (let x = a; x < b - 2;) { const w = Math.min(b - x, 10 + r() * 16), c = fold(['#a49cae', '#8f8aa4', '#b8aeb4', '#7f7a98'], r()), q = (x - a) / (b - a); R(sh(c, q > 0.75 ? -0.8 : q < 0.15 ? 0.6 : 0), x, y, w - 1, 10); R(sh(c, 1.1), x, y, w - 2, 1); R(sh(c, 0.6), x, y, 1, 9); R(sh(c, -1.1), x + 1, y + 9, w - 2, 1); if (r() < 0.16) R('#7f9a68', x + r() * w * 0.5, y + 7, 5, 3); x += w; }
  }
}
function pine(p, x, y, s, r) {                        // a leaning garden pine with flat pads of needles
  const { R, E } = p; for (let i = 0; i < s; i++) { const q = i / s, X = x + Math.sin(q * 5) * s * 0.07; R('#3e2638', X - 3 + q * 2, y - i, 7 - q * 4, 1); R('#8a5a4c', X - 2 + q * 2, y - i, 2, 1); }
  for (let i = 0; i < 7; i++) { const q = 0.36 + i * 0.105, side = i % 2 ? 1 : -1, w = s * 0.27 * (1.25 - q * 0.75), X = x + side * w * 0.62 + Math.sin(q * 5) * s * 0.07, Y = y - s * q; R('#3e2638', Math.min(X, x), Y + 3, Math.abs(X - x), 2); E('#1f3a44', X + 2, Y + 3, w, w * 0.32); E('#2f6450', X, Y, w * 0.96, w * 0.3); E('#4f8a5c', X - 2, Y - 2, w * 0.74, w * 0.19); for (let k = 0; k < 12; k++) R('#8fc07a', X - w * 0.7 + r() * w * 1.1, Y - 3 - r() * w * 0.12, 2, 1); }
}
function cherry(p, x, y, s, r) {
  const { R, E } = p; for (let i = 0; i < s * 0.6; i++) { const q = i / s; R('#3a2438', x - 4 + q * 3 + Math.sin(q * 6) * 5, y - i, 8 - q * 7, 1); R('#8a5c60', x - 3 + q * 3 + Math.sin(q * 6) * 5, y - i, 2, 1); }
  for (const [a, b] of [[-0.42, -0.5], [0.36, -0.55], [-0.2, -0.78], [0.2, -0.82], [0, -0.62], [-0.6, -0.36], [0.58, -0.4]]) { const X = x + a * s, Y = y + b * s; E('#a85c8c', X + 2, Y + 4, s * 0.24, s * 0.16); E('#ee9cbc', X, Y, s * 0.235, s * 0.155); E('#ffc6d8', X - 3, Y - 4, s * 0.17, s * 0.1); for (let k = 0; k < 18; k++) { const c = r() * 6.3, d = Math.sqrt(r()); R(r() < 0.5 ? '#fff0f4' : '#f7aac8', X + Math.cos(c) * d * s * 0.23, Y + Math.sin(c) * d * s * 0.15, 2, 1); } }
}
function lanternStone(p, x, y) { const { R, P, E } = p; R(LINE, x - 6, y - 4, 13, 5); R('#a49cae', x - 5, y - 4, 11, 4); R('#8f8aa4', x - 2, y - 15, 5, 11); R('#b8aeb4', x - 2, y - 15, 2, 11); R('#a49cae', x - 6, y - 17, 13, 3); R('#7f7a98', x - 4, y - 25, 9, 8); R('#ffd27a', x - 2, y - 24, 5, 6); P('#8f8aa4', [[x + 0.5, y - 32], [x + 9, y - 25], [x - 8, y - 25]]); E('#b8aeb4', x + 0.5, y - 32, 2, 2); }

// The golden fish on the ridge, head down and tail in the air: they guard the castle against fire.
function fish(p, X, Y, s) {
  const { R, P, E } = p, at = q => X + s * (Math.sin(q * 2.2) * 9 - 2), wide = q => 15 - q * 9 + (q < 0.15 ? -3 : 0);
  P('#7a3c1c', [[at(1) - 2, Y - 27], [at(1) - 13, Y - 41], [at(1), Y - 36], [at(1) + 13, Y - 41], [at(1) + 3, Y - 27]]); P('#ffcf4a', [[at(1) - 1, Y - 28], [at(1) - 10, Y - 38], [at(1), Y - 33], [at(1) + 10, Y - 38], [at(1) + 2, Y - 28]]);
  for (let i = 0; i < 30; i++) { const q = i / 30, w = wide(q), x = at(q); R('#7a3c1c', x - w / 2 - 1, Y - i, w + 2, 1); R('#e89a2a', x - w / 2, Y - i, w, 1); R('#ffcf4a', x - w / 2, Y - i, w * 0.62, 1); if (i > 9) for (let k = i % 4 < 2 ? 0 : 2; k < w; k += 4) R('#b86a1c', x - w / 2 + k, Y - i, 1, 1); R('#fff2b0', x - w / 2 + 1, Y - i, 1, 1); }
  for (const q of [0.35, 0.6]) { const x = at(q) + s * wide(q) / 2; P('#7a3c1c', [[x - s, Y - q * 30 + 4], [x + s * 8, Y - q * 30 - 6], [x - s, Y - q * 30 - 6]]); P('#ffcf4a', [[x - s, Y - q * 30 + 2], [x + s * 6, Y - q * 30 - 5], [x - s, Y - q * 30 - 5]]); }
  E('#7a3c1c', at(0) - s, Y, 9, 5); E('#ffcf4a', at(0) - s, Y, 8, 4); E('#ffffff', at(0) - s * 3, Y - 4, 2.4, 2.4); R(LINE, at(0) - s * 3 - 1, Y - 5, 2, 2); R('#7a3c1c', at(0) - s * 8, Y + 1, 5, 1);
}
export const castleTex = S => canvasTex(S, 'cas_castle', 480, WH, p => {
  const { R, A, E, P, c } = p, r = rng(41);
  stones(p, 1, r); stones(p, 0, r);
  // floor 1: the upper room of the gatehouse, white between the stone shoulders
  { const y0 = lv(2) + 14, y1 = lv(1) - 10; R('#fbf3ee', CX - 96, y0, 192, y1 - y0); R('#e2d8ea', CX + 50, y0, 46, y1 - y0); R('#54404e', CX - 98, y1 - 22, 196, 22); R('#8f6f70', CX - 98, y1 - 22, 196, 2); for (let i = 0; i < 196; i += 9) R('#3a2a40', CX - 98 + i, y1 - 20, 1, 20); for (const x of [-74, -48, 48, 74]) windowAt(p, CX + x - 9, y0 + 42, 18, 12, false); }
  // the great gate: thick posts, iron bands, both doors standing open on a sunny yard
  { const y0 = lv(1) + 20, g = GROUND; R(LINE, CX - 66, y0, 132, g - y0); R('#6a4448', CX - 64, y0, 128, g - y0); R('#ffe2b0', CX - 40, y0 + 18, 80, g - y0 - 18); P('#fff4d8', [[CX - 40, g], [CX + 40, g], [CX + 26, y0 + 40], [CX - 26, y0 + 40]]); R('#a8c090', CX - 40, g - 26, 80, 14); R('#c8dca8', CX - 40, g - 26, 80, 1); cherry(p, CX - 20, g - 13, 40, r); pine(p, CX + 24, g - 13, 36, r); R('#c8b49c', CX - 40, g - 14, 80, 14); R('#e8d8bc', CX - 14, g - 14, 28, 14);
    for (const s of [-1, 1]) { const x = s < 0 ? CX - 62 : CX + 40; R('#7f5450', x, y0 + 18, 22, g - y0 - 18); R('#a8746a', s < 0 ? x : x + 21, y0 + 18, 1, g - y0 - 18); for (let y = y0 + 24; y < g - 4; y += 12) { R('#3a2c40', x, y, 22, 3); for (let i = 3; i < 22; i += 6) R('#d8a848', x + i, y + 1, 1, 1); } }
    R('#54343c', CX - 68, y0 + 8, 136, 11); R('#a8746a', CX - 68, y0 + 8, 136, 2); for (const x of [-60, -20, 20, 60]) R('#d8a848', CX + x - 3, y0 + 11, 6, 5); }
  for (let l = 2; l < TOP; l++) wall(p, l, r);
  // the highest room: open doors, gold screens and a red railing under the last great roof
  { const b = lv(TOP) - 8, t = b - 66; R('#fbf3ee', CX - 112, t, 224, 66); R('#d8a848', CX - 62, t + 16, 124, 50); R('#ffe6a0', CX - 60, t + 18, 120, 48); pine(p, CX - 34, b, 38, r); cherry(p, CX + 34, b, 40, r); for (const x of [-64, -22, 20, 62]) R('#5a2c3a', CX + x, t + 14, 3, 52); for (const x of [-90, 90]) bell(p, CX + x, t + 44, true);
    c.save(); c.beginPath(); c.rect(0, 0, 480, b); c.clip(); roof(p, CX, t - 2, 146, 'gable'); c.restore();
    roof(p, CX, lv(TOP), HW(TOP), '');
    for (const s of [-1, 1]) for (let i = 64; i < 138; i += 1) { const x = CX + s * i; R('#c8402f', x, b - 13, 1, 2); R('#8a2430', x, b - 7, 1, 1); if (i % 12 === 4) { R('#c8402f', x, b - 17, 2, 19); R('#ffd75e', x, b - 18, 2, 2); } } }
  // the roofs, from the top down so that each shades the wall under it
  const G = ['', 'gable', '', 'twin', 'gable', '', 'wave', '', 'twin', 'gable', '', 'wave', 'twin', '', 'gable', ''];
  for (let l = TOP - 1; l > 0; l--) { const hw = HW(l), g = G[l], w = hw * 2 + 12; c.drawImage(stamp('r' + hw + g, w, 112, q => roof(q, hw + 6, 60, hw, g)), CX - hw - 6, lv(l) - 60); }
  // the banners of the floors above wait, rolled up, under the eaves
  for (let l = 0; l < TOP; l++) for (const x of SLOTS) { const y = lv(l + 1) + 24; R('#3a2438', x - 30, y - 4, 1, 5); R('#3a2438', x + 30, y - 4, 1, 5); R('#7a4a3c', x - 36, y, 73, 1); R('#f4e4c4', x - 33, y + 1, 66, 5); R('#c8b090', x - 33, y + 5, 66, 1); R('#b8303a', x - 14, y + 1, 3, 5); R('#b8303a', x + 11, y + 1, 3, 5); }
  // the courtyard, the quay and the moat
  const g = GROUND; R('#cbbcae', 0, g - 5, 480, 16); R('#e8dcc8', 0, g - 5, 480, 1); for (let i = 0; i < 130; i++) R(r() < 0.5 ? '#b4a49c' : '#dccfbc', r() * 480, g - 3 + r() * 12, 4 + r() * 9, 1);
  R('#6a6484', 0, g + 11, 480, 12); for (let x = 0; x < 480;) { const w = 11 + r() * 12; R('#968fa8', x, g + 11, w - 1, 11); R('#bab2c0', x, g + 11, w - 1, 1); x += w; }
  for (let y = g + 23; y < WH; y++) R(fold(['#2f5a78', '#3f7a94', '#4f90a4'], (y - g - 23) / 48), 0, y, 480, 1);
  for (let i = 0; i < 44; i++) A('#c8eef0', 0.45, r() * 480, g + 26 + r() * 44, 5 + r() * 18, 1);
  for (let i = 0; i < 15; i++) { const x = r() * 480, y = g + 30 + r() * 36; E('#2a5a4c', x + 1, y + 1, 7, 2.4); E('#6aa868', x, y, 6.5, 2.2); if (r() < 0.4) { E('#ffc6d8', x + 2, y - 2, 2.6, 2); R('#fff4f8', x + 1, y - 3, 2, 1); } }
  pine(p, 40, g - 4, 150, r); cherry(p, 96, g - 4, 74, r); lanternStone(p, 122, g - 4); lanternStone(p, 462, g - 4);
  // the light of the hour falls on everything: pink at dawn, white at noon, gold, then violet
  c.globalCompositeOperation = 'source-atop'; 
  const day = c.createLinearGradient(0, 0, 0, WH), glow = (o, a) => { day.addColorStop(o, a); };
  glow(0, 'rgba(96,52,140,.42)'); glow(0.16, 'rgba(190,84,110,.30)'); glow(0.32, 'rgba(255,170,80,.22)'); glow(0.45, 'rgba(255,226,150,.08)'); glow(0.62, 'rgba(255,255,255,0)'); glow(0.8, 'rgba(255,210,190,.06)'); glow(1, 'rgba(255,150,140,.20)');
  c.fillStyle = day; c.fillRect(0, 0, 480, WH);
  c.globalCompositeOperation = 'lighter'; glows.push([CX - 60, lv(TOP) - 56, 120, 48]);
  for (const [x, y, w, h] of glows) if (y < lv(8)) { A('#c87828', 0.42, x, y, w, h); A('#c87828', 0.13, x - 3, y - 3, w + 6, h + 9); }
  c.globalCompositeOperation = 'source-over'; for (const s of [-1, 1]) fish(p, CX + s * 104, lv(TOP) - 90, s);
});

// ---------- things that move ----------
export function propTex(S) {
  // a banner: long cloth on a rod, with a colored hem
  ['#3f63b0', '#b8303a', '#2f8a68'].forEach((col, i) => canvasTex(S, 'cas_ban' + i, 104, 50, p => {
    const { R, A } = p; for (const x of [14, 51, 88]) { R('#5a3448', x, 0, 2, 4); R('#d8a878', x, 0, 1, 4); }
    for (let x = 4; x < 100; x++) {                   // cloth, column by column: soft folds and a hem of shallow scallops
      const q = (x - 4) / 96, end = 42 + Math.round(Math.abs(Math.sin(q * Math.PI * 4)) * 4), f = Math.sin(q * Math.PI * 8 + 0.6), edge = Math.min(x - 4, 99 - x);
      R(LINE, x, 6, 1, end - 4); R(mixc('#fff4dc', '#e6cfae', f < -0.55 ? 0.55 : f < 0 ? 0.2 : 0), x, 7, 1, end - 7); R(sh(col, f < -0.55 ? -0.7 : 0.3), x, 7, 1, 3); R(sh(col, f < -0.55 ? -0.7 : 0.3), x, end - 6, 1, 5); R('#ffe9a8', x, end - 2, 1, 1); if (edge < 2) R(sh(col, 0), x, 7, 1, end - 8);
    }
    A('#4a3a7a', 0.25, 4, 10, 96, 2); R('#4a2c38', 0, 3, 104, 5); R('#a8705c', 1, 4, 102, 3); R('#d8a07c', 1, 4, 102, 1); R('#c8903a', 0, 3, 4, 5); R('#ffe48a', 0, 4, 3, 2); R('#c8903a', 100, 3, 4, 5); R('#ffe48a', 101, 4, 3, 2);
  }));
  canvasTex(S, 'cas_glow', 124, 66, ({ A }) => { for (let i = 0; i < 11; i++) { const a = 0.05 + i * 0.028; A('#ffd040', a, i, i + 1, 124 - i * 2, 1); A('#ffd040', a, i, 64 - i, 124 - i * 2, 1); A('#ffd040', a, i, i + 2, 1, 62 - i * 2); A('#ffd040', a, 123 - i, i + 2, 1, 62 - i * 2); } });
  canvasTex(S, 'cas_ring', 110, 52, ({ R }) => { for (const [i, col] of [[0, '#c8781e'], [1, '#ffd75e'], [2, '#fff6c0']]) { R(col, i, i, 110 - 2 * i, 1); R(col, i, 51 - i, 110 - 2 * i, 1); R(col, i, i, 1, 52 - 2 * i); R(col, 109 - i, i, 1, 52 - 2 * i); } });
  // the same banner after a right answer: a beam to stand on with the cloth hanging free
  canvasTex(S, 'cas_rail', 96, 50, p => { const { R, A, E } = p; R(LINE, 0, 0, 96, 6); R('#c88a4c', 1, 1, 94, 4); R('#ffd9a0', 1, 1, 94, 1); R('#ffd75e', 0, 0, 4, 6); R('#ffd75e', 92, 0, 4, 6); for (const x of [12, 66]) { R('#c8963c', x, 6, 18, 41); R('#ffe9a8', x + 1, 6, 14, 40); R('#fff8dc', x + 1, 6, 3, 40); R('#b8303a', x, 44, 18, 3); E('#b8303a', x + 9, 22, 5.5, 5.5); E('#ffe9a8', x + 9, 22, 3, 3); A('#8a5a3c', 0.4, x, 6, 18, 3); } });
  for (let f = 0; f < 3; f++) canvasTex(S, 'cas_flag' + f, 24, 62, ({ R }) => { R('#4a2c38', 1, 0, 2, 62); R('#a8705c', 1, 0, 1, 62); R('#4a2c38', 1, 2, 17, 1); for (let y = 3; y < 46; y++) { const w = 15 + Math.sin(y * 0.2 + f * 2.1) * 2.4, s = Math.sin(y * 0.2 + f * 2.1 + 1); R(s > 0.3 ? '#e85a4a' : s < -0.5 ? '#a8283a' : '#d0402f', 3, y, w, 1); if (y > 9 && y < 21) { const h = Math.sqrt(36 - (y - 15) * (y - 15)); R('#fff4e0', 10 - h, y, h * 2, 1); } } });
  for (let f = 0; f < 2; f++) canvasTex(S, 'cas_cat' + f, 17, 11, ({ R, P, E }) => { E(LINE, 7, 8, 7.5, 3.5); R(LINE, 10, 2, 7, 7); E('#fff4ea', 7, 8, 6.5, 2.7); E('#f0944a', 5, 7, 3, 1.6); R('#fff4ea', 11, 4, 5, 4); R('#f0944a', 11, 3, 2, 2); R('#4a3048', 14, 3, 2, 2); R(LINE, 12, 6, 1, 1); R(LINE, 14, 6, 1, 1); R('#f08a9a', 13, 7, 1, 1); if (f) { R('#f0944a', 0, 3, 2, 5); R('#4a3048', 0, 2, 2, 1); } else { R('#f0944a', 0, 7, 3, 2); } });
  for (let f = 0; f < 2; f++) canvasTex(S, 'cas_bird' + f, 13, 9, ({ R, P }) => { R('#f8f8ff', 3, 4, 7, 2); R('#2a2438', 10, 4, 2, 1); R('#c8303a', 10, 3, 1, 1); P('#ffffff', f ? [[4, 4], [8, 4], [3, 0]] : [[4, 5], [8, 5], [4, 9]]); R('#4a4668', f ? 3 : 4, f ? 0 : 8, 2, 1); R('#4a4668', 1, 4, 2, 2); });
  canvasTex(S, 'cas_lamp', 13, 20, ({ R, E }) => { R('#3a2438', 6, 0, 1, 4); R('#4a2c38', 3, 3, 7, 2); E('#a83a30', 6.5, 10, 6.4, 6.2); E('#ff8a4a', 6.5, 10, 5.2, 5.4); E('#ffe09a', 5.5, 9, 3, 3.6); for (const y of [7, 10, 13]) R('#c8502f', 1, y, 11, 1); R('#4a2c38', 3, 15, 7, 2); R('#d8a848', 6, 17, 1, 3); });
  canvasTex(S, 'cas_halo', 46, 46, ({ E }) => { for (let i = 9; i > 0; i--) E('#ffa850', 23, 23, i * 2.5, i * 2.5, 0.055); });
  for (let f = 0; f < 2; f++) canvasTex(S, 'cas_koi' + f, 20, 9, ({ E, P, R }) => { E('#1f4a60', 11, 6, 7, 2.4, 0.4); E('#fff4ea', 11, 4, 7, 2.6); E('#f0643a', 13, 4, 3.4, 2); E('#f0643a', 7, 4, 2, 1.6); P('#ffd8c0', [[4, 4], [0, f ? 0 : 3], [1, f ? 5 : 8]]); R(LINE, 16, 3, 1, 1); });
  canvasTex(S, 'cas_petals', 240, 270, ({ R }) => { const r = rng(12); for (let i = 0; i < 30; i++) { const x = r() * 236, y = r() * 266; R('#ffd0e0', x, y, 2, 1); R('#f79abc', x + 1, y + 1, 2, 1); } });
  canvasTex(S, 'cas_gust', 240, 270, ({ R, A }) => { const r = rng(15); for (let i = 0; i < 34; i++) { const x = r() * 200, y = r() * 266; R('#ffb0cc', x, y, 3, 2); R('#ffe0ea', x, y, 2, 1); A('#ffffff', 0.45, Math.max(0, x - 18), y + 1, 16, 1); } });
  canvasTex(S, 'cas_cloud', 150, 40, ({ E }) => { const r = rng(9); for (const [dy, col, a] of [[5, '#a8a8dc', 0.5], [0, '#ffffff', 0.62]]) for (let i = 0; i < 10; i++) { const q = i / 9; E(col, 18 + q * 114, 24 + dy - Math.sin(q * 3.1) * 9 + r() * 4, 13 + Math.sin(q * 3.1) * 9, 7 + Math.sin(q * 3.1) * 4, a); } });
  const rod = (R, y) => { R(LINE, 0, y, 102, 7); R('#8a4a48', 1, y + 1, 100, 5); R('#c8786a', 1, y + 1, 100, 1); R('#ffd75e', 0, y + 1, 3, 5); R('#ffd75e', 99, y + 1, 3, 5); };
  canvasTex(S, 'cas_scroll', 104, 150, ({ R, A }) => { R(LINE, 2, 4, 98, 146); R('#f8ecd0', 3, 4, 96, 146); A('#c8a878', 0.4, 94, 4, 5, 146); rod(R, 0); });
  canvasTex(S, 'cas_rod', 104, 10, ({ R, A }) => { A('#120a18', 0.35, 2, 6, 101, 3); rod(R, 0); });
  canvasTex(S, 'cas_note', 376, 28, ({ R }) => { R('#4a2c38', 0, 0, 376, 28); R('#fff4d8', 1, 1, 374, 26); R('#d8b888', 1, 25, 374, 2); R('#b8303a', 1, 1, 3, 26); R('#b8303a', 372, 1, 3, 26); });
  makePerson(S, 'cas_p0', { skin: 'tan', tunic: '#3a4a7a', armor: true, legs: '#2a2a3a', hat: 'kasa', item: 'staff' });
  makePerson(S, 'cas_p1', { skin: 'fair', robe: '#d6607a', hat: 'longhair', collar: '#fff4d8', sash: '#e8b84a' });
  makePerson(S, 'cas_p2', { skin: 'tan', tunic: '#7a3040', legs: '#2a2a3a', hat: 'topknot', sash: '#e8b84a', item: 'sword' });
}

// ---------- the title card and the story pages ----------
const src = (S, key) => S.textures.get(key).getSourceImage();
export const titleTex = S => { [skyTex, landTex, castleTex, propTex].forEach(f => f(S)); return canvasTex(S, 'cas_title', 480, 270, ({ c }) => { c.drawImage(src(S, 'cas_sky'), 0, 270 - SKY_H); c.drawImage(src(S, 'cas_land'), 0, LAND_Y); c.drawImage(src(S, 'cas_castle'), 0, 270 - WH); }); };

function boat(p, x, y, s) {               // a three-masted ship from Europe
  const { R, P, A } = p;
  P(LINE, [[x - 25 * s, y - 12 * s], [x - 16 * s, y - 7 * s], [x + 14 * s, y - 7 * s], [x + 27 * s, y - 15 * s], [x + 20 * s, y + 5 * s], [x - 17 * s, y + 5 * s]]); P('#7a4a3c', [[x - 23 * s, y - 10 * s], [x - 16 * s, y - 6 * s], [x + 14 * s, y - 6 * s], [x + 25 * s, y - 13 * s], [x + 19 * s, y + 4 * s], [x - 16 * s, y + 4 * s]]); R('#e0a45a', x - 16 * s, y - 4 * s, 33 * s, 1);
  for (const [dx, h] of [[-13, 27], [1, 34], [14, 25]]) { R('#4a2c30', x + dx * s, y - h * s, 2, h * s - 5); for (const [a, b, w] of [[0.94, 0.62, 5], [0.58, 0.28, 7]]) { P('#fff4e0', [[x + (dx - w) * s, y - h * a * s], [x + (dx + w) * s, y - h * a * s], [x + (dx + w + 1.6) * s, y - h * b * s], [x + (dx - w + 1) * s, y - h * b * s]]); P('#d8c4b8', [[x + (dx + w * 0.4) * s, y - h * a * s], [x + (dx + w) * s, y - h * a * s], [x + (dx + w + 1.6) * s, y - h * b * s], [x + (dx + w * 0.5) * s, y - h * b * s]]); } R('#e0563c', x + dx * s, y - h * s - 4, 7, 3); }
  A('#ffffff', 0.7, x - 22 * s, y + 4 * s, 44 * s, 1);
}
// Four small pictures: lords at war, the three leaders, a ship from Portugal, the island of Deshima.
export const pageTex = (S, i) => canvasTex(S, 'cas_page' + i, 120, 96, p => {
  const { R, A, E, P, c } = p, r = rng(60 + i); propTex(S);
  const sky = [['#f8a878', '#ffe2b0'], ['#ffd59a', '#fff2d0'], ['#7fc0ea', '#e4f2f4'], ['#f6a08c', '#ffe0b0']][i]; for (let y = 0; y < 96; y++) R(mixc(sky[0], sky[1], y / 60 > 1 ? 1 : y / 60), 0, y, 120, 1);
  const put = (key, x, y, k = 1) => { c.imageSmoothingEnabled = false; const im = src(S, key); c.drawImage(im, Math.round(x - im.width * k / 2), Math.round(y - im.height * k), im.width * k, im.height * k); };
  if (i === 0) {
    P('#b8788c', [[0, 58], [34, 30], [70, 54], [100, 38], [120, 50], [120, 96], [0, 96]]); R('#8a9a5c', 0, 62, 120, 34); R('#a8b870', 0, 62, 120, 2); for (let k = 0; k < 60; k++) R(r() < 0.5 ? '#6f8048' : '#b8c880', r() * 120, 64 + r() * 32, 3, 1);
    [['#3f63b0', 8], ['#3f63b0', 26], ['#b8303a', 80], ['#b8303a', 98]].forEach(([col, x]) => { R('#4a2c38', x, 20, 2, 46); R(col, x + 2, 22, 11, 26); R(sh(col, 1.2), x + 2, 22, 2, 26); E('#fff4e0', x + 7.5, 32, 3.5, 3.5); });
    makePerson(S, 'cas_w0', { skin: 'tan', tunic: '#3f63b0', sash: '#e8b84a', legs: '#2a2a3a', hat: 'kabuto', item: 'sword' }); makePerson(S, 'cas_w1', { skin: 'fair', tunic: '#c8303a', sash: '#e8b84a', legs: '#2a2a3a', hat: 'kabuto', item: 'sword' });
    put('cas_w0', 14, 78); put('cas_w1', 106, 78); put('cas_w0', 36, 94, 2); put('cas_w1', 84, 94, 2);
  } else if (i === 1) {
    R('#c8a05a', 0, 60, 120, 36); for (let x = 0; x < 120; x += 20) R('#a87c40', x, 60, 1, 36); R('#8a5a3c', 0, 58, 120, 3);
    for (let k = 0; k < 8; k++) E('#ffe9a8', r() * 120, 8 + r() * 42, 14, 5, 0.7); pine(p, 12, 58, 50, r); cherry(p, 108, 58, 44, r);
    makePerson(S, 'cas_n0', { skin: 'fair', tunic: '#a82a3a', legs: '#2a2a3a', hat: 'topknot', moustache: '#1e1a24', sash: '#e8b84a', item: 'musket' }); makePerson(S, 'cas_n1', { skin: 'tan', robe: '#3a3a4a', vest: '#e8a83a', hat: 'kanmuri', beard: '#3a2a22', collar: '#f4f1e8' }); makePerson(S, 'cas_n2', { skin: 'fair', robe: '#2f6a5a', vest: '#3a4a7a', hat: 'eboshi', moustache: '#6a6a74', collar: '#f4f1e8', item: 'sword' });
    put('cas_n0', 22, 92, 2); put('cas_n1', 61, 95, 2); put('cas_n2', 98, 92, 2);
  } else {
    for (let y = 48; y < 96; y++) R(mixc('#6fb4c8', '#2f6a94', (y - 48) / 48), 0, y, 120, 1); for (let k = 0; k < 40; k++) A('#e4fafa', 0.6, r() * 120, 50 + r() * 44, 4 + r() * 8, 1);
    if (i === 2) { P('#6f9a78', [[70, 48], [92, 28], [120, 22], [120, 60], [78, 56]]); P('#8fb888', [[74, 47], [92, 29], [106, 28], [88, 52]]); P('#e8d4a0', [[60, 96], [84, 58], [120, 54], [120, 96]]); boat(p, 36, 66, 1.05); pine(p, 108, 62, 42, r); makePerson(S, 'cas_m0', { skin: 'pale', robe: '#24242e', hat: 'cap', hatCol: '#24242e', beard: '#5a4630', collar: '#f1ece0', item: 'book' }); makePerson(S, 'cas_m1', { skin: 'tan', robe: '#3f6fa8', hat: 'topknot', sash: '#e8b84a' }); put('cas_m0', 84, 92); put('cas_m1', 106, 92); }
    else { P('#7c9a80', [[0, 48], [30, 34], [60, 44], [90, 32], [120, 42], [120, 52], [0, 52]]); P(LINE, [[22, 62], [98, 62], [112, 84], [8, 84]]); P('#968fa8', [[24, 63], [96, 63], [110, 87], [10, 87]]); P('#e8d4a0', [[24, 62], [96, 62], [108, 80], [12, 80]]); for (const [x, y, w] of [[28, 68, 18], [50, 67, 18], [72, 68, 18], [20, 79, 22], [47, 80, 24], [76, 79, 22]]) house(p, x, y, w, 0.75, r); R('#a8705c', 56, 84, 7, 12); R('#e0b088', 56, 84, 1, 12); boat(p, 96, 54, 0.62); R('#4a2c38', 58, 38, 1, 24); R('#d0402f', 59, 38, 10, 2); R('#ffffff', 59, 40, 10, 2); R('#3f63b0', 59, 42, 10, 2); }
  }
  R(LINE, 0, 0, 120, 1); R(LINE, 0, 95, 120, 1); R(LINE, 0, 0, 1, 96); R(LINE, 119, 0, 1, 96);
});

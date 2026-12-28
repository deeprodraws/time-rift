// Air Mail (chapter 17): four lands in one warm sea, seen from a small plane. Each land is
// an island painted in depth: a ground that is wider the nearer it is, and seven rows of
// hills, woods and houses standing on it, from the far mountains to the bushes at the front.
// Everything moves by its depth (F), so flying past gives real depth.
//
// All light comes from the upper left. Nothing is painted during a round.
import { canvasTex, sh, mixc, rgb, rng, LINE } from '../../fight/paint.js';
import { makePerson } from '../../core/people.js';

export const HY = 108, LANE = 208, PITCH = 480, LOOP = PITCH * 4;         // the horizon, where sacks land, how far apart the lands are
export const F = y => 0.72 + 0.28 * (y - HY) / (LANE - HY);              // how fast things at this height on the screen go by
export const TW = 584, CX = TW / 2, GH = 270 - HY, HALF = 186;            // the size of one land's pictures; half a land
export const FOOT = [111, 121, 133, 148, 165, 186, 238], TALL = [66, 40, 50, 54, 64, 82, 26];      // where each row stands, and how tall its picture is
export const LANDS = ['Canada', 'United States', 'New Zealand', 'Australia'];
const PAD = 5;                                                          // a row reaches this far below its foot

const hash = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const noise = (x, y, s, wrap = 0) => { x /= s; y /= s; const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g), a = wrap ? ((i % wrap) + wrap) % wrap : i, b = wrap ? (a + 1) % wrap : i + 1; return (hash(a, j) * (1 - u) + hash(b, j) * u) * (1 - v) + (hash(a, j + 1) * (1 - u) + hash(b, j + 1) * u) * v; };
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const pack = hex => { const [r, g, b] = rgb(hex); return ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0; };
const pick = (r, i) => r[i < 0 ? 0 : Math.min(r.length - 1, Math.round(i))];
const RAMP = {
  sea: ['#1d4f7c', '#27628f', '#3478a0', '#4a93b2', '#6db3c4', '#9fd3d3', '#e6f6e8'],
  0: ['#6673a8', '#8b9bc8', '#b0bfe0', '#d2dcf0', '#ecf0fa', '#fffaf0'],                 // snow
  1: ['#7a5426', '#a07430', '#c4943c', '#deb250', '#f0cc6c', '#fbe59a'],                 // wheat
  2: ['#1c5238', '#2a7040', '#3f8f44', '#63ac4a', '#94c858', '#cde27c'],                 // green hills
  3: ['#7a2c26', '#a2402a', '#c65c34', '#de7e44', '#eda25e', '#f8c886'],                 // red earth
};
const CLIFF = [['#4d5784', '#6c779f', '#939dc0', '#c0c9e2'], ['#5c3a26', '#83532f', '#a9713c', '#cc9450'], ['#33433c', '#4c6250', '#6d8364', '#94a87c'], ['#5a1f22', '#852f26', '#ae4a2e', '#d06c3c']];
const HAZE = ['#b9c6e6', '#f0d0a0', '#b4dcd8', '#f4bc98'], HAZY = [0.34, 0.24, 0.13, 0.05, 0, 0, 0];
const P32 = Object.fromEntries(Object.entries(RAMP).map(([k, v]) => [k, v.map(pack)])), C32 = CLIFF.map(c => c.map(pack));

const seg = (p, col, x0, y0, x1, y1, w = 1, h = w) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) p.R(col, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, w, h); };
// a picture filled dot by dot: f(x, y) gives a packed color, or 0 for nothing
const plot = (p, w, h, f) => { const im = p.c.createImageData(w, h), d = new Uint32Array(im.data.buffer); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) d[y * w + x] = f(x, y); p.c.putImageData(im, 0, 0); };
// a dark line around whatever has been painted
function ink(p, w, h, col = LINE) {
  const d = new Uint32Array(p.c.getImageData(0, 0, w, h).data.buffer), on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && (d[y * w + x] >>> 24) > 180;
  p.c.fillStyle = col; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!on(x, y) && (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1))) p.c.fillRect(x, y, 1, 1);
}
const inked = (S, key, w, h, paint, col) => canvasTex(S, key, w, h, p => { paint(p); ink(p, w, h, col); });

// ---------- the sky, three times of day ----------
const SKIES = [['#3f8fd0', '#6db4e2', '#a4d6ec', '#dcf0e6', '#fff0cc'], ['#4a86c4', '#86b4d4', '#d0d4c4', '#fbdca0', '#ffc878'], ['#3c3c7c', '#74508e', '#c06c88', '#f49470', '#ffcc80']];
export function skyTex(S, i = 0) {
  return canvasTex(S, 'air_sky' + i, 480, 270, (p, W) => {
    const { R, E, A } = p, sky = SKIES[i], r = rng(4 + i);
    for (let y = 0; y < HY + 4; y++) { const q = y / (HY + 3) * 3.99, k = Math.floor(q); R(mixc(sky[k], sky[k + 1], Math.round((q - k) * 5) / 5), 0, y, W, 1); }
    const [sx, sy] = [[96, 62], [82, 74], [70, 92]][i]; for (let k = 8; k > 0; k--) E(i === 2 ? '#ffb070' : '#fff6d0', sx, sy, 12 + k * 14, 9 + k * 9, 0.05); E('#fff6d8', sx, sy, 10, 10, 0.6); E('#fffdf0', sx, sy, 8, 8);
    // long thin clouds far away
    for (let k = 0; k < 16; k++) { const x = r() * W, y = 48 + r() * 48, w = 18 + r() * 44; E(mixc(sky[2], '#ffffff', 0.35), x, y, w, 1.8, 0.6); E(i === 2 ? '#ffc8a0' : '#ffffff', x - 3, y - 0.8, w * 0.7, 1.1, 0.75); }
    for (let y = HY; y < 270; y++) R(mixc(['#9fd0dc', '#b4ccc0', '#c89098'][i], RAMP.sea[1], Math.min(1, (y - HY) / 90)), 0, y, W, 1);
    if (i === 2) for (let k = 0; k < 26; k++) A('#fff4d8', 0.7, r() * W, r() * 46, 1, 1);
  });
}
export function cloudTex(S) {
  [[74, 24], [52, 18], [104, 30]].forEach(([w, h], i) => canvasTex(S, 'air_cloud' + i, w, h + 2, p => {
    const r = rng(20 + i), n = 7 + i * 2, B = Array.from({ length: n }, (_, k) => { const t = k / (n - 1), s = Math.sin(t * 3.1); return [8 + t * (w - 16), h - 5 - s * h * 0.3 - r() * 2, 5 + s * h * 0.36 + r() * 2]; });
    B.forEach(([x, y, q]) => p.E('#a8c0dc', x, y + 2, q * 1.25, q)); B.forEach(([x, y, q]) => p.E('#d8e6f2', x, y, q * 1.2, q * 0.92)); B.forEach(([x, y, q]) => p.E('#ffffff', x - q * 0.2, y - q * 0.22, q * 0.95, q * 0.66));
    p.c.clearRect(0, h - 1, w, 4);
  }));
  canvasTex(S, 'air_shade', 150, 26, p => { for (const [x, y, a, b] of [[48, 13, 44, 9], [92, 12, 50, 10], [70, 17, 50, 8]]) p.E('#1a2050', x, y, a, b, 0.13); });
}

// ---------- the ground of one land, and the sea around it ----------
const side = (u, Y, i) => Math.abs(u) / (HALF - 6 + 13 * noise(Y * 1.4 + i * 77 + (u > 0 ? 400 : 0), 3, 13));
const front = (u, i) => 249 + 7 * (noise(u + i * 500, 7, 21) - 0.5) - 44 * Math.pow(Math.min(1, Math.abs(u) / HALF), 7);
export function groundTex(S, i) {
  return canvasTex(S, 'air_g' + i, TW, GH, p => {
    const land = P32[i], cl = C32[i], sea = P32.sea, deep = [240, 246, 244, 250][i], extra = { road: pack(['#a8b4d8', '#b88a4c', '#c8b478', '#b8502e'][i]), dark: pack(['#3f5c6a', '#6f8a3c', '#17442f', '#8a6a34'][i]), field: ['#c8983a', '#8fa844', '#e8c25a', '#a86a34'].map(pack), sand: pack(['#f4f6ff', '#f6e0a4', '#ecdca0', '#f6d49a'][i]), foam: pack('#f4fff6'), shal: pack('#7cc8c4'), river: pack('#4f9cc0'), riverL: pack('#a8dce0'), grassL: pack('#c2bfae'), grass: pack(['#a59c80', '#d8b050', '#4f9c44', '#c8a050'][i]) };
    void deep;
    plot(p, TW, GH, (x, y) => {
      const Y = y + HY, f = F(Y), u = (x - CX) / f, q = 2600 / (Y - 82), s = side(u, Y, i), fr = front(u, i), wx = u + i * PITCH;
      if (s < 1 && Y < fr) {
        const n = noise(u, q * 3, 22), m = noise(u - 4, q * 3 + 2, 22), fine = noise(u + 90, q * 4, 5), e = Math.min((1 - s) * 180 * f, fr - Y);
        if (e < 2.6 + fine * 2) return extra.sand;
        let k = 2.7 + (n - m) * 9 + (fine - 0.5) * 1.5 + (Y - HY) / 160 * 0.6; if (e < 7) k += 0.7;
        if (i === 0) { k += 0.8; if (n > 0.66) return fine > 0.62 ? extra.grass : fine > 0.42 ? extra.grassL : pick(land, 2.4); }
        if (i === 1 && Y > 122) {                              // fields in stripes, each with its own crop
          const a = Math.floor((u + q * 0.8 + 900) / 47), b = Math.floor(q / 9.5), h = hash(a + 7, b + 3), uu = (((u + q * 0.8 + 900) % 47) + 47) % 47;
          if (uu < 1.6 / f || (q / 9.5) % 1 < 0.05) return extra.dark;
          if (h < 0.62) { const stripe = Math.floor((h < 0.3 ? uu : q * 3.4) / 3) % 2; const c = extra.field[Math.floor(h * 6.4) % 4]; return stripe ? c : pick(land, h < 0.3 ? 2 : 3.4 + fine); }
        }
        if (i === 2 && Math.abs(noise(u, q * 3, 40) - 0.5) < 0.012) return extra.dark;                 // hedges
        if (i === 3) { if (fine > 0.74) return extra.grass; if (n < 0.24 && fine < 0.5) k -= 1; }
        // a river from the hills to the shore
        if (i === 0 || i === 2) { const rx = (i ? 118 : -128) + 22 * Math.sin(Y / 13 + i) - (Y - 200) * (i ? 0.1 : -0.12), d = Math.abs(u - rx) - (3 + (Y - HY) * 0.07); if (Y > 134 && d < 0) return d > -1.8 ? (i ? extra.sand : extra.riverL) : noise(u * 0.6, Y * 3, 7) > 0.58 ? extra.riverL : extra.river; }
        return pick(land, k);
      }
      const lip = 11 * (1 - Math.pow(Math.min(1, Math.abs(u) / (HALF + 4)), 5)), d = Y - fr;
      if (s < 0.985 && d >= 0 && d < lip) return pick(cl, 3 - d / 3.2 + (noise(u, d * 0.6, 5) - 0.5) * 2.6 - (hash(Math.floor(u / 5), 3) > 0.7 ? 1 : 0));
      const near = s < 0.985 && d >= 0 ? d - lip : (s - 1) * 180 * f, w = noise(wx, q * 5, 15, LOOP / 15), g = noise(wx + 7, q * 12, 30, LOOP / 30);
      if (near < 2 + w * 2.4 && near > -9) return w > 0.3 ? extra.foam : extra.shal;
      if (near < 13 + g * 9 && near > 0) return near > 8 + g * 5 && near < 10 + g * 6 && w > 0.45 ? extra.foam : extra.shal;
      return pick(sea, 3.6 - (Y - HY) / 60 + (w - 0.5) * 2 + (g > 0.72 ? 1.1 : 0) + (Y < HY + 7 ? 1.2 : 0));
    });
    const { R, E, P, A } = p, r = rng(60 + i), X = (u, y) => CX + u * F(y), Y = y => y - HY;
    // the post office's landing mat
    const mx = CX, my = Y(LANE); E('#241430', mx, my + 1, 31, 8.6, 0.35); E('#c23a34', mx, my, 30, 8); E('#fff6e2', mx, my, 24.5, 6.2); E('#c23a34', mx, my, 17, 4.3); E('#fff6e2', mx, my, 11, 2.7);
    if (i === 0) { const x = X(22, 180), y = Y(181); E('#fffaf0', x, y, 33, 8); E('#6f9ccc', x, y, 30, 6.4); E('#a8d0e8', x - 2, y - 1, 25, 4.4); for (let k = 0; k < 6; k++) R('#f4fbff', x - 20 + k * 7, y - 3 + (k * 3) % 5, 6, 1); }          // a frozen pond
    if (i === 3) { const x = X(18, 182), y = Y(182); E('#8a3428', x, y + 1, 31, 7); E('#f0c088', x, y, 29, 6); E('#2f7c88', x, y, 26, 4.8); E('#6cc0b8', x - 3, y - 0.8, 19, 2.8); for (const k of [-27, -23, 24, 28]) seg(p, '#8a9a48', x + k, y, x + k + (k > 0 ? 1 : -1), y - 7); }      // a waterhole
    // paths to the mat
    const col = ['#b4c0de', '#a87a42', '#d2c088', '#9c4228'][i]; for (let y = i % 3 ? 188 : 217; y < 246; y++) { if (Math.abs(y - LANE) < 8) continue; const c = X(9 * Math.sin(y / 15) - (y < LANE ? (LANE - y) * 0.9 : (y - LANE) * -0.4), y); R(col, c - 4, Y(y), 8 + (y % 3), 1); }
    // little things on the ground: tufts, stones, flowers
    for (let k = 0; k < 190; k++) { const y = 130 + r() * 112, u = (r() - 0.5) * 340, x = X(u, y), z = r(); if (Math.abs(u) < 40 && Math.abs(y - LANE) < 14 || (i % 3 === 0 && Math.abs(u - 20) < 34 && Math.abs(y - 181) < 9)) continue; if (Y(y) > front(u, i) - HY - 4) continue;
      if (i === 0) { R('#8b9bc8', x, Y(y), 3, 1); R('#fffaf0', x, Y(y) - 1, 2, 1); if (z > 0.8) R('#a4823e', x + 1, Y(y) - 3, 1, 3); }
      else if (i === 1) { R('#8a6a2c', x, Y(y), 2, 1); if (z > 0.5) R('#fbe59a', x, Y(y) - 2, 1, 2); }
      else if (i === 2) { R('#1f5c36', x, Y(y), 3, 1); R('#a8d868', x, Y(y) - 1, 1, 1); if (z > 0.74) R(z > 0.87 ? '#ffffff' : '#ffd75e', x + 2, Y(y) - 1, 1, 1); }
      else { R('#7a2c26', x, Y(y), 3, 1); if (z > 0.45) { R('#d8b868', x, Y(y) - 2, 1, 2); R('#f0d890', x + 1, Y(y) - 3, 1, 3); R('#b89048', x + 2, Y(y) - 2, 1, 2); } } }
    if (i < 2) { const y = i ? 152 : 151; for (let u = -176; u < 177; u += 4) R('#4a3430', X(u, y), Y(y), 2, 3); R('#8d8496', X(-180, y), Y(y), 360 * F(y), 1); R('#d8d0d8', X(-180, y), Y(y) + 2, 360 * F(y), 1); }
    A('#ffffff', 0.05, 0, 0, TW, 6);
  });
}

// ---------- things that stand on the land. x, y: the middle of the foot ----------
function spruce(p, x, y, h, c = ['#123a40', '#1c5450', '#2f7462'], snow = 1) {
  const { R } = p; R('#4a3034', x - 1, y - 2, 2, 3);
  for (let j = 0; j < h; j++) { const t = j / h, tier = (t * 4.2) % 1, w = (0.8 + t * h * 0.23) * (0.55 + tier * 0.6), yy = y - 2 - h + j; R(c[0], x - w, yy, w * 2 + 1, 1); R(c[1], x - w, yy, w * 1.3, 1); if (tier > 0.55) R(c[2], x - w, yy, w * 0.6, 1); if (snow && tier < 0.42 && t > 0.06) { R('#b9c8ea', x - w, yy, w * 1.7, 1); R('#fffaf4', x - w, yy, w * 1.1, 1); } }
  R(snow ? '#fffaf4' : c[2], x, y - 3 - h, 1, 2);
}
// a round tree out of clumps of leaves. c: dark, middle, light, glint
function leafy(p, x, y, h, w, c, seed, trunk = '#5a3a30') {
  const { R, E } = p, r = rng(seed * 13 + 5), cy = y - h + w * 0.55; R(sh(trunk, -0.8), x, cy, 2, y - cy); R(trunk, x - 1, cy, 2, y - cy); seg(p, trunk, x, cy + w * 0.5, x + w * 0.4, cy);
  const B = Array.from({ length: 9 }, (_, k) => { const a = k * 2.4, q = k ? 0.62 : 0; return [x + Math.cos(a) * w * q * (0.8 + r() * 0.3), cy + Math.sin(a) * w * q * 0.55, w * (0.32 + r() * 0.14)]; });
  B.forEach(b => E(c[0], b[0] + 1, b[1] + 1.5, b[2] + 0.8, b[2] * 0.86)); B.forEach(b => E(c[1], b[0], b[1], b[2], b[2] * 0.76)); B.forEach(b => E(c[2], b[0] - b[2] * 0.25, b[1] - b[2] * 0.3, b[2] * 0.62, b[2] * 0.42));
  for (let k = 0; k < w * 2.2; k++) R(r() < 0.5 ? c[3] : c[0], x + (r() - 0.55) * w * 1.7, cy + (r() - 0.6) * w * 1.1, 2, 1);
}
const MAPLE = ['#7a1c2c', '#c0342c', '#ee6a34', '#ffb04a'], GOLDY = ['#8a4a1c', '#d08a2c', '#f4bc48', '#ffe88a'], OAK = ['#3f5a24', '#6c8a30', '#9cb444', '#d4d870'], BUSH = ['#12402c', '#1f6038', '#3a8644', '#7cb850'];
// a gum tree: a pale twisting trunk and flat clouds of blue green leaves
function gum(p, x, y, h, w, seed) {
  const { E } = p, r = rng(seed * 7 + 3), top = y - h, bend = (r() - 0.5) * w * 0.5;
  const limb = (x0, y0, x1, y1, q) => { seg(p, '#a88c88', x0 + 1, y0, x1 + 1, y1, q); seg(p, '#f6e6d4', x0, y0, x1, y1, Math.max(1, q - 1), q); };
  limb(x, y - 1, x + bend, y - h * 0.5, w > 16 ? 3 : 2); limb(x + bend, y - h * 0.5, x + bend - w * 0.55, top + h * 0.2, 2); limb(x + bend, y - h * 0.55, x + bend + w * 0.6, top + h * 0.24, 2); limb(x + bend, y - h * 0.5, x + bend, top + h * 0.1, 2);
  for (const [a, b, q] of [[-0.62, 0.22, 0.44], [0.62, 0.26, 0.42], [0, 0.1, 0.5], [-0.24, 0.34, 0.26], [0.34, 0.06, 0.32]]) { const X = x + bend + a * w, Y = top + b * h, s = q * w; E('#2c4c44', X + 1, Y + 1.5, s + 1, s * 0.42 + 1); E('#54805c', X, Y, s, s * 0.4); E('#8cb070', X - s * 0.2, Y - s * 0.12, s * 0.7, s * 0.22); for (let k = 0; k < s; k++) p.R(k % 2 ? '#c8d890' : '#2c4c44', X + (r() - 0.5) * s * 1.7, Y + (r() - 0.6) * s * 0.7, 2, 1); }
}
// a tree fern: a dark stem and a crown of hanging fronds
function fern(p, x, y, h, w) {
  const { R } = p; for (let j = 0; j < h; j++) { R('#3a2a28', x - 1, y - j, 3, 1); if (j % 3 === 0) R('#7a5a40', x - 1, y - j, 2, 1); }
  for (const [a, col] of [[-1, 0], [1, 0], [-0.86, 1], [0.84, 0], [-0.62, 2], [0.6, 1], [-0.34, 2], [0.32, 1], [0.05, 2]]) for (let t = 0; t < 1; t += 0.6 / w) { const X = x + a * w * t, Y = y - h - Math.sin(t * 2.5) * w * (0.5 - Math.abs(a) * 0.14) + t * t * w * 0.42, q = 4.6 * (1 - t * 0.75); R(BUSH[0], X, Y, 1, q + 1); R([BUSH[1], BUSH[2], BUSH[3]][col], X, Y, 1, q * 0.7); }
}
// a small house seen from the front corner: wall, roof, door, windows
function house(p, x, y, w, h, o) {
  const { R, P } = p, top = y - h, rh = o.rh || h * 0.7, over = 3; R(sh(o.wall, -0.7), x - w / 2, top, w, h); R(o.wall, x - w / 2, top, w * 0.68, h);
  if (o.logs) for (let j = 2; j < h; j += 3) R(sh(o.wall, -1), x - w / 2, top + j, w, 1); if (o.planks) for (let j = 3; j < w; j += 4) R(sh(o.wall, -0.5), x - w / 2 + j, top, 1, h);
  P(sh(o.roof, -0.8), [[x - w / 2 - over, top + 1], [x - w / 2 + 3, top - rh], [x + w / 2 - 3, top - rh], [x + w / 2 + over, top + 1]]); P(o.roof, [[x - w / 2 - over, top], [x - w / 2 + 3, top - rh], [x + w * 0.2, top - rh], [x + w * 0.1, top]]);
  if (o.snow) { P('#cfd9f2', [[x - w / 2 - over, top - 1], [x - w / 2 + 3, top - rh - 2], [x + w / 2 - 3, top - rh - 2], [x + w / 2 + over, top - 1]]); P('#fffaf4', [[x - w / 2 - over, top - 2], [x - w / 2 + 3, top - rh - 2], [x + w * 0.25, top - rh - 2], [x + w * 0.1, top - 3]]); }
  else for (let j = 2; j < rh; j += 3) R(sh(o.roof, 0.6), x - w / 2 + 2 + j * 0.2, top - j, w * 0.5, 1);
  R('#3a2430', x - 2, y - 8, 5, 8); R(o.door || '#8a3a30', x - 1, y - 7, 3, 7);
  for (const q of [-0.32, 0.32]) { R('#3a2430', x + w * q - 2, top + 3, 5, 5); R('#ffd97a', x + w * q - 1, top + 4, 3, 3); }
  if (o.chimney) { R('#5a3a40', x + w * 0.24, top - rh - 5, 5, 7); R('#9a5a50', x + w * 0.24, top - rh - 5, 3, 7); if (o.snow) R('#fffaf4', x + w * 0.24 - 1, top - rh - 6, 6, 2); }
}
// A carved Maori meeting house (wharenui): a wide gable, red carved boards that end like
// arms, a small figure at the peak, a deep porch, and patterned panels on the front.
function meeting(p, x, y, w) {
  const { R, P } = p, h = Math.round(w * 0.6), eave = y - h * 0.36, half = w / 2;
  P('#5c4630', [[x - half, eave], [x, y - h], [x + half + 12, eave - 4], [x + half + 12, y - 2], [x + half - 4, y], [x - half + 4, y]]);                        // the long thatched roof behind
  P('#8a6c44', [[x + 2, y - h], [x + 14, y - h - 2], [x + half + 14, eave - 4], [x + half, eave]]); for (let k = 0; k < 9; k++) seg(p, '#6c5236', x + 5 + k, y - h + 1 + k * 0.2, x + half + 2 + k, eave - 1);
  P('#2c1a20', [[x - half + 4, eave + 1], [x, y - h + 5], [x + half - 4, eave + 1], [x + half - 5, y], [x - half + 5, y]]);                                            // the porch, in shade
  R('#7a2420', x - half + 7, eave + 3, w - 14, y - eave - 3); for (let k = 0; k < w - 16; k += 6) { R('#f0e0b8', x - half + 8 + k, eave + 4, 2, y - eave - 5); R('#2c1a20', x - half + 11 + k, eave + 4, 2, y - eave - 5); for (let j = 0; j < y - eave - 6; j += 3) R('#c0402c', x - half + 8 + k + (j % 2), eave + 5 + j, 1, 1); }
  for (let k = 0; k < 5; k++) seg(p, k % 2 ? '#f0e0b8' : '#a83028', x, y - h + 7 + k * 2.4, x - half + 9 + k * 5, eave + 2); for (let k = 0; k < 5; k++) seg(p, k % 2 ? '#d8c49c' : '#8a2824', x, y - h + 7 + k * 2.4, x + half - 9 - k * 5, eave + 2);
  R('#1c1018', x - 9, y - 12, 7, 12); R('#c89a50', x - 10, y - 13, 9, 1); R('#1c1018', x + 4, y - 11, 9, 7); R('#ffc860', x + 5, y - 10, 7, 5); R('#c89a50', x + 3, y - 12, 11, 1);                                                    // door and window
  for (const d of [-1, 1]) { for (let q = 0; q < 4; q++) seg(p, ['#5a1618', '#c23c2c', '#b43428', '#e8785a'][q], x, y - h - 1 + q, x + d * (half + 4), eave + 1 + q, 1); for (let k = 4; k < half; k += 4) { const t = k / (half + 4); R('#f6e6c0', x + d * k, y - h + 1 + (eave + 2 - y + h) * t, 1, 1); R('#4a1014', x + d * (k + 2), y - h + 1.6 + (eave + 2 - y + h) * t, 1, 1); }
    R('#8a2420', x + d * (half - 3) - 2, eave + 2, 4, y - eave - 2); R('#c23c2c', x + d * (half - 3) - 2, eave + 2, 2, y - eave - 2); for (let j = 5; j < y - eave - 2; j += 5) R('#f6e6c0', x + d * (half - 3) - 1, eave + j, 2, 1); }
  R('#8a2420', x - 3, y - h - 8, 6, 9); R('#c23c2c', x - 3, y - h - 8, 4, 8); R('#f6e6c0', x - 2, y - h - 6, 1, 1); R('#f6e6c0', x + 1, y - h - 6, 1, 1); R('#4a1014', x - 1, y - h - 3, 3, 1);
}
const chimney = (p, x, y, w, h, col) => { const { R } = p; for (let j = 0; j < h; j++) { const q = w * (0.72 + 0.28 * j / h); R(sh(col, -0.9), x - q / 2, y - h + j, q, 1); R(col, x - q / 2, y - h + j, q * 0.55, 1); R(sh(col, 0.8), x - q / 2, y - h + j, 1, 1); } R('#f0dcc0', x - w * 0.42, y - h + 3, w * 0.84, 2); R('#3a2430', x - w * 0.42, y - h, w * 0.84, 2); };
function mill(p, x, y, h) { const { R } = p; seg(p, '#5a4a50', x - h * 0.17, y, x - 1, y - h); seg(p, '#8d8088', x + h * 0.17, y, x + 1, y - h); for (let j = 6; j < h - 3; j += 7) { const q = h * 0.17 * (1 - j / h); R('#8d8088', x - q, y - j, q * 2 + 1, 1); seg(p, '#6d6068', x - q, y - j, x + q * 0.8, y - j - 6); } }
// tiny sheep and cows for the far fields
const speck = (p, x, y, cow) => { p.R(cow ? '#6a3a2c' : '#fff8ea', x, y - 2, 3, 2); p.R(cow ? '#f4e4d0' : '#c8c4d0', x + 1, y - 1, 1, 1); p.R('#3a2830', x + 3, y - 2, 1, 1); };

// ---------- hills ----------
// A ridge across a land, highest in the middle and gone at the shore. up(u) gives 0..1.
function ridge(p, i, k, ramp, high, up, o = {}) {
  const H = TALL[k] + PAD, f = F(FOOT[k]), foot = TALL[k], tops = new Float32Array(TW), reach = (o.reach || 1) * (HALF - 9);
  for (let x = 0; x < TW; x++) { const u = (x - CX) / f, s = Math.min(1, Math.abs(u) / reach); tops[x] = foot + 2 - (high * Math.max(0, up(u)) + 3) * Math.pow(1 - Math.pow(s, o.square || 5), 0.8) + (s >= 1 ? 40 : 0); }
  const c = ramp.map(pack);
  plot(p, TW, H, (x, y) => {
    const t = tops[x]; if (y < t || y > foot + 1 + noise(x, k * 9, 6) * 3) return 0;
    const slope = tops[Math.min(TW - 1, x + 3)] - tops[Math.max(0, x - 3)], n = noise(x, y * 1.7, 11) - noise(x - 3, y * 1.7 + 2, 11);
    return pick(c, 2.6 - clamp(slope, -6, 6) * (o.steep || 0.32) + n * (o.rough || 6) - (y - t) * 0.012 + (y - t < 1.4 ? 1.3 : 0) + (hash(x, y) > 0.93 ? 0.8 : 0));
  });
  return u => tops[clamp(Math.round(CX + u * f), 0, TW - 1)];
}
// sharp mountains with snow on the sunny shoulders
function peaks(p, k, list, rock, snow, line) {
  const { P, R } = p, foot = TALL[k] + 2;
  for (const [x, h, w, seed] of list) {
    const r = rng(seed), X = CX + x, top = foot - h;
    for (let j = 0; j < h; j++) { const t = j / h, wob = Math.sin(j * 0.9 + seed) * 1.6 + Math.sin(j * 0.37 + seed * 2) * 2.4, l = w * t * (0.86 + 0.14 * Math.sin(j / 5 + seed)), rr = w * t * (0.95 + 0.1 * Math.sin(j / 4 + seed * 3)), mid = wob * t * 2.2;
      R(rock[0], X + mid, top + j, rr - mid, 1); R(rock[1], X - l, top + j, l + mid, 1); if (j % 5 < 2) R(rock[2], X - l * (0.35 + r() * 0.5), top + j, 2 + l * 0.18, 1);
      if (t < line + 0.1 * Math.sin(j * 1.7 + seed) + 0.05) { R(snow[0], X + mid, top + j, (rr - mid) * (0.7 + 0.3 * Math.sin(j * 1.3)), 1); R(snow[1], X - l, top + j, l + mid, 1); }
      else if (t < line + 0.3) { for (let g = 0; g < 3; g++) R(g ? snow[1] : snow[0], X - l * (0.2 + g * 0.3) + Math.sin(j / 3 + g) * 2, top + j, Math.max(0, 4 * (line + 0.32 - t) * 5), 1); } }
    void P;
  }
}

const wavy = (a, b, c = 0) => u => 0.55 + 0.28 * Math.sin(u / a + c) + 0.17 * Math.sin(u / b + c * 2);
const SNOWHILL = ['#7c8abc', '#97a6d0', '#b8c6e4', '#d6e0f2', '#f0f2fa', '#fffaf0'];

// What stands in each row, far to near. Q(u) turns a place on the land into a place in the picture.
const ROWS = [
  [ // ---- Canada: the Rockies, spruce and maple woods, a railway, log cabins
    p => { peaks(p, 0, [[-96, 40, 40, 3], [98, 44, 42, 5], [-50, 54, 44, 7], [46, 50, 40, 9], [0, 63, 48, 11], [-118, 26, 26, 2], [124, 24, 24, 4]], ['#4f5c94', '#7282b4', '#97a5cc'], ['#a9bbe2', '#fffaf2'], 0.5); },
    (p, Q) => { const t = ridge(p, 0, 1, ['#22464e', '#2c5a58', '#3c6e64', '#54867a', '#7aa294', '#b8ccc8'], 20, wavy(33, 14)); const r = rng(3); for (let u = -168; u < 168; u += 3.6) { const q = Q(u + r() * 2); spruce(p, q, t(u) + 4 + r() * 5, 8 + r() * 6, ['#1c4450', '#2c6060', '#44807a'], r() < 0.55); } },
    (p, Q) => { const t = ridge(p, 0, 2, SNOWHILL, 24, wavy(41, 19, 1.4)); const r = rng(8); for (let k = 0; k < 54; k++) { const u = -165 + k * 6.2, y = t(u) + 3 + r() * 16, z = r(); if (z < 0.24) leafy(p, Q(u), y, 13, 6.5, z < 0.15 ? MAPLE : GOLDY, k); else if (z < 0.8) spruce(p, Q(u), y, 12 + r() * 7); } },
    (p, Q) => { const { R } = p, r = rng(12), y = TALL[3]; for (const [a, b] of [[-172, -140], [-108, -62], [60, 92], [132, 172]]) for (let u = a; u < b; u += 9) spruce(p, Q(u), y - 2 + r() * 3, 18 + r() * 12);
      for (const [u, c] of [[-52, MAPLE], [-116, GOLDY], [104, MAPLE], [48, GOLDY]]) leafy(p, Q(u), y, 27, 13, c, u); for (let k = 0; k < 9; k++) { const q = Q(-34 + k * 9); R('#4a3034', q, y - 7, 2, 7); } R('#6a4a44', Q(-36), y - 6, 78, 1); },
    (p, Q) => { const y = TALL[4]; for (const [u, h] of [[-164, 40], [-150, 34], [-46, 38], [70, 36], [160, 42], [146, 34]]) spruce(p, Q(u), y - 1, h); leafy(p, Q(134), y, 40, 19, MAPLE, 3); leafy(p, Q(-60), y, 34, 15, GOLDY, 6); house(p, Q(-100), y, 40, 17, { wall: '#a8683c', roof: '#7a4a34', logs: 1, snow: 1, chimney: 1, rh: 13 }); house(p, Q(100), y, 34, 15, { wall: '#94583a', roof: '#6a4034', logs: 1, snow: 1, chimney: 1, rh: 12 }); },
    (p, Q) => { const { R, P } = p, y = TALL[5]; leafy(p, Q(-168), y, 62, 25, MAPLE, 11); spruce(p, Q(-140), y, 48); spruce(p, Q(166), y, 66); spruce(p, Q(142), y - 1, 44); leafy(p, Q(118), y, 30, 12, MAPLE, 14);
      for (let k = 0; k < 9; k++) { const q = Q(-116) + k * 5, h = 5 - (k > 4 ? 0 : 0); R('#6a4030', q, y - h, 4, 5); R('#e8b87a', q + 1, y - h + 1, 2, 3); if (k > 1 && k < 8) { R('#6a4030', q, y - 10, 4, 5); R('#e8b87a', q + 1, y - 9, 2, 3); } } P('#fffaf4', [[Q(-116) + 9, y - 10], [Q(-116) + 14, y - 13], [Q(-116) + 38, y - 13], [Q(-116) + 42, y - 10]]); },
    (p, Q) => { const { R } = p, y = TALL[6], r = rng(5); for (const u of [-150, -112, 96, 134]) { spruce(p, Q(u), y, 17 + r() * 5); } for (let u = -92; u < -44; u += 12) { R('#7a4a34', Q(u), y - 11, 3, 11); R('#fffaf4', Q(u) - 1, y - 12, 5, 2); } R('#a8683c', Q(-94), y - 8, 56, 2); R('#fffaf4', Q(-94), y - 9, 56, 1); R('#a8683c', Q(-94), y - 4, 56, 2); },
  ],
  [ // ---- United States: a city of towers and smoking factories beside the wide prairie
    p => { const { R, P } = p, foot = TALL[0] + 2; for (const [x, w, h] of [[-104, 58, 20], [-56, 44, 27], [-130, 30, 13]]) { P('#a07090', [[CX + x - w * 0.62, foot], [CX + x - w * 0.42, foot - h], [CX + x + w * 0.42, foot - h], [CX + x + w * 0.62, foot]]); P('#d09890', [[CX + x - w * 0.62, foot], [CX + x - w * 0.42, foot - h], [CX + x + w * 0.05, foot - h], [CX + x - w * 0.08, foot]]); for (let j = 3; j < h; j += 5) R('#b88490', CX + x - w * 0.5, foot - j, w * 0.95, 1); }
      const T = [[-22, 13, 26], [-8, 12, 38], [5, 14, 31], [19, 12, 52], [32, 15, 40], [47, 11, 60], [59, 14, 44], [74, 13, 34], [87, 16, 48], [104, 12, 30], [117, 13, 20]]; for (const [x, w, h] of T) { const X = CX + x; R('#6d6a98', X, foot - h, w, h); R('#b4a8bc', X, foot - h, w * 0.6, h); R('#dcccc8', X, foot - h, 1, h); R('#8a80a8', X - 1, foot - h, w + 2, 2); for (let j = 5; j < h - 2; j += 4) for (let q = 2; q < w - 2; q += 3) R((q * 7 + j * 3 + x) % 5 < 2 ? '#ffe49a' : '#7a78a4', X + q, foot - h + j, 1, 2); }
      P('#8a80a8', [[CX + 19, foot - 52], [CX + 25, foot - 60], [CX + 31, foot - 52]]); P('#5f8a88', [[CX + 47, foot - 60], [CX + 52.5, foot - 66], [CX + 58, foot - 60]]); },
    (p, Q) => { const t = ridge(p, 1, 1, ['#a88848', '#bc9850', '#d0ac5c', '#e2c270', '#eed488', '#f8e8ac'], 15, wavy(46, 21, 2)), r = rng(5); for (let u = -160; u < 160; u += 8) if (r() < 0.6) leafy(p, Q(u), t(u) + 3 + r() * 4, 8, 4.5, OAK, u); for (const u of [-122, -72]) { p.R('#f8f0e0', Q(u), t(u) - 3, 6, 5); p.R('#a83a30', Q(u) - 1, t(u) - 5, 8, 2); } },
    (p, Q) => { const { R, P } = p, y = TALL[2], t = ridge(p, 1, 2, RAMP[1], 13, wavy(52, 24, 0.4)); chimney(p, Q(66), y - 4, 7, 43, '#b0503c'); chimney(p, Q(88), y - 4, 7, 47, '#a84838'); chimney(p, Q(112), y - 4, 7, 40, '#b0503c');
      const x = Q(56), b = y - 1; R('#5e2c34', x, b - 19, 66, 19); R('#a84a3a', x, b - 19, 46, 19); for (let k = 0; k < 5; k++) { P('#4e3a48', [[x + k * 13, b - 18], [x + k * 13, b - 26], [x + 13 + k * 13, b - 18]]); P('#a8c4cc', [[x + 1 + k * 13, b - 19], [x + 1 + k * 13, b - 24], [x + 4 + k * 13, b - 19]]); } for (let k = 3; k < 62; k += 7) { R('#4a2430', x + k, b - 14, 4, 5); R('#ffd97a', x + k, b - 14, 3, 4); R('#4a2430', x + k, b - 6, 4, 5); R('#ffd97a', x + k, b - 6, 3, 3); }
      for (const u of [-150, -128, -96, -60, -34, 8, 34, 158]) leafy(p, Q(u), t(u) + 4, 13, 7, u % 4 ? OAK : GOLDY, u); },
    (p, Q) => { const { R, E, P } = p, y = TALL[3]; for (const u of [-164, -92, -8, 76, 160]) { R('#5a3a30', Q(u), y - 30, 2, 30); R('#5a3a30', Q(u) - 5, y - 28, 12, 1); R('#fff6e0', Q(u) - 5, y - 30, 1, 2); R('#fff6e0', Q(u) + 6, y - 30, 1, 2); } for (let u = -164; u < 160; u++) { const q = ((u + 164) % 84) / 84; R('#6a5058', Q(u), y - 28 + Math.sin(q * 3.14) * 4, 1, 1); }
      const x = Q(38); for (const d of [-8, 7]) seg(p, '#5a3a30', x + d, y, x + d * 0.8, y - 22, 2); seg(p, '#7a5a48', x - 7, y - 4, x + 7, y - 18); R('#7a3a30', x - 10, y - 38, 21, 17); R('#b85a44', x - 10, y - 38, 13, 17); R('#e08a64', x - 10, y - 38, 2, 17); R('#5a2a2c', x - 10, y - 33, 21, 1); R('#5a2a2c', x - 10, y - 26, 21, 1); P('#4e3a48', [[x - 12, y - 38], [x, y - 46], [x + 13, y - 38]]); void E; },
    (p, Q) => { const { R, P } = p, y = TALL[4], x = Q(-108); chimney(p, x + 27, y, 13, 44, '#c8c4cc'); P('#8a8a98', [[x + 20, y - 43], [x + 27, y - 51], [x + 34, y - 43]]); R('#7a2028', x - 20, y - 24, 40, 24); R('#c8382e', x - 20, y - 24, 29, 24); P('#8a2028', [[x - 22, y - 23], [x - 14, y - 36], [x, y - 42], [x + 14, y - 36], [x + 22, y - 23]]); P('#d8483a', [[x - 22, y - 23], [x - 14, y - 36], [x, y - 42], [x + 6, y - 23]]); seg(p, '#fff6e6', x - 22, y - 23, x - 14, y - 36, 2); seg(p, '#fff6e6', x - 14, y - 36, x, y - 42, 2); seg(p, '#fff6e6', x, y - 42, x + 14, y - 36, 2); seg(p, '#fff6e6', x + 14, y - 36, x + 22, y - 23, 2); R('#fff6e6', x - 9, y - 15, 18, 15); R('#8a2028', x - 7, y - 13, 14, 13); seg(p, '#fff6e6', x - 7, y - 13, x + 6, y - 1); seg(p, '#fff6e6', x + 6, y - 13, x - 7, y - 1); R('#3a2430', x - 3, y - 32, 6, 6); R('#ffd97a', x - 2, y - 31, 4, 4);
      house(p, Q(100), y, 38, 19, { wall: '#fff4e2', roof: '#6a5a74', planks: 1, chimney: 1, door: '#2f6a8a', rh: 13 }); leafy(p, Q(138), y, 38, 18, OAK, 5); leafy(p, Q(-54), y, 28, 13, OAK, 9); leafy(p, Q(-160), y, 32, 15, GOLDY, 4); },
    (p, Q) => { const { R, E } = p, y = TALL[5]; mill(p, Q(-150), y, 56); leafy(p, Q(160), y, 54, 24, OAK, 21); for (const [u, s] of [[-112, 1], [-92, 0.8], [116, 0.9]]) { const q = Q(u); E('#7a5426', q + 1, y - 8 * s, 11 * s, 9.5 * s); E('#deb250', q, y - 8.5 * s, 10 * s, 8.5 * s); E('#fbe59a', q - 3 * s, y - 11 * s, 5.5 * s, 4.5 * s); R('#7a5426', q - 10 * s, y - 1, 21 * s, 1); for (let k = 0; k < 9; k++) R(k % 2 ? '#a07430' : '#fbe59a', q - 8 * s + k * 1.9 * s, y - 4 - (k * 5) % 7, 1, 3); } },
    (p, Q) => { const { R } = p, y = TALL[6], r = rng(9); for (let u = -152; u < -44; u += 4) { const h = 11 + r() * 7, q = Q(u); R('#4f7a2c', q, y - h, 2, h); R('#8cb040', q - 1, y - h * 0.6, 2, 2); R('#8cb040', q + 2, y - h * 0.8, 2, 2); R('#ffd75e', q, y - h - 2, 2, 4); } for (let u = 52; u < 150; u += 16) { R('#b8a48c', Q(u), y - 11, 3, 11); R('#fff6e6', Q(u), y - 11, 2, 11); } R('#fff6e6', Q(50), y - 9, 98, 2); R('#fff6e6', Q(50), y - 4, 98, 2); },
  ],
  [ // ---- New Zealand: snowy alps and a volcano, steep green hills, ferns, a carved meeting house
    p => { peaks(p, 0, [[60, 42, 34, 23], [104, 34, 32, 21], [84, 48, 36, 25], [122, 24, 22, 27], [32, 30, 28, 29]], ['#4a7088', '#6f98a8', '#92b8bc'], ['#b0d0de', '#ffffff'], 0.42); const { R } = p, foot = TALL[0] + 2; for (let j = 0; j < 58; j++) { const t = j / 58, w = 4 + 74 * Math.pow(t, 1.5), X = CX - 62, y = foot - 58 + j; R('#456c7c', X, y, w, 1); R('#74a094', X - w, y, w + Math.sin(j / 4) * 2, 1); if (t < 0.42 + 0.06 * Math.sin(j * 2)) { R('#b0d0de', X, y, w, 1); R('#ffffff', X - w, y, w + 1, 1); } else if (t < 0.62) for (let k = 0; k < 5; k++) R('#ffffff', X - w * 0.9 + k * w * 0.42, y, 9 * (0.62 - t) * 4, 1); } },
    (p, Q) => { const { R } = p, t = ridge(p, 2, 1, ['#2f6c58', '#3c8060', '#549868', '#76b070', '#a0c880', '#cfe4a0'], 27, u => 0.35 + 0.65 * Math.abs(Math.sin(u / 26 + 0.4)), { steep: 0.4 }); const q = Q(30); for (let j = Math.round(t(30)) + 6; j < TALL[1] + 3; j++) { R('#e8fbff', q - 1 + Math.sin(j / 5), j, 4, 1); R('#a8dce8', q + 2 + Math.sin(j / 5), j, 1, 1); } },
    (p, Q) => { const t = ridge(p, 2, 2, RAMP[2], 32, u => 0.25 + 0.75 * Math.pow(Math.abs(Math.sin(u / 37 + 2)), 0.8), { steep: 0.36 }), r = rng(4); for (let k = 0; k < 34; k++) { const u = -158 + r() * 316, y = t(u) + 5 + r() * 14; if (y > TALL[2]) continue; if (r() < 0.6) speck(p, Q(u), y); else leafy(p, Q(u), y + 2, 9, 5, BUSH, k); } },
    (p, Q) => { const r = rng(31), t = ridge(p, 2, 3, RAMP[2], 17, u => 0.2 + 0.8 * Math.pow(Math.abs(Math.sin(u / 44 + 0.9)), 0.8), { steep: 0.34 }); for (const [a, b] of [[-172, -122], [-40, -14], [46, 96], [140, 170]]) for (let u = a; u < b; u += 8) { if (r() < 0.35) fern(p, Q(u), t(u) + 5, 11, 10); else leafy(p, Q(u), t(u) + 6, 15 + r() * 6, 8, BUSH, u); } },
    (p, Q) => { const { R } = p, y = TALL[4]; for (const [u, h] of [[-168, 17], [-150, 22], [-44, 16], [66, 18], [152, 22]]) fern(p, Q(u), y, h, 18); meeting(p, Q(-98), y, 74); house(p, Q(98), y, 28, 13, { wall: '#f4ead4', roof: '#a83c30', planks: 1, chimney: 1, rh: 10 }); for (let k = 0; k < 8; k++) { R('#6a4a34', Q(118) + k * 5, y - 7, 2, 7); } R('#8a6444', Q(118), y - 5, 38, 1); },
    (p, Q) => { const { R } = p, y = TALL[5]; fern(p, Q(-164), y, 32, 30); fern(p, Q(-138), y, 17, 20); leafy(p, Q(160), y, 60, 25, ['#12402c', '#24683a', '#48944a', '#e8483a'], 8); fern(p, Q(126), y, 20, 21); for (const u of [-122, 144]) for (let k = -4; k < 5; k++) seg(p, k % 2 ? '#3a8644' : '#7cb850', Q(u), y, Q(u) + k * 2.6, y - 14 + Math.abs(k), 2, 1); void R; },
    (p, Q) => { const y = TALL[6]; for (const u of [-146, -108, -62, 64, 104, 138]) { for (let k = -5; k < 6; k++) seg(p, k % 2 ? '#2a7040' : '#94c858', Q(u), y, Q(u) + k * 2.4, y - 15 + Math.abs(k) * 1.2, 2, 1); if (u % 4) for (const d of [-3, 4]) { seg(p, '#7a3a2c', Q(u), y - 4, Q(u) + d, y - 20); p.R('#e8683a', Q(u) + d - 1, y - 21, 3, 5); } } },
  ],
  [ // ---- Australia: a great red rock, gum trees, gold diggings, a sheep station
    p => { const { R, P } = p, foot = TALL[0] + 2; ridgeFar(p, foot); const prof = u => { const s = Math.abs(u + 8) / 88; return s > 1 ? 0 : 41 * Math.pow(1 - Math.pow(s, 4.5), 0.75) + 2 * Math.sin(u / 9) - (u > 40 ? 3 : 0); }; for (let u = -98; u < 84; u++) { const h = prof(u); if (h < 2) continue; const lit = Math.cos((u + 8) / 88 * 1.9 + 0.5); for (let j = 0; j < h; j += 1) { const g = Math.sin(u / 3.4 + Math.sin(j / 9) * 1.2), k = lit * 1.6 + g * 0.8 + (j > h - 3 ? 1 : 0); R(k > 1.7 ? '#ffb070' : k > 0.7 ? '#f0865a' : k > -0.4 ? '#cc5c4c' : '#9a4050', CX + u, foot - j, 1, 1); } } void P; },
    (p, Q) => { const t = ridge(p, 3, 1, ['#a85440', '#c0664a', '#d67e56', '#e89868', '#f4b480', '#fcd4a4'], 13, wavy(38, 17, 0.8)), r = rng(7); for (let k = 0; k < 50; k++) { const u = -165 + r() * 330; p.E('#6a7a50', Q(u), t(u) + 3 + r() * 8, 2.5 + r() * 2, 1.6); p.R('#a8a868', Q(u) - 1, t(u) + 2, 2, 1); } },
    (p, Q) => { const { R } = p, y = TALL[2], t = ridge(p, 3, 2, RAMP[3], 13, wavy(47, 20, 2.6)); for (const u of [-160, -136, -50, -24, 30, 156]) gum(p, Q(u), t(u) + 5, 21, 11, u); house(p, Q(-96), y - 1, 30, 9, { wall: '#f0dcb8', roof: '#c8c8d0', rh: 8, chimney: 1 }); for (let k = 0; k < 6; k++) R('#7a5a48', Q(-96) - 18 + k * 7, y - 9, 1, 9); mill(p, Q(-64), y, 27); for (let k = 0; k < 22; k++) speck(p, Q(66 + (k * 37) % 70), y - 2 - (k * 5) % 9); },
    (p, Q) => { const { R, P, E } = p, y = TALL[3]; for (const [u, s] of [[62, 11], [84, 15], [130, 12], [148, 8]]) { E('#a86a2c', Q(u) + 1, y, s + 1, s * 0.55); E('#f0c058', Q(u), y, s, s * 0.5); E('#ffe89a', Q(u) - s * 0.3, y - s * 0.2, s * 0.5, s * 0.2); }                                       // heaps of dug earth
      const x = Q(108); seg(p, '#5a3a30', x - 11, y, x - 1, y - 32, 2); seg(p, '#8a5a40', x + 11, y, x + 1, y - 32, 2); R('#5a3a30', x - 6, y - 14, 12, 2); R('#5a3a30', x - 3, y - 25, 7, 2); E('#4a3a48', x, y - 32, 4.5, 4.5); E('#c8a878', x, y - 32, 2.5, 2.5); R('#d8c8a8', x, y - 28, 1, 26); P('#4a3a48', [[x - 5, y - 6], [x + 5, y - 6], [x + 3, y], [x - 3, y]]);
      for (const [u, c] of [[42, '#f6ead0'], [68, '#e8d4ac'], [152, '#f6ead0']]) { const q = Q(u); P(sh(c, -0.8), [[q - 9, y], [q, y - 14], [q + 11, y]]); P(c, [[q - 9, y], [q, y - 14], [q + 3, y]]); P('#5a3a40', [[q - 4, y], [q - 1, y - 9], [q + 1, y]]); }
      for (const u of [-166, -118, -36]) gum(p, Q(u), y, 32, 15, u); },
    (p, Q) => { const { R, P } = p, y = TALL[4], x = Q(-104); R('#6a4a48', x - 33, y - 16, 66, 16); R('#b08468', x - 33, y - 16, 44, 16); for (let k = 0; k < 66; k += 4) R('#8a6458', x - 33 + k, y - 16, 1, 16); P('#7c7c90', [[x - 37, y - 15], [x - 26, y - 30], [x + 28, y - 30], [x + 37, y - 15]]); P('#c4c8d4', [[x - 37, y - 15], [x - 26, y - 30], [x + 12, y - 30], [x + 6, y - 15]]); for (let k = 0; k < 60; k += 5) seg(p, '#a0a4b4', x - 34 + k, y - 16, x - 25 + k * 0.9, y - 29); R('#3a2430', x - 9, y - 13, 16, 13); R('#fff6e6', x - 7, y - 7, 6, 7); R('#e0dce4', x, y - 6, 6, 6);                                   // the wool shed, bales in the door
      gum(p, Q(-162), y, 50, 23, 5); gum(p, Q(76), y, 40, 18, 9); gum(p, Q(156), y, 46, 21, 12); for (let k = 0; k < 9; k++) R('#7a5a48', Q(92) + k * 6, y - 9, 2, 9); R('#a07c60', Q(92), y - 7, 50, 1); R('#a07c60', Q(92), y - 3, 50, 1); },
    (p, Q) => { const { E, R } = p, y = TALL[5]; gum(p, Q(-156), y, 76, 34, 21); gum(p, Q(158), y, 70, 30, 33); for (const [u, s] of [[-118, 7], [122, 9]]) { E('#7a2c26', Q(u) + 1, y - s * 0.6, s * 1.5, s); E('#d8744a', Q(u), y - s * 0.7, s * 1.35, s * 0.8); E('#f4a870', Q(u) - s * 0.4, y - s, s * 0.6, s * 0.3); } void R; },
    (p, Q) => { const y = TALL[6]; for (const u of [-150, -122, -84, -52, 58, 92, 118, 148]) for (let k = -6; k < 7; k++) seg(p, k % 3 ? '#d8b868' : '#a07c3c', Q(u), y, Q(u) + k * 1.7, y - 12 + Math.abs(k), 1); for (const u of [-104, 76]) { p.E('#7a2c26', Q(u) + 1, y - 3, 10, 6); p.E('#c65c34', Q(u), y - 4, 9, 5); p.E('#f4a870', Q(u) - 3, y - 6, 4, 1.8); } },
  ],
];
function ridgeFar(p, foot) { for (let u = -132; u < 132; u++) { const h = 8 + 5 * Math.sin(u / 21) + 2 * Math.sin(u / 8), s = 1 - Math.pow(Math.abs(u) / 132, 4); p.R('#b8788c', CX + u, foot - h * s, 1, h * s); p.R('#d89c98', CX + u, foot - h * s, 1, 2); } }

export function rowTex(S, i, k) {
  return canvasTex(S, `air_r${i}_${k}`, TW, TALL[k] + PAD, (p, w, h) => {
    const f = F(FOOT[k]); ROWS[i][k](p, u => CX + u * f); if (k > 2) ink(p, w, h, k > 4 ? LINE : '#2c1e38');
    if (HAZY[k]) { p.c.globalCompositeOperation = 'source-atop'; p.A(HAZE[i], HAZY[k], 0, 0, w, h); p.c.globalCompositeOperation = 'source-over'; }
  });
}
export function landTex(S, i) { groundTex(S, i); for (let k = 0; k < 7; k++) rowTex(S, i, k); }

// ---------- people, beasts and machines ----------
const feather = (P, E, o) => { const h = '#1e1418'; E(h, 11.5, 7.5, 6, 4.6, false, 9); P(h, 6, 9, 1, 5); P(h, 17, 9, 1, 5); E(h, 11.5, 3, 2.4, 2); P('#fff8ea', 14, 0, 1, 4, true); P(h, 14, 0, 1, 1, true); };
const flat = c => (P, E) => { P(c, 8, 3, 8, 5); P(c, 3, 8, 18, 2); P('#4a3028', 8, 7, 8, 1, true); };
export const FOLK = [
  [{ skin: 'fair', tunic: '#d0302c', legs: '#28304c', hat: flat('#c89a5c'), sash: '#5a3a28', boots: '#5a3424' }, { skin: 'fair', robe: '#3f6a9c', hat: 'scarf', hatCol: '#f0e4d0', trim: '#fff6e6' }, { skin: 'tan', tunic: '#4a7a4a', legs: '#4a3a34', hat: 'fur', hair: '#4a2c1c' }],
  [{ skin: 'tan', tunic: '#3f6cb0', legs: '#3f5a94', hat: flat('#e8c878'), top: '#e8e0d0' }, { skin: 'fair', robe: '#b8485c', hair: '#8a4a24', collar: '#fff6e6', sash: '#fff6e6' }, { skin: 'dark', tunic: '#5a6a84', legs: '#3a4460', hat: 'cap', hatCol: '#3a4460', sash: '#c23a34' }],
  [{ skin: 'brown', robe: '#d8c08c', hat: feather, hair: '#1e1418', trim: '#8a2420', sash: '#8a2420', collar: '#2c1a20' }, { skin: 'brown', robe: '#6a4a34', hat: feather, hair: '#1e1418', trim: '#f0e0b8', sash: '#c23c2c', collar: '#f0e0b8' }, { skin: 'fair', tunic: '#7a6a52', legs: '#4a4458', hat: 'cap', hatCol: '#5a6a5a' }],
  [{ skin: 'dark', tunic: '#e8d4a8', legs: '#6a4a3c', hat: flat('#a87a4c'), sash: '#c23a34' }, { skin: 'fair', robe: '#f4ead8', hat: flat('#f0d48c'), hair: '#c8843c', sash: '#4a86b0' }, { skin: 'tan', tunic: '#c04a34', legs: '#4a5a84', hat: flat('#8a6444'), beard: '#6a3a24' }],
];
const folkTex = (S, i, k) => { if (!S.textures.exists(`air_p${i}_${k}`)) makePerson(S, `air_p${i}_${k}`, FOLK[i][k]); };
export function beastTex(S) {
  FOLK.forEach((l, i) => l.forEach((o, k) => folkTex(S, i, k)));
  for (const f of [0, 1]) {
    inked(S, 'air_sheep' + f, 21, 16, ({ R, E }) => { for (const [x, k] of [[5, 0], [8, 1], [13, 1], [15, 0]]) R('#4a3a40', x, 11, 2, f && k ? 3 : 4); E('#c4bccc', 10, 8, 7.5, 5); E('#fff8ec', 9.4, 7.2, 6.8, 4.2); for (let k = 0; k < 7; k++) R('#ffffff', 4 + k * 1.8, 4 + (k * 3) % 5, 2, 1); R('#5a4650', 15, f ? 6 : 5, 4, 5); R('#fff8ec', 14, f ? 5 : 4, 4, 2); R('#ffffff', 17, f ? 8 : 7, 1, 1); });
    inked(S, 'air_roo' + f, 30, 30, ({ R, E, P }) => { const l = f ? 0 : 2, c = '#c07a48', d = '#8a4c34', h = '#eab27c'; P(d, [[1, 26 - l * 2], [3, 24 - l * 2], [12, 18 + l], [13, 22 + l]]); E(d, 13, 17 + l, 6, 6.5); E(c, 13, 16 + l, 5.4, 6); P(c, [[13, 12 + l], [19, 5 + l], [23, 6 + l], [18, 18 + l]]); E(h, 17, 14 + l, 2.4, 4.5); E(c, 23, 5 + l, 3.8, 2.8); R(d, 26, 5 + l, 2, 2); R('#241018', 23, 4 + l, 1, 1); R(c, 19, 0 + l, 2, 5); R(d, 22, 0 + l, 2, 4); seg({ R }, d, 19, 13 + l, 22, 16 + l, 2); if (f) { seg({ R }, d, 13, 20, 8, 26, 3); R(d, 3, 26, 7, 2); } else { seg({ R }, d, 13, 23, 16, 26, 3); R(d, 14, 27, 8, 2); } });
    inked(S, 'air_moose' + f, 40, 34, ({ R, E, P }) => { const c = '#7a5038', d = '#54342c'; for (const [x, k] of [[8, 0], [12, 1], [23, 1], [27, 0]]) R(x % 8 ? c : d, x, 21, 3, f && k ? 11 : 12); E(d, 18, 17, 12, 7); E(c, 17, 16, 11, 6); E('#a4704c', 15, 13, 7, 2.4); E(d, 26, 13, 5, 6); P(c, [[24, 10], [29, 6], [38, 11], [38, 15], [28, 15]]); R('#241018', 31, 9, 1, 1); R(d, 28, 15, 2, 4); for (const s of [0, 5]) { P('#e8d0a0', [[27 + s, 7], [20 + s, 4], [19 + s, 0], [23 + s, 2], [25 + s, 0], [27 + s, 3]]); } });
    inked(S, 'air_cow' + f, 30, 21, ({ R, E }) => { for (const [x, k] of [[5, 0], [8, 1], [17, 1], [20, 0]]) R('#5a2c28', x, 13, 2, f && k ? 6 : 7); R('#a04a34', 4, 5, 19, 9); E('#fff0dc', 11, 8, 4, 3.4); R('#fff0dc', 18, 10, 4, 4); R('#6e2e2a', 4, 12, 19, 2); R('#a04a34', 21, 3, 6, 7); R('#fff0dc', 23, 6, 5, 4); R('#241018', 24, 5, 1, 1); R('#f0dcb8', 21, 1, 1, 2); R('#f0dcb8', 26, 1, 1, 2); R('#6e2e2a', 2, 6, 2, 7); });
    canvasTex(S, 'air_gull' + f, 13, 7, ({ R }) => { const y = f ? 0 : 4; R('#ffffff', 5, 3, 3, 2); seg({ R }, '#ffffff', 0, y, 5, 3); seg({ R }, '#e8eef6', 12, y, 7, 3); R('#5a6a8a', 0, y, 1, 1); R('#5a6a8a', 12, y, 1, 1); });
    inked(S, 'air_goose' + f, 34, 24, ({ R, E, P }) => { E('#c8ccdc', 14, 13, 9, 3.6); E('#ffffff', 14, 12.4, 7.5, 2.4); R('#fff6ea', 4, 13, 4, 3); seg({ R }, '#ffffff', 21, 12, 28, 8, 3); R('#ffffff', 27, 6, 5, 4); R('#241018', 29, 7, 1, 1); R('#e8983a', 31, 8, 2, 1); if (f) P('#ffffff', [[9, 12], [19, 12], [10, 1], [6, 2]]); else P('#aab4d0', [[9, 13], [19, 13], [11, 23], [7, 22]]); if (f) P('#3a3448', [[8, 5], [12, 5], [10, 1], [6, 2]]); else P('#3a3448', [[8, 19], [12, 19], [11, 23], [7, 22]]); });
  }
  // the steam engine and its cars, for two countries; smoke; a steamer; whale; ice
  inked(S, 'air_loco', 42, 25, ({ R, E, P }) => { R('#2c3448', 8, 9, 24, 8); R('#5a6a8a', 8, 9, 24, 2); R('#8a2a2c', 1, 4, 11, 14); R('#c8443a', 1, 4, 7, 14); R('#ffd97a', 3, 7, 5, 4); R('#3a2430', 0, 2, 13, 2); P('#2c3448', [[26, 9], [24, 2], [32, 2], [30, 9]]); R('#e8b84a', 18, 6, 4, 3); R('#e8b84a', 14, 9, 1, 8); R('#e8b84a', 23, 9, 1, 8); R('#ffe9a0', 32, 9, 3, 3); P('#c8443a', [[32, 17], [33, 13], [40, 22], [32, 22]]); for (const [x, q] of [[6, 4], [15, 4], [25, 3], [31, 2.4]]) { E('#1c1420', x, 23 - q, q, q); E('#c8443a', x, 23 - q, q - 1.4, q - 1.4); } R('#c8c8d4', 6, 18, 11, 1); });
  ['#c8803c', '#3f7a5a', '#8a3a3a'].forEach((c, i) => inked(S, 'air_car' + i, 32, 20, ({ R, E }) => { R(sh(c, -0.7), 1, 3, 29, 12); R(c, 1, 3, 29, 7); R('#4a3a48', 0, 1, 31, 3); if (i === 1) for (let k = 3; k < 28; k += 6) R('#ffe49a', k, 5, 4, 4); else { for (let k = 4; k < 30; k += 5) R(sh(c, -0.9), k, 4, 1, 11); R(sh(c, 0.7), 12, 5, 7, 9); } for (const x of [6, 25]) E('#1c1420', x, 16, 2.6, 2.6); }));
  inked(S, 'air_ship', 64, 34, ({ R, P }) => { P('#2c3448', [[1, 20], [62, 18], [56, 31], [7, 31]]); P('#a83a34', [[4, 27], [58, 27], [56, 31], [7, 31]]); R('#fff6e6', 3, 19, 56, 2); R('#f4e8d0', 14, 13, 34, 6); R('#c8b8a8', 36, 13, 12, 6); for (let k = 16; k < 46; k += 4) R('#4a6a8a', k, 15, 2, 2); for (const x of [22, 34]) { R('#c8443a', x, 3, 6, 10); R('#8a2a2c', x + 4, 3, 2, 10); R('#2c2030', x, 2, 6, 3); } R('#7a5a48', 9, 4, 1, 16); R('#7a5a48', 53, 4, 1, 15); });
  inked(S, 'air_whale', 40, 16, ({ E, R, P }) => { E('#2f5a7c', 18, 11, 16, 7); E('#4a80a0', 16, 9.6, 13, 4.6); R('#a8d4dc', 6, 6, 12, 1); P('#2f5a7c', [[32, 9], [39, 1], [36, 0], [30, 5]]); P('#2f5a7c', [[32, 9], [30, 1], [33, 0], [35, 6]]); R('#12202c', 6, 10, 1, 1); }, '#1c3c5c');
  canvasTex(S, 'air_spout', 15, 16, ({ R }) => { for (let k = 0; k < 14; k++) { R('#f0fdff', 7 - k * 0.2, 14 - k, 2, 1); } for (const d of [-1, 1]) for (let k = 0; k < 6; k++) R('#d8f4fa', 7 + d * k, 2 + k * k * 0.22 - (k ? 1 : 0), 2, 2); });
  [[46, 26], [30, 17]].forEach(([w, h], i) => canvasTex(S, 'air_ice' + i, w, h, ({ P, R }) => { P('#7ea8d4', [[1, h - 3], [w * 0.2, h * 0.35], [w * 0.42, 1], [w * 0.6, h * 0.4], [w * 0.78, h * 0.25], [w - 1, h - 3]]); P('#ffffff', [[1, h - 3], [w * 0.2, h * 0.35], [w * 0.42, 1], [w * 0.46, h * 0.5], [w * 0.36, h - 3]]); P('#d8ecfa', [[w * 0.62, h - 3], [w * 0.62, h * 0.42], [w * 0.78, h * 0.25], [w * 0.8, h - 3]]); R('#a8e0e8', 0, h - 3, w, 1); R('#f4fff6', 3, h - 2, w - 6, 1); }));
  canvasTex(S, 'air_wheel', 21, 21, ({ E, R }) => { for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; for (let q = 3; q < 10; q++) { R(k % 2 ? '#f4f0e8' : '#c8c0c8', 10 + Math.cos(a) * q - 0.5, 10 + Math.sin(a) * q - 0.5, 2, 2); } } E('#c23a34', 10.5, 10.5, 2, 2); });
}

// ---------- the plane, the sack and the letter ----------
export const PW = 88, PH = 62, SEAT = [37, 34];              // the size of the plane; where the pilot sits
export function planeTex(S) {
  const canvasC = ['#b08a5c', '#dcb980', '#f4deaa', '#fff4d2'], wood = ['#5a3028', '#96552f', '#c8824a', '#ecb478'], red = ['#7a1c28', '#c4342c', '#ee6048'];
  // the wing and struts on the far side, and the body behind the pilot
  inked(S, 'air_plane_a', PW, PH, ({ R, P, E }) => {
    P(canvasC[0], [[30, 9], [64, 9], [61, 13], [27, 13]]); for (const x of [32, 55]) R(wood[0], x, 12, 1, 26);
    P(red[1], [[3, 19], [12, 15], [17, 33], [6, 34]]); P(red[2], [[3, 19], [8, 17], [10, 33], [6, 34]]); P(canvasC[1], [[1, 30], [18, 29], [22, 35], [2, 36]]); P(canvasC[3], [[1, 30], [18, 29], [19, 31], [2, 32]]);            // the tail
    P(wood[1], [[12, 32], [30, 29], [60, 29], [69, 32], [69, 42], [58, 46], [32, 45], [12, 37]]); P(wood[2], [[12, 32], [30, 29], [60, 29], [69, 32], [69, 35], [30, 37], [12, 34]]); R(wood[0], 27, 29, 19, 6); E('#2c1a24', 37, 31, 9.5, 3);
  });
  // everything in front of the pilot
  for (let f = 0; f < 3; f++) inked(S, 'air_plane_b' + f, PW, PH, ({ R, P, E }) => {
    P(wood[1], [[12, 34], [28, 33], [47, 33], [60, 30], [69, 32], [69, 42], [58, 46], [32, 45], [12, 37]]); P(wood[2], [[13, 34], [28, 33], [47, 33], [60, 30], [68, 32], [68, 36], [30, 38], [13, 35]]); P(wood[3], [[28, 33], [47, 33], [60, 30], [66, 31], [48, 35], [28, 35]]);
    P(red[1], [[14, 36], [66, 38], [66, 40], [14, 37]]); R('#fff6e2', 22, 34, 9, 6); R('#c23a34', 23, 35, 7, 1); seg({ R }, '#8a6a9c', 22, 34, 26, 37); seg({ R }, '#8a6a9c', 30, 34, 26, 37);                   // a letter painted on the side
    E('#4a4a60', 69, 37, 4.5, 6.5); E('#8a90a8', 68, 35.5, 3, 4.5); R('#c8d0e0', 66, 33, 2, 3);
    for (const x of [29, 57]) { R(wood[0], x + 1, 9, 1, 34); R(wood[2], x, 9, 1, 34); } seg({ R }, '#e8e0f0', 57, 13, 47, 31);
    P(canvasC[0], [[25, 11], [63, 11], [62, 13], [24, 13]]); P(canvasC[2], [[29, 3], [67, 3], [63, 11], [24, 11]]); P(canvasC[3], [[29, 3], [67, 3], [65, 6], [27, 6]]); for (let x = 33; x < 64; x += 6) seg({ R }, canvasC[1], x, 4, x - 3, 10); P(red[1], [[62, 3], [67, 3], [63, 11], [58, 11]]); P(red[1], [[29, 3], [33, 3], [28, 11], [24, 11]]);
    P(canvasC[0], [[21, 50], [61, 50], [60, 52], [20, 52]]); P(canvasC[2], [[26, 42], [65, 42], [61, 50], [20, 50]]); P(canvasC[3], [[26, 42], [65, 42], [63, 45], [24, 45]]); for (let x = 30; x < 62; x += 6) seg({ R }, canvasC[1], x, 43, x - 3, 49); P(red[1], [[60, 42], [65, 42], [61, 50], [56, 50]]); P(red[1], [[26, 42], [30, 42], [25, 50], [20, 50]]);
    seg({ R }, wood[0], 48, 51, 45, 56, 2); seg({ R }, wood[0], 58, 51, 61, 56, 2); for (const x of [46, 62]) { E('#2c2030', x, 57, 4, 4); E('#c8c0c8', x, 57, 2, 2); }
    R('#3a2430', 73, 35, 3, 3); if (f === 0) { E('#e8d8c0', 77, 36, 1.5, 15, 0.9); R('#96552f', 76, 22, 2, 28); } else E(f === 1 ? '#fff6e0' : '#d8c8b0', 77, 36, 2.4, 14, f === 1 ? 0.75 : 0.9);
  });
  inked(S, 'air_scarf0', 17, 8, ({ R }) => { for (let k = 0; k < 15; k++) R(k % 5 < 3 ? '#fff6e2' : '#e85a48', 1 + k, 2.4 + Math.sin(k / 2.4) * 1.5, 1, 3); }); inked(S, 'air_scarf1', 17, 8, ({ R }) => { for (let k = 0; k < 15; k++) R(k % 5 < 3 ? '#fff6e2' : '#e85a48', 1 + k, 2.4 - Math.sin(k / 2.4) * 1.5, 1, 3); });
  inked(S, 'air_sack', 20, 19, ({ R, E, P }) => { E('#7a4c34', 10, 12, 7.6, 6); E('#c8925a', 9.4, 11.4, 6.8, 5.4); E('#ecc48a', 7.5, 9.6, 3.6, 2.6); P('#c8925a', [[7, 6], [5, 2], [14, 2], [12, 6]]); R('#c23a34', 6, 5, 8, 2); R('#fff6e2', 7, 10, 7, 5); seg({ R }, '#8a6a9c', 7, 10, 10, 12); seg({ R }, '#8a6a9c', 13, 10, 10, 12); });
  inked(S, 'air_chute', 38, 34, ({ R, P, E }) => { for (const x of [5, 12, 19, 26, 32]) seg({ R }, '#fff6e2', x, 15, 19, 33); for (let k = 0; k < 6; k++) { const a = -17 + k * 5.7; for (let y = 1; y < 17; y++) { const w = Math.sqrt(1 - Math.pow((17 - y) / 16.5, 2)); R([0, 2, 4].includes(k) ? (k < 3 ? '#ee6048' : '#c4342c') : k < 3 ? '#fffaf0' : '#dccfd8', 19 + a * w, y, 5.7 * w + 1, 1); } } for (let k = 0; k < 6; k++) E('#00000000', 5 + k * 5.7, 18, 2.6, 2); void P; });
  canvasTex(S, 'air_ring', 70, 22, ({ E, c, R }) => { const hole = () => { c.globalCompositeOperation = 'destination-out'; E('#ffffff', 35, 11, 29, 8); for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5; c.fillRect(35 + Math.cos(a) * 32 - 2, 11 + Math.sin(a) * 9.6 - 1.4, 4, 3); } c.globalCompositeOperation = 'source-over'; }; void R; E(LINE, 35, 11, 35, 11); hole(); for (let k = 0; k < 10; k++) for (let q = 0.17; q < 0.47; q += 0.03) { const w = k * Math.PI / 5 + q; R('#ffffff', 35 + Math.cos(w) * 32 - 1, 11 + Math.sin(w) * 9.4 - 0.5, 2, 1); } E('#ffffff', 35, 11, 3, 1.4); });
  canvasTex(S, 'air_wing_shade', 60, 12, ({ E }) => { E('#1a1438', 30, 6, 27, 2.6, 0.3); E('#1a1438', 33, 6, 11, 5.4, 0.3); });
  canvasTex(S, 'air_glow', 190, 90, ({ E }) => { for (let k = 10; k > 0; k--) E('#ffd060', 95, 45, k * 9.4, k * 4.4, 0.06); });
  canvasTex(S, 'air_splash', 30, 14, ({ E, R }) => { E('#f4fff6', 15, 11, 14, 2.6); E('#4a93b2', 15, 11, 11, 1.6); for (const [x, y] of [[4, 5], [9, 1], [15, 0], [21, 2], [26, 6]]) { R('#f4fff6', x, y, 2, 4); } });
}
export function paperTex(S) {
  // the letter at the top: an envelope with striped edges and a place for a stamp
  canvasTex(S, 'air_letter', 306, 44, ({ R, A, E }) => { A('#120a18', 0.35, 2, 3, 304, 41); R(LINE, 0, 0, 306, 42); R('#fff6e0', 1, 1, 304, 40); for (let x = -4; x < 306; x += 12) for (let j = 0; j < 3; j++) { R('#d0403a', clamp(x - j, 1, 304), 1 + j, Math.min(5, 304 - x), 1); R('#3f6cb0', clamp(x + 6 - j, 1, 304), 1 + j, Math.min(4, 300 - x), 1); R('#d0403a', clamp(x - j, 1, 304), 38 + j, Math.min(5, 304 - x), 1); R('#3f6cb0', clamp(x + 6 - j, 1, 304), 38 + j, Math.min(4, 300 - x), 1); }
    A('#c8ac78', 0.35, 4, 21, 262, 1); for (let k = 0; k < 24; k += 4) { R('#c8ac78', 276 + k, 7, 2, 1); R('#c8ac78', 276 + k, 34, 2, 1); } for (let k = 0; k < 28; k += 4) { R('#c8ac78', 275, 7 + k, 1, 2); R('#c8ac78', 299, 7 + k, 1, 2); } void E; });
  canvasTex(S, 'air_note', 306, 34, ({ R, A }) => { A('#120a18', 0.35, 2, 3, 304, 31); R(LINE, 0, 0, 306, 32); R('#fff8e8', 1, 1, 304, 30); });
  for (const [w, tone] of [[110, 0], [110, 1]]) canvasTex(S, 'air_sign' + tone, w, 30, ({ R, E }) => { const c = tone ? ['#a8681c', '#ffc93e', '#fff0a0'] : ['#6a4030', '#e8c890', '#fff0cc']; for (const x of [20, w - 25]) { R(LINE, x - 1, 16, 6, 13); R('#6a4030', x, 16, 4, 12); R('#a87048', x, 16, 2, 12); } void E; R(LINE, 0, 0, w, 21); R(c[0], 1, 1, w - 2, 19); R(c[1], 2, 2, w - 4, 16); R(c[2], 2, 2, w - 4, 2); for (const x of [4, w - 6]) R(c[0], x, 9, 2, 2); });
  // stamps: one picture for each land, and a paper that gets finer with a streak
  const pic = [({ P, R }) => { P('#d0302c', [[11, 5], [13, 9], [17, 8], [15, 12], [18, 14], [13, 16], [11, 18], [9, 16], [4, 14], [7, 12], [5, 8], [9, 9]]); R('#d0302c', 11, 17, 1, 4); }, ({ P }) => P('#2f5a9c', [[11, 5], [13, 10.5], [18.5, 10.5], [14, 14], [16, 20], [11, 16.5], [6, 20], [8, 14], [3.5, 10.5], [9, 10.5]]), ({ R }) => { for (let k = 0; k < 15; k++) { R('#1f6a40', 7 + k * 0.5, 20 - k, 1, 1); const w = 5 * Math.sin((k + 2) / 17 * 3.1); if (k % 2) { R('#1f6a40', 7 + k * 0.5 - w, 20 - k - 1, w * 2, 1); } } }, ({ R, E, P }) => { const c = '#b04a28'; E(c, 10, 14, 3.4, 4); P(c, [[4, 20], [9, 14], [10, 17], [5, 21]]); P(c, [[10, 11], [14, 7], [16, 8], [13, 14]]); E(c, 16, 7, 2.2, 1.6); R(c, 14, 4, 1, 3); R(c, 10, 18, 5, 2); }];
  for (let i = 0; i < 4; i++) for (let t = 0; t < 3; t++) {
    canvasTex(S, `air_stamp${i}_${t}`, 24, 28, p => { const { R } = p, b = ['#fff6e2', '#e4ecf8', '#ffd75e'][t], g = [['#f6d8c8', '#d0dcf0', '#cfe8c8', '#f6dcb0'][i], '#ffffff', '#fff4b8'][t]; R(LINE, 0, 0, 24, 28); for (let k = 1; k < 23; k += 3) { R(b, k, 0, 2, 28); } for (let k = 1; k < 27; k += 3) R(b, 0, k, 24, 2); R(b, 1, 1, 22, 26); R(['#c8a888', '#8a9cc0', '#c88a2c'][t], 2, 2, 20, 24); R(g, 3, 3, 18, 22); p.c.translate(0.5, 1); pic[i](p); p.c.translate(-0.5, -1); });
    canvasTex(S, `air_mini${i}_${t}`, 12, 14, ({ R, c }) => { R(LINE, 0, 0, 12, 14); R(['#fff6e2', '#e4ecf8', '#ffd75e'][t], 1, 1, 10, 12); c.imageSmoothingEnabled = false; R(['#d0302c', '#2f5a9c', '#1f6a40', '#b04a28'][i], 3, 4, 6, 5); R(['#ff8a70', '#8ab4f0', '#8ad070', '#f4a860'][i], 3, 4, 3, 2); if (t) R('#ffffff', 2, 2, 2, 1); });
  }
  canvasTex(S, 'air_return', 54, 26, ({ R }) => { R('#c02a2a', 0, 0, 54, 26); R('#fff6e0', 2, 2, 50, 22); });
}

// All of it in small bites, so painting can be spread out behind the title card.
export const BITES = [cloudTex, planeTex, paperTex, ...[0, 1, 2, 3].flatMap(i => [0, 1, 2].map(k => S => folkTex(S, i, k))), beastTex, ...[0, 1, 2, 3].flatMap(i => [S => groundTex(S, i), ...[0, 1, 2, 3, 4, 5, 6].map(k => S => rowTex(S, i, k))]), S => skyTex(S, 1), S => skyTex(S, 2), S => titleArt(S)];
export const paintAll = S => { skyTex(S, 0); BITES.forEach(f => f(S)); };

// The picture behind the first page: only the sky at first, and the lands once they are painted.
export const titleTex = S => { skyTex(S, 0); return canvasTex(S, 'air_title', 480, 270, p => p.c.drawImage(S.textures.get('air_sky0').getSourceImage(), 0, 0)); };
function titleArt(S) {
  titleTex(S); const t = S.textures.get('air_title'); if (t.done) return; t.done = true; view(S, t.getContext(), 1200 + 250); t.refresh();
}
// everything that stands still, seen from cam, drawn into a picture
function view(S, c, cam) {
  const src = k => S.textures.get(k).getSourceImage();
  for (const i of [0, 1, 2, 3]) { const d = ((i * PITCH - cam + LOOP * 1.5) % LOOP) - LOOP / 2; for (let y = 0; y < GH; y++) { const f = F(HY + y), h = PITCH / 2 * f; c.drawImage(src('air_g' + i), CX - h, y, h * 2, 1, Math.round(240 + d * f - h), HY + y, Math.ceil(h * 2) + 1, 1); } }
  for (let k = 0; k < 7; k++) for (const i of [0, 1, 2, 3]) { const d = ((i * PITCH - cam + LOOP * 1.5) % LOOP) - LOOP / 2; c.drawImage(src(`air_r${i}_${k}`), Math.round(240 + d * F(FOOT[k]) - CX), FOOT[k] - TALL[k]); }
}

// A small picture of a land for the story pages: the same place the player will fly over.
export function cardTex(S, i) {
  return canvasTex(S, 'air_card' + i, 120, 96, p => {
    landTex(S, i); beastTex(S); skyTex(S, 0); const { c, R } = p, src = k => S.textures.get(k).getSourceImage(), at = [-98, 88, -98, 108][i], who = [[0, 'air_moose0'], [0, 'air_cow0'], [1, 'air_sheep0'], [0, 'air_roo0']][i];
    R(LINE, 0, 0, 120, 96); c.save(); c.beginPath(); c.rect(2, 2, 116, 92); c.clip(); const Y = -128 + 2, X = y => 60 - CX - at * F(y); c.drawImage(src('air_sky0'), -60, -44 + 0);
    for (let y = 0; y < GH; y++) c.drawImage(src('air_g' + i), 0, y, TW, 1, Math.round(X(HY + y)), HY + y + Y + 6, TW, 1);
    for (let k = 0; k < 6; k++) c.drawImage(src(`air_r${i}_${k}`), Math.round(X(FOOT[k])), FOOT[k] - TALL[k] + Y + 6);
    c.drawImage(src(`air_p${i}_${who[0]}`), 44, 58); const b = src(who[1]); c.drawImage(b, 78, 90 - b.height); c.restore(); R('#fff6e0', 2, 2, 116, 1); R('#fff6e0', 2, 93, 116, 1); R('#fff6e0', 2, 2, 1, 92); R('#fff6e0', 117, 2, 1, 92);
  });
}

// The ground is sent to the graphics card in thin rows, each moved by its own depth, all in one go.
export class Rows extends Phaser.GameObjects.Image {
  constructor(S) { super(S, 0, 0, 'pt_px'); this.cam = 0; this.tex = [0, 1, 2, 3].map(i => S.textures.get('air_g' + i)); }
  // calls each(land, from x, y, height, width, x on the screen) for every piece that shows
  pieces(each) {
    for (let y = 0; y < GH; y += 2) {
      const f = F(HY + y + 1), half = PITCH / 2 * f;
      for (let i = 0; i < 4; i++) { let d = (i * PITCH - this.cam) % LOOP; if (d > LOOP / 2) d -= LOOP; else if (d < -LOOP / 2) d += LOOP; const x = 240 + d * f; if (x + half < 0 || x - half > 480) continue; each(i, CX - half, y, 2, half * 2, x - half); }
    }
  }
  renderWebGL(renderer, me, camera, parent) {
    camera.addToRenderList(me); const p = me.pipeline, m = Phaser.GameObjects.GetCalcMatrix(me, camera, parent).calc; p.manager.set(p, me);
    me.pieces((i, u, y, h, w, x) => { const t = me.tex[i].source[0].glTexture, a = m.getX(x, 0), b = m.getX(x + w, 0), y0 = m.getY(0, HY + y), y1 = m.getY(0, HY + y + h); p.batchQuad(me, a, y0, a, y1, b, y1, b, y0, u / TW, y / GH, (u + w) / TW, (y + h) / GH, 0xffffffff, 0xffffffff, 0xffffffff, 0xffffffff, 0, t, p.setTexture2D(t)); });
  }
  renderCanvas(renderer, me, camera, parent) {
    const c = renderer.currentContext, m = Phaser.GameObjects.GetCalcMatrix(me, camera, parent).calc; c.save(); m.setToContext(c); me.pieces((i, u, y, h, w, x) => c.drawImage(me.tex[i].getSourceImage(), u, y, w, h, x, HY + y, w, h)); c.restore();
  }
}

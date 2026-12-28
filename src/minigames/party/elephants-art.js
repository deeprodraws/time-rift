// The palace court of the Elephant Cup (chapter 18): the place, the elephants, the balls.
//
// The court is a wide six-sided yard seen at a tilt. WALL(x) is where the walls around it
// meet the floor; elephants.js uses the same numbers, so what looks like a wall is one.
// The elephants are not drawn eight times by hand: they are built from round shapes in
// three dimensions and turned, so that the light always falls on them from the left.
import { canvasTex, sh, mixc, rgb, rng, LINE } from '../../fight/paint.js';
import { makePerson } from '../../core/people.js';

export const TOP = 106, X0 = 118, X1 = 362, SLOPE = 0.8, SIDE = [18, 462], LOW = 234;
export const WALL = x => TOP + SLOPE * Math.max(0, X0 - x, x - X1);
export const POOL = { x: 240, y: 188, rx: 31, ry: 17 };
const STEP0 = 121, STEP1 = 134;                                         // the stairs between the upper and the lower court
const N = Math.hypot(SLOPE, 1);
// the four gates: where, which way in, half their width, and where their board hangs
export const GATES = [
  { x: 60, y: WALL(60), n: [SLOPE / N, 1 / N], half: 29, board: [51, 94] }, { x: 152, y: TOP, n: [0, 1], half: 26, board: [152, 59] },
  { x: 328, y: TOP, n: [0, 1], half: 26, board: [328, 59] }, { x: 420, y: WALL(420), n: [-SLOPE / N, 1 / N], half: 29, board: [429, 94] },
];
export const TEAM = ['#d83a48', '#3fa45c', '#4a7be0', '#f2b32c'];

const hash = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const noise = (x, y, s) => { x /= s; y /= s; const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v; };
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), mod = (a, b) => ((a % b) + b) % b;
const pack = h => { const [r, g, b] = rgb(h); return (255 << 24 | b << 16 | g << 8 | r) >>> 0; };      // a color as one number, for fast pixel painting

// ---------- the palace ----------
const ROSE = ['#5c3560', '#8a4c6c', '#b86a74', '#dc8f80', '#f0b394', '#fbd3ac'], CREAM = ['#8a6680', '#b8949a', '#dcbfae', '#f3dfc0', '#fff4dc'];
// How high a pointed, scalloped arch is, a (0 to 1) of the way from its middle to its foot.
const archH = (a, h) => (a >= 1 ? 0 : h * 0.46 + h * 0.54 * Math.pow(1 - Math.pow(a, 1.45), 0.75) - 1.7 * Math.abs(Math.sin(a * Math.PI * 2.5)));

// An onion dome, lit from the left, with a gold point.
function dome(p, cx, base, r, h, C) {
  for (let j = 0; j < h; j++) {
    const t = j / h, u0 = Math.max(0, (t - 0.3) / 0.7), w = t < 0.3 ? r * (0.84 + 0.2 * Math.sin(t / 0.3 * Math.PI / 2)) : r * 1.04 * (u0 < 0.8 ? Math.sqrt(1 - Math.pow(u0 / 0.92, 2.1)) : 0.5 * Math.pow((1 - u0) / 0.2, 1.5) + 0.02);      // a belly, a round shoulder, a drawn-out tip
    p.R(LINE, cx - w - 1, base - j - 1, w * 2 + 2, 1);
    for (let x = Math.round(cx - w); x < cx + w; x++) { const u = (x + 0.5 - cx) / Math.max(1, w), rib = Math.abs(mod(Math.asin(clamp(u, -1, 1)) * 3.4, 1) - 0.5) < 0.1 ? 0.8 : 0; p.R(C[clamp(Math.round((C.length - 1) * (0.68 - u * 0.52 - rib * 0.14 + t * 0.12)), 0, C.length - 1)], x, base - j - 1, 1, 1); }
  }
  p.R(LINE, cx - r - 2, base - 1, r * 2 + 4, 4); p.R('#f6c85a', cx - r - 1, base, r * 2 + 2, 1); p.R('#a8702e', cx - r - 1, base + 1, r * 2 + 2, 1);
  p.R(LINE, cx - 2, base - h - 8, 4, 9); p.R('#ffd96a', cx - 1, base - h - 8, 2, 8); p.R('#ffd96a', cx - 2, base - h - 4, 4, 2); p.R('#fff6c0', cx - 1, base - h - 7, 1, 5);
}
// A little open pavilion on the roof.
function chhatri(p, cx, base, w) {
  p.R(LINE, cx - w, base - 15, w * 2, 16); p.R('#6a3a62', cx - w + 1, base - 14, w * 2 - 2, 14); for (const x of [-w + 1, -1, w - 3]) { p.R('#fbd3ac', cx + x, base - 14, 1, 14); p.R('#b86a74', cx + x + 1, base - 14, 1, 14); }
  p.R(LINE, cx - w - 3, base - 17, w * 2 + 6, 4); p.R('#fff0cc', cx - w - 2, base - 16, w * 2 + 4, 1); p.R('#dc8f80', cx - w - 2, base - 15, w * 2 + 4, 1); dome(p, cx, base - 17, w, w * 1.15, CREAM);
}
// One stretch of wall, painted column by column so that it can also run slanting.
function wall(p, x0, x1, high, lit, gates) {
  const c = lit ? ROSE.slice(1) : ROSE;
  for (let x = x0; x < x1; x++) {
    const base = Math.round(WALL(x)), top = base - high, i = mod(x - 240, 22) - 11, at = (col, a, b) => p.R(col, x, base - b, 1, b - a);
    at(c[3], 0, high); at(c[1], 0, 2); at(c[2], 2, 7); at(c[4], 7, 8);
    if (hash(x >> 3, 5) > 0.5) at(c[4], 9, 20); if (hash(x >> 2, 9) > 0.7) at(c[2], 14, 24);
    // the eave: a bright edge and its shade, then leaf-shaped battlements
    at(c[1], high - 13, high - 10); at(CREAM[4], high - 10, high - 8); at(CREAM[2], high - 8, high - 6); at(c[4], high - 6, high);
    const m = Math.abs(mod(x, 7) - 3); p.R(LINE, x, top - (5 - m) - 1, 1, 1); p.R(lit ? '#fff0cc' : '#f0b394', x, top - (5 - m), 1, 5 - m);
    // a row of small lattice windows
    const a = Math.abs(i + 0.5) / 6; if (a < 1.25 && high > 40) { const hh = Math.round(archH(Math.min(1, a / 1.25), 17)) + 9; if (a >= 1) at(CREAM[3], 9, Math.max(10, hh)); else { at(CREAM[3], 9, hh + 1); const h2 = Math.round(archH(a, 14)) + 10; at('#4a2850', 10, h2); for (let k = 11; k < h2; k += 2) if ((k + x) % 4 < 2) p.R(lit ? '#ffcf8a' : '#c98a90', x, base - k, 1, 1); } }
    for (const g of gates) {
      const d = Math.abs(x + 0.5 - g[0]), hw = g[1], h = g[2];
      if (d < hw + 5) { const f = Math.round(archH(d / (hw + 5), h + 7)); at(c[2], 0, high - 13); at(c[4], 0, Math.max(f + 1, 5)); at(CREAM[4], 0, f); at(CREAM[2], 0, Math.max(0, f - 2)); }
      if (d < hw) {                                                    // through the gate: evening light on a garden
        const f = Math.round(archH(d / hw, h)); at('#5a2c54', 0, f); at('#7a3a5c', 0, f - 3);
        const g1 = Math.round(h * 0.42 + 3 * noise(x, 3, 5)); at('#ffcf86', Math.min(g1, f - 4), f - 4); at('#5c7a4a', 0, Math.min(g1, f - 4)); at('#8aa85a', 5, Math.min(g1 - 2, f - 4)); at('#ffe2a4', 0, 5);
      }
    }
  }
}

function sky(p, W) {
  const C = ['#7a5a9c', '#a86c9e', '#d98494', '#f6a883', '#ffcb86', '#ffe7ac'];
  for (let y = 0; y < 150; y++) { const q = clamp(y / 104 * 5, 0, 4.99), i = Math.floor(q); p.R(mixc(C[i], C[i + 1], Math.round((q - i) * 4) / 4), 0, y, W, 1); }
  p.E('#fff3c8', 14, 66, 30, 27, 0.2); p.E('#fff3c8', 14, 66, 20, 18, 0.3); p.E('#fffbe0', 14, 66, 11, 11);
  for (const [x, y, w] of [[30, 26, 40], [84, 38, 30], [448, 30, 46], [402, 44, 30]]) { p.E('#f8b8a0', x, y, w / 2, 2.6, 0.8); p.E('#ffe2bc', x - 3, y - 1, w / 2.6, 1.5, 0.9); }
  for (let x = 0; x < W; x++) { const y = 84 + 6 * Math.sin(x / 31) + 3 * Math.sin(x / 11); p.R('#b87a98', x, y, 1, 60); const z = 98 + 4 * Math.sin(x / 19 + 2); p.R('#7c5a80', x, z, 1, 60); }
  // palms
  for (const [x, y, s] of [[8, 124, 1], [104, 96, 0.8], [374, 96, 0.8], [472, 122, 1], [452, 108, 0.7]]) { for (let j = 0; j < 34 * s; j++) p.R('#4a3056', x + Math.sin(j / 14) * 2, y - j, 2, 1); for (let a = 0; a < 8; a++) { const q = a / 8 * 6.28; for (let k = 0; k < 13 * s; k++) p.R(a % 2 ? '#3f5a4c' : '#5f7a50', x + Math.cos(q) * k, y - 34 * s + Math.sin(q) * k * 0.55 + k * k * 0.045, 2, 2); } }
}

// Where the low sun of the left reaches the floor: 0 shade of the wall, 1 light, 2 the bright beam through a gate.
function sunAt(x, y) {
  const wx = (y - 0.3 * x - TOP - SLOPE * X0) / (-SLOPE - 0.3);         // where the ray, going back, meets the left wall
  if (wx > X0) { const d = x - X0 - 8; return y < TOP + 12 && d > 0 ? 0 : 1; }
  if (wx < SIDE[0]) return x - SIDE[0] < 34 ? 0 : 1;
  const d = x - wx; if (Math.abs(wx - 60) < 19 && d < 150) return 2;
  return d < 62 + (mod(y, 6) < 3 ? 4 : 0) ? 0 : 1;
}

function floor(p, W, H) {
  const im = p.c.getImageData(0, 0, W, H), d = new Uint32Array(im.data.buffer), memo = new Map();
  const MARBLE = ['#c89a94', '#dcb2a0', '#ecc9ae', '#f6dcbc'], INLAY = ['#b0505c', '#c86a5e', '#2f8a8c', '#e8a040'];
  const col = (hex, s) => { const k = hex + s; let v = memo.get(k); if (v === undefined) memo.set(k, v = pack(s === 0 ? mixc(hex, '#4a2a6a', 0.47) : s === 2 ? mixc(hex, '#fff0a8', 0.42) : hex)); return v; };
  for (let y = TOP; y < 238; y++) for (let x = SIDE[0]; x < SIDE[1]; x++) {
    const edge = y - WALL(x); if (edge < 0) continue;
    const low = LOW + 2 - Math.max(0, 40 - x, x - 440) * 0.9; if (y > low) continue;
    const u = x - 240, v = (y - POOL.y) / 0.6, r = Math.hypot(u, v), n = noise(x, y * 1.6, 14) * 0.6 + noise(x, y, 3) * 0.4;
    let h;
    if (y >= STEP0 && y < STEP1) {                                      // four marble steps, right across the court
      const k = mod(y - STEP0, 3.25); h = k < 1 ? '#fff4dc' : k < 2 ? '#f0cfae' : '#a8707c'; if (h !== '#a8707c' && mod(x, 24) < 1) h = '#c89a94';
    } else {
      const big = 34, cu = mod(u + 17, big) - 17, cv = mod(v + 17, big) - 17, au = Math.abs(cu), av = Math.abs(cv), chk = (Math.floor((u + 17) / big) + Math.floor((v + 17) / big)) & 1;
      h = MARBLE[clamp(Math.floor(n * 3.4 + (chk ? 0.5 : -0.1) + (y < STEP0 ? 0.6 : 0)), 0, 3)];
      const star = Math.min(Math.max(au, av), (au + av) * 0.72);
      if (star < 3) h = INLAY[3]; else if (star < 7) h = chk ? INLAY[1] : INLAY[2]; else if (star < 8.4) h = '#fff0d0';
      else if (au > 16.2 || av > 16.4) h = '#c08a86'; else if (Math.abs(au + av - 24) < 0.9) h = '#d09a86';
      // rings of petals around the pool
      if (r < 80 && y >= STEP1) { const pet = Math.abs(Math.sin(Math.atan2(v, u) * 10)); h = r > 77 || (r > 56 && r < 58) ? INLAY[0] : r > 58 ? (r - 58 < pet * 17 ? (r - 58 < pet * 17 - 4 ? '#e08a72' : '#fff0d0') : MARBLE[2]) : MARBLE[3]; }
      const rim = Math.min(edge, low - y, x - SIDE[0], SIDE[1] - x); if (rim < 9) h = rim < 1.5 || rim > 7.5 ? '#fff0d0' : (mod(x, 9) + Math.abs(rim - 4.5) * 2 < 6 ? INLAY[3] : INLAY[0]);
    }
    let s = sunAt(x, y); if (s === 2 && mod(x * 0.4 + y, 13) < 1.6) s = 1; if (x > 410 && s === 1 && n > 0.6) s = 1;
    d[y * W + x] = col(h, s);
  }
  p.c.putImageData(im, 0, 0);
}

export function landTex(S) {
  return canvasTex(S, 'el_land', 480, 270, (p, W, H) => {
    const { R, A, E, P } = p, r = rng(23);
    sky(p, W);
    // towers behind the walls
    R('#8a4c6c', 26, 82, 64, 50); R('#b86a74', 28, 82, 30, 50); dome(p, 58, 82, 27, 38, ROSE.slice(1)); chhatri(p, 22, 92, 8); chhatri(p, 96, 84, 8);
    R('#a85c70', 392, 82, 64, 50); R('#dc8f80', 392, 82, 34, 50); dome(p, 422, 82, 27, 38, ROSE.slice(1)); chhatri(p, 384, 84, 8); chhatri(p, 458, 92, 8);
    // the terraces at both sides, where people watch; then the walls
    for (const [a, b] of [[0, 19], [461, 480]]) { R('#9a5a70', a, 142, b - a, 128); for (let y = 142; y < 240; y++) for (let x = a; x < b; x++) if ((x * 2 + y) % 14 < 2 || (x * 2 - y + 800) % 14 < 2) R('#c87a72', x, y); }
    wall(p, 118, 362, 62, false, [[152, 26, 32], [328, 26, 32]]); wall(p, 18, 118, 44, false, [[60, 23, 33]]); wall(p, 362, 462, 44, true, [[420, 23, 33]]);
    floor(p, W, H);
    // the foot of each wall, and pillars where the walls meet
    for (let x = 18; x < 462; x++) A('#2a1548', 0.28, x, WALL(x), 1, 3);
    for (const [x, h] of [[118, 58], [362, 58], [18, 46], [462, 46]]) { const y = WALL(x); R(LINE, x - 5, y - h, 11, h + 3); R('#dc8f80', x - 4, y - h, 9, h + 2); R('#fbd3ac', x - 4, y - h, 3, h + 2); R('#a85c70', x + 3, y - h, 2, h + 2); for (const k of [2, h * 0.5, h - 4]) { R('#fff0cc', x - 5, y - k - 2, 11, 2); R('#a8702e', x - 5, y - k, 11, 1); } dome(p, x, y - h, 5, 8, CREAM); }
    for (const x of [16, 461]) { R('#fff0cc', x, 186, 3, 34); R('#7a3a5c', x + (x < 99 ? 3 : -2), 186, 2, 34); }
    // the prince's balcony in the middle of the palace
    R(LINE, 193, 44, 94, 63); R('#7a3a5c', 194, 44, 92, 60); R('#5c2850', 198, 58, 84, 34); for (let i = 0; i < 4; i++) { P('#d8404a', [[199 + i * 21, 58], [219 + i * 21, 58], [i < 2 ? 200 + i * 21 : 218 + i * 21, 84]]); P('#f47a5a', [[200 + i * 21, 58], [207 + i * 21, 58], [i < 2 ? 200 + i * 21 : 213 + i * 21, 76]]); }
    for (let i = 0; i < 12; i++) { const c = i % 2 ? '#fff0cc' : '#f08a2c'; P(c, [[194 + i * 7.7, 45], [201.7 + i * 7.7, 45], [202 + i * 8 - 2, 56], [192 + i * 8, 56]]); E(sh(c, -0.5), 196 + i * 8, 57, 4, 3); E(c, 196 + i * 8, 56, 4, 3); }
    for (const x of [196, 224, 252, 280]) { R(LINE, x - 1, 58, 5, 36); R('#f3dfc0', x, 58, 3, 36); R('#fff8e2', x, 58, 1, 36); R('#e8a040', x - 1, 88, 5, 2); }
    // two thin channels of water, and the one that comes down the steps
    for (const [x0, x1] of [[34, 206], [274, 446]]) { const x = Math.max(x0, 20); R('#a8707c', x, 183, x1 - x, 1); R('#fff4dc', x, 184, x1 - x, 1); R('#2a7c94', x, 185, x1 - x, 6); R('#1f5a7c', x, 185, x1 - x, 2); R('#fff4dc', x, 191, x1 - x, 1); }
    R('#fff4dc', 233, 107, 14, 66); R('#2a7c94', 235, 107, 10, 66); R('#1f5a7c', 235, 107, 2, 66); for (let i = 0; i < 4; i++) { R('#e2fff4', 235, 121 + i * 3.25, 10, 2); R('#6cc4c4', 235, 123 + i * 3.25, 10, 1); }
    // the lotus pool
    const { x, y } = POOL; E('#4a2a6a', x + 7, y + 4, 36, 18, 0.35); E(LINE, x, y + 1, 32, 18); E('#a8707c', x, y + 1, 31, 17); E('#fff4dc', x, y - 1, 31, 16.4); E('#e8b8a0', x, y - 1, 28, 14); E('#1f5a7c', x, y, 26.5, 12.6); E('#2a7c94', x, y + 2, 25, 10.6); E('#46a4b0', x - 5, y + 4, 15, 5.4);
    for (let i = 0; i < 16; i++) { const a = i / 16 * 6.28; R('#d8404a', x + Math.cos(a) * 29.5 - 1, y - 1 + Math.sin(a) * 15.4 - 1, 2, 2); }
    for (const [a, b, s] of [[-18, 1, 4.6], [-11, 7, 4], [15, 5, 4.8], [19, -2, 3.8], [4, 9, 3.6], [-10, -7, 3.4], [11, -7, 3.6]]) { E('#17486a', x + a + 1, y + b + 1, s + 0.6, s * 0.55); E('#3f8a5a', x + a, y + b, s, s * 0.52); E('#7ac070', x + a - 1, y + b - 0.6, s * 0.6, s * 0.28); }
    for (const [a, b] of [[-17, -1], [15, 3], [4, 7], [-9, -8]]) { P('#d85a94', [[x + a - 4, y + b], [x + a - 3, y + b - 3], [x + a, y + b - 6], [x + a + 3, y + b - 3], [x + a + 4, y + b], [x + a, y + b + 2]]); P('#ffb4cc', [[x + a - 2, y + b], [x + a, y + b - 5], [x + a + 2, y + b]]); R('#ffe48a', x + a - 1, y + b - 1, 2, 1); }
    // potted plants and lamps along the wall
    for (const [a, b] of [[190, 112], [290, 112], [94, 134], [386, 134], [30, 186], [450, 186]]) { E('#2a1548', a + 6, b + 1, 9, 3, 0.35); E(LINE, a, b - 9, 7.4, 7); E('#3f6a4c', a, b - 9, 6.4, 6); E('#7ab05a', a - 1.5, b - 11, 4, 3.4); for (const [i, j] of [[-3, -8], [2, -12], [3, -7], [-1, -13]]) { R('#f08a2c', a + i, b + j, 2, 2); R('#ffd75e', a + i, b + j, 1, 1); } R(LINE, a - 5, b - 5, 10, 7); R('#2f7f96', a - 4, b - 4, 8, 5); R('#7fd0cc', a - 4, b - 4, 3, 5); R('#fff0cc', a - 5, b - 5, 10, 1); }
    // the bottom corners: the terraces run on, a step higher than the court
    for (const s of [0, 1]) for (let i = 0; i < 26; i++) { const a = s ? 461 - i : 18 + i, b = 212 + Math.round(i * 0.92); R('#9a5a70', a, b, 1, 26); for (let c = b; c < 238; c++) if ((a * 2 + c) % 14 < 2 || (a * 2 - c + 800) % 14 < 2) R('#c87a72', a, c); R('#fff0cc', a, b - 1, 1, 2); R('#7a3a5c', a, b + 1, 1, 1); }
    // the low wall in front, close to the eye
    R('#4a2850', 0, 238, W, 32); R(LINE, 0, 236, W, 1); R('#fff4dc', 0, 237, W, 3); R('#dcb2a0', 0, 240, W, 2); R('#7a3a5c', 0, 242, W, 10); for (let i = 0; i < W; i += 10) { P('#c87a72', [[i, 242], [i + 4, 247], [i, 252]]); P('#c87a72', [[i + 10, 242], [i + 6, 247], [i + 10, 252]]); P('#e8a080', [[i + 2, 242], [i + 8, 242], [i + 5, 245.6]]); } R('#fff4dc', 0, 252, W, 1);
    for (let y0 = 253; y0 < H; y0++) R(mixc('#4a2850', '#241238', (y0 - 253) / 17), 0, y0, W, 1);
    for (let i = 0; i < 70; i++) { const q = r() * W; E(r() < 0.5 ? '#f08a2c' : '#ffc23e', q, 263 + r() * 8, 2.4, 2); }
    for (let i = 0; i < 4; i++) A('#ffd890', 0.035, 250 + i * 45, 60, W, 178);
    for (let i = 0; i < 70; i++) { const a = r() * W, b = 112 + r() * 118; if (b > WALL(a) + 6 && Math.hypot(a - 240, (b - 188) * 1.8) > 36) { R(['#f08a2c', '#ffc23e', '#f47a9a'][i % 3], a, b, 2, 1); } }
  });
}

// ---------- elephants and balls: round shapes, turned and lit ----------
const SA = 0.6, CA = 0.8, LIGHT = (() => { const v = [-0.62, 0.1, 0.78], m = Math.hypot(...v); return v.map(a => a / m); })();
// Paints round parts into a small buffer. part: { c: [forward, side, up], r: [the same], C: ramp or (f, s, h) => ramp, yaw }
function solid(out, w, h, ox, oy, th, parts) {
  const depth = new Float32Array(w * h).fill(-1e9), who = new Uint8Array(w * h), ct = Math.cos(th), st = Math.sin(th);
  parts.forEach((q, id) => {
    const [f, s, z] = q.c, cx = f * ct - s * st, cy = f * st + s * ct, a = th + (q.yaw || 0), ca = Math.cos(a), sa = Math.sin(a), [rf, rs, rh] = q.r, R = Math.max(rf, rs, rh) + 1;
    const sx = ox + cx, sy = oy + cy * SA - z * CA;
    for (let j = Math.max(0, Math.floor(sy - R)); j < Math.min(h, sy + R); j++) for (let i = Math.max(0, Math.floor(sx - R)); i < Math.min(w, sx + R); i++) {
      const u = i + 0.5 - ox, v = j + 0.5 - oy, x = u - cx, y = v * SA - cy, k = -v * CA - z;
      const a0 = (x * ca + y * sa) / rf, a1 = (-x * sa + y * ca) / rs, a2 = k / rh, b0 = CA * sa / rf, b1 = CA * ca / rs, b2 = SA / rh;
      const A = b0 * b0 + b1 * b1 + b2 * b2, B = a0 * b0 + a1 * b1 + a2 * b2, D = B * B - A * (a0 * a0 + a1 * a1 + a2 * a2 - 1); if (D < 0) continue;
      const t = (-B + Math.sqrt(D)) / A, o = j * w + i; if (t <= depth[o]) continue;
      const l0 = a0 + t * b0, l1 = a1 + t * b1, l2 = a2 + t * b2, n0 = l0 / rf, n1 = l1 / rs, n2 = l2 / rh, m = Math.hypot(n0, n1, n2);
      const lit = ((n0 * ca - n1 * sa) * LIGHT[0] + (n0 * sa + n1 * ca) * LIGHT[1] + n2 * LIGHT[2]) / m, C = typeof q.C === 'function' ? q.C(l0, l1, l2) : q.C;
      depth[o] = t; who[o] = id + 1; out[o] = C[clamp(Math.floor((lit * 0.55 + 0.47) * C.length), 0, C.length - 1)];
    }
  });
  // a dark line around the whole, and a soft one where one part stands well before another
  const line = pack(LINE), dim = v => (255 << 24 | ((v >> 16 & 255) * 0.62 + 14) << 16 | ((v >> 8 & 255) * 0.52) << 8 | ((v & 255) * 0.6)) >>> 0, add = [];
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const o = j * w + i, near = [i ? o - 1 : -1, i < w - 1 ? o + 1 : -1, j ? o - w : -1, j < h - 1 ? o + w : -1];
    if (!who[o]) { if (near.some(n => n >= 0 && who[n])) add.push([o, line]); } else if (near.some(n => n >= 0 && who[n] && who[n] !== who[o] && depth[n] - depth[o] > 3.2)) add.push([o, dim(out[o])]);
  }
  for (const [o, v] of add) out[o] = v;
  return { depth, at: (f, s, z) => { const X = f * ct - s * st, Y = f * st + s * ct; return [Math.round(ox + X - 0.5), Math.round(oy + Y * SA - z * CA - 0.5), Y * CA + z * SA]; } };
}
const ramp = (hex, n = 5) => Array.from({ length: n }, (_, i) => pack(sh(hex, [-1.7, -0.9, 0, 0.7, 1.5][Math.round(i * 4 / (n - 1))])));
const GREY = ['#4c4468', '#6b6284', '#8d849c', '#b0a7b2', '#d6cbc8'].map(pack), PINK = ['#8a4a6c', '#b86a80', '#e0949a', '#f4b4aa', '#ffd0bc'].map(pack), IVORY = ramp('#fff0cc'), GOLD = ['#8a5420', '#c8842c', '#f2b83c', '#ffd968', '#fff4b8'].map(pack);

export const EW = 64, EH = 58, FX = 32, FY = 46;                       // one picture of an elephant, and where it stands in it
// Six columns: standing, four steps, trumpeting. Eight rows: the eight directions.
export function elephantTex(S, i) {
  const key = 'el_ele' + i; if (S.textures.exists(key)) return key;
  const cloth = ramp(TEAM[i]), trim = i === 3 ? ramp('#c8386a') : GOLD;
  const onBody = (f, s, h) => (Math.abs(f + 0.05) < 0.6 && h > -0.42 ? (Math.abs(f + 0.05) > 0.48 || h < -0.26 ? trim : h < -0.1 ? IVORY : Math.abs(mod(f * 4, 1) - 0.5) < 0.16 && h < 0.25 ? trim : cloth) : GREY);
  const onHead = (f, s, h) => (h > 0.34 && f > -0.35 ? (h < 0.5 ? trim : cloth) : f > 0.55 && h > 0 && Math.abs(s) < 0.2 ? trim : GREY);
  const t = S.textures.createCanvas(key, EW * 6, EH * 8), c = t.getContext(), im = c.createImageData(EW, EH), buf = new Uint32Array(im.data.buffer);
  for (let d = 0; d < 8; d++) for (let k = 0; k < 6; k++) {
    const w = k > 0 && k < 5 ? Math.sin((k - 1) / 4 * 6.283 + 0.6) : 0, w2 = k > 0 && k < 5 ? Math.cos((k - 1) / 4 * 6.283 + 0.6) : 0, up = k === 5, bob = Math.abs(w) * 0.9 + (up ? 0.6 : 0), flap = up ? 0.75 : 0.3 + 0.12 * w;
    const leg = (f, s, a, lift) => ({ c: [f + a * 2.7, s, 6 + Math.max(0, lift) * 1.7], r: [3.7, 3.6, 6.6], C: (x, y, h) => (h < -0.62 && x > 0.25 ? IVORY : h < -0.2 && h > -0.4 ? trim : GREY) });
    const trunk = up ? [[21.5, 18, 3.5], [24.5, 20, 3.1], [26.4, 23.5, 2.8], [26.6, 27.4, 2.5], [25, 30.6, 2.3]] : [[21.4, 16.4, 3.6], [23, 12.8, 3.1], [23.6 + w * 0.4, 9.4, 2.8], [24 + w, 6.3, 2.5], [26 + w * 1.4, 4.2, 2.3]];
    buf.fill(0);
    const q = solid(buf, EW, EH, FX, FY, d * Math.PI / 4, [
      leg(7.6, 5, w, w2), leg(7.6, -5, -w, -w2), leg(-7.6, 5, -w, -w2), leg(-7.6, -5, w, w2),
      { c: [0, 0, 15.4 + bob], r: [13.2, 9.6, 9.4], C: onBody }, { c: [-1.5, 0, 23.8 + bob], r: [6.2, 6.2, 2.7], C: trim }, { c: [-13.6, w * 1.2, 13.5 + bob], r: [1.3, 1.3, 4.8], C: GREY },
      { c: [14.2, 0, 20.4 + bob], r: [8, 8, 8.2], C: onHead },
      { c: [11.4, 9.6, 19.6 + bob], r: [1.9, 6.4, 7.8], yaw: -flap, C: (f, s, h) => (f > 0.1 && s * s + h * h < 0.6 ? PINK : GREY) }, { c: [11.4, -9.6, 19.6 + bob], r: [1.9, 6.4, 7.8], yaw: flap, C: (f, s, h) => (f > 0.1 && s * s + h * h < 0.6 ? PINK : GREY) },
      ...trunk.map(([f, z, r], n) => ({ c: [f, 0, z + bob], r: [r, r, r], C: n === 1 ? trim : GREY })), { c: [20.4, 4, 14.4 + bob], r: [3.6, 1.2, 1.3], C: IVORY }, { c: [20.4, -4, 14.4 + bob], r: [3.6, 1.2, 1.3], C: IVORY },
    ]);
    // eyes: only those that can be seen
    for (const s of [6.2, -6.2]) { const [x, y, z] = q.at(19, s, 20.6 + bob), o = y * EW + x; if (z > q.depth[o] - 2.2 && z > -2) { if (up) { buf[o] = buf[o + 1] = pack(LINE); buf[o - EW] = buf[o - EW + 1] = pack(LINE); } else { buf[o] = buf[o + 1] = buf[o + EW] = buf[o + EW + 1] = pack(LINE); buf[o] = pack('#ffffff'); } } }
    c.putImageData(im, k * EW, d * EH); t.add(d * 6 + k, 0, k * EW, d * EH, EW, EH);
  }
  t.refresh(); return key;
}
// A big striped ball: eight turns of rolling (columns), for four ways to roll (rows).
export function ballTex(S, i) {
  const key = 'el_ball' + i; if (S.textures.exists(key)) return key;
  const t = S.textures.createCanvas(key, 176, 88), c = t.getContext(), im = c.createImageData(22, 22), buf = new Uint32Array(im.data.buffer), col = ramp(TEAM[i]), cream = ramp('#fff4dc'), gold = i === 3 ? ramp('#c8386a') : GOLD;
  for (let d = 0; d < 4; d++) for (let k = 0; k < 8; k++) {
    buf.fill(0); const ph = k / 8 * Math.PI / 1.5;                      // three pairs of stripes, so a third of a turn repeats
    solid(buf, 22, 22, 11, 18.2, d * Math.PI / 4, [{ c: [0, 0, 9], r: [9.4, 9.4, 9.4], C: (f, s, h) => (Math.abs(s) > 0.9 ? gold : mod((Math.atan2(f, h) - ph) / Math.PI * 3, 2) < 1 ? col : cream) }]);
    c.putImageData(im, k * 22, d * 22); t.add(d * 8 + k, 0, k * 22, d * 22, 22, 22);
  }
  t.refresh(); return key;
}

// ---------- the pictures on the boards, 20 by 20 ----------
const ICON = {
  'Robert Clive': ({ R, P }) => { P('#8a94a8', [[3, 2], [5, 2], [16, 15], [14, 17]]); P('#8a94a8', [[17, 2], [15, 2], [4, 15], [6, 17]]); P('#e8f0ff', [[3, 2], [4, 2], [15, 15], [14, 16]]); for (const x of [2, 14]) { R('#e8a040', x, 13, 5, 2); R('#8a5420', x + (x > 9 ? 2 : 1), 15, 2, 3); } },      // crossed swords
  Sepoys: ({ R, E }) => { R('#2a2a4a', 6, 1, 8, 5); R('#ffd968', 8, 3, 3, 2); R(LINE, 5, 5, 10, 1); E('#b5764c', 10, 8, 3.6, 3.4); R(LINE, 8, 8); R(LINE, 11, 8); R('#d8303c', 4, 12, 12, 7); R('#fff4dc', 6, 12, 2, 7); R('#fff4dc', 12, 12, 2, 7); R('#ffd968', 9, 13, 2, 5); },      // a soldier in a red coat
  'British Raj': ({ R, P, E }) => { E('#8a5420', 10, 14, 8, 3); P('#ffd040', [[2, 6], [6, 10], [10, 3], [14, 10], [18, 6], [17, 15], [3, 15]]); R('#fff4b8', 4, 12, 12, 1); for (const [x, y] of [[2, 5], [10, 2], [17, 5]]) R('#d8404a', x, y, 2, 2); R('#4a7be0', 6, 13, 2, 2); R('#d8404a', 10, 13, 2, 2); },      // a crown
  Presidencies: ({ P, R }) => { P('#4a8a5a', [[4, 2], [9, 1], [17, 6], [13, 9], [10, 18], [8, 18], [5, 10], [2, 7]]); P('#8ac070', [[4, 2], [9, 1], [11, 6], [7, 11], [5, 10], [2, 7]]); for (const [x, y] of [[4, 9], [13, 6], [9, 13]]) { R(LINE, x - 1, y - 1, 5, 5); R('#ff4a50', x, y, 3, 3); R('#ffd0c0', x, y); } },      // India with three towns
  'Princely States': ({ R, P, E }) => { E('#f08a2c', 10, 10, 8, 5.6); E('#ffb84a', 8, 8, 5, 3); for (let i = 0; i < 4; i++) P('#c85a1c', [[3 + i * 4, 13], [5 + i * 4, 13], [8 + i * 3, 6], [7 + i * 3, 6]]); E('#2fa66a', 10, 9, 2, 2.4); P('#fff4dc', [[9, 7], [10, 0], [13, 1], [11, 7]]); R('#7a3a1c', 3, 14, 14, 1); },      // a prince's turban
  Nabobs: ({ R, E, P }) => { E('#8a5420', 9, 12, 7.4, 6.6); E('#c8924a', 8, 11, 5.4, 4.8); P('#c8924a', [[5, 2], [12, 2], [11, 6], [6, 6]]); R('#d8404a', 5, 5, 8, 2); E('#8a5420', 15, 16, 4, 3); E('#ffd040', 15, 15, 4, 2.6); E('#fff4b8', 14, 14.4, 2, 1); },      // a bag of coins
  'Lord Cornwallis': ({ R, E, P }) => { R('#c8842c', 9, 2, 2, 14); R('#ffd968', 3, 4, 14, 2); R('#8a5420', 5, 16, 10, 2); for (const x of [4, 16]) { P('#8a94a8', [[x, 5], [x + 4, 13], [x - 4, 13]]); P('#fff4dc', [[x, 7], [x + 2.6, 13], [x - 2.6, 13]]); E('#ffd968', x, 13, 4, 2.2); } },      // the scales of a court
  'Thomas Macaulay': ({ R, P }) => { P('#4a2850', [[1, 5], [10, 7], [19, 5], [19, 16], [10, 18], [1, 16]]); P('#fff8e2', [[2, 4], [9, 6], [9, 16], [2, 14]]); P('#f3dfc0', [[18, 4], [11, 6], [11, 16], [18, 14]]); R('#4a7be0', 4, 6, 2, 5); R('#4a7be0', 3, 11, 4, 1); R('#4a7be0', 4, 6, 3, 1); for (const y of [8, 10, 12]) R('#8a6680', 13, y, 4, 1); },      // a school book
  Utilitarians: ({ E, R, P }) => { E('#fff8e2', 10, 8, 8.6, 6.6); P('#fff8e2', [[5, 12], [10, 13], [4, 19]]); E('#ffd040', 10, 7, 3, 3.4); R('#e8a040', 9, 10, 3, 2); for (const [x, y] of [[10, 2], [4, 5], [15, 5]]) R('#f08a2c', x, y, 1, 2); },      // a bright idea
  Evangelicals: ({ R, E }) => { for (const [x, y] of [[4, 5], [4, 11], [16, 11], [16, 5]]) { E('#4a4a64', x, y, 3, 4); E('#f6e8c6', x, y, 1.4, 2.2); } R('#4a4a64', 7, 8, 2, 2); R('#4a4a64', 11, 8, 2, 2); for (const [x, y] of [[10, 3], [9, 15], [11, 15], [10, 5]]) R('#f08a2c', x, y, 1, 2); R('#ffd040', 9, 1, 3, 1); },      // a broken chain
  Sati: ({ R, E, P }) => { E('#8a5420', 10, 14, 7.6, 4); E('#c8924a', 10, 13, 7.6, 2.6); E('#5a3018', 10, 13, 5.4, 1.5); P('#c8924a', [[16, 11], [19, 10], [17, 14]]); R('#5a3018', 15, 11, 2, 1); for (const [x, y] of [[16, 9], [15, 7], [16, 5], [17, 3], [16, 1]]) R('#8a86a0', x, y, 1, 2); },      // a lamp gone out
  'Ram Mohan Roy': ({ R, E }) => { E('#4a7be0', 10, 6, 7, 4.6); E('#7aa4f4', 8, 5, 4, 2); R('#ffd968', 9, 3, 2, 3); E('#b5764c', 10, 11, 4.4, 4.2); R(LINE, 8, 10); R(LINE, 11, 10); R('#2a1a20', 7, 13, 6, 1); R('#fff4dc', 3, 16, 14, 4); R('#c8842c', 9, 16, 2, 4); },      // a scholar in a turban
};
export function iconTex(S, name) {
  return canvasTex(S, 'el_i_' + name, 22, 22, p => { p.R(LINE, 1, 0, 20, 22); p.R(LINE, 0, 1, 22, 20); p.R('#f6d8a8', 1, 1, 20, 20); p.R('#fff0cc', 1, 1, 20, 1); const { c } = p; c.save(); c.translate(1, 1); (ICON[name] || ICON['British Raj'])(p); c.restore(); });
}

// ---------- everything else ----------
export function propTex(S) {
  canvasTex(S, 'el_shadow', 58, 20, p => { p.E('#2a1548', 31, 10, 26, 8, 0.3); p.E('#2a1548', 27, 10, 17, 6.6, 0.3); });
  canvasTex(S, 'el_bshadow', 30, 10, p => { p.E('#2a1548', 16, 5, 13, 4, 0.34); p.E('#2a1548', 13, 5, 8, 3, 0.3); });
  canvasTex(S, 'el_board', 102, 28, p => { p.A('#2a1548', 0.35, 3, 4, 98, 24); p.R(LINE, 1, 0, 98, 26); p.R(LINE, 0, 1, 100, 24); p.R('#c8842c', 1, 1, 98, 24); p.R('#ffd968', 1, 1, 98, 1); p.R('#fff4dc', 2, 2, 96, 22); p.R('#f3dfc0', 2, 22, 96, 2); });
  canvasTex(S, 'el_hot', 108, 34, p => { p.R('#fff6c0', 2, 0, 104, 34); p.R('#fff6c0', 0, 2, 108, 30); p.R('#ffb43c', 2, 2, 104, 30); });
  canvasTex(S, 'el_glow', 100, 70, p => { for (let i = 12; i > 0; i--) p.E('#ffb040', 50, 40, i * 4, i * 2.4, 0.045); });
  // the light in a gate that is right for you, cut to the shape of the arch; and the curtain at half time
  for (const [key, side] of [['el_lit0', -1], ['el_lit1', 0], ['el_lit2', 1]]) for (const cur of [0, 1]) canvasTex(S, key + (cur ? 'c' : ''), 56, 84, p => {
    const hw = side ? 23 : 26, h = side ? 33 : 32;
    for (let x = 0; x < hw * 2; x++) { const d = Math.abs(x + 0.5 - hw), top = Math.round(archH(d / hw, h)), b = Math.round(50 + side * (x - hw) * SLOPE); if (cur) { const f = mod(x, 8); p.R(f < 2 ? '#8a1f3c' : f < 5 ? '#d8404a' : '#f0705a', x + 28 - hw, b - top, 1, top); p.R('#ffd040', x + 28 - hw, b - 4, 1, 2); } else { p.A('#ffb52e', 0.75, x + 28 - hw, b - top, 1, top); p.A('#ffe680', 0.8, x + 28 - hw, b - Math.max(0, top - 6), 1, Math.max(0, top - 6)); } }
  });
  canvasTex(S, 'el_rail', 96, 20, p => { p.R(LINE, 0, 0, 96, 20); p.R('#fff4dc', 0, 1, 96, 3); p.R('#dcbfae', 0, 4, 96, 1); for (let i = 0; i < 8; i++) { p.R('#f0b394', 1 + i * 12, 5, 11, 12); p.E('#8a4c6c', 6.5 + i * 12, 11, 4, 5); p.R('#f0b394', 6 + i * 12, 6, 1, 10); p.R('#f0b394', 2 + i * 12, 10, 9, 1); p.E('#ffd968', 6.5 + i * 12, 11, 1.4, 1.6); } p.R('#fff4dc', 0, 17, 96, 2); });
  // a string of marigolds that hangs between two points
  for (const [w, drop] of [[60, 9], [96, 8]]) canvasTex(S, 'el_swag' + w, w + 6, drop + 12, p => { for (let i = 0; i <= w; i += 3) { const y = 3 + drop * Math.sin(i / w * Math.PI), a = (i / 3) % 4; p.E(LINE, i + 3, y, 2.6, 2.6); p.E(a === 3 ? '#ffd75e' : a ? '#f08a2c' : '#e05a2c', i + 3, y, 1.9, 1.9); p.R('#ffe48a', i + 2, y - 1); } for (const i of [Math.round(w / 6) * 3]) p.R('#e05a2c', i + 2, drop + 4, 2, 6); });
  for (let f = 0; f < 4; f++) canvasTex(S, 'el_water' + f, 48, 6, p => { const r = rng(5 + f); for (let i = 0; i < 9; i++) p.R(i % 3 ? '#6cc4c4' : '#e2fff4', mod(i * 11 + f * 3, 48), 1 + Math.floor(r() * 4), 3 + r() * 4, 1); });
  // the fountain in the pool: a stone bud with four thin jets, and the big burst
  for (let f = 0; f < 3; f++) canvasTex(S, 'el_jet' + f, 60, 46, p => {
    p.R(LINE, 25, 30, 10, 12); p.R('#f3dfc0', 26, 31, 8, 11); p.R('#fff8e2', 26, 31, 3, 11); p.R('#b8949a', 31, 31, 3, 11); p.E(LINE, 30, 29, 12, 4); p.E('#fff4dc', 30, 28.4, 11, 3); p.E('#46a4b0', 30, 28, 8.6, 1.8); p.P('#d85a94', [[25, 28], [27, 22], [30, 18], [33, 22], [35, 28]]); p.P('#ffb4cc', [[27, 28], [30, 19], [31, 28]]);
    for (const [q, m] of [[-1, 17], [1, 17], [-1, 9], [1, 9]]) for (let k = 0; k < 16; k++) if ((k + f) % 3) p.R(k % 2 ? '#e2fff4' : '#9be4e0', 30 + q * (1 + k / 15 * m), 17 - Math.sin(k / 15 * 2.5) * (m > 9 ? 9 : 14) + k * (m > 9 ? 0.9 : 0.4), 1, 2);
  });
  for (let f = 0; f < 3; f++) canvasTex(S, 'el_burst' + f, 90, 92, p => { const r = rng(31 + f); p.P('#6cc4c4', [[37, 84], [40, 24], [45, 8 + f * 3], [50, 24], [53, 84]]); p.P('#e2fff4', [[41, 84], [43, 24], [45, 12 + f * 3], [47, 24], [49, 84]]); for (let i = 0; i < 90; i++) { const a = r(), s = r() < 0.5 ? -1 : 1, x = 45 + s * a * 40, y = 14 + a * a * 66 + r() * 12; p.R(i % 3 ? '#b8f0ec' : '#ffffff', x, y, 2, 2 + r() * 4); } });
  canvasTex(S, 'el_me', 50, 24, p => { const { E, c } = p; E('#fff6c0', 25, 12, 24, 11); c.globalCompositeOperation = 'destination-out'; E('#000', 25, 12, 22, 9.4); c.globalCompositeOperation = 'source-over'; });
  canvasTex(S, 'el_arrow', 18, 22, p => { const { P } = p; P(LINE, [[5, 0], [13, 0], [13, 9], [18, 9], [9, 22], [0, 9], [5, 9]]); P('#ffc23e', [[6, 1], [12, 1], [12, 10], [16, 10], [9, 20], [2, 10], [6, 10]]); P('#fff0a8', [[6, 1], [8, 1], [8, 17], [3, 10], [6, 10]]); });
  canvasTex(S, 'el_ring', 180, 96, p => { const { E, c } = p; E('#e2fff4', 90, 48, 88, 46, 0.95); c.globalCompositeOperation = 'destination-out'; E('#000', 90, 48, 85, 43.4); c.globalCompositeOperation = 'source-over'; E('#6cc4c4', 90, 48, 85, 43.4, 0.28); });
  canvasTex(S, 'el_note', 464, 19, p => { p.R(LINE, 1, 0, 462, 19); p.R(LINE, 0, 1, 464, 17); p.R('#c8842c', 1, 1, 462, 17); p.R('#fff8e2', 2, 2, 460, 15); });
  // peacocks: walking tail, and the open fan
  for (const fan of [0, 1]) canvasTex(S, 'el_pea' + fan, 48, 38, p => {
    const { E, P, R } = p, x = 24;
    if (fan) { for (let k = 0; k < 13; k++) { const a = Math.PI * (1 + (k + 0.5) / 13), X = Math.cos(a), Y = Math.sin(a); P('#1f5a50', [[x - 2, 27], [x + 2, 27], [x + X * 21 + 3 * -Y, 28 + Y * 24], [x + X * 21 + 3 * Y, 28 + Y * 24]]); } for (const [m, n] of [[21, 13], [14, 9]]) for (let k = 0; k < n; k++) { const a = Math.PI * (1 + (k + 0.5) / n), X = x + Math.cos(a) * m, Y = 28 + Math.sin(a) * m * 1.14; E('#8ac04a', X, Y, 3, 3); E('#e8a040', X, Y, 2, 2); E('#2a4ac0', X, Y, 1.2, 1.2); } } else { P(LINE, [[24, 21], [26, 29], [2, 36], [0, 33]]); P('#2f8a5a', [[24, 22], [25, 28], [3, 35], [1, 33]]); for (const [a, b] of [[6, 33], [11, 31], [16, 29]]) { R('#e8a040', a, b, 3, 2); R('#2a4ac0', a + 1, b, 1, 1); } }
    R('#e8a040', x + 1, 32, 1, 5); R('#e8a040', x + 5, 32, 1, 5); E(LINE, x + 3, 28, 7, 5.6); E('#1f5ab0', x + 3, 28, 6, 4.6); E('#4a9ae8', x + 2, 26.4, 3.6, 2); P(LINE, [[x + 4, 26], [x + 6, 12], [x + 11, 12], [x + 10, 27]]); P('#2a7ae0', [[x + 5, 26], [x + 7, 13], [x + 10, 13], [x + 9, 27]]); E('#2a7ae0', x + 9, 13, 2.8, 2.6); R('#fff', x + 9, 12); R('#f2b83c', x + 12, 13, 3, 1); for (const k of [-1, 1, 3]) R('#8ae0ff', x + 7 + k, 7 + Math.abs(k - 1) * 0.6, 1, 3);
  });
  canvasTex(S, 'el_dhol', 18, 12, p => { p.E(LINE, 9, 6, 9, 6); p.R('#d8404a', 3, 1, 12, 10); p.R('#f47a5a', 3, 1, 12, 3); for (let i = 0; i < 4; i++) p.R('#fff0cc', 4 + i * 3, 1, 1, 10); p.E('#fff4dc', 2.6, 6, 2.2, 4.6); p.E('#dcbfae', 15.4, 6, 2.2, 4.6); });
  canvasTex(S, 'el_horn', 20, 14, p => { p.P(LINE, [[0, 9], [13, 3], [18, 0], [20, 8], [14, 8], [1, 13]]); p.P('#f2b83c', [[1, 10], [13, 4], [18, 1], [19, 7], [14, 7], [1, 12]]); p.P('#fff4b8', [[1, 10], [13, 4], [17, 2], [13, 5.4]]); });
  // the people of the festival
  const lady = { hat: 'scarf', hair: '#241818', tresses: '#241818' };
  makePerson(S, 'el_prince', { skin: 'brown', robe: '#f4ead0', vest: '#f2b32c', hat: 'plume', hatCol: '#d8404a', moustache: '#1e1a24', sash: '#d8404a', trim: '#f2b32c' }); makePerson(S, 'el_princess', { ...lady, skin: 'brown', robe: '#c8386a', hatCol: '#f08ab0', sash: '#ffd968', trim: '#ffd968' });
  const T = [['#f08a2c', '#fff4dc', '#2f7f96'], ['#d8404a', '#e8dcc0', '#7a5aa8'], ['#ffd040', '#6aa8c8', '#d8404a']], Y = [['#2f9a8c', '#7fe0c8'], ['#f08a2c', '#ffc07a'], ['#7a4ab0', '#c8a0f0']];
  T.forEach(([hatCol, robe, sash], i) => makePerson(S, 'el_m' + i, { skin: i % 2 ? 'brown' : 'dark', robe, sash, hat: 'pagri', hatCol, [i === 1 ? 'beard' : 'moustache']: i === 1 ? '#5a4a4a' : '#1e1a24' })); Y.forEach(([robe, hatCol], i) => makePerson(S, 'el_w' + i, { ...lady, skin: i % 2 ? 'dark' : 'brown', robe, hatCol, sash: '#ffd968', trim: '#ffd968' }));
}
export function paintAll(S) { landTex(S); propTex(S); for (let i = 0; i < 4; i++) { elephantTex(S, i); ballTex(S, i); } }

// ---------- small pictures for the story pages, 116 by 92 ----------
const INDIA = [[36, 6], [46, 4], [54, 14], [66, 22], [82, 26], [98, 24], [104, 30], [94, 38], [88, 36], [80, 42], [70, 52], [62, 62], [58, 76], [52, 87], [46, 78], [40, 62], [36, 50], [28, 48], [22, 42], [30, 36], [28, 24]];
export function pageTex(S, i) {
  return canvasTex(S, 'el_page' + i, 116, 92, p => {
    const { R, P, E } = p; R(LINE, 1, 0, 114, 92); R(LINE, 0, 1, 116, 90); R('#c8842c', 1, 1, 114, 90);
    const dot = (x, y) => { E(LINE, x, y, 3.6, 3.6); E('#ff4a50', x, y, 2.6, 2.6); R('#ffd0c0', x - 1, y - 1); };
    if (i === 0 || i === 2) {
      R('#3f8aa0', 3, 3, 110, 86); for (let k = 0; k < 40; k++) R('#6cb4bc', 5 + (k * 37) % 104, 5 + (k * 23) % 82, 4, 1);
      P(LINE, INDIA.map(([x, y]) => [x + (x > 56 ? 1.5 : -1.5), y + (y > 46 ? 1.5 : -1.5)])); P('#e8c07a', INDIA); P('#f6dca0', INDIA.map(([x, y]) => [x * 0.8 + 9, y * 0.8 + 5]));
      if (i === 0) { dot(82, 36); dot(33, 50); dot(55, 68); P('#fff4dc', [[84, 60], [94, 60], [94, 74], [82, 74]]); P('#fff4dc', [[96, 58], [104, 64], [104, 74], [96, 74]]); P(LINE, [[78, 76], [108, 76], [103, 83], [83, 83]]); P('#8a5434', [[80, 77], [106, 77], [102, 82], [84, 82]]); R(LINE, 94, 56, 1, 20); R('#d8404a', 95, 55, 6, 3); } else {
        P('#d86a5a', [[62, 24], [82, 26], [98, 24], [104, 30], [94, 38], [80, 42], [66, 40]]); P('#d86a5a', [[50, 56], [66, 56], [60, 74], [52, 86], [48, 78]]); P('#d86a5a', [[28, 44], [40, 48], [44, 64], [40, 62], [36, 50], [29, 48]]);
        for (const [x, y] of [[46, 26], [52, 44]]) { E('#f08a2c', x, y, 6, 4); E('#ffb84a', x - 1, y - 1, 3.6, 2); R('#fff4dc', x, y - 8, 2, 5); E('#2fa66a', x, y, 1.4, 1.6); }
      }
    } else if (i === 1) {
      for (let y = 3; y < 89; y++) R(mixc('#a86c9e', '#ffd890', Math.min(1, (y - 3) / 44)), 3, y, 110, 1); for (let x = 3; x < 113; x++) { const y = 40 + 4 * Math.sin(x / 9); R('#7a6a80', x, y, 1, 90 - y - 1); R('#8a9a50', x, 52 + 2 * Math.sin(x / 7), 1, 37 - 2 * Math.sin(x / 7) - 0.5); }
      for (const [x, c] of [[24, '#d8303c'], [92, '#3f8a5a']]) { R('#4a2850', x, 14, 2, 44); P(c, [[x + 2, 15], [x + 20 * (x > 50 ? -1 : 1) + 2, 20], [x + 2, 30]]); }
      // a cannon, and a bag of gold passed across: how the battle was really won
      P(LINE, [[18, 58], [48, 50], [50, 58], [22, 70]]); P('#6a7088', [[20, 60], [47, 52], [49, 57], [23, 68]]); P('#aab4c8', [[20, 60], [47, 52], [47, 54], [21, 62]]); E(LINE, 24, 70, 9, 9); E('#8a5434', 24, 70, 7.6, 7.6); E('#c8924a', 24, 70, 4, 4); E(LINE, 24, 70, 1.6, 1.6);
      E('#3a2a4a', 80, 80, 20, 5, 0.4); E(LINE, 78, 70, 14, 12.6); E('#a8743e', 78, 70, 12.8, 11.4); E('#d8a462', 75, 67, 8, 7); P(LINE, [[70, 50], [87, 50], [84, 60], [72, 60]]); P('#d8a462', [[72, 51], [85, 51], [83, 59], [73, 59]]); R('#d8404a', 71, 58, 14, 3); for (const [x, y] of [[92, 80], [98, 76], [88, 84], [102, 83]]) { E(LINE, x, y, 5, 3.6); E('#ffd040', x, y - 0.4, 4, 2.6); E('#fff4b8', x - 1, y - 1, 2, 1); }
    } else if (i === 4) {
      // one lamp on a river at dusk
      for (let y = 3; y < 89; y++) R(y < 50 ? mixc('#3a2a5a', '#c87a7a', (y - 3) / 47) : mixc('#6a4a74', '#2a2048', (y - 50) / 39), 3, y, 110, 1);
      P('#4a3560', [[3, 50], [3, 42], [30, 36], [58, 44], [88, 34], [113, 42], [113, 50]]); for (let k = 0; k < 26; k++) R('#a8707e', 5 + (k * 41) % 100, 54 + (k * 17) % 33, 6, 1);
      E('#ffd890', 58, 60, 20, 16, 0.14); E('#ffd890', 58, 60, 12, 10, 0.2); E(LINE, 58, 72, 15, 6.6); E('#c8924a', 58, 71, 13.6, 5.2); E('#5a3018', 58, 69.5, 10, 2.8);
      P('#f08a2c', [[58, 46], [64, 60], [58, 69], [52, 60]]); P('#ffe48a', [[58, 53], [61, 61], [58, 67], [55, 61]]); for (let k = 0; k < 5; k++) R('#ffb86a', 52 + (k % 2) * 3, 78 + k * 2, 10 - k, 1);
    } else {
      R('#8a4c6c', 3, 3, 110, 86); R('#f3dfc0', 3, 70, 110, 19); R('#dcbfae', 3, 70, 110, 2); R(LINE, 24, 10, 68, 42); R('#a8743e', 25, 11, 66, 40); R('#2f5a4c', 28, 14, 60, 34); R('#3f7a5c', 28, 14, 60, 3);
      const abc = (g, x) => g.forEach((row, j) => [...row].forEach((q, k) => { if (q === 'x') R('#fff8e2', x + k * 2, 24 + j * 2, 2, 2); })); abc(['.xxx.', 'x...x', 'xxxxx', 'x...x', 'x...x', 'x...x'], 34); abc(['xxxx.', 'x...x', 'xxxx.', 'x...x', 'x...x', 'xxxx.'], 52); abc(['.xxxx', 'x....', 'x....', 'x....', 'x....', '.xxxx'], 70);
      P(LINE, [[34, 62], [58, 66], [82, 62], [82, 82], [58, 87], [34, 82]]); P('#fff8e2', [[36, 63], [57, 67], [57, 85], [36, 80]]); P('#f0dcb8', [[80, 63], [59, 67], [59, 85], [80, 80]]); for (let k = 0; k < 4; k++) { R('#a88898', 40, 68 + k * 3, 13, 1); R('#a88898', 63, 69 + k * 3, 13, 1); }
      E(LINE, 100, 76, 5, 6); R('#4a7be0', 96, 73, 8, 9); P('#fff4dc', [[99, 72], [106, 52], [109, 54], [102, 72]]);
    }
  });
}

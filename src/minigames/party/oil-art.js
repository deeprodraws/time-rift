// Black Tide: the art. Flat colors, crisp edges. Light plan: a huge low sun at the right end of the horizon; tops and right sides glow orange, everything
// facing us is violet or teal shadow, and the second light is the burning platform. The boat is built from flat slices stacked one pixel apart, so it can
// turn to any side and keep real sides, a deck and a cabin.
import { canvasTex, rng } from '../../fight/paint.js';
import { AT } from './oil-atlas.js';
import { heroKey, myTone } from '../../core/skin.js';
import { sheetFor, heroFrame } from '../../core/heroanim.js';
export const INK = '#120c26', HZ = 92, SUN = [356, 80, 42], SQ = 0.58, BW = 96, BH = 84, BCX = 48, BCY = 58;
const int = h => parseInt(h.slice(1), 16);
function ring(c, w, h, ink = INK) { const im = c.getImageData(0, 0, w, h), d = im.data, a = new Uint8Array(w * h); for (let i = 0; i < w * h; i++) a[i] = d[i * 4 + 3] > 90; const on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && a[y * w + x], k = int(ink); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!on(x, y) && (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1))) { const i = (y * w + x) * 4; d[i] = k >> 16; d[i + 1] = (k >> 8) & 255; d[i + 2] = k & 255; d[i + 3] = 255; } c.putImageData(im, 0, 0); }
// ---------- sky ----------
const RINGS = [['#ffd884', 54], ['#ffb45c', 74], ['#fc8c4c', 100], ['#e8644c', 134], ['#c04458', 178], ['#8c3460', 232], ['#5c2c60', 296], ['#3c2454', 999]];
export function drawSky({ R }) {
  const [sx, sy, sr] = SUN; for (let y = 0; y < HZ; y++) { let from = 0, was = -1; for (let x = 0; x <= 480; x++) { let i = -2; if (x < 480) { const d = Math.hypot(x - sx, (y - sy) * 1.5); i = RINGS.findIndex(r => d < r[1]); if (i < 7 && d > RINGS[i][1] - 3 && (x + y) % 2) i++; } if (i !== was) { if (was >= 0) R(RINGS[was][0], from, y, x - from, 1); from = x; was = i; } } }
  for (let y = -sr; y < HZ - sy; y++) { const w = Math.round(Math.sqrt(sr * sr + sr - y * y)); R('#fff4c0', sx - w, sy + y, w * 2, 1); }
  for (const [x, y, w, a, b] of [[430, 30, 60, '#a03c5c', '#fc8c4c'], [300, 22, 40, '#a03c5c', '#e8644c'], [262, 58, 34, '#d85450', '#ffc070'], [452, 62, 36, '#d85450', '#ffd884'], [372, 66, 30, '#f08c50', '#ffe8a0'], [24, 26, 50, '#3c2454', '#6c3464'], [40, 60, 44, '#5c2c60', '#a03c5c']]) { R(a, x - w, y, w * 2, 2); R(a, x - w * 0.6, y - 2, w * 1.1, 2); R(a, x - w * 0.2, y - 3, w * 0.5, 1); R(b, x - w * 0.9, y + 2, w * 1.7, 1); }
}
// ---------- sea ----------
const SEA = [['#c86c54', 97], ['#9c5060', 104], ['#6c4868', 114], ['#48486c', 128], ['#305068', 150], ['#244860', 184], ['#1c3c58', 226], ['#18304c', 999]];
export function drawSea({ R }) {
  const r = rng(4); for (let y = HZ; y < 270; y++) { const i = SEA.findIndex(s => y < s[1]); R(SEA[i][0], 0, y, 480, 1); if (i < 7 && y > SEA[i][1] - 3) for (let x = y % 2; x < 480; x += 2) R(SEA[i + 1][0], x, y); } R('#ffd884', 0, HZ, 480, 1);
  // swells: each is a dark hollow with a lit back; they grow toward us
  for (let i = 0; i < 520; i++) { const v = Math.pow(r(), 1.5), y = HZ + 4 + v * 172, w = 3 + v * 20 * (0.5 + r()), x = r() * 500 - 10, k = SEA.findIndex(s => y < s[1]), d = Math.abs(x - SUN[0]); R(SEA[Math.min(7, k + 1)][0], x - w / 2, y, w, 1 + (v > 0.5 ? 1 : 0)); R(d < 130 ? ['#ffb45c', '#e87c50', '#c86458', '#8c5c70', '#54808c', '#407890', '#346c84', '#2c5c78'][k] : ['#e07c54', '#a85c64', '#785474', '#58607c', '#3c6c80', '#306078', '#285470', '#244860'][k], x - w * 0.36, y - 1, w * 0.72, 1); }
}
// the sun's road on the water, and the fire's light under the platform
export function drawGlints({ R }, r, fire) {
  for (let y = HZ + 1; y < 236; y++) { const v = (y - HZ) / 144, w = 34 + Math.sin(y * 0.9) * 8 - v * 6; for (let k = 0; k < 5 - v * 3; k++) { const x = SUN[0] + (r() * 2 - 1) * w, l = (3 + r() * 14) * (1 - v * 0.5); if (r() < 0.95 - v * 0.62) R(r() < 0.4 ? '#fff4c0' : r() < 0.6 ? '#ffd884' : '#fc9c54', x - l / 2, y, l, 1); } }
  if (fire) for (let y = 98; y < 130; y++) { const w = 52 - (y - 96) * 0.7; for (let k = 0; k < 3; k++) { const x = 60 + (r() * 2 - 1) * w, l = 6 + r() * 20; R(r() < 0.45 ? '#fc7c30' : r() < 0.4 ? '#ffc848' : '#3c2848', x - l / 2, y, l, 1); } }
}
// ---------- the platform: decks and towers with a front in shadow and a right side in the sun ----------
export function drawRig(p, X, Y) {
  const { R, P } = p, r = rng(6), box = (x, y, w, h, d, f, s, t) => { P(INK, [[x - 1, y - 1], [x + d, y - 1 - d * 0.5], [x + w + d + 1, y - 1 - d * 0.5], [x + w + d + 1, y + h - d * 0.5 + 1], [x + w, y + h + 1], [x - 1, y + h + 1]]); R(f, x, y, w, h); for (let k = 0; k < d; k++) { R(s, x + w + k, y - k * 0.5, 1, h); R(t, x + k, y - 1 - k * 0.5, w, 1); } R(INK, x + w, y, 1, h); };
  const lat = (x0, y0, x1, y1, w0, w1, c, l) => { const n = Math.abs(y1 - y0); for (let k = 0; k <= n; k++) { const t = k / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t, w = w0 + (w1 - w0) * t; R(INK, x - w - 1, y, 3, 1); R(INK, x + w - 1, y, 3, 1); R(c, x - w, y); R(l, x + w, y); const z = (k % 10) / 10; R(c, x - w + z * w * 2, y); R(c, x + w - z * w * 2, y); if (k % 10 === 0) R(c, x - w, y, w * 2, 1); } };
  // four fat legs and the braces between them
  for (const [x, b] of [[-34, 0], [-6, -4], [22, 0], [46, -4]]) { R(INK, X + x - 1, Y - 30, 11, 31 + b); R('#3c2c4c', X + x, Y - 30, 4, 30 + b); R('#5c3c54', X + x + 4, Y - 30, 3, 30 + b); R('#fc9c54', X + x + 7, Y - 30, 2, 30 + b); R('#ffd884', X + x - 2, Y + b, 13, 1); }
  for (const [a, b] of [[-26, -6], [2, 22]]) for (let k = 0; k <= 20; k++) { R('#5c3c54', X + a + (b - a) * k / 20, Y - 26 + k, 2, 1); R('#5c3c54', X + b - (b - a) * k / 20, Y - 26 + k, 2, 1); }
  box(X - 46, Y - 40, 92, 10, 14, '#4c3050', '#f08c50', '#c86458'); for (let x = X - 44; x < X + 44; x += 6) R('#6c4058', x, Y - 38, 4, 6); R('#2c2040', X - 46, Y - 32, 92, 2);
  box(X - 40, Y - 56, 30, 14, 10, '#5c3854', '#fcac60', '#e07c54'); for (const x of [-37, -29, -21]) { R(INK, X + x, Y - 53, 6, 5); R('#ffd884', X + x + 1, Y - 52, 4, 3); } R('#3c2848', X - 40, Y - 45, 30, 1);
  box(X + 22, Y - 52, 20, 11, 8, '#54344c', '#f08c50', '#c86458'); for (const x of [25, 32]) R('#2c2040', X + x, Y - 49, 5, 8); box(X - 36, Y - 66, 16, 9, 6, '#4c3050', '#fcac60', '#e07c54'); for (const x of [46, 52]) { R(INK, X + x, Y - 60, 5, 15); R('#6c4058', X + x + 1, Y - 59, 2, 13); R('#ffb45c', X + x + 3, Y - 59, 1, 13); }
  P(INK, [[X - 66, Y - 56], [X - 42, Y - 63], [X - 38, Y - 57], [X - 60, Y - 50]]); P('#7c4c5c', [[X - 63, Y - 56], [X - 43, Y - 61], [X - 40, Y - 57], [X - 59, Y - 52]]); R('#ffd884', X - 55, Y - 57, 7, 1); for (let k = 0; k < 11; k++) R('#5c3c54', X - 52 + k, Y - 52 + k, 2, 1);
  lat(X + 4, Y - 42, X + 8, Y - 86, 11, 3, '#5c3c54', '#ffb45c'); R(INK, X + 3, Y - 89, 11, 4); R('#a05454', X + 4, Y - 88, 9, 2); lat(X + 34, Y - 54, X + 34, Y - 70, 3, 3, '#5c3c54', '#ffb45c'); for (let k = 0; k < 38; k++) { R(INK, X + 34 + k, Y - 71 - k * 0.55, 1, 4); R(k % 4 < 2 ? '#d86050' : '#ffb45c', X + 34 + k, Y - 70 - k * 0.55, 1, 2); } R('#3c2848', X + 71, Y - 90, 1, 26);
}
// flat flames: three tones, licked upward
export function flame(R, x, y, w, h, ph) { for (const [k, c] of [[1, '#c83c3c'], [0.74, '#fc7c30'], [0.48, '#ffc848'], [0.24, '#fff4c0']]) for (let q = 0; q < h * k; q++) { const u = q / (h * k), e = w * k * Math.pow(1 - u, 0.8) * (0.8 + 0.3 * Math.sin(u * 9 + ph)) + (u < 0.1 ? -1 : 0), o = Math.sin(u * 5 + ph) * w * 0.28 * u; if (e > 0.4) R(c, x + o - e, y - q, e * 2, 1); } }
export function smoke({ R }, list, seed = 9) { const r = rng(seed); const L = []; for (const [x, y, w] of list) for (let k = 0; k < 4; k++) L.push([x + (r() - 0.5) * w * 1.5, y + (r() - 0.5) * w * 0.9, w * (0.6 + r() * 0.4)]); for (const [k, c] of [[1, '#1c1430'], [0, '#2c1c3c']]) for (const [x, y, w] of L) for (let q = -w - k; q <= w + k; q++) { const e = Math.sqrt(Math.max(0, (w + k) ** 2 - q * q)); R(c, x - e, y + q, e * 2, 1); }
  // each puff: a round lighter belly, then a thin crescent of sunlight low on its right side
  for (const [x, y, w] of L) { const m = w * 0.72, ox = x + w * 0.14, oy = y + w * 0.12; for (let q = -m; q <= m; q++) for (let u = -m; u <= m; u++) { const d = Math.hypot(u, q); if (d > m) continue; const cut = Math.hypot(u + m * 0.42, q + m * 0.36); R(cut > m * 1.02 ? (cut > m * 1.24 ? '#c85c50' : '#84405c') : '#40264a', ox + u, oy + q); } } }
// ---------- oil ----------
// `at(x, y)` is how deep inside the oil a point is (0 at the edge). A thin rainbow edge, then black with a few slow streaks of sky
export function drawOil({ R }, x0, y0, x1, y1, at) { const EDGE = ['#5cc8b8', '#b45cb8', '#f0a850', '#5c3c78']; for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const v = at(x, y); if (v <= 0) continue; const up = at(x, y - 1) <= 0, dn = at(x, y + 1) <= 0; if (up) { R('#8cdcd0', x, y); continue; } const w = v + Math.sin(x * 0.13 + y * 0.3) * 0.9; R(dn ? '#241c3c' : w < 1.6 ? EDGE[Math.floor((x * 0.11 + y * 0.23 + 40) % 3)] : w < 2.8 ? EDGE[3] : (y % 4 === 1 && Math.sin(x * 0.11 + y * 2.3) + Math.sin(x * 0.043 - y * 1.7) > 1.05) ? (w > 5 && (y >> 2) % 3 === 0 ? '#84405c' : '#3c2850') : '#0c0a18', x, y); } }
// one float of the boom at an angle: an orange sausage with a white band
export function drawFloat({ R }, x, y, white) { x = Math.round(x); y = Math.round(y); R('#0c1c34', x - 4, y + 2, 9, 2); R(INK, x - 4, y - 3, 9, 6); R(INK, x - 3, y - 4, 7, 8); R(white ? '#a89cb0' : '#b83c34', x - 3, y - 2, 7, 5); R(white ? '#dcd0cc' : '#f06c38', x - 3, y - 3, 7, 3); R(white ? '#fff8e0' : '#ffc070', x - 2, y - 3, 5, 1); }
// ---------- the boat ----------
// a: heading in radians (0 = right, down is positive). Returns a picture with the middle of the boat on (BCX, BCY)
const hullIn = (u, v, g) => { const w = 12 - g * 0.9, L = 31 - g * 1.4; if (u < -28 + g || u > L) return 9; const b = u < 6 ? w * (0.9 + 0.1 * Math.min(1, (u + 28) / 14)) : w * Math.sqrt(Math.max(0, 1 - ((u - 6) / (L - 6)) ** 2)); return Math.abs(v) - b; };
// part 'back': the hull and what is behind the hero; 'front': what is in front of the hero; nothing: all of it, with nobody on board
export function boat(S, a, key, part) {
  const ca = Math.cos(a), sa = Math.sin(a), side = (nu, nv) => { const nx = nu * ca - nv * sa, ny = nu * sa + nv * ca; return nx > 0.45 ? 2 : ny > 0.3 && nx < -0.3 ? 0 : 1; };
  return canvasTex(S, key, BW, BH, ({ R, c }) => {
    const layer = (z, f) => { for (let y = -26; y <= 26; y++) for (let x = -40; x <= 40; x++) { const Yy = y / SQ, u = x * ca + Yy * sa, v = -x * sa + Yy * ca, col = f(u, v); if (col) R(col, BCX + x, BCY + y - z); } };
    const T = { low: ['#8c2c3c', '#b43c40', '#f0704c'], band: ['#2c4c6c', '#346484', '#7cb0a4'], up: ['#8c8ca4', '#b4b0b8', '#fff0d0'], wall: ['#7c809c', '#a8a4b4', '#ffe8c0'] };
    const hn = (u, v) => u > 8 ? side(Math.max(0.2, (u - 6) / 25), Math.sign(v) * 0.9) : u < -25 ? side(-1, 0) : side(0, Math.sign(v));
    if (part !== 'front') for (let z = 0; z < 11; z++) { const g = z < 5 ? (5 - z) * 0.5 : 0, C = z < 3 ? T.low : z < 6 ? T.band : T.up; layer(z, (u, v) => { const e = hullIn(u, v, g); if (e > 0) return null; if (z > 8 && e < -1.8) return null; if (z === 8 && e < -1.6) return Math.abs(v % 4) < 0.9 ? '#7c4c50' : '#a86c5c'; if (z === 10) return '#ffe0a8'; return C[hn(u, v)]; }); }
    // things on deck: the orange reel at the back, then the hero, then the cabin; drawn far to near
    const parts = [[-19, () => { for (let z = 9; z < 19; z++) layer(z, (u, v) => { const q = Math.hypot(u + 19, z - 14); return Math.abs(v) < 6.5 && q < 5 ? (Math.abs(v) > 5.2 ? '#5c5470' : z > 17 ? '#ffc070' : (Math.floor(v + 20) % 3) ? '#f06c38' : '#b83c34') : null; }); }],
      [-6, null],
      [11, () => { for (let z = 9; z < 25; z++) layer(z, (u, v) => { const du = Math.abs(u - 11), dv = Math.abs(v), top = z > 22, W = top ? 9 : 7.6, L = top ? 9.4 : 8; if (du > L || dv > W) return null; if (z === 24) return du > L - 1.6 || dv > W - 1.6 ? '#fff4c8' : '#e8b088'; if (z === 23) return '#c86458'; const n = du / L > dv / W ? side(Math.sign(u - 11), 0) : side(0, Math.sign(v)), e = du / L > dv / W ? dv / W : du / L; if (z > 14 && z < 21 && e < 0.8 && Math.abs(e - 0.0) > 0.1) return n === 2 ? '#ffd884' : z > 18 ? '#5c94a4' : '#2c4c6c'; return T.wall[n]; }); const X = BCX + Math.round(7 * ca), Y = BCY - 24 + Math.round(7 * sa * SQ); R(INK, X - 1, Y - 13, 3, 13); R('#dcd0cc', X, Y - 13, 1, 13); R(INK, X - 4, Y - 12, 9, 3); R('#fff4c8', X - 3, Y - 11, 7, 1); R('#fc5c40', X, Y - 15, 1, 2); }]];
    parts.sort((p, q) => p[0] * sa - q[0] * sa); const at = parts.findIndex(q => !q[1]); parts.forEach((q, i) => { if (q[1] && (!part || (part === 'back' ? i < at : i > at))) q[1](); }); ring(c, BW, BH); });
}
// ---------- pelicans, set by letters ----------
const PEL = { '.': null, K: INK, w: '#fff4d8', W: '#c8bcc4', b: '#6c4c5c', B: '#4c3450', l: '#a0706c', L: '#e0a078', y: '#ffc858', o: '#e88840', O: '#a85444', e: '#120c26', k: '#1c1428', s: '#54345c', S: '#a85c98' };
const SIT = ['......KKKK..............', '.....KwwwwK.............', '....KwwwewwKKKKK........', '....KwwwwwoyyyyyyKK.....', '....KWwwwKooooooyyyK....', '.....KwwK.KKOOOOOKK.....', '.....KwwK...KKKKK.......', '....KwwK................', '....KwwKKKKKK...........', '....KWwwLLLLLKKK........', '.....KWlllllLLLLKK......', '....KbllbbbbllllLLKK....', '....KbbbbbbbbbblllLLK...', '....KBbbBBBbbbbbblllKK..', '.....KBBbbbbBBBbbbbbKK..', '......KKBBBBBBBBBKKK....', '........KKKKKKKKK.......'];
const FLY = ['..............KKK.........', '............KKLLLK........', '..........KKLLLllK........', '........KKLLlllbbK........', '.......KLllllbbbK.........', '......KLlllbbbbK....KKK...', '.....KllbbbbbbKKKKKKwwwK..', '..KKKKlbbbbblllllLwwwewKKK', '.KBbbblllllllLLLLLwwwwoyyyK'.slice(0, 27), '.KKBBbbbbbllllLLLwwwKoooKK', '...KKKBBbbbbbblllKKK.KKK..', '......KKKBBBBKKKK.........', '.........KKKK.............'];
export function pelican({ R }, x, y, kind, flip) { const M = kind === 'fly' ? FLY : SIT, oil = kind === 'oil'; M.forEach((row, j) => { for (let i = 0; i < row.length; i++) { let ch = row[i]; if (ch === '.') continue; if (oil && j > 6) ch = { w: 's', W: 'k', b: 'k', B: 'k', l: 's', L: 'S' }[ch] || ch; if (oil && j < 7 && (ch === 'W' || (ch === 'w' && (i * 3 + j) % 5 === 0))) ch = 's'; R(PEL[ch] || INK, x + (flip ? -i : i), y + j); } }); }
// ---------- the shore ----------
export function drawShore({ R }) { const r = rng(21), top = x => 247 + Math.round(Math.sin(x * 0.017 + 1) * 5 + Math.sin(x * 0.051) * 2); for (let x = 0; x < 480; x++) { const y = top(x), f = Math.round(Math.sin(x * 0.08) * 1.5); R('#54808c', x, y - 7 + f, 1, 2); R('#ffe8c0', x, y - 4 + f, 1, 2); R('#6c4c5c', x, y - 2 + f, 1, 4); R('#a86c5c', x, y + 2, 1, 5); R('#d89468', x, y + 7, 1, 40); } for (let i = 0; i < 150; i++) R(r() < 0.5 ? '#f0b880' : '#b47860', r() * 476, 258 + r() * 12, 2 + r() * 5, 1);
  for (let i = 0; i < 210; i++) { const u = r(), x = i % 2 ? u * u * 120 : 480 - u * u * 150, h = 9 + r() * 20, y = 270 + r() * 4 - 2; for (let k = 0; k < h; k++) R(k > h - 4 ? '#ffd884' : k > h / 2 ? '#5c8c6c' : '#2c5058', x + k * k / 70 * (i % 3 ? 1 : -1), y - k); } }

// ---------- pictures for the game ----------
const tex = canvasTex;
export const OILR = [10, 12, 14, 16, 18, 20, 22, 24, 26], TURNS = 32, FALLS = 12, PUFFS = [6, 9, 12, 16, 20], SY = 108, RIGX = 56;
const rad = (sh, a) => 1 + 0.13 * Math.sin(2 * a + sh * 2.1) + 0.09 * Math.sin(3 * a + sh * 1.3 + 1) + 0.04 * Math.sin(5 * a + sh);
export function cardTex(S) { return canvasTex(S, 'oil_card', 480, 270, p => { drawSky(p); smoke(p, [[70, 26, 7], [78, 22, 10], [92, 19, 13], [112, 15, 16], [136, 11, 19], [164, 6, 21], [194, 2, 22]]); drawSea(p); drawGlints(p, rng(8), true); drawRig(p, RIGX, 99); for (const [x, y, w, h, q] of FIRES) flame(p.R, RIGX + x, 99 + y, w, h, q); drawShore(p); }); }
export const FIRES = [[10, -52, 12, 40, 1], [22, -47, 9, 30, 3], [-6, -43, 8, 24, 5], [32, -37, 6, 18, 2], [-26, -55, 6, 16, 0]];
// where the hero stands on deck for a heading, and which way they look
export const crew = (S, a) => { const k = heroKey(S, S.myCls || 'knight', myTone()), sh = sheetFor(S, k), dir = (Math.round(a / (Math.PI / 4)) + 16) % 8; return { key: sh || k, frame: sh ? heroFrame(dir, 0) : undefined, x: Math.round(-6 * Math.cos(a)), y: Math.round(-6 * Math.sin(a) * SQ) - 4 }; };
// All of this is painted once by tools/shots/oilbake.mjs and kept in assets/minigames/oil.png
export const BAKED = [];
export function loadArt(S, done) {
  const go = () => { if (!S.textures.exists('oil_atlas')) return; const t = S.textures.get('oil_atlas'); for (const k in AT) if (!t.has(k)) t.add(k, 0, ...AT[k]); done(); };
  if (S.textures.exists('oil_atlas')) { go(); return; } S.load.image('oil_atlas', 'assets/minigames/oil.png'); S.load.once('complete', go); S.load.start();
}
export function paintAll(S) { const canvasTex = (s, k, ...a) => { BAKED.push(k); return tex(s, k, ...a); };
  canvasTex(S, 'oil_bg', 480, 270, p => { drawSky(p); drawSea(p); drawShore(p); });
  for (let i = 0; i < 3; i++) for (const f of [0, 1]) canvasTex(S, `oil_gl${f}${i}`, 480, 150, ({ R }) => drawGlints({ R: (c, x, y, w, h) => R(c, x, y - HZ, w, h) }, rng(20 + i), !!f));
  // the platform tips over and goes under: every step is cut off at the waterline
  canvasTex(S, 'oil_rig', 190, 112, p => drawRig(p, 80, 100)); const im = S.textures.get('oil_rig').getSourceImage();
  for (let i = 0; i < FALLS; i++) canvasTex(S, 'oil_rig' + i, 220, 118, ({ c }) => { const u = i / (FALLS - 1); c.imageSmoothingEnabled = false; c.save(); c.translate(100, 106 + u * u * 74); c.rotate(-u * 0.62); c.drawImage(im, -80, -100); c.restore(); c.clearRect(0, 107, 220, 11); });
  for (const [n, w, h] of [['a', 12, 40], ['b', 8, 25], ['c', 5, 15]]) for (let i = 0; i < 6; i++) canvasTex(S, `oil_f${n}${i}`, w * 3 + 4, h + 3, ({ R }) => flame(R, w * 1.5 + 2, h + 1, w, h * (0.86 + 0.14 * Math.sin(i * 1.05)), i * 1.047));
  PUFFS.forEach((w, i) => { canvasTex(S, 'oil_s' + i, w * 2 + 4, w * 2 + 4, ({ R }) => { for (let q = -w - 1; q <= w + 1; q++) { const e = Math.sqrt(Math.max(0, (w + 1) ** 2 - q * q)); R('#241a38', w + 2 - e, w + 2 + q, e * 2, 1); } }); canvasTex(S, 'oil_t' + i, w * 2 + 4, w * 2 + 4, ({ R }) => { const m = w * 0.8; for (let q = -m; q <= m; q++) for (let u = -m; u <= m; u++) { if (Math.hypot(u, q) > m) continue; const cut = Math.hypot(u + m * 0.42, q + m * 0.36); R(cut > m * 1.02 ? (cut > m * 1.24 ? '#a84c50' : '#6c385a') : '#38244a', w + 2 + u, w + 2 + q); } }); });
  for (let sh = 0; sh < 3; sh++) OILR.forEach((r, i) => { const w = Math.ceil(r * 1.3) + 2, h = Math.ceil(r * 1.3 * SQ) + 2; canvasTex(S, `oil_o${sh}_${i}`, w * 2, h * 2, p => drawOil(p, 0, 0, w * 2, h * 2, (x, y) => { const X = x - w, Y = (y - h) / SQ, d = Math.hypot(X, Y); return (r * rad(sh, Math.atan2(Y, X)) - d) * 0.8; })); });
  for (const w of [0, 1]) canvasTex(S, 'oil_fl' + w, 12, 11, p => drawFloat(p, 5, 5, !!w)); for (const k of ['sit', 'oil', 'fly']) canvasTex(S, 'oil_' + k, 28, 18, p => pelican(p, 1, 0, k, false)); boat(S, 0.12, 'oil_help0'); boat(S, Math.PI - 0.12, 'oil_help1'); BAKED.push('oil_help0', 'oil_help1'); for (let i = 0; i < TURNS; i++) for (const q of ['back', 'front']) { boat(S, i / TURNS * Math.PI * 2, `oil_b${i}${q}`, q); BAKED.push(`oil_b${i}${q}`); }
}

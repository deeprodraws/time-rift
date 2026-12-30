// The pictures of Last Truck South, from the still D liked (tools/stills/korea.js). The truck is a Blender model made into pixel sprites
// (tools/blender/truck.py). Light plan: one huge low light, the burning front, always on the left because the front is always north of
// the truck. Every layer of land has a cold copy and a warm copy; strips of the warm one fade in wherever the fire is near.
import { canvasTex, mixc, rng } from '../../fight/paint.js';
import { makePerson } from '../../core/people.js';
export const TILE = 960, STRIP = 60, CELL = 122, GLOWW = 760, FLAG = ['#5cc8f0', '#ffd24c', '#6ee07c', '#f078c8'];
const O = '#100b1e', NIGHT = '#0e1030', H0 = 124;
const GLOW = ['#fff0c0', '#ffd98c', '#ffb45c', '#f98644', '#dc5a42', '#a83e4c', '#752f56', '#4a2658', '#2f2054', '#1f1b48', '#15163a'];
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], TAU = Math.PI * 2 / TILE;
const tone = (C, q, x, y) => C[Math.max(0, Math.min(C.length - 1, Math.floor(q + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.34)))];
// big pictures are filled pixel by pixel straight into memory, which is many times faster than drawing small squares
const U = {}, u32 = h => U[h] || (U[h] = (255 << 24 | parseInt(h.slice(5, 7), 16) << 16 | parseInt(h.slice(3, 5), 16) << 8 | parseInt(h.slice(1, 3), 16)) >>> 0);
function bigTex(S, key, w, h, fill, after) { return canvasTex(S, key, w, h, p => { const d = p.c.createImageData(w, h), a = new Uint32Array(d.data.buffer); fill((col, x, y) => { if (x >= 0 && y >= 0 && x < w && y < h) a[y * w + x] = u32(col); }); p.c.putImageData(d, 0, 0); if (after) after(p); }); }
const noiseOf = seed => { const r = rng(seed), N = Array.from({ length: 256 }, () => r()); return v => { const i = Math.floor(v), t = v - i, k = t * t * (3 - 2 * t), a = N[i & 255], b = N[(i + 1) & 255]; return a + (b - a) * k; }; };

export const skyTex = S => bigTex(S, 'kr_sky', 480, 270, px => {
  for (let y = 0; y < 270; y++) for (let x = 0; x < 480; x++) px(tone(['#0b0d28', NIGHT, '#15163a', '#1b1a44', '#231f4e'], y / 34, x, y), x, y);
}, ({ R }) => { const r = rng(12); for (let i = 0; i < 170; i++) R(['#4a5aa4', '#8c9cdc', '#e0e8ff'][Math.floor(r() * 3)], r() * 480, r() * r() * 112); });

// the glow, the smoke and the town that burns: one picture that slides along the horizon with the front
function glow(S) {
  const cx = GLOWW / 2;
  bigTex(S, 'kr_glow', GLOWW, 150, px => { for (let y = 0; y < 140; y++) for (let x = 0; x < GLOWW; x++) { const d = Math.hypot((x - cx) / 330, (y - H0) / 128); if (d + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * 0.12 < 0.94) px(tone(GLOW, Math.pow(d, 0.8) * 11, x, y), x, y); } }, ({ R, E, A }) => {
    for (const [x0, n, lean, top, s] of [[cx - 40, 46, 160, 86, 1], [cx + 26, 36, 130, 60, 2], [cx - 92, 30, 90, 62, 3]]) {
      const q = [], g = rng(s * 7), y0 = 118; for (let i = 0; i < n; i++) { const t = i / n; q.push([x0 + lean * t * t + (g() - 0.5) * 7 * t, y0 - top * Math.pow(t, 0.72) + (g() - 0.5) * 7 * t, 2.2 + t * 13 * (t > 0.8 ? 1 - (t - 0.8) * 3 : 1) + g() * 2]); }
      for (const [x, y, a] of q) E(mixc('#8c3444', '#3a2350', Math.min(1, (y0 - y) / 58)), x - 1, y + 1.6, a, a * 0.74); for (const [x, y, a] of q) E(mixc('#54283f', '#221a42', Math.min(1, (y0 - y) / 58)), x + 0.6, y - 0.8, a * 0.94, a * 0.68);
    }
  });
  // the burning town itself stands before the mountains, in a dome of lit haze that hides their feet
  bigTex(S, 'kr_town', 420, 150, px => { for (let y = 20; y < 138; y++) for (let x = 0; x < 420; x++) { const d = Math.hypot((x - 210) / 205, (y - 130) / 104), dots = BAYER[(y & 3) * 4 + (x & 3)] / 16; if (d < 0.5 + dots * 0.5) px(tone(GLOW, Math.pow(d, 0.85) * 7.4, x, y), x, y); } }, ({ R, A }) => { const cx = 210;
    const r = rng(23), l = cx - 58; for (let x = 0; x < 116; x++) { const v = Math.max(0, Math.sin(x / 116 * Math.PI)), h = v * (7 + Math.sin(x * 0.55) * 3 + Math.sin(x * 1.27 + 1) * 3.4 + r() * 3.5) + (Math.sin(x * 0.21 + 0.6) > 0.72 ? 7 * v : 0); for (let j = 0; j < h; j++) R(j > h - 2.5 ? '#ff7c3c' : j > h * 0.5 ? '#ffb04c' : '#ffe08c', l + x, 135 - j); }
    for (const [x, w, h, roof] of [[6, 10, 4, 1], [19, 8, 6, 0], [28, 12, 7, 1], [42, 5, 13, 0], [48, 11, 5, 0], [61, 13, 8, 1], [75, 6, 5, 0], [82, 11, 7, 1], [95, 9, 4, 0], [106, 8, 3, 1]]) { const y = 138 - h; for (let q = 0; q < w; q++) { const up = roof ? Math.round((1 - Math.abs(q - w / 2) / (w / 2)) * 3) : (q * 7 % 5 > 2 ? 1 : 0); R('#2a1230', l + x + q, y - up, 1, h + up); } for (let q = 2; q < w - 2; q += 3) R('#ff9444', l + x + q, y + 2, 1, 2); }
    for (let i = 0; i < 46; i++) { const t = r(); A(t < 0.5 ? '#ffe8a0' : '#ff9850', 1 - t * 0.5, l + 6 + r() * 104 + t * t * 46, 124 - t * 62); }
  });
}
// mountains: every peak has a face to the fire and one in the shade. Snow runs down in streaks, thick at the top and gone at the foot.
function mountains(S, key, h, list, warm, cold, seed, snow) {
  const peaks = list.flatMap(p => [[p[0] - TILE, p[1], p[2], p[0]], [...p, p[0]], [p[0] + TILE, p[1], p[2], p[0]]]), noise = noiseOf(seed);
  const paint = lit3 => px => {
    for (let x = 0; x < TILE; x++) {
      let top = 999, P = null; for (const p of peaks) { const t = p[1] + Math.abs(x - p[0]) * p[2] + (noise((x - p[0]) * 0.24 + p[3] + 99) - 0.5) * Math.min(9, Math.abs(x - p[0]) * 0.5); if (t < top) { top = t; P = p; } }
      const y0 = Math.round(top);
      for (let y = Math.max(0, y0); y < h; y++) {
        const down = y - P[1], ridge = P[0] + (noise(down * 0.17 + P[3]) - 0.5) * Math.min(26, down * 0.9) + down * 0.25, lit = x < ridge, C = lit ? lit3 : cold, along = (x - P[0]) + (x > P[0] ? -1 : 1) * down * (0.55 / P[2]);
        const white = noise(along * 0.22 + P[3] * 3) * 0.75 + noise(along * 0.6 + y * 0.05) * 0.25 > 0.18 + down / snow * 0.62; px(y === y0 && (lit || x % 3) ? C[0] : C[white ? (noise(along * 0.5 + 50) > 0.6 ? 2 : 1) : 3], x, y);
      }
    }
  };
  bigTex(S, key, TILE, h, paint(cold.map((c, i) => mixc(c, '#8c98e0', [0.35, 0.16, 0.1, 0.05][i])))); bigTex(S, key + '_w', TILE, h, paint(warm));
}
function ice(S) {
  const paint = warm => px => { for (let y = 0; y < 40; y++) for (let x = 0; x < TILE; x++) px(tone(warm ? ['#ffd08c', '#f09460', '#c0646c', '#865480', '#565088', '#3a427c', '#2b356a'] : ['#5868ac', '#4c5ca0', '#44508c', '#3c4884', '#36427c', '#303c74', '#2b356a'], (warm ? 0.7 : 2) + y / 40 * (warm ? 3.2 : 3) + Math.sin(x * TAU * 9 + y * 0.3) * 0.3, x, y), x, y); };
  const more = warm => ({ A }) => { const r = rng(30); for (let i = 0; i < 260; i++) A(r() < 0.5 ? (warm ? '#ffe0a4' : '#8ca0dc') : '#222a58', 0.6, r() * (TILE - 16), 2 + r() * 34, 3 + r() * 13, 1); for (let i = 0; i < 16; i++) { let x = 10 + r() * (TILE - 40); for (let y = 2; y < 36; y++) { x += (r() - 0.5) * 5; A('#1d2550', 0.55, x, y, 1 + r() * 2, 1); } } };
  bigTex(S, 'kr_ice', TILE, 40, paint(false), more(false)); bigTex(S, 'kr_ice_w', TILE, 40, paint(true), more(true));
}
// the snowfield and the road. The picture starts at row GY.
export const GY = 164; const EDGE = x => Math.round(170 + Math.sin(x * TAU * 3 + 1) * 3 + Math.sin(x * TAU * 9)), ROAD = x => [Math.round(190 + Math.sin(x * TAU * 2) * 2), Math.round(239 + Math.sin(x * TAU * 2 + 0.6) * 2)];
function ground(S) {
  const cold = ['#a8b8ee', '#8498dc', '#6a7ec6', '#5468ae', '#425494', '#34427a', '#283362'], hot = ['#ffd0a8', '#e8a49c', '#b07ca8', '#7c62a0', '#584c8c', '#3e3c74', '#2c2c5c'], rc = ['#6474b8', '#5262a2', '#44528c', '#3a477c'], rh = ['#b8809c', '#8c6494', '#645084', '#4a4074'];
  const paint = w => px => { const C = w ? hot : cold, D = w ? rh : rc, rim = w ? '#ffd09c' : '#c4d2fc';
    for (let x = 0; x < TILE; x++) { const e = EDGE(x), [a, b] = ROAD(x), lip = Math.round(252 + Math.sin(x * TAU * 3 + 2) * 4 + Math.sin(x * TAU * 11) * 1.5);
      for (let y = e - 1; y < 270; y++) { let col; if (y === e - 1) col = '#2c3668'; else if (y === e || y === a - 1 || y === b || y === lip) col = rim; else if (y > lip) col = y < lip + 3 ? '#33407a' : '#1f2850'; else if (y >= a && y < b) { const v = (y - a) / (b - a); col = y < a + 2 ? '#29345f' : tone(D, 1.2 + v * 1.4 + Math.sin(x * TAU * 8 + y) * 0.3, x, y); } else col = tone(C, 1.5 + (y - 170) / 25 + Math.sin(x * TAU * 5 + y * 0.1) * 0.35 + Math.sin(x * TAU * 2 - y * 0.07 + 2) * 0.45, x, y); px(col, x, y - GY); } } };
  const more = w => ({ R, A, P }) => { const r = rng(17); for (let i = 0; i < 26; i++) { const x = r() * (TILE - 60), y = 175 + r() * 11, n = 14 + r() * 40; for (let q = 0; q < n; q++) { const v = Math.sin(q / n * Math.PI), Y = y - v * 3 - GY; R(w ? '#ffc8a0' : '#bccbfa', x + q, Y); A('#26315f', 0.35 * v, x + q, Y + 1, 1, 2 + v * 2); } }
    for (let i = 0; i < 280; i++) { const x = r() * (TILE - 12); A(i % 2 ? (w ? '#f0b0a0' : '#8ea0dc') : '#2c3768', 0.5, x, 194 + r() * 42 - GY, 2 + r() * 8, 1); } for (const y of [207, 212, 224, 229]) for (let x = 0; x < TILE; x++) if ((x + y * 3) % 7) A('#273060', 0.6, x, y + Math.sin(x * TAU * 4 + y) * 1.5 - GY, 1, 1);
    for (let i = 0; i < 54; i++) { const x = 6 + r() * (TILE - 20), y = 257 + r() * 6 - GY; for (let k = 0; k < 4; k++) P('#151434', [[x + k * 2, y], [x + k * 2 + 1, y], [x + k * 3 - 2 + r() * 3, y - 5 - r() * 7]]); } };
  bigTex(S, 'kr_ground', TILE, 270 - GY, paint(false), more(false)); bigTex(S, 'kr_ground_w', TILE, 270 - GY, paint(true), more(true));
}
export const LAYERS = [{ key: 'kr_mt1', y: 54, pace: 0.16, reach: 420 }, { key: 'kr_mt2', y: 92, pace: 0.28, reach: 330 }, { key: 'kr_ice', y: 136, pace: 0.55, reach: 260 }, { key: 'kr_ground', y: GY, pace: 1, reach: 230 }];

// ---------- things that stand on the snow ----------
const roofSnow = ['#d8e0ff', '#b8c8f4', '#8ea2dc', '#6478b8'];
function farm(p, x, y, w, h, dead) { // a farmhouse with a straw roof under snow and warm paper windows
  const { R, E } = p; if (!dead) for (let i = 5; i > 0; i--) E('#ffae5c', x + w / 2, y - h * 0.4, w * 0.45 + i * 5, 5 + i * 3, 0.05);
  R(O, x, y - h, w, h + 1); R('#4c3c5c', x + 1, y - h, w - 2, h); for (let q = x + 5; q < x + w - 7; q += 11) { R(O, q - 1, y - h + 3, 9, h - 4); for (let j = 0; j < h - 6; j++) R(dead ? '#2a2850' : mixc('#fff0b0', '#f49a48', j / (h - 6)), q, y - h + 4 + j, 7, 1); R('#7c4a3c', q + 3, y - h + 4, 1, h - 6); R('#7c4a3c', q, y - h + 6, 7, 1); }
  const rh = Math.round(h * 0.8); for (let j = 0; j < rh; j++) { const v = 1 - j / rh, a = (w / 2 + 3) * (j > rh - 5 ? 1 : 1 - Math.pow(Math.max(0, v - 0.25) / 0.75, 1.5) * 0.42); R(O, x + w / 2 - a - 1, y - h - rh + j + 3, a * 2 + 2, 1); for (let q = Math.ceil(-a); q < a; q++) { const s = q / a, thatch = j > rh - 5 + (q % 5 === 0 ? 1 : 0); R(thatch ? (q % 3 ? '#6c4c4c' : '#a0745c') : roofSnow[s < -0.8 + v * 0.3 ? 0 : s < 0.1 - v * 0.2 ? 1 : s < 0.62 ? 2 : 3], x + w / 2 + q, y - h - rh + j + 3); } } R(O, x + w / 2 - w * 0.31, y - h - rh + 2, w * 0.62, 1);
}
function pine({ R }, x, y, h) { for (let j = 0; j < h; j++) { const v = j / h, a = (0.8 + (j % 6) * 0.45) * (0.5 + v * 1.5); R('#141230', x - a - 1, y - h + j, a * 2 + 2, 1); R('#263058', x - a, y - h + j, a * 1.5, 1); if (j % 6 < 2) R('#9cb0e8', x - a, y - h + j, Math.max(1, a * 1.1), 1); } R(O, x - 1, y, 2, 2); }
function tree(p, x, y, len, ang, w, r) { const { R } = p, n = Math.ceil(len); let X = x, Y = y, a = ang; for (let i = 0; i < n; i++) { a += (r() - 0.5) * 0.14; X += Math.cos(a); Y += Math.sin(a); const t = Math.max(1, Math.round(w * (1 - i / n * 0.4))); R('#1a1230', X - t / 2, Y, t, 1.4); if (t > 1 || r() < 0.5) R('#c87054', X - t / 2, Y, 1, 1); if (Math.abs(Math.cos(a)) > 0.55 && t > 1) R('#a4b4e8', X, Y - Math.max(1, t / 2)); } if (len < 10) return; for (let i = 0; i < 2; i++) tree(p, X, Y, len * (0.6 + r() * 0.18), a + (i - 0.5) * 0.85 + (r() - 0.5) * 0.4, w * 0.62, r); }
// an army tent from its long side: canvas over a ridge, snow on top, lamplight in the opening
function tent(p, x, y, w, h) {
  const { R, E } = p, C = ['#a89878', '#7c7460', '#5c5c50', '#444a48', '#30383e'];
  for (let j = 0; j < h; j++) { const v = j / h, half = w / 2 - (1 - Math.min(1, v * 1.55)) * 11; R(O, x - half - 1, y - h + j, half * 2 + 2, 1); for (let q = Math.ceil(-half); q < half; q++) { const s = (q + half) / (half * 2), fold = Math.abs(((s * 6) % 1) - 0.5) > 0.42; R(v < 0.34 + Math.sin(q * 0.5) * 0.05 ? roofSnow[v < 0.1 ? 0 : s < 0.5 ? 1 : 2] : C[Math.min(4, (v > 0.66 ? 2 : 1) + (fold ? 1 : 0) + (s > 0.75 ? 1 : 0))], x + q, y - h + j); } }
  R(O, x - w / 2 + 10, y - h - 1, w - 20, 1); for (let j = 0; j < h * 0.6; j++) { const a = 1 + j * 0.42; R(O, x - a - 1, y - h * 0.6 + j, a * 2 + 2, 1); R(mixc('#fff2b8', '#f09040', j / (h * 0.6)), x - a, y - h * 0.6 + j, a * 2, 1); } void E;
}
// the flag of a camp: a big swallow-tailed cloth. The map at the bottom shows the very same one.
export function pennant(p, x, y, col, big) { const { R } = p, h = big ? 12 : 7, w = big ? 20 : 8, d = mixc(col, '#181438', 0.35); if (big) { R(O, x - 1, y - 1, 3, 62); R('#8a7c9c', x, y, 1, 60); R('#fff0c0', x - 1, y - 3, 3, 3); } else { R(O, x - 1, y - 1, 2, 14); } for (let j = 0; j < h; j++) { const cut = Math.round(Math.abs(j - (h - 1) / 2) < h * 0.28 ? (h * 0.28 - Math.abs(j - (h - 1) / 2)) * 1.6 : 0); R(O, x + 1, y + j - (j ? 0 : 1), w - cut + 1, j ? 1 : 2); R(j > h * 0.55 ? d : col, x + 1, y + j, w - cut, 1); } R(O, x + 1, y + h, w, 1); }
function camp(S, i) {
  canvasTex(S, 'kr_camp' + i, 170, 92, p => { const { R, E } = p, y = 82; for (let q = 6; q > 0; q--) E('#ffae5c', 84, y - 12, 34 + q * 8, 8 + q * 5, 0.05); tent(p, 116, y - 4, 74, 33); tent(p, 48, y, 82, 38);
    for (const [a, b] of [[92, 0], [99, 0], [95, -7]]) { R(O, a - 1, y - 8 + b, 9, 9); R('#7a5a48', a, y - 7 + b, 7, 7); R('#a88060', a, y - 7 + b, 7, 1); R('#4c3840', a, y - 4 + b, 7, 1); } R('#e0e8ff', 95, y - 15, 7, 1); pennant(p, 86, 6, FLAG[i], true); });
  canvasTex(S, 'kr_pen' + i, 12, 14, p => pennant(p, 2, 1, FLAG[i], false));
}
export function paintBack(S) {
  glow(S);
  mountains(S, 'kr_mt1', 84, [[60, 34, 0.62], [142, 14, 0.62], [226, 32, 0.55], [300, 6, 0.6], [384, 24, 0.6], [470, 36, 0.6], [548, 18, 0.6], [640, 32, 0.55], [716, 10, 0.62], [806, 26, 0.58], [898, 16, 0.6]], ['#ffd49c', '#d4745c', '#b05860', '#643454'], ['#7870b0', '#4c4888', '#403c78', '#2a2656'], 3, 74);
  mountains(S, 'kr_mt2', 46, [[40, 22, 0.42], [118, 12, 0.44], [190, 22, 0.4], [262, 14, 0.42], [350, 8, 0.44], [430, 20, 0.4], [520, 12, 0.42], [600, 22, 0.4], [690, 10, 0.44], [776, 20, 0.4], [860, 12, 0.42], [930, 22, 0.42]], ['#ffb080', '#984e5c', '#743e58', '#341f48'], ['#6068a8', '#343c74', '#2c3266', '#1b1e46'], 8, 40);
  ice(S); for (const L of LAYERS.slice(0, 3)) strips(S, L.key);
}
const strips = (S, key) => { const t = S.textures.get(key + '_w'), h = t.getSourceImage().height; if (!t.has('s0')) for (let i = 0; i < TILE / STRIP; i++) t.add('s' + i, 0, i * STRIP, 0, STRIP, h); };
export const FOLK = 5;
export function paintFront(S) {
  ground(S); strips(S, 'kr_ground'); for (let i = 0; i < 4; i++) camp(S, i);
  canvasTex(S, 'kr_farm0', 76, 44, p => farm(p, 13, 38, 48, 15)); canvasTex(S, 'kr_farm1', 60, 36, p => farm(p, 14, 31, 32, 12));
  canvasTex(S, 'kr_pines', 60, 60, p => { pine(p, 14, 54, 34); pine(p, 44, 56, 46); pine(p, 29, 57, 24); }); canvasTex(S, 'kr_tree', 90, 92, p => tree(p, 44, 90, 30, -1.5, 6, rng(11)));
  // the old border: a striped bar across the way, standing open, with its hut
  const post = (key, a, b, words) => canvasTex(S, key, 60, 70, p => { const { R } = p; R(O, 24, 22, 5, 46); R('#8a7c9c', 25, 22, 3, 45); for (let j = 0; j < 45; j += 10) R(b, 25, 23 + j, 3, 5); R(O, 1, 4, 56, 20); R(a, 2, 5, 54, 18); R(mixc(a, '#ffffff', 0.35), 2, 5, 54, 1); void words; }); post('kr_post_b', '#4a3c5c', '#f0e8e0'); post('kr_post_c', '#7c2c3c', '#ffd24c');
  makePerson(S, 'kr_p0', { skin: 'tan', tunic: '#e4dccc', legs: '#b8b0ac', hat: 'cap', hatCol: '#4a3c44', moustache: '#2a2024', sash: '#6c5850' }); makePerson(S, 'kr_p1', { skin: 'fair', robe: '#a83c48', top: '#efe6d8', hat: 'scarf', hatCol: '#f0e8dc' }); makePerson(S, 'kr_p2', { skin: 'fair', tunic: '#3c7088', legs: '#5c4c58', hat: 'cap', hatCol: '#d89a3c', kid: true }); makePerson(S, 'kr_p3', { skin: 'tan', robe: '#e8e2d6', hat: 'scarf', hatCol: '#8c7c94' }); makePerson(S, 'kr_p4', { skin: 'fair', robe: '#3c8c78', top: '#f0d8c8', hat: 'scarf', hatCol: '#e08c9c' });
  for (const [k, pts, w] of [[0, [[2, 15], [4, 11], [9, 8], [15, 7], [21, 7], [28, 11], [32, 15]], 0.36], [1, [[3, 15], [5, 10], [9, 6], [14, 5], [18, 6], [22, 10], [27, 10], [31, 15]], 0.3], [2, [[1, 15], [3, 12], [8, 11], [13, 7], [20, 6], [27, 8], [31, 11], [33, 15]], 0.33]]) canvasTex(S, 'kr_rock' + k, 36, 18, p => {
    const { R } = p, top = x => { for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) { const [a, b] = pts[i - 1], [c, d] = pts[i]; return b + (d - b) * (x - a) / (c - a); } return 15; }, r = rng(k + 3);
    for (let x = pts[0][0]; x <= pts[pts.length - 1][0]; x++) { const t = Math.round(top(x)), slope = top(x + 1) - top(x - 1), cap = Math.round((15 - t) * w + r() * 1.5); R(O, x, t - 1, 1, 18 - t); for (let y = t; y < 16; y++) R(y < t + cap ? (slope < 0 ? '#dce6ff' : '#a4b6ee') : slope < -0.2 ? '#8c88b4' : slope < 0.7 ? '#605c8c' : '#423e6c', x, y); if (slope < 0) R('#ffd0a8', x, t); } R(O, 1, 16, 33, 1); });
  canvasTex(S, 'kr_bundle', 15, 12, ({ R }) => { for (let j = 0; j < 9; j++) { const v = (j + 0.5) / 4.5 - 1, a = 6 * Math.sqrt(1 - v * v * 0.8); R(O, 7 - a - 1, 2 + j, a * 2 + 2, 1); for (let q = Math.ceil(-a); q < a; q++) R(q / a < -0.4 ? '#ffe0b0' : q / a < 0.35 ? '#c88c88' : '#84587c', 7 + q, 2 + j); } R(O, 4, 1, 6, 1); R(O, 4, 11, 6, 1); R('#fff0d0', 6, 0, 2, 2); });
  // the light of a lantern on the snow, and the beam of the truck
  canvasTex(S, 'kr_lamp', 100, 50, ({ E }) => { for (let i = 6; i > 0; i--) E('#ffb860', 50, 30, i * 8, i * 3.2, 0.07); });
  canvasTex(S, 'kr_beam', 170, 64, ({ A }) => { for (let x = 0; x < 164; x++) for (let y = -26; y < 26; y++) { const h = 4 + x * 0.17, v = Math.abs(y) / h; if (v > 1) continue; const q = (1 - v * v) * (1 - x / 164) ** 0.8 * 3.2, i = Math.floor(q + BAYER[((y + 32) & 3) * 4 + (x & 3)] / 16 * 0.5); if (i > 0) A(i > 2 ? '#fff0bc' : '#ffd890', [0, 0.14, 0.3, 0.46][Math.min(3, i)], x, 32 + y); } });
  canvasTex(S, 'kr_shade', 110, 24, ({ E }) => { E('#141a40', 55, 12, 50, 9, 0.6); });
  // where a shell will land: a ring that closes in
  for (let k = 0; k < 4; k++) canvasTex(S, 'kr_aim' + k, 76, 26, ({ A, E }) => { E('#5c1830', 38, 13, 34, 10, 0.35); const w = 35 - k * 8; for (const [m, col] of [[1, '#1a0e24'], [0, '#ff5a48']]) for (let t = 0; t < 6.28; t += 0.02) A(col, 1, 38 + Math.cos(t) * w, 13 + Math.sin(t) * w * 0.3 + m); A('#ffd0a0', 1, 36, 13, 5, 1); A('#ffd0a0', 1, 38, 12, 1, 3); });
  for (let k = 0; k < 7; k++) canvasTex(S, 'kr_bang' + k, 90, 84, ({ R, E }) => { const r = rng(5), v = (k + 1) / 7, up = Math.sin(Math.min(1, v * 1.25) * Math.PI * 0.6), y = 76; E('#ffb060', 45, y, 34 * v, 7 * v, (1 - v) * 0.8);
    if (k < 3) { const q = [15, 22, 18][k]; for (const [m, c] of [[1.25, '#c84838'], [1, '#ff8c40'], [0.72, '#ffd070'], [0.42, '#fffbe4']]) { E(c, 45, y - q * 0.7, q * m, q * m * 0.95); for (let i = 0; i < 9; i++) { const a = -0.15 - i / 8 * 2.84; E(c, 45 + Math.cos(a) * q * m * 0.9, y - q * 0.7 + Math.sin(a) * q * m * (0.8 + (i % 2) * 0.35), q * m * 0.34, q * m * 0.34); } } }
    for (let i = 0; i < (k < 2 ? 0 : 24); i++) { const a = -0.2 - r() * 2.75, d = (16 + r() * 44) * up, s = (7 - i * 0.14) * (v < 0.6 ? 0.7 + v * 0.6 : 1.7 - v * 1.4), X = 45 + Math.cos(a) * d * 0.6, Y = y + Math.sin(a) * d; if (s > 0.6) { E(O, X, Y, s + 1, s + 1); E(v < 0.5 ? ['#d86040', '#8c3c50', '#54305c'][i % 3] : ['#54406c', '#3c3058', '#6c5078'][i % 3], X, Y, s, s); if (v < 0.5 && i % 3 === 0) E('#ffb860', X - s * 0.2, Y - s * 0.2, s * 0.5, s * 0.5); } }
    for (let i = 0; i < 30; i++) { const a = -0.2 - r() * 2.75, d = (26 + r() * 46) * up; R(i % 3 ? '#dce6ff' : '#8498dc', 45 + Math.cos(a) * d * 0.7, y + Math.sin(a) * d + v * v * 18, 2, 2); } });
  canvasTex(S, 'kr_hole', 50, 16, ({ E }) => { E('#8498dc', 25, 8, 23, 6.5); E('#1c1e44', 25, 8.5, 19, 4.6); E('#2c2c5c', 24, 9.5, 14, 2.6); });
  // the front itself: flames along the whole width of the road, and a wall of smoke behind them
  for (let k = 0; k < 4; k++) canvasTex(S, 'kr_fire' + k, 34, 46, ({ R }) => { for (let x = 1; x < 33; x++) { const v = Math.sin(x / 34 * Math.PI), h = v * (20 + Math.sin(x * 0.7 + k * 1.57) * 9 + Math.sin(x * 1.5 - k * 3.1) * 7 + 5); for (let j = 0; j < h; j++) { const q = j / h; R(q > 0.88 ? '#a83a44' : q > 0.62 ? '#ff7038' : q > 0.3 ? '#ffb04c' : '#fff0a8', x, 45 - j); } } });
  bigTex(S, 'kr_wall', 260, 150, px => { const n = noiseOf(4), m = noiseOf(9); for (let y = 0; y < 150; y++) for (let x = 0; x < 260; x++) { const lump = n(x * 0.05 + y * 0.03) * 0.5 + m(y * 0.07 - x * 0.02) * 0.35 + n(x * 0.12 - y * 0.1 + 60) * 0.25, solid = (258 - x) / 120 - Math.max(0, 56 - y) / 22 + lump * 0.8 - 0.5; if (solid < BAYER[(y & 3) * 4 + (x & 3)] / 16 * 0.6 + 0.2) continue; px(tone(['#ff9c50', '#d85c44', '#94404e', '#5c3054', '#3c2650', '#282048', '#1c1a40'], (1 - y / 150) * 4.4 + lump * 2.2 + Math.max(0, Math.min(1.6, (190 - x) / 80)), x, y), x, y); } });
  // the first light of day, for the end
  bigTex(S, 'kr_dawn', 480, 150, px => { for (let y = 0; y < 140; y++) for (let x = 0; x < 480; x++) { const d = Math.hypot((x - 400) / 420, (y - 134) / 150); px(tone(['#ffe8c0', '#ffd0a0', '#f8b094', '#dc9094', '#b07c9c', '#8470a4', '#6068a4', '#485a98'], d * 8.4, x, y), x, y); } });
  // the map at the bottom
  canvasTex(S, 'kr_map', 356, 20, ({ R }) => { R(O, 0, 0, 356, 20); const at = q => 2 + q / 3260 * 352, a = at(210), b = at(1350); R('#7c2c3c', 2, 2, a - 2, 16); R('#5a4a80', a, 2, b - a, 16); R('#40609c', b, 2, 354 - b, 16); for (const [x, w] of [[2, a - 2], [a, b - a], [b, 354 - b]]) { R('#ffffff', x, 2, w, 1); } R('#f0e8e0', b, 2, 1, 16); R('#ffd24c', a, 2, 1, 16); });
  canvasTex(S, 'kr_mfire', 11, 16, ({ R }) => { for (let x = 0; x < 11; x++) { const h = 5 + Math.sin(x / 10 * Math.PI) * 9 - (x % 3 === 0 ? 3 : 0); R('#ff7038', x, 15 - h, 1, h); R('#ffd060', x, 15 - h * 0.6, 1, h * 0.6); } }); canvasTex(S, 'kr_mheat', 352, 16, ({ A }) => { A('#ff6a38', 0.62, 0, 0, 352, 16); });
  canvasTex(S, 'kr_mtruck', 18, 11, ({ R }) => { R(O, 0, 1, 11, 8); R('#a8704c', 1, 2, 9, 5); R('#7a5048', 1, 4, 9, 1); R(O, 10, 0, 8, 9); R('#7c9460', 11, 1, 4, 7); R('#ffd890', 12, 2, 3, 2); R('#64804e', 15, 4, 2, 4); R('#fffbe6', 17, 5, 1, 2); for (const x of [2, 7, 13]) { R(O, x, 7, 4, 4); R('#8a80a0', x + 1, 8, 2, 2); } });
}
export function loadSprites(S, done) {
  const go = () => { if (!S.textures.exists('korea_truck')) return; const t = S.textures.get('korea_truck'); if (!t.has('t0')) for (let i = 0; i < 24; i++) { const x = i % 8 * CELL, y = Math.floor(i / 8) * CELL; t.add('t' + i, 0, x, y, CELL, CELL); t.add('o' + i, 0, x, y + CELL * 3, CELL, CELL); } done(); };
  if (S.textures.exists('korea_truck')) { go(); return; } S.load.image('korea_truck', 'assets/minigames/korea-truck.png'); S.load.once('complete', go); S.load.start();
}

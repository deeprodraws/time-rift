// One still picture, not used by the game yet: Last Truck South (Korea, winter 1950, chapter 29). D judges it first.
// Light plan: one huge low light, the burning front behind the mountains on the left. Blue snow, thin warm edges on whatever faces the fire,
// and two small warm lights of our own: the headlights and the farmhouse windows. The truck is a Blender sprite (tools/blender/truck.py).
import { canvasTex, mixc, rng } from '../../src/fight/paint.js';
import { makePerson } from '../../src/core/people.js';
const O = '#100b1e', FIRE = [128, 124], CELL = 122;
const GLOW = ['#fff0c0', '#ffd98c', '#ffb45c', '#f98644', '#dc5a42', '#a83e4c', '#752f56', '#4a2658', '#2f2054', '#1f1b48', '#15163a', '#0e1030'];
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const pickTone = (C, q, x, y) => C[Math.max(0, Math.min(C.length - 1, Math.floor(q + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.34)))];
const near = (x, r) => Math.max(0, 1 - Math.abs(x - FIRE[0]) / r);

function sky({ R, E }) {
  const r = rng(12);
  for (let y = 0; y < 150; y++) for (let x = 0; x < 480; x++) { const d = Math.hypot((x - FIRE[0]) / 262, (y - FIRE[1]) / 122); R(pickTone(GLOW, Math.pow(d, 0.8) * 10.6, x, y), x, y); }
  for (let i = 0; i < 120; i++) { const x = r() * 480, y = r() * r() * 92; if (Math.hypot((x - FIRE[0]) / 262, (y - FIRE[1]) / 122) > 0.82) R(['#4a5aa4', '#8c9cdc', '#e0e8ff'][Math.floor(r() * 3)], x, y); }
  // smoke leaning away on the wind, its underside lit
  for (const [x0, y0, n, lean, top, s] of [[92, 118, 46, 150, 84, 1], [150, 116, 34, 120, 58, 2], [46, 120, 30, 90, 62, 3]]) {
    const q = [], g = rng(s * 7); for (let i = 0; i < n; i++) { const t = i / n; q.push([x0 + lean * t * t + (g() - 0.5) * 7 * t, y0 - top * Math.pow(t, 0.72) + (g() - 0.5) * 7 * t, 2.2 + t * 13 * (t > 0.8 ? 1 - (t - 0.8) * 3 : 1) + g() * 2]); }
    for (const [x, y, a] of q) E(mixc('#8c3444', '#3a2350', Math.min(1, (y0 - y) / 58)), x - 1, y + 1.6, a, a * 0.74);
    for (const [x, y, a] of q) E(mixc('#54283f', '#221a42', Math.min(1, (y0 - y) / 58)), x + 0.6, y - 0.8, a * 0.94, a * 0.68);
  }
}
// mountains: every peak has a face to the fire and a face in the shade, parted by a crooked ridge. Snow lies in streaks that run down
// the slope, thick at the top and gone at the foot. The farther from the fire, the less of its color a face has.
function mountains({ R }, peaks, base, warm, cold, seed, snow) {
  const r = rng(seed), N = Array.from({ length: 400 }, () => r()), noise = v => { const i = Math.floor(v), t = v - i, k = t * t * (3 - 2 * t), at = q => N[((q % 400) + 400) % 400]; return at(i) + (at(i + 1) - at(i)) * k; }, WARM = warm.map((c, i) => [0, 1, 2, 3, 4, 5].map(k => mixc(c, cold[i], k / 5)));
  for (let x = 0; x < 480; x++) {
    let top = 999, P = null; for (const p of peaks) { const t = p[1] + Math.abs(x - p[0]) * p[2] + (noise(x * 0.24 + p[0]) - 0.5) * Math.min(9, Math.abs(x - p[0]) * 0.5); if (t < top) { top = t; P = p; } }
    const y0 = Math.round(top); if (y0 > base) continue; const side = P[0] < FIRE[0] ? 1 : -1, far = Math.min(5, Math.floor(Math.max(0, Math.abs(x - FIRE[0]) - 60) / 58));
    for (let y = y0; y <= base; y++) {
      const down = y - P[1], ridge = P[0] + (noise(down * 0.17 + P[0]) - 0.5) * Math.min(26, down * 0.9) - side * down * 0.25, lit = (x - ridge) * side > 0, C = lit ? WARM.map(q => q[far]) : cold;
      const along = (x - P[0]) + (x > P[0] ? -1 : 1) * down * (0.55 / P[2]), white = noise(along * 0.22 + P[0] * 3) * 0.75 + noise(along * 0.6 + y * 0.05) * 0.25 > 0.18 + down / snow * 0.62;
      R(y === y0 && (lit || x % 3) ? C[0] : C[white ? (noise(along * 0.5 + 50) > 0.6 ? 2 : 1) : 3], x, y);
    }
  }
}
// the town that burns on the horizon: black broken walls, tongues of flame behind them, sparks going up
function burning({ R, A }) {
  const r = rng(23); for (let x = 74; x < 190; x++) { const v = Math.max(0, Math.sin((x - 74) / 116 * Math.PI)), h = v * (7 + Math.sin(x * 0.55) * 3 + Math.sin(x * 1.27 + 1) * 3.4 + r() * 3.5) + (Math.sin(x * 0.21 + 0.6) > 0.72 ? 7 * v : 0); for (let j = 0; j < h; j++) R(j > h - 2.5 ? '#ff7c3c' : j > h * 0.5 ? '#ffb04c' : '#ffe08c', x, 135 - j); }
  for (const [x, w, h, roof] of [[80, 10, 4, 1], [93, 8, 6, 0], [102, 12, 7, 1], [116, 5, 13, 0], [122, 11, 5, 0], [135, 13, 8, 1], [149, 6, 5, 0], [156, 11, 7, 1], [169, 9, 4, 0], [180, 8, 3, 1]]) { const y = 138 - h; for (let q = 0; q < w; q++) { const up = roof ? Math.round((1 - Math.abs(q - w / 2) / (w / 2)) * 3) : (q * 7 % 5 > 2 ? 1 : 0); R('#2a1230', x + q, y - up, 1, h + up); } for (let q = 2; q < w - 2; q += 3) R('#ff9444', x + q, y + 2, 1, 2); }
  R('#2a1230', 70, 136, 124, 2); for (let i = 0; i < 46; i++) { const t = r(), x = 80 + r() * 104 + t * t * 46; A(t < 0.5 ? '#ffe8a0' : '#ff9850', 1 - t * 0.5, x, 124 - t * 62); }
}
function river({ R, A }) {
  const r = rng(30); for (let y = 136; y < 172; y++) for (let x = 0; x < 480; x++) { const w = near(x, 150 + (y - 136) * 2), q = (y - 136) / 36; R(pickTone(['#ffc47c', '#e47c58', '#a4526a', '#645084', '#44508c', '#36427c', '#2b356a'], 5.6 - w * (5.2 - q * 2.2) + q * 0.6, x, y), x, y); }
  for (let i = 0; i < 150; i++) { const y = 138 + r() * 32, x = r() * 480, w = near(x, 130); A(r() < 0.5 ? (w > 0.35 ? '#ffe0a4' : '#8ca0dc') : '#222a58', 0.6, x, y, 3 + r() * 15, 1); }
  for (let i = 0; i < 9; i++) { let x = r() * 480, y = 139; for (; y < 168; y++) { x += (r() - 0.5) * 5; A('#1d2550', 0.55, x, y, 1 + r() * 2, 1); } }   // cracks
}
const roofSnow = ['#ffcf9c', '#b8c8f4', '#8ea2dc', '#6478b8'];
function farm(p, x, y, w, h) { // a farmhouse with a round straw roof under snow and warm paper windows
  const { R, E } = p; for (let i = 5; i > 0; i--) E('#ffae5c', x + w / 2, y - h * 0.4, w * 0.45 + i * 7, 6 + i * 4, 0.05);
  R(O, x, y - h, w, h + 1); R('#4c3c5c', x + 1, y - h, w - 2, h); R('#6c506c', x + 1, y - h + 4, 1, h - 4); for (let q = x + 5; q < x + w - 7; q += 11) { R(O, q - 1, y - h + 3, 9, h - 4); for (let j = 0; j < h - 6; j++) R(mixc('#fff0b0', '#f49a48', j / (h - 6)), q, y - h + 4 + j, 7, 1); R('#9c5a3c', q + 3, y - h + 4, 1, h - 6); R('#9c5a3c', q, y - h + 6, 7, 1); }
  const rh = Math.round(h * 0.8); for (let j = 0; j < rh; j++) { const v = 1 - j / rh, a = (w / 2 + 3) * (j > rh - 5 ? 1 : 1 - Math.pow(Math.max(0, v - 0.25) / 0.75, 1.5) * 0.42); R(O, x + w / 2 - a - 1, y - h - rh + j + 3, a * 2 + 2, 1); for (let q = Math.ceil(-a); q < a; q++) { const s = q / a, thatch = j > rh - 5 + (q % 5 === 0 ? 1 : 0); R(thatch ? (q % 3 ? '#6c4c4c' : '#a0745c') : roofSnow[s < -0.86 + v * 0.3 ? 0 : s < 0.1 - v * 0.2 ? 1 : s < 0.62 ? 2 : 3], x + w / 2 + q, y - h - rh + j + 3); } } R(O, x + w / 2 - w * 0.31, y - h - rh + 2, w * 0.62, 1);
}
function tree(p, x, y, len, ang, w, r, side) { // a bare tree, snow on top of its boughs, fire on one edge
  const { R } = p, n = Math.ceil(len); let X = x, Y = y, a = ang; for (let i = 0; i < n; i++) { a += (r() - 0.5) * 0.14; X += Math.cos(a); Y += Math.sin(a); const t = Math.max(1, Math.round(w * (1 - i / n * 0.4))); R('#1a1230', X - t / 2, Y, t, 1.4); if (t > 1 || r() < 0.5) R(side > 0 ? '#e08050' : '#c87054', X + (side > 0 ? t / 2 - 1 : -t / 2), Y, 1, 1); if (Math.abs(Math.cos(a)) > 0.55 && r() < 0.7) t > 1 && R('#a4b4e8', X, Y - Math.max(1, t / 2)); }
  if (len < 12) return; const k = 2; for (let i = 0; i < k; i++) tree(p, X, Y, len * (0.6 + r() * 0.18), a + (i - (k - 1) / 2) * 0.85 + (r() - 0.5) * 0.4, w * 0.62, r, side);
}
function pines({ R }, x, y, h, warm) { for (let j = 0; j < h; j++) { const v = j / h, a = (0.8 + (j % 6) * 0.45) * (0.5 + v * 1.5); R('#141230', x - a - 1, y - h + j, a * 2 + 2, 1); R('#263058', x - a, y - h + j, a * 1.5, 1); if (j % 6 < 2) R('#9cb0e8', x - a, y - h + j, Math.max(1, a * 1.1), 1); if (warm) R('#f0a070', x - a, y - h + j); } R(O, x - 1, y, 2, 2); }

const EDGE = x => 170 + Math.sin(x * 0.017 + 1) * 3 + Math.sin(x * 0.06) * 1;                       // where the river bank begins
const ROAD = x => [193 + Math.sin(x * 0.011) * 3 + x * 0.012, 229 + Math.sin(x * 0.012 + 0.6) * 3 + x * 0.016];
function snowfield({ R, A, E }) {
  const r = rng(17), C = ['#a8b8ee', '#8498dc', '#6a7ec6', '#5468ae', '#425494', '#34427a', '#283362'];
  for (let x = 0; x < 480; x++) { const e = Math.round(EDGE(x)); for (let y = e; y < 270; y++) { const soft = Math.sin(x * 0.03 + y * 0.1) * 0.35 + Math.sin(x * 0.011 - y * 0.07 + 2) * 0.45, q = 1.5 + (y - 170) / 25 + soft + Math.abs(x - 250) / 320; R(pickTone(C, q, x, y), x, y); } R(near(x, 210) > 0 ? mixc('#c8d4ff', '#ffc890', Math.min(1, near(x, 210) * 1.8)) : '#c8d4ff', x, e); R('#2c3668', x, e - 1); }
  // drifts: a lit crest and a soft blue shadow under it
  for (let i = 0; i < 34; i++) { const x = r() * 480, y = 177 + r() * 88, w = 14 + r() * 44, [a, b] = ROAD(x); if (y > a - 5 && y < b + 6) continue; for (let q = 0; q < w; q++) { const v = Math.sin(q / w * Math.PI), Y = y - v * 3; R(near(x + q, 200) > 0.15 ? '#f4b490' : '#bccbfa', x + q, Y); A('#26315f', 0.35 * v, x + q, Y + 1, 1, 2 + v * 2); } }
  // the road: packed snow, darker than the field, with a bank on each side
  for (let x = 0; x < 480; x++) { const [a, b] = ROAD(x).map(Math.round); for (let y = a; y < b; y++) { const v = (y - a) / (b - a); R(pickTone(['#6072b4', '#5060a0', '#44528c', '#3a477c'], 1.2 + v * 1.4 + Math.sin(x * 0.05 + y) * 0.3, x, y), x, y); } R('#29345f', x, a, 1, 2); R(near(x, 230) > 0.1 ? '#f8b88c' : '#c4d2fc', x, a - 1); R(near(x, 230) > 0.1 ? '#f8b88c' : '#c4d2fc', x, b); R('#8ea2e0', x, b + 1, 1, 2); }
  for (let i = 0; i < 140; i++) { const x = r() * 480, [a, b] = ROAD(x); A(i % 2 ? '#8ea0dc' : '#2c3768', 0.5, x, a + 3 + r() * (b - a - 5), 2 + r() * 8, 1); }
  for (const v of [0.4, 0.72]) for (let x = 0; x < 214; x++) { const [a, b] = ROAD(x), y = Math.round(a + (b - a) * v); R('#273060', x, y, 1, 3); R(x < 200 ? '#d89080' : '#8ea0dc', x, y + 3); if (x % 4 === 0) R('#4a588e', x, y + 1); }
  void E;
}
const tinted = (S, key, col, a, frame) => { const f = S.textures.getFrame(key, frame), c = document.createElement('canvas'); c.width = f.cutWidth; c.height = f.cutHeight; const x = c.getContext('2d'); x.drawImage(f.source.image, f.cutX, f.cutY, f.cutWidth, f.cutHeight, 0, 0, f.cutWidth, f.cutHeight); x.globalCompositeOperation = 'source-atop'; x.globalAlpha = a; x.fillStyle = col; x.fillRect(0, 0, c.width, c.height); return c; };
function bundle({ R }, x, y, w, h, C) { for (let j = 0; j < h; j++) { const v = (j + 0.5) / h * 2 - 1, a = w / 2 * Math.sqrt(1 - v * v * 0.8); R(O, x - a - 1, y + j, a * 2 + 2, 1); for (let q = Math.ceil(-a); q < a; q++) R(C[q / a < -0.4 ? 0 : q / a < 0.35 ? 1 : 2], x + q, y + j); } R(O, x - w * 0.3, y - 1, w * 0.6, 1); R(O, x - w * 0.36, y + h, w * 0.72, 1); R(C[2], x - 1, y + 1, 1, h - 2); }

export async function still(S) {
  if (!S.textures.exists('korea_truck')) await new Promise(ok => { S.load.image('korea_truck', 'assets/minigames/korea-truck.png'); S.load.once('complete', ok); S.load.start(); });
  makePerson(S, 'kr_pa', { skin: 'tan', tunic: '#e4dccc', legs: '#b8b0ac', hat: 'cap', hatCol: '#4a3c44', moustache: '#2a2024', sash: '#6c5850' }); makePerson(S, 'kr_ma', { skin: 'fair', robe: '#a83c48', top: '#efe6d8', hat: 'scarf', hatCol: '#f0e8dc' }); makePerson(S, 'kr_kid', { skin: 'fair', tunic: '#3c7088', legs: '#5c4c58', hat: 'cap', hatCol: '#d89a3c', kid: true }); makePerson(S, 'kr_old', { skin: 'tan', robe: '#e8e2d6', hat: 'scarf', hatCol: '#8c7c94' });
  canvasTex(S, 'still_korea', 480, 270, p => {
    const { R, A, E, P, c } = p, r = rng(3); sky(p);
    mountains(p, [[-8, 80, 0.7], [42, 100, 0.62], [216, 94, 0.62], [268, 72, 0.62], [326, 86, 0.55], [384, 60, 0.6], [452, 76, 0.6]], 138, ['#ffcf98', '#c8685c', '#a45060', '#5c3054'], ['#7870b0', '#4c4888', '#403c78', '#2a2656'], 3, 74);
    mountains(p, [[-4, 108, 0.5], [40, 122, 0.4], [200, 124, 0.4], [250, 110, 0.44], [304, 116, 0.4], [350, 108, 0.42], [424, 102, 0.44], [486, 106, 0.42]], 140, ['#ffb080', '#84485c', '#683a58', '#301f48'], ['#6068a8', '#343c74', '#2c3266', '#1b1e46'], 8, 40);
    burning(p); river(p); for (const [x, y, h] of [[300, 138, 12], [308, 139, 16], [317, 138, 13], [460, 139, 17], [470, 140, 21], [449, 138, 12]]) pines(p, x, y, h, true);
    // people walking away over the ice, small and dark against the fire
    for (const [x, h, load] of [[178, 10, 1], [186, 9, 0], [191, 6, 0], [203, 10, 2], [212, 9, 1], [226, 10, 0], [232, 6, 0], [241, 9, 2]]) { const y = 160, K = '#1c1434'; R(K, x, y - h, 2, 2); R(K, x - 1, y - h + 2, 4, h - 4); R(K, x - 1, y - 2, 1, 2); R(K, x + 2, y - 2, 1, 2); if (load === 1) R(K, x + 2, y - h + 1, 3, 4); if (load === 2) R(K, x - 1, y - h - 2, 4, 2); R('#ffb478', x - 1, y - h + 2, 1, h - 4); R('#ffb478', x, y - h); A('#1a1a44', 0.45, x, y, 10, 1); }
    snowfield(p); farm(p, 398, 190, 46, 15); farm(p, 360, 184, 28, 11); for (const [x, y, h] of [[466, 192, 40], [452, 188, 27], [476, 198, 48], [350, 184, 22]]) pines(p, x, y, h, false);
    // headlights on the snow: one long pool, brighter near the truck
    const tx = 196, ty = 138; for (let x = 0; x < 164; x++) for (let y = -26; y < 26; y++) { const h = 4 + x * 0.17, v = Math.abs(y) / h; if (v > 1) continue; const q = (1 - v * v) * (1 - x / 164) ** 0.8 * 3.2, i = Math.floor(q + BAYER[((ty + y) & 3) * 4 + (x & 3)] / 16 * 0.5); if (i > 0) A(i > 2 ? '#fff0bc' : '#ffd890', [0, 0.16, 0.34, 0.52][Math.min(3, i)], tx + 100 + x, ty + 78 + x * 0.09 + y); }
    A('#141a40', 0.55, tx + 2, ty + 83, 88, 3); E('#141a40', tx + 62, ty + 85, 52, 7, 0.6);                    // shade under the truck
    for (const [x, y, w] of [[tx - 6, ty + 78, 9], [tx - 15, ty + 77, 8], [tx - 26, ty + 80, 10], [tx - 38, ty + 80, 7]]) { E('#8a7cae', x, y, w, w * 0.6, 0.75); E('#f0b8a0', x - 2, y - 1, w * 0.7, w * 0.36, 0.8); }   // snow off the wheels
    c.drawImage(S.textures.get('korea_truck').getSourceImage(), CELL, 0, CELL, CELL, tx, ty, CELL, CELL);
    // riders stand in the bed: only what shows over the near side
    c.save(); c.beginPath(); c.moveTo(tx, ty - 20); c.lineTo(tx + 48, ty - 20); c.lineTo(tx + 48, ty + 51); c.lineTo(tx + 13, ty + 47); c.lineTo(tx, ty + 45); c.clip();
    const on = (key, x, y, col = '#2c2c6c', a = 0.32, fr) => { const im = tinted(S, key, col, a, fr); c.drawImage(im, Math.round(x - im.width / 2), Math.round(y - im.height)); };
    on('kr_old', tx + 29, ty + 60); on('kr_kid', tx + 40, ty + 63); c.restore();
    const cx = 412; for (const [x, w] of [[cx - 26, 11], [cx, 11], [cx + 19, 8]]) { E('#1a2048', x + 6, 234, w + 4, 3, 0.6); }
    bundle(p, cx - 35, 211, 13, 14, ['#e8c08c', '#a87c64', '#6c4c54']); on('kr_pa', cx - 26, 235, '#3c2c5c', 0.2); on('kr_ma', cx, 236, '#3c2c5c', 0.2); on('kr_kid', cx + 19, 236, '#3c2c5c', 0.2); bundle(p, cx, 201, 15, 8, ['#ffe0b0', '#c88c88', '#84587c']);
    window.__hero = Object.keys(S.textures.list).filter(k => /hero/.test(k)); const hk = window.__hero.find(k => /knight.*_8/.test(k)); if (hk) { c.save(); c.beginPath(); c.moveTo(tx, ty - 20); c.lineTo(tx + 48, ty - 20); c.lineTo(tx + 48, ty + 51); c.lineTo(tx + 13, ty + 47); c.lineTo(tx, ty + 45); c.clip(); on(hk, tx + 16, ty + 58, '#2c2c6c', 0.18, 0); c.restore(); }
    // near things, dark, to frame it
    tree(p, 10, 256, 66, -1.42, 9, rng(11), 1); for (let x = 0; x < 480; x++) { const y = Math.round(252 + Math.sin(x * 0.02 + 2) * 5 + Math.sin(x * 0.07) * 1.5); R('#1f2850', x, y, 1, 270 - y); R(near(x, 170) > 0.1 ? '#d88c78' : '#7488cc', x, y); R('#33407a', x, y + 1, 1, 2); }
    for (let i = 0; i < 26; i++) { const x = r() * 480, y = 254 + r() * 6; for (let k = 0; k < 4; k++) P('#151434', [[x + k * 2, y], [x + k * 2 + 1, y], [x + k * 3 - 2 + r() * 3, y - 5 - r() * 7]]); }
    for (let i = 0; i < 150; i++) { const x = r() * 480, y = r() * 262, w = near(x, 180); A(w > 0.2 && y < 200 ? '#ffd8a8' : '#e4ecff', 0.45 + r() * 0.5, x, y, 1, 1); if (i % 11 === 0) A('#e4ecff', 0.8, x + 1, y, 1, 2); }
  });
}

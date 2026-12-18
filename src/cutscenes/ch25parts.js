// Chapter 25's own painters: coconut palms, banana plants and clay tiled roofs.
// Original art, painted in code.

import { rect, poly, oval, curve, stroke } from '../core/anime.js';
import { tone, hash } from './scenery.js';

// One frond: a bent rib with rows of hanging leaflets. a: the way it leaves the crown.
export function frond(c, x, y, a, len, s, [dark, mid, lit], sway = 0) {
  const dx = Math.cos(a), dy = Math.sin(a), tip = [x + dx * len + sway, y + dy * len * 0.55 + Math.abs(dx) * len * 0.36 + sway * 0.4];
  const rib = curve([[x, y], [x + dx * len * 0.55 + sway * 0.4, y + dy * len * 0.62 - len * 0.06], tip], false, 16);
  for (let i = 2; i < rib.length - 1; i += 2) {
    const [u, v] = rib[i], [pu, pv] = rib[i - 1], k = i / rib.length, L = len * 0.3 * Math.sin(Math.min(1, k * 1.15) * Math.PI * 0.86 + 0.25);
    const tx = u - pu, ty = v - pv, d = Math.hypot(tx, ty) || 1;
    for (const side of [1, -1]) {
      const ex = u + (tx / d * 0.75 - ty / d * side * 0.55) * L, ey = v + (ty / d * 0.75 + tx / d * side * 0.55) * L + L * 0.45;
      stroke(c, side * (dx < 0 ? -1 : 1) > 0 ? dark : mid, [[u, v], [(u + ex) / 2, (v + ey) / 2 - L * 0.08], [ex, ey]], Math.max(1, 2.4 * s), 1);
    }
    if (i % 4 === 0) stroke(c, lit, [[u - 1, v - 1], [u - 1 + tx / d * L * 0.45, v + ty / d * L * 0.45 + L * 0.1]], 1);
  }
  stroke(c, mid, rib, Math.max(1, 2.6 * s), 1); stroke(c, lit, rib.slice(0, Math.floor(rib.length * 0.7)).map(([u, v]) => [u, v - 1]), 1);
}

// A coconut palm. lean: how far the crown is from the foot. s: size of the crown.
export function palm(c, x, foot, h, lean, s, o = {}) {
  const { trunk = ['#3c2438', '#6c4448', '#e89460'], leaf = ['#1c2c34', '#2c4438', '#c8a850'], lightX = -1, sway = 0, nuts = true } = o;
  const X = x + lean, Y = foot - h, path = curve([[x, foot], [x + lean * 0.25, foot - h * 0.42], [x + lean * 0.7, foot - h * 0.78], [X, Y]], false, 14);
  stroke(c, trunk[0], path, 7 * s, 4 * s);
  stroke(c, trunk[1], path.map(([a, b]) => [a + lightX * 1.2 * s, b]), 3.6 * s, 2 * s);
  stroke(c, trunk[2], path.map(([a, b]) => [a + lightX * 3 * s, b]), 1);
  for (let i = 2; i < path.length - 2; i += 3) rect(c, trunk[0], path[i][0] - 3 * s, path[i][1], 6 * s, 1);
  const spread = [[-3.05, 50], [-2.55, 54], [-2.05, 40], [-1.45, 34], [-0.95, 42], [-0.45, 56], [0.05, 50], [0.62, 36], [2.55, 38]];
  spread.forEach(([a, l], i) => frond(c, X, Y, a, l * s, s, leaf, sway * (0.5 + (i % 3) * 0.35) + (i % 2 ? sway * 0.3 : 0)));
  if (nuts) for (const [a, b] of [[-5, 5], [3, 7], [-1, 3], [6, 3]]) { oval(c, '#4c2c28', X + a * s, Y + b * s, 3.4 * s, 4 * s); oval(c, '#9c6c34', X + (a + lightX) * s, Y + (b - 1) * s, 2 * s, 2.4 * s); }
}

// A banana plant: broad torn leaves on short stems.
export function banana(c, x, foot, s, sway = 0, cols = ['#14281c', '#24442c', '#4c7438', '#e0b058']) {
  const [dark, mid, lit, rim] = cols;
  stroke(c, dark, [[x, foot], [x + 2 * s, foot - 30 * s]], 8 * s, 5 * s);
  [[-2.75, 46], [-2.2, 56], [-1.62, 60], [-1.05, 52], [-0.45, 44], [3.02, 34], [0.1, 32]].forEach(([a, l], i) => {
    const bx = x + 2 * s, by = foot - (24 + (i * 7) % 16) * s, L = l * s, sw = sway * (i % 2 ? 1 : -0.6);
    const tip = [bx + Math.cos(a) * L + sw, by + Math.sin(a) * L * 0.8 + Math.abs(Math.cos(a)) * L * 0.34];
    const rib = curve([[bx, by], [bx + Math.cos(a) * L * 0.55, by + Math.sin(a) * L * 0.72 - 3 * s], tip], false, 12);
    const top = [], low = [];
    rib.forEach(([u, v], n) => { const k = n / (rib.length - 1), w = Math.sin(Math.min(1, k * 1.1 + 0.05) * Math.PI) * 10 * s; const tear = n % 6 === 3 ? 0.6 : 1; top.push([u - Math.sin(a) * w * 0.35, v - w * tear]); low.push([u + Math.sin(a) * w * 0.35, v + w * 0.8 * tear]); });
    poly(c, i % 2 ? mid : dark, [...top, ...low.slice().reverse()]);
    poly(c, i % 2 ? lit : mid, [...top, ...rib.slice().reverse()]);
    for (let n = 2; n < rib.length - 3; n += 3) stroke(c, dark, [rib[n], top[n + 2]], 1);
    stroke(c, rim, rib, 1); if (Math.cos(a) < 0.2) stroke(c, rim, top.slice(2, -4), 1);
  });
}

// A roof of curved clay tiles between a ridge and an eave. light: -1 sun on the left.
export function tiledRoof(c, [rx0, rx1, ry], [ex0, ex1, ey], { col = '#b4503c', light = -1, lit = '#ffb068', dark = '#34142c', seed = 1, moss = '#5c6c38', ridge = true } = {}) {
  const rows = Math.round((ey - ry) / 5);
  for (let y = Math.round(ry); y < ey; y++) {
    const k = (y - ry) / (ey - ry), a = Math.round(rx0 + (ex0 - rx0) * k), b = Math.round(rx1 + (ex1 - rx1) * k), row = Math.floor(k * rows), v = k * rows - row;
    for (let x = a; x < b; x++) {
      const across = (x - a) / Math.max(1, b - a), U = (x - (rx0 + rx1) / 2) / (0.62 + 0.38 * k) + 600, i = Math.floor(U / 6), fu = U / 6 - i, n = hash(i, row, seed);
      let t = n > 0.8 ? tone(col, '#e88c58', 0.45) : n < 0.2 ? tone(col, dark, 0.28) : col;
      if (hash(i >> 1, row >> 1, seed + 5) > 0.9) t = tone(t, moss, 0.5);
      if (fu < 0.2) t = tone(t, dark, 0.45); else if ((light < 0 && fu < 0.45) || (light > 0 && fu > 0.75)) t = tone(t, lit, 0.3);
      if (v > 0.74) t = tone(t, dark, fu > 0.3 && fu < 0.85 && v > 0.86 ? 0.55 : 0.2);
      t = tone(t, lit, Math.max(0, (light < 0 ? 0.4 - across : across - 0.6)) * 0.8);
      t = tone(t, dark, Math.max(0, (light < 0 ? across - 0.6 : 0.4 - across)) * 0.7);
      rect(c, t, x, y);
    }
  }
  stroke(c, tone(dark, col, 0.3), [[ex0, ey], [ex1, ey]], 2);
  stroke(c, light < 0 ? lit : tone(col, dark, 0.4), [[rx0, ry], [ex0, ey]], 2);
  stroke(c, light > 0 ? lit : tone(col, dark, 0.4), [[rx1, ry], [ex1, ey]], 2);
  if (ridge) { rect(c, tone(col, dark, 0.45), rx0 - 2, ry - 3, rx1 - rx0 + 4, 4); rect(c, tone(col, lit, 0.55), rx0 - 2, ry - 3, rx1 - rx0 + 4, 1); for (let x = rx0; x < rx1; x += 7) rect(c, dark, x, ry - 2, 1, 3); }
}

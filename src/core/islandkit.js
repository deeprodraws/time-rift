// Building blocks shared by every island: portals, the tile grid and its
// winding path, and the common street furniture. Each unit island is its own
// file in core/islands/.

import { TILE } from './tiles.js';

export const O = '#1b1226';

// ---------- helpers ----------

export const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
export const mix = (h, to, t) => '#' + rgb(h).map((v, i) => Math.round(v + (rgb(to)[i] - v) * t).toString(16).padStart(2, '0')).join('');

// A portal in one colour. `col` null makes a greyed out, locked one.
export function portal(cx, base, col, sc, extra = {}) {
  const box = { x: cx - Math.round(40 * sc) / 2, y: base - Math.round(46 * sc), sc };
  if (!col) return { ...box, inner: ['#4a4752', '#6a6672', '#85818c', '#25232b'], stone: ['#5c5a62', '#74727a', '#3e3c44'], glow: null, tint: 0x8a8890, ...extra };
  return { ...box, inner: [col, mix(col, '#ffffff', 0.35), mix(col, '#ffffff', 0.75), mix(col, '#000000', 0.7)],
    stone: ['#8a8478', '#b5ad9e', '#5a5448'], glow: rgb(mix(col, '#ffffff', 0.35)), tint: parseInt(mix(col, '#ffffff', 0.3).slice(1), 16), ...extra };
}

// A tile map that starts as `fill` everywhere.
export function grid(cols, rows, fill = '.') {
  const g = Array.from({ length: rows }, () => Array(cols).fill(fill));
  const put = (tx, ty, s) => [...s].forEach((ch, i) => { if (g[ty] && tx + i >= 0 && tx + i < cols) g[ty][tx + i] = ch; });
  const area = (tx, ty, w, h, ch) => { for (let y = ty; y < ty + h; y++) put(tx, y, ch.repeat(w)); };
  // A winding dirt path through the points (pixels). Over water it is a bridge.
  const path = pts => {
    const at = i => pts[Math.max(0, Math.min(pts.length - 1, i))];
    for (let s = 0; s < pts.length - 1; s++) for (let t = 0; t <= 1; t += 0.04) {
      const q = [0, 1].map(a => {
        const p0 = at(s - 1)[a], p1 = at(s)[a], p2 = at(s + 1)[a], p3 = at(s + 2)[a];
        return 0.5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (3 * p1 - p0 - 3 * p2 + p3) * t * t * t);
      });
      // two tiles wide
      for (const [dx, dy] of [[-8, -8], [8, -8], [-8, 8], [8, 8]]) {
        const tx = Math.floor((q[0] + dx) / TILE), ty = Math.floor((q[1] + dy) / TILE);
        if (!g[ty] || tx < 0 || tx >= cols) continue;
        const ch = g[ty][tx];
        if (ch === '~' || ch === '=') g[ty][tx] = '=';
        else if ('.:dms_f'.includes(ch)) g[ty][tx] = ',';
      }
    }
  };
  return { put, area, path, done: () => g.map(r => r.join('')) };
}

// Soft blobs of another ground, so two lands meet raggedly.
export const ragged = (ty, i) => Math.round(Math.sin(ty * 1.7 + i) * 0.8 + Math.sin(ty * 0.6 + i * 2));

// A prop: [name, width, height, feet x, feet y, draw(kit), block or null].
export const lamp = (name, x, y) => [name, 10, 30, x, y, k => k.lamp(1, 1), [x - 3, y - 5, 6, 5]];
export const bench = (name, x, y) => [name, 20, 10, x, y, k => k.bench(1, 1), [x - 9, y - 7, 18, 7]];
export const banner = (name, x, y, a, b) => [name, 14, 34, x, y, k => k.banner(1, 3, a, b), [x - 2, y - 4, 5, 4]];

// The way back, in Rift Island purple.
export const homeGate = (cx, base) => portal(cx, base, '#8a5ad8', 0.9, { home: true, circle: true });
// A topic portal: the chapter behind it (its id in index.json).
export const topic = (cx, base, col, chapter) => portal(cx, base, col, 0.82, { chapter });

// Kerb stones along a dirt path, so the road reads even across pale sand.
export function kerbs(k, map) {
  const road = (x, y) => map[y] && (map[y][x] === ',' || map[y][x] === '=');
  map.forEach((row, ty) => [...row].forEach((ch, tx) => {
    if (ch !== ',') return;
    const x = tx * TILE, y = ty * TILE;
    for (let i = 1; i < 16; i += 5) {
      const stone = (sx, sy) => { k.P('#8a6a48', sx, sy + 1, 3, 2); k.P('#f4ead0', sx, sy, 3, 1); };
      if (!road(tx, ty - 1)) stone(x + i, y);
      if (!road(tx, ty + 1)) stone(x + i, y + 13);
      if (!road(tx - 1, ty)) stone(x, y + i);
      if (!road(tx + 1, ty)) stone(x + 13, y + i);
    }
  }));
}


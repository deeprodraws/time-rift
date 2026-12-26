// Real height for painted areas: raised ground with a wall or cliff down to the lower ground, and stairs.
//
// A world lists its raised ground in "rise", lowest first:
// rise.sky = 34 leaves that many pixels at the top alone, for a painted skyline.
//   { on: [[col0, row0, col1, row1], ...]   the tiles that are up high
//     h: 2                                  how many tiles tall the drop is on its south side (those tiles are blocked)
//     tall: [[col0, col1, h], ...]          a different drop on some columns
//     look: face function                   masonry(...) or bank(...)
//     rough: 6                              how far the edge wanders, in pixels (0 for built walls)
//     steps: [[col0, col1], ...]            stairs down the south side
//     side: [{ at: 'e' or 'w', rows: [r0, r1], w: 2 }]   stairs down one side
//     joins: true                           it runs on level into the other raised pieces it touches
//     tread: [light, mid, dark]  }          colours of the stairs
// worldkit blocks the tiles, land() draws the drop when it is given relief(S, rise).

import { rgb, hash, noise, step } from './land.js';

const T = 16, mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], INK = [26, 12, 42];
const has = (d, c, r) => d.on.some(b => c >= b[0] && c <= b[2] && r >= b[1] && r <= b[3]);
const drop = (d, c) => { for (const t of d.tall || []) if (c >= t[0] && c <= t[1]) return t[2]; return d.h; };
const inSide = (d, c, r) => (d.side || []).some(s => r >= s.rows[0] && r <= s.rows[1] && (s.at === 'e' ? has(d, c - 1 - sideAt(d, c, r, -1), r) : has(d, c + 1 + sideAt(d, c, r, 1), r)) && !has(d, c, r) && sideAt(d, c, r, s.at === 'e' ? -1 : 1) < s.w);
function sideAt(d, c, r, dir) { for (let i = 0; i < 6; i++) if (has(d, c + dir * (i + 1), r)) return i; return 99; }   // tiles away from the high ground

// calls block(col, row) for every tile the drops close off
export function blockRise(rise, cols, rows, block) {
  const high = (c, r) => rise.some(d => has(d, c, r));   // pieces that touch count as one height
  for (const d of rise) for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    if (!has(d, c, r)) continue;
    if (!has(d, c, r + 1)) for (let k = 1; k <= drop(d, c); k++) if (!(d.steps || []).some(s => c >= s[0] && c <= s[1])) block(c, r + k);
    for (const i of [-1, 1]) if (!has(d, c + i, r) && !inSide(d, c + i, r) && !(d.joins && high(c + i, r))) block(c + i, r);
    if (r > 0 && !has(d, c, r - 1) && !(d.joins && high(c, r - 1))) block(c, r - 1);
  }
  for (const d of rise) for (const s of d.side || []) for (let c = 0; c < cols; c++) if (inSide(d, c, s.rows[1])) for (let k = 1; k <= d.h; k++) block(c, s.rows[1] + k);
}

// cut stone, one tone per block
export const masonry = (p, w = 15, h = 8) => (x, t, H, n) => {
  const row = Math.floor(t / h), u = x + (row % 2) * (w >> 1) + Math.floor(hash(row, 3, 5) * 5), col = Math.floor(u / w), lx = u - col * w, ly = t - row * h;
  if (!ly || !lx) return p[0];
  const c = step(p.slice(1), 0.1 + hash(col, row, 16) * 0.5 + n * 0.36, x, t);
  return ly === 1 ? mix(c, [255, 250, 230], 0.18) : ly === h - 1 ? mix(c, INK, 0.12) : c;
};
// bare earth and rock in bands, with stones sticking out
export const bank = p => (x, t, H, n) => {
  const crag = noise(x, t * 0.6, 7, 41) * 0.55 + noise(x * 2.4, t * 0.5, 9, 42) * 0.45;
  if (hash(x >> 2, t >> 2, 43) > 0.93) return (t & 3) === 0 ? p[p.length - 1] : p[1];
  return step(p, crag * 0.95 - t / H * 0.22 + 0.1 + ((t + Math.floor(n * 5)) % 9 === 0 ? -0.2 : 0), x, t);
};

// Wraps a ground painter. at: the usual (x, y, n, r, m) => colour.
export function relief(rise, W, H, at) {
  const cols = Math.ceil(W / T), rows = Math.ceil(H / T), D = rise.map(d => {
    const off = new Int8Array(W), rough = d.rough || 0, south = [];
    for (let x = 0; x < W; x++) off[x] = Math.round((noise(x, 0, 22, 17) - 0.5) * rough * 2 + (noise(x, 0, 6, 18) - 0.5) * rough);
    for (let c = 0; c < cols; c++) { south[c] = []; for (let r = 0; r < rows; r++) if (has(d, c, r) && !has(d, c, r + 1)) south[c].push(r); }
    return { d, off, south, pxs: Array.from({ length: cols }, (_, c) => drop(d, c) * T - 2), up: (c, r) => has(d, c, r) };
  });
  // most tiles are nowhere near a drop: note once per tile which raised pieces matter there
  const cells = Array.from({ length: cols * rows }, (_, i) => {
    const c = i % cols, r = (i / cols) | 0, list = [];
    for (const e of D) {
      const up = e.up(c, r), h = drop(e.d, c);
      const near = (e.south[c] || []).some(s => r >= s && r <= s + h + 2) || [1, 2].some(k => e.up(c - k, r) !== up) || e.up(c + 1, r) !== up || (e.d.side || []).some(s => r >= s.rows[0] && r <= s.rows[1] + h + 1 && [1, 2, 3, 4].some(k => e.up(c + k, s.rows[1]) || e.up(c - k, s.rows[1])));
      if (near) list.push(e); else if (up) list.push(null);
    }
    return list;
  });
  const flat = (tr, k, edge) => mix(k === 0 ? mix(tr[0], [255, 250, 230], 0.3) : k < 4 ? mix(tr[0], tr[1], 0.35 + k * 0.12) : k === 4 ? mix(tr[2], tr[1], 0.25) : mix(tr[2], INK, 0.3), INK, edge ? 0.22 : 0);
  return (x, y, n, r, m) => {
    if (y < (rise.sky || 0)) return at(x, y, n, r, m);   // far mountains painted along the top
    let base = null, dark = 0, lite = 0, ups = 0; const cx = x >> 4, cy = y >> 4;
    for (const piece of cells[cy * cols + cx]) {
      if (!piece) { ups++; lite = Math.max(lite, 0.03 + ups * 0.03); base = null; dark = 0; continue; }   // well inside high ground
      const { d, off, south, up } = piece, px = piece.pxs[cx]; if (d.joins && !up(cx, cy) && D.some(q => q !== piece && q.up(cx, cy))) continue;
      const tr = d.tread;
      for (const e of south[cx] || []) {
        const st = (d.steps || []).find(s => cx >= s[0] && cx <= s[1]), t = y - (e + 1) * T - (st ? 0 : off[x]);
        if (t < -3 || t > px + 18) continue;
        if (st) {
          const a = x - st[0] * T, b = (st[1] + 1) * T - 1 - x, q = Math.min(a, b);
          if (t >= 0 && t < px + 4) { if (q < 4) return q === 0 || t < 1 ? mix(tr[2], INK, 0.4) : q === 3 ? tr[2] : mix(tr[0], tr[1], t > 2 ? 0.7 : 0); base = mix(flat(tr, t % 6, q < 6), INK, t / px * 0.14); if (hash(x, y, 9) > 0.97) base = tr[2]; dark = lite = 0; continue; }
          continue;
        }
        if (t >= 0 && t < px) {
          const lip = d.rough ? 2 + Math.floor(hash(x >> 1, 5, 44) * 5) : 3;
          if (t < lip) { base = mix(at(x, y, Math.min(1, n + 0.12), r, m) || INK, [255, 250, 230], t === 0 ? 0.25 : 0.06); if (t === lip - 1) base = mix(base, INK, 0.3); }
          else base = mix(d.look(x, t, px, n), INK, (t < lip + 3 ? 0.26 : 0) + t / px * 0.16);
          dark = lite = 0;
        } else if (t >= px) { base = null; dark = Math.max(dark, 0.42 * (1 - (t - px) / 18)); }
        else lite = Math.max(lite, 0.16);
      }
      if (up(cx, cy)) { ups++; lite = Math.max(lite, 0.03 + ups * 0.03); if (base && !south[cx].includes(cy)) base = null; dark = 0; if (d.rough) { /* a ragged rim is drawn outside instead */ } else if (!up((x - 2) >> 4, cy) && !inSide(d, cx - 1, cy)) lite = 0.3; else if (!up((x + 2) >> 4, cy) && !inSide(d, cx + 1, cy)) dark = 0.3; continue; }
      // stairs on a side, seen from the front: treads run up and down, with a wedge of wall below them
      for (const s of d.side || []) {
        if (has(d, cx, Math.min(cy, s.rows[1]))) continue;   // the plain south wall, not the stairs
        const dir = s.at === 'e' ? -1 : 1, k = sideAt(d, cx, Math.min(cy, s.rows[1]), dir); if (k >= s.w || cy < s.rows[0]) continue;
        const w = s.w * T, u = dir < 0 ? k * T + (x & 15) : k * T + 15 - (x & 15), i = Math.floor(u / 5), sink = Math.round(i * 5 / w * 11), foot = (s.rows[1] + 1) * T + sink, drop = Math.round((1 - i * 5 / w) * (px - 8));
        if (y < s.rows[0] * T + sink) { if (y >= s.rows[0] * T) { base = mix(d.look(x, y - s.rows[0] * T, px, n), INK, 0.3); dark = lite = 0; } }
        else if (y < foot) { base = mix(u % 5 === 4 ? tr[2] : u % 5 === 0 ? mix(tr[0], [255, 250, 230], 0.3) : mix(tr[0], tr[1], 0.3 + hash(x, y, 9) * 0.25), INK, u / w * 0.16); dark = lite = 0; }
        else if (y - foot < drop) { base = mix(d.look(x, y - foot, px, n), INK, y - foot < 2 ? 0 : 0.2 + (y - foot) / px * 0.14); dark = lite = 0; }
        else if (y - foot < drop + 8) { base = null; dark = Math.max(dark, 0.36 * (1 - (y - foot - drop) / 8)); }
      }
      // the sides of a cliff: a ragged rim of rock instead of a straight line
      if (d.rough && !base) for (const i of [-1, 1]) {
        if (!up(cx + i, cy) || inSide(d, cx, cy)) continue;
        const k = i < 0 ? x & 15 : 15 - (x & 15), wide = 5 + noise(y, i * 9, 11, 19) * 9 + (noise(y, i * 5, 4, 20) - 0.5) * 4;
        if (k < wide) { base = k > wide - 2 ? mix(d.look(x, 6 + (y & 15), px, n), INK, 0.5) : mix(d.look(y, 4 + k, px, n), i < 0 ? INK : [255, 250, 230], i < 0 ? 0.3 : 0.1); dark = lite = 0; if (k < wide - 6) base = null; break; }
      }
      // the drop throws a shadow to the right
      if (!base) for (let i = 1; i <= 2; i++) if (up(cx - i, cy)) { const k = x - (cx - i + 1) * T; if (k < d.h * 12 && !inSide(d, cx, cy)) dark = Math.max(dark, k < 3 ? 0.6 : 0.34 * (1 - k / (d.h * 12)) + 0.06); break; }
    }
    let c = base || at(x, y, n, r, m); if (!c) return c;
    if (!base && !ups) c = mix(c, [58, 66, 128], 0.1).concat(c.slice(3));   // low ground lies in cooler light
    const a = c[3]; if (lite) c = mix(c, [255, 250, 230], lite); if (dark) c = mix(c, INK, dark); if (a !== undefined) c[3] = a;
    return c;
  };
}

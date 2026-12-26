// Town and village pictures for worldkit.js: rows of houses, stalls, trees, gear, animals and people.
// Added to PROPS and PEOPLE_AT_WORK, so any chapter may name them. The makers at the top take their own colours.

import { sh, tileRoof, archWin } from './paintkit.js';
import { hash, noise, leaves } from './land.js';
import { PROPS, PEOPLE_AT_WORK, crate, barrel, sack } from './props.js';

const OAK = '#8a5a34', DARK = '#4a2e1c', SHADE = '#1a0c2a', ROCK = '#a89a82';

// a close row of tall houses with tiled roofs, for the back of a street
export function houseRow(p, W, H, o) {
  const { R, A } = p;
  for (const back of [1, 0]) for (let x = back ? -10 : 0, i = back ? 50 : 0; x < W - 6; i++) {
    let w = 26 + Math.floor(hash(i, 1, o.seed) * 20); if (W - x - w < 22) w = W - x;
    const top = back ? Math.floor(hash(i, 2, o.seed) * 7) : 11 + Math.floor(hash(i, 2, o.seed) * 14), col0 = o.cols[Math.floor(hash(i, 3, o.seed) * o.cols.length)], col = back ? sh(col0, -0.7) : col0, roof = o.roofs[i % o.roofs.length];
    R(col, x, top + 6, w, H - top - 6); p.grain(col, x + 1, top + 8, w - 2, H - top - 8, 0.07, i + 3);
    A('#fff0c8', 0.18, x, top + 8, 3, H - top); A(SHADE, 0.2, x + w - 5, top + 6, 5, H - top);
    tileRoof(p, back ? sh(roof, -0.6) : roof, x - 1, top, w + 2, 7, 0.06);
    if (!back) for (let y = top + 13, f = 0; y < H - 6; y += 14, f++) {
      const n = Math.max(2, Math.floor(w / 12)), shut = o.shuts[(i + 1) % o.shuts.length];
      for (let k = 0; k < n; k++) {
        const wx = x + Math.round((k + 0.5) * w / n) - 2, open = hash(i * 9 + k, f, 7);
        R(sh(col, 0.9), wx - 1, y - 1, 6, 9); R(open > 0.8 ? '#e8b868' : '#2e2a3a', wx, y, 4, 7); R(sh(col, -1), wx - 1, y + 7, 6, 1);
        if (open > 0.25) { R(shut, wx - 3, y, 2, 7); R(shut, wx + 5, y, 2, 7); R(sh(shut, 0.7), wx - 3, y, 1, 7); } else { R(shut, wx, y, 4, 7); R(sh(shut, -0.8), wx + 2, y, 1, 7); }
        if (open > 0.55 && open < 0.7) { R('#8a4a30', wx - 1, y + 8, 6, 2); R('#4f7a3a', wx - 1, y + 6, 6, 2); R('#e0607a', wx, y + 6); R('#f0c050', wx + 3, y + 6); }
      }
      if (f === 1 && hash(i, 4, o.seed) > 0.55) { R('#e8dcc0', x + 3, y - 3, w - 6, 1); for (let k = x + 5; k < x + w - 9; k += 7) { R(['#f4efe2', '#d6705a', '#5a86b8', '#e0b858'][k % 4], k, y - 2, 5, 6); } }
      if (o.beams) for (let k = 0; k < w; k += Math.max(8, Math.floor(w / 3))) R('#5a3a28', x + k, y - 5, 2, 15);
      if (o.beams) R('#5a3a28', x, y - 5, w, 2);
    }
    if (!back && hash(i, 6, o.seed) > 0.5) { R('#8a6a5a', x + 5, top - 4, 5, 6); R(sh('#8a6a5a', 0.8), x + 5, top - 4, 5, 1); }
    x += w;
  }
  A(SHADE, 0.28, 0, H - 4, W, 4);
}

// a half-timbered cottage: plaster between dark oak beams, a steep roof
export function timberHouse(p, w, h, o = {}) {
  const { R, A, block, grain, door, cast } = p, wall = o.wall || '#d8ccb0', beam = '#54382a', roof = o.roof || '#7a5a48', by = Math.round(h * 0.52), x = 5, ww = w - 11;
  cast(4, h - 2, w - 10, 4);
  if (o.chimney) { block('#8a7f74', o.chimney, 3, 9, 20); R('#5a5058', o.chimney - 1, 2, 11, 3); }
  block(wall, x, by, ww, h - by - 2); grain(wall, x + 1, by + 1, ww - 2, h - by - 4, 0.12, w); R('#9a9084', x, h - 6, ww, 4);
  for (let i = 0; i < 5; i++) A('#7a6a50', 0.35, x + 4 + hash(i, w, 3) * (ww - 10), by + 6 + hash(i, w, 4) * 14, 4, 2);
  const bays = Math.max(3, Math.round(ww / 16)), bw = ww / bays;
  for (let i = 0; i <= bays; i++) { R(beam, Math.min(x + ww - 2, x + i * bw), by, 2, h - by - 5); R(sh(beam, 0.7), Math.min(x + ww - 2, x + i * bw), by, 1, h - by - 5); }
  R(beam, x, by + 11, ww, 2); R(beam, x, h - 7, ww, 2);
  for (const b of [0, bays - 1]) for (let i = 0; i < bw; i++) { const y = by + 1 + Math.round(i / bw * 10); R(beam, x + b * bw + (b ? i : bw - i), y, 2, 1); }
  const dx = x + Math.floor((o.door ?? 1) * bw) + 3; R('#54382a', dx - 1, h - 23, 13, 21); door(dx, h - 22, 11, 20, o.doorCol || '#6a4a34');
  for (let b = 0; b < bays; b++) { if (b === (o.door ?? 1)) continue; const wx = x + Math.floor(b * bw + bw / 2) - 3; if (o.closed) { p.planks('#6a4e38', wx - 1, h - 21, 9, 9); } else { R('#3a2a22', wx - 1, h - 21, 9, 9); R('#2a2838', wx, h - 20, 7, 7); A('#ffc870', 0.45, wx + 1, h - 19, 5, 5); R('#3a2a22', wx + 3, h - 20, 1, 7); } }
  if (o.thatch) p.thatch(o.thatch, 0, 8, w - 1, by - 5, { peak: 0.2 }); else tileRoof(p, roof, 1, 9, w - 2, by - 7, 0.14);
  for (let i = 0; i < 7; i++) A('#6a7a4a', 0.5, 9 + hash(i, w, 5) * (w - 22), 12 + hash(i, w, 6) * (by - 16), 4, 1);
}

// a market stall: striped awning over a table of goods
export function stall(p, w, h, a, b, goods) {
  const { R, A, E, cast } = p;
  cast(3, h - 2, w - 8, 3);
  for (const x of [3, w - 6]) { R(DARK, x, 12, 3, h - 14); R(OAK, x, 12, 1, h - 14); }
  A(SHADE, 0.35, 5, 16, w - 10, h - 24);
  R('#9a6a3a', 1, h - 16, w - 3, 12); p.planks('#a87848', 1, h - 11, w - 3, 8, false); R('#c99a62', 1, h - 16, w - 3, 5);
  for (let i = 0, x = 4; x < w - 10; i++, x += 9) { const g = goods[i % goods.length]; if (Array.isArray(g)) { for (let k = 0; k < 5; k++) E(g[k % g.length], x + 2 + (k % 3) * 2.4, h - 16 - (k > 2 ? 2 : 0), 1.7, 1.7); } else { E(g, x + 3.5, h - 16, 4, 3); E(sh(g, 0.9), x + 2.5, h - 17, 1.8, 1.2); } }
  for (let i = 0; i < w; i++) { const c = Math.floor(i / 6) % 2 ? a : b; for (let j = 0; j < 14; j++) R(sh(c, j < 3 ? 0.6 : j > 10 ? -0.6 : 0), i, 2 + j, 1, 1); if (i % 6 !== 0 && i % 6 !== 5) R(sh(c, -0.8), i, 16, 1, 2); }
  R('#f4ead0', 0, 2, w, 1);
}

// a big tree: trunk, then clumps of leaves
export const tree = (p, w, h, blobs, pal, o = {}) => { const { R, cast } = p, cx = o.cx || w / 2; cast(w * 0.22, h - 2, w * 0.5, 4); const t = o.t || 5; for (let y = Math.floor(h * 0.45); y < h - 1; y++) for (let i = 0; i < t; i++) R(sh(o.bark || '#6b4a34', (i < t / 3 ? 0.7 : i > t * 0.65 ? -0.8 : 0) + (hash(i, y, 3) - 0.5) * 0.6), cx - t / 2 + i, y); R(sh(o.bark || '#6b4a34', -0.5), cx - t / 2 - 2, h - 3, t + 4, 2); leaves(R, blobs, pal, w); };

const PALM = ['#2f5a36', '#437a3e', '#5f9a48', '#8abc5a', '#b4d878'];
const palm = (lean, f) => p => {
  const { R, cast } = p; cast(16, 58, 22, 3);
  for (let i = 0; i < 40; i++) { const x = 28 + Math.round(lean * Math.sin(i / 40 * 1.5)), y = 57 - i; R('#8a6a48', x, y, 4, 1); R(i % 4 ? '#b08a5e' : '#6a4c34', x, y, 2, 1); R('#5e4430', x + 3, y, 1, 1); }
  const cx = 30 + lean, cy = 17;
  for (const [a, l, d] of [[-2.9, 23, 11], [-2.35, 19, 4], [-1.6, 14, 2], [-0.8, 19, 4], [-0.2, 23, 11], [0.35, 17, 13], [2.8, 17, 13]]) for (let i = 0; i < l; i++) {
    const t = i / l, x = cx + Math.cos(a) * i, y = cy + Math.sin(a) * i * 0.8 + t * t * d + (f ? t * 1.6 : 0), w = Math.round(1 + 3.4 * Math.sin(Math.min(1, t * 1.3 + 0.12) * Math.PI));
    for (let k = -w; k <= w; k++) R((i + k * 2 + 40) % 5 === 0 ? PALM[0] : PALM[Math.max(0, Math.min(4, (k < 0 ? 3 : 1) + (hash(i, k, 4) > 0.6 ? 1 : 0)))], x, y + k + Math.abs(k) * 0.3, 2, 2); R('#d8e08a', x, y, 1, 1);
  }
  for (const [x, y] of [[-3, 1], [1, 3], [3, 0]]) { p.E('#6a4a30', cx + x, cy + y, 2.4, 2.4); R('#a87c50', cx + x - 1, cy + y - 1, 1, 1); }
};

Object.assign(PROPS, {
  k_palm: [60, 60, palm(7, 0)], k_palm_w: [60, 60, palm(7, 1)], k_palmB: [60, 60, palm(-6, 0)], k_palmB_w: [60, 60, palm(-6, 1)],
  k_stallA: [100, 42, p => stall(p, 100, 42, '#b8463a', '#f1e6cc', ['#d8903a', ['#c8402e', '#e07a3a'], '#5a86b8', ['#6a9a3e', '#8aba50'], '#e8dcc0', '#7a4a6a'])],
  k_stallB: [44, 40, p => stall(p, 44, 40, '#3f6a9a', '#f1e6cc', ['#e8c060', '#c08a3a', '#d8d0c0'])],
  k_fishstall: [52, 40, p => { stall(p, 52, 40, '#4a8a8a', '#efe6d0', ['#a8b8c0', '#c8d4d8', '#e0a090', '#8a9aa8']); for (let i = 0; i < 4; i++) { p.E('#b8c8d0', 9 + i * 11, 24, 4, 1.6); p.R('#8a9aa8', 13 + i * 11, 23, 2, 3); } }],
  k_fountain: [52, 46, p => {
    const { R, E, cast } = p, m = '#d8cfba'; cast(3, 44, 44, 3);
    E(sh(m, -1.4), 25, 36, 23, 8); for (let x = 2; x < 48; x++) { const e = 8 * Math.sqrt(Math.max(0, 1 - ((x - 25) / 23) ** 2)); R(sh(m, (x < 17 ? 0.5 : x > 35 ? -0.8 : 0) + (x % 8 === 0 ? -1 : 0)), x, 30 + e, 1, 7); }
    E(sh(m, 0.7), 25, 31, 23, 8); E('#2f6f8a', 25, 31, 20, 6.3); E('#58a4b4', 24, 30, 17, 4.6); E('#8accd0', 22, 29, 9, 2);
    R(m, 22, 12, 6, 19); R(sh(m, 0.8), 22, 12, 2, 19); R(sh(m, -0.9), 26, 12, 2, 19); E(sh(m, -0.8), 25, 15, 11, 3.4); E(m, 25, 13, 11, 3); E('#6ab0bc', 25, 12.5, 8.5, 1.8); R(m, 23, 4, 4, 8); E(sh(m, 0.6), 25, 4, 3, 3);
  }],
  k_hoist: [84, 92, p => {   // a dock crane, turned by hand, its hook out over the water
    const { R, A, E, cast } = p; cast(4, 90, 38, 4);
    p.planks('#8a6240', 6, 56, 34, 34); R('#4a3226', 6, 56, 34, 3); E('#5a3e2a', 23, 74, 12, 12); E('#b08858', 23, 74, 9.5, 9.5); E('#3a2a28', 23, 74, 8, 8); for (let a = 0; a < 8; a++) for (let i = 0; i < 9; i++) R('#b08858', 23 + Math.cos(a * 0.785) * i, 74 + Math.sin(a * 0.785) * i);
    R(DARK, 20, 12, 6, 46); R(OAK, 20, 12, 3, 46); for (let i = 0; i < 58; i++) { R(DARK, 22 + i, 30 - i * 0.42, 1, 4); R('#a87848', 22 + i, 29 - i * 0.42, 1, 2); } for (let i = 0; i < 26; i++) R(OAK, 24 + i, 50 - i * 1.15, 2, 2);
    R('#d8c8a4', 78, 6, 1, 44); crate(p, 71, 50, 15, 13); R('#d8c8a4', 72, 49, 13, 1); A(SHADE, 0.2, 8, 86, 30, 4);
  }],
  k_light: [92, 156, p => {   // the harbour light on its rock
    const { R, A, E, block, bricks } = p, m = '#d9cdb4';
    for (let i = 0; i < 26; i++) { const x = 4 + hash(i, 1, 3) * 78, y = 134 + hash(i, 2, 3) * 14; E(sh(ROCK, -1.4), x + 1, y + 2, 7, 5); E(sh(ROCK, hash(i, 3, 3) - 0.4), x, y, 7, 5); E(sh(ROCK, 0.9), x - 2, y - 2, 3, 1.5); }
    for (const [x, y, w, h] of [[26, 78, 40, 60], [31, 36, 30, 40]]) { bricks(m, x, y, w, h); A('#fff0c8', 0.25, x, y, 6, h); A(SHADE, 0.2, x + w - 10, y, 10, h); A(SHADE, 0.12, x + w - 16, y, 6, h); block(sh(m, 0.4), x - 3, y - 4, w + 6, 5); for (let i = x - 3; i < x + w; i += 6) block(m, i, y - 8, 4, 5); }
    block('#5a5058', 38, 14, 16, 18); R('#ffd878', 40, 17, 12, 13); R('#fff4c8', 43, 20, 6, 8); R('#5a5058', 45, 17, 1, 13); for (let i = 0; i < 9; i++) R(sh('#8a4a3a', i < 5 ? 0.3 : -0.4), 45 - i, 5 + i, i * 2 + 2, 1); R('#e8b84a', 45, 0, 2, 5);
    for (const [x, y] of [[43, 50], [44, 92], [44, 112]]) { R('#2e2a3a', x, y, 5, 9); R(sh(m, -1), x - 1, y + 9, 7, 1); } p.door(40, 122, 12, 17, '#6a4a34'); R('#f4f1e8', 31, 60, 14, 8); R('#c23a32', 37, 60, 2, 8); R('#c23a32', 31, 63, 14, 2);
  }],
  k_fence: [17, 21, p => { const { R } = p; p.cast(0, 19, 13, 2); for (const y of [6, 12]) { R('#8a5a34', 0, y, 17, 3); R('#b98650', 0, y, 17, 1); } R('#4a2e1c', 6, 1, 5, 18); R('#8a5a34', 6, 1, 4, 17); R('#b98650', 6, 1, 1, 17); R('#c99a62', 6, 0, 4, 2); }],
  k_lamp: [16, 42, p => { const { R, A } = p; p.cast(2, 40, 9, 2); R('#3a3440', 7, 14, 2, 26); R('#6a6274', 7, 14, 1, 26); R('#3a3440', 5, 38, 6, 3); R('#3a3440', 3, 4, 10, 11); R('#ffd070', 4, 6, 8, 8); R('#fff0b8', 6, 8, 4, 4); R('#3a3440', 7, 6, 1, 8); R('#3a3440', 5, 1, 6, 3); A('#ffffff', 0.3, 4, 6, 2, 8); }],
  k_ropeposts: [118, 24, p => { const { R } = p; p.cast(1, 22, 8, 2); p.cast(106, 22, 8, 2); for (const x of [2, 110]) { R(DARK, x, 4, 5, 18); R(OAK, x, 4, 2, 18); R('#a87848', x - 1, 3, 7, 3); } for (const y of [7, 10, 13]) for (let x = 7; x < 110; x++) R(x % 3 ? '#cdb78a' : '#8a744c', x, y + Math.round(Math.sin((x - 7) / 103 * Math.PI) * 2)); }],
  k_barge: [70, 26, p => { const { R, E, A } = p; A('#e8f8fa', 0.4, 3, 22, 62, 2); for (let y = 0; y < 11; y++) { const x0 = 3 + Math.round(y * y * 0.07); R(sh('#7a5236', y < 2 ? 1 : y > 7 ? -0.9 : 0), x0, 12 + y, 62 - (x0 - 3) * 2, 1); } sack(p, 12, 4); sack(p, 21, 3, '#d8c8a4'); crate(p, 32, 2, 13, 11); barrel(p, 47, 2); }],
  k_rowboat: [42, 20, p => { const { R, A } = p; A('#e8f8fa', 0.4, 3, 17, 36, 1); for (let y = 0; y < 8; y++) { const x0 = 3 + Math.round(y * y * 0.12); R(sh('#4a7a8a', y < 1 ? 1.4 : y > 5 ? -0.9 : 0), x0, 9 + y, 35 - (x0 - 3) * 2, 1); } R('#a87848', 11, 8, 3, 3); R('#a87848', 24, 8, 3, 3); for (let i = 0; i < 18; i++) R('#c9a870', 22 + i, 6 + i * 0.6, 1, 1); }],
  k_bricks: [44, 30, p => { p.cast(2, 28, 36, 3); p.bricks('#b8583c', 3, 12, 22, 16); p.bricks('#c4664a', 26, 16, 14, 12); p.bricks('#a84e36', 7, 4, 14, 8); p.R('#d8805c', 3, 12, 22, 1); }],
  k_marble: [48, 30, p => { p.cast(2, 28, 40, 3); p.block('#e4dcc8', 3, 14, 24, 14); p.block('#f0e9d8', 28, 18, 15, 10); p.block('#d8cfba', 9, 4, 16, 10); for (let i = 0; i < 9; i++) p.R('#b8b0a4', 6 + i * 2, 17 + (i % 4) * 2, 3, 1); p.R('#c9b48a', 12, 4, 2, 24); }],
  k_lime: [38, 20, p => { const { E, R } = p; E('#8a7a64', 18, 12, 17, 7); E('#f4efe2', 18, 11, 14, 5); E('#ffffff', 14, 10, 6, 2); R(OAK, 24, 1, 2, 12); R('#b8b0a4', 22, 11, 6, 3); }],
  k_cloths: [70, 36, p => { const { R } = p; p.cast(2, 34, 62, 2); for (const x of [2, 33, 64]) { R(DARK, x, 2, 3, 32); R(OAK, x, 2, 1, 32); } R('#a87848', 2, 3, 65, 2); for (const [x, c] of [[6, '#a8322e'], [20, '#c8963a'], [37, '#2f5a8a'], [51, '#4f7a4a']]) for (let i = 0; i < 12; i++) R(sh(c, [0.6, 0.2, -0.5, -0.8][(i + 1) % 4]), x + i, 5, 1, 23 + ((i * 5) % 3)); }],
  k_hedge: [48, 22, p => { p.cast(1, 20, 44, 3); leaves(p.R, [[8, 13, 8, 7], [20, 12, 9, 8], [32, 13, 9, 7.5], [41, 14, 6, 6]], ['#23402c', '#2f5836', '#3f7040', '#58904c'], 5); p.R('#4f8048', 3, 6, 40, 1); }],
  k_roses: [26, 20, p => { p.cast(2, 18, 20, 2); leaves(p.R, [[8, 11, 7, 6], [17, 12, 7, 6]], ['#2f5030', '#3f6a38', '#5a8a44', '#7aa856'], 3); for (let i = 0; i < 9; i++) { p.R(['#d8506a', '#f0a0a8', '#f4ead0'][i % 3], 4 + hash(i, 1, 2) * 17, 6 + hash(i, 2, 2) * 9, 2, 2); } }],
  k_bare: [62, 70, p => {   // a leafless tree
    const { R, cast } = p; cast(18, 68, 24, 3); const col = '#5a4a42';
    const limb = (x, y, a, l, w, d) => { for (let i = 0; i < l; i++) { const k = Math.max(1, Math.round(w * (1 - i / l * 0.45))); R(col, x, y, k, 1); R(sh(col, 0.9), x, y, 1, 1); x += Math.cos(a); y += Math.sin(a); a += (hash(i, d, l) - 0.5) * 0.12; } if (d < 4) { limb(x, y, a - 0.5, l * 0.68, w * 0.6, d + 1); limb(x, y, a + 0.42, l * 0.74, w * 0.55, d + 1); if (d < 2) limb(x, y, a - 0.05, l * 0.6, w * 0.45, d + 1); } };
    limb(28, 67, -1.52, 24, 6, 0);
  }],
  k_grave: [18, 20, p => { p.cast(3, 18, 12, 2); p.E('#6a523c', 9, 17, 8, 2.6); p.R('#6b4a34', 8, 2, 3, 15); p.R('#9a7450', 8, 2, 1, 15); p.R('#6b4a34', 3, 6, 13, 3); p.R('#9a7450', 3, 6, 13, 1); }],
  k_stone: [16, 20, p => { p.cast(2, 18, 11, 2); p.E('#9a968e', 7.5, 7, 5.5, 5); p.R('#9a968e', 2, 7, 11, 11); p.R('#c0bcb0', 2, 6, 2, 11); p.R('#75706c', 11, 7, 2, 11); p.R('#75706c', 6, 7, 2, 6); p.R('#75706c', 5, 9, 4, 1); p.R('#6a7a4a', 2, 16, 5, 2); }],
  k_dug: [36, 18, p => { const { E } = p; E('#7a5c40', 18, 9, 17, 7); E('#8f7050', 16, 7, 14, 5); E('#2e2228', 19, 10, 12, 4); E('#46343a', 19, 11.5, 10, 2); }],
  k_woodpile: [38, 24, p => { p.cast(2, 22, 32, 3); for (let r = 0; r < 4; r++) for (let i = 0; i < 6 - r; i++) { p.E('#5e402c', 5 + i * 6 + r * 3, 19 - r * 5, 3, 3); p.E('#c09a68', 5 + i * 6 + r * 3, 19 - r * 5, 2, 2); p.R('#8a6440', 5 + i * 6 + r * 3, 19 - r * 5); } }],
  k_pyre: [34, 28, p => { const { R, E } = p; p.cast(3, 26, 26, 3); for (let i = 0; i < 5; i++) R(i % 2 ? '#6a4632' : '#4a2e1c', 4 + i * 5, 21, 8, 4); E('#d8602a', 16, 17, 9, 7); E('#f09038', 15, 17, 6, 6); E('#ffd870', 15, 19, 3.5, 4); R('#f09038', 12, 6, 3, 6); R('#d8602a', 20, 8, 2, 5); }],
  k_pyre_w: [34, 28, p => { const { R, E } = p; p.cast(3, 26, 26, 3); for (let i = 0; i < 5; i++) R(i % 2 ? '#6a4632' : '#4a2e1c', 4 + i * 5, 21, 8, 4); E('#d8602a', 17, 16, 9, 8); E('#f09038', 18, 17, 6, 6); E('#ffd870', 17, 19, 4, 4); R('#f09038', 18, 5, 3, 6); R('#d8602a', 10, 9, 2, 5); }],
});
[0, 1].forEach(f => {
  const w = f ? '_w' : '';
  PROPS['k_crow' + w] = [12, 9, p => { const { R, E } = p; E('#26242e', 5, 5, 3.5, 2); R('#26242e', 7, f ? 5 : 1, 3, 3); R('#5a5664', 7, f ? 5 : 1, 1, 1); R('#8a7a5a', 10, f ? 7 : 2, 1, 1); R('#26242e', 0, 4, 2, 2); R('#4a4450', 5, 7, 1, 1); }];
  PROPS['k_pig' + w] = [26, 16, p => { const { R, E } = p, c = '#5a4640'; p.cast(4, 14, 16, 2); for (const [x, d] of [[7, f], [9, -f], [16, -f], [18, f]]) R(sh(c, -0.8), x + d, 10, 2, 4); E(c, 12, 8, 7.5, 3.6); E(sh(c, 0.8), 11, 6, 5, 1.4); E(c, 19, 7, 3.4, 3); R('#a87a70', 22, 7, 2, 2); R(sh(c, -1), 18, 3, 2, 2); R('#18101a', 20, 6); R(c, 4, 5, 1, 2); }];
  PROPS['k_goat' + w] = [26, 22, p => { const { R, E } = p, c = '#c8a888'; p.cast(5, 20, 14, 2); for (const [x, d] of [[7, f], [9, -f], [16, -f], [18, f]]) { R(sh(c, -0.8), x + d, 13, 1, 7); R('#4a3a32', x + d, 19, 2, 1); } E(c, 12, 11, 7, 3); E(sh(c, 0.8), 11, 9.6, 5, 1.2); R(c, 17, 5, 3, 6); E(c, 20, 5, 2.6, 1.9); R('#6a5442', 18, 1, 1, 3); R('#6a5442', 16, 2, 2, 1); R('#18101a', 20, 4); R('#efe3cc', 21, 7, 1, 2); R(sh(c, -0.6), 4, 8, 2, 1); }];
  PROPS['k_mule' + w] = [44, 34, p => { const { R, E } = p, c = '#8a6a50'; p.cast(8, 32, 26, 2); for (const [x, d] of [[11, f], [15, -f], [26, -f], [29, f]]) { R(sh(c, -0.8), x + d, 20, 2, 11); R('#3a2a22', x + d, 30, 2, 2); } E(c, 20, 17, 11, 4.4); E(sh(c, 0.7), 18, 15, 8, 1.8); for (let i = 0; i < 9; i++) R(c, 28 + i * 0.6, 16 - i, 5, 2); E(c, 37, 7, 4, 2.4); R(sh(c, -0.8), 39, 7, 2, 3); R(c, 33, 1, 1, 5); R(c, 35, 1, 1, 5); R('#18101a', 36, 6); R('#4a3226', 9, 15, 1, 9); sack(p, 13, 8); sack(p, 19, 9, '#b8583c'); R('#6a4a34', 12, 15, 15, 2); }];
});

const staff = (P, E) => { P('#7a5636', 1, 6, 1, 26, true); P('#a87c50', 1, 6, 1, 4, true); };
const spade = (P, E) => { P('#7a5636', 1, 12, 1, 16, true); P('#9aa4b0', 0, 27, 3, 5, true); };
const bowl = (P, E) => { P('#e8e0d0', 0, 21, 5, 1, true); P('#4a78b0', 0, 22, 5, 2, true); };
const board = (P, E) => { P('#8a5a34', 0, 17, 6, 8, true); P('#efe2bc', 1, 18, 4, 6, true); P('#5a86b8', 1, 18, 4, 2, true); P('#b8443a', 2, 21, 2, 2, true); };
Object.assign(PEOPLE_AT_WORK, {
  k_roper: { skin: 'tan', tunic: '#7a8a6a', legs: '#5a4a3a', hat: 'band', hatCol: '#d8c8a4', hair: '#4a3222', beard: '#4a3222' },
  k_docker: { skin: 'brown', tunic: '#d8c8a8', legs: '#7a3a34', hat: PEOPLE_AT_WORK.k_porter.hat, hair: '#2a1c18' },
  k_lady: { skin: 'fair', robe: '#7a2f4a', top: '#e8c890', hat: 'scarf', hatCol: '#f1e6cc', collar: '#f1e6cc', trim: '#d8a94a' },
  k_gent: { skin: 'fair', robe: '#2f4a6a', hat: 'cap', hatCol: '#8a2f2a', hair: '#3a2a22', collar: '#e8dcc0', sash: '#d8a94a' },
  k_mason: { skin: 'tan', tunic: '#c8b08a', legs: '#6a5a4a', hat: 'cap', hatCol: '#a85a3a', hair: '#3a2a22', item: 'hammer' },
  k_pupil: { skin: 'fair', tunic: '#4a6a4a', legs: '#7a3a34', hat: 'cap', hatCol: '#4a6a4a', hair: '#8a5a34', item: board },
  k_mourner: { skin: 'pale', robe: '#33303c', hat: 'hood', hatCol: '#28262f', collar: '#4a4654' },
  k_digger: { skin: 'fair', tunic: '#6a5c4a', legs: '#4a4238', hat: 'hood', hatCol: '#5a4a3c', item: spade },
  k_villager: { skin: 'fair', robe: '#5f6a5a', top: '#c9bfa8', hat: 'scarf', hatCol: '#d8d0c0', item: PEOPLE_AT_WORK.k_woman.item },
  k_islander: { skin: 'brown', tunic: '#a8663a', legs: '#a8663a', hair: '#1e1418', hat: 'band', hatCol: '#5f9a48', item: PEOPLE_AT_WORK.k_fisher.item },
  k_islewoman: { skin: 'brown', robe: '#c08a4a', top: '#c08a4a', hat: 'longhair', collar: '#e8d8a0', item: PEOPLE_AT_WORK.k_baker.item },
  k_islekid: { skin: 'brown', tunic: '#d8a85a', legs: '#8a5a34', hair: '#1e1418', kid: 1 },
  k_coastman: { skin: 'dark', robe: '#efe6d0', hat: 'cap', hatCol: '#f4efe2', collar: '#c08a3a', item: staff },
  k_coastwoman: { skin: 'dark', robe: '#c8562e', top: '#e8a83a', hat: 'scarf', hatCol: '#c8562e', item: PEOPLE_AT_WORK.k_woman.item },
  k_potter: { skin: 'fair', robe: '#3f6a8a', hat: 'cap', hatCol: '#26303c', collar: '#e8e0d0', item: bowl },
  k_coastkid: { skin: 'dark', tunic: '#3f8a8a', legs: '#5a4630', hair: '#1a1218', kid: 1 },
});
export { PROPS, PEOPLE_AT_WORK, leaves };

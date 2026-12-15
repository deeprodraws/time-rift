import { TILE } from '../tiles.js';
import { grid, homeGate, topic, O } from '../islandkit.js';

// ---------- brushes shared with units 7 and 8 ----------

export const rnd = (a, b, i = 0) => { const n = Math.sin(a * 127.1 + b * 311.7 + i * 74.7) * 43758.5453; return n - Math.floor(n); };
// Smooth noise, 0 to 1, with blobs about `s` pixels across.
export function noise(x, y, s, i = 0) {
  const gx = Math.floor(x / s), gy = Math.floor(y / s), fx = x / s - gx, fy = y / s - gy;
  const a = rnd(gx, gy, i), b = rnd(gx + 1, gy, i), c = rnd(gx, gy + 1, i), d = rnd(gx + 1, gy + 1, i);
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
}

// Shaded, outlined shapes. A colour set is [lit, base, shaded].
export function pen(k) {
  const P = k.P;
  const box = (x, y, w, h, [l, m, d]) => {
    P(O, x, y, w, h);
    P(m, x + 1, y + 1, w - 2, h - 2);
    P(l, x + 1, y + 1, Math.max(1, w >> 3), h - 2);
    P(d, x + w - 1 - Math.max(1, w >> 2), y + 1, Math.max(1, w >> 2), h - 2);
  };
  // A roof or a tapering shaft: `wt` wide at the top, `wb` at the bottom.
  const trap = (cx, y, wt, wb, h, [l, m, d]) => {
    for (let i = 0; i < h; i++) {
      const w = Math.round(wt + (wb - wt) * (h < 2 ? 0 : i / (h - 1))), x = Math.round(cx - w / 2);
      P(O, x - 1, y + i, w + 2, 1); P(m, x, y + i, w, 1);
      P(l, x, y + i, Math.max(1, w >> 3), 1); P(d, x + w - Math.max(1, w >> 2), y + i, Math.max(1, w >> 2), 1);
    }
    P(O, Math.round(cx - wt / 2), y - 1, Math.round(wt), 1);
  };
  const ball = (cx, cy, rx, ry, [l, m, d], out = O) => {
    for (let y = -ry - 1; y <= ry + 1; y++) for (let x = -rx - 1; x <= rx + 1; x++) {
      const q = (x / (rx + 0.3)) ** 2 + (y / (ry + 0.3)) ** 2;
      if (q <= 1) P(x / rx + y / ry < -0.55 ? l : x / rx + y / ry > 0.6 ? d : m, cx + x, cy + y);
      else if (out && (x / (rx + 1.3)) ** 2 + (y / (ry + 1.3)) ** 2 <= 1) P(out, cx + x, cy + y);
    }
  };
  const line = (x0, y0, x1, y1, col, th = 1) => {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) P(col, Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), th, th);
  };
  const bricks = (x, y, w, h, base, mortar, alt) => {
    P(base, x, y, w, h);
    for (let j = 0; j < h; j += 4) {
      P(mortar, x, y + j + 3 > y + h - 1 ? y + h - 1 : y + j + 3, w, 1);
      for (let i = (j % 8 ? 2 : 6); i < w; i += 8) P(mortar, x + i, y + j, 1, Math.min(3, h - j));
      for (let i = (j % 8 ? 3 : 7); i < w - 8; i += 8) if (rnd(i, j, w) < 0.2) P(alt, x + i, y + j, 6, Math.min(3, h - j));
    }
  };
  return { P, box, trap, ball, line, bricks };
}

// A winding road through the points. Returns how far a pixel is from its middle.
export function road(W, H, ...lines) {
  const R = 24, dist = new Float32Array(W * H).fill(99);
  for (const pts of lines) {
    const at = i => pts[Math.max(0, Math.min(pts.length - 1, i))];
    for (let s = 0; s < pts.length - 1; s++) for (let t = 0; t <= 1; t += 0.025) {
      const q = [0, 1].map(a => {
        const p0 = at(s - 1)[a], p1 = at(s)[a], p2 = at(s + 1)[a], p3 = at(s + 2)[a];
        return Math.round(0.5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (3 * p1 - p0 - 3 * p2 + p3) * t * t * t));
      });
      for (let y = Math.max(0, q[1] - R); y < Math.min(H, q[1] + R); y++) for (let x = Math.max(0, q[0] - R); x < Math.min(W, q[0] + R); x++) {
        const d = Math.hypot(x - q[0], y - q[1]);
        if (d < dist[y * W + x]) dist[y * W + x] = d;
      }
    }
  }
  return (x, y) => dist[y * W + x] ?? 99;
}

// Paints all the ground pixel by pixel, so lands meet in ragged curves and not
// in squares. `colorAt(x, y)` picks the colour. Water tiles are left to
// shimmer, but the land laps over their edges with a rounded bank.
export function paintLand(map, colorAt, bank = ['#2a2430', '#6a6470']) {
  const W = map[0].length * TILE, H = map.length * TILE;
  let runs = null;
  const wet = (tx, ty) => !map[ty] || map[ty][tx] === undefined || map[ty][tx] === '~';
  const shore = (x, y, tx, ty) => {
    const lx = x - tx * TILE, ly = y - ty * TILE, r = 9;
    const L = !wet(tx - 1, ty), R = !wet(tx + 1, ty), U = !wet(tx, ty - 1), D = !wet(tx, ty + 1);
    let d = 99;
    const dl = lx, dr = TILE - 1 - lx, du = ly, dd = TILE - 1 - ly;
    if (L) d = Math.min(d, dl); if (R) d = Math.min(d, dr); if (U) d = Math.min(d, du); if (D) d = Math.min(d, dd);
    for (const [on, a, b] of [[L && U, dl, du], [R && U, dr, du], [L && D, dl, dd], [R && D, dr, dd]])
      if (on && a < r && b < r) d = Math.min(d, r - Math.hypot(r - a, r - b));
    for (const [on, a, b] of [[!L && !U && !wet(tx - 1, ty - 1), dl, du], [!R && !U && !wet(tx + 1, ty - 1), dr, du], [!L && !D && !wet(tx - 1, ty + 1), dl, dd], [!R && !D && !wet(tx + 1, ty + 1), dr, dd]])
      if (on) d = Math.min(d, Math.hypot(a, b));
    return d - (noise(x, y, 5, 77) * 3);
  };
  const build = () => {
    runs = [];
    for (let y = 0; y < H; y++) {
      let from = 0, col = null;
      const flush = x => { if (col) runs.push(col, from, y, x - from); };
      for (let x = 0; x < W; x++) {
        const tx = x >> 4, ty = y >> 4;
        let c = null;
        if (map[ty][tx] !== '~') c = colorAt(x, y);
        else {
          const d = shore(x, y, tx, ty);
          if (d < 1.5) c = colorAt(x, y);
          else if (d < 3) c = bank[1];
          else if (d < 4.5) c = bank[0];
        }
        if (c !== col) { flush(x); from = x; col = c; }
      }
      flush(W);
    }
  };
  return k => {
    if (!runs) build();
    for (let i = 0; i < runs.length; i += 4) k.P(runs[i], runs[i + 1], runs[i + 2], runs[i + 3], 1);
  };
}

// Scatters small things over the dry land. `draw(x, y, r)` gets a random 0 to 1.
export function scatter(map, step, seed, draw) {
  const W = map[0].length * TILE, H = map.length * TILE;
  for (let y = 4; y < H - 4; y += step) for (let x = 4; x < W - 4; x += step) {
    const px = x + Math.floor(rnd(x, y, seed) * (step - 2)), py = y + Math.floor(rnd(y, x, seed + 1) * (step - 2));
    const wet = (a, b) => !map[b >> 4] || map[b >> 4][a >> 4] === '~' || map[b >> 4][a >> 4] === undefined;
    if (wet(px - 4, py - 4) || wet(px + 4, py + 4) || wet(px + 4, py - 4) || wet(px - 4, py + 4)) continue;
    draw(px, py, rnd(px, py, seed + 2));
  }
}

// ---------- unit 6 ----------

const BRICK = ['#a4604c', '#7e4438', '#582c2c'];
const IRON = ['#77727e', '#4c4856', '#2e2a38'];
const STONE = ['#c4bcae', '#98907f', '#6a6258'];
const BRASS = ['#f0d080', '#c8922e', '#80561e'];
const WOODS = ['#a8794a', '#7a5032', '#4a3022'];

// A tall tapering smokestack with iron bands.
export function stack(k, cx, top, base, w) {
  const { P, trap, box } = pen(k);
  trap(cx, top + 5, w - 4, w + 4, base - top - 5, BRICK);
  for (let y = top + 9; y < base; y += 4) P('rgba(40,16,24,0.4)', cx - w / 2 + 2, y, w - 4, 1);
  for (const y of [top + 12, top + 34, top + 62]) if (y < base - 4) { P(O, cx - w / 2 - 1, y - 1, w + 2, 5); P(IRON[1], cx - w / 2, y, w, 3); P(IRON[0], cx - w / 2, y, w >> 2, 3); }
  box(cx - (w >> 1) - 1, top, w + 2, 7, IRON);
  P('#14101a', cx - w / 2 + 3, top + 1, w - 6, 2); P('#ff8a3a', cx - w / 2 + 5, top + 2, w - 10, 1);
}

function arched(k, x, y, w, h, lit) {
  const { P } = pen(k);
  P(O, x, y + 2, w, h - 2); P(O, x + 1, y + 1, w - 2, 1); P(O, x + 2, y, w - 4, 1);
  P(lit ? '#ffb14a' : '#2a2636', x + 1, y + 3, w - 2, h - 4); P(lit ? '#ffb14a' : '#2a2636', x + 2, y + 1, w - 4, 2);
  if (lit) P('#ffe08a', x + 2, y + 3, w - 4, h - 8);
  P('#3a2a30', x + (w >> 1), y + 1, 1, h - 2); P('#3a2a30', x + 1, y + (h >> 1), w - 2, 1);
  P(STONE[1], x - 1, y + h, w + 2, 2);
}

// The great works: three stacks, a saw tooth roof and a gear window. 224 x 154.
function factory(k) {
  const { P, box, trap, ball, bricks } = pen(k);
  k.shadow(8, 148, 214, 6, 0.45);
  stack(k, 30, 14, 92, 20);
  stack(k, 176, 2, 90, 24);
  stack(k, 206, 30, 96, 18);
  // saw tooth roof over the hall
  for (let i = 0; i < 8; i++) {
    const x = 8 + i * 26;
    if (x > 66 && x < 146) continue;
    for (let j = 0; j < 18; j++) {
      const w = Math.round(26 * (j + 1) / 18);
      P(O, x + 26 - w - 1, 62 + j, w + 2, 1); P(IRON[1], x + 26 - w, 62 + j, w, 1); P(IRON[0], x + 26 - w, 62 + j, 2, 1);
    }
    P(O, x + 20, 66, 5, 14); P('#c8b060', x + 21, 68, 3, 11); P('#fff0b0', x + 21, 69, 1, 4);
  }
  // the hall
  P(O, 7, 79, 210, 73);
  bricks(8, 80, 208, 70, BRICK[1], BRICK[2], '#8e5040');
  P(BRICK[0], 8, 80, 3, 70); P('rgba(30,10,30,0.35)', 188, 80, 28, 70);
  for (const x of [8, 38, 66, 146, 176, 208]) { box(x, 78, 8, 72, BRICK); P(STONE[1], x - 1, 78, 10, 3); }
  P(O, 6, 78, 212, 6); P(STONE[1], 7, 79, 210, 3); P(STONE[0], 7, 79, 210, 1);
  for (const [i, x] of [18, 50, 160, 190].entries()) {
    arched(k, x, 90, 14, 24, i !== 2);
    arched(k, x, 122, 14, 20, i === 1 || i === 2);
    k.L(x + 7, 102, 26, [255, 160, 60], 0.55);
  }
  // the gate tower with its great gear
  box(74, 34, 76, 118, IRON);
  bricks(76, 36, 70, 114, '#6a3c36', '#44242a', '#7a463c');
  P('rgba(255,255,255,0.12)', 76, 36, 4, 114); P('rgba(20,8,30,0.4)', 130, 36, 16, 114);
  trap(112, 20, 30, 80, 15, IRON);
  for (let x = 82; x < 146; x += 8) P('#8a8492', x, 33, 2, 2);
  box(107, 8, 10, 13, IRON); P('#ffb14a', 110, 11, 4, 6);
  // teeth, rim, spokes and the furnace glow behind them
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; box(Math.round(112 + Math.cos(a) * 28) - 3, Math.round(68 + Math.sin(a) * 28) - 3, 7, 7, BRASS); }
  ball(112, 68, 27, 27, BRASS);
  ball(112, 68, 20, 20, ['#ffcf6a', '#ff9a3a', '#d8602a']);
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; pen(k).line(112, 68, Math.round(112 + Math.cos(a) * 20), Math.round(68 + Math.sin(a) * 20), '#3a2430', 2); }
  ball(112, 68, 6, 6, BRASS); P('#3a2430', 111, 67, 3, 3);
  k.L(112, 68, 58, [255, 150, 60], 0.9);
  // the maw of the works
  P(O, 92, 106, 40, 46); P(O, 96, 102, 32, 4); P('#140c16', 94, 108, 36, 42); P('#140c16', 98, 104, 28, 4);
  P('#5a2420', 98, 134, 28, 16); P('#c8502a', 102, 142, 20, 8); P('#ffb14a', 108, 146, 8, 4);
  for (let x = 98; x < 128; x += 7) P('#2e2a38', x, 104, 2, 30);
  k.L(112, 146, 40, [255, 120, 50], 0.9);
  // fat pipes along the wall
  for (const [x, w] of [[2, 72], [150, 70]]) {
    P(O, x, 116, w, 9); P(IRON[1], x + 1, 117, w - 2, 7); P(IRON[0], x + 1, 118, w - 2, 2); P(IRON[2], x + 1, 122, w - 2, 2);
    for (let i = x + 8; i < x + w - 4; i += 18) box(i, 115, 5, 11, BRASS);
  }
  box(2, 118, 10, 34, IRON); box(212, 118, 10, 34, IRON);
}

// The layered grey city behind the works.
function tenements(k) {
  const { P, box, trap } = pen(k);
  const far = ['#8c8ca4', '#6e6e88', '#54546c'], near = ['#77758a', '#5a586e', '#403e52'];
  k.shadow(4, 82, 80, 4, 0.3);
  stack(k, 66, 2, 40, 10);
  box(6, 24, 24, 62, far); trap(18, 12, 2, 26, 12, far);
  box(52, 30, 30, 56, far); box(58, 22, 8, 9, far);
  box(24, 38, 34, 48, near); trap(41, 26, 6, 38, 13, ['#66647a', '#484658', '#32303f']);
  box(72, 52, 16, 34, near); box(0, 56, 18, 30, near);
  for (const [x, y, w, h] of [[8, 28, 20, 24], [54, 36, 26, 30], [28, 42, 26, 36], [74, 56, 12, 22], [2, 60, 14, 18]])
    for (let j = 0; j < h; j += 9) for (let i = 0; i < w; i += 7) {
      P('#2c2a3c', x + i, y + j, 3, 5);
      if (rnd(x + i, y + j, 5) < 0.4) P('#e8c070', x + i, y + j + 1, 3, 3);
    }
  for (let x = 2; x < 86; x += 3) P('#3a3848', x, 66 + Math.round(Math.sin(x / 9) * 3), 3, 1);
  for (const [x, c] of [[12, '#c8c4cc'], [22, '#a05858'], [76, '#c8c4cc']]) P(c, x, 68 + Math.round(Math.sin(x / 9) * 3), 4, 5);
}

// A Portuguese spice fort. 72 x 84.
function fort(k) {
  const { P, box, bricks } = pen(k);
  k.shadow(6, 80, 66, 4, 0.45);
  P(O, 33, 0, 3, 24); P('#8a8478', 34, 1, 1, 22);
  P(O, 36, 1, 20, 13); P('#f4ead0', 37, 2, 18, 11); P(O, 42, 3, 9, 9); P('#c8262c', 43, 4, 7, 6); P('#c8262c', 44, 10, 5, 1); P('#2a4f9a', 45, 5, 3, 4); P('#f4ead0', 46, 6, 1, 1); P('#f4ead0', 46, 8, 1, 1);
  box(18, 26, 36, 56, STONE); bricks(19, 27, 26, 54, STONE[1], STONE[2], '#a8a08e'); P(STONE[0], 19, 27, 3, 54);
  for (let x = 16; x < 52; x += 10) box(x, 17, 8, 11, STONE);
  box(16, 26, 40, 6, STONE);
  for (const x of [0, 50]) {
    box(x, 46, 22, 36, STONE); bricks(x + 1, 47, 15, 34, STONE[1], STONE[2], '#a8a08e'); P(STONE[0], x + 1, 47, 2, 34);
    for (let i = 0; i < 22; i += 8) box(x + i, 38, 6, 10, STONE);
    P('#1b1420', x + 7, 56, 7, 6); P('#4c4856', x + 8, 58, 9, 3); P('#77727e', x + 8, 58, 9, 1);
  }
  arched(k, 31, 38, 10, 18, true);
  P(O, 27, 60, 18, 22); P(O, 30, 57, 12, 3); P('#4a3022', 29, 62, 14, 20); P('#4a3022', 31, 59, 10, 3);
  for (const x of [33, 38]) P('#2e1c18', x, 60, 1, 22);
  P(BRASS[1], 30, 70, 12, 2);
  k.L(36, 46, 28, [255, 190, 100], 0.8);
}

// A Ming hall: red columns and a sweeping blue tiled roof. 68 x 56.
function mingHall(k) {
  const { P, box, trap } = pen(k);
  k.shadow(6, 51, 60, 5, 0.4);
  box(8, 45, 52, 9, STONE);
  P(O, 13, 27, 42, 19); P('#e8dcc0', 14, 28, 40, 17);
  for (const x of [14, 24, 40, 50]) box(x, 27, 5, 19, ['#e86048', '#c03a2c', '#80241e']);
  P(O, 29, 32, 10, 14); P('#7a2a1c', 30, 33, 8, 13); P('#e8b84a', 33, 38, 2, 2);
  const tile = ['#5a86a8', '#356080', '#24405a'];
  trap(34, 15, 34, 58, 12, tile);
  for (let x = 12; x < 58; x += 5) P('#6f9ab8', x, 19, 1, 8);
  P(O, 0, 22, 8, 5); P(O, 60, 22, 8, 5); P(tile[1], 1, 23, 6, 3); P(tile[1], 61, 23, 6, 3); P('#e8b84a', 0, 20, 3, 3); P('#e8b84a', 65, 20, 3, 3);
  P('#e8b84a', 5, 27, 58, 2);
  trap(34, 4, 16, 34, 9, tile); box(18, 1, 32, 5, tile); P(BRASS[0], 17, 0, 3, 3); P(BRASS[0], 48, 0, 3, 3);
  for (const x of [8, 56]) { P(O, x, 28, 6, 8); P('#ff6a48', x + 1, 29, 4, 6); P('#ffd27a', x + 2, 31, 2, 2); k.L(x + 3, 32, 22, [255, 130, 80], 0.8); }
}

// A shut and barred gate: the closed door. 58 x 50.
function shutGate(k) {
  const { P, box, trap } = pen(k);
  k.shadow(4, 45, 52, 4, 0.4);
  box(8, 16, 42, 31, WOODS);
  for (let x = 12; x < 48; x += 5) P(WOODS[2], x, 17, 1, 29);
  P(O, 28, 16, 2, 31);
  for (const y of [22, 40]) for (let x = 11; x < 48; x += 6) P('#22202a', x, y, 2, 2);
  box(5, 28, 48, 7, IRON); P(BRASS[1], 25, 27, 8, 9); P(O, 28, 30, 2, 4);
  for (const x of [2, 49]) box(x, 12, 7, 36, ['#7a5a42', '#56382a', '#34221c']);
  trap(29, 2, 42, 58, 12, ['#66708a', '#465068', '#2a3044']);
  box(10, 0, 38, 4, ['#66708a', '#465068', '#2a3044']);
  for (let x = 6; x < 54; x += 5) P('#2a3044', x, 7, 1, 6);
}

// A trading junk at anchor. 46 x 46.
function junk(k) {
  const { P, trap, box } = pen(k);
  P('rgba(10,16,40,0.4)', 3, 41, 40, 4);
  P(O, 22, 2, 3, 30);
  trap(17, 5, 16, 22, 22, ['#d08858', '#a85c38', '#743a28']);
  for (let y = 9; y < 26; y += 4) P('#5a2c20', 7, y, 20, 1);
  trap(33, 13, 9, 13, 14, ['#d08858', '#a85c38', '#743a28']);
  trap(23, 30, 40, 28, 11, WOODS);
  box(32, 24, 11, 7, WOODS);
  P(BRASS[1], 6, 33, 34, 1); P('#c8262c', 25, 1, 8, 4);
  for (let x = 2; x < 44; x += 5) P('rgba(220,235,255,0.5)', x, 42 + (x % 2), 3, 1);
}

// An iron steam gunboat. 82 x 66.
function gunboat(k) {
  const { P, box, trap, ball } = pen(k);
  P('rgba(10,16,40,0.45)', 4, 58, 76, 6);
  P(O, 14, 4, 2, 34); P(O, 66, 10, 2, 30);
  P(O, 16, 4, 14, 9); P('#c8262c', 17, 5, 12, 7); P('#f4ead0', 21, 7, 4, 3);
  for (const [x, y] of [[29, 8], [46, 14]]) {
    box(x, y, 11, 34 - (y - 8), ['#5a5662', '#38343f', '#1e1a26']);
    P(O, x, y + 4, 11, 5); P('#b8402c', x + 1, y + 5, 9, 3);
    P('#ff8a3a', x + 3, y + 1, 5, 1);
  }
  box(22, 32, 42, 12, STONE);
  for (let x = 27; x < 60; x += 8) { P(O, x, 35, 5, 5); P('#ffcf6a', x + 1, 36, 3, 3); }
  trap(41, 44, 80, 62, 16, ['#6a6674', '#46424f', '#262230']);
  P('#b8402c', 9, 56, 66, 3); P(BRASS[1], 2, 45, 78, 1);
  for (let x = 6; x < 80; x += 7) P('#8a8694', x, 48, 1, 1);
  ball(20, 51, 11, 11, IRON);
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; pen(k).line(20, 51, Math.round(20 + Math.cos(a) * 10), Math.round(51 + Math.sin(a) * 10), '#1e1a26'); }
  ball(20, 51, 3, 3, BRASS);
  box(64, 37, 10, 8, IRON); P(O, 72, 39, 10, 4); P(IRON[1], 72, 40, 9, 2);
  for (let x = 4; x < 80; x += 6) P('rgba(220,235,255,0.45)', x, 61 + (x % 3), 4, 1);
  k.L(40, 38, 30, [255, 190, 110], 0.7);
}

// A dock crane with a crate in the air. 46 x 82.
function crane(k) {
  const { P, box, line } = pen(k);
  k.shadow(8, 76, 34, 5, 0.4);
  for (const x of [24, 36]) { line(x - 1, 12, x - 1, 77, O, 4); line(x, 12, x, 76, IRON[1], 2); }
  for (let y = 16; y < 74; y += 12) { line(25, y, 36, y + 12, IRON[0]); line(36, y, 25, y + 12, IRON[2]); P(IRON[0], 24, y, 14, 2); }
  box(18, 74, 26, 7, STONE);
  box(1, 6, 45, 8, ['#f0c060', '#c8922e', '#80561e']);
  for (let x = 4; x < 42; x += 6) P(O, x, 8, 3, 4);
  line(30, 0, 4, 7, IRON[2]); line(30, 0, 44, 7, IRON[2]); box(28, 0, 5, 7, IRON);
  box(34, 14, 11, 10, IRON);
  line(8, 14, 8, 36, '#2a2430'); line(8, 36, 2, 44, '#2a2430'); line(8, 36, 15, 44, '#2a2430');
  k.crate(1, 43, 16, 14);
}

// A black steam locomotive on the line. 100 x 52.
export function loco(k) {
  const { P, box, trap, ball, line } = pen(k);
  k.shadow(4, 46, 94, 4, 0.45);
  box(4, 14, 30, 28, ['#5a8a6a', '#356048', '#1f3c30']); box(1, 9, 36, 7, IRON);
  for (const x of [8, 21]) { P(O, x, 19, 10, 11); P('#ffcf6a', x + 1, 20, 8, 9); P('#fff3b8', x + 2, 21, 2, 4); }
  box(32, 21, 52, 18, ['#6a6674', '#423e4c', '#242030']);
  for (const x of [42, 56, 70]) P(BRASS[1], x, 22, 3, 16);
  box(70, 4, 10, 18, IRON); trap(75, 1, 16, 10, 5, IRON);
  ball(52, 20, 6, 5, BRASS); ball(63, 21, 4, 3, IRON);
  ball(84, 30, 7, 8, ['#5a5662', '#38343f', '#1e1a26']);
  P(O, 86, 24, 6, 6); P('#fff3b8', 87, 25, 4, 4); k.L(92, 27, 34, [255, 230, 160], 0.9);
  box(2, 37, 92, 5, ['#e0604a', '#b0342c', '#701e1e']);
  for (let i = 0; i < 9; i++) P(IRON[0], 92 + Math.floor(i / 2), 40 + i, 2, 1);
  line(92, 41, 99, 49, IRON[1], 2);
  for (const [x, r] of [[12, 6], [28, 6], [46, 8], [65, 8], [82, 5]]) {
    ball(x, 50 - r, r, r, ['#c04a3a', '#8a2a26', '#501a1c']);
    ball(x, 50 - r, r - 3, r - 3, IRON, null);
    P('#e8e2d0', x, 50 - r, 1, 1);
  }
  box(44, 41, 24, 3, STONE);
}

function coal(k) {
  const { P } = pen(k);
  k.shadow(2, 19, 36, 4, 0.4);
  for (let y = 0; y < 18; y++) { const w = 8 + Math.round(y * 1.7); P(O, 20 - (w >> 1) - 1, 3 + y, w + 2, 1); P('#241f2a', 20 - (w >> 1), 3 + y, w, 1); }
  for (let i = 0; i < 46; i++) { const y = 4 + Math.floor(rnd(i, 3, 2) * 16), w = 6 + y * 1.6, x = 20 - w / 2 + rnd(i, 5, 7) * (w - 3); P(x < 17 ? '#5a5468' : '#3c3648', Math.round(x), y + 1, 3, 2); P('#8a849a', Math.round(x), y + 1, 1, 1); }
  P('#ff8a3a', 14, 17, 2, 1); P('#ff8a3a', 27, 14, 1, 1);
  pen(k).line(33, 2, 24, 14, WOODS[1], 2); P(O, 31, 0, 8, 6); P(IRON[0], 32, 1, 6, 4);
}

function gearPile(k) {
  const { P, ball, box } = pen(k);
  k.shadow(3, 25, 40, 4, 0.4);
  const gear = (cx, cy, r, set) => {
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + r; box(Math.round(cx + Math.cos(a) * r) - 2, Math.round(cy + Math.sin(a) * r) - 2, 5, 5, set); }
    ball(cx, cy, r - 1, r - 1, set); ball(cx, cy, r >> 1, r >> 1, ['#22202c', '#2e2a38', '#4c4856'], null); ball(cx, cy, 2, 2, set, null);
  };
  gear(14, 14, 11, IRON);
  gear(32, 20, 8, BRASS);
  gear(24, 7, 5, ['#d88058', '#a8502e', '#6e301e']);
}

function bales(k) {
  const { P, box } = pen(k);
  k.shadow(2, 21, 30, 3, 0.4);
  for (const [x, y] of [[2, 11], [18, 12], [10, 1]]) {
    box(x, y, 15, 11, ['#fbf6e8', '#dcd4c2', '#a89e8c']);
    P('#6e4a34', x + 3, y, 1, 11); P('#6e4a34', x + 10, y, 1, 11); P('#2a4f7a', x + 5, y + 4, 3, 3);
  }
}

function telegraph(k) {
  const { P, box } = pen(k);
  k.shadow(6, 56, 10, 3, 0.4);
  box(6, 2, 5, 56, WOODS);
  for (const y of [6, 14]) { box(0, y, 18, 4, WOODS); for (const x of [1, 5, 12, 15]) P('#9ae0d0', x, y - 2, 2, 2); }
}

export function gasLamp(k) {
  const { P, box } = pen(k);
  k.shadow(3, 30, 8, 3, 0.35);
  box(4, 10, 4, 22, IRON); box(2, 28, 8, 5, IRON);
  box(1, 2, 10, 10, IRON); P('#d8ff9a', 3, 4, 6, 6); P('#ffffe0', 4, 5, 2, 3); box(3, 0, 6, 3, IRON);
  k.L(6, 7, 44, [215, 240, 150], 0.9);
}

function fence(k) {
  const { P } = pen(k);
  k.shadow(1, 16, 40, 2, 0.3);
  for (const y of [5, 12]) { P(O, 0, y - 1, 40, 4); P(IRON[1], 0, y, 40, 2); }
  for (let x = 1; x < 40; x += 6) { P(O, x, 1, 4, 16); P(IRON[1], x + 1, 2, 2, 14); P(IRON[0], x + 1, 2, 1, 3); P(O, x + 1, 0, 2, 2); }
}

export default function unit6() {
  const COLS = 34, ROWS = 30;
  const g = grid(COLS, ROWS);
  g.area(2, 15, 5, 4, '~');                                        // the spice harbour
  g.area(26, 8, 5, 5, '~');                                        // the gunboat dock
  const map = g.done(), W = COLS * TILE, H = ROWS * TILE;
  const way = road(W, H,
    [[150, 364], [184, 322], [150, 282], [136, 246], [182, 236], [232, 232], [272, 214], [306, 240], [356, 270], [400, 282], [430, 268]],
    [[272, 214], [272, 180]], [[136, 246], [138, 214]]);
  // West of the wavy line the old trading world is still green.
  const west = (x, y) => x + (noise(x, y, 26, 3) - 0.5) * 60 + Math.max(0, y - 280) * 0.8 < 166;
  const colorAt = (x, y) => {
    const d = way(x, y) + (noise(x, y, 7, 4) - 0.5) * 3;
    const n = noise(x, y, 22, 1) * 0.7 + noise(x, y, 7, 2) * 0.3;
    if (west(x, y)) {
      if (d < 13) return n < 0.5 ? '#b59a76' : '#c2a883';
      if (d < 15) return '#7a6a50';
      return n < 0.38 ? '#55704a' : n < 0.62 ? '#617c50' : '#6e8857';
    }
    if (d < 13) {   // granite setts
      const row = y >> 2, off = row % 2 ? 3 : 0, col = Math.floor((x + off) / 7);
      if ((y & 3) === 3 || (x + off) % 7 === 0) return '#4e4856';
      const r = rnd(col, row, 8);
      return (y & 3) === 0 ? (r < 0.5 ? '#a9a2ac' : '#b6afb6') : r < 0.33 ? '#827b88' : r < 0.66 ? '#8e8792' : '#99919a';
    }
    if (d < 16) return d < 14.5 ? '#d0c8c4' : '#383240';
    return n < 0.36 ? '#4c444c' : n < 0.52 ? '#554c52' : n < 0.68 ? '#5e5458' : '#665b5c';
  };
  const land = paintLand(map, colorAt, ['#1e1a28', '#8a8290']);

  const ground = k => {
    const P = k.P;
    land(k);
    scatter(map, 9, 11, (x, y, r) => {
      if (way(x, y) < 17) return;
      if (west(x, y)) { if (r < 0.5) { P('#86a462', x, y, 1, 3); P('#46603e', x + 2, y + 1, 1, 2); } else if (r < 0.58) { P('#f0d878', x, y, 2, 2); } return; }
      if (r < 0.2) { P('#2c2632', x, y, 2, 2); P('#8a8090', x, y, 1, 1); }
      else if (r < 0.32) { P('#7a6e70', x, y, 3, 1); P('#38303a', x, y + 1, 3, 1); }
      else if (r < 0.36) { P('#b86a3a', x, y, 1, 1); P('#38303a', x + 1, y + 1, 2, 1); }
    });
    // oil on the dock water
    for (let i = 0; i < 9; i++) { const x = 422 + Math.floor(rnd(i, 4, 4) * 62), y = 136 + Math.floor(rnd(i, 6, 6) * 64); P('rgba(150,90,200,0.35)', x, y, 9, 2); P('rgba(90,200,170,0.3)', x + 2, y + 2, 8, 1); P('rgba(20,14,30,0.35)', x - 3, y - 1, 8, 1); }
    // stone quays
    for (const [x, y, w] of [[420, 208, 72], [36, 304, 72]]) { P(O, x, y - 1, w, 8); for (let i = 0; i < w - 1; i += 10) { P('#9a93a2', x + i + 1, y, 9, 3); P('#5e586a', x + i + 1, y + 3, 9, 3); } }
    // the railway: ballast, sleepers, two bright rails
    for (let x = 214; x < 512; x += 2) { const j = Math.floor(rnd(x, 1, 9) * 3); P('#3a343e', x, 316 - j, 2, 20 + j * 2); P('#726870', x, 318 + (x % 5), 1, 1); P('#726870', x + 1, 330 - (x % 3), 1, 1); }
    for (let x = 216; x < 510; x += 8) { P('#241c22', x, 317, 5, 18); P('#6b4a36', x, 317, 4, 17); P('#8a6448', x, 317, 1, 17); }
    for (const y of [321, 329]) { P('#1e1a26', 214, y + 2, 298, 1); P('#cfd2e0', 214, y, 298, 1); P('#7c7e92', 214, y + 1, 298, 1); }
    // grates breathing furnace light
    for (const [x, y] of [[226, 196], [318, 196], [240, 282]]) { P(O, x, y, 14, 9); P('#d8602a', x + 1, y + 1, 12, 7); for (let i = 2; i < 13; i += 3) P('#2e2a38', x + i, y + 1, 1, 7); if (y < 300) k.L(x + 7, y + 4, 22, [255, 130, 50], 0.8); }
    // puddles that catch the lamplight
    for (const [x, y, w] of [[212, 296, 24], [356, 232, 20], [392, 168, 16], [256, 362, 18]]) { P('#2e2a40', x + 2, y, w - 4, 1); P('#38344c', x, y + 1, w, 4); P('#2e2a40', x + 3, y + 5, w - 6, 1); P('#8c90b8', x + 4, y + 2, 6, 1); P('#c8a878', x + w - 8, y + 3, 4, 1); }
  };

  return {
    name: 'Consequences of Industrialization', unit: 6, tex: 'u6', map,
    ground,
    shelves: [{ cx: 272, cy: 196, rx: 256, ry: 172 }, { cx: 196, cy: 272, rx: 168, ry: 126 }],
    light: { ambient: [0.66, 0.58, 0.68] },
    weather: 'ash',
    smoke: [[192, 14], [338, 2], [368, 30], [139, 12], [449, 28]],
    portals: {
      home: homeGate(150, 344),
      c16: topic(138, 218, '#2fa6a0', 'ch16-asian-transitions'),
      c17: topic(272, 196, '#d9722e', 'ch17-industrial-west'),
      c18: topic(430, 252, '#c8465a', 'ch18-industrialization-imperialism')
    },
    props: [
      ['city1', 90, 86, 118, 96, tenements, [82, 74, 74, 24]],
      ['city2', 90, 86, 428, 112, tenements, [392, 90, 74, 24]],
      ['works', 224, 154, 272, 154, factory, [164, 106, 216, 50]],
      ['shut', 58, 50, 140, 146, shutGate, [114, 130, 52, 18]],
      ['ming', 68, 56, 84, 160, mingHall, [54, 140, 60, 22]],
      ['fort', 72, 84, 58, 236, fort, [24, 200, 70, 38]],
      ['junk', 46, 46, 68, 288, junk, null],
      ['boat', 82, 66, 455, 196, gunboat, null],
      ['crane', 46, 82, 492, 258, crane, [482, 248, 26, 12]],
      ['loco', 100, 52, 318, 332, loco, [268, 312, 100, 22]],
      ['coal', 40, 24, 236, 368, coal, [219, 354, 34, 13]],
      ['gears', 44, 30, 384, 248, gearPile, [364, 236, 40, 12]],
      ['coal2', 40, 24, 388, 170, coal, [371, 156, 34, 13]],
      ['bales', 34, 24, 470, 232, bales, [455, 218, 30, 13]],
      ['bales2', 34, 24, 204, 186, bales, [189, 172, 30, 13]],
      ['pole1', 18, 60, 228, 306, telegraph, [225, 301, 6, 5]],
      ['pole2', 18, 60, 394, 318, telegraph, [391, 313, 6, 5]],
      ['rail1', 40, 18, 440, 214, fence, [421, 208, 40, 6]],
      ['gas1', 12, 34, 236, 208, gasLamp, [233, 203, 6, 5]],
      ['gas2', 12, 34, 310, 208, gasLamp, [307, 203, 6, 5]],
      ['gas3', 12, 34, 204, 314, gasLamp, [201, 309, 6, 5]],
      ['gas4', 12, 34, 398, 260, gasLamp, [395, 255, 6, 5]],
      ['gas5', 12, 34, 104, 222, gasLamp, [101, 217, 6, 5]],
      ['crate1', 12, 12, 112, 310, k => k.crate(1, 1), [107, 303, 10, 7]],
      ['crate2', 12, 12, 96, 316, k => k.crate(1, 1), [91, 309, 10, 7]],
      ['barrel1', 10, 14, 122, 314, k => k.barrel(1, 1), [118, 307, 8, 7]],
      ['barrel2', 10, 14, 188, 162, k => k.barrel(1, 1), [184, 155, 8, 7]],
      ['sign', 14, 20, 208, 362, k => k.sign(1, 1), [205, 357, 8, 5]]
    ],
    signs: [
      { x: 208, y: 366, name: 'Signpost', lines: ['UNIT 6: CONSEQUENCES OF INDUSTRIALIZATION', 'Spice forts in the west, the great works in the north, the gunboats in the east. Chapters 16, 17 and 18.', 'The purple gate takes you back to Rift Island.'] },
      { x: 140, y: 154, name: 'Barred gate', lines: ['Shut from the inside.', 'Under the Tokugawa, the Dutch traders were kept on Deshima, an island in Nagasaki Bay.'] },
      { x: 220, y: 168, name: 'The Factory', plaque: true, lines: ['Steam engines could run many machines at once, so workers were gathered under one roof.', 'In factories work was more specialized and closely watched.'] },
      { x: 84, y: 172, name: 'Ming Hall', plaque: true, lines: ['The Ming dynasty took power in China in 1368.', "Early Ming rulers sent Zheng He's huge fleets across the Indian Ocean, then ended the voyages."] },
      { x: 100, y: 208, name: 'Portuguese Fort', plaque: true, lines: ['The Portuguese seized Goa in 1510 and Malacca in 1511.', 'Their forts served as naval bases and as warehouses for Asian trade goods.'] },
      { x: 84, y: 312, name: 'Chinese Junk', plaque: true, lines: ['Chinese junks used magnetic compasses, watertight compartments and rudders at the stern.', "Zheng He's fleets sailed as far as East Africa."] },
      { x: 468, y: 216, name: 'Steam Gunboat', plaque: true, lines: ['Steamships could travel up rivers that sailing ships could not.', 'They carried Western military power deep into Asia and Africa.'] },
      { x: 320, y: 344, name: 'Steam Locomotive', plaque: true, lines: ['Railroads, steamships and the telegraph greatly sped up trade after the 1850s.', 'They helped tie the world into one economy.'] }
    ],
    lights: [{ x: 272, y: 200, r: 60, col: [255, 150, 70], a: 0.6 }],
    people: [
      { name: 'Portuguese trader', sprite: 'portuguese', x: 106, y: 238, talks: [
        ['Vasco da Gama reached India by sea in 1498. After him came forts.', 'Goa in 1510. Malacca in 1511.'],
        ['We call our warehouses factories. Spices wait in them for the ships. No smoke at all.']
      ] },
      { name: 'Mill worker', sprite: 'mason', x: 214, y: 270, flip: true, talks: [
        ['My grandmother spun at home for a city merchant. That is proto-industrialization.', 'Now the machines have their own house, and we live around it.'],
        ['Some folk smash the new machines. They call it Luddism.']
      ] },
      { name: 'Sepoy', sprite: 'sepoy', x: 462, y: 278, flip: true, talks: [
        ['Sepoys are Indian troops who serve the British East India Company.', 'In 1857 the Great Rebellion began among us.'],
        ['The British political establishment in India is called the Raj.']
      ] },
      { name: 'Old scholar', sprite: 'chronicler', x: 330, y: 180, talks: [
        ['Britain, Russia and France made the Triple Entente. Germany, Austria-Hungary and Italy made the Triple Alliance.', 'Two camps, and very full factories.'],
        ['Karl Marx saw history as class struggle. Listen to the works at night and guess who he meant.']
      ] }
    ]
  };
}

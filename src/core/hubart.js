// Rift Island, the hub: a floating island in the void between the eras.
//
// The island is painted once, like an overworld map: the game's own tiles
// (sakura, pagoda, mosque, palms) from tiles.js, then freehand stone, props
// and the cliff under the island. Tall props become separate sprites so you
// can walk behind them. Lighting is baked into two pictures that HubScene
// lays over everything: one that darkens the night (multiply) and one that
// adds the glow of lamps and portals (add).
//
// Depth comes from a few cheap tricks rather than more detail: everything
// tall throws a long moon shadow (light from the upper left), the plaza is a
// raised terrace with a real stone face, the grass catches light at the rim,
// the cliff is lit from one side, and the sky behind the island is two
// separate layers that HubScene scrolls slower than the ground (parallax).

import { paintMap, paintThing, THINGS, TILE } from './tiles.js';

// Where moon shadows fall: per pixel of height, this far right and down.
const SHADOW_DX = 0.5, SHADOW_DY = 0.24;
export const SKY_PAD = 24;   // the sky pictures overhang the map this much

export const HUB_W = 36, HUB_H = 42;              // tiles
export const ISLAND = { cx: 288, cy: 178, rx: 270, ry: 150 };
// A second shelf of rock to the south, for the portal walk. The two overlap.
const WALK = { cx: 288, cy: 440, rx: 270, ry: 152 };
// 1 at an island's edge, under 1 inside it, for whichever shelf is nearer.
const shelf = (x, y, pad = 0) => {
  const w = Math.sin(x * 0.07) * 4 + Math.sin(x * 0.19) * 2;
  return Math.min(...[ISLAND, WALK].map(l => ((x - l.cx) / (l.rx - pad)) ** 2 + ((y - l.cy - w) / (l.ry - pad)) ** 2));
};

const O = '#1b1226';

// Cheap deterministic noise, same as tiles.js.
function rnd(a, b, i) { const n = Math.sin(a * 127.1 + b * 311.7 + i * 74.7) * 43758.5453; return n - Math.floor(n); }

// Is (x, y) on the island? `pad` shrinks it, to keep feet off the edge.
export function onIsland(x, y, pad = 0) {
  return shelf(x, y, pad) < 1;
}

// ---------- where things are ----------

// Portal slots. A chapter picks one with "portal" in data/chapters/index.json.
export const PORTALS = {
  japan:  { x: 62,  y: 186, sc: 1.15, inner: ['#d6432e', '#ffb14a', '#ffd9e6', '#5a1a2a'], stone: ['#c8262c', '#e8452e', '#8a1a12'], glow: [255, 140, 110], tint: 0xff7a5a },
  islam:  { x: 468, y: 186, sc: 1.15, inner: ['#2a6fd0', '#3fe0ff', '#bff4ff', '#0d1a4a'], stone: ['#e4dccb', '#f3efe6', '#9a9182'], glow: [110, 200, 255], tint: 0x5ac8ff },
  empire: { x: 176, y: 66,  sc: 1.15, inner: ['#c88a1a', '#ffd75e', '#fff3b8', '#5a3a0a'], stone: ['#8a8478', '#b5ad9e', '#5a5448'], glow: [255, 200, 90], tint: 0xffc84a },
  sealed: { x: 340, y: 66,  sc: 1.15, inner: ['#6a3fd0', '#b48aff', '#ecdcff', '#1d0d4a'], stone: ['#6a6478', '#8a84a0', '#4a4458'], glow: [180, 140, 255], tint: 0xb48aff }
};
// Every other chapter has its own small gate on the portal walk, in book order:
// seven to a row. Ids are 'c' + the chapter number. [number, gate color]
const WALK_GATES = [[1, '#c98a4a'], [2, '#2fa6a0'], [3, '#7a9a3a'], [4, '#c8465a'], [5, '#3a8a5a'], [6, '#5a80e0'], [7, '#d9822e'],
  [8, '#2faa90'], [9, '#8a6ad0'], [10, '#8aa0b4'], [11, '#d09040'], [12, '#d0a030'], [13, '#b07a3a'], [14, '#c07a80'],
  [16, '#c9783a'], [17, '#c8662e'], [18, '#5a7aa0'], [19, '#2f9a60'], [20, '#2f9a8a'], [21, '#c8503a'], [22, '#8a8460']];
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (h, to, t) => '#' + rgb(h).map((v, i) => Math.round(v + (rgb(to)[i] - v) * t).toString(16).padStart(2, '0')).join('');
export const WALK_ROWS = [372, 450, 528];   // where the feet of each row of gates are
WALK_GATES.forEach(([n, col], i) => {
  const sc = 0.82, cx = 288 + (i % 7 - 3) * 62;
  PORTALS['c' + n] = { walk: n, sc, x: cx - Math.round(40 * sc) / 2, y: WALK_ROWS[Math.floor(i / 7)] - Math.round(46 * sc),
    inner: [col, mix(col, '#ffffff', 0.35), mix(col, '#ffffff', 0.75), mix(col, '#000000', 0.7)],
    stone: ['#8a8478', '#b5ad9e', '#5a5448'], glow: rgb(mix(col, '#ffffff', 0.35)), tint: parseInt(mix(col, '#ffffff', 0.3).slice(1), 16) };
});

export const portalBox = p => {
  const w = Math.round(40 * p.sc), h = Math.round(46 * p.sc);
  return { w, h, cx: p.x + w / 2, base: p.y + h };
};

export const SPAWN = { x: 288, y: 252 };

// The tile map: grass everywhere, with the game's own buildings and trees.
function buildRows() {
  const g = Array.from({ length: HUB_H }, () => Array(HUB_W).fill('.'));
  const put = (tx, ty, s) => [...s].forEach((ch, i) => { if (g[ty] && tx + i < HUB_W) g[ty][tx + i] = ch; });
  // The Japan garden (west): pagoda, stone lanterns, a koi pond, sakura.
  put(4, 9, 'LXYXL');
  put(3, 7, 'S'); put(9, 7, 'S'); put(11, 9, 'S'); put(2, 10, 'S'); put(12, 12, 'P');
  put(8, 11, '~~~'); put(8, 12, '~~~'); put(7, 12, 'K'); put(11, 11, 'B');
  put(3, 16, 'S'); put(12, 16, 'S'); put(2, 14, 'B');
  // The Ottoman garden (east): marble court, mosque, palms and a fountain.
  for (let ty = 5; ty <= 13; ty++) put(24, ty, 'mmmmmmmmmm');
  for (let ty = 6; ty <= 10; ty++) put(25, ty, 'XXXXXXX');
  put(28, 10, '&');
  put(24, 8, 'Q'); put(32, 9, 'Q'); put(33, 11, 'C');
  put(24, 12, 'gFg'); put(29, 12, 'J');
  put(33, 15, 'Q'); put(21, 18, 'C');
  return g.map(r => r.join(''));
}
export const HUB_ROWS = buildRows();

// ---------- drawing helpers (flat rectangles, like tiles.js) ----------

// c: a canvas context. ox, oy: where the context sits in the world, so
// lights end up in world coordinates when a prop is drawn into its own sprite.
function kit(c, ox = 0, oy = 0, lights = []) {
  const P = (col, x, y, w = 1, h = 1) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
  const L = (x, y, r, col, a = 1) => lights.push({ x: x + ox, y: y + oy, r, col, a });
  const k = {
    P, L, lights,
    shadow(x, y, w, h = 3, a = 0.3) { P(`rgba(24,12,48,${a})`, x, y, w, h); P(`rgba(24,12,48,${a / 2})`, x + 1, y + h, w - 2, 1); },
    cobbles(x0, y0, w, h, pal = ['#a8a3b2', '#b5b0c0', '#9d98a8', '#c0bbcb'], gap = '#7a7588') {
      P(gap, x0, y0, w, h);
      for (let y = y0; y < y0 + h; y += 4) {
        const off = ((y - y0) / 4) % 2 ? 2 : 0;
        for (let x = x0 - off; x < x0 + w; x += 5) {
          const sx = Math.max(x, x0), ex = Math.min(x + 4, x0 + w);
          if (ex > sx) { P(pal[Math.floor(rnd(x, y, 1) * pal.length)], sx, y, ex - sx, Math.min(3, y0 + h - y)); P('rgba(255,255,255,0.18)', sx, y, Math.max(1, ex - sx - 1), 1); }
        }
      }
      for (let i = 0; i < w * h / 900; i++) P('rgba(90,120,60,0.45)', x0 + Math.floor(rnd(i, x0, 3) * w), y0 + Math.floor(rnd(i, y0, 4) * h), 2, 1);
      // a soft edge where the stones meet the grass
      P('rgba(24,12,48,0.18)', x0, y0 + h, w, 2);
    },
    grassDetail(x0, y0, w, h, dense = 1) {
      const cols = ['#7dbb62', '#4b863f', '#8ccc6a'];
      for (let i = 0; i < w * h / 40 * dense; i++) {
        const x = x0 + Math.floor(rnd(i, 7, x0) * w), y = y0 + Math.floor(rnd(i, 9, y0) * h), q = rnd(i, 3, 3);
        if (q < 0.55) { P(cols[i % 3], x, y, 1, 2); P(cols[(i + 1) % 3], x + 1, y + 1, 1, 1); }
        else if (q < 0.7) { P(['#f4d03f', '#f08fb0', '#ffffff', '#9fc4ff', '#ff8a5c'][i % 5], x, y, 1, 1); P('rgba(255,255,255,0.5)', x, y - 1, 1, 1); }
        else if (q < 0.74) { P('#3f7a35', x, y, 3, 2); P('#5d9c4b', x, y, 2, 1); }
      }
    },
    flowerPatch(x, y, w, h, cols) {
      P('#3f7a35', x, y + 1, w, h - 1);
      for (let i = 0; i < w * h / 3; i++) { const px = x + Math.floor(rnd(i, x, y) * w), py = y + Math.floor(rnd(i, y, x) * h); P(cols[i % cols.length], px, py); if (i % 3 === 0) P('#2d5a28', px, py + 1); }
    },
    mosaic(cx, cy, r, cols) {
      for (let yy = -r; yy <= r; yy++) for (let xx = -r * 2; xx <= r * 2; xx++) {
        const d = Math.hypot(xx / 2, yy) / r; if (d > 1) continue;
        const ring = Math.floor(d * 5), seg = Math.floor((Math.atan2(yy, xx / 2) + Math.PI) / (Math.PI * 2) * 16);
        let col = cols[(ring + (ring % 2 ? seg : 0)) % cols.length];
        if (Math.abs(d * 5 - Math.round(d * 5)) < 0.12) col = '#3a2a5a';
        P(col, cx + xx, cy + yy);
      }
    },
    // The front wall of a raised stone terrace. Its top edge is at y0, and
    // `stairs` [x, w] leaves a gap with steps going down.
    terraceFace(x0, y0, w, h, stairs = [-99, 0]) {
      const [sx, sw] = stairs;
      for (let x = x0; x < x0 + w; x++) {
        if (x >= sx && x < sx + sw) continue;
        for (let yy = 0; yy < h; yy++) {
          const row = Math.floor((yy - 1) / 4), off = row % 2 ? 5 : 0, bx = Math.floor((x - x0 + off) / 10);
          let col = (yy - 1) % 4 === 3 || (x - x0 + off) % 10 === 0 ? '#4a4460' : rnd(bx, row, 11) > 0.5 ? '#7d7690' : '#716a84';
          if (yy === 0) col = '#e2ddea';
          else if (yy === 1) col = '#9a93ab';
          else if (yy === h - 1) col = '#3a3450';
          P(col, x, y0 + yy);
        }
      }
      // the wall's ends: lit on the left, in shadow on the right
      P('#a29bb3', x0, y0 + 1, 1, h - 1); P('#3a3450', x0 + w - 1, y0 + 1, 1, h - 1);
      // its shadow on the grass below
      const shadowRun = (a, b) => { P('rgba(24,12,48,0.42)', a, y0 + h, b - a, 2); P('rgba(24,12,48,0.2)', a + 1, y0 + h + 2, b - a - 1, 2); };
      if (sw) { shadowRun(x0, sx); shadowRun(sx + sw, x0 + w); } else shadowRun(x0, x0 + w);
      if (!sw) return;
      // the steps: each one a light tread and a dark riser, the last one
      // sticking out a little onto the grass
      const steps = Math.ceil(h / 3);
      for (let i = 0; i < steps; i++) {
        const y = y0 + i * 3;
        P('#c3bece', sx, y, sw, 2); P('#d8d3e2', sx, y, sw, 1); P('#7a7588', sx, y + 2, sw, 1);
        for (let j = 0; j < sw; j += 6) P('rgba(0,0,0,0.12)', sx + j + (i % 2) * 3, y + 1, 1, 1);
      }
      P('rgba(24,12,48,0.35)', sx, y0 + steps * 3, sw, 2);
      // low cheek walls either side of the steps
      for (const cx of [sx - 3, sx + sw]) { P(O, cx, y0 - 2, 3, h + 3); P('#9a93ab', cx + 1, y0 - 2, 1, h + 2); P('#e2ddea', cx, y0 - 2, 3, 1); }
    },
    // --- props, each drawn with its top-left at (x, y) ---
    barrel(x, y) { k.shadow(x - 1, y + 10, 10, 2); P(O, x, y, 8, 11); P('#7a4a2a', x + 1, y + 1, 6, 9); P('#9a6438', x + 2, y + 1, 2, 9); P('#4a3226', x + 1, y + 3, 6, 1); P('#4a3226', x + 1, y + 7, 6, 1); P('#c8a066', x + 2, y + 1, 4, 1); },
    crate(x, y, w = 10, h = 9) { k.shadow(x, y + h, w + 1, 2); P(O, x, y, w, h); P('#a8794a', x + 1, y + 1, w - 2, h - 2); P('#7a5432', x + 1, y + 1, w - 2, 1); P('#7a5432', x + 1, y + h - 2, w - 2, 1); P('#7a5432', x + 1, y + 1, 1, h - 2); P('#7a5432', x + w - 2, y + 1, 1, h - 2); for (let i = 0; i < w - 4; i++) P('#7a5432', x + 2 + i, y + 2 + Math.floor(i * (h - 4) / (w - 4))); P('rgba(255,255,255,0.2)', x + 1, y + 1, w - 2, 1); },
    pot(x, y) { k.shadow(x, y + 7, 8, 2); P(O, x, y + 2, 8, 6); P('#b5562e', x + 1, y + 3, 6, 4); P('#d9744a', x + 1, y + 3, 6, 1); P('#2f6b3c', x + 1, y - 3, 6, 5); P('#4b8f45', x + 2, y - 4, 4, 3); P('#f08fb0', x + 2, y - 3); P('#f4d03f', x + 5, y - 2); },
    bench(x, y) { k.shadow(x, y + 7, 18, 2); P(O, x, y, 18, 7); P('#8a5a36', x + 1, y + 1, 16, 2); P('#6b4630', x + 1, y + 3, 16, 1); P('#8a5a36', x + 1, y + 4, 16, 1); P('#3a2a22', x + 2, y + 5, 2, 2); P('#3a2a22', x + 14, y + 5, 2, 2); },
    sign(x, y, col = '#8a8478') { k.shadow(x + 1, y + 16, 9, 2); P(O, x + 4, y + 6, 3, 11); P('#6b4630', x + 5, y + 6, 1, 10); P(O, x, y, 12, 8); P(col, x + 1, y + 1, 10, 6); P('#3a3448', x + 2, y + 3, 6, 1); P('#3a3448', x + 2, y + 5, 4, 1); P('rgba(255,255,255,0.25)', x + 1, y + 1, 10, 1); },
    board(x, y) {
      k.shadow(x, y + 22, 26, 3); P(O, x + 2, y + 6, 3, 17); P(O, x + 21, y + 6, 3, 17); P('#6b4630', x + 3, y + 6, 1, 16); P('#6b4630', x + 22, y + 6, 1, 16);
      P(O, x, y, 26, 18); P('#8a5a36', x + 1, y + 1, 24, 16); P('#6b4630', x + 1, y + 1, 24, 2); P('#6a3fb0', x, y - 2, 26, 3); P('#e8b84a', x + 11, y - 3, 4, 2);
      [[3, 5, '#f4ead0'], [10, 4, '#fff3b8'], [17, 6, '#f4ead0'], [5, 11, '#cfe8ff'], [13, 10, '#f4ead0'], [19, 12, '#ffd9e6']].forEach(([a, b, col]) => { P(col, x + a, y + b, 5, 5); P('rgba(0,0,0,0.25)', x + a + 1, y + b + 2, 3, 1); P('#c8262c', x + a + 2, y + b); });
    },
    banner(x, y, col, col2) { k.shadow(x, y + 30, 6, 2); P(O, x + 1, y, 2, 31); P('#c79a2e', x + 1, y - 2, 2, 2); P(O, x + 3, y + 2, 9, 16); P(col, x + 3, y + 3, 8, 13); P(col2, x + 5, y + 6, 4, 4); P('rgba(0,0,0,0.2)', x + 9, y + 3, 2, 13); P(col, x + 3, y + 16, 3, 2); P(col, x + 8, y + 16, 3, 2); },
    lamp(x, y) {
      k.shadow(x, y + 26, 8, 2); P(O, x + 3, y + 8, 3, 19); P('#2a2a33', x + 4, y + 8, 1, 18); P(O, x + 1, y, 7, 9); P('#2a2a33', x + 2, y, 5, 1);
      P('#ffe08a', x + 2, y + 2, 5, 6); P('#fff6c8', x + 3, y + 3, 2, 3); P('#2a2a33', x + 1, y + 8, 7, 1);
      L(x + 4, y + 5, 46, [255, 200, 110]);
    },
    cat(x, y) { P(O, x, y + 2, 10, 5); P('#e8a060', x + 1, y + 3, 8, 3); P(O, x + 7, y, 4, 4); P('#e8a060', x + 8, y + 1, 2, 2); P(O, x, y, 1, 3); P('#ffffff', x + 9, y + 1); P('#c07840', x + 3, y + 3, 1, 3); P('#c07840', x + 5, y + 3, 1, 3); },
    // A portal arch. f turns the swirl, so a few of these make an animation.
    portal(x, y, p, f = 0) {
      const sc = p.sc, W = Math.round(40 * sc), H = Math.round(46 * sc), R2 = Math.round(22 * sc), cx = x + W / 2, inner = p.inner, stone = p.stone;
      k.shadow(x + 2, y + H - 1, W, 4, 0.35);
      const at = (xx, yy) => {
        const dx = (xx + 0.5 - W / 2) / (W / 2), dy = (yy + 0.5 - R2) / R2;
        const d = Math.sqrt(dx * dx + (yy < R2 ? dy * dy : 0)), legs = yy >= R2;
        let inside = legs ? Math.abs(dx) < 0.72 : d < 0.72;
        let ring = legs ? Math.abs(dx) < 1 && !inside : d < 1 && !inside;
        if (yy >= H - 3) { ring = Math.abs(dx) < 1.0; inside = false; }
        return { dx, dy, d, legs, inside, ring };
      };
      // The arch is a thick slab of stone: draw its back edge first, a little
      // up and to the right, so the top and the right side show.
      const T = 3;
      for (let yy = 0; yy < H - 3; yy++) for (let xx = 0; xx < W; xx++) {
        const s = at(xx, yy); if (!s.ring) continue;
        for (let t = 1; t <= T; t++) {
          const edge = t === T || s.d > 0.97 || (s.legs && Math.abs(s.dx) > 0.97);
          P(edge ? O : s.legs || s.dx > 0.35 ? stone[2] : stone[0], x + xx + t, y + yy - t + 1);
        }
      }
      for (let yy = 0; yy < H; yy++) for (let xx = 0; xx < W; xx++) {
        const { dx, dy, d, legs, inside, ring } = at(xx, yy);
        if (ring) {
          const lit = dx < -0.2 && dy < 0.3, blk = (Math.floor(Math.atan2(dy, dx) * 6) + (legs ? Math.floor(yy / 5) : 0)) % 2 === 0;
          P(lit ? stone[1] : blk ? stone[0] : stone[2], x + xx, y + yy);
          if (d > 0.97 || (legs && Math.abs(dx) > 0.97)) P(O, x + xx, y + yy);
        } else if (inside) {
          const a = Math.atan2(dy, dx), r = legs ? Math.abs(dx) + (yy - R2) / (40 * sc) : d;
          const sw = Math.sin(a * 2 - Math.log(r + 0.08) * 5 + f * Math.PI / 2) * 0.5 + 0.5;
          P(r > 0.62 ? inner[2] : sw > 0.66 ? inner[1] : sw > 0.33 ? inner[0] : inner[3], x + xx, y + yy);
        }
      }
      P('rgba(0,0,0,0.25)', x + W - Math.round(4 * sc), y + R2, Math.round(3 * sc), H - R2 - 3);
      P(O, cx - 4, y - 2, 8, 6); P(p.glow ? '#e8b84a' : '#6a6478', cx - 3, y - 1, 6, 4); P(p.glow ? '#fff3b8' : '#8a8498', cx - 2, y, 2, 1);
      if (p.glow) {
        for (let i = 0; i < 9 * sc; i++) P('#ffffff', x + Math.round(8 * sc) + Math.floor(rnd(i + f * 13, x, 2) * 24 * sc), y + Math.round(8 * sc) + Math.floor(rnd(i + f * 7, y, 5) * 30 * sc));
        if (f === 0) L(cx, y + R2 + 4, 62 * sc, p.glow, 1.1);
      } else {
        // sealed: chains across the mouth
        for (let i = 0; i < W - 10; i += 3) { P('#4a4458', x + 5 + i, y + R2 + 4 + Math.round(Math.sin(i / 6) * 2), 2, 2); P('#4a4458', x + 5 + i, y + R2 + 16 - Math.round(Math.sin(i / 6) * 2), 2, 2); }
        P(O, cx - 4, y + R2 + 6, 9, 9); P('#c79a2e', cx - 3, y + R2 + 7, 7, 7); P(O, cx - 1, y + R2 + 9, 2, 3);
      }
    },
    clockTower(x, y) { // 48 wide, ~118 tall, base at y + 110
      k.shadow(x + 2, y + 108, 48, 4, 0.4);
      // the walls: a front face, a darker east side, a lit left edge
      P(O, x + 6, y + 30, 36, 74);
      for (let r = 31; r < 104; r++) {
        P('#d9cfb5', x + 7, y + r, 26, 1);
        P('#a49b88', x + 33, y + r, 8, 1); P('#b8af9c', x + 33, y + r, 2, 1);
      }
      P('#f2ead4', x + 7, y + 31, 1, 73); P('#efe6cf', x + 32, y + 31, 1, 73);
      for (let r = 34; r < 104; r += 6) { P('rgba(0,0,0,0.08)', x + 8, y + r, 25, 1); P('rgba(0,0,0,0.1)', x + 33, y + r, 8, 1); }
      for (let r = 37; r < 104; r += 12) for (let c2 = 0; c2 < 26; c2 += 8) P('rgba(0,0,0,0.06)', x + 8 + c2 + (r % 24 ? 4 : 0), y + r, 1, 6);
      // a stone plinth the tower stands on, with its own top and front
      P(O, x + 2, y + 98, 44, 12); P('#c9c0aa', x + 3, y + 99, 42, 2); P('#e8e0cc', x + 3, y + 99, 30, 1);
      for (let xx = 0; xx < 42; xx++) for (let yy = 0; yy < 8; yy++) {
        const mortar = yy === 3 || (xx + (yy > 3 ? 4 : 0)) % 8 === 0;
        P(mortar ? '#7a715f' : xx > 30 ? '#8f8674' : '#aba28e', x + 3 + xx, y + 101 + yy);
      }
      P('#5a5244', x + 3, y + 108, 42, 1);
      // eaves, and the shadow they throw on the wall
      P('rgba(40,20,60,0.4)', x + 7, y + 33, 34, 3); P('rgba(40,20,60,0.2)', x + 7, y + 36, 34, 2);
      P(O, x + 2, y + 26, 44, 7); P('#8a5a36', x + 3, y + 27, 42, 5); P('#a8794a', x + 3, y + 27, 42, 1); P('#5e3c24', x + 33, y + 28, 12, 4);
      // the roof: lit on the left, in shadow on the right, a ridge between
      for (let i = 0; i < 26; i++) {
        const ww = Math.round(40 - i * 1.5), l = x + 24 - Math.floor(ww / 2), sh = i % 3 === 0;
        P(sh ? '#34507e' : '#4a6aa0', l, y + 26 - i, Math.ceil(ww / 2), 1);
        P(sh ? '#1f2d4c' : '#2c3f66', x + 24, y + 26 - i, Math.ceil(ww / 2), 1);
        P('#7a9ad0', l, y + 26 - i, 1, 1); P('#6a8ac0', x + 23, y + 26 - i, 1, 1);
      }
      P('#e8b84a', x + 23, y - 6, 2, 6); P('#fff3b8', x + 22, y - 8, 4, 3);
      const cx = x + 20, cy = y + 50;
      for (let yy = -10; yy <= 10; yy++) for (let xx = -10; xx <= 10; xx++) { const d = Math.hypot(xx, yy); if (d <= 10) P(d > 8.6 ? (xx + yy > 4 ? '#a87a20' : '#e8b84a') : d > 7.6 ? O : yy < -5 ? '#e6dfc6' : '#fbf6e2', cx + xx, cy + yy); }
      for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; P('#2a2a33', Math.round(cx + Math.cos(a) * 6), Math.round(cy + Math.sin(a) * 6)); }
      P('#2a2a33', cx, cy - 5, 1, 6); P('#2a2a33', cx, cy, 4, 1); P('#c8262c', cx, cy);
      L(cx, cy, 34, [255, 236, 190], 0.6);
      [[20, 64], [18, 68], [21, 72], [17, 77], [20, 82], [18, 88]].forEach(([a, b]) => { P('#c98aff', x + a, y + b, 2, 5); P('#ffffff', x + a, y + b + 1, 1, 2); });
      L(x + 20, y + 80, 54, [170, 120, 255], 0.9);
      // the door, set back into the wall, with lamplight spilling out
      P(O, x + 13, y + 88, 14, 22); P('#3a2a22', x + 14, y + 89, 12, 21); P('#4a3226', x + 16, y + 91, 10, 19); P('#6b4630', x + 16, y + 91, 10, 1);
      P('#2a1c18', x + 14, y + 89, 2, 21); P('#ffd27a', x + 16, y + 105, 10, 4); P('#fff3b8', x + 18, y + 106, 6, 2);
      // windows, set into the wall: a dark lintel above, a lit sill below
      [[10, 70], [27, 70]].forEach(([a, b]) => {
        P(O, x + a - 1, y + b - 1, 7, 11); P('#c9962e', x + a, y + b, 5, 9); P('#ffcf6a', x + a + 1, y + b + 1, 4, 8);
        P('#fff3b8', x + a + 2, y + b + 2, 2, 3); P('#efe6cf', x + a - 1, y + b + 10, 7, 1); P('rgba(40,20,60,0.35)', x + a - 1, y + b + 11, 7, 1);
        L(x + a + 2, y + b + 5, 22, [255, 200, 110], 0.7);
      });
      // a small window on the shaded side, for depth
      P(O, x + 35, y + 66, 4, 8); P('#a87a30', x + 36, y + 67, 2, 6);
    }
  };
  return k;
}

// ---------- painting the island ----------

// Paints textures 'hub' + 'hub_b' (ground, water shimmer) and 'hub_top', plus
// one texture per tall prop. Returns everything HubScene needs to place.
export function paintHub(scene) {
  const map = paintMap(scene, 'hub', HUB_ROWS);
  const W = map.width, H = map.height;
  const lights = [];
  const sprites = [];   // { key, x, y (feet), block: [x, y, w, h] | null }
  const blocks = [];

  // A tall prop gets its own little texture, placed with its feet at (fx, fy).
  const sprite = (key, w, h, fx, fy, draw, block) => {
    const k2 = 'hub_' + key;
    if (scene.textures.exists(k2)) scene.textures.remove(k2);
    const tex = scene.textures.createCanvas(k2, w, h);
    const ox = Math.round(fx - w / 2), oy = fy - h;
    draw(kit(tex.getContext(), ox, oy, lights));
    tex.refresh();
    sprites.push({ key: k2, x: fx, y: fy, w, h });
    if (block) blocks.push(block);
    return k2;
  };

  // --- flat things on the ground, on both shimmer frames ---
  const ground = c => {
    const k = kit(c, 0, 0, c === gA ? lights : []);
    k.grassDetail(0, 0, W, H, 1.4);
    const pal = ['#a8a3b2', '#b5b0c0', '#9d98a8', '#c0bbcb'];
    k.cobbles(208, 150, 160, 120, pal);            // the central square
    k.cobbles(256, 110, 64, 44, pal);              // up to the tower door
    k.cobbles(96, 226, 116, 26, pal);              // west road to the Japan rift
    k.cobbles(364, 226, 132, 26, pal);             // east road to the Ottoman rift
    k.cobbles(186, 118, 74, 20, pal);              // north-west to the empire rift
    k.cobbles(316, 118, 62, 20, pal);              // north-east to the sealed rift
    k.mosaic(288, 236, 24, ['#6a3fb0', '#c98aff', '#3a2a66', '#e8d6ff']);
    // The square is a raised terrace: a stone wall along its south side,
    // with steps down in the middle.
    k.terraceFace(208, 270, 160, 9, [276, 24]);
    // and the marble court of the mosque sits a little higher than the grass
    k.P('rgba(24,12,48,0.3)', 384, 224, 80, 2); k.P('rgba(24,12,48,0.3)', 516, 224, 28, 2);
    k.flowerPatch(214, 286, 36, 8, ['#c98aff', '#f08fb0', '#ffffff']);
    k.flowerPatch(326, 286, 36, 8, ['#c98aff', '#9fc4ff', '#ffffff']);
    k.flowerPatch(70, 290, 34, 7, ['#ffd9e6', '#f08fb0', '#ffffff']);
    k.flowerPatch(472, 286, 34, 7, ['#e8455a', '#f4d03f', '#ffffff']);
    k.flowerPatch(130, 212, 34, 7, ['#ffd9e6', '#f08fb0', '#ffffff']);
    // The portal walk: a road down from the square and one along each row of gates.
    k.cobbles(262, 279, 52, WALK_ROWS[2] - 279 + 26, pal);
    WALK_ROWS.forEach(y => k.cobbles(86, y + 2, 404, 20, pal));
  };
  const gA = scene.textures.get('hub').getContext();
  const gB = scene.textures.get('hub_b').getContext();
  ground(gA); ground(gB);

  // --- tall props ---
  sprite('tower', 48, 120, 288, 158, k => k.clockTower(0, 10), [266, 136, 44, 22]);
  for (const id of Object.keys(PORTALS)) {
    const p = PORTALS[id], b = portalBox(p);
    for (let f = 0; f < 4; f++) {
      const key = `portal_${id}_${f}`;
      if (f === 0) sprite(key, b.w + 6, b.h + 6, b.cx + 3, b.base + 2, k => k.portal(2, 4, p, 0), null);
      else {   // spare frames of the swirl: same size, not placed, no lights
        const k2 = 'hub_' + key;
        if (scene.textures.exists(k2)) scene.textures.remove(k2);
        const tex = scene.textures.createCanvas(k2, b.w + 6, b.h + 6);
        kit(tex.getContext(), 0, 0, []).portal(2, 4, p, f);
        tex.refresh();
      }
    }
    // The legs block, the mouth is where you step in.
    blocks.push([p.x - 1, b.base - 10, 9, 12], [p.x + b.w - 8, b.base - 10, 9, 12]);
  }
  sprites.forEach(s => { if (s.key.startsWith('hub_portal_')) s.portal = s.key.split('_')[2]; });
  sprite('lamp1', 10, 30, 214, 158, k => k.lamp(1, 1), [211, 153, 6, 5]);
  sprite('lamp2', 10, 30, 362, 158, k => k.lamp(1, 1), [359, 153, 6, 5]);
  sprite('lamp3', 10, 30, 214, 214, k => k.lamp(1, 1), [211, 209, 6, 5]);
  sprite('lamp4', 10, 30, 362, 214, k => k.lamp(1, 1), [359, 209, 6, 5]);
  sprite('lamp5', 10, 30, 120, 226, k => k.lamp(1, 1), [117, 221, 6, 5]);
  sprite('lamp6', 10, 30, 456, 226, k => k.lamp(1, 1), [453, 221, 6, 5]);
  sprite('banner1', 14, 34, 52, 236, k => k.banner(1, 3, '#d6432e', '#f4ead0'), [50, 232, 5, 4]);
  sprite('banner2', 14, 34, 526, 236, k => k.banner(1, 3, '#2a6f9a', '#e8b84a'), [524, 232, 5, 4]);
  sprite('banner3', 14, 34, 166, 122, k => k.banner(1, 3, '#c88a1a', '#fff3b8'), [164, 118, 5, 4]);
  sprite('board', 28, 28, 222, 262, k => k.board(1, 5), [209, 256, 26, 6]);
  sprite('sign', 14, 20, 330, 136, k => k.sign(1, 1), [327, 131, 8, 5]);
  sprite('walksign', 14, 20, 322, 322, k => k.sign(1, 1), [319, 317, 8, 5]);
  sprite('bench1', 20, 10, 346, 264, k => k.bench(1, 1), [337, 257, 18, 7]);
  sprite('bench2', 20, 10, 330, 176, k => k.bench(1, 1), [321, 169, 18, 7]);
  sprite('barrel', 10, 14, 224, 172, k => k.barrel(1, 1), [220, 165, 8, 7]);
  sprite('crate', 12, 12, 234, 172, k => k.crate(1, 1), [229, 165, 10, 7]);
  sprite('pot1', 10, 14, 262, 160, k => k.pot(1, 5), [258, 155, 8, 5]);
  sprite('pot2', 10, 14, 314, 160, k => k.pot(1, 5), [310, 155, 8, 5]);

  // Stone lanterns from the tile map glow too.
  HUB_ROWS.forEach((row, ty) => [...row].forEach((ch, tx) => { if (ch === 'L') lights.push({ x: tx * TILE + 8, y: ty * TILE + 4, r: 30, col: [255, 170, 90], a: 0.9 }); }));
  lights.push({ x: 28.5 * TILE, y: 10 * TILE, r: 60, col: [255, 210, 140], a: 0.6 });   // mosque doors
  lights.push({ x: 6.5 * TILE, y: 9 * TILE, r: 48, col: [255, 150, 90], a: 0.5 });     // pagoda

  // The square's terrace wall can't be walked through, and you can't step
  // off its sides either, only down the steps.
  blocks.push([208, 268, 68, 11], [300, 268, 68, 11], [203, 250, 5, 20], [368, 250, 5, 20]);

  // --- moon shadows ---
  // Everything that stands up throws a shadow down and to the right. Each
  // pixel of a thing lands on the ground further out the higher it is, so
  // a tall tower throws a long shadow and a bench a short one.
  const mask = new Uint8Array(W * H);
  const cast = (x, y, foot) => {
    const h = foot - y; if (h < 1) return;
    const sx = Math.round(x + h * SHADOW_DX), sy = Math.round(foot + h * SHADOW_DY);
    if (sy < 0 || sy >= H) return;
    if (sx >= 0 && sx < W) mask[sy * W + sx] = 1;
    if (sx + 1 >= 0 && sx + 1 < W) mask[sy * W + sx + 1] = 1;
  };
  for (const s of sprites) {
    const img = scene.textures.get(s.key).getContext().getImageData(0, 0, s.w, s.h).data;
    const ox = Math.round(s.x - s.w / 2), oy = s.y - s.h;
    let foot = 0;
    for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) if (img[(y * s.w + x) * 4 + 3] > 200) foot = y;
    for (let y = 0; y < foot; y++) for (let x = 0; x < s.w; x++) if (img[(y * s.w + x) * 4 + 3] > 200) cast(ox + x, oy + y, oy + foot);
  }
  // The trees, lanterns, pagoda and mosque are painted into the map itself,
  // so paint each one again in the dark to find its outline.
  const raw = (tx, ty) => (HUB_ROWS[ty] && HUB_ROWS[ty][tx]) || '.';
  HUB_ROWS.forEach((row, ty) => [...row].forEach((ch, tx) => {
    if (!THINGS.has(ch)) return;
    const rects = [];
    const R = (col, x, y, w, h) => {
      if (/^rgba/.test(col) && +col.split(',')[3].replace(')', '') < 0.6) return;
      rects.push([tx * TILE + x, ty * TILE + y, w, h]);
    };
    paintThing(ch, R, tx, ty, { uc: raw(tx, ty - 1), dc: raw(tx, ty + 1), lc: raw(tx - 1, ty), rc: raw(tx + 1, ty) }, 0);
    let foot = 0; for (const r of rects) foot = Math.max(foot, r[1] + r[3] - 1);
    for (const [x, y, w, h] of rects) for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) cast(xx, yy, foot);
  }));
  // 2: in shadow. 1: the soft edge of a shadow.
  const shade = new Uint8Array(W * H);
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const p = y * W + x;
    if (mask[p]) shade[p] = 2;
    else if (mask[p - 1] || mask[p + 1] || mask[p - W] || mask[p + W]) shade[p] = 1;
  }

  // --- the island's own surface, the cliff under it, and the empty sky ---
  const edgeAt = (x, y) => shelf(x, y);   // 1 at the island's edge, 0 in the middle
  const cliffDepth = x => {
    const t = Math.max(0, Math.min(1, (x - 18) / (W - 36))), s = Math.sin(Math.PI * t);
    let dep = (18 + 44 * s) * (0.84 + 0.16 * rnd(x >> 3, 1, 6));
    // rocky points hanging down
    const c = (x >> 4) * 16 + 8, tip = rnd(x >> 4, 4, 7);
    if (tip > 0.4) dep += Math.max(0, (tip - 0.4) * 34 * s * (1 - Math.abs(x - c) / 6));
    return Math.floor(dep);
  };
  // Layers of rock, lit from the west, darker further down, with a dark
  // band under the overhanging grass and a faint purple glow at the bottom.
  const cliffRGB = (x, yy, dep) => {
    if (yy < 2) return yy ? [75, 134, 63] : [125, 187, 98];
    const wob = Math.sin(x * 0.05) * 3 + Math.sin(x * 0.17 + 1) * 1.5, v = yy + wob;
    const band = Math.floor(v / 7), inBand = v - band * 7;
    let c = [[96, 72, 90], [86, 65, 82], [76, 57, 74], [90, 68, 86]][((band % 4) + 4) % 4];
    let k = (1.2 - 0.45 * (x / W)) * (1 - 0.42 * (yy / dep));
    if (inBand < 1) k *= 1.25; else if (inBand > 5.6) k *= 0.76;
    if (yy < 6) k *= 0.5 + 0.1 * (yy - 2);
    if (rnd(x >> 1, band, 12) > 0.93) k *= 0.68;
    if (yy >= dep - 2) c = [c[0] + 34, c[1] + 6, c[2] + 60];
    return c.map(q => Math.min(255, Math.round(q * k)));
  };
  const bottomOf = x => { for (let y = H - 1; y > 0; y--) if (onIsland(x, y)) return y; return 0; };
  const bottoms = [], depths = [];
  for (let x = 0; x < W; x++) { bottoms.push(bottomOf(x)); depths.push(cliffDepth(x)); }
  for (const c of [gA, gB]) {
    const img = c.getImageData(0, 0, W, H), d = img.data;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const p = y * W + x, i = p * 4;
      if (onIsland(x, y)) {
        let k = 1;
        const r = d[i], g = d[i + 1], b = d[i + 2];
        // wide soft patches of lighter and darker grass
        if (g > r + 12 && g > b + 12) k *= 1 + Math.round(Math.sin(x * 0.045 + Math.sin(y * 0.05) * 2) * Math.cos(y * 0.06 - x * 0.013) * 2) / 2 * 0.08;
        // the edge of the island catches the light, just inside it the
        // ground falls into shadow toward the front
        const e = edgeAt(x, y);
        if (e > 0.955) k *= 1.16;
        else if (e > 0.8 && y > ISLAND.cy) k *= 1 - (e - 0.8) / 0.155 * 0.16;
        let m = [k, k, k];
        if (shade[p] === 2) m = [k * 0.52, k * 0.51, k * 0.7];
        else if (shade[p] === 1) m = [k * 0.78, k * 0.77, k * 0.88];
        d[i] = Math.min(255, r * m[0]); d[i + 1] = Math.min(255, g * m[1]); d[i + 2] = Math.min(255, b * m[2]);
        continue;
      }
      const yb = bottoms[x], dep = depths[x];
      if (yb && y > yb && y < yb + dep) { const col = cliffRGB(x, y - yb, dep); d[i] = col[0]; d[i + 1] = col[1]; d[i + 2] = col[2]; d[i + 3] = 255; }
      else d[i + 3] = 0;   // the sky shows through here (HubScene draws it behind)
    }
    // roots and grass hanging from the bottom of the cliff
    for (let x = 0; x < W; x++) {
      const yb = bottoms[x]; if (!yb || rnd(x, 2, 2) <= 0.93) continue;
      for (let j = 0; j < 3 + Math.floor(rnd(x, 3, 3) * 8); j++) {
        const y = yb + depths[x] + j; if (y >= H) break;
        const i = (y * W + x) * 4; d[i] = 75 - j * 4; d[i + 1] = 134 - j * 6; d[i + 2] = 63; d[i + 3] = 255;
      }
    }
    c.putImageData(img, 0, 0);
  }
  // the top picture must be empty over the void
  const top = scene.textures.get('hub_top').getContext();
  {
    const img = top.getImageData(0, 0, W, H), d = img.data;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (!onIsland(x, y) && y < (bottoms[x] || 0)) d[(y * W + x) * 4 + 3] = 0;
    top.putImageData(img, 0, 0);
  }
  // glowing crystals in the cliff
  for (const c of [gA, gB]) {
    const k = kit(c, 0, 0, c === gA ? lights : []);
    [96, 200, 330, 452].forEach(x => {
      const y = bottoms[x] + Math.floor(depths[x] * 0.55);
      k.P('#c98aff', x, y, 3, 6); k.P('#ffffff', x + 1, y + 1, 1, 2); k.P('#7a3fd0', x + 3, y + 2, 2, 4); k.P('#7a3fd0', x - 2, y + 3, 2, 3);
      if (c === gA) k.L(x + 2, y + 3, 24, [190, 130, 255], 0.9);
    });
  }
  paintSky(scene, W, H);
  scene.textures.get('hub').refresh(); scene.textures.get('hub_b').refresh(); scene.textures.get('hub_top').refresh();
  return { width: W, height: H, lights, sprites, blocks };
}

// The sky behind the island, as two pictures that HubScene scrolls slower
// than the ground: far away a dim gradient with tiny stars, nearer some
// nebula, brighter stars and little floating rocks. Plus a wisp of fog.
function paintSky(scene, W, H) {
  const SW = W + SKY_PAD * 2, SH = H + SKY_PAD * 2;
  const make = (key, w, h) => { if (scene.textures.exists(key)) scene.textures.remove(key); return scene.textures.createCanvas(key, w, h); };
  const far = make('hub_sky_far', SW, SH), cf = far.getContext(), fi = cf.getImageData(0, 0, SW, SH), fd = fi.data;
  for (let y = 0; y < SH; y++) for (let x = 0; x < SW; x++) {
    const i = (y * SW + x) * 4, q = y / SH, s = rnd(x, y, 9);
    let col = [Math.round(16 + 18 * q), Math.round(9 + 8 * q), Math.round(40 + 30 * q)];
    if (s > 0.9992) col = [210, 200, 255]; else if (s > 0.9965) col = [110, 96, 170];
    fd[i] = col[0]; fd[i + 1] = col[1]; fd[i + 2] = col[2]; fd[i + 3] = 255;
  }
  cf.putImageData(fi, 0, 0); far.refresh();

  const mid = make('hub_sky_mid', SW, SH), cm = mid.getContext(), mi = cm.getImageData(0, 0, SW, SH), md = mi.data;
  for (let y = 0; y < SH; y++) for (let x = 0; x < SW; x++) {
    const i = (y * SW + x) * 4;
    // nebula in hard bands, so it reads as pixel art
    const n = Math.sin(x * 0.02 + y * 0.03) + Math.sin(x * 0.011 - y * 0.02) + Math.sin(x * 0.043 + 2) * 0.3;
    if (n > 0.85) {
      const t = n > 1.5 ? [210, 120, 255, 70] : n > 1.15 ? [150, 110, 255, 52] : [80, 140, 255, 34];
      md[i] = t[0]; md[i + 1] = t[1]; md[i + 2] = t[2]; md[i + 3] = t[3];
    }
  }
  cm.putImageData(mi, 0, 0);
  const k = kit(cm);
  for (let j = 0; j < 46; j++) {   // bright stars, a few with a twinkle cross
    const x = Math.floor(rnd(j, 5, 1) * SW), y = Math.floor(rnd(j, 6, 2) * SH);
    k.P(j % 3 ? '#cfc4ff' : '#ffffff', x, y, 1, 1);
    if (j % 7 === 0) { k.P('rgba(220,210,255,0.5)', x - 1, y, 3, 1); k.P('rgba(220,210,255,0.5)', x, y - 1, 1, 3); }
  }
  // little floating rocks, each with a grassy top, a lit and a dark side
  [[36, 52, 26], [548, 40, 18], [580, 350, 22], [30, 320, 16], [520, 392, 12], [250, 410, 14], [120, 400, 10]].forEach(([x, y, w]) => {
    k.P('#7dbb62', x, y, w, 1); k.P('#5d9c4b', x, y + 1, w, 2); k.P('#6a5262', x + 1, y + 3, w - 2, 3); k.P('#4a3848', x + Math.ceil(w / 2), y + 3, Math.floor(w / 2) - 1, 3);
    k.P('#3a2838', x + 3, y + 6, w - 6, 3); k.P('#2a1c30', x + 6, y + 9, Math.max(2, w - 12), 2); k.P('#2a1c30', x + Math.floor(w / 2), y + 11, 1, 2);
  });
  mid.refresh();

  // a soft wisp of fog, in a few hard steps of see-through
  const fog = make('hub_fog', 120, 22), cg = fog.getContext(), gi = cg.getImageData(0, 0, 120, 22), gd = gi.data;
  for (let y = 0; y < 22; y++) for (let x = 0; x < 120; x++) {
    const v = 1 - ((x - 60) / 60) ** 2 - ((y - 11) / 11) ** 2 + Math.sin(x * 0.21) * 0.08;
    if (v <= 0.05) continue;
    const i = (y * 120 + x) * 4;
    gd[i] = 170; gd[i + 1] = 150; gd[i + 2] = 235; gd[i + 3] = v > 0.6 ? 70 : v > 0.3 ? 46 : 24;
  }
  cg.putImageData(gi, 0, 0); fog.refresh();
}

// Two pictures the size of the map: 'hub_light' darkens (multiply) and
// 'hub_bloom' adds light (add). Light falls off in a few hard bands, so it
// looks like pixel art and not a smooth gradient.
export function bakeLight(scene, W, H, lights, o = {}) {
  const amb = o.ambient || [0.5, 0.46, 0.78], power = o.power ?? 1.15, bloomK = o.bloom ?? 1.4;
  const lm = new Float32Array(W * H * 3), bl = new Float32Array(W * H * 3);
  for (let i = 0; i < W * H; i++) { lm[i * 3] = amb[0]; lm[i * 3 + 1] = amb[1]; lm[i * 3 + 2] = amb[2]; }
  for (const L of lights) {
    const r = L.r, a = L.a ?? 1, col = L.col.map(v => v / 255);
    const x0 = Math.max(0, Math.floor(L.x - r)), x1 = Math.min(W - 1, Math.ceil(L.x + r));
    const y0 = Math.max(0, Math.floor(L.y - r)), y1 = Math.min(H - 1, Math.ceil(L.y + r));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const d = Math.hypot(x - L.x, y - L.y) / r;
      if (d >= 1) continue;
      const dither = ((x + y) & 1) * 0.06 - 0.03;
      const f = Math.max(0, Math.min(1, Math.floor(((1 - d) ** 1.5 + dither) * 8) / 8)) * a * power;
      const b = Math.max(0, 1 - d * 2.2) ** 2 * 0.12 * a;
      const i = (y * W + x) * 3;
      for (let j = 0; j < 3; j++) { lm[i + j] += f * col[j]; bl[i + j] += b * col[j]; }
    }
  }
  const make = k => { if (scene.textures.exists(k)) scene.textures.remove(k); return scene.textures.createCanvas(k, W, H); };
  const tl = make('hub_light'), tb = make('hub_bloom');
  const cl = tl.getContext(), cb = tb.getContext();
  const il = cl.getImageData(0, 0, W, H), ib = cb.getImageData(0, 0, W, H);
  for (let p = 0; p < W * H; p++) {
    for (let j = 0; j < 3; j++) {
      const v = lm[p * 3 + j];
      il.data[p * 4 + j] = Math.round(Math.min(1, v) * 255);
      // light beyond "full" brightens: approximate it by adding some of it
      ib.data[p * 4 + j] = Math.round(Math.min(1, (bl[p * 3 + j] + Math.max(0, v - 1) * 0.28) * bloomK) * 255);
    }
    il.data[p * 4 + 3] = 255; ib.data[p * 4 + 3] = 255;
  }
  cl.putImageData(il, 0, 0); cb.putImageData(ib, 0, 0);
  tl.refresh(); tb.refresh();
}

// The cat, for the NPC list (people.js has no animals).
export function makeHubCritters(scene) {
  if (scene.textures.exists('hub_cat')) return;
  const tex = scene.textures.createCanvas('hub_cat', 12, 8);
  kit(tex.getContext()).cat(1, 1);
  tex.refresh();
}

// Rift Island, the hub: a floating island in the void between the eras.
//
// The island is painted once, like an overworld map: the game's own tiles
// (sakura, pagoda, mosque, palms) from tiles.js, then freehand stone, props
// and the cliff under the island. Tall props become separate sprites so you
// can walk behind them. Lighting is baked into two pictures that HubScene
// lays over everything: one that darkens the night (multiply) and one that
// adds the glow of lamps and portals (add).

import { paintMap, TILE } from './tiles.js';

export const HUB_W = 36, HUB_H = 24;              // tiles
export const ISLAND = { cx: 288, cy: 178, rx: 270, ry: 150 };

const O = '#1b1226';

// Cheap deterministic noise, same as tiles.js.
function rnd(a, b, i) { const n = Math.sin(a * 127.1 + b * 311.7 + i * 74.7) * 43758.5453; return n - Math.floor(n); }

// Is (x, y) on the island? `pad` shrinks it, to keep feet off the edge.
export function onIsland(x, y, pad = 0) {
  const { cx, cy, rx, ry } = ISLAND;
  const w = Math.sin(x * 0.07) * 4 + Math.sin(x * 0.19) * 2;
  return ((x - cx) / (rx - pad)) ** 2 + ((y - cy - w) / (ry - pad)) ** 2 < 1;
}

// ---------- where things are ----------

// Portal slots. A chapter picks one with "portal" in data/chapters/index.json.
export const PORTALS = {
  japan:  { x: 62,  y: 186, sc: 1.15, inner: ['#d6432e', '#ffb14a', '#ffd9e6', '#5a1a2a'], stone: ['#c8262c', '#e8452e', '#8a1a12'], glow: [255, 140, 110], tint: 0xff7a5a },
  islam:  { x: 468, y: 186, sc: 1.15, inner: ['#2a6fd0', '#3fe0ff', '#bff4ff', '#0d1a4a'], stone: ['#e4dccb', '#f3efe6', '#9a9182'], glow: [110, 200, 255], tint: 0x5ac8ff },
  empire: { x: 176, y: 66,  sc: 1.15, inner: ['#c88a1a', '#ffd75e', '#fff3b8', '#5a3a0a'], stone: ['#8a8478', '#b5ad9e', '#5a5448'], glow: [255, 200, 90], tint: 0xffc84a },
  sealed: { x: 340, y: 66,  sc: 1.15, inner: ['#3a3448', '#4a4458', '#5a5468', '#2a2438'], stone: ['#6a6478', '#7a7488', '#4a4458'], glow: null, tint: 0x6a6478 }
};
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
      for (let yy = 0; yy < H; yy++) for (let xx = 0; xx < W; xx++) {
        const dx = (xx + 0.5 - W / 2) / (W / 2), dy = (yy + 0.5 - R2) / R2;
        const d = Math.sqrt(dx * dx + (yy < R2 ? dy * dy : 0)), legs = yy >= R2;
        let inside = legs ? Math.abs(dx) < 0.72 : d < 0.72;
        let ring = legs ? Math.abs(dx) < 1 && !inside : d < 1 && !inside;
        if (yy >= H - 3) { ring = Math.abs(dx) < 1.0; inside = false; }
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
      k.shadow(x + 4, y + 108, 48, 5, 0.35);
      P(O, x + 6, y + 30, 36, 80); P('#d9cfb5', x + 7, y + 31, 34, 78); P('#b5ad9e', x + 33, y + 31, 8, 78);
      for (let r = 34; r < 108; r += 6) P('rgba(0,0,0,0.08)', x + 7, y + r, 34, 1);
      for (let r = 37; r < 108; r += 12) for (let c2 = 0; c2 < 34; c2 += 8) P('rgba(0,0,0,0.06)', x + 7 + c2 + (r % 24 ? 4 : 0), y + r, 1, 6);
      P(O, x + 2, y + 26, 44, 7); P('#8a5a36', x + 3, y + 27, 42, 5); P('#a8794a', x + 3, y + 27, 42, 1);
      for (let i = 0; i < 26; i++) { const ww = 40 - i * 1.5; P(i % 3 ? '#3f5a8a' : '#2c3f66', x + 24 - ww / 2, y + 26 - i, ww, 1); P('#5a78aa', x + 24 - ww / 2, y + 26 - i, 2, 1); }
      P('#e8b84a', x + 23, y - 6, 2, 6); P('#fff3b8', x + 22, y - 8, 4, 3);
      const cx = x + 24, cy = y + 46;
      for (let yy = -10; yy <= 10; yy++) for (let xx = -10; xx <= 10; xx++) { const d = Math.hypot(xx, yy); if (d <= 10) P(d > 8.6 ? '#e8b84a' : d > 7.6 ? O : '#fbf6e2', cx + xx, cy + yy); }
      for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; P('#2a2a33', Math.round(cx + Math.cos(a) * 6), Math.round(cy + Math.sin(a) * 6)); }
      P('#2a2a33', cx, cy - 5, 1, 6); P('#2a2a33', cx, cy, 4, 1); P('#c8262c', cx, cy);
      L(cx, cy, 34, [255, 236, 190], 0.6);
      [[24, 62], [22, 66], [25, 70], [21, 75], [24, 80], [22, 86], [26, 92]].forEach(([a, b]) => { P('#c98aff', x + a, y + b, 2, 5); P('#ffffff', x + a, y + b + 1, 1, 2); });
      L(x + 24, y + 80, 54, [170, 120, 255], 0.9);
      P(O, x + 17, y + 92, 14, 18); P('#4a3226', x + 18, y + 93, 12, 17); P('#6b4630', x + 18, y + 93, 12, 1); P('#ffd27a', x + 18, y + 106, 12, 3);
      [[12, 70], [32, 70]].forEach(([a, b]) => { P(O, x + a - 1, y + b - 1, 7, 11); P('#ffcf6a', x + a, y + b, 5, 9); P('#fff3b8', x + a + 1, y + b + 1, 2, 3); L(x + a + 2, y + b + 5, 22, [255, 200, 110], 0.7); });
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
    sprites.push({ key: k2, x: fx, y: fy });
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
    k.flowerPatch(214, 274, 36, 8, ['#c98aff', '#f08fb0', '#ffffff']);
    k.flowerPatch(326, 274, 36, 8, ['#c98aff', '#9fc4ff', '#ffffff']);
    k.flowerPatch(70, 290, 34, 7, ['#ffd9e6', '#f08fb0', '#ffffff']);
    k.flowerPatch(472, 286, 34, 7, ['#e8455a', '#f4d03f', '#ffffff']);
    k.flowerPatch(130, 212, 34, 7, ['#ffd9e6', '#f08fb0', '#ffffff']);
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
      if (f === 0) sprite(key, b.w + 4, b.h + 6, b.cx + 2, b.base + 2, k => k.portal(2, 4, p, 0), null);
      else {   // spare frames of the swirl: same size, not placed, no lights
        const k2 = 'hub_' + key;
        if (scene.textures.exists(k2)) scene.textures.remove(k2);
        const tex = scene.textures.createCanvas(k2, b.w + 4, b.h + 6);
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

  // --- the void around the island and the cliff under it ---
  const voidAt = (x, y) => { const q = y / H; return [Math.round(18 + 20 * q), Math.round(10 + 8 * q), Math.round(44 + 30 * q)]; };
  const cliffDepth = x => Math.floor((26 + 30 * Math.sin(Math.PI * Math.max(0, Math.min(1, (x - 24) / (W - 48))))) * (0.75 + 0.25 * rnd(x >> 2, 1, 6)));
  const bottomOf = x => { for (let y = H - 1; y > 0; y--) if (onIsland(x, y)) return y; return 0; };
  const cliffCol = (x, yy, d) => yy < 3 ? '#6a8a4a' : (Math.floor(yy / 6) + Math.floor(x / 9)) % 3 === 0 ? '#3a2838' : yy > d - 6 ? '#2a1c30' : yy < 8 ? '#6a5060' : '#56404e';
  const parse = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const bottoms = []; for (let x = 0; x < W; x++) bottoms.push(bottomOf(x));
  for (const c of [gA, gB]) {
    const img = c.getImageData(0, 0, W, H), d = img.data;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (onIsland(x, y)) continue;
      const i = (y * W + x) * 4, yb = bottoms[x], dep = yb ? cliffDepth(x) : 0;
      let col;
      if (yb && y > yb && y < yb + dep) col = parse(cliffCol(x, y - yb, dep));
      else {
        col = voidAt(x, y);
        const n = Math.sin(x * 0.02 + y * 0.03) + Math.sin(x * 0.011 - y * 0.02);
        if (n > 0.9) { const t = n > 1.4 ? [200, 120, 255, 0.22] : [80, 140, 255, 0.16]; col = col.map((v, j) => Math.round(v * (1 - t[3]) + t[j] * t[3])); }
        const s = rnd(x, y, 9);
        if (s > 0.9985) col = [255, 255, 255];
        else if (s > 0.996) col = [150, 130, 210];
      }
      d[i] = col[0]; d[i + 1] = col[1]; d[i + 2] = col[2]; d[i + 3] = 255;
    }
    // grass hanging over the lip, and roots under it
    for (let x = 0; x < W; x++) {
      const yb = bottoms[x]; if (!yb) continue;
      const dep = cliffDepth(x);
      if (rnd(x, 2, 2) > 0.93) for (let j = 0; j < 3 + Math.floor(rnd(x, 3, 3) * 8); j++) { const i = ((yb + dep + j) * W + x) * 4; if (yb + dep + j < H) { d[i] = 75; d[i + 1] = 134; d[i + 2] = 63; } }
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
  // glowing crystals in the cliff, and little floating rocks
  for (const c of [gA, gB]) {
    const k = kit(c, 0, 0, c === gA ? lights : []);
    [[96, 352], [200, 364], [330, 366], [452, 344]].forEach(([x, y]) => {
      k.P('#c98aff', x, y, 3, 6); k.P('#ffffff', x + 1, y + 1, 1, 2); k.P('#7a3fd0', x + 3, y + 2, 2, 4); k.P('#7a3fd0', x - 2, y + 3, 2, 3);
      if (c === gA) k.L(x + 2, y + 3, 24, [190, 130, 255], 0.9);
    });
    [[22, 40, 26], [520, 30, 18], [548, 330, 22], [12, 300, 16], [500, 360, 12]].forEach(([x, y, w]) => {
      k.P('#6a8a4a', x, y, w, 2); k.P('#56404e', x + 1, y + 2, w - 2, 4); k.P('#3a2838', x + 3, y + 6, w - 6, 3); k.P('#2a1c30', x + 6, y + 9, Math.max(2, w - 12), 2);
    });
  }
  scene.textures.get('hub').refresh(); scene.textures.get('hub_b').refresh(); scene.textures.get('hub_top').refresh();
  return { width: W, height: H, lights, sprites, blocks };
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

// Chapter 21's own world: ground, walls, sky, far layers, trees, weather and
// foreground. Two halves that never look alike:
//   snow and iron (Crimea, village, St. Petersburg)
//   cherry blossom and black ships (Edo Bay, Tokyo)
//
// Palette: snow #e6edf5, iron #2b333f, brick #a4462f, blossom #f2a7bf,
// indigo #26385e, and lamp light #ffc874.
//
// Light: a low sun from the top left, so every shadow falls down and right.
// Everything that does not move is baked once into textures.

import { TILE } from '../../core/tiles.js';
import { rand } from '../../core/util.js';
import { W, H } from '../../config.js';

const P = { snow: '#e6edf5', iron: '#2b333f', brick: '#a4462f', blossom: '#f2a7bf', indigo: '#26385e', light: '#ffc874', ink: '#14101c' };
const SKY_H = 5 * TILE;

const PLACES = {
  crimea:     { snow: true, wall: 'earth', sky: ['#33415e', '#4c5c7c', '#6f7f9c', '#98a2b8', '#c6bcc0', '#eccbb0'], far: 'peaks' },
  village:    { snow: true, wall: 'logs', sky: ['#4a6a9a', '#6a8ab4', '#8eaccc', '#b4cade', '#dce0e4', '#f8dcc0'], far: 'woods' },
  petersburg: { snow: true, wall: 'brick', sky: ['#22263c', '#353650', '#514a62', '#755c6c', '#a8766c', '#d89a70'], far: 'city' },
  edo:        { wall: 'stone', sky: ['#4a4a8a', '#7a68a8', '#b088b8', '#e0a0b8', '#f8c0b0', '#ffe0b0'], far: 'fuji' },
  tokyo:      { wall: 'granite', sky: ['#2e3466', '#584a84', '#8a5e90', '#c47890', '#f09a88', '#ffc890'], far: 'meiji' },
};
// three layers of far scenery, farthest first
const FAR = {
  peaks: ['#9aa4bc', '#6a7896', '#3c4a66'], woods: ['#a8bcd4', '#6a86a4', '#2e4c58'], city: ['#8a6a7c', '#5c4a64', '#30283e'],
  fuji: ['#8a78b0', '#c06a98', '#4a3a68'], meiji: ['#a86a90', '#6a4a7a', '#32264a'],
};

function rgb(hex) { const n = parseInt(hex.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
function sh(hex, k) {
  const t = k < 0 ? [20, 20, 52] : [255, 250, 236], a = Math.min(1, Math.abs(k));
  return '#' + rgb(hex).map((v, i) => Math.round(v + (t[i] - v) * a).toString(16).padStart(2, '0')).join('');
}
function hash(x, y, s = 0) { let h = (x * 374761393 + y * 668265263 + s * 2147483647) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967295; }

// a canvas texture painted once
function tex(scene, key, w, h, paint) {
  if (scene.textures.exists(key)) return;
  const t = scene.textures.createCanvas(key, w, h), c = t.getContext();
  const R = (col, x, y, ww = 1, hh = 1, a = 1) => { if (ww <= 0 || hh <= 0) return; c.globalAlpha = a; c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(ww), Math.round(hh)); c.globalAlpha = 1; };
  const E = (col, cx, cy, rx, ry, a = 1) => {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      const d = (y + 0.5 - cy) / ry;
      if (d * d >= 1) continue;
      const hw = rx * Math.sqrt(1 - d * d);
      R(col, cx - hw, y, hw * 2, 1, a);
    }
  };
  paint({ R, E, c });
  t.refresh();
}

// ---------------------------------------------------------------- trees, rocks and the small things

function paintProps(scene) {
  tex(scene, 'c21_pine', 36, 62, ({ R, E }) => {
    R('#4a3228', 16, 48, 5, 13); R('#6a4a38', 16, 48, 2, 13);
    for (let t = 0; t < 4; t++) {
      const top = 2 + t * 11, half = 7 + t * 3.4;
      for (let j = 0; j < 17; j++) {
        const w = half * j / 16;
        R('#2c5348', 18 - w, top + j, w, 1); R('#1c3538', 18, top + j, w, 1);
        if (j < 6) { R(P.snow, 18 - w, top + j, w, 1); R('#a8bcd8', 18, top + j, w, 1); }
        else if (j === 16) for (let x = 18 - w; x < 18 + w; x += 4) R(P.snow, x, top + j - hash(x, t) * 3, 3, 2);
      }
    }
    E(P.snow, 18, 3, 2, 2);
  });
  tex(scene, 'c21_cherry', 48, 56, ({ R, E }) => {
    for (let y = 26; y < 55; y++) { const x = 21 + Math.sin(y / 7) * 2; R('#4a2a34', x, y, 6, 1); R('#7a4a4c', x, y, 2, 1); }
    for (const [x, y, r] of [[13, 25, 11], [35, 23, 12], [24, 15, 14], [24, 28, 10]]) E('#b85a88', x + 1, y + 2, r, r * 0.8);
    for (const [x, y, r] of [[12, 23, 10], [33, 20, 10], [22, 12, 12], [24, 25, 8]]) E(P.blossom, x, y, r, r * 0.75);
    for (const [x, y, r] of [[9, 20, 5], [29, 16, 5], [18, 8, 7]]) E('#ffd6e2', x, y, r, r * 0.7);
    for (let i = 0; i < 70; i++) R(i % 3 ? '#fff0f4' : '#d8709c', 5 + hash(i, 1) * 36, 5 + hash(i, 2) * 26, 1, 1);
  });
  tex(scene, 'c21_bamboo', 30, 56, ({ R }) => {
    for (const [x, top] of [[6, 8], [13, 2], [21, 12]]) {
      R('#5a8a4a', x, top, 3, 54 - top); R('#9ac06a', x, top, 1, 54 - top);
      for (let y = top + 8; y < 52; y += 9) { R('#2e4a34', x, y, 3, 1); R('#4a7a40', x + 3, y - 2, 6, 2); R('#6a9a4a', x - 6, y + 2, 6, 2); }
    }
  });
  tex(scene, 'c21_toro', 18, 32, ({ R }) => {
    const s = '#a8a0a8';
    R(s, 4, 28, 10, 3); R(s, 7, 17, 4, 11); R(s, 3, 14, 12, 3); R(s, 4, 7, 10, 7); R(P.light, 6, 8, 6, 5); R('#fff0c0', 7, 9, 3, 3);
    for (let j = 0; j < 5; j++) R(sh('#6a6478', j * 0.08), 8 - j * 2, 2 + j, 2 + j * 4, 1);
    R(P.blossom, 6, 3, 3, 1);
  });
  for (const snow of [true, false]) tex(scene, snow ? 'c21_rock_s' : 'c21_rock_g', 26, 20, ({ R, E }) => {
    E('#4a4e62', 13, 13, 11, 6); E('#7a8094', 11, 10, 8, 5); E(snow ? P.snow : '#6a8a4a', 10, 7, 6, 3); R('#2a2c3c', 15, 12, 1, 5);
  });
  tex(scene, 'c21_crates', 24, 24, ({ R }) => {
    for (const [x, y] of [[1, 11], [12, 11], [6, 1]]) { R('#8a5a34', x, y, 11, 11); R('#b8844e', x, y, 11, 2); R('#5a3622', x + 9, y + 2, 2, 9); R('#5a3622', x + 1, y + 6, 9, 1); }
  });
  for (const snow of [true, false]) tex(scene, snow ? 'c21_fence_s' : 'c21_fence_g', 16, 20, ({ R }) => {
    const wood = snow ? '#6a4a3a' : '#c8402e';
    for (const x of [2, 10]) { R(wood, x, 6, 3, 13); R(sh(wood, 0.3), x, 6, 1, 13); R(snow ? P.snow : '#2b333f', x - 1, 4, 5, 3); }
    R(wood, 0, 9, 16, 2); R(wood, 0, 14, 16, 2);
    if (snow) R(P.snow, 0, 8, 16, 1);
  });
  tex(scene, 'c21_flag', 20, 44, ({ R }) => {
    R('#4a3228', 1, 2, 2, 42); R(P.light, 0, 0, 4, 3);
    for (let x = 0; x < 15; x++) { const y = 4 + Math.round(Math.sin(x / 2.6) * 2); R(x % 7 < 4 ? P.brick : '#7a2a26', 3 + x, y, 1, 11); R('#e0785a', 3 + x, y, 1, 2); }
  });
  tex(scene, 'c21_banner', 20, 44, ({ R, E }) => {   // the Japanese one: a tall white banner
    R('#4a3228', 1, 1, 2, 43); R('#4a3228', 1, 3, 15, 2);
    for (let y = 5; y < 32; y++) R(y % 9 < 8 ? '#f4eee4' : '#d8ccc0', 4 + Math.round(Math.sin(y / 5)), y, 11, 1);
    E('#c8402e', 10, 15, 4, 4);
  });
  tex(scene, 'c21_puff', 24, 24, ({ E }) => { E('#8a8c9e', 12, 13, 10, 9, 0.5); E('#d8dae4', 10, 10, 6, 5, 0.55); });
  tex(scene, 'c21_lampglow', 64, 64, ({ E }) => { for (let r = 30; r > 3; r -= 3) E(P.light, 32, 32, r, r, 0.03 + (30 - r) * 0.001); });
  tex(scene, 'c21_petal', 5, 4, ({ R }) => { R(P.blossom, 1, 0, 3, 4); R(P.blossom, 0, 1, 5, 2); R('#ffe0ea', 1, 1, 2, 1); });
  // a small train that crosses the far city
  tex(scene, 'c21_fartrain', 92, 14, ({ R }) => {
    for (let i = 0; i < 3; i++) { R('#1c1826', i * 22, 4, 20, 7); for (let x = 3; x < 17; x += 5) R(P.light, i * 22 + x, 6, 3, 3); }
    R('#1c1826', 68, 2, 18, 9); R('#1c1826', 80, 0, 4, 3); R('#1c1826', 86, 6, 5, 5);
    for (let x = 3; x < 88; x += 9) R('#0c0a12', x, 11, 4, 3);
  });
  // foreground pieces, in screen pixels
  for (const snow of [true, false]) tex(scene, snow ? 'c21_bough_s' : 'c21_bough_g', 120, 84, ({ R, E }) => {
    for (let k = 0; k < 104; k++) R('#1a1420', k, 8 + k * k / 260 + Math.sin(k / 11) * 3, 3, 5 - k / 30);
    for (let i = 0; i < 26; i++) {
      const x = 4 + hash(i, 5) * 98, y = 8 + x * x / 260 + hash(i, 6) * 14 - 2;
      if (snow) { for (let j = 0; j < 9; j++) { R('#14262c', x - j, y + j * 1.5, j * 2 + 1, 2); } E(P.snow, x, y, 6, 3); E('#a8bcd8', x + 2, y + 3, 4, 1.5); }
      else { E('#8a3a68', x + 2, y + 3, 8, 6); E('#e888a8', x, y, 7, 5); E('#ffd0de', x - 2, y - 1, 3, 2); R('#fff4f8', x, y, 2, 2); }
    }
  });
  tex(scene, 'c21_girder', 480, 34, ({ R }) => {   // an iron bridge overhead, with icicles
    R('#161a24', 0, 0, 480, 6); R('#161a24', 0, 18, 480, 5); R('#5a6478', 0, 18, 480, 1); R(P.snow, 0, 0, 480, 1);
    for (let x = 0; x < 480; x += 24) for (let j = 0; j < 14; j++) { R('#161a24', x + j * 1.7, 5 + j, 3, 1); R('#161a24', x + 24 - j * 1.7, 5 + j, 3, 1); }
    for (let x = 3; x < 480; x += 12) R('#8a94a8', x, 20, 1, 1);
    for (let i = 0; i < 46; i++) { const x = hash(i, 9) * 478, l = 3 + hash(i, 10) * 10; R('#cfe0f4', x, 23, 2, l * 0.6, 0.85); R('#cfe0f4', x, 23, 1, l, 0.85); }
  });
  tex(scene, 'c21_post', 22, 270, ({ R }) => {
    R('#161a24', 4, 0, 12, 270); R('#5a6478', 4, 0, 2, 270); for (let y = 8; y < 270; y += 18) { R('#8a94a8', 8, y, 2, 2); R('#2b333f', 4, y + 8, 12, 2); }
  });
  tex(scene, 'c21_lanterns', 160, 54, ({ R, E }) => {
    for (let x = 0; x < 160; x++) R(P.ink, x, 2 + Math.sin(x / 160 * Math.PI) * 20, 1, 2);
    for (const x of [30, 80, 128]) { const y = 3 + Math.sin(x / 160 * Math.PI) * 20; R(P.ink, x, y, 1, 6); E('#c8402e', x, y + 13, 7, 8); E('#ff8a5a', x - 2, y + 11, 3, 5); R(P.ink, x - 4, y + 4, 9, 2); R(P.ink, x - 4, y + 21, 9, 2); R(P.light, x, y + 23, 1, 5); }
  });
}

// ---------------------------------------------------------------- the far layers

function paintFar(scene, kind) {
  FAR[kind].forEach((col, n) => {
    tex(scene, `c21_far_${kind}${n}`, 704, SKY_H, ({ R, E }) => {
      const base = SKY_H, ridge = (x0, x1, fn) => { for (let x = x0; x < x1; x++) fn(x); };
      const peak = (cx, h, half, cap) => {
        for (let j = 0; j < h; j++) {
          const w = half * j / h, y = base - h + j;
          R(col, cx - w, y, w, 1); R(sh(col, -0.2), cx, y, w, 1);
          if (cap && j < h * 0.34) { R(P.snow, cx - w, y, w + (j % 3), 1); R('#b4c0dc', cx + (j % 3), y, w - (j % 3), 1); }
        }
      };
      const hills = (h, amp, step) => ridge(0, 704, x => {
        const top = base - h - Math.sin(x / step) * amp - Math.sin(x / (step * 0.37) + n * 2) * amp * 0.4;
        R(col, x, top, 1, base - top);
        if (PLACES.village && kind === 'woods' && n < 2) R(P.snow, x, top, 1, 3);
      });
      const house = (x, w, h, roofCol) => {
        R(col, x, base - h, w, h);
        for (let j = 0; j < 6; j++) R(roofCol, x - 3 + j * 2, base - h - j, w + 6 - j * 4, 1);
        for (let wx = x + 3; wx < x + w - 3; wx += 7) if (hash(wx, h, n) < 0.45) R(P.light, wx, base - h + 4, 2, 3);
      };
      if (kind === 'peaks') {
        if (n === 0) for (let i = 0; i < 7; i++) peak(40 + i * 108 + hash(i, 1) * 40, 42 + hash(i, 2) * 26, 80, true);
        else hills(n === 1 ? 22 : 8, n === 1 ? 9 : 5, n === 1 ? 61 : 37);
        if (n === 2) for (let i = 0; i < 22; i++) { const x = hash(i, 3) * 700; R(col, x, base - 22, 1, 12); R(col, x - 3, base - 20, 7, 1); }   // bare posts
      } else if (kind === 'woods') {
        hills(34 - n * 12, 8 - n * 2, 90 - n * 25);
        if (n === 1) { const x = 250; R(col, x, base - 44, 18, 30); E(col, x + 9, base - 48, 8, 8); R(col, x + 8, base - 62, 2, 10); R(P.light, x + 7, base - 36, 3, 5); }
        if (n === 2) for (let i = 0; i < 80; i++) { const x = hash(i, 4) * 700, h = 12 + hash(i, 5) * 16; for (let j = 0; j < h; j++) R(col, x - j * 0.3, base - h - 4 + j, j * 0.6 + 1, 1); R(P.snow, x - 1, base - h - 3, 2, 3); }
      } else if (kind === 'city') {
        for (let x = 0, i = 0; x < 704; i++) {
          const w = 24 + Math.floor(hash(i, n, 1) * 30), h = 14 + Math.floor(hash(i, n, 2) * (26 - n * 6)) + (2 - n) * 9;
          house(x, w - 3, h, sh(col, 0.15));
          const k = Math.floor(hash(i, n, 3) * 4);
          if (k === 0) { R(col, x + w / 2 - 3, base - h - 26, 6, 28); R(P.snow, x + w / 2 - 3, base - h - 26, 6, 2); }              // chimney
          if (k === 1 && n === 0) { R(col, x + w / 2 - 6, base - h - 14, 12, 14); E(col, x + w / 2, base - h - 18, 9, 9); R(col, x + w / 2 - 1, base - h - 34, 2, 10); }   // dome
          R(P.snow, x, base - h - 1, w - 3, 1, 0.6);
          x += w;
        }
      } else if (kind === 'fuji') {
        if (n === 0) { peak(210, 76, 170, true); peak(560, 34, 120, false); }
        else if (n === 1) { hills(12, 7, 53); for (let i = 0; i < 90; i++) E(i % 2 ? '#e898b8' : col, hash(i, 6) * 704, base - 14 - hash(i, 7) * 8, 6, 5); }
        else for (let x = 0, i = 0; x < 704; i++, x += 46) {
          house(x + hash(i, 8) * 10, 30, 10 + hash(i, 9) * 8, sh(col, -0.3));
          if (i % 5 === 2) for (let t = 0; t < 3; t++) { R(col, x + 4 + t * 3, base - 26 - t * 10, 26 - t * 6, 3); R(col, x + 11 + t, base - 34 - t * 10, 12 - t * 2, 8); }   // pagoda
        }
      } else {
        for (let x = 0, i = 0; x < 704; i++) {
          const w = 28 + Math.floor(hash(i, n, 4) * 26), h = 12 + Math.floor(hash(i, n, 5) * 18) + (2 - n) * 10;
          house(x, w - 4, h, sh(col, -0.25));
          if (n < 2 && i % 4 === 1) { R(col, x + 8, base - h - 30, 5, 30); R('#c8402e', x + 8, base - h - 30, 5, 2); }   // factory chimney
          x += w;
        }
        if (n === 2) for (let x = 20; x < 704; x += 90) { R(P.ink, x, base - 46, 2, 46); R(P.ink, x - 5, base - 44, 12, 1); R(P.ink, x + 2, base - 43, 88, 1, 0.7); }   // telegraph
      }
    });
  });
}

// ---------------------------------------------------------------- ground and walls

const PROPS = { T: 'c21_pine', K: 'c21_rock_s', W: 'c21_fence_s', S: 'c21_cherry', B: 'c21_bamboo', L: 'c21_toro', h: 'c21_crates' };

// Sorts the map out: what ground lies under each cell, and which props stand on it.
function layout(rows, place) {
  const at = (x, y) => (rows[y] && rows[y][x]) || 'X';
  const floor = '.,:_';
  const under = (x, y) => {
    for (let d = 1; d < 8; d++) for (const [dx, dy] of [[d, 0], [-d, 0], [0, d], [0, -d]]) if ((floor + '~').includes(at(x + dx, y + dy))) return at(x + dx, y + dy);
    return '.';
  };
  const props = [];
  const grid = rows.map((row, y) => [...row].map((ch, x) => {
    if (y < 5) return '^';
    if (PROPS[ch]) {
      let key = PROPS[ch];
      if (!place.snow) key = { T: 'c21_cherry', K: 'c21_rock_g', W: 'c21_fence_g' }[ch] || key;
      props.push([key, x, y]);
      return under(x, y);
    }
    if (ch === 'H') return '#';
    if ('X*@Gpx'.includes(ch)) return under(x, y);
    return ch;
  }));
  return { grid, props };
}

function paintGround(scene, key, grid, place, frame, stands) {
  if (scene.textures.exists(key)) return;
  const cols = grid[0].length, W2 = cols * TILE, H2 = grid.length * TILE, snow = !!place.snow;
  const at = (x, y) => (grid[y] && grid[y][x]) || '.';
  tex(scene, key, W2, H2, ({ R, E, c }) => {
    const dots = (x, y, tx, ty, base, n, k = 0.25) => { for (let i = 0; i < n; i++) R(sh(base, i % 2 ? k : -k), x + hash(tx, ty, i) * 15, y + hash(tx, ty, i + 31) * 15, 1 + (i % 3 === 0), 1); };
    grid.forEach((row, ty) => row.forEach((ch, tx) => {
      const x = tx * TILE, y = ty * TILE, n = hash(tx, ty, 2), soft = hash(tx >> 2, ty >> 2, 5) - 0.5;
      if (ch === '^') return;
      if (ch === '~') {
        const ice = place.wall === 'logs';
        if (ice) {   // a frozen stream and pond
          R('#9cc0dc', x, y, 16, 16); R('#c4dcee', x + n * 6, y + 3, 9, 2); R('#7a9ec0', x + 2, y + 9 + n * 3, 7, 1);
          if (n > 0.6) for (let j = 0; j < 8; j++) R('#eef8ff', x + 3 + j, y + 4 + j + (j % 3), 1, 1);
        } else {
          R(snow ? '#283a54' : P.indigo, x, y, 16, 16);
          for (let i = 0; i < 3; i++) R(i ? (snow ? '#4a6484' : '#4a6a98') : (snow ? '#8aa4c4' : '#f0a890'), x + (Math.floor(hash(tx, ty, i) * 11) + frame * 3) % 11, y + 2 + i * 5, 5, 1);
          if (snow && n > 0.82) { const bx = x + 2 + frame, by = y + 5 + frame; R('#dce8f4', bx, by, 10, 5); R('#ffffff', bx + 2, by - 1, 6, 1); R('#7a94b8', bx, by + 5, 10, 2); }
          if (!snow && n > 0.86) { R(P.blossom, x + 4 + frame * 2, y + 6, 2, 2); R(P.blossom, x + 9 + frame * 2, y + 11, 2, 1); }
        }
        const up = at(tx, ty - 1);
        if (up !== '~' && up !== 'v') { R(snow ? P.snow : '#8a8290', x, y, 16, 3); R(P.ink, x, y + 3, 16, 5, 0.45); }
        if (at(tx, ty + 1) !== '~') R('#e8f4ff', x + frame * 4, y + 13, 9, 1, 0.8);
      } else if (ch === '#') {
        const top = at(tx, ty - 1) !== '#', low = at(tx, ty + 1) !== '#';
        if (place.wall === 'earth') {   // a timber revetment with sandbags
          R('#6a5448', x, y, 16, 16); for (let j = 0; j < 16; j += 6) { R('#8a6a50', x, y + j, 16, 4); R('#4a3830', x, y + j + 4, 16, 2); }
          R('#3a2c28', x + 6, y, 4, 16); R('#7a5a44', x + 6, y, 1, 16);
          if (top) for (let i = 0; i < 2; i++) { E('#a89878', x + 4 + i * 8, y + 4, 5, 3); R('#6a5c48', x + i * 8 + 1, y + 6, 7, 1); }
        } else if (place.wall === 'logs') {
          for (let j = 0; j < 16; j += 5) { R('#7a5236', x, y + j, 16, 5); R('#a8784c', x, y + j + 1, 16, 1); R('#3e2a20', x, y + j + 4, 16, 1); }
          if (tx % 3 === 0) for (let j = 0; j < 16; j += 5) { E('#c89a64', x + 8, y + j + 2, 3, 2.5); R('#6a4a30', x + 7, y + j + 2, 2, 1); }
        } else if (place.wall === 'brick') {
          R(P.brick, x, y, 16, 16);
          for (let j = 0; j < 16; j += 4) { R('#5a2a28', x, y + j + 3, 16, 1); R('#5a2a28', x + ((j / 4) % 2) * 6 + 3, y + j, 1, 3); R(sh(P.brick, (hash(tx, ty, j) - 0.5) * 0.4), x + ((j / 4) % 2) * 6 + 4, y + j, 6, 3); }
          if (tx % 4 === 1 && !top) { E('#1c1620', x + 8, y + 9, 6, 7); R('#1c1620', x + 2, y + 9, 12, 7); R('#5a6478', x + 8, y + 3, 1, 13); R('#5a6478', x + 2, y + 9, 12, 1); }
        } else if (place.wall === 'stone') {   // big fitted stones, mossy
          R('#4a4456', x, y, 16, 16);
          for (const [bx, by, bw, bh] of [[0, 0, 9, 7], [10, 0, 6, 9], [0, 8, 6, 8], [7, 8, 3, 8], [11, 10, 5, 6]]) { const col = sh('#8a8296', hash(tx + bx, ty + by, 6) - 0.5); R(col, x + bx, y + by, bw, bh); R(sh(col, 0.35), x + bx, y + by, bw, 1); R(sh(col, -0.35), x + bx, y + by + bh - 1, bw, 1); }
          if (n > 0.55) E('#6a8a4a', x + n * 14, y + 8, 3, 2);
        } else {   // cut granite
          R('#8c8898', x, y, 16, 16); for (let j = 0; j < 16; j += 8) { R('#55506a', x, y + j + 7, 16, 1); R('#55506a', x + (ty + j / 8) % 2 * 8 + 3, y + j, 1, 7); R('#aeaab8', x, y + j, 16, 1); }
        }
        if (top) {   // the coping: a lip that catches the light
          if (snow) { R(P.snow, x, y - 2, 16, 5); R('#a8bcd8', x, y + 3, 16, 1); if (n > 0.4) { R('#dce8f8', x + n * 12, y + 4, 2, 3 + n * 5); } }
          else { R('#3a4054', x, y - 2, 16, 4); R('#7a849c', x, y - 2, 16, 1); for (let i = 1; i < 16; i += 4) R('#22283a', x + i, y, 2, 3); }
          R(P.ink, x, y + 4, 16, 3, 0.35);
        }
        if (low) { R(P.ink, x, y + 13, 16, 3, 0.6); if (snow) R(P.snow, x + n * 6, y + 14, 9, 2); }
      } else if (ch === '=') {   // a flight of steps
        const stone = place.wall === 'logs' ? '#9a7450' : snow ? '#8a8c9c' : '#a8a0ac';
        for (let j = 0; j < 16; j += 4) { R(sh(stone, snow ? 0.55 : 0.3), x, y + j, 16, 1); R(stone, x, y + j + 1, 16, 2); R(P.ink, x, y + j + 3, 16, 1, 0.6); }
        if (at(tx - 1, ty) !== '=') { R(sh(stone, 0.5), x, y, 3, 16); R(P.ink, x + 3, y, 2, 16, 0.4); }
        if (at(tx + 1, ty) !== '=') { R(sh(stone, -0.4), x + 12, y, 4, 16); }
      } else if (ch === 'v') {   // planks: a bridge or a pier
        const wood = snow ? '#8a6448' : '#b8503a', lr = at(tx - 1, ty) === 'v', rr = at(tx + 1, ty) === 'v';
        R(sh(wood, -0.5), x, y, 16, 16); for (let j = 0; j < 16; j += 4) { R(wood, x, y + j, 16, 3); R(sh(wood, 0.3), x, y + j, 16, 1); }
        if (!lr) { R(sh(wood, -0.3), x, y, 3, 16); R(snow ? P.snow : P.light, x, y, 3, 3); }
        if (!rr) { R(sh(wood, -0.3), x + 13, y, 3, 16); R(snow ? P.snow : P.light, x + 13, y, 3, 3); }
      } else if (ch === 'E') {   // a stone quay
        R('#8a8c9c', x, y, 16, 16); R(snow ? P.snow : '#c8c4cc', x, y, 16, 4); R('#55586c', x + 8, y + 4, 1, 12); R(P.ink, x, y + 12, 16, 4, 0.45);
      } else if (place.wall === 'brick') {
        if (ch === ',') {   // the rail yard: dirty snow, cinders and sleepers
          const base = sh('#848a9e', soft * 0.1); R(base, x, y, 16, 16); dots(x, y, tx, ty, base, 16, 0.4);
          if (n > 0.72) { E('#d6dfee', x + 3 + n * 9, y + 6 + soft * 8, 9, 4, 0.85); E('#aab6d0', x + 8, y + 11, 6, 2, 0.7); }
          else if (n < 0.1) { R('#3a3846', x + 3, y + 7, 9, 3, 0.7); R('#5c586a', x + 4, y + 6, 6, 1); }
          if (ty === 22 || ty === 23) { for (let i = 1; i < 16; i += 5) R('#4a342c', x + i, y, 3, 14); R('#2b333f', x, y + 2, 16, 2); R('#cfd8e8', x, y + 2, 16, 1); R('#2b333f', x, y + 10, 16, 2); R('#cfd8e8', x, y + 10, 16, 1); }
        } else {   // wet cobbles under slush
          R('#4c5062', x, y, 16, 16);
          for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) { const cx = x + i * 6 + (j % 2) * 3 - 1, col = sh('#70768a', hash(tx * 3 + i, ty * 4 + j) - 0.5); R(col, cx, y + j * 4, 5, 3); R(sh(col, 0.3), cx + 1, y + j * 4, 3, 1); }
          if (soft > 0.05 || n > 0.82) { E(P.snow, x + 4 + n * 8, y + 5 + soft * 8, 8, 4, 0.9); E('#b8c4dc', x + 8, y + 11, 6, 2, 0.8); }
        }
      } else if (snow) {
        const base = '#dbe4f0';
        R(base, x, y, 16, 16); dots(x, y, tx, ty, base, 6, 0.18);
        if (soft > 0.1) E('#eef4fc', x + n * 16, y + 8 + soft * 10, 13, 6, 0.7); else if (soft < -0.2) E('#c4d2e8', x + n * 16, y + 8, 12, 5, 0.6);
        if (n > 0.55) { R('#c0cee4', x + 2, y + 5 + n * 7, 11, 1); R('#ffffff', x + 3, y + 4 + n * 7, 9, 1); }
        if (ch === ',') {   // churned road: brown slush and two ruts
          const mud = place.wall === 'logs' ? '#a8a0a8' : '#8a7468';
          R(mud, x, y, 16, 16, 0.85); dots(x, y, tx, ty, mud, 12, 0.4);
          for (const ry of [4, 11]) { R('#4a3c3c', x, y + ry, 16, 2, 0.7); R(P.snow, x + n * 8, y + ry + 2, 6, 1); }
        } else if (ch === ':') {   // shingle at the water
          R('#8c8690', x, y, 16, 16, 0.85); for (let i = 0; i < 8; i++) R(i % 2 ? '#b8b4bc' : '#58505c', x + hash(tx, ty, i + 5) * 13, y + hash(tx, ty, i + 9) * 13, 3, 2);
          if (at(tx, ty - 1) !== ':') R(P.snow, x, y, 16, 3 + n * 4);
        } else if (n < 0.1) for (let i = 0; i < 4; i++) R('#8a7450', x + 3 + i * 3, y + 6 + (i % 2) * 2, 1, 5);   // dead grass
        else if (n > 0.93) { E('#a8bcd8', x + 4, y + 5, 2, 1.5); E('#a8bcd8', x + 10, y + 11, 2, 1.5); }   // boot prints
      } else if (place.wall === 'granite') {
        if (ch === ',') {   // the dock: long flagstones
          const base = sh('#9a8c94', soft * 0.3); R(base, x, y, 16, 16); R('#6a5c70', x, y + 15, 16, 1); R('#6a5c70', x + (ty % 2) * 8, y, 1, 16); R(sh(base, 0.3), x, y, 16, 1); dots(x, y, tx, ty, base, 6);
        } else {   // herringbone brick
          R('#7a4a50', x, y, 16, 16);
          for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const col = sh('#b8705c', hash(tx * 4 + i, ty * 4 + j) * 0.4 - 0.2), flat = (i + j) % 2; R(col, x + i * 4, y + j * 4, flat ? 4 : 3, flat ? 3 : 4); }
        }
        if (n > 0.8) R(P.blossom, x + n * 9, y + soft * 6 + 7, 2, 2);
      } else {
        if (ch === ',') {   // packed earth with stone edging
          const base = sh('#d0a880', soft * 0.25); R(base, x, y, 16, 16); dots(x, y, tx, ty, base, 10);
          for (const [dy, off] of [[-1, 0], [1, 13]]) if (at(tx, ty + dy) === '.') for (let i = 0; i < 16; i += 6) { R('#8a8290', x + i, y + off, 5, 3); R('#c8c2cc', x + i, y + off, 5, 1); }
        } else if (ch === ':') {
          const base = sh('#e0c49c', soft * 0.2); R(base, x, y, 16, 16); for (let j = 3; j < 16; j += 5) R(sh(base, -0.18), x, y + j + Math.sin(tx + j) * 1.5, 16, 1); dots(x, y, tx, ty, base, 6);
        } else {   // moss and grass under fallen blossom
          const base = sh('#6e9060', soft * 0.45); R(base, x, y, 16, 16); dots(x, y, tx, ty, base, 8);
          for (let i = 0; i < 3; i++) { const gx = x + hash(tx, ty, i + 50) * 14, gy = y + hash(tx, ty, i + 70) * 11; R('#4a6a48', gx, gy, 1, 3); R('#9ab870', gx + 1, gy + 1, 1, 2); }
        }
        if (n > 0.6) for (let i = 0; i < 4; i++) R(i % 2 ? P.blossom : '#ffd6e2', x + hash(tx, ty, i + 90) * 14, y + hash(tx, ty, i + 95) * 14, 2, 1);
      }
    }));

    // walls and banks throw shade onto whatever lies below and to the right
    const shade = snow ? '#22386a' : '#2a1444';
    grid.forEach((row, ty) => row.forEach((ch, tx) => {
      if ('#^'.includes(ch)) return;
      const x = tx * TILE, y = ty * TILE;
      if (at(tx, ty - 1) === '#') { R(shade, x, y, 16, 10, 0.45); R(shade, x, y + 10, 16, 7, 0.22); }
      else if (at(tx - 1, ty - 1) === '#') R(shade, x, y, 10, 10, 0.25);
      if (at(tx - 1, ty) === '#') { R(shade, x, y, 9, 16, 0.4); R(shade, x + 9, y, 5, 16, 0.18); }
    }));

    // long shadows: every building, tree and prop throws its own shape
    const sil = document.createElement('canvas');
    sil.width = W2; sil.height = H2;
    const s = sil.getContext('2d');
    for (const [k, x, y, opt] of stands) {
      if (!scene.textures.exists(k)) continue;
      const img = scene.textures.get(k).getSourceImage();
      s.setTransform(1, 0, -0.7, -0.4, x * TILE + 8 + ((opt && opt.dx) || 0) - img.width / 2 + 0.7 * img.height, y * TILE + 14 + 0.4 * img.height);
      s.drawImage(img, 0, 0);
    }
    s.setTransform(1, 0, 0, 1, 0, 0);
    s.globalCompositeOperation = 'source-in';
    s.fillStyle = shade; s.fillRect(0, 0, W2, H2);
    c.globalAlpha = 0.38; c.drawImage(sil, 0, 0); c.globalAlpha = 1;

    // the sky at the far end of the place, and the edge of the land under it
    place.sky.forEach((col, i) => R(col, 0, i * 14, W2, i === 5 ? SKY_H - 70 : 14));
    for (let i = 0; i < 140; i++) R(place.sky[1 + (i % 5)], hash(i, 3) * W2, hash(i, 4) * 68, 10 + (i % 5) * 6, 2, 0.7);
    R(P.ink, 0, SKY_H - 2, W2, 2);
    R(snow ? P.snow : '#9ac06a', 0, SKY_H, W2, 2);
    R(shade, 0, SKY_H + 2, W2, 5, 0.3);
  });
}

// Snow lying on roofs and ledges: a copy of a picture with its top edge whitened.
function snowed(scene, key) {
  const out = key + '_sn';
  if (scene.textures.exists(out) || !scene.textures.exists(key)) return scene.textures.exists(out) ? out : key;
  const src = scene.textures.get(key).getSourceImage(), w = src.width, h = src.height;
  tex(scene, out, w, h, ({ c }) => {
    c.drawImage(src, 0, 0);
    const img = c.getImageData(0, 0, w, h), d = img.data;
    for (let x = 0; x < w; x++) {
      let y = 0;
      while (y < h && d[(y * w + x) * 4 + 3] < 230) y++;
      const depth = /field/.test(key) ? 0 : 4 + Math.floor(hash(x >> 2, 1, w) * 4);
      for (let j = 1; j <= depth && y + j < h; j++) {
        const i = ((y + j) * w + x) * 4;
        if (d[i + 3] < 230) break;
        const col = j < depth - 1 ? [236, 242, 250] : [164, 186, 218];
        d[i] = col[0]; d[i + 1] = col[1]; d[i + 2] = col[2];
      }
    }
    // nothing is green in this winter: leaves and crops are frosted over
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] < 100 || !/birch|field/.test(key) || d[i + 1] <= d[i] || d[i + 1] <= d[i + 2]) continue;
      const v = d[i + 1];
      d[i] = v * 0.55 + 100; d[i + 1] = v * 0.55 + 112; d[i + 2] = v * 0.55 + 135;
    }
    c.putImageData(img, 0, 0);
  });
  return out;
}

// ---------------------------------------------------------------- one area

// where smoke rises, as [right of centre, below the picture's top]
const SMOKE = { c21_izba: [14, 6], c21_factory: [-24, 2], c21_tenement: [10, 6], c21_manor: [30, 8], c21_loco: [22, 2], c21_mill: [24, 2], c21_steamer: [0, 4], c21_blackship: [0, 8], c21_station: [-20, 8] };
const GLOW = { c21_lamp: [0, 30, 0.8], c21_toro: [0, 21, 0.8], c21_izba: [0, 14, 0.7], c21_townhouse: [0, 18, 1], c21_station: [0, 20, 1.2], c21_tenement: [0, 24, 1] };
const FLAGS = {
  crimea: [[19, 7], [26, 9], [13, 12], [31, 19]], village: [[31, 9], [17, 9]], petersburg: [[13, 12], [29, 10], [23, 19]],
  edo: [[19, 9], [25, 9], [19, 19], [24, 19]], tokyo: [[15, 9], [29, 9], [19, 19], [33, 20]],
};

export function buildScene(S, id, area) {
  const st = S.c21;
  for (const o of st.fx || []) o.destroy();
  for (const t of st.timers || []) t.remove();
  Object.assign(st, { fx: [], timers: [], far: [], flakes: [], occ: [], hang: [] });
  const place = PLACES[id];
  if (!place) return k => k;
  paintProps(S);
  paintFar(S, place.far);

  const skin = key => (place.snow && !/tracks|loco|warship|coalpile|balls/.test(key) ? snowed(S, key) : key);
  const { grid, props } = layout(area.map, place);
  const stands = [...props, ...(area.c21.decor || []).filter(d => !(d[3] && d[3].flat) && !/ship|boat|steamer/.test(d[0]))];
  const key = 'c21_ground_' + id;
  paintGround(S, key, grid, place, 0, stands);
  paintGround(S, key + '_b', grid, place, 1, stands);
  S.groundKey = key;
  S.ground.setTexture(key);

  [0.6, 0.4, 0.2].forEach((drag, n) => {
    const img = S.add.image(0, 0, `c21_far_${place.far}${n}`).setOrigin(0);
    img.zy = -9e7 + n * 2;
    S.layer.add(img);
    st.far.push({ img, drag });
  });
  // a train crosses the far city
  if (place.far === 'city' || place.far === 'meiji') {
    const train = S.add.image(-90, SKY_H - 14, 'c21_fartrain').setOrigin(0, 0.5);
    train.zy = -9e7 + 3;                      // behind the nearest layer
    S.layer.add(train);
    S.tweens.add({ targets: train, x: 720, duration: 22000, repeat: -1 });
    for (let i = 0; i < 3; i++) {
      const p = S.add.image(0, 0, 'c21_puff').setScale(0.5);
      p.zy = -9e7 + 3;
      S.layer.add(p);
      S.tweens.add({ targets: p, scale: { from: 0.3, to: 1 }, alpha: { from: 0.8, to: 0 }, duration: 1400, delay: i * 460, repeat: -1,
        onUpdate: tw => p.setPosition(train.x + 82 - tw.progress * 30, train.y - 8 - tw.progress * 18) });
    }
  }

  const glow = (x, y, size) => {
    const g = S.add.image(x, y, 'c21_lampglow').setBlendMode('ADD').setScale(size);
    S.topLayer.add(g);
    S.tweens.add({ targets: g, alpha: 0.6, duration: 500 + (x % 7) * 120, yoyo: true, repeat: -1 });
  };
  const smoke = (x, y) => {
    for (let i = 0; i < 3; i++) {
      const p = S.add.image(x, y, 'c21_puff').setAlpha(0);
      S.topLayer.add(p);
      S.tweens.add({ targets: p, x: x + 26, y: y - 34, scale: { from: 0.4, to: 1.5 }, alpha: { from: 0.8, to: 0 }, duration: 3300, delay: i * 1100, repeat: -1 });
    }
  };
  const stand = (k, x, y) => { const img = S.add.image(x * TILE + 8, y * TILE + 16, k).setOrigin(0.5, 1); S.layer.add(img); return img; };
  // Border trees stand back from the path, and below a way in or out they
  // give way to low rocks, so nobody arrives hidden behind one.
  const cols = grid[0].length;
  const belowExit = (x, y) => [1, 2, 3, 4].some(d => (area.exits || {})[(area.map[y - d] || '')[x]]);
  for (let [k, x, y] of props) {
    const side = x === 0 ? -1 : x === cols - 1 ? 1 : 0;
    if (side && belowExit(x, y)) k = place.snow ? 'c21_rock_s' : 'c21_rock_g';
    const img = stand(k, x, y);
    img.x += side * 10;
    st.occ.push(img);
    if (GLOW[k]) glow(img.x, img.y - GLOW[k][1], GLOW[k][2]);
    if (/cherry|bamboo/.test(k)) S.tweens.add({ targets: img, angle: { from: -1.2, to: 1.2 }, duration: 1600 + (x % 5) * 220, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }
  for (const [x, y] of FLAGS[id] || []) {
    const img = stand(place.snow ? 'c21_flag' : 'c21_banner', x, y).setOrigin(0.1, 1);
    st.occ.push(img);
    S.tweens.add({ targets: img, scaleX: 0.72, duration: 520 + (x % 4) * 90, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }
  for (const [k, x, y, opt] of area.c21.decor || []) {
    if (!S.textures.exists(k)) continue;
    const src = S.textures.get(k).getSourceImage(), cx = x * TILE + 8 + ((opt && opt.dx) || 0), foot = y * TILE + 16;
    if (SMOKE[k]) smoke(cx + SMOKE[k][0], foot - src.height + SMOKE[k][1]);
    if (GLOW[k]) glow(cx + GLOW[k][0], foot - GLOW[k][1], GLOW[k][2]);
    if (k === 'c21_battery') {   // the guns fire now and then
      st.timers.push(S.time.addEvent({ delay: 3200 + (x % 3) * 900, loop: true, callback: () => {
        const p = S.add.image(cx, foot - 2, 'c21_puff').setScale(0.4);
        S.topLayer.add(p);
        S.tweens.add({ targets: p, y: foot + 40, scale: 2.4, alpha: 0, duration: 1500, onComplete: () => p.destroy() });
      } }));
    }
  }
  air(S, id, place);
  return skin;
}

// Screen-wide layers: the colour of the light, falling snow or petals, and what hangs in front.
function air(S, id, place) {
  const st = S.c21, keep = o => { st.fx.push(o); return o; };
  keep(S.add.rectangle(0, 0, W, H, place.snow ? 0xc8d6f4 : 0xffd8cc, id === 'petersburg' ? 0.5 : 0.34).setOrigin(0).setDepth(61).setBlendMode('MULTIPLY'));
  for (let i = 0; i < (place.snow ? 70 : 30); i++) {
    const near = i % 7 === 0;
    const o = keep(place.snow ? S.add.rectangle(rand(0, W), rand(0, H), near ? 3 : 1.5, near ? 3 : 1.5, 0xffffff, near ? 0.95 : 0.75) : S.add.image(rand(0, W), rand(0, H), 'c21_petal').setScale(near ? 1.6 : 1));
    o.setDepth(near ? 65 : 63);
    st.flakes.push({ o, vx: place.snow ? rand(-14, 6) : rand(12, 34), vy: (near ? 34 : 18) + rand(-4, 8), spin: place.snow ? 0 : rand(-3, 3) });
  }
  const hang = (x, y, key, ox, flip, sway) => {
    const img = keep(S.add.image(x, y, key).setOrigin(ox, 0).setDepth(66).setFlipX(!!flip));
    st.hang.push(img);
    if (sway) S.tweens.add({ targets: img, angle: { from: -sway, to: sway }, duration: 2600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  };
  if (id === 'petersburg') { hang(0, -2, 'c21_girder', 0); hang(-8, 0, 'c21_post', 0); hang(W + 8, 0, 'c21_post', 1, true); }
  else if (id === 'tokyo') { hang(6, 0, 'c21_lanterns', 0, false, 0.8); hang(W + 6, -6, 'c21_bough_g', 1, true, 1.2); }
  else { const b = place.snow ? 'c21_bough_s' : 'c21_bough_g'; hang(-6, -6, b, 0, false, 1.2); hang(W + 6, -6, b, 1, true, 1.2); }
  keep(S.add.image(0, 0, 'vignette').setOrigin(0).setDisplaySize(W, H).setDepth(67).setAlpha(0.7));
}

export function tickScene(S, time, dt) {
  const st = S.c21, sec = Math.min(dt, 50) / 1000;
  for (const k of st.far || []) k.img.x = Math.round(S.camX * k.drag);
  seeThrough(S, sec);
  for (const f of st.flakes || []) {
    f.o.x += (f.vx + Math.sin((time + f.vy * 90) / 500) * 10) * sec;
    f.o.y += f.vy * sec;
    if (f.spin) f.o.angle += f.spin;
    if (f.o.y > H) { f.o.y = 0; f.o.x = rand(0, W); }
    if (f.o.x > W) f.o.x -= W; else if (f.o.x < 0) f.o.x += W;
  }
}

// Anything drawn in front of the hero turns see-through while it covers them.
function seeThrough(S, sec) {
  const st = S.c21, step = Math.min(1, sec * 12);
  const fade = (o, x, y, halfW, tall) => {
    const left = o.x - o.originX * o.displayWidth, top = o.y - o.originY * o.displayHeight;
    const over = left < x + halfW && left + o.displayWidth > x - halfW && top < y && top + o.displayHeight > y - tall;
    o.alpha += ((over ? 0.25 : 1) - o.alpha) * step;
  };
  // in the world: only what stands lower than the hero is drawn over them
  for (const o of [...(st.occ || []), ...(st.decor || []).map(d => d.img)]) {
    if ((o.zy ?? o.y) > S.py) fade(o, S.px, S.py, 8, 28);
    else o.alpha = 1;
  }
  // the hanging foreground, which lives in screen pixels
  const Z = S.Z;
  for (const o of st.hang || []) fade(o, (S.px - S.camX) * Z, (S.py - S.camY) * Z, 8 * Z, 28 * Z);
}

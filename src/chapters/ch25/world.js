// Chapter 25's own ground, walls, moving things and light.
//
// The shared tile art never shows: each area's whole ground is painted here
// into one texture and laid over the baked map. Walls are rectangles from the
// data (c25.walls), each a picture with a top and a front face, depth sorted so
// people walk behind them. Shadows fall to the lower right. Palette in art.js.
import { tex, sh, hash } from './art.js';
import { TILE } from '../../core/tiles.js';
import { W, H } from '../../config.js';

const T = TILE;

// Each area's ground: map char -> [colour, pattern].
const GROUND = {
  kerala: { '.': ['#a0604a', 'earth'], ',': ['#5c5a5e', 'road'], ':': ['#557a3c', 'lawn'], v: ['#7a5636', 'plank'], '~': ['#2c5a58', 'water'], d: ['#b88262', 'path'], g: ['#4e3a2c', 'beds'] },
  halls: { '_': ['#bab4a8', 'terrazzo'], ':': ['#6e2c3c', 'carpet'], ',': ['#9c988e', 'slab'] },
  port: { ':': ['#8c8a86', 'yard'], '.': ['#58585e', 'road'], r: ['#4e4a46', 'rail'], v: ['#6a5034', 'plank'], '~': ['#23404e', 'water'] },
  seattle: { ',': ['#4c4c56', 'road'], '.': ['#8e8c8a', 'slab'], '_': ['#4c4c56', 'zebra'] },
  rising: { ',': ['#9e968a', 'dust'], '_': ['#56545a', 'road'], ':': ['#94584a', 'brick'], r: ['#4a4640', 'rail'] },
  sky: { ',': ['#a8a49a', 'slab'], '.': ['#b49c78', 'gravel'], ':': ['#4c7a4a', 'lawn'], '~': ['#305c6c', 'water'] },
};

// How high each kind of ground stands. A higher tile shows a lit lip and a
// dark face where it drops to lower ground, and throws a shadow band onto the
// lower tile beside it (light comes from the top left).
const LEVEL = {
  kerala: { '.': 1, ':': 1, ',': 0.4, v: 0, d: 1, g: 1 }, halls: { ':': 1, '_': 1, ',': 0.5 },
  port: { ':': 1, '.': 0.4, r: 0.5, v: 0.6 }, seattle: { '.': 1, ',': 0.4, '_': 0.4 },
  rising: { ',': 1, ':': 1, '_': 0.4, r: 0.7 }, sky: { ',': 1, ':': 1, '.': 0.4 },
};

// The side of a raised terrace: laterite blocks in Kerala, cut concrete elsewhere.
const FACE = { kerala: '#7e3426', halls: '#8a867c', port: '#5a5a60', seattle: '#6a6866', rising: '#7a7268', sky: '#8a887e' };

// Heights of every tile: the ground's own level, then any stretch the map
// lifts or lowers (c25.levels: [x, y, w, h, level]).
function heights(id, c, res) {
  const lv = LEVEL[id] || {}, g = res.map(r => [...r].map(ch => lv[ch] ?? null));
  for (const [x, y, w, h, l] of c.levels || []) for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (g[j] && g[j][i] != null) g[j][i] = l;
  return (x, y) => (g[y] && g[y][x] !== undefined ? g[y][x] : null);
}

// Where a tile stands higher than its neighbour it shows a lit lip and a
// side face (or steps), and the lower ground beside it lies in its shadow.
function edges(R, A, id, hg, steps, tx, ty, col) {
  const me = hg(tx, ty); if (me == null) return;
  const x = tx * T, y = ty * T, face = FACE[id] || sh(col, -1);
  const down = hg(tx, ty + 1), right = hg(tx + 1, ty), up = hg(tx, ty - 1), left = hg(tx - 1, ty);
  if (down != null && down < me) {
    const fh = Math.min(14, Math.round((me - down) * 10)), top = y + T - fh;
    if (steps.has(tx + ',' + ty)) {
      for (let k = 0; k < fh; k += 3) { R(sh(face, 0.9), x, top + k, T, 1); R(sh(face, 0.1), x, top + k + 1, T, 1); R(sh(face, -0.9), x, top + k + 2, T, 1); }
      R(sh(face, -1.3), x, top, 1, fh); R(sh(face, -1.3), x + 15, top, 1, fh);
    } else {
      R(sh(col, 1.1), x, top - 1, T, 1);                          // the lit lip
      R(face, x, top, T, fh);
      for (let k = 3; k < fh; k += 4) { R(sh(face, -0.7), x, top + k, T, 1); for (let i = ((k / 4 | 0) % 2) * 4 + 2; i < T; i += 8) R(sh(face, -0.7), x + i, top + k - 3, 1, 3); }
      R(sh(face, 0.6), x, top, T, 1); A('#0c0818', 0.2, x, top + 1, T, fh - 1);
      if (hash(tx, ty, 41) < 0.3) { R('#3a6a30', x + (hash(tx, ty, 42) * 12 | 0), top + 1, 2, 3); R('#5a8a3a', x + (hash(tx, ty, 42) * 12 | 0), top + 1, 1, 2); }   // moss and weeds in the cracks
      A('#0c0818', 0.45, x, top + fh - 3, T, 3);                  // dark where the wall meets the ground
    }
  }
  if (right != null && right < me) { R(sh(face, -1.1), x + 13, y, 3, T); R(sh(col, 0.9), x + 12, y, 1, T); }
  if (left != null && left < me) R(sh(col, 0.8), x, y, 1, T);
  if (up != null && up > me) { const d = Math.min(2, up - me); A('#0c0818', 0.42, x, y, T, 2 + d * 3); A('#0c0818', 0.2, x, y + 2 + d * 3, T, 2 + d * 2); }
  if (left != null && left > me) { const d = Math.min(2, left - me); A('#0c0818', 0.34, x, y, 2 + d * 3, T); A('#0c0818', 0.15, x + 2 + d * 3, y, 3, T); }
}

// smooth value noise: soft blotches about s tiles across
function smooth(x, y, s, seed) {
  const fx = x / s, fy = y / s, ix = Math.floor(fx), iy = Math.floor(fy), u = fx - ix, v = fy - iy;
  const e = t => t * t * (3 - 2 * t), a = hash(ix, iy, seed), b = hash(ix + 1, iy, seed), c = hash(ix, iy + 1, seed), d = hash(ix + 1, iy + 1, seed);
  return (a + (b - a) * e(u)) * (1 - e(v)) + (c + (d - c) * e(u)) * e(v);
}

function paintTile(R, A, ch, look, tx, ty, rows) {
  const [col, pat] = look[ch] || look[Object.keys(look)[0]];
  const x = tx * T, y = ty * T, n = (i, s = 0) => hash(tx * 31 + i, ty * 17 + s, 3);
  // wear: broad soft patches of lighter and darker ground
  const big = smooth(tx, ty, 4, 9) - 0.5;
  // shade each tile in four quarters so the soft patches blend instead of forming squares
  for (const [qx, qy] of [[0, 0], [8, 0], [0, 8], [8, 8]]) R(sh(col, (smooth(tx + qx / 16, ty + qy / 16, 4, 9) - 0.5) * 0.35 + (smooth(tx + qx / 16, ty + qy / 16, 2, 5) - 0.5) * 0.15), x + qx, y + qy, 8, 8);
  for (let i = 0; i < 22; i++) R(sh(col, i % 2 ? -0.5 : 0.4), x + (n(i) * T | 0), y + (n(i, 5) * T | 0), 1 + (i % 3 === 0), 1);
  const dark = sh(col, -0.9), lite = sh(col, 0.6);
  const row = r => rows[r] || '', same = (dx, dy) => (row(ty + dy)[tx + dx] || '') === ch;
  if (pat === 'earth') {
    // packed red laterite earth: small pebbles, cracks, a few dry leaves
    for (let i = 0; i < 5; i++) { const bx = x + (n(i, 4) * 13 | 0), by = y + (n(i, 6) * 13 | 0); R(lite, bx, by, 2, 1); R(dark, bx, by + 1, 2, 1); }
    if (n(2, 9) < 0.25) { R(dark, x + 3, y + 8, 5, 1); R(dark, x + 7, y + 9, 4, 1); }
    if (n(3, 9) < 0.12) { R('#8a7a3a', x + 9, y + 3, 3, 1); R('#6a5a2a', x + 10, y + 4, 2, 1); }
  } else if (pat === 'path') {
    // a footpath worn smooth: lighter, two cart ruts, scattered stones, a darker edge
    const vert = same(0, -1) || same(0, 1), hor = same(-1, 0) || same(1, 0);
    if (vert && !hor) { R(dark, x + 4, y, 1, T); R(dark, x + 11, y, 1, T); } else { R(dark, x, y + 5, T, 1); R(dark, x, y + 11, T, 1); }
    for (let i = 0; i < 4; i++) { const bx = x + (n(i, 7) * 13 | 0), by = y + (n(i, 8) * 13 | 0); R('#d8c0a0', bx, by, 2, 1); R('#6a4a3a', bx, by + 1, 2, 1); }
    if (!same(-1, 0) && !vert) A('#3a1a10', 0.18, x, y, 2, T); if (!same(0, -1) && !hor) A('#3a1a10', 0.18, x, y, T, 2);
  } else if (pat === 'beds') {
    // dark tilled soil in rows, with seedlings and a few gourds
    for (let j = 1; j < T; j += 5) { R(sh(col, 0.6), x, y + j, T, 1); R(sh(col, -0.7), x, y + j + 2, T, 1); for (let i = (j % 2) * 2 + 1; i < T; i += 4) { R('#4a8a3a', x + i, y + j - 2, 2, 2); R('#7aba5a', x + i, y + j - 2, 1, 1); } }
    if (n(7, 7) < 0.2) { R('#c8a040', x + 9, y + 9, 3, 2); R('#e8c860', x + 9, y + 9, 1, 1); }
    if (!same(0, -1)) R('#6a4a2a', x, y, T, 1); if (!same(0, 1)) R('#2a1a12', x, y + 15, T, 1);
  } else if (pat === 'road' || pat === 'zebra') {
    for (let i = 0; i < 18; i++) R(sh(col, i % 2 ? -0.7 : 0.7), x + (n(i, 11) * T | 0), y + (n(i, 12) * T | 0), 1, 1);
    if (n(5, 3) < 0.08) A('#14121a', 0.3, x + 3, y + 4, 9, 6);    // oil
    if (pat === 'zebra') for (let i = 1; i < T; i += 5) R('#e8e4d8', x + i, y + 1, 3, 14);
    // a dashed centre line where the road is three or more tiles deep
    if (!same(0, -1)) { R('#a8a49c', x, y, T, 2); R('#6a6862', x, y + 2, T, 1); }      // kerb above
    if (!same(0, 1)) R(sh(col, -1.2), x, y + 14, T, 2);
  } else if (pat === 'slab' || pat === 'yard') {
    R(dark, x, y + 15, T, 1); R(dark, x + 15, y, 1, T); R(lite, x, y, 15, 1); R(lite, x, y, 1, 15);
    if (pat === 'yard') {
      if (ty % 6 === 0) { for (let i = 0; i < T; i += 8) R('#e8c040', x + i, y + 7, 5, 2); }       // painted lane
      if (n(1, 8) < 0.15) A('#14121a', 0.28, x + 2, y + 3, 11, 8);
    }
  } else if (pat === 'terrazzo') {
    for (let i = 0; i < 26; i++) R(['#d8d2c4', '#8a8478', '#a8907a', '#e8e2d4'][i % 4], x + (n(i, 21) * 15 | 0), y + (n(i, 22) * 15 | 0), 1, 1);
    R(sh(col, -0.6), x, y + 15, T, 1); R(sh(col, -0.6), x + 15, y, 1, T);
    A('#ffffff', 0.08, x + 2, y + 2, 6, 3);                          // polish catches the light
  } else if (pat === 'carpet') {
    for (let j = 0; j < T; j += 2) R(sh(col, (j % 4 ? -0.2 : 0.15)), x, y + j, T, 1);
    if (!same(-1, 0)) R('#c8a44a', x, y, 2, T); if (!same(1, 0)) R('#c8a44a', x + 14, y, 2, T);
    if (!same(0, -1)) R('#c8a44a', x, y, T, 2); if (!same(0, 1)) R('#c8a44a', x, y + 14, T, 2);
  } else if (pat === 'brick') {
    for (let j = 0; j < T; j += 4) { R(dark, x, y + j + 3, T, 1); for (let i = (j / 4) % 2 ? 3 : 7; i < T; i += 8) R(dark, x + i, y + j, 1, 3); }
  } else if (pat === 'plank') {
    for (let j = 0; j < T; j += 4) { R(sh(col, (n(j, 2) - 0.5) * 1.2), x, y + j, T, 3); R(lite, x + 1, y + j, 12, 1); R(dark, x, y + j + 3, T, 1); R('#22181a', x + 2, y + j + 1, 1, 1); R('#22181a', x + 13, y + j + 1, 1, 1); }
  } else if (pat === 'dust') {
    // dusty building-site concrete, grey and gritty, with cement spills
    for (let i = 0; i < 30; i++) R(sh(col, i % 2 ? -0.8 : 0.7), x + (n(i, 11) * T | 0), y + (n(i, 12) * T | 0), 1, 1);
    if (n(4, 2) < 0.12) { A('#e8e4dc', 0.5, x + 2, y + 5, 10, 5); A('#e8e4dc', 0.4, x + 4, y + 4, 6, 7); }
    if ((tx + ty * 3) % 7 === 0) R(dark, x, y + 9, T, 1);
  } else if (pat === 'gravel') {
    for (let i = 0; i < 30; i++) R(sh(col, i % 2 ? -0.8 : 0.8), x + (n(i, 11) * T | 0), y + (n(i, 12) * T | 0), 1, 1);
  } else if (pat === 'lawn') {
    for (let i = 0; i < 22; i++) { const bx = x + (n(i, 13) * 15 | 0), by = y + (n(i, 14) * 13 | 0); R(i % 3 ? dark : lite, bx, by, 1, 3); }
    if (n(6, 6) < 0.1) { R('#f4e070', x + 5, y + 6, 1, 1); R('#e870a0', x + 10, y + 11, 1, 1); }
  } else if (pat === 'rail') {
    for (let i = 1; i < T; i += 5) { R('#3a2a20', x + i, y + 1, 3, 14); R('#6a503a', x + i, y + 1, 1, 14); }
    for (const j of [3, 11]) { R('#b8bcc4', x, y + j, T, 1); R('#50545e', x, y + j + 1, T, 2); }
  } else if (pat === 'water') {
    R(sh(col, -0.3 + big * 0.3), x, y, T, T);
    for (let i = 0; i < 4; i++) A(i % 2 ? '#b8dcd8' : '#0e2228', 0.45, x + (n(i, 15) * 9 | 0), y + 2 + i * 4, 6, 1);
    const up = rows[ty - 1] && rows[ty - 1][tx];
    if (up && up !== '~' && up !== 'v') { R('#2a2622', x, y, T, 3); R('#8a8478', x, y, T, 1); A('#101820', 0.4, x, y + 3, T, 4); }   // the bank drops to the water
  }
}

function paintGround(S, id, c) {
  const key = 'c25_ground_' + id;
  if (S.textures.exists(key)) return key;
  const rows = S.world.areas[id].map, look = GROUND[id];
  const w = rows[0].length * T, h = rows.length * T;
  const res = rows.map(r => [...r]);
  tex(S, key, w, h, ({ R, A, E }) => {
    rows.forEach((row, ty) => {
      for (let tx = 0; tx < row.length; tx++) {
        let ch = row[tx];
        // things stand on whatever ground lies to their left, else below them
        for (let k = tx - 1; !look[ch] && k >= 0; k--) ch = row[k];
        const k = look[ch] ? ch : Object.keys(look)[0];
        paintTile(R, A, k, look, tx, ty, rows);
        res[ty][tx] = k;
      }
    });
    const hg = heights(id, c, res.map(r => r.join(''))), steps = new Set((c.steps || []).map(([x, y]) => x + ',' + y));
    rows.forEach((row, ty) => { for (let tx = 0; tx < row.length; tx++) edges(R, A, id, hg, steps, tx, ty, look[res[ty][tx]][0]); });
    // contact shadow right under each building or prop
    for (const [k, x, y, o] of c.decor || []) {
      if (o && o.flat) continue;
      const img = S.textures.get(k).getSourceImage();
      E('#0c0a14', x * T + 8 + 3 + ((o && o.dx) || 0), y * T + 15, img.width * 0.46, Math.min(7, img.height * 0.06), 0.4);
    }
  }, true);
  castShadows(S, key, id, c, w, h);
  return key;
}

// Long shadows. Every solid pixel of a building, prop or wall throws a shadow
// onto the ground, sheared to the right and flattened, so tall things throw
// long shadows and the sun reads as low in the top left. The shadows are
// gathered in one mask first so overlaps never get darker than one shadow.
const SHADOW = { kerala: ['#2a1030', 0.42], halls: ['#1a2040', 0.26], port: ['#0a1020', 0.46], seattle: ['#06081a', 0.4], rising: ['#2a1a14', 0.36], sky: ['#10283a', 0.34] };
function castShadows(S, key, id, c, w, h) {
  const ctx = S.textures.get(key).getContext();
  const mask = new Uint8Array(w * h);
  const mark = (gx, gy) => { gx = Math.round(gx); gy = Math.round(gy); if (gx >= 0 && gy >= 0 && gx < w && gy < h) mask[gy * w + gx] = 1; };
  const SX = 0.62, SY = 0.2;
  for (const [k, x, y, o] of c.decor || []) {
    if (o && o.flat) continue;
    const t = S.textures.get(k);
    if (!t.getContext) continue;
    const src = t.getSourceImage(), iw = src.width, ih = src.height, d = t.getContext().getImageData(0, 0, iw, ih).data;
    const left = x * T + 8 + ((o && o.dx) || 0) - iw / 2, base = y * T + 16;
    for (let j = 0; j < ih; j++) for (let i = 0; i < iw; i++) {
      if (d[(j * iw + i) * 4 + 3] < 200) continue;
      const up = ih - 1 - j;
      mark(left + i + up * SX, base - 2 + up * SY); mark(left + i + up * SX + 1, base - 2 + up * SY);
    }
  }
  for (const [kind, x, y, ww, hh] of c.walls || []) {
    const rise = WALLS[kind][0] * (kind === 'fence' ? 0.4 : 1), base = (y + hh) * T;
    for (let u = 0; u < rise; u++) for (let i = 0; i < ww * T; i++) for (let j = 0; j < hh * T; j += 2) mark(x * T + i + u * SX, base - j + u * SY);
  }
  // soften the edge by one pixel, then darken the ground under the mask
  const soft = new Float32Array(w * h);
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const i = y * w + x;
    soft[i] = (mask[i] * 4 + mask[i - 1] + mask[i + 1] + mask[i - w] + mask[i + w]) / 8;
  }
  const img = ctx.getImageData(0, 0, w, h), px = img.data;
  const [col, a] = SHADOW[id], n = parseInt(col.slice(1), 16), cr = (n >> 16) & 255, cg = (n >> 8) & 255, cb = n & 255;
  for (let i = 0; i < w * h; i++) {
    const t = soft[i] * a; if (!t) continue;
    const q = i * 4; px[q] += (cr - px[q]) * t; px[q + 1] += (cg - px[q + 1]) * t; px[q + 2] += (cb - px[q + 2]) * t;
  }
  ctx.putImageData(img, 0, 0);
  const tx = S.textures.get(key); if (tx.refresh) tx.refresh();
}

// ---------------------------------------------------------------- light

// Each area's mood: the colour of its shade, how dark the shade gets, and a
// soft sun from the top left on daytime areas.
const MOOD = {
  kerala: { dark: '#2a1226', a: 0.42, sun: 0.55 },     // golden late afternoon
  halls: { dark: '#16203e', a: 0.46, sun: 0.3 },      // cool daylight through glass
  port: { dark: '#0a1430', a: 0.5, sun: 0 },          // dusk under sodium lamps
  seattle: { dark: '#060a24', a: 0.58, sun: 0 },      // a December night with holiday lights
  rising: { dark: '#3a2410', a: 0.38, sun: 0.25 },    // brown smog haze
  sky: { dark: '#0e2a3a', a: 0.28, sun: 0.5 },        // clear morning
};
// Light sources on each picture: [dx from its middle, dy up from its foot, radius, colour, flicker]
const LIGHTS = {
  c25_lamp: [[5, -44, 50, 0xffc46a]],
  c25_tvshop: [[0, -30, 64, 0x7ef0ff, 1]],
  c25_house: [[-21, -26, 22, 0xffc070], [21, -26, 22, 0xffc070], [0, -35, 16, 0xffe0a0, 1]],
  c25_house2: [[-21, -26, 22, 0xffc070], [21, -26, 22, 0xffc070], [0, -35, 16, 0xffe0a0, 1]],
  c25_stage: [[-36, -50, 26, 0xffe0a0, 1], [0, -51, 30, 0xffd078, 1], [36, -50, 26, 0xffe0a0, 1]],
  c25_plant: [[-32, -26, 34, 0xffc46a]],
  c25_council: [[0, -34, 84, 0xfff0c8]],
  c25_desk: [[13, -34, 18, 0x7ef0ff]],
  c25_press: [[-30, -51, 34, 0xffffff, 1], [30, -51, 34, 0xffffff, 1]],
  c25_office: [[0, -60, 76, 0xffe0a0], [0, -12, 32, 0xffc46a]],
  c25_crane: [[0, -140, 14, 0xff5a4a, 1]],
  c25_truck: [[27, -17, 18, 0xfff0c8]],
  c25_burger: [[-22, -40, 74, 0xffd78a], [48, -56, 30, 0xffd44a]],
  c25_block: [[0, -16, 44, 0xffd78a]],
  c25_shop: [[-17, -21, 54, 0xffd78a]], c25_shop2: [[-17, -21, 54, 0xffd78a]],
  c25_factory: [[0, -20, 44, 0xffc46a], [-40, -66, 40, 0xffe0a0]],
  c25_tower: [[0, -42, 54, 0xa8e0ff], [24, -150, 10, 0xff5a4a, 1]],
  c25_dome: [[0, -30, 84, 0xfff4d0]],
  c25_tent: [[0, -16, 30, 0xffd78a]],
  c25_towers: [[-37, -70, 50, 0xa8e0ff], [33, -80, 54, 0xa8e0ff]],
  c25_reactor: [[37, -104, 12, 0xff5a4a, 1]],
};

const POOLS = {
  halls: [[10, 12, 40, 0xffd89a, 0.45], [21, 12, 40, 0xffd89a, 0.45], [32, 12, 40, 0xffd89a, 0.45], [10, 13, 70, 0xfff4e0], [32, 13, 70, 0xfff4e0], [10, 24, 60, 0xfff4e0], [32, 24, 60, 0xfff4e0], [21, 21, 50, 0xfff4e0]],
  sky: [[21, 22, 60, 0xfff4d0], [34, 20, 40, 0xa8e0ff]],
  rising: [[9, 25, 50, 0xffb060]],
};

function lightArt(S) {
  tex(S, 'c25_light', 64, 64, ({ c }) => {
    const img = c.createImageData(64, 64), d = img.data;
    for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) {
      const r = Math.hypot(x - 31.5, y - 31.5) / 32, t = Math.max(0, 1 - r), q = (y * 64 + x) * 4;
      d[q] = d[q + 1] = d[q + 2] = 255; d[q + 3] = Math.round(255 * t * t * 0.9);
    }
    c.putImageData(img, 0, 0);
  }, true);
  // long soft beams of sun slanting in from the top left
  tex(S, 'c25_rays', 200, 160, ({ c }) => {
    const img = c.createImageData(200, 160), d = img.data;
    for (let y = 0; y < 160; y++) for (let x = 0; x < 200; x++) {
      const u = x * 0.8 - y * 0.6, v = (x + y) / 360, band = Math.max(0, Math.sin(u / 9) * 0.5 + Math.sin(u / 23) * 0.5);
      const q = (y * 200 + x) * 4, a = band * Math.max(0, 1 - v) * 0.55;
      d[q] = 255; d[q + 1] = 236; d[q + 2] = 190; d[q + 3] = Math.round(255 * a);
    }
    c.putImageData(img, 0, 0);
  }, true);
}

// The shade over an area, painted at half size: the mood colour everywhere,
// deeper at the edges, opened up around every light and (by day) toward the sun.
function shadeTexture(S, id, lights, w, h) {
  const key = 'c25_shade_' + id;
  if (S.textures.exists(key)) return key;
  const m = MOOD[id], hw = w >> 1, hh = h >> 1, n = parseInt(m.dark.slice(1), 16);
  tex(S, key, hw, hh, ({ c }) => {
    const img = c.createImageData(hw, hh), d = img.data;
    for (let y = 0; y < hh; y++) for (let x = 0; x < hw; x++) {
      const ex = Math.min(x, hw - 1 - x) / hw, ey = Math.min(y, hh - 1 - y) / hh;
      let a = m.a * (1 + Math.max(0, 0.26 - Math.min(ex, ey)) * 4.5);
      if (m.sun) a *= 1 - m.sun * Math.max(0, 1 - (x / hw + y / hh) * 0.9);
      for (const [lx, ly, r] of lights) {
        const dist = Math.hypot(x - lx / 2, y - ly / 2) / (r * 0.75);
        if (dist < 1) a *= 1 - (1 - dist) * (1 - dist) * 0.95;
      }
      const q = (y * hw + x) * 4;
      d[q] = (n >> 16) & 255; d[q + 1] = (n >> 8) & 255; d[q + 2] = n & 255; d[q + 3] = Math.round(255 * Math.min(0.85, a));
    }
    c.putImageData(img, 0, 0);
  }, true);
  return key;
}

// Pieces in front of everything, the player too: they give each place a
// near layer the eye looks past. [texture, tile x, tile y, sway]
const FRONT = {
  kerala: [['c25_fg_wires', 21, 8, 0, 0.5, 0], ['c25_fg_fronds', 0, 28, 1], ['c25_fg_fronds2', 42, 28, 1], ['c25_fg_fronds', 1, 19, 1], ['c25_fg_fronds2', 41, 21, 1], ['c25_fg_fronds2', 42, 9, 1], ['c25_fg_fronds', 0, 7, 1],
    ['c25_fg_reeds', 5, 23, 1, 0.5, 1], ['c25_fg_reeds', 14, 23, 1, 0.5, 1], ['c25_fg_reeds', 27, 23, 1, 0.5, 1], ['c25_fg_reeds', 37, 23, 1, 0.5, 1]],
  halls: [['c25_fg_banner', 8, 3, 0], ['c25_fg_banner', 34, 3, 0], ['c25_fg_pendant', 10, 13, 1, 0.5, 1], ['c25_fg_pendant', 21, 13, 1, 0.5, 1], ['c25_fg_pendant', 32, 13, 1, 0.5, 1]],
  port: [['c25_fg_mist', 12, 24, 2], ['c25_fg_mist', 32, 25, 2]],
  seattle: [['c25_fg_lights', 21, 10, 1], ['c25_fg_lights', 21, 21, 1]],
  rising: [['c25_fg_wires', 21, 5, 0], ['c25_fg_haze', 10, 18, 2], ['c25_fg_haze', 32, 9, 2]],
  sky: [['c25_fg_canopy', 0, 28, 1], ['c25_fg_bunting', 21, 4, 1]],
};

function frontArt(S) {
  const t = (k, w, h, f, n) => tex(S, k, w, h, f, n);
  // big dark palm fronds reaching in over the corner
  const fronds = flip => ({ R }) => {
    for (let f = 0; f < 6; f++) {
      const a0 = -0.4 - f * 0.22;
      for (let i = 0; i < 90; i++) {
        const xx = Math.cos(a0) * i, yy = Math.sin(a0) * i + i * i / 140, x = flip ? 119 - xx : xx, y = 99 + yy;
        R(f % 2 ? '#1a3a22' : '#22482a', x, y, 3, 2);
        if (i > 8 && i % 3 === 0) { R('#14301c', x + (flip ? -1 : 1), y + 2, 1, 5); R('#2e5a34', x, y - 3, 1, 3); }
      }
    }
  };
  t('c25_fg_fronds', 120, 100, fronds(false), true);
  t('c25_fg_fronds2', 120, 100, fronds(true), true);
  // a tall cloth banner hanging from the glass roof
  t('c25_fg_banner', 22, 70, ({ R, A }) => { R('#8a929e', 0, 0, 22, 2); R('#3a6aa8', 3, 2, 16, 62); R('#5a8ac8', 3, 2, 3, 62); R('#2a4a7a', 16, 2, 3, 62); for (let x = 3; x < 19; x += 4) R('#3a6aa8', x, 64, 2, 4); R('#f4f0e8', 7, 14, 8, 1); R('#f4f0e8', 7, 18, 8, 1); A('#ffffff', 0.4, 9, 28, 4, 4); }, true);
  // crane cables and a hook hanging over the yard
  t('c25_fg_cables', 300, 60, ({ R, L }) => { L('#14161c', 0, 2, 299, 10, 2); L('#14161c', 0, 8, 299, 2, 1); R('#14161c', 150, 6, 2, 40); R('#2a2c34', 144, 46, 14, 4); R('#d8722e', 147, 50, 8, 6); R('#14161c', 149, 56, 4, 4); }, true);
  // holiday lights strung across the street
  t('c25_fg_lights', 640, 30, ({ R }) => { for (let x = 0; x < 640; x++) { const y = 4 + Math.round(Math.sin(x / 640 * Math.PI) * 18 + Math.sin(x / 80 * Math.PI) * 3); R('#14161c', x, y, 1, 1); if (x % 12 === 0) { R(['#ff5a4a', '#ffd44a', '#7ef0a0', '#7ec8ff'][(x / 12) % 4], x - 1, y + 1, 3, 3); R('#ffffff', x, y + 1, 1, 1); } } }, true);
  // power lines between poles, sagging over the road
  t('c25_fg_wires', 660, 40, ({ R }) => { for (const off of [0, 6, 12]) for (let x = 0; x < 660; x++) R('#14161c', x, 6 + off + Math.round(Math.sin((x % 220) / 220 * Math.PI) * 10), 1, 1); }, true);
  // a drifting bank of brown smog
  t('c25_fg_haze', 200, 70, ({ E }) => { E('#b8a070', 100, 35, 96, 28, 0.18); E('#c8b080', 80, 30, 60, 18, 0.16); E('#d8c090', 130, 40, 50, 14, 0.14); }, true);
  // a brass lamp hanging on a long chain from the high ceiling
  t('c25_fg_pendant', 20, 110, ({ R, E }) => { R('#2a2a2e', 9, 0, 1, 92); E('#c8a44a', 10, 98, 8, 6); E('#e8c86a', 9, 96, 5, 3); R('#fff4d0', 6, 102, 8, 3); R('#8a6a2a', 9, 92, 2, 3); }, true);
  // tall reeds at the water's edge, dark against the evening water
  t('c25_fg_reeds', 70, 54, ({ R }) => { for (let i = 0; i < 26; i++) { const bx = 4 + hash(i, 4) * 62 | 0, hgt = 22 + hash(i, 5) * 30 | 0, lean = (hash(i, 6) - 0.5) * 10; for (let j = 0; j < hgt; j++) R(i % 3 ? '#1a3420' : '#24442a', bx + lean * j / hgt, 53 - j, 1, 1); if (i % 4 === 0) { R('#4a3a22', bx + lean, 53 - hgt - 4, 2, 5); R('#6a5232', bx + lean, 53 - hgt - 4, 1, 2); } } }, true);
  // cold sea mist rolling in off the water
  t('c25_fg_mist', 220, 60, ({ E }) => { E('#9ab0d0', 110, 30, 106, 22, 0.14); E('#b0c4e0', 80, 26, 64, 14, 0.12); E('#c0d0e8', 150, 34, 50, 12, 0.1); }, true);
  // leaves of a near tree
  t('c25_fg_canopy', 140, 90, ({ E, R }) => { E('#1a3a22', 30, 70, 50, 34); E('#22482a', 60, 80, 46, 24); E('#2e5a34', 20, 56, 26, 16); for (let i = 0; i < 40; i++) R(i % 2 ? '#14301c' : '#3a6a3a', hash(i, 1) * 110, 40 + hash(i, 2) * 50, 3, 2); }, true);
  // a line of small flags across the plaza
  t('c25_fg_bunting', 640, 26, ({ R }) => { for (let x = 0; x < 640; x++) { const y = 3 + Math.round(Math.sin(x / 640 * Math.PI) * 12); R('#22242c', x, y, 1, 1); if (x % 16 === 0) { const col = ['#6aa8e0', '#f4d03f', '#3a9a5a', '#e86a4a'][(x / 16) % 4]; for (let j = 0; j < 7; j++) R(col, x + j / 2, y + 1 + j, 7 - j, 1); } } }, true);
}

// Puts the near pieces, the shade and the glows over the area. They go to the
// bottom of the top layer so names and marks stay readable above them.
function light(S, id, c, keep, tween) {
  lightArt(S); frontArt(S);
  const rows = S.world.areas[id].map, w = rows[0].length * T, h = rows.length * T;
  const lights = [];
  for (const [k, x, y, o] of c.decor || []) for (const [dx, dy, r, col, fl] of LIGHTS[k] || []) lights.push([x * T + 8 + ((o && o.dx) || 0) + dx, y * T + 16 + dy, r, col, fl]);
  for (const [kind, x, y] of c.moving || []) if (kind === 'smoke' && id === 'rising') lights.push([x * T + 8, y * T + 8, 22, 0xff8a3a, 1]);   // furnace glow at the stacks
  for (const [x, y, r, col, ga] of POOLS[id] || []) lights.push([x * T + 8, y * T + 8, r, col, 0, ga ?? 0.22]);
  const top = S.topLayer || S.layer;
  let i = 0;
  const put = o => { if (top.addAt) top.addAt(o, i++); else top.add(o); keep.push(o); return o; };
  for (const [k, tx, ty, sway, ox, oy] of FRONT[id] || []) {
    const img = put(S.add.image(tx * T, ty * T, k).setOrigin(ox ?? (k.endsWith('2') ? 1 : k === 'c25_fg_fronds' || k === 'c25_fg_canopy' ? 0 : 0.5), oy ?? (k.includes('fronds') || k.includes('canopy') ? 1 : 0)));
    if (sway === 1) tween({ targets: img, y: img.y + 2, duration: 2400 + tx * 20, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    if (sway === 2) tween({ targets: img, x: img.x + 40, alpha: 0.6, duration: 9000, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }
  put(S.add.image(0, 0, shadeTexture(S, id, lights, w, h)).setOrigin(0).setScale(2));
  if (MOOD[id].sun) put(S.add.image(0, 0, 'c25_rays').setOrigin(0).setScale(2).setAlpha(MOOD[id].sun * 0.8).setBlendMode(1));
  for (const [x, y, r, col, fl, ga = 0.55] of lights) {
    const g = put(S.add.image(x, y, 'c25_light').setScale(r / 32).setTint(col).setAlpha(ga).setBlendMode(1));
    if (fl) tween({ targets: g, alpha: ga * 0.6, duration: 600 + (x % 7) * 90, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }
}

// ---------------------------------------------------------------- walls

// kind: [height of the front face, face colour, top colour]
const WALLS = {
  laterite: [16, '#a4523c', '#8c4a3a'], glass: [30, '#3e5c74', '#8a96a2'], kerb: [4, '#7c7a76', '#a8a6a0'],
  fence: [14, '', ''], container: [22, '#c8682a', '#a85a2a'], brick: [26, '#7c4a3a', '#55484a'],
  barrier: [9, '#cac6bc', '#e2ded4'], scaffold: [24, '', ''],
};
const BOXES = ['#c8682a', '#2a6a9a', '#a83a34', '#3a7a5a', '#d8b03a', '#6a4a8a', '#8a8e96'];

function wallTexture(S, kind, ww, hh, seed) {
  const [rise, face, top] = WALLS[kind];
  const key = `c25_w_${kind}_${ww}x${hh}_${seed}`;
  if (S.textures.exists(key)) return key;
  const w = ww * T, d = hh * T;
  const n = (i, j = 0) => hash(i + seed * 13, j, 4);
  tex(S, key, w, d + rise, ({ R, A, E, L }) => {
    if (kind === 'fence') {
      // chain-link fence on steel posts, with a slanted top
      for (let y = rise - 6; y < d + rise; y += T) {
        E('#0c0a14', w / 2 + 3, y + 13, w / 2, 2, 0.18);
        for (let x = 0; x < w; x += 2) for (let j = 0; j < 13; j += 2) if ((x + j) % 4 === 0) R('#9aa2ac', x, y + j, 1, 1);
        A('#c8d0d8', 0.5, 0, y, w, 1); R('#6a727c', 0, y + 12, w, 1);
        for (let x = 0; x <= w - 2; x += T) { R('#5a626c', x, y - 3, 2, 16); R('#aab2bc', x, y - 3, 1, 16); L('#7a828c', x, y - 3, x + 3, y - 6); }
      }
      return;
    }
    if (kind === 'scaffold') {
      // bamboo-free steel scaffold: poles, ledger bars, planks and a green net
      for (let y = 0; y < d + rise; y += 8) { R('#3a3c44', 0, y + 6, w, 2); R('#8a6a3a', 0, y + 4, w, 2); R('#b08a52', 0, y + 4, w, 1); }
      for (let x = 0; x < w; x += 12) { R('#8a929c', x, 0, 2, d + rise); R('#c8d0d8', x, 0, 1, d + rise); }
      for (let x = 0; x < w - 12; x += 24) L('#7a828c', x + 1, d + rise - 2, x + 12, d);
      A('#3a8a5a', 0.28, 0, 0, w, d + rise - 4);
      A('#0c0a14', 0.3, 0, d + rise - 3, w, 3);
      return;
    }
    if (kind === 'container') {
      // shipping containers stacked two high, ribbed, with doors and lock bars
      R('#22202a', 0, 0, w, d + rise);
      for (let x = 0, i = 0; x < w; x += 32, i++) {
        const cw = Math.min(31, w - x - 1), col = BOXES[(seed * 3 + i * 5 + Math.round(d / T)) % BOXES.length];
        R(sh(col, 0.4), x, 0, cw, d); R(sh(col, 0.9), x, 0, cw, 1); R(sh(col, -0.8), x + cw - 1, 0, 1, d);
        for (let k = 3; k < cw - 2; k += 4) R(sh(col, -0.3), x + k, 2, 1, d - 4);
        R(col, x, d, cw, rise); A('#0c0a14', 0.35, x, d, cw, 2);
        for (let k = 2; k < cw - 1; k += 3) { R(sh(col, 0.5), x + k, d + 2, 1, rise - 3); R(sh(col, -0.7), x + k + 1, d + 2, 1, rise - 3); }
        if (cw > 20) { R('#d8d8dc', x + 10, d + 4, 1, rise - 6); R('#d8d8dc', x + 15, d + 4, 1, rise - 6); R('#22202a', x + 12, d + 2, 1, rise - 2); }
        A('#0c0a14', 0.25, x + cw - 6, d, 6, rise);
      }
      A('#0c0a14', 0.3, 0, d + rise - 3, w, 3);
      return;
    }
    // the top face
    R(top, 0, 0, w, d); R(sh(top, 0.9), 0, 0, w, 1); R(sh(top, 0.6), 0, 0, 1, d); R(sh(top, -0.9), w - 2, 0, 2, d);
    for (let i = 0; i < w * d / 14; i++) R(sh(top, n(i) - 0.5), n(i, 1) * (w - 2), n(i, 2) * (d - 2), 2, 1);
    // the front face, darker to the right and at the foot
    R(face, 0, d, w, rise); A('#0c0a14', 0.35, 0, d, w, 2); A('#0c0a14', 0.3, 0, d + rise - 3, w, 3);
    A('#0c0a14', 0.22, w - Math.min(10, w >> 2), d, Math.min(10, w >> 2), rise); R(sh(face, 0.7), 0, d, 1, rise);
    if (kind === 'laterite') {
      // cut laterite blocks: red, pitted, with pale mortar and moss at the foot
      for (let y = d + 3; y < d + rise - 2; y += 5) { R('#d8b89a', 0, y + 4, w, 1); for (let x = (y % 10 ? 2 : 7); x < w; x += 10) R('#d8b89a', x, y, 1, 4); }
      for (let i = 0; i < w * rise / 6; i++) R(sh(face, -1), n(i, 3) * (w - 1), d + n(i, 4) * (rise - 1), 1, 1);
      for (let x = 0; x < w; x += 3) if (n(x, 6) < 0.5) R('#4a7a3a', x, d + rise - 3 - (n(x, 7) * 2 | 0), 2, 2);
      R('#c8b8a0', 0, d, w, 2);
      for (let x = 0; x < w; x += 4) { R('#b06048', x, 1, 3, d - 2); R('#c87a5a', x, 1, 3, 1); R('#6a3428', x + 3, 1, 1, d - 2); }
    } else if (kind === 'glass') {
      // a glass hall: tall panes that catch the sky, with a few lit offices
      for (let x = 2; x < w - 2; x += 6) for (let y = d + 3; y < d + rise - 3; y += 8) {
        const t = (y - d) / rise, lit = n(x, y) < 0.18;
        R(lit ? '#ffd78a' : sh('#7ec8e0', 0.6 - t * 2), x, y, 5, 7);
        if (!lit) A('#ffffff', 0.2, x, y, 1, 7);
      }
      for (let i = -rise; i < w; i += 30) for (let k = 0; k < rise - 4; k++) if (i + k > 0 && i + k < w - 3) A('#ffffff', 0.12, i + k, d + rise - 3 - k, 4, 1);
      R('#c8d0d8', 0, d, w, 2); R('#3a4450', 0, d + rise - 3, w, 3);
    } else if (kind === 'brick') {
      for (let y = d + 4; y < d + rise; y += 4) { R(sh(face, -0.9), 0, y, w, 1); for (let x = (y % 8 ? 3 : 7); x < w; x += 9) R(sh(face, -0.9), x, y - 3, 1, 3); }
      for (let x = 5; x + 8 <= w - 3; x += 16) { R(sh(face, -1.4), x - 1, d + 5, 8, 12); R(n(x, 7) < 0.45 ? '#ffe0a0' : '#2e3844', x, d + 6, 6, 10); R('#c8c0ac', x + 3, d + 6, 1, 10); R(sh(face, 1), x - 2, d + 17, 10, 1); }
      for (let x = 0; x < w; x += 4) R(x % 8 ? '#e84a4a' : '#ffd44a', x, d + 2, 1, 1);   // holiday lights along the cornice
    } else if (kind === 'barrier') {
      // police barriers: white rails with red and white bands
      for (let x = 0; x < w; x += 4) R(((x / 4) | 0) % 2 ? '#c83a34' : '#f4f0e8', x, d + 2, 4, 3);
      for (let x = 2; x < w; x += 16) { R('#5a5a62', x, d, 2, rise); R('#5a5a62', x + 12, d, 2, rise); }
    } else if (kind === 'kerb') {
      R('#e8e4d8', 0, d, w, 1);
    }
  });
  return key;
}

// ---------------------------------------------------------------- moving things

function smallArt(S) {
  const t = (k, w, h, f, n) => tex(S, k, w, h, f, n);
  t('c25_puff', 22, 15, ({ E }) => { E('#6a6870', 11, 8, 10, 6, 0.8); E('#9a989e', 8, 6, 6, 4, 0.8); E('#c8c4c0', 7, 5, 3, 2, 0.7); }, true);
  t('c25_glow', 64, 64, ({ E }) => { for (let r = 30; r > 2; r -= 4) E('#a8f0ff', 32, 32, r, r, 0.09); E('#f4feff', 32, 32, 2.5, 2.5); }, true);
  // a row of plain flags on a pole, each a different simple stripe pattern
  t('c25_flag', 18, 40, ({ R }) => { R('#4a4a52', 1, 2, 2, 38); R('#a8a8b0', 1, 2, 1, 38); for (let x = 3; x < 17; x++) { const y = 4 + Math.round(Math.sin(x / 2.5) * 1.5); R('#6aa8e0', x, y, 1, 11); R('#ffffff', x, y + 4, 1, 3); } });
  t('c25_flag2', 18, 40, ({ R }) => { R('#4a4a52', 1, 2, 2, 38); R('#a8a8b0', 1, 2, 1, 38); for (let x = 3; x < 17; x++) { const y = 4 + Math.round(Math.sin(x / 2.5) * 1.5); R(x < 8 ? '#2a8a4a' : x < 13 ? '#f4f0e8' : '#d8432e', x, y, 1, 11); } });
  t('c25_flag3', 18, 40, ({ R }) => { R('#4a4a52', 1, 2, 2, 38); R('#a8a8b0', 1, 2, 1, 38); for (let x = 3; x < 17; x++) { const y = 4 + Math.round(Math.sin(x / 2.5) * 1.5); R('#d8a02e', x, y, 1, 4); R('#c8262c', x, y + 4, 1, 4); R('#2a3a8a', x, y + 8, 1, 3); } });
  t('c25_washing', 48, 22, ({ R, L }) => { L('#3a2c22', 0, 2, 47, 2); [['#e8a02e', 3], ['#d84a7a', 14], ['#f4f0e0', 26], ['#3a8ab0', 37]].forEach(([c, x], i) => { R(c, x, 3, 9, 14 + (i % 2) * 3); R(sh(c, 0.8), x, 3, 2, 14); R(sh(c, -0.8), x + 7, 3, 2, 14); if (i === 2) R('#c8a44a', x, 14, 9, 2); }); });
  t('c25_leaf', 4, 3, ({ R }) => { R('#6a8a3a', 0, 1, 3, 1); R('#8aa84a', 1, 0, 2, 2); }, true);
}

// colour wash and sky per area: [tint, alpha]
const SKY = { kerala: [0xff9a5a, 0.08], halls: [0xa8c8e8, 0.06], port: [0x5a6a8a, 0.08], seattle: [0x3a4a6a, 0.08], rising: [0xb0905a, 0.12], sky: [0x6a9aa8, 0.06] };

export function build(S, id, c) {
  smallArt(S);
  const rows = S.world.areas[id].map;
  const keep = [];                       // screen things and tweens, removed on the next area
  const tween = cfg => { const t = S.tweens.add(cfg); keep.push({ destroy: () => t.remove() }); return t; };
  const flat = (img, z) => { img.zy = z; S.layer.add(img); return img; };
  flat(S.add.image(0, 0, paintGround(S, id, c)).setOrigin(0), -5e8);

  (c.walls || []).forEach(([kind, x, y, ww, hh]) => {
    const img = S.add.image(x * T, (y + hh) * T, wallTexture(S, kind, ww, hh, (x + y) % 3)).setOrigin(0, 1);
    if (kind === 'kerb') img.zy = (y + hh) * T - 12;
    S.layer.add(img);
  });

  // glints that drift on water
  const water = [];
  rows.forEach((r, y) => [...r].forEach((ch, x) => { if (ch === '~') water.push([x, y]); }));
  for (let i = 0; i < Math.min(34, water.length >> 2); i++) {
    const [x, y] = water[(hash(i, 2) * water.length) | 0];
    const g = flat(S.add.rectangle(x * T + 4, y * T + 4 + (i % 3) * 4, 5, 1, 0xc8e8e8, 0.7), -4e8);
    tween({ targets: g, x: g.x + 8, alpha: 0, duration: 1300 + (i % 5) * 230, yoyo: true, repeat: -1 });
  }

  let flagN = 0;
  for (const [kind, x, y, extra] of c.moving || []) {
    const px = x * T + 8, py = y * T + 16;
    if (kind === 'smoke') for (let i = 0; i < 3; i++) {
      const p = S.add.image(px, py, 'c25_puff').setAlpha(0);
      p.zy = 1e6; S.layer.add(p);
      tween({ targets: p, x: px + 26, y: py - 46, alpha: { from: 0.75, to: 0 }, scale: { from: 0.5, to: 1.7 }, duration: 3200, delay: i * 1050, repeat: -1 });
    } else if (kind === 'flag' || kind === 'washing') {
      const key = kind === 'flag' ? ['c25_flag', 'c25_flag2', 'c25_flag3'][flagN++ % 3] : 'c25_washing';
      const f = S.add.image(px, py, key).setOrigin(kind === 'flag' ? 0.1 : 0.5, 1);
      S.layer.add(f);
      tween({ targets: f, scaleX: 0.86, duration: 700 + x * 13, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    } else if (kind === 'crowd') {   // passers-by walking up and down a street
      const img = S.add.image(px, py - 2, extra[0]).setOrigin(0.5, 1);
      S.layer.add(img);
      let step = 0;
      const walk = tween({ targets: img, x: extra[1] * T + 8, duration: Math.abs(extra[1] - x) * 520, yoyo: true, repeat: -1,
        onYoyo: () => img.setFlipX(true), onRepeat: () => img.setFlipX(false), onUpdate: () => { const s = (walk.elapsed / 180 | 0) % 2; if (s !== step) { step = s; img.setTexture(extra[0] + (s ? '_w' : '')); } } });
    } else if (kind === 'boat') {
      const b = S.add.image(px, py, 'c25_boat').setOrigin(0.5, 1);
      S.layer.add(b);
      tween({ targets: b, x: px + 46 * (extra || 1), duration: 11000, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    }
  }

  light(S, id, c, keep, tween);

  // a light wash and a band of low sky
  const [tint, a] = SKY[id];
  keep.push(S.add.rectangle(0, 16, W, H - 31, tint, a).setOrigin(0).setDepth(62));
  for (let i = 0; i < 6; i++) keep.push(S.add.rectangle(0, 16 + i * 6, W, 6, tint, 0.3 - i * 0.045).setOrigin(0).setDepth(63));
  if (S.gate) S.gate.img.setTexture('c25_glow').setScale(1);
  return keep;
}

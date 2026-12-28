// Chapter 26's own ground, walls, moving things and weather.
//
// The shared tile art never shows: each area's whole ground is painted here
// into one texture and laid over the baked map. Walls are rectangles from the
// data (c26.walls), each a picture with a top and a front face, depth sorted so
// people walk behind them. Shadows fall to the lower right. The West keeps its
// colour and the East is drained toward grey (see art.js).
import { tex, sh, hash, fade } from './art.js';
import { TILE } from '../../core/tiles.js';
import { W, H } from '../../config.js';

const T = TILE;

// Each area's ground: map char -> [colour, pattern].
const GROUND = {
  ruins: { '.': ['#7a7064', 'rubble'], ',': ['#857c70', 'cobble'], ':': ['#8e8474', 'gravel'], _: ['#7a7064', 'rubble'], v: ['#6a5442', 'plank'], '~': ['#3c4850', 'water'], r: ['#5a5048', 'rail'] },
  berlin: { '.': ['#6a6e52', 'lawn'], ',': ['#9a978e', 'slab'], ':': ['#4e5054', 'asphalt'], _: ['#7e766c', 'cobble'] },
  boom: { '.': ['#b8ae9c', 'flag'], ',': ['#6e8a4e', 'lawn'], ':': ['#c4b49a', 'checker'], _: ['#56565a', 'asphalt'] },
  protest: { '.': ['#86786c', 'cobble'], ',': ['#a49a8c', 'flag'], ':': ['#64804a', 'lawn'], _: ['#4c4c52', 'asphalt'] },
  wall: { '.': ['#8a8a88', 'slab'], ',': ['#a89e90', 'flag'], ':': ['#5a5a5e', 'asphalt'], _: ['#a8a090', 'raked'] },
  moscow: { '.': ['#d8dee6', 'snow'], ',': ['#7a6a66', 'cobble'], ':': ['#e4e8ee', 'snow'], _: ['#5e6068', 'asphalt'] },
};

function paintTile(R, A, ch, look, tx, ty, rows, snowy) {
  const [col, pat] = look[ch] || look['.'];
  const x = tx * T, y = ty * T, n = (i, s = 0) => hash(tx * 31 + i, ty * 17 + s, 3);
  // wear: broad soft patches of lighter and darker ground
  const big = 0;
  R(col, x, y, T, T);
  for (let i = 0; i < 26; i++) R(sh(col, i % 2 ? -0.55 : 0.45), x + (n(i) * T | 0), y + (n(i, 5) * T | 0), 1 + (i % 3 === 0), 1);
  const dark = sh(col, -0.9), lite = sh(col, 0.6);
  if (pat === 'cobble') {
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
      const cx = x + i * 4 + (j % 2) * 2, cy = y + j * 4;
      R(sh(col, n(i + j * 4, 1) - 0.4), cx, cy, 3, 3); R(lite, cx, cy, 2, 1); R(dark, cx, cy + 3, 4, 1);
    }
  } else if (pat === 'flag') {
    R(dark, x, y + 7, T, 1); R(dark, x, y + 15, T, 1); R(dark, x + (ty % 2 ? 4 : 11), y, 1, 7); R(dark, x + (ty % 2 ? 12 : 3), y + 8, 1, 7);
    R(lite, x, y, T, 1); R(lite, x, y + 8, T, 1);
  } else if (pat === 'slab') {
    R(dark, x, y + 15, T, 1); R(dark, x + 15, y, 1, T); R(lite, x, y, 15, 1); R(lite, x, y, 1, 15);
    if (n(3, 2) < 0.12) { R(dark, x + 4, y + 5, 5, 1); R(dark, x + 8, y + 6, 4, 1); R(dark, x + 11, y + 7, 1, 3); }   // a crack
  } else if (pat === 'asphalt') {
    for (let i = 0; i < 34; i++) R(sh(col, i % 2 ? -0.5 : 0.5), x + (n(i, 11) * T | 0), y + (n(i, 12) * T | 0), 1, 1);
    // a dashed white line down the middle of a run of road
    const up = rows[ty - 1] && rows[ty - 1][tx], down = rows[ty + 1] && rows[ty + 1][tx];
    if (look[up] === look[rows[ty][tx]] && look[down] !== look[rows[ty][tx]] && tx % 3 !== 0) A('#e8e4d8', 0.7, x + 2, y, 11, 1);
    if (n(4, 3) < 0.08) A('#1a1a20', 0.3, x + 3, y + 5, 9, 4);   // an oil spot
  } else if (pat === 'rubble') {
    for (let i = 0; i < 4; i++) {
      const bx = x + (n(i, 4) * 13 | 0), by = y + (n(i, 6) * 13 | 0), c = n(i, 7) < 0.45 ? '#8a4a3a' : sh(col, n(i, 8) - 0.5);
      R(sh(c, -0.9), bx, by + 2, 4, 1); R(c, bx, by, 3, 2); R(sh(c, 0.8), bx, by, 2, 1);
    }
    if (n(2, 9) < 0.06) { A('#1a1414', 0.22, x + 4, y + 3, 8, 10); A('#1a1414', 0.22, x + 2, y + 5, 12, 6); A('#1a1414', 0.2, x + 5, y + 6, 6, 4); }   // a scorch mark
  } else if (pat === 'gravel') {
    for (let i = 0; i < 30; i++) R(sh(col, i % 2 ? -0.8 : 0.8), x + (n(i, 11) * T | 0), y + (n(i, 12) * T | 0), 1, 1);
  } else if (pat === 'raked') {
    for (let j = 1; j < T; j += 3) R(dark, x, y + j, T, 1);
    for (let i = 0; i < 8; i++) R(lite, x + (n(i, 13) * T | 0), y + (n(i, 14) * T | 0), 1, 1);
  } else if (pat === 'snow') {
    for (let i = 0; i < 10; i++) R(sh(col, -0.3 - n(i, 15) * 0.5), x + (n(i, 11) * T | 0), y + (n(i, 12) * T | 0), 2, 1);
    for (let i = 0; i < 5; i++) R('#ffffff', x + (n(i, 16) * T | 0), y + (n(i, 17) * T | 0), 1, 1);
    if (n(5, 2) < 0.1) { R(sh(col, -0.6), x + 4, y + 6, 2, 1); R(sh(col, -0.6), x + 7, y + 9, 2, 1); R(sh(col, -0.6), x + 10, y + 12, 2, 1); }   // footprints
  } else if (pat === 'lawn') {
    for (let i = 0; i < 22; i++) { const bx = x + (n(i, 13) * 15 | 0), by = y + (n(i, 14) * 13 | 0); R(i % 3 ? dark : lite, bx, by, 1, 3); }
    if (n(6, 1) < 0.07) { R('#f4e8a8', x + 6, y + 6, 2, 2); R('#e8a8b8', x + 10, y + 10, 2, 2); }   // flowers
  } else if (pat === 'checker') {
    for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { const c = (i + j) % 2 ? sh(col, -0.6) : sh(col, 0.4); R(c, x + i * 8, y + j * 8, 8, 8); R(lite, x + i * 8, y + j * 8, 8, 1); }
  } else if (pat === 'plank') {
    for (let j = 0; j < T; j += 4) { R(sh(col, (n(j, 2) - 0.5) * 1.2), x, y + j, T, 3); R(lite, x + 1, y + j, 12, 1); R(dark, x, y + j + 3, T, 1); R('#22181a', x + 2, y + j + 1, 1, 1); R('#22181a', x + 13, y + j + 1, 1, 1); }
  } else if (pat === 'rail') {
    for (let i = 1; i < T; i += 5) { R('#3a2a20', x + i, y + 1, 3, 14); R('#6a503a', x + i, y + 1, 1, 14); }
    for (const j of [3, 11]) { R('#b8bcc4', x, y + j, T, 1); R('#50545e', x, y + j + 1, T, 2); }
  } else if (pat === 'water') {
    R(sh(col, -0.3 + big * 0.3), x, y, T, T);
    for (let i = 0; i < 4; i++) A(i % 2 ? '#b8ccd8' : '#1a2430', 0.45, x + (n(i, 15) * 9 | 0), y + 2 + i * 4, 6, 1);
    const up = rows[ty - 1] && rows[ty - 1][tx];
    if (up && up !== '~' && up !== 'v') { R('#2a2622', x, y, T, 3); R('#8a8478', x, y, T, 1); A('#101820', 0.4, x, y + 3, T, 4); }   // the bank drops to the water
  }
  // a dusting of snow on Moscow's paved ground
  if (snowy && pat !== 'snow') for (let i = 0; i < 9; i++) A('#f4f8fc', 0.75, x + (n(i, 18) * 14 | 0), y + (n(i, 19) * 15 | 0), 2 + (i % 2), 1);
}

// How the light falls in each place: [shadow slant right, slant down, shadow
// strength, longest shadow]. Dusk throws long shadows, night and cloud short ones.
const SUN = { ruins: [0.8, 0.14, 0.42, 70], berlin: [0.35, 0.12, 0.3, 30], boom: [0.5, 0.16, 0.36, 46], protest: [0.75, 0.12, 0.4, 64], wall: [0.3, 0.2, 0.3, 26], moscow: [0.55, 0.14, 0.3, 44] };
// Ground height: kerbs, raised lawns and banks show a lit lip, a front face and a shadow.
const LEVEL = {
  ruins: { '.': 1, ',': 0, ':': 1, _: 1, r: 1, v: 1, '~': 0 },
  berlin: { '.': 1, ',': 0, ':': 0, _: 1 },
  boom: { '.': 1, ',': 2, ':': 1, _: 0 },
  protest: { '.': 1, ',': 1, ':': 2, _: 0 },
  wall: { '.': 1, ',': 1, ':': 0, _: 0 },
  moscow: { '.': 1, ',': 1, ':': 2, _: 0 },
};

function paintGround(S, id, c) {
  const key = 'c26_ground_' + id;
  if (S.textures.exists(key)) return key;
  const rows = S.world.areas[id].map, look = GROUND[id], lv = LEVEL[id];
  const w = rows[0].length * T, h = rows.length * T;
  // what each tile stands on: things stand on whatever ground lies to their left, else below them
  const eff = rows.map((row, ty) => [...row].map((ch, tx) => {
    for (let k = tx - 1; !look[ch] && k >= 0; k--) ch = row[k];
    if (!look[ch]) for (let k = ty + 1; !look[ch] && k < rows.length; k++) ch = rows[k][tx];
    return look[ch] ? ch : '.';
  }));
  tex(S, key, w, h, ({ R, A, E }) => {
    eff.forEach((row, ty) => row.forEach((ch, tx) => paintTile(R, A, ch, look, tx, ty, rows, id === 'moscow')));
    // wear: soft blotches of lighter and darker ground, smooth so no squares show
    const cell = 56, nz = (gx, gy) => hash(gx, gy, 9) - 0.5, ease = t => t * t * (3 - 2 * t);
    for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) {
      const gx = x / cell, gy = y / cell, ix = Math.floor(gx), iy = Math.floor(gy), fx = ease(gx - ix), fy = ease(gy - iy);
      const v = (nz(ix, iy) * (1 - fx) + nz(ix + 1, iy) * fx) * (1 - fy) + (nz(ix, iy + 1) * (1 - fx) + nz(ix + 1, iy + 1) * fx) * fy;
      if (Math.abs(v) > 0.06) A(v > 0 ? '#fff4e0' : '#140e18', Math.min(0.22, (Math.abs(v) - 0.06) * 0.7), x, y, 2, 2);
    }

    // raised ground: a lit lip on top, a front face where it drops, a shadow to the right
    const L = (tx, ty) => (eff[ty] && eff[ty][tx] !== undefined ? lv[eff[ty][tx]] ?? 0 : 99);
    eff.forEach((row, ty) => row.forEach((ch, tx) => {
      const me = L(tx, ty), x = tx * T, y = ty * T, col = look[ch][0];
      if (me === 0 && ch === '~') return;
      if (L(tx, ty - 1) < me) R(sh(col, 1.1), x, y, T, 1);
      if (L(tx, ty + 1) < me) {
        const drop = 3 * (me - L(tx, ty + 1));
        R(sh(col, 0.9), x, y + T - 1, T, 1);
        R(sh(col, -1.1), x, y + T, T, drop); R(sh(col, -0.5), x, y + T, 1, drop);
        A('#0c0a14', 0.28, x, y + T + drop, T, 2); A('#0c0a14', 0.14, x, y + T + drop + 2, T, 2);
      }
      if (L(tx + 1, ty) < me) { A('#0c0a14', 0.26, x + T, y + 2, 3, T); A('#0c0a14', 0.12, x + T + 3, y + 3, 2, T); R(sh(col, -0.6), x + T - 1, y, 1, T); }
      if (L(tx - 1, ty) < me) R(sh(col, 0.7), x, y, 1, T);
    }));

    // Shadows: every wall and building is laid on the ground as a slanted
    // silhouette, away from the light. One mask, so overlaps don't double up.
    const [kx, ky, a, longest] = SUN[id];
    const mask = new Uint8Array(w * h);
    const mark = (X, Y, v) => { X |= 0; Y |= 0; if (X >= 0 && Y >= 0 && X < w && Y < h && mask[Y * w + X] < v) mask[Y * w + X] = v; };
    for (const [kind, x, y, ww, hh] of c.walls || []) {
      const rise = WALLS[kind][0];
      for (let k = 0; k <= rise; k += 2) for (let j = 0; j < hh * T; j++) for (let i = 0; i < ww * T; i++) mark(x * T + i + k * kx * 1.2, y * T + j + k * ky + 2, 2);
    }
    for (const [k, x, y, o] of c.decor || []) {
      if (o && o.flat) continue;
      const img = S.textures.get(k).getSourceImage(), iw = img.width, ih = img.height;
      const d = img.getContext('2d').getImageData(0, 0, iw, ih).data;
      const left = x * T + 8 + ((o && o.dx) || 0) - iw / 2, base = y * T + 16;
      for (let sy = 0; sy < ih; sy++) {
        const up = Math.min(longest, ih - 1 - sy);
        for (let sx = 0; sx < iw; sx++) if (d[(sy * iw + sx) * 4 + 3] > 200) { mark(left + sx + up * kx, base - 2 + up * ky - (ih - 1 - sy - up) * 0.15, 2); }
      }
    }
    // a soft edge one pixel round each shadow
    for (let Y = 1; Y < h - 1; Y++) for (let X = 1; X < w - 1; X++) if (!mask[Y * w + X] && (mask[Y * w + X - 1] === 2 || mask[Y * w + X + 1] === 2 || mask[(Y - 1) * w + X] === 2 || mask[(Y + 1) * w + X] === 2)) mask[Y * w + X] = 1;
    for (let i = 0; i < mask.length; i++) if (mask[i]) A('#0c0a14', mask[i] === 2 ? a : a * 0.45, i % w, (i / w) | 0, 1, 1);
    // contact shadow where things meet the ground
    for (const [k, x, y, o] of c.decor || []) {
      if (o && o.flat) continue;
      const img = S.textures.get(k).getSourceImage();
      E('#0c0a14', x * T + 8 + 3, y * T + 15, img.width * 0.42, 3, 0.35);
    }
  }, true);
  return key;
}

// ---------------------------------------------------------------- walls

// kind: [height of the front face, face colour, top colour]
const WALLS = {
  ruin: [18, '#7a5a4a', '#6a625c'], rail: [7, '#6e685e', '#948c7e'], crate: [10, '#6a5238', '#8a6c48'], brick: [22, '#7a4a3c', '#4e464c'],
  fence: [14, '', ''], hedge: [11, '#3e5a38', '#56724a'], stucco: [20, '#c8b49a', '#8a6a5a'], barricade: [9, '#8a6a44', '#a8885a'],
  berlinwall: [24, '#9a9892', '#b8b6ae'], block: [22, '#8e8e8a', '#6a6a6c'], kremlin: [24, '#a8463a', '#7a3a34'],
};

function wallTexture(S, kind, ww, hh, seed) {
  const [rise, face, top] = WALLS[kind];
  const key = `c26_w_${kind}_${ww}x${hh}_${seed}`;
  if (S.textures.exists(key)) return key;
  const w = ww * T, d = hh * T;
  const n = (i, j = 0) => hash(i + seed * 13, j, 4);
  tex(S, key, w, d + rise, ({ R, A, E, L, c }) => {
    if (kind === 'fence') {
      // chain link on concrete posts, with barbed wire along the top
      for (let y = rise - 4; y < d + rise; y += T) for (let x = 0; x < w; x += T) {
        E('#0c0a14', x + 10, y + 13, 7, 2, 0.3);
        R('#7a7a7c', x + 7, y - 6, 2, 20); R('#b0b0b0', x + 7, y - 6, 1, 20);
        for (let i = 0; i < 16; i += 3) { L('#9aa0a8', x + i, y - 3, x + i + 4, y + 11); L('#6a7078', x + i + 4, y - 3, x + i, y + 11); }
        L('#c8ccd4', x, y - 5, x + 15, y - 5);
        for (const bx of [3, 11]) { R('#e8ecf4', x + bx, y - 7, 1, 3); R('#e8ecf4', x + bx - 1, y - 6, 3, 1); }
      }
      return;
    }
    if (kind === 'barricade') {
      // wooden police barriers on trestles
      for (let y = rise - 2; y < d + rise; y += T) for (let x = 0; x < w; x += T) {
        E('#0c0a14', x + 9, y + 12, 8, 2, 0.3);
        L('#4a3424', x + 2, y + 12, x + 5, y + 2, 2); L('#4a3424', x + 13, y + 12, x + 10, y + 2, 2);
        R('#d8c8a0', x, y + 1, T, 4); for (let i = 0; i < T; i += 6) R('#b8312a', x + i, y + 1, 3, 4); R('#ffffff', x, y + 1, T, 1); R('#3a2a1a', x, y + 5, T, 1);
      }
      return;
    }
    // the top face
    R(top, 0, 0, w, d); R(sh(top, 0.9), 0, 0, w, 1); R(sh(top, 0.6), 0, 0, 1, d); R(sh(top, -0.9), w - 2, 0, 2, d);
    for (let i = 0; i < w * d / 14; i++) R(sh(top, n(i) - 0.5), n(i, 1) * (w - 2), n(i, 2) * (d - 2), 2, 1);
    // the front face, darker to the right and at the foot
    R(face, 0, d, w, rise); A('#0c0a14', 0.35, 0, d, w, 2); A('#0c0a14', 0.3, 0, d + rise - 3, w, 3);
    A('#0c0a14', 0.22, w - Math.min(10, w >> 2), d, Math.min(10, w >> 2), rise); R(sh(face, 0.7), 0, d, 1, rise);
    for (let i = 0; i < w * rise / 12; i++) R(sh(face, n(i, 3) - 0.5), n(i, 4) * (w - 2), d + n(i, 5) * (rise - 2), 2, 1);
    const windows = (step, wh, lit, glass = '#2e3844') => {
      for (let x = 5; x + 8 <= w - 3; x += step) {
        R(sh(face, -1.4), x - 1, d + 4, 8, wh + 2); R(n(x, 7) < lit ? '#ffe6a8' : glass, x, d + 5, 6, wh); R('#c8c0ac', x + 3, d + 5, 1, wh); R(sh(face, 1), x - 2, d + wh + 6, 10, 1);
      }
    };
    const courses2 = (x0, y0, ww2, hh2) => { for (let y = y0 + 3; y < y0 + hh2; y += 3) R(sh(face, -0.6), x0, y, ww2, 1); };
    const courses = col => { for (let y = d + 4; y < d + rise; y += 4) { R(sh(col, -0.9), 0, y, w, 1); for (let x = (y % 8 ? 3 : 7); x < w; x += 9) R(sh(col, -0.9), x, y - 3, 1, 3); } };
    if (kind === 'ruin') {
      // bombed brick: broken courses, burnt window holes, a ragged top
      courses(face);
      for (let x = 4; x + 7 < w; x += 15) if (n(x, 8) < 0.6) { R('#1a1414', x, d + 4, 7, 9); A('#ff9a4a', 0.12, x + 1, d + 5, 5, 3); }
      // roofless inside: the wall's thickness as a lit rim, the far wall's inner face, a dark floor of fallen brick
      const rim = 4, fl = '#3a302c';
      R(fl, rim, rim, w - rim * 2, d - rim);
      R(sh(face, 0.2), rim, rim, w - rim * 2, Math.min(9, d - rim - 2)); courses2(rim, rim, w - rim * 2, Math.min(9, d - rim - 2));
      A('#0c0a14', 0.5, rim, rim, 5, d - rim); A('#0c0a14', 0.3, rim, rim + 9, w - rim * 2, 4);
      for (let i = 0; i < w * d / 22; i++) { const bx = rim + n(i, 6) * (w - rim * 2 - 3), by = rim + 9 + n(i, 7) * Math.max(1, d - rim - 12); R(n(i, 8) < 0.5 ? '#7a4034' : '#5a4e48', bx, by, 3, 2); R('#2a2220', bx, by + 2, 3, 1); }
      R(sh(top, 0.9), 0, 0, w, 2); R(sh(top, 0.6), 0, 0, 2, d); R(sh(top, 0.2), w - rim, 0, rim, d); R(sh(top, 0.5), 0, 0, w, 1);
      if (n(1, 9) < 0.5) { R('#3a2a1e', w * 0.4, rim + 4, 2, d - rim - 4); R('#3a2a1e', w * 0.3, rim + 6, w * 0.4, 2); }   // a fallen beam
      A('#1a1414', 0.25, 0, d, w, 5);
    } else if (kind === 'brick' || kind === 'rail') {
      courses(face);
      if (kind === 'brick') windows(16, 10, 0.45);
    } else if (kind === 'stucco') {
      // a pastel 1950s terrace: tiled coping, shop windows and awnings
      R(sh(top, -1), 3, 3, w - 6, 1); R(sh(top, -1), 3, 3, 1, d - 6); R(sh(top, 0.8), 3, d - 3, w - 6, 1);
      const awn = ['#c8504a', '#4a8a9a', '#d8a83a', '#6a9a5a'];
      for (let x = 2; x + 12 < w; x += 16) {
        const a = awn[((x / 16) | 0 + seed) % 4];
        R('#2a3440', x + 1, d + 9, 11, rise - 10); A('#ffd98a', 0.35, x + 2, d + 10, 4, rise - 12); R(sh(face, 1), x, d + 9, 1, rise - 9);
        for (let i = 0; i < 13; i += 2) R(i % 4 ? '#f4eee0' : a, x + i, d + 5, 2, 4);
        R(sh(a, -1), x, d + 9, 13, 1);
      }
    } else if (kind === 'hedge') {
      for (let i = 0; i < w * (d + rise) / 9; i++) { const x = n(i, 8) * (w - 2), y = n(i, 9) * (d + rise - 2); R(sh(y < d ? top : face, n(i, 10) * 2 - 1), x, y, 2, 2); }
    } else if (kind === 'crate') {
      for (let x = 0; x < w; x += T) { R(sh(face, -1.2), x, d, 1, rise); L(sh(face, 0.8), x + 2, d + 1, x + 13, d + rise - 2); R(sh(top, -0.9), x + 2, 2, 12, 1); R(sh(top, -0.9), x + 2, d - 3, 12, 1); }
    } else if (kind === 'berlinwall') {
      // grey concrete slabs with a rounded pipe on top and wire above it
      for (let x = 0; x < w; x += 8) { R(sh(face, -0.8), x, d, 1, rise); R(sh(face, 0.4), x + 1, d, 1, rise); }
      for (let i = 0; i < w * rise / 20; i++) A('#4a4a48', 0.3, n(i, 11) * w, d + n(i, 12) * rise, 1, 2);   // stains
      R('#cfcdc6', 0, 0, w, 3); R('#8a8882', 0, d - 3, w, 3);
      for (let y = 2; y < d - 2; y += 6) { R('#7a7a7c', 2, y, 1, 4); R('#7a7a7c', w - 3, y, 1, 4); L('#c8ccd4', 2, y, w - 3, y + 3); }
      A('#0c0a14', 0.3, 0, d + rise - 5, w, 5);
    } else if (kind === 'block') {
      // East German prefabricated slabs: a grid of joints and small windows
      for (let x = 0; x < w; x += 12) R(sh(face, -1), x, d, 1, rise);
      R(sh(face, -1), 0, d + 11, w, 1);
      for (let x = 3; x + 6 < w; x += 12) for (const y of [d + 3, d + 14]) { R('#3a4048', x, y, 6, 6); R('#7a8a98', x, y, 2, 2); if (n(x, y) < 0.15) R('#ffe6a8', x + 1, y + 1, 4, 4); }
      R(sh(top, -1), 2, 2, w - 4, 1); R(sh(top, -1), 2, d - 3, w - 4, 1);
    } else if (kind === 'kremlin') {
      // red brick with swallowtail battlements along the top
      courses(face);
      for (let x = 0; x < w; x += 8) { R(face, x + 1, d - 5, 6, 5); c.clearRect(x + 3, d - 5, 2, 2); R(sh(face, 0.8), x + 1, d - 5, 1, 5); }
      R('#e8eef4', 0, 0, w, 2); for (let x = 0; x < w; x += 8) R('#f4f8fc', x + 1, d - 5, 2, 1);   // snow on top
      for (let x = 6; x + 6 < w; x += 32) { R('#3a1a18', x, d + 8, 4, 8); R(sh(face, 1), x - 1, d + 7, 6, 1); }
    }
  });
  return key;
}

// ---------------------------------------------------------------- moving things

const FLAGS = { berlin: ['#3a5a8a', '#e8e0cc'], boom: ['#2a6aa8', '#f4d84a'], protest: ['#e8e0cc', '#c8504a'], wall: ['#b8312a', '#e8b84a'], moscow: ['#b8312a', '#e8b84a'], ruins: ['#8a8a80', '#c8c0ac'] };

function smallArt(S, id) {
  const t = (k, w, h, f, n) => tex(S, k, w, h, f, n);
  t('c26_puff', 20, 14, ({ E }) => { E('#8a8890', 10, 8, 9, 5.5, 0.8); E('#b4b2b8', 7, 6, 5, 4, 0.8); E('#d8d4d0', 6, 5, 2.5, 2, 0.7); }, true);
  t('c26_glow', 64, 64, ({ E }) => { for (let r = 30; r > 2; r -= 4) E('#ffe6a8', 32, 32, r, r, 0.09); E('#fffbe8', 32, 32, 2.5, 2.5); }, true);
  const [f1, f2] = FLAGS[id] || FLAGS.ruins;
  t('c26_flag_' + id, 18, 40, ({ R }) => {
    R('#3a2c22', 1, 2, 2, 38); R('#8a7a6a', 1, 2, 1, 38); R('#e8b84a', 0, 0, 4, 2);
    for (let x = 3; x < 17; x++) { const y = 4 + Math.round(Math.sin(x / 2.5) * 1.5); R(f1, x, y, 1, 11); R(sh(f1, 0.6), x, y, 1, 1); if (x % 7 < 2) R(sh(f1, -0.5), x, y + 1, 1, 10); }
    // a mark on the cloth: a small star over a hammer and sickle in the East, a stripe in the West
    if (id === 'moscow' || id === 'wall') {
      R(f2, 5, 5, 1, 1);                                                    // star
      R(f2, 4, 8, 1, 2); R(f2, 5, 10, 2, 1); R(f2, 7, 9, 1, 1); R(f2, 7, 8, 1, 1);   // sickle
      R(f2, 5, 7, 3, 1); R(f2, 6, 8, 1, 2);                                  // hammer
    } else R(f2, 3, 10, 14, 2);
  });
  t('c26_washing', 48, 22, ({ R, L }) => { L('#3a2c22', 0, 2, 47, 2); [['#c4bca8', 3], ['#8a5448', 14], ['#6a7068', 26], ['#b0a48c', 37]].forEach(([c, x], i) => { R(c, x, 3, 9, 14 + (i % 2) * 3); R(sh(c, 0.8), x, 3, 2, 14); R(sh(c, -0.8), x + 7, 3, 2, 14); }); });
  t('c26_leaf', 4, 3, ({ R }) => { R('#a8603a', 0, 1, 3, 1); R('#c8883a', 1, 0, 2, 2); }, true);
  t('c26_flake', 3, 3, ({ R }) => { R('#ffffff', 1, 0, 1, 3); R('#ffffff', 0, 1, 3, 1); }, true);
  t('c26_paper', 5, 4, ({ R }) => { R('#f4eee0', 0, 0, 5, 4); R('#22202e', 1, 1, 3, 1); }, true);
}

// Colour grade per place: [top colour, top strength, bottom colour, bottom
// strength, how dark the edges get]. Laid over the map and under the lights.
const GRADE = {
  ruins: ['#2a1c3a', 0.3, '#ff9050', 0.12, 0.5, '#ff9a50', 0.18],     // dusk over the rubble, fires in the camp
  berlin: ['#3a4a66', 0.26, '#a8b4c0', 0.1, 0.34],    // grey sky over the airfield
  boom: ['#ffd890', 0.12, '#ffc890', 0.07, 0.26, '#fff0c0', 0.1],     // a warm, easy afternoon
  protest: ['#24163e', 0.42, '#ff8060', 0.12, 0.5, '#ff7a50', 0.12],   // evening, lamps and television glow
  wall: ['#060a20', 0.86, '#14223e', 0.74, 0.6],     // night at the Wall, searchlights
  moscow: ['#9ab4e0', 0.22, '#e8f0ff', 0.1, 0.34],    // pale winter light
};
// Lights placed by hand in tile units: [x, y, kind, scale]. Lamps, fires and
// guard towers light themselves.
const LIGHTS = {
  ruins: [[37, 3, 'warm', 0.5]],
  berlin: [...[2, 6, 10, 14, 18, 22, 26, 30, 34, 38, 42].flatMap(x => [[x, 3.15, 'dot', 0.7], [x, 6.55, 'dot', 0.7]])],
  boom: [],
  protest: [[30, 4.5, 'cold', 0.6], [10, 4, 'warm', 0.5], [36, 22.5, 'warm', 0.8], [24, 23.5, 'warm', 0.7], [8, 23, 'warm', 0.5]],
  wall: [[12, 15, 'warm', 0.6], [5, 4.5, 'warm', 0.9], [22, 4, 'cold', 0.4], [36, 14, 'cold', 0.5]],
  moscow: [[34, 5, 'warm', 0.7], [26, 11.5, 'warm', 0.4]],
};
// Things overhead, in front of the player: [texture, x px, y px].
const FORE = {
  ruins: [['c26_fg_girder', 70, 70], ['c26_fg_girder', 620, 64]],
  berlin: [['c26_fg_wires', 340, 270], ['c26_fg_wires', 140, 280]],
  boom: [['c26_fg_bunting', 340, 150], ['c26_fg_bunting', 200, 340]],
  protest: [['c26_fg_banner', 330, 176], ['c26_fg_bunting', 160, 70]],
  wall: [['c26_fg_wires', 520, 160], ['c26_fg_wires', 150, 300]],
  moscow: [['c26_fg_branch', 75, 300], ['c26_fg_branch', 600, 120]],
};

// Dust or smoke hanging in the air: [count, alpha]. It drifts slowly across.
const HAZE = { ruins: [7, 0.32], berlin: [3, 0.14], wall: [3, 0.12] };
function hazeSpots(id, rows) {
  const [n, a] = HAZE[id] || [0, 0], w = rows[0].length * T, h = rows.length * T;
  return Array.from({ length: n }, (_, i) => [hash(i, 3, 8) * w, 40 + hash(i, 4, 8) * (h - 80), a * (0.6 + 0.4 * hash(i, 5, 8))]);
}

function paintGrade(S, id) {
  const key = 'c26_grade_' + id;
  if (S.textures.exists(key)) return key;
  const [top, ta, bot, ba, vig, side, sa] = GRADE[id];
  tex(S, key, W, H, ({ A }) => {
    // low sun from the left, the side the shadows fall away from
    if (side) for (let x = 0; x < W; x += 3) A(side, sa * Math.pow(1 - x / W, 1.6), x, 0, 3, H);
    for (let y = 0; y < H; y += 3) { const t = y / H; A(top, ta * (1 - t), 0, y, W, 3); A(bot, ba * t, 0, y, W, 3); }
    for (let y = 0; y < H; y += 3) for (let x = 0; x < W; x += 3) {
      const dx = (x - W / 2) / (W / 2), dy = (y - H / 2) / (H / 2), d = dx * dx * 0.8 + dy * dy;
      if (d > 0.45) A('#06040c', Math.min(0.85, (d - 0.45) * vig), x, y, 3, 3);
    }
  }, true);
  return key;
}

const DAY = new Set(['boom', 'berlin', 'moscow']);
// every light in an area: [x px, y px, texture, scale, flicker]
function lightsFor(id, c) {
  const out = (LIGHTS[id] || []).map(([x, y, k, s]) => [x * T + 8, y * T + 8, 'c26_light_' + k, s, false]);
  for (const [k, x, y] of c.decor || []) {
    const px = x * T + 8, py = y * T + 16;
    // street lamps only matter after dark; by day they stay unlit
    if (k === 'c26_lamp' && !DAY.has(id)) { out.push([px, py - 37, 'c26_light_warm', 0.9, false]); out.push([px + 2, py - 2, 'c26_pool', 1, false]); }
    if (k === 'c26_fire') out.push([px, py - 18, 'c26_light_fire', 0.9, true]);
    if (k === 'c26_lantern') { out.push([px, py - 26, 'c26_light_warm', 0.5, true]); out.push([px + 2, py - 2, 'c26_pool', 0.6, false]); }
  }
  return out;
}

export function build(S, id, c) {
  smallArt(S, id);
  const rows = S.world.areas[id].map;
  const keep = [];                       // screen things and tweens, removed on the next area
  const tween = cfg => { const t = S.tweens.add(cfg); keep.push({ destroy: () => t.remove() }); return t; };
  const flat = (img, z) => { img.zy = z; S.layer.add(img); return img; };
  flat(S.add.image(0, 0, paintGround(S, id, c)).setOrigin(0), -5e8);

  (c.walls || []).forEach(([kind, x, y, ww, hh]) => {
    S.layer.add(S.add.image(x * T, (y + hh) * T, wallTexture(S, kind, ww, hh, (x + y) % 3)).setOrigin(0, 1));
  });

  // glints that drift on water
  const water = [];
  rows.forEach((r, y) => [...r].forEach((ch, x) => { if (ch === '~') water.push([x, y]); }));
  for (let i = 0; i < Math.min(34, water.length >> 2); i++) {
    const [x, y] = water[(hash(i, 2) * water.length) | 0];
    const g = flat(S.add.rectangle(x * T + 4, y * T + 4 + (i % 3) * 4, 5, 1, 0xc8dce8, 0.7), -4e8);
    tween({ targets: g, x: g.x + 8, alpha: 0, duration: 1300 + (i % 5) * 230, yoyo: true, repeat: -1 });
  }

  for (const [kind, x, y, extra] of c.moving || []) {
    const px = x * T + 8, py = y * T + 16;
    if (kind === 'smoke') for (let i = 0; i < 3; i++) {
      const p = S.add.image(px, py, 'c26_puff').setAlpha(0);
      p.zy = 1e6; S.layer.add(p);
      tween({ targets: p, x: px + 26, y: py - 46, alpha: { from: 0.75, to: 0 }, scale: { from: 0.5, to: 1.6 }, duration: 3000, delay: i * 1000 + (extra || 0), repeat: -1 });
    } else if (kind === 'flag' || kind === 'washing') {
      const f = S.add.image(px, py, kind === 'flag' ? 'c26_flag_' + id : 'c26_washing').setOrigin(kind === 'flag' ? 0.1 : 0.5, 1);
      S.layer.add(f);
      tween({ targets: f, scaleX: 0.86, duration: 700 + x * 13, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    } else if (kind === 'crowd') {   // passers-by walking up and down a street
      const img = S.add.image(px, py - 2, extra[0]).setOrigin(0.5, 1);
      S.layer.add(img);
      let step = 0;
      const walk = tween({ targets: img, x: extra[1] * T + 8, duration: Math.abs(extra[1] - x) * 520, yoyo: true, repeat: -1,
        onYoyo: () => img.setFlipX(true), onRepeat: () => img.setFlipX(false), onUpdate: () => { const s = (walk.elapsed / 180 | 0) % 2; if (s !== step) { step = s; img.setTexture(extra[0] + (s ? '_w' : '')); } } });
    } else if (kind === 'leaves') for (let i = 0; i < 8; i++) {
      // leaflets blowing across the square
      const l = S.add.image(px + hash(i, 1) * 200 - 100, py - 40, i % 2 ? 'c26_leaf' : 'c26_paper'); l.zy = 1e6; S.layer.add(l);
      tween({ targets: l, x: l.x + 50, y: py + 40 + hash(i, 2) * 40, angle: 360, alpha: { from: 1, to: 0.2 }, duration: 4200, delay: i * 520, repeat: -1 });
    } else if (kind === 'fountain') for (let i = 0; i < 9; i++) {
      const d = S.add.rectangle(px, py - 14, 1, 2, 0xe0ecf4); d.zy = py + 2; S.layer.add(d);
      tween({ targets: d, x: px + (i - 4) * 4, duration: 700, delay: i * 80, repeat: -1 });
      tween({ targets: d, y: py - 34, duration: 350, delay: i * 80, yoyo: true, repeat: -1, ease: 'Quad.easeOut' });
    }
  }

  // snow falls over Moscow, on the screen so it costs little
  if (id === 'moscow') for (let i = 0; i < 26; i++) {
    const f = S.add.image(hash(i, 4) * W, -6, 'c26_flake').setDepth(61).setScrollFactor(0).setAlpha(0.8);
    keep.push(f);
    tween({ targets: f, y: H + 6, x: f.x + 30 - hash(i, 5) * 60, duration: 5200 + hash(i, 6) * 3000, delay: i * 260, repeat: -1 });
  }

  // dust in the air
  hazeSpots(id, rows).forEach(([x, y, a], i) => {
    const hz = S.add.image(x, y, 'c26_haze').setAlpha(a).setScale(1.4 + (i % 3) * 0.4); hz.zy = 1.9e6; S.layer.add(hz);
    tween({ targets: hz, x: x + 120, alpha: a * 0.4, duration: 14000 + i * 1700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  });
  // overhead things the player passes under
  for (const [k, x, y] of FORE[id] || []) { const f = S.add.image(x, y, k).setOrigin(0.5, 1); f.zy = 2e6; S.layer.add(f); }

  // the colour grade, then the lights on top of it so they glow
  keep.push(S.add.image(0, 0, paintGrade(S, id)).setOrigin(0).setDepth(40));
  const dimmer = id === 'protest' ? 0.55 : id === 'wall' ? 0.75 : 1;   // the evening is not black, so its lamps are gentle
  const glow = (x, y, k, s) => { const g = S.add.image(x, y, k).setScale(s).setBlendMode('ADD').setAlpha(dimmer); S.topLayer.add(g); keep.push(g); return g; };
  for (const [x, y, k, s, flick] of lightsFor(id, c)) {
    const g = glow(x, y, k, s);
    if (flick) tween({ targets: g, alpha: { from: dimmer, to: dimmer * 0.7 }, scale: { from: s, to: s * 0.9 }, duration: 160 + hash(x, y) * 120, yoyo: true, repeat: -1 });
  }
  // searchlights sweep from the guard towers
  for (const [k, x, y] of c.decor || []) if (k === 'c26_tower') {
    const b = glow(x * T + 8, y * T - 66, 'c26_beamlight', 1).setOrigin(0.5, 0).setAngle(-30);
    tween({ targets: b, angle: 40, duration: 4200 + x * 40, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }
  if (S.gate) S.gate.img.setTexture('c26_glow').setScale(1);
  return keep;
}
export { fade, paintGround, wallTexture, smallArt, paintGrade, lightsFor, hazeSpots, FORE, GRADE };

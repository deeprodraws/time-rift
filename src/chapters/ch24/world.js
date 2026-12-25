// Chapter 24's own ground, walls, moving things and weather.
//
// The shared tile art never shows: each area's whole ground is painted here
// into one texture and laid over the baked map. Walls are rectangles from the
// data (c24.walls), each a picture with a top and a front face, depth sorted so
// people walk behind them. Shadows fall to the lower right. London is at night
// in the blackout, so its searchlights are the brightest thing on screen.
import { ground } from './yard.js';
import { tex, sh, hash, fade } from './art.js';
import { shadeGround, glowArt, lightMap, sunMap, vignette, castShadow, lightsOf, foregroundPlan, LIGHT, PARALLAX } from './light.js';
import { TILE } from '../../core/tiles.js';
import { W, H } from '../../config.js';

const T = TILE;

// Each area's ground: map char -> [colour, pattern].
const GROUND = {
  london: { '.': ['#4a4850', 'cobble'], ',': ['#64606a', 'flag'], ':': ['#38383f', 'road'] },
  stalingrad: { '.': ['#d4dae2', 'snow'], ',': ['#5a4e46', 'churn'], r: ['#4a4440', 'rail'] },
  pacific: { '.': ['#4a6a3a', 'jungle'], ',': ['#dcb878', 'sand'], _: ['#6a5c48', 'plank'], v: ['#6a543e', 'plank'], '~': ['#24486e', 'water'] },
  yalta: { ':': ['#4e5e48', 'lawn'], _: ['#a8a49a', 'gravel'], ',': ['#b0a898', 'flag'], s: ['#b8b0a0', 'stair'] },
  delhi: { '.': ['#a8865a', 'sand'], ',': ['#a86a50', 'flag'], _: ['#b49a7a', 'checker'] },
  accra: { '.': ['#a0603e', 'sand'], ',': ['#8a5a3a', 'rut'], _: ['#a89a88', 'flag'] },
};

function paintTile(R, A, ch, look, tx, ty, rows) {
  const [col, pat] = look[ch] || look['.'];
  const x = tx * T, y = ty * T, n = (i, s = 0) => hash(tx * 31 + i, ty * 17 + s, 3);
  // wear: broad soft patches, blended between 4x4-tile cells so no hard edges show
  const gx = tx / 4, gy = ty / 4, ix = Math.floor(gx), iy = Math.floor(gy), fx = gx - ix, fy = gy - iy;
  const cell = (a, b) => hash(a, b, 9);
  const mix = (cell(ix, iy) * (1 - fx) + cell(ix + 1, iy) * fx) * (1 - fy) + (cell(ix, iy + 1) * (1 - fx) + cell(ix + 1, iy + 1) * fx) * fy;
  const big = (mix - 0.5) * (pat === 'road' || pat === 'snow' ? 0.5 : 1);
  R(sh(col, big * 0.7), x, y, T, T);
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
  } else if (pat === 'slab' || pat === 'plate') {
    R(dark, x, y + 15, T, 1); R(dark, x + 15, y, 1, T); R(lite, x, y, 15, 1); R(lite, x, y, 1, 15);
    if (pat === 'plate') for (let i = 3; i < 14; i += 5) for (let j = 3; j < 14; j += 5) { R(lite, x + i, y + j, 2, 1); R(dark, x + i, y + j + 1, 2, 1); }
  } else if (pat === 'brick') {
    for (let j = 0; j < T; j += 4) { R(dark, x, y + j + 3, T, 1); R(dark, x + ((j / 4) % 2 ? 3 : 11), y + j, 1, 3); }
    if (n(1, 8) < 0.18) { A('#14121a', 0.3, x + 2, y + 3, 11, 8); A('#14121a', 0.25, x + 4, y + 1, 7, 12); }   // oil
  } else if (pat === 'plank' || pat === 'duck') {
    if (pat === 'duck') { R('#3a2c20', x, y, T, T); }
    for (let j = 0; j < T; j += 4) { R(sh(col, (n(j, 2) - 0.5) * 1.2), x + (pat === 'duck' ? 1 : 0), y + j, pat === 'duck' ? 14 : T, 3); R(lite, x + 1, y + j, 12, 1); R(dark, x, y + j + 3, T, 1); R('#22181a', x + 2, y + j + 1, 1, 1); R('#22181a', x + 13, y + j + 1, 1, 1); }
  } else if (pat === 'mud' || pat === 'churn') {
    for (let i = 0; i < (pat === 'churn' ? 5 : 2); i++) { const bx = x + (n(i, 4) * 11 | 0), by = y + (n(i, 6) * 12 | 0); R(dark, bx, by + 1, 5, 2); R(dark, bx + 1, by + 3, 3, 1); R(lite, bx, by, 4, 1); }
    if (n(2, 9) < 0.1) { A('#8a9aa8', 0.55, x + 3, y + 6, 9, 3); A('#d0dce4', 0.6, x + 4, y + 6, 4, 1); }
  } else if (pat === 'gravel' || pat === 'sand') {
    for (let i = 0; i < 30; i++) R(sh(col, i % 2 ? -0.8 : 0.8), x + (n(i, 11) * T | 0), y + (n(i, 12) * T | 0), 1, 1);
    if (pat === 'sand') { R(lite, x + (n(3) * 6 | 0), y + 4, 8, 1); R(dark, x + (n(4) * 6 | 0), y + 11, 7, 1); }
  } else if (pat === 'lawn') {
    for (let i = 0; i < 22; i++) { const bx = x + (n(i, 13) * 15 | 0), by = y + (n(i, 14) * 13 | 0); R(i % 3 ? dark : lite, bx, by, 1, 3); }
  } else if (pat === 'checker') {
    for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { const c = (i + j) % 2 ? sh(col, -0.6) : sh(col, 0.4); R(c, x + i * 8, y + j * 8, 8, 8); R(lite, x + i * 8, y + j * 8, 8, 1); }
  } else if (pat === 'stair') {
    for (let j = 0; j < T; j += 4) { R(lite, x, y + j, T, 1); R(col, x, y + j + 1, T, 1); R(dark, x, y + j + 2, T, 2); }
  } else if (pat === 'rut') {
    R(dark, x, y + 4, T, 2); R(dark, x, y + 11, T, 2); R(lite, x, y + 6, T, 1); R(lite, x, y + 13, T, 1);
  } else if (pat === 'field') {
    for (let j = 1; j < T; j += 5) { R('#3c3a28', x, y + j + 2, T, 2); for (let i = 1; i < T; i += 3) R(sh('#8a8c5a', n(i + j) - 0.3), x + i, y + j - 1, 1, 3); }
  } else if (pat === 'rail') {
    for (let i = 1; i < T; i += 5) { R('#3a2a20', x + i, y + 1, 3, 14); R('#6a503a', x + i, y + 1, 1, 14); }
    for (const j of [3, 11]) { R('#b8bcc4', x, y + j, T, 1); R('#50545e', x, y + j + 1, T, 2); }
  } else if (pat === 'snow') {
    for (let i = 0; i < 6; i++) { const bx = x + (n(i, 21) * 12 | 0), by = y + (n(i, 22) * 13 | 0); R('#ffffff', bx, by, 3, 1); R(sh(col, -0.7), bx + 1, by + 1, 3, 1); }
    if (n(5, 23) < 0.12) { R('#6a6258', x + 4, y + 7, 7, 2); R('#3a342e', x + 5, y + 8, 5, 1); }   // churned through the snow
    if (n(6, 24) < 0.08) { R('#7a7068', x + 9, y + 3, 4, 3); R('#a8a098', x + 9, y + 3, 4, 1); }   // a brick under the snow
  } else if (pat === 'road') {
    for (let i = 0; i < 12; i++) R(sh(col, i % 2 ? -0.6 : 0.5), x + (n(i, 25) * T | 0), y + (n(i, 26) * T | 0), 2, 1);
    if (n(1, 27) < 0.12) { A('#0c0a14', 0.35, x + 3, y + 4, 9, 7); R(sh(col, -1.2), x + 5, y + 6, 5, 3); }   // a filled bomb hole
    if (n(2, 28) < 0.1) for (let i = 0; i < 4; i++) R('#a8c0d0', x + 2 + i * 3, y + 5 + (i % 2) * 4, 1, 1);   // glass
  } else if (pat === 'jungle') {
    for (let i = 0; i < 16; i++) { const bx = x + (n(i, 29) * 14 | 0), by = y + (n(i, 30) * 13 | 0); R(i % 3 ? dark : lite, bx, by, 2, 2); R(sh(col, 0.9), bx, by, 1, 1); }
    if (n(3, 31) < 0.06) { R('#2e4a26', x + 5, y + 4, 2, 8); R('#5a8a3a', x + 2, y + 3, 8, 2); R('#6a9a44', x + 3, y + 3, 3, 1); }   // a fern
  } else if (pat === 'water') {
    R(sh(col, -0.3 + big * 0.3), x, y, T, T);
    for (let i = 0; i < 4; i++) A(i % 2 ? '#b8ccd8' : '#1a2430', 0.45, x + (n(i, 15) * 9 | 0), y + 2 + i * 4, 6, 1);
    const up = rows[ty - 1] && rows[ty - 1][tx];
    if (up && up !== '~' && up !== 'v') { R('#2a2622', x, y, T, 3); R('#8a8478', x, y, T, 1); A('#101820', 0.4, x, y + 3, T, 4); }   // the bank drops to the water
  }
}

export function paintGround(S, id, c) {
  const key = 'c24_ground_' + id;
  if (S.textures.exists(key)) return key;
  const rows = S.world.areas[id].map, look = GROUND[id];
  const w = rows[0].length * T, h = rows.length * T;
  tex(S, key, w, h, ({ R, A, E }) => {
    rows.forEach((row, ty) => {
      for (let tx = 0; tx < row.length; tx++) {
        let ch = row[tx];
        // things stand on whatever ground lies to their left, else below them
        for (let k = tx - 1; !look[ch] && k >= 0; k--) ch = row[k];
        paintTile(R, A, look[ch] ? ch : Object.keys(look)[0], look, tx, ty, rows);
      }
    });
    ground(id, R, A, E);   // brick, tracks, paths and beds
    // pools of lamp and fire light on the ground
    for (const [k, x, y] of c.decor || []) if (/lamppost|searchlight|tent|candles/.test(k)) for (let r = 34; r > 4; r -= 5) E('#ffe2a0', x * T + 8, y * T + 14, r * 1.4, r * 0.7, 0.06);
    for (const [k, x, y] of c.moving || []) if (k === 'fire') for (let r = 46; r > 4; r -= 6) E('#ff8a3a', x * T + 8, y * T + 12, r * 1.5, r * 0.8, 0.07);
  }, true);
  shadeGround(S, id, c, key, (kind, x, y, ww, hh) => wallTexture(S, kind, ww, hh, (x + y) % 3));
  return key;
}

// ---------------------------------------------------------------- walls

// kind: [height of the front face, face colour, top colour]
const WALLS = {
  rail: [7, '#6e685e', '#948c7e'], bags: [9, '#7e6e4e', '#a8966c'], brick: [22, '#6a4038', '#3e3a40'],
  hedge: [11, '#33402e', '#4a5640'], balustrade: [9, '#a8a294', '#ccc6b4'], mud: [18, '#a0623e', '#b4784c'],
  rubble: [14, '#7a5a4a', '#8a8078'], sandstone: [20, '#a85a40', '#c47a56'],
};

export function wallTexture(S, kind, ww, hh, seed) {
  const [rise, face, top] = WALLS[kind];
  const key = `c24_w_${kind}_${ww}x${hh}_${seed}`;
  if (S.textures.exists(key)) return key;
  const w = ww * T, d = hh * T;
  const n = (i, j = 0) => hash(i + seed * 13, j, 4);
  tex(S, key, w, d + rise, ({ R, A, E, L }) => {
    if (kind === 'bags') {
      R('#3a2e20', 0, 4, w, d + rise - 4);
      for (let y = 3, row = 0; y < d + rise - 2; y += 5, row++) for (let x = (row % 2) * 5; x < w + 4; x += 11) {
        const col = sh(y < d ? top : face, n(x, y) * 0.8 - 0.4);
        E(col, x, y, 6, 3.4); R(sh(col, 1), x - 3, y - 2, 5, 1); R(sh(col, -1.2), x - 4, y + 2, 8, 1); R(sh(col, -0.8), x + 1, y - 2, 1, 4);
      }
      return;
    }
    if (kind === 'rubble') {   // a smashed wall: broken brick ends at different heights, beams sticking out
      for (let x = 0; x < w; x += 4) {
        const top0 = Math.round(n(x, 1) * (d - 2)), col = sh(face, n(x, 2) * 0.8 - 0.4);
        R(sh(top, n(x, 3) - 0.5), x, top0, 4, d - top0);
        R(col, x, d, 4, rise); for (let y = d + 3; y < d + rise; y += 4) R(sh(col, -0.9), x, y, 4, 1);
        R(sh(top, 0.9), x, top0, 4, 1);
        if (n(x, 4) < 0.2) R('#e8eef4', x, top0, 4, 2);    // snow on the broken top
      }
      for (let i = 0; i < w / 14; i++) { const x = n(i, 5) * (w - 8); L('#4a3424', x, d + 2, x + 9, d - 6, 2); }
      A('#0c0a14', 0.3, 0, d + rise - 3, w, 3);
      for (let x = 4; x < w - 8; x += 15) if (n(x, 6) < 0.6) { R('#14121a', x, d + 4, 6, 6); R(sh(face, 0.9), x - 1, d + 10, 8, 1); }
      return;
    }
    // the top face
    R(top, 0, 0, w, d); R(sh(top, 0.9), 0, 0, w, 1); R(sh(top, 0.6), 0, 0, 1, d); R(sh(top, -0.9), w - 2, 0, 2, d);
    for (let i = 0; i < w * d / 14; i++) R(sh(top, n(i) - 0.5), n(i, 1) * (w - 2), n(i, 2) * (d - 2), 2, 1);
    // the front face, darker to the right and at the foot
    R(face, 0, d, w, rise); A('#0c0a14', 0.35, 0, d, w, 2); A('#0c0a14', 0.3, 0, d + rise - 3, w, 3);
    A('#0c0a14', 0.22, w - Math.min(10, w >> 2), d, Math.min(10, w >> 2), rise); R(sh(face, 0.7), 0, d, 1, rise);
    for (let i = 0; i < w * rise / 12; i++) R(sh(face, n(i, 3) - 0.5), n(i, 4) * (w - 2), d + n(i, 5) * (rise - 2), 2, 1);
    if (kind === 'brick' || kind === 'rail' || kind === 'balustrade') {
      for (let y = d + 4; y < d + rise; y += 4) { R(sh(face, -0.9), 0, y, w, 1); for (let x = (y % 8 ? 3 : 7); x < w; x += 9) R(sh(face, -0.9), x, y - 3, 1, 3); }
      if (kind === 'brick') for (let x = 5; x + 8 <= w - 3; x += 16) {
        // blackout: every window covered, one chink of light now and then
        R(sh(face, -1.4), x - 1, d + 4, 8, 12); R('#1a1c28', x, d + 5, 6, 10);
        if (n(x, 7) < 0.15) R('#ffd98a', x + 2, d + 5, 1, 10);
        R(sh(face, 1), x - 2, d + 16, 10, 1);
      }
      if (kind === 'balustrade') for (let x = 2; x < w - 3; x += 6) { R('#3a3a42', x + 3, d + 2, 2, rise - 3); R('#dcd6c4', x, d + 2, 3, rise - 3); }
    } else if (kind === 'hedge') {
      for (let i = 0; i < w * (d + rise) / 9; i++) { const x = n(i, 8) * (w - 2), y = n(i, 9) * (d + rise - 2); R(sh(y < d ? top : face, n(i, 10) * 2 - 1), x, y, 2, 2); }
      for (let i = 0; i < w / 6; i++) R('#e8eef4', n(i, 11) * (w - 3), n(i, 12) * (d - 1), 3, 1);   // a little February frost
    } else if (kind === 'sandstone') {   // red stone like the fort, with cusped arches and white marble trim
      R('#e8e0d0', 0, d, w, 2);
      for (let x = 3; x + 9 < w; x += 13) { E('#3a1e18', x + 5, d + 8, 4.5, 4); R('#3a1e18', x + 1, d + 8, 9, rise - 10); R('#e8e0d0', x, d + 4, 11, 1); }
      for (let x = 0; x < w; x += 5) R(sh(top, -0.8), x, 1, 1, d - 2);
      if (w > 30) for (let x = 4; x < w - 4; x += 9) R(sh(top, 0.7), x, 0, 4, 2);   // merlons
    } else if (kind === 'mud') {
      R(sh(top, -1), 3, 3, w - 6, 1); R(sh(top, -1), 3, 3, 1, d - 6); R(sh(top, 0.8), 3, d - 3, w - 6, 1);
      for (let x = 4; x < w - 3; x += 7) { R('#4a3426', x, d + 2, 3, 3); R('#8a6a4a', x, d + 2, 3, 1); }
      for (let x = 2; x < w - 2; x += 4) R(x % 8 ? '#e8b84a' : '#2f6a3a', x, d + rise - 6, 2, 2);   // painted band
    }
  });
  return key;
}

// ---------------------------------------------------------------- moving things

function smallArt(S) {
  const t = (k, w, h, f, n) => tex(S, k, w, h, f, n);
  t('c24_puff', 20, 14, ({ E }) => { E('#6a6870', 10, 8, 9, 5.5, 0.8); E('#8a8890', 7, 6, 5, 4, 0.8); E('#a8a4a0', 6, 5, 2.5, 2, 0.7); }, true);
  t('c24_glow', 64, 64, ({ E }) => { for (let r = 30; r > 2; r -= 4) E('#ffe9b0', 32, 32, r, r, 0.09); E('#fffbe8', 32, 32, 2.5, 2.5); }, true);
  // a searchlight beam: wide and faint at the top, bright at the lamp
  t('c24_beam', 40, 200, ({ A }) => { for (let y = 0; y < 200; y++) { const half = 2 + (200 - y) * 0.09; A('#ffe9b0', 0.05 + y / 200 * 0.14, 20 - half, y, half * 2, 1); A('#ffffff', 0.04 + y / 200 * 0.1, 20 - half / 3, y, half * 2 / 3, 1); } }, true);
  t('c24_bomber', 30, 14, ({ R, E, L }) => { R('#14121a', 2, 5, 26, 3); E('#14121a', 26, 6, 3, 2); R('#14121a', 10, 0, 6, 13); R('#14121a', 1, 3, 3, 6); R('#ff8a3a', 27, 6, 1, 1); }, true);
  t('c24_gull', 9, 4, ({ R }) => { R('#e8eef4', 0, 1, 3, 1); R('#e8eef4', 3, 2, 3, 1); R('#e8eef4', 6, 1, 3, 1); R('#5a5a66', 4, 2, 1, 1); }, true);
  t('c24_fire', 16, 20, ({ E, R }) => { E('#c8401a', 8, 15, 7, 5); E('#ff8a2a', 8, 12, 5, 6); E('#ffd06a', 8, 13, 3, 4); E('#fff4c8', 8, 15, 1.5, 2); R('#3a2a20', 2, 18, 12, 2); }, true);
  t('c24_flake', 2, 2, ({ R }) => { R('#ffffff', 0, 0, 2, 2); }, true);
  t('c24_foam', 22, 3, ({ A }) => { A('#e8f2f8', 0.8, 0, 1, 22, 1); A('#ffffff', 0.9, 4, 0, 9, 1); }, true);
  // each place flies its own flag
  const FLAGS = { london: ['#22306a', '#e8e4dc', '#b8262c'], yalta: ['#b8262c', '#b8262c', '#e8b84a'], delhi: ['#e8802e', '#f4eedc', '#2f7a3a'], accra: ['#c8262c', '#e8b84a', '#2f7a3a'] };
  for (const [id, [a, b, c]] of Object.entries(FLAGS)) t('c24_flag_' + id, 18, 40, ({ R }) => {
    R('#3a2c22', 1, 2, 2, 38); R('#6a503a', 1, 2, 1, 38);
    for (let x = 3; x < 17; x++) { const y = 4 + Math.round(Math.sin(x / 2.5) * 1.5); R(a, x, y, 1, 4); R(b, x, y + 4, 1, 3); R(c, x, y + 7, 1, 4); }
  });
  t('c24_washing', 48, 22, ({ R, L }) => { L('#3a2c22', 0, 2, 47, 2); [['#e8b84a', 3], ['#2f6a8a', 14], ['#c8262c', 26], ['#2f7a3a', 37]].forEach(([c, x], i) => { R(c, x, 3, 9, 14 + (i % 2) * 3); R(sh(c, 0.8), x, 3, 2, 14); R(sh(c, -0.8), x + 7, 3, 2, 14); }); });
}

// colour wash and sky per area: [tint, alpha]
const SKY = { london: [0x1a2448, 0.14], stalingrad: [0x9aa8c8, 0.1], pacific: [0x2a6a8a, 0.05], yalta: [0x6a6898, 0.08], delhi: [0xc87a4a, 0.07], accra: [0xd8803a, 0.06] };

export function build(S, id, c) {
  smallArt(S);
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

  const mapW = rows[0].length * T, mapH = rows.length * T;
  glowArt(S);   // before the fires below, which use its glow picture
  for (const [kind, x, y, extra] of c.moving || []) {
    const px = x * T + 8, py = y * T + 16;
    if (kind === 'smoke') for (let i = 0; i < 3; i++) {
      const p = S.add.image(px, py, 'c24_puff').setAlpha(0);
      p.zy = 1e6; S.layer.add(p);
      tween({ targets: p, x: px + 26, y: py - 46, alpha: { from: 0.75, to: 0 }, scale: { from: 0.5, to: 1.6 }, duration: 3000, delay: i * 1000, repeat: -1 });
    } else if (kind === 'beam') {   // a searchlight sweeping the night sky over London
      const b = S.add.image(px, py + 300, 'c24_beam').setOrigin(0.5, 1).setScale(1, 2.2).setAngle(extra ? 24 : -24);
      b.zy = 4e6; if (b.setBlendMode) b.setBlendMode(1); S.layer.add(b);
      tween({ targets: b, angle: extra ? -18 : 18, duration: 5200 + x * 40, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    } else if (kind === 'fire') {   // a fire still burning in the ruins, with a flickering glow
      const g = S.add.image(px, py - 6, 'c24_glow_fire').setScale(1.6).setAlpha(0.7); g.zy = 4e6; if (g.setBlendMode) g.setBlendMode(1); S.layer.add(g);
      const f = S.add.image(px, py, 'c24_fire').setOrigin(0.5, 1); f.zy = py; S.layer.add(f);
      tween({ targets: g, alpha: 0.45, scale: 1.4, duration: 260, yoyo: true, repeat: -1 });
      tween({ targets: f, scaleY: 1.18, duration: 190, yoyo: true, repeat: -1 });
    } else if (kind === 'plane') {  // a bomber or a scout plane crossing high up, with its shadow
      const pl = S.add.image(-40, py, 'c24_bomber'); pl.zy = 3.6e6; S.layer.add(pl);
      tween({ targets: pl, x: mapW + 40, duration: 14000, delay: 2000, repeatDelay: 9000, repeat: -1 });
    } else if (kind === 'snow') for (let i = 0; i < 40; i++) {
      const f = S.add.image(hash(i, 1) * mapW, -10, 'c24_flake').setAlpha(0.85); f.zy = 3.6e6; S.layer.add(f);
      tween({ targets: f, y: mapH + 10, x: f.x - 60, duration: 7000 + hash(i, 2) * 5000, delay: hash(i, 3) * 8000, repeat: -1 });
    } else if (kind === 'waves') for (let i = 0; i < 10; i++) {
      const [wx, wy] = water[(hash(i, 7) * water.length) | 0] || [x, y];
      const f = flat(S.add.image(wx * T + 8, wy * T + 8, 'c24_foam').setAlpha(0), -3e8);
      tween({ targets: f, alpha: { from: 0, to: 0.8 }, x: f.x + 10, duration: 1800, delay: i * 400, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    } else if (kind === 'gull') for (let i = 0; i < 3; i++) {
      const g = S.add.image(px - i * 30, py - 120 - i * 14, 'c24_gull'); g.zy = 3.6e6; S.layer.add(g);
      tween({ targets: g, x: g.x + 260, y: g.y + 20, duration: 12000 + i * 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut', onYoyo: () => g.setFlipX(true), onRepeat: () => g.setFlipX(false) });
    } else if (kind === 'flag' || kind === 'washing') {
      const f = S.add.image(px, py, kind === 'flag' ? 'c24_flag_' + id : 'c24_washing').setOrigin(kind === 'flag' ? 0.1 : 0.5, 1);
      S.layer.add(f);
      tween({ targets: f, scaleX: 0.86, duration: 700 + x * 13, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    } else if (kind === 'crowd') {   // passers-by walking up and down a street
      const img = S.add.image(px, py - 2, extra[0]).setOrigin(0.5, 1);
      S.layer.add(img);
      const ck = castShadow(S, extra[0], id), cs = ck && S.add.image(px, py - 3, ck).setOrigin(0, 0);
      if (cs) { (S.shadows || S.layer).add(cs); keep.push(cs); }
      let step = 0;
      const walk = tween({ targets: img, x: extra[1] * T + 8, duration: Math.abs(extra[1] - x) * 520, yoyo: true, repeat: -1,
        onYoyo: () => img.setFlipX(true), onRepeat: () => img.setFlipX(false), onUpdate: () => { if (cs) cs.setPosition(Math.round(img.x - img.width / 2), Math.round(img.y) - 1); const s = (walk.elapsed / 180 | 0) % 2; if (s !== step) { step = s; img.setTexture(extra[0] + (s ? '_w' : '')); } } });
    }
  }

  // light and shade: the dark of the hour with pools of light, low sun, halos
  const lm = S.add.image(0, 0, lightMap(S, id, c)).setOrigin(0); lm.zy = 3e6; S.layer.add(lm);
  const sun = sunMap(S, id);
  if (sun) { const s = S.add.image(0, 0, sun).setOrigin(0); s.zy = 3.1e6; if (s.setBlendMode) s.setBlendMode(1); S.layer.add(s); }
  lightsOf(S, id, c).forEach(([lx, ly, r, st, halo, hy], i) => {
    if (!halo) return;
    if (halo !== 'win') {   // a warm pool on the ground under the light
      const pool = S.add.image(lx, ly + 6, halo === 'fire' ? 'c24_glow_fire' : 'c24_glow_warm').setScale(r / 26, r / 46).setAlpha(0.32 * st);
      if (pool.setBlendMode) pool.setBlendMode(1);
      flat(pool, -4e8);
    }
    const head = hy !== undefined && hy < ly - 8, g = S.add.image(lx, head ? hy : ly, halo === true ? 'c24_glow_warm' : 'c24_glow_' + halo).setScale(head ? r / 56 : r / 32).setAlpha((head ? 0.8 : 0.55) * st); g.zy = 4e6;
    if (g.setBlendMode) g.setBlendMode(1);
    S.layer.add(g);
    tween({ targets: g, alpha: 0.38 * st, duration: 900 + i * 70, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  });
  const cfg = LIGHT[id];
  keep.push(S.add.image(0, 16, vignette(S)).setOrigin(0).setDepth(61).setTint((cfg.dark[0] << 16) | (cfg.dark[1] << 8) | cfg.dark[2]).setAlpha(cfg.vig * 2));
  // dark shapes near the camera, moved by the chapter module each frame
  keep.fg = foregroundPlan(S, id, S.VW || W / 1.5, S.VH || H / 1.5).map(f => {
    const img = S.add.image(0, 0, f.key).setOrigin(0.5, f.top ? 0 : 1).setDepth(56).setFlipX(f.flip).setScale(S.Z || 1.5).setAlpha(0.94);
    keep.push(img);
    return { ...f, img };
  });

  // weather wash and a band of low sky
  const [tint, a] = SKY[id];
  keep.push(S.add.rectangle(0, 16, W, H - 31, tint, a).setOrigin(0).setDepth(62));
  for (let i = 0; i < 6; i++) keep.push(S.add.rectangle(0, 16 + i * 6, W, 6, tint, 0.3 - i * 0.045).setOrigin(0).setDepth(63));
  if (S.gate) S.gate.img.setTexture('c24_glow').setScale(1);
  return keep;
}
export { fade, SKY, smallArt, PARALLAX };

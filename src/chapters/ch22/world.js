// Chapter 22's own ground, walls, moving things and weather.
//
// The shared tile art never shows: each area's whole ground is painted here
// into one texture and laid over the baked map. Walls are rectangles from the
// data (c22.walls), each a picture with a top and a front face, depth sorted so
// people walk behind them. Shadows fall to the lower right. Palette in art.js:
// mud, dead khaki, slate, iron, bone, and flare light.
import { tex, sh, hash, fade } from './art.js';
import { TILE } from '../../core/tiles.js';
import { W, H } from '../../config.js';

const T = TILE;

// Each area's ground: map char -> [colour, pattern].
const GROUND = {
  sarajevo: { '.': ['#77706a', 'cobble'], ',': ['#8d857a', 'flag'], ':': ['#9a9284', 'flag'], '_': ['#857d74', 'flag'], v: ['#6a5442', 'plank'], '~': ['#3c4a54', 'water'], r: ['#5a5048', 'rail'] },
  front: { '.': ['#5a4a3a', 'mud'], ',': ['#6e5a40', 'duck'], ':': ['#4a3c32', 'churn'], _: ['#6a5c46', 'mud'], v: ['#5c4a34', 'plank'], '~': ['#3a3c38', 'water'] },
  home: { '.': ['#4e4440', 'brick'], ',': ['#76706a', 'slab'], ':': ['#5a5654', 'plate'], _: ['#6a625c', 'slab'], v: ['#6a543e', 'plank'], r: ['#48423e', 'rail'] },
  paris: { '.': ['#918a7c', 'gravel'], ',': ['#aea692', 'gravel'], ':': ['#66705a', 'lawn'], _: ['#a49e90', 'checker'], s: ['#b4ae9e', 'stair'], '~': ['#4a5a66', 'water'] },
  bombay: { '.': ['#6c5848', 'mud'], ',': ['#8a7a68', 'flag'], ':': ['#94846a', 'cobble'], _: ['#7c6c60', 'checker'], s: ['#8e8272', 'stair'], v: ['#66503a', 'plank'], '~': ['#40505a', 'water'] },
  cairo: { '.': ['#9a8a6e', 'sand'], ',': ['#857458', 'rut'], ':': ['#6c6a4a', 'field'], _: ['#a89c84', 'flag'], v: ['#6e583e', 'plank'], s: ['#a09278', 'stair'], '~': ['#46565a', 'water'] },
};

function paintTile(R, A, ch, look, tx, ty, rows) {
  const [col, pat] = look[ch] || look['.'];
  const x = tx * T, y = ty * T, n = (i, s = 0) => hash(tx * 31 + i, ty * 17 + s, 3);
  // wear: broad soft patches of lighter and darker ground
  const big = hash(tx >> 2, ty >> 2, 9) - 0.5;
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
  } else if (pat === 'water') {
    R(sh(col, -0.3 + big * 0.3), x, y, T, T);
    for (let i = 0; i < 4; i++) A(i % 2 ? '#b8ccd8' : '#1a2430', 0.45, x + (n(i, 15) * 9 | 0), y + 2 + i * 4, 6, 1);
    const up = rows[ty - 1] && rows[ty - 1][tx];
    if (up && up !== '~' && up !== 'v') { R('#2a2622', x, y, T, 3); R('#8a8478', x, y, T, 1); A('#101820', 0.4, x, y + 3, T, 4); }   // the bank drops to the water
  }
}

function paintGround(S, id, c) {
  const key = 'c22_ground_' + id;
  if (S.textures.exists(key)) return key;
  const rows = S.world.areas[id].map, look = GROUND[id];
  const w = rows[0].length * T, h = rows.length * T;
  tex(S, key, w, h, ({ R, A, E }) => {
    rows.forEach((row, ty) => {
      for (let tx = 0; tx < row.length; tx++) {
        let ch = row[tx];
        // things stand on whatever ground lies to their left, else below them
        for (let k = tx - 1; !look[ch] && k >= 0; k--) ch = row[k];
        paintTile(R, A, look[ch] ? ch : '.', look, tx, ty, rows);
      }
    });
    // cast shadows of walls and buildings, to the lower right
    for (const [, x, y, ww, hh] of c.walls || []) { A('#0c0a14', 0.3, x * T + 5, y * T + 6, ww * T + 2, hh * T + 2); A('#0c0a14', 0.18, x * T + 8, y * T + 10, ww * T + 2, hh * T + 2); }
    for (const [k, x, y, o] of c.decor || []) {
      if (o && o.flat) continue;
      const img = S.textures.get(k).getSourceImage();
      E('#0c0a14', x * T + 8 + 7, y * T + 15, img.width * 0.48, Math.min(12, img.height * 0.1), 0.35);
    }
  }, true);
  return key;
}

// ---------------------------------------------------------------- walls

// kind: [height of the front face, face colour, top colour]
const WALLS = {
  stone: [20, '#8e8476', '#5a5660'], rail: [7, '#6e685e', '#948c7e'], bags: [9, '#7e6e4e', '#a8966c'],
  wire: [10, '', ''], crate: [10, '#6a5238', '#8a6c48'], brick: [22, '#6e4a40', '#4a4448'], belt: [7, '#38383e', '#55555c'],
  hedge: [11, '#3e4a38', '#566248'], balustrade: [9, '#a09a8a', '#c4beac'], ledge: [14, '#8a8272', '#b0a892'],
  stucco: [20, '#a08a74', '#70605a'], mud: [18, '#94785a', '#ac9470'],
};

function wallTexture(S, kind, ww, hh, seed) {
  const [rise, face, top] = WALLS[kind];
  const key = `c22_w_${kind}_${ww}x${hh}_${seed}`;
  if (S.textures.exists(key)) return key;
  const w = ww * T, d = hh * T;
  const n = (i, j = 0) => hash(i + seed * 13, j, 4);
  tex(S, key, w, d + rise, ({ R, A, E, L }) => {
    if (kind === 'wire') {
      for (let y = rise - 4; y < d + rise; y += T) for (let x = 0; x < w; x += T) {
        E('#0c0a14', x + 10, y + 13, 7, 2, 0.35);
        R('#4a3424', x + 7, y + 1, 2, 13); R('#8a6a4a', x + 7, y + 1, 1, 13);
        L('#b4b8c0', x, y + 4, x + 15, y + 11); L('#8a8e98', x, y + 11, x + 15, y + 4); L('#70747e', x, y + 7, x + 15, y + 8);
        for (const bx of [2, 12]) { R('#e8ecf4', x + bx, y + 5, 1, 3); R('#e8ecf4', x + bx - 1, y + 6, 3, 1); }
      }
      return;
    }
    if (kind === 'bags') {
      R('#3a2e20', 0, 4, w, d + rise - 4);
      for (let y = 3, row = 0; y < d + rise - 2; y += 5, row++) for (let x = (row % 2) * 5; x < w + 4; x += 11) {
        const col = sh(y < d ? top : face, n(x, y) * 0.8 - 0.4);
        E(col, x, y, 6, 3.4); R(sh(col, 1), x - 3, y - 2, 5, 1); R(sh(col, -1.2), x - 4, y + 2, 8, 1); R(sh(col, -0.8), x + 1, y - 2, 1, 4);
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
    const windows = (step, wh, lit) => {
      for (let x = 5; x + 8 <= w - 3; x += step) {
        R(sh(face, -1.4), x - 1, d + 4, 8, wh + 2); R(n(x, 7) < lit ? '#ffe6a8' : '#2e3844', x, d + 5, 6, wh); R('#c8c0ac', x + 3, d + 5, 1, wh); R(sh(face, 1), x - 2, d + wh + 6, 10, 1);
      }
    };
    if (kind === 'stone' || kind === 'stucco' || kind === 'mud') {
      // roofs that differ: slates, tiled parapet or flat mud with beams
      if (kind === 'stone') {
        for (let y = 3; y < d - 2; y += 4) { R(sh(top, -0.9), 1, y, w - 2, 1); for (let x = (y % 8 ? 3 : 6); x < w - 3; x += 7) R(sh(top, -0.7), x, y - 3, 1, 3); }
        R(sh(top, 1.1), 1, (d >> 1) - 1, w - 2, 2);
        if (w > 24) { R('#6a4438', w - 14, 3, 6, 9); R('#3a2a28', w - 15, 2, 8, 3); }
        windows(14, 9, 0.25);
      } else {
        R(sh(top, -1), 3, 3, w - 6, 1); R(sh(top, -1), 3, 3, 1, d - 6); R(sh(top, 0.8), 3, d - 3, w - 6, 1);
        if (kind === 'stucco') {
          for (let x = 2; x + 10 < w; x += 13) { E('#2a2430', x + 6, d + 9, 5, 4); R('#2a2430', x + 1, d + 9, 11, rise - 10); R(sh(face, 1), x, d + 9, 1, rise - 9); }
          for (let x = 0; x < w; x += 6) R((x / 6) % 2 ? '#8a5448' : '#c4bca8', x, d + 2, 6, 3);
        } else {
          for (let x = 4; x < w - 3; x += 7) { R('#4a3426', x, d + 2, 3, 3); R('#8a6a4a', x, d + 2, 3, 1); }
          windows(18, 6, 0.1);
          if (w > 30) { E('#6a543e', 12, d >> 1, 6, 4); E('#8a7458', 11, (d >> 1) - 1, 4, 2); }
        }
      }
      R('#2a1e18', w >> 1, d + rise - 11, 7, 11); R(sh(face, 1), (w >> 1) - 1, d + rise - 12, 9, 1);
    } else if (kind === 'brick' || kind === 'ledge' || kind === 'rail' || kind === 'balustrade') {
      for (let y = d + 4; y < d + rise; y += 4) { R(sh(face, -0.9), 0, y, w, 1); for (let x = (y % 8 ? 3 : 7); x < w; x += 9) R(sh(face, -0.9), x, y - 3, 1, 3); }
      if (kind === 'brick') windows(16, 10, 0.45);
      if (kind === 'balustrade') for (let x = 2; x < w - 3; x += 6) { R('#3a3a42', x + 3, d + 2, 2, rise - 3); R('#d4ceba', x, d + 2, 3, rise - 3); }
    } else if (kind === 'hedge') {
      for (let i = 0; i < w * (d + rise) / 9; i++) { const x = n(i, 8) * (w - 2), y = n(i, 9) * (d + rise - 2); R(sh(y < d ? top : face, n(i, 10) * 2 - 1), x, y, 2, 2); }
    } else if (kind === 'crate') {
      for (let x = 0; x < w; x += T) { R(sh(face, -1.2), x, d, 1, rise); L(sh(face, 0.8), x + 2, d + 1, x + 13, d + rise - 2); R(sh(top, -0.9), x + 2, 2, 12, 1); R(sh(top, -0.9), x + 2, d - 3, 12, 1); }
    } else if (kind === 'belt') {
      for (let x = 0; x < w; x += 5) { R('#24242a', x, 1, 2, d - 2); R('#8a8a94', x + 2, 1, 1, d - 2); }
      R('#8a8a94', 0, 0, w, 2); R('#8a8a94', 0, d - 2, w, 2);
      for (let x = 3; x < w - 6; x += 12) { E('#1a1a20', x + 3, d + 3, 3, 3); E('#90909a', x + 3, d + 3, 1.2, 1.2); }
    }
  });
  return key;
}

// ---------------------------------------------------------------- moving things

function smallArt(S) {
  const t = (k, w, h, f, n) => tex(S, k, w, h, f, n);
  t('c22_puff', 20, 14, ({ E }) => { E('#8a8890', 10, 8, 9, 5.5, 0.8); E('#b4b2b8', 7, 6, 5, 4, 0.8); E('#d8d4d0', 6, 5, 2.5, 2, 0.7); }, true);
  t('c22_glow', 64, 64, ({ E }) => { for (let r = 30; r > 2; r -= 4) E('#ffe6a8', 32, 32, r, r, 0.09); E('#fffbe8', 32, 32, 2.5, 2.5); }, true);
  t('c22_flag', 18, 40, ({ R }) => { R('#3a2c22', 1, 2, 2, 38); R('#6a503a', 1, 2, 1, 38); for (let x = 3; x < 17; x++) { const y = 4 + Math.round(Math.sin(x / 2.5) * 1.5); R(x % 6 < 3 ? '#8a4a42' : '#70403a', x, y, 1, 11); R('#c8b8a0', x, y + 4, 1, 3); } });
  t('c22_beltbox', 10, 10, ({ block, R }) => { block('#8a6a44', 0, 0, 10, 10); R('#e8dcc0', 3, 3, 4, 3); });
  t('c22_washing', 48, 22, ({ R, L }) => { L('#3a2c22', 0, 2, 47, 2); [['#c4bca8', 3], ['#8a5448', 14], ['#6a7068', 26], ['#b0a48c', 37]].forEach(([c, x], i) => { R(c, x, 3, 9, 14 + (i % 2) * 3); R(sh(c, 0.8), x, 3, 2, 14); R(sh(c, -0.8), x + 7, 3, 2, 14); }); });
  t('c22_leaf', 4, 3, ({ R }) => { R('#8a7a50', 0, 1, 3, 1); R('#a8945c', 1, 0, 2, 2); }, true);
  // foreground shapes, close to the eye
  t('c22_fg_sarajevo', 90, 70, ({ R, E }) => { R('#14121a', 8, 14, 5, 56); R('#14121a', 3, 6, 15, 10); R('#ffe6a8', 6, 8, 9, 6); for (let x = 0; x < 90; x += 8) { R('#14121a', x, 62, 3, 8); } R('#14121a', 0, 64, 90, 2); E('#14121a', 30, 74, 34, 8); }, true);
  t('c22_fg_front', 120, 64, ({ L, R, E }) => { E('#16120e', 40, 70, 56, 18); for (const x of [14, 62, 104]) R('#16120e', x, 26, 5, 38); for (let i = 0; i < 6; i++) { L('#16120e', i * 20, 36, i * 20 + 24, 56, 2); L('#16120e', i * 20, 56, i * 20 + 24, 36, 2); R('#60606a', i * 20 + 11, 45, 2, 5); } }, true);
  t('c22_fg_home', 130, 80, ({ R, E }) => { R('#121016', 0, 0, 130, 9); for (let x = 6; x < 130; x += 14) R('#4a464e', x, 3, 3, 3); for (let y = 9; y < 56; y += 7) { E('#121016', 30, y + 3, 3, 4); } R('#121016', 24, 58, 13, 8); R('#121016', 34, 66, 4, 10); R('#121016', 24, 72, 14, 4); }, true);
  t('c22_fg_paris', 120, 90, ({ L, E }) => { L('#1a1618', 0, 8, 70, 34, 6); L('#1a1618', 30, 20, 60, 62, 3); L('#1a1618', 54, 29, 106, 30, 3); L('#1a1618', 70, 34, 92, 66, 2); L('#1a1618', 0, 40, 34, 60, 3); for (let i = 0; i < 26; i++) E('#2a2824', 20 + hash(i, 1) * 90, 18 + hash(i, 2) * 52, 3, 2); }, true);
  t('c22_fg_bombay', 130, 44, ({ R, E }) => { R('#1a1418', 0, 0, 130, 14); for (let x = 0; x < 130; x += 16) { E('#1a1418', x + 8, 14, 8, 8); R('#6a4a40', x + 4, 4, 8, 3); R('#1a1418', x + 7, 22, 2, 10 + (x % 3) * 3); } }, true);
  t('c22_fg_cairo', 110, 90, ({ L, R }) => { for (const [x1, y1] of [[96, 6], [106, 48], [70, 80], [38, 62], [30, 24]]) { L('#1e1c14', 4, 2, x1, y1, 3); for (let k = 0.2; k < 1; k += 0.09) { const x = 4 + (x1 - 4) * k, y = 2 + (y1 - 2) * k; L('#1e1c14', x, y, x + 3, y + 13 * (1 - k * 0.5), 2); } } R('#1e1c14', 0, 0, 10, 40); }, true);
}

// colour wash and sky per area: [tint, alpha]
const SKY = { sarajevo: [0x56606c, 0.14], front: [0x4a505a, 0.24], home: [0x5a3c2c, 0.2], paris: [0x9aa0a8, 0.13], bombay: [0x3c4c5c, 0.22], cairo: [0xb09a70, 0.14] };
const FG = { sarajevo: [0, 1], front: [0, 1], home: [1, 0], paris: [0, 0], bombay: [0, 0], cairo: [0, 0] };

export function build(S, id, c) {
  smallArt(S);
  const rows = S.world.areas[id].map;
  const keep = [];                       // screen things and tweens, removed on the next area
  const tween = cfg => { const t = S.tweens.add(cfg); keep.push({ destroy: () => t.remove() }); return t; };
  const flat = (img, z) => { img.zy = z; S.layer.add(img); return img; };
  flat(S.add.image(0, 0, paintGround(S, id, c)).setOrigin(0), -5e8);

  (c.walls || []).forEach(([kind, x, y, ww, hh], i) => {
    S.layer.add(S.add.image(x * T, (y + hh) * T, wallTexture(S, kind, ww, hh, (x + y) % 3)).setOrigin(0, 1));
    if (kind === 'belt') for (let k = 0; k < ww / 4; k++) {   // crates ride the belts
      const box = S.add.image(x * T + 6, (y + hh) * T - 11, 'c22_beltbox').setOrigin(0.5, 1);
      box.zy = (y + hh) * T + 1; S.layer.add(box);
      tween({ targets: box, x: (x + ww) * T - 6, duration: ww * 420, repeat: -1, delay: k * 1600 + i * 200 });
    }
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
      const p = S.add.image(px, py, 'c22_puff').setAlpha(0);
      p.zy = 1e6; S.layer.add(p);
      tween({ targets: p, x: px + 26, y: py - 46, alpha: { from: 0.75, to: 0 }, scale: { from: 0.5, to: 1.6 }, duration: 3000, delay: i * 1000, repeat: -1 });
    } else if (kind === 'flare') {
      const g = S.add.image(px, py, 'c22_glow').setAlpha(0);
      g.zy = 1e6; S.layer.add(g);
      tween({ targets: g, y: py - 70, alpha: { from: 1, to: 0 }, scale: { from: 0.4, to: 2.6 }, duration: 2600, delay: extra || 0, repeatDelay: 2600, repeat: -1 });
    } else if (kind === 'flag' || kind === 'washing') {
      const f = S.add.image(px, py, 'c22_' + kind).setOrigin(kind === 'flag' ? 0.1 : 0.5, 1);
      S.layer.add(f);
      tween({ targets: f, scaleX: 0.86, duration: 700 + x * 13, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    } else if (kind === 'crowd') {   // passers-by walking up and down a street
      const img = S.add.image(px, py - 2, extra[0]).setOrigin(0.5, 1);
      S.layer.add(img);
      let step = 0;
      const walk = tween({ targets: img, x: extra[1] * T + 8, duration: Math.abs(extra[1] - x) * 520, yoyo: true, repeat: -1,
        onYoyo: () => img.setFlipX(true), onRepeat: () => img.setFlipX(false), onUpdate: () => { const s = (walk.elapsed / 180 | 0) % 2; if (s !== step) { step = s; img.setTexture(extra[0] + (s ? '_w' : '')); } } });
    } else if (kind === 'leaves') for (let i = 0; i < 8; i++) {
      const l = S.add.image(px + hash(i, 1) * 200 - 100, py - 40, 'c22_leaf'); l.zy = 1e6; S.layer.add(l);
      tween({ targets: l, x: l.x + 50, y: py + 40 + hash(i, 2) * 40, angle: 360, alpha: { from: 1, to: 0.2 }, duration: 4200, delay: i * 520, repeat: -1 });
    } else if (kind === 'boat') {
      const b = S.add.image(px, py, 'c22_boat').setOrigin(0.5, 1).setScale(0.7);
      S.layer.add(b);
      tween({ targets: b, x: px + 46, y: py + (extra || 0), duration: 11000, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    } else if (kind === 'fountain') for (let i = 0; i < 9; i++) {
      const d = S.add.rectangle(px, py - 14, 1, 2, 0xe0ecf4); d.zy = py + 2; S.layer.add(d);
      tween({ targets: d, x: px + (i - 4) * 4, duration: 700, delay: i * 80, repeat: -1 });
      tween({ targets: d, y: py - 34, duration: 350, delay: i * 80, yoyo: true, repeat: -1, ease: 'Quad.easeOut' });
    }
  }

  // weather wash, a band of low sky and something close to the eye
  const [tint, a] = SKY[id];
  keep.push(S.add.rectangle(0, 16, W, H - 31, tint, a).setOrigin(0).setDepth(62));
  for (let i = 0; i < 6; i++) keep.push(S.add.rectangle(0, 16 + i * 6, W, 6, tint, 0.3 - i * 0.045).setOrigin(0).setDepth(63));
  const [right, bottom] = FG[id];
  keep.push(S.add.image(right ? W : 0, bottom ? H - 14 : 15, 'c22_fg_' + id).setOrigin(right, bottom).setFlipX(false).setDepth(66).setAlpha(0.9));
  if (!bottom) keep.push(S.add.image(right ? 0 : W, 15, 'c22_fg_' + id).setOrigin(right ? 0 : 1, 0).setFlipX(true).setDepth(66).setAlpha(0.85));
  if (S.gate) S.gate.img.setTexture('c22_glow').setScale(1);
  return keep;
}
export { fade };

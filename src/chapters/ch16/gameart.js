// Painted pictures for the monsoon game (Calicut) and the harbor gate game
// (Nagasaki): a sea for each, a painted island or shore, and seven ships.
// Everything is baked once into canvas textures, so a frame costs a few draw
// calls. Light comes from the upper left; shadows fall down and to the right.
import { tex, hash, sh } from './art.js';

export const GAME = { x: 44, y: 62, w: 392, h: 146 };
const INK = '#120a18';

// banded gradient with a dithered join, one colour per band
function bands(R, x, y, w, h, cols, wob = 0) {
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const t = j / h * (cols.length - 1) + (((i + j * 2) % 4) - 1.5) * 0.11 + Math.sin((i + x) / 23 + j / 5) * wob;
    R(cols[Math.max(0, Math.min(cols.length - 1, Math.round(t)))], x + i, y + j);
  }
}
// a soft cloud: dark underside, lit top
function cloud(E, A, cx, cy, s, lit, dark) {
  for (const [dx, dy, rx, ry] of [[0, 0, 15, 5], [-12, 1, 9, 4], [11, 1, 10, 4], [-3, -4, 9, 5], [6, -3, 7, 4]]) {
    E(dark, cx + dx * s + 1, cy + dy * s + 2, rx * s, ry * s, 0.9);
    E(lit, cx + dx * s, cy + dy * s, rx * s, ry * s, 0.9);
  }
  A(dark, 0.3, cx - 16 * s, cy + 3 * s, 34 * s, 2);
}

// ---------------------------------------------------------------- the monsoon sea

function monsoonSea(scene) {
  tex(scene, 'c16_g_monsoon_sea', GAME.w, GAME.h, ({ R, A, E, c, w, h }) => {
    const HZ = 40;
    // low sun through monsoon cloud: warm at the horizon, storm teal above
    bands(R, 0, 0, w, HZ, ['#3e6676', '#587c88', '#8e9a92', '#d8a878', '#f4c88a', '#ffdfa0']);
    E('#ffdfa0', 300, HZ - 2, 40, 18, 0.18); E('#ffe6b0', 300, HZ - 2, 24, 11, 0.3); E('#fff4d0', 300, HZ, 10, 8, 0.9);
    cloud(E, A, 70, 14, 1.3, '#9ab0b0', '#4a6470'); cloud(E, A, 190, 20, 1.0, '#c0c0b0', '#6a7a80'); cloud(E, A, 350, 9, 1.2, '#8aa0a8', '#44606c');
    // the far coast of Malabar, a dark green line under the sky
    for (let x = 0; x < w; x++) { const hh = 2 + Math.round((Math.sin(x / 17) + Math.sin(x / 7.3 + 2)) * 1.4 + 1.6); R('#36564e', x, HZ - hh, 1, hh); if (x % 23 < 2) R('#2a4a42', x, HZ - hh - 3, 1, 3); }
    // the sea: lighter near the horizon, deeper and darker towards the eye
    bands(R, 0, HZ, w, h - HZ, ['#4a9a98', '#3c8890', '#2f7a88', '#266c82', '#1e5c76', '#184c68'], 0.12);
    // sun road: broken glitter that widens as it comes forward
    for (let j = 0; j < h - HZ; j++) {
      const wd = 6 + j * 0.5;
      for (let k = 0; k < wd; k++) if (hash(k, j, 3) > 0.5 + j / 400) A(j % 3 ? '#ffe6a8' : '#fff6d8', 0.55 - j / 400, 300 + (k - wd / 2) * 1.6 + Math.sin(j) * 3, HZ + j, 2, 1);
    }
    // swell crests: short at the horizon, long and lit near the eye, each with a shaded trough
    for (let i = 0; i < 200; i++) {
      const j = Math.floor(Math.pow(hash(i, 1, 8), 0.8) * (h - HZ - 6)) + 3, y = HZ + j, l = 3 + Math.floor(j / 8 + hash(i, 3, 8) * 4), x = Math.floor(hash(i, 2, 8) * (w - l));
      A('#a8e0d4', 0.18 + j / 300, x + 1, y, l - 2, 1); A('#0a2c40', 0.28, x + 2, y + 1, l - 2, 1);
    }
    // the horizon line, and dark vignette in the corners
    A('#fff0c0', 0.35, 0, HZ, w, 1);
    A('#04141e', 0.18, 0, h - 14, w, 14); A('#04141e', 0.12, 0, h - 26, w, 12);
  }, { noLine: true });
  // one cloud shadow and a screen of swell for the animation
  tex(scene, 'c16_g_cloud', 120, 30, ({ E, A }) => { cloud(E, A, 60, 14, 1.9, '#d8d4c8', '#7c8a90'); }, { noLine: true });
  tex(scene, 'c16_g_swell', 128, 48, ({ A }) => {
    for (let i = 0; i < 26; i++) {
      const x = Math.floor(hash(i, 1, 4) * 112), y = 2 + Math.floor(hash(i, 2, 4) * 42), l = 7 + Math.floor(hash(i, 3, 4) * 10);
      A('#c8f0e4', 0.3, x + 1, y, l - 2, 1); A('#0a2c40', 0.3, x + 2, y + 1, l - 3, 1);
    }
  }, { noLine: true });
  tex(scene, 'c16_g_foam', 8, 6, ({ E }) => { E('#ffffff', 4, 3, 3.5, 2.5, 0.85); E('#d8f4ee', 4, 3, 2, 1.5, 1); }, { noLine: true });
}

// ---------------------------------------------------------------- ports on the sea

// a sandy island with shallows, shore foam and its own buildings. 112 x 64, sand centred at (56, 46)
function isle(scene, key, scene2) {
  tex(scene, key, 112, 64, p => {
    const { R, A, E } = p;
    E('#0c3a4a', 60, 52, 50, 11, 0.35);                                  // the shadow in the water
    E('#3aa098', 56, 47, 52, 13, 0.6); E('#58bcaa', 56, 47, 47, 11, 0.8); E('#8adcc0', 56, 46, 44, 9.5, 0.7);   // shallows
    E('#c8a468', 57, 47, 40, 8.5); E('#e8cc8c', 55, 45, 38, 7.5); E('#f4e0a8', 52, 43, 28, 5);                    // sand: lit top left
    A('#8a6a3c', 0.4, 64, 51, 28, 2); A('#8a6a3c', 0.25, 30, 51, 20, 1);
    for (let i = 0; i < 30; i++) R(hash(i, 1, 2) > 0.5 ? '#d8b878' : '#fff4c8', 18 + hash(i, 2, 2) * 76, 40 + hash(i, 3, 2) * 11, 1, 1);
    scene2(p);
  });
}
function palm(p, x, y, lean = 1, h = 20) {
  const { R, E, A } = p;
  A('#0a2c20', 0.35, x + 3, y + 1, 16, 2);
  for (let i = 0; i < h; i++) { const px = x + Math.round(lean * i * i / 60); R(i % 2 ? '#b08a54' : '#8a6238', px, y - i, 3, 1); R('#4e3820', px + 2, y - i, 1, 1); }
  const cx = x + 1 + Math.round(lean * h * h / 60), cy = y - h;
  for (const [dx, dy] of [[-1, 0.2], [1, 0.2], [-0.8, -0.5], [0.8, -0.5], [-0.5, 0.7], [0.5, 0.7], [0, -0.8]]) for (let i = 1; i < 9; i++) {
    R(dx < 0 ? '#6fb04c' : '#3c7a46', cx + dx * i, cy + dy * i * 0.6 + i * i / 22, 2, 1); R('#1c5232', cx + dx * i, cy + dy * i * 0.6 + i * i / 22 + 1, 1, 1);
  }
  E('#a8642a', cx, cy + 2, 1.5, 1.5);
}
function house(p, x, y, w, h, wall, roof, lean = 0) {
  const { R, A } = p;
  A('#0a2c20', 0.3, x + w, y + h - 1, 6, 2);
  R(wall, x, y, w, h); R(sh(wall, 0.9), x, y, 1, h); R(sh(wall, -1.1), x + w - 2, y, 2, h); R(sh(wall, -1.4), x, y + h - 1, w, 1);
  R(roof, x - 1, y - 3, w + 2, 4); R(sh(roof, 1.2), x - 1, y - 3, w + 2, 1); R(sh(roof, -1.3), x - 1, y, w + 2, 1);
  R('#2a1a18', x + 2, y + 4, 2, h - 5); R('#3a2a28', x + w - 5, y + 3, 2, 3);
}

function monsoonIsles(scene) {
  // Arab zone: white domed houses and a minaret, a dhow mast, dunes
  isle(scene, 'c16_g_isle_arab', ({ R, E, A }) => {
    for (const [x, y, w, h, d] of [[32, 36, 14, 8, 6], [52, 34, 18, 10, 7], [74, 37, 12, 7, 5]]) {
      R('#efe4c8', x, y, w, h); R('#fffaf0', x, y, 1, h); R('#c4b08c', x + w - 3, y, 3, h); R('#9a8664', x, y + h - 1, w, 1);
      E('#e8dcc0', x + w / 2, y, d, d * 0.8); E('#fffaf0', x + w / 2 - 2, y - 2, d * 0.6, d * 0.5); R('#2f6a8a', x + w / 2 - 1, y - d - 2, 2, 3);
      R('#3a2a24', x + 3, y + 3, 2, h - 3);
    }
    R('#f4ecd8', 85, 18, 4, 24); R('#fffaf0', 85, 18, 1, 24); R('#c4b08c', 88, 18, 1, 24); R('#2f6a8a', 84, 14, 6, 4); R('#e8c060', 86, 10, 2, 4);
    A('#0a2c20', 0.3, 90, 40, 12, 2);
    palm({ R, E, A }, 24, 44, -1, 16);
    R('#3a2416', 99, 28, 1, 18); R('#f4f1e8', 99, 28, 8, 8); R('#c0b8a0', 104, 30, 3, 6);                 // a dhow's mast and sail drying
  });
  // India: laterite houses with red tile, spice heaps, palms
  isle(scene, 'c16_g_isle_india', p => {
    const { R, E, A } = p;
    house(p, 28, 33, 14, 11, '#c4623a', '#8a3a2c'); house(p, 48, 31, 18, 13, '#e8c88a', '#a8442c'); house(p, 72, 35, 13, 9, '#c4623a', '#7a2c24');
    for (const [x, c] of [[24, '#c8262c'], [88, '#e8a02c'], [92, '#6a8a2a']]) { E(sh(c, -1), x + 1, 48, 6, 3); E(c, x, 47, 6, 3.4); E(sh(c, 1.2), x - 2, 45.5, 3, 1.6); }
    palm(p, 20, 46, 1, 22); palm(p, 100, 44, -1, 18); palm(p, 62, 30, 1, 12);
    R('#3a2418', 55, 12, 1, 18); R('#e8a02c', 56, 12, 6, 3); R('#c8262c', 56, 15, 6, 2);
  });
  // China: a pagoda, pines and a red-railed pier
  isle(scene, 'c16_g_isle_china', p => {
    const { R, E, A } = p;
    R('#c8a468', 40, 42, 30, 2); R('#a88848', 40, 44, 30, 1);
    for (let t = 0; t < 3; t++) {
      const y = 36 - t * 9, w = 24 - t * 5, x = 56 - w / 2;
      R('#c8262c', x + 3, y - 6, w - 6, 7); R('#fff0a0', x + 3, y - 6, 1, 7); R('#7a1f1c', x + w - 6, y - 6, 3, 7);
      R('#d8a830', x - 2, y - 8, w + 4, 3); R('#f4d060', x - 2, y - 8, w + 4, 1); R('#8a6418', x - 2, y - 5, w + 4, 1); R('#d8a830', x - 4, y - 9, 3, 1); R('#d8a830', x + w + 1, y - 9, 3, 1);
      A('#0a2c20', 0.3, x + w, y - 4, 4, 4);
    }
    R('#d8a830', 55, 3, 2, 8); R('#f4d060', 55, 3, 1, 8);
    for (const [x, y] of [[26, 44], [90, 42], [96, 46]]) { R('#4a3220', x, y - 8, 2, 8); E('#1c4a30', x + 1, y - 12, 5, 4); E('#2c6a40', x, y - 14, 4, 3); E('#3c8a52', x - 1, y - 15, 2.5, 1.5); }
    for (let x = 76; x < 108; x += 4) R('#c8262c', x, 41, 1, 4); R('#c8262c', 76, 41, 32, 1); R('#8a6a3c', 74, 45, 36, 2);
  });
}

// ---------------------------------------------------------------- the harbor gate sea

function harborSea(scene) {
  tex(scene, 'c16_g_harbor_sea', GAME.w, GAME.h, ({ R, A, E, w, h }) => {
    const HZ = 22;
    // dusk over Nagasaki: indigo above, rose and amber low behind the hills
    bands(R, 0, 0, w, HZ, ['#2a2a62', '#4a4478', '#8a5a88', '#d07a82', '#f4a070', '#ffc888']);
    E('#ffe0a0', 330, HZ, 30, 10, 0.2); E('#fff0c0', 330, HZ + 1, 10, 6, 0.85);
    for (let i = 0; i < 28; i++) A('#ffffff', 0.35 + hash(i, 1, 1) * 0.4, hash(i, 2, 1) * w, hash(i, 3, 1) * 8, 1, 1);
    // two ridges of hills, the far one pale, the near one dark and dotted with lamps
    for (let x = 0; x < w; x++) {
      const far = Math.round(5 + Math.sin(x / 31 + 1) * 3 + Math.sin(x / 11) * 1.2), near = Math.round(3 + Math.sin(x / 19 + 4) * 2.4 + Math.sin(x / 7) * 0.8);
      R('#5a4a80', x, HZ - far, 1, far); R('#2a2448', x, HZ - near, 1, near);
      if (near > 2 && hash(x, 7, 5) > 0.93) R('#ffc060', x, HZ - near + 2, 1, 1);
    }
    // water, with the sunset road breaking up on it
    bands(R, 0, HZ, w, h - HZ, ['#4a5a98', '#3c5088', '#324278', '#28366a', '#1e2c5c', '#16224c'], 0.1);
    for (let j = 0; j < h - HZ; j++) { const wd = 5 + j * 0.45; for (let k = 0; k < wd; k++) if (hash(k, j, 6) > 0.52 + j / 380) A(j % 3 ? '#ffb888' : '#ffe0b0', 0.5 - j / 420, 330 + (k - wd / 2) * 1.6 + Math.sin(j / 2) * 2, HZ + j, 2, 1); }
    for (let i = 0; i < 170; i++) {
      const j = Math.floor(Math.pow(hash(i, 1, 9), 0.85) * (h - HZ - 6)) + 3, y = HZ + j, l = 3 + Math.floor(j / 9 + hash(i, 3, 9) * 4), x = Math.floor(hash(i, 2, 9) * (w - l));
      A('#a8b8e8', 0.14 + j / 360, x + 1, y, l - 2, 1); A('#080e28', 0.3, x + 2, y + 1, l - 2, 1);
    }
    A('#ffe0b0', 0.3, 0, HZ, w, 1); A('#04061a', 0.2, 0, h - 14, w, 14);

    // ---- the shore of Japan on the left, three lanes: Deshima, the town quay, open water
    const wood = (x, y, ww, hh) => { R('#5a3a24', x, y, ww, hh); R('#8a6440', x, y, ww, 1); for (let i = 0; i < ww; i += 4) R('#3a2416', x + i, y + 1, 1, hh - 1); R('#1a0c10', x, y + hh, ww, 1); };
    const tiled = (x, y, ww, hh) => {   // a dark tiled roof with upturned eaves
      R('#2c3448', x, y, ww, hh); R('#4a5a78', x, y, ww, 1);
      for (let j = 2; j < hh; j += 2) for (let i = (j % 4 ? 0 : 1); i < ww; i += 2) R('#1c2234', x + i, y + j, 1, 1);
      R('#1c2234', x - 1, y + hh - 1, ww + 2, 1); R('#2c3448', x - 2, y + hh - 2, 2, 1); R('#2c3448', x + ww, y + hh - 2, 2, 1);
    };
    const lamp = (x, y) => { E('#ffb860', x, y, 5, 5, 0.25); R('#ffd890', x - 1, y - 1, 3, 3); R('#c8262c', x - 1, y - 2, 3, 1); };
    // town quay (lane 2, local y ~73): houses, a stone wall and a wooden wharf
    E('#0c1430', 70, 92, 80, 8, 0.4);
    R('#3a3a4a', 0, 78, 148, 14); R('#5a5a6e', 0, 78, 148, 2); R('#2a2a38', 0, 90, 148, 2);
    for (let x = 0; x < 148; x += 7) R('#2a2a38', x + (x % 14 ? 2 : 0), 80, 1, 10);
    for (const [x, ww, hh, wall] of [[2, 22, 18, '#e8dcc0'], [28, 16, 24, '#d8ccb0'], [48, 26, 17, '#efe4c8'], [78, 18, 22, '#d8ccb0'], [100, 24, 16, '#e8dcc0'], [128, 16, 20, '#d8ccb0']]) {
      const y = 78 - hh;
      A('#080a1c', 0.35, x + ww, y + 4, 7, hh - 4);
      R(wall, x, y, ww, hh); R(sh(wall, 0.8), x, y, 1, hh); R(sh(wall, -1.1), x + ww - 3, y, 3, hh); R('#3a2a24', x, y + hh / 2 | 0, ww, 1); R('#3a2a24', x + (ww >> 1), y, 1, hh);
      for (let i = 4; i < ww - 5; i += 8) { R('#2a1c1c', x + i, y + hh - 9, 4, 6); R('#ffc878', x + i + 1, y + hh - 8, 2, 4); }
      tiled(x - 1, y - 5, ww + 2, 6);
    }
    lamp(26, 66); lamp(98, 68); lamp(126, 66);
    wood(120, 88, 30, 4); for (const x of [124, 136, 146]) R('#2a1810', x, 92, 2, 6);
    // Deshima (lane 1, local y ~30): the fan-shaped island of the Dutch, with long warehouses and a flagpole
    E('#0c1430', 60, 46, 70, 8, 0.4);
    for (let j = 0; j < 30; j++) { const half = 16 + j * 2.2; if (half > 70) break; R('#5a5a6e', 74 - half, 14 + j, half * 2, 1); }
    for (let j = 0; j < 27; j++) { const half = 14 + j * 2.2; R('#8a8470', 74 - half, 16 + j, half * 2, 1); }
    R('#3a3a4a', 8, 42, 132, 3); R('#5a5a6e', 8, 42, 132, 1);
    for (const [x, ww] of [[20, 38], [70, 44], [118, 22]]) {
      const y = 24;
      A('#080a1c', 0.3, x + ww, y + 4, 6, 14); R('#efe4c8', x, y + 4, ww, 14); R('#fffaf0', x, y + 4, ww, 1); R('#b8ac90', x + ww - 3, y + 4, 3, 14); R('#3a2a24', x, y + 10, ww, 1);
      for (let i = 4; i < ww - 4; i += 6) { R('#2a1c1c', x + i, y + 12, 3, 5); R('#ffc878', x + i, y + 13, 2, 3); }
      tiled(x - 1, y - 2, ww + 2, 7);
    }
    R('#3a2416', 108, 4, 2, 26); R('#fff0c0', 108, 4, 1, 26);
    R('#e8802e', 110, 4, 11, 3); R('#f4f1e8', 110, 7, 11, 3); R('#2f5fa8', 110, 10, 11, 3);
    lamp(60, 36); lamp(116, 38);
    wood(100, 44, 36, 3); R('#8a6440', 100, 44, 36, 1);                                          // the bridge to the town
    // open water, lane 3: a few buoys and a pale line where the shallows end
    for (const [x, y] of [[20, 112], [108, 124]]) { R('#c8262c', x, y, 3, 3); R('#f4f1e8', x, y + 2, 3, 1); R('#2a1810', x + 1, y - 2, 1, 2); }
    A('#a8b8e8', 0.25, 0, 98, 148, 1); A('#08102a', 0.25, 0, 99, 148, 3);
    // the gold line where the shore ends and the gate boom begins
    for (const x of [148, 149]) A('#04061a', 0.3, x, 14, 1, 120);
  }, { noLine: true });
  // the boom across the bay: a rope of buoys between two watch posts, with lanterns
  tex(scene, 'c16_g_boom', 22, 132, ({ R, A, E }) => {
    for (const y of [0, 116]) {
      A('#04061a', 0.35, 12, y + 10, 8, 4);
      R('#5a3a24', 7, y, 8, 14); R('#8a6440', 7, y, 2, 14); R('#3a2416', 13, y, 2, 14);
      R('#2c3448', 4, y - 3, 14, 4); R('#4a5a78', 4, y - 3, 14, 1); R('#2c3448', 3, y - 1, 2, 1); R('#2c3448', 17, y - 1, 2, 1);
      E('#ffb860', 11, y + 5, 6, 6, 0.28); R('#ffd890', 10, y + 4, 3, 4); R('#c8262c', 10, y + 3, 3, 1);
    }
    for (let y = 16, i = 0; y < 114; y += 9, i++) {
      A('#04061a', 0.3, 13, y + 4, 5, 3);
      E('#c8262c', 11, y + 2, 3, 3.6); E(i % 2 ? '#f4f1e8' : '#e8402c', 10, y + 1, 1.6, 2); R('#fff0e0', 9, y, 1, 1);
      R('#2a1810', 10, y + 5, 2, 4);
    }
  });
}

// ---------------------------------------------------------------- ships

// One painter for every hull: o = { hull, trim, masts:[x...], sail, ... }. Faces right; the waterline is row 34.
function vessel(scene, key, o) {
  tex(scene, key, 52, 46, p => {
    const { R, A, E } = p, wl = 34;
    E('#06182c', 26, wl + 3, 22, 3, 0.4);
    // masts and sails first, the hull overlaps their feet
    for (const [mx, sw, sh2] of o.masts) {
      const top = wl - 9 - sh2 - 3;
      R('#3a2416', mx, top - 2, 1, sh2 + 12); R('#6a4a30', mx, top - 2, 1, sh2 + 12);
      for (let t = 0; t < o.tiers; t++) {
        const th = Math.floor(sh2 / o.tiers), y0 = top + t * (th + 1), x0 = mx - Math.floor(sw / 2);
        const sailCol = o.sail;
        for (let j = 0; j < th; j++) {
          const bulge = Math.round(Math.sin(j / th * Math.PI) * 1.4), a = x0 - (o.lateen ? 0 : bulge * 0.5), b = x0 + sw + bulge;
          const inset = o.lateen ? Math.floor((th - j) / th * sw * 0.55) : 0;
          for (let i = a + inset; i < b; i++) {
            const f2 = (i - a) / (b - a);
            R(f2 < 0.3 ? sh(sailCol, 0.7) : f2 > 0.72 ? sh(sailCol, -0.9) : sailCol, i, y0 + j, 1, 1);
          }
          if (o.batten && j % 3 === 2) R(sh(sailCol, -1.6), a + inset, y0 + j, b - a - inset, 1);
          else if (!o.batten && j % 5 === 4) A(sh(sailCol, -1.6), 0.5, a + inset, y0 + j, b - a - inset, 1);
        }
        R(sh(sailCol, -1.6), x0, y0 + th, sw + 1, 1); R('#3a2416', x0 - 1, y0 - 1, sw + 3, 1);
        if (o.emblem && t === o.tiers - 1 || (o.emblem && o.tiers === 1)) o.emblem(p, mx, y0, sw, th);
      }
      if (o.flag) o.flag.forEach((c, i) => { R(c, mx + 1, top - 2 + i * 2, 7, 2); R(sh(c, -1), mx + 4, top - 2 + i * 2 + 1, 4, 1); });
    }
    // hull: curved sheer, lit top rail, plank lines, a trim stripe, dark waterline
    for (let j = 0; j < 10; j++) {
      const l = 6 + Math.round(j * 0.5), r = 45 - Math.round(j * 0.55) + (j < 3 ? 2 : 0), y = wl - 9 + j;
      R(o.hull, l, y, r - l, 1);
      R(sh(o.hull, 0.6), l, y, 3, 1); R(sh(o.hull, -0.8), r - 6, y, 6, 1);
      if (j % 3 === 2) R(sh(o.hull, -1.1), l + 1, y, r - l - 2, 1);
    }
    R(sh(o.hull, 1.2), 6, wl - 9, 40, 1); R(o.trim, 7, wl - 6, 38, 1); R(sh(o.trim, -1), 8, wl - 5, 36, 1);
    R(sh(o.hull, -1.8), 11, wl, 32, 1); R('#0a1c30', 12, wl + 1, 30, 1);
    if (o.castle) { R(o.hull, 6, wl - 14, 9, 6); R(sh(o.hull, 1), 6, wl - 14, 9, 1); R(o.trim, 6, wl - 11, 9, 1); R('#1a1018', 9, wl - 12, 2, 2); }
    if (o.beak) { R(o.hull, 45, wl - 10, 3, 2); R(o.trim, 46, wl - 10, 4, 1); }
    for (const x of [16, 24, 32]) if (o.ports) R('#120a18', x, wl - 4, 3, 2);
    // bow wave and a trail of foam behind
    A('#f0fbff', 0.8, 43, wl - 1, 6, 1); A('#d8f4ee', 0.7, 41, wl + 1, 8, 1); A('#d8f4ee', 0.5, 3, wl + 1, 9, 1); A('#ffffff', 0.35, 0, wl + 2, 7, 1);
  });
}

const star = (p, mx, y, sw, th) => { const { R } = p; for (let i = 0; i < Math.min(th, sw) - 2; i++) { R('#c8262c', mx - sw / 2 + 2 + i, y + 2 + i, 2, 1); R('#c8262c', mx + sw / 2 - 2 - i, y + 2 + i, 2, 1); } };
const cross = col => (p, mx, y, sw, th) => { const { R } = p; R(col, mx - 1, y + 1, 3, th - 2); R(col, mx - 4, y + th / 2 - 1, 9, 3); };
const disc = (p, mx, y, sw, th) => { const { E } = p; E('#22202e', mx, y + th / 2, 4.5, 4.5); E('#3a3a4a', mx - 1, y + th / 2 - 1, 2, 2); };

function ships(scene) {
  const D = '#e8802e', Wt = '#f4f1e8', B = '#2f5fa8';
  vessel(scene, 'c16_g_ship_trader',  { hull: '#6a3e24', trim: '#e8b84a', masts: [[27, 18, 18]], tiers: 1, sail: '#efe4c8', lateen: true, flag: ['#2f6a8a', '#e8b84a'], beak: true });
  vessel(scene, 'c16_g_ship_dutch',   { hull: '#2a2a3e', trim: Wt, masts: [[18, 14, 15], [33, 14, 15]], tiers: 2, sail: '#ece2c8', flag: [D, Wt, B], ports: true });
  vessel(scene, 'c16_g_ship_chinese', { hull: '#8a3a2a', trim: '#e8b84a', masts: [[17, 12, 19], [31, 14, 22]], tiers: 1, sail: '#c4623a', batten: true, flag: ['#c8262c', '#e8b84a'], beak: true });
  vessel(scene, 'c16_g_ship_portuguese', { hull: '#4a2c20', trim: '#2f7a46', masts: [[20, 15, 16], [34, 14, 14]], tiers: 2, sail: '#f4f1e8', emblem: cross('#c8262c'), flag: ['#2f7a46', '#c8262c'], castle: true, ports: true });
  vessel(scene, 'c16_g_ship_spanish', { hull: '#5a3a24', trim: '#e8b84a', masts: [[20, 15, 16], [34, 14, 14]], tiers: 2, sail: '#f4e0a0', emblem: star, flag: ['#e8b84a', '#c8262c', '#e8b84a'], castle: true, ports: true });
  vessel(scene, 'c16_g_ship_english', { hull: '#4a1e22', trim: Wt, masts: [[18, 14, 15], [33, 14, 15]], tiers: 2, sail: '#ece8dc', emblem: cross('#c8262c'), flag: [Wt, '#c8262c', Wt], ports: true });
  vessel(scene, 'c16_g_ship_japanese', { hull: '#2a2630', trim: '#e8b84a', masts: [[26, 22, 17]], tiers: 1, sail: '#e4d8b8', emblem: disc, flag: ['#c8262c', '#e8b84a'], beak: true });
}

// a parchment speech bubble with a gold rim and a tail, 100 x 42
function bubble(scene) {
  tex(scene, 'c16_g_bubble', 100, 42, ({ R, A }) => {
    A('#04141e', 0.35, 3, 4, 96, 32);
    R('#e8b84a', 1, 0, 98, 34); R('#2a1a30', 2, 1, 96, 32); R('#3a2644', 2, 1, 96, 12); R('#4a3458', 2, 1, 96, 1);
    R('#8a5a22', 1, 33, 98, 1); R('#ffe6a0', 1, 0, 98, 1);
    for (let j = 0; j < 7; j++) { R('#e8b84a', 46 + j, 34 + j, 9 - j * 2 > 0 ? 9 - j * 2 : 1, 1); R('#2a1a30', 47 + j, 34 + j, Math.max(0, 7 - j * 2), 1); }
  }, { noLine: true });
}

export function paintGameArt(scene) {
  bubble(scene);
  monsoonSea(scene); monsoonIsles(scene); harborSea(scene); ships(scene);
}

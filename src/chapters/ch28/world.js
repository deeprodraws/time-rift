// Chapter 23's own ground, walls, light and weather.
//
// Every place is built in layers, back to front:
//   1. the ground: one painted picture per place. Paths, plazas, roads and
//      water sit at different heights, so a raised pavement has a lit rim, a
//      dark kerb face and a soft shadow at its foot. Flat things (leaflets,
//      ballots, dust) are painted into it. Every building, wall and prop
//      throws a real cast shadow, made from its own outline and laid along the
//      ground away from the sun, and the ground darkens where it meets a wall.
//   2. walls and buildings, depth sorted with the people so you walk behind
//      and in front of them.
//   3. the light: a darkness picture over the whole place with holes where
//      lamps, fires, neon and lit windows shine, and a coloured glow added on
//      top. Lit windows stay bright because they are found in the pictures.
//   4. a colour grade for the mood of each place.
//   5. foreground pieces (banyan roots, wires, palm fronds, crowds) drifting past the
//      lens a little faster than the world, so the eye reads depth.
import { tex, sh, hash } from './art.js';
import { BUILDINGS } from './buildings.js';
import { HOUSE } from './houses.js';
import { tex as fine } from '../../core/paintkit.js';
import { TILE } from '../../core/tiles.js';
import { W, H } from '../../config.js';

const T = TILE;
const ADD = 1, MULTIPLY = 2;   // Phaser.BlendModes
// Only for preview pictures: flat turns off height, shadows, light and grade,
// to show the difference they make. The game never sets it.
export const PREVIEW = { flat: false };
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

// ---------------------------------------------------------------- the look of each place

// map char -> [colour, pattern, height]. Height 0 is a road, a field or a
// dirt track, 1 a pavement or yard, 2 a raised lawn or parade ground, -1
// water below a bank.
const GROUND = {
  delhi: { '.': ['#c8a888', 'flag', 1], ',': ['#b4a490', 'kerb', 1], ':': ['#46423f', 'asphalt', 0], g: ['#5a7e32', 'grass', 2], f: ['#6e5630', 'field', 0], '~': ['#3a6a62', 'water', -1] },
  megacity: { m: ['#5c4a38', 'churn', 0], '~': ['#3a4a34', 'water', -1], v: ['#6a543e', 'plank', 0], ':': ['#3a3a40', 'asphalt', 0], ',': ['#7a7a80', 'kerb', 1], '.': ['#6c6a6a', 'slab', 1] },
  accra: { g: ['#4a7a2c', 'grass', 1], '.': ['#a8583a', 'laterite', 0], _: ['#b0a48c', 'parade', 2], a: ['#d8c49a', 'sand', 0], '~': ['#24687a', 'water', -1] },
  cairo: { ',': ['#c8ae86', 'pave', 1], '.': ['#4a4440', 'asphalt', 0], v: ['#8a8278', 'slab', 0], '~': ['#2a5a6a', 'water', -1] },
  tehran: { '=': ['#a87a58', 'brickfloor', 1], '.': ['#8a8278', 'pave', 1], ',': ['#8a8a8a', 'kerb', 1], ':': ['#3a3838', 'asphalt', 0] },
  southafrica: { g: ['#a08c4a', 'grass', 1], '.': ['#a46a48', 'laterite', 0], ',': ['#c4a87a', 'sand', 1] },
};

// the sun for cast shadows: [sideways lean, how flat, strength, shadow colour]
const SUN = {
  delhi: [0.85, 0.5, 0.5, '#3a1410'],          // late afternoon, long warm shadows
  megacity: [0.5, 0.42, 0.44, '#06041a'],      // night under sodium and neon
  accra: [0.62, 0.45, 0.44, '#0a0a2a'],        // blue evening of a festival
  cairo: [0.95, 0.55, 0.48, '#2a0a18'],        // sunset over the Nile, long and violet
  tehran: [0.45, 0.4, 0.46, '#000000'],        // night, fires and lamps
  southafrica: [1.05, 0.6, 0.46, '#1a1a40'],   // first light of dawn, longest of all
};

// how dark it is: [colour of the dark, amount]
const NIGHT = {
  delhi: ['#2a1030', 0.16],
  megacity: ['#060a1e', 0.55],
  accra: ['#0a1238', 0.4],
  cairo: ['#2a0a20', 0.24],
  tehran: ['#08040c', 0.58],
  southafrica: ['#1a1438', 0.3],
};

// the colour grade: [multiply over everything, sky colour at the top, sky strength]
const GRADE = {
  delhi: [0xffe4c4, 0xff9a50, 0.26],
  megacity: [0xc8d0ff, 0x2a1a5a, 0.32],
  accra: [0xdcd8ff, 0xff7a50, 0.28],
  cairo: [0xffd8b8, 0xff8040, 0.32],
  tehran: [0xffd0c0, 0x3a0a0a, 0.32],
  southafrica: [0xffe0d0, 0xffb080, 0.32],
};

// things that shine: sprite -> [[dx, dy, radius, colour, strength]]
const LIGHTS = {
  c28_lamp: [[0, -45, 20, '#ffb860', 0.75], [0, 0, 62, '#ffa040', 0.6, 0.6]],
  c28_fire: [[0, -6, 58, '#ff8a3a', 1]],
  c28_cinema: [[0, -34, 70, '#ffd060', 0.7], [0, 4, 50, '#ff9a3a', 0.6]],
  c28_parliament: [[0, -24, 84, '#ffe0b0', 0.45]],
  c28_bungalow: [[0, -14, 40, '#ffc070', 0.5]],
  c28_booth: [[0, -14, 34, '#ffd890', 0.55]],
  c28_hotel: [[0, -20, 64, '#ffd090', 0.3]],
  c28_highrise: [[0, -10, 56, '#ffd090', 0.2]],
  c28_billboard: [[0, -56, 54, '#ff4a90', 0.55]],
  c28_ration: [[0, -12, 42, '#ffd070', 0.65]],
  c28_shack1: [[0, -8, 28, '#ff9a40', 0.55]],
  c28_shack2: [[0, -8, 28, '#ff9a40', 0.55]],
  c28_shack3: [[0, -8, 28, '#ff9a40', 0.55]],
  c28_partyhall: [[0, -22, 74, '#ffd070', 0.65]],
  c28_buying: [[0, -12, 42, '#ffc070', 0.55]],
  c28_jail: [[0, -52, 32, '#d0d8ff', 0.35]],
  c28_statue: [[0, -30, 46, '#fff0d0', 0.45]],
  c28_palace: [[0, -30, 74, '#ffe0a0', 0.45]],
  c28_mosque: [[0, -20, 54, '#ffd890', 0.5]],
  c28_clinic: [[0, -14, 38, '#e8f0ff', 0.45]],
  c28_factory: [[0, -22, 52, '#ffb060', 0.5]],
  c28_bakery: [[-18, -26, 46, '#ffc070', 0.7]],
  c28_mosque_ir: [[0, -22, 58, '#ffd890', 0.45]],
  c28_teahouse: [[0, -14, 58, '#ffb060', 0.8]],
  c28_stall: [[0, -12, 30, '#ffb060', 0.6]],
  c28_fountain: [[0, -6, 32, '#a0d0ff', 0.3]],
  c28_truck: [[18, -8, 30, '#fff0c0', 0.5]],
  c28_oilsign: [[0, -22, 30, '#ffe060', 0.45]],
  c28_school: [[0, -22, 48, '#ffd890', 0.45]],
  c28_house: [[0, -8, 26, '#ffb060', 0.5]],
  c28_headframe: [[-5, -122, 22, '#ff6a4a', 0.55]],
};

// wall kinds: [height of the front face, face colour, top colour, style]
const WALLS = {
  sandstone: [26, '#a8584a', '#c89a78', 'sandstone'], fence: [10, '#6a4a30', '#8a6a48', 'fence'],
  tin: [16, '#7a7a80', '#8a8a90', 'tin'], mudwall: [18, '#a8603e', '#b8a070', 'adobe'],
  cairo: [28, '#c8b08a', '#b8a080', 'cairo'], bazaar: [24, '#9a6a4a', '#b88a62', 'bazaar'],
  brick: [26, '#7a4a3a', '#5a4448', 'brick'],
};

// ---------------------------------------------------------------- ground

function paintTile(p, look, ch, tx, ty) {
  const { R, A, E } = p;
  const [col, pat] = look[ch];
  const x = tx * T, y = ty * T, n = (i, s = 0) => hash(tx * 31 + i, ty * 17 + s, 5);
  // broad soft patches of lighter and darker ground, then fine grit
  const big = hash(tx >> 2, ty >> 2, 9) - 0.5, mid = hash(tx >> 1, ty >> 1, 4) - 0.5;
  R(sh(col, big * 0.6 + mid * 0.3), x, y, T, T);
  for (let i = 0; i < 22; i++) R(sh(col, i % 2 ? -0.5 : 0.4), x + (n(i) * T | 0), y + (n(i, 5) * T | 0), 1, 1);
  const dark = sh(col, -0.9), lite = sh(col, 0.6);
  if (pat === 'flag' || pat === 'kerb') {
    // one big worn slab per tile, rows staggered, joints soft
    const off = ty % 2 ? 8 : 0;
    R(sh(col, (hash(tx * 2 + (off ? 1 : 0), ty, 12) - 0.5) * 0.5), x, y, T, T);
    A('#0c0a14', 0.32, x, y + 15, T, 1); A('#0c0a14', 0.32, x + (off ? 7 : 15), y, 1, 15);
    A('#ffffff', 0.06, x, y, T, 1);
    if (n(3, 3) < 0.14) A('#0c0a14', 0.18, x + 3 + (n(4, 4) * 6 | 0), y + 6, 5, 3);   // a stain
    if (n(5, 5) < 0.1) { A('#0c0a14', 0.3, x + 4, y + 4, 1, 3); A('#0c0a14', 0.3, x + 5, y + 7, 3, 1); }   // a crack
  } else if (pat === 'asphalt') {
    for (let i = 0; i < 14; i++) R(sh(col, n(i, 21) - 0.5), x + (n(i, 22) * T | 0), y + (n(i, 23) * T | 0), 2, 1);
    if (n(1, 30) < 0.16) { E(sh(col, -0.6), x + 8, y + 9, 6, 3); A('#8a9ab8', 0.18, x + 4, y + 8, 7, 1); }   // a puddle that shines
  } else if (pat === 'cobble') {
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
      const cx = x + i * 4 + (j % 2) * 2, cy = y + j * 4;
      R(sh(col, n(i + j * 4, 1) - 0.4), cx, cy, 3, 3); R(lite, cx, cy, 2, 1); R(dark, cx, cy + 3, 4, 1);
    }
  } else if (pat === 'pave') {
    for (let j = 0; j < T; j += 8) for (let i = 0; i < T; i += 8) { R(dark, x + i, y + j + 7, 8, 1); R(dark, x + i + 7, y + j, 1, 8); R(lite, x + i, y + j, 7, 1); }
  } else if (pat === 'slab') {
    R(dark, x, y + 15, T, 1); R(dark, x + 15, y, 1, T); R(lite, x, y, 15, 1); R(lite, x, y, 1, 15);
    if (n(2, 2) < 0.2) R(dark, x + 4, y + 5, 6, 1);   // a crack
  } else if (pat === 'parade') {
    for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { const c = (i + j + tx + ty) % 2 ? sh(col, -0.5) : sh(col, 0.3); R(c, x + i * 8, y + j * 8, 8, 8); R(sh(c, 0.7), x + i * 8, y + j * 8, 8, 1); R(sh(c, -0.8), x + i * 8, y + j * 8 + 7, 8, 1); }
  } else if (pat === 'sand') {
    for (let i = 0; i < 26; i++) R(sh(col, i % 2 ? -0.8 : 0.8), x + (n(i, 11) * T | 0), y + (n(i, 12) * T | 0), 1, 1);
    if (n(3, 7) < 0.3) { R(lite, x + (n(3) * 6 | 0), y + 4, 7, 1); R(dark, x + (n(4) * 6 | 0), y + 11, 6, 1); }
    if (n(5, 9) < 0.08) { E('#5a4a2a', x + 8, y + 10, 3, 1.5); R('#7a8a3a', x + 7, y + 7, 1, 3); R('#8a9a4a', x + 9, y + 8, 1, 2); }   // a tuft
  } else if (pat === 'field') {
    // furrows of young maize, rows lit on one side
    for (let j = 1; j < T; j += 4) { R('#4a3418', x, y + j + 2, T, 2); R(lite, x, y + j, T, 1); }
    for (let i = 2; i < T; i += 5) { const h = 3 + (n(i, 40) * 3 | 0); R('#5a7a2a', x + i, y + 8 - h, 1, h + 2); R('#8aaa40', x + i + 1, y + 7 - h, 1, 2); R('#5a7a2a', x + i - 1, y + 9, 3, 1); }
  } else if (pat === 'rail' || pat === 'snowrail') {
    if (pat === 'rail') for (let i = 0; i < 24; i++) R(sh(col, i % 2 ? -0.8 : 0.7), x + (n(i, 51) * T | 0), y + (n(i, 52) * T | 0), 1, 1);
    for (let i = 1; i < T; i += 5) { R('#3a2a20', x + i, y + 1, 3, 14); R('#6a503a', x + i, y + 1, 1, 14); }
    for (const j of [3, 11]) { R('#b8bcc4', x, y + j, T, 1); R('#50545e', x, y + j + 1, T, 2); }
    if (pat === 'snowrail') for (let i = 0; i < 4; i++) A('#ffffff', 0.7, x + (n(i, 60) * 12 | 0), y + 5 + (i % 2) * 7, 4, 2);
  } else if (pat === 'plank') {
    for (let j = 0; j < T; j += 4) { R(sh(col, (n(j, 2) - 0.5) * 1.2), x, y + j, T, 3); R(lite, x + 1, y + j, 12, 1); R(dark, x, y + j + 3, T, 1); R('#22181a', x + 2, y + j + 1, 1, 1); R('#22181a', x + 13, y + j + 1, 1, 1); }
  } else if (pat === 'mud' || pat === 'churn') {
    for (let i = 0; i < (pat === 'churn' ? 5 : 2); i++) { const bx = x + (n(i, 4) * 11 | 0), by = y + (n(i, 6) * 12 | 0); R(dark, bx, by + 1, 5, 2); R(dark, bx + 1, by + 3, 3, 1); R(lite, bx, by, 4, 1); }
    if (n(2, 9) < 0.12) { A('#8a9aa8', 0.5, x + 3, y + 6, 9, 3); A('#d0dce4', 0.55, x + 4, y + 6, 4, 1); }
    if (pat === 'mud' && n(4, 4) < 0.1) { R('#8a6a4a', x + 2, y + 12, 12, 2); R('#a8885a', x + 2, y + 12, 12, 1); }   // a dropped plank
  } else if (pat === 'snow') {
    R(sh(col, big * 0.3), x, y, T, T);
    for (let i = 0; i < 10; i++) R(i % 3 ? '#ffffff' : '#c4cede', x + (n(i, 70) * T | 0), y + (n(i, 71) * T | 0), 2, 1);
    if (n(6, 6) < 0.18) { R('#a8b4c8', x + 3, y + 6, 2, 1); R('#a8b4c8', x + 7, y + 9, 2, 1); R('#a8b4c8', x + 11, y + 6, 2, 1); }   // footprints
  } else if (pat === 'ice') {
    R(sh(col, big * 0.4), x, y, T, T);
    for (let i = 0; i < 3; i++) A('#ffffff', 0.5, x + (n(i, 80) * 10 | 0), y + 2 + i * 5, 6, 1);
    if (n(1, 81) < 0.3) { p.L('#5a7a9a', x + 2, y + 3, x + 11, y + 12); }
  } else if (pat === 'grass') {
    // blades lit on top, darker clumps, now and then a small flower
    for (let i = 0; i < 18; i++) { const gx = x + (n(i, 90) * T | 0), gy = y + (n(i, 91) * T | 0), hh = 1 + (n(i, 92) * 3 | 0); R(sh(col, -0.7), gx, gy, 1, hh); R(sh(col, 0.7), gx, gy, 1, 1); }
    if (n(8, 94) < 0.14) E(sh(col, -0.45), x + 8, y + 9, 5, 2);
    if (n(7, 93) < 0.07) { R('#f4e2a0', x + 5, y + 7, 1, 1); R('#f8f4ec', x + 11, y + 3, 1, 1); }
  } else if (pat === 'laterite') {
    // red earth packed by feet and wheels
    for (let i = 0; i < 20; i++) R(sh(col, i % 2 ? -0.7 : 0.6), x + (n(i, 95) * T | 0), y + (n(i, 96) * T | 0), 1, 1);
    if (n(2, 97) < 0.3) { R(sh(col, 0.5), x, y + 4, T, 1); R(sh(col, -0.7), x, y + 5, T, 1); }   // a wheel rut
    if (n(3, 98) < 0.16) { const px = x + 3 + (n(4, 9) * 9 | 0); E(sh(col, -0.9), px + 1, y + 11, 2, 1); R('#d8c4a8', px, y + 9, 2, 1); }   // a pebble
  } else if (pat === 'brickfloor') {
    // old bazaar floor: bricks in staggered rows, worn smooth in the middle
    for (let j = 0; j < T; j += 4) {
      const o = (j / 4 + ty) % 2 ? 4 : 0;
      if (o) { R(sh(col, -0.1), x, y + j, 3, 3); R(dark, x + 3, y + j, 1, 3); }
      for (let i = o; i < T; i += 8) { R(sh(col, (n(i + j, 99) - 0.5) * 0.7), x + i, y + j, 7, 3); R(lite, x + i, y + j, 7, 1); R(dark, x + i + 7, y + j, 1, 3); }
      R(dark, x, y + j + 3, T, 1);
    }
  } else if (pat === 'water') {
    R(sh(col, -0.3 + big * 0.3), x, y, T, T);
    for (let i = 0; i < 4; i++) A(i % 2 ? '#a8d0d0' : '#0a2024', 0.45, x + (n(i, 15) * 9 | 0), y + 2 + i * 4, 6, 1);
  }
}

const isWall = ch => ch === 'X';
// what lies under a letter that is not ground (a door, a start mark, a wall):
// the ground to its left, else below, else the first kind of the place
function groundAt(rows, look, tx, ty) {
  const row = rows[ty] || '';
  let ch = row[tx];
  if (look[ch]) return ch;
  for (let k = tx - 1; k >= 0; k--) if (look[row[k]]) return row[k];
  for (let k = ty + 1; k < rows.length; k++) if (look[rows[k][tx]]) return rows[k][tx];
  return Object.keys(look)[0];
}

// The outline of a picture as a solid shape, for its cast shadow.
function silhouette(img) {
  const c = canvas(img.width, img.height), x = c.getContext('2d');
  x.drawImage(img, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#000'; x.fillRect(0, 0, img.width, img.height);
  return c;
}

// Lay a picture's shadow on the ground from its foot, away from the sun.
function castShadow(ctx, sil, footX, footY, shear, squash) {
  const h = sil.height;
  ctx.setTransform(1, 0, -shear, -squash, footX + shear * h, footY + squash * h);
  ctx.drawImage(sil, 0, 0);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}

function paintGround(S, id, c) {
  const key = 'c28_ground_' + id + (PREVIEW.flat ? '_flat' : '');
  if (S.textures.exists(key)) return key;
  const rows = S.world.areas[id].map, look = GROUND[id];
  const w = rows[0].length * T, h = rows.length * T;
  const [shear, squash, strength, shCol] = SUN[id];
  const lv = (tx, ty) => { const r = rows[ty]; if (!r || tx < 0 || tx >= r.length || isWall(r[tx])) return null; return look[groundAt(rows, look, tx, ty)][2]; };
  tex(S, key, w, h, p => {
    const { R, A, E, c: ctx } = p;
    for (let ty = 0; ty < rows.length; ty++) for (let tx = 0; tx < rows[ty].length; tx++) paintTile(p, look, groundAt(rows, look, tx, ty), tx, ty);

    if (PREVIEW.flat) {
      for (const [k, x, y, o] of c.decor || []) if (o && o.flat && S.textures.exists(k)) { const img = S.textures.get(k).getSourceImage(); ctx.drawImage(img, Math.round(x * T + 8 - img.width / 2), Math.round(y * T + 16 - img.height)); }
      return;
    }
    // Height: wherever the ground steps down, draw the step.
    for (let ty = 0; ty < rows.length; ty++) for (let tx = 0; tx < rows[ty].length; tx++) {
      const L = lv(tx, ty);
      if (L === null) continue;
      const col = look[groundAt(rows, look, tx, ty)][0], x = tx * T, y = ty * T;
      const below = lv(tx, ty + 1), right = lv(tx + 1, ty), left = lv(tx - 1, ty), above = lv(tx, ty - 1);
      if (look[groundAt(rows, look, tx, ty)][1] === 'kerb') {
        // granite kerbstones along the edge of a raised pavement
        const stone = (yy) => { R('#9a98a2', x, yy, T, 3); R('#b8b6c0', x, yy, T, 1); R('#5a5862', x, yy + 3, T, 1); R('#5a5862', x + (tx % 2 ? 7 : 15), yy, 1, 3); };
        if (below !== null && below < L) stone(y + T - 4);
        if (above !== null && above < L) stone(y);
      }
      if (below !== null && below < L) {
        const fh = (L - below) * 4 + (below < 0 ? 2 : 0), face = below < 0 ? sh('#7a7884', -0.6) : sh(col, -0.85);
        R(sh(col, 1.2), x, y + T - 1, T, 1);                                       // the lit rim
        R(face, x, y + T, T, fh);                                                  // the face of the kerb or bank
        if (below < 0) for (let i = (ty % 2) * 4; i < T; i += 8) R(sh(face, -0.8), x + i, y + T, 1, fh);   // blocks of the bank
        R(sh(face, 0.6), x, y + T, T, 1); R(sh(face, -1), x, y + T + fh - 1, T, 1);
        A(shCol, 0.42, x, y + T + fh, T, 2); A(shCol, 0.2, x, y + T + fh + 2, T, 3);   // its shadow
      }
      if (right !== null && right < L) { R(sh(col, -0.9), x + T - 1, y, 1, T); A(shCol, 0.3, x + T, y + 2, 3, T); }
      if (left !== null && left < L) R(sh(col, 0.9), x, y, 1, T);
      if (above !== null && above < L) { R(sh(col, 1), x, y, T, 1); A(shCol, 0.22, x, y - 2, T, 2); }
    }

    // painted lane marks down the middle of the big roads
    for (const [aid, ry] of [['delhi', 14], ['megacity', 13], ['tehran', 16], ['cairo', 13]]) {
      if (id !== aid) continue;
      for (let tx = 0; tx < rows[ry].length; tx++) if (look[rows[ry][tx]] && look[rows[ry][tx]][1] === 'asphalt' && tx % 2 === 0) A('#e8e0c8', 0.55, tx * T + 2, ry * T + (id === 'megacity' ? 15 : 7), 10, 2);
    }
    // Flat things are part of the ground.
    for (const [k, x, y, o] of c.decor || []) {
      if (!(o && o.flat) || !S.textures.exists(k)) continue;
      const img = S.textures.get(k).getSourceImage();
      ctx.drawImage(img, Math.round(x * T + 8 - img.width / 2 + ((o && o.dx) || 0)), Math.round(y * T + 16 - img.height));
    }

    // Cast shadows of every wall, building and prop, gathered on one sheet so
    // two shadows that overlap do not double up, then laid down soft.
    const sheet = canvas(w, h), sx = sheet.getContext('2d');
    for (const [kind, x, y, ww, hh] of c.walls || []) {
      const rise = WALLS[kind][0];
      // a wall is a box: its top face and its front face both throw shade
      sx.fillStyle = '#000';
      for (let j = 0; j <= rise; j += 2) sx.fillRect(x * T + shear * j, (y + hh) * T + squash * j - 1, ww * T, 2);
      sx.fillRect(x * T, y * T, ww * T, hh * T);
    }
    for (const [k, x, y, o] of c.decor || []) {
      if ((o && o.flat) || !S.textures.exists(k)) continue;
      const img = S.textures.get(k).getSourceImage();
      castShadow(sx, silhouette(img), Math.round(x * T + 8 - img.width / 2 + ((o && o.dx) || 0)), y * T + 16, shear, squash);
    }
    for (const def of c.people || []) { sx.beginPath(); sx.ellipse(def.at[0] * T + 8 + 4, def.at[1] * T + 15, 7, 2.5, 0, 0, 6.3); sx.fill(); }
    // the shadow colour, then soften the edge by laying it three times
    sx.globalCompositeOperation = 'source-in'; sx.fillStyle = shCol; sx.fillRect(0, 0, w, h);
    ctx.globalAlpha = strength * 0.55; ctx.drawImage(sheet, 0, 0);
    ctx.globalAlpha = strength * 0.25; ctx.drawImage(sheet, 1, 1); ctx.drawImage(sheet, -1, 0);
    ctx.globalAlpha = 1;

    // The ground darkens where it meets a wall or a building (light cannot reach in).
    for (const [, x, y, ww, hh] of c.walls || []) {
      A('#06040c', 0.35, x * T - 1, (y + hh) * T, ww * T + 2, 2); A('#06040c', 0.18, x * T - 2, (y + hh) * T + 2, ww * T + 4, 3);
      A('#06040c', 0.16, x * T - 3, y * T, 3, hh * T); A('#06040c', 0.2, (x + ww) * T, y * T, 3, hh * T);
    }
    for (const [k, x, y, o] of c.decor || []) {
      if ((o && o.flat) || !S.textures.exists(k)) continue;
      const iw = S.textures.get(k).getSourceImage().width;
      E('#06040c', x * T + 8, y * T + 15, iw * 0.5, 3, 0.4); E('#06040c', x * T + 8, y * T + 16, iw * 0.56, 5, 0.18);
    }

    // a slow wide falloff to the edges of the place, so the middle reads as near
    const edge = (x0, y0, ww, hh) => A('#06040c', 0.06, x0, y0, ww, hh);
    for (let i = 0; i < 5; i++) { edge(0, i * 6, w, 6); edge(0, h - (i + 1) * 6, w, 6); edge(i * 6, 0, 6, h); edge(w - (i + 1) * 6, 0, 6, h); }
  }, true);
  return key;
}

// ---------------------------------------------------------------- walls

function wallTexture(S, kind, ww, hh, top, seed) {
  const [baseRise, face, roof, style] = WALLS[kind];
  // the north edge of a place is a row of tall house fronts: the back layer
  const rise = top && ww > 2 && style !== 'iron' && style !== 'fence' && style !== 'scaffold' && style !== 'tin' ? baseRise + 22 : baseRise;
  const key = `c28_w_${kind}_${ww}x${hh}_${rise}_${seed}`;
  if (S.textures.exists(key)) return key;
  const w = ww * T, d = hh * T;
  const house = !top && ww > 1 && hh > 1 && HOUSE(kind, w, d + rise + 8, seed);   // a solid block inside the place is an ordinary house
  if (house) { fine(S, key, ...house); return key; }
  const n = (i, j = 0) => hash(i + seed * 13, j, 6);
  tex(S, key, w, d + rise, p => {
    const { R, A, E, L } = p;
    if (style === 'iron') {
      // iron railings along a canal: posts, two rails, spear tips, snow on top
      for (let x = 2; x < w; x += 4) { R('#1e1e26', x, d - 2, 1, rise + 2); R('#5a5a66', x, d - 4, 1, 2); }
      R('#2a2a34', 0, d, w, 2); R('#6a6a76', 0, d, w, 1); R('#2a2a34', 0, d + rise - 3, w, 2);
      if (kind === 'rail') for (let x = 0; x < w; x += 3) R('#f0f4fa', x, d - 1, 3, 1);
      return;
    }
    if (style === 'fence') {
      for (let x = 1; x < w; x += 4) { R(sh(face, n(x) - 0.5), x, d - 4, 3, rise + 4); R(sh(face, 0.8), x, d - 4, 1, rise + 4); R(sh(face, -1.2), x + 2, d - 4, 1, rise + 4); }
      R(sh(face, -0.6), 0, d + 1, w, 2); R(sh(face, -0.6), 0, d + rise - 4, w, 2);
      return;
    }
    if (style === 'scaffold') {
      for (let x = 0; x < w; x += 12) { R('#4a3a28', x, 0, 2, d + rise); R(sh('#8a6a48', 0.6), x, 0, 1, d + rise); L('#5a4a32', x, d, x + 12, d + rise - 1); }
      R('#8a6a48', 0, d - 2, w, 3); R(sh('#8a6a48', 1), 0, d - 2, w, 1); R('#8a6a48', 0, d + rise - 3, w, 3);
      return;
    }
    // the top face, lit at the top and left
    R(roof, 0, 0, w, d); R(sh(roof, 1), 0, 0, w, 1); R(sh(roof, 0.6), 0, 0, 1, d); R(sh(roof, -0.9), w - 2, 0, 2, d);
    for (let i = 0; i < w * d / 14; i++) R(sh(roof, n(i) - 0.5), n(i, 1) * (w - 2), n(i, 2) * (d - 2), 2, 1);
    if (style === 'hutong') {   // grey tiles in rows with a ridge
      for (let y = 2; y < d - 1; y += 3) { R(sh(roof, -0.8), 0, y, w, 1); for (let x = (y % 6 ? 1 : 3); x < w; x += 4) R(sh(roof, 0.6), x, y - 2, 2, 1); }
      R(sh(roof, -1.3), 0, d - 2, w, 2);
    } else if (style === 'adobe') {
      R(sh(roof, -0.6), 2, 2, w - 4, d - 4); R(sh(roof, 0.8), 2, d - 3, w - 4, 1);
      for (let x = 4; x < w - 3; x += 9) { R('#5a3a22', x, d - 1, 3, 3); R('#8a6a4a', x, d - 1, 3, 1); }   // roof beams poke out
    } else if (style === 'tin') {   // a tin roof weighed down with stones and old tyres
      for (let x = 1; x < w; x += 3) { R(sh(roof, 0.5), x, 0, 1, d); R(sh(roof, -0.6), x + 1, 0, 1, d); }
      for (let i = 0; i < w * d / 90; i++) A('#8a3a18', 0.5, n(i, 42) * (w - 6), n(i, 43) * (d - 4), 5, 3);
      for (let i = 0; i < w * d / 160; i++) { const sx = 3 + n(i, 44) * (w - 8), sy = 2 + n(i, 45) * (d - 6); if (i % 3) { E('#4a4a4e', sx, sy + 1, 2.5, 1.5); E('#8a8a8e', sx - 0.5, sy, 1.5, 1); } else { E('#1a1a1e', sx, sy, 3.5, 2.5); E(roof, sx, sy, 1.5, 1); } }
      R(sh(roof, -1.2), 0, d - 1, w, 1);
    } else if (style === 'brownstone' || style === 'brick' || style === 'concrete' || style === 'stone' || style === 'poster' || style === 'sandstone' || style === 'cairo' || style === 'bazaar') {
      R(sh(roof, -0.8), 2, 2, w - 4, 1); R(sh(roof, 0.6), 0, d - 2, w, 2);
      if (style === 'brownstone' && w > 20) for (let x = 6; x < w - 8; x += 22) { R('#4a2a24', x, 2, 6, 7); R('#2a1a1a', x - 1, 1, 8, 2); E('#8a8a94', x + 3, 0, 3, 2, 0.4); }   // chimneys
      if ((style === 'brownstone' || style === 'brick') && d >= 24) {
        // a flat tar roof seen from above: parapet, patches, a skylight, a water tank
        R(sh(roof, 0.9), 0, 0, w, 2); R(sh(roof, 0.9), 0, 0, 2, d); R(sh(roof, -0.4), 2, 2, w - 4, 1);
        for (let i = 0; i < w * d / 260; i++) A('#000000', 0.12, 4 + n(i, 20) * (w - 16), 6 + n(i, 21) * (d - 14), 6 + n(i, 22) * 8, 3 + n(i, 23) * 4);
        for (let x = 10; x < w - 14; x += 30) for (let y = 12; y < d - 10; y += 26) if (n(x, y) < 0.6) {
          const lit = n(x, y + 1) < 0.5;
          R('#2a2630', x - 1, y - 1, 10, 8); R(lit ? '#ffcf80' : '#3a4a5e', x, y, 8, 6); R(lit ? '#fff0c0' : '#5a6e88', x, y, 8, 1); R('#2a2630', x + 4, y, 1, 6);   // skylight
        }
        if (style === 'brownstone' && w >= 40 && d >= 32) {
          const tx = w - 22, ty = d - 30;
          for (const lx of [2, 12]) R('#2a1e1a', tx + lx, ty + 12, 2, 14);
          L('#2a1e1a', tx + 2, ty + 18, tx + 14, ty + 24);
          p.block('#7a5a3a', tx, ty, 16, 13); for (let k = 2; k < 16; k += 3) R(sh('#7a5a3a', -0.6), tx + k, ty + 2, 1, 11);
          R('#4a3a30', tx, ty + 4, 16, 1); R('#4a3a30', tx, ty + 9, 16, 1);
          E('#5a4a3a', tx + 8, ty, 9, 3); E('#8a7050', tx + 7, ty - 1, 5, 1.5); R('#3a2e28', tx + 7, ty - 4, 2, 3);   // a wooden water tank
        }
      }
    }
    // the front face: lit at the top edge, darker at the foot and to the right
    const F = d;
    R(face, 0, F, w, rise);
    for (let j = 0; j < rise; j++) A('#06040c', 0.012 * j, 0, F + j, w, 1);   // light fades down the wall
    A('#06040c', 0.22, w - Math.min(10, w >> 2), F, Math.min(10, w >> 2), rise); R(sh(face, 0.8), 0, F, 1, rise);
    R(sh(face, 1.1), 0, F, w, 1); A('#06040c', 0.4, 0, F + 1, w, 2);   // the shadow under the cornice
    for (let i = 0; i < w * rise / 12; i++) R(sh(face, n(i, 3) - 0.5), n(i, 4) * (w - 2), F + n(i, 5) * (rise - 2), 2, 1);
    const win = (step, wy, wh, lit, ww_ = 6) => {
      for (let x = 5 + (seed % 3); x + ww_ + 2 <= w - 3; x += step) {
        R(sh(face, -1.4), x - 1, F + wy - 1, ww_ + 2, wh + 2);
        const on = n(x, 7) < lit;
        R(on ? '#ffe2a0' : '#2a3444', x, F + wy, ww_, wh);
        if (on) { R('#fff6d0', x + 1, F + wy + 1, 2, wh - 2); R(sh('#ffe2a0', -0.8), x, F + wy + wh - 1, ww_, 1); }
        else A('#8aa0c0', 0.35, x, F + wy, 2, wh - 2);
        R(sh(face, 1), x - 2, F + wy + wh + 1, ww_ + 4, 1);
      }
    };
    if (style === 'brownstone') {
      for (let y = F + 4; y < F + rise; y += 4) R(sh(face, -0.7), 0, y, w, 1);
      win(14, 5, 9, 0.45); if (rise > 32) win(14, 22, 9, 0.35);
      if (rise > 32 && w > 30) for (let x = 12; x < w - 20; x += 42) { L('#1a1418', x, F + 16, x + 14, F + 16); L('#1a1418', x, F + 32, x + 14, F + 32); L('#1a1418', x + 2, F + 16, x + 12, F + 32); }   // fire escapes
    } else if (style === 'brick') {
      for (let y = F + 4; y < F + rise; y += 4) { R(sh(face, -0.9), 0, y, w, 1); for (let x = (y % 8 ? 3 : 7); x < w; x += 9) R(sh(face, -0.9), x, y - 3, 1, 3); }
      win(16, 6, 10, 0.18); if (rise > 32) win(16, 24, 10, 0.12);
      if (w > 40) { A('#e8e0d0', 0.4, 10, F + rise - 12, 20, 7); }   // a faded painted sign
    } else if (style === 'stone') {
      for (let y = F + 5; y < F + rise; y += 5) { R(sh(face, -0.7), 0, y, w, 1); for (let x = (y % 10 ? 4 : 10); x < w; x += 12) R(sh(face, -0.7), x, y - 4, 1, 4); }
      win(18, 6, 10, 0.4, 5); if (rise > 32) win(18, 24, 10, 0.3, 5);
    } else if (style === 'adobe') {
      for (let i = 0; i < w * rise / 30; i++) { const x = n(i, 9) * w, y = F + n(i, 10) * rise; E(sh(face, -0.5), x, y, 2, 1); }
      const band = kind === 'mudwall' ? '#e8dcc0' : '#2a7a6a';
      R(band, 0, F + rise - 5, w, 3); R(sh(band, 0.8), 0, F + rise - 5, w, 1);   // a painted band at the foot
      if (kind === 'mudwall') for (let x = 4 + seed * 3; x < w - 6; x += 10) { R('#3a2418', x, F + 5, 4, 1); R('#3a2418', x + 1, F + 6, 2, 1); }   // painted marks
      if (rise > 26) for (let x = 8 + seed * 5; x < w - 10; x += 34) { R('#3a2418', x, F + 10, 7, 10); R('#6a4a2a', x - 1, F + 9, 9, 1); }
    } else if (style === 'hutong') {
      for (let y = F + 3; y < F + rise; y += 3) { R(sh(face, -0.6), 0, y, w, 1); for (let x = (y % 6 ? 2 : 5); x < w; x += 6) R(sh(face, -0.6), x, y - 2, 1, 2); }
      if (rise > 26) for (let x = 10 + seed * 4; x < w - 12; x += 30) { R('#7a2226', x, F + 8, 10, 14); R('#c8a040', x + 2, F + 10, 6, 1); R('#ffd890', x + 3, F + 13, 4, 6); }   // lit lattice windows
      if (w > 30) for (let x = 6; x < w - 6; x += 28) { E('#d8302c', x + 4, F + 5, 3, 3.5); R('#f0c060', x + 3, F + 1, 2, 1); }
    } else if (style === 'sandstone') {
      // red sandstone of the new capital: pale bands, arched windows behind stone screens
      for (let y = F + 6; y < F + rise; y += 7) { R(sh(face, 0.9), 0, y, w, 1); R(sh(face, -0.5), 0, y + 1, w, 1); }
      R('#e0c8a8', 0, F + rise - 4, w, 2); R(sh('#e0c8a8', -0.8), 0, F + rise - 2, w, 1);   // a pale plinth
      for (let x = 6 + (seed % 3) * 2; x + 8 <= w - 3; x += 15) {
        const on = n(x, 7) < 0.5, top = F + 6;
        R(sh(face, -1.3), x - 1, top - 1, 9, 13); E(sh(face, -1.3), x + 3.5, top + 1, 4.5, 3);
        R(on ? '#ffd890' : '#3a2a2e', x, top + 1, 7, 11); E(on ? '#ffd890' : '#3a2a2e', x + 3.5, top + 1.5, 3.5, 2.2);
        for (let k = 1; k < 7; k += 2) for (let m = 2; m < 11; m += 2) R(sh(face, -0.4), x + k, top + m, 1, 1);   // the jali screen
        R(sh(face, 1), x - 2, top + 13, 11, 1);
      }
      if (rise > 32) for (let x = 10; x < w - 10; x += 30) { R('#e0c8a8', x, F + 2, 6, 2); E('#e0c8a8', x + 3, F + 1, 3, 2); }   // little domed kiosks on the roof edge
    } else if (style === 'cairo') {
      // plaster town houses: tall shutters, a wooden mashrabiya bay
      for (let i = 0; i < w * rise / 40; i++) A('#6a4a30', 0.08, n(i, 30) * w, F + n(i, 31) * rise, 4, 2);   // stains on the plaster
      R(sh(face, -0.6), 0, F + rise - 3, w, 3);
      for (let x = 5 + (seed % 3) * 3; x + 6 <= w - 3; x += 13) {
        const on = n(x, 7) < 0.4;
        R(sh(face, -1.2), x - 1, F + 6, 7, 13); R(on ? '#ffd890' : '#2a3038', x, F + 7, 5, 11);
        R('#3a6a5a', x - 3, F + 7, 2, 11); R('#3a6a5a', x + 6, F + 7, 2, 11);   // green shutters thrown open
        for (let m = F + 8; m < F + 18; m += 2) { R(sh('#3a6a5a', -0.8), x - 3, m, 2, 1); R(sh('#3a6a5a', -0.8), x + 6, m, 2, 1); }
        R(sh(face, 1), x - 3, F + 19, 11, 1);
      }
      if (w > 30) {
        const bx = 8 + (seed % 2) * 14, by = F + rise - 22;
        p.block('#5a3a24', bx, by, 14, 14); for (let k = 2; k < 14; k += 2) for (let m = 2; m < 14; m += 2) R((k + m) % 4 ? '#3a2416' : '#ffcf80', bx + k, by + m, 1, 1);   // a mashrabiya with light through it
        R('#7a5a3a', bx - 1, by - 2, 16, 2); R('#3a2416', bx - 1, by + 14, 16, 2);
      }
      if (d >= 16) for (let x = 6; x < w - 10; x += 26) { R('#6a6a72', x, 3, 8, 6); R('#9a9aa2', x, 3, 8, 1); R('#4a4a52', x + 1, 9, 1, 3); R('#4a4a52', x + 6, 9, 1, 3); }   // rooftop water tanks
    } else if (style === 'bazaar') {
      // brick vaults: a row of small domes on top, arched shop fronts below
      for (let y = F + 4; y < F + rise; y += 4) { R(sh(face, -0.8), 0, y, w, 1); for (let x = (y % 8 ? 3 : 7); x < w; x += 8) R(sh(face, -0.8), x, y - 3, 1, 3); }
      for (let x = 4; x + 10 <= w - 2; x += 16) {
        const on = n(x, 7) < 0.7;
        R(sh(face, -1.3), x - 1, F + 7, 12, rise - 8); E(sh(face, -1.3), x + 5, F + 7, 6, 4);
        R(on ? '#ff9a40' : '#2a1a18', x, F + 8, 10, rise - 9); E(on ? '#ffb860' : '#2a1a18', x + 5, F + 8, 5, 3);
        if (on) { for (let k = x + 1; k < x + 10; k += 3) R(['#c8262c', '#2a6a8a', '#e8c060'][(k + seed) % 3], k, F + rise - 7, 2, 5); R('#fff0c0', x + 4, F + 9, 2, 2); }   // goods inside, a lamp
        R(sh(face, 1.1), x - 2, F + 6, 14, 1);
      }
      if (d >= 12) for (let x = 6; x < w - 6; x += 14) for (let y = 5; y < d - 3; y += 14) {
        E(sh(roof, -0.7), x + 1, y + 2, 6, 4); E(roof, x, y, 6, 4); E(sh(roof, 0.8), x - 2, y - 1, 3, 2);   // a little dome
        E('#ffd890', x, y - 1, 1.5, 1);   // its skylight
      }
    } else if (style === 'tin') {
      // walls of the shanty town: corrugated sheets, rust, patches, a cloth door
      for (let x = 0; x < w; x += 3) { R(sh(face, 0.6), x, F, 1, rise); R(sh(face, -0.7), x + 2, F, 1, rise); }
      for (let i = 0; i < w / 9; i++) { const rx = n(i, 40) * (w - 8), ry = F + n(i, 41) * (rise - 6); A('#8a3a18', 0.55, rx, ry, 6, 5); A('#b85a24', 0.4, rx + 1, ry + 2, 3, 2); }
      for (let x = 4 + seed * 7; x < w - 12; x += 24) R(['#3a6a8a', '#8a6a3a', '#5a6a4a'][(x + seed) % 3], x, F + 3, 9, rise - 6);   // a patch of other sheet
      if (w >= 32) for (let x = 14 + seed * 5; x < w - 10; x += 38) { R('#1a1210', x, F + 4, 7, rise - 4); R(['#c8262c', '#d8a030', '#2a7a6a'][(x + seed) % 3], x, F + 4, 7, rise - 7); R('#ff9a40', x + 3, F + rise - 3, 2, 2); }   // a cloth door, lamp light under it
    } else if (style === 'concrete') {
      for (let x = 0; x < w; x += 16) { R(sh(face, -0.8), x, F, 1, rise); R(sh(face, 0.5), x + 1, F, 1, rise); }
      for (let x = 4; x < w - 8; x += 32) { R('#7a1418', x, F + 4, 10, rise - 10); R(sh('#7a1418', 0.7), x, F + 4, 1, rise - 10); E('#1e1c22', x + 5, F + 11, 3, 3); E('#e8e4d8', x + 5, F + 11, 2, 2); }   // banners
    } else if (style === 'poster') {
      // a wall pasted thick with posters, some torn
      for (let x = 0; x < w; x += 9) {
        const pc = ['#c8262c', '#e8e0d0', '#2a2a34', '#c8a040'][(x / 9 + seed) % 4 | 0];
        R(pc, x + 1, F + 4, 8, rise - 8); R(sh(pc, 0.7), x + 1, F + 4, 8, 1);
        if (pc !== '#2a2a34') { R('#1e1c22', x + 3, F + 7, 4, 2); R('#1e1c22', x + 3, F + 11, 4, 1); } else E('#e8e0d0', x + 5, F + 10, 2, 2);
        if (n(x, 8) < 0.3) A('#8a8a8e', 0.9, x + 4, F + rise - 10, 5, 6);
      }
    }
  });
  return key;
}

// The border of each place is one-tile walls. Merge runs on one row into one
// long wall, so the edge reads as a street of house fronts.
function mergeWalls(walls) {
  const out = [], done = new Set();
  const singles = new Map();
  walls.forEach(([k, x, y, w, h]) => { if (w === 1 && h === 1) singles.set(`${x},${y}`, k); });
  for (const wl of walls) {
    const [k, x, y, w, h] = wl;
    if (!(w === 1 && h === 1)) { out.push(wl); continue; }
    if (done.has(`${x},${y}`)) continue;
    let e = x;
    while (singles.get(`${e + 1},${y}`) === k) e++;
    if (e > x) { for (let i = x; i <= e; i++) done.add(`${i},${y}`); out.push([k, x, y, e - x + 1, 1]); continue; }
    // a column of single walls going down becomes one tall block
    let f = y;
    while (singles.get(`${x},${f + 1}`) === k && !done.has(`${x},${f + 1}`) && singles.get(`${x + 1},${f + 1}`) !== k && singles.get(`${x - 1},${f + 1}`) !== k) f++;
    for (let j = y; j <= f; j++) done.add(`${x},${j}`);
    out.push([k, x, y, 1, f - y + 1]);
  }
  return out;
}

// ---------------------------------------------------------------- light

// Bright warm or neon pixels in a picture: windows and signs that glow.
// strict: only true lamp yellow counts, so that cream walls and stone do not shine at night.
function emissive(img, step = 1, strict = false) {
  const c = canvas(img.width, img.height), x = c.getContext('2d');
  x.drawImage(img, 0, 0);
  const d = x.getImageData(0, 0, img.width, img.height).data, out = [];
  for (let y = 0; y < img.height; y += step) for (let i = 0; i < img.width; i += step) {
    const k = (y * img.width + i) * 4, r = d[k], g = d[k + 1], b = d[k + 2];
    if (d[k + 3] < 200) continue;
    const warm = r > 225 && g > 180 && b < 200, neon = (r > 230 && g < 140 && b > 140) || (r < 140 && g > 220 && b > 220) || (r > 240 && g < 120 && b < 120);
    if (strict === 'wall' ? (warm && r - b > 60) || neon : strict ? warm && r - b > 98 : warm || neon) out.push([i, y, r, g, b]);
  }
  return out;
}

function ring(ctx, x, y, r, col, a, flat = 1) {
  // one smooth pool of light: brightest in the middle, fading to nothing with no edge. flat < 1 lays it on the ground
  const n = parseInt(col.length === 4 ? col.slice(1).replace(/./g, '$&$&') : col.slice(1), 16), rgb = `${n >> 16},${n >> 8 & 255},${n & 255}`;
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
  for (let i = 0; i <= 10; i++) { const t = i / 10; g.addColorStop(t, `rgba(${rgb},${(a * (1 - t * t) ** 2).toFixed(4)})`); }
  ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.scale(1, flat); ctx.globalAlpha = 1; ctx.fillStyle = g; ctx.fillRect(-r, -r, r * 2, r * 2); ctx.restore();
}

function lightSources(S, c) {
  const L = [];
  for (const [k, x, y, o] of c.decor || []) {
    if (o && o.flat) { if (LIGHTS[k]) for (const [dx, dy, ...l] of LIGHTS[k]) L.push([x * T + 8 + dx, y * T + 16 + dy, ...l]); continue; }
    for (const [dx, dy, ...l] of LIGHTS[k] || []) L.push([x * T + 8 + dx, y * T + 16 + dy, ...l]);
  }
  for (const [kind, x, y] of c.moving || []) {
    if (kind === 'neon') L.push([x * T + 8, y * T - 6, 30, '#ff3a90', 0.2]);
    if (kind === 'notes') L.push([x * T + 8, y * T, 30, '#ffd070', 0.3]);
  }
  for (const l of c.lights || []) L.push([l[0] * T + 8, l[1] * T + 8, l[2] || 40, l[3] || '#ffd890', l[4] || 0.7]);
  return L;
}

// darkness with holes, and the coloured light that pours through them
function paintLight(S, id, c, walls) {
  const kd = 'c28_dark_' + id, kg = 'c28_glow_' + id;
  if (S.textures.exists(kd)) return [kd, kg];
  const rows = S.world.areas[id].map, w = rows[0].length * T, h = rows.length * T;
  const [nightCol, night] = NIGHT[id];
  const lights = lightSources(S, c);
  // things that shine by themselves, found in the pictures
  const glowPix = [];
  const scan = (img, left, top, strict) => { for (const [i, y, r, g, b] of emissive(img, 1, strict)) glowPix.push([left + i, top + y, `rgb(${r},${g},${b})`]); };
  for (const [k, x, y, o] of c.decor || []) {
    if ((o && o.flat) || !S.textures.exists(k)) continue;
    const img = S.textures.get(k).getSourceImage();
    scan(img, Math.round(x * T + 8 - img.width / 2 + ((o && o.dx) || 0)), y * T + 16 - img.height, k in BUILDINGS && k !== 'c28_billboard');
  }
  for (const [kind, x, y, ww, hh, key] of walls) { const img = S.textures.get(key).getSourceImage(); scan(img, x * T, (y + hh) * T - img.height, ww > 1 && hh > 1 ? true : 'wall'); void kind; void ww; }

  tex(S, kd, w, h, ({ c: ctx }) => {
    if (!night) return;
    ctx.fillStyle = nightCol; ctx.globalAlpha = night; ctx.fillRect(0, 0, w, h); ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'destination-out';
    for (const [x, y, r, , a, f] of lights) ring(ctx, x, y, r * 1.25, '#000000', Math.min(1, a), f);
    for (const [x, y] of glowPix) { ctx.globalAlpha = 0.95; ctx.fillStyle = '#000'; ctx.fillRect(x, y, 1, 1); }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    // the pool of light takes the lamp's colour (a thin tint, so the ground still shows)
    for (const [x, y, r, col, a, f] of lights) ring(ctx, x, y, r * 1.2, col, a * 0.26, f);
  }, true);

  tex(S, kg, w, h, ({ c: ctx, R }) => {
    if (!night) {
      // full day: a warm haze of sunlight from the top left, brightest away from walls
      for (let i = 0; i < 10; i++) { ctx.globalAlpha = 0.018; ctx.fillStyle = '#ffd890'; ctx.beginPath(); ctx.arc(-40, -40, 200 + i * 60, 0, 6.3); ctx.fill(); }
      ctx.globalAlpha = 1;
    }
    ctx.globalCompositeOperation = 'lighter';
    for (const [x, y, r, col, a, f] of lights) {
      ring(ctx, x, y, r * 1.25, col, a * (night ? 0.2 : 0.14), f);
      if (!f) ring(ctx, x, y, r * 0.3, '#fff0c8', a * 0.24);
      // wet road and water mirror the light in a long streak downward
      const ty = Math.floor((y + r * 0.5) / T), ch = rows[ty] && rows[ty][Math.floor(x / T)];
      if (ch && GROUND[id][ch] && ['asphalt', 'water', 'ice'].includes(GROUND[id][ch][1])) {
        for (let j = 0; j < 28; j += 2) { ctx.globalAlpha = a * 0.25 * (1 - j / 28); ctx.fillStyle = col; ctx.fillRect(Math.round(x - 2 + Math.sin(j) * 1.5), Math.round(y + r * 0.4 + j), 4, 2); }
        ctx.globalAlpha = 1;
      }
    }
    // a small halo round every glowing window pixel, thinned out
    for (let i = 0; i < glowPix.length; i += 5) { const [x, y, col] = glowPix[i]; ctx.globalAlpha = night ? 0.09 : 0.03; ctx.fillStyle = col; ctx.fillRect(x - 2, y - 2, 5, 5); }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    void R;
  }, true);
  return [kd, kg];
}

// ---------------------------------------------------------------- foreground

// A strip of near-black shapes close to the lens: [top strip, bottom strip].
function paintFore(S, id) {
  const top = 'c28_fore_top_' + id, bot = 'c28_fore_bot_' + id, FW = 640;
  if (S.textures.exists(top)) return [top, bot];
  const ink = { delhi: '#1a0c08', megacity: '#05060f', accra: '#0a0a1c', cairo: '#1a0810', tehran: '#060204', southafrica: '#0e0c1a' }[id];
  const frond = (E, L, cx, cy, len, dir, droop) => {   // one palm leaf: a curved stem with leaflets
    let px = cx, py = cy;
    for (let i = 0; i < len; i++) {
      const t = i / len, x = cx + dir * i, y = cy + droop * t * t * len * 0.5;
      L(ink, px, py, x, y, 2); px = x; py = y;
      if (i % 3 === 0) { L(ink, x, y, x + dir * 4, y + 9 - t * 3, 1); L(ink, x, y, x - dir * 2, y + 8, 1); }
    }
    void E;
  };
  tex(S, top, FW, 40, ({ R, E, L, A }) => {
    if (id === 'delhi') {
      // a banyan's limbs and the roots it drops toward the ground
      for (const cx of [0, 330]) {
        for (let x = cx; x < cx + 300; x++) { const y = 4 + Math.round(6 * Math.sin((x - cx) / 40)); R(ink, x, 0, 1, y + 2); }
        for (let i = 0; i < 26; i++) E(ink, cx + i * 12 + 4, 8 + Math.round(6 * Math.sin(i / 3)), 9, 5);
        for (let x = cx + 10; x < cx + 290; x += 9) { const l = 10 + (hash(x, 2) * 24 | 0); L(ink, x, 8, x + (hash(x, 3) * 4 - 2 | 0), 8 + l, 1); }
      }
      for (let x = 40; x < FW; x += 97) E('#c86a20', x, 14 + (hash(x, 5) * 8 | 0), 2, 2, 0.6);   // sun caught on a leaf
    } else if (id === 'megacity') {
      // tangled wires strung between poles, washing pegged on a line
      for (const [x0, x1, y, sag] of [[0, 320, 2, 14], [100, 460, 6, 18], [300, 640, 1, 12], [0, 640, 12, 10]]) for (let x = x0; x < x1; x++) R(ink, x, y + Math.round(sag * Math.sin(Math.PI * (x - x0) / (x1 - x0))), 1, 1);
      for (const x of [96, 410]) R(ink, x, 0, 4, 40);
      for (let x = 150; x < 300; x += 14) { const y = 6 + Math.round(18 * Math.sin(Math.PI * (x - 100) / 360)); R(['#3a2a4a', '#4a2a22', '#2a3a4a'][x % 3], x, y, 9, 10 + (x % 5)); R(ink, x + 1, y - 1, 2, 2); }
      for (let x = 470; x < 600; x += 16) { const y = 2 + Math.round(12 * Math.sin(Math.PI * (x - 300) / 340)); R(['#4a2a3a', '#2a3a3a'][x % 2], x, y, 10, 12); }
    } else if (id === 'accra') {
      // palm fronds and a line of bunting in red, gold and green
      for (const cx of [10, 260, 520]) for (const [d, dr] of [[1, 0.9], [-1, 0.7], [1, 0.3], [-1, 1.2]]) frond(E, L, cx + 40, 0, 52, d, dr);
      for (let x = 0; x < FW; x++) R(ink, x, 18 + Math.round(6 * Math.sin(Math.PI * (x % 213) / 213)), 1, 1);
      for (let x = 6, i = 0; x < FW; x += 11, i++) { const y = 19 + Math.round(6 * Math.sin(Math.PI * (x % 213) / 213)); const col = ['#a8262c', '#d8a428', '#1e6a3a'][i % 3]; for (let k = 0; k < 6; k++) A(col, 0.85, x + k / 2, y + k, 7 - k, 1); }
    } else if (id === 'cairo') {
      // palm fronds on the left, the edge of a carved wooden screen on the right
      for (const cx of [20, 280]) for (const [d, dr] of [[1, 0.9], [-1, 0.6], [1, 0.4], [-1, 1.1]]) frond(E, L, cx + 30, 0, 56, d, dr);
      R(ink, 520, 0, 120, 30); for (let x = 524; x < 640; x += 4) for (let y = 3; y < 27; y += 4) R((x + y) % 8 ? '#3a1a10' : '#ffb060', x, y, 2, 2);
      R(ink, 516, 30, 124, 3);
    } else if (id === 'tehran') {
      // the brick vaults of the bazaar's mouth, lamps hanging from them
      for (let x = 0; x < FW; x += 80) for (let i = 0; i <= 80; i++) { const y = Math.round(22 * Math.sin(Math.PI * i / 80)); R(ink, x + i, 0, 1, 28 - y); }
      for (let x = 40; x < FW; x += 80) { R(ink, x, 0, 1, 12); E('#ff9a40', x, 15, 3, 3.5, 0.9); E('#fff0c0', x, 14, 1, 1.5); }
    } else if (id === 'southafrica') {
      // a flat-topped acacia reaching in, thorny twigs against the dawn
      for (const cx of [0, 360]) {
        for (let x = cx; x < cx + 240; x++) R(ink, x, 0, 1, 6 + Math.round(4 * Math.sin((x - cx) / 25)) + (hash(x, 4) * 3 | 0));
        for (let i = 0; i < 9; i++) L(ink, cx + 20 + i * 24, 8, cx + 30 + i * 24, 22 + (hash(i, cx) * 8 | 0), 1);
      }
    }
  }, true);
  tex(S, bot, FW, 44, ({ R, E, L }) => {
    if (id === 'delhi') {
      // a low railing with pots of marigolds
      R(ink, 0, 24, FW, 2); for (let x = 0; x < FW; x += 10) R(ink, x, 24, 2, 20);
      for (let x = 30; x < FW; x += 70) { R(ink, x - 7, 30, 14, 14); for (let i = 0; i < 6; i++) E(i % 2 ? '#c86a10' : '#a85010', x - 5 + i * 2, 27 - (i % 3), 2.5, 2.5, 0.9); }
    } else if (id === 'megacity') {
      // a tin roof edge close by and a handcart
      for (let x = 0; x < 260; x++) R(ink, x, 18 + Math.round(x * 0.04) + (x % 4 < 2 ? 0 : 1), 1, 30);
      for (let a = 0; a < 6.3; a += 0.45) L(ink, 440, 32, 440 + Math.cos(a) * 14, 32 + Math.sin(a) * 14, 1);
      E(ink, 440, 32, 3, 3); R(ink, 420, 16, 70, 5); L(ink, 490, 18, 530, 4, 2);
    } else if (id === 'accra') {
      // a cheering crowd, hands raised
      for (let x = 0; x < FW; x += 12) { const y = 20 + (hash(x, 9) * 9 | 0); E(ink, x + 6, y, 5.5, 6); R(ink, x, y + 4, 12, 44 - y); if (hash(x, 7) < 0.35) { L(ink, x + 2, y + 4, x - 2, y - 10, 2); E(ink, x - 2, y - 11, 2, 2); } }
      for (let x = 60; x < FW; x += 150) { R(ink, x, 0, 2, 20); R('#a8262c', x + 2, 2, 14, 4); R('#d8a428', x + 2, 6, 14, 4); R('#1e6a3a', x + 2, 10, 14, 4); E(ink, x + 9, 8, 2, 2); }   // a little flag waved high
    } else if (id === 'cairo') {
      // reeds and papyrus heads by the river
      for (let x = 0; x < FW; x += 3) { const hh = 12 + (hash(x, 4) * 26 | 0), tx = x + (hash(x, 5) * 6 - 3 | 0); L(ink, x, 44, tx, 44 - hh, 1); if (hash(x, 6) < 0.15) for (let k = -3; k <= 3; k++) L(ink, tx, 44 - hh, tx + k * 2, 44 - hh - 5, 1); }
    } else if (id === 'tehran') {
      // marchers' heads and the blank boards they carry
      for (let x = 0; x < FW; x += 13) { const y = 22 + (hash(x, 9) * 8 | 0); E(ink, x + 6, y, 6, 7); R(ink, x, y + 4, 13, 44 - y); }
      for (let x = 30; x < FW; x += 110) { R(ink, x + 8, 2, 2, 22); R('#d8d0c0', x, 0, 20, 12); R(ink, x, 12, 20, 1); }
    } else if (id === 'southafrica') {
      // the long queue to vote, and a wire fence
      for (let x = 0; x < FW; x += 14) { const y = 18 + (hash(x, 9) * 7 | 0); E(ink, x + 7, y, 5.5, 6.5); R(ink, x + 1, y + 4, 12, 44 - y); }
      for (let x = 0; x < FW; x += 40) R(ink, x, 6, 3, 38);
      for (const y of [10, 18]) for (let x = 0; x < FW; x++) R(ink, x, y + Math.round(Math.sin(x / 7)), 1, 1);
    }
  }, true);
  return [top, bot];
}

// ---------------------------------------------------------------- moving things

function smallArt(S) {
  const t = (k, w, h, f, n) => tex(S, k, w, h, f, n);
  t('c28_puff', 20, 14, ({ E }) => { E('#6a6870', 10, 8, 9, 5.5, 0.8); E('#9a989e', 7, 6, 5, 4, 0.8); E('#c8c4c0', 6, 5, 2.5, 2, 0.7); }, true);
  t('c28_shade', 32, 10, ({ E }) => { E('#000000', 16, 5, 15, 4.5, 0.32); E('#000000', 16, 5, 10, 3, 0.25); }, true);
  t('c28_halo', 64, 64, ({ c }) => ring(c, 32, 32, 32, '#ffffff', 0.8), true);
  t('c28_leaf', 4, 3, ({ R }) => { R('#6a8a3a', 0, 1, 3, 1); R('#8aaa4a', 1, 0, 2, 2); }, true);
  t('c28_flake', 2, 2, ({ R }) => R('#ffffff', 0, 0, 2, 2), true);
  t('c28_spark', 2, 2, ({ R }) => { R('#ffd060', 0, 0, 2, 2); R('#fff4c0', 0, 0, 1, 1); }, true);
  const pole = R => R('#3a2c22', 1, 2, 2, 38);
  const wave = x => 4 + Math.round(Math.sin(x / 2.5) * 1.5);
  // India: saffron, white, green, a blue wheel
  t('c28_flagin', 20, 40, ({ R }) => { pole(R); for (let x = 3; x < 19; x++) { const y = wave(x); R('#e8862a', x, y, 1, 4); R('#f4f1e8', x, y + 4, 1, 4); R('#1e7a34', x, y + 8, 1, 4); } R('#1a2a8a', 10, wave(10) + 5, 2, 2); });
  // Ghana: red, gold, green, a black star
  t('c28_flaggh', 20, 40, ({ R }) => { pole(R); for (let x = 3; x < 19; x++) { const y = wave(x); R('#c8262c', x, y, 1, 4); R('#e8b830', x, y + 4, 1, 4); R('#1e6a3a', x, y + 8, 1, 4); } const y = wave(10); R('#101010', 10, y + 4, 2, 4); R('#101010', 9, y + 5, 4, 2); });
  // Egypt in Nasser's years: red, white, black
  t('c28_flageg', 20, 40, ({ R }) => { pole(R); for (let x = 3; x < 19; x++) { const y = wave(x); R('#c8262c', x, y, 1, 4); R('#f4f1e8', x, y + 4, 1, 4); R('#141414', x, y + 8, 1, 4); } R('#c8a040', 10, wave(10) + 5, 2, 2); });
  // Iran: green, white, red
  t('c28_flagir', 20, 40, ({ R }) => { pole(R); for (let x = 3; x < 19; x++) { const y = wave(x); R('#2a8a3a', x, y, 1, 4); R('#f4f1e8', x, y + 4, 1, 4); R('#d02a2c', x, y + 8, 1, 4); } });
  // South Africa, 1994: red over blue, a green band that splits to the left round a black wedge
  t('c28_flagsa', 22, 40, ({ R }) => {
    pole(R);
    for (let x = 3; x < 21; x++) {
      const y = wave(x), k = x - 3;
      R('#d0342c', x, y, 1, 4); R('#1a3a8a', x, y + 8, 1, 4); R('#f4f1e8', x, y + 4, 1, 4); R('#1e7a4a', x, y + 5, 1, 2);
      if (k < 7) {
        const rt = Math.round(k * 4 / 7);
        R('#f4f1e8', x, y + rt, 1, 3); R('#1e7a4a', x, y + rt + 1, 1, 2);
        R('#f4f1e8', x, y + 9 - rt, 1, 3); R('#1e7a4a', x, y + 9 - rt, 1, 2);
        const a = y + rt + 3, b = y + 9 - rt;
        if (b > a) { R('#1e7a4a', x, a, 1, b - a); if (k < 5 && b - a > 2) { R('#e8b830', x, a + 1, 1, b - a - 2); if (b - a > 4) R('#141414', x, a + 2, 1, b - a - 4); } }
      }
    }
  });
  // a rounded 1950s saloon car, cream
  t('c28_car', 40, 24, p => {
    const { R, E } = p;
    E('#d8ccb0', 20, 13, 18, 5); p.block('#d8ccb0', 11, 3, 18, 9); E('#d8ccb0', 20, 4, 9, 3);
    R('#5a7a9a', 13, 5, 6, 5); R('#5a7a9a', 21, 5, 6, 5); R('#8aa4bc', 13, 5, 2, 2); R('#8a8478', 2, 15, 36, 2);
    R('#fff4c0', 37, 11, 2, 3); R('#c8262c', 1, 12, 2, 2); R('#b0a690', 4, 12, 32, 1);
    for (const x of [10, 30]) { E('#0c0c10', x, 19, 4.5, 4.5); E('#8a8a96', x, 19, 2, 2); }
  });
  // a long dugout fishing canoe, painted
  t('c28_canoe', 48, 18, p => {
    const { R, E } = p;
    for (let x = 2; x < 46; x++) { const d = Math.round(3 * Math.sin(Math.PI * (x - 2) / 44)); R('#4a2a18', x, 9 - d, 1, 4 + d); R('#c8262c', x, 10 - d, 1, 1); R('#e8b830', x, 11 - d, 1, 1); }
    R('#2a1a10', 6, 9, 36, 1);
    for (const x of [16, 30]) { R('#3a2418', x, 2, 3, 7); E('#2a1a10', x + 1, 2, 2, 2); R('#f0e0c0', x, 4, 3, 2); }   // two fishermen
    R('#6a4a2a', 38, 0, 1, 10);   // a paddle
  });
  // a felucca on the Nile, its sail up
  t('c28_felucca', 44, 50, p => {
    const { R, E, L } = p;
    for (let x = 4; x < 40; x++) { const d = Math.round(3 * Math.sin(Math.PI * (x - 4) / 36)); R('#5a3a24', x, 42 - d, 1, 4 + d); R('#8a5a34', x, 42 - d, 1, 1); }
    R('#3a2416', 20, 8, 2, 34);
    for (let y = 0; y < 34; y++) { const x0 = 21 - Math.round(y * 0.45), x1 = 22 + Math.round((34 - y) * 0.15 + y * 0.35); R('#f0e8d8', x0, 6 + y, Math.max(1, x1 - x0), 1); R('#c8bca8', x0, 6 + y, 1, 1); }
    L('#3a2416', 6, 40, 34, 2, 1);
    E('#2a1a14', 30, 39, 2, 2); R('#e8e0d0', 29, 40, 3, 2);
  });
}

// colour for flags in each place
const FLAG = { delhi: 'c28_flagin', accra: 'c28_flaggh', cairo: 'c28_flageg', tehran: 'c28_flagir', southafrica: 'c28_flagsa', megacity: 'c28_flagin' };

export function build(S, id, c) {
  smallArt(S);
  const rows = S.world.areas[id].map;
  const keep = [];                       // screen things and tweens, removed on the next area
  const tween = cfg => { const t = S.tweens.add(cfg); keep.push({ destroy: () => t.remove() }); return t; };
  const ground = S.add.image(0, 0, paintGround(S, id, c)).setOrigin(0);
  ground.zy = -5e8; S.layer.add(ground);

  // walls, the long ones merged, the north edge tall
  const walls = mergeWalls(c.walls || []).map(([kind, x, y, ww, hh]) => {
    const key = wallTexture(S, kind, ww, hh, y === 0, (x * 7 + y) % 3);
    const img = S.add.image(x * T, (y + hh) * T, key).setOrigin(0, 1);
    S.layer.add(img);
    return [kind, x, y, ww, hh, key];
  });

  // water and ice glint
  const water = [];
  rows.forEach((r, y) => [...r].forEach((ch, x) => { if (ch === '~') water.push([x, y]); }));
  for (let i = 0; i < Math.min(40, water.length >> 2); i++) {
    const [x, y] = water[(hash(i, 2) * water.length) | 0];
    const g = S.add.rectangle(x * T + 4, y * T + 4 + (i % 3) * 4, 5, 1, id === 'megacity' ? 0x8a9a6a : 0xb8e0e0, 0.7);
    g.zy = -4e8; g.y = y * T; S.layer.add(g);
    tween({ targets: g, x: g.x + 8, alpha: 0, duration: 1300 + (i % 5) * 230, yoyo: true, repeat: -1 });
  }

  const shadowUnder = (img, wide) => {   // a soft shadow that follows a moving thing
    const s = S.add.image(img.x, img.y, 'c28_shade').setScale(wide || 1, 1);
    S.shadows.add(s);
    return () => s.setPosition(img.x + 3, img.y - 1);
  };
  const fx = [];                          // glows and things that drift above the darkness

  for (const [kind, x, y, extra] of c.moving || []) {
    const px = x * T + 8, py = y * T + 16;
    if (kind === 'smoke') for (let i = 0; i < 3; i++) {
      const p = S.add.image(px, py, 'c28_puff').setAlpha(0);
      fx.push(p);
      tween({ targets: p, x: px + 26, y: py - 46, alpha: { from: 0.7, to: 0 }, scale: { from: 0.5, to: 1.7 }, duration: 3200, delay: i * 1050, repeat: -1 });
    } else if (kind === 'car') {
      const img = S.add.image(px, py, 'c28_car').setOrigin(0.5, 1).setFlipX(extra < x);
      if (id === 'megacity') img.setTint(0xe8d050);   // a yellow taxi
      S.layer.add(img);
      const follow = shadowUnder(img, 1.3), span = Math.abs(extra - x) * T;
      tween({ targets: img, x: extra * T + 8, duration: span * 14, repeat: -1, repeatDelay: 1800, onUpdate: follow });
      const h = S.add.image(px, py - 10, 'c28_halo').setBlendMode(ADD).setAlpha(0.35).setScale(0.6).setTint(0xffe0a0);
      fx.push(h);
      tween({ targets: h, x: extra * T + 8 + (extra < x ? -14 : 14), duration: span * 14, repeat: -1, repeatDelay: 1800 });
    } else if (kind === 'boat') {
      // a canoe on the surf or a felucca on the Nile, bobbing, with its reflection
      const key = id === 'cairo' ? 'c28_felucca' : 'c28_canoe';
      const img = S.add.image(px, py, key).setOrigin(0.5, 1).setFlipX(extra < x);
      const ref = S.add.image(px, py, key).setOrigin(0.5, 0).setFlipY(true).setFlipX(extra < x).setAlpha(0.22).setTint(0x406a7a);
      ref.zy = -4e8; S.layer.add(ref); S.layer.add(img);
      const span = Math.abs(extra - x) * T;
      tween({ targets: [img, ref], x: extra * T + 8, duration: span * 90, yoyo: true, repeat: -1, ease: 'Sine.easeInOut',
        onYoyo: () => { img.toggleFlipX(); ref.toggleFlipX(); }, onRepeat: () => { img.toggleFlipX(); ref.toggleFlipX(); } });
      tween({ targets: img, y: py + 2, angle: 2, duration: 1100 + x * 20, yoyo: true, repeat: -1, ease: 'Sine.easeInOut', onUpdate: () => { ref.y = img.y; } });
    } else if (kind === 'neon') {
      const g = S.add.image(px, py - 22, 'c28_halo').setBlendMode(ADD).setTint(hash(x, y) < 0.5 ? 0xd02870 : 0x1890b0).setAlpha(0.12).setScale(0.9);
      fx.push(g);
      tween({ targets: g, alpha: { from: 0.13, to: 0.05 }, duration: 90, yoyo: true, repeat: -1, repeatDelay: 2400 + x * 97 });   // a flicker now and then
    } else if (kind === 'notes') for (let i = 0; i < 4; i++) {
      const nt = S.add.image(px, py - 20, 'c28_note').setAlpha(0);
      fx.push(nt);
      tween({ targets: nt, x: px + 18 + i * 3, y: py - 64, alpha: { from: 0.9, to: 0 }, duration: 2600, delay: i * 650, repeat: -1 });
    } else if (kind === 'beam') {
      const b = S.add.image(px, py - 8, 'c28_beam').setOrigin(0.5, 0).setBlendMode(ADD).setAlpha(0.9);
      fx.push(b);
      tween({ targets: b, angle: { from: -32, to: 32 }, duration: 5200 + x * 40, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    } else if (kind === 'flag') {
      const f = S.add.image(px, py, FLAG[id]).setOrigin(0.1, 1);
      S.layer.add(f);
      tween({ targets: f, scaleX: 0.86, duration: 700 + x * 13, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    } else if (kind === 'crowd' || kind === 'march') {
      const sprite = extra[0], to = kind === 'march' ? extra : extra[1];
      const n = kind === 'march' ? 5 : 1;
      for (let k = 0; k < n; k++) {
        const img = S.add.image(px - k * 14 * Math.sign(to - x || 1), py - 2, sprite).setOrigin(0.5, 1);
        S.layer.add(img);
        const follow = shadowUnder(img);
        let step = 0;
        const walk = tween({ targets: img, x: to * T + 8 - k * 14 * Math.sign(to - x || 1), duration: Math.abs(to - x) * (kind === 'march' ? 420 : 520), yoyo: true, repeat: -1,
          onYoyo: () => img.setFlipX(true), onRepeat: () => img.setFlipX(false),
          onUpdate: () => { follow(); const s = (walk.elapsed / (kind === 'march' ? 240 : 180) | 0) % 2; if (s !== step) { step = s; img.setTexture(sprite + (s ? '_w' : '')); } } });
      }
    } else if (kind === 'leaves') for (let i = 0; i < 8; i++) {
      const l = S.add.image(px + hash(i, 1) * 200 - 100, py - 40, 'c28_leaf');
      fx.push(l);
      tween({ targets: l, x: l.x + 50, y: py + 40 + hash(i, 2) * 40, angle: 360, alpha: { from: 1, to: 0.2 }, duration: 4200, delay: i * 520, repeat: -1 });
    }
  }

  // fires flicker and throw sparks
  for (const [k, x, y] of c.decor || []) {
    if (k !== 'c28_fire') continue;
    const px = x * T + 8, py = y * T + 12;
    const g = S.add.image(px, py - 4, 'c28_halo').setBlendMode(ADD).setTint(0xff8030).setAlpha(0.5).setScale(1.1);
    fx.push(g);
    tween({ targets: g, alpha: { from: 0.55, to: 0.32 }, scale: { from: 1.15, to: 0.95 }, duration: 140 + x * 7, yoyo: true, repeat: -1 });
    for (let i = 0; i < 4; i++) {
      const s = S.add.image(px, py - 6, 'c28_spark').setAlpha(0);
      fx.push(s);
      tween({ targets: s, x: px + (hash(i, x) * 16 - 8), y: py - 34 - hash(i, y) * 16, alpha: { from: 1, to: 0 }, duration: 1200 + i * 200, delay: i * 330, repeat: -1 });
    }
    const p = S.add.image(px, py - 14, 'c28_puff').setAlpha(0);
    fx.push(p);
    tween({ targets: p, x: px + 18, y: py - 60, alpha: { from: 0.5, to: 0 }, scale: { from: 0.6, to: 1.8 }, duration: 3400, repeat: -1 });
  }

  if (PREVIEW.flat) { fx.forEach(o => S.topLayer.add(o)); keep.push(...fx); return keep; }
  // the light: darkness with holes, then the glow, over everyone but under the marks
  const [kd, kg] = paintLight(S, id, c, walls);
  const dark = S.add.image(0, 0, kd).setOrigin(0);
  const glow = S.add.image(0, 0, kg).setOrigin(0).setBlendMode(ADD);
  S.topLayer.addAt(glow, 0); S.topLayer.addAt(dark, 0);
  fx.forEach(o => S.topLayer.addAt(o, 2));
  keep.push(dark, glow, ...fx);

  // falling snow, on the screen
  if ((c.moving || []).some(m => m[0] === 'snow')) for (let i = 0; i < 40; i++) {
    const f = S.add.image(hash(i, 1) * W, 16 + hash(i, 2) * (H - 31), 'c28_flake').setDepth(61).setAlpha(0.5 + hash(i, 3) * 0.5).setScale(i % 3 ? 1 : 1.5);
    keep.push(f);
    tween({ targets: f, y: f.y + H, x: f.x - 30, duration: 5000 + hash(i, 4) * 4000, repeat: -1, onRepeat: () => f.setY(0) });
  }

  // the mood: a colour grade over everything, and the sky's colour at the top
  const [mul, sky, skyA] = GRADE[id];
  keep.push(S.add.rectangle(0, 16, W, H - 31, mul, 1).setOrigin(0).setDepth(62).setBlendMode(MULTIPLY));
  for (let i = 0; i < 8; i++) keep.push(S.add.rectangle(0, 16 + i * 5, W, 5, sky, skyA * (1 - i / 8)).setOrigin(0).setDepth(63));

  // close to the lens: hanging things at the top, shapes at the bottom
  const [ft, fb] = paintFore(S, id);
  const foreTop = S.add.tileSprite(0, 16, W, 40, ft).setOrigin(0).setDepth(56).setAlpha(0.92);
  const foreBot = S.add.tileSprite(0, H - 15 - 44, W, 44, fb).setOrigin(0).setDepth(56).setAlpha(0.95);
  keep.push(foreTop, foreBot);
  S.c28fore = { foreTop, foreBot };

  if (S.gate) S.gate.img.setTexture('c28_halo').setTint(0xc9b8ff).setScale(0.8);
  return keep;
}

// Each frame: the near things slide a little faster than the world.
export function parallax(S) {
  const f = S.c28fore;
  if (!f || !f.foreTop.active) return;
  f.foreTop.tilePositionX = S.camX * S.Z * 0.45;
  f.foreBot.tilePositionX = S.camX * S.Z * 0.6 + 200;
  // they also rise and sink with the camera, so they feel in front of it
  const mh = S.map ? S.map.height : 0, t = mh ? Math.max(0, Math.min(1, S.camY / Math.max(1, mh - S.VH))) : 0.5;
  f.foreTop.y = 16 - Math.round(t * 30);
  f.foreBot.y = H - 15 - 44 + Math.round((1 - t) * 30);
}

// For preview pictures made outside the game. The game does not use this.
export const PREVIEW_PARTS = { paintGround, wallTexture, mergeWalls, paintLight, paintFore, smallArt, GRADE, FLAG, LIGHTS };

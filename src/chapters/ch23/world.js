// Chapter 23's own ground, walls, light and weather.
//
// Every place is built in layers, back to front:
//   1. the ground: one painted picture per place. Paths, plazas, roads and
//      water sit at different heights, so a raised pavement has a lit rim, a
//      dark kerb face and a soft shadow at its foot. Flat things (leaflets,
//      cracks, manholes) are painted into it. Every building, wall and prop
//      throws a real cast shadow, made from its own outline and laid along the
//      ground away from the sun, and the ground darkens where it meets a wall.
//   2. walls and buildings, depth sorted with the people so you walk behind
//      and in front of them.
//   3. the light: a darkness picture over the whole place with holes where
//      lamps, fires, neon and lit windows shine, and a coloured glow added on
//      top. Lit windows stay bright because they are found in the pictures.
//   4. a colour grade for the mood of each place.
//   5. foreground pieces (wires, branches, icicles, crowds) drifting past the
//      lens a little faster than the world, so the eye reads depth.
import { tex, sh, hash, fade } from './art.js';
import { tex as fine } from '../../core/paintkit.js';
import { HOUSE } from './buildings.js';
import { TILE } from '../../core/tiles.js';
import { W, H } from '../../config.js';

const T = TILE;
const ADD = 1, MULTIPLY = 2;   // Phaser.BlendModes
// Only for preview pictures: flat turns off height, shadows, light and grade,
// to show the difference they make. The game never sets it.
export const PREVIEW = { flat: false };
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

// ---------------------------------------------------------------- the look of each place

// map char -> [colour, pattern, height]. Height 0 is a road or a field, 1 a
// pavement or plaza, 2 a raised parade ground, -1 water or ice below a bank.
const GROUND = {
  jazz: { '.': ['#6a6474', 'flag', 2], ',': ['#7a7484', 'kerb', 2], ':': ['#34323e', 'asphalt', 0] },
  mexico: { '.': ['#c49a68', 'sand', 1], f: ['#7a5c34', 'field', 0], r: ['#8a7660', 'rail', 0], ',': ['#cdb08a', 'flag', 1] },
  russia: { s: ['#dfe5ee', 'snow', 1], ',': ['#8a8894', 'cobble', 1], r: ['#cfd6e2', 'snowrail', 1], v: ['#6a543e', 'plank', 1], '~': ['#8aa4bc', 'ice', -1] },
  china: { '.': ['#8c8578', 'pave', 1], ',': ['#9c9282', 'cobble', 1], '=': ['#7a7870', 'slab', 1], '~': ['#2c5a5c', 'water', -1] },
  crash: { '.': ['#77736c', 'flag', 2], ',': ['#827e76', 'kerb', 2], ':': ['#43413f', 'asphalt', 0], d: ['#6a5a48', 'mud', 0], m: ['#574c3e', 'churn', 0] },
  posters: { ',': ['#77777c', 'slab', 1], '.': ['#47474c', 'asphalt', 0], _: ['#5a2226', 'parade', 2] },
};

// where the sun or moon is, and how shadows fall: [shear (rightward lean),
// squash (how long), strength, shadow colour, and whether lights matter]
const SUN = {
  jazz: [0.55, 0.42, 0.46, '#06041a'],          // moonlight, soft
  mexico: [0.38, 0.32, 0.5, '#2a0c24'],        // high hard sun, short purple shadows
  russia: [0.9, 0.62, 0.42, '#1a2a5a'],        // low winter sun, long blue shadows
  china: [0.8, 0.55, 0.42, '#1c0c24'],         // evening, long warm-dark shadows
  crash: [0.5, 0.45, 0.28, '#101014'],         // grey overcast, faint shadows
  posters: [0.32, 0.6, 0.5, '#000000'],        // searchlights from above: hard and black
};

// darkness over the place: [colour, how dark]. 0 means full day.
const NIGHT = {
  jazz: ['#0a0824', 0.5],
  mexico: ['#000000', 0],
  russia: ['#0c1638', 0.36],
  china: ['#1a0a22', 0.4],
  crash: ['#121218', 0.34],
  posters: ['#080306', 0.54],
};

// colour grade over the whole screen (multiplied), and a band of sky at the top
const GRADE = {
  jazz: [0xd0ccff, 0x2a1a5a, 0.3],
  mexico: [0xfff0d4, 0xffd890, 0.22],
  russia: [0xd8e2ff, 0x9ab0d8, 0.25],
  china: [0xffe6d0, 0xc87850, 0.28],
  crash: [0xdcdad4, 0x8a8a8a, 0.3],
  posters: [0xffd8d4, 0x5a0a0a, 0.35],
};

// light that a prop gives off: [dx, dy from its foot, radius, colour, strength, flatness on the ground]
const LIGHTS = {
  c23_lamp: [[0, -45, 20, '#ffa850', 0.75], [0, 0, 62, '#ff9a3a', 0.62, 0.6]],
  c23_slamp: [[0, -43, 20, '#ffb060', 0.7], [0, 0, 56, '#ffa040', 0.58, 0.6]],
  c23_lantern: [[0, -34, 34, '#ff7a3a', 0.9]],
  c23_fire: [[0, -6, 58, '#ff8a3a', 1]],
  c23_club: [[0, -26, 64, '#ff3a90', 0.65], [0, 4, 44, '#ff9a4a', 0.7]],
  c23_theater: [[0, -40, 70, '#ffa040', 0.75], [0, 4, 48, '#ff9a3a', 0.7]],
  c23_studio: [[0, -70, 50, '#5ff0ff', 0.5], [0, 0, 40, '#ffe0a0', 0.55]],
  c23_showroom: [[0, -20, 46, '#ffb860', 0.6]],
  c23_tower: [[0, 0, 44, '#ffa850', 0.5]],
  c23_soup: [[0, -14, 56, '#ffc070', 0.8]],
  c23_bakery: [[0, -16, 44, '#ffc070', 0.7]],
  c23_soviet: [[0, -18, 56, '#ffd890', 0.6]],
  c23_palace: [[0, -24, 70, '#ffe0a0', 0.45]],
  c23_church: [[0, -10, 36, '#ffd070', 0.5]],
  c23_teahouse: [[0, -18, 64, '#ffb060', 0.8]],
  c23_univ: [[0, -16, 48, '#ffe0a0', 0.5]],
  c23_yamen: [[0, -16, 40, '#ffd070', 0.4]],
  c23_ministry: [[0, -30, 90, '#ffe8d0', 0.55]],
  c23_speaker: [[0, -40, 22, '#ff6a5a', 0.4]],
  c23_plinth: [[0, -30, 46, '#fff4e0', 0.5]],
  c23_press: [[0, -10, 34, '#ffe0a0', 0.5]],
  c23_bank: [[0, -8, 34, '#d0d0c8', 0.35]],
  c23_crane: [[16, -64, 26, '#ff6a4a', 0.5]],
};

// wall kinds: [height of the front face, face colour, top colour, style]
const WALLS = {
  brown: [26, '#5a3a32', '#3a3440', 'brownstone'], adobe: [18, '#c89a68', '#d8b080', 'adobe'], fence: [10, '#6a4a30', '#8a6a48', 'fence'],
  granite: [24, '#6a6a76', '#8a8a96', 'stone'], rail: [8, '#2a2a34', '#4a4a56', 'iron'], lane: [20, '#7a7a80', '#4a525c', 'hutong'],
  tile: [22, '#8a8278', '#4a525c', 'hutong'], brick: [26, '#6a4a40', '#4a4448', 'brick'], scaffold: [12, '#7a5a3a', '#8a6a48', 'scaffold'],
  poster: [22, '#8a8a8e', '#5a5a60', 'poster'], slab: [30, '#6a6a70', '#4a4a50', 'concrete'],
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
  const key = 'c23_ground_' + id + (PREVIEW.flat ? '_flat' : '');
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

    // streetcar rails down the middle of a city street
    if (id === 'jazz' || id === 'crash') {
      const ry = id === 'jazz' ? 14 : 12;
      for (let tx = 0; tx < rows[ry].length; tx++) if (rows[ry][tx] === ':') {
        const x = tx * T, y = ry * T;
        for (let i = 0; i < T; i += 4) R('#2a2830', x + i, y + 3, 2, 11);
        for (const j of [4, 11]) { R('#8a8a96', x, y + j, T, 1); R('#1e1c24', x, y + j + 1, T, 1); }
      }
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
  const rise = top && ww > 2 && style !== 'iron' && style !== 'fence' && style !== 'scaffold' ? baseRise + 22 : baseRise;
  const key = `c23_w_${kind}_${ww}x${hh}_${rise}_${seed}`;
  if (S.textures.exists(key)) return key;
  const w = ww * T, d = hh * T;
  // a solid block inside the place is an ordinary house
  const house = !top && ww > 1 && hh > 1 && HOUSE(kind, w, d + rise + 8, seed);
  if (house) { fine(S, key, ...house); if (kind === 'brick') { const q = S.textures.get(key), c = q.getSourceImage(); fade(c.getContext('2d'), c.width, c.height, 0.5); q.refresh(); } return key; }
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
    } else if (style === 'brownstone' || style === 'brick' || style === 'concrete' || style === 'stone' || style === 'poster') {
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
      if (kind === 'russia' || style === 'stone') for (let x = 0; x < w; x += 2) R('#f0f4fa', x, 0, 2, 2 + (hash(x, 3) * 2 | 0));   // snow on the coping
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
      R('#2a7a6a', 0, F + rise - 5, w, 3); R(sh('#2a7a6a', 0.8), 0, F + rise - 5, w, 1);   // a painted band at the foot
      if (rise > 26) for (let x = 8 + seed * 5; x < w - 10; x += 34) { R('#3a2418', x, F + 10, 7, 10); R('#6a4a2a', x - 1, F + 9, 9, 1); }
    } else if (style === 'hutong') {
      for (let y = F + 3; y < F + rise; y += 3) { R(sh(face, -0.6), 0, y, w, 1); for (let x = (y % 6 ? 2 : 5); x < w; x += 6) R(sh(face, -0.6), x, y - 2, 1, 2); }
      if (rise > 26) for (let x = 10 + seed * 4; x < w - 12; x += 30) { R('#7a2226', x, F + 8, 10, 14); R('#c8a040', x + 2, F + 10, 6, 1); R('#ffd890', x + 3, F + 13, 4, 6); }   // lit lattice windows
      if (w > 30) for (let x = 6; x < w - 6; x += 28) { E('#d8302c', x + 4, F + 5, 3, 3.5); R('#f0c060', x + 3, F + 1, 2, 1); }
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
function emissive(img, step = 1) {
  const c = canvas(img.width, img.height), x = c.getContext('2d');
  x.drawImage(img, 0, 0);
  const d = x.getImageData(0, 0, img.width, img.height).data, out = [];
  for (let y = 0; y < img.height; y += step) for (let i = 0; i < img.width; i += step) {
    const k = (y * img.width + i) * 4, r = d[k], g = d[k + 1], b = d[k + 2];
    if (d[k + 3] < 200) continue;
    const warm = r > 225 && g > 180 && b < 200, neon = (r > 230 && g < 140 && b > 140) || (r < 140 && g > 220 && b > 220) || (r > 240 && g < 120 && b < 120);
    if (warm || neon) out.push([i, y, r, g, b]);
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
    if (kind === 'neon') L.push([x * T + 8, y * T - 6, 30, '#ff3a90', 0.45]);
    if (kind === 'notes') L.push([x * T + 8, y * T, 30, '#ffd070', 0.3]);
  }
  for (const l of c.lights || []) L.push([l[0] * T + 8, l[1] * T + 8, l[2] || 40, l[3] || '#ffd890', l[4] || 0.7]);
  return L;
}

// darkness with holes, and the coloured light that pours through them
function paintLight(S, id, c, walls) {
  const kd = 'c23_dark_' + id, kg = 'c23_glow_' + id;
  if (S.textures.exists(kd)) return [kd, kg];
  const rows = S.world.areas[id].map, w = rows[0].length * T, h = rows.length * T;
  const [nightCol, night] = NIGHT[id];
  const lights = lightSources(S, c);
  // things that shine by themselves, found in the pictures
  const glowPix = [];
  const scan = (img, left, top) => { for (const [i, y, r, g, b] of emissive(img)) glowPix.push([left + i, top + y, `rgb(${r},${g},${b})`]); };
  for (const [k, x, y, o] of c.decor || []) {
    if ((o && o.flat) || !S.textures.exists(k)) continue;
    const img = S.textures.get(k).getSourceImage();
    scan(img, Math.round(x * T + 8 - img.width / 2 + ((o && o.dx) || 0)), y * T + 16 - img.height);
  }
  for (const [kind, x, y, ww, hh, key] of walls) { const img = S.textures.get(key).getSourceImage(); scan(img, x * T, (y + hh) * T - img.height); void kind; void ww; }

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
  const top = 'c23_fore_top_' + id, bot = 'c23_fore_bot_' + id, FW = 640;
  if (S.textures.exists(top)) return [top, bot];
  const ink = { jazz: '#07051a', mexico: '#1a0e10', russia: '#0a1028', china: '#100812', crash: '#0c0c0e', posters: '#060204' }[id];
  tex(S, top, FW, 40, ({ R, E, L, A }) => {
    if (id === 'jazz') {
      for (const [x0, x1, y] of [[0, 260, 6], [200, 640, 10]]) for (let x = x0; x < x1; x++) R(ink, x, y + Math.round(10 * Math.sin(Math.PI * (x - x0) / (x1 - x0))), 1, 1);
      for (const x of [60, 420]) { R(ink, x, 0, 2, 30); R(ink, x + 20, 0, 2, 30); for (let y = 4; y < 30; y += 8) R(ink, x - 6, y, 34, 1); L(ink, x, 4, x + 20, 12, 1); L(ink, x, 20, x + 20, 28, 1); }   // a fire escape's edge
      E('#ff5fa8', 300, 22, 4, 4, 0.5); R(ink, 298, 0, 4, 18);   // a hanging bulb
    } else if (id === 'mexico') {
      for (const cx of [40, 330, 560]) for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI; E(ink, cx + Math.cos(a) * 46, 4 + Math.sin(a) * 18, 9, 4); }
      for (let x = 0; x < FW; x++) R(ink, x, 24 + Math.round(6 * Math.sin(Math.PI * (x % 320) / 320)), 1, 1);
    } else if (id === 'russia') {
      R(ink, 0, 0, FW, 6); for (let x = 0; x < FW; x += 3) { const l = 4 + (hash(x, 1) * 18 | 0); R('#c8d4e8', x, 6, 2, l); R('#ffffff', x, 6, 1, l - 2); }
      for (let x = 0; x < FW; x += 2) R('#eef2f8', x, 2, 2, 4);
    } else if (id === 'china') {
      for (const cx of [20, 250, 470]) for (let i = 0; i < 14; i++) { const x = cx + i * 7; for (let y = 0; y < 18 + hash(i, cx) * 20; y++) { R(ink, x + Math.round(Math.sin(y / 6) * 2), y, 1, 1); if (y % 4 === 0) R(ink, x + 1 + Math.round(Math.sin(y / 6) * 2), y, 2, 1); } }
      for (let x = 0; x < FW; x++) R(ink, x, 14 + Math.round(8 * Math.sin(Math.PI * (x % 213) / 213)), 1, 1);
      for (let x = 30; x < FW; x += 71) { E('#d8302c', x, 22 + Math.round(8 * Math.sin(Math.PI * (x % 213) / 213)), 4, 5, 0.85); }
    } else if (id === 'crash') {
      for (const cx of [0, 380]) { L(ink, cx, 0, cx + 70, 30, 3); L(ink, cx + 30, 14, cx + 50, 0, 2); L(ink, cx + 55, 22, cx + 90, 18, 2); L(ink, cx + 70, 30, cx + 120, 36, 2); }
      for (let x = 0; x < FW; x += 4) A('#2a2a2c', 0.35, x, 0, 4, 8 + Math.round(4 * Math.sin(x / 30)));
    } else if (id === 'posters') {
      for (let x = 10; x < FW; x += 160) { R('#4a0a0e', x, 0, 26, 34); R('#6a1216', x, 0, 4, 34); for (let i = 0; i < 26; i += 6) R('#4a0a0e', x + i, 34, 3, 4); E('#1e1c22', x + 13, 14, 7, 7); E('#e8e4d8', x + 13, 14, 5, 5); E('#1e1c22', x + 13, 14, 3, 2); }
      for (let x = 0; x < FW; x++) R(ink, x, 3, 1, 1);
    }
  }, true);
  tex(S, bot, FW, 44, ({ R, E, L }) => {
    if (id === 'jazz') {
      for (const x of [30, 360]) { E(ink, x + 30, 44, 30, 7); E(ink, x + 30, 40, 14, 5); R('#fff4c0', x + 58, 42, 2, 1); }   // a car roof passing close
      R(ink, 250, 6, 4, 38); E(ink, 252, 6, 6, 4);
    } else if (id === 'mexico') {
      for (const cx of [40, 300, 520]) for (let i = -4; i <= 4; i++) L(ink, cx, 44, cx + i * 9, 44 - 34 + Math.abs(i) * 3, 3);   // maguey leaves
      for (let a = 0; a < 6.3; a += 0.5) L(ink, 420, 34, 420 + Math.cos(a) * 16, 34 + Math.sin(a) * 16, 1); E(ink, 420, 34, 3, 3);   // a cart wheel
    } else if (id === 'russia') {
      for (let x = 0; x < FW; x++) R('#dfe6f2', x, 30 + Math.round(6 * Math.sin(x / 40) + 3 * Math.sin(x / 9)), 1, 14);
      for (let x = 0; x < FW; x += 8) { R(ink, x, 14, 2, 30); R(ink, x, 12, 2, 2); } R(ink, 0, 18, FW, 2); R(ink, 0, 28, FW, 2);
    } else if (id === 'china') {
      for (let x = 0; x < FW; x += 3) { const hh = 14 + (hash(x, 4) * 22 | 0); L(ink, x, 44, x + (hash(x, 5) * 6 - 3 | 0), 44 - hh, 1); }
    } else if (id === 'crash') {
      E(ink, 60, 40, 50, 14); R(ink, 20, 18, 26, 26); R(ink, 48, 24, 18, 20); E(ink, 400, 40, 60, 12); R(ink, 380, 14, 20, 30); E(ink, 390, 14, 10, 3);
    } else if (id === 'posters') {
      for (let x = 0; x < FW; x += 13) { const y = 22 + (hash(x, 9) * 8 | 0); E(ink, x + 6, y, 6, 7); R(ink, x, y + 4, 13, 44 - y); }   // heads of a silent crowd
    }
  }, true);
  return [top, bot];
}

// ---------------------------------------------------------------- moving things

function smallArt(S) {
  const t = (k, w, h, f, n) => tex(S, k, w, h, f, n);
  t('c23_puff', 20, 14, ({ E }) => { E('#6a6870', 10, 8, 9, 5.5, 0.8); E('#9a989e', 7, 6, 5, 4, 0.8); E('#c8c4c0', 6, 5, 2.5, 2, 0.7); }, true);
  t('c23_shade', 32, 10, ({ E }) => { E('#000000', 16, 5, 15, 4.5, 0.32); E('#000000', 16, 5, 10, 3, 0.25); }, true);
  t('c23_halo', 64, 64, ({ c }) => ring(c, 32, 32, 32, '#ffffff', 0.8), true);
  t('c23_leaf', 4, 3, ({ R }) => { R('#6a8a3a', 0, 1, 3, 1); R('#8aaa4a', 1, 0, 2, 2); }, true);
  t('c23_flake', 2, 2, ({ R }) => R('#ffffff', 0, 0, 2, 2), true);
  t('c23_note', 7, 9, ({ R }) => { R('#ffe0a0', 4, 0, 1, 7); R('#ffe0a0', 5, 0, 2, 1); R('#ffe0a0', 1, 6, 4, 3); }, true);
  t('c23_beam', 40, 120, ({ c }) => { for (let y = 0; y < 120; y++) { const hw = 3 + y * 0.16; c.globalAlpha = 0.16 * (1 - y / 140); c.fillStyle = '#fff4d0'; c.fillRect(20 - hw, y, hw * 2, 1); } c.globalAlpha = 1; }, true);
  t('c23_flagmx', 18, 40, ({ R }) => { R('#3a2c22', 1, 2, 2, 38); for (let x = 3; x < 17; x++) { const y = 4 + Math.round(Math.sin(x / 2.5) * 1.5); R(x < 8 ? '#2a7a3a' : x < 12 ? '#f4f1e8' : '#c8262c', x, y, 1, 11); } });
  t('c23_flagred', 18, 40, ({ R }) => { R('#3a2c22', 1, 2, 2, 38); for (let x = 3; x < 17; x++) { const y = 4 + Math.round(Math.sin(x / 2.5) * 1.5); R(x % 6 < 3 ? '#c8262c' : '#a81e24', x, y, 1, 11); } });
  t('c23_flagcn', 14, 40, ({ R }) => { R('#3a2c22', 1, 2, 2, 38); for (let x = 3; x < 13; x++) { const y = 4 + Math.round(Math.sin(x / 2) * 1); R('#f0e8d8', x, y, 1, 20); } R('#22202e', 6, 8, 3, 1); R('#22202e', 6, 12, 3, 1); R('#22202e', 6, 16, 3, 1); R('#22202e', 6, 20, 3, 1); });
  t('c23_flagban', 18, 44, ({ R, E }) => { R('#2a2a30', 1, 0, 2, 44); R('#7a1418', 3, 2, 14, 28); E('#1e1c22', 10, 12, 4, 4); E('#e8e4d8', 10, 12, 3, 3); E('#1e1c22', 10, 12, 1.5, 1); for (let x = 3; x < 17; x += 4) R('#7a1418', x, 30, 2, 3); });
  // a 1920s motor car, black with spoked wheels
  t('c23_car', 40, 24, p => {
    const { R, E } = p;
    R('#1a1a22', 3, 10, 34, 8); p.block('#1a1a22', 12, 2, 18, 9); R('#5a7a9a', 14, 4, 6, 5); R('#5a7a9a', 22, 4, 6, 5); R('#3a3a4a', 2, 16, 36, 2);
    R('#fff4c0', 37, 11, 2, 3); R('#c8262c', 1, 12, 2, 2);
    for (const x of [10, 30]) { E('#0c0c10', x, 19, 4.5, 4.5); E('#8a8a96', x, 19, 2, 2); }
  });
  t('c23_train', 118, 40, p => {
    const { R, E } = p;
    p.block('#2a2a30', 2, 16, 40, 16); R('#2a2a30', 6, 6, 6, 10); R('#c8a040', 4, 4, 10, 2); p.block('#3a2a22', 30, 8, 14, 20); R('#ffd890', 33, 12, 4, 4);
    for (let i = 0; i < 2; i++) { const x = 48 + i * 35; p.block('#7a4a2a', x, 12, 32, 18); for (let k = x + 3; k < x + 30; k += 7) R('#ffd890', k, 16, 4, 4); R('#4a2a1a', x, 10, 32, 2); }
    for (const x of [10, 22, 34, 54, 74, 89, 109]) { E('#0c0c10', x, 33, 4, 4); E('#6a6a76', x, 33, 1.5, 1.5); }
  });
  t('c23_tram', 64, 36, p => {
    const { R, E, L } = p;
    p.block('#a8282c', 2, 10, 60, 20); R('#e8dcc0', 2, 20, 60, 2); for (let x = 6; x < 58; x += 9) R('#ffd890', x, 13, 6, 6);
    R('#3a3a42', 4, 8, 56, 2); L('#2a2a30', 30, 8, 40, 0); R('#f0f4fa', 4, 7, 56, 2);
    for (const x of [12, 52]) { E('#0c0c10', x, 31, 4, 4); }
  });
  t('c23_junk', 50, 44, p => {
    const { R, E, L } = p;
    for (let j = 0; j < 8; j++) R(sh('#5a3a22', -j / 8), 4 + j * 1.2, 30 + j, 42 - j * 2.4, 1);
    R('#7a5a3a', 2, 28, 46, 3); L('#3a2a1a', 24, 30, 24, 2, 2);
    for (let y = 4; y < 28; y += 4) R(y % 8 ? '#b85a34' : '#8a4024', 12, y, 22, 3);
    for (let y = 4; y < 28; y += 4) R('#2a1a10', 12, y + 3, 22, 1);
    E('#ffd890', 40, 26, 2, 2);
  });
}

// colour for flags in each place
const FLAG = { mexico: 'c23_flagmx', russia: 'c23_flagred', china: 'c23_flagcn', posters: 'c23_flagban', jazz: 'c23_flagred', crash: 'c23_flagred' };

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
    const g = S.add.rectangle(x * T + 4, y * T + 4 + (i % 3) * 4, 5, 1, id === 'russia' ? 0xffffff : 0xb8e0e0, 0.7);
    g.zy = -4e8; g.y = y * T; S.layer.add(g);
    tween({ targets: g, x: g.x + 8, alpha: 0, duration: 1300 + (i % 5) * 230, yoyo: true, repeat: -1 });
  }

  const shadowUnder = (img, wide) => {   // a soft shadow that follows a moving thing
    const s = S.add.image(img.x, img.y, 'c23_shade').setScale(wide || 1, 1);
    S.shadows.add(s);
    return () => s.setPosition(img.x + 3, img.y - 1);
  };
  const fx = [];                          // glows and things that drift above the darkness

  for (const [kind, x, y, extra] of c.moving || []) {
    const px = x * T + 8, py = y * T + 16;
    if (kind === 'smoke') for (let i = 0; i < 3; i++) {
      const p = S.add.image(px, py, 'c23_puff').setAlpha(0);
      fx.push(p);
      tween({ targets: p, x: px + 26, y: py - 46, alpha: { from: 0.7, to: 0 }, scale: { from: 0.5, to: 1.7 }, duration: 3200, delay: i * 1050, repeat: -1 });
    } else if (kind === 'car' || kind === 'train' || kind === 'tram' || kind === 'junk') {
      const img = S.add.image(px, py, 'c23_' + kind).setOrigin(0.5, 1).setFlipX(extra < x);
      S.layer.add(img);
      const follow = kind === 'junk' ? () => {} : shadowUnder(img, kind === 'train' ? 3.6 : kind === 'tram' ? 2 : 1.3);
      const span = Math.abs(extra - x) * T;
      tween({ targets: img, x: extra * T + 8, duration: span * (kind === 'junk' ? 90 : kind === 'car' ? 14 : 24), repeat: -1, repeatDelay: kind === 'car' ? 1800 : 3500, onUpdate: follow });
      if (kind !== 'junk') {   // headlamps or lit windows cutting through the dark
        const h = S.add.image(px, py - 10, 'c23_halo').setBlendMode(ADD).setAlpha(0.35).setScale(kind === 'car' ? 0.6 : 1.2).setTint(0xffe0a0);
        fx.push(h);
        tween({ targets: h, x: extra * T + 8 + (extra < x ? -14 : 14), duration: span * (kind === 'car' ? 14 : 24), repeat: -1, repeatDelay: kind === 'car' ? 1800 : 3500 });
      }
    } else if (kind === 'neon') {
      const g = S.add.image(px, py - 22, 'c23_halo').setBlendMode(ADD).setTint(hash(x, y) < 0.5 ? 0xd02870 : 0x1890b0).setAlpha(0.3).setScale(0.9);
      fx.push(g);
      tween({ targets: g, alpha: { from: 0.32, to: 0.12 }, duration: 90, yoyo: true, repeat: -1, repeatDelay: 2400 + x * 97 });   // a flicker now and then
    } else if (kind === 'notes') for (let i = 0; i < 4; i++) {
      const nt = S.add.image(px, py - 20, 'c23_note').setAlpha(0);
      fx.push(nt);
      tween({ targets: nt, x: px + 18 + i * 3, y: py - 64, alpha: { from: 0.9, to: 0 }, duration: 2600, delay: i * 650, repeat: -1 });
    } else if (kind === 'beam') {
      const b = S.add.image(px, py - 8, 'c23_beam').setOrigin(0.5, 0).setBlendMode(ADD).setAlpha(0.9);
      fx.push(b);
      tween({ targets: b, angle: { from: -32, to: 32 }, duration: 5200 + x * 40, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    } else if (kind === 'flag') {
      const f = S.add.image(px, py, FLAG[id]).setOrigin(0.1, 1);
      S.layer.add(f);
      tween({ targets: f, scaleX: 0.86, duration: 700 + x * 13, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    } else if (kind === 'crowd' || kind === 'march') {
      const sprite = kind === 'march' ? 'c23_citizen' : extra[0], to = kind === 'march' ? extra : extra[1];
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
      const l = S.add.image(px + hash(i, 1) * 200 - 100, py - 40, 'c23_leaf');
      fx.push(l);
      tween({ targets: l, x: l.x + 50, y: py + 40 + hash(i, 2) * 40, angle: 360, alpha: { from: 1, to: 0.2 }, duration: 4200, delay: i * 520, repeat: -1 });
    }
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
    const f = S.add.image(hash(i, 1) * W, 16 + hash(i, 2) * (H - 31), 'c23_flake').setDepth(61).setAlpha(0.5 + hash(i, 3) * 0.5).setScale(i % 3 ? 1 : 1.5);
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
  S.c23fore = { foreTop, foreBot };

  if (S.gate) S.gate.img.setTexture('c23_halo').setTint(0xc9b8ff).setScale(0.8);
  return keep;
}

// Each frame: the near things slide a little faster than the world.
export function parallax(S) {
  const f = S.c23fore;
  if (!f || !f.foreTop.active) return;
  f.foreTop.tilePositionX = S.camX * S.Z * 0.45;
  f.foreBot.tilePositionX = S.camX * S.Z * 0.6 + 200;
  // they also rise and sink with the camera, so they feel in front of it
  const mh = S.map ? S.map.height : 0, t = mh ? Math.max(0, Math.min(1, S.camY / Math.max(1, mh - S.VH))) : 0.5;
  f.foreTop.y = 16 - Math.round(t * 30);
  f.foreBot.y = H - 15 - 44 + Math.round((1 - t) * 30);
}

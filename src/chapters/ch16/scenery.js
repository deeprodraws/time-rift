// Chapter 16's own ground, walls, skies, buildings, foreground and moving
// things, one look for each port. Light comes from the upper left and every
// standing thing throws a strong shadow down and to the right.
//
// The game never calls paintMap for a module chapter, so dress() is called
// from enterArea: it paints (once) and swaps the textures in.
import { PAL, sh, hash, tex, stoneWall, flag } from './art.js';
import { W, H } from '../../config.js';
import { paintWater, depthAt } from '../../core/water.js';

const SHADOW = '#1a0c2a';

const LAND = {
  calicut:  { sky: 3, earth: '#a8503a', road: '#c07c4a', sea: '#2a7a80', wall: '#9a4a32', skyline: ['#3c5a74', '#6a94a0', '#b8c8b0', '#ffdfa0'] },
  malacca:  { sky: 2, earth: '#4a7438', road: '#8a5a34', sea: '#3a6a5c', wall: '#c8bca0', skyline: ['#4a6a9a', '#88a8b8', '#f0c088', '#ffe0a8'] },
  beijing:  { sky: 3, earth: '#8a8478', road: '#e4ded0', sea: '#3a6a80', wall: '#a82c24', skyline: ['#7a9ac8', '#a8c0dc', '#d8dce0', '#f4e8d0'] },
  nagasaki: { sky: 3, earth: '#566a48', road: '#8a8a94', sea: '#24406a', wall: '#6a6a76', skyline: ['#1e2450', '#4a4478', '#b86a80', '#f4a070'] },
};

// Sea colours for each port, shallow to abyss, with the light that hits the crests.
const SEAS = {
  calicut:  { shallow: '#62c4b0', mid: '#34988e', deep: '#2a7a80', abyss: '#1e5a6e', crest: '#a8ecd8', crestHi: '#fff0c8', trough: '#103848', glint: '#fff8e0', foam: '#fff6e4', foamD: '#b4e4d0', bank: '#0e2e3c' },
  malacca:  { shallow: '#6ab89a', mid: '#44907c', deep: '#3a6a5c', abyss: '#2a4c4e', crest: '#a8dcc0', crestHi: '#fff0c8', trough: '#142c34', glint: '#fff8e0', foam: '#f4f4e4', foamD: '#b0d8c0', bank: '#10282e' },
  beijing:  { shallow: '#6ab0c8', mid: '#4a8aa8', deep: '#3a6a80', abyss: '#2a5068', crest: '#b0dcec', crestHi: '#f4f8ff', trough: '#183448', glint: '#ffffff', foam: '#f4fafc', foamD: '#b8d8e4', bank: '#14303e' },
  nagasaki: { shallow: '#4a7eb0', mid: '#325c94', deep: '#24406a', abyss: '#1a2e54', crest: '#d098b8', crestHi: '#ffc490', trough: '#101c3c', glint: '#f4a070', foam: '#f4e4e8', foamD: '#a8a8cc', bank: '#0e1838' },
};

// Far land: [colour, height, tallest, shape, spacing]. 0 rounded, 1 sharp, 2 roofs, 3 islands.
const FAR = {
  calicut:  [['#6a8a9a', 48, 44, 0, 130], ['#3c6a62', 48, 30, 0, 71], ['#2a5a3a', 48, 18, 0, 23]],
  malacca:  [['#7a90b0', 32, 30, 3, 150], ['#40705a', 32, 18, 3, 97]],
  beijing:  [['#8a9ac0', 48, 46, 1, 90], ['#b8862c', 48, 24, 2, 62], ['#8a5a2a', 48, 14, 2, 41]],
  nagasaki: [['#4a4a7a', 48, 46, 1, 70], ['#2c3458', 48, 34, 0, 57], ['#1c2c34', 48, 20, 0, 19]],
};
const DRAG = [0.55, 0.38, 0.2];
const RAIN_SLANT = 0.28;   // sideways pixels for each pixel the rain falls

// ---------------------------------------------------------------- painter

function painter(c) {
  const R = (col, x, y, w = 1, h = 1, a = 1) => {
    if (w <= 0 || h <= 0) return;
    c.globalAlpha = a; c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); c.globalAlpha = 1;
  };
  const E = (col, cx, cy, rx, ry, a = 1) => {
    for (let j = -ry; j <= ry; j++) { const half = Math.round(rx * Math.sqrt(Math.max(0, 1 - (j * j) / (ry * ry + 0.5)))); R(col, cx - half, cy + j, half * 2 + 1, 1, a); }
  };
  return { R, E };
}
// smooth patches, so the earth never reads as flat squares
function soft(x, y, size, s) {
  const gx = Math.floor(x / size), gy = Math.floor(y / size), fx = x / size - gx, fy = y / size - gy;
  const a = hash(gx, gy, s), b = hash(gx + 1, gy, s), c = hash(gx, gy + 1, s), d = hash(gx + 1, gy + 1, s);
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
}

// ---------------------------------------------------------------- the ground

const FLOOR = '.,_:sdv~';

// Three textures: key, key + '_b' (water one step on), key + '_top' (over the people).
function ground(scene, theme, rows, decor) {
  const key = 'c16_ground_' + theme;
  if (scene.textures.exists(key)) return key;
  const L = LAND[theme], mw = rows[0].length, mh = rows.length;
  const make = k => scene.textures.createCanvas(k, mw * 16, mh * 16);
  const texA = make(key), texB = make(key + '_b'), texTop = make(key + '_top');
  const at = (x, y) => rows[Math.max(0, Math.min(mh - 1, y))][Math.max(0, Math.min(mw - 1, x))];
  const under = (x, y) => {   // what lies beneath a picture or a thing
    const c = at(x, y);
    if (FLOOR.includes(c)) return c;
    for (let d = 1; d < 10; d++) for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
      const n = at(x + dx * d, y + dy * d);
      if (FLOOR.includes(n)) return n;
    }
    return '.';
  };
  const top = painter(texTop.getContext());

  [texA, texB].forEach((t, f) => {
    const c = t.getContext(), { R, E } = painter(c);
    // floors and stairs
    for (let ty = L.sky; ty < mh; ty++) for (let tx = 0; tx < mw; tx++) {
      const x = tx * 16, y = ty * 16, ch = at(tx, ty);
      if (ch === 'H' || ch === 'R') continue;
      floor(R, E, theme, L, at, under(tx, ty), tx, ty, f);
      if (ch === 'E') {                                   // the stone quay and its bollards
        const col = theme === 'calicut' ? '#b4603c' : theme === 'nagasaki' ? '#6a6a76' : '#a89880';
        R(col, x, y, 16, 16); R(sh(col, 1.6), x, y, 16, 3); R(sh(col, -1.2), x, y + 9, 16, 1); R(sh(col, -1.2), x + (tx % 2) * 7 + 3, y + 3, 1, 13); R(sh(col, -1.8), x, y + 13, 16, 3);
        if (tx % 4 === 1) { R(SHADOW, x + 9, y + 3, 7, 3, 0.4); R('#2a2430', x + 6, y - 3, 4, 7); R('#8a8aa0', x + 6, y - 3, 1, 7); }
      }
      if (ch === 'd') {                                   // lit treads and dark risers
        const col = theme === 'beijing' ? '#e4ded0' : theme === 'nagasaki' ? '#8a8a94' : theme === 'malacca' ? '#c8bca0' : '#c46a48';
        for (let j = 0; j < 16; j += 4) { R(sh(col, 1), x, y + j, 16, 1); R(col, x, y + j + 1, 16, 2); R(sh(col, -1.5), x, y + j + 3, 16, 1); }
        for (const [dx, edge] of [[-1, 0], [1, 12]]) if (at(tx + dx, ty) !== 'd') { R(sh(col, -0.6), x + edge, y, 4, 16); R(sh(col, 1.2), x + edge, y, 1, 16); R(SHADOW, x + edge + (dx < 0 ? 4 : -3), y, 3, 16, 0.3); }
      }
    }
    // walls and terrace faces
    for (let ty = L.sky; ty < mh; ty++) for (let tx = 0; tx < mw; tx++) {
      const ch = at(tx, ty);
      if (ch === 'H' || ch === 'R') wall(R, theme, L, at, tx, ty, ch);
    }
    // cast shadows: under walls, beside walls, and long ones from buildings
    const tall = ch => ch === 'H' || ch === 'R';
    for (let ty = L.sky; ty < mh; ty++) for (let tx = 0; tx < mw; tx++) {
      const x = tx * 16, y = ty * 16;
      if (tall(at(tx, ty)) || at(tx, ty) === 'd') continue;
      if (ty > L.sky && tall(at(tx, ty - 1))) { R(SHADOW, x, y, 16, 8, 0.42); R(SHADOW, x, y + 8, 16, 6, 0.22); }
      if (tx && tall(at(tx - 1, ty))) { R(SHADOW, x, y, 7, 16, 0.36); R(SHADOW, x + 7, y, 5, 16, 0.18); }
    }
    c.globalAlpha = 0.4; c.fillStyle = SHADOW;
    for (const [sprite, ax, ay, o] of decor) {
      if ((o && o.flat) || /carrack|junk|dutchship/.test(sprite) || !scene.textures.exists(sprite)) continue;
      const img = scene.textures.get(sprite).getSourceImage();
      const half = img.width * 0.42, cx = ax * 16 + 8 + ((o && o.dx) || 0), base = ay * 16 + 13, reach = Math.min(34, img.height * 0.42), up = img.height * 0.55;
      c.beginPath();
      c.moveTo(cx - half, base); c.lineTo(cx - half + reach * 0.6, base + reach * 0.45); c.lineTo(cx + half + reach, base + reach * 0.45);
      c.lineTo(cx + half + reach, base - up + reach * 0.45); c.lineTo(cx + half, base - up); c.lineTo(cx + half, base);
      c.closePath(); c.fill();
    }
    c.globalAlpha = 1;
    skyline(painter(c), theme, L, mw * 16);
    // standing things, row by row so the nearer ones overlap the farther
    for (let ty = 0; ty < mh; ty++) for (let tx = 0; tx < mw; tx++) if (!'QT'.includes(at(tx, ty))) thing(R, E, top, theme, at(tx, ty), tx, ty, f);
    if (theme === 'calicut') for (const [x0, x1] of [[11, 13], [18, 27], [32, 34]]) {   // cloth strung across the street
      const a = x0 * 16 - 4, b = x1 * 16 + 4;
      for (let x = a; x < b; x++) {
        const k = (x - a) / (b - a), y = 10 * 16 + Math.round(Math.sin(k * Math.PI) * 9);
        top.R('#3a2418', x, y, 1, 1);
        const i = (x - a) % 11;
        if (i < 8) top.R(['#e8a02c', '#c8262c', '#2a7a80', '#f4ead0'][((x - a) / 11 | 0) % 4], x, y + 1, 1, 9 - Math.abs(i - 3.5) * 1.5);
      }
    }
  });
  texA.refresh(); texB.refresh(); texTop.refresh();
  return key;
}

function floor(R, E, theme, L, at, ch, tx, ty, f) {
  const x = tx * 16, y = ty * 16, n = i => hash(tx, ty, i);
  const patches = (base, k = 0.6) => {
    R(base, x, y, 16, 16);
    for (let j = 0; j < 16; j += 2) for (let i = 0; i < 16; i += 2) {
      const v = soft(x + i, y + j, 29, 7) * 0.65 + soft(x + i, y + j, 9, 8) * 0.35;
      if (v > 0.6) R(sh(base, k), x + i, y + j, 2, 2); else if (v < 0.38) R(sh(base, -k), x + i, y + j, 2, 2);
    }
    for (let i = 0; i < 3; i++) { const px = x + (n(i) * 13 | 0), py = y + (n(i + 20) * 13 | 0); R(sh(base, -1.3), px, py + 1, 3, 1); R(sh(base, 1.2), px, py, 2, 1); }
  };
  const tufts = col => {
    if (n(32) <= 0.6) return;
    const gx = x + 3 + (n(33) * 8 | 0), gy = y + 6 + (n(34) * 7 | 0);
    R(sh(col, 1.2), gx, gy, 1, 3); R(col, gx + 2, gy - 2, 1, 5); R(sh(col, -1), gx + 4, gy, 1, 3);
    if (n(35) > 0.7) R([PAL.saffron, '#e8506a', '#f4f1e8'][n(36) * 3 | 0], gx + 2, gy - 3, 2, 2);
  };

  if (ch === '~') {
    // the shared water painter, tinted for this port (shallows glow, foam at the quays)
    const wet = (a, b) => { const c = at(a, b); return c === '~' || c === 'X'; };
    paintWater((col, px, py, w, hh) => R(col, x + px, y + py, w, hh), tx, ty, f, {
      land: { u: !wet(tx, ty - 1), d: !wet(tx, ty + 1), l: !wet(tx - 1, ty), r: !wet(tx + 1, ty) },
      depth: depthAt(wet, tx, ty), pal: SEAS[theme],
    });
  } else if (ch === 'v') {
    R('#3a2416', x, y, 16, 16);
    for (let j = 0; j < 16; j += 4) { R(sh('#a8743f', n(j) - 0.5), x, y + j, 16, 3); R('#e0b878', x, y + j, 16, 1); }
    if (at(tx - 1, ty) === '~') { R('#3a2416', x, y, 3, 16); R('#c9a070', x, y + 2, 2, 4); }
    if (at(tx + 1, ty) === '~') { R('#3a2416', x + 13, y, 3, 16); R('#c9a070', x + 14, y + 2, 2, 4); }
  } else if (theme === 'calicut') {
    if (ch === ':') {                                     // wet sand and shells
      patches('#d8b078', 0.5);
      if (at(tx, ty + 1) === '~' || at(tx, ty + 1) === 'E') R('#a87c58', x, y + 10, 16, 6, 0.6);
      if (n(8) > 0.8) R('#f4ead8', x + 4 + (n(9) * 8 | 0), y + 5, 3, 2);
    } else if (ch === ',') {                              // the market street, big laterite flags
      const col = sh(L.road, (hash((tx + (ty % 2)) >> 1, ty, 4) - 0.5) * 1.1);
      R(col, x, y, 16, 16); R(sh(col, -1.2), x, y + 15, 16, 1); R(sh(col, 1), x, y, 16, 1);
      if ((tx + (ty % 2)) % 2 === 0) { R(sh(col, -1.2), x, y, 1, 16); R(sh(col, 1), x + 1, y, 1, 15); }
      for (let i = 0; i < 4; i++) R(sh(col, -0.7), x + (n(i) * 14 | 0), y + (n(i + 9) * 14 | 0), 2, 1);
      if (n(12) > 0.86) R([PAL.saffron, '#c8262c', '#6a8a2a'][n(13) * 3 | 0], x + 3 + (n(14) * 8 | 0), y + 5 + (n(15) * 7 | 0), 3, 2);   // spilt spice
      if (at(tx, ty - 1) !== ',') { R('#e0b890', x, y, 16, 4); R(sh(L.road, -1.8), x, y + 4, 16, 2); }
      if (at(tx, ty + 1) !== ',') { R('#e0b890', x, y + 11, 16, 3); R(sh(L.road, -1.8), x, y + 14, 16, 2); }
    } else {                                              // red earth, puddles holding the sky
      patches(L.earth, 0.5); tufts(PAL.palm);
      if (n(40) > 0.9) { E(sh(L.earth, -1), x + 8, y + 9, 7, 3); E('#6a94a0', x + 8, y + 9, 5, 2); R(PAL.light, x + 5 + f * 2, y + 8, 4, 1); }
    }
  } else if (theme === 'malacca') {
    if (ch === ',') {                                     // the long timber wharf
      R('#3a2416', x, y, 16, 16);
      for (let j = 0; j < 16; j += 5) { const col = sh(L.road, n(j) - 0.4); R(col, x, y + j, 16, 4); R(sh(col, 1.1), x, y + j, 16, 1); R('#2a1a10', x + ((tx * 7 + ty * 3 + j) * 5) % 16, y + j, 1, 4); }
    } else if (ch === '_' && (ty === 11 || ty === 12 || (tx >= 14 && tx <= 16))) {   // the paved road
      const col = sh('#b0a488', (hash(tx * 2 + ty, ty, 4) - 0.5) * 1.3);
      R('#6a5e4c', x, y, 16, 16);
      for (let j = 0; j < 16; j += 8) for (let i = (j ? -4 : 0); i < 16; i += 8) { const a = Math.max(0, i), w = Math.min(16, i + 7) - a; R(sh(col, (hash(tx * 16 + i, ty * 16 + j, 3) - 0.5)), x + a, y + j, w, 7); R(sh(col, 1.2), x + a, y + j, w, 1); }
    } else if (ch === '_') {                              // the trodden earth of the yard
      patches('#a8805a', 0.55); tufts('#4a6a30');
      if (n(8) > 0.8) { E('#8a8474', x + 4 + (n(9) * 8 | 0), y + 5 + (n(10) * 7 | 0), 2, 1); R('#c8c0a8', x + 4 + (n(9) * 8 | 0), y + 4 + (n(10) * 7 | 0), 2, 1); }
    } else { patches(L.earth, 0.8); tufts('#2a5a2a'); }
  } else if (theme === 'beijing') {
    if (ch === ',') {                                     // the marble way: slabs with veins and carved clouds
      const tone = soft(x, y, 30, 12) * 0.6 + hash(tx >> 1, ty, 13) * 0.4, slab = tone > 0.62 ? '#efe9db' : tone < 0.36 ? '#d6cfbc' : L.road;
      R(slab, x, y, 16, 16); R('#b4ac98', x + (ty % 2) * 8, y, 1, 16); R('#b4ac98', x, y, 16, 1); R('#fffaf0', x, y + 1, 16, 1); R('#fffaf0', x + 1 + (ty % 2) * 8, y + 1, 1, 15);
      for (let i = 0; i < 2; i++) {                       // grey-blue veins
        const vx = x + 2 + (n(i) * 11 | 0), vy = y + 3 + (n(i + 4) * 8 | 0);
        for (let k = 0; k < 6; k++) R(k % 2 ? '#b8b4c0' : '#cfcbd4', vx + k, vy + (k >> 1), 1, 1);
      }
      if (n(7) > 0.82) { R('#b8b4a8', x + 4, y + 10, 5, 1); R('#b8b4a8', x + 9, y + 11, 1, 2); }    // a hairline crack
      if (at(tx, ty - 1) === ',' && at(tx, ty + 1) === ',' && (tx % 6 === 3 || tx % 6 === 4)) {   // a carved cloud roundel astride the middle seam
        const cy = at(tx, ty - 2) !== ',' ? y + 16 : y, ox = tx % 6 === 3 ? x + 16 : x;
        E('#a89c84', ox, cy + 1, 13, 12); E('#efe6d2', ox, cy, 12, 11); E('#c4b89c', ox, cy, 9, 8); E('#efe6d2', ox, cy, 7, 6); E('#c4b89c', ox, cy, 4, 3); E('#efe6d2', ox - 1, cy - 1, 2, 1);
        for (const [dx, dy] of [[-10, 0], [10, 0], [0, -9], [0, 9]]) R('#a89c84', ox + dx - 1, cy + dy, 3, 2);
      }
      if (at(tx, ty - 1) !== ',') R('#b8a888', x, y, 16, 3);
      if (at(tx, ty + 1) !== ',') { R('#b8a888', x, y + 13, 16, 3); R(SHADOW, x, y + 15, 16, 1, 0.5); }
    } else if (ch === 's') {                              // the exam yard: swept tan earth with rake furrows
      patches('#c4a070', 0.45);
      for (let j = 2; j < 16; j += 4) {
        for (let i = 0; i < 16; i += 4) { const wob = Math.round(Math.sin((x + i) / 9 + j) * 0.9); R('#a8845a', x + i, y + j + wob, 4, 1); R('#dcbc8c', x + i, y + j + wob + 1, 4, 1); }
      }
      if (n(8) > 0.85) { R('#f1ece0', x + 4, y + 6, 6, 4); R('#6a5a4a', x + 5, y + 7, 4, 1); R(SHADOW, x + 5, y + 10, 6, 1, 0.3); }
      if (n(12) > 0.9) { R('#8a6a44', x + 3, y + 9, 2, 3); R('#8a6a44', x + 9, y + 5, 2, 3); }    // footprints
    } else {                                              // grey brick laid herringbone, worn and mossy
      R('#4e4a44', x, y, 16, 16);
      for (let j = 0; j < 16; j += 8) for (let i = 0; i < 16; i += 8) {
        const flat = ((i + j) / 8) % 2, col = sh(L.earth, (hash(tx * 2 + i, ty * 2 + j, 6) - 0.5) * 1.1 + (soft(x + i, y + j, 36, 14) - 0.5) * 1.1);
        for (let k = 0; k < 8; k += 4) {
          if (flat) { R(col, x + i, y + j + k, 7, 3); R(sh(col, 0.8), x + i, y + j + k, 7, 1); R(sh(col, -0.7), x + i + 6, y + j + k, 1, 3); }
          else { R(col, x + i + k, y + j, 3, 7); R(sh(col, 0.8), x + i + k, y + j, 1, 7); R(sh(col, -0.7), x + i + k + 2, y + j, 1, 7); }
        }
      }
      if (n(5) > 0.9) { R('#d8a830', x + 5, y + 7, 3, 2); R('#e8c04c', x + 9, y + 10, 2, 2); R('#a87820', x + 6, y + 8, 1, 1); }   // fallen ginkgo leaves
      if (n(6) > 0.86) { for (let k = 0; k < 7; k++) R(k % 3 ? '#2a2620' : '#3a3630', x + 3 + k, y + 3 + (k >> 1) + (k % 2), 1, 1); }  // a crack
      if (n(9) > 0.82) { R('#5a7a3a', x + 2 + (n(10) * 9 | 0), y + 7, 3, 1); R('#7a9a4a', x + 3 + (n(10) * 9 | 0), y + 6, 1, 1); }       // moss in the joints
    }
  } else {                                                // Nagasaki
    if (ch === ',') {                                     // rounded stone street
      R('#3a3a48', x, y, 16, 16);
      for (let j = 0; j < 3; j++) for (let i = -1; i < 3; i++) {
        const px = x + i * 7 + (j % 2) * 3, a = Math.max(px, x), b = Math.min(px + 6, x + 16);
        if (b <= a) continue;
        const col = sh(L.road, (hash(tx * 3 + i, ty * 3 + j, 5) - 0.5) * 1.4);
        R(col, a, y + j * 5 + 1, b - a, 4); R(sh(col, 1.1), a, y + j * 5 + 1, b - a, 1);
      }
    } else {                                              // moss, gravel and fallen maple
      patches(L.earth, 0.7); tufts('#2c4a34');
      if (n(9) > 0.8) { R('#c8402c', x + 4 + (n(10) * 8 | 0), y + 4 + (n(11) * 8 | 0), 3, 2); R('#e8702c', x + 9, y + 11, 2, 2); }
    }
  }
}

function wall(R, theme, L, at, tx, ty, ch) {
  const x = tx * 16, y = ty * 16, n = i => hash(tx, ty, i + 40), head = at(tx, ty - 1) !== ch, foot = at(tx, ty + 1) !== ch;
  if (theme === 'beijing' && ch === 'R') {                // vermilion city wall under yellow tiles
    R(L.wall, x, y, 16, 16); R(sh(L.wall, -0.9), x, y + 11, 16, 5);
    R('#d8a830', x, y, 16, 6); for (let i = 0; i < 16; i += 4) { R('#f4d060', x + i, y, 2, 5); R('#8a6418', x + i + 3, y, 1, 6); }
    R(SHADOW, x, y + 6, 16, 3, 0.4);
    for (const sx of [3, 11]) { R('#e8c04c', x + sx, y + 9, 2, 2); R('#fff0a0', x + sx, y + 9, 1, 1); R('#8a6418', x + sx + 1, y + 10, 1, 1); }
    R(sh(L.wall, 0.8), x + (tx % 2) * 8 + 7, y + 6, 1, 10); R(sh(L.wall, -1.4), x, y + 15, 16, 1);
    return;
  }
  if (theme === 'beijing') {                              // white marble terrace with a carved rail
    R('#d8d0bc', x, y, 16, 16);
    if (head) { R('#fffaf0', x, y, 16, 2); R('#8a8070', x, y + 9, 16, 2); R('#fffaf0', x + 2, y - 3, 4, 12); R('#b8ae98', x + 5, y - 3, 1, 12); R('#f4eee0', x + 1, y - 5, 6, 3); R('#b8ae98', x + 8, y + 4, 8, 4); }
    else { R('#b8ae98', x, y, 16, 2); R('#fffaf0', x, y + 2, 16, 1); R('#a89c84', x + 8, y + 3, 1, 10); R('#8a8070', x + 3, y + 6, 3, 4); }
  } else if (theme === 'calicut') {                       // laterite blocks, moss along the top
    R(L.wall, x, y, 16, 16);
    for (let j = 0; j < 16; j += 6) { const o = ((j / 6 + ty) % 2) * 8 + 2; R(sh(L.wall, -1.5), x, y + j + 5, 16, 1); R(sh(L.wall, -1.5), x + o, y + j, 1, 5); R(sh(L.wall, 1), x + o + 1, y + j, 6, 1); }
    for (let i = 0; i < 9; i++) R(sh(L.wall, -0.8), x + (n(i) * 15 | 0), y + (n(i + 9) * 15 | 0), 1, 1);
    if (head) { R('#e0a878', x, y, 16, 3); R(SHADOW, x, y + 3, 16, 2, 0.35); if (n(2) > 0.45) { R(PAL.palm, x + 2, y, 11, 4); R('#6fb04c', x + 3, y, 6, 1); R(PAL.palm, x + 5, y + 4, 1, 3 + (n(3) * 6 | 0)); } }
  } else if (theme === 'malacca') {                       // the fort: pale cut stone with battlements
    R(L.wall, x, y, 16, 16);
    for (let j = 0; j < 2; j++) { const o = (j + ty) % 2 ? 9 : 2; R(sh(L.wall, -1.5), x, y + j * 8 + 7, 16, 1); R(sh(L.wall, -1.5), x + o, y + j * 8, 1, 7); R(sh(L.wall, 1), x + o + 1, y + j * 8, 6, 1); }
    if (n(5) > 0.7) R('#7a8a5a', x + 3, y + 10, 6, 4);
    if (tx % 6 === 2) { R(sh(L.wall, 0.9), x + 2, y, 7, 16); R(sh(L.wall, -1.4), x + 9, y, 3, 16); R(SHADOW, x + 12, y, 4, 16, 0.3); }   // buttress
    else if (tx % 6 === 5 && !head) { R('#24182a', x + 6, y + 2, 3, 9); R(sh(L.wall, 1.2), x + 5, y + 1, 5, 1); }                       // arrow slit
    if (!head) R(SHADOW, x, y + 8, 16, 8, 0.18);
    if (head) { R(sh(L.wall, 0.9), x, y, 16, 4); R(sh(L.wall, -1.6), x, y + 4, 16, 2); for (const i of [1, 9]) { R(L.wall, x + i, y - 6, 6, 6); R(sh(L.wall, 1.2), x + i, y - 6, 6, 1); R(sh(L.wall, -1.2), x + i + 5, y - 6, 1, 6); } }
  } else {                                                // Nagasaki: fitted boulders
    R('#2c2c38', x, y, 16, 16);
    for (const [cx, cy, rx] of [[4, 4, 4], [12, 5, 4], [7, 11, 5], [15, 12, 3], [0, 12, 3]]) {
      const col = sh(L.wall, n(cx) - 0.5), a = x + Math.max(0, cx - rx), w = Math.min(16, cx + rx) - Math.max(0, cx - rx);
      R(col, a, y + cy - 3, w, 7); R(sh(col, 1.2), a, y + cy - 3, w - 1, 1); R(sh(col, -1.1), a, y + cy + 3, w, 1);
    }
    if (head) { R('#3a3e4a', x, y - 2, 16, 4); R('#8a90a8', x, y - 2, 16, 1); }
  }
  if (foot) R(sh(L.wall, -2), x, y + 13, 16, 3);
}

// the small standing things that the map letters stand for
function thing(R, E, top, theme, ch, tx, ty, f) {
  const x = tx * 16, y = ty * 16, n = i => hash(tx, ty, i + 90);
  const up = (col, px, py, w, h) => (py < y ? top.R : R)(col, px, py, w, h);
  if (ch === 'Q') {                                       // a tall coconut palm
    const s = f ? 1 : 0, lean = n(1) > 0.5 ? 1 : -1;
    R(SHADOW, x + 10, y + 11, 20, 5, 0.32);
    for (let i = 0; i < 14; i++) { const px = x + 7 + Math.round(lean * i * i / 40); up(i % 2 ? '#b08a54' : '#8a6238', px, y + 13 - i * 3, 3, 3); up('#4e3820', px + 2, y + 13 - i * 3, 1, 3); }
    const cx = x + 8 + lean * 5, cy = y - 27;
    for (const [dx, dy] of [[-1, 0], [1, 0], [-0.8, -0.6], [0.8, -0.6], [-0.7, 0.6], [0.7, 0.6], [0, -0.9]]) for (let i = 1; i < 17; i++) {
      const lx = cx + dx * i + (i > 10 ? s * Math.sign(dx) : 0), ly = cy + dy * i * 0.7 + (i * i) / 20;
      top.R(dx < 0 ? '#6fb04c' : PAL.palm, lx, ly, 2, 3); top.R('#1c5232', lx, ly + 3, 1, 2);
    }
    top.E('#a8642a', cx - 1, cy + 3, 2, 2); top.E('#8a4a20', cx + 3, cy + 4, 2, 2);
  } else if (ch === 'T') {                                // ginkgo in Beijing, pine or maple in Nagasaki
    R(SHADOW, x + 14, y + 12, 16, 5, 0.34);
    R('#5a3a28', x + 6, y - 2, 4, 17); R('#8a5a3a', x + 6, y - 2, 1, 17); up('#5a3a28', x + 7, y - 12, 2, 10);
    const cols = theme === 'beijing' ? ['#b8802c', '#e8b83c', '#ffe080'] : n(2) > 0.6 ? ['#8a2a28', '#c8402c', '#f07840'] : ['#16382c', '#2c5a40', '#4a8a58'];
    const flat = theme === 'nagasaki';
    for (const [dx, dy, r] of flat ? [[0, -6, 11], [13, -13, 9], [4, -20, 8]] : [[2, -12, 9], [13, -11, 9], [8, -22, 9], [8, -12, 10]]) {
      top.E(cols[0], x + dx, y + dy, r, flat ? 4 : 7); top.E(cols[1], x + dx - 2, y + dy - 2, r - 3, flat ? 2 : 4); top.R(cols[2], x + dx - 4, y + dy - (flat ? 3 : 5), 4, 2);
    }
  } else if (ch === 'N') {                                // a spice stall under striped cloth
    R(SHADOW, x + 6, y + 13, 22, 6, 0.34);
    up('#6a4630', x - 3, y - 12, 2, 26); up('#6a4630', x + 17, y - 12, 2, 26);
    R('#8a5a34', x - 4, y + 7, 24, 8); R('#c89060', x - 4, y + 7, 24, 1);
    ['#c8262c', '#e8a02c', '#6a8a2a'].forEach((col, i) => { const px = x - 4 + i * 8; R('#a8845a', px + 1, y + 4, 7, 4); E(col, px + 4, y + 3, 3, 2); R(col, px + 3, y - 1, 2, 3); R(sh(col, 1.3), px + 3, y - 1, 1, 1); });
    for (let i = -6; i < 22; i += 4) { const col = (i + 6) % 8 ? '#f4ead0' : [PAL.saffron, '#c8262c', PAL.monsoon, PAL.indigo][tx % 4]; up(col, x + i, y - 19, 4, 8); up(sh(col, -1), x + i, y - 11, 4, 2); up(col, x + i + 1, y - 9, 2, 2); }
  } else if (ch === 'Z') {                                // a bronze cannon on its carriage
    R(SHADOW, x + 6, y + 12, 16, 4, 0.34);
    R('#5a3622', x + 1, y + 7, 13, 6); E('#2a1a10', x + 4, y + 13, 3, 3); E('#2a1a10', x + 12, y + 13, 3, 3);
    R('#8a6a34', x + 2, y + 2, 16, 6); R('#d8b060', x + 2, y + 2, 16, 1); R('#1a1018', x + 17, y + 3, 2, 4);
  } else if (ch === 'L') {                                // a lantern on a post
    R(SHADOW, x + 8, y + 13, 12, 3, 0.34);
    if (theme === 'nagasaki') {
      R('#8a8a94', x + 6, y + 3, 4, 12); R('#a8a8b4', x + 2, y - 4, 12, 8); R('#ffd58a', x + 5, y - 2, 6, 4); R('#6a6a76', x, y - 7, 16, 3); R('#a8a8b4', x + 6, y - 10, 4, 3); R('#6a6a76', x + 3, y + 13, 10, 3);
    } else {
      up('#3a2418', x + 7, y - 10, 2, 25); up('#3a2418', x + 3, y - 10, 10, 2);
      for (const dx of [3, 13]) { top.E('#d6432e', x + dx, y - 4, 3, 4); top.R('#e8b84a', x + dx - 2, y - 9, 4, 1); top.R('#ffd58a', x + dx - 1, y - 5 + f, 2, 3); }
    }
  } else if (ch === 'n') {                                // the notice board with the shogun's edict
    R(SHADOW, x + 9, y + 13, 18, 4, 0.34);
    R('#5a3622', x, y - 2, 2, 17); R('#5a3622', x + 14, y - 2, 2, 17); up('#3a3e4a', x - 3, y - 8, 22, 4);
    up('#c89060', x + 1, y - 3, 14, 10); for (const i of [3, 6, 9, 12]) up('#22202e', x + i, y - 1, 1, 6);
  }
}

// Palms, ginkgos and pines stand as their own pictures.
function treeTex(scene, theme, ch, v) {
  const key = `c16_tree_${theme}_${ch}${v}`;
  tex(scene, key, 80, 88, ({ A: a0, E: e0 }) => {
    // thing() passes a shadow's see-through amount last, which this R would ignore
    const dx = -v * 16, R = (col, x, y, w, h, a = 1) => a0(col, a, x + dx, y, w, h);
    const E = (col, cx, cy, rx, ry, a) => e0(col, cx + dx, cy, rx, ry, a);
    const e = (col, cx, cy, rx, ry) => E(col, cx, cy, rx + 0.5, ry + 0.5);
    thing(R, e, { R, E: e }, theme, ch, 2 + v, 4, 0);
  });
  return key;
}

// ---------------------------------------------------------------- sky and far land

function skyline({ R, E }, theme, L, w) {
  const h = L.sky * 16, cols = L.skyline;
  for (let y = 0; y < h; y++) { const k = y / h * 3, i = Math.min(2, k | 0); R(cols[i], 0, y, w, 1); if ((k - i) > 0.55) for (let x = y % 2; x < w; x += 2) R(cols[i + 1], x, y); }
  if (theme === 'calicut') {                             // monsoon clouds piling up, rain hanging under them
    for (let i = 0; i < 9; i++) { const cx = i * 84 + 20, cy = 9 + (hash(i, 1, 3) * 7 | 0); E('#5a6a84', cx, cy + 4, 30, 6); E('#8a9ab0', cx - 6, cy, 20, 7); E('#e8d8c0', cx - 10, cy - 4, 10, 3); if (i % 3 === 1) for (let k = -20; k < 20; k += 4) R('#8aa0b8', cx + k, cy + 10, 1, 18, 0.5); }
  } else if (theme === 'nagasaki') {
    E('#ffd8a0', w * 0.34, 16, 9, 9);
    for (let i = 0; i < 60; i++) R('#e8e0ff', hash(i, 2, 5) * w, hash(i, 3, 5) * 18);
  } else {
    for (let i = 0; i < 8; i++) { const cx = i * 97 + 30, cy = 8 + (hash(i, 4, 3) * 9 | 0); E('#f4ece0', cx, cy, 24, 3, 0.8); E('#ffffff', cx - 8, cy - 2, 11, 3, 0.8); }
  }
}

function farLayers(scene, theme) {
  return FAR[theme].map(([col, h, tall, kind, span], n) => {
    const key = `c16_far_${theme}_${n}`;
    tex(scene, key, 704, h, ({ R }) => {
      for (let i = -1; i * span < 704 + span; i++) {
        const cx = Math.round(i * span + hash(i, n, 51) * span * 0.6), ph = tall * (0.6 + hash(i, n, 52) * 0.4);
        if (kind === 2) {                                 // palace roofs, one behind another
          const half = span * 0.38 | 0;
          R(sh('#a82c24', -0.6 - n * 0.2), cx - half + 6, h - ph * 0.55, half * 2 - 12, ph);
          for (let j = 0; j < ph * 0.45; j++) { const s = half * (0.55 + 0.45 * j / (ph * 0.45)) | 0; R(j % 3 ? col : sh(col, 0.8), cx - s, h - ph + j, s * 2, 1); }
          R(sh(col, 1.2), cx - half - 3, h - ph * 0.55 - 3, 3, 2); R(sh(col, 1.2), cx + half, h - ph * 0.55 - 3, 3, 2);
          continue;
        }
        const half = kind === 1 ? ph * 0.9 : kind === 3 ? span * 0.3 : span * 0.85;
        for (let x = Math.floor(cx - half); x < cx + half; x++) {
          const d = Math.abs(x - cx) / half;
          const rise = kind === 1 ? ph * (1 - d) + (hash(x >> 2, n, 53) - 0.5) * 4 : ph * (1 - d * d) * (kind === 3 ? 0.8 + hash(x >> 3, n, 55) * 0.3 : 1);
          if (rise < 1) continue;
          R(x < cx ? sh(col, 0.4) : sh(col, -0.6), x, h - rise, 1, rise);
          R(sh(col, 1.3), x, h - rise, 1, 1);
        }
        if (theme === 'malacca' && n === 0) { R('#f4ead0', cx + half + 12, h - 17, 8, 11); R('#5a3622', cx + half + 8, h - 6, 17, 3); }
        if (theme === 'nagasaki' && n === 2) R('#ffc870', cx + 3, h - 6, 2, 2);
      }
    }, { noLine: true });
    return key;
  });
}

// ---------------------------------------------------------------- buildings, foreground, weather

export function paintScenery(scene) {
  const T = (key, w, h, fn, o) => tex(scene, key, w, h, fn, o);
  T('c16_kshop', 80, 72, p => {      // a Malabar shop: white walls, steep thatch, goods in the door
    const { R, E, A, cast, wall, door, pillar, thatch } = p;
    cast(8, 68, 64, 4);
    wall('#efe0c0', 10, 36, 60, 32, 4); R(PAL.laterite, 10, 60, 60, 8);
    door(30, 42, 20, 26, '#5a3622', true);
    for (const [x, col] of [[34, '#c8262c'], [40, PAL.saffron], [46, '#6a8a2a']]) E(col, x, 63, 3, 3);
    for (const x of [15, 56]) { R('#3a2418', x, 44, 9, 11); R('#8a5a34', x + 4, 44, 1, 11); }
    for (const x of [12, 26, 52, 66]) pillar('#5a3622', x, 38, 30, 3);
    thatch('#b8863c', 1, 8, 78, 30, { peak: 0.3 });
    R('#5a3622', 22, 6, 36, 3); A(SHADOW, 0.35, 58, 38, 12, 30);
  });
  T('c16_stilt', 80, 72, p => {      // a Malay house on stilts with a ladder
    const { R, E, A, planks, door, thatch } = p;
    E(SHADOW, 44, 68, 34, 4, 0.4);
    for (let x = 14; x <= 64; x += 16) { R('#4a2c18', x, 52, 4, 18); R('#8a5a34', x, 52, 1, 18); }
    planks('#8a5a30', 10, 32, 60, 24);
    door(34, 36, 12, 20, '#4a2c18', true);
    for (const x of [16, 54]) { R('#2a1a10', x, 38, 10, 9); R(PAL.saffron, x, 38, 3, 9); R('#c89060', x - 1, 47, 12, 2); }
    for (let j = 56; j < 70; j += 4) R('#c89060', 33, j, 14, 2);
    thatch('#8a7a3a', 2, 6, 76, 28, { peak: 0.34 });
    A(SHADOW, 0.35, 58, 34, 12, 22);
  });
  T('c16_hutong', 80, 72, p => {     // a grey brick courtyard gatehouse with a red door
    const { R, cast, bricks, door, roof, lamp, steps } = p;
    cast(8, 68, 64, 4);
    bricks('#8a8e98', 10, 30, 60, 36);
    R('#a82c24', 27, 38, 26, 28); door(31, 42, 18, 24, '#b8312a');
    R('#e8b84a', 29, 39, 22, 2); lamp(19, 46); lamp(61, 46);
    steps('#b8b0a0', 30, 66, 20, 2);
    roof('#5a6070', 5, 12, 70, 20, { lift: 4, top: 0.6, orn: '#c8262c' });
  });
  T('c16_pagoda', 48, 96, p => {     // a three-storey pagoda
    const { R, cast, wall, roof } = p;
    cast(8, 93, 34, 3);
    for (const [y, w] of [[74, 26], [50, 22], [28, 16]]) { wall('#b8312a', 24 - w / 2, y, w, 18, 3); R('#24182a', 21, y + 6, 6, 9); }
    for (const [y, w] of [[62, 40], [39, 34], [17, 28]]) roof('#4a5468', 24 - w / 2, y, w, 13, { lift: 3, top: 0.5 });
    R('#e8b84a', 23, 2, 2, 14); R('#e8b84a', 21, 6, 6, 1); R('#e8b84a', 21, 10, 6, 1);
  });
  T('c16_machiya', 80, 80, p => {    // a two-storey wooden town house
    const { R, A, cast, planks, roof, lattice, door, lamp } = p;
    cast(10, 76, 62, 4);
    planks('#5a3e30', 12, 22, 56, 52);
    for (const x of [16, 34, 52]) lattice(x, 26, 12, 13, '#2a1a14', '#ffdf9a');
    roof('#4a5468', 4, 39, 72, 10, { lift: 2, top: 0.9 });
    lattice(16, 54, 20, 18, '#2a1a14', '#f4e4b8'); door(42, 52, 22, 22, '#3a2418', true);
    for (let x = 42; x < 64; x += 8) { R(PAL.indigo, x, 52, 7, 9); R('#f4f1e8', x + 3, 55, 1, 3); }
    lamp(39, 58, '#e8803a');
    roof('#4a5468', 3, 8, 74, 16, { lift: 3, top: 0.5 });
    A(SHADOW, 0.3, 60, 24, 8, 50);
  });

  T('c16_kshop2', 80, 80, p => {     // a two storey laterite merchant house under tiles
    const { R, A, cast, wall, bricks, door, pillar, roof, planks } = p;
    cast(8, 76, 64, 4);
    wall('#efe0c0', 12, 24, 56, 26, 4);
    for (const x of [18, 35, 52]) { R('#3a2418', x, 30, 10, 14); R('#2a7a80', x, 30, 3, 14); R('#2a7a80', x + 7, 30, 3, 14); }
    bricks('#a8503a', 10, 52, 60, 24);
    door(32, 55, 16, 21, '#5a3622', true);
    for (const x of [14, 54]) { R('#3a2418', x, 58, 12, 10); R(PAL.saffron, x + 1, 63, 10, 4); }
    planks('#7a5232', 6, 47, 68, 5, false);
    for (let x = 8; x < 74; x += 6) R('#5a3622', x, 40, 2, 8);
    R('#5a3622', 6, 40, 68, 2);
    for (const x of [12, 66]) pillar('#5a3622', x, 52, 24, 3);
    roof('#b4553a', 4, 8, 72, 18, { lift: 3, top: 0.55 });
    A(SHADOW, 0.3, 58, 26, 10, 50);
  });
  ['#c8262c', '#2a7a80', '#34406e'].forEach((cloth, v) => T('c16_stall' + v, 60, 52, p => {   // awning, counter and heaped sacks
    const { R, E } = p;
    E(SHADOW, 34, 48, 27, 4, 0.4);
    for (const x of [6, 51]) { R('#5a3622', x, 12, 3, 36); R('#8a5a34', x, 12, 1, 36); }
    R('#3a2418', 9, 18, 42, 16);
    for (let i = 0; i < 5; i++) R([PAL.saffron, '#f4ead0', '#c8262c', '#6a8a2a'][(i + v) % 4], 12 + i * 8, 18, 6, 9 + (i % 2) * 3);
    R('#8a5a34', 4, 33, 52, 7); R('#c89060', 4, 33, 52, 2); R('#5a3622', 4, 39, 52, 2);
    ['#c8262c', '#e8a02c', '#6a8a2a', '#7a3a1a'].forEach((col, i) => {
      const x = 9 + i * 13;
      E('#c9a870', x, 43, 6, 6); E('#a8845a', x + 2, 45, 4, 4); R('#e0c490', x - 5, 38, 11, 2);
      E(col, x, 37, 5, 3); E(sh(col, 0.9), x - 1, 35, 2, 2);
    });
    for (let j = 0; j < 12; j++) for (let x = 2 - (j >> 2); x < 58 + (j >> 2); x++) { const c = ((x + 8) / 7 | 0) % 2 ? '#f4ead0' : cloth; R(j < 4 ? sh(c, 0.6) : j > 9 ? sh(c, -0.7) : c, x, 3 + j, 1, 1); }
    for (let x = 2; x < 58; x += 7) R(((x + 8) / 7 | 0) % 2 ? '#f4ead0' : cloth, x, 15, 5, 3);
  }));
  T('c16_sacks', 30, 26, ({ R, E }) => {
    E(SHADOW, 17, 23, 13, 3, 0.4);
    for (const [x, y, col] of [[9, 17, '#e8a02c'], [21, 18, '#c8262c'], [15, 9, '#6a8a2a']]) {
      E('#c9a870', x, y, 7, 6); E('#a8845a', x + 3, y + 2, 3, 4); R('#e0c490', x - 5, y - 6, 11, 2); E(col, x, y - 6, 4, 2); R(sh(col, 1), x - 2, y - 8, 3, 1);
    }
  });
  T('c16_bastion', 64, 104, p => {   // a fort tower with battlements, gun port and flag
    const { R, A, cast, door } = p;
    cast(8, 100, 50, 5);
    stoneWall(p, '#c8bca0', 10, 40, 44, 58);
    stoneWall(p, '#d8ccb0', 6, 30, 52, 12);
    for (let x = 6; x < 56; x += 11) { R('#d8ccb0', x, 22, 7, 8); R('#f4ead0', x, 22, 7, 1); R('#8a8070', x + 6, 23, 1, 7); }
    A(SHADOW, 0.34, 6, 42, 52, 4); A(SHADOW, 0.3, 42, 42, 12, 56);
    R('#24182a', 26, 54, 12, 10); R('#3a3a46', 28, 57, 8, 5); R('#1a1018', 30, 58, 4, 3);
    door(26, 82, 12, 16, '#5a3622');
    flag(p, 31, 8, ['#f4f1e8', '#2f5fa8', '#f4f1e8']);
  });
  T('c16_chapel', 80, 104, p => {    // the Portuguese church with its bell tower
    const { R, A, cast, wall, roof, door } = p;
    cast(8, 100, 64, 5);
    wall('#efe6d2', 50, 24, 22, 74, 3);
    R('#24182a', 56, 34, 10, 14); R('#d8b060', 58, 39, 6, 7);
    roof('#b4553a', 46, 10, 30, 14, { lift: 2, top: 0.2 });
    R('#e8b84a', 60, 0, 2, 9); R('#e8b84a', 57, 2, 8, 2);
    wall('#efe6d2', 8, 52, 46, 46, 4);
    door(22, 74, 18, 24, '#5a3622');
    R('#24182a', 26, 60, 10, 10); R('#8ac8e8', 28, 62, 6, 6); R('#24182a', 31, 62, 1, 6);
    roof('#b4553a', 2, 32, 58, 22, { lift: 2, top: 0.15 });
    A(SHADOW, 0.3, 64, 26, 8, 72);
  });

  // monsoon rain in two depths. Each streak leans the way it falls, fades in from
  // the top and wraps at the edges so the tile never shows a seam.
  for (const [key, n, len, a, s] of [['c16_rain', 26, 11, 0.85, 2], ['c16_rain_far', 44, 6, 0.6, 5]]) {
    T(key, 128, 128, ({ A }) => {
      for (let i = 0; i < n; i++) {
        const x = hash(i, 1, s) * 128, y = hash(i, 2, s) * 128, l = len + Math.round(hash(i, 3, s) * 4);
        for (let k = 0; k < l; k++) A('#dceefa', a * (0.25 + 0.75 * k / l), (Math.round(x - k * RAIN_SLANT) + 128) % 128, (Math.round(y) + k) % 128, 1, 1);
      }
    }, { noLine: true });
  }
  T('c16_splash', 7, 4, ({ A }) => { A('#e8f6ff', 0.9, 1, 1, 1, 1); A('#e8f6ff', 0.9, 5, 1, 1, 1); A('#e8f6ff', 0.6, 0, 0, 1, 1); A('#e8f6ff', 0.6, 6, 0, 1, 1); A('#e8f6ff', 0.7, 2, 3, 3, 1); }, { noLine: true });
  T('c16_puff', 16, 12, ({ E }) => { E('#d8d0d0', 8, 6, 7, 5, 0.55); E('#f4f0f0', 6, 4, 4, 3, 0.6); }, { noLine: true });
  // the cast shadow of a pennant on its pole: a slanting pole and a waving flag, down and to the right
  for (const k of [0, 1]) T('c16_pennant_sh' + k, 54, 28, ({ A }) => {
    for (let t = 0; t < 30; t++) A(SHADOW, 0.5, t, Math.round(t * 0.4), 1, 2);
    for (let i = 0; i < 17; i++) {
      const x = 15 + i, d = Math.round(Math.sin(i / 3 + k * 2) * 1.3), top = Math.round(x * 0.4) + d, thick = Math.max(1, Math.round((12 - i / 2) * 0.55));
      A(SHADOW, 0.42, x, top, 1, thick);
    }
  }, { noLine: true });
  T('c16_leaf', 5, 4, ({ R }) => { R('#d8a830', 1, 0, 3, 3); R('#ffe080', 1, 0, 2, 1); R('#b8802c', 3, 2, 2, 1); R('#b8802c', 0, 3, 2, 1); }, { noLine: true });
  T('c16_boat', 40, 24, ({ R, E }) => { E('#0a1a2a', 20, 21, 18, 3, 0.35); R('#5a3622', 6, 14, 28, 6); R('#8a5a34', 3, 12, 34, 3); R('#c89060', 3, 12, 34, 1); E('#c9a860', 17, 10, 8, 5); R('#8a6a34', 9, 11, 17, 2); R('#e8d8b0', 30, 2, 1, 10); });
  for (const k of [0, 1]) T('c16_pennant' + k, 22, 36, ({ R }) => {
    R('#3a2418', 1, 0, 2, 36); R('#e8b84a', 0, 0, 4, 2);
    for (let i = 0; i < 16; i++) { const d = Math.round(Math.sin(i / 3 + k * 2) * 2); R(i % 7 < 4 ? PAL.saffron : '#c8262c', 3 + i, 3 + d, 1, 12 - i / 2); }
  });
  for (const theme of ['calicut', 'malacca', 'beijing', 'nagasaki']) {
    T('c16_light_' + theme, W, H, ({ A }) => {          // a soft tint for dusk and monsoon
      if (theme === 'nagasaki') A('#20205a', 0.14, 0, 0, W, H);
      if (theme === 'calicut') A('#104850', 0.07, 0, 0, W, H);
    }, { noLine: true });
  }
}

// What moves in each place. Positions are in tiles.
const LIFE = {
  calicut: {
    pennants: [[18, 5.6], [26, 5.6], [2, 18.5], [42, 18.5]], smoke: [[8, 9.5], [36, 9.5]], boats: [[5, 22], [17, 21], [24, 21.5], [39, 22]],
    porters: [['c16_sailor', 2, 14, 18.9, 'c16_bales'], ['c16_spicer', 26, 39, 16.4, 'c16_crate'], ['c16_weaver', 5, 17, 16.9, 'c16_crate']],
  },
  malacca: {
    pennants: [[13, 6.7], [19, 6.7], [34, 17], [2, 20.5]], smoke: [[31, 7], [39, 7], [35, 12]], boats: [[3, 4], [20, 3], [27, 5], [41, 4], [15, 24]],
    porters: [['c16_dock', 4, 15, 18.8, 'c16_crate'], ['c16_cinnamon', 28, 41, 17.9, 'c16_crate'], ['c16_sailor', 3, 13, 12.6, null]],
  },
  beijing: {
    pennants: [[15, 6], [29, 6], [3, 16], [20, 16]], smoke: [[6, 3], [38, 3], [34, 17]], boats: [],
    porters: [['c16_eunuch', 3, 17, 10, null], ['c16_candidate', 26, 40, 12, 'c16_crate'], ['c16_farmer', 22, 39, 27, null]],
  },
  nagasaki: {
    pennants: [[20, 7], [23, 7], [26, 22]], smoke: [[6, 8], [30, 3.5], [5, 14.5]], boats: [[4, 22], [22, 28], [41, 26], [36, 20]],
    porters: [['c16_retainer', 2, 16, 13.9, null], ['c16_potter', 25, 39, 14.2, 'c16_crate'], ['c16_chinese2', 3, 18, 7.4, null]],
  },
};

// Called from enterArea: swap in the ground and add the far land, the life, the
// weather and the foreground. Everything added goes in S.c16.fx.
export function dress(S, theme, area) {
  if (!LAND[theme]) return;
  paintScenery(S);
  const st = S.c16, c = area.c16;
  const key = ground(S, theme, area.map, c.decor);
  S.groundKey = key;
  S.ground.setTexture(key);
  const old = S.topLayer.list.find(o => o.texture && o.texture.key === 'worldmap_top');
  if (old) old.setTexture(key + '_top');

  const keep = o => { st.fx.push(o); return o; };
  const inWorld = (o, zy) => { if (zy !== undefined) o.zy = zy; S.layer.add(o); return keep(o); };
  const anim = st.anim = { far: [], flags: [], shadows: [], rain: [], splashes: [] };
  farLayers(S, theme).forEach((k, n) => {
    const img = S.add.image(0, LAND[theme].sky * 16, k).setOrigin(0, 1);
    anim.far.push({ img: inWorld(img, -9e7 + n), drag: DRAG[n] });
  });
  const life = LIFE[theme];
  const occ = st.occ = [];
  area.map.forEach((row, ty) => [...row].forEach((ch, tx) => {
    if (ch !== 'Q' && ch !== 'T') return;
    const v = hash(tx, ty, 17) > 0.5 ? 1 : 0;
    const img = inWorld(S.add.image(tx * 16 + 8, ty * 16 + 14, treeTex(S, theme, ch, v)).setOrigin(0.5, 78 / 88));
    occ.push(img);
    if (ch === 'Q') S.tweens.add({ targets: img, angle: { from: -1.3, to: 1.3 }, duration: 1700 + (tx % 5) * 210, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }));
  for (const [x, y] of life.pennants) {
    anim.shadows.push(inWorld(S.add.image(x * 16 + 8, y * 16 + 11, 'c16_pennant_sh0').setOrigin(0.05, 0.1), -4e7));
    anim.flags.push(inWorld(S.add.image(x * 16 + 8, y * 16 + 12, 'c16_pennant0').setOrigin(0.1, 1)));
  }
  life.boats.forEach(([x, y], i) => {
    const b = inWorld(S.add.image(x * 16, y * 16, 'c16_boat').setFlipX(i % 2 === 1));
    S.tweens.add({ targets: b, x: b.x + (i % 2 ? -30 : 30), duration: 6000 + i * 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    S.tweens.add({ targets: b, angle: { from: -3, to: 3 }, duration: 900 + i * 130, yoyo: true, repeat: -1 });
  });
  life.smoke.forEach(([x, y], i) => {
    for (let k = 0; k < 3; k++) {
      const p = S.add.image(x * 16 + 8, y * 16, 'c16_puff').setAlpha(0);
      S.topLayer.add(keep(p));
      S.tweens.add({ targets: p, x: p.x + 14, y: p.y - 34, scale: { from: 0.5, to: 1.6 }, alpha: { from: 0.8, to: 0 }, duration: 2700, delay: k * 900 + i * 230, repeat: -1 });
    }
  });
  // porters and passers-by going about their work
  life.porters.forEach(([sprite, x0, x1, y, load], i) => {
    const who = S.add.container(x0 * 16, y * 16);
    const body = S.add.image(0, 0, sprite).setOrigin(0.5, 1);
    who.add([S.add.ellipse(0, -1, 13, 5, 0x1a0c2a, 0.35), body]);
    if (load) who.add(S.add.image(0, -30, load).setScale(load === 'c16_bales' ? 0.4 : 0.8));
    inWorld(who);
    S.tweens.add({ targets: who, x: x1 * 16, duration: (x1 - x0) * 620, yoyo: true, repeat: -1, delay: i * 500, onYoyo: () => body.setFlipX(true), onRepeat: () => body.setFlipX(false) });
  });

  // screen pieces: the weather and light, then the foreground corners. The world
  // camera never scrolls, so these sit at plain screen positions (a scroll factor
  // of 0 would push them up and to the left of the zoomed view).
  const screen = (o, depth) => keep(o.setDepth(depth));
  if (theme === 'calicut') {
    for (const [tex, fall, alpha, depth] of [['c16_rain_far', 0.23, 0.45, 57], ['c16_rain', 0.38, 0.6, 58]])
      anim.rain.push({ img: screen(S.add.tileSprite(0, 0, W, H, tex).setOrigin(0).setAlpha(alpha), depth), fall });
    for (let i = 0; i < 22; i++) anim.splashes.push(screen(S.add.image(0, 0, 'c16_splash').setVisible(false), 57));
  }
  if (theme === 'beijing') {                              // ginkgo leaves turning in the air
    for (let i = 0; i < 16; i++) {
      const leaf = screen(S.add.image(Math.floor(hash(i, 1, 51) * W), -10, 'c16_leaf').setAlpha(0.9), 57);
      S.tweens.add({ targets: leaf, y: H + 10, duration: 7000 + hash(i, 2, 51) * 5000, delay: hash(i, 3, 51) * 6000, repeat: -1 });
      S.tweens.add({ targets: leaf, x: leaf.x + 40 + hash(i, 4, 51) * 50, angle: 180 + hash(i, 5, 51) * 180, duration: 2300 + hash(i, 6, 51) * 1500, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    }
  }
  screen(S.add.image(0, 0, 'c16_light_' + theme).setOrigin(0), 59);
}

// Anything drawn in front of the hero turns see-through while it covers them.
function seeThrough(S) {
  const st = S.c16;
  const fade = (o, x, y, halfW, tall) => {
    const left = o.x - o.originX * o.displayWidth, top = o.y - o.originY * o.displayHeight;
    const over = left < x + halfW && left + o.displayWidth > x - halfW && top < y && top + o.displayHeight > y - tall;
    o.alpha += ((over ? 0.3 : 1) - o.alpha) * 0.25;
  };
  // in the world only what stands lower than the hero is drawn over them
  for (const o of [...(st.occ || []), ...st.decor.map(d => d.img)]) {
    if ((o.zy ?? o.y) > S.py) fade(o, S.px, S.py, 7, 26);
    else o.alpha = 1;
  }
  const Z = S.Z;
}

export function animate(S, time) {
  seeThrough(S);
  const a = S.c16.anim;
  if (!a) return;
  for (const l of a.far) l.img.x = Math.round(S.camX * l.drag);
  const flap = Math.floor(time / 300) % 2 ? 'c16_pennant1' : 'c16_pennant0';
  for (const f of a.flags) if (f.texture.key !== flap) f.setTexture(flap);
  const flapSh = flap === 'c16_pennant1' ? 'c16_pennant_sh1' : 'c16_pennant_sh0';
  for (const f of a.shadows) if (f.texture.key !== flapSh) f.setTexture(flapSh);
  for (const r of a.rain) { r.img.tilePositionY = -time * r.fall % 128; r.img.tilePositionX = time * r.fall * RAIN_SLANT % 128; }
  // drops breaking on the ground: each splash shows briefly, then jumps elsewhere
  a.splashes.forEach((p, i) => {
    const t = time + i * 137, beat = Math.floor(t / 420);
    p.setVisible(t % 420 < 130).setPosition(Math.floor(hash(i, beat, 41) * W), 70 + Math.floor(hash(i, beat, 43) * (H - 90))).setAlpha(1 - (t % 420) / 170);
  });
}

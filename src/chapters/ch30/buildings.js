// Chapter 30's buildings. A wall rectangle from the data (c30.walls) becomes a
// row of separate houses, each with its own colour, roof, windows and a door a
// person could walk through. Doors sit in the middle of a map tile, and DOORS
// remembers where they are, so data/interiors can open them.
//
//   flats       East Berlin: prefabricated panel blocks with balconies
//   westhouse   West Berlin: stucco town houses over little shops
//   berlinwall  the Wall, painted on the side that faces us
//   ochre       Moscow: yellow walls, white columns, green tin roofs
//   govt        Moscow: the big white parliament building
//   colonial    Guatemala City: painted walls, red tiles, wooden balconies
//   brick       New York: brick houses, fire escapes, stoops and corner shops
//   glass       New York: an office tower
//   edge_*      the low walls, fences and hedges round the edge of each place
import { tex, sh, hash } from './art.js';

const T = 16;
const SHD = '#1a1030';
const LAMP = '#ffd98a';

// kind: how many pixels the building stands above its footprint
export const RISE = {
  railing: 10, berlinwall: 24, flats: 30, westhouse: 28, ochre: 26, govt: 34, colonial: 24, brick: 40, glass: 46,
  edge_westhouse: 8, edge_ochre: 8, edge_colonial: 8, edge_brick: 8, edge_railing: 10,
};

export const WIN = {};     // lit windows per texture, from its top left
export const DOORS = {};   // doors per texture: tile number from the left

// The data draws each area's border as single tiles. Join them into long runs
// and give them an edge of their own, so they stop looking like squashed houses.
export function mergeWalls(walls) {
  const out = [], tiles = new Map();
  for (const w of walls || []) {
    const [kind, x, y, ww, hh] = w;
    if (ww === 1 && hh === 1) tiles.set(x + ',' + y, kind); else out.push(w);
  }
  const take = (x, y, dx, dy) => {
    const kind = tiles.get(x + ',' + y);
    let n = 0;
    while (tiles.get((x + dx * n) + ',' + (y + dy * n)) === kind) { tiles.delete((x + dx * n) + ',' + (y + dy * n)); n++; }
    out.push(['edge_' + kind, x, y, dx ? n : 1, dy ? n : 1]);
  };
  const keys = [...tiles.keys()].map(k => k.split(',').map(Number));
  for (const [x, y] of keys) if (tiles.has(x + ',' + y) && tiles.get((x + 1) + ',' + y) === tiles.get(x + ',' + y)) take(x, y, 1, 0);
  for (const [x, y] of keys) if (tiles.has(x + ',' + y)) take(x, y, 0, 1);
  return out;
}

// ---------------------------------------------------------------- parts

const PASTEL = ['#5a8ac0', '#e8b84a', '#d8788a', '#6ab09a', '#e88a4a', '#ece0c4'];
const STUCCO = ['#d8c49a', '#c8988a', '#b8c0a0', '#d8b070', '#a8b4c4', '#e0d4b8'];
const BRICKS = ['#9a4a36', '#7a3a34', '#b06a44', '#8a5a4a'];
const GOODS = ['#e84a3a', '#f2b134', '#4aa88a', '#3a6ab0', '#d6457a', '#f4ecd8'];
const TAG = ['#e83a5a', '#f2b134', '#3ac0e0', '#7ae05a', '#b05ae0', '#ffffff', '#ff7a3a'];

// cut a row of tiles into houses of min to max tiles
function lots(n, min, max, seed) {
  const out = [];
  let x = 0, i = 0;
  while (x < n) {
    let w = min + Math.floor(hash(i++, seed, 91) * (max - min + 1));
    if (n - x - w < min) w = n - x;
    if (w > max + min) w = Math.ceil(w / 2);
    out.push([x, w]); x += w;
  }
  return out;
}

// One window: a frame with depth, panes, a sill, and some life behind the glass.
function win(p, x, y, w, h, o = {}) {
  const { R, A } = p, face = o.face || '#888888', frame = o.frame || '#f4ecd8', s = o.s || 0;
  R(sh(face, -1.5), x - 1, y - 1, w + 2, h + 2);
  R(sh(face, -0.7), x - 1, y - 1, w + 2, 1);
  if (o.lit) {
    R(LAMP, x, y, w, h); R('#fff2c0', x, y + 1, w, Math.max(1, h >> 2)); A('#c8702a', 0.35, x, y + h - 2, w, 2);
    const k = hash(x, y, s + 3);
    if (k < 0.35) { const px = x + 1 + Math.floor(hash(x, y, s + 4) * Math.max(1, w - 5)); A(SHD, 0.6, px, y + h - 5, 4, 5); A(SHD, 0.6, px + 1, y + h - 8, 2, 3); }   // someone at home
    else if (k < 0.6) { R('#e8a07a', x, y, 1, h); R('#e8a07a', x + w - 1, y, 1, h); R('#f0b890', x, y, 2, h >> 1); R('#f0b890', x + w - 2, y, 2, h >> 1); }                 // curtains
    else if (k < 0.75 && h > 7) { R('#3a6a4a', x + 1, y + h - 4, 3, 2); R('#a85a3a', x + 1, y + h - 2, 3, 2); }                                                           // a plant
  } else {
    R(o.glass || '#2a3654', x, y, w, h);
    for (let i = 0; i < h; i++) { const dx = w - 1 - Math.floor(i * w / h); A('#9ab4e0', 0.3, x + Math.max(0, dx - 1), y + i, 2, 1); }                                        // the sky, slanting across
    A('#ffffff', 0.35, x, y, 1, h >> 1); A(SHD, 0.35, x, y, w, 1);
  }
  if (w > 4) R(frame, x + (w >> 1), y, 1, h);
  if (h > 8) R(frame, x, y + Math.floor(h * 0.4), w, 1);
  if (o.arch) { R(sh(face, 1), x - 1, y - 3, w + 2, 2); R(sh(face, 0.4), x + (w >> 1) - 1, y - 4, 3, 1); }
  R(sh(face, 1.1), x - 2, y + h + 1, w + 4, 1); R(sh(face, -1), x - 1, y + h + 2, w + 2, 1);
  if (o.box) for (let i = 0; i < w + 2; i++) { R('#6a4a32', x - 1 + i, y + h, 1, 2); R(i % 3 ? '#4a8a3a' : '#2f6a34', x - 1 + i, y + h - 1 - (i % 2), 1, 1 + (i % 2)); if (hash(i, x, s) < 0.45) R(['#e84a5a', '#ffd04a', '#ffffff', '#e87ab0'][(i + x) % 4], x - 1 + i, y + h - 2, 1, 1); }
  if (o.shutter) for (const sx of [x - 4, x + w + 1]) { R(o.shutter, sx, y - 1, 3, h + 2); R(sh(o.shutter, 0.7), sx, y - 1, 1, h + 2); for (let j = 1; j < h; j += 2) R(sh(o.shutter, -0.8), sx + 1, y + j, 2, 1); }
}

// A door 24 pixels tall: people are 28, so they can believably use it.
function doorway(p, cx, yb, o = {}) {
  const { R, A, E } = p, w = o.w || 12, h = o.h || 24, col = o.col || '#6a3a22', fr = o.frame || '#c8b898', x = cx - (w >> 1), y = yb - h;
  R(sh(fr, -0.8), x - 3, y - 3, w + 6, h + 3); R(fr, x - 2, y - 2, w + 4, h + 2); R(sh(fr, 0.9), x - 2, y - 2, w + 4, 1); R(sh(fr, 0.9), x - 2, y - 2, 1, h + 2);
  if (o.arch) { E(sh(fr, -0.8), cx, y, w / 2 + 3, 7); E(fr, cx, y, w / 2 + 2, 6); E('#ffd98a', cx, y, w / 2, 4); for (let i = -1; i <= 1; i++) R(fr, cx + i * 3, y - 4, 1, 4); }
  R('#140e18', x, y, w, h);
  const leaf = (lx, lw) => {
    R(col, lx, y + 1, lw, h - 1); R(sh(col, 0.9), lx, y + 1, 1, h - 1); R(sh(col, -1), lx + lw - 1, y + 1, 1, h - 1);
    if (o.glass) { R(LAMP, lx + 1, y + 3, lw - 2, h - 10); R('#fff2c0', lx + 1, y + 3, lw - 2, 3); A('#ffffff', 0.5, lx + 1, y + 4, 1, h - 12); }
    else { R(sh(col, -0.9), lx + 1, y + 4, lw - 2, 7); R(sh(col, 0.4), lx + 2, y + 5, Math.max(1, lw - 4), 5); R(sh(col, -0.9), lx + 1, y + 13, lw - 2, 8); R(sh(col, 0.4), lx + 2, y + 14, Math.max(1, lw - 4), 6); }
  };
  if (w >= 12) { leaf(x, w >> 1); leaf(x + (w >> 1), w - (w >> 1)); R('#e8b84a', cx - 2, y + (h >> 1) + 1, 1, 2); R('#e8b84a', cx + 1, y + (h >> 1) + 1, 1, 2); }
  else { leaf(x, w); R('#e8b84a', x + w - 3, y + (h >> 1) + 1, 1, 2); }
  A(SHD, 0.35, x, y, w, 2);
  if (o.step !== false) { R('#b8b0a4', x - 4, yb - 2, w + 8, 1); R('#8a8478', x - 4, yb - 1, w + 8, 1); }
  if (o.lamp) { R('#2a2430', cx + (w >> 1) + 4, y + 2, 1, 4); R('#fff2c0', cx + (w >> 1) + 3, y + 5, 3, 3); R('#2a2430', cx + (w >> 1) + 3, y + 8, 3, 1); }
}

// A shop window with things to buy, under a striped awning.
function shopfront(p, x, yb, w, o = {}) {
  const { R, A, E } = p, h = o.h || 18, y = yb - h - 3, s = o.s || 0, col = o.col || '#c43a3a';
  R(sh(o.face || '#8a6a4a', -1.2), x - 2, y - 2, w + 4, h + 5);
  R(o.wood || '#3a2a22', x - 1, y - 1, w + 2, h + 4); R(sh(o.wood || '#3a2a22', 1), x - 1, y - 1, w + 2, 1);
  R(LAMP, x, y, w, h); R('#fff2c0', x, y + 4, w, 4); A('#c8702a', 0.35, x, y + h - 4, w, 4);
  R('#8a5a34', x, y + h - 4, w, 1); R('#8a5a34', x, y + h - 10, w, 1);                                // two shelves
  for (let i = 0; i + 3 < w; i += 4) {
    const g = GOODS[(i / 4 + s) % GOODS.length | 0], kind = (s + o.kind) % 3;
    if (kind === 0) { E(g, x + i + 2, y + h - 2, 2, 1.6); E(sh(g, 0.6), x + i + 2, y + h - 11.5, 1.6, 1.2); }            // fruit and bread
    else if (kind === 1) { R(g, x + i, y + h - 3, 3, 3); R(sh(g, 0.8), x + i, y + h - 3, 3, 1); R(sh(g, -0.3), x + i, y + h - 14, 2, 4); R(GOODS[(i + s + 1) % 6], x + i + 2, y + h - 13, 1, 3); }   // boxes and books
    else { R(g, x + i + 1, y + h - 4, 2, 4); R('#ffffff', x + i + 1, y + h - 4, 1, 1); R(g, x + i, y + h - 13, 3, 3); }                                                     // bottles and jars
  }
  R(o.wood || '#3a2a22', x + (w >> 1), y, 1, h); A('#ffffff', 0.4, x + 2, y + 2, 1, h - 5); A('#ffffff', 0.25, x + 4, y + 2, 1, h - 8);
  // the awning: stripes, a scalloped edge and the shade under it
  for (let i = -2; i < w + 2; i++) {
    const c2 = ((i + 2) >> 2) % 2 ? '#f4ecd8' : col;
    for (let j = 0; j < 7; j++) R(sh(c2, j < 2 ? 0.5 : j > 4 ? -0.5 : 0), x + i, y - 6 + j, 1, 1);
    if (((i + 2) % 4) > 0 && ((i + 2) % 4) < 3) R(sh(c2, -0.6), x + i, y + 1, 1, 1);
  }
  A(SHD, 0.35, x, y + 2, w, 2);
}

// a small hanging sign with a picture of what is sold, never letters
function sign(p, x, y, kind, col) {
  const { R, E } = p;
  R('#2a2430', x - 5, y - 1, 6, 1); R('#2a2430', x - 1, y, 1, 2);
  R('#2a2430', x - 6, y + 2, 11, 10); R(col, x - 5, y + 3, 9, 8); R(sh(col, 0.8), x - 5, y + 3, 9, 1);
  const c = '#fff4d8';
  if (kind % 4 === 0) { R(c, x - 3, y + 5, 5, 4); R(c, x + 2, y + 6, 1, 2); R(col, x - 2, y + 6, 3, 1); }           // a cup
  else if (kind % 4 === 1) { E(c, x - 0.5, y + 7, 3, 2); R(col, x - 2, y + 6, 1, 2); R(col, x, y + 6, 1, 2); }       // a loaf
  else if (kind % 4 === 2) { R(c, x - 3, y + 5, 3, 4); R(c, x + 1, y + 5, 2, 4); R(sh(col, -0.6), x, y + 5, 1, 5); } // a book
  else { E(c, x - 0.5, y + 7, 3, 3); R(col, x - 1, y + 5, 1, 3); R(col, x - 1, y + 7, 2, 1); }                       // a clock
}

// rows of curved roof tiles, with a ridge and an eave that throws a shadow
function tiles(p, col, x, y, w, h, s) {
  const { R, A } = p;
  R(sh(col, -0.6), x, y, w, h);
  for (let j = 0; j < h; j += 4) for (let i = -(j % 8 ? 2 : 0); i < w; i += 4) {
    const c2 = sh(col, hash(i, j, s) * 1.1 - 0.5);
    const a = Math.max(0, i), b = Math.min(w, i + 3);
    R(c2, x + a, y + j, b - a, 3); if (i >= 0) { R(sh(c2, 0.9), x + i, y + j, 1, 2); }
    R(sh(col, -1.3), x + a, y + j + 3, b - a, 1);
  }
  R(sh(col, 1), x, y, w, 1); R(sh(col, -1.5), x, y + h - 1, w, 1); A(SHD, 0.4, x, y + h, w, 2);
}

// ---------------------------------------------------------------- the houses

// Each painter gets: p, x, y (top of the front), w, h (front height), its
// number, and add.door(tile) / add.lit(x, y) to report doors and lights.
const HOUSE = {
  flats(p, x, y, w, h, n, add) {
    const { R, A, E } = p, face = ['#a8a69c', '#9aa0a0', '#b0a594'][n % 3], acc = ['#c88a4a', '#6a94a8', '#a8584a'][n % 3];
    R(face, x, y, w, h); p.grain(face, x, y, w, h, 0.06, n + 2);
    const fl = 18, rows = Math.floor((h - 24) / fl);
    for (let r = 0; r < rows; r++) {
      const fy = y + 3 + r * fl;
      R(sh(face, -0.9), x, fy - 2, w, 1); R(sh(face, 0.6), x, fy - 1, w, 1);
      for (let i = 0; i + 16 <= w; i += 16) {
        R(sh(face, -0.6), x + i, fy - 1, 1, fl);                                                         // panel joints
        const bal = (i / 16 + r + n) % 3 === 0, lit = hash(x + i, r, n) < 0.5;
        win(p, x + i + 3, fy + 2, 10, 9, { face, lit, frame: '#d8d4c8', s: n });
        if (lit) add.lit(x + i + 8, fy + 6);
        if (bal) {                                                                                        // a balcony with a coloured front, washing or a chair
          R(acc, x + i + 1, fy + 8, 14, 6); R(sh(acc, 0.8), x + i + 1, fy + 8, 14, 1); R(sh(acc, -1), x + i + 1, fy + 13, 14, 1);
          for (let k = 2; k < 14; k += 3) R(sh(acc, -0.5), x + i + 1 + k, fy + 9, 1, 4);
          if (hash(i, r, 8) < 0.6) { R('#e8e4dc', x + i + 2, fy + 5, 12, 1); R('#e84a5a', x + i + 3, fy + 6, 3, 4); R('#f4ecd8', x + i + 7, fy + 6, 2, 3); R('#3a6ab0', x + i + 10, fy + 6, 3, 4); }
          A(SHD, 0.3, x + i + 1, fy + 14, 14, 1);
        }
      }
    }
    const yb = y + h, gy = yb - 24;
    R(sh(face, -0.8), x, gy, w, 24); R(sh(face, -1.4), x, gy, w, 1); p.grain(sh(face, -0.8), x, gy + 1, w, 23, 0.12, 4);
    const dt = Math.floor(w / 32), dx = x + dt * 16 + 8;
    for (let i = 0; i + 16 <= w; i += 16) if (Math.abs(x + i + 8 - dx) > 12) { const lit = hash(i, n, 12) < 0.4; win(p, x + i + 3, gy + 5, 10, 8, { face: sh(face, -0.8), lit, frame: '#c8c4b8', s: n + 5 }); if (lit) add.lit(x + i + 8, gy + 9); }
    doorway(p, dx, yb, { w: 14, h: 21, col: acc, frame: '#8a887e', glass: true });
    R('#6a6a66', dx - 13, gy - 2, 26, 3); R('#9a9a94', dx - 13, gy - 2, 26, 1); R('#fff2c0', dx - 2, gy + 1, 4, 1); add.lit(dx, gy + 3); A(SHD, 0.35, dx - 12, gy + 1, 24, 2);
    add.door(dx);
  },

  westhouse(p, x, y, w, h, n, add) {
    const { R, A, E } = p, face = STUCCO[n % STUCCO.length], aw = ['#c43a3a', '#2f7a5a', '#3a5aa0', '#c8802a'][n % 4], yb = y + h;
    R(face, x, y, w, h); p.grain(face, x, y, w, h, 0.07, n);
    R(sh(face, 1.2), x, y, w, 2); R(sh(face, -0.9), x, y + 2, w, 1); for (let i = 1; i < w; i += 4) R(sh(face, 0.8), x + i, y + 3, 2, 2);   // a cornice with little blocks
    for (let j = y + 6; j < yb - 24; j += 5) { R(sh(face, 0.7), x, j, 3, 3); R(sh(face, -0.5), x + w - 3, j, 3, 3); }                       // corner stones
    for (let i = 0; i + 16 <= w; i += 16) {
      const lit = hash(x + i, n, 5) < 0.6;
      win(p, x + i + 4, y + 10, 8, 14, { face, lit, arch: true, box: hash(i, n, 6) < 0.55, s: n, shutter: n % 3 === 2 ? '#4a6a5a' : 0 });
      if (lit) add.lit(x + i + 8, y + 16);
    }
    const gy = yb - 26;
    R(sh(face, 1), x, gy, w, 2); R(sh(face, -1), x, gy + 2, w, 1);
    const right = n % 2, dx = right ? x + w - 8 : x + 8, dt = [sh('#3a5a4a', 0), '#6a3a22', '#3a4a6a'][n % 3];
    doorway(p, dx, yb, { w: 11, h: 20, col: dt, frame: sh(face, 0.6), lamp: w > 48 });
    const sx = right ? x + 4 : x + 20, sw = w - 24;
    shopfront(p, sx, yb - 2, sw, { col: aw, s: n, kind: n, face, wood: sh(dt, -0.4) }); add.lit(sx + sw / 2, yb - 10);
    sign(p, right ? x + w - 17 : x + 19, gy + 1, n, aw);
    add.door(dx);
  },

  ochre(p, x, y, w, h, n, add) {
    const { R, A, E } = p, face = ['#e0b04a', '#d8a080', '#c8b060'][n % 3], wh = '#f4ecdc', yb = y + h;
    R(face, x, y, w, h); p.grain(face, x, y, w, h, 0.07, n);
    R(wh, x, y, w, 3); R('#c8c0b0', x, y + 3, w, 1); for (let i = 2; i < w; i += 5) R(wh, x + i, y + 4, 3, 2);
    const gy = yb - 26, mid = x + Math.floor(w / 32) * 16 + 8;
    for (let i = 0; i + 16 <= w; i += 16) {
      const lit = hash(x + i, n, 5) < 0.35, cx = x + i + 8;
      R(wh, x + i - 1, y + 5, 3, gy - y - 5); R('#c8c0b0', x + i + 1, y + 5, 1, gy - y - 5); R(wh, x + i - 2, y + 5, 5, 2); R(wh, x + i - 2, gy - 2, 5, 2);   // pilasters
      win(p, cx - 4, y + 11, 8, Math.max(9, gy - y - 17), { face, lit, frame: wh, arch: true, s: n }); if (lit) add.lit(cx, y + 16);
    }
    R(wh, x, gy, w, 2); R('#c8c0b0', x, gy + 2, w, 1);
    for (let j = gy + 4; j < yb; j += 5) { R(sh(face, -0.7), x, j, w, 1); for (let i = (j % 2) * 5; i < w; i += 10) R(sh(face, -0.7), x + i, j - 4, 1, 4); }       // rusticated stone
    for (let i = 0; i + 16 <= w; i += 16) { const cx = x + i + 8; if (Math.abs(cx - mid) < 14) continue; const lit = hash(i, n, 9) < 0.45; win(p, cx - 4, gy + 6, 8, 11, { face: sh(face, -0.2), lit, frame: wh, s: n + 2 }); if (lit) add.lit(cx, gy + 11); R('#3a3440', cx - 4, gy + 8, 8, 1); R('#3a3440', cx - 4, gy + 12, 8, 1); }
    doorway(p, mid, yb, { w: 14, h: 20, col: '#5a3426', frame: wh, arch: true, lamp: true });
    R('#6a7a70', x + w - 3, y + 4, 2, h - 6); R('#8a9a90', x + w - 3, y + 4, 1, h - 6);                                                                                // a drainpipe
    add.door(mid);
  },

  colonial(p, x, y, w, h, n, add) {
    const { R, A, E } = p, face = PASTEL[n % PASTEL.length], dado = sh(PASTEL[(n + 2) % PASTEL.length], -0.8), yb = y + h;
    R(face, x, y, w, h); p.grain(face, x, y, w, h, 0.08, n);
    for (let i = 0; i < 5; i++) { const bx = x + hash(i, n, 3) * (w - 10), by = y + 4 + hash(i, n, 4) * (h - 20); A('#fff4dc', 0.25, bx, by, 6, 3); A('#fff4dc', 0.2, bx + 2, by + 3, 6, 2); }   // worn paint
    R(sh(face, 0.9), x, y, w, 1); R(dado, x, yb - 9, w, 9); R(sh(dado, 1), x, yb - 9, w, 1);
    const dt = Math.floor(w / 32) + (n % 2 && w > 48 ? 1 : 0), dx = x + dt * 16 + 8;
    for (let i = 0; i + 16 <= w; i += 16) {
      const cx = x + i + 8; if (Math.abs(cx - dx) < 14) continue;
      const lit = hash(i, n, 5) < 0.5, wy = yb - 32;
      R('#f4ecd8', cx - 7, wy - 3, 14, 23); R('#c8bca4', cx + 6, wy - 3, 1, 23);
      win(p, cx - 4, wy, 8, 16, { face: '#f4ecd8', lit, frame: '#6a4a32', s: n }); if (lit) add.lit(cx, wy + 7);
      for (let k = -4; k <= 4; k += 2) R('#2a2430', cx + k, wy - 1, 1, 19); R('#2a2430', cx - 5, wy + 5, 11, 1); R('#2a2430', cx - 5, wy + 13, 11, 1);   // the iron grille
      R('#6a4a32', cx - 6, wy + 18, 13, 2); for (let k = -5; k <= 5; k++) { R(k % 2 ? '#3a7a3a' : '#5a9a4a', cx + k, wy + 16 + (k & 1), 1, 2); if (k % 3 === 0) R(['#e84a5a', '#ffd04a', '#e87ab0'][(k + n + 9) % 3], cx + k, wy + 15, 2, 2); }
    }
    doorway(p, dx, yb, { w: 14, h: 22, col: ['#3a5a6a', '#6a3a22', '#2f6a5a'][n % 3], frame: '#f4ecd8', arch: true, lamp: true });
    if (h > 50) { R('#6a4a32', dx - 12, y + 9, 24, 2); for (let k = -11; k < 12; k += 3) R('#8a6a4a', dx + k, y + 5, 1, 5); R('#8a6a4a', dx - 12, y + 4, 24, 1); }
    // bougainvillea climbing one corner
    if (n % 2 === 0) for (let i = 0; i < 46; i++) { const u = hash(i, n, 21), bx = x + 1 + u * u * 16, by = y + 2 + hash(i, n, 22) * (h - 14); R(i % 3 ? '#3a7a3a' : '#c8347a', bx, by, 2, 2); if (i % 5 === 0) R('#f078b0', bx, by, 1, 1); }
    add.door(dx);
  },

  brick(p, x, y, w, h, n, add) {
    const { R, A, E } = p, face = BRICKS[n % BRICKS.length], st = n % 2 ? '#c8b89a' : '#b0a498', yb = y + h, shop = n % 2 === 0;
    R(sh(face, -0.6), x, y, w, h);
    for (let j = 0; j < h; j += 3) for (let i = (j % 6 ? -3 : 0); i < w; i += 6) { const a = Math.max(0, i), b = Math.min(w, i + 5); R(sh(face, hash(i, j, n) * 0.9 - 0.5), x + a, y + j, b - a, 2); }
    R(st, x - 1, y, w + 2, 4); R(sh(st, 1), x - 1, y, w + 2, 1); R(sh(st, -1), x - 1, y + 4, w + 2, 1); for (let i = 1; i < w; i += 5) R(sh(st, -0.5), x + i, y + 5, 2, 3);   // the cornice
    const fl = 22, gy = yb - 28, rows = Math.floor((gy - y - 8) / fl), ladder = w >= 48 ? x + 16 * (1 + (n % 2)) : -1;
    for (let r = 0; r < rows; r++) {
      const fy = gy - (r + 1) * fl + 4;
      for (let i = 0; i + 16 <= w; i += 16) {
        const lit = hash(x + i, r, n) < 0.45, wx = x + i + 4;
        R(st, wx - 2, fy - 3, 12, 2); R(sh(st, 0.9), wx - 2, fy - 3, 12, 1);
        win(p, wx, fy, 8, 12, { face, lit, frame: '#e0d8c8', s: n + r }); if (lit) add.lit(wx + 4, fy + 5);
        if (!lit && hash(i, r, 17) < 0.3) { R('#c8ccd0', wx + 1, fy + 7, 6, 5); for (let k = 0; k < 4; k++) R('#8a9098', wx + 2, fy + 8 + k, 4, (k + 1) % 2); }   // an air conditioner
      }
      if (ladder > 0) {                                                                                  // the fire escape, landing and stair
        const ly = fy + 15;
        R('#14121a', ladder - 2, ly, 34, 2); for (let k = 0; k <= 32; k += 4) R('#14121a', ladder - 2 + k, ly - 7, 1, 7); R('#14121a', ladder - 2, ly - 7, 34, 1); A(SHD, 0.35, ladder, ly + 2, 32, 2);
        if (r > 0 || rows === 1) for (let k = 0; k < 18; k++) R(k % 3 ? '#14121a' : '#3a3640', ladder + 4 + k, ly + 2 + k, 3, 1);
      }
    }
    R(sh(st, -0.2), x, gy, w, 2); R(sh(st, -1.2), x, gy + 2, w, 1);
    const right = (n >> 1) % 2, dx = right ? x + w - 8 : x + 8;
    if (shop) {
      doorway(p, dx, yb, { w: 11, h: 22, col: '#2f5a4a', frame: '#8a7a64', glass: true });
      const sx = right ? x + 4 : x + 20; shopfront(p, sx, yb - 2, w - 24, { col: ['#2f7a5a', '#c43a3a', '#3a5aa0'][n % 3], s: n + 1, kind: n, face, wood: '#2a3a34' }); add.lit(sx + (w - 24) / 2, yb - 10);
    } else {
      for (let i = 0; i + 16 <= w; i += 16) { const cx = x + i + 8; if (Math.abs(cx - dx) < 14) continue; const lit = hash(i, n, 31) < 0.5; R(st, cx - 6, gy + 5, 12, 2); win(p, cx - 4, gy + 8, 8, 12, { face, lit, frame: '#e0d8c8', box: i % 32 === 0, s: n }); if (lit) add.lit(cx, gy + 13); }
      doorway(p, dx, yb - 4, { w: 12, h: 20, col: '#4a2a22', frame: st, arch: true, step: false });
      for (let k = 0; k < 4; k++) { R(sh(st, 0.5 - k * 0.2), dx - 9 - k, yb - 4 + k, 18 + k * 2, 1); } R('#14121a', dx - 12, yb - 13, 1, 12); R('#14121a', dx + 12, yb - 13, 1, 12);   // the stoop and its rails
    }
    add.door(dx);
  },

  glass(p, x, y, w, h, n, add) {
    const { R, A } = p, yb = y + h;
    for (let j = 0; j < h; j++) R(sh('#7aa4c8', 0.9 - j / h * 2.6), x, y + j, w, 1);
    for (let i = 0; i < w; i += 1) { const c = 16 + Math.floor(hash(i / 9 | 0, n, 6) * 40); if (hash(i / 9 | 0, n, 7) < 0.7) A('#1c2c48', 0.42, x + i, y + h - 30 - c, 1, c); }           // the city reflected in it
    for (let i = -h; i < w; i += 26) for (let j = 0; j < h - 26; j++) { const sx = i + (j >> 1); if (sx >= 0 && sx + 7 < w) A('#ffffff', 0.1, x + sx, y + j, 7, 1); }                        // streaks of sky
    for (let j = 6; j < h - 30; j += 8) {
      R('#22303e', x, y + j, w, 1); R('#9ab4c8', x, y + j + 1, w, 1);
      for (let i = 0; i + 8 <= w; i += 8) if (hash(i, j, n) < 0.3) { R(LAMP, x + i + 1, y + j + 2, 7, 6); R('#fff2c0', x + i + 1, y + j + 2, 7, 1); if (hash(i, j, 9) < 0.5) { A(SHD, 0.6, x + i + 3, y + j + 5, 2, 3); A(SHD, 0.6, x + i + 2, y + j + 7, 5, 1); } add.lit(x + i + 4, y + j + 5); }
    }
    for (let i = 0; i <= w; i += 8) { R('#22303e', x + i, y, 1, h - 28); R('#b8d0e0', x + i + 1, y, 1, h - 28); }
    const gy = yb - 28, dx = x + Math.floor(w / 32) * 16 + 8;
    R('#3a4654', x, gy, w, 28); R('#c8d4dc', x, gy, w, 3); R('#8a98a4', x, gy + 3, w, 1);
    for (let i = 3; i + 12 < w; i += 14) { R('#ffdf9a', x + i, gy + 6, 12, 18); R('#fff4d0', x + i, gy + 6, 12, 3); R('#5a8a5a', x + i + 2, gy + 16, 4, 5); R('#8a6a4a', x + i + 3, gy + 21, 2, 3); A('#ffffff', 0.4, x + i + 9, gy + 7, 1, 14); add.lit(x + i + 6, gy + 14); }
    R('#22303e', dx - 12, gy + 2, 24, 26); doorway(p, dx, yb, { w: 18, h: 22, col: '#4a6a80', frame: '#c8d4dc', glass: true });
    add.door(dx);
  },

  govt(p, x, y, w, h, n, add) {
    const { R, A, E } = p, face = '#e8e4da', yb = y + h, mid = x + Math.floor(w / 32) * 16 + 8;
    R(face, x, y, w, h); p.grain(face, x, y, w, h, 0.05, 3);
    R('#ffffff', x, y, w, 3); R('#b8b4a8', x, y + 3, w, 2);
    const gy = yb - 30;
    for (let i = 4; i + 10 < w; i += 11) {                                                              // tall strips of window between marble fins
      const cx = x + i; if (Math.abs(cx + 4 - mid) < 40) continue;
      R('#ffffff', cx - 2, y + 6, 2, gy - y - 8); R('#c0bcb0', cx, y + 6, 1, gy - y - 8);
      for (let j = y + 7; j + 8 < gy - 2; j += 10) { const lit = hash(i, j, 7) < 0.3; R(lit ? LAMP : '#3a4a60', cx + 1, j, 7, 8); if (lit) { R('#fff2c0', cx + 1, j, 7, 2); add.lit(cx + 4, j + 4); } else { A('#9ab4e0', 0.4, cx + 1, j, 3, 8); } R('#c8c4b8', cx + 1, j + 8, 7, 1); }
    }
    // the middle: a raised block with the great clock and a balcony
    R('#f4f0e6', mid - 40, y - 1, 80, h + 1); R('#ffffff', mid - 40, y - 1, 80, 2); R('#c0bcb0', mid + 38, y, 2, h); R('#ffffff', mid - 40, y, 1, h);
    for (let i = -34; i <= 30; i += 11) if (Math.abs(i + 2) > 10) { R('#3a4a60', mid + i, y + 8, 6, gy - y - 12); A('#9ab4e0', 0.4, mid + i, y + 8, 2, gy - y - 12); for (let j = y + 14; j < gy - 6; j += 7) R('#e0dcd0', mid + i, j, 6, 1); }
    E('#8a867a', mid, y + 14, 9, 9); E('#ffffff', mid, y + 14, 7.5, 7.5); for (let a = 0; a < 12; a++) R('#2a2430', mid + Math.cos(a / 12 * 6.283) * 6 - 0.5, y + 13.5 + Math.sin(a / 12 * 6.283) * 6, 1, 1); R('#2a2430', mid, y + 9, 1, 5); R('#2a2430', mid, y + 14, 4, 1);
    R('#c0bcb0', mid - 36, gy - 4, 72, 2); for (let i = -35; i < 36; i += 3) R('#ffffff', mid + i, gy - 9, 1, 5); R('#ffffff', mid - 36, gy - 10, 72, 1);
    // the ground floor: columns, deep shade and the great doors
    R('#8a8478', x, gy, w, 30); R('#f4f0e6', x, gy - 1, w, 3); A(SHD, 0.35, x, gy + 2, w, 4);
    for (let i = 6; i + 12 < w; i += 18) { const cx = x + i; if (Math.abs(cx + 5 - mid) > 18) { const lit = hash(i, 1, 3) < 0.5; R(lit ? LAMP : '#2e3a50', cx + 4, gy + 8, 9, 15); if (lit) { R('#fff2c0', cx + 4, gy + 8, 9, 4); add.lit(cx + 8, gy + 14); } R('#c8c4b8', cx + 8, gy + 8, 1, 15); } p.column('#f0ece0', cx - 3, gy + 2, 26, 5); }
    R('#b8b4a8', mid - 20, gy + 2, 40, 28); doorway(p, mid, yb, { w: 20, h: 23, col: '#6a4426', frame: '#ffffff' }); p.column('#ffffff', mid - 20, gy + 2, 26, 5); p.column('#ffffff', mid + 15, gy + 2, 26, 5);
    p.steps('#d8d4c8', mid - 22, yb - 6, 44);
    add.door(mid);
  },
};

// what sits on the roofs
const ROOF = {
  flats(p, x, y, w, h, n) {
    const { R, L } = p, col = '#62646a';
    p.block(col, x, y, w, h); R(sh(col, 0.9), x, y + h - 3, w, 1); R(sh(col, -1), x, y + h - 2, w, 2); p.grain(col, x + 1, y + 1, w - 2, h - 4, 0.1, n);
    for (let i = 10; i + 14 < w; i += 34) { p.block('#8a8c90', x + i, y + 3, 9, 6); R('#1a1a22', x + i, y + 9, 10, 1); L('#22222a', x + i + 18, y + h - 3, x + i + 18, y - 4 + 5, 1); R('#22222a', x + i + 14, y + 2, 9, 1); R('#22222a', x + i + 15, y + 4, 7, 1); }
  },
  westhouse(p, x, y, w, h, n) {
    const { R, A } = p, col = ['#8a4434', '#5a4a52', '#7a5a44', '#3f5560'][n % 4];
    tiles(p, col, x, y, w, h, n);
    for (let i = 8; i + 12 <= w; i += 24) {                                                              // dormer windows
      R(sh(col, -1.3), x + i - 1, y + 2, 12, h - 2); R('#e8dcc4', x + i, y + 4, 10, h - 4); R(sh(col, 0.6), x + i - 2, y + 2, 14, 2); R(hash(i, n, 4) < 0.6 ? LAMP : '#2a3654', x + i + 2, y + 6, 6, h - 8); R('#e8dcc4', x + i + 4, y + 6, 1, h - 8);
    }
    const cx = x + w - 12; R('#6a3a30', cx, y, 7, 10); R('#8a5040', cx, y, 2, 10); R('#3a2a2a', cx - 1, y, 9, 2);
  },
  ochre(p, x, y, w, h, n) {
    const { R } = p, col = '#4a7a5a';
    R(col, x, y, w, h); for (let i = 0; i < w; i += 5) { R(sh(col, 0.7), x + i, y, 1, h); R(sh(col, -0.8), x + i + 4, y, 1, h); } R(sh(col, 1), x, y, w, 1); R(sh(col, -1.3), x, y + h - 2, w, 2);
    const mid = x + Math.floor(w / 32) * 16 + 8, hw = Math.min(24, (w >> 1) - 2);
    for (let j = 0; j < h; j++) { const k = Math.round(hw * (j + 1) / h); R(j === h - 1 ? '#c8c0b0' : '#f4ecdc', mid - k, y + j, k * 2, 1); if (j > 2 && j < h - 1) R('#e0b04a', mid - k + 3, y + j, Math.max(0, k * 2 - 6), 1); }   // a pediment over the door
  },
  colonial(p, x, y, w, h, n) { tiles(p, ['#b8503a', '#c4623e', '#a84838'][n % 3], x, y, w, h, n); },
  brick(p, x, y, w, h, n) {
    const { R, L } = p, col = '#4e4650';
    p.block(col, x, y, w, h); p.grain(col, x + 1, y + 1, w - 2, h - 2, 0.12, n);
    if (w >= 48 && n % 2 === 0 && h > 14) { const a = x + 10; R('#2a1e1a', a + 1, y + h - 6, 1, 6); R('#2a1e1a', a + 11, y + h - 6, 1, 6); p.block('#8a6444', a - 1, y + 4, 15, h - 10); for (let k = 2; k < 14; k += 3) R('#6a4830', a - 1 + k, y + 5, 1, h - 12); for (let j = 0; j < 4; j++) R('#5a5058', a + 6 - j * 2, y + j, 1 + j * 4, 1); }   // a water tank
    else { p.block('#8a8c90', x + w - 20, y + 2, 10, Math.max(4, h - 6)); R('#3a3c44', x + w - 18, y + 4, 6, 1); }
  },
  glass(p, x, y, w, h) { const { R } = p; p.block('#5a6a76', x, y, w, h); R('#3a4650', x + 6, y + 2, w - 12, Math.max(2, h - 5)); R('#ff5a4a', x + (w >> 1), y, 1, 2); },
  govt(p, x, y, w, h) { const { R } = p; p.block('#b8b6ae', x, y, w, h); R('#8a887e', x + 4, y + 3, w - 8, Math.max(1, h - 7)); R('#a8a69c', x + 5, y + 4, w - 10, Math.max(1, h - 8)); for (let i = 20; i < w - 20; i += 40) p.block('#d0cec4', x + i, y + 4, 12, Math.max(3, h - 8)); },
};

const SIZE = { flats: [6, 6], westhouse: [3, 4], ochre: [5, 8], colonial: [4, 5], brick: [4, 5], glass: [3, 9], govt: [16, 16] };

// ---------------------------------------------------------------- the edges

function edge(p, kind, w, d, rise, seed) {
  const { R, A, E } = p, long = w > d, h = d + rise;
  const bush = (cx, cy, r, i) => { const c = ['#2f5a34', '#3a6a3a', '#2a5040'][i % 3]; E(sh(c, -1), cx + 1, cy + 1, r, r * 0.8); E(c, cx, cy, r, r * 0.8); E(sh(c, 0.7), cx - r * 0.3, cy - r * 0.3, r * 0.45, r * 0.35); };
  const k = kind.slice(5);
  const stone = { railing: '#b8b0a0', westhouse: '#8a7a6c', ochre: '#d8c890', colonial: '#f0e4cc', brick: '#7a4a3e' }[k] || '#9a948a';
  const n = Math.ceil((long ? w : d) / 12);
  if (!long) {                                                                                         // down the sides: a wall top with greenery along it
    R(stone, 0, 0, w, h); R(sh(stone, 0.9), 0, 0, 2, h); R(sh(stone, -1), w - 3, 0, 3, h);
    for (let j = 0; j < h; j += 12) { R(sh(stone, -0.7), 0, j, w, 1); R(sh(stone, 0.5), 0, j + 1, w, 1); }
    R('#1f4a2a', 3, 0, w - 6, h); R('#357038', 3, 0, w - 8, h);
    for (let i = 0; i < h * 1.6; i++) { const q = hash(i, seed, 4), bx = 3 + hash(i, seed, 5) * (w - 8), by = hash(i, seed, 6) * h; R(q < 0.4 ? '#5a9a50' : q < 0.8 ? '#28562e' : '#78b862', bx, by, 2, 1); if (k === 'colonial' && q > 0.72) { R('#e0408a', bx, by, 2, 2); R('#f8a0c8', bx, by, 1, 1); } }
    return;
  }
  // along the top and bottom: bushes behind a wall with posts and railings
  for (let i = 0; i <= n; i++) { bush(i * 12 + hash(i, seed, 5) * 4, 7 + hash(i, seed, 6) * 2, 7 + hash(i, seed, 7) * 2, i); if (k === 'colonial') for (let q = 0; q < 5; q++) R(['#e0408a', '#f078b0', '#ffd04a'][q % 3], i * 12 - 5 + hash(i, q, 7) * 12, 2 + hash(i, q, 8) * 9, 2, 1); }
  const y = h - 13;
  R(stone, 0, y + 3, w, 10); R(sh(stone, 1), 0, y + 3, w, 1); R(sh(stone, -0.9), 0, h - 2, w, 2);
  if (k === 'brick') for (let j = 0; j < 8; j += 3) for (let i = (j % 6 ? 3 : 0); i < w; i += 7) R(sh(stone, hash(i, j, 2) - 0.5), i, y + 4 + j, 6, 2);
  else for (let i = 0; i < w; i += 14) R(sh(stone, -0.6), i, y + 4, 1, 8);
  if (k === 'colonial') { for (let i = 0; i < w; i += 5) { R('#b8503a', i, y + 1, 4, 3); R('#d8765a', i, y + 1, 4, 1); } }
  else for (let i = 2; i < w; i += 4) { R('#1e1a24', i, y - 5, 1, 8); R('#d8b048', i, y - 6, 1, 1); }
  if (k !== 'colonial') R('#1e1a24', 0, y - 3, w, 1);
  for (let i = 0; i < w; i += 48) { p.block(sh(stone, 0.3), i, y - 5, 7, 18); R(sh(stone, 1.2), i - 1, y - 6, 9, 2); E(sh(stone, 0.9), i + 3.5, y - 8, 2.5, 2.5); }
}

// the Wall: concrete slabs and a round pipe on top, the West side full of pictures
function theWall(p, w, d, rise, seed) {
  const { R, A, E, L } = p, face = '#d8d4c8', yb = d + rise, y0 = d - 2, h = yb - y0;
  R('#b4b0a6', 0, 0, w, d); for (let i = 0; i < w; i += 3) R(i % 2 ? '#c4c0b6' : '#a8a49a', i, hash(i, 1, 2) * (d - 10), 2, 1);
  R(face, 0, y0, w, h); p.grain(face, 0, y0, w, h, 0.08, seed);
  const pics = Math.max(1, Math.floor(w / 24));
  for (let i = 0; i < pics; i++) {
    const x = i * (w / pics) + 1, ww = Math.floor(w / pics) - 2, bg = TAG[(i * 3 + seed) % TAG.length], fg = TAG[(i * 3 + seed + 2) % TAG.length], cx = x + ww / 2, cy = y0 + h / 2 + 2, k = (i + seed) % 7;
    R(sh(bg, -0.3), x, y0 + 5, ww, h - 8); A('#ffffff', 0.25, x, y0 + 5, ww, 2); for (let q = 0; q < 6; q++) R(sh(bg, -0.3), x + hash(q, i, 5) * (ww - 2), yb - 4, 1, 2 + (q % 2));    // a painted panel, the paint running
    const dark = sh(fg, -1.4);
    if (k === 0) { E(dark, cx - 3, cy - 2, 5, 5); E(dark, cx + 4, cy - 2, 5, 5); for (let j = 0; j < 9; j++) R(dark, cx - 8 + j, cy + j, 17 - j * 2, 1); E('#ff4a6a', cx - 3, cy - 2, 3.6, 3.6); E('#ff4a6a', cx + 4, cy - 2, 3.6, 3.6); for (let j = 0; j < 7; j++) R('#ff4a6a', cx - 6 + j, cy + j, 14 - j * 2, 1); R('#ffc0cc', cx - 5, cy - 4, 2, 2); }          // a heart
    else if (k === 1) { E('#1c1828', cx, cy, 8.5, 8.5); E('#ffd860', cx, cy, 7.5, 7.5); E('#fff0a0', cx - 2, cy - 3, 3, 2); R('#1c1828', cx - 4, cy - 3, 2, 3); R('#1c1828', cx + 2, cy - 3, 2, 3); for (let q = -4; q <= 4; q++) R('#1c1828', cx + q, cy + 4 - Math.round(q * q / 6), 1, 2); E('#ff8a7a', cx - 5, cy + 1, 1.5, 1); E('#ff8a7a', cx + 5, cy + 1, 1.5, 1); }   // a big smile
    else if (k === 2) { R('#ffffff', cx - 7, cy - 1, 10, 4); E('#ffffff', cx + 3, cy - 2, 3, 2.5); for (let j = 0; j < 6; j++) R('#ffffff', cx - 5 + j, cy - 2 - j, 5, 1); R('#ffffff', cx - 10, cy, 4, 2); R('#f2b134', cx + 6, cy - 2, 2, 1); R('#1c1828', cx + 4, cy - 3, 1, 1); R('#4aa84a', cx + 7, cy - 1, 2, 3); }                                  // a dove
    else if (k === 3) { for (let a = 0; a < 12; a++) L('#fff0a0', cx, cy, cx + Math.cos(a / 12 * 6.283) * 10, cy + Math.sin(a / 12 * 6.283) * 8, 1); E('#ffb020', cx, cy, 5.5, 5.5); E('#ffe070', cx - 1, cy - 1, 3.5, 3.5); }                                                                                                                           // a sun
    else if (k === 4) { for (let q = 0; q < 5; q++) for (let a = 0; a < 18; a++) { const t = a / 17 * Math.PI; R(TAG[q], cx - Math.cos(t) * (10 - q * 1.6), cy + 6 - Math.sin(t) * (12 - q * 2), 2, 2); } }                                                                                                                                               // a rainbow
    else if (k === 5) { for (let j = 0; j < 12; j++) { R('#1c1828', cx - 8 + j, cy - 6 + j * 0.6, 4, 3); R(fg, cx - 7 + j, cy - 5 + j * 0.6, 3, 1); } R('#1c1828', cx + 2, cy - 2, 7, 8); E('#ffd0a0', cx + 5, cy + 1, 3.5, 3.5); for (let q = 0; q < 3; q++) R('#1c1828', cx + 3 + q * 2, cy - 1, 1, 3); }                                                          // a fist breaking a line
    else { for (let q = 0; q < 4; q++) { const bx = x + 2 + q * ((ww - 3) / 4); R('#1c1828', bx - 1, cy - 4 + (q % 2) * 2, 5, 11); R(TAG[(q + i) % 7], bx, cy - 3 + (q % 2) * 2, 3, 9); E('#ffd0a0', bx + 1.5, cy - 5 + (q % 2) * 2, 2, 2); } }                                                                                                                      // people holding hands
    if (hash(i, seed, 9) < 0.5) { const hx = x + hash(i, 4, 9) * (ww - 8); E('#8a867c', hx + 3, yb - 5, 4, 3); R('#5a564e', hx + 2, yb - 6, 4, 2); R('#b8b4aa', hx, yb - 3, 2, 1); }     // chipped away by the crowd
  }
  for (let x = 0; x < w; x += 19) { R(sh(face, -1.2), x, y0 + 4, 1, h - 4); A('#ffffff', 0.35, x + 1, y0 + 4, 1, h - 4); }
  R('#8a867c', 0, y0 - 5, w, 9); R('#e8e4da', 0, y0 - 4, w, 5); R('#ffffff', 0, y0 - 4, w, 1); R('#b0aca2', 0, y0 + 1, w, 2); for (let x = 12; x < w; x += 38) R('#8a867c', x, y0 - 4, 1, 7);   // the pipe
  A(SHD, 0.4, 0, yb - 3, w, 3);
}

// ---------------------------------------------------------------- one wall, painted

// y is the map row it stands on: houses against the top of the map show less roof
export function wallTexture(S, kind, ww, hh, seed, y = 9) {
  const top = y <= 1, key = `c30_w_${kind}_${ww}x${hh}_${seed}${top ? 't' : ''}`;
  if (S.textures.exists(key)) return key;
  const w = ww * T, d = hh * T, rise = RISE[kind], total = d + rise;
  const lit = WIN[key] = [], doors = DOORS[key] = [];
  tex(S, key, w, total, p => {
    if (kind.startsWith('edge_')) { edge(p, kind, w, d, rise, seed); return; }
    if (kind === 'berlinwall') { theWall(p, w, d, rise, seed); return; }
    const roofH = top ? Math.max(8, total - (y + hh) * T + 8) : kind === 'westhouse' || kind === 'colonial' ? 20 : 15;
    const [min, max] = SIZE[kind];
    lots(ww, min, max, seed).forEach(([lx, lw], i) => {
      const n = i + seed, x = lx * T, pw = lw * T;
      HOUSE[kind](p, x, roofH, pw, total - roofH, n, { lit: (a, b) => lit.push([a, b]), door: a => doors.push(Math.floor(a / T)) });
      ROOF[kind](p, x, 0, pw, roofH, n);
      // each house casts a little shade on the next, and darkens toward the ground
      p.A(SHD, 0.28, x + pw - 3, roofH, 3, total - roofH); p.A('#ffffff', 0.12, x, roofH, 1, total - roofH);
      p.A(SHD, 0.2, x, total - 3, pw, 3); p.A(SHD, 0.28, x, roofH, pw, 2);
    });
  });
  return key;
}

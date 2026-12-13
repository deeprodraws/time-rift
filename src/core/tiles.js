// Overworld tiles. An area's map is rows of characters. This file paints the
// whole map once into textures (so a frame costs a couple of draw calls, which
// keeps Chromebooks happy) and knows which tiles block walking.
//
// Ground (walkable unless marked *):
//   .  grass      ,  dirt path    :  sand        _  stone paving   v  wooden veranda
//   r  rice paddy =  red bridge   ~  water *     z  raked gravel *
// Things standing on the ground (all block walking, except n and D):
//   T  pine       S  sakura       P  maple       B  bamboo         M  mountain
//   K  boulder    o  garden rock  L  stone lantern   b  war banner h  rice bales
//   W  fence      E  sea wall     #  plaster wall    I  shoji wall D  door (noren)
//   ^  tiled roof A  thatched roof
//   n  torii gate (walk through the middle; put [ and ] either side for the pillars)
//   Y  pagoda, U  great Buddha, V  ship  (three tiles wide: put X either side)
//   X  nothing drawn, but blocks walking
//
// Any other character is an entity that WorldScene places (people, items, exits).
// Things and entities stand on the ground type found to their left in the row.
//
// Tall things are split in two: the part inside their own tile goes on the
// ground picture, the part that sticks up goes on a "top" picture that is
// drawn over the characters, so you can walk behind trees and towers.

export const TILE = 16;

const GROUNDS = new Set(['.', ',', ':', '_', 'v', 'r', '=', '~', 'z']);
const SOLID = new Set(['~', 'z', 'T', 'S', 'P', 'B', 'M', 'K', 'o', 'L', 'b', 'h', 'W', 'E', '#', 'I', '^', 'A', 'Y', 'U', 'V', 'X', '[', ']']);
const THINGS = new Set(['T', 'S', 'P', 'B', 'M', 'K', 'o', 'L', 'b', 'h', 'W', 'E', '#', 'I', 'D', '^', 'A', 'n', 'Y', 'U', 'V']);
export const TILE_CHARS = new Set([...GROUNDS, ...SOLID, ...THINGS]);

export const isBlocked = ch => SOLID.has(ch);

// Cheap deterministic noise so a map looks the same every time.
function rnd(x, y, i) {
  const n = Math.sin(x * 127.1 + y * 311.7 + i * 74.7) * 43758.5453;
  return n - Math.floor(n);
}

function groundAt(rows, tx, ty) {
  const row = rows[ty];
  if (!row) return '.';
  const ch = row[tx];
  if (GROUNDS.has(ch)) return ch;
  if (ch === 'V') return '~';
  if (ch === 'o') return 'z';
  if (ch === '#' || ch === 'I' || ch === 'D' || ch === '^' || ch === 'A' || ch === 'M' || ch === 'E') return '.';
  for (let x = tx - 1; x >= 0; x--) if (GROUNDS.has(row[x])) return row[x] === '=' ? '~' : row[x];
  return '.';
}

const GRASS = ['#5d9c4b', '#61a14e'];
const GRASS_D = '#4b863f';
const GRASS_L = '#7dbb62';
const VERM = '#d6432e';
const VERM_D = '#a83222';
const WOOD = '#6b4630';
const WOOD_D = '#4a3226';
const PLASTER = '#efe6cf';
const ROOF = '#4a5a70';
const ROOF_L = '#61738c';
const ROOF_D = '#2c3746';
const STONE = '#a9a79f';
const STONE_D = '#7c7a73';
const STONE_L = '#cbc9c1';
const GOLD = '#e8b84a';

// ---------- ground ----------

function paintGround(c, g, px, py, tx, ty, nb, f) {
  const R = (col, x, y, w, h) => { c.fillStyle = col; c.fillRect(px + x, py + y, w, h); };
  const dots = (cols, n, seed, w = 1) => {
    for (let i = 0; i < n; i++) R(cols[i % cols.length], Math.floor(rnd(tx, ty, seed + i) * (17 - w)), Math.floor(rnd(tx, ty, seed + i + 31) * 16), w, 1);
  };
  // Ragged grass growing in from every side that touches grass.
  const fringe = () => {
    for (let i = 0; i < 16; i++) {
      if (nb.u === '.') R(GRASS[0], i, 0, 1, rnd(tx * 16 + i, ty, 1) < 0.45 ? 2 : 1);
      if (nb.d === '.') R(GRASS[0], i, 16 - (rnd(tx * 16 + i, ty, 2) < 0.45 ? 2 : 1), 1, 2);
      if (nb.l === '.') R(GRASS[0], 0, i, rnd(tx, ty * 16 + i, 3) < 0.45 ? 2 : 1, 1);
      if (nb.r === '.') { const d = rnd(tx, ty * 16 + i, 4) < 0.45 ? 2 : 1; R(GRASS[0], 16 - d, i, d, 1); }
    }
  };

  switch (g) {
    case ',':
      R('#d8bd8e', 0, 0, 16, 16);
      dots(['#c6a877', '#e8d3aa'], 7, 0, 2);
      if (rnd(tx, ty, 9) < 0.3) R('#a89272', 3 + Math.floor(rnd(tx, ty, 10) * 10), 3 + Math.floor(rnd(tx, ty, 11) * 10), 2, 1);
      fringe();
      break;
    case ':':
      R('#ecdcae', 0, 0, 16, 16);
      dots(['#dccb98', '#f6ebc6'], 6, 0, 2);
      if (rnd(tx, ty, 9) < 0.12) { const x = 3 + Math.floor(rnd(tx, ty, 10) * 9), y = 3 + Math.floor(rnd(tx, ty, 11) * 9); R('#f7f1e4', x, y, 2, 1); R('#d9a9a0', x, y + 1, 2, 1); }
      fringe();
      break;
    case '_':
      R('#c4beb0', 0, 0, 16, 16);
      R('#a8a294', 0, 7, 16, 1); R('#a8a294', 0, 15, 16, 1);
      R('#a8a294', 7, 0, 1, 7); R('#a8a294', 15, 8, 1, 7); R('#a8a294', 3, 8, 1, 7);
      R('#d4cfc2', 0, 0, 16, 1); R('#d4cfc2', 0, 8, 16, 1);
      dots(['#b3ad9f'], 3, 0);
      fringe();
      break;
    case 'v':
      R('#b8834f', 0, 0, 16, 16);
      for (let x = 3; x < 16; x += 4) R('#9a6a3c', x, 0, 1, 16);
      R('#cf9a62', 0, 0, 16, 1);
      if (nb.d !== 'v') { R('#7d5530', 0, 13, 16, 2); R('#5c3d22', 0, 15, 16, 1); }
      break;
    case 'r': {
      R('#5a9aa0', 0, 0, 16, 16);
      R('#84bcc0', (3 + f * 4 + Math.floor(rnd(tx, ty, 1) * 8)) % 12, 5, 4, 1);
      R('#84bcc0', (9 + f * 4 + Math.floor(rnd(tx, ty, 2) * 8)) % 12, 12, 3, 1);
      for (let y = 1; y < 16; y += 4) for (let x = 2; x < 16; x += 4) { R('#a6e07f', x, y, 1, 2); R('#6fbf5a', x, y + 2, 1, 1); }
      const dike = (x, y, w, h, gx, gy, gw, gh) => { R('#8a6a42', x, y, w, h); R('#6aa653', gx, gy, gw, gh); };
      if (nb.u !== 'r') dike(0, 0, 16, 2, 0, 0, 16, 1);
      if (nb.d !== 'r') dike(0, 14, 16, 2, 0, 14, 16, 1);
      if (nb.l !== 'r') dike(0, 0, 2, 16, 0, 0, 1, 16);
      if (nb.r !== 'r') dike(14, 0, 2, 16, 15, 0, 1, 16);
      break;
    }
    case '~': {
      R('#2f73a6', 0, 0, 16, 16);
      if (rnd(tx >> 1, ty >> 1, 5) < 0.5) R('#2b6a9a', 0, 0, 16, 16);
      for (let i = 0; i < 3; i++) {
        const x = (Math.floor(rnd(tx, ty, i) * 12) + f * 3) % 12;
        R('#5fa3cf', x, 2 + i * 5 + Math.floor(rnd(tx, ty, i + 9) * 2), 3 + Math.floor(rnd(tx, ty, i + 20) * 2), 1);
      }
      if (rnd(tx, ty, 77) < 0.18 && f === 0) R('#d9f1fa', 4 + Math.floor(rnd(tx, ty, 78) * 8), 4 + Math.floor(rnd(tx, ty, 79) * 8), 1, 1);
      const land = n => n !== '~' && n !== '=';
      // A dark bank under the northern shore, soft ripples along the others.
      if (land(nb.u)) {
        R('#1f5a86', 0, 0, 16, 3); R('#18496e', 0, 0, 16, 1);
        for (let x = f * 3 + Math.floor(rnd(tx, ty, 30) * 4); x < 16; x += 7) R('#bfe3f2', x, 3, 3, 1);
      }
      if (land(nb.d)) { R('#3f86b5', 0, 14, 16, 2); for (let x = 2 + f * 3; x < 16; x += 8) R('#bfe3f2', x, 15, 2, 1); }
      if (land(nb.l)) { R('#3f86b5', 0, 0, 2, 16); R('#bfe3f2', 0, 4 + f * 3, 1, 2); }
      if (land(nb.r)) { R('#3f86b5', 14, 0, 2, 16); R('#bfe3f2', 15, 9 - f * 3, 1, 2); }
      break;
    }
    case 'z':
      R('#e3dfd0', 0, 0, 16, 16);
      for (let y = 2; y < 16; y += 4) R('#cbc6b5', 0, y, 16, 1);
      if (nb.u !== 'z') R('#a39d8f', 0, 0, 16, 1);
      if (nb.d !== 'z') R('#a39d8f', 0, 15, 16, 1);
      if (nb.l !== 'z') R('#a39d8f', 0, 0, 1, 16);
      if (nb.r !== 'z') R('#a39d8f', 15, 0, 1, 16);
      break;
    case '=': {
      const northSouth = nb.l === '~' && nb.r === '~';
      R('#c08a55', 0, 0, 16, 16);
      if (northSouth) {
        for (let y = 3; y < 16; y += 4) R('#9a6a3c', 0, y, 16, 1);
        R(VERM, 0, 0, 2, 16); R(VERM, 14, 0, 2, 16); R(VERM_D, 2, 0, 1, 16); R(VERM_D, 13, 0, 1, 16);
        R('#7a1f15', 0, 6, 2, 2); R('#7a1f15', 14, 6, 2, 2);
      } else {
        for (let x = 3; x < 16; x += 4) R('#9a6a3c', x, 0, 1, 16);
        R(VERM, 0, 0, 16, 2); R(VERM, 0, 13, 16, 2); R(VERM_D, 0, 2, 16, 1); R(VERM_D, 0, 15, 16, 1);
        R('#7a1f15', 6, 0, 2, 2); R('#7a1f15', 6, 13, 2, 2);
      }
      break;
    }
    default: {
      R(GRASS[rnd(tx >> 1, ty >> 1, 3) < 0.5 ? 0 : 1], 0, 0, 16, 16);
      dots([GRASS_D], 5, 0, 2);
      dots([GRASS_L], 3, 60);
      const fl = rnd(tx, ty, 40);
      if (fl < 0.07) {
        const col = ['#f6a6c4', '#fdf7e6', '#f2d45c'][Math.floor(fl * 42) % 3];
        const x = 2 + Math.floor(rnd(tx, ty, 41) * 11), y = 2 + Math.floor(rnd(tx, ty, 42) * 11);
        R(col, x, y - 1, 1, 3); R(col, x - 1, y, 3, 1); R('#e8b84a', x, y, 1, 1);
      }
    }
  }
}

// ---------- things ----------

// A leafy blob: one row per entry of `widths`, centred on x = 8.
function canopy(R, tx, ty, top, widths, cols) {
  widths.forEach((w, i) => {
    const y = top + i, x0 = 8 - Math.floor(w / 2);
    for (let x = 0; x < w; x++) {
      const n = rnd(tx * 31 + x0 + x, ty * 17 + y, 6);
      const depth = i / widths.length + (x / w - 0.5) * 0.3;
      let col = cols[1];
      if (n < 0.32 - depth * 0.3) col = cols[2];
      else if (n > 0.62 + (0.5 - depth) * 0.5) col = cols[0];
      R(col, x0 + x, y, 1, 1);
    }
  });
}

const BLOSSOM = [8, 12, 16, 18, 20, 20, 20, 20, 20, 18, 18, 16, 14, 10, 6];

function paintThing(ch, R, tx, ty, nb) {
  switch (ch) {
    case 'T': {
      R('rgba(0,0,0,0.16)', 3, 13, 11, 2);
      R(WOOD, 7, 2, 2, 13); R(WOOD_D, 8, 2, 1, 13); R(WOOD_D, 6, 14, 4, 1);
      const pad = (x, y, w) => { R('#2f6b3c', x, y + 1, w, 3); R('#43874d', x + 1, y, w - 2, 1); R('#4f9a59', x + 2, y + 1, w - 5, 1); R('#22522f', x + 1, y + 4, w - 2, 1); };
      pad(5, -11, 7); pad(1, -6, 9); pad(8, -3, 8); pad(2, 2, 11); pad(9, 6, 6);
      break;
    }
    case 'S':
    case 'P': {
      const pal = ch === 'S' ? ['#dd7fa6', '#f4a9c6', '#ffd9e6'] : ['#b03a1e', '#d9532b', '#f39a48'];
      R('rgba(0,0,0,0.16)', 2, 13, 13, 2);
      R('#5a3b2a', 7, 5, 2, 10); R('#3f281c', 8, 5, 1, 10); R('#5a3b2a', 5, 5, 2, 2); R('#5a3b2a', 9, 4, 2, 2);
      canopy(R, tx, ty, -10, BLOSSOM, pal);
      for (let i = 0; i < 4; i++) R(pal[1 + (i % 2)], 1 + Math.floor(rnd(tx, ty, 80 + i) * 14), 12 + Math.floor(rnd(tx, ty, 90 + i) * 4), 1, 1);
      break;
    }
    case 'B':
      [2, 7, 12].forEach((x, i) => {
        const top = -12 + i * 3;
        R('#6fae4a', x, top, 2, 16 - top); R('#a3d36f', x, top, 1, 16 - top);
        for (let y = top + 4; y < 16; y += 5) R('#4d8a36', x, y, 2, 1);
        R('#4d8a36', x - 2, top + 1, 3, 1); R('#7cc257', x + 2, top + 3, 3, 1); R('#4d8a36', x + 1, top - 1, 3, 1); R('#7cc257', x - 3, top + 6, 3, 1);
      });
      break;
    case 'M': {
      R('#767f8e', 0, 0, 16, 16);
      for (let i = 0; i < 7; i++) {
        const x = Math.floor(rnd(tx, ty, i) * 13), y = Math.floor(rnd(tx, ty, i + 20) * 13);
        R(i % 2 ? '#5f6777' : '#939cab', x, y, 1, 3); R(i % 2 ? '#5f6777' : '#939cab', x + 1, y + 1, 1, 3);
      }
      if (nb.uc !== 'M') {
        const peak = (cx, h) => { for (let i = 0; i < h; i++) R(i < h * 0.45 ? '#eef2f8' : (i % 3 ? '#767f8e' : '#939cab'), cx - i, -h + i, i * 2 + 1, 1); };
        peak(4 + Math.floor(rnd(tx, ty, 50) * 3), 7); peak(11 + Math.floor(rnd(tx, ty, 51) * 3), 5 + Math.floor(rnd(tx, ty, 52) * 4));
      }
      if (nb.dc !== 'M') { R('#3f7a43', 0, 12, 16, 4); for (let x = 1; x < 16; x += 3) R('#2f6b3c', x, 10 + Math.floor(rnd(tx + x, ty, 53) * 2), 2, 3); }
      break;
    }
    case 'K':
      R('rgba(0,0,0,0.16)', 2, 13, 13, 2);
      [[6, 8], [5, 10], [4, 12], [3, 13], [3, 13], [3, 14], [2, 14], [2, 14], [3, 13]].forEach(([y0, w], i) => R(i < 2 ? '#b9bbc4' : i > 6 ? '#6a6c76' : '#8d8f98', 8 - Math.floor(w / 2), 5 + i, w, 1));
      R('#b9bbc4', 5, 7, 4, 1); R('#6a6c76', 10, 9, 3, 2); R('#5d9c4b', 3, 11, 3, 1); R('#7dbb62', 4, 10, 2, 1);
      break;
    case 'o':
      R('#cbc6b5', 2, 12, 12, 1); R('#cbc6b5', 1, 10, 1, 2); R('#cbc6b5', 14, 10, 1, 2); R('#cbc6b5', 3, 4, 10, 1);
      [[8], [10], [10], [12], [12], [10]].forEach(([w], i) => R(i < 2 ? '#9a9ca6' : '#787a84', 8 - w / 2, 5 + i, w, 1));
      R('#b9bbc4', 6, 5, 3, 1); R('#5d9c4b', 4, 9, 3, 1);
      break;
    case 'L':
      R('rgba(0,0,0,0.16)', 3, 14, 10, 1);
      R(STONE_D, 4, 13, 8, 2); R(STONE, 7, 6, 2, 7); R(STONE_L, 7, 6, 1, 7); R(STONE, 4, 4, 8, 2);
      R(STONE, 5, -2, 6, 6); R('#ffd76a', 7, -1, 2, 4); R('#fff3b8', 7, 0, 1, 2);
      R(STONE_D, 3, -4, 10, 2); R(STONE_L, 4, -5, 8, 1); R(STONE, 7, -7, 2, 2);
      break;
    case 'b':
      R('rgba(0,0,0,0.16)', 5, 14, 5, 1);
      R('#3a2a1e', 7, -15, 1, 30); R('#3a2a1e', 7, -15, 8, 1);
      R('#f3ecdc', 8, -14, 6, 19); R('#dcd3bd', 13, -14, 1, 19);
      R('#c8342a', 10, -10, 1, 1); R('#c8342a', 9, -9, 3, 1);
      R('#c8342a', 9, -7, 1, 1); R('#c8342a', 8, -6, 3, 1); R('#c8342a', 12, -7, 1, 1); R('#c8342a', 11, -6, 3, 1);
      R('#c8342a', 8, 2, 6, 1);
      break;
    case 'h': {
      R('rgba(0,0,0,0.16)', 1, 14, 14, 1);
      const bale = (x, y) => { R('#d8b860', x, y, 7, 6); R('#b8963f', x, y, 1, 6); R('#b8963f', x + 6, y, 1, 6); R('#8a6a2c', x + 2, y, 1, 6); R('#8a6a2c', x + 4, y, 1, 6); R('#ecd48a', x + 1, y, 5, 1); };
      bale(1, 9); bale(8, 9); bale(4, 3);
      break;
    }
    case 'W':
      R('#8a5c3a', 0, 6, 16, 2); R('#8a5c3a', 0, 11, 16, 2); R('#a87448', 0, 6, 16, 1); R('#a87448', 0, 11, 16, 1);
      R(WOOD, 3, 2, 2, 13); R(WOOD, 11, 2, 2, 13); R('#8a5c3a', 3, 2, 2, 1); R('#8a5c3a', 11, 2, 2, 1);
      break;
    case 'E':
      R('#8e8f96', 0, -5, 16, 21);
      for (let y = -3; y < 16; y += 5) { R('#6c6d75', 0, y + 4, 16, 1); for (let x = ((y + 8) % 10 === 0 ? 3 : 7); x < 16; x += 8) R('#6c6d75', x, y, 1, 4); }
      R('#b9bac1', 0, -5, 16, 2); R('#55565e', 0, 15, 16, 1);
      for (let i = 0; i < 3; i++) R('#a4a5ac', Math.floor(rnd(tx, ty, i) * 13), -2 + Math.floor(rnd(tx, ty, i + 9) * 15), 2, 1);
      break;
    case '#':
      R(PLASTER, 0, 0, 16, 16); R('#d9cfb5', 0, 2, 16, 2);
      R(WOOD_D, 0, 0, 16, 2); R(WOOD_D, 7, 2, 2, 12); R('#9a958a', 0, 14, 16, 2); R('#7c7a73', 0, 15, 16, 1);
      break;
    case 'I':
      R('#f7f1df', 0, 0, 16, 16); R(WOOD_D, 0, 0, 16, 2); R('#d9cfb5', 0, 2, 16, 1);
      for (let x = 3; x < 16; x += 4) R('#b89b72', x, 3, 1, 9);
      for (let y = 5; y < 12; y += 3) R('#b89b72', 0, y, 16, 1);
      R(WOOD_D, 0, 2, 1, 11); R(WOOD_D, 15, 2, 1, 11);
      R('#7a5536', 0, 12, 16, 2); R('#9a958a', 0, 14, 16, 2); R('#7c7a73', 0, 15, 16, 1);
      break;
    case 'D':
      R('#2a1c16', 0, 0, 16, 16); R(WOOD_D, 0, 0, 16, 2);
      R('#2f4d7a', 1, 2, 14, 7); R('#243c60', 8, 2, 1, 7); R('#243c60', 1, 8, 14, 1);
      R('#e9e4d6', 4, 4, 2, 2); R('#e9e4d6', 11, 4, 2, 2);
      R('#9a958a', 0, 14, 16, 2); R('#b9b4a8', 0, 14, 16, 1);
      break;
    case '^':
    case 'A': {
      const tile = ch === '^';
      const isRoof = n => n === '^' || n === 'A';
      const base = tile ? ROOF : '#c8a65a', lt = tile ? ROOF_L : '#dcc07a', dk = tile ? ROOF_D : '#8a6a2c', mid = tile ? '#39475a' : '#b08f45';
      R(base, 0, 0, 16, 16);
      if (tile) {
        for (let x = 0; x < 16; x += 4) { R(lt, x, 0, 1, 16); R(mid, x + 3, 0, 1, 16); }
        for (let y = 3; y < 16; y += 4) R(mid, 0, y, 16, 1);
      } else {
        for (let i = 0; i < 14; i++) R(i % 2 ? mid : lt, Math.floor(rnd(tx, ty, i) * 16), Math.floor(rnd(tx, ty, i + 20) * 12), 1, 4);
      }
      if (!isRoof(nb.uc)) {
        R(dk, 0, -2, 16, 4); R(lt, 0, -2, 16, 1);
        if (!isRoof(nb.lc)) { R(dk, -1, -5, 4, 4); R(tile ? GOLD : mid, 0, -6, 2, 1); }
        if (!isRoof(nb.rc)) { R(dk, 13, -5, 4, 4); R(tile ? GOLD : mid, 14, -6, 2, 1); }
        if (!tile) for (let x = 3; x < 16; x += 6) R(WOOD_D, x, -3, 2, 6);
      }
      if (!isRoof(nb.dc)) {
        R(dk, 0, 12, 16, 3); R(tile ? '#1d2530' : '#6b5020', 0, 15, 16, 1);
        if (tile) for (let x = 1; x < 16; x += 4) R(lt, x, 12, 2, 2);
        else for (let x = 0; x < 16; x += 3) R(base, x, 14, 1, 2);
        if (!isRoof(nb.lc)) R(dk, -3, 11, 4, 2);
        if (!isRoof(nb.rc)) R(dk, 15, 11, 4, 2);
      }
      if (!isRoof(nb.lc)) R(dk, 0, 0, 1, 16);
      if (!isRoof(nb.rc)) R(dk, 15, 0, 1, 16);
      break;
    }
    case 'n':
      R('rgba(0,0,0,0.16)', -13, 14, 8, 1); R('rgba(0,0,0,0.16)', 22, 14, 8, 1);
      R(VERM, -11, -19, 4, 33); R(VERM_D, -8, -19, 1, 33); R(VERM, 23, -19, 4, 33); R(VERM_D, 26, -19, 1, 33);
      R('#2b2b33', -12, 11, 6, 4); R('#2b2b33', 22, 11, 6, 4);
      R(VERM, -13, -13, 42, 3); R(VERM_D, -13, -11, 42, 1);
      R(VERM, -15, -22, 46, 3); R(VERM_D, -15, -20, 46, 1);
      R('#2b2b33', -17, -25, 50, 3); R('#2b2b33', -19, -27, 4, 3); R('#2b2b33', 31, -27, 4, 3); R('#4a4a55', -17, -25, 50, 1);
      R(VERM, 6, -19, 4, 6); R(GOLD, 7, -18, 2, 4);
      break;
    case 'Y': {
      R('rgba(0,0,0,0.18)', -15, 14, 46, 2);
      for (let i = 0; i < 5; i++) {
        const rw = 44 - i * 5, bw = rw - 16, by = 2 - i * 15, rx = 8 - Math.floor(rw / 2), bx = 8 - Math.floor(bw / 2);
        R('#c8402c', bx, by + 4, bw, 12); R('#9c2c1f', bx + bw - 1, by + 4, 1, 12);
        R(PLASTER, bx + 2, by + 6, bw - 4, 6);
        for (let x = bx + 2; x < bx + bw - 2; x += 4) R('#c8402c', x, by + 6, 1, 6);
        R(WOOD_D, bx, by + 12, bw, 1);
        R(WOOD_D, rx + 4, by + 3, rw - 8, 1);
        R(ROOF, rx, by, rw, 3); R(ROOF_L, rx + 1, by, rw - 2, 1); R(ROOF_D, rx, by + 2, rw, 1);
        R(ROOF_D, rx - 2, by - 1, 3, 2); R(ROOF_D, rx + rw - 1, by - 1, 3, 2);
        R(GOLD, rx - 2, by + 1, 1, 2); R(GOLD, rx + rw + 1, by + 1, 1, 2);
      }
      R(WOOD_D, 6, 9, 5, 7); R(GOLD, 9, 12, 1, 1);
      R(GOLD, 7, -72, 2, 14); R(GOLD, 6, -70, 4, 1); R(GOLD, 5, -67, 6, 1); R(GOLD, 6, -64, 4, 1); R(GOLD, 5, -61, 6, 1); R('#fff3b8', 7, -74, 2, 2);
      break;
    }
    case 'U': {
      R('rgba(0,0,0,0.18)', -15, 14, 46, 2);
      R(STONE_D, -13, 8, 42, 7); R(STONE, -13, 8, 42, 2); R(STONE_L, -12, 8, 40, 1);
      for (let x = -11; x < 28; x += 6) { R(STONE, x, 11, 4, 3); R(STONE_L, x + 1, 11, 2, 1); }
      const B = ['#4f7868', '#6f9c8c', '#93bcab'];
      const inE = (x, y, cx, cy, rx, ry) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
      for (let y = -38; y < 8; y++) {
        for (let x = -13; x < 30; x++) {
          const body = inE(x, y, 8, -6, 15, 15) || inE(x, y, 8, 3, 20, 6) || inE(x, y, 8, -17, 12, 7);
          const head = inE(x, y, 8, -29, 7, 8);
          if (!body && !head) continue;
          let col = B[1];
          if (x < 4 - (y + 20) * 0.1) col = B[2];
          if (x > 14 || (body && y > 3)) col = B[0];
          if (head && y < -33) col = B[0];
          R(col, x, y, 1, 1);
        }
      }
      R(B[0], 6, -39, 5, 2); R(B[0], 4, -29, 3, 1); R(B[0], 10, -29, 3, 1); R(B[0], 7, -25, 3, 1); R(GOLD, 8, -32, 1, 1);
      R(B[0], 1, -30, 1, 6); R(B[0], 15, -30, 1, 6);
      R(B[2], 3, -1, 11, 3); R(B[0], 3, 2, 11, 1); R(B[0], 8, -12, 1, 9); R(B[0], 2, -14, 6, 1);
      break;
    }
    case 'V': {
      for (let y = 5; y < 14; y++) { const inset = Math.max(0, y - 8) * 2; R(y < 7 ? '#8a5c3a' : WOOD, -15 + inset, y, 46 - inset * 2, 1); }
      R('#a87448', -15, 5, 46, 1); R(WOOD, 24, -3, 8, 8); R('#8a5c3a', 24, -3, 8, 1); R(WOOD, -16, 1, 5, 4);
      R('#e6f6fb', -12, 14, 40, 1); R('#e6f6fb', -16, 13, 4, 1); R('#e6f6fb', 28, 13, 4, 1);
      R('#3a2a1e', 0, -24, 1, 29); R('#3a2a1e', 17, -28, 1, 33);
      R('#d0ad62', -6, -22, 13, 17); for (let y = -19; y < -5; y += 4) R('#a07f3c', -6, y, 13, 1);
      R('#b8452f', 11, -26, 13, 19); for (let y = -23; y < -7; y += 4) R('#8f2f1f', 11, y, 13, 1);
      R('#e8e2d0', 18, -31, 5, 3);
      break;
    }
  }
}

// ---------- the painter ----------

// Paints rows into textures `key` (ground), `key + '_b'` (ground with the water
// one step along, for a slow shimmer) and `key + '_top'` (tall parts, drawn
// over the characters). Returns the map's pixel size.
export function paintMap(scene, key, rows) {
  const w = Math.max(...rows.map(r => r.length)), h = rows.length;
  const make = k => {
    if (scene.textures.exists(k)) scene.textures.remove(k);
    return scene.textures.createCanvas(k, w * TILE, h * TILE);
  };
  const texA = make(key), texB = make(key + '_b'), texTop = make(key + '_top');
  const top = texTop.getContext();
  const raw = (tx, ty) => (rows[ty] && rows[ty][tx]) || '.';
  const gAt = (tx, ty) => groundAt(rows, Math.max(0, Math.min(w - 1, tx)), Math.max(0, Math.min(h - 1, ty)));

  [texA, texB].forEach((tex, f) => {
    const c = tex.getContext();
    for (let ty = 0; ty < h; ty++) {
      for (let tx = 0; tx < w; tx++) {
        const nb = { u: gAt(tx, ty - 1), d: gAt(tx, ty + 1), l: gAt(tx - 1, ty), r: gAt(tx + 1, ty) };
        // Walls and roofs next to a tile should not grow grass into it.
        [['u', 0, -1], ['d', 0, 1], ['l', -1, 0], ['r', 1, 0]].forEach(([k, dx, dy]) => {
          const n = raw(tx + dx, ty + dy);
          if (n === '#' || n === 'I' || n === 'D' || n === '^' || n === 'A' || n === 'E') nb[k] = 'x';
        });
        paintGround(c, gAt(tx, ty), tx * TILE, ty * TILE, tx, ty, nb, f);
      }
    }
    for (let ty = 0; ty < h; ty++) {
      for (let tx = 0; tx < w; tx++) {
        const ch = raw(tx, ty);
        if (!THINGS.has(ch)) continue;
        const px = tx * TILE, py = ty * TILE;
        // Split every rectangle at the top edge of the tile.
        const R = (col, x, y, rw, rh) => {
          if (y < 0) {
            const upper = Math.min(rh, -y);
            if (f === 0) { top.fillStyle = col; top.fillRect(px + x, py + y, rw, upper); }
            if (rh > upper) { c.fillStyle = col; c.fillRect(px + x, py, rw, rh - upper); }
          } else { c.fillStyle = col; c.fillRect(px + x, py + y, rw, rh); }
        };
        paintThing(ch, R, tx, ty, { uc: raw(tx, ty - 1), dc: raw(tx, ty + 1), lc: raw(tx - 1, ty), rc: raw(tx + 1, ty) });
      }
    }
    tex.refresh();
  });
  texTop.refresh();
  return { width: w * TILE, height: h * TILE, cols: w, rows: h };
}

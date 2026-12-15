// Overworld tiles. An area's map is rows of characters. This file paints the
// whole map once into textures (so a frame costs a couple of draw calls, which
// keeps Chromebooks happy) and knows which tiles block walking.
//
// Ground (walkable unless marked *):
//   .  grass      ,  dirt path    :  sand        _  stone paving   v  wooden veranda
//   r  rice paddy =  red bridge   ~  water *     z  raked gravel *
// Things standing on the ground (all block walking, except n):
//   T  pine       S  sakura       P  maple       B  bamboo         M  mountain
//   K  boulder    o  garden rock  L  stone lantern   b  war banner h  rice bales
//   W  fence      E  sea wall     #  plaster wall    I  shoji wall D  door (noren; see "as" in README to make it enterable)
//   ^  tiled roof A  thatched roof
//   n  torii gate (walk through the middle; put [ and ] either side for the pillars)
//   Y  pagoda, U  great Buddha, V  ship  (three tiles wide: put X either side)
//   X  nothing drawn, but blocks walking
// The Islamic world (Chapter 15):
//   m  marble   f  brick and blue tile   s  red sandstone   a  carpet   g  flower bed   d  dry steppe
//   l  garden pool *
//   H R i  walls (grey stone, red sandstone, tiled brick)   j  arched gate   O  dome on a wall   |  minaret
//   Q  date palm   C  cypress   J  rose bush   F  fountain   N  bazaar stall   t  tent
//   Z "  red / green army standard     y  war galley (three wide: put X either side)
//   &  great Ottoman mosque   %  blue Persian mosque   $  Taj Mahal  (seven wide, five tall: surround with X)
//
// Any other character is an entity that WorldScene places (people, items, exits).
// Things and entities stand on the ground type found to their left in the row.
//
// Tall things are split in two: the part inside their own tile goes on the
// ground picture, the part that sticks up goes on a "top" picture that is
// drawn over the characters, so you can walk behind trees and towers.

export const TILE = 16;

const GROUNDS = new Set(['.', ',', ':', '_', 'v', 'r', '=', '~', 'z', 'm', 's', 'a', 'g', 'd', 'l', 'f']);
const SOLID = new Set(['~', 'z', 'T', 'S', 'P', 'B', 'M', 'K', 'o', 'L', 'b', 'h', 'W', 'E', '#', 'I', 'D', '^', 'A', 'Y', 'U', 'V', 'X', '[', ']', 'l', 'F', 'Q', 'C', 'J', 'H', 'R', 'i', 'j', 'O', 'N', 't', 'y', '&', '%', '$', '|', 'Z', '"']);
export const THINGS = new Set(['T', 'S', 'P', 'B', 'M', 'K', 'o', 'L', 'b', 'h', 'W', 'E', '#', 'I', 'D', '^', 'A', 'n', 'Y', 'U', 'V', 'F', 'Q', 'C', 'J', 'H', 'R', 'i', 'j', 'O', 'N', 't', 'y', '&', '%', '$', '|', 'Z', '"']);
export const TILE_CHARS = new Set([...GROUNDS, ...SOLID, ...THINGS]);

export const isBlocked = ch => SOLID.has(ch);

// Cheap deterministic noise so a map looks the same every time.
function rnd(x, y, i) {
  const n = Math.sin(x * 127.1 + y * 311.7 + i * 74.7) * 43758.5453;
  return n - Math.floor(n);
}

export function groundAt(rows, tx, ty) {
  const row = rows[ty];
  if (!row) return '.';
  const ch = row[tx];
  if (GROUNDS.has(ch)) return ch;
  if (ch === 'V' || ch === 'y') return '~';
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

  // A ragged, shaded lip along every side whose neighbour passes the test.
  const softEdge = (cols, test) => {
    for (let i = 0; i < 16; i++) {
      const c = cols[i % cols.length];
      if (test(nb.u)) R(c, i, 0, 1, rnd(tx * 16 + i, ty, 81) < 0.5 ? 2 : 1);
      if (test(nb.d)) { const d = rnd(tx * 16 + i, ty, 82) < 0.5 ? 2 : 1; R(c, i, 16 - d, 1, d); }
      if (test(nb.l)) R(c, 0, i, rnd(tx, ty * 16 + i, 83) < 0.5 ? 2 : 1, 1);
      if (test(nb.r)) { const d = rnd(tx, ty * 16 + i, 84) < 0.5 ? 2 : 1; R(c, 16 - d, i, d, 1); }
    }
  };

  switch (g) {
    case 'm': {   // cream marble with inlaid diamonds
      R('#e9e1cf', 0, 0, 16, 16);
      for (let y = 0; y < 16; y += 8) for (let x = 0; x < 16; x += 8) {
        R((x + y) % 16 ? '#f3ecdc' : '#e2d8c2', x, y, 8, 8); R('#cfc3a8', x, y + 7, 8, 1); R('#cfc3a8', x + 7, y, 1, 8);
      }
      R('#3f86b5', 7, 7, 2, 2); R('#c79a2e', 7, 6, 2, 1); R('#c79a2e', 7, 9, 2, 1); R('#c79a2e', 6, 7, 1, 2); R('#c79a2e', 9, 7, 1, 2);
      break;
    }
    case 'f': {   // brick paving set with turquoise tiles
      R('#cdb089', 0, 0, 16, 16);
      for (let y = 0; y < 16; y += 4) { R('#b3966f', 0, y + 3, 16, 1); for (let x = (y % 8 ? 4 : 0); x < 16; x += 8) R('#b3966f', x, y, 1, 3); }
      if ((tx + ty) % 2 === 0) { R('#2f8fb8', 6, 5, 4, 4); R('#8fd0ee', 7, 6, 2, 1); R('#f4d03f', 7, 7, 1, 1); }
      dots(['#dcc29c'], 4, 5);
      break;
    }
    case 's': {   // red sandstone flags
      R('#b9654a', 0, 0, 16, 16);
      for (let y = 0; y < 16; y += 8) for (let x = 0; x < 16; x += 8) {
        R(rnd(tx * 2 + x, ty * 2 + y, 9) < 0.5 ? '#c27156' : '#b05c42', x, y, 8, 8); R('#8f4530', x, y + 7, 8, 1); R('#8f4530', x + 7, y, 1, 8);
      }
      dots(['#d08469'], 3, 7);
      break;
    }
    case 'a': {   // carpet
      R('#a8262e', 0, 0, 16, 16);
      R('#c8444a', 2, 2, 12, 12); R('#a8262e', 4, 4, 8, 8); R('#e8b84a', 7, 7, 2, 2); R('#2a4f7a', 5, 5, 2, 2); R('#2a4f7a', 9, 5, 2, 2); R('#2a4f7a', 5, 9, 2, 2); R('#2a4f7a', 9, 9, 2, 2);
      if (nb.u !== 'a') { R('#e8b84a', 0, 0, 16, 1); for (let x = 1; x < 16; x += 3) R('#f4ead0', x, 1, 1, 1); }
      if (nb.d !== 'a') { R('#e8b84a', 0, 15, 16, 1); for (let x = 1; x < 16; x += 3) R('#f4ead0', x, 14, 1, 1); }
      if (nb.l !== 'a') R('#e8b84a', 0, 0, 1, 16);
      if (nb.r !== 'a') R('#e8b84a', 15, 0, 1, 16);
      break;
    }
    case 'g': {   // flower bed
      R(GRASS[(tx + ty) % 2], 0, 0, 16, 16);
      dots([GRASS_D], 6, 3);
      const fl = ['#e8455a', '#f4d03f', '#ffffff', '#f08fb0', '#e8802e'];
      for (let i = 0; i < 7; i++) {
        const x = 1 + Math.floor(rnd(tx, ty, 40 + i) * 13), y = 2 + Math.floor(rnd(tx, ty, 60 + i) * 12);
        R('#2f7a3c', x, y + 1, 1, 2); R(fl[(i + tx + ty) % 5], x - (f && i % 2 ? 1 : 0), y, 2, 2);
      }
      break;
    }
    case 'd': {   // dry steppe
      R((tx + ty) % 2 ? '#bfa46a' : '#c4a970', 0, 0, 16, 16);
      dots(['#a88f58', '#d3ba82'], 8, 11);
      if (rnd(tx, ty, 5) < 0.3) { const x = 2 + Math.floor(rnd(tx, ty, 6) * 10), y = 4 + Math.floor(rnd(tx, ty, 7) * 8); R('#8a8a4a', x, y, 1, 3); R('#9c9c52', x + 1, y + 1, 1, 2); R('#8a8a4a', x + 2, y, 1, 3); }
      break;
    }
    case 'l': {   // garden pool with a stone rim
      R('#3fb5c4', 0, 0, 16, 16);
      R('#6fd0d8', 0, 0, 16, 3);
      for (let i = 0; i < 3; i++) R('#bff0f0', (Math.floor(rnd(tx, ty, 20 + i) * 12) + f * 3) % 13, 4 + i * 4, 3, 1);
      if (nb.u !== 'l') { R('#e9e1cf', 0, 0, 16, 3); R('#b8ae96', 0, 3, 16, 1); }
      if (nb.d !== 'l') { R('#e9e1cf', 0, 13, 16, 3); R('#cfc3a8', 0, 13, 16, 1); }
      if (nb.l !== 'l') { R('#e9e1cf', 0, 0, 3, 16); R('#b8ae96', 3, 3, 1, 10); }
      if (nb.r !== 'l') { R('#e9e1cf', 13, 0, 3, 16); R('#cfc3a8', 12, 3, 1, 10); }
      break;
    }
    case 'tatami': {
      const flip = (tx + ty) % 2;
      R('#b9c48a', 0, 0, 16, 16);
      for (let i = 1; i < 16; i += 2) flip ? R('#a9b47a', i, 0, 1, 16) : R('#a9b47a', 0, i, 16, 1);
      R('#c9d49a', 0, 0, 16, 1); R('#3f4a36', 0, 15, 16, 1); R('#3f4a36', 15, 0, 1, 16); R('#55614a', 0, 14, 15, 1);
      break;
    }
    case 'planks':
      R('#a8743f', 0, 0, 16, 16);
      for (let y = 0; y < 16; y += 4) { R('#8a5a2c', 0, y + 3, 16, 1); R('#bd8850', 0, y, 16, 1); R('#8a5a2c', (tx * 5 + y * 3) % 13 + 1, y, 1, 3); }
      break;
    case ',': {   // a trodden dirt path: packed earth, ruts, pebbles
      const v = rnd(tx >> 1, ty >> 1, 21) * 0.6 + rnd(tx, ty, 22) * 0.4;
      R(v < 0.34 ? '#d3b786' : v < 0.7 ? '#d8bd8e' : '#dcc396', 0, 0, 16, 16);
      dots(['#c6a877', '#e8d3aa'], 7, 0, 2);
      dots(['#bd9f6e'], 3, 70);
      // worn patches where feet have polished the earth, and a rut or two
      if (rnd(tx, ty, 23) < 0.45) { const x = 2 + Math.floor(rnd(tx, ty, 24) * 8), y = 2 + Math.floor(rnd(tx, ty, 25) * 10); R('#e4cfa4', x, y, 5, 1); R('#e4cfa4', x + 1, y + 1, 5, 1); R('#c4a674', x + 1, y + 2, 4, 1); }
      if (rnd(tx, ty, 26) < 0.3) { const y = 3 + Math.floor(rnd(tx, ty, 27) * 10), x = Math.floor(rnd(tx, ty, 28) * 6); R('#bb9d6c', x, y, 7, 1); R('#e6d2a8', x + 1, y + 1, 6, 1); }
      if (rnd(tx, ty, 9) < 0.3) { const x = 3 + Math.floor(rnd(tx, ty, 10) * 10), y = 3 + Math.floor(rnd(tx, ty, 11) * 10); R('#a89272', x, y, 2, 1); R('#8f7a5c', x, y + 1, 2, 1); R('#efe0bc', x, y - 1, 1, 1); }
      // the path sinks a little: a shaded lip along any side that meets sand or paving
      softEdge(['#c2a473', '#cdb181'], n => n === ':' || n === '_' || n === 'd');
      fringe();
      break;
    }
    case ':': {   // sand: drifts of two tones, wind ripples, a pebble now and then
      const tone = (x, y) => { const v = rnd(x >> 1, y >> 1, 31) * 0.4 + rnd((x + 1) >> 2, (y + 3) >> 2, 32) * 0.6; return v < 0.36 ? 0 : v < 0.66 ? 1 : 2; };
      const SAND = ['#e3cf9c', '#ecdcae', '#f3e6bd'], me = tone(tx, ty);
      R(SAND[me], 0, 0, 16, 16);
      // the paler drift spills raggedly into the darker one, so no tile shows a square edge
      const spill = (n, t, put) => { if (n !== ':' || t <= me) return; for (let i = 0; i < 16; i++) put(SAND[t], i, 1 + Math.floor(rnd(tx * 16 + i, ty * 16 + t, 33) * 3.4)); };
      spill(nb.r, tone(tx + 1, ty), (c, i, d) => R(c, 16 - d, i, d, 1));
      spill(nb.l, tone(tx - 1, ty), (c, i, d) => R(c, 0, i, d, 1));
      spill(nb.d, tone(tx, ty + 1), (c, i, d) => R(c, i, 16 - d, 1, d));
      spill(nb.u, tone(tx, ty - 1), (c, i, d) => R(c, i, 0, 1, d));
      dots(['#dccb98', '#f6ebc6'], 6, 0, 2);
      // wind ripples: a lit crest with its shadow just below, bent in the middle
      const nr = 1 + Math.floor(rnd(tx, ty, 37) * 2.4);
      for (let i = 0; i < nr; i++) {
        const x = Math.floor(rnd(tx, ty, 40 + i) * 8), y = 2 + Math.floor(rnd(tx, ty, 44 + i) * 11), w = 5 + Math.floor(rnd(tx, ty, 48 + i) * 4), k = 2 + Math.floor(rnd(tx, ty, 52 + i) * 3);
        R('#f8efcf', x, y, k, 1); R('#f8efcf', x + k, y + 1, w - k, 1);
        R('#d6c38f', x, y + 1, k, 1); R('#d6c38f', x + k, y + 2, w - k, 1);
      }
      // a low dune now and then: a broad soft shadow on its lee side
      if (rnd(tx >> 1, ty >> 1, 56) < 0.16 && (tx & 1) === 0) { R('rgba(120,92,52,0.10)', 3, 9, 13, 3); R('rgba(120,92,52,0.07)', 6, 12, 10, 2); R('rgba(255,250,224,0.35)', 2, 7, 11, 1); }
      if (rnd(tx, ty, 9) < 0.12) { const x = 3 + Math.floor(rnd(tx, ty, 10) * 9), y = 3 + Math.floor(rnd(tx, ty, 11) * 9); R('#f7f1e4', x, y, 2, 1); R('#d9a9a0', x, y + 1, 2, 1); }
      else if (rnd(tx, ty, 57) < 0.14) { const x = 2 + Math.floor(rnd(tx, ty, 58) * 11), y = 3 + Math.floor(rnd(tx, ty, 59) * 10); R('#b9a47a', x, y, 2, 2); R('#d9c9a0', x, y, 1, 1); R('rgba(90,64,40,0.28)', x + 1, y + 2, 2, 1); }
      else if (rnd(tx, ty, 61) < 0.06) { const x = 3 + Math.floor(rnd(tx, ty, 62) * 9), y = 6 + Math.floor(rnd(tx, ty, 63) * 7); R('#a89a58', x, y - 3, 1, 3); R('#bdae68', x + 1, y - 2, 1, 2); R('#a89a58', x + 2, y - 4, 1, 4); R('rgba(90,64,40,0.22)', x + 1, y, 4, 1); }
      // wet, darker sand where it meets water
      if (nb.d === '~') { R('#d9c690', 0, 12, 16, 4); R('#cdb884', 0, 14, 16, 2); for (let x = 0; x < 16; x += 2) R('#d9c690', x + (tx & 1), 11, 1, 1); }
      if (nb.u === '~') { R('#d9c690', 0, 0, 16, 3); R('#cdb884', 0, 0, 16, 1); }
      if (nb.l === '~') { R('#d9c690', 0, 0, 3, 16); R('#cdb884', 0, 0, 1, 16); }
      if (nb.r === '~') { R('#d9c690', 13, 0, 3, 16); R('#cdb884', 15, 0, 1, 16); }
      fringe();
      break;
    }
    case '_': {   // stone paving: slabs of slightly different stone, bevelled, cracked and worn
      const SL = ['#bdb7a8', '#c4beb0', '#cac4b6', '#c0b9ad', '#c7c2b7'];
      const JOINT = '#9d9788', LIT = '#d9d4c8', DEEP = '#8a8476';
      // [x, y, w, h] of the three slabs in a tile; the joints are the gaps between them
      const slabs = [[0, 0, 7, 7], [8, 0, 8, 7], [0, 8, 3, 7], [4, 8, 11, 7]];
      R(JOINT, 0, 0, 16, 16);
      slabs.forEach(([x, y, w, h], i) => {
        const r = rnd(tx * 4 + i, ty, 12), col = SL[Math.floor(r * SL.length)];
        R(col, x, y, w, h);
        R(LIT, x, y, w, 1); if (w > 3) R(LIT, x, y + 1, 1, h - 2);            // lit top and left edge
        R('rgba(60,50,70,0.16)', x, y + h - 1, w, 1);                             // the far edge sinks into shade
        const q = rnd(tx, ty * 4 + i, 13);
        if (w < 5) return;
        if (q < 0.05) {            // a crack running across the slab
          let cx = x + 2 + Math.floor(rnd(tx, ty, 14 + i) * (w - 4)), cy = y + 1;
          for (let k = 0; k < h - 2; k++) { R(DEEP, cx, cy + k, 1, 1); R(LIT, cx + 1, cy + k, 1, 1); if (rnd(tx * 7 + k, ty * 3 + i, 15) < 0.45) cx += rnd(tx + k, ty + i, 16) < 0.5 ? 1 : -1; cx = Math.max(x + 1, Math.min(x + w - 3, cx)); }
        } else if (q < 0.22) {     // a patch worn smooth and pale by feet
          const wx = x + 1 + Math.floor(rnd(tx, ty, 17 + i) * Math.max(1, w - 5));
          R('rgba(255,252,240,0.30)', wx, y + 2, 4, 2); R('rgba(255,252,240,0.18)', wx + 1, y + 4, 3, 1);
        } else if (q < 0.3) {      // a chipped corner
          R(JOINT, x + w - 2, y + h - 2, 2, 2); R(DEEP, x + w - 2, y + h - 2, 1, 1);
        } else if (q < 0.4) {      // lichen or damp in the stone
          const wx = x + 1 + Math.floor(rnd(tx, ty, 18 + i) * Math.max(1, w - 4));
          R('rgba(96,110,84,0.22)', wx, y + 3, 3, 2); R('rgba(96,110,84,0.14)', wx + 1, y + 2, 3, 1);
        }
      });
      dots(['#b3ad9f', '#d2ccbf'], 4, 0);
      if (rnd(tx, ty, 19) < 0.18) { R('#7f8a5c', 7, 7, 1, 1); R('#93a06a', 3, 15, 2, 1); }        // moss in a joint
      // broad, soft variation so a big square is not one flat colour
      const big = rnd(tx >> 1, ty >> 1, 20) * 0.6 + rnd((tx + 2) >> 2, (ty + 1) >> 2, 29) * 0.4;
      if (big < 0.3) R('rgba(52,44,70,0.07)', 0, 0, 16, 16); else if (big > 0.72) R('rgba(255,244,214,0.07)', 0, 0, 16, 16);
      // a kerb: where the paving stops it shows its thickness
      const edge = n => n !== '_' && n !== 'x' && n !== 'm' && n !== 'f' && n !== 's';
      if (edge(nb.d)) { R('#8f897b', 0, 14, 16, 2); R('#777164', 0, 15, 16, 1); }
      if (edge(nb.r)) { R('#8f897b', 15, 0, 1, 16); }
      if (edge(nb.u)) R(LIT, 0, 0, 16, 1);
      if (edge(nb.l)) R(LIT, 0, 0, 1, 16);
      fringe();
      break;
    }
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


// ---------- the Islamic world: walls, gardens and great buildings ----------

const WALLS = {
  H: { a: '#dcd6c8', d: '#b9b2a2', l: '#efeadf', line: '#948d7e', cap: '#8b93a3', capL: '#b7bfcc', capD: '#69717f' },
  R: { a: '#b5523a', d: '#8f3a28', l: '#cf6b4f', line: '#6f2a1c', cap: '#f1ebe0', capL: '#ffffff', capD: '#cfc7b8' },
  i: { a: '#cba672', d: '#a98452', l: '#dfc091', line: '#86663c', cap: '#27a3b8', capL: '#7fe0e6', capD: '#17708a' }
};
const wallOf = (ch, nb) => WALLS[ch] || WALLS[nb.lc] || WALLS[nb.rc] || WALLS[nb.uc] || WALLS.H;

// A dome sitting on baseY, centred on cx. bulge > 0 gives the onion shape.
function dome(R, cx, baseY, r, p, bulge = 0) {
  for (let y = 0; y <= r; y++) {
    let w = Math.round(Math.sqrt(r * r - y * y));
    if (bulge && y < r * 0.45) w = Math.round(w * (0.86 + 0.14 * (y / (r * 0.45))) + bulge * Math.sin((y / (r * 0.45)) * Math.PI) * 0.5);
    if (w < 1) w = 1;
    R(p.cap, cx - w, baseY - y, w * 2, 1);
    R(p.capL, cx - w + 1, baseY - y, Math.max(1, Math.round(w * 0.35)), 1);
    R(p.capD, cx + Math.round(w * 0.45), baseY - y, w - Math.round(w * 0.45), 1);
  }
  R('#e8b84a', cx - 1, baseY - r - 4, 2, 4); R('#e8b84a', cx - 2, baseY - r - 2, 4, 1);
}

function minaret(R, x, topY, baseY, p, wide = 4) {
  R(p.a, x, topY + 8, wide, baseY - topY - 8); R(p.d, x + wide - 1, topY + 8, 1, baseY - topY - 8); R(p.l, x, topY + 8, 1, baseY - topY - 8);
  const h = baseY - topY;
  [0.3, 0.62].forEach(k => { const y = Math.round(topY + 8 + h * k); R(p.d, x - 1, y, wide + 2, 2); R(p.l, x - 1, y, wide + 2, 1); });
  for (let i = 0; i < 8; i++) { const w = Math.max(1, Math.round(wide * (i + 1) / 8)); R(i < 3 ? p.capL : p.cap, x + Math.floor((wide - w) / 2), topY + i, w, 1); }
  R('#e8b84a', x + Math.floor(wide / 2) - (wide % 2 ? 0 : 1), topY - 3, wide % 2 ? 1 : 2, 3);
}

// A pointed arch recess: wide at the bottom, closing to a point.
function arch(R, x, y, w, h, col, edge) {
  const rise = Math.min(h, Math.ceil(w / 2) + 1);
  for (let i = 0; i < rise; i++) { const inset = Math.round((w / 2) * Math.pow(1 - i / rise, 1.6)); if (edge) R(edge, x + inset - 1, y + i, w - inset * 2 + 2, 1); R(col, x + inset, y + i, w - inset * 2, 1); }
  if (edge) R(edge, x - 1, y + rise, w + 2, h - rise);
  R(col, x, y + rise, w, h - rise);
}

function paintThing2(ch, R, tx, ty, nb, f) {
  switch (ch) {
    case 'H': case 'R': case 'i': case 'j': case 'O': {
      const p = wallOf(ch, nb);
      const isWall = c => 'HRijO'.includes(c);
      const top = !isWall(nb.uc), bottom = !isWall(nb.dc);
      R(p.a, 0, 0, 16, 16);
      for (let y = 3; y < 16; y += 4) { R(p.d, 0, y, 16, 1); for (let x = ((y >> 2) % 2 ? 4 : 0) + (tx % 2 ? 2 : 0); x < 16; x += 8) R(p.d, x, y - 3, 1, 3); }
      R(p.l, 0, 0, 16, 1);
      if (ch === 'i' || p === WALLS.i) { R(p.cap, 0, 1, 16, 3); for (let x = 1; x < 16; x += 4) { R(p.capL, x, 2, 2, 1); R('#f4d03f', x + 2, 2, 1, 1); } }
      if (p === WALLS.R) { R(p.cap, 0, 1, 16, 1); }
      if (bottom) {
        if (ch === 'j') {
          arch(R, 2, -8, 12, 24, '#2a1c18', p.cap); R('#6b4630', 3, 2, 10, 14); R('#4a3226', 8, 2, 1, 14); R('#e8b84a', 6, 9, 1, 2); R('#e8b84a', 10, 9, 1, 2);
        } else {
          arch(R, 4, 4, 8, 12, p.line, null); arch(R, 5, 5, 6, 11, p.d, null);
          if ((tx + ty) % 3 === 0) { R('#3a2a22', 6, 8, 4, 5); R(f ? '#ffd27a' : '#f0b050', 7, 9, 2, 3); }
        }
        R('rgba(0,0,0,0.25)', 0, 15, 16, 1);
      }
      if (top) {
        R(p.l, 0, -3, 16, 3); R(p.d, 0, -1, 16, 1);
        for (let x = 0; x < 16; x += 6) { R(p.a, x, -7, 4, 4); R(p.l, x, -7, 4, 1); R(p.d, x + 3, -6, 1, 3); }
      }
      if (ch === 'O') dome(R, 8, -3, 10, p, p === WALLS.H ? 0 : 3);
      return true;
    }
    case '|': { const p = wallOf(ch, nb); R('rgba(0,0,0,0.18)', 3, 13, 11, 3); minaret(R, 6, -44, 15, p, 5); return true; }
    case 'Q': {   // date palm
      R('rgba(0,0,0,0.16)', 3, 13, 11, 2);
      for (let i = 0; i < 9; i++) { R(i % 2 ? '#8a6a44' : '#7a5a38', 7 + (i > 5 ? 1 : 0), 13 - i * 3, 3, 3); R('#5e4429', 9 + (i > 5 ? 1 : 0), 13 - i * 3, 1, 3); }
      const sway = f ? 1 : 0;
      [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]].forEach(([sx, k], n) => {
        for (let i = 1; i < 11; i++) {
          const x = 9 + sx * i + (sx > 0 ? 0 : -1), y = -16 + Math.round(i * i * (0.05 + (k + 1) * 0.045)) + (i > 6 ? sway * (n % 2 ? 1 : -1) : 0);
          R(n % 2 ? '#3f8f4a' : '#2f7a3c', x, y, 2, 2); R('#59ad5f', x, y, 1, 1);
        }
      });
      R('#2f7a3c', 7, -18, 4, 3); R('#c9792a', 7, -13, 2, 2); R('#c9792a', 10, -13, 2, 2);
      return true;
    }
    case 'C': {   // cypress
      R('rgba(0,0,0,0.16)', 4, 13, 9, 2); R(WOOD_D, 7, 11, 2, 4);
      [1, 2, 3, 3, 4, 4, 5, 5, 5, 6, 6, 6, 6, 6, 6, 6, 6, 5, 5, 5, 4, 4, 3, 3].forEach((w, i) => {
        const y = -12 + i, x0 = 8 - Math.floor(w / 2);
        R('#24552f', x0, y, w, 1); if (w > 2) R('#356f3f', x0, y, Math.ceil(w / 3), 1); if (w > 3) R('#173d20', x0 + w - 1, y, 1, 1);
      });
      return true;
    }
    case 'J': {   // rose bush
      R('rgba(0,0,0,0.14)', 2, 13, 12, 2); R('#2f7a3c', 2, 5, 12, 9); R('#3f8f4a', 3, 4, 10, 2); R('#24552f', 2, 12, 12, 2);
      [[4, 6], [9, 5], [11, 9], [6, 10], [3, 9]].forEach(([x, y], i) => { R(i % 2 ? '#e8455a' : '#f08fb0', x, y, 2, 2); R('#ffd0dc', x, y, 1, 1); });
      return true;
    }
    case 'F': {   // fountain
      R('rgba(0,0,0,0.16)', 0, 13, 16, 3);
      R('#d6cdb8', 1, 7, 14, 8); R('#efe8d8', 1, 7, 14, 2); R('#b8ae96', 1, 13, 14, 2); R('#3fb5c4', 3, 8, 10, 3); R('#8fe0e6', 4, 8, 4, 1);
      R('#d6cdb8', 7, 2, 2, 6); R('#efe8d8', 5, 2, 6, 2); R('#3fb5c4', 6, 1, 4, 1);
      const j = f ? 1 : 0;
      R('#dff7f8', 7, -3 - j, 2, 4 + j); R('#bff0f0', 5 - j, 0, 1, 5); R('#bff0f0', 10 + j, 0, 1, 5); R('#dff7f8', 4 - j, 5, 1, 2); R('#dff7f8', 11 + j, 5, 1, 2);
      return true;
    }
    case 'N': {   // bazaar stall under a striped awning
      const cols = [['#c8262c', '#f4ead0'], ['#2a6f9a', '#f4ead0'], ['#e8a02e', '#7a2f3a'], ['#2f7a5a', '#f4d03f']][(tx * 3 + ty) % 4];
      R('rgba(0,0,0,0.18)', 0, 13, 16, 3);
      R('#6b4630', 1, -6, 1, 20); R('#6b4630', 14, -6, 1, 20);
      R('#8a5a36', 1, 7, 14, 7); R('#6b4630', 1, 12, 14, 2); R('#a87048', 1, 7, 14, 1);
      const goods = ['#e8802e', '#f4d03f', '#b8242c', '#3f86b5', '#f4f1e8', '#7a4a2a'];
      for (let i = 0; i < 4; i++) { const g = goods[(tx + i * 2 + ty) % 6]; R(g, 2 + i * 3, 4, 3, 3); R('rgba(255,255,255,0.35)', 2 + i * 3, 4, 1, 1); }
      for (let x = 0; x < 16; x += 4) { R(cols[(x >> 2) % 2], x, -9, 4, 6); R(cols[(x >> 2) % 2], x, -3, 4, f && (x >> 2) % 2 ? 2 : 1); }
      R('rgba(0,0,0,0.2)', 0, -4, 16, 1); R('rgba(255,255,255,0.25)', 0, -9, 16, 1);
      return true;
    }
    case 't': {   // campaign tent
      const c1 = (tx + ty) % 2 ? '#c8262c' : '#2a6f9a';
      R('rgba(0,0,0,0.18)', -2, 13, 20, 3);
      for (let i = 0; i < 12; i++) { const w = 2 + i * 1.5; R(i % 4 < 2 ? '#f1e6d0' : c1, Math.round(8 - w / 2), -10 + i, Math.round(w), 1); }
      R('#f1e6d0', -2, 2, 20, 12); for (let x = -2; x < 18; x += 5) R(c1, x, 2, 2, 12); R('#d8ccb2', -2, 12, 20, 2); R('#3a2a22', 6, 5, 4, 9);
      R('#6b4630', 8, -14, 1, 4); R(c1, 9, -14 + (f ? 1 : 0), 4, 2);
      return true;
    }
    case 'Z': case '"': {   // army standard: red (Z) or green (")
      const c = ch === 'Z' ? '#c8262c' : '#2f8f4a';
      R('rgba(0,0,0,0.16)', 5, 13, 6, 2); R('#6b4630', 7, -16, 2, 30); R('#e8b84a', 6, -18, 4, 2);
      const w = f ? 9 : 10;
      R(c, 9, -15, w, 8); R('rgba(0,0,0,0.2)', 9, -9, w, 2); R('#f4ead0', 12, -13, 3, 3); R(c, 13, -13, 2, 2); R(c, 9 + w, -14 + (f ? 1 : 0), 2, 5);
      return true;
    }
    case 'y': {   // war galley (three tiles wide)
      const b = f ? 1 : 0;
      R('#5a3d24', -14, 5 + b, 44, 6); R('#3a2718', -12, 10 + b, 40, 2); R('#7a5636', -14, 5 + b, 44, 1); R('#5a3d24', 28, 2 + b, 5, 4); R('#e8b84a', 32, 1 + b, 2, 2);
      for (let x = -11; x < 26; x += 4) { R('#c9b48a', x + (f ? 1 : 0), 11 + b, 1, 4); }
      R('#6b4630', 7, -22 + b, 2, 28);
      for (let i = 0; i < 16; i++) { const w = 4 + i * 1.4; R(i % 6 < 3 ? '#f1e6d0' : '#c8262c', Math.round(8 - w * 0.25), -20 + i + b, Math.round(w), 1); }
      R('#c8262c', 9, -25 + b, 5 - b, 3);
      return true;
    }
    case '&': {   // great Ottoman mosque: lead domes, pencil minarets
      const p = WALLS.H;
      R('rgba(0,0,0,0.2)', -48, 13, 112, 3);
      minaret(R, -47, -70, 15, p, 4); minaret(R, 59, -70, 15, p, 4); minaret(R, -33, -52, 0, p, 3); minaret(R, 46, -52, 0, p, 3);
      R(p.a, -40, -14, 96, 30); R(p.l, -40, -14, 96, 2); R(p.d, 40, -14, 16, 30);
      for (let x = -37; x < 54; x += 13) { arch(R, x, -2, 9, 18, p.line, null); arch(R, x + 1, -1, 7, 17, '#4a4658', null); R('#f0c060', x + 3, 6, 3, 5); }
      R(p.a, -26, -30, 68, 16); R(p.l, -26, -30, 68, 2); R(p.d, 30, -30, 12, 16);
      for (let x = -22; x < 38; x += 8) R('#4a4658', x, -25, 3, 6);
      dome(R, -30, -14, 9, p); dome(R, 46, -14, 9, p); dome(R, -14, -30, 9, p); dome(R, 30, -30, 9, p);
      R(p.d, -10, -38, 36, 8); R(p.l, -10, -38, 36, 1); for (let x = -8; x < 26; x += 5) R('#4a4658', x, -36, 2, 4);
      dome(R, 8, -38, 19, p);
      arch(R, 2, -2, 12, 18, p.cap, null); arch(R, 4, 1, 8, 15, '#2a1c18', null);
      return true;
    }
    case '%': {   // Persian mosque: blue-tiled portal and turquoise dome
      const p = WALLS.i, blue = '#2f7fb8', bl = '#5aa9dc', bd = '#1f5a86';
      R('rgba(0,0,0,0.2)', -42, 13, 100, 3);
      dome(R, 8, -40, 20, p, 5);
      for (let y = -56; y < -40; y += 5) for (let x = -8; x < 26; x += 5) R('#f4d03f', x + ((y / 5) % 2 ? 2 : 0), y, 1, 1);
      R(blue, -6, -44, 28, 6); R(bl, -6, -44, 28, 1); for (let x = -5; x < 22; x += 3) R('#f4f1e8', x, -41, 1, 2);
      R(p.a, -40, -12, 96, 28); R(p.l, -40, -12, 96, 1); R(p.cap, -40, -10, 96, 3); for (let x = -39; x < 56; x += 4) R(p.capL, x, -9, 2, 1);
      for (let x = -37; x < 54; x += 12) { if (x > -18 && x < 26) continue; arch(R, x, -3, 9, 19, bd, null); arch(R, x + 1, -2, 7, 18, '#2a2440', null); }
      minaret(R, -20, -62, -34, { a: blue, d: bd, l: bl, cap: p.cap, capL: p.capL }, 4); minaret(R, 32, -62, -34, { a: blue, d: bd, l: bl, cap: p.cap, capL: p.capL }, 4);
      R(blue, -16, -38, 48, 54); R(bl, -16, -38, 48, 2); R(bd, 28, -38, 4, 54); R('#f4d03f', -16, -36, 48, 1);
      for (let y = -33; y < 14; y += 4) for (let x = -14; x < 30; x += 4) { R((x + y) % 8 ? bl : '#8fe0e6', x, y, 2, 2); if ((x + y) % 12 === 0) R('#f4d03f', x + 1, y + 1, 1, 1); }
      arch(R, -6, -28, 28, 44, '#f4d03f', null); arch(R, -5, -27, 26, 43, bd, null); arch(R, -2, -22, 20, 38, '#141c38', null);
      for (let i = 0; i < 5; i++) R('#2a3a6a', 0 + i * 4, -6 - (i % 2) * 3, 3, 2);
      R('#6b4630', 3, 0, 10, 16); R('#4a3226', 8, 0, 1, 16);
      return true;
    }
    case '$': {   // the Taj Mahal
      const p = { a: '#f6f3ec', d: '#d5d0c4', l: '#ffffff', line: '#b3ad9f', cap: '#f6f3ec', capL: '#ffffff', capD: '#cfc9bc' };
      R('rgba(0,0,0,0.2)', -58, 14, 132, 2);
      [-56, 66].forEach(x => minaret(R, x, -52, 4, p, 5)); [-40, 51].forEach(x => minaret(R, x, -40, 4, p, 4));
      R(p.a, -60, 4, 136, 12); R(p.l, -60, 4, 136, 2); R(p.d, -60, 13, 136, 3); for (let x = -56; x < 74; x += 9) arch(R, x, 7, 5, 6, p.line, null);
      dome(R, 8, -40, 17, p, 6); R(p.a, -6, -42, 28, 6); R(p.d, 16, -42, 6, 6); R(p.l, -6, -42, 28, 1);
      dome(R, -15, -34, 6, p, 2); dome(R, 31, -34, 6, p, 2); R(p.d, -19, -34, 8, 4); R(p.d, 27, -34, 8, 4);
      R(p.a, -26, -30, 68, 34); R(p.l, -26, -30, 68, 2); R(p.d, 34, -30, 8, 34); R(p.d, -26, 2, 68, 2);
      arch(R, -2, -24, 20, 28, p.line, null); arch(R, 0, -22, 16, 26, '#8f8a9a', null); arch(R, 3, -16, 10, 20, '#3a3648', null);
      [[-22, -24], [-22, -8], [26, -24], [26, -8]].forEach(([x, y]) => { arch(R, x, y, 12, 12, p.line, null); arch(R, x + 2, y + 2, 8, 10, '#8f8a9a', null); });
      for (let x = -24; x < 40; x += 6) R('#c79a2e', x, -27, 2, 1);
      R('#e8455a', -1, -26, 1, 1); R('#2fa66a', 17, -26, 1, 1);
      return true;
    }
  }
  return false;
}

export function paintThing(ch, R, tx, ty, nb, f) {
  if (paintThing2(ch, R, tx, ty, nb, f)) return;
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

// ---------- indoors ----------
//
// A room (an area with "indoor": true) uses its own small set of characters:
//   (space) nothing   #  top of a wall   W  wall face   V  window   H  hanging   S  shelf   A  arched niche
//   .  floor (depends on the room's "style")   ,  wooden planks   a  carpet   m  marble
//   T  low table   C  cushion (walkable)   B  bed   P  vase   L  lamp   K  chest   J  jars
//   N  counter     R  weapon rack   O  throne   F  fountain   M  marble tomb   I  pillar
//   D  doorway (use it as the "as" of an exit in the bottom wall)
const ROOMS = {
  japan: { wall: '#efe6cf', wallD: '#d9cfb5', trim: '#4a3226', top: '#2c2622', topL: '#4a4038', floor: 'tatami', accent: '#b0303a', wood: '#6b4630' },
  ottoman: { wall: '#e4dccb', wallD: '#c9bfaa', trim: '#2a6f9a', top: '#34303e', topL: '#544e62', floor: 'm', accent: '#c8262c', wood: '#6b4630' },
  persian: { wall: '#d9bb8a', wallD: '#b99866', trim: '#27a3b8', top: '#3a2f2a', topL: '#5c4c42', floor: 'f', accent: '#2f7fb8', wood: '#7a5636' },
  mughal: { wall: '#c46a4e', wallD: '#9c4a34', trim: '#f1ebe0', top: '#3a2220', topL: '#5e3a34', floor: 's', accent: '#e8b84a', wood: '#6b4630' },
  // plainer rooms for the buildings you can walk into (src/scenes/InteriorScene.js)
  timber: { wall: '#d8c59a', wallD: '#b7a176', trim: '#5a3a22', top: '#2e241c', topL: '#4c3c2c', floor: 'planks', accent: '#8e3a34', wood: '#6b4630' },
  stone: { wall: '#b9b7ac', wallD: '#94928a', trim: '#4a4658', top: '#2c2a36', topL: '#474458', floor: 'm', accent: '#3a5a9a', wood: '#6b4630' },
  earth: { wall: '#c9995f', wallD: '#a5774a', trim: '#5e3a24', top: '#38251a', topL: '#59402c', floor: ':', accent: '#c25a2c', wood: '#7a5636' },
  brick: { wall: '#a4553e', wallD: '#83402e', trim: '#e4d8bc', top: '#2e2024', topL: '#4c363a', floor: 'planks', accent: '#2f6a5a', wood: '#5e3f28' },
  cloth: { wall: '#d9d0b6', wallD: '#b8ac8c', trim: '#8e2e2e', top: '#3a2a26', topL: '#5c443c', floor: ':', accent: '#8e2e2e', wood: '#7a5636' },
  taj: { wall: '#f3efe6', wallD: '#d5d0c4', trim: '#c79a2e', top: '#4a4658', topL: '#6a6680', floor: 'm', accent: '#2fa66a', wood: '#8a8478' }
};
const IN_FLOOR = new Set(['.', ',', 'a', 'm']);
const IN_WALL = new Set(['#', 'W', 'V', 'H', 'S', 'A']);
const IN_SOLID = new Set([' ', '#', 'W', 'V', 'H', 'S', 'A', 'T', 'B', 'P', 'L', 'K', 'J', 'N', 'R', 'O', 'F', 'M', 'I']);
const IN_CHARS = new Set([...IN_SOLID, ...IN_FLOOR, 'C', 'D']);

// Which characters are map tiles, and which of them block walking.
export function tilesFor(indoor) {
  return indoor ? { chars: IN_CHARS, blocked: ch => IN_SOLID.has(ch) } : { chars: TILE_CHARS, blocked: isBlocked };
}

function paintRoomThing(ch, R, tx, ty, nb, f, p) {
  const shade = (x, y, w) => R('rgba(20,10,40,0.22)', x, y, w, 2);
  const face = () => {
    R(p.wall, 0, 0, 16, 16); R(p.trim, 0, 0, 16, 2); R('rgba(255,255,255,0.25)', 0, 2, 16, 1);
    R(p.wallD, 0, 10, 16, 4); R('rgba(0,0,0,0.12)', 0, 10, 16, 1); R(p.top, 0, 14, 16, 2); R(p.topL, 0, 14, 16, 1);
    if (p === ROOMS.japan) { R(p.trim, 0, 2, 1, 12); R(p.trim, 15, 2, 1, 12); }
    else if (tx % 2 === 0) { R('rgba(0,0,0,0.07)', 0, 2, 1, 8); }
  };
  switch (ch) {
    case '#': {
      R(p.top, 0, 0, 16, 16);
      if (!IN_WALL.has(nb.dc) || nb.dc !== '#') R(p.topL, 0, 13, 16, 3);
      if (nb.lc !== '#' && !IN_WALL.has(nb.lc) && nb.lc !== ' ' && nb.lc !== undefined) R(p.topL, 0, 0, 2, 16);
      if (nb.rc !== '#' && !IN_WALL.has(nb.rc) && nb.rc !== ' ' && nb.rc !== undefined) R(p.topL, 14, 0, 2, 16);
      R('rgba(255,255,255,0.06)', 0, 0, 16, 1);
      break;
    }
    case 'W': face(); break;
    case 'V':   // window: light comes in
      face();
      if (p === ROOMS.japan) { R('#4a3226', 2, 3, 12, 8); R('#fbf6e2', 3, 4, 10, 6); for (let x = 5; x < 13; x += 3) R('#b89b72', x, 4, 1, 6); R('#b89b72', 3, 6, 10, 1); }
      else { arch(R, 3, 2, 10, 9, p.trim, null); arch(R, 4, 3, 8, 8, f ? '#bfe8f6' : '#a9dcf0', null); R(p.trim, 7, 4, 1, 7); R(p.trim, 4, 7, 8, 1); R('#fff6c8', 5, 5, 1, 1); }
      break;
    case 'H':   // something hanging on the wall
      face();
      if (p === ROOMS.japan) { R('#3a2a22', 4, 2, 8, 1); R('#f7f1df', 5, 3, 6, 9); R('#2a2a33', 7, 4, 1, 3); R('#2a2a33', 8, 6, 1, 3); R('#2a2a33', 6, 8, 3, 1); R('#b0303a', 9, 10, 1, 1); R('#3a2a22', 4, 12, 8, 1); }
      else { R(p.accent, 3, 3, 10, 8); R('#e8b84a', 3, 3, 10, 1); R('#e8b84a', 3, 10, 10, 1); R('rgba(255,255,255,0.3)', 5, 5, 2, 2); R('#f4ead0', 7, 6, 2, 2); R('rgba(0,0,0,0.2)', 11, 4, 2, 6); for (let x = 3; x < 13; x += 2) R('#e8b84a', x, 11, 1, 1); }
      break;
    case 'S':   // shelf
      face();
      R(p.wood, 1, 2, 14, 12); R('rgba(0,0,0,0.3)', 2, 3, 12, 4); R('rgba(0,0,0,0.3)', 2, 9, 12, 4); R('rgba(255,255,255,0.18)', 1, 2, 14, 1);
      ['#b8242c', '#2a6f9a', '#e8b84a', '#2f7a5a', '#f4ead0', '#7a2f6a'].forEach((col, i) => { R(col, 2 + i * 2, 4 - (i % 2), 2, 3 + (i % 2)); });
      R('#c9a26a', 3, 10, 3, 3); R('#e8d3aa', 3, 10, 1, 1); R('#8fb8c8', 8, 9, 2, 4); R('#f4ead0', 11, 11, 3, 2);
      break;
    case 'A':   // arched niche
      face();
      arch(R, 2, 1, 12, 13, p.trim, null); arch(R, 3, 2, 10, 12, 'rgba(20,14,40,0.55)', null); R('#e8b84a', 7, 3, 2, 1);
      R(f ? '#ffd27a' : '#f0b050', 7, 8, 2, 3); R('#6b4630', 6, 11, 4, 1);
      break;
    case 'D':   // the way out
      R('#0d0a12', 0, 6, 16, 10); R(p.accent, 2, 1, 12, 7); R('#e8b84a', 2, 1, 12, 1); R('#e8b84a', 2, 7, 12, 1); R('rgba(255,236,170,0.5)', 4, 8, 8, 3); R('rgba(255,236,170,0.25)', 3, 11, 10, 3);
      break;
    case 'I':   // pillar
      shade(1, 14, 15);
      R(p.wallD, 4, 11, 8, 4); R(p.wall, 5, -14, 6, 26); R('rgba(255,255,255,0.35)', 5, -14, 2, 26); R('rgba(0,0,0,0.2)', 9, -14, 2, 26);
      R(p.trim, 3, -17, 10, 3); R('rgba(255,255,255,0.3)', 3, -17, 10, 1); R(p.trim, 4, 10, 8, 1);
      break;
    case 'T':
      shade(1, 13, 15);
      R(p.wood, 1, 5, 14, 7); R('rgba(255,255,255,0.22)', 1, 5, 14, 1); R('rgba(0,0,0,0.3)', 1, 11, 14, 1); R('rgba(0,0,0,0.35)', 2, 12, 2, 2); R('rgba(0,0,0,0.35)', 12, 12, 2, 2);
      R('#f4f1e8', 4, 2, 4, 4); R('#cfc8b8', 7, 2, 1, 4); R(p.accent, 4, 3, 4, 1); R('#f4f1e8', 8, 3, 2, 1); R('#f4f1e8', 10, 6, 2, 2); R('#3f7a43', 10, 6, 2, 1);
      if (f) R('rgba(255,255,255,0.5)', 5, 0, 1, 2); else R('rgba(255,255,255,0.5)', 6, -1, 1, 2);
      break;
    case 'C':
      R('rgba(20,10,40,0.18)', 3, 12, 11, 2); R(p.accent, 3, 5, 10, 7); R(p.accent, 4, 4, 8, 9); R('rgba(255,255,255,0.28)', 4, 5, 5, 2); R('rgba(0,0,0,0.22)', 4, 11, 8, 2); R('#e8b84a', 7, 7, 2, 2);
      break;
    case 'B':
      shade(0, 14, 16);
      R(p.wood, 0, 1, 16, 14); R('#f4f1e8', 1, 2, 14, 12); R('#ffffff', 3, 3, 10, 3); R('#d8d2c0', 3, 5, 10, 1); R(p.accent, 1, 7, 14, 7); R('rgba(255,255,255,0.2)', 1, 7, 14, 1); R('rgba(0,0,0,0.2)', 1, 12, 14, 2); R('#e8b84a', 3, 9, 10, 1);
      break;
    case 'P':
      shade(3, 14, 11);
      R('#2f7a3c', 6, -6, 2, 8); R('#3f8f4a', 3, -4, 4, 2); R('#3f8f4a', 9, -5, 4, 2); R('#2f7a3c', 8, -2, 3, 2);
      R('#e8455a', 5, -8, 3, 3); R('#ffd0dc', 5, -8, 1, 1); R('#f4d03f', 10, -7, 2, 2); R('#f08fb0', 2, -5, 2, 2);
      R('#3f86b5', 5, 3, 6, 2); R('#2a6f9a', 4, 5, 8, 8); R('#8fd0ee', 5, 5, 2, 6); R('#f4f1e8', 4, 8, 8, 1); R('#1f5a86', 5, 13, 6, 1);
      break;
    case 'L': {
      R(f ? 'rgba(255,214,120,0.16)' : 'rgba(255,214,120,0.11)', -6, 2, 28, 16);
      shade(4, 14, 9);
      R('#3a2a22', 7, 2, 2, 12); R('#3a2a22', 5, 13, 6, 2); R('#6b4630', 4, -6, 8, 8); R('#fff3b8', 5, -5, 6, 6); R(f ? '#ffd76a' : '#ffbf4a', 6, -4, 4, 4); R('#ffffff', 7, -3 - f, 2, 2); R('#3a2a22', 4, -7, 8, 1);
      break;
    }
    case 'K':
      shade(1, 14, 15);
      R(p.wood, 1, 4, 14, 10); R('rgba(255,255,255,0.2)', 1, 4, 14, 2); R('rgba(0,0,0,0.3)', 1, 8, 14, 1); R('rgba(0,0,0,0.25)', 1, 12, 14, 2); R('#e8b84a', 7, 7, 2, 3); R('#8a94a0', 1, 4, 1, 10); R('#8a94a0', 14, 4, 1, 10);
      break;
    case 'J':
      shade(1, 14, 15);
      [[1, 5, '#b9744a'], [8, 2, '#c98a5a']].forEach(([x, y, col]) => { R(col, x + 1, y, 5, 2); R(col, x, y + 2, 7, 10 - (y > 3 ? 1 : 0)); R('rgba(255,255,255,0.3)', x + 1, y + 3, 1, 6); R('rgba(0,0,0,0.25)', x + 5, y + 2, 2, 9); R('#3a2a22', x + 2, y, 3, 1); });
      break;
    case 'N':
      shade(0, 14, 16);
      R(p.wood, 0, 3, 16, 11); R('rgba(255,255,255,0.22)', 0, 3, 16, 2); R('rgba(0,0,0,0.28)', 0, 8, 16, 6); R('rgba(0,0,0,0.2)', 7, 8, 1, 6);
      R('#f4f1e8', 2, 0, 3, 3); R('#5a3420', 2, 0, 3, 1); R('#c79a2e', 7, -2, 3, 5); R('#e8c860', 7, -2, 1, 5); R('#f4f1e8', 12, 1, 2, 2);
      break;
    case 'R':
      shade(1, 14, 15);
      R(p.wood, 1, 3, 14, 2); R(p.wood, 1, 10, 14, 2); R(p.wood, 2, 3, 2, 12); R(p.wood, 12, 3, 2, 12);
      [5, 8, 11].forEach((x, i) => { R('#8a6a44', x, -10 + i * 2, 1, 22 - i * 2); R('#dfe6ee', x, -13 + i * 2, 1, 4); R('#ffffff', x, -13 + i * 2, 1, 1); });
      break;
    case 'O':
      shade(0, 14, 16);
      R('#e8b84a', 1, -10, 14, 14); R(p.accent, 3, -8, 10, 11); R('rgba(255,255,255,0.25)', 3, -8, 3, 11); R('#e8b84a', 6, -13, 4, 3); R('#fff3b8', 7, -12, 2, 1);
      R(p.accent, 1, 4, 14, 8); R('rgba(255,255,255,0.2)', 1, 4, 14, 2); R('#e8b84a', 0, 2, 2, 12); R('#e8b84a', 14, 2, 2, 12); R('rgba(0,0,0,0.25)', 1, 11, 14, 3);
      break;
    case 'M':
      shade(-1, 14, 18);
      R('#d5d0c4', -1, 6, 18, 9); R('#f6f3ec', 0, 2, 16, 10); R('#ffffff', 0, 2, 16, 2); R('#d5d0c4', 12, 4, 4, 8);
      R('#e8455a', 3, 6, 1, 1); R('#2fa66a', 4, 7, 1, 1); R('#c79a2e', 7, 6, 2, 2); R('#2fa66a', 11, 7, 1, 1); R('#e8455a', 12, 6, 1, 1); R('#c79a2e', 1, 10, 14, 1);
      break;
    case 'F': paintThing2('F', R, tx, ty, nb, f); break;
  }
}

function paintRoom(scene, key, rows, style) {
  const p = ROOMS[style] || ROOMS.ottoman;
  const w = Math.max(...rows.map(r => r.length)), h = rows.length;
  const make = k => { if (scene.textures.exists(k)) scene.textures.remove(k); return scene.textures.createCanvas(k, w * TILE, h * TILE); };
  const texA = make(key), texB = make(key + '_b'), texTop = make(key + '_top');
  const top = texTop.getContext();
  const raw = (tx, ty) => (rows[ty] && rows[ty][tx]) || ' ';
  // The floor under a tile: its own, or the nearest one to the left.
  const floorAt = (tx, ty) => {
    const ch = raw(tx, ty);
    if (ch === ' ' || IN_WALL.has(ch)) return null;
    if (IN_FLOOR.has(ch)) return ch;
    for (let x = tx - 1; x >= 0; x--) if (IN_FLOOR.has(raw(x, ty))) return raw(x, ty);
    for (let x = tx + 1; x < w; x++) if (IN_FLOOR.has(raw(x, ty))) return raw(x, ty);
    return '.';
  };
  const kind = fl => (fl === '.' ? p.floor : fl === ',' ? 'planks' : fl);
  [texA, texB].forEach((tex, f) => {
    const c = tex.getContext();
    c.fillStyle = '#0d0a12'; c.fillRect(0, 0, w * TILE, h * TILE);
    for (let ty = 0; ty < h; ty++) for (let tx = 0; tx < w; tx++) {
      const fl = floorAt(tx, ty);
      if (!fl) continue;
      const k = fl2 => (fl2 ? kind(fl2) : 'x');
      paintGround(c, kind(fl), tx * TILE, ty * TILE, tx, ty, { u: k(floorAt(tx, ty - 1)), d: k(floorAt(tx, ty + 1)), l: k(floorAt(tx - 1, ty)), r: k(floorAt(tx + 1, ty)) }, f);
      // Depth: the wall above throws a shadow, a window throws light.
      const up = raw(tx, ty - 1);
      if (IN_WALL.has(up)) { c.fillStyle = 'rgba(20,10,40,0.28)'; c.fillRect(tx * TILE, ty * TILE, 16, 3); c.fillStyle = 'rgba(20,10,40,0.13)'; c.fillRect(tx * TILE, ty * TILE + 3, 16, 3); }
      if (IN_WALL.has(raw(tx - 1, ty)) || raw(tx - 1, ty) === ' ') { c.fillStyle = 'rgba(20,10,40,0.16)'; c.fillRect(tx * TILE, ty * TILE, 3, 16); }
      for (let k2 = 1; k2 <= 3; k2++) if (raw(tx, ty - k2) === 'V') {
        c.fillStyle = `rgba(255,240,180,${0.2 - k2 * 0.04})`; c.fillRect(tx * TILE + 2 - k2, ty * TILE, 12 + k2 * 2, 16);
      } else if (!floorAt(tx, ty - k2)) break;
    }
    for (let ty = 0; ty < h; ty++) for (let tx = 0; tx < w; tx++) {
      const ch = raw(tx, ty);
      if (ch === ' ' || IN_FLOOR.has(ch) || !IN_CHARS.has(ch)) continue;
      const px = tx * TILE, py = ty * TILE;
      const R = (col, x, y, rw, rh) => {
        if (y < 0) {
          const upper = Math.min(rh, -y);
          if (f === 0) { top.fillStyle = col; top.fillRect(px + x, py + y, rw, upper); }
          if (rh > upper) { c.fillStyle = col; c.fillRect(px + x, py, rw, rh - upper); }
        } else { c.fillStyle = col; c.fillRect(px + x, py + y, rw, rh); }
      };
      paintRoomThing(ch, R, tx, ty, { uc: raw(tx, ty - 1), dc: raw(tx, ty + 1), lc: raw(tx - 1, ty), rc: raw(tx + 1, ty) }, f, p);
    }
    tex.refresh();
  });
  texTop.refresh();
  return { width: w * TILE, height: h * TILE, cols: w, rows: h };
}

// ---------- the painter ----------

// Paints rows into textures `key` (ground), `key + '_b'` (ground with the water
// one step along, for a slow shimmer) and `key + '_top'` (tall parts, drawn
// over the characters). Returns the map's pixel size.
export function paintMap(scene, key, rows, o = {}) {
  if (o.indoor) return paintRoom(scene, key, rows, o.style);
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
          if ('#ID^AEHRijO'.includes(n)) nb[k] = 'x';
        });
        paintGround(c, gAt(tx, ty), tx * TILE, ty * TILE, tx, ty, nb, f);
      }
    }
    // Depth: walls and roofs throw a shadow south and east, trees a long soft one.
    const TALL = '#ID^AHRijOE', TREES = 'TSPQCB|';
    const dark = (a, x, y, rw, rh) => { c.fillStyle = `rgba(24,12,48,${a})`; c.fillRect(x, y, rw, rh); };
    for (let ty = 0; ty < h; ty++) {
      for (let tx = 0; tx < w; tx++) {
        const ch = raw(tx, ty), px = tx * TILE, py = ty * TILE;
        if (TALL.includes(ch)) {
          const below = raw(tx, ty + 1), right = raw(tx + 1, ty);
          if (!TALL.includes(below) && !THINGS.has(below)) { dark(0.26, px, py + 16, 16, 3); dark(0.13, px, py + 19, 16, 3); }
          if (!TALL.includes(right) && !THINGS.has(right)) { dark(0.2, px + 16, py + 3, 3, 13); dark(0.1, px + 19, py + 6, 2, 10); }
        } else if (TREES.includes(ch)) {
          dark(0.14, px + 5, py + 12, 15, 3); dark(0.1, px + 9, py + 15, 14, 2);
        }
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
        paintThing(ch, R, tx, ty, { uc: raw(tx, ty - 1), dc: raw(tx, ty + 1), lc: raw(tx - 1, ty), rc: raw(tx + 1, ty) }, f);
      }
    }
    tex.refresh();
  });
  texTop.refresh();
  return { width: w * TILE, height: h * TILE, cols: w, rows: h };
}

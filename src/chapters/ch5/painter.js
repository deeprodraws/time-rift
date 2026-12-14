// Chapter 5's own map painter. Same idea as core/tiles.js (an area is rows of
// characters, painted once into 'worldmap', 'worldmap_b' and 'worldmap_top'),
// but with this chapter's ground, walls and plants, lit by a low sun from the
// upper left so every wall, palm and stall throws a long soft shadow.
//
// Ground (walkable unless marked *):
//   .  green garden grass   :  sand        ,  packed earth road   _  baked-brick paving
//   x  cracked dry field    r  barley field  m  pale stone court  j  jungle floor
//   =  wooden dock          ~  deep water *  -  shallow water *
// Things (all block walking):
//   H  mud-brick wall       E  city wall with battlements
//   Q  date palm   C  coconut palm   T  shade tree   B  flowering bush   K  rock   J  reeds
//   L  lamp post (lights up at night)   N  market stall   P  big clay jars   Y  sacks of grain
//   W  wooden fence   O  well   F  fountain   Z  banner   t  tent   M  rocky hill
//   V  moored dhow (on water, three wide: put X either side)   X  nothing drawn, blocks
// Big buildings are not tiles: they are props (see art.js), with X under them.
//
// The area's "style" picks the colours: baghdad, yemen, delhi or java.

import { TILE } from '../../core/tiles.js';

const GROUNDS = new Set(['.', ':', ',', '_', 'x', 'r', 'm', 'j', '=', '~', '-']);
const THINGS = new Set(['H', 'E', 'Q', 'C', 'T', 'B', 'K', 'J', 'L', 'N', 'P', 'Y', 'W', 'O', 'F', 'Z', 't', 'M', 'V']);
const SOLID = new Set([...THINGS, 'X', '~', '-']);
export const CH5_CHARS = new Set([...GROUNDS, ...THINGS, 'X']);
export const WATER = new Set(['~', '-']);
const WALLS = new Set(['H', 'E']);
const TALL = { H: 1, E: 1, M: 1 };          // things that throw a wall shadow
const TREES = { Q: 2.4, C: 2.2, T: 1.8, B: 0.6, K: 0.4, J: 0.5, L: 1.2, N: 1, P: 0.6, Y: 0.5, W: 0.5, O: 0.6, F: 0.6, Z: 1.6, t: 1, V: 1.4 };

export function ch5Tiles(mod) {
  return { chars: CH5_CHARS, blocked: ch => (mod && mod.sailing ? !WATER.has(ch) && ch !== 'V' : SOLID.has(ch)) };
}

export const PALETTES = {
  baghdad: {
    grass: ['#7f9c48', '#88a54e', '#6f8c3e', '#9bb65e'], sand: ['#dcc093', '#d2b585', '#e6cfa4', '#c4a576'],
    road: ['#bf9a70', '#b48e64', '#caa77c', '#a07e58'], brick: ['#c48f62', '#b8845a', '#d09c6d', '#8e6443'],
    dry: ['#c9a774', '#bc9a68', '#d4b482', '#8f7048'], crop: ['#a9a64a', '#b9b455', '#8f8f3c', '#d6c66a'],
    stone: ['#e3d6bc', '#d8caae', '#ece2cc', '#b9aa8e'], jungle: ['#4f8a3e', '#5a9646', '#467c36', '#6aa852'],
    water: ['#3c7c80', '#356f74', '#5d9a95', '#a9d6c8'], shallow: ['#5e9c96', '#6eaaa0', '#a6d4c4'],
    wall: { cap: '#e2c69a', capL: '#f0dbb5', capD: '#bf9f72', face: '#c99c6a', faceL: '#d8ae7c', faceD: '#a97f55', brick: '#9c6a46', base: '#7a5236' },
    banner: '#1c1820', bannerTrim: '#e8c860'
  },
  yemen: {
    grass: ['#6f8c4a', '#789552', '#617c40', '#8aa660'], sand: ['#c9b08a', '#bea47e', '#d4bc96', '#ab916c'],
    road: ['#a98f72', '#9e8568', '#b39a7c', '#8a735a'], brick: ['#b8a084', '#ab9478', '#c4ad90', '#8a7560'],
    dry: ['#b89c74', '#ab9068', '#c4a880', '#87704f'], crop: ['#7e9a4a', '#8aa652', '#6c8640', '#a8be6a'],
    stone: ['#cfc4b0', '#c3b8a4', '#dad0bd', '#a89d8a'], jungle: ['#4f8a3e', '#5a9646', '#467c36', '#6aa852'],
    water: ['#2f6a82', '#295e74', '#4a88a0', '#9ccbe0'], shallow: ['#4f8fa4', '#5f9db0', '#9ccbe0'],
    wall: { cap: '#d8ccb4', capL: '#ece2cc', capD: '#b0a48c', face: '#bcae94', faceL: '#cec2a8', faceD: '#9a8c74', brick: '#8a7c66', base: '#6a5e4c' },
    banner: '#2f7a4a', bannerTrim: '#f4ead0'
  },
  delhi: {
    grass: ['#6f9c46', '#79a84c', '#618a3c', '#8cba5c'], sand: ['#d8b88c', '#cdac80', '#e2c69c', '#b9966c'],
    road: ['#c09068', '#b4845e', '#cc9c74', '#9a7050'], brick: ['#b9654a', '#ad5c42', '#c47256', '#87422e'],
    dry: ['#c49a6c', '#b88e62', '#cea67a', '#8c6a46'], crop: ['#9cae4a', '#acbc56', '#88983e', '#c8cc66'],
    stone: ['#e6d8c0', '#dacab0', '#efe4d0', '#bca98c'], jungle: ['#4f8a3e', '#5a9646', '#467c36', '#6aa852'],
    water: ['#3f7f86', '#37737a', '#5e9c9a', '#a8d8cc'], shallow: ['#5f9c98', '#70aaa4', '#a8d8cc'],
    wall: { cap: '#cf7a5c', capL: '#e09474', capD: '#a85a40', face: '#b9654a', faceL: '#c97a5e', faceD: '#94493a', brick: '#7e3a2a', base: '#5e2c22' },
    banner: '#2f7a4a', bannerTrim: '#f4ead0'
  },
  java: {
    grass: ['#5f9a44', '#69a64c', '#538a3a', '#80bc5c'], sand: ['#eadcb4', '#e0d0a6', '#f2e6c4', '#c9b88e'],
    road: ['#b08a62', '#a47e58', '#bc966c', '#8a6a4a'], brick: ['#b27050', '#a66648', '#be7c5c', '#7e4a34'],
    dry: ['#c4a774', '#b89a68', '#d0b482', '#8c7048'], crop: ['#8cb84a', '#9cc656', '#76a03e', '#bcd66a'],
    stone: ['#d8d0bc', '#ccc4b0', '#e4dccb', '#aca48e'], jungle: ['#3f7a34', '#47863a', '#356a2c', '#5a9a48'],
    water: ['#1f7f98', '#1a7088', '#3fa0b4', '#bfeaf0'], shallow: ['#3fa4b0', '#56b6bc', '#bfeaf0'],
    wall: { cap: '#c9b08a', capL: '#dcc6a2', capD: '#a68c66', face: '#b49a74', faceL: '#c4ac86', faceD: '#94795a', brick: '#7a624a', base: '#5a4636' },
    banner: '#e8c860', bannerTrim: '#b8242c'
  }
};

function rnd(x, y, i) {
  const n = Math.sin(x * 127.1 + y * 311.7 + i * 74.7) * 43758.5453;
  return n - Math.floor(n);
}

function groundAt(rows, tx, ty) {
  const row = rows[ty];
  if (!row) return ':';
  const ch = row[tx];
  if (GROUNDS.has(ch)) return ch;
  if (ch === 'V') return '~';
  for (let x = tx - 1; x >= 0; x--) if (GROUNDS.has(row[x]) && row[x] !== '=') return row[x];
  for (let x = tx + 1; x < row.length; x++) if (GROUNDS.has(row[x]) && row[x] !== '=') return row[x];
  return ':';
}

// ---------- ground ----------

function paintGround(c, p, g, px, py, tx, ty, nb, f) {
  const R = (col, x, y, w, h) => { c.fillStyle = col; c.fillRect(px + x, py + y, w, h); };
  const speck = (cols, n, seed, w = 1, h = 1) => {
    for (let i = 0; i < n; i++) R(cols[i % cols.length], Math.floor(rnd(tx, ty, seed + i) * (17 - w)), Math.floor(rnd(tx, ty, seed + i + 31) * (17 - h)), w, h);
  };
  // Large soft patches so the ground never looks like a repeated tile.
  const patch = (cols, seed) => {
    const v = rnd(Math.floor(tx / 3), Math.floor(ty / 3), seed);
    R(cols[v < 0.33 ? 0 : v < 0.66 ? 1 : 2], 0, 0, 16, 16);
    // blend with the patch next door along a ragged edge
    const v2 = rnd(Math.floor((tx + 1) / 3), Math.floor(ty / 3), seed);
    if (Math.floor((tx + 1) / 3) !== Math.floor(tx / 3) && v2 !== v) for (let y = 0; y < 16; y += 2) R(cols[v2 < 0.33 ? 0 : v2 < 0.66 ? 1 : 2], 13 + Math.floor(rnd(tx, ty * 16 + y, seed) * 3), y, 3, 2);
  };
  // Grass fraying into whatever is next to it.
  const fringe = col => {
    for (let i = 0; i < 16; i += 1) {
      if (nb.u === '.') R(col, i, 0, 1, rnd(tx * 16 + i, ty, 1) < 0.5 ? 2 : 1);
      if (nb.d === '.') R(col, i, 15 - (rnd(tx * 16 + i, ty, 2) < 0.4 ? 1 : 0), 1, 2);
      if (nb.l === '.') R(col, 0, i, rnd(tx, ty * 16 + i, 3) < 0.5 ? 2 : 1, 1);
      if (nb.r === '.') { const d = rnd(tx, ty * 16 + i, 4) < 0.5 ? 2 : 1; R(col, 16 - d, i, d, 1); }
    }
  };
  const wet = nb.u === '~' || nb.d === '~' || nb.l === '~' || nb.r === '~' || nb.u === '-' || nb.d === '-' || nb.l === '-' || nb.r === '-';

  switch (g) {
    case '.': {
      patch(p.grass, 3);
      speck([p.grass[2], p.grass[2], p.grass[3]], 9, 5);
      // little tufts: a dark blade with a lit tip
      for (let i = 0; i < 4; i++) {
        const x = 1 + Math.floor(rnd(tx, ty, 50 + i) * 13), y = 2 + Math.floor(rnd(tx, ty, 60 + i) * 12);
        R(p.grass[2], x, y, 1, 2); R(p.grass[3], x + 1, y - 1, 1, 2); R(p.grass[2], x + 2, y, 1, 2);
      }
      if (rnd(tx, ty, 70) < 0.12) { const x = 3 + Math.floor(rnd(tx, ty, 71) * 10), y = 3 + Math.floor(rnd(tx, ty, 72) * 10); R('#f4d03f', x, y, 1, 1); R('#ffffff', x + 3, y + 2, 1, 1); }
      break;
    }
    case ':': {
      patch(p.sand, 7);
      // wind ripples
      for (let i = 0; i < 3; i++) {
        const y = 2 + i * 5 + Math.floor(rnd(tx, ty, 80 + i) * 3), x = Math.floor(rnd(tx, ty, 90 + i) * 8);
        R(p.sand[3], x, y, 5 + Math.floor(rnd(tx, ty, 95 + i) * 4), 1); R(p.sand[2], x + 1, y - 1, 4, 1);
      }
      speck([p.sand[3], p.sand[2]], 5, 11);
      if (rnd(tx, ty, 99) < 0.1) { const x = 2 + Math.floor(rnd(tx, ty, 98) * 11), y = 2 + Math.floor(rnd(tx, ty, 97) * 11); R(p.sand[3], x, y + 1, 3, 1); R('#efe4cc', x, y, 2, 1); }
      fringe(p.grass[0]);
      break;
    }
    case ',': {
      patch(p.road, 13);
      // cart ruts and footprints
      speck([p.road[3], p.road[2], p.road[3]], 8, 17, 2, 1);
      if (rnd(tx, ty, 21) < 0.35) { const x = 2 + Math.floor(rnd(tx, ty, 22) * 11), y = 2 + Math.floor(rnd(tx, ty, 23) * 11); R(p.road[3], x, y + 1, 3, 1); R(p.stone[2], x, y, 2, 1); }
      fringe(p.grass[0]);
      break;
    }
    case '_': {   // baked brick in a herringbone
      R(p.brick[3], 0, 0, 16, 16);
      for (let by = 0; by < 16; by += 4) for (let bx = -4; bx < 16; bx += 8) {
        const off = (by / 4) % 2 ? 4 : 0, x = bx + off;
        const v = rnd(tx * 4 + bx, ty * 4 + by, 31);
        const col = v < 0.3 ? p.brick[1] : v < 0.85 ? p.brick[0] : p.brick[2];
        R(col, Math.max(0, x), by, Math.min(7, 16 - Math.max(0, x)) - (x < 0 ? -x : 0), 3);
        if (x >= 0 && x < 16) R(p.brick[2], x, by, Math.min(6, 16 - x), 1);
      }
      speck([p.brick[3]], 3, 33);
      fringe(p.grass[0]);
      break;
    }
    case 'x': {   // a field nobody waters any more
      patch(p.dry, 41);
      for (let i = 0; i < 3; i++) {   // cracks: short zigzags
        let x = Math.floor(rnd(tx, ty, 42 + i) * 14), y = Math.floor(rnd(tx, ty, 45 + i) * 14);
        for (let k = 0; k < 5; k++) { R(p.dry[3], x, y, 1, 1); x += rnd(tx + k, ty, 48 + i) < 0.5 ? 1 : 0; y += 1; if (x > 15 || y > 15) break; }
      }
      speck([p.dry[2]], 4, 51);
      if (rnd(tx, ty, 55) < 0.25) { const x = 2 + Math.floor(rnd(tx, ty, 56) * 11), y = 4 + Math.floor(rnd(tx, ty, 57) * 9); R('#8a7a4a', x, y, 1, 2); R('#a49456', x + 1, y - 1, 1, 2); }   // a dead stalk
      break;
    }
    case 'r': {   // barley in rows, swaying between frames
      R(p.crop[2], 0, 0, 16, 16);
      for (let y = 1; y < 16; y += 4) {
        R(p.crop[0], 0, y, 16, 2);
        for (let x = (y % 8 === 1 ? 0 : 2) + (f ? 1 : 0); x < 16; x += 4) { R(p.crop[1], x, y - 1, 1, 2); R(p.crop[3], x, y - 2, 1, 1); }
      }
      R('rgba(60,40,20,0.25)', 0, 15, 16, 1);
      break;
    }
    case 'm': {
      R(p.stone[3], 0, 0, 16, 16);
      for (let y = 0; y < 16; y += 8) for (let x = 0; x < 16; x += 8) {
        const v = rnd(tx * 2 + x, ty * 2 + y, 61);
        R(v < 0.5 ? p.stone[0] : v < 0.8 ? p.stone[1] : p.stone[2], x, y, 7, 7);
        R(p.stone[2], x, y, 7, 1);
      }
      speck([p.stone[3]], 2, 63);
      fringe(p.grass[0]);
      break;
    }
    case 'j': {
      patch(p.jungle, 71);
      for (let i = 0; i < 5; i++) {   // fern fronds
        const x = 1 + Math.floor(rnd(tx, ty, 72 + i) * 12), y = 2 + Math.floor(rnd(tx, ty, 77 + i) * 12);
        R(p.jungle[2], x, y, 3, 1); R(p.jungle[3], x + 1, y - 1, 1, 1); R(p.jungle[2], x + 1, y + 1, 1, 1);
      }
      if (rnd(tx, ty, 79) < 0.15) R('#e8455a', 4 + Math.floor(rnd(tx, ty, 80) * 8), 4 + Math.floor(rnd(tx, ty, 81) * 8), 2, 1);
      break;
    }
    case '=': {   // dock planks over water
      paintWater(R, p, tx, ty, nb, f, false);
      R('#5a3c26', 0, 1, 16, 15);
      for (let y = 1; y < 16; y += 3) { R(rnd(tx, ty * 9 + y, 3) < 0.5 ? '#9a6a40' : '#8a5e38', 0, y, 16, 2); R('#b07c4c', 0, y, 16, 1); }
      R('#3a2618', (tx * 7) % 12 + 2, 1, 1, 15);
      if (nb.d !== '=') { R('#3a2618', 1, 14, 2, 2); R('#3a2618', 13, 14, 2, 2); R('rgba(10,30,40,0.35)', 0, 16 - 1, 16, 1); }
      break;
    }
    case '~': paintWater(R, p, tx, ty, nb, f, false); break;
    case '-': paintWater(R, p, tx, ty, nb, f, true); break;
  }
  if (wet && !WATER.has(g) && g !== '=') {
    // damp, darker earth along the water's edge
    if (WATER.has(nb.u)) R('rgba(40,50,30,0.22)', 0, 0, 16, 3);
    if (WATER.has(nb.d)) R('rgba(40,50,30,0.22)', 0, 13, 16, 3);
    if (WATER.has(nb.l)) R('rgba(40,50,30,0.22)', 0, 0, 3, 16);
    if (WATER.has(nb.r)) R('rgba(40,50,30,0.22)', 13, 0, 3, 16);
  }
}

function paintWater(R, p, tx, ty, nb, f, shallow) {
  const cols = shallow ? p.shallow : p.water;
  R(cols[0], 0, 0, 16, 16);
  // slow light bands, deeper in the middle of wide water
  if (!shallow && rnd(Math.floor(tx / 2), Math.floor(ty / 2), 7) < 0.5) R(cols[1], 0, 0, 16, 16);
  for (let i = 0; i < 3; i++) {
    const x = (Math.floor(rnd(tx, ty, 20 + i) * 12) + f * 3) % 13, y = 2 + i * 5 + Math.floor(rnd(tx, ty, 30 + i) * 2);
    R(shallow ? cols[1] : cols[2], x, y, 4, 1); R(shallow ? cols[2] : cols[3], x + 1 + f, y, 1, 1);
  }
  // foam where it meets land, sand showing through the shallows
  const land = d => d && !WATER.has(d) && d !== '=' && d !== 'V';
  const foam = shallow ? cols[2] : '#d8ece4';
  if (land(nb.u)) { R(foam, 0, 0, 16, 1); for (let x = f; x < 16; x += 3) R(foam, x, 1, 2, 1); }
  if (land(nb.d)) { R('rgba(0,0,0,0.12)', 0, 13, 16, 3); for (let x = 1 - f; x < 16; x += 3) R(foam, x, 14, 2, 1); }
  if (land(nb.l)) { R(foam, 0, 0, 1, 16); for (let y = f; y < 16; y += 3) R(foam, 1, y, 1, 2); }
  if (land(nb.r)) { R(foam, 15, 0, 1, 16); for (let y = 1 - f; y < 16; y += 3) R(foam, 14, y, 1, 2); }
}

// ---------- things ----------

function paintThing(ch, R, p, tx, ty, nb, f) {
  const W = p.wall;
  switch (ch) {
    case 'H': case 'E': {
      const isW = c => WALLS.has(c);
      const front = !isW(nb.dc), back = !isW(nb.uc);
      const tall = ch === 'E' ? 20 : 12;           // height of the face
      const capTop = back ? -tall + 2 : 0;
      // the walk-on top of the wall
      R(W.cap, 0, capTop, 16, (front ? 16 - tall : 16) - capTop);
      for (let y = capTop + 2; y < (front ? 16 - tall : 16); y += 4) R(W.capD, (tx * 5 + y) % 9 + 3, y, 3, 1);
      if (back) R(W.capL, 0, capTop, 16, 1);
      if (!isW(nb.lc)) R(W.capL, 0, capTop, 1, (front ? 16 - tall : 16) - capTop);
      if (!isW(nb.rc)) R(W.capD, 15, capTop, 1, (front ? 16 - tall : 16) - capTop);
      if (ch === 'E' && back) {   // battlements on the outer edge
        for (let x = 0; x < 16; x += 4) { R(W.capD, x, capTop - 4, 3, 4); R(W.capL, x, capTop - 4, 3, 1); R(W.capD, x + 2, capTop - 3, 1, 3); }
      }
      if (front) {
        const fy = 16 - tall;
        R(W.face, 0, fy, 16, tall);
        R(W.faceL, 0, fy, 16, 2);                 // light catches the top of the face
        R(W.capL, 0, fy - 1, 16, 1);
        // brick courses showing through worn plaster
        for (let y = fy + 3; y < 15; y += 3) {
          const show = rnd(tx, ty * 7 + y, 5) < 0.55;
          if (show) for (let x = (y % 6 ? 0 : 3); x < 16; x += 6) { R(W.brick, x, y, 5, 1); R(W.faceD, x + 5, y - 2, 1, 2); }
        }
        speck2(R, tx, ty, [W.faceD, W.faceL], 6, fy, tall);
        if (rnd(tx, ty, 9) < 0.35) R('rgba(60,30,20,0.18)', 3 + Math.floor(rnd(tx, ty, 10) * 9), fy + 3, 2, tall - 4);   // a damp streak
        if (ch === 'H' && rnd(tx, ty, 11) < 0.3) { R('#5a3c26', 6, fy + 2, 4, 1); R('#3a2618', 6, fy + 3, 4, 1); }    // a beam end
        if (ch === 'E' && tx % 3 === 1) { R('#2a1c18', 7, fy + 5, 2, 6); R(W.faceL, 6, fy + 4, 4, 1); }             // arrow slit
        R(W.base, 0, 14, 16, 2); R('rgba(0,0,0,0.25)', 0, 15, 16, 1);
        if (!isW(nb.rc)) R('rgba(30,10,30,0.18)', 13, fy, 3, tall);     // the far end turns into shade
      }
      return;
    }
    case 'Q': {   // date palm
      const sway = f ? 1 : 0;
      for (let i = 0; i < 12; i++) {
        const bend = Math.round(Math.sin(i / 4) * 1.5);
        R(i % 2 ? '#8a6a44' : '#7a5a38', 6 + bend, 14 - i * 3, 4, 3); R('#a8845a', 6 + bend, 14 - i * 3, 1, 3); R('#4e3826', 9 + bend, 14 - i * 3, 1, 3);
      }
      const cx = 8, cy = -22;
      [[-1, -1.2], [1, -1.2], [-1, -0.3], [1, -0.3], [-1, 0.6], [1, 0.6], [0.4, -1.8], [-0.4, -1.8]].forEach(([sx, k], n) => {
        for (let i = 1; i < 12; i++) {
          const x = Math.round(cx + sx * i), y = Math.round(cy + k * i * 0.8 + i * i * 0.08) + (i > 6 ? sway * (n % 2 ? 1 : -1) : 0);
          const lit = sx < 0 || k < -1;
          R(lit ? '#4f9a46' : '#2f6e36', x, y, 2, 2); if (lit) R('#7cc06a', x, y, 1, 1);
          if (i > 3 && i % 2) R(lit ? '#3f8a3c' : '#245a2c', x, y + 2, 1, 1);
        }
      });
      R('#2f6e36', 6, cy - 2, 5, 4); R('#c9792a', 5, cy + 3, 3, 3); R('#e8963a', 5, cy + 3, 1, 1); R('#b0601e', 9, cy + 3, 3, 3);
      return;
    }
    case 'C': {   // coconut palm, leaning
      for (let i = 0; i < 12; i++) { const x = 5 + Math.round(i * i * 0.05); R('#9a7c58', x, 14 - i * 3, 3, 3); R('#b8966c', x, 14 - i * 3, 1, 3); R('#6a5038', x + 2, 14 - i * 3, 1, 1); }
      const cx = 12, cy = -22;
      [[-1, 0.2], [1, 0.2], [-1, 1], [1, 1], [0.3, -0.6], [-0.6, -0.5], [1, -0.4]].forEach(([sx, k], n) => {
        for (let i = 1; i < 11; i++) {
          const x = Math.round(cx + sx * i), y = Math.round(cy + k * i * 0.6 + i * i * 0.1) + (i > 6 && f ? (n % 2 ? 1 : -1) : 0);
          const lit = sx <= 0;
          R(lit ? '#5aa84a' : '#2f7a36', x, y, 2, 1); R(lit ? '#3f8a3c' : '#22602a', x, y + 1, 2, 1);
        }
      });
      R('#6a5a2a', 10, cy + 1, 3, 3); R('#8a7a3a', 13, cy + 2, 3, 3); R('#a89a4a', 10, cy + 1, 1, 1);
      return;
    }
    case 'T': {   // a broad shade tree
      R('#5e4429', 7, 4, 3, 12); R('#7a5a38', 7, 4, 1, 12); R('#3e2c1c', 9, 6, 1, 10); R('#5e4429', 5, 14, 7, 2);
      const blob = (x, y, r, dark, mid, lite) => {
        for (let yy = -r; yy <= r; yy++) for (let xx = -r; xx <= r; xx++) {
          if (xx * xx + yy * yy > r * r) continue;
          const lit = xx + yy < -r * 0.4, sh = xx + yy > r * 0.5;
          R(sh ? dark : lit ? lite : mid, x + xx, y + yy, 1, 1);
        }
      };
      blob(8, -6, 9, '#2f5a2c', '#447a36', '#5f9a48');
      blob(3, -2, 5, '#2f5a2c', '#447a36', '#5f9a48');
      blob(13, -1, 5, '#2f5a2c', '#3f7032', '#558c42');
      blob(8, -13, 5, '#3a6a30', '#4f8a3e', '#6aaa50');
      for (let i = 0; i < 10; i++) R(rnd(tx, ty, i) < 0.5 ? '#76b85a' : '#2a4c26', Math.floor(rnd(tx, ty, 20 + i) * 18) - 1, -16 + Math.floor(rnd(tx, ty, 30 + i) * 18), 1, 1);
      return;
    }
    case 'B': {   // oleander bush
      for (let y = -2; y < 14; y++) for (let x = 1; x < 15; x++) {
        const dx = (x - 8) / 7, dy = (y - 7) / 8;
        if (dx * dx + dy * dy > 1) continue;
        R(dx + dy < -0.5 ? '#5a9a48' : dx + dy > 0.6 ? '#2a5a2a' : '#3f7a38', x, y, 1, 1);
      }
      for (let i = 0; i < 6; i++) { const x = 3 + Math.floor(rnd(tx, ty, i) * 10), y = Math.floor(rnd(tx, ty, 9 + i) * 10); R('#f08fb0', x, y, 2, 1); R('#ffd0dc', x, y, 1, 1); }
      return;
    }
    case 'K': {
      R('#8a7c66', 2, 5, 12, 10); R('#a89a82', 3, 4, 9, 4); R('#c4b8a0', 4, 4, 4, 1); R('#6a5e4c', 11, 7, 3, 8); R('#5a4e3e', 2, 14, 12, 1);
      return;
    }
    case 'J': {   // reeds
      for (let i = 0; i < 7; i++) {
        const x = 1 + i * 2, h = 10 + Math.floor(rnd(tx, ty, i) * 8), lean = f && i % 2 ? 1 : 0;
        R(i % 2 ? '#6f8c3e' : '#5a7a34', x + lean, 15 - h, 1, h); R('#8a6a3a', x + lean, 14 - h, 1, 3);
      }
      return;
    }
    case 'L': {   // lamp post with an oil lamp
      R('#2a1c18', 7, -12, 2, 27); R('#4a3428', 7, -12, 1, 27); R('#2a1c18', 5, 13, 6, 3);
      R('#2a1c18', 4, -15, 8, 2); R('#3a2a22', 5, -21, 6, 7); R('#ffe9a8', 6, -20, 4, 5); R(f ? '#ffd060' : '#ffbf40', 7, -19, 2, 3); R('#2a1c18', 7, -23, 2, 2);
      return;
    }
    case 'N': {   // market stall: striped awning, goods on a counter
      const goods = (tx * 3 + ty) % 5;
      const stripe = [['#b8242c', '#f4ead0'], ['#2a6f9a', '#f4ead0'], ['#2f7a4a', '#e8c860'], ['#7a2f6a', '#f4ead0'], ['#c8762c', '#f4ead0']][goods];
      R('#4a3226', 1, -10, 2, 25); R('#4a3226', 13, -10, 2, 25);
      for (let x = -1; x < 17; x++) R(Math.floor((x + 1) / 3) % 2 ? stripe[0] : stripe[1], x, -14, 1, 6);
      R('rgba(0,0,0,0.25)', -1, -9, 18, 1); for (let x = -1; x < 17; x += 3) R(stripe[0], x, -8, 2, 1);
      R('rgba(20,10,30,0.25)', 1, -8, 14, 6);    // the shade under the awning
      R('#8a5a36', 0, 4, 16, 10); R('#a87046', 0, 4, 16, 2); R('#5e3c24', 0, 12, 16, 2);
      if (goods === 0) { R('#e8963a', 2, 1, 3, 3); R('#f4b04a', 2, 1, 1, 1); R('#e8c840', 6, 1, 3, 3); R('#e8963a', 10, 1, 3, 3); R('#f4d060', 11, 0, 2, 1); }      // citrus
      if (goods === 1) { R('#2a6f9a', 2, -1, 4, 5); R('#8fd0ee', 3, 0, 1, 2); R('#f4ead0', 7, 0, 3, 4); R('#2a6f9a', 7, 2, 3, 1); R('#3fa0b4', 11, 1, 3, 3); }   // ceramics
      if (goods === 2) { for (let i = 0; i < 4; i++) { R('#c4a24a', 2 + i * 3, -2, 1, 6); R('#8aae4a', 2 + i * 3, -4, 2, 2); } }   // sugar cane
      if (goods === 3) { R('#b8242c', 1, 0, 6, 4); R('#e8c860', 1, 1, 6, 1); R('#2a4f7a', 8, 0, 7, 4); R('#e8c860', 8, 2, 7, 1); }   // rugs folded
      if (goods === 4) { R('#c08a3a', 2, 0, 4, 4); R('#e8b84a', 2, 0, 1, 2); R('#a07028', 8, -1, 3, 5); R('#e8b84a', 8, -1, 1, 3); R('#c08a3a', 12, 1, 3, 3); }   // bronzes
      return;
    }
    case 'P': {   // clay jars
      [[1, 3, 7, 11, '#b9744a'], [7, 0, 8, 14, '#c98a5a'], [11, 6, 5, 9, '#a8643c']].forEach(([x, y, w, h, col]) => {
        R(col, x + 1, y, w - 2, 2); R('#3a2a22', x + 2, y, w - 4, 1); R(col, x, y + 2, w, h - 3); R(col, x + 1, y + h - 1, w - 2, 1);
        R('rgba(255,240,210,0.35)', x + 1, y + 3, 1, h - 6); R('rgba(40,10,30,0.3)', x + w - 2, y + 3, 2, h - 4); R('rgba(255,255,255,0.15)', x, y + 5, w, 1);
      });
      return;
    }
    case 'Y': {   // sacks of grain and barley
      [[0, 6, '#d8c49a'], [7, 6, '#cbb488'], [3, 1, '#e0cfa8']].forEach(([x, y, col]) => {
        R(col, x + 1, y, 7, 9); R(col, x, y + 2, 9, 6); R('rgba(255,255,255,0.3)', x + 1, y + 1, 3, 2); R('rgba(60,30,40,0.25)', x + 6, y + 2, 3, 7); R('#8a7050', x + 3, y, 3, 1);
      });
      return;
    }
    case 'W': {
      R('#6a4a30', 0, 4, 16, 2); R('#6a4a30', 0, 10, 16, 2); R('#8a6440', 0, 4, 16, 1);
      for (let x = 1; x < 16; x += 5) { R('#5a3c26', x, 1, 2, 14); R('#8a6440', x, 1, 1, 14); }
      return;
    }
    case 'O': {   // a well
      R('#8a7c66', 1, 6, 14, 9); R('#a89a82', 1, 6, 14, 2); R('#5a4e3e', 1, 13, 14, 2); R('#1a2a34', 4, 7, 8, 3); R('#3c6a80', 5, 8, 4, 1);
      R('#5a3c26', 2, -8, 2, 15); R('#5a3c26', 12, -8, 2, 15); R('#7a5a38', 1, -9, 14, 2); R('#c4a46a', 7, -7, 1, 9); R('#7a5a38', 6, 1, 3, 3);
      return;
    }
    case 'F': {   // fountain
      R('#b9aa8e', 0, 4, 16, 11); R('#ece2cc', 0, 4, 16, 2); R('#8a7c66', 0, 13, 16, 2); R('#3fa0b4', 2, 6, 12, 5); R('#8fd0ee', 3 + f, 7, 3, 1);
      R('#d8caae', 6, -4, 4, 10); R('#ece2cc', 6, -4, 1, 10); R('#8fd0ee', 7, -8 + f, 2, 4); R('#e8f8ff', 7, -8 + f, 1, 1);
      return;
    }
    case 'Z': {   // banner pole
      R('#3a2a22', 7, -20, 2, 35); R('#5a4030', 7, -20, 1, 35); R('#e8c860', 6, -22, 4, 2);
      for (let y = 0; y < 14; y++) R(p.banner, 9, -19 + y, 7 - (y > 10 ? (y - 10) * 2 : 0) + (f && y > 3 && y < 9 ? 1 : 0), 1);
      R(p.bannerTrim, 9, -19, 7, 1); R(p.bannerTrim, 11, -14, 3, 2);
      return;
    }
    case 't': {   // round felt tent
      for (let y = -6; y < 15; y++) {
        const half = y < 2 ? Math.floor((y + 7) * 0.9) : 8;
        R(y < 2 ? '#d8ccb4' : '#c9bca2', 8 - half, y, half * 2, 1);
      }
      R('#f0e6d0', 3, -2, 3, 4); R('#a8987c', 11, 2, 5, 12); R('#7a5a38', 4, 2, 12, 1); R('#3a2a22', 6, 7, 4, 7); R('#b8242c', 6, 6, 4, 1); R('#5a4030', 7, -8, 2, 3);
      return;
    }
    case 'M': {   // rocky hill
      R('#8a7c66', -1, -6, 18, 21); R('#a89a82', 0, -8, 12, 6); R('#c4b8a0', 1, -8, 5, 2); R('#6a5e4c', 11, -4, 6, 18); R('#5a4e3e', -1, 13, 18, 2);
      R('#9a8c74', 2, 2, 6, 3); R('#6f8c4a', 3, -9, 3, 1); R('#6f8c4a', 12, -2, 2, 1);
      return;
    }
    case 'V': {   // moored dhow: hull, lateen sail
      R('rgba(10,30,40,0.3)', -14, 10, 44, 4);
      R('#6a4428', -14, 4, 44, 7); R('#8a5a34', -14, 4, 44, 2); R('#4a2e1c', -12, 10, 40, 2); R('#c8a070', -10, 6, 36, 1);
      R('#6a4428', -16, 2, 4, 4); R('#6a4428', 28, 1, 4, 5);
      R('#4a3226', 7, -22, 2, 28);
      for (let y = 0; y < 22; y++) { const w = Math.round(y * 1.1); R(y % 6 === 0 ? '#e0d4bc' : '#f0e6d0', 9, -24 + y, Math.min(w, 18), 1); R('#c9bca2', 9 + Math.min(w, 18) - 2, -24 + y, 2, 1); }
      R('#4a3226', 2, -25, 22, 1);
      return;
    }
  }
}

function speck2(R, tx, ty, cols, n, y0, h) {
  for (let i = 0; i < n; i++) R(cols[i % cols.length], Math.floor(rnd(tx, ty, 300 + i) * 15), y0 + 2 + Math.floor(rnd(tx, ty, 330 + i) * (h - 4)), 1, 1);
}

// ---------- the painter ----------

export function paintCh5Map(scene, key, rows, o = {}) {
  const p = PALETTES[o.style] || PALETTES.baghdad;
  const w = Math.max(...rows.map(r => r.length)), h = rows.length;
  const make = k => {
    if (scene.textures.exists(k)) scene.textures.remove(k);
    return scene.textures.createCanvas(k, w * TILE, h * TILE);
  };
  const texA = make(key), texB = make(key + '_b'), texTop = make(key + '_top');
  const top = texTop.getContext();
  const raw = (tx, ty) => (rows[ty] && rows[ty][tx]) || ':';
  const gAt = (tx, ty) => groundAt(rows, Math.max(0, Math.min(w - 1, tx)), Math.max(0, Math.min(h - 1, ty)));

  [texA, texB].forEach((tex, f) => {
    const c = tex.getContext();
    for (let ty = 0; ty < h; ty++) for (let tx = 0; tx < w; tx++) {
      const nb = { u: gAt(tx, ty - 1), d: gAt(tx, ty + 1), l: gAt(tx - 1, ty), r: gAt(tx + 1, ty) };
      [['u', 0, -1], ['d', 0, 1], ['l', -1, 0], ['r', 1, 0]].forEach(([k, dx, dy]) => { if (WALLS.has(raw(tx + dx, ty + dy))) nb[k] = 'x'; });
      paintGround(c, p, gAt(tx, ty), tx * TILE, ty * TILE, tx, ty, nb, f);
    }
    // Long shadows: the sun is low in the upper left, so everything throws
    // its shade down and to the right, fading out.
    const dark = (a, x, y, rw, rh) => { c.fillStyle = `rgba(36,16,52,${a})`; c.fillRect(x, y, rw, rh); };
    for (let ty = 0; ty < h; ty++) for (let tx = 0; tx < w; tx++) {
      const ch = raw(tx, ty), px = tx * TILE, py = ty * TILE;
      if (TALL[ch]) {
        const below = raw(tx, ty + 1), right = raw(tx + 1, ty);
        const tall = ch === 'E' ? 1.5 : 1;
        if (!TALL[below]) { dark(0.28, px + 2, py + 16, 16, 4 * tall); dark(0.16, px + 4, py + 16 + 4 * tall, 16, 3 * tall); dark(0.07, px + 6, py + 16 + 7 * tall, 16, 3); }
        if (!TALL[right]) { dark(0.2, px + 16, py + 2, 4 * tall, 14); dark(0.1, px + 16 + 4 * tall, py + 5, 3, 12); }
      } else if (TREES[ch]) {
        const L = TREES[ch];
        for (let i = 0; i < 4; i++) {
          const rw = Math.round((10 + L * 6) * (1 - i * 0.15)), rh = Math.max(2, Math.round(L * 2.4 - i * 0.4));
          c.fillStyle = `rgba(36,16,52,${0.18 - i * 0.03})`;
          c.beginPath(); c.ellipse(px + 9 + L * 5 + i * 2, py + 14 + i * 1.2, rw / 2, rh, 0.25, 0, Math.PI * 2); c.fill();
        }
      }
      // contact shadow right at the foot of anything standing
      if (THINGS.has(ch) && ch !== 'V') dark(0.18, px + 1, py + 13, 15, 3);
    }
    for (let ty = 0; ty < h; ty++) for (let tx = 0; tx < w; tx++) {
      const ch = raw(tx, ty);
      if (!THINGS.has(ch)) continue;
      const px = tx * TILE, py = ty * TILE;
      const R = (col, x, y, rw, rh) => {
        if (y < 0) {
          const upper = Math.min(rh, -y);
          if (f === 0) { top.fillStyle = col; top.fillRect(px + x, py + y, rw, upper); }
          if (rh > upper) { c.fillStyle = col; c.fillRect(px + x, py, rw, rh - upper); }
        } else { c.fillStyle = col; c.fillRect(px + x, py + y, rw, rh); }
      };
      paintThing(ch, R, p, tx, ty, { uc: raw(tx, ty - 1), dc: raw(tx, ty + 1), lc: raw(tx - 1, ty), rc: raw(tx + 1, ty) }, f);
    }
    tex.refresh();
  });
  texTop.refresh();
  return { width: w * TILE, height: h * TILE, cols: w, rows: h };
}

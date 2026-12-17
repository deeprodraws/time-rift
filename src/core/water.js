// One shared way to paint a 16x16 tile of water, so every chapter's rivers, seas
// and harbours have the same depth: shallows that glow near the shore, darker
// deep water, long swells with a lit crest and a shaded trough, glints of sun,
// foam where the water meets land, and a cast shadow under tall banks.
//
// It only fills rectangles and uses opaque colours, so it is cheap to bake
// (done once per map, never per frame). `f` is 0 or 1: the two animation
// frames, which differ only in where crests, glints and foam sit.
//
//   paintWater(R, tx, ty, f, { land: {u, d, l, r}, depth, pal })
//     R(col, x, y, w, h)  fills a rectangle in tile pixels (0 to 15)
//     land.*  true where the neighbour on that side is shore, not water
//     depth   0 at the shore to 1 far out (default 1)
//     pal     optional palette, see BLUE

export const BLUE = {
  shallow: '#4fa8c8', mid: '#2f78ac', deep: '#1f5a8c', abyss: '#17477a',
  crest: '#9fdcf0', crestHi: '#e8f8ff', trough: '#173f68', glint: '#ffffff',
  foam: '#eaf8fc', foamD: '#a8d8e6', bank: '#14385c',
};

function h(x, y, s) {
  let n = (x * 374761393 + y * 668265263 + s * 2147483647) | 0;
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}
// smooth value noise in world pixels, so tone drifts across tile borders
function soft(x, y, size, s) {
  const gx = Math.floor(x / size), gy = Math.floor(y / size), fx = x / size - gx, fy = y / size - gy;
  const a = h(gx, gy, s), b = h(gx + 1, gy, s), c = h(gx, gy + 1, s), d = h(gx + 1, gy + 1, s);
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
}

export function paintWater(R, tx, ty, f, o = {}) {
  const P = o.pal || BLUE, land = o.land || {}, depth = o.depth == null ? 1 : o.depth;
  const X = tx * 16, Y = ty * 16;
  // 1. tone: shallow near shore, deep far out, mottled by slow noise (2x2 blocks)
  const tones = [P.shallow, P.mid, P.deep, P.abyss];
  for (let j = 0; j < 16; j += 2) for (let i = 0; i < 16; i += 2) {
    const n = soft(X + i, Y + j, 22, 3) * 0.6 + soft(X + i, Y + j, 7, 4) * 0.4;
    const dither = ((i + j) & 2) ? 0.04 : -0.04;
    const v = depth * 2.1 + (n - 0.5) * 1.5 + dither;
    R(tones[Math.max(0, Math.min(3, Math.floor(v + 0.5)))], i, j, 2, 2);
  }
  // 2. swells: a shaded trough under a lit crest, three rows a tile, drifting with f
  for (let k = 0; k < 3; k++) {
    if (h(tx, ty, 5 + k) < 0.5) continue;
    const row = 2 + k * 5 + Math.floor(h(tx, ty, 10 + k) * 3);
    const len = 4 + Math.floor(h(tx, ty, 20 + k) * 5);
    const x = (Math.floor(h(tx, ty, 30 + k) * (16 - len)) + f * 2) % (17 - len);
    R(P.trough, x + 1, row + 1, len - 1, 1);
    R(P.crest, x + 1, row, len - 2, 1);
    if (h(tx, ty, 40 + k) > 0.8) R(P.crestHi, x + 1, row, Math.max(1, len >> 1), 1);
  }
  // 3. sun glints: a few single bright pixels that change place each frame
  for (let k = 0; k < 2; k++) {
    if (h(tx, ty, 50 + k + f * 7) > 0.7) R(P.glint, 1 + Math.floor(h(tx, ty, 60 + k + f * 5) * 14), 1 + Math.floor(h(tx, ty, 70 + k + f * 3) * 14), 1, 1);
  }
  // 4. shores: shaded bank, wet shallows, then a ragged line of foam that breathes
  if (land.u) {
    R(P.bank, 0, 0, 16, 3); R(P.trough, 0, 3, 16, 1); R(P.shallow, 0, 4, 16, 2);
    for (let i = 0; i < 16; i++) { const w = 1 + (h(tx * 16 + i, ty, 80 + f) > 0.55 ? 1 : 0) + (((i + f * 3) % 7) < 2 ? 1 : 0); R(P.foam, i, 4, 1, w); R(P.foamD, i, 4 + w, 1, 1); }
  }
  if (land.d) {
    R(P.shallow, 0, 12, 16, 4);
    for (let i = 0; i < 16; i++) { const w = 1 + (h(tx * 16 + i, ty, 82 + f) > 0.5 ? 1 : 0); R(P.foam, i, 16 - w - ((i + f * 2) % 5 < 1 ? 1 : 0), 1, w); }
    R(P.foamD, 0, 11, 16, 1);
  }
  if (land.l) {
    R(P.shallow, 0, 0, 4, 16);
    for (let i = 0; i < 16; i++) { const w = 1 + (h(tx, ty * 16 + i, 84 + f) > 0.5 ? 1 : 0); R(P.foam, 0, i, w, 1); }
    R(P.foamD, 3, 0, 1, 16);
  }
  if (land.r) {
    R(P.shallow, 12, 0, 4, 16);
    for (let i = 0; i < 16; i++) { const w = 1 + (h(tx, ty * 16 + i, 86 + f) > 0.5 ? 1 : 0); R(P.foam, 16 - w, i, w, 1); }
    R(P.foamD, 12, 0, 1, 16);
  }
}

// How far (0 shore .. 1 deep) a water tile is from land, looking up to 4 tiles.
// isWater(x, y) tells whether the tile at that place is water.
export function depthAt(isWater, tx, ty) {
  for (let d = 1; d <= 4; d++) {
    for (let k = -d; k <= d; k++) {
      if (!isWater(tx + k, ty - d) || !isWater(tx + k, ty + d) || !isWater(tx - d, ty + k) || !isWater(tx + d, ty + k)) return (d - 1) / 3;
    }
  }
  return 1;
}

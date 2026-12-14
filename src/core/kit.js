// Art kit helpers. The kit is three PNG atlases in assets/kit/ (terrain,
// props, buildings) plus assets/kit/kit.json, which lists every frame, its
// size and its "foot" (the pixel that stands on the ground). See
// docs/ART-STYLE.md for the style rules and frame names.
//
// BootScene loads the atlases from assets/manifest.json ("atlases"), so in
// any later scene the frames are ready:
//
//   addKit(scene, 'stall_red_l', x, y)         a sprite standing at (x, y)
//   drawKit(scene, ctx, 'cobble_1', px, py)    a 16x16 tile onto a map canvas
//   drawKit(scene, ctx, 'fence_h', px, py, top) a prop on a map cell; any part
//                                               taller than the cell goes on
//                                               the "top" canvas, like tiles.js

export const KIT_SHEETS = ['kit_terrain', 'kit_props', 'kit_buildings'];
export const TILE = 16;

const sheetOf = {};   // frame name -> atlas key, filled on first use

export function kitReady(scene) {
  return KIT_SHEETS.every(k => scene.textures.exists(k));
}

// For scenes that load on their own instead of relying on BootScene.
export function loadKit(scene) {
  KIT_SHEETS.forEach(k => {
    if (!scene.textures.exists(k)) scene.load.atlas(k, `assets/kit/${k}.png`, `assets/kit/${k}.json`);
  });
}

export function kitSheet(scene, name) {
  if (sheetOf[name]) return sheetOf[name];
  for (const k of KIT_SHEETS) {
    if (scene.textures.exists(k) && scene.textures.get(k).has(name)) return (sheetOf[name] = k);
  }
  return null;
}

export function hasKit(scene, name) { return !!kitSheet(scene, name); }

// A sprite whose foot stands at (x, y). Depth follows y so things in front
// cover things behind. opts.depth adds to that.
export function addKit(scene, name, x, y, opts = {}) {
  const key = kitSheet(scene, name);
  if (!key) { console.warn('art kit: no frame', name); return null; }
  const img = scene.add.image(Math.round(x), Math.round(y), key, name);   // origin comes from the frame's anchor
  img.setDepth(y + (opts.depth || 0));
  return img;
}

// Draw a frame onto a 2D canvas context. (px, py) is the top-left of the 16x16
// map cell. The frame's foot lands on the cell's bottom-centre, so 16x16 tiles
// fill the cell exactly and taller props stick up. Rows above the cell go to
// `top` when it is given (the layer drawn over the player), like tiles.js does.
export function drawKit(scene, ctx, name, px, py, top = null) {
  const key = kitSheet(scene, name);
  if (!key) return false;
  const fr = scene.textures.getFrame(key, name);
  const src = fr.source.image;
  const w = fr.cutWidth, h = fr.cutHeight;
  const fx = Math.round(fr.pivotX * w - 0.5), fy = Math.round(fr.pivotY * h - 1);
  const dx = px + 8 - fx, dy = py + 15 - fy;
  const above = Math.max(0, Math.min(h, py - dy));   // rows that stick up past the cell
  if (above > 0 && top) top.drawImage(src, fr.cutX, fr.cutY, w, above, dx, dy, w, above);
  if (above > 0 && !top) { ctx.drawImage(src, fr.cutX, fr.cutY, w, h, dx, dy, w, h); return true; }
  if (h > above) ctx.drawImage(src, fr.cutX, fr.cutY + above, w, h - above, dx, dy + above, w, h - above);
  return true;
}

// Grass lips for a path tile: pass which neighbours are NOT path.
// open = { u, d, l, r } (true where the neighbour is grass).
export function drawKitEdges(scene, ctx, px, py, open) {
  if (open.u) drawKit(scene, ctx, 'edge_grass_n', px, py);
  if (open.d) drawKit(scene, ctx, 'edge_grass_s', px, py);
  if (open.l) drawKit(scene, ctx, 'edge_grass_w', px, py);
  if (open.r) drawKit(scene, ctx, 'edge_grass_e', px, py);
  if (open.u && open.l) drawKit(scene, ctx, 'edge_grass_nw', px, py);
  if (open.u && open.r) drawKit(scene, ctx, 'edge_grass_ne', px, py);
  if (open.d && open.l) drawKit(scene, ctx, 'edge_grass_sw', px, py);
  if (open.d && open.r) drawKit(scene, ctx, 'edge_grass_se', px, py);
}

// Pick a tile variant the same way every time for a cell, e.g. kitVariant('cobble', 3, tx, ty).
export function kitVariant(base, count, tx, ty) {
  const n = Math.abs((tx * 73856093) ^ (ty * 19349663)) % count;
  return `${base}_${n}`;
}

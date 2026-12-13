// Overworld tiles. A chapter's map is rows of characters; this file paints the
// whole map once into a single texture (one draw call per frame, Chromebook
// friendly) and knows which tiles block walking.
//
//   .  grass        ,  path         :  sand        r  rice paddy   =  bridge
//   ~  water *      T  pine tree *  S  sakura *    M  mountain *
//   #  wall *       ^  roof *       D  door
//   (* = blocks walking)
//
// Anything else on the map (@ * w G 1-9) is an entity handled by WorldScene and
// is drawn on top of whatever ground is to its left.

export const TILE = 16;
const BLOCKED = new Set(['~', 'T', 'S', 'M', '#', '^']);
const GROUND = new Set(['.', ',', ':', 'r', '=', '~', 'T', 'S', 'M', '#', '^', 'D']);

export const isBlocked = ch => BLOCKED.has(ch);

// Cheap deterministic noise so the map looks the same every time.
function rnd(x, y, i) {
  const n = Math.sin(x * 127.1 + y * 311.7 + i * 74.7) * 43758.5453;
  return n - Math.floor(n);
}

function groundAt(rows, tx, ty) {
  for (let x = tx; x >= 0; x--) {
    const ch = rows[ty][x];
    if (GROUND.has(ch)) return ch === 'T' || ch === 'S' || ch === 'M' ? '.' : ch;
  }
  return '.';
}

function speckle(c, px, py, tx, ty, colors, n) {
  for (let i = 0; i < n; i++) {
    c.fillStyle = colors[i % colors.length];
    c.fillRect(px + Math.floor(rnd(tx, ty, i) * 16), py + Math.floor(rnd(tx, ty, i + 50) * 16), 1, 1);
  }
}

function paintTile(c, ch, px, py, tx, ty) {
  const fill = col => { c.fillStyle = col; c.fillRect(px, py, 16, 16); };
  const rect = (col, x, y, w, h) => { c.fillStyle = col; c.fillRect(px + x, py + y, w, h); };
  const grass = () => { fill('#3f8f4a'); speckle(c, px, py, tx, ty, ['#35793f', '#55a85e', '#35793f'], 7); };

  switch (ch) {
    case ',':
      fill('#c9a66b'); speckle(c, px, py, tx, ty, ['#b08d55', '#dcbc85'], 6); break;
    case ':':
      fill('#e6d39a'); speckle(c, px, py, tx, ty, ['#d2bd80', '#f4e6b8'], 5); break;
    case '~':
      fill('#2f5fb0');
      for (let i = 0; i < 3; i++) rect('#5a8ee0', Math.floor(rnd(tx, ty, i) * 11), 2 + i * 5 + Math.floor(rnd(tx, ty, i + 9) * 2), 4, 1);
      break;
    case 'r':
      fill('#3f7f8a');
      for (let y = 2; y < 16; y += 4) for (let x = 1; x < 16; x += 3) rect('#8fd67a', x, y, 1, 2);
      break;
    case '=':
      fill('#a8743a');
      for (let y = 3; y < 16; y += 4) rect('#7a5226', 0, y, 16, 1);
      break;
    case 'T':
      grass(); rect('#5a3d24', 7, 11, 2, 4);
      rect('#1f5a2c', 3, 7, 10, 5); rect('#1f5a2c', 5, 3, 6, 4); rect('#1f5a2c', 7, 1, 2, 2);
      rect('#2f7a3c', 5, 4, 2, 2); rect('#2f7a3c', 4, 8, 3, 1);
      break;
    case 'S':
      grass(); rect('#5a3d24', 7, 10, 2, 5);
      rect('#f2a0c0', 2, 3, 12, 7); rect('#f2a0c0', 4, 1, 8, 2);
      rect('#ffd0e0', 4, 3, 3, 2); rect('#ffd0e0', 9, 5, 2, 2); rect('#d9799f', 3, 8, 4, 1);
      break;
    case 'M':
      grass();
      for (let i = 0; i < 12; i++) rect(i < 4 ? '#d8dce8' : '#7a7f92', 8 - Math.ceil(i * 0.65), 2 + i, Math.ceil(i * 1.3) + 1, 1);
      break;
    case '#':
      fill('#e8dcc0'); rect('#5a3d24', 0, 0, 16, 2); rect('#5a3d24', 0, 14, 16, 2); rect('#5a3d24', 0, 0, 1, 16); rect('#5a3d24', 8, 0, 1, 16);
      break;
    case 'D':
      fill('#e8dcc0'); rect('#5a3d24', 0, 0, 16, 2); rect('#3a2414', 3, 3, 10, 13); rect('#e8b84a', 10, 9, 1, 2);
      break;
    case '^':
      fill('#3a4a6a');
      for (let y = 3; y < 16; y += 4) rect('#2a3650', 0, y, 16, 1);
      for (let x = (ty % 2) * 4; x < 16; x += 8) rect('#51638a', x, 0, 1, 16);
      break;
    default:
      grass();
  }
}

// Paints rows into a texture called `key` and returns its pixel size.
export function paintMap(scene, key, rows) {
  const w = Math.max(...rows.map(r => r.length)), h = rows.length;
  if (scene.textures.exists(key)) scene.textures.remove(key);
  const tex = scene.textures.createCanvas(key, w * TILE, h * TILE);
  const c = tex.getContext();
  for (let ty = 0; ty < h; ty++) {
    for (let tx = 0; tx < w; tx++) {
      const raw = rows[ty][tx] || '.';
      paintTile(c, GROUND.has(raw) ? raw : groundAt(rows, tx, ty), tx * TILE, ty * TILE, tx, ty);
    }
  }
  tex.refresh();
  return { width: w * TILE, height: h * TILE, cols: w, rows: h };
}

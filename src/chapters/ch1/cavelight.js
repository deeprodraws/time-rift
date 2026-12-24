// Firelight in the Lascaux cave.
//
// Each flame gets its own light picture, worked out from the shape of the cave:
// bright by the flame, fading over a long way, thrown up the painted walls, and
// stopped by solid rock, so light does not pass from one passage to the next.
// Lamps stand still, so theirs is worked out once. The torch's is small and is
// worked out again when you move.
import { caveOpen } from './worlds.js';

const Q = 4, FACE = 34, FLAT = 0.8;     // light cell size, height of a rock face, floor seen at a slant

// What the light meets, one entry per cell: 1 lets it through, less soaks it up.
// foot: for rock that shows its face, how many cells down its foot is. -1 for the top of the rock.
export function cavePlan(S) {
  const open = caveOpen(S), w = Math.ceil(S.map.width / Q), h = Math.ceil(S.map.height / Q), pass = new Float32Array(w * h), foot = new Int8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const row = S.rows[(y * Q) >> 4], rock = !open(x * Q + 2, y * Q + 2);
    pass[y * w + x] = rock ? 0.4 : row && row[(x * Q) >> 4] === 'K' ? 0.82 : 1;
    if (!rock) continue;
    foot[y * w + x] = -1;
    for (let k = 1; k * Q <= FACE; k++) if (open(x * Q + 2, (y + k) * Q + 2)) { foot[y * w + x] = k; break; }
  }
  return { w, h, pass, foot };
}

// Paints one light. (fx, fy) is the floor under the flame, up its height, core how
// far it stays bright, reach where it ends. Returns the picture's corner in the map.
function shine(S, key, plan, fx, fy, { up, core, reach, s = 1 }) {
  const n = Math.ceil(reach / Q) * 2 + 2, cx = fx / Q - 0.5, cy = fy / Q - 0.5, x0 = Math.floor(cx) - n / 2, y0 = Math.floor(cy) - n / 2;
  if (!S.textures.exists(key)) S.textures.createCanvas(key, n, n);
  const t = S.textures.get(key), c = t.getContext(), img = c.createImageData(n, n), lit = new Float32Array(n * n), { w, h, pass, foot } = plan;
  for (let j = 1; j < n - 1; j++) for (let i = 1; i < n - 1; i++) {
    const x = x0 + i, y = y0 + j;
    if (x < 0 || y < 0 || x >= w || y >= h) continue;
    const f = foot[y * w + x], top = f < 0, rise = f > 0 ? f : 0, ty = y + rise;   // a face is lit from the floor at its foot
    const dx = x - cx, dy = ty - cy, d = Math.hypot(dx * Q, dy * Q / FLAT, rise * Q - up * (rise ? 1 : 0.4));
    if (d >= reach) continue;
    let v = 1 / (1 + (d / core) * (d / core));
    const end = 1 - (d / reach) * (d / reach); v *= end * end * (top ? 0.45 : 1);
    const m = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)));
    let out = false;                                     // you can stand with your feet over the rock's edge
    for (let k = 1; k < m && v > 0.004; k++) {
      const px = Math.round(cx + dx * k / m), py = Math.round(cy + dy * k / m);
      if (px < 0 || py < 0 || px >= w || py >= h) continue;
      const p = pass[py * w + px];
      if (p === 1) out = true;
      if (out || k > 4) v *= p;
    }
    lit[j * n + i] = v;
  }
  for (let j = 1; j < n - 1; j++) for (let i = 1; i < n - 1; i++) {      // soften the edges of the shadows
    const p = j * n + i, v = (lit[p] * 4 + (lit[p - 1] + lit[p + 1] + lit[p - n] + lit[p + n]) * 2 + lit[p - n - 1] + lit[p - n + 1] + lit[p + n - 1] + lit[p + n + 1]) / 16;
    img.data.set([255, 255, 255, Math.min(255, Math.round(v * 270 * s))], p * 4);
  }
  c.putImageData(img, 0, 0);
  t.refresh();
  t.setFilter(Phaser.Textures.FilterMode.LINEAR);     // after refresh, which sets it back to hard pixels
  return [x0 * Q, y0 * Q];
}

// A flame's light: `hole` is cut out of the dark, `warm` colours the rock under everybody.
export function flame(S, plan, key, fx, fy, o) {
  const [x, y] = shine(S, key, plan, fx, fy, o);
  const warm = S.add.image(x, y, key).setOrigin(0).setScale(Q).setTint(0xff8a34).setAlpha(0.2).setBlendMode(Phaser.BlendModes.ADD);
  S.shadows.add(warm);
  return { key, o, plan, x, y, fx, fy, warm, hole: S.make.image({ key, add: false }).setOrigin(0) };
}

export function moveFlame(S, l, fx, fy, o) {
  if (Math.abs(fx - l.fx) < 2 && Math.abs(fy - l.fy) < 2 && o === l.o) return;
  l.fx = fx; l.fy = fy; l.o = o;
  [l.x, l.y] = shine(S, l.key, l.plan, fx, fy, o);
  l.warm.setPosition(l.x, l.y);
}

// Cuts the light out of the dark layer, with the small uneven waver of a real flame.
export function cutFlame(S, rt, l, time, seed) {
  const size = l.hole.width * Q * S.Z, sx = S.sx(l.x), sy = S.sy(l.y);
  if (sx > rt.width || sy > rt.height || sx + size < 0 || sy + size < 0) return;
  const k = 0.95 + 0.028 * Math.sin(time / 173 + seed) + 0.016 * Math.sin(time / 67 + seed * 2.3);
  l.warm.setAlpha(0.2 * k * k);
  l.hole.setPosition(sx, sy).setScale(Q * S.Z).setAlpha(k);
  rt.erase(l.hole);
}

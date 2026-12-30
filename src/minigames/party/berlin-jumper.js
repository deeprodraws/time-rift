// Somebody in the air for Jump to Freedom, drawn from scratch: arms flung wide, knees up, coat open, a scarf streaming upward. Only the
// head is shared with the standing people, so a face stays the same person. (X, Y) in the picture is the hip. `t` swings the limbs a little.
import { canvasTex } from '../../fight/paint.js';
const O = '#180f2c', SKIN = ['#c88870', '#e8b088', '#ffd4ac'], SHOE = ['#24182c', '#3c2838', '#64444c'];
export const JW = 56, JH = 64, JX = 28, JY = 44;
export function jumper(S, key, C, t = 0) {
  const W = JW, H = JH, X = JX, Y = JY, g = Array.from({ length: H }, () => Array(W).fill(null)), layers = [], s = Math.sin(t) * 1.8, m = C.small ? 0.78 : 1;
  const put = (c, x, y) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < W && y < H) g[y][x] = c; };
  // a limb is a thick line in one shape; its light side faces the sun on the right
  const limb = (pts, w, [dark, mid, lit]) => {
    const on = new Set(); pts = pts.map(([a, b]) => [a * m, b * m]); if (m < 1) w -= 0.4; for (let i = 0; i + 1 < pts.length; i++) { const [a, b] = pts[i], [p, q] = pts[i + 1], n = Math.ceil(Math.hypot(p - a, q - b) * 2) || 1; for (let k = 0; k <= n; k++) for (let dy = -w; dy <= w; dy++) for (let dx = -w; dx <= w; dx++) if (Math.hypot(dx, dy) <= w + 0.2) on.add(Math.round(X + a + (p - a) * k / n + dx) + ',' + Math.round(Y + b + (q - b) * k / n + dy)); }
    for (const v of on) { const [x, y] = v.split(',').map(Number); put(!on.has(`${x + 1},${y}`) || !on.has(`${x},${y - 1}`) && !on.has(`${x + 2},${y}`) ? lit : !on.has(`${x - 1},${y}`) || !on.has(`${x},${y + 1}`) ? dark : mid, x, y); }
  };
  const fill = (rows, y0, [dark, mid, lit]) => rows.filter((_, i) => m === 1 || i % 5 !== 2).map(([a, b]) => [Math.round(a * m), Math.round(b * m)]).forEach(([a, b], i) => { if (!i) y0 = Math.round(y0 * m); for (let x = a; x <= b; x++) put(x >= b - 1 ? lit : x <= a + 1 ? dark : mid, X + x, Y + y0 + i); });
  const layer = fn => { for (const r of g) r.fill(null); fn(); layers.push(g.map(r => [...r])); }, [sd, sm, sl] = C.scarf;
  layer(() => { for (let k = 0; k < 22; k++) { const x = -10 * m + Math.sin(k * 0.32 + t) * (0.6 + k * 0.11) - k * 0.1, y = -15 * m - k, wide = k < 6 ? 3 : k < 14 ? 4 : 5; for (let w = 0; w < wide; w++) { if (k > 19 && w % 2) continue; put(k === 16 ? sl : w > wide - 2 ? sl : w === 0 ? sd : sm, X + x + w, Y + y); } } });      // one ribbon, wider and looser toward its fringed end
  layer(() => fill([[-9, -4], [-11, -4], [-12, -4], [-13, -5], [-13, -7]], -3, C.coat)); layer(() => fill([[4, 9], [4, 11], [4, 12], [5, 13], [7, 13]], -3 - Math.round(s * 0.5), C.coat));
  layer(() => limb([[-6, 12 + s], [-10, 13 + s]], 1.5, SHOE)); layer(() => limb([[-3, 0], [-8, 4 + s], [-6, 10 + s]], 2, C.legs));
  layer(() => limb([[10, 10 - s], [14, 10 - s]], 1.5, SHOE)); layer(() => limb([[3, 0], [8, 2 - s], [10, 8 - s]], 2, C.legs));
  layer(() => limb([[-17, -20 - s], [-19, -23 - s]], 1.6, SKIN)); layer(() => limb([[-6, -11], [-12, -12], [-16, -18 - s]], 2, C.coat));
  layer(() => limb([[17, -22 + s], [19, -25 + s]], 1.6, SKIN)); layer(() => limb([[6, -11], [12, -13], [16, -20 + s]], 2, C.coat));
  layer(() => { fill([[-6, 6], [-7, 7], [-7, 7], [-7, 7], [-6, 6], [-6, 6], [-6, 6], [-5, 5], [-5, 5], [-5, 5], [-6, 6], [-6, 6], [-6, 6]], -14, C.coat); for (let y = Math.round(-13 * m); y < -1; y++) for (let x = -1; x <= 1; x++) put(x === 1 ? '#fff0d8' : '#dcc4b4', X + x, Y + y); const c = Math.round(-15 * m), n = Math.round(5 * m); for (let x = -n; x <= n; x++) for (let y = c; y < c + 3; y++) put(y === c ? sl : x < -2 ? sd : sm, X + x, Y + y); });
  canvasTex(S, key, W, H, ({ R, c }) => {
    for (const L of layers) { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (!L[y][x] && (L[y][x - 1] || L[y][x + 1] || L[y - 1]?.[x] || L[y + 1]?.[x])) R(O, x, y); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (L[y][x]) R(L[y][x], x, y); }
    const f = S.textures.getFrame(C.head); c.drawImage(f.source.image, f.cutX, f.cutY, f.cutWidth, C.cut, X - Math.round(f.cutWidth / 2), Y - Math.round(14 * m) - C.cut, f.cutWidth, C.cut);
  });
}

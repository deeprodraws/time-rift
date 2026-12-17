// The buildings of Rift Island (the Astral Crossroads). Each painter draws into
// its own prop canvas: x from 0 to the prop's width, y from 0 down to its feet.
// `k` is the island kit: k.c is the canvas, k.L adds a light.

const R = (g, c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
const E = (g, c, cx, cy, rx, ry) => { for (let y = -ry; y <= ry; y++) { const h = Math.round(rx * Math.sqrt(1 - (y / (ry + 0.5)) ** 2)); R(g, c, cx - h, cy + y, h * 2, 1); } };
const arch = (g, cx, base, w, h, fill) => { E(g, fill, cx, base - h + w / 2, w / 2, w / 2); R(g, fill, cx - w / 2, base - h + w / 2, w, h - w / 2); };
const rng = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const STONE = ['#d8d2e6', '#b9b2cc', '#8f87aa', '#655d84'];

// A dark line round everything painted so far, so it stands off the grass.
function outline(g) {
  const { width: W, height: H } = g.canvas, img = g.getImageData(0, 0, W, H), a = img.data.slice();
  const solid = (x, y) => x >= 0 && y >= 0 && x < W && y < H && a[(y * W + x) * 4 + 3] > 200;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (a[(y * W + x) * 4 + 3] < 40 && (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1))) img.data.set([27, 18, 38, 255], (y * W + x) * 4);
  }
  g.putImageData(img, 0, 0);
}

// A stone block of wall, lit from the left.
function wall(g, x, y, w, h, pal = STONE) {
  R(g, pal[1], x, y, w, h);
  R(g, pal[0], x, y, Math.ceil(w * 0.3), h);
  R(g, pal[2], x + w * 0.75, y, w - w * 0.75, h);
  for (let yy = y + 6, r = 0; yy < y + h; yy += 7, r++) {
    R(g, 'rgba(40,28,70,.28)', x, yy, w, 1);
    for (let xx = x + 5 + (r % 2) * 6; xx < x + w - 2; xx += 12) R(g, 'rgba(40,28,70,.28)', xx, yy - 6, 1, 6);
  }
}
function pillar(g, x, base, h) {
  wall(g, x - 4, base - h, 9, h);
  R(g, '#eee9f7', x - 6, base - h - 4, 13, 4); R(g, '#8f87aa', x - 6, base - h, 13, 2);
  R(g, '#eee9f7', x - 6, base - 4, 13, 4);
}
function flag(g, x, y, h) {
  R(g, '#d9a845', x - 6, y - 2, 13, 2);
  R(g, '#2b3a8a', x - 5, y, 11, h); R(g, '#4a63c0', x - 5, y, 4, h); R(g, '#1c2460', x + 3, y, 3, h);
  for (let i = 0; i < 5; i++) R(g, '#2b3a8a', x - 5 + i, y + h + i, 1, 1), R(g, '#2b3a8a', x + 5 - i, y + h + i, 1, 1);
  R(g, '#ffd75e', x - 1, y + h / 2 - 4, 3, 8); R(g, '#ffd75e', x - 3, y + h / 2 - 1, 7, 2);
}
function window_(g, x, y, w = 5, h = 10) { R(g, '#2a2048', x - 1, y - 1, w + 2, h + 2); R(g, '#ffd27a', x, y, w, h); R(g, '#fff0bc', x, y, 2, h); }

// ---------- North: the Clocktower ----------  prop 132 x 170
export function clocktower(k) {
  const g = k.c, cx = 66, base = 168;
  // two small wings
  for (const s of [-1, 1]) {
    const x = cx + s * 46;
    wall(g, x - 16, base - 44, 32, 40);
    for (let i = 0; i < 16; i++) R(g, i % 4 === 3 ? '#1c2450' : '#34468c', x - 20 + i, base - 45 - i, 40 - i * 2, 1);
    window_(g, x - 9, base - 34); window_(g, x + 4, base - 34);
  }
  // steps
  [[40, 0], [34, 4], [28, 8]].forEach(([w, d]) => { R(g, '#8f87aa', cx - w, base - d - 4, w * 2, 4); R(g, '#eee9f7', cx - w, base - d - 4, w * 2, 1); });
  // shaft
  wall(g, cx - 22, base - 112, 44, 100);
  for (const x of [cx - 24, cx + 20]) wall(g, x, base - 118, 5, 106);
  R(g, '#d9a845', cx - 24, base - 66, 49, 3); R(g, '#d9a845', cx - 24, base - 116, 49, 3);
  arch(g, cx, base - 12, 24, 40, '#d9a845'); arch(g, cx, base - 12, 20, 37, '#2a1d4a'); arch(g, cx, base - 12, 16, 34, '#ffb85a'); arch(g, cx, base - 12, 10, 28, '#ffe6a8');
  R(g, '#7a4a2a', cx - 1, base - 40, 2, 28);
  window_(g, cx - 12, base - 62, 6, 9); window_(g, cx + 6, base - 62, 6, 9);
  // the clock
  E(g, '#8a6226', cx, base - 91, 18, 18); E(g, '#ffe08a', cx, base - 91, 16, 16); E(g, '#fff8dc', cx, base - 91, 13, 13);
  for (let i = 0; i < 12; i++) R(g, '#4a3424', cx + Math.round(11 * Math.cos(i * Math.PI / 6)) - 1, base - 91 + Math.round(11 * Math.sin(i * Math.PI / 6)), 2, 1);
  R(g, '#2a1d2a', cx - 1, base - 101, 2, 11); R(g, '#2a1d2a', cx, base - 92, 8, 2);
  // spire
  for (let i = 0; i < 36; i++) { const w = 28 - i * 0.76; R(g, i % 6 === 5 ? '#1c2450' : '#34468c', cx - w, base - 119 - i, w * 2, 1); R(g, '#5a74c8', cx - w, base - 119 - i, w * 0.6, 1); }
  R(g, '#d9a845', cx - 30, base - 120, 60, 3); R(g, '#d9a845', cx - 1, base - 165, 2, 11); E(g, '#ffe08a', cx, base - 164, 3, 3);
  flag(g, cx - 31, base - 80, 34); flag(g, cx + 31, base - 80, 34);
  outline(g);
  k.L(cx, base - 91, 46, [255, 205, 130], 0.8); k.L(cx, base - 22, 50, [255, 170, 90], 0.9);
}

// ---------- East: the Knowledge Arena ----------  prop 140 x 160
export function arena(k) {
  const g = k.c, cx = 70, base = 154;
  E(g, '#655d84', cx, base - 8, 66, 12); E(g, '#d8d2e6', cx, base - 12, 66, 12); E(g, '#b9b2cc', cx, base - 13, 58, 9);
  wall(g, cx - 54, base - 68, 108, 52);
  R(g, '#eee9f7', cx - 58, base - 74, 116, 6); R(g, '#8f87aa', cx - 58, base - 68, 116, 3);
  for (let x = cx - 56; x < cx + 56; x += 12) { R(g, '#eee9f7', x, base - 80, 7, 6); R(g, '#ffd27a', x + 2, base - 83, 3, 3); }
  // the great door, gold light inside
  arch(g, cx, base - 14, 38, 50, '#eee9f7'); arch(g, cx, base - 14, 32, 46, '#2a1d4a'); arch(g, cx, base - 14, 26, 42, '#e8892e'); arch(g, cx, base - 14, 18, 36, '#ffc858'); arch(g, cx, base - 14, 8, 28, '#fff0bc');
  for (const dx of [-36, 36]) arch(g, cx + dx, base - 22, 14, 32, '#3a2a66'), arch(g, cx + dx, base - 23, 8, 26, '#8a5fe0');
  for (const dx of [-52, -24, 24, 52]) pillar(g, cx + dx, base - (Math.abs(dx) > 30 ? 8 : 4), Math.abs(dx) > 30 ? 58 : 62);
  flag(g, cx - 38, base - 66, 24); flag(g, cx + 38, base - 66, 24);
  // the golden orrery on the roof
  R(g, '#8a6226', cx - 3, base - 92, 6, 16); R(g, '#d9a845', cx - 12, base - 80, 24, 4);
  const ring = (rx, ry, tilt) => { for (let a = 0; a < 6.3; a += 0.02) { const x = rx * Math.cos(a), y = ry * Math.sin(a) + tilt * Math.cos(a); R(g, Math.sin(a) > 0 ? '#ffe08a' : '#b5862e', cx + x - 1, base - 112 + y, 2, 2); } };
  ring(30, 9, 11); ring(30, 9, -11); ring(11, 24, 0); ring(24, 24, 0);
  E(g, '#ffd75e', cx, base - 112, 7, 7); E(g, '#fff8dc', cx - 2, base - 114, 3, 3);
  outline(g);
  k.L(cx, base - 30, 56, [255, 175, 80], 1); k.L(cx, base - 112, 44, [255, 210, 120], 0.9);
}

// ---------- West: the Memory Tree (the Codex) ----------  prop 150 x 150
export function memoryTree(k) {
  const g = k.c, cx = 75, base = 146, rnd = rng(11);
  // the pool it stands in
  E(g, '#8f87aa', cx, base - 14, 52, 14); E(g, '#d8d2e6', cx, base - 17, 52, 14); E(g, '#2a3f8a', cx, base - 17, 46, 11); E(g, '#4a7ac8', cx - 3, base - 16, 34, 7);
  for (let i = 0; i < 24; i++) R(g, i % 3 ? '#9fd8ff' : '#fff', cx - 40 + rnd() * 78, base - 24 + rnd() * 14, 3, 1);
  // trunk and roots of pale light
  for (let y = base - 82; y <= base - 16; y++) { const t = (y - (base - 82)) / 66, w = 5 + 16 * t ** 5 + 2 * Math.sin(t * 7), s = 4 * Math.sin(t * 4); R(g, '#b9a8f0', cx + s - w, y, w * 2, 1); R(g, '#f2ecff', cx + s - w, y, w * 0.7, 1); R(g, '#7d68c0', cx + s + w * 0.4, y, w * 0.6, 1); }
  for (const s of [-1, 1]) for (let i = 0; i < 30; i++) R(g, '#b9a8f0', cx + s * (6 + i), base - 80 + 14 - i * 0.7, 3, 3);
  const clumps = [[-40, -86, 24, 17], [40, -88, 26, 18], [-20, -102, 30, 20], [22, -106, 30, 20], [0, -122, 30, 20], [-2, -90, 26, 16], [-48, -68, 15, 11], [48, -68, 15, 11]];
  for (const [x, y, rx, ry] of clumps) E(g, '#6a2f9e', cx + x, base + y + 4, rx, ry);
  for (const [x, y, rx, ry] of clumps) { E(g, '#9a4fd0', cx + x, base + y, rx - 2, ry - 3); E(g, '#c47cf0', cx + x - 4, base + y - 4, rx - 9, ry - 8); }
  for (let i = 0; i < 620; i++) { const [x, y, rx, ry] = clumps[i % clumps.length], a = rnd() * 6.28, d = Math.sqrt(rnd()), px = cx + x + Math.cos(a) * rx * d, py = base + y + Math.sin(a) * ry * d; R(g, py < base + y - 3 ? (rnd() < 0.3 ? '#ffffff' : '#eaa8ff') : (rnd() < 0.5 ? '#8a3fc0' : '#d98cf8'), px, py, 2, 2); }
  outline(g);
  k.L(cx, base - 100, 70, [210, 130, 255], 1); k.L(cx, base - 24, 50, [130, 170, 255], 0.9);
}

// A round tree for the rim of the island.  prop 34 x 44
export const tree = (leaf, light, dark, seed) => k => {
  const g = k.c, rnd = rng(seed);
  R(g, '#5a3a3e', 15, 28, 5, 15); R(g, '#8a6260', 15, 28, 2, 15);
  for (const [x, y, rx, ry] of [[10, 24, 9, 8], [24, 24, 9, 8], [17, 14, 12, 11]]) { E(g, dark, x, y + 2, rx, ry); E(g, leaf, x, y, rx - 1, ry - 1); }
  for (let i = 0; i < 60; i++) R(g, rnd() < 0.5 ? light : dark, 7 + rnd() * 20, 6 + rnd() * 24, 2, 1);
  outline(g);
};

// Water falling off the edge.  prop 16 x 70
export function waterfall(k) {
  const g = k.c, rnd = rng(5);
  for (let y = 4; y < 70; y++) { const a = y < 50 ? 0.9 : 0.9 * (70 - y) / 20; R(g, `rgba(110,170,255,${a})`, 3, y, 10, 1); R(g, `rgba(220,245,255,${a})`, 4 + rnd() * 8, y, 1, 3); }
  R(g, '#d8f4ff', 2, 3, 12, 2);
  k.L(8, 24, 30, [120, 170, 255], 0.7);
}

// A banner on a pole.  prop 16 x 46
export function banner(k) { const g = k.c; R(g, '#8a6226', 7, 2, 2, 43); E(g, '#ffe08a', 8, 3, 2, 2); flag(g, 8, 9, 22); outline(g); }

// The frozen siege (chapter 3): a Mongol camp on the left, a great brick city on the
// right, a river of ice between them and the player. Winter dawn: the sun comes up
// behind the city, so everything facing us is blue and violet, every top edge is warm.
//
// The city is built from parts that can break. Towers, wall and gate are separate
// pictures; the wall is one canvas that siege.js repaints after a hit (paintWall).
import { painter, canvasTex, sh, mixc, rgb, rng, LINE } from '../../fight/paint.js';
import { makePerson } from '../../core/people.js';
import { drawHorse, horseKey, HORSE_FRAMES } from '../../chapters/ch3/horse.js';

export const WORLD = 620, LANE = 225, BASE = 203;                    // how wide the world is, where people run, the foot of the wall
export const WX = 312, WY = 60, WW = 304, WH = 150;                  // the picture all parts of the city share
export const GATE = { x: 468, w: 38, top: 132 }, TOWERS = [341, 592], PARAPET = 111;
export const PIVOT = [168, 158], ARM = 50, ARM0 = 126, ARM1 = 294, ARMS = 25;     // the trebuchet: its axle, its long arm, its swing in degrees
// how high the wall stands at x (for shields on poles, and for the sight that skims along it)
export const rampart = x => (x > 430 && x < 506 ? 82 : x < 364 || x > 569 ? 86 : 104);

const hash = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const noise = (x, y, s) => { x /= s; y /= s; const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v; };
const at = (ramp, i) => ramp[Math.max(0, Math.min(ramp.length - 1, Math.round(i)))];
const SNOW = ['#39417c', '#4d5a96', '#6a78b2', '#8d98ca', '#b4b6de', '#dccfe6', '#fbe3e0', '#fff6ea'];
const ICE = ['#2c4a86', '#3c66a0', '#5587ba', '#7aaed0', '#aad4e2', '#e8f4f2'];
const BRICK = ['#2a1f48', '#40305f', '#5e4274', '#825a84', '#a87a90', '#d09f9c', '#f2c8ae'];
const TILE = ['#17456c', '#236f92', '#3fa0b0', '#7fd6cc', '#d8fbe8'];
const WOOD = ['#2c1c2c', '#4c3038', '#744a40', '#a06c4c', '#cc9864', '#f2cc90'];

// ---------- sky ----------
export function skyTex(S) {
  return canvasTex(S, 'siege_sky', 480, 270, (p, W, H) => {
    const { R, E, P, A } = p, r = rng(5), sky = ['#141a48', '#232a66', '#3f3f86', '#6f569c', '#a970a2', '#df8f9e', '#ffb894', '#ffdca0'];
    for (let y = 0; y < 160; y++) { const q = Math.min(6.99, y / 152 * 7), i = Math.floor(q); R(mixc(sky[i], sky[i + 1], Math.round((q - i) * 5) / 5), 0, y, W, 1); }
    for (let i = 0; i < 70; i++) { const y = r() * 66; A('#e8ecff', 0.9 - y / 80, r() * W, y, 1, 1); if (i % 9 === 0) { const x = r() * W; A('#ffffff', 0.5, x - 1, y * 0.6, 3, 1); A('#ffffff', 0.5, x, y * 0.6 - 1, 1, 3); } }
    for (let i = 9; i > 0; i--) E('#ffe0a0', 392, 140, 16 + i * 17, 8 + i * 9, 0.05);
    E('#fff0c0', 392, 138, 17, 17, 0.5); E('#fffbe4', 392, 138, 13, 13);
    // long thin clouds, lit from below
    for (const [x, y, w] of [[60, 74, 90], [128, 82, 60], [250, 66, 110], [318, 76, 70], [430, 60, 84], [200, 98, 90], [40, 104, 70], [352, 100, 80], [462, 92, 60]]) { const k = y / 110; E(mixc('#5a4a8c', '#e08a98', k), x, y, w / 2, 3.2, 0.9); E(mixc('#a86a9c', '#ffd0a0', k), x + 5, y + 1.6, w / 2.4, 1.5, 0.95); E(mixc('#6a5696', '#f0a0a0', k), x - w * 0.3, y - 2, w / 5, 2.2, 0.9); }
    // the far range, snow on every shoulder
    const mount = (x, top, w, col) => { const b = 164; P(col, [[x - w, b], [x - w * 0.45, top + (b - top) * 0.42], [x, top], [x + w * 0.5, top + (b - top) * 0.5], [x + w, b]]); P(mixc(col, '#ffd8c8', 0.62), [[x, top], [x + w * 0.5, top + (b - top) * 0.5], [x + w * 0.3, top + (b - top) * 0.42], [x + w * 0.24, top + (b - top) * 0.6], [x + w * 0.1, top + (b - top) * 0.34], [x + 2, top + (b - top) * 0.46]]); P(sh(col, -0.35), [[x, top], [x - w * 0.45, top + (b - top) * 0.42], [x - w * 0.2, top + (b - top) * 0.4], [x - w * 0.12, top + (b - top) * 0.62]]); };
    mount(20, 108, 76, '#7d6cac'); mount(178, 104, 86, '#8b74b0'); mount(96, 96, 80, '#6f63a6'); mount(300, 112, 80, '#a884b2'); mount(246, 118, 60, '#937ab0'); mount(470, 114, 74, '#b48cb0');
    for (let y = 158; y < H; y++) R(mixc('#c9b4d8', '#4d5a96', Math.min(1, (y - 158) / 80)), 0, y, W, 1);
    for (let i = 0; i < 80; i++) { const y = 164 + r() * 100; R(r() < 0.5 ? '#e4cfe2' : '#7f86bd', r() * W, y, 8 + r() * 26, 1); }
  });
}

// Hills between the mountains and the camp, with the rest of the army on them.
export function hillsTex(S) {
  return canvasTex(S, 'siege_hills', 560, 60, (p, W, H) => {
    const { R, P, E, A } = p, r = rng(9);
    const band = (y0, a, k, f, lit, body) => { for (let x = 0; x < W; x++) { const h = y0 + a * Math.sin(x / k + f) + a * 0.5 * Math.sin(x / (k * 0.37) + f * 2), s = Math.cos(x / k + f); R(s < 0.1 ? lit : mixc(lit, body, 0.55), x, h, 1, H - h); R('#fff0e0', x, h, 1, 1); for (let y = h + 2; y < H; y += 1) if (noise(x, y * 2.4, 9) > 0.56) R(body, x, y); } };
    band(20, 6, 52, 0.6, '#c4a6cc', '#a48dc0');
    for (let i = 0; i < 90; i++) { const x = r() * W, y = 24 + 4 * Math.sin(x / 41) + r() * 5, h = 5 + r() * 6; P('#3b3a74', [[x - 2.6, y + 2], [x, y - h], [x + 2.6, y + 2]]); R('#e8c8d8', x, y - h + 1, 1, 2); }
    band(34, 4, 37, 2.2, '#b9b0da', '#8f92c8');
    // the horde: tiny gers, smoke and fires, banners in lines
    for (let i = 0; i < 30; i++) { const x = 6 + i * 9.4 + r() * 6, y = 38 + 3 * Math.sin(x / 37 + 1) + r() * 5; if (x > 300) break; if (i % 3) { E('#4d4a86', x, y, 4.4, 3.4); E('#e6d6e8', x - 0.5, y - 0.8, 3.4, 2.4); R('#4d4a86', x - 4, y + 2, 9, 2); R('#ffb45a', x, y + 1, 1, 2); } else { R('#3a2f5c', x, y - 9, 1, 11); P(i % 2 ? '#d8483a' : '#e8a83a', [[x + 1, y - 9], [x + 7, y - 7], [x + 1, y - 5]]); } if (i % 4 === 1) for (let k = 0; k < 9; k++) A('#f0dce8', 0.34 - k * 0.03, x + Math.sin(k * 0.8) * 2 + k * 0.6, y - 5 - k * 2.4, 2, 2); }
  });
}

// ---------- the ground, the camp and the frozen river ----------
export const LAND_Y = 96;
const bank = x => 241 + 2.5 * Math.sin(x / 31) + 1.4 * Math.sin(x / 9);                  // the ice begins below this line
const bend = y => 268 + 26 * Math.sin((y - 150) / 24) - (y - 156) * 0.12;                 // an arm of the river that winds into the distance
const bendW = y => Math.max(1.5, (y - 154) * 0.24);
export function landTex(S) {
  return canvasTex(S, 'siege_land', WORLD, 270 - LAND_Y, (p, W, H) => {
    const { R, E, P, A, c } = p, r = rng(31), top = 156 - LAND_Y, im = c.getImageData(0, top, W, H - top), d = im.data;
    for (let j = 0; j < H - top; j++) for (let x = 0; x < W; x++) {
      const y = j + 156; if (y < 157 + noise(x, 3, 14) * 4) continue;
      const near = (y - 156) / 114, s = 8 + near * 24, n = noise(x, y * 2.6, s), m = noise(x + 6, y * 2.6 - 3, s), fine = noise(x, y * 2, 4);
      const ice = y - bank(x), arm = bendW(y) - Math.abs(x - bend(y)) + (fine - 0.5) * 2;
      let col;
      if (ice > 0 || arm > 0) {
        const e = ice > 0 ? ice : arm, k = noise(x * 0.35, y * 3, 9), shine = noise(x * 0.5 + 40, y * 2.2, 10), wall = ice > 0 && x + (noise(3, y * 2, 3) - 0.5) * 16 > 326 + Math.max(0, 18 - ice) * 0.6 && ice < 21 + noise(x, 8, 5) * 8 - (Math.abs(x - GATE.x) > 40 && Math.abs(x - 592) > 24 && Math.abs(x - 341) > 24 ? 7 : 0);
        col = at(ICE, 1.2 + k * 1.6 + shine * 1.8 - (wall ? 1.3 : 0) + (e < 2 ? 2.4 : 0) - near * 0.4);
        if (!wall && shine > 0.6) col = mixc(col, '#ffb0b0', shine > 0.7 ? 0.5 : 0.28); if (e < 1.1) col = SNOW[7];
        if (Math.abs(noise(x * 0.7, y * 1.6, 13) - 0.5) < 0.012) col = ICE[5];
      } else {
        let i = 3.9 + (n - m) * 9 + (fine - 0.5) * 1.1 - near * 0.7;
        const shade = x > 318 && y > BASE - 2 && y < BASE + 23 + noise(x, 5, 16) * 9 - (x < 330 ? (330 - x) * 2 : 0);      // the city's shadow falls toward us
        if (shade) i = Math.min(i, 3.4) - 1.5;
        if (ice > -3) i += 1.6;
        // trodden snow: the lane people and horses use, and the paths of the camp
        const lane = Math.abs(y - LANE - 2) < 6 + fine * 4 && x < 300, yard = Math.hypot((x - 120) / 130, (y - 214) / 16) < 0.8 + fine * 0.4;
        if (lane || yard) { i -= 0.7; if (fine > 0.6) i -= 1; }
        col = at(SNOW, i); if ((lane || yard) && fine < 0.3) col = mixc(col, '#8a6480', 0.4);
        const warm = Math.hypot(x - 251, (y - 214) * 2.2); if (warm < 74) col = mixc(col, '#ffb070', Math.round((1 - warm / 74) * 5) / 5 * 0.5);
        const gl = Math.hypot(x - GATE.x, (y - 206) * 2.4); if (gl < 56) col = mixc(col, '#ff9a60', Math.round((1 - gl / 56) * 5) / 5 * 0.42);
      }
      const q = (j * W + x) * 4, v = rgb(col); d[q] = v[0]; d[q + 1] = v[1]; d[q + 2] = v[2]; d[q + 3] = 255;
    }
    c.putImageData(im, 0, top);
    const Y = y => y - LAND_Y;
    // hoof prints, stones and dry grass through the snow
    for (let i = 0; i < 150; i++) { const x = r() * 330, y = Y(LANE - 5 + r() * 13); R('#5a679f', x, y, 2, 1); R('#e8dcec', x, y + 1, 2, 1); }
    for (let i = 0; i < 60; i++) { const x = r() * W, y = 172 + r() * 62; if (Math.abs(x - bend(y)) < bendW(y) + 5 || (x > 316 && y < 212)) continue; if (i % 3) { for (let k = 0; k < 4; k++) R(k % 2 ? '#c89a7a' : '#6a4a6a', x + k * 1.6, Y(y) - 3 - (k * 5) % 4, 1, 4); } else { E(LINE, x, Y(y), 4.6, 3); E('#6a6296', x, Y(y), 3.8, 2.3); E('#fbe9ea', x - 0.5, Y(y) - 1.4, 3.2, 1.3); } }
    // gers
    const ger = (x, y, s, door, band) => {
      y = Y(y); const w = 31 * s, h = 15 * s, top = y - h - 13 * s;
      A('#2c2c66', 0.45, x - w - 8, y - 2, w * 2 + 10, 5);
      P(LINE, [[x - w - 1, y + 1], [x - w, y - h - 1], [x - 6 * s, top - 1], [x + 6 * s, top - 1], [x + w, y - h - 1], [x + w + 1, y + 1]]);
      for (let i = -w; i < w; i++) { const t = i / w, k = 3.3 + t * 2.4 - Math.max(0, -t) * 0.6; R(at(['#4a4478', '#6b6296', '#9288b4', '#b9accc', '#dccbd8', '#f6e2dc', '#fff2e4'], k), x + i, y - h, 1, h); }
      for (let j = 0; j < 13 * s; j++) { const u = 1 - j / (13 * s), hw = w * (0.2 + 0.8 * Math.pow(u, 0.8)); for (let i = -hw; i < hw; i++) { const t = i / hw; R(at(['#8d94c6', '#b0b2da', '#d5cbe4', '#f4dfe4', '#fff3ea', '#fffaf0'], 1.7 + t * 2.4 + j * 0.06), x + i, y - h - j - 1, 1, 1); } }
      R(LINE, x - 6 * s, top - 3, 12 * s, 4); R('#8a5a48', x - 5 * s, top - 2, 10 * s, 2); A('#ffb45a', 0.9, x - 3 * s, top - 2, 6 * s, 1);
      R(band, x - w, y - h, w * 2, 3); for (let i = -w + 2; i < w - 2; i += 6) R('#ffe0a0', x + i, y - h + 1, 3, 1);
      for (const q of [-0.62, 0.62]) for (let j = 0; j < 13 * s; j++) R('#7d6a96', x + q * w * (1 - j / (13 * s) * 0.72), y - h - j, 1, 1);
      R(LINE, x - 7 * s, y - h + 2, 14 * s, h - 1); R(door, x - 6 * s, y - h + 3, 12 * s, h - 3); R(sh(door, 0.9), x - 6 * s, y - h + 3, 1, h - 3); R('#ffd75e', x - 1, y - h + 5, 2, h - 6); for (let j = 0; j < 3; j++) R('#ffd75e', x - 4 * s, y - h + 5 + j * 4, 8 * s, 1);
      for (let i = -w; i < w; i += 2) R('#fff4ee', x + i, y - 1 - hash(i | 0, 3) * 2.4, 2, 3);
    };
    ger(214, 184, 0.62, '#2f6fa8', '#c0482c'); ger(120, 182, 0.66, '#c0482c', '#2f6fa8'); ger(22, 196, 1, '#b83a34', '#2f6fa8'); ger(252, 199, 0.8, '#2f8a78', '#d8a03a');
    // a palisade of sharpened stakes between camp and river, a cart, bundles, a rack of bows
    for (let i = 0; i < 7; i++) { const x = 280 + i * 6, y = Y(212 + i * 1.3); P(LINE, [[x - 1, y + 1], [x + 9, y - 16], [x + 12, y - 15], [x + 4, y + 1]]); P(WOOD[2], [[x, y], [x + 9, y - 14], [x + 11, y - 14], [x + 3, y]]); P(WOOD[4], [[x + 2, y], [x + 10, y - 14], [x + 11, y - 14], [x + 3, y]]); }
    R(LINE, 283, Y(208), 44, 3); R(WOOD[3], 284, Y(208), 42, 1);
    for (const [x, y] of [[212, 208], [222, 209], [217, 202]]) { E(LINE, x, Y(y), 6, 5.6); E('#77708c', x, Y(y), 5, 4.6); E('#b3a8be', x + 1.2, Y(y) - 1.4, 3, 2.4); E('#fff4ee', x, Y(y) - 3.4, 3.6, 1.2); }      // stones ready for the engine
    const rack = 84; R(LINE, rack - 1, Y(184), 3, 20); R(LINE, rack + 17, Y(184), 3, 20); R(LINE, rack - 2, Y(186), 24, 3); R(WOOD[4], rack - 1, Y(187), 22, 1); for (let i = 0; i < 4; i++) { const x = rack + 3 + i * 4; for (let k = 0; k < 14; k++) R(i % 2 ? '#a8603a' : '#d8a060', x + Math.sin(k / 13 * Math.PI) * 2.4, Y(187 + k), 1, 1); R('#f4e8dc', x, Y(188), 1, 12); }
  });
}

// ---------- the city behind the wall ----------
export function cityTex(S) {
  return canvasTex(S, 'siege_city', 330, 150, (p, W, H) => {
    const { R, E, P, A } = p, r = rng(17), HAZE = '#c48ca8';
    const dome = (x, y, w, h, col, k) => { const c = i => mixc(at(TILE, i), HAZE, k); for (let j = 0; j < h; j++) { const u = j / h, hw = w * (u < 0.24 ? 0.94 + u * 0.28 : Math.sqrt(Math.max(0, 1 - Math.pow((u - 0.24) / 0.76, 2.1)))); for (let i = -hw; i < hw; i++) R(c(1.5 + (i / w) * 2.2 + (Math.floor((i / w + 1) * 6) % 2) * 0.5 - u * 0.1), x + i, y - j); R('#ffe6b8', x + hw - 1, y - j, 1, 1); } P('#fff2ea', [[x - w * 0.2, y - h + 3], [x, y - h - 1], [x + w * 0.55, y - h * 0.74], [x + w * 0.2, y - h + 5]]); R('#ffd75e', x, y - h - 7, 1, 7); R('#ffd75e', x - 1, y - h - 5, 3, 2); };
    const block = (x, y, w, k, lit) => { const col = mixc('#6c4a80', HAZE, k); R(col, x, y, w, H - y); R(sh(col, -0.6), x, y, 2, H - y); R(mixc('#ffd8b4', HAZE, k * 0.4), x + w - 1, y, 1, H - y); R('#fff0e8', x - 1, y - 1, w + 2, 2); for (let j = y + 6; j < H - 6; j += 9) for (let i = x + 4; i < x + w - 4; i += 7) { if (r() < lit) { R('#ffc466', i, j, 2, 3); A('#ffb050', 0.25, i - 1, j - 1, 4, 5); } else R(sh(col, -0.9), i, j, 2, 3); } };
    const minaret = (x, y, w, k) => { const c = i => mixc(at(BRICK, i), HAZE, k); for (let i = 0; i < w; i++) R(c(2 + i / w * 3.4), x + i, y, 1, H - y); for (let j = y + 6; j < H; j += 15) R(mixc(TILE[2], HAZE, k), x, j, w, 3); R(c(5), x - 2, y, w + 4, 3); R(c(2), x - 1, y + 3, w + 2, 2); R('#ffc466', x + 2, y - 5, w - 4, 5); R(c(3), x, y - 6, 1, 6); R(c(5), x + w - 1, y - 6, 1, 6); P(mixc(TILE[2], HAZE, k), [[x - 1, y - 6], [x + w / 2, y - 15], [x + w + 1, y - 6]]); P('#fff2ea', [[x + w / 2, y - 15], [x + w + 1, y - 6], [x + w * 0.6, y - 8]]); };
    for (let i = 0; i < 18; i++) block(i * 19, 62 + r() * 16, 22, 0.6, 0.25);
    minaret(66, 26, 7, 0.45); minaret(246, 20, 7, 0.45); dome(108, 66, 17, 26, 0, 0.42); dome(292, 64, 19, 28, 0, 0.42);
    for (let i = 0; i < 14; i++) block(i * 25 + r() * 6, 78 + r() * 14, 24, 0.34, 0.4);
    block(152, 50, 50, 0.24, 0.3); dome(177, 50, 24, 36, 0, 0.18); minaret(140, 30, 8, 0.2); minaret(208, 30, 8, 0.2);
    dome(40, 80, 13, 18, 0, 0.26); dome(238, 82, 12, 17, 0, 0.26);
    for (let i = 0; i < 12; i++) block(i * 29 + r() * 8, 98 + r() * 12, 26, 0.12, 0.5);
    for (let k = 0; k < 7; k++) A('#ffb8a0', 0.05, 0, 100 + k * 7, W, H);
  });
}

// ---------- brickwork ----------
// Paint a wall shape brick by brick. inside(x, y) gives how light it is there (0 is
// middling), or null outside the wall. x and y are world numbers.
function masonry(p, x0, y0, x1, y1, seed, inside) {
  const c = p.c, w = x1 - x0, h = y1 - y0, im = c.getImageData(x0 - WX, y0 - WY, w, h), d = im.data;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const x = x0 + i, y = y0 + j, l = inside(x, y); if (l == null) continue;
    const row = Math.floor(y / 4), bx = (x + (row % 2) * 5 + 900) % 10, id = Math.floor((x + (row % 2) * 5) / 10);
    let v = 2.7 + l + (hash(id + seed * 7, row) - 0.5) * 1.1 + (noise(x, y * 1.4, 19) - 0.5) * 1.8 - (y - 100) / 100 * 0.8;
    if (((y % 4) + 4) % 4 === 3 || bx === 9) v -= 0.8;
    if (y > BASE - 4 - noise(x, 2, 7) * 7) v = 6.4 - (BASE - y) * 0.12;                        // snow blown against the foot
    let col = v > 6 ? SNOW[y > BASE - 2 ? 4 : 5] : at(BRICK, v);
    if (noise(x * 2, y * 0.35, 6) > 0.8 && y > 116) col = mixc(col, '#c8d8f0', 0.35);             // frost running down
    const q = (j * w + i) * 4, k = rgb(col); d[q] = k[0]; d[q + 1] = k[1]; d[q + 2] = k[2]; d[q + 3] = 255;
  }
  c.putImageData(im, x0 - WX, y0 - WY);
}
const L = (x, y) => [x - WX, y - WY];
// a row of battlements with snow on each
function merlons(p, x0, x1, y, w = 7, gap = 5, h = 8) {
  for (let x = x0; x < x1 - 2; x += w + gap) { const ww = Math.min(w, x1 - x), [a, b] = L(x, y); p.R(LINE, a - 1, b - h - 1, ww + 2, h + 1); p.R(BRICK[3], a, b - h, ww, h); p.R(BRICK[2], a, b - h, 2, h); p.R(BRICK[5], a + ww - 1, b - h, 1, h); p.R(SNOW[6], a - 1, b - h - 2, ww + 2, 2); p.R(SNOW[7], a, b - h - 3, ww - 1, 1); p.R(BRICK[1], a + ww / 2 - 0.5, b - h + 3, 1, 4); }
}
function tiles(p, x0, x1, y, h, seed) {
  const [a, b] = L(x0, y); p.R(LINE, a, b - 1, x1 - x0, h + 2);
  for (let i = 0; i < x1 - x0; i++) for (let j = 0; j < h; j++) { const m = (i + (j < h / 2 ? j : h - 1 - j)) % 6; p.R(m === 0 ? '#ffe6b0' : m === 3 ? TILE[3] : at(TILE, 1.3 + hash(i >> 1, j + seed)), a + i, b + j); }
}

function tower(p, cx, top, hw, domed) {
  const body = y => hw + (y - top) * 0.035;
  masonry(p, cx - hw - 8, top + 14, cx + hw + 8, BASE + 1, cx, (x, y) => { const t = (x - cx) / body(y); return Math.abs(t) > 1 ? null : -0.7 + t * 1.5 + (t > 0.86 ? 1 : 0) - (t < -0.8 ? 0.6 : 0); });
  const [a, b] = L(cx, top); p.R(LINE, a - hw - 5, b, hw * 2 + 10, 15);
  masonry(p, cx - hw - 4, top + 1, cx + hw + 4, top + 14, cx + 3, x => (x - cx) / hw * 1.4 + 0.2);
  for (let i = -hw - 3; i < hw + 3; i += 6) { p.R(LINE, a + i, b + 12, 3, 5); p.R(BRICK[4], a + i + 1, b + 11, 2, 4); }
  tiles(p, cx - hw - 3, cx + hw + 3, top + 4, 6, cx);
  for (const [dx, dy] of [[-8, 34], [8, 34], [0, 58], [-8, 82], [8, 82]]) { p.R(LINE, a + dx - 2, b + dy - 1, 5, 11); p.R('#ff9a4a', a + dx - 1, b + dy, 3, 9); p.R('#ffe08a', a + dx, b + dy + 2, 1, 6); }
  if (domed) { const w = hw - 3; p.R(LINE, a - w - 1, b - 9, w * 2 + 2, 10); p.R(BRICK[3], a - w, b - 8, w * 2, 8); for (let i = -w + 2; i < w - 2; i += 6) p.R('#ffb45a', a + i + 1, b - 6, 3, 5); for (let j = 0; j < 17; j++) { const u = j / 17, q = (w + 2) * Math.sqrt(1 - u * u); p.R(LINE, a - q - 1, b - 9 - j, q * 2 + 2, 1); for (let i = -q; i < q; i++) p.R(at(TILE, 1.4 + i / w * 2 + (Math.floor((i / w + 1) * 5) % 2) * 0.5), a + i, b - 9 - j); } p.P(SNOW[6], [[a - 5, b - 23], [a + 1, b - 27], [a + 13, b - 17], [a + 5, b - 20]]); p.R('#ffd75e', a, b - 32, 1, 7); }
  merlons(p, cx - hw - 4, cx + hw + 4, top + 1);
}
// a ragged edge from x0 to x1, for anything that broke
const ragged = (x0, x1, y, amp, seed) => { const o = []; for (let x = x0, i = 0; x <= x1; x += 4, i++) o.push([x, y + (hash(i, seed) - 0.5) * amp]); return o; };

export function cityParts(S) {
  TOWERS.forEach((cx, i) => {
    const top = i ? 88 : 84, hw = 19;
    canvasTex(S, 'siege_tower_' + i, WW, WH, p => tower(p, cx, top, hw, i === 1));
    // the same tower with its top gone: a broken stump, beams sticking out, snow and rubble
    canvasTex(S, 'siege_stump_' + i, WW, WH, p => {
      p.c.drawImage(S.textures.get('siege_tower_' + i).getSourceImage(), 0, 0);
      const cut = 152, edge = ragged(cx - 28, cx + 28, cut, 17, i + 4), [a] = L(cx, 0), up = edge.map(([x, y]) => L(x, y));
      p.c.globalCompositeOperation = 'destination-out'; p.P('#000', [[0, 0], ...(i ? [[WW, 0]] : [[80, 0]]), ...up.slice().reverse()].map(([x, y]) => [i ? Math.max(x, a - 30) : x, y])); p.c.globalCompositeOperation = 'source-over';
      p.c.globalCompositeOperation = 'source-atop'; for (let k = 1; k < up.length; k++) { const [x, y] = up[k - 1]; p.R('#22183c', x, y - 6, 5, 10); p.R(BRICK[6], x, y + 3, 4, 2); p.R(BRICK[1], x, y + 8, 4, 1); } p.c.globalCompositeOperation = 'source-over';
      for (const [dx, h, q] of [[-9, 20, -5], [2, 15, 4], [10, 22, 7]]) { const y = cut - WY; p.P(LINE, [[a + dx - 2, y + 6], [a + dx + q - 2, y - h], [a + dx + q + 2, y - h - 2], [a + dx + 3, y + 6]]); p.P(WOOD[2], [[a + dx - 1, y + 5], [a + dx + q - 1, y - h + 1], [a + dx + q + 1, y - h], [a + dx + 2, y + 5]]); }
    });
  });
  // the wall between the towers and the great gate house
  canvasTex(S, 'siege_wall0', WW, WH, p => {
    for (const [x0, x1, s] of [[358, 432, 1], [504, 576, 2]]) {
      masonry(p, x0, PARAPET, x1, BASE + 1, s, x => { const b = (x - x0 + 6) % 24; return b < 7 ? (b < 1 ? -1.4 : b > 5 ? 1.2 : 0.5) : b < 10 ? -1.1 : -0.35; });
      const [a, b] = L(x0, PARAPET); p.R(LINE, a, b - 1, x1 - x0, 1); p.R(BRICK[5], a, b, x1 - x0, 1);
      tiles(p, x0, x1, 119, 5, s); merlons(p, x0 + 3, x1 - 2, PARAPET);
      for (let x = x0 + 16; x < x1 - 6; x += 24) { const [q, w] = L(x, 140); p.R(LINE, q - 1, w - 1, 5, 12); p.R('#ff9a4a', q, w, 3, 10); p.R('#ffe08a', q + 1, w + 3, 1, 6); }
    }
    // the gate house: a tall frame of blue tile round a pointed arch
    const [a, b] = L(GATE.x, 0); p.R(LINE, a - 39, b + 87, 78, BASE - 86);
    masonry(p, GATE.x - 38, 88, GATE.x + 38, BASE + 1, 5, x => { const t = (x - GATE.x) / 38; return t * 0.8 + (t > 0.95 ? 1.2 : 0) + (Math.abs(t) > 0.8 ? 0.5 : -0.2); });
    tiles(p, GATE.x - 31, GATE.x + 31, 95, 8, 9);
    for (const q of [-1, 1]) for (let y = 103; y < BASE - 6; y++) { const [x, yy] = L(GATE.x + q * 28 - 3, y); for (let i = 0; i < 6; i++) p.R((i + y) % 6 === 0 ? '#ffe6b0' : (i - y + 600) % 6 === 0 ? TILE[3] : TILE[1], x + i, yy); p.R(LINE, x - 1, yy); p.R(LINE, x + 6, yy); }
    const arch = (hw, y0) => { const o = []; for (let i = 0; i <= 12; i++) { const t = i / 12; o.push([a - hw + hw * Math.pow(t, 1.5), b + y0 + 22 * (1 - Math.pow(t, 0.62))]); } return [[a - hw, b + BASE], ...o, ...o.slice().reverse().map(([x, y]) => [2 * a - x, y]), [a + hw, b + BASE]]; };
    p.P(LINE, arch(24, 107)); p.P(TILE[2], arch(23, 108)); p.P(TILE[0], arch(21, 110)); p.P('#2a1f48', arch(20, 112));
    for (let i = 0; i < 26; i++) { const x = (hash(i, 1) - 0.5) * 30, y = 118 + hash(i, 2) * 14; p.R(i % 3 ? TILE[1] : '#ffd98a', a + x, b + y, 2, 1); }
    p.A('#ff9a4a', 0.3, a - 19, b + 124, 38, 14); p.R(LINE, a - 20, b + GATE.top - 3, 40, 4); p.R(WOOD[3], a - 20, b + GATE.top - 2, 40, 2);
    p.P('#ffb45a', [[a, b + 90], [a + 2, b + 92], [a, b + 94], [a - 2, b + 92]]);
    merlons(p, GATE.x - 38, GATE.x + 38, 88, 8, 6, 9);
  });
  const t = S.textures.exists('siege_wall') ? S.textures.get('siege_wall') : S.textures.createCanvas('siege_wall', WW, WH);
  t.getContext().clearRect(0, 0, WW, WH); t.getContext().drawImage(S.textures.get('siege_wall0').getSourceImage(), 0, 0); t.refresh();

  // the gate: sound, cracked, hanging; and what is behind it once it is down
  for (let k = 0; k < 3; k++) canvasTex(S, 'siege_gate_' + k, 42, BASE - GATE.top + 2, (p, W, H) => {
    const { R, P } = p;
    for (const q of [0, 1]) {
      const x = 2 + q * 19, drop = k === 2 ? (q ? 4 : 0) : 0; R(LINE, x - 1, drop, 20, H);
      for (let i = 0; i < 18; i++) for (let j = drop; j < H - 1; j++) R(at(WOOD, 1.9 + (i % 6 === 5 ? -1.6 : i % 6 === 0 ? 0.9 : 0) + (noise(i * 3 + q * 60, j * 0.5, 5) - 0.5) * 1.7 - j / H * 0.6), x + i, j);
      for (const y of [6, 26, 46, 62]) { R(LINE, x, y + drop - 1, 18, 6); R('#6e6488', x, y + drop, 18, 4); R('#a79ab8', x, y + drop, 18, 1); for (let i = 2; i < 18; i += 5) { R('#ffd98a', x + i, y + drop + 1, 2, 2); } }
    }
    R(LINE, 20, 0, 2, H); P(LINE, [[15, 33], [27, 33], [27, 41], [15, 41]]); R('#c8902e', 16, 34, 10, 6); R('#ffe08a', 16, 34, 10, 1);
    if (k) { const cr = pts => { for (let i = 1; i < pts.length; i++) for (let t = 0; t <= 1; t += 0.05) { const x = pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * t, y = pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * t; R('#ffb45a', x, y, 1, 1); R(LINE, x + 1, y, 2, 2); } }; cr([[4, 10], [12, 22], [8, 34], [19, 48]]); cr([[36, 12], [28, 24], [34, 40], [25, 60]]); P(LINE, [[8, 16], [15, 18], [13, 27], [7, 24]]); P('#ff9a4a', [[9, 18], [13, 19], [12, 25], [9, 23]]); }
    if (k > 1) { for (const [x, y, w, h] of [[3, 40, 9, 17], [26, 14, 11, 14], [28, 48, 7, 12]]) { P(LINE, [[x, y + 3], [x + w * 0.5, y], [x + w, y + 2], [x + w - 1, y + h], [x + w * 0.4, y + h - 2], [x + 1, y + h]]); P('#ffa050', [[x + 1, y + 4], [x + w * 0.5, y + 2], [x + w - 1, y + 4], [x + w - 2, y + h - 2], [x + 2, y + h - 2]]); P('#ffdc80', [[x + 3, y + 6], [x + w - 3, y + 6], [x + w - 3, y + h - 4], [x + 3, y + h - 4]]); } }
  });
  canvasTex(S, 'siege_open', 42, BASE - GATE.top + 2, (p, W, H) => {      // a street inside, in morning light
    const { R, E, P } = p; for (let j = 0; j < H; j++) R(at(['#ffcf90', '#ffdc9c', '#ffe8b4', '#fff2cc', '#f6d8a8', '#e0b490'], j / H * 5.4), 1, j, 40, 1);
    E('#5fb8b8', 21, 30, 8, 9); E('#a8e6da', 23, 27, 4, 5); R('#c8902e', 21, 17, 1, 5); R('#d8a080', 12, 32, 18, 22); R('#f0c49c', 26, 32, 4, 22); R('#8a5470', 18, 40, 7, 14); P('#8a5470', [[18, 40], [21.5, 35], [25, 40]]);
    P('#b0708a', [[1, H], [1, 16], [9, 22], [12, 50], [7, H]]); P('#8a5080', [[1, H], [1, 16], [4, 18], [5, H]]); P('#c88894', [[41, H], [41, 16], [33, 22], [30, 50], [35, H]]); for (const [x, y] of [[4, 28], [8, 36], [36, 28], [34, 40], [5, 46]]) R('#fff2c0', x, y, 2, 5);
    for (let i = 0; i < 5; i++) R(i % 2 ? '#d8a890' : '#fbe4c4', 12 - i * 1.6, 54 + i * 3.6, 18 + i * 3.2, 3); R(LINE, 0, 0, 1, H); R(LINE, 41, 0, 1, H);
  });
}

// ---------- damage ----------
// d: { x, y, r, kind, seed, patched }. kind 'gap' tears the wall open from the top, 'hole' punches in.
export function paintWall(S, list) {
  const t = S.textures.get('siege_wall'), c = t.getContext(), p = painter(c);
  c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, WW, WH); c.drawImage(S.textures.get('siege_wall0').getSourceImage(), 0, 0);
  for (const d of list) crack(p, d);
  for (const d of list) if (d.kind === 'gap') gap(p, d); else hole(p, d);
  for (const d of list) if (d.patched) planks(p, d);
  t.refresh();
}
function crack(p, d) {
  p.c.globalCompositeOperation = 'source-atop';
  for (let k = 0; k < 7; k++) { let [x, y] = L(d.x, d.y), a = k * 0.9 + hash(k, d.seed) * 0.8; for (let i = 0; i < 9 + hash(k, d.seed + 9) * d.r; i++) { a += (hash(i, k + d.seed) - 0.5) * 1.1; x += Math.cos(a) * 1.7; y += Math.sin(a) * 1.7; p.R('#1c1434', x, y, i < 9 ? 2 : 1, 1); if (i % 3 === 0) p.R(BRICK[6], x, y + 1); } }
  p.c.globalCompositeOperation = 'source-over';
}
function gap(p, d) {
  const w = d.r, bot = d.y, side = (k, s) => { const o = []; for (let i = 0; i <= 8; i++) { const t = i / 8; o.push([d.x + s * (k + w * (1 - t * t * 0.75) + (hash(i, d.seed + s) - 0.5) * 7), 96 + (bot - 96) * t]); } return o; };
  const shape = k => [...side(k, -1), ...side(k, 1).reverse()].map(([x, y]) => L(x, y));
  p.c.globalCompositeOperation = 'source-atop'; p.P(BRICK[6], shape(4)); p.P(BRICK[1], shape(3)); 
  for (const [x, y] of shape(2)) { p.R(BRICK[4], x - 3, y, 6, 2); p.R(BRICK[0], x - 3, y + 2, 6, 1); }
  p.c.globalCompositeOperation = 'destination-out'; p.P('#000', shape(0)); p.c.globalCompositeOperation = 'source-over';
  const [x, y] = L(d.x, bot); for (let i = 0; i < 9; i++) { const q = x + (hash(i, d.seed) - 0.5) * w * 1.5, v = y + 1 - hash(i, d.seed + 2) * 6; p.R(LINE, q - 1, v - 1, 7, 5); p.R(at(BRICK, 2 + hash(i, 3) * 3), q, v, 5, 3); p.R(BRICK[6], q, v, 5, 1); }
}
function hole(p, d) {
  const ring = k => Array.from({ length: 14 }, (_, i) => { const a = i / 14 * 6.283, q = (d.r + k) * (0.72 + hash(i, d.seed) * 0.42); return L(d.x + Math.cos(a) * q, d.y + Math.sin(a) * q * 0.9); });
  p.c.globalCompositeOperation = 'source-atop'; p.P(BRICK[6], ring(3)); p.P(BRICK[1], ring(1.5)); p.P('#160f2c', ring(0)); p.P('#3a2448', ring(-4)); p.c.globalCompositeOperation = 'source-over';
  const [x, y] = L(d.x, d.y); p.A('#ff9a4a', 0.5, x - 3, y, 6, d.r * 0.4); for (let i = 0; i < 5; i++) { p.R(LINE, x - d.r * 0.6 + i * d.r * 0.28 - 1, y + d.r * 0.44 - 1, 6, 4); p.R(at(BRICK, 3 + i % 3), x - d.r * 0.6 + i * d.r * 0.28, y + d.r * 0.44, 4, 2); }
}
function planks(p, d) {
  const w = d.r + 7, y0 = d.kind === 'gap' ? 106 : d.y - d.r, y1 = d.y + (d.kind === 'gap' ? 4 : d.r);
  for (let y = y0, i = 0; y < y1; y += 8, i++) { const s = (hash(i, d.seed) - 0.5) * 7, [x, v] = L(d.x - w + (hash(i, 5) - 0.5) * 5, y); p.P(LINE, [[x - 1, v - 1 + s], [x + w * 2 + 1, v - 1 - s], [x + w * 2 + 1, v + 7 - s], [x - 1, v + 7 + s]]); p.P(WOOD[3], [[x, v + s], [x + w * 2, v - s], [x + w * 2, v + 6 - s], [x, v + 6 + s]]); p.P(WOOD[5], [[x, v + s], [x + w * 2, v - s], [x + w * 2, v + 1 - s], [x, v + 1 + s]]); p.R('#efe6f4', x + 2, v + 2 + s * 0.8, 2, 2); p.R('#efe6f4', x + w * 2 - 4, v + 2 - s * 0.8, 2, 2); }
}

// ---------- the engine ----------
export const armAt = th => { const a = th * Math.PI / 180; return [PIVOT[0] + Math.cos(a) * ARM, PIVOT[1] + Math.sin(a) * ARM]; };
export const TREB_X = PIVOT[0] - 64, TREB_Y = PIVOT[1] - 60;
function engineTex(S) {
  const beam = (p, x0, y0, x1, y1, w, ramp = WOOD, k = 0) => { const a = Math.atan2(y1 - y0, x1 - x0), u = -Math.sin(a), v = Math.cos(a), q = (s, e) => [[x0 + u * s, y0 + v * s], [x1 + u * s, y1 + v * s], [x1 + u * e, y1 + v * e], [x0 + u * e, y0 + v * e]]; p.P(LINE, q(-w / 2 - 1, w / 2 + 1)); p.P(ramp[2 + k], q(-w / 2, w / 2)); p.P(ramp[4 + k], q(v > 0 ? -w / 2 : w / 2, v > 0 ? -w / 2 + 1.3 : w / 2 - 1.3)); p.P(ramp[1 + k], q(v > 0 ? w / 2 - 1.2 : -w / 2 + 1.2, v > 0 ? w / 2 : -w / 2)); };
  const G = LANE - 6 - TREB_Y, X = 64, Y = 60;
  canvasTex(S, 'siege_frame', 128, 134, p => {
    p.A('#2c2c66', 0.4, 22, G - 1, 86, 5);
    beam(p, X - 22, G - 6, X + 4, Y - 2, 4, WOOD, -1); beam(p, X + 30, G - 6, X + 4, Y - 2, 4, WOOD, -1);
    beam(p, 20, G - 3, 108, G - 3, 7); beam(p, X - 27, G - 4, X, Y, 6); beam(p, X + 27, G - 4, X, Y, 6); beam(p, X - 15, G - 28, X + 15, G - 28, 4);
    for (const x of [28, 100]) { p.E(LINE, x, G - 1, 8.4, 8.4); p.E(WOOD[2], x, G - 1, 7.4, 7.4); p.E(WOOD[4], x + 1, G - 2, 5.6, 5.6); p.E(WOOD[2], x, G - 1, 4.6, 4.6); p.R(LINE, x - 6, G - 1, 12, 1); p.R(LINE, x, G - 7, 1, 12); p.E('#ffd98a', x, G - 1, 1.8, 1.8); }
    for (let i = 0; i < 5; i++) { p.R('#f2e0c0', X - 20 + i * 1.2, G - 30 + i * 1.5, 5, 1); p.R('#f2e0c0', X + 14 - i * 0.6, G - 30 + i * 1.5, 5, 1); }
    p.R(SNOW[6], 24, G - 8, 34, 2); p.R(SNOW[6], 70, G - 8, 22, 2);
    p.E(LINE, X, Y, 5.6, 5.6); p.E('#8a7a98', X, Y, 4.6, 4.6); p.E('#ffd98a', X + 0.6, Y - 0.6, 2, 2);
  });
  for (let i = 0; i < ARMS; i++) canvasTex(S, 'siege_arm_' + i, 128, 134, p => {
    const a = (ARM0 + (ARM1 - ARM0) * i / (ARMS - 1)) * Math.PI / 180, u = Math.cos(a), v = Math.sin(a), sx = X - u * 19, sy = Y - v * 19;
    beam(p, sx, sy, X + u * ARM, Y + v * ARM, 5); for (const k of [0.3, 0.55, 0.8]) p.E('#f2e0c0', X + u * ARM * k, Y + v * ARM * k, 2.4, 2.4); p.E('#c8902e', X + u * ARM, Y + v * ARM, 2.4, 2.4);
    p.R(LINE, sx - 1, sy, 3, 7); p.R(LINE, sx - 11, sy + 5, 22, 19); p.R(WOOD[2], sx - 10, sy + 6, 20, 17); p.R(WOOD[4], sx - 10, sy + 6, 20, 2); p.R(WOOD[1], sx - 10, sy + 13, 20, 1); p.R(WOOD[1], sx - 10, sy + 18, 20, 1); p.R('#8a7a98', sx - 10, sy + 6, 3, 17); p.R('#8a7a98', sx + 7, sy + 6, 3, 17); for (let q = -6; q < 7; q += 4) p.E('#a79ab8', sx + q, sy + 5, 2.6, 2);
    p.E(LINE, X, Y, 3.6, 3.6); p.E('#ffd98a', X, Y, 2.4, 2.4);
  });
}

// ---------- small things and people ----------
export const RIDERS = [['siege_m0', 'black'], ['siege_m1', 'grey'], ['siege_m2', 'dun']], CREW = ['siege_c0', 'siege_c1'], GUARDS = ['siege_g0', 'siege_g1', 'siege_g2'];
export function propTex(S) {
  engineTex(S);
  for (const coat of ['bay', 'black', 'grey', 'dun']) for (let f = 0; f < HORSE_FRAMES; f++) {
    if (S.textures.exists(horseKey(coat, 'side', f))) continue;
    const art = drawHorse('side', f, coat);
    for (const top of [false, true]) { const t = S.textures.createCanvas(horseKey(coat, 'side', f, top), art.w, art.h), c = t.getContext(), im = c.createImageData(art.w, art.h); im.data.set(top ? art.top : art.base); c.putImageData(im, 0, 0); t.refresh(); }
  }
  canvasTex(S, 'siege_stone', 15, 15, p => { p.E(LINE, 7.5, 7.5, 7.4, 7.4); p.E('#635a80', 7.5, 7.5, 6.4, 6.4); p.E('#9488a6', 8.4, 6.4, 4.6, 4.4); p.E('#e6d2d4', 9.4, 5, 2.2, 1.8); p.R('#40385e', 4, 9, 4, 1); p.R('#40385e', 7, 10, 1, 2); });
  canvasTex(S, 'siege_chunk', 7, 6, p => { p.R('#8c8c8c', 0, 0, 7, 6); p.R('#ffffff', 1, 0, 6, 4); p.R('#b8b8b8', 1, 4, 5, 1); });
  canvasTex(S, 'siege_dust', 30, 26, p => { for (const [x, y, q, a] of [[10, 15, 9, 0.5], [19, 14, 10, 0.5], [15, 9, 8, 0.5], [13, 11, 6, 0.6], [20, 10, 5, 0.6]]) p.E('#ffffff', x, y, q, q * 0.85, a); });
  canvasTex(S, 'siege_glow', 120, 80, p => { for (let i = 10; i > 0; i--) p.E('#ff9a4a', 60, 40, i * 6, i * 4, 0.045); });
  canvasTex(S, 'siege_dawn', 480, 200, p => { for (let i = 12; i > 0; i--) p.E('#ffc070', 330, 130, i * 34, i * 15, 0.06); });
  const ring = (key, w, h, col, t) => canvasTex(S, key, w, h, p => { const c = p.c; p.E(col, w / 2, h / 2, w / 2 - 0.5, h / 2 - 0.5); c.globalCompositeOperation = 'destination-out'; p.E('#000', w / 2, h / 2, w / 2 - t, h / 2 - t * Math.min(1, h / w * 1.4)); c.globalCompositeOperation = 'source-over'; });
  ring('siege_spot', 76, 18, '#ffe6a0', 3); ring('siege_mark0', 46, 16, '#ff5a3a', 3.4);
  canvasTex(S, 'siege_mark', 46, 16, p => { p.E('#ff7a3a', 23, 8, 22, 7, 0.4); p.c.drawImage(S.textures.get('siege_mark0').getSourceImage(), 0, 0); p.E('#ffe08a', 23, 8, 5, 1.8); });
  canvasTex(S, 'siege_dot', 7, 7, p => { p.E(LINE, 3.5, 3.5, 3.4, 3.4); p.E('#ffffff', 3.5, 3.5, 2.4, 2.4); });
  canvasTex(S, 'siege_aim', 41, 41, p => { const ringAt = (q, t, col) => { for (let a = 0; a < 6.283; a += 0.02) for (let k = 0; k < t; k++) p.R(col, 20 + Math.cos(a) * (q - k), 20 + Math.sin(a) * (q - k)); }; ringAt(19, 4, LINE); ringAt(18, 2, '#ffd75e'); ringAt(9, 4, LINE); ringAt(8, 2, '#ff6a4a'); for (const [x, y, w, h] of [[19, 0, 3, 6], [19, 35, 3, 6], [0, 19, 6, 3], [35, 19, 6, 3]]) p.R('#fff6c8', x, y, w, h); p.R('#fff6c8', 19, 19, 3, 3); });
  canvasTex(S, 'siege_sight', 27, 27, p => { for (let a = 0; a < 6.283; a += 0.03) { for (const q of [12.4, 9.6]) p.R(LINE, 13 + Math.cos(a) * q, 13 + Math.sin(a) * q); for (const q of [11.6, 10.6]) p.R('#8df4ff', 13 + Math.cos(a) * q, 13 + Math.sin(a) * q); } p.R(LINE, 11, 11, 5, 5); p.R('#ffffff', 12, 12, 3, 3); });
  const disc = (p, x, y) => { p.E(LINE, x, y, 12, 12); p.E('#e8dcc8', x, y, 11, 11); p.E('#c8382e', x, y, 8.4, 8.4); p.E('#f6e8d0', x, y, 5.6, 5.6); p.E('#ffcf50', x, y, 3, 3); p.E('#fff4c0', x + 0.6, y - 0.8, 1.2, 1.2); for (let a = 0; a < 6; a++) p.R('#7a6a88', x + Math.cos(a * 1.047) * 9.6 - 0.5, y + Math.sin(a * 1.047) * 9.6 - 0.5, 2, 2); };
  canvasTex(S, 'siege_disc', 25, 25, p => disc(p, 12.5, 12.5));
  canvasTex(S, 'siege_pole', 25, 70, p => { p.R(LINE, 10, 20, 5, 50); p.R(WOOD[4], 11, 20, 2, 50); p.R(WOOD[2], 13, 20, 1, 50); disc(p, 12.5, 12.5); });
  canvasTex(S, 'siege_arrow', 19, 7, p => { p.R(LINE, 1, 2, 15, 3); p.R('#e8c890', 1, 3, 13, 1); p.R('#ffffff', 0, 1, 3, 1); p.R('#ffffff', 0, 5, 3, 1); p.E('#ff8a3a', 15, 3.5, 3.6, 3); p.E('#ffe08a', 15, 3.5, 2, 1.6); });
  canvasTex(S, 'siege_pot', 13, 15, p => { p.E(LINE, 6.5, 9, 6.4, 5.8); p.E('#a04a34', 6.5, 9, 5.4, 4.8); p.E('#e08a58', 7.6, 7.6, 2.6, 2); p.R(LINE, 3, 2, 7, 4); p.R('#c86a44', 4, 3, 5, 2); p.E('#ffb040', 6.5, 2, 2.6, 2.2); });
  for (let f = 0; f < 4; f++) {
    canvasTex(S, 'siege_flame_' + f, 20, 26, p => { const w = [0, 1.6, 0, -1.6][f], h = [21, 24, 19, 23][f]; p.P('#e0482e', [[2, 25], [1, 17], [5 + w, 25 - h * 0.62], [10 + w, 25 - h], [14 - w, 25 - h * 0.66], [19, 16], [18, 25]]); p.P('#ff9a3a', [[4, 25], [4, 18], [9 + w, 25 - h * 0.74], [15, 17], [16, 25]]); p.P('#ffe48a', [[7, 25], [7, 20], [10 + w * 0.5, 25 - h * 0.44], [13, 20], [13, 25]]); });
    for (const [n, a, b] of [['red', '#c8342c', '#ffd75e'], ['blue', '#2f62b0', '#e8f0ff'], ['city', '#1f8a96', '#fff0c8'], ['white', '#f4f0f4', '#ffffff']]) canvasTex(S, `siege_flag_${n}_${f}`, 36, 46, p => {
      const long = n === 'white' ? 17 : 26; p.R(LINE, 1, 0, 4, 46); p.R(WOOD[4], 2, 1, 2, 45); p.R('#ffd75e', 1, 0, 4, 2);
      for (let x = 0; x < long; x++) { const y = 4 + Math.sin(x / 4.2 - f * 1.571) * (x / long) * 2.6, h = 14 - (n === 'white' ? 2 : Math.max(0, x - long + 8) * 0.9), lit = Math.cos(x / 4.2 - f * 1.571); p.R(LINE, 5 + x, y - 1, 1, h + 2); p.R(lit > 0.3 ? sh(a, 0.5) : lit < -0.4 ? sh(a, -0.6) : a, 5 + x, y, 1, h); if (n !== 'white') { p.R(b, 5 + x, y + 1, 1, 1); p.R(b, 5 + x, y + h - 2, 1, 1); if (Math.abs(x - 10) < 3.2) { const q = Math.sqrt(10 - (x - 10) ** 2) || 1; p.R(b, 5 + x, y + 7 - q, 1, q * 2); } } }
    });
  }
  // the horse-tail standard of the khan
  canvasTex(S, 'siege_tug', 21, 62, p => { p.R(LINE, 9, 0, 4, 62); p.R(WOOD[4], 10, 6, 2, 56); p.P('#ffd75e', [[11, 0], [14, 7], [8, 7]]); p.R(LINE, 1, 9, 19, 4); p.R('#c8902e', 2, 10, 17, 2); p.R('#ffe08a', 2, 10, 17, 1); for (let i = 0; i < 17; i++) { const h = 13 + hash(i, 3) * 9 - Math.abs(i - 8) * 0.4; p.R(at(['#1e1830', '#352b48', '#54466a'], hash(i, 8) * 3 - 0.3), 2 + i, 13, 1, h); } });
  canvasTex(S, 'siege_heap', 74, 24, p => { p.A('#2c2c66', 0.4, 4, 19, 66, 5); for (let i = 0; i < 40; i++) { const k = i / 40, x = 37 + (hash(i, 1) - 0.5) * 62 * (1 - k * 0.72), y = 20 - k * 13 - hash(i, 2) * 3, s = 3 + hash(i, 4) * 4; p.R(LINE, x - s / 2 - 1, y - 1, s + 3, s * 0.7 + 3); p.R(at(BRICK, 2 + hash(i, 5) * 3), x - s / 2, y, s + 1, s * 0.7 + 1); p.R(BRICK[6], x - s / 2, y, s + 1, 1); if (i % 5 === 0) p.R(TILE[2], x, y + 1, 2, 2); if (i % 4 === 0) p.R(SNOW[6], x - 2, y - 1, 5, 1); } });
  canvasTex(S, 'siege_drift', 60, 26, p => { p.E(LINE, 30, 24, 29, 21); p.R('#000', 0, 0, 0, 0); p.E(SNOW[3], 30, 24, 28, 20); p.E(SNOW[5], 34, 22, 21, 16); p.E(SNOW[7], 39, 15, 11, 6); });
  canvasTex(S, 'siege_near', 150, 40, p => { const r = rng(3); for (let x = 0; x < 150; x++) { const h = 24 * Math.pow(Math.max(0, 1 - x / 150), 1.3) + 2.5 * Math.sin(x / 9) * (1 - x / 150); p.R('#4a5694', x, 40 - h, 1, h); p.R('#a9acd8', x, 40 - h, 1, 2); p.R('#f4dfe6', x, 40 - h, 1, 1); } for (let i = 0; i < 11; i++) { const x = 4 + r() * 60, h = 14 + r() * 16; p.P('#1e2150', [[x, 38], [x + (r() - 0.4) * 10, 38 - h], [x + 2, 38]]); } });
  canvasTex(S, 'siege_brick', 9, 7, p => { p.R(LINE, 0, 0, 9, 7); p.R('#c08088', 1, 1, 7, 5); p.R('#f2c8ae', 1, 1, 7, 1); p.R('#825a84', 1, 5, 7, 1); });
  canvasTex(S, 'siege_brick0', 9, 7, p => { p.R('#120a18', 0, 0, 9, 7); p.R('#ffd75e', 1, 1, 7, 5); p.R('#fff6c0', 1, 1, 7, 1); p.R('#c8902e', 1, 5, 7, 1); });
  // people
  const m = { skin: 'brown', hat: 'fur', boots: '#2a1c18', legs: '#3a3a52', hair: '#1e1a24' };
  makePerson(S, 'siege_m0', { ...m, tunic: '#a8342c', sash: '#ffd75e', moustache: '#1e1a24', item: 'bow' }); makePerson(S, 'siege_m1', { ...m, tunic: '#2f62a8', sash: '#e8b84a', item: 'bow' }); makePerson(S, 'siege_m2', { ...m, tunic: '#8a5a2e', sash: '#c8342c', beard: '#1e1a24', item: 'bow' });
  makePerson(S, 'siege_c0', { skin: 'fair', robe: '#2f7a7a', hat: 'topknot', hair: '#1e1a24', sash: '#e8b84a', moustache: '#1e1a24', item: 'scroll' }); makePerson(S, 'siege_c1', { skin: 'tan', robe: '#7a5a9a', hat: 'turban', hatCol: '#f1ece0', beard: '#2a1c18', sash: '#e8b84a', item: 'hammer' });
  const g = { skin: 'tan', legs: '#3a3a52' };
  makePerson(S, 'siege_g0', { ...g, tunic: '#1f7f8c', hat: 'helmet', moustache: '#2a1c18', item: 'staff' }); makePerson(S, 'siege_g1', { ...g, tunic: '#c8783a', hat: 'turban', hatCol: '#f1ece0', beard: '#2a1c18', item: 'bow' }); makePerson(S, 'siege_g2', { ...g, tunic: '#7a3f6a', hat: 'turban', hatCol: '#e8b84a', item: 'staff' });
}

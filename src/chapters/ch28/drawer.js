// Chapter 28's boss, the Border Drawer. A tidy clerk made of folded maps who
// cuts peoples apart "for convenience". The fight is on a huge printed map
// spread on a dark wooden table in a lamp-lit colonial office at night.
//
// Hardening Borders: the Drawer rules a red line across the map, then inks it
// and drops props along it. Colonial anchors (a road, a railway, a school:
// square, navy and steel) and village things (a well, a shrine: round, earth
// and green). The ink stays soft for 6 seconds. Break every anchor in time and
// the ink washes away, splashes the Drawer and opens its pen, the weak point.
// Leave one standing and the line hardens into a wall that blocks heroes and
// shots, always with a gap. Breaking a village thing costs you a heart and does
// nothing else (the first hit only warns you).
//  1 Hardening Borders: one line at a time. Pins and ruler sweeps.
//  2 Divide and Rule: two lines at once, and a favored third of the map where
//    its shots come faster and in bigger fans. Map sheets too.
//  3 Partition: one line straight through the middle with three anchors at
//    once. Ink rain. Break all three and hit the pen until it snaps.
// History (Stearns ch28, chapter28-text.txt): colonial boundaries were
// arbitrary and some "cut peoples apart", like the Kurds and the Somalis
// (~1599-1615). The colonizers' roads and railways, marketing systems and
// schools "hardened the unnatural boundaries" (~1642-1656). Divide and rule:
// the Tutsi minority was "much favored by first the Belgians and later the
// French" (~1368-1414). Pakistan split from India in 1947 amid bloodshed (~298).
// Design: docs/boss-designs/ch28.md (on the boss-designs branch).
// 1 to 4 players (src/fight/team.js): every computer draws the same lines in the
// same order, and anchor hits add up across the team (each anchor needs 2 hits
// alone, one more for each extra hero). Phases are won by damage to the pen.

import { W, H } from '../../config.js';
import { rect, poly, oval, blob, curve, stroke, rnd, mix, onto } from '../../core/anime.js';
import { txt, burst, floatText } from '../../core/ui.js';
import { sfx } from '../../core/sfx.js';

// The paper's corners on the table, and the room the heroes have on it.
const MAP = { x0: 16, y0: 34, x1: 464, y1: 258 };
const FLOOR = { top: 120, bottom: 250 };
const LIGHT = { x: 176, y: 118 };   // the middle of the lamp's pool

const PAPER = { base: '#e2c995', lite: '#ecd8aa', dark: '#d2b47c', edge: '#b89058', crease: '#c4a674' };
const SEPIA = '#8a6a44', SEPIA_LT = '#a88a60';
const RIVER = { body: '#6f8fa2', lite: '#9cb4c0', dark: '#4e6e84' };
const INK = { core: '#0e1226', body: '#1a2040', sheen: '#34408a', hi: '#8c9ce0', bleed: '#7a7c94' };
// colonial things: square, navy, slate and steel. village things: round, earth and leaf.
const NAVY = { top: '#3c4c74', front: '#222c48', trim: '#c8d4ec', deep: '#141a30' };
const STEEL = { base: '#8a92a2', lite: '#c8d0dc', dark: '#4a5262', hi: '#eef2f8' };
const EARTH = { grass: '#7a9a44', lite: '#a8bc5c', side: '#6a4628', deep: '#43301c' };

// ---------------------------------------------------------------- painting

// Light falls off from the lamp's pool into a cool, dark night at the corners.
// Done per pixel in steps with a dither, so it stays pixel art.
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function grade(c, w, h) {
  const d = c.getImageData(0, 0, w, h), a = d.data;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const dx = (x - LIGHT.x) / 320, dy = (y - LIGHT.y) / 200, k = Math.sqrt(dx * dx + dy * dy);
    let L = 1.1 - k * k * 0.62;
    L = Math.max(0.24, Math.min(1.08, L));
    const step = 0.07, q = (L / step) + (BAYER[(y % 4) * 4 + (x % 4)] / 16 - 0.5);
    L = Math.round(q) * step;
    const i = (y * w + x) * 4, warm = Math.max(0, L - 0.55);
    // shadows lean blue-violet, the lit middle leans amber
    a[i] = Math.min(255, a[i] * L + 14 * (1 - L) + warm * 26);
    a[i + 1] = Math.min(255, a[i + 1] * L * 0.97 + 10 * (1 - L) + warm * 12);
    a[i + 2] = Math.min(255, a[i + 2] * L * 0.86 + 34 * (1 - L));
  }
  c.putImageData(d, 0, 0);
}

// a slightly uneven edge for the paper, so it is not a ruled box
function paperEdge() {
  const { x0, y0, x1, y1 } = MAP, r = rnd(21), pts = [];
  for (let x = x0; x < x1; x += 12) pts.push([x, y0 + (r() - 0.5) * 2]);
  for (let y = y0; y < y1; y += 12) pts.push([x1 + (r() - 0.5) * 2, y]);
  for (let x = x1; x > x0; x -= 12) pts.push([x, y1 + (r() - 0.5) * 2]);
  for (let y = y1; y > y0; y -= 12) pts.push([x0 + (r() - 0.5) * 2, y]);
  return pts;
}

function paintWood(c) {
  const r = rnd(7);
  rect(c, '#3a2216', 0, 0, W, H);
  for (let y = 0; y < H; y += 26) {
    const tone = ['#3e2418', '#36200f', '#422819'][(y / 26) % 3];
    rect(c, tone, 0, y, W, 26);
    rect(c, '#1e100a', 0, y, W, 1);
    rect(c, '#5a3624', 0, y + 1, W, 1);
    for (let k = 0; k < 9; k++) {
      const gy = y + 3 + r() * 21, gx = r() * W, len = 30 + r() * 120;
      const pts = [];
      for (let t = 0; t <= len; t += 10) pts.push([gx + t, gy + Math.sin((gx + t) / 23 + k) * 1.4]);
      stroke(c, r() < 0.5 ? '#2a170e' : '#4c2e1e', pts, 1);
    }
    for (let k = 0; k < 2; k++) {   // knots
      const kx = r() * W, ky = y + 6 + r() * 14;
      oval(c, '#2a160c', kx, ky, 4, 2); oval(c, '#4a2c1c', kx, ky, 2, 1);
    }
  }
}

function paintPaper(c) {
  const { x0, y0, x1, y1 } = MAP, r = rnd(13), edge = paperEdge();
  // the paper's shadow on the wood (light from the upper left)
  c.globalAlpha = 0.55; poly(c, '#120806', edge.map(([x, y]) => [x + 4, y + 4])); c.globalAlpha = 1;
  poly(c, PAPER.edge, edge);
  onto(c, () => {
    rect(c, PAPER.dark, x0 + 3, y0 + 3, x1 - x0 - 6, y1 - y0 - 6);
    rect(c, PAPER.base, x0 + 6, y0 + 6, x1 - x0 - 12, y1 - y0 - 12);
    // folded into panels: each lies a little differently in the light
    const cols = [x0, 128, 240, 352, x1], rows = [y0, 108, 184, y1];
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) {
      const k = (i + j) % 2 ? 0.05 : -0.03;
      c.globalAlpha = Math.abs(k) * 4;
      rect(c, k > 0 ? PAPER.lite : PAPER.dark, cols[i] + 6, rows[j] + 6, cols[i + 1] - cols[i] - 12, rows[j + 1] - rows[j] - 12);
      c.globalAlpha = 1;
    }
    // mottling and foxing
    for (let n = 0; n < 900; n++) rect(c, r() < 0.5 ? PAPER.lite : PAPER.dark, x0 + r() * (x1 - x0), y0 + r() * (y1 - y0), 1 + r() * 3, 1);
    for (let n = 0; n < 14; n++) {
      const fx = x0 + r() * (x1 - x0), fy = y0 + r() * (y1 - y0), fr = 2 + r() * 6;
      c.globalAlpha = 0.25; oval(c, '#b88a50', fx, fy, fr, fr * 0.7); c.globalAlpha = 0.35; oval(c, '#a87840', fx + 1, fy, fr * 0.3, fr * 0.25); c.globalAlpha = 1;
    }
    // the fold creases: a dark side and a lit side
    for (const x of cols.slice(1, -1)) { rect(c, PAPER.crease, x, y0, 1, y1 - y0); rect(c, '#f2e2b8', x + 1, y0, 1, y1 - y0); }
    for (const y of rows.slice(1, -1)) { rect(c, PAPER.crease, x0, y, x1 - x0, 1); rect(c, '#f2e2b8', x0, y + 1, x1 - x0, 1); }
  });
}

// what is printed on the map: faint, so the fight reads on top of it
function paintPrint(c) {
  const { x0, y0, x1, y1 } = MAP, r = rnd(31);
  // hand-tinted lands of different peoples, which run across where lines will go
  for (const [col, pts] of [
    ['#b8c88a', [[40, 130], [120, 112], [210, 128], [230, 190], [160, 236], [60, 226]]],
    ['#dcae94', [[220, 118], [320, 104], [400, 124], [430, 190], [340, 230], [250, 206]]],
    ['#c4b4ba', [[330, 186], [440, 170], [452, 244], [360, 248]]],
    ['#d4c07c', [[40, 50], [150, 46], [170, 100], [60, 108]]],
  ]) { c.globalAlpha = 0.42; blob(c, col, pts); c.globalAlpha = 1; }
  // graticule
  for (let x = 68; x < x1 - 10; x += 56) for (let y = y0 + 12; y < y1 - 10; y += 4) if ((y >> 2) % 2) rect(c, '#c8ac7c', x, y, 1, 2);
  for (let y = 76; y < y1 - 10; y += 56) for (let x = x0 + 12; x < x1 - 10; x += 4) if ((x >> 2) % 2) rect(c, '#c8ac7c', x, y, 2, 1);
  // rivers: one big one and its branches
  const river = (pts, w0, w1) => {
    const p = curve(pts, false, 10);
    stroke(c, RIVER.lite, p.map(([x, y]) => [x - 1, y - 1]), w0 + 1, w1 + 1);
    stroke(c, RIVER.body, p, w0, w1);
    if (w1 > 2) stroke(c, RIVER.dark, p.map(([x, y]) => [x + 1, y + 1]), 1);
  };
  river([[470, 70], [420, 92], [380, 84], [330, 118], [300, 160], [250, 172], [200, 210], [150, 222], [90, 262]], 2, 5);
  river([[300, 160], [330, 196], [350, 240], [372, 262]], 1, 2);
  river([[330, 118], [306, 90], [290, 50]], 1, 2);
  river([[200, 210], [178, 170], [120, 150], [70, 156]], 1, 2);
  // hills as little hachured humps
  const hill = (hx, hy) => { for (let k = -5; k <= 5; k++) rect(c, SEPIA_LT, hx + k, hy - (5 - Math.abs(k)) * 0.8, 1, 1); for (let k = -3; k <= 3; k += 2) rect(c, SEPIA_LT, hx + k, hy - 2 + Math.abs(k) * 0.5, 1, 2); };
  for (const [hx, hy] of [[60, 70], [74, 66], [88, 72], [400, 52], [414, 58], [428, 50], [440, 214], [426, 222], [96, 196], [110, 200]]) hill(hx, hy);
  // woods: clusters of little printed trees
  const tree = (tx, ty) => { oval(c, '#8a8a52', tx, ty, 2, 2); rect(c, '#6a5a3a', tx, ty + 2, 1, 2); rect(c, '#a8a468', tx - 1, ty - 1, 1, 1); };
  for (const [wx, wy, n] of [[150, 64, 7], [370, 62, 6], [60, 168, 5], [212, 186, 6], [430, 130, 5], [300, 244, 5], [168, 110, 4]]) for (let k = 0; k < n; k++) tree(wx + (r() - 0.5) * 22, wy + (r() - 0.5) * 10);
  // fields: small hatched plots
  const field = (fx, fy, fw, fh, slant) => { for (let k = 0; k < fw; k += 3) stroke(c, '#a8a062', [[fx + k, fy], [fx + k + slant, fy + fh]], 1); stroke(c, SEPIA_LT, [[fx, fy], [fx + fw, fy], [fx + fw + slant, fy + fh], [fx + slant, fy + fh], [fx, fy]], 1); };
  for (const [fx, fy, fw, fh, s] of [[64, 132, 18, 8, 2], [86, 136, 12, 10, 2], [260, 136, 20, 9, -2], [372, 146, 16, 10, 2], [140, 236, 18, 8, -2], [300, 210, 16, 9, 2], [196, 60, 18, 8, 2], [396, 230, 14, 9, -2]]) field(fx, fy, fw, fh, s);
  // villages: clusters of printed houses, with a line of tiny lettering under each
  const house = (hx, hy) => { rect(c, SEPIA, hx, hy, 3, 2); rect(c, SEPIA, hx + 1, hy - 1, 1, 1); };
  const words = (wx, wy, n) => { for (let k = 0; k < n; k++) { const ww = 2 + (r() * 4 | 0); rect(c, SEPIA, wx, wy, ww, 1); if (r() < 0.6) rect(c, SEPIA, wx + 1, wy - 1, 1, 1); wx += ww + 1 + (r() < 0.25 ? 2 : 0); } };
  for (const [vx, vy] of [[96, 150], [176, 130], [286, 128], [390, 160], [120, 214], [248, 226], [356, 214], [70, 92], [220, 82], [420, 104]]) {
    for (let k = 0; k < 5; k++) house(vx + (r() - 0.5) * 12, vy + (r() - 0.5) * 6);
    words(vx - 8, vy + 7, 3);
  }
  // wells (a ring) and shrines (a little dome) printed among them
  for (const [wx, wy] of [[110, 158], [300, 140], [262, 232], [380, 172], [60, 200]]) { oval(c, SEPIA, wx, wy, 2.5, 2.5); oval(c, PAPER.base, wx, wy, 1.2, 1.2); }
  for (const [sx, sy] of [[188, 142], [404, 150], [136, 206], [330, 226], [232, 94]]) { rect(c, SEPIA, sx - 2, sy, 5, 1); oval(c, SEPIA, sx, sy - 1, 2, 2); rect(c, SEPIA, sx, sy - 4, 1, 2); }
  // the printed names of peoples, in wide spaced lettering across their lands
  for (const [px, py, n] of [[96, 176, 5], [318, 166, 6], [380, 236, 4]]) { for (let k = 0; k < n; k++) { rect(c, '#9a7a52', px + k * 7, py, 4, 1); rect(c, '#9a7a52', px + k * 7, py - 2, 1, 3); rect(c, '#9a7a52', px + k * 7 + 3, py - 2, 1, 3); } }
  // a compass rose, bottom right
  const cx = 424, cy = 222;
  oval(c, SEPIA_LT, cx, cy, 13, 13); oval(c, PAPER.base, cx, cy, 12, 12); oval(c, SEPIA_LT, cx, cy, 9, 9); oval(c, PAPER.base, cx, cy, 8, 8);
  for (const [dx, dy] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) { poly(c, SEPIA, [[cx + dx * 16, cy + dy * 16], [cx + dy * 3, cy - dx * 3], [cx, cy]]); poly(c, '#c8a86c', [[cx + dx * 16, cy + dy * 16], [cx - dy * 3, cy + dx * 3], [cx, cy]]); }
  for (const [dx, dy] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) poly(c, SEPIA_LT, [[cx + dx * 8, cy + dy * 8], [cx + dy * 2, cy - dx * 2], [cx - dy * 2, cy + dx * 2]]);
  rect(c, SEPIA, cx - 1, cy - 22, 3, 4);
  // a title cartouche, bottom left: a scroll with lines of lettering
  const tx = 34, ty = 224;
  rect(c, '#c8a86c', tx, ty, 62, 22); rect(c, '#eedcae', tx + 1, ty + 1, 60, 20);
  stroke(c, SEPIA, [[tx + 2, ty + 2], [tx + 59, ty + 2], [tx + 59, ty + 19], [tx + 2, ty + 19], [tx + 2, ty + 2]], 1);
  for (const s of [-1, 1]) oval(c, '#c8a86c', s < 0 ? tx - 1 : tx + 63, ty + 11, 3, 11);
  for (let k = 0; k < 6; k++) rect(c, '#6a4a2a', tx + 8 + k * 8, ty + 6, 6, 2);
  words(tx + 6, ty + 12, 7); words(tx + 14, ty + 16, 4);
  // the neat line: a double rule with a black and white scale between
  const f = 6;
  for (const [a, b] of [[f, f + 4]]) {
    stroke(c, '#5a3e24', [[x0 + a, y0 + a], [x1 - a, y0 + a], [x1 - a, y1 - a], [x0 + a, y1 - a], [x0 + a, y0 + a]], 1);
    stroke(c, '#5a3e24', [[x0 + b, y0 + b], [x1 - b, y0 + b], [x1 - b, y1 - b], [x0 + b, y1 - b], [x0 + b, y0 + b]], 1);
  }
  for (let x = x0 + f + 1, k = 0; x < x1 - f - 1; x += 8, k++) { if (k % 2) { rect(c, '#3a2818', x, y0 + f + 1, 8, 3); rect(c, '#3a2818', x, y1 - f - 4, 8, 3); } }
  for (let y = y0 + f + 1, k = 0; y < y1 - f - 1; y += 8, k++) { if (k % 2) { rect(c, '#3a2818', x0 + f + 1, y, 3, 8); rect(c, '#3a2818', x1 - f - 4, y, 3, 8); } }
}

// little things on the clerk's table around the map
function paintDesk(c) {
  const r = rnd(41);
  // a stack of papers and letters, top right, held with red tape and a seal
  for (const [px, py, w, h, tilt, col] of [[392, 4, 70, 34, 3, '#d8ccb0'], [400, 8, 64, 30, -4, '#e6dcc4'], [406, 12, 56, 26, 2, '#f0e8d4']]) {
    c.globalAlpha = 0.5; poly(c, '#120806', [[px + 3, py + 3], [px + w + 3, py + tilt + 3], [px + w + 3, py + h + tilt + 3], [px + 3, py + h + 3]]); c.globalAlpha = 1;
    poly(c, col, [[px, py], [px + w, py + tilt], [px + w, py + h + tilt], [px, py + h]]);
    for (let y = py + 5; y < py + h - 3; y += 3) for (let x = px + 5; x < px + w - 6; x += 3 + (r() * 5 | 0)) rect(c, '#8a8070', x, y + (x - px) * tilt / w, 2, 1);
  }
  rect(c, '#a8202a', 404, 12, 58, 3); rect(c, '#d84848', 404, 12, 58, 1);
  oval(c, '#6a1018', 430, 26, 6, 5); oval(c, '#b8262e', 430, 25, 5, 4); oval(c, '#e05a5a', 428, 23, 2, 1.5);
  // two ink bottles, square glass seen from above, with their round mouths
  for (const [bx, by] of [[104, 10], [348, 12]]) {
    c.globalAlpha = 0.5; rect(c, '#0a0406', bx + 3, by + 3, 18, 18); c.globalAlpha = 1;
    rect(c, '#101828', bx, by, 18, 18); rect(c, '#24304c', bx + 1, by + 1, 16, 16);
    rect(c, '#3a4a70', bx + 1, by + 1, 2, 16); rect(c, '#3a4a70', bx + 1, by + 1, 16, 2);
    oval(c, '#0a0e1a', bx + 9, by + 9, 5, 5); oval(c, '#1a2448', bx + 8, by + 8, 3, 3); rect(c, '#8ca0e0', bx + 6, by + 6, 2, 1);
    rect(c, '#c8d4f0', bx + 2, by + 2, 1, 4);
  }
  // a wooden ruler and a pen rest with spare nibs
  c.globalAlpha = 0.5; poly(c, '#0a0406', [[128, 29], [196, 21], [197, 27], [129, 35]]); c.globalAlpha = 1;
  poly(c, '#c8a45a', [[126, 26], [194, 18], [195, 24], [127, 32]]);
  for (let k = 0; k < 68; k += 3) rect(c, '#5a3e1c', 127 + k, 26 - k * 8 / 68 + (k % 15 ? 1 : 0), 1, k % 15 ? 2 : 3);
  stroke(c, '#e8c878', [[126, 26], [194, 18]], 1);
  rect(c, '#1a1210', 300, 22, 32, 6); rect(c, '#3a2a24', 300, 22, 32, 2);
  for (const nx of [306, 314, 322]) { rect(c, '#a8b0c0', nx, 20, 2, 6); rect(c, '#e0e8f0', nx, 20, 1, 3); }
  // a brass pair of dividers lying on the left edge
  stroke(c, '#7a5a20', [[8, 150], [20, 196]], 2); stroke(c, '#7a5a20', [[8, 150], [4, 198]], 2);
  stroke(c, '#e0b850', [[8, 150], [19, 194]], 1); stroke(c, '#e0b850', [[8, 150], [4, 196]], 1);
  oval(c, '#e0b850', 8, 150, 3, 3); oval(c, '#7a5a20', 9, 151, 1, 1);
  // a pocket watch on the right edge
  oval(c, '#0a0406', 474, 146, 8, 8);
  oval(c, '#8a6a20', 472, 144, 8, 8); oval(c, '#f0e8d0', 472, 144, 6, 6); oval(c, '#e0b850', 472, 135, 2, 2);
  stroke(c, '#2a2020', [[472, 144], [472, 140]], 1); stroke(c, '#2a2020', [[472, 144], [475, 145]], 1);
  // a tea cup on its saucer, bottom left, and a magnifying glass, bottom right
  c.globalAlpha = 0.5; oval(c, '#0a0406', 18, 258, 14, 10); c.globalAlpha = 1;
  oval(c, '#d8d4cc', 15, 255, 14, 10); oval(c, '#3a5a9a', 15, 255, 11, 8); oval(c, '#e8e4dc', 15, 255, 10, 7);
  oval(c, '#f4f0e8', 14, 254, 8, 6); oval(c, '#5a2a14', 14, 254, 6, 4); oval(c, '#7a3a1c', 13, 253, 3, 2);
  rect(c, '#e8e4dc', 22, 252, 4, 3);
  c.globalAlpha = 0.5; oval(c, '#0a0406', 456, 250, 11, 9); c.globalAlpha = 1;
  stroke(c, '#3a2012', [[440, 262], [430, 270]], 4); stroke(c, '#6a4024', [[440, 261], [431, 268]], 1);
  oval(c, '#8a6a20', 452, 246, 11, 10); oval(c, '#c8d8e0', 452, 246, 9, 8); oval(c, '#e8f0f4', 449, 243, 4, 3);
  // brass map pins holding the paper's corners
  for (const [px, py] of [[MAP.x0 + 4, MAP.y0 + 4], [MAP.x1 - 4, MAP.y0 + 4], [MAP.x0 + 4, MAP.y1 - 4], [MAP.x1 - 4, MAP.y1 - 4]]) {
    c.globalAlpha = 0.5; oval(c, '#120806', px + 2, py + 2, 3, 3); c.globalAlpha = 1;
    oval(c, '#7a5a20', px, py, 3, 3); oval(c, '#e0b850', px - 1, py - 1, 2, 2); rect(c, '#fff0b0', px - 1, py - 1, 1, 1);
  }
}

// The lamp, top left: a green glass shade over a brass base. Drawn after the
// grade, since it is the light.
function paintLamp(c) {
  // the pool it throws across the near corner of the map
  for (let i = 9; i >= 1; i--) { c.globalAlpha = 0.05; oval(c, '#ffcf80', 46, 40, 20 + i * 8, 8 + i * 5); }
  c.globalAlpha = 1;
  // a brass foot and stem
  c.globalAlpha = 0.5; oval(c, '#0a0406', 40, 33, 15, 5); c.globalAlpha = 1;
  oval(c, '#4a3210', 36, 31, 14, 5); oval(c, '#b88a30', 36, 30, 13, 4); oval(c, '#f0c860', 32, 29, 6, 2);
  rect(c, '#6a4a14', 34, 14, 4, 16); rect(c, '#e0b850', 34, 14, 1, 16);
  oval(c, '#b88a30', 36, 22, 3, 2);
  // the shade: a green glass half-tube lying on its side
  const x0 = 8, x1 = 64, y0 = 3, y1 = 15;
  c.globalAlpha = 0.45; rect(c, '#0a0406', x0 + 4, y0 + 5, x1 - x0, y1 - y0); c.globalAlpha = 1;
  const bands = ['#0a2a1a', '#1f6a48', '#3a9a68', '#7ad0a0', '#3a9a68', '#1f6a48', '#175a3c', '#145036', '#0e3a26', '#0a2a1a'];
  for (let y = y0; y < y1; y++) {
    const k = (y - y0) / (y1 - y0), inset = k < 0.25 ? Math.round((0.25 - k) * 12) : 0;
    rect(c, bands[Math.floor(k * bands.length)], x0 + inset, y, x1 - x0 - inset * 2, 1);
  }
  for (const ex of [x0 - 1, x1 - 2]) { rect(c, '#6a4a14', ex, y0 + 2, 3, y1 - y0 - 1); rect(c, '#e0b850', ex, y0 + 3, 1, y1 - y0 - 3); }
  rect(c, '#c8f0d8', x0 + 8, y0 + 3, 16, 1);
  // the hot lit underside, and the light falling from it
  rect(c, '#fff0b8', x0 + 2, y1, x1 - x0 - 4, 2); rect(c, '#ffc870', x0 + 4, y1 + 2, x1 - x0 - 8, 1);
  for (let i = 0; i < 6; i++) { c.globalAlpha = 0.07; poly(c, '#ffe0a0', [[x0 + 4, y1 + 2], [x1 - 4, y1 + 2], [x1 + 10 + i * 4, y1 + 22 + i * 3], [x0 - 6 - i * 3, y1 + 22 + i * 3]]); }
  c.globalAlpha = 1;
  // the pull chain
  stroke(c, '#c89a3a', [[52, y1 + 1], [52, y1 + 8]], 1); oval(c, '#f0c860', 52, y1 + 9, 1.5, 1.5);
}

function paintTable(c) {
  paintWood(c);
  paintPaper(c);
  // print only on the paper, inside its yellowed edge
  const e = paperEdge();
  c.save(); c.beginPath(); e.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.clip();
  paintPrint(c);
  c.restore();
  paintDesk(c);
  grade(c, W, H);
  paintLamp(c);
}

// ---------------------------------------------------------------- the boss
// The Border Drawer, 180x124, standing at the top of the map. Lit from the lamp
// on the upper left. A frock coat of folded colony maps, rolled-map legs, a
// paper ruff, a globe for a head under a clerk's green eyeshade. The ruler arm
// and the pen are separate pictures so they can move.

const BOSS_W = 180, BOSS_H = 124, BCX = 90;
const MAPCOLS = ['#c89a50', '#7fa060', '#b8735a', '#8c84b0', '#b88a5a', '#9aa86a', '#c4806a'];

// one sheet of a folded map, a little askew, with what is printed on it.
// shade: 0 lit by the lamp, 1 turned away from it.
function sheet(c, r, x, y, w, h, col, tilt, shade) {
  col = mix(mix(col, '#fff0d0', Math.max(0, 0.25 - shade * 0.5)), '#2a1830', shade * 0.45);
  const q = [[x, y], [x + w, y + tilt], [x + w + tilt * 0.4, y + h + tilt], [x + tilt * 0.4, y + h]];
  c.globalAlpha = 0.7; poly(c, '#1e1018', q.map(([a, b]) => [a + 1, b + 2])); c.globalAlpha = 1;
  poly(c, mix(col, '#2a1a1a', 0.3), q);
  poly(c, col, [[x + 1, y + 1], [x + w - 1, y + tilt + 1], [x + w - 1 + tilt * 0.4, y + h + tilt - 1], [x + 1 + tilt * 0.4, y + h - 1]]);
  rect(c, mix(col, '#ffffff', 0.4), x + 1, y + 1, w - 3, 1);
  const rv = [[x + 2, y + 5 + r() * 6], [x + w * 0.5, y + 7 + r() * 8], [x + w - 3, y + 4 + r() * 8]];
  stroke(c, mix('#4a6a94', col, 0.25), curve(rv, false, 4), 1);
  if (r() < 0.4) stroke(c, '#a8202a', [[x + 2, y + 4 + r() * (h - 8)], [x + w - 3, y + 4 + r() * (h - 8)]], 1);
  // a dog-eared corner, folded back
  poly(c, mix(col, '#fff4d8', 0.6), [[x + w - 7, y + tilt], [x + w, y + tilt], [x + w, y + tilt + 7]]);
  stroke(c, mix(col, '#2a1a1a', 0.45), [[x + w - 7, y + tilt], [x + w, y + tilt + 7]], 1);
}

// an arm: a rolled map, with the spiral edge of the paper showing along it
function sleeve(c, pts, lit) {
  const [base, hi, lo] = lit ? ['#b8a070', '#e0cc98', '#7a6846'] : ['#8a7856', '#a8966a', '#5a4a32'];
  stroke(c, lo, pts.map(([x, y]) => [x + 2, y + 1]), 9, 7);
  stroke(c, base, pts, 8, 6);
  stroke(c, hi, pts.map(([x, y]) => [x - 2, y - 1]), 2);
  for (let i = 1; i < pts.length; i++) {
    const [ax, ay] = pts[i - 1], [bx, by] = pts[i], d = Math.hypot(bx - ax, by - ay), nx = -(by - ay) / d, ny = (bx - ax) / d;
    for (let t = 3; t < d - 2; t += 5) { const x = ax + (bx - ax) * t / d, y = ay + (by - ay) * t / d; stroke(c, lo, [[x - nx * 3, y - ny * 3], [x + nx * 3 + (bx - ax) / d * 2, y + ny * 3 + (by - ay) / d * 2]], 1); }
  }
}

function paintDrawer(c) {
  const cx = BCX, r = rnd(5);
  // legs: two rolled maps tied with red tape, the right one in shade
  for (const [lx, lit] of [[cx - 21, true], [cx + 8, false]]) {
    rect(c, lit ? '#cdbb8c' : '#a08e66', lx, 88, 13, 28);
    rect(c, lit ? '#ecdcac' : '#b8a474', lx + 1, 88, 3, 28);
    rect(c, lit ? '#a8966c' : '#76664a', lx + 10, 88, 3, 28);
    for (let y = 92; y < 114; y += 4) rect(c, lit ? '#b4a274' : '#8a7a56', lx + 2, y, 10, 1);
    rect(c, '#a8202a', lx, 104, 13, 2); rect(c, '#e05050', lx, 104, 5, 1);
    // the rolled ends make the feet: a spiral of paper
    oval(c, lit ? '#ecdcac' : '#c0ac7c', lx + 6, 117, 9, 5); oval(c, lit ? '#b4a274' : '#8a7a56', lx + 6, 117, 5.5, 3); oval(c, '#6a5a3a', lx + 6, 117, 2, 1.2);
  }
  // the coat: folded map sheets laid like scales, its hem a row of paper corners
  const coat = [[cx - 30, 32], [cx + 30, 32], [cx + 40, 60], [cx + 52, 94], [cx + 44, 100], [cx + 36, 94], [cx + 26, 101], [cx + 16, 95], [cx + 6, 102], [cx - 4, 95], [cx - 14, 102], [cx - 24, 95], [cx - 34, 101], [cx - 44, 94], [cx - 52, 100], [cx - 48, 90], [cx - 40, 60]];
  poly(c, '#d8cca8', coat);
  onto(c, () => {
    let n = 0;
    for (let j = 0; j < 4; j++) {
      const y = 30 + j * 17, half = 34 + j * 6;
      for (let x = cx - half - 6 + (j % 2) * 9; x < cx + half; x += 22) sheet(c, r, x, y, 24, 22, MAPCOLS[(n++ * 3 + j) % MAPCOLS.length], (r() - 0.5) * 4, Math.max(0, Math.min(1, (x + 12 - cx + 30) / 80)) + j * 0.06);
    }
    // the hem turns away from the light
    for (let k = 0; k < 2; k++) { c.globalAlpha = 0.12; rect(c, '#140a24', cx - 60, 84 + k * 6, 120, 30); }
    c.globalAlpha = 1;
  });
  // cream folded-paper lapels, a sash of red tape and a wax seal
  poly(c, '#f2e8cc', [[cx - 18, 32], [cx - 1, 62], [cx - 5, 32]]);
  poly(c, '#c4b894', [[cx + 18, 32], [cx + 1, 62], [cx + 5, 32]]);
  stroke(c, '#7a6a4a', [[cx - 18, 32], [cx, 62], [cx + 18, 32]], 1);
  stroke(c, '#8a1820', [[cx - 32, 40], [cx + 40, 88]], 5); stroke(c, '#c8303a', [[cx - 32, 38], [cx + 40, 86]], 3); stroke(c, '#f07070', [[cx - 32, 37], [cx + 40, 85]], 1);
  oval(c, '#5a0c14', cx + 5, 61, 6, 6); oval(c, '#b8262e', cx + 4, 60, 5, 5); oval(c, '#8a1820', cx + 4, 60, 2.5, 2.5); oval(c, '#f07070', cx + 2, 57, 1.5, 1);
  // shoulders: the ends of rolled maps
  for (const [sx, lit] of [[cx - 31, true], [cx + 31, false]]) { oval(c, lit ? '#c8b484' : '#8a7856', sx, 36, 9, 6); oval(c, lit ? '#e8d4a0' : '#a8966a', sx - 2, 34, 4, 2.5); oval(c, lit ? '#a8966c' : '#76664a', sx + (lit ? 4 : 3), 37, 2, 1.5); }
  // the right arm, in front: raised, the hand holding the pen
  sleeve(c, [[cx + 32, 40], [cx + 50, 54], [cx + 60, 40]], false);
  rect(c, '#e8dcb8', cx + 55, 36, 11, 4); rect(c, '#b8ac88', cx + 55, 39, 11, 1);
  // a smudge of ink on the cuff
  oval(c, INK.body, cx + 63, 39, 2, 1.5);
  // the left arm, in front: hanging down, its hand gripping the ruler
  sleeve(c, [[cx - 34, 40], [cx - 47, 58], [cx - 50, 72]], true);
  rect(c, '#efe4c4', cx - 56, 69, 12, 4); rect(c, '#b8ac88', cx - 56, 72, 12, 1);
  // a ruff of pleated paper round the neck
  for (let k = -7; k <= 7; k++) {
    const x = cx + k * 3.6;
    poly(c, k % 2 ? '#f2e8d0' : '#c4b898', [[x - 2, 28], [x + 2, 28], [x + 4, 37], [x - 4, 37]]);
  }
  rect(c, '#7a6a4a', cx - 28, 37, 56, 1);
  // the head: a globe with a brass meridian ring and a compass rose for a face
  const hy = 20;
  oval(c, '#162440', cx, hy, 16, 15);
  oval(c, '#4a74a8', cx, hy, 15, 14);
  onto(c, () => {
    oval(c, '#6a94c4', cx - 5, hy - 5, 9, 8);
    blob(c, '#c8b07a', [[cx - 13, hy - 8], [cx - 5, hy - 12], [cx - 2, hy - 3], [cx - 9, hy + 5]]);
    blob(c, '#b8aa76', [[cx + 4, hy - 1], [cx + 11, hy - 6], [cx + 15, hy + 4], [cx + 6, hy + 11]]);
    blob(c, '#d0bc88', [[cx - 2, hy + 8], [cx + 3, hy + 7], [cx + 2, hy + 14], [cx - 3, hy + 13]]);
    c.globalAlpha = 0.55; oval(c, '#101a34', cx + 9, hy + 6, 13, 14); c.globalAlpha = 0.5; oval(c, '#101a34', cx + 11, hy + 8, 10, 10); c.globalAlpha = 1;
    rect(c, '#c8dcf4', cx - 11, hy - 8, 3, 1); rect(c, '#c8dcf4', cx - 12, hy - 7, 1, 2);
  });
  stroke(c, '#7a5a20', curve([[cx - 18, hy + 7], [cx - 15, hy - 12], [cx, hy - 18], [cx + 15, hy - 12], [cx + 18, hy + 7]], false, 5), 2);
  stroke(c, '#f0c860', curve([[cx - 18, hy + 6], [cx - 15, hy - 13], [cx - 4, hy - 18]], false, 5), 1);
  stroke(c, '#e8dcb8', [[cx - 12, hy], [cx + 12, hy]], 1); stroke(c, '#e8dcb8', [[cx, hy - 10], [cx, hy + 12]], 1);
  for (const [dx, dy] of [[-5, -5], [5, -5], [-5, 5], [5, 5]]) rect(c, '#d8ccaa', cx + dx, hy + dy, 1, 1);
  // the one red eye, glowing, and a green clerk's eyeshade over the brow
  for (let i = 4; i >= 1; i--) { c.globalAlpha = 0.16; oval(c, '#ff5a3a', cx, hy, 4 + i * 2, 4 + i * 2); }
  c.globalAlpha = 1;
  oval(c, '#7a0e0e', cx, hy, 5, 5); oval(c, '#ff3a2a', cx, hy, 4, 4); oval(c, '#ffc890', cx, hy, 2, 2); rect(c, '#ffffff', cx - 1, hy - 1, 1, 1);
  const ey = hy - 12;
  poly(c, '#0e4a30', [[cx - 20, ey], [cx + 20, ey], [cx + 15, ey + 6], [cx - 15, ey + 6]]);
  poly(c, '#1e7a50', [[cx - 19, ey], [cx + 19, ey], [cx + 15, ey + 4], [cx - 15, ey + 4]]);
  poly(c, '#4cb47e', [[cx - 18, ey], [cx - 2, ey], [cx - 4, ey + 2], [cx - 15, ey + 2]]);
  c.globalAlpha = 0.3; rect(c, '#40ff90', cx - 14, ey + 6, 28, 2); c.globalAlpha = 1;
  rect(c, '#e8dcb8', cx - 17, ey - 3, 34, 3); rect(c, '#a8202a', cx - 17, ey - 2, 34, 1);
}

// The ruler arm: a long boxwood ruler with a brass edge, 12x66, held at the top.
const RULER_W = 12, RULER_H = 66;
function paintRuler(c) {
  const h = RULER_H;
  rect(c, '#9a7a3a', 1, 2, 10, h - 3);
  rect(c, '#d8b468', 2, 2, 8, h - 4);
  rect(c, '#ecd08a', 2, 2, 2, h - 4);
  rect(c, '#b08a44', 8, 2, 1, h - 4);
  rect(c, '#e0b848', 9, 2, 2, h - 3); rect(c, '#fff0a0', 9, 2, 1, h - 3);
  for (let y = 8, k = 0; y < h - 3; y += 3, k++) rect(c, '#4a3418', 2, y, k % 5 ? 2 : 4, 1);
  for (let y = 16; y < h - 3; y += 15) rect(c, '#4a3418', 6, y - 1, 1, 2);
  rect(c, '#7a5a20', 1, h - 3, 10, 2);
  // the paper hand's grip at the top
  oval(c, '#e8dcb8', 6, 5, 6, 5); oval(c, '#fff4d8', 4, 3, 2, 1.5); rect(c, '#b8ac88', 1, 8, 10, 1);
}

// The pen: a black lacquered holder, a brass ferrule and a steel nib that drips.
// open = the nib is cracked open and glowing, ready to be hit.
const PEN_W = 20, PEN_H = 50;
const paintPen = open => c => {
  stroke(c, '#140e1c', [[14, 2], [10, 30]], 5, 4);
  stroke(c, '#4a3a5a', [[13, 2], [9, 29]], 1);
  rect(c, '#7a5a20', 7, 29, 7, 5); rect(c, '#f0d070', 7, 29, 2, 5);
  poly(c, open ? '#ffd27a' : '#9aa2b4', [[7, 34], [14, 34], [12, 42], [10, 47], [8, 42]]);
  poly(c, open ? '#fff4c0' : '#e4ecf4', [[7, 34], [10, 34], [9, 42], [8, 42]]);
  rect(c, open ? '#ff7a2a' : '#2a2e3a', 10, 37, 1, 9);
  oval(c, open ? '#ff7a2a' : '#2a2e3a', 10, 38, 1.5, 1.5);
  if (open) { stroke(c, '#ff4a1a', [[9, 40], [12, 36]], 1); }
  // the drop that is always about to fall
  oval(c, INK.core, 10, 47, 2.5, 3); rect(c, INK.hi, 9, 46, 1, 1);
};

// ---------------------------------------------------------------- the props
// Colonial anchors stand on square navy plinths: steel, white and slate, all
// straight lines. Village things sit on round mounds of earth and grass. Each is
// 28x30 and stands on its plinth's middle (14, 24).

const PROP_W = 28, PROP_H = 30;
function plinthSquare(c) {
  c.globalAlpha = 0.5; rect(c, '#0a0406', 4, 22, 23, 8); c.globalAlpha = 1;
  rect(c, NAVY.front, 2, 23, 24, 5);
  rect(c, NAVY.top, 2, 17, 24, 7);
  rect(c, NAVY.trim, 2, 17, 24, 1); rect(c, NAVY.trim, 2, 17, 1, 7);
  rect(c, NAVY.deep, 2, 27, 24, 1);
  for (const x of [4, 23]) rect(c, '#e0b850', x, 25, 1, 1);
}
function plinthRound(c) {
  c.globalAlpha = 0.5; oval(c, '#0a0406', 16, 26, 13, 4); c.globalAlpha = 1;
  oval(c, EARTH.side, 14, 24, 13, 5);
  oval(c, EARTH.grass, 14, 22, 12, 4.5);
  oval(c, EARTH.lite, 11, 21, 6, 2);
  for (const [x, y] of [[5, 22], [20, 23], [16, 20], [8, 24]]) rect(c, '#5a7a30', x, y, 1, 1);
}

const ANCHORS = {
  // a stretch of paved colonial road with a milestone
  road(c) {
    plinthSquare(c);
    poly(c, STEEL.dark, [[3, 22], [10, 8], [19, 8], [25, 22]]);
    poly(c, STEEL.base, [[4, 20], [11, 8], [18, 8], [24, 20]]);
    poly(c, STEEL.lite, [[5, 19], [11, 8], [12, 8], [7, 19]]);
    for (let y = 10; y < 20; y += 4) rect(c, '#f4f4f0', 14, y, 1, 2);
    rect(c, '#e8ecf4', 19, 4, 5, 9); rect(c, '#b0b8c8', 22, 4, 2, 9); rect(c, NAVY.top, 19, 3, 5, 2); rect(c, NAVY.deep, 20, 7, 3, 1);
  },
  // a stretch of railway running away from you, and a semaphore signal
  rail(c) {
    plinthSquare(c);
    for (let y = 6; y <= 21; y += 3) { const k = (y - 6) / 15, hw = 4 + k * 7; rect(c, '#2a2830', 13 - hw - 2, y, hw * 2 + 4, 2); rect(c, '#4a4854', 13 - hw - 2, y, hw * 2 + 4, 1); }
    for (const s of [-1, 1]) { const pts = [[13 + s * 3, 5], [13 + s * 10, 22]]; stroke(c, STEEL.dark, pts.map(([x, y]) => [x + 1, y]), 2); stroke(c, STEEL.hi, pts, 1); }
    rect(c, '#14141c', 23, 1, 2, 19); rect(c, '#4a4a58', 23, 1, 1, 19);
    poly(c, '#f4f4f0', [[25, 3], [27, 3], [27, 5], [25, 5]]); rect(c, '#f4f4f0', 17, 3, 6, 2); rect(c, NAVY.top, 19, 3, 1, 2);
    oval(c, '#ffd060', 24, 8, 1.5, 1.5); rect(c, '#fff4c0', 24, 8, 1, 1);
  },
  // a mission school: whitewashed walls, slate roof, a bell tower and a pennant
  school(c) {
    plinthSquare(c);
    rect(c, '#e8e8e2', 4, 12, 16, 10); rect(c, '#b4b8c0', 15, 12, 5, 10);
    poly(c, '#3a4a6c', [[3, 13], [8, 6], [16, 6], [21, 13]]); poly(c, '#6a7ca4', [[3, 13], [8, 6], [10, 6], [6, 13]]);
    for (const x of [6, 11]) { rect(c, NAVY.front, x, 15, 3, 3); rect(c, '#8aa0d0', x, 15, 1, 1); }
    rect(c, '#4a3a30', 15, 16, 3, 6);
    rect(c, '#e8e8e2', 20, 6, 5, 16); rect(c, '#b4b8c0', 23, 6, 2, 16);
    poly(c, '#3a4a6c', [[19, 6], [22, 1], [26, 6]]);
    rect(c, '#22283c', 21, 8, 3, 3); oval(c, '#e0b850', 22, 10, 1, 1);
    rect(c, '#2a2a30', 4, 1, 1, 11); rect(c, '#f4f4f0', 5, 1, 4, 3); rect(c, NAVY.top, 5, 2, 4, 1);
  },
};

const VILLAGE = {
  // a stone well with a wooden frame, a rope and a clay pot
  well(c) {
    plinthRound(c);
    oval(c, '#8a5a30', 14, 18, 8, 5); oval(c, '#c89858', 14, 16, 8, 4.5);
    for (const [x, y] of [[8, 16], [12, 14], [17, 14], [20, 16], [11, 18], [17, 18]]) rect(c, '#9a6a3a', x, y, 2, 1);
    oval(c, '#1a2a3a', 14, 16, 5, 2.5); rect(c, '#5a8aa8', 12, 15, 2, 1);
    stroke(c, '#5a3a1c', [[6, 17], [8, 4]], 2); stroke(c, '#5a3a1c', [[22, 17], [20, 4]], 2);
    rect(c, '#7a5028', 6, 3, 16, 2); rect(c, '#a8783c', 6, 3, 16, 1);
    rect(c, '#d8c8a0', 14, 5, 1, 7);
    oval(c, '#a84a24', 14, 13, 3, 2.5); oval(c, '#d8784a', 13, 12, 1.5, 1);
  },
  // a small domed village shrine with an oil lamp and marigolds, under a tree
  shrine(c) {
    plinthRound(c);
    oval(c, '#3a6a2a', 21, 7, 6, 6); oval(c, '#5a8a3a', 19, 5, 4, 3.5); rect(c, '#4a3020', 21, 10, 2, 9);
    rect(c, '#b8622e', 7, 12, 12, 9);
    oval(c, '#c8703a', 13, 12, 6, 6); oval(c, '#e8a060', 11, 10, 3, 3);
    rect(c, '#8a4420', 16, 12, 3, 9);
    rect(c, '#2a140c', 11, 15, 4, 6); oval(c, '#ffd070', 13, 18, 1.5, 2); rect(c, '#fff4c0', 13, 18, 1, 1);
    rect(c, '#e8a060', 12, 4, 2, 3); rect(c, '#ffd070', 12, 3, 2, 1);
    for (const [x, y] of [[6, 21], [9, 22], [17, 22], [20, 21]]) { oval(c, '#f0a020', x, y, 1.5, 1.2); rect(c, '#ffd060', x, y - 1, 1, 1); }
  },
};

// small attacks, so their look can be checked now
const paintPin = c => {   // a map pin shot, flying head first
  stroke(c, '#c8d0dc', [[2, 2], [10, 10]], 1);
  oval(c, '#c82a2a', 11, 11, 3.5, 3.5); oval(c, '#ff7a6a', 10, 10, 1.5, 1.5);
};
const paintSheet = c => {   // a folded map sheet thrown in a fan
  poly(c, '#e8d8a8', [[1, 3], [14, 1], [16, 11], [3, 13]]);
  poly(c, '#c8b484', [[8, 2], [14, 1], [16, 11], [9, 12]]);
  stroke(c, '#6f8fa2', [[3, 7], [8, 5], [14, 8]], 1); stroke(c, '#b8202a', [[2, 10], [15, 4]], 1);
};

// under each hero's feet: a soft shadow on the paper
const paintFoot = c => { c.globalAlpha = 0.3; oval(c, '#1a0c08', 15, 8, 12, 3.5); c.globalAlpha = 0.5; oval(c, '#1a0c08', 15, 8, 7, 2); c.globalAlpha = 1; };

// ---------------------------------------------------------------- ink and walls
// Each paints onto a full stage canvas, along a line from a to b.

// Soft ink: a wet blue-black stroke that has bled a little into the paper.
function paintInk(c, a, b, seed = 1) {
  const r = rnd(seed), len = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / len, ny = (b[0] - a[0]) / len;
  const pts = [];
  for (let t = 0; t <= len; t += 8) { const w = Math.sin(t / 19 + seed) * 2; pts.push([a[0] + (b[0] - a[0]) * t / len + nx * w, a[1] + (b[1] - a[1]) * t / len + ny * w]); }
  pts.push(b);
  const p = curve(pts, false, 4);
  c.globalAlpha = 0.35; stroke(c, INK.bleed, p, 11); c.globalAlpha = 1;
  stroke(c, INK.core, p.map(([x, y]) => [x + 1, y + 1]), 7);
  stroke(c, INK.body, p, 6);
  stroke(c, INK.sheen, p.map(([x, y]) => [x - 1, y - 1]), 2);
  for (let i = 4; i < p.length; i += 9) if (r() < 0.5) rect(c, INK.hi, p[i][0] - 2, p[i][1] - 2, 2, 1);
  // blots and spatter
  for (let k = 0; k < 6; k++) {
    const t = r(), x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t, s = 2 + r() * 3;
    oval(c, INK.body, x + nx * (r() - 0.5) * 6, y + ny * (r() - 0.5) * 6, s, s * 0.8);
    for (let n = 0; n < 4; n++) rect(c, INK.body, x + (r() - 0.5) * 20, y + (r() - 0.5) * 20, 1 + (r() < 0.3), 1);
  }
}

// The red telegraph before a line is inked: a dashed surveyor's line.
function paintMark(c, a, b) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  for (let t = 0; t < len; t += 10) {
    const p = [a[0] + (b[0] - a[0]) * t / len, a[1] + (b[1] - a[1]) * t / len], q = [a[0] + (b[0] - a[0]) * Math.min(len, t + 6) / len, a[1] + (b[1] - a[1]) * Math.min(len, t + 6) / len];
    stroke(c, '#7a1014', [[p[0] + 1, p[1] + 1], [q[0] + 1, q[1] + 1]], 3);
    stroke(c, '#e8322a', [p, q], 2);
  }
}

// A hardened border: the ink has set into a raised ridge of black, glossy ink,
// with boundary posts and wire along it. It always keeps a gap: `gap` is where
// along the line (0 to 1) the gap is, GAP its width in pixels.
const WALL_H = 8, GAP = 30;
function paintWall(c, a, b, gap = 0.5, seed = 2) {
  const r = rnd(seed), len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const at = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const g0 = gap - GAP / 2 / len, g1 = gap + GAP / 2 / len;
  const steps = [];
  for (let s = 0; s <= len; s += 1) { const t = s / len; if (t < g0 || t > g1) steps.push(t); }
  const wid = t => 12 + Math.sin(t * len / 9 + seed) * 1.5 + Math.sin(t * len / 3.7) * 0.8;
  // its cast shadow on the map, away from the lamp
  c.globalAlpha = 0.42;
  for (const t of steps) { const [x, y] = at(t), w = wid(t); rect(c, '#1a0c10', x - w / 2 + 6, y - 3, w + 2, 7); }
  c.globalAlpha = 1;
  steps.sort((p, q) => at(p)[1] - at(q)[1]);
  // a rounded ridge: lit on the lamp side, deep on the other, with a front face
  const BAND = ['#7a8ad0', '#3e4c88', '#2a3464', '#222a52', '#1a2042', '#121630', '#0a0c1c'];
  for (const t of steps) { const [x, y] = at(t), w = wid(t); rect(c, '#05060c', x - w / 2 - 1, y - WALL_H - 1, w + 2, WALL_H + 3); }
  for (const t of steps) { const [x, y] = at(t), w = wid(t); rect(c, '#0e1226', x - w / 2, y - 3, w + 1, 3); }
  for (const t of steps) {
    const [x, y] = at(t), w = wid(t), x0 = x - w / 2;
    for (let i = 0; i < w; i++) rect(c, BAND[Math.min(BAND.length - 1, Math.floor(i / w * BAND.length))], x0 + i, y - WALL_H, 1, WALL_H - 3);
  }
  // gloss and runs of ink down its sides
  for (const t of steps) if (r() < 0.06) { const [x, y] = at(t), w = wid(t); rect(c, '#b8c8ff', x - w / 2 + 2, y - WALL_H + 1, 2, 1); }
  for (const t of steps) if (r() < 0.035) { const [x, y] = at(t), w = wid(t), dx = x + w / 2 - 1, len2 = 3 + r() * 4; rect(c, '#06070e', dx, y - 2, 2, len2); oval(c, '#141a34', dx + 1, y - 2 + len2, 1.5, 1.5); }
  // boundary posts with white bands, and barbed wire strung between them
  const posts = [];
  for (let s = 10; s < len - 4; s += 20) { const t = s / len; if (t < g0 - 0.03 || t > g1 + 0.03) posts.push(at(t)); }
  for (let i = 1; i < posts.length; i++) {
    const [p, q] = [posts[i - 1], posts[i]];
    if (Math.hypot(q[0] - p[0], q[1] - p[1]) > 30) continue;
    for (const h of [WALL_H + 12, WALL_H + 6]) {
      const pts = [[p[0] + 1, p[1] - h], [q[0] + 1, q[1] - h]];
      stroke(c, '#05060c', pts.map(([x, y]) => [x + 1, y + 1]), 1);
      stroke(c, '#dce0ea', pts, 1);
    }
    for (let k = 1; k < 4; k++) { const x = p[0] + (q[0] - p[0]) * k / 4 + 1, y = p[1] + (q[1] - p[1]) * k / 4 - WALL_H - 10; rect(c, '#d8dce6', x - 1, y - 1, 1, 1); rect(c, '#d8dce6', x + 1, y + 1, 1, 1); rect(c, '#d8dce6', x + 1, y - 1, 1, 1); rect(c, '#d8dce6', x - 1, y + 1, 1, 1); }
  }
  for (const [x, y] of posts) {
    c.globalAlpha = 0.4; rect(c, '#1a0c10', x + 4, y - 4, 3, 8); c.globalAlpha = 1;
    rect(c, '#05060c', x - 1, y - WALL_H - 14, 5, 15);
    rect(c, '#8a92a2', x, y - WALL_H - 13, 3, 14); rect(c, '#d8dee8', x, y - WALL_H - 13, 1, 14); rect(c, '#4a5262', x + 2, y - WALL_H - 13, 1, 14);
    rect(c, '#ecece4', x - 1, y - WALL_H - 15, 5, 3); rect(c, NAVY.top, x, y - WALL_H - 8, 3, 2);
  }
  // the broken ends at the gap, and chips of set ink scattered on the map
  for (const t of [g0, g1]) {
    const [x, y] = at(t), w = wid(t);
    rect(c, '#2e3a6c', x - w / 2, y - WALL_H - 1, w, 1);
    for (let k = 0; k < 6; k++) { const cx = x + (r() - 0.5) * 18, cy = y + (r() - 0.5) * 12; rect(c, '#05060c', cx - 1, cy - 1, 4, 3); rect(c, '#2e3a6c', cx, cy - 1, 2, 1); }
  }
}

// ---------------------------------------------------------------- the fight

// Where the Drawer rules its lines. Each runs edge to edge across the room the
// heroes have, so a hardened wall really splits the map. gap (0 to 1) is where
// along it the wall keeps its gap. Lines 5 to 7 are the partition lines.
const LAYS = [
  { a: [96, 122], b: [196, 250], gap: 0.56 },
  { a: [384, 122], b: [284, 250], gap: 0.44 },
  { a: [16, 166], b: [464, 214], gap: 0.5 },
  { a: [150, 122], b: [52, 250], gap: 0.42 },
  { a: [330, 122], b: [428, 250], gap: 0.6 },
  { a: [240, 122], b: [240, 250], gap: 0.64 },
  { a: [212, 122], b: [268, 250], gap: 0.3 },
  { a: [268, 122], b: [212, 250], gap: 0.7 },
];
// Which lines each wave draws (phase 2 draws two at once), the favored third of
// the map in phase 2, and the timing.
const WAVES = { 1: [[0], [1], [2], [4], [3]], 2: [[0, 1], [3, 4], [0, 4], [3, 1]], 3: [[5], [6], [7]] };
const FAV = [[16, 166], [314, 464], [166, 314]];
const MARK_MS = 1500, SOFT_MS = 6000, PEN_MS = 5200, GRACE = 1500;
const PEN_DMG = 4, SPLASH = 14, MAX_WALLS = 2;
// The Drawer stands low enough that its hat clears the 20px top bar.
const BOSS_Y = 82;
const PEN_REST = { x: 298, y: BOSS_Y - 10, a: -0.12 }, PEN_OPEN = { x: 300, y: BOSS_Y + 22 }, PEN_HIT = { x: 300, y: BOSS_Y + 40 };
const RULER_REST = { x: 190, y: BOSS_Y + 10, a: 0.18 };
const NIB = { x: 296, y: BOSS_Y + 14 };
const NAMES = { road: 'road', rail: 'railway', school: 'school', well: 'well', shrine: 'shrine' };
const QUOTES = ['A tidy line.', 'For convenience.', 'Filed and final.', 'Sign here, please.', 'Much neater.'];

let ST = null;

// ---------- geometry ----------

// how far p is from the segment a b, and where along it (0 to 1)
function segD(p, a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy;
  const t = Math.max(0, Math.min(1, ((p.x - a[0]) * dx + (p.y - a[1]) * dy) / L2));
  return { d: Math.hypot(p.x - a[0] - dx * t, p.y - a[1] - dy * t), t };
}
// where p q crosses a b: u along a b, or null
function cross(p, q, a, b) {
  const rx = q.x - p.x, ry = q.y - p.y, sx = b[0] - a[0], sy = b[1] - a[1];
  const den = rx * sy - ry * sx;
  if (Math.abs(den) < 1e-9) return null;
  const ax = a[0] - p.x, ay = a[1] - p.y;
  const s = (ax * sy - ay * sx) / den, u = (ax * ry - ay * rx) / den;
  return s >= 0 && s <= 1 && u >= 0 && u <= 1 ? u : null;
}
const along = (L, t) => ({ x: L.a[0] + (L.b[0] - L.a[0]) * t, y: L.a[1] + (L.b[1] - L.a[1]) * t });
// the side of line L that p is on: +1 or -1
const sideOf = (L, p) => Math.sign((L.b[0] - L.a[0]) * (p.y - L.a[1]) - (L.b[1] - L.a[1]) * (p.x - L.a[0])) || 1;
function normal(L) { const dx = L.b[0] - L.a[0], dy = L.b[1] - L.a[1], d = Math.hypot(dx, dy); return { x: -dy / d, y: dx / d }; }

// Does going from p to q run into a hardened wall (and not through its gap)?
// Walls reach a little past the map's edge, so nobody slips round an end.
function wallHit(p, q, walls = ST ? ST.walls : []) {
  for (const w of walls) {
    const u = cross(p, q, w.a2, w.b2);
    if (u == null) continue;
    const t = (u * w.L2 - 14) / w.L;
    if (t < w.g0 || t > w.g1) return w;
  }
  return null;
}
const see = (from, t) => !wallHit({ x: from.x, y: from.y - 14 }, t);

function wallOf(L, img, line) {
  const dx = L.b[0] - L.a[0], dy = L.b[1] - L.a[1], len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len;
  const half = GAP / 2 / len;
  return { lay: L, img, line, L: len, L2: len + 28, ux, uy, a2: [L.a[0] - ux * 14, L.a[1] - uy * 14], b2: [L.b[0] + ux * 14, L.b[1] + uy * 14], g0: L.gap - half, g1: L.gap + half };
}
const walled = (a, b) => cross({ x: a.a[0], y: a.a[1] }, { x: a.b[0], y: a.b[1] }, b.a, b.b) != null;

// the bounding box each line's pictures are baked into
function boxOf(L) {
  const x0 = Math.max(0, Math.floor(Math.min(L.a[0], L.b[0]) - 26)), x1 = Math.min(W, Math.ceil(Math.max(L.a[0], L.b[0]) + 30));
  const y0 = Math.max(0, Math.floor(Math.min(L.a[1], L.b[1]) - 36)), y1 = Math.min(H, Math.ceil(Math.max(L.a[1], L.b[1]) + 14));
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}

// ---------- the team ----------

// Hits an anchor needs from the whole team: 2 alone, 3 for two, up to 5 for four.
const need = G => 1 + Math.max(1, G.teamSize());
const needed = () => ST.need || 2;
const teamHits = (G, id) => (ST.myHits[id] || 0) + ST.their.reduce((a, o) => a + (+(o && o[id]) || 0), 0);
function readTeam(G) {
  ST.their = G.theirs('ah');
  ST.need = need(G);
  ST.theirVill = [].concat(...G.theirs('vb').map(v => (Array.isArray(v) ? v : [])));
}

// ---------- little helpers ----------

function tag(G, x, y, str, color, ms = 1800) {
  const t = txt(G, x, y, str, { size: 12, ox: 0.5, oy: 0.5, color }).setDepth(285);
  t.setStroke('#120a18', 3);
  G.tweens.add({ targets: t, alpha: 0, delay: ms, duration: 400, onComplete: () => t.destroy() });
  ST.tags.push(t);
  return t;
}

// a shot from a hero, for the demos
function fakeShot(G, from, to, then) {
  const s = G.add.rectangle(from.x, from.y - 14, 7, 3, 0xff8a8a).setStrokeStyle(1, 0x2a1420).setDepth(410);
  s.rotation = Math.atan2(to.y - from.y + 14, to.x - from.x);
  sfx.play('select');
  G.tweens.add({ targets: s, x: to.x, y: to.y, duration: 140, onComplete: () => { s.destroy(); then(); } });
}

// ---------- lines ----------

function newLine(G, lay, o = {}) {
  const L = LAYS[lay], bb = ST.boxes[lay];
  const l = { n: ST.n++, lay, L, a: L.a, b: L.b, state: 'mark', left: o.mark || MARK_MS, soft: o.soft || SOFT_MS, kinds: o.kinds, props: [], hardAt: 0 };
  l.mark = G.add.image(bb.x, bb.y, 'anim_bd_mk' + lay).setOrigin(0).setDepth(4);
  ST.lines.push(l);
  sfx.play('alert');
  if (!o.quiet && ST.n % 2) tag(G, 240, 132, QUOTES[(ST.n >> 1) % QUOTES.length], '#e8dcb8', 1400);
  // the pen points where it draws
  G.tweens.add({ targets: ST.pen, rotation: PEN_REST.a + (along(L, 0.5).x < 240 ? 0.25 : -0.25), duration: 300, yoyo: true });
  return l;
}

// What the Drawer drops along a line: colonial anchors and village things,
// mixed up the same way on every player's computer.
function propKinds(G, l) {
  if (l.kinds) return l.kinds;
  const two = ST.phase === 2;
  const na = ST.phase === 3 ? 3 : G.teamSize() > 1 ? 3 : 2, nv = two ? 1 : 2;
  const A = ['road', 'rail', 'school'], V = l.n % 2 ? ['shrine', 'well'] : ['well', 'shrine'];
  const list = [...Array(na)].map((_, i) => A[(i + l.n) % 3]).concat(V.slice(0, nv));
  const r = rnd(ST.phase * 97 + l.n * 13 + 5);
  for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; }
  return list;
}

function softLine(G, l) {
  l.state = 'soft';
  l.left = l.soft;
  l.mark.destroy();
  const bb = ST.boxes[l.lay];
  l.ink = G.add.image(bb.x, bb.y, 'anim_bd_ik' + l.lay).setOrigin(0).setDepth(5);
  sfx.play('whoosh');
  // wet ink lands where the red line was
  if (!ST.demo && segD(G.hero, l.a, l.b).d < 8) G.hurt();
  const kinds = propKinds(G, l), N = kinds.length;
  kinds.forEach((kind, i) => {
    const t = N > 1 ? 0.14 + i * 0.74 / (N - 1) : 0.5, at = along(l.L, t), anchor = !!ANCHORS[kind];
    const img = G.add.image(at.x, at.y - 34, 'anim_bd_' + kind).setOrigin(0.5, 0.8).setDepth(at.y);
    G.tweens.add({ targets: img, y: at.y, duration: 260, delay: i * 70, ease: 'Quad.easeIn' });
    l.props.push({ id: l.n + '-' + i, kind, anchor, x: at.x, y: at.y, t, img, cracks: 0, broken: false });
    tag(G, at.x, at.y + 8, NAMES[kind], anchor ? '#c8d4ec' : '#d8e8a0', 2000);
  });
}

function breakProp(G, l, p) {
  if (p.broken) return;
  p.broken = true;
  p.img.setTint(0x6a6a7a).setAlpha(0.55).setScale(1, 0.6);
  burst(G, p.x, p.y - 8, 0xc8d4ec, 12, 26);
  burst(G, p.x, p.y - 8, 0x3c4c74, 8, 18);
  sfx.play('crack');
  if (l.props.every(q => !q.anchor || q.broken)) washLine(G, l);
}

// A village thing broken by mistake: you lose a heart, and that is all.
function breakVillage(G, l, p, mine) {
  if (p.broken) return;
  p.broken = true;
  p.img.setTint(0x5a4a3a).setAlpha(0.6).setScale(1, 0.55);
  burst(G, p.x, p.y - 8, 0xa8bc5c, 10, 22);
  if (!mine) return;
  ST.myVill.push(p.id);
  G.mine('vb', ST.myVill);
  sfx.play('bad');
  floatText(G, p.x, p.y - 30, 'You broke a village ' + NAMES[p.kind] + '. Leave those alone.', '#ff8a7a');
  G.safeFor = 0;
  G.hurt();
}

function washLine(G, l) {
  l.state = 'wash';
  ST.washed++;
  sfx.play('ok');
  if (l.ink) { const ink = l.ink; G.tweens.add({ targets: ink, alpha: 0, duration: 900, onComplete: () => ink.destroy() }); l.ink = null; }
  if (l.wall) dropWall(G, l.wall, true);
  l.props.forEach(p => { if (!p.gone) { p.gone = true; G.tweens.add({ targets: p.img, alpha: 0, delay: 500, duration: 700, onComplete: () => p.img.destroy() }); } });
  // the ink runs back up and splashes the Drawer
  for (let i = 0; i < 10; i++) {
    const at = along(l.L, i / 9), d = G.add.circle(at.x, at.y, 2, 0x1a2040).setDepth(390);
    G.tweens.add({ targets: d, x: PEN_HIT.x + (Math.random() - 0.5) * 30, y: PEN_HIT.y - 20 + (Math.random() - 0.5) * 30, duration: 500 + i * 30, ease: 'Quad.easeIn', onComplete: () => d.destroy() });
  }
  G.time.delayedCall(560, () => { if (ST && !ST.gone) { burst(G, PEN_HIT.x, PEN_HIT.y - 20, 0x1a2040, 16, 34); ST.body.setTint(0x8a90c0); G.time.delayedCall(160, () => ST.body.clearTint()); } });
  floatText(G, along(l.L, 0.5).x, along(l.L, 0.5).y - 16, 'The ink washes away!', '#9cd0ff');
  openPen(G);
  if (!ST.demo) G.damage(SPLASH / G.teamSize());
  l.state = 'gone';
}

function hardenLine(G, l) {
  l.state = 'hard';
  l.hardAt = ST.t;
  if (l.ink) { l.ink.destroy(); l.ink = null; }
  l.props.forEach(p => { burst(G, p.x, p.y - 6, 0x141a30, 6, 16); p.img.destroy(); p.gone = true; });
  const bb = ST.boxes[l.lay];
  const img = G.add.image(bb.x, bb.y, 'anim_bd_wl' + l.lay).setOrigin(0).setDepth(6).setAlpha(0);
  G.tweens.add({ targets: img, alpha: 1, duration: 260 });
  const w = wallOf(l.L, img, l);
  l.wall = w;
  // a new border replaces any old one it would cross, and only a few stand at once
  ST.walls.filter(o => walled(o.lay, l.L)).forEach(o => dropWall(G, o));
  ST.walls.push(w);
  while (ST.walls.length > MAX_WALLS) dropWall(G, ST.walls[0]);
  // nobody is left standing inside it
  const h = G.hero, s = segD(h, l.a, l.b);
  if (s.d < 8 && (s.t < w.g0 || s.t > w.g1)) { const n = normal(l.L), k = sideOf(l.L, h); h.x += n.x * k * (9 - s.d); h.y = Math.max(FLOOR.top, Math.min(FLOOR.bottom, h.y + n.y * k * (9 - s.d))); ST.prev = { x: h.x, y: h.y }; }
  sfx.play('rumble');
  G.cameras.main.shake(200, 0.006);
  const gp = along(l.L, l.L.gap);
  floatText(G, gp.x, gp.y - 22, 'The border hardens.', '#ff9a8a');
  ST.gapGlow.push({ x: gp.x, y: gp.y, left: 2200 });
}

function dropWall(G, w, now = false) {
  ST.walls = ST.walls.filter(o => o !== w);
  const img = w.img;
  if (now) return img.destroy();
  burst(G, along(w.lay, 0.3).x, along(w.lay, 0.3).y, 0x1a2040, 10, 24);
  G.tweens.add({ targets: img, alpha: 0, duration: 700, onComplete: () => img.destroy() });
}

function lineStep(G, dt) {
  const ph = G.phase;
  for (const l of ST.lines.slice()) {
    if (G.phase !== ph || G.over || !ST) return;
    if (l.state === 'mark') {
      l.left -= dt;
      l.mark.setAlpha(Math.floor(l.left / 110) % 2 ? 0.55 : 1);
      if (l.left <= 0) softLine(G, l);
    } else if (l.state === 'soft') {
      l.left -= dt;
      l.props.forEach(p => {
        if (p.broken || l.state !== 'soft') return;
        if (p.anchor && teamHits(G, p.id) >= needed()) breakProp(G, l, p);
        else if (!p.anchor && ST.theirVill.includes(p.id)) breakVillage(G, l, p, false);
      });
      if (l.state !== 'soft') continue;
      const late = l.left < 2000;
      l.ink.setAlpha(late ? (Math.floor(l.left / 120) % 2 ? 0.7 : 1) : 0.9 + Math.sin(G.clock / 300) * 0.1);
      if (l.left <= 0) hardenLine(G, l);
    } else if (l.state === 'hard') {
      // a teammate's last hit can arrive a moment late: it still counts
      if (ST.t - l.hardAt > GRACE) l.state = 'gone';
      else if (l.props.every(p => !p.anchor || teamHits(G, p.id) >= needed())) washLine(G, l);
    }
  }
  ST.lines = ST.lines.filter(l => l.state !== 'gone');
}

function waveStep(G, dt) {
  if (ST.lines.some(l => l.state === 'mark' || l.state === 'soft')) return;
  ST.waveIn -= dt;
  if (ST.waveIn > 0) return;
  const w = ST.wave++, list = WAVES[ST.phase][w % WAVES[ST.phase].length];
  if (ST.phase === 2) ST.fav = FAV[w % FAV.length];
  list.forEach(i => newLine(G, i));
  ST.waveIn = ST.phase === 2 ? 2400 : 1800;
}

// ---------- the pen ----------

function openPen(G) {
  if (ST.penLeft <= 0) {
    ST.pen.setTexture('anim_bd_pen1');
    G.tweens.add({ targets: ST.pen, x: PEN_OPEN.x, y: PEN_OPEN.y, rotation: 0, duration: 380, ease: 'Back.easeOut' });
    G.time.delayedCall(400, () => { if (ST && ST.penLeft > 0 && !ST.gone) floatText(G, PEN_HIT.x, PEN_HIT.y + 24, 'Its pen is open! Hit it!', '#ffd75e'); });
  }
  ST.penLeft = PEN_MS;
}

function penStep(G, dt) {
  if (ST.penLeft <= 0) return;
  ST.penLeft -= dt;
  ST.pen.rotation = Math.sin(G.clock / 140) * 0.08;
  if (ST.penLeft > 0) return;
  ST.pen.setTexture('anim_bd_pen0');
  G.tweens.add({ targets: ST.pen, x: PEN_REST.x, y: PEN_REST.y, rotation: PEN_REST.a, duration: 420 });
}

// ---------- its attacks ----------

const inFav = (x, y) => ST.phase === 2 && ST.fav && x >= ST.fav[0] && x <= ST.fav[1] && y > FLOOR.top - 10;

// pins flicked from the nib at a hero: a red aim line first
function pins(G) {
  const h = G.hero, fav = inFav(h.x, h.y), tx = h.x, ty = h.y - 10;
  const n = ST.phase === 2 ? (fav ? 5 : 2) : 3, speed = fav ? 190 : ST.phase === 3 ? 165 : 150;
  ST.aims.push({ x: tx, y: ty, left: 600, fire: () => {
    const base = Math.atan2(ty - NIB.y, tx - NIB.x), spread = fav ? 0.15 : 0.2;
    for (let i = 0; i < n; i++) {
      const a = base + (i - (n - 1) / 2) * spread;
      const img = G.add.image(NIB.x, NIB.y, 'anim_bd_pin').setRotation(a - Math.PI / 4).setDepth(400);
      ST.shots.push({ img, x: NIB.x, y: NIB.y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, r: 7, spin: 0 });
    }
    sfx.play('whoosh');
  } });
}

// map sheets thrown in a wide, slow fan
function sheets(G) {
  const from = { x: 240, y: 96 };
  ST.aims.push({ fan: true, x: from.x, y: from.y, left: 700, fire: () => {
    for (let i = 0; i < 7; i++) {
      const a = Math.PI / 2 + (i - 3) * 0.32, img = G.add.image(from.x, from.y, 'anim_bd_sheet').setDepth(400);
      ST.shots.push({ img, x: from.x, y: from.y, vx: Math.cos(a) * 92, vy: Math.sin(a) * 92, r: 8, spin: 5 });
    }
    sfx.play('whoosh');
  } });
}

// the ruler lies flat and is drawn across the map along a red band
function ruler(G) {
  const y = Math.max(FLOOR.top + 12, Math.min(FLOOR.bottom - 6, G.hero.y));
  ST.sweep = { y, left: ST.phase === 3 ? 950 : 1150, dir: ST.sweeps++ % 2 ? -1 : 1, run: -1, hit: false };
  ST.ruler.setVisible(false);
  sfx.play('alert');
}

// ink rain: drops fall from the pen onto the map (the arena's shells)
function rain(G) {
  const h = G.hero;
  for (let i = 0; i < 3; i++) {
    const x = Math.max(24, Math.min(W - 24, h.x + (i - 1) * 46 + (Math.random() - 0.5) * 20));
    const y = Math.max(FLOOR.top + 8, Math.min(FLOOR.bottom - 4, h.y + (Math.random() - 0.5) * 40));
    G.shell(NIB.x, NIB.y, x, y, 900 + i * 160);
  }
}

const PLAN = { 1: [pins, pins, ruler], 2: [pins, sheets, ruler, pins], 3: [rain, pins, ruler, rain, sheets] };

function attackStep(G, dt) {
  ST.atkIn -= dt;
  if (ST.atkIn > 0) return;
  const plan = PLAN[ST.phase];
  plan[ST.atk++ % plan.length](G);
  ST.atkIn = { 1: 2700, 2: 2400, 3: 2300 }[ST.phase];
}

function shotStep(G, dt) {
  ST.aims = ST.aims.filter(a => { a.left -= dt; if (a.left > 0) return true; a.fire(); return false; });
  const h = G.hero;
  ST.shots = ST.shots.filter(s => {
    const k = inFav(s.x, s.y) ? 1.6 : 1, p = { x: s.x, y: s.y };
    s.x += s.vx * k * dt / 1000; s.y += s.vy * k * dt / 1000;
    s.img.setPosition(s.x, s.y);
    if (s.spin) s.img.rotation += s.spin * dt / 1000;
    let gone = s.x < -10 || s.x > W + 10 || s.y > H + 10 || s.y < 0;
    if (!gone && wallHit(p, s)) { burst(G, s.x, s.y, 0xc8d0dc, 5, 12); gone = true; }
    if (!gone && !G.down && Math.hypot(h.x - s.x, h.y - 10 - s.y) < s.r) { G.hurt(); burst(G, s.x, s.y, 0xff6a50, 6, 14); gone = true; }
    if (gone) s.img.destroy();
    return !gone;
  });
  const sw = ST.sweep;
  if (!sw) return;
  if (sw.left > 0) {
    sw.left -= dt;
    if (sw.left <= 0) { sw.run = 0; ST.sweeper.setVisible(true); sfx.play('whoosh'); }
    return;
  }
  sw.run += dt;
  const k = sw.run / 620, x = sw.dir > 0 ? -70 + k * 620 : W + 70 - k * 620;
  ST.sweeper.setPosition(x, sw.y);
  if (!sw.hit && Math.abs(h.x - x) < 66 && Math.abs(h.y - sw.y) < 12) { sw.hit = true; G.hurt(); }
  if (k >= 1) { ST.sweep = null; ST.sweeper.setVisible(false); ST.ruler.setVisible(true); }
}

// ---------- walls block heroes ----------

function keepOut(G) {
  const h = G.hero, p = ST.prev, q = { x: h.x, y: h.y };
  if (p && Math.hypot(q.x - p.x, q.y - p.y) < 30 && (p.x !== q.x || p.y !== q.y)) {
    const w = wallHit(p, q);
    if (w) {   // slide along the wall instead
      const k = (q.x - p.x) * w.ux + (q.y - p.y) * w.uy;
      let s = { x: p.x + w.ux * k, y: p.y + w.uy * k };
      if (wallHit(p, s) || s.y < FLOOR.top || s.y > FLOOR.bottom) s = p;
      h.x = s.x; h.y = s.y;
      h.setDepth(h.y);
    }
  }
  ST.prev = { x: h.x, y: h.y };
}

// ---------- what you see on the map ----------

// The target your next shot would hit, as the arena picks it.
function aimOf(G, from) {
  const o = { x: from.x, y: from.y - 14 };
  const best = drawer.targets(G).map(t => ({ t, d: Math.hypot(t.x - o.x, t.y - o.y) })).filter(c => c.d <= 130).sort((a, b) => (b.t.open - a.t.open) || a.d - b.d)[0];
  return best ? best.t : null;
}

function drawFx(G, dt) {
  const fx = ST.fx, ui = ST.ui;
  fx.clear(); ui.clear();
  if (ST.fav) {
    const [x0, x1] = ST.fav, top = FLOOR.top - 4;
    fx.fillStyle(0xffc840, 0.2).fillRect(x0, top, x1 - x0, FLOOR.bottom + 6 - top);
    // dark dashed edges so the band reads on the yellow map
    for (let y = top; y < FLOOR.bottom + 6; y += 8) { fx.fillStyle(0x7a3c10, 0.75).fillRect(x0, y, 2, 5); fx.fillRect(x1 - 2, y, 2, 5); }
    ST.favTag.setPosition((x0 + x1) / 2, FLOOR.bottom - 2).setVisible(true);
  } else ST.favTag.setVisible(false);
  const sw = ST.sweep;
  if (sw && sw.left > 0) {
    const on = Math.floor(sw.left / 100) % 2;
    fx.fillStyle(0xff4a3a, on ? 0.2 : 0.34).fillRect(16, sw.y - 12, W - 32, 24);
    fx.lineStyle(1, 0xff6a50, 1).lineBetween(16, sw.y - 12, W - 16, sw.y - 12).lineBetween(16, sw.y + 12, W - 16, sw.y + 12);
  }
  ST.aims.forEach(a => {
    const on = Math.floor(a.left / 90) % 2 ? 0.5 : 1;
    if (a.fan) for (let i = 0; i < 7; i++) { const ang = Math.PI / 2 + (i - 3) * 0.32; fx.lineStyle(1, 0xff6a50, on).lineBetween(a.x, a.y, a.x + Math.cos(ang) * 46, a.y + Math.sin(ang) * 46); }
    else { ui.lineStyle(1, 0xff6a50, on * 0.8).lineBetween(NIB.x, NIB.y, a.x, a.y); ui.lineStyle(1, 0xff6a50, on).strokeRect(a.x - 4, a.y - 4, 8, 8); }
  });
  ST.gapGlow = ST.gapGlow.filter(g => { g.left -= dt; const k = Math.floor(g.left / 160) % 2 ? 0.7 : 0.35; ui.lineStyle(2, 0x9cf0a0, k).strokeRect(g.x - 15, g.y - 12, 30, 18); return g.left > 0; });
  // the soft ink's timer, and how many hits each anchor still needs
  ST.lines.forEach(l => {
    if (l.state !== 'soft') return;
    const m = along(l.L, 0.5), n = normal(l.L), bx = Math.round(m.x + n.x * 32 - 15), by = Math.round(m.y + n.y * 32);
    const k = Math.max(0, l.left / l.soft);
    ui.fillStyle(0x140f26, 0.9).fillRect(bx - 1, by - 1, 32, 6);
    ui.fillStyle(l.left < 2000 ? 0xff5a3a : 0x8c9ce0, 1).fillRect(bx, by, Math.round(30 * k), 4);
    const needN = needed();
    l.props.forEach(p => {
      if (!p.anchor || p.broken) return;
      const left = Math.max(0, needN - teamHits(G, p.id)), w = needN * 4 - 1, x0 = Math.round(p.x - w / 2);
      for (let i = 0; i < needN; i++) { ui.fillStyle(0x140f26, 1).fillRect(x0 + i * 4 - 1, p.y + 3, 5, 5); ui.fillStyle(i < left ? 0xe8eef8 : 0x3a4060, 1).fillRect(x0 + i * 4, p.y + 4, 3, 3); }
    });
  });
  // a little bracket on what FIRE would hit
  if (!G.frozen && !G.down && !G.over) {
    const t = aimOf(G, G.hero);
    if (t && t.open) {
      const x = Math.round(t.x), y = Math.round(t.y), r = t.pen ? 12 : 11;
      ui.fillStyle(0xffffff, 0.9);
      for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { ui.fillRect(x + sx * r - (sx > 0 ? 3 : 0), y + sy * r, 4, 1); ui.fillRect(x + sx * r, y + sy * r - (sy > 0 ? 3 : 0), 1, 4); }
    }
  }
}

// ---------- phases ----------

function clearPhase(G) {
  ST.lines.forEach(l => { [l.mark, l.ink].forEach(i => i && i.destroy()); l.props.forEach(p => p.img.destroy()); });
  ST.walls.forEach(w => w.img.destroy());
  ST.shots.forEach(s => s.img.destroy());
  ST.tags.forEach(t => t.destroy());
  ST.lines = []; ST.walls = []; ST.shots = []; ST.aims = []; ST.tags = []; ST.gapGlow = [];
  ST.sweep = null; ST.sweeper.setVisible(false); ST.ruler.setVisible(true);
  ST.fav = null;
  if (ST.penLeft > 0) { ST.penLeft = 0; ST.pen.setTexture('anim_bd_pen0').setPosition(PEN_REST.x, PEN_REST.y).setRotation(PEN_REST.a); }
  G.clearShells();
  ST.fx.clear(); ST.ui.clear();
}

function startPhase(G, n) {
  ST.phase = n;
  ST.t = 0; ST.n = 0; ST.wave = 0; ST.waveIn = 900; ST.atk = 0; ST.atkIn = 2400; ST.sweeps = 0; ST.washed = 0;
  ST.myHits = {}; ST.myVill = []; ST.their = []; ST.theirVill = []; ST.need = need(G);
  ST.fav = n === 2 ? FAV[0] : null;
  ST.prev = null;
}

// ---------- the demos: each phase shows its trick, with no fighting ----------

function demoScript(G, n) {
  const h = G.hero;
  if (n === 1) {
    let a, b;
    return [
      [100, () => floatText(G, 240, 150, 'Hardening Borders', '#ffd75e')],
      [300, () => { a = newLine(G, 0, { mark: 900, soft: 20000, kinds: ['road', 'well', 'school'], quiet: true }); }],
      [2300, () => fakeShot(G, h, { x: a.props[1].x, y: a.props[1].y - 9 }, () => { a.props[1].img.setTint(0xff9a8a); floatText(G, a.props[1].x, a.props[1].y - 30, 'A village well. Hitting it costs a heart.', '#ff8a7a'); G.time.delayedCall(200, () => a.props[1].img.clearTint()); })],
      [3900, () => fakeShot(G, h, { x: a.props[0].x, y: a.props[0].y - 9 }, () => breakProp(G, a, a.props[0]))],
      [4500, () => fakeShot(G, h, { x: a.props[2].x, y: a.props[2].y - 9 }, () => breakProp(G, a, a.props[2]))],
      [5700, () => { b = newLine(G, 1, { mark: 600, soft: 900, kinds: ['rail', 'shrine'], quiet: true }); }],
      [6100, () => floatText(G, 240, 200, 'Leave a road, railway or school standing and the ink sets into a wall.', '#ffd0c8')],
      [9000, null]
    ];
  }
  if (n === 2) {
    return [
      [100, () => floatText(G, 240, 150, 'Divide and Rule', '#ffd75e')],
      [300, () => { newLine(G, 3, { mark: 800, soft: 20000, quiet: true }); newLine(G, 4, { mark: 800, soft: 20000, quiet: true }); }],
      [1600, () => floatText(G, 91, 200, 'It favors one side, as the Belgians favored the Tutsi. Its shots hit harder there.', '#ffe8a0')],
      [3000, () => { const keep = { x: h.x, y: h.y }; h.x = 90; h.y = 200; pins(G); h.x = keep.x; h.y = keep.y; }],
      [6400, null]
    ];
  }
  return [
    [100, () => floatText(G, 240, 150, 'Partition', '#ffd75e')],
    [300, () => newLine(G, 5, { mark: 900, soft: 20000, quiet: true })],
    [1800, () => floatText(G, 330, 200, 'One line through the middle. Break all three before it sets.', '#ffd0c8')],
    [5200, null]
  ];
}

// ---------- the exported fight ----------

export const drawer = {
  name: 'The Border Drawer',
  phases: 3,
  home: { x: 240, y: 222 },
  area: { top: FLOOR.top, bottom: FLOOR.bottom },
  bossAt: { x: 240, y: BOSS_Y },
  teamHp: 0.6,
  boss: null,
  winTitle: 'THE PEN SNAPS',
  recap: 'The borders the colonial powers drew across Africa and Asia were arbitrary. Some cut peoples apart, like the Kurds and the Somalis. Others threw rival groups together. Colonial roads, railways, marketing systems and schools hardened those lines. Divide and rule favored some groups, like the Tutsi minority under the Belgians. In 1947 Pakistan split from India amid great bloodshed.',
  lost: 'The Drawer filed its map. Break the road, railway and school before the ink sets, and leave the wells and shrines alone.',
  wonLine: time => `The pen snapped: ${time}`,

  paint(G) {
    const A = G.A;
    A.image(A.bake('bd_table', W, H, paintTable));
    A.bake('bd_body', BOSS_W, BOSS_H, paintDrawer, { outline: true });
    A.bake('bd_ruler', RULER_W, RULER_H, paintRuler, { outline: true });
    A.bake('bd_pen0', PEN_W, PEN_H, paintPen(false), { outline: true });
    A.bake('bd_pen1', PEN_W, PEN_H, paintPen(true), { outline: true });
    for (const k in ANCHORS) A.bake('bd_' + k, PROP_W, PROP_H, ANCHORS[k], { outline: true });
    for (const k in VILLAGE) A.bake('bd_' + k, PROP_W, PROP_H, VILLAGE[k], { outline: true });
    A.bake('bd_pin', 16, 16, paintPin, { outline: true });
    A.bake('bd_sheet', 18, 15, paintSheet, { outline: true });
    A.bake('bd_foot', 30, 14, paintFoot);
    // each line's red mark, wet ink and hardened wall, baked once
    const boxes = LAYS.map((L, i) => {
      const bb = boxOf(L), at = fn => c => { c.save(); c.translate(-bb.x, -bb.y); fn(c); c.restore(); };
      A.bake('bd_mk' + i, bb.w, bb.h, at(c => paintMark(c, L.a, L.b)));
      A.bake('bd_ik' + i, bb.w, bb.h, at(c => paintInk(c, L.a, L.b, i + 3)));
      A.bake('bd_wl' + i, bb.w, bb.h, at(c => paintWall(c, L.a, L.b, L.gap, i + 2)));
      return bb;
    });
    const shadow = G.add.ellipse(258, BOSS_Y + 57, 104, 16, 0x1a0c08, 0.4).setDepth(9);
    const body = G.add.image(240, BOSS_Y, 'anim_bd_body').setDepth(10);
    const rul = G.add.image(RULER_REST.x, RULER_REST.y, 'anim_bd_ruler').setOrigin(0.5, 4 / RULER_H).setRotation(RULER_REST.a).setDepth(11);
    const pen = G.add.image(PEN_REST.x, PEN_REST.y, 'anim_bd_pen0').setRotation(PEN_REST.a).setDepth(12);
    const sweeper = G.add.image(-100, 200, 'anim_bd_ruler').setScale(2).setRotation(Math.PI / 2).setDepth(395).setVisible(false);
    const fx = G.add.graphics().setDepth(3), ui = G.add.graphics().setDepth(300);
    const favTag = txt(G, 0, 0, 'favored side', { size: 12, ox: 0.5, oy: 1, color: '#ffe8a0' }).setDepth(7).setVisible(false);
    favTag.setStroke('#3a2410', 3);
    this.boss = body;
    this.view = { boxes, shadow, body, ruler: rul, pen, sweeper, fx, ui, favTag };
    ST = { ...this.view, phase: 1, lines: [], walls: [], shots: [], aims: [], tags: [], gapGlow: [], myHits: {}, myVill: [], their: [], theirVill: [], penLeft: 0 };
  },

  start(G) {
    ST = { ...ST, ...this.view, gone: false, demo: false, t: 0, clang: 0 };
    const hull = G.hero.list[G.hero.list.length - 1];
    hull.setTexture('anim_bd_foot').setScale(1);
    startPhase(G, G.phase);
  },

  nextPhase(G) {
    clearPhase(G);
    startPhase(G, G.phase);
  },

  demo(G, done) {
    const n = G.phase, steps = demoScript(G, n), end = steps[steps.length - 1][0];
    ST.demo = true;
    let t = 0;
    const ticking = G.time.addEvent({ delay: 30, loop: true, callback: () => {
      t += 30;
      ST.t += 30;
      steps.forEach(([ms, fn]) => { if (fn && t >= ms && t - 30 < ms) fn(); });
      lineStep(G, 30); shotStep(G, 30); penStep(G, 30); drawFx(G, 30);
      if (t >= end) {
        ticking.remove();
        ST.demo = false;
        clearPhase(G);
        startPhase(G, n);
        done();
      }
    } });
  },

  targets(G) {
    if (!ST) return [];
    const h = G.hero, list = [{ x: 240, y: BOSS_Y + 8, body: true, open: false }];
    if (ST.penLeft > 0) list.push({ x: PEN_HIT.x, y: PEN_HIT.y, pen: true, open: true });
    ST.lines.forEach(l => { if (l.state === 'soft') l.props.forEach(p => { if (!p.broken) list.push({ x: p.x, y: p.y - 9, prop: p, line: l, open: true }); }); });
    return list.filter(t => see(h, t));
  },

  hit(G, t) {
    if (t.body) {
      burst(G, t.x + (Math.random() - 0.5) * 40, t.y, 0xe8dcb8, 4, 12);
      if (G.clock - ST.clang > 1500) { ST.clang = G.clock; tag(G, t.x, t.y + 30, 'The clerk files it away.', '#e8dcb8', 900); }
      return;
    }
    if (t.pen) {
      if (ST.penLeft <= 0) return;
      burst(G, PEN_HIT.x, PEN_HIT.y, 0xffd75e, 10, 22);
      burst(G, PEN_HIT.x, PEN_HIT.y, 0x1a2040, 6, 16);
      sfx.play('crack');
      ST.pen.setTint(0xffffff); G.time.delayedCall(70, () => ST && ST.pen.clearTint());
      G.damage(PEN_DMG);
      return;
    }
    const p = t.prop, l = t.line;
    if (!p || p.broken || l.state !== 'soft') return;
    if (!p.anchor) {
      p.cracks++;
      p.img.setTint(0xff9a8a); G.time.delayedCall(90, () => p.img.clearTint());
      if (p.cracks < 2) { floatText(G, p.x, p.y - 30, 'That is a village ' + NAMES[p.kind] + '. Leave it!', '#ff8a7a'); sfx.play('bad'); return; }
      return breakVillage(G, l, p, true);
    }
    ST.myHits[p.id] = (ST.myHits[p.id] || 0) + 1;
    G.mine('ah', ST.myHits);
    if (teamHits(G, p.id) >= needed()) return breakProp(G, l, p);
    burst(G, p.x, p.y - 8, 0xc8d4ec, 5, 14);
    sfx.play('crack');
    p.img.setTint(0xffd0a0); G.time.delayedCall(80, () => !p.broken && p.img.clearTint());
  },

  update(G, dt) {
    ST.t += dt;
    keepOut(G);
    readTeam(G);
    const ph = G.phase;
    waveStep(G, dt);
    lineStep(G, dt);
    if (G.phase !== ph || G.over) return;
    attackStep(G, dt);
    shotStep(G, dt);
    penStep(G, dt);
    drawFx(G, dt);
  },

  // The pen snaps, the ink drains, and the peoples printed on the map join up.
  finale(G, done) {
    ST.gone = true;
    ST.lines.forEach(l => { [l.mark, l.ink].forEach(i => i && i.destroy()); l.props.forEach(p => p.img.destroy()); });
    ST.shots.forEach(s => s.img.destroy());
    ST.lines = []; ST.shots = []; ST.aims = []; ST.sweep = null; ST.fav = null;
    ST.sweeper.setVisible(false);
    ST.fx.clear(); ST.ui.clear(); ST.favTag.setVisible(false);
    ST.walls.forEach(w => G.tweens.add({ targets: w.img, alpha: 0, duration: 1600, delay: 600 }));
    ST.walls = [];
    sfx.play('boom');
    G.cameras.main.shake(500, 0.01);
    const half = G.add.image(PEN_HIT.x, PEN_OPEN.y + 12, 'anim_bd_pen1').setDepth(13).setScale(1, 0.5).setOrigin(0.5, 0);
    ST.pen.setTexture('anim_bd_pen1').setPosition(PEN_OPEN.x, PEN_OPEN.y);
    G.tweens.add({ targets: ST.pen, rotation: -1.4, x: PEN_OPEN.x - 30, y: PEN_OPEN.y + 50, alpha: 0, duration: 1300, ease: 'Quad.easeIn' });
    G.tweens.add({ targets: half, rotation: 1.6, x: PEN_OPEN.x + 34, y: PEN_OPEN.y + 64, alpha: 0, duration: 1300, ease: 'Quad.easeIn', onComplete: () => half.destroy() });
    burst(G, PEN_HIT.x, PEN_HIT.y, 0x1a2040, 24, 40);
    burst(G, PEN_HIT.x, PEN_HIT.y, 0xffd75e, 16, 30);
    floatText(G, 240, 150, 'The pen snaps!', '#ffd75e');
    // the Drawer folds up, and a warm light comes over the whole map
    G.tweens.add({ targets: ST.body, alpha: 0.35, scaleY: 0.9, y: BOSS_Y + 8, duration: 2200, delay: 400 });
    G.tweens.add({ targets: [ST.ruler, ST.shadow], alpha: 0, duration: 1400, delay: 400 });
    const glow = G.add.rectangle(W / 2, (FLOOR.top + FLOOR.bottom) / 2 + 10, W - 32, FLOOR.bottom - FLOOR.top + 50, 0xffe0a0, 0).setDepth(8);
    G.tweens.add({ targets: glow, fillAlpha: 0.22, duration: 1200, delay: 1200, yoyo: true, hold: 600 });
    G.time.delayedCall(1700, () => floatText(G, 240, 196, 'The ink drains away, and the peoples on the map join up.', '#fff0c8'));
    G.time.delayedCall(4400, done);
  }
};

// For the watch page's bots: what they need to read the map.
export const BD = { LAYS, PEN_HIT, PEN_DMG, SPLASH, need, teamHits, wallHit, see, segD, along, normal, sideOf, aimOf, inFav, FLOOR };

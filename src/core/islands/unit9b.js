// Unit 9, second island: Modern World. A warm evening. Mount Fuji, neon towers
// and a bullet train stand to the north (chapter 29), India's parliament,
// street and paddy fields lie to the west (chapter 28) and a summit in Paris
// with turbines out at sea to the east (chapter 30).

import { grid, homeGate, topic, O } from '../islandkit.js';
import { TILE } from '../tiles.js';
import { pen, road, paintLand, scatter, noise, rnd } from './unit6.js';
import { skyline, streetLamp, stall, car } from './unit9.js';
import { CAST as C28 } from '../../chapters/ch28/art.js';
import { CAST as C29 } from '../../chapters/ch29/art.js';
import { CAST as C30 } from '../../chapters/ch30/art.js';

const SAND = ['#f0c890', '#d09a62', '#946640'];
const STONE = ['#e8e4da', '#c2bdb2', '#8a857e'];
const CONC = ['#c2c0c4', '#98969e', '#64626e'];
const GLASS = ['#c8f4ff', '#6ab8d8', '#2e6a8e'];
const WHITE = ['#ffffff', '#dcdfea', '#9ea2b8'];
const DARK = ['#5a5668', '#3c3848', '#282432'];
const RED = ['#f0705a', '#c83c30', '#82221c'];
const WOOD = ['#a8805a', '#76543c', '#4a3428'];
const GREEN = ['#8ccc6a', '#4e9048', '#2e6434'];
const PINK = ['#ffd0e4', '#f090bc', '#b0527c'];
const GLOW = '#ffe0a0';

// ---------- the north ----------

// Mount Fuji against an evening sun. 260 x 120.
function fuji(k) {
  const { P, ball } = pen(k);
  ball(196, 34, 24, 22, ['#ffd890', '#ffa860', '#ee7058'], null);
  const width = y => { const t = (y - 16) / 103; return Math.round(30 + t * t * 130 + t * 90); };
  for (let y = 16; y < 119; y++) {
    const w = width(y), x = 130 - (w >> 1);
    P(O, x - 1, y, w + 2, 1); P('#5a4a86', x, y, w, 1); P('#46386c', x + Math.round(w * 0.6), y, w - Math.round(w * 0.6), 1); P('#7a68a8', x, y, Math.max(2, w >> 4), 1);
    // the snow follows the slopes, running further down in the gullies
    for (let sx = x + 1; sx < x + w - 1; sx++) if (y < 30 + Math.abs(Math.sin(sx * 0.33)) * 14 + rnd(sx, 3) * 4) P(sx < x + w * 0.6 ? '#f4ecff' : '#c0b4e0', sx, y);
  }
  P(O, 114, 15, 33, 2); P('#7a68a8', 124, 16, 13, 2);
}

// A five storey pagoda. 54 x 96.
function pagoda(k) {
  const { P, box, trap } = pen(k);
  k.shadow(5, 90, 46, 5, 0.45);
  box(9, 86, 36, 9, STONE);
  for (let i = 0; i < 5; i++) {
    const y = 72 - i * 15, w = 30 - i * 3, x = 27 - (w >> 1);
    box(x, y + 4, w, 11, RED); P(GLOW, 24, y + 7, 6, 6);
    trap(27, y - 1, w + 2, w + 16, 6, DARK); P('#e8c060', 27 - (w >> 1) - 8, y + 4, 2, 2); P('#e8c060', 27 + (w >> 1) + 6, y + 4, 2, 2);
  }
  box(26, 0, 3, 12, ['#f8d870', '#d0a030', '#8a6418']);
  k.L(27, 68, 40, [255, 160, 100], 0.6);
}

// The red shrine gate that frames the way in. 84 x 70.
function torii(k) {
  const { P, box } = pen(k);
  k.shadow(5, 64, 74, 5, 0.45);
  for (const x of [13, 63]) { box(x, 16, 8, 51, RED); box(x - 2, 62, 12, 7, DARK); }
  box(6, 22, 72, 6, RED); box(2, 8, 80, 8, RED); P(O, 0, 3, 84, 6); P('#3a2a3a', 1, 4, 82, 4);
  box(36, 14, 12, 12, DARK); P('#f4d060', 40, 16, 4, 8);
  k.L(42, 40, 44, [255, 120, 90], 0.6);
}

// A white bullet train on its viaduct. 92 x 46. `nose` is the front car.
const train = nose => k => {
  const { P, box, ball } = pen(k);
  k.shadow(2, 42, 90, 4, 0.5);
  box(0, 28, 92, 8, CONC);
  for (const x of [4, 42, 80]) box(x, 34, 8, 12, CONC);
  const from = nose ? 14 : 0;
  box(from, 8, 92 - from, 21, WHITE);
  if (nose) { ball(20, 20, 17, 8, WHITE); P('#20284a', 12, 13, 10, 5); P('#fff4b0', 3, 21, 4, 3); k.L(2, 22, 24, [255, 244, 180], 1); }
  P('#2a68c8', from + 2, 22, 90 - from, 3);
  for (let x = nose ? 28 : 5; x < 86; x += 10) { P(O, x, 11, 8, 8); P(GLOW, x + 1, 12, 6, 6); }
  P(O, nose ? 66 : 44, 9, 1, 19);
  k.L(46, 15, 34, [255, 224, 160], 0.55);
};

// A paper lantern on a post. 16 x 36.
function lantern(k) {
  const { box, ball, P } = pen(k);
  k.shadow(2, 32, 12, 3, 0.4);
  box(6, 16, 4, 19, WOOD); ball(8, 10, 6, 8, ['#ffb080', '#e8503c', '#9a2a20']);
  box(4, 0, 8, 4, DARK); box(4, 17, 8, 4, DARK);
  for (const y of [7, 11, 14]) P('#ffd890', 3, y, 10, 1);
  k.L(8, 11, 28, [255, 130, 90], 0.95);
}

// ---------- the west ----------

// India's round parliament house, ringed with columns. 132 x 100.
function parliament(k) {
  const { P, box, ball } = pen(k);
  k.shadow(8, 93, 120, 6, 0.5);
  ball(66, 32, 28, 20, SAND); box(63, 4, 6, 11, SAND); P(O, 65, 0, 2, 6); ['#e89a30', '#f4f1e8', '#2f8a4a'].forEach((c, i) => P(c, 67, i * 2, 11, 2));
  for (const x of [22, 100]) { ball(x, 34, 9, 8, SAND); box(x - 2, 23, 4, 5, SAND); }
  box(8, 36, 116, 11, SAND); for (let x = 12; x < 120; x += 8) P(SAND[2], x, 40, 3, 4);
  box(12, 45, 108, 38, ['#8a5a3a', '#6e4630', '#4a2e20']);
  for (let x = 15; x < 118; x += 10) { P(GLOW, x + 4, 54, 3, 18); box(x - 2, 47, 6, 36, SAND); }
  box(8, 82, 116, 8, SAND); box(4, 89, 124, 10, ['#d8a878', '#b07e50', '#7a5434']);
  P(O, 57, 64, 18, 26); P('#3a2418', 58, 65, 16, 25); P('#c8985e', 65, 65, 1, 25);
  k.L(66, 72, 60, [255, 190, 110], 0.85); k.L(66, 26, 34, [255, 210, 140], 0.4);
}

// A cinema with a painted film poster. 66 x 66.
function cinema(k) {
  const { P, box, ball } = pen(k);
  k.shadow(3, 61, 60, 4, 0.5);
  box(3, 18, 60, 46, ['#f0a0b8', '#c86884', '#8a4058']); box(0, 11, 66, 9, SAND); box(20, 2, 26, 11, ['#f0a0b8', '#c86884', '#8a4058']);
  P('#ffffff', 25, 5, 16, 3);
  P(O, 9, 23, 48, 25); P('#3a6ab0', 10, 24, 46, 23);
  ball(23, 36, 7, 7, ['#f0c090', '#d89a6a', '#a86c46']); P('#1a1418', 16, 27, 15, 5);
  ball(43, 37, 6, 6, ['#f0c090', '#d89a6a', '#a86c46']); P('#1a1418', 37, 30, 13, 5); P('#f4d03f', 12, 42, 42, 3);
  for (let x = 4; x < 64; x += 5) P(GLOW, x, 15, 2, 2);
  P(O, 26, 50, 14, 14); P('#4a2438', 27, 51, 12, 13);
  k.L(33, 36, 44, [255, 180, 210], 0.75); k.L(33, 14, 34, [255, 224, 160], 0.6);
}

// An old banyan, its roots hanging. 90 x 80.
function banyan(k) {
  const { P, box, ball, line } = pen(k);
  k.shadow(12, 72, 66, 6, 0.45);
  box(38, 36, 14, 40, WOOD);
  for (const [x, y] of [[18, 40], [28, 44], [60, 42], [72, 38]]) line(x, y, x + (x < 45 ? 2 : -2), 74, '#76543c', 2);
  for (const [x, y, rx, ry] of [[45, 24, 30, 20], [20, 34, 18, 13], [70, 32, 18, 13], [34, 14, 18, 12], [60, 16, 17, 11]]) ball(x, y, rx, ry, GREEN);
  for (let i = 0; i < 46; i++) P(GREEN[0], 12 + Math.floor(rnd(i, 1, 4) * 64), 8 + Math.floor(rnd(i, 2, 4) * 30), 3, 2);
}

// A three wheeled auto rickshaw. 32 x 28.
function rickshaw(k) {
  const { P, box, ball } = pen(k);
  k.shadow(2, 24, 28, 3, 0.45);
  box(3, 3, 24, 8, ['#ffe070', '#f0c020', '#a87c10']); box(5, 10, 3, 8, DARK); box(22, 10, 3, 8, DARK); P('#9ad8f0', 9, 11, 12, 6);
  box(2, 16, 28, 8, ['#60b060', '#34843e', '#1e5428']); P('#fff4c0', 27, 18, 3, 3);
  for (const x of [8, 24]) ball(x, 24, 3, 3, DARK);
  k.L(29, 19, 14, [255, 240, 180], 0.8);
}

// A tube well pouring into its trough. 40 x 34.
function well(k) {
  const { P, box, line } = pen(k);
  k.shadow(3, 29, 34, 3, 0.4);
  box(4, 20, 20, 11, STONE); P('#6ac0e8', 6, 22, 16, 3); box(27, 8, 6, 23, ['#7a9ab0', '#56748a', '#384e60']);
  line(29, 10, 14, 12, O, 4); line(29, 11, 14, 13, '#7a9ab0', 2); P('#c8f0ff', 13, 14, 3, 8); line(31, 9, 38, 3, O, 2);
}

// ---------- the east ----------

// The summit hall in Paris: a glass dome and the flags of many nations. 124 x 96.
function summit(k) {
  const { P, box, ball, line } = pen(k);
  k.shadow(8, 89, 112, 6, 0.5);
  ball(62, 38, 40, 30, GLASS);
  for (const dx of [-28, -14, 0, 14, 28]) line(62, 9, 62 + dx, 48, '#2e6a8e');
  for (const y of [22, 36]) P('#2e6a8e', 27, y, 70, 1);
  box(10, 48, 104, 9, STONE); box(16, 56, 92, 30, STONE);
  for (const x of [22, 38, 74, 90]) { P(O, x, 62, 11, 19); P(GLOW, x + 1, 63, 9, 17); P(STONE[2], x + 5, 63, 1, 17); }
  P(O, 54, 61, 16, 25); P('#3a4a6a', 55, 62, 14, 24); P(O, 61, 62, 1, 24); box(6, 85, 112, 8, STONE); box(2, 91, 120, 4, CONC);
  [['#e8503c', 3], ['#f4c430', 15], ['#3a7ae0', 100], ['#3aa84a', 112]].forEach(([c, x], i) => {
    const t = 20 + (i % 2) * 5;
    P(O, x + 1, t, 2, 68); P(O, x + 2, t + 1, 9, 9); P(c, x + 3, t + 2, 7, 7);
  });
  k.L(62, 66, 58, [190, 230, 255], 0.7); k.L(62, 30, 42, [150, 220, 255], 0.5);
}

// The iron tower, gold at night. 66 x 156.
function eiffel(k) {
  const { P, line } = pen(k);
  k.shadow(6, 150, 54, 5, 0.45);
  const half = y => 2 + Math.round(((y - 14) / 138) ** 2.2 * 29);
  for (let y = 14; y < 153; y++) for (const s of [-1, 1]) {
    const x = 33 + s * half(y);
    P(O, x - 3, y, 7, 1); P(s < 0 ? '#f4c870' : '#b8863c', x - 2, y, 5, 1);
  }
  for (let y = 20; y < 122; y += 9) { const a = half(y), b = half(y + 9); line(33 - a, y, 33 + b, y + 9, '#c8964a'); line(33 + a, y, 33 - b, y + 9, '#c8964a'); }
  for (const y of [54, 98]) { const w = half(y) + 5; P(O, 33 - w, y - 1, w * 2, 7); P('#e8b858', 33 - w + 1, y, w * 2 - 2, 5); for (let x = 33 - w + 3; x < 33 + w - 2; x += 4) P('#fff4c0', x, y + 2, 2, 2); }
  for (let a = 0; a <= 3.15; a += 0.08) P('#f4c870', Math.round(33 - Math.cos(a) * 19), Math.round(148 - Math.sin(a) * 22), 2, 3);
  P(O, 31, 2, 5, 13); P('#f4c870', 32, 3, 3, 11); P('#ff6a6a', 32, 0, 3, 3);
  k.L(33, 56, 36, [255, 200, 110], 0.7); k.L(33, 110, 48, [255, 200, 110], 0.7); k.L(33, 2, 20, [255, 120, 100], 0.9);
}

// A wind turbine on its pile. 56 x 100.
function turbine(k) {
  const { trap, ball, line, box, P } = pen(k);
  P('rgba(230,240,255,0.5)', 17, 95, 22, 2); box(21, 88, 14, 9, ['#f0c040', '#c8921c', '#865c0c']);
  trap(28, 32, 3, 8, 58, WHITE);
  for (const [x, y] of [[28, 2], [2, 45], [54, 45]]) { line(28, 31, x, y, O, 5); line(28, 31, x, y, '#f4f1ea', 3); }
  ball(28, 31, 4, 4, WHITE); P('#ff6a6a', 27, 25, 3, 2);
  k.L(28, 25, 18, [255, 120, 110], 0.8);
}

function solar(k) {
  const { P, box } = pen(k);
  k.shadow(3, 25, 56, 3, 0.4);
  for (const x of [2, 32]) {
    box(x + 12, 17, 4, 10, STONE); box(x, 4, 28, 16, ['#5a7ae0', '#2e4a9a', '#1c2e66']);
    for (let i = 7; i < 26; i += 7) P('#9ab4f4', x + i, 5, 1, 14);
    P('#9ab4f4', x + 1, 11, 26, 1); P('#e8f0ff', x + 3, 6, 3, 3);
  }
}

// A cafe table under a sunshade. 36 x 36.
function cafe(k) {
  const { P, box, ball, trap } = pen(k);
  k.shadow(3, 31, 30, 4, 0.45);
  box(17, 9, 2, 24, DARK); box(10, 23, 16, 4, WOOD);
  for (const x of [3, 27]) { box(x, 25, 7, 4, RED); box(x + 2, 29, 2, 6, DARK); }
  trap(18, 2, 4, 32, 10, RED); for (let x = 6; x < 32; x += 8) P('#fbf4e4', x, 8, 4, 4);
  ball(23, 21, 2, 2, ['#ffffff', '#e8f0ff', '#a0b0c8']); P(GLOW, 13, 19, 3, 3);
  k.L(14, 20, 24, [255, 210, 140], 0.8);
}

// A blossom or a leafy tree. 40 x 52.
const tree = leaf => k => {
  const { P, ball, box } = pen(k);
  k.shadow(6, 46, 28, 4, 0.45);
  box(17, 28, 7, 22, WOOD);
  ball(20, 18, 16, 15, leaf); ball(10, 25, 8, 7, leaf, null); ball(30, 15, 8, 7, leaf, null);
  for (const [x, y] of [[10, 10], [18, 5], [27, 20], [14, 21], [23, 12], [8, 24]]) P(leaf[0], x, y, 3, 2);
};

export default function unit9b() {
  const COLS = 34, ROWS = 30;
  const g = grid(COLS, ROWS);
  g.area(23, 21, 9, 6, '~');   // the sea off the eastern shore
  g.area(3, 23, 4, 2, '~');    // a village pond
  const map = g.done(), W = COLS * TILE, H = ROWS * TILE;
  const way = road(W, H,
    [[272, 348], [270, 312], [272, 276]],
    [[272, 276], [228, 286], [176, 292], [130, 278]],
    [[272, 276], [272, 232], [272, 190]],
    [[272, 276], [316, 286], [370, 292], [416, 278]]);
  const north = (x, y) => y < 190 + Math.sin(x / 29) * 8;
  const west = (x, y) => x < 248 + Math.sin(y / 19) * 16;
  const pick = (n, set) => set[n < 0.36 ? 0 : n < 0.52 ? 1 : n < 0.68 ? 2 : 3];
  const colorAt = (x, y) => {
    const d = way(x, y) + (noise(x, y, 7, 4) - 0.5) * 2;
    const n = noise(x, y, 24, 61) * 0.7 + noise(x, y, 7, 62) * 0.3;
    if (d < 15) {   // setts: warm sandstone in the west, pale stone elsewhere
      const row = y >> 2, off = row % 2 ? 4 : 0, col = Math.floor((x + off) / 8);
      const set = north(x, y) ? ['#77708e', '#857e9c', '#938caa', '#4c4664'] : west(x, y) ? ['#c49470', '#d2a27c', '#dcb08a', '#855c48'] : ['#a8a4b4', '#b6b2c0', '#c4c0cc', '#6c687c'];
      if ((y & 3) === 3 || (x + off) % 8 === 0) return set[3];
      return set[Math.floor(rnd(col, row, 5) * 3)];
    }
    if (d < 18) return d < 16.5 ? '#e8dcc8' : '#3a2c3c';
    if (north(x, y)) {   // dark city paving
      if (x % 20 === 0 || y % 14 === 0) return '#30284a';
      return pick(rnd(x / 20 | 0, y / 14 | 0, 7), ['#453a68', '#4c4070', '#534678', '#403662']);
    }
    if (west(x, y)) {
      if (y > 310) {   // paddy fields, water between the rows
        if (x % 48 < 3 || y % 34 < 3) return '#8a6238';
        return y % 6 < 2 ? (n < 0.5 ? '#5a8a9a' : '#6a9aa4') : n < 0.5 ? '#6a9a3c' : '#80ac44';
      }
      return pick(n, ['#a86c40', '#b47846', '#c0844c', '#96703c']);
    }
    if (y > 300) return pick(n, ['#3f7a54', '#488660', '#52926a', '#5c9e72']);   // parkland by the sea
    const row = y >> 3, off = row % 2 ? 8 : 0;   // the Paris square
    if (y % 8 === 0 || (x + off) % 16 === 0) return '#565470';
    return pick(rnd((x + off) >> 4, row, 3), ['#74728e', '#7e7c98', '#8886a2', '#6c6a86']);
  };
  const land = paintLand(map, colorAt, ['#2a1c34', '#d8c4a8']);

  const ground = k => {
    const P = k.P;
    land(k);
    scatter(map, 9, 29, (x, y, r) => {
      if (way(x, y) < 19) return;
      if (north(x, y)) { if (r < 0.08) P('#7a6ea8', x, y, 4, 1); }
      else if (west(x, y)) { if (y > 310) { if (r < 0.3) { P('#b8d860', x, y, 1, 3); P('#4a7a2c', x + 2, y, 1, 3); } } else if (r < 0.1) { P('#e8b070', x, y, 3, 2); P('#6a4428', x, y + 2, 3, 1); } else if (r < 0.14) P(['#ff9a30', '#ff5a8a'][x % 2], x, y, 3, 2); }
      else if (y > 300) { if (r < 0.14) { P('#8ccc8a', x, y, 1, 3); P('#2c5a3c', x + 2, y + 1, 1, 2); } else if (r < 0.19) P(['#f4f1e8', '#ffd040', '#ff90b8'][x % 3], x, y, 3, 2); }
    });
    // the square's compass rose, marked with the world's colours
    k.mosaic(392, 254, 30, ['#2a5a9a', '#3aa84a', '#f4c430', '#e8f0ff']);
    // a painted flower ring before the parliament
    k.mosaic(150, 250, 20, ['#e8702a', '#ffd040', '#c8346a', '#fbf0d8']);
    // fallen blossom under the trees
    for (const [x, y] of [[196, 214], [348, 190], [500, 312], [232, 156]]) for (let i = 0; i < 30; i++) P(PINK[i % 3], x + Math.floor(rnd(i, x, 1) * 44) - 22, y + Math.floor(rnd(i, y, 2) * 18) - 6, 2, 1);
    // evening light smeared over the paving
    for (const [x, y, n, c] of [[150, 196, 20, '255,110,160'], [390, 196, 20, '110,230,220'], [272, 206, 30, '255,150,110'], [272, 362, 16, '190,130,255'], [430, 232, 22, '170,220,255'], [112, 232, 22, '255,200,120'], [190, 260, 14, '255,180,210'], [316, 296, 12, '255,220,150']]) {
      for (let i = 0; i < n; i++) {
        const px = x + Math.floor(rnd(i, x, y) * 44) - 22, py = y + Math.floor(rnd(i, y, x) * 28);
        P(`rgba(${c},${0.45 - (py - y) / 80})`, px, py, 1, 2 + Math.floor(rnd(i, 3, x) * 4)); P(`rgba(${c},0.16)`, px - 3, py + 2, 7, 1);
      }
    }
    // the sun's gold road across the sea, and two floes of melting ice
    for (let i = 0; i < 70; i++) P(i % 3 ? 'rgba(255,190,110,0.55)' : 'rgba(255,240,200,0.7)', 390 + Math.floor(rnd(i, 1, 8) * 100), 340 + Math.floor(rnd(i, 2, 8) * 66), 2 + Math.floor(rnd(i, 3, 8) * 6), 1);
    for (const [x, y, w] of [[382, 358, 16], [446, 390, 12]]) { P('#6ab8d8', x + 1, y + 5, w, 2); P('#f4fcff', x, y + 1, w, 4); P('#f4fcff', x + 3, y - 2, w - 8, 3); P('#b0dcf0', x + w - 5, y + 1, 5, 4); }
    // crossing before the middle gate
    for (let y = 236; y < 262; y += 7) P('rgba(255,250,240,0.55)', 259, y, 26, 3);
  };

  const plaque = (x, y, name, ...lines) => ({ x, y, name, plaque: true, lines });
  return {
    name: 'Modern World', unit: 9, gate: 'unit9b', tex: 'u9b', map,
    ground,
    shelves: [{ cx: 272, cy: 232, rx: 256, ry: 160 }, { cx: 272, cy: 148, rx: 184, ry: 122 }, { cx: 396, cy: 272, rx: 140, ry: 118 }, { cx: 146, cy: 276, rx: 134, ry: 118 }],
    light: { ambient: [0.72, 0.56, 0.7] },
    weather: 'petals',
    smoke: [[196, 336]],
    glows: [[320, 46, 0xffa060, 2.2, 0.35], [164, 84, 0xff70a0, 1, 0.3], [380, 90, 0x5af0c8, 1, 0.3], [112, 190, 0xffc070, 1.6, 0.3], [434, 180, 0x9ad8ff, 1.6, 0.3], [504, 150, 0xffc860, 1.2, 0.45], [272, 140, 0xff6a50, 1, 0.3]],
    cast: { c28_voter: C28.c28_voter, c29_local: Object.values(C29)[0], c30_local: Object.values(C30)[0] },
    portals: {
      home: homeGate(272, 344),
      c28: topic(128, 268, '#e0902c', 'ch28-era-of-independence'),
      c29: topic(272, 180, '#e0504c', 'ch29-east-asia-pacific-rim'),
      c30: topic(416, 268, '#3a9ab8', 'ch30-power-conflict')
    },
    props: [
      ['fuji', 260, 120, 272, 128, fuji, [186, 104, 172, 26]],
      ['city1', 120, 86, 118, 160, skyline(5, true), [68, 138, 100, 22]],
      ['city2', 120, 86, 424, 160, skyline(14, false), [374, 138, 100, 22]],
      ['pagoda', 54, 96, 178, 164, pagoda, [160, 150, 36, 14]],
      ['torii', 84, 70, 272, 168, torii, [240, 158, 14, 10]],
      ['train1', 92, 46, 208, 190, train(true), [164, 172, 90, 16]],
      ['train2', 92, 46, 338, 190, train(false), [292, 172, 90, 16]],
      ['blossom1', 40, 52, 232, 154, tree(PINK), null],
      ['blossom2', 40, 52, 350, 186, tree(PINK), null],
      ['lant1', 16, 36, 248, 214, lantern, [244, 209, 8, 5]],
      ['lant2', 16, 36, 298, 214, lantern, [294, 209, 8, 5]],
      ['parliament', 132, 100, 110, 226, parliament, [48, 192, 124, 36]],
      ['cinema', 66, 66, 166, 368, cinema, [136, 348, 62, 20]],
      ['banyan', 90, 80, 56, 314, banyan, [40, 296, 34, 16]],
      ['rick1', 32, 28, 214, 318, rickshaw, [199, 308, 30, 9]],
      ['rick2', 32, 28, 90, 312, rickshaw, [75, 302, 30, 9]],
      ['stall1', 46, 36, 66, 352, stall('#e8702a', [['#ffb060', '#e8702a', '#a84a18'], ['#ff70a0', '#d83c70', '#8a2048']]), [45, 338, 42, 14]],
      ['well', 40, 34, 210, 366, well, [192, 353, 34, 12]],
      ['summit', 124, 96, 432, 222, summit, [374, 188, 118, 36]],
      ['eiffel', 66, 156, 500, 270, eiffel, [478, 252, 46, 18]],
      ['cafe1', 36, 36, 354, 250, cafe, [338, 240, 32, 10]],
      ['cafe2', 36, 36, 468, 306, cafe, [452, 296, 32, 10]],
      ['solar', 62, 30, 340, 344, solar, [311, 332, 58, 11]],
      ['turb1', 56, 100, 414, 380, turbine, null],
      ['turb2', 56, 100, 470, 372, turbine, null],
      ['blossom3', 40, 52, 196, 216, tree(PINK), [191, 210, 10, 6]],
      ['blossom4', 40, 52, 500, 318, tree(PINK), [495, 312, 10, 6]],
      ['car1', 34, 22, 330, 320, car(['#a8c8f8', '#5a8ad0', '#2e5490']), [314, 310, 32, 9]],
      ['lamp1', 20, 44, 246, 262, streetLamp(GLOW, [255, 190, 120]), [242, 257, 7, 5]],
      ['lamp2', 20, 44, 300, 238, streetLamp('#cfe8ff', [160, 200, 255]), [296, 233, 7, 5]],
      ['lamp3', 20, 44, 160, 268, streetLamp(GLOW, [255, 190, 110]), [156, 263, 7, 5]],
      ['lamp4', 20, 44, 386, 272, streetLamp('#cfe8ff', [160, 200, 255]), [382, 267, 7, 5]],
      ['lamp5', 20, 44, 244, 330, streetLamp(GLOW, [255, 200, 120]), [240, 325, 7, 5]],
      ['lamp6', 20, 44, 456, 280, streetLamp('#cfe8ff', [170, 210, 255]), [452, 275, 7, 5]],
      ['sign', 14, 20, 304, 364, k => k.sign(1, 1), [301, 359, 8, 5]]
    ],
    signs: [
      { x: 304, y: 368, name: 'Signpost', lines: ['UNIT 9: GLOBALIZATION, THE MODERN WORLD', 'Three chapters wait here: 28, new nations. 29, East Asia and the Pacific Rim. 30, power and conflict since 1990.'] },
      plaque(92, 240, 'Parliament House', 'India has stayed a democracy ever since independence. It is the largest working democracy in the world.'),
      plaque(116, 350, 'Cinema', 'India has the largest film industry in the world.'),
      plaque(200, 204, 'Occupation and Recovery', 'General Douglas MacArthur led the American occupation of Japan. It broke up the army and freed political prisoners.', 'A new constitution gave women the vote and took political power away from the emperor.'),
      plaque(470, 236, 'The Summit Hall', 'In 2016 a climate pact was signed here in Paris by 196 nations.', 'The goal was to keep global warming under 1.5 degrees Celsius. Each country set targets of its own.'),
      plaque(364, 362, 'Wind and Sun', 'China became a world leader in making solar and wind power.', 'It also kept selling coal power plants to other countries, some of them in Africa.')
    ],
    people: [
      { name: 'Voter', sprite: 'c28_voter', x: 84, y: 250, talks: [['The British are gone. Now the hard part: building a country that works for everyone.']] },
      { name: 'City Dweller', sprite: 'c29_local', x: 250, y: 204, talks: [['Japan rebuilt, then the Pacific Rim raced ahead.', 'From ruins to skyscrapers in one lifetime.']] },
      { name: 'Delegate', sprite: 'c30_local', x: 450, y: 250, flip: true, talks: [['Since 1990 the world has had shared problems and nearly two hundred governments.', 'Getting them to agree is the trick.']] }
    ]
  };
}

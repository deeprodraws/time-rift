import { TILE } from '../tiles.js';
import { grid, homeGate, topic, O } from '../islandkit.js';
import { pen, road, paintLand, scatter, noise, rnd, loco } from './unit6.js';

const STONE = ['#d8cab0', '#b4a48a', '#82725e'];
const SNOW = ['#ffffff', '#dde6f4', '#a8b4d0'];
const BRONZE = ['#8cc4a8', '#578e78', '#335a50'];
const WOODS = ['#a8794a', '#7a5032', '#4a3022'];
const RED = ['#e0604a', '#b0342c', '#701e1e'];
const DARK = ['#5a5662', '#38343f', '#1e1a26'];
const GOLD = ['#f8dc88', '#d09a30', '#8a5e1e'];

// The liberator on a rearing horse. 60 x 80.
function statue(k) {
  const { P, box, ball, line, trap } = pen(k);
  k.shadow(8, 74, 48, 5, 0.45);
  box(8, 68, 44, 11, STONE); box(14, 46, 32, 24, STONE); box(11, 42, 38, 6, STONE);
  P(O, 21, 52, 18, 11); P(GOLD[1], 22, 53, 16, 9); P(GOLD[2], 24, 55, 12, 1); P(GOLD[2], 24, 58, 9, 1);
  // hind legs and tail
  for (const x of [18, 24]) { line(x + 2, 32, x - 1, 40, O, 5); line(x + 3, 33, x, 40, BRONZE[1], 3); }
  line(17, 28, 8, 40, O, 5); line(17, 29, 9, 39, BRONZE[2], 3);
  ball(27, 28, 12, 9, BRONZE);
  // neck, head and lifted forelegs
  line(32, 22, 40, 11, O, 10); line(33, 23, 41, 12, BRONZE[1], 8); line(33, 22, 40, 12, BRONZE[0], 2);
  ball(45, 12, 6, 4, BRONZE); P(BRONZE[2], 48, 14, 4, 3); P(O, 41, 5, 3, 4); P(O, 46, 12, 2, 2); line(35, 14, 39, 7, BRONZE[2], 2);
  for (const [a, b] of [[34, 30], [39, 27]]) { line(a, b, a + 9, b + 2, O, 5); line(a + 8, b + 2, a + 8, b + 10, O, 5); line(a + 1, b + 1, a + 9, b + 3, BRONZE[1], 3); line(a + 9, b + 3, a + 9, b + 10, BRONZE[0], 3); }
  // the rider, sword raised
  box(21, 10, 11, 15, BRONZE); ball(26, 7, 4, 4, BRONZE); trap(26, 0, 6, 12, 4, BRONZE);
  line(29, 19, 34, 25, O, 5); line(30, 20, 34, 24, BRONZE[2], 3);
  line(21, 13, 14, 6, O, 5); line(21, 13, 15, 7, BRONZE[1], 3); line(14, 6, 7, 0, O, 3); line(14, 5, 8, 0, '#e8f0f0', 1);
}

// A whitewashed hacienda under red tiles. 76 x 54.
function hacienda(k) {
  const { P, box, trap, ball } = pen(k);
  k.shadow(6, 49, 68, 5, 0.4);
  box(6, 20, 64, 32, ['#fff0d8', '#ecd2ac', '#bc9a7a']);
  P('#b8603c', 7, 45, 62, 6);
  for (const x of [11, 25, 51]) { P(O, x, 32, 12, 20); P(O, x + 2, 29, 8, 3); P('#4a2a22', x + 1, 33, 10, 18); P('#4a2a22', x + 3, 30, 6, 3); }
  P('#ffc868', 26, 36, 10, 15); P('#ffe8a8', 29, 39, 4, 8);
  P(O, 39, 28, 9, 11); P('#ffc868', 40, 29, 7, 9); P(WOODS[2], 43, 29, 1, 9); P(WOODS[1], 37, 38, 13, 2);
  const tile = ['#e88a54', '#c05a34', '#86382a'];
  trap(38, 8, 56, 76, 13, tile);
  for (let x = 6; x < 72; x += 4) P('rgba(80,20,20,0.45)', x, 11, 1, 10);
  for (let x = 2; x < 76; x += 4) { P(O, x, 21, 4, 3); P(tile[0], x + 1, 21, 2, 2); }
  box(56, 2, 8, 9, ['#fff0d8', '#ecd2ac', '#bc9a7a']);
  for (let i = 0; i < 26; i++) { const x = 58 + Math.floor(rnd(i, 1, 1) * 16), y = 22 + Math.floor(rnd(i, 2, 2) * 26); P('#3f7a35', x, y, 3, 2); if (i % 3 === 0) P('#e84a8a', x + 1, y - 1, 2, 2); }
  k.L(30, 44, 30, [255, 190, 100], 0.8);
}

function coffee(k) {   // sacks of coffee
  const { P, ball } = pen(k);
  k.shadow(2, 20, 30, 3, 0.4);
  for (const [x, y] of [[9, 14], [24, 15], [16, 6]]) {
    ball(x, y, 7, 7, ['#d8b47a', '#b08c56', '#7a5c38']); P(O, x - 3, y - 9, 6, 3); P('#8a6a40', x - 2, y - 8, 4, 2);
    P('#5a3a28', x - 3, y, 2, 3); P('#5a3a28', x + 1, y + 1, 2, 3);
  }
  for (const [x, y] of [[2, 21], [13, 22], [31, 21], [33, 19]]) P('#6a3a24', x, y, 2, 2);
}

// A lock gate of the great canal. 26 x 40.
function lockGate(k) {
  const { P, box } = pen(k);
  k.shadow(3, 36, 22, 4, 0.4);
  box(2, 4, 7, 34, STONE); box(17, 4, 7, 34, STONE); box(0, 0, 11, 6, STONE); box(15, 0, 11, 6, STONE);
  box(8, 14, 10, 22, DARK); P(O, 12, 14, 2, 22);
  for (let y = 18; y < 34; y += 6) P('#8a8694', 9, y, 8, 1);
  P(GOLD[1], 7, 10, 12, 2); P('#ffe08a', 3, 8, 4, 4); k.L(5, 10, 24, [255, 200, 110], 0.8);
}

// A small steamer passing through the canal. 48 x 34.
function steamer(k) {
  const { P, box, trap } = pen(k);
  P('rgba(8,16,40,0.45)', 4, 29, 40, 4);
  P(O, 8, 4, 2, 18); P('#c8262c', 10, 4, 8, 5);
  box(24, 6, 8, 14, DARK); P('#b8342c', 25, 9, 6, 3);
  box(13, 17, 24, 8, SNOW);
  for (let x = 16; x < 34; x += 6) P('#ffcf6a', x, 19, 3, 3);
  trap(24, 25, 46, 34, 6, RED);
  P(GOLD[0], 2, 25, 44, 1);
  for (let x = 2; x < 46; x += 7) P('rgba(220,235,255,0.55)', x, 31 + (x % 2), 4, 1);
}

// The great dome, cracked, with one minaret broken. 108 x 96.
function dome(k) {
  const { P, box, trap, ball, line, bricks } = pen(k);
  k.shadow(8, 90, 96, 6, 0.45);
  const lead = ['#a8b4c4', '#74849c', '#4a5670'];
  // minarets: the left one stands, the right one has lost its head
  box(6, 20, 9, 74, STONE); box(3, 40, 15, 5, STONE); trap(10, 6, 2, 9, 14, lead); P(GOLD[1], 10, 1, 1, 5);
  box(93, 42, 9, 52, STONE); box(90, 60, 15, 5, STONE);
  P(O, 93, 38, 3, 5); P(STONE[1], 94, 39, 2, 4); P(O, 99, 40, 3, 3); P(STONE[2], 99, 41, 2, 2);
  // the dome on its drum
  ball(54, 46, 29, 27, lead);
  for (const dx of [-18, -9, 0, 9, 18]) for (let y = 21; y < 46; y++) P('rgba(20,20,50,0.3)', Math.round(54 + dx * Math.sqrt(Math.max(0, 1 - ((y - 46) / 27) ** 2))), y);
  P(GOLD[1], 53, 11, 2, 8); P(GOLD[0], 52, 9, 4, 3);
  box(22, 46, 64, 14, STONE);
  for (let x = 27; x < 80; x += 9) { P(O, x, 49, 5, 9); P('#ffb14a', x + 1, 50, 3, 7); }
  ball(27, 62, 10, 9, lead); ball(81, 62, 10, 9, lead);
  // the hall
  box(16, 62, 76, 32, STONE);
  bricks(18, 63, 62, 30, STONE[1], STONE[2], '#c0b098'); P(STONE[0], 17, 63, 3, 30);
  P(O, 14, 60, 80, 5); P(STONE[0], 15, 61, 78, 3);
  for (const x of [23, 36, 66, 79]) arch(k, x, 72, 9, 16);
  P(O, 46, 70, 16, 24); P(O, 49, 67, 10, 3); P('#2a1c24', 48, 72, 12, 22); P('#2a1c24', 50, 69, 8, 3); P('#ffcf6a', 52, 82, 4, 12);
  k.L(54, 84, 34, [255, 180, 90], 0.8);
  // the crack
  let x = 62;
  for (let y = 22; y < 70; y += 2) { x += Math.round(rnd(y, 3, 3) * 5) - 2.4; P('#1c1220', Math.round(x), y, 2, 3); P('#e8d8c0', Math.round(x) + 2, y, 1, 2); }
  line(Math.round(x), 45, Math.round(x) + 9, 56, '#1c1220');
  // rubble
  for (const [a, b] of [[86, 89], [96, 92], [78, 92], [102, 86]]) box(a, b, 7, 5, STONE);
}

function arch(k, x, y, w, h) {
  const { P } = pen(k);
  P(O, x, y + 2, w, h - 2); P(O, x + 1, y + 1, w - 2, 1); P(O, x + 2, y, w - 4, 1);
  P('#3a2838', x + 1, y + 3, w - 2, h - 4); P('#e89848', x + 2, y + h - 7, w - 4, 6);
}

// A Qing pagoda, its crown knocked askew. 70 x 92.
function pagoda(k) {
  const { P, box, trap, line } = pen(k);
  k.shadow(8, 86, 56, 6, 0.45);
  const roof = ['#f0c860', '#c49030', '#805a22'];
  box(10, 80, 50, 11, STONE);
  const tier = (y, w, h) => {
    box(35 - w / 2, y, w, h, RED);
    for (let x = 35 - w / 2 + 4; x < 35 + w / 2 - 6; x += 9) { P(O, x, y + 3, 5, h - 4); P('#ffb860', x + 1, y + 4, 3, h - 6); }
    trap(35, y - 7, w - 4, w + 18, 7, roof);
    for (let x = Math.round(35 - w / 2); x < 35 + w / 2; x += 4) P('rgba(90,50,10,0.45)', x, y - 4, 1, 4);
    P(O, 35 - w / 2 - 12, y - 4, 5, 4); P(roof[0], 35 - w / 2 - 11, y - 3, 3, 2); P(O, 35 + w / 2 + 7, y - 4, 5, 4); P(roof[1], 35 + w / 2 + 8, y - 3, 3, 2);
  };
  tier(62, 40, 19);
  tier(41, 32, 15);
  tier(24, 24, 11);
  // the fallen crown
  line(36, 17, 46, 4, O, 5); line(36, 16, 45, 5, GOLD[1], 3); P(O, 43, 1, 7, 6); P(GOLD[0], 44, 2, 5, 4);
  P('#1c1220', 30, 45, 2, 6); P('#1c1220', 31, 51, 2, 5);
  P(O, 31, 68, 9, 13); P('#2a1620', 32, 69, 7, 12);
  k.L(35, 72, 34, [255, 150, 90], 0.8);
}

function pyramid(k) {
  const P = k.P;
  for (const [cx, top, h] of [[22, 12, 24], [50, 2, 36]]) for (let i = 0; i < h; i++) {
    const w = i + 2; P(O, cx - w, top + i, w * 2 + 1, 1);
    P(i % 5 === 4 ? '#b89060' : '#d8b478', cx - w + 1, top + i, w, 1); P(i % 5 === 4 ? '#7a5c48' : '#96745a', cx + 1, top + i, w - 1, 1);
  }
}

// A fire in an iron basket.
function brazier(k) {
  const { P, box, trap, line } = pen(k);
  k.shadow(2, 27, 14, 3, 0.4);
  for (const x of [3, 14]) line(x, 18, x === 3 ? 1 : 16, 28, O, 3);
  P('#e8552e', 4, 8, 11, 9); P('#ffb14a', 6, 5, 6, 10); P('#ffe08a', 8, 2, 3, 10); P('#fff6c8', 8, 9, 3, 5); P('#e8552e', 3, 7, 2, 4); P('#ffb14a', 14, 5, 2, 5);
  trap(9, 15, 16, 10, 7, DARK); box(1, 14, 16, 3, DARK);
  k.L(9, 10, 46, [255, 140, 60], 1);
}

function cannon(k) {
  const { P, box, ball, line } = pen(k);
  k.shadow(3, 24, 38, 4, 0.4);
  line(8, 22, 24, 15, O, 7); line(8, 22, 24, 15, WOODS[1], 5);
  line(14, 14, 38, 3, O, 10); line(14, 14, 38, 3, DARK[1], 8); line(16, 13, 38, 2, DARK[0], 2);
  P(O, 37, 1, 7, 11); P(DARK[1], 38, 2, 5, 9); P('#0a0810', 40, 4, 3, 5);
  ball(19, 18, 8, 8, WOODS); ball(19, 18, 5, 5, ['#2e2028', '#2e2028', '#2e2028'], null);
  line(14, 18, 24, 18, WOODS[0]); line(19, 13, 19, 23, WOODS[0]); box(17, 16, 5, 5, DARK);
  for (const [x, y] of [[33, 22], [39, 22], [36, 17]]) ball(x, y, 3, 3, DARK);
}

// A green banner on a spear.
function spears(k) {
  const { P, line, box } = pen(k);
  k.shadow(4, 40, 22, 3, 0.4);
  for (const [x, top] of [[6, 8], [23, 12]]) { line(x, top, x, 40, O, 3); P('#8a6a48', x + 1, top + 1, 1, 39 - top); P(O, x - 1, top - 7, 5, 8); P('#d0d8e0', x, top - 6, 3, 6); }
  line(14, 2, 14, 40, O, 3); P('#8a6a48', 15, 3, 1, 37);
  P(O, 16, 4, 17, 15); P('#2f8a4a', 17, 5, 15, 13); P('#f4ead0', 20, 8, 9, 1); P('#f4ead0', 20, 11, 7, 1); P('#f4ead0', 20, 14, 9, 1); P('#1f5a34', 29, 5, 3, 13);
  box(3, 38, 26, 5, STONE);
}

// A church of three onion domes. 76 x 104.
function church(k) {
  const { P, box, trap, ball, bricks } = pen(k);
  k.shadow(8, 98, 66, 6, 0.45);
  const onion = (cx, y, r, set) => {
    ball(cx, y, r, r, set);
    for (let i = 0; i < r; i++) { const w = Math.max(1, Math.round((r - i) * 1.1)); P(O, cx - (w >> 1) - 1, y - r - i + 2, w + 2, 1); P(set[1], cx - (w >> 1), y - r - i + 2, w, 1); }
    for (let j = -r + 2; j < r; j++) { const h = Math.sqrt(1 - (j / r) ** 2) * r; P(set[0], Math.round(cx - h * 0.5), y + j, 2, 1); P(set[2], Math.round(cx + h * 0.45), y + j, 2, 1); }
    P(GOLD[0], cx, y - r * 2 - 3, 1, 8); P(GOLD[0], cx - 2, y - r * 2 - 1, 5, 1);
  };
  const wall = ['#fbf2e4', '#e2d4c4', '#ac9ca0'];
  for (const [x, cx, set] of [[4, 14, ['#8ac4f0', '#3f7ac0', '#2a4a86']], [52, 62, ['#8ad8a0', '#3a9a62', '#246446']]]) {
    box(x + 2, 46, 18, 54, wall); onion(cx + 1, 36, 11, set); box(x + 3, 44, 16, 5, RED);
    arch(k, x + 7, 60, 8, 16);
  }
  box(22, 36, 32, 64, wall);
  onion(38, 22, 13, GOLD); box(27, 33, 22, 6, RED);
  trap(38, 46, 12, 34, 10, RED);
  arch(k, 29, 62, 7, 14); arch(k, 40, 62, 7, 14);
  P(O, 30, 82, 16, 18); P(O, 33, 79, 10, 3); P('#5a2a24', 32, 83, 12, 17); P('#5a2a24', 34, 80, 8, 3); P('#ffcf6a', 36, 90, 4, 10);
  box(2, 96, 72, 7, STONE);
  // snow lying on every ledge
  P(SNOW[1], 5, 43, 19, 2); P(SNOW[1], 53, 43, 19, 2); P(SNOW[0], 28, 32, 20, 2); P(SNOW[0], 3, 95, 70, 2); P(SNOW[1], 24, 54, 28, 2);
  k.L(38, 88, 34, [255, 190, 100], 0.8); k.L(38, 20, 26, [255, 220, 130], 0.5);
}

function snowPine(k) {
  const { P, trap, box } = pen(k);
  k.shadow(3, 40, 22, 3, 0.35);
  box(11, 32, 6, 10, WOODS);
  const green = ['#4a7a64', '#2e5448', '#1c3830'];
  for (const [y, w] of [[20, 26], [11, 20], [3, 14]]) {
    trap(14, y, 2, w, 14, green);
    for (let i = 0; i < 6; i++) { const ww = 2 + Math.round((w - 2) * i / 13); P(i < 4 ? SNOW[0] : SNOW[2], 14 - (ww >> 1), y + i, Math.ceil(ww * (i < 4 ? 0.8 : 0.3)), 1); }
  }
}

// A log house with snow on the roof. 52 x 44.
function izba(k) {
  const { P, box, trap } = pen(k);
  k.shadow(4, 39, 46, 4, 0.4);
  box(6, 20, 40, 22, WOODS);
  for (let y = 23; y < 40; y += 5) { P(WOODS[2], 7, y, 38, 1); P(O, 3, y - 2, 4, 4); P(WOODS[0], 4, y - 1, 2, 2); P(O, 45, y - 2, 4, 4); P(WOODS[1], 46, y - 1, 2, 2); }
  P(O, 12, 26, 11, 10); P('#ffcf6a', 13, 27, 9, 8); P(WOODS[2], 17, 27, 1, 8); P('#3a6a9a', 10, 26, 2, 10); P('#3a6a9a', 23, 26, 2, 10);
  P(O, 30, 27, 11, 15); P('#4a2a22', 31, 28, 9, 14);
  trap(26, 6, 14, 52, 16, SNOW);
  for (let x = 3; x < 50; x += 6) { P(SNOW[2], x, 22, 3, 2); P(SNOW[1], x + 1, 24, 1, 2); }
  box(35, 1, 7, 10, RED); P(SNOW[0], 35, 0, 7, 2);
  k.L(18, 31, 28, [255, 190, 100], 0.9);
}

// One of the black ships. 90 x 78.
function blackShip(k) {
  const { P, box, trap, ball, line } = pen(k);
  P('rgba(6,10,28,0.5)', 6, 70, 78, 6);
  for (const [x, top] of [[18, 4], [70, 10]]) {
    line(x, top, x, 54, O, 3); P(WOODS[0], x + 1, top + 1, 1, 52 - top);
    box(x - 12, top + 6, 27, 13, ['#e8e2d4', '#c4bcae', '#8a8478']); box(x - 14, top + 22, 31, 4, ['#e8e2d4', '#c4bcae', '#8a8478']);
    line(x - 13, top + 5, x + 14, top + 5, O, 2);
  }
  box(40, 16, 11, 34, DARK); P(O, 40, 21, 11, 5); P('#d8d0c0', 41, 22, 9, 3); P('#ff8a3a', 42, 17, 7, 1);
  trap(45, 48, 86, 66, 22, ['#46424f', '#26222e', '#141018']);
  P(O, 0, 44, 90, 5); P(WOODS[1], 1, 45, 88, 3); P('#b8402c', 14, 66, 62, 3); P('#e8e2d4', 4, 53, 82, 2);
  for (let x = 12; x < 76; x += 11) { P(O, x, 57, 6, 5); P('#ffb14a', x + 1, 58, 4, 3); }
  ball(45, 60, 10, 10, DARK);
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; line(45, 60, Math.round(45 + Math.cos(a) * 9), Math.round(60 + Math.sin(a) * 9), '#8a8694'); }
  ball(45, 60, 2, 2, GOLD);
  P(O, 19, 2, 13, 9); P('#f4f1e8', 20, 3, 11, 7); for (let y = 4; y < 10; y += 2) P('#b8342c', 20, y, 11, 1); P('#2a3a7a', 20, 3, 5, 4);
  for (let x = 4; x < 86; x += 7) P('rgba(220,235,255,0.55)', x, 71 + (x % 3), 5, 1);
  k.L(45, 56, 34, [255, 170, 90], 0.6);
}

function torii(k) {
  const { P, box } = pen(k);
  k.shadow(4, 40, 40, 4, 0.4);
  for (const x of [8, 34]) { box(x, 10, 6, 32, RED); box(x - 1, 39, 8, 4, DARK); }
  box(5, 16, 38, 5, RED); box(21, 9, 6, 8, RED);
  box(2, 5, 44, 6, RED); box(0, 1, 48, 5, DARK);
  P(SNOW[0], 1, 1, 46, 1); P(SNOW[1], 6, 16, 36, 1);
}

// The banner of the new Meiji state: a red sun on white.
function sunFlag(k) {
  const { P, ball, box } = pen(k);
  k.shadow(2, 36, 10, 3, 0.4);
  box(2, 2, 4, 36, WOODS); P(GOLD[0], 2, 0, 4, 3);
  box(5, 4, 22, 17, ['#ffffff', '#f4f0e6', '#c4c0c0']); ball(15, 12, 5, 5, RED, null);
}

export default function unit7() {
  const COLS = 34, ROWS = 30;
  const g = grid(COLS, ROWS);
  g.area(4, 21, 8, 2, '~');                                        // the great canal
  g.area(26, 19, 6, 4, '~');                                       // the bay of the black ships
  const map = g.done(), W = COLS * TILE, H = ROWS * TILE;
  const way = road(W, H,
    [[272, 326], [232, 316], [180, 318], [134, 300], [124, 272], [150, 236], [194, 212], [238, 204], [278, 198], [322, 204], [356, 226], [378, 262], [408, 280], [426, 312], [412, 344]],
    [[278, 198], [272, 160]]);
  // Three lands: the Americas in the south west, the old empires in the north,
  // and the snows of Russia and Japan in the east.
  const zone = (x, y) => {
    const X = x + (noise(x, y, 24, 31) - 0.5) * 44, Y = y + (noise(x, y, 24, 32) - 0.5) * 44;
    if (X < 186 && Y > 146) return 'w';
    if (Y < 210 && X < 384) return 'n';
    return X < 272 ? 'w' : 'e';
  };
  const LAND = { w: ['#8a5238', '#9a5e3e', '#a86a44'], n: ['#a8906c', '#b8a078', '#c4ac84'], e: ['#b4c0da', '#c8d4e8', '#dce6f4'] };
  const TRACK = { w: ['#c88a5c', '#d69a6a', '#9a6440'], n: ['#d4c4a0', '#e0d0ac', '#8a7458'], e: ['#8e90a8', '#9c9eb6', '#70708a'] };
  const colorAt = (x, y) => {
    const z = zone(x, y), d = way(x, y) + (noise(x, y, 7, 4) - 0.5) * 3;
    const n = noise(x, y, 22, 1) * 0.7 + noise(x, y, 7, 2) * 0.3;
    if (d < 13) return TRACK[z][n < 0.5 ? 0 : 1];
    if (d < 15.5) return TRACK[z][2];
    // the faults where the lands have split, with fire down in them
    if (zone(x + 4, y) !== z || zone(x, y + 4) !== z) return noise(x, y, 9, 40) > 0.6 ? '#ff8a3a' : '#2a1620';
    if (zone(x + 6, y) !== z || zone(x, y + 6) !== z || zone(x - 3, y) !== z || zone(x, y - 3) !== z) return '#4a2c30';
    return LAND[z][n < 0.4 ? 0 : n < 0.64 ? 1 : 2];
  };
  const land = paintLand(map, colorAt, ['#241c28', '#9a8a80']);

  const ground = k => {
    const P = k.P;
    land(k);
    scatter(map, 9, 21, (x, y, r) => {
      const z = zone(x, y);
      if (way(x, y) < 17 || zone(x + 8, y) !== z || zone(x - 8, y) !== z || zone(x, y - 8) !== z) return;
      if (z === 'w') { if (r < 0.3) { P('#5a8a3a', x, y, 1, 3); P('#7aaa4a', x + 1, y + 1, 2, 2); } else if (r < 0.36) { P('#5a3020', x, y, 3, 2); P('#c08060', x, y, 1, 1); } else if (r < 0.39) P('#f0d060', x, y, 2, 2); }
      else if (z === 'n') { if (r < 0.14) { P('#7a6448', x, y, 4, 1); P('#7a6448', x + 3, y + 1, 1, 3); P('#7a6448', x + 4, y + 3, 3, 1); } else if (r < 0.28) { P('#8a765a', x, y, 2, 2); P('#e0d0ac', x, y, 1, 1); } else if (r < 0.33) { P('#3a2c28', x, y, 5, 2); P('#3a2c28', x + 1, y + 2, 3, 1); } }
      else { if (r < 0.2) { P('#ffffff', x, y, 4, 1); P('#98a6c8', x, y + 1, 4, 1); } else if (r < 0.24) { P('#6a7080', x, y - 2, 1, 3); P('#8a8a70', x + 2, y - 1, 1, 2); } else if (r < 0.3) P('#ffffff', x, y, 1, 1); }
    });
    // footprints in the snow beside the road
    for (let i = 0; i < 14; i++) { const x = 340 + i * 5, y = 296 + Math.round(Math.sin(i) * 2) + (i % 2) * 4; if (way(x, y) > 16) { P('#8a98bc', x, y, 3, 2); P('#eef4ff', x, y + 2, 3, 1); } }
    // coffee bushes in their rows, with red berries
    for (let row = 0; row < 4; row++) for (let i = 0; i < 5; i++) {
      const x = 30 + i * 15 + (row % 2) * 6, y = 272 + row * 13;
      if (way(x + 6, y + 5) < 21 || way(x, y + 5) < 21) continue;
      P('rgba(40,14,20,0.4)', x + 1, y + 9, 13, 3); P('#5a2c20', x - 2, y + 9, 16, 2);
      P(O, x, y + 1, 11, 9); P(O, x + 2, y, 7, 1); P('#2e6a34', x + 1, y + 2, 9, 7); P('#4a9a44', x + 2, y + 1, 6, 3); P('#72ba54', x + 2, y + 2, 2, 1); P('#1f4a2a', x + 5, y + 7, 5, 2);
      P('#e8404a', x + 3, y + 5, 2, 2); P('#e8404a', x + 7, y + 3, 2, 2); P('#c02a3a', x + 6, y + 7, 1, 1);
    }
    // the canal's stone walls
    for (const y of [330, 368]) for (let x = 64; x < 192; x += 12) { P(O, x, y - 1, 12, 8); P('#c4b498', x + 1, y, 10, 3); P('#82705c', x + 1, y + 3, 10, 3); }
    // the Trans-Siberian line
    for (let x = 430; x < 544; x += 8) { P('#2e222c', x, 230, 5, 19); P('#7a5440', x, 230, 4, 18); }
    for (const y of [235, 243]) { P('#1e1a26', 428, y + 2, 116, 1); P('#dfe4f4', 428, y, 116, 1); P('#7c80a0', 428, y + 1, 116, 1); }
    // ice on the cold bay
    for (const [x, y, w] of [[422, 312, 12], [498, 330, 10], [420, 356, 9], [492, 308, 8]]) { P('#8a9ac4', x, y + 1, w, 4); P('#eef4ff', x + 1, y, w - 2, 3); }
  };

  return {
    name: 'Global Conflict', unit: 7, tex: 'u7', map,
    ground,
    shelves: [{ cx: 142, cy: 264, rx: 132, ry: 122 }, { cx: 272, cy: 148, rx: 150, ry: 124 }, { cx: 402, cy: 260, rx: 136, ry: 126 }, { cx: 272, cy: 252, rx: 112, ry: 108 }],
    light: { ambient: [0.74, 0.58, 0.66] },
    weather: 'embers',
    smoke: [[238, 150], [310, 150], [513, 197], [464, 302], [400, 148]],
    portals: {
      home: homeGate(272, 314),
      c19: topic(124, 264, '#7a9a3a', 'ch19-consolidation-of-latin-america'),
      c20: topic(272, 170, '#d8a020', 'ch20-civilizations-in-crisis'),
      c21: topic(408, 266, '#5a80e0', 'ch21-russia-and-japan')
    },
    props: [
      ['pyramid', 90, 40, 270, 80, pyramid, [236, 66, 70, 14]],
      ['dome', 108, 96, 204, 150, dome, [156, 116, 98, 34]],
      ['pagoda', 70, 92, 340, 150, pagoda, [315, 126, 50, 24]],
      ['spears', 34, 44, 266, 128, spears, [252, 120, 28, 9]],
      ['cannon', 46, 28, 176, 174, cannon, [156, 160, 40, 13]],
      ['fire1', 18, 30, 238, 176, brazier, [232, 170, 12, 6]],
      ['fire2', 18, 30, 310, 176, brazier, [304, 170, 12, 6]],
      ['statue', 60, 80, 64, 250, statue, [42, 232, 44, 18]],
      ['house', 76, 54, 134, 208, hacienda, [102, 188, 66, 20]],
      ['coffee', 34, 25, 164, 268, coffee, [149, 255, 30, 12]],
      ['lock1', 26, 40, 82, 362, lockGate, [70, 330, 24, 32]],
      ['lock2', 26, 40, 176, 362, lockGate, [164, 330, 24, 32]],
      ['steamer', 48, 34, 128, 364, steamer, null],
      ['church', 76, 104, 450, 210, church, [416, 180, 68, 30]],
      ['izba', 52, 44, 388, 192, izba, [366, 176, 44, 16]],
      ['train', 100, 52, 488, 248, loco, [440, 228, 96, 20]],
      ['ship', 90, 78, 464, 364, blackShip, null],
      ['torii', 48, 44, 368, 350, torii, [374, 342, 8, 8]],
      ['flag', 28, 40, 400, 374, sunFlag, [397, 368, 6, 6]],
      ['pine1', 28, 44, 510, 214, snowPine, [504, 206, 12, 8]],
      ['pine3', 28, 44, 324, 372, snowPine, [318, 364, 12, 8]],
      ['pine5', 28, 44, 516, 288, snowPine, [510, 280, 12, 8]],
      ['barrel1', 10, 14, 188, 216, k => k.barrel(1, 1), [184, 209, 8, 7]],
      ['crate1', 12, 12, 176, 222, k => k.crate(1, 1), [171, 215, 10, 7]],
      ['lamp1', 10, 30, 96, 270, k => k.lamp(1, 1), [93, 265, 6, 5]],
      ['lamp2', 10, 30, 386, 300, k => k.lamp(1, 1), [383, 295, 6, 5]],
      ['lamp3', 10, 30, 220, 196, k => k.lamp(1, 1), [217, 191, 6, 5]],
      ['sign', 14, 20, 330, 324, k => k.sign(1, 1), [327, 319, 8, 5]]
    ],
    signs: [
      { x: 330, y: 328, name: 'Signpost', lines: ['UNIT 7: GLOBAL CONFLICT', 'Liberators to the west, old empires to the north, tsars and black ships to the east. Chapters 19, 20 and 21.', 'The purple circle takes you back to Rift Island.'] },
      { x: 130, y: 318, name: 'Canal marker', lines: ['The Panama Canal joins the Atlantic and Pacific.', 'It opened in 1914.'] },
      { x: 272, y: 92, name: 'Pyramids', plaque: true, lines: ["These belong to the age of Egypt's ancient pharaohs.", "Napoleon beat Egypt's Mamluk rulers in a famous battle fought near the pyramids."] },
      { x: 204, y: 164, name: 'Cracked Ottoman Dome', plaque: true, lines: ['In the 1800s the Ottoman Empire grew weaker and lost land.', 'Reformers worked hard to save it.'] },
      { x: 340, y: 164, name: 'Leaning Pagoda', plaque: true, lines: ['Its tilted crown is like the Qing dynasty in China.', 'Rebellion and foreign attacks badly weakened the Qing in the 1800s.'] },
      { x: 40, y: 260, name: 'Statue of a Liberator', plaque: true, lines: ['Leaders such as Simon Bolivar and San Martin led armies that won independence from Spain in the early 1800s.'] },
      { x: 412, y: 216, name: 'Russian Church', plaque: true, lines: ['Onion domes are typical of Russian churches.', 'The style mixes Russian building tradition with ideas from Italian architects.'] },
      { x: 488, y: 260, name: 'Trans-Siberian Train', plaque: true, lines: ['The trans-Siberian railroad linked European Russia with the Pacific.', 'It opened Siberia and drew Russia deeper into Asia.'] },
      { x: 412, y: 376, name: "Perry's Black Ship", plaque: true, lines: ['In 1853 Commodore Matthew Perry brought American ships to Japan.', 'He threatened bombardment to force the country to allow trade.'] },
      { x: 368, y: 364, name: 'Torii Gate', plaque: true, lines: ['Shinto was the early religion of Japan. A torii gate like this marks the way into a sacred Shinto place.'] }
    ],
    lights: [{ x: 272, y: 172, r: 50, col: [255, 200, 110], a: 0.6 }],
    people: [
      { name: 'Coffee grower', sprite: 'marketwoman', x: 112, y: 316, wander: 1, talks: [
        ['Coffee estates in Brazil are called fazendas. They keep spreading inland.'],
        ['Out on the pampas the mounted workers are called gauchos.']
      ] },
      { name: 'Old soldier', sprite: 'captain', x: 66, y: 268, talks: [
        ['I rode with Simon Bolivar. His wins made Gran Colombia.', 'It broke apart in 1830.'],
        ['Men who rule their own patch by force are caudillos. We have plenty.']
      ] },
      { name: 'Reformer', sprite: 'vizier', x: 232, y: 214, talks: [
        ['The Tanzimat reforms brought schools, a post, railways and new laws.'],
        ['The Janissaries did not care for change. Mahmud II destroyed them in 1826.'],
        ['In China the Taipings rose in the 1850s. In the Sudan a man called himself the Mahdi.']
      ] },
      { name: 'Freed serf', sprite: 'porter', x: 440, y: 290, flip: true, talks: [
        ['Alexander II freed the serfs in 1861.', 'Then came redemption payments for the land. Free is not the same as cheap.'],
        ['Matthew Perry made Japan open to trade. Now Japan builds its own machines.']
      ] }
    ]
  };
}

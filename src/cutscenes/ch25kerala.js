// Chapter 25, shot 2: evening on a Kerala backwater. A new satellite dish on a
// tiled roof brings in music from far away. Facts: Stearns 8th ed., chapter 25
// (Kerala around 2000: work in the Persian Gulf, Channel V with Japanese,
// Filipino, Arab and Indian music, jeans and motorbikes as "cool").
// Original art, painted in code.

import { rect, poly, oval, curve, stroke, onto, rnd, wash, mix } from '../core/anime.js';
import { W, H, ease, zoomTo } from './kit.js';
import { thread } from './smoke.js';
import { tones, sheetOf, bigHead, strands } from './closeup.js';
import { tone, hash, sheet, glow, sky, water, person, rubble } from './scenery.js';
import { palm, banana, tiledRoof } from './ch25parts.js';

const SUN = [112, 112], BANK = 142, SHORE = 186;

function paintSky(c) {
  sky(c, { cols: ['#2a2258', '#5c3878', '#b45878', '#ee8660', '#ffbc6c', '#ffe4a0'], y1: BANK, stars: 26, seed: 6, sun: { at: SUN, r: 17, col: '#ffdc8c', reach: 10 },
    clouds: [[260, 42, 1.3, 3, ['#6c3c74', '#c8647c', '#ffb088'], [-0.9, 0.5]], [430, 74, 1.1, 9, ['#6c3c74', '#c8647c', '#ffb088'], [-0.9, 0.3]], [44, 54, 0.9, 5, ['#6c3c74', '#d0707c', '#ffc890'], [0.5, 0.8]], [182, 100, 0.55, 12, ['#b45874', '#ee8a70', '#ffe0a0'], [-0.8, 0.2]]] });
}

// Hills, then the far bank with its palms and houses.
function paintFar(c) {
  const ridge = (col, rim, pts) => { const line = curve(pts); poly(c, col, [...line, [490, BANK], [-10, BANK]]); stroke(c, rim, line, 1); };
  ridge('#a0587c', '#f0a080', [[-10, 124], [40, 112], [96, 126], [160, 118], [214, 100], [262, 112], [318, 96], [380, 116], [436, 104], [490, 112]]);
  ridge('#74406c', '#c87078', [[-10, 134], [60, 126], [130, 135], [200, 122], [282, 132], [350, 118], [420, 130], [490, 122]]);
  const r = rnd(14);
  for (let i = 0; i < 46; i++) {                                   // the groves behind
    const x = i * 11 + r() * 8 - 6, h = 14 + r() * 18;
    if (Math.abs(x - SUN[0]) < 16) continue;
    palm(c, x, BANK - 2, h, (r() - 0.5) * 8, 0.24, { trunk: ['#5c3060', '#74406c', '#c86c70'], leaf: ['#56305c', '#643864', '#a8586c'], nuts: false });
  }
  // houses, a temple roof and a little white church among the trees
  const home = (x, w, wall, roof) => { rect(c, wall, x, 131, w, 10); rect(c, tone(wall, '#34143c', 0.4), x + w - 4, 131, 4, 10); tiledRoof(c, [x + 4, x + w - 4, 123], [x - 3, x + w + 3, 132], { col: roof, ridge: false, seed: x }); for (let i = x + 3; i < x + w - 7; i += 8) { rect(c, '#5c2c4c', i, 134, 3, 5); rect(c, '#ffd880', i + 1, 135, 1, 2); } };
  home(26, 24, '#e0a890', '#8c3c50'); home(150, 28, '#eab498', '#9c4450'); home(392, 26, '#d89c90', '#8c3c50');
  tiledRoof(c, [229, 235, 112], [218, 246, 124], { col: '#7c4c50', ridge: false }); tiledRoof(c, [224, 240, 122], [212, 252, 133], { col: '#7c4c50', ridge: false }); rect(c, '#c88480', 218, 133, 28, 8); for (let x = 221; x < 244; x += 5) rect(c, '#5c2c4c', x, 134, 2, 6); rect(c, '#ffd880', 231, 106, 2, 6);
  rect(c, '#f0c8b0', 318, 126, 24, 15); poly(c, '#f0c8b0', [[320, 126], [330, 115], [340, 126]]); rect(c, '#f8d8bc', 309, 110, 9, 31); poly(c, '#b4606c', [[308, 110], [313, 99], [319, 110]]); rect(c, '#6c3454', 312, 115, 3, 6); oval(c, '#6c3454', 330, 123, 2.5, 2.5); rect(c, '#6c3454', 328, 133, 5, 8); rect(c, '#ffe0a0', 313, 95, 1, 5); rect(c, '#ffe0a0', 311, 96, 5, 1);
  for (const [x, h, lean] of [[14, 52, 6], [62, 40, -5], [186, 50, 8], [206, 36, -4], [268, 46, -8], [292, 34, 6], [362, 54, 7], [378, 38, -5], [432, 48, -6], [462, 58, 5]]) palm(c, x, BANK, h, lean, 0.44, { trunk: ['#3c1c48', '#5c2c54', '#e07c60'], leaf: ['#341c44', '#482850', '#b06058'], nuts: false });
  // the bank itself: earth, a stone step and rushes
  rect(c, '#4c2850', 0, BANK - 2, W, 4); for (let x = 0; x < W; x += 5) { rect(c, x % 3 ? '#341c40' : '#643458', x, BANK - 3 + (x % 7) % 3, 4, 2); if (hash(x, 3) > 0.6) stroke(c, '#341c40', [[x, BANK], [x + hash(x, 4) * 4 - 2, BANK - 6]], 1); }
  for (let x = 96; x < 132; x += 3) rect(c, '#e8986c', x, BANK - 2, 2, 1);
}

// A great cantilevered fishing net, as stands on the shore at Kochi.
function fishingNet(c) {
  const WOOD = '#34183c', LIT = '#e88858';
  const pole = (a, b, w = 2) => { stroke(c, WOOD, [a, b], w); stroke(c, LIT, [[a[0] - 1, a[1]], [b[0] - 1, b[1]]], 1); };
  const foot = [34, 176], head = [70, 108];
  pole([14, 180], foot, 3); pole([44, 182], foot, 3); pole(foot, head, 3); pole(foot, [8, 120], 2);
  pole([20, 145], head, 1); for (const [x, y] of [[9, 126], [13, 134], [6, 133]]) { stroke(c, WOOD, [[8, 120], [x, y + 8]], 1); oval(c, '#6c4458', x, y + 10, 3, 3); }
  // the net hangs from four bowed spars
  const P = [[48, 152], [112, 146], [120, 168], [56, 176]], mid = [84, 176];
  for (const p of P) { pole(head, p, 1); }
  c.globalAlpha = 0.65;
  for (let i = 0; i <= 8; i++) { const k = i / 8, a = [P[0][0] + (P[1][0] - P[0][0]) * k, P[0][1] + (P[1][1] - P[0][1]) * k], b = [P[3][0] + (P[2][0] - P[3][0]) * k, P[3][1] + (P[2][1] - P[3][1]) * k]; stroke(c, '#5c2c50', curve([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 9 * Math.sin(k * 3.1)], b]), 1); }
  for (let i = 1; i < 5; i++) { const k = i / 5; stroke(c, '#5c2c50', curve([[P[0][0] + (P[3][0] - P[0][0]) * k, P[0][1] + (P[3][1] - P[0][1]) * k], [mid[0], mid[1] - 18 + k * 14], [P[1][0] + (P[2][0] - P[1][0]) * k, P[1][1] + (P[2][1] - P[1][1]) * k]]), 1); }
  c.globalAlpha = 1;
}

// A rice boat with a woven palm roof, and a small canoe.
function riceBoat(c, x, y) {
  poly(c, '#2c1430', curve([[x - 36, y - 12], [x - 26, y - 2], [x, y + 2], [x + 26, y - 1], [x + 38, y - 14], [x + 24, y - 7], [x - 22, y - 7]], true));
  stroke(c, '#e08854', curve([[x - 35, y - 12], [x - 22, y - 7], [x + 2, y - 6], [x + 24, y - 7], [x + 37, y - 13]]), 1);
  const roof = curve([[x - 24, y - 7], [x - 20, y - 21], [x - 2, y - 25], [x + 16, y - 21], [x + 22, y - 7]]);
  poly(c, '#7c4c40', roof); onto(c, () => { });
  for (let i = -20; i < 20; i += 4) stroke(c, '#5c3038', [[x + i, y - 8], [x + i + 2, y - 23 + Math.abs(i) * 0.16]], 1);
  for (let j = 0; j < 3; j++) stroke(c, '#a86844', curve([[x - 22 + j, y - 11 - j * 4], [x - 2, y - 14 - j * 4], [x + 20 - j, y - 11 - j * 4]]), 1);
  stroke(c, '#ffc080', curve([[x - 23, y - 9], [x - 19, y - 20], [x - 2, y - 24]]), 1);
  for (const u of [-12, 0, 11]) { rect(c, '#2c1430', x + u, y - 16, 6, 7); rect(c, '#ffc060', x + u + 1, y - 14, 4, 4); }
}

function canoe(c, x, y, ph) {
  poly(c, '#2c1430', curve([[x - 22, y - 5], [x - 10, y], [x + 12, y], [x + 24, y - 6], [x + 8, y - 3], [x - 8, y - 3]], true));
  stroke(c, '#f09858', curve([[x - 21, y - 5], [x - 6, y - 3], [x + 10, y - 3], [x + 23, y - 6]]), 1);
  person(c, x + 4, y - 2, 30, { view: 'side', dir: -1, light: 1, coat: '#e8d4c0', legs: '#c86c4c', gown: true, skin: '#8c5440', hat: 'wrap', hatCol: '#c84850', arm: 'carry', ph, line: null });
  const d = Math.sin(ph) * 3;
  stroke(c, '#5c3048', [[x - 8 + d, y - 26], [x + 2 - d, y + 6]], 1);
}

// The house: clay tiles, a carved gable, a deep veranda on wooden posts, red stone.
function paintHouse(c) {
  const wall = '#f2d0ac', wood = '#6c3430', woodLit = '#d8784c', deep = '#3c1c34';
  // the side that faces the sunset runs back toward the water
  poly(c, '#f8b880', [[196, 172], [214, 162], [214, 214], [196, 200]]);
  for (let y = 176; y < 204; y += 5) stroke(c, '#d8905c', [[196, y], [214, y - 7 + (y - 176) * 0.22]], 1);
  poly(c, deep, [[201, 180], [208, 177], [208, 191], [201, 192]]); stroke(c, woodLit, [[201, 186], [208, 184]], 1);
  // front wall in the veranda's shade
  rect(c, '#b4787c', 214, 160, 164, 54);
  for (let i = 0; i < 260; i++) rect(c, i % 2 ? '#c4888a' : '#a46c74', 214 + hash(i, 1, 8) * 163, 162 + hash(i, 2, 8) * 50, 2, 1);
  c.globalAlpha = 0.6; poly(c, deep, [[214, 160], [378, 160], [378, 172], [214, 168]]); c.globalAlpha = 1;
  // door with a carved frame, its two leaves ajar
  rect(c, woodLit, 244, 170, 24, 40); rect(c, wood, 246, 172, 20, 38); rect(c, deep, 255, 174, 3, 36);
  for (const x of [248, 259]) for (const y of [176, 189, 200]) { rect(c, deep, x, y, 6, 8); rect(c, woodLit, x, y + 8, 6, 1); }
  rect(c, '#ffd878', 253, 192, 1, 3); rect(c, '#ffd878', 259, 192, 1, 3); rect(c, woodLit, 240, 167, 32, 3); for (let x = 242; x < 270; x += 4) rect(c, deep, x, 168, 2, 1);
  // a window with bars: the television is on inside
  rect(c, woodLit, 302, 175, 42, 28); rect(c, deep, 304, 177, 38, 24);
  rect(c, '#f8dcb8', 222, 176, 14, 18); rect(c, '#7c3c48', 224, 178, 10, 14); oval(c, '#e8b080', 229, 183, 2.5, 3); rect(c, '#c84c50', 226, 186, 6, 5);   // a framed portrait
  rect(c, '#f8dcb8', 356, 174, 12, 20); rect(c, '#386c78', 357, 175, 10, 7); rect(c, '#e8a050', 357, 182, 10, 11); for (let y = 184; y < 192; y += 3) rect(c, '#7c4438', 358, y, 8, 1);   // a calendar
  // raised floor of red laterite blocks, and the steps
  rect(c, '#a4503c', 214, 210, 170, 12);
  for (let y = 210; y < 222; y += 4) for (let x = 214; x < 384; x += 11) { const u = x + (y % 8 ? 5 : 0); rect(c, hash(u, y) > 0.5 ? '#b86044' : '#8c3c38', u, y, 10, 3); rect(c, '#d87c50', u, y, 10, 1); }
  rect(c, '#f0b888', 212, 208, 174, 3); rect(c, '#ffd8a0', 212, 208, 174, 1);
  for (let i = 0; i < 3; i++) { rect(c, '#d89878', 236 - i * 5, 211 + i * 4, 40 + i * 10, 4); rect(c, '#ffd0a0', 236 - i * 5, 211 + i * 4, 40 + i * 10, 1); rect(c, '#8c5054', 272 + i * 4, 212 + i * 4, 4 + i, 3); }
  // turned wooden posts and their shadows on the wall
  for (const x of [216, 238, 274, 296, 348, 374]) {
    c.globalAlpha = 0.35; rect(c, deep, x + 4, 166, 4, 42); c.globalAlpha = 1;
    rect(c, wood, x, 164, 5, 44); rect(c, woodLit, x, 164, 2, 44); rect(c, deep, x + 4, 164, 1, 44);
    for (const [y, w] of [[164, 9], [170, 7], [200, 7], [205, 9]]) { rect(c, wood, x + 2.5 - w / 2, y, w, 3); rect(c, woodLit, x + 2.5 - w / 2, y, 2, 3); }
  }
  // the low rail between the posts
  for (const [a, b] of [[221, 238], [279, 296], [301, 348], [353, 374]]) { rect(c, woodLit, a, 196, b - a, 2); rect(c, wood, a, 198, b - a, 1); for (let x = a + 2; x < b - 1; x += 4) { rect(c, wood, x, 198, 2, 10); rect(c, woodLit, x, 198, 1, 10); } }
  // eaves boards, then the great roof
  rect(c, deep, 204, 160, 188, 4); for (let x = 206; x < 392; x += 8) { rect(c, woodLit, x, 160, 3, 4); rect(c, wood, x + 2, 160, 1, 4); }
  poly(c, '#8c3830', [[214, 162], [196, 172], [234, 116]]); for (let i = 0; i < 6; i++) stroke(c, '#c86440', [[197 + i * 3, 170 - i * 2], [232 + i, 118 + i * 2]], 1);
  tiledRoof(c, [236, 356, 112], [204, 394, 160], { col: '#b0483c', seed: 4 });
  // the gable in front, its slats and carved crest
  poly(c, '#5c2830', [[236, 154], [270, 122], [304, 154]]);
  for (let x = 244; x < 298; x += 5) { const h = 27 - Math.abs(x + 1 - 270) * 0.9; if (h > 3) { rect(c, woodLit, x, 151 - h, 2, h); rect(c, '#2c1028', x + 2, 151 - h, 2, h); } }
  rect(c, woodLit, 238, 150, 64, 2); oval(c, '#ffb868', 270, 141, 3.4, 3.4); oval(c, wood, 270, 141, 1.6, 1.6);
  for (const [a, b] of [[[229, 157], [270, 119]], [[270, 119], [311, 157]]]) { stroke(c, '#4c1c28', [a, b], 6); stroke(c, '#d07048', [[a[0], a[1] - 3], [b[0], b[1] - 3]], 2); }
  rect(c, '#ffc070', 269, 109, 2, 9); oval(c, '#ffc070', 270, 109, 2.5, 2.5);
}

// The ground before the house: swept red earth, grass, stones and the water's edge.
function paintYard(c) {
  const edge = curve([[-10, 190], [60, 184], [120, 188], [180, 196], [240, 200], [300, 196], [390, 190], [490, 194]]);
  poly(c, '#8c4c48', [...edge, [490, H], [-10, H]]);
  c.save(); c.beginPath(); c.moveTo(edge[0][0], edge[0][1]); for (const p of edge) c.lineTo(p[0], p[1]); c.lineTo(490, H); c.lineTo(-10, H); c.clip();
  wash(c, ['#c47454', '#a85c4c', '#7c4248', '#54283c', '#34182c'], 186, H);
  const r = rnd(27);
  for (let i = 0; i < 1500; i++) { const y = 186 + Math.pow(r(), 0.8) * 84; rect(c, ['#e8985c', '#6c3440', '#d8845c', '#8c4844'][(r() * 4) | 0], r() * W, y, 1 + (y - 186) / 30, 1); }
  c.restore();
  stroke(c, '#ffc078', edge, 1); stroke(c, '#54283c', edge.map(([x, y]) => [x, y + 2]), 2);
  for (let i = 0; i < 190; i++) {
    const k = r(), x = k * W, y = i < 120 ? 186 + Math.abs(x - 180) * 0.02 + r() * 14 : 200 + r() * 66;
    if (x > 200 && x < 390 && y < 228) continue;
    for (let j = -2; j <= 2; j++) stroke(c, j < 0 ? '#c89c48' : '#3c4c34', [[x + j, y + 2], [x + j * 2.4, y - 3 - r() * 4]], 1);
  }
  rubble(c, { x0: 0, x1: 200, y0: 190, y1: 202, n: 26, seed: 3, size: [1.5, 4], cols: ['#a86458', '#7c4c54', '#c4886c'], light: '#ffd8a0', side: -1 });
  // long evening shadows point away from the sun
  c.globalAlpha = 0.34; for (const [x, y, w] of [[232, 216, 12], [186, 218, 10], [150, 214, 10], [380, 214, 30]]) poly(c, '#2c1030', [[x, y - 2], [x + w, y - 2], [x + w + 46, y + 9], [x + 34, y + 10]]); c.globalAlpha = 1;
}

// A young man's motorbike, the new thing to have.
function motorbike(c, x, y) {
  for (const u of [-17, 17]) { oval(c, '#1c1024', x + u, y - 8, 9, 9); oval(c, '#8c7488', x + u, y - 8, 5.5, 5.5); oval(c, '#2c1c34', x + u, y - 8, 3.5, 3.5); oval(c, '#f0c8a0', x + u, y - 8, 1.4, 1.4); for (let a = 0.4; a < 6.2; a += 1.05) stroke(c, '#1c1024', [[x + u, y - 8], [x + u + Math.cos(a) * 5, y - 8 + Math.sin(a) * 5]], 1); stroke(c, '#c89880', curve([[x + u - 8, y - 11], [x + u - 4, y - 16], [x + u + 2, y - 17]]), 1); }
  stroke(c, '#b0a4b8', [[x - 17, y - 8], [x - 11, y - 25]], 2); rect(c, '#1c1024', x - 15, y - 28, 9, 2); rect(c, '#f0e0c0', x - 15, y - 24, 4, 4);
  stroke(c, '#5c4860', [[x - 14, y - 14], [x - 2, y - 9], [x + 17, y - 9]], 3); rect(c, '#8c8498', x - 6, y - 14, 13, 8); for (let u = -5; u < 6; u += 3) rect(c, '#3c2c44', x + u, y - 14, 1, 8);
  poly(c, '#c8303c', curve([[x - 12, y - 22], [x - 4, y - 25], [x + 4, y - 20], [x - 2, y - 15], [x - 11, y - 17]], true)); stroke(c, '#ff9078', curve([[x - 11, y - 22], [x - 4, y - 24], [x + 2, y - 21]]), 1);
  poly(c, '#2c1830', [[x + 1, y - 20], [x + 15, y - 20], [x + 19, y - 17], [x + 3, y - 15]]); poly(c, '#c8303c', [[x + 12, y - 18], [x + 24, y - 18], [x + 18, y - 13]]);
  stroke(c, '#d8d0dc', [[x, y - 6], [x + 22, y - 5]], 2); rect(c, '#ff6048', x + 23, y - 18, 2, 3);
}

// The dish, seen three quarters on, its bowl catching the last sun.
function paintDish(c) {
  stroke(c, '#4c3454', [[30, 34], [30, 56]], 3); stroke(c, '#c89090', [[29, 34], [29, 56]], 1); rect(c, '#4c3454', 22, 55, 17, 3); stroke(c, '#4c3454', [[30, 46], [40, 56]], 1);
  oval(c, '#7c6488', 31, 24, 21, 19); oval(c, '#f8e4d0', 27, 23, 20, 19); oval(c, '#c8b4c4', 29, 23, 17, 16.5); oval(c, '#a890b0', 31, 22, 13, 13); oval(c, '#d8c0c8', 27, 27, 9, 8);
  stroke(c, '#fff4e0', curve([[9, 20], [13, 9], [24, 5]]), 2);
  for (const a of [[8, 30], [46, 22], [26, 42]]) stroke(c, '#5c4464', [a, [14, 8]], 1);
  rect(c, '#3c2444', 11, 5, 7, 7); rect(c, '#ffd090', 11, 5, 2, 7);
}

// A young woman listening, painted facing right and then turned to face the dish.
const SKIN = tones('#c4805c', '#7c4458', '#ffbc80'), PW = 190, PH = 214;
function paintListener(c, blink) {
  const s = sheetOf(c, PW, PH), r = rnd(5), HAIR = '#20101e', HI = '#4c2838', GLINT = '#b86850';
  s(g => {                                            // the fall of her hair behind, and a long braid
    poly(g, HAIR, curve([[62, 52], [56, 80], [46, 108], [44, 138], [62, 152], [84, 130], [86, 100], [78, 72]], true));
    onto(g, () => strands(g, [HI, HAIR, '#341828'], [[[62, 60], [52, 96], [50, 140]], [[70, 62], [62, 100], [60, 146]], [[76, 76], [74, 108], [68, 142]]], 2, 1));
  });
  s(g => {                                            // a sea-green kurta
    poly(g, '#2c7478', curve([[14, 224], [28, 166], [50, 134], [80, 120], [108, 120], [138, 134], [158, 164], [168, 224]], true));
    onto(g, () => {
      poly(g, '#1c4460', [[0, 110], [62, 110], [56, 160], [70, 224], [0, 224]]);
      for (let y = 140; y < 224; y += 11) for (let x = 20; x < 170; x += 13) { const u = x + (y % 22 ? 6 : 0); rect(g, '#e8b860', u, y, 2, 2); rect(g, '#1c5468', u - 1, y + 2, 4, 1); }
      stroke(g, '#ffb878', curve([[120, 124], [142, 138], [160, 170], [166, 214]]), 3, 2);
      stroke(g, '#14344c', curve([[46, 156], [56, 184], [52, 224]]), 3); stroke(g, '#1c4c60', curve([[136, 158], [132, 188], [140, 224]]), 3);
    });
  });
  s(g => {                                            // a marigold shawl over the far shoulder
    poly(g, '#e88c30', curve([[118, 122], [142, 136], [134, 160], [108, 192], [96, 224], [66, 224], [84, 184], [104, 150]], true));
    onto(g, () => { stroke(g, '#ffd060', curve([[136, 132], [120, 164], [92, 204], [84, 224]]), 3); stroke(g, '#a84430', curve([[118, 128], [106, 156], [82, 196], [70, 224]]), 4); stroke(g, '#a84430', curve([[128, 140], [110, 174], [96, 208]]), 1); });
  });
  stroke(c, '#ffd070', curve([[78, 116], [88, 130], [101, 135], [113, 122]]), 2); for (const [x, y] of [[84, 125], [93, 133], [103, 135], [110, 127]]) oval(c, '#ffe0a0', x, y, 1.6, 1.6);
  bigHead(c, s, { t: SKIN, blink, look: [2, -1.6], iris: '#4c2410', brow: '#24101c', browW: 2, jaw: 'soft', nose: 0, lash: true, blush: 0.2, lip: '#b0404c' });
  s(g => {                                            // hair drawn back from a centre parting
    poly(g, HAIR, curve([[58, 78], [56, 54], [68, 37], [90, 31], [110, 34], [123, 48], [124, 62], [117, 52], [104, 45], [101, 43], [98, 46], [86, 50], [76, 60], [72, 74], [70, 92], [62, 96]], true));
    onto(g, () => { strands(g, [HI, '#341828'], [[[101, 42], [80, 45], [66, 62], [62, 88]], [[99, 38], [74, 40], [61, 60]], [[95, 34], [72, 35], [59, 52]], [[104, 42], [116, 47], [123, 60]], [[88, 46], [72, 62], [68, 86]]], 1, 1); stroke(g, GLINT, curve([[101, 36], [112, 39], [120, 47]]), 2, 1); stroke(g, GLINT, curve([[66, 46], [76, 38], [90, 35]]), 1); });
  });
  stroke(c, '#c8303c', [[101, 36], [101, 43]], 1); oval(c, '#c8203c', 101, 57, 2, 2);                          // a bindi
  s(g => { oval(g, SKIN.skin, 68, 78, 5, 8); oval(g, SKIN.shade, 69, 79, 2.6, 4.6); });             // her ear, the hair tucked behind it
  oval(c, '#ffd060', 68, 87, 2.4, 2.4); poly(c, '#e8a030', [[63, 97], [68, 89], [73, 97]]); for (const x of [64, 67, 70, 72]) rect(c, '#ffe8a0', x, 98, 1, 3);      // a jhumka earring
  for (let i = 0; i < 26; i++) {                      // a string of jasmine pinned in her hair
    const k = i / 25, x = 66 - k * 20 + Math.sin(k * 5) * 3 + (i % 2) * 3, y = 46 + k * 56 + r() * 3;
    oval(c, '#c8b0c0', x, y + 1, 3, 2.6); oval(c, '#fff8ec', x - 0.5, y, 2.4, 2); rect(c, i % 3 ? '#f0d070' : '#ffe8c0', x - 1, y - 1, 1, 1);
  }
}

export function kerala(A) {
  A.image(A.bake('c25_ker_sky', W, H, paintSky));
  const mirror = sheet(c => { paintSky(c); paintFar(c); });
  A.image(A.bake('c25_ker_far', W, H, paintFar));
  A.live((c, f) => {
    water(c, f, mirror, { y0: BANK + 2, y1: 204, tint: '#3c2458', strength: 0.26, squash: 1.25, sway: 2.4, lines: '#ffc890', glints: [[SUN[0], 30, '#ffc868'], [SUN[0], 12, '#fff0b8']] });
    // a rice boat drifting and a canoe going home, each with its reflection
    for (const [paint, x, y] of [[(x, y) => riceBoat(c, x, y), 176 + f * 0.09, 160], [(x, y) => canoe(c, x, y, f * 0.35), 128 - f * 0.12, 172]]) {
      c.globalAlpha = 0.35; for (let i = 1; i < 9; i += 2) rect(c, '#24103c', x - 26 + Math.sin(f / 3 + i) * 2, y + i, 52 - i * 3, 1); c.globalAlpha = 1;
      paint(x, y + (f % 24 < 12 ? 0 : 1));
    }
    for (let i = 0; i < 4; i++) { const x = 500 - ((f * 1.3 + i * 29) % 560), y = 66 + i * 7 + Math.sin(f / 7 + i) * 3, up = (f + i) % 4 < 2 ? -3 : 1; stroke(c, '#fff0dc', [[x - 5, y + up], [x, y], [x + 5, y + up]], 1); rect(c, '#e8b0a0', x - 1, y, 3, 1); }   // egrets
  });
  A.image(A.bake('c25_ker_yard', W, H, c => {
    fishingNet(c); paintYard(c);
    palm(c, 392, 216, 128, 26, 1, { sway: 0 });
    paintHouse(c);
    banana(c, 392, 222, 0.7);
  }));
  // the dish on the roof
  const dish = A.image(A.bake('c25_ker_dish', 56, 60, paintDish, { outline: true }), 320, 68);
  // the family in the yard, two poses
  const folk = [0, 1].map(v => A.bake('c25_ker_folk' + v, W, H, c => {
    motorbike(c, 112, 220);
    const o = { light: -1, glowCol: '#ffb468', darkCol: '#2c143c' }, ph = v ? 1.2 : -0.6;
    person(c, 148, 219, 62, { ...o, dir: 1, coat: '#e8e4dc', legs: '#3c5c94', skin: '#a86448', hair: '#1c0c18', arm: 'down', ph: 0.2 });                              // jeans
    person(c, 188, 221, 64, { ...o, dir: 1, coat: '#8cb4a8', legs: '#f4ead8', gown: true, sash: '#d8a848', skin: '#98583c', hair: '#3c2838', arm: 'down', ph: ph * 0.4 });   // father in a mundu
    person(c, 210, 222, 40, { ...o, dir: 1, coat: '#e86c48', legs: '#4c3450', skin: '#b46c48', hair: '#1c0c18', arm: 'up', ph });                                    // the boy points
    person(c, 232, 221, 54, { ...o, dir: 1, coat: '#f4ecdc', legs: '#f0e4d0', gown: true, sash: '#d09838', skin: '#b4745c', hair: '#c8bcc4', arm: 'down', bend: 0.16, ph: 0.3 });   // grandmother
  }));
  const family = A.image(folk[0]);
  // window light, lamps, cooking smoke and the songs coming down to the dish
  const tunes = ['#ff7c9c', '#7cf0c0', '#ffd860'];
  let now = 0;
  A.live((c, f) => {
    const flick = [0, 1, 0, 2, 1, 0][f % 6];
    rect(c, ['#6cb0f4', '#9cd4ff', '#5490dc'][flick], 304, 177, 38, 24);
    oval(c, '#2c2450', 318, 193, 6, 8); oval(c, '#2c2450', 318, 184, 3.4, 4); rect(c, ['#ff80a8', '#ffd060', '#8cf0b0'][(f / 6 | 0) % 3], 328, 180, 10, 8); rect(c, '#e8f8ff', 306, 179 + (f % 20), 34, 1);
    for (const x of [310, 317, 324, 331, 338]) rect(c, '#4c2434', x, 177, 1, 24);
    glow(c, '#8cc8ff', 323, 190, 34, 26, 0.45 + flick * 0.1);
    // the brass lamp by the door
    const lx = 281; rect(c, '#c89038', lx - 4, 207, 9, 2); rect(c, '#ffd870', lx, 194, 1, 13); oval(c, '#e0a840', lx + 0.5, 194, 4, 1.6); const h = 3 + (f % 3); poly(c, '#ff9030', [[lx - 2, 193], [lx + 0.5, 193 - h - 2], [lx + 3, 193]]); rect(c, '#fff4b0', lx, 190, 1, 3);
    glow(c, '#ffb040', lx, 192, 16, 14, 0.7);
    thread(c, f, 62, 134, { h: 48, w: 4, wind: 22, sway: 5, light: [-1, 0.2], seed: 3, alpha: 0.6, cols: ['#6c4464', '#a4687c', '#e8a088'] });
    const k0 = ease((now - 400) / 1500);
    for (let i = 0; i < 12; i++) {
      const k = ((now / 3000) + i / 12) % 1, from = [[500, 26], [180, -14], [430, -16]][i % 3];
      const x = from[0] + (338 - from[0]) * k + Math.sin(k * 9 + i) * 7, y = from[1] + (84 - from[1]) * k - Math.sin(k * Math.PI) * 10, col = tunes[i % 3];
      c.globalAlpha = k0 * Math.min(1, (1 - k) * 4);
      oval(c, '#3c1c48', x, y, 4, 3.2); oval(c, col, x, y, 3, 2.3); stroke(c, col, [[x + 2, y], [x + 2, y - 9]], 1); if (i % 2) stroke(c, col, [[x + 2, y - 9], [x + 6, y - 6]], 1);
    }
    for (let i = 0; i < 3; i++) { const r = ((now / 900 + i / 3) % 1), R = 10 + r * 30; c.globalAlpha = k0 * 0.6 * (1 - r); for (let a = -2.4; a < -0.7; a += 0.07) rect(c, '#fff0c8', 338 + Math.cos(a) * R, 88 + Math.sin(a) * R); }
    c.globalAlpha = 1;
    for (let i = 0; i < 16; i++) { const x = hash(i, 4) * 340, y = 186 + hash(i, 5) * 36; if ((f + i * 3) % 14 < 6) { rect(c, '#fff8a0', x + Math.sin(f / 4 + i) * 3, y + Math.cos(f / 5 + i) * 2, 1, 1); } }
  });
  // close to us: the woman who is listening, and leaves at the edges
  const face = [0, 1].map(v => A.bake('c25_ker_girl' + v, PW, PH, c => { c.save(); c.translate(PW, 0); c.scale(-1, 1); c.drawImage(sheet(g => paintListener(g, v), PW, PH), 0, 0); c.restore(); }));
  const girl = A.image(face[0], 318, 90);
  const near = [0, 1].map(v => A.bake('c25_ker_near' + v, W, H, c => {
    const dim = { trunk: ['#1c0c24', '#34182c', '#d87848'], leaf: ['#0c1420', '#16282c', '#8c7c40'], sway: v * 2.5 };
    palm(c, -8, 292, 250, 40, 1.7, dim);
    banana(c, 34, 286, 1.25, v * 2, ['#0c1c18', '#183424', '#3c5c30', '#d09448']);
    banana(c, 92, 292, 0.8, -v * 2, ['#0c1c18', '#183424', '#3c5c30', '#d09448']);
  }));
  const leaves = A.image(near[0]);
  return {
    tick(t) {
      now = t;
      family.setTexture(folk[Math.floor(t / 700) % 2]); girl.setTexture(face[(t + 900) % 3300 < 130 ? 1 : 0]); leaves.setTexture(near[Math.floor(t / 900) % 2]);
      girl.setY(90 + (Math.floor(t / 600) % 2));
      dish.setAngle(Math.sin(t / 2400) * 1.5);
      zoomTo(A, 1 + 0.09 * ease(t / 7500), 270, 140);
    }
  };
}

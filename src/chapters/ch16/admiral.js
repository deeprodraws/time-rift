// Chapter 16's boss, the Iron Admiral. He is strong but cannot be everywhere.
//  1 Blockade: one gun crew runs to your side, leaving the other side open.
//  2 Fortress: anchored under two towers. Make a tower waste its powder and
//    stop its supply boat, and that side of the ship is open.
//  3 Hoard: he drags merchants in. Cut the rope and they sail for you, pulling
//    his sailors about. If he gets greedy he heals but grows slow.
// Nothing explains this: each phase is shown first. (Stearns ch16: strong ships
// and guns, too few people, fortified ports, heavy losses from overloading,
// and Asian trade that carried on.) Design: docs/spice-sovereign-design.md and
// docs/boss-designs/ch16.md. 1 to 4 players (src/fight/team.js): the crew weighs
// every hero, so friends on both sides leave one side open, and greed's healing
// is shared out so a team is not punished for being bigger.

import { W, H } from '../../config.js';
import { rect, poly, oval, blob, curve, stroke, rnd, wash, cloud, onto, mix } from '../../core/anime.js';
import { burst, floatText } from '../../core/ui.js';
import { sfx } from '../../core/sfx.js';

const DECK = 96;
const PORTS = { L: [122, 152, 182], R: [298, 328, 358] };
const HATCH = { L: { x: 108, y: 126 }, R: { x: 372, y: 126 } };
const HIT = { 1: 4, 2: 5, 3: 4 }, CREW_SPEED = 1 / 1500, NOTICE = 1000;
const TOWER = { L: { x: 33, y: 62 }, R: { x: 447, y: 62 } };
const AMMO = 3, HAUL_MS = 3400, ROPE_FROM = { x: 240, y: 128 };

// ---------------------------------------------------------------- painting

function paintHarbor(c) {
  // Calicut harbor on a bright tropical afternoon: a high sun, soft cumulus,
  // clear green-blue water that deepens to dark teal where the heroes row
  wash(c, ['#2a6fbe', '#3a88d2', '#5aa6e0', '#8ac6ec', '#bfe2f0'], 0, 60);
  const r = rnd(3), q = rnd(8);
  // the high sun, off to the right, with a wide soft halo
  for (let i = 10; i >= 1; i--) { c.globalAlpha = 0.045; oval(c, '#fff4c4', 394, 13, 12 + i * 8, 10 + i * 7); }
  c.globalAlpha = 1;
  oval(c, '#fff0b8', 394, 13, 10, 10); oval(c, '#fffbe6', 394, 13, 7, 7);
  // cumulus: big and bright up high, small and hazy low over the shore
  const CL = ['#a6c2dc', '#eef5fb', '#ffffff'], FAR = ['#a8cce0', '#d6eaf4', '#f2f9fc'];
  cloud(c, 64, 22, 1.05, CL, 3); cloud(c, 196, 9, 0.7, CL, 5); cloud(c, 452, 30, 0.8, CL, 9);
  cloud(c, 300, 46, 0.42, FAR, 11); cloud(c, 120, 48, 0.36, FAR, 13); cloud(c, 420, 50, 0.34, FAR, 7);
  // the Ghats far inland, blue with haze, then nearer green hills
  poly(c, '#8ab8c8', curve([[-10, 60], [0, 50], [60, 44], [130, 49], [200, 42], [270, 47], [340, 41], [420, 46], [490, 43], [490, 60]], false, 6).concat([[490, 62], [-10, 62]]));
  poly(c, '#6aa49a', curve([[-10, 62], [30, 54], [90, 56], [160, 51], [230, 55], [300, 50], [370, 54], [430, 51], [490, 55]], false, 6).concat([[490, 64], [-10, 64]]));
  for (let x = 0; x < W; x += 3 + q() * 5) rect(c, q() < 0.5 ? '#5a9482' : '#7ab0a2', x, 55 + q() * 7, 2 + q() * 4, 1);
  // Calicut's town along the shore: whitewashed walls under red tile roofs
  for (let i = 0; i < 30; i++) {
    const x = i * 16.5 + (r() * 6 | 0), w = 8 + (r() * 6 | 0), h = 3 + (r() * 3 | 0), y = 66 - h;
    rect(c, '#efe6d0', x, y, w, h); rect(c, '#c4b496', x + w - 2, y, 2, h);
    poly(c, i % 3 ? '#c45a3a' : '#a84630', [[x - 1, y], [x + 2, y - 3], [x + w - 2, y - 3], [x + w + 1, y]]);
    rect(c, '#e27a52', x + 2, y - 3, w - 4, 1);
    if (r() < 0.6) rect(c, '#6a5a4a', x + 2 + (r() * (w - 4) | 0), y + 1, 1, 2);
  }
  // a tall temple with tiered sloping roofs on the left of the town
  for (let k = 0; k < 3; k++) {
    const y = 61 - k * 5, w = 20 - k * 5;
    rect(c, '#e6dcc4', 34 - w / 2 + 2, y, w - 4, 4);
    poly(c, '#9c4028', [[34 - w / 2 - 2, y + 1], [34 - w / 2 + 3, y - 3], [34 + w / 2 - 3, y - 3], [34 + w / 2 + 2, y + 1]]);
    rect(c, '#d06848', 34 - w / 2 + 3, y - 3, w - 6, 1);
  }
  rect(c, '#e0b040', 33, 43, 2, 4);
  // the beach: warm sand catching the sun, a wet edge, and a line of surf
  rect(c, '#f2dea4', 0, 66, W, 3); rect(c, '#fff0c4', 0, 66, W, 1); rect(c, '#cfb47c', 0, 69, W, 2);
  for (let x = 0; x < W; x += 6 + q() * 14) rect(c, '#e2c98e', x, 67 + (q() * 2 | 0), 2 + q() * 4, 1);
  // coconut palms leaning over the sand, with soft shadows on the beach
  const palm = (x, h, lean, seed) => {
    const p = rnd(seed), tx = x + lean, ty = 67 - h;
    rect(c, '#c8ac74', x - 3, 69, 7, 1);
    stroke(c, '#7a5a38', curve([[x, 68], [x + lean * 0.3, 68 - h * 0.5], [tx, ty]], false, 6), 2, 1);
    for (let k = 0; k < 7; k++) {
      const a = (k / 7) * Math.PI * 2 + p(), len = 6 + p() * 4, ex = tx + Math.cos(a) * len, ey = ty + Math.abs(Math.sin(a)) * 3 + (Math.sin(a) < 0 ? -1 : 2);
      stroke(c, k % 2 ? '#2e7a3e' : '#3e9448', [[tx, ty], [(tx + ex) / 2, ty - 1.5], [ex, ey + 1]], 2, 1);
    }
    rect(c, '#6ab85a', tx - 2, ty - 1, 4, 1); oval(c, '#5a3a20', tx, ty + 1, 1.5, 1);
  };
  [[8, 15, 3], [58, 12, -3], [94, 14, 4], [182, 11, -2], [262, 13, 3], [312, 10, -3], [404, 14, 2], [436, 12, -4]].forEach(([x, h, l], i) => palm(x, h, l, 20 + i));
  // a stone shore fort on the point to the right, with a round bastion
  poly(c, '#b8a892', [[452, 68], [452, 56], [480, 56], [480, 68]]);
  for (let x = 452; x < 480; x += 5) rect(c, '#b8a892', x, 53, 3, 3);
  oval(c, '#c8b8a0', 462, 58, 7, 5); rect(c, '#c8b8a0', 455, 58, 14, 10);
  rect(c, '#8c7c68', 455, 58, 3, 10); rect(c, '#e8dcc4', 466, 58, 3, 10); rect(c, '#e8dcc4', 455, 53, 14, 1);
  for (let x = 455; x < 469; x += 4) rect(c, '#c8b8a0', x, 51, 2, 2);
  rect(c, '#5a4c40', 461, 62, 2, 3); rect(c, '#9a8c78', 452, 60, 28, 1);
  // water: bright and clear over the shallows, darker teal where the heroes row
  wash(c, ['#7adcce', '#2ea6aa', '#146e7c', '#0f5a68', '#0c4e5c', '#0a4654', '#093e4a'], 71, H);
  rect(c, '#f4fff8', 0, 71, W, 1); rect(c, '#b4f0e4', 0, 72, W, 1);
  for (let y = 74; y < H; y += 2) {
    const k = (y - 72) / (H - 72), far = Math.max(0, 1 - k * 2);
    // long, soft ripples: bright near the shore, few and quiet up close
    for (let x = (y * 7) % 11 - 11; x < W; x += 14 + r() * (30 + k * 70)) {
      const col = far > 0.4 ? (r() < 0.6 ? '#52c0bc' : '#8adcd2') : (r() < 0.75 ? '#0a4452' : '#17707c');
      rect(c, col, x, y, 4 + r() * (10 + k * 30), 1);
    }
    // the sun's glints, scattered under it and fading before the heroes' water
    if (far > 0) for (let n = 0; n < 2.4 * far; n++) rect(c, r() < 0.4 ? '#ffffff' : '#c8f6ec', 394 + (r() - 0.5) * (90 + k * 160), y, 1 + r() * 4 * (1 + k), 1);
  }
  // the warship's shadow on the water, cast a little left by the high sun
  for (let y = 144; y < 168; y += 2) {
    const w = 156 - (y - 144) * 4;
    for (let x = 232 - w; x < 232 + w; x += 6 + r() * 10) rect(c, y % 4 ? '#08404a' : '#0b4a56', x, y, 3 + r() * 9, 1);
  }
  // a soft darkening at the bottom corners, to hold the eye on the fight
  for (let i = 0; i < 6; i++) { c.globalAlpha = 0.05; oval(c, '#04303a', 0, H, 120 - i * 14, 70 - i * 8); oval(c, '#04303a', W, H, 120 - i * 14, 70 - i * 8); }
  c.globalAlpha = 1;
}

// The sea's moving light, drawn every frame over the harbor: glints on the
// water, a few gulls high up, and the foam along the warship's waterline.
function paintSea(c, f, gone) {
  const r = rnd(5);
  for (let i = 0; i < 40; i++) {
    const x = (r() * 500 + f * (0.5 + r())) % 500 - 10, y = 150 + r() * 115;
    if ((f + i * 3) % 24 < 14) rect(c, i % 3 ? '#2a9a9e' : '#9ae6dc', x, y + Math.sin((f + i) / 4), 3 + (i % 4), 1);
  }
  for (let i = 0; i < 5; i++) {
    const x = (r() * W + f * (0.25 + r() * 0.2)) % (W + 40) - 20, y = 16 + r() * 26 + Math.sin(f / 9 + i) * 2, up = (f + i * 5) % 12 < 6;
    rect(c, '#46586a', x - 3, y + (up ? -1 : 0), 3, 1); rect(c, '#46586a', x + 1, y + (up ? -1 : 0), 3, 1); rect(c, '#2e3c4c', x, y, 1, 1);
  }
  for (let x = 84; x < 398 && !gone; x += 9) rect(c, '#eafcff', x + Math.sin(f / 3 + x) * 3, 143 + Math.sin(f / 4 + x / 9) * 1.5, 7, 2);
}

// The warship's hull and rigging, without its crew or gunports.
function paintShip(c) {
  const WOOD = { base: '#6a3c2a', dark: '#3e2018', deep: '#2a1410', light: '#a8683c', gold: '#e0a848', goldHi: '#ffd878' };
  const mast = (x, top) => { stroke(c, '#3a1c18', [[x, DECK], [x, top]], 5, 3); rect(c, '#7a4a2a', x - 2, top, 1, DECK - top); };
  const sail = (x, y, w, h) => {
    const shape = curve([[x - w / 2, y], [x, y - 3], [x + w / 2, y], [x + w / 2 + 6, y + h / 2], [x + w / 2, y + h], [x, y + h + 4], [x - w / 2, y + h], [x - w / 2 + 6, y + h / 2]], true, 5);
    poly(c, '#f4e4c4', shape);
    onto(c, () => {
      poly(c, '#c89868', [[x - w / 2 - 2, y - 4], [x - w * 0.2, y - 4], [x - w * 0.28, y + h + 6], [x - w / 2 - 2, y + h + 6]]);
      poly(c, '#ffd8a0', [[x + w * 0.22, y - 4], [x + w / 2 + 8, y - 4], [x + w / 2 + 8, y + h + 6], [x + w * 0.16, y + h + 6]]);
      for (let yy = y + 11; yy < y + h; yy += 11) stroke(c, '#b88858', [[x - w / 2, yy], [x + w / 2, yy + 1]], 1);
    });
    rect(c, '#3a1c18', x - w / 2 - 3, y - 2, w + 6, 3);
    rect(c, '#b8162c', x - 2, y + 6, 6, h - 12); rect(c, '#b8162c', x - 9, y + h / 2 - 3, 20, 6);
    rect(c, '#e8323c', x - 2, y + 6, 1, h - 12); rect(c, '#e8323c', x - 9, y + h / 2 - 3, 20, 1);
  };
  for (const [x, top] of [[150, 30], [240, 22], [330, 30]]) mast(x, top);
  stroke(c, '#2a1226', [[96, 78], [150, 30], [240, 22], [330, 30], [384, 78]], 1);
  // shrouds and their rope ladders, from the rail up each mast
  for (const [x, top] of [[150, 30], [240, 22], [330, 30]]) {
    const foot = [[x - 26, DECK - 8], [x + 26, DECK - 8]], head = [[x - 3, top + 14], [x + 3, top + 14]];
    for (let i = 0; i < 2; i++) stroke(c, '#2a1226', [foot[i], head[i]], 1);
    for (let t = 0.12; t < 0.95; t += 0.11) for (const [f, h] of [[foot[0], head[0]], [foot[1], head[1]]]) {
      const yy = f[1] + (h[1] - f[1]) * t, xx = f[0] + (h[0] - f[0]) * t;
      rect(c, '#4a2a30', Math.min(xx, x), yy, Math.abs(xx - x), 1);
    }
  }
  // the bowsprit and a jib sail out over the bow
  stroke(c, '#3a1c18', [[72, 72], [26, 50]], 4, 2);
  stroke(c, '#2a1226', [[28, 51], [150, 30]], 1); stroke(c, '#2a1226', [[28, 51], [62, 86]], 1);
  poly(c, '#ead6b0', [[36, 55], [144, 34], [104, 72]]);
  onto(c, () => { poly(c, '#c89868', [[36, 55], [70, 50], [104, 72]]); });
  sail(150, 40, 46, 32); sail(240, 30, 62, 38); sail(330, 40, 46, 32);
  for (const [x, y] of [[150, 30], [240, 22], [330, 30]]) poly(c, '#c8262c', [[x + 2, y - 5], [x + 22, y - 2], [x + 2, y + 3]]);
  // raised castles fore and aft, with a gold rail
  poly(c, WOOD.base, [[66, 68], [112, 74], [112, DECK], [78, DECK]]);
  poly(c, WOOD.base, [[414, 68], [368, 74], [368, DECK], [402, DECK]]);
  onto(c, () => { poly(c, WOOD.deep, [[368, 68], [414, 68], [402, DECK], [368, DECK]]); poly(c, WOOD.light, [[66, 68], [80, 68], [90, DECK], [78, DECK]]); });
  for (const x of [80, 96, 374, 390]) { rect(c, '#2a1410', x - 1, 79, 8, 10); rect(c, '#ffc860', x, 80, 6, 8); rect(c, '#fff0b0', x, 80, 6, 2); }
  for (const x of [64, 368]) { rect(c, WOOD.gold, x, 66, 48, 4); rect(c, WOOD.goldHi, x, 66, 48, 1); for (let k = 0; k < 48; k += 9) rect(c, WOOD.dark, x + k, 62, 5, 4); }
  // a crow's nest high on the mainmast
  rect(c, '#3a1c18', 230, 18, 20, 7); rect(c, '#7a4a2a', 230, 18, 20, 2); for (let x = 232; x < 250; x += 4) rect(c, '#2a1410', x, 20, 1, 5);
  // stern lantern and the royal flag of Portugal (white, with the king's shield)
  stroke(c, '#3a1c18', [[410, 66], [418, 30]], 2);
  poly(c, '#f4ecd8', [[419, 30], [440, 32], [438, 44], [419, 44]]);
  rect(c, '#c8262c', 424, 32, 11, 10); rect(c, '#f4ecd8', 426, 34, 7, 6); for (const [x, y] of [[429, 34], [427, 36], [431, 36], [429, 38]]) rect(c, '#2a4aa8', x, y, 1, 2);
  rect(c, '#2a1410', 402, 52, 8, 11); rect(c, '#ffc860', 403, 54, 6, 7); rect(c, '#fff0b0', 404, 55, 2, 3); rect(c, '#e0a848', 401, 51, 10, 2);
  // the hull
  const hull = [[62, DECK - 6], [418, DECK - 6], [398, 130], [366, 142], [114, 142], [82, 130]];
  poly(c, WOOD.base, hull);
  onto(c, () => {
    poly(c, WOOD.deep, [[240, DECK - 6], [418, DECK - 6], [398, 130], [366, 142], [300, 142], [280, DECK + 6]]);
    poly(c, WOOD.light, [[62, DECK - 6], [92, DECK - 6], [92, 128], [82, 130]]);
    poly(c, WOOD.dark, [[76, 118], [404, 118], [398, 130], [366, 142], [114, 142], [82, 130]]);
    for (let y = DECK + 6; y < 140; y += 7) stroke(c, WOOD.deep, [[72 + (y - DECK) * 0.5, y], [408 - (y - DECK) * 0.5, y]], 1);
  });
  rect(c, WOOD.gold, 62, DECK - 8, 356, 5);
  rect(c, WOOD.goldHi, 62, DECK - 8, 356, 1);
  stroke(c, WOOD.gold, [[76, 118], [404, 118]], 2);
  // a dark wet band at the waterline, a gold scroll on the bow, and the anchor
  onto(c, () => { rect(c, '#1c0e14', 0, 134, W, 9); rect(c, '#3a2030', 0, 134, W, 1); });
  stroke(c, WOOD.gold, [[64, DECK - 4], [72, 104], [70, 112], [78, 116]], 2); stroke(c, WOOD.goldHi, [[64, DECK - 4], [70, 102]], 1);
  stroke(c, '#5a5a6a', [[86, 100], [80, 112]], 1); stroke(c, '#7a7a8c', [[80, 112], [80, 126]], 2);
  stroke(c, '#7a7a8c', [[74, 122], [80, 128], [86, 122]], 2); rect(c, '#9c9cb0', 76, 114, 8, 2);
  // the weak places: cargo doors at each end
  for (const h of [HATCH.L, HATCH.R]) rect(c, '#2a1410', h.x - 15, h.y - 11, 30, 22);
}

const paintPort = open => c => {
  rect(c, '#24100c', 2, 4, 14, 12);
  if (open) {
    rect(c, '#8a3420', 2, 0, 14, 4); rect(c, '#e0603c', 2, 3, 14, 1);
    oval(c, '#2c2c38', 9, 13, 6, 6); oval(c, '#4c4c60', 8, 11, 3, 3); oval(c, '#0c0a10', 9, 14, 3, 3);
  } else {
    rect(c, '#5a2e1c', 2, 4, 14, 12); rect(c, '#8a5434', 2, 4, 14, 2); rect(c, '#3a1c10', 8, 6, 2, 10);
  }
};

const paintHatch = open => c => {
  if (open) {
    rect(c, '#ffb43c', 3, 3, 28, 20);
    for (const [x, y, col] of [[9, 17, '#c43c28'], [17, 14, '#8a5a20'], [25, 17, '#c43c28']]) { oval(c, '#e8c890', x, y + 3, 6, 5); oval(c, col, x, y - 1, 5, 3); }
    rect(c, '#fff0b0', 3, 3, 28, 3);
  } else {
    rect(c, '#6a3820', 3, 3, 28, 20);
    for (let x = 8; x < 30; x += 7) rect(c, '#4a2416', x, 3, 2, 20);
    rect(c, '#9c98a8', 3, 7, 28, 3); rect(c, '#9c98a8', 3, 17, 28, 3);
  }
};

const paintSailor = step => c => {
  rect(c, '#4a2a1c', 3 - step, 13, 2, 4); rect(c, '#4a2a1c', 7 + step, 13, 2, 4);
  rect(c, '#e8dcc0', 2, 6, 8, 8); rect(c, '#b0283a', 2, 9, 8, 2);
  oval(c, '#e0a878', 6, 4, 3, 3); rect(c, '#b0283a', 2, 0, 8, 3);
  rect(c, '#24100c', 4, 4, 1, 1); rect(c, '#24100c', 7, 4, 1, 1);
};

// The Admiral on his deck: big hat, gold, and eyes that follow his sailors.
function paintAdmiral(c) {
  poly(c, '#2c3c70', curve([[4, 46], [8, 26], [15, 20], [29, 20], [36, 26], [40, 46]], true));
  poly(c, '#e0b040', [[20, 22], [24, 22], [24, 46], [20, 46]]);
  rect(c, '#e0b040', 6, 24, 8, 3); rect(c, '#e0b040', 30, 24, 8, 3);
  oval(c, '#e8b088', 22, 15, 8, 8);
  blob(c, '#3a2418', [[14, 17], [19, 21], [22, 19], [25, 21], [30, 17], [29, 26], [22, 30], [15, 26]]);
  rect(c, '#fff4e0', 17, 13, 3, 3); rect(c, '#fff4e0', 24, 13, 3, 3);
  rect(c, '#24100c', 18, 13, 2, 3); rect(c, '#24100c', 25, 13, 2, 3);
  stroke(c, '#24100c', [[15, 11], [20, 12]], 2); stroke(c, '#24100c', [[24, 12], [29, 11]], 2);
  blob(c, '#1c1830', [[9, 9], [15, 2], [22, 0], [29, 2], [35, 9], [22, 7]]);
  rect(c, '#1c1830', 6, 8, 32, 3);
  blob(c, '#e04850', [[28, 4], [36, -1], [42, 3], [35, 5]]);
}

// Three kinds of boat, told apart by shape and colors, not just their sails:
//  heroes' rowboats: light wood, a teal band, white wake
//  Asian merchants: a round dhow with one big slanted sail, green band, cargo
//  the Admiral's navy: dark hull, red stripe, square sail with his red cross
const foam = (c, x0, x1, y) => { rect(c, '#e8f8ff', x0, y, x1 - x0, 1); rect(c, '#9ad0e0', x0 + 3, y + 1, x1 - x0 - 6, 1); };

const paintHeroBoat = c => {
  foam(c, 4, 34, 17);
  poly(c, '#b8743c', [[1, 6], [37, 6], [31, 16], [7, 16]]);
  onto(c, () => {
    poly(c, '#7a4424', [[20, 6], [37, 6], [31, 16], [18, 16]]);
    rect(c, '#2aa894', 2, 10, 34, 2); rect(c, '#7ae8d0', 2, 10, 34, 1);
    rect(c, '#5a3018', 3, 14, 32, 2);
  });
  rect(c, '#ffd27a', 1, 5, 36, 2); rect(c, '#fff0b8', 1, 5, 20, 1);
  poly(c, '#ffd27a', [[0, 2], [4, 5], [1, 7]]); poly(c, '#ffd27a', [[38, 2], [34, 5], [37, 7]]);
};

const paintDhow = c => {   // faces right; flipped when sailing left
  foam(c, 6, 40, 31);
  // the long slanted yard and its big triangle sail
  stroke(c, '#3a2418', [[19, 30], [21, 6]], 2);
  poly(c, '#f6e8c4', [[7, 13], [40, 1], [33, 23], [15, 23]]);
  onto(c, () => {
    poly(c, '#d8b884', [[7, 13], [16, 10], [20, 23], [15, 23]]);
    for (const x of [22, 30]) stroke(c, '#e88a3a', [[x, 6 - (x - 22) / 4], [x - 2, 23]], 2);
  });
  stroke(c, '#5a3418', [[5, 14], [41, 0]], 2);
  poly(c, '#3aae5c', [[40, 0], [44, -1], [41, 3]]); poly(c, '#3aae5c', [[41, 0], [44, 2], [41, 3]]);
  // cargo: sacks of pepper and bales of cloth
  oval(c, '#d8b060', 11, 21, 4, 3); oval(c, '#c8483a', 27, 21, 4, 3); oval(c, '#4a7ac8', 33, 22, 3, 2); oval(c, '#f0d890', 10, 20, 2, 1);
  // a round, high hull
  poly(c, '#a8642c', [[2, 22], [36, 22], [43, 17], [40, 25], [34, 30], [9, 30], [3, 26]]);
  onto(c, () => {
    poly(c, '#6a3a1c', [[2, 27], [43, 27], [43, 31], [2, 31]]);
    rect(c, '#2e8a4a', 2, 24, 42, 2); for (let x = 4; x < 42; x += 4) rect(c, '#f0e0a0', x, 24, 1, 1);
  });
  rect(c, '#ffd27a', 2, 21, 35, 1);
};

const paintEscort = c => {   // faces right; flipped when sailing left
  foam(c, 5, 36, 29);
  stroke(c, '#2a1418', [[19, 25], [19, 2]], 2);
  // a square sail with the Admiral's red cross
  poly(c, '#efe2c4', curve([[9, 5], [19, 3], [29, 5], [30, 12], [29, 19], [19, 21], [9, 19], [8, 12]], true, 4));
  onto(c, () => { rect(c, '#cdb48c', 8, 3, 5, 20); rect(c, '#b8162c', 17, 6, 4, 13); rect(c, '#b8162c', 12, 10, 14, 4); });
  rect(c, '#2a1418', 7, 3, 24, 2);
  poly(c, '#c8262c', [[20, 0], [30, 2], [20, 4]]);
  // a dark, sharp hull with a red stripe and guns
  poly(c, '#3c2028', [[1, 21], [32, 21], [39, 17], [34, 28], [6, 28]]);
  onto(c, () => {
    rect(c, '#b8162c', 1, 23, 38, 2); rect(c, '#e8323c', 1, 23, 38, 1);
    for (const x of [9, 17, 25]) { rect(c, '#e0a848', x - 1, 25, 5, 3); rect(c, '#0c0608', x, 26, 3, 2); }
  });
  stroke(c, '#2a1418', [[34, 19], [40, 15]], 2);
  rect(c, '#e0a848', 1, 20, 32, 1);
};

// A stone gun tower of the fort, for phase 2: sun-warmed stone, lit from the
// high sun on the right, with a dark wet foot where it stands in the sea.
const paintTower = side => c => {
  void side;
  poly(c, '#c4a684', [[6, 14], [46, 14], [50, 96], [2, 96]]);
  onto(c, () => {
    poly(c, '#8c6e54', [[6, 14], [22, 14], [20, 96], [2, 96]]);
    poly(c, '#f2dcb4', [[40, 14], [46, 14], [50, 96], [44, 96]]);
    for (let y = 24; y < 94; y += 11) stroke(c, '#9c7e62', [[4, y], [48, y]], 1);
    for (let y = 24; y < 90; y += 22) for (let x = 14; x < 46; x += 16) rect(c, '#9c7e62', x, y, 1, 11);
    rect(c, '#5a4636', 0, 88, 54, 10); rect(c, '#3a5a5a', 0, 92, 54, 6);
  });
  rect(c, '#d8bc96', 0, 8, 52, 8); rect(c, '#f6e4c0', 0, 8, 52, 1); rect(c, '#a88a6a', 0, 15, 52, 1);
  for (let x = 0; x < 52; x += 13) { rect(c, '#d8bc96', x, 0, 8, 9); rect(c, '#f6e4c0', x, 0, 8, 1); rect(c, '#a88a6a', x, 0, 2, 9); }
  oval(c, '#2a1c18', 26, 46, 8, 8); oval(c, '#3c2c26', 26, 45, 5, 5); oval(c, '#120a08', 26, 46, 3, 3);
  rect(c, '#2a1c18', 18, 74, 16, 14);
};

const paintBarrel = c => {
  rect(c, '#7a4a28', 1, 1, 7, 10); rect(c, '#9c6838', 2, 1, 2, 10);
  rect(c, '#3a2418', 1, 3, 7, 1); rect(c, '#3a2418', 1, 8, 7, 1);
};

// The fort's powder boat: a rowboat of the Admiral's navy full of powder kegs.
const paintSupply = c => {   // faces right; flipped when rowing left
  foam(c, 4, 32, 23);
  stroke(c, '#2a1418', [[30, 21], [30, 2]], 1);
  poly(c, '#efe2c4', [[31, 2], [36, 3], [36, 9], [31, 9]]); rect(c, '#b8162c', 33, 3, 1, 6); rect(c, '#b8162c', 31, 5, 5, 1);
  for (const [x, y] of [[6, 9], [13, 8], [20, 9], [9, 3], [17, 3]]) {
    rect(c, '#7a4a28', x, y, 7, 8); rect(c, '#a8703c', x + 1, y, 2, 8);
    rect(c, '#24100c', x, y + 2, 7, 1); rect(c, '#24100c', x, y + 5, 7, 1);
  }
  poly(c, '#3c2028', [[1, 15], [33, 15], [28, 22], [6, 22]]);
  onto(c, () => { rect(c, '#b8162c', 1, 17, 34, 2); rect(c, '#e8323c', 1, 17, 34, 1); });
  rect(c, '#e0a848', 1, 14, 32, 1);
  stroke(c, '#c89060', [[4, 20], [-2, 25]], 1); stroke(c, '#c89060', [[29, 20], [35, 25]], 1);
};

// ---------------------------------------------------------------- the fight

let ST;

const sideOf = x => (x < W / 2 ? 'L' : 'R');
// is this side of the ship able to shoot (and so shut)?
function armed(G, side) {
  if (ST.phase === 2) return ST.ammo[side] > 0;
  return side === 'L' ? ST.crew < 0.3 : ST.crew > 0.7;
}

// The crew is one band of sailors. Where they stand is where the guns are live.
function drawCrew(G) {
  const moving = ST.phase !== 2 && Math.abs(ST.crew - ST.crewTo) > 0.02;
  const sink = G.script.boss.y;
  ST.sailors.forEach((s, i) => {
    const x = 116 + i * 14 + ST.crew * 180 + Math.sin(i * 7) * 3;
    s.setPosition(x, DECK - 6 - (moving ? Math.abs(Math.sin(G.clock / 90 + i)) * 4 : 0));
    s.setTexture(moving && Math.floor(G.clock / 110 + i) % 2 ? 'anim_adm_sailor1' : 'anim_adm_sailor0');
    s.setFlipX(ST.crewTo < ST.crew);
  });
  for (const side of ['L', 'R']) {
    const on = armed(G, side);
    ST.guns[side].forEach(g => g.setTexture(on ? 'anim_adm_port1' : 'anim_adm_port0'));
    ST.hatches[side].setTexture(on ? 'anim_adm_hatch0' : 'anim_adm_hatch1');
    ST.glow[side].setVisible(!on).setAlpha(0.25 + Math.abs(Math.sin(G.clock / 160)) * 0.3);
  }
  ST.admiral.setFlipX(ST.crewTo < 0.5);
  ST.sinkY = sink;
}

function moveCrew(G, dt) {
  const d = ST.crewTo - ST.crew, step = CREW_SPEED * (1 - ST.weight * 0.2) * dt;
  ST.crew = Math.abs(d) <= step ? ST.crewTo : ST.crew + Math.sign(d) * step;
  drawCrew(G);
}

const clampSea = (x, y) => [Phaser.Math.Clamp(x, 16, W - 16), Phaser.Math.Clamp(y, 154, 244)];

function volley(G, side, at, spread = 34) {
  const guns = PORTS[side];
  guns.forEach((gx, i) => G.shell(gx, 110 + G.script.boss.y, ...clampSea(at.x + (i - 1) * spread, at.y + (i === 1 ? 0 : -8)), 900));
  floatText(G, side === 'L' ? 152 : 328, 138, 'FIRE!', '#ff8a7a');
}

function merchant(G, x, y) {
  return G.add.image(x, y, G.A.bake('adm_merchant', 44, 40, paintDhow, { outline: true })).setDepth(y);
}

// ---------- phase 2: the towers ----------

// A barrel hops between the gate's stack and the tower that burns it.
function hop(G, from, to, ms) {
  const b = G.add.image(from.x, from.y, 'anim_adm_barrel').setScale(1.6).setDepth(200);
  G.tweens.add({ targets: b, x: to.x, duration: ms, onComplete: () => b.destroy() });
  G.tweens.add({ targets: b, y: Math.min(from.y, to.y) - 26, duration: ms / 2, yoyo: true, ease: 'Sine.easeOut' });
}

const muzzle = side => ({ x: TOWER[side].x, y: 93 });

// Powder arrives: the stack fills again and the gate slams shut.
function refill(G, side, boat) {
  setAmmo(side, AMMO);
  ST.barrels[side].forEach(b => hop(G, boat, b, 300));
  floatText(G, HATCH[side].x, 84, 'powder!', '#ff8a7a');
}

function setAmmo(side, n) {
  ST.ammo[side] = n;
  ST.barrels[side].forEach((b, i) => b.setVisible(ST.phase === 2 && i < n));
}

function towerFire(G, side, at) {
  if (ST.ammo[side] <= 0) return;
  hop(G, ST.barrels[side][ST.ammo[side] - 1], muzzle(side), 260);
  setAmmo(side, ST.ammo[side] - 1);
  const t = TOWER[side];
  G.shell(t.x, t.y + 46, ...clampSea(at.x, at.y), 900);
  if (ST.ammo[side] === 0) {   // out of powder: the gate swings open
    burst(G, HATCH[side].x, HATCH[side].y, 0xffd75e, 16, 34);
    floatText(G, HATCH[side].x, 100, 'empty!', '#ffd75e');
    sfx.play('ok');
  }
}

function supplyBoat(G, side, speed) {
  const img = G.add.image(side === 'L' ? -16 : W + 16, 240, 'anim_adm_supply').setFlipX(side === 'R').setDepth(240);
  return { img, side, hp: 2, speed, path: [{ x: side === 'L' ? 34 : 446, y: 206 }, { x: side === 'L' ? 33 : 447, y: 162 }] };
}

// true when it reaches the tower
function rowSupply(b, dt) {
  const to = b.path[0];
  const dx = to.x - b.img.x, dy = to.y - b.img.y, d = Math.hypot(dx, dy), step = b.speed * dt / 1000;
  if (d > step) { b.img.x += dx / d * step; b.img.y += dy / d * step; }
  else { b.img.setPosition(to.x, to.y); b.path.shift(); }
  b.img.setDepth(b.img.y);
  return b.path.length === 0;
}

// ---------- phase 3: the hoard ----------

function addMerchant(G, x, y, dir, free) {
  return { img: merchant(G, x, y).setFlipX(dir < 0), dir, speed: free ? 40 : 26, free };
}

function sailMerchant(m, dt) {
  m.img.x += m.dir * m.speed * dt / 1000;
  if (m.free) {   // back and forth for good
    if (m.img.x > W - 44) m.dir = -1;
    if (m.img.x < 44) m.dir = 1;
    m.img.setFlipX(m.dir < 0);
  }
}

function startHaul(G, m) {
  ST.haul = { m, t: 0, x: m.img.x, y: m.img.y };
  sfx.play('alert');
}

// the point on the rope you shoot, halfway along
function knot() {
  return { x: (ST.haul.m.img.x + ROPE_FROM.x) / 2, y: (ST.haul.m.img.y - 10 + ROPE_FROM.y) / 2 };
}

function dragHaul(G, dt) {
  const h = ST.haul;
  h.t += dt;
  const k = Math.min(1, h.t / HAUL_MS), e = k * k;
  h.m.img.setPosition(h.x + (ROPE_FROM.x - h.x) * e, h.y + (150 - h.y) * e);
  h.m.img.setDepth(h.m.img.y);   // as it is pulled away it goes behind what is nearer
  const mid = knot();
  ST.rope.clear().lineStyle(3, 0x2a1420, 1).lineBetween(ROPE_FROM.x, ROPE_FROM.y, h.m.img.x, h.m.img.y - 6)
    .lineStyle(1, 0xf4d890, 1).lineBetween(ROPE_FROM.x, ROPE_FROM.y, h.m.img.x, h.m.img.y - 6)
    .fillStyle(0xffd75e, 0.9).fillCircle(mid.x, mid.y, 4 + Math.abs(Math.sin(G.clock / 90)) * 3);
  return k >= 1;
}

function endHaul() {
  ST.haul = null;
  ST.rope.clear();
}

// greed: he heals, and sits lower and slower for it
function load(G, n) {
  ST.weight = n;
  G.tweens.add({ targets: G.script.boss, y: n * 4, duration: 500, ease: 'Bounce.easeOut' });
  ST.crates.forEach((c, i) => c.setVisible(i < n * 2));
}

function clearPhase(G) {
  ST.supply.forEach(b => b.img.destroy()); ST.supply = [];
  ST.escorts.forEach(e => e.destroy()); ST.escorts = [];
  ST.merchants.forEach(m => m.img.destroy()); ST.merchants = [];
  endHaul();
  ST.props.forEach(o => o.destroy()); ST.props = [];
}

function startPhase(G, n) {
  ST.phase = n;
  ST.crew = ST.crewTo = 0.5;
  ST.dwell = 0;
  ST.gunIn = 1400;
  ST.escortIn = 3000;
  ST.sailors.forEach(x => x.setVisible(n !== 2));
  const fort = n === 2;
  ST.fort.forEach(o => o.setVisible(fort));
  ST.ammo = { L: AMMO, R: AMMO };
  setAmmo('L', AMMO); setAmmo('R', AMMO);
  ST.towerIn = 1500;
  ST.supplyIn = 2500;
  ST.haulIn = 2500;
  ST.sailIn = 500;
  load(G, 0);
}

export const admiral = {
  name: 'The Iron Admiral',
  phases: 3,
  home: { x: 240, y: 224 },
  area: { top: 154, bottom: 244 },
  bossAt: { x: 240, y: 80 },
  boss: null,
  winTitle: 'THE ADMIRAL LIMPS AWAY',
  recap: 'He could not guard both sides, his fort ran dry, and greed made him slow. The Portuguese had strong ships and forts, but too few people, and heavy losses from overloading. Asian trade carried on around them.',
  lost: 'The Admiral holds the harbor. Watch what he does, then try again.',
  wonLine: time => `The harbor is free: ${time}`,

  paint(G) {
    const A = G.A;
    A.image(A.bake('adm_harbor', W, H, paintHarbor));
    const shipKey = A.bake('adm_ship', W, H, paintShip, { outline: true });
    for (const open of [0, 1]) {
      A.bake('adm_port' + open, 18, 20, paintPort(!!open), { outline: true });
      A.bake('adm_hatch' + open, 34, 26, paintHatch(!!open), { outline: true });
      A.bake('adm_sailor' + open, 12, 18, paintSailor(open), { outline: true });
    }
    A.bake('adm_escort', 40, 38, paintEscort, { outline: true });
    A.bake('adm_supply', 38, 28, paintSupply, { outline: true });
    A.bake('adm_heroboat', 38, 20, paintHeroBoat, { outline: true });
    A.bake('adm_towerL', 54, 98, paintTower('L'), { outline: true });
    A.bake('adm_towerR', 54, 98, paintTower('R'), { outline: true });
    A.bake('adm_barrel', 10, 13, paintBarrel, { outline: true });
    A.bake('adm_merchant', 44, 40, paintDhow, { outline: true });
    A.live((c, f) => paintSea(c, f, ST?.gone));
    // the ship and everything on it move as one, so the rift can take it
    const ship = G.add.image(0, 0, shipKey).setOrigin(0);
    const guns = {}, hatches = {}, glow = {};
    for (const side of ['L', 'R']) {
      guns[side] = PORTS[side].map(x => G.add.image(x, 108, 'anim_adm_port0'));
      glow[side] = G.add.ellipse(HATCH[side].x, HATCH[side].y, 48, 36, 0xffd75e, 0.3);
      hatches[side] = G.add.image(HATCH[side].x, HATCH[side].y, 'anim_adm_hatch1');
    }
    const boss = G.add.image(240, DECK - 26, A.bake('adm_admiral', 44, 48, paintAdmiral, { outline: true }));
    const sailors = [0, 1, 2, 3, 4].map(() => G.add.image(0, DECK - 6, 'anim_adm_sailor0'));
    const crates = [200, 212, 268, 280, 206, 274].map((x, i) => G.add.image(x, DECK - 12 - (i > 3 ? 11 : 0), 'anim_adm_barrel').setScale(1.3).setVisible(false));
    const parts = [ship, ...guns.L, ...guns.R, glow.L, glow.R, hatches.L, hatches.R, ...sailors, ...crates, boss];
    this.boss = G.add.container(0, 0, parts).setDepth(10);
    const fort = [], barrels = {};
    for (const side of ['L', 'R']) {
      const t = TOWER[side];
      fort.push(G.add.image(t.x, t.y + 34, 'anim_adm_tower' + side).setDepth(12));
      barrels[side] = [0, 1, 2].map(i => G.add.image(HATCH[side].x - 16 + i * 16, HATCH[side].y - 22, 'anim_adm_barrel').setScale(1.6).setDepth(13));
      fort.push(...barrels[side]);
    }
    const rope = G.add.graphics().setDepth(160);
    this.view = { guns, hatches, glow, admiral: boss, sailors, crates, fort, barrels, rope };
  },

  start(G) {
    ST = { ...this.view, phase: 1, weight: 0, clang: 0, supply: [], escorts: [], merchants: [], props: [], haul: null };
    // the heroes row light boats of their own, easy to pick out on the dark water
    const hull = G.hero.list[G.hero.list.length - 1];
    hull.setTexture('anim_adm_heroboat').setScale(1);
    startPhase(G, G.phase);
    drawCrew(G);
  },

  nextPhase(G) {
    clearPhase(G);
    startPhase(G, G.phase);
  },

  // Each phase shows its trick with no words, then hands over.
  demo(G, done) {
    const n = G.phase;
    let t = 0, a, b, boat;
    const at = (ms, fn) => { if (t >= ms && t - 30 < ms) fn(); };
    if (n === 1) { a = merchant(G, -20, 196); b = merchant(G, 500, 172); }
    if (n === 2) a = merchant(G, 80, 200);
    if (n === 3) a = addMerchant(G, 70, 214, 1);
    const length = { 1: 5200, 2: 6200, 3: 5000 }[n];
    const ticking = G.time.addEvent({ delay: 30, loop: true, callback: () => {
      t += 30;
      if (n === 1) {   // one boat draws every sailor over, another slips past
        if (t < 2600) a.x = -20 + t * 0.045;
        at(300, () => { ST.crewTo = 0; });
        at(1800, () => volley(G, 'L', { x: 96, y: 200 }, 26));
        if (t > 1900) b.x = 500 - (t - 1900) * 0.19;
      } else if (n === 2) {   // the tower wastes its powder, runs dry, is refilled
        [600, 1500, 2400].forEach(ms => at(ms, () => towerFire(G, 'L', { x: 90, y: 204 })));
        at(3200, () => { boat = supplyBoat(G, 'L', 70); });
        if (boat && rowSupply(boat, 30)) { refill(G, 'L', boat.img); boat.img.destroy(); boat = null; sfx.play('bad'); }
      } else {   // he drags a merchant in and sinks lower for it
        if (t < 800) sailMerchant(a, 30);
        at(800, () => startHaul(G, a));
        if (ST.haul && dragHaul(G, 30)) { endHaul(); a.img.destroy(); load(G, 2); sfx.play('boom'); floatText(G, 240, 120, 'heavy...', '#ffd75e'); }
      }
      moveCrew(G, 30);
      G.fire(30);
      if (t >= length) {
        ticking.remove();
        if (boat) boat.img.destroy();
        if (n === 1) { a.destroy(); b.destroy(); }
        if (n === 2) a.destroy();
        startPhase(G, n);
        done();
      }
    } });
  },

  targets(G) {
    const sink = this.boss.y;
    const list = ['L', 'R'].map(side => ({ x: HATCH[side].x, y: HATCH[side].y + sink, side, open: !armed(G, side) }));
    ST.escorts.forEach(e => list.push({ x: e.x, y: e.y - 8, escort: e, open: true }));
    ST.supply.forEach(b => list.push({ x: b.img.x, y: b.img.y - 4, supply: b, open: true }));
    if (ST.haul) list.push({ ...knot(), rope: true, open: true });
    return list;
  },

  hit(G, t) {
    if (t.escort) {
      if (!ST.escorts.includes(t.escort)) return;
      burst(G, t.x, t.y, 0xffd75e, 12, 26);
      sfx.play('boom');
      t.escort.destroy();
      ST.escorts = ST.escorts.filter(e => e !== t.escort);
      return;
    }
    if (t.supply) {
      if (!ST.supply.includes(t.supply)) return;
      burst(G, t.x, t.y, 0xffd75e, 10, 22);
      sfx.play('crack');
      if (--t.supply.hp > 0) return;
      sfx.play('boom');
      t.supply.img.destroy();
      ST.supply = ST.supply.filter(b => b !== t.supply);
      return;
    }
    if (t.rope) {
      if (!ST.haul) return;
      const m = ST.haul.m;
      burst(G, t.x, t.y, 0xffd75e, 14, 30);
      sfx.play('ok');
      endHaul();
      // the merchant is free and sails for you from now on
      m.free = true;
      m.speed = 40;
      m.dir = m.img.x < W / 2 ? 1 : -1;
      m.img.y = 196 + (ST.merchants.filter(x => x.free).length % 3) * 20;
      m.img.setDepth(m.img.y);
      floatText(G, Phaser.Math.Clamp(m.img.x, 80, W - 80), m.img.y - 20, 'With you!', '#8ade6a');
      return;
    }
    if (armed(G, t.side)) {   // shutters down: the shot bounces
      burst(G, t.x, t.y + 8, 0x9c98a8, 5, 14);
      sfx.play('crack');
      if (G.clock - ST.clang > 900) { ST.clang = G.clock; floatText(G, t.x, t.y + 16, 'CLANG', '#c9c4d8', { quick: true }); }
      return;
    }
    const n = HIT[ST.phase];
    burst(G, t.x, t.y, 0xffd75e, 12, 30);
    sfx.play('boom');
    floatText(G, t.x, t.y + 14, '-' + n, '#ffd75e');
    this.boss.x = 2; G.time.delayedCall(60, () => { if (this.boss.active) this.boss.x = 0; });
    G.damage(n);
  },

  update(G, dt) {
    const hero = G.hero, side = sideOf(hero.x);

    if (ST.phase === 2) {
      ST.towerIn -= dt;
      if (ST.towerIn <= 0 && ST.ammo[side] > 0) { ST.towerIn = 1600; towerFire(G, side, hero); }
      ST.supplyIn -= dt;
      const hungry = ['L', 'R'].filter(k => ST.ammo[k] < AMMO && !ST.supply.some(b => b.side === k))
        .sort((a, b) => ST.ammo[a] - ST.ammo[b])[0];
      if (ST.supplyIn <= 0 && hungry) { ST.supplyIn = 4500; ST.supply.push(supplyBoat(G, hungry, 30)); }
      ST.supply = ST.supply.filter(b => {
        if (!rowSupply(b, dt)) return true;
        refill(G, b.side, b.img);
        sfx.play('bad');
        b.img.destroy();
        return false;
      });
      moveCrew(G, dt);
      return;
    }

    // the sailors go where the most trouble is, and take a moment to notice.
    // Every hero counts, so a team can pull them one way and strike the other.
    let left = 0, right = 0;
    G.heroes().forEach(h => { if (sideOf(h.x) === 'L') left += 1.2; else right += 1.2; });
    ST.merchants.filter(m => m.free).forEach(m => { if (m.img.x < W / 2) left += 1; else right += 1; });
    const want = left > right ? 0 : 1;
    if (ST.crewTo !== want) {
      ST.dwell += dt;
      if (ST.dwell > NOTICE + ST.weight * 250) { ST.crewTo = want; ST.dwell = 0; sfx.play('alert'); }
    } else ST.dwell = 0;
    moveCrew(G, dt);

    ST.gunIn -= dt;
    if (ST.gunIn <= 0 && armed(G, side)) {
      ST.gunIn = ST.phase === 3 ? 3400 : G.hp > 50 ? 2400 : 2000;
      volley(G, side, hero);
    }

    if (ST.phase === 3) {
      ST.sailIn -= dt;
      if (ST.sailIn <= 0 && ST.merchants.filter(m => !m.free).length < 2) {
        ST.sailIn = 4000;
        const dir = Math.random() < 0.5 ? 1 : -1;
        ST.merchants.push(addMerchant(G, dir > 0 ? -18 : W + 18, 214 + Math.random() * 22, dir));
      }
      ST.merchants = ST.merchants.filter(m => {
        if (ST.haul?.m === m) return true;
        sailMerchant(m, dt);
        if (m.free || (m.img.x > -30 && m.img.x < W + 30)) return true;
        m.img.destroy();
        return false;
      });
      ST.haulIn -= dt;
      if (!ST.haul && ST.haulIn <= 0) {
        const prey = ST.merchants.find(m => !m.free && m.img.x > 90 && m.img.x < W - 90);
        if (prey && ST.merchants.filter(m => m.free).length < 3) startHaul(G, prey);
      }
      if (ST.haul && dragHaul(G, dt)) {
        const m = ST.haul.m;
        endHaul();
        m.img.destroy();
        ST.merchants = ST.merchants.filter(x => x !== m);
        ST.haulIn = 5000;
        sfx.play('bad');
        // each player's computer runs its own haul, so a team shares the healing
        const heal = 10 / G.teamSize();
        G.heal(heal);
        load(G, Math.min(3, ST.weight + 1));
        floatText(G, 240, 120, 'Boss healed +' + Math.round(heal), '#ff8a7a');
      }
      if (!ST.haul && ST.haulIn <= 0) ST.haulIn = 800;
    }

    // small boats join once he is hurt
    ST.escortIn -= dt;
    const max = ST.phase === 1 && G.hp <= 65 ? 1 : 0;
    if (ST.escortIn <= 0 && ST.escorts.length < max) {
      ST.escortIn = 8000;
      const fromLeft = hero.x > W / 2;
      ST.escorts.push(G.add.image(fromLeft ? -20 : W + 20, 236, 'anim_adm_escort').setFlipX(!fromLeft));
    }
    ST.escorts.forEach(e => {
      const dx = hero.x - e.x, dy = hero.y - e.y, d = Math.hypot(dx, dy) || 1;
      e.x += dx / d * 32 * dt / 1000; e.y += dy / d * 32 * dt / 1000;
      e.setFlipX(dx < 0).setDepth(e.y);
      if (d < 14 && G.safeFor <= 0 && G.dashFor <= 0) { G.hurt(); e.x -= dx / d * 46; e.y -= dy / d * 46; }
    });
  },

  // He is not destroyed. He limps off, and the trade goes on around him.
  finale(G, done) {
    clearPhaseButMerchants(G);
    ST.gone = true;   // his wake goes with him
    sfx.play('boom');
    G.cameras.main.shake(600, 0.008);
    // turn the ship about its own middle so it can list
    const boss = this.boss;
    const wreck = G.add.container(240, 120).setDepth(10);
    boss.setPosition(-240, boss.y - 120);
    wreck.add(boss);
    G.tweens.add({ targets: wreck, angle: 11, y: 138, duration: 900, ease: 'Sine.easeInOut' });
    // three weak lurches, each losing way, then it drifts out of sight
    [[300, 330], [1500, 440], [2700, 580], [3900, 760]].forEach(([at, x]) => {
      G.time.delayedCall(at, () => {
        G.tweens.add({ targets: wreck, x, duration: 900, ease: 'Cubic.easeOut' });
        G.tweens.add({ targets: wreck, angle: 16, duration: 250, yoyo: true });
        sfx.play('crack');
      });
    });
    for (let i = 0; i < 26; i++) G.time.delayedCall(i * 190, () => {
      const puff = G.add.circle(wreck.x - 60 + Math.random() * 120, wreck.y - 30, 5, 0x3a3440, 0.8).setDepth(14);
      G.tweens.add({ targets: puff, y: puff.y - 50, scale: 3, alpha: 0, duration: 1300, onComplete: () => puff.destroy() });
    });
    ST.merchants.forEach(m => G.tweens.add({ targets: m.img, x: m.dir > 0 ? W + 40 : -40, duration: 3400 }));
    [['L', 190], ['R', 232]].forEach(([side, y]) => {
      const m = merchant(G, side === 'L' ? -20 : W + 20, y).setFlipX(side === 'R');
      G.tweens.add({ targets: m, x: side === 'L' ? W + 30 : -30, duration: 4200 });
    });
    G.time.delayedCall(5200, done);
  }
};

function clearPhaseButMerchants(G) {
  const keep = ST.merchants.filter(m => m.free && m !== ST.haul?.m);
  ST.merchants = ST.merchants.filter(m => !keep.includes(m));
  clearPhase(G);
  ST.merchants = keep;
}

// Chapter 14, the rise of Russia: Moscow at dawn under Ivan III, the frontier
// below the Urals, Catherine's hall with the serfs outside its windows, and the
// palace garden where the rift closes. Original art, painted in code.

import { rect, poly, oval, blob, curve, stroke, onto, rnd, wash } from '../core/anime.js';
import { W, H, ease, zoomTo, riftTear } from './kit.js';
import { sky, sheet, tone, hash, frontWall, brickTone, rubble, water, clothFlag, flagPole, person, glow } from './scenery.js';
import { thread, mist, fire, cloud } from './smoke.js';
import { strands, melt } from './closeup.js';
import { sitter, weave, fur, onion, GOLD, horse, riftNight } from './eastkit.js';

// ---------------------------------------------------------------- the people up close

const IVAN = {
  body: g => {
    poly(g, '#6c2438', curve([[0, 224], [10, 164], [36, 132], [76, 116], [118, 116], [152, 130], [174, 164], [184, 224]], true));
    onto(g, () => {
      poly(g, '#481830', [[0, 110], [60, 110], [52, 164], [62, 224], [0, 224]]);
      for (let y = 128; y < 224; y += 17) for (let x = 6 + (y % 34 ? 9 : 0); x < 180; x += 19) { const c = x < 60 ? '#8c6430' : '#e0a848'; oval(g, c, x, y, 3, 4); rect(g, c, x - 5, y, 11, 1); rect(g, '#fff0b0', x + 1, y - 2, 1, 1); }
      weave(g, '#6c2438', '#c86868', '#2c1028', 4, 300, 118);
      stroke(g, '#f0a070', curve([[130, 120], [160, 140], [176, 218]]), 3, 2);
    });
    fur(g, [[50, 128], [80, 120], [112, 132], [140, 122], [152, 138], [122, 160], [112, 224], [94, 224], [88, 160], [52, 142]], ['#4c2c24', '#8c5c3c', '#d8a070'], 11, 260);
  },
  face: { t: { skin: '#e8ac84', shade: '#ac6c58', light: '#ffd0a0', dark: '#743c3c', tip: '#ffe0c0' }, iris: '#4c5c6c', brow: '#3c241c', browW: 5, stern: true, jaw: 'full', look: [2, 0] },
  beard: { col: '#54342c', hi: '#94644c', lo: '#2c1820', long: 26 },
  hair: g => { poly(g, '#4c2c24', curve([[56, 50], [74, 46], [72, 64], [66, 66], [64, 86], [68, 104], [54, 98], [52, 72]], true)); onto(g, () => strands(g, ['#8c5c40', '#2c1820'], [[[60, 52], [56, 76], [64, 100]], [[68, 50], [62, 70], [62, 88]]], 2, 1)); },
  hat: g => {
    poly(g, '#d89830', curve([[58, 46], [60, 28], [74, 14], [94, 8], [112, 14], [124, 28], [127, 46], [94, 40]], true));
    onto(g, () => {
      poly(g, '#8c5428', curve([[50, 6], [82, 8], [70, 28], [72, 48], [50, 48]], true));
      for (const x of [76, 94, 112]) { stroke(g, '#f8d868', curve([[x, 44], [x - 2, 28], [94, 9]]), 2, 1); oval(g, x === 94 ? '#c82c48' : '#38a878', x, 31, 3.4, 4); rect(g, '#ffffff', x + 1, 29, 1, 1); }
      for (let x = 62; x < 126; x += 5) rect(g, '#fff0b0', x, 39 + (x % 10 ? 1 : -1), 2, 2);
      stroke(g, '#fff0b0', curve([[108, 16], [120, 27], [124, 42]]), 2, 1);
    });
    rect(g, '#f8d868', 93, 0, 3, 10); rect(g, '#f8d868', 89, 2, 11, 3);
    fur(g, [[52, 42], [72, 38], [96, 40], [120, 39], [131, 46], [128, 56], [104, 52], [80, 53], [56, 58]], ['#3c2018', '#74482c', '#c89060'], 5, 180);
  }
};

const ATAMAN = {
  body: g => {
    poly(g, '#384c6c', curve([[2, 224], [12, 164], [40, 132], [76, 118], [116, 118], [150, 132], [172, 166], [180, 224]], true));
    onto(g, () => {
      poly(g, '#242c4c', [[0, 110], [58, 110], [50, 166], [60, 224], [0, 224]]);
      weave(g, '#384c6c', '#8c9cb0', '#141c34', 8, 380, 118);
      stroke(g, '#f8a868', curve([[132, 122], [158, 142], [176, 214]]), 3, 2);
      poly(g, '#d8c8b0', [[80, 118], [112, 120], [102, 150], [90, 150]]); stroke(g, '#a83038', [[96, 122], [96, 150]], 3);
      for (let y = 148; y < 196; y += 13) { stroke(g, '#c83c3c', [[76, y], [120, y + 2]], 3); oval(g, '#e8b848', 77, y, 3, 3); oval(g, '#e8b848', 119, y + 2, 3, 3); }
    });
    poly(g, '#8c2c34', [[20, 196], [160, 190], [166, 212], [16, 218]]); onto(g, () => { for (let x = 20; x < 166; x += 9) stroke(g, x % 2 ? '#c85050' : '#5c1c2c', [[x, 188], [x + 5, 220]], 2); });
    stroke(g, '#5c3424', [[34, 134], [128, 214]], 8, 8); stroke(g, '#a87048', [[36, 133], [130, 213]], 1); oval(g, '#e8b848', 82, 173, 6, 6); oval(g, '#8c5c28', 82, 173, 3, 3);
  },
  face: { t: { skin: '#d89470', shade: '#9c5c50', light: '#ffc088', dark: '#6c3034', tip: '#ffd8b0' }, iris: '#5c4428', brow: '#4c2c20', browW: 5, jaw: 'strong', nose: 1, old: 1, look: [2, 0], earring: '#f0c050', lip: '#9c4c44' },
  hat: g => {
    poly(g, '#a82c34', curve([[72, 22], [60, 14], [48, 20], [44, 36], [47, 58], [54, 44], [66, 34]], true));
    onto(g, () => stroke(g, '#e86850', curve([[66, 19], [52, 20], [47, 38]]), 2, 1));
    oval(g, '#e8b848', 47, 60, 3.4, 5);
    fur(g, [[58, 52], [58, 26], [70, 12], [94, 8], [118, 14], [128, 28], [128, 52], [106, 48], [80, 49]], ['#181014', '#342428', '#8c6458'], 21, 300);
  },
  extra: (c, layer) => {
    stroke(c, '#9c5c50', [[84, 90], [90, 98]], 1);
    for (let i = 0; i < 90; i++) { const x = 82 + hash(i, 1) * 36, y = 100 + hash(i, 2) * 10; rect(c, '#a86c5c', x, y, 1, 1); }
    layer(g => {
      poly(g, '#5c3424', curve([[107, 91], [96, 92], [88, 100], [84, 114], [78, 124], [90, 116], [96, 102], [107, 99], [116, 101], [126, 114], [134, 120], [128, 106], [120, 93]], true));
      onto(g, () => strands(g, ['#b87850', '#3c2018'], [[[106, 93], [94, 96], [86, 112]], [[108, 95], [96, 100], [88, 114]], [[110, 93], [120, 96], [128, 112]]], 1, 1));
    });
  }
};

const CATHERINE = {
  back: g => { blob(g, '#c8b8c0', [[50, 40], [72, 18], [104, 14], [126, 32], [112, 60], [60, 110], [44, 120], [42, 70]]); onto(g, () => strands(g, ['#f4ece8', '#94849c'], [[[58, 40], [48, 70], [52, 112]], [[68, 36], [56, 68], [60, 104]]], 4, 2)); },
  body: g => {
    poly(g, '#d8b060', curve([[0, 224], [16, 170], [44, 138], [74, 122], [116, 122], [146, 140], [172, 172], [182, 224]], true));
    onto(g, () => {
      poly(g, '#946c40', [[0, 110], [58, 110], [50, 170], [58, 224], [0, 224]]);
      weave(g, '#d8b060', '#fff0c0', '#7c5030', 13, 420, 124);
      stroke(g, '#fff0c0', curve([[130, 128], [160, 152], [176, 216]]), 3, 2);
      blob(g, '#e8ac88', [[68, 110], [122, 110], [122, 140], [98, 158], [76, 142]]); poly(g, '#b87460', [[66, 112], [84, 116], [82, 142], [70, 136]]);
      stroke(g, '#f8f0e8', curve([[70, 138], [98, 160], [126, 136]]), 4); for (let x = 74; x < 124; x += 6) oval(g, '#f8f0e8', x, 143 + Math.sin((x - 70) / 56 * Math.PI) * 16, 3, 3);
      stroke(g, '#3c68b8', [[52, 140], [150, 224]], 17, 17); stroke(g, '#80a8e8', [[59, 137], [157, 221]], 3, 3); stroke(g, '#243c7c', [[45, 144], [143, 228]], 3, 3);
    });
    oval(g, '#e8e8f8', 134, 174, 9, 9); for (let i = 0; i < 8; i++) { const a = i * 0.785; stroke(g, '#fffff0', [[134, 174], [134 + Math.cos(a) * 12, 174 + Math.sin(a) * 12]], 2, 1); } oval(g, '#c83048', 134, 174, 3, 3);
    fur(g, [[14, 164], [42, 134], [66, 122], [70, 140], [50, 168], [40, 224], [10, 224]], ['#b0a4b0', '#e8e0e4', '#ffffff'], 31, 220);
    for (let i = 0; i < 12; i++) { const x = 20 + hash(i, 3) * 34, y = 148 + i * 6; stroke(g, '#1c1420', [[x, y], [x - 1, y + 5]], 3, 1); }
  },
  face: { t: { skin: '#f4c0a0', shade: '#c07c6c', light: '#ffdcc0', dark: '#8c4448', tip: '#fff0e0' }, iris: '#4c6ca0', brow: '#8c6458', browW: 3, jaw: 'soft', nose: 0, lip: '#c04454', blush: 0.3, lash: true, earring: '#f4f0ff', look: [2, 0] },
  hair: g => {
    poly(g, '#e0d4d8', curve([[58, 80], [52, 46], [62, 24], [84, 12], [108, 16], [123, 32], [124, 52], [116, 44], [102, 42], [88, 46], [76, 54], [72, 72], [66, 92]], true));
    onto(g, () => { poly(g, '#a898ac', curve([[40, 20], [64, 24], [62, 60], [72, 100], [40, 100]], true)); strands(g, ['#fff8f4', '#a898ac'], [[[64, 74], [58, 44], [82, 20]], [[68, 62], [70, 34], [100, 20]], [[82, 44], [96, 28], [118, 36]], [[60, 60], [56, 40], [70, 22]]], 3, 1); });
    for (const [x, y] of [[62, 96], [60, 108]]) { oval(g, '#e0d4d8', x, y, 8, 7); stroke(g, '#94849c', curve([[x - 6, y], [x, y - 4], [x + 5, y], [x, y + 3]]), 1); }
  },
  hat: g => {
    for (let i = -3; i <= 3; i++) { const x = 92 + i * 7, top = -2 + Math.abs(i) * 3.4 + 6; poly(g, '#f0c450', [[x - 4, 20], [x, top], [x + 4, 20]]); oval(g, i % 2 ? '#c82c58' : '#f4f8ff', x, top + 2, 2.4, 2.4); }
    stroke(g, '#c89030', curve([[68, 22], [92, 14], [116, 22]]), 6); for (let x = 72; x < 116; x += 8) rect(g, '#fff4c0', x, 18 - Math.sin((x - 68) / 48 * Math.PI) * 4, 3, 3);
  }
};

// ---------------------------------------------------------------- shot 1: Moscow

const BRICK = '#b0503c';

// A stretch of the Kremlin wall with forked merlons, lit from the right.
function wall(c, x, foot, w, h) {
  frontWall(c, { x, foot, w, h, paint: (u, v) => {
    const up = -v, m = ((u % 9) + 9) % 9;
    if (up > h - 6) return m > 6 ? null : up > h - 2 && m > 2 && m < 4 ? null : m > 4.5 ? tone(BRICK, '#3c1430', 0.3) : tone(BRICK, '#ffc890', 0.25);
    if (up > h - 9) return tone('#f0dcc8', '#8c5c68', up > h - 8 ? 0 : 0.4);
    if (up < 4) return tone(BRICK, '#2c1430', 0.55);
    return brickTone(u, v, 1.5, BRICK, { bw: 7, bh: 4, dark: '#4c1c30' });
  } });
}

function tower(c, x, foot, w, h, roof) {
  for (const [dx, W2, col] of [[0, w * 0.6, BRICK], [w * 0.6, w * 0.4, tone(BRICK, '#ffc890', 0.28)]])
    frontWall(c, { x: x + dx, foot, w: W2, h, paint: (u, v) => {
      const up = -v;
      if (up > h - 5) return '#f0dcc8';
      if (up > h - 8) return tone(col, '#2c1030', 0.5);
      if (up > h - 26 && up < h - 14 && u % 8 > 3 && u % 8 < 6) return '#2c1428';
      return brickTone(u + x, v, 1.5, col, { bw: 7, bh: 4, dark: '#4c1c30' });
    } });
  const top = foot - h, mx = x + w * 0.55;
  poly(c, '#3c5c58', [[x - 3, top], [mx, top - roof], [x + w * 0.6, top]]); poly(c, '#78a488', [[x + w * 0.6, top], [mx, top - roof], [x + w + 3, top]]);
  for (let i = 1; i < 6; i++) { const k = i / 6; stroke(c, '#28403c', [[x - 3 + (mx - x + 3) * k, top - roof * k], [x + w + 3 - (x + w + 3 - mx) * k, top - roof * k]], 1); }
  rect(c, '#f8d868', mx, top - roof - 7, 1, 8); oval(c, '#f8d868', mx, top - roof - 7, 2, 2);
}

// A white stone church with rounded gables and gilded domes.
function church(c, x, foot, w, h) {
  const bays = 3, bw = w / bays;
  const domes = [[x + w * 0.16, w * 0.085, 12], [x + w * 0.84, w * 0.085, 12], [x + w * 0.34, w * 0.07, 7], [x + w * 0.66, w * 0.07, 7], [x + w * 0.5, w * 0.13, 22]];
  for (const [dx, r, tall] of domes) {
    const top = foot - h - tall;
    rect(c, '#e8d4cc', dx - r * 0.8, top, r * 1.6, tall + 12); rect(c, '#a88494', dx - r * 0.8, top, r * 0.5, tall + 12); rect(c, '#fff0d8', dx + r * 0.4, top, r * 0.4, tall + 12);
    for (let i = -1; i <= 1; i++) rect(c, '#4c2c48', dx + i * r * 0.45, top + 3, 1, tall * 0.5);
    rect(c, '#c89030', dx - r, top - 1, r * 2, 2);
    onion(c, dx, top - 1, r * 1.3, GOLD);
  }
  for (let i = 0; i < bays; i++) {
    const bx = x + i * bw;
    oval(c, '#3c5c58', bx + bw / 2, foot - h, bw / 2 + 1, bw * 0.42 + 2); oval(c, i === 2 ? '#fff4dc' : '#f0dcd0', bx + bw / 2, foot - h + 1, bw / 2 - 1, bw * 0.38);
    oval(c, '#c8a0a0', bx + bw / 2, foot - h + 2, bw / 2 - 5, bw * 0.38 - 5);
  }
  frontWall(c, { x, foot, w, h, paint: (u, v) => {
    const up = -v, f = u % bw, lit = tone(tone('#f0dcd0', '#8c6488', (1 - u / w) * 0.45), '#ffd8a0', Math.max(0, u / w - 0.6));
    if (f < 3) return tone(lit, '#ffffff', 0.3);
    if (f < 5) return tone(lit, '#4c2c58', 0.3);
    if (up > h * 0.45 && up < h * 0.45 + 3) return tone(lit, '#4c2c58', 0.25);
    const dx = f - bw / 2 - 1, win = up > h * 0.56 && up < h * 0.82 + Math.sqrt(Math.max(0, 9 - dx * dx)) && Math.abs(dx) < 3;
    if (win) return Math.abs(dx) < 1 ? '#f8c868' : '#4c2c48';
    if (up < h * 0.32 && Math.abs(dx) < 4 && Math.floor(u / bw) === 1) return up > h * 0.28 ? '#c89030' : '#5c3440';
    return hash(Math.floor(u / 9), Math.floor(v / 5), 3) > 0.85 ? tone(lit, '#8c6488', 0.12) : lit;
  } });
}

// A house of logs: round ends at the corners, a steep plank roof, one warm window.
function izba(c, x, foot, w, h, seed = 0) {
  const wood = '#7c5038';
  for (let y = foot - 4, i = 0; y > foot - h; y -= 5, i++) {
    rect(c, tone(wood, '#2c1428', hash(i, 1, seed) * 0.3), x, y, w, 4); rect(c, tone(wood, '#ffc890', 0.3), x, y, w, 1); rect(c, '#2c1824', x, y + 4, w, 1);
    for (const ex of [x - 2, x + w + 2]) { oval(c, '#3c2028', ex, y + 2, 3.4, 2.8); oval(c, '#c89060', ex, y + 2, 2.4, 1.9); rect(c, '#7c5038', ex - 0.5, y + 1.5, 1, 1); }
  }
  const top = foot - h, peak = top - h * 0.62;
  poly(c, tone(wood, '#2c1428', 0.25), [[x - 2, top + 1], [x + w / 2, peak], [x + w + 2, top + 1]]);
  stroke(c, '#4c2c34', [[x - 7, top + 3], [x + w / 2, peak - 2]], 5, 5); stroke(c, '#a86c48', [[x + w + 7, top + 3], [x + w / 2, peak - 2]], 5, 5); stroke(c, '#e0a070', [[x + w + 7, top + 1], [x + w / 2 + 2, peak - 3]], 1);
  for (let i = 1; i < 7; i++) { const k = i / 7; stroke(c, '#5c3430', [[x + w / 2 + (w / 2 + 7) * k - 3, peak - 2 + (top - peak + 5) * k + 2], [x + w / 2 + (w / 2 + 7) * k + 1, peak - 2 + (top - peak + 5) * k - 2]], 1); }
  const wx = x + w * 0.38, wy = foot - h * 0.68;
  rect(c, '#3c1c24', wx - 2, wy - 2, 15, 15); rect(c, '#ffc060', wx, wy, 11, 11); rect(c, '#ffe8a0', wx, wy, 11, 4); rect(c, '#5c2c28', wx + 5, wy, 1, 11); rect(c, '#5c2c28', wx, wy + 5, 11, 1);
  rect(c, '#e8dcc0', wx - 4, wy - 4, 19, 2); for (let i = 0; i < 6; i++) rect(c, '#e8dcc0', wx - 3 + i * 3, wy - 6 + (i % 2), 2, 2);
}

function city(A) {
  const SUN = [442, 104];
  const paintSky = c => sky(c, { cols: ['#1c2050', '#4c3870', '#a8587c', '#f08c68', '#ffd090'], y1: 160, stars: 40, sun: { at: SUN, r: 13, col: '#ffe8a8', reach: 10 },
    clouds: [[150, 30, 1.3, 4, ['#3c2c60', '#7c4874', '#e08878'], [0.9, 0.6]], [350, 46, 1.1, 9, ['#54305c', '#a85470', '#ffb080'], [0.8, 0.6]], [260, 82, 0.7, 2, ['#8c4868', '#e07868', '#ffd898'], [1, 0.3]], [470, 24, 1, 14, ['#3c2c60', '#8c4c74', '#f09c80'], [0, 1]]] });
  const paintTown = c => {
    const r = rnd(4);
    for (const [y, col, lit] of [[140, '#7c5478', '#c8788c'], [150, '#54405c', '#a06878']]) for (let x = -4; x < W; x += 4 + r() * 4) { const h = 9 + r() * 12; poly(c, col, [[x - 5, y + 6], [x, y - h], [x + 5, y + 6]]); stroke(c, lit, [[x + 1, y - h + 3], [x + 4, y + 3]], 1); }
    blob(c, '#4c3448', [[120, 180], [170, 150], [300, 142], [430, 148], [500, 170], [500, 190], [120, 190]]);
    tower(c, 188, 156, 22, 46, 26);
    church(c, 222, 146, 78, 46);
    church(c, 330, 142, 60, 38);
    // the great bell tower
    for (const [y, w2, h2] of [[142, 18, 50], [92, 14, 26]]) { rect(c, '#e8d4cc', 308 - w2 / 2, y - h2, w2, h2); rect(c, '#a88494', 308 - w2 / 2, y - h2, w2 * 0.4, h2); rect(c, '#fff0d8', 308 + w2 / 2 - 3, y - h2, 3, h2); rect(c, '#c89030', 308 - w2 / 2 - 2, y - h2, w2 + 4, 2); rect(c, '#3c2440', 306, y - h2 + 8, 5, 10); oval(c, '#3c2440', 308.5, y - h2 + 8, 2.5, 2.5); }
    onion(c, 308, 66, 10, GOLD);
    // the palace beside them, stone below and a tall tiled roof
    frontWall(c, { x: 392, foot: 148, w: 62, h: 34, paint: (u, v) => { const up = -v, f = u % 10; if (up > 31) return '#f4e0c8'; if (f > 3 && f < 7 && (up > 7 && up < 16 || up > 20 && up < 28)) return f > 5 ? '#f8c868' : '#4c2440'; if (f < 1.5) return '#fff0d8'; return tone('#e8c4ac', '#7c4c68', (1 - u / 62) * 0.35); } });
    poly(c, '#8c3438', [[388, 114], [404, 92], [444, 92], [458, 114]]); poly(c, '#c85c48', [[432, 114], [444, 92], [458, 114]]); for (let x = 394; x < 456; x += 6) stroke(c, '#5c2030', [[x, 114], [x + (423 - x) * 0.3, 93]], 1);
    wall(c, 160, 176, 330, 27);
    tower(c, 262, 178, 24, 42, 30);
    tower(c, 446, 178, 22, 48, 28);
    rect(c, '#2c1830', 270, 158, 9, 20); oval(c, '#2c1830', 274.5, 159, 4.5, 5);
    // the bank under the wall
    wash(c, ['#8c6458', '#5c3c48'], 176, 184, 140, W);
    for (let i = 0; i < 300; i++) rect(c, r() > 0.6 ? '#c89068' : '#44283c', 140 + r() * 340, 176 + r() * 8, 2 + r() * 3, 1);
  };
  const far = sheet(c => { paintSky(c); paintTown(c); });
  A.image(A.bake('c14_city_sky', W, H, c => c.drawImage(far, 0, 0)));
  A.live((c, f) => {
    water(c, f, far, { y0: 182, y1: 216, tint: '#283068', strength: 0.55, lines: '#ffd0b0', sway: 4, glints: [[442, 14, '#ffe8a8'], [308, 4, '#f4c850'], [260, 3, '#f4c850']] });
    // a flat boat of furs crossing
    const bx = 392 - (f * 0.5) % 190;
    poly(c, '#3c2028', [[bx - 24, 196], [bx + 24, 196], [bx + 18, 203], [bx - 18, 203]]); rect(c, '#c88c60', bx - 24, 196, 48, 1);
    for (const [dx, col] of [[-10, '#8c6448'], [0, '#5c3c38'], [9, '#a87c58']]) { oval(c, col, bx + dx, 194, 7, 4); rect(c, '#e0b080', bx + dx - 2, 191, 5, 1); }
    person(c, bx + 17, 197, 24, { view: 'side', dir: -1, coat: '#5c5470', hat: 'felt', arm: 'carry' });
    stroke(c, '#5c3424', [[bx + 12, 184], [bx + 2, 206]], 1);
    for (let i = 0; i < 8; i++) { const a = f / 30 + i * 0.8, x = 262 + Math.cos(a) * (50 + i * 6), y = 50 + Math.sin(a) * 12 + i % 3 * 5, up = (f + i) % 4 < 2 ? -2 : 1; stroke(c, '#3c2048', [[x - 3, y + up], [x, y], [x + 3, y + up]], 1); }
    clothFlag(c, f, 455, 88, 20, 11, { design: (k, q) => q < 0.12 || q > 0.88 ? '#e8b848' : '#b02c38' }); flagPole(c, 455, 86, 104, 2);
  });
  A.image(A.bake('c14_city_near', W, H, c => {
    const r = rnd(8);
    poly(c, '#4c3040', curve([[-10, 224], [90, 212], [200, 214], [300, 208], [400, 210], [490, 204], [490, 280], [-10, 280]], false));
    rect(c, '#4c3040', -10, 222, 500, 48);
    stroke(c, '#d09068', curve([[-10, 224], [90, 212], [200, 214], [300, 208], [400, 210], [490, 204]]), 1);
    for (let i = 0; i < 500; i++) { const x = r() * W, y = 214 + r() * 50; rect(c, r() > 0.6 ? '#8c5c50' : '#342034', x, y, 2 + r() * 4, 1); }
    for (let x = 6; x < 480; x += 9 + r() * 14) { const y = 210 + r() * 10; for (let i = -2; i <= 2; i++) stroke(c, i > 0 ? '#c89860' : '#6c5448', [[x, y + 4], [x + i * 2.5, y - 3 - r() * 4]], 1); }
    izba(c, 404, 218, 62, 40, 3);
  }));
  // townspeople on the path, in the cold
  const folk = [
    [210, 214, 46, { coat: '#3c5c58', gown: true, hat: 'scarf', hatCol: '#a83c44', arm: 'carry', dir: 1 }],
    [238, 213, 52, { coat: '#6c3448', gown: true, hat: 'felt', hatCol: '#3c2830', sash: '#e8b848', dir: -1 }],
    [318, 214, 50, { coat: '#54486c', hat: 'kufi', hatCol: '#8c6448', arm: 'carry', dir: -1, hold: (c, x, y) => { oval(c, '#a87c54', x, y - 3, 7, 6); rect(c, '#5c3c30', x - 5, y - 8, 10, 1); } }]
  ];
  A.live((c, f) => {
    thread(c, f, 452, 160, { h: 56, w: 3, wind: -14, seed: 2, cols: ['#8c6c8c', '#d0a8b4', '#fff0e8'] });
    mist(c, f, { y: 182, h: 4, speed: 0.3, seed: 6, gap: 0.6, alpha: 0.3, cols: ['#8c6c90', '#d0a0a8', '#ffd8c0'], light: [0.9, -0.3] });
    for (const [x, y, h, o] of folk) person(c, x + Math.sin(f / 26 + x) * 5 * o.dir, y + 4, h, { ...o, light: 1, ph: f / 3 + x });
  });
  const ivan = sitter(A, 'c14_ivan', IVAN, -16, 30);
  return { tick(t, say) { ivan(t, say?.talking && say.line === 1); zoomTo(A, 1 + 0.09 * ease(t / 10000), 270, 120); } };
}

// ---------------------------------------------------------------- shot 2: the frontier

function plain(A) {
  A.image(A.bake('c14_plain_back', W, H, c => {
    const r = rnd(15);
    sky(c, { cols: ['#241c4c', '#543468', '#b04c64', '#ec8050', '#ffc070'], y1: 132, stars: 30, sun: { at: [46, 86], r: 14, col: '#ffd880', reach: 11 },
      clouds: [[150, 34, 1.4, 7, ['#3c2458', '#843c68', '#f08468'], [-0.9, 0.7]], [330, 22, 1.1, 3, ['#342458', '#6c3c6c', '#c86c78'], [-0.8, 0.8]], [96, 66, 0.8, 12, ['#8c3c60', '#dc6858', '#ffc878'], [-0.6, 0.4]], [420, 64, 1, 19, ['#4c2c5c', '#984870', '#f09470'], [-1, 0.5]]] });
    // the Urals: two ranges, snow on the far one
    const range = (base, tall, seed, col, lit, snow) => {
      const q = rnd(seed), pts = [];
      for (let x = -20; x <= 520; x += 26) pts.push([x + q() * 10, base - tall * (0.25 + q() * 0.75)]);
      poly(c, col, [[-20, base + 8], ...pts, [520, base + 8]]);
      for (let i = 1; i < pts.length - 1; i++) { const [x, y] = pts[i]; poly(c, lit, [[x, y], [pts[i - 1][0] + 6, pts[i - 1][1] + 5], [x - 8, base + 4], [x - 1, y + 12]]); if (snow && y < base - tall * 0.6) { poly(c, '#d8b0c8', [[x, y], [x + 9, y + 9], [x + 3, y + 7], [x - 2, y + 11], [x - 8, y + 8]]); poly(c, '#ffd8c0', [[x, y], [x - 2, y + 11], [x - 8, y + 8]]); } }
    };
    range(122, 54, 3, '#6c4478', '#a8607c', true);
    range(132, 30, 9, '#4c3060', '#8c4c68', false);
    wash(c, ['#c87850', '#a8604c', '#7c4850', '#54344c', '#34243c'], 130, H);
    // the river, silver where it takes the sky
    blob(c, '#e8946c', [[268, 134], [292, 133], [262, 142], [318, 152], [430, 164], [500, 176], [500, 190], [396, 172], [290, 158], [240, 144]]);
    stroke(c, '#ffd0a0', curve([[276, 135], [252, 143], [300, 155], [400, 168], [500, 183]]), 1);
    for (let i = 0; i < 1500; i++) { const y = 133 + Math.pow(r(), 0.8) * 137, k = (y - 128) / 142, x = r() * W; stroke(c, ['#e0a060', '#8c5448', '#c87c50', '#4c2c40'][(r() * 4) | 0], [[x, y], [x - 1 - k * 2, y - 1 - k * 7 * r()]], 1); }
    // the Cossack fort: sharpened logs, a watch tower, roofs behind
    for (const [x, w] of [[96, 24], [132, 20]]) { rect(c, '#4c2c34', x, 122, w, 18); poly(c, '#8c4c40', [[x - 3, 123], [x + w / 2, 110], [x + w + 3, 123]]); poly(c, '#5c2c34', [[x + w / 2, 110], [x + w + 3, 123], [x + w / 2, 123]]); rect(c, '#ffc860', x + 7, 128, 4, 4); }
    for (const x of [58, 78]) { rect(c, '#5c3834', x, 96, 4, 44); rect(c, '#e09864', x, 96, 1, 44); }
    stroke(c, '#5c3834', [[60, 138], [80, 112]], 2); rect(c, '#6c4038', 54, 94, 32, 12); rect(c, '#e09864', 54, 94, 32, 2); for (let x = 56; x < 86; x += 5) rect(c, '#3c2030', x, 96, 1, 10);
    poly(c, '#8c4c40', [[50, 95], [70, 78], [90, 95]]); poly(c, '#c87850', [[50, 95], [70, 78], [62, 95]]);
    for (let x = 30; x < 196; x += 6) { const h = 20 + hash(x, 1) * 7, y = 152 + Math.sin(x / 40) * 2; rect(c, '#6c3c34', x, y - h, 5, h); rect(c, '#e8a068', x, y - h, 1, h); rect(c, '#3c2030', x + 4, y - h, 1, h); poly(c, '#d89060', [[x, y - h], [x + 2.5, y - h - 5], [x + 5, y - h]]); c.globalAlpha = 0.5; poly(c, '#2c1830', [[x + 1, y], [x + 6, y], [x + 30, y + 9], [x + 24, y + 9]]); c.globalAlpha = 1; }
    stroke(c, '#3c2030', [[30, 141], [196, 143]], 2);
    rect(c, '#2c1828', 120, 134, 18, 19);
  }));
  A.live((c, f) => {
    thread(c, f, 128, 112, { h: 58, w: 3, wind: 22, seed: 5, cols: ['#5c3458', '#a8647c', '#ffc0a0'] });
    clothFlag(c, f, 70, 62, 24, 13, { design: (k, q) => q > 0.4 && q < 0.6 ? '#e8b848' : '#a82c38' }); flagPole(c, 70, 60, 80, 2);
    for (let i = 0; i < 3; i++) { const x = 460 - ((f * 0.7 + i * 38) % 330) + 0; horse(c, x, 166 + i % 2 * 4, 34, { dir: -1, light: -1, step: (f >> 1) + i, col: ['#6c3c2c', '#3c2c34', '#a8744c'][i], rider: { coat: ['#8c2c34', '#3c5c74', '#5c5434'][i], hat: 'felt', hatCol: '#2c1c20', hold: (g, hx, hy) => stroke(g, '#4c2c24', [[hx - 2, hy + 8], [hx + 2, hy - 24]], 1) } }); }
  });
  A.image(A.bake('c14_plain_near', W, H, c => {
    poly(c, '#4c2c3c', curve([[-10, 208], [70, 200], [170, 206], [290, 202], [380, 212], [490, 206], [490, 280], [-10, 280]], false)); rect(c, '#4c2c3c', -10, 214, 500, 56);
    rubble(c, { x0: 0, x1: 300, y0: 208, y1: 244, n: 40, size: [2, 5], side: -1, light: '#ffb070' });
    // a horse tethered by the fire
    horse(c, 56, 218, 82, { dir: 1, light: -1, col: '#7c4430', lit: '#ffb070' });
    stroke(c, '#5c3428', [[108, 188], [108, 222]], 5, 5); stroke(c, '#c88050', [[106, 188], [106, 222]], 1); stroke(c, '#2c1820', [[96, 160], [108, 190]], 1);
  }));
  // a family that has run from its landlord, coming to the fire, and two Cossacks
  A.live((c, f) => {
    const sway = f / 4;
    glow(c, '#ff9840', 212, 208, 82, 34, 0.55);
    person(c, 144, 216, 62, { view: 'side', dir: 1, light: 1, coat: '#8c7458', legs: '#5c4440', hat: 'felt', hatCol: '#6c5038', arm: 'carry', bend: 0.18, ph: sway, hold: (g, x, y, s) => stroke(g, '#5c3424', [[x, y + 26], [x - 3, y - 22]], 2) });
    oval(c, '#a89070', 136, 176, 13, 10); oval(c, '#d8b888', 133, 173, 7, 5); stroke(c, '#5c4038', [[128, 170], [146, 186]], 1);
    person(c, 172, 218, 58, { view: 'side', dir: 1, light: 1, coat: '#5c6c84', gown: true, hat: 'scarf', hatCol: '#a84438', arm: 'carry', ph: sway + 1, hold: (g, x, y) => { oval(g, '#8c6c58', x + 1, y - 2, 7, 5); } });
    person(c, 190, 219, 40, { view: 'side', dir: 1, light: 1, coat: '#a8844c', legs: '#4c3438', hat: 'kufi', hatCol: '#5c3830', ph: sway + 2 });
    // the fire and its pot
    for (const a of [-1, 1]) stroke(c, '#3c2028', [[212 - a * 14, 219], [212 + a * 10, 211]], 4, 4);
    fire(c, f, 212, 216, { w: 20, h: 24, seed: 3 });
    stroke(c, '#241820', [[194, 222], [212, 180], [232, 222]], 1); stroke(c, '#241820', [[212, 180], [212, 190]], 1); oval(c, '#342430', 212, 196, 9, 7); rect(c, '#ffb060', 204, 200, 16, 1);
    person(c, 254, 219, 66, { view: 'side', dir: -1, light: -1, coat: '#8c2c34', legs: '#344868', hat: 'felt', hatCol: '#241820', sash: '#e8b848', arm: 'carry', ph: sway + 3, hold: (g, x, y) => { stroke(g, '#5c3424', [[x, y + 24], [x, y - 40]], 2); poly(g, '#d8d4e0', [[x - 2, y - 40], [x, y - 50], [x + 2, y - 40]]); } });
    person(c, 288, 221, 60, { view: 'side', dir: -1, light: -1, coat: '#4c5c48', legs: '#3c2c34', hat: 'turban', hatCol: '#342830', sash: '#a83838', ph: sway + 4 });
    for (let i = 0; i < 26; i++) { const x = W - ((f * (3 + i % 4) + i * 53) % (W + 40)), y = 140 + hash(i, 4) * 100 + Math.sin(f / 5 + i) * 3; rect(c, i % 2 ? '#ffd090' : '#c88c68', x, y, 2 + i % 3, 1); }
    for (let x = 4; x < W; x += 13) { const y = 222 + hash(x, 2) * 10, a = Math.sin(f / 5 - x / 60) * 3 - 3; for (let i = -2; i <= 2; i++) stroke(c, i < 0 ? '#e0a058' : '#7c4c44', [[x, y + 6], [x + i * 2 + a, y - 6 - hash(x, i) * 8]], 1); }
  });
  const rift = A.live((c, f) => {});
  const chief = sitter(A, 'c14_ataman', ATAMAN, 312, 28, true);
  let opened = -1;
  A.live((c, f) => { if (opened >= 0) riftTear(c, f, 252, 62, Math.min(0.62, (f - opened) / 14)); });
  return {
    tick(t, say) {
      if (say?.line === 1 && opened < 0) opened = Math.floor(t / (1000 / 12));
      chief(t, false);
      zoomTo(A, 1.09 - 0.07 * ease(t / 8000), 240, 130);
    }
  };
}

// ---------------------------------------------------------------- shot 3: the hall

// Outside: a snow village, serfs hauling and chopping, a landlord watching.
function village(c, f) {
  wash(c, ['#8c9cc4', '#c8c0d4', '#f4dcc8'], 50, 128, 96, 384);
  for (let x = 96; x < 384; x += 7) { const h = 8 + hash(x, 1) * 10; poly(c, '#6c7490', [[x - 5, 128], [x, 122 - h], [x + 5, 128]]); }
  wash(c, ['#f4ecec', '#c8c4dc'], 124, 186, 96, 384);
  for (const [x, y, w] of [[120, 132, 34], [222, 126, 28], [330, 134, 36]]) { rect(c, '#6c4c48', x, y - 12, w, 14); rect(c, '#3c2c38', x, y - 12, w, 2); poly(c, '#f8f4f8', [[x - 5, y - 10], [x + w / 2, y - 27], [x + w + 5, y - 10]]); poly(c, '#b8b4d0', [[x + w / 2, y - 27], [x + w + 5, y - 10], [x + w / 2, y - 12]]); rect(c, '#ffc868', x + 6, y - 7, 6, 5); thread(c, f, x + w - 7, y - 22, { h: 22, w: 2, wind: 9, seed: x }); }
  c.globalAlpha = 0.5; for (let i = 0; i < 4; i++) stroke(c, '#9c94b8', curve([[100, 150 + i * 9], [200, 146 + i * 10], [300, 154 + i * 8], [380, 148 + i * 9]]), 1); c.globalAlpha = 1;
  const chop = f % 16 < 8;
  person(c, 150, 164, 36, { view: 'side', dir: 1, coat: '#6c5448', hat: 'felt', hatCol: '#4c342c', bend: chop ? 0.55 : 0.1, arm: chop ? 'carry' : 'up', hold: (g, x, y) => { stroke(g, '#5c3424', [[x, y], [x + 8, y - 8]], 1); rect(g, '#d8d8e8', x + 7, y - 11, 4, 4); } });
  rect(c, '#5c3c30', 160, 160, 12, 5); oval(c, '#c89868', 172, 162, 2, 2.5);
  const sx = 262 - (f * 0.35) % 60;
  person(c, sx, 166, 36, { view: 'side', dir: -1, coat: '#7c6c54', gown: true, hat: 'scarf', hatCol: '#9c4c40', bend: 0.45, arm: 'carry', ph: f / 2 });
  stroke(c, '#5c3c30', [[sx + 6, 148], [sx + 30, 160]], 1); rect(c, '#6c4434', sx + 24, 157, 22, 7); for (let i = 0; i < 5; i++) oval(c, '#b88858', sx + 27 + i * 4, 155 - i % 2 * 2, 3, 3); stroke(c, '#4c2c28', [[sx + 22, 166], [sx + 48, 166]], 2);
  person(c, 334, 166, 42, { view: 'side', dir: -1, coat: '#3c3c68', hat: 'felt', hatCol: '#241c30', sash: '#c8a048', arm: 'carry', hold: (g, x, y) => stroke(g, '#3c2420', [[x, y + 16], [x - 2, y - 10]], 1) });
  for (let i = 0; i < 70; i++) rect(c, '#ffffff', 96 + ((hash(i, 1) * 288 + f * (0.3 + hash(i, 3))) % 288), 50 + ((hash(i, 2) * 130 + f * (1 + hash(i, 4))) % 130), 1, 1);
}

const WINDOWS = [144, 240, 336];
const inWindow = (x, y) => WINDOWS.some(cx => Math.abs(x - cx) < 33 && y < 170 && (y > 80 || Math.hypot(x - cx, y - 80) < 33));

function hall(A) {
  A.live((c, f) => village(c, f));
  A.image(A.bake('c14_hall', W, H, c => {
    const r = rnd(6), VX = 240, HY = 130;
    // the ceiling and its gilded mouldings
    wash(c, ['#3c2848', '#7c5468', '#b88478'], 0, 40);
    // the far wall, pale green, with three windows cut out of it
    for (let x = 96; x < 384; x++) for (let y = 32; y < 170; y++) {
      if (inWindow(x + 0.5, y + 0.5)) continue;
      const near = Math.min(...WINDOWS.map(cx => Math.abs(x - cx)));
      let col = tone('#6c9c94', '#f4d8a0', Math.max(0, 0.45 - (near - 33) / 40));
      if (hash(x >> 2, y >> 2, 4) > 0.86) col = tone(col, '#2c3c58', 0.14);
      if (y < 40) col = y < 34 || y > 38 ? '#e8b848' : '#8c5c34';
      else if (y > 150) col = y < 153 ? '#f4dcc0' : (x % 24 < 2 ? '#a8705c' : '#d8b8a0');
      rect(c, col, x, y, 1, 1);
    }
    for (const cx of WINDOWS) {
      for (let a = 0; a <= 30; a++) { const t = Math.PI + a / 30 * Math.PI; rect(c, '#f8d870', cx + Math.cos(t) * 34 - 1, 80 + Math.sin(t) * 34 - 1, 3, 3); rect(c, '#8c5c34', cx + Math.cos(t) * 36.5, 80 + Math.sin(t) * 36.5, 2, 2); }
      for (const e of [-1, 1]) { rect(c, '#e8b848', cx + e * 34 - 1, 80, 3, 90); rect(c, '#fff0b0', cx + e * 34, 80, 1, 90); }
      rect(c, '#f4e4d0', cx - 1, 48, 2, 122); for (const y of [80, 112, 142]) rect(c, '#f4e4d0', cx - 33, y, 66, 2);
      oval(c, '#e8b848', cx, 44, 7, 5); oval(c, '#fff0b0', cx + 1, 43, 3, 2);
      // curtains of deep red, tied back
      for (const e of [-1, 1]) { blob(c, '#8c2440', [[cx + e * 36, 50], [cx + e * 22, 56], [cx + e * 24, 90], [cx + e * 36, 112], [cx + e * 28, 140], [cx + e * 26, 168], [cx + e * 44, 170], [cx + e * 44, 56]]); stroke(c, '#d05860', curve([[cx + e * 33, 56], [cx + e * 29, 90], [cx + e * 38, 112], [cx + e * 33, 166]]), 2, 1); stroke(c, '#4c1030', curve([[cx + e * 41, 60], [cx + e * 40, 108], [cx + e * 40, 168]]), 3); stroke(c, '#f8d870', [[cx + e * 32, 111], [cx + e * 44, 113]], 3); }
    }
    // the side walls running toward us: white columns between gilded panels
    for (const e of [-1, 1]) {
      for (let i = 0; i < 4; i++) {
        const x0 = VX + e * (144 + i * 27), x1 = VX + e * (144 + (i + 1) * 27 + 3);
        const t0 = (x0 - VX) / (e * 144), t1 = (x1 - VX) / (e * 144), Y = (t, v) => HY + (v - HY) * t;
        poly(c, i % 2 ? '#547c80' : '#5c8884', [[x0, Y(t0, 32)], [x1, Y(t1, 32)], [x1, Y(t1, 170)], [x0, Y(t0, 170)]]);
        stroke(c, '#e8b848', [[x0 + e * 9, Y(t0, 56)], [x1 - e * 9, Y(t1, 56)], [x1 - e * 9, Y(t1, 140)], [x0 + e * 9, Y(t0, 140)], [x0 + e * 9, Y(t0, 56)]], 2);
        stroke(c, '#f4dcc0', [[x0, Y(t0, 150)], [x1, Y(t1, 150)]], 4); stroke(c, '#f8d870', [[x0, Y(t0, 36)], [x1, Y(t1, 36)]], 5); stroke(c, '#8c5c34', [[x0, Y(t0, 40)], [x1, Y(t1, 40)]], 2);
        const w = 7 + i * 3, cx = x0;
        for (let k = -w; k <= w; k++) { const lit = -e * k / w; rect(c, lit > 0.5 ? '#fff4e4' : lit > -0.1 ? '#e4ccc4' : lit > -0.6 ? '#b09098' : '#785c78', cx + k, Y(t0, 40), 1, Y(t0, 170) - Y(t0, 40)); if (k % 4 === 0) rect(c, '#a8889c', cx + k, Y(t0, 50), 1, Y(t0, 162) - Y(t0, 50)); }
        for (const v of [40, 166]) { rect(c, '#e8b848', cx - w - 3, Y(t0, v), w * 2 + 6, 3 + i * 2); rect(c, '#fff0b0', cx - w - 3, Y(t0, v), w * 2 + 6, 1); }
      }
    }
    // a floor of inlaid wood, polished
    for (let y = 170; y < H; y++) for (let x = 0; x < W; x++) {
      const z = 40 / (y - HY), u = (x - VX) * z, i = Math.floor(u / 22), j = Math.floor(z * 14);
      let col = (i + j) & 1 ? '#a8683c' : '#c88c50';
      if (Math.abs(u / 22 - i - 0.5) + Math.abs(z * 14 - j - 0.5) < 0.34) col = (i + j) & 1 ? '#d8a060' : '#7c4430';
      if (hash(x >> 3, y, 2) > 0.8) col = tone(col, '#3c1c28', 0.2);
      col = tone(col, '#3c1c38', Math.max(0, (y - 205) / 100));
      for (const cx of WINDOWS) if (Math.abs((x - VX) - (cx - VX) * (y - HY) / 40) < 16 * (y - HY) / 40) col = tone(col, '#ffe8c8', 0.34);
      rect(c, col, x, y, 1, 1);
    }
  }));
  // the chandelier and its candles
  A.live((c, f) => {
    stroke(c, '#c89030', [[240, 0], [240, 24]], 1);
    for (const [y, w, n] of [[30, 20, 5], [42, 32, 7]]) {
      stroke(c, '#e8b848', curve([[240 - w, y - 3], [240, y + 6], [240 + w, y - 3]]), 2);
      for (let i = 0; i < n; i++) { const x = 240 - w + i * w * 2 / (n - 1), yy = y - 3 + 9 * (1 - Math.abs(i / (n - 1) * 2 - 1)); rect(c, '#f8f0e0', x - 1, yy - 7, 2, 6); glow(c, '#ffd070', x, yy - 9, 7, 7, 0.6); rect(c, (f + i) % 3 ? '#ffd860' : '#fff8d0', x - 1, yy - 10 - (f + i) % 2, 2, 3); rect(c, '#d8e8ff', x, yy + 3 + (i % 2) * 2, 1, 2); if ((f + i * 3) % 11 === 0) rect(c, '#ffffff', x, yy + 3, 2, 2); }
    }
  });
  // courtiers in the dress of France
  const court = [
    [184, 186, 56, { coat: '#3c4c8c', legs: '#e8dcd0', hair: '#e8e0e4', sash: '#e8b848', dir: -1 }],
    [206, 183, 52, { coat: '#c85878', gown: true, hair: '#e8e0e4', sash: '#f8f0e8', dir: 1 }],
    [292, 182, 54, { coat: '#5c8c5c', legs: '#e8dcd0', hair: '#f0e8ec', sash: '#c83848', dir: -1, arm: 'carry' }],
    [346, 194, 64, { coat: '#7c5ca8', gown: true, hair: '#f0e8ec', sash: '#f8d870', dir: -1, arm: 'carry', hold: (g, x, y) => { poly(g, '#f4d8c0', [[x, y], [x - 7, y - 8], [x + 1, y - 10]]); stroke(g, '#c85878', [[x, y], [x - 6, y - 8]], 1); } }],
    [392, 196, 70, { coat: '#a8383c', legs: '#e8dcd0', hair: '#e8e0e4', sash: '#3c68b8', dir: -1 }],
    [430, 204, 76, { coat: '#3c6878', gown: true, hair: '#d8ccd4', sash: '#e8b848', dir: -1 }]
  ];
  A.live((c, f) => {
    for (const [x, y, h, o] of court) { c.globalAlpha = 0.3; oval(c, '#2c1020', x - 4, y, h * 0.22, 3); c.globalAlpha = 1; person(c, x, y + 4, h, { view: 'side', light: x < 240 ? 1 : -1, ...o, ph: f / 9 + x, smile: true }); }
    for (let i = 0; i < 30; i++) rect(c, '#fff0c0', 140 + hash(i, 1) * 250 + Math.sin(f / 20 + i) * 6, 60 + ((hash(i, 2) * 130 + f * 0.3) % 130), 1, 1);
  });
  const tsarina = sitter(A, 'c14_cath', CATHERINE, -20, 30);
  let turned = null;
  return {
    tick(t, say) {
      tsarina(t, say?.talking && say.line === 0);
      if (say?.line === 1 && turned === null) turned = t;
      const k = turned === null ? 0 : ease((t - turned) / 2600);
      zoomTo(A, 1.02 + 0.04 * ease(t / 9000) + 0.15 * k, 240 - 60 * k, 118 - 48 * k);
    }
  };
}

// ---------------------------------------------------------------- shot 4: the rift closes

function rift(A) {
  return riftNight(A, 'c14_garden', c => {
    const r = rnd(22);
    sky(c, { cols: ['#0c0c2c', '#181c4c', '#2c3470', '#54548c'], y1: 160, stars: 130, sun: { at: [414, 40], r: 11, col: '#dce8ff', core: '#ffffff', reach: 7 },
      clouds: [[96, 40, 1.2, 5, ['#141838', '#28306c', '#6068a8'], [1, 0]], [380, 74, 1, 8, ['#181c44', '#343c7c', '#8088c0'], [0.4, -1]]] });
    // Catherine's palace: blue walls, white columns, gold domes
    frontWall(c, { x: 24, foot: 160, w: 432, h: 56, paint: (u, v) => {
      const up = -v, f = u % 24, end = u < 60 || u > 372;
      if (up > 52) return up > 54 ? '#c8d0f0' : '#6c74a8';
      if (up > 28 && up < 32) return '#8890c0';
      if (up < 6) return '#343468';
      if (f < 3) return '#b8c0e8';
      if (f < 5) return '#545c98';
      const dx = f - 13, w = up < 28 ? up > 9 && up < 22 + Math.sqrt(Math.max(0, 25 - dx * dx)) * 0.6 : up > 35 && up < 46 + Math.sqrt(Math.max(0, 25 - dx * dx)) * 0.6;
      if (w && Math.abs(dx) < 5) return Math.abs(dx) < 1 || Math.floor(up) % 7 === 0 ? '#6c5c6c' : hash(Math.floor(u / 24), up < 28 ? 0 : 1, 7) > 0.45 ? '#f8c868' : '#1c2050';
      return tone(end ? '#343c80' : '#3c4890', '#8c98d8', Math.max(0, u / 432 - 0.4) * 0.5);
    } });
    for (const x of [24, 420]) { rect(c, '#545c98', x, 92, 36, 14); rect(c, '#c8d0f0', x, 91, 36, 2); }
    for (const [x, s] of [[42, 9], [130, 6], [350, 6], [438, 9]]) { rect(c, '#b8c0e8', x - s * 0.7, 92 - s, s * 1.4, s + 14); onion(c, x, 92 - s, s, GOLD); }
    poly(c, '#545c98', [[190, 104], [240, 84], [290, 104]]); stroke(c, '#c8d0f0', [[188, 105], [240, 83], [292, 105]], 2); oval(c, '#e8b848', 240, 97, 5, 5);
    // lawns, clipped hedges and the pool
    wash(c, ['#283c54', '#1c2840', '#141830'], 160, H);
    for (let x = 0; x < W; x += 6) { oval(c, '#1c3040', x, 164 + hash(x, 1) * 2, 6, 6); oval(c, '#4c7080', x + 1, 161, 3, 2); }
    rect(c, '#a8b0d0', 96, 171, 288, 3); rect(c, '#6870a0', 96, 196, 288, 4);
    poly(c, '#545478', [[150, 198], [330, 198], [430, 270], [50, 270]]);
    for (let y = 202, d = 3; y < H; y += d, d *= 1.3) rect(c, '#343458', 240 - (y - 140) * 1.55, y, (y - 140) * 3.1, 1);
    for (let i = -5; i <= 5; i++) stroke(c, '#343458', [[240 + i * 17, 198], [240 + i * 40, 270]], 1);
    for (let i = 0; i < 300; i++) rect(c, r() > 0.5 ? '#8890b8' : '#2c2c50', 80 + r() * 320, 200 + r() * 66, 1 + r() * 3, 1);
    // cone yews, statues and lamps
    for (const [x, y, h] of [[20, 222, 74], [66, 204, 48], [414, 204, 48], [460, 222, 74]]) { poly(c, '#14283c', [[x - h * 0.24, y], [x, y - h], [x + h * 0.24, y]]); poly(c, '#345468', [[x, y - h], [x + h * 0.24, y], [x + h * 0.06, y]]); for (let i = 0; i < h * 2; i++) { const k = r(); rect(c, r() > 0.6 ? '#6c94a0' : '#0c1c30', x + (r() - 0.4) * h * 0.44 * k, y - h + k * h, 2, 1); } }
    for (const x of [112, 368]) { rect(c, '#545c88', x - 7, 186, 14, 16); rect(c, '#a8b0d8', x - 9, 184, 18, 3); person(c, x, 186, 34, { view: 'side', dir: x < 240 ? 1 : -1, light: 1, coat: '#c8cce4', skin: '#d8d8e8', hair: '#a8acd0', gown: true, arm: 'up', legs: '#b8bcdc', shoe: '#8890b8' }); }
  }, (c, f) => {
    c.globalAlpha = 0.9; rect(c, '#1c2454', 98, 174, 284, 22); c.globalAlpha = 1;
    for (let i = 0; i < 46; i++) { const y = 176 + hash(i, 2) * 18, x = 100 + ((hash(i, 1) * 270 + f * (i % 2 ? 0.5 : -0.4)) % 270 + 270) % 270; rect(c, ['#6070c0', '#a8b8f0', '#343c80'][i % 3], x, y, 4 + i % 4 * 3, 1); }
    for (let y = 176; y < 195; y += 3) rect(c, '#e8f0ff', 408 - 8 + Math.sin(y + f / 3) * 4 - 60, y, 10 + Math.sin(y * 2 + f / 2) * 4, 1);
    for (const x of [176, 304]) { for (let i = 0; i < 9; i++) { const q = ((f + i * 3) % 24) / 24; rect(c, '#c8d8ff', x + (q * 2 - 1) * 9, 184 - Math.sin(q * Math.PI) * 16, 1, 2); } oval(c, '#8890c0', x, 186, 8, 3); }
    for (const x of [140, 340]) { rect(c, '#2c2c48', x - 1, 180, 3, 24); glow(c, '#ffc860', x, 178, 14, 12, 0.6); rect(c, (f >> 1) % 2 ? '#ffd870' : '#fff0b0', x - 2, 175, 5, 6); rect(c, '#2c2c48', x - 3, 173, 7, 2); }
  });
}

export default { city, plain, hall, rift };

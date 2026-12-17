// Chapter 27, the two intro shots: a Santiago kitchen at dawn in 1973 with the
// radio on, and a rebel camp in the Cuban hills. Facts: Stearns 8th ed. (the
// morning radio and the coup; Castro's bearded guerrillas and Batista).
// Original art, painted in code.

import { rect, poly, oval, blob, curve, stroke, onto, outline, rnd, wash } from '../core/anime.js';
import { thread, mist, fire, plume } from './smoke.js';
import { W, H, ease, zoomTo } from './kit.js';
import { tone, hash, sheet, glow, sky, person } from './scenery.js';
import { tones, sheetOf, bigHead, strands, fullBeard } from './closeup.js';

// A big close-up, 180 by 220, painted once. It faces right and is lit from the right.
function bust(paint) {
  const k = sheet(g => paint(g, sheetOf(g, 180, 220)), 180, 220);
  outline(k.getContext('2d'), 180, 220, '#1c0c1c');
  return k;
}
// flip: draw it mirrored, so it faces left and is lit from the left.
function put(c, k, x, y, s = 1, flip = false) {
  c.save(); c.imageSmoothingEnabled = false; c.translate(x + (flip ? k.width * s : 0), y); c.scale(flip ? -s : s, s); c.drawImage(k, 0, 0); c.restore();
}

// ---------------------------------------------------------------- shot 1: the radio

const WIN = { x: 236, y: 18, w: 214, h: 150 };

// What the window shows: the Andes at first light, the city, the street.
function outside(c) {
  const { x, y, w, h } = WIN;
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  sky(c, { cols: ['#2c2c60', '#6c4c84', '#c06c7c', '#f4a878', '#ffd89c'], y1: 112, stars: 14, seed: 2, clouds: [[282, 38, 0.6, 4, ['#54386c', '#b4647c', '#ffb088'], [0.7, 0.6]], [420, 30, 0.5, 9, ['#54386c', '#b4647c', '#ffb088'], [-0.3, 0.8]]] });
  // the far range: snow that catches the sun on its right faces
  const peaks = [[226, 110], [262, 74], [284, 86], [318, 52], [346, 78], [368, 68], [398, 44], [428, 80], [462, 66]];
  poly(c, '#785880', [...peaks, [462, 140], [226, 140]]);
  for (const [px, py] of [[262, 74], [318, 52], [398, 44], [368, 68]]) {
    poly(c, '#c8a8c8', [[px, py], [px - 17, py + 20], [px - 9, py + 16], [px - 5, py + 24], [px + 1, py + 15]]);
    poly(c, '#ffd4b4', [[px, py], [px + 19, py + 21], [px + 11, py + 18], [px + 6, py + 26], [px + 1, py + 15]]);
    for (let i = 0; i < 5; i++) stroke(c, '#5c4470', [[px - 2 + i * 4, py + 22 + i * 3], [px - 14 + i * 7, py + 46 + i * 2]], 1);
  }
  poly(c, '#543c64', curve([[226, 118], [270, 100], [310, 112], [356, 96], [410, 110], [462, 98]]).concat([[462, 170], [226, 170]]));
  // the city in two depths, every block with a lit side and a shaded side
  for (const [base, col, lit, seed, tall] of [[138, '#6c4c70', '#b4788c', 3, 26], [152, '#44324c', '#8c5868', 8, 34]]) {
    const r = rnd(seed);
    for (let X = 230; X < 456;) {
      const bw = 14 + r() * 18 | 0, bh = 10 + r() * tall | 0;
      rect(c, col, X, base - bh, bw, bh + 22); rect(c, lit, X + bw - 4, base - bh, 4, bh); rect(c, lit, X, base - bh, bw, 1);
      for (let wy = base - bh + 4; wy < base - 3; wy += 6) for (let wx = X + 2; wx < X + bw - 5; wx += 5) rect(c, r() > 0.82 ? '#ffd88c' : '#2c1c38', wx, wy, 2, 3);
      if (r() > 0.6) { rect(c, col, X + 3, base - bh - 4, 6, 4); rect(c, '#2c1c38', X + bw - 7, base - bh - 9, 1, 9); }
      X += bw + 1;
    }
  }
  wash(c, ['#5c4050', '#34242c'], 150, 170);
  for (let X = 236; X < 450; X += 22) rect(c, '#c89c84', X, 161, 10, 1);
  c.restore();
}

function kitchen(c) {
  const wall = '#4c3444', r = rnd(6), { x, y, w, h } = WIN;
  c.save(); c.beginPath(); c.rect(0, 0, W, H); c.rect(x, y, w, h); c.clip('evenodd');
  wash(c, ['#38243a', wall, '#54384a'], 0, H);
  for (let i = 0; i < 900; i++) rect(c, r() > 0.5 ? '#5a3e50' : '#3e2a3c', r() * W, r() * 190, 2, 1);
  // tiles behind the table, brighter toward the window
  for (let ty = 128; ty < 196; ty += 13) for (let tx = 0; tx < W; tx += 13) {
    const near = Math.max(0, 1 - Math.abs(tx - 343) / 260);
    rect(c, tone(hash(tx, ty, 4) > 0.5 ? '#5c6c74' : '#546470', '#ffbc8c', near * 0.45), tx + 1, ty + 1, 12, 12); rect(c, tone('#8c98a0', '#ffd0a0', near * 0.5), tx + 1, ty + 1, 12, 1);
  }
  // the light that falls in through the window
  c.globalAlpha = 0.13; poly(c, '#ffb878', [[x, y], [x + w, y], [W, 196], [120, 196]]); c.globalAlpha = 1;
  // a shelf with jars and plates
  rect(c, '#2c1820', 30, 56, 80, 3); rect(c, '#8c5c48', 30, 52, 80, 4);
  for (const [jx, jh, col] of [[36, 18, '#a86848'], [54, 24, '#5c7c74'], [74, 14, '#c89c6c'], [92, 20, '#8c4c4c']]) { rect(c, tone(col, '#241024', 0.35), jx, 52 - jh, 12, jh); rect(c, col, jx + 4, 52 - jh, 8, jh); rect(c, '#f0c8a0', jx + 10, 54 - jh, 1, jh - 4); rect(c, '#3c2430', jx + 2, 49 - jh, 8, 3); }
  // the calendar: September 1973
  rect(c, '#1c0c18', 153, 24, 56, 60); rect(c, '#f4e4d0', 150, 22, 56, 60); rect(c, '#a8382c', 150, 22, 56, 13);
  for (let i = 0; i < 30; i++) rect(c, i === 10 ? '#a8382c' : '#8c7478', 155 + (i % 7) * 7, 42 + (i / 7 | 0) * 8, 4, 4);
  oval(c, '#a8382c', 155 + 3 * 7 + 2, 52, 5, 5); rect(c, '#f4e4d0', 176, 50, 4, 4);
  c.restore();
  // the window frame, with depth: a sill that juts out and the thickness of the wall
  rect(c, '#2c1a24', x - 9, y - 9, 9, h + 18); rect(c, '#8c6458', x - 9, y - 9, 3, h + 18); rect(c, '#c89478', x + w, y - 9, 8, h + 18); rect(c, '#2c1a24', x - 9, y - 9, w + 17, 9);
  rect(c, '#e8c8a8', x, y, 4, h); rect(c, '#b4887c', x + w - 4, y, 4, h); rect(c, '#e8c8a8', x + w / 2 - 2, y, 4, h); rect(c, '#e8c8a8', x, y + 66, w, 4); rect(c, '#8c6464', x, y + 70, w, 1);
  rect(c, '#e8c8a8', x - 14, y + h, w + 28, 5); rect(c, '#fff0d0', x - 14, y + h, w + 28, 1); rect(c, '#5c3c48', x - 14, y + h + 5, w + 28, 3);
  // curtains drawn back and tied
  for (const [cx, d] of [[x - 6, 1], [x + w + 6, -1]]) {
    blob(c, '#a8483c', curve([[cx - d * 14, 6], [cx + d * 30, 8], [cx + d * 22, 62], [cx + d * 6, 108], [cx + d * 22, 176], [cx - d * 16, 180]], true));
    for (const k of [0, 8, 16]) stroke(c, '#74282c', curve([[cx - d * 8 + d * k * 1.4, 10], [cx + d * k * 0.3, 106], [cx - d * 10 + d * k * 1.5, 176]]), 3, 1);
    stroke(c, '#e88c60', curve([[cx + d * 29, 10], [cx + d * 21, 62], [cx + d * 7, 106]]), 2, 1); rect(c, '#e8b858', cx - 6, 104, 14, 4);
  }
  rect(c, '#24141c', x - 34, 5, w + 68, 4); rect(c, '#c89458', x - 34, 5, w + 68, 1);
  // the table, its top toward us and its worn edge
  poly(c, '#6c4030', [[-10, 192], [490, 184], [490, H], [-10, H]]);
  for (let i = 0; i < 24; i++) stroke(c, i % 2 ? '#5a3228' : '#84503a', curve([[-10, 196 + i * 3.4], [240, 191 + i * 3.6 + Math.sin(i) * 2], [490, 188 + i * 3.5]]), 1);
  c.globalAlpha = 0.28; poly(c, '#ffb878', [[250, 186], [450, 184], [400, H], [130, H]]); c.globalAlpha = 1;
  stroke(c, '#d89468', [[-10, 192], [490, 184]], 2);
}

// The radio: a wooden cathedral set with a cloth front, a lit dial and two knobs.
function radioSet(c, ox, oy) {
  c.save(); c.translate(ox, oy);
  c.globalAlpha = 0.45; poly(c, '#1c0c14', [[2, 112], [128, 112], [112, 126], [-40, 124]]); c.globalAlpha = 1;          // its shadow, away from the window
  const body = curve([[0, 112], [0, 46], [18, 14], [65, 0], [112, 14], [130, 46], [130, 112]], true);
  blob(c, '#4c2418', body);
  c.save(); c.beginPath(); body.forEach(([a, b], i) => i ? c.lineTo(a, b) : c.moveTo(a, b)); c.closePath(); c.clip();
  for (let i = 0; i < 40; i++) stroke(c, ['#5c2e1c', '#6c3820', '#44201a'][i % 3], curve([[0, i * 3], [40 + hash(i, 1) * 30, i * 3 - 3 + hash(i, 2) * 6], [130, i * 3 + 1]]), 1);
  poly(c, '#a8603c', [[96, 8], [132, 44], [132, 112], [116, 112], [116, 44]]); poly(c, '#2c1418', [[0, 46], [20, 12], [12, 46], [12, 112], [0, 112]]);
  c.restore();
  stroke(c, '#f4a868', curve([[68, 1], [112, 15], [129, 46], [129, 108]]), 2); stroke(c, '#8c5034', curve([[14, 50], [30, 24], [65, 12], [100, 24], [116, 50]]), 2);
  const cloth = curve([[24, 76], [24, 46], [40, 24], [65, 18], [90, 24], [106, 46], [106, 76]], true);
  blob(c, '#241018', curve([[19, 80], [19, 44], [37, 19], [65, 12], [93, 19], [111, 44], [111, 80]], true)); poly(c, '#b08c60', cloth);
  for (let yy = 20; yy < 76; yy += 2) for (let xx = 26 + (yy % 4 ? 1 : 0); xx < 105; xx += 3) rect(c, (xx + yy) % 5 ? '#8c6c4c' : '#d0ac78', xx, yy, 1, 1);
  for (const [xx, t] of [[46, 34], [65, 19], [84, 34]]) { rect(c, '#44201a', xx - 2, t, 4, 78 - t); rect(c, '#c8804c', xx + 1, t, 1, 78 - t); }
  stroke(c, '#44201a', curve([[26, 56], [65, 36], [104, 56]]), 4);
  rect(c, '#1c0c10', 34, 84, 62, 13); rect(c, '#ffd88c', 36, 86, 58, 9); for (let xx = 39; xx < 93; xx += 4) rect(c, '#8c5c34', xx, 86, 1, xx % 8 === 7 ? 5 : 3); rect(c, '#c8382c', 62, 86, 1, 9);
  for (const xx of [18, 112]) { oval(c, '#1c0c10', xx - 2, 96, 8, 8); oval(c, '#c89458', xx, 95, 7, 7); oval(c, '#f4d090', xx + 2, 93, 3, 3); rect(c, '#5c3820', xx - 1, 89, 2, 7); }
  for (const xx of [8, 110]) rect(c, '#2c1418', xx, 112, 12, 4);
  c.restore();
}

// The listener: an older woman, grey in her dark hair, a shawl over a nightdress.
function listener(blink) {
  const T = tones('#c88c68', '#8c5450', '#f4bc8c'), r = rnd(9);
  return bust((c, s) => {
    s(g => { poly(g, '#3c2438', curve([[66, 42], [86, 28], [112, 34], [122, 48], [96, 52], [74, 70], [68, 108], [40, 124], [34, 90], [44, 56]], true)); onto(g, () => strands(g, ['#6c5064', '#241428', '#a894a4'], [[[110, 36], [80, 40], [54, 74]], [[100, 32], [66, 48], [46, 90]], [[92, 40], [68, 68], [56, 110]], [[116, 44], [94, 40], [72, 58]]], 2, 1)); });
    s(g => oval(g, '#34203c', 48, 56, 22, 21));                                   // her bun
    s(g => {
      poly(g, '#d8d0c8', [[72, 108], [114, 110], [120, 220], [66, 220]]);
      poly(g, '#7c3c4c', curve([[4, 220], [14, 160], [40, 124], [74, 112], [86, 150], [100, 220]], true));
      poly(g, '#8c4854', curve([[108, 112], [130, 122], [154, 150], [166, 220], [98, 220], [100, 160]], true));
      onto(g, () => {
        for (let i = 0; i < 700; i++) rect(g, r() > 0.5 ? '#a8606c' : '#5c2840', r() * 180, 112 + r() * 108, 2, 1);
        poly(g, '#4c2440', [[0, 110], [46, 120], [34, 220], [0, 220]]); stroke(g, '#f09c74', curve([[126, 121], [150, 148], [162, 214]]), 3, 2);
        for (let y = 130; y < 215; y += 16) stroke(g, '#d8a058', curve([[10, y + 14], [60, y + 4], [92, y + 16]]), 2);
      });
    });
    bigHead(c, s, { t: T, blink, look: [1.8, 0.4], iris: '#3c2418', brow: '#4c3040', browW: 3, jaw: 'soft', old: 1, lash: 1, earring: '#f4c868', wide: 1, lip: '#a85450', mood: 'grave', blush: 0.14 });
    s(g => { poly(g, '#3c2438', curve([[64, 66], [66, 46], [84, 34], [108, 36], [124, 52], [106, 48], [88, 50], [76, 58], [70, 76]], true)); onto(g, () => strands(g, ['#a894a4', '#6c5064'], [[[120, 48], [96, 40], [72, 56]], [[108, 40], [84, 42], [68, 66]]], 1, 1)); });
  });
}

export function radio(A) {
  A.image(A.bake('c27_k_out', W, H, outside));
  // soldiers and an army truck going by in the street below
  A.live((c, f) => {
    c.save(); c.beginPath(); c.rect(WIN.x + 4, 120, WIN.w - 8, 48); c.clip();
    const tx = 520 - (f * 1.6) % 420;
    rect(c, '#3c4030', tx, 146, 34, 14); rect(c, '#5c6044', tx, 144, 34, 3); for (let i = 3; i < 34; i += 7) rect(c, '#2c2c20', tx + i, 147, 1, 12);
    rect(c, '#4c5038', tx - 13, 148, 13, 12); rect(c, '#ffd8a0', tx - 11, 150, 6, 4); rect(c, '#fff0c0', tx - 14, 156, 2, 2);
    for (const w of [-7, 8, 25]) { oval(c, '#14101c', tx + w, 161, 4, 4); oval(c, '#6c5c5c', tx + w, 161, 1.5, 1.5); }
    for (let i = 0; i < 6; i++) person(c, 232 + ((f * 0.7 + i * 17) % 130), 167, 25, { coat: '#4c5438', legs: '#343828', hat: 'tin', hatCol: '#5c6440', dir: 1, light: 1, ph: (f + i * 2) % 8 / 8 * Math.PI * 2, line: null });
    c.restore();
  });
  A.image(A.bake('c27_k_room', W, H, kitchen));
  A.image(A.bake('c27_k_table', W, H, c => {
    radioSet(c, 160, 90);
    // the morning paper, a cup of coffee, a saucer and a heel of bread
    poly(c, '#e8dcc8', [[316, 204], [412, 196], [432, 232], [334, 242]]); rect(c, '#2c1c24', 332, 207, 60, 5);
    for (let i = 0; i < 6; i++) { stroke(c, '#8c7c78', [[337 + i * 2, 216 + i * 4], [372 + i * 2, 213 + i * 4]], 1); stroke(c, '#8c7c78', [[378 + i * 2, 212 + i * 4], [412 + i * 2, 209 + i * 4]], 1); }
    oval(c, '#1c0c1488', 290, 214, 26, 6); oval(c, '#e8dcd0', 296, 212, 20, 5); rect(c, '#e8dcd0', 283, 194, 26, 18); rect(c, '#a89490', 283, 194, 8, 18); rect(c, '#fff4e4', 304, 194, 3, 18); oval(c, '#fff4e4', 296, 194, 13, 4); oval(c, '#3c1c14', 296, 194, 11, 3); stroke(c, '#e8dcd0', curve([[309, 197], [317, 200], [309, 208]]), 2);
    blob(c, '#b4743c', curve([[428, 208], [440, 194], [464, 196], [468, 210]], true)); blob(c, '#f0cc90', curve([[456, 208], [460, 197], [468, 210]], true));
  }, { outline: '#1c0c18' }));
  const ears = [0, 1].map(v => A.bake('c27_k_listener' + v, W, H, c => put(c, listener(v), -6, 52)));
  const her = A.image(ears[0]);
  let now = 0;
  A.live((c, f) => {
    thread(c, f, 296, 192, { h: 48, w: 3.4, wind: -8, sway: 5, seed: 2, speed: 0.7, alpha: 0.75, light: [1, 0], cols: ['#8c7480', '#d0b8b0', '#fff4e4'] });
    glow(c, '#ffc868', 225, 180, 46, 14, 0.5 + 0.12 * Math.sin(f / 2));
    for (let i = 0; i < 3; i++) {                  // the announcer's voice
      const k = ((f + i * 5) % 15) / 15;
      if ((now / 1000 | 0) % 5 === 4) continue;
      c.globalAlpha = 0.6 * (1 - k);
      stroke(c, '#ffe0a8', curve([[292 + k * 26, 118 - k * 14], [304 + k * 34, 134], [292 + k * 26, 150 + k * 14]]), 2); c.globalAlpha = 1;
    }
    for (let i = 0; i < 26; i++) { const k = ((f * 0.15 + i * 9) % 60) / 60; c.globalAlpha = 0.5; rect(c, '#ffd8a8', 200 + (i * 47) % 230 - k * 30, 40 + (i * 31) % 120 + k * 20, 1, 1); c.globalAlpha = 1; }
    for (let i = 0; i < 3; i++) { const x = 250 + (f * 1.4 + i * 30) % 190, y = 40 + i * 9 + Math.sin(f / 5 + i) * 3, up = (f + i) % 4 < 2 ? -2 : 1; stroke(c, '#3c2444', [[x - 4, y + up], [x, y], [x + 4, y + up]], 1); }
  });
  return { tick(t) { now = t; her.setTexture(ears[(t % 3600) < 160 ? 1 : 0]); zoomTo(A, 1 + 0.1 * ease(t / 9000), 200, 130); } };
}

// ---------------------------------------------------------------- shot 2: the hills of Cuba

const FIRE = [214, 206];
const night = { glowCol: '#ff9c48', darkCol: '#101c34' };

// A beard for a person() of height h facing dir whose feet are at (x, y).
function beard(c, x, y, h, dir, col) {
  const s = h / 105, P = (u, v) => [x + dir * u * s, y + (v - 109) * s];
  blob(c, col, curve([P(-3, 30), P(3, 34), P(13, 34), P(15, 36), P(13, 46), P(6, 49), P(0, 44)], true));
  stroke(c, '#5c3420', [P(9, 36), P(10, 46)], 1);
}

// Sitting on a log or a crate: the upper body of a person, then bent legs.
function seated(c, x, y, h, o, face) {
  const s = h / 105, dir = o.dir, hip = y - 16 * s;
  const up = sheet(g => person(g, 80, 130, h, { ...night, ...o, line: null }), 160, 160);
  const cut = Math.round(130 - 38 * s);
  for (const [off, col] of [[-5, tone(o.legs, '#0c1024', 0.4)], [3, o.legs]]) {
    stroke(c, col, [[x + off * s * dir, hip], [x + dir * (28 + off) * s, hip - 8 * s]], 11 * s, 9 * s);
    stroke(c, col, [[x + dir * (28 + off) * s, hip - 8 * s], [x + dir * (34 + off) * s, y + 10 * s]], 9 * s, 7 * s);
    stroke(c, '#140c14', [[x + dir * (32 + off) * s, y + 12 * s], [x + dir * (42 + off) * s, y + 12 * s]], 6 * s);
  }
  c.drawImage(up, 0, 0, 160, cut, Math.round(x - 80), Math.round(hip - cut), 160, cut);
  if (face) beard(c, x, hip + 38 * s, h, dir, face);
}

function leaves(c, x, y, rx, ry, n, cols, seed) {
  const r = rnd(seed);
  for (let i = 0; i < n; i++) { const a = r() * 6.28, d = Math.sqrt(r()), px = x + Math.cos(a) * d * rx, py = y + Math.sin(a) * d * ry, k = py < y - ry * 0.3 ? 2 : py < y + ry * 0.2 ? 1 : 0; oval(c, cols[k], px, py, 3 + r() * 3, 1.5 + r() * 2); }
}

function palm(c, x, y, top, lean, rim) {
  const X = x + lean;
  const trunk = curve([[x, y], [x + lean * 0.3, (y + top) / 2], [X, top]]);
  stroke(c, '#1c1c24', trunk, 11, 6); stroke(c, rim, trunk.map(([a, b]) => [a + (lean > 0 ? 3 : -3), b]), 1);
  trunk.forEach(([a, b], i) => { if (i % 2) rect(c, '#0c0c14', a - 5, b, 10, 1); });
  for (const [dx, dy] of [[-54, 24], [-48, -6], [-22, -28], [14, -32], [46, -12], [56, 20], [-20, 16], [24, 18]]) {
    const pts = curve([[X, top], [X + dx * 0.55, top + dy - 9], [X + dx, top + dy + 7]]);
    stroke(c, '#0c201c', pts, 5, 1);
    pts.forEach(([a, b], i) => { if (i < 1) return; const d = 10 - 8 * i / pts.length; stroke(c, i % 2 ? '#142c24' : '#1c382c', [[a, b], [a - Math.sign(dx) * 3, b + d]], 2, 1); });
    stroke(c, rim, pts.slice(1, -2), 1);
  }
}

// The leader in the near right corner: a cap, a full beard, firelight on him.
function rebel(blink) {
  const T = tones('#a86c4c', '#4c2c3c', '#ffa860'), r = rnd(4);
  return bust((c, s) => {
    s(g => {
      poly(g, '#34402c', curve([[0, 220], [10, 160], [36, 128], [74, 114], [112, 114], [146, 130], [168, 160], [178, 220]], true));
      onto(g, () => {
        poly(g, '#1c2428', [[0, 110], [62, 110], [50, 160], [70, 220], [0, 220]]);
        for (let i = 0; i < 500; i++) rect(g, r() > 0.5 ? '#445038' : '#28322c', r() * 180, 114 + r() * 106, 2, 1);
        stroke(g, '#ff9448', curve([[124, 118], [152, 140], [170, 174], [176, 218]]), 3, 2);
        for (const x of [48, 122]) { rect(g, '#242c24', x, 164, 30, 22); rect(g, '#5c6844', x, 164, 30, 3); rect(g, '#c89c5c', x + 13, 168, 4, 4); }
        stroke(g, '#5c3c24', curve([[44, 126], [96, 170], [134, 220]]), 9); stroke(g, '#a86c3c', curve([[48, 124], [99, 168], [138, 220]]), 2);
      });
    });
    bigHead(c, s, { t: T, blink, look: [2, 1], iris: '#3c2014', brow: '#1c0c10', browW: 5, stern: 1, blush: 0.1, nose: 1 });
    fullBeard(c, s, { col: '#2c1818', hi: '#8c4c2c', lo: '#140c10', lip: '#8c4840', long: 6 });
    s(g => { poly(g, '#2c1818', curve([[60, 52], [72, 48], [76, 70], [68, 84], [58, 76]], true)); });
    s(g => {                                                   // a field cap
      poly(g, '#4c5434', curve([[52, 52], [56, 30], [76, 18], [108, 18], [122, 30], [124, 46], [96, 44], [70, 48]], true));
      onto(g, () => { poly(g, '#2c3424', [[46, 14], [76, 18], [70, 56], [46, 56]]); for (let i = 0; i < 90; i++) rect(g, i % 2 ? '#5c6440' : '#3c442c', 54 + r() * 68, 20 + r() * 28, 2, 1); stroke(g, '#e89448', curve([[104, 20], [120, 30], [124, 46]]), 3, 2); });
    });
    s(g => { poly(g, '#3c4428', curve([[86, 45], [104, 42], [132, 44], [144, 52], [140, 56], [116, 52], [90, 52]], true)); onto(g, () => stroke(g, '#e89448', curve([[110, 43], [132, 45], [144, 53]]), 2)); });
  });
}

export function sierra(A) {
  A.image(A.bake('c27_s_sky', W, H, c => {
    sky(c, { cols: ['#080c28', '#141c48', '#24345c', '#3c5874'], y1: 140, stars: 170, seed: 11, sun: { at: [92, 38], r: 12, col: '#e8ecd8', core: '#fffcec', reach: 7 }, clouds: [[120, 56, 0.9, 6, ['#141c40', '#283460', '#5c74a0'], [-0.6, -0.4]], [360, 34, 0.7, 12, ['#141c40', '#283460', '#5c74a0'], [-0.9, -0.2]]] });
    oval(c, '#c8d0c4', 88, 35, 4, 3); oval(c, '#c8d0c4', 96, 43, 3, 2);
    // three ridges of the Sierra Maestra, the moon on their left slopes
    for (const [pts, col, rim, n] of [
      [[[-10, 92], [60, 66], [130, 96], [206, 54], [262, 92], [330, 62], [404, 96], [490, 58]], '#243c5c', '#6c90b4', 0],
      [[[-10, 118], [70, 94], [150, 124], [236, 92], [320, 122], [410, 90], [490, 116]], '#183440', '#3c7074', 150],
      [[[-10, 146], [80, 124], [160, 150], [250, 128], [350, 148], [430, 124], [490, 136]], '#0e2830', '#2c5448', 260]]) {
      const line = curve(pts); poly(c, col, line.concat([[490, 200], [-10, 200]])); stroke(c, rim, line, 1);
      const r = rnd(n + 2); for (let i = 0; i < n; i++) { const p = line[r() * line.length | 0], d = 2 + r() * 26; oval(c, i % 3 ? tone(col, '#04101c', 0.3) : tone(col, rim, 0.4), p[0] + r() * 10 - 5, p[1] + d, 3 + r() * 3, 2 + r() * 2); }
    }
  }));
  A.live((c, f) => mist(c, f, { y: 136, h: 12, seed: 3, speed: 0.15, gap: 0.2, alpha: 0.5, cols: ['#24445c', '#44687c', '#7ca0ac'] }));
  A.image(A.bake('c27_s_camp', W, H, c => {
    for (let i = 0; i < 18; i++) leaves(c, i * 29, 160 + hash(i, 1) * 12, 26, 16, 90, ['#06140f', '#0c2018', '#183428'], i + 3);
    wash(c, ['#201c20', '#141418', '#0c0c14'], 176, H);
    const r = rnd(3);
    for (let i = 0; i < 700; i++) { const x = r() * W, y = 178 + r() * 92, d = Math.hypot((x - FIRE[0]) / 2.4, y - FIRE[1] - 8), k = Math.max(0, 1 - d / 70); rect(c, tone(['#2c2c20', '#3c2c1c', '#1c2418'][i % 3], '#e87c34', k * 0.8), x, y, 2 + r() * 4, 1); }
    palm(c, 30, 204, 74, 26, '#4c6c84'); palm(c, 456, 190, 66, -24, '#c86c38'); palm(c, 398, 180, 100, -10, '#8c4c34');
    // a palm-thatch shelter with a hammock, behind the fire on the right
    poly(c, '#241c18', [[300, 132], [352, 112], [412, 134], [406, 140], [352, 122], [304, 140]]);
    for (let i = 0; i < 70; i++) { const x = 302 + i * 1.6, top = 134 - Math.max(0, 52 - Math.abs(x - 354)) * 0.4; stroke(c, i % 3 ? '#3c2c1c' : '#8c5c30', [[x, top], [x - 2 + hash(i, 4) * 4, top + 9 + hash(i, 5) * 5]], 1); }
    for (const x of [308, 402]) { rect(c, '#1c1414', x, 134, 4, 58); rect(c, '#8c4c2c', x, 134, 1, 58); }
    stroke(c, '#6c4c34', curve([[310, 150], [355, 172], [402, 150]]), 5); stroke(c, '#c87c44', curve([[310, 148], [355, 168], [402, 148]]), 1);
    // rifles stacked against each other
    for (const [a, b] of [[94, 118], [118, 96], [106, 108]]) { stroke(c, '#1c1014', [[a, 196], [b, 150]], 2); stroke(c, '#c86c34', [[a + 1, 196], [b + 1, 150]], 1); stroke(c, '#4c2c1c', [[a, 196], [a + (b - a) * 0.2, 187]], 4); }
    for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28; oval(c, '#342c30', FIRE[0] + Math.cos(a) * 20, FIRE[1] + 2 + Math.sin(a) * 6, 5, 3.4); oval(c, '#c8703c', FIRE[0] + Math.cos(a) * 18, FIRE[1] + 1 + Math.sin(a) * 5, 2.6, 1.6); }
  }, { outline: '#04060a' }));
  A.live((c, f) => {
    const fl = 1 + Math.sin(f * 1.7) * 0.07 + ((f * 7) % 5) * 0.012;
    glow(c, '#ff8c30', FIRE[0], FIRE[1] + 4, 150 * fl, 44 * fl, 0.55); glow(c, '#ffb850', FIRE[0], FIRE[1] - 8, 56 * fl, 36 * fl, 0.7);
  });
  A.image(A.bake('c27_s_men', W, H, c => {
    for (const [x, y] of [[128, 212], [304, 212], [178, 190]]) { stroke(c, '#2c1c18', [[x - 22, y], [x + 22, y - 2]], 13); oval(c, '#8c5c38', x + (x < FIRE[0] ? 22 : -22), y - 1, 4, 6); }
    person(c, 262, 196, 66, { ...night, view: 'side', dir: -1, light: -1, coat: '#4c5838', legs: '#2c342c', skin: '#8c5438', hat: 'straw', hatCol: '#a88c50', arm: 'carry' }); beard(c, 262, 196, 66, -1, '#241414');
    seated(c, 162, 190, 70, { dir: 1, light: 1, coat: '#3c4c30', legs: '#28302c', skin: '#a0684c', hat: 'cap', hatCol: '#3c442c', arm: 'down' }, '#2c1c14');
    seated(c, 122, 206, 82, { dir: 1, light: 1, coat: '#4c5434', legs: '#2c3428', skin: '#8c5840', hat: 'cap', hatCol: '#242820', arm: 'carry' }, '#1c1010');
    seated(c, 312, 206, 82, { dir: -1, light: -1, coat: '#5c5c3c', legs: '#343828', skin: '#b07450', hair: '#3c2014', arm: 'carry', hat: 'cap', hatCol: '#4c5030' }, '#4c2c18');
  }, { outline: '#06080c' }));
  const chief = [0, 1].map(v => A.bake('c27_s_chief' + v, W, H, c => put(c, rebel(v), 326, 62, 1, true)));
  const him = A.image(chief[0]);
  A.live((c, f) => {
    plume(c, f, FIRE[0], FIRE[1] - 24, { h: 120, r0: 3, r1: 13, wind: 34, n: 16, life: 100, light: [-0.1, 1], cols: ['#121a24', '#232c38', '#3e4450', '#6a6060'], glow: ['#6c2c18', '#d86424', '#ffb850'], heat: 0.8, reach: 0.35, fade: 0.4 });
    fire(c, f, FIRE[0], FIRE[1] + 3, { w: 30, h: 32, seed: 2, sparks: 0, wind: 2 });
    for (let i = 0; i < 16; i++) { const k = ((f * 1.3 + i * 9) % 40) / 40; if (k < 0.9) rect(c, i % 3 ? '#ffc060' : '#fff0c0', FIRE[0] + Math.sin(i * 2 + k * 6) * 14 * k, FIRE[1] - 16 - k * 100, 1, 1); }
    for (let i = 0; i < 16; i++) if ((f + i * 5) % 18 < 9) rect(c, '#d8f08a', (i * 61 + Math.sin(f / 6 + i) * 8) % 320, 148 + (i * 13) % 30 + Math.sin(f / 4 + i) * 3, 1, 1);
  });
  return { tick(t) { him.setTexture(chief[(t % 4100) > 3940 ? 1 : 0]); zoomTo(A, 1.12 - 0.08 * ease(t / 8000), 230, 170); } };
}

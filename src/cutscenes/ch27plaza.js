// Chapter 27, the plaza shots: a bare wall in Mexico City where the rift opens,
// the same wall painted at dusk, and the rift closing over it. Facts: Stearns
// 8th ed. (the muralists Rivera and Orozco: public buildings, the Indian past,
// Christian symbols, socialist ideas). Original art, painted in code.

import { rect, poly, oval, blob, curve, stroke, onto, outline, rnd, wash } from '../core/anime.js';
import { W, H, ease, zoomTo, riftTear, heroParty } from './kit.js';
import { tone, hash, sheet, camera, glow, sky, frontWall, ribbedDome, columns, paving, water, clothFlag, flagPole, person } from './scenery.js';
import { tones, sheetOf, bigHead, strands, fullBeard } from './closeup.js';

const WALL = { x: 188, y: 34, w: 276, h: 156 }, SHOT_RIFT = [340, 78];

function bust(paint) {
  const k = sheet(g => paint(g, sheetOf(g, 180, 220)), 180, 220);
  outline(k.getContext('2d'), 180, 220, '#1c0c1c');
  return k;
}
export function put(c, k, x, y, s = 1, flip = false) {
  c.save(); c.imageSmoothingEnabled = false; c.translate(x + (flip ? k.width * s : 0), y); c.scale(flip ? -s : s, s); c.drawImage(k, 0, 0); c.restore();
}

// A face for the close-ups and for the painting. o: skin tones, shirt, hat, beard.
export function face({ T, shirt = '#d8c8b0', hat = 'straw', hair = '#241418', tash = false, woman = false, blink = 0, old = 0, look = [1.8, -1] }) {
  const r = rnd(12);
  return bust((c, s) => {
    if (woman) s(g => poly(g, hair, curve([[58, 46], [90, 30], [118, 42], [104, 52], [76, 72], [78, 116], [86, 150], [54, 156], [44, 100]], true)));
    s(g => {
      poly(g, shirt, curve([[2, 220], [14, 156], [42, 124], [74, 112], [114, 112], [146, 128], [166, 162], [178, 220]], true));
      onto(g, () => {
        poly(g, tone(shirt, '#2c1434', 0.4), [[0, 108], [60, 108], [46, 164], [62, 220], [0, 220]]);
        for (let i = 0; i < 500; i++) rect(g, tone(shirt, r() > 0.5 ? '#ffe8c8' : '#3c1c34', 0.18), r() * 180, 112 + r() * 108, 2, 1);
        stroke(g, '#ffc080', curve([[128, 117], [154, 144], [170, 216]]), 3, 2);
        stroke(g, tone(shirt, '#2c1434', 0.35), curve([[96, 122], [100, 170], [96, 220]]), 2);
      });
    });
    bigHead(c, s, { t: T, blink, look, iris: '#3c2418', brow: '#241014', browW: woman ? 3 : 5, jaw: woman ? 'soft' : 'strong', old, lash: woman ? 1 : 0, mood: 'grave', blush: 0.14, earring: woman ? '#f4c868' : null });
    if (tash) s(g => { poly(g, hair, curve([[86, 108], [90, 99], [106, 93], [120, 98], [126, 108], [116, 102], [106, 99], [96, 102]], true)); onto(g, () => strands(g, ['#8c5c48'], [[[106, 95], [96, 98], [90, 105]], [[108, 95], [118, 98], [124, 105]]], 1, 1)); });
    s(g => { poly(g, hair, curve([[58, 56], [68, 40], [96, 34], [118, 44], [96, 48], [76, 54], [74, 72], [70, 88], [60, 70]], true)); onto(g, () => strands(g, ['#7c5460', '#140810'], [[[110, 42], [86, 42], [70, 56]], [[94, 38], [72, 48], [66, 72]]], 1, 1)); });
    if (hat === 'straw') s(g => {
      oval(g, '#c89c58', 94, 46, 74, 12); oval(g, '#e8c478', 100, 43, 62, 8);
      poly(g, '#d4ac64', curve([[62, 46], [66, 16], [88, 4], [112, 8], [124, 46], [94, 50]], true));
      onto(g, () => { for (let i = 0; i < 220; i++) rect(g, i % 2 ? '#f4d890' : '#9c7440', 24 + r() * 142, 6 + r() * 52, 3, 1); poly(g, '#8c3430', [[58, 32], [128, 32], [128, 40], [58, 40]]); });
    });
    if (hat === 'felt') s(g => {
      oval(g, '#3c2c3c', 94, 46, 58, 9);
      poly(g, '#4c3848', curve([[64, 46], [66, 18], [86, 12], [96, 18], [110, 12], [122, 22], [124, 46], [94, 50]], true));
      onto(g, () => { poly(g, '#2c1c2c', [[56, 8], [80, 8], [72, 52], [56, 52]]); stroke(g, '#e89c64', curve([[110, 14], [122, 24], [123, 44]]), 3, 2); poly(g, '#8c5c3c', [[58, 34], [130, 34], [130, 41], [58, 41]]); });
    });
  });
}

const MEX = tones('#b07450', '#70403c', '#e8a870');

// ---------------------------------------------------------------- the square

function arches(c, x0, x1, base, rows, h, col, trim, dark) {
  for (let j = 0; j < rows; j++) {
    const y = base - (j + 1) * h;
    for (let x = x0 + 6; x < x1 - 12; x += 19) {
      oval(c, trim, x + 6, y + 10, 8, 8); rect(c, trim, x - 2, y + 10, 16, h - 14);
      oval(c, dark, x + 6, y + 11, 5.5, 5.5); rect(c, dark, x + 1, y + 11, 11, h - 17);
      rect(c, tone(dark, '#a8c0e0', 0.35), x + 1, y + 11, 4, h - 17); rect(c, tone(trim, '#2c1028', 0.3), x + 6, y + 8, 1, h - 14); rect(c, trim, x - 3, y + h - 5, 18, 3); rect(c, tone(col, '#1c0820', 0.4), x - 3, y + h - 2, 18, 2);
    }
    rect(c, trim, x0, y, x1 - x0, 2); rect(c, tone(col, '#1c0820', 0.4), x0, y + 2, x1 - x0, 2);
  }
}

// dusk: false is a clear morning, true is evening with the lamps lit.
function square(c, dusk) {
  const K = dusk
    ? { sky: ['#24245c', '#54447c', '#a45c80', '#e8886c', '#ffc884'], cl: ['#54346c', '#b4607c', '#ffac80'], stone: '#a87480', red: '#8c3c48', trim: '#dca484', haze: '#a86484', ground: ['#c4847c', '#90606c', '#64445c', '#3c2c48', '#281c38'] }
    : { sky: ['#3c78bc', '#6ca4d4', '#a4cce0', '#e8e4cc', '#fce8bc'], cl: ['#8ca4cc', '#e4e4ec', '#fffcf0'], stone: '#d0ac8c', red: '#a84c3c', trim: '#f0d8b0', haze: '#b4bccc', ground: ['#ecd0a4', '#cca884', '#a8846c', '#806458', '#5c4848'] };
  const d = (t, k = 0.4) => tone(t, '#2c1438', k);
  sky(c, { cols: K.sky, y1: 150, stars: dusk ? 30 : 0, seed: 7, clouds: [[64, 32, 1.1, 5, K.cl, [-0.8, -0.3]], [236, 20, 0.7, 14, K.cl, [-0.8, -0.3]], [420, 26, 1.2, 9, K.cl, [-0.8, -0.3]]] });
  // the mountains round the valley, and a snow peak
  poly(c, K.haze, [[0, 120], [44, 96], [92, 110], [150, 70], [166, 68], [224, 112], [300, 98], [380, 116], [480, 92], [480, 150], [0, 150]]);
  poly(c, dusk ? '#ffc0a8' : '#fcf8f4', [[134, 82], [150, 70], [166, 68], [186, 83], [174, 80], [166, 87], [156, 78], [148, 86], [144, 78]]);
  // the cathedral: two bell towers, a dome, a carved front
  rect(c, K.stone, 66, 82, 118, 76); rect(c, d(K.stone, 0.3), 158, 82, 26, 76);
  ribbedDome(c, 125, 80, 24, 25, [d('#c87848', 0.6), d('#c87848', 0.35), '#c87848', '#e8a060', '#ffd498'], [-0.7, -0.5], 9); rect(c, K.trim, 121, 46, 9, 11); poly(c, K.stone, [[120, 46], [125, 39], [131, 46]]); rect(c, K.trim, 125, 30, 1, 10); rect(c, K.trim, 122, 33, 7, 1);
  for (const x of [66, 158]) {
    rect(c, K.stone, x, 46, 26, 40); rect(c, d(K.stone, 0.35), x + 18, 46, 8, 40);
    for (const y of [46, 66, 86]) { rect(c, K.trim, x - 2, y, 30, 3); rect(c, d(K.stone, 0.5), x - 2, y + 3, 30, 1); }
    for (const dx of [5, 15]) { oval(c, '#341c34', x + dx + 3, 55, 3, 4); rect(c, '#341c34', x + dx, 55, 6, 10); oval(c, '#c8943c', x + dx + 3, 59, 2, 3); }
    rect(c, K.stone, x + 5, 32, 16, 14); oval(c, '#341c34', x + 13, 39, 3, 5); ribbedDome(c, x + 13, 32, 9, 11, [d(K.stone, 0.5), d(K.stone, 0.2), K.stone, K.trim], [-0.7, -0.4], 5); rect(c, K.trim, x + 13, 13, 1, 9); rect(c, K.trim, x + 11, 15, 5, 1);
  }
  columns(c, 96, 154, 108, 156, 6, [d(K.stone, 0.45), d(K.stone, 0.2), K.stone, K.trim], -1); rect(c, K.trim, 92, 105, 66, 4);
  poly(c, K.stone, [[96, 105], [125, 90], [154, 105]]); stroke(c, K.trim, [[94, 105], [125, 89], [156, 105]], 2); oval(c, '#341c34', 125, 99, 4, 4);
  poly(c, '#341c34', curve([[115, 156], [115, 128], [125, 118], [135, 128], [135, 156]])); rect(c, '#8c5c34', 124, 124, 2, 32);
  // the government palace: dark red volcanic stone and rows of arched windows
  for (const [x0, x1, top] of [[-10, 60, 88], [184, 490, 78]]) {
    rect(c, K.red, x0, top, x1 - x0, 82 + 78 - top);
    const r = rnd(x0 + 40); for (let i = 0; i < (x1 - x0) * 5; i++) rect(c, r() > 0.5 ? tone(K.red, '#ffb888', 0.2) : d(K.red, 0.3), x0 + r() * (x1 - x0), top + r() * (160 - top), 3, 2);
    rect(c, K.trim, x0, top - 3, x1 - x0, 4); for (let x = x0 + 3; x < x1; x += 11) { rect(c, K.red, x, top - 9, 6, 6); rect(c, K.trim, x, top - 9, 6, 1); }
    arches(c, x0, x1, 156, 2, 34, K.red, K.trim, '#341c3c');
  }
  paving(c, camera(230, 140), 156, K.ground, { line: '#4c3044', light: '#ffe4bc', seed: 8, specks: 900 });
  c.globalAlpha = 0.25; poly(c, '#2c1438', [[184, 160], [480, 158], [480, 178], [230, 182]]); c.globalAlpha = 1;          // the wall's shadow
}

// A stone fountain. The water in it is painted live, over this rim.
const POOL = { x: 62, y: 190, rx: 56, ry: 11 };
function basin(c, dusk) {
  const s = dusk ? '#b4807c' : '#e0c4a0', { x, y, rx, ry } = POOL;
  oval(c, '#2c143866', x + 14, y + 12, rx + 8, ry); oval(c, tone(s, '#2c1438', 0.35), x, y + 8, rx + 5, ry + 2); rect(c, tone(s, '#2c1438', 0.35), x - rx - 5, y, rx * 2 + 10, 8);
  oval(c, s, x, y, rx + 5, ry + 2); oval(c, '#54485c', x, y, rx, ry);
  for (let i = -4; i <= 4; i++) rect(c, tone(s, '#2c1438', 0.55), x + i * 13, y + 9 + (4 - Math.abs(i)), 1, 9);
  rect(c, tone(s, '#2c1438', 0.2), x - 5, y - 34, 10, 34); rect(c, s, x - 5, y - 34, 4, 34); oval(c, tone(s, '#2c1438', 0.2), x, y - 34, 20, 5); oval(c, s, x - 2, y - 36, 18, 3); rect(c, s, x - 2, y - 46, 4, 10);
}
function splash(c, f, src, dusk) {
  const { x, y, rx, ry } = POOL;
  c.save(); c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.clip();
  water(c, f, src, { y0: y - ry, y1: y + ry, tint: dusk ? '#5c3c6c' : '#5c8cac', strength: 0.3, squash: 3, sway: 2, lines: '#fff0d0', x0: x - rx, x1: x + rx }); c.restore();
  for (let i = 0; i < 22; i++) { const k = ((f * 0.9 + i * 5) % 16) / 16, d = i % 2 ? 1 : -1; rect(c, i % 3 ? '#d8ecf8' : '#ffffff', x + d * k * (10 + i % 5 * 3), y - 46 + k * k * 46, 1, 2); }
}

function jacaranda(c, x, y, s, seed) {
  stroke(c, '#3c2430', curve([[x, y], [x - 5 * s, y - 34 * s], [x + 5 * s, y - 60 * s]]), 8 * s, 3 * s);
  stroke(c, '#3c2430', curve([[x - 3 * s, y - 36 * s], [x - 14 * s, y - 52 * s], [x - 28 * s, y - 56 * s]]), 4 * s, 1);
  stroke(c, '#c8845c', curve([[x - 3 * s, y], [x - 8 * s, y - 34 * s]]), 1);
  const r = rnd(seed);
  for (let i = 0; i < 220; i++) {
    const a = r() * 6.28, d = Math.sqrt(r()) * 34 * s, px = x + Math.cos(a) * d * 1.3, py = y - 64 * s + Math.sin(a) * d * 0.72, lit = px - x + (py - (y - 64 * s)) < -14 ? 2 : Math.sin(a) > 0.3 ? 0 : 1;
    oval(c, [['#4c2c78', '#5c3c8c'], ['#7c58b4', '#8c68c4'], ['#b494e0', '#d4b8f4']][lit][i % 2], px, py, 3.4 * s, 2.4 * s);
  }
}

// ---------------------------------------------------------------- the wall

// The painting: the Indian past, the land, work, school and faith, one crowded story.
function mural(c, X, Y, w, h) {
  c.save(); c.beginPath(); c.rect(X, Y, w, h); c.clip(); c.translate(X, Y);
  wash(c, ['#8c2c34', '#c8502c', '#e8903c', '#fcc860'], 0, 90, 0, w);
  const cx = w / 2;
  for (let i = 0; i < 22; i++) { const a = Math.PI + i / 21 * Math.PI; poly(c, i % 2 ? '#f4b048' : '#d8682c', [[cx, 66], [cx + Math.cos(a - 0.06) * 180, 66 + Math.sin(a - 0.06) * 180], [cx + Math.cos(a + 0.06) * 180, 66 + Math.sin(a + 0.06) * 180]]); }
  oval(c, '#ffe488', cx, 66, 44, 44); oval(c, '#fff4bc', cx, 66, 34, 34);
  // left: the volcano and a stepped pyramid with its stair
  poly(c, '#4c5484', [[-4, 76], [30, 26], [40, 24], [84, 76]]); poly(c, '#f0ecf4', [[21, 40], [30, 26], [40, 24], [52, 40], [44, 37], [38, 43], [32, 36], [28, 43]]);
  for (let i = 0; i < 5; i++) { const y = 74 - i * 9, x0 = 30 + i * 8, x1 = 114 - i * 8; rect(c, '#b4784c', x0, y - 9, x1 - x0, 9); rect(c, '#e8b470', x0, y - 9, x1 - x0, 2); rect(c, '#744434', x1 - 8, y - 7, 8, 7); }
  poly(c, '#f0c488', [[62, 74], [68, 29], [76, 29], [82, 74]]); for (let y = 32; y < 74; y += 4) rect(c, '#9c6444', 62, y, 20, 1); rect(c, '#8c3c30', 66, 20, 12, 9); rect(c, '#341820', 70, 23, 4, 6);
  // right: factory sheds, chimneys and a great wheel of industry
  rect(c, '#5c5c74', 188, 46, 90, 30); for (let x = 188; x < 276; x += 18) poly(c, '#7c7c94', [[x, 46], [x + 18, 32], [x + 18, 46]]);
  for (const x of [196, 222, 252]) { rect(c, '#8c3c34', x, 10, 8, 38); rect(c, '#b4584c', x, 10, 3, 38); rect(c, '#341820', x - 1, 8, 10, 3); for (let i = 0; i < 4; i++) oval(c, i % 2 ? '#d8b4a4' : '#b49090', x + 8 + i * 7, 6 - i % 2 * 3, 6 + i, 5); }
  for (let x = 194; x < 272; x += 10) rect(c, '#ffd070', x, 54, 5, 8);
  for (let i = 0; i < 14; i++) { const a = i / 14 * 6.28; rect(c, '#3c2c44', 250 + Math.cos(a) * 24 - 3, 76 + Math.sin(a) * 24 - 3, 6, 6); }
  oval(c, '#3c2c44', 250, 76, 22, 22); oval(c, '#8c7c94', 250, 76, 16, 16); oval(c, '#3c2c44', 250, 76, 6, 6); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28; stroke(c, '#3c2c44', [[250, 76], [250 + Math.cos(a) * 17, 76 + Math.sin(a) * 17]], 3); }
  // rolling fields of maize
  poly(c, '#5c7c34', curve([[-4, 78], [50, 68], [100, 82], [180, 70], [280, 84]]).concat([[280, h], [-4, h]]));
  for (let i = 0; i < 12; i++) stroke(c, i % 2 ? '#3c5c2c' : '#8c9c44', curve([[-4, 82 + i * 7], [cx, 74 + i * 8], [w + 4, 86 + i * 6]]), 2);
  // red banners lifted over the crowd
  for (const [x, y, fw] of [[88, 46, 34], [196, 52, 30]]) { rect(c, '#3c2014', x, y - 4, 2, 60); poly(c, '#c82c30', curve([[x + 2, y], [x + fw / 2, y - 6], [x + fw, y + 2], [x + fw - 4, y + 18], [x + fw / 2, y + 12], [x + 2, y + 18]], true)); stroke(c, '#ff6c50', curve([[x + 4, y + 2], [x + fw / 2, y - 3], [x + fw - 2, y + 4]]), 2); }
  // faith: a cross with rays, and a dove
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28; stroke(c, '#fff4c8', [[160 + Math.cos(a) * 9, 24 + Math.sin(a) * 9], [160 + Math.cos(a) * 17, 24 + Math.sin(a) * 17]], 1); }
  rect(c, '#5c2c24', 156, 8, 8, 40); rect(c, '#5c2c24', 147, 18, 26, 8); rect(c, '#e8a060', 156, 8, 2, 40); rect(c, '#e8a060', 147, 18, 26, 2);
  blob(c, '#fcfcf4', [[100, 20], [110, 15], [118, 6], [120, 18], [132, 16], [122, 24], [108, 25]]);
  // the back rank of the crowd, shoulder to shoulder
  const COAT = ['#e8dcc4', '#c4472e', '#3c6c9c', '#d89c3c', '#4c7c54', '#8c4c74', '#c87c4c'], SKIN = ['#b47450', '#8c5038', '#c8906c', '#a0603c'];
  const rank = (y, size, step, seed, x0, x1) => { for (let x = x0, i = 0; x < x1; x += step, i++) { const n = k => hash(i, k, seed), woman = n(1) > 0.6; person(c, x + n(2) * 4, y + n(3) * 3, size * (0.9 + n(4) * 0.18), { view: n(5) > 0.5 ? 'front' : 'side', dir: x < cx ? 1 : -1, light: x < cx ? 1 : -1, coat: COAT[(i + seed) % 7], legs: woman ? COAT[(i + 3) % 7] : '#e0d4bc', gown: woman, skin: SKIN[(i + seed) % 4], hair: '#1c0c10', hat: woman ? 'none' : n(6) > 0.35 ? 'straw' : 'none', hatCol: '#e0c070', arm: n(7) > 0.8 ? 'up' : n(7) > 0.6 ? 'carry' : 'down', ph: i }); } };
  rank(106, 40, 17, 3, 6, 110); rank(106, 40, 17, 5, 176, 272);
  // in the middle, far larger than the rest: a farmer and a mother, painted like giants
  put(c, face({ T: MEX, shirt: '#e8dcc4', tash: true, look: [2, 0] }), 68, 46, 0.56);
  put(c, face({ T: tones('#c08058', '#7c443c', '#f0b47c'), shirt: '#3c6c9c', woman: true, hat: 'none' }), 132, 52, 0.52, true);
  // maize held up between them
  for (const [x, y] of [[138, 90], [148, 84]]) { stroke(c, '#3c6c2c', [[x, 156], [x, y]], 3); for (let k = 0; k < 6; k++) { oval(c, '#f4c438', x - 2, y + k * 4, 3, 2.4); oval(c, '#ffe478', x + 2, y + k * 4 + 1, 3, 2.4); } stroke(c, '#7ca43c', curve([[x, y + 34], [x - 11, y + 20], [x - 10, y + 6]]), 3, 1); }
  // the front rank: a teacher with her book and the children listening
  rank(164, 56, 24, 1, 10, 70);
  person(c, 226, 162, 72, { view: 'side', dir: 1, light: -1, coat: '#f0e4cc', gown: true, legs: '#8c3c40', skin: '#c8906c', hair: '#1c0c10', arm: 'carry', hold: (g, x, y) => { poly(g, '#fff8e8', [[x - 2, y - 8], [x + 8, y - 11], [x + 8, y + 1], [x - 2, y + 4]]); rect(g, '#8c3028', x - 3, y - 8, 2, 12); } });
  for (const [x, col, i] of [[248, '#d8503a', 0], [264, '#e8b848', 1]]) person(c, x, 164, 38, { view: 'side', dir: -1, light: -1, coat: col, legs: '#e8dcc4', skin: SKIN[i], hair: '#1c0c10' });
  // the grain of the plaster, and the light falling across it
  for (let i = 0; i < 1500; i++) rect(c, i % 2 ? '#fff0d022' : '#3c142822', hash(i, 1, 9) * w, hash(i, 2, 9) * h, 2, 1);
  c.restore();
}

// The wall itself: a stone frame and a cornice, bare or painted.
function theWall(c, painted) {
  const { x, y, w, h } = WALL;
  c.globalAlpha = 0.4; rect(c, '#2c1438', x + 8, y + 8, w, h); c.globalAlpha = 1;
  rect(c, '#c4a488', x - 7, y - 7, w + 14, h + 12); rect(c, '#f4dcb4', x - 7, y - 7, w + 14, 2); rect(c, '#f4dcb4', x - 7, y - 7, 2, h + 12); rect(c, '#745464', x + w + 2, y - 5, 5, h + 10);
  rect(c, '#e0c4a0', x - 11, y - 13, w + 22, 6); rect(c, '#fff0cc', x - 11, y - 13, w + 22, 1); rect(c, '#946c6c', x - 11, y - 7, w + 22, 2);
  if (painted) { mural(c, x, y, w, h - 3); return; }
  rect(c, '#ecdcc0', x, y, w, h);
  const r = rnd(6);
  for (let i = 0; i < 1400; i++) rect(c, r() > 0.5 ? '#f8ecd0' : '#d8c4a8', x + r() * w, y + r() * h, 2 + r() * 3, 1);
  // the first chalk lines: a sun, hills, two heads
  for (const pts of [[[20, 80], [70, 58], [130, 80], [200, 64], [270, 86]], [[104, 74], [110, 44], [138, 30], [166, 44], [172, 74]], [[84, 100], [96, 74], [118, 78], [122, 108], [104, 122], [86, 110]], [[150, 104], [162, 80], [186, 82], [192, 110], [174, 126], [154, 116]], [[18, 76], [44, 34], [72, 74]]]) stroke(c, '#a8908c', curve(pts.map(([a, b]) => [x + a, y + b])), 1);
}

// A wooden scaffold with planks, a ladder, sacks and pots.
function scaffold(c) {
  const wood = '#8c5c38', lit = '#dca068', dark = '#4c2c28';
  c.globalAlpha = 0.3; for (const x of [216, 308, 436]) rect(c, '#2c1438', x + 14, 44, 5, 146); rect(c, '#2c1438', 206, 104, 250, 5); c.globalAlpha = 1;
  for (const x of [206, 298, 426]) { rect(c, wood, x, 36, 5, 166); rect(c, lit, x, 36, 2, 166); rect(c, dark, x + 4, 36, 1, 166); }
  for (const y of [94, 146]) { rect(c, lit, 196, y, 248, 3); rect(c, wood, 196, y + 3, 248, 4); rect(c, dark, 196, y + 7, 248, 2); for (let x = 210; x < 440; x += 34) rect(c, dark, x, y, 1, 7); }
  stroke(c, wood, [[211, 146], [298, 100]], 2); stroke(c, wood, [[303, 146], [426, 100]], 2);
  for (const x of [252, 270]) stroke(c, dark, [[x, 202], [x + 16, 94]], 3); for (let i = 1; i < 9; i++) rect(c, lit, 254 + i * 2, 202 - i * 12, 17, 2);
  for (const [x, col] of [[228, '#d8503a'], [244, '#f0c048'], [330, '#3a9a6a'], [348, '#4a7ad8'], [388, '#d8503a']]) { rect(c, '#6c6474', x, 84, 12, 10); rect(c, '#b4aab8', x, 84, 3, 10); oval(c, col, x + 6, 84, 6, 2); rect(c, col, x + 7, 85, 3, 6); }
}

function lampPost(c, x, foot) {
  rect(c, '#1c1428', x - 1, foot - 92, 3, 92); rect(c, '#e8a468', x + 1, foot - 92, 1, 92); rect(c, '#1c1428', x - 5, foot - 4, 11, 4);
  stroke(c, '#1c1428', curve([[x - 8, foot - 90], [x, foot - 100], [x + 8, foot - 90]]), 1);
  for (const d of [-8, 8]) { poly(c, '#1c1428', [[x + d - 4, foot - 91], [x + d + 4, foot - 91], [x + d, foot - 97]]); rect(c, '#ffe4a0', x + d - 3, foot - 90, 6, 9); rect(c, '#fffcec', x + d - 1, foot - 88, 2, 5); rect(c, '#1c1428', x + d - 4, foot - 81, 8, 2); }
}

// Strings of cut paper, fluttering.
function papel(c, f, x0, y0, x1, y1, sag, seed) {
  const cols = ['#e0487c', '#f4a828', '#38a878', '#4878d8', '#a858c8', '#f4ecdc'], at = k => [x0 + (x1 - x0) * k, y0 + (y1 - y0) * k + sag * 4 * k * (1 - k)];
  stroke(c, '#2c1c2c', [...Array(25)].map((_, i) => at(i / 24)), 1);
  for (let i = 0; i < 18; i++) {
    const [x, y] = at((i + 0.3) / 18), sw = Math.round(Math.sin(f / 3 + i * 0.9 + seed) * 2), col = cols[(i + seed) % 6];
    poly(c, col, [[x, y], [x + 10, y], [x + 10 + sw, y + 11], [x + 5 + sw, y + 8], [x + sw, y + 11]]);
    rect(c, '#2c1c2c', x + 2 + sw / 2, y + 3, 2, 2); rect(c, '#2c1c2c', x + 6 + sw / 2, y + 3, 2, 2); rect(c, tone(col, '#ffffff', 0.4), x, y, 10, 1);
  }
}

function petals(c, f) {
  for (let i = 0; i < 26; i++) { const k = ((f * 0.5 + i * 11) % 60) / 60; rect(c, i % 2 ? '#b89ce0' : '#9a7ad0', 470 + Math.sin(i * 3 + f / 8) * 20 - k * 200 + (i * 17) % 50, 100 + k * 140 + (i % 4) * 4, 2, 1); }
}
function pigeons(c, f) {
  for (let i = 0; i < 7; i++) { const x = (f * 1.4 + i * 23 + (i % 3) * 40) % 560 - 40, y = 26 + (i % 4) * 8 + Math.sin(f / 5 + i) * 4, up = (f + i * 2) % 4 < 2 ? -3 : 2; stroke(c, '#4c3c5c', [[x - 5, y + up], [x, y], [x + 5, y + up]], 1); rect(c, '#4c3c5c', x - 1, y, 3, 2); }
}

// ---------------------------------------------------------------- shot 3: the blank wall

export function blank(A) {
  A.image(A.bake('c27_p_day', W, H, c => { square(c, false); theWall(c, false); scaffold(c); basin(c, false); }, { outline: '#2c142c' }));
  const mirror = sheet(c => { square(c, false); });
  A.live((c, f) => { pigeons(c, f); splash(c, f, mirror, false); });
  // the muralist, close to us, looking up at all that empty wall
  const eyes = [0, 1].map(v => A.bake('c27_p_painter' + v, W, H, c => {
    jacaranda(c, 468, 232, 1.5, 7);
    put(c, face({ T: MEX, shirt: '#5c6c8c', hat: 'felt', tash: true, blink: v, look: [2.2, -2] }), -34, 62);
    stroke(c, '#8c5c34', [[126, 222], [150, 156]], 3); rect(c, '#c8b4a4', 147, 150, 7, 8); rect(c, '#d8503a', 148, 143, 6, 8); oval(c, '#b47450', 130, 208, 8, 9);
  }, { outline: '#1c0c1c' }));
  const him = A.image(eyes[0]);
  let now = 0, cut = null, party = null;
  A.live((c, f) => { petals(c, f); if (cut !== null) riftTear(c, f, SHOT_RIFT[0], SHOT_RIFT[1], ease((now - cut) / 900)); });
  return {
    tick(t, say) {
      now = t; him.setTexture(eyes[(t % 3800) > 3640 ? 1 : 0]);
      if (say && say.line >= 1 && cut === null) { cut = t; A.scene.cameras.main.shake(400, 0.008); }
      if (cut !== null && !party && t - cut > 600) party = heroParty(A, { light: '#f0e0ff', land: t + 200 });
      if (party) party.tick(t);
      zoomTo(A, cut === null ? 1.03 + 0.07 * ease(t / 6000) : 1.1 - 0.1 * ease((t - cut) / 1200), 300, 140);
    }
  };
}

// ---------------------------------------------------------------- shot 4: the finished wall

const FOLK = ['#c4572e', '#3a6a8a', '#e8dcc4', '#7a4a8a', '#4c7c4c', '#d8a048', '#44405c', '#a83c48'];
function folk(c, i, x, y, h, seed, o = {}) {
  const n = k => hash(i, k, seed), woman = n(1) > 0.5, dir = x < 326 ? 1 : -1;
  c.globalAlpha = 0.35; oval(c, '#1c0c28', x - dir * 4, y, h * 0.22, h * 0.045); c.globalAlpha = 1;
  person(c, x, y, h, { view: n(2) > 0.93 ? 'back' : 'side', dir, light: -1, glowCol: '#ffc070', darkCol: '#2c1848', coat: FOLK[(i * 3 + seed) % 8], legs: woman ? FOLK[(i + 5) % 8] : '#5c4860', gown: woman, sash: n(3) > 0.6 ? FOLK[(i + 2) % 8] : undefined, skin: ['#b47450', '#8c5038', '#c8906c', '#a0603c'][i % 4], hair: n(4) > 0.8 ? '#a8a0a4' : '#1c0c10', hat: n(5) > 0.65 ? (woman ? 'scarf' : n(5) > 0.82 ? 'straw' : 'felt') : 'none', hatCol: n(5) > 0.82 ? '#e0c070' : FOLK[(i + 1) % 8], arm: n(6) > 0.85 ? 'up' : 'down', ph: i, ...o });
}

function duskBase(A) {
  A.image(A.bake('c27_p_dusk', W, H, c => {
    square(c, true); theWall(c, true); basin(c, true);
    c.globalAlpha = 0.12; rect(c, '#4c2060', WALL.x, WALL.y, WALL.w, WALL.h); c.globalAlpha = 1;
    lampPost(c, 176, 204); lampPost(c, 470, 208);
  }, { outline: '#1c0c24' }));
  const mirror = sheet(c => square(c, true));
  A.live((c, f) => {
    splash(c, f, mirror, true);
    for (const [x, y] of [[176, 118], [470, 122]]) glow(c, '#ffc060', x, y, 60, 46, 0.55 + 0.08 * Math.sin(f / 4 + x));
    for (const [x, y] of [[176, 204], [470, 208]]) glow(c, '#ffb050', x, y, 52, 11, 0.4);
    pigeons(c, f);
    papel(c, f, -10, 4, 240, 20, 14, 1); papel(c, f, 240, 20, 490, 2, 14, 4);
  });
}

export function finished(A) {
  duskBase(A);
  const heads = [0, 1].map(v => A.bake('c27_p_crowd' + v, W, H, c => {
    for (let i = 0; i < 15; i++) folk(c, i, 196 + i * 18 + hash(i, 1) * 8, 200 + (i % 3) * 3, 40 + hash(i, 2) * 10 - (i % 5 === 3 ? 14 : 0), 3, v && i % 4 === 0 ? { arm: 'up', ph: 2 } : {});
    for (let i = 0; i < 8; i++) folk(c, i, 148 + i * 42 + hash(i, 3) * 14, 228 + (i % 2) * 6, 76 + hash(i, 4) * 10 - (i === 2 || i === 5 ? 28 : 0), 8, v && i % 3 === 1 ? { arm: 'up', ph: 3 } : {});
    jacaranda(c, 476, 236, 1.3, 3);
  }));
  const old = [0, 1].map(v => A.bake('c27_p_elder' + v, W, H, c => put(c, face({ T: tones('#b88064', '#744448', '#ffbc84'), shirt: '#6c3c54', woman: true, hat: 'none', hair: '#8c848c', old: 1, blink: v, look: [2, -1] }), -38, 76)));
  const crowd = A.image(heads[0]), her = A.image(old[0]);
  A.live(petals);
  return {
    tick(t) {
      crowd.setTexture(heads[(t / 620 | 0) % 2]); her.setTexture(old[(t % 4200) > 4040 ? 1 : 0]);
      zoomTo(A, 1.16 - 0.12 * ease(t / 9000), 270, 120);
    }
  };
}

// ---------------------------------------------------------------- shot 5: the rift closes

export function close(A) {
  duskBase(A);
  A.image(A.bake('c27_p_far', W, H, c => { for (let i = 0; i < 18; i++) folk(c, i, 120 + i * 19 + hash(i, 1) * 8, 196 + (i % 3) * 3, 36 + hash(i, 2) * 9, 5); jacaranda(c, 476, 240, 1.3, 3); }));
  const [CX, CY] = SHOT_RIFT;
  let now = 0;
  A.live((c, f) => {
    petals(c, f);
    riftTear(c, f, CX, CY, 1 - ease((now - 1100) / 1500));
    const k = (now - 2500) / 1400;
    if (k > 0 && k < 1) for (let i = 0; i < 34; i++) {
      const a = i * 2.4, R = 8 + k * (60 + (i * 37) % 120), s = (1 - k) * (2 + (i % 3) * 2);
      const x = CX + Math.cos(a) * R * 1.3, y = CY + Math.sin(a) * R * 0.8 + k * k * 30;
      poly(c, i % 3 ? '#c8a8ff' : '#fff4c0', [[x, y - s], [x + s * 0.7, y], [x, y + s], [x - s * 0.7, y]]);
    }
  });
  const party = heroParty(A, { light: '#ffd8b0' });
  let burst = false;
  return {
    tick(t) {
      now = t;
      party.tick(t);
      if (!burst && t > 2500) { burst = true; A.scene.cameras.main.flash(420, 201, 184, 255); A.scene.cameras.main.shake(500, 0.008); }
      zoomTo(A, 1 + 0.08 * ease(t / 7000), 300, 120);
    }
  };
}

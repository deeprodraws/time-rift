// Chapter 29, shot 1: a burned out Japanese city in 1945. The sun is low at the
// end of the street, so every edge that faces it is warm. Textbook (Stearns 8th
// ed. ch 29): most of Japan's cities were smoldering ruins, and people faced
// hunger and homelessness. Original art, painted in code.

import { rect, poly, oval, curve, stroke, onto, rnd, wash } from '../core/anime.js';
import { W, H, ease, zoomTo } from './kit.js';
import { tone, hash, sheet, camera, glow, sky, sideWall, frontWall, houseFront, jagged, rubble, water, person } from './scenery.js';
import { plume, fire, thread, mist } from './smoke.js';
import { head, headCloth, put, tones, birds, tiles } from './ch29parts.js';

const VX = 292, HY = 146, SUN = [306, 132];
const SHADE = '#1c1234', WARM = '#ff9c50';

// ---------------------------------------------------------------- far

function skyAndFar(c) {
  sky(c, { cols: ['#36406c', '#6a6490', '#b47c8c', '#f0a478', '#ffd090', '#ffe8b0'], y1: 156, seed: 9,
    sun: { at: SUN, r: 13, col: '#ffe4a8', core: '#fffbe8', reach: 11 },
    clouds: [[92, 30, 1.3, 5, ['#4c4874', '#9c708c', '#ffb894'], [0.8, 0.5]], [256, 18, 0.8, 12, ['#54507c', '#a87c94', '#ffc49c'], [0.4, 0.9]], [430, 38, 1.2, 8, ['#4c4874', '#96688c', '#ffb08c'], [-0.8, 0.5]], [200, 76, 0.55, 21, ['#8c6488', '#dc9084', '#ffd4a0'], [0.8, 0.3]]] });
  // a mountain beyond the city, snow still catching the light
  poly(c, '#8c6c94', curve([[166, 156], [210, 130], [236, 104], [244, 101], [254, 105], [282, 132], [330, 154], [330, 158], [166, 158]], true));
  poly(c, '#ffd4c0', [[228, 112], [236, 104], [244, 101], [254, 105], [262, 114], [253, 112], [248, 119], [241, 110], [235, 118]]);
  // the burned plain: stubs, leaning poles, chimneys and safes left standing
  const r = rnd(17);
  wash(c, ['#a46c74', '#7c5466'], 150, 166);
  for (let x = -4; x < W; x += 5 + r() * 9) {
    const h = 3 + r() * r() * 20, w = 3 + r() * 9, y = 158 + r() * 5, col = tone('#6c4860', '#c88478', Math.max(0, 0.7 - Math.abs(x - SUN[0]) / 260));
    poly(c, col, [[x, y], [x, y - h * 0.6], [x + w * 0.3, y - h], [x + w * 0.5, y - h * 0.4], [x + w, y - h * 0.7], [x + w, y]]);
    rect(c, '#ffc08c', x < SUN[0] ? x + w - 1 : x, y - h * 0.6, 1, h * 0.5);
  }
  for (const [x, h] of [[182, 34], [208, 22], [262, 40], [346, 28], [366, 19]]) { rect(c, '#54385a', x, 160 - h, 4, h); rect(c, '#e89c80', x < SUN[0] ? x + 3 : x, 160 - h, 1, h); rect(c, '#54385a', x - 1, 160 - h, 6, 2); }
  for (const [x, h, l] of [[196, 26, 4], [238, 18, -3], [328, 24, -5], [386, 30, 3]]) { stroke(c, '#402c48', [[x, 162], [x + l, 162 - h]], 2); stroke(c, '#402c48', [[x + l - 5, 165 - h], [x + l + 5, 163 - h]], 1); stroke(c, '#402c48', curve([[x + l, 164 - h], [x + l + 18, 176 - h], [x + l + 34, 165 - h]]), 1); }
}

// ---------------------------------------------------------------- the street and its shells

const cam = camera(VX, HY);
const shellWin = (i, j) => hash(i, j, 4) > 0.82 ? 'board' : 'sky';
const lamp = (t, u, up, z) => tone(tone(t, SHADE, 0.5), WARM, Math.max(0, (z - 1.15) * 0.3));

function city(c) {
  // a dirt street running toward the sun
  wash(c, ['#b47870', '#805660', '#5c4054', '#3c2a44', '#241830'], 162, H);
  const r = rnd(8);
  for (let i = 0; i < 1500; i++) { const k = Math.pow(r(), 0.7), y = 163 + k * 106; rect(c, r() > 0.5 ? '#c89080' : '#382444', r() * W, y, 1 + k * 4, 1); }
  c.globalAlpha = 0.5; poly(c, '#ffc890', [[VX - 8, 163], [VX + 10, 163], [VX + 66, H], [VX - 90, H]]); c.globalAlpha = 0.6; for (const d of [-1, 1]) stroke(c, '#3c2440', [[VX + d * 3, 164], [VX + d * 34, 210], [VX + d * 70, H]], 1, 3); c.globalAlpha = 1;
  // far shells down both sides, paler with distance
  for (const [x, w, h, s, fog] of [[150, 40, 62, 0.45, 0.42], [110, 46, 84, 0.55, 0.28], [338, 30, 54, 0.45, 0.42]]) {
    const lost = jagged(x, 70, 30);
    frontWall(c, { x, foot: 170, w, h, s, haze: '#d88c80', fog, paint: houseFront({ col: '#74506c', trim: '#a47c84', foot: 0, h: h / s, bay: 30, floor: 34, seed: x, win: shellWin, lost, doors: 0, soot: SHADE, lamp: t => tone(t, SHADE, 0.15) }) });
  }
  // the long brick and stone block on the left, burned hollow
  const paint = houseFront({ col: '#9c5c58', trim: '#c4a498', foot: 92, h: 232, bay: 52, floor: 56, seed: 3, win: shellWin, lost: jagged(31, 92, 46), lamp, soot: SHADE, doors: 3 });
  sideWall(c, cam, { k: -326, z0: 1.15, z1: 3.3, top: -160, foot: 92, deep: 300, haze: '#d08878', far: 0.13, paint: (u, v, z) => {
    const col = paint(u, v, z); if (!col) return null;
    const n = hash(Math.floor(u / 52), 0, 6), fv = (92 - v) % 56;                                  // soot licked up above each window
    return fv > 46 && n > 0.35 && Math.abs(u % 52 - 26) < 13 - (fv - 46) ? tone(col, '#0c0818', 0.55) : col;
  } });
  // bent iron and a fallen floor in its broken top
  for (const [a, b] of [[[34, 62], [58, 88]], [[72, 74], [66, 99]], [[126, 96], [150, 106]]]) stroke(c, '#2c1c30', curve([a, [(a[0] + b[0]) / 2 + 5, a[1] + 4], b]), 1);
  // water standing in a crater
  oval(c, '#3c2844', 236, 197, 52, 11); oval(c, '#a87478', 236, 196, 47, 8.5);
}

// What is left of a wooden house, close on the right: charred posts, the tiled roof
// fallen in, and a shack built against it from scorched iron sheet.
function house(c) {
  const post = (x, top, foot, w) => { rect(c, '#2c1c28', x, top, w, foot - top); rect(c, '#e8905c', x, top, 1, foot - top); for (let y = top + 4; y < foot; y += 7) rect(c, '#140c18', x + 2, y, w - 2, 1); poly(c, '#2c1c28', [[x, top], [x + w * 0.4, top - 6], [x + w, top]]); };
  post(380, 118, 216, 6); post(452, 82, 222, 8); post(424, 104, 190, 4);
  stroke(c, '#2c1c28', [[382, 130], [458, 108]], 4); stroke(c, '#e8905c', [[382, 128], [456, 107]], 1); stroke(c, '#2c1c28', [[426, 108], [486, 160]], 3);
  tiles(c, [[372, 196], [398, 160], [488, 148], [490, 208], [420, 214]], '#54506c', { lit: '#ffa878', step: 7, row: 6 });
  // the ridge, its round end tiles, and the eave along the broken edge
  stroke(c, '#2c2440', [[396, 160], [490, 147]], 6); stroke(c, '#ffb080', [[396, 157], [490, 144]], 1);
  stroke(c, '#2c2440', [[372, 196], [398, 160]], 4); stroke(c, '#ffb080', [[371, 194], [396, 159]], 1);
  for (let x = 376; x < 422; x += 7) { const y = 197 + (x - 372) * 0.36; oval(c, '#2c2440', x, y, 3.5, 3.5); oval(c, '#8c7c94', x - 1, y - 1, 1.6, 1.6); }
  poly(c, '#2c2034', [[428, 160], [452, 156], [446, 176], [462, 188], [436, 184]]);                      // the hole in it
  stroke(c, '#8c5c48', [[432, 158], [440, 182]], 2); stroke(c, '#8c5c48', [[444, 156], [452, 186]], 2);
  // the shack
  rect(c, '#7c5058', 340, 184, 52, 36);
  for (let x = 340; x < 392; x += 5) { rect(c, hash(x, 1) > 0.5 ? '#94605c' : '#6c485c', x, 184, 5, 36); rect(c, '#c88468', x, 184, 1, 36); rect(c, '#a0442c', x + 2, 188 + hash(x, 2) * 24, 2, 4); }
  poly(c, '#6c6478', [[332, 188], [342, 174], [400, 178], [396, 189]]); for (let x = 340; x < 396; x += 6) stroke(c, '#a8909c', [[x + 6, 176], [x, 188]], 1); for (const x of [346, 372, 390]) oval(c, '#3c3040', x, 180, 4, 2);
  rect(c, '#1c1024', 354, 194, 18, 26); poly(c, '#8c7468', [[354, 194], [366, 194], [362, 212], [354, 214]]);
}

function heaps(c) {
  const cols = ['#a0605c', '#6c4c5c', '#8c7c88', '#54506c', '#b4846c'];
  rubble(c, { x0: 120, x1: 214, y0: 166, y1: 186, n: 90, seed: 2, size: [1, 4], cols, side: 1, shape: k => Math.sin(k * 3.14) * 10 });
  rubble(c, { x0: 320, x1: 396, y0: 166, y1: 184, n: 70, seed: 6, size: [1, 4], cols, side: -1, shape: k => Math.sin(k * 3.14) * 8 });
  rubble(c, { x0: 70, x1: 178, y0: 200, y1: 228, n: 90, seed: 11, size: [2, 7], cols, side: 1, shape: k => Math.sin(k * 3.14) * 12 });
  rubble(c, { x0: 392, x1: 486, y0: 208, y1: 236, n: 80, seed: 12, size: [3, 8], cols, side: -1, shape: k => k * 14 });
  rubble(c, { x0: 60, x1: 460, y0: 232, y1: 268, n: 110, seed: 13, size: [2, 8], cols, side: 1 });
}

// ---------------------------------------------------------------- people

const shade = (c, x, y, h) => { c.globalAlpha = 0.45; const d = x < SUN[0] ? -1 : 1; poly(c, '#140c28', [[x - h * 0.14, y - 1], [x + h * 0.14, y - 1], [x + d * h * 0.62, y + h * 0.2], [x + d * h * 0.3, y + h * 0.22]]); c.globalAlpha = 1; };
function man(c, x, y, h, o) {
  shade(c, x, y, h);
  const d = x < SUN[0] ? 1 : -1;
  person(c, x, y, h, { dir: d, light: d, glowCol: '#ffb878', darkCol: '#241440', skin: '#c88c68', hair: '#1c101c', ...o });
}
const basket = (c, x, y, s) => { poly(c, '#8c6438', [[x - 16 * s, y - 2 * s], [x + 16 * s, y - 2 * s], [x + 11 * s, y + 16 * s], [x - 11 * s, y + 16 * s]]); for (let i = -12; i < 14; i += 6) rect(c, '#5c3c2c', x + i * s, y, 1, 14 * s); for (let i = -8; i < 12; i += 8) oval(c, '#a0605c', x + i * s, y - 4 * s, 5 * s, 4 * s); };
const shovel = up => (c, x, y, s) => { stroke(c, '#6c4c3c', [[x - 14 * s, y - (up ? 16 : 10) * s], [x + 26 * s, y + (up ? 6 : 34) * s]], 3 * s); poly(c, '#8c8494', [[x + 22 * s, y + (up ? 0 : 28) * s], [x + 38 * s, y + (up ? 8 : 38) * s], [x + 30 * s, y + (up ? 18 : 46) * s], [x + 20 * s, y + (up ? 10 : 36) * s]]); };

function workers(c, v) {
  man(c, 190, 186, 36, { coat: '#6c6050', legs: '#4c4440', hat: 'cap', hatCol: '#6c6450', arm: 'carry', bend: v ? 0.5 : 0.15, hold: basket });
  man(c, 160, 206, 56, { coat: '#54607c', legs: '#3c4058', hat: 'cap', hatCol: '#4c4c5c', arm: 'carry', bend: v ? 0.65 : 0.35, hold: shovel(!v) });
  man(c, 264, 190, 38, { coat: '#8c5860', legs: '#54506c', hat: 'scarf', hatCol: '#7c4c6c', arm: 'carry', ph: v ? 2 : 0, hold: basket });
  // a mother with a baby tied on her back, and her child
  man(c, 306, 208, 60, { coat: '#5c5474', legs: '#48445c', hat: 'scarf', hatCol: '#3c6c74', arm: 'down', ph: v ? 0.4 : 0 });
  oval(c, '#b4584c', 315, 176, 7, 8); oval(c, '#c88c68', 317, 167, 4, 4.5); rect(c, '#1c101c', 314, 162, 6, 3); stroke(c, '#e8d8c0', [[310, 170], [320, 182]], 1);
  man(c, 327, 209, 34, { coat: '#a87850', legs: '#54405c', arm: v ? 'down' : 'carry' });
  // a pot over a small fire by the shack
  man(c, 396, 224, 50, { coat: '#6c5448', legs: '#3c3448', hat: 'felt', hatCol: '#4c3c40', bend: 0.55, arm: 'carry' });
}

function woman(blink) {
  return head({ T: tones('#c89070', '#7c4854', '#ffc490'), shirt: '#4c4c74', woman: true, hair: '#1c101c', blink, look: [2.4, 0] }, headCloth('#8c8cb0', '#e8e0d4', '#ffc090'));
}

export function ruins(A) {
  A.image(A.bake('c29_r_sky', W, H, skyAndFar));
  // districts still smoldering far off
  A.live((c, f) => {
    const far = { kind: 'city', cols: ['#6c5478', '#94708c', '#c89490', '#f4b890'], glow: null, life: 190, rough: 0.5 };
    plume(c, f, 196, 158, { ...far, h: 108, r0: 4, r1: 15, wind: 52, n: 17, seed: 2, light: [1, 0.3] });
    plume(c, f + 90, 356, 156, { ...far, h: 62, r0: 3, r1: 9, wind: 30, n: 14, seed: 5, light: [-0.6, 0.8] });
    birds(c, f, '#3c2844', { n: 5, y: 40, speed: 1.3, span: 4 });
  });
  A.image(A.bake('c29_r_city', W, H, city, { outline: '#24142c' }));
  const mirror = sheet(c => { skyAndFar(c); city(c); });
  A.live((c, f) => {
    c.save(); c.beginPath(); c.ellipse(236, 196, 47, 8.5, 0, 0, Math.PI * 2); c.clip();
    water(c, f, mirror, { y0: 188, y1: 205, tint: '#4c3460', strength: 0.22, squash: 3.4, sway: 2, lines: '#ffd8a8', x0: 188, x1: 284, glints: [[250, 10, '#ffd8a0']] }); c.restore();
    for (const [x, y, i] of [[84, 78, 1], [142, 104, 4]]) plume(c, f + i * 31, x, y, { kind: 'city', h: 92, r0: 4, r1: 13, wind: 34, n: 16, life: 140, seed: i, heat: 0.3, reach: 0.25, light: [1, -0.1], cols: ['#2c2038', '#4c3450', '#7c5868', '#b47c78', '#ecac88'], glow: ['#6c2420', '#c84c20', '#ff9c3c'] });
    plume(c, f + 60, 438, 168, { kind: 'city', h: 140, r0: 6, r1: 20, wind: -38, n: 19, life: 140, seed: 3, heat: 0.6, reach: 0.3, light: [-1, -0.15], cols: ['#1f1a2c', '#3c2e44', '#66485c', '#a87074', '#e8a884'], glow: ['#6c2420', '#c84c20', '#ff9c3c'] });
  });
  A.image(A.bake('c29_r_house', W, H, c => { house(c); heaps(c); }, { outline: '#1c0e24' }));
  A.live((c, f) => {
    glow(c, '#ff8830', 438, 182, 26, 20, 0.8);
    fire(c, f, 440, 184, { w: 24, h: 20, seed: 1, sparks: 4 });
    glow(c, '#ff9840', 420, 218, 16, 9, 0.8); fire(c, f + 3, 420, 221, { w: 10, h: 10, seed: 4, sparks: 2 });
  });
  const work = [0, 1].map(v => A.bake('c29_r_people' + v, W, H, c => {
    workers(c, v);
    stroke(c, '#2c1c28', [[410, 214], [420, 200], [430, 214]], 1); oval(c, '#2c2434', 420, 211, 8, 6); rect(c, '#e8905c', 413, 208, 1, 5);
  }));
  const gang = A.image(work[0]);
  A.live((c, f) => {
    // washing strung from the post to the shack
    const at = k => [386 + (338 - 386) * k, 146 + 30 * k + Math.sin(k * 3.14) * 6];
    stroke(c, '#2c1c30', [0, 0.25, 0.5, 0.75, 1].map(at), 1);
    for (const [k, col, w, h] of [[0.12, '#e8d8c8', 10, 13], [0.42, '#6c7ca8', 9, 17], [0.72, '#c86c5c', 8, 10]]) {
      const [x, y] = at(k), s = Math.sin(f / 3 + k * 9) * 3;
      poly(c, col, [[x, y], [x + w, y + 6 * w / 48], [x + w + s, y + h], [x + w / 2 + s * 0.6, y + h - 2], [x + s, y + h]]); rect(c, tone(col, SHADE, 0.35), x + w - 3, y + 2, 2, h - 4); rect(c, '#2c1c30', x + 1, y - 1, 2, 3);
    }
    thread(c, f, 420, 200, { h: 46, w: 3, wind: -14, sway: 5, light: [-1, 0], seed: 8, alpha: 0.7, cols: ['#5c4458', '#94707c', '#d4a494'] });
    for (const [x, s] of [[126, 1], [330, 4]]) thread(c, f, x, 214, { h: 54, w: 4, wind: 18, sway: 6, light: [1, 0], seed: s, alpha: 0.7, cols: ['#5c4458', '#94707c', '#d4a494'] });
    mist(c, f, { y: 171, h: 9, speed: 0.3, seed: 3, gap: 0.42, alpha: 0.45, cols: ['#8c6070', '#c08884', '#ffc49c'], light: [0.4, -1] });
    for (let i = 0; i < 30; i++) { const q = ((f * (0.5 + i % 3 * 0.2) + i * 19) % 130) / 130; rect(c, i % 5 ? '#e0c0b0' : '#ff9c50', (i * 53 + q * 70 + Math.sin(q * 9 + i) * 8) % W, i % 5 ? q * 240 : 215 - q * 190, 1, 1); }
  });
  // close to us, a woman looking up the street toward the light
  const faces = [0, 1].map(v => A.bake('c29_r_woman' + v, W, H, c => put(c, woman(v), -36, 74), {}));
  const her = A.image(faces[0]);
  return {
    tick(t) {
      gang.setTexture(work[(t / 520 | 0) % 2]); her.setTexture(faces[(t % 3900) > 3740 ? 1 : 0]);
      zoomTo(A, 1.02 + 0.08 * ease(t / 9000), 270, 150);
    }
  };
}

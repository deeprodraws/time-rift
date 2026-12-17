// Chapter 12, the two ending shots: the plaza of a colonial city with its many
// peoples, then the rift closing over Cuzco. Facts: Stearns 8th ed., chapter 12
// (grid cities with church, town hall and governor's palace on the plaza; silver;
// Indians, Africans, Europeans and mixed peoples; Tupac Amaru's revolt).

import { rect, poly, oval, curve, stroke, rnd } from '../core/anime.js';
import { W, H, ease, zoomTo, riftTear, heroParty } from './kit.js';
import { fire, thread, mist } from './smoke.js';
import { tone, hash, camera, glow, sky, paving, columns, ribbedDome, person } from './scenery.js';
import { bigHead, tones, strands } from './closeup.js';
import { range, incaWall, tiles, poncho, on, bust, put, shoulders } from './ch12kit.js';

const CAM = camera(240, 130);

// One mood for both shots: dawn (night 0) or night (night 1).
function city(c, night) {
  const k = (a, b) => tone(a, b, night);
  sky(c, { cols: night ? ['#0c0c2c', '#1c1c4c', '#30306c', '#4c4080'] : ['#4c5ca0', '#9c80b0', '#e898a0', '#ffc090', '#ffe4a8'], y1: 130, stars: night ? 110 : 8, seed: night ? 7 : 2,
    sun: night ? { at: [400, 36], r: 12, col: '#d8e0ff', core: '#f8f8ff', reach: 8 } : { at: [414, 82], r: 14, col: '#ffecac', reach: 9 },
    clouds: night ? [[60, 40, 0.9, 5, ['#1c2050', '#343c78', '#6870b0'], [0.9, 0.1]], [330, 70, 0.6, 9, ['#1c2050', '#2c346c', '#5c68a8'], [0.8, -0.4]]] : [[60, 28, 1.2, 8, ['#7c6498', '#c0809c', '#ffc8a0'], [0.8, 0.4]], [250, 20, 1, 13, ['#7c6498', '#b884a0', '#ffd0ac'], [0.7, 0.6]], [350, 52, 0.8, 5, ['#8c6494', '#e0908c', '#ffe0b0'], [0.6, 0.5]]] });
  range(c, [[0, 92], [40, 80], [106, 46], [170, 86], [236, 74], [300, 96], [370, 70], [430, 94], [480, 84]], 140, [k('#6c5c8c', '#141838'), k('#94789c', '#1c2450'), k('#d8a0a0', '#3c447c')], { seed: 5, snow: night ? 8 : 10, cap: k('#fff0e0', '#98a0d0'), capShade: k('#c0a0bc', '#50588c') });
  range(c, [[0, 114], [90, 102], [180, 118], [260, 106], [350, 116], [480, 100]], 146, [k('#54486c', '#0c102c'), k('#70586c', '#141a3c'), k('#b08070', '#242c58')], { seed: 12 });
}

// The church, the governor's palace and the town hall round the plaza.
function plaza(c, night) {
  const k = (a, b) => tone(a, b, night), wall = k('#f0d0b0', '#444070'), dim = k('#c09488', '#2c2850'), deep = k('#5c3450', '#100c28'), lit = k('#fff4d8', '#8c94c8');
  const rough = (x, y, w, h, col) => { rect(c, col, x, y, w, h); for (let i = 0; i < w * h / 28; i++) rect(c, tone(col, hash(i, 1, x) > 0.5 ? lit : deep, 0.14), x + hash(i, 2, x) * w, y + hash(i, 3, x) * h, 2, 1); };
  const door = (x, y, w, h, warm) => { rect(c, deep, x, y, w, h); oval(c, deep, x + w / 2, y, w / 2, w / 2); if (warm && night) { rect(c, '#ffb050', x + 2, y + 1, w - 4, h - 1); oval(c, '#ffb050', x + w / 2, y + 1, w / 2 - 2, w / 2 - 2); rect(c, '#7c3c38', x + w / 2 - 1, y - w / 2 + 2, 2, h + w / 2 - 2); } };
  // the church: two towers and a carved front, on old Inca stone
  const cx = 250;
  for (const x of [cx - 74, cx + 44]) {
    rough(x, 66, 30, 100, wall); rect(c, lit, x + 27, 66, 3, 100); rect(c, dim, x, 66, 6, 100);
    for (const y of [66, 96, 128]) { rect(c, deep, x - 3, y + 2, 36, 2); rect(c, lit, x - 3, y, 36, 2); }
    door(x + 10, 78, 10, 16, true); door(x + 11, 108, 8, 13, false);
    rough(x + 4, 50, 22, 16, wall); door(x + 11, 55, 8, 11, false); oval(c, k('#a87838', '#5c4830'), x + 15, 60, 3, 4);
    ribbedDome(c, x + 15, 51, 13, 14, night ? ['#141030', '#24204c', '#38346c', '#545090', '#8088c0'] : ['#5c2838', '#8c3c40', '#c05848', '#e88858', '#ffc488'], [0.8, -0.3], 7);
    rect(c, lit, x + 15, 27, 1, 11); rect(c, lit, x + 12, 30, 7, 1);
  }
  rough(cx - 44, 72, 88, 94, wall);
  poly(c, wall, curve([[cx - 44, 74], [cx - 34, 62], [cx - 18, 60], [cx, 46], [cx + 18, 60], [cx + 34, 62], [cx + 44, 74]])); stroke(c, lit, curve([[cx - 46, 74], [cx - 34, 61], [cx - 18, 59], [cx, 45], [cx + 18, 59], [cx + 34, 61], [cx + 46, 74]]), 2);
  oval(c, lit, cx, 66, 9, 9); oval(c, deep, cx, 66, 7, 7); oval(c, k('#88a0d0', '#ffb860'), cx, 66, 5, 5); rect(c, deep, cx - 7, 65, 14, 2); rect(c, deep, cx - 1, 59, 2, 14);
  for (const y of [82, 108]) { rect(c, lit, cx - 46, y, 92, 3); rect(c, deep, cx - 46, y + 3, 92, 1); }
  columns(c, cx - 28, cx - 12, 112, 166, 2, [dim, dim, wall, lit], 1); columns(c, cx + 12, cx + 28, 112, 166, 2, [dim, dim, wall, lit], 1);
  door(cx - 11, 132, 22, 34, true); rect(c, k('#7c4438', '#241838'), cx - 1, 124, 2, 42);
  for (const x of [cx - 30, cx + 22]) { door(x, 92, 8, 13, true); door(x + 1, 118, 6, 9, false); }
  // the governor's palace: an arcade below, a long wooden balcony above
  rough(4, 98, 150, 68, k('#e8b894', '#383460')); tiles(c, 4, 98, 150, 18, k('#a84c40', '#2c2048'), { lit: k('#ffb888', '#6c70a8'), deep: k('#5c2434', '#100c28') });
  for (let i = 0; i < 6; i++) { door(12 + i * 24, 144, 16, 22, i % 3 === 1); rect(c, lit, 30 + i * 24, 136, 3, 30); rect(c, dim, 6 + i * 24, 136, 3, 30); }
  rect(c, k('#6c3840', '#1c1438'), 8, 126, 142, 3); for (let x = 9; x < 150; x += 5) rect(c, k('#7c4444', '#241c44'), x, 115, 2, 11); rect(c, lit, 8, 113, 142, 2);
  for (let i = 0; i < 6; i++) door(20 + i * 23, 108, 8, 17, i % 2 === 0);
  // the town hall, with its clock gable
  rough(330, 102, 146, 64, k('#dcac98', '#34305c')); tiles(c, 330, 102, 146, 17, k('#98443c', '#281c44'), { lit: k('#ffb080', '#6468a0'), deep: k('#541c30', '#100c28') });
  rough(384, 70, 36, 32, wall); poly(c, k('#a84c40', '#2c2048'), [[378, 70], [402, 54], [426, 70]]); stroke(c, lit, [[402, 53], [427, 70]], 2); oval(c, lit, 402, 84, 8, 8); oval(c, deep, 402, 84, 6, 6); rect(c, lit, 402, 80, 1, 5); rect(c, lit, 402, 84, 4, 1);
  for (let i = 0; i < 6; i++) { door(339 + i * 23, 144, 14, 22, i % 3 === 0); door(342 + i * 23, 114, 8, 16, i % 2 === 1); rect(c, deep, 338 + i * 23, 131, 16, 2); }
  // the Inca stones the city stands on
  for (const [x, w, seed] of [[0, 160, 3], [160, 180, 5], [340, 140, 7]]) incaWall(c, x, 164, w, 12, { base: k('#a07068', '#2c2448'), light: k('#ffc890', '#6c74b0'), dark: k('#2c1434', '#08081c'), rowH: 6, seed });
  paving(c, CAM, 176, night ? ['#3c3864', '#282448', '#181430', '#100c20'] : ['#e8b088', '#b88070', '#845c64', '#54384c'], { line: k('#5c3450', '#0c0820'), light: k('#ffe0b0', '#8088c0'), seed: 3 });
}

const TONES = ['#8c5440', '#6c3c34', '#a86c4c', '#c08860', '#d8a484', '#b47450'];

// One townsperson. who: 'indian', 'african', 'spaniard' or 'mixed'.
function folk(c, x, y, h, who, i, v) {
  const pick = (list, n) => list[Math.floor(hash(i, n, 7) * list.length)], woman = hash(i, 4, 7) > 0.5, dir = x < 240 ? 1 : -1;
  const o = { dir, light: 1, darkCol: '#3c2048', glowCol: '#ffd8a0', ph: v * Math.PI + i, arm: (i + v) % 5 === 0 ? 'carry' : 'down', view: hash(i, 9, 7) > 0.75 ? 'back' : 'side', gown: woman };
  if (who === 'indian') {
    person(c, x, y, h, { ...o, coat: pick(['#3c6470', '#7c3c5c', '#8c5438'], 1), legs: '#4c2c3c', skin: pick(['#a86c4c', '#b47450'], 2), hair: '#1c1018', hat: woman ? 'none' : 'felt', hatCol: '#7c5038' });
    poncho(c, x, y, h, pick(['#c84c44', '#e89c3c', '#3c8c74', '#a84c84'], 3), pick(['#3c2c5c', '#f4d470', '#7c2440'], 5), { dir });
    if (woman) { const p = on(x, y, h, dir); for (const q of [-10, 10]) stroke(c, '#1c1018', [p(q, 26), p(q * 1.2, 52)], Math.max(1, h / 24)); }
  } else if (who === 'african') person(c, x, y, h, { ...o, coat: pick(['#f0e4d0', '#d87440', '#4c6cb0'], 1), legs: pick(['#a83c48', '#3c7c6c', '#e8c060'], 3), skin: pick(['#6c3c34', '#7c4838'], 2), hair: '#140c14', sash: '#e8b040', hat: woman ? 'wrap' : 'none', hatCol: pick(['#e8e0d0', '#c84c44', '#3c8c94'], 5) });
  else if (who === 'spaniard') person(c, x, y, h, { ...o, coat: pick(['#2c2440', '#5c2c3c', '#2c4454'], 1), legs: woman ? '#3c2038' : '#1c1830', skin: '#dca888', hair: '#3c2420', sash: '#e8dcc8', hat: woman ? 'scarf' : 'felt', hatCol: woman ? '#282038' : '#241c34' });
  else person(c, x, y, h, { ...o, coat: pick(['#6c8c54', '#b85c48', '#d8b060', '#5c5c94'], 1), legs: pick(['#54385c', '#4c5070', '#7c4c3c'], 3), skin: pick(TONES, 2), hair: '#241420', sash: hash(i, 8, 7) > 0.5 ? '#e8dcc8' : undefined, hat: woman ? 'scarf' : 'straw', hatCol: woman ? '#c85c4c' : '#d8b468' });
}

// A llama carrying sacks of silver.
function llama(c, x, y, s, dir, nod) {
  const P = a => a.map(([u, v]) => [x + dir * u * s, y + v * s]);
  for (const [u, far] of [[-9, 1], [9, 1], [-12, 0], [6, 0]]) stroke(c, far ? '#8c6c60' : '#c8a488', P([[u, -14], [u + 1, -7], [u, 0]]), 3 * s, 2 * s);
  poly(c, '#e8ccac', curve(P([[-17, -20], [-12, -27], [6, -26], [13, -20], [10, -12], [-13, -11]]), true));
  poly(c, '#b89078', curve(P([[-15, -15], [0, -13], [11, -16], [9, -11], [-13, -10]]), true));
  stroke(c, '#e8ccac', P([[9, -21], [15, -31], [17, -40 + nod]]), 9 * s, 6 * s);
  poly(c, '#e8ccac', curve(P([[13, -45 + nod], [20, -44 + nod], [26, -39 + nod], [19, -36 + nod], [13, -38 + nod]]), true));
  for (const u of [13, 18]) poly(c, '#c8a488', P([[u, -43 + nod], [u - 1, -51 + nod], [u + 3, -44 + nod]]));
  rect(c, '#2c1420', ...P([[19, -41 + nod]])[0], 2, 2);
  poly(c, '#c84c44', P([[-11, -28], [4, -28], [6, -18], [-13, -18]])); stroke(c, '#f4d470', P([[-12, -22], [5, -22]]), 1);
  for (const u of [-9, 0]) { poly(c, '#8c7468', curve(P([[u - 5, -26], [u - 4, -33], [u + 3, -34], [u + 5, -27]]), true)); rect(c, '#f0ecf4', ...P([[u, -34]])[0], 3, 1); }
}

// A young woman of mixed birth, in a woven shawl.
function mestiza(blink) {
  const T = tones('#c4865c', '#844c44', '#ffc890');
  return bust((c, s) => {
    s(g => { poly(g, '#241018', curve([[62, 44], [90, 32], [116, 40], [112, 56], [76, 70], [76, 130], [52, 160], [44, 100], [50, 62]], true)); strands(g, ['#4c2430', '#140810'], [[[90, 36], [58, 60], [54, 140]], [[104, 40], [70, 58], [64, 120]]], 2, 1); });
    shoulders(s, '#3c6470', { seed: 6 });
    s(g => {
      poly(g, '#b83c48', curve([[14, 164], [46, 122], [74, 112], [96, 148], [116, 110], [138, 122], [162, 168], [96, 184]], true));
      for (const [d, col] of [[0, '#f4c860'], [9, '#f4e8d0'], [17, '#3c3060']]) stroke(g, col, curve([[20, 160 + d], [58, 132 + d], [96, 168 + d], [130, 130 + d], [156, 162 + d]]), 3);
      oval(g, '#e8e4f0', 96, 152, 5, 5); oval(g, '#8890b0', 97, 153, 2, 2);                                        // a silver pin
    });
    bigHead(c, s, { t: T, blink, look: [2.2, -0.6], iris: '#4c2814', brow: '#2c1418', browW: 3, jaw: 'soft', nose: 0, lip: '#b04c4c', lash: 1, earring: '#e8e4f0', blush: 0.28 });
    s(g => { poly(g, '#2c141c', curve([[60, 66], [66, 44], [88, 34], [112, 38], [123, 56], [108, 48], [96, 47], [80, 54], [70, 66], [66, 90], [58, 86]], true)); strands(g, ['#5c2c34', '#140810'], [[[108, 40], [82, 42], [66, 64]], [[100, 38], [76, 46], [62, 80]], [[110, 44], [120, 56], [122, 62]]], 1, 1); });
  });
}

export function peoples(A) {
  A.image(A.bake('c12_peoples_sky', W, H, c => city(c, 0)));
  // Tupac Amaru's rising: torches coming down the hill, seen on the second line
  let rise = 0;
  A.live((c, f) => {
    if (rise < 0.02) return;
    for (let i = 0; i < 34; i++) {
      const k = i / 34; if (k > rise) break;
      const x = 136 - 112 * k + Math.sin(i * 2.7) * 4 + ((f >> 1) % 2), y = 62 + k * 18 + (i % 4) * 4;
      glow(c, '#ff5010', x + 3, y - 5, 8, 7, 0.8);
      rect(c, '#2c1028', x - 1, y - 2, 3, 7); rect(c, '#2c1028', x, y - 5, 2, 3); rect(c, '#2c1028', x + 2, y - 7, 1, 7);
      rect(c, '#ff7018', x + 1, y - 11 - ((f + i) % 3 === 0 ? 1 : 0), 3, 4); rect(c, '#fff0a0', x + 2, y - 9, 1, 2);
    }
    if (rise > 0.4) { stroke(c, '#2c1028', [[84, 76], [84, 50]], 1); poly(c, '#c83438', [[85, 50], [104 + (f % 2), 53], [102, 61], [85, 60]]); }
    for (const [x, y, s] of [[34, 78, 1], [120, 66, 2]]) if (rise > 0.6) thread(c, f, x, y, { h: 56, w: 5, wind: 20, sway: 5, light: [1, 0.3], seed: s, alpha: 0.85, cols: ['#3c2440', '#6c4458', '#c87c70'] });
  });
  A.image(A.bake('c12_peoples_city', W, H, c => plaza(c, 0)));
  A.live((c, f) => { for (let i = 0; i < 7; i++) { const x = (f * 1.4 + i * 21 + (i % 3) * 34) % 560 - 40, y = 40 + i * 5 + Math.sin(f / 6 + i) * 3, up = (f + i) % 4 < 2 ? -2 : 1; stroke(c, '#4c3458', [[x - 4, y + up], [x, y], [x + 4, y + up]], 1); } });
  const WHO = ['indian', 'mixed', 'african', 'spaniard', 'indian', 'mixed', 'indian', 'african'];
  const crowd = [0, 1, 2, 3].map(v => A.bake('c12_peoples_crowd' + v, W, H, c => {
    // the back row
    for (let i = 0; i < 24; i++) folk(c, 12 + i * 20 + hash(i, 1) * 8, 182 + hash(i, 2) * 3 - ((i + v) % 6 === 0 ? 1 : 0), 30 + hash(i, 3) * 4, WHO[(i * 3 + 1) % 8], i, v >> 1);
    // market awnings and their goods
    for (const [x, col] of [[150, '#c84c44'], [392, '#3c8c74']]) {
      for (const u of [-30, 30]) rect(c, '#6c3c38', x + u, 158, 2, 36);
      poly(c, col, [[x - 36, 162], [x - 26, 150], [x + 28, 150], [x + 38, 162]]); for (let u = -36; u < 36; u += 12) { poly(c, '#f4e4c0', [[x + u, 162], [x + u * 0.74, 150], [x + u * 0.74 + 4, 150], [x + u + 6, 162]]); oval(c, col, x + u + 3, 162, 6, 3); }
      rect(c, '#7c4838', x - 30, 186, 62, 4); for (let i = 0; i < 18; i++) oval(c, ['#e8a43c', '#c84c44', '#6c9c4c', '#f0d470'][i % 4], x - 26 + i * 3.2, 184 - (i % 2) * 3, 2.6, 2.4);
    }
    llama(c, 236 + v, 206, 0.95, 1, v % 2 * 2); llama(c, 190 + v, 201, 0.8, 1, (v + 1) % 2 * 2);
    folk(c, 278 + v * 2, 208, 62, 'indian', 2, v); folk(c, 318, 204, 58, 'african', 7, v >> 1); folk(c, 344, 205, 56, 'mixed', 11, v >> 1);
    folk(c, 374, 210, 66, 'spaniard', 4, 0); folk(c, 410, 213, 68, 'indian', 9, v >> 1); folk(c, 446, 216, 70, 'african', 5, v >> 1);
    folk(c, 156, 213, 68, 'mixed', 13, v >> 1);
  }));
  const people = A.image(crowd[0]);
  const faces = [0, 1].map(v => A.bake('c12_peoples_her' + v, W, H, c => put(c, mestiza(v), -28, 56)));
  const her = A.image(faces[0]);
  A.live((c, f) => {
    mist(c, f, { y: 218, h: 7, speed: 0.25, seed: 5, gap: 0.55, alpha: 0.3, cols: ['#845c64', '#b88070', '#ffd0a0'], light: [0.5, -0.8] });
    for (const x of [86, 300]) thread(c, f, x, 98, { h: 46, w: 3, wind: 16, sway: 4, light: [1, 0], seed: x, alpha: 0.7, cols: ['#8c6488', '#c090a0', '#ffd8c0'] });
  });
  let since = null;
  return {
    tick(t, say) {
      if (say.line >= 1 && since === null) since = t;
      rise = since === null ? 0 : ease((t - since - 400) / 3000);
      people.setTexture(crowd[Math.floor(t / 300) % 4]); her.setTexture(faces[(t % 3300) < 150 ? 1 : 0]);
      zoomTo(A, 1.12 - 0.1 * ease(t / 9000), 240, 140);
    }
  };
}

export function close(A) {
  A.image(A.bake('c12_close_sky', W, H, c => city(c, 1)));
  let open = 1;
  A.live((c, f) => {
    for (let i = 0; i < 20; i++) if ((f + i * 7) % 16 < 3) rect(c, '#ffffff', hash(i, 1, 3) * W, hash(i, 2, 3) * 60, 2, 2);
    riftTear(c, f, 150, 66, open);
  });
  A.image(A.bake('c12_close_city', W, H, c => {
    plaza(c, 1);
    for (const [x, y] of [[48, 160], [122, 160], [206, 162], [296, 162], [362, 160], [454, 160]]) { glow(c, '#ffa040', x, y, 26, 22, 0.55); glow(c, '#ff8830', x, 196, 30, 9, 0.35); rect(c, '#1c1030', x - 1, y, 3, 18); rect(c, '#ffd880', x - 3, y - 7, 7, 8); rect(c, '#3c2040', x - 4, y - 9, 9, 2); }
    for (const [x, h, i] of [[36, 46, 1], [88, 42, 2], [424, 44, 4], [462, 48, 6]]) folk(c, x, 208, h, ['indian', 'mixed', 'african', 'indian'][i % 4], i, 0);
  }));
  A.live((c, f) => {
    glow(c, '#b080ff', 150, 70, 130 * open, 90 * open, 0.55 * open);
    for (const [x, y] of [[48, 156], [122, 156], [206, 158], [296, 158], [362, 156], [454, 156]]) { const k = (f + x) % 3; poly(c, '#ff9030', [[x - 2, y], [x + k - 1, y - 6 - k], [x + 2, y]]); rect(c, '#fff0b0', x - 1, y - 2, 2, 2); }
    mist(c, f, { y: 217, h: 8, speed: 0.3, seed: 8, gap: 0.5, alpha: 0.45, cols: ['#181430', '#282448', '#5c5c94'], light: [0.4, -0.9] });
  });
  const party = heroParty(A, { light: '#c8d0ff', ground: 218 });
  return {
    tick(t) {
      open = 1 - ease((t - 1300) / 1200);
      party.tick(t); zoomTo(A, 1 + 0.08 * ease(t / 4000), 240, 100);
    }
  };
}

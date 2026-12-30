// Chapter 23, shot 3: the floor of the stock exchange, October 1929. The ticker runs
// wild, the brokers panic and the rift opens over the board. Facts from Stearns 8th
// ed., chapter 23: the New York stock market crashed in 1929. Lamps light the hall
// until the rift does. Original art, painted in code.

import { rect, poly, oval, curve, stroke, onto, rnd, wash } from '../core/anime.js';
import { W, H, ease, zoomTo, riftTear, heroParty } from './kit.js';
import { tone, hash, glow, person, columns } from './scenery.js';
import { tones, sheetOf, bigHead, strands, mouthOf } from './closeup.js';
import { signText, shade } from './ch23kit.js';

const CX = 240, CY = 84;

// ---------------------------------------------------------------- the hall

// A tall arched window on the city at evening, its bars and its stone frame.
function cityWindow(c, x, w, top, foot) {
  const arch = d => curve([[x - d, foot], [x - d, top + w / 2], [x + w * 0.15 - d * 0.7, top + w * 0.14 - d * 0.7], [x + w / 2, top - d], [x + w * 0.85 + d * 0.7, top + w * 0.14 - d * 0.7], [x + w + d, top + w / 2], [x + w + d, foot]], false, 4);
  poly(c, '#c8a888', arch(5)); poly(c, '#7c5c54', arch(2));
  c.save(); c.beginPath(); arch(0).forEach(([a, b], i) => i ? c.lineTo(a, b) : c.moveTo(a, b)); c.clip();
  wash(c, ['#34244c', '#7c344c', '#d05c48', '#f8a860'], top, foot, x, x + w);
  for (let i = x - 4, k = 0; i < x + w; i += 9, k++) {
    const h = 20 + hash(i, 1) * 56; rect(c, k % 2 ? '#4c2444' : '#341c3c', i, foot - h, 8, h); rect(c, '#e87c58', i + 7, foot - h, 1, h);
    if (k % 3 === 0) rect(c, '#4c2444', i + 3, foot - h - 9, 2, 9);
    for (let y = foot - h + 4; y < foot - 3; y += 6) for (let u = i + 1; u < i + 6; u += 3) if (hash(u, y) > 0.55) rect(c, '#ffd078', u, y, 1, 2);
  }
  for (let i = x + w / 3; i < x + w - 2; i += w / 3) rect(c, '#2c1828', i, top, 2, foot - top);
  for (let y = top + w / 2; y < foot; y += 20) rect(c, '#2c1828', x, y, w, 2);
  c.restore();
  rect(c, '#e8c8a0', x - 7, foot, w + 14, 4); rect(c, '#5c3c44', x - 7, foot + 4, w + 14, 2);
}

function hall(c) {
  const r = rnd(33);
  wash(c, ['#241828', '#4c3038', '#745048', '#8c6450'], 0, 168);
  for (let y = 4; y < 168; y += 11) for (let x = (y / 11 | 0) % 2 * 13; x < W; x += 26) { rect(c, '#3c242c', x, y, 1, 11); rect(c, '#3c242c', x, y, 26, 1); if (r() > 0.7) rect(c, '#946c58', x + 2, y + 2, 22, 7); }
  // the gallery beam
  rect(c, '#3c2430', 0, 12, W, 8); rect(c, '#c89068', 0, 12, W, 1); for (let x = 3; x < W; x += 9) rect(c, '#a87458', x, 20, 4, 3);
  cityWindow(c, 34, 56, 28, 150); cityWindow(c, 390, 56, 28, 150);
  // stone columns between the windows and the board
  for (const x of [6, 98, 370, 458]) {
    columns(c, x, x + 16, 30, 164, 1, ['#3c2830', '#8c6c68', '#c0a090', '#f0d4b0'], x < 240 ? 1 : -1);
    for (let y = 34; y < 162; y += 1) if (hash(x, y) > 0.86) rect(c, '#a88878', x + 3 + hash(y, x) * 9, y, 1, 4);
    rect(c, '#e8ccac', x - 3, 26, 22, 5); rect(c, '#7c5c58', x - 1, 31, 18, 3); rect(c, '#e8ccac', x - 3, 163, 22, 5); rect(c, '#5c4048', x - 3, 168, 22, 3);
  }
  // the board of prices in its brass frame
  rect(c, '#2c1820', 118, 30, 244, 120); rect(c, '#c89848', 121, 33, 238, 114); rect(c, '#f8d480', 121, 33, 238, 2); rect(c, '#1c2428', 125, 37, 230, 106);
  for (let x = 130, i = 0; x < 340; x += 45) for (let y = 52; y < 136; y += 17, i++) { rect(c, '#2c383c', x, y, 40, 13); rect(c, '#141c20', x, y, 40, 2); }
  signText(c, 'STOCKS', CX, 44, '#f0e0c0');
  for (let i = 0; i < 260; i++) rect(c, '#2a3438', 126 + r() * 228, 38 + r() * 104, 2, 1);      // old chalk dust
  // a clock over it
  oval(c, '#2c1820', CX, 24, 11, 11); oval(c, '#e8c070', CX, 24, 9, 9); oval(c, '#fff4dc', CX, 24, 7, 7); stroke(c, '#2c1820', [[CX, 18], [CX, 24], [CX + 5, 26]], 1);
  // wainscot and the parquet floor, running to the far wall
  rect(c, '#4c2c28', 0, 156, W, 18); rect(c, '#c88c60', 0, 156, W, 2); for (let x = 2; x < W; x += 20) { rect(c, '#341c20', x, 161, 16, 10); rect(c, '#6c4030', x + 1, 162, 14, 8); }
  wash(c, ['#a86c48', '#8c5440', '#643838', '#402430', '#281828'], 172, H);
  for (let y = 172, d = 2; y < H; y += d, d *= 1.22) rect(c, '#341c24', 0, y, W, 1);
  for (let i = -14; i <= 14; i++) stroke(c, '#341c24', [[CX + i * 19, 172], [CX + i * 52, H]], 1);
  for (let i = 0; i < 420; i++) { const k = Math.pow(r(), 0.7), y = 174 + k * 96; rect(c, r() > 0.5 ? '#d8986c' : '#2c1820', r() * W, y, 2 + k * 7, 1); }
  // paper thrown all over the floor
  for (let i = 0; i < 150; i++) { const k = r(), x = r() * W, y = 176 + k * 92, s = 1 + k * 4; poly(c, r() > 0.5 ? '#e8dcc4' : '#c4b4a0', [[x, y], [x + s * 1.6, y - s * 0.4], [x + s * 2, y + s * 0.3], [x + s * 0.3, y + s * 0.7]]); }
  for (let i = 0; i < 16; i++) { const x = r() * W, y = 180 + r() * 60; stroke(c, '#f4ead4', curve([[x, y], [x + 8, y - 4], [x + 15, y + 2], [x + 25, y - 1]]), 1); }
  // two hanging lamps on brass rods
  for (const x of [108, 372]) { rect(c, '#2c1820', x, 0, 2, 40); poly(c, '#3c6c58', [[x - 13, 50], [x - 6, 40], [x + 8, 40], [x + 15, 50]]); rect(c, '#f8d480', x - 13, 49, 29, 2); oval(c, '#fff0b8', x + 1, 52, 7, 3); glow(c, '#ffd078', x + 1, 60, 46, 36, 0.4); }
}

// Everything washed by the rift: darker far off, violet round the tear.
function riftLight(c, strength = 1) {
  c.save(); c.globalCompositeOperation = 'source-atop';
  c.globalAlpha = 0.45 * strength; rect(c, '#1c0c48', 0, 0, W, H);
  c.globalAlpha = 1;
  glow(c, '#a060ff', CX, CY, 260 * strength, 190 * strength, 0.5); glow(c, '#e8d0ff', CX, CY, 100, 90, 0.35);
  c.restore();
}

// ---------------------------------------------------------------- the brokers

const LAMP = { glowCol: '#ffd090', darkCol: '#2c1838' }, RIFT = { glowCol: '#d8b0ff', darkCol: '#1c0c48' };

function brokers(c, v, o) {
  const b = (x, y, h, k, q = {}) => {
    shade(c, x, y, h * 0.2);
    const dir = x < CX ? 1 : -1, up = (k + v) % 2 === 0;
    person(c, x, y - (up ? 1 : 0), h, { ...o, dir, light: dir, coat: ['#4c4860', '#6c5048', '#384c60', '#585860'][k % 4], legs: '#2c2438', skin: ['#e8b090', '#d89c78', '#a86c50'][k % 3], hair: ['#2c1814', '#8c5c30', '#a8a0a8'][k % 3], sash: '#e8e0d4', arm: up ? 'cheer' : 'down', ph: k + v * 2.4, ...q });
    for (let i = 0; i < 2; i++) { const px = x + dir * h * 0.34 + i * 5, py = y - h * (0.95 - i * 0.2) + (v ? 4 : -2) * (i ? 1 : -1); if (up) poly(c, '#f4ead4', [[px, py], [px + 5, py - 1], [px + 6, py + 4], [px + 1, py + 5]]); }
  };
  // trading posts: a round desk with a green lamp, brokers crowding it
  for (const x of [148, 336]) {
    [[x - 24, 180, 40, 1], [x + 26, 181, 42, 2], [x - 6, 178, 36, 5]].forEach(a => b(...a));
    rect(c, '#341c20', x - 20, 172, 40, 16); rect(c, '#8c5438', x - 18, 173, 36, 14); rect(c, '#e8b070', x - 22, 170, 44, 3);
    for (let u = x - 15; u < x + 16; u += 8) { rect(c, '#5c3428', u, 176, 5, 9); rect(c, '#c88c58', u + 4, 176, 1, 9); }
    rect(c, '#c89848', x - 1, 160, 2, 10); poly(c, '#3c7c5c', [[x - 7, 162], [x - 3, 156], [x + 4, 156], [x + 8, 162]]); rect(c, '#fff0b8', x - 5, 162, 11, 1);
  }
  [[206, 196, 52, 3], [282, 197, 54, 4], [424, 205, 66, 6, { hat: 'felt', hatCol: '#383048' }], [468, 214, 72, 7], [108, 196, 54, 8, { hat: 'cap', hatCol: '#284438' }]].forEach(a => b(...a));
}

// The ticker itself: a brass movement under a glass dome, spilling its tape.
function machine(c, x, y) {
  shade(c, x, y, 22);
  rect(c, '#2c1820', x - 4, y - 38, 8, 38); rect(c, '#8c5438', x + 1, y - 38, 2, 38); poly(c, '#2c1820', [[x - 16, y], [x - 4, y - 8], [x + 4, y - 8], [x + 16, y]]);
  rect(c, '#2c1820', x - 18, y - 45, 36, 8); rect(c, '#a86c44', x - 16, y - 44, 32, 4); rect(c, '#f0c080', x - 18, y - 46, 36, 1);
  rect(c, '#c89848', x - 11, y - 53, 22, 8); rect(c, '#f8d480', x - 11, y - 53, 22, 2);
  for (const [u, v, r] of [[-5, -57, 6], [6, -55, 4]]) { oval(c, '#5c3c20', x + u, y + v, r, r); oval(c, '#e8b050', x + u, y + v, r - 1.6, r - 1.6); for (let a = 0; a < 6; a++) rect(c, '#5c3c20', x + u + Math.cos(a) * (r - 2), y + v + Math.sin(a) * (r - 2), 1, 1); }
  rect(c, '#e8b050', x - 2, y - 66, 4, 13); oval(c, '#fff0c0', x, y - 66, 3, 2);
  const dome = curve([[x - 17, y - 46], [x - 16, y - 68], [x - 9, y - 79], [x, y - 82], [x + 9, y - 79], [x + 16, y - 68], [x + 17, y - 46]], false, 5);
  c.globalAlpha = 0.16; poly(c, '#d8e8ff', dome); c.globalAlpha = 1;
  stroke(c, '#d8e8f8', dome, 1); stroke(c, '#ffffff', curve([[x - 12, y - 52], [x - 11, y - 68], [x - 5, y - 76]]), 2, 1); oval(c, '#e8b050', x, y - 84, 2.4, 2.4);
  stroke(c, '#f4ead4', curve([[x + 8, y - 48], [x + 22, y - 42], [x + 14, y - 22], [x + 30, y - 8], [x + 8, y + 2], [x - 26, y - 2], [x - 40, y + 8]]), 4, 3);
  stroke(c, '#9c8878', curve([[x + 10, y - 45], [x + 20, y - 40], [x + 14, y - 24], [x + 28, y - 9]]), 1);
}

// ---------------------------------------------------------------- the man watching his money go

const SK = tones('#e4a684', '#a86470', '#ffd0a8'), PW = 190, PH = 214;
function broker(A, blink, gasp, violet) {
  return A.bake(`c23_broker_${blink}${gasp}${violet}`, PW, PH, c => {
    const sheet = sheetOf(c, PW, PH), r = rnd(6);
    sheet(g => {                                        // shirtsleeves and a waistcoat
      poly(g, '#e0d4d0', curve([[4, 224], [12, 164], [38, 134], [72, 116], [112, 116], [144, 130], [166, 158], [176, 224]], true));
      onto(g, () => { poly(g, '#8c789c', [[0, 110], [56, 110], [44, 160], [52, 224], [0, 224]]); stroke(g, '#fff4e4', curve([[124, 120], [148, 134], [166, 162], [172, 214]]), 3, 2); for (const x of [34, 150]) stroke(g, '#a898ac', curve([[x, 156], [x + 6, 184], [x, 220]]), 2); });
    });
    sheet(g => {
      poly(g, '#44506c', [[52, 140], [78, 132], [96, 160], [114, 132], [140, 142], [148, 224], [46, 224]]);
      onto(g, () => { poly(g, '#2c3050', [[40, 120], [72, 130], [66, 224], [40, 224]]); for (let x = 50; x < 150; x += 7) rect(g, '#5c6888', x, 130, 1, 96); stroke(g, '#c8a888', [[114, 133], [138, 143], [146, 220]], 2); });
    });
    for (const y of [172, 188, 204]) { oval(c, '#2c2034', 98, y, 3, 3); oval(c, '#f0c068', 98, y - 1, 2, 2); }
    sheet(g => {                                        // suspender strap, collar and a tie pulled loose
      poly(g, '#f4e8e0', [[74, 118], [94, 134], [82, 146], [68, 126]]); poly(g, '#fff6ea', [[112, 118], [94, 134], [108, 148], [120, 126]]);
      poly(g, '#a83440', [[90, 136], [100, 134], [104, 143], [106, 172], [99, 180], [91, 170], [94, 143]]);
      onto(g, () => { for (let y = 138; y < 182; y += 7) stroke(g, '#e8b060', [[86, y + 6], [108, y - 2]], 1); });
    });
    bigHead(c, sheet, { t: SK, blink, wide: 1, stern: 0, look: [3, -1.6], iris: '#4c6c8c', brow: '#3c2418', browW: 4, jaw: 'strong', nose: 1, blush: 0.1, eye: 6 });
    stroke(c, SK.shade, curve([[96, 50], [106, 47], [118, 50]]), 1); stroke(c, SK.shade, curve([[97, 54], [106, 52], [116, 54]]), 1);
    if (gasp) mouthOf(c, { t: SK, talk: 1 }, 107, 99);
    sheet(g => {                                        // hair combed back, coming undone
      poly(g, '#4c2c20', curve([[54, 66], [52, 46], [66, 32], [90, 27], [112, 31], [124, 44], [112, 46], [92, 42], [76, 50], [70, 62], [68, 76], [60, 80]], true));
      onto(g, () => strands(g, ['#8c5838', '#24140c'], [[[58, 66], [62, 44], [90, 32]], [[66, 62], [76, 40], [108, 34]], [[72, 44], [94, 33], [120, 44]], [[56, 56], [66, 36], [84, 30]]], 2, 1));
    });
    stroke(c, '#4c2c20', curve([[104, 36], [112, 42], [110, 52]]), 2, 1);
    for (const [x, y] of [[124, 60], [72, 84], [119, 90]]) { poly(c, '#b8e0ff', [[x, y - 5], [x + 3, y + 1], [x, y + 3], [x - 3, y + 1]]); rect(c, '#ffffff', x - 1, y, 1, 2); }
    sheet(g => {                                        // the tape, caught over his shoulder
      stroke(g, '#f4ead4', curve([[190, 120], [160, 138], [136, 132], [130, 156], [142, 186], [128, 224]]), 9, 8);
      onto(g, () => { for (let i = 0; i < 46; i++) rect(g, '#5c4454', 128 + r() * 44, 130 + r() * 90, 1, 3); });
    });
    if (violet) { c.save(); c.globalCompositeOperation = 'source-atop'; c.globalAlpha = 0.22; rect(c, '#2c1470', 0, 0, PW, PH); c.globalAlpha = 1; glow(c, '#b080ff', 176, 80, 110, 150, 0.8); c.restore(); }
  });
}

// ---------------------------------------------------------------- the shot

// A tiny 3 by 5 font for the numbers on the board.
const FONT = ['111101101101111', '010110010010111', '111001111100111', '111001111001111', '101101111001001', '111100111001111', '111100111101111', '111001001001001', '111101111101111', '111101111001111'];
export function digits(c, v, x, y, col) {
  String(v).padStart(2, '0').split('').forEach((d, i) => {
    const g = FONT[+d];
    for (let k = 0; k < 15; k++) if (g[k] === '1') rect(c, col, x + i * 8 + (k % 3) * 2, y + Math.floor(k / 3) * 2 - 1, 2, 2);
  });
}

export function ticker(A) {
  A.image(A.bake('c23_tick_room', W, H, hall));
  const violet = A.image(A.bake('c23_tick_lit', W, H, c => { hall(c); riftLight(c); })).setAlpha(0);
  A.live((c, f) => {          // prices falling on the board
    for (let x = 130, i = 0; x < 340; x += 45) for (let y = 52; y < 136; y += 17, i++) {
      const v = Math.max(1, 99 - Math.floor((f * (1 + (i % 4))) / 3) - (i * 7) % 30), red = (f + i) % 6 < 3;
      digits(c, v, x + 5, y + 3, red ? '#ff5c4c' : '#ffd878');
      poly(c, '#ff5c4c', [[x + 27, y + 4], [x + 37, y + 4], [x + 32, y + 10]]);
    }
  });
  const frames = [0, 1, 2, 3].map(v => A.bake('c23_tick_men' + v, W, H, c => { brokers(c, v % 2, v < 2 ? LAMP : RIFT); machine(c, 438, 224); if (v > 1) riftLight(c, 0.6); }));
  const men = A.image(frames[0], 0, 0);
  let now = 0;
  A.live((c, f) => {          // tape pouring down, the tear over the board
    riftTear(c, f, CX, CY, ease((now - 2200) / 1600));
    for (let i = 0; i < 46; i++) {
      const x = (i * 71) % W + Math.sin(f / 5 + i) * 6, y = ((i * 43 + f * (3 + i % 3)) % (H + 40)) - 20, p = [[x, y], [x + Math.sin(i + f / 4) * 4, y + 7], [x + Math.sin(i + f / 4 + 2) * 3, y + 14]];
      stroke(c, '#8c7468', p.map(([a, b]) => [a + 1, b + 1]), 2); stroke(c, i % 4 ? '#fff4dc' : '#d8ccb0', p, 2);
    }
  });
  const him = A.image(broker(A, 0, 0, 0), -46, 40);
  const party = heroParty(A, { light: '#f0d0b0', land: 3600 });
  let burst = false;
  return {
    tick(t, say) {
      now = t;
      const open = ease((t - 2200) / 1600), lit = open > 0.5 ? 1 : 0;
      violet.setAlpha(open);
      men.setTexture(frames[lit * 2 + Math.floor(t / (lit ? 200 : 300)) % 2]);
      him.setTexture(broker(A, t % 2900 > 2760 ? 1 : 0, lit, lit)).setPosition(-46, 40 + (Math.floor(t / 180) % 2 && lit ? 1 : 0));
      party.tick(t);
      if (!burst && t > 2400) { burst = true; A.scene.cameras.main.shake(700, 0.006); }
      zoomTo(A, 1 + 0.1 * ease(t / 6000), 240, 90);
    }
  };
}

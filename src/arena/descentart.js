// The Descent's pictures: a shaft through eight buried ages, one cavern each,
// from a modern city at the top to the first farmers at the bottom. Every age
// is a far view and a near view (so they slide a little against each other)
// with its own moving life. Original art, painted once onto canvases.

import { W } from '../config.js';
import { canvas } from './archiveart.js';
import { addFire } from './fire.js';

export const BAND = 300;               // height of one age
export const G = 262;                  // where its ground is
const HOLE = [166, 314];               // the shaft through the ground
const FAR = 24;                        // the far view hangs over by this much

// [sky top, sky bottom, rock, rock light, rock dark, ground on top]
const LOOK = [
  ['#1c2350', '#e8845c', '#4a4458', '#6a6278', '#2a2536', '#7a7688'],
  ['#2a1c24', '#b8683a', '#5a3428', '#7c4a36', '#321c18', '#8a6a50'],
  ['#123a5c', '#7fd0d8', '#3e5a5c', '#5c7c78', '#203436', '#7aa860'],
  ['#2a1a52', '#e89a6a', '#6a4a3e', '#8e6652', '#3c2824', '#c09a5a'],
  ['#1a3848', '#b8d0a0', '#4c5a3c', '#6c7c50', '#2a3424', '#86a850'],
  ['#161440', '#d88a4a', '#9a6a3a', '#c08c50', '#5c3c22', '#e6b86a'],
  ['#2c4a86', '#f0d8b0', '#8a7c6c', '#b0a08a', '#544a42', '#98a860'],
  ['#0c0814', '#3a1c1c', '#3c2c2c', '#584038', '#1e1416', '#6a4c38']
];
const LAST = LOOK.length - 1;

const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => { const p = rgb(a), q = rgb(b); return `rgb(${p.map((v, i) => Math.round(v + (q[i] - v) * t)).join(',')})`; };
const tri = (P, c, x, y, w, h) => { for (let i = 0; i < h; i++) { const k = Math.round((i + 1) / h * w / 2); P(c, x - k, y + i, k * 2, 1); } };
const wheel = (P, c, x, y, r) => { for (let i = -r; i <= r; i++) { const k = Math.round(Math.sqrt(r * r - i * i)); P(c, x - k, y + i, k * 2, 1); } };
// a puffy cloud: shaded base, bright top
const cloud = (oval, low, high, x, y) => {
  const puffs = [[0, 3, 10, 5], [12, -1, 12, 8], [26, -3, 13, 9], [40, 1, 11, 6], [51, 4, 8, 4]];
  for (const [a, b, w, h] of puffs) oval(low, x + a, y + b + 2, w, h);
  for (const [a, b, w, h] of puffs) oval(high, x + a - 1, y + b - 1, w - 2, h - 2);
};
const dome = (P, c, hi, x, y, r, tall = 1) => {
  for (let i = 0; i < r * tall; i++) {
    const t = i / (r * tall), k = Math.round(r * Math.sqrt(1 - t * t) * (1 + 0.12 * Math.sin(t * 3)));
    P(c, x - k, y - i, k * 2, 1);
    P(hi, x - k + 1, y - i, Math.max(1, Math.round(k * 0.4)), 1);
  }
};

// ---------- the far views ----------

const farViews = [
  // today: a skyline at dusk
  ({ P, pick, r, oval, glow }) => {
    oval('#ffd9a0', 250, 196, 20, 20); glow(250, 196, 80, '255,190,120', 0.55);
    for (const [c, lo, hi, step] of [['#5a4a78', 70, 130, 17], ['#3a3560', 40, 100, 23]]) for (let x = -4; x < W; x += step) {
      const h = lo + r() * (hi - lo), w = step - 2;
      P(c, x, 290 - h, w, h + 30);
      if (r() < 0.4) P(c, x + w / 2, 290 - h - 12, 1, 12);
      for (let y = 294 - h; y < 284; y += 5) for (let a = x + 2; a < x + w - 2; a += 4) if (r() < 0.42) P(pick(['#ffd98a', '#ffb86a', '#9fd0ff']), a, y, 2, 2);
    }
  },
  // the age of steam: chimneys and a railway viaduct
  ({ P, r, glow }) => {
    glow(230, 190, 110, '255,150,80', 0.45);
    for (let x = 6; x < W; x += 34) {
      const h = 70 + r() * 50;
      P('#5c3830', x, 290 - h, 9, h); P('#74483a', x, 290 - h, 3, h); P('#2e1a1a', x - 1, 290 - h, 11, 3);
      P('#4a2c2c', x - 8, 252, 30, 60);
      for (let k = 0; k < 3; k++) { tri(P, '#3c2424', x - 3 + k * 10, 244, 10, 8); P('#ffb050', x - 5 + k * 9, 258, 4, 5); }
    }
    P('#3a2220', 0, 212, W, 8); P('#7a4c3a', 0, 211, W, 2);
    for (let x = 0; x < W; x += 30) {
      P('#3a2220', x, 220, 8, 80); P('#5a3830', x, 220, 2, 80);
      for (let i = 0; i < 8; i++) { P('#3a2220', x + 8, 220 + i, 11 - i, 1); P('#3a2220', x + 19 + i, 220 + i, 11 - i, 1); }
    }
  },
  // the age of sail: open sea
  ({ P, pick, r, oval, glow }) => {
    glow(250, 170, 120, '255,250,220', 0.5);
    for (let i = 0; i < 9; i++) { const x = r() * W, y = 70 + r() * 70; cloud(oval, '#a8d4dc', '#d8f0f0', x, y); }
    for (let x = 0; x < W; x += 2) P('#3f7c8c', x, 186 - Math.max(0, 16 * Math.sin(x / 46)) - Math.max(0, 7 * Math.sin(x / 13 + 1)), 2, 30);
    for (let y = 190; y < 324; y += 2) P(mix('#4fb0bc', '#12405e', Math.min(1, (y - 190) / 110)), 0, y, W, 2);
    for (let i = 0; i < 240; i++) { const y = 192 + r() * 110; P(pick(['rgba(255,255,255,0.35)', 'rgba(160,240,240,0.35)', 'rgba(10,50,80,0.4)']), r() * W, y, 3 + (y - 190) / 8, 1); }
  },
  // the gunpowder empires: domes and minarets at sunset
  ({ P, r, oval, glow }) => {
    oval('#ffe0a8', 238, 190, 24, 24); glow(238, 190, 100, '255,180,120', 0.6);
    for (let i = 0; i < 12; i++) P('rgba(255,180,140,0.25)', r() * W, 90 + r() * 80, 60 + r() * 60, 2);
    for (const [x, s] of [[70, 1], [176, 0.7], [300, 0.8], [400, 1.1]]) {
      dome(P, '#5a3a72', '#74508c', x, 250, 34 * s, 1.1); P('#5a3a72', x - 40 * s, 250, 80 * s, 70); P('#e8c070', x, 250 - 48 * s, 1, 10);
      for (const k of [-1, 1]) {
        const m = x + k * 48 * s;
        dome(P, '#5a3a72', '#74508c', x + k * 34 * s, 254, 10 * s, 1.1);
        P('#4c3064', m, 180, 5, 130); P('#74508c', m, 180, 1, 130); tri(P, '#4c3064', m + 2, 166, 7, 14); P('#74508c', m - 2, 204, 9, 3);
      }
    }
  },
  // the Mongol age: steppe and snowy mountains
  ({ P, pick, r, glow }) => {
    glow(300, 130, 90, '255,255,220', 0.4);
    for (const [c, snow, base, amp, f] of [['#6c8c90', '#e8f2ee', 206, 66, 61], ['#547468', '#b8d0b8', 226, 40, 43]]) for (let x = 0; x < W; x += 2) {
      const h = amp * Math.abs(Math.sin(x / f + 0.6)) + 9 * Math.abs(Math.sin(x / 9)) + 4 * Math.sin(x / 4);
      P(c, x, base - h, 2, 120);
      if (h > amp * 0.72) P(snow, x, base - h, 2, (h - amp * 0.72) * 0.7 + 2);
    }
    for (let x = 0; x < W; x += 2) P('#7c9c58', x, 228 + 7 * Math.sin(x / 50), 2, 100);
    for (let i = 0; i < 420; i++) P(pick(['#94b468', '#688848', '#a8c078']), r() * W, 238 + r() * 70, 1 + r() * 4, 1);
  },
  // the age of caravans: dunes under the first stars
  ({ P, pick, r, oval, glow }) => {
    for (let i = 0; i < 130; i++) P(pick(['#ffffff', '#ffe8b0', '#b8c8ff']), r() * W, r() * 130, 1, 1);
    oval('#fff2c8', 330, 80, 13, 13); oval('#2f1e46', 325, 77, 11, 11); glow(330, 80, 50, '255,240,200', 0.3);
    for (const [c, hi, base, amp, f, o] of [['#9c5c3c', '#bc7448', 206, 24, 58, 0], ['#b8743e', '#dc9850', 226, 20, 44, 2], ['#cc8c4a', '#f0b868', 250, 15, 70, 4]]) for (let x = 0; x < W; x += 2) {
      const y = base - amp * Math.sin(x / f + o), slope = Math.cos(x / f + o);
      P(c, x, y, 2, 120);
      if (slope > 0) P(hi, x, y, 2, 4 + 10 * slope); else P('rgba(70,30,20,0.18)', x, y, 2, 70);
    }
  },
  // the classical age: temples on the hills
  ({ P, r, oval, glow }) => {
    glow(230, 110, 120, '255,255,230', 0.5);
    for (let i = 0; i < 7; i++) { const x = r() * W, y = 60 + r() * 60; cloud(oval, '#b4bcd0', '#f0ece4', x, y); }
    for (let x = 0; x < W; x += 2) { P('#9aa8bc', x, 214 - 24 * Math.abs(Math.sin(x / 70)), 2, 110); P('#8c9c70', x, 240 - 22 * Math.abs(Math.sin(x / 52 + 1.2)), 2, 90); }
    for (const [x, y, s] of [[206, 186, 1], [80, 206, 0.8], [390, 204, 0.8]]) {
      const w = 66 * s;
      tri(P, '#d8ccb4', x, y, w + 6, 10); P('#f0e6d0', x - w / 2, y + 10, w, 4); P('#c0b298', x - w / 2, y + 36, w, 5);
      for (let k = 0; k < 6; k++) { const a = x - w / 2 + 2 + k * (w - 6) / 5; P('#f0e6d0', a, y + 14, 3, 22); P('#b8aa90', a + 2, y + 14, 1, 22); }
    }
  },
  // the first farmers: a cave with painted walls
  ({ P, pick, r, glow }) => {
    for (let i = 0; i < 420; i++) P(pick(['#241820', '#2e1e24', '#140c14', '#382428']), r() * W, r() * 324, 8 + r() * 22, 3 + r() * 5);
    glow(240, 250, 170, '255,130,60', 0.4);
    const beast = (x, y, s, c, horn) => {
      P(c, x, y, 20 * s, 8 * s); P(c, x + 18 * s, y - 4 * s, 7 * s, 7 * s); P(c, x - 3 * s, y + s, 3 * s, s);
      for (const k of [1, 5, 14, 18]) P(c, x + k * s, y + 8 * s, 2 * s, 7 * s);
      if (horn) { P(c, x + 22 * s, y - 9 * s, s, 5 * s); P(c, x + 25 * s, y - 8 * s, s, 4 * s); }
    };
    beast(176, 120, 2, '#a8502c', true); beast(256, 156, 1, '#c87038', true); beast(290, 136, 1, '#8a3c24', false);
    // hunters with bows
    for (const [x, y] of [[196, 180], [214, 184], [268, 112], [284, 106]]) {
      P('#d88848', x, y, 2, 7); P('#d88848', x - 1, y - 3, 3, 3); P('#d88848', x + 2, y + 2, 5, 1); P('#d88848', x + 6, y - 1, 1, 7);
      P('#d88848', x - 1, y + 7, 1, 5); P('#d88848', x + 2, y + 7, 1, 5);
    }
    // hand prints
    for (const [x, y] of [[166, 90], [306, 184]]) { P('#c86a44', x, y, 7, 7); for (let k = 0; k < 4; k++) P('#c86a44', x + k * 2, y - 5, 1, 5); P('#c86a44', x + 8, y + 1, 2, 2); }
  }
];

// ---------- the near views: what stands on the two ledges ----------

const nearViews = [
  // today
  ({ P, r }) => {
    const block = (x, w, h, c, hi, win) => {
      P('#14122a', x - 1, G - h - 1, w + 2, h + 1); P(c, x, G - h, w, h); P(hi, x, G - h, 3, h); P(hi, x, G - h, w, 2);
      for (let y = G - h + 6; y < G - 12; y += 8) for (let a = x + 6; a < x + w - 5; a += 7) P(r() < 0.6 ? win : '#1c1c38', a, y, 4, 5);
      P('#1c1c38', x + w / 2 - 4, G - 10, 8, 10); P('#ffe6a0', x + w / 2 - 3, G - 9, 6, 2);
    };
    block(34, 40, 148, '#3c4c7c', '#6478b0', '#ffdf90'); block(80, 46, 104, '#56406c', '#8064a0', '#9fe0ff'); block(130, 24, 66, '#3c5c68', '#5c8894', '#ffdf90');
    block(328, 30, 82, '#6c4450', '#a06874', '#ffdf90'); block(364, 46, 162, '#344a6c', '#5874a4', '#b0e8ff'); block(414, 30, 118, '#4c4474', '#7064a4', '#ffcf80');
    // masts, a dish and a neon sign
    P('#8a8aa8', 53, 84, 2, 30); P('#c8c8e0', 378, 92, 14, 2); P('#c8c8e0', 384, 94, 2, 6); P('#c8c8e0', 380, 86, 10, 6); P('#7c7c9c', 383, 88, 4, 2);
    P('#1a1430', 84, 172, 38, 18); P('#ff5aa0', 86, 174, 34, 14); P('#ffffff', 90, 178, 18, 2); P('#ffe070', 90, 183, 26, 2);
    for (const x of [24, 158, 320, 452]) { P('#22222e', x, 238, 2, 24); P('#22222e', x - 5, 238, 7, 2); P('#fff0b0', x - 6, 240, 5, 2); P('rgba(255,240,170,0.16)', x - 12, 242, 16, 20); }
    for (const [x, c] of [[4, '#d04848'], [450, '#48a0d0']]) { P('#14122a', x, 252, 22, 8); P(c, x + 1, 253, 20, 5); P(c, x + 5, 248, 11, 5); P('#b8e8ff', x + 6, 249, 9, 3); P('#101018', x + 3, 258, 4, 4); P('#101018', x + 15, 258, 4, 4); }
  },
  // the age of steam
  ({ P }) => {
    const brick = (x, y, w, h, c, d) => {
      P('#1a0e10', x - 1, y - 1, w + 2, h + 1); P(c, x, y, w, h);
      for (let b = y + 3, n = 0; b < y + h; b += 4, n++) { P(d, x, b, w, 1); for (let a = x + (n % 2) * 4; a < x + w; a += 8) P(d, a, b - 3, 1, 3); }
    };
    // a mill with a saw-tooth roof
    brick(24, 176, 104, 86, '#984e38', '#743828');
    for (let k = 0; k < 4; k++) {
      tri(P, '#3c2a30', 37 + k * 26, 162, 26, 14); P('#ffd070', 34 + k * 26, 170, 8, 5);
      P('#2a1818', 32 + k * 24, 190, 14, 22); P('#ffc860', 33 + k * 24, 191, 12, 20); P('#2a1818', 38 + k * 24, 191, 1, 20); P('#2a1818', 33 + k * 24, 200, 12, 1);
    }
    P('#2a1818', 62, 226, 30, 36); P('#ff9a40', 65, 229, 24, 33); P('#40241c', 76, 229, 2, 33);
    brick(134, 112, 18, 150, '#a85a40', '#7c3c2c'); P('#341c1c', 131, 108, 24, 6);
    // a station with a clock, and an engine at the platform
    brick(330, 200, 60, 62, '#8a4a3c', '#683428'); tri(P, '#3c2a30', 360, 180, 72, 20); P('#f0e0b0', 354, 187, 12, 12); P('#402020', 359, 189, 1, 5); P('#402020', 360, 193, 4, 1);
    for (const x of [338, 370]) { P('#2a1818', x, 212, 12, 16); P('#ffc860', x + 1, 213, 10, 14); P('#2a1818', x + 5, 213, 1, 14); }
    P('#2a1818', 353, 238, 14, 24);
    P('#20161a', 398, 226, 54, 22); P('#3c5a48', 400, 228, 50, 18); P('#5c8468', 400, 228, 50, 4); P('#20161a', 434, 206, 18, 24); P('#3c5a48', 436, 210, 14, 18); P('#ffd070', 439, 213, 8, 7);
    P('#20161a', 404, 212, 8, 16); P('#c89a48', 402, 210, 12, 3); P('#c89a48', 420, 222, 8, 6);
    for (const x of [409, 425, 441]) { wheel(P, '#1a1014', x, 253, 8); wheel(P, '#b04838', x, 253, 6); wheel(P, '#1a1014', x, 253, 4); P('#e0b060', x - 2, 251, 4, 4); }
    for (const x of [12, 318]) { P('#181014', x, 224, 3, 38); P('#181014', x - 3, 216, 9, 9); P('#ffe090', x - 1, 218, 5, 5); }
  },
  // the age of sail
  ({ P }) => {
    // a lighthouse
    for (let y = 120; y < G; y++) {
      const k = 10 + (y - 120) / 16;
      P(Math.floor((y - 120) / 22) % 2 ? '#c84848' : '#f4ecdc', 60 - k, y, k * 2, 1);
      P('rgba(0,0,0,0.18)', 60 + k * 0.3, y, k * 0.7, 1); P('rgba(255,255,255,0.3)', 60 - k, y, 2, 1);
    }
    P('#28343c', 46, 117, 28, 4); P('#ffe890', 52, 103, 16, 14); P('#fffbe0', 56, 105, 8, 10); P('#28343c', 51, 103, 2, 14); P('#28343c', 67, 103, 2, 14); tri(P, '#983838', 60, 92, 24, 11); P('#28343c', 60, 86, 1, 7);
    P('#28343c', 56, 247, 9, 15); P('#8a5a34', 57, 248, 7, 14);
    // a timber harbour house
    P('#2c2420', 93, 209, 60, 53); P('#e8dcc0', 95, 211, 56, 51);
    for (const x of [95, 121, 148]) P('#6a4428', x, 211, 3, 51);
    P('#6a4428', 95, 234, 56, 3);
    for (let i = 0; i < 24; i++) P(i % 4 ? '#8a3c30' : '#6c2c26', 90 + i * 0.5, 210 - i, 66 - i, 1);
    for (const x of [102, 130]) { P('#3a5a70', x, 217, 12, 12); P('#ffe090', x + 1, 218, 10, 10); P('#3a5a70', x + 5, 218, 1, 10); }
    P('#5c3820', 116, 241, 13, 21);
    // a ship at the quay on the other side
    for (const [x, h] of [[350, 112], [386, 130], [420, 96]]) {
      P('#4c2e1c', x, 228 - h, 3, h);
      for (const [a, b, w] of [[12, 34, 26], [50, 40, 33]]) {
        for (let i = 0; i < b; i++) { const k = w / 2 + 3 * Math.sin(i / b * 3.14); P('#f6eed8', x + 1 - k, 228 - h + a + i, k * 2, 1); P('#d4c6a4', x + 1 + k * 0.4, 228 - h + a + i, k * 0.6, 1); }
        P('#4c2e1c', x - w / 2 - 2, 228 - h + a - 2, w + 7, 2);
      }
      P('#d04848', x + 3, 226 - h, 12, 5);
    }
    for (let i = 0; i < 34; i++) { P('#2c1a14', 322 + i * 0.7, 228 + i, 128 - i * 1.5, 1); P(i % 6 === 5 ? '#5a3420' : '#8a5630', 324 + i * 0.7, 228 + i, 124 - i * 1.5, 1); }
    P('#e0b050', 324, 232, 122, 2);
    for (let k = 0; k < 6; k++) { P('#241410', 340 + k * 16, 238, 7, 6); P('#686868', 342 + k * 16, 240, 3, 3); }
    P('#8a5630', 426, 214, 24, 15); P('#e0b050', 426, 213, 24, 2); P('#ffe090', 431, 218, 5, 5); P('#ffe090', 440, 218, 5, 5);
    for (const x of [156, 14, 25]) { P('#2c1a14', x - 1, 248, 11, 14); P('#a06a38', x, 249, 9, 13); P('#504848', x, 252, 9, 1); P('#504848', x, 258, 9, 1); }
  },
  // the gunpowder empires
  ({ P, r }) => {
    const pale = '#f0dcc0', shade = '#c4a68c', tile = '#3c8c9c', light = '#70c8cc', gold = '#f0c858';
    // a great mosque
    P('#30202c', 33, 198, 98, 64); P(pale, 35, 200, 94, 62); P(shade, 108, 200, 21, 62);
    dome(P, '#30202c', '#30202c', 82, 200, 36, 1.1); dome(P, tile, light, 82, 200, 34, 1.1); P(gold, 81, 152, 2, 12); P(gold, 79, 150, 6, 2);
    for (const x of [46, 118]) { dome(P, tile, light, x, 200, 11, 1.1); P(gold, x, 182, 1, 6); }
    P(tile, 35, 204, 94, 3); P(gold, 35, 208, 94, 1);
    for (const [x, w, h] of [[44, 14, 30], [71, 22, 44], [106, 14, 30]]) {
      dome(P, shade, shade, x + w / 2, G - h + 8, w / 2 + 2, 1.2); P(shade, x - 2, G - h + 8, w + 4, h - 8);
      dome(P, '#44304c', '#44304c', x + w / 2, G - h + 10, w / 2, 1.2); P('#44304c', x, G - h + 10, w, h - 10); P('#ffcf78', x + w / 2 - 2, G - 14, 4, 8);
    }
    for (const x of [18, 142]) {
      P('#30202c', x - 1, 120, 12, 142); P(pale, x, 120, 10, 142); P(shade, x + 6, 120, 4, 142);
      for (const y of [146, 186]) { P('#30202c', x - 4, y - 1, 18, 7); P(pale, x - 3, y, 16, 4); P(tile, x - 3, y + 4, 16, 1); }
      tri(P, tile, x + 5, 98, 14, 22); P(gold, x + 4, 90, 2, 9);
    }
    // a fort with a cannon
    P('#2c1c1c', 327, 187, 126, 75); P('#a8684c', 329, 189, 122, 73);
    for (let y = 195, n = 0; y < G; y += 7, n++) for (let x = 329 + (n % 2) * 6; x < 448; x += 13) { const w = Math.min(12, 451 - x); P('#8a5040', x, y, w, 1); P('#8a5040', x, y, 1, 7); if (r() < 0.2 && w > 11) P('#c08060', x + 2, y + 2, 9, 4); }
    for (let x = 329; x < 444; x += 14) { P('#2c1c1c', x - 1, 177, 11, 13); P('#a8684c', x, 179, 9, 11); P('#cc8c68', x, 179, 9, 2); }
    dome(P, '#2c1c1c', '#2c1c1c', 390, 226, 16, 1.2); P('#2c1c1c', 374, 226, 32, 36); P('#6c4428', 377, 228, 26, 34);
    for (let x = 380; x < 402; x += 6) P('#44281c', x, 226, 1, 36);
    for (const y of [236, 250]) P('#e0b050', 377, y, 26, 2);
    P('#44281c', 338, 246, 24, 6); P('#20202c', 324, 237, 32, 9); P('#60607c', 324, 238, 32, 2); P('#20202c', 320, 235, 6, 13);
    wheel(P, '#44281c', 347, 254, 8); wheel(P, '#a87040', 347, 254, 5); wheel(P, '#44281c', 347, 254, 2);
    for (const [x, y] of [[420, 256], [428, 256], [424, 250]]) { P('#20202c', x, y, 7, 6); P('#60607c', x + 1, y + 1, 2, 2); }
  },
  // the Mongol age
  ({ P, pick, r }) => {
    const ger = (x, w, h, band) => {
      P('#2c2824', x - w / 2 - 1, G - h - 1, w + 2, h + 1); P('#f0e8d4', x - w / 2, G - h, w, h); P('#c8bca0', x + w / 4, G - h, w / 4, h);
      for (let i = 0; i < h * 0.7; i++) { const k = w / 2 + 2 - i * (w / 2 - 5) / (h * 0.7); P('#fbf6e8', x - k, G - h - i, k * 2, 1); P('#d4c8ac', x + k * 0.4, G - h - i, k * 0.6, 1); }
      P('#8a5a34', x - 4, G - h * 1.7 - 3, 8, 4); P(band, x - w / 2, G - h + 3, w, 4);
      for (let a = x - w / 2 + 2; a < x + w / 2 - 2; a += 7) P('#f0c858', a, G - h + 4, 3, 2);
      P('#6c2c24', x - 6, G - h + 8, 12, h - 8); P('#c8483c', x - 5, G - h + 9, 10, h - 9); P('#f0c858', x - 1, G - h + 11, 2, h - 13);
    };
    ger(58, 70, 34, '#3c74a8'); ger(126, 46, 24, '#b84838'); ger(422, 54, 28, '#b84838');
    for (const [x, c] of [[14, '#3c74a8'], [98, '#c8483c'], [324, '#3c74a8']]) {
      P('#4c3424', x, 176, 2, 86); P('#f0c858', x - 1, 172, 4, 5); P(c, x + 2, 180, 15, 24); P('#f0c858', x + 2, 180, 15, 2); P('#f0c858', x + 7, 188, 6, 6); P('#241c18', x - 2, 178, 2, 9); P('#241c18', x + 2, 204, 13, 1);
    }
    // a watchtower
    for (const x of [344, 376]) P('#5c3c24', x, 150, 4, 112);
    for (let y = 170; y < 250; y += 22) { P('#5c3c24', 344, y, 36, 3); for (let i = 0; i < 18; i++) P('#48301c', 347 + i * 1.6, y + 3 + i, 3, 2); }
    P('#2c2018', 334, 136, 56, 18); P('#8a5c34', 336, 138, 52, 14); for (let x = 340; x < 388; x += 8) P('#6c4426', x, 138, 1, 14);
    for (const x of [338, 384]) P('#5c3c24', x, 130, 2, 8);
    tri(P, '#a84438', 362, 112, 66, 20);
    for (let i = 0; i < 130; i++) P(pick(['#a0c060', '#688c3c', '#c0d478']), (r() < 0.5 ? 0 : 320) + r() * 160, G - 2 - r() * 4, 1, 5);
  },
  // the age of caravans
  ({ P, r, oval }) => {
    const house = (x, w, h, c) => {
      P('#3c2418', x - 1, G - h - 1, w + 2, h + 1); P(c, x, G - h, w, h); P('rgba(60,20,10,0.25)', x + w * 0.65, G - h, w * 0.35, h); P('rgba(255,230,170,0.4)', x, G - h, w, 2);
      for (let a = x + 4; a < x + w - 2; a += 9) P('#5c3820', a, G - h + 8, 3, 3);
      for (let a = x; a < x + w - 3; a += 8) { P('#3c2418', a - 1, G - h - 6, 6, 6); P(c, a, G - h - 5, 4, 6); }
    };
    house(26, 46, 92, '#c48850'); house(66, 54, 62, '#d89c5c'); house(118, 36, 42, '#c08048');
    for (const [x, y, w, h] of [[38, 190, 8, 13], [54, 190, 8, 13], [78, 216, 9, 13], [101, 216, 9, 13]]) { dome(P, '#4c2c1c', '#4c2c1c', x + w / 2, y + 2, w / 2, 1); P('#4c2c1c', x, y + 2, w, h - 2); P('#ffc860', x + 2, y + 4, w - 4, h - 6); }
    for (const [x, w, h] of [[42, 12, 22], [88, 14, 26], [130, 12, 20]]) { dome(P, '#3c2418', '#3c2418', x + w / 2, G - h + 6, w / 2, 1.1); P('#3c2418', x, G - h + 6, w, h - 6); }
    for (let i = 0; i < 26; i++) P(i % 8 < 4 ? '#b83c38' : '#f0dcb0', 118 + i * 1.6, 234, 2, 6);
    P('#5c3820', 117, 238, 1, 24); P('#5c3820', 159, 238, 1, 24);
    // palms round a pool, and a well
    for (const [x, h, l] of [[346, 84, 3], [440, 100, -5], [398, 60, 2]]) {
      for (let i = 0; i < h; i++) { const q = x + l * Math.sin(i / h * 2); P('#5c3820', q - 1, G - i, 6, 1); P(i % 5 ? '#946034' : '#70441f', q, G - i, 4, 1); }
      const tx = x + l * 0.9 + 2, ty = G - h;
      for (const [dx, dy] of [[-1, 0.2], [-0.9, -0.4], [-0.4, -0.8], [0.4, -0.8], [0.9, -0.4], [1, 0.2], [-0.7, 0.7], [0.7, 0.7]]) for (let i = 0; i < 24; i++) { const a = tx + dx * i, b = ty + dy * i * 0.7 + i * i * 0.025; P('#2c5c30', a, b, 2, 4); P('#58a048', a, b, 2, 2); }
      for (const k of [-3, 1, 4]) P('#b86a28', tx + k, ty + 3, 3, 4);
    }
    oval('#2c5c68', 372, 260, 32, 5); oval('#78c8c8', 370, 260, 26, 3);
    for (let i = 0; i < 30; i++) P('#4c8c40', 338 + r() * 66, G - 5 - r() * 4, 1, 8);
    P('#3c2418', 408, 246, 22, 16); P('#c89c68', 410, 247, 18, 15); P('#a07848', 410, 252, 18, 1); P('#3c2418', 409, 228, 2, 20); P('#3c2418', 427, 228, 2, 20); P('#8a5430', 405, 226, 28, 3); P('#d8c090', 418, 229, 1, 14);
  },
  // the classical age
  ({ P }) => {
    const white = '#f4ead6', low = '#c4b498', gold = '#f0c858', line = '#4c4438';
    // a temple on three steps
    for (let i = 0; i < 3; i++) { const x = 26 - i * 4, w = 128 + i * 8; P(line, x - 1, 243 + i * 6, w + 2, 7); P(white, x, 244 + i * 6, w, 4); P(low, x, 248 + i * 6, w, 2); }
    for (let k = 0; k < 6; k++) {
      const x = 32 + k * 21;
      if (k < 5) P('#40587c', x + 11, 168, 10, 76);
      P(line, x - 1, 168, 13, 76); P(white, x, 168, 11, 76); P(low, x + 7, 168, 4, 76);
      for (const a of [2, 5]) P('#dccdb0', x + a, 172, 1, 68);
      P(white, x - 2, 164, 15, 5); P(white, x - 2, 240, 15, 4);
    }
    P(line, 25, 151, 130, 14); P(white, 26, 152, 128, 12); for (let x = 30; x < 150; x += 12) { P('#3c6ca8', x, 154, 7, 7); P(gold, x + 2, 156, 3, 3); }
    tri(P, line, 90, 120, 140, 32); tri(P, white, 90, 123, 130, 28); tri(P, '#b85c44', 90, 129, 100, 20); P(gold, 86, 136, 8, 11); P(gold, 72, 142, 8, 6); P(gold, 100, 142, 8, 6); P(gold, 88, 113, 4, 8);
    // a stepped tomb
    for (let k = 0; k < 6; k++) {
      const x = 350 + k * 9, y = G - (k + 1) * 18, w = 102 - k * 18;
      P(line, x - 1, y - 1, w + 2, 19); P('#dcb478', x, y, w, 18); P('#f8dca4', x, y, w, 3); P('#b08850', x + w * 0.7, y + 3, w * 0.3, 15);
      for (let a = x + 6; a < x + w - 8; a += 14) P('#b48c58', a, y + 9, 8, 1);
    }
    P('#4c3424', 392, 238, 16, 24); P('#241810', 395, 241, 10, 21);
    // a seated lion
    P(line, 317, 250, 32, 12); P(low, 318, 251, 30, 11); P('#dcb478', 324, 238, 20, 13); P('#b08850', 338, 240, 7, 11); P('#dcb478', 322, 238, 5, 13);
    P('#b08850', 318, 224, 17, 17); P('#dcb478', 320, 228, 11, 11); P('#4c3424', 322, 231, 2, 2); P('#4c3424', 327, 231, 2, 2); P('#4c3424', 324, 235, 3, 2); P('#b08850', 345, 244, 5, 3);
    for (const x of [8, 161, 456]) { P('#6a4c30', x, 240, 3, 22); for (let i = 0; i < 44; i++) { const k = 6 * Math.sin(i / 44 * 3.1); P(i % 3 ? '#4c7444' : '#6c9c58', x + 1 - k, 246 - i, k * 2 + 1, 1); } }
  },
  // the first farmers
  ({ P, pick, r, oval }) => {
    const hut = (x, w, h) => {
      for (let i = 0; i < h; i++) { const t = i / h, k = w / 2 * Math.sqrt(1 - t * t * 0.95); P('#24140e', x - k - 1, G - 1 - i, k * 2 + 2, 1); P(i % 6 === 5 ? '#6c4420' : pick(['#b8803c', '#a87030', '#c89048']), x - k, G - 1 - i, k * 2, 1); P('rgba(30,10,10,0.35)', x + k * 0.3, G - 1 - i, k * 0.7, 1); }
      P('#180c0c', x - 7, G - 22, 14, 22); P('#8c4420', x - 4, G - 12, 8, 12);
    };
    hut(54, 62, 54); hut(116, 44, 38);
    for (let k = 0; k < 20; k++) { const x = 322 + k * 3.2, h = 20 + r() * 12; P('#8c6c24', x, G - h, 1, h); for (let i = 0; i < 5; i++) { P('#f0c850', x - 1, G - h - 8 + i * 2, 1, 2); P('#d8a438', x + 1, G - h - 7 + i * 2, 1, 2); } }
    // standing stones with a lintel
    for (const [x, h] of [[394, 78], [432, 78]]) { P('#140c10', x - 1, G - h - 1, 16, h + 1); P('#706070', x, G - h, 14, h); P('#948294', x, G - h, 4, h); P('#4c3c4c', x + 10, G - h, 4, h); for (let i = 0; i < 9; i++) P(pick(['#5c4c5c', '#a494a0']), x + r() * 11, G - 4 - r() * (h - 6), 3, 2); }
    P('#140c10', 387, 170, 68, 15); P('#706070', 388, 171, 66, 13); P('#948294', 388, 171, 66, 4); P('#d8804c', 414, 178, 13, 2); P('#d8804c', 419, 175, 2, 7);
    for (const x of [150, 163]) { oval('#24140e', x, G - 7, 8, 8); oval('#b4643c', x, G - 7, 6, 7); P('#b4643c', x - 3, G - 16, 6, 5); P('#24140e', x - 3, G - 17, 6, 1); P('#f0d0a0', x - 5, G - 9, 10, 1); P('#f0d0a0', x - 5, G - 6, 10, 1); }
    for (let k = 0; k < 11; k++) { const x = 4 + (k * 47) % 474, h = 14 + r() * 28; for (let i = 0; i < h; i++) P(i % 5 ? '#443034' : '#5c4444', x - (h - i) / 6, i, (h - i) / 3 + 1, 1); }
  }
];

// What lies buried in the rock under each age.
const buried = [
  (P, x, y) => { P('#c8c8d8', x, y, 7, 11); P('#303048', x + 1, y + 1, 5, 8); },
  (P, x, y) => { for (const [a, b] of [[0, 3], [3, 0], [6, 3], [3, 6], [1, 1], [5, 1], [1, 5], [5, 5]]) P('#b08848', x + a, y + b, 3, 3); P('#3c2418', x + 3, y + 3, 3, 3); },
  (P, x, y) => { P('#a0a8b0', x + 4, y, 2, 11); P('#a0a8b0', x + 2, y + 2, 6, 2); P('#a0a8b0', x, y + 7, 2, 3); P('#a0a8b0', x + 8, y + 7, 2, 3); P('#a0a8b0', x + 1, y + 10, 8, 2); },
  (P, x, y) => { P('#f0c858', x + 1, y, 5, 7); P('#f0c858', x, y + 1, 7, 5); P('#fff0a0', x + 1, y + 1, 3, 3); P('#b08830', x + 5, y + 4, 2, 2); },
  (P, x, y) => { P('#c89848', x, y + 4, 4, 2); P('#c89848', x + 4, y + 1, 2, 8); P('#c8c8d8', x + 6, y + 4, 11, 2); P('#f0f0f8', x + 6, y + 4, 11, 1); },
  (P, x, y) => { P('#4c8c94', x + 2, y, 4, 3); P('#4c8c94', x, y + 3, 8, 7); P('#a8dce0', x + 1, y + 4, 2, 4); },
  (P, x, y) => { P('#c87848', x + 1, y, 6, 3); P('#c87848', x, y + 3, 8, 6); P('#24140e', x, y + 5, 8, 1); },
  (P, x, y) => { P('#e8dcc8', x, y + 2, 12, 2); P('#e8dcc8', x - 1, y, 3, 6); P('#e8dcc8', x + 11, y, 3, 6); }
];

function paintFar(scene, i) {
  return canvas(scene, `descent_far${i}`, W, BAND + FAR, t => {
    const [a, b, , , dark] = LOOK[i];
    for (let y = 0; y < BAND + FAR; y += 3) t.P(mix(a, b, Math.min(1, y / 230)), 0, y, W, 3);
    for (let n = 0; n < 500; n++) { const y = t.r() * 200; t.P(mix(a, b, Math.min(1, (y + 14) / 230)), t.r() * W, y, 4, 1); }
    farViews[i](t);
    for (let k = 0; k < 10; k++) t.P(`rgba(${rgb(dark).join(',')},0.1)`, 0, 0, W, 60 - k * 4);
  });
}

function paintNear(scene, i) {
  return canvas(scene, `descent_near${i}`, W, BAND, t => {
    const { P, r, pick } = t, [, , rock, hi, dark, top] = LOOK[i], last = i === LAST, below = LOOK[Math.min(i + 1, LAST)][2];
    nearViews[i](t);
    // the cave walls at both sides
    for (let y = 0; y < G; y += 3) {
      const k = Math.round(9 + 6 * Math.sin(y / 23 + i) + 4 * Math.sin(y / 7));
      P(dark, 0, y, k + 3, 3); P(rock, 0, y, k, 3); P(hi, k - 3, y, 2, 3);
      P(dark, W - k - 3, y, k + 3, 3); P(rock, W - k, y, k, 3); P(hi, W - k, y, 1, 3);
    }
    // the ground, in layers, with the shaft through it
    const edge = y => Math.round(5 * Math.sin((y - G) / 5 + i) + 3 * Math.sin((y - G) / 2));
    const sides = y => (last ? [W / 2, W / 2] : [HOLE[0] + edge(y), HOLE[1] - edge(y)]);
    for (let y = G; y < BAND; y++) {
      const d = y - G, [l, e] = sides(y);
      const c = d < 3 ? top : d < 12 ? rock : d < 22 ? dark : mix(rock, below, (d - 22) / 16);
      P(c, 0, y, l, 1); P(c, e, y, W - e, 1);
    }
    for (let n = 0; n < 170; n++) {
      const x = r() * W, y = G + 4 + r() * 32;
      if (!last && x > HOLE[0] - 20 && x < HOLE[1] + 10) continue;
      P(pick([hi, dark, rock, 'rgba(0,0,0,0.25)']), x, y, 2 + r() * 8, 1 + r() * 2);
    }
    if (!last) for (let y = G; y < BAND; y++) { const [l, e] = sides(y); P(hi, l - 3, y, 2, 1); P('#0a0612', l - 1, y, 1, 1); P('#0a0612', e, y, 1, 1); P(hi, e + 1, y, 1, 1); }
    for (const x of [40, 118, 346, 430]) buried[i](P, Math.round(x + r() * 20), Math.round(G + 12 + r() * 10));
  });
}

// The stone disc the diver rides down on.
export function paintDisc(scene) {
  return canvas(scene, 'descent_disc', 64, 22, ({ P, oval }) => {
    oval('#140e24', 32, 11, 31, 10); oval('#3a3360', 32, 12, 29, 8); oval('#8d82c0', 32, 8, 29, 7); oval('#5c5288', 32, 8, 24, 5);
    oval('#7df0ff', 32, 8, 17, 3.4); oval('#4a4274', 32, 8, 14, 2.4);
    for (const [x, y] of [[8, 14], [20, 17], [41, 17], [53, 14]]) P('#7df0ff', x, y, 3, 2);
  });
}

// ---------- little moving things ----------

function rider(P, f) {
  P('#4c2c1c', 3, 10, 13, 5); P('#4c2c1c', 14, 6, 3, 6); P('#4c2c1c', 16, 6, 4, 3); P('#241410', 13, 5, 2, 6); P('#241410', 0, 10, 4, 2);
  for (const [a, b] of f ? [[2, 0], [6, 1], [11, 0], [15, 1]] : [[4, 1], [5, 0], [13, 1], [12, 0]]) P('#3c2014', a, 14 + b, 2, 5);
  P('#3c74a8', 7, 4, 5, 7); P('#e0a878', 8, 1, 3, 3); P('#b84838', 7, 0, 5, 2); P('#f0c858', 7, 8, 5, 1);
}
function camel(P, f) {
  const c = '#5c3420';
  P(c, 4, 8, 15, 6); P('#8c5430', 4, 8, 15, 2); P(c, 8, 4, 6, 5); P(c, 19, 5, 2, 7); P(c, 19, 3, 6, 3); P('#b83c38', 7, 6, 9, 5); P('#f0c858', 7, 8, 9, 1); P('#d8c090', 9, 0, 4, 5); P(c, 3, 9, 1, 5);
  for (const [a, b] of f ? [[4, 0], [8, 1], [13, 0], [17, 1]] : [[5, 1], [6, 0], [15, 1], [15, 0]]) P(c, a, 14, 2, 8 - b);
}
const sprites = {
  plane: [30, 10, ({ P }) => { P('#e8ecf8', 2, 4, 25, 4); P('#e8ecf8', 0, 1, 4, 5); P('#b0bcd8', 10, 6, 8, 4); P('#5c88c0', 23, 4, 4, 2); P('#5c88c0', 6, 5, 14, 1); }],
  train: [88, 20, ({ P }) => {
    P('#201418', 64, 4, 22, 12); P('#944034', 65, 5, 20, 10); P('#201418', 64, 0, 9, 8); P('#ffd070', 66, 2, 5, 4); P('#201418', 78, 0, 4, 5); P('#e0b050', 85, 8, 3, 4);
    for (const x of [0, 31]) { P('#201418', x, 2, 29, 14); P('#40604c', x + 1, 3, 27, 12); for (let k = 0; k < 4; k++) P('#ffd88a', x + 3 + k * 6, 5, 4, 5); P('#201418', x + 29, 12, 2, 2); }
    for (const x of [3, 20, 34, 51, 66, 74, 81]) { P('#100a0c', x, 14, 5, 5); P('#a09088', x + 2, 16, 1, 1); }
  }],
  ship: [46, 40, ({ P }) => {
    for (const [x, h] of [[12, 22], [23, 28], [34, 20]]) { P('#3c2418', x, 30 - h, 1, h); P('#fbf4e0', x - 5, 32 - h, 11, h * 0.42); P('#fbf4e0', x - 5, 32 - h * 0.5, 11, h * 0.4); P('#d4c6a4', x + 3, 32 - h, 3, h * 0.42); P('#d4c6a4', x + 3, 32 - h * 0.5, 3, h * 0.4); }
    for (let i = 0; i < 9; i++) P(i === 2 ? '#e0b050' : '#6c4028', 3 + i, 30 + i, 40 - i * 2, 1);
    P('#d04848', 24, 1, 6, 3);
  }],
  riderA: [22, 20, ({ P }) => rider(P, 0)], riderB: [22, 20, ({ P }) => rider(P, 1)],
  camelA: [26, 24, ({ P }) => camel(P, 0)], camelB: [26, 24, ({ P }) => camel(P, 1)],
  bird: [9, 4, ({ P }) => { P('#2c2438', 0, 0, 3, 1); P('#2c2438', 2, 1, 2, 1); P('#2c2438', 4, 2, 1, 1); P('#2c2438', 5, 1, 2, 1); P('#2c2438', 6, 0, 3, 1); }],
  gear: [42, 42, ({ P, oval, g }) => {
    g.save(); g.translate(21, 21);
    for (let k = 0; k < 10; k++) { g.rotate(Math.PI / 5); g.fillStyle = '#6c4a28'; g.fillRect(-3, -20, 6, 8); g.fillStyle = '#a87c40'; g.fillRect(-2, -19, 4, 6); }
    g.restore();
    oval('#6c4a28', 21, 21, 15, 15); oval('#a87c40', 21, 21, 13, 13); oval('#4c3018', 21, 21, 8, 8); P('#a87c40', 19, 10, 4, 22); P('#a87c40', 10, 19, 22, 4); oval('#d8ac60', 21, 21, 4, 4);
  }]
};

// Builds the whole shaft. Move it with update(time, dt, top), where `top` is how
// far down the top of the screen is.
export function buildShaft(scene) {
  for (const k in sprites) canvas(scene, 'descent_' + k, ...sprites[k]);
  const root = scene.add.container(0, 0), near = scene.add.container(0, 0), moves = [];
  const far = LOOK.map((_, i) => {
    const c = scene.add.container(0, i * BAND);
    c.add(scene.add.image(0, 0, paintFar(scene, i)).setOrigin(0));
    root.add(c);
    return c;
  });
  LOOK.forEach((_, i) => near.add(scene.add.image(0, i * BAND, paintNear(scene, i)).setOrigin(0)));
  root.add(near);

  const put = (c, key, x, y) => { const o = scene.add.image(x, y, 'descent_' + key); c.add(o); return o; };
  const across = (age, keys, x, y, speed, span = 620) => {
    const o = put(far[age], keys[0], x, y);
    moves.push([age, (t, dt) => {
      o.x += speed * dt / 1000;
      if (o.x > span - 70) o.x -= span;
      if (keys[1]) o.setTexture('descent_' + keys[Math.floor(t / 150 + y) % 2]);
    }]);
    return o;
  };
  const smoke = (age, c, at, tint, rise) => {
    for (let k = 0; k < 6; k++) {
      const o = scene.add.circle(0, 0, 5, tint).setAlpha(0);
      let life = k / 6, x = 0, y = 0;
      c.add(o);
      moves.push([age, (t, dt) => {
        life += dt / 2600;
        if (life >= 1) { life %= 1; [x, y] = at(); }
        o.setPosition(x - life * 14, y - life * rise).setScale(0.4 + life * 1.5).setAlpha(x ? 0.5 * (1 - life) : 0);
      }]);
    }
  };

  across(0, ['plane'], 40, 96, 26);
  const beacon = scene.add.rectangle(54, 84, 6, 6, 0xff6060);
  near.add(beacon);
  moves.push([0, t => beacon.setAlpha(t % 1400 < 500 ? 1 : 0)]);

  for (const [x, y, s, v] of [[304, 92, 1, 0.4], [334, 70, 0.75, -0.53], [172, 112, 0.8, -0.5]]) {
    const w = put(far[1], 'gear', x, y).setScale(s);
    moves.push([1, (t, dt) => { w.rotation += v * dt / 1000; }]);
  }
  const train = across(1, ['train'], 120, 203, 38, 760);
  smoke(1, far[1], () => [train.x + 36, train.y - 12], 0xd8c8c0, 34);
  smoke(1, near, () => [143, BAND + 106], 0xb0a098, 66);

  for (const [x, y, s, v] of [[200, 190, 1, 5], [290, 182, 0.6, 3]]) {
    const o = across(2, ['ship'], x, y, v).setScale(s);
    moves.push([2, t => { o.y = y + Math.sin(t / 700 + x) * 1.5; o.angle = Math.sin(t / 900 + x) * 2; }]);
  }
  const beam = scene.add.graphics().setBlendMode(Phaser.BlendModes.ADD);
  near.add(beam);
  moves.push([2, t => {
    const k = Math.cos(t / 1500), y = 2 * BAND + 110;
    beam.clear();
    for (const s of [1, 0.6]) beam.fillStyle(0xfff0a0, 0.11).fillTriangle(60, y, 60 + k * 330, y - 26 * s, 60 + k * 330, y + 26 * s);
  }]);
  for (const [age, y] of [[2, 110], [3, 120], [6, 100]]) for (let k = 0; k < 4; k++) {
    const o = across(age, ['bird'], 170 + k * 17, y + (k % 2) * 8, 12);
    moves.push([age, t => { o.scaleY = 0.5 + 0.5 * Math.abs(Math.sin(t / 170 + k)); }]);
  }

  for (let k = 0; k < 4; k++) across(4, ['riderA', 'riderB'], 170 + k * 31, 236 + (k % 2) * 5, 44);
  for (let k = 0; k < 5; k++) across(5, ['camelA', 'camelB'], 170 + k * 32, 226, 9);

  for (const [x, age, size] of [[154, 4, 0.8], [140, 6, 0.8], [84, 7, 0.9], [308, 7, 1]]) addFire(scene, x, age * BAND + G, { size, reach: 60, into: near });

  return {
    root, disc: paintDisc(scene),
    update(time, dt, top) {
      root.y = -Math.round(top);
      // far views drift a little, and only what can be seen is drawn or moved
      const seen = i => i * BAND - top > -BAND - 20 && i * BAND - top < 300;
      far.forEach((c, i) => { c.y = i * BAND - 12 + Phaser.Math.Clamp((top - i * BAND) / 25, -12, 12); c.visible = seen(i); });
      for (const [age, move] of moves) if (seen(age)) move(time, dt);
    }
  };
}

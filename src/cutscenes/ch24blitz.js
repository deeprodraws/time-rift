// Chapter 24, shots 2 and 3: London under the bombers in 1940, then the street
// where the rift opens. Facts: Stearns 8th ed., chapter 24 (the 1940 air offensive
// and the saturation bombing of London). Original art, painted in code.

import { rect, poly, oval, curve, stroke, onto, rnd, mix } from '../core/anime.js';
import { W, H, ease, zoomTo, riftTear, heroParty } from './kit.js';
import { plume, fire, mist, burst } from './smoke.js';
import { tones, sheetOf, bigHead, strands } from './closeup.js';
import { tone, hash, sheet, camera, glow, sky, searchlight, sideWall, frontWall, houseFront, jagged, ribbedDome, columns, rubble, paving, water, person } from './scenery.js';

const NIGHT = ['#04050e', '#0a0e26', '#181a3c', '#34244a', '#70383e'];
const SMOKE = { kind: 'city', light: [-0.1, 1], cols: ['#0d0b17', '#1d1726', '#35232e', '#5c3230', '#96482c'], glow: ['#5c1c18', '#c44a1c', '#ffa040'], heat: 0.8, life: 150 };

// ---------------------------------------------------------------- shot 2: the Blitz

const BANK = 172, FIRE = 92;         // the waterline, and where the docks burn

// How much firelight reaches a place: strong near the docks, gone by the far right.
const heat = (x, y) => Math.max(0, 1 - Math.hypot((x - FIRE) / 260, (y - 168) / 120));

// One row of houses along the river. s: size, dim: how dark they stand.
function row(c, x0, x1, foot, s, seed, dim, rise = 1) {
  const r = rnd(seed); let x = x0;
  while (x < x1) {
    const bays = 2 + (r() * 3 | 0), w = Math.round(bays * 46 * s), h = (2.2 + r() * 2.4) * 56 * s * rise, col = ['#6c4650', '#5c4a5c', '#74524c', '#54465c'][(r() * 4) | 0], X = x, k = seed + x;
    frontWall(c, { x, foot, w, h, s, paint: houseFront({ col, trim: '#8c7c88', foot: 0, h: h / s, seed: k, glassCol: '#10142a', doors: 0, win: (i, j) => hash(i, j, k) > 0.965 ? 'lit' : 'dark',
      lamp: (t, u, up) => { const q = heat(X + u * s, foot - up * s); return tone(tone(t, '#0c0a1e', dim), '#ff8840', q * 0.42 * (u * s < 2 ? 2.2 : 1)); } }) });
    const q = heat(x, foot - h), dark = tone('#1c1628', '#c85c34', q * 0.5);
    if (r() > 0.45) { poly(c, dark, [[x - 1, foot - h], [x + w * 0.5, foot - h - 22 * s], [x + w + 1, foot - h]]); stroke(c, tone('#3c3048', '#ffa050', q), [[x - 1, foot - h], [x + w * 0.5, foot - h - 22 * s]], 1); }
    for (let i = 0; i < 2; i++) { const cx = x + 3 + r() * (w - 8), ch = 26 * s; rect(c, dark, cx, foot - h - ch, 10 * s, ch + 2); rect(c, tone('#3c3048', '#ffa050', q), cx, foot - h - ch, 1, ch); rect(c, dark, cx - 1, foot - h - ch, 10 * s + 2, 1); }
    x += w + (r() > 0.8 ? 3 : 0);
  }
}

function cathedral(c) {
  const X = 222, ramp = ['#14102a', '#1e1834', '#2c223e', '#443046', '#6c404a', '#a45a48', '#e08a54', '#ffc07c'], [deep, shade, mid, lit] = ['#100e22', '#241e36', '#4c3848', '#d07c50'];
  const block = (x, y, w, h) => { rect(c, shade, x, y, w, h); for (let i = 0; i < w * h / 7; i++) { const u = (hash(i, 1, x) * w) | 0, v = (hash(i, 2, x) * h) | 0; rect(c, i % 3 ? mid : deep, x + u, y + v, 2, 1); } rect(c, lit, x, y, 1, h); rect(c, mid, x + 1, y, 1, h); rect(c, mid, x - 1, y, w + 2, 1); };
  block(X - 56, 140, 112, 34); columns(c, X - 50, X + 50, 146, 168, 15, [deep, shade, mid, lit], -1);
  ribbedDome(c, X, 112, 31, 30, ramp, [-0.8, 0.15], 11);
  block(X - 32, 112, 64, 5); columns(c, X - 29, X + 29, 117, 131, 14, [deep, shade, mid, lit], -1); block(X - 34, 131, 68, 10);
  block(X - 5, 72, 10, 11); columns(c, X - 4, X + 4, 74, 82, 3, [deep, shade, mid, lit], -1); ribbedDome(c, X, 72, 5, 6, ramp, [-0.8, 0.1], 5);
  rect(c, '#e8a45c', X - 1, 56, 1, 11); rect(c, '#e8a45c', X - 3, 59, 5, 1); oval(c, '#ffc878', X - 0.5, 66, 2, 2);
  for (const x of [X - 66, X + 54]) { block(x, 118, 13, 56); columns(c, x + 2, x + 11, 122, 132, 3, [deep, shade, mid, lit], -1); block(x + 2, 106, 9, 12); ribbedDome(c, x + 6, 107, 4, 8, ramp, [-0.8, 0], 5); rect(c, lit, x + 6, 95, 1, 5); oval(c, '#14102a', x + 6, 141, 3, 3); }
}

// A twin-engine bomber seen from below and to the side. lit: caught in a searchlight.
function bomber(A, lit) {
  return A.bake('c24_bomber_' + lit, 62, 30, c => {
    const a = lit ? '#8c98b8' : '#24243c', b = lit ? '#d8e0f4' : '#5c4450', d = lit ? '#4c5470' : '#10101e';
    poly(c, d, [[26, 12], [36, 12], [46, 1], [40, 1]]);                                                // far wing
    poly(c, a, curve([[4, 13], [16, 11], [44, 10], [55, 12], [58, 15], [54, 18], [40, 18], [16, 17], [4, 15]], true));
    poly(c, a, [[4, 14], [0, 4], [5, 4], [12, 12]]); poly(c, d, [[3, 14], [0, 18], [5, 19], [12, 15]]);       // tail
    rect(c, b, 14, 16, 34, 1); rect(c, d, 12, 11, 34, 1);
    poly(c, b, [[24, 15], [38, 15], [26, 29], [19, 29]]); poly(c, a, [[24, 15], [29, 15], [21, 29], [19, 29]]); // near wing
    for (const [x, y] of [[33, 21], [41, 6]]) { oval(c, d, x, y, 5, 2.4); rect(c, b, x + 4, y - 4, 1, 8); }
    rect(c, lit ? '#f8fcff' : '#4c5474', 50, 12, 5, 2); rect(c, d, 52, 12, 1, 4);                         // glazed nose
    poly(c, '#141420', [[25, 21], [30, 21], [28, 25], [23, 25]]);
  }, { outline: lit ? '#2c3450' : null });
}

// A barrage balloon on its cable.
function balloon(c, x, y, s) {
  stroke(c, '#34304c', [[x, y + 5 * s], [x - 6, BANK - 20]], 1);
  oval(c, '#34304e', x, y, 13 * s, 5.5 * s); oval(c, '#544c68', x - 2 * s, y - 1 * s, 10 * s, 3.4 * s); oval(c, '#b86c58', x - 4 * s, y + 3 * s, 6 * s, 1.4 * s);
  for (const d of [-1, 0.6]) poly(c, '#443c58', [[x + 8 * s, y], [x + 16 * s, y + 6 * s * d - 2 * s], [x + 16 * s, y + 6 * s * d + 2 * s], [x + 9 * s, y + 3 * s]]);
}

// An air raid warden on the roof, his face lit by the burning docks. Painted facing
// right, then turned round, so the light on him comes from the fire at the left.
const WT = tones('#c8846c', '#6a4460', '#ffb87c'), PW = 190, PH = 214;
function warden(A, blink) {
  return A.bake('c24_warden_' + blink, PW, PH, out => { out.save(); out.translate(PW, 0); out.scale(-1, 1); out.drawImage(sheet(c => paintWarden(c, blink), PW, PH), 0, 0); out.restore(); });
}
function paintWarden(c, blink) {
  {
    const s = sheetOf(c, PW, PH), r = rnd(8);
    s(g => {                                            // a heavy navy greatcoat
      poly(g, '#34385c', curve([[0, 224], [6, 168], [32, 136], [68, 118], [112, 116], [146, 128], [172, 156], [182, 224]], true));
      onto(g, () => {
        poly(g, '#1c1c3c', [[0, 110], [60, 110], [50, 160], [64, 224], [0, 224]]);
        for (let i = 0; i < 420; i++) rect(g, r() > 0.5 ? '#424868' : '#282a4a', r() * PW, 118 + r() * 100, 2, 1);
        stroke(g, '#f09858', curve([[128, 121], [150, 132], [170, 158], [179, 214]]), 3, 2); stroke(g, '#785868', curve([[122, 126], [146, 142], [160, 214]]), 2);
        stroke(g, '#181834', curve([[38, 152], [48, 182], [44, 224]]), 3); stroke(g, '#1c1c3c', curve([[148, 152], [142, 182], [148, 224]]), 3);
      });
    });
    bigHead(c, s, { t: WT, blink, look: [1.6, -1.4], iris: '#54708c', brow: '#4c3434', browW: 4, jaw: 'strong', blush: 0.12, lip: '#9c5450', mood: 'grave', old: 1 });
    for (let i = 0; i < 46; i++) { const x = 84 + r() * 36, y = 100 + r() * 12; if (Math.hypot((x - 104) / 20, (y - 100) / 13) < 1 && Math.hypot((x - 107) / 10, (y - 99) / 5) > 1) rect(c, '#94605c', x, y, 1, 1); }    // a long night's stubble
    c.globalAlpha = 0.5; stroke(c, '#4c3440', [[84, 84], [94, 88]], 2); stroke(c, '#4c3440', [[110, 50], [118, 53]], 2); c.globalAlpha = 1;                                             // soot
    s(g => {                                            // short hair under the helmet
      poly(g, '#5c4444', curve([[60, 50], [73, 48], [75, 60], [71, 73], [67, 70], [57, 64]], true));
      onto(g, () => strands(g, ['#7c5c54', '#382c3c'], [[[62, 52], [66, 64], [69, 74]], [[67, 50], [71, 62], [71, 70]], [[59, 54], [61, 60], [62, 66]]], 1, 1));
    });
    stroke(c, '#241c30', curve([[70, 54], [75, 78], [84, 104], [100, 116]]), 3); stroke(c, '#6c4c48', curve([[71, 54], [76, 78], [85, 103], [100, 115]]), 1);      // chin strap
    s(g => {                                            // a steel helmet: shallow bowl, wide brim
      poly(g, '#3c4460', curve([[54, 46], [60, 26], [76, 14], [98, 10], [118, 17], [130, 32], [132, 47], [96, 52]], true));
      onto(g, () => {
        poly(g, '#20223e', curve([[50, 50], [56, 20], [80, 8], [72, 28], [72, 54]], true));
        for (let i = 0; i < 260; i++) rect(g, r() > 0.5 ? '#4c5470' : '#303654', 52 + r() * 82, 10 + r() * 42, 1, 1);
        poly(g, '#8c6c70', curve([[108, 13], [122, 22], [131, 40], [124, 46], [118, 28]], true)); stroke(g, '#ffc080', curve([[116, 17], [126, 27], [131, 42]]), 2);
        stroke(g, '#e4dcd8', [[86, 22], [91, 40], [97, 28], [103, 40], [108, 22]], 4); stroke(g, '#a89ca8', [[85, 23], [90, 41]], 1);                                    // W for warden
      });
    });
    s(g => { poly(g, '#343a58', curve([[42, 50], [60, 43], [96, 41], [130, 43], [146, 51], [128, 55], [94, 52], [60, 56]], true)); onto(g, () => { stroke(g, '#ffb070', curve([[112, 43], [130, 44], [145, 51]]), 2, 1); stroke(g, '#181a34', curve([[44, 52], [62, 52], [90, 50]]), 3); }); });
    s(g => {                                            // a wool scarf tucked in at the neck
      poly(g, '#7c6c68', curve([[68, 114], [80, 118], [98, 123], [116, 117], [126, 114], [134, 126], [124, 142], [100, 150], [74, 142], [60, 128]], true));
      onto(g, () => { poly(g, '#443c50', [[56, 108], [80, 114], [74, 150], [54, 148]]); for (let i = 0; i < 12; i++) stroke(g, i % 2 ? '#9c8478' : '#5c5058', curve([[66 + i * 6, 116 + Math.sin(i / 11 * Math.PI) * 6], [64 + i * 6.2, 130 + Math.sin(i / 11 * Math.PI) * 6], [68 + i * 5.6, 144 + Math.sin(i / 11 * Math.PI) * 6]]), 1); stroke(g, '#ffb87c', curve([[119, 119], [130, 122], [133, 128]]), 2, 1); });
    });
    for (const d of [-1, 1]) s(g => {
      const X = v => 100 + d * v, col = d < 0 ? '#262a4a' : '#40466a', hi = d < 0 ? '#42486a' : '#d88c60';
      poly(g, col, [[X(16), 143], [X(34), 130], [X(45), 140], [X(36), 152], [X(43), 156], [X(6), 222], [X(-2), 222], [X(-2), 190]]);
      onto(g, () => { for (let i = 0; i < 130; i++) rect(g, mix(col, i % 2 ? '#8c84a0' : '#101028', 0.2), X(r() * 46), 132 + r() * 90, 2, 1); stroke(g, hi, [[X(34), 131], [X(44), 140], [X(36), 151], [X(42), 157], [X(7), 220]], 1); });
    });
    for (const y of [186, 204]) { oval(c, '#14142c', 134, y, 4, 4); oval(c, '#c89058', 134, y - 1, 2.6, 2.6); rect(c, '#ffe0a0', 135, y - 2, 1, 1); }
    stroke(c, '#c8b8a0', curve([[128, 148], [134, 160], [130, 172]]), 1); s(g => { rect(g, '#b8b4c0', 125, 170, 10, 6); rect(g, '#f4e8d8', 130, 171, 4, 1); });                                      // his whistle on a cord
  }
}

export function blitz(A) {
  const back = c => { sky(c, { cols: NIGHT, y1: BANK, stars: 90, seed: 12 }); glow(c, '#ff7a2a', FIRE, 168, 120, 62, 0.95); glow(c, '#e0603a', 292, 172, 70, 30, 0.7); };
  const town = c => {
    for (const [x, y, s] of [[30, 46, 0.9], [288, 74, 0.6], [168, 34, 0.5]]) balloon(c, x, y, s);
    row(c, 128, W, BANK - 5, 0.13, 4, 0.5, 1.3); cathedral(c); row(c, 112, W, BANK, 0.19, 9, 0.36, 0.5);
  };
  // the docks themselves: warehouses with the fire inside them
  const docks = c => {
    for (const [x, w, h, k] of [[-6, 58, 44, 3], [54, 40, 34, 6], [96, 34, 46, 8]]) frontWall(c, { x, foot: BANK, w, h, s: 0.24, paint: houseFront({ col: '#5c3438', trim: '#7c5450', foot: 0, h: h / 0.24, bay: 34, floor: 46, seed: k, doors: 0, win: (i, j) => hash(i, j, k) > 0.25 ? 'fire' : 'hole', lost: jagged(k, 60, 30), lamp: (t, u, up) => tone(tone(t, '#0c0816', 0.5), '#ff7830', hash(u >> 3, up >> 3, k) * 0.2 + up / h * 0.03) }) });
    for (const x of [62, 128]) { stroke(c, '#1c1424', [[x, BANK], [x + 2, 112]], 2); stroke(c, '#1c1424', [[x + 2, 114], [x - 18, 98]], 2, 1); stroke(c, '#e07838', [[x + 2, 112], [x - 18, 97]], 1); stroke(c, '#1c1424', [[x - 18, 98], [x - 18, 122]], 1); stroke(c, '#1c1424', [[x + 2, 118], [x - 10, 104]], 1); }
  };
  A.image(A.bake('c24_blitz_sky', W, H, back));
  A.live((c, f) => {
    plume(c, f + 88, 296, 174, { ...SMOKE, h: 124, r0: 7, r1: 20, wind: 66, n: 18, seed: 5, reach: 0.34 });
    plume(c, f, 26, 150, { ...SMOKE, h: 148, r0: 11, r1: 26, wind: 60, n: 20, seed: 3, reach: 0.42 }); plume(c, f + 40, 106, 142, { ...SMOKE, h: 142, r0: 10, r1: 24, wind: 52, n: 20, seed: 8, reach: 0.42 });
  });
  A.image(A.bake('c24_blitz_town', W, H, town));
  A.live((c, f) => {
    for (const [x, w, h, i] of [[24, 46, 34, 0], [76, 34, 30, 2], [112, 30, 40, 4]]) fire(c, f, x, 148, { w, h, seed: i, sparks: 7, wind: 6 });
    [[176, 0.32, 0.22], [262, -0.16, 0.26], [318, 0.12, 0.3], [140, 0.62, 0.16]].forEach(([x, a, w], i) => searchlight(c, x, BANK - 12, a + Math.sin(f / (20 + i * 3) + i * 2) * w, 230, 15, '#c4d0ff', 0.3));
    for (let i = 0; i < 4; i++) {
      const T = f + i * 13, n = Math.floor(T / 52), k = (T % 52) / 52;
      burst(c, k, 130 + (n * 131 + i * 97) % 260, 22 + (n * 37 + i * 29) % 50, { kind: 'blast', r: 8, seed: n + i, n: 7, flash: 0.14, wind: 8, rise: 0.1, cols: ['#15131f', '#2a2634', '#484250', '#6c6470'] });
    }
  });
  const planes = [0, 1, 2, 3, 4].map(i => A.image(bomber(A, 0), 0, 0).setScale(i < 3 ? 1 : 0.5));
  A.image(A.bake('c24_blitz_docks', W, H, docks));
  const mirror = sheet(c => { back(c); for (const [x, w, h] of [[24, 46, 34], [76, 34, 30], [112, 30, 40]]) fire(c, 5, x, 148, { w, h, sparks: 0 }); town(c); docks(c); });
  A.live((c, f) => {
    water(c, f, mirror, { y0: BANK, y1: 226, tint: '#080c20', strength: 0.3, squash: 1.7, sway: 3, lines: '#7c7ca4', glints: [[24, 24, '#ff9040'], [78, 20, '#ff7c34'], [112, 20, '#ffa850'], [296, 12, '#c05c3c'], [176, 6, '#a8b4e0'], [262, 6, '#a8b4e0']] });
    // a fireboat pumping at the blaze
    const bx = 168, by = 190 + (f % 16 < 8 ? 0 : 1);
    for (let i = 0; i < 26; i++) { const k = ((i / 26) + f * 0.05) % 1; rect(c, i % 3 ? '#e8c0a0' : '#ffe4c0', bx - 14 - k * 46, by - 10 - Math.sin(k * 2.5) * 34 + k * 2, 2 + k * 2, 1); }
    poly(c, '#14101e', [[bx - 22, by - 5], [bx + 22, by - 6], [bx + 18, by + 3], [bx - 17, by + 3]]); rect(c, '#2c2438', bx - 4, by - 13, 15, 8); rect(c, '#1c1628', bx + 12, by - 18, 4, 13); rect(c, '#f09050', bx - 4, by - 13, 1, 8); stroke(c, '#f09050', [[bx - 22, by - 5], [bx - 17, by + 2]], 1); rect(c, '#ffd080', bx, by - 11, 3, 3);
    for (const x of [-13, 17]) { rect(c, '#14101e', bx + x, by - 14, 4, 9); rect(c, '#c87c60', bx + x, by - 16, 3, 3); rect(c, '#2c3048', bx + x - 1, by - 17, 5, 1); }
    rect(c, '#c88c78', bx - 24, by + 3, 46, 1);
  });
  // our roof: a brick parapet, sandbags and chimney pots
  A.image(A.bake('c24_blitz_near', W, H, c => {
    const warm = (t, x) => tone(t, '#ff9450', Math.max(0, 0.3 - x / 900));
    frontWall(c, { x: 0, foot: 290, w: W, h: 72, paint: (u, v) => { const up = -v; if (up > 64) return warm(up > 70 ? '#a88c88' : '#5c4c5c', u); let t = '#3c2838'; const j = Math.floor(up / 7), U = u + (j % 2 ? 9 : 0); if (up % 7 < 1 || U % 18 < 1) t = '#1a1224'; else t = tone(t, hash(Math.floor(U / 18), j, 2) > 0.5 ? '#7c5050' : '#1c1430', 0.25); if (up > 56) t = tone(t, '#0c0816', 0.4); return warm(t, u); } });
    for (const [x, y] of [[14, 214], [48, 215], [84, 214], [30, 203], [66, 203]]) { const k = sheet(g => { poly(g, '#8c6c5c', curve([[2, 8], [8, 1], [28, 1], [36, 7], [34, 14], [18, 16], [4, 14]], true)); onto(g, () => { poly(g, '#4c3848', [[20, 0], [40, 0], [40, 18], [8, 18], [24, 10]]); for (let i = 0; i < 60; i++) rect(g, i % 2 ? '#a88068' : '#6c5050', hash(i, 1, x) * 38, hash(i, 2, x) * 16, 1, 1); stroke(g, '#ffb070', curve([[3, 7], [9, 2], [20, 1]]), 2, 1); }); }, 40, 18); c.drawImage(k, x - 18, y - 6); }
    rect(c, '#2c1c30', 254, 184, 34, 36); for (let y = 186; y < 220; y += 5) for (let x = 254 + (y % 2 ? 4 : 0); x < 286; x += 8) rect(c, hash(x, y, 1) > 0.5 ? '#54343c' : '#40283a', x, y, 7, 4); rect(c, '#c86c44', 254, 184, 2, 34); rect(c, '#785058', 251, 181, 40, 4); rect(c, '#e08850', 251, 181, 8, 1);
    for (let i = 0; i < 3; i++) { rect(c, '#744440', 256 + i * 11, 168, 7, 13); rect(c, '#3c2434', 260 + i * 11, 168, 3, 13); rect(c, '#e88c50', 256 + i * 11, 168, 1, 13); rect(c, '#8c5848', 255 + i * 11, 167, 9, 2); }
  }));
  const man = A.image(warden(A, 0), 312, 20);
  return {
    tick(t) {
      planes.forEach((p, i) => { const x = ((t * (0.03 + (i % 3) * 0.004) + i * 118) % 590) - 70; p.setTexture(bomber(A, (x + i * 60) % 190 < 48 ? 1 : 0)).setPosition(x, [26, 58, 12, 84, 44][i] + Math.sin(t / 700 + i) * 2); });
      man.setTexture(warden(A, t % 3300 > 3160 ? 1 : 0)).setPosition(312, 20 + (Math.sin(t / 1000) > 0 ? 1 : 0));
      zoomTo(A, 1 + 0.07 * ease(t / 8000), 230, 130);
    }
  };
}

// ---------------------------------------------------------------- shot 3: the rift

const CAM = camera(240, 124), RIFT = [240, 82];

// The bombed street. lit: 0 by firelight, 1 with the rift's violet on every wall.
function street(c, lit) {
  const light = (t, u, up, z) => {
    const deep = Math.min(1, z / 4), n = tone(t, '#0c0a20', 0.42);
    return lit ? tone(n, '#b890ff', 0.16 + deep * 0.5) : tone(n, '#ff8038', Math.max(0, 0.06 + (z - 1.2) * 0.12) * (up < 180 ? 1 : 0.6));
  };
  const front = (seed, col, h, lost) => houseFront({ col, trim: '#a0909c', foot: 78, h, bay: 62, floor: 78, seed, lost, win: (i, j) => { const n = hash(i, j, seed); return lost && n > 0.45 ? 'sky' : n > 0.7 ? 'board' : n > 0.62 && !lost ? 'lit' : 'dark'; }, lamp: light });
  const put = (k, z0, z1, seed, col, h, lost) => sideWall(c, CAM, { k, z0, z1, top: 78 - h, foot: 78, paint: front(seed, col, h, lost) });
  put(-168, 2.5, 4.4, 5, '#74504c', 270); put(-168, 1.5, 2.5, 7, '#6c4a54', 300, jagged(4, 190, 60)); put(-168, 0.6, 1.5, 9, '#7c5450', 330);
  put(168, 2.9, 4.4, 15, '#6c4c54', 280); put(168, 1.25, 2.1, 12, '#80564c', 290, jagged(8, 210, 70)); put(168, 2.1, 2.9, 17, '#705058', 260); put(168, 0.6, 1.25, 19, '#74504c', 340);
}

export function tear(A) {
  const back = c => { sky(c, { cols: ['#04050e', '#0c0e28', '#1e1a40', '#50304c', '#8c4438'], y1: 150, stars: 80, seed: 5 }); glow(c, '#ff7a2a', 250, 142, 120, 50, 0.9); };
  // what fell out of the walls. Painted again in violet, or the lit walls would cover it.
  const heaps = (c, light) => {
    rubble(c, { x0: 44, x1: 172, y0: 158, y1: 190, n: 130, seed: 6, size: [2, 7], light, side: 1, shape: q => 26 * Math.sin(Math.PI * Math.min(1, q * 1.1)) * (1 - q * 0.6) });
    rubble(c, { x0: 322, x1: 440, y0: 160, y1: 196, n: 130, seed: 9, size: [2, 8], light, side: -1, shape: q => 30 * Math.sin(Math.PI * Math.max(0, q * 1.1 - 0.1)) * (0.3 + q * 0.7) });
    stroke(c, '#2c1c28', [[90, 178], [140, 136]], 4); stroke(c, '#a86048', [[91, 176], [141, 135]], 1); stroke(c, '#2c1c28', [[360, 182], [344, 138]], 3); stroke(c, '#a86048', [[359, 181], [343, 137]], 1);
  };
  const ground = c => {
    frontWall(c, { x: 196, foot: 144, w: 90, h: 26, s: 0.2, paint: houseFront({ col: '#54343c', foot: 0, h: 130, seed: 4, doors: 0, win: (i, j) => hash(i, j, 3) > 0.5 ? 'fire' : 'hole', lost: jagged(6, 60, 40), lamp: t => tone(t, '#14101e', 0.4) }) });
    street(c, 0);
    c.save(); c.beginPath(); [[200, 142], [280, 142], [CAM.x(168, 0.55), CAM.y(78, 0.55)], [W, H], [0, H], [CAM.x(-168, 0.55), CAM.y(78, 0.55)]].forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.clip();
    {
      const g = c;
      paving(g, CAM, 142, ['#8c4c3c', '#54344a', '#34283e', '#241e34', '#181528'], { line: '#120e1e', light: '#c87858', seed: 8, wide: 46 });
      for (let y = 146, d = 3; y < H; y += d, d *= 1.16) for (let x = (y * 7) % 11 - 12; x < W; x += d * 2.2) { g.globalAlpha = 0.4; rect(g, hash(x, y) > 0.5 ? '#5c4456' : '#1c182a', x, y, d * 1.8, Math.max(1, d * 0.6)); g.globalAlpha = 0.5; rect(g, '#a86454', x + d * 0.3, y, d, 1); } g.globalAlpha = 1;
    }
    c.restore();
    for (const d of [-1, 1]) { poly(c, '#4c3c50', [[240 + d * 38, 142], [240 + d * 34, 142], [240 + d * 220, 264], [240 + d * 280, 264]]); stroke(c, '#a07470', [[240 + d * 34, 142], [240 + d * 220, 264]], 1); stroke(c, '#1c1628', [[240 + d * 34, 144], [240 + d * 216, 266]], 2); }
    heaps(c, '#ff9c60');
  };
  A.image(A.bake('c24_tear_sky', W, H, back));
  let now = 0;
  const open = () => ease((now - 1200) / 1400);
  A.live((c, f) => {
    plume(c, f, 300, 146, { ...SMOKE, h: 150, r0: 8, r1: 23, wind: 56, n: 20, seed: 6, reach: 0.4 }); plume(c, f + 60, 196, 146, { ...SMOKE, h: 130, r0: 6, r1: 18, wind: -40, n: 17, seed: 2, reach: 0.4 });
    fire(c, f, 222, 140, { w: 40, h: 20, seed: 1, wind: 4 }); fire(c, f, 268, 140, { w: 34, h: 24, seed: 4, wind: 4 });
    // the searchlights swing in and cross where the rift will open
    const k = ease(now / 1600);
    [[60, 1.0], [160, 0.5], [322, -0.5], [420, -1.0]].forEach(([x, a], i) => { const to = Math.atan2(RIFT[0] - x, 176 - RIFT[1]); searchlight(c, x, 176, a + (to - a) * k + Math.sin(f / 12 + i) * 0.03 * (1 - k), 230, 14, '#c8d4ff', 0.3 + 0.1 * k); });
  });
  A.image(A.bake('c24_tear_street', W, H, ground));
  const violet = A.image(A.bake('c24_tear_violet', W, H, c => { street(c, 1); heaps(c, '#d0a8ff'); glow(c, '#b080ff', 240, 176, 190, 40, 0.5); }), 0, 0).setAlpha(0);
  const mirror = sheet(c => back(c));
  // hose water lying in the road, holding the sky
  const POOLS = [[150, 204, 62, 8], [330, 208, 74, 9]];
  A.live((c, f) => {
    const k = open();
    c.save(); c.beginPath(); for (const [x, y, rx, ry] of POOLS) { c.moveTo(x + rx, y); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); } c.clip();
    water(c, f, mirror, { y0: 172, y1: 222, tint: '#141230', strength: 0.25, squash: 2.6, sway: 1.5, lines: '#c08c9c', glints: [[238, 30, k > 0.4 ? '#d8b8ff' : '#ff9450'], [170, 14, k > 0.4 ? '#a880f0' : '#c86444'], [310, 14, k > 0.4 ? '#a880f0' : '#c86444']] });
    c.restore();
    riftTear(c, f, RIFT[0], RIFT[1], k);
  });
  // Londoners caught in the street, looking up
  const folk = [0, 1].map(v => A.bake('c24_tear_folk' + v, W, H, c => {
    const lit = v ? '#d0a8ff' : '#ffa868', o = { glowCol: lit, darkCol: '#100c24' };
    person(c, 44, 208, 84, { ...o, dir: 1, light: 1, coat: '#7c4450', gown: true, legs: '#5c4058', skin: '#d09880', hat: 'scarf', hatCol: '#a83c44', arm: v ? 'up' : 'carry', ph: 1 });
    person(c, 72, 209, 58, { ...o, dir: 1, light: 1, coat: '#4c5c78', legs: '#34344c', skin: '#d8a088', hair: '#6c4434', hat: 'cap', hatCol: '#6c5c5c', arm: 'down', ph: 0.6 });
    person(c, 440, 210, 88, { ...o, dir: -1, light: -1, coat: '#34406c', legs: '#282c4c', skin: '#c88c74', hat: 'tin', hatCol: '#4c5878', arm: 'up', ph: 0.4 });
  }));
  const crowd = A.image(folk[0], 0, 0);
  A.live((c, f) => {
    mist(c, f, { y: 216, h: 9, speed: 0.4, seed: 8, gap: 0.5, alpha: 0.35, cols: ['#2c2440', '#54405c', '#8c6478'], light: [0, -1] });
    for (let i = 0; i < 26; i++) { const q = ((f * (0.5 + i % 3 * 0.2) + i * 19) % 130) / 130; rect(c, i % 2 ? '#ff9c50' : '#8c6c78', (i * 53 + q * 60 + Math.sin(q * 9 + i) * 8) % W, 210 - q * 190, 1, 1); }
  });
  const party = heroParty(A, { light: '#e0c8ff', ground: 216, land: 2600 });
  let flash = false;
  return {
    tick(t) {
      now = t; violet.setAlpha(Math.floor(open() * 8) / 8 * 0.85); crowd.setTexture(folk[open() > 0.3 ? 1 : 0]);
      party.tick(t);
      if (!flash && t > 2500) { flash = true; A.scene.cameras.main.flash(360, 220, 210, 255); A.scene.cameras.main.shake(420, 0.007); }
      zoomTo(A, 1 + 0.08 * ease(t / 7000), 240, 150);
    }
  };
}

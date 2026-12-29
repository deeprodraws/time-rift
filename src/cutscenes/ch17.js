// Chapter 17's opening and ending: a salon cracking while two revolutions break
// out, a mill town under smoke and the rift over Paris, then 1914 with its
// flowered trains and the rift closing over the rails. Original art, painted in
// code. See src/core/anime.js for the brushes and kit.js for the shared pieces.

import { W, H } from '../config.js';
import { rect, poly, oval, blob, curve, stroke, onto, rnd, wash, mix } from '../core/anime.js';
import { cloud, plume, billow, heap, landing } from './smoke.js';
import { INK, ease, zoomTo, talkFace, eyes, riftTear, heroParty } from './kit.js';
import { withReels, reel, beatOf } from './reel.js';
import { riftOver } from './riftfilm.js';

// ---------------------------------------------------------------- small pieces

// A flag on a pole that ripples. stripes: [colour] top to bottom, or side by side when up.
function flag(c, f, x, y, w, h, stripes, o = {}) {
  stroke(c, '#3a2418', [[x, y - 2], [x, y + (o.pole ?? h * 2.4)]], o.thick ?? 2);
  const n = 10, wave = k => Math.sin(f / 2.2 - k * 5 + (o.seed ?? 0)) * h * 0.12 * k;
  for (let i = 0; i < n; i++) {
    const a = i / n, b = (i + 1) / n;
    const x0 = x + a * w, x1 = x + b * w + 1;
    if (o.up) {
      const col = stripes[Math.min(stripes.length - 1, Math.floor(a * stripes.length))];
      poly(c, col, [[x0, y + wave(a)], [x1, y + wave(b)], [x1, y + h + wave(b)], [x0, y + h + wave(a)]]);
    } else {
      stripes.forEach((col, j) => {
        const t = j / stripes.length * h, u = (j + 1) / stripes.length * h;
        poly(c, col, [[x0, y + t + wave(a)], [x1, y + t + wave(b)], [x1, y + u + wave(b)], [x0, y + u + wave(a)]]);
      });
      if (o.canton && a < 0.42) rect(c, o.canton, x0, y + wave(a), x1 - x0, h * 0.54);
    }
    if (Math.sin(f / 2.2 - a * 5 + (o.seed ?? 0)) > 0.5) { c.globalAlpha = 0.22; rect(c, '#000000', x0, y + wave(a), x1 - x0, h); c.globalAlpha = 1; }
  }
  if (o.canton) for (let i = 0; i < 12; i++) {
    const a = i / 12 * Math.PI * 2;
    rect(c, '#ffffff', x + w * 0.2 + Math.cos(a) * w * 0.13, y + h * 0.27 + Math.sin(a) * h * 0.18 + wave(0.2), 1, 1);
  }
  oval(c, '#e8b84a', x, y - 4, 2, 2);
}

// A small person seen from behind, feet at (x, y). s is the size.
function walker(c, x, y, s, f, i, o = {}) {
  const step = Math.sin((o.still ? 0 : f) * 1.1 + i * 2.1), up = Math.abs(step) * s;
  const coat = o.coat ?? ['#3a2c40', '#4a3428', '#2c3448', '#5a3438'][i % 4];
  stroke(c, '#1c121c', [[x - 2 * s, y - 9 * s], [x - 3 * s - step * 2 * s, y]], Math.max(1, 2.6 * s));
  stroke(c, '#1c121c', [[x + 2 * s, y - 9 * s], [x + 3 * s + step * 2 * s, y - (step > 0 ? 2 * s : 0)]], Math.max(1, 2.6 * s));
  poly(c, coat, [[x - 5 * s, y - 8 * s], [x - 4 * s, y - 20 * s - up], [x + 4 * s, y - 20 * s - up], [x + 5 * s, y - 8 * s]]);
  if (i % 3 === 1) poly(c, ['#8a3c34', '#6a6070'][i % 2], [[x - 5 * s, y - 18 * s - up], [x, y - 24 * s - up], [x + 5 * s, y - 18 * s - up], [x, y - 12 * s - up]]);
  oval(c, '#c8906c', x, y - 22 * s - up, 3 * s, 3 * s);
  if (i % 3 !== 1) { oval(c, '#241820', x, y - 24 * s - up, 3.8 * s, 2.2 * s); rect(c, '#241820', x - 4 * s, y - 24 * s - up, 8 * s, Math.max(1, s)); }
  else oval(c, '#e0d4c4', x, y - 23.5 * s - up, 3.6 * s, 2.6 * s);
}

// A shaded face on a close-up: cheeks and chin from pts, the shadow on one side.
function skin(c, pts, col, shade, edge = 104) {
  const face = curve(pts, true);
  poly(c, col, face);
  c.save(); c.beginPath(); face.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.clip();
  poly(c, shade, [[edge, 20], [edge + 30, 20], [edge + 30, 122], [edge - 4, 122], [edge + 9, 76]]);
  c.restore();
}

// a closed mouth: smile, frown or smirk
function lips(c, x, y, w, mood, col) {
  const h = w / 2, e = mood === 'frown' ? 1 : -1, m = mood === 'frown' ? -1 : 1, k = mood === 'smirk' ? 1 : 0;
  stroke(c, col, curve([[x - h, y + e - k], [x, y + m], [x + h, y + e + k]]), 2);
}

function mouth(c, x, y, talk, lip = '#8a3830', mood = 'smile') {
  if (talk) { blob(c, '#3a0c14', [[x - 7, y - 1], [x, y - 3], [x + 7, y - 1], [x + 4, y + 7], [x - 4, y + 7]]); oval(c, '#c8505a', x, y + 4, 4, 1.6); }
  else lips(c, x, y, 8, mood, lip);
}

// ---------------------------------------------------------------- people, big

// A nobleman of the old order: powdered wig, silk coat, a porcelain cup. 180 x 200.
function noble(A, [talk, blink, sway]) {
  return A.bake(`c17_noble_${talk}${blink}${sway}`, 180, 200, c => {
    poly(c, '#7a8cc8', curve([[20, 214], [28, 152], [52, 120], [90, 110], [128, 120], [152, 152], [160, 214]], true));
    onto(c, () => {
      poly(c, '#56649c', [[108, 100], [180, 100], [180, 214], [120, 214]]);
      poly(c, '#f0e0b8', [[70, 114], [110, 114], [102, 214], [76, 214]]);
      for (const [a, b] of [[62, 74], [118, 106]]) stroke(c, '#e8c052', [[a, 118], [b, 214]], 5);
      for (let y = 138; y < 208; y += 14) { oval(c, '#e8c052', 58 + (y - 138) * 0.12, y, 3, 3); oval(c, '#e8c052', 122 - (y - 138) * 0.12, y, 3, 3); }
    });
    poly(c, '#d89c7c', [[79, 94], [101, 94], [103, 112], [77, 112]]);
    // the lace at his throat
    for (let i = 0; i < 4; i++) for (const k of [-1, 1]) oval(c, i % 2 ? '#e0d4e0' : '#fffaf4', 90 + k * (7 - i), 116 + i * 9, 9 - i, 6);
    oval(c, '#c83c58', 90, 116, 3, 3);
    // wig behind the face, with its black ribbon
    const wig = '#ece6ee', wsh = '#c0b4cc';
    blob(c, wsh, [[52, 40], [44, 70], [48, 100], [62, 112], [72, 80], [108, 80], [120, 112], [134, 100], [136, 70], [128, 40], [90, 20]]);
    skin(c, [[64, 50], [76, 40], [104, 40], [116, 50], [117, 76], [106, 98], [90, 108], [74, 98], [63, 76]], '#fcd4bc', '#e4aa94', 102);
    oval(c, '#f0a0a0', 72, 84, 6, 3.5); oval(c, '#e89090', 108, 84, 5, 3.5);
    mouth(c, 90, 92, talk, '#b04450', 'smirk');
    rect(c, '#3a1c18', 101, 87, 2, 2);                        // a beauty spot
    stroke(c, '#c8806c', [[91, 62], [96, 80], [88, 82]], 2);
    eyes(c, 77, 103, 66, blink, { iris: '#4a6488', lid: '#fcd4bc', look: 0 });
    stroke(c, '#8a6c70', curve([[68, 58], [77, 53], [86, 58]]), 2); stroke(c, '#8a6c70', curve([[94, 57], [103, 51], [112, 56]]), 2);
    // the front of the wig and the rolls over each ear
    blob(c, wig, [[58, 56], [56, 30], [72, 14], [92, 8], [112, 16], [124, 34], [122, 56], [108, 40], [90, 36], [72, 42]]);
    for (const [x, d] of [[60, -1], [120, 1]]) for (let i = 0; i < 3; i++) {
      oval(c, wsh, x + d * i * 2, 62 + i * 14, 13, 8); oval(c, wig, x + d * i * 2 - 1, 60 + i * 14, 11, 6); oval(c, wsh, x + d * i * 2 + d * 3, 61 + i * 14, 4, 2.5);
    }
    for (const [a, b] of [[70, 26], [88, 18], [106, 26]]) stroke(c, wsh, curve([[a - 6, b + 10], [a, b], [a + 10, b + 4]]), 3, 1);
    blob(c, '#24203c', [[124, 98], [146, 90], [142, 104], [150, 114], [130, 108]]);
    // the hand, the saucer and the cup
    const dy = sway ? 1 : 0;
    blob(c, '#8a9cd4', [[10, 214], [8, 160], [22, 136], [44, 138], [46, 158], [34, 176], [40, 214]]);
    stroke(c, '#56649c', curve([[38, 150], [24, 172], [28, 214]]), 3);
    c.save(); c.translate(-23, -34);
    blob(c, '#fffaf4', [[34, 164], [58, 160], [62, 178], [46, 184]]);
    oval(c, '#fcd4bc', 58, 164, 12, 9);
    oval(c, '#f4f4fc', 66, 156 + dy, 24, 6); oval(c, '#3c64b4', 66, 155 + dy, 15, 3);
    blob(c, '#f4f4fc', [[52, 134 + dy], [80, 134 + dy], [76, 150 + dy], [66, 154 + dy], [56, 150 + dy]]);
    oval(c, '#8a4c30', 66, 134 + dy, 13, 3.5);
    stroke(c, '#3c64b4', curve([[55, 142 + dy], [66, 147 + dy], [77, 142 + dy]]), 3);
    stroke(c, '#f4f4fc', curve([[80, 137 + dy], [88, 140 + dy], [78, 147 + dy]]), 3);
    for (let i = 0; i < 3; i++) { oval(c, '#fcd4bc', 56 + i * 9, 162 + dy, 4.5, 4); stroke(c, '#e4aa94', [[60 + i * 9, 160 + dy], [60 + i * 9, 165 + dy]], 1); }
    c.restore();
  }, { outline: true });
}

// A soldier of the American army: tricorn, blue coat with buff facings, musket. 180 x 200.
function patriot(A, [, blink, sway]) {
  return A.bake(`c17_patriot_${blink}${sway}`, 180, 200, c => {
    stroke(c, '#7a4a2a', [[156, 214], [160, 74]], 9, 7);
    stroke(c, '#9aa4b4', [[159, 96], [161, 12]], 5, 3);
    stroke(c, '#e0e8f4', [[161, 26], [163, 1]], 3, 1);
    poly(c, '#2c4a84', curve([[18, 214], [26, 148], [52, 118], [90, 108], [128, 118], [154, 150], [162, 214]], true));
    onto(c, () => {
      poly(c, '#1c3060', [[108, 100], [180, 100], [180, 214], [122, 214]]);
      poly(c, '#e8cc8c', [[62, 114], [90, 138], [118, 114], [108, 214], [70, 214]]);
      stroke(c, '#b89458', [[90, 138], [90, 214]], 2);
      for (let y = 146; y < 206; y += 15) { oval(c, '#e8ecf4', 76, y, 3, 3); oval(c, '#e8ecf4', 104, y, 3, 3); }
      stroke(c, '#f4ecd8', [[42, 122], [128, 214]], 11);
    });
    poly(c, '#c8805c', [[78, 94], [102, 94], [104, 114], [76, 114]]);
    blob(c, '#e8e0d0', [[74, 108], [90, 104], [106, 108], [98, 128], [90, 120], [82, 128]]);
    blob(c, '#7a4a28', [[58, 46], [54, 86], [66, 96], [70, 60], [112, 60], [116, 96], [126, 84], [122, 46]]);
    skin(c, [[63, 50], [76, 42], [104, 42], [117, 50], [116, 78], [104, 100], [90, 109], [76, 100], [64, 78]], '#eab088', '#c48462', 101);
    mouth(c, 90, 93, 0, '#8a3830', 'frown');
    stroke(c, '#a8684c', [[91, 62], [97, 80], [87, 82]], 2);
    eyes(c, 77, 104, 67, blink, { iris: '#35546a', look: 1 });
    stroke(c, '#5a3418', [[65, 56], [75, 57], [86, 61]], 4, 3); stroke(c, '#5a3418', [[95, 61], [105, 57], [116, 56]], 3, 4);
    for (const [a, b] of [[70, 92], [78, 100], [102, 99], [109, 90], [90, 102]]) rect(c, '#b07c60', a, b, 2, 1);
    // the three-cornered hat
    c.save(); c.translate(0, -6);
    blob(c, '#24202c', [[60, 52], [64, 20], [90, 10], [116, 20], [120, 52], [90, 58]]);
    blob(c, '#16141e', [[30, 30], [58, 40], [90, 56], [122, 40], [150, 30], [136, 52], [108, 58], [90, 62], [72, 58], [44, 52]]);
    stroke(c, '#d8b050', curve([[32, 31], [60, 42], [90, 56], [120, 42], [148, 31]]), 2);
    oval(c, '#f4f0e4', 114, 36 + (sway ? 1 : 0), 7, 7); oval(c, '#2a2434', 114, 36 + (sway ? 1 : 0), 3, 3);
    c.restore();
    // the hand on the musket
    c.save(); c.translate(16, -18);
    blob(c, '#2c4a84', [[96, 232], [106, 174], [132, 164], [144, 184], [130, 232]]);
    blob(c, '#eab088', [[124, 162], [142, 158], [146, 174], [132, 180], [122, 174]]);
    for (let i = 0; i < 3; i++) stroke(c, '#c48462', [[126, 164 + i * 5], [138, 162 + i * 5]], 1);
    c.restore();
  }, { outline: true });
}

// A woman of Paris: red cap and cockade, holding up a printed constitution. 180 x 200.
function citizen(A, [talk, blink, sway]) {
  return A.bake(`c17_citizen_${talk}${blink}${sway}`, 180, 200, c => {
    const lift = sway ? 3 : 0;
    blob(c, '#3a2018', [[56, 44], [44, 80], [50, 110], [40, 140], [66, 126], [76, 90], [112, 90], [122, 128], [140, 134], [130, 104], [134, 70], [120, 44]]);
    poly(c, '#4a5a3c', curve([[24, 214], [34, 154], [58, 120], [90, 110], [122, 120], [146, 154], [156, 214]], true));
    onto(c, () => {
      poly(c, '#344028', [[106, 100], [180, 100], [180, 214], [118, 214]]);
      blob(c, '#f4ecdc', [[50, 120], [90, 108], [130, 120], [110, 150], [90, 170], [70, 150]]);
      stroke(c, '#c8b8a8', [[64, 126], [90, 168], [116, 126]], 3);
    });
    poly(c, '#c8845c', [[79, 92], [101, 92], [103, 114], [90, 122], [77, 114]]);
    skin(c, [[62, 52], [76, 42], [104, 42], [117, 52], [115, 76], [103, 98], [90, 107], [77, 98], [64, 76]], '#f0b894', '#cc8a6c', 103);
    oval(c, '#e89478', 74, 84, 5, 3);
    mouth(c, 90, 91, talk, '#a83838', 'frown');
    stroke(c, '#b87058', [[91, 64], [95, 79], [88, 81]], 2);
    eyes(c, 77, 104, 66, blink, { iris: '#4a3018', look: -1 });
    stroke(c, '#3a2018', [[67, 55], [77, 55], [86, 59]], 3, 2); stroke(c, '#3a2018', [[95, 59], [105, 54], [114, 54]], 2, 3);
    blob(c, '#3a2018', [[60, 58], [64, 38], [90, 32], [116, 38], [122, 62], [104, 44], [88, 50], [74, 44]]);
    // the liberty cap, its tip folded over
    blob(c, '#c8303a', [[56, 40], [58, 20], [76, 6], [100, 4], [126, 10 + lift], [140, 30 + lift], [134, 48 + lift], [124, 30], [122, 42]]);
    blob(c, '#e85858', [[66, 22], [80, 10], [100, 8], [112, 12], [92, 16], [76, 24]]);
    blob(c, '#a82030', [[54, 34], [90, 26], [126, 34], [124, 46], [90, 38], [56, 46]]);
    oval(c, '#2c4a9a', 66, 37, 9, 9); oval(c, '#f8f4ea', 66, 37, 6, 6); oval(c, '#c8303a', 66, 37, 3, 3);
    // the arm and the sheet she holds up
    blob(c, '#4a5a3c', [[120, 150], [140, 128], [156, 136 - lift], [150, 170], [130, 176]]);
    stroke(c, '#f0b894', [[146, 140 - lift], [150, 106 - lift]], 11, 9);
    poly(c, '#fbf2d8', [[120, 40 - lift], [172, 34 - lift], [176, 112 - lift], [126, 118 - lift]]);
    onto(c, () => poly(c, '#e0cca4', [[164, 20], [180, 20], [180, 120], [170, 120]]));
    stroke(c, '#5a3a30', [[132, 50 - lift], [164, 47 - lift]], 4);
    for (let i = 0; i < 8; i++) stroke(c, '#8a6a58', [[130, 62 + i * 6 - lift], [160 + (i % 3) * 3, 59 + i * 6 - lift]], 1);
    oval(c, '#f0b894', 149, 108 - lift, 8, 7);
    for (let i = 0; i < 3; i++) stroke(c, '#c8845c', [[144 + i * 4, 104 - lift], [146 + i * 4, 112 - lift]], 1);
  }, { outline: true });
}

// The man who minds the engine: cloth cap, side whiskers, leather apron, oil can. 180 x 200.
function engineer(A, [, blink, sway]) {
  return A.bake(`c17_engineer_${blink}${sway}`, 180, 200, c => {
    poly(c, '#c8bca8', curve([[18, 214], [26, 150], [52, 118], [90, 108], [128, 118], [154, 150], [162, 214]], true));
    onto(c, () => {
      poly(c, '#968a80', [[108, 100], [180, 100], [180, 214], [124, 214]]);
      poly(c, '#3c4458', [[34, 138], [66, 118], [80, 214], [40, 214]]); poly(c, '#2c3244', [[146, 138], [114, 118], [100, 214], [140, 214]]);
      blob(c, '#8a5a34', [[62, 150], [90, 144], [118, 150], [128, 214], [52, 214]]);
      stroke(c, '#6a4024', [[68, 152], [70, 112]], 5); stroke(c, '#6a4024', [[112, 152], [110, 112]], 5);
      oval(c, '#e8c060', 70, 154, 4, 4); oval(c, '#e8c060', 110, 154, 4, 4);
    });
    poly(c, '#bc7850', [[76, 92], [104, 92], [108, 114], [90, 124], [72, 114]]);
    blob(c, '#c8303a', [[72, 108], [90, 116], [108, 108], [102, 122], [96, 140], [90, 126], [82, 134], [78, 120]]);
    oval(c, '#d8946c', 58, 74, 7, 10); oval(c, '#d8946c', 122, 74, 7, 10);
    skin(c, [[60, 50], [74, 40], [106, 40], [120, 50], [121, 78], [110, 100], [90, 109], [70, 100], [59, 78]], '#e0a078', '#b87854', 102);
    for (const k of [-1, 1]) blob(c, '#6a3420', [[90 + k * 32, 54], [90 + k * 25, 68], [90 + k * 24, 90], [90 + k * 14, 100], [90 + k * 26, 100], [90 + k * 34, 80]]);
    blob(c, '#6a3420', [[90, 85], [104, 86], [112, 95], [98, 93], [90, 92], [82, 93], [68, 95], [76, 86]]);
    mouth(c, 90, 97, 0);
    stroke(c, '#9a5c3c', [[91, 62], [98, 81], [88, 83]], 3);
    eyes(c, 76, 104, 66, blink, { iris: '#3a5a48', look: -2 });
    stroke(c, '#5a2c18', [[65, 58], [76, 56], [86, 59]], 4, 3); stroke(c, '#5a2c18', [[95, 59], [106, 55], [116, 58]], 3, 4);
    for (const [a, b] of [[108, 80], [110, 82], [113, 81], [109, 84], [112, 85]]) rect(c, '#8a5c48', a, b, 2, 1);   // a smear of soot
    // the soft cap
    blob(c, '#4a4c60', [[52, 46], [54, 24], [80, 12], [110, 16], [130, 32], [128, 48], [90, 40]]);
    blob(c, '#66687e', [[64, 26], [82, 16], [106, 20], [86, 26], [70, 34]]);
    blob(c, '#30303e', [[50, 46], [72, 40], [100, 40], [128, 48], [106, 54], [80, 50], [58, 54]]);
    // two working arms: the far one hangs, the near one holds up the long spouted oil can
    const dy = sway ? 3 : 0;
    stroke(c, '#c8bca8', curve([[136, 132], [158, 164], [160, 214]]), 34, 28);
    stroke(c, '#968a80', curve([[146, 140], [164, 168], [166, 212]]), 8, 6);
    stroke(c, '#c8bca8', curve([[44, 132], [18, 162], [14, 190]]), 36, 28);
    stroke(c, '#c8bca8', curve([[14, 190], [26, 180], [34, 164 + dy]]), 28, 22);
    stroke(c, '#e0a078', [[32, 170 + dy], [50, 146 + dy]], 21, 17);
    stroke(c, '#968a80', [[23, 166 + dy], [41, 179 + dy]], 7);
    c.save(); c.translate(-12, -22);
    poly(c, '#d8a040', [[48, 130 + dy], [82, 135 + dy], [79, 168 + dy], [45, 163 + dy]]);
    onto(c, () => { rect(c, '#f4d070', 51, 133 + dy, 5, 32); rect(c, '#9a6c24', 72, 133 + dy, 10, 36); });
    stroke(c, '#d8a040', curve([[52, 133 + dy], [32, 116 + dy], [10, 112 + dy]]), 5, 2);
    stroke(c, '#9a6c24', curve([[80, 138 + dy], [96, 148 + dy], [78, 164 + dy]]), 4);
    oval(c, '#e0a078', 62, 166 + dy, 16, 12);
    for (let i = 0; i < 4; i++) stroke(c, '#b87854', [[50 + i * 7, 160 + dy], [52 + i * 7, 175 + dy]], 1);
    c.restore();
  }, { outline: true });
}

// A young recruit of 1914: field cap, field grey tunic, flowers on him. 180 x 200.
function recruit(A, [talk, blink, sway]) {
  return A.bake(`c17_recruit_${talk}${blink}${sway}`, 180, 200, c => {
    poly(c, '#7c8468', curve([[20, 214], [28, 152], [52, 120], [90, 110], [128, 120], [152, 152], [160, 214]], true));
    onto(c, () => {
      poly(c, '#5c644c', [[108, 100], [180, 100], [180, 214], [122, 214]]);
      stroke(c, '#4c5440', [[90, 118], [90, 214]], 2);
      for (let y = 130; y < 206; y += 18) { oval(c, '#c8c0a0', 95, y, 3, 3); rect(c, '#fff0c8', 93, y - 2, 2, 2); }
      for (const x of [52, 112]) { poly(c, '#5c644c', [[x, 150], [x + 22, 150], [x + 22, 156], [x + 11, 161], [x, 156]]); }
      stroke(c, '#7a4a28', [[36, 130], [70, 214]], 9); stroke(c, '#7a4a28', [[146, 130], [112, 214]], 9);
    });
    poly(c, '#d0906c', [[77, 92], [103, 92], [104, 114], [76, 114]]);
    poly(c, '#4c5440', [[72, 108], [90, 114], [108, 108], [106, 122], [90, 126], [74, 122]]);
    stroke(c, '#c8303a', [[78, 115], [86, 118]], 3); stroke(c, '#c8303a', [[94, 118], [102, 115]], 3);
    oval(c, '#e8a884', 61, 74, 5, 9); oval(c, '#e8a884', 119, 74, 5, 9);
    skin(c, [[61, 50], [76, 42], [104, 42], [119, 50], [117, 76], [105, 96], [90, 105], [75, 96], [63, 76]], '#f4bc98', '#d09070', 103);
    blob(c, '#c89048', [[61, 48], [70, 50], [65, 68], [61, 66]]); blob(c, '#c89048', [[119, 48], [110, 50], [115, 68], [119, 66]]);
    oval(c, '#e89888', 73, 84, 6, 3); oval(c, '#e08c80', 107, 84, 5, 3);
    if (talk) mouth(c, 90, 90, 1);
    else { blob(c, '#7a2c30', [[79, 89], [90, 91], [101, 89], [96, 97], [84, 97]]); rect(c, '#fff8ec', 83, 90, 14, 3); }
    stroke(c, '#b87458', [[91, 64], [95, 79], [88, 81]], 2);
    eyes(c, 76, 104, 66, blink, { iris: '#3c6494', look: -2 });
    stroke(c, '#a8743c', curve([[66, 57], [76, 53], [86, 56]]), 3); stroke(c, '#a8743c', curve([[94, 56], [104, 53], [114, 57]]), 3);
    // the round field cap with its band
    blob(c, '#7c8468', [[52, 40], [56, 22], [90, 14], [124, 22], [128, 40], [90, 36]]);
    blob(c, '#c8303a', [[56, 36], [90, 30], [124, 36], [122, 48], [90, 42], [58, 48]]);
    blob(c, '#4c5440', [[56, 46], [90, 40], [124, 46], [116, 54], [90, 50], [64, 54]]);
    oval(c, '#e8e0c8', 90, 26, 4, 4); oval(c, '#c8303a', 90, 26, 2, 2);
    // flowers tucked into cap and tunic
    const bloom = (x, y, col) => { for (let i = 0; i < 5; i++) { const a = i * 1.26; oval(c, col, x + Math.cos(a) * 5, y + Math.sin(a) * 5, 4, 4); } oval(c, '#ffd75e', x, y, 3, 3); };
    stroke(c, '#3c7c48', [[126, 44], [136, 22]], 3); bloom(137, 20 + (sway ? 1 : 0), '#fff4f0');
    bloom(120, 32 + (sway ? 1 : 0), '#f4708c');
    stroke(c, '#3c7c48', [[62, 164], [68, 142]], 3); bloom(68, 138, '#f4708c'); bloom(58, 148, '#fff4f0');
  }, { outline: true });
}

// The woman seeing him off, turned toward him, holding out a flower. 180 x 200.
function seeingOff(A, [, blink, sway]) {
  return A.bake(`c17_seeoff_${blink}${sway}`, 180, 200, c => {
    const lift = sway ? 2 : 0;
    blob(c, '#6a3a20', [[54, 46], [46, 80], [50, 108], [68, 104], [72, 70], [112, 70], [116, 96], [124, 70], [118, 46]]);
    poly(c, '#8a4c6c', curve([[18, 214], [30, 150], [54, 120], [88, 110], [122, 120], [142, 150], [150, 214]], true));
    onto(c, () => {
      poly(c, '#6a3454', [[104, 100], [180, 100], [180, 214], [112, 214]]);
      poly(c, '#fbf2e8', [[68, 108], [108, 108], [102, 150], [88, 162], [74, 150]]);
      for (let y = 118; y < 152; y += 9) oval(c, '#c8b0b8', 88, y, 2, 2);
      stroke(c, '#4c2440', curve([[34, 176], [88, 184], [146, 176]]), 9);
    });
    poly(c, '#d49070', [[79, 92], [101, 92], [102, 110], [78, 110]]);
    poly(c, '#fbf2e8', [[76, 104], [90, 110], [104, 104], [102, 114], [90, 118], [78, 114]]);
    skin(c, [[64, 52], [78, 43], [104, 43], [118, 52], [116, 76], [106, 96], [94, 106], [78, 96], [65, 76]], '#f8c4a4', '#d49478', 60 + 46);
    oval(c, '#ec9c8c', 79, 84, 6, 3);
    mouth(c, 95, 91, 0, '#b04858');
    stroke(c, '#c08068', [[98, 64], [103, 79], [96, 81]], 2);
    eyes(c, 82, 109, 66, blink, { iris: '#5a3a24', look: 2 });
    stroke(c, '#7a4424', curve([[73, 58], [82, 54], [91, 57]]), 2); stroke(c, '#7a4424', curve([[101, 57], [109, 53], [116, 58]]), 2);
    blob(c, '#7a4424', [[58, 60], [62, 38], [92, 30], [120, 38], [122, 58], [106, 44], [84, 46], [70, 52]]);
    // a wide straw hat with a ribbon and blossoms
    oval(c, '#c89c58', 90, 38, 62, 17); oval(c, '#e8c47c', 90, 35, 60, 14);
    blob(c, '#e8c47c', [[60, 36], [64, 14], [90, 6], [116, 14], [120, 36], [90, 40]]);
    stroke(c, '#4c2440', curve([[62, 30], [90, 36], [118, 30]]), 6);
    for (const [x, y, col] of [[62, 28, '#f4708c'], [74, 31, '#fff4f0'], [52, 33, '#fff4f0']]) { oval(c, col, x, y, 7, 6); oval(c, '#ffd75e', x, y, 2, 2); }
    stroke(c, '#c89c58', curve([[36, 40], [90, 50], [144, 40]]), 2);
    // her arm, out with a flower
    blob(c, '#8a4c6c', [[104, 136], [128, 130], [150, 134 - lift], [144, 156], [112, 162]]);
    stroke(c, '#f8c4a4', [[142, 143 - lift], [158, 134 - lift]], 9, 7);
    stroke(c, '#3c7c48', [[156, 146 - lift], [164, 108 - lift]], 3);
    oval(c, '#f8c4a4', 159, 133 - lift, 7, 6);
    blob(c, '#3c7c48', [[160, 126 - lift], [172, 116 - lift], [166, 130 - lift]]);
    for (let i = 0; i < 6; i++) { const a = i * 1.05; oval(c, i % 2 ? '#f4708c' : '#e04c70', 164 + Math.cos(a) * 7, 104 - lift + Math.sin(a) * 7, 6, 6); }
    oval(c, '#ffd75e', 164, 104 - lift, 4, 4);
  }, { outline: true });
}

// ---------------------------------------------------------------- shot 1: the old order, then revolution

function oldOrder(A) {
  let line = 0, now = 0;
  const calm = [], storm = [];
  const WIN = [[34, 118], [160, 244], [286, 370]];          // the three tall windows

  calm.push(A.image(A.bake('c17_salon_view', W, H, c => {
    wash(c, ['#8cb4dc', '#c8cce4', '#f8dcc4', '#ffe8c0'], 0, 150);
    cloud(c, 90, 96, 0.8, ['#c8b4cc', '#f4e0e0', '#fff8ee'], 3); cloud(c, 330, 104, 0.9, ['#c8b4cc', '#f4e0e0', '#fff8ee'], 8);
    // the palace across the gardens
    rect(c, '#e4ccb0', 132, 126, 216, 24); rect(c, '#d4b49c', 210, 114, 60, 36);
    poly(c, '#7484a4', [[206, 114], [240, 100], [274, 114]]); poly(c, '#7484a4', [[128, 126], [140, 116], [200, 116], [210, 126]]); poly(c, '#7484a4', [[270, 126], [280, 116], [340, 116], [352, 126]]);
    for (let x = 138; x < 344; x += 11) { rect(c, '#8a6c74', x, 131, 5, 7); rect(c, '#8a6c74', x, 141, 5, 7); }
    // gardens running to a point
    wash(c, ['#a8bc84', '#6c9458', '#4c7444'], 148, H);
    poly(c, '#e8d4ac', [[232, 150], [248, 150], [330, H], [150, H]]);
    for (const k of [-1, 1]) for (let i = 1; i <= 7; i++) {
      const d = i / 7, x = 240 + k * (14 + d * d * 190), y = 150 + d * d * 80, s = 2 + d * d * 16;
      poly(c, '#2c5438', [[x - s * 0.7, y], [x, y - s * 2.4], [x + s * 0.7, y]]); poly(c, '#4c7c48', [[x - s * 0.7, y], [x, y - s * 2.4], [x, y]]);
      stroke(c, '#88b068', [[x + k * s * 1.6, y + s * 0.3], [240 + k * (6 + d * 40), y + 2]], 1 + d * 2);
    }
    oval(c, '#f0e4cc', 240, 172, 26, 7); oval(c, '#90bcd8', 240, 171, 21, 5);
  })));

  // many more people at the far gate, and new ideas on the wind
  const outside = A.live((c, f) => {
    if (line !== 0) return;
    const many = Math.floor(12 + Math.min(1, now / 6000) * 60), r = rnd(9);
    for (let i = 0; i < many; i++) {
      const x = 40 + r() * 400, y = 152 + r() * 14;
      walker(c, x, y + Math.sin(f / 3 + i) * 0.6, 0.34, 0, i, { still: true });
      if (i % 7 === 3) { stroke(c, '#3a2418', [[x + 3, y - 5], [x + 4, y - 17]], 1); oval(c, (f + i) % 4 < 2 ? '#ffb030' : '#ffe070', x + 4, y - 18, 2, 2.5); }
    }
    for (let i = 0; i < 4; i++) { const y = 172 - ((f * (0.8 + i * 0.2) + i * 17) % 50); oval(c, '#f4f8fc', 240 + Math.sin(i * 2 + f / 4) * 3, y > 150 ? y : 150, 1, 2); }
    for (let i = 0; i < 9; i++) {
      const x = ((i * 67 + f * (1.6 + (i % 3) * 0.6)) % 520) - 20, y = 96 + (i * 37) % 70 + Math.sin(f / 4 + i) * 7;
      const w = 5 + Math.abs(Math.sin(f / 3 + i)) * 6, tip = Math.sin(f / 4 + i * 2) * 4;
      poly(c, INK, [[x - 1, y - 1], [x + w + 1, y - tip - 1], [x + w + 2, y + 9 - tip], [x, y + 10]]);
      poly(c, '#fff8e4', [[x, y], [x + w, y - tip], [x + w + 1, y + 8 - tip], [x + 1, y + 9]]);
      for (let k = 2; k < 8; k += 2) rect(c, '#8a7468', x + 2, y + k - tip * 0.5, Math.max(1, w - 3), 1);
    }
  });
  calm.push(outside);

  calm.push(A.image(A.bake('c17_salon_room', W, H, c => {
    // the wall, with the windows left open to the gardens
    rect(c, '#e8d8c8', 0, 0, W, 204);
    for (const [a, b] of WIN) {
      c.clearRect(a, 60, b - a, 124);
      c.save(); c.beginPath(); c.ellipse((a + b) / 2, 61, (b - a) / 2, 38, 0, Math.PI, 0); c.clip(); c.clearRect(a, 20, b - a, 42); c.restore();
    }
    for (const [a, b] of WIN) {
      const m = (a + b) / 2;
      for (let i = 0; i <= 12; i++) { const t = Math.PI + i / 12 * Math.PI; oval(c, '#c8a050', m + Math.cos(t) * (b - a) / 2, 61 + Math.sin(t) * 38, 3, 3); }
      for (const x of [a - 3, m - 1, b]) rect(c, '#f8f0e4', x, x === m - 1 ? 26 : 63, x === m - 1 ? 2 : 4, x === m - 1 ? 158 : 123);
      rect(c, '#f8f0e4', a, 60, b - a, 2); rect(c, '#f8f0e4', a, 118, b - a, 2);
      rect(c, '#c8a050', a - 5, 182, b - a + 10, 5);
    }
    // gilded panels between them
    for (const [x, w] of [[2, 24], [126, 26], [252, 26], [378, 38]]) {
      rect(c, '#d8c0b8', x, 40, w, 140); rect(c, '#c8a050', x, 40, w, 2); rect(c, '#c8a050', x, 178, w, 2); rect(c, '#c8a050', x, 40, 2, 140); rect(c, '#c8a050', x + w - 2, 40, 2, 140);
      oval(c, '#c8a050', x + w / 2, 104, 7, 10); oval(c, '#f4d878', x + w / 2 - 1, 102, 3, 5);
      stroke(c, '#c8a050', curve([[x + w / 2, 114], [x + w / 2 - 7, 124], [x + w / 2, 134], [x + w / 2 + 7, 124], [x + w / 2, 114]]), 2);
    }
    // a polished floor in deep perspective
    rect(c, '#e4ccb4', 0, 188, W, H - 188);
    const vy = 120, at = (x, y) => 240 + (x - 240) * (y - vy) / (188 - vy);
    const rows = [188, 196, 207, 222, 243, H];
    for (let j = 0; j < rows.length - 1; j++) for (let i = -12; i < 12; i++) if ((i + j) % 2 === 0) {
      const a = 240 + i * 30, b = a + 30;
      poly(c, '#8c5c68', [[at(a, rows[j]), rows[j]], [at(b, rows[j]), rows[j]], [at(b, rows[j + 1]), rows[j + 1]], [at(a, rows[j + 1]), rows[j + 1]]]);
    }
    rect(c, '#a88058', 0, 185, W, 5);
  })));

  // the pane cracks
  calm.push(A.live(c => {
    if (line !== 0) return;
    const k = ease((now - 2600) / 3200);
    if (k <= 0) return;
    const r = rnd(31);
    c.save(); c.beginPath(); c.ellipse(202, 61, 41, 37, 0, Math.PI, 0); c.rect(161, 60, 82, 122); c.clip();
    for (let i = 0; i < 9; i++) {
      let x = 214, y = 112, a = i / 9 * Math.PI * 2 + r();
      const full = [[x, y]];          // the whole crack is decided first, then uncovered
      for (let j = 0; j < 7; j++) { a += (r() - 0.5) * 0.9; x += Math.cos(a) * (9 + r() * 9); y += Math.sin(a) * (9 + r() * 9); full.push([x, y]); }
      const reach = k * (3 + i % 4 + 1), n = Math.min(full.length - 2, Math.floor(reach)), part = Math.min(1, reach - n);
      const pts = full.slice(0, n + 1), [p0, p1] = [full[n], full[n + 1]];
      pts.push([p0[0] + (p1[0] - p0[0]) * part, p0[1] + (p1[1] - p0[1]) * part]);
      stroke(c, '#4c3c5c', pts.map(([p, q]) => [p + 1, q + 1]), 2, 1);
      stroke(c, '#ffffff', pts, 2, 1);
    }
    c.restore();
  }));

  const man = A.image(noble(A, [0, 0, 0]), 280, 76);
  calm.push(man);
  calm.push(A.image(A.bake('c17_salon_front', W, H, c => {
    // red drapes tied back at both sides
    for (const k of [0, 1]) {
      const X = x => k ? W - x : x;
      blob(c, '#8c2440', [[-10, -10], [70, -10], [50, 40], [26, 110], [44, 160], [52, 230], [56, 290], [-10, 290]].map(([x, y]) => [X(k ? x * 0.55 : x), y]));
      for (const x of [12, 30, 46]) stroke(c, '#6a1430', curve([[X(k ? x * 0.55 : x), -4], [X(k ? x * 0.3 : x * 0.45), 112], [X(k ? x * 0.5 : x * 0.8), 270]]), 6, 4);
      stroke(c, '#c84860', curve([[X(k ? 34 : 60), -4], [X(k ? 14 : 22), 100]]), 4, 2);
      stroke(c, '#e8b850', [[X(-4), 118], [X(k ? 18 : 30), 112]], 8);
      oval(c, '#e8b850', X(k ? 15 : 27), 126, 5, 9);
    }
    // the fruits of trade: a globe, a chest of tea, a blue and white jar
    rect(c, '#6a3c28', 40, 204, 130, 10); rect(c, '#a86c40', 40, 204, 130, 3);
    for (const x of [50, 158]) rect(c, '#4a2818', x, 214, 7, 60);
    oval(c, '#4c88b8', 80, 170, 25, 25);
    blob(c, '#c8b460', [[64, 156], [76, 150], [88, 158], [80, 166], [84, 180], [74, 188], [70, 172]]);
    blob(c, '#c8b460', [[92, 164], [102, 170], [96, 182], [90, 176]]);
    stroke(c, '#e8b850', curve([[64, 150], [52, 172], [64, 194], [86, 200]]), 3); rect(c, '#e8b850', 78, 194, 5, 12); oval(c, '#e8b850', 80, 204, 14, 3);
    rect(c, '#9a5c34', 110, 180, 34, 24); rect(c, '#c08850', 110, 180, 34, 4);
    for (const x of [115, 136]) rect(c, '#4a2818', x, 180, 3, 24);
    rect(c, '#f4e4bc', 121, 188, 12, 8);
    blob(c, '#eef0fc', [[150, 204], [145, 192], [152, 180], [152, 172], [164, 172], [164, 180], [171, 192], [166, 204]]);
    stroke(c, '#3c64b4', curve([[147, 190], [158, 195], [169, 188]]), 3); rect(c, '#3c64b4', 152, 174, 12, 2);
  }, { outline: true })));

  // ---- the two revolutions, split on a slant
  const SEAM = [[250, 0], [186, H]];
  const clipSide = (c, left, fn) => {
    c.save(); c.beginPath();
    const [a, b] = SEAM;
    if (left) { c.moveTo(0, 0); c.lineTo(a[0], 0); c.lineTo(b[0], H); c.lineTo(0, H); }
    else { c.moveTo(a[0], 0); c.lineTo(W, 0); c.lineTo(W, H); c.lineTo(b[0], H); }
    c.clip(); fn(); c.restore();
  };

  storm.push(A.image(A.bake('c17_revolt_bg', W, H, c => {
    clipSide(c, true, () => {
      wash(c, ['#182c54', '#3c6488', '#98b4b0', '#f0d8a0'], 0, 160, 0, 260);
      cloud(c, 40, 50, 1.3, ['#1c2c48', '#3c5474', '#7c90a8'], 4); cloud(c, 180, 86, 1, ['#2c4060', '#5c7894', '#a8bcc0'], 12);
      poly(c, '#4c6c5c', curve([[-10, 156], [50, 122], [110, 140], [170, 116], [260, 150], [260, 170], [-10, 170]]));
      poly(c, '#5c7c40', curve([[-10, 164], [60, 148], [140, 168], [250, 156], [260, 280], [-10, 280]]));
      const r = rnd(3);
      for (const [x, y, s] of [[20, 150, 1], [44, 156, 0.8], [148, 150, 0.9], [172, 158, 1.1], [200, 148, 0.8]]) {
        rect(c, '#4a2c20', x - 2, y - 4, 4, 16 * s);
        for (let i = 0; i < 14; i++) oval(c, ['#a8442c', '#d07030', '#e0a040'][i % 3], x + (r() - 0.5) * 22 * s, y - 8 - r() * 18 * s, 6 * s, 5 * s);
      }
      // a line of soldiers on the ridge
      for (let i = 0; i < 6; i++) { const x = 170 + i * 8, y = 154 + Math.sin(i) * 2; walker(c, x, y, 0.55, 0, i * 3, { coat: '#24386c', still: true }); stroke(c, '#2a1c14', [[x + 3, y - 8], [x + 8, y - 22]], 1); }
      for (let i = 0; i < 80; i++) { const d = r(); rect(c, r() > 0.5 ? '#7c9c48' : '#44602c', r() * 250, 168 + d * 100, 1, 2 + d * 5); }
    });
    clipSide(c, false, () => {
      wash(c, ['#3c1438', '#9c2c40', '#e8603c', '#ffb860'], 0, 186, 180, W);
      cloud(c, 420, 40, 1.5, ['#4c1838', '#8c2c48', '#d86058'], 6); cloud(c, 270, 96, 1, ['#8c3048', '#d05848', '#f8a060'], 14);
      // the houses of Paris
      const r = rnd(8);
      for (let x = 196; x < W; x += 34) {
        const y = 108 + r() * 34, w = 32;
        rect(c, '#4c2438', x, y, w, 90);
        poly(c, '#281428', [[x - 2, y], [x + 6, y - 16], [x + w - 6, y - 16], [x + w + 2, y]]);
        rect(c, '#281428', x + 7, y - 24, 5, 10); rect(c, '#281428', x + 19, y - 21, 4, 7);
        for (let j = y + 8; j < 170; j += 17) for (const i of [6, 19]) rect(c, r() > 0.55 ? '#ffc860' : '#1c0c1c', x + i, j, 6, 9);
      }
      // the guillotine on its platform, a dark shape against the sky
      const dk = '#1a0a1c';
      rect(c, dk, 270, 166, 64, 26); rect(c, dk, 266, 162, 72, 6);
      rect(c, dk, 288, 92, 6, 72); rect(c, dk, 312, 92, 6, 72); rect(c, dk, 286, 88, 34, 7);
      poly(c, dk, [[294, 104], [312, 104], [312, 120], [294, 112]]);
      stroke(c, '#ffb860', [[294, 113], [312, 121]], 1);
      stroke(c, dk, [[303, 94], [303, 104]], 1);
      rect(c, '#5c2c38', 180, 186, 300, 90);
      for (let i = 0; i < 90; i++) { const d = r(); oval(c, r() > 0.5 ? '#7c4048' : '#3c1c2c', 190 + r() * 290, 190 + d * 80, 2 + d * 8, 1 + d * 3); }
    });
  })));

  const banners = A.live((c, f) => {
    if (line === 0) return;
    clipSide(c, true, () => {
      flag(c, f, 24, 70, 76, 46, ['#c8303a', '#f4ecdc', '#c8303a', '#f4ecdc', '#c8303a', '#f4ecdc', '#c8303a', '#f4ecdc', '#c8303a', '#f4ecdc', '#c8303a', '#f4ecdc', '#c8303a'], { canton: '#24386c', pole: 130, thick: 3 });
      for (let i = 0; i < 3; i++) plume(c, f + i * 19, 176 + i * 17, 147, { h: 24, r0: 1.4, r1: 5, wind: 9, n: 11, life: 60, seed: i, cols: ['#7c8c9c', '#a8b4bc', '#e8f0f4'] });
    });
    clipSide(c, false, () => {
      const r = rnd(17);
      for (let row = 0; row < 3; row++) for (let i = 0; i < 16 - row * 2; i++) {
        const s = 0.8 + row * 0.32, x = 210 + i * (19 + row * 4) + r() * 9, y = 188 + row * 14 + r() * 4;
        const bob = Math.max(0, Math.sin(f / 1.7 + i * 1.9 + row)) * 3;
        if (i % 3 === row % 3) {
          const tx = x + 9 * s + Math.sin(f / 4 + i) * 2, ty = y - 50 * s - bob;
          stroke(c, '#2c1810', [[x + 4 * s, y - 14 * s - bob], [tx, ty]], Math.max(1, s * 1.6));
          poly(c, '#b8bcd0', [[tx - 2, ty + 1], [tx, ty - 8], [tx + 2, ty + 1]]);
        }
        walker(c, x, y - bob, s, 0, i + row * 5, { still: true });
        if (i % 4 === 1) oval(c, '#e03c3c', x, y - 25 * s - bob, 3.6 * s, 2.4 * s);
      }
      flag(c, f, 236, 116, 30, 20, ['#2c4a9a', '#f4f0e4', '#c8303a'], { up: true, pole: 70, seed: 1 });
      flag(c, f, 440, 56, 36, 24, ['#2c4a9a', '#f4f0e4', '#c8303a'], { up: true, pole: 90, seed: 3 });
    });
    for (let i = 0; i < 24; i++) {
      const x = 200 + ((i * 43 + f * 1.4) % 300), y = 190 - ((i * 29 + f * (1 + i % 3)) % 130);
      rect(c, i % 3 ? '#ffb040' : '#ffe890', x + Math.sin(f / 4 + i) * 4, y, 2, 2);
    }
  });
  storm.push(banners);

  const soldier = A.image(patriot(A, [0, 0, 0]), -4, 80);
  const woman = A.image(citizen(A, [0, 0, 0]), 318, 80);
  storm.push(soldier, woman);
  storm.push(A.image(A.bake('c17_revolt_seam', W, H, c => {
    stroke(c, INK, SEAM, 9);
    stroke(c, '#fff4dc', SEAM, 5);
    stroke(c, '#e8b850', SEAM.map(([x, y]) => [x + 1, y]), 1);
  })));

  const view = v => { calm.forEach(o => o.setVisible(v === 0)); storm.forEach(o => o.setVisible(v === 1)); };
  view(0);
  let flipped = 0;
  return {
    tick(t, say) {
      now = t; line = say.line > 0 ? 1 : 0;
      view(line);
      if (!line) {
        man.setTexture(noble(A, talkFace(t, false, 1))).setPosition(280 + 24 * (1 - ease(t / 900)), 76 + Math.sin(t / 900) * 1.5 + (t > 2700 && t < 3200 ? Math.sin(t / 25) * 1.5 : 0));
        zoomTo(A, 1.02 + ease(t / 10000) * 0.1, 220, 130);
        return;
      }
      if (!flipped) { flipped = t || 1; A.scene.cameras.main.flash(260, 255, 210, 170); A.scene.cameras.main.shake(400, 0.006); }
      const k = ease((t - flipped) / 500);
      soldier.setTexture(patriot(A, talkFace(t, false, 3))).setPosition(-4 - 110 * (1 - k), 80 + Math.sin(t / 800));
      woman.setTexture(citizen(A, talkFace(t, false, 2))).setPosition(304 + 110 * (1 - k), 80 - Math.sin(t / 700) * 1.5);
      zoomTo(A, 1.08 - 0.08 * ease((t - flipped) / 3000), 240, 140);
    }
  };
}

// ---------------------------------------------------------------- shot 2: steam, then the rift over Paris

function steam(A) {
  let line = 0, since = 0, now = 0;
  const mill = [], paris = [];
  const VX = 214, VY = 148;

  mill.push(A.image(A.bake('c17_mill_sky', W, H, c => {
    wash(c, ['#2c2048', '#6c3c5c', '#c86848', '#f4a850', '#ffd880'], 0, 156);
    const soot = ['#3c2840', '#6c4458', '#c07460'];
    cloud(c, 90, 36, 1.6, soot, 2); cloud(c, 360, 56, 1.4, soot, 7); cloud(c, 250, 20, 1, soot, 11);
    oval(c, '#ffd070', 144, 116, 17, 17); oval(c, '#fff0c0', 144, 116, 11, 11);
    // the far town: roofs and chimneys in the haze
    const r = rnd(6);
    for (const [col, base, tall] of [['#9c5464', 146, 16], ['#6c3850', 156, 20]]) for (let x = -6; x < W; x += 17) {
      const h = 10 + r() * tall;
      rect(c, col, x, base - h, 18, h + 20); poly(c, col, [[x - 2, base - h], [x + 9, base - h - 9], [x + 20, base - h]]);
      if (r() > 0.6) rect(c, col, x + 5, base - h - 30 - r() * 18, 4, 40);
    }
    wash(c, ['#8c4c50', '#5c3444', '#2c1c30'], 154, H);
  })));

  const smoke = A.live((c, f) => {
    if (line !== 0) return;
    for (const [x, y, s, i] of [[170, 62, 0.95, 0], [262, 46, 1.2, 4], [298, 74, 0.8, 8]]) plume(c, f + i * 11, x + 2, y, { h: 62 * s, r0: 3.6 * s, r1: 18 * s, wind: 118 * s, bend: 1.1, n: 19, life: 112, seed: i, fade: 0.6, light: [-0.7, 0.55], cols: ['#20152a', '#3c2436', '#68404e', '#a45c60', '#e88c68'] });
  });
  mill.push(smoke);

  mill.push(A.image(A.bake('c17_mill_town', W, H, c => {
    const brick = '#8c3c34', dark = '#5c2430';
    const stack = (x, top, w) => {
      poly(c, brick, [[x - w / 2, 152], [x - w * 0.36, top], [x + w * 0.36, top], [x + w / 2, 152]]);
      poly(c, dark, [[x + 1, top], [x + w * 0.36, top], [x + w / 2, 152], [x + 2, 152]]);
      rect(c, '#2c1420', x - w * 0.5, top - 3, w, 5);
    };
    stack(170, 62, 12); stack(262, 46, 15); stack(298, 74, 10);
    // the great mill at the end of the street
    rect(c, brick, 148, 96, 148, 62); poly(c, '#3c2030', [[144, 97], [160, 84], [284, 84], [300, 97]]);
    rect(c, '#a84c3c', 196, 80, 44, 78); poly(c, '#3c2030', [[192, 81], [218, 66], [244, 81]]);
    oval(c, '#f4e4bc', 218, 90, 7, 7); stroke(c, '#2c1420', [[218, 85], [218, 90], [222, 92]], 1);
    for (let y = 101; y < 146; y += 11) for (let x = 153; x < 292; x += 9) if (x < 192 || x > 240) { rect(c, '#ffc454', x, y, 5, 7); rect(c, '#fff0a8', x, y, 2, 3); }
    for (let y = 100; y < 126; y += 11) for (let x = 201; x < 236; x += 9) { rect(c, '#ffc454', x, y, 5, 7); rect(c, '#fff0a8', x, y, 2, 3); }
    blob(c, '#24101c', [[204, 158], [204, 136], [218, 128], [232, 136], [232, 158]]);
    // the rows of workers' houses closing in from both sides
    const row = (x0, x1, y0, y1, b0, b1, col, side) => {
      poly(c, col, [[x0, y0], [x1, y1], [x1, b1], [x0, b0]]);
      const at = (k, v) => { const x = x0 + (x1 - x0) * k; const top = y0 + (y1 - y0) * k, bot = b0 + (b1 - b0) * k; return [x, top + (bot - top) * v]; };
      poly(c, '#2c1828', [at(0, 0), at(1, 0), [x1, y1 - 7], [x0, y0 - 16]]);
      for (let k = 0.03; k < 0.96; k += 0.135) {
        for (const v of [0.14, 0.46]) {
          poly(c, '#2c1420', [at(k, v), at(k + 0.075, v), at(k + 0.075, v + 0.19), at(k, v + 0.19)]);
          if ((Math.round(k * 20) + Math.round(v * 9)) % 3) poly(c, '#f4a848', [at(k + 0.008, v + 0.025), at(k + 0.065, v + 0.025), at(k + 0.065, v + 0.165), at(k + 0.008, v + 0.165)]);
        }
        poly(c, '#2c1420', [at(k + 0.01, 0.74), at(k + 0.065, 0.74), at(k + 0.065, 1), at(k + 0.01, 1)]);
        const [cx, cy] = at(k + 0.1, 0); rect(c, col, cx, cy - 22 + k * 8, 7 - k * 3, 12 - k * 5);
      }
      for (const v of [0.4, 0.71]) stroke(c, '#c8705c', [at(0, v), at(1, v)], side);
    };
    row(-8, 146, 46, 122, 244, 158, '#6c2c34', 2);
    row(488, 298, 30, 120, 250, 158, '#7c3438', 2);
    // wet cobbles running to the mill gate
    poly(c, '#4c3448', [[196, 157], [240, 157], [452, H], [-20, H]]);
    const r = rnd(12);
    for (let i = 0; i < 420; i++) {
      const d = r(), y = 158 + d * d * 112, half = 24 + (y - 158) * 1.9, x = VX + 4 + (r() - 0.5) * 2 * half;
      oval(c, r() > 0.82 ? '#f49c5c' : r() > 0.5 ? '#6c4c60' : '#342038', x, y, 1 + d * 6, 1 + d * 2);
    }
    stroke(c, '#c8786c', [[196, 157], [-20, H]], 2); stroke(c, '#c8786c', [[240, 157], [452, H]], 2);
  })));

  // the river of people going in at the gate
  mill.push(A.live((c, f) => {
    if (line !== 0) return;
    const crowd = [];
    for (let i = 0; i < 40; i++) {
      const d = 1 - ((f * 0.0042 + i / 40) % 1);              // 1 near, 0 at the gate
      crowd.push([d, ((i * 7) % 11) / 5 - 1, i]);
    }
    crowd.sort((a, b) => a[0] - b[0]);
    for (const [d, lane, i] of crowd) {
      const k = d * d;
      walker(c, 218 + lane * (10 + k * 130), 159 + k * 100, 0.35 + k * 2.1, f * 0.7, i);
    }
  }));

  // the engine: a great flywheel, its crank and the rocking beam
  mill.push(A.live((c, f) => {
    if (line !== 0) return;
    const a = f * 0.2, CX = 56, CY = 168, R = 58;
    const iron = '#38425c', lit = '#8c9cb4', ink = '#1c1424';
    const ring = (r, col, w) => { const pts = []; for (let i = 0; i <= 32; i++) { const q = i / 32 * Math.PI * 2; pts.push([CX + Math.cos(q) * r, CY + Math.sin(q) * r]); } stroke(c, col, pts, w); };
    const pin = [CX + Math.cos(a) * 26, CY + Math.sin(a) * 26];
    // the beam rocks just far enough to keep the connecting rod one length
    const PX = 54, PY = 98, ARM = 58, ROD = 89.6;
    const dx = pin[0] - PX, dy = pin[1] - PY, d = Math.hypot(dx, dy);
    const th = Math.atan2(dy, dx) - Math.acos(Math.max(-1, Math.min(1, (ARM * ARM + d * d - ROD * ROD) / (2 * ARM * d))));
    const end = [PX + Math.cos(th) * ARM, PY + Math.sin(th) * ARM];
    const tip = (end[1] - PY) * 62 / ARM;
    const bar = (p, q, w) => { stroke(c, ink, [p, q], w + 3); stroke(c, iron, [p, q], w); stroke(c, lit, [[p[0] - 1, p[1] - w / 3], [q[0] - 1, q[1] - w / 3]], 2); };
    // the column, the beam and its rods
    poly(c, ink, [[42, 100], [66, 100], [80, H], [28, H]]); poly(c, '#4c3440', [[45, 102], [63, 102], [76, H], [32, H]]);
    bar([54 - 62, 98 - tip], [54 + 62, 98 + tip], 11);
    bar([54 - 54, 98 - tip * 0.87], [54 - 54, 200 - tip * 0.87], 5);
    rect(c, ink, -9, 190, 18, 26); rect(c, '#6a5468', -7, 192, 14, 24); rect(c, '#e8b050', -9, 188, 18, 4);   // the pump it drives
    oval(c, ink, 54, 98, 8, 8); oval(c, '#e8b050', 54, 98, 5, 5);
    ring(R, ink, 12); ring(R, iron, 8); ring(R + 2, lit, 1); ring(R - 9, ink, 2);
    for (let i = 0; i < 6; i++) { const q = a + i / 6 * Math.PI * 2; bar([CX, CY], [CX + Math.cos(q) * (R - 4), CY + Math.sin(q) * (R - 4)], 4); }
    oval(c, ink, CX, CY, 13, 13); oval(c, '#e8b050', CX, CY, 9, 9); oval(c, '#fff0b0', CX - 2, CY - 2, 3, 3);
    bar(end, pin, 5);
    oval(c, ink, end[0], end[1], 5, 5); oval(c, '#e8b050', end[0], end[1], 3, 3);
    oval(c, ink, pin[0], pin[1], 6, 6); oval(c, '#e8b050', pin[0], pin[1], 4, 4);
    rect(c, ink, -2, 212, 138, 60); rect(c, '#5c3844', 0, 214, 134, 56); rect(c, '#a86458', 0, 214, 134, 3);
    for (let x = 8; x < 130; x += 20) oval(c, '#e8b050', x, 222, 2, 2);
    rect(c, ink, 103, 199, 11, 16); rect(c, '#e8b050', 105, 201, 7, 13); rect(c, ink, 101, 197, 15, 5); rect(c, '#fff0b0', 106, 202, 2, 11);
    plume(c, f, 108, 196, { kind: 'steam', h: 50, r0: 2.4, r1: 11, wind: 20, n: 13, life: 24, cols: ['#8c6474', '#c09c9c', '#ecd4c8', '#fff8ec'], light: [0.7, -0.6] });
  }));

  const man = A.image(engineer(A, [0, 0, 0]), 312, 80);
  mill.push(man);

  // ---- Paris, where the rift opens
  paris.push(A.image(A.bake('c17_paris_bg', W, H, c => {
    wash(c, ['#0c1030', '#20205c', '#4c3884', '#b0608c', '#f4a878'], 0, 166);
    const r = rnd(14);
    for (let i = 0; i < 110; i++) rect(c, r() > 0.8 ? '#fff4d0' : '#9cacdc', r() * W, r() * r() * 110, r() > 0.93 ? 2 : 1, 1);
    const dusk = ['#2c2054', '#5c4480', '#c07c94'];
    cloud(c, 90, 108, 1.1, dusk, 3); cloud(c, 396, 96, 1.2, dusk, 10);
    // the cathedral towers and the far roofs
    const far = '#3c2858';
    for (const x of [196, 262]) { rect(c, far, x, 104, 24, 64); rect(c, far, x - 2, 102, 28, 4); for (const i of [4, 15]) rect(c, '#8c5480', x + i, 110, 5, 20); }
    rect(c, far, 218, 128, 46, 40); poly(c, far, [[220, 129], [241, 114], [262, 129]]); oval(c, '#e8a060', 241, 140, 8, 8); oval(c, far, 241, 140, 3, 3);
    stroke(c, far, [[244, 128], [244, 92]], 3, 1);
    for (let x = -8; x < W; x += 24) { const y = 146 + r() * 14; rect(c, '#2c1c44', x, y, 25, 30); poly(c, '#2c1c44', [[x - 2, y], [x + 5, y - 10], [x + 19, y - 10], [x + 27, y]]); rect(c, '#2c1c44', x + 8, y - 18, 4, 9); if (r() > 0.4) rect(c, '#ffc860', x + 9, y + 6, 4, 5); }
    wash(c, ['#4c3458', '#2c1c40', '#140e28'], 170, H);
  })));

  paris.push(A.image(A.bake('c17_paris_street', W, H, c => {
    const side = (flip) => {
      const X = x => flip ? W - x : x;
      const house = (x0, x1, y0, y1, b0, b1, col, roof) => {
        const at = (k, v) => [X(x0 + (x1 - x0) * k), y0 + (y1 - y0) * k + (b0 + (b1 - b0) * k - y0 - (y1 - y0) * k) * v];
        poly(c, col, [at(0, 0), at(1, 0), at(1, 1), at(0, 1)]);
        const m = 26 - (x0 / 8);
        poly(c, roof, [at(-0.04, 0), [X(x0 + 8), y0 - m], [X(x1 - 6), y1 - m * 0.8], at(1.04, 0)]);
        for (const k of [0.22, 0.66]) {               // dormers and chimney pots
          const [a, b] = at(k, 0);
          rect(c, col, a - 5, b - m * 0.7, 10, m * 0.5); poly(c, roof, [[a - 7, b - m * 0.7], [a, b - m], [a + 7, b - m * 0.7]]); rect(c, '#ffc860', a - 2, b - m * 0.6, 4, 6);
          const px = x0 + (x1 - x0) * k + 14, ridge = y0 - m + (px - x0 - 8) / (x1 - x0 - 14) * (y1 - y0 + m * 0.2), cx = X(px) - 3;
          rect(c, '#6c3444', cx, ridge - 8, 6, 13); rect(c, '#2c1428', cx - 1, ridge - 10, 8, 3);
        }
        for (const v of [0.08, 0.3, 0.52]) for (let k = 0.1; k < 0.86; k += 0.27) {
          poly(c, '#d8b8a0', [at(k - 0.015, v - 0.012), at(k + 0.135, v - 0.012), at(k + 0.135, v + 0.165), at(k - 0.015, v + 0.165)]);
          poly(c, (Math.round(k * 10) + Math.round(v * 30) + (flip ? 1 : 0)) % 3 ? '#201838' : '#ffc054', [at(k, v), at(k + 0.12, v), at(k + 0.12, v + 0.15), at(k, v + 0.15)]);
          stroke(c, '#d8b8a0', [at(k + 0.06, v), at(k + 0.06, v + 0.15)], 1);
        }
        poly(c, '#241430', [at(0.3, 0.76), at(0.62, 0.76), at(0.62, 1), at(0.3, 1)]);
        stroke(c, '#d8b8a0', [at(0, 0.72), at(1, 0.72)], 2);
      };
      house(108, 152, 118, 134, 188, 176, '#6c4464', '#2c2448');
      house(52, 108, 94, 118, 212, 188, '#8c5868', '#342c54');
      house(-12, 52, 54, 96, 250, 212, '#a86c6c', '#3c3460');
    };
    side(false); side(true);
    // the cobbled street
    poly(c, '#5c4460', [[150, 176], [330, 176], [500, H], [-20, H]]);
    const r = rnd(19);
    for (let i = 0; i < 520; i++) {
      const d = r(), y = 178 + d * d * 92, half = 90 + (y - 176) * 2, x = 240 + (r() - 0.5) * 2 * half;
      oval(c, r() > 0.84 ? '#c090a0' : r() > 0.5 ? '#7c5c74' : '#3c2844', x, y, 1.5 + d * 6, 1 + d * 2);
    }
    // lamps on iron brackets
    for (const [x, d] of [[62, 1], [418, -1]]) {
      stroke(c, '#140c20', [[x, 128], [x + d * 12, 128], [x + d * 12, 133]], 2);
      rect(c, '#1c1024', x + d * 12 - 5, 133, 11, 3); rect(c, '#ffd870', x + d * 12 - 3, 136, 7, 9); rect(c, '#1c1024', x + d * 12 - 4, 145, 9, 3);
    }
  }, { outline: true })));

  paris.push(A.live((c, f) => {
    if (line !== 1) return;
    const t = now - since, open = ease((t - 250) / 800);
    riftTear(c, f, 240, 86, open);
    // tricolour bunting between the houses, tugged toward the tear
    [[44, 104, 436, 104, 18], [116, 128, 364, 128, 8]].forEach(([x0, y0, x1, y1, sag], n) => {
      const at = k => [x0 + (x1 - x0) * k, y0 + (y1 - y0) * k + Math.sin(k * Math.PI) * sag + Math.sin(f / 3 + k * 7 + n) * (1 + open * 2)];
      const rope = []; for (let k = 0; k <= 1.001; k += 0.05) rope.push(at(k));
      stroke(c, '#180c24', rope, 1);
      for (let i = 0; i < (n ? 12 : 19); i++) {
        const [x, y] = at((i + 0.4) / (n ? 12 : 19)), sw = (x > 240 ? -1 : 1) * open * 7 + Math.sin(f / 2 + i) * 2;
        poly(c, ['#4c6cc8', '#f4ecdc', '#e04858'][i % 3], [[x, y + 1], [x + 9, y + 1], [x + 4 + sw, y + 12]]);
      }
    });
    // loose pages whirling up into it
    for (let i = 0; i < 14; i++) {
      const k = ((f * 1.3 + i * 11) % 60) / 60, a = i * 2.2 + k * 4, R = (1 - k) * (150 + (i % 4) * 30);
      const x = 240 + Math.cos(a) * R * 1.3, y = 86 + Math.sin(a) * R * 0.6 + (1 - k) * 40;
      if (open > 0.3) poly(c, i % 3 ? '#fff4dc' : '#e8d0ff', [[x, y], [x + 5 * (1 - k) + 2, y - 2], [x + 6 * (1 - k) + 2, y + 4], [x + 1, y + 5]]);
    }
  }));
  const party = heroParty(A, { land: 700 });
  // heroParty adds four shadows and then four heroes, so keep hold of them to hide
  paris.push(...A.layer.list.slice(-8));
  const dust = A.live((c, f) => {
    if (line !== 1) return;
    [96, 168, 264, 336].forEach((x, i) => {
      landing(c, (now - since - (700 + i * 190) - 400) / 700, x + 40, 216, { cols: ['#4c3050', '#8c6480', '#c8a0b0', '#f4d8dc'] });
    });
  });
  paris.push(dust);

  const view = v => { mill.forEach(o => o.setVisible(v === 0)); paris.forEach(o => o.setVisible(v === 1)); };
  view(0);
  return {
    tick(t, say) {
      now = t; line = say.line > 0 ? 1 : 0;
      view(line);
      if (!line) {
        man.setTexture(engineer(A, talkFace(t, false, 2))).setPosition(312 + 60 * (1 - ease(t / 1100)), 80 + Math.sin(t / 420));
        zoomTo(A, 1.14 - 0.12 * ease(t / 6000), 214, 100);
        return;
      }
      if (!since) { since = t || 1; A.scene.cameras.main.flash(420, 200, 170, 255); A.scene.cameras.main.shake(700, 0.009); }
      party.tick(t - since);
      zoomTo(A, 1.14 - 0.12 * ease((t - since) / 3500), 240, 90);
    }
  };
}

// ---------------------------------------------------------------- ending 1: 1914

function departure(A) {
  let line = 0, now = 0;
  const century = [], station = [];

  century.push(A.image(A.bake('c17_century', W, H, c => {
    wash(c, ['#5c8cc4', '#98c4d8', '#e4e8c8', '#ffe4a8'], 0, 146);
    const pale = ['#b8b4cc', '#f0e8e4', '#fffcf0'];
    cloud(c, 80, 90, 1.1, pale, 4); cloud(c, 250, 62, 0.9, pale, 9); cloud(c, 420, 100, 1.2, pale, 15);
    // the sea, opening to the right
    wash(c, ['#b4dcd4', '#5ca4b8', '#3c7c9c', '#2c5c7c'], 138, H, 250, W);
    const r = rnd(22);
    for (let i = 0; i < 110; i++) rect(c, r() > 0.5 ? '#e0f4ec' : '#2c6484', 270 + r() * 210, 140 + r() * 70, 3 + r() * 14, 1);
    poly(c, '#8ca8a0', curve([[-10, 146], [60, 118], [130, 132], [200, 116], [270, 140], [300, 150], [-10, 150]]));
    // the parliament across the river, with its clock tower
    const st = '#c8a878', sh = '#a08060';
    rect(c, st, 24, 120, 124, 32);
    for (let x = 26; x < 148; x += 9) { rect(c, sh, x, 122, 3, 28); poly(c, sh, [[x, 120], [x + 1.5, 111], [x + 3, 120]]); }
    rect(c, st, 146, 84, 17, 68); rect(c, sh, 156, 84, 7, 68); poly(c, '#4c6464', [[144, 84], [154.5, 60], [165, 84]]);
    oval(c, '#fff4dc', 154.5, 93, 6, 6); stroke(c, '#3c2c28', [[154.5, 89], [154.5, 93], [158, 94]], 1);
    rect(c, st, 24, 98, 12, 24); poly(c, '#4c6464', [[22, 99], [30, 84], [38, 99]]);
    wash(c, ['#88bcc0', '#4c8ca0'], 150, 182, 0, 290);
    for (let i = 0; i < 30; i++) rect(c, '#e0f0e0', r() * 260, 154 + r() * 9, 4 + r() * 12, 1);
    // green country in front, then mills and a school
    poly(c, '#7ca454', curve([[-10, 166], [80, 160], [170, 172], [270, 164], [320, 186], [340, 280], [-10, 280]]));
    for (const [x, top] of [[190, 100], [246, 112], [266, 128]]) { poly(c, '#8c4438', [[x - 4, 170], [x - 2, top], [x + 2, top], [x + 4, 170]]); rect(c, '#3c2428', x - 3, top - 2, 6, 3); }
    for (const [x, y, w] of [[182, 150, 34], [222, 156, 40]]) {
      rect(c, '#a8543c', x, y, w, 20);
      for (let i = x; i < x + w - 4; i += 11) poly(c, '#5c3438', [[i, y], [i, y - 9], [i + 11, y]]);
      for (let i = x + 4; i < x + w - 5; i += 8) rect(c, '#ffd880', i, y + 6, 4, 7);
    }
    // the schoolhouse, its bell and its yard
    rect(c, '#c86448', 76, 168, 76, 34); poly(c, '#4c4c68', [[70, 169], [114, 144], [158, 169]]);
    rect(c, '#e8dcc0', 106, 140, 16, 14); poly(c, '#4c4c68', [[103, 141], [114, 128], [125, 141]]); oval(c, '#e8b850', 114, 148, 4, 4);
    for (const x of [82, 96, 126, 140]) { rect(c, '#f4ecd8', x, 175, 9, 14); rect(c, '#3c3450', x + 1, 176, 7, 12); rect(c, '#f4ecd8', x + 4, 176, 1, 12); }
    rect(c, '#4c2c28', 108, 182, 12, 20);
    for (const [x, y, s] of [[44, 186, 1.3], [180, 188, 1], [20, 176, 1], [276, 184, 0.9]]) {
      rect(c, '#5c3c28', x - 2, y - 6, 4, 18 * s);
      for (let i = 0; i < 12; i++) oval(c, ['#3c7c44', '#58944c', '#88b458'][i % 3], x + (r() - 0.5) * 22 * s - (i % 3) * 2, y - 14 * s - (i % 3) * 5 * s + (r() - 0.5) * 8, 8 * s, 7 * s);
    }
    for (let i = 0; i < 120; i++) { const d = r(); rect(c, r() > 0.5 ? '#98bc60' : '#5c8440', r() * 320, 196 + d * 74, 1, 2 + d * 4); }
    for (let x = 0; x < 250; x += 14) { rect(c, '#8c6440', x, 204, 3, 12); rect(c, '#8c6440', x, 207, 16, 2); }
  }, { outline: '#3c3450' })));

  century.push(A.live((c, f) => {
    if (line !== 0) return;
    for (const [x, y, i] of [[190, 98, 0], [246, 110, 3], [266, 126, 6]]) plume(c, f + i * 8, x + 1, y, { h: 42, r0: 2, r1: 9, wind: 46, n: 15, life: 96, seed: i, cols: ['#7c748c', '#a49ca8', '#ccc4c4', '#f4ecdc'] });
    // a steamer setting out across the sea
    const x = 308 + Math.min(150, f * 0.55), y = 166 + Math.sin(f / 7);
    plume(c, f, x + 3, y - 25, { kind: 'funnel', h: 24, r0: 2.4, r1: 8, wind: -62, cols: ['#4c4458', '#7c7484', '#b4acb0', '#e8dcd0'] });
    poly(c, INK, [[x - 34, y - 9], [x + 37, y - 11], [x + 27, y + 4], [x - 26, y + 4]]);
    poly(c, '#3c3450', [[x - 32, y - 8], [x + 34, y - 9], [x + 26, y + 1], [x - 25, y + 1]]);
    rect(c, '#c8483c', x - 26, y + 1, 52, 3); rect(c, '#f4ecdc', x - 18, y - 15, 30, 7); rect(c, '#c8483c', x - 1, y - 26, 8, 12); rect(c, INK, x - 1, y - 26, 8, 3);
    stroke(c, '#3c2c38', [[x - 22, y - 8], [x - 22, y - 34]], 1); stroke(c, '#3c2c38', [[x + 22, y - 9], [x + 22, y - 32]], 1);
    flag(c, f, x - 22, y - 34, 11, 7, ['#c8303a', '#f4ecdc'], { pole: 2, thick: 1 });
    stroke(c, '#e8f8f4', [[x - 60, y + 6], [x - 30, y + 4], [x + 30, y + 5]], 1, 3);
    // children running in the yard
    for (let i = 0; i < 7; i++) walker(c, 66 + i * 16 + Math.sin(f / 9 + i * 2) * 8, 214 + (i % 3) * 3, 0.8, f, i + 1);
    // the flag over parliament, and birds
    stroke(c, '#3a2418', [[30, 68], [30, 86]], 1);
    for (let i = 0; i < 22; i++) {
      const q = Math.round(Math.sin(f / 2.2 - i / 4) * 1.5 * i / 22), y = 70 + q, d = Math.round(i * 14 / 22);
      rect(c, '#24386c', 31 + i, y, 1, 14);
      rect(c, '#f4ecdc', 31 + i, y + d - 1, 1, 3); rect(c, '#f4ecdc', 31 + i, y + 12 - d, 1, 3); rect(c, '#c8303a', 31 + i, y + d, 1, 1); rect(c, '#c8303a', 31 + i, y + 13 - d, 1, 1);
      rect(c, '#f4ecdc', 31 + i, y + 4, 1, 6); rect(c, '#c8303a', 31 + i, y + 5, 1, 4);
      if (i > 7 && i < 14) { rect(c, '#f4ecdc', 31 + i, y, 1, 14); if (i > 8 && i < 13) rect(c, '#c8303a', 31 + i, y, 1, 14); }
    }
    for (let i = 0; i < 5; i++) {
      const bx = ((i * 108 + f * (1.2 + i * 0.2)) % 540) - 30, by = 90 + (i * 23) % 36, up = Math.sin(f / 2 + i) * 3;
      stroke(c, '#34344c', [[bx - 5, by - up], [bx, by], [bx + 5, by - up]], 1);
    }
  }));

  // near the eye: a voter with his newspaper and a woman beside him, turned
  // three quarters toward the view
  century.push(A.image(A.bake('c17_century_bank', 240, 100, c => {
    poly(c, '#4c6c38', curve([[0, 100], [60, 34], [130, 20], [240, 16], [240, 100]]));
    for (let i = 0; i < 60; i++) rect(c, i % 2 ? '#6c904c' : '#34502c', 60 + (i * 37) % 180, 38 + (i * 23) % 60, 1, 3 + i % 4);
  }, { outline: true }), 240, 180));

  century.push(A.image(A.bake('c17_voter', 140, 180, c => {
    c.translate(-312, -90);
    // the far arm, then the coat with real shoulders
    blob(c, '#22223a', [[364, 190], [348, 204], [338, 222], [350, 230], [368, 210]]);
    blob(c, '#2c2c48', [[340, 280], [348, 224], [356, 192], [374, 180], [396, 180], [420, 188], [432, 208], [430, 244], [438, 280]]);
    onto(c, () => {
      poly(c, '#1c1c30', [[410, 170], [450, 170], [450, 280], [420, 280]]);
      stroke(c, '#48486c', curve([[382, 184], [410, 190], [424, 208]]), 4, 2);
      poly(c, '#f4f0e4', [[372, 180], [388, 182], [374, 214]]);
      poly(c, '#8c3040', [[376, 186], [382, 188], [374, 210], [371, 206]]);
      stroke(c, '#16162a', [[390, 182], [374, 218], [368, 270]], 3);
    });
    // neck and high collar
    poly(c, '#c8805c', [[376, 164], [392, 160], [394, 182], [378, 184]]);
    poly(c, '#fbf8ee', [[372, 174], [380, 180], [376, 188], [369, 182]]); poly(c, '#fbf8ee', [[386, 180], [397, 174], [398, 184], [388, 188]]);
    // head: brow, nose, lips and chin facing left
    const face = curve([[370, 132], [390, 130], [398, 146], [394, 164], [384, 173], [372, 172], [367, 165], [369, 161], [366, 158], [368, 156], [362, 153], [367, 146], [366, 139]], true, 5);
    poly(c, '#eab088', face);
    onto(c, () => stroke(c, '#c48462', curve([[394, 162], [384, 171], [374, 171]]), 4));
    blob(c, '#4c3020', [[380, 134], [398, 132], [404, 148], [398, 166], [392, 160], [394, 148], [386, 148], [384, 166], [379, 160], [381, 146]]);
    oval(c, '#eab088', 389, 153, 4.5, 6); stroke(c, '#b87854', [[390, 150], [388, 154], [390, 156]], 1);
    blob(c, '#4c3020', [[362, 159], [370, 157], [378, 161], [372, 163], [366, 162]]);
    stroke(c, '#8a3830', [[368, 166], [373, 166]], 1);
    stroke(c, '#4c3020', [[365, 141], [377, 140]], 2);
    rect(c, '#f4e8dc', 367, 144, 6, 4); rect(c, INK, 367, 144, 3, 4); stroke(c, INK, [[366, 143], [374, 143]], 1);
    // the top hat, tipped back a little
    poly(c, '#181828', [[368, 100], [400, 104], [397, 133], [367, 130]]);
    poly(c, '#32324e', [[371, 102], [379, 103], [376, 130], [370, 129]]);
    poly(c, '#8c3040', [[367, 122], [398, 126], [397, 133], [367, 130]]);
    blob(c, '#181828', [[354, 128], [368, 127], [398, 132], [412, 135], [398, 139], [366, 134]]);
    oval(c, '#181828', 384, 101, 16, 4);
    // the newspaper, the near arm bent to hold it
    poly(c, '#f4ecd4', [[316, 176], [352, 168], [361, 208], [325, 216]]);
    onto(c, () => poly(c, '#d8ccb0', [[334, 168], [338, 168], [347, 214], [343, 214]]));
    stroke(c, '#5c4c48', [[322, 181], [347, 175]], 3);
    for (let i = 0; i < 6; i++) stroke(c, '#8c7c70', [[323 + i, 188 + i * 4], [350 + i, 182 + i * 4]], 1);
    stroke(c, INK, [[414, 200], [406, 232], [362, 208]], 16, 10);
    oval(c, INK, 414, 200, 9, 9); oval(c, '#34345a', 414, 200, 8, 8);
    stroke(c, '#34345a', [[414, 200], [406, 232]], 13, 12);
    stroke(c, '#34345a', [[406, 232], [362, 208]], 12, 8);
    stroke(c, '#fbf8ee', [[364, 209], [359, 206]], 8);
    blob(c, '#eab088', [[348, 196], [358, 198], [362, 208], [355, 212], [347, 206]]);
    stroke(c, '#c48462', [[349, 201], [357, 203]], 1);
  }, { outline: true }), 298, 90));

  century.push(A.image(A.bake('c17_votress', 90, 160, c => {
    c.translate(-404, -110);
    // her dress: puffed shoulders, narrow waist
    blob(c, '#8c5478', [[420, 280], [430, 230], [444, 216], [438, 200], [430, 196], [434, 186], [446, 188], [458, 190], [472, 188], [486, 196], [484, 212], [472, 216], [468, 230], [484, 280]]);
    onto(c, () => {
      poly(c, '#6a3c5c', [[466, 180], [500, 180], [500, 280], [470, 280]]);
      stroke(c, '#b4789c', curve([[436, 190], [448, 204], [446, 222]]), 4, 2);
      stroke(c, '#4c2440', [[442, 219], [470, 219]], 6);
      for (const x of [440, 456]) stroke(c, '#6a3c5c', [[x + 6, 226], [x - 4, 280]], 2);
    });
    poly(c, '#d0906c', [[449, 180], [461, 176], [463, 192], [451, 193]]);
    poly(c, '#fbf2e8', [[446, 187], [457, 192], [466, 185], [467, 193], [456, 198], [446, 194]]);
    blob(c, '#7a4424', [[446, 158], [468, 154], [478, 168], [474, 184], [462, 186], [456, 170]]);
    const face = curve([[443, 156], [462, 154], [466, 170], [461, 184], [451, 190], [443, 187], [440, 181], [442, 178], [440, 176], [436, 173], [440, 167], [440, 162]], true, 5);
    poly(c, '#f8c4a4', face);
    blob(c, '#7a4424', [[441, 160], [452, 157], [462, 160], [466, 174], [460, 178], [457, 166], [448, 162]]);
    oval(c, '#f8c4a4', 460, 174, 2.5, 4); oval(c, '#ffd75e', 460, 180, 1.5, 2);
    oval(c, '#7a4424', 474, 176, 7, 8); stroke(c, '#5c3018', curve([[470, 172], [476, 176], [472, 181]]), 1);
    rect(c, '#f4e8dc', 442, 168, 5, 3); rect(c, INK, 442, 167, 3, 4); stroke(c, INK, [[441, 166], [448, 167]], 1);
    stroke(c, '#7a4424', [[440, 163], [448, 162]], 1);
    oval(c, '#ec9c8c', 449, 177, 3, 2); stroke(c, '#b04858', [[441, 182], [446, 182]], 2);
    // a straw hat tilted forward
    blob(c, '#e8c47c', [[446, 148], [450, 138], [464, 137], [470, 148], [458, 154]]);
    blob(c, '#e8c47c', [[428, 160], [440, 150], [458, 150], [478, 152], [480, 157], [458, 158], [440, 161]]);
    stroke(c, '#4c2440', curve([[447, 147], [458, 151], [469, 148]]), 3);
    oval(c, '#f4708c', 466, 147, 4, 4); oval(c, '#ffd75e', 466, 147, 1.5, 1.5);
    // her near arm bent across her waist, holding a furled parasol
    stroke(c, '#3c2430', [[447, 214], [438, 270]], 2);
    poly(c, '#e8c8d4', [[446, 218], [453, 220], [441, 262], [438, 261]]);
    stroke(c, INK, [[478, 204], [474, 232], [452, 214]], 12, 8);
    oval(c, INK, 478, 204, 7, 7); oval(c, '#9c6488', 478, 204, 6, 6);
    stroke(c, '#9c6488', [[478, 204], [474, 232]], 9);
    stroke(c, '#9c6488', [[474, 232], [452, 214]], 8, 5);
    oval(c, '#f8c4a4', 448, 212, 5, 5); stroke(c, '#d49478', [[445, 211], [452, 213]], 1);
    stroke(c, '#3c2430', curve([[447, 208], [446, 199], [454, 200]]), 2);
  }, { outline: true }), 392, 110));

  // ---- the station, and the flowered train
  station.push(A.image(A.bake('c17_station', W, H, c => {
    wash(c, ['#7ca8cc', '#c4d4d0', '#ffdca0'], 0, 186);
    cloud(c, 330, 96, 1, ['#c8a8b4', '#f8e4d8', '#fffaee'], 6);
    for (let x = 250; x < W; x += 30) { const y = 126 + (x * 7) % 24; rect(c, '#b88c84', x, y, 31, 60); poly(c, '#8c6470', [[x - 2, y], [x + 15, y - 14], [x + 33, y]]); for (const i of [7, 19]) rect(c, '#7c5468', x + i, y + 9, 5, 8); }
    // the iron and glass roof
    const arch = (cx, cy, rx, ry, w, col) => { const pts = []; for (let i = 0; i <= 24; i++) { const q = Math.PI + i / 24 * Math.PI; pts.push([cx + Math.cos(q) * rx, cy + Math.sin(q) * ry]); } stroke(c, col, pts, w); return pts; };
    for (const [rx, ry, w] of [[300, 176, 8], [252, 144, 5], [212, 120, 3]]) {
      arch(240, 172, rx, ry, w, '#34445c'); const inner = arch(240, 172, rx - 14, ry - 12, 2, '#4c6078');
      for (let i = 0; i < inner.length; i += 2) stroke(c, '#4c6078', [inner[i], [240 + (inner[i][0] - 240) * 1.05, 172 + (inner[i][1] - 172) * 1.08]], 1);
    }
    for (const x of [20, 76, 404, 460]) { rect(c, '#34445c', x - 3, 96, 6, 110); rect(c, '#6c849c', x - 3, 96, 2, 110); }
    rect(c, '#e8dcc0', 222, 52, 36, 6); oval(c, '#34445c', 240, 74, 17, 17); oval(c, '#fff4dc', 240, 74, 14, 14); stroke(c, '#24122a', [[240, 64], [240, 74], [247, 77]], 2);
    // the platform and the track
    wash(c, ['#a89484', '#846c68'], 184, H);
    rect(c, '#e8d4ac', 0, 196, W, 3);
    for (let i = -10; i <= 10; i++) stroke(c, '#6c5458', [[240 + i * 26, 199], [240 + i * 52, H]], 1);
    for (const y of [210, 228, 252]) rect(c, '#6c5458', 0, y, W, 1);
    rect(c, '#4c3c48', 0, 184, W, 12);
    for (let x = 0; x < W; x += 16) rect(c, '#8c6450', x, 190, 9, 4);
    rect(c, '#c8ccd8', 0, 188, W, 2);
  })));

  station.push(A.live((c, f) => {
    if (line === 0) return;
    const slide = -Math.min(70, Math.max(0, f * 0.5 - 40)), turn = slide * 0.45;
    const garland = (x0, x1, y) => {
      const pts = curve([[x0, y], [(x0 + x1) / 2, y + 9], [x1, y]]);
      stroke(c, '#3c7c48', pts, 4);
      pts.forEach(([x, q], i) => { if (i % 2 === 0) { oval(c, ['#f4708c', '#fff4f0', '#ffd75e'][i / 2 % 3 | 0], x, q + Math.sin(i), 3.5, 3.5); rect(c, '#c8303a', x - 1, q - 1 + Math.sin(i), 2, 2); } });
    };
    const wheel = (x, y, r) => {
      oval(c, INK, x, y, r + 2, r + 2); oval(c, '#8c2c34', x, y, r, r); oval(c, '#2c1c28', x, y, r - 3, r - 3);
      for (let i = 0; i < 4; i++) { const a = turn / 3 + i * 0.785; stroke(c, '#c8485c', [[x - Math.cos(a) * (r - 2), y - Math.sin(a) * (r - 2)], [x + Math.cos(a) * (r - 2), y + Math.sin(a) * (r - 2)]], 1); }
      oval(c, '#e8b850', x, y, 3, 3);
    };
    // the carriages, full of young men waving
    for (let n = 0; n < 4; n++) {
      const x = 108 + n * 132 + slide;
      rect(c, INK, x - 10, 164, 10, 5);
      rect(c, INK, x - 2, 100, 128, 78); rect(c, '#4c6c54', x, 102, 124, 74); rect(c, '#2c4438', x, 154, 124, 22); rect(c, '#789878', x, 102, 124, 3);
      rect(c, '#34404c', x - 1, 94, 126, 9); rect(c, '#5c6c7c', x + 1, 94, 122, 3);
      rect(c, '#e8b850', x, 150, 124, 2);
      for (let k = 0; k < 3; k++) {
        const wx = x + 8 + k * 40, who = n * 3 + k;
        rect(c, INK, wx - 2, 110, 34, 36); rect(c, '#f4c878', wx, 112, 30, 32);
        const bob = Math.round(Math.sin(f / 3 + who * 2) * 2), hx = wx + 14 + (who % 3 - 1) * 2;
        poly(c, '#6c7458', [[hx - 11, 146], [hx - 9, 134 + bob], [hx + 9, 134 + bob], [hx + 11, 146]]);
        oval(c, '#e8a884', hx, 126 + bob, 7, 8);
        rect(c, '#6c7458', hx - 8, 116 + bob, 16, 5); rect(c, '#c8303a', hx - 8, 120 + bob, 16, 2); rect(c, '#2c3428', hx - 8, 122 + bob, 16, 2);
        rect(c, INK, hx - 4, 126 + bob, 2, 2); rect(c, INK, hx + 2, 126 + bob, 2, 2); rect(c, '#8c3438', hx - 3, 131 + bob, 6, 2);
        if (who % 2 === 0) {
          const a = Math.sin(f / 2 + who) * 5;
          stroke(c, '#6c7458', [[hx + 8, 138 + bob], [hx + 16, 126]], 5); stroke(c, '#e8a884', [[hx + 16, 126], [hx + 17 + a, 114]], 4);
          rect(c, '#f4f0e8', hx + 17 + a, 108, 8, 6);
        } else { stroke(c, '#3c7c48', [[hx + 8, 138 + bob], [hx + 14, 128 + bob]], 2); oval(c, '#f4708c', hx + 15, 126 + bob, 4, 4); oval(c, '#ffd75e', hx + 15, 126 + bob, 1.5, 1.5); }
        rect(c, '#2c4438', wx - 2, 145, 34, 3);
      }
      garland(x + 2, x + 62, 104); garland(x + 62, x + 122, 104); garland(x + 16, x + 108, 156);
      for (const wx of [x + 20, x + 44, x + 82, x + 106]) wheel(wx, 180, 9);
    }
    // the engine, heading out to the left
    const e = slide;
    plume(c, f, 35 + e, 88, { h: 78, r0: 6, r1: 25, wind: 150, bend: 1, n: 22, life: 60, fade: 0.55, cols: ['#7c7488', '#aca4b0', '#dcd4d8', '#fffaf4'] });
    poly(c, INK, [[24 + e, 92], [46 + e, 92], [42 + e, 118], [28 + e, 118]]); rect(c, INK, 20 + e, 86, 30, 8);
    rect(c, INK, 10 + e, 114, 84, 54); rect(c, '#2c3448', 12 + e, 116, 80, 50); rect(c, '#5c6c8c', 12 + e, 120, 80, 6);
    for (const x of [32, 56, 80]) rect(c, '#e8b850', x + e, 116, 3, 50);
    oval(c, '#2c3448', 68 + e, 116, 10, 7); oval(c, '#e8b850', 68 + e, 112, 5, 4);
    oval(c, INK, 12 + e, 141, 9, 27); oval(c, '#48506c', 13 + e, 141, 6, 23); oval(c, '#e8b850', 10 + e, 141, 3, 6);
    rect(c, INK, 80 + e, 98, 34, 70); rect(c, '#4c6c54', 82 + e, 100, 30, 66); rect(c, '#f4c878', 88 + e, 108, 18, 18); rect(c, '#2c3448', 76 + e, 92, 42, 8);
    rect(c, '#8c2c34', e, 166, 114, 8);
    wheel(24 + e, 180, 9); wheel(56 + e, 176, 14); wheel(90 + e, 176, 14);
    stroke(c, '#c8ccd8', [[56 + e + Math.cos(turn / 3) * 8, 176 + Math.sin(turn / 3) * 8], [90 + e + Math.cos(turn / 3) * 8, 176 + Math.sin(turn / 3) * 8]], 3);
    garland(14 + e, 78 + e, 122);
    plume(c, f, 40 + e, 187, { kind: 'steam', h: 20, r0: 4, r1: 13, wind: -46, bend: 0.8, n: 14, life: 26, flat: 0.8, cols: ['#a09cac', '#ccc8d0', '#ece8e8', '#fffaf4'] });
  }));

  const her = A.image(seeingOff(A, [0, 0, 0]), 104, 88);
  const him = A.image(recruit(A, [0, 0, 0]), 304, 82);
  station.push(her, him);
  station.push(A.live((c, f) => {
    if (line === 0) return;
    const r = rnd(52);
    for (let i = 0; i < 44; i++) {
      const x = (r() * 520 - f * (0.4 + r()) + 2000) % 520 - 20, y = (r() * 300 + f * (1.4 + r() * 1.6)) % 300 - 20;
      rect(c, ['#f4708c', '#fff4f0', '#ffd75e', '#c8485c'][i % 4], x + Math.sin(f / 4 + i) * 5, y, (f + i) % 8 < 4 ? 3 : 1, 2);
    }
  }));

  const view = v => { century.forEach(o => o.setVisible(v === 0)); station.forEach(o => o.setVisible(v === 1)); };
  view(0);
  let since = 0;
  return {
    tick(t, say) {
      now = t; line = say.line > 0 ? 1 : 0;
      view(line);
      if (!line) {
        const k = ease(t / 8000);
        zoomTo(A, 1.07 - 0.05 * k, 420 - 160 * k, 180);
        return;
      }
      if (!since) { since = t || 1; A.scene.cameras.main.flash(300, 255, 240, 210); }
      const k = ease((t - since) / 800);
      her.setTexture(seeingOff(A, talkFace(t, false, 4))).setPosition(104 - 200 * (1 - k), 88 + Math.sin(t / 800));
      him.setTexture(recruit(A, talkFace(t, false, 5))).setPosition(304 + 180 * (1 - k), 82 - Math.sin(t / 900));
      zoomTo(A, 1.02 + 0.07 * ease((t - since) / 9000), 240, 150);
    }
  };
}

// ---------------------------------------------------------------- ending 2: the rift closes

function lastTrain(A) {
  const VY = 150, RX = 256, RY = 104;
  let now = 0;
  A.image(A.bake('c17_night', W, H, c => {
    wash(c, ['#040818', '#0c1c3c', '#1c3c5c', '#3c6470'], 0, VY);
    const r = rnd(33);
    for (let i = 0; i < 220; i++) rect(c, r() > 0.8 ? '#fff4d0' : '#8ca4d0', r() * W, r() * r() * 140, r() > 0.94 ? 2 : 1, 1);
    oval(c, '#f0f4dc', 414, 50, 19, 19); oval(c, '#dce4cc', 408, 46, 5, 4); oval(c, '#dce4cc', 420, 58, 3, 3);
    const night = ['#0c1830', '#1c2c4c', '#44607c'];
    cloud(c, 70, 90, 1.2, night, 4); cloud(c, 420, 108, 1.1, night, 9);
    poly(c, '#0c1c30', curve([[-10, VY], [40, 122], [110, 136], [170, 130], [220, VY]]));
    poly(c, '#0c1c30', curve([[262, VY], [330, 126], [390, 140], [450, 116], [490, VY]]));
    // a sleeping town with its church and mill chimney
    for (const [x, y] of [[52, 138], [74, 142], [104, 136], [366, 140], [390, 136], [420, 143]]) { rect(c, '#081020', x, y, 18, 14); poly(c, '#081020', [[x - 3, y], [x + 9, y - 9], [x + 21, y]]); rect(c, '#ffc860', x + 7, y + 4, 3, 4); }
    rect(c, '#081020', 92, 116, 6, 36); poly(c, '#081020', [[89, 117], [95, 102], [101, 117]]); rect(c, '#081020', 444, 112, 5, 40);
    wash(c, ['#1c3444', '#0e1c2c', '#080e1c'], VY, H);
    for (let i = 0; i < 260; i++) { const d = r(); rect(c, r() > 0.5 ? '#2c4c54' : '#060c18', r() * W, VY + 2 + d * d * 116, 1, 1 + d * 5); }
    // the line, running straight to the horizon
    poly(c, '#242838', [[RX - 6, VY], [RX + 6, VY], [RX + 116, H], [RX - 116, H]]);
    for (let i = 1; i <= 17; i++) {
      const k = (i / 17) ** 2, y = VY + k * (H - VY), half = 6 + k * 92;
      rect(c, '#4c3830', RX - half, y, half * 2, 1 + k * 6);
    }
    for (const s of [-1, 1]) { stroke(c, '#4c6488', [[RX + s * 3, VY], [RX + s * 72, H]], 1, 6); stroke(c, '#b4d0ec', [[RX + s * 3 - 1, VY], [RX + s * 72 - 3, H]], 1, 2); }
    // telegraph poles stepping away, with their wires
    for (const s of [-1, 1]) {
      let last = null;
      for (const d of [1, 0.6, 0.38, 0.24, 0.15, 0.09]) {
        const x = RX + s * (14 + d * 196), y = VY + d * 72, h = 14 + d * 150;
        stroke(c, '#060a16', [[x, y], [x, y - h]], Math.max(1, d * 7));
        stroke(c, '#060a16', [[x - d * 16 - 2, y - h + d * 8], [x + d * 16 + 2, y - h + d * 8]], Math.max(1, d * 3));
        stroke(c, '#46688c', [[x - s * d * 3, y], [x - s * d * 3, y - h]], 1);
        if (last) stroke(c, '#1c2c48', curve([last, [(last[0] + x) / 2, (last[1] + y - h + d * 8) / 2 + 6 * d], [x, y - h + d * 8]]), 1);
        else stroke(c, '#1c2c48', [[x + s * 60, y - h - 16], [x, y - h + d * 8]], 1);
        last = [x, y - h + d * 8];
      }
    }
  }));

  A.live((c, f) => {
    const open = 1 - ease((now - 2600) / 1100);
    riftTear(c, f, RX, RY, open);
    if (open > 0.05) for (let i = 0; i < 12; i++) {       // its light down the rails
      const k = (i / 12) ** 2, y = VY + 2 + k * 110;
      c.globalAlpha = 0.5 * open * (1 - i / 14);
      rect(c, '#c8a8ff', RX - 5 - k * 60 + Math.sin(f / 3 + i) * 3, y, 10 + k * 120, 1 + k * 3);
      c.globalAlpha = 1;
    }
    if (open > 0.05) {                                    // the rails run on across the light
      poly(c, '#383458', [[RX - 6, VY], [RX + 6, VY], [RX + 30, VY + 30], [RX - 30, VY + 30]]);
      for (let i = 2; i <= 8; i++) { const k = (i / 17) ** 2; rect(c, '#5c4460', RX - 6 - k * 92, VY + k * (H - VY), 12 + k * 184, 1 + k * 6); }
      for (const q of [-1, 1]) stroke(c, '#9c94d0', [[RX + q * 3, VY], [RX + q * 20, VY + 30]], 1, 2);
    }
    // the last carriage, going away from us into it
    const go = Math.max(0, Math.min(1, (now - 200) / 2400));
    const s = 0.1 + (1 - go) ** 2 * 1.05, y = VY + 2 + (1 - go) ** 2 * 50;
    if (go < 1) {
      const X = a => RX + a * s, Y = b => y + b * s, box = (col, a, b, w, h) => rect(c, col, X(a), Y(b), Math.max(1, w * s), Math.max(1, h * s));
      poly(c, '#060a16', [[X(-37), Y(-2)], [X(-37), Y(-66)], [X(-24), Y(-78)], [X(24), Y(-78)], [X(37), Y(-66)], [X(37), Y(-2)]]);
      poly(c, '#2c4448', [[X(-34), Y(-5)], [X(-34), Y(-64)], [X(-22), Y(-74)], [X(22), Y(-74)], [X(34), Y(-64)], [X(34), Y(-5)]]);
      box('#8cbcd4', -34, -66, 3, 60); box('#ffcc68', -27, -56, 18, 22); box('#ffcc68', 9, -56, 18, 22); box('#18242c', -6, -58, 12, 52);
      box('#2c4448', -19, -56, 2, 22); box('#2c4448', 17, -56, 2, 22);
      for (const a of [-30, 18]) { box('#060a16', a, -4, 12, 10); }
      // flowers still hanging on the rail
      for (let i = -3; i <= 3; i++) oval(c, i % 2 ? '#f4708c' : '#fff4f0', X(i * 8), Y(-24 + Math.abs(i) * -1.5 + 6), Math.max(1, 3.5 * s), Math.max(1, 3.5 * s));
      for (const a of [-28, 28]) { oval(c, '#ff4838', X(a), Y(-14), Math.max(1, 5 * s), Math.max(1, 5 * s)); oval(c, '#ffd0a0', X(a), Y(-14), Math.max(1, 2 * s), Math.max(1, 2 * s)); }
    }
    // the whistle's steam, leaving the roof and thinning behind it
    const fade = Math.max(0, 1 - (now - 3200) / 3500);
    const puffs = [];
    for (let i = 0; i < 20; i++) {
      const born = 200 + i * 120, age = (now - born) / 2600;
      if (age < 0 || fade <= 0) continue;
      const g = Math.min(1, (born - 200) / 2400), a = Math.min(1, age), sb = 0.1 + (1 - g) ** 2 * 1.05;
      const px = RX + Math.sin(i * 1.7) * 3 * a + a * 34, py = VY + 2 + (1 - g) ** 2 * 50 - 80 * sb - a * 30;
      const q = 2 + sb * 6 + a * 11;
      billow(puffs, px, py, q, i % 4 * 2, a * 3 + i, i * 13, Math.max(Math.pow(a, 1.5) * 0.9, 1 - fade * 1.3), 0.03, 0, q < 4 ? 2 : 4);
    }
    heap(c, puffs, { cols: ['#34506c', '#6c8ca8', '#b0c8d8', '#f0fafc'], light: [0.8, -0.6], rough: 0.5 });
    const k = (now - 3600) / 1400;                         // the burst it leaves
    if (k > 0 && k < 1) for (let i = 0; i < 34; i++) {
      const a = i * 2.4, R = 8 + k * (50 + (i * 37) % 120), q = (1 - k) * (2 + (i % 3) * 2);
      const x = RX + Math.cos(a) * R * 1.3, y2 = RY + Math.sin(a) * R * 0.8 + k * k * 30;
      poly(c, i % 3 ? '#c8a8ff' : '#fff4c0', [[x, y2 - q], [x + q * 0.7, y2], [x, y2 + q], [x - q * 0.7, y2]]);
    }
  });

  const party = heroParty(A, { light: '#c8e0ff' });
  let burst = false;
  return {
    tick(t) {
      now = t;
      party.tick(t);
      if (!burst && t > 3600) { burst = true; A.scene.cameras.main.flash(420, 201, 184, 255); A.scene.cameras.main.shake(500, 0.007); }
      zoomTo(A, 1 + 0.12 * ease(t / 7000), RX, 130);
    }
  };
}

// ---------------------------------------------------------------- the opening, with Blender worlds
// The worlds, crowds and light come from Blender (reel.js); every close-up person is the drawing from above.
// The drawn oldOrder() and steam() stay as the backup if a sheet cannot load.

function oldOrderFilm(A) {
  const garden = reel(A, 'c17_garden'), salon = reel(A, 'c17_salon'), america = reel(A, 'c17_america'), revolt = reel(A, 'c17_revolt');
  const worlds = [garden, salon, america, revolt], cam = A.scene.cameras.main;
  const man = A.image(noble(A, [0, 0, 0]), 292, 76).setTint(0xfff0d8, 0xe8c8b8, 0xe0c0b0, 0xc8a4a8);           // window light from behind him, on the left
  const soldier = A.image(patriot(A, [0, 0, 0]), -4, 80).setTint(0xb8c0dc, 0xffe0c0, 0x98a4c8, 0xd8b8b0);     // cold morning, the sun coming up on his right
  const woman = A.image(citizen(A, [0, 0, 0]), 304, 80).setTint(0xffc8a0, 0xd89088, 0xe89c80, 0xa86878);      // torches in front of her
  let was = -1, second = 0;
  return {
    tick(t, say) {
      if (say.line > 0 && !second) second = t || 1;
      const f = beatOf(t), g = beatOf(t - second), k = !second ? (f < garden.length ? 0 : 1) : g < america.length ? 2 : 3;
      if (k !== was) {
        if (k === 2) { cam.flash(260, 255, 236, 210); cam.shake(400, 0.006); }      // the pane gives way
        if (k === 3) cam.flash(260, 255, 130, 80);
        was = k; worlds.forEach((w, i) => w.setVisible(i === k));
        man.setVisible(k === 1); soldier.setVisible(k === 2); woman.setVisible(k === 3);
      }
      const b = k === 0 ? f : k === 1 ? f - garden.length : k === 2 ? g : g - america.length, ms = b * 1000 / 12;
      worlds[k].show(b);
      if (k === 1) man.setTexture(noble(A, talkFace(t, false, 1))).setPosition(Math.round(292 + 60 * (1 - ease(ms / 2600))), Math.round(76 + Math.sin(t / 900) * 1.5 + (b === 14 || b === 21 ? 2 : 0)));      // he starts when the glass cracks
      if (k === 2) soldier.setTexture(patriot(A, talkFace(t, false, 3))).setPosition(Math.round(-4 - 60 * (1 - ease(ms / 700))), Math.round(80 + Math.sin(t / 800)));
      if (k === 3) woman.setTexture(citizen(A, talkFace(t, false, 2))).setPosition(Math.round(304 + 80 * (1 - ease(ms / 800))), Math.round(80 - Math.sin(t / 700) * 1.5));
    }
  };
}

function steamFilm(A) {
  const mill = reel(A, 'c17_mill');
  const man = A.image(engineer(A, [0, 0, 0]), 312, 80).setTint(0xffd0a0, 0xc89898, 0xf0a880, 0x906c80);      // the boiler's fire on his left
  const rift = riftOver(A, 'c17_paris', 0xd8c4f0);
  rift.back.setVisible(false);
  let since = 0;
  return {
    tick(t, say) {
      if (say.line > 0 && !since) { since = t || 1; mill.setVisible(false); man.setVisible(false); }
      if (since) { rift.tick(t - since); return; }
      mill.show(beatOf(t));
      man.setTexture(engineer(A, talkFace(t, false, 2))).setPosition(Math.round(312 + 190 * (1 - ease((t - 900) / 1900))), Math.round(80 + Math.sin(t / 420)));      // he comes into view as the camera draws back
    }
  };
}

export default {
  oldOrder: withReels(['c17_garden', 'c17_salon', 'c17_america', 'c17_revolt'], oldOrderFilm, oldOrder),
  steam: withReels(['c17_mill', 'c17_paris', 'c16_sparks'], steamFilm, steam),
  departure, lastTrain
};

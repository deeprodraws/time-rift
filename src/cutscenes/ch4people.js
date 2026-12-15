// The people of chapter 4: Kubilai Khan at three moments of his life, a samurai
// of Hakata Bay and the first Ming emperor close up, and everyone who stands in
// those shots. Built on the face, hand and sleeve from ch3people.js. Original art.

import { rect, poly, oval, blob, curve, stroke, onto, mix } from '../core/anime.js';
import { HERO_W, HERO_H, part, cloth, leg, torso, face, neck } from './heroes.js';
import { reach, hand } from './limbs.js';
import {
  dk, lt, smear, sheet, visage, strands, restArm, pelt, lamellar, CLOUDS, loopBraid, BW, BH,
  P, cut, at, farSkin, deel, furHat, sideBraid, tall, paintPerson, LIFT
} from './ch3people.js';
import { layer } from './ch2cityfolk.js';
import { INK } from './kit.js';

const GOLD = '#e8bc48', RED = '#b82c38';

// ---------------------------------------------------------------- Kubilai Khan

// The bones of his face stay the same all his life: broad cheeks, a full jaw, a short wide nose.
const khanFace = (skin, hair, strand, o) => ({
  skin, jaw: 5, cheek: 4, chin: 4, nose: { top: 66, ridge: 116, mid: 120, out: 128, y: 85, w: 2 }, browCol: hair,
  beard: g => { blob(g, hair, [[99, 111], [106, 108], [116, 111], [116, 121], [111, 132], [105, 138], [101, 126]]); strands(g, [[[103, 112], [104, 124], [106, 134]], [[108, 112], [109, 124], [108, 134]], [[113, 113], [112, 124], [110, 130]]], strand); },
  stache: g => { stroke(g, hair, curve([[107, 95], [101, 96], [95, 102], [92, 111]]), 4, 1); stroke(g, hair, curve([[109, 95], [116, 97], [120, 103], [121, 110]]), 3, 1); stroke(g, strand[0], curve([[106, 94], [100, 96], [95, 101]]), 1); },
  ...o
});

// A gyrfalcon, hood off, eye on the distance. flap opens the wings.
function falcon(c, flap) {
  if (flap) sheet(c, g => { poly(g, '#8c8090', curve([[160, 96], [168, 80], [176, 58], [181, 64], [179, 86], [168, 108]])); onto(g, () => { for (let i = 0; i < 5; i++) stroke(g, '#5c5068', [[178 - i, 64 + i * 7], [165, 94 + i]], 1); }); });
  sheet(c, g => {
    poly(g, '#5c5068', [[148, 122], [158, 122], [152, 152], [142, 150]]); onto(g, () => { for (let i = 0; i < 5; i++) stroke(g, '#d8d0d8', [[142, 128 + i * 5], [158, 130 + i * 5]], 1); });
    blob(g, '#f0ece8', [[150, 84], [160, 78], [169, 82], [171, 96], [169, 114], [161, 126], [152, 122], [147, 108]]);
    onto(g, () => { for (let j = 0; j < 7; j++) for (let i = 0; i < 4; i++) rect(g, '#8c8090', 157 + i * 4 + (j % 2) * 2, 92 + j * 5, 2, 1); poly(g, '#c4b8c0', [[144, 80], [153, 84], [152, 126], [144, 126]]); });
  });
  sheet(c, g => {
    const w = flap ? [[153, 92], [149, 76], [138, 58], [133, 64], [135, 84], [143, 104], [153, 114]] : [[149, 88], [158, 92], [161, 106], [156, 124], [148, 136], [146, 118], [146, 100]];
    poly(g, '#7c7084', curve(w, true)); onto(g, () => { for (let i = 0; i < 7; i++) { const a = flap ? [[152, 94 + i * 3], [136 + i, 64 + i * 6]] : [[150, 92 + i * 6], [160, 98 + i * 6]]; stroke(g, '#b8acb8', a, 1); stroke(g, '#4c4058', a.map(([x, y]) => [x + 1, y + 2]), 1); } });
  });
  sheet(c, g => {
    blob(g, '#e8e0dc', [[152, 80], [155, 72], [163, 70], [170, 75], [170, 84], [162, 89], [154, 87]]);
    onto(g, () => { poly(g, '#5c5068', [[150, 66], [172, 66], [170, 74], [162, 74], [157, 78], [154, 88], [148, 86]]); stroke(g, '#8c8090', curve([[154, 74], [158, 72], [166, 71]]), 1); oval(g, '#f0c030', 165, 77, 2.6, 2.6); oval(g, '#140a10', 165, 77, 1.5, 1.8); stroke(g, '#5c5068', [[164, 80], [163, 87]], 3); });
    poly(g, '#3c3848', [[169, 77], [172, 77], [174, 79], [174, 83], [172, 81], [169, 81]]); rect(g, '#f0c030', 168, 77, 2, 3); rect(g, '#8c8ca4', 171, 78, 1, 1);
  });
  sheet(c, g => { for (const x of [156, 164]) { stroke(g, '#e8b030', [[x, 122], [x, 129]], 3); stroke(g, '#e8b030', [[x - 3, 131], [x + 3, 131]], 2); } stroke(g, RED, curve([[156, 127], [150, 138], [152, 150]]), 2); oval(g, GOLD, 152, 152, 2, 2.4); });
}

// The queen's tall headdress of red felt, gold and pearls, upright with its middle at (x, y..).
function boqta(g, x, y, h) {
  poly(g, '#b03040', curve([[x - 11, y + h], [x - 10, y + h * 0.5], [x - 14, y + 8], [x + 14, y + 8], [x + 10, y + h * 0.5], [x + 11, y + h]], true, 6));
  onto(g, () => {
    poly(g, '#741c34', [[x - 20, y], [x - 6, y], [x - 4, y + h], [x - 20, y + h]]); stroke(g, '#e87868', [[x + 6, y + 12], [x + 5, y + h - 6]], 2);
    for (let j = 0; j < h / 12; j++) { const yy = y + 16 + j * 12; poly(g, GOLD, [[x, yy - 4], [x + 5, yy], [x, yy + 4], [x - 5, yy]]); rect(g, '#2c8c84', x - 1, yy - 1, 3, 3); for (const d of [-9, 8]) oval(g, '#fff4e4', x + d, yy + 6, 1.6, 1.6); }
  });
  poly(g, GOLD, [[x - 17, y + 10], [x + 17, y + 10], [x + 15, y + 3], [x - 15, y + 3]]); rect(g, '#fff0b0', x - 13, y + 4, 20, 1); for (let i = -12; i <= 12; i += 6) oval(g, i % 4 ? RED : '#2c8c84', x + i, y + 7, 1.6, 1.6);
}

// The falcon on a carved and painted perch, its red jesses made fast to a gilt ring. Feet of the stand at y 210.
export const perch = (A, flap) => A.bake('c4_perch' + flap, BW, BH, c => {
  sheet(c, g => {
    for (const d of [-1, 1]) stroke(g, '#7c2c28', curve([[160, 190], [160 + d * 10, 196], [160 + d * 17, 208]]), 5, 4);
    rect(g, '#7c2c28', 157, 140, 7, 66); for (const [y, w] of [[146, 11], [162, 9], [178, 13], [190, 15]]) { oval(g, '#b84838', 160, y, w / 2 + 1, 3); rect(g, GOLD, 160 - w / 2, y + 2, w, 1); }
    onto(g, () => { rect(g, '#d87858', 158, 140, 1, 66); rect(g, '#4c1820', 162, 140, 2, 66); });
  });
  falcon(c, flap);
  sheet(c, g => {              // the crossbar, bound in green leather, gilt lotus buds at its ends
    rect(g, '#2c6454', 140, 131, 41, 8); onto(g, () => { rect(g, '#64a890', 140, 131, 41, 2); for (let x = 142; x < 180; x += 5) stroke(g, '#1c443c', [[x, 131], [x + 3, 139]], 1); });
    for (const x of [139, 181]) { oval(g, GOLD, x, 135, 4, 5); rect(g, '#fff0b0', x - 1, 132, 1, 3); }
  });
  for (const x of [156, 164]) sheet(c, g => { stroke(g, '#e8b030', [[x, 125], [x, 130]], 3); for (const d of [-3, 0, 3]) stroke(g, '#e8b030', [[x, 130], [x + d, 133]], 2); for (const d of [-3, 0, 3]) rect(g, '#2c1c20', x + d, 134, 1, 2); });
  stroke(c, '#8c1c2c', curve([[155, 128], [148, 142], [151, 156], [157, 160]]), 2); stroke(c, RED, curve([[165, 128], [172, 142], [169, 156], [162, 160]]), 2);
  oval(c, GOLD, 160, 161, 3, 3); oval(c, '#7c2c28', 160, 161, 1, 1);
});

// Chabi's headdress on a low lacquer stand, white silk spread under it. The floor is at y 212, the middle at x 60.
export const keepsake = (A, sway) => A.bake('c4_keepsake' + sway, 120, BH, c => {
  const S = (paint, line) => layer(c, paint, line, 120, BH);
  S(g => {
    for (const x of [35, 85]) { const d = x < 60 ? -1 : 1; stroke(g, '#7c2028', curve([[x, 184], [x + d * 3, 198], [x - d * 2, 206], [x + d * 4, 212]]), 6, 5); }
    rect(g, '#9c2c30', 28, 180, 64, 10); onto(g, () => { rect(g, '#d8685c', 28, 180, 64, 1); rect(g, '#5c1824', 28, 188, 64, 2); for (let x = 34; x < 90; x += 9) stroke(g, GOLD, curve([[x - 3, 186], [x, 183], [x + 3, 186]]), 1); });
  });
  S(g => {                     // the white cloth, its corners falling over the edge
    poly(g, '#f0ecf4', [[30, 174], [90, 174], [94, 181], [84, 183], [80, 198], [72, 184], [48, 184], [40, 200], [35, 183], [26, 181]]);
    onto(g, () => { poly(g, '#b8b0cc', [[72, 180], [84, 183], [80, 198]]); poly(g, '#c8c0d8', [[34, 182], [48, 184], [40, 200]]); stroke(g, '#ffffff', [[31, 175], [88, 175]], 2); for (const x of [44, 58, 76]) stroke(g, '#c8c0d8', [[x, 177], [x - 2, 183]], 1); });
  });
  S(g => {                     // the queen's veil of white gauze, falling behind
    poly(g, '#dcd4e8', curve([[66, 100], [76, 110], [82 + sway, 140], [84 + sway, 172], [70, 174], [66, 140]], true)); onto(g, () => { for (const x of [70, 76]) stroke(g, '#b0a4c8', curve([[x - 2, 104], [x + 2 + sway, 140], [x + 2 + sway, 172]]), 1); });
  });
  S(g => boqta(g, 60, 92, 78));
  S(g => {                     // its brim and cap of red silk, with a jewelled band
    poly(g, '#b03040', curve([[44, 174], [46, 164], [52, 160], [68, 160], [74, 164], [76, 174]], true, 5)); onto(g, () => { poly(g, '#741c34', [[40, 156], [52, 156], [51, 176], [40, 176]]); rect(g, GOLD, 42, 168, 36, 5); rect(g, '#fff0b0', 42, 168, 36, 1); for (let x = 46; x < 76; x += 6) oval(g, x % 4 ? '#2c8c84' : RED, x, 171, 1.6, 1.6); });
  });
  for (const d of [-1, 1]) for (let i = 0; i < 10; i++) { const x = 60 + d * (15 + Math.sin(i / 9 * 3) * 4) + (d > 0 ? sway : 0), y = 102 + i * 6.4; oval(c, '#3c2438', x, y, 2.6, 2.6); oval(c, i % 3 === 2 ? '#2c9c90' : '#fff4e4', x, y, 1.7, 1.7); }
  S(g => { for (const [a, b, col] of [[-5, 5, '#2c7c74'], [4, 2, '#7cc4b4'], [12, 6, '#4c9c94']]) stroke(g, col, curve([[60, 95], [60 + a * 0.5, 84 + b * 0.5], [60 + a + sway, 80 + b]]), 3, 1); oval(g, GOLD, 60, 94, 3, 3); });       // a spray of peacock down
});

// mode 0: the conqueror of the Song, armoured. 1: the emperor, the gold pass of command on his breast.
// 2: an old man in undyed cloth. In all three his arm hangs at his side.
export function paintKubilai(c, blink, sway, mode) {
  const skin = ['#cc9464', '#d8a474', '#cca080'][mode], coat = ['#8c2c38', '#ece4d4', '#8c8498'][mode], hair = ['#22161a', '#54444c', '#e0dce0'][mode], strand = [['#5c4440', '#0e080c'], ['#8c7c84', '#2c2028'], ['#ffffff', '#b0a8b4']][mode];
  loopBraid(c, sway, mode === 2 ? ['#d8d4dc', '#b8b0bc', '#f4f0f4'] : undefined);
  sheet(c, g => {
    poly(g, coat, curve([[0, 228], [6, 162], [34, 130], [74, 115], [114, 115], [150, 127], [174, 160], [180, 228]], true));
    onto(g, () => {
      if (mode === 0) {          // a coat of iron scales, a polished mirror disc over the heart, a sash
        lamellar(g, 2, 116, 184, 228, 10, 11, ['#8c94a8', '#a0a8bc', '#7c8498', '#343848'], '#c83c40', x => -Math.cos((x - 104) / 60) * 8 + 8);
        smear(g, 0.45, () => { poly(g, '#1c1030', [[0, 120], [30, 122], [20, 170], [26, 228], [0, 228]]); poly(g, '#1c1030', curve([[64, 138], [80, 150], [78, 190], [84, 228], [58, 228], [62, 180]], true)); });
        for (const d of [0, 1]) stroke(g, d ? GOLD : '#5c2c24', curve([[80, 128], [98, 150], [116, 160], [134, 148], [148, 128]]), d ? 2 : 6);
        oval(g, '#3c3048', 116, 165, 17, 17); oval(g, GOLD, 116, 165, 16, 16); oval(g, '#8c5c1c', 116, 165, 13, 13); oval(g, '#b8c4d8', 116, 165, 12, 12); oval(g, '#e8f0fc', 112, 161, 6, 5); stroke(g, '#7c88a4', curve([[107, 172], [116, 176], [125, 170]]), 2, 1);
        for (let i = 0; i < 12; i++) { const n = i / 6 * Math.PI; rect(g, '#fff0b0', 116 + Math.cos(n) * 14.4 - 0.5, 165 + Math.sin(n) * 14.4 - 0.5, 2, 2); }
        const b = curve([[70, 204], [120, 211], [180, 202]]); stroke(g, '#5c1c28', b, 18); stroke(g, RED, b, 14); stroke(g, '#e87068', b.map(([x, y]) => [x, y - 5]), 1);
      }
      if (mode === 1) CLOUDS(g, '#d8a848', 14, 150, 184, 228);
      if (mode === 2) for (let i = 0; i < 13; i++) stroke(g, i % 2 ? '#746c84' : '#a8a0b4', curve([[18 + i * 14, 124], [12 + i * 15, 170], [16 + i * 14, 228]]), 2, 1);
      if (mode) {
        smear(g, 0.4, () => { poly(g, '#3c2c5c', [[-4, 130], [28, 128], [20, 170], [24, 228], [-4, 228]]); poly(g, '#3c2c5c', curve([[64, 140], [78, 150], [75, 190], [80, 228], [58, 228], [62, 180]], true)); });
        const trim = mode === 1 ? RED : '#54506c', e = curve([[98, 134], [114, 148], [134, 156], [154, 158], [160, 174], [162, 228]]);          // the flap closes to the far armpit
        stroke(g, dk(trim, 0.45), e.map(([x, y]) => [x - 1, y + 3]), 11); stroke(g, trim, e, 9);
        if (mode === 1) { stroke(g, GOLD, e.map(([x, y]) => [x + 1, y - 4]), 1); e.forEach(([x, y], i) => { if (i % 6 === 3) { rect(g, GOLD, x - 2, y, 5, 1); rect(g, GOLD, x, y - 2, 1, 5); } }); }
        else { stroke(g, '#a8a0b4', e.map(([x, y]) => [x + 1, y - 4]), 1); const b = curve([[62, 203], [110, 209], [178, 202]]); stroke(g, '#3c3854', b, 13); stroke(g, '#6c6884', b, 10); }
      }
    });
  });
  restArm(c, coat, [{ hi: '#c8d0e0' }, { hi: '#ffffff', seam: '#8c7c94', band: { y: 4, edge: GOLD, col: RED, motif: (x, y) => { stroke(c, GOLD, curve([[x - 3, y + 1], [x, y - 3], [x + 3, y + 1]]), 1); rect(c, '#fff0b0', x, y + 1, 1, 1); } } }, { hi: '#b8b0c4' }][mode]);
  if (mode === 0) sheet(c, g => {              // the shoulder guard: rows of gilded plates on red lacing, edged in leather
    const rim = curve([[16, 152], [24, 138], [42, 129], [60, 134], [68, 152], [68, 184], [62, 196], [40, 202], [20, 198], [14, 178]], true);
    poly(g, '#8c94a8', rim);
    onto(g, () => {
      lamellar(g, 8, 128, 74, 206, 9, 11, ['#d8a848', '#e8c068', '#c08c34', '#4c2c28'], '#c83c40', x => Math.cos((x - 42) / 20) * -6 + 6);
      smear(g, 0.42, () => poly(g, '#1c1030', [[6, 126], [24, 126], [24, 170], [30, 206], [6, 206]])); smear(g, 0.4, () => stroke(g, '#fff4d0', curve([[38, 134], [56, 138], [62, 152]]), 3, 1));
      stroke(g, '#5c2c24', rim, 7); rim.forEach(([x, y], i) => { if (i % 5 === 0) rect(g, GOLD, x + (x < 40 ? 1 : -2), y + (y < 160 ? 1 : -2), 2, 2); });
    });
  });
  visage(c, blink, khanFace(skin, hair, strand, [
    { age: 1, eye: { open: 2.4, tilt: 1, iris: '#4c3018' }, brow: [[[80, 62], [88, 58], [95, 59], [102, 64]], [[108, 64], [114, 59], [121, 58]]], mouth: 'smirk' },
    { age: 1, eye: { open: 2.2, tilt: 1, iris: '#4c3018' }, brow: [[[79, 60], [87, 56], [95, 57], [101, 60]], [[108, 60], [114, 56], [121, 58]]], browW: 2, mouth: 'smile', earring: '#fff4e4' },
    { age: 2, eye: { open: 1.6, tilt: -1, iris: '#4c3018', look: 3 }, brow: [[[79, 62], [87, 59], [95, 57], [102, 56]], [[108, 56], [114, 57], [121, 61]]], mouth: 'sad' }
  ][mode]));
  if (mode === 2) sheet(c, g => { poly(g, '#c8e4ff', [[85, 77], [87, 77], [88, 87], [86, 90], [84, 87]]); }, '#7c9cc4');           // one tear
  if (mode === 0) {
    sheet(c, g => pelt(g, [[44, 142], [58, 126], [78, 120], [92, 132], [102, 140], [114, 132], [126, 126], [144, 138]], 12, ['#54403c', '#8c7060', '#342624', '#b49880'], 4));
    sheet(c, g => {       // ear guard of studded leather
      blob(g, '#7c4830', [[56, 48], [76, 46], [76, 70], [72, 92], [62, 104], [50, 96], [49, 70]]); onto(g, () => { poly(g, '#4c2c28', [[46, 44], [58, 44], [56, 106], [46, 106]]); for (let y = 56; y < 100; y += 9) for (let x = 56; x < 76; x += 8) { oval(g, GOLD, x, y, 2, 2); rect(g, '#fff0b0', x - 1, y - 1, 1, 1); } stroke(g, RED, curve([[51, 94], [62, 101], [72, 90], [75, 70]]), 2); });
    });
    sheet(c, g => {       // the helmet: a gilded iron bowl drawn up to a point
      blob(g, '#8c94a8', [[56, 52], [58, 34], [72, 20], [88, 14], [96, 5], [104, 14], [120, 22], [129, 38], [129, 52], [94, 47]]);
      onto(g, () => {
        poly(g, '#5c6478', [[46, 4], [86, 8], [72, 26], [70, 56], [46, 56]]); poly(g, '#c8d0e0', [[108, 16], [120, 22], [126, 34], [118, 36], [110, 26]]);
        for (const [a, b] of [[80, 74], [96, 96], [112, 118]]) { stroke(g, GOLD, curve([[96, 6], [a, 24], [b, 48]]), 3, 2); stroke(g, '#fff0b0', curve([[97, 6], [a + 1, 24], [b + 1, 48]]), 1); }
      });
      const band = curve([[54, 54], [74, 47], [94, 44], [114, 46], [131, 53]]); stroke(g, '#8c6020', band, 9); stroke(g, GOLD, band, 6); band.forEach(([x, y], i) => { if (i % 5 === 2) oval(g, RED, x, y, 1.8, 1.8); });
    });
    sheet(c, g => { for (let i = 0; i < 7; i++) stroke(g, i % 2 ? '#e8e0d8' : '#c8323c', curve([[96, 6], [86 - i, 4 + i], [74 - i * 2 - sway * 2, 12 + i * 4], [68 - i * 2 - sway * 3, 26 + i * 4]]), 3, 1); rect(g, GOLD, 93, 2, 7, 6); });
  } else if (mode === 1) {
    sheet(c, g => pelt(g, [[44, 142], [58, 126], [78, 120], [92, 130], [102, 138], [114, 131], [126, 126], [144, 138]], 12, ['#f4eee4', '#ffffff', '#d0c4c4', '#b8a8ac'], 4));
    sheet(c, g => {       // the court hat of sable and gold brocade
      blob(g, '#3c2c34', [[58, 48], [60, 28], [74, 14], [94, 9], [114, 14], [125, 28], [127, 48], [94, 44]]);
      onto(g, () => { poly(g, '#22161e', [[48, 4], [80, 10], [72, 28], [70, 54], [48, 54]]); stroke(g, '#6c5860', curve([[98, 13], [112, 18], [121, 30]]), 4, 2); const b = curve([[60, 36], [78, 28], [96, 26], [112, 29], [126, 36]]); stroke(g, GOLD, b, 9); b.forEach(([x, y], i) => { if (i % 5 === 2) { oval(g, i % 2 ? RED : '#2c8c84', x, y, 2.6, 2.6); rect(g, '#fff', x - 1, y - 2, 1, 1); } }); });
    });
    sheet(c, g => pelt(g, [[56, 54], [72, 47], [94, 44], [112, 46], [129, 53]], 11, ['#f4eee4', '#ffffff', '#d0c4c4', '#b8a8ac', '#e4d8d4'], 9));
    sheet(c, g => { rect(g, GOLD, 91, 5, 9, 5); oval(g, RED, 95, 3, 4, 4); rect(g, '#ffb0a8', 93, 1, 2, 2); });
  } else {
    sheet(c, g => {       // a plain undyed cap over white hair
      blob(g, '#e0dce0', [[60, 64], [62, 48], [72, 44], [78, 50], [74, 60], [68, 72]]); onto(g, () => stroke(g, '#b0a8b4', [[66, 50], [64, 64]], 1));
    });
    sheet(c, g => {
      blob(g, '#6c6480', [[58, 52], [60, 32], [74, 18], [94, 13], [114, 18], [125, 32], [127, 50], [94, 46]]);
      onto(g, () => { poly(g, '#484060', [[48, 8], [80, 14], [72, 30], [70, 58], [48, 58]]); for (const [a, b] of [[80, 74], [96, 96], [112, 118]]) stroke(g, '#544c6c', curve([[94, 13], [a, 28], [b, 48]]), 2, 1); stroke(g, '#9c94ac', curve([[100, 17], [112, 22], [120, 32]]), 2); });
      stroke(g, '#a8a0b4', curve([[56, 54], [74, 47], [94, 45], [114, 47], [129, 53]]), 7); stroke(g, '#d0c8d8', curve([[56, 52], [74, 45], [94, 43], [114, 45], [129, 51]]), 1);
    });
  }
  if (mode === 1) {              // the paiza, the khan's pass, on a red cord: whoever carries it must be obeyed
    c.save(); c.translate(0, -7);
    for (const [w, col] of [[5, INK], [3, RED]]) { stroke(c, col, curve([[78, 126], [92, 134], [112, 146]]), w); stroke(c, col, curve([[134, 128], [124, 138], [113, 146]]), w); }
    sheet(c, g => {
      blob(g, GOLD, [[98, 152], [101, 145], [112, 141], [123, 145], [126, 152], [126, 180], [122, 185], [102, 185], [98, 180]]);
      onto(g, () => {
        rect(g, '#fff0a8', 98, 140, 2, 56); rect(g, '#b07c24', 123, 140, 4, 56); rect(g, '#b07c24', 98, 183, 30, 3); stroke(g, '#b07c24', [[102, 153], [121, 153], [121, 181], [102, 181], [102, 153]], 1);
        oval(g, '#8c5c1c', 112, 147, 3.4, 3.4); oval(g, RED, 112, 147, 2, 2);
        for (const x of [107, 115]) for (let j = 0; j < 3; j++) { const y = 156 + j * 8; rect(g, '#6c4010', x, y, 1, 7); rect(g, '#6c4010', x, y + (j % 2) * 3, 4, 1); if ((j + x) % 3) rect(g, '#6c4010', x + 3, y + 2, 1, 4); rect(g, '#6c4010', x - 2, y + 4, 3, 1); rect(g, '#fff0a8', x + 1, y + 6, 1, 1); }       // the order, in two upright lines
      });
    });
    sheet(c, g => { stroke(g, RED, [[112, 139], [112, 147]], 3); oval(g, RED, 112, 139, 3.4, 3); rect(g, '#f08078', 111, 137, 2, 1); });
    c.restore();
  }
}

// ---------------------------------------------------------------- a samurai on the wall of Hakata Bay

export function paintSamurai(c, blink, sway) {
  const skin = '#d89c70', navy = '#2c3c7c', iron = '#343444';
  for (let i = 0; i < 5; i++) sheet(c, g => {          // arrows of eagle feather over the shoulder
    const x = 14 + i * 8; stroke(g, '#c8a068', [[x + 18, 168], [x, 104 - i * 3]], 2); poly(g, i % 2 ? '#e8e0d8' : '#8c5c48', [[x - 4, 100 - i * 3], [x + 2, 96 - i * 3], [x + 11, 124 - i * 3], [x + 4, 127 - i * 3]]); onto(g, () => { stroke(g, '#4c3030', [[x - 2, 108 - i * 3], [x + 8, 104 - i * 3]], 2); stroke(g, '#c8a068', [[x + 18, 168], [x, 104 - i * 3]], 1); });
  });
  sheet(c, g => {          // breastplate faced with printed leather, skirts of laced plate
    poly(g, '#3c3050', curve([[12, 228], [20, 162], [44, 132], [76, 117], [114, 117], [146, 130], [168, 162], [176, 228]], true));
    onto(g, () => {
      poly(g, '#c8a468', [[70, 128], [128, 128], [140, 176], [62, 176]]); for (let y = 134, j = 0; y < 176; y += 10, j++) for (let x = 66 + (j % 2) * 8; x < 138; x += 16) { oval(g, '#2c5c5c', x, y, 4, 3); rect(g, RED, x - 1, y - 1, 3, 2); }
      stroke(g, RED, [[64, 178], [140, 178]], 4); stroke(g, GOLD, [[68, 128], [130, 128]], 3);
      lamellar(g, 10, 182, 180, 228, 8, 10, [navy, '#344890', '#141c44'], '#e8d8a0');
      smear(g, 0.4, () => poly(g, '#0c0820', [[0, 120], [72, 116], [62, 228], [0, 228]]));
    });
  });
  sheet(c, g => {          // neck guard of five laced rows, flaring behind the head
    poly(g, navy, curve([[58, 40], [78, 44], [78, 80], [70, 112], [36, 118], [30, 108], [42, 74]], true));
    onto(g, () => { for (let j = 0; j < 8; j++) { const y = 48 + j * 9; stroke(g, j % 2 ? RED : '#344890', curve([[78, y - 2], [60, y + 2], [28, y + 9]]), 7); stroke(g, '#f0e0b0', curve([[78, y - 5], [60, y - 1], [28, y + 6]]), 1); for (let i = 0; i < 6; i++) rect(g, '#f0e0b0', 36 + i * 8, y + 5 - i * 1.4, 2, 2); } smear(g, 0.35, () => poly(g, '#0c0820', [[24, 40], [46, 40], [40, 124], [24, 124]])); });
  });
  visage(c, blink, {
    skin, jaw: 1, cheek: 0, nose: { top: 64, ridge: 117, mid: 122, out: 129, y: 84 }, eye: { open: 2.3, tilt: 1.5, iris: '#2c1c18' }, browCol: '#1c1218', browW: 4, mouth: 'stern',
    brow: [[[80, 58], [88, 59], [95, 61], [102, 65]], [[108, 65], [114, 60], [121, 57]]],
    beard: g => blob(g, '#22161c', [[106, 109], [114, 109], [113, 117], [109, 120]]),
    stache: g => { stroke(g, '#22161c', curve([[113, 95], [105, 96], [99, 100]]), 3, 1); stroke(g, '#22161c', curve([[117, 95], [121, 97], [123, 101]]), 2, 1); }
  });
  sheet(c, g => {          // cords tied under the chin
    stroke(g, '#e8e0f0', curve([[74, 52], [76, 84], [86, 108], [104, 120]]), 4); stroke(g, '#e8e0f0', curve([[121, 54], [120, 94], [114, 112], [106, 120]]), 4);
    onto(g, () => { stroke(g, '#a89cc0', curve([[73, 52], [75, 84], [85, 109], [104, 122]]), 1); });
    oval(g, '#e8e0f0', 106, 121, 5, 4); poly(g, '#e8e0f0', [[102, 123], [107, 123], [104 - sway, 138], [99 - sway, 137]]); poly(g, '#d0c4e0', [[107, 123], [111, 122], [114 - sway, 136], [109 - sway, 137]]);
  });
  sheet(c, g => {          // the helmet bowl, ridged and riveted, with a brim
    blob(g, iron, [[56, 50], [57, 30], [70, 13], [92, 6], [112, 11], [126, 27], [129, 50], [94, 44]]);
    onto(g, () => {
      poly(g, '#1c1c2c', [[46, 2], [82, 4], [70, 24], [70, 56], [46, 56]]); stroke(g, '#8888a8', curve([[100, 9], [114, 16], [122, 30]]), 3, 1);
      for (const b of [64, 76, 88, 101, 113, 123]) { const l = curve([[92, 7], [(92 + b) / 2 + (b - 92) * 0.22, 22], [b, 48]]); stroke(g, '#54546c', l, 1); l.forEach(([x, y], i) => { if (i % 4 === 2) { rect(g, GOLD, x - 1, y, 2, 2); } }); }
    });
    poly(g, '#8c2430', curve([[54, 52], [74, 45], [94, 42], [116, 45], [134, 55], [128, 60], [112, 53], [94, 50], [74, 53], [58, 60]], true)); stroke(g, GOLD, curve([[54, 52], [74, 45], [94, 42], [116, 45], [134, 55]]), 2);
  });
  sheet(c, g => {          // golden stag horns on the brow
    for (const d of [-1, 1]) poly(g, GOLD, curve(d < 0 ? [[100, 42], [92, 34], [84, 18], [80, 0], [89, 10], [97, 24], [105, 36]] : [[108, 42], [117, 34], [128, 18], [134, 1], [124, 10], [114, 24], [105, 36]], true));
    onto(g, () => { stroke(g, '#fff0b0', curve([[96, 34], [88, 20], [83, 5]]), 1); stroke(g, '#a87020', curve([[112, 38], [122, 24], [131, 6]]), 2); });
    oval(g, GOLD, 104, 41, 6, 6); oval(g, RED, 104, 41, 3, 3); rect(g, '#ffb0a0', 103, 39, 1, 1);
  });
  sheet(c, g => {          // turned back wings at the temple
    poly(g, RED, curve([[62, 52], [76, 50], [78, 62], [72, 74], [60, 72]], true)); onto(g, () => { stroke(g, GOLD, curve([[62, 52], [76, 50], [78, 62], [72, 74], [60, 72]]), 2); oval(g, '#e8d8a0', 69, 61, 3, 3); oval(g, navy, 69, 61, 1.6, 1.6); });
  });
  const guard = (pts, x0, x1, slope, dark) => sheet(c, g => {          // a great shoulder guard, rows of laced scales under a gilt edge
    poly(g, navy, pts);
    onto(g, () => {
      for (let j = 0; j < 9; j++) {
        const y = pts[0][1] + 3 + j * 10; stroke(g, j % 3 === 1 ? '#f0e8d8' : j % 3 ? navy : RED, [[x0, y + 4], [x1, y + 4 + slope]], 9); stroke(g, '#1c1438', [[x0, y + 9], [x1, y + 9 + slope]], 1);
        for (let x = x0; x < x1; x += 7) rect(g, j % 3 === 1 ? '#c8b8a8' : j % 3 ? '#8c9cd8' : '#f0a090', x + 2, y + 2 + slope * (x - x0) / (x1 - x0), 2, 5);
      }
      smear(g, 0.38, () => poly(g, '#0c0820', dark));
      stroke(g, GOLD, [pts[0], pts[1]], 9); stroke(g, '#fff0b0', [[pts[0][0], pts[0][1] + 1], [pts[1][0], pts[1][1] + 1]], 1);
      for (let k = 0.12; k < 1; k += 0.19) oval(g, RED, pts[0][0] + (pts[1][0] - pts[0][0]) * k, pts[0][1] + (pts[1][1] - pts[0][1]) * k + 3, 1.6, 1.6);
    });
  });
  guard([[138, 134], [172, 144], [178, 208], [140, 200]], 132, 184, 12, [[160, 130], [184, 140], [184, 214], [166, 206]]);
  guard([[12, 144], [72, 130], [80, 206], [14, 222]], 4, 90, -20, [[4, 130], [28, 130], [32, 228], [4, 228]]);
  sheet(c, g => {          // the knot of red cord that ties it, two loops and two tails
    for (const d of [-1, 1]) { stroke(g, RED, curve([[44, 142], [44 + d * 5, 137], [44 + d * 9, 140 - d * 2], [44 + d * 5, 144 - d], [44, 143]]), 2); stroke(g, RED, curve([[44, 143], [44 + d * 2, 150], [44 + d * 4 - sway, 157]]), 2); }
    oval(g, '#e87070', 44, 142, 2, 2);
  });
}

// The great bow, taller than a man, held upright in a rack with its string on his side. Foot at y 212, x 40.
export const bowRack = A => A.bake('c4_bow', 80, 220, c => {
  const S = paint => layer(c, paint, undefined, 80, 220);
  stroke(c, '#1c1026', [[27, 22], [27, 200]], 3); stroke(c, '#f4ecdc', [[27, 22], [27, 200]], 1);
  S(g => {                    // the long upper limb and the short lower one, black lacquer bound with white cane
    const b = curve([[26, 18], [33, 29], [42, 54], [46, 88], [43, 128], [44, 160], [38, 188], [27, 204]]);
    stroke(g, '#2c1c28', b, 6, 6); onto(g, () => { stroke(g, '#a85c44', b.map(([x, y]) => [x - 2, y]), 1); b.forEach(([x, y], i) => { if (i % 7 < 2) rect(g, '#f0e4cc', x - 4, y - 1, 9, 2); }); });
    const q = b.filter(([, y]) => y > 124 && y < 150); stroke(g, RED, q, 8); onto(g, () => q.forEach(([x, y], i) => i % 2 && rect(g, '#f0a090', x - 4, y, 9, 1)));
  });
  for (const y of [21, 201]) S(g => oval(g, '#f4ecdc', 27, y, 2.4, 2.4));
  S(g => {                    // the rack
    rect(g, '#8c4c34', 14, 204, 52, 8); rect(g, '#8c4c34', 54, 120, 6, 88); rect(g, '#8c4c34', 36, 146, 24, 6); rect(g, '#8c4c34', 22, 196, 12, 10);
    onto(g, () => { rect(g, '#d08c60', 14, 204, 52, 1); rect(g, '#d08c60', 54, 120, 1, 88); rect(g, '#d08c60', 36, 146, 24, 1); rect(g, '#5c2c24', 58, 120, 2, 88); for (const [x, y] of [[18, 206], [61, 206], [55, 147], [55, 122]]) rect(g, GOLD, x, y, 3, 3); });
  });
});

// ---------------------------------------------------------------- the Hongwu emperor

// The round badge of an emperor: a gold dragon coiled on red.
function dragon(g, cx, cy, R) {
  const k = R / 24; oval(g, '#6c1c28', cx, cy, R, R); oval(g, GOLD, cx, cy, R - 1, R - 1); oval(g, '#a82c34', cx, cy, R - 3, R - 3);
  const Q = pts => pts.map(([x, y]) => [cx + x * k, cy + y * k]), body = curve(Q([[7, -11], [-4, -14], [-13, -7], [-6, 0], [6, 2], [13, 8], [6, 15], [-5, 14], [-14, 8]]));
  const leg = pts => { const q = Q(pts), [x, y] = q[q.length - 1]; stroke(g, GOLD, q, 2); for (const [a, b] of [[-2, 0], [2, 0], [0, 2], [0, -2]]) rect(g, '#fff0b0', x + a, y + b, 1, 1); };
  leg([[-12, -5], [-17, -1], [-16, 4]]); leg([[6, 1], [11, -2], [17, 2]]);
  stroke(g, '#6c1c28', body, 8 * k, 3); stroke(g, '#f4c848', body, 6 * k, 1.5); body.forEach(([x, y], i) => { if (i % 5 === 2) rect(g, '#b87820', x, y, 1, 2); });
  blob(g, '#ffdc74', Q([[2, -13], [7, -18], [13, -17], [20, -12], [19, -8], [12, -7], [4, -7]]));                                      // head, horns, beard, eye
  stroke(g, '#fff0b0', Q([[8, -15], [4, -20]]), 1); stroke(g, '#fff0b0', Q([[11, -15], [9, -20]]), 1); stroke(g, '#f08c40', Q([[10, -8], [8, -4]]), 1); rect(g, '#2c1420', cx + 11 * k, cy - 13 * k, 2, 1); rect(g, '#6c1c28', cx + 13 * k, cy - 9.5 * k, 4 * k, 1);
  oval(g, '#fff8e0', cx + 17 * k, cy - 3 * k, 1.6, 1.6);                                                                 // and the pearl it chases
}

export function paintHongwu(c, blink, sway) {
  const robe = '#e0a830', skin = '#c89060', ink = '#1c1420';
  for (const x of [68, 80]) sheet(c, g => {              // the two folded wings of gauze that stand up behind the crown
    blob(g, ink, [[x - 6, 34], [x - 7, 12], [x - 2, 1], [x + 5, 4], [x + 8, 16], [x + 8, 34]]); onto(g, () => { for (let y = 2; y < 34; y += 3) for (let u = x - 7 + y % 2; u < x + 9; u += 3) rect(g, '#443448', u, y, 1, 1); });
    stroke(g, GOLD, curve([[x - 5, 32], [x - 6, 12], [x - 1, 3], [x + 4, 6], [x + 6, 16]]), 1);
  });
  sheet(c, g => {
    poly(g, robe, curve([[2, 228], [10, 162], [38, 130], [74, 115], [114, 115], [148, 127], [170, 158], [178, 228]], true));
    onto(g, () => {
      CLOUDS(g, '#f4d070', 10, 144, 184, 228, 24, 20);
      smear(g, 0.45, () => { poly(g, '#5c2c20', [[-4, 128], [28, 126], [20, 170], [26, 228], [-4, 228]]); poly(g, '#5c2c20', curve([[64, 140], [76, 150], [74, 190], [78, 228], [58, 228], [62, 180]], true)); });
      dragon(g, 101, 164, 23);
    });
    stroke(g, '#8c2430', curve([[70, 121], [84, 134], [98, 140], [112, 132], [120, 120]]), 9); stroke(g, '#fff4e4', curve([[72, 119], [85, 131], [98, 136], [111, 129], [118, 118]]), 4);
  });
  restArm(c, robe, { hi: '#ffe08c', seam: '#8c4c20' });
  onto(c, () => dragon(c, 37, 161, 21));          // a second badge on the shoulder, as an emperor wears it
  visage(c, blink, {
    skin, jaw: 2, cheek: 3, chin: 7, age: 1, nose: { top: 63, ridge: 118, mid: 123, out: 130, y: 85, w: 2 }, eye: { open: 2.8, tilt: 1.5, iris: '#3c2418' }, browCol: ink, browW: 5, mouth: 'stern',
    brow: [[[78, 58], [86, 55], [94, 57], [102, 63]], [[108, 63], [115, 56], [123, 53]]],
    beard: g => { blob(g, ink, [[72, 88], [78, 102], [88, 112], [98, 115], [104, 110], [115, 110], [120, 112], [118, 124], [110, 138], [103, 142], [94, 132], [80, 118], [72, 102]]); strands(g, Array.from({ length: 9 }, (_, i) => [[78 + i * 5, 106 + i], [82 + i * 4, 118 + i], [94 + i * 2, 134]]), ['#54404c', '#0c060c']); },
    stache: g => { stroke(g, ink, curve([[107, 95], [101, 96], [95, 101], [92, 110]]), 4, 2); stroke(g, ink, curve([[109, 95], [116, 97], [121, 103], [122, 111]]), 4, 1); stroke(g, '#54404c', curve([[106, 94], [100, 96], [96, 100]]), 1); }
  });
  for (const [x, y] of [[96, 90], [87, 76], [102, 60]]) rect(c, mix(skin, '#4c1c34', 0.5), x, y, 2, 1);           // pocks from a hard childhood
  sheet(c, g => {          // a crown of black gauze in two steps, two gold dragons after a pearl
    blob(g, ink, [[57, 52], [58, 36], [66, 28], [94, 25], [122, 30], [128, 40], [128, 54], [94, 46]]); blob(g, '#2c2030', [[66, 32], [69, 20], [82, 12], [104, 11], [116, 19], [120, 34], [94, 29]]);
    onto(g, () => { for (let x = 50; x < 132; x += 3) for (let y = 4 + x % 2; y < 56; y += 3) y > 13 && rect(g, '#443448', x, y, 1, 1); poly(g, '#140c18', [[48, 2], [80, 4], [72, 24], [70, 58], [48, 58]]); stroke(g, '#6c5870', curve([[99, 14], [110, 19], [115, 29]]), 3, 1); });
    const band = curve([[56, 54], [74, 47], [94, 44], [114, 47], [130, 54]]); stroke(g, '#8c5c1c', band, 6); stroke(g, GOLD, band, 4); stroke(g, GOLD, curve([[66, 30], [94, 26], [120, 32]]), 2);
  });
  sheet(c, g => { for (const d of [-1, 1]) { const q = curve([[96 + d * 6, 18], [96 + d * 12, 12], [96 + d * 18, 18], [96 + d * 14, 24], [96 + d * 22, 27]]); stroke(g, GOLD, q, 3, 1); } oval(g, '#e84838', 96, 17, 4, 4); rect(g, '#ffd0b0', 94, 15, 2, 2); });
  sheet(c, g => {          // the sign of his mandate: a tall tablet of green jade, carved with stars, hills and waves
    poly(g, '#7cc49c', [[134, 106], [153, 84], [172, 106], [172, 190], [134, 190]]);
    onto(g, () => {
      poly(g, '#b4ecc8', [[132, 104], [153, 82], [153, 92], [139, 108], [139, 192], [132, 192]]); poly(g, '#4c9474', [[153, 82], [176, 106], [176, 192], [167, 192], [167, 108], [153, 93]]);
      const line = '#3c7c60'; stroke(g, line, [[146, 106], [153, 102], [160, 106]], 1); for (const [x, y] of [[146, 106], [153, 102], [160, 106]]) { oval(g, line, x, y, 2, 2); oval(g, '#c8f4d8', x, y, 1, 1); }
      for (const [x, y, w] of [[146, 128, 7], [160, 130, 7], [153, 120, 9]]) { stroke(g, line, curve([[x - w, y + 12], [x - 3, y + 2], [x, y - 2], [x + 3, y + 2], [x + w, y + 12]]), 1); stroke(g, '#c8f4d8', curve([[x - w + 2, y + 12], [x - 2, y + 3], [x, y]]), 1); }
      for (let j = 0; j < 4; j++) for (let x = 142 + (j % 2) * 4; x < 168; x += 8) stroke(g, line, curve([[x - 4, 152 + j * 6], [x, 147 + j * 6], [x + 4, 152 + j * 6]]), 1);
      for (const [x, y, n] of [[143, 114, 8], [163, 140, 6]]) rect(g, '#e8fff4', x, y, 2, n);
    });
  });
  sheet(c, g => {          // a stand of carved rosewood clouds holds it upright, on a table spread with imperial silk
    const puffs = [[128, 180, 8], [140, 174, 8], [153, 178, 9], [166, 174, 8], [178, 180, 8]];
    for (const [x, y, r] of puffs) oval(g, '#7c3428', x, y, r, r); rect(g, '#7c3428', 122, 180, 62, 12);
    onto(g, () => { for (const [x, y] of puffs) stroke(g, '#c87850', curve([[x - 5, y + 2], [x - 4, y - 4], [x + 2, y - 5], [x + 4, y], [x, y + 2], [x - 1, y - 1]]), 1); rect(g, GOLD, 120, 187, 66, 2); });
  });
  sheet(c, g => { poly(g, '#8c2430', [[112, 192], [186, 192], [186, 228], [108, 228]]); onto(g, () => { rect(g, '#d8605c', 110, 192, 80, 1); for (let x = 116; x < 186; x += 9) { poly(g, GOLD, [[x, 228], [x, 222], [x + 4, 216], [x + 8, 222], [x + 8, 228]]); oval(g, GOLD, x + 4, 204, 2, 2); } }); });
  void sway;
}

// ---------------------------------------------------------------- people on their feet

const mouth = (c, dir, col = '#9c4438', up = 1) => stroke(c, col, P(dir, [[9, 36], [12, 36 + up], [15, 35]]), 1);
// A robe with wide sleeves and a collar crossed left over right, the Chinese way.
function robe(c, dir, ph, { base, collar, hem = collar, sash, y1 = 106, w1 = 18, waist = 2, folds = 5, wind = 2 }) {
  part(c, p => {
    cloth(p, { y0: 45, y1, w0: 12, w1, waist, wind: dir * wind, phase: ph, base, dark: dk(base, 0.3), light: lt(base, 0.3), hem, folds });
    onto(p, () => { stroke(p, collar, P(dir, [[-4, 43], [1, 52], [9, 64]]), 4); stroke(p, collar, P(dir, [[8, 43], [5, 50], [2, 54]]), 4); stroke(p, '#fff8ec', P(dir, [[-1, 43], [3, 50], [5, 46]]), 1); });
  });
  if (sash) part(c, p => { rect(p, sash, 37, 64, 22, 5); rect(p, lt(sash, 0.4), 37, 64, 22, 1); });
}
const topknot = (c, dir, col = '#22161c') => part(c, p => { blob(p, col, P(dir, [[-11, 34], [-13, 20], [-6, 11], [4, 10], [12, 14], [13, 19], [4, 18], [0, 24], [-4, 32]])); onto(p, () => stroke(p, lt(col, 0.3), P(dir, [[-6, 14], [2, 12], [9, 15]]), 1)); });

const WHO = {
  // the Song court gives up its seal: an old minister in a scarlet robe and winged black hat
  minister(c, dir, ph) {
    const skin = '#e0ac80', sh = '#b07c58', red = '#b03038';
    const far = reach(c, dir, 'far', [27, 62], { col: '#84202c', hi: '#d86058', cuff: '#1c1420', wide: 11 });
    leg(c, dir, dir * 3, dir * 4, dir * 5, '#84202c', '#b03038', '#1c1420', '#f0e8d8');
    robe(c, dir, ph, { base: red, collar: '#f4ece0', hem: '#1c1420' });
    part(c, p => { rect(p, '#1c1420', 36, 63, 24, 5); for (let i = 0; i < 4; i++) rect(p, '#e8d8a8', 39 + i * 6, 64, 3, 3); });
    neck(c, skin, sh); face(c, dir, { skin, shade: sh, iris: '#3a2418', brow: '#a8a0a8', lip: '#9c4438' });
    part(c, p => { blob(p, '#d0ccd0', P(dir, [[7, 38], [13, 38], [13, 46], [10, 56], [7, 46]])); onto(p, () => stroke(p, '#9c94a0', P(dir, [[10, 40], [10, 53]]), 1)); }); stroke(c, '#d0ccd0', P(dir, [[8, 38], [11, 35], [15, 35], [16, 38]]), 1);
    topknot(c, dir, '#8c8490');
    part(c, p => { blob(p, '#1c1420', P(dir, [[-13, 20], [-12, 12], [-4, 11], [-3, 4], [8, 4], [10, 12], [14, 14], [14, 20], [0, 18]])); onto(p, () => { stroke(p, '#54485c', P(dir, [[0, 7], [6, 7]]), 2); stroke(p, '#54485c', P(dir, [[-8, 14], [8, 14]]), 1); }); });
    for (const d of [-1, 1]) part(c, p => { const k = Math.sin(ph + d) * 0.8; stroke(p, '#1c1420', [[48 + d * 13, 16], [48 + d * 33, 15 + k]], 3); rect(p, '#54485c', d > 0 ? 62 : 16, 15, 18, 1); });
    const x = far.hand[0] - dir * 3, y = far.hand[1];
    part(c, p => { rect(p, '#e8bc48', x - 9, y - 12, 18, 10); poly(p, '#f4d878', [[x - 9, y - 12], [x + 9, y - 12], [x + 6, y - 15], [x - 6, y - 15]]); onto(p, () => { rect(p, '#a87020', x - 9, y - 4, 18, 2); rect(p, RED, x - 9, y - 9, 18, 2); }); });       // the box
    part(c, p => { rect(p, '#8cd4a8', x - 4, y - 20, 9, 5); oval(p, '#8cd4a8', x, y - 22, 3, 3); rect(p, '#e0fff0', x - 3, y - 20, 2, 3); });                                       // the jade seal
    hand(c, far.hand[0], y, dir, 'open', farSkin(skin));
    const near = reach(c, dir, 'near', [16, 61], { col: red, hi: '#e07868', cuff: '#1c1420', wide: 12 });
    hand(c, near.hand[0], near.hand[1], dir, 'open', skin);
  },

  // a Mongol general in gilded plate and a wolf skin, hand out for the seal
  general(c, dir, ph) {
    const skin = '#c08858', sh = '#8c5c40';
    const far = reach(c, dir, 'far', [30, 58], { col: '#2c3c64', hi: '#5c74a8', cuff: GOLD });
    leg(c, dir, -dir * 6, -dir * 9, -dir * 11, '#3c3444', '#64586c', '#4c2c24', GOLD); leg(c, dir, dir * 6, dir * 9, dir * 11, '#483e50', '#746878', '#5c3428', GOLD);
    part(c, p => cloth(p, { y0: 62, y1: 98, w0: 12, w1: 17, wind: dir * 2, phase: ph, base: '#344878', dark: '#243054', light: '#6480b4', hem: GOLD, folds: 4 }));
    torso(c, '#344878', '#243054', dir);
    part(c, p => { for (const s of [-1, 1]) poly(p, '#c8983c', [[48 + s, 65], [48 + s * 13, 65], [48 + s * 17, 87], [48 + s * 3, 89]]); poly(p, '#c8983c', [[36, 46], [44, 43], [53, 43], [60, 46], [59, 66], [37, 66]]); onto(p, () => { lamellar(p, 28, 43, 70, 92, 5, 5, ['#d8a848', '#e8c068', '#b88430', '#5c3c20'], '#8c2430'); smear(p, 0.35, () => poly(p, '#2c1030', P(dir, [[-19, 40], [-5, 40], [-5, 92], [-19, 92]]))); }); });
    part(c, p => { rect(p, '#5c2c24', 36, 64, 24, 4); oval(p, '#f4d878', 48, 66, 3, 3); });
    part(c, p => { stroke(p, '#2c2030', P(dir, [[-2, 70], [-14, 80], [-23, 96]]), 4, 3); stroke(p, GOLD, P(dir, [[-4, 68], [-1, 74]]), 2); });
    part(c, p => pelt(p, P(dir, [[-15, 54], [-10, 45], [-2, 43], [6, 45], [13, 48]]), 9, ['#8c8088', '#c4b8bc', '#5c5060', '#e4dcdc'], 6));
    neck(c, skin, sh); face(c, dir, { skin, shade: sh, iris: '#3a2412', brow: '#1c1218', lip: '#8c3c34' });
    part(c, p => blob(p, '#22161c', P(dir, [[8, 39], [14, 38], [13, 46], [9, 47]]))); stroke(c, '#22161c', P(dir, [[7, 39], [9, 35], [14, 34], [16, 38]]), 2, 1); stroke(c, '#e0a888', P(dir, [[2, 26], [4, 33]]), 1);
    part(c, p => { blob(p, '#5c2c30', P(dir, [[-13, 20], [-3, 20], [-4, 34], [-6, 44], [-14, 46], [-18, 38]])); onto(p, () => { for (let y = 25; y < 46; y += 5) for (let x = -16; x < -3; x += 4) rect(p, GOLD, at(dir, x), y, 2, 2); }); });
    part(c, p => { blob(p, '#d8a848', P(dir, [[-13, 22], [-11, 11], [-3, 6], [3, 1], [8, 6], [14, 13], [16, 21], [2, 19]])); onto(p, () => { poly(p, '#8c5c28', P(dir, [[-18, -2], [-5, 2], [-6, 26], [-18, 26]])); stroke(p, '#fff0b0', P(dir, [[4, 6], [9, 10], [12, 16]]), 2, 1); stroke(p, '#8c2430', curve(P(dir, [[-14, 21], [1, 18], [16, 20]])), 3); for (const a of [-8, 0, 8]) rect(p, '#f4e8c0', at(dir, a), 18, 2, 2); }); });
    hand(c, far.hand[0], far.hand[1], dir, 'open', farSkin(skin));
    const near = reach(c, dir, 'near', [-1, 82], { col: '#344878', hi: '#7c94c4', cuff: GOLD });
    hand(c, near.hand[0], near.hand[1], dir, 'hang', skin);
    part(c, p => { poly(p, '#d8a848', P(dir, [[-13, 49], [-7, 45], [0, 47], [0, 57], [-11, 60]])); onto(p, () => lamellar(p, 30, 44, 66, 62, 4, 4, ['#e8c068', '#d8a848', '#5c3c20'], '#8c2430')); });
  },

  // his banner man, young, in a quilted blue coat
  bearer(c, dir, ph) {
    const skin = '#d09c68', sh = '#986c48', coat = '#3c7474';
    const far = reach(c, dir, 'far', [27, 64], { col: '#2c5458', hi: '#6ca4a0', cuff: '#c8923c' });
    leg(c, dir, -dir * 5, -dir * 7, -dir * 9, '#5c4434', '#846450', '#3a2420', '#c8923c'); leg(c, dir, dir * 5, dir * 8, dir * 10, '#6c503c', '#94745c', '#4a3028', '#c8923c');
    deel(c, dir, ph, { base: coat, trim: '#d88c3c', sash: '#8c2c38', y1: 92 });
    part(c, p => { onto(p, () => { }); for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) rect(p, '#8cc4bc', 40 + i * 5 + (j % 2) * 2, 73 + j * 5, 1, 1); }, coat);
    neck(c, skin, sh); face(c, dir, { skin, shade: sh, iris: '#3a2412', brow: '#22161a', lip: '#9c4438' }); mouth(c, dir);
    sideBraid(c, dir, ph, '#d88c3c'); furHat(c, dir, '#8c2c38', '#5c4438', 9);
    const hx = far.hand[0]; part(c, p => { stroke(p, '#7c5230', [[hx, 0], [hx, 112]], 3); onto(p, () => rect(p, '#b8844c', hx - 1, 0, 1, 112)); });
    hand(c, hx, far.hand[1], dir, 'fist', farSkin(skin));
    const near = reach(c, dir, 'near', [25, 76], { col: coat, hi: '#8cc4bc', cuff: '#d88c3c' });
    hand(c, near.hand[0], near.hand[1], dir, 'fist', skin);
  },

  // a warrior of Kyushu in full armour, a naginata planted in the sand
  samurai(c, dir, ph) {
    const skin = '#d8a074', sh = '#a06c4c', lace = '#2c6c5c';
    const far = reach(c, dir, 'far', [27, 61], { col: '#3c3454', hi: '#6c6488', cuff: '#8c2c38' });
    leg(c, dir, -dir * 7, -dir * 10, -dir * 12, '#4c3c64', '#74648c', '#343444', GOLD); leg(c, dir, dir * 7, dir * 10, dir * 12, '#584870', '#84749c', '#3c3c50', GOLD);
    part(c, p => { for (const [a, b] of [[-15, -4], [-5, 6], [5, 16]]) poly(p, lace, P(dir, [[a, 64], [b, 64], [b + (b > 5 ? 4 : 1) + Math.sin(ph) * 0.8, 88], [a - (a < -9 ? 4 : 1) + Math.sin(ph) * 0.8, 88]])); onto(p, () => { lamellar(p, 26, 64, 72, 90, 4, 5, [lace, '#3c8470', '#1c3c38'], '#f0e0b0'); rect(p, '#8c2c38', 26, 85, 46, 3); }); });
    torso(c, '#c8a468', '#8c6c48', dir);
    part(c, p => { poly(p, '#c8a468', [[37, 46], [44, 43], [53, 43], [59, 46], [58, 66], [38, 66]]); onto(p, () => { for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { rect(p, '#2c5c5c', 39 + i * 6 + (j % 2) * 3, 48 + j * 5, 3, 2); rect(p, '#b83038', 40 + i * 6 + (j % 2) * 3, 48 + j * 5, 1, 1); } rect(p, lace, 36, 62, 24, 5); rect(p, '#f0e0b0', 36, 63, 24, 1); smear(p, 0.3, () => poly(p, '#1c1030', P(dir, [[-13, 40], [-4, 40], [-4, 68], [-13, 68]]))); }); });
    part(c, p => { stroke(p, '#1c1420', P(dir, [[8, 66], [-8, 72], [-25, 76]]), 4, 3); stroke(p, GOLD, P(dir, [[5, 64], [6, 70]]), 2); stroke(p, '#e8d8a8', P(dir, [[9, 66], [17, 63]]), 3); });         // long sword, edge down
    neck(c, skin, sh); face(c, dir, { skin, shade: sh, iris: '#2a1a14', brow: '#1c1218', lip: '#9c4438' }); stroke(c, '#22161c', P(dir, [[8, 36], [11, 34], [15, 35]]), 1); mouth(c, dir, '#8c3430', 1);
    part(c, p => { poly(p, lace, P(dir, [[-3, 20], [-14, 20], [-22, 42], [-16, 46], [-7, 42], [-4, 32]])); onto(p, () => { for (let j = 0; j < 5; j++) { stroke(p, j % 2 ? '#3c8470' : '#1c4c44', P(dir, [[-2, 24 + j * 5], [-24, 27 + j * 5]]), 3); stroke(p, '#f0e0b0', P(dir, [[-2, 26 + j * 5], [-24, 29 + j * 5]]), 1); } }); });
    part(c, p => { blob(p, '#343444', P(dir, [[-14, 21], [-12, 10], [-3, 4], [6, 4], [13, 10], [16, 20], [2, 18]])); onto(p, () => { poly(p, '#1c1c2c', P(dir, [[-18, 0], [-6, 2], [-7, 24], [-18, 24]])); for (const a of [-5, 2, 9]) stroke(p, '#6c6c88', P(dir, [[2, 4], [a, 18]]), 1); stroke(p, '#8c2c38', curve(P(dir, [[-14, 21], [1, 17], [18, 21]])), 3); }); });
    stroke(c, '#e8e0f0', P(dir, [[-2, 24], [0, 34], [5, 41], [10, 42]]), 1);
    const hx = far.hand[0]; part(c, p => { stroke(p, '#8c2c30', [[hx, 0], [hx, 112]], 3); onto(p, () => { rect(p, '#d86058', hx - 1, 0, 1, 112); for (const y of [12, 40, 84]) rect(p, GOLD, hx - 2, y, 4, 3); }); });
    hand(c, hx, far.hand[1], dir, 'fist', farSkin(skin));
    const near = reach(c, dir, 'near', [-1, 82], { col: '#4c4468', hi: '#8c84a8', cuff: '#8c2c38' });
    hand(c, near.hand[0], near.hand[1], dir, 'hang', skin);
    part(c, p => { poly(p, lace, P(dir, [[-17, 46], [-5, 43], [0, 46], [1, 63], [-17, 66]])); onto(p, () => { for (let j = 0; j < 5; j++) { rect(p, j % 2 ? '#3c8470' : '#b83038', 26, 45 + j * 5, 44, 4); rect(p, '#f0e0b0', 26, 45 + j * 5, 44, 1); } }); });
  },

  // a priest who has prayed for wind, beads round his joined hands
  priest(c, dir, ph) {
    const skin = '#e0ac84', sh = '#b07c5c';
    const far = reach(c, dir, 'far', [19, 52], { col: '#3c3444', hi: '#6c6078', wide: 11 });
    leg(c, dir, -dir * 3, -dir * 4, -dir * 5, '#e0d8d0', '#fff8f0', '#a88860', '#e0c898'); leg(c, dir, dir * 3, dir * 5, dir * 6, '#e8e0d8', '#fff8f0', '#b89468', '#e0c898');
    robe(c, dir, ph, { base: '#54485c', collar: '#f4ece4', hem: '#2c2434', y1: 100, w1: 17, wind: 4 });
    part(c, p => { poly(p, '#d8883c', P(dir, [[-10, 44], [-3, 43], [12, 62], [14, 84], [0, 88], [-8, 66]])); onto(p, () => { for (let j = 0; j < 6; j++) stroke(p, '#8c4c24', P(dir, [[-12, 48 + j * 8], [16, 46 + j * 8]]), 1); for (let i = 0; i < 4; i++) stroke(p, '#8c4c24', P(dir, [[-6 + i * 6, 42], [-4 + i * 6, 90]]), 1); stroke(p, '#f4b870', P(dir, [[-9, 45], [-3, 60]]), 1); }); });        // patched surplice
    neck(c, skin, sh); face(c, dir, { skin, shade: sh, iris: '#3a2418', brow: '#5c4c54', lip: '#a84c40' }); mouth(c, dir, '#a84c40', 0);
    part(c, p => { blob(p, '#d8a47c', P(dir, [[-9, 30], [-11, 20], [-6, 11], [3, 8], [11, 12], [13, 20], [4, 19], [-2, 24], [-4, 32]])); onto(p, () => { poly(p, '#a8745c', P(dir, [[-14, 8], [-6, 10], [-7, 34], [-14, 34]])); stroke(p, '#f4ccA4'.toLowerCase(), P(dir, [[2, 11], [7, 12]]), 2); for (let i = 0; i < 14; i++) rect(p, '#8c6c64', at(dir, -8 + (i * 5) % 18), 13 + (i * 3) % 9, 1, 1); }); });        // shaved head
    hand(c, far.hand[0] + dir, far.hand[1], dir, 'hang', farSkin(skin));
    const near = reach(c, dir, 'near', [17, 53], { col: '#5c5068', hi: '#8c7c9c', wide: 12 });
    const hx = near.hand[0], hy = near.hand[1];
    part(c, p => { blob(p, skin, [[hx - 4, hy + 5], [hx - 3, hy - 4], [hx + dir * 2 - 1, hy - 11], [hx + dir * 2 + 2, hy - 11], [hx + 4, hy - 3], [hx + 4, hy + 5]]); onto(p, () => { rect(p, mix(skin, '#5c2c30', 0.4), hx + dir * 2, hy - 11, 1, 14); rect(p, lt(skin, 0.4), hx - dir, hy - 8, 1, 9); stroke(p, mix(skin, '#5c2c30', 0.4), [[hx - dir * 3, hy + 2], [hx + dir, hy - 2]], 1); }); });        // palms together
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; part(c, p => oval(p, i % 4 ? '#8c3c2c' : GOLD, hx + Math.cos(a) * 6, hy + 9 + Math.sin(a) * 9 + Math.sin(ph) * 0.5, 1.6, 1.6)); }
  },

  // the four ranks of Yuan China ---------------------------------------------------------------
  lord(c, dir, ph) {            // a Mongol lord, gold brocade, broad summer hat
    const skin = '#c88c5c', sh = '#946044';
    const far = reach(c, dir, 'far', [12, 81], { col: '#8c2c34', hi: '#d87058', cuff: '#f0e0b0', wide: 7 });
    leg(c, dir, -dir * 5, -dir * 7, -dir * 9, '#5c3438', '#84504c', '#2c1c24', GOLD); leg(c, dir, dir * 5, dir * 7, dir * 9, '#6c4040', '#945c54', '#382430', GOLD);
    deel(c, dir, ph, { base: '#b83c3c', trim: GOLD, sash: '#2c6c84', y1: 101, w1: 18, pattern: '#f0c860' });
    part(c, p => { blob(p, '#f0c860', [[40, 47], [48, 45], [56, 47], [57, 55], [48, 60], [39, 55]]); onto(p, () => { stroke(p, '#b87c28', curve([[41, 50], [46, 48], [50, 54], [55, 50]]), 1); stroke(p, '#b87c28', curve([[43, 55], [48, 57], [53, 55]]), 1); }); });
    neck(c, skin, sh); face(c, dir, { skin, shade: sh, iris: '#3a2412', brow: '#1c1218', lip: '#8c3c34' });
    stroke(c, '#22161c', P(dir, [[7, 40], [9, 35], [14, 34], [16, 39]]), 1); part(c, p => blob(p, '#22161c', P(dir, [[9, 39], [13, 39], [12, 48], [10, 48]])));
    sideBraid(c, dir, ph);
    part(c, p => { blob(p, '#f0e4c8', P(dir, [[-10, 15], [-8, 7], [1, 4], [10, 8], [12, 15]])); onto(p, () => { poly(p, '#b8a08c', P(dir, [[-14, 2], [-3, 4], [-4, 18], [-14, 18]])); stroke(p, RED, curve(P(dir, [[-10, 13], [1, 11], [12, 13]])), 3); }); });
    part(c, p => { oval(p, '#f0e4c8', at(dir, 1), 17, 21, 4); onto(p, () => { stroke(p, '#a89080', P(dir, [[-20, 19], [22, 19]]), 2); for (let i = -18; i < 20; i += 4) rect(p, '#d0bca0', at(dir, i), 15, 1, 3); }); }); part(c, p => { rect(p, RED, at(dir, 1) - 2, 1, 4, 4); });
    hand(c, far.hand[0], far.hand[1], dir, 'hang', farSkin(skin));
    const near = reach(c, dir, 'near', [-1, 82], { col: '#b83c3c', hi: '#e87868', cuff: '#f0e0b0', wide: 7 });
    hand(c, near.hand[0], near.hand[1], dir, 'hang', skin);
  },
  treasurer(c, dir, ph) {       // a Central Asian Muslim who keeps the khan's accounts
    const skin = '#b88058', sh = '#84543c';
    const far = reach(c, dir, 'far', [27, 63], { col: '#2c6454', hi: '#64a48c', cuff: '#f0dca0', wide: 8 });
    leg(c, dir, -dir * 4, -dir * 5, -dir * 7, '#d8ccb4', '#f4ecd8', '#5c2c28', '#a85840'); leg(c, dir, dir * 4, dir * 6, dir * 8, '#e0d4bc', '#fff8e4', '#6c3830', '#a85840');
    part(c, p => cloth(p, { y0: 45, y1: 103, w0: 11, w1: 15, waist: 3, wind: dir * 2, phase: ph, base: '#f0e0b8', dark: '#c0a484', light: '#fffae4', hem: '#8c3c50' }));
    part(c, p => { cloth(p, { y0: 43, y1: 101, w0: 13, w1: 19, waist: 2, wind: dir * 2, phase: ph + 0.5, base: '#3c8068', dark: '#285848', light: '#74b898', hem: GOLD, folds: 4 }); onto(p, () => { for (let j = 0; j < 7; j++) for (let i = 0; i < 5; i++) { const x = 32 + i * 8 + (j % 2) * 4, y = 50 + j * 8; rect(p, '#e8d070', x, y, 1, 3); rect(p, '#e8d070', x - 1, y + 1, 3, 1); } }); cut(p, P(dir, [[3, 46], [8, 46], [12, 106], [2, 106]])); });
    part(c, p => { rect(p, '#8c3c50', 37, 64, 22, 5); rect(p, '#d07c88', 37, 64, 22, 1); });
    neck(c, skin, sh); face(c, dir, { skin, shade: sh, iris: '#3a2412', brow: '#22161a', lip: '#8c3834' });
    part(c, p => { blob(p, '#2c1c22', P(dir, [[-6, 27], [-3, 32], [2, 36], [7, 38], [14, 38], [14, 44], [10, 52], [2, 49], [-5, 39]])); onto(p, () => { for (const a of [0, 4, 8]) stroke(p, '#5c444c', P(dir, [[a, 40], [a + 2, 48]]), 1); }); }); stroke(c, '#2c1c22', P(dir, [[7, 35], [11, 34], [15, 35]]), 1); stroke(c, '#a84840', P(dir, [[10, 36], [13, 36]]), 1);
    part(c, p => { blob(p, '#f4f0e8', P(dir, [[-15, 20], [-16, 11], [-8, 4], [5, 2], [15, 8], [17, 17], [8, 19], [-2, 19]])); onto(p, () => { poly(p, '#b8b0bc', P(dir, [[-19, 0], [-9, 6], [-8, 23], [-19, 25]])); for (const [a, d] of [[7, 14], [3, 10], [-1, 6]]) stroke(p, '#a8a0b0', curve(P(dir, [[-14, a + 8], [2, d], [15, a + 6]])), 1); }); oval(p, '#3c8068', at(dir, 9), 10, 2, 2); });
    const x = far.hand[0] - dir * 2, y = far.hand[1];
    part(c, p => { poly(p, '#8c3c30', [[x - 8, y - 13], [x + 8, y - 15], [x + 9, y - 1], [x - 7, y + 1]]); onto(p, () => { rect(p, '#f4e8c8', x - 6, y - 12, 12, 11); for (let j = 0; j < 4; j++) rect(p, '#8c7468', x - 4, y - 10 + j * 2, 8, 1); }); });
    hand(c, far.hand[0], y, dir, 'open', farSkin(skin));
    const near = reach(c, dir, 'near', [18, 55 + Math.round(Math.sin(ph) * 1.2)], { col: '#3c8068', hi: '#8cc8a8', cuff: '#f0dca0', wide: 8 });
    part(c, p => stroke(p, '#e8d8b0', [[near.hand[0] + dir * 3, near.hand[1] + 2], [near.hand[0] - dir * 1, near.hand[1] - 12]], 2, 1));
    hand(c, near.hand[0], near.hand[1], dir, 'pinch', skin);
  },
  scholar(c, dir, ph) {         // a scholar of the north, no examination left to sit
    const skin = '#e4b088', sh = '#b48060';
    const far = reach(c, dir, 'far', [18, 63], { col: '#54749c', hi: '#8cacd0', cuff: '#1c2438', wide: 11 });
    leg(c, dir, dir * 3, dir * 4, dir * 5, '#e0dcd8', '#fff', '#2c2838', '#f4f0e8');
    robe(c, dir, ph, { base: '#84a4c4', collar: '#1c2438', sash: '#2c3c5c' });
    neck(c, skin, sh); face(c, dir, { skin, shade: sh, iris: '#3a2418', brow: '#22161c', lip: '#a84c40' }); mouth(c, dir, '#a84c40', -1);
    stroke(c, '#22161c', P(dir, [[8, 38], [10, 35], [14, 35], [15, 38]]), 1); part(c, p => blob(p, '#22161c', P(dir, [[10, 40], [13, 40], [12, 50], [11, 50]])));
    topknot(c, dir);
    part(c, p => { poly(p, '#2c2838', P(dir, [[-11, 18], [-10, 4], [10, 3], [13, 17], [0, 16]])); onto(p, () => { poly(p, '#1c1828', P(dir, [[-14, 2], [-3, 2], [-3, 20], [-14, 20]])); stroke(p, '#6c647c', P(dir, [[8, 5], [10, 15]]), 1); }); poly(p, '#2c2838', P(dir, [[-10, 14], [-15, 20], [-17, 38], [-13, 38], [-9, 22]])); });       // soft black scholar's cap
    part(c, p => { const x = at(dir, 14), y = 60; stroke(p, '#f4ecd8', P(dir, [[7, 69], [24, 53]]), 6); onto(p, () => { stroke(p, '#c8b490', P(dir, [[8, 71], [25, 55]]), 1); rect(p, '#8c2c38', x - 2, y - 4, 4, 8); }); });
    hand(c, far.hand[0] + dir * 2, far.hand[1] - 5, dir, 'grip', farSkin(skin));
    const near = reach(c, dir, 'near', [-1, 82], { col: '#84a4c4', hi: '#b4d0e8', cuff: '#1c2438', wide: 12 });
    hand(c, near.hand[0], near.hand[1], dir, 'hang', skin);
  },
  farmer(c, dir, ph) {          // a southerner, last in line, his hoe and his tax rice
    const skin = '#c88c60', sh = '#946044';
    const far = reach(c, dir, 'far', [25, 62], { col: '#7c6040', hi: '#b09468', wide: 6 });
    leg(c, dir, -dir * 5, -dir * 7, -dir * 9, '#8c7454', '#b09870', '#b88c50', '#e0c088'); leg(c, dir, dir * 5, dir * 7, dir * 9, '#98805c', '#bca47c', '#c89858', '#e0c088');
    part(c, p => { cloth(p, { y0: 45, y1: 88, w0: 12, w1: 14, waist: 2, wind: dir * 2, phase: ph, base: '#9c7c54', dark: '#6c5038', light: '#c4a47c', hem: '#6c5038', folds: 3 }); onto(p, () => { stroke(p, '#5c4430', P(dir, [[-4, 43], [1, 52], [9, 64]]), 3); stroke(p, '#5c4430', P(dir, [[8, 43], [5, 50], [2, 54]]), 3); rect(p, '#6c8494', at(dir, -6), 74, 6, 7); rect(p, '#e0d0b0', at(dir, -6), 74, 6, 1); rect(p, '#5c6c84', at(dir, 5), 80, 5, 5); }); });      // patched hemp
    part(c, p => { stroke(p, '#d8b878', [[36, 65], [60, 66]], 4); onto(p, () => { for (let x = 36; x < 61; x += 3) rect(p, '#8c6c3c', x, 63, 1, 6); }); });
    neck(c, skin, sh); face(c, dir, { skin, shade: sh, iris: '#3a2412', brow: '#2c1c1c', lip: '#9c4438' }); mouth(c, dir, '#9c4438', -1); for (const y of [24, 27]) rect(c, sh, at(dir, 3), y, 2, 1);
    topknot(c, dir);
    part(c, p => { poly(p, '#e0b868', P(dir, [[-21, 19], [-1, 2], [4, 2], [23, 18], [1, 22]])); onto(p, () => { poly(p, '#a87c40', P(dir, [[-24, 20], [-1, 1], [-4, 24]])); for (let i = -4; i <= 4; i++) stroke(p, '#8c6434', P(dir, [[1.5, 2], [i * 5, 22]]), 1); for (const k of [8, 14]) stroke(p, '#c89c54', P(dir, [[-k * 1.4, k + 1], [k * 1.4 + 2, k]]), 1); }); });
    const hx = far.hand[0]; part(c, p => { stroke(p, '#8c5c34', [[hx, 6], [hx, 112]], 3); onto(p, () => rect(p, '#c89058', hx - 1, 6, 1, 106)); }); part(c, p => { poly(p, '#848c9c', [[hx - 2, 6], [hx - 2, 11], [hx - dir * 12, 18], [hx - dir * 14, 12]]); onto(p, () => stroke(p, '#d8e0ec', [[hx - dir * 12, 17], [hx - dir * 14, 12]], 2)); });
    hand(c, hx, far.hand[1], dir, 'fist', farSkin(skin));
    part(c, p => { const x = at(dir, -9); blob(p, '#d8c49c', [[x - 8, 50], [x - 4, 41], [x + 7, 41], [x + 9, 52], [x + 6, 64], [x - 7, 64]]); onto(p, () => { poly(p, '#9c8464', [[x - 12, 40], [x - 3, 40], [x - 4, 68], [x - 12, 68]]); stroke(p, '#8c3c30', [[x - 3, 48], [x + 4, 48]], 1); stroke(p, '#8c3c30', [[x, 45], [x, 56]], 1); }); rect(p, '#8c6c3c', x - 2, 40, 6, 2); });       // a sack of tax rice on his back
    part(c, p => stroke(p, '#8c6c3c', P(dir, [[-6, 45], [4, 54], [10, 64]]), 2));                  // and the rope that carries it
    const near = reach(c, dir, 'near', [-1, 82], { col: '#9c7c54', hi: '#c4a47c', wide: 6 });
    hand(c, near.hand[0], near.hand[1], dir, 'hang', skin);
  },

  // Empress Chabi, in the red boqta of a Mongol queen, a Buddhist rosary in her hand
  chabi(c, dir, ph) {
    const skin = '#e8b48c', sh = '#b88464', red = '#c83c3c';
    const far = reach(c, dir, 'far', [12, 81], { col: '#982c38', hi: '#e08070', cuff: GOLD, wide: 10 });
    leg(c, dir, dir * 3, dir * 4, dir * 5, '#7c2434', '#a84850', '#3a2028', GOLD);
    part(c, p => cloth(p, { y0: 45, y1: 109, w0: 12, w1: 21, waist: 1, wind: dir * 2, phase: ph, base: red, dark: '#8c2438', light: '#ec7c6c', hem: GOLD, trim: '#2c7c74', folds: 6 }));
    part(c, p => { blob(p, '#f0c860', P(dir, [[-13, 47], [-4, 42], [6, 43], [13, 48], [9, 56], [0, 60], [-10, 56]])); onto(p, () => { stroke(p, '#8c2438', curve(P(dir, [[-13, 54], [0, 58], [13, 52]])), 2); for (let i = 0; i < 5; i++) rect(p, '#2c7c74', at(dir, -8 + i * 4), 49 + (i % 2) * 3, 2, 2); }); });
    neck(c, skin, sh); for (let i = 0; i < 6; i++) rect(c, '#fff4e0', 42 + i * 2, 45 + Math.round(Math.sin(i / 5 * Math.PI) * 3), 2, 2);
    face(c, dir, { skin, shade: sh, iris: '#4a3018', brow: '#2c1a1c', lip: '#c03c40', lash: true }); mouth(c, dir, '#a82c38', 1);
    part(c, p => { blob(p, '#22161e', P(dir, [[-12, 34], [-13, 18], [-2, 11], [10, 13], [12, 19], [5, 18], [0, 24], [-3, 32], [-7, 37]])); onto(p, () => stroke(p, '#54404c', P(dir, [[-8, 17], [0, 14], [8, 15]]), 1)); });
    part(c, p => { blob(p, red, P(dir, [[-4, 20], [-11, 17], [-15, 30], [-18, 50], [-14, 62], [-9, 58], [-8, 44], [-5, 34]])); onto(p, () => { poly(p, '#8c2438', P(dir, [[-20, 16], [-13, 18], [-14, 64], [-20, 64]])); stroke(p, GOLD, P(dir, [[-18, 58], [-8, 55]]), 2); }); });
    for (const k of [0, 1]) for (let i = 0; i < 5; i++) rect(c, (i + k) % 3 ? '#fff4e0' : '#2c8c84', at(dir, -4 + k * 2), 30 + i * 3, 1, 2);
    hand(c, far.hand[0], far.hand[1], dir, 'hang', farSkin(skin));
    const near = reach(c, dir, 'near', [-1, 82], { col: red, hi: '#f09484', cuff: GOLD, wide: 11 });
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; rect(c, i % 5 ? '#8c5428' : GOLD, near.hand[0] + Math.cos(a) * 4 - 1, near.hand[1] + 9 + Math.sin(a) * 7, 2, 2); }
    hand(c, near.hand[0], near.hand[1], dir, 'hang', skin);
  },

  // a lady of the household in undyed mourning cloth, a bowl of incense in her hands
  mourner(c, dir, ph) {
    const skin = '#f0c09c', sh = '#c0907c', w = '#e8e4ec';
    const far = reach(c, dir, 'far', [24, 60], { col: '#b4b0c4', hi: '#f4f0f8', wide: 10 });
    leg(c, dir, dir * 3, dir * 4, dir * 5, '#b8b4c4', '#e0dce8', '#8c849c', '#e8e4ec');
    robe(c, dir, ph, { base: w, collar: '#b0a8c0', hem: '#c4bcd0', sash: '#a8a0b8', y1: 108, w1: 19 });
    neck(c, skin, sh); face(c, dir, { skin, shade: sh, iris: '#3a2418', brow: '#3c2c34', lip: '#b8505c', lash: true }); mouth(c, dir, '#a8404c', -1);
    part(c, p => { blob(p, '#2c2028', P(dir, [[-11, 42], [-14, 26], [-12, 14], [-2, 8], [9, 10], [13, 18], [6, 16], [1, 21], [-2, 30], [-5, 40]])); onto(p, () => { stroke(p, '#64505c', P(dir, [[-8, 15], [0, 11], [7, 13]]), 2, 1); }); oval(p, '#2c2028', at(dir, -6), 8, 7, 5.5); });
    part(c, p => { stroke(p, w, P(dir, [[-14, 18], [0, 13], [13, 16]]), 2); poly(p, w, P(dir, [[-13, 17], [-17, 20], [-19 - Math.sin(ph), 42], [-15 - Math.sin(ph), 43], [-11, 22]])); });                    // white band, its ends loose
    const x = far.hand[0] - dir * 3, y = far.hand[1];
    part(c, p => { blob(p, '#8c9c84', [[x - 8, y - 9], [x + 8, y - 9], [x + 6, y - 2], [x, y - 1], [x - 6, y - 2]]); onto(p, () => { rect(p, '#54604c', x - 8, y - 9, 16, 2); rect(p, '#c4d4b4', x - 6, y - 6, 3, 2); }); }); for (const d of [-3, 0, 3]) { rect(c, '#a83c34', x + d, y - 18, 1, 9); rect(c, '#ffb050', x + d, y - 19, 1, 1); }
    hand(c, far.hand[0], y, dir, 'open', farSkin(skin));
    const near = reach(c, dir, 'near', [14, 60], { col: w, hi: '#ffffff', dark: '#a8a0b8', wide: 11 });
    hand(c, near.hand[0], near.hand[1], dir, 'open', skin);
  },

  // a Tibetan lama of the court, maroon and saffron, turning a prayer wheel
  lama(c, dir, ph) {
    const skin = '#b87c54', sh = '#845440', red = '#8c2c34';
    const far = reach(c, dir, 'far', [25, 54], { col: '#d89c3c', hi: '#f0c468', wide: 6 });
    leg(c, dir, dir * 3, dir * 4, dir * 5, '#5c1c28', '#8c2c34', '#a84c2c', '#e8bc48');
    part(c, p => cloth(p, { y0: 45, y1: 107, w0: 12, w1: 17, waist: 2, wind: dir * 2, phase: ph, base: red, dark: '#5c1c2c', light: '#c05450', hem: '#d89c3c', folds: 5 }));
    part(c, p => { poly(p, '#e0a440', P(dir, [[-4, 43], [8, 43], [14, 50], [9, 66], [0, 66]])); onto(p, () => stroke(p, '#a86c24', P(dir, [[2, 44], [3, 66]]), 1)); });
    part(c, p => { poly(p, '#a8343c', P(dir, [[-14, 48], [-6, 42], [3, 47], [13, 62], [12, 72], [2, 64], [-6, 60], [-15, 70]])); onto(p, () => { stroke(p, '#d86860', P(dir, [[-7, 45], [3, 52], [11, 64]]), 2, 1); stroke(p, '#5c1c2c', P(dir, [[-10, 52], [0, 58], [10, 69]]), 1); }); });        // shawl over one shoulder
    neck(c, skin, sh); face(c, dir, { skin, shade: sh, iris: '#3a2412', brow: '#4c3c3c', lip: '#9c4438' }); mouth(c, dir, '#8c3c34', 0); for (const y of [25, 28]) rect(c, sh, at(dir, 3), y, 2, 1);
    part(c, p => { blob(p, '#a8704c', P(dir, [[-9, 30], [-11, 20], [-4, 12], [8, 12], [13, 20], [4, 19], [-2, 24], [-4, 32]])); });
    part(c, p => { blob(p, '#c83c34', P(dir, [[-13, 21], [-15, 12], [-9, 4], [2, 2], [8, 6], [14, 14], [14, 20], [0, 18]])); onto(p, () => { poly(p, '#8c2430', P(dir, [[-18, 2], [-8, 4], [-8, 24], [-18, 24]])); stroke(p, '#f0806c', P(dir, [[0, 5], [8, 10]]), 2, 1); stroke(p, GOLD, curve(P(dir, [[-14, 20], [1, 17], [15, 19]])), 2); }); poly(p, '#c83c34', P(dir, [[-10, 18], [-15, 22], [-16, 40], [-11, 40], [-8, 24]])); });         // red hat of the Sakya school
    const hx = far.hand[0], hy = far.hand[1], s = Math.cos(ph);
    part(c, p => { stroke(p, '#8c5c34', [[hx, hy + 10], [hx, hy - 10]], 3); rect(p, GOLD, hx - 5, hy - 22, 11, 12); rect(p, '#f4d878', hx - 6, hy - 24, 13, 2); rect(p, '#f4d878', hx - 6, hy - 11, 13, 2); rect(p, '#c83c34', hx - 1, hy - 28, 3, 4); onto(p, () => { for (let i = 0; i < 3; i++) rect(p, '#a86c24', hx - 4 + ((i * 4 + Math.round(ph * 2)) % 11), hy - 20, 1, 8); }); });
    part(c, p => { stroke(p, '#a86c24', [[hx, hy - 16], [hx + s * 11, hy - 14 + Math.abs(s)]], 1); oval(p, GOLD, hx + s * 12, hy - 13, 2, 2); });
    hand(c, hx, hy, dir, 'fist', farSkin(skin));
    const near = reach(c, dir, 'near', [-1, 82], { col: red, hi: '#c86460', wide: 10 });
    for (let i = 0; i < 8; i++) rect(c, i % 4 ? '#8c5c34' : '#2c8c84', near.hand[0] - 3 + Math.abs(4 - i), near.hand[1] + 2 + i * 2, 2, 2);
    hand(c, near.hand[0], near.hand[1], dir, 'hang', skin);
  },

  // Empress Ma, peasant born, in phoenix crown and red court dress
  empress(c, dir, ph) {
    const skin = '#f0c098', sh = '#c08c6c', red = '#b82c34';
    const far = reach(c, dir, 'far', [12, 81], { col: '#8c2030', hi: '#e07068', cuff: '#2c4c8c', wide: 12 });
    leg(c, dir, dir * 3, dir * 4, dir * 5, '#2c4c7c', '#5c7cac', '#8c2434', GOLD);
    robe(c, dir, ph, { base: red, collar: '#2c4c8c', hem: '#2c4c8c', y1: 109, w1: 20, folds: 6 });
    part(c, p => { poly(p, '#2c4c8c', P(dir, [[-2, 62], [7, 62], [9 + Math.sin(ph), 104], [-3 + Math.sin(ph), 104]])); onto(p, () => { for (let j = 0; j < 5; j++) { const y = 70 + j * 8; oval(p, GOLD, at(dir, 3), y, 2.4, 2.4); rect(p, '#2c4c8c', at(dir, 3) - 1, y - 1, 2, 2); } }); }); part(c, p => { rect(p, '#e8e0c8', 37, 62, 22, 4); rect(p, '#8cc8a8', 41, 62, 4, 4); rect(p, '#8cc8a8', 51, 62, 4, 4); });
    part(c, p => { stroke(p, '#e8bc48', P(dir, [[-8, 44], [-4, 60], [-3, 88]]), 4); stroke(p, '#e8bc48', P(dir, [[8, 44], [10, 60], [12, 88]]), 4); onto(p, () => { for (let y = 48; y < 88; y += 6) { rect(p, RED, at(dir, -5), y, 2, 2); rect(p, RED, at(dir, 10), y, 2, 2); } }); });      // embroidered stole
    neck(c, skin, sh); face(c, dir, { skin, shade: sh, iris: '#3a2418', brow: '#2c1a1c', lip: '#c83c44', lash: true }); mouth(c, dir, '#b03040', 1);
    part(c, p => { blob(p, '#22161e', P(dir, [[-11, 40], [-14, 26], [-12, 14], [-2, 10], [10, 12], [13, 19], [6, 17], [1, 22], [-2, 32], [-6, 40]])); onto(p, () => stroke(p, '#5c4450', P(dir, [[-9, 18], [0, 14], [8, 15]]), 1)); });
    part(c, p => { blob(p, '#2c5c9c', P(dir, [[-13, 17], [-13, 7], [-5, 2], [6, 2], [13, 7], [14, 16], [0, 14]])); onto(p, () => { for (let i = 0; i < 12; i++) { const x = at(dir, -11 + (i * 5) % 24), y = 5 + (i * 3) % 10; oval(p, i % 3 ? '#fff4e4' : '#e04c4c', x, y, 1.5, 1.5); } stroke(p, GOLD, curve(P(dir, [[-14, 16], [0, 13], [15, 15]])), 3); }); });
    for (const a of [-12, 13]) for (let i = 0; i < 5; i++) rect(c, i % 2 ? GOLD : '#fff4e4', at(dir, a) + Math.round(Math.sin(ph - i * 0.5) * 0.7), 18 + i * 3, 2, 2);
    hand(c, far.hand[0], far.hand[1], dir, 'hang', farSkin(skin));
    const near = reach(c, dir, 'near', [-1, 82], { col: red, hi: '#e87870', cuff: '#2c4c8c', wide: 13 });
    hand(c, near.hand[0], near.hand[1], dir, 'hang', skin);
  },

  // a soldier of the Red Turbans who marched with him all the way, the new flag in hand
  redturban(c, dir, ph) {
    const skin = '#c48c60', sh = '#905c44';
    const far = reach(c, dir, 'far', [27, 62], { col: '#2c4464', hi: '#5c7ca4', cuff: '#8c5434' });
    leg(c, dir, -dir * 6, -dir * 8, -dir * 10, '#d0c4ac', '#f0e8d4', '#2c2430', '#8c8094'); leg(c, dir, dir * 6, dir * 9, dir * 11, '#d8ccb4', '#f8f0dc', '#383040', '#8c8094');
    part(c, p => cloth(p, { y0: 62, y1: 92, w0: 12, w1: 15, wind: dir * 2, phase: ph, base: '#3c5c84', dark: '#283c5c', light: '#7494bc', hem: '#b82c34', folds: 4 }));
    torso(c, '#3c5c84', '#283c5c', dir);
    part(c, p => { poly(p, '#8c5434', [[37, 46], [44, 43], [53, 43], [59, 46], [58, 78], [38, 78]]); onto(p, () => { for (let y = 46; y < 78; y += 6) for (let x = 37 + (y % 4); x < 60; x += 5) { rect(p, '#e8bc78', x, y, 2, 2); } for (let y = 50; y < 78; y += 6) rect(p, '#5c3424', 36, y, 24, 1); smear(p, 0.3, () => poly(p, '#1c1030', P(dir, [[-13, 40], [-4, 40], [-4, 80], [-13, 80]]))); }); }); part(c, p => { rect(p, '#b82c34', 36, 63, 24, 4); rect(p, '#f07868', 36, 63, 24, 1); });
    neck(c, skin, sh); face(c, dir, { skin, shade: sh, iris: '#3a2412', brow: '#22161a', lip: '#9c4438' }); part(c, p => blob(p, '#22161a', P(dir, [[-5, 30], [-1, 35], [6, 38], [13, 39], [10, 43], [2, 42], [-5, 37]]))); mouth(c, dir, '#8c3430', 1);
    part(c, p => { blob(p, '#c83038', P(dir, [[-14, 23], [-13, 12], [-5, 6], [6, 6], [13, 11], [14, 18], [5, 17], [-2, 20], [-6, 28]])); onto(p, () => { poly(p, '#8c1c30', P(dir, [[-18, 6], [-8, 8], [-8, 28], [-18, 28]])); stroke(p, '#f07868', curve(P(dir, [[-8, 11], [2, 8], [11, 13]])), 1); stroke(p, '#8c1c30', curve(P(dir, [[-12, 17], [2, 12], [13, 16]])), 1); }); const s = Math.sin(ph) * 1.5; poly(p, '#c83038', P(dir, [[-12, 18], [-18, 20], [-25 + s, 30], [-21 + s, 33], [-12, 25]])); oval(p, '#c83038', at(dir, -13), 20, 3, 3); });
    const hx = far.hand[0]; part(c, p => { stroke(p, '#8c5c34', [[hx, 0], [hx, 112]], 3); onto(p, () => rect(p, '#c89058', hx - 1, 0, 1, 112)); });
    hand(c, hx, far.hand[1], dir, 'fist', farSkin(skin));
    part(c, p => { stroke(p, '#4c2c28', P(dir, [[6, 69], [-8, 78], [-19, 90]]), 4, 4); stroke(p, GOLD, P(dir, [[2, 69], [6, 75]]), 2); });
    const near = reach(c, dir, 'near', [-1, 82], { col: '#3c5c84', hi: '#84a4cc', cuff: '#8c5434' });
    hand(c, near.hand[0], near.hand[1], dir, 'hang', skin);
  },

  // a farm wife with the first harvest from land that is hers, free of tax
  reaper(c, dir, ph) {
    const skin = '#dca478', sh = '#a87050';
    const far = reach(c, dir, 'far', [22, 70], { col: '#64845c', hi: '#9cbc8c', wide: 7 });
    leg(c, dir, -dir * 4, -dir * 5, -dir * 7, '#5c6c8c', '#8494b4', '#4c3834', '#d8ccb4'); leg(c, dir, dir * 4, dir * 6, dir * 8, '#647494', '#8c9cbc', '#54403c', '#d8ccb4');
    part(c, p => cloth(p, { y0: 60, y1: 99, w0: 11, w1: 16, wind: dir * 2, phase: ph, base: '#647cac', dark: '#445888', light: '#94accc', hem: '#f0e4c8', folds: 4 }));
    robe(c, dir, ph, { base: '#7ca06c', collar: '#f0e4c8', hem: '#547850', sash: '#c86c3c', y1: 80, w1: 14, folds: 3 });
    neck(c, skin, sh); face(c, dir, { skin, shade: sh, iris: '#3a2412', brow: '#2c1c1c', lip: '#b84840', lash: true }); mouth(c, dir, '#a03c38', 1);
    part(c, p => { blob(p, '#22161c', P(dir, [[-10, 36], [-13, 22], [-6, 12], [6, 11], [12, 18], [5, 18], [0, 23], [-3, 32]])); oval(p, '#22161c', at(dir, -10), 34, 5, 6); });
    part(c, p => { blob(p, '#e8dcc4', P(dir, [[-13, 26], [-13, 14], [-5, 7], [6, 7], [13, 14], [5, 14], [-2, 18], [-6, 27]])); onto(p, () => { poly(p, '#b09c94', P(dir, [[-16, 8], [-8, 10], [-8, 30], [-16, 30]])); for (let i = 0; i < 6; i++) rect(p, '#647cac', at(dir, -8 + i * 3), 12 + (i % 2) * 4, 2, 2); }); poly(p, '#e8dcc4', P(dir, [[-11, 22], [-16, 26], [-16, 36], [-11, 32]])); });     // printed kerchief
    const sw = Math.sin(ph) * 1.2, stalk = (p, i, w, col) => { const a = i / 9; stroke(p, col, curve(P(dir, [[24 - a * 13, 92 - Math.abs(a - 0.5) * 5], [17, 66], [15 + a * 10 + sw * 0.5, 51 + a * 2], [17 + a * 16 + sw, 42 + a * 8], [20 + a * 19 + sw, 47 + a * 13]])), w); };
    part(c, p => { for (let i = 0; i < 10; i++) stalk(p, i, 1, i % 2 ? '#c8983c' : '#ecc860'); });          // a sheaf of ripe rice: stalks tied at the waist, the heavy heads bowing over
    for (let i = 0; i < 10; i += 1.5) part(c, p => { const a = i / 9; for (let k = 0; k < 5; k++) { const q = k / 4; oval(p, k % 2 ? '#ffe08c' : '#e0a838', at(dir, 17.5 + a * 16.5 + sw + q * (2.5 + a * 2)), 42 + a * 8 + q * (4 + a * 6), 1.5, 1.8); } });
    part(c, p => { stroke(p, '#b83c34', P(dir, [[13, 65], [21, 66]]), 3); stroke(p, '#b83c34', P(dir, [[20, 66], [23, 72]]), 1); });
    hand(c, far.hand[0], far.hand[1], dir, 'grip', farSkin(skin));
    const near = reach(c, dir, 'near', [15, 72], { col: '#7ca06c', hi: '#b0d09c', cuff: '#f0e4c8', wide: 7 });
    hand(c, near.hand[0], near.hand[1], dir, 'grip', skin);
  }
};

// What stands above the head line.
function flag(g, x, ph, dir, col, paint) {
  stroke(g, '#8c5c34', [[x, 2], [x, LIFT + 1]], 3); oval(g, GOLD, x, 3, 2.4, 2.4);
  const yy = k => 5 + Math.round(Math.sin(ph * 2 - k * 0.45) * 1.6 * Math.min(1, k / 6));
  for (let k = 0; k < 25; k++) { const X = x - dir * (2 + k), s = Math.sin(ph * 2 - k * 0.45); rect(g, s > 0.3 ? lt(col, 0.2) : s < -0.4 ? dk(col, 0.3) : col, X, yy(k), 1, 24 - (k > 18 ? Math.abs(12 - (k % 2 ? 4 : 0)) * 0 : 0)); if (k > 22 || k < 1) rect(g, GOLD, X, yy(k), 1, 24); rect(g, GOLD, X, yy(k), 1, 1); rect(g, GOLD, X, yy(k) + 23, 1, 1); paint && paint(g, X, yy(k), k); }
}
// The character for "bright", sun beside moon, in little strokes, read the same from either side.
const MING = ['.......####', '####...#..#', '#..#...#..#', '#..#...####', '####...#..#', '#..#...####', '#..#...#..#', '####..#...#', '.....#..###'];
const CROWN = {
  bearer: (c, dir, ph) => tall(c, g => {
    const x = at(dir, 27); stroke(g, '#7c5230', [[x, 10], [x, LIFT + 1]], 3); poly(g, '#dce6f4', [[x - 3, 10], [x, 0], [x + 4, 10]]); rect(g, GOLD, x - 8, 10, 17, 3);
    for (let i = -7; i <= 7; i++) stroke(g, i % 3 ? '#f0ece4' : '#b8b0b8', curve([[x + i, 13], [x + i * 1.2 - dir * 4 + Math.sin(ph + i * 0.3) * 1.5, 22], [x + i * 1.1 - dir * 9 + Math.sin(ph - 1 + i * 0.3) * 2.6, 32 - Math.abs(i) * 0.5]]), 2, 1);       // nine white tails
  }),
  samurai: (c, dir, ph) => tall(c, g => {
    const x = at(dir, 27); stroke(g, '#8c2c30', [[x, 22], [x, LIFT + 1]], 3); rect(g, GOLD, x - 3, 20, 7, 3); poly(g, '#dce6f4', curve([[x - 2, 20], [x - 1, 8], [x - dir * 7, 0], [x + dir * 2, 4], [x + dir * 4, 14], [x + 2, 20]], true)); onto(g, () => stroke(g, '#94a0b8', curve([[x, 20], [x + dir, 10], [x - dir * 4, 2]]), 1));
    for (const d of [-1, 1]) poly(g, GOLD, curve([[at(dir, 8), 50], [at(dir, 8 + d * 5), 42], [at(dir, 8 + d * 9), 30], [at(dir, 8 + d * 5), 36], [at(dir, 8 + d * 1), 46]], true)); oval(g, GOLD, at(dir, 8), 50, 3, 3); void ph;
  }),
  chabi: (c, dir, ph) => tall(c, g => {
    const X = v => 48 + dir * v, sw = Math.sin(ph) * 0.8;
    poly(g, '#c83c3c', curve([[X(-9), 50], [X(-9), 30], [X(-12), 13], [X(8), 12], [X(7), 30], [X(8), 49]], true, 5));
    onto(g, () => { poly(g, '#8c2438', [[X(-15), 8], [X(-5), 8], [X(-4), 54], [X(-15), 54]]); stroke(g, '#f09080', [[X(4), 16], [X(4), 44]], 1); for (let j = 0; j < 4; j++) { const y = 20 + j * 7; poly(g, GOLD, [[X(0), y - 3], [X(3), y], [X(0), y + 3], [X(-3), y]]); rect(g, '#2c8c84', X(0) - 1, y - 1, 2, 2); } });
    poly(g, GOLD, [[X(-15), 13], [X(11), 11], [X(10), 6], [X(-14), 7]]); for (let i = -11; i < 10; i += 5) rect(g, '#fff4e4', X(i), 9, 2, 2);
    for (const k of [0, 1, 2]) stroke(g, ['#4c9c94', '#7cc4b4', '#2c7c74'][k], curve([[X(-2), 7], [X(-4 - k * 2 + sw), 3 - k * 0.5], [X(-9 - k * 2 + sw), 2 + k]]), 2, 1);
    stroke(g, GOLD, curve([[X(-12), 51], [X(0), 47], [X(12), 49]]), 3); for (let i = -10; i < 12; i += 4) rect(g, '#fff4e0', X(i), 49, 1, 2);
  }),
  empress: (c, dir, ph) => tall(c, g => {
    for (const a of [-6, 6]) { const x = 48 + dir * a, t = Math.sin(ph + a) * 1.2; stroke(g, GOLD, curve([[x, 38], [x + a * 0.5, 30], [x + a * 1.2 + t, 26]]), 2); poly(g, GOLD, curve([[x - 3, 37], [x - 8, 30 + t], [x - 1, 33], [x + 8, 29 + t], [x + 4, 37]], true)); rect(g, '#e04c4c', x + a * 1.2 + t, 28, 1, 2); }
    oval(g, '#fff4e4', 48, 34, 2.4, 2.4);
  }),
  redturban: (c, dir, ph) => tall(c, g => flag(g, at(dir, 27), ph, dir, '#b82c34', (p, X, y, k) => { if (k >= 7 && k < 18) { const col = dir > 0 ? 17 - k : k - 7; for (let j = 0; j < 9; j++) if (MING[j][col] === '#') rect(p, '#f8e0a0', X, y + 5 + j + (j > 4 ? 1 : 0), 1, 1 + (j === 4 ? 1 : 0)); } }))
};

export const person4 = (A, who, dir, fr, v = 0, light = '#ffe0a0', from) => A.bake(`c4_${who}${dir}${v}_${light.slice(1)}_${fr}`, HERO_W, HERO_H + LIFT, c => paintPerson(c, WHO, CROWN, who, dir, fr, v, light, from));

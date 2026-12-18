// The people of chapter 5: three close-ups (the caliph, the Buyid leader and
// Hulegu) and everyone who stands or rides in its shots. Faces come from
// ch3people.js, bodies from the hero kit. Original art, painted in code.

import { rect, poly, oval, blob, curve, stroke, onto, mix } from '../core/anime.js';
import { INK } from './kit.js';
import { HERO_W, HERO_H, part, cloth } from './heroes.js';
import { layer } from './ch2cityfolk.js';
import { dk, lt, smear, sheet, visage, strands, restArm, pelt, lamellar, CLOUDS, LIFT, spearTip, tall, paintPerson } from './ch3people.js';
import { dress, hairdo, beard, hat96, PD, CX, handAt } from './ch1people.js';
import { paintHorse, horseBob, SADDLE } from './ch2parts.js';

const GOLD = '#e8bc48', PALE = '#fff0b0';

// ---------------------------------------------------------------- close-ups, 184 x 228, painted facing right

// A band of woven gold: lozenges between lines. Only a pattern, never letters.
const goldBand = (c, pts, w, col) => {
  const p = curve(pts); stroke(c, dk(GOLD, 0.45), p, w + 2); stroke(c, GOLD, p, w); stroke(c, col, p, w - 4);
  for (let i = 2; i < p.length; i += 4) { const [x, y] = p[i]; stroke(c, GOLD, [[x - 3, y], [x, y - 3], [x + 3, y], [x, y + 3], [x - 3, y]], 1); rect(c, PALE, x, y, 1, 1); }
};

// The caliph who built Baghdad: a lean man in Abbasid black, a thin beard going grey.
export function paintCaliph(c, blink, sway) {
  const robe = '#2c2838', skin = '#b98358', hair = '#2a1c20';
  sheet(c, g => {
    poly(g, robe, curve([[4, 228], [12, 164], [40, 132], [76, 115], [112, 115], [144, 127], [168, 158], [176, 228]], true));
    onto(g, () => {
      // silk woven black on black, catching the gold light
      for (let y = 134, j = 0; y < 228; y += 17, j++) for (let x = 14 + (j % 2) * 11; x < 182; x += 22) { stroke(g, '#4c4460', curve([[x, y - 7], [x + 6, y], [x, y + 7], [x - 6, y], [x, y - 7]]), 1); rect(g, '#6c5c74', x - 1, y - 1, 2, 2); }
      smear(g, 0.5, () => { poly(g, '#100c1c', [[0, 130], [32, 126], [24, 170], [30, 228], [0, 228]]); poly(g, '#100c1c', curve([[66, 140], [80, 152], [78, 190], [86, 228], [60, 228], [64, 180]], true)); });
      stroke(g, '#8c6c58', curve([[128, 121], [152, 136], [166, 164], [172, 228]]), 3, 1);
      poly(g, '#f2e8d8', curve([[82, 118], [94, 150], [104, 228], [124, 228], [118, 150], [112, 118]], true, 5));                  // a white shirt shows down the front
      stroke(g, '#c8b4a4', curve([[98, 138], [106, 170], [110, 228]]), 2); stroke(g, '#ffffff', curve([[106, 136], [113, 170], [117, 228]]), 1);
    });
  });
  onto(c, () => { goldBand(c, [[76, 119], [88, 150], [96, 190], [98, 228]], 11, '#5c1c2c'); goldBand(c, [[114, 117], [124, 150], [131, 190], [132, 228]], 11, '#5c1c2c'); });
  restArm(c, robe, { hi: '#6c6080', seam: '#0c0814' });
  onto(c, () => goldBand(c, [[10, 160], [26, 169], [44, 171], [62, 163]], 13, '#5c1c2c'));
  visage(c, blink, {
    skin, chin: 6, jaw: -2, age: 2, nose: { top: 60, ridge: 120, mid: 126, out: 132, y: 86, w: 0 }, eye: { open: 2.4, iris: '#3c2414', look: 2 }, browCol: hair, browW: 3, mouth: 'smile',
    brow: [[[78, 60], [86, 55], [94, 56], [101, 61]], [[108, 60], [114, 55], [121, 57]]],
    beard: g => {
      blob(g, hair, [[66, 68], [71, 72], [75, 86], [83, 99], [92, 106], [101, 108], [112, 107], [121, 101], [121, 110], [116, 122], [111, 134], [106, 140], [99, 133], [88, 120], [76, 106], [67, 88]]);
      strands(g, Array.from({ length: 12 }, (_, i) => [[72 + i * 4, 96 + Math.min(10, i * 2)], [78 + i * 3.4, 108 + i], [90 + i * 1.8, 128 + i * 0.5]]), ['#8c8088', '#140c12', '#54444c']);
    },
    stache: g => { stroke(g, hair, curve([[107, 95], [100, 96], [94, 100], [90, 107]]), 4, 2); stroke(g, hair, curve([[109, 95], [116, 96], [121, 100], [122, 106]]), 3, 2); stroke(g, '#8c8088', curve([[105, 94], [99, 96], [94, 100]]), 1); }
  });
  sheet(c, g => {            // the long black end of the turban lies down his back
    poly(g, '#3a3448', curve([[60, 50], [52, 72], [46 - sway, 104], [42 - sway, 136], [57 - sway, 141], [63, 106], [67, 64]], true));
    onto(g, () => { stroke(g, '#1c1828', curve([[62, 58], [56, 92], [51 - sway, 136]]), 3); stroke(g, '#6c6484', curve([[56, 66], [49, 100], [46 - sway, 132]]), 1); stroke(g, GOLD, [[40 - sway, 129], [60 - sway, 134]], 3); });
  });
  sheet(c, g => {            // a tall pointed cap of the court, wound with black silk
    poly(g, '#5c1c2c', curve([[72, 40], [74, 20], [84, 5], [96, 0], [108, 6], [116, 20], [118, 40]], true, 5));
    onto(g, () => { poly(g, '#2c0c1c', [[60, 0], [86, 0], [80, 44], [60, 44]]); stroke(g, '#b05060', curve([[100, 4], [108, 14], [112, 30]]), 2, 1); for (const x of [84, 96, 108]) stroke(g, GOLD, curve([[96, 1], [x, 14], [x + (x - 96) * 0.4, 40]]), 1); });
    blob(g, '#3a3448', [[54, 55], [52, 40], [62, 28], [82, 22], [106, 22], [124, 30], [131, 42], [129, 56], [112, 50], [92, 47], [72, 49]]);
    onto(g, () => {
      poly(g, '#1c1828', [[44, 16], [68, 20], [63, 40], [70, 62], [44, 62]]);
      const fold = pts => { stroke(g, '#181422', curve(pts.map(([x, y]) => [x, y + 1])), 2); stroke(g, '#7c7494', curve(pts.map(([x, y]) => [x, y - 2])), 1); };
      fold([[54, 50], [76, 38], [100, 33], [130, 40]]); fold([[56, 42], [78, 30], [104, 26], [126, 32]]); fold([[60, 30], [84, 38], [108, 47], [130, 56]]); fold([[78, 23], [100, 31], [120, 42], [131, 50]]);
      stroke(g, GOLD, curve([[53, 54], [74, 47], [94, 45], [114, 48], [130, 55]]), 2);
    });
    oval(g, GOLD, 108, 38, 5, 6); oval(g, '#2c9c84', 108, 38, 3, 4); rect(g, '#e8fff4', 106, 35, 2, 2);
  });
}

// The Buyid leader, a young soldier from the Persian highlands: russet curls to the
// shoulder, crimson silk with pearl rings, a gilt crown over a felt cap.
export function paintBuyid(c, blink, sway) {
  const robe = '#a02c34', skin = '#dca274', hair = '#6c3420', lit = '#b4643c', deep = '#3c1a18';
  const curl = (g, pts) => { blob(g, hair, pts); };
  sheet(c, g => {            // hair behind the neck
    curl(g, [[60, 48], [52, 66], [48, 90], [46 - sway, 112], [50 - sway, 130], [64 - sway, 138], [80, 132], [84, 110], [78, 80]]);
    strands(g, [[[58, 60], [52, 88], [54 - sway, 130]], [[64, 66], [60, 96], [62 - sway, 134]], [[70, 70], [68, 100], [70 - sway, 134]], [[76, 86], [74, 112], [78, 130]]], [lit, deep]);
  });
  sheet(c, g => {
    poly(g, robe, curve([[0, 228], [8, 160], [36, 130], [74, 115], [114, 115], [150, 126], [176, 158], [182, 228]], true));
    onto(g, () => {
      for (let y = 142, j = 0; y < 240; y += 25, j++) for (let x = 8 + (j % 2) * 16; x < 190; x += 32) {          // rings of pearls, a bird of gold in each
        oval(g, '#6c1828', x, y, 12, 12); for (let i = 0; i < 12; i++) { const a = i / 6 * Math.PI; oval(g, '#f4e4c8', x + Math.cos(a) * 10, y + Math.sin(a) * 10, 1.5, 1.5); }
        blob(g, GOLD, [[x - 5, y + 1], [x - 2, y - 3], [x + 3, y - 2], [x + 6, y - 5], [x + 5, y + 1], [x + 1, y + 4], [x - 3, y + 4]]); stroke(g, GOLD, [[x - 1, y + 4], [x - 1, y + 6]], 1); rect(g, '#6c1828', x + 4, y - 3, 1, 1);
      }
      smear(g, 0.5, () => { poly(g, '#34082c', [[0, 126], [30, 124], [22, 170], [28, 228], [0, 228]]); poly(g, '#34082c', curve([[66, 140], [80, 152], [78, 190], [84, 228], [60, 228], [64, 180]], true)); });
      stroke(g, '#e87860', curve([[130, 120], [156, 134], [172, 162], [178, 228]]), 3, 1);
      const e = curve([[92, 124], [106, 150], [116, 190], [118, 228]]); stroke(g, '#14404c', e, 13); stroke(g, '#2c7c88', e, 10); stroke(g, GOLD, e.map(([x, y]) => [x - 6, y]), 2); stroke(g, GOLD, e.map(([x, y]) => [x + 6, y]), 2);
      for (let i = 0; i < 5; i++) { const x = 102 + i * 4, y = 140 + i * 20; oval(g, '#8c5c1c', x, y, 4, 4); oval(g, GOLD, x, y, 3, 3); rect(g, PALE, x - 1, y - 2, 1, 1); }
    });
  });
  restArm(c, robe, { hi: '#e87860', seam: '#4c1020', band: { y: 2, edge: GOLD, col: '#2c7c88', motif: (x, y) => { oval(c, '#f4e4c8', x, y, 1.8, 1.8); rect(c, GOLD, x - 4, y, 2, 1); } } });
  visage(c, blink, {
    skin, jaw: 2, cheek: 1, age: 0, nose: { top: 64, ridge: 118, mid: 122, out: 130, y: 84, w: 0 }, eye: { open: 3, iris: '#4c7c54', look: 3 }, browCol: '#54281c', browW: 4, mouth: 'smirk',
    brow: [[[79, 59], [87, 55], [95, 57], [102, 63]], [[108, 63], [115, 56], [122, 56]]],
    beard: g => { blob(g, hair, [[67, 78], [73, 84], [78, 95], [88, 104], [98, 107], [108, 106], [117, 104], [121, 98], [121, 106], [114, 115], [104, 119], [92, 117], [78, 107], [69, 94]]); strands(g, Array.from({ length: 11 }, (_, i) => [[74 + i * 4, 94 + Math.min(11, i * 2.4)], [78 + i * 4, 104 + Math.min(10, i * 2)]]), [lit, deep]); },
    stache: g => { stroke(g, hair, curve([[107, 94], [100, 95], [95, 99], [89, 97]]), 4, 2); stroke(g, hair, curve([[109, 94], [116, 95], [120, 98], [125, 95]]), 4, 2); stroke(g, lit, curve([[105, 93], [99, 95], [94, 98]]), 1); }
  });
  sheet(c, g => {            // the curls in front of the ear
    curl(g, [[58, 48], [70, 44], [74, 56], [72, 68], [66, 80], [68, 96], [64, 112], [54 - sway, 118], [50 - sway, 102], [54, 84], [52, 64]]);
    strands(g, [[[62, 52], [58, 72], [61, 92], [57 - sway, 114]], [[68, 52], [64, 72], [65, 94], [61, 110]], [[56, 60], [55, 80], [53 - sway, 104]]], [lit, deep, lit]);
  });
  sheet(c, g => {            // a round cap of dark felt, then the crown: a gilt band, three points and a crescent
    blob(g, '#2c5c6c', [[56, 52], [58, 34], [70, 20], [90, 14], [110, 18], [124, 32], [128, 50], [94, 46]]);
    onto(g, () => { poly(g, '#183848', [[46, 10], [78, 14], [70, 34], [70, 58], [46, 58]]); stroke(g, '#6ca8b4', curve([[96, 18], [112, 24], [120, 36]]), 3, 1); });
    const band = curve([[57, 53], [74, 47], [94, 44], [112, 47], [126, 53]]); stroke(g, '#8c5c1c', band, 10); stroke(g, GOLD, band, 8); stroke(g, PALE, band.map(([x, y]) => [x, y - 3]), 1);
  });
  sheet(c, g => {
    for (const [x, y, h] of [[68, 45, 18], [95, 40, 24], [118, 45, 18]]) { poly(g, GOLD, curve([[x - 9, y], [x - 8, y - h * 0.5], [x, y - h], [x + 8, y - h * 0.5], [x + 9, y]], false, 4)); onto(g, () => { stroke(g, '#8c5c1c', curve([[x - 5, y - 1], [x - 4, y - h * 0.4], [x, y - h * 0.7], [x + 4, y - h * 0.4], [x + 5, y - 1]]), 1); }); oval(g, '#c82c40', x, y - h * 0.34, 2.4, 3); rect(g, '#ffc0c0', x - 1, y - h * 0.34 - 2, 1, 1); }
    for (let i = -3; i <= 3; i++) oval(g, i % 2 ? '#f8ecd8' : '#2c9c84', 93 + i * 9, 44.5 + i * i * 0.9, 2, 2);
  });
  sheet(c, g => { const pts = []; for (let i = 0; i <= 10; i++) { const a = (0.12 + i / 10 * 0.76) * Math.PI; pts.push([95 + Math.cos(a) * 8, 4 + Math.sin(a) * 8]); } stroke(g, GOLD, pts, 3); rect(g, GOLD, 94, 11, 3, 7); });
}

// Hulegu, past forty: narrow pale eyes, a long drooping moustache and a thin plaited beard,
// black lacquered armour laced in orange, a steel helm with a fur guard for the neck.
export function paintHulegu(c, blink, sway) {
  const skin = '#bd8050', hair = '#3a3034', steel = '#8c98ac', coat = '#2c3c3c';
  sheet(c, g => {            // the neck guard of plates and fur hangs behind
    poly(g, '#4c3c38', curve([[56, 48], [48, 80], [44, 112], [52, 128], [76, 126], [82, 100], [74, 60]], true));
    onto(g, () => lamellar(g, 40, 56, 84, 130, 7, 9, ['#3c4c50', '#4c5c60', '#2c3a40', '#14181c'], '#e07c30'));
  });
  sheet(c, g => {
    poly(g, coat, curve([[0, 228], [6, 160], [32, 130], [72, 116], [114, 116], [152, 127], [178, 160], [184, 228]], true));
    onto(g, () => {
      lamellar(g, 0, 112, 186, 228, 9, 12, ['#34484c', '#40585c', '#2c3c44', '#12181c'], '#e07c30', x => -Math.cos((x - 104) / 60) * 8 + 8);
      smear(g, 0.55, () => { poly(g, '#0c0c1c', [[0, 120], [30, 122], [22, 170], [28, 228], [0, 228]]); poly(g, '#0c0c1c', curve([[66, 138], [82, 150], [80, 190], [86, 228], [60, 228], [64, 180]], true)); });
      smear(g, 0.4, () => stroke(g, '#ffb070', curve([[126, 121], [154, 134], [172, 164], [178, 228]]), 5, 2));
      stroke(g, '#6c2c18', curve([[84, 130], [104, 148], [124, 152], [146, 140]]), 5); stroke(g, '#e07c30', curve([[84, 129], [104, 147], [124, 151], [146, 139]]), 2);
      oval(g, '#8c5c1c', 114, 166, 13, 13); oval(g, GOLD, 114, 166, 12, 12); oval(g, '#8c5c1c', 114, 166, 8, 8); oval(g, '#f0d070', 114, 166, 7, 7); for (let i = 0; i < 8; i++) { const a = i / 4 * Math.PI; stroke(g, '#8c5c1c', [[114 + Math.cos(a) * 2, 166 + Math.sin(a) * 2], [114 + Math.cos(a) * 6, 166 + Math.sin(a) * 6]], 1); }
      const b = curve([[60, 206], [114, 213], [182, 204]]); stroke(g, '#4c2018', b, 16); stroke(g, '#c85c28', b, 12); stroke(g, '#f0a060', b.map(([x, y]) => [x, y - 5]), 1);
    });
  });
  restArm(c, coat, { hi: '#7c9ca0', seam: '#080c10' });
  sheet(c, g => {            // shoulder guard, plates edged in leather
    const rim = curve([[12, 156], [20, 139], [40, 129], [60, 135], [68, 154], [66, 184], [58, 196], [38, 201], [18, 196], [10, 178]], true);
    poly(g, '#34484c', rim); onto(g, () => { lamellar(g, 6, 126, 74, 206, 9, 12, ['#c85c28', '#d87434', '#a84820', '#3c1410'], '#f4d080', x => Math.cos((x - 40) / 20) * -6 + 6); smear(g, 0.45, () => poly(g, '#14081c', [[4, 126], [22, 126], [22, 170], [28, 206], [4, 206]])); stroke(g, '#4c2c20', rim, 6); rim.forEach(([x, y], i) => { if (i % 6 === 0) rect(g, GOLD, x - 1, y - 1, 2, 2); }); });
  });
  visage(c, blink, {
    skin, jaw: -1, cheek: 4, chin: 5, age: 2, nose: { top: 66, ridge: 117, mid: 121, out: 128, y: 85, w: 1 }, eye: { open: 1.8, tilt: 2, iris: '#8c9484', look: 2 }, browCol: hair, browW: 3, mouth: 'stern',
    brow: [[[79, 61], [87, 59], [95, 60], [102, 65]], [[108, 65], [115, 59], [122, 58]]],
    beard: g => { poly(g, hair, curve([[102, 112], [108, 110], [114, 112], [113, 126], [110, 142], [108, 152], [104, 142], [102, 126]], true, 5)); strands(g, [[[105, 114], [106, 132], [107, 148]], [[110, 114], [110, 130], [109, 146]]], ['#8c8084', '#1c1418']); onto(g, () => { for (const y of [124, 133, 142]) stroke(g, '#1c1418', [[100, y], [114, y + 3]], 1); }); rect(g, '#e07c30', 104, 148, 7, 3); },
    stache: g => { stroke(g, hair, curve([[107, 95], [101, 96], [94, 102], [90, 114], [91 - sway, 128]]), 4, 1); stroke(g, hair, curve([[109, 95], [116, 97], [121, 104], [123, 116], [122 - sway, 127]]), 3, 1); stroke(g, '#8c8084', curve([[106, 94], [100, 96], [94, 102], [91, 112]]), 1); }
  });
  stroke(c, mix(skin, '#f4c8a0', 0.5), curve([[84, 78], [87, 87], [86, 95]]), 1); stroke(c, mix(skin, '#4c1c34', 0.5), curve([[85, 78], [88, 87], [87, 95]]), 1);           // an old scar
  sheet(c, g => {            // the cheek plate, tied under the helm
    poly(g, '#4c3c38', curve([[58, 52], [72, 50], [74, 66], [72, 84], [66, 98], [58, 96], [54, 74]], true, 5));
    onto(g, () => { lamellar(g, 52, 50, 78, 100, 7, 8, ['#3c5054', '#4c6468', '#2c3c44', '#12181c'], '#e07c30'); });
  });
  sheet(c, g => {            // the helm: steel in segments, an orange silk brow band, a spike for the plume
    blob(g, steel, [[54, 54], [56, 36], [68, 20], [84, 10], [97, 6], [110, 11], [123, 22], [131, 38], [130, 54], [94, 47]]);
    onto(g, () => {
      poly(g, '#54607c', [[44, 4], [84, 6], [74, 24], [72, 58], [44, 58]]); poly(g, '#d4e0f0', curve([[100, 10], [112, 16], [121, 28], [114, 30], [106, 20]], true));
      for (const [a, b] of [[70, 62], [84, 80], [108, 112], [121, 128]]) stroke(g, '#4c5870', curve([[97, 6], [a, 26], [b, 54]]), 2, 1);
      for (const x of [66, 80, 96, 111, 124]) oval(g, '#e8f0fc', x, 40 - (1 - Math.abs(x - 95) / 34) * 4, 1.3, 1.3);
      const band = curve([[53, 55], [74, 48], [94, 45], [114, 48], [131, 55]]); stroke(g, '#4c2018', band, 11); stroke(g, '#c85c28', band, 8); stroke(g, '#f0a060', band.map(([x, y]) => [x, y - 3]), 1);
    });
  });
  sheet(c, g => pelt(g, [[56, 57], [74, 51], [94, 48], [114, 51], [130, 57]], 7, ['#3c3030', '#8c7468', '#241c20', '#b09c8c', '#5c4c48'], 14));
  sheet(c, g => { rect(g, GOLD, 94, 2, 6, 8); rect(g, PALE, 95, 2, 1, 7); });
  sheet(c, g => { const s = sway * 3; for (let i = 0; i < 7; i++) stroke(g, i % 3 ? '#1c1820' : '#4c4450', curve([[97, 3], [86 - i, 1 + i], [72 - i * 2 - s, 8 + i * 2], [60 - i * 2 - s, 20 + i * 3]]), 3, 1); });
}

// ---------------------------------------------------------------- people on their feet

const hold = (col, x0 = 0) => (u, d, ph, p) => { const x = p[0] + x0; stroke(u, INK, [[x, 1], [x, 112]], 4); stroke(u, col, [[x, 1], [x, 112]], 2); stroke(u, lt(col, 0.3), [[x - 1, 1], [x - 1, 112]], 1); };
const robeOf = (base, hem, o = {}) => ({ y0: 45, y1: 103, w0: 12, w1: 17, waist: 3, base, dark: dk(base, 0.34), light: lt(base, 0.28), hem, folds: 4, ...o });
const arm = (col, cuff, to, hand, wide = 7) => ({ col, hi: lt(col, 0.3), cuff, to, hand, wide });
const FOLK = {
  // the caliph of 945, young and alone on his throne
  lastcaliph: (c, d, ph) => dress(c, d, ph, {
    pose: 'perch', robe: true, leg: { col: '#3c3850', hi: '#5c5474', boot: '#8c2c34', cuff: GOLD }, skin: '#c8946c', shade: '#946044', brow: '#1c1218', smile: false,
    far: arm('#24202c', GOLD, [19, 72], 'grip'), near: arm('#34303f', GOLD, [12, 76], 'grip'), skirt: robeOf('#34303f', GOLD, { y1: 92, w1: 16 }), belt: '#7c2434', buckle: GOLD,
    mid: u => part(u, p => { stroke(p, GOLD, PD(d, [[-2, 45], [5, 56], [7, 64]]), 2); stroke(p, '#f4ecdc', PD(d, [[2, 44], [6, 51]]), 2); }), beard: beard('#241820', 0), hat: hat96.turban('#3a3448', GOLD, true)
  }),
  // an old vizier in blue, his tall cap wound with white
  vizier: (c, d, ph) => dress(c, d, ph, {
    pose: 'stand', robe: true, leg: { col: '#4c4868', hi: '#6c6888', boot: '#5c2c2c', cuff: GOLD }, skin: '#d0a078', shade: '#9c6c50', brow: '#b8b0b8', smile: false,
    far: arm('#1c4064', '#f0e4c8', [17, 66], 'grip', 9), near: arm('#2c5c88', '#f0e4c8', [13, 67], 'grip', 9), skirt: robeOf('#2c5c88', '#f0e4c8', { y1: 106, w1: 17 }), belt: '#f0e4c8',
    beard: beard('#dcd4d8', 0.2), hat: (u, dir) => { part(u, p => { poly(p, '#7c2434', PD(dir, [[-9, 12], [-6, 0], [5, 0], [9, 12]])); onto(p, () => poly(p, '#4c1424', PD(dir, [[-10, 0], [-3, 0], [-5, 14], [-10, 14]]))); }); hat96.wrap('#f0e8d8')(u, dir); }
  }),
  // a young secretary in green, a scroll under his hand
  secretary: (c, d, ph, v) => dress(c, d, ph, {
    pose: 'stand', robe: true, leg: { col: '#d8ccb4', hi: '#f0e8d4', boot: '#5c3428', cuff: '#c8985c' }, skin: '#b07c54', shade: '#7c5038', brow: '#20141a', smile: false,
    far: arm('#2c5444', '#e8d8b0', [20, 61 + (v ? -2 : 0)], 'fist'), near: arm('#3c7458', '#e8d8b0', [-4, 83], 'hang'), skirt: robeOf('#3c7458', '#e8d8b0', { y1: 101, w1: 16 }), belt: '#8c3c34',
    beard: (u, dir) => stroke(u, '#241820', PD(dir, [[6, 36], [10, 34], [14, 36]]), 1), hair: hairdo.short('#1c1418'), hat: hat96.turban('#e0d4bc', '#8c3c34', false),
    holdFar: (u, dir, p2, f) => part(u, p => { stroke(p, '#f4e8c8', [[f[0] - dir * 1, f[1] + 11], [f[0] + dir * 2, f[1] - 12]], 5); stroke(p, '#c82c40', [[f[0] - 2, f[1] - 6], [f[0] + 3, f[1] - 6]], 2); })
  }),
  // Buyid foot soldiers from Daylam: long hair, short bright coats, painted shields
  daylam: (c, d, ph, v) => daylam(c, d, ph, v, '#c88430', '#2c5c88'),
  daylam2: (c, d, ph, v) => daylam(c, d, ph, v, '#8c3448', '#c8a040'),
  // a Sufi from Gujarat: an undyed wool cloak with patches, a tall felt cap, a staff
  sufi: (c, d, ph) => dress(c, d, ph, {
    pose: 'stand', robe: true, leg: { col: '#8c7458', hi: '#b09878', boot: '#6c4430', cuff: '#8c6444' }, skin: '#a86c44', shade: '#784a30', brow: '#8c8088',
    far: arm('#8c7c6c', '#6c5c50', [27, 60], 'fist'), near: arm('#b8a88c', '#8c7860', [-4, 83], 'hang'), skirt: robeOf('#b8a88c', '#7c6850', { y1: 102 }), belt: '#6c4c38',
    mid: u => part(u, p => { for (const [x, y, w, h, col] of [[-9, 74, 6, 7, '#5c7c8c'], [3, 84, 7, 7, '#8c5c44'], [-5, 52, 5, 6, '#7c8c5c']]) { rect(p, col, CX + x, y, w, h); rect(p, '#f0e4c8', CX + x, y, w, 1); } }),
    beard: beard('#b8b0b0', 0.3), hair: hairdo.short('#8c8088'), hat: (u, dir) => part(u, p => { poly(p, '#d8c8a4', PD(dir, [[-13, 21], [-9, 3], [-3, 0], [6, 0], [11, 4], [15, 19], [0, 16]])); onto(p, () => { poly(p, '#a0906c', PD(dir, [[-16, 0], [-5, 0], [-6, 24], [-16, 24]])); stroke(p, '#5c7c8c', curve(PD(dir, [[-14, 21], [0, 16], [15, 19]])), 3); }); }),
    holdFar: hold('#8c5c34')
  }),
  // a merchant of Gujarat with a bolt of printed cotton
  gujarati: (c, d, ph) => dress(c, d, ph, {
    pose: 'stand', robe: true, leg: { col: '#e8dcc4', hi: '#fffaf0', boot: '#a83c30', cuff: GOLD }, skin: '#9c6440', shade: '#6c4028', brow: '#1c1014',
    far: arm('#c8b8b0', '#c83c44', [26, 66], 'grip'), near: arm('#f4ecdc', '#c83c44', [17, 68], 'grip'), skirt: robeOf('#f4ecdc', '#c83c44', { y1: 97, w1: 18, dark: '#c4b4b8', light: '#ffffff' }), belt: '#c83c44', buckle: GOLD,
    beard: (u, dir) => stroke(u, '#1c1014', PD(dir, [[6, 35], [10, 33], [15, 35], [16, 33]]), 2, 1), hair: hairdo.short('#1c1014'), hat: hat96.turban('#d84834', '#f4d060', true),
    hold: (u, dir, p2, n, f) => part(u, p => {
      const x = (n[0] + f[0]) / 2 + dir * 1, y = f[1] - 4, sw = Math.sin(p2) * 0.8; poly(p, '#8c2c38', [[x - 13, y - 5], [x + 13, y - 5], [x + 13, y + 4], [x + 11 + sw, y + 19], [x - 11 + sw, y + 18], [x - 13, y + 4]]);
      onto(p, () => { rect(p, '#c85848', x - 13, y - 5, 26, 3); for (let j = 0; j < 4; j++) for (let i = 0; i < 5; i++) { const a = x - 11 + i * 6 + (j % 2) * 3, b = y + 2 + j * 5; rect(p, '#f4e4c0', a, b - 1, 1, 3); rect(p, '#f4e4c0', a - 1, b, 3, 1); } rect(p, '#2c4c7c', x - 13, y + 15, 26, 2); });
    })
  }),
  // a harbour lord of the islands in printed cloth and a folded headscarf
  islander: (c, d, ph) => dress(c, d, ph, {
    pose: 'stand', leg: { col: '#8c5430', hi: '#b07844', boot: '#6c3c28', cuff: GOLD }, top: ['#2c4c5c', '#1c3040'], skin: '#b07848', shade: '#7c4c30', brow: '#1c1014',
    far: arm('#1c3444', GOLD, [26, 68], 'open'), near: arm('#2c4c5c', GOLD, [-4, 83], 'hang'),
    skirt: { y0: 64, y1: 104, w0: 11, w1: 13, wind: 1, base: '#7c4428', dark: '#4c2418', light: '#b07840', hem: GOLD, folds: 3 }, belt: '#c83c44', buckle: GOLD,
    mid: u => part(u, p => { onto(u, () => { for (let j = 0; j < 6; j++) for (let i = -2; i < 3; i++) { const x = CX + i * 6 + (j % 2) * 3, y = 74 + j * 5; stroke(u, '#f0d0a0', [[x - 1, y + 1], [x + 1, y - 1]], 1); } }); stroke(p, GOLD, PD(d, [[3, 45], [5, 56], [5, 64]]), 2); }),
    hair: hairdo.short('#1c1014'), hat: (u, dir) => part(u, p => { blob(p, '#8c3040', PD(dir, [[-14, 22], [-14, 12], [-5, 8], [5, 8], [14, 13], [15, 20], [0, 17]])); poly(p, '#8c3040', PD(dir, [[4, 10], [10, 0], [12, 12]])); poly(p, '#8c3040', PD(dir, [[-12, 16], [-21, 12], [-18, 24]])); onto(p, () => { stroke(p, GOLD, curve(PD(dir, [[-14, 20], [0, 15], [15, 19]])), 1); stroke(p, '#d87060', PD(dir, [[-4, 11], [8, 11]]), 1); }); })
  })
};
function daylam(c, d, ph, v, coat, paint) {
  const walk = v === 1;
  dress(c, d, ph, {
    pose: walk ? 'walk' : 'stand', leg: { col: '#5c4c44', hi: '#8c7868', boot: '#3c2820', cuff: '#c8985c' }, top: [coat, dk(coat, 0.34)], skin: '#d09c70', shade: '#986448', brow: '#3c2018', smile: false,
    far: arm(dk(coat, 0.3), GOLD, [27, 60], 'fist', 6), near: arm(coat, GOLD, [8, 66], null, 6),
    skirt: { y0: 64, y1: 92, w0: 11, w1: 16, base: coat, dark: dk(coat, 0.34), light: lt(coat, 0.3), hem: '#f0e4c8', folds: 4 }, belt: '#4c2c20', buckle: GOLD,
    mid0: u => part(u, p => { poly(p, '#8490a4', [[36, 46], [44, 43], [53, 43], [60, 46], [59, 66], [37, 66]]); onto(p, () => { for (let y = 43; y < 68; y += 2) for (let x = 34 + (y / 2 % 2 ? 1 : 0); x < 64; x += 2) rect(p, '#54607c', x, y, 1, 1); }); }),
    beard: beard('#4c2c20', 0), hair: hairdo.long('#4c2c20', null), hat: hat96.cap('#54607c', '#c8985c', null), holdFar: hold('#a87844'),
    front: u => part(u, p => {            // a long shield, painted in bands, carried on the near arm
      const x = CX + d * 4, y = 74, pts = curve([[x - 12, y - 16], [x, y - 20], [x + 12, y - 16], [x + 12, y + 6], [x, y + 24], [x - 12, y + 6]], true, 5);
      poly(p, paint, pts); onto(p, () => { for (let i = -3; i < 4; i++) stroke(p, i % 2 ? '#f4e4c0' : lt(paint, 0.2), [[x - 18, y + i * 8 - 7], [x + 18, y + i * 8 + 7]], 2); smear(p, 0.4, () => poly(p, '#1c1030', [[x - d * 16, y - 24], [x - d * 4, y - 24], [x - d * 4, y + 26], [x - d * 16, y + 26]])); stroke(p, '#4c2c20', pts, 3); });
      oval(p, '#b0b8c8', x, y - 1, 4.5, 4.5); rect(p, '#ffffff', x - 1, y - 4, 2, 2);
    })
  });
}
const CROWN = {
  sufi: (c, d, ph) => tall(c, g => { const x = handAt(d, 'far', [27, 60])[0]; stroke(g, '#8c5c34', curve([[x, LIFT + 2], [x, LIFT - 5], [x + d * 5, LIFT - 10], [x + d * 8, LIFT - 5]]), 2); void ph; }),
  daylam: (c, d, ph) => tall(c, g => spearTip(g, handAt(d, 'far', [27, 60])[0], 14, ph, d, null)),
  daylam2: (c, d, ph) => tall(c, g => spearTip(g, handAt(d, 'far', [27, 60])[0], 14, ph, d, '#c8323c'))
};
export const person5 = (light, from) => (A, who, dir, fr, v = 0) => A.bake(`c5_${who}${dir}${v}_${light.slice(1)}_${fr}`, HERO_W, HERO_H + LIFT, c => paintPerson(c, FOLK, CROWN, who, dir, fr, v, light, from));

// ---------------------------------------------------------------- Mamluk horsemen, hero size: 210 x 184, hooves at (92, 176)

export const MRIDE = { w: 210, h: 184, x: 92, y: 176 };
export function mamluk(A, n, frame) {
  const [coat, hide, cloths] = [['#e0a830', '#c8b8a8', '#8c2c38'], ['#b8343c', '#5c3424', '#2c6c88']][n];
  return A.bake(`c5_mamluk${n}_${frame}`, MRIDE.w, MRIDE.h, c => {
    const ph = frame / 8 * Math.PI * 2, s = 1.12, X = MRIDE.x, Y = MRIDE.y, ox = X + Math.round(SADDLE[0] * s) - CX, oy = Y - Math.round((SADDLE[1] + horseBob(ph)) * s) - 80;
    paintHorse(c, X, Y, s, ph, { coat: hide, cloth: cloths, mane: n ? '#1c1014' : '#e8dcd0' });
    const f = handAt(1, 'far', [27, 52]), L = [[ox + f[0] - 12, oy + f[1] + 44], [ox + f[0], oy + f[1]], [ox + f[0] + 15, oy + f[1] - 56]];
    stroke(c, INK, L, 4); stroke(c, '#c08c54', L, 2);
    layer(c, q => { const [lx, ly] = L[2], w = Math.sin(ph) * 3; poly(q, '#dce4f4', [[lx - 4, ly + 4], [lx + 4, ly - 12], [lx + 5, ly + 5]]); poly(q, '#f0c030', curve([[lx - 1, ly + 6], [lx - 10, ly + 4 + w * 0.6], [lx - 21, ly + 8 - w * 0.6], [lx - 15, ly + 11], [lx - 21, ly + 16 + w * 0.6], [lx - 10, ly + 15], [lx - 4, ly + 17]], true, 4)); }, INK, MRIDE.w, MRIDE.h);
    const h = handAt(1, 'near', [19, 67]), mouth = [X + 47 * s, Y - (69 + horseBob(ph)) * s], hand = [ox + h[0], oy + h[1]];
    const rein = curve([hand, [(hand[0] + mouth[0]) / 2, (hand[1] + mouth[1]) / 2 + 5], mouth]); stroke(c, INK, rein, 3); stroke(c, '#d8a060', rein, 1);
    const k = document.createElement('canvas'); k.width = HERO_W; k.height = HERO_H;
    dress(k.getContext('2d', { willReadFrequently: true }), 1, ph, {
      pose: 'ride', dy: 0, leg: { col: '#f0e4d0', hi: '#ffffff', boot: '#8c2c30', cuff: GOLD }, top: [coat, dk(coat, 0.32)], skin: '#c08c60', shade: '#885c40', brow: '#20141a', smile: false,
      far: arm(dk(coat, 0.3), GOLD, [27, 52], 'fist', 6), near: arm(coat, GOLD, [19, 67], 'fist', 6), skirt: { y0: 66, y1: 89, w0: 11, w1: 14, base: coat, dark: dk(coat, 0.34), light: lt(coat, 0.3), hem: '#f4ecdc', folds: 2 }, belt: '#5c2c20', buckle: GOLD,
      mid: u => part(u, p => { poly(p, '#9ca4b8', [[CX - 13, 46], [CX - 5, 43], [CX + 5, 43], [CX + 13, 46], [CX + 11, 62], [CX - 11, 62]]); onto(p, () => { for (let y = 47; y < 64; y += 4) { stroke(p, '#5c6480', [[CX - 14, y + 2], [CX + 14, y + 2]], 1); for (let x = CX - 13; x < CX + 14; x += 4) rect(p, '#e0e8f4', x + 1, y, 1, 1); } }); }),
      beard: (u, d) => { stroke(u, '#20141a', PD(d, [[5, 37], [10, 34], [15, 36]]), 1); part(u, p => blob(p, '#20141a', PD(d, [[2, 37], [7, 40], [13, 39], [11, 45], [5, 44]]))); },
      hair: hairdo.short('#20141a'), hat: (u, d) => { part(u, p => { poly(p, '#b0b8cc', [[CX - 13, 18], [CX - 9, 6], [CX, 0], [CX + 9, 6], [CX + 14, 18]]); onto(p, () => { poly(p, '#70788c', [[CX - 14, 0], [CX - 4, 0], [CX - 5, 20], [CX - 14, 20]]); stroke(p, '#ffffff', [[CX + 3, 4], [CX + 9, 12]], 1); }); }); part(u, p => { blob(p, n ? '#f0e8d8' : '#b8343c', PD(d, [[-15, 22], [-14, 13], [0, 10], [14, 13], [16, 20], [0, 18]])); onto(p, () => stroke(p, n ? '#b8a8a8' : '#701c2c', curve(PD(d, [[-14, 18], [0, 14], [15, 16]])), 1)); }); }
    });
    c.drawImage(k, ox, oy);
  });
}
void CLOUDS; void pelt; void cloth;

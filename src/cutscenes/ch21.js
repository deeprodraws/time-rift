// Chapter 21's animated shots: the gun battery over the Black Sea, the black
// ships in Edo Bay, the rift between a tsar's city and a shogun's country, the
// war at sea and the new factories, and the night pier in Tokyo.
// Original art, painted in code. See src/core/anime.js for the kit.

import { rect, poly, oval, blob, curve, stroke, onto, outline, rnd, wash } from '../core/anime.js';
import { cloud, plume, burst, fire } from './smoke.js';
import { INK, W, H, ease, zoomTo, talkFace, eyes, riftTear, heroParty } from './kit.js';
import { withReels, reel, beatOf } from './reel.js';
import { riftOver } from './riftfilm.js';

const clamp = k => k <= 0 ? 0 : k >= 1 ? 1 : k;

// ---------------------------------------------------------------- shared pieces

// Short bright dashes of water that slide along.
export function glints(c, f, y0, y1, cols, seed = 3, n = 90) {
  const r = rnd(seed);
  for (let i = 0; i < n; i++) {
    const d = r(), y = y0 + d * d * (y1 - y0), len = 3 + d * 20;
    const x = ((r() * 540 + f * (0.2 + d * 1.4)) % 540) - 30;
    if ((f + i * 5) % 22 < 16) rect(c, cols[i % cols.length], x, y + Math.round(Math.sin(f / 5 + i)), len, d > 0.6 ? 2 : 1);
  }
}

// A head with its own jaw: half width w, crown at top, chin at chin.
export function head(c, cx, top, chin, w, skin, shade, jaw = 0.55) {
  const h = chin - top;
  const pts = curve([[cx - w, top + h * 0.3], [cx - w * 0.62, top], [cx + w * 0.62, top], [cx + w, top + h * 0.3], [cx + w * 0.95, top + h * 0.66], [cx + w * jaw, chin - h * 0.08], [cx, chin], [cx - w * jaw, chin - h * 0.08], [cx - w * 0.95, top + h * 0.66]], true);
  poly(c, skin, pts);
  onto(c, () => poly(c, shade, [[cx + w * 0.5, top - 4], [cx + w + 4, top - 4], [cx + w + 4, chin + 4], [cx + w * 0.2, chin + 4], [cx + w * 0.68, top + h * 0.56]]));
}

// ---------------------------------------------------------------- shot 1: the Crimea

// A wooden warship far off, or a paddle steamer with a funnel.
function farShip(c, x, y, s, steam) {
  const P = pts => pts.map(([a, b]) => [x + a * s, y + b * s]);
  poly(c, '#2e2a38', P([[-26, -6], [26, -8], [20, 1], [-20, 1]]));
  stroke(c, '#c8b8a0', P([[-22, -4], [22, -5]]), 1);
  for (const [mx, top] of [[-15, -30], [0, -38], [15, -28]]) {
    stroke(c, '#2e2a38', P([[mx, -6], [mx, top]]), 1);
    if (steam) { stroke(c, '#2e2a38', P([[mx - 6, top + 8], [mx + 6, top + 8]]), 1); continue; }
    for (const [dy, w] of [[5, 6], [14, 8], [23, 9]]) if (top + dy < -10) { poly(c, '#d8c8b0', P([[mx - w, top + dy], [mx + w, top + dy], [mx + w - 1, top + dy + 7], [mx - w + 1, top + dy + 7]])); rect(c, '#a8988c', x + (mx + w - 4) * s, y + (top + dy) * s, 3 * s, 7 * s); }
  }
  if (steam) { poly(c, '#2e2a38', P([[4, -8], [5, -24], [11, -24], [12, -8]])); oval(c, '#453c48', x - 6 * s, y - 5 * s, 8 * s, 6 * s); }
}

// A gunner in a long grey coat and a flat cap without a peak, 70 x 96.
function gunner(A, pose) {
  return A.bake(`c21_crgunner_${pose}`, 70, 96, c => {
    const lean = pose ? 6 : 0;
    stroke(c, '#2c2830', [[30, 66], [22 - lean, 90]], 8, 6); stroke(c, '#3a343c', [[38, 66], [48, 90]], 8, 6);
    rect(c, '#16121a', 14 - lean, 88, 13, 6); rect(c, '#16121a', 43, 88, 13, 6);
    blob(c, '#8a8478', [[22 + lean, 30], [36 + lean, 28], [44 + lean, 38], [44, 62], [50, 80], [36, 78], [20, 78], [22, 58], [18 + lean, 40]]);
    onto(c, () => {
      poly(c, '#66605c', [[36 + lean, 20], [60, 20], [60, 90], [34, 90]]);
      stroke(c, '#e8e0d0', [[22 + lean, 32], [42, 62]], 3);
      stroke(c, '#3a2a1c', [[18, 62], [48, 62]], 4);
      stroke(c, '#544e4c', [[30, 66], [28, 80]], 2);
    });
    oval(c, '#d8a47c', 32 + lean * 1.4, 20, 8, 9);
    onto(c, () => rect(c, '#b4805c', 37 + lean * 1.4, 10, 6, 22));
    stroke(c, '#6a4428', [[30 + lean * 1.4, 24], [39 + lean * 1.4, 24]], 2);
    rect(c, INK, 34 + lean * 1.4, 17, 2, 2);
    blob(c, '#4a5a48', [[21 + lean * 1.4, 14], [24 + lean * 1.4, 6], [40 + lean * 1.4, 7], [45 + lean * 1.4, 13]]);
    rect(c, '#b02c30', 22 + lean * 1.4, 12, 22, 3);
    const hand = pose ? [60, 46] : [56, 52];
    stroke(c, '#8a8478', [[30 + lean, 36], [42 + lean, 50], hand], 7, 5);
    oval(c, '#d8a47c', hand[0], hand[1], 4, 3.5);
  }, { outline: true });
}

// The Russian officer with his spyglass, chest up, 180 x 200.
function colonel(A, frame) {
  const [, blink, sway] = frame;
  return A.bake(`c21_colonel_${blink}${sway}`, 180, 200, c => {
    // the grey greatcoat with its turned back collar
    poly(c, '#7c7c80', curve([[14, 214], [24, 148], [48, 118], [74, 106], [106, 106], [134, 118], [158, 148], [168, 214]], true));
    onto(c, () => {
      poly(c, '#5c5c66', [[104, 100], [180, 100], [180, 214], [122, 214]]);
      poly(c, '#96969a', curve([[24, 170], [38, 132], [66, 114], [52, 154], [42, 214], [24, 214]], true));
      stroke(c, '#48485a', [[90, 118], [88, 214]], 2);
      for (let y = 138; y < 214; y += 19) for (const x of [72, 108]) { oval(c, '#c8942c', x, y, 4, 4); rect(c, '#ffe48a', x - 2, y - 2, 2, 2); }
    });
    // gold epaulettes
    for (const [x, d] of [[38, -1], [142, 1]]) {
      for (let i = -3; i <= 3; i++) stroke(c, i % 2 ? '#c8942c' : '#eec45a', [[x + i * 5 + d * 4, 132], [x + i * 6 + d * 8, 149]], 3, 2);
      oval(c, '#e8b84a', x + d * 3, 128, 18, 8); oval(c, '#fff0a8', x, 126, 8, 3);
    }
    poly(c, '#c89070', [[74, 90], [106, 90], [108, 112], [72, 112]]);
    poly(c, '#a8242c', [[66, 102], [90, 108], [114, 102], [112, 120], [90, 126], [68, 120]]);
    stroke(c, '#e8b84a', [[90, 109], [90, 126]], 2);
    oval(c, '#d89c78', 56, 74, 6, 10); oval(c, '#d89c78', 124, 74, 6, 10);
    head(c, 90, 36, 110, 33, '#eab48e', '#c68e6c', 0.6);
    // greying hair, side whiskers and a full moustache
    blob(c, '#7a6c60', [[57, 46], [66, 46], [65, 66], [69, 84], [78, 94], [66, 96], [57, 80], [54, 60]]);
    blob(c, '#66584e', [[123, 46], [114, 46], [115, 66], [111, 84], [102, 94], [114, 96], [123, 80], [126, 60]]);
    stroke(c, '#9c6448', [[91, 62], [96, 82], [87, 84]], 2);
    stroke(c, '#8a3c30', [[82, 99], [90, 98], [98, 99]], 2);
    blob(c, '#8a7462', [[90, 86], [102, 87], [113, 95], [110, 100], [100, 95], [90, 94], [80, 95], [70, 100], [67, 95], [78, 87]]);
    stroke(c, '#b8a48c', curve([[74, 92], [84, 89], [90, 91]]), 1);
    eyes(c, 74, 106, 66, blink, { iris: '#3c5468', look: -2 });
    stroke(c, '#5a4c42', [[63, 57], [74, 55], [85, 59]], 4, 3); stroke(c, '#5a4c42', [[95, 59], [106, 55], [117, 57]], 3, 4);
    // the peaked cap
    blob(c, '#3c5444', [[46, 36], [50, 18], [70, 9], [96, 7], [122, 13], [136, 26], [132, 36], [90, 30]]);
    onto(c, () => { blob(c, '#56705a', [[52, 26], [68, 13], [98, 11], [110, 16], [76, 20], [60, 32]]); rect(c, '#e8e0d0', 40, 30, 100, 2); });
    poly(c, '#a8242c', [[54, 33], [126, 33], [124, 46], [56, 46]]);
    oval(c, '#1c1820', 90, 39, 5, 6); oval(c, '#eec45a', 90, 39, 3, 4); rect(c, '#1c1820', 89, 38, 2, 3);
    blob(c, '#1c1822', [[54, 45], [90, 42], [126, 45], [120, 54], [90, 51], [60, 54]]);
    stroke(c, '#8a8aa0', curve([[64, 50], [90, 47], [116, 50]]), 1);
    // gloved hand and the brass spyglass
    const d = sway ? 2 : 0;
    stroke(c, '#6c6c72', [[16, 214], [36, 180 + d], [62, 170 + d]], 22, 17);
    stroke(c, '#8a5c20', [[46, 188 + d], [96, 150 + d]], 13, 11);
    stroke(c, '#d8a440', [[48, 184 + d], [96, 147 + d]], 5, 4);
    stroke(c, '#d8a440', [[94, 151 + d], [118, 133 + d]], 9, 8);
    stroke(c, '#fff0b0', [[96, 147 + d], [116, 132 + d]], 2);
    for (const [x, y] of [[62, 175], [94, 151], [118, 133]]) stroke(c, '#5a3c18', [[x - 5, y - 7 + d], [x + 5, y + 5 + d]], 3);
    blob(c, '#ece4d4', [[54, 170 + d], [70, 160 + d], [80, 170 + d], [76, 184 + d], [60, 188 + d]]);
    for (let i = 0; i < 3; i++) stroke(c, '#b8ac9c', [[64 + i * 5, 167 - i * 2 + d], [72 + i * 4, 178 - i * 2 + d]], 1);
  }, { outline: true });
}

function crimea(A) {
  A.image(A.bake('c21_cr_bg', W, H, c => {
    wash(c, ['#3c3a58', '#6c5a70', '#b07c70', '#e8b47c', '#f4d49c'], 0, 122);
    oval(c, '#f8dca0', 300, 100, 15, 15);
    const dark = ['#3e364e', '#5c5064', '#8c7478'];
    cloud(c, 60, 34, 1.6, dark, 3); cloud(c, 210, 18, 1.3, dark, 8); cloud(c, 380, 42, 1.8, dark, 5); cloud(c, 462, 14, 1, dark, 11);
    cloud(c, 130, 80, 0.8, ['#8a6470', '#bc8a80', '#eabc94'], 6); cloud(c, 320, 88, 1, ['#8a6470', '#bc8a80', '#eabc94'], 16);
    wash(c, ['#c8a488', '#6c747c', '#3c5462', '#1e3442'], 122, H);
    rect(c, '#f8e0b0', 0, 122, W, 1);
    // the headland with its white stone fort and the town above it
    poly(c, '#5a4a54', curve([[-10, 124], [20, 94], [62, 86], [110, 100], [146, 116], [170, 126], [150, 134], [-10, 140]]));
    poly(c, '#46394a', curve([[-10, 136], [40, 122], [110, 128], [170, 126], [120, 142], [-10, 150]]));
    for (const [x, y, w] of [[10, 86, 14], [28, 80, 18], [52, 74, 12], [68, 84, 20]]) { rect(c, '#d8ccc0', x, y, w, 14); poly(c, '#7a4c48', [[x - 2, y], [x + w / 2, y - 6], [x + w + 2, y]]); for (let i = x + 3; i < x + w - 2; i += 6) rect(c, '#5a4a54', i, y + 4, 2, 4); }
    rect(c, '#d8ccc0', 40, 58, 9, 22); oval(c, '#6c8478', 44.5, 57, 7, 7); rect(c, '#e8b84a', 44, 45, 1, 6); rect(c, '#e8b84a', 42, 47, 5, 1);
    poly(c, '#e4d8c4', [[60, 108], [150, 116], [158, 128], [60, 128]]);
    rect(c, '#f4ecd8', 60, 106, 92, 3);
    for (let i = 0; i < 9; i++) { const x = 66 + i * 10; rect(c, '#4a3c4a', x, 113 + i * 0.6, 4, 5); rect(c, '#4a3c4a', x, 121 + i * 0.4, 4, 4); }
    // the allied fleet
    farShip(c, 196, 128, 0.62, false); farShip(c, 384, 128, 0.7, false); farShip(c, 446, 132, 0.85, true);
    farShip(c, 232, 137, 1.05, true); farShip(c, 338, 142, 1.3, false);
  }));
  const fleet = [[232, 137, 1.05], [338, 142, 1.3], [446, 132, 0.85], [196, 128, 0.62], [384, 128, 0.7]];
  A.live((c, f) => {
    glints(c, f, 147, 200, ['#e8c490', '#8aa0a8', '#547080'], 4);
    plume(c, f, 240, 119, { kind: 'funnel', h: 30, r0: 1.8, r1: 8, wind: 46, life: 90, seed: 1, light: [0.5, 0.7], cols: ['#3c3440', '#5c4c58', '#8c7474', '#d4a488'] });
    plume(c, f + 9, 451, 112, { kind: 'funnel', h: 26, r0: 1.6, r1: 7, wind: 38, life: 90, seed: 2, light: [-0.5, 0.7], cols: ['#3c3440', '#5c4c58', '#8c7474', '#d4a488'] });
    fleet.forEach(([x, y, s], i) => {          // broadsides, one ship after another
      const k = (f + i * 13) % 46;
      if (k < 2) { oval(c, '#ffb43c', x - 18 * s, y - 4 * s, 8 * s, 4 * s); oval(c, '#fff4c0', x - 16 * s, y - 4 * s, 4 * s, 2.5 * s); }
      if (k < 20) for (let j = 0; j < 4; j++) oval(c, j % 2 ? '#d8c8bc' : '#b8a8a4', x - 16 * s - k * 0.5 - j * 5 * s, y - 4 * s - k * 0.22 - (j % 2) * 3, (2 + k * 0.28) * s * (1 - k / 30), (1.6 + k * 0.2) * s * (1 - k / 30));
    });
    for (const [x, y, p] of [[264, 166, 0], [412, 158, 21], [150, 152, 33]]) {       // shot falling short
      const k = (f + p) % 40;
      if (k >= 8) continue;
      const up = Math.sin(k / 8 * Math.PI);
      for (let j = -2; j <= 2; j++) stroke(c, j ? '#c8d8dc' : '#f4fcff', [[x + j * 2, y], [x + j * (3 + k), y - up * (26 - Math.abs(j) * 8)]], 3, 1);
      oval(c, '#e8f4f8', x, y, 5 + k, 2);
    }
  });
  A.live((c, f) => {          // the flag over the battery
    stroke(c, '#3a2418', [[126, 174], [126, 92]], 3);
    const wave = x => Math.sin(f / 2 - x / 7) * 3 * (x / 40);
    const band = (col, y0, y1) => { const top = [], bot = []; for (let x = 0; x <= 40; x += 5) { top.push([127 + x, y0 + wave(x)]); bot.push([127 + x, y1 + wave(x)]); } poly(c, col, [...top, ...bot.reverse()]); };
    band('#f4f0e8', 92, 116);
    stroke(c, '#2c4a9a', [[127, 92], [147, 104 + wave(20)], [167, 116 + wave(40)]], 4);
    stroke(c, '#2c4a9a', [[127, 116], [147, 104 + wave(20)], [167, 92 + wave(40)]], 4);
  });
  // the earth rampart with its wicker baskets
  A.image(A.bake('c21_cr_wall', W, H, c => {
    poly(c, '#6c5038', curve([[-10, 170], [40, 160], [92, 168], [112, 196], [150, 208], [200, 206], [238, 180], [300, 170], [360, 182], [420, 172], [490, 176]]).concat([[490, H], [-10, H]]));
    onto(c, () => {
      const r = rnd(9);
      for (let i = 0; i < 420; i++) rect(c, r() > 0.5 ? '#8a6a48' : '#4a3426', r() * W, 160 + r() * 110, 1 + r() * 4, 1 + r() * 2);
      poly(c, '#4c3828', [[-10, 226], [490, 214], [490, H], [-10, H]]);
    });
    const gabion = (x, y, w, h) => {
      rect(c, '#a8844c', x - w / 2, y, w, h);
      for (let yy = y + 3; yy < y + h; yy += 4) for (let xx = 0; xx < w; xx += 6) rect(c, ((yy >> 2) + xx / 6) % 2 ? '#c8a864' : '#7a5c34', x - w / 2 + xx, yy, 6, 2);
      for (let xx = 2; xx < w; xx += 9) rect(c, '#5a4028', x - w / 2 + xx, y - 3, 2, h + 3);
      rect(c, '#6c4c30', x + w / 2 - 7, y, 7, h);
      oval(c, '#7a5c3c', x, y, w / 2, 5); oval(c, '#9a7a50', x - 3, y - 2, w / 3, 3);
    };
    gabion(16, 152, 36, 44); gabion(58, 158, 40, 42); gabion(98, 176, 30, 34);
    gabion(268, 162, 34, 38); gabion(304, 158, 38, 40); gabion(470, 168, 40, 40);
    for (const [x, y] of [[20, 214], [58, 218], [96, 222], [40, 236], [80, 240]]) { blob(c, '#b09c74', [[x - 20, y + 4], [x - 14, y - 7], [x + 14, y - 7], [x + 20, y + 4], [x + 12, y + 10], [x - 12, y + 10]]); stroke(c, '#8a7854', [[x - 12, y + 2], [x + 12, y + 2]], 1); }
  }, { outline: true }));
  // the great gun, its breech near us and its mouth out toward the enemy fleet
  A.image(A.bake('c21_cr_gun', 170, 130, c => {
    c.translate(170, 0); c.scale(-1, 1);          // painted muzzle-left, then turned to sea
    poly(c, '#6a3c24', [[52, 74], [92, 60], [154, 96], [154, 118], [112, 122], [60, 100]]);
    onto(c, () => { stroke(c, '#8a5432', [[56, 76], [148, 112]], 4); stroke(c, '#4a2818', [[62, 92], [120, 120]], 4); for (const [x, y] of [[74, 88], [104, 104], [134, 108]]) oval(c, '#2a2430', x, y, 3, 3); });
    for (const [x, y, r] of [[66, 104, 11], [146, 112, 15]]) { oval(c, '#4a2c1c', x, y, r * 0.8, r); oval(c, '#8a5c38', x - 2, y, r * 0.5, r * 0.72); oval(c, '#2a2430', x - 2, y, 3, 3); }
    poly(c, '#2c2a38', [[20, 20], [34, 8], [142, 62], [146, 92], [120, 104], [22, 34]]);
    oval(c, '#2c2a38', 130, 83, 24, 23);
    onto(c, () => {
      stroke(c, '#6a6a84', [[30, 13], [132, 66]], 6, 9); stroke(c, '#a8a8c0', [[34, 13], [120, 58]], 2);
      stroke(c, '#181620', [[24, 32], [122, 100]], 7, 10);
      for (const [a, b] of [[[44, 9], [32, 37]], [[82, 26], [62, 66]], [[112, 40], [88, 86]]]) { stroke(c, '#4a4860', [a, b], 5); stroke(c, '#8a8aa4', [[a[0] - 2, a[1]], [b[0] - 2, b[1]]], 1); }
    });
    oval(c, '#3c3a4c', 27, 21, 9, 15); oval(c, '#0c0a12', 27, 21, 4, 8);
    oval(c, '#4a4860', 146, 92, 8, 8); oval(c, '#8a8aa4', 144, 90, 3, 3);
  }, { outline: true }), 108, 124);
  const crew = [A.image(gunner(A, 0), 76, 118), A.image(gunner(A, 1), 36, 122)];
  let k = 0;          // the firing drill, 0 is the shot itself
  A.live((c, f) => {
    k = (f + 38) % 40;
    // the rammer at rest, and the firing cord to the touch hole
    stroke(c, INK, [[92, 202], [96, 126]], 5); stroke(c, '#a8784c', [[92, 202], [96, 126]], 3);
    rect(c, '#3a2c28', 92, 120, 10, 10);
    const hand = k > 34 || k < 2 ? [136, 164] : [132, 170];
    stroke(c, '#e8d8b0', curve([hand, [148, 184], [158, 178]]), 1);
    // the gun fires out over the water
    const P = (along, side) => [249 + along * 0.86 + side * 0.51, 145 - along * 0.51 + side * 0.86];
    burst(c, (k + 0.6) / 33, ...P(0, 0), { kind: 'cannon', r: 25, dir: -0.535, seed: Math.floor((f + 38) / 40), n: 15, wind: 12, rise: 0.6, cols: ['#6c5c6c', '#a08c90', '#d4c0b4', '#fff0dc'], light: [0.2, 0.9] });
  });
  A.image(A.bake('c21_cr_shot', 110, 60, c => {          // a stack of round shot
    for (const [x, y] of [[16, 46], [38, 48], [60, 46], [82, 48], [27, 29], [49, 30], [71, 29], [38, 13], [60, 13]]) { oval(c, '#2c2a38', x, y, 12, 11); oval(c, '#54526a', x - 3, y - 3, 6, 5); rect(c, '#b8b8d0', x - 5, y - 6, 3, 2); }
  }, { outline: true }), 0, 190);
  const man = A.image(colonel(A, [0, 0, 0]), 300, 64);
  A.live((c, f) => {          // sparks on the wind
    const r = rnd(2);
    for (let i = 0; i < 24; i++) rect(c, i % 3 ? '#ffb45c' : '#5a4c52', (r() * 500 + f * (1 + r() * 2)) % 500 - 10, (r() * 200 + 300 - f * (0.6 + r())) % 200 + 20, 2, 2);
  });
  return {
    tick(t) {
      crew[0].setTexture(gunner(A, k > 34 || k < 2 ? 1 : 0));
      crew[1].setTexture(gunner(A, 0));
      man.setTexture(colonel(A, talkFace(t, false, 1))).setPosition(300 + 24 * (1 - ease(t / 900)), 64 + Math.sin(t / 900));
      zoomTo(A, 1.12 - 0.1 * ease(t / 10000), 130 + 180 * ease(t / 10000), 130);
    }
  };
}

// ---------------------------------------------------------------- shot 2: Edo Bay

// An American paddle frigate, bow to the left. guns runs its barrels out.
function frigate(A, guns) {
  return A.bake(`c21_frigate_${guns}`, 280, 170, c => {
    const wood = '#3a2a2a';
    stroke(c, wood, [[40, 134], [12, 115]], 4, 2);
    for (const [x, top] of [[74, 20], [142, 6], [216, 24]]) {
      stroke(c, wood, [[x, 134], [x + 3, top]], 5, 2);
      for (const [y, w] of [[top + 14, 20], [top + 34, 28], [top + 58, 36]]) {
        stroke(c, wood, [[x - w, y + 1], [x + w, y - 1]], 3);
        for (let i = -w + 3; i < w - 2; i += 8) oval(c, i % 16 ? '#e8dcc4' : '#cabca4', x + i + 3, y + 3, 5, 3);
      }
    }
    for (const [a, b] of [[[24, 126], [77, 22]], [[77, 22], [145, 8]], [[145, 8], [219, 26]], [[219, 26], [257, 126]], [[145, 8], [100, 130]], [[145, 8], [196, 130]], [[77, 22], [40, 130]], [[219, 26], [250, 130]]]) stroke(c, '#4a3c40', [a, b], 1);
    // the tall funnel
    poly(c, '#1c1820', [[164, 134], [168, 66], [188, 66], [192, 134]]);
    onto(c, () => { rect(c, '#54485a', 170, 66, 5, 70); rect(c, '#8a2c2c', 164, 74, 30, 7); });
    oval(c, '#0c0a10', 178, 66, 10, 3);
    const hull = curve([[16, 122], [44, 128], [90, 130], [190, 130], [240, 126], [272, 118], [266, 142], [250, 158], [70, 158], [40, 146]], true, 4);
    poly(c, '#221c28', hull);
    onto(c, () => {
      rect(c, '#54485c', 0, 126, 280, 3);
      rect(c, '#e8dcc8', 0, 136, 280, 9);
      for (let x = 42; x < 264; x += 16) rect(c, '#181420', x, 137, 8, 7);
      rect(c, '#8a2c2c', 0, 152, 280, 8);
      poly(c, '#181420', [[220, 110], [290, 110], [290, 170], [240, 170]]);
    });
    if (guns) for (let x = 42; x < 264; x += 16) { rect(c, '#68687c', x + 1, 139, 7, 4); rect(c, '#b8b8cc', x + 1, 139, 7, 1); oval(c, '#0c0a10', x + 2, 141, 2, 2); }
    // the paddle box amidships
    oval(c, '#2c2432', 126, 142, 30, 28);
    c.clearRect(0, 159, 280, 11);          // below the waterline
    for (let a = 0; a <= 6; a++) stroke(c, '#6c5c70', [[126, 146], [126 + Math.cos(Math.PI + a * Math.PI / 6) * 27, 146 + Math.sin(Math.PI + a * Math.PI / 6) * 25]], 2);
    oval(c, '#c8a048', 126, 145, 7, 7);
    for (let x = 92; x < 162; x += 8) rect(c, '#e8dcc8', x, 116, 2, 12);
    rect(c, '#e8dcc8', 92, 115, 70, 2);
    // the flag at the stern
    stroke(c, wood, [[262, 122], [268, 88]], 2);
    for (let i = 0; i < 7; i++) rect(c, i % 2 ? '#f4ecd8' : '#b8282c', 248, 88 + i * 3, 20, 3);
    rect(c, '#263c6c', 257, 88, 11, 10);
    for (let y = 90; y < 97; y += 3) for (let x = 259; x < 267; x += 3) rect(c, '#f4ecd8', x, y, 1, 1);
  }, { outline: '#18101c' });
}

// A Japanese rowing boat with its oarsman at the stern.
function wasen(A, pose) {
  return A.bake(`c21_wasen_${pose}`, 80, 46, c => {
    poly(c, '#a8784c', curve([[4, 26], [20, 32], [56, 32], [76, 22], [66, 40], [20, 40]], true, 3));
    onto(c, () => { rect(c, '#7a5030', 0, 35, 80, 8); rect(c, '#d8a870', 0, 30, 80, 2); });
    for (const x of [26, 42]) { blob(c, '#2c4a7a', [[x - 6, 32], [x - 4, 20], [x + 4, 20], [x + 6, 32]]); oval(c, '#c89068', x, 17, 4, 4); poly(c, '#d8c08a', [[x - 9, 17], [x, 10], [x + 9, 17]]); }
    const s = pose ? 3 : 0;
    blob(c, '#386090', [[56, 30], [58 - s, 14], [66 - s, 13], [66, 30]]);
    oval(c, '#c89068', 62 - s, 10, 4, 4); rect(c, '#f4f0e4', 58 - s, 7, 9, 2);
    stroke(c, '#c89068', [[60 - s, 18], [69, 24 + s]], 3); stroke(c, '#5a3a24', [[64, 18 + s], [78, 44]], 2);
  }, { outline: true });
}

// A samurai from behind: tied topknot, a jacket with his family crest, two swords.
function guard(A, sway) {
  return A.bake(`c21_edoguard_${sway}`, 150, 140, c => {
    stroke(c, '#1c1420', [[44, 104], [4, 126]], 6, 4); stroke(c, '#1c1420', [[46, 118], [10, 138]], 5, 3);
    poly(c, '#34406a', curve([[22, 150], [28, 94], [42, 70], [64, 60], [88, 60], [110, 70], [124, 94], [132, 150]], true));
    onto(c, () => {
      poly(c, '#222a4c', [[86, 50], [150, 50], [150, 150], [96, 150]]);
      stroke(c, '#56669a', curve([[34, 104], [44, 76], [66, 64]]), 4, 2);
      stroke(c, '#222a4c', [[76, 66], [78, 150]], 2);
      stroke(c, '#c8262c', [[24, 126], [132, 122]], 9);
    });
    oval(c, '#e8e0d0', 76, 88, 10, 10); oval(c, '#34406a', 76, 88, 6, 6); oval(c, '#e8e0d0', 76, 88, 3, 3);
    stroke(c, '#c8a048', [[36, 108], [58, 120]], 5); stroke(c, '#e8e0d0', [[46, 114], [58, 120]], 3);
    poly(c, '#c89068', [[66, 46], [86, 46], [88, 62], [64, 62]]);
    poly(c, '#e8e0d0', [[62, 58], [76, 66], [90, 58], [92, 64], [76, 72], [60, 64]]);
    oval(c, '#d8a078', 58, 38, 4, 6); oval(c, '#d8a078', 94, 38, 4, 6);
    blob(c, '#1c141c', [[58, 44], [57, 24], [66, 14], [86, 14], [95, 24], [94, 44], [86, 52], [66, 52]]);
    onto(c, () => { stroke(c, '#4a3c50', curve([[62, 30], [68, 20], [78, 18]]), 3, 1); stroke(c, '#4a3c50', curve([[64, 48], [74, 40], [76, 24]]), 1); });
    const d = sway ? 2 : 0;
    stroke(c, '#1c141c', [[76, 18], [78 + d, 6], [90 + d, 3]], 8, 6);
    rect(c, '#f4f0e4', 72, 13, 10, 3);
  }, { outline: true });
}

// A fisherman in a straw hat and straw cape, pointing out to sea.
function fisher(A, sway) {
  return A.bake(`c21_edofisher_${sway}`, 130, 120, c => {
    const lift = sway ? 2 : 0;
    stroke(c, '#3a5a7a', [[76, 66], [96, 52 - lift], [112, 34 - lift]], 13, 8);
    stroke(c, '#c89068', [[108, 38 - lift], [122, 24 - lift]], 5, 3);
    poly(c, '#a8884c', curve([[18, 130], [28, 82], [44, 62], [62, 58], [80, 66], [94, 90], [100, 130]], true));
    onto(c, () => {
      const r = rnd(6);
      for (let i = 0; i < 150; i++) { const x = 16 + r() * 88, y = 60 + r() * 66; stroke(c, ['#c8ac68', '#806434', '#e0c884'][i % 3], [[x, y], [x + (x - 60) * 0.12, y + 9]], 1); }
      poly(c, '#80643c', [[72, 54], [110, 54], [110, 130], [82, 130]]);
    });
    oval(c, '#c89068', 58, 52, 13, 12);
    blob(c, '#d8bc7c', [[24, 50], [40, 36], [58, 24], [76, 36], [94, 50], [60, 56]]);
    onto(c, () => { for (let i = 0; i <= 8; i++) stroke(c, '#a8884c', [[59, 24], [24 + i * 9, 54]], 1); poly(c, '#b89c5c', [[59, 24], [96, 52], [70, 56]]); stroke(c, '#f0dc9c', [[58, 27], [34, 46]], 2); });
  }, { outline: true });
}

// The commodore in a navy coat and gold epaulettes, in a cut-in frame.
function commodore(A, blink) {
  return A.bake(`c21_commodore_${blink}`, 156, 148, c => {
    wash(c, ['#8ab8cc', '#e8dcc0', '#f4c894'], 0, 148, 0, 156);
    for (const [a, b] of [[[20, -4], [2, 150]], [[34, -4], [50, 150]], [[134, -4], [156, 140]], [[-4, 40], [60, 30]]]) stroke(c, '#6c5a5c', [a, b], 2);
    for (let y = 16; y < 140; y += 18) stroke(c, '#6c5a5c', [[18 - y * 0.12, y], [34 + y * 0.11, y]], 1);
    const k = document.createElement('canvas'); k.width = 156; k.height = 148;
    const p = k.getContext('2d', { willReadFrequently: true });
    poly(p, '#1e2a4c', curve([[8, 160], [18, 122], [42, 100], [62, 92], [96, 92], [118, 100], [142, 122], [150, 160]], true));
    onto(p, () => {
      poly(p, '#121a34', [[94, 80], [160, 80], [160, 160], [112, 160]]);
      stroke(p, '#34467a', curve([[20, 140], [34, 112], [58, 98]]), 4, 2);
      for (let y = 112; y < 148; y += 16) for (const x of [62, 96]) { oval(p, '#d8a838', x, y, 3, 3); rect(p, '#fff0a0', x - 1, y - 1, 1, 1); }
    });
    for (const [x, d] of [[34, -1], [124, 1]]) { for (let i = -2; i <= 2; i++) stroke(p, i % 2 ? '#c8942c' : '#eec45a', [[x + i * 6 + d * 3, 108], [x + i * 7 + d * 6, 123]], 4, 3); oval(p, '#e8b84a', x + d * 2, 106, 17, 7); oval(p, '#fff0a8', x - 3, 104, 7, 2); }
    poly(p, '#1e2a4c', [[56, 88], [79, 100], [102, 88], [100, 106], [79, 112], [58, 106]]);
    oval(p, '#d89c78', 47, 60, 5, 9); oval(p, '#d89c78', 111, 60, 5, 9);
    head(p, 79, 22, 96, 31, '#e6ac86', '#c08866', 0.68);
    blob(p, '#4a3428', [[50, 56], [46, 30], [58, 14], [84, 8], [104, 16], [113, 32], [108, 58], [104, 34], [86, 26], [70, 30], [58, 28], [55, 40], [56, 56]]);
    onto(p, () => { stroke(p, '#7a5c44', curve([[56, 20], [72, 14], [92, 16]]), 3, 1); stroke(p, '#6a4c38', curve([[60, 28], [70, 18], [86, 16]]), 2); });
    blob(p, '#4a3428', [[49, 46], [56, 48], [56, 66], [60, 74], [52, 70]]); blob(p, '#3c2a22', [[109, 46], [102, 48], [102, 66], [98, 74], [106, 70]]);
    stroke(p, '#9c6448', [[81, 48], [85, 70], [76, 72]], 2);
    stroke(p, '#7a3c30', [[68, 83], [79, 81], [90, 83]], 2); stroke(p, '#c08866', [[72, 88], [86, 88]], 1);
    eyes(p, 64, 95, 52, blink, { iris: '#3c4c5c', look: -2, lid: '#e6ac86' });
    stroke(p, '#4a3428', [[54, 45], [64, 43], [74, 47]], 4, 3); stroke(p, '#4a3428', [[84, 47], [95, 42], [106, 43]], 3, 4);
    stroke(p, '#c08866', [[60, 66], [65, 80]], 1); stroke(p, '#b07a5c', [[96, 66], [93, 80]], 1);
    for (const d of [-1, 1]) {          // the high collar of his uniform, open at the throat
      const X = v => 79 + d * v, wing = [[X(3), 101], [X(22), 85], [X(26), 100], [X(20), 112], [X(5), 114]];
      poly(p, '#26345c', wing); stroke(p, '#e8b84a', [[X(3), 101], [X(22), 85]], 2); stroke(p, '#e8b84a', [[X(8), 110], [X(19), 100]], 2);
    }
    outline(p, 156, 148);
    c.drawImage(k, 0, 0);
    for (const [col, i] of [['#2a1420', 0], ['#e8b84a', 2], ['#8a5a24', 4]]) { rect(c, col, i, i, 156 - i * 2, 2); rect(c, col, i, 146 - i, 156 - i * 2, 2); rect(c, col, i, i, 2, 148 - i * 2); rect(c, col, 154 - i, i, 2, 148 - i * 2); }
  });
}

function edobay(A) {
  A.image(A.bake('c21_edo_bg', W, H, c => {
    wash(c, ['#4f8cbc', '#94c4d4', '#e8e4d0', '#f8d4ac'], 0, 140);
    cloud(c, 210, 32, 1.1, ['#b0b8d0', '#eee8ea', '#fffcf4'], 4); cloud(c, 400, 52, 1.4, ['#b0b8d0', '#eee8ea', '#fffcf4'], 9); cloud(c, 320, 108, 0.8, ['#d8b4bc', '#f8dcd0', '#fff0e0'], 13);
    // Mount Fuji far across the water
    poly(c, '#7c8cb8', curve([[-20, 140], [30, 116], [66, 74], [78, 66], [96, 68], [106, 66], [118, 74], [156, 116], [210, 140]]));
    poly(c, '#f8f4f4', [[66, 75], [78, 66], [96, 68], [106, 66], [118, 75], [126, 88], [114, 82], [108, 94], [98, 80], [92, 92], [82, 80], [72, 92], [68, 82], [56, 88]]);
    poly(c, '#d0d4ec', [[96, 68], [106, 66], [118, 75], [126, 88], [114, 82], [108, 94], [104, 76]]);
    poly(c, '#5c7894', curve([[120, 140], [180, 126], [240, 134], [300, 122], [370, 132], [430, 118], [490, 128], [490, 140]]));
    poly(c, '#44607c', curve([[260, 140], [330, 132], [400, 138], [460, 130], [490, 134], [490, 140]]));
    wash(c, ['#c8e0d8', '#5ca4b8', '#2c7490', '#14506c'], 140, H);
    rect(c, '#f4f4e4', 0, 140, W, 1);
    for (const [x, y] of [[196, 141], [222, 142], [456, 141]]) { poly(c, '#e8e0cc', [[x, y - 12], [x + 7, y - 2], [x, y - 2]]); rect(c, '#54382c', x - 5, y - 2, 14, 3); }
  }));
  A.live((c, f) => glints(c, f, 144, 236, ['#d4f0e8', '#7cc0c8', '#1c5c7c'], 7, 120));
  const far = A.image(frigate(A, 0), 44, 96).setScale(0.45);
  const ship = A.image(frigate(A, 0), 150, 30);
  A.live((c, f) => {
    const x = ship.x, y = ship.y;
    plume(c, f, x + 178, y + 64, { kind: 'funnel', h: 78, r0: 5, r1: 23, wind: 138, bend: 1.15, n: 22, life: 92, seed: 3, light: [-0.7, -0.7], cols: ['#17131d', '#2e2633', '#52464f', '#8c7c80', '#c0aca4'] });
    plume(c, f + 5, far.x + 80, far.y + 30, { kind: 'funnel', h: 34, r0: 2, r1: 10, wind: 60, life: 96, seed: 4, light: [-0.7, -0.7], cols: ['#3a3442', '#5c5468', '#8c8490', '#c8c0c0'] });
    for (let i = 0; i < 22; i++) {          // foam at the bow and behind the wheel
      const k = ((f * 0.6 + i * 5) % 22) / 22;
      rect(c, i % 2 ? '#e8fcf8' : '#a8dcdc', x + 46 + (i % 2 ? k * 40 : 90 + k * 160), y + 154 + Math.sin(i * 3 + f / 3) * 2 + k * 8, 10 - k * 6, 2);
    }
  });
  const boats = [A.image(wasen(A, 0), 96, 164), A.image(wasen(A, 1), 386, 182)];
  A.image(A.bake('c21_edo_shore', W, H, c => {
    // the dark headland we watch from
    poly(c, '#4c5c3c', curve([[-10, 196], [50, 188], [110, 204], [170, 212], [214, 226], [250, 248], [262, H], [-10, H]]));
    onto(c, () => {
      const r = rnd(3);
      for (let i = 0; i < 300; i++) { const x = r() * 260, y = 188 + r() * 80; stroke(c, r() > 0.5 ? '#74844c' : '#34442c', [[x, y], [x + 2, y - 4]], 1); }
    });
    blob(c, '#6c6470', [[220, 270], [228, 240], [252, 232], [282, 244], [296, 270]]);
    onto(c, () => poly(c, '#8c8490', [[226, 244], [252, 234], [262, 240], [238, 256]]));
    // a leaning pine at the right edge
    c.save(); c.translate(8, 0);
    stroke(c, '#4a2c24', curve([[470, 270], [456, 200], [468, 150], [444, 108], [412, 92]]), 20, 6);
    stroke(c, '#7a5040', curve([[464, 270], [450, 200], [462, 150], [440, 110]]), 4, 2);
    stroke(c, '#4a2c24', curve([[462, 146], [484, 112], [492, 96]]), 8, 4);
    for (const [x, y, w] of [[424, 84, 38], [464, 66, 40], [480, 108, 34], [448, 98, 28]]) {
      blob(c, '#1e4438', [[x - w, y + 6], [x - w * 0.6, y - 9], [x, y - 14], [x + w * 0.6, y - 8], [x + w, y + 6], [x, y + 12]]);
      blob(c, '#306450', [[x - w * 0.8, y + 1], [x - w * 0.45, y - 10], [x + 2, y - 13], [x + w * 0.5, y - 6], [x, y]]);
      for (let i = -w + 4; i < w - 2; i += 6) stroke(c, '#4c8c64', [[x + i, y - 4], [x + i - 3, y - 10 + Math.abs(i) * 0.15]], 1);
    }
    c.restore();
  }, { outline: true }));
  const man = A.image(guard(A, 0), 14, 118);
  const old = A.image(fisher(A, 0), 134, 150);
  const inset = A.image(commodore(A, 0), W, 70).setVisible(false);
  let cut = null;
  return {
    tick(t, say) {
      ship.x = 204 - 78 * ease(t / 14000); ship.y = 30 + Math.sin(t / 900) * 1.5;
      far.x = 30 + t * 0.0012; far.y = 92 + Math.sin(t / 1100 + 2);
      boats.forEach((b, i) => { b.setTexture(wasen(A, (Math.floor(t / 320) + i) % 2)).setY((i ? 184 : 166) + Math.sin(t / 500 + i * 2) * 1.6); b.x = (i ? 374 : 100) + t * (i ? -0.0022 : 0.0026); });
      man.setTexture(guard(A, talkFace(t, false, 0)[2]));
      old.setTexture(fisher(A, Math.floor(t / 800) % 2));
      if (say.line >= 1 && cut === null) cut = t;
      if (cut !== null) {
        const k = ease((t - cut) / 450);
        inset.setVisible(true).setTexture(commodore(A, talkFace(t, false, 3)[1])).setPosition(W - 166 * k, 70);
        ship.setTexture(frigate(A, t - cut > 500 ? 1 : 0));
      }
      zoomTo(A, 1.1 - 0.08 * ease(t / 9000), 200, 120);
    }
  };
}

// ---------------------------------------------------------------- shot 3: two empires, one rift

// A tsar in his ermine mantle and imperial crown, chest up, 180 x 200.
function tsar(A, blink) {
  return A.bake(`c21_tsar_${blink}`, 180, 200, c => {
    poly(c, '#1e4438', curve([[24, 214], [34, 146], [56, 118], [80, 108], [104, 108], [128, 118], [148, 146], [156, 214]], true));
    onto(c, () => {
      poly(c, '#143028', [[104, 100], [180, 100], [180, 214], [120, 214]]);
      poly(c, '#58a8d8', [[46, 120], [68, 112], [132, 214], [102, 214]]); stroke(c, '#a8dcf4', [[52, 119], [114, 214]], 3);
      for (let y = 130; y < 190; y += 18) oval(c, '#e8b84a', 100, y, 3.5, 3.5);
      oval(c, '#e8e8f4', 122, 156, 9, 9); oval(c, '#e8b84a', 122, 156, 5, 5); rect(c, '#b8282c', 120, 154, 4, 4);
    });
    // the mantle of white ermine over both shoulders
    for (const d of [-1, 1]) {
      const X = v => 90 + d * v;
      blob(c, '#f4f0e8', [[X(22), 104], [X(54), 116], [X(74), 152], [X(82), 214], [X(48), 214], [X(46), 150], [X(30), 122]]);
      for (const [x, y] of [[36, 118], [54, 130], [62, 154], [56, 178], [70, 172], [66, 200], [52, 204], [46, 134]]) { stroke(c, '#1c1620', [[X(x), y], [X(x + 1), y + 7]], 3, 1); }
    }
    stroke(c, '#e8b84a', curve([[52, 128], [70, 156], [90, 166], [110, 156], [128, 128]]), 3);
    poly(c, '#c89070', [[76, 90], [104, 90], [104, 110], [76, 110]]);
    poly(c, '#a8242c', [[68, 102], [90, 108], [112, 102], [110, 118], [90, 124], [70, 118]]); stroke(c, '#e8b84a', curve([[70, 104], [90, 111], [110, 104]]), 2);
    oval(c, '#d89c78', 58, 76, 5, 9); oval(c, '#d89c78', 122, 76, 5, 9);
    head(c, 90, 44, 110, 31, '#ecb890', '#c8906e', 0.5);
    blob(c, '#8a5a34', [[58, 56], [66, 54], [65, 74], [70, 90], [62, 88], [58, 74]]); blob(c, '#70482c', [[122, 56], [114, 54], [115, 74], [110, 90], [118, 88], [122, 74]]);
    stroke(c, '#a86c4c', [[89, 68], [86, 85], [93, 87]], 2);
    blob(c, '#8a5a34', [[90, 89], [101, 91], [112, 88], [106, 96], [90, 94], [74, 96], [68, 88], [79, 91]]);
    stroke(c, '#8a3c30', [[84, 101], [90, 100], [97, 101]], 2);
    eyes(c, 76, 104, 71, blink, { iris: '#3c5c70', look: 2 });
    stroke(c, '#70482c', [[65, 62], [76, 60], [86, 63]], 3, 2); stroke(c, '#70482c', [[94, 63], [104, 60], [115, 62]], 2, 3);
    // the imperial crown, two halves set with stones
    for (const d of [-1, 1]) {
      const X = v => 90 + d * v;
      blob(c, '#e8e4f0', [[X(3), 48], [X(4), 18], [X(14), 16], [X(27), 26], [X(31), 40], [X(30), 48]]);
      for (const [x, y] of [[10, 24], [18, 28], [24, 36], [12, 36], [20, 44], [8, 44]]) { oval(c, '#a8b4d8', X(x), y, 2, 2); rect(c, '#ffffff', X(x) - 1, y - 1, 1, 1); }
    }
    stroke(c, '#e8b84a', [[90, 48], [90, 16]], 6);
    oval(c, '#b8282c', 90, 11, 5, 6); rect(c, '#fff0a8', 89, 0, 2, 7); rect(c, '#fff0a8', 86, 2, 8, 2);
    rect(c, '#e8b84a', 58, 45, 64, 9); rect(c, '#fff0a8', 58, 45, 64, 2);
    for (let x = 64; x < 120; x += 13) oval(c, x % 2 ? '#3c6cb8' : '#b8282c', x, 50, 3, 3);
  }, { outline: true });
}

// A shogun in black court robes and a lacquered cap, holding his flat tablet.
function shogun(A, blink) {
  return A.bake(`c21_shogun_${blink}`, 180, 200, c => {
    poly(c, '#24202e', curve([[6, 214], [14, 150], [40, 120], [74, 108], [106, 108], [140, 120], [166, 150], [174, 214]], true));
    onto(c, () => {
      poly(c, '#16121e', [[100, 100], [180, 100], [180, 214], [118, 214]]);
      stroke(c, '#4c4664', curve([[14, 176], [36, 134], [66, 116]]), 6, 2); stroke(c, '#4c4664', curve([[168, 180], [146, 136], [116, 116]]), 4, 2);
      for (const [x, y] of [[40, 160], [144, 164], [60, 196], [124, 198]]) { oval(c, '#3c3650', x, y, 10, 10); oval(c, '#24202e', x, y, 6, 6); oval(c, '#3c3650', x, y, 2, 2); }
    });
    poly(c, '#c8946c', [[76, 90], [104, 90], [104, 112], [76, 112]]);
    poly(c, '#f4f0e8', [[70, 104], [90, 130], [110, 104], [102, 102], [90, 116], [78, 102]]);
    oval(c, '#dca478', 56, 74, 6, 10); oval(c, '#dca478', 124, 74, 6, 10);
    head(c, 90, 40, 108, 33, '#e8b488', '#c48e66', 0.66);
    blob(c, '#1c141c', [[57, 46], [66, 44], [64, 68], [58, 74]]); blob(c, '#1c141c', [[123, 46], [114, 44], [116, 68], [122, 74]]);
    stroke(c, '#a87050', [[91, 64], [95, 82], [87, 84]], 2);
    stroke(c, '#6a2c24', [[82, 95], [90, 93], [98, 95]], 2);
    blob(c, '#2c2028', [[90, 89], [100, 91], [106, 100], [98, 94], [82, 94], [74, 100], [80, 91]]);
    blob(c, '#2c2028', [[86, 104], [94, 104], [90, 114]]);
    eyes(c, 75, 105, 68, blink, { lid: '#e8b488', look: -2 });
    stroke(c, '#1c141c', [[64, 60], [75, 57], [86, 61]], 3, 2); stroke(c, '#1c141c', [[94, 61], [105, 57], [116, 60]], 2, 3);
    // the cap, with its stiff tail standing behind
    blob(c, '#100c16', [[94, 26], [98, 4], [112, 0], [118, 10], [114, 30]]);
    blob(c, '#1c1826', [[56, 46], [58, 30], [72, 20], [108, 20], [122, 30], [124, 46], [90, 40]]);
    onto(c, () => stroke(c, '#4c4664', curve([[62, 34], [76, 25], [100, 24]]), 3, 1));
    stroke(c, '#e8e0d0', curve([[58, 46], [64, 74], [78, 102], [90, 108]]), 1); stroke(c, '#e8e0d0', curve([[122, 46], [116, 74], [102, 102], [90, 108]]), 1);
    // hands and the tablet
    poly(c, '#d8b47c', [[84, 130], [98, 130], [102, 186], [82, 186]]); onto(c, () => rect(c, '#f0d8a0', 85, 130, 4, 56));
    for (const d of [-1, 1]) {
      const X = v => 92 + d * v;
      blob(c, '#24202e', [[X(12), 168], [X(34), 156], [X(62), 180], [X(56), 200], [X(20), 190]]);
      blob(c, '#dca478', [[X(4), 172], [X(16), 168], [X(20), 182], [X(8), 188]]);
    }
  }, { outline: true });
}

function crossroads(A) {
  A.image(A.bake('c21_two_bg', W, H, c => {
    // Russia: a winter evening over Saint Petersburg
    wash(c, ['#1c2450', '#3c4c80', '#8c7ca4', '#e8a8a0'], 0, 158);
    const cold = ['#3c4474', '#6c6c9c', '#b0a0c0'];
    cloud(c, 60, 40, 1.2, cold, 3); cloud(c, 180, 92, 0.9, cold, 8);
    wash(c, ['#8c90b8', '#d8dcf0', '#a8b0d4'], 156, H);
    for (let x = 0; x < 260; x += 28) { const h = 18 + (x * 7) % 14; rect(c, x % 56 ? '#a86c64' : '#c8a064', x, 158 - h, 26, h); rect(c, '#eef0fc', x - 1, 158 - h - 4, 28, 5); for (let i = x + 4; i < x + 24; i += 7) rect(c, '#ffd070', i, 158 - h + 6, 3, 5); }
    const dome = (x, y, rx, ry, drum) => {
      rect(c, '#d8c4bc', x - rx, y, rx * 2, drum);
      for (let i = x - rx + 3; i < x + rx - 2; i += 6) rect(c, '#5c4c6c', i, y + 3, 2, drum - 6);
      blob(c, '#d8982c', [[x - rx - 1, y], [x - rx * 0.86, y - ry * 0.6], [x - rx * 0.4, y - ry], [x, y - ry - 2], [x + rx * 0.4, y - ry], [x + rx * 0.86, y - ry * 0.6], [x + rx + 1, y]]);
      stroke(c, '#ffe490', curve([[x - rx * 0.7, y - 3], [x - rx * 0.5, y - ry * 0.7], [x - 2, y - ry]]), 3, 1);
      rect(c, '#e8b84a', x - 3, y - ry - 9, 6, 8); rect(c, '#e8b84a', x, y - ry - 17, 1, 9); rect(c, '#e8b84a', x - 2, y - ry - 15, 5, 1);
    };
    rect(c, '#d8c4bc', 56, 120, 92, 38); poly(c, '#eef0fc', [[52, 121], [102, 108], [152, 121]]);
    for (let x = 62; x < 146; x += 9) { rect(c, '#f4e4dc', x - 2, 126, 2, 32); rect(c, '#8c6c74', x, 126, 3, 32); }
    rect(c, '#a890a4', 122, 121, 26, 37); for (let x = 125; x < 146; x += 9) rect(c, '#6c5470', x, 126, 3, 32);
    dome(102, 84, 26, 30, 30); dome(62, 108, 9, 12, 14); dome(142, 108, 9, 12, 14);
    rect(c, '#e8c870', 190, 112, 26, 46); rect(c, '#eef0fc', 188, 108, 30, 5); rect(c, '#e8c870', 196, 92, 14, 17); poly(c, '#ffd75e', [[199, 92], [203, 48], [207, 92]]); rect(c, '#5c4c6c', 199, 122, 8, 14);
    stroke(c, '#e8ecfc', [[0, 176], [250, 172]], 2);
    for (const x of [12, 178, 236]) { rect(c, '#6c4c54', x - 3, 129, 6, 8); rect(c, '#eef0fc', x - 4, 128, 8, 2); }
    for (const [x, y] of [[14, 214], [40, 196], [218, 204]]) { stroke(c, '#eef0f4', [[x, y], [x + 3, y - 90]], 5, 2); for (let i = 0; i < 9; i++) rect(c, '#2c2c44', x - 2 + i * 0.3, y - 8 - i * 9, 4, 2); for (const s of [-1, 1]) for (let j = 0; j < 3; j++) stroke(c, '#4c4468', [[x + 2, y - 46 - j * 14], [x + 2 + s * (16 - j * 3), y - 62 - j * 15]], 1); }
    // Japan: a spring morning under the mountain
    c.save();
    c.beginPath(); c.moveTo(268, 0); c.lineTo(490, 0); c.lineTo(490, H); c.lineTo(214, H); c.lineTo(246, 190); c.lineTo(228, 146); c.lineTo(256, 80); c.lineTo(240, 40); c.closePath(); c.clip();
    wash(c, ['#5ca0c8', '#a8d4dc', '#fbe4cc', '#ffcca8'], 0, 158);
    const warm = ['#d8b0c0', '#f8e4e0', '#fffaf4'];
    cloud(c, 340, 42, 1, warm, 5); cloud(c, 452, 82, 1.1, warm, 12);
    poly(c, '#8490c0', curve([[240, 158], [290, 130], [332, 92], [344, 86], [362, 88], [372, 86], [386, 94], [430, 132], [490, 150], [490, 158]]));
    poly(c, '#6c74a8', [[372, 86], [386, 94], [430, 132], [490, 150], [490, 158], [420, 158], [392, 122]]);
    poly(c, '#fbf8f8', [[332, 93], [344, 86], [362, 88], [372, 86], [386, 95], [394, 106], [382, 101], [376, 112], [366, 99], [358, 110], [348, 99], [340, 108], [336, 100], [322, 106]]);
    wash(c, ['#a8c078', '#789c58', '#4c7444'], 156, H);
    const roof = (x, y, w) => { poly(c, '#3c3c58', [[x - w, y + 6], [x - w * 0.7, y], [x - w * 0.4, y - 9], [x + w * 0.4, y - 9], [x + w * 0.7, y], [x + w, y + 6]]); stroke(c, '#7c7ca0', [[x - w, y + 5], [x + w, y + 5]], 2); };
    for (let i = 0; i < 5; i++) { const y = 148 - i * 17, w = 24 - i * 2.6; rect(c, '#b8483c', 442 - w * 0.55, y, w * 1.1, 14); rect(c, '#f4e8d4', 442 - w * 0.2, y + 3, w * 0.4, 9); roof(442, y - 2, w + 6); }
    stroke(c, '#c8a048', [[442, 72], [442, 52]], 2);
    for (const [x, y, w] of [[288, 168, 26], [330, 160, 22], [368, 172, 30], [414, 162, 20]]) { rect(c, '#f0e4cc', x - w * 0.8, y, w * 1.6, 18); rect(c, '#5c4030', x - 5, y + 5, 10, 13); roof(x, y, w); }
    for (const y of [196, 208, 222]) { for (let x = 230; x < 490; x += 9) stroke(c, '#c8dc94', [[x + y % 7, y], [x + y % 7 + 3, y - 4]], 1); stroke(c, '#a8d4dc', [[240, y + 4], [490, y + 2]], 2); }
    stroke(c, '#4a2c30', curve([[490, 214], [462, 168], [470, 120], [446, 84]]), 12, 3);
    stroke(c, '#4a2c30', curve([[466, 132], [430, 108], [404, 110]]), 6, 2);
    const r = rnd(14);
    for (const [x, y, s] of [[446, 80, 24], [468, 112, 22], [410, 106, 16], [480, 68, 20], [432, 64, 16]]) {
      for (let i = 0; i < 60; i++) { const a = r() * 7, d = Math.sqrt(r()) * s; oval(c, ['#e88cac', '#ffb8cc', '#ffdce4'][Math.floor(i / 20)], x + Math.cos(a) * d, y + Math.sin(a) * d * 0.6 - (i / 20) * 1.5, 4.5 - i / 24, 4 - i / 26); }
    }
    c.restore();
    stroke(c, '#fff4d8', [[268, 0], [240, 40], [256, 80], [228, 146], [246, 190], [214, H]], 3);
    // ground the heroes stand on, a ridge in front of both
    poly(c, '#2c2448', curve([[-10, 216], [70, 208], [160, 214], [240, 206], [330, 213], [420, 207], [490, 214]]).concat([[490, H], [-10, H]]));
    stroke(c, '#c8b4dc', curve([[-10, 216], [70, 208], [160, 214], [240, 206], [330, 213], [420, 207], [490, 214]]), 2);
  }));
  A.live((c, f) => {
    const r = rnd(31);
    for (let i = 0; i < 70; i++) {          // snow on one side
      const s = 0.5 + r(), x = (r() * 240 + Math.sin(f / 8 + i) * 7) % 238, y = (r() * 230 + f * s) % 230;
      if (x < 250 - y * 0.14) rect(c, '#f4f6ff', x, y, s > 1.1 ? 2 : 1, s > 1.1 ? 2 : 1);
    }
    for (let i = 0; i < 46; i++) {          // petals on the other
      const s = 0.6 + r(), x = 250 + ((r() * 250 - f * s * 1.2) % 232 + 232) % 232, y = (r() * 230 + f * s * 0.9) % 230;
      rect(c, ['#ffb8cc', '#ffdce4', '#f48cb0'][i % 3], x + Math.sin(f / 5 + i) * 4, y, (f + i) % 8 < 4 ? 3 : 2, 2);
    }
    [[12, 16], [178, -12], [236, -14]].forEach(([x, lean], i) => plume(c, f + i * 11, x, 129, { h: 30, r0: 1.3, r1: 5.5, wind: lean * 1.2, n: 13, life: 110, seed: i, cols: ['#7c749c', '#a49cc0', '#ccc4dc', '#f0e8f4'] }));
  });
  A.live((c, f) => {          // a three horse sleigh on the snow, a boat on the paddy canal
    const x = Math.min(112, -70 + f * 2.2), y = 190;
    const P = pts => pts.map(([a, b]) => [x + a, y + b]);
    {
      poly(c, '#7a2c34', P([[-4, -10], [20, -8], [22, 0], [0, 0]])); stroke(c, '#e8b84a', P([[-8, -4], [-2, 4], [24, 4], [28, 0]]), 1);
      blob(c, '#3c3454', P([[2, -10], [4, -20], [12, -20], [15, -9]])); rect(c, '#d8a47c', x + 6, y - 25, 5, 5); rect(c, '#2c2038', x + 5, y - 28, 8, 4);
      for (const [dx, dy, col] of [[34, -3, '#4c3028'], [40, 1, '#2c1c1c'], [46, 5, '#6c4430']]) {
        const step = x < 112 && (f + dx) % 4 < 2 ? 2 : -2;
        for (const l of [-9, -5, 6, 9]) stroke(c, col, P([[dx + l, dy - 6], [dx + l + (l % 2 ? step : -step), dy + 3]]), 2);
        oval(c, col, x + dx, y + dy - 9, 11, 5); stroke(c, col, P([[dx + 7, dy - 11], [dx + 14, dy - 19]]), 5, 3); oval(c, col, x + dx + 16, y + dy - 19, 4, 3);
      }
      stroke(c, '#e8b84a', curve(P([[36, -18], [44, -30], [52, -18]])), 1);
    }
    const bx = Math.max(300, 500 - f * 1.4), by = 197 + Math.sin(f / 6);
    {
      poly(c, '#6c4430', [[bx - 18, by - 4], [bx + 18, by - 4], [bx + 11, by + 3], [bx - 11, by + 3]]);
      poly(c, '#2c4a7a', [[bx - 5, by - 4], [bx - 3, by - 14], [bx + 3, by - 14], [bx + 5, by - 4]]); poly(c, '#d8c08a', [[bx - 9, by - 15], [bx, by - 21], [bx + 9, by - 15]]);
      stroke(c, '#4a3024', [[bx + 2, by - 10], [bx + 20, by + 5]], 1);
    }
  });
  const rulers = [A.image(tsar(A, 0), -34, 72), A.image(shogun(A, 0), 334, 72)];
  let now = 0, opened = null;
  A.live((c, f) => {
    if (opened === null) return;
    riftTear(c, f, 240, 92, ease((now - opened) / 900));
  });
  const party = heroParty(A, { land: 0 });
  let landed = null, shown = false;
  return {
    tick(t, say) {
      now = t;
      const gone = opened === null ? 0 : ease((t - opened) / 600), come = ease(t / 1100);
      rulers[0].setTexture(tsar(A, talkFace(t, false, 1)[1])).setPosition(-34 - 40 * (1 - come) - 200 * gone, 72 + Math.sin(t / 900));
      rulers[1].setTexture(shogun(A, talkFace(t, false, 4)[1])).setPosition(334 + 40 * (1 - come) + 200 * gone, 72 + Math.sin(t / 900 + 2));
      if (say.line >= 1 && opened === null) {
        opened = t;
        A.scene.cameras.main.flash(420, 201, 184, 255); A.scene.cameras.main.shake(600, 0.008);
      }
      if (opened !== null) {
        if (!shown) { shown = true; landed = t - opened; }
        party.tick(t - opened - 500 + landed);
      } else party.tick(-2000);
      zoomTo(A, opened === null ? 1.14 - 0.12 * ease(t / 7000) : 1.02 + 0.08 * ease((t - opened) / 6000), 240, opened === null ? 150 : 90);
    }
  };
}

// ---------------------------------------------------------------- ending 1: war at sea, then the factories

// A steel battleship of 1905, bow to the right.
function battleship(A) {
  return A.bake('c21_battleship', 300, 130, c => {
    for (const x of [78, 222]) {
      stroke(c, '#3c4454', [[x, 90], [x, 8]], 5, 2);
      rect(c, '#545c70', x - 10, 34, 20, 7); stroke(c, '#3c4454', [[x - 24, 22], [x + 24, 22]], 2);
      for (const d of [-1, 1]) stroke(c, '#3c4454', [[x, 14], [x + d * 40, 96]], 1);
    }
    for (const x of [122, 164]) { poly(c, '#6c7488', [[x, 94], [x + 2, 40], [x + 22, 40], [x + 24, 94]]); onto(c, () => { rect(c, '#8c94a8', x + 4, 40, 5, 54); rect(c, '#2c3040', x, 40, 26, 8); }); oval(c, '#14161e', x + 12, 40, 10, 3); }
    rect(c, '#8c94a8', 92, 74, 120, 24); rect(c, '#a8b0c0', 92, 74, 120, 3);
    rect(c, '#7c8498', 196, 58, 22, 18); rect(c, '#a8b0c0', 192, 56, 30, 4);
    for (let x = 98; x < 208; x += 10) rect(c, '#2c3040', x, 82, 4, 4);
    for (const [x, d] of [[60, -1], [240, 1]]) { stroke(c, '#545c70', [[x + d * 8, 88], [x + d * 50, 84]], 6, 4); blob(c, '#8c94a8', [[x - 20, 98], [x - 16, 82], [x, 77], [x + 16, 82], [x + 20, 98]]); rect(c, '#b8c0d0', x - 10, 81, 16, 3); }
    const hull = [[10, 96], [100, 94], [220, 94], [294, 90], [280, 104], [290, 124], [24, 124]];
    poly(c, '#5c6478', hull);
    onto(c, () => { rect(c, '#848ca0', 0, 94, 300, 4); rect(c, '#3c4254', 0, 112, 300, 14); for (let x = 30; x < 276; x += 14) rect(c, '#222634', x, 102, 5, 4); poly(c, '#3c4254', [[10, 90], [40, 90], [50, 130], [20, 130]]); });
  }, { outline: '#141824' });
}

// A Japanese naval officer with field glasses, chest up, 180 x 200.
function admiral(A, blink, up) {
  return A.bake(`c21_admiral_${blink}${up}`, 180, 200, c => {
    poly(c, '#1c2038', curve([[20, 214], [30, 146], [52, 118], [76, 108], [106, 108], [130, 118], [152, 146], [162, 214]], true));
    onto(c, () => {
      poly(c, '#10142a', [[104, 100], [180, 100], [180, 214], [120, 214]]);
      stroke(c, '#343c64', curve([[32, 170], [44, 134], [68, 116]]), 5, 2);
      stroke(c, '#545c84', [[90, 116], [90, 214]], 2);
      for (let y = 134; y < 210; y += 18) { oval(c, '#d8a838', 97, y, 3.5, 3.5); rect(c, '#fff0a0', 95, y - 2, 2, 2); }
    });
    for (const x of [44, 136]) { poly(c, '#c8942c', [[x - 16, 130], [x + 14, 122], [x + 18, 132], [x - 12, 141]]); stroke(c, '#fff0a8', [[x - 12, 132], [x + 12, 126]], 2); }
    poly(c, '#c8946c', [[76, 90], [104, 90], [104, 112], [76, 112]]);
    poly(c, '#242a48', [[68, 102], [90, 108], [112, 102], [110, 118], [90, 122], [70, 118]]);
    stroke(c, '#d8a838', curve([[70, 104], [90, 110], [110, 104]]), 2);
    oval(c, '#dca478', 57, 72, 6, 10); oval(c, '#dca478', 123, 72, 6, 10);
    head(c, 90, 36, 108, 32, '#e6b084', '#c28c64', 0.52);
    blob(c, '#3c3840', [[58, 46], [66, 46], [65, 66], [60, 78], [56, 62]]); blob(c, '#2c2830', [[122, 46], [114, 46], [115, 66], [120, 78], [124, 62]]);
    stroke(c, '#a87450', [[91, 62], [95, 80], [88, 82]], 2);
    blob(c, '#8c8890', [[78, 96], [86, 101], [90, 99], [94, 101], [102, 96], [99, 106], [90, 111], [81, 106]]);
    stroke(c, '#5a2c24', [[83, 94], [90, 93], [97, 94]], 2);
    blob(c, '#5c5860', [[90, 85], [100, 86], [108, 93], [98, 91], [90, 90], [82, 91], [72, 93], [80, 86]]);
    eyes(c, 75, 105, 65, blink, { lid: '#e6b084', look: 2 });
    stroke(c, '#2c2830', [[64, 57], [75, 55], [86, 59]], 3, 3); stroke(c, '#2c2830', [[94, 59], [105, 55], [116, 57]], 3, 3);
    // the peaked naval cap
    blob(c, '#1c2038', [[48, 36], [52, 20], [70, 12], [96, 10], [122, 16], [132, 28], [128, 36], [90, 30]]);
    onto(c, () => stroke(c, '#3c4470', curve([[56, 24], [74, 15], [108, 15]]), 3));
    poly(c, '#10121e', [[55, 32], [125, 32], [123, 46], [57, 46]]);
    stroke(c, '#d8a838', [[56, 43], [124, 43]], 2);
    oval(c, '#d8a838', 90, 36, 6, 6); rect(c, '#fff0a0', 88, 33, 3, 3);
    blob(c, '#0c0c14', [[56, 45], [90, 43], [124, 45], [116, 53], [90, 50], [64, 53]]);
    stroke(c, '#6c70a0', curve([[66, 50], [90, 47], [114, 50]]), 1);
    // gloved hand holding the field glasses
    const y = up ? 164 : 170;
    stroke(c, '#181c32', [[164, 214], [142, 192], [118, y + 12]], 24, 16);
    for (const x of [90, 114]) { rect(c, '#22222e', x - 9, y - 22, 18, 30); rect(c, '#54546c', x - 7, y - 22, 4, 30); oval(c, '#0c0c14', x, y - 22, 9, 4); oval(c, '#6ca8d8', x, y - 22, 5, 2); }
    rect(c, '#c8942c', 92, y - 8, 20, 4);
    blob(c, '#f4f0e8', [[98, y], [116, y - 6], [128, y + 4], [122, y + 16], [104, y + 14]]);
    for (let i = 0; i < 3; i++) stroke(c, '#c0b8b0', [[104 + i * 6, y - 1], [108 + i * 6, y + 11]], 1);
  }, { outline: true });
}

function war(A) {
  A.image(A.bake('c21_war_bg', W, H, c => {
    wash(c, ['#2c3450', '#56607c', '#96909c', '#e8b490'], 0, 140);
    const storm = ['#2a3048', '#485068', '#747888'];
    cloud(c, 80, 36, 1.7, storm, 4); cloud(c, 250, 58, 1.2, storm, 9); cloud(c, 410, 26, 1.8, storm, 6); cloud(c, 340, 104, 0.8, ['#6c6478', '#a88c94', '#e8bcac'], 14);
    wash(c, ['#b8a498', '#54687c', '#2c4258', '#142438'], 140, H);
    rect(c, '#f4d0ac', 0, 140, W, 1);
    // the other fleet, far off and in trouble
    for (const [x, s] of [[40, 0.8], [112, 0.6], [170, 0.45]]) {
      poly(c, '#3c3c50', [[x - 34 * s, 138], [x - 30 * s, 133], [x - 8 * s, 133], [x - 6 * s, 122 + 8 * (1 - s)], [x, 122 + 8 * (1 - s)], [x + 2 * s, 133], [x + 30 * s, 133], [x + 36 * s, 141], [x - 30 * s, 141]]);
      stroke(c, '#3c3c50', [[x - 18 * s, 134], [x - 18 * s, 134 - 30 * s]], 1); stroke(c, '#3c3c50', [[x + 16 * s, 134], [x + 16 * s, 134 - 26 * s]], 1);
    }
  }));
  A.live((c, f) => {
    plume(c, f, 40, 128, { kind: 'city', h: 82, r0: 4.5, r1: 17, wind: 70, n: 19, life: 105, seed: 1, light: [0.4, -0.8], cols: ['#15161f', '#292a36', '#464854', '#787c88'], reach: 0.3 });
    plume(c, f + 7, 112, 130, { kind: 'city', h: 56, r0: 3, r1: 12, wind: 48, n: 16, life: 100, seed: 2, light: [0.4, -0.8], cols: ['#22232e', '#383a48', '#585a68', '#8c909c'], reach: 0.25 });
    fire(c, f, 40, 130, { w: 15, h: 9, seed: 1, sparks: 3 }); fire(c, f, 112, 131, { w: 9, h: 6, seed: 2, sparks: 1 });
    glints(c, f, 144, 236, ['#c8d8dc', '#6c8498', '#1c3048'], 17, 100);
    for (const [x, y, p] of [[40, 133, 0], [170, 137, 17]]) { const T = f + p, k = (T % 30) / 22; burst(c, k, x, y, { kind: 'blast', r: 11, n: 8, seed: Math.floor(T / 30) + p, flash: 0.35, wind: 6, rise: 0.9, cols: ['#20202a', '#3c3c48', '#62626e', '#9c9ca4'] }); }
  });
  const astern = A.image(battleship(A), 300, 112).setScale(0.36);
  const ship = A.image(battleship(A), 24, 74);
  A.live((c, f) => {
    const x = ship.x, y = ship.y;
    plume(c, f, x + 134, y + 38, { kind: 'funnel', h: 60, r0: 4.2, r1: 18, wind: -118, bend: 1.1, n: 19, life: 60, seed: 60, light: [-0.3, -0.9], cols: ['#191820', '#302f3a', '#52515e', '#888a98', '#b4b8c4'] });
    plume(c, f + 4, x + 176, y + 38, { kind: 'funnel', h: 54, r0: 4.2, r1: 18, wind: -118, bend: 1.1, n: 19, life: 60, seed: 54, light: [-0.3, -0.9], cols: ['#191820', '#302f3a', '#52515e', '#888a98', '#b4b8c4'] });
    stroke(c, '#c8a878', [[x + 78, y + 14], [x + 78, y - 7]], 2); rect(c, '#e8b84a', x + 77, y - 9, 3, 3);
    const w = Math.sin(f / 2) * 2;
    poly(c, '#f4f0e8', [[x + 77, y - 4], [x + 62, y - 3 + w], [x + 50, y - 4 - w], [x + 50, y + 12 - w], [x + 62, y + 13 + w], [x + 77, y + 12]]);
    oval(c, '#c8262c', x + 63, y + 4 + w * 0.6, 5, 5);
    const k = f % 26;                       // the forward guns fire
    for (const [dx, dy, j] of [[296, 80, 0], [292, 88, 1]]) burst(c, (k - j + 0.6) / 22, x + dx, y + dy, { kind: 'cannon', r: 15, dir: -0.16, seed: Math.floor(f / 26) * 2 + j, n: 12, wind: -14, rise: 0.8, cols: ['#70707c', '#a09ca4', '#d0c8c8', '#fcf4e8'] });
    for (const [sx, sy, p] of [[360, 160, 5], [414, 152, 24], [20, 174, 14]]) {
      const n = (f + p) % 34;
      if (n >= 9) continue;
      for (let j = -3; j <= 3; j++) stroke(c, Math.abs(j) < 2 ? '#f4fcff' : '#a8c4d4', [[sx + j * 2, sy], [sx + j * (3 + n * 0.6), sy - Math.sin(n / 9 * Math.PI) * (40 - Math.abs(j) * 9)]], 3, 1);
    }
    for (let i = 0; i < 30; i++) rect(c, i % 3 ? '#b8d4dc' : '#f4fcff', x + 14 + i * 10 + Math.sin(f / 3 + i) * 3, y + 122 + (i + f) % 3, 9, 2);
  });
  const rail = A.image(A.bake('c21_war_rail', W, 74, c => {
    poly(c, '#4c5468', [[244, 22], [W, 6], [W, 74], [236, 74]]);
    onto(c, () => { rect(c, '#343a4c', 230, 44, 260, 30); for (let x = 252; x < W; x += 22) { oval(c, '#8c94a8', x, 40 - (x - 244) * 0.06, 2, 2); stroke(c, '#2c3040', [[x + 10, 24], [x + 8, 74]], 1); } });
    stroke(c, '#b08040', [[240, 22], [W, 6]], 7); stroke(c, '#f0c874', [[240, 20], [W, 4]], 2);
  }, { outline: true }), 0, 168);
  const man = A.image(admiral(A, 0, 0), 292, 64);
  // the second picture: new mills and railways, for the last line
  const works = A.image(A.bake('c21_war_works', W, H, c => {
    wash(c, ['#4a4480', '#b06c90', '#f4a068', '#ffd88c'], 0, 154);
    oval(c, '#fff4c0', 300, 142, 30, 30);
    const soft = ['#8c5484', '#d88490', '#ffc8a0'];
    cloud(c, 70, 44, 1.2, soft, 2); cloud(c, 420, 70, 1.1, soft, 7);
    poly(c, '#8c6490', curve([[-20, 154], [40, 122], [72, 106], [96, 108], [130, 130], [200, 150], [200, 154]]));
    poly(c, '#f8e4e4', [[64, 113], [72, 106], [96, 108], [108, 117], [98, 114], [92, 122], [84, 114], [76, 121]]);
    wash(c, ['#8c5c60', '#5c3c50', '#2c2038'], 152, H);
    const mill = (x, y, w, h) => {
      rect(c, '#8c3c3c', x, y, w, h);
      for (let i = x; i < x + w - 8; i += 18) poly(c, '#4c2c44', [[i, y], [i, y - 11], [i + 18, y]]);
      for (let i = x + 6; i < x + w - 6; i += 12) { rect(c, '#ffd070', i, y + 8, 5, 9); rect(c, '#ffd070', i, y + 23, 5, 9); }
    };
    for (const [x, top, w] of [[176, 46, 10], [214, 68, 9], [356, 40, 12], [398, 62, 10], [446, 78, 9]]) { poly(c, '#6c2c38', [[x - w / 2 - 2, 156], [x - w / 2, top], [x + w / 2, top], [x + w / 2 + 2, 156]]); rect(c, '#a84c48', x - w / 2 + 1, top, 3, 156 - top); rect(c, '#2c1830', x - w / 2 - 2, top, w + 4, 5); }
    mill(150, 138, 98, 40); mill(330, 132, 150, 46); mill(262, 152, 58, 26);
    for (let x = 6; x < 130; x += 30) { rect(c, '#c88c6c', x, 146 - (x % 60) / 6, 24, 30); poly(c, '#34243c', [[x - 5, 148 - (x % 60) / 6], [x + 12, 134 - (x % 60) / 6], [x + 29, 148 - (x % 60) / 6]]); rect(c, '#ffd070', x + 9, 156, 6, 8); }
    // the railway running out of the works toward us
    poly(c, '#6c545c', [[300, 176], [318, 176], [250, H], [40, H]]);
    for (let i = 0; i < 15; i++) { const k = (i / 15) ** 1.7, y = 178 + k * 92, x = 309 - k * 164, w = 10 + k * 108; rect(c, '#3c2830', x - w / 2, y, w, 1 + k * 5); }
    stroke(c, '#d8c0c0', [[304, 176], [90, H]], 1, 4); stroke(c, '#d8c0c0', [[314, 176], [200, H]], 1, 4);
    for (const [x, y0, y1] of [[24, 74, 214], [72, 110, 196], [108, 130, 188], [136, 144, 182]]) { stroke(c, '#2c1c30', [[x, y0], [x, y1]], 3, 4); stroke(c, '#2c1c30', [[x - 14, y0 + 6], [x + 14, y0 + 6]], 2); }
    stroke(c, '#2c1c30', [[10, 80], [58, 116], [94, 136], [122, 150]], 1); stroke(c, '#2c1c30', [[38, 80], [86, 116], [122, 136], [150, 150]], 1);
  }), 0, 0).setAlpha(0);
  const engine = A.image(A.bake('c21_war_engine', 240, 140, c => {
    for (const [x, y, w, h] of [[184, 46, 44, 30], [138, 34, 54, 46]]) {          // the loaded wagons behind, farther off
      rect(c, '#7a3438', x, y, w, h); rect(c, '#a84c48', x, y, w, 4); rect(c, '#54242c', x, y + h - 8, w, 8);
      for (let i = x + 8; i < x + w - 4; i += 10) rect(c, '#54242c', i, y + 6, 2, h - 14);
      for (const wx of [x + 10, x + w - 10]) { oval(c, '#1c1826', wx, y + h + 3, 6, 6); oval(c, '#8c8498', wx, y + h + 3, 2, 2); }
      rect(c, '#2c2838', x + w, y + h - 10, 8, 3);
    }
    rect(c, '#2c2838', 82, 30, 56, 56); rect(c, '#46405a', 82, 30, 56, 6); rect(c, '#ffd070', 92, 42, 14, 14); rect(c, '#ffd070', 114, 42, 14, 14);
    oval(c, '#34303f', 70, 68, 38, 36);
    onto(c, () => { rect(c, '#1c1826', 82, 20, 60, 100); });
    oval(c, '#221e2c', 62, 72, 30, 30); oval(c, '#6c6478', 62, 72, 24, 24); oval(c, '#46405a', 62, 72, 20, 20);
    rect(c, '#e8b84a', 56, 68, 12, 8); oval(c, '#fff4b0', 62, 38, 7, 8); oval(c, '#e8b84a', 62, 38, 3, 4);
    poly(c, '#2c2838', [[46, 34], [50, 16], [42, 6], [72, 6], [64, 16], [68, 34]]); rect(c, '#54486c', 42, 6, 30, 4);
    rect(c, '#a8242c', 22, 96, 96, 14); rect(c, '#e8605c', 22, 96, 96, 3);
    for (const x of [30, 108]) { oval(c, '#d8d0c8', x, 103, 8, 8); oval(c, '#2c2838', x, 103, 4, 4); }
    poly(c, '#1c1826', [[34, 110], [100, 110], [122, 136], [12, 136]]);
    for (let i = 0; i < 7; i++) stroke(c, '#8c8498', [[46 + i * 7, 111], [24 + i * 15, 134]], 2);
  }, { outline: true }), 190, 118).setOrigin(75 / 240, 1).setAlpha(0);
  const smoke = A.live((c, f) => {
    if (!works.alpha) return;
    c.globalAlpha = works.alpha;
    for (const [x, y, p] of [[176, 44, 0], [214, 66, 5], [356, 38, 9], [398, 60, 2], [446, 76, 13]]) plume(c, f + p * 4, x, y, { h: 52, r0: 4, r1: 17, wind: 80, bend: 1.2, n: 17, life: 90, seed: p, light: [x < 300 ? 0.7 : -0.7, 0.6], cols: ['#442c50', '#6a4868', '#9c6c7c', '#d89484', '#ffc898'] });
    const k = (engine.y - 176) / 60, ex = engine.x - 8 * engine.sx, ey = engine.y - 132 * engine.sy;
    plume(c, f, ex, ey, { h: 36 + k * 40, r0: 2.6 + k * 4, r1: 10 + k * 14, wind: 76 + k * 40, n: 19, life: 46, light: [-0.5, 0.7], cols: ['#7c5c74', '#b48c94', '#e4bcac', '#ffe8cc'] });
    c.globalAlpha = 1;
  });
  let cut = null;
  return {
    tick(t, say) {
      ship.setPosition(16 + t * 0.003, 74 + Math.sin(t / 700) * 2);
      astern.setPosition(318 + t * 0.0016, 106 + Math.sin(t / 900 + 2));
      rail.y = 168 + Math.sin(t / 900) * 2;
      man.setTexture(admiral(A, talkFace(t, false, 2)[1], Math.floor(t / 1600) % 2)).setPosition(292 + 40 * (1 - ease((t - 400) / 900)), 64 + Math.sin(t / 900) * 2);
      if (say.line >= 1 && cut === null) cut = t;
      if (cut === null) { zoomTo(A, 1.14 - 0.12 * ease(t / 9000), 200, 130); return; }
      const a = ease((t - cut) / 1100), run = ((t - cut) % 9000) / 9000, k = 0.15 + run * run * 1.1;
      works.setAlpha(a); smoke.setAlpha(1);
      engine.setAlpha(a).setScale(0.3 + k * 0.62).setPosition(312 - k * 150, 178 + k * 66 + (Math.floor(t / 90) % 2));
      zoomTo(A, 1 + 0.08 * ease((t - cut) / 8000), 260, 140);
    }
  };
}

// ---------------------------------------------------------------- ending 2: the Tokyo docks

// A night steamer with lit portholes, bow to the right.
function steamer(A) {
  return A.bake('c21_steamer', 170, 80, c => {
    for (const x of [34, 134]) { stroke(c, '#0c1024', [[x, 56], [x, 6]], 3, 1); stroke(c, '#0c1024', [[x, 10], [x + (x < 80 ? 50 : -48), 57]], 1); rect(c, '#fff0a0', x - 1, 6, 3, 3); }
    for (const x of [68, 94]) { poly(c, '#1c1830', [[x, 52], [x + 2, 22], [x + 16, 22], [x + 18, 52]]); rect(c, '#a83c38', x + 2, 28, 15, 5); }
    rect(c, '#8c94b4', 48, 46, 76, 12); rect(c, '#b8c0dc', 48, 46, 76, 2);
    for (let x = 54; x < 120; x += 9) rect(c, '#ffd070', x, 50, 4, 5);
    poly(c, '#161a34', [[6, 56], [130, 56], [166, 50], [150, 74], [20, 74]]);
    onto(c, () => { rect(c, '#3c4470', 0, 57, 170, 2); rect(c, '#7a2c34', 0, 68, 170, 8); });
    for (let x = 24; x < 146; x += 11) { oval(c, '#ffd070', x, 63, 2.4, 2.4); }
  }, { outline: '#080a18' });
}

function docks(A) {
  A.image(A.bake('c21_dock_bg', W, H, c => {
    wash(c, ['#070a24', '#141e4c', '#2c4474', '#5c6c94', '#a8849c'], 0, 150);
    const r = rnd(21);
    for (let i = 0; i < 170; i++) rect(c, r() > 0.8 ? '#fff4d0' : '#8c9cdc', r() * W, r() * r() * 130, r() > 0.94 ? 2 : 1, 1);
    const night = ['#121c48', '#26386c', '#4a5c94'];
    cloud(c, 380, 108, 1.3, night, 5); cloud(c, 130, 118, 0.9, night, 10); cloud(c, 468, 60, 0.8, night, 15);
    oval(c, '#f4f0d4', 418, 44, 19, 19); oval(c, '#dcd8bc', 412, 40, 5, 4); oval(c, '#dcd8bc', 424, 52, 3, 3);
    // the city across the water
    for (let x = 90; x < 480; x += 17) { const h = 8 + (x * 13) % 13; rect(c, '#10142c', x, 150 - h, 16, h); poly(c, '#0c1024', [[x - 3, 151 - h], [x + 8, 145 - h], [x + 19, 151 - h]]); if (x % 3) rect(c, '#ffc860', x + 5, 154 - h, 3, 3); }
    for (const x of [244, 366, 446]) { rect(c, '#0c1024', x, 108, 5, 40); rect(c, '#1c2448', x - 2, 108, 9, 3); }
    wash(c, ['#3c4c7c', '#182654', '#080e28'], 150, H);
    for (let x = 96; x < 480; x += 17) if (x % 3) for (let y = 154; y < 170; y += 5) rect(c, '#8c6c4c', x + 4 + (y % 3), y, 5 - (y - 154) / 6, 1);
    for (let i = 0; i < 24; i++) rect(c, i % 2 ? '#c8c8e0' : '#8890c0', 418 - 16 + Math.sin(i * 2) * 8, 154 + i * 4, 32 - i + (i % 3) * 4, 1);
  }));
  A.live((c, f) => glints(c, f, 154, 220, ['#8ca0d8', '#3c5090', '#c8a070'], 23, 70));
  const ships = [A.image(steamer(A), 90, 110).setScale(0.6), A.image(steamer(A), 180, 74).setScale(1.3)];
  A.live((c, f) => {
    ships.forEach((s, i) => [86, 112].forEach(fx => plume(c, f + i * 9 + fx, s.x + (fx - 9) * s.sx, s.y + 22 * s.sy, { kind: 'funnel', h: 34 * s.sx, r0: 3.6 * s.sx, r1: 13 * s.sx, wind: -84 * s.sx, n: 15, life: 84, seed: fx, light: [0.8, -0.6], cols: ['#12152e', '#222848', '#3c466c', '#6c7aa4'] })));
    ships.forEach(s => { for (let i = 0; i < 14; i++) rect(c, '#a8bce8', s.x + 10 * s.sx - i * 7 * s.sx - (f % 4), s.y + (73 + (i + f) % 3) * s.sy, 8 * s.sx, 1); });
  });
  const CX = 240, CY = 72;
  let now = 0;
  A.live((c, f) => {
    const open = 1 - ease((now - 1100) / 1500);
    riftTear(c, f, CX, CY, open);
    const k = (now - 2500) / 1400;          // the burst it leaves behind
    if (k > 0 && k < 1) for (let i = 0; i < 34; i++) {
      const a = i * 2.4, R = 8 + k * (60 + (i * 37) % 120), s = (1 - k) * (2 + (i % 3) * 2);
      const x = CX + Math.cos(a) * R * 1.3, y = CY + Math.sin(a) * R * 0.8 + k * k * 30;
      poly(c, i % 3 ? '#c8a8ff' : '#fff4c0', [[x, y - s], [x + s * 0.7, y], [x, y + s], [x - s * 0.7, y]]);
    }
  });
  A.image(A.bake('c21_dock_near', W, H, c => {
    // a brick warehouse running away on the left
    poly(c, '#6c2c34', [[-4, 46], [76, 112], [76, 196], [-4, 232]]);
    onto(c, () => {
      for (let y = 50; y < 232; y += 6) stroke(c, '#501e2c', [[-4, y], [76, 112 + (y - 46) * 0.45]], 1);
      for (let i = 0; i < 3; i++) for (const row of [0, 1]) {
        const x = 6 + i * 24, k = x / 76, top = 46 + k * 66, h = (186 - k * 102), y = top + h * (0.18 + row * 0.36), w = 13 - i * 2.4, hh = h * 0.2;
        blob(c, '#c88c5c', [[x - 2, y + hh], [x - 2, y], [x + w / 2, y - 6], [x + w + 2, y + 2], [x + w + 2, y + hh + 3]]);
        blob(c, '#ffc860', [[x, y + hh - 1], [x, y + 1], [x + w / 2, y - 3], [x + w, y + 3], [x + w, y + hh + 1]]);
        stroke(c, '#6c3c2c', [[x + w / 2, y - 3], [x + w / 2, y + hh]], 1);
      }
    });
    poly(c, '#241c34', [[-4, 34], [84, 108], [80, 116], [-4, 50]]);
    // the plank pier under our feet
    poly(c, '#4c3848', [[-10, 208], [96, 194], [384, 194], [490, 208], [490, H], [-10, H]]);
    onto(c, () => {
      for (let i = -9; i <= 9; i++) stroke(c, '#2c2034', [[240 + i * 24, 192], [240 + i * 58, H]], 1, 3);
      for (const y of [196, 205, 218, 238, 264]) rect(c, '#342840', 0, y, W, 1);
      const r = rnd(5);
      for (let i = 0; i < 140; i++) rect(c, r() > 0.5 ? '#6c5468' : '#241a2c', r() * W, 196 + r() * 74, 2 + r() * 5, 1);
    });
    stroke(c, '#7c6480', [[96, 194], [384, 194]], 2);
    // crates, casks and bollards at the sides
    const crate = (x, y, s) => { rect(c, '#8c6440', x, y, s, s); rect(c, '#b08458', x, y, s, 3); rect(c, '#5c3c2c', x + s - 7, y, 7, s); stroke(c, '#5c3c2c', [[x + 2, y + 2], [x + s - 8, y + s - 2]], 3); rect(c, '#5c3c2c', x, y + s - 3, s, 3); };
    crate(18, 196, 34); crate(52, 208, 24); crate(26, 168, 26);
    for (const x of [430, 458]) { blob(c, '#7c4c30', [[x - 13, 228], [x - 16, 210], [x - 12, 190], [x + 12, 190], [x + 16, 210], [x + 13, 228]]); for (const y of [197, 219]) stroke(c, '#2c2430', [[x - 15, y], [x + 15, y]], 3); oval(c, '#a87048', x, 190, 12, 4); }
    for (const x of [104, 376]) { rect(c, '#1c1828', x - 5, 184, 10, 16); oval(c, '#3c3450', x, 184, 8, 4); }
    stroke(c, '#c8a878', curve([[104, 190], [140, 204], [110, 212], [90, 204]]), 2);
    // a gas lamp
    stroke(c, '#141020', [[408, 196], [408, 104]], 5, 3); stroke(c, '#141020', [[408, 116], [396, 108]], 2);
    poly(c, '#141020', [[398, 90], [418, 90], [414, 106], [402, 106]]); poly(c, '#ffe8a0', [[401, 92], [415, 92], [412, 103], [404, 103]]); poly(c, '#141020', [[394, 91], [408, 80], [422, 91]]);
  }, { outline: true }));
  A.live((c, f) => {          // lamplight
    const glow = 1 + Math.sin(f / 2) * 0.04;
    for (const [r, a] of [[34, 0.08], [22, 0.12], [13, 0.18]]) { c.globalAlpha = a; oval(c, '#ffd880', 408, 97, r * glow, r * glow); }
    c.globalAlpha = 0.16; oval(c, '#ffd880', 396, 206, 44 * glow, 8);
    c.globalAlpha = 1;
  });
  const party = heroParty(A, { light: '#c8e0ff' });
  let burst = false;
  return {
    tick(t) {
      now = t;
      ships[0].x = 100 - t * 0.003; ships[1].x = 168 + t * 0.01;
      ships[0].y = 114 + Math.sin(t / 900); ships[1].y = 72 + Math.sin(t / 800 + 2) * 1.4;
      party.tick(t);
      if (!burst && t > 2500) { burst = true; A.scene.cameras.main.flash(420, 201, 184, 255); A.scene.cameras.main.shake(500, 0.008); }
      zoomTo(A, 1 + 0.12 * ease(t / 7000), 240, 110);
    }
  };
}

// ---------------------------------------------------------------- the opening over its Blender pixel art (tools/blender_cutscene/rift/ch21.py)

const slide = (from, to, k) => Math.round(from + (to - from) * k);
// Milliseconds since the caption box came up (-1 before): people walk in then, so it always hides their hands.
const onCaption = () => { let at = 0; return (t, say) => { if (!at && (say.talking || t > 4000)) at = t; return at ? t - at : -1; }; };
// Shows one picture of several and hides the rest.
const only = (all, one, t) => { for (const r of all) r.setVisible(r === one); one.show(beatOf(t)); };

function crimeaFilm(A) {
  const fort = reel(A, 'c21_crimea'), fleet = reel(A, 'c21_crimeanear'), farm = reel(A, 'c21_serfs'), all = [fort, fleet, farm], CUT = 3400;
  const man = A.image(colonel(A, [0, 0, 0]), 490, 72).setTint(0xe4e4ec, 0xfff0dc, 0xb4b8cc, 0xd4c8c4);      // grey light off the sea
  const up = onCaption();
  let since = 0;
  return {
    tick(t, say) {
      if (say.line > 0 && !since) { since = t || 1; man.setVisible(false); }
      if (since) { const u = t - since; only(all, u < CUT ? fleet : farm, u); return; }      // the ships and guns first, then the serfs
      only(all, fort, t);
      man.setTexture(colonel(A, talkFace(t, false, 1))).setPosition(slide(490, 296, ease(up(t, say) / 900)), Math.round(72 + Math.sin(t / 900)));
    }
  };
}

function edobayFilm(A) {
  const ship = reel(A, 'c21_edobaynear'), shore = reel(A, 'c21_edobay'), all = [ship, shore], CUT = 2500;
  const man = A.image(guard(A, 0), -160, 104).setVisible(false);
  const boss = A.image(commodore(A, 0), W, 66).setVisible(false);
  let since = 0;
  return {
    tick(t, say) {
      if (say.line > 0 && !since) { since = t || 1; man.setVisible(false); boss.setVisible(true); }
      if (since) {
        only(all, ship, t);
        boss.setTexture(commodore(A, talkFace(t, false, 3)[1])).setPosition(slide(W, W - 168, ease((t - since) / 450)), 66);
        return;
      }
      only(all, t < CUT ? ship : shore, t);
      man.setVisible(t >= CUT).setTexture(guard(A, talkFace(t, false, 0)[2])).setPosition(slide(-160, 10, ease((t - CUT - 200) / 900)), 104);
    }
  };
}

function crossroadsFilm(A) {
  const russia = reel(A, 'c21_peters'), japan = reel(A, 'c21_edo'), all = [russia, japan], CUT = 3000;
  const czar = A.image(tsar(A, 0), -190, 74).setTint(0xd8d4f4, 0xfff0ec, 0xa8a4d0, 0xd0c0dc);      // winter dusk
  const lord = A.image(shogun(A, 0), 490, 74).setVisible(false);
  const snow = A.live((c, f) => {
    const r = rnd(17);
    for (let i = 0; i < 90; i++) { const v = 1.2 + r() * 1.8, x = (r() * 520 + Math.sin(f / 14 + i) * 6 - f * 0.5 + 52000) % 520 - 20, y = (r() * 300 + f * v) % 300 - 15; rect(c, '#f4f4ff', x, y, i % 4 ? 1 : 2, i % 4 ? 1 : 2); }
  });
  const rift = riftOver(A, 'c21_crimrift', 0xd0bcf0), up = onCaption();
  rift.back.setVisible(false);
  let since = 0;
  return {
    tick(t, say) {
      if (say.line > 0 && !since) { since = t || 1; for (const o of [russia, japan, czar, lord, snow]) o.setVisible(false); }
      if (since) { rift.tick(t - since); return; }
      const u = up(t, say), east = u >= CUT;      // the tsar's empire, then the shogun's islands
      only(all, east ? japan : russia, t);
      snow.setVisible(!east); czar.setVisible(!east); lord.setVisible(east);
      czar.setTexture(tsar(A, talkFace(t, false, 1)[1])).setPosition(slide(-190, 2, ease(u / 900)), Math.round(74 + Math.sin(t / 900)));
      lord.setTexture(shogun(A, talkFace(t, false, 4)[1])).setPosition(slide(-190, 0, ease((u - CUT) / 700)), Math.round(74 + Math.sin(t / 900 + 2)));
    }
  };
}

export default {
  crimea: withReels(['c21_crimea', 'c21_crimeanear', 'c21_serfs'], crimeaFilm, crimea),
  edobay: withReels(['c21_edobaynear', 'c21_edobay'], edobayFilm, edobay),
  crossroads: withReels(['c21_peters', 'c21_edo', 'c21_crimrift', 'c16_sparks'], crossroadsFilm, crossroads),
  war, docks
};

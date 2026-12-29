// Chapter 19's animated shots: the rainy hill at Queretaro, news crossing the
// Atlantic, Father Hidalgo before his church, the export docks and the Panama
// locks at night. Original art, painted in code. See core/anime.js for the kit.

import { W, H } from '../config.js';
import { rect, poly, oval, blob, curve, stroke, onto, rnd, wash, mix } from '../core/anime.js';
import { cloud, plume, fire, mist } from './smoke.js';
import { INK, ease, zoomTo, talkFace, eyes, riftTear, heroParty } from './kit.js';
import { withReels, reel, beatOf } from './reel.js';
import { riftOver } from './riftfilm.js';

// ---------------------------------------------------------------- shared pieces

const shift = (pts, dx, dy = 0) => pts.map(([a, b]) => [a + dx, b + dy]);
// A polygon with its own dark rim, for things painted on moving layers.
const rimmed = (c, col, pts, ink = INK) => {
  for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) poly(c, ink, shift(pts, dx, dy));
  poly(c, col, pts);
};
const box = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];

// A face with its shaded side and both ears. side is where the shadow falls.
function head(c, pts, skin, shade, side = 1, ears = [58, 122, 76]) {
  const [l, r, ey] = ears;
  oval(c, skin, l, ey, 6, 10); oval(c, skin, r, ey, 6, 10);
  rect(c, shade, l - 1, ey - 4, 3, 8); rect(c, shade, r - 1, ey - 4, 3, 8);
  const face = curve(pts, true);
  poly(c, skin, face);
  c.save(); c.beginPath(); face.forEach(([a, b], i) => i ? c.lineTo(a, b) : c.moveTo(a, b)); c.clip();
  if (side > 0) poly(c, shade, [[104, 20], [134, 20], [134, 122], [98, 122], [112, 74]]);
  else poly(c, shade, [[76, 20], [46, 20], [46, 122], [82, 122], [68, 74]]);
  c.restore();
}

function mouth(c, x, y, talk, lip = '#6a2a22', w = 8) {
  if (talk) { blob(c, '#3a0c14', [[x - w, y - 3], [x, y - 5], [x + w, y - 3], [x + w - 3, y + 5], [x - w + 3, y + 5]]); oval(c, '#c8505a', x, y + 3, w * 0.55, 2); rect(c, '#fff4e4', x - w + 3, y - 3, w * 2 - 6, 2); }
  else stroke(c, lip, [[x - w, y], [x, y - 1], [x + w, y]], 2);
}

function nose(c, x, y, col, dir = 1) {
  stroke(c, col, [[x + dir, y], [x + dir * 6, y + 19], [x - dir * 2, y + 22]], 2);
  stroke(c, col, [[x - dir * 5, y + 20], [x - dir * 3, y + 22]], 2);
}

// A nopal cactus and a maguey, the plants of the dry highlands.
function nopal(c, x, y, s) {
  const pads = [[0, -12, 11, 14], [-13, -30, 9, 12], [12, -34, 10, 13], [-4, -50, 8, 10], [22, -52, 6, 8]];
  for (const [dx, dy, rx, ry] of pads) {
    oval(c, '#24122a', x + dx * s, y + dy * s, rx * s + 1, ry * s + 1);
    oval(c, '#4c7c54', x + dx * s, y + dy * s, rx * s, ry * s);
    oval(c, '#6c9c64', x + (dx - 3) * s, y + (dy - 3) * s, rx * s * 0.45, ry * s * 0.55);
    for (let i = 0; i < 5; i++) rect(c, '#e0e8b0', x + (dx - rx / 2 + (i * 7) % rx) * s, y + (dy - ry / 2 + (i * 11) % ry) * s, 1, 1);
  }
  for (const [dx, dy] of [[-6, -61], [24, -62], [13, -48]]) oval(c, '#c8385c', x + dx * s, y + dy * s, 2.5 * s, 3 * s);
}

function maguey(c, x, y, s, a = '#4e7c74', b = '#7aa498') {
  const tips = [[-44, -8], [-36, -30], [-20, -46], [0, -54], [18, -48], [34, -32], [46, -10]];
  tips.forEach(([dx, dy], i) => {
    const t = [x + dx * s, y + dy * s];
    const leaf = [[x - 8 * s + dx * s * 0.1, y], [x + dx * s * 0.55 - 6 * s, y + dy * s * 0.5], t, [x + dx * s * 0.55 + 6 * s, y + dy * s * 0.62], [x + 8 * s + dx * s * 0.1, y]];
    rimmed(c, i % 2 ? a : mix(a, '#1c2c38', 0.25), leaf);
    stroke(c, b, [[x, y - 2], [x + dx * s * 0.55 - 3 * s, y + dy * s * 0.54], t], 2 * s, 1);
    rect(c, '#3a2420', t[0] - 1, t[1] - 2, 2, 3);
  });
}

// ---------------------------------------------------------------- shot 1: the Hill of Bells

// The archduke, chest up, under a wide felt hat, on a 180 x 200 canvas.
function maximilian(A, frame) {
  const [, blink, sway] = frame;
  return A.bake(`c19_max_${blink}${sway}`, 180, 200, c => {
    const coat = curve([[10, 214], [20, 150], [46, 118], [72, 106], [108, 106], [136, 118], [160, 150], [170, 214]], true);
    poly(c, '#2c2c3c', coat);
    onto(c, () => {
      poly(c, '#1c1c2a', [[110, 100], [180, 100], [180, 214], [122, 214]]);
      poly(c, '#44445a', curve([[24, 170], [36, 134], [60, 116], [52, 150], [40, 214], [24, 214]], true));
      poly(c, '#eee8dc', [[74, 104], [106, 104], [90, 164]]);
      poly(c, '#12101c', [[78, 112], [102, 112], [96, 128], [84, 128]]);
      poly(c, '#50506a', [[68, 108], [78, 104], [90, 166], [88, 196], [58, 136], [68, 130]]);
      poly(c, '#3a3a50', [[112, 108], [102, 104], [90, 166], [92, 196], [122, 136], [112, 130]]);
      for (const y of [184, 202]) { oval(c, '#6a6a84', 82, y, 4, 4); rect(c, '#b8b8d0', 80, y - 2, 2, 2); }
    });
    poly(c, '#d8a488', box(76, 90, 28, 20));
    head(c, [[63, 48], [74, 36], [108, 36], [118, 50], [119, 76], [110, 100], [90, 110], [70, 100], [61, 76]], '#f0c4a8', '#cc9882');
    blob(c, '#c89850', [[60, 44], [70, 44], [66, 66], [68, 86], [58, 74]]);
    blob(c, '#b0803c', [[120, 44], [110, 44], [114, 66], [112, 88], [124, 74]]);
    // the long parted beard
    const s = sway ? 1 : 0;
    blob(c, '#d0a058', [[60, 74], [70, 92], [82, 96], [90, 102], [86, 120], [76, 138 + s], [60, 158 + s], [62, 134], [56, 110], [58, 90]]);
    blob(c, '#b08040', [[120, 74], [110, 92], [98, 96], [90, 102], [94, 120], [104, 138 - s], [120, 158 - s], [118, 134], [124, 110], [122, 90]]);
    for (let i = 0; i < 7; i++) stroke(c, i % 2 ? '#ecc880' : '#94682c', curve([[66 + i * 2, 98 + i * 3], [70 + i, 116 + i * 3], [63 + i * 2, 140 + i * 2]]), 1);
    for (let i = 0; i < 7; i++) stroke(c, i % 2 ? '#d8ac64' : '#80581c', curve([[114 - i * 2, 98 + i * 3], [110 - i, 116 + i * 3], [117 - i * 2, 140 + i * 2]]), 1);
    nose(c, 89, 63, '#b0745c', -1);
    blob(c, '#dcae64', [[90, 86], [102, 88], [116, 102], [101, 95], [90, 93], [79, 95], [64, 102], [78, 88]]);
    stroke(c, '#8a3c34', [[84, 99], [90, 98], [96, 99]], 2);
    eyes(c, 76, 104, 68, blink, { iris: '#4a7ca8', look: -2, lid: '#e4b098' });
    stroke(c, '#a87838', [[66, 59], [75, 57], [86, 60]], 3); stroke(c, '#a87838', [[94, 60], [105, 57], [114, 59]], 3);
    // wide felt hat
    blob(c, '#8a8494', [[62, 44], [60, 18], [72, 6], [90, 10], [108, 5], [120, 18], [118, 44]]);
    blob(c, '#a8a2b0', [[66, 36], [64, 18], [74, 10], [86, 14], [76, 22]]);
    poly(c, '#3a3448', curve([[61, 34], [90, 30], [119, 34], [119, 43], [90, 39], [61, 43]], true, 4));
    blob(c, '#75708a', [[24, 46], [44, 36], [66, 43], [90, 40], [114, 43], [138, 35], [158, 45], [132, 55], [90, 52], [48, 56]]);
    stroke(c, '#c4c0d0', curve([[28, 45], [46, 39], [66, 45], [90, 42]]), 2);
  }, { outline: true });
}

// A republican soldier close by, watching his prisoner. 180 x 200.
function guard(A, frame) {
  const [, blink] = frame;
  return A.bake(`c19_guard_${blink}`, 180, 200, c => {
    // the rifle and its long bayonet
    stroke(c, '#cfd8ec', [[140, 6], [140, 60]], 3, 4);
    stroke(c, '#54545c', [[140, 56], [141, 130]], 6);
    stroke(c, '#6a3c24', [[141, 122], [146, 214]], 9, 12);
    for (const y of [70, 100, 126]) rect(c, '#c8a040', 136, y, 10, 4);
    const coat = curve([[20, 214], [28, 148], [52, 118], [78, 108], [106, 108], [130, 120], [150, 150], [158, 214]], true);
    poly(c, '#2c4470', coat);
    onto(c, () => {
      poly(c, '#1c2c50', [[108, 100], [180, 100], [180, 214], [120, 214]]);
      poly(c, '#e8dcc4', [[54, 116], [68, 112], [128, 214], [110, 214]]);
      poly(c, '#c4b49c', [[64, 114], [68, 112], [128, 214], [122, 214]]);
      for (let y = 134; y < 214; y += 18) { oval(c, '#d8a840', 90, y, 3, 3); }
      poly(c, '#b4303c', [[72, 104], [90, 122], [108, 104], [112, 116], [90, 134], [68, 116]]);
    });
    blob(c, '#a86840', [[60, 190], [80, 182], [134, 172], [150, 178], [148, 196], [130, 198], [82, 214], [56, 214]]);
    blob(c, '#2c4470', [[26, 156], [52, 160], [84, 184], [70, 204], [36, 204]]);
    stroke(c, '#b4303c', [[78, 182], [66, 206]], 6);
    for (let i = 0; i < 3; i++) stroke(c, '#7a4428', [[134 + i * 5, 176], [134 + i * 5, 192]], 1);
    poly(c, '#8a5030', box(74, 92, 30, 20));
    head(c, [[61, 52], [74, 40], [104, 40], [117, 52], [119, 78], [106, 100], [86, 108], [69, 99], [60, 76]], '#b4764c', '#90562f', 1, [62, 118, 74]);
    blob(c, '#1c1218', [[60, 46], [72, 46], [68, 62], [66, 80], [58, 70]]);
    blob(c, '#1c1218', [[118, 46], [108, 46], [112, 62], [112, 82], [122, 70]]);
    nose(c, 84, 62, '#7a4224', -1);
    blob(c, '#24161c', [[83, 86], [94, 87], [106, 96], [94, 93], [83, 92], [73, 93], [64, 97], [73, 87]]);
    mouth(c, 84, 99, 0, '#5a241c', 7);
    eyes(c, 72, 99, 67, blink, { look: -2 });
    stroke(c, '#1c1218', [[63, 57], [72, 55], [82, 59]], 4); stroke(c, '#1c1218', [[90, 59], [100, 54], [110, 57]], 4);
    // kepi
    blob(c, '#26385e', [[56, 48], [60, 20], [90, 14], [118, 20], [122, 48], [90, 44]]);
    blob(c, '#3c5484', [[64, 34], [66, 23], [88, 19], [78, 28]]);
    poly(c, '#b4303c', curve([[57, 40], [90, 34], [121, 40], [121, 49], [90, 43], [57, 49]], true, 4));
    blob(c, '#14101c', [[54, 49], [88, 43], [104, 46], [88, 55], [62, 58]]);
    oval(c, '#d8a840', 88, 30, 4, 4); rect(c, '#fff0b0', 86, 28, 2, 2);
  }, { outline: true });
}

function hill(A) {
  A.image(A.bake('c19_hill_sky', W, H, c => {
    wash(c, ['#3c3c60', '#5c5c80', '#8c849c', '#d8b4a0', '#f4d8a8'], 0, 134);
    const grey = ['#3c3a5c', '#605c7c', '#8884a0'];
    cloud(c, 50, 26, 1.7, grey, 3); cloud(c, 210, 14, 2, grey, 5); cloud(c, 390, 34, 1.8, grey, 9); cloud(c, 300, 74, 1, ['#6c6488', '#94889c', '#c4acac'], 12); cloud(c, 90, 90, 0.9, ['#6c6488', '#94889c', '#c4acac'], 7);
    poly(c, '#7c7494', curve([[-10, 134], [40, 108], [90, 118], [150, 98], [220, 122], [290, 112], [350, 96], [420, 114], [490, 102], [490, 160], [-10, 160]]));
    wash(c, ['#8a7c84', '#6c6068'], 134, 190);
  }));
  A.image(A.bake('c19_hill_city', W, 90, c => {
    const r = rnd(19);
    // the long aqueduct striding across the valley
    rect(c, '#a07c70', 0, 24, W, 40); rect(c, '#c49c88', 0, 24, W, 3);
    c.save(); c.globalCompositeOperation = 'destination-out';
    for (let x = 11; x < W; x += 17) { oval(c, '#000', x, 39, 6, 7); rect(c, '#000', x - 6, 39, 12, 25); }
    c.restore();
    for (let i = 0; i < 90; i++) {       // flat roofed houses
      const x = r() * 470, y = 44 + r() * 34, w = 9 + r() * 16, h = 7 + r() * 9;
      const col = ['#d8bca0', '#c48c74', '#e0d0b4', '#b47064', '#a89498'][i % 5];
      rect(c, col, x, y, w, h); rect(c, mix(col, '#24122a', 0.3), x + w * 0.65, y, w * 0.35, h); rect(c, mix(col, '#ffffff', 0.25), x, y, w, 1);
      rect(c, '#4a3444', x + 2, y + 3, 2, 4);
    }
    for (const [x, y, s] of [[268, 58, 1.2], [352, 66, 0.9], [124, 62, 0.85], [190, 68, 0.8]]) {
      rect(c, '#d4b49c', x - 14 * s, y - 8 * s, 28 * s, 22 * s);
      oval(c, '#8c4c48', x, y - 9 * s, 12 * s, 12 * s); rect(c, '#d4b49c', x - 14 * s, y - 8 * s, 28 * s, 5 * s);
      stroke(c, '#e8b088', curve([[x - 8 * s, y - 14 * s], [x - 2 * s, y - 20 * s], [x + 3 * s, y - 20 * s]]), 2);
      rect(c, '#c8a48c', x + 16 * s, y - 36 * s, 10 * s, 50 * s); rect(c, '#4a3444', x + 19 * s, y - 30 * s, 4 * s, 8 * s);
      poly(c, '#8c4c48', [[x + 14 * s, y - 36 * s], [x + 21 * s, y - 48 * s], [x + 28 * s, y - 36 * s]]);
      rect(c, '#e8d4c0', x + 20 * s, y - 53 * s, 2, 6 * s);
    }
  }, { outline: '#3c2c44' }), 0, 100);
  A.live((c, f) => {
    // mist creeping through the valley
    mist(c, f, { y: 154, h: 13, speed: 0.45, seed: 2, gap: 0.35, alpha: 0.5, cols: ['#8c8098', '#b4a8b8', '#dcd0d8'] });
    mist(c, f, { y: 178, h: 19, speed: 0.8, seed: 5, gap: 0.3, alpha: 0.6, cols: ['#9c90a4', '#c0b4c0', '#ece0e4'] });
  });
  A.image(A.bake('c19_hill_ground', W, H, c => {
    // the rocky slope of the hill, wet and dark
    const slope = curve([[-10, 196], [60, 178], [130, 190], [210, 184], [300, 196], [380, 172], [490, 162], [490, 280], [-10, 280]]);
    poly(c, '#4c4450', slope);
    onto(c, () => {
      wash(c, ['#645660', '#3c3444', '#24202c'], 160, H);
      const r = rnd(33);
      for (let i = 0; i < 60; i++) {
        const x = r() * W, y = 180 + r() * 80, s = 3 + r() * 12;
        blob(c, '#35303e', [[x - s, y], [x - s * 0.4, y - s * 0.7], [x + s * 0.7, y - s * 0.4], [x + s, y + 2], [x, y + s * 0.4]]);
        stroke(c, '#94849c', [[x - s * 0.7, y - s * 0.3], [x - s * 0.2, y - s * 0.7], [x + s * 0.5, y - s * 0.45]], 1);
      }
      for (let i = 0; i < 260; i++) stroke(c, r() > 0.5 ? '#8a7c58' : '#5c5c44', [[r() * W, 180 + r() * 80]].flatMap(([x, y]) => [[x, y], [x + 2, y - 4 - r() * 4]]), 1);
    });
    stroke(c, '#a494a4', curve([[-10, 197], [60, 179], [130, 191], [210, 185], [300, 197], [380, 173], [490, 163]]), 2);
    for (const [x, y, w] of [[70, 214, 30], [236, 204, 44], [330, 218, 26]]) { oval(c, '#8c84a4', x, y, w, 4); oval(c, '#d8c4b8', x - w * 0.2, y - 1, w * 0.5, 2); }
    nopal(c, 446, 176, 1.1); nopal(c, 24, 196, 0.9);
    maguey(c, 140, 194, 0.55); maguey(c, 306, 200, 0.45);
  }, { outline: true }));
  // the second guard, standing off down the slope
  A.add(A.scene.add.ellipse(84, 188, 30, 6, 0x14101c, 0.5));
  A.image(A.bake('c19_hill_sentry', 50, 100, c => {
    stroke(c, '#cfd8ec', [[37, 4], [36, 20]], 2); stroke(c, '#5a3424', [[36, 18], [33, 74]], 3, 4);
    for (const x of [19, 29]) { stroke(c, '#c8c0b0', [[x, 62], [x + (x - 24) * 0.3, 92]], 7, 5); rect(c, '#24181c', x - 4 + (x - 24) * 0.3, 90, 9, 6); }
    poly(c, '#2c4470', [[16, 30], [32, 30], [36, 66], [12, 66]]); poly(c, '#1c2c50', [[25, 30], [32, 30], [36, 66], [27, 66]]);
    stroke(c, '#e8dcc4', [[17, 32], [31, 58]], 3); rect(c, '#24181c', 14, 54, 20, 3);
    stroke(c, '#2c4470', [[31, 34], [37, 48], [34, 52]], 5, 4);
    oval(c, '#b4764c', 24, 23, 6, 7); rect(c, '#24161c', 20, 26, 8, 2); rect(c, '#1c1218', 21, 22, 2, 2); rect(c, '#1c1218', 25, 22, 2, 2);
    poly(c, '#26385e', [[17, 20], [19, 10], [30, 10], [31, 20]]); rect(c, '#b4303c', 17, 16, 14, 3); rect(c, '#14101c', 17, 19, 12, 2);
  }, { outline: true }), 60, 92);
  const max = A.image(maximilian(A, [0, 0, 0]), 144, 86);
  const watch = A.image(guard(A, [0, 0, 0]), 280, 76);
  A.image(A.bake('c19_hill_front', W, H, c => {
    maguey(c, 26, 284, 2, '#35605c', '#6c9890');
    blob(c, '#24202c', [[86, 280], [110, 250], [160, 238], [196, 254], [214, 280]]);
    stroke(c, '#8c7c9c', curve([[108, 252], [160, 240], [194, 255]]), 2);
    maguey(c, 476, 292, 1.5, '#35605c', '#6c9890');
  }, { outline: true }));
  A.live((c, f) => {
    const r = rnd(91);
    for (let i = 0; i < 150; i++) {
      const d = r(), v = 9 + d * 9;
      const y = (r() * 300 + f * v) % 300 - 20, x = (r() * 560 - f * v * 0.28) % 560;
      const px = x < -20 ? x + 560 : x;
      stroke(c, d > 0.7 ? '#e8ecff' : '#a8accc', [[px, y], [px - 2 - d * 2, y + 6 + d * 9]], 1);
    }
    for (let i = 0; i < 22; i++) {     // splashes
      const k = (f + i * 3) % 6, x = (i * 97) % W, y = 190 + (i * 43) % 34;
      if (k < 3) { rect(c, '#d8d4ec', x - 2 - k * 2, y - 2 + k, 2, 1); rect(c, '#d8d4ec', x + 2 + k * 2, y - 2 + k, 2, 1); rect(c, '#f4f0ff', x, y - 4 + k * 2, 1, 2); }
    }
    // drops falling from the hat brim
    for (const [x, delay] of [[172, 0], [296, 7], [198, 13]]) { const k = (f + delay) % 16; if (k < 7) rect(c, '#e8ecff', x, 134 + k * k * 1.6, 2, 3); }
  });
  return {
    tick(t) {
      const br = Math.sin(t / 900);
      max.setTexture(maximilian(A, talkFace(t, false, 1))).setPosition(144, 86 + br);
      watch.setTexture(guard(A, talkFace(t, false, 3))).setPosition(280 + 36 * (1 - ease(t / 1400)), 76 - br * 0.6);
      // pull in from the wide valley to the man on the hill
      zoomTo(A, 1.02 + ease(t / 11000) * 0.15, 214, 160);
    }
  };
}

// ---------------------------------------------------------------- shot 2: news over the Atlantic

// A sailor with the latest news in his fist. 200 x 200.
function sailor(A, frame) {
  const [talk, blink, sway] = frame;
  return A.bake(`c19_sailor_${talk}${blink}${sway}`, 200, 200, c => {
    const jacket = curve([[10, 214], [20, 152], [44, 120], [72, 108], [108, 108], [138, 122], [156, 154], [164, 214]], true);
    poly(c, '#2c5470', jacket);
    onto(c, () => {
      poly(c, '#1c3850', [[112, 100], [180, 100], [180, 214], [126, 214]]);
      poly(c, '#f0e8d8', [[66, 106], [116, 106], [102, 214], [76, 214]]);
      for (let y = 124; y < 214; y += 13) rect(c, '#b4384c', 56, y, 70, 5);
      stroke(c, '#14283c', [[66, 108], [76, 214]], 4); stroke(c, '#14283c', [[116, 108], [102, 214]], 4);
    });
    poly(c, '#b06844', box(72, 90, 36, 22));
    head(c, [[57, 52], [70, 38], [110, 38], [123, 52], [125, 80], [114, 102], [90, 112], [66, 102], [55, 80]], '#d08c64', '#ac6c48', 1, [54, 126, 76]);
    const r = rnd(5);
    for (let i = 0; i < 150; i++) rect(c, '#6a4438', 66 + r() * 48, 90 + r() * 18, 1, 1);
    blob(c, '#c8403c', [[66, 108], [90, 118], [116, 108], [108, 126], [92, 134], [94, 160], [82, 138], [72, 124]]);
    nose(c, 89, 62, '#8a482c');
    mouth(c, 91, 95, talk, '#6a2a22', 10);
    eyes(c, 76, 105, 67, blink, { iris: '#2c5c4c' });
    stroke(c, '#5a2c1c', [[64, 58], [75, 54], [86, 58]], 4); stroke(c, '#5a2c1c', [[95, 57], [106, 52], [117, 57]], 4);
    stroke(c, '#8a482c', [[62, 82], [66, 92]], 2); stroke(c, '#8a482c', [[118, 82], [114, 92]], 2);
    blob(c, '#6a3420', [[56, 48], [68, 46], [62, 64], [62, 88], [54, 70]]);
    blob(c, '#54281a', [[124, 48], [112, 46], [118, 64], [118, 90], [128, 68]]);
    oval(c, '#f4c848', 127, 89, 4, 5); oval(c, '#ac6c48', 127, 88, 1.5, 2);
    // knitted cap, its tail blown by the wind
    const w = sway ? 4 : 0;
    blob(c, '#c8603c', [[56, 50], [54, 26], [74, 12], [98, 10], [120, 20], [142, 24 - w], [166, 40 - w], [176, 58 - w * 2], [156, 50 - w], [136, 42], [124, 50], [90, 42]]);
    for (let i = 0; i < 6; i++) stroke(c, '#a0442c', curve([[62 + i * 11, 44], [68 + i * 11, 22], [90 + i * 11, 18 + i * 3]]), 2, 1);
    oval(c, '#e8d8b0', 176, 59 - w * 2, 6, 6);
    poly(c, '#8a3424', curve([[54, 42], [90, 34], [126, 43], [126, 53], [90, 45], [54, 52]], true, 4));
    // the printed sheet, held up and snapping in the wind
    const f = sway ? 3 : 0;
    const sheet = [[132, 116 + f], [160, 108], [192, 118 - f], [188, 170 + f], [158, 164], [130, 174 - f]];
    poly(c, INK, shift(sheet, 1, 2)); poly(c, '#f6edd4', sheet);
    stroke(c, '#d4c4a0', [[160, 110], [158, 164]], 3);
    rect(c, '#3c2c34', 142, 120, 40, 5);
    for (let y = 132; y < 164; y += 6) { rect(c, '#8a7c78', 137, y, 18, 2); rect(c, '#8a7c78', 164, y - 1, 20, 2); }
    blob(c, '#d08c64', [[122, 158], [138, 150], [146, 160], [140, 176], [126, 180]]);
    for (let i = 0; i < 3; i++) stroke(c, '#ac6c48', [[134, 156 + i * 7], [145, 158 + i * 7]], 2);
    blob(c, '#2c5470', [[96, 178], [122, 160], [138, 178], [118, 200], [92, 214]]);
    stroke(c, '#f0e8d8', [[122, 161], [137, 178]], 5);
  }, { outline: true });
}

// A young creole reading, and wondering. 180 x 200.
function student(A, frame) {
  const [, blink, sway] = frame;
  return A.bake(`c19_student_${blink}${sway}`, 180, 200, c => {
    const coat = curve([[22, 214], [30, 152], [52, 122], [74, 110], [108, 110], [130, 122], [150, 152], [158, 214]], true);
    poly(c, '#2f6048', coat);
    onto(c, () => {
      poly(c, '#1f4434', [[108, 100], [180, 100], [180, 214], [118, 214]]);
      poly(c, '#d8a850', [[74, 110], [108, 110], [98, 190], [84, 190]]);
      poly(c, '#44805c', [[60, 116], [78, 112], [86, 186], [56, 146]]);
      poly(c, '#386c4c', [[120, 116], [104, 112], [96, 186], [126, 146]]);
    });
    poly(c, '#b47c58', box(78, 92, 26, 16));
    head(c, [[64, 50], [76, 38], [106, 38], [117, 50], [118, 76], [106, 98], [90, 108], [74, 98], [63, 76]], '#d8a074', '#b47c58', 1, [62, 120, 74]);
    // high collar and wound cravat
    poly(c, '#fbf6ea', [[72, 98], [84, 110], [90, 116], [98, 110], [110, 98], [112, 120], [90, 132], [70, 120]]);
    stroke(c, '#d4ccc0', curve([[72, 112], [90, 122], [110, 112]]), 3); blob(c, '#e8e0d0', [[84, 122], [96, 122], [100, 140], [90, 134], [80, 142]]);
    nose(c, 90, 62, '#94583c', -1);
    mouth(c, 89, 94, 0, '#7a342c', 7);
    eyes(c, 77, 103, 68, blink, { look: 0 });
    stroke(c, '#201418', [[66, 57], [76, 55], [85, 61]], 3); stroke(c, '#201418', [[95, 61], [104, 55], [114, 57]], 3);
    // wavy black hair brushed forward, long side whiskers
    const s = sway ? 2 : 0;
    blob(c, '#201418', [[58, 62], [52, 34], [66, 16], [86, 8 - s], [104, 12], [122, 24], [128, 42 - s], [120, 66], [116, 46], [104, 36], [96, 46 - s], [86, 34], [74, 46], [68, 40], [66, 64]]);
    for (const [a, b] of [[60, 34], [74, 20], [94, 18], [110, 28]]) stroke(c, '#4a3440', curve([[a, b + 6], [a + 8, b - 2], [a + 18, b + 4]]), 2, 1);
    blob(c, '#201418', [[62, 62], [68, 62], [68, 86], [63, 84]]); blob(c, '#201418', [[118, 62], [112, 62], [112, 86], [117, 84]]);
    // the sheet in both hands
    const sheet = [[40, 164], [90, 156], [140, 164], [136, 214], [44, 214]];
    poly(c, INK, shift(sheet, 0, -2)); poly(c, '#f6edd4', sheet);
    onto(c, () => { poly(c, '#d8c8a8', [[90, 154], [142, 162], [138, 214], [96, 214]]); });
    stroke(c, '#b8a888', [[90, 158], [92, 214]], 2);
    rect(c, '#3c2c34', 56, 170, 68, 5);
    for (let y = 182; y < 212; y += 6) { rect(c, '#8a7c78', 50, y, 34, 2); rect(c, '#8a7c78', 100, y, 30, 2); }
    for (const [x, d] of [[40, 1], [140, -1]]) {
      blob(c, '#d8a074', [[x - 10, 180], [x + d * 6, 176], [x + d * 14, 190], [x + d * 2, 204], [x - d * 10, 200]]);
      for (let i = 0; i < 3; i++) stroke(c, '#b47c58', [[x, 184 + i * 6], [x + d * 11, 185 + i * 6]], 2);
      rect(c, '#fbf6ea', x - 12, 201, 24, 6); blob(c, '#2f6048', [[x - 14, 206], [x + 12, 206], [x + 14, 220], [x - 16, 220]]);
    }
  }, { outline: true });
}

// One French infantryman marching toward the lower left. h is his height.
function soldier(c, x, y, h, step, dim) {
  const s = h / 70, ink = '#1c0c20';
  const P = pts => pts.map(([a, b]) => [x + a * s, y + b * s]);
  const col = k => mix(k, '#b4586c', dim);
  const part = (k, pts) => rimmed(c, col(k), P(pts), ink);
  const line = (k, pts, w) => stroke(c, col(k), P(pts), Math.max(1, w * s));
  const lift = step ? 1 : -1;
  // the musket, upright on the far shoulder
  part('#a86438', [[8, -30], [12, -30], [16, -64], [12.5, -64]]);
  part('#e4e8f8', [[12.5, -64], [16, -64], [17, -82]]);
  for (const d of [-1, 1]) {        // white breeches, black gaiters
    const fx = d * 5 + d * lift * 4, fy = d * lift > 0 ? -5 : 0;
    part('#f0e4d8', [[d * 1, -28], [d * 7, -28], [fx + 3, -14 + fy], [fx - 3, -14 + fy]]);
    part('#241a2c', [[fx - 3, -14 + fy], [fx + 3, -14 + fy], [fx + 2, fy], [fx - 6, fy]]);
  }
  part('#2c4490', [[-10, -50], [10, -50], [7, -34], [8, -26], [-8, -26], [-7, -34]]);
  if (h > 20) {
    part('#f0e4d8', [[-4, -49], [4, -49], [3, -30], [-3, -30]]);
    line('#1c2450', [[0, -46], [0, -32]], 1);
  }
  for (const d of [-1, 1]) {
    line('#2c4490', [[d * 10, -47], [d * 12, -38], [d * (d > 0 ? 10 : 11), -30 - (d < 0 ? lift * 3 : 0)]], 5);
    part('#c8343c', [[d * 6, -51], [d * 13, -50], [d * 13, -46], [d * 6, -48]]);
  }
  part('#d89c74', [[-5, -59], [5, -59], [4, -51], [0, -49], [-4, -51]]);
  if (h > 26) { rect(c, ink, x - 3 * s, y - 56 * s, Math.max(1, 1.5 * s), Math.max(1, 2 * s)); rect(c, ink, x + 1.5 * s, y - 56 * s, Math.max(1, 1.5 * s), Math.max(1, 2 * s)); line('#3c2018', [[-3, -52.5], [2, -52.5]], 1.5); }
  part('#1c1828', [[-7, -71], [7, -71], [5.5, -59], [-5.5, -59]]);
  line('#e8b848', [[-4, -62], [4, -62]], 1.5);
  part('#c8343c', [[-2, -79], [2, -79], [1.5, -71], [-1.5, -71]]);
}

// The column is many copies of a few soldiers, so each size is painted once.
const troops = new Map();
function marcher(tall, step) {
  const key = `${tall}_${step}`;
  if (!troops.has(key)) {
    const cv = document.createElement('canvas');
    cv.width = Math.ceil(tall * 0.6) + 6; cv.height = Math.ceil(tall * 1.2) + 4;
    const far = 1 - Math.sqrt(Math.max(0, tall - 10) / 104);
    soldier(cv.getContext('2d'), cv.width / 2, cv.height - 2, tall, step, Math.max(0, far) * 0.55);
    troops.set(key, cv);
  }
  return troops.get(key);
}

function winds(A) {
  // first picture: the sea that carries the news
  const sea = A.image(A.bake('c19_winds_sea', W, H, c => {
    wash(c, ['#242a64', '#5c4888', '#c4607c', '#f49c64', '#ffd48c'], 0, 134);
    const dusk = ['#5c3870', '#b8607c', '#f8b088'];
    cloud(c, 40, 56, 1.5, dusk, 4); cloud(c, 190, 30, 1.1, dusk, 6); cloud(c, 330, 68, 1.8, dusk, 10); cloud(c, 452, 30, 1, dusk, 15);
    cloud(c, 130, 110, 0.7, ['#a85478', '#e88c78', '#ffd4a0'], 2); cloud(c, 420, 112, 0.8, ['#a85478', '#e88c78', '#ffd4a0'], 8);
    oval(c, '#fff0b8', 228, 132, 30, 24);
    // the mountains of St. Domingue, with smoke climbing from them
    poly(c, '#4c2c60', curve([[262, 134], [292, 108], [316, 118], [344, 90], [372, 112], [398, 100], [430, 120], [470, 134]]));
    poly(c, '#6a3a6c', curve([[262, 134], [300, 120], [350, 126], [396, 116], [444, 128], [470, 134]]));
    for (const [x, y] of [[318, 122], [388, 118]]) {     // fires on the slopes
      for (const [dx, h] of [[-4, 5], [0, 9], [4, 6]]) poly(c, '#ff8c48', [[x + dx - 3, y + 2], [x + dx + 1, y - h], [x + dx + 3, y + 2]]);
      poly(c, '#ffd878', [[x - 2, y + 2], [x, y - 4], [x + 3, y + 2]]);
    }
    wash(c, ['#d8786c', '#7c4878', '#3c3468', '#1c2450'], 134, H);
    rect(c, '#ffd8a0', 0, 134, W, 1);
    const r = rnd(23);
    for (let i = 0; i < 230; i++) { const d = r(); rect(c, d < 0.5 ? '#e89480' : '#2c2c5c', r() * W, 137 + d * d * 130, 3 + d * 24, 1); }
    for (let y = 136; y < 222; y += 5) { const w = 46 - (y - 136) * 0.3; rect(c, y % 2 ? '#ffd48c' : '#fff0c0', 228 - w / 2 + (y % 7) - 3, y, w, 1 + (y > 180 ? 1 : 0)); }
  }));
  const quay = A.bake('c19_winds_quay', W, H, c => {
    poly(c, '#6c4c60', [[-4, 206], [206, 214], [236, 280], [-4, 280]]);
    onto(c, () => {
      for (let y = 208; y < 280; y += 14) { rect(c, '#4a3048', 0, y, 240, 2); for (let x = (y % 28) * 1.5; x < 240; x += 38) rect(c, '#4a3048', x, y, 2, 14); }
      rect(c, '#b88488', 0, 206, 240, 3);
    });
    poly(c, '#6c4c60', [[388, 232], [484, 228], [484, 280], [366, 280]]);
    stroke(c, '#b88488', [[388, 233], [484, 229]], 3);
    for (const y of [246, 264]) rect(c, '#4a3048', 372, y, 112, 2);
    for (const [x, y, s] of [[456, 222, 1.1], [412, 240, 0.9]]) {     // barrels
      blob(c, '#8a5434', [[x - 18 * s, y - 30 * s], [x, y - 34 * s], [x + 18 * s, y - 30 * s], [x + 23 * s, y], [x + 18 * s, y + 30 * s], [x - 18 * s, y + 30 * s], [x - 23 * s, y]]);
      oval(c, '#c08858', x, y - 30 * s, 17 * s, 6 * s);
      for (const d of [-16, 14]) stroke(c, '#3c2c38', curve([[x - 21 * s, y + d * s], [x, y + (d + 4) * s], [x + 21 * s, y + d * s]]), 3);
      stroke(c, '#c89060', [[x - 10 * s, y - 20 * s], [x - 12 * s, y + 20 * s]], 2);
    }
  }, { outline: true });
  // second picture: Spain under the march
  const spain = A.image(A.bake('c19_winds_spain', W, H, c => {
    wash(c, ['#1c1238', '#5c1c4c', '#b4384c', '#f48454', '#ffc878'], 0, 136);
    const storm = ['#2c143c', '#5c2450', '#a84458'];
    cloud(c, 70, 34, 2, storm, 3); cloud(c, 250, 20, 1.6, storm, 11); cloud(c, 420, 44, 2.1, storm, 17); cloud(c, 160, 80, 0.9, storm, 5);
    poly(c, '#6c2c50', curve([[-10, 136], [40, 116], [100, 126], [180, 104], [250, 130], [300, 118], [360, 136]]));
    // a hill town and its castle
    poly(c, '#46203c', curve([[330, 140], [372, 108], [430, 98], [490, 116], [490, 150]]));
    for (const [x, y, w, h] of [[386, 82, 12, 24], [398, 90, 30, 16], [428, 76, 14, 30], [442, 92, 22, 16]]) { rect(c, '#2c1430', x, y, w, h); for (let i = x; i < x + w; i += 5) rect(c, '#2c1430', i, y - 4, 3, 4); rect(c, '#ffb860', x + 4, y + 6, 2, 4); }
    wash(c, ['#8c3c48', '#54243c', '#28142c'], 134, H);
    // ploughed fields running to the hills, and olive trees beside the road
    const r = rnd(41);
    for (const side of [-1, 1]) {
      for (let i = 1; i < 9; i++) stroke(c, i % 2 ? '#6c3040' : '#a45850', [[329 + side * 18, 136], [329 + side * i * i * 9, 272]], 1, 2 + i * 0.6);
    }
    poly(c, '#a8605c', [[318, 134], [340, 134], [150, 272], [-190, 272]]);
    for (let i = 0; i < 60; i++) { const d = r(); rect(c, r() > 0.5 ? '#e0a078' : '#c4785c', 320 - d * 330 + r() * (14 + d * 200), 140 + d * d * 126, 1 + d * 5, 1 + d); }
    for (const [x, y, s] of [[262, 146, 0.35], [396, 148, 0.4], [208, 150, 0.5], [430, 170, 0.75], [470, 204, 1.2]]) {
      stroke(c, '#2c1420', [[x, y], [x + 3 * s, y - 12 * s], [x - 2 * s, y - 20 * s]], Math.max(1, 5 * s));
      for (const [dx, dy] of [[-12, -24], [9, -26], [0, -34]]) { oval(c, '#2c2438', x + dx * s, y + dy * s, 13 * s, 8 * s); oval(c, '#54485c', x + (dx - 3) * s, y + (dy - 3) * s, 7 * s, 3 * s); }
    }
  }));
  let line = 0, now = 0;
  A.live((c, f) => {
    if (line === 0) {
      for (const [sx, sy, seed] of [[388, 119, 17], [318, 123, 0]]) {   // plantations burning, the smoke leaning with the wind
        plume(c, f + seed * 3, sx, sy, { kind: 'city', h: 84, r0: 3.4, r1: 15, wind: 74, n: 17, life: 104, seed, light: [-0.9, 0.35], reach: 0.3, cols: ['#28183c', '#48284c', '#7c405c', '#bc6c6c', '#f4a880'] });
        fire(c, f, sx, sy + 2, { w: 14, h: 12, seed, sparks: 3, wind: 3 });
      }
      for (let i = 0; i < 24; i++) {     // wind in long strokes
        const y = 20 + (i * 47) % 160, x = ((i * 131 + f * (7 + (i % 4) * 3)) % 640) - 90;
        stroke(c, i % 2 ? '#f8c8b0' : '#c490c0', curve([[x, y], [x + 24, y - 5], [x + 52, y + 2]]), 1);
      }
      // a brig running before the wind, and another farther out
      for (const [x, y, s, seed] of [[268, 162, 0.9, 0], [212, 143, 0.36, 3]]) {
        const bob = Math.sin(f / 6 + seed) * 2 * s, px = x + f * 0.14 * s;
        const P = pts => pts.map(([a, b]) => [px + a * s, y + b * s + bob]);
        for (const [mx, top] of [[-18, -74], [16, -66]]) {
          stroke(c, '#3c1c2c', P([[mx, -8], [mx, top]]), Math.max(1, 3 * s));
          rimmed(c, '#c8343c', P([[mx + 1, top], [mx + 17, top + 2 + Math.sin(f / 2 + mx) * 2], [mx + 1, top + 6]]), '#3c1c3c');
        }
        for (const [mx, top, w, h] of [[-18, -64, 36, 22], [-18, -40, 42, 26], [16, -58, 30, 19], [16, -37, 36, 24]]) {
          const puff = 7 + Math.sin(f / 4 + mx + seed) * 2;
          const sail = P(curve([[mx - w / 2, top], [mx + w / 2, top], [mx + w / 2 + puff, top + h / 2], [mx + w / 2 - 2, top + h], [mx - w / 2 + 2, top + h], [mx - w / 2 + puff, top + h / 2]], true, 4));
          stroke(c, '#3c1c2c', P([[mx - w / 2 - 3, top], [mx + w / 2 + 3, top]]), Math.max(1, 2 * s));
          rimmed(c, '#f8d8c0', sail, '#3c1c3c');
          poly(c, '#d49c9c', P([[mx - w / 2 + 1, top + 1], [mx - w / 5, top + 1], [mx - w / 5 + puff, top + h / 2], [mx - w / 5, top + h - 1], [mx - w / 2 + 2, top + h - 1], [mx - w / 2 + puff, top + h / 2]]));
        }
        rimmed(c, '#4a2034', P(curve([[-46, -16], [-20, -8], [24, -8], [46, -20], [36, 4], [-30, 6]], true, 4)));
        stroke(c, '#e8a060', P([[-44, -12], [-20, -4], [24, -4], [42, -15]]), Math.max(1, 2 * s));
        stroke(c, '#f8d0c0', P(curve([[-50, 8], [-20, 4], [8, 10], [52, 5]])), Math.max(1, 2 * s), 1);
      }
      for (let i = 0; i < 11; i++) {      // printed sheets tumbling in on it
        const d = (i % 4) / 3, s = 4 + d * 9;
        const x = ((i * 113 + f * (2.4 + d * 4)) % 600) - 60, y = 40 + (i * 61) % 120 + Math.sin(f / 5 + i * 2) * 14;
        const a = f / (4 - d) + i, co = Math.cos(a), si = Math.sin(a), flat = 0.35 + 0.65 * Math.abs(Math.sin(f / 3 + i));
        const P = pts => pts.map(([px, py]) => [x + px * co - py * flat * si, y + px * si + py * flat * co]);
        rimmed(c, i % 3 ? '#f6edd4' : '#dcc4b8', P([[-s, -s * 0.7], [s, -s * 0.8], [s * 0.9, s * 0.8], [-s, s * 0.7]]), '#4a2444');
        if (d > 0.3) for (const k of [-0.35, 0, 0.35]) stroke(c, '#7c6470', P([[-s * 0.7, s * k], [s * 0.6, s * k]]), 1);
      }
    } else {
      // the column coming down the road, far to near
      const step = Math.floor(f / 4);
      const put = (tall, x, y, foot) => {
        const man = marcher(Math.round(tall / 3) * 3, foot);
        c.drawImage(man, Math.round(x - man.width / 2), Math.round(y - man.height + 2));
      };
      // the standard bearer walks on the far side of the column
      const bear = () => {
        const bx = 276, by = 182, top = 82, w = k => Math.sin(f / 3 + k) * 4;
        put(51, bx, by, step % 2);
        stroke(c, '#2c1424', [[bx + 9, top], [bx + 9, by - 22]], 3);
        oval(c, '#e8b848', bx + 9, top - 2, 2.5, 2.5);
        const P = pts => shift(pts, bx + 9, top + 2);
        rimmed(c, '#2c4a9c', P([[1, 0], [15, w(1)], [15, 28 + w(1)], [1, 28]]));
        rimmed(c, '#f4ece0', P([[15, w(1)], [29, w(2)], [29, 28 + w(2)], [15, 28 + w(1)]]));
        rimmed(c, '#c8303c', P([[29, w(2)], [44, w(3)], [42, 28 + w(3)], [29, 28 + w(2)]]));
        oval(c, '#d89c74', bx + 9, by - 23, 2.5, 2.5);
      };
      const column = Array.from({ length: 21 }, (_, i) => ({ i, k: (i / 21 + f * 0.0024) % 1 })).sort((a, b) => a.k - b.k);
      let flown = false;
      for (const { i, k } of column) {
        const d = k * k, h = 10 + d * 104, rank = (i % 3) - 1;
        const x = 329 - d * 330 + rank * (5 + d * 60), y = 138 + d * 130;
        if (!flown && y > 182) { bear(); flown = true; }
        put(h, x, y, (step + i) % 2);
      }
      if (!flown) bear();
      mist(c, f, { y: 226, h: 17, speed: 1.3, seed: 3, gap: 0.3, alpha: 0.55, cols: ['#a86458', '#d8907c', '#ffc8a4'] });   // their dust
      mist(c, f, { y: 254, h: 24, speed: 1.9, seed: 8, gap: 0.35, alpha: 0.6, cols: ['#8c4c48', '#c47c68', '#f4b48c'] });
    }
  });
  const quayImg = A.image(quay);
  const jack = A.image(sailor(A, [0, 0, 0]), 18, 76);
  const youth = A.image(student(A, [0, 0, 0]), 20, 82);
  return {
    tick(t, say) {
      now = t;
      if (say.line !== line) { line = say.line ? 1 : 0; A.frame = -1; A.beat(t); if (line) A.scene.cameras.main.flash(300, 255, 180, 150); }
      sea.setVisible(!line); quayImg.setVisible(!line); jack.setVisible(!line);
      spain.setVisible(!!line); youth.setVisible(!!line);
      const br = Math.sin(t / 800);
      jack.setTexture(sailor(A, talkFace(t, say.talking, 0))).setPosition(22 - 40 * (1 - ease(t / 900)), 76 + br);
      youth.setTexture(student(A, talkFace(t, false, 2))).setPosition(8, 84 + br);
      if (line) zoomTo(A, 1.04 + 0.05 * Math.abs(Math.sin(now / 9000)), 320, 130);
      else zoomTo(A, 1 + ease(t / 10000) * 0.12, 160, 140);
    }
  };
}

// ---------------------------------------------------------------- shot 3: Dolores

// The parish church of Dolores: pink stone, a carved doorway and two towers.
function church(c, cx, base, s, cross = true) {
  const stone = '#e0a088', light = '#f4c4a0', dark = '#b4706c', deep = '#4a2440';
  const R = (col, x, y, w, h) => rect(c, col, cx + x * s, base - y * s, Math.max(1, w * s), Math.max(1, h * s));
  const P = (col, pts) => poly(c, col, pts.map(([x, y]) => [cx + x * s, base - y * s]));
  const O = (col, x, y, rx, ry) => oval(c, col, cx + x * s, base - y * s, rx * s, ry * s);
  // the nave front
  R(stone, -68, 132, 136, 132);
  P(stone, [[-68, 131], [-44, 146], [-22, 142], [0, 162], [22, 142], [44, 146], [68, 131]]);
  R(dark, 40, 132, 28, 132);
  for (let y = 10; y < 132; y += 13) { R(dark, -68, y, 136, 1); for (let x = -68 + (y % 26); x < 68; x += 22) R(dark, x, y, 1, 12); }
  R(light, -70, 134, 140, 4);
  if (cross) { R(deep, -2, 180, 4, 20); R(deep, -8, 174, 16, 4); }
  // carved doorway, two storeys of columns
  R(light, -34, 122, 68, 122);
  for (const x of [-34, -24, 18, 28]) {
    R(dark, x, 118, 6, 118);
    for (let y = 20; y < 112; y += 18) { O(light, x + 3, y, 4.5, 4); R(stone, x + 1, y + 8, 4, 8); }
  }
  R(light, -40, 68, 80, 6); R(dark, -40, 62, 80, 2); R(light, -38, 124, 76, 6);
  R(deep, -15, 42, 30, 42); O(deep, 0, 42, 15, 14);
  R('#8a4830', -13, 42, 26, 42); O('#8a4830', 0, 42, 13, 12); R(deep, -1, 52, 2, 52);
  for (let y = 8; y < 44; y += 9) for (const x of [-9, -4, 3, 8]) R('#c88448', x, y, 2, 2);
  O(light, 0, 96, 17, 18); O(deep, 0, 96, 11, 12); R(light, -1, 108, 2, 24); R(light, -11, 97, 22, 2);
  P(dark, [[-18, 122], [0, 140], [18, 122]]); O(light, 0, 129, 6, 6);
  // the two towers
  for (const side of [-1, 1]) {
    const x = side * 88;
    R(stone, x - 22, 134, 44, 134); R(dark, x + 8, 134, 14, 134);
    for (let y = 16; y < 130; y += 18) R(dark, x - 22, y, 44, 1);
    R(deep, x - 6, 96, 12, 18); O(deep, x, 96, 6, 6);
    R(light, x - 26, 140, 52, 7);
    R(stone, x - 19, 184, 38, 44); R(dark, x + 7, 184, 12, 44);
    R(deep, x - 9, 172, 18, 30); O(deep, x, 172, 9, 9);
    for (const k of [-17, 13]) R(light, x + k, 184, 4, 44);
    R(light, x - 23, 190, 46, 6);
    O('#c8605c', x, 212, 13, 14);
    R(stone, x - 13, 208, 26, 18); R(deep, x - 5, 205, 10, 12); O(deep, x, 205, 5, 5);
    R(light, x - 16, 212, 32, 4);
    R(light, x - 16, 212, 32, 4); R(light, x - 1, 236, 2, 12); R(light, x - 4, 232, 8, 2);
    for (const k of [-23, 20]) { R(light, x + k, 148, 3, 8); R(light, x + k + (k < 0 ? 4 : -4), 198, 3, 8); }
  }
}

// Someone in the crowd, seen from behind. y is their feet, h their height.
function villager(c, x, y, h, kind, f = 0) {
  const s = h / 80;
  const P = pts => pts.map(([a, b]) => [x + a * s, y + b * s]);
  const part = (col, pts) => rimmed(c, col, P(pts));
  const up = kind % 3 === 0, woman = kind % 4 === 1;
  if (up) {       // a hoe, a machete or a pole held high
    const tip = [14 + (kind % 2) * 6 + Math.sin(f / 4 + kind) * 3, -100 - (kind % 3) * 3];
    stroke(c, INK, P([[14, -44], tip]), Math.max(2, 5 * s));
    stroke(c, '#a86c40', P([[14, -44], tip]), Math.max(1, 3 * s));
    if (kind % 2) {      // a machete: a dark grip, then a blade that widens to its point
      part('#dce4f4', [[tip[0] - 1, tip[1] - 2], [tip[0] + 1, tip[1] - 18], [tip[0] + 9, tip[1] - 25], [tip[0] + 8, tip[1] - 14], [tip[0] + 3, tip[1] - 1]]);
      stroke(c, '#4a2c24', P([[tip[0] - 2, tip[1] + 6], [tip[0] + 1, tip[1] - 2]]), Math.max(2, 5 * s));
    }
    else part('#8c90a8', [[tip[0] - 2, tip[1] - 3], [tip[0] + 14, tip[1] - 6], [tip[0] + 15, tip[1] + 5], [tip[0] + 9, tip[1] + 1], [tip[0], tip[1] + 3]]);
  }
  const shirt = ['#f0e8d8', '#e4d0b0', '#f4f0e4', '#d8c8a8'][kind % 4];
  let sleeve = shirt;
  if (woman) {
    part(['#7c3c5c', '#2c5c74', '#8a4430'][kind % 3], [[-14, -30], [14, -30], [20, 0], [-20, 0]]);
    part(shirt, [[-13, -52], [13, -52], [15, -30], [-15, -30]]);
    const shawl = ['#2c4c84', '#b45434', '#3c7c6c'][(kind >> 2) % 3];
    sleeve = shawl;
    part(shawl, [[-9, -64], [9, -64], [18, -46], [15, -30], [6, -38], [-6, -38], [-15, -30], [-18, -46]]);
    stroke(c, mix(shawl, '#ffffff', 0.35), P([[-14, -44], [0, -54], [14, -44]]), Math.max(1, 2 * s));
    oval(c, INK, x, y - 66 * s, 9.5 * s, 10 * s); oval(c, '#201418', x, y - 66 * s, 8.5 * s, 9 * s);
    part('#201418', [[-4, -60], [4, -60], [3, -36], [-1, -32], [-3, -40]]);
    stroke(c, '#c84858', P([[-4, -44], [4, -40]]), Math.max(1, 2 * s));
  } else {
    for (const d of [-1, 1]) part('#e8e0cc', [[d * 2, -32], [d * 13, -32], [d * 14, 0], [d * 5, 0]]);
    part(shirt, [[-15, -58], [15, -58], [13, -28], [-13, -28]]);
    if (kind % 2) {      // a striped sarape over the shoulders
      const col = ['#b4443c', '#3c6c8c', '#8a5c34'][(kind >> 1) % 3];
      sleeve = col;
      part(col, [[-7, -60], [7, -60], [19, -50], [17, -22], [-17, -22], [-19, -50]]);
      for (const [b, k] of [[-44, '#f4d89c'], [-38, '#24303c'], [-28, '#f4d89c']]) stroke(c, k, P([[-17, b], [17, b]]), Math.max(1, 2.5 * s));
    } else stroke(c, '#a87c54', P([[-12, -54], [10, -30]]), Math.max(1, 3 * s));
    oval(c, INK, x, y - 65 * s, 8 * s, 8.5 * s); oval(c, '#201418', x, y - 65 * s, 7 * s, 7.5 * s);
    rect(c, '#a86c48', x - 3 * s, y - 61 * s, 6 * s, 4 * s);
    if (kind % 5 !== 2) {
      const straw = kind % 2 ? '#e8c070' : '#d4a458';
      oval(c, INK, x, y - 69 * s, 21 * s + 1, 6 * s + 1); oval(c, straw, x, y - 69 * s, 21 * s, 6 * s);
      part(straw, [[-10, -70], [-7, -80], [7, -80], [10, -70]]);
      stroke(c, '#8a5430', P([[-10, -71], [10, -71]]), Math.max(1, 2 * s));
      stroke(c, '#fbe4a4', P([[-17, -70], [-10, -72]]), 1);
    }
  }
  const arm = up ? [[11, -52], [17, -46], [14, -42]] : [[13, -52], [18, -36], [17, -30]];
  if (up || sleeve === shirt) {      // a hanging arm is hidden under a shawl or sarape
    stroke(c, INK, P(arm), Math.max(3, 8 * s)); stroke(c, sleeve, P(arm), Math.max(1, 6 * s));
    oval(c, '#a86c48', x + arm[2][0] * s, y + arm[2][1] * s, 3 * s, 3 * s);
  }
}

// Father Hidalgo with his arm raised, on a 220 x 200 canvas.
function hidalgo(A, frame) {
  const [talk, blink, sway, calm] = frame;      // calm: without the raised arm
  return A.bake(`c19_hidalgo_${talk}${blink}${sway}${calm ? 'c' : ''}`, 220, 200, c => {
    const l = sway ? 3 : 0;
    if (!calm) {
    // the raised arm, behind the shoulder
    blob(c, '#1c1828', [[78, 128], [50, 122], [30, 96 - l], [24, 68 - l], [46, 62 - l], [58, 92 - l], [92, 112]]);
    stroke(c, '#3c3854', curve([[34, 72 - l], [40, 100 - l], [66, 122]]), 3);
    stroke(c, '#f4f0e4', [[24, 66 - l], [46, 60 - l]], 6);
    blob(c, '#d89c78', [[26, 62 - l], [22, 48 - l], [28, 38 - l], [42, 36 - l], [48, 48 - l], [44, 60 - l]]);
    for (const [a, b, d, e] of [[26, 44, 18, 24], [32, 40, 29, 16], [39, 40, 41, 18], [44, 46, 52, 28], [24, 54, 12, 46]]) { stroke(c, '#d89c78', [[a, b - l], [d, e - l]], 7, 5); }
    stroke(c, '#b47c58', [[30, 56 - l], [40, 52 - l]], 2);
    }
    const robe = curve([[40, 214], [50, 150], [70, 120], [92, 108], [128, 108], [154, 120], [176, 150], [188, 214]], true);
    poly(c, '#262236', robe);
    onto(c, () => {
      poly(c, '#161422', [[132, 100], [220, 100], [220, 214], [144, 214]]);
      poly(c, '#3c3854', curve([[54, 170], [66, 136], [88, 116], [78, 152], [66, 214], [52, 214]], true));
      stroke(c, '#100e1a', [[110, 122], [110, 214]], 3);
      for (let y = 132; y < 214; y += 12) oval(c, '#54506c', 115, y, 2.5, 2.5);
      stroke(c, '#161422', curve([[84, 150], [90, 180], [86, 214]]), 3);
    });
    poly(c, '#b87c60', box(96, 92, 30, 20));
    poly(c, '#262236', [[92, 102], [110, 112], [128, 102], [132, 118], [110, 128], [90, 118]]);
    poly(c, '#f8f4ec', [[104, 110], [116, 110], [114, 122], [106, 122]]);
    head(c, [[81, 52], [92, 32], [112, 27], [132, 34], [139, 54], [138, 78], [128, 100], [110, 110], [92, 100], [83, 78]], '#e8b08c', '#c48a6c', 1, [80, 141, 74]);
    stroke(c, '#c48a6c', curve([[92, 46], [108, 43], [124, 46]]), 2); stroke(c, '#c48a6c', curve([[96, 52], [108, 50], [120, 52]]), 1);
    rect(c, '#fbdcc4', 98, 33, 14, 3);
    // white hair at the sides and back
    blob(c, '#e8e4ec', [[92, 36], [80, 34], [70, 48], [68, 68], [72, 90], [66, 102], [82, 100], [86, 84], [84, 64], [86, 46]]);
    blob(c, '#c4bcd0', [[130, 36], [142, 36], [152, 52], [152, 72], [148, 92], [156, 104], [138, 100], [136, 82], [138, 62], [134, 46]]);
    for (const [a, b, d, e] of [[74, 56, 72, 92], [80, 48, 78, 84], [146, 56, 146, 94], [140, 48, 142, 80]]) stroke(c, '#a49cb8', curve([[a, b], [(a + d) / 2 - 3, (b + e) / 2], [d, e]]), 1);
    // the gold cross on its chain
    stroke(c, '#e0a830', curve([[94, 112], [99, 130], [110, 142], [121, 130], [126, 112]]), 2);
    rect(c, '#e0a830', 108, 142, 4, 13); rect(c, '#e0a830', 104, 146, 12, 4);
    nose(c, 108, 62, '#9c5c44');
    stroke(c, '#c48a6c', [[98, 82], [94, 94]], 2); stroke(c, '#c48a6c', [[124, 82], [128, 94]], 2);
    mouth(c, 110, 94, talk, '#8a3c34', 10);
    eyes(c, 97, 123, 67, blink, { iris: '#4a5c4c', look: 0 });
    stroke(c, '#d8d4e0', [[86, 58], [96, 54], [106, 60]], 4, 3); stroke(c, '#d8d4e0', [[114, 60], [124, 54], [134, 58]], 3, 4);
    // the other hand, open over his heart
    blob(c, '#262236', [[186, 214], [178, 158], [154, 150], [132, 164], [138, 182], [160, 184], [152, 214]]);
    stroke(c, '#f4f0e4', [[132, 165], [138, 182]], 5);
    blob(c, '#e8b08c', [[132, 164], [116, 156], [102, 160], [106, 172], [122, 182], [136, 180]]);
    for (let i = 0; i < 3; i++) stroke(c, '#c48a6c', [[108, 162 + i * 6], [124, 168 + i * 6]], 1);
  }, { outline: true });
}

function plaza(c, top, vx) {
  wash(c, ['#d8a478', '#b47c68', '#80545c'], top, H);
  for (let i = -12; i <= 12; i++) stroke(c, '#8c5c58', [[vx + i * 12, top], [vx + i * 70, H]], 1);
  for (let k = 0; k < 9; k++) rect(c, '#8c5c58', 0, top + 3 + k * k * 1.6, W, 1);
}

// A side of the plaza: a plastered house with a tiled eave.
function house(c, x, y, w, h, col) {
  rect(c, col, x, y, w, h); rect(c, mix(col, '#4a2440', 0.3), x, y + h - 9, w, 9);
  rect(c, '#a8483c', x - 4, y - 7, w + 8, 8);
  for (let i = x - 3; i < x + w + 3; i += 7) rect(c, '#d86c4c', i, y - 7, 4, 7);
  for (let i = x + 8; i < x + w - 12; i += 28) { rect(c, '#f8e4c4', i - 2, y + 9, 15, 24); rect(c, '#4a2c40', i, y + 11, 11, 20); rect(c, '#8a5038', i + 5, y + 11, 1, 20); }
}

function dolores(A) {
  // first picture: low and close, the priest above the crowd
  const near = A.image(A.bake('c19_dol_near', W, H, c => {
    wash(c, ['#1c74a8', '#4cacc0', '#a4dcc8', '#ffe4b0'], 0, 210);
    const day = ['#d89c94', '#fbd8bc', '#fff6e4'];
    cloud(c, 46, 100, 1.4, day, 3); cloud(c, 438, 116, 1.5, day, 8); cloud(c, 420, 36, 0.8, day, 12); cloud(c, 70, 34, 0.7, day, 5);
    house(c, -6, 142, 100, 130, '#f0c060'); house(c, 392, 132, 100, 140, '#e8785c');
    church(c, 240, 236, 0.95, false);
    plaza(c, 236, 240);
  }, { outline: true }));
  // second picture: the whole plaza
  const wide = A.image(A.bake('c19_dol_wide', W, H, c => {
    wash(c, ['#181048', '#40287c', '#8c4c9c', '#e88490', '#ffc490'], 0, 168);
    const dusk = ['#402468', '#7c448c', '#c870a0'];
    cloud(c, 52, 66, 1.4, dusk, 3); cloud(c, 430, 58, 1.6, dusk, 9); cloud(c, 120, 26, 0.8, dusk, 14); cloud(c, 370, 116, 0.9, dusk, 6);
    poly(c, '#5c3468', curve([[-10, 154], [60, 124], [130, 146], [200, 140], [290, 148], [350, 130], [420, 142], [490, 118], [490, 172], [-10, 172]]));
    house(c, -6, 132, 76, 40, '#d8a060'); house(c, 74, 146, 56, 28, '#c46c64'); house(c, 352, 140, 62, 34, '#e0b47c'); house(c, 420, 126, 66, 48, '#c87058');
    church(c, 240, 174, 0.62);
    plaza(c, 172, 240);
  }, { outline: true }));
  let line = 0, now = 0, open = 0;
  A.live((c, f) => {
    if (line === 0) {
      // the bell swinging in the right hand tower
      const bx = Math.round(240 + 88 * 0.95), by = Math.round(236 - 171 * 0.95), a = Math.sin(f / 2.2) * 0.4;
      rect(c, INK, bx - 9, by - 3, 18, 5); rect(c, '#8a5434', bx - 9, by - 2, 18, 3);
      const P = pts => pts.map(([px, py]) => [bx + (px * Math.cos(a) - py * Math.sin(a)) * 0.7, by + (px * Math.sin(a) + py * Math.cos(a)) * 0.7]);
      rimmed(c, '#d8a040', P([[-3, 2], [3, 2], [6, 14], [10, 19], [-10, 19], [-6, 14]]));
      stroke(c, '#ffe490', P([[-3, 5], [-5, 16]]), 2);
      oval(c, '#6a4020', ...P([[Math.sin(f / 2.2 + 1) * 5, 21]])[0], 2, 2);
      for (let k = 0; k < 3; k++) {      // its ringing
        const q = (f + k * 4) % 12, R = 14 + q * 3;
        for (const d of [-1, 1]) stroke(c, q < 7 ? '#fff8d0' : '#d8d4b0', curve([[bx + d * R, by + 2], [bx + d * (R + 4), by + 10], [bx + d * R, by + 18]]), 1);
      }
      for (let i = 0; i < 9; i++) {      // pigeons put to flight
        const x = 190 + (i % 2 ? 1 : -1) * (20 + ((f * 2.4 + i * 29) % 240)), y = 70 - ((f * 0.9 + i * 17) % 60) + Math.sin(f / 4 + i) * 6 + (i % 3) * 8;
        const up = Math.sin(f * 1.4 + i) * 4;
        stroke(c, '#3c3450', [[x - 6, y - up], [x, y], [x + 6, y - up]], 2);
        rect(c, '#f4f0fc', x - 1, y - 1, 3, 2);
      }
    } else {
      riftTear(c, f, 240, 46, open);
    }
  });
  // the small crowd at the sides of the wide picture
  const crowd = A.bake('c19_dol_crowd', W, H, c => {
    const r = rnd(29);
    for (let row = 0; row < 3; row++) for (let i = 0; i < 6; i++) {
      for (const side of [-1, 1]) {
        const x = 240 + side * (94 + row * 16 + i * 24 + r() * 8), y = 182 + row * 14 + r() * 5;
        oval(c, '#7c4c54', x, y + 1, 10 + row * 2, 2 + row);
        villager(c, x, y, 34 + row * 7, (i * 3 + row + (side > 0 ? 5 : 0)) % 12);
      }
    }
  });
  const crowdImg = A.image(crowd);
  const priest = A.image(hidalgo(A, [0, 0, 0]), 130, 44);
  const throng = [0, 1].map(k => A.bake(`c19_dol_throng${k}`, W, H, c => {
    const r = rnd(53), f = k * 6;
    // rows of backs, each row nearer and bigger. A gap keeps the priest in view.
    for (const [n, y, h, gap] of [[15, 232, 62, 50], [11, 256, 84, 66], [7, 298, 118, 92]]) {
      for (let i = 0; i < n; i++) {
        const x = -10 + (i + 0.5) * (500 / n) + (r() - 0.5) * 18, kind = Math.floor(r() * 24);
        const off = Math.abs(x - 240) < gap;
        // the nearest backs wear sarapes and rebozos, which read best up close
        villager(c, x, y + r() * 10 + (off ? 22 : 0), h, h > 100 ? [1, 7, 11, 19, 5, 23][(i + kind) % 6] : off ? (kind - kind % 3 + 1) : kind, f);
      }
    }
  }));
  const front = A.image(throng[0]);
  const party = heroParty(A, { ground: 218, land: 500 });
  let since = 0, shook = false;
  return {
    tick(t, say) {
      now = t;
      const want = say.line ? 1 : 0;
      if (want !== line) { line = want; since = t; A.frame = -1; }
      near.setVisible(!line); priest.setVisible(!line); front.setVisible(!line);
      wide.setVisible(!!line); crowdImg.setVisible(!!line);
      priest.setTexture(hidalgo(A, talkFace(t, say.talking, 0))).setPosition(130, 44 + Math.sin(t / 700) * 1.5);
      front.setTexture(throng[Math.floor(t / 420) % 2]);
      if (!line) { zoomTo(A, 1.14 - 0.14 * ease(t / 7000), 240, 96); return; }
      const k = now - since;
      open = 0.52 * ease((k - 100) / 900);
      A.beat(t);
      party.tick(k);
      if (!shook && k > 250) { shook = true; A.scene.cameras.main.flash(350, 200, 170, 255); A.scene.cameras.main.shake(600, 0.008); }
      zoomTo(A, 1.12 - 0.12 * ease(k / 4000), 240, 90);
    }
  };
}

// ---------------------------------------------------------------- shot 4: the docks

// A dock worker with a sack of coffee on his shoulder. 200 x 200.
function docker(A, frame) {
  const [, blink, sway] = frame;
  return A.bake(`c19_docker_${blink}${sway}`, 200, 200, c => {
    const shirt = curve([[14, 214], [24, 154], [46, 124], [72, 112], [112, 112], [140, 126], [156, 156], [162, 214]], true);
    poly(c, '#5c84a4', shirt);
    onto(c, () => {
      poly(c, '#406080', [[114, 100], [180, 100], [180, 214], [126, 214]]);
      poly(c, '#6c4430', [[50, 122], [66, 114], [82, 214], [52, 214]]);
      poly(c, '#5c3828', [[132, 122], [118, 114], [104, 214], [134, 214]]);
      stroke(c, '#406080', curve([[94, 140], [90, 176], [94, 214]]), 2);
    });
    // the sack across his shoulder
    const b = sway ? 2 : 0;
    blob(c, '#c8a064', [[112, 68 + b], [124, 40 + b], [146, 30 + b], [176, 36 + b], [194, 58 + b], [196, 108 + b], [182, 136 + b], [150, 138 + b], [124, 122 + b], [112, 100 + b]]);
    onto(c, () => {
      blob(c, '#a47c4c', [[176, 30], [200, 40], [202, 140], [168, 142], [182, 108], [184, 64]]);
      blob(c, '#e0bc80', [[120, 58], [132, 42], [156, 36], [136, 52], [124, 78]]);
      for (let y = 40; y < 140; y += 8) stroke(c, '#b49058', [[112, y], [196, y + 6]], 1);
      oval(c, '#6c3c28', 156, 84 + b, 13, 19); stroke(c, '#c8a064', curve([[160, 66 + b], [152, 84 + b], [156, 102 + b]]), 3);
      stroke(c, '#8c2c28', [[134, 112 + b], [178, 116 + b]], 4);
    });
    blob(c, '#d8b478', [[140, 32 + b], [134, 20 + b], [150, 24 + b], [160, 18 + b], [158, 33 + b]]);
    stroke(c, '#6c3c28', [[141, 31 + b], [158, 32 + b]], 3);
    poly(c, '#6c3c28', box(76, 92, 32, 24));
    poly(c, '#8c5034', [[76, 108], [92, 134], [110, 108]]);
    head(c, [[63, 56], [74, 44], [108, 44], [120, 56], [121, 80], [110, 100], [91, 110], [72, 101], [62, 80]], '#8c5034', '#6c3c28', -1, [61, 122, 78]);
    blob(c, '#1c1014', [[62, 52], [72, 52], [68, 66], [68, 80], [60, 70]]);
    blob(c, '#1c1014', [[121, 52], [111, 52], [115, 66], [115, 82], [124, 70]]);
    nose(c, 90, 64, '#4c2418');
    blob(c, '#1c1014', [[91, 90], [103, 91], [112, 98], [101, 96], [91, 95], [81, 96], [70, 98], [80, 91]]);
    mouth(c, 91, 101, 0, '#4c1c18', 8);
    eyes(c, 77, 105, 70, blink, { look: 2 });
    stroke(c, '#1c1014', [[66, 60], [76, 58], [86, 62]], 4); stroke(c, '#1c1014', [[96, 62], [106, 58], [116, 60]], 4);
    // flat cap
    blob(c, '#54505c', [[58, 54], [60, 34], [82, 26], [110, 28], [126, 40], [126, 54], [92, 46]]);
    blob(c, '#6c6878', [[66, 40], [82, 31], [102, 32], [84, 40]]);
    blob(c, '#35323e', [[60, 52], [92, 44], [126, 50], [134, 58], [104, 57], [74, 58]]);
    // arm reaching up to hold it, sleeve rolled
    blob(c, '#5c84a4', [[134, 132], [154, 124], [182, 150], [176, 172], [146, 166]]);
    stroke(c, '#8c5034', curve([[170, 156], [184, 138], [180, 100 + b]]), 17, 11);
    stroke(c, '#84a8c4', [[161, 160], [178, 146]], 7);
    blob(c, '#8c5034', [[170, 102 + b], [166, 88 + b], [176, 82 + b], [190, 88 + b], [188, 106 + b]]);
    for (let i = 0; i < 3; i++) stroke(c, '#6c3c28', [[169, 90 + i * 6 + b], [180, 88 + i * 6 + b]], 2);
  }, { outline: true });
}

function docks(A) {
  A.image(A.bake('c19_docks_bg', W, H, c => {
    wash(c, ['#2c7498', '#6cb0a8', '#e8d49c', '#ffb468'], 0, 128);
    const gold = ['#a86878', '#f4b080', '#ffe8b8'];
    cloud(c, 60, 44, 1.5, gold, 14); cloud(c, 230, 24, 1, gold, 3); cloud(c, 210, 94, 0.9, gold, 21); cloud(c, 36, 104, 0.7, gold, 8);
    // the port city across the water, grain elevators and domes
    const far = '#8c5c74';
    for (let i = 0; i < 26; i++) { const x = i * 13 - 4, h = 8 + (i * 37) % 22; rect(c, far, x, 128 - h, 12, h); if (i % 3 === 0) rect(c, '#ffd890', x + 4, 128 - h + 4, 3, 3); }
    for (let i = 0; i < 6; i++) { rect(c, '#74486c', 40 + i * 11, 86, 10, 42); oval(c, '#74486c', 45 + i * 11, 86, 5, 4); rect(c, '#a87490', 41 + i * 11, 88, 2, 40); }
    rect(c, '#74486c', 106, 70, 14, 58); poly(c, '#74486c', [[104, 70], [113, 62], [122, 70]]);
    for (const x of [176, 236]) { rect(c, '#74486c', x - 12, 104, 24, 24); oval(c, '#74486c', x, 104, 11, 14); rect(c, '#74486c', x - 1, 82, 2, 10); }
    wash(c, ['#d89478', '#5c8894', '#2c5c74', '#1c3c5c'], 128, H);
    rect(c, '#ffe0a8', 0, 128, W, 1);
    const r = rnd(61);
    for (let i = 0; i < 220; i++) { const d = r(); rect(c, d < 0.5 ? '#f4c48c' : '#1c4460', r() * W, 131 + d * d * 130, 3 + d * 20, 1); }
    // the quay running away from us
    const quay = [[-6, 170], [180, 130], [214, 130], [330, 280], [-6, 280]];
    poly(c, '#a87c6c', quay);
    c.save(); c.beginPath(); quay.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.clip();
    for (let i = -3; i <= 12; i++) stroke(c, '#7c5458', [[196, 118], [-260 + i * 56, 280]], 1);
    for (let k = 0; k < 10; k++) rect(c, '#7c5458', 0, 133 + k * k * 1.7, 340, 1);
    c.restore();
    stroke(c, '#e8c098', [[214, 130], [330, 280]], 4); stroke(c, '#54343c', [[218, 130], [338, 280]], 5);
  }));
  A.live((c, f) => {
    // smoke from the funnels
    for (const [fx, fy, seed] of [[435, 24, 9], [395, 18, 0]]) plume(c, f + seed * 4, fx, fy, { kind: 'funnel', h: 9, r0: 6, r1: 17, wind: -190, bend: 0.8, n: 22, life: 96, seed, fade: 0.55, light: [-0.4, 0.8], cols: ['#54405c', '#846880', '#b8949c', '#f0ccac'] });
  });
  A.image(A.bake('c19_docks_ship', W, H, c => {
    // the steamer alongside, her bow rising over the quay
    rect(c, '#e8e0d0', 330, 76, 150, 40); rect(c, '#c4b4b0', 330, 104, 150, 12);
    for (let x = 340; x < 476; x += 13) rect(c, '#3c4c6c', x, 84, 6, 8);
    rect(c, '#e8e0d0', 366, 58, 90, 18); rect(c, '#8a5c4c', 362, 54, 98, 5);
    for (const [x, y] of [[384, 16], [424, 22]]) { poly(c, '#c4443c', [[x, y], [x + 22, y + 2], [x + 20, 56], [x - 3, 56]]); poly(c, '#24182c', [[x, y], [x + 22, y + 2], [x + 21, y + 13], [x, y + 11]]); poly(c, '#e46c54', [[x + 1, y + 13], [x + 6, y + 13], [x + 2, 55], [x - 2, 55]]); }
    stroke(c, '#4a2c34', [[300, 116], [306, 22]], 3); stroke(c, '#4a2c34', [[470, 76], [468, 8]], 3);
    stroke(c, '#4a2c34', [[306, 22], [264, 120]], 1);
    poly(c, '#2c2440', curve([[248, 106], [290, 116], [330, 112], [360, 116], [490, 112], [490, 222], [340, 214], [296, 190], [264, 144]], false));
    onto(c, () => {
      rect(c, '#9c3438', 240, 188, 250, 40); rect(c, '#e8e0d0', 240, 185, 250, 3);
      stroke(c, '#4c4470', curve([[250, 108], [292, 120], [340, 116], [490, 118]]), 3);
      for (let x = 300; x < 490; x += 31) stroke(c, '#3c3454', [[x, 120], [x + 3, 186]], 1);
      for (let x = 320; x < 480; x += 22) { oval(c, '#c8a870', x, 140, 4.5, 4.5); oval(c, '#1c1830', x, 140, 3, 3); }
    });
    oval(c, '#1c1430', 286, 140, 5, 8); stroke(c, '#8c8498', [[286, 146], [286, 162], [278, 156]], 2); stroke(c, '#8c8498', [[286, 162], [294, 156]], 2);
  }, { outline: true }));
  A.image(A.bake('c19_docks_cargo', W, H, c => {
    // the dock crane
    for (const [a, b] of [[206, 190], [262, 196]]) stroke(c, '#4c3848', [[234, 60], [a, b]], 5);
    for (let k = 0; k < 5; k++) { const y = 80 + k * 24, w = 8 + k * 5; stroke(c, '#4c3848', [[234 - w, y], [234 + w, y + 16]], 2); stroke(c, '#4c3848', [[234 + w, y], [234 - w, y + 16]], 2); }
    rect(c, '#8a4c44', 220, 48, 30, 20); rect(c, '#ffd890', 225, 53, 8, 7); rect(c, '#54343c', 218, 46, 34, 4);
    stroke(c, '#4c3848', [[236, 48], [300, 12]], 4); stroke(c, '#4c3848', [[236, 58], [300, 14]], 3); stroke(c, '#4c3848', [[236, 48], [150, 22]], 4); stroke(c, '#4c3848', [[236, 58], [152, 24]], 3);
    // sacks waiting to go out
    const sack = (x, y, s) => { blob(c, '#c8a064', [[x - 15 * s, y], [x - 12 * s, y - 11 * s], [x, y - 14 * s], [x + 13 * s, y - 10 * s], [x + 15 * s, y]]); stroke(c, '#e0bc80', [[x - 9 * s, y - 8 * s], [x + 2 * s, y - 11 * s]], 2); oval(c, '#6c3c28', x, y - 6 * s, 3 * s, 4 * s); };
    for (const [x, y] of [[96, 190], [124, 190], [152, 190], [110, 178], [138, 178], [124, 166]]) sack(x, y, 1);
    for (const [x, y] of [[150, 154], [168, 154], [159, 146]]) sack(x, y, 0.6);
    // machinery and cloth coming in
    const crate = (x, y, w, h) => { rect(c, '#a86c40', x, y, w, h); rect(c, '#c88c54', x, y, w, 4); for (const d of [0, w - 4]) rect(c, '#7c4830', x + d, y, 4, h); stroke(c, '#7c4830', [[x + 3, y + h - 3], [x + w - 3, y + 5]], 3); };
    crate(214, 198, 40, 30); crate(236, 208, 34, 34); crate(222, 176, 30, 22);
    const gear = (x, y, R) => { for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; rect(c, '#8c94ac', x + Math.cos(a) * R - 2, y + Math.sin(a) * R - 2, 5, 5); } oval(c, '#aab4cc', x, y, R, R); oval(c, '#3c3c54', x, y, R * 0.35, R * 0.35); };
    gear(282, 236, 11); gear(275, 221, 7);
    for (const [y, col] of [[236, '#b43c54'], [228, '#2c7c84'], [220, '#e8d8b0']]) { poly(c, col, [[160, y], [200, y - 2], [202, y + 8], [162, y + 10]]); oval(c, mix(col, '#ffffff', 0.3), 201, y + 3, 3, 5); }
  }, { outline: true }));
  A.live((c, f) => {
    // strings of little flags between the masts
    const cols = ['#5cb4e8', '#f4ece0', '#3c9c5c', '#f4c43c', '#c8343c'];
    [[0, 66, 152, 24, 14], [306, 24, 468, 10, 26]].forEach(([x0, y0, x1, y1, sag], n) => {
      const at = k => [x0 + (x1 - x0) * k, y0 + (y1 - y0) * k + Math.sin(k * Math.PI) * sag + Math.sin(f / 5 + k * 7 + n) * 1.5];
      const pts = []; for (let k = 0; k <= 1.001; k += 0.05) pts.push(at(k));
      stroke(c, '#3c2434', pts, 1);
      for (let i = 0; i < 11; i++) {
        const [x, y] = at((i + 0.4) / 11), w = Math.sin(f / 3 + i * 1.4) * 3;
        rimmed(c, cols[(i + n * 2) % 5], [[x, y], [x + 8, y], [x + 8 + w, y + 10], [x + w, y + 10]]);
      }
    });
    // one sling going aboard full of coffee, one crate coming ashore
    const swing = Math.sin(f / 8) * 4, lift = Math.sin(f / 16) * 14;
    const gx = 297 + swing, gy = 96 - lift;
    stroke(c, '#2c1c2c', [[298, 14], [gx, gy - 24]], 1);
    for (const d of [-16, 16]) stroke(c, '#c8b08c', [[gx, gy - 24], [gx + d, gy]], 2);
    for (const [dx, dy] of [[-10, 4], [10, 4], [0, -5]]) {
      rimmed(c, '#c8a064', [[gx + dx - 11, gy + dy + 7], [gx + dx - 8, gy + dy - 4], [gx + dx + 6, gy + dy - 6], [gx + dx + 11, gy + dy + 7]]);
      oval(c, '#6c3c28', gx + dx, gy + dy + 1, 2.5, 3);
    }
    stroke(c, '#7c5434', [[gx - 24, gy + 12], [gx + 24, gy + 12]], 3);
    const cx = 154 - swing, cy = 84 + lift;
    stroke(c, '#2c1c2c', [[154, 24], [cx, cy - 20]], 1);
    for (const d of [-17, 17]) stroke(c, '#c8b08c', [[cx, cy - 20], [cx + d, cy]], 2);
    rimmed(c, '#a86c40', box(cx - 18, cy, 36, 26));
    rect(c, '#c88c54', cx - 18, cy, 36, 4);
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; rect(c, '#3c2c38', cx + Math.cos(a) * 8 - 1, cy + 14 + Math.sin(a) * 8 - 1, 3, 3); }
    oval(c, '#3c2c38', cx, cy + 14, 7, 7); oval(c, '#a86c40', cx, cy + 14, 3, 3);
    // water glinting along the hull
    for (let i = 0; i < 16; i++) { const x = 330 + (i * 37 + f * 2) % 150, y = 228 + (i % 5) * 6; rect(c, i % 2 ? '#f4c48c' : '#8cb4bc', x, y, 8 + (i % 4) * 5, 1); }
    for (let i = 0; i < 4; i++) {    // gulls
      const x = ((i * 137 + f * (1.4 + i * 0.3)) % 560) - 40, y = 34 + (i * 31) % 60 + Math.sin(f / 9 + i) * 5, up = Math.sin(f / 2 + i * 2) * 3;
      stroke(c, '#3c3450', [[x - 7, y - up], [x - 2, y - 1], [x, y], [x + 2, y - 1], [x + 7, y - up]], 2);
      rect(c, '#fff8ec', x - 1, y, 3, 2);
    }
  });
  // a woman in a cloche hat stops to read the paper
  A.image(A.bake('c19_docks_pier', W, H, c => {
    // a wooden landing stage beside the ship
    for (const x of [352, 392, 436, 474]) { rect(c, '#4c3038', x, 218, 9, 52); rect(c, '#6c4448', x, 218, 3, 52); }
    poly(c, '#a87458', [[344, 208], [484, 204], [484, 220], [338, 220]]);
    for (let x = 354; x < 484; x += 17) stroke(c, '#7c4c44', [[x, 207], [x - 4, 219]], 1);
    rect(c, '#6c4040', 338, 219, 146, 7); rect(c, '#d8a078', 338, 218, 146, 2);
  }, { outline: true }));
  A.add(A.scene.add.ellipse(398, 213, 40, 7, 0x140c20, 0.5));
  const reader = [0, 1].map(k => A.bake(`c19_reader${k}`, 70, 140, c => {
    for (const x of [30, 42]) { stroke(c, '#d8a074', [[x, 108], [x, 128]], 5, 4); poly(c, '#2c1c28', [[x - 4, 127], [x + 3, 127], [x + 4, 134], [x - 9, 134], [x - 8, 131]]); }
    poly(c, '#8c3c4c', [[24, 44], [46, 44], [52, 112], [20, 112]]);
    onto(c, () => { poly(c, '#6c2c40', [[38, 40], [60, 40], [60, 114], [42, 114]]); rect(c, '#e8d0a8', 18, 78, 40, 4); rect(c, '#b4586c', 24, 44, 5, 68); });
    poly(c, '#e8d0a8', [[27, 42], [35, 56], [43, 42]]);
    oval(c, '#d8a074', 34, 30, 9, 11);
    blob(c, '#24141c', [[24, 24], [28, 22], [28, 34], [32, 42], [24, 40]]); blob(c, '#24141c', [[46, 24], [42, 22], [43, 38], [47, 40]]);
    rect(c, INK, 28, 30, 3, 3); rect(c, '#8a342c', 27, 37, 6, 1);
    blob(c, '#2c5c6c', [[21, 27], [23, 14], [34, 9], [46, 15], [48, 30], [42, 23], [28, 23]]);
    stroke(c, '#e8d0a8', curve([[22, 23], [34, 19], [47, 24]]), 3);
    const d = k * 2;
    stroke(c, '#8c3c4c', curve([[44, 48], [52, 64], [34, 70]]), 8, 6);
    poly(c, '#f6edd4', [[4, 52 + d], [20, 48], [36, 54 - d], [36, 80], [20, 76], [4, 80]]);
    stroke(c, '#c8b898', [[20, 50], [20, 76]], 2);
    rect(c, '#3c2c34', 7, 56 + d, 11, 3); for (let y = 62; y < 76; y += 4) { rect(c, '#8a7c78', 7, y, 11, 1); rect(c, '#8a7c78', 23, y - 1, 10, 1); }
    oval(c, '#d8a074', 35, 70, 4, 4); oval(c, '#d8a074', 5, 70, 3, 4);
  }, { outline: true }));
  const her = A.image(reader[0], 364, 79);
  const man = A.image(docker(A, [0, 0, 0]), -12, 80);
  return {
    tick(t) {
      her.setTexture(reader[Math.floor(t / 1700) % 2]);
      man.setTexture(docker(A, talkFace(t, false, 2))).setPosition(-12 - 50 * (1 - ease(t / 1100)), 80 + Math.abs(Math.sin(t / 620)) * 2);
      // start on the cargo in the air, then open out to the whole port
      const k = ease(t / 6000);
      zoomTo(A, 1.18 - 0.18 * k, 250, 80);
    }
  };
}

// ---------------------------------------------------------------- shot 5: the canal

const VX = 240, VY = 106;

function canal(A) {
  A.image(A.bake('c19_canal_bg', W, H, c => {
    wash(c, ['#060a24', '#10204c', '#24487c', '#4c80a0'], 0, VY);
    const r = rnd(31);
    for (let i = 0; i < 190; i++) rect(c, r() > 0.8 ? '#fff4d0' : '#8c9cd8', r() * W, r() * r() * 100, r() > 0.94 ? 2 : 1, 1);
    const night = ['#122048', '#243864', '#486898'];
    cloud(c, 66, 66, 1.3, night, 7); cloud(c, 422, 80, 1.5, night, 19);
    oval(c, '#f4f0d0', 410, 34, 15, 15); oval(c, '#d8d4b8', 405, 30, 4, 4); oval(c, '#d8d4b8', 415, 40, 3, 3);
    // the cut hills and their jungle
    for (const [col, base, amp, seed] of [['#1c3c58', VY - 4, 46, 3], ['#10283c', VY + 6, 30, 8]]) {
      const q = rnd(seed);
      for (let x = -10; x < W + 10; x += 9) {
        const d = Math.min(1, Math.abs(x - 240) / 210), y = base - d * amp * (0.6 + q() * 0.5);
        oval(c, col, x, y, 9 + q() * 7, 6 + q() * 6); rect(c, col, x - 7, y, 15, 150 - y);
      }
    }
    for (const [x, y] of [[36, 66], [70, 80], [404, 72], [452, 58]]) {     // palms on the ridge
      stroke(c, '#0a1c2c', curve([[x + 3, y + 40], [x - 1, y + 18], [x, y]]), 4, 3);
      for (const [dx, dy] of [[-18, 6], [-13, -8], [0, -12], [14, -8], [19, 5]]) stroke(c, '#0a1c2c', curve([[x, y], [x + dx * 0.6, y + dy - 4], [x + dx, y + dy + 3]]), 4, 1);
    }
    wash(c, ['#4c80a0', '#1c3c6c', '#0c1c44'], VY, H);
    // the grassy banks behind the walls
    for (const s of [-1, 1]) {
      const X = v => 240 + s * v;
      poly(c, '#163850', [[X(18), VY - 2], [X(40), VY - 6], [X(250), VY - 2], [X(250), 164]]);
      const q2 = rnd(70 + s);
      for (let i = 0; i < 46; i++) { const v = 40 + q2() * 200, y = VY - 3 + q2() * (v - 30) * 0.24; oval(c, i % 3 ? '#0f2a40' : '#285468', X(v), y, 3 + q2() * 6, 2 + q2() * 2); }
      rect(c, '#2c3c60', X(150) - 14, VY - 12, 28, 14); poly(c, '#141c38', [[X(150) - 18, VY - 11], [X(150), VY - 20], [X(150) + 18, VY - 11]]);
      for (const d of [-9, -1, 7]) rect(c, '#ffd878', X(150) + d, VY - 7, 3, 5);
    }
    // lock walls in deep perspective
    for (const s of [-1, 1]) {
      const X = v => 240 + s * v;
      poly(c, '#7c8498', [[X(16), VY], [X(22), VY - 3], [X(246), 130], [X(246), 160]]);
      poly(c, '#4c5474', [[X(16), VY], [X(246), 160], [X(246), 230], [X(212), 206]]);
      stroke(c, '#c4ccdc', [[X(16), VY], [X(246), 160]], 2);
      stroke(c, '#383c5c', [[X(19), VY - 1], [X(246), 146]], 1); stroke(c, '#383c5c', [[X(20), VY - 2], [X(246), 139]], 1);
      for (let k = 0.1; k < 1; k = k * 1.3 + 0.02) {
        const x = X(16 + k * 230), y = VY + k * 54;
        stroke(c, '#343a5c', [[x, y], [x, y + k * 62]], 1);
        rect(c, '#1c2040', x - k * 4, y + k * 16, k * 8, k * 5);
      }
    }
    // the far gates swung open
    for (const s of [-1, 1]) { poly(c, '#2c3050', [[240 + s * 16, VY - 9], [240 + s * 7, VY - 5], [240 + s * 7, VY + 6], [240 + s * 16, VY + 2]]); rect(c, '#8c94b4', 240 + s * 17 - 3, VY - 13, 6, 13); rect(c, '#ffd07c', 240 + s * 17 - 1, VY - 10, 2, 3); }
    const q = rnd(44);
    for (let i = 0; i < 90; i++) { const d = q(); const y = VY + 2 + d * 92, half = 8 + d * 165; rect(c, q() > 0.5 ? '#4c74a8' : '#0c1840', 240 - half + q() * half * 2, y, 2 + d * 18, 1); }
  }, { outline: false }));
  // lamp posts and the electric towing engines on the wall tops
  A.image(A.bake('c19_canal_posts', W, H, c => {
    for (const s of [-1, 1]) for (const k of [0.16, 0.34, 0.6, 0.93]) {
      const x = 240 + s * (30 + k * 212), y = VY + k * 46, h = 10 + k * 60;
      stroke(c, '#9ca4c0', [[x, y], [x, y - h]], Math.max(1, k * 4));
      stroke(c, '#9ca4c0', [[x, y - h], [x - s * k * 12, y - h - k * 4]], Math.max(1, k * 3));
      oval(c, '#ffd878', x - s * k * 13, y - h - k * 2, 1.5 + k * 4, 1.5 + k * 3);
      oval(c, '#fff8d8', x - s * k * 13, y - h - k * 2, 1 + k * 2, 1 + k * 1.5);
    }
    for (const s of [-1, 1]) for (const [k, w] of [[0.3, 16], [0.74, 40]]) {
      const x = 240 + s * (24 + k * 214), y = VY + k * 49, h = w * 0.42;
      rect(c, '#8c94ac', x - w / 2, y - h, w, h * 0.8); rect(c, '#b4bcd0', x - w / 2, y - h, w, 2);
      rect(c, '#6c7490', x - w * 0.22, y - h * 1.6, w * 0.44, h * 0.6); rect(c, '#ffd878', x - w * 0.15, y - h * 1.45, w * 0.3, h * 0.3);
      for (const d of [-0.32, 0.32]) oval(c, '#1c1c34', x + w * d, y - h * 0.18, w * 0.09, w * 0.09);
    }
  }, { outline: true }));
  let now = 0;
  // A steamer seen from astern. k is its size, x and y its waterline.
  const steamer = (c, x, y, k, f) => {
    const P = pts => pts.map(([a, b]) => [x + a * k, y + b * k + Math.sin(f / 7) * k]);
    plume(c, f, x, y - 71 * k, { kind: 'funnel', h: 34 * k, r0: Math.max(1.2, 6 * k), r1: Math.max(2.5, 15 * k), wind: 58 * k, n: k < 0.5 ? 12 : 16, life: 74, light: [-0.7, 0.5], cols: ['#0e1226', '#202a48', '#44507c', '#8c94bc'] });
    rimmed(c, '#20243c', P([[-36, -26], [36, -26], [31, -4], [20, 2], [-20, 2], [-31, -4]]), '#05040c');
    poly(c, '#7c2c38', P([[-30, -6], [30, -6], [20, 2], [-20, 2]]));
    stroke(c, '#8c9cc0', P([[-36, -25], [36, -25]]), Math.max(1, 2 * k));
    for (const [w, b, h] of [[27, -26, 14], [20, -40, 11]]) {
      rimmed(c, '#c4ccdc', P([[-w, b - h], [w, b - h], [w, b], [-w, b]]), '#05040c');
      poly(c, '#8c94b0', P([[w * 0.45, b - h], [w, b - h], [w, b], [w * 0.45, b]]));
      for (let i = -w + 4; i < w - 3; i += 8) rect(c, '#ffd878', x + i * k, y + (b - h + 4) * k + Math.sin(f / 7) * k, Math.max(1, 3 * k), Math.max(1, 4 * k));
    }
    rimmed(c, '#c4443c', P([[-8, -72], [8, -72], [9, -51], [-9, -51]]), '#05040c');
    poly(c, '#14101c', P([[-8, -72], [8, -72], [8, -66], [-8, -66]]));
    for (const s of [-1, 1]) stroke(c, '#c4ccdc', P([[s * 24, -40], [s * 24, -76]]), Math.max(1, 2 * k));
    rect(c, '#fff4c0', x - 24 * k, y - 78 * k + Math.sin(f / 7) * k, 2, 2); rect(c, '#ff7060', x + 24 * k - 1, y - 78 * k + Math.sin(f / 7) * k, 2, 2);
    for (let i = 0; i < 7; i++) rect(c, i % 2 ? '#e8c878' : '#8cb4e0', x - (22 - i * 2) * k + Math.sin(f / 3 + i) * 3, y + (6 + i * 5) * k, (44 - i * 4) * k, 1);
  };
  A.live((c, f) => {
    const gone = ease((now - 1100) / 1500);
    riftTear(c, f, 240, 50, 0.6 * (1 - gone));
    const k = (now - 2500) / 1400;     // and the burst it leaves
    if (k > 0 && k < 1) for (let i = 0; i < 34; i++) {
      const a = i * 2.4, R = 8 + k * (60 + (i * 37) % 120), s = (1 - k) * (2 + (i % 3) * 2);
      const x = 240 + Math.cos(a) * R * 1.3, y = 50 + Math.sin(a) * R * 0.8 + k * k * 30;
      poly(c, i % 3 ? '#c8a8ff' : '#fff4c0', [[x, y - s], [x + s * 0.7, y], [x, y + s], [x - s * 0.7, y]]);
    }
    for (let i = 0; i < 20; i++) {   // lamp light lying on the water
      const s = i % 2 ? 1 : -1, d = (i >> 1) / 10, y = VY + 8 + d * 84;
      rect(c, i % 4 < 2 ? '#ffd878' : '#c8a870', 240 + s * (6 + d * 150) + Math.sin(f / 3 + i) * 4, y, 4 + d * 16 + Math.sin(f / 4 + i * 2) * 3, 1);
    }
    // the ships pass through, going away from us
    const away = Math.min(1, now / 14000);
    steamer(c, 224, 118 + 3 * (1 - away), 0.3 - 0.06 * away, f + 9);
    steamer(c, 266 - 20 * away, 178 - 40 * away, 1.12 - 0.5 * away, f);
  });
  A.image(A.bake('c19_canal_near', W, H, c => {
    // the near wall the heroes stand on
    rect(c, '#8c90a8', 0, 200, W, 70);
    rect(c, '#c8cce0', 0, 200, W, 3); rect(c, '#5c6084', 0, 226, W, 44);
    for (let x = 6; x < W; x += 52) { rect(c, '#6c7090', x, 203, 2, 23); rect(c, '#40446c', x + 26, 226, 2, 44); }
    for (const y of [212, 244]) rect(c, '#70749c', 0, y, W, 1);
    const q = rnd(9);
    for (let i = 0; i < 160; i++) rect(c, q() > 0.5 ? '#a4a8c0' : '#585c80', q() * W, 204 + q() * 62, 2, 1);
    for (const x of [44, 436]) {       // mooring posts
      rect(c, '#2c2c48', x - 9, 190, 18, 22); oval(c, '#2c2c48', x, 190, 13, 6); oval(c, '#6c74a0', x - 3, 188, 6, 2); oval(c, '#1c1c34', x, 212, 14, 4);
      stroke(c, '#a89068', curve([[x - 9, 200], [x, 204], [x + 9, 200]]), 3);
    }
  }, { outline: true }));
  const party = heroParty(A, { ground: 214, light: '#c8e0ff' });
  let burst = false;
  return {
    tick(t) {
      now = t;
      party.tick(t);
      if (!burst && t > 2500) { burst = true; A.scene.cameras.main.flash(420, 201, 184, 255); A.scene.cameras.main.shake(500, 0.008); }
      zoomTo(A, 1 + 0.1 * ease(t / 7000), 240, 96);
    }
  };
}

// ---------------------------------------------------------------- the opening over its Blender pixel art (tools/blender_cutscene/rift/ch19.py)

const slide = (from, to, k) => Math.round(from + (to - from) * k);
// When the caption box came up: people walk in then, so it always hides their hands.
const onCaption = () => { let at = 0; return (t, say) => { if (!at && (say.talking || t > 4000)) at = t; return at ? t - at : -1; }; };

function hillFilm(A) {
  const city = reel(A, 'c19_hillnear'), wall = reel(A, 'c19_hill').setVisible(false);
  const man = A.image(maximilian(A, [0, 0, 0]), -190, 74).setTint(0xd8dcec, 0xf4ece8, 0xa8acc4, 0xc8c4d0);      // flat rain light
  const watch = A.image(guard(A, [0, 0, 0]), 490, 76).setTint(0xf4ece8, 0xc8ccdc, 0xc0bccc, 0x9ca0bc);
  const rain = A.live((c, f) => {
    const r = rnd(91);
    for (let i = 0; i < 80; i++) {
      const x = (r() * 560 - f * 5 + 56000) % 560 - 40, y = (r() * 300 + f * (18 + (i % 3) * 5)) % 300 - 20;
      stroke(c, i % 3 ? '#a4acc4' : '#dce4f0', [[x, y], [x - 3, y + 8 + (i % 3) * 3]], 1);
    }
  });
  rain.setAlpha(0.6);
  const up = onCaption();
  let since = 0;
  return {
    tick(t, say) {
      if (say.line > 0 && !since) { since = t || 1; city.setVisible(false); man.setVisible(false); watch.setVisible(false); wall.setVisible(true); }
      if (since) { wall.show(beatOf(t - since)); return; }
      city.show(beatOf(t));
      const u = up(t, say), br = Math.sin(t / 900);
      man.setTexture(maximilian(A, talkFace(t, false, 1))).setPosition(slide(-190, 6, ease(u / 900)), Math.round(74 + br));
      watch.setTexture(guard(A, talkFace(t, false, 3))).setPosition(slide(490, 308, ease((u - 500) / 900)), Math.round(76 - br * 0.6));
    }
  };
}

function windsFilm(A) {
  const ship = reel(A, 'c19_seanear'), quay = reel(A, 'c19_sea').setVisible(false), ranks = reel(A, 'c19_spainnear').setVisible(false), road = reel(A, 'c19_spain').setVisible(false);
  const cam = A.scene.cameras.main, CUT = 2500;
  const jack = A.image(sailor(A, [0, 0, 0]), -210, 78);
  const youth = A.image(student(A, [0, 0, 0]), -190, 82).setTint(0xffd0a0, 0xd89090, 0xd08878, 0x9c6078);      // the red evening behind him
  let since = 0;
  return {
    tick(t, say) {
      if (say.line > 0 && !since) { since = t || 1; ship.setVisible(false); quay.setVisible(false); jack.setVisible(false); cam.flash(260, 255, 180, 130); }
      const u = t - since, br = Math.sin(t / 800);
      if (since) {
        const wide = u >= CUT;
        ranks.setVisible(!wide).show(beatOf(u)); road.setVisible(wide).show(beatOf(u));
        youth.setTexture(student(A, talkFace(t, false, 2))).setPosition(slide(-190, 6, ease((u - CUT - 300) / 900)), Math.round(82 + br));
        return;
      }
      ship.setVisible(t < CUT).show(beatOf(t)); quay.setVisible(t >= CUT).show(beatOf(t));
      jack.setTexture(sailor(A, talkFace(t, false, 0))).setPosition(slide(-210, 4, ease((t - CUT - 200) / 900)), Math.round(78 + br));
    }
  };
}

function doloresFilm(A) {
  const bell = reel(A, 'c19_dolnear'), plaza19 = reel(A, 'c19_dol').setVisible(false), CUT = 2500;
  const priest = A.image(hidalgo(A, [0, 0, 0, 1]), -230, 76);
  const birds = A.live((c, f) => {      // pigeons put to flight by the bell
    for (let i = 0; i < 7; i++) {
      const x = 170 + f * (3.2 + (i % 3) * 0.7) + i * 17, y = 120 - f * (1.1 + (i % 4) * 0.3) + (i % 3) * 14, up = Math.sin(f * 1.5 + i) * 4;
      stroke(c, '#3c3c5c', [[x - 6, y - up], [x, y], [x + 6, y - up]], 2); rect(c, '#f4f0fc', x - 1, y - 1, 3, 2);
    }
  });
  const rift = riftOver(A, 'c19_dolrift', 0xd0bcf0);
  rift.back.setVisible(false);
  let since = 0;
  return {
    tick(t, say) {
      if (say.line > 0 && !since) { since = t || 1; for (const o of [bell, plaza19, priest, birds]) o.setVisible(false); }
      if (since) { rift.tick(t - since); return; }
      bell.setVisible(t < CUT).show(beatOf(t)); birds.setVisible(t < CUT); plaza19.setVisible(t >= CUT).show(beatOf(t));
      priest.setTexture(hidalgo(A, [...talkFace(t, false, 0), 1])).setPosition(slide(-230, -26, ease((t - CUT - 200) / 900)), Math.round(76 + Math.sin(t / 700)));
    }
  };
}

export default {
  hill: withReels(['c19_hillnear', 'c19_hill'], hillFilm, hill),
  winds: withReels(['c19_seanear', 'c19_sea', 'c19_spainnear', 'c19_spain'], windsFilm, winds),
  dolores: withReels(['c19_dolnear', 'c19_dol', 'c19_dolrift', 'c16_sparks'], doloresFilm, dolores),
  docks, canal
};

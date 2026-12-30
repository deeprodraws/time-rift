// Chapter 22's animated shots: the Archduke's car on the Sarajevo quay, two
// nations' troop trains, the trenches of the Western Front, a world changed by
// the war and the night on the Nile.
// Original art, painted in code. See src/core/anime.js for the kit.

import { rect, poly, oval, blob, curve, stroke, onto, rnd, wash } from '../core/anime.js';
import { cloud, plume, burst, fire, thread } from './smoke.js';
import { INK, W, H, ease, zoomTo, talkFace, eyes, riftTear, heroParty } from './kit.js';
import { head, glints } from './ch21.js';
import { withReels, reel, beatOf } from './reel.js';
import { riftOver } from './riftfilm.js';

// ---------------------------------------------------------------- shared pieces

// A small standing figure in a crowd. hat: 'fez' 'flat' 'brim' 'scarf' or none.
function person(c, x, y, s, coat, hat, hatCol = '#24202c', skin = '#d8a47c') {
  poly(c, coat, [[x - 7 * s, y], [x - 6 * s, y - 20 * s], [x, y - 23 * s], [x + 6 * s, y - 20 * s], [x + 7 * s, y]]);
  oval(c, skin, x, y - 28 * s, 4.5 * s, 5 * s);
  if (hat === 'fez') poly(c, '#a8282c', [[x - 4 * s, y - 31 * s], [x - 3 * s, y - 39 * s], [x + 3 * s, y - 39 * s], [x + 4 * s, y - 31 * s]]);
  if (hat === 'flat') { oval(c, hatCol, x, y - 32 * s, 6 * s, 3 * s); rect(c, hatCol, x, y - 32 * s, 8 * s, 2 * s); }
  if (hat === 'brim') { rect(c, hatCol, x - 8 * s, y - 32 * s, 16 * s, 2 * s); rect(c, hatCol, x - 4 * s, y - 37 * s, 8 * s, 6 * s); }
  if (hat === 'scarf') blob(c, hatCol, [[x - 6 * s, y - 24 * s], [x - 5 * s, y - 33 * s], [x, y - 35 * s], [x + 5 * s, y - 33 * s], [x + 6 * s, y - 24 * s], [x + 3 * s, y - 29 * s], [x - 3 * s, y - 29 * s]]);
}

// ---------------------------------------------------------------- shot 1: Sarajevo

// The open motor car: chauffeur, the Archduke in his plumed hat and Sophie.
function motorcar(A, spin, stopped) {
  return A.bake(`c22_car_${spin}${stopped ? 1 : 0}`, 190, 130, c => {
    const rider = (x, coat) => { blob(c, coat, [[x - 13, 82], [x - 11, 54], [x, 48], [x + 11, 54], [x + 13, 82]]); oval(c, '#e0aa84', x, 40, 8, 9); rect(c, INK, x - 5, 38, 2, 2); };
    rider(58, '#3c4438'); rect(c, '#24202c', 49, 28, 19, 7); rect(c, '#24202c', 46, 34, 16, 3);
    // the Archduke: pale blue tunic, grey moustache, hat with green feathers
    rider(108, '#7c9cc0'); stroke(c, '#5a4030', [[101, 45], [110, 46]], 3); rect(c, '#c8262c', 104, 50, 9, 4); oval(c, '#e8b84a', 113, 62, 2, 2);
    rect(c, '#24202c', 98, 27, 20, 7); rect(c, '#e8b84a', 98, 32, 20, 2);
    for (let i = 0; i < 9; i++) stroke(c, i % 2 ? '#4c8c54' : '#8cc47c', curve([[108, 27], [106 + i * 3, 18 - (i % 3) * 3], [114 + i * 3, 20 + i]]), 3, 1);
    // the Duchess: white dress and a wide white hat
    rider(142, '#f4ece0'); stroke(c, '#c8b8a8', [[142, 56], [142, 76]], 2);
    blob(c, '#fbf6ec', [[124, 34], [132, 24], [144, 20], [156, 25], [164, 34], [144, 37]]);
    for (const [x, y] of [[138, 25], [147, 23], [153, 28]]) oval(c, '#e89cac', x, y, 3, 3);
    // the folded hood and the long black body
    blob(c, '#4c3c30', [[152, 68], [166, 56], [182, 60], [180, 76], [162, 80]]);
    onto(c, () => { for (let i = 0; i < 4; i++) stroke(c, '#2c2018', [[154 + i * 8, 76], [164 + i * 6, 58]], 2); });
    poly(c, '#20242c', [[10, 74], [46, 70], [50, 80], [96, 78], [100, 70], [170, 72], [178, 96], [12, 96]]);
    onto(c, () => { rect(c, '#5c6478', 0, 78, 190, 3); rect(c, '#101218', 0, 90, 190, 8); rect(c, '#c8a048', 50, 84, 110, 1); });
    stroke(c, '#20242c', [[76, 80], [70, 52]], 4); oval(c, '#101218', 72, 58, 4, 10);          // wheel and windscreen
    stroke(c, '#c8a048', [[84, 76], [80, 46]], 2);
    poly(c, '#c8a048', [[10, 70], [20, 70], [20, 94], [10, 94]]); for (let y = 74; y < 92; y += 4) rect(c, '#7c6028', 11, y, 8, 2);
    oval(c, '#f0d890', 24, 78, 6, 7); oval(c, '#fffbe0', 23, 76, 3, 3);
    for (const x of [44, 150]) {
      stroke(c, '#101218', curve([[x - 28, 100], [x - 20, 82], [x, 76], [x + 20, 82], [x + 28, 100]]), 5);
      oval(c, '#14141a', x, 104, 21, 21); oval(c, '#8c8478', x, 104, 14, 14); oval(c, '#2c2830', x, 104, 11, 11);
      for (let i = 0; i < 5; i++) { const a = i * 1.2566 + spin * 0.42; stroke(c, '#c8a878', [[x, 104], [x + Math.cos(a) * 12, 104 + Math.sin(a) * 12]], 2); }
      oval(c, '#c8a048', x, 104, 4, 4);
    }
    stroke(c, '#101218', [[64, 98], [130, 98]], 4);
  }, { outline: true });
}

// A boy selling the newspapers, chest up, 180 x 200. up holds the front page high.
function newsboy(A, frame, up) {
  const [talk, blink, sway] = frame;
  return A.bake(`c22_boy_${talk}${blink}${sway}${up ? 1 : 0}`, 180, 200, c => {
    poly(c, '#7c5c40', curve([[30, 214], [38, 154], [58, 128], [82, 118], [106, 118], [130, 128], [148, 154], [156, 214]], true));
    onto(c, () => {
      poly(c, '#5c4030', [[108, 110], [180, 110], [180, 214], [122, 214]]);
      poly(c, '#e8dcc8', [[74, 116], [94, 156], [114, 116]]); poly(c, '#c8b8a0', [[94, 156], [114, 116], [104, 118]]);
      stroke(c, '#3c2820', [[74, 120], [94, 158], [92, 214]], 3);
      stroke(c, '#3c2c34', [[52, 132], [140, 214]], 9);          // the strap of his satchel
    });
    poly(c, '#c89070', [[82, 100], [106, 100], [108, 122], [80, 122]]);
    oval(c, '#d89c78', 62, 84, 7, 11); oval(c, '#d89c78', 126, 84, 7, 11);
    head(c, 94, 46, 116, 31, '#efbc94', '#cc9470', 0.5);
    blob(c, '#4c3020', [[64, 60], [74, 58], [72, 76], [66, 88], [62, 74]]); blob(c, '#3c2418', [[124, 60], [114, 58], [117, 76], [122, 88], [126, 72]]);
    for (const [x, y] of [[74, 90], [78, 93], [110, 90], [106, 94]]) rect(c, '#b87858', x, y, 2, 1);
    stroke(c, '#a86c48', [[94, 76], [92, 90], [97, 91]], 2);
    if (talk) { blob(c, '#3a0c14', [[84, 99], [94, 98], [104, 99], [100, 109], [88, 109]]); rect(c, '#fff4e4', 87, 99, 14, 2); }
    else stroke(c, '#8a3c30', [[86, 102], [94, 101], [102, 102]], 2);
    eyes(c, 80, 108, 76, blink, { iris: '#4c3424', look: -2 });
    stroke(c, '#4c3020', [[70, 68], [80, 64], [89, 66]], 3); stroke(c, '#4c3020', [[99, 66], [108, 64], [118, 68]], 3);
    // the big flat cap
    blob(c, '#54545c', [[48, 56], [48, 34], [70, 20], [104, 18], [134, 30], [142, 48], [132, 58], [94, 50]]);
    onto(c, () => { blob(c, '#70707a', [[54, 40], [72, 25], [102, 23], [116, 28], [82, 32], [62, 48]]); stroke(c, '#3c3c44', curve([[94, 20], [90, 36], [96, 50]]), 2); });
    blob(c, '#3c3c44', [[46, 56], [68, 48], [96, 50], [122, 54], [118, 64], [92, 60], [60, 66], [40, 64]]);
    // the papers
    const paper = (x, y, w, h, tilt, page) => {
      const P = (a, b) => [x + a, y + b + a * tilt];
      poly(c, '#f2ead4', [P(0, 0), P(w, 0), P(w, h), P(0, h)]);
      poly(c, '#d8ccb0', [P(w * 0.82, 0), P(w, 0), P(w, h), P(w * 0.82, h)]);
      if (!page) { for (let i = 6; i < h; i += 7) stroke(c, '#8c8470', [P(4, i), P(w - 4, i)], 1); return; }
      // EXTRA, in heavy letters
      const font = { E: '111100110100111', X: '101101010101101', T: '111010010010010', R: '110101110110101', A: '010101111101101' };
      [...'EXTRA'].forEach((ch, n) => [...font[ch]].forEach((bit, i) => { if (+bit) poly(c, '#1c1418', [P(8 + n * 15 + (i % 3) * 4, 6 + Math.floor(i / 3) * 4), P(12 + n * 15 + (i % 3) * 4, 6 + Math.floor(i / 3) * 4), P(12 + n * 15 + (i % 3) * 4, 10 + Math.floor(i / 3) * 4), P(8 + n * 15 + (i % 3) * 4, 10 + Math.floor(i / 3) * 4)]); }));
      stroke(c, '#1c1418', [P(6, 31), P(w - 6, 31)], 3);
      poly(c, '#6c6458', [P(8, 38), P(38, 38), P(38, 62), P(8, 62)]); oval(c, '#b8b0a0', x + 23, y + 47 + 23 * tilt, 6, 7);
      for (let i = 38; i < h - 4; i += 5) { stroke(c, '#8c8470', [P(44, i), P(w - 8, i)], 2); if (i > 64) stroke(c, '#8c8470', [P(8, i), P(38, i)], 2); }
    };
    if (up) {
      paper(6, 114 + sway * 2, 88, 80, 0.06, true);
      stroke(c, '#7c5c40', [[152, 214], [148, 176], [126, 156]], 22, 14); blob(c, '#efbc94', [[112, 146], [126, 144], [134, 158], [122, 166], [110, 158]]);
      blob(c, '#efbc94', [[4, 164], [18, 160], [22, 176], [10, 184]]);
    } else {
      paper(30, 168, 100, 46, -0.08, false); paper(36, 160, 92, 12, -0.08, false);
      blob(c, '#efbc94', [[30, 164], [46, 160], [50, 174], [36, 180]]); blob(c, '#efbc94', [[116, 152], [132, 154], [134, 168], [120, 170]]);
    }
  }, { outline: true });
}

function sarajevo(A) {
  const VX = 262, VY = 128;          // where the quay runs to
  A.image(A.bake('c22_sar_bg', W, H, c => {
    wash(c, ['#5c94c4', '#a0c8d4', '#f4e4c4', '#fcd4a0'], 0, 132);
    cloud(c, 90, 30, 1.1, ['#b4b4cc', '#f0e8e8', '#fffcf4'], 3); cloud(c, 330, 46, 1.4, ['#b4b4cc', '#f0e8e8', '#fffcf4'], 8);
    // the hills that hem in the town
    poly(c, '#8c9cb4', curve([[-10, 112], [60, 72], [140, 96], [220, 82], [300, 104], [380, 64], [490, 94], [490, 140], [-10, 140]]));
    poly(c, '#6c8468', curve([[-10, 130], [80, 100], [170, 122], [250, 108], [330, 122], [420, 98], [490, 112], [490, 140], [-10, 140]]));
    const r = rnd(8);
    for (let i = 0; i < 70; i++) {
      const x = 150 + r() * 330, y = 108 + r() * 24;
      rect(c, ['#f0e4d0', '#e4c8a8', '#d8d0c8'][i % 3], x, y, 8, 6); poly(c, '#a8543c', [[x - 2, y], [x + 4, y - 4], [x + 10, y]]); rect(c, '#54404c', x + 3, y + 2, 2, 3);
    }
    for (const x of [214, 352, 446]) { rect(c, '#f4ece0', x, 78, 4, 44); rect(c, '#c8b8b0', x - 2, 92, 8, 3); poly(c, '#5c7c74', [[x - 1, 79], [x + 2, 62], [x + 5, 79]]); }
    wash(c, ['#d8bc94', '#b89878', '#8c705c'], 132, H);
  }));
  A.image(A.bake('c22_sar_street', W, H, c => {
    // the Miljacka and its stone bridge on the right
    poly(c, '#6ca0a0', [[VX + 6, VY + 2], [490, 148], [490, H], [470, H]]);
    onto(c, () => { const r = rnd(2); for (let i = 0; i < 90; i++) rect(c, r() > 0.5 ? '#a8d0c4' : '#4c7c84', 280 + r() * 200, 134 + r() * 130, 4 + r() * 16, 1); });
    poly(c, '#c8b49c', [[280, 140], [490, 140], [490, 166], [280, 152]]);
    for (const [x, w, b0] of [[300, 30, 154], [348, 46, 158], [414, 58, 163]]) {          // the arches
      blob(c, '#4c6c7c', [[x, b0 + 4], [x + 2, b0 - 5], [x + w / 2, b0 - 11], [x + w - 2, b0 - 5], [x + w, b0 + 4]]);
      stroke(c, '#e8d8bc', curve([[x, b0 + 3], [x + 4, b0 - 7], [x + w / 2, b0 - 13], [x + w - 4, b0 - 7], [x + w, b0 + 3]]), 2);
    }
    stroke(c, '#e8d8bc', [[280, 139], [490, 139]], 3);
    for (let x = 290; x < 490; x += 12) rect(c, '#e8d8bc', x, 133, 3, 7);
    // the embankment wall between road and water
    poly(c, '#e0d0b4', [[VX, VY], [VX + 8, VY + 2], [478, H], [440, H]]);
    for (let i = 1; i < 14; i++) { const k = (i / 14) ** 1.6, x = VX + 182 * k, y = VY + (H - VY) * k; stroke(c, '#8c7864', [[x, y], [x + 8 + 32 * k, y]], 1); rect(c, '#e8dcc4', x, y - 16 * k, 3 + 5 * k, 16 * k); }
    stroke(c, '#c8b498', [[VX, VY], [444, H]], 1, 4);
    poly(c, '#b89878', [[VX, VY], [444, H], [-10, H], [-10, VY + 124]]);
    // the fine houses along the left, rising toward us
    const house = (k0, k1, wall, roof, trim) => {
      const X = k => VX - (VX + 20) * k, top = k => VY - 8 - (VY + 6) * k, bot = k => VY + 8 + 116 * k;
      poly(c, wall, [[X(k0), top(k0)], [X(k1), top(k1)], [X(k1), bot(k1)], [X(k0), bot(k0)]]);
      poly(c, roof, [[X(k0), top(k0) - 3 - 10 * k0], [X(k1), top(k1) - 3 - 10 * k1], [X(k1), top(k1) + 3 + 7 * k1], [X(k0), top(k0) + 3 + 7 * k0]]);
      const at = (k, v) => [X(k), top(k) + (bot(k) - top(k)) * v];
      for (let i = 0; i < 3; i++) for (const v of [0.18, 0.42]) {
        const a = k0 + (k1 - k0) * (0.12 + i * 0.3), b = a + (k1 - k0) * 0.16;
        poly(c, trim, [at(a, v - 0.02), at(b, v - 0.02), at(b, v + 0.18), at(a, v + 0.18)]);
        poly(c, '#3c3448', [at(a + 0.006, v), at(b - 0.006, v), at(b - 0.006, v + 0.15), at(a + 0.006, v + 0.15)]);
        stroke(c, trim, [at((a + b) / 2, v), at((a + b) / 2, v + 0.15)], 1);
      }
      poly(c, trim, [at(k0, 0.64), at(k1, 0.64), at(k1, 0.68), at(k0, 0.68)]);
      for (let i = 0; i < 6; i++) { const a = k0 + (k1 - k0) * i / 6, b = a + (k1 - k0) / 6; poly(c, i % 2 ? '#f4ead4' : roof, [at(a, 0.68), at(b, 0.68), [X(b) + 4 + 14 * b, at(b, 0.76)[1]], [X(a) + 4 + 14 * a, at(a, 0.76)[1]]]); }
    };
    house(0.1, 0.26, '#d8c4a8', '#8c4c44', '#f0e4cc');
    house(0.26, 0.5, '#e4b878', '#6c3c3c', '#fbeccc');
    house(0.5, 1.04, '#c4706c', '#54343c', '#f4dcc8');
    // cobbles
    for (let i = 1; i < 16; i++) { const k = (i / 16) ** 1.7, y = VY + 4 + (H - VY) * k; stroke(c, '#94785c', [[VX - (VX + 20) * k, y + 4 * k], [VX + 182 * k, y]], 1); }
    for (let i = -5; i <= 4; i++) stroke(c, '#a88c6c', [[VX, VY + 3], [VX + i * 62, H]], 1);
    // the townspeople on the pavement, farthest first
    const coats = ['#4c5874', '#7c4444', '#54644c', '#8c7454', '#3c3c4c', '#94686c'];
    for (let i = 0; i < 16; i++) {
      const k = 0.08 + (i / 16) ** 1.4 * 0.62, x = VX - (VX + 20) * k * 0.82 + ((i * 37) % 11) - 5, y = VY + 10 + 126 * k;
      person(c, x, y, 0.35 + k * 1.5, coats[i % 6], ['fez', 'brim', 'scarf', 'flat'][(i * 3) % 4], coats[(i + 3) % 6]);
    }
  }, { outline: true }));
  const dusk = A.add(A.scene.add.rectangle(0, 0, W, H, 0x6c1830, 1).setOrigin(0).setAlpha(0));
  let cut = null, shade = null, car = null;
  const birds = (c, f) => {
    const s = cut === null ? -1 : f - cut;
    for (let i = 0; i < 11; i++) {          // pigeons: pecking, then up all at once
      const r = rnd(i + 3), x0 = 158 + (i * 67) % 176, y0 = 193 + (i * 8) % 22;
      if (s < 0) {
        const peck = (f + i * 5) % 11 < 3 ? 3 : 0, d = i % 2 ? 1 : -1, X = v => x0 + d * v;
        stroke(c, '#c8686c', [[X(-1), y0 + 2], [X(-1), y0 + 5]], 1); stroke(c, '#c8686c', [[X(2), y0 + 2], [X(3), y0 + 5]], 1);
        poly(c, '#3c3c54', [[X(-9), y0 - 2], [X(-3), y0 - 2], [X(-3), y0 + 2]]);
        oval(c, INK, x0, y0, 5.5, 3.5); oval(c, '#9ca0b4', x0, y0, 4.5, 2.6); stroke(c, '#5c6078', [[X(-4), y0], [X(1), y0 + 1]], 1);
        oval(c, INK, X(4), y0 - 4 + peck, 2.8, 2.8); oval(c, '#7c88a0', X(4), y0 - 4 + peck, 2, 2); rect(c, '#e8a840', X(6) - (d < 0 ? 1 : 0), y0 - 4 + peck, 2, 1);
        continue;
      }
      const x = x0 + (i % 2 ? 1 : -1) * s * (1 + r() * 4), y = y0 - s * (2 + r() * 6) + s * s * 0.02, flap = Math.sin(s * 1.8 + i) * 6;
      if (y < -10) continue;
      stroke(c, '#3c3c54', [[x - 8, y - flap], [x - 3, y - 1], [x, y]], 1, 3); stroke(c, '#3c3c54', [[x, y], [x + 3, y - 1], [x + 8, y - flap]], 3, 1); oval(c, '#c8ccdc', x, y + 1, 2.5, 2);
    }
  };
  A.live((c, f) => { if (cut === null) birds(c, f); });          // pecking, behind the car
  shade = A.add(A.scene.add.ellipse(0, 0, 130, 10, 0x2c1820, 0.45));
  car = A.image(motorcar(A, 0, false), 130, 96);
  const boy = A.image(newsboy(A, [0, 0, 0], false), 318, 70);
  A.live((c, f) => {
    if (cut === null) return;
    birds(c, f);
    const s = f - cut;
    if (s >= 0 && s < 4) { c.globalAlpha = 1 - s / 4; rect(c, '#fff4e0', 0, 0, W, H); c.globalAlpha = 1; }
  });
  return {
    tick(t, say) {
      if (say.line >= 1 && cut === null) { cut = Math.floor(t * 12 / 1000); A.scene.cameras.main.shake(500, 0.01); }
      const stopped = cut !== null, since = stopped ? t - cut * 1000 / 12 : 0;
      const drive = Math.min(t, stopped ? cut * 1000 / 12 : t), k = ease(drive / 9000);
      const size = 0.45 + 0.3 * k, cx = 200 - 62 * k, cy = 112 + 2 * k;
      car.setTexture(motorcar(A, stopped ? 0 : Math.floor(t / 90) % 3, stopped)).setScale(size)
        .setPosition(cx, cy + (stopped ? 0 : Math.floor(t / 120) % 2));
      shade.setPosition(cx + 97 * size, cy + 124 * size).setScale(size * 1.4, size * 1.4);
      dusk.setAlpha(stopped ? 0.28 * ease(since / 600) : 0);
      boy.setTexture(newsboy(A, talkFace(t, false, 2), stopped && since > 450)).setPosition(318 + 40 * (1 - ease(t / 800)), 70 + Math.sin(t / 700) * 1.5);
      zoomTo(A, stopped ? 1.06 + 0.06 * ease(since / 5000) : 1.12 - 0.1 * ease(t / 8000), stopped ? 330 : 190, 130);
    }
  };
}

// ---------------------------------------------------------------- shot 2: mobilization

// A troop train seen from the platform, shrinking as it runs off toward dir.
function troopTrain(A, name, dir, o) {
  return A.bake(`c22_train_${name}`, 300, 130, c => {
    let x = dir > 0 ? 0 : 300, s = 1;
    for (let i = 0; i < 5; i++) {
      const w = 76 * s, h = 62 * s, y = 110 - h - (1 - s) * 20, x0 = dir > 0 ? x : x - w;
      if (i === 4) {          // the engine at the head of the train
        const front = dir > 0 ? x0 + w : x0, B = v => front - dir * v;
        poly(c, '#24202c', [[B(2), y + h * 0.36], [B(w * 0.6), y + h * 0.36], [B(w * 0.6), y + h], [B(2), y + h]]);
        rect(c, '#24202c', Math.min(B(w * 0.6), B(w)), y, w * 0.4, h); rect(c, o.roof, Math.min(B(w * 0.6), B(w)) - 1, y - 3, w * 0.4 + 2, 4);
        rect(c, '#f4d890', Math.min(B(w * 0.68), B(w * 0.9)), y + 5, w * 0.22, 8);
        rect(c, '#24202c', B(w * 0.22) - 3, y, 7, h * 0.4); rect(c, '#54485c', B(w * 0.22) - 5, y - 2, 11, 3);
        rect(c, '#a8383c', Math.min(B(0), B(w * 0.62)), y + h * 0.82, w * 0.62, 4);
        for (const v of [0.14, 0.44, 0.82]) { oval(c, '#14141a', B(w * v), y + h + 2, 7, 7); oval(c, '#a8383c', B(w * v), y + h + 2, 2.5, 2.5); }
        continue;
      }
      rect(c, o.car, x0, y, w, h); rect(c, o.roof, x0 - 2, y - 6 * s, w + 4, 8 * s); rect(c, o.dark, x0, y + h - 12 * s, w, 12 * s);
      for (let k = 6 * s; k < w - 4; k += 11 * s) rect(c, o.dark, x0 + k, y + 4 * s, 1, h - 16 * s);
      rect(c, '#1c1418', x0 + w * 0.2, y + 10 * s, w * 0.6, 27 * s);
      for (let j = 0; j < 2; j++) {          // soldiers leaning out
        const px = x0 + w * (0.34 + j * 0.3), py = y + (25 + j * 3) * s;
        blob(c, o.tunic, [[px - 10 * s, py + 16 * s], [px - 8 * s, py + 3 * s], [px, py], [px + 8 * s, py + 3 * s], [px + 10 * s, py + 16 * s]]);
        oval(c, '#e4ac88', px, py - 5 * s, 6 * s, 7 * s);
        o.hat(c, px, py - 10 * s, s);
      }
      rect(c, o.car, x0 + w * 0.2, y + 36 * s, w * 0.6, 4 * s);
      if (i % 2 === 0) for (let k = 0; k < 6; k++) oval(c, ['#e86c7c', '#f4d058', '#f4f0e8'][k % 3], x0 + w * 0.22 + k * w * 0.11, y + 40 * s, 3 * s, 3 * s);
      for (const wx of [0.2, 0.8]) { oval(c, '#14141a', x0 + w * wx, y + h + 5 * s, 9 * s, 9 * s); oval(c, '#6c6470', x0 + w * wx, y + h + 5 * s, 3 * s, 3 * s); }
      x += dir * (w + 5 * s); s *= 0.84;
    }
  }, { outline: true });
}

const spikeHat = (c, x, y, s) => { blob(c, '#8c8c70', [[x - 7 * s, y + 3 * s], [x - 5 * s, y - 5 * s], [x + 5 * s, y - 5 * s], [x + 7 * s, y + 3 * s]]); rect(c, '#8c8c70', x - s, y - 11 * s, 2 * s + 1, 6 * s); };
const kepi = (c, x, y, s) => { poly(c, '#b82c30', [[x - 6 * s, y + 2 * s], [x - 5 * s, y - 8 * s], [x + 6 * s, y - 7 * s], [x + 6 * s, y + 2 * s]]); rect(c, '#1c2448', x - 6 * s, y, 13 * s, 3 * s); };

// The German infantryman of 1914: field grey and a covered spiked helmet.
function german(A, blink) {
  return A.bake(`c22_german_${blink}`, 180, 200, c => {
    poly(c, '#7c8070', curve([[22, 214], [32, 150], [54, 122], [78, 112], [104, 112], [128, 122], [150, 150], [160, 214]], true));
    onto(c, () => {
      poly(c, '#5c6054', [[106, 104], [180, 104], [180, 214], [120, 214]]);
      stroke(c, '#98a08c', curve([[32, 170], [46, 136], [70, 118]]), 4, 2);
      stroke(c, '#484c40', [[90, 120], [90, 214]], 2);
      for (let y = 134; y < 200; y += 18) { oval(c, '#b8b0a0', 96, y, 3, 3); }
      stroke(c, '#5a3c24', [[40, 130], [70, 214]], 9); stroke(c, '#5a3c24', [[144, 130], [112, 214]], 9);
    });
    poly(c, '#c89070', [[78, 92], [102, 92], [102, 112], [78, 112]]);
    poly(c, '#a8382c', [[70, 106], [90, 112], [110, 106], [110, 120], [90, 126], [70, 120]]);
    oval(c, '#d89c78', 58, 78, 6, 10); oval(c, '#d89c78', 122, 78, 6, 10);
    head(c, 90, 48, 112, 32, '#eab490', '#c48e6c', 0.66);
    blob(c, '#c89c5c', [[58, 56], [66, 56], [64, 76], [60, 80]]); blob(c, '#a87c44', [[122, 56], [114, 56], [116, 76], [120, 80]]);
    stroke(c, '#a86c48', [[91, 68], [95, 84], [87, 86]], 2);
    stroke(c, '#8a3c30', [[82, 99], [90, 98], [98, 99]], 2);
    blob(c, '#b88c4c', [[90, 89], [101, 89], [110, 84], [108, 93], [98, 95], [90, 93], [82, 95], [72, 93], [70, 84], [79, 89]]);
    eyes(c, 75, 105, 72, blink, { iris: '#3c6488', look: 2 });
    stroke(c, '#a87c44', [[65, 63], [75, 61], [85, 64]], 3); stroke(c, '#a87c44', [[95, 64], [105, 61], [115, 63]], 3);
    // the helmet in its grey cloth cover
    blob(c, '#8c8c70', [[54, 56], [56, 34], [68, 24], [90, 20], [112, 24], [124, 34], [126, 56], [90, 50]]);
    onto(c, () => { blob(c, '#a8a888', [[60, 46], [68, 30], [86, 24], [76, 36], [70, 50]]); stroke(c, '#6c6c54', [[90, 20], [90, 50]], 1); });
    poly(c, '#8c8c70', [[86, 24], [88, 6], [92, 6], [94, 24]]); oval(c, '#8c8c70', 90, 22, 8, 3);
    blob(c, '#70705a', [[52, 54], [90, 47], [128, 54], [122, 61], [90, 55], [58, 61]]);
    // the regiment number, in red
    for (const x of [81, 92]) { rect(c, '#a8242c', x, 34, 7, 2); rect(c, '#a8242c', x + 5, 34, 2, 11); rect(c, '#a8242c', x, 39, 7, 2); rect(c, '#a8242c', x, 44, 7, 2); }
    // a flower tucked into the buttonhole
    stroke(c, '#3c7c44', [[72, 156], [62, 136]], 2);
    for (let i = 0; i < 5; i++) oval(c, '#f4f0e8', 62 + Math.cos(i * 1.26) * 6, 135 + Math.sin(i * 1.26) * 6, 4, 4);
    oval(c, '#f4c04a', 62, 135, 4, 4);
  }, { outline: true });
}

// The French infantryman of 1914: red kepi and a blue greatcoat.
function french(A, blink) {
  return A.bake(`c22_french_${blink}`, 180, 200, c => {
    poly(c, '#2c3c6c', curve([[20, 214], [30, 152], [52, 124], [78, 112], [104, 112], [128, 122], [150, 150], [158, 214]], true));
    onto(c, () => {
      poly(c, '#1c284c', [[104, 104], [180, 104], [180, 214], [118, 214]]);
      stroke(c, '#4c5c94', curve([[30, 170], [44, 136], [68, 118]]), 4, 2);
      for (let y = 132; y < 200; y += 17) for (const x of [70, 110]) { oval(c, '#d8a838', x, y, 3.5, 3.5); rect(c, '#fff0a0', x - 1, y - 2, 2, 2); }
      stroke(c, '#5a3c24', [[36, 140], [66, 214]], 9);
    });
    for (const d of [-1, 1]) oval(c, '#b82c30', 90 + d * 46, 128, 17, 6);
    poly(c, '#c08460', [[78, 92], [102, 92], [102, 112], [78, 112]]);
    poly(c, '#24305c', [[70, 104], [90, 112], [110, 104], [108, 118], [90, 124], [72, 118]]);
    rect(c, '#b82c30', 75, 110, 7, 8); rect(c, '#b82c30', 98, 110, 7, 8);
    oval(c, '#c8885c', 58, 76, 6, 10); oval(c, '#c8885c', 122, 76, 6, 10);
    head(c, 90, 44, 112, 31, '#dca070', '#b47c54', 0.46);
    blob(c, '#24181c', [[59, 54], [67, 54], [65, 76], [61, 84], [57, 70]]); blob(c, '#1c1218', [[121, 54], [113, 54], [115, 76], [119, 84], [123, 70]]);
    stroke(c, '#8c5838', [[89, 64], [85, 83], [93, 85]], 2);
    stroke(c, '#7a342c', [[83, 99], [90, 100], [97, 98]], 2);
    blob(c, '#24181c', [[90, 89], [99, 89], [110, 92], [116, 86], [112, 96], [100, 95], [90, 93], [80, 95], [68, 96], [64, 86], [70, 92], [81, 89]]);
    blob(c, '#24181c', [[87, 104], [93, 104], [90, 110]]);
    eyes(c, 76, 104, 70, blink, { look: -2 });
    stroke(c, '#24181c', [[65, 62], [76, 58], [86, 63]], 4, 3); stroke(c, '#24181c', [[94, 63], [104, 58], [115, 62]], 3, 4);
    // the red kepi
    poly(c, '#b82c30', [[58, 52], [62, 22], [78, 17], [112, 19], [122, 26], [122, 52]]);
    onto(c, () => { poly(c, '#8c1c28', [[106, 14], [126, 14], [126, 52], [110, 52]]); stroke(c, '#e05c58', [[66, 46], [69, 24]], 3); stroke(c, '#e8b84a', curve([[62, 26], [90, 22], [120, 27]]), 1); });
    rect(c, '#1c2448', 57, 42, 66, 11); oval(c, '#e8b84a', 90, 34, 4, 5);
    blob(c, '#14101c', [[58, 52], [90, 49], [122, 52], [114, 62], [90, 58], [66, 62]]);
    stroke(c, '#6c6c90', curve([[68, 57], [90, 54], [112, 57]]), 1);
  }, { outline: true });
}

function mobilize(A) {
  const station = (c, x0, x1, sky, roofCol, flag) => {
    wash(c, sky, 0, 150, x0, x1);
    const mid = (x0 + x1) / 2;
    for (let x = x0 - 10; x < x1; x += 42) {
      const h = 34 + ((x * 7) % 26 + 26) % 26;
      rect(c, roofCol[0], x, 132 - h, 38, h); poly(c, roofCol[1], [[x - 3, 132 - h], [x + 19, 114 - h], [x + 41, 132 - h]]);
      for (let i = x + 6; i < x + 32; i += 10) { rect(c, '#f4d890', i, 140 - h, 4, 7); rect(c, '#3c2c3c', i, 154 - h, 4, 7); }
    }
    rect(c, roofCol[0], mid - 14, 34, 28, 100); poly(c, roofCol[1], [[mid - 18, 35], [mid, 8], [mid + 18, 35]]); oval(c, '#f4ecd8', mid, 54, 9, 9); stroke(c, INK, [[mid, 54], [mid, 48]], 1); stroke(c, INK, [[mid, 54], [mid + 5, 54]], 1);
    rect(c, '#54404c', x0, 132, x1 - x0, 40);
    wash(c, ['#a8948c', '#7c6464', '#4c3c44'], 170, H, x0, x1);
    for (let i = -6; i <= 6; i++) stroke(c, '#5c4850', [[mid + i * 22, 172], [mid + i * 70, H]], 1);
    for (const y of [177, 188, 204]) rect(c, '#5c4850', x0, y, x1 - x0, 1);
    for (const y of [160, 167]) rect(c, '#b8b0b8', x0, y, x1 - x0, 2);
    for (let x = x0 + 2; x < x1; x += 9) rect(c, '#3c2830', x, 169, 5, 3);
    for (const x of [mid - 62, mid + 46]) flag(c, x, 58);
  };
  const tricolor = cols => (c, x, y) => { stroke(c, '#3c2c28', [[x, 132], [x, y - 4]], 2); cols.forEach(([col, dx, dy, w, h]) => rect(c, col, x + 1 + dx, y + dy, w, h)); };
  const german3 = tricolor([['#1c1820', 0, 0, 28, 6], ['#f4f0e8', 0, 6, 28, 6], ['#b8282c', 0, 12, 28, 6]]);
  const french3 = tricolor([['#2c4a9a', 0, 0, 9, 18], ['#f4f0e8', 9, 0, 9, 18], ['#c8282c', 18, 0, 9, 18]]);
  const left = A.image(A.bake('c22_station_de', W, H, c => {          // runs on to the right until the other side cuts in
    const sky = ['#3c4464', '#8c7c90', '#e8b094'], roofs = ['#7c6458', '#3c3444'];
    station(c, 270, 540, sky, roofs, german3); station(c, 0, 270, sky, roofs, german3);
  }));
  const leftTrain = A.image(troopTrain(A, 'de', 1, { car: '#4c5c48', roof: '#2c3430', dark: '#38442c', tunic: '#7c8070', hat: spikeHat }), -74, 56);
  // the other side of the frontier, cut in along a slant
  const rightParts = [];
  const rightBg = A.bake('c22_station_fr', W, H, c => {
    c.save(); c.beginPath(); c.moveTo(262, 0); c.lineTo(W, 0); c.lineTo(W, H); c.lineTo(214, H); c.closePath(); c.clip();
    station(c, 210, 480, ['#345474', '#7c94a8', '#f4c89c'], ['#d8c4ac', '#4c5474'], french3);
    c.restore();
    stroke(c, '#1c0c1c', [[262, -2], [214, H + 2]], 7); stroke(c, '#f4dca0', [[262, -2], [214, H + 2]], 3);
  });
  rightParts.push(A.image(rightBg));
  const rightTrain = A.image(troopTrain(A, 'fr', -1, { car: '#8c4c38', roof: '#3c2c30', dark: '#6c3428', tunic: '#2c3c6c', hat: kepi }), 268, 56);
  rightParts.push(rightTrain);
  let soldierR = null;
  A.live((c, f) => {
    for (const [x, y, p] of [[26, 190, 0], [170, 196, 3], [206, 188, 6], [262, 196, 2], [300, 188, 5], [452, 192, 8]]) {          // the families seeing them off
      if (x > 240 && rightTrain.alpha < 1) continue;
      const wave = Math.sin(f / 2 + p) * 6;
      person(c, x, y + 20, 1.3, ['#4c3c54', '#6c4448', '#3c4c5c'][p % 3], p % 2 ? 'scarf' : 'brim', ['#c8b0a0', '#3c2c34'][p % 2]);
      stroke(c, '#3c3044', [[x + 6, y - 6], [x + 14, y - 16]], 3); rect(c, '#f4f0e8', x + 12 + wave * 0.5, y - 24, 8, 7);
    }
  });
  const soldierL = A.image(german(A, 0), 22, 68);
  soldierR = A.image(french(A, 0), 280, 68);
  A.live((c, f) => {
    plume(c, f, leftTrain.x + 283, 121, { kind: 'steam', h: 66, r0: 3.4, r1: 17, wind: -70, bend: 1.2, n: 18, life: 62, fade: 0.55, light: [0.6, 0.4], cols: ['#4c4054', '#7c6878', '#b49c9c', '#ecd0b8'] });
    if (rightTrain.alpha) {
      c.globalAlpha = rightTrain.alpha;
      plume(c, f + 6, rightTrain.x + 16, 121, { kind: 'steam', h: 66, r0: 3.4, r1: 17, wind: 70, bend: 1.2, n: 18, life: 62, fade: 0.55, seed: 2, light: [-0.6, 0.4], cols: ['#54607c', '#8490a4', '#bcbcc0', '#f4e4cc'] });
      c.globalAlpha = 1;
    }
    const r = rnd(6);
    for (let i = 0; i < 34; i++) {          // flowers thrown to the trains
      const x = (r() * 500 + Math.sin(f / 6 + i) * 8) % 480, y = (r() * 240 + f * (1 + r())) % 240;
      rect(c, ['#e86c7c', '#f4d058', '#f4f0e8'][i % 3], x, y, 2 + (f + i) % 3, 2);
    }
  });
  return {
    tick(t) {
      const come = ease((t - 2300) / 700), off = (1 - come) * 280;
      left.x = 0;
      rightParts[0].setPosition(off, 0).setAlpha(come ? 1 : 0);
      rightTrain.setPosition(268 + off - Math.min(5000, Math.max(0, t - 3000)) * 0.003, 56).setAlpha(come ? 1 : 0);
      soldierR.setTexture(french(A, talkFace(t, false, 4)[1])).setPosition(284 + off, 68 + Math.sin(t / 700 + 2) * 1.5).setAlpha(come ? 1 : 0);
      leftTrain.x = -80 + Math.min(t, 8000) * 0.002;
      soldierL.setTexture(german(A, talkFace(t, false, 1)[1])).setPosition(20 - 30 * (1 - ease(t / 800)), 68 + Math.sin(t / 700) * 1.5);
      zoomTo(A, 1.08 - 0.06 * ease(t / 8000), 240, 130);
    }
  };
}

// ---------------------------------------------------------------- shot 3: the Western Front

// The British sergeant: khaki, a steel helmet, a weathered face.
function sergeant(A, blink) {
  return A.bake(`c22_sergeant_${blink}`, 180, 200, c => {
    poly(c, '#8c7c4c', curve([[16, 214], [26, 148], [50, 118], [76, 108], [106, 108], [132, 118], [156, 148], [166, 214]], true));
    onto(c, () => {
      poly(c, '#685c38', [[104, 100], [180, 100], [180, 214], [118, 214]]);
      stroke(c, '#a8985c', curve([[28, 172], [42, 132], [68, 114]]), 4, 2);
      stroke(c, '#544a2c', [[90, 116], [90, 214]], 2);
      for (let y = 132; y < 200; y += 18) oval(c, '#c8a048', 96, y, 3, 3);
      for (const x of [56, 124]) { rect(c, '#786838', x - 16, 148, 32, 26); rect(c, '#544a2c', x - 16, 148, 32, 3); oval(c, '#c8a048', x, 156, 2, 2); }
      for (let i = 0; i < 3; i++) stroke(c, '#e0cc90', [[26, 166 + i * 8], [38, 174 + i * 8], [50, 166 + i * 8]], 3);
    });
    poly(c, '#b47c5c', [[76, 90], [104, 90], [104, 112], [76, 112]]);
    poly(c, '#786838', [[68, 104], [90, 112], [112, 104], [108, 118], [90, 122], [72, 118]]);
    oval(c, '#c8886c', 57, 78, 6, 10); oval(c, '#c8886c', 123, 78, 6, 10);
    head(c, 90, 46, 112, 33, '#dca080', '#b07c60', 0.7);
    for (let i = 0; i < 70; i++) rect(c, '#94705c', 68 + (i * 37) % 44, 90 + (i * 13) % 17, 1, 1);
    stroke(c, '#94604c', [[90, 68], [95, 84], [86, 86]], 2);
    stroke(c, '#7a3c30', [[80, 101], [90, 99], [100, 101]], 2);
    blob(c, '#7c4c2c', [[90, 88], [103, 89], [112, 97], [100, 94], [90, 93], [80, 94], [68, 97], [77, 89]]);
    stroke(c, '#8c5c48', [[68, 82], [72, 88]], 1); stroke(c, '#8c5c48', [[112, 82], [108, 88]], 1);
    eyes(c, 75, 105, 70, blink, { iris: '#4c5c48', lid: '#dca080', look: 2 });
    stroke(c, '#5a3824', [[64, 63], [75, 62], [86, 65]], 4, 3); stroke(c, '#5a3824', [[94, 65], [105, 62], [116, 63]], 3, 4);
    // the shallow steel helmet with its wide brim
    blob(c, '#6c6c48', [[52, 50], [58, 28], [74, 18], [106, 18], [122, 28], [128, 50], [90, 46]]);
    onto(c, () => { stroke(c, '#90906c', curve([[60, 42], [70, 26], [94, 21]]), 4, 2); });
    blob(c, '#5c5c3c', [[34, 56], [56, 46], [90, 43], [124, 46], [146, 56], [124, 60], [90, 55], [56, 60]]);
    stroke(c, '#90906c', curve([[40, 54], [90, 45], [140, 54]]), 2);
    stroke(c, '#4c3420', curve([[58, 56], [64, 86], [82, 106], [90, 111]]), 2); stroke(c, '#4c3420', curve([[122, 56], [116, 86], [98, 106], [90, 111]]), 2);
  }, { outline: true });
}

// A West African rifleman in the French army: red chechia and khaki greatcoat.
function tirailleur(A, blink) {
  return A.bake(`c22_african_${blink}`, 180, 200, c => {
    poly(c, '#a89068', curve([[20, 214], [30, 146], [54, 118], [78, 110], [104, 110], [128, 118], [150, 146], [160, 214]], true));
    onto(c, () => {
      poly(c, '#806c4c', [[104, 100], [180, 100], [180, 214], [118, 214]]);
      stroke(c, '#c8b084', curve([[30, 170], [44, 134], [70, 116]]), 4, 2);
      stroke(c, '#685840', [[90, 116], [90, 214]], 2);
      for (let y = 132; y < 200; y += 18) for (const x of [76, 104]) oval(c, '#c8a048', x, y, 3, 3);
      stroke(c, '#5a3c24', [[38, 134], [128, 214]], 9);
    });
    poly(c, '#5c3420', [[78, 90], [102, 90], [104, 114], [76, 114]]);
    poly(c, '#806c4c', [[68, 104], [90, 112], [112, 104], [110, 120], [90, 122], [70, 120]]);
    rect(c, '#b82c30', 73, 111, 8, 8); rect(c, '#b82c30', 99, 111, 8, 8);
    oval(c, '#6c3c24', 57, 76, 6, 10); oval(c, '#6c3c24', 123, 76, 6, 10);
    head(c, 90, 44, 110, 32, '#7c4830', '#60341f', 0.54);
    onto(c, () => { stroke(c, '#9c6444', curve([[64, 80], [68, 92], [76, 98]]), 3, 1); });
    blob(c, '#140c0c', [[58, 52], [66, 50], [64, 66], [59, 70]]); blob(c, '#140c0c', [[122, 52], [114, 50], [116, 66], [121, 70]]);
    stroke(c, '#4c2818', [[88, 62], [85, 81]], 2); oval(c, '#60341f', 85, 83, 4, 3); oval(c, '#60341f', 95, 83, 4, 3);
    stroke(c, '#8c4c38', curve([[78, 95], [84, 92], [90, 94], [96, 92], [102, 95]]), 3); stroke(c, '#a8604c', [[82, 99], [98, 99]], 3); stroke(c, '#3a140c', [[79, 96], [101, 96]], 1);
    eyes(c, 75, 105, 70, blink, { iris: '#2a140c', look: -2 });
    stroke(c, '#140c0c', [[64, 63], [75, 60], [86, 63]], 3); stroke(c, '#140c0c', [[94, 63], [105, 60], [116, 63]], 3);
    // the soft red cap and its tassel
    blob(c, '#b02c30', [[56, 54], [58, 28], [72, 18], [104, 16], [120, 26], [124, 54], [90, 46]]);
    onto(c, () => { poly(c, '#84202c', [[108, 10], [130, 10], [130, 56], [112, 56]]); stroke(c, '#dc5454', curve([[62, 44], [68, 26], [88, 20]]), 3, 1); });
    stroke(c, '#1c2448', curve([[100, 17], [126, 24], [134, 48]]), 3); oval(c, '#1c2448', 134, 54, 5, 8);
  }, { outline: true });
}

function trench(A) {
  A.image(A.bake('c22_front_bg', W, H, c => {
    wash(c, ['#2c2c3c', '#545064', '#8c7874', '#c8a484'], 0, 140);
    const soot = ['#282834', '#444050', '#6c6470'];
    cloud(c, 70, 34, 1.6, soot, 5); cloud(c, 240, 16, 1.3, soot, 9); cloud(c, 400, 46, 1.8, soot, 3); cloud(c, 150, 90, 0.8, ['#5c505c', '#847078', '#ac9088'], 12);
    // no man's land
    wash(c, ['#8c7464', '#6c5448', '#4c3830'], 120, 168);
    poly(c, '#5c4c54', curve([[-10, 122], [80, 112], [170, 122], [280, 114], [390, 124], [490, 116], [490, 128], [-10, 128]]));
    const r = rnd(12);
    for (let i = 0; i < 14; i++) { const x = r() * W, y = 128 + r() * 26, s = 0.5 + (y - 124) / 30; oval(c, '#3c2c2c', x, y, 16 * s, 4 * s); oval(c, '#a89494', x, y + 1, 9 * s, 1.5 * s); stroke(c, '#a89078', curve([[x - 17 * s, y], [x, y - 5 * s], [x + 17 * s, y]]), 2); }
    for (const [x, h, lean] of [[46, 50, -6], [132, 30, 4], [350, 62, 5], [436, 36, -3]]) {          // what is left of the trees
      stroke(c, '#2c2028', [[x, 148], [x + lean, 148 - h]], 7, 3); stroke(c, '#2c2028', [[x + lean * 0.6, 148 - h * 0.6], [x + lean + 14, 148 - h * 0.86]], 3, 1); stroke(c, '#2c2028', [[x + lean, 148 - h], [x + lean - 5, 140 - h]], 3, 1);
    }
    for (const [y, s, step] of [[134, 0.5, 26], [152, 1, 44]]) {          // the wire, far and near
      for (let x = -10; x < 500; x += step) stroke(c, '#241c24', [[x - 3, y + 8 * s], [x + 2, y - 10 * s]], 3 * s + 0.5);
      for (let x = -10; x < 500; x += 9 * s + 3) stroke(c, '#3c3040', curve([[x, y + 4 * s], [x + 5 * s, y - 8 * s], [x + 11 * s, y], [x + 7 * s, y + 7 * s], [x + 9 * s, y + 4 * s]]), 1);
      stroke(c, '#3c3040', curve([[-10, y - 4 * s], [120, y], [250, y - 6 * s], [370, y], [490, y - 3 * s]]), 1);
    }
  }));
  A.live((c, f) => {
    plume(c, f, 196, 124, { kind: 'city', h: 62, r0: 3.6, r1: 14, wind: 48, n: 17, life: 120, seed: 1, light: [-0.2, 0.9], reach: 0.22, cols: ['#2a2430', '#473d49', '#6e5e64', '#a08880'] });
    plume(c, f + 9, 404, 122, { kind: 'city', h: 48, r0: 2.8, r1: 11, wind: 40, n: 15, life: 120, seed: 2, light: [-0.2, 0.9], reach: 0.22, cols: ['#2a2430', '#473d49', '#6e5e64', '#a08880'] });
    for (const [x, p] of [[92, 0], [300, 23]]) {          // shells falling on the far line: a flash, earth thrown up, then smoke that blows away
      const T = f + p, n = Math.floor(T / 44), k = (T % 44) / 34, X = x + (n * 37) % 70 - 30;
      burst(c, k * 1.1, X, 124, { kind: 'thud', r: 15, seed: n + p, cols: ['#2c2024', '#4c3834', '#74584c', '#a88870'] });
      burst(c, k, X, 116, { kind: 'blast', r: 12, n: 9, seed: n + p, flash: 0.28, wind: 10, rise: 0.8, cols: ['#2a2430', '#4c424c', '#74686c', '#a89890'] });
    }
    const k = (f % 90) / 90, fx = 108 + k * 46, fy = 104 - Math.sin(k * Math.PI) * 76;          // a flare going over
    if (k < 0.9) { stroke(c, '#b8a89c', curve([[108, 116], [108 + k * 20, 104 - Math.sin(k * 1.8) * 66], [fx, fy]]), 1); c.globalAlpha = 0.25; oval(c, '#fff4c0', fx, fy, 9, 9); c.globalAlpha = 1; oval(c, '#fffbe0', fx, fy, 2.5, 2.5); }
  });
  A.image(A.bake('c22_front_trench', W, H, c => {
    // the sandbag parapet and the planked wall below it
    rect(c, '#4c3428', 0, 172, W, 40);
    for (let x = 4; x < W; x += 17) { rect(c, '#6c4c34', x, 172, 13, 40); rect(c, '#8c6844', x, 172, 3, 40); rect(c, '#2c1c18', x + 13, 172, 3, 40); }
    for (const x of [36, 168, 308, 446]) { rect(c, '#54382c', x, 160, 12, 56); rect(c, '#8c6844', x, 160, 3, 56); oval(c, '#b89468', x + 6, 160, 6, 3); }
    for (let row = 0; row < 3; row++) for (let x = -20 + (row % 2) * 18; x < 500; x += 36) {
      const y = 158 + row * 10 + ((x * 7) % 5 + 5) % 5 - 2;
      if (row === 0 && (x % 144 === 16 || x % 144 === -92)) continue;
      blob(c, ['#a89470', '#98845c', '#b4a07c'][(row + Math.abs(x)) % 3], [[x - 19, y + 2], [x - 14, y - 6], [x + 14, y - 6], [x + 19, y + 2], [x + 13, y + 7], [x - 13, y + 7]]);
      stroke(c, '#c8b48c', [[x - 11, y - 3], [x + 8, y - 4]], 1); stroke(c, '#6c5c40', [[x - 12, y + 4], [x + 12, y + 4]], 1); rect(c, '#54442c', x + 12, y - 2, 2, 6);
    }
    // the floor: mud and duckboards
    wash(c, ['#3c2c28', '#2c201c', '#1c1414'], 212, H);
    const r = rnd(3);
    for (let i = 0; i < 100; i++) rect(c, r() > 0.6 ? '#7c6454' : '#140e10', r() * W, 214 + r() * 54, 3 + r() * 8, 1);
    for (let i = 0; i < 6; i++) { const y = 212 + i * i * 2 + i * 4, w = 250 + i * 30; rect(c, '#8c6844', 240 - w / 2, y, w, 3 + i); rect(c, '#54382c', 240 - w / 2, y + 3 + i, w, 2); for (let x = 240 - w / 2 + 14; x < 240 + w / 2; x += 46) rect(c, '#2c1c18', x, y + 1, 2, 2); }
    // a ladder for going over the top
    for (const x of [382, 404]) stroke(c, '#a87c4c', [[x + 8, 214], [x, 146]], 4);
    for (let y = 152; y < 214; y += 11) stroke(c, '#8c6438', [[384 + (y - 152) * 0.12, y], [406 + (y - 152) * 0.12, y]], 3);
    // a lantern and an ammunition box
    rect(c, '#3c4c34', 14, 200, 30, 18); rect(c, '#5c6c4c', 14, 200, 30, 3); rect(c, '#c8b48c', 20, 208, 18, 2);
  }, { outline: true }));
  const men = [A.image(sergeant(A, 0), -6, 72), A.image(tirailleur(A, 0), 302, 72)];
  let now = 0, opened = null;
  A.live((c, f) => {
    if (opened !== null) riftTear(c, f, 240, 80, ease((now - opened) / 900));
    const r = rnd(44);
    for (let i = 0; i < 110; i++) {          // rain
      const x = (r() * 560 - f * 4) % 520, y = (r() * 280 + f * (13 + r() * 7)) % 280 - 10;
      stroke(c, i % 3 ? '#8c90a8' : '#c0c4d8', [[(x + 520) % 520, y], [(x + 520) % 520 - 2, y + 7]], 1);
    }
  });
  const party = heroParty(A, { land: 0 });
  return {
    tick(t, say) {
      now = t;
      if (say.line >= 1 && opened === null) {
        opened = t;
        A.scene.cameras.main.flash(420, 201, 184, 255); A.scene.cameras.main.shake(600, 0.008);
      }
      const gone = opened === null ? 0 : ease((t - opened) / 600);
      men[0].setTexture(sergeant(A, talkFace(t, false, 1)[1])).setPosition(-4 - 30 * (1 - ease(t / 900)) - 220 * gone, 72 + Math.sin(t / 900));
      men[1].setTexture(tirailleur(A, talkFace(t, false, 3)[1])).setPosition(304 + 30 * (1 - ease(t / 900)) + 220 * gone, 72 + Math.sin(t / 900 + 2));
      party.tick(opened === null ? -2000 : t - opened - 500);
      zoomTo(A, opened === null ? 1.12 - 0.1 * ease(t / 7000) : 1.02 + 0.08 * ease((t - opened) / 6000), 240, opened === null ? 150 : 90);
    }
  };
}

// ---------------------------------------------------------------- ending 1: a world shaken

// Gandhi around 1919: short dark hair, white shawl, round spectacles.
function gandhi(A, blink) {
  return A.bake(`c22_gandhi_${blink}`, 180, 200, c => {
    poly(c, '#f4eee0', curve([[30, 214], [38, 154], [58, 126], [80, 116], [104, 116], [126, 126], [144, 154], [152, 214]], true));
    onto(c, () => {
      poly(c, '#d4c8b8', [[106, 108], [180, 108], [180, 214], [118, 214]]);
      stroke(c, '#c4b4a0', curve([[52, 132], [96, 176], [124, 214]]), 4); stroke(c, '#fffcf4', curve([[58, 130], [100, 170], [134, 214]]), 3);
      stroke(c, '#c4b4a0', curve([[44, 156], [52, 184], [48, 214]]), 3, 1);
    });
    poly(c, '#a86c44', [[78, 94], [102, 94], [104, 122], [76, 122]]);
    oval(c, '#b4744c', 55, 76, 8, 13); oval(c, '#b4744c', 125, 76, 8, 13); oval(c, '#8c5434', 55, 77, 3, 7); oval(c, '#8c5434', 125, 77, 3, 7);
    head(c, 90, 40, 112, 31, '#bc8058', '#9c6440', 0.44);
    blob(c, '#24181c', [[60, 50], [67, 50], [65, 70], [61, 74]]); blob(c, '#24181c', [[120, 50], [113, 50], [115, 70], [119, 74]]);
    stroke(c, '#8c5434', [[89, 68], [86, 86], [94, 87]], 2);
    stroke(c, '#7a3428', curve([[82, 100], [90, 102], [98, 100]]), 2);
    blob(c, '#24181c', [[90, 90], [101, 91], [108, 98], [96, 96], [90, 95], [84, 96], [72, 98], [79, 91]]);
    eyes(c, 76, 104, 72, blink, { iris: '#2a180c', look: 0 });
    stroke(c, '#24181c', [[66, 62], [76, 60], [85, 63]], 2); stroke(c, '#24181c', [[95, 63], [104, 60], [114, 62]], 2);
    for (const x of [76, 104]) stroke(c, '#d8d0c0', curve([[x - 11, 73], [x - 7, 65], [x + 7, 65], [x + 11, 73], [x + 7, 81], [x - 7, 81]], true), 1);          // round spectacles
    stroke(c, '#d8d0c0', [[87, 72], [93, 72]], 1); stroke(c, '#d8d0c0', [[65, 72], [56, 70]], 1); stroke(c, '#d8d0c0', [[115, 72], [124, 70]], 1);
    // short dark hair, close to the head
    blob(c, '#24181c', [[60, 56], [63, 38], [76, 28], [104, 28], [117, 38], [120, 56], [112, 45], [96, 41], [80, 42], [68, 47]]);
    stroke(c, '#48343c', curve([[70, 38], [88, 33], [106, 37]]), 2, 1);
  }, { outline: true });
}

// Hamida Khalil, a working woman of Cairo, in her black wrap with a flag.
function hamida(A, blink, sway) {
  return A.bake(`c22_hamida_${blink}${sway}`, 180, 200, c => {
    poly(c, '#201c2c', curve([[28, 214], [40, 146], [52, 90], [60, 46], [90, 30], [120, 46], [128, 90], [142, 146], [156, 214]], true));
    onto(c, () => {
      stroke(c, '#48405c', curve([[58, 56], [54, 110], [42, 180]]), 6, 2); stroke(c, '#48405c', curve([[124, 66], [132, 130], [146, 200]]), 4, 2);
      poly(c, '#7c3c54', [[68, 120], [90, 142], [112, 120], [120, 214], [62, 214]]);
      stroke(c, '#e8b84a', curve([[68, 122], [90, 144], [112, 122]]), 3);
    });
    poly(c, '#a86c48', [[78, 98], [102, 98], [104, 122], [90, 134], [76, 122]]);
    head(c, 90, 48, 114, 29, '#c48860', '#a46c48', 0.46);
    // her headscarf, bordered with small coins
    blob(c, '#e8dcc4', [[60, 82], [60, 52], [74, 40], [106, 40], [120, 52], [120, 82], [112, 62], [90, 56], [68, 62]]);
    onto(c, () => stroke(c, '#b4a48c', curve([[62, 72], [70, 50], [90, 45], [110, 50]]), 2));
    for (let i = 0; i < 9; i++) oval(c, '#e8b84a', 69 + i * 5.2, 61 - Math.sin(i / 8 * Math.PI) * 5, 2, 2);
    stroke(c, '#8c5434', [[91, 74], [94, 89], [87, 91]], 2);
    stroke(c, '#94343c', curve([[82, 101], [87, 99], [90, 101], [93, 99], [98, 101]]), 2); stroke(c, '#b4505c', [[84, 104], [96, 104]], 3);
    eyes(c, 77, 103, 76, blink, { iris: '#2a180c', look: 2 });
    for (const x of [77, 103]) stroke(c, INK, [[x - 7, 76], [x - 10, 73]], 2);
    stroke(c, '#24181c', [[68, 68], [77, 65], [86, 68]], 2); stroke(c, '#24181c', [[94, 68], [103, 65], [112, 68]], 2);
    // the flag of 1919: the crescent and the cross together
    stroke(c, '#8c6438', [[30, 214], [30, 20]], 4);
    const w = sway ? 3 : -3;
    poly(c, '#2c7c4c', curve([[32, 22], [50, 18 + w], [68, 24 - w], [70, 56 - w], [50, 52 + w], [32, 58]], true));
    oval(c, '#f4f0e4', 48, 38, 12, 12); oval(c, '#2c7c4c', 53, 38, 10, 10);
    rect(c, '#f4f0e4', 57, 30, 3, 16); rect(c, '#f4f0e4', 51, 36, 15, 3);
    blob(c, '#c48860', [[22, 148], [36, 144], [42, 156], [34, 166], [22, 160]]);
  }, { outline: true });
}

// Sa'd Zaghlul: red tarboush, white moustache, a lawyer's dark suit.
function zaghlul(A, blink) {
  return A.bake(`c22_zaghlul_${blink}`, 180, 200, c => {
    poly(c, '#2c3044', curve([[18, 214], [28, 150], [52, 120], [78, 110], [104, 110], [130, 120], [154, 150], [164, 214]], true));
    onto(c, () => {
      poly(c, '#1c2030', [[104, 100], [180, 100], [180, 214], [118, 214]]);
      stroke(c, '#4c5474', curve([[28, 172], [42, 136], [68, 118]]), 4, 2);
      poly(c, '#f4f0e8', [[72, 112], [90, 160], [108, 112]]); poly(c, '#7c2c34', [[86, 118], [94, 118], [97, 154], [90, 164], [83, 154]]);
      stroke(c, '#141828', [[72, 112], [90, 164], [108, 112]], 3); stroke(c, '#4c5474', [[68, 116], [84, 168]], 2);
    });
    poly(c, '#a87050', [[78, 92], [102, 92], [102, 112], [78, 112]]);
    poly(c, '#f4f0e8', [[74, 104], [88, 114], [78, 120]]); poly(c, '#f4f0e8', [[106, 104], [92, 114], [102, 120]]);
    oval(c, '#b87c58', 56, 76, 6, 11); oval(c, '#b87c58', 124, 76, 6, 11);
    head(c, 90, 46, 112, 32, '#c48a64', '#a06c4c', 0.56);
    blob(c, '#c8c4c4', [[58, 52], [66, 52], [64, 72], [60, 78]]); blob(c, '#a8a4a8', [[122, 52], [114, 52], [116, 72], [120, 78]]);
    stroke(c, '#8c5c40', [[89, 64], [85, 84], [94, 86]], 2);
    stroke(c, '#7a3c30', [[83, 101], [90, 99], [97, 101]], 2);
    blob(c, '#e4e0dc', [[90, 89], [100, 90], [112, 97], [112, 102], [101, 96], [90, 94], [79, 96], [68, 102], [68, 97], [80, 90]]);
    stroke(c, '#94603c', [[68, 82], [73, 90]], 1); stroke(c, '#94603c', [[112, 82], [107, 90]], 1); stroke(c, '#94603c', [[76, 56], [104, 56]], 1);
    eyes(c, 76, 104, 70, blink, { lid: '#c48a64', look: -2 });
    stroke(c, '#9c9498', [[65, 63], [76, 60], [86, 64]], 4, 3); stroke(c, '#9c9498', [[94, 64], [104, 60], [115, 63]], 3, 4);
    // the tarboush and its black tassel
    poly(c, '#b02c30', [[62, 52], [66, 16], [114, 16], [118, 52]]);
    onto(c, () => { poly(c, '#84202c', [[102, 10], [122, 10], [122, 56], [108, 56]]); stroke(c, '#dc5454', [[71, 46], [73, 20]], 4); });
    oval(c, '#c84044', 90, 17, 24, 4);
    stroke(c, '#141018', curve([[90, 16], [112, 16], [126, 26], [128, 44]]), 2); stroke(c, '#141018', [[128, 40], [129, 58]], 7, 5);
  }, { outline: true });
}

function shaken(A) {
  A.image(A.bake('c22_after_bg', W, H, c => {
    // Europe after the guns: broken roofs under a cold sky
    wash(c, ['#343a4c', '#6c6c78', '#a89c94'], 0, 160);
    const ash = ['#44485c', '#64687c', '#8c8c98'];
    cloud(c, 60, 40, 1.4, ash, 4); cloud(c, 200, 90, 0.9, ash, 7);
    wash(c, ['#7c6c64', '#544844', '#342c2c'], 158, H);
    const ruin = (x, y, w, h, col) => {
      poly(c, col, [[x, y], [x, y - h], [x + w * 0.2, y - h - 14], [x + w * 0.3, y - h + 6], [x + w * 0.55, y - h * 0.62], [x + w * 0.7, y - h * 0.82], [x + w, y - h * 0.5], [x + w, y]]);
      for (let i = x + 7; i < x + w - 9; i += 17) { rect(c, '#24202c', i, y - h * 0.46, 8, 13); rect(c, '#a89c94', i, y - h * 0.2, 8, 13); }
    };
    ruin(-8, 164, 62, 76, '#5c505c'); ruin(62, 160, 46, 56, '#6c5c60'); ruin(176, 164, 56, 66, '#544854');
    rect(c, '#5c5060', 122, 70, 30, 92); poly(c, '#5c5060', [[122, 72], [128, 48], [134, 66], [140, 58], [152, 76]]); oval(c, '#a89c94', 137, 92, 8, 8); blob(c, '#24202c', [[131, 162], [131, 136], [137, 128], [144, 136], [144, 162]]);
    const r = rnd(9);
    for (let i = 0; i < 80; i++) { const x = r() * 250, y = 158 + r() * 46; poly(c, ['#7c6c6c', '#5c4c4c', '#94847c'][i % 3], [[x, y], [x + 4 + r() * 8, y - 3 - r() * 5], [x + 10 + r() * 6, y + 2]]); }
    // across the oceans: busy new ports
    c.save(); c.beginPath(); c.moveTo(262, 0); c.lineTo(W, 0); c.lineTo(W, H); c.lineTo(222, H); c.closePath(); c.clip();
    wash(c, ['#4c84c0', '#94c4dc', '#fce4b4'], 0, 160);
    cloud(c, 420, 36, 1.1, ['#c0b8d0', '#f8ecec', '#fffdf6'], 6);
    for (const [x, w, h, col] of [[252, 22, 70, '#c88c6c'], [276, 18, 108, '#d8b08c'], [298, 26, 86, '#a86c64'], [328, 16, 128, '#c8a494'], [348, 24, 62, '#d89c74']]) {
      rect(c, col, x, 160 - h, w, h); rect(c, '#f4dcb4', x, 160 - h, 3, h);
      for (let y = 166 - h; y < 154; y += 8) for (let i = x + 5; i < x + w - 3; i += 6) rect(c, '#fff0b0', i, y, 3, 4);
      if (h > 100) poly(c, col, [[x + 3, 160 - h], [x + w / 2, 144 - h], [x + w - 3, 160 - h]]);
    }
    poly(c, '#6c7ca4', curve([[370, 160], [406, 122], [422, 116], [438, 122], [476, 160]])); poly(c, '#f8f4f4', [[406, 123], [422, 116], [438, 123], [430, 128], [423, 123], [415, 130]]);
    for (let x = 376; x < 480; x += 22) { rect(c, '#8c4c48', x, 142, 20, 18); poly(c, '#3c3454', [[x - 3, 143], [x + 10, 133], [x + 23, 143]]); }
    for (const x of [392, 462]) { rect(c, '#6c3c44', x, 88, 7, 56); rect(c, '#2c2434', x - 1, 88, 9, 4); }
    wash(c, ['#7cc0cc', '#2c7ca0', '#144c74'], 160, H);
    rect(c, '#8c7c84', 240, 160, 130, 17); rect(c, '#c8b8b4', 240, 160, 130, 3); for (let x = 246; x < 368; x += 14) rect(c, '#5c4c5c', x, 164, 2, 13);
    for (const x of [262, 344]) { stroke(c, '#3c3448', [[x, 176], [x, 110]], 3); stroke(c, '#3c3448', [[x - 6, 116], [x + 44, 116]], 3); stroke(c, '#3c3448', [[x, 110], [x + 40, 116]], 1); stroke(c, '#3c3448', [[x + 34, 116], [x + 34, 140]], 1); rect(c, '#b86c3c', x + 27, 140, 14, 11); }
    c.restore();
    stroke(c, '#1c0c1c', [[262, -2], [222, H + 2]], 7); stroke(c, '#f4dca0', [[262, -2], [222, H + 2]], 3);
  }));
  const sea = A.live((c, f) => {
    for (let i = 0; i < 46; i++) { const r = rnd(i + 50), d = r(), x = 250 + ((r() * 240 + f * (0.3 + d)) % 240); if ((f + i * 3) % 20 < 14 && x > 262 - (d * 90 + 30) * 0.15) rect(c, i % 2 ? '#d4f4f4' : '#64b0cc', x, 180 + d * 60, 4 + d * 12, 1); }
  });
  const liner = A.image(A.bake('c22_after_ship', 150, 60, c => {
    for (const x of [58, 82]) { rect(c, '#c84c3c', x, 8, 14, 24); rect(c, '#1c1820', x, 6, 14, 7); }
    rect(c, '#f4ecdc', 34, 28, 86, 14); for (let x = 40; x < 116; x += 8) rect(c, '#2c3454', x, 32, 4, 5);
    poly(c, '#202438', [[4, 40], [146, 40], [130, 56], [18, 56]]); onto(c, () => rect(c, '#a8343c', 0, 50, 150, 8));
    for (let x = 28; x < 124; x += 10) rect(c, '#ffd070', x, 44, 3, 3);
  }, { outline: true }), 320, 152);
  const smoke = A.live((c, f) => {
    plume(c, f, 24, 106, { kind: 'city', h: 84, r0: 4, r1: 15, wind: 46, n: 17, life: 125, seed: 1, reach: 0.18, heat: 0.6, light: [0.3, -0.9], cols: ['#25222c', '#3c3944', '#5c5a66', '#8c8c98'] });
    plume(c, f + 48, 206, 116, { kind: 'city', h: 66, r0: 3, r1: 11, wind: 34, n: 15, life: 125, seed: 2, reach: 0.18, heat: 0.6, light: [0.3, -0.9], cols: ['#25222c', '#3c3944', '#5c5a66', '#8c8c98'] });
    thread(c, f, 98, 186, { h: 50, w: 3, wind: 14, sway: 5, seed: 3, alpha: 0.7, cols: ['#54505c', '#807c88', '#b0acb0'] }); thread(c, f, 168, 192, { h: 40, w: 3, wind: 12, sway: 4, seed: 6, alpha: 0.7, cols: ['#54505c', '#807c88', '#b0acb0'] });
    for (const [x, y, i] of [[30, 120, 0], [76, 132, 1], [206, 128, 2]]) for (let k = 0; k < 5; k++) if ((f + k * 3 + i) % 8 < 5) rect(c, k % 2 ? '#ff9038' : '#c84420', x + k * 2 - 4, y + (k * 5) % 4, 2, 1);      // embers under the broken roofs
    for (const [x, p] of [[396, 0], [466, 6]]) plume(c, f + p * 6, x, 88, { h: 58, r0: 3, r1: 14, wind: 44, n: 17, life: 84, seed: p, cols: ['#9c90ac', '#c8bccc', '#ece4e8', '#ffffff'] });
    for (const fx of [89, 65]) plume(c, f + fx, liner.x + fx, liner.y + 7, { kind: 'funnel', h: 26, r0: 2.6, r1: 10, wind: -74, n: 14, life: 70, seed: fx, cols: ['#443c50', '#6c6478', '#a49ca8', '#dcd4d4'] });
  });
  // (the sea's glitter is painted under the ship)
  // the second picture: the marchers
  const march = A.image(A.bake('c22_march_bg', W, H, c => {
    wash(c, ['#3c3468', '#a85478', '#f48c58', '#ffd484'], 0, 140);
    oval(c, '#fff0b8', 240, 136, 46, 46); oval(c, '#fffbe4', 240, 136, 32, 32);
    const soft = ['#7c3c6c', '#d0687c', '#ffb48c'];
    cloud(c, 80, 40, 1.3, soft, 2); cloud(c, 400, 52, 1.4, soft, 11);
    for (let x = -6; x < 480; x += 26) if (Math.abs(x - 228) > 70) { const h = 20 + (x * 13 % 26 + 26) % 26; rect(c, '#6c3858', x, 144 - h, 24, h); if (x % 4) { oval(c, '#6c3858', x + 12, 144 - h, 9, 8); } else { rect(c, '#6c3858', x + 9, 122 - h, 4, 22); poly(c, '#6c3858', [[x + 8, 123 - h], [x + 11, 112 - h], [x + 14, 123 - h]]); } for (let i = x + 5; i < x + 20; i += 8) rect(c, '#ffc878', i, 150 - h, 3, 5); }
    wash(c, ['#b4685c', '#6c3c48', '#2c1c30'], 142, H);
    for (let i = -6; i <= 6; i++) stroke(c, '#8c4c50', [[240 + i * 9, 143], [240 + i * 90, H]], 1);
  }), 0, 0).setAlpha(0);
  const crowd = A.live((c, f) => {
    if (!march.alpha) return;
    const coats = ['#f4eee0', '#4c4468', '#a84c54', '#2c5c58', '#e8d8bc', '#241c34'];
    for (let row = 0; row < 6; row++) {
      const s = 0.34 + row * 0.17, y = 156 + row * row * 2.2 + row * 7, n = 16 - row;
      for (let i = 0; i < n; i++) {
        const x = 240 + (i - (n - 1) / 2) * 34 * s * 1.25 + ((i * 7 + row * 5) % 9 - 4), bob = (Math.floor(f / 3) + i + row) % 2 * 1.5 * s;
        if ((i + row * 3) % 5 === 0) {          // banners over their heads
          const top = y - 62 * s, w = Math.sin(f / 3 + i + row) * 3 * s;
          stroke(c, '#3c2430', [[x + 6 * s, y - 10 * s], [x + 6 * s, top]], 2);
          poly(c, ['#2c7c4c', '#f4ecd8', '#c8483c'][(i + row) % 3], [[x + 7 * s, top], [x + 32 * s, top + w], [x + 32 * s, top + 16 * s + w], [x + 7 * s, top + 16 * s]]);
          oval(c, ['#f4f0e4', '#c8762c', '#f4f0e4'][(i + row) % 3], x + 19 * s, top + 8 * s + w * 0.5, 4 * s, 4 * s);
        }
        person(c, x, y - bob, s * 1.25, coats[(i * 5 + row) % 6], ['fez', 'scarf', 'flat', 'fez'][(i + row * 2) % 4], coats[(i * 5 + row + 1) % 6], ['#c48a64', '#a86c48', '#d8a47c'][(i + row) % 3]);
      }
    }
  });
  const leaders = [A.image(gandhi(A, 0), -14, 72), A.image(hamida(A, 0, 0), 150, 72), A.image(zaghlul(A, 0), 314, 72)];
  leaders.forEach(o => o.setAlpha(0));
  let cut = null;
  return {
    tick(t, say) {
      liner.x = 300 + t * 0.005; liner.y = 156 + Math.sin(t / 800);
      if (say.line >= 1 && cut === null) cut = t;
      if (cut === null) { zoomTo(A, 1.1 - 0.08 * ease(t / 8000), 250, 130); return; }
      const a = ease((t - cut) / 900);
      march.setAlpha(a); crowd.setAlpha(a); smoke.setAlpha(1 - a); sea.setAlpha(1 - a); liner.setAlpha(1 - a);
      const blink = k => talkFace(t, false, k)[1];
      const rise = k => 80 * (1 - ease((t - cut - 500 - k * 350) / 700)), bob = k => Math.sin(t / 420 + k * 2) * 1.6;
      leaders[0].setTexture(gandhi(A, blink(1))).setPosition(-8, 72 + rise(0) + bob(0)).setAlpha(ease((t - cut - 500) / 500));
      leaders[1].setTexture(hamida(A, blink(3), Math.floor(t / 400) % 2)).setPosition(150, 68 + rise(1) + bob(1)).setAlpha(ease((t - cut - 850) / 500));
      leaders[2].setTexture(zaghlul(A, blink(5))).setPosition(308, 72 + rise(2) + bob(2)).setAlpha(ease((t - cut - 1200) / 500));
      zoomTo(A, 1 + 0.08 * ease((t - cut) / 8000), 240, 140);
    }
  };
}

// ---------------------------------------------------------------- ending 2: the Nile

// A felucca with its tall slanting sail.
function felucca(A) {
  return A.bake('c22_felucca', 120, 130, c => {
    stroke(c, '#2c1c28', [[60, 114], [58, 40]], 4, 2);
    poly(c, '#d8d4e4', curve([[30, 8], [58, 40], [84, 76], [98, 106], [62, 104], [40, 108], [44, 70]], true, 4));
    onto(c, () => { poly(c, '#a8a4c4', [[30, 8], [66, 56], [72, 108], [100, 108], [90, 70]]); for (let i = 0; i < 4; i++) stroke(c, '#b8b4d0', [[42, 40 + i * 18], [62 + i * 10, 44 + i * 18]], 1); });
    stroke(c, '#4c3040', [[24, 2], [66, 50]], 3); stroke(c, '#4c3040', [[40, 108], [100, 108]], 2);
    poly(c, '#3c2434', curve([[6, 108], [24, 112], [90, 112], [114, 104], [100, 124], [30, 124]], true, 3));
    onto(c, () => rect(c, '#8c5c54', 0, 113, 120, 2));
    oval(c, '#1c1428', 100, 98, 4, 4); poly(c, '#1c1428', [[94, 112], [96, 101], [105, 101], [108, 112]]);
  }, { outline: '#120c24' });
}

function nile(A) {
  A.image(A.bake('c22_nile_bg', W, H, c => {
    wash(c, ['#060a26', '#1c1c54', '#44346c', '#84507c', '#d08474'], 0, 146);
    const r = rnd(31);
    for (let i = 0; i < 180; i++) rect(c, r() > 0.8 ? '#fff4d0' : '#9c9cdc', r() * W, r() * r() * 120, r() > 0.94 ? 2 : 1, 1);
    oval(c, '#f8f0d0', 66, 44, 18, 18); oval(c, '#1c1c54', 75, 39, 15, 15);
    // the pyramids on the desert's edge
    for (const [x, w, h] of [[88, 46, 44], [140, 36, 34], [176, 22, 20]]) { poly(c, '#4c2c54', [[x - w, 146], [x, 146 - h], [x + w, 146]]); poly(c, '#6c4068', [[x - w, 146], [x, 146 - h], [x - w * 0.15, 146]]); }
    poly(c, '#34204c', curve([[-10, 146], [60, 138], [130, 144], [220, 138], [300, 144], [490, 136], [490, 152], [-10, 152]]));
    // old Cairo: domes and minarets
    for (let x = 268; x < 490; x += 19) { const h = 10 + (x * 11) % 15; rect(c, '#241840', x, 146 - h, 18, h); if (x % 3 === 0) oval(c, '#241840', x + 9, 146 - h, 8, 8); else { for (let i = x; i < x + 16; i += 5) rect(c, '#241840', i, 143 - h, 3, 3); } rect(c, '#ffc870', x + 4, 150 - h, 2, 3); if (x % 4) rect(c, '#ffc870', x + 11, 150 - h, 2, 3); }
    for (const [x, h] of [[296, 62], [382, 48], [448, 70]]) { rect(c, '#241840', x, 146 - h, 6, h); rect(c, '#241840', x - 3, 146 - h * 0.66, 12, 3); rect(c, '#241840', x - 2, 146 - h, 10, 3); oval(c, '#241840', x + 3, 142 - h, 4, 6); rect(c, '#ffc870', x + 2, 134 - h, 1, 4); }
    oval(c, '#241840', 416, 126, 22, 24); rect(c, '#241840', 392, 126, 48, 22); rect(c, '#ffc870', 415, 96, 1, 8);
    wash(c, ['#8c5478', '#3c3068', '#121440'], 150, H);
    for (let i = 0; i < 20; i++) rect(c, i % 2 ? '#e8e0c0' : '#a8a0c8', 66 - 16 + Math.sin(i * 1.7) * 7, 154 + i * 3, 30 - i + (i % 3) * 3, 1);
  }));
  A.live((c, f) => glints(c, f, 154, 216, ['#c090a8', '#5c5498', '#f0b88c'], 41, 80));
  const boats = [A.image(felucca(A), 96, 98).setScale(0.55), A.image(felucca(A), 300, 72)];
  A.live((c, f) => {
    boats.forEach(b => { for (let i = 0; i < 9; i++) rect(c, '#9c8cc8', b.x + (8 - i * 7) * b.sx - (f % 3), b.y + (126 + (i + f) % 3) * b.sy, 9 * b.sx, 1); });
  });
  const CX = 240, CY = 72;
  let now = 0;
  A.live((c, f) => {
    riftTear(c, f, CX, CY, 1 - ease((now - 1100) / 1500));
    const k = (now - 2500) / 1400;          // the burst it leaves behind
    if (k > 0 && k < 1) for (let i = 0; i < 34; i++) {
      const a = i * 2.4, R = 8 + k * (60 + (i * 37) % 120), s = (1 - k) * (2 + (i % 3) * 2);
      const x = CX + Math.cos(a) * R * 1.3, y = CY + Math.sin(a) * R * 0.8 + k * k * 30;
      poly(c, i % 3 ? '#c8a8ff' : '#fff4c0', [[x, y - s], [x + s * 0.7, y], [x, y + s], [x - s * 0.7, y]]);
    }
  });
  A.image(A.bake('c22_nile_near', W, H, c => {
    // the dark bank, with reeds and two tall palms
    poly(c, '#2c1c38', curve([[-10, 204], [70, 198], [170, 208], [260, 202], [360, 210], [430, 198], [490, 200]]).concat([[490, H], [-10, H]]));
    onto(c, () => { const r = rnd(7); for (let i = 0; i < 200; i++) rect(c, r() > 0.5 ? '#4c3454' : '#180e24', r() * W, 200 + r() * 70, 2 + r() * 5, 1); });
    stroke(c, '#8c6c8c', curve([[-10, 204], [70, 198], [170, 208], [260, 202], [360, 210], [430, 198], [490, 200]]), 2);
    const palm = (x, y, top, lean) => {
      stroke(c, '#241630', curve([[x, y], [x + lean * 0.4, (y + top) / 2], [x + lean, top]]), 13, 7);
      for (let k = 0.08; k < 1; k += 0.08) { const px = x + lean * k * k * 0.9, py = y + (top - y) * k; stroke(c, '#543c5c', [[px - 6, py], [px + 4, py - 2]], 2); }
      const X = x + lean;
      for (const [dx, dy] of [[-56, 22], [-48, -8], [-20, -28], [20, -30], [50, -10], [54, 24], [-8, 30]]) {
        const pts = curve([[X, top], [X + dx * 0.55, top + dy - 8], [X + dx, top + dy + 6]]);
        stroke(c, '#1c2c3c', pts, 9, 1); stroke(c, '#34545c', pts.map(([a, b]) => [a, b - 2]), 3, 1);
        for (let i = 3; i < pts.length - 1; i += 2) stroke(c, '#1c2c3c', [pts[i], [pts[i][0] + Math.sign(dx) * 2, pts[i][1] + 11 - i * 0.5]], 2, 1);
      }
      for (const [dx, dy] of [[-5, 7], [4, 9], [0, 3]]) oval(c, '#7c3c40', X + dx, top + dy, 4, 5);
    };
    palm(30, 214, 96, 18); palm(456, 210, 112, -22);
    for (let i = 0; i < 90; i++) {
      const x = (i < 45 ? 4 + (i * 17) % 84 : 392 + (i * 19) % 86), h = 14 + (i * 7) % 22, y = 206 + (i * 5) % 16;
      stroke(c, i % 3 ? '#1c2030' : '#40485c', curve([[x, y], [x + (i % 5 - 2), y - h * 0.6], [x + (i % 7 - 3) * 2, y - h]]), 2, 1);
      if (i % 6 === 0) oval(c, '#7c5c6c', x + (i % 7 - 3) * 2, y - h, 2, 5);
    }
  }, { outline: '#100a1c' }));
  const party = heroParty(A, { light: '#f0d8c0' });
  let burst = false;
  return {
    tick(t) {
      now = t;
      boats[0].setPosition(132 + t * 0.002, 102 + Math.sin(t / 900));
      boats[1].setPosition(210 - t * 0.002, 56 + Math.sin(t / 700 + 2) * 1.5);
      party.tick(t);
      if (!burst && t > 2500) { burst = true; A.scene.cameras.main.flash(420, 201, 184, 255); A.scene.cameras.main.shake(500, 0.008); }
      zoomTo(A, 1 + 0.12 * ease(t / 7000), 240, 110);
    }
  };
}

// ---------------------------------------------------------------- the opening over its Blender pixel art (tools/blender_cutscene/rift/ch22.py)

const slide = (from, to, k) => Math.round(from + (to - from) * k);
// Milliseconds since the caption box came up (-1 before): people walk in then, so it always hides their hands.
const onCaption = () => { let at = 0; return (t, say) => { if (!at && (say.talking || t > 4000)) at = t; return at ? t - at : -1; }; };
// Shows one picture of several and hides the rest.
const only = (all, one, t) => { for (const r of all) r.setVisible(r === one); one.show(beatOf(t)); };

function sarajevoFilm(A) {
  const fleet = reel(A, 'c22_fleet'), street = reel(A, 'c22_sarajevo'), shot = reel(A, 'c22_sarajevonear'), all = [fleet, street, shot], CUT = 4200, NEWS = 3600;
  const boy = A.image(newsboy(A, [0, 0, 0], true), -190, 62).setVisible(false);
  let since = 0;
  return {
    tick(t, say) {
      if (say.line > 0 && !since) since = t || 1;
      if (!since) { only(all, t < CUT ? fleet : street, t < CUT ? t : t - CUT); return; }      // the warships, then the car on the quay
      const u = t - since;
      only(all, shot, u);
      boy.setVisible(u > NEWS).setTexture(newsboy(A, [0, ...talkFace(t, false, 2).slice(1)], true)).setPosition(slide(-190, 8, ease((u - NEWS) / 700)), 62);
    }
  };
}

function mobilizeFilm(A) {
  const east = reel(A, 'c22_depot'), west = reel(A, 'c22_march'), all = [east, west], CUT = 5200;
  const fritz = A.image(german(A, 0), 490, 68).setVisible(false), henri = A.image(french(A, 0), -190, 68).setVisible(false);
  const up = onCaption();
  return {
    tick(t, say) {
      const u = up(t, say), second = u >= CUT;      // one power mobilizes, then another
      only(all, second ? west : east, t);
      fritz.setVisible(u >= 0 && !second).setTexture(german(A, talkFace(t, false, 1)[1])).setPosition(slide(490, 304, ease(u / 900)), Math.round(70 + Math.sin(t / 900)));
      henri.setVisible(second).setTexture(french(A, talkFace(t, false, 4)[1])).setPosition(slide(490, 304, ease((u - CUT - 300) / 900)), Math.round(70 + Math.sin(t / 900 + 2)));
    }
  };
}

function trenchFilm(A) {
  const dug = reel(A, 'c22_trench'), field = reel(A, 'c22_front'), all = [dug, field], CUT = 4600;
  const sarge = A.image(sergeant(A, 0), -190, 74).setVisible(false).setTint(0xd4dce0, 0xf4f0e4, 0xa4acb4, 0xc8c8c4);      // grey rain light
  const west = A.image(tirailleur(A, 0), 490, 74).setVisible(false).setTint(0xfff0e0, 0xd8d0e8, 0xd4c0c8, 0xa8a4c8);      // evening
  const rain = A.live((c, f) => {
    const r = rnd(23);
    for (let i = 0; i < 110; i++) { const v = 9 + r() * 5, x = (r() * 520 - f * 1.5 + 52000) % 520 - 20, y = (r() * 300 + f * v) % 300 - 15; rect(c, i % 3 ? 'rgba(200,212,220,.35)' : 'rgba(228,236,240,.55)', x, y, 1, i % 3 ? 5 : 8); }
  });
  const rift = riftOver(A, 'c22_frontrift', 0xd0bcf0), up = onCaption();
  rift.back.setVisible(false);
  let since = 0;
  return {
    tick(t, say) {
      if (say.line > 0 && !since) { since = t || 1; for (const o of [dug, field, sarge, west, rain]) o.setVisible(false); }
      if (since) { rift.tick(t - since); return; }
      const u = up(t, say), out = u >= CUT;      // the trench in the rain, then the ground between the armies at dusk
      only(all, out ? field : dug, t);
      rain.setVisible(!out); sarge.setVisible(u >= 0 && !out); west.setVisible(out);
      sarge.setTexture(sergeant(A, talkFace(t, false, 1)[1])).setPosition(slide(-190, -4, ease(u / 900)), Math.round(76 + Math.sin(t / 900)));
      west.setTexture(tirailleur(A, talkFace(t, false, 4)[1])).setPosition(slide(490, 304, ease((u - CUT - 300) / 900)), Math.round(76 + Math.sin(t / 900 + 2)));
    }
  };
}

export default {
  sarajevo: withReels(['c22_fleet', 'c22_sarajevo', 'c22_sarajevonear'], sarajevoFilm, sarajevo),
  mobilize: withReels(['c22_depot', 'c22_march'], mobilizeFilm, mobilize),
  trench: withReels(['c22_trench', 'c22_front', 'c22_frontrift', 'c16_sparks'], trenchFilm, trench),
  shaken, nile
};

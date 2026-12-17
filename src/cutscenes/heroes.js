// The four heroes, about four heads tall, for any chapter's cutscenes: from
// behind, or turned to the side with their faces showing. Every limb is its own outlined piece, and the cloth moves as a
// wave running down from the shoulders: the top stays put and the width stays
// the same, only the lower part swings.

import { rect, poly, oval, blob, curve, stroke, onto, outline } from '../core/anime.js';
import { castTone, paintedSkin } from '../core/skin.js';
import { fuse, hand as drawHand } from './limbs.js';

export const HERO_W = 96, HERO_H = 120, HERO_FRAMES = 8;
export const HERO_FOOT = 113;   // where the boots touch the ground
const CX = 48, INK = '#1c1026';

// One outlined piece laid over what is already there.
export function part(c, paint, line = INK) {
  const k = document.createElement('canvas');
  k.width = HERO_W; k.height = HERO_H;
  const p = k.getContext('2d', { willReadFrequently: true });
  paint(p);
  outline(p, HERO_W, HERO_H, line);
  c.drawImage(k, 0, 0);
}

// A hanging cloth. y0..y1, half width w0 at the top and w1 at the hem.
// phase runs 0..2PI over one loop, wind is how far the hem is carried sideways.
export function cloth(c, { y0, y1, w0, w1, wind, phase, base, dark, light, hem, trim, folds = 3, waist = 0 }) {
  const N = 12, at = (u, k) => {                    // u: -1 left edge .. 1 right edge, k: 0 top .. 1 hem
    const swing = wind * Math.pow(k, 1.6) + Math.sin(phase - k * 4 + u * 0.7) * 3.2 * k;
    const lift = Math.sin(phase - 4 + u * 2.6) * 2.4 * k * k - Math.abs(wind) * 0.25 * k * k * (u * Math.sign(wind) > 0 ? 1 : 0);
    const pinch = waist * Math.sin(Math.PI * Math.min(1, k / 0.66));
    return [CX + u * (w0 + (w1 - w0) * k - pinch) + swing, y0 + (y1 - y0) * k + lift];
  };
  const side = u => Array.from({ length: N + 1 }, (_, i) => at(u, i / N));
  const bottom = Array.from({ length: N + 1 }, (_, i) => at(-1 + 2 * i / N, 1));
  poly(c, base, [...side(-1), ...bottom, ...side(1).reverse()]);
  onto(c, () => {
    for (let f = 0; f < folds; f++) {               // folds that travel with the cloth
      const u = -0.55 + f * (1.1 / Math.max(1, folds - 1)) + Math.sin(phase + f * 2) * 0.06;
      const line = v => Array.from({ length: N - 2 }, (_, i) => at(v, (i + 3) / N));
      poly(c, dark, [...line(u), ...line(u + 0.24).reverse()]);
      stroke(c, light, line(u - 0.05), 1);
    }
    if (hem) stroke(c, hem, bottom.map(([x, y]) => [x, y - 3]), 3);
    if (trim) stroke(c, trim, bottom.map(([x, y]) => [x, y - 6]), 1);
  });
}

// A leg with a thigh, a knee and a boot whose toe points where the hero looks.
export function leg(c, dir, hip, knee, foot, col, hi, boot, cuff) {
  part(c, p => {
    stroke(p, col, [[CX + hip, 74], [CX + knee, 91]], 10, 7);
    stroke(p, col, [[CX + knee, 91], [CX + foot, 104]], 7, 5);
    onto(p, () => stroke(p, hi, [[CX + hip + dir * 2, 76], [CX + knee + dir * 2, 91], [CX + foot + dir, 102]], 2, 1));
  });
  part(c, p => {
    const x = CX + foot;
    blob(p, boot, [[x - dir * 5, 100], [x + dir * 3, 100], [x + dir * 4, 107], [x + dir * 9, 109], [x + dir * 9, 112], [x - dir * 5, 112]]);
    onto(p, () => stroke(p, cuff, [[x - 6, 101], [x + 6, 101]], 2));
  });
}

// Shoulders that slope, a waist that draws in, then the hips.
export function torso(c, col, shade, dir) {
  part(c, p => {
    poly(p, col, [[CX - 5, 41], [CX + 5, 41], [CX + 14, 47], [CX + 9, 66], [CX + 11, 78], [CX - 11, 78], [CX - 9, 66], [CX - 14, 47]]);
    onto(p, () => poly(p, shade, [[CX - dir * 2, 40], [CX - dir * 16, 44], [CX - dir * 16, 80], [CX - dir * 4, 80]]));
  });
}

// Upper arm and forearm with a bend at the elbow, a cuff and a hand with a thumb.
export function arm(c, s, col, hi, glove, hand = [20, 76], elbow = [19, 62], cuff) {
  const k = document.createElement('canvas'); k.width = HERO_W; k.height = HERO_H;
  const p = k.getContext('2d', { willReadFrequently: true });
  stroke(p, col, [[CX + s * 11, 49], [CX + s * elbow[0], elbow[1]]], 9, 6);
  stroke(p, col, [[CX + s * elbow[0], elbow[1]], [CX + s * hand[0], hand[1] - 3]], 6, 5);
  oval(p, col, CX + s * 11, 49, 5, 5); oval(p, col, CX + s * elbow[0], elbow[1], 3.4, 3.4);
  onto(p, () => stroke(p, hi, [[CX + s * 13, 46], [CX + s * (elbow[0] + 1), elbow[1] - 2]], 2, 1));
  outline(p, HERO_W, HERO_H, INK);
  fuse(p, c, CX + s * 11, 49);          // the sleeve grows out of the shoulder
  c.drawImage(k, 0, 0);
  drawHand(c, CX + s * hand[0], hand[1] + 1, s, 'fist', paintedSkin(glove, inTone));
  if (cuff) part(c, q => rect(q, cuff, CX + s * hand[0] - 3, hand[1] - 5, 7, 3));
}

// The face, turned three quarters toward what the hero is watching: brow, eye,
// nose, mouth, chin and ear. The hair, hood or helmet goes on around it.
export function face(c, dir, { skin, shade, iris = '#3a2418', brow = '#3a2014', lip = '#a0483c', lash = false }) {
  const X = v => CX + dir * v, L = (v, w) => dir > 0 ? CX + v : CX - v - w;
  const P = pts => pts.map(([a, b]) => [X(a), b]);
  skin = paintedSkin(skin, inTone); shade = paintedSkin(shade, inTone);
  if (inTone) iris = '#3a2014';
  part(c, p => {
    blob(p, skin, P([[-5, 18], [3, 14], [11, 17], [13, 23], [13, 26], [17, 31], [13, 33], [14, 35], [12, 36], [11, 40], [6, 42], [-2, 38], [-7, 28]]));
    onto(p, () => {
      poly(p, shade, P([[-12, 34], [2, 37], [9, 40], [14, 39], [12, 46], [-12, 46]]));
      rect(p, shade, L(13, 4), 31, 4, 2);
      p.globalAlpha = 0.45; oval(p, '#e8705c', X(8), 32, 3, 1.8); p.globalAlpha = 1;
    });
    // eye: white, coloured iris, a catch of light, heavy upper lid
    rect(p, '#fff6ea', L(6, 6), 25, 6, 4);
    rect(p, iris, L(8, 3), 25, 3, 4); rect(p, '#120a10', L(9, 2), 26, 2, 2); rect(p, '#ffffff', L(9, 1), 25, 1, 1);
    stroke(p, INK, P([[5, 25], [8, 24], [12, 25]]), 1);
    if (lash) rect(p, INK, L(4, 2), 24, 2, 1);
    stroke(p, brow, P([[5, 22], [9, 20], [13, 22]]), 2);
    stroke(p, lip, P([[10, 36], [13, 35]]), 1);
    // ear
    oval(p, skin, X(-3), 28, 3, 4.5); rect(p, shade, L(-4, 2), 27, 2, 3);
  });
}

export function neck(c, skin, shade) { skin = paintedSkin(skin, inTone); shade = paintedSkin(shade, inTone); part(c, p => { rect(p, skin, CX - 4, 34, 9, 10); rect(p, shade, CX - 4, 38, 9, 3); }); }

const PAINT = {
  knight(c, dir, ph) {
    const wind = dir * 9;
    leg(c, dir, -dir * 6, -dir * 11, -dir * 14, '#4a5474', '#7884a8', '#2e3048', '#a8b4d0');   // braced wide
    leg(c, dir, dir * 6, dir * 11, dir * 13, '#565f82', '#8c98bc', '#383a54', '#a8b4d0');
    torso(c, '#76809e', '#545c7a', dir);
    part(c, p => { rect(p, '#6a3c24', CX - 10, 67, 20, 4); rect(p, '#ffd75e', CX - 2, 67, 5, 4); });
    // sword held low on the outer side
    part(c, p => {
      const x = CX - dir * 23;
      stroke(p, '#dce6f8', [[x, 80], [x - dir * 6, 111]], 4, 2);
      stroke(p, '#c8922c', [[x - 5, 78], [x + 5, 82]], 3); stroke(p, '#6a3c20', [[x, 79], [x + dir * 2, 71]], 3);
    });
    arm(c, -dir, '#8a96b4', '#c4d0ea', '#4a5474', [22, 76], [20, 62], '#a8b4d0');
    arm(c, dir, '#8a96b4', '#c4d0ea', '#4a5474', [24, 68], [21, 60], '#a8b4d0');
    part(c, p => cloth(p, { y0: 46, y1: 92, w0: 10, w1: 15, waist: 2, wind, phase: ph, base: '#c02c40', dark: '#8a1830', light: '#ee5a62', hem: '#e8b84a' }));
    part(c, p => {       // shield on the near arm
      const x = CX + dir * 26;
      oval(p, '#c8922c', x, 68, 10, 14); oval(p, '#2c4a8a', x, 68, 7, 11);
      rect(p, '#ffd75e', x - 1, 59, 3, 18); rect(p, '#ffd75e', x - 5, 65, 11, 3);
    });
    for (const s of [-1, 1]) part(c, p => { oval(p, '#a8b4d0', CX + s * 14, 47, 8, 7); onto(p, () => { rect(p, '#e4ecfc', CX + s * 14 - 4, 41, 6, 3); rect(p, '#6a7494', CX + s * 14 - 8, 50, 17, 5); }); });
    neck(c, '#e8b088', '#c08460');
    face(c, dir, { skin: '#eeb890', shade: '#c88a66', iris: '#3a5c8c', brow: '#5a3018' });
    part(c, p => {       // helmet: crown, neck guard and cheek piece, open at the face
      const X = v => CX + dir * v, P = pts => pts.map(([a, b]) => [X(a), b]);
      blob(p, '#a8b4d0', P([[-13, 34], [-14, 20], [-7, 11], [3, 9], [12, 13], [15, 21], [8, 19], [2, 21], [0, 24], [-7, 25], [-6, 34], [-3, 41], [-11, 39]]));
      onto(p, () => {
        stroke(p, '#dce6f8', P([[-8, 14], [1, 11], [9, 14]]), 3, 2);
        poly(p, '#6a7494', P([[-16, 8], [-8, 16], [-9, 44], [-18, 44]]));
        stroke(p, '#c8922c', P([[15, 19], [6, 18], [0, 22], [-8, 24]]), 2);
      });
    });
    part(c, p => {       // red plume, streaming the way the wind goes
      const pt = k => [CX + Math.sign(wind) * k * 20, 13 - Math.sin(k * 2.6) * 7 + k * 8 + Math.sin(ph - k * 4) * 3 * k];
      stroke(p, '#e83c48', [0, 0.25, 0.5, 0.75, 1].map(pt), 8, 2);
      onto(p, () => stroke(p, '#ff8a80', [0, 0.3, 0.6].map(k => [pt(k)[0], pt(k)[1] - 2]), 2, 1));
    });
  },

  archer(c, dir, ph) {
    const wind = dir * 8;
    leg(c, dir, -dir * 5, -dir * 7, -dir * 9, '#5c3e2c', '#86624a', '#342018', '#9a6434');    // weight back
    leg(c, dir, dir * 5, dir * 12, dir * 15, '#6a4a34', '#94704c', '#3a2620', '#9a6434');     // one foot forward
    c.save(); c.translate(dir * 2, 0);      // leaning in to look
    torso(c, '#2e7a48', '#1c5434', dir);
    part(c, p => {       // belt and the flared skirt of the tunic
      poly(p, '#2e7a48', [[CX - 10, 70], [CX + 10, 70], [CX + 14, 85], [CX - 13, 83]]);
      rect(p, '#8a5a30', CX - 10, 67, 20, 5); rect(p, '#ffd75e', CX - 2, 67, 5, 5);
    });
    arm(c, -dir, '#3c8c54', '#66b478', '#6a4a34', [17, 74], [20, 61], '#8a5a30');
    part(c, p => cloth(p, { y0: 46, y1: 76, w0: 10, w1: 13, waist: 1, wind, phase: ph, base: '#24683c', dark: '#16482a', light: '#46985c', trim: '#8ac46a' }));
    part(c, p => {       // quiver across the back
      stroke(p, '#9a6434', [[CX - dir * 9, 76], [CX + dir * 7, 48]], 11);
      onto(p, () => { stroke(p, '#c08c50', [[CX - dir * 12, 74], [CX + dir * 4, 47]], 3); stroke(p, '#5a3420', [[CX - dir * 9 - 6, 70], [CX - dir * 9 + 7, 77]], 3); });
    });
    for (let i = 0; i < 3; i++) part(c, p => {
      const x = CX + dir * (8 + i * 4), y = 44 - i * 2;
      stroke(p, '#e8dcc0', [[x, y + 4], [x + dir * 4, y - 6]], 2);
      poly(p, i === 1 ? '#f4f0e0' : '#e83c48', [[x + dir * 4 - 3, y - 6], [x + dir * 5, y - 13], [x + dir * 4 + 3, y - 6]]);
    });
    arm(c, dir, '#3c8c54', '#66b478', '#6a4a34', [24, 66], [21, 60], '#8a5a30');
    part(c, p => {       // bow held out on the near side
      const x = CX + dir * 25;
      stroke(p, '#b07a3c', curve([[x - dir * 3, 36], [x + dir * 6, 50], [x, 68], [x + dir * 6, 84], [x - dir * 3, 98]]), 3);
      stroke(p, '#f0e8d0', [[x - dir * 3, 37], [x - dir * 3, 97]], 1);
    });
    drawHand(c, CX + dir * 26, 68, dir, 'fist', '#6a4a34');     // fingers closed round it
    neck(c, '#d89c70', '#a8704c');
    face(c, dir, { skin: '#dfa476', shade: '#ac7450', iris: '#3c7a44', brow: '#3a1c10' });
    part(c, p => {       // hood, drawn back far enough to frame the face, with a fringe under it
      const X = v => CX + dir * v, P = pts => pts.map(([a, b]) => [X(a), b]);
      blob(p, '#5a3018', P([[0, 17], [8, 15], [13, 21], [9, 20], [7, 23], [3, 19]]));
      blob(p, '#348450', P([[-12, 40], [-15, 24], [-11, 13], [0, 8], [10, 11], [16, 18], [8, 15], [1, 19], [-2, 24], [-7, 26], [-6, 34], [-1, 42], [-5, 46]]));
      onto(p, () => {
        poly(p, '#1c5232', P([[-18, 8], [-9, 20], [-10, 48], [-20, 48]]));
        stroke(p, '#66b478', P([[-8, 13], [1, 10], [10, 13]]), 2);
        stroke(p, '#8ac46a', P([[14, 17], [5, 16], [-1, 23], [-6, 27], [-4, 36]]), 1);
      });
    });
    c.restore();
  },

  mage(c, dir, ph) {
    const wind = dir * 7;
    leg(c, dir, -dir * 4, -dir * 6, -dir * 8, '#46246e', '#6a3ca0', '#3a2440', '#e8b84a');
    leg(c, dir, dir * 4, dir * 7, dir * 10, '#46246e', '#6a3ca0', '#3a2440', '#e8b84a');
    arm(c, -dir, '#6a3ca0', '#9a6cd0', '#e8b088', [18, 75], [18, 61], '#e8b84a');
    part(c, p => cloth(p, { y0: 46, y1: 104, w0: 12, w1: 18, waist: 4, wind: wind * 0.6, phase: ph, base: '#6a3ca0', dark: '#46246e', light: '#8c5cc8', hem: '#e8b84a', trim: '#e8b84a' }));
    part(c, p => cloth(p, { y0: 44, y1: 62, w0: 12, w1: 15, wind: wind * 0.7, phase: ph + 1.2, base: '#54308a', dark: '#3a1c66', light: '#7a4cb4', trim: '#e8b84a', folds: 2 }));
    part(c, p => { rect(p, '#8a2c54', CX - 9 + wind * 0.1, 68, 18, 4); rect(p, '#ffd75e', CX - 2 + wind * 0.1, 68, 4, 4); });   // sash
    arm(c, dir, '#7a48b4', '#a878dc', '#e8b088', [28, 66], [21, 59], '#e8b84a');
    part(c, p => {       // staff and its orb
      const x = CX + dir * 30;
      stroke(p, '#8a5a30', [[x, 34], [x - dir * 2, 112]], 3);
      oval(p, '#4ac8f0', x, 29, 7, 7); rect(p, '#e8fcff', x - 3, 25, 3, 3); rect(p, '#c8922c', x - 5, 36, 11, 3);
    });
    drawHand(c, CX + dir * 29, 66, dir, 'fist', paintedSkin('#e8b088', inTone));     // fingers closed round it
    neck(c, '#eeba94', '#c88a68');
    face(c, dir, { skin: '#f6c6a0', shade: '#d0906c', iris: '#6a3c9c', brow: '#7a3418', lip: '#c03c4c', lash: true });
    part(c, p => {       // long hair behind the ear, falling down the back
      cloth(p, { y0: 30, y1: 60, w0: 7, w1: 11, wind: wind * 0.8, phase: ph - 0.8, base: '#8a4428', dark: '#5e2a1a', light: '#b86838', folds: 3 });
    });
    part(c, p => {       // fringe and a lock in front of the ear
      const X = v => CX + dir * v, P = pts => pts.map(([a, b]) => [X(a), b]);
      blob(p, '#8a4428', P([[-12, 36], [-13, 20], [-4, 13], [8, 14], [14, 20], [8, 19], [6, 23], [2, 20], [0, 26], [1, 38], [-4, 34], [-7, 40]]));
      onto(p, () => stroke(p, '#b86838', P([[-9, 22], [-1, 17], [9, 18]]), 2, 1));
    });
    part(c, p => {       // wide brim
      oval(p, '#54308a', CX, 18, 22, 6);
      onto(p, () => { oval(p, '#6c40a4', CX, 18 - 2, 20, 3); });
    });
    part(c, p => {       // tall crown, its tip folded over
      const s = -dir, X = v => CX + s * v, w = Math.sin(ph) * 1.2, P = pts => pts.map(([u, v]) => [X(u), 18 + v]);
      poly(p, '#7a48b8', P([[-13, 0], [-10, -8], [-5, -15], [2, -17], [11, -14 + w], [19, -8 + w], [12, -9 + w], [8, -9], [10, -5], [13, 0], [6, 3], [-6, 3]]));
      onto(p, () => {
        poly(p, '#54308a', P([[6, -18], [22, -18], [22, 6], [8, 6], [7, -4], [4, -12]]));
        stroke(p, '#a074d8', P([[-9, -5], [-5, -12], [0, -15]]), 2, 1);
        poly(p, '#e8b84a', P([[-14, -5], [0, -3], [14, -5], [14, -1], [0, 1], [-14, -1]]));
        poly(p, '#b88430', P([[7, -4], [14, -5], [14, -1], [7, 0]]));
      });
    });
  },

  healer(c, dir, ph) {
    const wind = dir * 7;
    leg(c, dir, -dir * 4, -dir * 5, -dir * 6, '#c4bcd0', '#f2ecdc', '#6a4c38', '#e8b84a');
    leg(c, dir, dir * 4, dir * 6, dir * 8, '#c4bcd0', '#f2ecdc', '#6a4c38', '#e8b84a');
    arm(c, -dir, '#e8e0cc', '#fffaf0', '#e0a880', [16, 72], [18, 60], '#e8b84a');
    part(c, p => cloth(p, { y0: 46, y1: 105, w0: 12, w1: 17, waist: 4, wind: wind * 0.6, phase: ph, base: '#f2ecdc', dark: '#c4bcd0', light: '#fffdf4', hem: '#e8b84a' }));
    part(c, p => { rect(p, '#e8b84a', CX - 9 + wind * 0.1, 68, 18, 4); });   // girdle
    part(c, p => {       // the short mantle with its cross
      cloth(p, { y0: 43, y1: 64, w0: 12, w1: 15, wind: wind * 0.7, phase: ph + 1.2, base: '#fbf6ea', dark: '#d4ccdc', light: '#ffffff', hem: '#e8b84a', folds: 2 });
      onto(p, () => { const sx = Math.round(wind * 0.25); rect(p, '#d89c30', CX - 2 + sx, 47, 4, 14); rect(p, '#d89c30', CX - 6 + sx, 51, 12, 4); });
    });
    arm(c, dir, '#f2ecdc', '#ffffff', '#e0a880', [28, 66], [21, 59], '#e8b84a');
    part(c, p => {       // ringed staff
      const x = CX + dir * 30;
      stroke(p, '#c8922c', [[x, 32], [x - dir * 2, 112]], 3);
      oval(p, '#ffd75e', x, 24, 9, 9); oval(p, '#7a5a20', x, 24, 5, 5); oval(p, '#fff8c8', x, 24, 3, 3);
    });
    drawHand(c, CX + dir * 29, 66, dir, 'fist', paintedSkin('#e0a880', inTone));     // fingers closed round it
    neck(c, '#e8b48c', '#c08460');
    face(c, dir, { skin: '#f0bc92', shade: '#c88a66', iris: '#2c6c8c', brow: '#8a5a24', lip: '#b8485a', lash: true });
    part(c, p => {       // white hood with gold edge, fair hair showing
      const X = v => CX + dir * v, P = pts => pts.map(([a, b]) => [X(a), b]);
      blob(p, '#e8b850', P([[-1, 17], [7, 15], [13, 20], [8, 19], [5, 22], [2, 20], [1, 28], [3, 38], [-3, 34]]));
      blob(p, '#fbf6ea', P([[-13, 40], [-15, 24], [-10, 13], [1, 9], [11, 12], [15, 19], [8, 16], [1, 18], [-3, 23], [-8, 26], [-7, 35], [-2, 43], [-6, 46]]));
      onto(p, () => {
        poly(p, '#cfc6da', P([[-18, 8], [-10, 20], [-11, 48], [-20, 48]]));
        stroke(p, '#e8b84a', P([[14, 18], [5, 17], [-2, 22], [-7, 27], [-6, 37]]), 2);
      });
    });
  }
};

// ---------------------------------------------------------------- from behind

// Both legs seen from the back: heels toward us, feet a little apart.
function backLegs(c, spread, col, hi, boot, cuff) {
  for (const s of [-1, 1]) {
    part(c, p => {
      stroke(p, col, [[CX + s * 6, 74], [CX + s * (spread - 1), 91]], 10, 7);
      stroke(p, col, [[CX + s * (spread - 1), 91], [CX + s * spread, 104]], 7, 5);
      onto(p, () => stroke(p, hi, [[CX + s * 8, 76], [CX + s * (spread + 1), 91], [CX + s * (spread + 1), 101]], 2, 1));
    });
    part(c, p => {
      const x = CX + s * spread;
      blob(p, boot, [[x - 5, 100], [x + 5, 100], [x + 6, 110], [x + 3, 113], [x - 3, 113], [x - 6, 110]]);
      onto(p, () => { stroke(p, cuff, [[x - 6, 101], [x + 6, 101]], 2); rect(p, INK, x - 4, 110, 8, 1); });
    });
  }
}

function ears(c, skin, shade, y) {
  skin = paintedSkin(skin, inTone); shade = paintedSkin(shade, inTone);
  for (const s of [-1, 1]) part(c, p => { oval(p, skin, CX + s * 11, y, 3, 4); rect(p, shade, CX + s * 11 - 1, y - 1, 2, 3); });
}

// side: which way the rift is, for the light and the way the cloth is pulled.
const BACK = {
  knight(c, side, ph) {
    const wind = side * 6;
    backLegs(c, 13, '#545d80', '#8c98bc', '#343650', '#a8b4d0');
    torso(c, '#76809e', '#545c7a', side);
    part(c, p => { rect(p, '#6a3c24', CX - 10, 67, 20, 4); });
    part(c, p => {       // sword, point toward the sand
      const x = CX - 24;
      stroke(p, '#dce6f8', [[x, 80], [x - 5, 111]], 4, 2);
      stroke(p, '#c8922c', [[x - 5, 78], [x + 5, 82]], 3); stroke(p, '#6a3c20', [[x, 79], [x + 1, 71]], 3);
    });
    arm(c, -1, '#8a96b4', '#c4d0ea', '#4a5474', [23, 76], [20, 62], '#a8b4d0');
    arm(c, 1, '#8a96b4', '#c4d0ea', '#4a5474', [23, 68], [21, 60], '#a8b4d0');
    part(c, p => cloth(p, { y0: 46, y1: 92, w0: 10, w1: 16, waist: 2, wind, phase: ph, base: '#c02c40', dark: '#8a1830', light: '#ee5a62', hem: '#e8b84a' }));
    part(c, p => {       // shield
      const x = CX + 26;
      oval(p, '#c8922c', x, 68, 9, 14); oval(p, '#2c4a8a', x, 68, 6, 11);
      rect(p, '#ffd75e', x - 1, 59, 3, 18); rect(p, '#ffd75e', x - 4, 65, 9, 3);
    });
    for (const k of [-1, 1]) part(c, p => { oval(p, '#a8b4d0', CX + k * 13, 47, 8, 7); onto(p, () => { rect(p, '#e4ecfc', CX + k * 13 - 4, 41, 6, 3); rect(p, '#6a7494', CX + k * 13 - 8, 50, 17, 5); }); });
    neck(c, '#e8b088', '#c08460');
    ears(c, '#e8b088', '#c08460', 30);
    part(c, p => {       // back of the helmet and its flared neck guard
      blob(p, '#a8b4d0', [[CX - 11, 36], [CX - 12, 20], [CX - 7, 11], [CX, 9], [CX + 7, 11], [CX + 12, 20], [CX + 11, 36], [CX, 39]]);
      poly(p, '#8a96b4', [[CX - 11, 34], [CX + 11, 34], [CX + 14, 41], [CX - 14, 41]]);
      onto(p, () => { stroke(p, '#dce6f8', [[CX - 7, 30], [CX - 7, 17], [CX - 2, 12]], 3, 2); rect(p, '#c8922c', CX - 14, 33, 28, 2); rect(p, '#6a7494', CX - 1, 10, 3, 23); });
    });
    part(c, p => {       // red plume falling from the crest
      const pt = k => [CX + side * k * 18 + Math.sin(ph - k * 4) * 2 * k, 10 - Math.sin(k * 2.4) * 8 + k * 14];
      stroke(p, '#e83c48', [0, 0.25, 0.5, 0.75, 1].map(pt), 8, 2);
      onto(p, () => stroke(p, '#ff8a80', [0, 0.3, 0.6].map(k => [pt(k)[0], pt(k)[1] - 2]), 2, 1));
    });
  },

  archer(c, side, ph) {
    const wind = side * 5;
    backLegs(c, 9, '#634430', '#8e684c', '#342018', '#9a6434');
    torso(c, '#2e7a48', '#1c5434', side);
    part(c, p => { poly(p, '#2e7a48', [[CX - 10, 70], [CX + 10, 70], [CX + 13, 84], [CX - 13, 84]]); rect(p, '#8a5a30', CX - 10, 67, 20, 5); });
    arm(c, -1, '#3c8c54', '#66b478', '#6a4a34', [18, 75], [19, 61], '#8a5a30');
    arm(c, 1, '#3c8c54', '#66b478', '#6a4a34', [23, 68], [21, 60], '#8a5a30');
    part(c, p => cloth(p, { y0: 46, y1: 76, w0: 11, w1: 13, waist: 1, wind, phase: ph, base: '#24683c', dark: '#16482a', light: '#46985c', trim: '#8ac46a' }));
    part(c, p => {       // quiver slung across the back
      stroke(p, '#9a6434', [[CX - 9, 76], [CX + 7, 48]], 11);
      onto(p, () => { stroke(p, '#c08c50', [[CX - 12, 74], [CX + 4, 47]], 3); stroke(p, '#5a3420', [[CX - 14, 69], [CX - 1, 77]], 3); });
    });
    for (let i = 0; i < 3; i++) part(c, p => {
      const x = CX + 9 + i * 4, y = 45 + i * 2;
      stroke(p, '#e8dcc0', [[x - 3, y + 4], [x + 2, y - 6]], 2);
      poly(p, i === 1 ? '#f4f0e0' : '#e83c48', [[x - 1, y - 6], [x + 4, y - 12], [x + 5, y - 4]]);
    });
    part(c, p => {       // bow in the far hand
      const x = CX + 25;
      stroke(p, '#b07a3c', curve([[x - 3, 36], [x + 6, 50], [x, 68], [x + 6, 84], [x - 3, 98]]), 3);
      stroke(p, '#f0e8d0', [[x - 3, 37], [x - 3, 97]], 1);
    });
    drawHand(c, CX + 25, 68, 1, 'fist', '#6a4a34');     // fingers closed round it
    neck(c, '#d89c70', '#a8704c');
    part(c, p => {       // hood with a soft point and a seam
      blob(p, '#348450', [[CX - 13, 39], [CX - 14, 22], [CX - 7, 11], [CX + side * 4, 7], [CX + 8, 12], [CX + 14, 22], [CX + 13, 39], [CX, 47]]);
      onto(p, () => { poly(p, '#1c5232', [[CX - side * 3, 8], [CX - side * 18, 12], [CX - side * 18, 50], [CX - side * 5, 50]]); stroke(p, '#66b478', [[CX + side * 3, 9], [CX + side, 24], [CX, 45]], 2, 1); });
    });
  },

  mage(c, side, ph) {
    const wind = side * 4;
    backLegs(c, 8, '#46246e', '#6a3ca0', '#3a2440', '#e8b84a');
    arm(c, -1, '#6a3ca0', '#9a6cd0', '#e8b088', [18, 75], [18, 61], '#e8b84a');
    part(c, p => cloth(p, { y0: 46, y1: 104, w0: 12, w1: 18, waist: 4, wind: wind * 0.6, phase: ph, base: '#6a3ca0', dark: '#46246e', light: '#8c5cc8', hem: '#e8b84a', trim: '#e8b84a' }));
    part(c, p => { rect(p, '#8a2c54', CX - 9, 68, 18, 4); });
    part(c, p => cloth(p, { y0: 44, y1: 62, w0: 12, w1: 15, wind: wind * 0.7, phase: ph + 1.2, base: '#54308a', dark: '#3a1c66', light: '#7a4cb4', trim: '#e8b84a', folds: 2 }));
    arm(c, 1, '#7a48b4', '#a878dc', '#e8b088', [28, 66], [21, 59], '#e8b84a');
    part(c, p => {       // staff and its orb
      const x = CX + 30;
      stroke(p, '#8a5a30', [[x, 34], [x - 2, 112]], 3);
      oval(p, '#4ac8f0', x, 29, 7, 7); rect(p, '#e8fcff', x - 3, 25, 3, 3); rect(p, '#c8922c', x - 5, 36, 11, 3);
    });
    drawHand(c, CX + 29, 66, 1, 'fist', paintedSkin('#e8b088', inTone));     // fingers closed round it
    part(c, p => cloth(p, { y0: 20, y1: 60, w0: 10, w1: 11, wind: wind * 0.8, phase: ph - 0.8, base: '#8a4428', dark: '#5e2a1a', light: '#b86838', folds: 3 }));
    part(c, p => {       // wide brim
      oval(p, '#54308a', CX, 19, 22, 6);
      onto(p, () => { oval(p, '#6c40a4', CX, 19 - 2, 20, 3); });
    });
    part(c, p => {       // tall crown, its tip folded over
      const s = -side, X = v => CX + s * v, w = Math.sin(ph) * 1.2, P = pts => pts.map(([u, v]) => [X(u), 19 + v]);
      poly(p, '#7a48b8', P([[-13, 0], [-10, -8], [-5, -15], [2, -17], [11, -14 + w], [19, -8 + w], [12, -9 + w], [8, -9], [10, -5], [13, 0], [6, 3], [-6, 3]]));
      onto(p, () => {
        poly(p, '#54308a', P([[6, -18], [22, -18], [22, 6], [8, 6], [7, -4], [4, -12]]));
        stroke(p, '#a074d8', P([[-9, -5], [-5, -12], [0, -15]]), 2, 1);
        poly(p, '#e8b84a', P([[-14, -5], [0, -3], [14, -5], [14, -1], [0, 1], [-14, -1]]));
        poly(p, '#b88430', P([[7, -4], [14, -5], [14, -1], [7, 0]]));
      });
    });
  },

  healer(c, side, ph) {
    const wind = side * 4;
    backLegs(c, 7, '#c4bcd0', '#f2ecdc', '#6a4c38', '#e8b84a');
    arm(c, -1, '#e8e0cc', '#fffaf0', '#e0a880', [18, 75], [18, 61], '#e8b84a');
    part(c, p => cloth(p, { y0: 46, y1: 105, w0: 12, w1: 17, waist: 4, wind: wind * 0.6, phase: ph, base: '#f2ecdc', dark: '#c4bcd0', light: '#fffdf4', hem: '#e8b84a' }));
    part(c, p => { rect(p, '#e8b84a', CX - 9, 68, 18, 4); });
    part(c, p => {       // short mantle with its cross
      cloth(p, { y0: 43, y1: 64, w0: 12, w1: 15, wind: wind * 0.7, phase: ph + 1.2, base: '#fbf6ea', dark: '#d4ccdc', light: '#ffffff', hem: '#e8b84a', folds: 2 });
      onto(p, () => { rect(p, '#d89c30', CX - 2, 47, 4, 14); rect(p, '#d89c30', CX - 6, 51, 12, 4); });
    });
    arm(c, 1, '#f2ecdc', '#ffffff', '#e0a880', [28, 66], [21, 59], '#e8b84a');
    part(c, p => {       // ringed staff
      const x = CX + 30;
      stroke(p, '#c8922c', [[x, 32], [x - 2, 112]], 3);
      oval(p, '#ffd75e', x, 24, 9, 9); oval(p, '#7a5a20', x, 24, 5, 5); oval(p, '#fff8c8', x, 24, 3, 3);
    });
    drawHand(c, CX + 29, 66, 1, 'fist', paintedSkin('#e0a880', inTone));     // fingers closed round it
    neck(c, '#e8b48c', '#c08460');
    part(c, p => {       // white hood with a gold edge
      blob(p, '#fbf6ea', [[CX - 13, 39], [CX - 14, 22], [CX - 8, 12], [CX, 9], [CX + 8, 12], [CX + 14, 22], [CX + 13, 39], [CX, 46]]);
      onto(p, () => { poly(p, '#cfc6da', [[CX - side * 4, 8], [CX - side * 18, 12], [CX - side * 18, 50], [CX - side * 6, 50]]); stroke(p, '#e8b84a', curve([[CX - 14, 34], [CX - 7, 41], [CX, 44], [CX + 7, 41], [CX + 14, 34]]), 2); stroke(p, '#e4dcea', [[CX, 12], [CX, 34]], 1); });
    });
  }
};

// A thin edge of light on the side that faces the glow.
export function rim(c, dir, col) {
  const img = c.getImageData(0, 0, HERO_W, HERO_H), d = img.data, was = new Uint8ClampedArray(d);
  const n = parseInt(col.slice(1), 16), rgb = [n >> 16, (n >> 8) & 255, n & 255];
  const solid = (x, y) => x >= 0 && x < HERO_W && was[(y * HERO_W + x) * 4 + 3] > 120;
  for (let y = 0; y < HERO_H; y++) for (let x = 0; x < HERO_W; x++) {
    const i = (y * HERO_W + x) * 4;
    if (!solid(x, y) || was[i] + was[i + 1] + was[i + 2] < 120) continue;   // leave the dark lines
    const edge = !solid(x + dir * 2, y) ? 0.75 : !solid(x + dir * 4, y) ? 0.3 : 0;
    if (edge) for (let k = 0; k < 3; k++) d[i + k] = was[i + k] + (rgb[k] - was[i + k]) * edge;
  }
  c.putImageData(img, 0, 0);
}

// The tone of the hero being painted.
let inTone = 0;

// The baked texture for one frame of one hero's loop. view 'back' faces away
// from us, 'side' turns the face toward dir. dir is also where the light is.
export function hero(A, who, dir, frame, light = '#e8d0ff', view = 'back') {
  const tone = castTone(who);
  return A.bake(`hero_${who}_${view}${dir}_${frame}_${light.slice(1)}_${tone}`, HERO_W, HERO_H, c => {
    inTone = tone;
    (view === 'back' ? BACK : PAINT)[who](c, dir, frame / HERO_FRAMES * Math.PI * 2);
    rim(c, dir, light);
  });
}

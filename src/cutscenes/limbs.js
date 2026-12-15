// Arms that belong to the body, for the hero-sized people (96 x 120, feet at
// y 113, middle at x 48). Use these instead of arm() from heroes.js.
//
// A person turned three quarters toward dir has a NEAR arm, on our side, that
// hangs from a shoulder toward their back and crosses in front of the body, and
// a FAR arm that starts at the front of the chest and is partly hidden by it.
//
//   Order: far reach(), legs, body, clothes, what they hold, near reach(), hands.
//
// reach() solves the elbow: the bones keep their length, the elbow always bends
// backward and down, and the sleeve melts into the shoulder with no line across
// it. It gives back the real hand point, so hang what they hold from that.

import { rect, stroke, oval, onto, outline, mix } from '../core/anime.js';
import { HERO_W, HERO_H, part } from './heroes.js';

const CX = 48, LINE = '#1c1026', UPPER = 17, FORE = 17;
export const SHOULDER = { near: [-6, 50], far: [7, 49] };

// Rub out the line round a sleeve where it lies on the body, near the shoulder
// (x, y): it is one garment. g holds the outlined sleeve, c the body so far.
export function fuse(g, c, x, y) {
  const im = g.getImageData(0, 0, HERO_W, HERO_H), px = im.data, under = c.getImageData(0, 0, HERO_W, HERO_H).data;
  for (let v = Math.floor(y - 8); v < y + 5; v++) for (let u = Math.floor(x - 8); u < x + 8; u++) {
    const i = (v * HERO_W + u) * 4;
    if (px[i] === 28 && px[i + 1] === 16 && px[i + 2] === 38 && under[i + 3] > 120) px[i + 3] = 0;
  }
  g.putImageData(im, 0, 0);
}

// side: 'near' | 'far'. to: where the hand goes, measured from the middle of the
// body toward dir, and y in the picture. wide: how loose the sleeve is at the wrist.
export function reach(c, dir, side, to, { col, hi, dark = mix(col, '#1c1030', 0.35), cuff, wide = 5, shoulder = SHOULDER[side], join = true }) {
  const [sx, sy] = shoulder;
  let dx = to[0] - sx, dy = to[1] - sy, d = Math.hypot(dx, dy) || 1;
  const far = Math.min(UPPER + FORE - 0.6, Math.max(8, d));
  dx *= far / d; dy *= far / d; d = far;
  const along = (UPPER * UPPER - FORE * FORE + d * d) / (2 * d), off = Math.sqrt(Math.max(0, UPPER * UPPER - along * along));
  const ux = dx / d, uy = dy / d;
  // of the two possible elbows take the one further back and lower
  const a = [sx + ux * along - uy * off, sy + uy * along + ux * off], b = [sx + ux * along + uy * off, sy + uy * along - ux * off];
  const elbow = a[1] - a[0] > b[1] - b[0] ? a : b, hand = [sx + dx, sy + dy];
  const X = v => CX + dir * v, S = [X(sx), sy], E = [X(elbow[0]), elbow[1]], H = [X(hand[0]), hand[1]];
  const W = [E[0] + (H[0] - E[0]) * 0.82, E[1] + (H[1] - E[1]) * 0.82];            // the sleeve stops at the wrist
  const k = document.createElement('canvas'); k.width = HERO_W; k.height = HERO_H;
  const g = k.getContext('2d', { willReadFrequently: true });
  stroke(g, col, [S, E], 9, 7); stroke(g, col, [E, W], 7, wide); oval(g, col, E[0], E[1], 3.6, 3.6); oval(g, col, S[0], S[1], 5, 5);
  onto(g, () => {
    stroke(g, dark, [[S[0] - dir * 2, S[1] + 5], [E[0] - dir, E[1] + 3], [W[0], W[1] + 2]], 2);      // underside
    if (side === 'near') { stroke(g, hi, [[S[0] + dir, S[1] - 2], [E[0] + dir, E[1] - 2]], 2, 1); stroke(g, hi, [[E[0], E[1] - 2], [W[0], W[1] - 2]], 1); }
    rect(g, dark, E[0] - 1, E[1], 3, 1);                                                          // the crease of the elbow
    if (cuff) {                                                                                   // a band square across the sleeve, at the wrist
      const nx = -(W[1] - E[1]), ny = W[0] - E[0], n = Math.hypot(nx, ny) || 1, r = wide / 2 + 1;
      stroke(g, cuff, [[W[0] + nx / n * r, W[1] + ny / n * r], [W[0] - nx / n * r, W[1] - ny / n * r]], 3);
    }
  });
  outline(g, HERO_W, HERO_H, LINE);
  if (join) fuse(g, c, S[0], sy);
  c.drawImage(k, 0, 0);
  return { hand: [Math.round(H[0]), Math.round(H[1])], elbow: E, wrist: W };
}

// A hand with fingers. (x, y) is the middle of the palm in the picture.
//   grip: knuckles up, fingers curled over an edge, a handle or a shaft
//   fist: closed round something upright, a staff, a spear, reins
//   open: palm up, fingertips curling up in front of what it carries
//   pinch: thumb and finger holding something small at the front
//   hang: relaxed at the side
// s skin, l light, d the line between fingers, t thumb
const HANDS = {
  grip: ['.ssss...', 'sllllss.', 'ssssslss', 'tssdsdsd', 'ttsdsdsd', '.tsdsdsd', '..s.s.s.'],
  fist: ['.ssssl.', 'ssslsss', 'sssdddd', 'sssssls', 'sssdddd', 'tssssls', '.tsdddd', '..ssss.'],
  open: ['...........ls', '.tt.......lsd', '.stt.....lsds', 'ssstt.lllsdsd', 'sssssssssdsd.', '.sssssssdsd..', '..sssssss....'],
  pinch: ['..lllss...', '.sslssssl.', 'ssssssdsss', 'sssssd..ts', 'ssssdtttt.', '.sdsds....', '..sdsd....'],
  hang: ['.ssss.', 'slllss', 'slsssst', 'ssssst', 'sdsdst', 'sdsds.', 'sdsds.', '.dsd..']
};
export function hand(c, x, y, dir, pose, skin) {
  const map = HANDS[pose], w = Math.max(...map.map(r => r.length)), tone = { s: skin, l: mix(skin, '#fff0d8', 0.35), d: mix(skin, '#5c2c30', 0.45), t: mix(skin, '#fff0d8', 0.15) };
  part(c, p => map.forEach((row, j) => [...row].forEach((ch, i) => { if (tone[ch]) rect(p, tone[ch], dir > 0 ? x - (w >> 1) + i : x + (w >> 1) - i, y - (map.length >> 1) + j); })));
}

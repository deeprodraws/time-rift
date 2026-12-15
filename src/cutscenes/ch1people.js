// The people of chapters 1 and 2. Anyone in the middle distance is built from the hero kit
// (see the bottom of this file and heroes.js). Only people far away, under about 30 pixels,
// are the simple `tiny()` silhouettes. Both put one outline round the whole person.

import { rect, poly, oval, blob, curve, stroke, mix } from '../core/anime.js';
import { INK } from './kit.js';

// ---------------------------------------------------------------- scratch canvases

const sheets = [];
function scratch(n, w, h) {
  const k = sheets[n] || (sheets[n] = document.createElement('canvas'));
  if (k.width < w) k.width = w;
  if (k.height < h) k.height = h;
  const g = k.getContext('2d', { willReadFrequently: true });
  g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, k.width, k.height);
  return [k, g];
}

// One outline round everything painted in `paint`, laid on c with the feet at (x, y).
export function inked(c, x, y, w, h, paint) {
  const [k, g] = scratch(0, w, h), [ink, ig] = scratch(1, w, h);
  paint(g, w / 2, h - 4);
  ig.drawImage(k, 0, 0, w, h, 0, 0, w, h);
  ig.globalCompositeOperation = 'source-in'; ig.fillStyle = INK; ig.fillRect(0, 0, w, h);
  const ox = Math.round(x - w / 2), oy = Math.round(y - h + 4);
  for (const [a, d] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) c.drawImage(ink, 0, 0, w, h, ox + a, oy + d, w, h);
  c.drawImage(k, 0, 0, w, h, ox, oy, w, h);
}

// A part painted on its own sheet and then laid down, so shading cannot spill outside it.
export function layer(g, w, h, paint) {
  const [k, kg] = scratch(2, w, h);
  paint(kg);
  g.drawImage(k, 0, 0, w, h, 0, 0, w, h);
}

// A far away person, 14 to 30 pixels tall, feet at (x, y): legs that walk, a tapered coat in two tones,
// a head with hair or a hat, one arm. o: look, skin, hair, style (long, bun, hat), hat (colour), top, shade,
// legs, walk (phase) or pose 'sit', hold(g, x, y, h, look), robe (floor length), talk.
export function tiny(c, x, y, h, f, o = {}) {
  const w = Math.ceil(h * 1.6) + 8, hh = Math.ceil(h * 1.3) + 8;
  inked(c, x, y, w, hh, (g, cx, cy) => {
    const look = o.look ?? 1, X = u => cx + look * u * h, Y = v => cy - v * h;
    const top = o.top ?? '#a8784c', shade = o.shade ?? mix(top, '#2a1440', 0.32), skin = o.skin ?? '#c8875c', legC = o.legs ?? mix(top, '#2a1440', 0.4);
    const px = Math.max(1, Math.round(h * 0.1));
    const sit = o.pose === 'sit', st = o.walk != null ? Math.sin(o.walk) : 0, bob = o.walk != null ? Math.abs(Math.cos(o.walk)) * 0.02 : 0;
    if (sit) {
      poly(g, mix(legC, '#2a1440', 0.2), [[X(-0.2), Y(0.2)], [X(-0.2), Y(0.04)], [X(0.28), Y(0.04)], [X(0.3), Y(0.16)], [X(0.1), Y(0.24)]]);
      poly(g, legC, [[X(-0.3), Y(0.03)], [X(-0.28), Y(0.14)], [X(0.1), Y(0.2)], [X(0.28), Y(0.1)], [X(0.3), Y(0.03)]]);
    } else {
      const hipY = o.robe ? 0.2 : 0.4;
      stroke(g, mix(legC, '#2a1440', 0.3), [[X(0.03), Y(hipY)], [X(0.03 - st * 0.16), Y(0.03)]], px, px);
      stroke(g, legC, [[X(-0.03), Y(hipY)], [X(-0.03 + st * 0.16), Y(Math.max(0.02, 0.03 + (st > 0.4 ? 0.04 : 0)))]], px, px);
      rect(g, '#2c1c1c', X(-0.03 + st * 0.16) - 1, Y(0.04), Math.max(1, px), 1);
    }
    const by = sit ? 0.14 : (o.robe ? 0.04 : 0.36) , sw = f && o.sway ? Math.sin(f / 5) * 0.01 : 0;
    poly(g, top, [[X(-0.17 + sw), Y(by + bob)], [X(-0.15), Y(0.7 + bob)], [X(0.15), Y(0.7 + bob)], [X(0.18 + sw), Y(by + bob)]]);
    poly(g, shade, [[X(0.02), Y(0.7 + bob)], [X(0.15), Y(0.7 + bob)], [X(0.18 + sw), Y(by + bob)], [X(0.04), Y(by + bob)]]);
    if (o.sash) rect(g, o.sash, X(-0.16) - 0, Y(0.5 + bob), Math.max(2, h * 0.32), Math.max(1, Math.round(h * 0.05)));
    // the near arm
    const hand = o.hand ?? [0.22, 0.46];
    stroke(g, top, [[X(0.05), Y(0.68 + bob)], [X(hand[0]), Y(hand[1] + bob)]], px, px);
    rect(g, skin, X(hand[0]) - 0.5, Y(hand[1] + bob) - 0.5, px, px);
    if (o.hold) o.hold(g, X(hand[0]), Y(hand[1] + bob), h, look);
    // head, hair or hat
    const hx = X(0.03), hy = Y(0.83 + bob), r = Math.max(2, h * 0.115);
    if (o.style === 'long') poly(g, o.hair ?? '#201418', [[hx - look * r * 0.9, hy - r], [hx - look * r * 1.2, hy + r * 2.6], [hx - look * r * 0.2, hy + r * 2.2], [hx, hy]]);
    oval(g, skin, hx, hy, r, r * 1.05);
    oval(g, shade === skin ? skin : mix(skin, '#2a1440', 0.22), hx - look * r * 0.5, hy + r * 0.2, r * 0.5, r * 0.8);
    rect(g, '#24102a', hx + look * r * 0.5 - 0.5, hy - r * 0.1, 1, 1);
    if (o.hat) { oval(g, o.hat, hx - look * 0.4, hy - r * 0.55, r * 1.12, r * 0.8); rect(g, mix(o.hat, '#fff0d0', 0.3), hx - r * 0.5, hy - r * 1.1, Math.max(1, r * 0.6), 1); }
    else if (o.hair !== 'none') { oval(g, o.hair ?? '#201418', hx - look * 0.4, hy - r * 0.45, r * 1.05, r * 0.75); if (o.style === 'bun') oval(g, o.hair ?? '#201418', hx - look * r * 1.2, hy - r * 0.5, r * 0.55, r * 0.55); }
  });
}

// ================================================================ the hero kit people
// People of the middle distance, built from the same pieces as the four heroes
// (heroes.js): a face with an eye, nose, mouth and ear, legs and boots, and cloth
// that moves. Their arms are reach() and their hands hand() from limbs.js. Baked at
// 96 x 120 with the feet at y 113, 8 frames (phase = frame / 8 * 2PI), never scaled.

import { part, cloth, leg, torso, face, neck, rim, HERO_W, HERO_H } from './heroes.js';
import { reach, hand, SHOULDER } from './limbs.js';
import { onto } from '../core/anime.js';

export const CX = 48;
export const PD = (dir, pts) => pts.map(([a, b]) => [CX + dir * a, b]);
export const FEET = 113;                // where the soles are inside the 96 x 120 picture

// More hands, same letters as limbs.js (s skin, l light, d line between fingers, t thumb):
//   flat   fingers straight out in front, for warming or pushing
//   point  first finger out and up
//   raise  an open palm held up
const MORE = {
  flat: ['...tt......', '.sstt.....', 'ssllsslssl', 'slsssddddd', 'ssssslsssl', 'sssssdddd.', '.ssssslsl.', '..sssdd...'],
  point: ['.........sl', '........ssl', '.......ssl.', '..sss.ssl..', '.slllsss...', 'ssssssdsd..', 'sssttdsds..', 'ssssttsd...', '.ssssss....'],
  raise: ['...s.l....', '.l.sds.l..', '.sdsdsds..', '.sdsdsds..', 'tsdsdsds..', 'tsssssss..', 'tslllsss..', '.tssssss..', '..sssss...']
};
export function palm(c, x, y, dir, pose, skin) {
  const map = MORE[pose];
  if (!map) { hand(c, x, y, dir, pose, skin); return; }
  const w = Math.max(...map.map(r => r.length)), tone = { s: skin, l: mix(skin, '#fff0d8', 0.35), d: mix(skin, '#5c2c30', 0.45), t: mix(skin, '#fff0d8', 0.15) };
  part(c, p => map.forEach((row, j) => [...row].forEach((ch, i) => { if (tone[ch]) rect(p, tone[ch], dir > 0 ? x - (w >> 1) + i : x + (w >> 1) - i, y - (map.length >> 1) + j); })));
}

// Where reach() will really put a hand: the bones have a fixed length.
export function handAt(dir, side, to) {
  const [sx, sy] = SHOULDER[side], dx = to[0] - sx, dy = to[1] - sy, d = Math.hypot(dx, dy) || 1, k = Math.min(33.4, Math.max(8, d)) / d;
  return [Math.round(CX + dir * (sx + dx * k)), Math.round(sy + dy * k)];
}

const sheet96 = () => { const k = document.createElement('canvas'); k.width = HERO_W; k.height = HERO_H; return [k, k.getContext('2d', { willReadFrequently: true })]; };

// o.leg {col, hi, boot, cuff}; o.far / o.near { to: [forward, y], hand: pose, col, hi, cuff, wide };
// o.top [col, shade]; o.skirt: cloth options; o.skin etc for the face; o.lean moves the upper body forward.
// Painted over the clothes: mid, hair, beard, hat. Held: holdFar(c, d, ph, handPoint), hold(c, d, ph, handPoint, farPoint).
export function dress(c, dir, ph, o) {
  const pose = o.pose ?? 'stand', L = o.leg, d = dir, back = mix(L.col, '#2a1440', 0.3);
  const dy = o.dy ?? { sit: 24, perch: 18, kneel: 12, crouch: 8 }[pose] ?? 0, dx = d * (o.lean ?? 0);
  const boot = (p, x0, x1) => blob(p, L.boot, [[x0, 107], [x1, 107], [x1 + d * 3, 112], [x1 + d * 3, 114], [x0, 114]]);
  const farPt = o.far && handAt(d, 'far', o.far.to), nearPt = o.near && handAt(d, 'near', o.near.to);
  if (o.far) {                          // the far arm starts behind the chest
    const [k, b] = sheet96();
    if (o.behind) o.behind(b, d, ph, farPt);
    reach(b, d, 'far', o.far.to, o.far);
    if (o.far.hand === 'hang') palm(b, farPt[0], farPt[1] + 1, d, 'hang', o.shade);
    c.drawImage(k, dx, dy);
  }
  if (pose === 'stand') {
    leg(c, d, -d * 5, -d * 6, -d * 8, L.col, L.hi, L.boot, L.cuff);
    leg(c, d, d * 5, d * 7, d * 9, L.col, L.hi, L.boot, L.cuff);
  } else if (pose === 'brace') {        // feet planted wide, weight thrown back
    leg(c, d, -d * 5, -d * 9, -d * 15, back, L.hi, L.boot, L.cuff);
    leg(c, d, d * 4, d * 12, d * 14, L.col, L.hi, L.boot, L.cuff);
  } else if (pose === 'walk') {
    const s = Math.sin(ph) * 9;
    leg(c, d, -d * 4, -d * (s * 0.5 + 1), -d * s, back, L.hi, L.boot, L.cuff);
    leg(c, d, d * 4, d * (s * 0.5 + 2), d * s, L.col, L.hi, L.boot, L.cuff);
  } else if (pose === 'sit') {          // cross legged on the ground
    part(c, p => {
      blob(p, L.col, [[CX - 25, 113], [CX - 22, 104], [CX - 8, 100], [CX + 10, 100], [CX + 24, 106], [CX + 28, 113]]);
      onto(p, () => { poly(p, back, [[CX - 30, 108], [CX + 30, 108], [CX + 30, 118], [CX - 30, 118]]); stroke(p, L.hi, [[CX - 18, 104], [CX, 101], [CX + 16, 104]], 2); stroke(p, mix(L.col, '#2a1440', 0.5), [[CX - 4, 104], [CX + 10, 112]], 1); });
      blob(p, L.boot, [[CX - 28, 108], [CX - 17, 107], [CX - 14, 113], [CX - 28, 114]]);
      blob(p, L.boot, [[CX + 16, 108], [CX + 28, 107], [CX + 31, 113], [CX + 16, 114]]);
      stroke(p, L.cuff, [[CX - 18, 108], [CX - 18, 112]], 2); stroke(p, L.cuff, [[CX + 18, 108], [CX + 18, 112]], 2);
    });
  } else if (pose === 'perch') {        // sitting on a rock or a bale, shins hanging down
    part(c, p => {
      stroke(p, back, [[CX - d * 2, 98], [CX + d * 16, 99]], 11, 8);
      stroke(p, back, [[CX + d * 16, 99], [CX + d * 17, 112]], 8, 6);
      boot(p, CX + d * 12, CX + d * 20);
    });
    part(c, p => {
      stroke(p, L.col, [[CX + d * 2, 99], [CX + d * 22, 100]], 12, 9);
      stroke(p, L.col, [[CX + d * 22, 100], [CX + d * 23, 112]], 9, 6);
      onto(p, () => stroke(p, L.hi, [[CX + d * 4, 96], [CX + d * 22, 97]], 2, 1));
      boot(p, CX + d * 19, CX + d * 27);
      stroke(p, L.cuff, [[CX + d * 19, 107], [CX + d * 27, 107]], 2);
    });
  } else if (pose === 'kneel') {
    part(c, p => {                      // the back shin lies along the ground
      stroke(p, back, [[CX - d * 2, 92], [CX - d * 6, 108], [CX - d * 22, 111]], 11, 7);
      blob(p, L.boot, [[CX - d * 28, 108], [CX - d * 20, 108], [CX - d * 20, 114], [CX - d * 29, 114]]);
    });
    part(c, p => {
      stroke(p, L.col, [[CX + d * 2, 92], [CX + d * 16, 99]], 12, 9);
      stroke(p, L.col, [[CX + d * 16, 99], [CX + d * 14, 111]], 9, 6);
      onto(p, () => stroke(p, L.hi, [[CX + d * 3, 89], [CX + d * 16, 96]], 2, 1));
      blob(p, L.boot, [[CX + d * 10, 107], [CX + d * 17, 107], [CX + d * 24, 112], [CX + d * 24, 114], [CX + d * 10, 114]]);
      stroke(p, L.cuff, [[CX + d * 11, 108], [CX + d * 17, 108]], 2);
    });
  }
  const [k, u] = sheet96();             // the upper body on its own sheet, then set down on the legs
  if (!o.robe) torso(u, o.top[0], o.top[1], d);
  if (o.mid0) o.mid0(u, d, ph);
  if (o.skirt) part(u, p => cloth(p, { wind: d * 2, phase: ph, ...o.skirt }));
  if (o.belt) part(u, p => { rect(p, o.belt, CX - 11, 66, 22, 5); rect(p, mix(o.belt, '#fff0d0', 0.35), CX - 11, 66, 22, 1); if (o.buckle) rect(p, o.buckle, CX + d * 4 - 2, 66, 4, 5); });
  if (o.mid) o.mid(u, d, ph);
  neck(u, o.skin, o.shade);
  if (o.collar) o.collar(u, d, ph);
  face(u, d, { skin: o.skin, shade: o.shade, iris: o.iris ?? '#3a2418', brow: o.brow ?? '#241418', lip: o.lip ?? '#8a2c34', lash: o.lash });
  if (o.blink) { rect(u, o.skin, d > 0 ? CX + 5 : CX - 13, 24, 8, 5); stroke(u, INK, PD(d, [[6, 27], [9, 28], [12, 27]]), 1); }
  if (o.beard) o.beard(u, d, ph);
  if (o.hair) o.hair(u, d, ph);
  if (o.talk) part(u, p => { oval(p, '#3a0c14', CX + d * 11, 37, 3, 2.2); oval(p, '#c8505a', CX + d * 11, 38, 1.6, 0.8); });
  else if (o.smile !== false) stroke(u, o.lip ?? '#8a2c34', PD(d, [[9, 35.5], [11, 37], [14, 35]]), 1);
  if (o.hat) o.hat(u, d, ph);
  const farHand = () => { if (o.far && o.far.hand !== 'hang' && o.far.hand) palm(u, farPt[0], farPt[1], d, o.far.hand, o.shade2 ?? mix(o.skin, o.shade, 0.4)); };
  if (!o.farOver) { if (o.holdFar) o.holdFar(u, d, ph, farPt); farHand(); }
  if (o.hold) o.hold(u, d, ph, nearPt, farPt);
  if (o.farOver) farHand();             // the far hand closes over what both hands hold
  if (o.near) {
    reach(u, d, 'near', o.near.to, o.near);
    if (o.near.hand) palm(u, nearPt[0], nearPt[1] + (o.near.hand === 'hang' ? 1 : 0), d, o.near.hand, o.skin);
  }
  if (o.front) o.front(u, d, ph, nearPt, farPt);
  c.drawImage(k, dx, dy);
}

// Bakes one frame of someone and returns the texture key. who(c, dir, ph, act).
export function folkFrame(A, name, who, dir, frame, act = '', light = '#ffe0a0', from = dir) {
  return A.bake(`p_${name}_${act}_${dir}_${frame}_${light.slice(1)}${from}`, HERO_W, HERO_H, c => { who(c, dir, frame / 8 * Math.PI * 2, act, frame); rim(c, from, light); });
}

// ---------------------------------------------------------------- hair and the like
export const hairdo = {
  // long black hair held by an ochre band, falling behind the shoulder
  long: (col, band) => (c, dir) => part(c, p => {
    blob(p, col, PD(dir, [[-13, 48], [-16, 30], [-12, 14], [-3, 9], [8, 11], [14, 18], [10, 18], [4, 20], [1, 26], [-3, 32], [-6, 44]]));
    onto(p, () => { stroke(p, mix(col, '#9a8aa0', 0.35), PD(dir, [[-9, 15], [0, 11], [9, 14]]), 2, 1); for (let i = 0; i < 3; i++) stroke(p, mix(col, '#000000', 0.4), PD(dir, [[-10 - i, 28], [-9 - i, 46]]), 1); if (band) stroke(p, band, PD(dir, [[14, 19], [2, 17], [-13, 23]]), 2); });
  }),
  bun: (col, band) => (c, dir) => part(c, p => {
    blob(p, col, PD(dir, [[-13, 36], [-15, 21], [-8, 11], [3, 9], [12, 13], [15, 21], [9, 19], [4, 20], [1, 25], [0, 34], [-5, 30], [-7, 40]]));
    oval(p, col, CX - dir * 14, 16, 7, 7);
    onto(p, () => { stroke(p, mix(col, '#c8a890', 0.3), PD(dir, [[-8, 14], [1, 11], [9, 14]]), 2, 1); if (band) stroke(p, band, PD(dir, [[13, 17], [3, 15], [-9, 19]]), 2); });
  }),
  short: (col, band) => (c, dir) => part(c, p => {
    blob(p, col, PD(dir, [[-13, 34], [-14, 20], [-7, 11], [4, 9], [13, 14], [14, 21], [9, 18], [6, 21], [2, 19], [0, 26], [-5, 27], [-7, 38]]));
    onto(p, () => { stroke(p, mix(col, '#9a8aa0', 0.3), PD(dir, [[-8, 14], [1, 11], [9, 13]]), 2, 1); if (band) stroke(p, band, PD(dir, [[14, 18], [1, 17], [-14, 22]]), 2); });
  }),
  topknot: col => (c, dir) => part(c, p => {
    blob(p, col, PD(dir, [[-13, 34], [-14, 20], [-7, 12], [4, 10], [13, 14], [14, 21], [9, 18], [6, 21], [2, 19], [0, 26], [-5, 27], [-7, 36]]));
    oval(p, col, CX - dir * 1, 5, 4, 5);
    onto(p, () => { stroke(p, mix(col, '#9a8aa0', 0.3), PD(dir, [[-8, 14], [1, 11], [9, 13]]), 2, 1); rect(p, '#c8302c', CX - dir * 1 - 3, 9, 6, 2); });
  }),
  white: () => (c, dir) => part(c, p => {
    blob(p, '#e8e4ec', PD(dir, [[-14, 46], [-15, 24], [-9, 12], [2, 9], [12, 13], [15, 21], [9, 17], [3, 19], [1, 26], [-4, 30], [-6, 47]]));
    onto(p, () => { for (let i = 0; i < 4; i++) stroke(p, '#b8b0c4', curve(PD(dir, [[2 - i * 3, 12], [-8 - i, 24], [-9 - i, 44]])), 1); });
  })
};

// a beard that follows the jaw: white, grey or black
export const beard = (col, lo = 0.25) => (c, dir) => part(c, p => {
  blob(p, col, PD(dir, [[-2, 34], [5, 34], [10, 33], [15, 35], [13, 43], [8, 52], [2, 47], [-2, 41]]));
  onto(p, () => { stroke(p, mix(col, '#2a1440', lo), PD(dir, [[5, 39], [7, 49]]), 1); stroke(p, mix(col, '#2a1440', lo), PD(dir, [[10, 38], [10, 45]]), 1); stroke(p, mix(col, '#fff8e8', 0.4), PD(dir, [[1, 37], [3, 44]]), 1); });
});

// hats at hero size: head is about 28 wide, centred on CX, top near y 10
export const hat96 = {
  turban: (col, band, tail) => (c, dir) => part(c, p => {
    blob(p, col, [[CX - 16, 26], [CX - 15, 14], [CX - 7, 5], [CX + 4, 4], [CX + 14, 9], [CX + 16, 20], [CX + 12, 20], [CX + 5, 15], [CX - 6, 17], [CX - 12, 22]]);
    onto(p, () => {
      poly(p, mix(col, '#2a1440', 0.3), PD(-dir, [[-6, 2], [-18, 2], [-18, 28], [-6, 28]]));
      for (let i = 0; i < 4; i++) stroke(p, mix(col, '#fff0d0', 0.3), curve([[CX - 12 + i * 3, 18 - i * 2], [CX - 4 + i * 4, 8], [CX + 8 + i * 2, 12]]), 1);
      stroke(p, mix(col, '#2a1440', 0.4), curve([[CX - 14, 20], [CX, 15], [CX + 14, 20]]), 1);
      stroke(p, band, curve([[CX - 15, 22], [CX, 17], [CX + 15, 21]]), 3);
    });
    if (tail) blob(p, col, PD(-dir, [[10, 14], [18, 20], [20, 34], [14, 38], [12, 24]]));
  }),
  cap: (col, band, jewel) => (c, dir) => part(c, p => {
    blob(p, col, [[CX - 15, 22], [CX - 14, 10], [CX - 4, 3], [CX + 8, 4], [CX + 15, 12], [CX + 15, 22], [CX + 4, 17], [CX - 8, 18]]);
    onto(p, () => { poly(p, mix(col, '#2a1440', 0.3), PD(-dir, [[-4, 0], [-18, 0], [-18, 26], [-4, 26]])); stroke(p, mix(col, '#fff0d0', 0.3), curve([[CX - 10, 9], [CX - 2, 5], [CX + 8, 7]]), 2, 1); stroke(p, band, curve([[CX - 15, 18], [CX, 14], [CX + 15, 18]]), 3); });
    if (jewel) oval(p, jewel, CX + dir * 2, 16, 2.5, 2.5);
  }),
  fur: (col, top) => (c, dir) => part(c, p => {
    blob(p, top, [[CX - 12, 14], [CX - 8, 2], [CX + 6, 0], [CX + 14, 12]]);
    blob(p, col, [[CX - 16, 20], [CX - 16, 11], [CX, 8], [CX + 16, 11], [CX + 16, 22], [CX + 8, 17], [CX - 4, 17], [CX - 10, 21]]);
    onto(p, () => { poly(p, mix(col, '#000000', 0.3), PD(-dir, [[-5, 4], [-18, 4], [-18, 26], [-5, 26]])); for (let i = 0; i < 8; i++) stroke(p, i % 2 ? mix(col, '#fff0d0', 0.3) : mix(col, '#000000', 0.45), [[CX - 15 + i * 4, 10], [CX - 15 + i * 4, 20]], 1); poly(p, mix(top, '#000000', 0.25), PD(-dir, [[-3, 0], [-16, 0], [-16, 12], [-3, 12]])); });
    oval(p, '#e8c050', CX + dir * 2, 4, 2, 2);
  }),
  softcap: col => (c, dir) => part(c, p => {
    blob(p, col, [[CX - 15, 24], [CX - 14, 12], [CX - 4, 6], [CX + 8, 6], [CX + 15, 14], [CX + 14, 21], [CX + 4, 16], [CX - 6, 17]]);
    onto(p, () => { poly(p, mix(col, '#9a90b0', 0.3), PD(dir, [[-14, 8], [-4, 8], [-6, 16], [-14, 18]])); poly(p, mix(col, '#000000', 0.3), PD(-dir, [[-3, 4], [-18, 4], [-18, 28], [-3, 28]])); });
  }),
  wrap: col => (c, dir) => part(c, p => {
    blob(p, col, PD(dir, [[-15, 40], [-16, 20], [-8, 9], [3, 8], [13, 13], [15, 20], [9, 17], [3, 19], [0, 26], [-5, 31], [-6, 42]]));
    onto(p, () => { stroke(p, mix(col, '#2a1440', 0.3), PD(dir, [[-10, 14], [4, 10], [13, 16]]), 2); stroke(p, mix(col, '#fff0d0', 0.3), PD(dir, [[-6, 20], [-12, 36]]), 1); });
  })
};

// ================================================================ the band of chapter 1

// the shell and bead strings the women wear
const beads = cols => (c, dir) => part(c, p => { for (let i = 0; i < 7; i++) oval(p, cols[i % cols.length], CX - 8 + i * 2.6, 45.5 + Math.sin(i / 6 * Math.PI) * 6, 1.7, 1.7); });

// act: tell (perched, speaking), warm (sitting, hands to the fire), point (arm up at the sky)
export function elder(c, dir, ph, act) {
  const g = Math.sin(ph), pose = act === 'tell' ? 'perch' : act === 'warm' ? 'sit' : 'stand';
  const A1 = { col: '#8c745c', hi: '#b09478', cuff: '#a8503a' }, A2 = { col: '#74604c', hi: '#8c7660', cuff: '#8c4434' };
  const staff = (c2, d, p2, pt) => part(c2, p => { const x = pt[0], q = act === 'point' ? 12 : 0; stroke(p, '#7c5030', [[x, 34 + q], [x, pose === 'perch' ? 94 : 112]], 3); stroke(p, '#b08050', [[x - 1, 38 + q], [x - 1, 92]], 1); oval(p, '#a87848', x, 33 + q, 4, 4); oval(p, '#c89868', x - 1, 32 + q, 1.5, 1.5); for (let y = 40 + q; y < 52 + q; y += 4) stroke(p, '#c86a3a', [[x - 2, y], [x + 2, y + 1]], 2); });
  dress(c, dir, ph, {
    pose, robe: true, leg: { col: '#5a4638', hi: '#7c6450', boot: '#5a3424', cuff: '#c0604a' }, skin: '#d8966a', shade: '#ac6c48', iris: '#4a3020', brow: '#d8d4dc', lip: '#8a3c3c',
    far: act === 'point' ? { ...A2, to: [27, 23 + Math.round(g)], hand: 'point' } : act === 'warm' ? { ...A2, to: [30, 62 - g], hand: 'flat' } : { ...A2, to: [27, 63], hand: 'fist' },
    near: act === 'tell' ? { ...A1, to: [13 + g, 63 + Math.round(g * 2)], hand: 'open' } : act === 'warm' ? { ...A1, to: [23, 68 + g], hand: 'flat' } : { ...A1, to: [16, 68], hand: 'fist' },
    skirt: { y0: 46, y1: pose === 'stand' ? 98 : 82, w0: 12, w1: pose === 'stand' ? 16 : 15, waist: 3, base: '#8c745c', dark: '#64503e', light: '#b09478', hem: '#a8503a', trim: '#e8c080' },
    belt: '#a8503a',
    mid: c2 => part(c2, p => { blob(p, '#8a6c50', [[CX - 15, 47], [CX - 6, 43], [CX + 6, 43], [CX + 14, 47], [CX + 12, 55], [CX, 52], [CX - 13, 55]]); onto(p, () => { for (let i = 0; i < 10; i++) stroke(p, i % 2 ? '#b8986c' : '#5e4630', [[CX - 14 + i * 3, 44], [CX - 15 + i * 3, 56]], 1); }); }),
    beard: beard('#f4f0f4'), hair: hairdo.white(), talk: act === 'tell' && Math.sin(ph * 2) > 0.2,
    holdFar: act === 'tell' ? staff : undefined, hold: act === 'point' ? staff : undefined
  });
}

// act: sort (kneeling, picking over a tray of seeds), warm (kneeling, hands to the fire), look (one hand up at the sky)
export function keeper(c, dir, ph, act) {
  const g = Math.sin(ph), pose = act === 'look' ? 'stand' : 'kneel', buck = '#c9a063', buckS = '#98703a';
  const A1 = { col: buck, hi: '#e6c486', cuff: '#c86a3a' }, A2 = { col: '#ac8448', hi: '#c8a060', cuff: '#a8502c' };
  const tray = (c2, d, p2, n, f) => part(c2, p => {
    const x = f[0] - d * 6, y = 73;
    oval(p, '#8a5a2c', x, y + 2, 13, 5); oval(p, '#c89454', x, y, 13, 4.5); oval(p, '#7c5028', x, y, 10, 3);
    for (let i = 0; i < 12; i++) rect(p, ['#8a2848', '#d04058', '#e8b860', '#a87838'][i % 4], x - 8 + (i * 5) % 16, y - 1 + i % 3, 2, 1);
    for (let i = -12; i < 13; i += 4) rect(p, '#e8bc74', x + i, y + 4 - Math.abs(i) * 0.15, 2, 1);
  });
  dress(c, dir, ph, {
    pose, leg: { col: '#b87a54', hi: '#d89a70', boot: '#7a4a30', cuff: '#e8c080' }, top: [buck, buckS], skin: '#c8875c', shade: '#a0643f', iris: '#4a2c18', brow: '#201418', lip: '#a84048', lash: true,
    far: act === 'sort' ? { ...A2, to: [28, 71], hand: 'grip' } : act === 'warm' ? { ...A2, to: [31, 58 + g], hand: 'flat' } : { ...A2, to: [26, 30 + g], hand: 'raise' },
    near: act === 'sort' ? { ...A1, to: [15 + (g > 0 ? 2 : 0), 66 + Math.round(g * 2)], hand: 'pinch' } : act === 'warm' ? { ...A1, to: [23, 64 - g], hand: 'flat' } : { ...A1, to: [7, 55], hand: 'grip' },
    skirt: { y0: 66, y1: pose === 'stand' ? 96 : 86, w0: 10, w1: 15, waist: 1, base: buck, dark: buckS, light: '#e6c486', hem: '#6a4420', trim: '#c86a3a' },
    belt: '#c86a3a', mid: beads(['#f4ead8', '#3c9ab0', '#c86a3a']),
    hair: hairdo.long('#201418', '#c86a3a'), hold: act === 'sort' ? tray : undefined, farOver: act === 'sort'
  });
}

// act: walk, show (standing with her basket), roast (kneeling with a food stick), look
export function gatherer(c, dir, ph, act) {
  const g = Math.sin(ph), pose = act === 'roast' ? 'kneel' : act === 'walk' ? 'walk' : 'stand';
  const A1 = { col: '#c8904c', hi: '#e8b870', cuff: '#5c3424' }, A2 = { col: '#a47038', hi: '#c08450', cuff: '#4c2c20' };
  const basket = (c2, d, p2, n, f) => part(c2, p => {
    const x = (n[0] + f[0]) / 2, y = n[1] + 1;
    for (let i = 0; i < 11; i++) oval(p, ['#8a2848', '#d04058', '#e89838'][i % 3], x - 8 + (i * 5) % 17, y - 1 - (i % 3), 2.6, 2.4);
    poly(p, '#c89454', [[x - 12, y + 1], [x + 12, y + 1], [x + 8, y + 17], [x - 8, y + 17]]);
    onto(p, () => { for (let yy = y + 4; yy < y + 17; yy += 3) stroke(p, '#8a5a2c', [[x - 12, yy], [x + 12, yy]], 1); for (let i = -8; i <= 8; i += 4) stroke(p, '#e8bc74', [[x + i, y + 2], [x + i * 0.7, y + 16]], 1); });
    stroke(p, '#8a5a2c', [[x - 12, y + 1], [x + 12, y + 1]], 2);
  });
  const stick = (c2, d, p2, n, f) => part(c2, p => {          // a green stick through both fists, food on the end
    const ux = f[0] - n[0], uy = f[1] - n[1], at = k => [n[0] + ux * k, n[1] + uy * k];
    stroke(p, '#7a9040', [at(-0.6), at(3)], 2); stroke(p, '#b0c468', [at(-0.4).map((v, i) => v - i), at(2.8).map((v, i) => v - i)], 1);
    for (const k of [2.15, 2.75]) { const [x, y] = at(k); oval(p, '#8c4428', x, y, 5, 4.5); oval(p, '#c87840', x - 1, y - 1, 3, 2.5); rect(p, '#f0b070', x - 2, y - 3, 2, 1); }
  });
  const held = act === 'walk' || act === 'show';
  dress(c, dir, ph, {
    pose, leg: { col: '#b87a54', hi: '#d89a70', boot: '#6a4028', cuff: '#d8b070' }, top: ['#c8904c', '#94643a'], skin: '#d8966a', shade: '#ac6c48', iris: '#5a3418', brow: '#3a1c10', lip: '#a84048', lash: true,
    far: held ? { ...A2, to: [31, 66], hand: 'grip' } : act === 'roast' ? { ...A2, to: [28, 66 + g], hand: 'fist' } : { ...A2, to: [16, 44], hand: 'grip' },
    near: held ? { ...A1, to: [10, 66], hand: 'grip' } : act === 'roast' ? { ...A1, to: [16, 69 + g], hand: 'fist' } : { ...A1, to: [8, 60], hand: 'grip' },
    skirt: { y0: 66, y1: pose === 'kneel' ? 84 : 92, w0: 10, w1: 15, waist: 1, base: '#c8904c', dark: '#94643a', light: '#e8b870', hem: '#5c3424', trim: '#f0d090' },
    belt: '#3c7a54',
    mid: (c2, d) => { part(c2, p => { blob(p, '#8a5c40', [[CX - 15, 46], [CX - 3, 42], [CX + 11, 45], [CX + 14, 51], [CX + 8, 51], [CX + 3, 55], [CX - 6, 51], [CX - 14, 53]]); onto(p, () => { for (let i = 0; i < 9; i++) stroke(p, i % 2 ? '#b8865c' : '#5e3a2a', [[CX - 14 + i * 3.4, 44], [CX - 15 + i * 3.4, 53]], 1); }); }); beads(['#f4ead8', '#3c9ab0'])(c2, d); },
    hair: hairdo.bun('#3a2014', '#d8603c'), hold: held ? basket : act === 'roast' ? stick : undefined, farOver: true
  });
}

// act: walk, watch (standing guard), look (spear in one hand, the other up against the light)
export function hunter(c, dir, ph, act) {
  const pose = act === 'walk' ? 'walk' : 'stand', A1 = { col: '#b87448', hi: '#d8945c', cuff: '#c89858', wide: 4 }, A2 = { col: '#8c5434', hi: '#b07048', cuff: '#a87c40', wide: 4 };
  const spear = (c2, d, p2, pt) => part(c2, p => {
    const x = pt[0], top = 4;
    stroke(p, '#a8743c', [[x, top + 14], [x, 112]], 3);
    stroke(p, '#d8a868', [[x - 1, top + 16], [x - 1, 110]], 1);
    poly(p, '#c8ccd8', [[x - 4, top + 14], [x, top - 3], [x + 4, top + 14], [x, top + 18]]); rect(p, '#f0f4fc', x - 1, top + 2, 1, 9);
    rect(p, '#c8603c', x - 3, top + 16, 6, 3);
    for (let i = 0; i < 2; i++) stroke(p, i ? '#e8e0c8' : '#b8a888', [[x + d, top + 20 + i * 2], [x + d * 5, top + 28 + i * 3]], 2, 1);
  });
  dress(c, dir, ph, {
    pose, leg: { col: '#644434', hi: '#8a624c', boot: '#40281c', cuff: '#c08c54' }, top: ['#7c5034', '#543422'], skin: '#b87448', shade: '#8a5030', iris: '#3a2010', brow: '#201010', lip: '#8a3834',
    far: { ...A2, to: [28, act === 'look' ? 60 : 62], hand: 'fist' },
    near: act === 'look' ? { ...A1, to: [8, 62], hand: 'grip' } : { ...A1, to: [-2, 80], hand: 'hang' },
    skirt: { y0: 66, y1: 84, w0: 11, w1: 14, base: '#8a5c38', dark: '#5c3c28', light: '#b07c4c', hem: '#3c2418', trim: '#c8603c' },
    belt: '#c8603c', smile: false,
    mid: (c2, d) => part(c2, p => { stroke(p, '#c89858', PD(d, [[-9, 46], [9, 65]]), 5); onto(p, () => { for (let i = 0; i < 6; i++) rect(p, '#6a4428', CX + d * (-8 + i * 3.4), 48 + i * 3.4, 1, 2); }); for (let i = 0; i < 5; i++) rect(p, '#5c3c28', CX - 6 + (i * 5) % 12, 52 + (i * 7) % 12, 2, 2); }),
    hair: hairdo.short('#2a1a20', '#d8b060'), holdFar: spear
  });
}

// ================================================================ close ups

import { wash } from '../core/anime.js';
import { tones, sheetOf, sleeve, gripHand, flatHand, pointHand, bigHead, fullBeard, strands } from './closeup.js';

// A skin worn over the shoulders: short strokes of hair in four tones.
function fur(g, base, cols, pts, n, x0, y0, w, h) {
  poly(g, base, curve(pts, true));
  onto(g, () => { for (let i = 0; i < n; i++) { const x = x0 + (i * 43) % w, y = y0 + (i * 31) % h; stroke(g, cols[i % 4], [[x, y], [x - 2 + i % 3, y + 7]], 2, 1); } });
}
const RABBIT = ['#b89070', '#5c3c30', '#d8b490', '#74503c'], WOLF = ['#a89a8c', '#48403e', '#c8bcac', '#5c524c'];

// The fire maker, 250 x 264, facing right. Her palms roll the stalk at x 196: the far arm
// and the rest of her go behind it, the near arm (nearArm) goes over it. roll is -1, 0 or 1.
export const STALK = 196;
const FT = tones('#c4835a', '#96583c', '#e6a878');
const HIDE = '#b98c54', HIDE_D = '#7c5434', HIDE_L = '#e0bc80';
function hideSleeve(sheet, pts, far) {
  sleeve(sheet, pts, far ? 25 : 30, 19, far ? '#94683e' : HIDE, { dark: far ? '#5e3c28' : HIDE_D, light: far ? '#b88c58' : HIDE_L, over: g => {
    const [a, b] = pts;
    for (let i = 0; i < 3; i++) { const k = 0.35 + i * 0.16, x = a[0] + (b[0] - a[0]) * k, y = a[1] + (b[1] - a[1]) * k; stroke(g, i === 1 ? '#f0dcb0' : '#b8502c', curve([[x - 18, y + 10], [x, y + 2], [x + 18, y - 8]]), 2); }
  } });
}
export function fireMaker(A, blink, roll) {
  return A.bake(`c1_maker_${blink}${roll}`, 250, 264, c => {
    const sheet = sheetOf(c, 250, 264), hair = '#22161c';
    sheet(g => {         // her hair, falling down her back
      poly(g, hair, curve([[84, 34], [58, 46], [46, 80], [36, 124], [18, 172], [8, 230], [60, 230], [74, 150], [80, 90]], true));
      onto(g, () => strands(g, ['#4a3440', '#100a10', '#3a2630'], [[[62, 60], [50, 110], [30, 170], [26, 222]], [[68, 70], [58, 120], [44, 170], [40, 222]], [[56, 70], [42, 120], [24, 176]], [[72, 90], [66, 140], [56, 200]]], 2, 2));
    });
    // the far arm, from the front of the chest to the stalk
    hideSleeve(sheet, [[126, 148], [140, 186]], true);
    sleeve(sheet, [[139, 186], [166 - roll * 5, 150]], 15, 11, FT.shade, { dark: FT.dark, light: FT.skin });
    flatHand(sheet, { ...FT, skin: FT.shade, shade: FT.dark, light: FT.skin, tip: FT.light }, 188 - roll * 5, 142, { a: -0.12, k: 0.96 });
    sheet(g => {         // buckskin dress
      poly(g, HIDE, curve([[6, 270], [22, 172], [44, 136], [76, 116], [112, 116], [138, 128], [148, 156], [146, 190], [156, 270]], true));
      onto(g, () => {
        poly(g, HIDE_D, [[0, 150], [40, 132], [36, 180], [48, 270], [0, 270]]);
        for (let i = 0; i < 46; i++) rect(g, i % 2 ? '#cfa468' : '#94683e', 30 + (i * 37) % 112, 130 + (i * 23) % 96, 3, 1);
        stroke(g, HIDE_L, curve([[136, 134], [142, 160], [138, 200]]), 3, 1);
        stroke(g, '#b8502c', curve([[16, 208], [80, 214], [150, 204]]), 5); stroke(g, '#f0dcb0', curve([[16, 202], [80, 208], [150, 198]]), 1);
        for (let x = 22; x < 146; x += 9) poly(g, '#f0dcb0', [[x, 211], [x + 3, 206], [x + 6, 211]]);
      });
    });
    sheet(g => fur(g, '#8c6448', RABBIT, [[28, 156], [40, 132], [70, 112], [116, 112], [142, 128], [148, 146], [128, 152], [100, 158], [70, 158], [44, 166]], 80, 28, 110, 122, 58));   // rabbit fur round her shoulders
    bigHead(c, sheet, { t: FT, blink, look: [2, 1.6], iris: '#4a2814', brow: '#22161c', browW: 3, jaw: 'soft', nose: 0, lip: '#b04a48', lash: true, blush: 0.3 });
    for (const y of [[81, 84], [85, 87]]) stroke(c, '#b8502c', [[84, y[0]], [100, y[1]]], 1);        // a painted ochre line on her cheek
    sheet(g => {         // shells and blue stone on a cord
      for (let i = 0; i < 13; i++) { const k = i / 12, x = 70 + k * 46, y = 120 + Math.sin(k * Math.PI) * 20; oval(g, ['#f4ead8', '#2c8ca8', '#f4ead8', '#c8603c'][i % 4], x, y, 3.4, 3.4); rect(g, '#ffffff', x - 1, y - 2, 1, 1); }
      oval(g, '#f4ead8', 93, 148, 5, 7); for (let i = -1; i < 2; i++) rect(g, '#b8a084', 93 + i * 3, 143, 1, 9);
    });
    sheet(g => {         // hair over the crown, parted, tucked behind the cheek
      poly(g, hair, curve([[122, 56], [119, 40], [104, 28], [82, 28], [62, 40], [52, 64], [52, 96], [56, 120], [72, 118], [76, 96], [74, 78], [80, 64], [94, 52], [108, 48]], true));
      onto(g, () => strands(g, ['#5a4250', '#100a10', '#4a3440'], [[[112, 36], [86, 42], [66, 66], [62, 112]], [[104, 32], [78, 40], [60, 64], [56, 104]], [[114, 46], [90, 52], [74, 70], [68, 100]]], 2, 1));
      const band = curve([[121, 52], [104, 42], [80, 44], [53, 62]]);
      stroke(g, '#7c2c1c', band, 8); stroke(g, '#c85a30', band, 6); band.forEach(([x, y], i) => { if (i % 5 === 2) { rect(g, '#f4ead8', x - 1, y - 1, 3, 3); rect(g, '#2c8ca8', x, y, 1, 1); } });
    });
    sheet(g => {         // a braid over the near shoulder, wrapped in hide
      for (let i = 0; i < 8; i++) { oval(g, i % 2 ? '#33222c' : hair, 62 - i * 0.8 + (i % 2 ? 2 : -2), 112 + i * 7, 7 - i * 0.3, 5.5); }
      onto(g, () => { for (let i = 0; i < 8; i++) stroke(g, '#5a4250', [[58 - i * 0.6, 112 + i * 7], [64 - i * 0.6, 109 + i * 7]], 1); rect(g, '#c85a30', 48, 154, 22, 4); rect(g, '#f4ead8', 48, 158, 22, 1); });
      poly(g, '#22161c', [[52, 164], [61, 164], [58, 178], [53, 176]]);
    });
  });
}
export function makerArm(A, roll) {
  return A.bake(`c1_makerarm_${roll}`, 250, 264, c => {
    const sheet = sheetOf(c, 250, 264), x = roll * 5;
    sleeve(sheet, [[99, 197], [162 + x, 158]], 18, 13, FT.skin, { dark: FT.shade, light: FT.light });
    hideSleeve(sheet, [[50, 154], [94, 198]], false);
    sheet(g => { for (let i = 0; i < 9; i++) stroke(g, i % 2 ? '#8c6038' : '#c89c60', [[58 + i * 5, 176 + i * 4], [55 + i * 5, 189 + i * 4 + (i % 3) * 2]], 2, 1); });
    sheet(g => fur(g, '#8c6448', RABBIT, [[24, 168], [30, 142], [46, 128], [62, 134], [76, 150], [80, 164], [64, 168], [44, 178]], 46, 22, 126, 62, 52));   // the fur lies over the shoulder of the sleeve
    sheet(g => { stroke(g, '#b8502c', [[150 + x, 159], [157 + x, 169]], 6); for (let i = 0; i < 3; i++) rect(g, '#f4ead8', 150 + x + i * 2, 160 + i * 3, 2, 2); });
    flatHand(sheet, FT, 184 + x, 152, { a: -0.16 });
  });
}

// The elder, 250 x 228, facing right: one arm flung up at the sky, the other on his staff.
const ET = tones('#cc8c62', '#9c6044', '#eab48a');
export function elderBig(A, [talk, blink, sway]) {
  return A.bake(`c1_elderbig_${talk}${blink}${sway}`, 250, 264, c => {
    const sheet = sheetOf(c, 250, 264), up = sway ? 1 : 0, hair = '#e8e2ea', lo = '#b4a8c0', cloth1 = '#80664e', d1 = '#4e3a34', l1 = '#b4946c';
    sheet(g => {
      poly(g, hair, curve([[84, 30], [58, 40], [46, 72], [40, 112], [26, 150], [34, 178], [62, 160], [78, 120]], true));
      onto(g, () => strands(g, [lo, '#ffffff', '#cfc4d4'], [[[60, 50], [52, 100], [38, 160]], [[66, 60], [60, 110], [50, 160]], [[54, 64], [46, 110], [32, 156]]], 2, 1));
    });
    sleeve(sheet, [[128, 142], [172, 152 - up]], 30, 22, '#6c5442', { dark: '#3e2c2c', light: '#94785a' });
    sleeve(sheet, [[172, 150 - up], [194, 106 - up]], 16, 12, ET.skin, { dark: ET.shade, light: ET.light, sx: 4 });
    sheet(g => { stroke(g, '#b8502c', [[180, 118 - up], [194, 125 - up]], 6); stroke(g, '#f0dcb0', [[181, 115 - up], [195, 122 - up]], 1); });
    pointHand(sheet, ET, 200, 94 - up, { a: -0.85 });
    sheet(g => {         // hide robe, painted and stitched
      poly(g, cloth1, curve([[2, 270], [18, 170], [42, 134], [76, 114], [114, 114], [144, 126], [158, 158], [162, 270]], true));
      onto(g, () => {
        poly(g, d1, [[0, 150], [38, 130], [34, 180], [48, 270], [0, 270]]);
        for (let i = 0; i < 40; i++) rect(g, i % 2 ? '#9c8060' : '#64503e', 34 + (i * 37) % 120, 140 + (i * 23) % 86, 3, 1);
        stroke(g, l1, curve([[146, 134], [152, 160], [148, 220]]), 3, 1);
        for (const [x, y] of [[60, 186], [100, 196]]) { oval(g, '#b8502c', x, y, 9, 9); oval(g, cloth1, x, y, 6, 6); oval(g, '#b8502c', x, y, 2, 2); }
      });
    });
    sleeve(sheet, [[46, 156], [82, 204], [126, 190]], 32, 23, cloth1, { dark: d1, light: l1 });
    sheet(g => fur(g, '#74685e', WOLF, [[14, 170], [34, 134], [70, 112], [118, 112], [148, 126], [158, 150], [136, 158], [112, 150], [92, 164], [70, 158], [48, 178], [26, 188]], 100, 14, 110, 148, 78));   // a wolf skin over his shoulders
    bigHead(c, sheet, { t: ET, blink, look: [2.4, -1.4], iris: '#5a3820', brow: '#f4eef4', browW: 4, wide: 1, old: 1 });
    fullBeard(c, sheet, { col: hair, hi: '#ffffff', lo, talk, long: 22, lip: '#a85848' });
    sheet(g => {         // hair over the crown, held by a woven band with a hawk feather
      poly(g, hair, curve([[122, 54], [118, 38], [102, 26], [80, 27], [60, 40], [50, 66], [48, 100], [52, 134], [68, 128], [72, 100], [72, 78], [78, 62], [92, 50], [108, 46]], true));
      onto(g, () => strands(g, [lo, '#ffffff', '#cfc4d4'], [[[112, 34], [86, 40], [66, 64], [60, 126]], [[104, 30], [78, 38], [58, 62], [54, 118]], [[112, 44], [90, 50], [74, 68], [66, 110]]], 2, 1));
      const band = curve([[122, 52], [104, 41], [80, 43], [51, 62]]);
      stroke(g, '#7c2c1c', band, 9); stroke(g, '#c85a30', band, 7); band.forEach(([x, y], i) => { if (i % 4 === 2) rect(g, i % 8 === 2 ? '#f4ead8' : '#2c8ca8', x - 1, y - 2, 3, 4); });
    });
    sheet(g => {
      poly(g, '#e8dcc8', curve([[58, 56], [46, 40], [34, 16], [40, 12], [54, 30], [64, 52]], true));
      onto(g, () => { for (let i = 0; i < 4; i++) stroke(g, '#5c3c30', [[34 + i * 6, 22 + i * 8], [44 + i * 6, 18 + i * 8]], 3); stroke(g, '#a08870', [[60, 54], [37, 14]], 1); });
    });
    // his staff, and the near arm that holds it
    sheet(g => {
      stroke(g, '#7c5030', [[154, 112], [150, 268]], 9, 10); onto(g, () => { stroke(g, '#b07c4c', [[151, 112], [147, 268]], 2); for (let y = 124; y < 228; y += 19) stroke(g, '#54301c', [[150, y], [157, y + 3]], 1); for (let y = 128; y < 146; y += 5) stroke(g, '#c85a30', [[146, y], [160, y + 2]], 3); });
      oval(g, '#9c6c44', 154, 110, 9, 8); oval(g, '#c89868', 151, 107, 4, 3);
    });
    sheet(g => { stroke(g, '#b8502c', [[124, 180], [128, 199]], 7); stroke(g, '#f0dcb0', [[121, 181], [125, 200]], 1); });
    gripHand(sheet, ET, 151, 184, { k: 0.98 });
  });
}

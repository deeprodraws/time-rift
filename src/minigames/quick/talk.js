// The TALK kind: somebody argues with you, a friend whispers one fact, and you pick what to say back. Their face shows how it lands.
// Keys: up and down (or left and right) choose, SPACE says it. A right answer moves them one step, from arms folded to giving in.
// This file never needs editing for a new scene. A scene file gives one spec (chapter 24 `quit` is the example):
//
//   kind: 'talk', title, goal, end, learn, keepOrder: true if the talk has an order
//   intro   what the friend says first (who they are, what you want)
//   items   { say, tip, replies: [{ t, ok: true, back }, { t, back }, { t, back }], why }, up to 3 replies each
//           say: what they say against you    tip: the fact the friend whispers (enough to work out the answer)
//           back: what they say to that reply (for a wrong one, why it did not work)    why: one line of history after the right reply
//           A wrong reply: they say their piece again and that reply is dimmed. A second miss: the friend answers for you.
//   who     the person: a PERSON object (or a name from PEOPLE below)       friend   the same, shown as a small picture
//   room    a ROOM object (or a name from ROOMS below)
//   steps   optional: the five moods they go through, default ['scowl', 'doubt', 'away', 'weary', 'give']. All moods are in MOODS.
//   ending  'window' (default: they get up, walk to the window and it opens) or 'stay' (they stay, smile, and the window layer opens),
//           or a function (Q, T, kind) that plays about 3 seconds: kind.put(Q, mood) changes the face, T.man is the person.
//
// PERSON { key, ... }, key is a short name that nobody else uses. Everything else is optional:
//   skin, hair, coat, shirt, trim      colors (one flat color each; the shades are worked out). coat: the clothes, trim: tie, collar, buttons, border
//   style     hair: 'short' 'recede' 'bald' 'curly' 'bun' 'long' 'bob', or a function (p, part, k)
//   hat       function (p, part, k): a hat, turban, cap or head cloth, painted over the hair. behind: the same, but behind head and body (a veil, long hair)
//   beard     'moustache' 'goatee' 'full' 'long', beardC its color. browC: brow color. glasses: true or a color. ear: an earring color
//   old: true (lines, bags)    soft: true (slimmer jaw, thin brows, for many women and young people)    build: 0.85 to 1.1, how broad the shoulders are
//   clothes   'suit' 'shirt' 'uniform' 'robe' 'dress', or a function (q, k) that paints the chest; it can never leave the chest, so just fill shapes
//   over      function (p, part, k): something over chest and arms (a shawl, a sash, a sari end)
//   fold: false    never folds the arms        prop(p, part, x, y): a thing held at the chest when they leave (his hat)
// Painting functions: p = { R(col, x, y, w, h), P(col, points), E(col, x, y, rx, ry) }. part(p, w, h, (q, cut) => {...}) paints one solid thing and puts the dark
//   outline round it by itself; after cut() paint only lands on what is already there. k = { sh, w, h, pose, X, lean, o }: sh(col, -1) is one shade darker, sh(col, 1) lighter.
//   HEAD picture (hat, behind, style): 100x76. X = 50 is the middle, crown row 16, hairline 28, eyes 42, mouth 56, chin 63, the face is 31 wide (35 to 65).
//   BODY picture (clothes, over): 140x100. X = 70 is the middle, neck row 0 to 10, shoulders row 17 (24 to 116), the desk hides everything below row 80.
//   The light always comes from the RIGHT: lighter on the right, darker on the left. Flat shapes, 3 tones, no fine detail in faces, no fingers.
//
// ROOM { key, back(p), desk_(p) } and, all optional: light(p) sun on the wall, stronger after each right answer; shut(p) and open(p) the window;
//   sun(p) the light once it is open; chair(p) behind the person; each paints 480x270. desk: the row where the desk begins (178), at: the person's
//   middle (124), walk: where that middle ends up (246), fan: [x, y] of a ceiling fan, hat: [x, y] of person.prop lying on the desk.
//   Words cover x 206 to 472, y 56 to 232 while they talk, so what matters belongs left of that; the right side shows between turns and at the end.
import { W, H } from '../../config.js';
import { sfx } from '../../core/sfx.js';
import { shuffle } from '../../core/util.js';
import { canvasTex, painter, mixc, rng, sh } from '../../fight/paint.js';

const LINE = '#150c18', INK = '#1d1118';
const HW = 100, HH = 76, BW = 140, BH = 100, CHIN = 63;

// ---------- painting ----------
export function part(p, w, h, paint, line = LINE) {
  const o = document.createElement('canvas'); o.width = w; o.height = h;
  const c = o.getContext('2d'), q = painter(c); paint(q, () => { c.globalCompositeOperation = 'source-atop'; }); c.globalCompositeOperation = 'source-over';
  if (line) {
    const d = c.getImageData(0, 0, w, h).data, on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!on(x, y) && (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1))) q.R(line, x, y);
  }
  p.c.drawImage(o, 0, 0);
}
const at = (X, Y, s = 1) => pts => pts.map(([x, y]) => [X + x * s, Y + y]);

// ---------- people ----------
// brow: [inner end, outer end] for the left and the right one, up is minus. eye: rows of white, 0 to 3. look: where the pupils go.
// mouth: [left corner, right corner], down is plus. turn: the face looks to the side. bow: it looks down. dx, dy: the whole head. slump: the shoulders.
const F = o => ({ browL: [0, 0], browR: [0, 0], eye: 2, look: [0, 0], mouth: [0, 0], open: 0, turn: 0, bow: 0, dx: 0, dy: 0, slump: 0, arms: 'fold', ...o });
export const MOODS = {
  scowl: F({ browL: [3, -1], browR: [3, -1], mouth: [1, 1], frown: 1, dy: 1 }),
  doubt: F({ browL: [2, 0], browR: [-3, -3], look: [1, 0], mouth: [1, 0], turn: 1, dx: 1, crease: 1 }),
  away: F({ browL: [-1, 0], browR: [-1, 0], look: [2, 0], mouth: [1, 1], turn: 5, dx: 2, dy: 1, slump: 2, arms: 'down' }),
  weary: F({ browL: [-2, 1], browR: [-2, 1], eye: 1, look: [0, 1], mouth: [1, 1], bow: 3, dy: 5, slump: 4, crease: 1, arms: 'down' }),
  give: F({ browL: [-2, 0], browR: [-2, 0], mouth: [-1, -1], turn: 1, dy: 1, slump: 2, arms: 'down' }),
  smirk: F({ browL: [1, 0], browR: [-2, -3], eye: 1, mouth: [0, -2], turn: -1, dy: -1 }),
  hard: F({ browL: [4, -1], browR: [4, -1], eye: 1, mouth: [2, 2], frown: 1, bow: 1, dy: 3 }),
  struck: F({ browL: [-3, -3], browR: [-3, -3], eye: 3, open: 3, crease: 1, dy: -1, arms: 'same' }),
  sad: F({ browL: [-2, 1], browR: [-2, 1], eye: 2, look: [0, 1], mouth: [1, 1], bow: 1, dy: 2, slump: 3, arms: 'down' }),
  worry: F({ browL: [-2, 1], browR: [-2, 1], look: [1, 0], mouth: [1, 1], turn: 1, slump: 1, arms: 'down' }),
  glad: F({ browL: [-1, 0], browR: [-1, 0], eye: -1, mouth: [-2, -2], smile: 1, arms: 'down' }),
  listen: F({ browL: [-1, 0], browR: [-1, 0], look: [-1, 0], turn: -3, arms: 'down' }),
  leave: F({ browL: [-1, 0], browR: [-1, 0], look: [2, 0], mouth: [0, 0], turn: 5, dx: 1, slump: 1, arms: 'prop' }),
};
export const PEOPLE = {
  // a tired British official, about fifty-five, in a linen suit
  official: { key: 'official', skin: '#d59a72', hair: '#8b7f80', browC: '#4a3c42', coat: '#b39a74', shirt: '#dccfb8', trim: '#4a5078', style: 'recede', clothes: 'suit', old: true, prop: strawHat },
  // a young Congress volunteer in white homespun cloth (khadi)
  volunteer: { key: 'volunteer', skin: '#94603f', hair: '#2a2028', coat: '#d8c9ae', trim: '#a8937a', style: 'short', clothes: 'shirt', build: 0.95 },
};
const HAIR = {
  short({ q, cut, m, c, d, l }) { q.P(c, m([[-16, 0], [-17, -12], [-14, -21], [-6, -26], [5, -27], [13, -22], [17, -13], [16, 0], [14, 0], [13, -9], [9, -14], [-3, -13], [-11, -14], [-13, -8], [-14, 0]])); cut(); q.P(d, m([[-20, 2], [-20, -28], [-7, -28], [-10, -18], [-11, -12], [-13, 2]])); q.P(l, m([[2, -24], [9, -23], [13, -17], [9, -18], [3, -21]])); },
  recede({ q, cut, m, c, d, l }) { q.P(c, m([[-16, 1], [-17, -11], [-14, -20], [-7, -25], [4, -26], [12, -22], [17, -12], [16, 1], [14, 1], [13, -8], [10, -13], [7, -17], [-2, -16], [-8, -18], [-12, -13], [-13, -7], [-14, 1]])); cut(); q.P(d, m([[-20, 2], [-20, -28], [-8, -28], [-10, -20], [-12, -12], [-13, 2]])); q.P(l, m([[-3, -23], [5, -24], [12, -18], [11, -15], [5, -20]])); q.P(d, m([[-7, -25], [-5, -25], [-4, -17], [-6, -17]])); },
  bald({ q, cut, m, c, d }) { q.P(c, m([[-16, 2], [-17, -7], [-14, -11], [-13, -4], [-13, 2]])); q.P(c, m([[16, 2], [17, -7], [14, -11], [13, -4], [13, 2]])); cut(); q.P(d, m([[-20, 3], [-20, -14], [-12, -14], [-12, 3]])); },
  curly({ q, cut, m, c, d, l }) { for (const [x, y, r] of [[-13, -9, 5], [-13, -16, 6], [-7, -22, 6], [1, -24, 6], [9, -21, 6], [14, -14, 5], [14, -7, 4], [0, -17, 6], [-7, -16, 5], [7, -16, 5]]) q.E(c, ...m([[x, y]])[0], r, r); cut(); q.P(d, m([[-22, 2], [-22, -30], [-9, -30], [-11, -14], [-12, 2]])); for (const [x, y] of [[-3, -25], [5, -22], [10, -17], [1, -18]]) q.P(l, m([[x, y], [x + 4, y], [x + 4, y + 1], [x, y + 1]])); },
  bun(k) { k.q.E(k.c, ...k.m([[0, -27]])[0], 7, 5); HAIR.parted(k); },
  parted({ q, cut, m, c, d, l }) { q.P(c, m([[-17, 3], [-17, -11], [-13, -21], [-5, -25], [5, -25], [13, -21], [17, -11], [17, 3], [15, 3], [13, -5], [7, -12], [0, -16], [-7, -12], [-13, -5], [-15, 3]])); cut(); q.P(d, m([[-22, 4], [-22, -34], [-6, -34], [-9, -18], [-13, -8], [-14, 4]])); q.P(d, m([[-1, -26], [1, -26], [1, -15], [-1, -15]])); q.P(l, m([[4, -23], [11, -19], [14, -12], [10, -14], [4, -20]])); },
  long(k) { HAIR.parted(k); }, bob(k) { HAIR.parted(k); },
};
const BEHIND = { long: [[-17, -10], [-20, 10], [-19, 30], [-8, 33], [8, 33], [19, 30], [20, 10], [17, -10]], bob: [[-17, -10], [-20, 6], [-19, 17], [-10, 19], [10, 19], [19, 17], [20, 6], [17, -10]] };
const kit = (o, w, h, X, more = {}) => ({ sh, w, h, X, o, LINE, ...more });

// the head, 100x76: see the top of this file for the rows. say: 'blink' or 'talk' for the two small changes
export function paintHead(p, o, mood, say) {
  const f = { ...MOODS[mood] }, X = HW / 2, Y = 42, m = at(X, Y), skin = o.skin || '#c08a62', s1 = sh(skin, -0.75), s2 = sh(skin, -1.5), lt = sh(skin, 0.6), hair = o.hair || '#2a2028', t = f.turn, b = f.bow, j = o.soft ? 1 : 0;
  if (say === 'blink') f.eye = 0; if (say === 'talk') { f.open = 3; f.smile = 0; }
  part(p, HW, HH, ({ P }, cut) => {              // face and ears; the ear on the far side goes when the head turns
    if (t < 4) P(skin, m([[14, -1], [18, -2], [18, 6], [14, 8]])); if (t > -4) P(s1, m([[-14 + (t > 3 ? 3 : 0), -1], [-18 + (t > 3 ? 3 : 0), -2], [-18 + (t > 3 ? 3 : 0), 6], [-14, 8]]));
    P(skin, m([...(o.style === 'bald' ? [[-14, -13], [-12, -19], [-7, -24], [7, -24], [12, -19], [14, -13]] : [[-14, -20], [14, -20]]), [15, -4], [15, 4], [13 - j, 12], [8 - j, 18], [4 - j, 21], [-4 + j, 21], [-8 + j, 18], [-13 + j, 12], [-15, 4], [-15, -4]])); cut();
    P(s1, m([[-22, -22], [-9 + t, -22], [-11 + t, -4], [-10 + t, 6], [-5 + t, 14], [1 + t, 22], [-22, 22]])); P(s2, m([[-22, 9], [-15, 1], [-13 + t / 2, 9], [-8 + t / 2, 16], [-3 + t / 2, 22], [-22, 22]]));
    P(lt, m([[12, -9], [16, -9], [16, 5], [13, 11], [12, 4]])); if (o.style !== 'bald') P(s1, m([[-15, -16], [15, -16], [15, -13], [-15, -12]]));       // under the hair
  });
  const r = (c, x, y, a = 1, h = 1) => p.R(c, X + x, Y + y, a, h), fx = t, fy = b;
  if (t > 3) { r(s2, -16, 0, 1, 5); r(s1, -15, 1, 1, 3); }
  // eyes and brows
  const bc = o.browC || (o.old && !o.browC ? mixc(hair, '#3a2c34', 0.4) : hair), thick = o.soft ? 1 : 2;
  for (const q of [-1, 1]) {
    const cut = t > 3 && q > 0 ? 1 : 0, w = 6 - cut, x = fx + (q < 0 ? -10 : 4), y = fy, br = q < 0 ? f.browL : f.browR, pup = Math.max(0, Math.min(w - 2, 2 + f.look[0]));
    for (let i = 0; i < 8 - cut; i++) { const u = q < 0 ? 1 - i / 7 : i / 7, by = Math.round(br[0] * (1 - u) + br[1] * u - 5 - (u > 0.3 && u < 0.8 ? 1 : 0) * (f.frown ? 0 : 1)); r(bc, x - 1 + i, y + by, 1, u > 0.85 ? 1 : thick); }
    if (f.eye === -1) { r(INK, x + 1, y, w - 2, 1); r(INK, x, y + 1); r(INK, x + w - 1, y + 1); }              // smiling eyes
    else if (f.eye === 0) { r(q < 0 ? s2 : s1, x, y, w, 2); r(INK, x, y + 2, w, 1); }
    else { const e = f.eye, top = y + 2 - e; if (e === 1) r(q < 0 ? s2 : s1, x, top - 1, w, 1); r(INK, x, top - (e === 1 ? 0 : 1), w, 1); r('#e6dccf', x, top + (e === 1 ? 1 : 0), w, e === 1 ? 1 : e); r(INK, x + pup, top + (e === 1 ? 1 : f.look[1]), 2, e === 1 ? 1 : Math.min(2, e)); r(s2, x, y + (e === 1 ? 3 : 2), w, 1); }
    if (o.soft) r(INK, q < 0 ? x - 1 : x + w, y + (f.eye === 1 ? 1 : 0));
    if (o.old) r(q < 0 ? s2 : s1, x + 1, y + 5, w - 2, 1);
  }
  if (f.frown) { r(s2, fx - 1, fy - 5, 1, 3); r(s2, fx + 1, fy - 5, 1, 3); }
  if (f.crease) { r(s1, fx - 7, fy - 11, 14, 1); if (o.old) r(s1, fx - 5, fy - 9, 10, 1); }
  // nose, in shadow on the left
  r(s1, fx - 2, fy, 1, 8); r(lt, fx, fy + 1, 1, 6); r(s2, fx - 3, fy + 8, 5, 1); r(s2, fx - 3, fy + 7); r(lt, fx + 1, fy + 7);
  if (o.old) { r(s2, fx - 7, fy + 9); r(s2, fx - 8, fy + 10, 1, 3); r(s1, fx + 7, fy + 9); r(s1, fx + 8, fy + 10, 1, 3); }
  // mouth
  const lip = mixc(s1, '#9a4244', o.soft ? 0.7 : 0.45), my = fy + 14, [cl, cr] = f.mouth, bd = o.beardC || hair, b2 = sh(bd, -0.8);
  if (o.beard && o.beard !== 'moustache') part(p, HW, HH, ({ P }, cut) => { // under the mouth, so it never hides it
    P(bd, m(o.beard === 'goatee' ? [[-4 + fx, 17], [4 + fx, 17], [4 + fx, 23], [fx, 27], [-4 + fx, 23]] : o.beard === 'long' ? [[-15, 2], [-12, 11], [-7, 12], [7, 12], [12, 11], [15, 2], [15, 14], [10, 24], [4, 33], [-4, 33], [-10, 24], [-15, 14]] : [[-15, 0], [-12, 9], [-7, 12], [7, 12], [12, 9], [15, 0], [15, 11], [10, 20], [4, 24], [-4, 24], [-10, 20], [-15, 11]])); cut(); P(b2, m([[-20, 0], [-10 + fx, 0], [-6 + fx, 18], [fx, 34], [-20, 34]]));
  }, null);
  if (f.open) { r(INK, fx - 3, my - 1, 6, f.open); r(lip, fx - 3, my - 1 + f.open, 6, 1); }
  else if (f.smile) { r(INK, fx - 6, my - 2); r(INK, fx + 5, my - 2); r(INK, fx - 5, my - 1, 10, 1); r('#e6dccf', fx - 4, my, 8, 1); r(lip, fx - 3, my + 1, 6, 1); }
  else { r(INK, fx - 3, my, 6, 1); [[-1, cl], [1, cr]].forEach(([q, c]) => { const x = q < 0 ? -4 : 3, s = Math.sign(c); r(INK, fx + x, my + s); r(INK, fx + x + q, my + c); if (Math.abs(c) > 1) r(INK, fx + x + q, my + s); }); if (cr < -1) r(s2, fx + 7, my - 4, 1, 3); r(lip, fx - 2, my + 1, 4, 1); r(s1, fx - 2, my + 3, 4, 1); }
  if (o.beard) { const h = o.beard === 'goatee' ? 1 : 2; for (let i = -5; i <= 4; i++) r(i < 0 ? b2 : bd, fx + i, my - 3 + (Math.abs(i + 0.5) > 3 ? 1 : 0), 1, h); }
  // hair, glasses, hat
  const k = kit(o, HW, HH, X, { lean: t, mood }), style = o.style || 'short', h = { c: hair, d: sh(hair, -1), l: sh(hair, 0.8), m };
  if (typeof style === 'function') style(p, part, k); else part(p, HW, HH, (q, cut) => HAIR[style]({ q, cut, ...h }));
  if (o.glasses) { const c = o.glasses === true ? '#241c28' : o.glasses; for (const x of [fx - 11, fx + 3]) { r(c, x + 1, fy - 3, 6, 1); r(c, x + 1, fy + 4, 6, 1); r(c, x, fy - 2, 1, 6); r(c, x + 7, fy - 2, 1, 6); } r(c, fx - 3, fy - 1, 6, 1); }
  if (o.ear) { if (t < 4) r(o.ear, 16, 8, 2, 3); r(sh(o.ear, -1), t > 3 ? -14 : -17, 8, 2, 3); }
  if (o.hat) o.hat(p, part, k);
}
export function paintBehind(p, o) {
  const m = at(HW / 2, 42), hair = o.hair || '#2a2028'; if (BEHIND[o.style]) part(p, HW, HH, ({ P }, cut) => { P(hair, m(BEHIND[o.style])); cut(); P(sh(hair, -1), m([[-30, -20], [-8, -20], [-8, 40], [-30, 40]])); });
  if (o.behind) o.behind(p, part, kit(o, HW, HH, HW / 2));
}

const CLOTHES = {
  suit(q, { m, c, d1, d2, l1, shirt, trim }) {
    const s2 = sh(shirt, -1); q.P(shirt, m([[-9, 0], [9, 0], [11, 12], [1, 48], [-11, 12]])); q.P(s2, m([[-12, 0], [-5, 0], [-4, 20], [0, 48], [-12, 14]]));
    q.P(trim, m([[-3, 11], [4, 11], [3, 16], [5, 40], [1, 48], [-4, 40], [-2, 16]])); q.P(sh(trim, -1), m([[-3, 11], [0, 11], [0, 48], [-4, 40], [-2, 16]])); q.P(LINE, m([[-3, 16], [4, 16], [4, 17], [-3, 17]]));
    q.P(shirt, m([[9, 1], [12, 8], [6, 17], [1, 11]])); q.P(s2, m([[-9, 1], [-12, 8], [-6, 17], [-1, 11]]));
    for (const z of [-1, 1]) { const lap = [[z * 9, 2], [z * 14, 5], [z * 22, 22], [z * 17, 25], [z * 20, 29], [z * 1, 56], [z * 0, 50], [z * 11, 14]]; q.P(LINE, m(lap.map(([x, y]) => [x + z, y + 1]))); q.P(z < 0 ? d1 : l1, m(lap)); }
    q.P(d2, m([[0, 54], [1, 54], [1, 100], [0, 100]])); q.R(d2, ...m([[3, 60]])[0], 2, 2);
  },
  shirt(q, { m, skin, c, d1, trim }) { q.P(sh(skin, -1.2), m([[-8, 0], [8, 0], [2, 22], [-2, 22]])); q.P(d1, m([[-11, 1], [-8, 1], [-2, 22], [-3, 26]])); q.P(sh(c, 0.7), m([[11, 1], [8, 1], [2, 22], [3, 26]])); q.P(trim, m([[-1, 24], [0, 24], [0, 60], [-1, 60]])); for (const y of [30, 40, 50]) q.R(trim, ...m([[1, y]])[0], 2, 2); },
  uniform(q, { m, c, d1, d2, trim }) { q.P(LINE, m([[-11, 0], [11, 0], [12, 12], [-12, 12]])); q.P(c, m([[-10, 0], [10, 0], [11, 11], [-11, 11]])); q.P(d1, m([[-10, 0], [-2, 0], [-1, 11], [-11, 11]])); q.P(trim, m([[3, 4], [8, 4], [8, 8], [3, 8]])); q.P(sh(trim, -1), m([[-8, 4], [-3, 4], [-3, 8], [-8, 8]])); q.P(d2, m([[0, 12], [1, 12], [1, 100], [0, 100]])); for (let y = 18; y < 80; y += 11) q.R(trim, ...m([[3, y]])[0], 3, 3); for (const z of [-1, 1]) { q.P(LINE, m([[z * 13, 32], [z * 28, 32], [z * 28, 45], [z * 13, 45]])); q.P(z < 0 ? d1 : c, m([[z * 14, 37], [z * 27, 37], [z * 27, 44], [z * 14, 44]])); q.P(z < 0 ? d1 : sh(c, 0.6), m([[z * 14, 33], [z * 27, 33], [z * 27, 36], [z * 14, 36]])); q.P(z < 0 ? sh(trim, -1) : trim, m([[z * 27, 12], [z * 44, 17], [z * 44, 20], [z * 27, 15]])); } },
  robe(q, { m, skin, shirt, trim, d1 }) { q.P(sh(skin, -1.2), m([[-9, 0], [9, 0], [0, 24]])); q.P(shirt, m([[-12, 0], [-8, 0], [2, 24], [8, 0], [12, 0], [1, 34]])); q.P(sh(trim, -0.8), m([[-14, 0], [-10, 0], [6, 42], [2, 48]])); q.P(trim, m([[10, 0], [15, 1], [-14, 82], [-22, 82]]));  },
  dress(q, { m, skin, trim, d1 }) { q.P(sh(skin, -0.8), m([[-10, 0], [10, 0], [9, 12], [4, 17], [-4, 17], [-9, 12]])); q.P(sh(skin, -1.6), m([[-10, 0], [1, 0], [0, 8], [-9, 12]])); q.P(trim, m([[9, 0], [13, 1], [12, 14], [5, 20], [-5, 20], [-12, 14], [-13, 1], [-9, 0], [-9, 12], [-4, 17], [4, 17], [9, 12]])); q.P(d1, m([[-10, 34], [0, 38], [10, 34], [10, 35], [0, 40], [-10, 35]])); },
};
// the body, 140x100. pose: 'fold', 'down' or 'prop'. The arms are the same for everybody, the chest is what differs.
export function paintBody(p, o, pose, slump = 0) {
  const X = BW / 2, z = o.build || (o.soft ? 0.9 : 1), n = slump, m = at(X, 0, z), c = o.coat || '#7a6a5c', d1 = sh(c, -0.9), d2 = sh(c, -1.8), l1 = sh(c, 0.55), skin = o.skin || '#c08a62';
  const k = kit(o, BW, BH, X, { pose, m, c, d1, d2, l1, skin, shirt: o.shirt || '#d9d0c0', trim: o.trim || '#5a4a4c' }), mir = pts => pts.map(([x, y]) => [-x, y]);
  if (o.body) return void o.body(p, part, k);
  part(p, BW, BH, (q, cut) => {
    q.P(c, m([[-9, 0], [9, 0], [12, 7], [25, 11 + n / 2], [37, 16 + n], [44, 25 + n], [46, 100], [-46, 100], [-44, 25 + n], [-37, 16 + n], [-25, 11 + n / 2], [-12, 7]])); cut();
    q.P(d1, m([[-60, 0], [-12, 0], [-16, 30], [-12, 100], [-60, 100]])); q.P(l1, m([[12, 7], [25, 11 + n / 2], [37, 16 + n], [36, 19 + n], [24, 14 + n / 2], [12, 10]]));
    const f = o.clothes || 'shirt'; if (typeof f === 'function') f(q, k); else CLOTHES[f](q, k);
    q.R(skin, X - 8, 0, 16, 9); q.P(skin, [[X - 8, 9], [X + 8, 9], [X + 2, 14], [X - 2, 14]]); q.R(sh(skin, -0.9), X - 8, 0, 16, 5); q.P(sh(skin, -1.5), [[X - 8, 0], [X + 1, 0], [X, 7], [X - 3, 12], [X - 8, 9]]);
  });
  const up = [[29, 17 + n], [37, 16 + n], [44, 25 + n]], arm = (s, pts, folds) => part(p, BW, BH, (q, cut) => { const g = a => m(s < 0 ? mir(a) : a); q.P(s < 0 ? d1 : c, g(pts)); cut(); if (s > 0) q.P(l1, g([[36, 16 + n], [44, 24 + n], [52, 60], [52, 80], [48, 74], [46, 50], [41, 28 + n]])); else q.P(d2, g([[44, 24 + n], [52, 58], [50, 100], [46, 100], [46, 58], [41, 30 + n]])); for (const a of folds) q.P(s < 0 ? d2 : d1, g(a)); });
  const down = [...up, [48, 60 + n], [49, 100], [35, 100], [33, 62 + n], [29, 40 + n]], creases = [[[31, 26 + n], [35, 38 + n], [40, 46 + n], [34, 42 + n]], [[34, 62 + n], [43, 58 + n], [48, 60 + n], [40, 64 + n]]];
  if (pose === 'fold') {
    part(p, BW, BH, ({ P }, cut) => { P(d1, m([[46, 58], [50, 66], [42, 75], [0, 77], [-24, 73], [-26, 63], [10, 60]])); cut(); P(d2, m([[-30, 70], [50, 70], [50, 80], [-30, 80]])); });
    part(p, BW, BH, ({ P }, cut) => { // the arm on top, all in one: down to the elbow and across
      P(c, m([[-29, 17 + n], [-37, 16 + n], [-44, 25 + n], [-51, 56], [-49, 66], [-41, 71], [-10, 67], [34, 57], [33, 45], [-4, 51], [-29, 53], [-30, 38]])); cut();
      P(d1, m([[-20, 10], [-60, 10], [-60, 60], [-46, 60], [-34, 53], [-29, 53], [-29, 30]])); P(d2, m([[-44, 25 + n], [-60, 50], [-60, 80], [-46, 70], [-47, 56], [-41, 30 + n]])); P(d1, m([[-50, 64], [-10, 62], [36, 52], [36, 60], [-10, 70], [-46, 74]])); P(l1, m([[-28, 53], [-4, 51], [33, 45], [33, 48], [-4, 54], [-28, 56]])); P(d1, m([[-36, 52], [-24, 58], [-14, 60], [-28, 61]])); P(d1, m([[8, 50], [15, 55], [22, 55], [14, 58]]));
    });
    arm(1, [...up, [51, 54], [50, 64], [43, 69], [35, 65], [27, 55], [29, 38]], [[[31, 26 + n], [35, 38], [42, 46], [34, 43]], [[30, 56], [38, 58], [46, 55], [40, 61]]]);
  } else {
    arm(-1, down, creases);
    if (pose === 'prop' && o.prop) { arm(1, [...up, [50, 56], [48, 67], [39, 72], [2, 68], [3, 57], [30, 54], [29, 38]], [[[31, 26 + n], [35, 38], [42, 46], [34, 43]], [[8, 64], [34, 61], [46, 58], [40, 72], [4, 72]]]); }
    else arm(1, down, creases);
  }
  if (o.over) o.over(p, part, k);
  if (pose === 'prop' && o.prop) o.prop(p, part, X + 4, 62);
}
// a linen hat with a dark band, seen a little from above; (x, y) is the middle of its brim
function strawHat(p, part, x, y) {
  const c = '#c9a67a', d = sh(c, -0.9), l = sh(c, 0.6);
  part(p, p.c.canvas.width, p.c.canvas.height, ({ P, E }, cut) => { E(c, x, y, 21, 6); cut(); P(d, [[x - 22, y - 8], [x - 8, y - 8], [x - 8, y + 8], [x - 22, y + 8]]); P(l, [[x + 14, y - 6], [x + 22, y - 6], [x + 22, y + 3], [x + 14, y + 2]]); });
  part(p, p.c.canvas.width, p.c.canvas.height, ({ P }, cut) => { P(c, [[x - 12, y + 1], [x - 11, y - 11], [x - 7, y - 14], [x + 7, y - 14], [x + 11, y - 11], [x + 12, y + 1], [x + 6, y + 3], [x - 6, y + 3]]); cut(); P(d, [[x - 13, y - 15], [x - 6, y - 15], [x - 6, y + 4], [x - 13, y + 4]]); P(l, [[x + 6, y - 13], [x + 12, y - 11], [x + 12, y - 4], [x + 8, y - 4]]); P('#4a3834', [[x - 13, y - 5], [x + 13, y - 5], [x + 13, y + 1], [x + 6, y + 3], [x - 6, y + 3], [x - 13, y + 1]]); P(d, [[x - 5, y - 12], [x + 5, y - 12], [x + 5, y - 11], [x - 5, y - 11]]); });
}
// the friend's small picture, 48x57: the same head at the same size, looking across at the person
export function paintFriend(p, o) {
  const lay = (w, h, f, x, y) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(painter(c.getContext('2d'))); p.c.drawImage(c, x, y); };
  lay(HW, HH, q => paintBehind(q, o), -26, -15); lay(BW, BH, q => paintBody(q, o, 'down'), -46, 46); lay(HW, HH, q => paintHead(q, o, 'listen'), -26, -15);
}

// ---------- the rooms ----------
const P4 = (a, b, c, d) => (u, v) => [(a[0] * (1 - u) + b[0] * u) * (1 - v) + (d[0] * (1 - u) + c[0] * u) * v, (a[1] * (1 - u) + b[1] * u) * (1 - v) + (d[1] * (1 - u) + c[1] * u) * v];
const WIN = P4([326, 56], [448, 44], [448, 170], [326, 150]);   // the window in the side wall, u to the right, v down
export const ROOMS = {
  // a government office in Delhi: the window is in the side wall, so the low sun crosses the room and lands on the wall behind the desk
  office: {
    key: 'office', hat: [38, 208], fan: [176, 48], desk: 178, at: 124, walk: 246,
    back(p) {
      const { R, P } = p, r = rng(7), C = ['#2a1f30', '#352735', '#42303b', '#503a41', '#5d4446'];
      for (let y = 0; y < 270; y++) { const k = Math.min(4, Math.max(0, Math.floor((y - 24) / 34))); R(C[k], 0, y, 302, 1); }                    // plaster, darker toward the ceiling
      for (let i = 0; i < 34; i++) { const x = 50 + r() * 245, y = 50 + r() * 110; R(C[Math.min(4, Math.max(0, Math.floor((y - 24) / 34) - 1))], x, y, 4 + r() * 13, 1); }
      P('#231a2a', [[302, 0], [480, 0], [480, 270], [302, 270]]); P('#2c2130', [[302, 48], [480, 30], [480, 270], [302, 200]]); R('#17101c', 301, 0, 2, 270); // the side wall is in its own shade
      R('#3c2a30', 0, 143, 301, 3); R('#241822', 0, 146, 301, 34); R('#6a4a44', 0, 142, 301, 1); for (let x = 8; x < 300; x += 26) { R('#1b121c', x, 151, 1, 30); R('#34242c', x + 1, 151, 1, 30); }      // wood panels
      P('#1a121e', [[302, 145], [480, 186], [480, 270], [302, 270]]);
      // shelves with tied bundles of files
      const shelf = (x, y, w, h, n, seed) => { const q = rng(seed); R(LINE, x, y, w, h); R('#4e3530', x + 1, y + 1, w - 2, h - 2); R('#1a111a', x + 3, y + 3, w - 6, h - 5); R('#8a5c44', x + 1, y + 1, w - 2, 1); const rh = Math.floor((h - 4) / n);
        for (let k = 0; k < n; k++) { const b = y + 3 + (k + 1) * rh; R('#5e4036', x + 2, b - 2, w - 4, 2); R('#8a5c44', x + 2, b - 2, w - 4, 1); for (let a = x + 4; a < x + w - 8;) { const bw = 5 + Math.floor(q() * 5), bh = Math.floor(rh * (0.55 + q() * 0.28)), pick = [['#4a2c30', '#6e4038'], ['#3a3a44', '#565660'], ['#6a5644', '#9a8262'], ['#2e3a3c', '#465654']][Math.floor(q() * 4)]; R(pick[0], a, b - 2 - bh, bw, bh); R(pick[1], a + bw - 2, b - 2 - bh, 1, bh); R('#120c16', a + bw, b - 2 - bh, 1, bh); R(mixc(pick[1], '#e0c090', 0.35), a + 1, b - 2 - bh + Math.floor(bh * 0.3), bw - 2, 2); a += bw + 1 + (q() < 0.16 ? 4 : 0); } } };
      shelf(-4, 46, 52, 98, 4, 3); shelf(224, 72, 66, 72, 3, 5);
    },
    // the sun through the shutters, falling on the wall behind the desk
    light({ P }) {
      const bar = (a, b, y) => { const Y = x => y + (212 - x) * 0.15, k = (y - 46) * 0.12; a += k; b += k; P('#a8684a', [[a, Y(a)], [b, Y(b)], [b + 1, Y(b) + 5], [a + 1, Y(a) + 5]]); P('#d8935c', [[a + 1, Y(a) + 1], [b, Y(b) + 1], [b, Y(b) + 3.4], [a + 1, Y(a) + 3.4]]); };
      for (let i = 0; i < 12; i++) { const y = 42 + i * 8.5 + (i > 5 ? 7 : 0); bar(56, 128, y); bar(136, 206, y); }
    },
    // the same light once the shutters are open
    sun({ P }) { const pane = (a, b, y, h) => { const Y = x => y + (212 - x) * 0.15, q = (d, col) => P(col, [[a + d, Y(a) + d], [b - d, Y(b) + d], [b - d + h * 0.12, Y(b) + h - d], [a + d + h * 0.12, Y(a) + h - d]]); q(0, '#a8684a'); q(2, '#c8845a'); }; pane(56, 128, 42, 47); pane(136, 206, 42, 47); pane(62, 134, 98, 48); pane(142, 212, 98, 48); },
    shut(p) { frame(p); for (const [a, b] of [[0.02, 0.49], [0.51, 0.98]]) leaf(p, (u, v) => WIN(a + (b - a) * u, 0.02 + v * 0.96)); },
    open(p) {
      const { c } = p, r = rng(9); frame(p); const inside = (x, y) => { const u = (x - 326) / 122; return x >= 329 && x < 446 && y > 56 - 12 * u + 3 && y < 150 + 20 * u - 3; };
      const dot = (col, x, y, w = 1, h = 1) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (inside(Math.round(x) + i, Math.round(y) - 24 + j)) { c.fillStyle = col; c.fillRect(Math.round(x) + i, Math.round(y) - 24 + j, 1, 1); } };
      const SKY = ['#c8685a', '#dc8058', '#ee9c5c', '#f8ba6c', '#fdd488', '#ffe6a8']; for (let y = 36; y < 210; y++) dot(SKY[Math.min(5, Math.floor((y - 36) / 16))], 326, y, 124);
      for (let y = -9; y <= 9; y++) { const q = Math.round(Math.sqrt(90 - y * y)); dot('#fff6d0', 418 - q, 112 + y, q * 2); }
      for (const [x, w, h, k] of [[326, 24, 26, 0], [348, 20, 36, 0], [366, 30, 22, 0], [394, 18, 34, 0], [410, 40, 20, 0]]) { dot('#a85c56', x, 146 - h, w, h + 10); dot('#e89a68', x, 146 - h, w, 1); }
      for (let y = 0; y < 13; y++) { const q = Math.round(11 * Math.sqrt(1 - ((12 - y) / 13) ** 2)); dot('#94504f', 358 - q, 100 + y, q * 2); dot('#e89a68', 357 + q, 100 + y, 1); } dot('#94504f', 357, 94, 2, 6);
      for (const [x, w, h] of [[322, 32, 30], [356, 26, 22], [384, 34, 34], [420, 32, 26]]) { dot('#6e3c48', x, 164 - h, w, h + 6); dot('#c87858', x, 164 - h, w, 1); for (let a = x + 4; a < x + w - 6; a += 8) { dot('#4a2838', a, 170 - h, 4, 7); dot('#4a2838', a + 1, 169 - h, 2, 1); } }
      dot('#a8625a', 326, 160, 124, 56); dot('#d08a62', 326, 160, 124, 1); for (let i = 0; i < 24; i++) dot('#bc7458', 326 + r() * 120, 162 + r() * 40, 6 + r() * 14, 1);
      for (const [x, y, q] of [[336, 146, 9], [440, 142, 13]]) { dot('#2c2030', x - 1, y, 3, 20); for (const [a, b, m] of [[0, 0, 1], [-0.6, 0.35, 0.65], [0.65, 0.3, 0.6]]) for (let k = -8; k <= 8; k++) { const h = Math.round(q * m * Math.sqrt(1 - (k / 9) ** 2)); dot('#3a2a34', x + a * q - h, y + b * q + k * m * q / 11, h * 2, 2); if (k < 0) dot('#7a5040', x + a * q + h * 0.2, y + b * q + k * m * q / 11, h * 0.6, 1); } }
      // the crowd: heads and shoulders, near ones bigger, everyone in cotton whites and dusty browns
      const P1 = ['#f2deba', '#dcbc94', '#b8876a', '#e6c8a0', '#8a5a58'], SK = ['#4a2a2c', '#5e3834', '#3a2028'];
      for (let row = 0; row < 4; row++) { const hd = 3 + row, base = 163 + row * 8; for (let x = 324 + r() * 6; x < 450; x += hd * 2 + 1 + r() * (9 - row)) { const y = base + Math.round(r() * 4), w2 = hd * 2 + 1, cl = P1[Math.floor(r() * 5)], dk = mixc(cl, '#4a2a40', 0.5), sk = SK[Math.floor(r() * 3)];
        dot('#2c1826', x - w2 / 2 - 1, y + hd, w2 + 2, 30); dot(dk, x - w2 / 2, y + hd + 1, w2, 30); dot(cl, x + 1, y + hd + 1, w2 / 2 - 1, 30); dot(cl, x - w2 / 2 + 2, y + hd, w2 - 3, 1); dot('#1e121e', x - hd / 2 - (row > 1), y - 1, hd + (row > 1 ? 2 : 0), hd + 1); dot(sk, x - hd / 2, y + 1, hd, hd); dot(mixc(sk, '#e8a070', 0.5), x + hd / 2 - 1, y + 1, 1, hd - 1); } }
      for (const [a, b] of [[-0.13, 0.0], [1.0, 1.15]]) leaf(p, (u, v) => { const q = WIN(a + (b - a) * u, v); return [q[0], q[1] + (a < 0 ? (1 - u) * (v - 0.3) * 8 : u * (v - 0.5) * 6)]; }, true);
    },
    // a high-backed cane chair
    chair(p) { part(p, W, H, ({ P, R }, cut) => { P('#5e3c34', [[82, 190], [80, 84], [84, 76], [96, 72], [152, 72], [164, 76], [168, 84], [166, 190]]); cut(); P('#4a2e2e', [[78, 70], [90, 70], [90, 190], [78, 190]]); R('#8a5c44', 160, 78, 2, 110); R('#8a5c44', 92, 73, 66, 1); P(LINE, [[90, 84], [158, 84], [158, 190], [90, 190]]); P('#8a6a4c', [[91, 85], [157, 85], [157, 190], [91, 190]]); for (let y = 88; y < 190; y += 5) R('#6e5040', 91, y, 66, 1); for (let x = 95; x < 157; x += 5) R('#6e5040', x, 85, 1, 105); R('#5e4438', 91, 85, 66, 2); R('#5e4438', 91, 85, 3, 105); }); },
    desk_(p) {
      const { R, P, E } = p, y = 178, r = rng(4), C = ['#5a3830', '#64402f', '#6e4638', '#784c3a']; R(LINE, 0, y - 1, 480, 1); for (let i = 0; i < 54; i++) R(C[Math.min(3, Math.floor(i / 13))], 0, y + i, 480, 1); R('#a86e4c', 0, y, 480, 1);
      for (let i = 0; i < 60; i++) { const a = 3 + r() * 49; R(i % 2 ? '#80543f' : '#52302b', r() * 480, y + a, 12 + r() * (14 + a), 1); }
      R('#a86e4c', 0, y + 54, 480, 1); R('#38212a', 0, y + 55, 480, 40); R('#1c1018', 0, y + 56, 480, 2); for (let x = 14; x < 480; x += 113) { R('#24141e', x, y + 62, 98, 40); R('#4a2e32', x + 98, y + 62, 1, 40); }
      // a leather writing mat with papers, a brass lamp, an ink stand, a telephone
      P(LINE, [[78, 192], [174, 192], [184, 226], [68, 226]]); P('#3c4440', [[79, 193], [173, 193], [183, 225], [69, 225]]); P('#58625a', [[79, 193], [173, 193], [174, 195], [79, 195]]);
      for (const [a, b, w, col] of [[92, 200, 46, '#b8a58a'], [98, 197, 44, '#e0cfac']]) { P(LINE, [[a + 3, b - 1], [a + w + 1, b - 1], [a + w + 5, b + 19], [a - 3, b + 19]]); P(col, [[a + 4, b], [a + w, b], [a + w + 4, b + 18], [a - 2, b + 18]]); } for (let k = 0; k < 5; k++) R('#94806e', 103 - (k >> 1), 201 + k * 3, 30 - k % 3 * 5, 1);
      part(p, W, H, q => { q.P('#2c2a3c', [[155, 197], [166, 197], [168, 208], [153, 208]]); q.R('#7a7488', 164, 198, 2, 9); q.R('#8a6a4a', 156, 193, 9, 4); });
      part(p, W, H, (q, cut) => { q.P('#2a2632', [[186, 206], [206, 206], [212, 221], [180, 221]]); q.P('#2a2632', [[178, 196], [214, 196], [216, 203], [208, 204], [205, 200], [187, 200], [184, 204], [176, 203]]); cut(); q.R('#6a6070', 180, 197, 33, 1); q.R('#6a6070', 205, 207, 2, 12); q.E('#8a7c74', 196, 213, 5, 4); q.E('#3a3440', 196, 213, 2, 2); });
    },
  },
};
function frame({ P }) { const q = (a, b, c, d) => [WIN(a, b), WIN(c, b), WIN(c, d), WIN(a, d)]; P(LINE, q(-0.075, -0.055, 1.07, 1.055)); P('#5a3c38', q(-0.06, -0.045, 1.055, 1.045)); P('#8a5a44', q(-0.06, -0.045, 1.055, -0.03)); P(LINE, q(-0.01, -0.01, 1.01, 1.01)); P('#7a5040', q(-0.09, 1.03, 1.085, 1.07)); }
function leaf({ P }, at, edge) {
  const q = (a, b, c, d) => [at(a, b), at(c, b), at(c, d), at(a, d)]; P(LINE, q(0, 0, 1, 1)); P(edge ? '#4a3034' : '#40292e', q(0.04, 0.008, 0.96, 0.992)); if (edge) P('#c07a50', q(0.8, 0.008, 0.96, 0.992));
  for (const [a, b] of [[0.04, 0.48], [0.53, 0.96]]) { const n = 11; for (let i = 0; i < n; i++) { const v = a + (b - a) * i / n, h = (b - a) / n; P(edge ? '#2a1a24' : '#f8b45c', q(0.14, v, 0.86, v + h)); if (!edge) P('#ffe29a', q(0.14, v + h * 0.1, 0.86, v + h * 0.36)); P(edge ? '#5a3a38' : '#5a3830', q(0.14, v + h * 0.42, 0.86, v + h)); if (!edge) P('#a86440', q(0.14, v + h * 0.42, 0.86, v + h * 0.56)); } }
}
function fan(p, k) { // four flat blades seen from below, on a rod from the ceiling
  const { R, P } = p, x = 56, y = 14; R(LINE, x - 2, 0, 4, 10); R('#5a4a4c', x, 0, 1, 10);
  for (let i = 0; i < 4; i++) { const a = k * Math.PI / 8 + i * Math.PI / 2, ca = Math.cos(a), sa = Math.sin(a) * 0.2, wx = -Math.sin(a) * 6, wy = Math.cos(a) * 1.7 + 0.9; const q = (d, e) => [x + ca * d + wx * e, y + sa * d + wy * e]; P(LINE, [q(8, -1.2), q(52, -1.5), q(53, 1.5), q(8, 1.2)]); P(ca > 0.2 ? '#7a5648' : '#54393a', [q(10, -0.6), q(51, -0.9), q(51, 0.8), q(10, 0.6)]); }
  R(LINE, x - 7, y - 5, 14, 9); R('#4a4048', x - 6, y - 4, 12, 7); R('#8a7468', x + 2, y - 4, 3, 5);
}

// ---------- the kind ----------
const RX = 218, RW = 254, STEPS = ['scowl', 'doubt', 'away', 'weary', 'give'];
export const KIND = {
  start(Q) {
    const { S, view, spec } = Q, rm = this.rm = typeof spec.room === 'string' ? ROOMS[spec.room] : spec.room, T = this.T = {}, D = rm.desk || 178; this.home = rm.at || 124;
    this.o = typeof spec.who === 'string' ? PEOPLE[spec.who] : spec.who; const pal = typeof spec.friend === 'string' ? PEOPLE[spec.friend] : spec.friend;
    this.steps = spec.steps || STEPS; this.right = 0; this.pose = 'fold'; this.mood = null; this.said = !spec.intro; this.sel = 0; this.painted = 0; this.walking = false; this.last = null; this.fanK = 0; this.intro = null;
    const tex = (k, w, h, f) => canvasTex(S, 'talk_' + k, w, h, f), img = (k, x, y) => { const i = S.add.image(x, y, k).setOrigin(0); view.add(i); return i; }, layer = n => rm[n] ? img(tex(`${rm.key}_${n}`, W, H, p => rm[n](p)), 0, 0) : S.add.container(0, 0);
    layer('back'); T.light = layer('light').setAlpha(0.3); T.sun = layer('sun').setVisible(false); T.shut = layer('shut'); T.open = layer('open').setVisible(false);
    T.fans = (rm.fan ? [0, 1, 2, 3] : []).map(k => img(tex('fan' + k, 112, 30, p => fan(p, k)), rm.fan[0] - 56, rm.fan[1] - 14).setVisible(!k)); layer('chair');
    T.man = S.add.container(this.home, this.sit = D - 82); view.add(T.man);
    if (this.o.behind || BEHIND[this.o.style]) T.man.add(T.back = S.add.image(0, 0, tex(this.o.key + '_behind', HW, HH, p => paintBehind(p, this.o))).setOrigin(0.5, 0));
    T.man.add([T.body = S.add.image(0, 0, this.bodyTex(Q, 'fold', 0)).setOrigin(0.5, 0), T.head = S.add.image(0, 0, this.headTex(Q, this.steps[0])).setOrigin(0.5, 0)]);
    layer('desk_'); if (rm.hat && this.o.prop) T.hat = img(tex(this.o.key + '_prop', 80, 60, p => this.o.prop(p, part, 40, 40)), rm.hat[0] - 40, rm.hat[1] - 40);
    view.add(T.ui = S.add.container(0, 0)); this.put(Q, this.steps[0]);
    // his words
    T.bub = S.add.container(0, 0); T.ui.add(T.bub); const gr = S.add.graphics(); T.bub.add(gr);
    gr.fillStyle(0x120a18).fillRect(RX - 1, 55, RW + 2, 44).fillStyle(0xf3e6c8).fillRect(RX, 56, RW, 42).fillStyle(0xcdb992).fillRect(RX, 96, RW, 2);
    for (let i = 0; i < 24; i++) { const h = 12 - (i >> 1); gr.fillStyle(0x120a18).fillRect(RX - 1 - i, 78 + (i >> 1), 1, h + 2).fillStyle(0xf3e6c8).fillRect(RX - i, 79 + (i >> 1), 1, h); }
    T.bub.add(T.say = Q.text(RX + RW / 2, 76, '', 16, '#1c1420'));
    // the friend's whisper
    T.tip = S.add.container(0, 0); T.ui.add(T.tip); T.tip.add([S.add.rectangle(RX, 109, RW, 46, 0x241a30, 0.95).setOrigin(0).setStrokeStyle(1, 0x7a6880), S.add.image(RX + 1, 99, tex(pal.key + '_small', 48, 56, p => paintFriend(p, pal))).setOrigin(0), T.tipT = Q.text(RX + 50 + (RW - 54) / 2, 132, '', 14, '#ffe6a8')]);
    // your replies
    T.rows = [0, 1, 2].map(i => { const c = S.add.container(0, 0), y = 173 + i * 24, b = S.add.rectangle(RX, y - 11, RW, 22, 0x1a1224, 0.95).setOrigin(0), a = Q.text(RX + 9, y, '\u25B6', 11, '#ffd75e'), t = Q.text(RX + 18, y, '', 15, '#f3ecdc', { ox: 0, align: 'left' }); c.add([b, a, t]); T.ui.add(c); return { c, b, a, t, y }; });
    T.hint = Q.text(RX + RW / 2, 254, '', 13, '#e8d4b0'); T.ui.add(T.hint);
  },
  // each picture is painted once; the ones still to come are painted one per moment while the player reads
  headTex(Q, mood, say = '') { return canvasTex(Q.S, `talk_${this.o.key}_${mood}${say}`, HW, HH, p => paintHead(p, this.o, mood, say)); },
  bodyTex(Q, pose, slump) { return canvasTex(Q.S, `talk_${this.o.key}_${pose}${slump}`, BW, BH, p => paintBody(p, this.o, pose, slump)); },
  mind() { return this.steps[Math.min(this.steps.length - 1, Math.round(this.right * (this.steps.length - 1) / this.total))]; },
  put(Q, mood) {
    const { T, o } = this, f = MOODS[mood]; let a = f.arms === 'same' ? this.pose : f.arms; if (a === 'fold' && o.fold === false || a === 'prop' && !o.prop) a = 'down';
    this.mood = mood; this.wait = null; this.pose = a; T.body.setTexture(this.bodyTex(Q, a, f.slump)); T.head.setTexture(this.headTex(Q, mood)).setPosition(f.dx, 5 - CHIN + f.dy); if (T.back) T.back.setPosition(f.dx, 5 - CHIN + f.dy);
  },
  // fits a line in its box, then narrows it so no word is left alone on the last row
  neat(Q, t, s, w, h, size) { Q.fit(t.setText(s), w, h, size); const tall = t.height; let k = w; while (k > w * 0.5) { t.setWordWrapWidth(k - 8); if (t.height > tall) break; k -= 8; } t.setWordWrapWidth(k); const rows = t.getWrappedText(s).map(x => x.trim()).join('\n'); t.setWordWrapWidth(null).setText(rows); },
  words(Q, s) { const { T } = this; T.bub.setVisible(!!s); this.neat(Q, T.say, s || '', RW - 16, 40, 16); this.talkTill = s ? Q.t + Math.min(1.6, 0.35 + s.length * 0.022) : 0; },
  show(Q, it) {
    const { T } = this; this.total = Q.total; this.put(Q, this.mind()); T.ui.setVisible(true); T.tip.setVisible(false); T.rows.forEach(r => r.c.setVisible(false)); this.ready = false; this.openAt = 0; this.words(Q, '');
    if (!this.said) { this.intro = true; T.tip.setVisible(true); this.neat(Q, T.tipT, Q.spec.intro, RW - 60, 42, 14); T.hint.setText('SPACE to go on'); return; }
    this.lay(Q, it);
  },
  lay(Q, it) {
    const { T } = this; this.intro = false; this.said = true; T.tip.setVisible(false); T.hint.setText('');
    const old = this.last && this.last.say === it.say ? this.last : null; this.list = old ? old.list : shuffle(it.replies.map(r => ({ ...r }))); this.last = { say: it.say, list: this.list };
    this.sel = this.list.findIndex(r => !r.tried); this.words(Q, it.say); sfx.play('talk'); this.it = it; this.shown = Q.t; this.stage = 0; if (old) this.stage = 1, this.reveal(Q, 1), this.reveal(Q, 2);
  },
  reveal(Q, n) { // 1 the whisper, 2 the replies
    const { T } = this; this.stage = n;
    if (n === 1) { T.tip.setVisible(true); this.neat(Q, T.tipT, this.it.tip, RW - 60, 42, 14); }
    else { T.rows.forEach((r, i) => { r.c.setVisible(i < this.list.length).setY(0); if (this.list[i]) Q.fit(r.t.setText(this.list[i].t), RW - 24, 20, 15); }); T.hint.setText('Up and Down to choose     SPACE to say it'); this.ready = true; this.openAt = Q.t; this.mark(); }
  },
  mark() { this.T.rows.forEach((r, i) => { const on = i === this.sel, x = this.list[i]; if (!x) return; r.a.setVisible(on); r.b.setFillStyle(on ? 0x4a3450 : 0x1a1224, on ? 1 : 0.94).setStrokeStyle(1, on ? 0xffd75e : 0x5a4c68); r.t.setAlpha(x.tried ? 0.38 : 1).setColor(on ? '#fff6dc' : '#d8ccc4'); }); },
  key(Q, code) {
    const go = code === 'Space' || code === 'Enter';
    if (this.intro) { if (go && Q.t > 0.5) { sfx.play('select'); this.lay(Q, Q.item); } return; }
    if (!this.ready) { if (go && Q.t - this.shown > 0.3) this.reveal(Q, this.stage + 1); return; }
    const d = code === 'ArrowUp' || code === 'ArrowLeft' ? -1 : code === 'ArrowDown' || code === 'ArrowRight' ? 1 : 0;
    if (d) { do this.sel = (this.sel + d + this.list.length) % this.list.length; while (this.list[this.sel].tried); sfx.play('select'); this.mark(); return; }
    if (go && Q.t - this.openAt > 0.35) this.tell(Q, this.list[this.sel]);
  },
  tell(Q, r) {
    const { T } = this, it = Q.item, good = it.replies.find(x => x.ok), pass = r.ok || it.back; this.ready = false; T.hint.setText(''); T.tip.setVisible(false);
    T.rows.forEach((o, i) => o.c.setVisible(this.list[i] === r).setY(this.list[i] === r ? 124 - o.y : 0)); if (!r.ok) r.tried = true;
    if (pass && !r.ok) Q.fit(T.rows[this.list.indexOf(r)].t.setText(good.t), RW - 24, 20, 15);
    Q.answer(!!r.ok, r.ok ? it.why : it.back ? 'Your friend answers for you this time.' : r.back);
    if (pass) {
      const n = ++this.right; this.words(Q, ''); sfx.play('hit'); this.put(Q, 'struck');
      Q.tween({ targets: T.man, x: { from: this.home - 5, to: this.home }, duration: 260, ease: 'Quad.out', onUpdate: () => { T.man.x = Math.round(T.man.x); } });
      Q.later(0.75, () => { if (Q.phase !== 'why' || this.right !== n) return; this.put(Q, this.mind()); this.words(Q, good.back); });
    } else {
      // the same argument again at once: it is a talk, so it does not wait until the end
      Q.foot.setVisible(false); if (Q.queue.length > 1) Q.queue.unshift(Q.queue.pop());
      this.put(Q, r.mood || (this.right % 2 ? 'hard' : 'smirk')); this.words(Q, r.back);
    }
  },
  tick(Q, dt) {
    const { T } = this, t = Q.t; if (!T || !T.body.active) return;
    const k = Math.floor(t * 11) % 4; if (k !== this.fanK) { this.fanK = k; T.fans.forEach((f, i) => f.setVisible(i === k)); }
    const want = 0.3 + 0.64 * this.right / Q.total; if (T.light.alpha < want) T.light.alpha = Math.min(want, T.light.alpha + dt * 0.3);
    if (!this.walking) T.man.y = this.sit + (Math.sin(t * 1.7) > 0.2 ? 1 : 0);                     // breathing
    if (this.intro === false && Q.phase === 'open' && !this.ready) { if (this.stage === 0 && t - this.shown > 1.3) this.reveal(Q, 1); else if (this.stage === 1 && t - this.shown > 2.8) this.reveal(Q, 2); }
    // blinking and talking
    let say = null; if (t < this.talkTill) say = Math.floor(t * 8) % 2 ? 'talk' : null; else if (t % 3.4 < 0.13 && MOODS[this.mood].eye > 0 && this.mood !== 'struck') say = 'blink';
    if (say !== this.wait) { this.wait = say; T.head.setTexture(this.headTex(Q, this.mood, say || '')); }
    if (this.painted < 12 && t - (this.paintAt || 0) > 0.12) { const m = [...this.steps, 'smirk', 'struck', 'hard'], i = this.painted++; this.paintAt = t; if (i < m.length) { this.headTex(Q, m[i]); this.bodyTex(Q, MOODS[m[i]].arms === 'fold' && this.o.fold !== false ? 'fold' : 'down', MOODS[m[i]].slump); } }
  },
  // They get up, take their hat, walk to the window and it opens. Or they stay and smile. Or the scene plays its own ending.
  done(Q) {
    const { T, rm, sit } = this, how = Q.spec.ending || 'window'; T.ui.setVisible(false); this.walking = true; this.talkTill = 0;
    if (typeof how === 'function') return void how(Q, T, this);
    const light = () => { T.shut.setVisible(false); T.light.setVisible(false); T.sun.setVisible(true); T.open.setVisible(true); sfx.play('drum'); const f = Q.S.add.rectangle(0, 0, W, H, 0xffd890, 0.45).setOrigin(0); Q.view.add(f); Q.tween({ targets: f, alpha: 0, duration: 900 }); };
    if (how === 'stay') { this.walking = false; this.put(Q, 'glad'); Q.later(1, light); return; }
    this.put(Q, 'give'); Q.tween({ targets: T.man, y: sit - 8, duration: 600, ease: 'Sine.inOut', onUpdate: () => { T.man.y = Math.round(T.man.y); } });
    Q.later(0.8, () => { this.put(Q, 'leave'); if (T.hat) T.hat.setVisible(false); sfx.play('select'); });
    Q.later(1.2, () => Q.tween({ targets: T.man, x: rm.walk || 246, duration: 1500, ease: 'Sine.inOut', onUpdate: v => { T.man.x = Math.round(T.man.x); T.man.y = sit - 8 - Math.round(Math.abs(Math.sin(v.progress * Math.PI * 3)) * 2); } }));
    Q.later(2.9, light);
  },
  close() { this.T = null; },
  robot(Q, wantRight) {
    if (this.intro) return 'Space'; if (!this.ready || Q.t - this.openAt < 0.4) return null;
    const i = this.list.findIndex(r => !!r.ok === wantRight && !r.tried); return i === this.sel ? 'Space' : i < this.sel ? 'ArrowUp' : 'ArrowDown';
  },
};

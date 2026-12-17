// Chapter 6, Europe in the Mongol age: the sack of 1204, Russia paying tribute,
// an English parliament, the Hundred Years' War and 1453, the Black Death and
// what came after, and the rift closing. Original art, painted in code.
// Story facts follow Stearns, World Civilizations, 8th ed., chapter 6.

import { rect, poly, oval, blob, curve, stroke, onto, rnd, wash, mix } from '../core/anime.js';
import { W, H, ease, zoomTo, riftTear } from './kit.js';
import { sky, glow, camera, sideWall, frontWall, ribbedDome, rubble, paving, clothFlag, person, tone, hash } from './scenery.js';
import { cloud, fire, plume, thread } from './smoke.js';
import { dk, lt, smear, sheet, rider, bird, tuft, restArm, strands } from './ch3people.js';
import { bigHead, mouthOf, tones } from './closeup.js';
import { party, range } from './ch3.js';
import { farDrom, put } from './ch7people.js';
import { view, burst, moon, stars, twinkle, clamp } from './ch5.js';
import { closeUp } from './ch7.js';

const TAU = Math.PI * 2;
const FAIR = tones('#e8b48c', '#b87864', '#ffd8b0'), RUDDY = tones('#d89c74', '#a06050', '#f8c498');

// ---------------------------------------------------------------- tools for this chapter

// A person on their feet as pictures: four steps of a walk or a sway. Returns move(x, y, step).
export function walker(A, key, size, o, k = 1.3) {
  const h = Math.round(size * k);
  const w = Math.ceil(120 * h / 105) + 8, hh = Math.ceil(h * 1.45) + 8;
  const pic = fr => A.bake(`c6_${key}_${fr}`, w, hh, c => person(c, w / 2, hh - 4, h, { ...o, ph: fr / 4 * TAU }));
  for (let i = 0; i < 4; i++) pic(i);
  const sh = A.add(A.scene.add.ellipse(0, 0, h * 0.55, h * 0.1, 0x140818, 0.45)), im = A.image(pic(0), 0, 0);
  return (x, y, step = 0) => { im.setTexture(pic(((Math.floor(step) % 4) + 4) % 4)).setPosition(Math.round(x - w / 2), Math.round(y - hh + 4)); sh.setPosition(Math.round(x), Math.round(y)); };
}

// Stone laid in courses, as a wall paint for frontWall: lit from the left.
const stone = (cols, { h, seed = 1, shade = 0.6, win = null, lamp = null }) => (u, v) => {
  const up = -v; if (up < 0 || up > h) return null;
  const row = Math.floor(up / 6), bu = u + (row % 2) * 7, n = hash(Math.floor(bu / 14), row, seed);
  let t = up % 6 < 1 || ((bu % 14) + 14) % 14 < 1 ? cols[2] : n > 0.72 ? cols[0] : n < 0.25 ? tone(cols[1], cols[2], 0.4) : cols[1];
  if (up > h - 4) t = tone(cols[0], '#ffffff', 0.12);
  if (win) t = win(u, up) ?? t;
  if (shade && u % 1000 > 0) t = tone(t, '#1c1030', Math.max(0, 0.34 - up / h * 0.34));
  return lamp ? lamp(t, u, up) : t;
};

// A round tower: shaded across its width, crenellated, with arrow slits.
function tower(c, cx, foot, r, h, cols, seed, roof) {
  for (let x = -r; x < r; x++) {
    const k = (x + 0.5) / r, lit = -k * 0.8 + Math.sqrt(1 - k * k) * 0.5, col = lit > 0.55 ? cols[0] : lit > 0.05 ? cols[1] : lit > -0.45 ? tone(cols[1], cols[2], 0.6) : cols[2];
    rect(c, col, cx + x, foot - h, 1, h);
    for (let v = 6; v < h; v += 6) { rect(c, tone(col, '#1c1030', 0.25), cx + x, foot - v, 1, 1); if (((x + 40 + (v % 12 ? 5 : 0)) % 11) === 0) rect(c, tone(col, '#1c1030', 0.25), cx + x, foot - v - 5, 1, 5); }
    if (!roof && ((x + r) % 7) < 4) rect(c, col, cx + x, foot - h - 6, 1, 6);
  }
  for (const v of [h * 0.72, h * 0.42]) { rect(c, '#1c1024', cx - 1, foot - v, 3, 9); rect(c, cols[0], cx - 2, foot - v + 9, 5, 1); }
  rect(c, cols[0], cx - r - 2, foot - h - 1, r * 2 + 4, 2); rect(c, cols[2], cx - r - 2, foot - h + 1, r * 2 + 4, 2);
  if (roof) { poly(c, roof[0], [[cx - r - 3, foot - h - 1], [cx, foot - h - r * 2.1], [cx + r + 3, foot - h - 1]]); poly(c, roof[1], [[cx + 1, foot - h - r * 2.1], [cx + r + 3, foot - h - 1], [cx + r * 0.25, foot - h - 1]]); stroke(c, '#e8bc48', [[cx, foot - h - r * 2.1], [cx, foot - h - r * 2.1 - 6]], 1); }
}

// A wall of stone from x0 to x1 with teeth along the top.
function rampart(c, x0, x1, foot, h, cols, seed, gate) {
  frontWall(c, { x: x0, foot, w: x1 - x0, h, paint: stone(cols, { h, seed }) });
  for (let x = x0; x < x1; x += 12) { rect(c, cols[1], x, foot - h - 6, 7, 6); rect(c, cols[0], x, foot - h - 6, 7, 1); rect(c, cols[2], x + 5, foot - h - 5, 2, 5); }
  if (gate) { const [gx, gw, gh] = gate; const arch = curve([[gx, foot], [gx, foot - gh * 0.65], [gx + gw * 0.2, foot - gh * 0.92], [gx + gw / 2, foot - gh], [gx + gw * 0.8, foot - gh * 0.92], [gx + gw, foot - gh * 0.65], [gx + gw, foot]]); stroke(c, cols[0], arch, 7); poly(c, '#1c0c18', arch); for (const [r, k] of [[gw * 0.45, 0.25], [gw * 0.3, 0.4]]) { c.globalAlpha = k; oval(c, '#f07028', gx + gw / 2, foot - 4, r, gh * 0.4); } c.globalAlpha = 1; }
}

// The domed city behind the walls.
function farCity(c, base, haze, seed) {
  const r = rnd(seed), wallC = tone('#b07870', haze, 0.45);
  for (let x = -10; x < 490; x += 18 + r() * 14) { const h = 14 + r() * 30, w = 12 + r() * 16; rect(c, wallC, x, base - h, w, h); rect(c, tone(wallC, '#ffd0a0', 0.3), x, base - h, 2, h); poly(c, tone('#8c4c4c', haze, 0.35), [[x - 2, base - h], [x + w / 2, base - h - 6], [x + w + 2, base - h]]); for (let j = base - h + 5; j < base - 4; j += 8) rect(c, tone('#3c1c34', haze, 0.3), x + 4, j, 2, 3); }
  const ramp = ['#54385c', '#7c5470', '#a87484', '#d89c90', '#ffd0a8'].map(k => tone(k, haze, 0.3));
  for (const [x, rad, lift] of [[208, 30, 30], [172, 13, 22], [246, 13, 22], [392, 17, 24], [62, 12, 18]]) { rect(c, ramp[2], x - rad - 3, base - lift, rad * 2 + 6, lift); for (let a = -rad + 3; a < rad; a += 7) rect(c, ramp[0], x + a, base - lift + 5, 3, 8); ribbedDome(c, x, base - lift, rad, rad * 0.8, ramp, { to: -1 }); stroke(c, '#ffd870', [[x, base - lift - rad * 0.8 - 8], [x, base - lift - rad * 0.8]], 1); rect(c, '#ffd870', x - 2, base - lift - rad * 0.8 - 6, 5, 1); }
}

const cross6 = (field, mark) => (k, q, r) => Math.abs(q - 0.5) < 0.12 || Math.abs((k - 0.42) * r) < 0.12 ? mark : field;
const ENGLAND = cross6('#f4ecdc', '#c82c30'), CRUSADE = cross6('#f0e4cc', '#b8242c');
const FRANCE = (k, q) => [[0.25, 0.3], [0.65, 0.3], [0.45, 0.72]].some(([a, b]) => Math.abs(k - a) < 0.07 && Math.abs(q - b) < 0.16 || Math.abs(k - a) < 0.12 && Math.abs(q - b - 0.04) < 0.05) ? '#f0c848' : '#28408c';
const OTTOMAN = (k, q, r) => { const x = (k - 0.42) * r, y = q - 0.5; return Math.hypot(x, y) < 0.3 && Math.hypot(x - 0.1, y) > 0.24 ? '#f8ecd0' : '#b82430'; };
const pole = (c, x, y, len) => { stroke(c, '#3c2430', [[x, y], [x, y - len]], 2, 2); oval(c, '#e8bc48', x, y - len, 2, 2); };

// ---------------------------------------------------------------- close ups

// Head and shoulders. o: skin tones, robe, cloak, hair, beard, and what is on the head.
export const facePaint = o => (c, blink, sway) => {
  const t = o.t, S = (p, l) => sheet(c, p, l), robe = o.robe;
  if (o.veil) S(g => { poly(g, dk(o.veil, 0.35), curve([[56, 44], [44, 80], [34 - sway, 130], [30 - sway, 176], [70, 170], [132, 150], [136, 70], [118, 34], [80, 30]], true)); });
  S(g => {
    poly(g, robe, curve([[0, 228], [8, 162], [34, 132], [74, 115], [112, 115], [150, 130], [174, 160], [182, 228]], true));
    onto(g, () => {
      for (let y = 140, j = 0; y < 228; y += 6, j++) for (let x = (j % 2) * 5; x < 184; x += 10) rect(g, j % 3 ? dk(robe, 0.14) : lt(robe, 0.12), x, y, 2, 1);
      smear(g, 0.45, () => { poly(g, '#2c1438', [[0, 120], [44, 120], [30, 170], [36, 228], [0, 228]]); poly(g, '#2c1438', curve([[64, 138], [80, 152], [76, 192], [84, 228], [60, 228], [62, 182]], true)); });
      stroke(g, o.trim, curve([[72, 118], [82, 142], [100, 154], [118, 142], [126, 118]]), 6); stroke(g, lt(o.trim, 0.45), curve([[73, 117], [83, 139], [100, 150], [117, 139], [125, 117]]), 1);
      for (const a of [142, 158]) stroke(g, dk(robe, 0.4), curve([[a, 138], [a + 6, 172], [a + 3, 228]]), 3, 1);
    });
  });
  restArm(c, robe, { hi: lt(robe, 0.3) });
  if (o.clasp) S(g => { oval(g, '#e8bc48', 100, 154, 7, 7); oval(g, o.clasp, 100, 154, 3.6, 3.6); rect(g, '#ffffff', 98, 151, 2, 2); });
  bigHead(c, S, { t, blink, jaw: o.beard ? 'strong' : 'soft', look: o.look ?? [1, 0], iris: o.iris ?? '#3c2414', brow: o.brow, browW: o.beard ? 4 : 2, blush: o.blush ?? 0.14 });
  if (o.beard) S(g => { poly(g, o.beard, curve([[66, 76], [72, 78], [76, 90], [86, 101], [96, 105], [108, 104], [116, 100], [124, 94], [122, 114], [112, 128 + (o.long ?? 0)], [98, 130 + (o.long ?? 0)], [82, 118], [70, 101]], true)); strands(g, Array.from({ length: 12 }, (_, i) => [[72 + i * 4, 92 + Math.min(14, i * 3)], [76 + i * 3.6, 106 + Math.min(10, i * 2)], [80 + i * 3, 119 + Math.min(8, i)]]), [lt(o.beard, 0.25), dk(o.beard, 0.3)]); });
  mouthOf(c, { t, lip: o.lip ?? '#a8544c' }, 107, 99);
  if (o.beard) stroke(c, o.beard, curve([[92, 97], [99, 93], [107, 95], [115, 93], [121, 97]]), 3, 1);
  if (o.hair) S(g => { poly(g, o.hair, curve([[60, 92], [52, 66], [56, 38], [76, 22], [104, 21], [122, 36], [126, 54], [112, 47], [92, 45], [74, 52], [70, 70], [74, 96]], true)); strands(g, [[[62, 40], [58, 62], [66, 92]], [[78, 28], [66, 50], [68, 80]], [[92, 26], [78, 42], [70, 60]], [[104, 28], [116, 36], [122, 48]]], [lt(o.hair, 0.3), dk(o.hair, 0.3)]); });
  if (o.veil) S(g => { const v = o.veil; poly(g, v, curve([[58, 100], [46, 66], [52, 32], [78, 13], [108, 14], [128, 34], [132, 56], [121, 50], [108, 40], [88, 39], [74, 50], [70, 72], [76, 104], [66, 130], [48 - sway, 148]], true)); onto(g, () => { poly(g, dk(v, 0.3), [[40, 20], [62, 24], [56, 70], [64, 150], [36, 150]]); for (let y = 20; y < 140; y += 8) for (let x = 46 + (y % 16) / 2; x < 130; x += 9) rect(g, lt(v, 0.4), x, y, 2, 2); stroke(g, o.band ?? '#e8bc48', curve([[57, 98], [50, 66], [58, 36], [80, 20], [106, 20], [125, 38], [129, 54]]), 3); }); });
  if (o.fur) { S(g => { poly(g, o.fur, curve([[60, 44], [64, 18], [84, 6], [106, 8], [122, 22], [126, 44], [94, 36]], true)); onto(g, () => { poly(g, dk(o.fur, 0.35), [[50, 0], [78, 6], [70, 46], [50, 46]]); stroke(g, '#e8bc48', curve([[92, 9], [96, 24], [94, 38]]), 2); }); }); S(g => { poly(g, '#7c5438', curve([[52, 52], [56, 38], [74, 36], [96, 33], [118, 38], [132, 46], [130, 58], [106, 51], [82, 50], [58, 62]], true)); strands(g, Array.from({ length: 16 }, (_, i) => [[55 + i * 4.8, 55 - Math.min(14, i * 2)], [56 + i * 4.8, 46 - Math.min(9, i)], [55 + i * 4.8, 36]]), ['#b88c60', '#4c2c24']); }); }
  if (o.cap) S(g => { poly(g, o.cap, curve([[54, 54], [56, 30], [76, 14], [104, 14], [124, 28], [142, 46], [116, 46], [92, 42], [70, 48]], true)); onto(g, () => { poly(g, dk(o.cap, 0.35), [[46, 10], [72, 14], [62, 60], [46, 60]]); stroke(g, lt(o.cap, 0.35), curve([[78, 18], [102, 19], [120, 32]]), 2); stroke(g, '#e8bc48', curve([[56, 50], [80, 40], [112, 40], [134, 46]]), 3); }); });
};
const MOURNER = facePaint({ t: FAIR, robe: '#5c3458', trim: '#c89438', veil: '#7c2c48', brow: '#3c1c20', look: [2, 0], clasp: '#2c7c6c' });
const PRINCE = facePaint({ t: RUDDY, robe: '#2c5468', trim: '#d8a840', fur: '#a83c34', beard: '#8c5430', brow: '#4c2818', clasp: '#c83038', blush: 0.2, long: 4 });
const BURGHER = facePaint({ t: FAIR, robe: '#4c6c4c', trim: '#a88c54', cap: '#8c3438', hair: '#6c4428', brow: '#3c2418', look: [2, -1] });
const SURVIVOR = facePaint({ t: tones('#d8a890', '#9c6c6c', '#f0c8b0'), robe: '#54505c', trim: '#8c847c', veil: '#8c8478', band: '#54485c', brow: '#3c2830', blush: 0.04, lip: '#94605c' });

// ---------------------------------------------------------------- 1204: Constantinople is looted

const WALL = ['#e8b48c', '#b88074', '#74485c'];
function sackSky(c) {
  sky(c, { cols: ['#2c1c48', '#5c2c58', '#a84858', '#e07c50', '#f8b868'], y1: 150, stars: 30, sun: { at: [330, 112], r: 15, col: '#ffd088' }, clouds: [[90, 30, 1.3, 5, ['#3c2450', '#6c3c60', '#c86c68']], [320, 34, 1.5, 9, ['#3c2450', '#6c3c60', '#c86c68']], [440, 78, 0.9, 14, ['#6c3458', '#b05860', '#f0986c']], [170, 84, 0.8, 3, ['#6c3458', '#b05860', '#f0986c']]] });
  farCity(c, 138, '#c86c68', 11);
  rampart(c, -10, 490, 182, 58, WALL, 3, [206, 68, 52]);
  for (const x of [34, 150, 300, 452]) tower(c, x, 182, 20, 88, ['#f0bc90', '#b88074', '#6c4054'], x);
  paving(c, camera(240, 150), 182, ['#b07c74', '#8c5c68', '#5c3c54', '#2c1c38'], { line: '#2c1428', light: '#ffc890' });
  rubble(c, { x0: 300, x1: 480, y0: 190, y1: 220, n: 46, seed: 8, cols: ['#a86c60', '#7c4c54', '#c89078', '#5c3848'] });
  glow(c, '#ff8830', 240, 176, 60, 30, 0.5);
  // close to us: the drums of a toppled marble column
  for (const [x, y, rx, ry] of [[446, 214, 24, 13], [404, 222, 18, 10]]) { smear(c, 0.5, () => oval(c, '#1c1024', x - 6, y + ry, rx + 8, 4)); rect(c, '#7c5c70', x - rx, y - ry, rx * 2, ry * 2); for (let u = -rx + 4; u < rx; u += 6) rect(c, u < 0 ? '#b88c94' : '#4c3050', x + u, y - ry, 2, ry * 2); oval(c, '#a88490', x - rx, y, 6, ry); oval(c, '#7c5870', x - rx, y, 3, ry * 0.6); rect(c, '#e8b0a0', x - rx, y - ry, rx * 2, 1); }
}
function sack(A) {
  A.image(A.bake('c6_sack', W, H, sackSky));
  A.live((c, f) => {
    plume(c, f, 118, 100, { h: 100, r0: 4, r1: 17, wind: 30, n: 18, seed: 2, cols: ['#341c38', '#54304c', '#8c5460', '#d8886c'] });
    plume(c, f + 30, 378, 92, { h: 96, r0: 3, r1: 15, wind: 26, n: 16, seed: 7, cols: ['#341c38', '#54304c', '#8c5460', '#d8886c'] });
    fire(c, f, 118, 108, { w: 24, h: 22, seed: 1 }); fire(c, f, 378, 100, { w: 20, h: 18, seed: 4 });
    for (const [x, y, d, s] of [[150, 94, 1, 2], [300, 94, -1, 5], [34, 94, 1, 8]]) { pole(c, x, y, 34); clothFlag(c, f, x, y - 33, 30, 16, { design: CRUSADE, dir: d, seed: s, warm: '#ffb060' }); }
    for (let i = 0; i < 7; i++) bird(c, ((i * 83 + f * 1.3) % 560) - 40, 30 + (i * 23) % 44, 0.55, f, i, '#341c40');
    for (let i = 0; i < 30; i++) { const k = ((f * 0.7 + i * 11) % 90) / 90; rect(c, k < 0.4 ? '#ffd070' : '#e06030', 90 + (i * 47) % 320 + Math.sin(f / 5 + i) * 4, 180 - k * 120, 1, 1); }
  });
  // crusaders carry the city's treasure out of the gate
  const gold = (kind) => (g, x, y, s) => { if (kind === 'chest') { rect(g, '#7c4428', x - 9 * s, y - 8 * s, 18 * s, 12 * s); rect(g, '#e8bc48', x - 9 * s, y - 8 * s, 18 * s, 3 * s); rect(g, '#e8bc48', x - 2 * s, y - 6 * s, 4 * s, 5 * s); } else if (kind === 'stick') { stroke(g, '#e8bc48', [[x, y + 8 * s], [x, y - 22 * s]], Math.max(1, 3 * s)); stroke(g, '#e8bc48', curve([[x - 10 * s, y - 22 * s], [x, y - 13 * s], [x + 10 * s, y - 22 * s]]), Math.max(1, 2 * s)); for (const a of [-10, 0, 10]) rect(g, '#fff4b0', x + a * s - 1, y - 27 * s, 2, 4); } else { stroke(g, '#8c5c38', [[x, y + 30 * s], [x + 3 * s, y - 40 * s]], Math.max(1, 3 * s)); poly(g, '#dce4f0', [[x + s, y - 40 * s], [x + 4 * s, y - 54 * s], [x + 7 * s, y - 40 * s]]); } };
  const knight = (coat, kind) => ({ coat, legs: '#5c5868', skin: '#d89c78', hat: 'cap', hatCol: '#9098ac', hold: gold(kind), sash: '#6c4428', arm: kind === 'spear' ? 'down' : 'carry', light: -1, glowCol: '#ffa858' });
  const men = [['k1', 62, knight('#e8dcc4', 'chest'), 0, 206], ['k2', 60, knight('#a83038', 'spear'), 62, 218], ['k3', 62, knight('#8c90a4', 'stick'), 128, 208], ['k4', 58, knight('#e8dcc4', 'spear'), 190, 221], ['k5', 60, knight('#3c5c8c', 'chest'), 262, 212]].map(([k, h, o, off, y]) => ({ move: walker(A, k, h, o), off, y }));
  const her = closeUp(A, 'c6_mourner', false, -22, 46, MOURNER, 2);
  let at = -1, now = 0;
  return {
    tick(t, say) {
      if (say.line >= 1 && at < 0) at = t; now = t;
      const go = t * 0.016 + (at < 0 ? 0 : (now - at) * 0.022);
      men.forEach((m, i) => m.move(((m.off + go) % 330) + 190, m.y, t / 170 + i));
      her(t);
      zoomTo(A, 1.07 - 0.07 * ease(t / 8000), 230, 110);
    }
  };
}

// ---------------------------------------------------------------- Russia under the Mongols

function logHouse(c, x, base, w, h, lit) {
  for (let y = base - h, j = 0; y < base; y += 6, j++) { rect(c, j % 2 ? '#4c2c38' : '#5c3840', x, y, w, 5); rect(c, '#8c6470', x, y, w, 1); rect(c, '#2c1830', x, y + 5, w, 1); oval(c, '#7c5450', x, y + 3, 3, 3); oval(c, '#7c5450', x + w, y + 3, 3, 3); oval(c, '#3c2028', x, y + 3, 1, 1); }
  poly(c, '#7c78b0', [[x - 9, base - h + 2], [x + w / 2, base - h - w * 0.4], [x + w + 9, base - h + 2]]);
  poly(c, '#e8ecff', [[x - 9, base - h - 3], [x + w / 2, base - h - w * 0.4 - 6], [x + w + 9, base - h - 3], [x + w + 8, base - h + 1], [x + w / 2, base - h - w * 0.4], [x - 8, base - h + 1]]);
  for (let i = 0; i < w + 14; i += 7) rect(c, '#c8d0f4', x - 6 + i, base - h + 2, 2, 2 + (i * 7) % 5);
  for (const u of [0.18, 0.62]) { const wx = x + w * u; rect(c, '#2c1830', wx - 1, base - h + 9, 13, 14); rect(c, lit ? '#ffc060' : '#1c2448', wx + 1, base - h + 11, 9, 10); rect(c, '#2c1830', wx + 5, base - h + 11, 1, 10); rect(c, '#e8ecff', wx - 2, base - h + 22, 15, 2); if (lit) glow(c, '#ffb050', wx + 5, base - h + 16, 18, 14, 0.4); }
}
function pine(c, x, base, h, col, snow) { rect(c, '#2c1c34', x - 1, base - h * 0.2, 3, h * 0.2); for (let i = 0; i < 4; i++) { const y = base - h * 0.15 - i * h * 0.2, w = h * (0.3 - i * 0.05); poly(c, col, [[x - w, y], [x, y - h * 0.3], [x + w, y]]); poly(c, snow, [[x - w, y], [x, y - h * 0.3], [x - w * 0.25, y - h * 0.08]]); } }
function winter(c) {
  sky(c, { cols: ['#0c0c2c', '#1c1c4c', '#343474', '#5c549c'], y1: 156, stars: 110, clouds: [[120, 36, 1.2, 7, ['#242450', '#3c3870', '#7c74b4']], [400, 70, 0.9, 12, ['#242450', '#3c3870', '#7c74b4']]] });
  moon(c, 56, 46, 14);
  const r = rnd(31);
  for (let i = 0; i < 64; i++) pine(c, i * 8 - 6 + r() * 6, 146 + r() * 8, 26 + r() * 22, '#242858', '#5c609c');
  wash(c, ['#a8b0e0', '#8c90c8', '#6c6ca8', '#48447c'], 150, H);
  for (let i = 0; i < 40; i++) { const y = 156 + r() * r() * 100; smear(c, 0.4, () => oval(c, i % 2 ? '#d0d8fc' : '#6c6cac', r() * W, y, 14 + (y - 150) * 0.6, 2 + (y - 150) * 0.03)); }
  logHouse(c, 18, 176, 62, 40, true); logHouse(c, 372, 180, 72, 44, true); logHouse(c, 300, 162, 44, 28, true);
  // a small wooden church: two tiers of logs, a drum and a dome
  logHouse(c, 110, 166, 56, 34, false);
  for (const [x, y, r2] of [[138, 116, 11], [120, 130, 6], [158, 130, 6]]) { rect(c, '#5c3840', x - r2 * 0.6, y, r2 * 1.2, 16); ribbedDome(c, x, y, r2, r2 * 1.2, ['#1c3048', '#2c5468', '#448088', '#78b4ac', '#d0f0e0'], { to: -1 }); stroke(c, '#e8bc48', [[x, y - r2 * 1.2 - 9], [x, y - r2 * 1.2]], 1); rect(c, '#e8bc48', x - 2, y - r2 * 1.2 - 6, 5, 1); }
  for (const [x, y, h] of [[2, 214, 74], [468, 210, 84]]) pine(c, x, y, h, '#1c1c44', '#8c94d0');
  for (let i = 0; i < 46; i++) { const y = 182 + i * 1.8; oval(c, '#5c5890', 250 - i * 3 + (i % 2) * 8, y, 2 + i * 0.05, 1); }
}
function road(c) {
  sky(c, { cols: ['#3c6cb8', '#68a0d8', '#a8d0e8', '#f8e4c0'], y1: 130, sun: { at: [398, 56], r: 14, col: '#fff0b8' }, clouds: [[100, 40, 1.4, 8, ['#a8b8e0', '#e0e8f8', '#ffffff']], [300, 66, 0.9, 4, ['#a8b8e0', '#e0e8f8', '#ffffff']], [450, 98, 0.7, 19, ['#b8b8d8', '#e8e4f0', '#ffffff']]] });
  range(c, [[30, 72], [80, 100], [132, 62], [196, 104], [262, 82], [330, 108], [392, 78], [450, 100]], 130, ['#8c8cc0', '#60609c', '#f4f4ff', '#b8bce0']);
  wash(c, ['#d8b878', '#b8a460', '#90884c', '#5c5c3c'], 128, H);
  const r = rnd(14); for (let i = 0; i < 26; i++) smear(c, 0.35, () => oval(c, i % 2 ? '#f0d890' : '#706c40', r() * W, 134 + r() * r() * 110, 30 + r() * 60, 2 + r() * 4));
  poly(c, '#e8cc98', curve([[-10, 208], [120, 188], [250, 182], [360, 158], [430, 134], [456, 134], [420, 164], [330, 196], [200, 214], [60, 236], [-10, 252]], true));
  for (const k of [0.3, 0.7]) stroke(c, '#b89468', curve([[-10, 208 + 44 * k], [120, 188 + 40 * k], [250, 182 + 28 * k], [360, 158 + 22 * k], [442, 134]]), 2);
  for (let i = 0; i < 90; i++) { const y = 140 + r() * 120; tuft(c, r() * W, y, 3 + (y - 130) * 0.05, r() * 2 - 1, ['#6c6438', '#a89c54', '#e8d478']); }
}
function tribute(A) {
  const old = view(A, B => {
    B.image(B.bake('c6_winter', W, H, winter));
    B.live((c, f) => {
      thread(c, f, 62, 116, { h: 56, wind: 14, cols: ['#6c6ca8', '#a0a0d0', '#d8dcf8'] }); thread(c, f + 40, 424, 112, { h: 60, wind: 12, cols: ['#6c6ca8', '#a0a0d0', '#d8dcf8'] });
      twinkle(c, f, 6, 80);
      rider(c, 306, 212, 1.3, f * 0.25, 1, { dir: -1, coat: '#5c3848', horse: '#6c4430', hat: 'fur', bow: true, speed: 0.15 });
      rider(c, 376, 202, 1.1, f * 0.25, 3, { dir: -1, coat: '#2c5464', horse: '#3a2820', hat: 'helm', bow: false, speed: 0.15 });
      // the tribute: chests, sacks and a stack of furs on the snow
      for (const [x, y] of [[236, 210], [252, 214]]) { rect(c, '#3c2030', x - 9, y - 11, 20, 12); rect(c, '#8c5030', x - 8, y - 10, 18, 10); rect(c, '#e8bc48', x - 8, y - 7, 18, 2); rect(c, '#e8bc48', x, y - 8, 3, 4); }
      for (let i = 0; i < 6; i++) { oval(c, '#2c1828', 224, 216 - i * 3, 13, 3); oval(c, ['#8c5c38', '#c89c68', '#5c3830'][i % 3], 224, 215 - i * 3, 12, 2); }
      for (let i = 0; i < 90; i++) { const d = 1 + i % 3; rect(c, i % 3 ? '#e8f0ff' : '#ffffff', ((i * 61 + Math.sin(f / 9 + i) * 8 - f * d * 0.5) % 500 + 500) % 500 - 10, (i * 37 + f * d * 0.9) % 225, d > 2 ? 2 : 1, d > 2 ? 2 : 1); }
    });
    const boyar = walker(B, 'boyar', 58, { coat: '#3c6c54', legs: '#4c2c30', skin: '#d89c78', hair: '#8c5430', hat: 'felt', hatCol: '#7c5438', gown: true, sash: '#c8a040', arm: 'carry', dir: 1, light: -1, glowCol: '#c8d0ff' });
    const man = walker(B, 'porter', 54, { coat: '#8c3c40', legs: '#3c2c38', skin: '#d89c78', hat: 'cap', hatCol: '#5c3830', gown: true, arm: 'carry', dir: 1, bend: 0.12, glowCol: '#c8d0ff', hold: (g, x, y, s) => { oval(g, '#c89c68', x, y - 4 * s, 12 * s, 9 * s); } });
    const prince = closeUp(B, 'c6_prince', false, -20, 46, PRINCE, 3);
    return { boyar, man, prince };
  });
  const far = view(A, B => {
    B.image(B.bake('c6_road', W, H, road));
    B.live((c, f) => {
      for (let i = 0; i < 5; i++) { const x = ((i * 62 + f * 0.7) % 560) - 40, q = x / 480, y = 204 - q * 54; put(c, farDrom(0.55 - q * 0.2, (Math.floor(f / 3) + i * 3) % 8, i % 3, { hide: '#b88050', a: '#a83c3c', b: '#2c6c8c', load: 'bales' }), x, y); }
      for (let i = 0; i < 6; i++) bird(c, ((i * 90 + f * 1.1) % 560) - 40, 34 + (i * 21) % 40, 0.55, f, i, '#4c5478');
    });
    const traders = [['t1', 66, { coat: '#8c2c40', hat: 'felt', hatCol: '#3c2c4c', legs: '#3c2c48', sash: '#e8bc48', gown: true, skin: '#e0a880' }], ['t2', 62, { coat: '#2c5c78', hat: 'turban', hatCol: '#f0e8d8', legs: '#4c3428', skin: '#c88c64', hold: (g, x, y, s) => { stroke(g, '#7c5430', [[x, y - 20 * s], [x, y + 30 * s]], Math.max(1, 2.4 * s)); } }], ['t3', 58, { coat: '#b8883c', hat: 'cap', hatCol: '#7c3430', legs: '#3c4454', bend: 0.14, skin: '#e0a880', hold: (g, x, y, s) => { oval(g, '#7c5c48', x - 16 * s, y - 18 * s, 13 * s, 12 * s); } }]].map(([k, h, o]) => walker(B, k, h, { ...o, glowCol: '#fff0c0' }));
    return { traders };
  });
  far.show(false);
  let cut = -1;
  return {
    tick(t, say) {
      if (say.line >= 1 && cut < 0) cut = t;
      old.show(cut < 0); far.show(cut >= 0);
      old.boyar(196, 217, Math.sin(t / 700) > 0 ? 0 : 2); old.man(160, 210, t / 400); old.prince(t);
      if (cut >= 0) { const s = (t - cut) * 0.014; far.traders.forEach((m, i) => m(96 + i * 72 + s, 220 - i * 10 - s * 0.16, t / 180 + i)); }
      if (cut < 0) zoomTo(A, 1 + 0.05 * ease(t / 8000), 200, 120); else zoomTo(A, 1.05 - 0.05 * ease((t - cut) / 6000), 260, 110);
    }
  };
}

// ---------------------------------------------------------------- a parliament in the west

const GLASS = ['#c83838', '#2c58a8', '#e0a838', '#2c8c5c', '#7c3c8c', '#5c98d0'];
function lancet(c, x, base, w, h, seed, lit = 1) {
  const p = curve([[x, base], [x, base - h + w * 0.7], [x + w * 0.2, base - h + w * 0.2], [x + w / 2, base - h], [x + w * 0.8, base - h + w * 0.2], [x + w, base - h + w * 0.7], [x + w, base]]);
  stroke(c, '#c8ac9c', p, 9); stroke(c, '#6c5464', p, 3);
  c.save(); c.beginPath(); p.forEach(([a, b], i) => i ? c.lineTo(a, b) : c.moveTo(a, b)); c.clip();
  const r = rnd(seed);
  for (let y = base - h, j = 0; y < base; y += 9, j++) for (let u = x - 7 + (j % 2) * 5; u < x + w; u += 10) { const col = GLASS[(r() * GLASS.length) | 0]; poly(c, mix(col, '#fff0c8', 0.25 * lit), [[u + 5, y], [u + 10, y + 5], [u + 5, y + 9], [u, y + 5]]); poly(c, col, [[u + 5, y + 9], [u + 10, y + 5], [u + 10, y + 9]]); stroke(c, '#241830', [[u, y + 5], [u + 5, y], [u + 10, y + 5], [u + 5, y + 9], [u, y + 5]], 1); }
  rect(c, '#3c2c40', x + w / 2 - 1, base - h, 3, h); c.restore();
}
function hall(c) {
  frontWall(c, { x: 0, foot: 190, w: 480, h: 196, paint: stone(['#9c8490', '#7c6478', '#5c4860'], { h: 196, seed: 9, shade: 0.5 }) });
  for (const [x, w, h, s] of [[52, 40, 112, 3], [134, 40, 112, 6], [216, 48, 140, 9], [306, 40, 112, 12], [388, 40, 112, 15]]) lancet(c, x, 142, w, h, s);
  for (const x of [28, 108, 190, 290, 372, 456]) { rect(c, '#5c4860', x - 7, 0, 14, 190); rect(c, '#b49cac', x - 7, 0, 4, 190); rect(c, '#3c2c48', x + 4, 0, 3, 190); rect(c, '#c8ac9c', x - 10, 60, 20, 5); rect(c, '#c8ac9c', x - 10, 184, 20, 6); }
  // the timber roof
  for (const x of [28, 190, 290, 456]) for (const d of [-1, 1]) stroke(c, '#3c2028', curve([[x, 60], [x + d * 16, 24], [x + d * 66, 4]]), 6, 4);
  rect(c, '#4c2c30', 0, 0, W, 7); rect(c, '#8c5c48', 0, 7, W, 2);
  paving(c, camera(240, 140), 190, ['#8c6c74', '#6c5064', '#48344c', '#241830'], { line: '#1c1024', light: '#ffd8a8', step: 12, wide: 70 });
  // a red carpet to the throne
  poly(c, '#8c2434', [[216, 190], [264, 190], [308, 270], [172, 270]]); for (const d of [-1, 1]) stroke(c, '#d8a840', [[240 + d * 22, 190], [240 + d * 62, 270]], 2);
  // the dais, the throne and its canopy
  rect(c, '#5c3848', 196, 176, 88, 14); rect(c, '#b4887c', 196, 176, 88, 3); rect(c, '#7c5460', 206, 166, 68, 10); rect(c, '#c89c88', 206, 166, 68, 2);
  rect(c, '#3c1c30', 218, 100, 44, 66); rect(c, '#8c2438', 222, 104, 36, 62); for (let y = 110; y < 160; y += 10) for (let x = 227; x < 256; x += 10) rect(c, '#e8bc48', x + ((y / 10) % 2) * 3, y, 2, 2);
  poly(c, '#a82c3c', [[210, 102], [240, 80], [270, 102]]); stroke(c, '#e8bc48', [[210, 102], [240, 80], [270, 102], [210, 102]], 2); for (let x = 212; x < 270; x += 8) rect(c, '#e8bc48', x, 102, 3, 6);
  // benches down both sides
  for (const d of [0, 1]) for (const [y, a, b] of [[198, 50, 176], [220, 14, 160]]) { const x0 = d ? W - b : a, w = b - a; rect(c, '#2c1420', x0 - 2, y - 14, w + 4, 16); rect(c, '#8c5434', x0, y - 12, w, 6); rect(c, '#c88c54', x0, y - 12, w, 1); rect(c, '#5c3428', x0, y - 6, w, 6); }
}
function parliament(A) {
  let at = -1, now = 0;
  A.image(A.bake('c6_hall', W, H, hall));
  A.live((c, f) => {
    for (const x of [78, 160, 332, 414]) smear(c, 0.07 + Math.sin(f / 20 + x) * 0.015, () => poly(c, '#ffe8b8', [[x - 16, 70], [x + 16, 70], [x + 62, 236], [x + 4, 236]]));
    for (let i = 0; i < 36; i++) rect(c, '#fff0c8', 60 + (i * 53 + f * 0.3) % 380 + Math.sin(f / 11 + i) * 3, 60 + (i * 31 + f * 0.25) % 150, 1, 1);
    for (const [x, d, design] of [[92, 1, ENGLAND], [388, -1, FRANCE]]) clothFlag(c, f * 0.35, x, 30, 46, 40, { design, dir: d, seed: x });
    for (const x of [190, 290]) { rect(c, '#e8bc48', x - 2, 140, 5, 34); rect(c, '#f4e4c0', x - 1, 130, 3, 10); fire(c, f, x + 0.5, 131, { w: 5, h: 9, seed: x, sparks: 0 }); }
  });
  const sit = (coat, hat, hatCol, extra = {}) => ({ coat, hat, hatCol, gown: true, legs: dk(coat, 0.2), skin: '#e0a880', sash: '#d8a840', glowCol: '#ffe0b0', ...extra });
  const king = walker(A, 'king', 56, sit('#2c3c8c', 'cap', '#f0c848', { view: 'front', hair: '#8c5c30', sash: '#e8ecff', legs: '#8c2438' }));
  const lords = [['l1', 80, 201, sit('#8c2c48', 'cap', '#3c2c3c', { dir: 1 })], ['l2', 120, 202, sit('#e8e0f0', 'wrap', '#a82c3c', { dir: 1, hair: '#c8c0c8' })], ['l3', 160, 200, sit('#5c2c6c', 'felt', '#2c2034', { dir: 1 })], ['l4', 48, 221, sit('#b8343c', 'felt', '#2c2034', { dir: 1 })], ['l5', 112, 222, sit('#2c6c5c', 'cap', '#8c2c40', { dir: 1 })]];
  const commons = [['m1', 396, 201, sit('#8c6c3c', 'felt', '#4c3428', { dir: -1 })], ['m2', 362, 202, sit('#4c6c4c', 'cap', '#8c3438', { dir: -1 })], ['m3', 328, 200, sit('#54546c', 'scarf', '#c8b8a0', { dir: -1 })]];
  const rows = [...lords, ...commons].map(([k, x, y, o]) => ({ move: walker(A, k, k > 'l3' && k < 'm' ? 62 : 54, o), x, y }));
  const speaker = walker(A, 'speaker', 66, sit('#a86c34', 'cap', '#5c2c30', { dir: -1, arm: 'up' }));
  A.live(c => { poly(c, '#f0c848', [[233, 107], [232, 97], [236, 102], [240, 95], [244, 102], [248, 97], [247, 107]]); rect(c, '#a87828', 233, 106, 15, 2); rect(c, '#c83038', 239, 103, 3, 2); });
  const man = closeUp(A, 'c6_burgher', true, 308, 46, BURGHER, 4);
  A.live((c, f) => {
    const o = ease((now - at - 500) / 1400); if (at < 0 || o <= 0) return;
    smear(c, 0.25 * o, () => rect(c, '#8c5cf0', 0, 0, W, H));
    riftTear(c, f, 240, 62, o * 0.72);
  });
  return {
    tick(t, say) {
      if (say.line >= 1 && at < 0) at = t; now = t;
      king(240, 174, t / 700);
      rows.forEach((p, i) => p.move(p.x, p.y, at >= 0 ? t / 160 + i : t / 640 + i * 1.7));
      speaker(296, 216, t / 260);
      man(t);
      zoomTo(A, at < 0 ? 1 + 0.04 * ease(t / 8000) : 1.04 + 0.05 * ease((t - at) / 5000), 240, at < 0 ? 130 : 90);
    }
  };
}

// ---------------------------------------------------------------- the Hundred Years' War, then 1453

const GREY = ['#c4b4b0', '#8c8090', '#544c68'];
function siege(c) {
  sky(c, { cols: ['#242440', '#44406c', '#7c6488', '#c8847c', '#e8ac80'], y1: 150, clouds: [[70, 26, 1.5, 4, ['#201c3c', '#3c3458', '#8c6c80']], [240, 18, 1.6, 8, ['#201c3c', '#3c3458', '#8c6c80']], [420, 30, 1.5, 15, ['#201c3c', '#3c3458', '#8c6c80']], [160, 70, 0.9, 22, ['#3c3050', '#6c5470', '#c89088']], [380, 84, 0.8, 2, ['#3c3050', '#6c5470', '#c89088']]] });
  poly(c, '#5c5478', curve([[-10, 130], [60, 108], [150, 128], [250, 114], [340, 132], [440, 112], [490, 124], [490, 170], [-10, 170]], true));
  poly(c, '#4c4c5c', curve([[-10, 176], [50, 136], [130, 118], [250, 122], [330, 150], [400, 176], [-10, 190]], true));
  rampart(c, 72, 236, 132, 40, GREY, 5, [138, 30, 30]);
  tower(c, 72, 134, 18, 66, GREY, 2); tower(c, 236, 134, 18, 62, GREY, 7);
  tower(c, 116, 118, 13, 66, GREY, 9, ['#7c3440', '#4c2038']); tower(c, 186, 108, 16, 76, GREY, 11, ['#7c3440', '#4c2038']);
  // the breach the cannons made
  poly(c, '#4c4c5c', [[196, 90], [206, 104], [202, 112], [214, 118], [222, 132], [184, 132], [190, 112], [188, 100]]); poly(c, '#2c1c30', [[198, 104], [205, 114], [214, 132], [192, 132], [194, 116]]);
  rubble(c, { x0: 180, x1: 236, y0: 130, y1: 144, n: 40, seed: 3, size: [2, 5], cols: GREY });
  wash(c, ['#6c5c64', '#54485c', '#3c3450', '#1c1830'], 168, H);
  const r = rnd(19); for (let i = 0; i < 220; i++) { const y = 172 + r() * 96; rect(c, i % 3 ? '#8c7470' : '#2c2440', r() * W, y, 2 + r() * (y - 160) * 0.14, 1); }
  for (const [x, y, w] of [[190, 206, 30], [330, 196, 22], [96, 216, 26], [420, 218, 34]]) { oval(c, '#2c2440', x, y, w, 4); oval(c, '#a88890', x + 2, y, w - 6, 2.4); }
}
// A bronze bombard on a timber bed, mouth toward the left.
function cannon(c, x, y, s) {
  c.globalAlpha = 0.45; oval(c, '#140c1c', x, y + 2, 34 * s, 4 * s); c.globalAlpha = 1;
  poly(c, '#2c1828', [[x - 24 * s, y], [x - 18 * s, y - 11 * s], [x + 26 * s, y - 11 * s], [x + 32 * s, y]]); poly(c, '#7c5034', [[x - 22 * s, y - 1], [x - 17 * s, y - 10 * s], [x + 25 * s, y - 10 * s], [x + 30 * s, y - 1]]); rect(c, '#a8784c', x - 16 * s, y - 10 * s, 40 * s, 2);
  stroke(c, '#1c1020', [[x + 22 * s, y - 17 * s], [x - 26 * s, y - 24 * s]], 15 * s, 13 * s); stroke(c, '#8c6c44', [[x + 21 * s, y - 17 * s], [x - 25 * s, y - 24 * s]], 12 * s, 10 * s); stroke(c, '#d8ac68', [[x + 20 * s, y - 20 * s], [x - 24 * s, y - 27 * s]], 3 * s, 2 * s);
  for (const k of [0.1, 0.5, 0.92]) { const a = x - 25 * s + 46 * s * k, b = y - 24 * s + 7 * s * k; stroke(c, '#54402c', [[a, b - 6.5 * s], [a - s, b + 6.5 * s]], 3 * s, 3 * s); }
  oval(c, '#1c1020', x - 26 * s, y - 24 * s, 3 * s, 5 * s);
}
function strait(c) {
  sky(c, { cols: ['#341c48', '#6c2c54', '#b84c50', '#ec8c50', '#f8c878'], y1: 146, stars: 20, sun: { at: [92, 112], r: 17, col: '#ffdc90' }, clouds: [[200, 34, 1.4, 6, ['#3c2050', '#6c3860', '#d07064']], [420, 56, 1.2, 12, ['#3c2050', '#6c3860', '#d07064']]] });
  farCity(c, 132, '#d87860', 23);
  rampart(c, -10, 490, 160, 40, ['#d89878', '#a06468', '#603854'], 8);
  for (const x of [40, 128, 250, 340, 440]) tower(c, x, 160, 15, 60, ['#e0a480', '#a06468', '#583050'], x);
  poly(c, '#2c1428', [[282, 122], [296, 130], [290, 140], [304, 160], [270, 160], [280, 142]]); rubble(c, { x0: 262, x1: 312, y0: 156, y1: 168, n: 34, seed: 6, size: [2, 5], cols: ['#c88c74', '#8c5860', '#603854'] });
  wash(c, ['#b06c60', '#7c4858', '#4c2c48', '#241830'], 158, H);
  const r = rnd(27); for (let i = 0; i < 200; i++) { const y = 170 + r() * 98; rect(c, i % 3 ? '#d8946c' : '#341c38', r() * W, y, 2 + r() * (y - 158) * 0.14, 1); }
}
function war(A) {
  const men = (B, list) => list.map(([k, h, o, x, y]) => ({ move: walker(B, k, h, o), x, y }));
  const gun = (g, x, y, s) => { stroke(g, '#3c2420', [[x - 14 * s, y + 6 * s], [x + 20 * s, y - 4 * s]], Math.max(1, 4 * s)); stroke(g, '#8c94a8', [[x + 6 * s, y - 2 * s], [x + 34 * s, y - 10 * s]], Math.max(1, 3 * s)); };
  const sold = (coat, extra = {}) => ({ coat, hat: 'cap', hatCol: '#8088a0', legs: '#3c3448', skin: '#d89c78', arm: 'carry', light: -1, glowCol: '#ffc888', sash: '#6c4428', ...extra });
  const first = view(A, B => {
    B.image(B.bake('c6_siege', W, H, siege));
    B.live((c, f) => {
      for (const [x, y, d, design, s] of [[116, 24, 1, ENGLAND, 1], [186, 0, 1, ENGLAND, 4], [72, 68, 1, ENGLAND, 6]]) { pole(c, x, y + 28, 24); clothFlag(c, f, x, y + 5, 26, 14, { design, dir: d, seed: s }); }
      for (const [x, s] of [[456, 3], [406, 8]]) { pole(c, x, 190, 78); clothFlag(c, f, x, 113, 42, 24, { design: FRANCE, dir: -1, seed: s }); }
      // the guns speak in turn: flash, smoke, and stone flying off the wall
      [[262, 190, 0.82, 0], [352, 214, 1.2, 33]].forEach(([x, y, s, off]) => {
        const k = (f + off) % 66, back = k < 6 ? (6 - k) * 0.8 : 0;
        cannon(c, x + back, y, s);
        const mx = x - 30 * s, my = y - 25 * s;
        if (k < 3) { oval(c, '#ffa030', mx - 6, my, 14 * s, 8 * s); oval(c, '#fff4b0', mx - 4, my, 8 * s, 5 * s); }
        if (k < 34) for (let i = 0; i < 4; i++) { const q = k / 34, a = q * (30 + i * 9); c.globalAlpha = 0.8 * (1 - q); cloud(c, Math.round(mx - a), Math.round(my - q * i * 7), Math.round((0.12 + q * 0.22) * s * 20) / 20, ['#8c7880', '#c8b4b0', '#f8ece4'], 4 + i); c.globalAlpha = 1; }
        if (k > 6 && k < 30) { const q = (k - 6) / 24; for (let i = 0; i < 9; i++) rect(c, GREY[i % 3], 200 + (i - 4) * q * 9, 108 - Math.sin(q * 3.14) * (8 + i * 2) + q * 30, 3, 3); c.globalAlpha = 0.6 * (1 - q); cloud(c, 202, 112, 0.25, ['#8c7880', '#c8b4b0', '#e8d8d0'], 9); c.globalAlpha = 1; }
      });
      for (let i = 0; i < 110; i++) { const x = ((i * 47 - f * 7) % 520 + 520) % 520 - 20, y = (i * 61 + f * 14) % 230; stroke(c, i % 3 ? '#8c90c0' : '#c8ccf0', [[x, y], [x - 3, y + 8]], 1); }
      for (let i = 0; i < 14; i++) { const k = ((f + i * 5) % 12) / 12, x = (i * 97) % 470, y = 188 + (i * 17) % 40; rect(c, '#c8ccf0', x - k * 5, y, 1, 1); rect(c, '#c8ccf0', x + k * 5, y, 1, 1); }
    });
    return { men: men(B, [['g1', 60, sold('#a8343c', { hold: gun, dir: -1 }), 410, 216], ['g2', 56, sold('#54688c', { dir: -1 }), 306, 196], ['g3', 62, sold('#8c8490', { hold: gun, dir: -1 }), 448, 222], ['g4', 52, sold('#6c7c54', { dir: -1, bend: 0.12 }), 300, 222], ['a1', 40, sold('#3c5c94', { dir: -1, hold: gun }), 130, 186], ['a2', 38, sold('#3c5c94', { dir: -1 }), 100, 180], ['a3', 42, sold('#8c3440', { dir: -1, hold: gun }), 60, 194]]) };
  });
  const fall = view(A, B => {
    B.image(B.bake('c6_strait', W, H, strait));
    B.live((c, f) => {
      for (const [x, y, s] of [[52, 172, 2], [190, 168, 5], [424, 176, 9]]) { pole(c, x, y, 62); clothFlag(c, f, x, y - 61, 34, 20, { design: OTTOMAN, dir: 1, seed: s }); }
      plume(c, f, 330, 112, { h: 86, r0: 3, r1: 14, wind: -24, n: 16, seed: 4, cols: ['#3c1c38', '#5c3048', '#94545c', '#e08c6c'] }); fire(c, f, 330, 118, { w: 18, h: 16, seed: 3 });
      cannon(c, 232, 214, 1.5);
      const k = f % 60;
      if (k < 3) { oval(c, '#ffa030', 182, 176, 24, 13); oval(c, '#fff4b0', 184, 176, 13, 8); }
      if (k < 36) for (let i = 0; i < 4; i++) { const q = k / 36; c.globalAlpha = 0.85 * (1 - q); cloud(c, Math.round(184 - q * (40 + i * 14)), Math.round(176 - q * i * 9), Math.round((0.2 + q * 0.3) * 20) / 20, ['#8c6870', '#d0aca0', '#fff0dc'], 3 + i); c.globalAlpha = 1; }
      for (let i = 0; i < 6; i++) bird(c, ((i * 90 + f * 1.2) % 560) - 40, 36 + (i * 19) % 46, 0.55, f, i, '#341c40');
    });
    const turk = (coat, extra = {}) => ({ coat, hat: 'turban', hatCol: '#f4ecdc', legs: '#4c2c40', skin: '#c88c64', gown: true, sash: '#d8a840', light: -1, glowCol: '#ffb868', ...extra });
    return { men: men(B, [['o1', 64, turk('#a82c34', { hold: gun, dir: -1 }), 312, 214], ['o2', 58, turk('#2c5c68', { dir: -1, arm: 'up' }), 366, 204], ['o3', 68, turk('#3c6c4c', { dir: 1, arm: 'carry', gown: false }), 164, 222], ['o4', 52, turk('#8c5c34', { dir: -1, hold: gun }), 412, 216], ['o5', 46, turk('#a82c34', { dir: -1, hold: gun }), 448, 196]]) };
  });
  fall.show(false);
  let cut = -1;
  return {
    tick(t, say) {
      if (say.line >= 1 && cut < 0) cut = t;
      first.show(cut < 0); fall.show(cut >= 0);
      (cut < 0 ? first : fall).men.forEach((p, i) => p.move(p.x, p.y, t / 420 + i * 1.3));
      if (cut < 0) zoomTo(A, 1.08 - 0.08 * ease(t / 8000), 200, 100); else zoomTo(A, 1 + 0.05 * ease((t - cut) / 6000), 220, 130);
    }
  };
}

// ---------------------------------------------------------------- 1347: the plague, and what came after

// A timber framed house front: dark beams on plaster, leaded windows, shut doors.
const timber = (plaster, seed) => (u, v) => {
  const up = 70 - v; if (up < 0 || up > 196) return null;
  const bay = 34, floor = 50, i = Math.floor(u / bay), fu = u - i * bay, j = Math.floor(up / floor), fv = up - j * floor;
  if (j === 0) { if (fu > 9 && fu < 25 && up < 36 && i % 2) return fu < 11 || fu > 23 || up > 34 ? '#2c1c28' : (fu % 4 < 1 ? '#3c2830' : '#54404c'); const row = Math.floor(up / 6); return up % 6 < 1 || (u + row * 6) % 13 < 1 ? '#3c3848' : hash(Math.floor(u / 13), row, seed) > 0.6 ? '#84808c' : '#686474'; }
  if (fv < 4 || fu < 3) return fv < 1 || fu < 1 ? '#8c6c60' : '#3c2830';
  if (fu > 11 && fu < 27 && fv > 16 && fv < 38) { if (fu < 13 || fu > 25 || fv < 18 || fv > 36) return '#3c2830'; return (i + j + seed) % 7 === 0 ? ((fu + fv) % 6 < 1 ? '#a86c38' : '#f0b860') : (fu + fv) % 6 < 1 || (fu - fv + 60) % 6 < 1 ? '#485068' : '#242c48'; }
  if (Math.abs(fu - (fv - 4) * 0.7 - 3) < 1.6 && (i + j) % 3 === 0) return '#4c3438';
  return hash(Math.floor(u / 5), Math.floor(up / 5), seed + 3) > 0.8 ? tone(plaster, '#2c2438', 0.18) : plaster;
};
const STREET = camera(262, 118);
function street(c) {
  sky(c, { cols: ['#3c4058', '#5c6074', '#8c8c98', '#b8b0ac'], y1: 140, clouds: [[130, 24, 1.5, 3, ['#444860', '#646880', '#a8a8b8']], [330, 30, 1.6, 10, ['#444860', '#646880', '#a8a8b8']], [250, 66, 0.8, 21, ['#585c70', '#80849a', '#c0bcc4']]] });
  // the church at the end of the street
  rect(c, '#6c6880', 232, 58, 34, 74); rect(c, '#8c88a0', 232, 58, 9, 74); poly(c, '#4c4864', [[228, 60], [249, 16], [270, 60]]); poly(c, '#383450', [[249, 16], [270, 60], [254, 60]]); stroke(c, '#c8c4d0', [[249, 4], [249, 18]], 1); rect(c, '#c8c4d0', 245, 8, 9, 1); rect(c, '#2c2844', 243, 70, 11, 22); oval(c, '#2c2844', 249, 70, 5.5, 6); rect(c, '#646078', 264, 84, 60, 48); poly(c, '#4c4864', [[262, 86], [296, 68], [328, 86]]);
  paving(c, STREET, 132, ['#8c8894', '#6c6878', '#4c4860', '#28243c'], { line: '#201c30', light: '#d8d4e8', step: 18 });
  for (const [k, plaster, s] of [[-250, '#c0ac94', 2], [250, '#a89ca0', 7]]) sideWall(c, STREET, { k, z0: 0.72, z1: 3.1, top: -70, foot: 186, deep: 200, haze: '#a8a4b0', far: 0.3, paint: timber(plaster, s) });
  for (const [x, y, w] of [[226, 190, 34], [300, 214, 46], [180, 222, 30]]) { oval(c, '#3c3850', x, y, w, 5); oval(c, '#a8a8c0', x - 3, y, w - 10, 2.6); }
}
function workshop(c) {
  frontWall(c, { x: 0, foot: 176, w: 480, h: 180, paint: stone(['#b0846c', '#8c6458', '#5c4048'], { h: 180, seed: 17, shade: 0.4 }) });
  wash(c, ['#7c5038', '#5c3830', '#3c2428', '#1c1420'], 176, H);
  for (let y = 180, d = 3; y < H; y += d, d *= 1.3) rect(c, '#2c1820', 0, y, W, 1);
  for (let x = -200; x < 700; x += 52) stroke(c, '#2c1820', [[240 + (x - 240) * 0.55, 176], [x, 270]], 1);
  // a window on the harbour: ships, and Asia somewhere past the water
  rect(c, '#3c2028', 314, 30, 128, 104); c.save(); c.beginPath(); c.rect(320, 36, 116, 92); c.clip();
  wash(c, ['#68a8d8', '#a8d4e8', '#f8e0b8'], 36, 92); cloud(c, 356, 54, 0.45, ['#b8c4e0', '#e8ecf8', '#ffffff'], 6); wash(c, ['#3c8ca8', '#2c6488', '#1c4468'], 92, 128);
  for (let i = 0; i < 26; i++) rect(c, '#a8dce0', 322 + (i * 37) % 110, 96 + (i * 7) % 30, 5, 1);
  for (const [x, y, s] of [[350, 104, 1], [408, 96, 0.6]]) { poly(c, '#5c3428', [[x - 22 * s, y - 2 * s], [x + 22 * s, y - 4 * s], [x + 15 * s, y + 8 * s], [x - 14 * s, y + 8 * s]]); for (const [a, h] of [[-8, 34], [8, 42]]) { stroke(c, '#3c2028', [[x + a * s, y - 3 * s], [x + a * s, y - h * s]], 1); poly(c, '#f4ecd8', curve([[x + (a - 8) * s, y - (h - 4) * s], [x + (a + 9) * s, y - (h - 6) * s], [x + (a + 7) * s, y - 14 * s], [x + (a - 9) * s, y - 12 * s]], true)); rect(c, '#c83038', x + (a - 1) * s, y - (h - 12) * s, 2, 8 * s); rect(c, '#c83038', x + (a - 4) * s, y - (h - 15) * s, 8 * s, 2); } }
  c.restore(); for (const x of [358, 396]) rect(c, '#3c2028', x, 36, 3, 92); rect(c, '#3c2028', 320, 70, 116, 3); rect(c, '#c89468', 310, 132, 136, 6);
  // the press: two posts, a great screw, the flat stone and the type
  for (const x of [176, 252]) { rect(c, '#2c1820', x - 2, 58, 18, 158); rect(c, '#8c5434', x, 60, 14, 156); rect(c, '#c88c54', x, 60, 3, 156); }
  rect(c, '#2c1820', 160, 68, 122, 18); rect(c, '#9c6440', 162, 70, 118, 14); rect(c, '#d8a064', 162, 70, 118, 2);
  stroke(c, '#2c1820', [[222, 84], [222, 138]], 14, 14); stroke(c, '#8c94a4', [[222, 84], [222, 138]], 10, 10); for (let y = 88; y < 136; y += 6) stroke(c, '#c8d0dc', [[217, y], [227, y + 3]], 1);
  rect(c, '#2c1820', 190, 138, 66, 14); rect(c, '#a8784c', 192, 140, 62, 10);
  rect(c, '#2c1820', 160, 160, 130, 16); rect(c, '#9c6440', 162, 162, 126, 12); rect(c, '#f4ecd8', 194, 157, 56, 6); for (let x = 198; x < 246; x += 4) rect(c, '#3c2c30', x, 159, 2, 1);
  // type cases, books and printed leaves on the bench
  for (let j = 0; j < 4; j++) for (let i = 0; i < 9; i++) { rect(c, '#3c2028', 18 + i * 13, 70 + j * 14, 12, 13); rect(c, i % 2 ? '#8c6448' : '#a8804c', 19 + i * 13, 71 + j * 14, 10, 9); rect(c, '#c8ccd4', 21 + i * 13 + (j % 2) * 3, 73 + j * 14, 3, 3); }
  for (let i = 0; i < 6; i++) { rect(c, ['#8c2c34', '#2c4c6c', '#3c6c44'][i % 3], 40 + (i % 2) * 3, 150 - i * 7, 30, 6); rect(c, '#f0e4c8', 68 + (i % 2) * 3, 151 - i * 7, 2, 4); }
  rect(c, '#2c1820', 8, 156, 138, 10); rect(c, '#b8804c', 8, 157, 138, 5); for (const x of [16, 132]) rect(c, '#5c3428', x, 166, 9, 46);
}
function plague(A) {
  const old = view(A, B => {
    B.image(B.bake('c6_street', W, H, street));
    B.live((c, f) => {
      thread(c, f, 352, 40, { h: 34, wind: -10, cols: ['#70748c', '#9ca0b4', '#d0d0dc'] });
      for (let i = 0; i < 4; i++) bird(c, ((i * 130 + f) % 560) - 40, 26 + (i * 23) % 40, 0.6, f, i, '#24202c');
      for (let i = 0; i < 90; i++) { const x = ((i * 53 - f * 2) % 520 + 520) % 520 - 20, y = (i * 41 + f * 9) % 228; stroke(c, '#c0c4dc', [[x, y], [x - 1, y + 6]], 1); }
    });
    const dark = (coat, hat, hatCol, extra = {}) => ({ coat, hat, hatCol, legs: '#2c2838', skin: '#d0a490', gown: true, glowCol: '#d8d8f0', arm: 'carry', ...extra });
    const front = walker(B, 'bear1', 62, dark('#4c4460', 'cap', '#2c2430', { dir: 1 })), back = walker(B, 'bear2', 62, dark('#5c4c40', 'scarf', '#8c8478', { dir: 1 }));
    const coffin = B.image(B.bake('c6_coffin', 90, 28, c => { poly(c, '#1c1020', [[4, 9], [20, 2], [84, 6], [86, 16], [22, 25], [4, 18]]); poly(c, '#8c5c40', [[6, 10], [20, 4], [82, 8], [83, 14], [22, 14]]); poly(c, '#5c3830', [[6, 11], [22, 14], [83, 14], [84, 16], [22, 23], [6, 17]]); stroke(c, '#c89468', [[20, 5], [82, 9]], 1); rect(c, '#c8bca8', 40, 8, 14, 2); rect(c, '#c8bca8', 45, 6, 2, 7); }), 0, 0);
    const mourn = walker(B, 'mourn', 56, dark('#38343c', 'scarf', '#6c6470', { dir: -1, arm: 'down', bend: 0.14 })), child = walker(B, 'child', 34, dark('#6c5c5c', 'none', '#000', { dir: -1, arm: 'down', hair: '#8c6438' }));
    const her = closeUp(B, 'c6_survivor', false, -26, 46, SURVIVOR, 5);
    return { front, back, coffin, mourn, child, her };
  });
  const after = view(A, B => {
    B.image(B.bake('c6_workshop', W, H, workshop));
    B.live((c, f) => {
      // fresh leaves hung to dry
      stroke(c, '#d8c0a0', [[0, 30], [150, 40], [312, 26]], 1);
      for (let i = 0; i < 7; i++) { const x = 16 + i * 41, y = 31 + Math.sin(x / 320 * 3.14) * 9, s = Math.sin(f / 9 + i) * 1.6; poly(c, '#f4ecd8', [[x, y], [x + 26, y + 1], [x + 25 + s, y + 30], [x + 1 + s, y + 29]]); for (let j = 6; j < 27; j += 4) rect(c, '#5c4c58', x + 4 + s * j / 30, y + j, 18 - (j % 8), 1); rect(c, '#a8343c', x + 4, y + 5, 3, 4); }
      for (const [x, y] of [[150, 98], [300, 154]]) { glow(c, '#ffb050', x, y, 34, 30, 0.45); rect(c, '#c89438', x - 3, y + 12, 7, 10); rect(c, '#f4e4c0', x - 1, y + 2, 3, 10); fire(c, f, x + 0.5, y + 3, { w: 5, h: 10, seed: x, sparks: 0 }); }
      for (let i = 0; i < 4; i++) rect(c, '#e8f4f8', 330 + (i * 37 + f) % 90, 100 + (i * 9) % 24, 3, 1);
    });
    const printer = walker(B, 'printer', 74, { coat: '#3c5c6c', hat: 'cap', hatCol: '#8c3438', legs: '#4c3038', skin: '#e0a880', sash: '#c8b490', arm: 'carry', dir: -1, hold: (g, x, y, s) => { rect(g, '#f4ecd8', x - 14 * s, y - 14 * s, 20 * s, 24 * s); for (let v = -9; v < 8; v += 4) rect(g, '#5c4c58', x - 11 * s, y + v * s, 14 * s, 1); }, glowCol: '#ffd090' });
    const scholar = walker(B, 'scholar', 70, { coat: '#7c2c3c', hat: 'felt', hatCol: '#3c2c40', legs: '#3c2c40', skin: '#d89c78', gown: true, arm: 'up', dir: 1, glowCol: '#ffd090' });
    const table = B.image(B.bake('c6_chart', 150, 56, c => { rect(c, '#2c1820', 4, 14, 142, 12); rect(c, '#b8804c', 4, 15, 142, 6); for (const x of [12, 130]) rect(c, '#5c3428', x, 26, 9, 30); poly(c, '#f0e0b8', [[20, 14], [30, 4], [118, 2], [130, 14]]); stroke(c, '#5c8cac', [[34, 12], [56, 7], [72, 11], [96, 5], [112, 10]], 1); for (const [x, y] of [[44, 9], [66, 6], [88, 11]]) rect(c, '#a8343c', x, y, 3, 2); stroke(c, '#8c6c48', [[50, 4], [104, 12]], 1); rect(c, '#e8bc48', 134, 8, 6, 6); }), 0, 0);
    return { printer, scholar, table };
  });
  after.show(false);
  let cut = -1;
  return {
    tick(t, say) {
      if (say.line >= 1 && cut < 0) cut = t;
      old.show(cut < 0); after.show(cut >= 0);
      const x = 178 + ((t * 0.008) % 160), bob = Math.floor(t / 260) % 2;
      old.back(x, 206, t / 260); old.coffin.setPosition(Math.round(x + 2), 158 + bob); old.front(x + 82, 206, t / 260 + 2);
      old.mourn(398, 214, t / 900); old.child(424, 216, t / 900 + 1); old.her(t);
      after.printer(286, 216, t / 500); after.scholar(96, 218, t / 620); after.table.setPosition(302, 164);
      if (cut < 0) zoomTo(A, 1 + 0.05 * ease(t / 8000), 262, 110); else zoomTo(A, 1.06 - 0.06 * ease((t - cut) / 6000), 250, 100);
    }
  };
}

// ---------------------------------------------------------------- the rift closes

function nightTown(c) {
  sky(c, { cols: ['#0c0c2c', '#1c1850', '#383078', '#6c509c', '#b87498'], y1: 170, stars: 120, clouds: [[110, 40, 1.1, 4, ['#201c48', '#3c3470', '#8c6cb0']], [390, 76, 1.2, 12, ['#201c48', '#3c3470', '#8c6cb0']]] });
  moon(c, 424, 40, 13);
  poly(c, '#383460', curve([[-10, 148], [70, 118], [160, 140], [300, 128], [380, 146], [490, 124], [490, 180], [-10, 180]], true));
  const cols = ['#8c84b8', '#5c5490', '#342c60'];
  rampart(c, 36, 130, 148, 26, cols, 3); tower(c, 36, 150, 12, 46, cols, 1, ['#4c3870', '#2c2050']); tower(c, 130, 150, 12, 42, cols, 2, ['#4c3870', '#2c2050']); tower(c, 84, 130, 14, 46, cols, 5, ['#4c3870', '#2c2050']);
  // the cathedral: nave, buttresses and two tall towers
  rect(c, '#48407c', 318, 104, 116, 56); for (let x = 326; x < 434; x += 18) { rect(c, '#ffc870', x + 4, 122, 5, 18); oval(c, '#ffc870', x + 6, 122, 2.5, 4); stroke(c, '#5c5490', curve([[x - 4, 160], [x - 4, 122], [x + 4, 106]]), 4, 2); }
  poly(c, '#2c2458', [[312, 106], [376, 74], [440, 106]]);
  for (const x of [300, 448]) { rect(c, '#54488c', x - 14, 66, 28, 96); rect(c, '#7c70ac', x - 14, 66, 7, 96); poly(c, '#382c68', [[x - 17, 68], [x, 22], [x + 17, 68]]); poly(c, '#241c4c', [[x, 22], [x + 17, 68], [x + 4, 68]]); rect(c, '#ffd880', x - 4, 80, 8, 16); oval(c, '#ffd880', x, 80, 4, 5); }
  oval(c, '#ffc870', 376, 102, 8, 8); for (let a = 0; a < 6; a++) stroke(c, '#48407c', [[376, 102], [376 + Math.cos(a) * 8, 102 + Math.sin(a) * 8]], 1);
  const r = rnd(51);
  for (let x = -10; x < 490; x += 22 + r() * 16) { const w = 24 + r() * 16, h = 18 + r() * 20, base = 180 + r() * 8; rect(c, '#2c2454', x, base - h, w, h); poly(c, '#4c3870', [[x - 4, base - h], [x + w / 2, base - h - 14], [x + w + 4, base - h]]); stroke(c, '#8c6cb0', [[x - 4, base - h], [x + w / 2, base - h - 14]], 1); if (r() > 0.4) { rect(c, '#ffc060', x + 6, base - h + 7, 4, 5); rect(c, '#ffc060', x + w - 10, base - h + 7, 4, 5); } }
  // a stone terrace to stand on
  rect(c, '#28204c', 0, 186, W, 84); rampart(c, -4, 486, 206, 16, ['#8c80b4', '#605894', '#342c60'], 9);
  paving(c, camera(240, 170), 206, ['#605884', '#48406c', '#302854', '#181434'], { line: '#141028', light: '#c8c0f0' });
}
function closed6(A) {
  let now = 0;
  A.image(A.bake('c6_night', W, H, nightTown));
  A.live((c, f) => {
    twinkle(c, f, 9, 110);
    thread(c, f, 196, 152, { h: 46, wind: 10, cols: ['#4c4484', '#7c70ac', '#c0b8e0'] }); thread(c, f + 30, 262, 156, { h: 40, wind: 8, cols: ['#4c4484', '#7c70ac', '#c0b8e0'] });
    for (const [x, y, d, design] of [[84, 58, 1, FRANCE], [36, 80, 1, ENGLAND]]) { pole(c, x, y + 10, 20); clothFlag(c, f, x, y - 9, 20, 11, { design, dir: d, seed: x }); }
    const open = 1 - ease((now - 1300) / 900);
    riftTear(c, f, 240, 82, open);
    burst(c, (now - 2250) / 600, 240, 82);
    if (now > 2400) for (let i = 0; i < 16; i++) { const k = ((f * 0.6 + i * 9) % 60) / 60; rect(c, i % 3 ? '#e8d0ff' : '#ffffff', 240 + Math.sin(i * 2.4) * (20 + k * 90), 82 + Math.cos(i * 1.7) * (16 + k * 60) + k * 30, 1, 1); }
  });
  const four = party(A, { light: '#e8d0ff', ground: 214 });
  return { tick(t) { now = t; four.tick(t); zoomTo(A, 1 + 0.07 * ease(t / 6000), 240, 100); } };
}

export default { sack, tribute, parliament, war, plague, closed6 };

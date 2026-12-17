// Chapter 13, the two opening shots: the coast by El Mina as trade turns into the
// slave trade, and the king of Kongo deciding to fight it. The captured people are
// painted quietly and with dignity; no violence is shown. Facts: Stearns 8th ed.,
// chapter 13 (Portuguese factories and El Mina 1482; gold, ivory, pepper; about
// twelve million carried; Nzinga Mvemba, r. 1507-1543).

import { rect, poly, oval, curve, stroke, rnd, wash } from '../core/anime.js';
import { W, H, ease, zoomTo, riftTear } from './kit.js';
import { fire, thread, mist } from './smoke.js';
import { tone, hash, sheet, glow, sky, water, clothFlag, flagPole, person } from './scenery.js';
import { bigHead, tones, fullBeard, strands } from './closeup.js';
import { thatch, on, bust, put, shoulders } from './ch12kit.js';
import { palm, caravel, canoe, partyAt } from './ch13kit.js';

// ---------------------------------------------------------------- shot 1: the coast

const SUN = [196, 104], SEA = 114, SHORE = 160;

const seaSky = (c, night) => {
  const k = (a, b) => tone(a, b, night);
  sky(c, { cols: [k('#38407c', '#1c2048'), k('#7c6098', '#343464'), k('#d87884', '#585478'), k('#ffac74', '#84707c'), k('#ffdc94', '#a89088')], y1: SEA, stars: night ? 20 : 12, seed: 5, sun: { at: SUN, r: 13, col: k('#ffe4a0', '#c8b0a0'), reach: night ? 4 : 9 },
    clouds: [[62, 28, 1.2, 6, [k('#6c4c80', '#242850'), k('#b86c80', '#3c3c68'), k('#ffc090', '#706884')], [0.8, 0.5]], [292, 40, 1.4, 14, [k('#6c4c80', '#242850'), k('#b86c80', '#3c3c68'), k('#ffc090', '#706884')], [-0.7, 0.5]], [440, 22, 1, 3, [k('#6c4c80', '#242850'), k('#a86488', '#3c3c68'), k('#ffb894', '#686080')], [-0.9, 0.3]]] });
};

// The headland and the white fort of El Mina on it.
function fort(c, night) {
  const k = (a, b) => tone(a, b, night), wall = k('#f0d4bc', '#8c84a0'), dim = k('#b08494', '#504c78'), deep = k('#54304c', '#1c1838'), lit = k('#fff4d8', '#b8b0c8');
  poly(c, k('#6c4050', '#242448'), curve([[292, 162], [318, 134], [342, 124], [392, 118], [440, 122], [480, 116], [482, 170], [300, 170]], true));
  for (let i = 0; i < 300; i++) { const x = 306 + hash(i, 1) * 176, y = 122 + hash(i, 2) * 40; rect(c, hash(i, 3) > 0.5 ? k('#a8645c', '#38386c') : k('#44283c', '#141430'), x, y, 2 + hash(i, 4) * 5, 1 + hash(i, 5) * 2); }
  const block = (x, y, w, h) => {
    rect(c, wall, x, y, w, h); rect(c, dim, x + w * 0.62, y, w * 0.38, h);
    for (let v = y + 4; v < y + h; v += 6) for (let u = x + ((v / 6 | 0) % 2) * 5; u < x + w - 3; u += 11) rect(c, tone(u < x + w * 0.62 ? wall : dim, deep, 0.2), u, v, 7, 1);
    for (let u = x; u < x + w - 3; u += 9) { rect(c, wall, u, y - 6, 5, 6); rect(c, lit, u, y - 6, 1, 6); }
    rect(c, lit, x, y, 2, h); rect(c, lit, x, y, w, 1);
    for (let u = x + 8; u < x + w - 6; u += 18) { rect(c, deep, u, y + 8, 4, 8); oval(c, deep, u + 2, y + 8, 2, 2); }
  };
  block(346, 98, 122, 32); block(338, 90, 26, 44); block(386, 68, 34, 46); block(446, 86, 30, 44);
  poly(c, k('#a04c48', '#3c2c58'), [[384, 62], [403, 46], [422, 62]]); stroke(c, lit, [[384, 62], [403, 46]], 1);
  rect(c, deep, 366, 114, 12, 16); oval(c, deep, 372, 114, 6, 6);
}

const land = (c, night) => {
  const k = (a, b) => tone(a, b, night);
  c.save(); c.beginPath(); c.moveTo(-2, SHORE - 2); for (let x = 0; x <= W; x += 30) c.lineTo(x, SHORE + Math.sin(x / 47) * 3); c.lineTo(W, H); c.lineTo(0, H); c.clip();
  wash(c, [k('#f0ac80', '#545080'), k('#b47468', '#38346c'), k('#6c4458', '#242048'), k('#3c2844', '#141030')], SHORE - 4, H);
  const r = rnd(12); for (let i = 0; i < 1100; i++) { const q = Math.pow(r(), 0.7), y = SHORE - 3 + q * (H - SHORE); rect(c, r() > 0.55 ? k('#7c4858', '#1c1838') : k('#ffcc94', '#6c68a0'), r() * W, y, 1 + q * 5, 1); }
  c.restore();
  for (let x = 0; x < W; x += 3) rect(c, k('#fff0d8', '#a8a8d8'), x, SHORE - 3 + Math.sin(x / 47) * 3 + (hash(x, 1) > 0.6 ? 1 : 0), 3, 1 + (hash(x, 2) > 0.8));
};

// A wrapped cloth over a person: a slant of colour with a pattern band.
const wrap = (c, x, y, h, col, band, dir = 1) => {
  const p = on(x, y, h, dir), P = a => a.map(([u, v]) => p(u, v));
  poly(c, col, P([[-11, 46], [-3, 42], [13, 64], [13, 84], [-12, 84], [-11, 66]]));
  stroke(c, band, P([[-9, 44], [12, 66]]), Math.max(1, h / 26)); stroke(c, band, P([[-12, 82], [13, 82]]), Math.max(1, h / 30));
};

// The woman on the shore who watches.
function watcher(blink) {
  const T = tones('#8c5440', '#4c2830', '#e0986c');
  return bust((c, s) => {
    shoulders(s, '#3c5878', { lit: '#ffc890', seed: 8 });
    s(g => { poly(g, '#d87c38', curve([[12, 168], [48, 124], [80, 116], [112, 150], [150, 134], [166, 190], [110, 220], [14, 220]], true)); for (const [d, col] of [[0, '#f4d470'], [12, '#5c2848'], [24, '#f4e8d0']]) stroke(g, col, curve([[16, 166 + d], [58, 138 + d], [108, 168 + d], [160, 152 + d]]), 3); });
    bigHead(c, s, { t: T, blink, look: [2.6, -0.4], iris: '#3c2014', brow: '#1c0c14', browW: 3, jaw: 'soft', nose: 0, lip: '#94443c', lash: 1, earring: '#f0c050', mood: 'grave', blush: 0.08 });
    s(g => {                                             // a tall patterned head wrap
      poly(g, '#a83c48', curve([[58, 62], [52, 34], [64, 12], [94, 4], [120, 16], [126, 42], [123, 56], [106, 46], [84, 46], [68, 62]], true));
      for (const [l, col] of [[[[58, 44], [88, 26], [124, 36]], '#f4d470'], [[[56, 56], [84, 40], [124, 50]], '#f4e8d0'], [[[64, 24], [90, 12], [116, 20]], '#5c2848']]) stroke(g, col, curve(l), 3);
      stroke(g, '#ffb078', curve([[108, 10], [123, 28], [123, 50]]), 3, 1);
    });
  });
}

export function coast(A) {
  const day = sheet(c => { seaSky(c, 0); fort(c, 0); }, W, SHORE);
  A.image(A.bake('c13_coast_sky', W, H, c => seaSky(c, 0)));
  const cold = A.image(A.bake('c13_coast_cold', W, H, c => seaSky(c, 1))).setAlpha(0);
  let dark = 0;
  A.live((c, f) => {
    water(c, f, day, { y0: SEA, y1: SHORE + 8, tint: tone('#4c4c88', '#1c2450', dark), strength: 0.25 + dark * 0.35, squash: 1.6, sway: 2, lines: '#ffe0b0', glints: [[SUN[0], 26 * (1 - dark) + 6, tone('#ffe8a8', '#a89c98', dark)]] });
    caravel(c, 120 + f * 0.12, 136, 0.62, 1, { haze: '#a87098', fog: 0.15 + dark * 0.4 });
    caravel(c, 270 - f * 0.08, 126, 0.42, -1, { haze: '#d89090', fog: 0.35 + dark * 0.3 });
    caravel(c, 300 + f * 0.05, 152, 0.9, 1, { haze: '#2c2c58', fog: dark * 0.5 });
    if (dark > 0.05) { c.globalAlpha = dark; for (const [x, y, s] of [[38, 124, 0.3], [78, 119, 0.22], [158, 121, 0.26], [224, 118, 0.2], [330, 119, 0.24], [186, 130, 0.45], [58, 148, 0.7]]) caravel(c, x + Math.sin(f / 30 + x) * 2, y, s, x % 2 ? -1 : 1, { haze: '#54507c', fog: 0.55, cross: null }); c.globalAlpha = 1; }
  });
  A.image(A.bake('c13_coast_fort', W, H, c => fort(c, 0)));
  const fortNight = A.image(A.bake('c13_coast_fortn', W, H, c => fort(c, 1))).setAlpha(0);
  A.live((c, f) => { flagPole(c, 403, 24, 48, 2); clothFlag(c, f, 404, 25, 24, 15, { design: (k, q) => Math.abs(k - 0.42) < 0.07 || Math.abs(q - 0.5) < 0.1 ? '#b02c34' : '#f4ecdc', seed: 2 }); });
  A.image(A.bake('c13_coast_land', W, H, c => { land(c, 0); }));
  const landNight = A.image(A.bake('c13_coast_landn', W, H, c => land(c, 1))).setAlpha(0);
  A.image(A.bake('c13_coast_palms', W, H, c => { palm(c, 468, 196, 130, -26, 1.4); palm(c, 488, 200, 92, -6, 1.1); canoe(c, 172, 166, 52); canoe(c, 250, 170, 44); }));
  // line 1: trade. Gold, ivory and pepper between merchants who meet as equals.
  const trade = [0, 1].map(v => A.bake('c13_coast_trade' + v, W, H, c => {
    const lit = { light: -1, glowCol: '#ffc890', darkCol: '#2c1840' };
    const tusk = (x, y, d) => { stroke(c, '#c8a890', curve([[x, y], [x + d * 18, y + 3], [x + d * 34, y - 9]]), 6, 1); stroke(c, '#fff4dc', curve([[x, y - 2], [x + d * 18, y], [x + d * 33, y - 10]]), 2, 1); };
    tusk(208, 206, 1); tusk(214, 212, 1);
    for (const [x, y] of [[284, 208], [302, 211]]) { poly(c, '#a8744c', curve([[x - 10, y], [x - 8, y - 16], [x - 2, y - 20], [x + 7, y - 15], [x + 10, y], [x, y + 3]], true)); stroke(c, '#5c3428', [[x - 5, y - 17], [x + 4, y - 17]], 2); stroke(c, '#e8b478', [[x - 7, y - 13], [x - 8, y - 3]], 1); }
    for (let i = 0; i < 22; i++) rect(c, i % 3 ? '#8c2c28' : '#301818', 276 + hash(i, 1) * 34, 210 + hash(i, 2) * 6, 2, 2);
    const scales = (x, y) => { stroke(c, '#d8a040', [[x - 8, y - 4], [x + 8, y - 4]], 1); stroke(c, '#d8a040', [[x, y - 8], [x, y - 3]], 1); for (const q of [-8, 8]) { stroke(c, '#d8a040', [[x + q, y - 4], [x + q, y + 3]], 1); oval(c, '#ffd060', x + q, y + 4, 4, 2); } };
    person(c, 236, 204, 66, { ...lit, light: 1, dir: 1, coat: '#e8d8c0', legs: '#d87c38', skin: '#7c4838', hair: '#140c10', hat: 'kufi', hatCol: '#a83c48', arm: 'carry', ph: v, hold: (g, x, y) => scales(x + 6, y - 2) }); wrap(c, 236, 204, 66, '#d87c38', '#f4d470');
    person(c, 186, 198, 60, { ...lit, light: 1, dir: 1, coat: '#3c6c8c', gown: true, legs: '#3c6c8c', skin: '#6c3c34', hair: '#140c10', hat: 'wrap', hatCol: '#f4d470', arm: 'down', ph: v });
    person(c, 320, 204, 66, { ...lit, dir: -1, coat: '#6c2c3c', legs: '#2c2440', skin: '#dca888', hair: '#3c2418', hat: 'felt', hatCol: '#241c34', sash: '#d8a058', arm: v ? 'down' : 'carry', ph: 0 });
    person(c, 354, 201, 60, { ...lit, dir: -1, coat: '#44546c', legs: '#6c3c30', skin: '#d89c80', hair: '#5c3420', hat: 'cap', hatCol: '#8c3438', arm: 'down', ph: v * 2 });
  }));
  const traders = A.image(trade[0]);
  // line 2: people led down to the boats. They walk close together, heads bowed.
  const walk = [0, 1, 2, 3].map(v => A.bake('c13_coast_walk' + v, W, H, c => {
    const lit = { light: -1, glowCol: '#b8b0d8', darkCol: '#141030' }, rope = [];
    person(c, 186, 199, 62, { ...lit, dir: -1, coat: '#44405c', legs: '#242440', skin: '#b08478', hat: 'cap', hatCol: '#4c2438', arm: 'carry', ph: v, hold: (g, x, y) => stroke(g, '#241428', [[x, y + 30], [x, y - 36]], 2) });
    for (let i = 0; i < 6; i++) {
      const x = 222 + i * 30 - v * 2, h = i === 3 ? 46 : 62 - (i % 3) * 3, y = 200 + (i % 2) * 3, woman = i % 2 === 1;
      person(c, x, y, h, { ...lit, dir: -1, coat: ['#6c5868', '#5c4c70', '#745450'][i % 3], legs: ['#54445c', '#4c3c4c'][i % 2], gown: woman, skin: ['#7c4c40', '#60383c', '#6c4038'][i % 3], hair: '#100a14', bend: 0.22, arm: 'down', ph: v * Math.PI / 2 + i * 2, shoe: '#3c2830' });
      rope.push([x, y - h * 0.42]);
    }
    stroke(c, '#c8a878', curve([[190, 176], ...rope]), 1);
    person(c, 414, 204, 66, { ...lit, dir: -1, coat: '#3c3c54', legs: '#2c2438', skin: '#b88c80', hat: 'felt', hatCol: '#201830', arm: 'down', ph: v });
  }));
  const line = A.image(walk[0]).setAlpha(0);
  const face = [0, 1].map(v => A.bake('c13_coast_her' + v, W, H, c => put(c, watcher(v), -28, 56)));
  const her = A.image(face[0]);
  A.live((c, f) => {
    for (let i = 0; i < 5; i++) { const x = (f * 1.3 + i * 29) % 560 - 40, y = 52 + i * 9 + Math.sin(f / 5 + i) * 3, up = (f + i) % 4 < 2 ? -2 : 1; stroke(c, tone('#4c2c50', '#181830', dark), [[x - 4, y + up], [x, y], [x + 4, y + up]], 1); }
    mist(c, f, { y: 164, h: 4, speed: 0.6, seed: 3, gap: 0.6, alpha: 0.4, cols: [tone('#c89094', '#38386c', dark), tone('#ffc8a8', '#6c6c98', dark), tone('#fff0d0', '#a8a8c8', dark)], light: [0, -1] });
  });
  let since = null;
  return {
    tick(t, say) {
      if (say.line >= 1 && since === null) since = t;
      dark = since === null ? 0 : ease((t - since) / 2600);
      cold.setAlpha(dark); fortNight.setAlpha(dark); landNight.setAlpha(dark);
      traders.setAlpha(Math.max(0, 1 - dark * 1.8)); line.setAlpha(Math.max(0, dark * 1.8 - 0.8));
      traders.setTexture(trade[Math.floor(t / 600) % 2]);
      const step = since === null ? 0 : Math.floor((t - since) / 620);
      line.setTexture(walk[step % 4]); line.setX(-Math.min(40, Math.floor(step / 2)));
      her.setTexture(face[(t % 3900) < 170 ? 1 : 0]);
      zoomTo(A, 1.02 + 0.08 * ease(t / 11000), 250, 130);
    }
  };
}

// ---------------------------------------------------------------- shot 2: Kongo

const DOOR = { x: 150, y: 40, w: 172, h: 118 };

// Woven raffia in diamonds, the pattern Kongo cloth is known for.
function weave(c, x, y, w, h, a, b, d, seed = 0, step = 12) {
  rect(c, a, x, y, w, h);
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  for (let j = 0; j * step / 2 < h + step; j++) for (let i = 0; i * step < w + step; i++) {
    const cx = x + i * step + (j % 2) * step / 2, cy = y + j * step / 2, n = hash(i, j, seed);
    stroke(c, n > 0.5 ? b : d, [[cx, cy - step / 2 + 1], [cx + step / 2 - 1, cy], [cx, cy + step / 2 - 1], [cx - step / 2 + 1, cy], [cx, cy - step / 2 + 1]], 1);
    if (n > 0.6) rect(c, d, cx - 1, cy - 1, 3, 3);
  }
  c.restore();
}

// Out of the great doorway: the hills, the river and a boat waiting.
function outdoors(c) {
  const { x, y, w, h } = DOOR;
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  sky(c, { cols: ['#5c88c0', '#b8b4c0', '#ffd4a0', '#ffe8b8'], y1: 104, seed: 8, sun: { at: [290, 62], r: 9, col: '#fff0c0', reach: 7 }, clouds: [[196, 58, 0.7, 4, ['#a890b0', '#e8c0b8', '#fff0d8'], [0.8, 0.4]]] });
  poly(c, '#7c8490', curve([[140, 100], [180, 82], [220, 96], [270, 78], [330, 94], [330, 160], [140, 160]], true));
  poly(c, '#546c60', curve([[140, 108], [200, 98], [250, 110], [300, 96], [330, 104], [330, 160], [140, 160]], true));
  for (let i = 0; i < 70; i++) oval(c, i % 2 ? '#3c5850' : '#6c8c64', x + hash(i, 1) * w, 102 + hash(i, 2) * 12, 3 + hash(i, 3) * 4, 2 + hash(i, 4) * 2);
  wash(c, ['#d8c4a8', '#8ca0b4', '#5c7494'], 114, 130);
  for (let i = 0; i < 40; i++) rect(c, i % 2 ? '#fff0c8' : '#48607c', x + hash(i, 5) * w, 116 + hash(i, 6) * 12, 4 + hash(i, 7) * 10, 1);
  wash(c, ['#d8a070', '#a86c54', '#7c4c48'], 130, 158);
  for (let i = 0; i < 220; i++) rect(c, i % 2 ? '#f0c088' : '#6c3c3c', x + hash(i, 8) * w, 132 + hash(i, 9) * 26, 2 + hash(i, 10) * 4, 1);
  caravel(c, 292, 124, 0.45, -1, { haze: '#c8a8b0', fog: 0.25 }); canoe(c, 170, 127, 26);
  palm(c, 158, 140, 70, 8, 0.8); palm(c, 318, 146, 62, -10, 0.7);
  c.restore();
}

const court = c => {
  const { x, y, w, h } = DOOR, foot = y + h;
  // the wall of woven panels, with a hole left for the doorway
  for (const [a, b] of [[0, x], [x + w, W]]) { weave(c, a, 0, b - a, foot, '#8c5430', '#e8ac60', '#4c2420', a + 1, 16); c.globalAlpha = 0.35; rect(c, '#1c0c28', a, 0, b - a, 46); c.globalAlpha = 1; }
  weave(c, x, 0, w, y - 6, '#7c4428', '#c88c50', '#3c1c20', 7, 10);
  for (const px of [6, 112, x - 8, x + w, 372, 462]) { rect(c, '#4c2428', px, 0, 12, foot); rect(c, '#c88450', px + 9, 0, 3, foot); for (let v = 12; v < foot; v += 14) { rect(c, '#e8b468', px, v, 12, 2); rect(c, '#2c1420', px, v + 2, 12, 2); } }
  rect(c, '#4c2428', x - 8, y - 10, w + 20, 10); rect(c, '#e8b468', x - 8, y - 2, w + 20, 2);
  // hangings: one with the cross his kingdom had taken up
  for (const [hx, col] of [[388, '#a8343c'], [22, '#284c6c']]) { rect(c, col, hx, 30, 62, 78); weave(c, hx + 4, 34, 54, 70, col, '#f0c860', tone(col, '#000000', 0.3), hx, 14); rect(c, '#f4e4c0', hx, 108, 62, 3); for (let i = 0; i < 62; i += 4) rect(c, '#f4e4c0', hx + i, 111, 2, 6); }
  rect(c, '#f4d470', 415, 44, 8, 48); rect(c, '#f4d470', 401, 56, 36, 8); rect(c, '#a87830', 421, 44, 2, 48);
  // floor mats
  wash(c, ['#c89058', '#a06c44', '#6c4438', '#3c2430'], foot, H);
  c.globalAlpha = 0.3; poly(c, '#ffe4a8', [[x, foot], [x + w, foot], [x + w + 40, H], [x - 60, H]]); c.globalAlpha = 1;
  for (let v = foot + 3, d = 4; v < H; v += d, d *= 1.25) rect(c, '#54302c', 0, v, W, 1);
  for (let i = -14; i <= 14; i++) stroke(c, '#54302c', [[240 + i * 22, foot], [240 + i * 52, H]], 1);
  for (let i = 0; i < 600; i++) rect(c, i % 2 ? '#e0ac6c' : '#4c2830', hash(i, 1, 4) * W, foot + 2 + hash(i, 2, 4) * (H - foot), 3, 1);
};

// The throne behind the king: carved wood with copper studs.
const throne = c => {
  poly(c, '#4c2028', curve([[10, 214], [6, 96], [20, 62], [52, 50], [96, 60], [112, 96], [108, 214]], true));
  stroke(c, '#e8a458', curve([[14, 110], [20, 66], [52, 55], [94, 64], [108, 100], [106, 190]]), 2);
  weave(c, 18, 72, 84, 90, '#6c2c30', '#d89048', '#2c1018', 3, 16);
  for (let v = 76; v < 200; v += 12) for (const u of [13, 104]) { oval(c, '#f0b860', u, v, 2.4, 2.4); }
};

function king(blink, talk) {
  const T = tones('#80483c', '#442430', '#d88c64');
  return bust((c, s) => {
    shoulders(s, '#a8303c', { lit: '#ffc070', seed: 3 });
    s(g => {                                                             // a netted cape and a gold cross
      poly(g, '#e8d8b8', curve([[30, 146], [52, 118], [84, 106], [120, 108], [148, 138], [120, 158], [92, 170], [58, 162]], true));
      weave(g, 30, 108, 118, 62, 'rgba(0,0,0,0)', '#a87850', '#c89858', 5, 10);
      stroke(g, '#f0b840', curve([[76, 116], [96, 168], [124, 116]]), 3); rect(g, '#f0b840', 93, 166, 7, 30); rect(g, '#f0b840', 84, 174, 25, 7); rect(g, '#fff0a0', 98, 166, 2, 30); rect(g, '#fff0a0', 84, 174, 25, 2);
    });
    bigHead(c, s, { t: T, blink, look: [2.4, 0.4], iris: '#3c2014', brow: '#1c0c14', browW: 5, jaw: 'full', nose: 1, stern: 1, blush: 0.06, old: 1 });
    fullBeard(c, s, { col: '#241620', hi: '#5c4450', lo: '#100810', long: 2, talk });
    s(g => {                                                             // the woven royal cap
      poly(g, '#e8d8b0', curve([[60, 58], [62, 26], [78, 14], [104, 14], [122, 28], [124, 54], [104, 46], [82, 47]], true));
      for (let v = 22; v < 50; v += 7) stroke(g, v % 2 ? '#a8303c' : '#8c5c38', curve([[62, v + 6], [92, v - 4], [123, v + 4]]), 2);
      stroke(g, '#f0b840', curve([[61, 56], [82, 46], [104, 45], [124, 53]]), 5); stroke(g, '#fff0a0', curve([[62, 54], [82, 44], [104, 43], [123, 51]]), 1);
    });
  });
}

export function kongo(A) {
  A.image(A.bake('c13_kongo_out', W, H, outdoors));
  // his people being walked to the boat, small and far off
  A.live((c, f) => {
    c.save(); c.beginPath(); c.rect(DOOR.x, DOOR.y, DOOR.w, DOOR.h); c.clip();
    const step = (f * 0.5) % 90;
    for (let i = 0; i < 6; i++) person(c, 296 - i * 17 - step, 141, 24, { dir: -1, light: 1, coat: i ? '#54445c' : '#2c2c44', legs: '#3c2c40', skin: i ? '#5c3430' : '#c89478', hair: '#140c14', hat: i ? 'none' : 'felt', hatCol: '#241c30', arm: 'down', bend: i ? 0.2 : 0, ph: (f + i * 2) % 8 / 8 * Math.PI * 2, line: null });
    stroke(c, '#d8b888', [[279 - step, 131], [211 - step, 131]], 1);
    c.restore();
  });
  A.image(A.bake('c13_kongo_hall', W, H, c => { court(c); throne(c); }));
  const men = [0, 1].map(v => A.bake('c13_kongo_men' + v, W, H, c => {
    const lit = { glowCol: '#ffc078', darkCol: '#2c1430' };
    person(c, 142, 200, 96, { ...lit, dir: -1, light: 1, coat: '#e8d8c0', legs: '#284c6c', gown: true, sash: '#a8303c', skin: '#70402f', hair: '#140c10', hat: 'kufi', hatCol: '#a8303c', arm: 'carry', ph: v * 1.5, bend: 0.14 });
    person(c, 326, 190, 92, { ...lit, dir: -1, light: -1, coat: '#7c3c28', legs: '#e8d0a8', skin: '#6c3c34', hair: '#140c10', hat: 'none', sash: '#f0b840', arm: 'down', ph: v, hold: null });
    stroke(c, '#4c2420', [[311, 196], [311, 90]], 3); poly(c, '#d8dce8', [[308, 90], [311, 74], [315, 90]]);
  }));
  const court2 = A.image(men[0]);
  const face = [[0, 0], [1, 0], [0, 1]].map(([b, m], i) => A.bake('c13_kongo_king' + i, W, H, c => put(c, king(b, m), -26, 50)));
  const him = A.image(face[0]);
  let open = 0, since = null;
  A.live((c, f) => {
    for (const x of [130, 352]) { const k = (f + x) % 3; glow(c, '#ff9030', x, 92, 30 + k * 2, 30, 0.45); rect(c, '#3c1c24', x - 2, 100, 5, 26); poly(c, '#5c2c28', [[x - 9, 96], [x + 9, 96], [x + 4, 104], [x - 4, 104]]); fire(c, f, x, 97, { w: 10, h: 18, seed: x, sparks: 3 }); }
    for (let i = 0; i < 22; i++) { const q = ((f * 0.2 + i * 17) % 90) / 90; c.globalAlpha = 0.6; rect(c, '#fff0c0', 160 + (i * 41) % 190 + Math.sin(q * 7 + i) * 6, 50 + q * 140, 1, 1); c.globalAlpha = 1; }
    if (open > 0.01) riftTear(c, f, 398, 70, open * 0.9);
  });
  const violet = A.add(A.scene.add.rectangle(0, 0, W, H, 0x7040d0, 0).setOrigin(0));
  const party = partyAt(A, [238, 282, 366, 412], 220, 900);
  return {
    tick(t, say) {
      if (say.line >= 1 && since === null) since = t;
      const s = since === null ? 0 : t - since;
      open = ease(s / 1400); violet.setAlpha(open * 0.14); party(s);
      court2.setTexture(men[Math.floor(t / 700) % 2]);
      him.setTexture(face[(t % 3700) < 160 ? 1 : say.talking && say.line === 0 && Math.floor(t / 200) % 3 === 0 ? 2 : 0]);
      zoomTo(A, 1.1 - 0.07 * ease(t / 8000), 210, 130);
    }
  };
}

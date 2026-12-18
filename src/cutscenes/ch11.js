// Chapter 11, the transformation of the West: Indian cotton, Wittenberg, the
// Thirty Years' War, the peace of 1648, the West by 1750 and the way home.
// Facts: Stearns 8th ed., chapter 11. Original art, painted in code.

import { rect, poly, oval, curve, stroke, onto, rnd, wash } from '../core/anime.js';
import { W, H, ease, zoomTo, riftTear } from './kit.js';
import { plume, fire, mist } from './smoke.js';
import { strands } from './closeup.js';
import { tone, hash, sheet, glow, sky, camera, frontWall, houseFront, brickTone, ribbedDome, columns, paving, rubble, water, clothFlag, flagPole, person } from './scenery.js';
import { sprite, carrack, gulls, foam, bust, dropIn } from './ch9sea.js';

// ---------------------------------------------------------------- shared pieces

// A tall northern town house with a stepped gable.
function gable(c, x, foot, w, h, col, { seed = 1, night = false, haze = '#e8b890', fog = 0, lit = 0.6 } = {}) {
  const k = night ? tone(col, '#141434', 0.66) : col, trim = night ? '#54487c' : '#f4e4cc';
  const paint = houseFront({ col: k, trim, foot: 0, h, bay: Math.max(18, Math.floor(w / 3)), floor: 26, seed, doors: 3, glassCol: night ? '#14142c' : '#384868', win: (i, j) => night && hash(i, j, seed) > 1 - lit ? 'lit' : 'dark' });
  frontWall(c, { x, foot, w, h, haze, fog, paint: (u, v) => paint(u, v, 2.6) });
  const t = v => tone(v, haze, fog);
  for (let s = 0; s < 4; s++) {
    const inset = s * w / 9, y = foot - h - (s + 1) * 7;
    rect(c, t(k), x + inset, y, w - inset * 2, 7); rect(c, t(trim), x + inset - 1, y - 1, w - inset * 2 + 2, 2);
    for (let i = x + inset + (s % 2) * 4; i < x + w - inset - 4; i += 9) rect(c, t(tone(k, '#241030', 0.3)), i, y + 3, 6, 1);
  }
  oval(c, t(night && seed % 2 ? '#ffc868' : '#2c2440'), x + w / 2, foot - h - 14, 4, 5); rect(c, t(trim), x + w / 2 - 1, foot - h - 36, 2, 8);
  rect(c, t(tone(k, '#241030', 0.4)), x + w - 3, foot - h, 3, h);
}

function cobbles(c, y0, cols) { paving(c, camera(240, y0 - 30), y0, cols, { line: cols[cols.length - 1], light: cols[0], seed: 8, step: 14, wide: 44 }); }

function candle(c, f, x, y) { rect(c, '#f4e8d0', x - 2, y, 4, 12); glow(c, '#ffb050', x, y - 4, 22, 20, 0.7); poly(c, '#ffa030', [[x - 2, y], [x + (f % 3) - 1, y - 8 - (f % 2)], [x + 2, y]]); rect(c, '#fff4c0', x - 1, y - 4, 2, 4); }

// ---------------------------------------------------------------- the 1600s: cotton from India

// Printed cotton hanging from a line: stripes and small flowers in strong colours.
function cloth(c, f, x, y, w, h, [base, dot, edge], seed) {
  for (let i = 0; i < w; i++) {
    const sway = Math.sin(f / 6 + seed + i / 9) * 2.4, fold = Math.sin(i / 4.5 + seed), Y = y + Math.sin(i / w * Math.PI) * 3;
    for (let j = 0; j < h; j++) {
      let col = (j > h - 9 && j < h - 4) || j < 4 ? edge : ((i + (Math.floor(j / 9) % 2) * 5) % 10 < 3 && j % 9 < 3 ? dot : base);
      col = fold > 0.4 ? tone(col, '#fff0c8', 0.24) : fold < -0.4 ? tone(col, '#3c1038', 0.3) : col;
      rect(c, col, x + i + sway * (j / h), Y + j, 1, 1);
    }
  }
}

function palm(c, x, foot, h, lean) {
  const top = [x + lean, foot - h];
  stroke(c, '#6c4038', curve([[x, foot], [x + lean * 0.25, foot - h * 0.55], top]), 7, 4);
  for (let y = 6; y < h; y += 7) rect(c, '#a87048', x + lean * (y / h) ** 2 - 3, foot - y, 7, 1);
  for (const a of [-2.9, -2.35, -1.75, -1.1, -0.45, 0.1, 3.4]) {
    const tip = [top[0] + Math.cos(a) * 40, top[1] + Math.sin(a) * 24 + 16], rib = curve([top, [top[0] + Math.cos(a) * 24, top[1] + Math.sin(a) * 24], tip]);
    rib.forEach(([u, v], i) => stroke(c, i % 2 ? '#2c6c48' : '#4c8c50', [[u, v], [u - Math.sign(Math.cos(a)) * 3, v + 9 - i / rib.length * 6]], 1.6)); stroke(c, '#a8c860', rib, 1);
  }
}

export function cotton(A) {
  const SEA = 132;
  const back = c => sky(c, { cols: ['#3c74c0', '#6ca0d8', '#a8d0e0', '#f0e4c0', '#fcd8a0'], y1: SEA, seed: 3, sun: { at: [414, 36], r: 14, col: '#fff0b0', reach: 9 }, clouds: [[96, 34, 1.4, 5, ['#8ca8d0', '#dce4f0', '#fffaf0'], [0.9, -0.2]], [280, 52, 1.1, 11, ['#8ca8d0', '#e0e4f0', '#fffaf0'], [0.9, -0.3]]] });
  A.image(A.bake('c11_cotton_sky', W, H, back));
  const mirror = sheet(back);
  A.live((c, f) => { water(c, f, mirror, { y0: SEA, y1: 164, tint: '#2474a0', strength: 0.45, squash: 1.4, sway: 2.4, lines: '#e0fcff', glints: [[414, 20, '#fff8d0']] }); gulls(c, f, 5, 44, '#ffffff', 6); });
  const s = sprite(A, 'c11_cotton_ship', 150, 130, c => carrack(c, 70, 118, 0.62, 1));
  const ship = A.image(s, 150, 34);
  A.image(A.bake('c11_cotton_town', W, H, c => {
    // the quay wall and the white buildings of an Indian port
    const wall = '#f4e4d0', dim = '#c89c98', deep = '#5c3458';
    rect(c, '#d8a480', 0, 164, W, 8); rect(c, '#fff0d0', 0, 164, W, 2); for (let x = 6; x < W; x += 24) rect(c, '#a87868', x, 167, 16, 5);
    const block = (x, w, top) => { rect(c, wall, x, top, w, 166 - top); rect(c, dim, x + w * 0.72, top, w * 0.28, 166 - top); for (let i = x; i < x + w; i += 7) rect(c, wall, i, top - 5, 4, 5); rect(c, dim, x, top + 3, w, 3); for (let i = x + 8; i < x + w - 12; i += 20) { poly(c, deep, curve([[i, 164], [i, top + 28], [i + 2, top + 20], [i + 6, top + 14], [i + 10, top + 20], [i + 12, top + 28], [i + 12, 164]])); stroke(c, '#e8a870', curve([[i - 2, top + 30], [i + 2, top + 18], [i + 6, top + 11], [i + 10, top + 18], [i + 14, top + 30]]), 1); } };
    block(300, 190, 96); block(-6, 92, 104);
    ribbedDome(c, 392, 96, 30, 36, ['#8c6c90', '#b894a8', '#dcbcb8', '#f4e0d0', '#fff8e8'], [0.8, -0.4], 11); rect(c, '#e8b848', 391, 50, 2, 12);
    for (const x of [318, 468]) { rect(c, wall, x - 6, 66, 12, 30); rect(c, dim, x + 2, 66, 4, 30); ribbedDome(c, x, 67, 9, 12, ['#8c6c90', '#b894a8', '#dcbcb8', '#f4e0d0', '#fff8e8'], [0.8, -0.4], 7); rect(c, '#e8b848', x - 1, 50, 2, 6); }
    palm(c, 104, 168, 112, 14); palm(c, 288, 168, 96, -12);
    cobbles(c, 172, ['#f4c896', '#d89c74', '#a86c60', '#6c4050']);
    // poles for the cloth lines
    for (const x of [112, 196, 284]) { rect(c, '#6c4034', x, 112, 4, 78); rect(c, '#e8b070', x + 3, 112, 1, 78); }
    // folded bales ready for the ship
    for (const [x, y, col] of [[140, 214, '#c83c4c'], [172, 220, '#2c5c9c'], [156, 204, '#e8a830']]) { poly(c, col, [[x - 18, y - 10], [x + 16, y - 13], [x + 20, y + 6], [x - 16, y + 9]]); poly(c, tone(col, '#fff0d0', 0.35), [[x - 18, y - 10], [x + 16, y - 13], [x + 12, y - 18], [x - 14, y - 16]]); stroke(c, '#5c3430', [[x - 1, y - 15], [x + 2, y + 8]], 2); }
  }));
  A.live((c, f) => {
    stroke(c, '#5c3430', curve([[114, 116], [155, 123], [198, 116]]), 1); stroke(c, '#5c3430', curve([[198, 116], [241, 123], [286, 116]]), 1);
    cloth(c, f, 120, 119, 30, 52, ['#c8303c', '#f4d8a0', '#2c3870'], 1); cloth(c, f, 156, 120, 34, 58, ['#2c58a8', '#f4ecdc', '#c8404c'], 4);
    cloth(c, f, 205, 120, 32, 56, ['#e8a020', '#a02848', '#2c6c54'], 2); cloth(c, f, 243, 119, 36, 50, ['#2c8468', '#f8e0a8', '#8c2c58'], 6);
  });
  const folk = [0, 1, 2, 3].map(v => A.bake('c11_cotton_folk' + v, W, H, c => {
    const ph = v * Math.PI / 2;
    person(c, 314, 212, 68, { dir: -1, light: 1, coat: '#2c2c40', legs: '#3c3048', skin: '#f0b898', hair: '#c88c48', hat: 'felt', hatCol: '#242034', sash: '#e87830', arm: 'up', ph: 0.6 + (v % 2) * 0.2 });
    person(c, 268, 210, 62, { dir: 1, light: 1, coat: '#f0e8dc', gown: true, legs: '#d8c8c0', skin: '#a86848', hat: 'turban', hatCol: '#d04058', arm: 'carry', ph, hold: (g, x, y) => { rect(g, '#2c8468', x - 3, y - 8, 18, 9); rect(g, '#f8e0a8', x - 3, y - 5, 18, 2); } });
    person(c, 100, 206, 56, { dir: 1, light: 1, coat: '#e8a020', gown: true, legs: '#a02848', sash: '#c8303c', skin: '#b07450', hat: 'scarf', hatCol: '#c8303c', arm: 'carry', ph: ph + 2, hold: (g, x, y) => { oval(g, '#c87448', x + 1, y - 7, 8, 8); rect(g, '#f0a868', x + 3, y - 12, 2, 7); } });
  }));
  const men = A.image(folk[0], 0, 0);
  const weaver = bust(A, 'c11_weaver', {
    skin: ['#b87850', '#6c3c50', '#eca878'], coat: ['#f0e4d0', '#b094a8', '#fff8e0'], collar: ['#c8303c', '#701c38'], iris: '#2c1810', brow: '#d8d0d4', old: 1, eye: 5, look: [2, 0],
    beard: { col: '#c8bcc4', hi: '#fff4f0', lo: '#8c7490', long: 6 },
    hat: (c, s) => s(g => { poly(g, '#d8384c', curve([[52, 58], [50, 32], [70, 12], [102, 10], [128, 26], [132, 50], [102, 44], [70, 50]], true)); onto(g, () => { for (const [a, b, d] of [[[52, 48], [90, 22], [128, 36]], [[58, 26], [94, 40], [120, 18]], [[54, 60], [90, 40], [132, 50]]]) stroke(g, '#8c1c3c', curve([a, b, d]), 2); for (let i = 0; i < 40; i++) rect(g, '#f8d8a0', 54 + hash(i, 1) * 74, 14 + hash(i, 2) * 36, 2, 2); stroke(g, '#ff9c84', curve([[98, 13], [122, 26], [129, 46]]), 3, 1); }); })
  })(-18, 84);
  return {
    tick(t, say) {
      men.setTexture(folk[Math.floor(t / 320) % 4]); weaver.tick(t, say);
      ship.setPosition(Math.round(148 + t / 420), 34 + Math.round(Math.sin(t / 700)));
      zoomTo(A, 1 + 0.06 * ease(t / 9000), 230, 140);
    }
  };
}

// ---------------------------------------------------------------- 1517: Wittenberg

export function wittenberg(A) {
  const back = c => sky(c, { cols: ['#2c2858', '#54407c', '#a85c78', '#ec9060', '#fcc878'], y1: 170, stars: 26, seed: 8, sun: { at: [350, 138], r: 13, col: '#ffd070', reach: 9 }, clouds: [[86, 32, 1.3, 3, ['#40306c', '#8c5080', '#f89c70'], [0.9, 0.5]], [320, 40, 1.5, 10, ['#40306c', '#8c5080', '#fca870'], [0.2, 0.9]], [446, 92, 0.8, 6, ['#8c4c74', '#d87868', '#ffd088'], [-0.8, 0.4]]] });
  A.image(A.bake('c11_witt_sky', W, H, back));
  A.live((c, f) => { for (let i = 0; i < 6; i++) { const x = 60 + Math.cos(f / 22 + i) * (20 + i * 7), y = 52 + Math.sin(f / 22 + i) * (7 + i * 2); stroke(c, '#241838', curve([[x - 5, y - 1], [x, y + 1], [x + 5, y - 1 + ((f >> 1) + i) % 3]]), 1); } });
  A.image(A.bake('c11_witt_town', W, H, c => {
    gable(c, 300, 186, 62, 74, '#d89878', { seed: 3, fog: 0.16 }); gable(c, 364, 186, 70, 96, '#c87068', { seed: 4, fog: 0.08 }); gable(c, 436, 186, 58, 68, '#d8b488', { seed: 7 });
    // the castle church: stone wall, pointed windows, round tower
    const stone = seed => (u, v) => { let t = brickTone(u, v, 1.4, '#b8847c', { seed, dark: '#3c1c38', light: '#ffc890', bw: 13, bh: 6 }); if (u > 126) t = tone(t, '#3c1c38', 0.3); return t; };
    frontWall(c, { x: 84, foot: 188, w: 170, h: 118, paint: stone(2) });
    poly(c, '#6c2c44', [[78, 70], [110, 30], [228, 30], [260, 70]]); for (let y = 36; y < 70; y += 6) for (let x = 110 - (y - 30) * 0.8 + (y % 12) / 2; x < 228 + (y - 30) * 0.8; x += 8) rect(c, '#a84c50', x, y, 6, 2); rect(c, '#ffb880', 110, 30, 118, 2);
    frontWall(c, { x: 232, foot: 188, w: 56, h: 152, paint: (u, v) => { let t = stone(5)(u, v); const p = u / 56; return p > 0.72 ? tone(t, '#ffc890', 0.3) : p < 0.28 ? tone(t, '#3c1c38', 0.34) : t; } });
    ribbedDome(c, 260, 37, 32, 26, ['#3c1c3c', '#5c2844', '#8c3c4c', '#c8645c', '#ffa070'], [0.8, -0.3], 9); rect(c, '#ffd880', 259, 2, 2, 12);
    const lancet = (x, y, w, h) => { poly(c, '#f4d8b8', curve([[x - 2, y + h], [x - 2, y + w * 0.6], [x + w / 2, y - 3], [x + w + 2, y + w * 0.6], [x + w + 2, y + h]])); poly(c, '#2c2448', curve([[x, y + h], [x, y + w * 0.7], [x + w / 2, y], [x + w, y + w * 0.7], [x + w, y + h]])); rect(c, '#c89060', x + w / 2 - 0.5, y + 3, 1, h - 3); for (let v = y + 9; v < y + h; v += 8) rect(c, '#c89060', x, v, w, 1); };
    for (const x of [96, 208]) lancet(x, 86, 16, 56); lancet(252, 56, 14, 30); lancet(252, 108, 14, 30);
    // the great door with its pointed arch
    poly(c, '#f4d8b8', curve([[124, 188], [124, 128], [144, 108], [162, 98], [180, 108], [200, 128], [200, 188]])); poly(c, '#8c5464', curve([[129, 188], [130, 130], [147, 113], [162, 104], [177, 113], [194, 130], [195, 188]]));
    poly(c, '#6c3c2c', curve([[134, 188], [134, 134], [149, 118], [162, 110], [175, 118], [190, 134], [190, 188]])); for (let x = 140; x < 190; x += 8) rect(c, '#44241c', x, 120, 1, 68); rect(c, '#44241c', 161, 112, 2, 76); for (const y of [142, 170]) { rect(c, '#3c3444', 136, y, 52, 3); for (let x = 138; x < 188; x += 7) rect(c, '#c8a878', x, y + 1, 1, 1); }
    for (const x of [84, 252]) { poly(c, '#8c5c64', [[x, 188], [x + 8, 100], [x + 16, 188]]); stroke(c, '#ffc890', [[x + 8, 100], [x + 16, 188]], 1); }
    rect(c, '#d8a890', 118, 188, 88, 5); rect(c, '#a8747c', 110, 193, 104, 5);
    cobbles(c, 196, ['#e0a478', '#a87068', '#70485c', '#40284c']); rect(c, '#40284c', 0, 186, 84, 10);
  }));
  // the seller of indulgences: his cross, his strong box, and people paying
  const sellers = [0, 1, 2, 3].map(v => A.bake('c11_witt_seller' + v, W, H, c => {
    flagPole(c, 382, 112, 214, 3); rect(c, '#d89838', 372, 120, 22, 3);
    poly(c, '#8c2c40', [[373, 123], [393, 123], [393, 166], [383, 156], [373, 166]]); rect(c, '#f4c848', 381, 128, 4, 22); rect(c, '#f4c848', 376, 134, 14, 4);
    person(c, 356, 212, 66, { dir: -1, light: -1, coat: '#8c2c40', gown: true, legs: '#6c1c38', sash: '#e8c060', skin: '#e8b090', hat: 'cap', hatCol: '#a83848', arm: 'up', ph: 0.6 + v * 0.3 });
    poly(c, '#5c3428', [[300, 196], [346, 196], [346, 216], [300, 216]]); rect(c, '#8c8498', 304, 196, 4, 20); rect(c, '#8c8498', 338, 196, 4, 20); rect(c, '#1c1020', 303, 192, 40, 6); for (let i = 0; i < 24; i++) { oval(c, '#d8a830', 306 + hash(i, 2) * 34, 190 + hash(i, 3) * 5, 3, 1.5); rect(c, '#fff0a0', 305 + hash(i, 2) * 34, 189 + hash(i, 3) * 5, 2, 1); }
    person(c, 282, 214, 60, { dir: 1, light: -1, coat: '#5c6c54', legs: '#4c3c50', hat: 'felt', hatCol: '#7c5c44', arm: 'carry', ph: v * 1.5 });
    person(c, 252, 217, 56, { dir: 1, light: -1, coat: '#6c4c6c', gown: true, legs: '#54405c', hat: 'scarf', hatCol: '#d8c8b0', arm: 'down', ph: v });
    if (v > 1) { oval(c, '#f4c848', 300, 176 + (v - 2) * 8, 2.4, 2.4); rect(c, '#fff0a0', 299, 175 + (v - 2) * 8, 1, 1); }
  }));
  const deal = A.image(sellers[0], 0, 0);
  // the list of 95 points, nailed to the door
  const paper = A.image(A.bake('c11_witt_paper', W, H, c => { poly(c, '#f4ead0', [[149, 134], [175, 132], [176, 168], [150, 170]]); rect(c, '#8c3c38', 156, 137, 13, 2); for (let i = 0; i < 9; i++) rect(c, '#5c4050', 153, 142 + i * 3, 19 - (i % 3) * 4, 1); rect(c, '#2c1828', 161, 133, 3, 3); }), 0, 0);
  A.live((c, f) => {
    for (const [x, y] of [[104, 176], [222, 176]]) { glow(c, '#ffa844', x, y, 24, 22, 0.6 + Math.sin(f / 3 + x) * 0.07); rect(c, '#3c2430', x - 3, y - 7, 7, 2); rect(c, '#ffd070', x - 2, y - 5, 5, 8); rect(c, '#3c2430', x - 3, y + 3, 7, 2); }
    for (let i = 0; i < 16; i++) { const q = ((f * 0.8 + i * 17) % 100) / 100, x = (i * 61 + q * 90) % W; rect(c, i % 2 ? '#c87838' : '#e8a848', x, 90 + q * 130 + Math.sin(f / 4 + i) * 6, 3, 2); }
  });
  const monk = bust(A, 'c11_luther', {
    skin: ['#e0a880', '#8c5870', '#fcd0a0'], coat: ['#2c2438', '#181024', '#8c6c90'], iris: '#3c2818', brow: '#3c2420', browW: 5, stern: 1, mood: 'grave', eye: 5, look: [2, 0], jaw: 'soft',
    behind: (c, s) => s(g => poly(g, '#241c30', curve([[36, 140], [38, 100], [60, 90], [120, 100], [134, 132], [90, 150]], true))),
    hat: (c, s) => s(g => { poly(g, '#5c3424', curve([[54, 70], [56, 54], [72, 51], [94, 55], [112, 51], [126, 54], [128, 64], [116, 60], [94, 63], [76, 60], [71, 70], [68, 80], [60, 76]], true)); onto(g, () => strands(g, ['#8c5838', '#3c2018'], [[[58, 70], [60, 58], [72, 54]], [[76, 56], [94, 59], [112, 55]], [[62, 74], [66, 62], [72, 56]]], 1, 1)); }),
    extra: c => { for (const [x, y] of [[96, 104], [104, 108], [112, 103], [90, 98]]) rect(c, '#a87068', x, y, 1, 1); }
  })(-20, 82);
  return {
    tick(t, say) {
      paper.setAlpha(t > 2400 || say?.line >= 1 ? 1 : 0);
      deal.setTexture(sellers[Math.floor(t / 360) % 4]); monk.tick(t, say);
      zoomTo(A, 1 + 0.07 * ease(t / 8000), 210, 130);
    }
  };
}

// ---------------------------------------------------------------- 1618: thirty years of war

export function war(A) {
  const back = c => {
    sky(c, { cols: ['#080818', '#141430', '#2c2444', '#5c2c3c', '#a44830'], y1: 168, seed: 9, clouds: [[60, 24, 1.8, 4, ['#0c0c22', '#20204a', '#5c4c70'], [0.6, 0.6]], [210, 40, 2, 12, ['#0c0c22', '#242048', '#6c4c68'], [0.2, 0.9]], [390, 26, 1.9, 7, ['#0c0c22', '#20204a', '#54487c'], [-0.6, 0.6]], [330, 80, 1.1, 2, ['#1c1430', '#54284c', '#c8604c'], [-0.3, 0.9]]] });
  };
  const village = c => {
    for (let x = 0; x < W; x++) { const h = 16 + Math.sin(x / 37) * 9 + Math.sin(x / 11) * 2; rect(c, '#1c1430', x, 168 - h, 1, h + 24); rect(c, '#8c3c38', x, 168 - h, 1, 1); }
    // roofs open to the sky, a church spire still standing
    const house = (x, w, h) => { frontWall(c, { x, foot: 172, w, h, paint: (u, v) => (-v > h - Math.floor(hash(u >> 3, x) * 4) * 4) ? null : (u % 16 > 5 && u % 16 < 11 && -v % 18 > 7 && -v % 18 < 15) ? '#ff9838' : tone(brickTone(u, v, 1.5, '#4c2838', { seed: x, dark: '#100818', light: '#c85c3c' }), '#ff7830', u < 3 ? 0.4 : 0) }); for (let i = 0; i <= 4; i++) stroke(c, '#140a18', [[x + i * w / 4, 172 - h], [x + w / 2, 172 - h - 16]], 2); stroke(c, '#e8683c', [[x, 172 - h], [x + w / 2, 172 - h - 16]], 1); };
    house(196, 40, 30); house(250, 32, 42); house(330, 48, 34); house(396, 34, 26); house(442, 44, 40);
    rect(c, '#2c1828', 296, 104, 20, 68); rect(c, '#c8583c', 296, 104, 2, 68); poly(c, '#1c1020', [[292, 104], [306, 62], [320, 104]]); stroke(c, '#e8704c', [[292, 104], [306, 62]], 1); rect(c, '#ffa040', 303, 116, 6, 12);
  };
  const mud = c => {
    wash(c, ['#4c2838', '#30182c', '#1c1024', '#0c0818'], 172, H);
    const r = rnd(5); for (let i = 0; i < 800; i++) { const k = r(), y = 174 + k * (H - 174); rect(c, r() > 0.7 ? '#8c4440' : '#0c0818', r() * W, y, 2 + k * 5, 1); }
    rubble(c, { x0: 150, x1: 480, y0: 176, y1: 186, n: 60, seed: 6, size: [2, 5], cols: ['#4c2c3c', '#2c1c30'], light: '#e87048' });
  };
  A.image(A.bake('c11_war_sky', W, H, back));
  A.live((c, f) => {
    const o = { kind: 'city', cols: ['#140c1c', '#2c1828', '#5c2c30', '#a84c34'], glow: ['#5c1c18', '#c44a1c', '#ffa040'], life: 160, heat: 0.8, light: [0, 1] };
    plume(c, f, 266, 132, { ...o, h: 130, r0: 6, r1: 20, wind: 60, n: 20, seed: 2 }); plume(c, f + 50, 420, 140, { ...o, h: 110, r0: 5, r1: 17, wind: 40, n: 17, seed: 7 });
  });
  A.image(A.bake('c11_war_village', W, H, c => { village(c); mud(c); }));
  A.live((c, f) => {
    for (const [x, y, w, h, i] of [[214, 142, 28, 30, 1], [268, 132, 22, 34, 4], [356, 140, 34, 32, 7], [462, 134, 26, 30, 9]]) { glow(c, '#ff7028', x, y - 8, w, h, 0.6); fire(c, f, x, y, { w, h, seed: i, sparks: 6 }); }
  });
  // the column on the march: pikes, muskets, two colours, trudging left to right
  const PW = 112;
  const file = v => (c, i) => {
    const x = 20 + i * 30, ph = v * Math.PI / 2 + i * 1.7, y = 104 - ((v + i) % 2), pike = i % 3 !== 1;
    person(c, x, y, 54 + (i % 2) * 3, { dir: 1, light: 1, coat: ['#7c3438', '#4c4c64', '#6c5438'][i % 3], legs: ['#3c2c40', '#5c3438'][i % 2], skin: '#c8886c', hat: i % 3 === 0 ? 'felt' : 'tin', hatCol: i % 3 === 0 ? '#3c2c38' : '#7c7c90', arm: 'carry', bend: 0.08, ph, glowCol: '#ff9850', darkCol: '#140c28', hold: (g, hx, hy) => { if (pike) { stroke(g, '#8c5c40', [[hx - 8, hy + 14], [hx + 10, hy - 50]], 2); poly(g, '#e8e0f0', [[hx + 9, hy - 49], [hx + 14, hy - 60], [hx + 12, hy - 47]]); } else { stroke(g, '#5c3c30', [[hx + 3, hy + 3], [hx - 18, hy - 17]], 3); stroke(g, '#c8c0d8', [[hx - 8, hy - 9], [hx - 24, hy - 24]], 1.6); } } });
  };
  const ranks = [0, 1, 2, 3].map(v => sprite(A, 'c11_war_rank' + v, PW, 120, c => { const man = file(v); for (let i = 0; i < 3; i++) man(c, i); }, null));
  const column = [...Array(6)].map((_, i) => A.image(ranks[0], -PW + i * 96, 96));
  A.live((c, f) => {
    // puddles catching the fire, then the rain over everything
    for (const [x, y, rx] of [[190, 216, 44], [300, 208, 30], [420, 219, 38]]) { oval(c, '#3c2448', x, y, rx, 5); c.globalAlpha = 0.85; for (let i = 0; i < 9; i++) rect(c, i % 3 ? '#e86838' : '#ffc060', x - rx * 0.7 + hash(i, x) * rx * 1.3 + Math.sin(f / 3 + i) * 2, y - 3 + (i % 4) * 2, 6 + hash(i, f >> 2) * 8, 1); c.globalAlpha = 1; const q = ((f + x) % 14) / 14; c.globalAlpha = 1 - q; stroke(c, '#a8a8d8', curve([[x - 12 * q, y], [x, y - 3 * q], [x + 12 * q, y], [x, y + 3 * q], [x - 12 * q, y]]), 1); c.globalAlpha = 1; }
    mist(c, f, { y: 196, h: 10, speed: 0.5, seed: 2, gap: 0.55, alpha: 0.3, cols: ['#2c1c34', '#6c384c', '#c8684c'], light: [0.5, -0.6] });
    c.globalAlpha = 0.5; for (let i = 0; i < 190; i++) { const y = (hash(i, 2) * 300 + f * 26) % 290 - 10, x = (hash(i, 1) * 560 - y * 0.28 + 560) % 560 - 40; stroke(c, i % 3 ? '#8c9cd0' : '#d8dcf8', [[x, y], [x - 3, y + 10]], 1); } c.globalAlpha = 1;
  });
  const soldier = bust(A, 'c11_soldier', {
    flip: true, skin: ['#c88870', '#60385c', '#fc9c68'], coat: ['#4c4c68', '#24243c', '#ff8c54'], collar: ['#8c6c74', '#4c3450'], iris: '#54708c', brow: '#2c1c24', mood: 'grave', old: 1, eye: 5, look: [2, 1], blush: 0.08,
    beard: { col: '#4c2c2c', hi: '#a85c44', lo: '#241418', long: -2 },
    hat: (c, s) => s(g => { poly(g, '#54546c', curve([[52, 52], [58, 28], [88, 10], [118, 20], [134, 48], [96, 44]], true)); onto(g, () => { poly(g, '#2c2c48', curve([[50, 56], [60, 22], [80, 16], [72, 54]], true)); stroke(g, '#ff9c60', curve([[96, 13], [120, 26], [132, 46]]), 3, 1); stroke(g, '#a8a8c8', curve([[92, 12], [88, 28], [90, 46]]), 2); }); s(o => { poly(o, '#484864', curve([[36, 46], [62, 50], [98, 42], [132, 44], [156, 32], [146, 50], [124, 54], [94, 54], [58, 62]], true)); onto(o, () => stroke(o, '#ffa868', curve([[100, 44], [134, 46], [152, 36]]), 2, 1)); }); })
  })(312, 80);
  return {
    tick(t, say) {
      const speed = say?.line >= 1 ? 26 : 44;
      this.walked = (this.walked ?? 0) + (t - (this.last ?? t)) / speed; this.last = t;
      column.forEach((img, i) => { img.setTexture(ranks[(Math.floor(t / 220) + i) % 4]); img.setPosition(Math.round((i * 96 + this.walked) % 576) - PW, 96 + (i % 2) * 2); });
      soldier.tick(t, say); zoomTo(A, 1 + 0.07 * ease(t / 8000), 230, 140);
    }
  };
}

// ---------------------------------------------------------------- 1648: Westphalia

export function westphalia(A) {
  A.image(A.bake('c11_peace_hall', W, H, c => {
    // panelled walls, three tall windows, a map of the German lands
    wash(c, ['#54303c', '#7c4844', '#8c5448'], 0, 176);
    for (let x = 0; x < W; x += 40) { rect(c, '#44242c', x, 0, 3, 176); rect(c, '#b87058', x + 3, 0, 1, 176); rect(c, '#6c3c3c', x + 9, 116, 24, 50); rect(c, '#b87058', x + 9, 116, 24, 1); rect(c, '#44242c', x + 9, 165, 24, 2); }
    rect(c, '#b87058', 0, 104, W, 4); rect(c, '#44242c', 0, 108, W, 3);
    for (const x of [44, 214, 384]) {
      poly(c, '#d8b080', curve([[x - 5, 150], [x - 5, 46], [x + 26, 14], [x + 57, 46], [x + 57, 150]])); c.save(); c.beginPath(); c.moveTo(x, 146); c.lineTo(x, 46); c.quadraticCurveTo(x + 26, 8, x + 52, 46); c.lineTo(x + 52, 146); c.clip();
      wash(c, ['#8cc0e8', '#c8e0ec', '#f8ecc8'], 14, 146, x, x + 52); for (let i = 0; i < 6; i++) gable(c, x - 8 + i * 12, 148 + (i % 2) * 4, 13, 16 + hash(i, x) * 14, ['#c87868', '#d8a878', '#b88890'][i % 3], { seed: i + x, fog: 0.4, haze: '#c8e0ec' });
      for (let y = 18; y < 146; y += 16) rect(c, '#5c3c40', x, y, 52, 2); for (let i = x + 12; i < x + 52; i += 13) rect(c, '#5c3c40', i, 8, 2, 140); c.restore();
      rect(c, '#e8c898', x - 8, 150, 68, 5); rect(c, '#6c3c3c', x - 6, 155, 64, 3);
      for (const [s, X] of [[1, x - 16], [-1, x + 68]]) { poly(c, '#8c2438', curve([[X - 8 * s, 14], [X + 14 * s, 18], [X + 6 * s, 80], [X + 16 * s, 160], [X - 8 * s, 164]])); for (let i = 0; i < 3; i++) stroke(c, i % 2 ? '#c84450' : '#5c1430', curve([[X - 4 * s + i * 5 * s, 20], [X - 2 * s + i * 3 * s, 84], [X + i * 6 * s, 158]]), 2); rect(c, '#e8b848', X - 9, 82, 19, 4); }
    }
    for (const [x, map] of [[140, 1], [316, 0]]) {
      rect(c, '#e8b848', x - 26, 30, 52, 64); rect(c, '#5c3428', x - 23, 33, 46, 58);
      if (map) { rect(c, '#f0dcb0', x - 21, 35, 42, 54); for (const [dx, dy, col] of [[-9, 46, '#c87c68'], [6, 44, '#8ca878'], [-4, 58, '#d8b450'], [10, 62, '#a880a8'], [-10, 72, '#7ca0b0'], [6, 76, '#c87c68']]) { poly(c, col, curve([[x + dx - 9, dy], [x + dx, dy - 8], [x + dx + 9, dy - 2], [x + dx + 5, dy + 8], [x + dx - 6, dy + 7]], true)); oval(c, '#3c2030', x + dx, dy, 1.4, 1.4); } }
      else { rect(c, '#a83040', x - 21, 35, 42, 54); poly(c, '#f4c848', [[x - 12, 48], [x + 12, 48], [x + 12, 66], [x, 80], [x - 12, 66]]); rect(c, '#2c1828', x - 1, 50, 3, 26); rect(c, '#2c1828', x - 10, 58, 21, 3); }
    }
    for (let y = 176, j = 0; y < H; y += 10 + j * 2, j++) for (let x = -20, i = 0; x < W + 20; x += 34 + j * 6, i++) rect(c, (i + j) % 2 ? '#d8b088' : '#5c3440', x + (x - 240) * j * 0.02, y, 34 + j * 6, 10 + j * 2);
    c.globalAlpha = 0.22; for (const x of [44, 214, 384]) poly(c, '#fff0b8', [[x, 60], [x + 52, 40], [x - 6, 230], [x - 84, 230]]); c.globalAlpha = 1;
  }));
  // the envoys behind the table, taking turns to sign
  const envoys = [0, 1, 2, 3].map(v => A.bake('c11_peace_men' + v, W, H, c => {
    const men = [[132, '#2c2c44', 'felt', '#1c1828', '#e8e0d0'], [172, '#6c2438', 'none', '#2c1c1c', '#f4ecdc'], [222, '#28504c', 'felt', '#3c2c24', '#e8b848'], [272, '#2c2c44', 'none', '#c8c0c8', '#f4ecdc'], [316, '#5c4424', 'felt', '#1c1828', '#c83848']];
    men.forEach(([x, coat, hat, col, sash], i) => person(c, x, 208, 74 - (i % 2) * 3, { view: 'front', light: i < 2 ? 1 : -1, coat, sash, legs: coat, skin: ['#e8b090', '#d89c7c'][i % 2], hair: i === 3 ? '#c8c0c8' : col, hat, hatCol: col, arm: i === v ? 'carry' : 'down', ph: i }));
    // the long table, its green cloth and the treaty
    poly(c, '#2c6c58', [[110, 182], [338, 182], [350, 196], [98, 196]]); rect(c, '#e8c060', 98, 196, 252, 2); poly(c, '#1c4c44', [[98, 198], [350, 198], [346, 224], [102, 224]]); for (let x = 112; x < 344; x += 22) { stroke(c, '#10343c', [[x, 200], [x - 3, 223]], 3); stroke(c, '#3c8c6c', [[x + 6, 200], [x + 5, 223]], 2); }
    for (const [x, y] of [[156, 186], [212, 184], [262, 187]]) { poly(c, '#f8ecd0', [[x, y], [x + 24, y - 1], [x + 27, y + 8], [x - 2, y + 9]]); for (let i = 0; i < 3; i++) rect(c, '#7c5c68', x + 3, y + 2 + i * 2, 18 - i * 3, 1); oval(c, '#c82c38', x + 21, y + 8, 3, 2.4); }
    const qx = [170, 212, 250, 290][v]; stroke(c, '#fff8f0', curve([[qx, 188], [qx + 5, 178], [qx + 12, 172]]), 3, 1); rect(c, '#1c1020', 196, 184, 6, 5);
  }));
  const table = A.image(envoys[0], 0, 0);
  A.live((c, f) => {
    // the chandelier and the candles
    stroke(c, '#5c3c30', [[222, 0], [222, 22]], 1); stroke(c, '#e8b848', curve([[190, 26], [204, 38], [222, 40], [240, 38], [254, 26]]), 3); oval(c, '#e8b848', 222, 36, 6, 8);
    for (const x of [190, 206, 238, 254]) candle(c, f + x, x, x === 190 || x === 254 ? 14 : 22);
    for (let i = 0; i < 40; i++) { const x = (hash(i, 3) * 440 + Math.sin(f / 18 + i) * 10), y = 60 + ((hash(i, 4) * 130 + f * 0.3) % 130); c.globalAlpha = 0.5; rect(c, '#fff4c8', x, y, 1, 1); } c.globalAlpha = 1;
  });
  const prince = bust(A, 'c11_prince', {
    skin: ['#e8b090', '#98586c', '#ffd8b0'], coat: ['#8c2c44', '#541430', '#ffa878'], iris: '#3c5c7c', brow: '#4c2c20', eye: 5, look: [2, 0], jaw: 'soft', hair: ['#6c3c24', '#b07040'],
    beard: { col: '#6c3c24', hi: '#c88450', lo: '#3c2014', long: -6 },
    collar: ['#fdf8ee', '#b8a8c0'],
    hat: (c, s) => s(g => { poly(g, '#6c3c24', curve([[52, 100], [48, 56], [62, 34], [92, 28], [118, 38], [128, 58], [112, 48], [90, 48], [76, 54], [72, 70], [70, 96], [62, 108]], true)); onto(g, () => strands(g, ['#b07040', '#3c2014'], [[[60, 90], [54, 62], [68, 40]], [[68, 100], [64, 74], [70, 54]], [[70, 40], [92, 32], [118, 44]], [[56, 104], [56, 84], [62, 66]]], 2, 1)); }),
    extra: (c, s) => s(g => { poly(g, '#fdf8ee', curve([[76, 122], [98, 128], [122, 118], [126, 140], [110, 134], [100, 152], [90, 136], [74, 138]], true)); onto(g, () => { for (let x = 78; x < 124; x += 6) stroke(g, '#c0b0c8', [[x + 6, 124], [x, 146]], 1); }); })
  })(-22, 82);
  const clerk = bust(A, 'c11_noble', {
    flip: true, skin: ['#dca080', '#8c5068', '#fcc8a0'], coat: ['#28344c', '#141c30', '#e8a880'], collar: ['#fdf8ee', '#b8a8c0'], iris: '#4c3418', brow: '#8c7c88', old: 1, eye: 5, look: [2, 1], hair: ['#a89ca4', '#e8e0e0'],
    beard: { col: '#a89ca4', hi: '#ece4e4', lo: '#6c5c74', long: 4 },
    hat: (c, s) => s(g => { poly(g, '#1c1828', curve([[50, 54], [58, 30], [90, 22], [120, 28], [134, 48], [96, 44]], true)); poly(g, '#241c34', curve([[34, 52], [70, 44], [110, 40], [154, 46], [126, 54], [90, 52], [58, 62]], true)); stroke(g, '#c83848', curve([[56, 46], [94, 36], [128, 44]]), 4); })
  })(322, 82);
  return {
    tick(t, say) {
      table.setTexture(envoys[Math.floor(t / 900) % 4]); prince.tick(t, say); clerk.tick(t, null);
      zoomTo(A, 1 + 0.07 * ease(t / 9000), 240, 130);
    }
  };
}

// ---------------------------------------------------------------- 1750

// The street both city shots share.
function street(c, night) {
  const cols = ['#c87468', '#d8a870', '#a88494', '#c89470', '#8c9474', '#b86c70'];
  const haze = night ? '#24305c' : '#d8c8c8';
  for (let i = 0, x = -8; x < W; i++) { const w = 40 + (hash(i, 9) * 16 | 0); gable(c, x, 176 + (i % 2), w, 52 + hash(i, 10) * 44, cols[i % 6], { seed: i * 7 + 2, night, haze, fog: 0.18, lit: 0.5 }); x += w + 2; }
  cobbles(c, 178, night ? ['#5c5484', '#3c3460', '#282448', '#141430'] : ['#f0c8a0', '#c09484', '#88606c', '#543c58']);
}

export function reason(A) {
  const back = c => sky(c, { cols: ['#4c80c8', '#7ca8dc', '#b0d0e4', '#f4e4c4', '#fcd8a8'], y1: 170, seed: 4, sun: { at: [80, 34], r: 13, col: '#fff0b0', reach: 8 }, clouds: [[200, 28, 1.3, 2, ['#8ca8d0', '#dce4f0', '#fffaf0'], [-0.9, -0.1]], [390, 40, 1.4, 7, ['#8ca8d0', '#dce4f0', '#fffaf0'], [-0.9, -0.2]]] });
  A.image(A.bake('c11_reason_sky', W, H, back));
  A.live((c, f) => gulls(c, f, 5, 40, '#f8f4f0', 8));
  A.image(A.bake('c11_reason_street', W, H, c => {
    street(c, false);
    // a coffee house with its big window, and a workshop where a new machine stands
    const shop = (x, w, frame, sign) => { rect(c, frame, x, 130, w, 60); rect(c, '#f4e4cc', x - 3, 126, w + 6, 5); rect(c, '#3c2030', x + 5, 138, w - 10, 44); wash(c, ['#8c5030', '#e89c48'], 139, 181, x + 6, x + w - 6); rect(c, frame, x + 8, 112, w - 16, 14); rect(c, '#e8c060', x + 10, 114, w - 20, 10); sign(x + w / 2, 119); };
    shop(176, 86, '#2c6458', (x, y) => { rect(c, '#5c3428', x - 6, y - 3, 10, 7); stroke(c, '#5c3428', curve([[x + 4, y - 2], [x + 8, y], [x + 4, y + 2]]), 1); });
    for (let i = 182; i < 260; i += 14) person(c, i + 6, 184, 30, { dir: i % 28 ? 1 : -1, coat: ['#5c3448', '#3c4464'][(i >> 2) % 2], hat: i % 3 ? 'felt' : 'none', arm: 'carry', line: null });
    for (let x = 181; x < 262; x += 27) rect(c, '#2c6458', x, 138, 3, 44); rect(c, '#2c6458', 181, 156, 76, 2);
    shop(268, 74, '#6c3c58', (x, y) => { for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; stroke(c, '#5c3428', [[x, y], [x + Math.cos(a) * 5, y + Math.sin(a) * 5]], 1); } });
    for (const x of [296, 322]) { rect(c, '#5c3428', x - 1, 142, 3, 40); } for (const y of [150, 172]) rect(c, '#5c3428', 274, y, 62, 3); for (let x = 280; x < 336; x += 8) { stroke(c, '#f8f0e0', [[x, 153], [x, 171]], 1); rect(c, '#c89058', x - 1, 164, 3, 6); }
  }));
  const walk = [0, 1, 2, 3].map(v => A.bake('c11_reason_walk' + v, W, H, c => {
    const ph = v * Math.PI / 2, o = { light: -1 };
    person(c, 150, 204, 56, { ...o, dir: 1, coat: '#3c6c8c', legs: '#4c3c50', hat: 'felt', hatCol: '#3c2c34', ph });
    person(c, 190, 210, 58, { ...o, dir: -1, coat: '#c85c68', gown: true, legs: '#a84458', sash: '#f4e4cc', hat: 'scarf', hatCol: '#f4e4cc', ph: ph + 1 });
    person(c, 312, 206, 52, { ...o, dir: -1, coat: '#8c7444', legs: '#54405c', hat: 'cap', hatCol: '#5c3c34', arm: 'carry', ph, hold: (g, x, y) => { rect(g, '#f4ecdc', x - 4, y - 8, 12, 9); rect(g, '#7c5c68', x - 2, y - 6, 8, 1); rect(g, '#7c5c68', x - 2, y - 3, 8, 1); } });
    // the man with the great encyclopaedia, at his table
    person(c, 366, 210, 66, { dir: -1, light: -1, coat: '#a84c34', legs: '#4c3448', skin: '#e8b090', hair: '#c8c0c4', arm: 'carry', ph: 0.6, hold: (g, x, y) => { rect(g, '#5c2c34', x - 9, y - 9, 20, 13); rect(g, '#f4ecdc', x - 7, y - 8, 16, 9); rect(g, '#7c5c68', x, y - 8, 1, 9); rect(g, '#7c5c68', x - 5, y - 5, 4, 1); rect(g, '#7c5c68', x + 2, y - 5, 5, 1); } });
    poly(c, '#6c4034', [[338, 196], [400, 196], [404, 202], [334, 202]]); for (const x of [340, 394]) rect(c, '#4c2c2c', x, 202, 5, 22);
    for (const [x, y, w, col] of [[378, 194, 22, '#2c5c54'], [380, 189, 18, '#8c2c40'], [379, 184, 20, '#c89038']]) { rect(c, col, x, y - 3, w, 5); rect(c, '#f4ecdc', x + 2, y - 1, w - 2, 2); }
  }));
  const folk = A.image(walk[0], 0, 0);
  const newton = bust(A, 'c11_newton', {
    skin: ['#e8b498', '#946078', '#ffdcc0'], coat: ['#4c2c60', '#2c1840', '#c8a0e0'], collar: ['#fdf8ee', '#b8a8c8'], iris: '#4c5c74', brow: '#a89ca8', old: 1, eye: 5, look: [2, -1], nose: 1,
    hat: (c, s) => s(g => { poly(g, '#d8d0dc', curve([[40, 134], [36, 96], [46, 80], [44, 56], [60, 34], [90, 26], [118, 36], [130, 58], [112, 46], [92, 46], [76, 54], [72, 74], [74, 100], [70, 124], [58, 140]], true)); onto(g, () => strands(g, ['#fdf8ff', '#9c8cac'], [[[50, 130], [44, 100], [54, 84]], [[60, 134], [66, 106], [62, 82]], [[50, 76], [52, 52], [68, 38]], [[64, 46], [88, 32], [114, 42]], [[62, 70], [68, 56], [82, 48]], [[44, 112], [52, 96], [48, 80]]], 2, 1)); })
  })(-18, 82);
  A.live((c, f) => {
    // a glass prism on a stand, and white light broken into its colours
    rect(c, '#5c3c30', 128, 196, 4, 18); rect(c, '#5c3c30', 120, 213, 20, 4);
    c.globalAlpha = 0.75; poly(c, '#fff8e0', [[84, 40], [88, 38], [130, 186], [126, 189]]);
    ['#e84048', '#f89830', '#f8e040', '#48b860', '#3888e0', '#7848c0'].forEach((col, i) => { c.globalAlpha = 0.6 + 0.2 * Math.sin(f / 4 + i); poly(c, col, [[134, 186 + i], [200, 190 + i * 6], [200, 196 + i * 6], [134, 188 + i]]); }); c.globalAlpha = 1;
    poly(c, '#c8ecff', [[118, 197], [130, 174], [142, 197]]); poly(c, '#8cbce8', [[130, 174], [142, 197], [131, 197]]); stroke(c, '#ffffff', [[120, 195], [130, 176]], 2);
  });
  return { tick(t, say) { folk.setTexture(walk[Math.floor(t / 300) % 4]); newton.tick(t, say); zoomTo(A, 1 + 0.06 * ease(t / 7000), 220, 140); } };
}

export function home(A) {
  const back = c => sky(c, { cols: ['#070a20', '#121a40', '#24305c', '#44487c', '#6c5c8c'], y1: 170, stars: 160, seed: 27, sun: { at: [406, 36], r: 12, col: '#e8ecff', core: '#fbfcff' }, clouds: [[80, 40, 1.2, 14, ['#181c40', '#30345c', '#7c84b4'], [0.9, 0]], [318, 22, 0.9, 3, ['#181c40', '#343860', '#6c74a4'], [0.8, 0.3]]] });
  A.image(A.bake('c11_home_sky', W, H, back));
  A.live((c, f) => { for (let i = 0; i < 24; i++) if ((f + i * 9) % 29 < 3) rect(c, '#ffffff', hash(i, 1, 28) * W, hash(i, 2, 28) * 70, 2, 2); });
  A.image(A.bake('c11_home_street', W, H, c => {
    street(c, true);
    person(c, 446, 212, 62, { dir: -1, light: -1, coat: '#a84c34', legs: '#4c3448', hair: '#c8c0c4', arm: 'up', ph: 1, glowCol: '#ffc070', darkCol: '#181438' });
  }));
  let now = 0;
  A.live((c, f) => {
    for (const x of [44, 432]) { stroke(c, '#1c1430', [[x, 216], [x, 140]], 3); stroke(c, '#5c5484', [[x + 1, 216], [x + 1, 140]], 1); glow(c, '#ffa844', x, 134, 40, 36, 0.65 + Math.sin(f / 3 + x) * 0.06); rect(c, '#241830', x - 6, 125, 13, 3); rect(c, '#ffd070', x - 4, 128, 9, 12); rect(c, '#fff0b0', x - 2, 131 + (f % 3 === 0), 4, 7); rect(c, '#241830', x - 6, 140, 13, 3); }
    candle(c, f, 432, 170);
    riftTear(c, f, 240, 82, 1 - ease((now - 1300) / 1400));
    for (let i = 0; i < 26; i++) { const q = ((f + i * 11) % 80) / 80, a = i * 2.4; c.globalAlpha = 1 - q; if (now > 1300) rect(c, i % 2 ? '#e8c8ff' : '#fff0c0', 240 + Math.cos(a) * q * 90, 82 + Math.sin(a) * q * 60 + q * q * 40, 2, 2); } c.globalAlpha = 1;
  });
  const party = dropIn(A, [92, 164, 252, 324], { light: '#c8d0ff', ground: 217 });
  return { tick(t) { now = t; party.tick(t + 2000); zoomTo(A, 1 + 0.08 * ease(t / 4000), 240, 110); } };
}

export default { cotton, wittenberg, war, westphalia, reason, home };

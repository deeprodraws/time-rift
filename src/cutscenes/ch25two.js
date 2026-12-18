// Chapter 25, shot 4: two faces of the new world. On the left glass towers, new
// skills and new wealth; on the right smog, low wages and fading local ways.
// Facts: Stearns 8th ed., chapter 25 (telephone services set up in India for
// foreign companies, multinational factories and low wages, industrial skills,
// fast-food chains, coal smoke and poisoned water). Original art, painted in code.

import { rect, poly, oval, curve, stroke, onto, rnd, wash, mix } from '../core/anime.js';
import { W, H, ease, zoomTo } from './kit.js';
import { plume, mist } from './smoke.js';
import { tones, sheetOf, bigHead, strands } from './closeup.js';
import { tone, hash, sheet, glow, sky, water, person, paving, camera } from './scenery.js';
import { palm } from './ch25parts.js';

const VX = 236, HY = 160, SUN = [236, 74];
const seam = y => 258 - y * 0.14;                  // where the two worlds meet

const half = (c, right, paint) => {
  c.save(); c.beginPath();
  if (right) { c.moveTo(seam(0), 0); c.lineTo(W, 0); c.lineTo(W, H); c.lineTo(seam(H), H); } else { c.moveTo(0, 0); c.lineTo(seam(0), 0); c.lineTo(seam(H), H); c.lineTo(0, H); }
  c.closePath(); c.clip(); paint(); c.restore();
};

function paintSky(c) {
  half(c, false, () => sky(c, { cols: ['#2458a8', '#4c8cd4', '#8cc0ec', '#d4e8f0', '#ffe8c0'], y1: HY + 4, seed: 3, sun: { at: SUN, r: 14, col: '#fff0b8', reach: 10 },
    clouds: [[64, 34, 1.3, 5, ['#8ca4d0', '#dce4f4', '#ffffff'], [0.9, 0.2]], [160, 92, 0.6, 9, ['#a8bcdc', '#e8ecf4', '#fff8e0'], [0.8, 0]]] }));
  half(c, true, () => {
    sky(c, { cols: ['#3c3438', '#685850', '#948060', '#b89c6c', '#d0b478'], y1: HY + 4, seed: 8, sun: { at: SUN, r: 14, col: '#f08c48', core: '#ffc070', reach: 7 },
      clouds: [[356, 28, 1.5, 12, ['#3c343c', '#5c4c4c', '#8c7460'], [-0.9, 0.3]], [452, 72, 1.1, 4, ['#4c4040', '#6c5a50', '#a48c68'], [-0.9, 0]]] });
    const r = rnd(2); for (let i = 0; i < 500; i++) { c.globalAlpha = 0.5; rect(c, r() > 0.5 ? '#4c4038' : '#a8906c', 220 + r() * 260, r() * HY, 1, 1); } c.globalAlpha = 1;
  });
}

// A glass tower: the face we see mirrors the sky, the side facing the sun is bright.
function tower(c, x, w, top, o = {}) {
  const { foot = HY + 8, tint = '#3c6c9c', far = 0, depth = 0.11, crown = 0 } = o, haze = '#b4d0e8', T = t => tone(t, haze, far);
  const dx = (VX - (x + w)) * depth, ytop = top + (HY - top) * depth, yfoot = foot + (HY - foot) * depth;
  if (dx > 1) {                                       // the sunlit side, running to the vanishing point
    poly(c, T('#e8f0f4'), [[x + w, top], [x + w + dx, ytop], [x + w + dx, yfoot], [x + w, foot]]);
    for (let k = 0.04; k < 1; k += 7 / (foot - top)) { const y = top + (foot - top) * k; stroke(c, T('#8cacc8'), [[x + w, y], [x + w + dx, y + (HY - y) * depth]], 1); }
    stroke(c, T('#fff8d8'), [[x + w, top], [x + w, foot]], 1);
  }
  for (let y = top; y < foot; y++) for (let i = 0; i < w; i++) {
    const v = y - top, col = Math.floor(i / 7), row = Math.floor(v / 8), mul = i % 7 === 0, floor = v % 8 < 1;
    const sweep = ((i * 1.6 + v) % 96 + 96) % 96;
    let t = mix(tint, '#bce0f4', Math.max(0, Math.min(1, 1 - v / (foot - top) * 1.3)));
    if (sweep < 14) t = tone(t, '#ffffff', 0.38); else if (sweep < 22) t = tone(t, '#ffffff', 0.18);
    if (hash(col, row, x) > 0.82) t = tone(t, '#14305c', 0.35); else if (hash(col, row, x + 1) > 0.93) t = '#ffe8a8';
    if (mul) t = tone(t, '#14284c', 0.45); if (floor) t = tone(t, '#e8f4ff', 0.55);
    rect(c, T(t), x + i, y);
  }
  rect(c, T('#1c3c64'), x, top, 2, foot - top); rect(c, T('#f4fcff'), x, top - 2, w, 2);
  if (crown === 1) { poly(c, T('#c8dcec'), [[x + 2, top - 2], [x + w / 2, top - 24], [x + w - 2, top - 2]]); poly(c, T('#8cacc8'), [[x + 2, top - 2], [x + w / 2, top - 24], [x + w / 2, top - 2]]); rect(c, T('#e8f4ff'), x + w / 2, top - 38, 1, 15); }
  if (crown === 2) { rect(c, T('#7c9cbc'), x + 5, top - 9, w - 10, 7); rect(c, T('#e8f4ff'), x + 5, top - 9, w - 10, 1); for (let i = 8; i < w - 8; i += 6) rect(c, T('#3c5c84'), x + i, top - 7, 3, 3); rect(c, T('#4c6c94'), x + w - 9, top - 22, 1, 13); }
}

function paintCity(c) {
  half(c, false, () => {
    for (let x = -4, i = 0; x < 260; x += 17, i++) { const h = 28 + hash(i, 2) * 50; rect(c, '#9cc0e0', x, HY - h, 14, h); rect(c, '#d8ecf8', x + 11, HY - h, 3, h); for (let y = HY - h + 4; y < HY; y += 5) rect(c, '#7ca4cc', x + 1, y, 10, 1); }
    tower(c, 8, 34, 66, { tint: '#2c5890', crown: 2 });
    tower(c, 62, 28, 38, { tint: '#2c6c94', crown: 1 });
    tower(c, 108, 38, 88, { tint: '#4c5c9c', far: 0.12 });
    tower(c, 156, 24, 56, { tint: '#34749c', far: 0.2, crown: 2 });
    tower(c, 196, 34, 100, { tint: '#3c6494', far: 0.28, depth: 0.2 });
    // a tower crane raising the next one
    const CR = '#e87c34', HI = '#ffc068', x = 178, top = 26;
    for (let y = top; y < HY; y += 7) { stroke(c, CR, [[x, y], [x + 7, y + 7]], 1); stroke(c, CR, [[x + 7, y], [x, y + 7]], 1); rect(c, CR, x, y, 8, 1); }
    rect(c, CR, x, top, 2, HY - top); rect(c, HI, x + 6, top, 2, HY - top);
    rect(c, CR, 124, top - 4, 86, 2); rect(c, CR, 130, top + 3, 74, 1); for (let u = 128; u < 204; u += 8) { stroke(c, CR, [[u, top - 3], [u + 4, top + 3]], 1); stroke(c, CR, [[u + 4, top + 3], [u + 8, top - 3]], 1); }
    rect(c, '#54586c', 204, top - 2, 12, 9); rect(c, '#dce8f4', x - 2, top - 2, 11, 8); rect(c, '#2c3c5c', x, top, 4, 4); stroke(c, '#3c3c4c', [[x + 4, top - 18], [126, top - 4]], 1); stroke(c, '#3c3c4c', [[x + 4, top - 18], [208, top - 2]], 1); rect(c, CR, x + 3, top - 18, 2, 16);
    // the ground floors behind the road: shopfronts in the shade
    wash(c, ['#7c94b8', '#5c6c94', '#3c4468'], HY + 2, 196, 0, 262); rect(c, '#c8dcec', 0, HY + 2, 262, 1);
    for (let u = 2; u < 252; u += 21) { rect(c, '#2c3458', u, 182, 17, 13); rect(c, hash(u, 3) > 0.5 ? '#f4c870' : '#8cb4d8', u + 2, 184, 13, 11); rect(c, '#2c3458', u + 8, 184, 1, 11); rect(c, ['#c85458', '#3c8c8c', '#e8a848'][u % 3], u, 180, 17, 3); }
    // a fast-food restaurant with its tall sign
    rect(c, '#f4e4cc', 92, 140, 78, 30); rect(c, '#ffffff', 92, 140, 78, 2); poly(c, '#d43434', [[88, 142], [174, 142], [170, 134], [92, 134]]); for (let u = 94; u < 170; u += 12) poly(c, '#ffd040', [[u, 142], [u + 6, 142], [u + 7, 134], [u + 3, 134]]);
    for (let u = 97; u < 164; u += 17) { rect(c, '#2c4c74', u, 148, 13, 22); rect(c, '#9cd0e8', u + 1, 149, 5, 10); rect(c, '#ffe090', u + 1, 160, 11, 8); oval(c, '#3c2c44', u + 4, 163, 2, 2.5); oval(c, '#5c3c54', u + 9, 162, 2, 2.5); }
    rect(c, '#8c8ca0', 181, 118, 3, 52); oval(c, '#d43434', 182, 112, 15, 13); oval(c, '#ffd040', 182, 112, 12, 10);
    oval(c, '#d8882c', 182, 108, 8, 5); rect(c, '#3c8c3c', 174, 111, 16, 2); rect(c, '#8c3c24', 174, 113, 16, 3); rect(c, '#e8a040', 175, 116, 14, 4); for (const u of [178, 183, 187]) rect(c, '#ffe8c0', u, 106, 1, 1);
    // a raised road, and the street below
    rect(c, '#a8b0c0', 0, 170, 262, 6); rect(c, '#e8ecf4', 0, 170, 262, 1); rect(c, '#646c84', 0, 176, 262, 4); for (let u = 14; u < 250; u += 52) { rect(c, '#8c94a8', u, 180, 9, 14); rect(c, '#c8d0dc', u + 6, 180, 3, 14); }
    for (let u = 4; u < 260; u += 9) rect(c, '#646c84', u, 165, 1, 6); rect(c, '#e8ecf4', 0, 165, 262, 1);
    wash(c, ['#6c7488', '#585c74', '#454860'], 194, 204, 0, 262); for (let u = 6; u < 250; u += 28) rect(c, '#f4e8a0', u, 198, 13, 1);
    paving(c, camera(VX, HY), 204, ['#d0c8c0', '#aca4a8', '#7c7488', '#4c4864'], { line: '#54506c', light: '#fff0d8', seed: 12, wide: 44 });
    rect(c, '#e8e0d8', 0, 203, 262, 2);
    for (const [u, s] of [[132, 1], [222, 0.8]]) { rect(c, '#8c6448', u - 8, 204, 17, 8); rect(c, '#c89068', u - 8, 204, 17, 2); palm(c, u, 204, 36 * s, 3, 0.45 * s, { trunk: ['#5c4040', '#8c6450', '#e8b478'], leaf: ['#1c5448', '#2c7450', '#c8d860'], lightX: 1 }); }
  });
}

function paintWorks(c) {
  half(c, true, () => {
    // more chimneys, far off and faint
    for (const [x, h] of [[262, 56], [280, 74], [334, 48], [398, 66], [426, 44], [470, 70]]) { rect(c, '#847054', x, HY - h, 5, h); rect(c, '#b8985c', x, HY - h, 1, h); }
    for (let x = 240, i = 0; x < W; x += 30, i++) { const h = 16 + hash(i, 4) * 18; poly(c, '#7c6a54', [[x, HY], [x, HY - h], [x + 10, HY - h - 8], [x + 10, HY - h], [x + 20, HY - h - 8], [x + 20, HY - h], [x + 30, HY - h]]); rect(c, '#7c6a54', x, HY - h, 30, h); }
    // the works: brick halls with saw-tooth roofs, lit from the left
    const hall = (x0, x1, top) => {
      rect(c, '#6c4840', x0, top, x1 - x0, 172 - top);
      for (let y = top; y < 172; y += 4) for (let x = x0 + (y % 8 ? 0 : 4); x < x1; x += 8) { rect(c, hash(x, y) > 0.7 ? '#7c5444' : hash(x, y) < 0.2 ? '#583a3c' : '#6c4840', x, y, 7, 3); }
      for (let x = x0; x < x1 - 8; x += 20) { poly(c, '#4c3438', [[x, top], [x, top - 13], [x + 20, top]]); stroke(c, '#c89060', [[x, top - 13], [x + 20, top]], 1); rect(c, '#e8c078', x + 1, top - 10, 3, 9); }
      rect(c, '#b88058', x0, top, x1 - x0, 2); rect(c, '#c89464', x0, top, 2, 172 - top);
      for (let x = x0 + 7; x < x1 - 9; x += 15) for (const y of [top + 8, top + 24]) { if (y > 152) continue; rect(c, '#2c1c28', x, y, 9, 11); const lit = hash(x, y) > 0.3; rect(c, lit ? '#f0a848' : '#54545c', x + 1, y + 1, 7, 9); rect(c, '#2c1c28', x + 4, y, 1, 11); rect(c, '#2c1c28', x, y + 5, 9, 1); if (lit && hash(y, x) > 0.5) { oval(c, '#3c2028', x + 3, y + 7, 1.6, 2); } rect(c, '#b88058', x - 1, y + 11, 11, 2); }
    };
    hall(266, 330, 128); hall(330, 420, 108); hall(420, 484, 132);
    rect(c, '#2c1c28', 362, 146, 24, 26); rect(c, '#e89040', 364, 149, 20, 23); rect(c, '#6c3830', 364, 149, 20, 4); for (const u of [368, 376]) { oval(c, '#2c141c', u + 2, 162, 2, 2.4); rect(c, '#2c141c', u, 164, 5, 8); }
    for (const [x, h, w] of [[306, 128, 12], [352, 142, 14], [444, 116, 12]]) {
      const top = 172 - h - 10; rect(c, '#54383c', x - w / 2, top, w, h); rect(c, '#8c6048', x - w / 2, top, w * 0.35, h); rect(c, '#d09860', x - w / 2, top, 1, h); rect(c, '#3c2830', x + w / 2 - 3, top, 3, h);
      for (let y = top + 6; y < top + h; y += 6) rect(c, '#40282c', x - w / 2, y, w, 1);
      for (const y of [top + 4, top + 12]) rect(c, '#a83c38', x - w / 2, y, w, 4); rect(c, '#3c2830', x - w / 2 - 2, top - 3, w + 4, 4); rect(c, '#d09860', x - w / 2 - 2, top - 3, 4, 1);
    }
    // a brick embankment with a pipe pouring into the river
    rect(c, '#4c3430', 230, 170, 254, 10); rect(c, '#a87c54', 230, 170, 254, 2); for (let x = 232; x < W; x += 11) rect(c, '#2c1c24', x, 173, 1, 7);
    oval(c, '#1c1018', 268, 178, 6, 5); oval(c, '#8c7458', 268, 177, 7.5, 6); oval(c, '#1c1018', 268, 178, 5, 4);
    // the near bank
    const bank = curve([[220, 208], [268, 202], [330, 206], [396, 200], [490, 206]]);
    poly(c, '#5c4838', [...bank, [490, H], [220, H]]); stroke(c, '#c8a064', bank, 1); stroke(c, '#34242c', bank.map(([x, y]) => [x, y + 2]), 2);
    const r = rnd(41);
    for (let i = 0; i < 800; i++) { const y = 206 + r() * 64; rect(c, ['#3c2c2c', '#7c6248', '#2c1c24', '#94744c'][(r() * 4) | 0], 222 + r() * 260, y, 1 + (y - 200) / 20, 1); }
    for (let i = 0; i < 40; i++) { const x = 230 + r() * 250, y = 206 + r() * 50, col = ['#8ca4a8', '#c85448', '#d8d0b8', '#4c6c8c'][(r() * 4) | 0]; poly(c, col, [[x, y], [x + 3 + r() * 4, y - r() * 2], [x + 4, y + 2], [x, y + 3]]); rect(c, '#24181c', x, y + 3, 5, 1); }
  });
}

// The old loom and the potter's jars, left standing.
function paintOld(c) {
  const wood = (a, b, w = 4) => { stroke(c, '#2c1820', [a, b], w + 2); stroke(c, '#8c5c40', [a, b], w); stroke(c, '#d8a064', [[a[0] - 1, a[1] - 1], [b[0] - 1, b[1] - 1]], 1); };
  c.globalAlpha = 0.4; poly(c, '#1c1018', [[272, 216], [330, 216], [360, 224], [300, 224]]); c.globalAlpha = 1;
  wood([280, 216], [280, 170]); wood([328, 216], [328, 170]); wood([292, 208], [292, 178], 3); wood([340, 208], [340, 178], 3);
  wood([280, 170], [328, 170], 5); wood([280, 170], [292, 178], 3); wood([328, 170], [340, 178], 3); wood([292, 178], [340, 178], 3);
  // half-woven cloth: the warp threads and a bright unfinished band
  for (let x = 285; x < 326; x += 3) stroke(c, '#e8dcc0', [[x, 174], [x + 2, 200]], 1);
  poly(c, '#b83c48', [[284, 190], [326, 190], [328, 204], [286, 204]]); for (const [y, col] of [[192, '#f0b840'], [196, '#f4e8d0'], [199, '#2c7478']]) { rect(c, col, 286, y, 40, 2); for (let x = 288; x < 324; x += 6) rect(c, '#b83c48', x, y, 2, 1); }
  wood([282, 188], [330, 188], 3); wood([284, 205], [332, 205], 4);
  stroke(c, '#b8b0a8', curve([[292, 178], [300, 186], [316, 182], [328, 171]]), 1);
  for (const [x, y, rx, ry] of [[354, 212, 10, 10], [369, 218, 8, 8], [262, 218, 7, 8]]) {
    c.globalAlpha = 0.4; oval(c, '#1c1018', x + 5, y + ry - 1, rx + 3, 3); c.globalAlpha = 1;
    oval(c, '#2c1420', x, y, rx + 1, ry + 1); oval(c, '#8c4434', x, y, rx, ry); oval(c, '#b8603c', x - rx * 0.25, y - ry * 0.1, rx * 0.65, ry * 0.8); oval(c, '#e89058', x - rx * 0.45, y - ry * 0.3, rx * 0.22, ry * 0.34);
    rect(c, '#2c1420', x - rx * 0.5, y - ry - 3, rx + 1, 4); rect(c, '#b8603c', x - rx * 0.5 + 1, y - ry - 2, rx - 1, 2);
    for (let u = -rx + 2; u < rx - 1; u += 4) rect(c, '#f0d8a0', x + u, y + 1, 2, 1);
  }
  poly(c, '#8c4434', [[378, 224], [384, 216], [388, 221], [392, 218], [393, 226]]); stroke(c, '#e89058', [[378, 224], [384, 216]], 1);
}

const PW = 190, PH = 214;
const AGENT = tones('#bc7c58', '#6c3c50', '#ffc894'), WORKER = tones('#a86c54', '#5c3448', '#e8a478');

// A young man at a new kind of job: answering calls from across the world.
function paintAgent(c, blink, talk) {
  const s = sheetOf(c, PW, PH), HAIR = '#1c1020';
  s(g => {
    poly(g, '#9cc4e8', curve([[8, 224], [20, 166], [48, 134], [80, 118], [110, 118], [142, 132], [166, 164], [176, 224]], true));
    onto(g, () => {
      poly(g, '#5c7cb0', [[0, 110], [62, 110], [54, 160], [66, 224], [0, 224]]);
      for (let x = 20; x < 176; x += 6) rect(g, '#84acd8', x, 118, 1, 110);
      stroke(g, '#fff4d8', curve([[122, 122], [148, 138], [168, 176], [172, 216]]), 3, 2);
      stroke(g, '#4c6498', curve([[46, 156], [56, 186], [50, 224]]), 3); stroke(g, '#5c74a8', curve([[140, 158], [134, 190], [142, 224]]), 3);
    });
  });
  stroke(c, '#c83c48', [[76, 122], [98, 176], [108, 122]], 2); s(g => { rect(g, '#f4f0e8', 88, 172, 22, 28); rect(g, '#c83c48', 88, 172, 22, 6); rect(g, '#bc7c58', 92, 181, 8, 10); rect(g, '#2c2438', 92, 181, 8, 3); for (const y of [183, 187]) rect(g, '#8c8c9c', 102, y, 6, 1); for (const y of [193, 196]) rect(g, '#8c8c9c', 91, y, 16, 1); });
  bigHead(c, s, { t: AGENT, blink, talk, look: [2, 0], iris: '#3c2010', brow: HAIR, browW: 4, jaw: 'strong', nose: 1, blush: 0.1, lip: '#98504c' });
  s(g => {                                             // a neat side parting
    poly(g, HAIR, curve([[60, 78], [52, 52], [64, 32], [90, 24], [114, 28], [128, 42], [123, 55], [108, 49], [90, 49], [77, 55], [72, 66], [68, 68], [65, 84]], true));
    onto(g, () => { strands(g, ['#3c2440', '#54343c'], [[[76, 50], [92, 34], [122, 38]], [[68, 56], [80, 34], [108, 28]], [[62, 62], [62, 44], [80, 30]], [[88, 46], [102, 38], [120, 46]]], 2, 1); stroke(g, '#c88858', curve([[94, 28], [112, 31], [124, 42]]), 2, 1); });
  });
  stroke(c, HAIR, [[93, 112], [101, 110], [112, 112]], 1);
  s(g => { stroke(g, '#343048', curve([[62, 78], [54, 48], [70, 28], [94, 22]]), 5); stroke(g, '#8c84a8', curve([[60, 72], [55, 48], [70, 31], [92, 25]]), 1); oval(g, '#343048', 62, 80, 9, 12); oval(g, '#5c5478', 63, 79, 5, 8); oval(g, '#b8b0d0', 60, 76, 1.6, 2.4); });
  s(g => { stroke(g, '#343048', curve([[64, 88], [74, 106], [92, 108]]), 2); oval(g, '#343048', 95, 108, 5, 3.4); rect(g, '#ff6050', 93, 107, 2, 2); });
}

// A woman at the end of a long shift in a foreign firm's factory.
function paintWorker(c, blink) {
  const s = sheetOf(c, PW, PH), r = rnd(19);
  s(g => {
    poly(g, '#687478', curve([[10, 224], [22, 168], [50, 134], [80, 120], [110, 120], [142, 134], [164, 166], [172, 224]], true));
    onto(g, () => {
      poly(g, '#3c4054', [[0, 110], [62, 110], [54, 160], [66, 224], [0, 224]]);
      for (let i = 0; i < 300; i++) rect(g, r() > 0.5 ? '#7c888c' : '#545c6c', r() * PW, 120 + r() * 100, 2, 1);
      stroke(g, '#ffc080', curve([[122, 123], [146, 138], [164, 170], [170, 214]]), 3, 2); stroke(g, '#303448', curve([[46, 156], [56, 186], [50, 224]]), 3);
      rect(g, '#404860', 114, 160, 26, 22); rect(g, '#8c949c', 114, 160, 26, 2); rect(g, '#c8a850', 122, 156, 3, 10);
    });
  });
  s(g => { poly(g, '#c8ccc4', curve([[80, 120], [96, 128], [112, 120], [114, 134], [98, 146], [82, 136]], true)); onto(g, () => { for (let y = 126; y < 146; y += 5) stroke(g, '#8c94a0', curve([[80, y], [98, y + 4], [114, y - 2]]), 1); }); });
  bigHead(c, s, { t: WORKER, blink, look: [1.8, 0.8], iris: '#3c2014', brow: '#2c1824', browW: 3, jaw: 'soft', nose: 0, lash: true, blush: 0.05, lip: '#944c50', mood: 'grave' });
  c.globalAlpha = 0.6; for (const [x, y] of [[89, 77], [114, 77]]) stroke(c, WORKER.shade, curve([[x - 6, y], [x, y + 2], [x + 6, y]]), 1); c.globalAlpha = 0.35; oval(c, '#3c2830', 96, 90, 5, 3); c.globalAlpha = 1;      // tired, sooty
  s(g => {                                             // hair tucked under a printed cloth
    poly(g, '#2c1824', curve([[72, 56], [100, 46], [122, 54], [118, 58], [100, 52], [80, 60], [70, 76], [66, 70]], true));
  });
  s(g => {
    poly(g, '#b8485c', curve([[54, 100], [48, 66], [58, 40], [84, 28], [112, 32], [128, 48], [125, 57], [112, 49], [96, 46], [80, 50], [72, 60], [68, 78], [70, 96], [62, 118], [42, 134], [44, 112]], true));
    onto(g, () => {
      poly(g, '#70284c', curve([[36, 130], [44, 60], [70, 30], [62, 66], [60, 100], [56, 130]], true));
      for (let y = 34; y < 130; y += 8) for (let x = 46; x < 128; x += 9) { const u = x + (y % 16 ? 4 : 0); rect(g, '#f4d8a0', u, y, 2, 2); rect(g, '#e89c70', u + 2, y + 2, 1, 1); }
      stroke(g, '#ffb078', curve([[88, 30], [112, 34], [126, 49]]), 3, 1); stroke(g, '#70284c', curve([[58, 46], [56, 80], [62, 116]]), 2); stroke(g, '#70284c', curve([[76, 36], [66, 60], [66, 90]]), 1);
    });
  });
  stroke(c, '#f0b860', curve([[74, 57], [96, 47], [122, 56]]), 1);
  oval(c, '#f0c060', 68, 90, 2, 2.6);
}

export function planet(A) {
  A.image(A.bake('c25_two_sky', W, H, paintSky));
  A.live((c, f) => {                     // the chimneys never stop
    half(c, true, () => {
      const look = { h: 92, r0: 6, r1: 24, wind: 66, bend: 1.2, n: 18, life: 120, fade: 0.6, light: [-0.9, -0.3], cols: ['#241e22', '#40343a', '#665452', '#98805c', '#d0aa6c'] };
      plume(c, f, 444, 44, { ...look, seed: 9 }); plume(c, f + 40, 352, 18, { ...look, seed: 4, wind: 90, h: 60 }); plume(c, f + 77, 306, 32, { ...look, seed: 1 });
    });
  });
  A.image(A.bake('c25_two_city', W, H, c => { paintCity(c); paintWorks(c); }));
  const mirror = sheet(c => { paintSky(c); paintWorks(c); });
  A.live((c, f) => {
    half(c, true, () => {
      // the river: oily, green and yellow, the works upside down in it
      c.save(); c.beginPath(); c.rect(220, 180, 262, 24); c.clip();
      water(c, f, mirror, { y0: 180, y1: 208, tint: '#4c5034', strength: 0.34, squash: 2.3, sway: 2, lines: '#c8c070', glints: [[256, 14, '#f0a050']], x0: 220, x1: W });
      for (let i = 0; i < 26; i++) { const x = 230 + ((hash(i, 1) * 250 + f * (0.3 + hash(i, 3) * 0.4)) % 250), y = 183 + hash(i, 2) * 20; c.globalAlpha = 0.55; rect(c, ['#b878a8', '#68b8a0', '#d8d060', '#d8d8c0'][i % 4], x, y, 3 + hash(i, 4) * 8, 1); }
      c.globalAlpha = 1; c.restore();
      // the outfall
      for (let i = 0; i < 16; i++) rect(c, i % 3 ? '#a8b040' : '#e0d870', 265 + (i * 5) % 7, 181 + (i * 3 + f * 2) % 16, 1, 3);
      for (let i = 0; i < 4; i++) { const k = ((f / 14 + i / 4) % 1), R = 4 + k * 14; c.globalAlpha = 0.6 * (1 - k); for (let a = 0; a < 6.28; a += 0.3) rect(c, '#e0d880', 268 + Math.cos(a) * R, 197 + Math.sin(a) * R * 0.3); c.globalAlpha = 1; }
      mist(c, f, { x0: 246, x1: W, y: 166, h: 16, speed: 0.3, seed: 4, gap: 0.3, alpha: 0.4, cols: ['#685c44', '#948058', '#c4a86c'] });
      for (let i = 0; i < 40; i++) rect(c, i % 4 ? '#2c2428' : '#c8a878', 230 + ((hash(i, 8) * 250 + f * (0.4 + hash(i, 9))) % 250), (hash(i, 10) * 200 + f * 0.5) % 200, 1, 1);
    });
    half(c, false, () => {
      // cars on the raised road, a load on the crane, pigeons
      for (let i = 0; i < 4; i++) { const x = ((f * (i % 2 ? 2.6 : 1.7) + i * 83) % 300) - 24, col = ['#e84c3c', '#3c6cc8', '#f0c84c', '#f4f4f4'][i]; poly(c, col, [[x, 169], [x, 165], [x + 5, 164], [x + 8, 160], [x + 17, 160], [x + 20, 164], [x + 24, 165], [x + 24, 169]]); rect(c, '#2c3c5c', x + 9, 161, 8, 3); rect(c, '#ffffff', x + 6, 165, 14, 1); for (const u of [5, 18]) oval(c, '#1c1c28', x + u, 169, 2.5, 2.5); }
      const sw = Math.sin(f / 7) * 4; stroke(c, '#2c2c3c', [[136, 24], [136 + sw, 58]], 1); poly(c, '#c8643c', [[126 + sw, 60], [146 + sw, 60], [146 + sw, 66], [126 + sw, 66]]); rect(c, '#ffb068', 126 + sw, 60, 20, 1); stroke(c, '#2c2c3c', [[128 + sw, 60], [136 + sw, 56], [144 + sw, 60]], 1);
      if (f % 10 < 5) rect(c, '#ff6050', 181, 6, 2, 2);
      for (let i = 0; i < 5; i++) { const x = (f * 1.5 + i * 21) % 300 - 20, y = 44 + i * 7 + Math.sin(f / 6 + i) * 3, up = (f + i) % 4 < 2 ? -3 : 1; stroke(c, '#34446c', [[x - 4, y + up], [x, y], [x + 4, y + up]], 1); }
    });
    // the line between the two
    for (let y = 0; y < H; y++) { const x = Math.round(seam(y)); rect(c, '#24102c', x - 3, y, 6, 1); rect(c, (y + f * 3) % 40 < 8 ? '#fffbe8' : '#f4d488', x - 1, y, 2, 1); }
  });
  // people in the street, the loom and jars, and the shift going home
  const folk = [0, 1].map(v => A.bake('c25_two_folk' + v, W, H, c => {
    paintOld(c);
    const ph = v ? 1.3 : -0.5, l = { light: 1, dir: 1, glowCol: '#fff0c8', darkCol: '#24244c' };
    for (const x of [124, 156, 190]) { c.globalAlpha = 0.3; poly(c, '#201c3c', [[x - 8, 218], [x + 8, 218], [x - 26, 224], [x - 40, 224]]); c.globalAlpha = 1; }
    person(c, 124, 220, 54, { ...l, coat: '#34447c', legs: '#24244c', skin: '#b47454', hair: '#1c0c18', arm: 'carry', ph, hold: (g, x, y) => { rect(g, '#2c1c2c', x - 6, y + 1, 13, 10); rect(g, '#8c6c5c', x - 6, y + 1, 13, 2); } });
    person(c, 156, 221, 52, { ...l, dir: -1, coat: '#d8486c', gown: true, legs: '#2c6c74', sash: '#f0c850', skin: '#c48464', hair: '#1c0c18', arm: 'up', ph: 1.4, hold: (g, x, y) => { rect(g, '#1c1c2c', x - 2, y - 6, 4, 8); rect(g, '#8cd8ff', x - 1, y - 5, 2, 5); } });
    person(c, 192, 220, 50, { ...l, coat: '#f4f0e4', legs: '#4c6ca8', skin: '#a8684c', hair: '#3c2030', arm: 'down', ph: ph * 0.6 });
    for (const [i, x] of [[0, 388], [1, 410]]) person(c, x + v * 2, 201, 36, { view: 'side', dir: -1, light: 1, glowCol: '#f0b870', darkCol: '#2c1c30', coat: i ? '#6c5c5c' : '#4c5c64', legs: '#34283c', gown: !i, hat: i ? 'cap' : 'scarf', hatCol: i ? '#3c3040' : '#8c5458', skin: '#94604c', arm: 'down', bend: 0.22, ph: ph + i * 2 });
  }));
  const people = A.image(folk[0]);
  const agent = [0, 1, 2].map(v => A.bake('c25_two_agent' + v, PW, PH, c => paintAgent(c, v === 2, v === 1)));
  const worker = [0, 1].map(v => A.bake('c25_two_worker' + v, PW, PH, c => { c.save(); c.translate(PW, 0); c.scale(-1, 1); c.drawImage(sheet(g => paintWorker(g, v), PW, PH), 0, 0); c.restore(); }));
  const him = A.image(agent[0], -30, 98), her = A.image(worker[0], 320, 98);
  return {
    tick(t, say) {
      people.setTexture(folk[Math.floor(t / 650) % 2]);
      const talking = say?.talking && (say.line || 0) === 0;
      him.setTexture(agent[t % 3100 < 130 ? 2 : talking && Math.floor(t / 150) % 2 ? 1 : Math.floor(t / 900) % 3 === 1 && Math.floor(t / 150) % 2 ? 1 : 0]).setY(98 + Math.floor(t / 700) % 2);
      her.setTexture(worker[(t + 1500) % 3700 < 180 ? 1 : 0]).setY(98 + Math.floor(t / 1100) % 2);
      zoomTo(A, 1 + 0.06 * ease(t / 9000), 240, 140);
    }
  };
}

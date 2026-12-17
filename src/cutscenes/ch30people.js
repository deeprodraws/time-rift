// The people of chapter 30: big painted faces (200 x 240, turned three quarters,
// flip for someone who looks left) and small modern people in the hero style
// (96 x 120, feet at y 113). Original art, painted in code.

import { rect, poly, oval, curve, stroke, onto, rnd, mix } from '../core/anime.js';
import { castTone, paintedSkin } from '../core/skin.js';
import { layer } from './ch2cityfolk.js';
import { tones, bigHead, strands } from './closeup.js';
import { rimAny, hangArm } from './ch1people.js';
import { HERO_W, HERO_H, HERO_FRAMES, part, leg, torso, neck, face, rim } from './heroes.js';
import { reach, hand } from './limbs.js';

export const FW = 200, FH = 240;
const dk = (col, k = 0.35) => mix(col, '#1c1030', k), lt = (col, k = 0.3) => mix(col, '#fff4dc', k);

// Bake one big face. state is any string that changes the picture. light: the colour
// and side (-1 behind them, 1 in front of them) of the edge light. tint: [colour, strength].
function bust(A, name, state, flip, { light, from = 1, tint }, paint) {
  return A.bake(`c30_${name}_${state}_${flip ? 1 : 0}${light || ''}${from}${tint || ''}`, FW, FH, out => {
    const k = document.createElement('canvas'); k.width = FW; k.height = FH;
    const c = k.getContext('2d', { willReadFrequently: true });
    paint(c, (fn, line) => layer(c, fn, line, FW, FH));
    if (tint) onto(c, () => { c.globalAlpha = tint[1]; rect(c, tint[0], 0, 0, FW, FH); c.globalAlpha = 1; });
    if (light) { rimAny(c, light, FW, FH, from); rimAny(c, light, FW, FH, from * 2); }
    out.save(); if (flip) { out.translate(FW, 0); out.scale(-1, 1); } out.drawImage(k, 0, 0); out.restore();
  });
}

// Shoulders and chest in one cloth, with folds and the near arm hanging.
const BODY = curve([[2, 250], [8, 192], [24, 154], [54, 128], [92, 120], [128, 126], [154, 146], [166, 178], [170, 250]], true);
function coat(c, sheet, col, extra) {
  const d = dk(col), l = lt(col, 0.22);
  sheet(g => {
    poly(g, col, BODY);
    onto(g, () => {
      poly(g, mix(col, d, 0.6), [[0, 150], [26, 138], [16, 190], [20, 250], [0, 250]]);
      for (const p of [[[84, 190], [80, 214], [84, 246]], [[146, 160], [152, 196], [148, 246]]]) { stroke(g, d, curve(p), 4, 2); stroke(g, l, curve(p.map(([x, y]) => [x + 4, y])), 2, 1); }
      stroke(g, l, curve([[136, 132], [156, 154], [163, 190]]), 4, 1);
      if (extra) extra(g, d, l);
    });
  });
  hangArm(c, 56, 156, d, l, { w: 42 });
}

// Shirt, lapels and a tie, over a coat that is already there.
function suit(c, sheet, col, shirt, tie) {
  sheet(g => { poly(g, shirt, [[80, 116], [116, 116], [128, 150], [112, 204], [98, 160]]); onto(g, () => stroke(g, mix(shirt, '#8088a8', 0.5), [[84, 120], [100, 150], [108, 196]], 3)); });
  if (tie) sheet(g => { poly(g, tie, [[100, 126], [112, 126], [114, 136], [118, 178], [111, 200], [104, 180], [102, 136]]); onto(g, () => { for (let y = 138; y < 200; y += 9) stroke(g, lt(tie, 0.4), [[98, y + 6], [122, y - 4]], 2); stroke(g, dk(tie), [[100, 135], [116, 135]], 2); }); });
  sheet(g => { poly(g, lt(col, 0.08), [[76, 114], [62, 136], [72, 158], [64, 164], [106, 214], [98, 168], [84, 136]]); onto(g, () => stroke(g, lt(col, 0.35), [[66, 136], [76, 158], [68, 164], [102, 206]], 1)); });
  sheet(g => { poly(g, lt(col, 0.08), [[120, 116], [136, 132], [132, 152], [140, 158], [114, 214], [116, 172], [126, 142]]); onto(g, () => stroke(g, lt(col, 0.35), [[134, 134], [130, 153], [136, 159], [116, 206]], 1)); });
  sheet(g => { poly(g, shirt, [[78, 112], [92, 122], [104, 134], [94, 142], [76, 124]]); poly(g, shirt, [[118, 112], [114, 122], [108, 134], [118, 140], [126, 122]]); });
}

// A wide happy smile over the plain mouth.
function grin(c, x, y, lip) {
  poly(c, '#5c1420', curve([[x - 12, y - 3], [x - 4, y], [x + 4, y], [x + 11, y - 4], [x + 7, y + 6], [x, y + 8], [x - 7, y + 5]], true));
  poly(c, '#fff6ea', curve([[x - 10, y - 2], [x - 3, y + 1], [x + 4, y + 1], [x + 9, y - 2], [x + 5, y + 4], [x - 5, y + 4]], true));
  stroke(c, lip, curve([[x - 8, y + 5], [x, y + 9], [x + 8, y + 5]]), 2); stroke(c, '#5c1420', curve([[x - 13, y - 4], [x - 4, y - 1], [x + 4, y - 1], [x + 12, y - 5]]), 1);
}

const badge = (sheet, cord, card) => {
  sheet(g => { stroke(g, cord, curve([[74, 124], [84, 160], [100, 188]]), 4); stroke(g, cord, curve([[126, 124], [122, 160], [108, 188]]), 4); }, null);
  sheet(g => { poly(g, '#f8f4e8', [[90, 186], [120, 186], [120, 216], [90, 216]]); rect(g, card, 92, 188, 26, 8); rect(g, '#586078', 95, 200, 20, 2); rect(g, '#586078', 95, 205, 14, 2); });
};

// ---------------------------------------------------------------- Berlin, 1989

// A young woman of West Berlin: fair curls, a red scarf, a denim jacket lined with fleece.
const WT = tones('#f0bc98', '#c48468', '#ffdcc0');
export const west = (A, [talk, blink], o = {}, flip = false) => bust(A, 'west', `${talk}${blink}${o.tear || 0}`, flip, o, (c, sheet) => {
  const hair = '#d89c40', curl = (g, pts) => pts.forEach(([x, y, r], i) => { oval(g, i % 3 ? hair : '#c08430', x, y, r, r); stroke(g, '#ffd888', curve([[x - r * 0.6, y - r * 0.1], [x - r * 0.1, y - r * 0.65], [x + r * 0.5, y - r * 0.3]]), 2, 1); stroke(g, '#8c5424', curve([[x - r * 0.4, y + r * 0.6], [x + r * 0.3, y + r * 0.6], [x + r * 0.7, y]]), 1); });
  sheet(g => curl(g, [[60, 40, 16], [48, 58, 16], [42, 78, 16], [42, 98, 15], [48, 116, 14], [62, 126, 12], [70, 110, 14], [64, 90, 14], [60, 66, 14]]));
  coat(c, sheet, '#4c70a4', (g, d, l) => {
    stroke(g, d, [[112, 150], [114, 250]], 3); for (let y = 176; y < 240; y += 22) { oval(g, '#e8c070', 120, y, 3, 3); rect(g, '#fff0c0', 119, y - 2, 2, 1); }
    stroke(g, '#e8b868', [[66, 182], [104, 186]], 1); stroke(g, '#e8b868', [[126, 186], [160, 180]], 1); poly(g, mix('#4c70a4', d, 0.4), [[68, 190], [102, 192], [102, 206], [86, 212], [68, 204]]); stroke(g, '#e8b868', [[68, 204], [86, 212], [102, 206]], 1); void l;
  });
  sheet(g => { poly(g, '#f0e4d0', curve([[44, 146], [58, 120], [76, 112], [96, 130], [124, 114], [142, 124], [150, 142], [128, 152], [104, 154], [72, 152]], true)); onto(g, () => { const r = rnd(6); for (let i = 0; i < 90; i++) { const x = 44 + r() * 106, y = 112 + r() * 42; stroke(g, i % 2 ? '#ccb8a4' : '#fffaf0', curve([[x, y], [x + 3, y - 2], [x + 5, y + 1]]), 1); } }); });
  sheet(g => { poly(g, '#c83040', curve([[66, 108], [82, 118], [104, 122], [122, 112], [130, 122], [118, 136], [98, 142], [76, 134], [64, 122]], true)); onto(g, () => { for (const p of [[[68, 114], [90, 128], [124, 120]], [[72, 124], [94, 136], [120, 130]]]) stroke(g, '#841c34', curve(p), 2); for (let x = 70; x < 130; x += 11) stroke(g, '#f0d090', [[x, 108], [x + 4, 142]], 1); }); });
  sheet(g => { poly(g, '#c83040', [[106, 132], [122, 130], [132, 178], [112, 182]]); onto(g, () => { for (let y = 142; y < 182; y += 11) stroke(g, '#f0d090', [[104, y + 2], [134, y - 2]], 2); stroke(g, '#841c34', [[110, 136], [116, 182]], 2); }); for (let i = 0; i < 5; i++) stroke(g, i % 2 ? '#c83040' : '#f0d090', [[113 + i * 4, 180], [113 + i * 4, 187]], 2); });
  bigHead(c, sheet, { t: WT, blink, talk, look: [2.4, -0.4], iris: '#3c7090', brow: '#a86c30', browW: 3, jaw: 'soft', nose: 0, lip: '#c04858', lash: true, blush: 0.42, wide: 1 });
  if (talk === 2) grin(c, 106, 98, '#c04858');
  if (o.tear) { oval(c, '#e8f8ff', 93, 82, 2, 3); stroke(c, '#b8dcf4', [[92, 76], [93, 81]], 1); }
  sheet(g => curl(g, [[66, 52, 12], [72, 36, 14], [88, 26, 15], [106, 28, 13], [118, 38, 10], [122, 48, 7], [58, 62, 11], [56, 78, 10]]));
});

// A man just through from East Berlin: brown hair, moustache, a grey parka with a cord collar.
const OT = tones('#dca07c', '#a86c50', '#f8c8a4');
export const east = (A, [talk, blink], o = {}, flip = false) => bust(A, 'east', `${talk}${blink}${o.tear || 0}`, flip, o, (c, sheet) => {
  coat(c, sheet, '#68705c', (g, d, l) => {
    stroke(g, d, [[108, 146], [112, 250]], 7); stroke(g, '#c8b890', [[109, 148], [113, 250]], 2); for (let y = 150; y < 250; y += 5) rect(g, d, 109 + (y - 148) * 0.04, y, 4, 2);
    poly(g, mix('#68705c', d, 0.4), [[64, 192], [98, 194], [98, 210], [64, 208]]); stroke(g, l, [[64, 192], [98, 194]], 1);
  });
  sheet(g => { poly(g, '#8c5c38', curve([[50, 142], [62, 118], [80, 112], [94, 126], [106, 150], [92, 160], [70, 152]], true)); poly(g, '#8c5c38', curve([[122, 112], [138, 122], [142, 140], [126, 154], [112, 150], [112, 130]], true)); onto(g, () => { for (let i = 0; i < 24; i++) stroke(g, i % 2 ? '#6c4028' : '#b07c50', [[48 + i * 4, 108], [44 + i * 4, 164]], 1); }); });
  sheet(g => { poly(g, '#3c4c74', curve([[78, 112], [94, 124], [112, 124], [120, 114], [122, 126], [108, 138], [92, 134], [78, 122]], true)); onto(g, () => { for (let x = 78; x < 124; x += 5) stroke(g, '#5c70a0', [[x, 110], [x + 2, 138]], 1); }); });
  bigHead(c, sheet, { t: OT, blink, talk, look: [2.2, -1], iris: '#4c3420', brow: '#3c2418', browW: 5, jaw: 'strong', nose: 1, lip: '#a85048', blush: 0.34, wide: 1 });
  if (talk === 2) grin(c, 107, 100, '#a85048');
  sheet(g => { poly(g, '#4c3020', curve([[94, 97], [98, 91], [106, 90], [116, 91], [121, 97], [114, 96], [106, 95], [100, 97]], true)); onto(g, () => stroke(g, '#84583c', curve([[97, 95], [104, 92], [116, 93]]), 1)); });
  if (o.tear) { oval(c, '#e8f8ff', 92, 83, 2, 3); stroke(c, '#b8dcf4', [[91, 77], [92, 82]], 1); }
  sheet(g => { poly(g, '#4c3020', curve([[58, 84], [52, 62], [58, 36], [76, 22], [98, 20], [116, 28], [124, 44], [112, 42], [100, 46], [88, 42], [78, 52], [74, 66], [66, 70], [64, 84]], true)); onto(g, () => strands(g, ['#84583c', '#2c1a14', '#6c4630'], [[[62, 60], [68, 40], [90, 28], [112, 36]], [[58, 70], [60, 48], [76, 32]], [[72, 58], [80, 42], [100, 36], [118, 42]], [[68, 46], [82, 32], [104, 26]]], 2, 1)); });
});

// ---------------------------------------------------------------- Paris, 2016

// A delegate in round glasses. glow 0..3: how much of the rift shines in the lenses.
const GT = tones('#d8a07c', '#a06a54', '#f4c8a4');
export const watcher = (A, [talk, blink], glow, o = {}, flip = false) => bust(A, 'watcher', `${talk}${blink}${glow}`, flip, o, (c, sheet) => {
  const hair = '#2c1c28';
  sheet(g => { poly(g, hair, curve([[88, 24], [62, 32], [48, 56], [46, 88], [50, 116], [66, 124], [80, 110], [80, 60]], true)); onto(g, () => strands(g, ['#5c4054', '#180e18'], [[[64, 40], [54, 70], [56, 114]], [[72, 44], [62, 76], [64, 118]]], 2, 1)); });
  coat(c, sheet, '#1c7470'); suit(c, sheet, '#1c7470', '#f4ecdc', null); badge(sheet, '#e8b840', '#3c68b0');
  bigHead(c, sheet, { t: GT, blink, talk, look: [2, glow ? -2.4 : 0], iris: '#5c3820', brow: hair, browW: 3, jaw: 'soft', nose: 0, lip: '#b84854', lash: true, wide: glow > 0 });
  for (const [x, w] of [[89, 11], [114, 9]]) {
    if (glow) { c.save(); c.beginPath(); c.ellipse(x, 70, w - 1, 9, 0, 0, Math.PI * 2); c.clip(); c.globalAlpha = 0.16 * glow; rect(c, '#b070ff', x - 12, 58, 26, 24); c.globalAlpha = 1; if (glow > 1) { poly(c, '#c89cff', [[x + 2, 61], [x + 6, 66], [x + 3, 74], [x, 67]]); poly(c, '#ffffff', [[x + 2, 63], [x + 4, 67], [x + 3, 71], [x + 1, 67]]); } c.restore(); }
    for (let a = 0; a < 40; a++) { const q = a / 40 * Math.PI * 2; rect(c, '#1c1424', x + Math.cos(q) * w - 1, 70 + Math.sin(q) * 9.5 - 1, 2, 2); }
    rect(c, '#ffffff', x - w * 0.5, 63, 3, 1);
  }
  stroke(c, '#1c1424', [[100, 67], [105, 67]], 2); stroke(c, '#1c1424', [[64, 66], [78, 68]], 2);
  sheet(g => { poly(g, hair, curve([[122, 54], [120, 38], [104, 24], [82, 22], [62, 34], [52, 58], [54, 90], [62, 108], [72, 96], [74, 72], [82, 54], [96, 46], [110, 44]], true)); onto(g, () => strands(g, ['#5c4054', '#180e18', '#74566c'], [[[114, 36], [90, 34], [70, 52], [62, 94]], [[106, 30], [82, 32], [62, 54], [58, 88]], [[116, 44], [94, 44], [78, 58], [70, 86]]], 2, 1)); });
});

// Three who sign. An old statesman, a minister in a tall headwrap, a young negotiator.
const E1 = tones('#e8b494', '#b87c64', '#ffd8bc'), E2 = tones('#8c5638', '#5c3024', '#b87c54'), E3 = tones('#e0ac80', '#ac7454', '#f8d0a4');
export const elder = (A, [talk, blink], o = {}, flip = false) => bust(A, 'elder', `${talk}${blink}`, flip, o, (c, sheet) => {
  coat(c, sheet, '#34384c'); suit(c, sheet, '#34384c', '#f4f0e8', '#a83040');
  bigHead(c, sheet, { t: E1, blink, talk, look: [1.6, 2.6], iris: '#4c6c84', brow: '#d0ccd4', browW: 5, jaw: 'strong', nose: 1, lip: '#b06458', old: 1, mood: 'grave' });
  sheet(g => { poly(g, '#dcd8e0', curve([[56, 86], [50, 64], [54, 42], [70, 28], [92, 24], [112, 30], [122, 46], [110, 42], [92, 40], [80, 48], [76, 60], [68, 64], [66, 84]], true)); onto(g, () => strands(g, ['#ffffff', '#a49cb0'], [[[60, 74], [60, 50], [76, 36], [100, 32]], [[66, 64], [70, 46], [90, 36], [114, 38]], [[56, 66], [60, 44], [80, 30]]], 2, 1)); });
});
export const minister = (A, [talk, blink], o = {}, flip = false) => bust(A, 'minister', `${talk}${blink}`, flip, o, (c, sheet) => {
  const wax = (g, x0, y0, x1, y1) => { for (let y = y0, j = 0; y < y1; y += 17, j++) for (let x = x0 + (j % 2) * 12; x < x1; x += 24) { oval(g, '#f0b830', x, y, 7, 7); oval(g, '#2c5cb0', x, y, 4.6, 4.6); oval(g, '#fff0c0', x, y, 2, 2); stroke(g, '#e05838', [[x + 11, y - 5], [x + 13, y + 5]], 2); } };
  coat(c, sheet, '#1c4890', g => wax(g, 8, 138, 172, 250));
  sheet(g => { poly(g, '#f0b830', curve([[68, 112], [84, 132], [108, 140], [124, 124], [126, 112], [134, 124], [118, 152], [96, 152], [72, 134], [62, 120]], true)); onto(g, () => stroke(g, '#b07820', curve([[68, 122], [90, 144], [114, 148], [130, 124]]), 2)); });
  bigHead(c, sheet, { t: E2, blink, talk, look: [1.8, 2.4], iris: '#2c1810', brow: '#1c0e10', browW: 3, jaw: 'soft', nose: 1, lip: '#a03c48', lash: true, earring: '#f8d060', blush: 0.1 });
  sheet(g => { poly(g, '#1c4890', curve([[60, 62], [44, 42], [42, 20], [62, 5], [92, 9], [118, 5], [134, 16], [130, 34], [124, 50], [104, 42], [80, 46]], true)); onto(g, () => { wax(g, 44, 4, 140, 60); for (const p of [[[60, 60], [66, 28], [94, 6]], [[78, 46], [90, 24], [120, 6]], [[104, 42], [116, 26], [132, 18]]]) { stroke(g, '#102c60', curve(p), 3, 1); stroke(g, '#5c8cd8', curve(p.map(([x, y]) => [x + 3, y])), 1); } }); });
  sheet(g => { poly(g, '#f0b830', curve([[58, 64], [74, 48], [100, 43], [124, 50], [125, 58], [102, 51], [78, 56], [62, 72]], true)); onto(g, () => stroke(g, '#fff0a0', curve([[60, 64], [76, 51], [100, 46], [122, 52]]), 1)); });
});
export const envoy = (A, [talk, blink], o = {}, flip = false) => bust(A, 'envoy', `${talk}${blink}`, flip, o, (c, sheet) => {
  coat(c, sheet, '#2c4c80'); suit(c, sheet, '#2c4c80', '#e4ecf8', '#e0a030'); badge(sheet, '#c83040', '#2c8c68');
  bigHead(c, sheet, { t: E3, blink, talk, look: [1.6, 2.6], iris: '#2c1c14', brow: '#1c141c', browW: 4, jaw: 'strong', nose: 0, lip: '#b06454', eye: 5.6, blush: 0.14 });
  sheet(g => { poly(g, '#1c1824', curve([[60, 78], [54, 58], [58, 36], [74, 22], [98, 18], [118, 28], [126, 48], [114, 40], [98, 38], [84, 50], [76, 56], [70, 72]], true)); onto(g, () => strands(g, ['#544c68', '#0c0a12'], [[[64, 56], [72, 36], [94, 26], [116, 34]], [[60, 66], [64, 44], [82, 28]], [[78, 50], [90, 36], [110, 32]]], 2, 1)); });
});

// The knight at the end of the road, helmet off his brow, the dawn on his face.
export const knightBig = (A, [talk, blink], wind, o = {}, flip = false) => bust(A, 'knight', `${talk}${blink}${wind}_${castTone('knight')}`, flip, o, (c, sheet) => {
  const s = v => paintedSkin(v, castTone('knight')), t = tones(s('#eeb890'), s('#c08060'), s('#ffd8b4')), steel = '#8c98b8', w = [0, 3, 5, 2][wind];
  sheet(g => { const p = curve([[88, 14], [66, 4], [40, 12 - w], [16, 38 + w], [4, 72 - w], [16, 66 + w], [26, 86 - w], [42, 54], [66, 36], [84, 30]], true); poly(g, '#d83848', p); onto(g, () => strands(g, ['#ff8a80', '#8c1c38', '#f05c60'], [[[80, 16], [50, 14], [22, 44 + w], [2, 64]], [[78, 24], [52, 28], [32, 54], [18, 72]], [[84, 10], [60, 4], [30, 24]]], 3, 1)); });
  coat(c, sheet, '#b82c40', (g, d, l) => { for (const p of [[[40, 150], [34, 196], [40, 250]], [[112, 160], [118, 200], [112, 250]]]) { stroke(g, d, curve(p), 6, 3); stroke(g, l, curve(p.map(([x, y]) => [x + 5, y])), 2, 1); } });
  for (const [x, y, rx] of [[36, 152, 34], [146, 148, 28]]) sheet(g => { oval(g, steel, x, y, rx, 24); onto(g, () => { oval(g, '#c8d4ec', x + 6, y - 10, rx * 0.6, 8); for (const q of [4, 13]) stroke(g, '#4c5674', curve([[x - rx, y + q], [x, y + q + 8], [x + rx, y + q]]), 2); stroke(g, '#e8b84a', curve([[x - rx, y + 18], [x, y + 25], [x + rx, y + 18]]), 3); for (let i = -1; i < 2; i++) oval(g, '#e8b84a', x + i * 12, y + 2, 2, 2); }); });
  sheet(g => { poly(g, steel, curve([[70, 112], [86, 126], [108, 128], [124, 114], [132, 128], [110, 146], [86, 144], [66, 128]], true)); onto(g, () => { stroke(g, '#dce6f8', curve([[72, 120], [90, 134], [112, 134], [128, 122]]), 2); stroke(g, '#e8b84a', curve([[70, 116], [88, 129], [108, 131], [124, 118]]), 2); }); });
  bigHead(c, sheet, { t, blink, talk, look: [2.4, -0.8], iris: '#3a5c8c', brow: '#5a3018', browW: 4, jaw: 'strong', nose: 1, lip: '#b0604c', blush: 0.2 });
  sheet(g => {
    poly(g, steel, curve([[54, 108], [46, 76], [50, 42], [68, 18], [94, 8], [116, 18], [128, 44], [126, 52], [106, 44], [86, 46], [78, 58], [74, 80], [80, 104], [70, 120]], true));
    onto(g, () => { poly(g, '#5c6888', [[40, 40], [62, 30], [60, 70], [66, 120], [40, 120]]); stroke(g, '#dce6f8', curve([[72, 26], [94, 14], [112, 24], [122, 42]]), 5, 2); stroke(g, '#e8b84a', curve([[127, 48], [106, 40], [86, 42], [74, 56], [70, 80], [76, 106]]), 5); stroke(g, '#fff0a0', curve([[124, 45], [106, 38], [86, 40], [73, 54]]), 1); for (const [x, y] of [[66, 96], [64, 76], [70, 54]]) oval(g, '#e8b84a', x - 4, y, 2, 2); });
  });
});

// ---------------------------------------------------------------- small people, 96 x 120

const CX = 48, X = (dir, v) => CX + dir * v, P = (dir, pts) => pts.map(([a, b]) => [CX + dir * a, b]);
const HAIR = {
  short: (p, d) => [[-8, 28], [-11, 20], [-7, 12], [3, 9], [12, 13], [14, 20], [6, 18], [-1, 20], [-4, 26]],
  long: () => [[-5, 44], [-14, 42], [-14, 20], [-8, 11], [3, 8], [12, 12], [14, 20], [6, 18], [0, 22], [-3, 34]],
  bun: () => [[-8, 30], [-12, 26], [-19, 25], [-20, 17], [-13, 14], [-6, 10], [4, 9], [12, 13], [14, 20], [6, 17], [-1, 20], [-4, 27]]
};

// o: skin, hair, do ('short' 'long' 'bun'), hat ('beanie' 'cap' 'wrap'), hatCol, coat, pants,
// scarf, tie, suit, act ('stand' 'cheer' 'wave' 'clap' 'lift'), beard.
const plain = (c, paint) => layer(c, paint, null, HERO_W, HERO_H);
export function modern(A, name, o, dir, frame, light = '#e8f0ff', from = dir) {
  return A.bake(`c30_m_${name}${dir}${from}_${o.act || 'stand'}${light.slice(1)}_${frame}`, HERO_W, HERO_H, c => {
    const ph = frame / HERO_FRAMES * Math.PI * 2, b = Math.round(Math.sin(ph) * 2), coat = o.coat, hi = lt(coat, 0.3), d = dk(coat), skin = o.skin, shade = dk(skin, 0.28), act = o.act || 'stand';
    const far = { cheer: [17, 62 - b], wave: [15, 82], clap: [21, 62], lift: [17, 62 + b], stand: [15, 82] }[act], near = { cheer: [-18, 22 + b], wave: [-19 + b, 23], clap: [19 - Math.abs(b) * 2, 60], lift: [-19, 27 + b], stand: [-9, 82] }[act];
    const cuff = o.suit ? '#f4f0e8' : d, pose = act === 'stand' ? 'hang' : act === 'clap' ? 'hang' : act === 'lift' ? 'grip' : 'fist';
    const f = reach(c, dir, 'far', far, { col: d, hi: coat, cuff });
    hand(c, f.hand[0], f.hand[1], dir, act === 'wave' ? 'hang' : pose, mix(skin, '#5c2c30', 0.12));
    leg(c, dir, dir * 4, dir * 7, dir * 8, o.pants ?? '#2c3448', lt(o.pants ?? '#2c3448', 0.2), '#241c24', '#4c4450');
    leg(c, dir, -dir * 4, -dir * 5, -dir * 6, o.pants ?? '#2c3448', lt(o.pants ?? '#2c3448', 0.25), '#2c222c', '#544c58');
    torso(c, coat, d, dir);
    part(c, p => { poly(p, coat, [[38, 66], [58, 66], [61, 86], [35, 86]]); onto(p, () => { poly(p, d, P(dir, [[-20, 60], [-5, 66], [-6, 90], [-20, 90]])); rect(p, d, 34, 84, 30, 2); stroke(p, hi, P(dir, [[8, 68], [11, 84]]), 1); }); });
    plain(c, p => {
      if (o.suit) { poly(p, '#f4f0e8', P(dir, [[-1, 41], [8, 41], [7, 60]])); poly(p, o.tie ?? '#a83040', P(dir, [[3, 44], [6, 44], [8, 58], [6, 62], [4, 57]])); }
      else { stroke(p, d, P(dir, [[5, 44], [6, 84]]), 1); for (let y = 54; y < 84; y += 9) rect(p, '#e8c070', X(dir, 8) - 1, y, 2, 2); }
    });
    if (o.suit) plain(c, p => { stroke(p, hi, P(dir, [[-3, 42], [1, 52], [6, 66]]), 2); stroke(p, hi, P(dir, [[9, 42], [10, 52], [7, 66]]), 1); });
    neck(c, skin, shade);
    face(c, dir, { skin, shade, brow: skin, iris: '#3a2418', lip: '#a0483c', lash: o.do !== 'short' });
    stroke(c, o.hair, P(dir, [[5, 21], [8, 19], [12, 20]]), 2);        // soft, lifted brows
    if (act !== 'stand') { rect(c, '#5c1420', X(dir, 10) - 2, 35, 5, 3); rect(c, '#fff4e8', X(dir, 10) - 2, 35, 5, 1); }
    if (o.beard) part(c, p => { poly(p, o.hair, curve(P(dir, [[-3, 30], [2, 34], [8, 33], [14, 34], [12, 41], [5, 45], [-2, 40]]), true)); rect(p, '#a0483c', X(dir, 11) - 2, 36, 4, 1); });
    if (o.do) part(c, p => { poly(p, o.hair, curve(P(dir, HAIR[o.do]()), true)); onto(p, () => stroke(p, lt(o.hair, 0.3), curve(P(dir, [[-8, 20], [-2, 13], [9, 14]])), 2, 1)); });
    if (o.hat === 'beanie') part(c, p => { poly(p, o.hatCol, curve(P(dir, [[-13, 23], [-11, 12], [-2, 5], [8, 8], [14, 18], [5, 18], [-4, 22]]), true)); onto(p, () => { stroke(p, dk(o.hatCol), P(dir, [[-13, 22], [-3, 19], [14, 17]]), 4); stroke(p, lt(o.hatCol), P(dir, [[-13, 20], [-3, 17], [14, 15]]), 1); }); oval(p, lt(o.hatCol, 0.4), X(dir, 0), 5, 4, 3.4); });
    if (o.hat === 'cap') part(c, p => { poly(p, o.hatCol, curve(P(dir, [[-13, 20], [-9, 10], [3, 7], [13, 13], [20, 17], [18, 19], [6, 18], [-5, 21]]), true)); onto(p, () => stroke(p, lt(o.hatCol), curve(P(dir, [[-8, 13], [3, 9], [12, 14]])), 2, 1)); });
    if (o.hat === 'wrap') part(c, p => { poly(p, o.hatCol, curve(P(dir, [[-13, 26], [-17, 12], [-10, 2], [2, 4], [12, 1], [17, 9], [14, 19], [4, 17], [-5, 21]]), true)); onto(p, () => { stroke(p, lt(o.hatCol, 0.45), curve(P(dir, [[-12, 22], [-4, 10], [10, 4]])), 2, 1); stroke(p, dk(o.hatCol), curve(P(dir, [[-8, 24], [4, 12], [15, 10]])), 1); }); });
    if (o.scarf) part(c, p => { stroke(p, o.scarf, P(dir, [[-7, 43], [2, 46], [9, 43]]), 6); stroke(p, o.scarf, P(dir, [[3, 46], [4 + Math.sin(ph) * 2, 62]]), 5, 4); onto(p, () => stroke(p, lt(o.scarf), P(dir, [[-6, 42], [2, 45], [8, 42]]), 1)); });
    const n = reach(c, dir, 'near', near, { col: coat, hi, cuff });
    hand(c, n.hand[0], n.hand[1], dir, pose, skin);
    if (light) rim(c, from, light);
  });
}

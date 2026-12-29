// Chapter 18's animated shots: Isandlwana, the trading house, Plassey, Batavia,
// the world of 1914 and the rift over Honolulu. Original art, painted in code.
// See src/core/anime.js for the brushes and ch16.js for a finished chapter.

import { W, H } from '../config.js';
import { rect, poly, oval, blob, curve, stroke, onto, outline, rnd, mix, wash } from '../core/anime.js';
import { cloud, plume, burst, landing } from './smoke.js';
import { INK, ease, zoomTo, talkFace, eyes, riftTear, heroParty } from './kit.js';
import { HERO_FOOT } from './heroes.js';
import { withReels, reel, beatOf } from './reel.js';
import { riftOver } from './riftfilm.js';

const layerC = (A, name, paint, o = { outline: true }) => A.image(A.bake(name, W, H, paint, o));

// One outlined piece laid over what is already there, so its own shading and
// patterns stay on it.
function piece(c, paint) {
  const k = document.createElement('canvas');
  k.width = c.canvas.width; k.height = c.canvas.height;
  const p = k.getContext('2d', { willReadFrequently: true });
  paint(p);
  outline(p, k.width, k.height);
  c.drawImage(k, 0, 0);
}

// When the second line starts, so a shot can change its picture with it.
function secondLine() {
  let since = null;
  return (t, say) => {
    if ((say.line | 0) >= 1) { if (since == null) since = t; }
    else since = null;
    return since == null ? -1 : t - since;
  };
}

// ---------------------------------------------------------------- faces, big

// A head on a 180 x 200 canvas: ears, a shaped face, shade, nose, mouth and eyes.
// Hair, beards and hats are painted over it by each person.
function head(c, o) {
  const { skin, shade, lip = '#8a3830', w = 30, top = 38, chin = 110, jaw = 20, talk, blink, dx = 0 } = o;
  const X = v => 90 + dx + v;
  oval(c, skin, X(-w - 1), 76, 6, 10); oval(c, skin, X(w + 1), 76, 6, 10);
  rect(c, shade, X(-w - 3), 73, 3, 7); rect(c, shade, X(w + 1), 73, 3, 7);
  poly(c, skin, curve([[X(-w), 52], [X(-w + 13), top], [X(w - 13), top], [X(w), 52], [X(w + 1), 77], [X(jaw), chin - 12], [X(0), chin], [X(-jaw), chin - 12], [X(-w - 1), 77]], true));
  onto(c, () => {
    poly(c, shade, [[X(w - 13), top - 8], [X(w + 4), top - 8], [X(w + 4), chin + 4], [X(5), chin + 4], [X(jaw - 3), chin - 16], [X(w - 9), 76]]);
    oval(c, o.blush ?? mix(skin, '#e05848', 0.25), X(-19), 82, 6, 3.5);
  });
  stroke(c, shade, [[X(2), 63], [X(o.nose ?? 7), 82], [X(-1), 85]], 2);
  rect(c, mix(skin, '#ffffff', 0.25), X(-2), 66, 2, 12);
  if (talk) { blob(c, '#3a0c14', [[X(-8), 93], [X(0), 91], [X(8), 93], [X(5), 101], [X(-5), 101]]); rect(c, '#fff4e4', X(-5), 93, 10, 2); }
  else { stroke(c, lip, [[X(-8), 95], [X(0), 94], [X(8), 95]], 2); rect(c, mix(skin, '#e05848', 0.3), X(-5), 97, 10, 2); }
  eyes(c, X(-14), X(15), 68, blink, { look: o.look ?? 1, iris: o.iris, lid: o.lid ? skin : null });
}

const brows = (c, col, dx = 0, lift = 0, w = 3) => {
  stroke(c, col, [[66 + dx, 58 - lift], [76 + dx, 55 - lift * 1.5], [86 + dx, 59 - lift]], w);
  stroke(c, col, [[95 + dx, 59 - lift], [105 + dx, 55 - lift * 1.5], [115 + dx, 58 - lift]], w);
};

const hand = (c, skin, shade, x, y, s = 1) => {
  blob(c, skin, [[x - 9 * s, y - 6 * s], [x + 3 * s, y - 10 * s], [x + 11 * s, y - 2 * s], [x + 8 * s, y + 9 * s], [x - 7 * s, y + 9 * s]]);
  for (let i = 0; i < 3; i++) stroke(c, shade, [[x - 1 * s + i * 4 * s, y - 3 * s + i * s], [x + 5 * s + i * 2 * s, y + 6 * s]], 1);
};

// ---------------------------------------------------------------- shot 1: Isandlwana

// A Zulu commander, older, with the head ring, looking toward the camp.
function induna(A, [blink, sway]) {
  return A.bake(`c18_induna_${blink}${sway}`, 180, 200, c => {
    const skin = '#8a5034', shade = '#66361f', s = sway ? 2 : 0;
    // spear behind the shoulder
    stroke(c, '#7a4a26', [[150, 214], [164, 30]], 5);
    poly(c, '#c8d4e0', [[164, 2], [171, 20], [165, 34], [158, 20]]); stroke(c, '#7a8498', [[164, 6], [163, 30]], 1);
    // shoulders and chest
    poly(c, skin, curve([[24, 214], [32, 148], [56, 120], [90, 110], [126, 120], [150, 148], [158, 214]], true));
    onto(c, () => { poly(c, shade, [[108, 100], [180, 100], [180, 214], [122, 214]]); stroke(c, shade, curve([[62, 156], [78, 168], [90, 160], [104, 170], [122, 156]]), 3, 1); });
    poly(c, skin, [[75, 94], [106, 94], [110, 118], [92, 126], [72, 118]]);
    onto(c, () => poly(c, shade, [[96, 90], [114, 90], [112, 124], [96, 124]]));
    head(c, { skin, shade, lip: '#4a1c18', w: 30, top: 36, chin: 108, jaw: 21, blink, look: 2, iris: '#2a140c', lid: true, nose: 8 });
    brows(c, '#1c100c', 0, -1, 3);
    // short grizzled beard and moustache
    blob(c, '#2c2220', [[66, 92], [74, 100], [90, 104], [108, 100], [114, 90], [108, 108], [90, 116], [72, 108]]);
    stroke(c, '#2c2220', [[79, 90], [90, 88], [101, 90]], 3);
    const r = rnd(3);
    for (let i = 0; i < 40; i++) rect(c, '#a8a0a0', 70 + r() * 40, 101 + r() * 11, 1, 1);
    // hair, the head ring, the skin headband and feathers
    blob(c, '#1c1210', [[60, 52], [62, 38], [76, 28], [104, 28], [118, 38], [120, 52], [104, 42], [76, 42]]);
    oval(c, '#14100e', 90, 27, 20, 8); oval(c, '#4a2a1e', 90, 25, 13, 4); stroke(c, '#8a7a70', [[74, 24], [86, 20], [100, 21]], 2);
    blob(c, '#c8943c', [[58, 50], [62, 40], [90, 36], [118, 40], [122, 50], [90, 46]]);
    for (let i = 0; i < 16; i++) { const x = 62 + i * 3.7; rect(c, '#3a2014', x, 40 + (i % 3) * 2 + Math.abs(i - 8) * 0.4, 2, 2); }
    blob(c, '#3a2418', [[58, 46], [52, 56], [50, 78], [56, 88], [60, 70], [62, 52]]);
    blob(c, '#3a2418', [[122, 46], [128, 56], [130, 78], [124, 88], [120, 70], [118, 52]]);
    stroke(c, '#f4ece0', curve([[62, 42], [44, 26 - s], [36, 8 - s]]), 5, 2); stroke(c, '#20181c', curve([[44, 24 - s], [38, 12 - s], [36, 6 - s]]), 3, 1);
    // necklace of claws and beads
    for (let i = 0; i < 11; i++) { const x = 66 + i * 5, y = 118 + Math.sin(i / 10 * Math.PI) * 18; oval(c, i % 2 ? '#b0342c' : '#e8e0d0', x, y, 3, 3); if (i % 2 === 0) poly(c, '#f4ead4', [[x - 2, y + 2], [x + 2, y + 2], [x + 1, y + 10]]); }
    // an arm band with its hanging ox tail tuft
    for (let i = 0; i < 9; i++) {
      const x = 134 + i * 2.4, len = 24 + Math.sin(i / 8 * Math.PI) * 14 + (i % 2) * 3;
      stroke(c, ['#f6f0e4', '#d8cfc0', '#fffaf0'][i % 3], curve([[x, 130 + i * 0.8], [x + (i - 4) * 1.2 + s, 130 + len * 0.6], [x + (i - 4) * 2, 132 + len]]), 3, 1);
    }
    stroke(c, '#3a2014', [[132, 128], [155, 137]], 6); stroke(c, '#c8943c', [[132, 127], [155, 136]], 2);
    // the tall cowhide shield, held at his side
    stroke(c, '#7a4a26', [[27, 80], [28, 110]], 4);
    piece(c, p => { for (let i = 0; i < 11; i++) { const a = -2.7 + i * 0.23; stroke(p, i % 2 ? '#3a241c' : '#f0e6d4', curve([[27, 86], [27 + Math.cos(a) * 8, 84 + Math.sin(a) * 9], [27 + Math.cos(a) * 12, 86 + Math.sin(a) * 9]]), 4, 2); } });
    piece(c, p => {
      poly(p, '#eee4d0', curve([[28, 96], [50, 114], [63, 160], [55, 208], [28, 228], [3, 208], [-6, 160], [6, 114]], true));
      onto(p, () => {
        blob(p, '#4a2c22', [[-10, 120], [20, 128], [28, 150], [8, 162], [-10, 156]]);
        blob(p, '#4a2c22', [[34, 176], [66, 170], [66, 200], [40, 204]]);
        blob(p, '#4a2c22', [[-10, 194], [18, 198], [24, 216], [-10, 224]]);
        poly(p, 'rgba(90,60,40,0.25)', [[40, 110], [80, 110], [80, 230], [42, 230], [54, 172]]);
        for (let y = 114; y < 212; y += 13) { rect(p, '#2c1a12', 22, y, 5, 7); rect(p, '#2c1a12', 34, y + 2, 5, 7); }
      });
    });
    piece(c, p => hand(p, skin, shade, 63, 154, 1.2));
  }, { outline: true });
}

// A warrior seen small, running with shield and spear.
function warrior(c, x, y, s, step, kind, dir) {
  const hide = ['#f0e6d4', '#3a241c', '#a86a3c', '#f0e6d4'][kind % 4], mark = kind % 4 === 1 ? '#e8dcc8' : '#3a241c';
  const P = (a, b) => [x + a * s * dir, y + b * s];
  oval(c, '#4a5a24', x, y + 1, 8 * s, 2 * s);
  const k = step ? 4 : -4;
  stroke(c, '#4a2a1c', [P(0, -10), P(k, -5), P(k + (step ? 1 : -3), 0)], Math.max(1, 2.4 * s));
  stroke(c, '#5e3624', [P(0, -10), P(-k, -5), P(-k - 1, step ? -2 : 0)], Math.max(1, 2.4 * s));
  stroke(c, '#7a4630', [P(-1, -10), P(2, -18)], Math.max(1, 4.5 * s));
  stroke(c, '#5a3420', [P(-7, -22), P(5, -14)], 1);
  stroke(c, '#8c98a8', [P(-7, -22), P(-10, -24)], Math.max(1, 1.6 * s));
  oval(c, '#6a3a28', x + 3 * s * dir, y - 21 * s, 3.2 * s, 3.2 * s);
  rect(c, '#f4f0e4', x + 3 * s * dir - 1, y - 27 * s, Math.max(1, 1.5 * s), Math.max(1, 4 * s));
  const sx = x + 6 * s * dir, sy = y - 13 * s;
  oval(c, INK, sx, sy, 5 * s + 1, 9 * s + 1); oval(c, hide, sx, sy, 5 * s, 9 * s);
  oval(c, mark, sx - s, sy - 3 * s, 2 * s, 2.5 * s); oval(c, mark, sx + s, sy + 4 * s, 2 * s, 2 * s);
  rect(c, '#2c1a12', sx, sy - 11 * s, 1, 22 * s);
}

function redcoat(c, x, y, s, f, i) {
  oval(c, '#5a6a28', x + s, y, 5 * s, 1.4 * s);
  rect(c, '#202848', x - 2 * s, y - 7 * s, Math.max(1, 1.6 * s), 7 * s); rect(c, '#202848', x + 0.5 * s, y - 7 * s, Math.max(1, 1.6 * s), 7 * s);
  rect(c, '#c4302c', x - 2.5 * s, y - 14 * s, 5 * s, 8 * s);
  rect(c, '#f4f0e0', x - 1 * s, y - 13 * s, Math.max(1, s), 6 * s);
  oval(c, '#e0a880', x, y - 16 * s, 2 * s, 2 * s); oval(c, '#f4f0e0', x, y - 18 * s, 3 * s, 1.8 * s);
  stroke(c, '#3a2418', [[x - 1 * s, y - 11 * s], [x - 10 * s, y - 13 * s]], 1);
  const T = f + i * 5, k = T % 17;
  if (k < 12) burst(c, (k + 0.5) / 12, x - 11 * s, y - 13 * s, { kind: 'gun', r: 6 * s, dir: Math.PI, seed: i + Math.floor(T / 17), wind: 5 });
}

function tent(c, x, y, s) {
  oval(c, '#5a6a30', x + 4 * s, y + 1, 16 * s, 3 * s);
  poly(c, '#f6f0e0', [[x - 12 * s, y], [x - 10 * s, y - 6 * s], [x, y - 18 * s], [x + 10 * s, y - 6 * s], [x + 12 * s, y]]);
  poly(c, '#c8c0b0', [[x, y - 18 * s], [x + 10 * s, y - 6 * s], [x + 12 * s, y], [x + 3 * s, y]]);
  poly(c, '#4a3c34', [[x - 3 * s, y], [x, y - 9 * s], [x + 2 * s, y]]);
}

// The man in London who reads the news, behind his paper.
function reader(A, [blink]) {
  return A.bake(`c18_reader_${blink}`, 180, 200, c => {
    const skin = '#eebb98', shade = '#cc906c';
    poly(c, '#2c2c3c', curve([[14, 214], [26, 146], [52, 118], [90, 108], [128, 118], [156, 146], [166, 214]], true));
    onto(c, () => { poly(c, '#1c1c2a', [[110, 100], [180, 100], [180, 214], [124, 214]]); poly(c, '#4a4a62', [[62, 114], [90, 170], [76, 176], [44, 130]]); });
    poly(c, '#f6f0e4', [[70, 108], [90, 150], [112, 108]]);
    head(c, { skin, shade, w: 29, top: 34, chin: 110, jaw: 19, blink, look: -1, iris: '#4a6070', nose: 9 });
    brows(c, '#8a8078', 0, 5, 3);
    // high collar and dark tie
    poly(c, '#fbf8f0', [[70, 106], [86, 112], [78, 126]]); poly(c, '#fbf8f0', [[110, 106], [94, 112], [102, 126]]);
    poly(c, '#5a1c2c', [[84, 112], [96, 112], [99, 128], [90, 140], [81, 128]]);
    // bald crown, grey side hair, whiskers and moustache
    for (const d of [-1, 1]) blob(c, '#b8b0a8', [[90 + d * 24, 40], [90 + d * 34, 52], [90 + d * 34, 82], [90 + d * 30, 98], [90 + d * 22, 92], [90 + d * 27, 70], [90 + d * 26, 52]]);
    stroke(c, '#fff0e0', curve([[74, 40], [86, 36], [98, 38]]), 3);
    blob(c, '#c8c0b8', [[90, 86], [100, 88], [112, 98], [98, 95], [90, 92], [82, 95], [68, 98], [80, 88]]);
    // the newspaper, lowered in surprise
    poly(c, '#efe6cc', [[20, 150], [88, 138], [92, 208], [26, 216]]);
    poly(c, '#dcd0b0', [[92, 138], [162, 148], [156, 214], [96, 208]]);
    stroke(c, '#8a7c60', [[88, 138], [94, 208]], 2);
    stroke(c, '#2c2430', [[32, 160], [78, 152]], 7); stroke(c, '#2c2430', [[104, 154], [150, 160]], 7);
    for (let i = 0; i < 7; i++) { stroke(c, '#8a8070', [[32, 172 + i * 6], [80, 165 + i * 6]], 1); stroke(c, '#8a8070', [[102, 167 + i * 6], [148, 173 + i * 6]], 1); }
    hand(c, skin, shade, 22, 182, 1.3); hand(c, skin, shade, 160, 180, 1.3);
  }, { outline: true });
}

function isandlwana(A) {
  layerC(A, 'c18_isa_sky', c => {
    wash(c, ['#2f7ab8', '#72b4d8', '#c8e4e0', '#f8ecc8'], 0, 160);
    const white = ['#a8b8d4', '#eef0f4', '#fffdf2'];
    cloud(c, 54, 74, 1.4, white, 3); cloud(c, 186, 42, 0.8, white, 5); cloud(c, 420, 58, 1.5, white, 8); cloud(c, 466, 116, 0.9, white, 2); cloud(c, 150, 118, 0.7, white, 12);
    poly(c, '#8aa0b8', curve([[-10, 158], [40, 120], [96, 134], [150, 112], [210, 150], [260, 158]]));
    poly(c, '#7a98a0', curve([[330, 158], [400, 128], [446, 140], [490, 118], [490, 160]]));
  }, {});
  layerC(A, 'c18_isa_mount', c => {
    // the crag: a steep rock head on long grassy shoulders
    const body = [[190, 164], [232, 148], [252, 124], [262, 122], [266, 94], [278, 82], [292, 86], [304, 78], [330, 84], [346, 90], [356, 104], [362, 122], [382, 128], [398, 120], [414, 136], [448, 150], [480, 164]];
    poly(c, '#9a7458', body);
    onto(c, () => {
      poly(c, '#74503e', [[316, 70], [352, 92], [364, 126], [392, 140], [440, 170], [360, 170], [330, 124]]);
      for (let i = 0; i < 26; i++) { const x = 264 + i * 3.8, y = 82 + (i * 7) % 14; stroke(c, i % 3 ? '#6a4636' : '#c49c78', [[x, y + 6], [x + (i % 4) - 2, y + 20 + (i * 11) % 18]], i % 5 ? 1 : 2); }
      stroke(c, '#d8b48c', [[268, 96], [280, 84], [292, 88], [305, 80], [330, 86]], 3);
      poly(c, '#7a8c40', curve([[180, 170], [232, 150], [256, 128], [286, 136], [318, 124], [350, 130], [380, 130], [400, 122], [420, 140], [490, 168]]));
      poly(c, '#5e7034', curve([[322, 170], [356, 140], [384, 136], [420, 150], [490, 170]]));
    });
  });
  layerC(A, 'c18_isa_plain', c => {
    wash(c, ['#b8bc5c', '#98a440', '#6e8430', '#4c6428'], 158, H);
    const r = rnd(9);
    poly(c, '#a8ac4c', curve([[-10, 178], [110, 168], [220, 180], [340, 172], [490, 182], [490, 190], [-10, 190]]));
    for (let i = 0; i < 620; i++) {
      const d = r(), x = r() * W, y = 162 + d * d * 108, h = 2 + d * 8;
      stroke(c, ['#d8cc70', '#607828', '#c0b858'][i % 3], [[x, y], [x + 1 + d * 2, y - h]], 1);
    }
  }, {});
  layerC(A, 'c18_isa_camp', c => {
    for (let i = 0; i < 9; i++) tent(c, 262 + i * 19, 163 + (i % 2) * 2, 0.55);
    for (let i = 0; i < 7; i++) tent(c, 270 + i * 25, 174 - (i % 2) * 2, 0.74);
    for (const [x, y] of [[238, 172], [438, 172]]) {       // ox wagons
      oval(c, '#56682c', x + 16, y + 1, 22, 3);
      stroke(c, '#4a2c1c', [[x, y - 8], [x - 14, y]], 2);
      rect(c, '#8a5a34', x - 1, y - 12, 34, 7); rect(c, '#b07c48', x - 1, y - 12, 34, 2);
      poly(c, '#e8e0cc', curve([[x + 1, y - 12], [x + 3, y - 21], [x + 9, y - 23], [x + 16, y - 21], [x + 23, y - 23], [x + 29, y - 21], [x + 31, y - 12]]));
      for (const i of [9, 16, 23]) stroke(c, '#b8ac94', [[x + i, y - 22], [x + i, y - 13]], 1);
      for (const [wx, r] of [[x + 6, 5], [x + 26, 6]]) {
        oval(c, '#3a2418', wx, y - r, r, r); oval(c, '#c8a060', wx, y - r, r - 1.5, r - 1.5);
        rect(c, '#3a2418', wx - r + 1, y - r, 2 * r - 2, 1); rect(c, '#3a2418', wx, y - 2 * r + 1, 1, 2 * r - 2);
      }
    }
  });
  A.live((c, f) => {
    for (let i = 0; i < 9; i++) redcoat(c, 268 + i * 17 + (i % 2) * 3, 190 - (i % 3) * 2, 0.75, f, i);
    // the two horns and the chest, closing on the camp
    const list = [], r = rnd(21);
    const path = (n, from, mid, to, dir, spread, speed) => {
      for (let i = 0; i < n; i++) {
        const want = (i / n) + r() * 0.06 + f * speed, stop = Math.min(1, 0.55 + (i / n) * 0.45), k = Math.min(want, stop), a = 1 - k;
        const x = a * a * from[0] + 2 * a * k * mid[0] + k * k * to[0] + (r() - 0.5) * spread;
        const y = a * a * from[1] + 2 * a * k * mid[1] + k * k * to[1] + (r() - 0.5) * spread * 0.45;
        const gy = Math.max(164 + (i % 5), y);
        list.push([x, gy, Math.max(0.42, (gy - 150) / 46), want < stop && (f + i) % 4 < 2, i, dir]);
      }
    };
    path(34, [96, 160], [130, 210], [256, 188], 1, 46, 0.0035);
    path(22, [520, 204], [466, 208], [426, 184], -1, 34, 0.004);
    path(20, [130, 250], [200, 222], [284, 201], 1, 50, 0.0045);
    path(12, [200, 150], [214, 162], [250, 170], 1, 14, 0.003);
    list.sort((a, b) => a[1] - b[1]).forEach(([x, y, s, step, i, dir]) => warrior(c, x, y, s, step, i, dir));
    // the volleys' smoke hangs over the firing line and drifts off across the camp
    for (let i = 0; i < 4; i++) burst(c, ((f + i * 22) % 88 + 6) / 94, 292 + i * 40, 178, { kind: 'cannon', r: 15, dir: -Math.PI / 2 - 0.5, seed: i, n: 12, flash: 0.001, glow: null, wind: -26, rise: 1.2, hold: 0.2, cols: ['#a8a89c', '#ccc8bc', '#ece8dc', '#fffcf0'] });
  });
  const man = A.image(induna(A, [0, 0]), -2, 74);
  layerC(A, 'c18_isa_grass', c => {
    const r = rnd(14);
    for (let i = 0; i < 150; i++) {
      const x = r() * W, h = 14 + r() * 30 + (x < 190 || x > 420 ? 14 : 0);
      stroke(c, ['#3c5424', '#8a8c34', '#c4ac48'][i % 3], curve([[x, 276], [x + 3, 276 - h * 0.6], [x + 8 + r() * 6, 276 - h]]), 3, 1);
    }
  });

  // London, where the news arrives
  const room = layerC(A, 'c18_london_room', c => {
    wash(c, ['#3a1c2c', '#5a2c34', '#4a2430'], 0, H);
    for (let x = 8; x < W; x += 30) { rect(c, '#6a3840', x, 0, 8, 190); for (let y = 12; y < 186; y += 26) oval(c, '#9a6448', x + 19, y + (x % 60 ? 13 : 0), 3, 4); }
    // tall window over a smoking city
    rect(c, '#c8a060', 26, 14, 150, 158);
    wash(c, ['#6a7488', '#a8a4a0', '#d8c4a0'], 20, 166, 32, 170);
    c.save(); c.beginPath(); c.rect(32, 20, 138, 146); c.clip();
    for (const [x, w, h] of [[32, 30, 40], [58, 24, 58], [80, 34, 34], [112, 28, 52], [138, 32, 38]]) { rect(c, '#4a4452', x, 166 - h, w, h); poly(c, '#383240', [[x - 2, 166 - h], [x + w / 2, 156 - h], [x + w + 1, 166 - h]]); for (let j = x + 4; j < x + w - 5; j += 9) rect(c, '#f0c060', j, 176 - h, 3, 5); }
    for (const [x, top] of [[52, 72], [104, 62], [156, 90]]) { rect(c, '#34303c', x, top, 7, 166 - top); for (let i = 0; i < 5; i++) oval(c, '#6a6a74', x + 6 + i * 8, top - 6 - i * 6, 5 + i * 2.4, 4 + i); }
    c.restore();
    rect(c, '#c8a060', 99, 18, 5, 150); rect(c, '#c8a060', 28, 90, 146, 4);
    rect(c, '#8a6438', 18, 172, 166, 8);
    for (const x of [6, 196]) { poly(c, '#8a2430', curve([[x - 8, -4], [x + 30, -4], [x + 14, 90], [x + 26, 186], [x - 8, 186]])); stroke(c, '#c84850', curve([[x + 8, 0], [x + 2, 90], [x + 10, 182]]), 3); }
    rect(c, '#5a3020', 0, 186, W, 90); rect(c, '#a86c3c', 0, 186, W, 4);
  });
  // the globe on its stand
  const globe = A.live((c, f) => {
    if (room.alpha <= 0) return;
    const gx = 236, gy = 112, R = 56;
    oval(c, INK, gx, gy, R + 1, R + 1); oval(c, '#3c84a0', gx, gy, R, R);
    onto(c, () => {
      const turn = f * 0.45;
      // longitude, latitude, colour and a rough coast
      const lands = [
        [8, -30, '#d8c070', [[-18, -6], [-6, -14], [8, -10], [20, -16], [28, -4], [14, 2], [6, 10], [-4, 4], [-16, 8]]],
        [20, 10, '#d0606c', [[-16, -10], [2, -14], [16, -6], [20, 4], [8, 10], [6, 24], [-2, 30], [-6, 12], [-16, 4]]],
        [66, -18, '#d8c070', [[-24, -14], [-4, -22], [22, -18], [30, -4], [18, 2], [14, 16], [6, 4], [-4, 18], [-10, 2], [-22, 0]]],
        [96, 22, '#d0606c', [[-10, -4], [0, -9], [12, -4], [10, 6], [-2, 8], [-9, 5]]],
        [138, -16, '#d8c070', [[-20, -18], [4, -22], [16, -12], [6, -4], [8, 6], [-4, 4], [-8, -6]]],
        [148, 14, '#78b070', [[-6, -10], [8, -6], [12, 4], [4, 16], [0, 30], [-5, 14], [-10, 0]]]];
      for (const [lon, lat, col, shape] of lands) {
        const x = ((lon + turn) % 190) - 95;
        if (Math.abs(x) > R + 30) continue;
        const squash = 1 - Math.min(0.6, Math.abs(x) / 140);
        blob(c, col, shape.map(([px, py]) => [gx + x + px * squash, gy + lat + py]));
      }
      for (const k of [-0.55, 0, 0.55]) stroke(c, '#78b8c8', curve([[gx - R, gy + R * k], [gx, gy + R * k + 8], [gx + R, gy + R * k]]), 1);
      c.globalAlpha = 0.45;
      blob(c, '#0c1c3c', [[gx + 18, gy - R - 8], [gx + 40, gy - 20], [gx + 36, gy + 30], [gx + 2, gy + R + 4], [gx - 30, gy + R + 10], [gx + R + 10, gy + R + 10], [gx + R + 10, gy - R - 10]]);
      c.globalAlpha = 1;
      oval(c, 'rgba(230,250,255,0.55)', gx - 24, gy - 26, 9, 13);
    });
    stroke(c, '#c8942c', curve([[gx, gy - R - 8], [gx + R * 0.72, gy - R * 0.78], [gx + R + 7, gy], [gx + R * 0.72, gy + R * 0.78], [gx, gy + R + 8]]), 4);
    rect(c, '#c8942c', gx - 2, gy - R - 9, 5, 9); oval(c, '#ffe48a', gx, gy - R - 10, 4, 4);
    stroke(c, '#c8942c', [[gx, gy + R + 6], [gx, 190]], 8); oval(c, '#6a4414', gx, 196, 32, 6); oval(c, '#c8942c', gx, 192, 28, 5);
    // a gas lamp and its glow
    rect(c, '#c8942c', 446, 108, 4, 88); oval(c, '#8a5c20', 448, 196, 16, 4);
    const glow = f % 6 < 3 ? 1 : 0;
    for (const [r, al] of [[34, 0.1], [24, 0.14], [17, 0.18]]) oval(c, `rgba(255,224,140,${al})`, 448, 96, r + glow, r + glow);
    oval(c, '#ffe8a0', 448, 96, 11, 14); oval(c, '#fffbe0', 446, 93, 5, 7); rect(c, '#c8942c', 438, 108, 20, 4);
  });
  const gent = A.image(reader(A, [0]), 284, 38);
  const table = layerC(A, 'c18_london_table', c => {
    poly(c, '#7a4428', [[-4, 224], [484, 224], [484, 274], [-4, 274]]);
    rect(c, '#b8784c', -4, 223, 488, 4); rect(c, '#5a3020', -4, 240, 488, 3);
    for (let x = 6; x < W; x += 37) rect(c, '#8c5434', x, 231 + (x % 3) * 3, 22, 1);
    oval(c, '#f4f0e8', 218, 225, 22, 4); poly(c, '#fbf8f0', [[205, 210], [231, 210], [227, 224], [209, 224]]);
    oval(c, '#a86c3c', 218, 210, 12, 2.5); stroke(c, '#fbf8f0', curve([[230, 213], [239, 215], [229, 221]]), 2);
    rect(c, '#2c4a8a', 207, 215, 22, 2);
  });
  const b = secondLine();
  return {
    tick(t, say) {
      const [, blink, sway] = talkFace(t, false, 1);
      man.setTexture(induna(A, [blink, sway])).setPosition(-2 - 24 * (1 - ease(t / 900)), 74 + Math.sin(t / 900));
      const since = b(t, say), k = since < 0 ? 0 : ease(since / 800);
      room.setAlpha(k); globe.setAlpha(k); gent.setAlpha(k); table.setAlpha(k);
      gent.setTexture(reader(A, [talkFace(t, false, 3)[1]])).setPosition(284 + 40 * (1 - k), 38 + Math.sin(t / 800));
      if (since < 0) zoomTo(A, 1.14 - 0.14 * ease(t / 6000), 330, 120);
      else zoomTo(A, 1 + 0.08 * ease(since / 8000), 250, 130);
    }
  };
}

// ---------------------------------------------------------------- shot 2: the trading house

// A company clerk at his ledger.
function merchant(A, [blink, sway]) {
  return A.bake(`c18_merchant_${blink}${sway}`, 180, 200, c => {
    const skin = '#f0bc94', shade = '#cc8c68', s = sway ? 2 : 0;
    poly(c, '#3c6a54', curve([[20, 214], [30, 148], [54, 120], [90, 110], [126, 120], [150, 148], [160, 214]], true));
    onto(c, () => {
      poly(c, '#28483c', [[110, 100], [180, 100], [180, 214], [124, 214]]);
      poly(c, '#c89c4c', [[72, 118], [108, 118], [116, 214], [64, 214]]);
      for (let y = 140; y < 210; y += 14) { oval(c, '#ffe48a', 90, y, 3, 3); oval(c, '#e0b848', 58 - (y - 140) * 0.15, y, 4, 4); }
      stroke(c, '#c89c4c', curve([[66, 118], [56, 160], [52, 214]]), 4);
    });
    blob(c, '#8a5a34', [[106, 76], [122, 82], [128, 98 + s], [124, 114], [116, 104], [104, 94]]);
    blob(c, '#1c1424', [[116, 90], [134, 86 + s], [132, 96], [126, 97], [134, 108 - s], [124, 106], [118, 98]]);
    head(c, { skin, shade, w: 27, top: 36, chin: 112, jaw: 16, blink, look: 2, iris: '#4a5c50', lid: true, nose: 9 });
    brows(c, '#7a4c2c', 0, 1, 2);
    // hair tied back, rolls over the ears, black ribbon
    blob(c, '#9a6840', [[62, 56], [62, 34], [78, 24], [100, 24], [118, 34], [118, 56], [108, 42], [90, 36], [72, 44]]);
    stroke(c, '#c08c5c', curve([[68, 34], [88, 28], [108, 32]]), 3);
    for (const d of [-1, 1]) for (const y of [62, 74]) { oval(c, '#9a6840', 90 + d * 32, y, 8, 6); stroke(c, '#c08c5c', [[90 + d * 27, y - 2], [90 + d * 36, y - 1]], 2); }
    for (let i = 0; i < 5; i++) oval(c, i % 2 ? '#e4dccc' : '#fffaf0', 90 + (i % 2 ? 3 : -2), 116 + i * 8, 12 - i, 6);
    // arm and quill
    blob(c, '#3c6a54', [[28, 164], [52, 160], [86, 182], [80, 204], [46, 200]]);
    oval(c, '#f6f0e0', 84, 192, 9, 10);
    stroke(c, '#f8f4ea', curve([[96, 200], [112, 170], [134 + s, 148]]), 3, 1);
    stroke(c, '#d0c8b8', curve([[104, 186], [122, 176], [134 + s, 150]]), 4, 1);
    hand(c, skin, shade, 98, 192, 1.1);
  }, { outline: true });
}

// The envoy of an Indian prince, with a letter asking for help.
function envoy(A, [talk, blink, sway]) {
  return A.bake(`c18_envoy_${talk}${blink}${sway}`, 180, 200, c => {
    const skin = '#b87850', shade = '#94583a', s = sway ? 2 : 0;
    poly(c, '#f4ead8', curve([[20, 214], [30, 146], [56, 118], [90, 110], [126, 118], [150, 146], [160, 214]], true));
    onto(c, () => {
      poly(c, '#d8c8b4', [[108, 100], [180, 100], [180, 214], [122, 214]]);
      stroke(c, '#c0ac94', curve([[112, 122], [86, 148], [52, 162], [36, 190]]), 3);
      for (let i = 0; i < 4; i++) rect(c, '#b83c50', 112 - i * 11, 124 + i * 10, 6, 3);
      poly(c, '#b83c50', [[18, 184], [170, 180], [170, 214], [18, 214]]);
      for (let x = 30; x < 160; x += 14) { rect(c, '#ffd060', x, 188, 4, 4); rect(c, '#2c7a6a', x + 6, 200, 4, 4); }
    });
    poly(c, skin, [[76, 96], [104, 96], [106, 116], [90, 126], [74, 116]]);
    for (let i = 0; i < 9; i++) oval(c, '#fffaf0', 66 + i * 6, 114 + Math.sin(i / 8 * Math.PI) * 26, 3, 3);
    head(c, { skin, shade, lip: '#6a2420', w: 29, top: 40, chin: 108, jaw: 19, talk, blink, look: -2, iris: '#2c1a10', dx: 0 });
    brows(c, '#1c100c', 0, 3, 3);
    blob(c, '#1c100c', [[90, 86], [102, 88], [112, 92], [118, 84], [114, 98], [100, 94], [90, 92], [80, 94], [66, 98], [62, 84], [68, 92], [78, 88]]);
    for (const d of [-1, 1]) blob(c, '#1c100c', [[90 + d * 25, 48], [90 + d * 31, 52], [90 + d * 30, 74], [90 + d * 26, 62]]);
    oval(c, '#ffd75e', 57, 88, 3, 3); oval(c, '#ffd75e', 123, 88, 3, 3);
    // wound turban with a jewel and plume
    blob(c, '#d8702c', [[56, 52], [50, 34], [62, 18], [88, 10], [116, 16], [130, 32], [124, 52], [106, 40], [76, 40]]);
    for (const [a, b, d, e] of [[54, 44, 40, 22], [64, 40, 54, 16], [80, 36, 80, 12]]) stroke(c, '#f4a440', curve([[a, b], [a + 26, e + 4], [d + 58, b - 14]]), 3);
    stroke(c, '#a8481c', curve([[55, 50], [88, 34], [124, 48]]), 4);
    stroke(c, '#ffd75e', curve([[58, 48], [88, 36], [120, 46]]), 2);
    oval(c, '#1e8a6a', 82, 32, 6, 7); rect(c, '#c0ffe0', 79, 28, 2, 3); oval(c, '#fffaf0', 82, 42, 2, 2);
    stroke(c, '#fbf6ea', curve([[82, 26], [78 - s, 8], [66 - s, 4]]), 4, 1);
    // the sealed letter in its brocade case, held out
    const lift = sway ? 3 : 0;
    blob(c, '#f4ead8', [[132, 150], [152, 160], [120, 186], [92, 176 - lift], [100, 160 - lift]]);
    poly(c, '#8a2c6a', [[20, 158 - lift], [86, 144 - lift], [92, 168 - lift], [28, 184 - lift]]);
    onto(c, () => { for (let i = 0; i < 6; i++) { oval(c, '#ffd060', 30 + i * 11, 168 - lift - i * 2.4 + (i % 2) * 4, 3, 3); } });
    stroke(c, '#ffd060', [[60, 149 - lift], [68, 176 - lift]], 4); oval(c, '#c8262c', 66, 165 - lift, 7, 7); rect(c, '#ff8a70', 62, 161 - lift, 3, 3);
    hand(c, skin, shade, 92, 172 - lift, 1.2);
  }, { outline: true });
}

// A tall East Indiaman, sails furled or set.
function indiaman(c, x, y, s, f, seed, flag, set) {
  const bob = Math.sin(f / 7 + seed) * 1.6 * s;
  const P = pts => pts.map(([a, b]) => [x + a * s, y + b * s + bob]);
  for (const [mx, top] of [[-24, -64], [2, -80], [28, -56]]) {
    stroke(c, '#3a2430', P([[mx, -12], [mx, top]]), Math.max(1, 2.4 * s), 1);
    for (const k of [0.45, 0.75]) {
      const yy = top * k - 6, w = set ? 15 * (1.2 - k) + 8 : 14;
      stroke(c, '#3a2430', P([[mx - w, yy], [mx + w, yy]]), 1);
      if (set) poly(c, '#f4e4cc', P(curve([[mx - w + 1, yy], [mx + w - 1, yy], [mx + w + 3, yy + 10], [mx + w - 2, yy + 17], [mx - w + 2, yy + 17], [mx - w + 4, yy + 8]], true, 3)));
      else stroke(c, '#e4d4bc', P([[mx - w + 2, yy + 2], [mx + w - 2, yy + 2]]), Math.max(1, 3 * s));
    }
  }
  stroke(c, '#3a2430', P([[-44, -17], [2, -80], [45, -16]]), 1);
  const w = Math.sin(f / 2 + seed) * 2;
  flag.forEach((col, i) => poly(c, col, P([[2, -80 + i * 3], [18, -80 + i * 3 + w], [18, -77 + i * 3 + w], [2, -77 + i * 3]])));
  poly(c, '#5a2c24', P(curve([[-50, -24], [-36, -14], [28, -12], [52, -22], [42, 0], [28, 6], [-30, 6], [-44, -4]], true, 3)));
  stroke(c, '#e0a850', P([[-48, -18], [-32, -9], [28, -8], [48, -18]]), Math.max(1, 2 * s));
  for (let i = -26; i <= 24; i += 10) rect(c, '#1c0c14', x + i * s, y - 4 * s + bob, Math.max(1, 3 * s), Math.max(1, 2 * s));
  stroke(c, '#ffe8dc', P([[-52, 6], [-24, 3], [6, 8], [34, 4], [56, 8]]), 1);
}

const RED_WHITE = ['#c8262c', '#fff4e4', '#c8262c'];
const DUTCH = ['#c8262c', '#fff4e4', '#2c4a9a'];

function companies(A) {
  layerC(A, 'c18_trade_view', c => {
    wash(c, ['#4a4c94', '#b0689c', '#f49c74', '#ffd888', '#ffecb8'], 0, 146);
    const dawn = ['#8a5488', '#e8909c', '#ffd8b0'];
    cloud(c, 250, 52, 1, dawn, 4); cloud(c, 410, 84, 1.2, dawn, 9); cloud(c, 320, 112, 0.6, dawn, 15);
    oval(c, '#ffe8a0', 366, 142, 22, 22); oval(c, '#fff8d8', 366, 142, 14, 14);
    wash(c, ['#f0a484', '#8a6890', '#3c4474'], 144, 210);
    poly(c, '#6a4a7c', curve([[180, 146], [220, 130], [260, 140], [300, 134], [330, 146]]));
    const r = rnd(6);
    for (let i = 0; i < 120; i++) { const d = r(); rect(c, d < 0.5 ? '#e89090' : '#34386a', 180 + r() * 300, 147 + d * d * 60, 3 + d * 18, 1); }
  }, {});
  A.live((c, f) => {
    for (let i = 0; i < 12; i++) { const y = 149 + i * 4, w = 30 - i + Math.sin(f / 3 + i * 2) * 9; rect(c, i % 2 ? '#ffd888' : '#fff4c8', 366 - w / 2 + Math.sin(f / 4 + i) * 4, y, w, 1); }
    indiaman(c, 240, 154, 0.5, f, 2, RED_WHITE, false);
    indiaman(c, 420, 172, 1.05, f, 5, RED_WHITE, true);
    for (let i = 0; i < 3; i++) { const x = 232 + i * 30 + Math.sin(f / 36 + i * 2) * 16, y = 62 + i * 19 + Math.sin(f / 8 + i) * 4, up = Math.sin(f / 2 + i * 2) * 3; stroke(c, '#3c2448', [[x - 6, y - up], [x, y], [x + 6, y - up]], 1); }
  });
  // the room around the view: arches, shelves, goods
  layerC(A, 'c18_trade_room', c => {
    const wall = [[-4, -4], [484, -4], [484, 210], [456, 210], [456, 74], [440, 38], [390, 22], [346, 40], [332, 76], [332, 210], [318, 210], [318, 76], [302, 40], [256, 22], [208, 40], [196, 76], [196, 210], [-4, 210]];
    poly(c, '#d8b080', wall);
    onto(c, () => {
      poly(c, '#b88c68', [[-4, -4], [170, -4], [140, 220], [-4, 220]]);
      const r = rnd(31);
      for (let i = 0; i < 160; i++) rect(c, r() > 0.5 ? '#e8c494' : '#a87c5c', r() * W, r() * 210, 2 + r() * 8, 1);
    });
    for (const [x, m] of [[256, 60], [390, 60]]) stroke(c, '#8a5c40', curve([[x - m, 76], [x - 46, 40], [x, 22], [x + 46, 40], [x + m, 76]]), 5);
    for (const x of [196, 325, 456]) { rect(c, '#8a5c40', x - 9, 74, 18, 7); rect(c, '#f0d0a0', x - 9, 74, 18, 2); }
    // shelves of cloth bolts and chests
    for (const y of [92, 134]) {
      rect(c, '#5a3424', 0, y, 126, 6);
      for (let i = 0; i < 7; i++) { const col = ['#b83c50', '#2c7a6a', '#e0a040', '#3c5c9a', '#f4ead8'][(i + y) % 5]; rect(c, col, 4 + i * 17, y - 22 + (i % 3) * 3, 14, 22 - (i % 3) * 3); oval(c, mix(col, '#ffffff', 0.35), 11 + i * 17, y - 22 + (i % 3) * 3, 7, 3); }
    }
    rect(c, '#7a4a2c', 6, 148, 56, 40); for (const x of [14, 34, 52]) rect(c, '#c8a050', x, 148, 3, 40);
    rect(c, '#8a5830', 40, 162, 44, 40); stroke(c, '#4a2c1c', [[42, 164], [82, 200]], 3); rect(c, '#4a2c1c', 40, 162, 44, 3);
    // floor
    rect(c, '#8a4c38', -4, 208, 488, 70);
    for (let x = -200; x < 700; x += 44) stroke(c, '#6a3428', [[240 + (x - 240) * 0.55, 208], [x, H]], 1);
    for (const y of [216, 230, 252]) rect(c, '#6a3428', 0, y, W, 1);
  });
  const man = A.image(merchant(A, [0, 0]), 62, 52);
  const guest = A.image(envoy(A, [0, 0, 0]), 298, 72);
  layerC(A, 'c18_trade_desk', c => {
    poly(c, '#8a5030', [[40, 196], [296, 196], [318, 214], [22, 214]]);
    rect(c, '#5a3020', 22, 214, 296, 60); rect(c, '#b87844', 22, 213, 296, 3);
    for (const x of [30, 120, 222]) { rect(c, '#4a2418', x, 224, 78, 40); rect(c, '#e0b848', x + 34, 232, 10, 4); }
    // ledger
    poly(c, '#f4ead0', [[108, 190], [154, 194], [150, 210], [96, 208]]); poly(c, '#e4d8b8', [[154, 194], [202, 190], [214, 208], [150, 210]]);
    for (let i = 0; i < 4; i++) { stroke(c, '#7a6450', [[112 - i, 195 + i * 3], [146 - i, 197 + i * 3]], 1); stroke(c, '#7a6450', [[160 + i, 196 + i * 3], [198 + i, 194 + i * 3]], 1); }
    // coin stacks and an inkwell
    for (const [x, n] of [[232, 6], [247, 4], [262, 8], [276, 3]]) for (let i = 0; i < n; i++) { oval(c, '#a87820', x, 209 - i * 3, 7, 3); oval(c, '#ffd75e', x, 208 - i * 3, 6, 2); }
    oval(c, '#2c2440', 82, 200, 9, 7); rect(c, '#4a4068', 78, 191, 8, 5);
    // a brass balance
    stroke(c, '#d8a840', [[52, 206], [52, 162]], 4); stroke(c, '#d8a840', [[30, 168], [74, 162]], 3); oval(c, '#d8a840', 52, 207, 14, 4);
    for (const [x, y] of [[30, 168], [74, 162]]) { stroke(c, '#8a6420', [[x, y], [x - 10, y + 20]], 1); stroke(c, '#8a6420', [[x, y], [x + 10, y + 20]], 1); oval(c, '#e8b848', x, y + 21, 12, 4); }
  });
  A.live((c, f) => {       // a candle burned low, and dust in the dawn light
    rect(c, INK, 292, 185, 10, 22); rect(c, '#f4e8cc', 293, 186, 8, 20); oval(c, '#f4e8cc', 299, 188, 3, 5); oval(c, '#c8942c', 297, 208, 13, 4);
    const s = [0, 1, 0, -1][f % 4];
    blob(c, '#ffb030', [[297 + s, 170], [301, 179], [297, 185], [293, 179]]); oval(c, '#fff4b0', 297, 180, 2, 3);
    const r = rnd(44);
    for (let i = 0; i < 26; i++) rect(c, '#ffe8b0', (r() * 300 + 140 + f * (0.2 + r() * 0.5)) % 480, 70 + (r() * 130 + f * r()) % 130, 1, 1);
  });
  const b = secondLine();
  return {
    tick(t, say) {
      const since = b(t, say), k = since < 0 ? 0 : ease(since / 900);
      man.setTexture(merchant(A, talkFace(t, false, 0).slice(1))).setPosition(62, 52 + Math.sin(t / 900));
      guest.setTexture(envoy(A, talkFace(t, say.talking && since >= 0, 2))).setPosition(298 + 190 * (1 - k), 72 + Math.sin(t / 750)).setAlpha(since < 0 ? 0 : 1);
      if (since < 0) zoomTo(A, 1.04 + 0.1 * ease(t / 8000), 170, 150);
      else zoomTo(A, 1.14 - 0.12 * ease(since / 1600), 170, 150);
    }
  };
}

// ---------------------------------------------------------------- shot 3: Plassey, then the age of steam

function clive(A, [blink, sway]) {
  return A.bake(`c18_clive_${blink}${sway}`, 180, 200, c => {
    const skin = '#ecb48c', shade = '#c4825e', s = sway ? 2 : 0;
    poly(c, '#b82c30', curve([[10, 214], [22, 146], [50, 118], [90, 108], [130, 118], [158, 146], [170, 214]], true));
    onto(c, () => {
      poly(c, '#861c28', [[108, 100], [180, 100], [180, 214], [122, 214]]);
      poly(c, '#e8a02c', [[60, 112], [90, 160], [72, 214], [54, 214], [70, 164], [46, 124]]);
      poly(c, '#e8a02c', [[120, 112], [90, 160], [108, 214], [126, 214], [110, 164], [134, 124]]);
      for (let y = 134; y < 210; y += 15) { rect(c, '#fff0b0', 56 + (y - 134) * 0.12, y, 9, 3); rect(c, '#fff0b0', 116 - (y - 134) * 0.12, y, 9, 3); }
      for (const x of [22, 132]) { rect(c, '#ffd75e', x, 138, 24, 5); for (let i = 0; i < 6; i++) rect(c, '#e0b040', x + i * 4, 143, 2, 10); }
    });
    head(c, { skin, shade, w: 31, top: 38, chin: 110, jaw: 23, blink, look: 2, iris: '#3c4c6a', lid: true, nose: 8 });
    brows(c, '#4a2c1c', 0, -1, 3);
    stroke(c, shade, [[84, 105], [96, 105]], 2);
    for (let i = 0; i < 4; i++) oval(c, '#fffaf0', 90, 114 + i * 7, 11 - i, 5);
    poly(c, '#ffd75e', [[76, 140], [104, 140], [98, 152], [82, 152]]);
    for (const d of [-1, 1]) { blob(c, '#d8d4dc', [[90 + d * 26, 46], [90 + d * 37, 56], [90 + d * 38, 86], [90 + d * 30, 94], [90 + d * 30, 66]]); stroke(c, '#fffaf8', [[90 + d * 32, 58], [90 + d * 34, 82]], 2); }
    // the three-cornered hat
    blob(c, '#1c1828', [[58, 44], [62, 16], [90, 8], [118, 16], [122, 44]]);
    blob(c, '#14101e', [[32, 30 + s], [62, 40], [90, 48], [118, 40], [148, 30 - s], [132, 50], [90, 56], [48, 50]]);
    stroke(c, '#ffd75e', curve([[34, 30 + s], [62, 40], [90, 47], [118, 40], [146, 30 - s]]), 3);
    oval(c, '#1c1828', 112, 32, 9, 9); oval(c, '#ffd75e', 112, 32, 4, 4);
    // the spyglass in his hand
    piece(c, p => {
      blob(p, '#b82c30', [[22, 160], [44, 142], [70, 148], [66, 168], [38, 196], [20, 190]]);
      oval(p, '#f6f0e0', 62, 154, 10, 9);
    });
    piece(c, p => {
      stroke(p, '#6a3c20', [[60, 164], [108, 138 - s]], 12); stroke(p, '#d8a840', [[104, 140 - s], [130, 126 - s]], 9); stroke(p, '#d8a840', [[62, 163], [74, 156]], 14);
      stroke(p, '#fff0b0', [[66, 157], [126, 124 - s]], 2);
    });
    piece(c, p => hand(p, skin, shade, 78, 154, 1.3));
  }, { outline: true });
}

function elephant(c, x, y, s, f, i, dir) {
  const sw = Math.sin(f / 5 + i) * 2;
  const P = (a, b) => [x + a * s * dir, y + b * s];
  oval(c, '#4a5434', x, y + 2, 22 * s, 3 * s);
  for (const [a, k] of [[-12, 0], [-5, 1], [7, 0], [14, 1]]) stroke(c, k ? '#5c5668' : '#726c80', [P(a, -12), P(a + ((f / 6 + i) % 2 < 1 ? k : -k), 0)], 5 * s);
  oval(c, '#7c7688', x, y - 17 * s, 19 * s, 12 * s);
  oval(c, '#7c7688', x + 17 * s * dir, y - 22 * s, 9 * s, 9 * s);
  stroke(c, '#7c7688', [P(22, -22), P(27, -10), P(26 + sw, -2)], 5 * s, 2 * s);
  stroke(c, '#fff4dc', [P(22, -17), P(29, -13)], Math.max(1, 1.5 * s));
  oval(c, '#645e70', x + 12 * s * dir, y - 21 * s, 5 * s, 8 * s);
  rect(c, '#1c141c', x + 21 * s * dir, y - 25 * s, 1, 1);
  poly(c, i % 2 ? '#b83438' : '#2c7a58', [P(-13, -27), P(7, -27), P(9, -10), P(-15, -10)]);
  stroke(c, '#ffd060', [P(-15, -11), P(9, -11)], Math.max(1, 1.5 * s));
  rect(c, '#8a5a30', x - 10 * s, y - 35 * s, 16 * s, 9 * s);
  poly(c, '#d8a040', [P(-12, -35), P(-2, -43), P(8, -35)]);
  for (const a of [-7, 1]) oval(c, '#e8d8c0', x + a * s * dir, y - 37 * s, 2 * s, 2 * s);
  stroke(c, '#4a2c1c', [P(-10, -35), P(-10, -56)], 1);
  poly(c, i % 2 ? '#2c8a54' : '#d83c38', [P(-10, -56), P(-24, -53 + sw), P(-10, -49)]);
}

function sepoy(c, x, y, s, f, i) {
  for (const d of [-3, 2]) { rect(c, '#8a5838', x + d * s, y - 8 * s, 2 * s, 8 * s); rect(c, '#e8e0cc', x + d * s, y - 12 * s, 2 * s, 5 * s); }
  poly(c, '#c4302c', [[x - 5 * s, y - 22 * s], [x + 4 * s, y - 22 * s], [x + 5 * s, y - 11 * s], [x - 6 * s, y - 11 * s]]);
  stroke(c, '#f4f0e0', [[x - 4 * s, y - 21 * s], [x + 3 * s, y - 13 * s]], 1);
  oval(c, '#9a6440', x, y - 25 * s, 3 * s, 3 * s); oval(c, i % 3 ? '#e8e0cc' : '#2c4478', x - 0.5 * s, y - 28 * s, 4 * s, 2.6 * s);
  stroke(c, '#3a2418', [[x - 3 * s, y - 17 * s], [x + 13 * s, y - 22 * s]], Math.max(1, 1.6 * s));
  stroke(c, '#d8e0ec', [[x + 13 * s, y - 22 * s], [x + 18 * s, y - 24 * s]], 1);
  const T = f + i * 7, k = T % 31;
  if (k < 15) burst(c, (k + 0.5) / 15, x + 18 * s, y - 24 * s, { kind: 'gun', r: 7.5 * s, dir: -0.2, seed: i + Math.floor(T / 31), wind: 7, cols: ['#8c8c98', '#b8b8bc', '#dcdcd8', '#f8f4ec'] });
}

function mango(c, x, y, s, seed) {
  const r = rnd(seed);
  stroke(c, '#4a2c20', curve([[x, y], [x - 3 * s, y - 22 * s], [x + 1, y - 40 * s]]), 11 * s, 6 * s);
  stroke(c, '#4a2c20', [[x, y - 30 * s], [x + 16 * s, y - 48 * s]], 4 * s, 2);
  for (const [col, dy, m] of [['#1c4434', 8, 1], ['#2c6440', 0, 0.82], ['#4c8a4c', -7, 0.5]]) {
    for (let i = 0; i < 9; i++) oval(c, col, x + (i % 5 - 2) * 16 * s + (r() - 0.5) * 8, y - 56 * s + dy * s + (i > 4 ? 10 : -4) * s, (14 + r() * 7) * s * m, (10 + r() * 4) * s * m);
  }
  for (let i = 0; i < 150; i++) {        // long mango leaves
    const a = r() * 6.283, d = Math.sqrt(r()), px = x + Math.cos(a) * d * 46 * s, py = y - 56 * s + Math.sin(a) * d * 22 * s;
    stroke(c, ['#163828', '#5c9c50', '#88bc60', '#2c6440'][(r() * 4) | 0], [[px, py], [px + 2, py + 4]], 2, 1);
  }
}

function plassey(A) {
  layerC(A, 'c18_pla_sky', c => {
    wash(c, ['#242c48', '#48587a', '#8494a0', '#d8c8a0'], 0, 150);
    const storm = ['#1c2038', '#3c4464', '#7a84a0'];
    cloud(c, 80, 30, 2, storm, 3); cloud(c, 250, 56, 1.6, storm, 7); cloud(c, 420, 26, 2.2, storm, 11); cloud(c, 390, 92, 1, ['#565c7c', '#8a90a4', '#c8c4bc'], 5); cloud(c, 130, 98, 0.9, ['#565c7c', '#8a90a4', '#c8c4bc'], 8);
    poly(c, '#5c6c6c', curve([[-10, 152], [60, 138], [150, 146], [260, 134], [360, 146], [490, 136], [490, 154]]));
    wash(c, ['#8c945c', '#6a7c44', '#445830', '#2c4028'], 148, H);
    const r = rnd(2);
    for (let i = 0; i < 340; i++) { const d = r(); rect(c, i % 2 ? '#a4a464' : '#34482c', r() * W, 152 + d * d * 116, 2 + d * 10, 1); }
    for (let i = 0; i < 5; i++) oval(c, '#9cacb8', 60 + i * 104 + r() * 30, 160 + (i % 3) * 7, 18 + r() * 16, 2);
    const g = rnd(71);
    for (let i = 0; i < 46; i++) {
      const x = 150 + g() * 330, y = 222 + g() * 44, h = 5 + (y - 222) * 0.2;
      for (const d of [-4, -1, 2, 5]) stroke(c, d > 0 ? '#647838' : '#8c9c50', [[x + d * 0.3, y], [x + d * 1.3, y - h * 0.7 + Math.abs(d) * 0.4]], 1);
    }
  }, {});
  // the nawab's army, far across the plain
  A.live((c, f) => {
    const r = rnd(17);
    for (let row = 0; row < 3; row++) for (let x = 112 + row * 4; x < 486; x += 6) {
      const y = 151 + row * 5 + r() * 3 + Math.sin(x / 60) * 2, bob = (f + x) % 9 < 2 ? 1 : 0;
      rect(c, ['#e8d8c0', '#b8484c', '#d89c40', '#3c8a64'][(r() * 4) | 0], x, y - 6 - bob, 3, 5);
      rect(c, '#5a3424', x + 0.5, y - 9 - bob, 2, 3);
      rect(c, '#2c2820', x, y - 1, 3, 2);
      if (x % 18 === 0) stroke(c, '#3a3028', [[x, y - 8], [x + 1, y - 18]], 1);
    }
    for (let i = 0; i < 6; i++) { const x = 132 + i * 66, w = Math.sin(f / 3 + i) * 2; stroke(c, '#2c2420', [[x, 150], [x, 126]], 1); poly(c, i % 2 ? '#d84038' : '#3c9c60', [[x, 126], [x - 15, 129 + w], [x, 134]]); }
    elephant(c, 184 + Math.sin(f / 40) * 3, 178, 0.95, f, 0, -1);
    elephant(c, 250, 166, 0.62, f, 1, -1);
    elephant(c, 318 + Math.sin(f / 34) * 3, 181, 1.08, f, 2, -1);
    elephant(c, 386, 174, 0.82, f, 3, -1);
  });
  layerC(A, 'c18_pla_grove', c => {
    mango(c, 30, 186, 1.05, 3); mango(c, 468, 196, 1.15, 9);
  });
  A.live((c, f) => {
    for (let i = 0; i < 13; i++) sepoy(c, 182 + i * 23, 200 - Math.sin(i / 12 * Math.PI) * 4, 0.82, f, i + 3);
    for (let i = 0; i < 8; i++) sepoy(c, 168 + i * 30, 219 - Math.sin(i / 7 * Math.PI) * 5, 1.15, f, i);
    // a Company field gun
    oval(c, '#2c3820', 424, 224, 30, 5);
    stroke(c, '#6a4428', [[418, 214], [386, 226]], 6);
    stroke(c, '#2c2c38', [[408, 208], [452, 198]], 11, 8);
    oval(c, '#8a5c34', 418, 213, 14, 14); oval(c, '#3a2418', 418, 213, 10, 10);
    for (let i = 0; i < 4; i++) stroke(c, '#c89050', [[418 - Math.cos(i * 0.79) * 11, 213 - Math.sin(i * 0.79) * 11], [418 + Math.cos(i * 0.79) * 11, 213 + Math.sin(i * 0.79) * 11]], 2);
    oval(c, '#c89050', 418, 213, 3, 3);
    const k = f % 40;
burst(c, (k + 0.5) / 30, 453, 198, { kind: 'cannon', r: 17, dir: -0.22, seed: Math.floor(f / 40), wind: 10, cols: ['#747884', '#a4a4a8', '#d4d0c8', '#f4f0e4'] });
  });
  const officer = A.image(clive(A, [0, 0]), 14, 68);
  const rain = A.live((c, f) => {
    const r = rnd(51);
    for (let i = 0; i < 110; i++) {
      const x = (r() * 560 - f * 9 + 56000) % 560 - 40, y = (r() * 300 + f * (19 + (i % 3) * 5)) % 300 - 20;
      stroke(c, i % 3 ? '#a8bccc' : '#dce8f0', [[x, y], [x - 4, y + 9 + (i % 3) * 3]], 1);
    }
  });

  // ---- the second picture: railway, telegraph and guns
  const bg = layerC(A, 'c18_steam_sky', c => {
    wash(c, ['#2a1c44', '#7a3458', '#d8603c', '#ffb058', '#ffd890'], 0, 160);
    const smoke = ['#3a1c3c', '#8a3c50', '#e87c58'];
    cloud(c, 100, 60, 1.3, smoke, 4); cloud(c, 380, 40, 1.6, smoke, 9); cloud(c, 260, 108, 0.9, smoke, 12);
    oval(c, '#ffe0a0', 404, 128, 26, 26);
    poly(c, '#5a2844', curve([[-10, 162], [70, 126], [150, 148], [240, 122], [330, 150], [420, 134], [490, 156]]));
    wash(c, ['#7a3438', '#4a2030', '#2a1424'], 156, H);
    // the embankment and rails running away from us
    poly(c, '#5a3430', [[-4, 186], [484, 152], [484, 172], [-4, 232]]);
    for (let i = 0; i < 40; i++) { const k = i / 39, x = k * 488 - 4; stroke(c, '#2c1820', [[x, 186 - k * 34], [x + 7, 190 - k * 34]], 3 - k * 2); }
    stroke(c, '#d8a878', [[-4, 187], [484, 153]], 2); stroke(c, '#d8a878', [[-4, 193], [484, 156]], 2);
  }, {});
  let rolling = 0;
  const train = A.live((c, f) => {
    if (bg.alpha <= 0) return;
    // telegraph poles marching into the distance, wires humming
    let last = null;
    for (const [x, base, h] of [[466, 150, 30], [398, 154, 42], [300, 160, 58], [174, 170, 76], [24, 180, 98]]) {
      stroke(c, '#1c1018', [[x, base], [x, base - h]], Math.max(1, h / 22));
      const tops = [0, 1].map(j => [x, base - h + 3 + j * h * 0.11]);
      for (const [px, py] of tops) { stroke(c, '#1c1018', [[px - h * 0.11, py], [px + h * 0.11, py]], Math.max(1, h / 40)); rect(c, '#c8f0e0', px - h * 0.11, py - 3, 2, 3); rect(c, '#c8f0e0', px + h * 0.11 - 1, py - 3, 2, 3); }
      if (last) tops.forEach(([px, py], j) => stroke(c, '#2c1420', curve([last[j], [(last[j][0] + px) / 2, (last[j][1] + py) / 2 + 9], [px, py]]), 1));
      last = tops;
      const spark = (f * 9 + h) % 60;
      if (spark < 3) rect(c, '#fff8c0', x + spark * 8, base - h + 3, 2, 2);
    }
    // the locomotive and its cars
    const run = -110 + 200 * ease(rolling / 11000);
    const at = x => 190 - (x + 4) * 34 / 488;
    for (let i = 0; i < 3; i++) { const x = 26 + i * 58 + run, y = at(x); rect(c, '#1c0c14', x - 2, y - 30, 54, 26); rect(c, i % 2 ? '#8a3430' : '#6a2c3c', x, y - 28, 50, 22); for (let w = x + 6; w < x + 44; w += 12) rect(c, '#ffd880', w, y - 23, 7, 8); for (const w of [x + 10, x + 40]) { const wy = at(w) - 3; oval(c, '#140810', w, wy, 5, 5); oval(c, '#8a6450', w, wy, 2, 2); } }
    const x = 200 + run, y = at(x + 30);
    poly(c, '#141020', [[x, y - 40], [x + 24, y - 40], [x + 24, y - 30], [x + 78, y - 32], [x + 78, y - 8], [x, y - 6]]);
    rect(c, '#2c2a44', x + 24, y - 29, 54, 16); rect(c, '#6a6488', x + 24, y - 29, 54, 3); rect(c, '#141020', x - 3, y - 45, 31, 6); rect(c, '#ffd880', x + 6, y - 35, 12, 11);
    for (const w of [x + 36, x + 54]) rect(c, '#c8942c', w, y - 30, 3, 18);
    rect(c, '#141020', x + 62, y - 48, 9, 17); poly(c, '#141020', [[x + 58, y - 54], [x + 75, y - 54], [x + 71, y - 47], [x + 62, y - 47]]);
    oval(c, '#c8942c', x + 46, y - 33, 6, 5);
    poly(c, '#8a2c2c', [[x + 78, y - 16], [x + 94, y - 4], [x + 78, y - 4]]);
    const spin = run / 6;
    for (const [w, r] of [[x + 14, 11], [x + 42, 9], [x + 64, 7]]) { const wy = at(w) - r + 2; oval(c, '#140810', w, wy, r, r); oval(c, '#a8443c', w, wy, r - 3, r - 3); stroke(c, '#140810', [[w - Math.cos(spin) * r, wy - Math.sin(spin) * r], [w + Math.cos(spin) * r, wy + Math.sin(spin) * r]], 2); }
    stroke(c, '#d8d0e0', [[x + 14 + Math.cos(spin) * 5, at(x + 14) - 9 + Math.sin(spin) * 5], [x + 42 + Math.cos(spin) * 5, at(x + 42) - 7 + Math.sin(spin) * 5]], 2);
    plume(c, f, x + 66, y - 54, { kind: 'funnel', h: 52, r0: 6, r1: 25, wind: -235, bend: 0.85, n: 26, life: 58, fade: 0.55, light: [0.7, 0.6], cols: ['#2c1834', '#502a44', '#8c4850', '#d47c5c', '#ffc080'], glow: ['#8c2818', '#e06020', '#ffc058'], heat: 0.8, reach: 0.1 });
  });
  // a machine gun on its wheels, close to us
  const gun = layerC(A, 'c18_maxim', c => {
    c.translate(8, 24);
    oval(c, '#140814', 380, 232, 90, 8);
    stroke(c, '#4a2c24', [[372, 204], [300, 236]], 12, 8);
    stroke(c, '#20202c', [[318, 172], [396, 180]], 16); stroke(c, '#3c3c50', [[396, 180], [462, 186]], 12);
    stroke(c, '#8a8aa8', [[320, 166], [394, 173]], 3); stroke(c, '#8a8aa8', [[398, 176], [460, 182]], 2);
    stroke(c, '#20202c', [[462, 186], [478, 188]], 6);
    for (let x = 406; x < 456; x += 10) stroke(c, '#20202c', [[x, 173], [x, 192]], 2);
    rect(c, '#4a4a60', 312, 162, 40, 20); rect(c, '#c8942c', 318, 166, 6, 6); stroke(c, '#c8942c', [[312, 170], [296, 168]], 4); stroke(c, '#6a3c24', [[297, 160], [297, 178]], 6);
    poly(c, '#d8a850', [[344, 182], [358, 184], [352, 222], [338, 224]]);
    for (let y = 188; y < 220; y += 6) stroke(c, '#6a4418', [[343, y], [355, y + 1]], 3);
    oval(c, '#5a3424', 376, 204, 32, 32); oval(c, '#2a1824', 376, 204, 26, 26);
    for (let i = 0; i < 6; i++) stroke(c, '#8a5838', [[376 - Math.cos(i * 0.52) * 28, 204 - Math.sin(i * 0.52) * 28], [376 + Math.cos(i * 0.52) * 28, 204 + Math.sin(i * 0.52) * 28]], 4);
    oval(c, '#c8942c', 376, 204, 7, 7);
    c.translate(-8, -24);
  });
  const b = secondLine();
  return {
    tick(t, say) {
      const since = b(t, say), k = since < 0 ? 0 : ease(since / 800);
      rolling = Math.max(0, since);
      officer.setTexture(clive(A, talkFace(t, false, 1).slice(1))).setPosition(14 - 30 * (1 - ease(t / 800)), 68 + Math.sin(t / 900));
      rain.setAlpha(1 - k); bg.setAlpha(k); train.setAlpha(k); gun.setAlpha(k);
      officer.setAlpha(1 - k);
      if (since < 0) zoomTo(A, 1.16 - 0.14 * ease(t / 7000), 130, 130);
      else zoomTo(A, 1 + 0.09 * ease(since / 8000), 200, 160);
    }
  };
}

// ---------------------------------------------------------------- shot 4: Batavia

function official(A, [blink, sway]) {
  return A.bake(`c18_official_${blink}${sway}`, 180, 200, c => {
    const skin = '#f0b490', shade = '#c88464', s = sway ? 2 : 0;
    poly(c, '#243c78', curve([[12, 214], [22, 148], [50, 118], [90, 108], [132, 118], [158, 148], [170, 214]], true));
    onto(c, () => {
      poly(c, '#182a58', [[110, 100], [180, 100], [180, 214], [126, 214]]);
      for (const x of [58, 118]) { stroke(c, '#e0b040', [[x, 114], [x + (x < 90 ? 12 : -12), 214]], 7); for (let y = 132; y < 208; y += 16) oval(c, '#ffe48a', x + (x < 90 ? 1 : -1) * (y - 114) * 0.12, y, 3, 3); }
    });
    head(c, { skin, shade, w: 33, top: 38, chin: 110, jaw: 27, blink, look: 2, iris: '#4a6c8c', lid: true, nose: 10, blush: '#e88868' });
    brows(c, '#9a8878', 0, 0, 3);
    stroke(c, shade, curve([[70, 108], [90, 114], [112, 108]]), 2);
    for (let i = 0; i < 4; i++) oval(c, i % 2 ? '#e8e0d0' : '#fffaf0', 90, 120 + i * 8, 14 - i * 2, 6);
    for (const d of [-1, 1]) for (const [y, r] of [[52, 9], [66, 10], [81, 10]]) { oval(c, '#d8d4d0', 90 + d * 37, y, r, 8); stroke(c, '#fffaf4', [[90 + d * 33, y - 3], [90 + d * 42, y - 1]], 2); stroke(c, '#a8a0a0', [[90 + d * 33, y + 4], [90 + d * 41, y + 3]], 1); }
    blob(c, '#d8d4d0', [[60, 50], [64, 30], [90, 24], [116, 30], [120, 50], [104, 40], [90, 38], [74, 40]]);
    blob(c, '#1c1828', [[58, 40], [62, 16], [90, 10], [118, 16], [122, 40]]);
    blob(c, '#14101e', [[30, 24 + s], [62, 36], [90, 44], [118, 36], [150, 24 - s], [132, 46], [90, 52], [48, 46]]);
    stroke(c, '#e0b040', curve([[32, 24 + s], [62, 36], [90, 43], [118, 36], [148, 24 - s]]), 3);
    oval(c, '#e0b040', 112, 30, 6, 6); oval(c, '#a8741c', 112, 30, 2, 2);
    // a cane with a silver head
    stroke(c, '#3a2014', [[142, 168], [152, 214]], 7); oval(c, '#dce4f0', 141, 162, 9, 9); rect(c, '#ffffff', 137, 157, 3, 3);
    oval(c, '#f6f0e0', 134, 180, 12, 9);
    hand(c, skin, shade, 142, 176, 1.2);
  }, { outline: true });
}

function courtier(A, [blink, sway]) {
  return A.bake(`c18_courtier_${blink}${sway}`, 180, 200, c => {
    const skin = '#c48456', shade = '#9c623c', s = sway ? 2 : 0;
    poly(c, '#5a3426', curve([[22, 214], [32, 146], [58, 118], [90, 110], [124, 118], [148, 146], [158, 214]], true));
    onto(c, () => {
      for (let x = 24; x < 160; x += 9) { rect(c, '#c89048', x, 100, 2, 114); rect(c, '#2c1810', x + 4, 100, 2, 114); }
      poly(c, 'rgba(20,8,16,0.35)', [[108, 100], [180, 100], [180, 214], [122, 214]]);
      poly(c, '#24140e', [[30, 184], [160, 180], [160, 192], [30, 196]]);
    });
    poly(c, skin, [[77, 96], [103, 96], [105, 116], [90, 122], [75, 116]]);
    stroke(c, '#e8b848', [[72, 108], [90, 124], [108, 108]], 5); stroke(c, '#e8b848', [[90, 124], [88, 182]], 2);
    head(c, { skin, shade, lip: '#7a2c24', w: 29, top: 40, chin: 108, jaw: 18, blink, look: -2, iris: '#2c1a10', lid: true });
    brows(c, '#24140e', 0, 0, 3);
    stroke(c, '#24140e', curve([[78, 91], [84, 88], [90, 90], [96, 88], [103, 91]]), 2);
    for (const d of [-1, 1]) blob(c, '#1c100c', [[90 + d * 25, 46], [90 + d * 31, 52], [90 + d * 29, 68], [90 + d * 26, 58]]);
    // the wrapped batik headcloth with its knot
    blob(c, '#3c2418', [[58, 50], [58, 30], [72, 18], [90, 15], [110, 18], [122, 30], [122, 50], [108, 40], [90, 44], [72, 40]]);
    onto(c, () => { for (const [x, y] of [[66, 30], [78, 22], [92, 28], [106, 22], [114, 36], [84, 36], [100, 36], [70, 40]]) { stroke(c, '#d8a858', [[x - 4, y], [x, y - 4], [x + 4, y], [x, y + 4], [x - 4, y]], 1); rect(c, '#f4e4c0', x - 1, y - 1, 2, 2); } });
    stroke(c, '#d8a858', curve([[59, 49], [74, 39], [90, 43], [106, 39], [121, 49]]), 2);
    blob(c, '#4a2c1c', [[118, 40], [134, 34 + s], [140, 46 + s], [128, 52], [120, 50]]);
    // a sealed paper, and the keris hilt behind his hip
    stroke(c, '#c8943c', [[136, 186], [150, 168]], 7); blob(c, '#7a4420', [[146, 172], [150, 152], [162, 146], [166, 154], [156, 158], [156, 176]]);
    blob(c, '#6a3c26', [[30, 158], [58, 160], [84, 184], [68, 200], [36, 192]]);
    poly(c, '#f4ead0', [[62, 156 - s], [104, 150 - s], [110, 190 - s], [68, 196 - s]]);
    for (let i = 0; i < 4; i++) stroke(c, '#8a7460', [[70, 164 - s + i * 6], [100, 160 - s + i * 6]], 1);
    oval(c, '#b02c30', 90, 188 - s, 6, 6);
    hand(c, skin, shade, 72, 188 - s, 1.2);
  }, { outline: true });
}

// A Dutch gable house beside the water.
function gable(c, x, base, w, h, col, kind) {
  const top = base - h;
  const G = kind
    ? curve([[x, top], [x + w * 0.2, top - 4], [x + w * 0.3, top - 24], [x + w * 0.5, top - 33], [x + w * 0.7, top - 24], [x + w * 0.8, top - 4], [x + w, top]])
    : [[x, top], [x, top - 8], [x + w * 0.15, top - 8], [x + w * 0.15, top - 17], [x + w * 0.3, top - 17], [x + w * 0.3, top - 26], [x + w * 0.7, top - 26], [x + w * 0.7, top - 17], [x + w * 0.85, top - 17], [x + w * 0.85, top - 8], [x + w, top - 8], [x + w, top]];
  poly(c, '#a8442c', [[x - 4, top + 3], [x + w * 0.5, top - 24], [x + w + 8, top - 18], [x + w + 4, top + 3]]);
  poly(c, col, [...G, [x + w, base], [x, base]]);
  stroke(c, '#fff4e0', G, 3);
  rect(c, mix(col, '#2c1c3c', 0.25), x + w - 7, top, 7, h);
  oval(c, '#34283c', x + w / 2, top - 11, 4, 5);
  for (let y = top + 6; y < base - 24; y += 22) for (let i = x + 6; i < x + w - 12; i += 14) {
    rect(c, '#fff4e0', i - 1, y - 1, 10, 16); rect(c, '#34506a', i, y, 8, 14); rect(c, '#fff4e0', i + 3.5, y, 1, 14); rect(c, '#fff4e0', i, y + 6, 8, 1);
    rect(c, '#2c6a54', i - 5, y, 4, 14);
  }
  rect(c, '#5a3020', x + w / 2 - 6, base - 19, 12, 19); oval(c, '#5a3020', x + w / 2, base - 19, 6, 4);
}

function palm(c, x, base, h, s, lean) {
  stroke(c, '#7a5434', curve([[x, base], [x + lean * 0.4, base - h * 0.55], [x + lean, base - h]]), 6 * s, 4 * s);
  const tx = x + lean, ty = base - h;
  for (const [dx, dy] of [[-38, 14], [-32, -10], [-8, -22], [22, -18], [40, -2], [34, 20]]) {
    stroke(c, '#1c5c40', curve([[tx, ty], [tx + dx * s * 0.55, ty + dy * s - 9 * s], [tx + dx * s, ty + dy * s + 5 * s]]), 9 * s, 1);
    stroke(c, '#48a058', curve([[tx, ty - 2], [tx + dx * s * 0.55, ty + dy * s - 12 * s], [tx + dx * s, ty + dy * s + 3 * s]]), 3 * s, 1);
  }
}

function batavia(A) {
  layerC(A, 'c18_bat_sky', c => {
    wash(c, ['#2c8cc0', '#70c4d4', '#c4ecdc', '#fff0c8'], 0, 150);
    const white = ['#a8b4d8', '#f0ecf4', '#fffdf4'];
    cloud(c, 210, 56, 1.1, white, 6); cloud(c, 432, 40, 1.3, white, 3); cloud(c, 90, 30, 0.8, white, 14);
    // the volcanoes inland
    poly(c, '#6c8cac', [[190, 150], [262, 92], [276, 98], [290, 90], [372, 150]]);
    poly(c, '#587898', [[282, 94], [290, 90], [372, 150], [318, 150]]);
    poly(c, '#86a4bc', [[318, 150], [396, 108], [414, 112], [480, 150]]);
    cloud(c, 312, 106, 0.6, white, 20);
    wash(c, ['#9cdcd0', '#38a8b4', '#1c7894', '#145a78'], 148, 210);
    const r = rnd(33);
    for (let i = 0; i < 130; i++) { const d = r(); rect(c, d < 0.5 ? '#c8f0e4' : '#146884', r() * W, 151 + d * d * 58, 3 + d * 16, 1); }
  }, {});
  A.live((c, f) => {
    indiaman(c, 256, 156, 0.42, f, 1, DUTCH, false);
    indiaman(c, 340, 164, 0.66, f, 4, DUTCH, true);
    indiaman(c, 442, 176, 0.9, f, 6, DUTCH, false);
    for (let i = 0; i < 3; i++) {       // small native boats
      const x = ((i * 190 + f * (0.5 + i * 0.2)) % 620) - 60, y = 190 + i * 6;
      poly(c, '#6a3c24', [[x, y], [x + 34, y], [x + 27, y + 6], [x + 7, y + 6]]);
      poly(c, i % 2 ? '#e8a840' : '#f4ead4', [[x + 16, y - 24], [x + 30, y - 5], [x + 15, y - 3]]); stroke(c, '#3a2418', [[x + 15, y], [x + 16, y - 25]], 1);
    }
  });
  layerC(A, 'c18_bat_town', c => {
    palm(c, 190, 196, 126, 1, 16);
    gable(c, -12, 196, 56, 104, '#f0dcb4', 0);
    gable(c, 46, 196, 50, 90, '#e8a860', 1);
    gable(c, 98, 196, 46, 98, '#f4ead4', 0);
    gable(c, 146, 196, 40, 66, '#d8786c', 1);
    stroke(c, '#3a2430', [[121, 72], [121, 40]], 2);
    DUTCH.forEach((col, i) => rect(c, col, 123, 41 + i * 5, 26, 5));
    // a Dutch drawbridge over the canal mouth: two posts, the balance beams, chains to the deck
    rect(c, '#8a5a38', 340, 188, 144, 6); rect(c, '#b07c48', 340, 188, 144, 2);
    for (const x of [350, 372, 424, 446, 470]) rect(c, '#5a3424', x, 194, 6, 16);
    for (const [post, tip, tail] of [[372, 396, 358], [428, 404, 442]]) {
      rect(c, '#7a4c30', post - 3, 140, 6, 48);
      stroke(c, '#8a5a38', [[tail, 150], [post, 140], [tip, 132]], 4);
      rect(c, '#5a3424', tail - 5, 148, 10, 8);
      stroke(c, '#3a2430', [[tip, 134], [tip, 188]], 1);
    }
    // the stone quay
    rect(c, '#b88468', -4, 196, 196, 14); rect(c, '#dcae88', -4, 196, 196, 3);
    rect(c, '#a87460', -4, 206, 488, 70); rect(c, '#dca884', -4, 206, 488, 4);
    for (let i = -9; i <= 9; i++) stroke(c, '#845448', [[240 + i * 28, 210], [240 + i * 74, H]], 1);
    for (const y of [217, 229, 248]) rect(c, '#845448', 0, y, W, 1);
    for (const [x, y] of [[20, 224], [458, 226]]) { oval(c, '#5a3424', x, y + 14, 14, 6); rect(c, '#8a5830', x - 14, y - 8, 28, 22); oval(c, '#b07c44', x, y - 8, 14, 5); rect(c, '#c8a050', x - 14, y - 2, 28, 3); rect(c, '#c8a050', x - 14, y + 8, 28, 3); }
  });
  const left = A.image(official(A, [0, 0]), 40, 74);
  const right = A.image(courtier(A, [0, 0]), 262, 76);
  let now = -1;
  const sky = A.live((c, f) => {
    if (now < 0) return;
    const open = ease((now - 150) / 1000);
    if (open <= 0) return;
    rect(c, `rgba(40,16,80,${0.3 * open})`, 0, 0, W, 206);
    riftTear(c, f, 290, 78, open);
    for (let i = 0; i < 12; i++) { const y = 154 + i * 4, w = (24 - i + Math.sin(f / 2 + i) * 7) * open; rect(c, i % 2 ? '#b080f0' : '#f0d8ff', 290 - w / 2 + Math.sin(f / 3 + i * 2) * 5, y, w, 1); }
  });
  const party = heroParty(A, { ground: 219, land: 800 });
  const dust = A.live((c, f) => {
    if (now < 0) return;
    [96, 168, 264, 336].forEach((x, i) => {
      landing(c, (now - (1200 + i * 190)) / 700, x + 40, 220, { cols: ['#6c4448', '#b08078', '#f0d0b0', '#fff0dc'] });
    });
  });
  void sky; void dust; void HERO_FOOT;
  const b = secondLine();
  let shook = false;
  return {
    tick(t, say) {
      const since = b(t, say), k = since < 0 ? 0 : ease(since / 600);
      now = since;
      left.setTexture(official(A, talkFace(t, false, 0).slice(1))).setPosition(40 - 210 * k - 30 * (1 - ease(t / 800)), 74 + Math.sin(t / 900));
      right.setTexture(courtier(A, talkFace(t, false, 2).slice(1))).setPosition(262 + 240 * k + 30 * (1 - ease(t / 800)), 76 + Math.sin(t / 800));
      party.tick(Math.max(0, since));
      if (since < 0) { shook = false; zoomTo(A, 1.02 + 0.09 * ease(t / 8000), 200, 140); }
      else {
        if (!shook && since > 250) { shook = true; A.scene.cameras.main.flash(350, 200, 170, 255); A.scene.cameras.main.shake(600, 0.008); }
        zoomTo(A, 1.12 - 0.12 * ease(since / 3500), 260, 90);
      }
    }
  };
}

// ---------------------------------------------------------------- ending 1: the world of 1914

function elder(A, [blink, sway]) {
  return A.bake(`c18_elder_${blink}${sway}`, 180, 200, c => {
    const skin = '#b4744c', shade = '#8e5434', s = sway ? 2 : 0;
    poly(c, '#2c2c40', curve([[14, 214], [24, 148], [52, 118], [90, 108], [128, 118], [156, 148], [166, 214]], true));
    onto(c, () => { poly(c, '#1e1e30', [[110, 100], [180, 100], [180, 214], [124, 214]]); poly(c, '#f0e8dc', [[68, 110], [90, 180], [112, 110]]); });
    head(c, { skin, shade, lip: '#6a2c28', w: 32, top: 40, chin: 110, jaw: 25, blink, look: 2, iris: '#2c180e', lid: true, nose: 10 });
    brows(c, '#e4dcd4', 0, 1, 3);
    stroke(c, shade, [[74, 46], [90, 44], [106, 46]], 1); stroke(c, shade, [[66, 78], [72, 84]], 1); stroke(c, shade, [[114, 78], [108, 84]], 1);
    // white hair and beard
    blob(c, '#e8e4e0', [[58, 62], [54, 40], [66, 22], [90, 17], [114, 22], [126, 40], [122, 62], [114, 44], [96, 36], [76, 40], [66, 46]]);
    for (let i = 0; i < 6; i++) stroke(c, '#b8b0b4', curve([[64 + i * 10, 40 - (i % 2) * 4], [68 + i * 9, 30], [76 + i * 8, 24]]), 2, 1);
    blob(c, '#ece8e4', [[58, 80], [68, 90], [80, 100], [90, 103], [102, 100], [114, 90], [122, 80], [118, 104], [106, 120], [90, 126], [74, 120], [62, 104]]);
    stroke(c, '#f8f6f2', curve([[76, 92], [83, 88], [90, 90], [97, 88], [105, 92]]), 4);
    for (let i = 0; i < 7; i++) stroke(c, '#b8b0b4', [[70 + i * 6.5, 104 + (i % 2) * 2], [72 + i * 6, 116 + (i % 3) * 2]], 1);
    // the lei
    for (let i = 0; i <= 18; i++) {
      const k = i / 18, x = 48 + k * 84 + (i < 9 ? -1 : 1) * s * 0.5, y = 118 + Math.sin(k * Math.PI) * 58;
      const col = ['#f8b82c', '#f89018', '#ffd84c'][i % 3];
      for (const [dx, dy] of [[0, -5], [5, 0], [0, 5], [-5, 0]]) oval(c, col, x + dx, y + dy, 4, 4);
      oval(c, '#c86410', x, y, 3, 3);
      if (i % 3 === 1) stroke(c, '#2c7a48', [[x, y], [x + (k < 0.5 ? -11 : 11), y + 4]], 5, 1);
    }
    // hands folded on his staff
    stroke(c, '#7a4a28', [[150, 120], [140, 214]], 7); oval(c, '#9a6438', 151, 117, 7, 7);
    blob(c, '#2c2c40', [[120, 166], [152, 158], [160, 186], [132, 198]]);
    oval(c, '#f0e8dc', 142, 172, 9, 8);
    hand(c, skin, shade, 146, 164, 1.2);
  }, { outline: true });
}

function scholar(A, [blink, sway, up]) {
  return A.bake(`c18_scholar_${blink}${sway}${up}`, 180, 200, c => {
    const skin = '#bc7c52', shade = '#965a38';
    poly(c, '#2c3448', curve([[24, 214], [34, 148], [58, 120], [90, 112], [122, 120], [146, 148], [156, 214]], true));
    onto(c, () => { poly(c, '#1c2232', [[108, 100], [180, 100], [180, 214], [122, 214]]); for (let y = 148; y < 210; y += 16) oval(c, '#c8a050', 90, y, 3, 3); stroke(c, '#4c587a', curve([[60, 126], [48, 164], [46, 214]]), 3); });
    poly(c, skin, [[78, 96], [102, 96], [104, 114], [90, 120], [76, 114]]);
    poly(c, '#fbf8f0', [[74, 108], [106, 108], [104, 122], [90, 116], [76, 122]]);
    head(c, { skin, shade, lip: '#7a2c24', w: 27, top: 40, chin: 108, jaw: 16, blink, look: up ? 0 : 2, iris: '#2c180e' });
    brows(c, '#1c100c', 0, up ? 2 : 0, 3);
    stroke(c, '#2c180e', [[81, 90], [90, 89], [99, 90]], 2);
    // neatly parted hair
    blob(c, '#1c1218', [[60, 66], [58, 40], [70, 24], [94, 20], [116, 28], [122, 46], [120, 66], [113, 46], [100, 38], [80, 46], [66, 48]]);
    stroke(c, '#4a3848', curve([[74, 28], [92, 24], [108, 30]]), 3); stroke(c, '#7a5c68', [[78, 40], [74, 25]], 1);
    // round wire spectacles
    for (const x of [76, 105]) { const ring = []; for (let i = 0; i <= 16; i++) { const a = i / 16 * Math.PI * 2; ring.push([x + Math.cos(a) * 11, 69 + Math.sin(a) * 9]); } stroke(c, '#e0c070', ring, 1); rect(c, '#ffffff', x - 7, 63, 3, 2); }
    stroke(c, '#e0c070', [[87, 67], [94, 67]], 1);
    // an open book in his hands
    const d = sway ? 1 : 0;
    poly(c, '#7a2c38', [[34, 176], [90, 188], [146, 172], [150, 204], [90, 218], [30, 208]]);
    poly(c, '#f6eeda', [[38, 170 - d], [90, 186], [88, 210], [36, 198]]); poly(c, '#e8dcc0', [[90, 186], [142, 166 - d], [146, 196], [92, 210]]);
    for (let i = 0; i < 4; i++) { stroke(c, '#8a7460', [[44, 177 + i * 5 - d], [82, 189 + i * 5]], 1); stroke(c, '#8a7460', [[97, 190 + i * 5], [137, 174 + i * 5 - d]], 1); }
    hand(c, skin, shade, 36, 194, 1.2); hand(c, skin, shade, 146, 188, 1.2);
  }, { outline: true });
}

// A steamship with its smoke.
function steamer(c, x, y, s, f, seed, dir, night) {
  const bob = Math.sin(f / 7 + seed) * 1.2 * s;
  const P = pts => pts.map(([a, b]) => [x + a * s * dir, y + b * s + bob]);
  for (const fx of [14, -6]) plume(c, f + fx, x + fx * s * dir, y - 37 * s + bob, { kind: 'funnel', h: 24 * s, r0: Math.max(1, 3.2 * s), r1: Math.max(2.4, 11.5 * s), wind: -92 * s * dir, n: s < 0.5 ? 12 : 16, life: 80, seed: seed + fx, light: night ? [-0.4, -0.9] : [0, 0.9], cols: night ? ['#10162c', '#1e2846', '#384668', '#6878a0'] : ['#2c1c3c', '#4c2c50', '#844e68', '#d8806c'] });
  for (const [mx, top] of [[-34, -48], [34, -44]]) { stroke(c, night ? '#0a0c1c' : '#2c1c30', P([[mx, -8], [mx, top]]), 1); stroke(c, night ? '#0a0c1c' : '#2c1c30', P([[mx - 9, top + 10], [mx + 9, top + 10]]), 1); stroke(c, night ? '#141830' : '#3c2838', P([[mx, top], [mx < 0 ? -48 : 49, -10]]), 1); }
  for (const fx of [-8, 12]) { poly(c, night ? '#7a2c34' : '#b8403c', P([[fx, -14], [fx - 2, -36], [fx + 6, -36], [fx + 8, -14]])); poly(c, '#141020', P([[fx - 2, -36], [fx - 2, -31], [fx + 6, -31], [fx + 6, -36]])); }
  poly(c, night ? '#3c4464' : '#e8d8c4', P([[-24, -18], [28, -18], [28, -9], [-26, -9]]));
  poly(c, night ? '#0e1024' : '#1c1428', P([[-52, -10], [56, -12], [44, 3], [-42, 3]]));
  poly(c, night ? '#4a1c2c' : '#9a2c30', P([[-45, 0], [47, 0], [44, 3], [-42, 3]]));
  for (let i = -22; i <= 24; i += 6) rect(c, '#ffd880', x + i * s * dir, y - 14 * s + bob, Math.max(1, 2 * s), Math.max(1, 2 * s));
  if (night) for (let i = -36; i <= 38; i += 9) rect(c, '#ffd880', x + i * s, y - 6 * s + bob, Math.max(1, 1.6 * s), Math.max(1, 1.6 * s));
  stroke(c, night ? '#6a80b0' : '#ffd8c0', P([[-60, 5], [-20, 3], [20, 6], [62, 3]]), 1);
  for (let i = 0; i < 4; i++) rect(c, night ? '#0a1028' : '#3c2450', x - (40 - i * 7) * s + Math.sin(f / 3 + i + seed) * 3 * s, y + (8 + i * 3) * s, (80 - i * 14) * s, Math.max(1, s));
}

function order(A) {
  layerC(A, 'c18_ord_sky', c => {
    wash(c, ['#38306c', '#8a4c84', '#e07464', '#ffb464', '#ffe09c'], 0, 134);
    const dusk = ['#6a3470', '#c86478', '#ffb888'];
    cloud(c, 76, 40, 1.3, dusk, 2); cloud(c, 260, 70, 0.9, dusk, 8); cloud(c, 420, 34, 1.5, dusk, 13); cloud(c, 370, 104, 0.6, dusk, 18);
    oval(c, '#ffe4a0', 300, 130, 30, 30); oval(c, '#fff6d4', 300, 130, 21, 21);
    wash(c, ['#f89c70', '#a4587c', '#4c3868', '#241c44'], 132, H);
    const r = rnd(40);
    for (let i = 0; i < 230; i++) { const d = r(); rect(c, d < 0.5 ? '#e08478' : '#30285a', r() * W, 135 + d * d * 130, 3 + d * 20, 1); }
    poly(c, '#5c2c58', curve([[360, 134], [400, 112], [430, 120], [462, 96], [490, 104], [490, 134]]));
  }, {});
  const sea = A.live((c, f) => {
    for (let i = 0; i < 15; i++) { const y = 137 + i * 5.6, w = 48 - i * 1.6 + Math.sin(f / 3 + i * 2) * 11; rect(c, i % 2 ? '#ffc870' : '#fff0bc', 300 - w / 2 + Math.sin(f / 4 + i) * 6, y, w, 1); }
    steamer(c, ((200 + f * 0.12) % 620) - 40, 137, 0.34, f, 1, 1);
    steamer(c, 420 - f * 0.14, 141, 0.42, f, 3, -1);
    steamer(c, 250 + f * 0.2, 153, 0.68, f, 5, 1);
    steamer(c, 400 - f * 0.3, 184, 1.15, f, 2, -1);
  });
  layerC(A, 'c18_ord_bluff', c => {
    poly(c, '#2c2040', curve([[-10, 172], [60, 176], [150, 196], [240, 214], [330, 232], [380, 280], [-10, 280]]));
    onto(c, () => { const r = rnd(5); for (let i = 0; i < 180; i++) { const x = r() * 380, y = 180 + r() * 90; stroke(c, i % 2 ? '#5a3c5c' : '#1c1430', [[x, y], [x + 2, y - 5]], 1); } });
    palm(c, 24, 200, 160, 1.3, 22);
    for (let i = 0; i < 26; i++) stroke(c, i % 2 ? '#5a3c5c' : '#3c2850', [[24 + (i - 13) * 0.8, 203], [24 + (i - 13) * 1.7, 192 + (i % 4) * 3]], 2, 1);
  });
  const man = A.image(elder(A, [0, 0]), 30, 74);

  // ---- the schoolroom
  const school = layerC(A, 'c18_school', c => {
    wash(c, ['#8a6c54', '#b89470', '#9a7458'], 0, 190);
    // tall shuttered window, evening outside
    rect(c, '#5a3828', 24, 16, 108, 150); wash(c, ['#2c3470', '#8a5488', '#f09464'], 22, 160, 30, 126);
    rect(c, '#2a1c38', 30, 134, 96, 26); rect(c, '#2a1c38', 56, 78, 22, 60); poly(c, '#2a1c38', [[52, 80], [67, 58], [82, 80]]); oval(c, '#ffe4a0', 67, 94, 7, 7); rect(c, '#2a1c38', 67, 89, 1, 6); rect(c, '#2a1c38', 67, 94, 4, 1);
    for (const x of [4, 130]) { rect(c, '#2c6a5c', x, 16, 22, 150); for (let y = 22; y < 162; y += 7) rect(c, '#1c4a40', x + 2, y, 18, 3); }
    rect(c, '#5a3828', 76, 22, 3, 140); rect(c, '#5a3828', 28, 100, 100, 3);
    // chalkboard with a geometry lesson
    rect(c, '#6a4028', 320, 22, 150, 104); rect(c, '#243c38', 326, 28, 138, 92);
    stroke(c, '#d8e8dc', [[344, 96], [390, 42], [416, 96], [344, 96]], 1); stroke(c, '#d8e8dc', [[390, 42], [390, 96]], 1);
    const ring = []; for (let i = 0; i <= 24; i++) ring.push([434 + Math.cos(i / 24 * 6.283) * 20, 62 + Math.sin(i / 24 * 6.283) * 20]); stroke(c, '#d8e8dc', ring, 1);
    for (const [y, w] of [[104, 60], [112, 44]]) for (let x = 340; x < 340 + w; x += 7) rect(c, '#d8e8dc', x, y, 4, 2);
    // shelves of books
    for (const y of [56, 92]) { rect(c, '#5a3828', 160, y + 24, 140, 5); for (let i = 0; i < 22; i++) rect(c, ['#7a2c38', '#2c4a6a', '#3c6a44', '#c89048'][(i * 3 + y) % 4], 164 + i * 6, y + (i % 3) * 3, 5, 24 - (i % 3) * 3); }
    rect(c, '#6a4434', -4, 188, 488, 90); rect(c, '#8a5c44', -4, 188, 488, 4);
  });
  const mates = layerC(A, 'c18_mates', c => {
    // other students on their benches, further back
    for (const [x, y, coat, cap] of [[116, 160, '#e8dcc8', '#f4f0e4'], [392, 158, '#5a4468', '#1c1218'], [446, 170, '#7a5440', '#b8443c']]) {
      poly(c, coat, curve([[x - 30, y + 60], [x - 24, y + 18], [x, y + 8], [x + 24, y + 18], [x + 30, y + 60]], true));
      oval(c, '#a86c44', x, y - 6, 14, 16); blob(c, '#1c1218', [[x - 15, y - 8], [x - 10, y - 22], [x + 8, y - 24], [x + 16, y - 8], [x + 8, y - 15], [x - 6, y - 14]]);
      if (cap !== '#1c1218') { oval(c, cap, x, y - 20, 15, 8); rect(c, mix(cap, '#2c1c3c', 0.3), x - 14, y - 18, 28, 3); }
      oval(c, '#8a5434', x + 9, y + 1, 4, 10);
      for (const d of [-6, 5]) { rect(c, '#f4e8dc', x + d - 2, y - 5, 5, 3); rect(c, '#2c1a10', x + d, y - 5, 2, 3); rect(c, '#1c1218', x + d - 3, y - 8, 7, 2); }
      stroke(c, '#7a4428', [[x, y - 3], [x + 2, y + 2], [x - 1, y + 3]], 1); stroke(c, '#6a2c24', [[x - 4, y + 7], [x + 4, y + 7]], 1);
      poly(c, '#f4ead4', [[x - 20, y + 36], [x + 20, y + 36], [x + 24, y + 48], [x - 24, y + 48]]);
      rect(c, '#8a5434', x - 40, y + 48, 80, 8); rect(c, '#5a3424', x - 34, y + 56, 6, 30); rect(c, '#5a3424', x + 28, y + 56, 6, 30);
    }
  });
  const youth = A.image(scholar(A, [0, 0, 0]), 208, 72);
  const desk = layerC(A, 'c18_school_desk', c => {
    poly(c, '#a86c40', [[150, 208], [430, 208], [452, 224], [128, 224]]); rect(c, '#7a4828', 128, 224, 324, 50);
    for (const [x, y, w, col] of [[380, 200, 54, '#2c4a6a'], [386, 190, 46, '#7a2c38'], [378, 180, 50, '#3c6a44']]) { rect(c, col, x, y, w, 10); rect(c, '#f4ead4', x + 3, y + 3, w - 6, 3); }
  });
  const lamp = A.live((c, f) => {
    if (school.alpha <= 0) return;
    const s = [0, 1, 0, 0, -1][f % 5];
    oval(c, '#8a5c20', 170, 212, 18, 5); rect(c, '#c8942c', 166, 190, 8, 22); oval(c, '#c8942c', 170, 188, 14, 9);
    blob(c, 'rgba(255,240,190,0.6)', [[162, 182], [160, 164], [164, 146], [176, 146], [180, 164], [178, 182]]);
    blob(c, '#ffb030', [[170 + s, 158], [175, 172], [170, 180], [165, 172]]); oval(c, '#fffbd0', 170, 173, 2, 4);
    for (const [r, al] of [[38, 0.08], [26, 0.1], [16, 0.14]]) oval(c, `rgba(255,216,128,${al})`, 170, 166, r + s, r + s);
    const r = rnd(60);
    for (let i = 0; i < 20; i++) rect(c, '#ffe4a0', 100 + (r() * 160 + Math.sin(f / 9 + i) * 8), 90 + (r() * 110 - f * 0.4 * r() + 11000) % 110, 1, 1);
  });
  void sea;
  const b = secondLine();
  return {
    tick(t, say) {
      const since = b(t, say), k = since < 0 ? 0 : ease(since / 900);
      man.setTexture(elder(A, talkFace(t, false, 1).slice(1))).setPosition(30 - 20 * (1 - ease(t / 900)), 74 + Math.sin(t / 1000));
      school.setAlpha(k); mates.setAlpha(k); desk.setAlpha(k); lamp.setAlpha(k); youth.setAlpha(k);
      const up = since > 2600 ? 1 : 0, [, blink, sway] = talkFace(t, false, 3);
      youth.setTexture(scholar(A, [blink, sway, up])).setPosition(208, 72 + 8 * (1 - ease((since - 2400) / 800)));
      if (since < 0) zoomTo(A, 1.15 - 0.13 * ease(t / 8000), 120, 140);
      else zoomTo(A, 1 + 0.12 * ease(since / 8000), 298, 130);
    }
  };
}

// ---------------------------------------------------------------- ending 2: Honolulu harbor

function honolulu(A) {
  layerC(A, 'c18_hon_sky', c => {
    wash(c, ['#060826', '#10184a', '#24387a', '#58749c'], 0, 154);
    const r = rnd(12);
    for (let i = 0; i < 220; i++) rect(c, r() > 0.8 ? '#fff4d0' : '#8894d8', r() * W, r() * r() * 140, r() > 0.94 ? 2 : 1, 1);
    const night = ['#101844', '#22305c', '#48588a'];
    cloud(c, 52, 96, 1.1, night, 5); cloud(c, 424, 46, 1.2, night, 10);
    oval(c, '#f4f0d0', 62, 40, 17, 17); oval(c, '#fffdf0', 58, 36, 10, 10); oval(c, '#d8d4c0', 68, 44, 4, 3);
  }, {});
  layerC(A, 'c18_hon_land', c => {
    // the green ridges behind the town, then Diamond Head out to the east
    poly(c, '#182450', curve([[-10, 156], [-4, 110], [34, 94], [60, 112], [96, 86], [128, 110], [170, 120], [220, 156]]));
    const head = [[252, 156], [296, 138], [322, 130], [338, 122], [352, 126], [372, 112], [390, 116], [412, 96], [424, 100], [440, 128], [456, 140], [472, 156]];
    poly(c, '#22305e', head);
    onto(c, () => { for (let i = 0; i < 17; i++) stroke(c, i % 2 ? '#18224a' : '#3a4c80', [[318 + i * 8, 122 - Math.max(0, i - 6) * 2.4 + (i % 3) * 3], [308 + i * 9, 156]], 2); stroke(c, '#6a84b4', [[338, 122], [352, 126], [372, 112], [390, 116], [412, 96], [424, 100]], 2); });
    wash(c, ['#38588a', '#182a5c', '#0a1232'], 154, 210);
    const r = rnd(19);
    for (let i = 0; i < 130; i++) { const d = r(); rect(c, d < 0.5 ? '#4c70a4' : '#0c1840', r() * W, 157 + d * d * 52, 3 + d * 18, 1); }
    // the town along the shore, lamps lit
    for (let x = -4; x < 186; x += 21) {
      const h = 11 + (x * 7 + 70) % 11;
      rect(c, '#141c3c', x, 156 - h, 18, h); poly(c, '#0e1430', [[x - 3, 157 - h], [x + 9, 149 - h], [x + 21, 157 - h]]);
      rect(c, '#ffc860', x + 4, 160 - h, 3, 4); rect(c, '#ffc860', x + 11, 160 - h, 3, 4);
      rect(c, '#a8844c', x + 5, 159, 2, 8 + (x & 7));
    }
    rect(c, '#141c3c', 92, 122, 12, 34); poly(c, '#0e1430', [[89, 123], [98, 106], [107, 123]]); oval(c, '#ffe4a0', 98, 130, 3, 3);
  }, {});
  layerC(A, 'c18_hon_wharf', c => {
    rect(c, '#2a2038', -4, 208, 488, 70); rect(c, '#6a5878', -4, 208, 488, 3);
    for (let i = -12; i <= 12; i++) stroke(c, '#171028', [[240 + i * 22, 211], [240 + i * 56, H]], 1);
    for (const y of [220, 240]) rect(c, '#171028', 0, y, W, 1);
    for (const x of [16, 66, 414, 462]) { rect(c, '#3c2c40', x - 5, 196, 11, 18); oval(c, '#5c4860', x, 196, 6, 3); }
    stroke(c, '#8a7460', curve([[16, 200], [40, 212], [66, 200]]), 2); stroke(c, '#8a7460', curve([[414, 200], [438, 212], [462, 200]]), 2);
    for (const [x, base, h, s, lean] of [[20, 210, 146, 1.1, 14], [466, 210, 126, 1, -16]]) {
      stroke(c, '#0c1028', curve([[x, base], [x + lean * 0.4, base - h * 0.55], [x + lean, base - h]]), 7 * s, 4 * s);
      for (const [dx, dy] of [[-40, 16], [-32, -10], [-6, -22], [24, -17], [42, 0], [32, 22]]) stroke(c, '#0c1028', curve([[x + lean, base - h], [x + lean + dx * s * 0.55, base - h + dy * s - 10], [x + lean + dx * s, base - h + dy * s + 5]]), 9 * s, 1);
    }
  });
  let now = 0;
  A.live((c, f) => {
    for (let i = 0; i < 10; i++) { const y = 158 + i * 5, w = 16 - i + Math.sin(f / 3 + i * 2) * 6; rect(c, '#c8d0e8', 62 - w / 2 + Math.sin(f / 4 + i) * 4, y, Math.max(1, w), 1); }
    const open = 1 - ease((now - 1100) / 1600);
    if (open > 0.02) for (let i = 0; i < 11; i++) { const y = 158 + i * 5, w = (50 - i * 3 + Math.sin(f / 2 + i) * 10) * open; rect(c, i % 2 ? '#b080f0' : '#f0d8ff', 240 - w / 2 + Math.sin(f / 3 + i * 2) * 5, y, Math.max(1, w), 1); }
    steamer(c, 196 + f * 0.36, 168, 0.56, f, 2, 1, true);
    steamer(c, 372 + f * 0.24, 181, 0.78, f, 6, 1, true);
    steamer(c, 60 + f * 0.3, 192, 0.9, f, 4, 1, true);
    riftTear(c, f, 240, 74, open);
    const k = (now - 2600) / 1400;       // the burst it leaves
    if (k > 0 && k < 1) for (let i = 0; i < 34; i++) {
      const a = i * 2.4, R = 8 + k * (60 + (i * 37) % 120), s = (1 - k) * (2 + (i % 3) * 2);
      const x = 240 + Math.cos(a) * R * 1.3, y = 74 + Math.sin(a) * R * 0.8 + k * k * 30;
      poly(c, i % 3 ? '#c8a8ff' : '#fff4c0', [[x, y - s], [x + s * 0.7, y], [x, y + s], [x - s * 0.7, y]]);
    }
  });
  const party = heroParty(A, { light: '#c8e0ff', ground: 219 });
  let burst = false;
  return {
    tick(t) {
      now = t;
      party.tick(t);
      if (!burst && t > 2600) { burst = true; A.scene.cameras.main.flash(420, 201, 184, 255); A.scene.cameras.main.shake(500, 0.008); }
      zoomTo(A, 1 + 0.13 * ease(t / 7000), 240, 110);
    }
  };
}

// ---------------------------------------------------------------- the opening over Blender worlds (tools/blender_cutscene/rift/ch18.py)
// The drawn shots above stay as the backup when a picture sheet does not load.

const slide = (from, to, k) => Math.round(from + (to - from) * k);

function isandlwanaFilm(A) {
  const zulu = reel(A, 'c18_zulu'), london = reel(A, 'c18_london'), cam = A.scene.cameras.main;
  const man = A.image(induna(A, [0, 0]), -2, 74).setTint(0xf0d8c0, 0xfff4e0, 0xc8a898, 0xf0d4b8);      // high sun on his right
  const gent = A.image(reader(A, [0]), 284, 61).setTint(0xffe0b8, 0xc8a0a0, 0xe8b898, 0x906c80);        // the lamp on his left
  london.setVisible(false); gent.setVisible(false);
  let since = 0;
  return {
    tick(t, say) {
      if (say.line > 0 && !since) { since = t || 1; zulu.setVisible(false); man.setVisible(false); london.setVisible(true); gent.setVisible(true); cam.flash(260, 255, 236, 200); }
      if (since) {
        const u = t - since;
        london.show(beatOf(u));
        gent.setTexture(reader(A, [talkFace(t, false, 3)[1]])).setPosition(slide(390, 284, ease(u / 1100)), Math.round(61 + Math.sin(t / 800)));
        return;
      }
      zulu.show(beatOf(t));
      man.setTexture(induna(A, talkFace(t, false, 1).slice(1))).setPosition(slide(-170, -2, ease((t - 1100) / 700)), Math.round(74 + Math.sin(t / 900)));      // he comes into view as the camera climbs the hill
    }
  };
}

function companiesFilm(A) {
  const ships = reel(A, 'c18_tradenear'), world = reel(A, 'c18_trade').setVisible(false), CUT = 2500;      // the ships first, then the room they fill
  const man = A.image(merchant(A, [0, 0]), 10, 72).setTint(0xd8a8a0, 0xffd0a8, 0xa07888, 0xe0a890);      // dawn through the arches
  const guest = A.image(envoy(A, [0, 0, 0]), 490, 74).setTint(0xffd8b0, 0xd0a0a0, 0xe8b498, 0x987088);
  const b = secondLine();
  return {
    tick(t, say) {
      const since = b(t, say);
      const room = t >= CUT || since >= 0;
      ships.setVisible(!room).show(beatOf(t)); world.setVisible(room).show(beatOf(t)); man.setVisible(room);
      man.setTexture(merchant(A, talkFace(t, false, 0).slice(1))).setPosition(slide(-180, 10, since >= 0 ? 1 : ease((t - CUT - 300) / 800)), Math.round(72 + Math.sin(t / 900)));      
      guest.setTexture(envoy(A, talkFace(t, say.talking && since >= 0, 2))).setPosition(since < 0 ? 490 : slide(490, 300, ease(since / 1000)), Math.round(74 + Math.sin(t / 750)));
    }
  };
}

function plasseyFilm(A) {
  const line = reel(A, 'c18_plasseynear'), field = reel(A, 'c18_plassey').setVisible(false), wheels = reel(A, 'c18_railsnear').setVisible(false), rails = reel(A, 'c18_rails'), CUT = 2500, cam = A.scene.cameras.main;
  const officer = A.image(clive(A, [0, 0]), -16, 80).setTint(0xb8c0d4, 0xffe8c0, 0x8c94b0, 0xd8b8a0);      // storm light, a gap of sun ahead of him
  const rain = A.live((c, f) => {
    const r = rnd(51);
    for (let i = 0; i < 70; i++) {
      const x = (r() * 560 - f * 9 + 56000) % 560 - 40, y = (r() * 300 + f * (19 + (i % 3) * 5)) % 300 - 20;
      stroke(c, i % 3 ? '#8ca0b4' : '#c0d0dc', [[x, y], [x - 4, y + 9 + (i % 3) * 3]], 1);
    }
  });
  rain.setAlpha(0.55); rails.setVisible(false);
  let since = 0;
  return {
    tick(t, say) {
      if (say.line > 0 && !since) { since = t || 1; line.setVisible(false); field.setVisible(false); officer.setVisible(false); rain.setVisible(false); cam.flash(260, 255, 190, 130); }
      if (since) { const u = t - since, wide = u >= CUT; wheels.setVisible(!wide).show(beatOf(u)); rails.setVisible(wide).show(beatOf(u)); return; }
      line.setVisible(t < CUT).show(beatOf(t)); field.setVisible(t >= CUT).show(beatOf(t)); officer.setVisible(t >= CUT);
      officer.setTexture(clive(A, talkFace(t, false, 1).slice(1))).setPosition(slide(-190, -16, ease((t - CUT - 200) / 800)), Math.round(80 + Math.sin(t / 900)));
    }
  };
}

function bataviaFilm(A) {
  const town = reel(A, 'c18_batavia');
  const left = A.image(official(A, [0, 0]), -8, 78).setTint(0xe0d4dc, 0xfff4dc, 0xb0a8c0, 0xe8d0c0);      // sun over the harbor behind them
  const right = A.image(courtier(A, [0, 0]), 312, 80).setTint(0xfff0d4, 0xd8c8d0, 0xe8ccb8, 0xa898b0);
  const rift = riftOver(A, 'c18_batrift', 0xd0bcf0);
  rift.back.setVisible(false);
  let since = 0, enter = 0;
  return {
    tick(t, say) {
      if (!enter && (say.talking || t > 4000)) enter = t;      // they come in once the caption box is up, which hides their hands
      if (say.line > 0 && !since) { since = t || 1; town.setVisible(false); left.setVisible(false); right.setVisible(false); }
      if (since) { rift.tick(t - since); return; }
      town.show(beatOf(t));
      const k = enter ? ease((t - enter) / 900) : 0;
      left.setTexture(official(A, talkFace(t, false, 0).slice(1))).setPosition(slide(-190, -8, k), Math.round(78 + Math.sin(t / 900)));
      right.setTexture(courtier(A, talkFace(t, false, 2).slice(1))).setPosition(slide(490, 312, k), Math.round(80 + Math.sin(t / 800)));
    }
  };
}

export default {
  isandlwana: withReels(['c18_zulu', 'c18_london'], isandlwanaFilm, isandlwana),
  companies: withReels(['c18_tradenear', 'c18_trade'], companiesFilm, companies),
  plassey: withReels(['c18_plasseynear', 'c18_plassey', 'c18_railsnear', 'c18_rails'], plasseyFilm, plassey),
  batavia: withReels(['c18_batavia', 'c18_batrift', 'c16_sparks'], bataviaFilm, batavia),
  order, honolulu
};

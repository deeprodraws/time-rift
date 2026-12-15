// The people of the Constantinople shot (ch2city.js): three on the quay, built
// from the heroes' parts, and a silk merchant close up. Original art in code.

import { W, H } from '../config.js';
import { rect, poly, oval, blob, curve, stroke, onto, outline, mix } from '../core/anime.js';
import { INK, eyes } from './kit.js';
import { HERO_W, HERO_H, HERO_FRAMES, part, cloth, leg, torso, arm, face, neck, rim } from './heroes.js';

// Paint a group on its own sheet, put one dark line round it, lay it down.
export function layer(c, paint, line = INK, w = W, h = H) {
  const k = document.createElement('canvas'); k.width = w; k.height = h;
  const g = k.getContext('2d', { willReadFrequently: true });
  paint(g);
  if (line) outline(g, w, h, line);
  c.drawImage(k, 0, 0);
}

// ---------------------------------------------------------------- on the quay

// A hand with fingers for the hero-sized people, drawn over the end of arm().
// (x, y) is the middle of the palm in the 96 x 120 picture, dir the way the fingers face.
//   grip: knuckles up, fingers curled over an edge, a handle or a shaft
//   open: palm up, thumb behind, fingertips curling up in front of what it carries
//   hang: relaxed at the side
// s skin, l light, d the line between fingers
const HANDS = {
  grip: ['.ssss...', 'sllllss.', 'ssssslss', 'tssdsdsd', 'ttsdsdsd', '.tsdsdsd', '..s.s.s.'],
  open: ['...........ls', '.tt.......lsd', '.stt.....lsds', 'ssstt.lllsdsd', 'sssssssssdsd.', '.sssssssdsd..', '..sssssss....'],
  hang: ['.ssss.', 'slllss', 'slsssst', 'ssssst', 'sdsdst', 'sdsds.', 'sdsds.', '.dsd..']
};
export function hand(c, x, y, dir, pose, skin) {
  const map = HANDS[pose], w = Math.max(...map.map(r => r.length)), tone = { s: skin, l: mix(skin, '#fff0d8', 0.35), d: mix(skin, '#5c2c30', 0.45), t: mix(skin, '#fff0d8', 0.15) };
  part(c, p => map.forEach((row, j) => [...row].forEach((ch, i) => { if (tone[ch]) rect(p, tone[ch], dir > 0 ? x - (w >> 1) + i : x + (w >> 1) - i, y - (map.length >> 1) + j); })));
}

const P = (dir, pts) => pts.map(([a, b]) => [48 + dir * a, b]);
const smile = (c, dir, lip) => stroke(c, lip, P(dir, [[9, 36], [11, 37], [14, 35]]), 1);
const cut = (p, pts) => { p.globalCompositeOperation = 'destination-out'; poly(p, '#000', pts); p.globalCompositeOperation = 'source-over'; };

const PEOPLE = {
  // sells silk: green wool tunic with woven bands, a felt cap, a short cloak
  seller(c, dir, ph) {
    const wind = dir * 2;
    arm(c, -dir, '#1c5448', '#3c8468', '#e0a880', [12, 68], [17, 61], '#f4d060');
    leg(c, dir, -dir * 5, -dir * 6, -dir * 8, '#7c3440', '#a85054', '#402430', '#c8985c');
    leg(c, dir, dir * 5, dir * 7, dir * 9, '#8c3c44', '#b85c58', '#4c2c34', '#c8985c');
    torso(c, '#2c7460', '#1c5448', dir);
    part(c, p => cloth(p, { y0: 66, y1: 94, w0: 11, w1: 16, wind, phase: ph, base: '#2c7460', dark: '#1c5448', light: '#58a080', hem: '#c83c40', trim: '#f4d060' }));
    part(c, p => { rect(p, '#8c5030', 37, 66, 22, 4); rect(p, '#b87848', 37, 66, 22, 1); rect(p, '#f4d060', 46, 66, 4, 4); });
    for (let y = 46; y < 65; y += 4) { rect(c, '#f4d060', 48 + dir * 3 - 1, y, 3, 3); rect(c, '#c83c40', 48 + dir * 3, y + 1, 1, 1); }
    part(c, p => {       // short cloak pinned at the shoulder, hanging behind
      cloth(p, { y0: 43, y1: 78, w0: 13, w1: 16, wind: -dir * 5, phase: ph + 1, base: '#34507c', dark: '#243860', light: '#5878a8', hem: '#f4d060', folds: 3 });
      cut(p, P(dir, [[2, 47], [30, 44], [40, 90], [-6, 90]]));
    });
    part(c, p => oval(p, '#f4d060', 48 + dir * 5, 47, 2.5, 2.5));
    neck(c, '#d09468', '#a06c48');
    face(c, dir, { skin: '#e4ac80', shade: '#b87c58', iris: '#3c6c50', brow: '#5c3018' });
    part(c, p => {       // brown hair and a close beard
      blob(p, '#6c3c20', P(dir, [[-13, 36], [-14, 22], [-8, 14], [2, 16], [0, 26], [-5, 28], [-6, 38], [-10, 40]]));
      blob(p, '#6c3c20', P(dir, [[-6, 30], [-1, 33], [4, 36], [8, 38], [13, 38], [12, 42], [8, 46], [1, 43], [-5, 37]]));
      onto(p, () => { for (const a of [0, 4, 8]) stroke(p, '#9c6034', P(dir, [[a, 38], [a + 1, 43]]), 1); stroke(p, '#9c6034', P(dir, [[-11, 20], [-11, 32]]), 1); });
    });
    stroke(c, '#6c3c20', P(dir, [[7, 35], [11, 34], [14, 35]]), 1);
    stroke(c, '#a03c3c', P(dir, [[10, 36], [13, 36]]), 1);
    part(c, p => {       // felt cap with a soft folded crown
      blob(p, '#34507c', P(dir, [[-14, 21], [-13, 10], [-4, 3], [8, 4], [14, 11], [14, 19], [0, 18]]));
      onto(p, () => {
        poly(p, '#243860', P(dir, [[-18, 0], [-8, 6], [-7, 22], [-18, 24]]));
        stroke(p, '#6c8cb8', P(dir, [[-2, 7], [6, 7], [11, 12]]), 2, 1);
        stroke(p, '#f4d060', curve(P(dir, [[-15, 20], [0, 17], [15, 19]])), 3);
        for (let i = -12; i < 14; i += 4) rect(p, '#c83c40', 48 + dir * i, 18, 1, 1);
      });
    });
    part(c, p => {       // the silk, laid over both hands and falling in folds
      const sway = Math.sin(ph) * 1.2, x = 48 + dir * 23;
      poly(p, '#f0b83c', [[x - 13, 60], [x - 4, 57], [x + 7, 57], [x + 14, 60], [x + 13 + sway, 84], [x + 7 + sway, 88], [x + 1 + sway, 85], [x - 5 + sway, 89], [x - 12 + sway, 85]]);
      onto(p, () => {
        for (const [a, col, w] of [[-9, '#c07c24', 3], [-5, '#ffe48c', 1], [1, '#c07c24', 3], [5, '#ffe48c', 2], [10, '#c07c24', 2]]) stroke(p, col, curve([[x + a * 0.8, 61], [x + a, 72], [x + a + sway, 90]]), w);
        for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) rect(p, '#b83848', x - 10 + i * 7 + (j % 2) * 3, 66 + j * 6, 2, 2);
        stroke(p, '#fff4c0', [[x - 13, 61], [x + 14, 61]], 1); stroke(p, '#b83848', [[x - 12 + sway, 83], [x + 14 + sway, 83]], 2);
      });
    });
    arm(c, dir, '#2c7460', '#58a080', '#e4ac80', [23, 60], [19, 53], '#f4d060');
    hand(c, 48 + dir * 24, 61, dir, 'grip', '#e4ac80');
  },

  // buys it: a trader from the Islamic lands in an ochre coat and turban, paying in silver
  buyer(c, dir, ph) {
    const wind = dir * 2;
    arm(c, -dir, '#8c4428', '#c87040', '#b07850', [17, 74], [19, 61], '#f4e0a8');
    hand(c, 48 - dir * 17, 76, dir, 'hang', '#b07850');
    leg(c, dir, -dir * 4, -dir * 5, -dir * 7, '#e0d0b8', '#fff4dc', '#6c3830', '#a85840');
    leg(c, dir, dir * 4, dir * 6, dir * 8, '#e0d0b8', '#fff4dc', '#7c4434', '#a85840');
    part(c, p => cloth(p, { y0: 45, y1: 102, w0: 12, w1: 16, waist: 3, wind, phase: ph, base: '#f0e0c0', dark: '#c8ac90', light: '#fff8e4', hem: '#3c6ca0', trim: '#3c6ca0' }));
    part(c, p => {       // open coat over the white robe
      cloth(p, { y0: 43, y1: 97, w0: 13, w1: 19, waist: 2, wind, phase: ph + 0.6, base: '#c8603c', dark: '#943c30', light: '#f09058', hem: '#f4d060', folds: 4 });
      cut(p, P(dir, [[2, 46], [8, 46], [13, 102], [1, 102]]));
    });
    part(c, p => { rect(p, '#34507c', 37, 64, 22, 5); rect(p, '#5878a8', 37, 64, 22, 1); poly(p, '#34507c', P(dir, [[-6, 68], [-2, 68], [-3, 83], [-8, 82]])); onto(p, () => rect(p, '#f4d060', 48 - dir * 6 - 4, 79, 9, 1)); });
    neck(c, '#a06c44', '#7c4c30');
    face(c, dir, { skin: '#b87c50', shade: '#8c5838', iris: '#3a2010', brow: '#1c1014', lip: '#8c3834' });
    part(c, p => {       // black beard, trimmed square
      blob(p, '#2c1c24', P(dir, [[-6, 27], [-3, 32], [2, 36], [7, 38], [14, 38], [14, 43], [10, 50], [2, 49], [-5, 39]]));
      onto(p, () => { for (const a of [0, 4, 8]) stroke(p, '#5c4450', P(dir, [[a, 40], [a + 2, 47]]), 1); });
    });
    stroke(c, '#2c1c24', P(dir, [[7, 35], [11, 34], [15, 35]]), 1);
    stroke(c, '#a84840', P(dir, [[10, 36], [13, 36]]), 1);
    part(c, p => {       // wound turban, its end falling behind
      poly(p, '#e0d4c8', P(dir, [[-9, 16], [-14, 18], [-17, 38], [-12, 41], [-8, 24]]));
      blob(p, '#f8f0dc', P(dir, [[-15, 19], [-15, 10], [-7, 3], [6, 2], [15, 8], [16, 17], [8, 18], [-2, 18]]));
      onto(p, () => {
        poly(p, '#ccbcbc', P(dir, [[-18, 0], [-9, 6], [-8, 22], [-18, 24]]));
        for (const [a, d] of [[6, 13], [2, 9], [-2, 5]]) stroke(p, '#b4a0a8', curve(P(dir, [[-14, a + 8], [2, d], [15, a + 6]])), 1);
        stroke(p, '#3c6ca0', curve(P(dir, [[-15, 19], [1, 16], [16, 17]])), 2);
      });
    });
    part(c, p => oval(p, '#c83c40', 48 + dir * 9, 10, 2, 2));
    arm(c, dir, '#c8603c', '#f09058', '#b87c50', [21, 68], [19, 59], '#f4d060');
    const x = 48 + dir * 27, w = Math.max(1, Math.abs(Math.cos(ph / 2)) * 3);
    part(c, p => {       // an open purse of silver on the palm
      blob(p, '#7c4830', [[x - 6, 56], [x + 6, 56], [x + 7, 64], [x, 68], [x - 7, 64]]);
      onto(p, () => { rect(p, '#b87848', x - 4, 60, 2, 5); rect(p, '#e8ecf4', x - 5, 56, 10, 2); rect(p, '#f4d060', x - 6, 59, 12, 1); });
    });
    hand(c, 48 + dir * 27, 67, dir, 'open', '#b87c50');
    part(c, p => { oval(p, '#dce6f4', x, 48 - Math.sin(ph / 2) * 5, w, 3); rect(p, '#ffffff', x - 1, 46 - Math.sin(ph / 2) * 5, 1, 2); });   // a coin tossed and caught
  },

  // a townswoman in a blue mantle, a basket of fruit on her arm
  woman(c, dir, ph) {
    const wind = dir * 3;
    arm(c, -dir, '#6c3458', '#9c5078', '#e8b48c', [15, 76], [17, 62], '#f4d060');
    leg(c, dir, dir * 3, dir * 4, dir * 5, '#6c3458', '#9c5078', '#4c2838', '#c83c40');
    part(c, p => cloth(p, { y0: 45, y1: 107, w0: 10, w1: 16, waist: 4, wind, phase: ph, base: '#a84868', dark: '#743050', light: '#d87888', hem: '#f4d060', trim: '#f8ecd0', folds: 4 }));
    part(c, p => { rect(p, '#f4d060', 40, 63, 17, 3); rect(p, '#c8922c', 40, 65, 17, 1); });
    part(c, p => {       // the mantle falls behind her
      cloth(p, { y0: 43, y1: 92, w0: 13, w1: 16, wind: -dir * 4, phase: ph + 1, base: '#3c5c94', dark: '#283c70', light: '#6c90c4', hem: '#f4d060', folds: 3 });
      cut(p, P(dir, [[0, 46], [24, 43], [34, 98], [-8, 98]]));
    });
    neck(c, '#e0a47c', '#b07850');
    for (let i = 0; i < 6; i++) rect(c, i % 2 ? '#58b0a0' : '#fff0d8', 42 + i * 2, 44 + Math.round(Math.sin(i / 5 * Math.PI) * 3), 2, 2);
    face(c, dir, { skin: '#f0bc94', shade: '#c88c6c', iris: '#4c6c9c', brow: '#4c2818', lip: '#c04850', lash: true });
    part(c, p => blob(p, '#5c3424', P(dir, [[-10, 30], [-11, 16], [2, 11], [11, 14], [13, 20], [7, 18], [2, 21], [-1, 28], [-6, 34]])));
    smile(c, dir, '#b03c4c');
    part(c, p => {       // and over her hair
      blob(p, '#3c5c94', P(dir, [[-14, 48], [-16, 24], [-10, 10], [2, 6], [10, 10], [12, 15], [5, 14], [-2, 19], [-5, 30], [-3, 42], [-8, 50]]));
      onto(p, () => {
        poly(p, '#283c70', P(dir, [[-20, 6], [-11, 16], [-11, 52], [-20, 52]]));
        stroke(p, '#6c90c4', curve(P(dir, [[-9, 14], [1, 9], [9, 12]])), 2, 1);
        stroke(p, '#f4d060', curve(P(dir, [[12, 15], [4, 14], [-2, 20], [-5, 31], [-3, 42]])), 1);
      });
    });
    part(c, p => {       // basket
      const x = 48 + dir * 17;
      stroke(p, '#9c6838', curve([[x - 9, 73], [x, 59], [x + 9, 73]]), 2);
      for (let i = 0; i < 8; i++) { oval(p, i % 3 ? '#f09038' : '#c83c40', x - 8 + i * 2.3, 71 - (i % 2) * 3, 3, 3); rect(p, '#ffd090', x - 9 + i * 2.3, 69 - (i % 2) * 3, 1, 1); }
      poly(p, '#c89454', [[x - 11, 73], [x + 11, 73], [x + 8, 86], [x - 8, 86]]);
      onto(p, () => { for (let y = 75; y < 86; y += 3) for (let i = -11; i < 11; i += 4) { rect(p, '#8c5a2c', x + i + (y % 2) * 2, y, 2, 1); rect(p, '#f0c478', x + i + (y % 2) * 2, y + 1, 2, 1); } rect(p, '#8c5a2c', x - 12, 73, 24, 2); });
    });
    arm(c, dir, '#a84868', '#d87888', '#f0bc94', [16, 60], [17, 55], '#f4d060');
    hand(c, 48 + dir * 17, 61, dir, 'grip', '#f0bc94');
  }
};

export const person = (A, who, dir, fr) => A.bake(`c2city_${who}${dir}_${fr}`, HERO_W, HERO_H, c => {
  PEOPLE[who](c, dir, fr / HERO_FRAMES * Math.PI * 2); rim(c, -1, '#ffd098');
});

// ---------------------------------------------------------------- the merchant, close up (painted facing right, then flipped)

const BW = 184, BH = 228;
function paintMerchant(c, blink, sway) {
  const skin = '#d8a078', shade = '#b07850', dark = '#8c5840', light = '#f4c498', hair = '#2c1814', gold = '#f4d060';
  const sheet = (paint, line) => layer(c, paint, line, BW, BH);
  sheet(g => {           // robe of purple silk, woven with gold roundels
    poly(g, '#70408c', curve([[2, 220], [10, 160], [36, 128], [74, 114], [112, 114], [146, 126], [172, 158], [180, 220]], true));
    onto(g, () => {
      for (let y = 138, j = 0; y < 220; y += 17, j++) for (let x = 12 + (j % 2) * 11; x < 180; x += 22) { oval(g, '#c89848', x, y, 6, 6); oval(g, '#54306c', x, y, 4, 4); rect(g, gold, x - 1, y - 3, 2, 6); rect(g, gold, x - 3, y - 1, 6, 2); }
      g.globalAlpha = 0.5; poly(g, '#2c1848', [[0, 130], [34, 124], [26, 170], [30, 220], [0, 220]]); poly(g, '#2c1848', [[64, 112], [78, 112], [66, 160], [72, 220], [56, 220]]); g.globalAlpha = 1;
      stroke(g, '#a070b8', curve([[128, 122], [150, 146], [158, 200]]), 3, 1); stroke(g, '#a070b8', curve([[46, 128], [40, 160], [46, 210]]), 2, 1);
    });
    // a jewelled collar, a full ring whose back passes behind the neck
    const ring = k => Array.from({ length: 41 }, (_, i) => { const n = i / 40 * Math.PI * 2; return [97 + Math.cos(n) * (32 + k), 121 + Math.sin(n) * (18 + k)]; });
    stroke(g, '#a87020', ring(0), 13); stroke(g, gold, ring(0), 9); stroke(g, '#fff0a8', ring(-3), 1);
    for (let i = 0; i < 9; i++) { const n = (0.02 + i * 0.12) * Math.PI, x = 97 + Math.cos(n) * 32, y = 121 + Math.sin(n) * 18; oval(g, i % 2 ? '#fff8ec' : ['#c83048', '#2c9c84'][i / 2 % 2], x, y, 3, 3); rect(g, '#ffffff', x - 1, y - 2, 1, 1); }
  });
  poly(c, shade, [[76, 92], [112, 92], [114, 120], [96, 132], [74, 120]]);              // neck, in the shadow of the beard
  poly(c, dark, [[76, 98], [112, 98], [112, 112], [96, 120], [75, 110]]);
  sheet(g => {           // ear and ring
    oval(g, '#c88c64', 62, 76, 7, 10); oval(g, shade, 63, 77, 4, 6); stroke(g, light, curve([[57, 70], [60, 66], [66, 68]]), 1);
    oval(g, gold, 61, 89, 3, 4); oval(g, dark, 61, 89, 1.4, 2);
  });
  sheet(g => {           // the head, with the nose breaking its outline
    poly(g, skin, curve([[64, 56], [74, 42], [108, 42], [121, 52], [121, 64], [124, 78], [121, 98], [108, 112], [92, 112], [76, 100], [66, 82]], true));
    poly(g, skin, curve([[112, 60], [119, 62], [125, 72], [131, 83], [127, 88], [114, 88], [108, 80]], true));
    onto(g, () => {
      poly(g, shade, [[60, 40], [80, 40], [76, 60], [80, 76], [74, 92], [80, 112], [60, 112]]);      // away from the sun
      for (let y = 44; y < 100; y += 2) rect(g, shade, y < 60 ? 78 : y < 76 ? 77 : 76, y, 3, 1);
      poly(g, light, [[96, 46], [118, 48], [121, 56], [108, 58], [98, 55]]);                         // brow
      oval(g, '#e4b088', 92, 81, 8, 4);                                                              // cheekbone
      g.globalAlpha = 0.16; oval(g, '#e06058', 90, 87, 8, 4); g.globalAlpha = 1;
      stroke(g, light, [[116, 64], [122, 74], [128, 83]], 3, 2);                                     // ridge of the nose, in the sun
      stroke(g, shade, curve([[106, 62], [108, 72], [106, 82], [109, 87]]), 2, 1);                   // its shadowed side
      poly(g, shade, [[108, 86], [128, 86], [124, 90], [110, 90]]); rect(g, dark, 117, 86, 5, 2);
      rect(g, shade, 84, 61, 14, 2); rect(g, shade, 110, 61, 9, 2);                                  // sockets
    });
  });
  eyes(c, 91, 115, 69, blink, { look: 2, iris: '#5c3818' });
  stroke(c, hair, curve([[78, 62], [85, 57], [93, 57], [101, 61]]), 4, 2); stroke(c, hair, curve([[108, 60], [114, 56], [121, 59]]), 4, 2);
  sheet(g => {           // the beard: cheeks, jaw and chin, combed forward to a soft point
    blob(g, hair, [[64, 64], [70, 66], [74, 80], [80, 91], [90, 97], [98, 94], [108, 92], [118, 92], [125, 90], [127, 100], [124, 113], [114, 125], [102, 128], [88, 121], [75, 108], [67, 90]]);
    onto(g, () => {
      for (let i = 0; i < 15; i++) {
        const x = 70 + i * 3.8, top = 84 + Math.min(12, i * 2.2);
        stroke(g, i % 3 === 0 ? '#140a0c' : i > 9 ? '#8c5840' : '#543026', curve([[x, top + 4], [x + 4, top + 15], [x + 9 - i * 0.3, top + 30]]), 1);
      }
      stroke(g, '#a86c48', curve([[125, 94], [124, 108], [114, 122]]), 2, 1);
    });
  });
  oval(c, '#b85c4c', 110, 102, 8, 3); rect(c, '#5c2024', 103, 101, 15, 1); rect(c, '#e09080', 107, 103, 7, 1);   // lips, with a small smile
  rect(c, '#5c2024', 101, 100, 2, 1); rect(c, '#5c2024', 118, 100, 2, 1);
  sheet(g => {           // moustache, swept out from under the nose
    blob(g, '#3a2018', [[92, 101], [94, 96], [103, 91], [116, 90], [124, 91], [129, 96], [122, 99], [114, 97], [104, 100], [96, 104]]);
    onto(g, () => stroke(g, '#8c5840', curve([[96, 99], [104, 94], [114, 93], [124, 94]]), 1));
  }, null);
  sheet(g => {           // cap of crimson felt, a brocade band, a jewel
    blob(g, '#b02840', [[58, 56], [59, 32], [74, 13], [98, 7], [118, 15], [127, 34], [126, 54], [94, 46]]);
    onto(g, () => {
      poly(g, '#741830', [[50, 4], [84, 6], [70, 24], [68, 60], [50, 62]]);
      for (let y = 10; y < 56; y += 2) rect(g, '#741830', 69 + (y < 26 ? (26 - y) * 0.7 : 0), y, 3, 1);
      poly(g, '#dc5860', [[104, 10], [118, 16], [126, 36], [124, 44], [116, 40], [112, 22]]);
      stroke(g, '#8c2038', curve([[84, 10], [80, 26], [82, 44]]), 1); stroke(g, '#8c2038', curve([[102, 10], [104, 26], [103, 44]]), 1);
    });
    const band = curve([[57, 55], [74, 48], [94, 45], [112, 47], [127, 54]]);
    stroke(g, '#a87020', band, 10); stroke(g, gold, band, 8);
    band.forEach(([x, y], i) => { if (i % 4 === 2) { rect(g, '#b02840', x - 1, y - 1, 3, 3); rect(g, '#fff0a8', x - 1, y - 4, 2, 1); } });
    oval(g, '#a87020', 108, 45, 6, 7); oval(g, '#1c8c74', 108, 45, 4, 5); rect(g, '#b0ffe0', 106, 42, 2, 2);
  });
  const tip = sway ? 2 : 0;
  sheet(g => {           // cord and tassel
    stroke(g, gold, curve([[60, 50], [50, 58], [47 - tip, 78]]), 2);
    rect(g, gold, 44 - tip, 77, 7, 4); poly(g, '#c83c58', [[44 - tip, 81], [51 - tip, 81], [53 - tip * 2, 98], [42 - tip * 2, 98]]);
    onto(g, () => { for (let i = 0; i < 3; i++) rect(g, i === 1 ? '#f08088' : '#8c2040', 44 - tip + i * 3, 82, 1, 16); });
  });
  c.save(); c.translate(0, -12);
  sheet(g => {           // his sleeve, the hand raised to show the silk
    poly(g, '#70408c', [[122, 220], [132, 180], [156, 172], [178, 220]]);
    onto(g, () => poly(g, '#54306c', [[120, 220], [130, 180], [140, 178], [138, 220]]));
    stroke(g, '#a87020', [[134, 182], [158, 173]], 8); stroke(g, gold, [[134, 181], [158, 172]], 5);
    for (let i = 0; i < 5; i++) rect(g, '#c83048', 136 + i * 5, 179 - i * 1.7, 2, 2);
  });
  sheet(g => {           // the silk
    poly(g, '#2c98a0', curve([[128, 144], [146, 138], [166, 142], [176, 158], [172, 178], [180, 200], [176, 220], [148, 220], [150, 196], [138, 176], [126, 160]], true));
    onto(g, () => {
      for (const [pts, col, w] of [[[[134, 146], [152, 168], [158, 220]], '#1c6478', 6], [[[148, 142], [164, 166], [166, 220]], '#70d4cc', 4], [[[160, 142], [174, 166], [174, 220]], '#1c6478', 5], [[[150, 142], [166, 166], [168, 220]], '#d0fff0', 1]]) stroke(g, col, curve(pts), w);
      for (let j = 0; j < 6; j++) for (let i = 0; i < 4; i++) { const x = 132 + i * 12 + (j % 2) * 6, y = 148 + j * 12; rect(g, gold, x, y - 1, 1, 3); rect(g, gold, x - 1, y, 3, 1); }
      stroke(g, gold, curve([[128, 148], [146, 142], [166, 146], [176, 160]]), 1);
    });
  });
  // four fingers curled round the cloth, each its own piece, then the back of the hand and the thumb
  for (let i = 3; i >= 0; i--) sheet(g => {
    const y = 152 + i * 6;
    stroke(g, skin, [[148, y + 2], [158, y - 1], [165 - i * 1.5, y + 1]], 7, 6);
    onto(g, () => { stroke(g, light, [[150, y - 1], [158, y - 4], [163 - i * 1.5, y - 2]], 1); stroke(g, shade, [[148, y + 5], [158, y + 2], [165 - i * 1.5, y + 4]], 2); rect(g, '#f8dcc0', 162 - i * 1.5, y - 1, 3, 3); });
  });
  sheet(g => {
    blob(g, skin, [[136, 184], [134, 170], [138, 156], [146, 150], [154, 151], [156, 160], [155, 172], [148, 184]]);
    onto(g, () => {
      poly(g, shade, [[130, 190], [132, 164], [140, 152], [142, 170], [142, 190]]);
      for (let i = 0; i < 4; i++) { rect(g, light, 150, 153 + i * 6, 4, 2); rect(g, shade, 149, 157 + i * 6, 6, 1); }
    });
  });
  sheet(g => { stroke(g, skin, [[144, 154], [150, 146], [158, 143]], 8, 6); onto(g, () => { stroke(g, light, [[144, 151], [150, 143], [157, 141]], 1); rect(g, '#f8dcc0', 157, 141, 3, 3); }); });
  sheet(g => { rect(g, gold, 154, 157, 4, 6); oval(g, '#c83048', 156, 160, 2.4, 2.4); rect(g, '#ffb0b0', 155, 158, 1, 1); });
  c.restore();
}

export const merchant = (A, blink, sway) => A.bake(`c2city_merchant_${blink}${sway}`, BW, BH, c => {
  const k = document.createElement('canvas'); k.width = BW; k.height = BH;
  paintMerchant(k.getContext('2d', { willReadFrequently: true }), blink, sway);
  c.translate(BW, 0); c.scale(-1, 1); c.drawImage(k, 0, 0);
});

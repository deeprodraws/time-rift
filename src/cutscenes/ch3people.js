// The people, animals and tents of the Mongol chapters (3 and 4): the face and
// the gripping hand every big close-up is built on, and everyone who stands in
// the chapter 3 shots. Original art, painted in code.

import { rect, poly, oval, blob, curve, stroke, onto, rnd, mix } from '../core/anime.js';
import { INK } from './kit.js';
import { HERO_W, HERO_H, HERO_FRAMES, part, cloth, leg, torso, face, neck, rim } from './heroes.js';
import { reach, hand } from './limbs.js';
import { layer } from './ch2cityfolk.js';

export const dk = (col, k = 0.32) => mix(col, '#1c1030', k);
export const lt = (col, k = 0.3) => mix(col, '#fff4dc', k);
export const smear = (g, k, fn) => { g.globalAlpha = k; fn(); g.globalAlpha = 1; };

// ---------------------------------------------------------------- close-ups: the sheet, the face, the hand

export const BW = 184, BH = 228;
export const sheet = (c, paint, line) => layer(c, paint, line, BW, BH);

// A close-up, painted facing right, turned round if flip is set.
export function bust(A, name, flip, paint) {
  return A.bake(name, BW, BH, c => {
    const k = document.createElement('canvas'); k.width = BW; k.height = BH;
    paint(k.getContext('2d', { willReadFrequently: true }));
    if (flip) { c.translate(BW, 0); c.scale(-1, 1); }
    c.drawImage(k, 0, 0);
  });
}

// One eye: an almond with a heavy lid line, the iris cut by the lid, a crease above.
function eye(c, x, y, w, blink, o) {
  const h = o.open, t = o.tilt;
  if (blink) { stroke(c, o.line, curve([[x - w, y + 1], [x, y + 3], [x + w, y + 1 - t]]), 2); stroke(c, o.crease, curve([[x - w + 1, y - 2], [x, y - 3], [x + w - 1, y - 2 - t]]), 1); return; }
  const k = document.createElement('canvas'); k.width = BW; k.height = BH;
  const g = k.getContext('2d');
  poly(g, '#f6ebdf', curve([[x - w, y + 1], [x - w * 0.4, y - h], [x + w * 0.45, y - h], [x + w, y - t], [x + w * 0.4, y + 3], [x - w * 0.45, y + 3]], true));
  onto(g, () => {
    rect(g, '#d8c4bc', x - w, y - h, w * 2, 1);
    oval(g, dk(o.iris, 0.5), x + o.look, y, 3.6, 3.8); oval(g, o.iris, x + o.look, y + 0.5, 2.7, 3);
    rect(g, '#140a0e', x + o.look - 1, y - 1, 2, 3); rect(g, '#ffffff', x + o.look - 2, y - 2, 2, 1);
  });
  c.drawImage(k, 0, 0);
  stroke(c, o.line, curve([[x - w - 1, y + 1], [x - w * 0.4, y - h], [x + w * 0.45, y - h], [x + w + 1, y - t]]), 2);
  stroke(c, o.crease, curve([[x - w, y - h], [x - w * 0.2, y - h - 3], [x + w * 0.8, y - h - 2 - t]]), 1);
  stroke(c, o.crease, curve([[x - w * 0.6, y + 4], [x + w * 0.6, y + 4]]), 1);
}

// The head of a close-up, three quarters to the right. Every face sets its own bones:
// jaw (wider, lower corner), cheek (how far it rounds out), chin (longer), nose { top, ridge, mid, out, y, w },
// age 0 to 2, eye { open, tilt, iris, look }, brow points, mouth mood.
export function visage(c, blink, o) {
  const skin = o.skin, shade = mix(skin, '#7c3440', 0.3), dark = mix(skin, '#4c1c34', 0.5), light = mix(skin, '#fff0c8', 0.45);
  const J = o.jaw ?? 0, K = o.cheek ?? 0, Cn = o.chin ?? 0, N = { top: 62, ridge: 119, mid: 125, out: 131, y: 84, w: 0, ...o.nose }, age = o.age ?? 0;
  poly(c, shade, [[74, 92], [112, 92], [116, 122], [96, 136], [72, 122]]);
  poly(c, dark, [[74, 98], [112, 98], [114, 114], [96, 124], [73, 112]]);
  sheet(c, g => {
    oval(g, mix(skin, shade, 0.4), 62, 77, 7, 10); oval(g, shade, 63, 78, 4, 6); stroke(g, light, curve([[57, 71], [60, 67], [66, 69]]), 1);
    if (o.earring) { oval(g, o.earring, 61, 90, 3, 4); oval(g, dark, 61, 90, 1.4, 2); }
  });
  sheet(c, g => {
    poly(g, skin, curve([[64, 56], [74, 42], [108, 42], [121, 52], [120, 64], [124 + K, 79], [121 + K * 0.6 + J * 0.3, 98], [110, 113 + Cn], [92, 113 + Cn], [75 - J, 101 + J], [65 - J * 0.4, 82]], true));
    poly(g, skin, curve([[111, N.top - 2], [N.ridge, N.top], [N.mid, N.top + 10], [N.out, N.y - 1], [N.out - 3, N.y + 4 + N.w], [114, N.y + 4 + N.w], [107 - N.w, N.y - 3]], true));
    onto(g, () => {
      poly(g, shade, [[54, 40], [80, 40], [76, 60], [79, 76], [73, 92], [80, 118 + Cn], [54, 118 + Cn]]);
      for (let y = 44; y < 104; y += 2) rect(g, shade, y < 60 ? 78 : y < 76 ? 77 : 75, y, 3, 1);
      poly(g, light, [[96, 44], [118, 46], [121, 56], [108, 58], [98, 55]]);
      smear(g, 0.5, () => { oval(g, mix(skin, light, 0.5), 94, 81, 7 + K, 3 + K * 0.4); });
      smear(g, 0.16, () => oval(g, '#e05048', 92, 88, 9 + K, 4));
      stroke(g, light, [[N.ridge - 3, N.top + 2], [N.mid - 3, N.top + 11], [N.out - 3, N.y - 2]], 3, 2);
      stroke(g, shade, curve([[106, N.top], [108, 72], [106 - N.w, N.y - 3], [109 - N.w, N.y + 3]]), 2, 1);
      poly(g, shade, [[108, N.y + 2], [N.out, N.y + 2], [N.out - 4, N.y + 6], [110, N.y + 6]]); rect(g, dark, 116, N.y + 2, 5, 2);
      smear(g, 0.55, () => { rect(g, shade, 83, 62, 16, 2); rect(g, shade, 109, 62, 10, 2); });
      if (age > 0) {
        stroke(g, shade, curve([[103, 88], [98, 95], [97, 103]]), 1);                                   // from the nose to the mouth
        stroke(g, shade, [[80, 69], [76, 67]], 1); stroke(g, shade, [[80, 72], [76, 73]], 1);             // corner of the eye
      }
      if (age > 1) {
        stroke(g, dark, curve([[85, 77], [91, 79], [98, 77]]), 1); stroke(g, dark, curve([[110, 77], [115, 78], [119, 76]]), 1);
        stroke(g, shade, curve([[88, 53], [100, 51], [116, 53]]), 1);
        stroke(g, shade, curve([[80, 88], [86, 98], [88, 108]]), 1);
      }
      if (J > 2) stroke(g, shade, curve([[82, 108 + Cn * 0.6], [96, 113 + Cn], [112, 108 + Cn]]), 2);      // a soft second chin
    });
  });
  const e = { open: 3, tilt: 0, iris: '#4c2c18', look: 2, line: '#2a1018', crease: dark, ...o.eye };
  eye(c, 91, 70, 7, blink, e); eye(c, 114, 70, 5.5, blink, e);
  const bw = o.browCol ?? '#241418', [b1, b2] = o.brow ?? [[[79, 61], [87, 57], [94, 57], [101, 61]], [[108, 60], [114, 56], [121, 58]]];
  stroke(c, bw, curve(b1), o.browW ?? 3, 2); stroke(c, bw, curve(b2), o.browW ?? 3, 2);
  o.beard && sheet(c, g => o.beard(g));
  const lip = o.lip ?? mix(skin, '#a83038', 0.5), ln = dk(lip, 0.5), y = 102;
  const M = { calm: [0, 0, 0], smile: [-2, 1, -2], smirk: [1, 1, -3], stern: [1, 0, 2], sad: [3, 0, 3] }[o.mouth ?? 'calm'];
  oval(c, lip, 110, y, 8, 3); rect(c, lt(lip, 0.3), 107, y + 2, 7, 1);
  stroke(c, ln, curve([[101, y + M[0]], [106, y - 1 + M[1]], [114, y - 1 + M[1]], [119, y + M[2]]]), 1);
  o.stache && sheet(c, g => o.stache(g), null);
}

// Hair combed on a beard that is already painted: strands stay inside the shape.
export const strands = (g, list, cols) => onto(g, () => list.forEach((pts, i) => stroke(g, cols[i % cols.length], curve(pts), 1)));

// The right hand closed round something upright (a pole, a bow, a tablet) whose middle is at x 160.
// Four fingers, each its own piece with a lit knuckle and a nail, the back of the hand, then the thumb.
// far: how much further the fingers must go round a thick thing. (dx, dy) moves the whole hand.
export function grip(c, skin, { dx = 0, dy = -12, far = 0, ring, nails = true } = {}) {
  const shade = mix(skin, '#7c3440', 0.32), light = mix(skin, '#fff0c8', 0.42), nail = mix(skin, '#ffe4dc', 0.6);
  const S = (paint, line) => sheet(c, g => { g.translate(dx, dy); paint(g); g.setTransform(1, 0, 0, 1, 0, 0); }, line);
  for (let i = 3; i >= 0; i--) S(g => {
    const y = 152 + i * 7, x1 = 167 + far - Math.abs(i - 1) * 1.6;
    stroke(g, skin, [[148, y + 2], [157, y - 1], [x1, y + 1]], 8, 7);
    onto(g, () => {
      stroke(g, light, [[150, y - 2], [157, y - 4], [x1 - 3, y - 2]], 1);
      stroke(g, shade, [[148, y + 5], [157, y + 3], [x1, y + 4]], 2);
      stroke(g, shade, [[157, y - 3], [158, y]], 1);                           // the crease of the middle joint
      if (nails) { rect(g, nail, x1 - 1, y - 1, 3, 4); rect(g, shade, x1 - 2, y - 1, 1, 4); }
    });
  });
  S(g => {
    blob(g, skin, [[136, 190], [133, 172], [137, 157], [146, 150], [154, 151], [156, 160], [155, 176], [148, 190]]);
    onto(g, () => {
      poly(g, shade, [[128, 196], [130, 164], [139, 152], [142, 172], [143, 196]]);
      for (let i = 0; i < 4; i++) { oval(g, light, 152, 154 + i * 7, 3, 1.8); rect(g, shade, 148, 158 + i * 7, 7, 1); }
      stroke(g, shade, [[146, 186], [150, 164]], 1);
    });
  });
  S(g => {
    const q = far * 0.4;
    stroke(g, skin, [[143, 158], [148, 148], [156, 143], [164 + q, 143]], 9, 7);
    onto(g, () => {
      stroke(g, light, [[144, 152], [149, 144], [157, 140], [162 + q, 140]], 1);
      stroke(g, shade, [[146, 160], [151, 151], [157, 147], [165 + q, 147]], 1);
      if (nails) { rect(g, nail, 162 + q, 141, 4, 3); rect(g, shade, 161 + q, 141, 1, 3); }
    });
  });
  if (ring) S(g => { rect(g, '#f0c850', 157, 158, 4, 6); oval(g, ring, 159, 161, 2.4, 2.4); rect(g, '#ffffff', 158, 159, 1, 1); });
}

// The near sleeve of a close-up: shoulder, elbow low in front of the belly, the forearm rising to the
// wrist under the hand. paint(g) adds pattern inside it. Keep grip() at the same dx, dy.
export function sleeve(c, col, { dx = 0, dy = -12, paint, cuff = '#f0c850', cuff2 } = {}) {
  const wx = 141 + dx, wy = 186 + dy;
  sheet(c, g => {
    poly(g, col, curve([[26, 168], [34, 142], [50, 130], [64, 138], [74, 168], [88, 190], [104, 190], [wx - 12, wy - 8], [wx + 10, wy + 8], [wx - 4, wy + 26], [118, 232], [60, 240], [30, 222]], true));
    onto(g, () => {
      poly(g, dk(col, 0.3), curve([[20, 160], [32, 170], [44, 200], [72, 222], [104, 220], [wx - 6, wy + 14], [wx + 6, wy + 30], [100, 244], [20, 244]], true));
      stroke(g, lt(col, 0.26), curve([[40, 142], [54, 136], [64, 152], [78, 182]]), 4, 1);
      stroke(g, lt(col, 0.2), curve([[92, 196], [112, 190], [wx - 10, wy - 4]]), 3, 1);
      paint && paint(g);
      for (const [a, b] of [[[66, 178], [84, 206]], [[76, 182], [96, 204]], [[58, 186], [70, 214]]]) stroke(g, dk(col, 0.42), curve([a, [(a[0] + b[0]) / 2 - 3, (a[1] + b[1]) / 2 + 2], b]), 2, 1);
    });
  });
  sheet(c, g => {
    stroke(g, cuff, [[wx - 13, wy - 10], [wx - 2, wy - 1], [wx + 9, wy + 9]], 9);
    onto(g, () => { stroke(g, dk(cuff, 0.35), [[wx - 16, wy - 5], [wx + 4, wy + 12]], 3); stroke(g, lt(cuff, 0.5), [[wx - 10, wy - 13], [wx + 12, wy + 5]], 1); if (cuff2) for (let i = 0; i < 5; i++) rect(g, cuff2, wx - 12 + i * 5, wy - 9 + i * 4, 2, 2); });
  });
}

// Short brushed strokes that follow an edge: fur.
export function pelt(g, pts, w, cols, seed = 1) {
  const r = rnd(seed), p = curve(pts, false, 10);
  stroke(g, cols[0], p, w);
  for (let i = 0; i < p.length; i++) for (let k = 0; k < 3; k++) {
    const a = r() * w - w / 2, l = 2 + r() * 3;
    stroke(g, cols[1 + Math.floor(r() * (cols.length - 1))], [[p[i][0] + (r() - 0.5) * 3, p[i][1] + a], [p[i][0] + (r() - 0.3) * 3, p[i][1] + a + l]], 1);
  }
}

// Rows of small laced plates over whatever is on the sheet. f(x) may bend the rows.
export function lamellar(g, x0, y0, x1, y1, w, h, cols, lace = '#c8323c', f = () => 0) {
  for (let y = y0, j = 0; y < y1; y += h, j++) for (let x = x0 - (j % 2) * (w >> 1), i = 0; x < x1; x += w, i++) {
    const b = Math.round(f(x)), col = cols[(i * 2 + j) % (cols.length - 1)];
    rect(g, cols[cols.length - 1], x, y + b, w, h); rect(g, col, x, y + b, w - 1, h - 1); rect(g, lt(col, 0.4), x, y + b, w - 1, 1); rect(g, lace, x + (w >> 1) - 1, y + b + h - 2, Math.max(1, w >> 2), 1);
  }
}

// ---------------------------------------------------------------- close-ups of chapter 3

export const CLOUDS = (g, col, x0, y0, x1, y1, sx = 26, sy = 22) => {          // the curling cloud woven into steppe silk
  const ring = (x, y, r, a, b) => stroke(g, col, Array.from({ length: 9 }, (_, i) => { const n = (a + (b - a) * i / 8) * Math.PI; return [x + Math.cos(n) * r, y + Math.sin(n) * r]; }), 1);
  for (let y = y0, j = 0; y < y1; y += sy, j++) for (let x = x0 + (j % 2) * sx / 2; x < x1; x += sx) {
    ring(x - 5, y + 1, 3, 0.3, 2); ring(x + 5, y + 1, 3, 1, 2.7); ring(x, y - 2, 4, 1, 2); rect(g, col, x - 1, y - 2, 2, 2); stroke(g, col, [[x - 3, y + 5], [x + 3, y + 5]], 1);
  }
};

// A braid looped up behind the ear, the way Mongol men wore it.
export function loopBraid(c, sway, cols = ['#2c1c20', '#1c1014', '#5c4040']) {
  sheet(c, g => {
    const p = curve([[60, 62], [54, 80], [55 - sway, 100], [62 - sway, 108], [67, 98], [66, 84]]);
    p.forEach(([x, y], i) => { if (i % 3 === 0) { oval(g, cols[i % 2], x, y, 4, 3.4); rect(g, cols[2], x - 2, y - 1, 2, 1); } });
    stroke(g, '#c8323c', [[57 - sway, 104], [66 - sway, 104]], 3);
  });
}

// Temujin at the kuriltai: fur brimmed hat, blue silk deel, one hand on the horsetail standard.
export function paintTemujin(c, blink, sway) {
  const deel = '#2c4c8c', gold = '#e8bc48', skin = '#cf945e';
  loopBraid(c, sway);
  sheet(c, g => {
    poly(g, deel, curve([[2, 228], [10, 164], [36, 132], [74, 116], [112, 116], [146, 128], [168, 158], [176, 228]], true));
    onto(g, () => {
      CLOUDS(g, '#5c84c4', 14, 146, 176, 228);
      poly(g, dk(deel, 0.35), [[0, 130], [30, 128], [24, 170], [28, 228], [0, 228]]);
      poly(g, dk(deel, 0.3), curve([[88, 122], [110, 150], [124, 190], [126, 228], [112, 228], [106, 186], [92, 150]], true));
      stroke(g, '#8c5c1c', curve([[84, 124], [112, 146], [132, 168], [146, 176]]), 9); stroke(g, gold, curve([[84, 122], [112, 144], [132, 166], [146, 174]]), 6);
      stroke(g, '#c8323c', curve([[84, 121], [112, 143], [132, 165], [146, 173]]), 1);
    });
  });
  visage(c, blink, {
    skin, jaw: 1, cheek: 2, age: 1, nose: { top: 65, ridge: 117, mid: 121, out: 129, y: 84, w: 1 }, eye: { open: 2.4, tilt: 1, iris: '#6c4c20' }, browCol: '#2c1a18',
    brow: [[[80, 60], [88, 57], [95, 58], [102, 63]], [[108, 63], [114, 58], [121, 57]]], mouth: 'smile', earring: gold,
    beard: g => { blob(g, '#2a1818', [[98, 108], [106, 106], [116, 108], [117, 118], [112, 130], [105, 136], [100, 124]]); strands(g, [[[102, 110], [103, 122], [106, 132]], [[108, 110], [109, 122], [108, 132]], [[114, 110], [113, 122], [110, 130]]], ['#5c3c34', '#140a0c']); },
    stache: g => { stroke(g, '#2a1818', curve([[114, 94], [104, 96], [97, 102], [94, 111]]), 4, 1); stroke(g, '#2a1818', curve([[115, 94], [121, 97], [123, 103], [123, 110]]), 3, 1); stroke(g, '#5c3c34', curve([[112, 93], [104, 95], [98, 100]]), 1); }
  });
  sheet(c, g => {           // collar of grey wolf fur, open at the throat
    pelt(g, [[44, 140], [58, 122], [76, 118], [90, 130], [100, 138], [112, 130], [122, 124], [140, 134]], 13, ['#7c6c68', '#b8a89c', '#544850', '#dccfc0', '#8c7c74'], 4);
  });
  sheet(c, g => {           // the crown of the hat
    blob(g, '#e8e0cc', [[60, 46], [66, 26], [82, 14], [96, 9], [112, 15], [124, 28], [126, 46], [94, 50]]);
    onto(g, () => {
      poly(g, '#b0a098', [[50, 4], [84, 8], [74, 26], [72, 56], [50, 56]]);
      for (const [a, b] of [[80, 74], [96, 96], [112, 118]]) stroke(g, '#c8b8a4', curve([[96, 9], [a, 26], [b, 46]]), 2, 1);
      stroke(g, deel, curve([[66, 34], [82, 28], [98, 27], [114, 30], [124, 36]]), 5); stroke(g, gold, curve([[66, 31], [82, 25], [98, 24], [114, 27], [124, 33]]), 1);
    });
  });
  sheet(c, g => { pelt(g, [[56, 56], [72, 48], [92, 45], [112, 46], [128, 54]], 13, ['#6c4c3c', '#a88060', '#48302c', '#c8a484', '#8c6450'], 9); });
  sheet(c, g => { rect(g, '#c8323c', 92, 3, 9, 8); oval(g, gold, 96, 3, 4, 4); rect(g, '#fff4c0', 94, 1, 2, 2); stroke(g, '#c8323c', curve([[92, 9], [80, 12], [72 - sway, 22]]), 2); });
  sheet(c, g => { rect(g, '#7c5230', 157, 0, 7, 228); onto(g, () => { rect(g, '#b8844c', 158, 0, 2, 228); rect(g, '#54341e', 162, 0, 2, 228); for (const y of [40, 100]) { rect(g, '#c8323c', 156, y, 9, 8); rect(g, gold, 156, y, 9, 2); } }); });
  sleeve(c, deel, { cuff: '#e8bc48', cuff2: '#c8323c', paint: g => CLOUDS(g, '#5c84c4', 40, 160, 140, 228) });
  grip(c, skin, { ring: '#2c9c84' });
}

// Muhammad Shah of Khwarazm: winter silk, a great turban, the khan's letter crushed in his fist.
export function paintShah(c, blink, sway) {
  const robe = '#8c2444', gold = '#f0c850', skin = '#c8946a', hair = '#22141a';
  sheet(c, g => {
    poly(g, robe, curve([[2, 228], [10, 162], [38, 130], [74, 114], [112, 114], [146, 126], [170, 158], [178, 228]], true));
    onto(g, () => {
      for (let y = 140, j = 0; y < 228; y += 20, j++) for (let x = 12 + (j % 2) * 13; x < 182; x += 26) {          // pairs of leaves in a pointed frame
        stroke(g, '#c87848', [[x, y - 9], [x + 8, y], [x, y + 9], [x - 8, y], [x, y - 9]], 1); oval(g, gold, x - 2, y, 2, 3); oval(g, gold, x + 3, y, 2, 3); rect(g, '#fff0b0', x, y - 5, 1, 2);
      }
      smear(g, 0.5, () => { poly(g, '#34102c', [[0, 128], [32, 124], [24, 170], [30, 228], [0, 228]]); });
      stroke(g, '#1c6c64', curve([[94, 122], [108, 150], [118, 190], [120, 228]]), 12); stroke(g, gold, curve([[88, 122], [101, 150], [111, 190], [113, 228]]), 2); stroke(g, gold, curve([[100, 120], [115, 150], [125, 190], [127, 228]]), 2);
      for (let i = 0; i < 4; i++) { oval(g, gold, 103 + i * 5, 138 + i * 18, 3, 3); rect(g, '#fff4c0', 102 + i * 5, 136 + i * 18, 1, 1); }
    });
  });
  visage(c, blink, {
    skin, cheek: 1, age: 1, nose: { top: 60, ridge: 121, mid: 128, out: 133, y: 86 }, eye: { open: 1.8, iris: '#5c3c1c', look: 3 }, browCol: hair, browW: 4,
    brow: [[[79, 58], [87, 52], [95, 54], [101, 60]], [[108, 59], [114, 53], [121, 56]]], mouth: 'smirk', earring: gold,
    beard: g => {
      blob(g, hair, [[64, 64], [70, 66], [74, 82], [80, 94], [90, 100], [98, 98], [106, 94], [118, 94], [124, 92], [126, 102], [122, 116], [112, 127], [102, 128], [88, 121], [75, 108], [66, 90]]);
      strands(g, Array.from({ length: 13 }, (_, i) => { const x = 70 + i * 4, t = 88 + Math.min(12, i * 2); return [[x, t + 4], [x + 4, t + 14], [x + 8, t + 27]]; }), ['#4c303c', '#0e060a', '#3a2430']);
    },
    stache: g => { blob(g, '#2e1c22', [[93, 102], [96, 96], [104, 92], [116, 91], [124, 93], [129, 97], [121, 99], [113, 98], [104, 101]]); stroke(g, '#5c4048', curve([[97, 99], [105, 95], [114, 94], [124, 95]]), 1); }
  });
  sheet(c, g => {           // a jewelled torque
    stroke(g, '#a87020', curve([[70, 124], [84, 136], [98, 141], [114, 132], [120, 122]]), 8); stroke(g, gold, curve([[70, 123], [84, 135], [98, 140], [114, 131], [120, 121]]), 5);
    for (const [x, y, k] of [[78, 130, 0], [90, 137, 1], [104, 137, 0], [114, 130, 1]]) { oval(g, k ? '#2c9c84' : '#c83048', x, y, 2.6, 2.6); rect(g, '#fff', x - 1, y - 2, 1, 1); }
  });
  sheet(c, g => {           // the long end of the turban falls on his shoulder
    poly(g, '#e8dcc8', curve([[58, 48], [52, 70], [46 - sway, 100], [40 - sway, 132], [56 - sway, 138], [62, 104], [66, 62]], true));
    onto(g, () => { stroke(g, '#b8a898', curve([[60, 56], [55, 90], [50 - sway, 134]]), 3); stroke(g, gold, [[38 - sway, 124], [60 - sway, 130]], 3); stroke(g, '#1c6c64', [[38 - sway, 119], [60 - sway, 125]], 1); });
  });
  sheet(c, g => {           // the turban, wound in crossing folds round a gold cap
    blob(g, gold, [[78, 20], [84, 4], [98, 0], [110, 6], [114, 20], [96, 26]]);
    onto(g, () => { poly(g, '#a87020', [[70, 0], [88, 0], [86, 26], [70, 26]]); stroke(g, '#c83048', curve([[96, 0], [98, 12], [97, 24]]), 2); });
    blob(g, '#f4ecdc', [[54, 54], [52, 34], [64, 18], [84, 11], [106, 12], [124, 22], [132, 38], [130, 56], [112, 50], [92, 47], [72, 49]]);
    onto(g, () => {
      poly(g, '#bcb0b8', [[44, 8], [68, 12], [62, 34], [70, 62], [44, 62]]);
      const fold = (pts, w = 2) => { stroke(g, '#a89ca4', curve(pts.map(([x, y]) => [x, y + 1])), w); stroke(g, '#ffffff', curve(pts.map(([x, y]) => [x, y - 2])), 1); };
      fold([[53, 46], [74, 32], [100, 26], [130, 34]]); fold([[54, 36], [74, 22], [100, 17], [126, 24]]); fold([[54, 54], [78, 41], [104, 36], [132, 44]]);
      fold([[60, 22], [84, 30], [108, 42], [130, 54]], 1); fold([[76, 14], [98, 24], [120, 36], [132, 48]], 1);
      stroke(g, gold, curve([[53, 53], [74, 46], [94, 44], [114, 47], [131, 54]]), 3);
    });
  });
  sheet(c, g => {           // aigrette: a ruby brooch and a spray of heron feathers
    for (const [a, b] of [[-9, -2], [-3, -6], [4, -3]]) stroke(g, '#f4f0f0', curve([[104, 34], [104 + a * 0.6, 18], [104 + a * 1.4 + (a < 0 ? -sway : sway), 8 + b]]), 3, 1);
    oval(g, gold, 104, 37, 7, 8); oval(g, '#c82040', 104, 37, 4.5, 5.5); rect(g, '#ffb0b8', 102, 33, 2, 3);
  });
  sheet(c, g => {           // the letter, crumpled, its red seal hanging on a cord
    poly(g, '#f0e0bc', [[148, 104], [158, 98], [166, 103], [177, 99], [174, 118], [168, 136], [170, 162], [178, 186], [168, 192], [159, 187], [150, 193], [148, 174], [152, 150], [150, 128]]);
    onto(g, () => {
      poly(g, '#c4ac84', [[168, 98], [180, 98], [172, 136], [172, 164], [180, 194], [168, 194], [164, 160], [163, 130]]);
      for (let i = 0; i < 4; i++) stroke(g, '#5c4438', [[152, 108 + i * 5], [156, 106 + i * 5], [161, 109 + i * 5], [166, 106 + i * 5]], 1);
      for (const p of [[[150, 126], [160, 120], [168, 130]], [[152, 176], [160, 182], [172, 176]]]) stroke(g, '#a88c68', p, 1);
    });
  });
  sheet(c, g => { stroke(g, '#c82040', [[172, 184], [173 + sway, 198]], 2); oval(g, '#c82040', 173 + sway, 203, 5, 5); rect(g, '#f08088', 171 + sway, 200, 2, 2); rect(g, '#7c1028', 172 + sway, 204, 3, 2); });
  sleeve(c, robe, { cuff: '#1c6c64', cuff2: gold, paint: g => { stroke(g, '#1c6c64', curve([[22, 170], [46, 180], [76, 166]]), 11); stroke(g, gold, curve([[22, 164], [46, 174], [76, 160]]), 1); stroke(g, gold, curve([[22, 176], [46, 186], [78, 172]]), 1); for (let i = 0; i < 7; i++) rect(g, gold, 30 + i * 6, 174 + Math.sin(i / 6 * Math.PI) * 4, 2, 3); } });
  grip(c, skin, { ring: '#2c6cc8' });
}

// ---------------------------------------------------------------- people on their feet, 96 x 120, feet at y 113

export const PERSON_FOOT = 113, LIFT = 34;      // LIFT: room above the head for tall hats and spear points
export const P = (dir, pts) => pts.map(([a, b]) => [48 + dir * a, b]);
export const cut = (p, pts) => { p.globalCompositeOperation = 'destination-out'; poly(p, '#000', pts); p.globalCompositeOperation = 'source-over'; };
export const at = (dir, v) => 48 + dir * v;
export const farSkin = skin => mix(skin, '#5c2c30', 0.12);

// A Mongol deel: one long coat, its edge running from the throat to under the right arm, a wide sash.
export function deel(c, dir, ph, { base, trim, hem = trim, sash, y1 = 98, w1 = 16, pattern }) {
  const dark = dk(base, 0.34), light = lt(base, 0.28);
  part(c, p => {
    cloth(p, { y0: 45, y1, w0: 12, w1, waist: 3, wind: dir * 2, phase: ph, base, dark, light, hem, trim: pattern ?? trim, folds: 4 });
    onto(p, () => {
      stroke(p, trim, curve(P(dir, [[2, 44], [5, 50], [2, 56], [-8, 60]])), 3); stroke(p, dk(trim, 0.45), curve(P(dir, [[2, 47], [4, 52], [1, 58], [-8, 62]])), 1);
      for (const [a, b] of [[5, 49], [3, 55], [-5, 59]]) rect(p, '#fff0c0', at(dir, a), b, 2, 1);
      if (pattern) for (let j = 0; j < 4; j++) for (let i = -2; i <= 2; i++) rect(p, pattern, at(dir, i * 6 + (j % 2) * 3), 72 + j * 6, 2, 1);
    });
  });
  part(c, p => {
    rect(p, sash, 37, 63, 22, 7); rect(p, lt(sash, 0.4), 37, 64, 22, 1); rect(p, dk(sash, 0.3), 37, 67, 22, 1);
    const s = Math.sin(ph) * 1.5; poly(p, sash, P(dir, [[-3, 69], [1, 69], [1 + s, 84], [-5 + s, 83]])); poly(p, dk(sash, 0.25), P(dir, [[2, 69], [4, 69], [6 + s, 80], [2 + s, 81]]));
  });
}

// Fur brimmed steppe hat on a head turned dir.
export function furHat(c, dir, crown, fur, seed = 1) {
  part(c, p => {
    blob(p, crown, P(dir, [[-12, 18], [-10, 8], [-2, 3], [6, 4], [13, 10], [14, 18], [0, 18]]));
    onto(p, () => { poly(p, dk(crown, 0.3), P(dir, [[-16, 0], [-6, 2], [-6, 22], [-16, 22]])); stroke(p, lt(crown, 0.4), P(dir, [[1, 5], [7, 6], [11, 12]]), 2, 1); stroke(p, '#e8bc48', P(dir, [[-12, 13], [1, 10], [14, 13]]), 1); });
  });
  part(c, p => pelt(p, P(dir, [[-14, 21], [-6, 17], [4, 16], [15, 19]]), 6, [fur, lt(fur, 0.35), dk(fur, 0.3)], seed));
  part(c, p => rect(p, '#c8323c', at(dir, 2) - 2, 1, 4, 3));
}

export const sideBraid = (c, dir, ph, tie = '#c8323c') => part(c, p => {
  for (let i = 0; i < 6; i++) { oval(p, i % 2 ? '#34242a' : '#1e1216', at(dir, -9 - Math.sin(ph) * i * 0.2), 30 + i * 4, 2.8, 2.6); rect(p, '#5c4448', at(dir, -10), 29 + i * 4, 1, 1); }
  rect(p, tie, at(dir, -9) - 2, 51, 5, 3);
});

const WHO = {
  // an old clan chief, a bowl of mare's milk in both hands. v: he lifts it to the new khan
  chief(c, dir, ph, v) {
    const skin = '#c08858', sh = '#8c5838', coat = '#7c3c80';
    const far = reach(c, dir, 'far', v ? [32, 38] : [24, 61], { col: dk(coat, 0.15), hi: '#a868a8', cuff: '#c8a040', wide: 7 });
    leg(c, dir, -dir * 5, -dir * 6, -dir * 8, '#4c3430', '#745048', '#3a2420', '#c83c40'); leg(c, dir, dir * 5, dir * 7, dir * 9, '#5c4038', '#8a6050', '#4a2c24', '#c83c40');
    deel(c, dir, ph, { base: coat, trim: '#e8bc48', sash: '#d8782c', pattern: '#b078b0' });
    part(c, p => pelt(p, P(dir, [[-13, 48], [-5, 43], [4, 45], [13, 48]]), 7, ['#8c7460', '#c4a888', '#5c4840'], 3));
    neck(c, skin, sh); face(c, dir, { skin, shade: sh, iris: '#4a3018', brow: '#d0ccd0', lip: '#8a3c34' });
    for (const [a, b] of [[4, 30], [5, 32]]) rect(c, sh, at(dir, a), b, 2, 1);
    part(c, p => { blob(p, '#d8d4d8', P(dir, [[6, 37], [10, 38], [15, 37], [14, 44], [11, 53], [8, 46]])); onto(p, () => stroke(p, '#a8a0ac', P(dir, [[10, 39], [11, 50]]), 1)); });
    stroke(c, '#d8d4d8', P(dir, [[7, 37], [10, 34], [15, 34], [16, 38]]), 1);
    sideBraid(c, dir, ph); furHat(c, dir, '#2c5c7c', '#6c5044', 5);
    const x = far.hand[0] - dir * 3, y = far.hand[1];
    part(c, p => { blob(p, '#b87c40', [[x - 8, y - 9], [x + 8, y - 9], [x + 5, y - 2], [x, y - 1], [x - 5, y - 2]]); onto(p, () => { rect(p, '#fff8ec', x - 7, y - 9, 14, 2); rect(p, '#e8b068', x - 6, y - 6, 4, 2); rect(p, '#e8e8f0', x - 8, y - 7, 16, 1); }); });
    hand(c, far.hand[0], y, dir, 'open', farSkin(skin));
    const near = reach(c, dir, 'near', v ? [22, 39] : [13, 61], { col: coat, hi: '#b078b0', cuff: '#e8bc48', wide: 7 });
    hand(c, near.hand[0], near.hand[1], dir, 'grip', skin);
  },

  // a rider of the khan's guard in laced iron plates, spear in hand. v: spear thrust up
  guard(c, dir, ph, v) {
    const skin = '#c8905c', sh = '#946040', coat = '#2c5c54';
    const far = reach(c, dir, 'far', [28, v ? 42 : 60], { col: '#24483f', hi: '#4c8474', cuff: '#8c94a4' });
    leg(c, dir, -dir * 6, -dir * 8, -dir * 10, '#4c3a34', '#74584c', '#2e1e1c', '#b88850'); leg(c, dir, dir * 6, dir * 8, dir * 10, '#5c463c', '#86685a', '#3a2622', '#b88850');
    part(c, p => cloth(p, { y0: 62, y1: 97, w0: 12, w1: 16, wind: dir * 2, phase: ph, base: coat, dark: dk(coat), light: lt(coat), hem: '#e8bc48', folds: 4 }));
    torso(c, coat, dk(coat), dir);
    part(c, p => {        // coat of plates with a split skirt
      for (const s of [-1, 1]) poly(p, '#7c8494', [[48 + s * 1, 65], [48 + s * 13, 65], [48 + s * 16, 86], [48 + s * 3, 88]]);
      poly(p, '#7c8494', [[36, 46], [44, 43], [53, 43], [60, 46], [59, 66], [37, 66]]);
      onto(p, () => { lamellar(p, 30, 43, 68, 90, 4, 5, ['#8c94a4', '#a4acbc', '#747c90', '#3c4054']); smear(p, 0.35, () => poly(p, '#1c1030', P(dir, [[-18, 40], [-5, 40], [-5, 92], [-18, 92]]))); });
    });
    part(c, p => { rect(p, '#8c3c2c', 36, 64, 24, 4); rect(p, '#f0c850', 46, 64, 4, 4); });
    part(c, p => { poly(p, '#5c3424', P(dir, [[-8, 67], [-12, 68], [-19, 92], [-14, 94]])); onto(p, () => stroke(p, '#e8bc48', P(dir, [[-18, 80], [-9, 82]]), 2)); });    // bow case at the hip
    neck(c, skin, sh); face(c, dir, { skin, shade: sh, iris: '#3a2412', brow: '#20121a', lip: '#8a3c34' });
    stroke(c, '#241418', P(dir, [[8, 38], [9, 35], [13, 34], [15, 37]]), 1); part(c, p => blob(p, '#241418', P(dir, [[9, 39], [13, 39], [12, 45], [10, 45]])));
    part(c, p => {        // pointed iron helmet with a leather neck guard
      blob(p, '#8c5038', P(dir, [[-13, 22], [-3, 22], [-4, 34], [-5, 43], [-13, 45], [-17, 40]]));
      onto(p, () => { for (let y = 26; y < 46; y += 4) stroke(p, '#e8bc48', P(dir, [[-18, y], [-2, y]]), 1); });
    });
    part(c, p => {
      blob(p, '#8c94a8', P(dir, [[-13, 22], [-11, 11], [-3, 6], [3, 1], [7, 6], [14, 13], [15, 21], [2, 20]]));
      onto(p, () => { poly(p, '#5c6478', P(dir, [[-18, -2], [-5, 2], [-6, 26], [-18, 26]])); stroke(p, '#e4ecf8', P(dir, [[4, 6], [9, 10], [12, 16]]), 2, 1); stroke(p, '#c8923c', curve(P(dir, [[-14, 21], [1, 18], [16, 20]])), 3); stroke(p, '#6c748a', P(dir, [[3, 3], [1, 18]]), 1); });
    });
    const hx = far.hand[0];
    part(c, p => { stroke(p, '#9c6838', [[hx, 0], [hx, v ? 92 : 112]], 3); onto(p, () => rect(p, '#d0a060', hx - 1, 0, 1, 112)); });
    hand(c, hx, far.hand[1], dir, 'fist', farSkin(skin));
    part(c, p => { stroke(p, '#4a2c24', P(dir, [[7, 69], [-8, 78], [-22, 92]]), 4, 3); stroke(p, '#e8bc48', P(dir, [[2, 69], [5, 75]]), 2); stroke(p, '#2c1a18', P(dir, [[5, 71], [13, 66]]), 3); });     // sabre slung at the belt
    const near = reach(c, dir, 'near', [9, 68], { col: coat, hi: '#5c9484', cuff: '#8c94a4' });
    hand(c, near.hand[0], near.hand[1], dir, 'grip', skin);
    part(c, p => { poly(p, '#8c94a4', P(dir, [[-13, 47], [-7, 42], [0, 45], [0, 56], [-11, 59]])); onto(p, () => lamellar(p, 30, 42, 66, 62, 4, 4, ['#a4acbc', '#8c94a4', '#3c4054'])); });
  },

  // a noblewoman in the tall boqta, handing round the milk
  lady(c, dir, ph) {
    const skin = '#e0a878', sh = '#b07850', robe = '#b83440';
    const far = reach(c, dir, 'far', [26, 63], { col: '#8c2434', hi: '#d86868', cuff: '#c8a040', wide: 8 });
    leg(c, dir, dir * 3, dir * 4, dir * 5, '#6c2434', '#9c4450', '#3a2028', '#e8bc48');
    part(c, p => cloth(p, { y0: 45, y1: 108, w0: 12, w1: 19, waist: 2, wind: dir * 2, phase: ph, base: robe, dark: '#7c1c34', light: '#e06c64', hem: '#e8bc48', trim: '#2c7c7c', folds: 5 }));
    part(c, p => { blob(p, '#2c7c7c', P(dir, [[-12, 46], [-4, 42], [6, 43], [13, 48], [8, 55], [0, 58], [-9, 55]])); onto(p, () => { stroke(p, '#e8bc48', curve(P(dir, [[-12, 52], [0, 57], [13, 50]])), 2); stroke(p, '#5cb0a8', P(dir, [[-2, 45], [6, 46]]), 1); }); });
    for (let i = 0; i < 6; i++) rect(c, i % 2 ? '#3cb0a0' : '#fff4e0', 42 + i * 2, 46 + Math.round(Math.sin(i / 5 * Math.PI) * 4), 2, 2);
    neck(c, skin, sh); face(c, dir, { skin, shade: sh, iris: '#4a3018', brow: '#2c1a1c', lip: '#b8383c', lash: true });
    part(c, p => { blob(p, '#22161e', P(dir, [[-12, 34], [-13, 18], [-2, 11], [10, 13], [12, 19], [5, 18], [0, 24], [-3, 32], [-7, 37]])); onto(p, () => stroke(p, '#54404c', P(dir, [[-8, 17], [0, 14], [8, 15]]), 1)); });
    for (const k of [0, 1]) stroke(c, k ? '#fff4e0' : '#e8bc48', P(dir, [[-4 + k, 32], [-5 + k, 44]]), 1);            // strings of pearls from the headdress
    stroke(c, '#a8303c', P(dir, [[9, 36], [11, 37], [14, 35]]), 1);
    part(c, p => {       // the cloth that hangs from the headdress over her back
      blob(p, '#f0e4d0', P(dir, [[-4, 20], [-11, 17], [-15, 30], [-18, 52], [-15, 68], [-9, 64], [-8, 46], [-5, 34]]));
      onto(p, () => { poly(p, '#b8a4ac', P(dir, [[-20, 16], [-13, 18], [-14, 70], [-20, 70]])); stroke(p, '#e8bc48', P(dir, [[-18, 65], [-8, 62]]), 2); });
    });
    const x = far.hand[0] - dir * 2, y = far.hand[1];
    part(c, p => { blob(p, '#5c88c0', [[x - 6, y - 15], [x + 6, y - 15], [x + 8, y - 8], [x + 5, y - 1], [x - 5, y - 1], [x - 8, y - 8]]); onto(p, () => { rect(p, '#fff8ec', x - 5, y - 15, 10, 2); rect(p, '#a8d0f0', x - 5, y - 10, 2, 5); rect(p, '#f4f4ff', x - 8, y - 7, 16, 1); }); });
    hand(c, far.hand[0], far.hand[1], dir, 'open', farSkin(skin));
    const near = reach(c, dir, 'near', [15, 59], { col: robe, hi: '#e88078', cuff: '#e8bc48', wide: 9 });
    hand(c, near.hand[0], near.hand[1], dir, 'grip', skin);
  },

  // a young clansman, head shaved at the crown, bow in hand. v: he lifts the bow
  archer(c, dir, ph, v) {
    const skin = '#d0965c', sh = '#986440', coat = '#c87c2c';
    const far = reach(c, dir, 'far', [28, v ? 42 : 62], { col: '#9c5824', hi: '#e8a850', cuff: '#3c5c8c' });
    leg(c, dir, -dir * 6, -dir * 8, -dir * 10, '#3c4c74', '#6474a4', '#5c2c24', '#e8bc48'); leg(c, dir, dir * 6, dir * 8, dir * 10, '#465884', '#7484b4', '#6c3428', '#e8bc48');
    deel(c, dir, ph, { base: coat, trim: '#3c5c8c', sash: '#a82c38', y1: 91, pattern: '#f0b060' });
    part(c, p => { stroke(p, '#5c3424', P(dir, [[-9, 46], [4, 62]]), 2); });
    part(c, p => { poly(p, '#7c4830', P(dir, [[-19, 50], [-12, 46], [-9, 70], [-16, 72]])); onto(p, () => { stroke(p, '#e8bc48', P(dir, [[-19, 54], [-10, 51]]), 2); stroke(p, '#e8bc48', P(dir, [[-17, 68], [-9, 66]]), 2); }); });
    for (let i = 0; i < 3; i++) part(c, p => { const x = at(dir, -17 + i * 3); stroke(p, '#e8dcc0', [[x, 50 - i], [x - dir * 2, 38 - i]], 1); poly(p, i === 1 ? '#c82c40' : '#f4f0e4', [[x - dir * 2 - 2, 43 - i], [x - dir * 3, 35 - i], [x - dir * 2 + 2, 43 - i]]); });
    neck(c, skin, sh); face(c, dir, { skin, shade: sh, iris: '#3a2412', brow: '#20121a', lip: '#9c4438' });
    stroke(c, '#9c4438', P(dir, [[9, 36], [12, 37], [15, 34]]), 1);
    part(c, p => blob(p, '#22141c', P(dir, [[-9, 30], [-11, 20], [-2, 14], [10, 15], [12, 22], [8, 23], [3, 19], [-1, 24], [-4, 32]])));
    part(c, p => {        // a pointed hat of red felt, its brim turned up and lined with white lambskin
      blob(p, '#b83038', P(dir, [[-12, 18], [-7, 9], [-1, 2], [3, 1], [8, 8], [14, 17], [0, 18]]));
      onto(p, () => { poly(p, '#741c30', P(dir, [[-16, 0], [-3, 1], [-5, 20], [-16, 20]])); stroke(p, '#e87060', P(dir, [[3, 4], [8, 11]]), 2, 1); stroke(p, '#e8bc48', P(dir, [[1, 2], [-1, 18]]), 1); });
    });
    part(c, p => pelt(p, P(dir, [[-14, 20], [-4, 17], [6, 16], [15, 18]]), 5, ['#e8dcc8', '#fff8ec', '#b8a498'], 8));
    part(c, p => { for (let i = 0; i < 9; i++) { const a = i / 8 * Math.PI * 1.7 - 0.6; oval(p, i % 2 ? '#3a2830' : '#22141c', at(dir, -7 + Math.cos(a) * 4), 33 + Math.sin(a) * 7, 2.4, 2.4); } rect(p, '#e8bc48', at(dir, -5) - 1, 38, 3, 2); });      // looped braid
    const hx = far.hand[0], hy = far.hand[1];
    part(c, p => { const bow = curve([[hx - dir * 6, hy - 30], [hx - dir * 1, hy - 26], [hx + dir * 4, hy - 14], [hx, hy], [hx + dir * 4, hy + 14], [hx - dir * 1, hy + 26], [hx - dir * 6, hy + 30]]); stroke(p, '#8c4c28', bow, 3); onto(p, () => stroke(p, '#e0a058', bow.map(([a, b]) => [a - 1, b]), 1)); rect(p, '#3c5c8c', hx - 2, hy - 5, 4, 10); });
    stroke(c, '#f0e8d8', [[hx - dir * 6, hy - 30], [hx - dir * 6, hy + 30]], 1);
    hand(c, hx, hy, dir, 'fist', farSkin(skin));
    const near = reach(c, dir, 'near', v ? [12, 52] : [8, 67], { col: coat, hi: '#f0b060', cuff: '#3c5c8c' });
    hand(c, near.hand[0], near.hand[1], dir, v ? 'fist' : 'grip', skin);
  },

  // the khan's envoy, a Muslim trader in a striped silk coat, one palm out, asking for justice
  envoy(c, dir, ph) {
    const skin = '#b88054', sh = '#845434';
    const far = reach(c, dir, 'far', [31, 55 + Math.round(Math.sin(ph))], { col: '#3c4c84', hi: '#7c90c0', cuff: '#c8a040', wide: 7 });
    leg(c, dir, -dir * 5, -dir * 6, -dir * 8, '#d8c8ac', '#f4e8d0', '#6c3428', '#a85840'); leg(c, dir, dir * 5, dir * 7, dir * 9, '#e0d0b4', '#fff4dc', '#7c4030', '#a85840');
    part(c, p => cloth(p, { y0: 45, y1: 100, w0: 11, w1: 15, waist: 3, wind: dir * 2, phase: ph, base: '#e8d8b8', dark: '#b89c84', light: '#fff8e0', hem: '#a83c38', trim: '#a83c38' }));
    part(c, p => {        // the coat: woven bands of blue, gold and red
      cloth(p, { y0: 43, y1: 96, w0: 13, w1: 19, waist: 2, wind: dir * 2, phase: ph + 0.5, base: '#4c5c9c', dark: '#34407c', light: '#7c90c8', hem: '#e8bc48', folds: 4 });
      onto(p, () => { for (let u = -18; u < 20; u += 7) { stroke(p, '#d88c3c', curve([[48 + u * 0.7, 44], [48 + u, 70], [48 + u * 1.2 + Math.sin(ph + 2) * 2, 98]]), 1); stroke(p, '#b83440', curve([[50 + u * 0.7, 44], [50 + u, 70], [50 + u * 1.2 + Math.sin(ph + 2) * 2, 98]]), 1); } });
      cut(p, P(dir, [[3, 46], [8, 46], [12, 100], [2, 100]]));
    });
    part(c, p => { rect(p, '#a83c38', 37, 64, 22, 5); rect(p, '#e07c60', 37, 64, 22, 1); poly(p, '#a83c38', P(dir, [[-3, 68], [1, 68], [0, 82], [-5, 81]])); });
    neck(c, skin, sh); face(c, dir, { skin, shade: sh, iris: '#3a2412', brow: '#2a1a1c', lip: '#8c3834' });
    part(c, p => { blob(p, '#4c3c3c', P(dir, [[-6, 27], [-3, 32], [2, 36], [7, 38], [14, 38], [14, 44], [9, 51], [2, 48], [-5, 39]])); onto(p, () => { for (const a of [0, 4, 8]) stroke(p, '#8c7c7c', P(dir, [[a, 40], [a + 2, 47]]), 1); }); });
    stroke(c, '#4c3c3c', P(dir, [[7, 35], [11, 34], [15, 35]]), 1); stroke(c, '#a84840', P(dir, [[10, 36], [13, 36]]), 1);
    part(c, p => {
      poly(p, '#c86048', P(dir, [[-3, 9], [0, 1], [5, 1], [8, 9]]));
      blob(p, '#f0e4c8', P(dir, [[-15, 20], [-15, 11], [-7, 5], [6, 4], [15, 9], [16, 18], [8, 19], [-2, 19]]));
      onto(p, () => { poly(p, '#c4b4a8', P(dir, [[-18, 2], [-9, 7], [-8, 23], [-18, 25]])); for (const [a, d] of [[7, 14], [3, 10]]) stroke(p, '#a89890', curve(P(dir, [[-14, a + 8], [2, d], [15, a + 6]])), 1); stroke(p, '#b83440', curve(P(dir, [[-15, 20], [1, 17], [16, 18]])), 2); });
    });
    hand(c, far.hand[0], far.hand[1], dir, 'open', farSkin(skin));
    const near = reach(c, dir, 'near', [13, 63], { col: '#4c5c9c', hi: '#8ca0d4', cuff: '#e8bc48', wide: 7 });
    const x = near.hand[0], y = near.hand[1];
    part(c, p => { stroke(p, '#f4e4c0', [[x - dir * 3, y + 9], [x + dir * 4, y - 11]], 5); stroke(p, '#b89c74', [[x - dir * 1, y + 10], [x + dir * 6, y - 9]], 1); stroke(p, '#c82040', [[x - 2, y + 6], [x + 2, y + 7]], 2); });
    hand(c, x, y, dir, 'fist', skin);
  },

  // a soldier of the shah: mail coat, turban wound round a spiked helm, round shield and spear
  sentry(c, dir, ph) {
    const skin = '#b47c54', sh = '#805034';
    const far = reach(c, dir, 'far', [28, 62], { col: '#8c2c34', hi: '#c86058', cuff: '#c8923c' });
    leg(c, dir, -dir * 5, -dir * 6, -dir * 8, '#5c4864', '#8c7494', '#3a2430', '#e8bc48'); leg(c, dir, dir * 5, dir * 7, dir * 9, '#6c5474', '#9c84a4', '#4a3038', '#e8bc48');
    part(c, p => cloth(p, { y0: 45, y1: 96, w0: 12, w1: 17, waist: 3, wind: dir * 2, phase: ph, base: '#a8343c', dark: '#742030', light: '#dc6858', hem: '#e8bc48', trim: '#2c6c7c', folds: 4 }));
    part(c, p => { poly(p, '#8490a4', [[36, 46], [44, 43], [53, 43], [60, 46], [60, 70], [57, 80], [52, 74], [46, 80], [40, 74], [37, 80]]); onto(p, () => { for (let y = 43; y < 82; y += 2) for (let x = 34 + (y / 2 % 2 ? 1 : 0); x < 64; x += 2) rect(p, '#54607c', x, y, 1, 1); smear(p, 0.35, () => poly(p, '#1c1030', P(dir, [[-14, 40], [-4, 40], [-5, 84], [-14, 84]]))); stroke(p, '#c4d0e0', P(dir, [[7, 46], [7, 60]]), 1); }); });
    part(c, p => { rect(p, '#6c3c24', 36, 63, 24, 4); rect(p, '#f0c850', 46, 63, 4, 4); });
    neck(c, skin, sh); face(c, dir, { skin, shade: sh, iris: '#3a2010', brow: '#1c1014', lip: '#8c3834' });
    part(c, p => { blob(p, '#22141a', P(dir, [[-6, 27], [-3, 32], [2, 36], [7, 38], [14, 37], [13, 44], [9, 47], [2, 46], [-5, 39]])); onto(p, () => { for (const a of [1, 5, 9]) stroke(p, '#4c3844', P(dir, [[a, 40], [a + 1, 45]]), 1); }); });
    stroke(c, '#22141a', P(dir, [[7, 35], [11, 34], [15, 36]]), 1); stroke(c, '#a84840', P(dir, [[10, 36], [13, 36]]), 1);
    part(c, p => { blob(p, '#8c98b0', P(dir, [[-9, 14], [-6, 7], [2, 1], [8, 6], [12, 14]])); onto(p, () => { poly(p, '#5c6880', P(dir, [[-12, -4], [-1, -4], [-3, 16], [-12, 16]])); stroke(p, '#e8f0fc', P(dir, [[4, 4], [8, 10]]), 1); }); });
    part(c, p => {
      blob(p, '#3c7c8c', P(dir, [[-15, 21], [-15, 13], [-7, 9], [6, 8], [15, 12], [16, 19], [8, 20], [-2, 20]]));
      onto(p, () => { poly(p, '#285468', P(dir, [[-18, 6], [-9, 8], [-8, 24], [-18, 24]])); stroke(p, '#78b8c0', curve(P(dir, [[-13, 15], [2, 11], [15, 14]])), 1); stroke(p, '#285468', curve(P(dir, [[-13, 18], [2, 15], [15, 17]])), 1); });
      poly(p, '#3c7c8c', P(dir, [[-11, 18], [-15, 20], [-18, 36], [-13, 38], [-9, 24]]));
    });
    const hx = far.hand[0];
    part(c, p => { stroke(p, '#8c5c34', [[hx, 0], [hx, 112]], 3); onto(p, () => rect(p, '#c89058', hx - 1, 0, 1, 112)); });
    hand(c, hx, far.hand[1], dir, 'fist', farSkin(skin));
    reach(c, dir, 'near', [5, 66], { col: '#a8343c', hi: '#dc6858', cuff: '#c8923c' });
    part(c, p => {        // round shield strapped on the near forearm
      const x = at(dir, 3); oval(p, '#c8923c', x, 72, 13, 14); oval(p, '#2c5c74', x, 72, 11, 12);
      onto(p, () => { poly(p, '#1c4058', P(dir, [[-14, 56], [-3, 56], [-5, 88], [-14, 88]])); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; oval(p, '#e8dcc0', x + Math.cos(a) * 7.5, 72 + Math.sin(a) * 8.5, 1.6, 1.6); } stroke(p, '#f4d88c', P(dir, [[7, 61], [12, 67]]), 1); });
      oval(p, '#e8bc48', x, 72, 4, 4); rect(p, '#fff4c0', x - 1, 69, 2, 2);
    });
  },

  // his officer, older, in violet with a white turban and a grey beard
  captain(c, dir, ph) {
    const skin = '#c48c60', sh = '#8c5c3c';
    const far = reach(c, dir, 'far', [28, 62], { col: '#543478', hi: '#9070b8', cuff: '#c8923c' });
    leg(c, dir, -dir * 5, -dir * 6, -dir * 8, '#5c4864', '#8c7494', '#3a2430', '#e8bc48'); leg(c, dir, dir * 5, dir * 7, dir * 9, '#6c5474', '#9c84a4', '#4a3038', '#e8bc48');
    part(c, p => cloth(p, { y0: 45, y1: 96, w0: 12, w1: 17, waist: 3, wind: dir * 2, phase: ph, base: '#6c4494', dark: '#442868', light: '#a07cc8', hem: '#e8bc48', trim: '#e8bc48', folds: 4 }));
    part(c, p => { poly(p, '#8490a4', [[36, 46], [44, 43], [53, 43], [60, 46], [60, 70], [57, 80], [52, 74], [46, 80], [40, 74], [37, 80]]); onto(p, () => { for (let y = 43; y < 82; y += 2) for (let x = 34 + (y / 2 % 2 ? 1 : 0); x < 64; x += 2) rect(p, '#54607c', x, y, 1, 1); smear(p, 0.35, () => poly(p, '#1c1030', P(dir, [[-14, 40], [-4, 40], [-5, 84], [-14, 84]]))); stroke(p, '#c4d0e0', P(dir, [[7, 46], [7, 60]]), 1); }); });
    part(c, p => { rect(p, '#6c3c24', 36, 63, 24, 4); rect(p, '#f0c850', 46, 63, 4, 4); });
    neck(c, skin, sh); face(c, dir, { skin, shade: sh, iris: '#3a2010', brow: '#1c1014', lip: '#8c3834' });
    part(c, p => { blob(p, '#6c6068', P(dir, [[-6, 27], [-3, 32], [2, 36], [7, 38], [14, 37], [13, 44], [9, 47], [2, 46], [-5, 39]])); onto(p, () => { for (const a of [1, 5, 9]) stroke(p, '#a89ca4', P(dir, [[a, 40], [a + 1, 45]]), 1); }); });
    stroke(c, '#6c6068', P(dir, [[7, 35], [11, 34], [15, 36]]), 1); stroke(c, '#a84840', P(dir, [[10, 36], [13, 36]]), 1);
    part(c, p => { blob(p, '#8c98b0', P(dir, [[-9, 14], [-6, 7], [2, 1], [8, 6], [12, 14]])); onto(p, () => { poly(p, '#5c6880', P(dir, [[-12, -4], [-1, -4], [-3, 16], [-12, 16]])); stroke(p, '#e8f0fc', P(dir, [[4, 4], [8, 10]]), 1); }); });
    part(c, p => {
      blob(p, '#ece0cc', P(dir, [[-15, 21], [-15, 13], [-7, 9], [6, 8], [15, 12], [16, 19], [8, 20], [-2, 20]]));
      onto(p, () => { poly(p, '#b4a4a0', P(dir, [[-18, 6], [-9, 8], [-8, 24], [-18, 24]])); stroke(p, '#fffaf0', curve(P(dir, [[-13, 15], [2, 11], [15, 14]])), 1); stroke(p, '#b4a4a0', curve(P(dir, [[-13, 18], [2, 15], [15, 17]])), 1); });
      poly(p, '#ece0cc', P(dir, [[-11, 18], [-15, 20], [-18, 36], [-13, 38], [-9, 24]]));
    });
    const hx = far.hand[0];
    part(c, p => { stroke(p, '#8c5c34', [[hx, 0], [hx, 112]], 3); onto(p, () => rect(p, '#c89058', hx - 1, 0, 1, 112)); });
    hand(c, hx, far.hand[1], dir, 'fist', farSkin(skin));
    reach(c, dir, 'near', [5, 66], { col: '#6c4494', hi: '#a07cc8', cuff: '#c8923c' });
    part(c, p => {        // round shield strapped on the near forearm
      const x = at(dir, 3); oval(p, '#c8923c', x, 72, 13, 14); oval(p, '#8c2c3c', x, 72, 11, 12);
      onto(p, () => { poly(p, '#5c1c30', P(dir, [[-14, 56], [-3, 56], [-5, 88], [-14, 88]])); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; oval(p, '#e8dcc0', x + Math.cos(a) * 7.5, 72 + Math.sin(a) * 8.5, 1.6, 1.6); } stroke(p, '#f4d88c', P(dir, [[7, 61], [12, 67]]), 1); });
      oval(p, '#e8bc48', x, 72, 4, 4); rect(p, '#fff4c0', x - 1, 69, 2, 2);
    });
  }
};

// What stands above the head line, on the taller picture: x is the same, y is LIFT lower.
export function spearTip(g, x, y, ph, dir, tuft) {
  stroke(g, '#9c6838', [[x, y + 8], [x, LIFT + 1]], 3); rect(g, '#d0a060', x - 1, y + 8, 1, LIFT - y - 7);
  if (tuft) for (let i = 0; i < 3; i++) stroke(g, tuft, curve([[x, y + 10], [x - dir * (4 + i * 2), y + 14 + Math.sin(ph + i) * 2], [x - dir * (8 + i * 2), y + 20 + Math.sin(ph + i)]]), 2, 1);
  poly(g, '#dce6f4', [[x - 3, y + 8], [x, y - 8], [x + 4, y + 8], [x, y + 11]]); rect(g, '#8c98b0', x + 1, y - 2, 1, 10);
}
export const tall = (c, paint) => layer(c, paint, INK, HERO_W, HERO_H + LIFT);
const CROWN = {
  guard: (c, dir, ph, v) => tall(c, g => spearTip(g, at(dir, 28), v ? 10 : 24, ph, dir, '#c8323c')),
  sentry: (c, dir, ph) => tall(c, g => spearTip(g, at(dir, 28), 22, ph, dir, null)),
  captain: (c, dir, ph) => tall(c, g => spearTip(g, at(dir, 28), 22, ph, dir, '#8c2c3c')),
  lady(c, dir, ph) {
    tall(c, g => {
      const X = v => 48 + dir * v, sw = Math.sin(ph) * 0.8;
      poly(g, '#b83440', curve([[X(-9), 48], [X(-9), 30], [X(-11), 14], [X(7), 13], [X(7), 30], [X(8), 47]], true, 5));
      onto(g, () => { poly(g, '#7c1c34', [[X(-14), 10], [X(-5), 10], [X(-4), 52], [X(-14), 52]]); stroke(g, '#e8786c', [[X(4), 16], [X(4), 44]], 1); for (let j = 0; j < 4; j++) { rect(g, '#e8bc48', X(0) - 1, 19 + j * 6, 3, 3); rect(g, '#fff4e0', X(0), 20 + j * 6, 1, 1); } });
      poly(g, '#e8bc48', [[X(-14), 14], [X(10), 12], [X(9), 8], [X(-13), 9]]); rect(g, '#fff4c0', X(dir > 0 ? -8 : 0), 10, 8, 1);
      stroke(g, '#4c9c94', curve([[X(-2), 9], [X(-4 + sw), 3], [X(-9 + sw), 1]]), 2, 1);
      stroke(g, '#e8bc48', curve([[X(-12), 50], [X(0), 46], [X(12), 48]]), 3);
      for (let i = -10; i < 12; i += 4) rect(g, '#fff4e0', X(i), 48, 1, 2);
    });
  }
};

// The texture for one of eight beats. Pictures are 96 x 154: feet at y FOOT.
export const FOOT = PERSON_FOOT + LIFT;
export function paintPerson(c, table, crowns, who, dir, fr, v, light, from) {
  const ph = fr / HERO_FRAMES * Math.PI * 2, k = document.createElement('canvas'); k.width = HERO_W; k.height = HERO_H;
  const g = k.getContext('2d', { willReadFrequently: true });
  table[who](g, dir, ph, v); rim(g, from ?? dir, light); c.drawImage(k, 0, LIFT);
  crowns[who] && crowns[who](c, dir, ph, v);
}
export const person3 = (A, who, dir, fr, v = 0, light = '#ffe0a0', from) => A.bake(`c3_${who}${dir}${v}_${fr}`, HERO_W, HERO_H + LIFT, c => paintPerson(c, WHO, CROWN, who, dir, fr, v, light, from));

// ---------------------------------------------------------------- animals close enough to see well

export const BEASTS = 8;
// Painted facing right on a 120 x 104 sheet, feet at y 98, middle at x 54. flip turns it round.
function beast(A, name, fr, flip, paint) {
  return A.bake(`${name}_${fr}${flip ? 'L' : ''}`, 120, 104, c => {
    const k = document.createElement('canvas'); k.width = 120; k.height = 104;
    paint(k.getContext('2d', { willReadFrequently: true }), fr / BEASTS * Math.PI * 2);
    if (flip) { c.translate(120, 0); c.scale(-1, 1); }
    c.drawImage(k, 0, 0);
  });
}
const piece = (c, paint) => layer(c, paint, '#1c1026', 120, 104);

// A leg of two bones. swing turns it at the hip, bend folds the knee back (or forward for a hind leg).
function shank(c, x, y, l1, l2, swing, bend, w, col, hoof, pad) {
  const kx = x + Math.sin(swing) * l1, ky = y + Math.cos(swing) * l1, fx = kx + Math.sin(swing - bend) * l2, fy = ky + Math.cos(swing - bend) * l2;
  piece(c, g => {
    stroke(g, col, [[x, y], [kx, ky]], w, w * 0.62); stroke(g, col, [[kx, ky], [fx, fy]], w * 0.6, w * 0.46); oval(g, col, kx, ky, w * 0.36, w * 0.36);
    onto(g, () => { stroke(g, lt(col, 0.25), [[x + w * 0.2, y], [kx + w * 0.14, ky]], 1); stroke(g, dk(col, 0.25), [[x - w * 0.3, y], [kx - w * 0.2, ky], [fx - w * 0.16, fy]], 1); });
    poly(g, hoof, [[fx - pad * 0.5, fy - 2], [fx + pad * 0.5, fy - 2], [fx + pad * 0.8, fy + 3], [fx - pad * 0.6, fy + 3]]);
  });
}

// A two humped camel of the trade roads, shaggy at the throat and the humps, loaded on both sides.
// kit: { a, b, c } cloth colours of the load. glow: light leaks from one bag.
export const camel = (A, name, fr, flip, hide, kit, glow) => beast(A, 'c3_camel_' + name, fr, flip, (c, ph) => {
  const dark = dk(hide, 0.32), light = lt(hide, 0.3), wool = dk(hide, 0.46), bob = Math.round(Math.sin(ph * 2) * 0.8), X = v => 54 + v, Y = v => 98 - v + bob, Q = pts => pts.map(([a, b]) => [X(a), Y(b)]);
  const go = (hx, p, col) => shank(c, X(hx), Y(36), 18, 18 + bob, Math.sin(p) * 0.36, Math.max(0, Math.cos(p)) * 0.7, 8, col, '#4a3428', 5);
  go(17, ph + Math.PI, dark); go(-17, ph + Math.PI, dark);
  piece(c, g => stroke(g, wool, curve(Q([[-23, 44], [-27, 36], [-26 + Math.sin(ph) * 2, 28]])), 3, 2));
  piece(c, g => {            // neck: down from the chest and up again, then the long patient head
    stroke(g, hide, curve(Q([[16, 42], [27, 37], [33, 46], [33, 60], [36, 68]])), 12, 7);
    onto(g, () => { stroke(g, light, curve(Q([[20, 46], [28, 43], [31, 52], [31, 64]])), 2); });
  });
  piece(c, g => { for (let i = 0; i < 9; i++) stroke(g, i % 3 ? wool : dk(hide, 0.2), Q([[20 + i * 1.7, 36 + i * i * 0.28], [21 + i * 1.7 + Math.sin(ph + i) * 0.8, 28 + i * i * 0.3]]), 2, 1); });
  piece(c, g => {
    blob(g, hide, Q([[32, 72], [37, 74], [43, 71], [51, 66], [52, 62], [47, 60], [40, 62], [34, 63]]));
    onto(g, () => { poly(g, dark, Q([[34, 64], [52, 62], [52, 58], [34, 58]])); stroke(g, light, Q([[36, 73], [44, 70]]), 1); rect(g, '#1c1014', X(50), Y(65), 2, 1); rect(g, '#1c1014', X(41), Y(69), 3, 2); rect(g, '#ffffff', X(42), Y(69), 1, 1); stroke(g, '#5c3424', Q([[44, 62], [50, 62]]), 1); });
    stroke(g, '#c83c40', Q([[39, 72], [39, 61]]), 1); stroke(g, '#c83c40', Q([[46, 69], [46, 60]]), 1); oval(g, '#e8bc48', X(39), Y(61), 1.5, 1.5);
  });
  piece(c, g => { poly(g, hide, Q([[32, 71], [30, 76], [34, 74]])); for (let i = 0; i < 4; i++) stroke(g, wool, Q([[33 + i, 73], [32 + i * 1.6, 77 - i % 2]]), 1); });
  piece(c, g => {            // barrel and humps
    blob(g, hide, Q([[-24, 46], [-20, 52], [-17, 66], [-12, 73], [-6, 70], [-3, 57], [3, 56], [8, 69], [13, 74], [18, 62], [21, 48], [22, 38], [14, 30], [0, 28], [-14, 31], [-23, 37]]));
    onto(g, () => {
      poly(g, dark, Q([[-28, 40], [-10, 36], [8, 34], [26, 38], [24, 24], [-28, 24]])); poly(g, dark, Q([[-28, 50], [-21, 50], [-20, 30], [-28, 30]]));
      stroke(g, light, curve(Q([[-19, 55], [-15, 66], [-11, 70]])), 2, 1); stroke(g, light, curve(Q([[5, 60], [9, 68], [13, 71]])), 2, 1);
      for (let i = 0; i < 7; i++) { stroke(g, wool, Q([[-16 + i * 1.6, 71], [-17 + i * 1.8, 64 - (i % 2) * 2]]), 1); stroke(g, wool, Q([[8 + i * 1.5, 72], [7 + i * 1.8, 65 - (i % 2) * 2]]), 1); }
    });
  });
  go(14, ph, hide); go(-14, ph, hide);
  piece(c, g => {            // a carpet over the saddle, then the packs
    poly(g, kit.a, Q([[-7, 58], [3, 58], [5, 34], [-9, 34]]));
    onto(g, () => { for (let j = 0; j < 4; j++) { rect(g, kit.b, X(-10), Y(55 - j * 6), 18, 1); for (let i = 0; i < 4; i++) rect(g, '#f0d890', X(-7 + i * 4), Y(52 - j * 6), 2, 2); } });
    for (let i = 0; i < 5; i++) rect(g, '#e8bc48', X(-8 + i * 3), Y(34), 1, 3);
  });
  piece(c, g => { stroke(g, kit.b, Q([[-9, 57], [6, 57]]), 8); onto(g, () => { stroke(g, lt(kit.b, 0.35), Q([[-12, 59], [9, 59]]), 1); for (const u of [-7, -1]) stroke(g, '#4a2c20', Q([[u, 63], [u, 50]]), 1); }); oval(g, dk(kit.b, 0.3), X(6), Y(57), 3, 4.2); oval(g, lt(kit.b, 0.2), X(6), Y(57), 1.6, 2.4); });
  for (const [u, col, k] of [[-19, kit.c, 0], [4, kit.b, 1]]) piece(c, g => {
    blob(g, col, Q([[u, 52], [u + 13, 52], [u + 15, 38], [u + 12, 30], [u + 2, 30], [u - 1, 38]]));
    onto(g, () => {
      poly(g, dk(col, 0.35), Q([[u - 2, 38], [u + 16, 36], [u + 16, 26], [u - 2, 26]])); stroke(g, lt(col, 0.4), Q([[u + 2, 50], [u + 2, 38]]), 1);
      stroke(g, '#5c3424', Q([[u - 2, 46], [u + 16, 46]]), 2); stroke(g, '#5c3424', Q([[u + 7, 54], [u + 7, 28]]), 1); rect(g, '#e8bc48', X(u + 6), Y(47), 3, 3);
    });
    if (glow && k) { onto(g, () => { for (const r of [5, 3]) oval(g, r === 5 ? '#a060e8' : '#f0dcff', X(u + 8), Y(40), r, r * 1.1); }); }
  });
});

// A steppe pony at the gallop with a girl of nine or ten in the saddle, reins in hand.
export const ponyGirl = (A, fr, flip) => beast(A, 'c3_pony', fr, flip, (c, ph) => {
  const hide = '#c89858', dark = dk(hide, 0.32), light = lt(hide, 0.35), mane = '#3a2420', skin = '#d89c68';
  const up = Math.round(Math.sin(ph) * 2), X = v => 50 + v, Y = v => 98 - v - 4 + up, Q = pts => pts.map(([a, b]) => [X(a), Y(b)]);
  const go = (hx, p, col, hind) => shank(c, X(hx), Y(27), 12, 14, Math.sin(p) * 0.85, hind ? Math.max(0, Math.cos(p)) * 1.1 - 0.15 : Math.max(0, Math.cos(p)) * 1.3, 8, col, '#2c1c20', 4);
  go(15, ph + 0.7, dark); go(-16, ph + 3.4, dark, true);
  piece(c, g => { for (let i = 0; i < 7; i++) stroke(g, i % 3 === 1 ? '#6c4838' : mane, curve(Q([[-20, 38 - i * 0.6], [-29, 40 - i * 1.6 + Math.sin(ph) * 2], [-38 + i, 34 - i * 2.4 + Math.sin(ph - 1) * 4]])), 3, 1); });
  piece(c, g => {
    blob(g, hide, Q([[-22, 34], [-19, 41], [-8, 41], [4, 39], [14, 42], [21, 36], [20, 27], [12, 22], [-2, 21], [-12, 23], [-20, 27]]));
    onto(g, () => { poly(g, dark, Q([[-24, 28], [-8, 26], [8, 25], [24, 28], [24, 18], [-24, 18]])); poly(g, light, Q([[-18, 40], [-8, 41], [-8, 38], [-17, 37]])); stroke(g, dark, curve(Q([[13, 38], [10, 31], [13, 25]])), 1); });
  });
  go(13, ph + 0.1, hide); go(-15, ph + 2.8, hide, true);
  piece(c, g => {            // thick neck and a big honest head
    stroke(g, hide, Q([[14, 35], [23, 45], [28, 53]]), 15, 10);
    blob(g, hide, Q([[24, 58], [30, 60], [38, 54], [45, 47], [45, 42], [40, 41], [34, 46], [27, 49]]));
    onto(g, () => {
      poly(g, dark, Q([[18, 34], [26, 44], [34, 46], [46, 40], [40, 36], [22, 28]])); poly(g, light, Q([[31, 60], [46, 47], [44, 45], [33, 55]])); oval(g, '#8c6050', X(43), Y(44), 3, 3); rect(g, '#1c1014', X(43), Y(46), 2, 1); rect(g, '#1c1014', X(33), Y(54), 3, 3); rect(g, '#fff', X(34), Y(54), 1, 1);
      stroke(g, '#a82c34', Q([[30, 60], [35, 46]]), 1); stroke(g, '#a82c34', Q([[38, 55], [39, 42]]), 1); stroke(g, '#a82c34', Q([[32, 52], [40, 48]]), 1);
    });
  });
  piece(c, g => { poly(g, hide, Q([[26, 58], [25, 65], [30, 60]])); for (let i = 0; i < 8; i++) stroke(g, i % 3 ? mane : '#6c4838', Q([[27 - i * 2, 59 - i * 2.6], [20 - i * 2.2, 61 - i * 2.6 + Math.sin(ph + i) * 1.6]]), 3, 1); });
  piece(c, g => { poly(g, '#2c6c8c', Q([[-13, 41], [5, 41], [6, 25], [-14, 25]])); onto(g, () => { rect(g, '#e8bc48', X(-15), Y(28), 24, 2); for (let i = 0; i < 5; i++) rect(g, '#f0e4c8', X(-11 + i * 4), Y(35), 2, 2); }); });
  piece(c, g => { blob(g, '#a83c30', Q([[-12, 42], [-13, 47], [-8, 45], [2, 44], [5, 48], [7, 43], [2, 40], [-8, 39]])); onto(g, () => stroke(g, '#e8786c', Q([[-9, 44], [3, 43]]), 1)); });
  // the girl: leg and boot in the stirrup, orange deel, two flying braids
  const sway = Math.sin(ph - 0.8) * 1.2, Gx = v => X(v + sway * 0.5), G = pts => pts.map(([a, b]) => [Gx(a), Y(b)]);
  piece(c, g => { stroke(g, '#4c5c8c', Q([[-3, 44], [6, 37], [3, 29]]), 7, 5); onto(g, () => stroke(g, '#7c8cc0', Q([[-2, 45], [6, 39]]), 1)); });
  piece(c, g => { blob(g, '#7c3428', Q([[0, 30], [6, 30], [6, 24], [12, 22], [11, 19], [0, 19]])); onto(g, () => rect(g, '#e8bc48', X(-1), Y(30), 8, 2)); });
  for (const k of [0, 1]) piece(c, g => { const tail = curve(G([[-6, 70 - k * 2], [-13, 68 + Math.sin(ph + k) * 2], [-20 + k * 2, 62 + Math.sin(ph - 1 + k) * 3]])); stroke(g, '#2a1a20', tail, 3, 2); const e = tail[tail.length - 1]; oval(g, '#c82c40', e[0], e[1], 2, 2); });
  piece(c, g => {
    blob(g, '#e07c30', G([[-8, 42], [-8, 54], [-4, 63], [4, 63], [7, 56], [8, 46], [9, 40], [0, 38]]));
    onto(g, () => { poly(g, '#a84c24', G([[-10, 64], [-5, 64], [-5, 36], [-10, 36]])); stroke(g, '#ffb868', G([[3, 61], [5, 52]]), 1); stroke(g, '#2c6c8c', G([[-9, 49], [9, 48]]), 3); stroke(g, '#f4d878', curve(G([[2, 63], [4, 58], [-2, 52]])), 1); rect(g, '#f4d878', Gx(-9), Y(40), 20, 1); });
  });
  piece(c, g => {            // arm forward, reins short
    const s = [Gx(-1), Y(59)], e = [Gx(3), Y(50)], h = [X(13), Y(51)];
    stroke(g, '#c86428', [s, e], 5, 5); stroke(g, '#c86428', [e, h], 5, 4); onto(g, () => stroke(g, '#ffb868', [[s[0] + 1, s[1]], [e[0] + 1, e[1] - 1]], 1));
    rect(g, '#f4d878', h[0] - 3, h[1] - 2, 2, 4);
  });
  stroke(c, '#5c2c24', curve(Q([[14, 51], [24, 47], [38, 46]])), 1);
  piece(c, g => { const hx = X(13), hy = Y(51); rect(g, skin, hx - 1, hy - 2, 5, 5); rect(g, mix(skin, '#5c2c30', 0.45), hx + 1, hy, 3, 1); rect(g, lt(skin, 0.3), hx - 1, hy - 2, 3, 1); });
  piece(c, g => {            // her face, laughing into the wind
    blob(g, skin, G([[-6, 72], [-5, 79], [3, 81], [8, 77], [8, 73], [11, 70], [8, 68], [7, 64], [1, 62], [-5, 66]]));
    onto(g, () => { poly(g, dk(skin, 0.22), G([[-8, 82], [-4, 82], [-4, 62], [-8, 62]])); rect(g, '#e08060', Gx(2), Y(68), 4, 2); });
    rect(g, '#fff6ea', Gx(3), Y(74), 4, 3); rect(g, '#2a1410', Gx(5), Y(74), 2, 3); stroke(g, '#2a1a20', G([[2, 77], [7, 77]]), 1);
    rect(g, '#7c2028', Gx(5), Y(66), 4, 2); rect(g, '#fff4e8', Gx(5), Y(66), 3, 1);
  });
  piece(c, g => { blob(g, '#2a1a20', G([[-7, 68], [-8, 78], [-3, 84], [5, 83], [9, 78], [4, 78], [0, 75], [-2, 69]])); onto(g, () => { stroke(g, '#5c4048', G([[-4, 81], [3, 82]]), 1); stroke(g, '#c82c40', G([[-8, 77], [1, 80], [9, 78]]), 2); }); });
});

// ---------------------------------------------------------------- far riders: small, redrawn each beat

const sheets = [];
function scratch(n, w, h) {
  const k = sheets[n] || (sheets[n] = document.createElement('canvas'));
  if (k.width < w) k.width = w;
  if (k.height < h) k.height = h;
  const g = k.getContext('2d', { willReadFrequently: true });
  g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, k.width, k.height);
  return [k, g];
}
// One outline round everything painted in paint. (x, y) is where the feet touch the ground.
function inked(c, x, y, w, h, paint, line = INK) {
  const [k, g] = scratch(0, w, h), [ink, ig] = scratch(1, w, h);
  paint(g, w / 2, h - 4);
  ig.drawImage(k, 0, 0, w, h, 0, 0, w, h);
  ig.globalCompositeOperation = 'source-in'; ig.fillStyle = line; ig.fillRect(0, 0, w, h);
  const ox = Math.round(x - w / 2), oy = Math.round(y - h + 4);
  for (const [a, d] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) c.drawImage(ink, 0, 0, w, h, ox + a, oy + d, w, h);
  c.drawImage(k, 0, 0, w, h, ox, oy, w, h);
}

// A Mongol on a short sturdy pony, galloping. dir 1 faces right. (x, y) is the ground under the horse.
// o: horse, coat, hat ('fur' | 'helm' | 'cone'), bow, tug (a standard held up), plume.
export function rider(c, x, y, s, f, i, o = {}) {
  const dir = o.dir ?? 1, Wd = Math.ceil(96 * s) + 16, Ht = Math.ceil(78 * s) + 14;
  const g0 = f * (o.speed ?? 1.25) + i * 2.1, hop = Math.abs(Math.sin(g0 * 0.5)) * 2.4 * s;
  const horse = o.horse ?? ['#7a4a2c', '#c8b090', '#3a2820', '#9a6a3c'][i % 4], dark = dk(horse, 0.36), light = lt(horse, 0.22);
  const coat = o.coat ?? '#3a5a8a';
  inked(c, x, y, Wd, Ht, (g, cx, cy) => {
    const X = u => cx + dir * u * s, Y = v => cy - v * s - hop;
    const P = pts => pts.map(([u, v]) => [X(u), Y(v)]);
    // far legs, then body, then near legs
    const leg = (hu, ph, col) => {
      const a = Math.sin(g0 + ph), up = Math.max(0, Math.cos(g0 + ph)) * 4;
      const kx = hu + a * 5, fx = hu + a * 9 + 1;
      stroke(g, col, [[X(hu), Y(13)], [X(kx), Y(7 + up * 0.5)], [X(fx), Y(1 + up)]], 3.6 * s, 2.2 * s);
      rect(g, '#2a1a1c', X(fx) - 1.4 * s, Y(1 + up) - 1, 3 * s, 2.4 * s);
    };
    leg(12, 0.4, dark); leg(-11, 3.4, dark);
    // the tail streams behind
    stroke(g, dk(horse, 0.5), curve(P([[-14, 21], [-22, 21 + Math.sin(g0 + 1) * 2], [-28, 15 + Math.sin(g0) * 3]])), 5 * s, 1);
    blob(g, horse, P([[-16, 17], [-12, 24], [-2, 26.5], [9, 25.5], [15, 22], [16, 15], [10, 11.5], [0, 11], [-10, 12], [-16, 13]]));
    onto(g, () => {
      poly(g, dark, P([[-16, 12], [-6, 14], [6, 12], [14, 12], [14, 8], [-16, 8]]));
      poly(g, light, P([[-12, 23], [0, 26.5], [10, 25.5], [8, 23], [-2, 23]]));
      for (let k = 0; k < 4; k++) stroke(g, dark, P([[-9 + k * 6, 17], [-8 + k * 6, 12]]), 1);
    });
    // saddle cloth and saddle
    poly(g, o.cloth ?? '#a8323c', P([[-7, 25.5], [4, 26.5], [5, 17], [-7, 17]]));
    stroke(g, '#f0c850', P([[-7, 18.5], [5, 18.5]]), 1.4 * s);
    // neck, head, mane
    stroke(g, horse, P([[11, 21], [18, 29], [22, 33]]), 9 * s, 6 * s);
    blob(g, horse, P([[19, 36], [26, 36], [33, 31], [34, 27], [31, 25], [26, 28], [20, 29]]));
    onto(g, () => poly(g, light, P([[24, 36], [34, 31], [33, 29], [26, 33]])));
    poly(g, horse, P([[20, 35], [20.5, 40], [23.5, 36]]));
    rect(g, '#1a0c10', X(26) - 1, Y(33), 2, 2);
    rect(g, '#1a0c10', X(33.5) - 1, Y(28), 2, 2);
    const wave = Math.sin(g0 + 2) * 1.6;
    stroke(g, dk(horse, 0.55), P([[10, 25.5], [16, 33 + wave], [20, 38]]), 3 * s, 2 * s);
    for (let k = 0; k < 3; k++) stroke(g, dk(horse, 0.55), P([[12 + k * 3, 29 + k * 3], [9 + k * 3 - wave * 0.4, 25 + k * 3]]), 1.4 * s);
    leg(14, 3.1, horse); leg(-8, 0.1, horse);
    // the rider: deel, belt, boots in the stirrup
    stroke(g, '#2c2024', P([[2, 26], [1, 19], [5, 15.5]]), 4 * s, 3 * s);
    rect(g, '#2c2024', X(5) - 2, Y(15) - 1, 5 * s, 2 * s);
    blob(g, '#4a3020', P([[-7, 33], [-9, 40], [-6, 44], [-4, 38]]));           // quiver
    for (const q of [-8, -6.5]) stroke(g, '#e8dcc0', P([[q, 43], [q - 0.5, 47]]), 1);
    blob(g, coat, P([[-5, 25], [-5, 36], [-1, 42], [5, 42], [7, 35], [8, 25]]));
    onto(g, () => { poly(g, dk(coat), P([[3, 42], [9, 42], [9, 24], [4, 24]])); stroke(g, lt(coat, 0.35), P([[-4, 38], [-4, 27]]), 1); });
    stroke(g, o.sash ?? '#e0b040', P([[-5, 31], [8, 31]]), 2 * s);
    stroke(g, o.trim ?? '#f0d060', P([[2, 41], [2, 26]]), 1);
    // arms: one draws the bow, or both hold the standard
    const bx = o.tug ? 8 : 10, by = o.tug ? 36 : 40;
    stroke(g, coat, P([[3, 40], [(3 + bx) / 2, by + 1], [bx, by]]), 3.4 * s, 3 * s);
    oval(g, '#c8905c', X(bx + 0.5), Y(by), 1.6 * s, 1.6 * s);
    if (o.tug) {
      stroke(g, '#6a4a30', P([[bx, by - 12], [bx - 1, by + 4]]), 1.8 * s);
      stroke(g, '#d8b050', P([[bx - 3, by + 12], [bx + 3, by + 12]]), 1.2 * s);
      for (let k = -2; k <= 2; k++) stroke(g, '#1c141c', P([[bx + k * 1.5, by + 12], [bx + k * 1.9 - Math.sin(g0 + k) * 2.5, by + 5 - Math.abs(k)]]), 1.4 * s);
      blob(g, '#d8b050', P([[bx - 1.6, by + 14], [bx, by + 17], [bx + 1.6, by + 14]]));
    } else if (o.bow !== false) {
      stroke(g, '#5a3a24', curve(P([[bx + 5, by + 10], [bx + 9, by], [bx + 5, by - 10]])), 1.8 * s, 1.4 * s);
      stroke(g, '#e8e0d0', P([[bx + 5, by + 10], [bx + 1, by], [bx + 5, by - 10]]), 1);
    }
    // head and hat
    oval(g, '#c8905c', X(2.5), Y(46), 3.6 * s, 3.8 * s);
    onto(g, () => poly(g, dk('#c8905c', 0.25), P([[-1, 50], [1, 50], [1, 42], [-1, 42]])));
    rect(g, '#2a1410', X(4.4), Y(46.5), Math.max(1, s), Math.max(1, s));
    const hat = o.hat ?? 'fur';
    if (hat === 'helm') {
      poly(g, '#9aa4b0', P([[-2, 47], [-1, 53], [3, 56], [7, 52], [6, 47]]));
      poly(g, '#d8e0e8', P([[-1, 50], [0, 53], [3, 55], [1, 50]]));
      poly(g, '#6a7480', P([[-4, 47], [-3, 40], [0, 40], [0, 47]]));
      stroke(g, o.plume ?? '#c8323c', P([[2, 56], [3, 61 + Math.sin(g0) * 1.4], [0, 64]]), 2.4 * s, 1);
    } else if (hat === 'cone') {
      poly(g, o.hatCol ?? '#5a3a8a', P([[-2, 48], [3, 62], [7, 48]]));
      rect(g, '#e8d0a0', X(-2.4), Y(49), 10 * s, 2 * s);
    } else {
      blob(g, o.hatCol ?? '#4a3a58', P([[-2, 48], [-1, 54], [3, 56], [7, 53], [7, 48]]));
      stroke(g, '#c8b898', P([[-2.5, 48.4], [7.5, 48.4]]), 2.4 * s);
      stroke(g, lt(o.hatCol ?? '#4a3a58', 0.4), P([[0, 54], [4, 55]]), 1);
    }
  });
}

// A two-humped camel under a load, walking. dir 1 faces right.
export function farCamel(c, x, y, s, f, i, o = {}) {
  const dir = o.dir ?? 1, Wd = Math.ceil(96 * s) + 16, Ht = Math.ceil(84 * s) + 14;
  const g0 = f * 0.5 + i * 1.7, bob = Math.sin(g0 * 2) * 0.8 * s;
  const hide = o.hide ?? ['#a8804c', '#8a6238', '#c09a60'][i % 3], dark = dk(hide, 0.34), light = lt(hide, 0.25);
  inked(c, x, y, Wd, Ht, (g, cx, cy) => {
    const X = u => cx + dir * u * s, Y = v => cy - v * s + bob;
    const P = pts => pts.map(([u, v]) => [X(u), Y(v)]);
    const leg = (hu, ph, col) => {
      const a = Math.sin(g0 + ph), up = Math.max(0, Math.cos(g0 + ph)) * 3;
      stroke(g, col, [[X(hu), Y(24)], [X(hu + a * 3), Y(12 + up * 0.5)], [X(hu + a * 6), Y(1 + up)]], 4 * s, 2.4 * s);
      rect(g, '#3a2a24', X(hu + a * 6) - 2, Y(1 + up) - 1, 5 * s, 2.4 * s);
    };
    leg(13, 0, dark); leg(-13, 3.1, dark);
    stroke(g, dark, P([[-18, 30], [-21, 22]]), 2 * s, 1);
    blob(g, hide, P([[-19, 30], [-14, 38], [-6, 36], [0, 40], [6, 35], [14, 36], [19, 31], [16, 22], [6, 21], [-8, 21], [-17, 23]]));
    // the two humps, one flopping a little with the walk
    blob(g, hide, P([[-11, 36], [-8, 46 + Math.sin(g0) * 1.5], [-3, 45], [-2, 36]]));
    blob(g, hide, P([[4, 35], [8, 45 - Math.sin(g0) * 1.5], [13, 44], [14, 35]]));
    onto(g, () => {
      poly(g, dark, P([[10, 48], [20, 48], [20, 20], [10, 20]]));
      poly(g, light, P([[-12, 40], [-7, 46], [-4, 40], [-9, 36]]));
      for (let k = 0; k < 7; k++) stroke(g, k % 2 ? dark : light, P([[-16 + k * 5, 33], [-17 + k * 5, 24]]), 1);
    });
    // load: carpets and bales hang over a pack frame
    const bale = (u0, v0, w, h, a, b) => { poly(g, a, P([[u0, v0], [u0 + w, v0], [u0 + w, v0 + h], [u0, v0 + h]])); onto(g, () => { for (let k = 0; k < h; k += 4) rect(g, b, X(u0) - (dir < 0 ? w * s : 0), Y(v0 + k), w * s, 1); poly(g, dk(a, 0.3), P([[u0 + w * 0.65, v0], [u0 + w, v0], [u0 + w, v0 + h], [u0 + w * 0.65, v0 + h]])); }); };
    bale(-9, 30, 16, 10, o.bale1 ?? '#b8323c', lt(o.bale1 ?? '#b8323c', 0.45));
    bale(-4, 40, 12, 8, o.bale2 ?? '#2a6a9a', '#e8d0a0');
    bale(-17, 25, 6, 10, o.bale2 ?? '#2a6a9a', '#e8d0a0');
    stroke(g, '#3a2418', P([[-9, 32], [8, 32]]), 1.2 * s);
    // neck, head, and a rope to the one in front
    stroke(g, hide, curve(P([[14, 33], [20, 38], [23, 47], [27, 55]])), 7 * s, 4.4 * s);
    blob(g, hide, P([[24, 58], [31, 59], [37, 56], [37, 53], [31, 53], [25, 54]]));
    onto(g, () => poly(g, dark, P([[24, 54], [38, 52], [37, 50], [24, 51]])));
    rect(g, '#1a0c10', X(30) - 1, Y(57), 2, 2);
    poly(g, dark, P([[25, 59], [26, 62], [28, 59]]));
    for (let k = 0; k < 4; k++) stroke(g, dark, P([[21 + k * 0.4, 44 + k * 3], [17 + k * 0.3, 42 + k * 3 - 2]]), 1);
    leg(16, 3.4, hide); leg(-9, 0.3, hide);
  });
}


// ---------------------------------------------------------------- the felt tent, the standard, the grass

// A ger w pixels wide, its floor line at (x, base). Felt shaded round, roped, with a painted door.
// sun: which side the light is on. night: the door and the crown glow from inside.
export function ger(c, x, base, w, { sun = 1, felt = '#ece2cc', band = '#b8443c', door = '#d8702c', night = false } = {}) {
  const wh = Math.round(w * 0.3), rh = Math.round(w * 0.3), top = base - wh, half = w / 2;
  const tone = (u, k = 0) => { const l = u * sun * 0.75 + 0.25 + k; return l > 0.72 ? mix(felt, '#fff8e0', 0.55) : l > 0.3 ? felt : l > -0.1 ? mix(felt, '#7c5878', 0.22) : l > -0.42 ? mix(felt, '#5c4070', 0.4) : mix(felt, '#40305c', 0.56); };
  layer(c, g => {
    for (let i = 0; i < wh; i++) for (let a = -half; a < half; a++) rect(g, tone(a / half, ((a + i) % 2 ? 0.05 : -0.05)), x + a, top + i);
    for (let a = -0.86; a < 0.9; a += 0.22) { const px = x + Math.sin(a * 1.45) * half; rect(g, mix(tone(a), '#4c3048', 0.28), px, top, 1, wh); }
    for (const k of [0.3, 0.72]) { const yy = top + Math.round(wh * k); for (let a = -half; a < half; a++) rect(g, (a + w) % 4 < 2 ? band : mix(band, tone(a / half), 0.5), x + a, yy, 1, Math.max(1, w >> 5)); }
  });
  layer(c, g => {                      // the roof: a low cone, felt sheets lashed with crossing ropes
    const prof = k => half * (1.06 * (1 - k) ** 0.82 + 0.1 * k);       // half width, 0 at the eave and 1 at the crown
    for (let i = 0; i < rh; i++) { const h = prof(i / rh); for (let a = -h; a < h; a++) rect(g, tone(a / h * 0.95, 0.12 + ((a | 0) + i) % 2 * 0.06), x + a, top - i); }
    for (let k = -3; k <= 3; k++) { const pts = []; for (let i = 0; i <= 8; i++) pts.push([x + prof(i / 8) * k / 3.3 , top - rh * i / 8]); stroke(g, mix(tone(k / 3.4), '#4c3048', 0.3), pts, 1); }
    for (const k of [0.34, 0.68]) { const h = prof(k), pts = []; for (let i = 0; i <= 10; i++) pts.push([x - h + h * 2 * i / 10, top - rh * k + Math.sin(i / 10 * Math.PI) * w * 0.035]); stroke(g, band, pts, Math.max(1, w >> 5)); }
    for (let a = -half * 1.04, i = 0; a < half; a += Math.max(3, w / 14), i++) { oval(g, i % 2 ? band : mix(band, '#fff0c8', 0.6), x + a + 1, top + 1, w / 30 + 0.6, w / 34 + 0.6); }
  });
  layer(c, g => { rect(g, '#6c4030', x - w * 0.09, top - rh - 2, w * 0.18, 3); rect(g, night ? '#ffb850' : '#2c1c2c', x - w * 0.06, top - rh - 2, w * 0.12, 1); });
  layer(c, g => {                      // a low wooden door in a painted frame
    const dw = Math.max(5, Math.round(w * 0.19)), dh = Math.round(wh * 0.84), dx = Math.round(x - dw / 2 + sun * w * 0.08);
    rect(g, '#7c3420', dx - 1, base - dh - 1, dw + 2, dh + 1);
    if (night) { rect(g, '#ffa840', dx, base - dh, dw, dh); rect(g, '#ffe49c', dx + 1, base - dh + 2, dw - 2, dh - 4); rect(g, '#7c3420', dx + (dw >> 1), base - dh, 1, dh); }
    else {
      rect(g, door, dx, base - dh, dw, dh); rect(g, lt(door, 0.4), dx, base - dh, 1, dh); rect(g, dk(door, 0.4), dx + (dw >> 1), base - dh, 1, dh);
      for (const k of [0.25, 0.65]) for (const s of [0.25, 0.75]) rect(g, '#f4d878', dx + dw * s - 1, base - dh + dh * k, 2, 2);
    }
  });
}

// The great standard of horse tails. (x, y) is the foot of the spear blade. n strands stream in the wind.
export function standard(c, x, y, f, { hair = ['#1c141c', '#3a2a34', '#0e080e'], blow = 1, pole = 0 } = {}) {
  if (pole) { rect(c, INK, x - 4, y, 9, pole); rect(c, '#7c5230', x - 3, y, 7, pole); rect(c, '#b8844c', x - 2, y, 2, pole); rect(c, '#54341e', x + 2, y, 2, pole); }
  const tail = (dx, n, len, col, w) => stroke(c, col, curve([[x + dx, y + 3], [x + dx * 2 + blow * len * 0.3 + Math.sin(f / 3 + n) * 1.5, y + 6 + len * 0.34], [x + dx * 2.1 + blow * len * 0.62 + Math.sin(f / 3 + n - 1) * 3, y + len * 0.72], [x + dx * 2 + blow * len * 0.82 + Math.sin(f / 3 + n - 2) * 4.5, y + len]]), w, 1);
  for (let i = 0; i < 9; i++) tail(-8 + i * 2, i * 0.5, 30 + (i * 7) % 9, INK, 6);
  for (let i = 0; i < 22; i++) tail(-8 + i * 0.76, i * 0.2, 27 + (i * 7) % 11, hair[i % 3], 2);
  layer(c, g => {
    rect(g, '#e8bc48', x - 11, y - 2, 23, 5); rect(g, '#fff0b0', x - 11, y - 2, 23, 1); for (let i = 0; i < 6; i++) rect(g, '#c83040', x - 9 + i * 4, y, 2, 2);
    rect(g, '#e8bc48', x - 2, y - 8, 5, 6);
    poly(g, '#dce4f0', curve([[x - 6, y - 10], [x - 7, y - 18], [x, y - 32], [x + 8, y - 18], [x + 7, y - 10], [x, y - 7]], true)); onto(g, () => { poly(g, '#94a0b8', [[x + 1, y - 34], [x + 10, y - 18], [x + 9, y - 6], [x + 1, y - 6]]); rect(g, '#ffffff', x - 3, y - 20, 1, 8); });
  });
}

// A bunch of grass blades. tall in px, bend leans them in the wind.
export function tuft(c, x, y, tall, bend, cols) {
  for (let k = -2; k <= 2; k++) stroke(c, cols[(k + 2) % cols.length], [[x + k * 1.6, y], [x + k * 2 + bend * 0.5, y - tall * (0.9 - Math.abs(k) * 0.12)], [x + k * 2.4 + bend, y - tall + Math.abs(k)]], 1);
}

// Open steppe from y0 down: rolling bands of light and shade, seed heads, flowers, stones, hoof marks.
export function steppe(c, y0, seed, [far, mid, near, deep], hi, flowers = ['#fff4e0', '#f0c848', '#d078c8', '#e86858']) {
  const r = rnd(seed);
  for (let y = y0; y < 270; y++) {
    const k = (y - y0) / (270 - y0), a = k < 0.3 ? mix(far, mid, k / 0.3) : k < 0.7 ? mix(mid, near, (k - 0.3) / 0.4) : mix(near, deep, (k - 0.7) / 0.3);
    rect(c, a, 0, y, 480, 1);
  }
  for (let i = 0; i < 90; i++) {       // long soft swells of ground
    const d = r(), y = y0 + 2 + d * d * (262 - y0), x = r() * 520 - 20, w = 26 + d * 90; c.globalAlpha = 0.28; oval(c, r() < 0.5 ? mix(hi, far, 0.4) : deep, x, y, w, 1 + d * 3); c.globalAlpha = 1;
  }
  for (let i = 0; i < 900; i++) { const d = r(), y = y0 + 1 + d * d * (269 - y0), k = (y - y0) / (270 - y0); stroke(c, r() < 0.45 ? mix(hi, mid, k * 0.6) : r() < 0.6 ? deep : mix(near, hi, 0.3), [[r() * 480, y], [r() * 0, y]].map(([x], j, arr) => [arr[0][0] + j * ((i % 3) - 1), y - j * (2 + k * 7)]), 1); }
  for (let i = 0; i < 110; i++) { const d = r(), y = y0 + 6 + d * (262 - y0), s = 1 + (d > 0.55 ? 1 : 0); rect(c, flowers[i % flowers.length], r() * 480, y, s, s); }
  for (let i = 0; i < 16; i++) { const d = r(), x = r() * 480, y = y0 + 12 + d * (240 - y0), s = 1.5 + d * 4; c.globalAlpha = 0.4; oval(c, deep, x + 1, y + s * 0.5, s * 1.4, s * 0.6); c.globalAlpha = 1; oval(c, '#8c8078', x, y, s, s * 0.6); oval(c, '#c4b8a4', x - s * 0.2, y - s * 0.2, s * 0.6, s * 0.3); }
}

export function bird(c, x, y, s, f, i, col) {
  const up = Math.sin(f / 1.6 + i * 2) * 4 * s;
  stroke(c, col, [[x - 7 * s, y - up], [x - 2 * s, y - s], [x, y]], 1); stroke(c, col, [[x, y], [x + 2 * s, y - s], [x + 7 * s, y - up]], 1); rect(c, col, x - 1, y, 3, 1);
}

// A column of smoke that climbs, leans with the wind and thins out. r: puff size at the foot, h: how high.
export function smoke(c, x, y, f, { r = 4, h = 46, lean = 14, n = 12, cols = ['#a87c94', '#dcb0b0', '#fff0dc'], k = 1, seed = 0 } = {}) {
  const puffs = [];
  for (let i = 0; i < n; i++) { const q = ((f * 0.5 + i * 40 / n) % 40) / 40; puffs.push([q, x + lean * q ** 1.4 + Math.sin(f / 9 + q * 7 + seed) * r * 0.7 * q, y - h * q, r * (0.5 + q * 1.5)]); }
  puffs.sort((p, q) => q[0] - p[0]);
  for (const [q, a, b, p] of puffs) { c.globalAlpha = k * 0.55 * (1 - q) ** 0.8; oval(c, cols[0], a + p * 0.2, b + p * 0.25, p, p * 0.85); oval(c, cols[1], a, b, p * 0.85, p * 0.7); oval(c, cols[2], a - p * 0.25, b - p * 0.25, p * 0.45, p * 0.35); }
  c.globalAlpha = 1;
}

export function flame(c, x, y, w, h, f, seed) {
  for (const [col, k] of [['#c82c20', 1], ['#f07028', 0.78], ['#ffb840', 0.54], ['#fff4b0', 0.28]]) for (let i = 0; i < 3; i++) {
    const lick = h * k * (0.62 + 0.38 * Math.abs(Math.sin(f * 0.8 + i * 1.9 + seed))) * (i === 1 ? 1 : 0.7), fx = x + (i - 1) * w * 0.28, t = Math.sin(f * 0.7 + i + seed) * w * 0.14;
    poly(c, col, curve([[fx - w * 0.3 * k, y], [fx - w * 0.26 * k, y - lick * 0.4], [fx + t, y - lick], [fx + w * 0.24 * k, y - lick * 0.42], [fx + w * 0.3 * k, y], [fx, y + 1]], true, 5));
  }
}

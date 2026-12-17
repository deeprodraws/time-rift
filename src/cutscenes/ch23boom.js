// Chapter 23, shot 1: a New York street at sunset, 1928. Facts from Stearns 8th ed.,
// chapter 23: the boom, the skyscraper craze of 1928-29, jazz, radio, the dance
// crazes, and the new freedoms of young women. One light: the low sun at the far end
// of the street. Faces toward it are warm, everything else is violet.
// Original art, painted in code.

import { rect, poly, oval, curve, stroke, onto, rnd, wash } from '../core/anime.js';
import { W, H, ease, zoomTo } from './kit.js';
import { thread } from './smoke.js';
import { tone, hash, sheet, camera, glow, sky, sideWall, frontWall, houseFront, person, water } from './scenery.js';
import { tones, sheetOf, bigHead, strands } from './closeup.js';
import { signText, motorCar, shade } from './ch23kit.js';

const CAM = camera(262, 160), SUN = [262, 138], HAZE = '#f0987c';

// ---------------------------------------------------------------- towers

// A setback skyscraper: tiers from the street up, each [width, height]. The side that
// faces the sun is warm. crown: 'spire', 'fan' or 'flat'.
function skyscraper(c, cx, base, tiers, col, far, crown, seed) {
  const sunward = cx < SUN[0] ? 1 : -1, t = v => tone(v, HAZE, far);
  let y = base;
  tiers.forEach(([w, h], n) => {
    const x = Math.round(cx - w / 2), top = y - h, face = tone(col, '#181038', 0.15), side = Math.max(3, Math.round(w * 0.28)), sx = sunward > 0 ? x + w - side : x;
    rect(c, t(face), x, top, w, h); rect(c, t(tone(col, '#ffb070', 0.5)), sx, top, side, h);
    for (let px = x + 3; px < x + w - 2; px += 4) {
      const onSide = px >= sx && px < sx + side;
      rect(c, t(tone(onSide ? '#ffd090' : face, '#08041c', onSide ? 0.25 : 0.3)), px - 1, top + 3, 1, h - 3);             // piers and the shadow beside them
      for (let py = top + 5; py < y - 3; py += 5) rect(c, hash(px, py, seed) > 0.72 ? t('#ffe4a0') : t(onSide ? '#a85c68' : '#241c48'), px, py, 2, 3);
    }
    for (let py = top + 22; py < y - 6; py += 25) rect(c, t(tone(col, '#ffe0b0', 0.25)), x, py, w, 1);
    rect(c, t('#ffd8a8'), x - 1, top, w + 2, 1); rect(c, t(tone(col, '#181038', 0.4)), x - 1, top + 1, w + 2, 2);        // cornice
    rect(c, t('#ffe0a0'), sunward > 0 ? x + w - 1 : x, top, 1, h);
    y = top;
  });
  const w = tiers[tiers.length - 1][0];
  if (crown === 'fan') {                             // a crown of steel arches, one inside the next
    for (let i = 0; i < 4; i++) {
      const rx = w / 2 - i * w * 0.11, ry = 11 - i, yy = y - i * 6;
      poly(c, t(i % 2 ? '#c89090' : '#f4c4a0'), curve([[cx - rx, yy], [cx - rx * 0.8, yy - ry * 0.7], [cx, yy - ry], [cx + rx * 0.8, yy - ry * 0.7], [cx + rx, yy]]));
      for (let k = -2; k <= 2; k++) poly(c, t('#382850'), [[cx + k * rx * 0.34 - 1.5, yy], [cx + k * rx * 0.3, yy - ry * 0.6 + Math.abs(k)], [cx + k * rx * 0.34 + 1.5, yy]]);
    }
    stroke(c, t('#ffe8c0'), [[cx, y - 24], [cx, y - 46]], 2, 1);
  }
  if (crown === 'spire') { rect(c, t(col), cx - 3, y - 8, 6, 8); rect(c, t('#ffe0a8'), cx + 1, y - 8, 2, 8); poly(c, t(col), [[cx - 3, y - 8], [cx, y - 26], [cx + 3, y - 8]]); stroke(c, t('#ffe8c0'), [[cx + 1, y - 22], [cx + 2, y - 9]], 1); }
  if (crown === 'flat') { rect(c, t('#2c1c40'), cx - 8, y - 9, 10, 9); poly(c, t('#2c1c40'), [[cx - 9, y - 9], [cx - 3, y - 15], [cx + 3, y - 9]]); rect(c, t('#f0a878'), cx + 1, y - 9, 1, 9); }
}

// A frame of bare steel going up, red with primer: floors not yet closed in.
function steel(c, x0, x1, top, base, far) {
  const t = v => tone(v, HAZE, far);
  for (let y = base; y > top; y -= 9) { rect(c, t('#6c3448'), x0, y, x1 - x0, 2); rect(c, t('#f0906c'), x0, y, x1 - x0, 1); for (let x = x0; x < x1 - 8; x += 11) stroke(c, t('#8c4454'), [[x, y], [x + 11, y - 9]], 1); }
  for (let x = x0; x <= x1; x += 11) { rect(c, t('#5c2c44'), x, top - (hash(x, 1) * 8 | 0), 2, base - top + 8); rect(c, t('#ffa878'), x + 1, top - (hash(x, 1) * 8 | 0), 1, base - top + 8); }
}

// ---------------------------------------------------------------- the street

const lamp = (t, u, up, z) => tone(tone(t, '#141038', Math.max(0.08, 0.5 - (z - 1) * 0.2)), '#ffa060', Math.max(0, (z - 1.15) * 0.24));
const lit = seed => (i, j) => hash(i, j, seed) > (j === 0 ? 0.25 : 0.66) ? 'lit' : 'dark';

function walls(c) {
  // [which side, near z, far z, roof height, brick, trim, seed]; far blocks first
  for (const [k, z0, z1, top, col, trim, seed] of [
    [-268, 2.3, 3.3, -170, '#8c5c70', '#c8a8a0', 3], [224, 2.2, 3.1, -130, '#a8685c', '#d0b0a0', 8],
    [-268, 1.55, 2.3, -128, '#b0705c', '#d8b8a0', 5], [224, 1.5, 2.2, -186, '#7c6480', '#c0a8b0', 9],
    [-268, 0.86, 1.55, -172, '#7c5468', '#b89c9c', 7], [224, 0.86, 1.5, -150, '#8c4c4c', '#c4a498', 11]]) {
    sideWall(c, CAM, { k, z0, z1, top, foot: 62, deep: 240, haze: HAZE, far: 0.09, paint: houseFront({ col, trim, foot: 62, h: 62 - top, bay: 36, floor: 34, seed, doors: 4, win: lit(seed), lamp, glassCol: '#201c44' }) });
    // the roof line catches the sun
    stroke(c, '#ffd0a0', [[CAM.x(k, z0), CAM.y(top, z0)], [CAM.x(k, z1), CAM.y(top, z1)]], 1);
  }
}

// A cloth awning over a shop, seen along a side wall.
function awning(c, k, z0, z1, col, stripe) {
  const P = (z, v, out = 0) => [CAM.x(k - Math.sign(k) * out, z), CAM.y(v, z)];
  for (let i = 0; i < 8; i++) {
    const a = z0 + (z1 - z0) * i / 8, b = z0 + (z1 - z0) * (i + 1) / 8, col2 = i % 2 ? stripe : col;
    poly(c, tone(col2, '#ffb070', 0.2), [P(a, 6), P(b, 6), P(b, 20, 34), P(a, 20, 34)]);
    poly(c, tone(col2, '#181038', 0.3), [P(a, 20, 34), P(b, 20, 34), P((a + b) / 2, 27, 34)]);
  }
  stroke(c, '#201428', [P(z0, 6), P(z0, 20, 34)], 1);
}

// The club's signboard on the left wall. on: which bulbs are alight.
const BULBS = [];
for (let x = 368; x <= 452; x += 7) BULBS.push([x, 89], [x, 123]);
for (let y = 96; y < 123; y += 7) BULBS.push([368, y], [452, y]);
function sign(c) {
  stroke(c, '#1c1028', [[456, 84], [440, 90]], 2); stroke(c, '#1c1028', [[456, 120], [446, 122]], 2);
  rect(c, '#1c1030', 365, 86, 91, 41); rect(c, '#501c44', 367, 88, 87, 37); rect(c, '#782850', 371, 92, 79, 29); rect(c, '#f8b878', 371, 92, 79, 1); rect(c, '#f8c890', 365, 86, 2, 41);
  signText(c, 'JAZZ', 412, 102, '#a83c5c', 3); signText(c, 'JAZZ', 411, 101, '#fff0c0', 3); signText(c, 'CLUB', 411, 119, '#ffb070');
}

function street(c) {
  // road and sidewalks in perspective, wet from an afternoon shower
  wash(c, ['#c86c68', '#7c4460', '#4c2c54', '#2c1c40', '#1c1430'], 178, H);
  const G = (k, z) => [CAM.x(k, z), CAM.y(62, z)];
  for (const s of [-1, 1]) {
    const k = s < 0 ? -268 : 224, inner = s < 0 ? -150 : 150;
    poly(c, '#644058', [G(k, 0.6), G(k, 3.4), G(inner, 3.4), G(inner, 0.6)]);
    for (let z = 0.62; z < 3.4; z *= 1.1) stroke(c, '#3c2444', [G(k, z), G(inner, z)], 1);
    for (const f of [0.35, 0.68]) stroke(c, '#3c2444', [G(k + (inner - k) * f, 0.6), G(k + (inner - k) * f, 3.4)], 1);
    stroke(c, '#f0a880', [G(inner, 0.6), G(inner, 3.4)], 1); stroke(c, '#20102c', [[G(inner, 0.6)[0] - s, G(inner, 0.6)[1] + 3], [G(inner, 3.4)[0] - s, G(inner, 3.4)[1] + 1]], 2);
  }
  for (let z = 0.7; z < 3.4; z += 0.3) poly(c, tone('#d8a070', '#4c2c54', 0.2), [G(-3, z), G(3, z), G(3, z + 0.14), G(-3, z + 0.14)]);
  const r = rnd(31);
  for (let i = 0; i < 900; i++) { const y = 180 + Math.pow(r(), 0.7) * 90, k = (y - 176) / 94; rect(c, r() > 0.6 ? '#f0a890' : '#180c2c', r() * W, y, 1 + k * 4, 1); }
}

// The wet road mirrors the sky and the lit windows in broken streaks.
function reflections(c, src) {
  for (let y = 182; y < 252; y++) {
    const k = (y - 182) / 70, sy = Math.round(181 - (y - 182) * 1.7), dx = Math.round(Math.sin(y * 1.7) * (1 + k * 4));
    c.globalAlpha = (y % 3 ? 0.36 : 0.14) * (1 - k * 0.6);
    const w0 = 130 - k * 110, w1 = 150 + k * 100;
    c.drawImage(src, SUN[0] - w0, sy, w0 + w1, 1, SUN[0] - w0 + dx, y, w0 + w1, 1);
  }
  c.globalAlpha = 1;
}

function streetLamp(c, x, foot, h) {
  const s = h / 80;
  shade(c, x, foot, 9 * s);
  rect(c, '#1c1228', x - 1.5 * s, foot - h, 3 * s, h); rect(c, '#f0a880', x + 1.5 * s - 1, foot - h, 1, h);
  poly(c, '#1c1228', [[x - 4 * s, foot], [x - 2 * s, foot - 10 * s], [x + 2 * s, foot - 10 * s], [x + 4 * s, foot]]);
  for (const d of [-1, 1]) {
    stroke(c, '#1c1228', curve([[x, foot - h + 8 * s], [x + d * 8 * s, foot - h + 2 * s], [x + d * 11 * s, foot - h + 6 * s]]), 1);
    glow(c, '#ffd890', x + d * 11 * s, foot - h + 10 * s, 13 * s, 13 * s, 0.45);
    oval(c, '#ffe8b0', x + d * 11 * s, foot - h + 10 * s, 3.4 * s, 4 * s); oval(c, '#fffbe8', x + d * 11 * s, foot - h + 9 * s, 2 * s, 2.4 * s); rect(c, '#1c1228', x + d * 11 * s - 4 * s, foot - h + 5 * s, 8 * s, 2 * s);
  }
  oval(c, '#1c1228', x, foot - h - 2 * s, 3 * s, 3 * s);
}

// ---------------------------------------------------------------- people

const WARM = { glowCol: '#ffb878', darkCol: '#241444' };
const COATS = ['#5c4c70', '#8c5050', '#4c5c78', '#a07050', '#6c4868', '#3c6468', '#b08890'];

// A walker on the far pavement. women wear short dresses and close hats.
function walker(c, x, y, h, i, step) {
  const woman = hash(i, 1) > 0.55, dir = i % 2 ? 1 : -1;
  shade(c, x, y, h * 0.2);
  person(c, x, y, h, { ...WARM, view: 'side', dir, light: x < SUN[0] ? 1 : -1, coat: COATS[(i * 3) % 7], legs: woman ? '#c89078' : '#34283c', gown: false, hat: woman ? 'cap' : i % 3 ? 'felt' : 'straw', hatCol: woman ? COATS[(i * 5) % 7] : i % 3 ? '#382c3c' : '#d8b070', hair: '#30181c', arm: 'down', ph: step ? 1.4 + i : -1.4 + i });
}

// The pair dancing on the sidewalk: the new steps from the clubs.
function dancers(c, v) {
  const ph = [1.3, 0.3, -1.3, -0.3][v], hop = v % 2 ? 2 : 0;
  shade(c, 140, 216, 20); shade(c, 166, 216, 18);
  person(c, 138, 215 - hop, 76, { ...WARM, view: 'side', dir: 1, light: 1, coat: '#4c3c64', legs: '#2c2444', skin: '#c8906c', hair: '#20121c', arm: 'up', ph: ph + 1 });
  person(c, 170, 215 - (2 - hop), 70, { ...WARM, view: 'side', dir: -1, light: 1, coat: '#e0485c', legs: '#d8a088', gown: false, skin: '#e8b090', hair: '#38161c', hat: 'cap', hatCol: '#f0c058', sash: '#f8e0a0', arm: 'cheer', ph: ph - 1 });
  // her short dress and its fringe, swinging
  const d = 2 - hop, sw = Math.sin(ph * 2) * 2;
  poly(c, '#e0485c', [[163, 180 - d], [177, 180 - d], [181 + sw, 193 - d], [160 + sw, 193 - d]]);
  poly(c, '#8c2450', [[171, 182 - d], [177, 180 - d], [181 + sw, 193 - d], [173 + sw, 193 - d]]);
  stroke(c, '#ffb080', [[163, 180 - d], [160 + sw, 193 - d]], 1);
  for (let x = 160; x < 182; x += 2) stroke(c, x % 4 ? '#f0c058' : '#b82c4c', [[x + sw, 193 - d], [x + sw * 2 + Math.sin(ph * 2 + x) * 1.6, 199 - d]], 1);
}

// A man with a saxophone at the corner, his case open for coins.
function saxman(c, v) {
  const sway = v % 2, x = 402, y = 221;
  shade(c, x, y, 24);
  poly(c, '#2c1828', [[432, 214], [466, 214], [470, 222], [428, 222]]); poly(c, '#8c2c44', [[434, 215], [464, 215], [466, 219], [432, 219]]);
  for (const [a, b] of [[440, 217], [446, 218], [455, 216]]) { rect(c, '#ffd870', a, b, 2, 1); }
  person(c, x, y, 86, { ...WARM, view: 'side', dir: -1, light: -1, coat: '#6c4c74', legs: '#3c3050', skin: '#8c5440', hair: '#1c101c', hat: 'felt', hatCol: '#b06850', sash: '#f0e0c0', arm: 'carry', bend: 0.06 + sway * 0.05, ph: sway * 1.4,
    hold: (g, hx, hy, s) => {
      const mx = hx + 9 * s - sway, my = hy - 33 * s + sway;
      stroke(g, '#5c3820', curve([[mx, my], [hx + 1, hy - 14 * s], [hx - 2, hy + 6 * s], [hx - 6, hy + 14 * s], [hx - 14 * s, hy + 6 * s], [hx - 15 * s, hy - 2]]), 5);
      stroke(g, '#f0b040', curve([[mx, my], [hx + 1, hy - 14 * s], [hx - 2, hy + 6 * s], [hx - 6, hy + 14 * s], [hx - 14 * s, hy + 6 * s], [hx - 15 * s, hy - 2]]), 3);
      oval(g, '#f8c858', hx - 15 * s, hy - 3, 5, 3); oval(g, '#6c4420', hx - 15 * s, hy - 3, 3, 1.6);
      for (let i = 0; i < 4; i++) rect(g, '#fff4c0', hx - 1, hy - 10 * s + i * 5 * s, 2, 1);
      oval(g, '#8c5440', hx, hy, 3.4, 3.6);                       // the hand over the keys
    } });
}

// ---------------------------------------------------------------- the young woman

const SK = tones('#eab090', '#b4707c', '#ffd4b0'), PW = 180, PH = 200;
function flapper(A, blink, talk) {
  return A.bake(`c23_flapper_${blink}${talk}`, PW, PH, c => {
    const sheet = sheetOf(c, PW, PH), r = rnd(8);
    sheet(g => {                                        // a beaded dress of green silk
      poly(g, '#2c7470', curve([[10, 210], [22, 156], [50, 128], [78, 116], [112, 116], [138, 130], [158, 162], [166, 210]], true));
      onto(g, () => {
        poly(g, '#1c4858', [[0, 100], [66, 100], [52, 160], [62, 210], [0, 210]]);
        for (let y = 130; y < 200; y += 6) for (let x = 24 + (y % 12 ? 3 : 0); x < 164; x += 7) rect(g, x > 120 ? '#ffd890' : x > 70 ? '#68c8a8' : '#3c8c8c', x, y + (x % 3), 2, 2);
        stroke(g, '#f0b888', curve([[120, 120], [140, 134], [158, 166], [164, 205]]), 3, 2);
      });
    });
    sheet(g => { poly(g, SK.skin, [[80, 108], [112, 108], [116, 124], [106, 146], [92, 152], [80, 130]]); onto(g, () => { poly(g, SK.shade, [[76, 108], [88, 108], [92, 152], [76, 140]]); stroke(g, SK.light, [[112, 112], [116, 124], [108, 140]], 2); }); }, null);
    bigHead(c, sheet, { t: SK, blink, talk, look: [2.4, 0], iris: '#3c6c5c', brow: '#3c1c1c', browW: 2, jaw: 'soft', nose: 0, lip: '#c8283c', lash: 1, blush: 0.34, eye: 6 });
    stroke(c, '#c87c80', curve([[78, 66], [86, 62], [96, 64]]), 2); stroke(c, '#c87c80', curve([[108, 65], [114, 62], [120, 64]]), 2);        // painted lids
    sheet(g => {                                        // bobbed hair, curled onto the cheek
      poly(g, '#4c1c24', curve([[50, 52], [66, 40], [88, 42], [82, 58], [74, 72], [74, 90], [80, 100], [90, 103], [86, 110], [70, 112], [54, 102], [46, 78]], true));
      onto(g, () => { strands(g, ['#a84838', '#2c0c18'], [[[62, 48], [54, 76], [64, 104]], [[72, 46], [62, 74], [74, 106]], [[82, 46], [70, 70], [70, 94], [86, 106]], [[56, 56], [50, 80], [58, 98]]], 2, 1); });
    });
    stroke(c, '#4c1c24', curve([[74, 80], [77, 92], [84, 96], [89, 92], [86, 89]]), 3, 1);
    sheet(g => {                                        // a close bell hat with a band and a flower
      poly(g, '#c84860', curve([[46, 64], [48, 38], [64, 22], [90, 16], [114, 22], [128, 38], [132, 56], [122, 54], [100, 51], [76, 55], [58, 66], [50, 72]], true));
      onto(g, () => {
        poly(g, '#7c2450', curve([[40, 20], [70, 18], [62, 40], [64, 66], [40, 74]], true));
        stroke(g, '#f89888', curve([[96, 18], [116, 26], [128, 42], [131, 54]]), 3, 2);
        for (let i = 0; i < 200; i++) rect(g, i % 2 ? '#d86068' : '#a43458', 46 + r() * 86, 18 + r() * 40, 2, 1);
        stroke(g, '#3c2040', curve([[46, 57], [70, 46], [100, 41], [132, 49]]), 7); stroke(g, '#f0c058', curve([[46, 53], [70, 42], [100, 37], [132, 45]]), 1);
      });
    });
    sheet(g => {
      for (let i = 0; i < 6; i++) { const a = i * 1.05 + 0.3; oval(g, i % 2 ? '#f8d8b0' : '#f0b080', 64 + Math.cos(a) * 6, 48 + Math.sin(a) * 6, 5, 5); }
      oval(g, '#f0c058', 64, 48, 4, 4); rect(g, '#fff4c0', 65, 46, 2, 2);
    });
    oval(c, '#3c2040', 62, 92, 3, 3); stroke(c, '#f0c058', [[62, 94], [62, 104]], 1); oval(c, '#68c8a8', 62, 107, 3.4, 4); rect(c, '#e8fff0', 63, 105, 1, 1);
    for (let i = 0; i <= 16; i++) {                      // two loops of pearls
      const k = i / 16; for (const [deep, off] of [[24, 0], [50, 3]]) { const x = 72 + off + k * (50 - off), y = 122 + Math.sin(k * Math.PI) * deep + k * -4; oval(c, '#7c5868', x, y, 3, 3); oval(c, '#f4e4dc', x, y - 0.5, 2.2, 2.2); rect(c, '#ffffff', x + 1, y - 2, 1, 1); }
    }
    sheet(g => {                                        // a fur collar over one shoulder
      poly(g, '#c8a890', curve([[18, 166], [30, 140], [52, 124], [74, 116], [82, 126], [66, 144], [44, 156], [30, 176]], true));
      onto(g, () => { for (let i = 0; i < 160; i++) { const x = 18 + r() * 66, y = 116 + r() * 58; stroke(g, i % 3 ? '#8c6870' : '#f8e0c0', [[x, y], [x - 2, y + 4]], 1); } });
    });
  });
}

// ---------------------------------------------------------------- the shot

export function boom(A) {
  const back = c => {
    sky(c, { cols: ['#241c58', '#4c3478', '#9c4c80', '#e8786c', '#fcb070', '#ffe0a0'], y1: 178, stars: 30, seed: 12, sun: { at: SUN, r: 17, col: '#ffe8a0', reach: 10 },
      clouds: [[60, 34, 1.1, 4, ['#54386c', '#a85878', '#ffb888'], [0.7, 0.6]], [204, 30, 1.5, 9, ['#54386c', '#b05c74', '#ffc090'], [0.3, 0.8]], [392, 42, 1.3, 15, ['#54386c', '#a85878', '#ffb888'], [-0.7, 0.6]], [300, 88, 0.6, 6, ['#b86478', '#f09078', '#ffe0a8'], [-0.6, 0.4]]] });
  };
  const far = c => {
    const r = rnd(19);
    for (let x = 120; x < 400; x += 12 + r() * 8) { const h = 24 + r() * 40, w = 12 + r() * 10; frontWall(c, { x, foot: 182, w, h, s: 0.16, haze: HAZE, fog: 0.62, paint: houseFront({ col: '#6c4470', foot: 0, h: h / 0.16, bay: 34, floor: 40, seed: x | 0, doors: 0, win: (i, j) => hash(i, j, x | 0) > 0.7 ? 'lit' : 'dark' }) }); }
    skyscraper(c, 176, 182, [[34, 68], [26, 36], [16, 20]], '#7c4c78', 0.3, 'spire', 2);
    skyscraper(c, 356, 182, [[40, 56], [30, 30]], '#84507c', 0.34, 'flat', 4);
    skyscraper(c, 310, 182, [[36, 74], [28, 38], [20, 18]], '#6c4474', 0.16, 'fan', 6);       // the crowned one
    skyscraper(c, 217, 182, [[38, 62], [32, 24]], '#70406c', 0.14, 'flat', 8);
    steel(c, 202, 232, 58, 95, 0.14);                                                         // still going up
    // the crane on top of it
    stroke(c, '#4c2440', [[222, 58], [222, 40]], 2); stroke(c, '#4c2440', [[206, 44], [248, 28]], 2); stroke(c, '#ff9c70', [[206, 43], [248, 27]], 1);
    stroke(c, '#4c2440', [[222, 40], [210, 44]], 1); stroke(c, '#4c2440', [[222, 40], [244, 29]], 1); rect(c, '#4c2440', 203, 43, 7, 5);
  };
  const scenery = sheet(c => { back(c); far(c); walls(c); });
  A.image(A.bake('c23_boom_sky', W, H, back));
  A.live((c, f) => {                                    // pigeons, and a mail plane far off
    for (let i = 0; i < 7; i++) { const x = 150 + ((f * 1.3 + i * 13 + (i % 3) * 22) % 240), y = 74 + (i % 4) * 7 + Math.sin(f / 5 + i) * 3, up = (f + i) % 4 < 2 ? -2 : 1; stroke(c, '#4c2c5c', [[x - 3, y + up], [x, y], [x + 3, y + up]], 1); }
    const px = 400 - (f * 0.8) % 300; rect(c, '#4c2c5c', px, 82, 8, 2); rect(c, '#4c2c5c', px + 2, 79, 3, 8); rect(c, '#4c2c5c', px + 8, 80, 1, 3); if (f % 8 < 4) rect(c, '#ffd0a0', px - 1, 82, 1, 1);
  });
  A.image(A.bake('c23_boom_city', W, H, c => {
    far(c);
    street(c); reflections(c, scenery); walls(c);
    awning(c, -268, 1.0, 1.42, '#c84854', '#f4d8b0'); awning(c, 224, 1.02, 1.38, '#3c7c74', '#f4d8b0'); awning(c, 224, 1.66, 2.0, '#d89040', '#8c3c48');
    // signs on the walls
    for (const [x, y, w, text, col] of [[138, 112, 46, 'RADIO', '#2c5c68'], [350, 146, 36, 'HOTEL', '#7c3454']]) { rect(c, '#1c1030', x - w / 2 - 2, y - 7, w + 4, 15); rect(c, col, x - w / 2, y - 5, w, 11); rect(c, '#f8b878', x - w / 2, y - 5, w, 1); signText(c, text, x, y, '#fff0c8'); }
    sign(c);
    // fire escapes on the near brick
    for (const y of [46, 72]) { poly(c, '#1c1028', [[420, y], [466, y - 8], [466, y - 5], [420, y + 3]]); for (let x = 422; x < 466; x += 5) rect(c, '#1c1028', x, y - 13 - (x - 420) * 0.17, 1, 13); stroke(c, '#c87870', [[420, y - 13], [466, y - 21]], 1); stroke(c, '#1c1028', [[430, y + 1], [456, y + 22]], 2); }
    streetLamp(c, 196, 190, 40); streetLamp(c, 318, 190, 40);
    motorCar(c, 292, 192, 0.55, -1, '#38545c'); motorCar(c, 232, 186, 0.34, 1, '#7c3c48');
  }));
  const crowd = [0, 1].map(v => A.bake('c23_boom_crowd' + v, W, H, c => {
    let i = 0;
    for (const [x, y, h] of [[206, 185, 24], [188, 188, 28], [334, 187, 26], [352, 192, 32], [168, 193, 34], [374, 199, 40], [144, 196, 36], [118, 203, 44], [352, 205, 48]]) walker(c, x, y, h, ++i, v);
  }));
  const people = A.image(crowd[0], 0, 0);
  const car = A.image(A.bake('c23_boom_car', 90, 52, c => motorCar(c, 44, 48, 1, 1, '#4c2c58')), -90, 150);
  A.live((c, f) => {                                    // marquee bulbs running round, steam from the road, lamp glints
    BULBS.forEach(([x, y], i) => { const on = (i + f) % 3; if (!on) glow(c, '#ffd890', x, y, 5, 5, 0.6); rect(c, on ? '#c88858' : '#fffbe0', x - 1, y - 1, 2, 2); });
    thread(c, f, 270, 206, { h: 40, w: 5, wind: -14, sway: 5, light: [-0.6, -0.4], seed: 3, alpha: 0.6, cols: ['#6c4468', '#b87884', '#f8c8a0'] });
    for (let i = 0; i < 40; i++) { const k = hash(i, 3), y = 190 + k * 50, x = SUN[0] + (hash(i, 4) - 0.5) * (40 + k * 130); if ((f + i * 5) % 17 < 6) rect(c, k < 0.4 ? '#fff0b8' : '#ffb880', x, y, 3 + k * 7, 1); }
    // notes drifting from the saxophone
    for (let i = 0; i < 4; i++) { const k = ((f + i * 12) % 48) / 48, x = 388 - k * 40 + Math.sin(k * 9 + i) * 5, y = 162 - k * 50; if (k < 0.85) { rect(c, '#1c1030', x + 2, y - 8, 3, 9); rect(c, '#fff0b8', x + 3, y - 7, 1, 7); rect(c, '#fff0b8', x + 4, y - 7, 3, 2); oval(c, '#1c1030', x + 1, y, 3.6, 3); oval(c, '#fff0b8', x + 1, y, 2.4, 2); } }
  });
  const folk = [0, 1, 2, 3].map(v => A.bake('c23_boom_front' + v, W, H, c => { dancers(c, v); saxman(c, v); }));
  const front = A.image(folk[0], 0, 0);
  const her = A.image(flapper(A, 0, 0), -38, 48);
  return {
    tick(t, say) {
      people.setTexture(crowd[Math.floor(t / 320) % 2]); front.setTexture(folk[Math.floor(t / 210) % 4]);
      car.setPosition(-90 + (t * 0.05) % (W + 180), 162);
      her.setTexture(flapper(A, t % 3300 > 3160 ? 1 : 0, 0)).setPosition(-38, 48 + (Math.sin(t / 700) > 0 ? 1 : 0));
      zoomTo(A, 1 + 0.07 * ease(t / 8000), 250, 130);
    }
  };
}

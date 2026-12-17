// Chapter 3's animated shots: the kuriltai at dawn where the clans raise Temujin
// as their khagan, the gate of Khwarazm and the shah who scoffed, and the rift
// that opens over the trade road. Their people, animals and tents are in
// ch3people.js. Original art, painted in code.

import { rect, poly, oval, blob, curve, stroke, onto, rnd, wash, mix } from '../core/anime.js';
import { cloud, dust, plume, fire } from './smoke.js';
import { paintedSkin, castTone } from '../core/skin.js';
import { W, H, INK, ease, zoomTo, talkFace, riftTear, heroParty } from './kit.js';
import { HERO_FRAMES } from './heroes.js';
import { hand } from './limbs.js';
import { layer } from './ch2cityfolk.js';
import {
  dk, lt, smear, bust, paintTemujin, paintShah, person3, FOOT, camel, ponyGirl, BEASTS, rider, farCamel,
  ger, standard, tuft, steppe, bird, smoke, flame
} from './ch3people.js';

const clamp = k => k < 0 ? 0 : k > 1 ? 1 : k;

// Everyone on their feet in a shot: list of { who, x, y, dir, off }. Returns pictures that step their cloth.
export function cast(A, make, list, tint = 0x1c0c2c) {
  const all = list.map(p => {
    const sh = A.add(A.scene.add.ellipse(p.x, p.y, 40, 7, tint, 0.4));
    return { ...p, sh, im: A.image(make(A, p.who, p.dir, 0, 0), p.x - 48, p.y - FOOT) };
  });
  for (const p of all) for (let i = 1; i < HERO_FRAMES; i++) make(A, p.who, p.dir, i, 0);
  all.step = (t, v = () => 0) => all.forEach((p, i) => {
    p.im.setTexture(make(A, p.who, p.dir, (Math.floor(t / 150) + (p.off ?? i * 3)) % HERO_FRAMES, v(p))).setPosition(Math.round(p.x) - 48, Math.round(p.y - (p.hop ?? 0)) - FOOT);
    p.sh.setPosition(Math.round(p.x), p.y);
  });
  return all;
}

// A range of mountains: a lit side, a shaded side and snow on every peak.
export function range(c, peaks, base, [col, shade, snow, snowShade]) {
  const line = [[-10, base], ...peaks, [490, base]];
  poly(c, col, [...line, [490, base + 30], [-10, base + 30]]);
  peaks.forEach(([x, y], i) => {
    const R = line[i + 2];
    if (R[1] <= y) return;
    const drop = Math.min(R[1], base) - y;
    poly(c, shade, [[x, y], [x + (R[0] - x) * 0.96, R[1]], [x + (R[0] - x) * 0.5, base], [x + 4, base], [x - 5, y + drop * 0.6], [x + 3, y + drop * 0.3]]);
    if (snow && drop > 12) {
      const s = Math.min(15, drop * 0.5), L = line[i], lx = Math.min(1.7, (x - L[0]) / Math.max(6, L[1] - y)), rx = Math.min(1.7, (R[0] - x) / Math.max(6, R[1] - y));
      poly(c, snow, [[x, y], [x - lx * s, y + s], [x - lx * s * 0.5, y + s * 0.8], [x - lx * s * 0.3, y + s * 1.3], [x, y + s * 0.8], [x + 2, y + s]]);
      poly(c, snowShade, [[x, y], [x + rx * s, y + s], [x + rx * s * 0.6, y + s * 0.8], [x + rx * s * 0.35, y + s * 1.25], [x + 1, y + s * 0.8]]);
    }
  });
}

// ---------------------------------------------------------------- shot 1: the kuriltai, 1206

function steppeDawn(c) {
  wash(c, ['#262a66', '#54489a', '#b4649c', '#f08c84', '#ffc08c', '#ffe4ac'], 0, 130);
  const r = rnd(31);
  for (let i = 0; i < 44; i++) rect(c, i % 4 ? '#c8c0f0' : '#ffffff', r() * W, r() * r() * 50, 1, 1);
  const dawn = ['#7c4488', '#e4788c', '#ffd0a8'], low = ['#c45c80', '#f89c7c', '#ffe8b4'];
  cloud(c, 250, 24, 1.1, dawn, 3); cloud(c, 420, 40, 1.3, dawn, 19); cloud(c, 40, 34, 1.1, dawn, 7); cloud(c, 330, 70, 0.7, low, 12); cloud(c, 214, 84, 0.6, low, 25); cloud(c, 466, 86, 0.7, low, 5);
  for (const [R, k] of [[58, 0.16], [38, 0.22], [25, 0.35]]) { c.globalAlpha = k; oval(c, '#fff0b8', 262, 116, R * 1.2, R); } c.globalAlpha = 1;
  oval(c, '#fff6cc', 262, 116, 14, 14);
  range(c, [[26, 92], [60, 106], [104, 84], [140, 108], [196, 96], [224, 112], [300, 106], [338, 88], [372, 104], [410, 80], [452, 102], [478, 94]], 120, ['#a070a4', '#74508c', '#fff0e0', '#c8a0c0']);
  const near = curve([[-6, 118], [60, 112], [130, 122], [210, 116], [290, 124], [360, 116], [430, 122], [490, 114]]);
  poly(c, '#6c5c7c', [...near, [490, 140], [-6, 140]]); stroke(c, '#e0988c', near, 1);
  steppe(c, 126, 5, ['#d8b864', '#b0a04c', '#7c8040', '#4c5834'], '#f4e094');
  const hill = curve([[170, 142], [240, 130], [320, 136], [400, 128], [490, 134]]);          // the rise the camp stands on
  poly(c, '#c4ac58', [...hill, [490, 150], [170, 150]]); stroke(c, '#fff0a8', hill, 1);
  // the river bends through the grass and holds the sky
  layer(c, g => {
    const a = [[196, 136], [214, 142], [190, 150], [214, 162], [206, 176], [160, 190], [60, 204], [-8, 208]], b = [[-8, 226], [90, 222], [196, 206], [246, 184], [252, 164], [222, 151], [232, 142], [208, 136]];
    poly(g, '#e89c88', [...curve(a), ...curve(b)]);
    onto(g, () => { wash(g, ['#ffd09c', '#e88c84', '#a0648c', '#5c4c84'], 134, 228, 0, 270); for (let i = 0; i < 60; i++) { const y = 138 + r() * 84; rect(g, i % 3 ? '#ffe4b0' : '#7c5088', r() * 250, y, 3 + (y - 130) * 0.1 + r() * 6, 1); } });
  }, '#5c5830');
  // sheep on the slope
  for (let i = 0; i < 24; i++) { const x = 262 + (i * 37) % 210, y = 139 + (i * 7) % 10; c.globalAlpha = 0.35; rect(c, '#3c3420', x - 2, y + 2, 6, 1); c.globalAlpha = 1; oval(c, '#fff4e4', x, y, 2.6, 1.8); rect(c, '#c8b0a8', x - 2, y + 1, 4, 1); rect(c, '#3c2c34', x + 2, y - 1, 2, 2); }
  for (const [x, w, o] of [[270, 36, { band: '#4c7ca8' }], [318, 48, { band: '#c8882c', door: '#3c7c8c' }], [462, 54, { band: '#4c7ca8', door: '#c84c34' }]]) { c.globalAlpha = 0.4; oval(c, '#3c3420', x + 8, 154 + w * 0.1, w * 0.62, 4); c.globalAlpha = 1; ger(c, x, 154 + w * 0.1, w, { sun: -1, ...o }); }
  c.globalAlpha = 0.4; oval(c, '#3c3420', 404, 174, 66, 6); c.globalAlpha = 1;
  ger(c, 396, 173, 112, { sun: -1 });
  // an ox cart with the khan's bales
  layer(c, g => {
    poly(g, '#a87040', [[322, 160], [352, 158], [351, 166], [323, 168]]); onto(g, () => { for (let i = 0; i < 6; i++) rect(g, '#6c4028', 324 + i * 5, 156, 1, 14); rect(g, '#e0a860', 320, 159, 34, 1); });
    for (const [x, col] of [[328, '#b83c40'], [338, '#3c7c8c'], [346, '#d8a03c']]) { oval(g, col, x, 155, 6, 5); oval(g, lt(col, 0.4), x - 1, 153, 3, 1.6); rect(g, dk(col, 0.4), x, 150, 1, 10); }
  });
  layer(c, g => { for (const [R, col] of [[9, '#8c5834'], [6.6, '#c8a870']]) oval(g, col, 337, 170, R, R); oval(g, '#a0a050', 337, 170, 6, 6); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; stroke(g, '#8c5834', [[337, 170], [337 + Math.cos(a) * 7, 170 + Math.sin(a) * 7]], 1); } oval(g, '#5c3424', 337, 170, 2, 2); });
}

function kuriltai(A) {
  let now = 0, rode = -1, cheered = -1;
  A.image(A.bake('c3_dawn', W, H, steppeDawn));
  const blades = Array.from({ length: 54 }, (_, i) => { const R = rnd(i + 90); return [R() * W, 190 + R() * 76, R()]; });
  A.live((c, f) => {
    for (let i = 0; i < 26; i++) if ((f + i * 5) % 9 < 6) { const y = 150 + (i * 13) % 70, x = y < 178 ? 214 + (i * 7) % 24 : (i * 41) % 190; rect(c, i % 4 ? '#fff0c0' : '#ffffff', x + Math.sin(f / 5 + i) * 3, y, 3 + i % 5, 1); }
    for (const [x, y, s] of [[270, 136, 3], [318, 131, 4], [396, 107, 6], [462, 127, 4]]) smoke(c, x, y, f + x, { r: s * 0.8, h: 24 + s * 6, lean: 12 + s * 3, k: 0.9, light: [-0.8, 0.3] });
    for (let i = 0; i < 6; i++) bird(c, ((i * 96 + f * (1.1 + i * 0.15)) % 540) - 30, 26 + (i * 23) % 58, 0.55 + (i % 3) * 0.12, f, i, '#4c3468');
    blades.forEach(([x, y, k]) => { if (y < 212) tuft(c, x, y, 6 + k * 5, Math.sin(f / 4 - x * 0.04) * 2.2, ['#5c6834', '#a8a450', '#e8d484']); });
  });
  const clan = cast(A, person3, [{ who: 'chief', x: 246, y: 206, dir: -1 }, { who: 'lady', x: 302, y: 204, dir: -1 }, { who: 'guard', x: 362, y: 205, dir: -1 }, { who: 'archer', x: 434, y: 207, dir: -1 }]);
  const girl = A.image(ponyGirl(A, 0, false), 520, 128);
  A.live((c, f) => {
    if (rode < 0) return;
    dust(c, f, girl.x + 30, 223, { len: 78, h: 22, r: 12, n: 11, life: 18, cols: ['#8c7048', '#c4a860', '#e8d090', '#fff4c8'], light: [0.4, -1] });
  });
  A.live((c, f) => blades.forEach(([x, y, k]) => y >= 212 && tuft(c, x, y, 7 + k * 6 + (y - 190) * 0.06, Math.sin(f / 4 - x * 0.04) * 2.6, ['#5c6834', '#a8a450', '#e8d484'])));
  A.image(A.bake('c3_cairn', W, H, c => {            // the standard is planted in a cairn of stones tied with blue silk
    c.globalAlpha = 0.4; oval(c, '#2c2c18', 202, 212, 24, 4); c.globalAlpha = 1;
    layer(c, g => { rect(g, '#7c5230', 193, 36, 7, 174); onto(g, () => { rect(g, '#b8844c', 194, 36, 2, 174); rect(g, '#54341e', 198, 36, 2, 174); for (const y of [84, 122, 160]) { rect(g, '#c8323c', 192, y, 9, 8); rect(g, '#e8bc48', 192, y, 9, 2); } }); });
    const r = rnd(4); for (const [y, n, w] of [[199, 2, 8], [204, 4, 7], [209, 5, 8]]) for (let i = 0; i < n; i++) layer(c, g => { const x = 196.5 + (i - (n - 1) / 2) * w; oval(g, ['#8c8490', '#a89ca0', '#746c80'][(i + y) % 3], x, y, w * 0.62, 4.4); onto(g, () => { oval(g, '#d0c4bc', x - 1, y - 2, 2.6, 1.4); rect(g, '#544c64', x - 6, y + 2, 14, 3); for (let k = 0; k < 2; k++) rect(g, '#6c9c5c', x - 3 + r() * 5, y + r() * 2, 1, 1); }); });
    layer(c, g => { stroke(g, '#3c84c8', [[191, 176], [202, 180]], 5); poly(g, '#3c84c8', [[200, 178], [206, 184], [208, 200], [203, 201], [199, 184]]); onto(g, () => { stroke(g, '#a0d4f0', [[191, 175], [202, 179]], 1); stroke(g, '#245c98', [[203, 184], [205, 200]], 1); }); });
  }));
  A.live((c, f) => standard(c, 196, 38, f));
  const man = A.image(bust(A, 'c3_tem_00', false, c => paintTemujin(c, 0, 0)), 2, 46);
  for (let i = 0; i < BEASTS; i++) ponyGirl(A, i, false);
  return {
    tick(t, say) {
      now = t;
      if (say.line >= 1 && rode < 0) rode = t;
      if (say.line >= 2 && cheered < 0) cheered = t;
      const gx = rode < 0 ? 600 : 90 + (now - rode) / 1000 * 92;                    // she gallops past in front of the chiefs
      girl.setTexture(ponyGirl(A, Math.floor(t / 75) % BEASTS, false)).setPosition(Math.round(gx), 128).setVisible(rode >= 0 && gx < 500);
      const up = cheered >= 0;
      clan.forEach((p, i) => { p.hop = up ? Math.max(0, Math.sin((t - cheered) / 170 - i * 0.9)) * 4 * clamp((4200 - (t - cheered)) / 1200) : 0; });
      clan.step(t, p => up && p.who !== 'lady' ? 1 : 0);
      const [, blink, sway] = talkFace(t, false, 1);
      man.setTexture(bust(A, `c3_tem_${blink}${sway}`, false, c => paintTemujin(c, blink, sway)));
      zoomTo(A, 1 + 0.05 * ease(t / 9000), 160, 60);
    }
  };
}

// ---------------------------------------------------------------- shot 2: the gate of Khwarazm, 1218

const TILE = ['#14485c', '#1c6c84', '#2c94a4', '#58bcc0', '#a8e4d8'];
// A ribbed turquoise dome lit from the left, standing on a ring of windows.
function tiledDome(c, cx, base, r) {
  const ry = r * 1.15;
  for (let y = 0; y < ry; y++) {
    const k = y / ry, half = r * Math.sqrt(1 - k ** 2.4) * (1 + 0.09 * Math.sin(k * 5));
    for (let x = -half; x < half; x++) { const u = x / half, rib = Math.sin(Math.asin(clamp((u + 1) / 2) * 2 - 1) * 9); const l = -u * 0.6 + k * 0.4 + rib * 0.22 + 0.4; rect(c, TILE[Math.max(0, Math.min(4, Math.floor(l * 4 + ((Math.round(x) + y) % 2) * 0.35)))], cx + x, base - y); }
  }
  rect(c, '#f0d070', cx - 1, base - ry - 9, 2, 10); oval(c, '#f0d070', cx, base - ry - 2, 2.4, 2.4); oval(c, '#fff4c0', cx, base - ry - 6, 1.4, 1.4);
}
const CLAY = '#cc9c6c', CLAYLIT = '#f0c88c', CLAYDK = '#8c5c50';
// Rammed earth and baked brick, course by course. seed keeps each wall its own.
function bricks(c, x, y, w, h, col, seed) {
  const r = rnd(seed); rect(c, col, x, y, w, h);
  for (let j = 0; j * 3 < h; j++) for (let i = -(j % 2) * 3; i < w; i += 6) {
    const k = r(), a = Math.max(0, i), b = Math.min(w, i + 5); if (b <= a) continue;
    if (k > 0.72) rect(c, mix(col, CLAYLIT, 0.5), x + a, y + j * 3, b - a, 2); else if (k < 0.24) rect(c, mix(col, CLAYDK, 0.35), x + a, y + j * 3, b - a, 2);
    rect(c, mix(col, CLAYDK, 0.4), x + a, y + j * 3 + 2, b - a, 1); if (i + 5 < w && i + 5 >= 0) rect(c, mix(col, CLAYDK, 0.4), x + i + 5, y + j * 3, 1, 3);
  }
}
// A round brick minaret with bands of patterned tile, lit from the left.
function minaret(c, x, base, h, w) {
  layer(c, g => {
    for (let y = 0; y < h; y++) {
      const half = w / 2 * (1 - 0.28 * y / h), band = Math.floor(y / 7) % 3;
      for (let a = -half; a < half; a++) {
        const u = a / half, l = u < -0.45 ? 0 : u < 0.2 ? 1 : u < 0.65 ? 2 : 3, p = Math.round(a * 1.2 + (u > 0 ? 1 : -1) * 0);
        let col = ['#f4d098', '#d8a878', '#a87460', '#74485c'][l];
        if (band === 1) { const q = (Math.abs(p) + y) % 4; if (q < 2) col = TILE[3 - l]; } else if ((p + (y >> 1) * 2) % 4 === 0) col = mix(col, '#5c3048', 0.3);
        rect(g, col, x + a, base - y);
      }
    }
    const t = base - h; rect(g, '#e0b080', x - w * 0.55, t - 2, w * 1.1, 4); rect(g, CLAYLIT, x - w * 0.55, t - 2, w * 0.4, 1); rect(g, '#8c5860', x + w * 0.2, t - 1, w * 0.35, 3);
    for (let i = -1; i <= 1; i++) rect(g, '#d8a878', x + i * w * 0.3 - 1, t - 9, 2, 7); rect(g, '#4c2840', x - w * 0.24, t - 8, w * 0.2, 6); rect(g, '#4c2840', x + w * 0.06, t - 8, w * 0.2, 6);
  });
  layer(c, g => tiledDome(g, x, base - h - 9, w * 0.4));
}

function city(c) {
  wash(c, ['#2c2054', '#643068', '#b04464', '#ec7448', '#ffac58', '#ffdc90'], 0, 136);
  const r = rnd(8), dusk = ['#5c2c5c', '#b84c5c', '#f8946c'], low = ['#a83c54', '#e87850', '#ffd08c'];
  cloud(c, 60, 28, 1.2, dusk, 11); cloud(c, 226, 20, 1.1, dusk, 4); cloud(c, 396, 34, 1.4, dusk, 20); cloud(c, 120, 66, 0.7, low, 2); cloud(c, 24, 84, 0.6, low, 31); cloud(c, 330, 66, 0.8, low, 9);
  for (const [R, k] of [[46, 0.2], [30, 0.3]]) { c.globalAlpha = k; oval(c, '#fff0b0', 52, 122, R * 1.2, R); } c.globalAlpha = 1; oval(c, '#fff4c8', 52, 122, 13, 13);
  range(c, [[10, 112], [40, 118], [78, 106], [112, 116], [140, 110]], 124, ['#8c4868', '#643058', null, null]);
  steppe(c, 130, 14, ['#f0bc78', '#d89c64', '#b07858', '#6c4450'], '#ffe0a0', ['#8c7c44', '#b89c54', '#e8c888', '#6c6c40']);
  const dune = curve([[-6, 140], [40, 134], [90, 140], [140, 134], [200, 140]]); poly(c, '#e0a468', [...dune, [200, 152], [-6, 152]]); stroke(c, '#ffe0a0', dune, 1);
  // ---- the city behind its walls: flat roofs, then the mosque and the tall minaret
  for (let i = 0; i < 40; i++) {
    const x = 132 + (i * 47) % 350, h = 12 + (i * 13) % 16, y = 112 - (i * 7) % 14, w = 15 + i % 3 * 4, col = ['#c88c70', '#b47868', '#d8a47c', '#a86c6c'][i % 4];
    rect(c, INK, x - 1, y - 1, w + 2, h + 1); rect(c, col, x, y, w, h + 10); rect(c, CLAYLIT, x, y, 1, h); rect(c, mix(col, '#5c2c50', 0.45), x + w - 5, y, 5, h + 10); rect(c, mix(col, CLAYLIT, 0.5), x, y, w, 1);
    for (let k = 0; k + 5 < w - 4; k += 6) { const on = (i + k) % 4; rect(c, '#4c2444', x + 3 + k, y + 4, 3, 5); if (on) rect(c, on > 1 ? '#ffb850' : '#f08848', x + 3 + k, y + 5, 3, 4); }
    if (i % 5 === 2) { rect(c, INK, x + 3, y - 7, 5, 7); rect(c, '#d8a47c', x + 4, y - 6, 3, 6); rect(c, '#4c2444', x + 4, y - 4, 1, 3); }                         // wind catcher
  }
  minaret(c, 282, 126, 88, 15); minaret(c, 152, 126, 62, 11);
  layer(c, g => {
    bricks(g, 306, 84, 76, 40, CLAY, 3); rect(g, CLAYLIT, 306, 84, 76, 2); onto(g, () => smear(g, 0.4, () => rect(g, '#5c2c50', 360, 84, 24, 40)));
    for (let i = 0; i < 6; i++) { const x = 311 + i * 12; blob(g, '#4c2444', [[x, 110], [x, 98], [x + 3, 93], [x + 6, 98], [x + 6, 110]]); rect(g, i % 3 === 1 ? '#f08848' : '#ffb850', x + 1, 99, 4, 10); rect(g, '#4c2444', x + 3, 97, 1, 13); }
    for (let x = 306; x < 382; x += 4) { rect(g, TILE[2], x, 87, 2, 2); rect(g, '#f4e4b8', x + 2, 89, 2, 1); }
  });
  layer(c, g => { for (let a = -28; a < 28; a++) { const u = a / 28, col = u < -0.5 ? CLAYLIT : u < 0.2 ? CLAY : mix(CLAY, '#5c2c50', 0.45); rect(g, col, 344 + a, 70, 1, 15); } for (let i = -3; i <= 3; i++) { const x = 344 + Math.sin(i / 3.6 * 1.5) * 26; rect(g, '#4c2444', x - 1, 73, 3, 9); rect(g, '#ffb850', x - 1, 75, i === 2 ? 1 : 3, 6); } rect(g, TILE[3], 316, 70, 40, 2); rect(g, TILE[1], 356, 70, 16, 2); });
  layer(c, g => tiledDome(g, 344, 69, 27));
  // ---- the wall: buttress towers that lean in as they rise, a walk with merlons
  const merlons = (g, x, y, w, col) => { for (let i = 0; i + 5 <= w; i += 8) { rect(g, col, x + i, y - 6, 5, 6); rect(g, CLAYLIT, x + i, y - 6, 5, 1); rect(g, CLAYLIT, x + i, y - 6, 1, 6); rect(g, '#5c2c44', x + i + 2, y - 4, 1, 2); } };
  layer(c, g => { bricks(g, 130, 112, 360, 46, CLAY, 41); merlons(g, 130, 112, 360, CLAY); onto(g, () => { rect(g, CLAYLIT, 130, 112, 360, 1); rect(g, CLAYDK, 130, 119, 360, 1); for (let x = 136; x < 490; x += 9) rect(g, CLAYDK, x, 121, 4, 3); smear(g, 0.35, () => { wash(g, ['#cc9c6c', '#8c4c50'], 138, 158, 130, 490); }); }); });
  const tower = (x, w, h, seed) => layer(c, g => {
    const y = 160 - h; for (let j = 0; j < h; j += 3) { const s = w / 2 * (0.78 + 0.22 * j / h); bricks(g, Math.round(x - s), y + j, Math.round(s * 2), 3, CLAY, seed + j); }
    rect(g, CLAY, x - w * 0.46, y - 3, w * 0.92, 4); merlons(g, Math.round(x - w * 0.46), y - 3, w * 0.94, CLAY);
    onto(g, () => { rect(g, CLAYLIT, x - w / 2, y - 9, w * 0.16, h + 9); smear(g, 0.42, () => { rect(g, '#5c2c50', x + w * 0.12, y - 9, w * 0.5, h + 10); rect(g, '#3c1c44', x + w * 0.34, y - 9, w * 0.3, h + 10); }); rect(g, TILE[2], x - w / 2, y + 4, w, 2); for (let i = -w / 2; i < w / 2; i += 4) rect(g, '#f4e4b8', x + i, y + 4, 2, 2); });
    for (const yy of [y + 12, y + 28]) if (yy < 146) { rect(g, '#f0c88c', x - 3, yy - 1, 6, 10); rect(g, '#3c1c3c', x - 2, yy, 4, 8); rect(g, '#ffa848', x - 2, yy + 3, 2, 5); }
  });
  tower(142, 28, 56, 70); tower(300, 26, 52, 90); tower(372, 26, 52, 110); tower(446, 26, 52, 130);
  // ---- the great gate, a tall frame of glazed tile round a pointed arch
  layer(c, g => {
    rect(g, '#1c5c78', 182, 72, 76, 88);
    onto(g, () => {
      for (let y = 72; y < 160; y += 8) for (let x = 182; x < 258; x += 8) {       // eight pointed stars, set in crosses
        const l = x < 196 ? 0.3 : x > 244 ? -0.2 : 0.08, t = col => l > 0 ? lt(col, l) : dk(col, -l);
        rect(g, t('#2c8ca0'), x + 1, y + 1, 6, 6); rect(g, t('#f0e0b0'), x + 3, y + 2, 2, 4); rect(g, t('#f0e0b0'), x + 2, y + 3, 4, 2); rect(g, t('#e0a040'), x + 3, y + 3, 2, 2); rect(g, t('#1c3c6c'), x, y, 1, 1);
      }
      rect(g, '#123c5c', 186, 76, 68, 12); for (let x = 188; x < 252; x += 5) { stroke(g, '#f8ecc4', [[x, 84], [x + 1, 79], [x + 3, 83]], 1); rect(g, '#f8ecc4', x, 85, 4, 1); }      // a written band
      rect(g, '#f0d070', 185, 75, 70, 1); rect(g, '#f0d070', 185, 88, 70, 1);
    });
    rect(g, CLAYLIT, 180, 69, 80, 3); rect(g, CLAYDK, 180, 72, 80, 1);
  });
  layer(c, g => {
    const arch = k => curve([[196 + k, 160], [196 + k, 122], [202 + k * 0.8, 106 + k], [220, 92 + k * 1.3], [238 - k * 0.8, 106 + k], [244 - k, 122], [244 - k, 160]]);
    poly(g, '#f4dca0', arch(0)); poly(g, '#b8844c', arch(2)); poly(g, '#3c1c34', arch(4));
    poly(g, '#542838', arch(7)); onto(g, () => { for (let i = 0; i < 4; i++) for (let k = -3; k <= 3; k++) { oval(g, i % 2 ? '#8c4c44' : '#6c3440', 220 + k * 6 + (i % 2) * 3, 102 + i * 5, 3, 3); } });      // honeycomb vault in the shade
  });
  layer(c, g => {                  // two leaves of studded wood, one pushed open
    rect(g, '#8c5030', 203, 122, 17, 38); poly(g, '#6c3828', [[221, 122], [230, 126], [230, 157], [221, 160]]); rect(g, '#ffb450', 230, 126, 7, 34); rect(g, '#ffe0a0', 231, 132, 4, 28);
    onto(g, () => { for (let y = 125; y < 160; y += 6) { rect(g, '#5c2c24', 203, y, 17, 1); for (let x = 205; x < 220; x += 4) rect(g, '#f0c060', x, y + 2, 2, 2); } rect(g, '#c88048', 203, 122, 1, 38); rect(g, '#5c2c24', 211, 122, 1, 38); });
  });
  // the trodden road out of the gate
  layer(c, g => { poly(g, '#e8b47c', [[202, 160], [238, 160], [300, 190], [400, 270], [60, 270], [170, 190]]); onto(g, () => { for (let i = 0; i < 190; i++) { const y = 161 + r() * 108; rect(g, ['#ffd89c', '#b87c5c', '#c89068'][i % 3], 60 + r() * 340, y, 3 + (y - 160) * 0.12 * r(), 1); } for (const k of [-1, 1]) stroke(g, '#b07858', curve([[220 + k * 6, 162], [222 + k * 26, 196], [226 + k * 80, 270]]), 2, 4); for (let i = 0; i < 26; i++) { const y = 176 + r() * 90; oval(g, '#b07858', 130 + r() * 200, y, 2 + (y - 170) * 0.02, 1); } }); }, null);
  c.globalAlpha = 0.35; rect(c, '#4c1c3c', 130, 158, 350, 4); c.globalAlpha = 1;
  // spilled goods in front: bales, a broken jar, coins
  layer(c, g => {
    for (const [x, y, col, w] of [[28, 220, '#b83440', 26], [56, 219, '#2c6c9c', 24], [42, 206, '#d8983c', 24]]) { blob(g, col, [[x - w / 2, y - 12], [x, y - 14], [x + w / 2, y - 12], [x + w / 2 + 1, y - 2], [x, y], [x - w / 2 - 1, y - 2]]); }
    onto(g, () => { for (const [x, y, w] of [[28, 220, 26], [56, 219, 24], [42, 206, 24]]) { smear(g, 0.35, () => rect(g, '#2c1030', x + w * 0.15, y - 15, w * 0.5, 16)); smear(g, 0.4, () => rect(g, '#ffe8b0', x - w / 2 + 2, y - 12, w * 0.5, 1)); stroke(g, '#f0d890', [[x - 5, y - 15], [x - 5, y]], 1); stroke(g, '#f0d890', [[x + 6, y - 15], [x + 6, y]], 1); stroke(g, '#f0d890', [[x - w / 2 - 2, y - 7], [x + w / 2 + 2, y - 7]], 1); } });
  });
}

function khwarazm(A) {
  let now = 0, burn = -1, horde = -1;
  A.image(A.bake('c3_city', W, H, city));
  A.live((c, f) => {
    for (const [x, y, i] of [[142, 92, 0], [300, 96, 1], [372, 96, 2]]) {        // black banners of the shah
      rect(c, INK, x - 1, y - 22, 2, 22);
      for (let k = 0; k < 15; k++) { const yy = Math.round(y - 22 + Math.sin(f / 2.2 - k * 0.6 + i) * 1.5 * Math.min(1, k / 5)); rect(c, INK, x + 1 + k, yy - 1, 1, 12); rect(c, k === 4 || k === 9 ? '#f0c850' : Math.sin(f / 2.2 - k * 0.6 + i) > 0 ? '#5c3054' : '#3c1c3c', x + 1 + k, yy, 1, 10); }
    }
    for (let i = 0; i < 5; i++) { const x = 176 + ((i * 61 + f * (0.22 + i * 0.03)) % 290), s = Math.sin(f / 2 + i) > 0 ? 1 : 0; if (x > 290 || x < 284) { rect(c, INK, x - 1, 100, 5, 8); rect(c, ['#b83440', '#3c7c8c', '#f0e4c8'][i % 3], x, 103, 3, 5); rect(c, '#c48c60', x, 101, 3, 2); rect(c, '#f0ecdc', x, 100, 3, 1); rect(c, '#8c5c34', x + 4 + s, 96, 1, 11); } }
    for (let i = 0; i < 5; i++) bird(c, ((i * 130 + f * 1.1) % 560) - 40, 38 + (i * 27) % 50, 0.55, f, i, '#4c1c44');
    if (horde >= 0) {                 // the Mongol columns come over the edge of the plain
      const k = ease((now - horde) / 3800);
      for (let i = 0; i < 4; i++) dust(c, f + i * 5, -50 + k * (134 - i * 26), 152 - i * 3, { len: 60, h: 24, r: 10, n: 8, life: 34, seed: i, cols: ['#9c5c58', '#d8986c', '#ffc88c', '#ffe8b8'], light: [-0.5, -0.8] });      // their dust rolls up the sky behind them
      for (let i = 0; i < 14; i++) { const d = i, x = -50 + k * (140 - (d * 37) % 66) - (d % 3) * 8, y = 142 + d * 1.2; rider(c, x, y, 0.3 + d * 0.012, f, i, { hat: i % 3 ? 'helm' : 'fur', coat: ['#3c5c9c', '#7c3c80', '#2c6c5c', '#8c4c34'][i % 4], tug: i % 5 === 1 }); }
    }
  });
  const hides = ['#b88c58', '#a07448', '#c89c68'], kits = [{ a: '#b83440', b: '#2c6c9c', c: '#c88c3c' }, { a: '#2c6c8c', b: '#c84c3c', c: '#5c8c4c' }, { a: '#8c3c70', b: '#d89c3c', c: '#2c6c9c' }];
  const beasts = [0, 1].map(i => ({ i, x: -12 + i * 92, im: A.image(camel(A, 'k' + i, 0, false, hides[i], kits[i]), 0, 98) }));
  const fire = A.live((c, f) => {
    if (burn < 0) return;
    const k = ease((now - burn) / 1500), thin = horde < 0 ? k : k * (1 - 0.75 * clamp((now - horde) / 1800));      // burning down by the time the riders come
    c.globalAlpha = 0.2 * k; oval(c, '#ffb050', 42, 206, 70, 34); c.globalAlpha = 1;
    plume(c, f, 44, 202, { kind: 'city', h: 178, r0: 11, r1: 27, wind: 66, n: 22, life: 110, size: 0.35 + 0.65 * thin, grow: clamp((now - burn) / 4200), light: [-0.5, 0.8], cols: ['#24152c', '#452a42', '#704658', '#a86868', '#e49a78'], glow: ['#8c2818', '#e06020', '#ffb848'], reach: 0.36 });
    fire(c, f, 42, 213, { w: 50, h: 46 * k, seed: 1, sparks: 0, wind: 6 }); fire(c, f + 4, 36, 216, { w: 34, h: 24 * k, seed: 5, sparks: 0, wind: 4 });
    for (let i = 0; i < 18; i++) { const q = ((f * 0.9 + i * 7) % 34) / 34; rect(c, q < 0.5 ? '#ffe080' : '#ff8840', 20 + (i * 11) % 46 + Math.sin(f / 4 + i) * 5 + q * 26, 212 - q * 130, 1 + i % 2, 1 + i % 2); }
  });
  void fire;
  const men = cast(A, person3, [{ who: 'sentry', x: 108, y: 216, dir: 1 }, { who: 'envoy', x: 180, y: 214, dir: 1 }, { who: 'captain', x: 258, y: 216, dir: -1, off: 4 }]);
  const lord = A.image(bust(A, 'c3_shah_00', true, c => paintShah(c, 0, 0)), 298, 42);
  for (let i = 0; i < HERO_FRAMES; i++) person3(A, 'envoy', -1, i, 0);
  for (const b of beasts) for (let f = 0; f < BEASTS; f++) { camel(A, 'k' + b.i, f, false, hides[b.i], kits[b.i]); camel(A, 'k' + b.i, f, true, hides[b.i], kits[b.i]); }
  return {
    tick(t, say) {
      now = t;
      if (say.line >= 1 && burn < 0) burn = t;
      if (say.line >= 2 && horde < 0) horde = t;
      beasts.forEach(b => {          // the caravan stands easy, then bolts from the fire
        const run = burn < 0 ? 0 : Math.max(0, (t - burn - 200 + b.i * 250)) / 1000, x = b.x - run * run * 30;
        b.im.setTexture(camel(A, 'k' + b.i, run ? Math.floor(t / 80) % BEASTS : [0, 0, 1, 0][Math.floor(t / 700 + b.i) % 4], run > 0, hides[b.i], kits[b.i])).setPosition(Math.round(x), 98).setVisible(x > -130);
      });
      men[1].dir = burn >= 0 && horde < 0 && t - burn > 500 ? -1 : 1;          // he turns to the fire, his palm out at what he has lost
      men.step(t);
      const [, blink, sway] = talkFace(t, false, 2);
      lord.setTexture(bust(A, `c3_shah_${blink}${sway}`, true, c => paintShah(c, blink, sway))).setPosition(298, 42 + Math.round(Math.sin(t / 1100) * 1.2));
      zoomTo(A, 1.06 - 0.06 * ease(t / 8000), 300, 60);
    }
  };
}

// ---------------------------------------------------------------- shot 3: the rift over the trade road

// The four heroes from behind, with real hands closed on what they carry.
const GLOVE = { knight: [['#4a5474', 25, 76, -1, 'fist']], archer: [['#6a4a34', 30, 76, -1, 'hang'], ['#6a4a34', 71, 69, 1, 'fist']], mage: [['#e8b088', 30, 77, -1, 'hang'], ['#e8b088', 77, 66, 1, 'fist']], healer: [['#e0a880', 30, 77, -1, 'hang'], ['#e0a880', 77, 66, 1, 'fist']] };
export function party(A, o) {
  const B = Object.create(A);
  B.bake = (name, w, h, paint, q) => {
    const who = Object.keys(GLOVE).find(n => name.startsWith('hero_' + n));
    return A.bake(name + (who ? '_hands' : ''), w, h, c => { paint(c); who && GLOVE[who].forEach(([col, x, y, d, pose]) => hand(c, x, y, d, pose, paintedSkin(col, castTone(who)))); }, q);
  };
  return heroParty(B, o);
}

function nightRoad(c) {
  wash(c, ['#0c0a2c', '#1c1650', '#3c2878', '#6c4090', '#a05c98'], 0, 138);
  const r = rnd(44);
  for (let i = 0; i < 130; i++) rect(c, i % 5 ? '#b8b0f0' : '#ffffff', r() * W, r() * r() * 118, 1, 1);
  for (let i = 0; i < 260; i++) { const k = r(), x = k * 500 - 10, y = 70 - k * 60 + (r() - 0.5) * 26; c.globalAlpha = 0.35; rect(c, r() > 0.5 ? '#8c74d0' : '#c8b0f0', x, y, 1, 1); } c.globalAlpha = 1;      // the great river of stars
  const night = ['#241a5c', '#4c3888', '#8c6cb8'];
  cloud(c, 130, 36, 1.1, night, 4); cloud(c, 420, 40, 1.2, night, 12); cloud(c, 360, 94, 0.7, night, 9); cloud(c, 90, 92, 0.7, night, 21);
  for (const [R, k] of [[40, 0.1], [29, 0.16]]) { c.globalAlpha = k; oval(c, '#d8ccff', 46, 40, R, R); } c.globalAlpha = 1;
  for (let y = -18; y < 18; y++) for (let x = -18; x < 18; x++) if (x * x + y * y < 324) { const l = (-x * 0.5 - y * 0.6) / 18, n = Math.sin(x * 0.5 + 1) * Math.cos(y * 0.45) + Math.sin(x * 0.23 - y * 0.31); rect(c, n > 0.75 ? '#c4b8d8' : l < -0.45 ? '#c8bcdc' : l > 0.4 ? '#fffcf0' : '#f0e8e8', 46 + x, 40 + y); }
  range(c, [[40, 92], [84, 112], [128, 78], [168, 106], [206, 96], [250, 118], [300, 100], [338, 72], [384, 104], [424, 84], [466, 104]], 122, ['#4c3c88', '#2c2464', '#d8d4ff', '#8478c4']);
  const near = curve([[-6, 122], [70, 114], [150, 124], [236, 130], [330, 122], [420, 114], [490, 122]]); poly(c, '#241c54', [...near, [490, 146], [-6, 146]]); stroke(c, '#6c5cac', near, 1);
  steppe(c, 134, 52, ['#3c4c7c', '#2c3c6c', '#1c2854', '#141a40'], '#7c9cc0', ['#a8b4f0', '#8c74d0', '#e0d0ff', '#5c84b8']);
  // the road to the west: ruts, stones, a glimmer of rift light
  layer(c, g => {
    poly(g, '#6c648c', curve([[234, 134], [246, 134], [262, 144], [250, 154], [262, 170], [320, 200], [392, 270], [120, 270], [186, 200], [222, 168], [216, 154], [236, 143]], true));
    onto(g, () => { wash(g, ['#b090d0', '#7c6c9c', '#4c4878', '#2c2c5c'], 134, 270, 100, 400); for (let i = 0; i < 160; i++) { const y = 138 + r() * 130; rect(g, i % 3 ? '#a898c8' : '#3c3868', 130 + r() * 250, y, 2 + (y - 130) * 0.06 * r(), 1); } for (const k of [-1, 1]) stroke(g, '#3c3868', curve([[240 + k * 2, 136], [244 + k * 5, 150], [242 + k * 14, 172], [248 + k * 60, 220], [256 + k * 90, 270]]), 1, 4); for (let i = 0; i < 14; i++) { const x = 170 + r() * 170, y = 184 + r() * 70; oval(g, '#3c3868', x + 1, y + 1, 4, 2); oval(g, '#9c8cb8', x, y, 3, 1.6); } });
  }, '#1c1848');
  // the winter camp, lamps burning behind the felt
  for (const [x, y, w, o] of [[154, 152, 34, { band: '#6c4c90' }], [112, 160, 48, { band: '#4c6c9c' }], [44, 176, 92, { band: '#8c3c6c' }], [462, 152, 40, { band: '#4c6c9c' }], [416, 148, 30, { band: '#6c4c90' }]]) { c.globalAlpha = 0.5; oval(c, '#0c0a2c', x + 5, y + 1, w * 0.62, w * 0.06); c.globalAlpha = 1; ger(c, x, y, w, { sun: x < 240 ? 1 : -1, felt: '#9c94c0', night: true, ...o }); }
  for (const [x, y, d, col] of [[346, 176, 1, '#6c5c94'], [180, 172, -1, '#5c4c80'], [72, 192, 1, '#54447c']]) pony(c, x, y, d, col);
}

// A pony with its nose in the grass, about 22 pixels long.
function pony(c, x, y, d, col) {
  const P = pts => pts.map(([a, b]) => [x + a * d, y + b]);
  c.globalAlpha = 0.4; oval(c, '#0c0a2c', x, y, 13, 2); c.globalAlpha = 1;
  layer(c, g => {
    for (const a of [-5, 5]) stroke(g, dk(col, 0.45), P([[a, -8], [a + 1.4, -4], [a + 0.6, 0]]), 2, 1);
    stroke(g, dk(col, 0.6), curve(P([[-9, -14], [-12, -10], [-11, -3]])), 3, 1);
    blob(g, col, P([[-9, -14], [-5, -16], [1, -14.6], [6, -16], [9, -13], [7, -9], [0, -8.4], [-8, -9]]));
    stroke(g, col, P([[7, -13], [13, -8], [15, -5]]), 5, 3); blob(g, col, P([[13, -8], [16, -6], [18, -1], [16, 0], [13, -4]])); poly(g, col, P([[12, -9], [13, -12], [15, -8]]));
    for (const a of [-8, 7.6]) stroke(g, col, P([[a, -10], [a + (a < 0 ? -1 : 0.6), -5], [a, 0]]), 3, 1);
    onto(g, () => { stroke(g, lt(col, 0.4), P([[-7, -15], [4, -14]]), 1); stroke(g, dk(col, 0.6), P([[5, -16], [12, -10]]), 2); });
  });
}

// A leather saddle bag left by the road, and the passenger nobody paid for.
function saddleBag(c, f, glow) {
  const X = 440, Y = 219, peep = Math.round(clamp(Math.sin(f / 16) * 1.6 + 0.8) * 7) + 5, look = Math.sin(f / 9) > 0 ? 1 : 0;
  c.globalAlpha = 0.5; oval(c, '#08041a', X, Y, 36, 6); c.globalAlpha = 0.26 + 0.1 * Math.sin(f / 4); oval(c, '#b070ff', X - 2, Y - 46, 34 * glow, 22 * glow); oval(c, '#e8ccff', X - 2, Y - 44, 18 * glow, 12 * glow); c.globalAlpha = 1;
  layer(c, g => { blob(g, '#54301c', [[X - 26, Y - 46], [X, Y - 54], [X + 26, Y - 47], [X + 28, Y - 36], [X - 28, Y - 36]]); onto(g, () => { stroke(g, '#8c5834', [[X - 24, Y - 46], [X, Y - 53], [X + 24, Y - 47]], 2); oval(g, '#2c1438', X, Y - 40, 24, 8); oval(g, '#9c58e8', X, Y - 38, 18, 6); oval(g, '#e0b8ff', X, Y - 36, 10, 3); }); });
  c.save(); c.beginPath(); c.rect(X - 40, 0, 80, Y - 35); c.clip();
  layer(c, g => {                  // the rat: grey, whiskered, bright eyed
    const y = Y - 34 - peep, x = X - 6; stroke(g, '#c88c90', curve([[x + 16, y + 8], [x + 24, y - 4], [x + 22, y - 13 + look], [x + 29, y - 18]]), 2, 1);
    for (const [a, b] of [[4, -10], [11, -9]]) { oval(g, '#6c5868', x + a, y + b, 4, 4.4); oval(g, '#d89898', x + a, y + b, 2.4, 2.8); }
    blob(g, '#6c5868', [[x - 13, y - 1], [x - 5, y - 8], [x + 6, y - 10], [x + 15, y - 5], [x + 18, y + 6], [x + 14, y + 14], [x - 4, y + 12], [x - 8, y + 4]]);
    onto(g, () => { stroke(g, '#a08c98', curve([[x - 10, y - 2], [x - 3, y - 7], [x + 6, y - 8]]), 2, 1); poly(g, '#8c7484', [[x - 14, y], [x - 4, y + 3], [x, y + 14], [x - 14, y + 14]]); oval(g, '#140a14', x - 2, y - 3, 2.4, 2.4); rect(g, '#ffffff', x - 3, y - 5, 1, 1); rect(g, '#f0a0a0', x - 14, y - 2, 3, 2); rect(g, '#fff4dc', x - 9, y + 2, 2, 2); for (let i = 0; i < 6; i++) stroke(g, '#54404c', [[x + 4 + i * 2, y - 4 + i], [x + 6 + i * 2, y + i]], 1); });
  });
  c.restore();
  stroke(c, '#d8c8d8', [[X - 18, Y - 35 - peep], [X - 26, Y - 38 - peep]], 1); stroke(c, '#d8c8d8', [[X - 18, Y - 34 - peep], [X - 26, Y - 33 - peep]], 1);
  layer(c, g => {                  // the near side of the bag, with a Chinese silk panel and buckled straps
    blob(g, '#8c5430', [[X - 28, Y - 39], [X - 12, Y - 35], [X + 12, Y - 35], [X + 28, Y - 39], [X + 31, Y - 14], [X + 26, Y], [X, Y + 2], [X - 27, Y], [X - 31, Y - 14]]);
    onto(g, () => {
      poly(g, '#5c3424', [[X - 36, Y - 12], [X, Y - 4], [X + 36, Y - 14], [X + 36, Y + 6], [X - 36, Y + 6]]); poly(g, '#5c3424', [[X + 16, Y - 42], [X + 36, Y - 42], [X + 36, Y + 4], [X + 22, Y + 4]]);
      stroke(g, '#c88c50', curve([[X - 27, Y - 37], [X, Y - 33], [X + 27, Y - 37]]), 2); for (let i = -6; i <= 6; i++) rect(g, '#e8c080', X + i * 4, Y - 31 + Math.abs(i) * -0.5, 2, 1);
      poly(g, '#8c2c50', [[X - 14, Y - 28], [X + 12, Y - 28], [X + 10, Y - 6], [X - 12, Y - 6]]); for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { const x = X - 9 + i * 8, y = Y - 24 + j * 7; oval(g, '#e8bc48', x, y, 2.6, 2.6); rect(g, '#8c2c50', x - 1, y - 1, 2, 2); }
      for (const a of [-22, 19]) { rect(g, '#3c2018', X + a, Y - 42, 5, 46); rect(g, '#6c4030', X + a, Y - 42, 1, 46); rect(g, '#f0d070', X + a - 1, Y - 22, 7, 6); rect(g, '#3c2018', X + a + 1, Y - 20, 3, 2); }
      smear(g, 0.5, () => stroke(g, '#c898ff', curve([[X - 28, Y - 38], [X, Y - 34], [X + 28, Y - 38]]), 1));
    });
  });
}

function riftroad(A) {
  let now = 0;
  A.image(A.bake('c3_night', W, H, nightRoad));
  const blades = Array.from({ length: 40 }, (_, i) => { const R = rnd(i + 190); return [R() * W, 196 + R() * 70, R()]; });
  A.live((c, f) => {
    const open = ease((now - 300) / 1500);
    for (let i = 0; i < 9; i++) if ((f + i * 7) % 24 < 3) { const x = (i * 83) % 470, y = 10 + (i * 29) % 70; rect(c, '#ffffff', x - 1, y, 3, 1); rect(c, '#ffffff', x, y - 1, 1, 3); }
    for (const [x, y, s] of [[44, 119, 5], [112, 130, 3], [462, 127, 3]]) smoke(c, x, y, f + x, { r: s * 0.8, h: 26 + s * 6, k: 0.8, cols: ['#2c2860', '#5c4e94', '#a090cc'], light: [x < 240 ? 0.8 : -0.8, -0.3] });
    c.globalAlpha = 0.16 + 0.03 * Math.sin(f / 2); for (const [x, y, w] of [[44, 176, 92], [112, 160, 48], [462, 152, 40]]) oval(c, '#ffb050', x + (x < 240 ? 1 : -1) * w * 0.08, y + 2, w * 0.24, 5); c.globalAlpha = 1;
    for (let i = 4; i >= 0; i--) {                  // a late caravan on its way down the road
      const k = ((f * 0.0016 + i * 0.085) % 0.62), x = 492 - k * 340, y = 163 - k * 8; farCamel(c, x, y, 0.36, f, i, { dir: -1, hide: ['#6c5880', '#5c4c74', '#7c6890'][i % 3], bale1: '#8c3468', bale2: '#3c5c9c' });
      if (i === 2) { c.globalAlpha = 0.8; oval(c, '#c890ff', x + 1, y - 13, 2.5, 2); c.globalAlpha = 1; }
    }
    if (open > 0.05) { c.globalAlpha = 0.3 * open; oval(c, '#b080ff', 242, 168, 120 * open, 14 * open); oval(c, '#ecd8ff', 242, 160, 54 * open, 8 * open); c.globalAlpha = 1; }
    riftTear(c, f, 242, 78, open * 0.86);
  });
  const four = party(A, { light: '#e8d0ff', ground: 218, land: 900 });
  A.live((c, f) => {
    blades.forEach(([x, y, k]) => { if (x < 120 || x > 396) tuft(c, x, y, 7 + k * 6, Math.sin(f / 4 - x * 0.04) * 2.6 + (x < 240 ? 2 : -2), ['#1c2854', '#4c6494', '#94b0d8']); });
    saddleBag(c, f, 0.6 + 0.4 * ease((now - 1200) / 1200));
  });
  return {
    tick(t) { now = t; four.tick(t); zoomTo(A, 1.07 - 0.07 * ease(t / 7000), 242, 90); }
  };
}

export default { kuriltai, khwarazm, riftroad };

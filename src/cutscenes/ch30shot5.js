// Chapter 30, shot 5: a rooftop over Paris. The last rift fills the night sky,
// threads of every age spin into it and sew it shut, the sun comes up over the
// city, and the last spark comes to rest on a blank page.

import { rect, poly, oval, curve, stroke, onto, rnd, wash, mix } from '../core/anime.js';
import { cloud, mist } from './smoke.js';
import { W, H, INK, talkFace, riftTear, heroParty } from './kit.js';
import { layer } from './ch2cityfolk.js';
import { reel, look, rays, bloom, clamp, glide, span } from './ch30reel.js';
import { tower, mansion, sparkle } from './ch30paris.js';
import { knightBig } from './ch30people.js';
import { page, PW, PH } from './ch30ages.js';

const EYE = [240, 84], GOLD = ['#ffd870', '#ff9c78', '#78d8f0', '#f07850', '#a0e8a0'];
const NIGHT = ['#3c3c64', '#282850', '#20204c', '#585c90', '#ffc868'], DAWN = ['#e8b898', '#b88080', '#68688c', '#ffe0b8', '#ffe8a0'];

// The zinc roof the heroes stand on, with chimneys at both sides.
const roofTop = (A, name, [top, face, dark, light, brick]) => A.bake('c30r_roof_' + name, W, H, c => {
  for (const [x, w, h] of [[-8, 58, 66], [430, 60, 76]]) layer(c, g => { const y = 206 - h; rect(g, brick, x, y, w, h + 20); onto(g, () => { for (let v = y + 4; v < 226; v += 6) for (let u = x + (v % 12 ? 0 : 6); u < x + w; u += 12) { rect(g, dark, u, v, 11, 1); rect(g, dark, u, v, 1, 6); } rect(g, dark, x + w - 12, y, 12, h + 20); rect(g, light, x, y, w, 3); }); for (let i = 0; i < 3; i++) { rect(g, mix(brick, '#d86040', 0.5), x + 8 + i * 16, y - 13, 9, 14); rect(g, light, x + 8 + i * 16, y - 13, 3, 14); } }, INK);
  layer(c, g => {
    poly(g, top, [[-10, 204], [W + 10, 204], [W + 10, 224], [-10, 224]]); poly(g, face, [[-10, 220], [W + 10, 220], [W + 10, H + 10], [-10, H + 10]]);
    onto(g, () => { rect(g, light, 0, 204, W, 2); rect(g, dark, 0, 220, W, 2); for (let i = -8; i <= 8; i++) { stroke(g, dark, [[240 + i * 34, 204], [240 + i * 46, H]], 3); stroke(g, light, [[238 + i * 34, 204], [238 + i * 46, H]], 1); } });
  }, INK);
});
const city = (A, name, pal, towerCols, glow, on) => A.bake('c30r_city_' + name, W, H, c => {
  for (let i = 0; i < 15; i++) mansion(c, i * 34 - 8, 178, 33, 26 + (i * 29) % 16, i + 60, pal.map(q => mix(q, name === 'night' ? '#14143c' : '#ffc8a0', 0.4)), on);
  tower(c, 96, 182, 150, towerCols, glow);
  for (let i = 0; i < 11; i++) mansion(c, i * 46 - 16, 208, 45, 36 + (i * 43) % 20, i + 20, pal, on);
});

// A thread of light winding in toward the rift from (x, y). k: how far its head has come.
function thread(c, f, i, k, shut) {
  const a0 = i * 1.257 + 0.4, pts = [], tail = clamp(shut), n = 44;
  for (let j = 0; j <= n; j++) { const u = j / n; if (u > k || u < tail) continue; const r = (1 - u) * 330 + 4, a = a0 + u * 5.2 + f / 60; pts.push([EYE[0] + Math.cos(a) * r, EYE[1] + Math.sin(a) * r * 0.6]); }
  if (pts.length < 2) return null;
  const col = GOLD[i]; c.globalAlpha = 0.3; stroke(c, col, pts, 9, 3); c.globalAlpha = 1; stroke(c, col, pts, 4, 2); stroke(c, '#fffcec', pts, 1);
  for (let j = (f + i * 3) % 6; j < pts.length; j += 6) { rect(c, '#ffffff', pts[j][0] - 1, pts[j][1] - 1, 3, 3); }
  return pts[pts.length - 1];
}
const CLOSE = 4300, SHUT = 6900;

// ---------------------------------------------------------------- the book

const book = (A, lit) => A.bake('c30r_book' + lit, W, H, c => {
  const g0 = ['#e8c8a0', '#f4dcb4', '#fff0d0', '#fffae8'][lit];
  layer(c, g => { poly(g, '#6c5c84', [[-10, 176], [W + 10, 176], [W + 10, H + 10], [-10, H + 10]]); onto(g, () => { for (let i = 0; i < 9; i++) { stroke(g, '#4c4068', [[240 + (i - 4) * 52, 176], [240 + (i - 4) * 84, H]], 3); stroke(g, '#a890b0', [[238 + (i - 4) * 52, 176], [238 + (i - 4) * 84, H]], 1); } rect(g, '#ffd8a8', 0, 176, W, 2); }); }, INK);
  c.globalAlpha = 0.35; oval(c, '#24143c', 246, 212, 150, 16); c.globalAlpha = 1;
  layer(c, g => { poly(g, '#7c2c34', [[96, 206], [116, 128], [364, 128], [384, 206], [240, 214]]); onto(g, () => { stroke(g, '#b85448', [[98, 204], [117, 130]], 3); poly(g, '#e8b858', [[96, 206], [99, 194], [112, 198], [108, 208]]); poly(g, '#e8b858', [[384, 206], [381, 194], [368, 198], [372, 208]]); }); }, INK);
  for (const s of [-1, 1]) layer(c, g => {
    const X = v => 240 + s * v, leaf = k => curve([[X(0), 206 - k], [X(40), 198 - k], [X(96), 198 - k], [X(134), 202 - k]]), up = curve([[X(116), 124], [X(80), 118], [X(34), 118], [X(0), 128]]);
    poly(g, '#c8a880', [...leaf(0), ...up]); for (let k = 2; k < 8; k += 2) stroke(g, k % 4 ? '#f0d8b0' : '#b89470', leaf(k), 1); poly(g, g0, [...leaf(8), ...up]);
    onto(g, () => { for (let i = 0; i < 5; i++) { g.globalAlpha = 0.1; poly(g, '#a06c60', [[X(0), 110], [X(5 + i * 6), 110], [X(7 + i * 7), 210], [X(0), 210]]); } g.globalAlpha = 0.4; poly(g, '#ffffff', [[X(50), 112], [X(90), 112], [X(110), 206], [X(60), 206]]); g.globalAlpha = 1; });
  }, INK);
  stroke(c, '#8c5c50', [[240, 128], [240, 198]], 2); stroke(c, '#d83c48', curve([[242, 130], [248, 170], [243, 200], [250, 220]]), 4);
});

export function rift(A) {
  const R = reel(A);
  let line = -1, sealed = false;

  // scene 0: night
  R.img(0, A.bake('c30r_night', W, H, c => { wash(c, ['#05051c', '#141040', '#302468', '#6c3c84'], 0, 190); const r = rnd(14); for (let i = 0; i < 220; i++) rect(c, r() > 0.8 ? '#fff0c8' : '#8c8cd0', r() * W, r() * 150, 1, 1); cloud(c, 70, 112, 1.2, ['#241c54', '#3c2c74', '#644898'], 5); cloud(c, 420, 100, 1.3, ['#241c54', '#3c2c74', '#644898'], 12); }));
  const open = t => 1.9 * glide(t / 900 + 0.35) * (1 - glide(span(t, CLOSE, SHUT)));
  R.live(0, (c, f, t) => {
    const k = open(t); for (let i = 0; i < 14; i++) if ((f + i * 5) % 17 < 3) { const x = (i * 137) % W, y = (i * 53) % 110; rect(c, '#ffffff', x - 1, y, 3, 1); rect(c, '#ffffff', x, y - 1, 1, 3); }
    bloom(c, ...EYE, 250 * k / 1.9, 150 * k / 1.9, '#a060ff', 0.08, 7); if (k > 0.1) { rays(c, f, ...EYE, 16, 420, '#c8a0ff', 0.17 * k / 1.9); riftTear(c, f, ...EYE, k); }
  });
  R.img(0, city(A, 'night', NIGHT, ['#3c2438', '#b07838', '#ffd070'], 1, 0.45));
  R.live(0, (c, f, t) => {
    sparkle(c, f, 96, 182, 150, 12); const q = span(t, CLOSE, SHUT); c.globalAlpha = 0.22 * open(t) / 1.9; for (let i = 0; i < 12; i++) { c.globalAlpha = 0.02 * (i + 1) * open(t) / 1.9; rect(c, '#6c30c0', 0, 138 + i * 6, W, 6); } c.globalAlpha = 1;
    if (t < SHUT + 300) for (let i = 0; i < 5; i++) thread(c, f, i, glide(span(t, 700 + i * 520, 3300 + i * 520)), span(t, CLOSE + 900 + i * 120, SHUT));
    if (q > 0) {                        // gold stitches pulling the two edges together
      const n = Math.floor(q * 11), h = 60, w = 4 + 34 * (1 - q), fade = 1 - span(t, SHUT + 200, SHUT + 1300); c.globalAlpha = fade;
      for (let i = 0; i < n; i++) { const y = EYE[1] - h + i * h * 2 / 10, e = Math.sqrt(Math.max(0, 1 - Math.pow((i - 5) / 6, 2))) * w + 3; for (const s of [-1, 1]) { stroke(c, '#8c4c20', [[EYE[0] - s * e, y - 5], [EYE[0] + s * e, y + 6]], 4); stroke(c, i % 2 ? '#ffe080' : '#fff8d8', [[EYE[0] - s * e, y - 5], [EYE[0] + s * e, y + 6]], 2); } }
      c.globalAlpha = 1;
    }
    if (t > SHUT) { const u = (t - SHUT) / 1500; if (u < 1) { c.globalAlpha = 1 - u; stroke(c, '#ffffff', [...Array(41)].map((_, i) => [EYE[0] + Math.cos(i / 40 * Math.PI * 2) * u * 380, EYE[1] + Math.sin(i / 40 * Math.PI * 2) * u * 240]), 5 * (1 - u) + 1); c.globalAlpha = 1; } for (let i = 0; i < 40; i++) { const v = ((t - SHUT) / 5200 + i / 40) % 1, x = EYE[0] + Math.sin(i * 2.4) * (30 + v * 200), y = EYE[1] + Math.cos(i * 1.9) * 40 + v * 110; c.globalAlpha = 1 - v; rect(c, GOLD[i % 5], x, y, 2, 2); } c.globalAlpha = 1; }
  });
  const pages = [0, 1, 2, 3, 4].map(i => R.img(0, page(A, i, 0)).setAlpha(0));
  R.img(0, roofTop(A, 'night', ['#3c4070', '#24264c', '#14142c', '#8c8cd0', '#4c2c48']));
  const shadows = [], step = { scene: A.scene, bake: A.bake, image: (k, x, y) => R.img(0, k, x, y), add: o => { shadows.push(o); return A.add(o); } };
  const party = heroParty(step, { light: '#d8b8ff', ground: 213 });
  R.live(0, (c, f, t) => { const k = open(t) / 1.9; for (let i = 0; i < 24 * k; i++) { const u = ((f * 1.5 + i * 17) % 60) / 60, a = i * 2.4; rect(c, i % 3 ? '#d8b8ff' : '#fff0c0', EYE[0] + Math.cos(a) * 280 * (1 - u), EYE[1] + 100 * (1 - u) + Math.sin(a) * 30 * (1 - u), 2, 2); } });

  // scene 1: sunrise
  R.img(1, () => A.bake('c30r_dawn', W, H, c => { wash(c, ['#5c6cb4', '#b888b8', '#f8a890', '#ffd898', '#fff4c8'], 0, 186); const r = rnd(2); for (let i = 0; i < 26; i++) rect(c, '#e8e8ff', r() * W, r() * 40, 1, 1); }));
  const up = t => 176 - 62 * glide(t / 5200);
  R.live(1, (c, f, t) => { const y = up(t); bloom(c, 246, y, 240, 150, '#fff0b0', 0.1, 7); rays(c, f / 3, 246, y, 18, 460, '#fff4c8', 0.24); oval(c, '#ffe890', 246, y, 25, 25); oval(c, '#fffce8', 246, y, 21, 21); });
  const puffs = R.img(1, () => A.bake('c30r_puffs', W + 80, H, c => { const cols = ['#b87898', '#f8b0a0', '#fff0d0']; cloud(c, 90, 58, 1.3, cols, 3); cloud(c, 250, 36, 0.9, cols, 7); cloud(c, 440, 70, 1.2, cols, 11); cloud(c, 510, 120, 0.7, cols, 16); }));
  R.img(1, () => city(A, 'dawn', DAWN, ['#70404c', '#b07858', '#ffd8a0'], 0, 0.12));
  R.live(1, (c, f, t) => {
    mist(c, f, { y: 196, h: 10, speed: 0.4, cols: ['#e8b0a0', '#ffd8b8', '#fff4d8'], alpha: 0.6 }); bloom(c, 246, 196, 150, 22, '#fff0b0', 0.07);
    for (let i = 0; i < 11; i++) { const x = ((i * 61 + f * (1.8 + (i % 3) * 0.3)) % 560) - 40, v = 46 + (i * 23) % 70 + Math.sin(f / 6 + i) * 4, u = Math.sin(f / 1.5 + i * 2) * 4; stroke(c, '#5c3450', [[x - 6, v - u], [x, v], [x + 6, v - u]], 2, 1); }
  });
  R.img(1, () => roofTop(A, 'dawn', ['#b8a0b0', '#8c7898', '#5c4c70', '#fff0d0', '#b06858']));
  const party2 = heroParty({ ...step, image: (k, x, y) => R.img(1, k, x, y) }, { light: '#fff0c0', ground: 213 });

  // scene 2: the dawn on a face
  R.img(2, () => A.bake('c30r_near', W, H, c => { wash(c, ['#8c84c0', '#e0a0b0', '#ffc898', '#fff0c0'], 0, H); bloom(c, 430, 120, 220, 170, '#fff4c0', 0.12, 8); cloud(c, 90, 70, 1.5, ['#b080a8', '#f0b0a8', '#ffe8c8'], 6); c.globalAlpha = 0.55; for (let i = 0; i < 8; i++) mansion(c, i * 66 - 20, H, 64, 86 + (i * 31) % 26, i + 90, DAWN.map(q => mix(q, '#ffd0a8', 0.5)), 0.1); c.globalAlpha = 1; tower(c, 400, 244, 208, ['#a87070', '#d09878', '#ffe8c0'], 0); }));
  R.live(2, (c, f) => rays(c, f / 2, 470, 110, 12, 560, '#fff8d0', 0.22, Math.PI * 0.7, Math.PI * 1.3));
  const SUN = { light: '#fff0b8', tint: ['#ffc070', 0.08] }, knight = R.img(2, () => knightBig(A, [0, 0], 0, SUN), 110, 30);
  const spark = (c, f, x, y, s = 1) => { bloom(c, x, y, 16 * s, 16 * s, '#ffe890', 0.16, 4); for (const [a, b] of [[9, 1.6], [1.6, 9]]) poly(c, '#fffce0', [[x - a * s, y], [x, y - b * s], [x + a * s, y], [x, y + b * s]]); rect(c, '#ffffff', x - 2, y - 2, 4, 4); for (let i = 0; i < 7; i++) { const u = ((f + i * 4) % 16) / 16; rect(c, i % 2 ? '#ffd870' : '#ffffff', x + Math.sin(i * 2.2) * 8 * u, y - u * 26, 2 - u, 2 - u); } };
  R.live(2, (c, f, t) => { for (let i = 0; i < 22; i++) { c.globalAlpha = 0.6; rect(c, '#fff8d8', (i * 71 + f * (1 + i % 3)) % W, (i * 43 + Math.sin(f / 8 + i) * 8 + 220) % 220, 1 + i % 2, 1 + i % 2); } c.globalAlpha = 1; const k = span(t, 400, 2600); if (k > 0 && k < 1) spark(c, f, 480 - 200 * k + Math.sin(t / 260) * 10, 20 + 190 * k * k, 1.1); });

  // scene 3: the blank page
  R.img(3, () => A.bake('c30r_last', W, H, c => { wash(c, ['#8c98d8', '#f0b0b0', '#ffd8a0', '#fff4d0'], 0, 180); cloud(c, 80, 60, 1.2, ['#c088b0', '#f8b8a8', '#fff0d8'], 4); cloud(c, 400, 46, 1.3, ['#c088b0', '#f8b8a8', '#fff0d8'], 9); for (let i = 0; i < 15; i++) mansion(c, i * 34 - 8, 180, 33, 22 + (i * 29) % 16, i + 60, DAWN.map(q => mix(q, '#ffd0a8', 0.45)), 0.1); tower(c, 372, 180, 120, ['#a06870', '#d09878', '#ffe8c0'], 0); }));
  R.live(3, (c, f) => { bloom(c, 250, 120, 210, 100, '#fff4c0', 0.09, 6); rays(c, f / 3, 250, 170, 11, 400, '#fffae0', 0.22, Math.PI, Math.PI * 2); });
  const bk = R.img(3, () => book(A, 0)), LAND = 1300;
  R.live(3, (c, f, t) => {
    const k = clamp(t / LAND), x = 300 + Math.sin(t / 300) * 26 * (1 - k), y = -10 + 172 * glide(k); if (k < 1) { spark(c, f, x, y, 1.2); return; }
    const u = (t - LAND) / 900, v = clamp(u); if (u < 1) { c.globalAlpha = 1 - u; stroke(c, '#ffffff', [...Array(31)].map((_, i) => [300 + Math.cos(i / 30 * Math.PI * 2) * 70 * u, 162 + Math.sin(i / 30 * Math.PI * 2) * 26 * u]), 3); c.globalAlpha = 1; }
    bloom(c, 300, 162, 34 + 70 * v, 14 + 26 * v, '#ffc850', 0.1 + 0.02 * Math.sin(f / 3), 6); spark(c, f, 300, 162, 1.3 + 0.2 * Math.sin(f / 2));
    for (let i = 0; i < 18; i++) { const q = ((t - LAND) / 2600 + i / 18) % 1; c.globalAlpha = (1 - q) * v; rect(c, i % 2 ? '#ffe080' : '#ffffff', 240 + Math.sin(i * 2.7) * 116 + Math.sin(t / 400 + i) * 6, 180 - q * 110, 2, 2); } c.globalAlpha = 1;
  });

  return {
    tick(t, say) {
      if (say.line >= 1 && line < 0) { line = t; if (R.cut(1, t)) A.scene.cameras.main.flash(700, 255, 250, 235); }
      if (R.on === 1 && t - R.since > 2800) R.cut(2, t);
      if (R.on === 2 && t - R.since > 2700) R.cut(3, t);
      shadows.forEach((o, i) => o.setVisible(R.on === (i < 4 ? 0 : 1)));
      R.now = t; const s = t - R.since, f = Math.floor(s / 83);
      if (R.on === 0) {
        party.tick(s);
        pages.forEach((p, i) => {          // each age rides its thread into the rift
          const k = span(s, 700 + i * 520, 3900 + i * 520); if (k <= 0 || k >= 1) { p.setAlpha(0); return; }
          const u = glide(k), r = (1 - u) * 300 + 4, a = i * 1.257 + 0.4 + u * 5.2 + s / 5000, z = 0.18 + 0.66 * Math.pow(1 - u, 0.7), x = EYE[0] + Math.cos(a) * r, y = Math.max(46, Math.min(168, EYE[1] + Math.sin(a) * r * 0.6));
          p.setTexture(page(A, i, f)).setAlpha(Math.min(1, (1 - k) * 6)).setScale(z).setPosition(Math.round(x - PW * z / 2), Math.round(y - PH * z / 2));
        });
        const pull = span(s, CLOSE, SHUT); if (!sealed && s > SHUT) { sealed = true; A.scene.cameras.main.flash(900, 255, 250, 240); }
        look(A, 1.02 + 0.1 * glide(s / 4200) + (s < SHUT ? 0.12 * pull * pull : -0.06), EYE[0], 120, s < SHUT ? Math.sin(s) * 2.5 * pull : 0, s < SHUT ? Math.cos(s * 1.3) * 2 * pull : 0);
      } else if (R.on === 1) {
        party2.tick(s); puffs.setX(-Math.round(s / 180)); look(A, 1.16 - 0.15 * glide(s / 3600), 270, 150);
      } else if (R.on === 2) {
        knight.setTexture(knightBig(A, [0, talkFace(s, false, 2)[1]], Math.floor(s / 170) % 4, SUN)).setPosition(112, 32 + Math.round(Math.sin(s / 600) * 1.6)); look(A, 1.02 + 0.12 * glide(s / 3600), 230, 90);
      } else {
        bk.setTexture(book(A, s < LAND ? 0 : Math.min(3, 1 + Math.floor((s - LAND) / 250)))); look(A, 1 + 0.16 * glide(s / 7000), 262, 150);
      }
    }
  };
}

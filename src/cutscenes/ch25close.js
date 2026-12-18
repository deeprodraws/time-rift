// Chapter 25, shot 5: one shared sky. The rift closes over a valley that holds
// all of it at once: paddy fields and palms, a new city, the works, a jet and a
// satellite overhead. People still argue about it. Original art, painted in code.

import { rect, poly, oval, curve, stroke, onto, rnd, wash } from '../core/anime.js';
import { W, H, ease, zoomTo, riftTear, heroParty } from './kit.js';
import { thread } from './smoke.js';
import { tone, hash, sheet, glow, sky, water, person, rubble } from './scenery.js';
import { palm, banana, tiledRoof } from './ch25parts.js';

const SUN = [240, 134], CY = 86, HZ = 140;

function paintSky(c) {
  sky(c, { cols: ['#24306c', '#4c5ca4', '#9c7cac', '#e8948c', '#ffc880', '#ffecb4'], y1: HZ + 6, stars: 40, seed: 21, sun: { at: SUN, r: 19, col: '#ffe49c', reach: 11 },
    clouds: [[76, 40, 1.4, 2, ['#5c4c90', '#b474a4', '#ffc0ac'], [0.9, 0.5]], [404, 30, 1.6, 6, ['#5c4c90', '#b474a4', '#ffc0ac'], [-0.9, 0.5]], [142, 100, 0.7, 13, ['#a86498', '#ec8c88', '#ffe0a4'], [0.9, 0.2]], [350, 96, 0.8, 8, ['#a86498', '#ec8c88', '#ffe0a4'], [-0.9, 0.2]]] });
}

function paintLand(c) {
  const ridge = (col, rim, pts) => { const line = curve(pts); poly(c, col, [...line, [490, H], [-10, H]]); stroke(c, rim, line, 1); };
  ridge('#a46c94', '#ffc49c', [[-10, 130], [50, 112], [110, 132], [180, 126], [240, 141], [300, 128], [372, 116], [430, 130], [490, 118]]);
  ridge('#74507c', '#e89488', [[-10, 140], [70, 130], [150, 144], [240, 146], [330, 142], [410, 134], [490, 140]]);
  // the new city on one side of the sun
  for (let x = 130, i = 0; x < 214; x += 11, i++) {
    const h = 14 + hash(i, 3, 9) * 34, w = 8 + (i % 3);
    rect(c, '#544074', x, 150 - h, w, h); rect(c, '#ffb894', x + w - 1, 150 - h, 1, h); if (i % 3 === 0) rect(c, '#544074', x + w / 2, 142 - h, 1, 8);
    for (let y = 153 - h; y < 148; y += 4) for (let u = x + 1; u < x + w - 2; u += 3) if (hash(u, y) > 0.55) rect(c, '#ffe090', u, y, 1, 2);
  }
  // the works on the other
  for (const [x, h] of [[296, 46], [340, 60], [358, 40]]) { rect(c, '#544074', x, 148 - h, 4, h); rect(c, '#ffb894', x, 148 - h, 1, h); rect(c, '#c8606c', x, 150 - h, 4, 2); }
  for (let x = 280; x < 360; x += 16) { poly(c, '#544074', [[x, 150], [x, 138], [x + 16, 144], [x + 16, 150]]); stroke(c, '#ffb894', [[x, 138], [x + 16, 144]], 1); rect(c, '#ffd070', x + 3, 144, 2, 3); rect(c, '#ffd070', x + 9, 145, 2, 3); }
  // a village, its temple roof and a church
  for (const [x, w] of [[58, 18], [82, 14], [386, 16], [408, 20]]) { rect(c, '#e8b4a0', x, 142, w, 9); tiledRoof(c, [x + 3, x + w - 3, 135], [x - 3, x + w + 3, 143], { col: '#9c4854', ridge: false, seed: x }); rect(c, '#ffe090', x + 3, 145, 2, 4); rect(c, '#ffe090', x + w - 6, 145, 2, 4); }
  tiledRoof(c, [105, 111, 128], [96, 120, 137], { col: '#7c4868', ridge: false }); tiledRoof(c, [101, 115, 136], [92, 124, 146], { col: '#7c4868', ridge: false }); rect(c, '#e8b4a0', 97, 146, 22, 7); rect(c, '#ffe090', 107, 122, 2, 6);
  // the valley floor: flooded paddy fields and their banks
  const floor = curve([[-10, 152], [80, 148], [170, 152], [240, 150], [320, 153], [410, 147], [490, 150]]);
  poly(c, '#4c5460', [...floor, [490, H], [-10, H]]);
  const r = rnd(31);
  for (let row = 0, y = 152; y < 220; row++) {
    const h = 5 + row * 2.6;
    for (let x = -30 - row * 9; x < W; ) {
      const w = 34 + r() * 40 + row * 9, col = ['#5c7454', '#74844c', '#8c8c4c', '#4c6450', '#a89450'][(r() * 5) | 0], near = Math.max(0, 1 - Math.abs(x + w / 2 - 240) / 220);
      poly(c, tone(col, '#ffc880', near * 0.35), [[x + 2, y], [x + w - 2, y], [x + w + 4, y + h], [x - 4, y + h]]);
      for (let k = 2; k < h - 1; k += 2) for (let u = x + (k % 4); u < x + w; u += 4 + row) rect(c, tone(col, k % 4 ? '#ffe8a0' : '#24183c', 0.3), u, y + k, 1, 1 + row / 3);
      stroke(c, '#c89468', [[x + 2, y], [x + w - 2, y]], 1); stroke(c, '#3c2c4c', [[x + w, y], [x + w + 4, y + h]], 1);
      x += w + 2;
    }
    y += h;
  }
}

// The river that winds down the valley toward us.
const LEFT = curve([[236, 150], [228, 158], [256, 168], [214, 182], [236, 200], [170, 230], [150, 272]], false, 10);
const RIGHT = curve([[244, 150], [246, 158], [278, 168], [256, 182], [300, 200], [306, 230], [330, 272]], false, 10);
const riverPath = c => { c.beginPath(); c.moveTo(LEFT[0][0], LEFT[0][1]); for (const [x, y] of LEFT) c.lineTo(x, y); for (const [x, y] of RIGHT.slice().reverse()) c.lineTo(x, y); c.closePath(); };

// The hilltop we stand on, and the plants that frame the view.
function paintHill(c) {
  const lip = curve([[-10, 204], [60, 199], [120, 212], [180, 216], [240, 214], [320, 217], [380, 209], [440, 200], [490, 204]]);
  poly(c, '#3c3450', [...lip, [490, H], [-10, H]]);
  stroke(c, '#ffc078', lip, 1); stroke(c, '#8c5c64', lip.map(([x, y]) => [x, y + 2]), 2);
  const r = rnd(9);
  for (let i = 0; i < 900; i++) { const y = 216 + r() * 54; rect(c, ['#54445c', '#2c2440', '#6c5460', '#1c1830'][(r() * 4) | 0], r() * W, y, 1 + r() * 4, 1); }
  for (let i = 0; i < 260; i++) { const x = r() * W, at = lip[Math.min(lip.length - 1, lip.findIndex(p => p[0] >= x) >>> 0)] || [0, 214], y = at[1] + 2 + r() * r() * 16, lean = (240 - x) / 240; for (let j = -1; j <= 1; j++) stroke(c, j === (lean > 0 ? 1 : -1) ? '#d89c58' : '#34344c', [[x + j, y + 2], [x + j * 3, y - 3 - r() * 5]], 1); if (i % 11 === 0) { rect(c, i % 2 ? '#fff0d0' : '#ff9cb0', x, y - 7, 2, 2); } }
  rubble(c, { x0: 0, x1: W, y0: 214, y1: 236, n: 40, seed: 17, size: [2, 7], cols: ['#6c5464', '#4c3c54', '#8c6c6c'], light: '#ffd8a0' });
  const dim = { trunk: ['#1c1030', '#3c2444', '#f0a060'], leaf: ['#141830', '#242c3c', '#c89050'] };
  palm(c, 6, 214, 150, 18, 1.15, { ...dim, lightX: 1 }); palm(c, 478, 214, 128, -20, 1.05, dim);
  banana(c, 8, 236, 0.9, 0, ['#14142c', '#242c3c', '#4c5c44', '#f0a860']); banana(c, 476, 240, 0.9, 0, ['#14142c', '#242c3c', '#4c5c44', '#f0a860']);
}

export function close(A) {
  A.image(A.bake('c25_close_sky', W, H, paintSky));
  let now = 0;
  A.live((c, f) => {
    const day = ease((now - 1500) / 3500);
    if (day > 0) for (let i = 0; i < 11; i++) { const a = -Math.PI / 2 + (i - 5) * 0.25 + Math.sin(f / 40 + i) * 0.02; c.globalAlpha = (0.05 + (i % 2) * 0.05) * day; poly(c, '#fff0c0', [SUN, [SUN[0] + Math.cos(a - 0.05) * 300, SUN[1] + Math.sin(a - 0.05) * 300], [SUN[0] + Math.cos(a + 0.05) * 300, SUN[1] + Math.sin(a + 0.05) * 300]]); }
    c.globalAlpha = 1;
    // a jet drawing its line across everyone's sky, and a satellite's glint
    const jx = 40 + now * 0.032, jy = 60 - now * 0.004;
    for (let i = 0; i < 90; i++) { c.globalAlpha = 0.7 * (1 - i / 90); rect(c, '#fff0e0', jx - 8 - i * 1.6, jy + i * 0.2 + (i > 30 ? hash(i, 2) * 2 : 0), 2, i > 45 ? 2 : 1); }
    c.globalAlpha = 1;
    poly(c, '#f4ecf4', [[jx - 9, jy - 1], [jx + 6, jy - 3], [jx + 9, jy - 1], [jx - 8, jy + 2]]); poly(c, '#8c80b0', [[jx - 2, jy], [jx - 8, jy + 7], [jx - 4, jy + 7], [jx + 3, jy]]); poly(c, '#c8506c', [[jx - 8, jy], [jx - 11, jy - 6], [jx - 8, jy - 6], [jx - 4, jy - 1]]);
    const sx = 420 - now * 0.012, sy = 76;
    rect(c, '#ffffff', sx, sy, 2, 2); rect(c, '#8cb4e8', sx - 5, sy, 4, 2); rect(c, '#8cb4e8', sx + 3, sy, 4, 2); if (f % 14 < 3) { rect(c, '#ffffff', sx - 3, sy + 1, 9, 1); rect(c, '#ffffff', sx + 1, sy - 3, 1, 9); }
    riftTear(c, f, 240, CY, 1 - ease(now / 2600));
    for (let i = 0; i < 9; i++) { const x = ((f * 1.6 + i * 37 + (i % 3) * 20) % 560) - 40, y = 78 + (i % 4) * 9 + Math.sin(f / 4 + i) * 2, up = (f + i) % 4 < 2 ? -3 : 1; stroke(c, '#3c2450', [[x - 4, y + up], [x, y], [x + 4, y + up]], 1); }
  });
  const mirror = sheet(c => { paintSky(c); });
  A.image(A.bake('c25_close_land', W, H, paintLand));
  A.live((c, f) => {
    c.save(); riverPath(c); c.clip();
    water(c, f, mirror, { y0: 150, y1: 240, tint: '#54489c', strength: 0.12, squash: 1.1, sway: 2, lines: '#fff0c0', glints: [[240, 12, '#ffd870'], [242, 5, '#fffbe0']], x0: 140, x1: 340 });
    c.restore();
    stroke(c, '#f0b074', LEFT, 1); stroke(c, '#f0b074', RIGHT, 1); stroke(c, '#34284c', LEFT.map(([x, y]) => [x - 2, y]), 2); stroke(c, '#34284c', RIGHT.map(([x, y]) => [x + 2, y]), 2);
    const x = 250 + Math.sin(f / 30) * 3, y = 192;              // one boat, going on
    poly(c, '#2c1838', [[x - 12, y - 2], [x + 12, y - 3], [x + 8, y + 2], [x - 8, y + 2]]); rect(c, '#2c1838', x - 1, y - 11, 3, 9); oval(c, '#2c1838', x + 0.5, y - 12, 2, 2); stroke(c, '#ffc078', [[x - 11, y - 3], [x + 11, y - 4]], 1);
    thread(c, f, 298, 106, { h: 46, w: 4, wind: 20, sway: 4, light: [-1, 0.4], seed: 2, alpha: 0.7, cols: ['#6c4c78', '#b4748c', '#f0ac90'] });
    thread(c, f, 90, 134, { h: 30, w: 3, wind: 14, sway: 4, light: [1, 0.3], seed: 7, alpha: 0.55, cols: ['#6c4c78', '#b4748c', '#f0ac90'] });
  });
  A.image(A.bake('c25_close_hill', W, H, paintHill));
  // two pairs who do not agree
  const folk = [0, 1].map(v => A.bake('c25_close_folk' + v, W, H, c => {
    const l = { light: 1, glowCol: '#ffc078', darkCol: '#241844' }, r = { ...l, light: -1 };
    person(c, 45, 219, 66, { ...l, dir: 1, coat: '#e8dcd0', gown: true, legs: '#d8c8c4', sash: '#d09838', skin: '#98604c', hair: '#b0a8bc', arm: v ? 'up' : 'down', ph: 0.6 });
    person(c, 82, 220, 62, { ...l, light: 1, dir: -1, coat: '#3c6ca0', legs: '#2c3454', skin: '#c08060', hair: '#1c0c20', arm: v ? 'down' : 'up', ph: 2 });
    person(c, 423, 220, 62, { ...r, dir: 1, coat: '#c85460', gown: true, legs: '#5c3450', sash: '#f0c860', skin: '#a86c54', hat: 'scarf', hatCol: '#3c7c78', arm: v ? 'down' : 'carry', ph: 1 });
    person(c, 451, 219, 68, { ...r, dir: -1, coat: '#4c7460', legs: '#34344c', skin: '#e0a884', hair: '#8c5c38', hat: 'cap', hatCol: '#54445c', arm: v ? 'carry' : 'down', ph: 3 });
  }));
  const talkers = A.image(folk[0]);
  const party = heroParty(A, { light: '#ffe0c0', ground: 216 });
  return {
    tick(t) {
      now = t;
      talkers.setTexture(folk[Math.floor(t / 900) % 2]);
      party.tick(t);
      zoomTo(A, 1.08 - 0.08 * ease(t / 6000), 240, 150);
    }
  };
}

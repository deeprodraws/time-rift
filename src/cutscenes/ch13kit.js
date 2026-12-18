// Chapter 13's own painters: oil palms, Portuguese caravels, dugout canoes and
// the heroes placed where a shot has clear floor. Original art, painted in code.

import { rect, poly, oval, curve, stroke } from '../core/anime.js';
import { hero, HERO_FRAMES, HERO_FOOT } from './heroes.js';
import { tone } from './scenery.js';

// A palm leaning by lean pixels. side 1: lit from the right.
export function palm(c, x, foot, h, lean, s, { trunk = '#54304c', lit = '#e8946c', leaf = '#2c3448', leaf2 = '#3c4c50', edge = '#b08860' } = {}) {
  const top = [x + lean, foot - h], t = curve([[x, foot], [x + lean * 0.3, foot - h * 0.5], top]);
  stroke(c, trunk, t, 5 * s, 3 * s); stroke(c, lit, t.map(([a, b]) => [a + 1.6 * s, b]), 1);
  for (let i = 1; i < 12; i++) { const p = t[Math.floor(i / 12 * (t.length - 1))]; rect(c, tone(trunk, '#000000', 0.3), p[0] - 2 * s, p[1], 4 * s, 1); }
  for (const [a, l] of [[-2.9, 26], [-2.4, 24], [-1.9, 18], [-1.2, 18], [-0.7, 24], [-0.2, 27], [0.35, 22], [2.8, 22]]) {
    const rib = curve([top, [top[0] + Math.cos(a) * l * 0.55 * s, top[1] + Math.sin(a) * l * 0.5 * s], [top[0] + Math.cos(a) * l * s, top[1] + Math.sin(a) * l * 0.45 * s + 9 * s]]);
    stroke(c, leaf, rib.map(([u, v]) => [u, v + 1.5 * s]), 4.5 * s, 1);
    rib.forEach(([u, v], i) => { const k = i / rib.length, d = (7 - k * 4) * s; stroke(c, i % 2 ? leaf2 : leaf, [[u, v], [u - Math.sign(Math.cos(a)) * 2 * s, v + d]], 1); });
    stroke(c, Math.cos(a) > 0 ? edge : leaf2, rib, 1);
  }
  for (const d of [-2, 1, 3]) oval(c, '#6c3c30', top[0] + d * s, top[1] + 3 * s, 2 * s, 2.4 * s);
}

// A caravel on the water at (x, y), s its size, dir 1 sailing right. haze pushes it back.
export function caravel(c, x, y, s, dir, { sail = '#f4dcc0', shade = '#b88c98', hull = '#54283c', lit = '#e89870', haze = null, fog = 0, cross = '#b02c34' } = {}) {
  const k = col => haze && col ? tone(col, haze, fog) : col, P = a => a.map(([u, v]) => [x + dir * u * s, y + v * s]);
  for (const [u, h] of [[-16, 36], [3, 52], [22, 34]]) stroke(c, k('#3c2034'), P([[u, -8], [u, -h - 8]]), Math.max(1, 2 * s));
  const square = (u, top, w, h) => {
    poly(c, k(sail), [...P([[u - w / 2, top]]), ...curve(P([[u + w / 2, top], [u + w / 2 + 6, top + h * 0.55], [u + w / 2, top + h]])), ...P([[u - w / 2, top + h]])]);
    poly(c, k(shade), P([[u - w / 2, top], [u - w * 0.18, top], [u - w * 0.14, top + h], [u - w / 2, top + h]]));
    stroke(c, k('#3c2034'), P([[u - w / 2 - 2, top], [u + w / 2 + 2, top]]), 1);
    if (cross && s > 0.45) { stroke(c, k(cross), P([[u + 2, top + 4], [u + 2, top + h - 4]]), Math.max(1, 3 * s)); stroke(c, k(cross), P([[u - w * 0.24, top + h * 0.45], [u + w * 0.34, top + h * 0.45]]), Math.max(1, 3 * s)); }
  };
  square(5, -54, 26, 24); square(4, -68, 16, 11); square(23, -38, 18, 20);
  poly(c, k(sail), curve(P([[-16, -44], [-22, -26], [-34, -12], [-18, -14], [-2, -12]]), true)); poly(c, k(shade), P([[-16, -42], [-24, -22], [-32, -13], [-20, -16]]));
  poly(c, k(hull), P([[-34, -14], [-24, -14], [-24, -8], [22, -8], [26, -13], [38, -13], [28, 2], [-26, 2]]));
  stroke(c, k(lit), P([[-33, -13], [-24, -13], [-23, -8], [21, -8], [26, -12], [37, -12]]), 1);
  stroke(c, k(tone(hull, '#000000', 0.3)), P([[-30, -3], [32, -4]]), 1);
  if (cross) poly(c, k(cross), P([[3, -60], [3, -66], [-9, -63]]));
}

// A dugout canoe with its paddlers' seats empty.
export function canoe(c, x, y, len, { col = '#5c3038', lit = '#e8986c', dark = '#2c1428' } = {}) {
  poly(c, col, curve([[x - len / 2 - 8, y - 6], [x - len / 2 + 6, y], [x, y + 2], [x + len / 2 - 6, y], [x + len / 2 + 8, y - 7], [x + len / 2 - 4, y + 7], [x, y + 9], [x - len / 2 + 4, y + 7]], true));
  stroke(c, lit, curve([[x - len / 2 - 7, y - 6], [x - len / 2 + 6, y], [x, y + 2], [x + len / 2 - 6, y], [x + len / 2 + 7, y - 7]]), 1);
  stroke(c, dark, curve([[x - len / 2 + 4, y + 6], [x, y + 8], [x + len / 2 - 4, y + 6]]), 2);
}

// The four heroes dropping onto the given centres, so they never stand on the set.
export function partyAt(A, spots, ground, land, light = '#d8b8ff') {
  const rest = ground - HERO_FOOT;
  const party = ['knight', 'archer', 'mage', 'healer'].map((name, i) => {
    const x = spots[i], side = i < 2 ? 1 : -1;
    const shade = A.add(A.scene.add.ellipse(x, ground + 3, 40, 7, 0x08041a, 0.55).setAlpha(0));
    return { name, side, shade, img: A.image(hero(A, name, side, 0, light), x - 48, -130) };
  });
  return t => party.forEach((h, i) => {
    h.img.setTexture(hero(A, h.name, h.side, (Math.floor(t / 110) + i * 2) % HERO_FRAMES, light));
    const k = Math.max(0, Math.min(1, (t - (land + i * 190)) / 420));
    h.img.setY(-130 + (rest + 130) * k * k); h.shade.setAlpha(k);
  });
}

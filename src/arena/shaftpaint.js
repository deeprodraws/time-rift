// Paints the two views of one age of The Descent's shaft. Nothing here touches the
// game or the page, so it can run in a background thread (shaftworker.js).

import { Pic, ramp, tone, hash, noise, rockAt } from './raster.js';
import { AGES_ART, farViews, nearViews, hangings, buried, PW, GY, HOLE } from './descentages.js';

export const BAND = 300;               // height of one age
const FAR = 24;                        // the far view hangs over by this much
const LAST = AGES_ART.length - 1;

function paintFar(i) {
  const p = new Pic(PW, (BAND + FAR) * 2);
  p.sky(AGES_ART[i].sky);
  farViews[i](p);
  return p;
}

const ROCK = AGES_ART.map(a => ramp(...a.rock)), TOP = AGES_ART.map(a => ramp(...a.top));

function paintNear(i) {
  const p = new Pic(PW, BAND * 2), end = BAND * 2, R = ROCK[i], T = TOP[i], below = ROCK[Math.min(i + 1, LAST)], last = i === LAST;
  nearViews[i](p);

  // the cavern: a roof of rock, walls at both sides, the ground, and the shaft
  // going on through it, with its back wall in shadow
  const ceiling = x => (i ? 14 + ((x - 480) / 480) ** 2 * 34 + noise(x / 34, i) * 20 + noise(x / 9, i + 5) * 7 : 0);
  const side = y => (i ? 9 : Math.max(0, (y - 400) / 14)) + (i ? 1 : Math.min(1, y / 500)) * (noise(y / 40, i + 20) * 24 + noise(y / 10, i + 30) * 8);
  const lip = (y, s) => (last ? -1e4 * s : (noise(y / 13, i + 40 + s) - 0.4) * 15 - (y - GY < 10 ? (10 - (y - GY)) * 0.5 : 0));
  for (let y = 0; y < end; y++) {
    const s0 = side(y), s1 = side(y + 300), l = HOLE[0] + lip(y, 1), e = HOLE[1] - lip(y, -1);
    for (let x = 0; x < PW; x++) {
      const L = x < 480 ? 1 : -1, d = y - GY, roof = ceiling(x) - y, wall = Math.max(s0 - x, s1 - (PW - 1 - x));
      const inside = last ? false : x >= l && x < e;
      if (d >= 0 && !inside) {
        const grain = noise(x / 5, y / 3) - 0.5;
        if (d < 9 + noise(x / 12, i) * 7) p.px(tone(T, 0.82 - d / 17 + grain * 0.5, x, y), x, y);
        else p.px(tone(noise(x / 8, y / 6) * 0.5 + (y - GY) / 76 > 1.02 ? below : R, rockAt(x + i * 137, y + i * 61, L) + 0.06 - (d < 20 ? 0.12 : 0), x, y), x, y);
      } else if (d >= 0) {
        const n = Math.min(x - l, e - x) / 150;
        p.px(tone(d > 52 ? below : R, rockAt(x + 400 + i * 137, y + i * 61, 0, 34, 20) * 0.42 + n * 0.1 - 0.02 - (d < 6 ? 0.1 : 0), x, y), x, y);
      } else if (roof > 0 || wall > 0) {
        const in1 = roof > 0 && x > HOLE[0] + 6 && x < HOLE[1] - 6;
        p.px(tone(R, in1 ? rockAt(x + 400 + i * 137, y + i * 61, 0, 34, 20) * 0.42 : rockAt(x + i * 137, y + i * 61, L) - Math.min(0.2, Math.max(roof, wall) / 160), x, y), x, y);
      }
    }
  }
  if (i) hangings(p, i, ceiling);
  if (!last) {
    // old carved signs on the back wall, still glowing
    for (let k = 0; k < 9; k++) {
      const x = 384 + k * 24, y = 562 - Math.round(Math.cos((k - 4) / 4) * 8);
      for (let b = 0; b < 12; b++) if (hash(k * 5 + i, b) > 0.42) { const u = b % 3, v = Math.floor(b / 3); p.rect('#4cc8e8', x - 5 + u * 4, y + v * 4, 3, 2); if (hash(b, k) > 0.5) p.rect('#4cc8e8', x - 5 + u * 4, y + v * 4, 2, 5); }
      p.lamp(x, y + 7, 20, '#40b8e8', 0.32);
    }
  }
  [44, 150, 236, 676, 792, 884].forEach((x, k) => {
    const a = x + hash(k, i) * 30, b = GY + 28 + hash(k, i + 9) * 16;
    p.oval(R[0], a + 9, b + 9, 16, 13); p.oval(R[1], a + 9, b + 10, 14, 11);
    if (k % 3 === i % 3) for (const [u, h, t] of [[2, 15, -4], [9, 20, 0], [16, 13, 4]]) {      // a pocket of crystals
      const C = ramp('#183c6c', '#48b8e0', '#e8ffff');
      p.slab([[a + u - 3, b + 18], [a + u - 3 + t, b + 21 - h], [a + u + t, b + 16 - h], [a + u + 3 + t, b + 21 - h], [a + u + 3, b + 18]], C, { side: 0.8 }); p.lamp(a + 9, b + 9, 22, '#48b8e0', 0.14);
    } else buried[i](p, a, b);
  });
  p.finish({ rim: AGES_ART[i].light, a: i === LAST ? 0.34 : 0.46, line: AGES_ART[i].line });
  return p;
}

export const paintView = (what, i) => (what === 'far' ? paintFar(i) : paintNear(i));

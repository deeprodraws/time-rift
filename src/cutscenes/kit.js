// Pieces every chapter's animated cutscenes share, so they all look like one
// game: the camera push, close-up eyes, talking faces, the time rift and the
// four heroes watching it. See core/anime.js for the brushes and ch16.js for a
// finished chapter.

import { rift } from '../core/riftwatch.js';
import { W, H } from '../config.js';
import { rect, poly, oval, stroke } from '../core/anime.js';
import { hero, HERO_FRAMES, HERO_FOOT } from './heroes.js';

export const INK = '#24122a';
export const ease = k => k <= 0 ? 0 : k >= 1 ? 1 : 1 - (1 - k) * (1 - k);

// A slow camera push about the point (fx, fy). z is 1 or more.
export const zoomTo = (A, z, fx, fy) => A.layer.setScale(z).setPosition((1 - z) * fx, (1 - z) * fy);

// [mouth open, eyes shut, sway] for a close-up right now.
export const talkFace = (t, talking, seed = 0) =>
  [talking && Math.floor(t / 130) % 2 ? 1 : 0, (t + seed * 700) % 3100 < 130 ? 1 : 0, Math.floor((t + seed * 300) / 420) % 2];

// Calm eyes for a big face. o: iris, look (-2..2), lid (skin colour, for a heavy stare).
export function eyes(c, x1, x2, y, blink, o = {}) {
  for (const x of [x1, x2]) {
    if (blink) { stroke(c, INK, [[x - 6, y + 1], [x, y + 3], [x + 6, y + 1]], 2); continue; }
    const look = o.look ?? 1, heavy = o.lid ? 1 : 0;
    oval(c, '#f4e8dc', x, y + 1, 6, 3.6);
    oval(c, o.iris ?? '#3a2418', x + look, y + 1, 3, 3.6);
    rect(c, INK, x + look - 1, y, 3, 3); rect(c, '#ffffff', x + look - 1, y, 1, 1);
    if (heavy) rect(c, o.lid, x - 7, y - 4, 15, 4);
    stroke(c, INK, [[x - 7, y + heavy], [x - 3, y - 3 + heavy * 3], [x + 3, y - 3 + heavy * 3], [x + 7, y - 1 + heavy]], 2);
    stroke(c, '#8a4c38', [[x - 4, y + 5], [x + 4, y + 5]], 1);
  }
}

// The tear in time, for painting inside an A.live layer. open runs 0..1.
export function riftTear(c, f, cx, cy, open) {
  rift.saw(open);
  if (open <= 0.02) return;
  const half = 44 * open, tall = 68 * (0.3 + 0.7 * Math.min(1, open * 1.4));
  const tear = k => {
    const pts = [];
    for (let i = 0; i <= 10; i++) { const y = -1 + i / 5; pts.push([cx + (1 - y * y) * half * k + ((i % 2) * 7 - 3) * k * open + Math.sin(f / 2 + i) * 2, cy + y * tall * k]); }
    for (let i = 10; i >= 0; i--) { const y = -1 + i / 5; pts.push([cx - (1 - y * y) * half * k + ((i % 2) * -6 + 3) * k * open + Math.sin(f / 2 + i * 2) * 2, cy + y * tall * k]); }
    return pts;
  };
  for (let i = 0; i < 20; i++) {       // wind drawn into it
    const a0 = f * (0.06 + (i % 5) * 0.012) + i * 1.9, shrink = ((f * 2 + i * 31) % 60) / 60;
    const R = (44 + (i * 23) % 120) * (1.25 - shrink * 0.5) * open, pts = [];
    for (let k = 0; k <= 8; k++) { const a = a0 + (0.5 + (i % 4) * 0.25) * k / 8; pts.push([cx + Math.cos(a) * R * 1.45, cy + Math.sin(a) * R * 0.62]); }
    stroke(c, ['#5a48a8', '#8a68d0', '#b89cf0', '#e8dcff'][i % 4], pts, 1, 2 + (i % 3));
  }
  poly(c, '#6a34b0', tear(1.3)); poly(c, '#b070ff', tear(1.12)); poly(c, '#e0c4ff', tear(0.92)); poly(c, '#fffaff', tear(0.66));
  for (let i = 0; i < 16; i++) {     // splinters of time
    const k = ((f * 1.4 + i * 13) % 50) / 50, a = i * 2.4 + f / 14, R = (150 - k * 140) * open;
    const x = cx + Math.cos(a) * R * 1.4, y = cy + Math.sin(a) * R * 0.7, s = 2 + (i % 3) * 2;
    poly(c, i % 3 ? '#c8a8ff' : '#fff4c0', [[x, y - s], [x + s * 0.7, y], [x, y + s], [x - s * 0.7, y]]);
  }
}

// The four heroes from behind, standing on the ground line. Call after painting
// whatever is behind them. land: drop in at that many ms (leave out to have them
// already standing). Returns { tick(t) }.
export function heroParty(A, { light = '#e8d0ff', ground = 214, land = null } = {}) {
  const names = ['knight', 'archer', 'mage', 'healer'], spots = [96, 168, 264, 336], side = [1, 1, -1, -1];
  const shade = spots.map(x => A.add(A.scene.add.ellipse(x + 40, ground + 3, 46, 8, 0x08041a, 0.55).setAlpha(land == null ? 1 : 0)));
  const rest = ground - HERO_FOOT;
  const heroes = names.map((n, i) => A.image(hero(A, n, side[i], 0, light), spots[i] - 8, land == null ? rest : -130));
  return {
    tick(t) {
      heroes.forEach((h, i) => {
        h.setTexture(hero(A, names[i], side[i], (Math.floor(t / 110) + i * 2) % HERO_FRAMES, light));
        if (land == null) return;
        const k = Math.max(0, Math.min(1, (t - (land + i * 190)) / 420));
        h.setY(-130 + (rest + 130) * k * k);
        shade[i].setAlpha(k);
      });
    }
  };
}

export { W, H };

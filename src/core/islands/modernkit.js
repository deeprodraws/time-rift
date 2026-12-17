// The frame both Unit 9 islands share: the same ground plan (the way home at the
// bottom, a gate to the left, the top and the right, each on its own branch of
// the road) and a few things to stand on it.

import { TILE } from '../tiles.js';
import { grid, homeGate, topic, O } from '../islandkit.js';
import { pen, road, paintLand, scatter, noise } from './unit6.js';

export const COLS = 34, ROWS = 30;
const GATE_AT = { left: [128, 268], top: [272, 180], right: [416, 268] };

export function tree(k, leaf = ['#8ccc6a', '#4e9048', '#2e6434']) {
  const { ball, box, P } = pen(k);
  k.shadow(5, 38, 24, 4, 0.4);
  box(14, 24, 7, 18, ['#9a744e', '#6e4e36', '#422e24']);
  ball(17, 16, 14, 13, leaf); ball(10, 20, 7, 6, leaf, null); ball(24, 13, 7, 6, leaf, null);
  for (const [x, y] of [[9, 9], [15, 5], [22, 17], [13, 18]]) P(leaf[0], x, y, 3, 2);
}

export function fence(k) {
  const { P, box } = pen(k);
  k.shadow(1, 13, 44, 2, 0.3);
  for (let x = 2; x < 44; x += 10) box(x, 2, 4, 13, ['#c8a878', '#9a7a52', '#6a5036']);
  for (const y of [5, 10]) { P(O, 2, y, 40, 3); P('#b08a5a', 2, y + 1, 40, 1); }
}

// `regions(x, y, n)` colours the land off the road (n is 0 to 1 noise), `pave`
// colours the road itself and `tufts` scatters small things beside it.
export function modernIsland({ name, tex, gate, chapters, regions, curb, pave, tufts, ...rest }) {
  const map = grid(COLS, ROWS).done(), W = COLS * TILE, H = ROWS * TILE;
  const way = road(W, H,
    [[272, 348], [270, 312], [272, 280]],
    [[272, 280], [232, 284], [176, 290], [130, 278]],
    [[272, 280], [272, 236], [272, 188]],
    [[272, 280], [312, 284], [368, 290], [414, 278]]);
  const colorAt = (x, y) => {
    const d = way(x, y) + (noise(x, y, 7, 4) - 0.5) * 3;
    if (d < 13) return pave(x, y);
    if (d < 15.5) return curb;
    return regions(x, y, noise(x, y, 24, 61) * 0.7 + noise(x, y, 7, 62) * 0.3);
  };
  const land = paintLand(map, colorAt);
  return {
    name, unit: 9, gate, tex, map,
    ground: k => { land(k); scatter(map, 9, 23, (x, y, r) => { if (way(x, y) > 18) tufts(k.P, x, y, r); }); },
    shelves: [{ cx: 272, cy: 232, rx: 250, ry: 150 }, { cx: 272, cy: 140, rx: 134, ry: 114 }, { cx: 398, cy: 270, rx: 132, ry: 116 }, { cx: 150, cy: 270, rx: 128, ry: 112 }],
    portals: {
      home: homeGate(272, 344),
      ...Object.fromEntries(chapters.map(([key, side, col, id]) => [key, topic(...GATE_AT[side], col, id)]))
    },
    ...rest
  };
}

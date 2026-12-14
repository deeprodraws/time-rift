// Background props for the fight stages: buildings, trees, ships. Each one is
// lit from the top left, with a dark outline and a cast shadow to the lower
// right. (x, y) is the middle of the prop's foot.

import { LINE, sh } from './paint.js';

const SHD = '#1c1030';

export function shadow(p, x, y, w, a = 0.35) { p.A(SHD, a, x - w / 2 + 3, y - 1, w + 4, 3); }

export function house(p, x, y, o = {}) {
  const w = o.w || 18, h = o.h || 12, wall = o.wall || '#b89a74', roof = o.roof || '#5a3a2a';
  shadow(p, x, y, w);
  p.R(LINE, x - w / 2 - 1, y - h - 1, w + 2, h + 1);
  p.R(wall, x - w / 2, y - h, w, h);
  p.R(sh(wall, 0.6), x - w / 2, y - h, 2, h);
  p.R(sh(wall, -0.7), x + w / 2 - 4, y - h, 4, h);
  p.R(sh(wall, -1), x - w / 2, y - h, w, 2);                  // under the eaves
  const rh = o.rh || Math.round(w * 0.5);
  p.P(LINE, [[x - w / 2 - 3, y - h + 1], [x, y - h - rh - 1], [x + w / 2 + 3, y - h + 1]]);
  p.P(roof, [[x - w / 2 - 2, y - h], [x, y - h - rh], [x + w / 2 + 2, y - h]]);
  p.P(sh(roof, 0.6), [[x - w / 2 - 2, y - h], [x, y - h - rh], [x - 1, y - h]]);
  if (o.windows !== false) {
    const lit = o.lit;
    for (let i = 0; i < (o.win || 2); i++) {
      const wx = x - w / 2 + 4 + i * Math.max(5, (w - 8) / Math.max(1, (o.win || 2) - 1) - 1);
      p.R(lit ? '#ffcf6a' : '#24172e', wx, y - h + 4, 2, 3);
    }
  }
  if (o.door) p.R('#24172e', x - 1, y - 5, 3, 5);
}

export function dome(p, x, y, o = {}) {
  const w = o.w || 20, h = o.h || 10, c = o.c || '#c9b48a', top = o.top || '#3a8a8a';
  shadow(p, x, y, w);
  p.R(LINE, x - w / 2 - 1, y - h - 1, w + 2, h + 1);
  p.R(c, x - w / 2, y - h, w, h);
  p.R(sh(c, 0.6), x - w / 2, y - h, 2, h);
  p.R(sh(c, -0.7), x + w / 2 - 4, y - h, 4, h);
  for (let i = 0; i < 3; i++) p.R('#24172e', x - w / 2 + 3 + i * (w - 6) / 2, y - h + 3, 2, 4);
  const r = w * 0.38;
  p.E(LINE, x, y - h, r + 1, r * 0.95 + 1);
  p.E(top, x, y - h, r, r * 0.95);
  p.E(sh(top, 0.8), x - r * 0.35, y - h - r * 0.45, r * 0.35, r * 0.3);
  p.R(LINE, x - r, y - h, 2 * r, 1);
  p.R(sh(c, 0.4), x, y - h - r - 4, 1, 4);
}

export function minaret(p, x, y, o = {}) {
  const h = o.h || 34, c = o.c || '#d8c49a';
  p.R(LINE, x - 3, y - h - 1, 7, h + 1);
  p.R(c, x - 2, y - h, 5, h);
  p.R(sh(c, 0.6), x - 2, y - h, 1, h);
  p.R(sh(c, -0.7), x + 2, y - h, 1, h);
  p.R(LINE, x - 4, y - h * 0.7, 9, 3); p.R(sh(c, 0.3), x - 3, y - h * 0.7 + 1, 7, 1);
  p.P(LINE, [[x - 3, y - h], [x + 0.5, y - h - 7], [x + 4, y - h]]);
  p.P(o.top || '#3a8a8a', [[x - 2, y - h], [x + 0.5, y - h - 6], [x + 3, y - h]]);
}

export function tower(p, x, y, o = {}) {
  const w = o.w || 12, h = o.h || 30, c = o.c || '#8a8494';
  shadow(p, x, y, w);
  p.R(LINE, x - w / 2 - 1, y - h - 4, w + 2, h + 4);
  p.R(c, x - w / 2, y - h, w, h);
  p.R(sh(c, 0.7), x - w / 2, y - h, 2, h);
  p.R(sh(c, -0.8), x + w / 2 - 3, y - h, 3, h);
  for (let i = 0; i < w; i += 3) p.R(c, x - w / 2 + i, y - h - 3, 2, 3);
  for (let yy = y - h + 4; yy < y - 2; yy += 4) p.R(sh(c, -0.3), x - w / 2 + 2 + ((yy / 4) % 2) * 3, yy, 3, 1);
  p.R('#24172e', x - 1, y - h + 6, 2, 4);
  if (o.roof) {
    p.P(LINE, [[x - w / 2 - 2, y - h - 2], [x, y - h - w - 2], [x + w / 2 + 2, y - h - 2]]);
    p.P(o.roof, [[x - w / 2 - 1, y - h - 3], [x, y - h - w - 1], [x + w / 2 + 1, y - h - 3]]);
    p.P(sh(o.roof, 0.6), [[x - w / 2 - 1, y - h - 3], [x, y - h - w - 1], [x, y - h - 3]]);
  }
  if (o.flag) {
    p.R(LINE, x, y - h - (o.roof ? w + 9 : 12), 1, 9);
    p.R(o.flag, x + 1, y - h - (o.roof ? w + 9 : 12), 6, 4);
  }
}

export function wall(p, x0, x1, y, h, c) {
  p.R(LINE, x0, y - h - 4, x1 - x0, h + 4);
  p.R(c, x0, y - h, x1 - x0, h);
  p.R(sh(c, 0.6), x0, y - h, x1 - x0, 1);
  for (let x = x0; x < x1 - 1; x += 4) p.R(c, x, y - h - 3, 2, 3);
  for (let yy = y - h + 3; yy < y; yy += 3) for (let x = x0 + ((yy / 3) % 2) * 3; x < x1 - 3; x += 7) p.R(sh(c, -0.35), x, yy, 4, 1);
  p.A(SHD, 0.3, x0 + 2, y, x1 - x0, 2);
}

export function yurt(p, x, y, o = {}) {
  const w = o.w || 18, c = o.c || '#e8dcc0';
  shadow(p, x, y, w);
  p.E(LINE, x, y - 6, w / 2 + 1, 7);
  p.R(LINE, x - w / 2 - 1, y - 7, w + 2, 7);
  p.R(c, x - w / 2, y - 7, w, 7);
  p.E(c, x, y - 7, w / 2, 6);
  p.E(sh(c, 0.6), x - w * 0.2, y - 10, w * 0.22, 2.5);
  p.R(sh(c, -0.8), x + w / 2 - 4, y - 7, 4, 7);
  p.R('#8a3a2a', x - w / 2, y - 6, w, 1);
  p.R('#3a2418', x - 2, y - 5, 4, 5);
}

export function tent(p, x, y, o = {}) {
  const w = o.w || 20, h = o.h || 12, c = o.c || '#c8b08a';
  shadow(p, x, y, w);
  p.P(LINE, [[x - w / 2 - 1, y + 0.5], [x, y - h - 1], [x + w / 2 + 1, y + 0.5]]);
  p.P(c, [[x - w / 2, y], [x, y - h], [x + w / 2, y]]);
  p.P(sh(c, 0.6), [[x - w / 2, y], [x, y - h], [x - 2, y]]);
  p.P('#24172e', [[x - 2, y], [x, y - h * 0.5], [x + 2, y]]);
  if (o.flag) { p.R(LINE, x, y - h - 7, 1, 7); p.R(o.flag, x + 1, y - h - 7, 5, 3); }
}

export function pine(p, x, y, o = {}) {
  const h = o.h || 22, c = o.c || '#2a5a44', snow = o.snow;
  shadow(p, x, y, 8, 0.25);
  p.R('#3a2418', x - 1, y - 4, 2, 4);
  for (let i = 0; i < 3; i++) {
    const ty = y - 3 - i * h * 0.27, tw = (3 - i) * 4 + 2;
    p.P(LINE, [[x - tw - 1, ty + 0.5], [x, ty - h * 0.42 - 1], [x + tw + 1, ty + 0.5]]);
    p.P(c, [[x - tw, ty], [x, ty - h * 0.42], [x + tw, ty]]);
    p.P(sh(c, 0.6), [[x - tw, ty], [x, ty - h * 0.42], [x - 1, ty]]);
    if (snow) p.P('#eef2ff', [[x - tw * 0.6, ty - h * 0.15], [x, ty - h * 0.42], [x - 1, ty - h * 0.15]]);
  }
}

export function palm(p, x, y, o = {}) {
  const h = o.h || 26, c = o.c || '#3f7a3a';
  for (let i = 0; i < h; i++) p.R(i % 3 ? '#7a5a38' : '#5a3a28', x + Math.round(Math.sin(i / 9) * 2), y - i, 2, 1);
  const tx = x + Math.round(Math.sin(h / 9) * 2), ty = y - h;
  [[-10, 4], [-7, -3], [0, -5], [7, -3], [10, 4]].forEach(([dx, dy]) => {
    p.P(LINE, [[tx, ty - 1], [tx + dx, ty + dy - 1], [tx + dx * 0.6, ty + dy + 2]]);
    p.P(c, [[tx, ty], [tx + dx, ty + dy], [tx + dx * 0.6, ty + dy + 2]]);
  });
  p.E(sh(c, 0.6), tx - 3, ty - 1, 3, 1.5);
}

export function baobab(p, x, y, o = {}) {
  const c = o.c || '#7a5a48', leaf = o.leaf || '#5a7a3a';
  shadow(p, x, y, 14, 0.3);
  p.R(LINE, x - 6, y - 20, 12, 20);
  p.R(c, x - 5, y - 19, 10, 19);
  p.R(sh(c, 0.6), x - 5, y - 19, 2, 19);
  p.R(sh(c, -0.7), x + 2, y - 19, 3, 19);
  [[-9, -26], [-3, -29], [4, -28], [10, -25]].forEach(([dx, dy]) => {
    p.R(c, x + dx * 0.4, y + dy + 6, 2, 8);
    p.E(LINE, x + dx, y + dy, 5, 3);
    p.E(leaf, x + dx, y + dy, 4, 2);
    p.E(sh(leaf, 0.6), x + dx - 1, y + dy - 1, 2, 1);
  });
}

export function bamboo(p, x, y, o = {}) {
  const c = o.c || '#5a9a4a', h = o.h || 30;
  for (let i = 0; i < 4; i++) {
    const bx = x + i * 3 - 5, bh = h - (i % 2) * 6;
    p.R(LINE, bx - 1, y - bh, 3, bh);
    p.R(c, bx, y - bh, 1, bh);
    for (let k = y - bh + 5; k < y; k += 6) p.R(sh(c, -0.6), bx, k, 1, 1);
    p.R(sh(c, 0.5), bx + 1, y - bh + 2, 3, 1);
    p.R(sh(c, 0.3), bx - 3, y - bh + 7, 3, 1);
  }
}

export function stepPyramid(p, x, y, o = {}) {
  const c = o.c || '#a8946a', steps = o.steps || 5, w = o.w || 64, sh_ = 6;
  shadow(p, x, y, w);
  for (let i = 0; i < steps; i++) {
    const sw = w - i * (w / (steps + 1)), sy = y - (i + 1) * sh_;
    p.R(LINE, x - sw / 2 - 1, sy - 1, sw + 2, sh_ + 1);
    p.R(c, x - sw / 2, sy, sw, sh_);
    p.R(sh(c, 0.6), x - sw / 2, sy, sw, 1);
    p.R(sh(c, -0.7), x + sw / 2 - 5, sy, 5, sh_);
  }
  p.R(sh(c, -0.4), x - 4, y - steps * sh_, 8, steps * sh_);                // the stairs
  for (let k = y - steps * sh_; k < y; k += 2) p.R(sh(c, 0.4), x - 4, k, 8, 1);
  const tw = w / (steps + 1) - 2, ty = y - steps * sh_;
  p.R(LINE, x - tw / 2 - 1, ty - 11, tw + 2, 11);
  p.R(o.shrine || '#b84a3a', x - tw / 2, ty - 10, tw, 10);
  p.R(sh(o.shrine || '#b84a3a', 0.6), x - tw / 2, ty - 10, tw, 2);
  p.R('#24172e', x - 2, ty - 6, 4, 6);
}

export function onionDome(p, x, y, o = {}) {
  const c = o.c || '#e8e0d0', top = o.top || '#c8a038', h = o.h || 18;
  p.R(LINE, x - 5, y - h - 1, 10, h + 1);
  p.R(c, x - 4, y - h, 8, h);
  p.R(sh(c, -0.7), x + 2, y - h, 2, h);
  p.R('#24172e', x - 1, y - h + 4, 2, 4);
  p.E(LINE, x, y - h - 4, 6, 6);
  p.E(top, x, y - h - 4, 5, 5);
  p.P(top, [[x - 2, y - h - 8], [x, y - h - 13], [x + 2, y - h - 8]]);
  p.E(sh(top, 0.8), x - 2, y - h - 6, 1.5, 2);
  p.R(LINE, x, y - h - 17, 1, 4);
}

export function ship(p, x, y, o = {}) {
  const w = o.w || 40, c = o.c || '#6a4a30', sail = o.sail || '#e8dcc0';
  p.P(LINE, [[x - w / 2 - 1, y - 9], [x + w / 2 + 1, y - 9], [x + w / 2 - 6, y + 1], [x - w / 2 + 4, y + 1]]);
  p.P(c, [[x - w / 2, y - 8], [x + w / 2, y - 8], [x + w / 2 - 6, y], [x - w / 2 + 4, y]]);
  p.R(sh(c, 0.6), x - w / 2 + 1, y - 8, w - 2, 1);
  p.R(sh(c, -0.6), x - w / 2 + 6, y - 3, w - 12, 1);
  const masts = o.masts || 2;
  for (let i = 0; i < masts; i++) {
    const mx = x - w / 4 + i * (w / 2) / Math.max(1, masts - 1) * (masts > 1 ? 1 : 0);
    p.R(LINE, mx, y - 8 - (o.mh || 26), 1, o.mh || 26);
    if (o.torn) {
      p.P(sail, [[mx + 1, y - 30], [mx + 9, y - 26], [mx + 4, y - 16]]);
    } else {
      p.R(LINE, mx - 7, y - 31, 15, 15);
      p.R(sail, mx - 6, y - 30, 13, 13);
      p.R(sh(sail, -0.6), mx + 3, y - 30, 4, 13);
      for (let k = y - 27; k < y - 17; k += 3) p.R(sh(sail, -0.3), mx - 6, k, 13, 1);
    }
  }
}

export function headframe(p, x, y, o = {}) {
  const c = o.c || '#6a4a30';
  p.R(LINE, x - 9, y - 22, 2, 22); p.R(LINE, x + 7, y - 22, 2, 22);
  p.R(c, x - 8, y - 21, 1, 21); p.R(c, x + 8, y - 21, 1, 21);
  p.R(LINE, x - 10, y - 23, 20, 2); p.R(sh(c, 0.5), x - 9, y - 23, 18, 1);
  p.P(c, [[x - 8, y - 4], [x + 7, y - 19], [x + 8, y - 18], [x - 7, y - 3]]);
  p.E('#24172e', x, y - 2, 5, 3);
}

export function cannon(p, x, y, o = {}) {
  const c = o.c || '#3a3440';
  p.E('#5a3a28', x - 4, y - 3, 3, 3); p.E('#5a3a28', x + 4, y - 3, 3, 3);
  p.R(LINE, x - 9, y - 9, 18, 5);
  p.R(c, x - 8, y - 8, 16, 3);
  p.R(sh(c, 0.8), x - 8, y - 8, 16, 1);
  p.R('#140a12', x + 7, y - 8, 1, 3);
  p.R('#8a5a32', x - 6, y - 6, 1, 2); p.R('#8a5a32', x, y - 6, 1, 2);   // the leather lashing
}

export function banner(p, x, y, col) {
  p.R(LINE, x, y - 22, 1, 22);
  p.R(LINE, x + 1, y - 22, 8, 7);
  p.R(col, x + 1, y - 21, 7, 5);
  p.R(sh(col, 0.6), x + 1, y - 21, 7, 1);
}

// A cave painting animal (Lascaux): a red or ochre bull or horse.
export function cavePainting(p, x, y, col, big = 1) {
  const w = 10 * big, h = 5 * big;
  p.E(col, x, y, w, h, 0.85);
  p.E(col, x + w * 0.9, y - h * 0.7, w * 0.35, h * 0.55, 0.85);
  p.R(col, x - w * 0.6, y + h * 0.6, big, h * 1.2);
  p.R(col, x + w * 0.5, y + h * 0.6, big, h * 1.2);
  p.R(col, x - w * 0.2, y + h * 0.7, big, h);
  p.P(col, [[x + w * 1.05, y - h * 1.1], [x + w * 1.4, y - h * 2.0], [x + w * 1.2, y - h * 1.0]], 0.85);
  p.A('#1a0e10', 0.5, x - w * 0.3, y - h * 0.3, 2 * big, big);
}

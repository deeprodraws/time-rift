// Painted backdrops and pieces for the small overlay games of chapters 4, 6
// and 7 (the star sighting, the wrestling bout, the church clock, the clay
// wall and so on).
//
// Each backdrop is painted once into a canvas texture the first time its game
// is opened, then shown as a single image: nothing here costs anything per
// frame. Light comes from the top left, as it does everywhere else.

import { W, H } from '../../config.js';

// ---------------------------------------------------------------- colour

function rgb(hex) { const n = parseInt(hex.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
function hexOf(r, g, b) { const c = v => Math.max(0, Math.min(255, Math.round(v))); return '#' + ((1 << 24) | (c(r) << 16) | (c(g) << 8) | c(b)).toString(16).slice(1); }
function mix(a, b, t) { const x = rgb(a), y = rgb(b); return hexOf(x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t); }
const lit = (c, k = 0.3) => mix(c, '#fff4d6', k);
const dim = (c, k = 0.3) => mix(c, '#1a0c2a', k);
function hash(x, y, s = 0) { let h = (x * 374761393 + y * 668265263 + s * 2147483647) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }

const SHADE = '#1a0c2a', GOLD = '#e8b84a';

// ---------------------------------------------------------------- painter

// Paint a w x h texture once. Later calls with the same key do nothing.
export function bake(scene, key, w, h, paint) {
  if (scene.textures.exists(key)) return key;
  const t = scene.textures.createCanvas(key, w, h), c = t.getContext();
  const R = (col, x, y, ww = 1, hh = 1, a = 1) => {
    if (ww <= 0 || hh <= 0) return;
    c.globalAlpha = a; c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(ww), Math.round(hh)); c.globalAlpha = 1;
  };
  // a filled ellipse, one run of pixels per row
  const E = (col, cx, cy, rx, ry, a = 1) => {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      const dy = (y + 0.5 - cy) / ry;
      if (dy * dy > 1) continue;
      const hw = rx * Math.sqrt(1 - dy * dy);
      R(col, Math.round(cx - hw), y, Math.max(1, Math.round(hw * 2)), 1, a);
    }
  };
  // a top-to-bottom gradient in flat bands, dithered where two bands meet
  const grad = (x, y, ww, hh, cols) => {
    for (let j = 0; j < hh; j++) {
      const p = j / Math.max(1, hh - 1) * (cols.length - 1), i = Math.min(cols.length - 2, Math.floor(p)), f = p - i;
      R(cols[i], x, y + j, ww, 1);
      if (f < 0.2) continue;
      const step = f < 0.4 ? 4 : 2, wide = f > 0.8 ? 2 : 1;
      if (f > 0.6) { R(cols[i + 1], x, y + j, ww, 1); if (f < 0.8) for (let k = (j % 2) * 2; k < ww; k += 4) R(cols[i], x + k, y + j); continue; }
      for (let k = (j % 2) * (step / 2); k < ww; k += step) R(cols[i + 1], x + k, y + j, wide, 1);
    }
  };
  // a block lit on its top and left, dark on its bottom and right
  const block = (col, x, y, ww, hh) => {
    R(col, x, y, ww, hh); R(lit(col, 0.35), x, y, ww, 1); R(lit(col, 0.2), x, y + 1, 1, hh - 1);
    R(dim(col, 0.3), x + ww - 1, y + 1, 1, hh - 1); R(dim(col, 0.42), x, y + hh - 1, ww, 1);
  };
  // courses of cut stone with staggered joints
  const stones = (col, x, y, ww, hh, bw = 12, bh = 6, s = 0) => {
    R(col, x, y, ww, hh);
    for (let j = 0, row = 0; j < hh; j += bh, row++) {
      for (let i = -((row % 2) * bw / 2); i < ww; i += bw) {
        const r = hash(i + s * 7, row, s), c2 = r < 0.3 ? dim(col, 0.1) : r > 0.75 ? lit(col, 0.12) : col;
        const x0 = Math.max(0, i), x1 = Math.min(ww, i + bw);
        R(c2, x + x0, y + j, x1 - x0, Math.min(bh, hh - j));
        R(lit(col, 0.22), x + x0, y + j, x1 - x0 - 1, 1);
        if (i + bw - 1 < ww && i + bw - 1 >= 0) R(dim(col, 0.3), x + i + bw - 1, y + j, 1, Math.min(bh, hh - j));
      }
      if (j + bh - 1 < hh) R(dim(col, 0.34), x, y + j + bh - 1, ww, 1);
    }
  };
  // speckles of a lighter and a darker shade
  const grain = (col, x, y, ww, hh, n = 0.1, s = 1) => {
    for (let j = 0; j < hh; j++) for (let i = 0; i < ww; i++) {
      const r = hash(x + i, y + j, s);
      if (r < n / 2) R(dim(col, 0.16), x + i, y + j); else if (r > 1 - n / 2) R(lit(col, 0.18), x + i, y + j);
    }
  };
  // the frame every backdrop sits in: a dark line, a gold line, a shadow
  // falling inside from the top and left, a little light on the far edges
  const frame = () => {
    R(SHADE, 2, 2, w - 4, 3, 0.4); R(SHADE, 2, 5, w - 4, 3, 0.2); R(SHADE, 2, 2, 3, h - 4, 0.3); R(SHADE, 5, 5, 2, h - 7, 0.15);
    R('#fff4d6', 2, h - 3, w - 4, 1, 0.12); R('#fff4d6', w - 3, 2, 1, h - 4, 0.1);
    for (const [cx, cy] of [[2, 2], [w - 8, 2], [2, h - 8], [w - 8, h - 8]]) R(SHADE, cx, cy, 6, 6, 0.18);   // darker corners
    R('#120a18', 0, 0, w, 1); R('#120a18', 0, h - 1, w, 1); R('#120a18', 0, 0, 1, h); R('#120a18', w - 1, 0, 1, h);
    R(GOLD, 1, 1, w - 2, 1); R(dim(GOLD, 0.35), 1, h - 2, w - 2, 1); R(lit(GOLD, 0.3), 1, 1, 1, h - 2); R(dim(GOLD, 0.35), w - 2, 1, 1, h - 2);
    for (const [cx, cy] of [[1, 1], [w - 3, 1], [1, h - 3], [w - 3, h - 3]]) { R(lit(GOLD, 0.5), cx, cy, 2, 2); R(dim(GOLD, 0.4), cx + 1, cy + 1, 1, 1); }
  };
  paint({ c, w, h, R, E, grad, block, stones, grain, frame });
  t.refresh();
  return key;
}

// ---------------------------------------------------------------- the panel

// Dress the plain overlay panel (WorldScene.panel): a shaded inside, a header
// band for the title, an inner bevel and corner studs.
export function dressPanel(S, root) {
  const pw = W - 80, ph = H - 48;
  bake(S, 'gp_panel', pw, ph, ({ R, grad, w, h }) => {
    grad(0, 0, w, h, ['#241a36', '#1a1328', '#140e20', '#0e0916']);
    for (let i = 0; i < 260; i++) R(i % 3 ? '#2c2140' : '#0a0612', Math.floor(hash(i, 1, 3) * w), Math.floor(hash(i, 2, 3) * h), 1, 1, 0.55);
    // header band
    grad(3, 3, w - 6, 24, ['#3a2a52', '#2a1e40', '#20162f']);
    R(GOLD, 3, 27, w - 6, 1); R(dim(GOLD, 0.5), 3, 28, w - 6, 1); R(SHADE, 3, 29, w - 6, 3, 0.45); R(SHADE, 3, 32, w - 6, 2, 0.2);
    // bevel: gold rim, then a dark groove, shadow inside the top and left
    R(GOLD, 0, 0, w, 2); R(GOLD, 0, 0, 2, h); R(dim(GOLD, 0.3), 0, h - 2, w, 2); R(dim(GOLD, 0.3), w - 2, 0, 2, h);
    R(lit(GOLD, 0.45), 0, 0, w, 1); R(lit(GOLD, 0.45), 0, 0, 1, h);
    R('#0a0612', 2, 2, w - 4, 1); R('#0a0612', 2, 2, 1, h - 4); R('#3a2c50', 2, h - 3, w - 4, 1); R('#3a2c50', w - 3, 2, 1, h - 4);
    R(SHADE, 3, h - 12, w - 6, 9, 0.25);
    for (const [x, y] of [[5, 5], [w - 9, 5], [5, h - 9], [w - 9, h - 9]]) { R(dim(GOLD, 0.2), x, y, 4, 4); R(lit(GOLD, 0.5), x, y, 2, 2); R(dim(GOLD, 0.55), x + 3, y + 1, 1, 3); R(dim(GOLD, 0.55), x + 1, y + 3, 3, 1); }
  });
  root.addAt(S.add.image(40, 24, 'gp_panel').setOrigin(0), 2);
  // a little gold cross either side of the title, clear of however long it is
  const title = root.list.find(o => o.type === 'Text');
  if (!title) return;
  for (const side of [-1, 1]) {
    const x = Math.round(title.x + side * (title.width / 2 + 9)), y = Math.round(title.y);
    root.add([S.add.rectangle(x, y, 6, 1, 0xe8b84a), S.add.rectangle(x, y, 2, 5, 0xe8b84a)]);
  }
}

// Show a baked backdrop at (x, y), with the soft shadow its frame throws on the panel.
export function backdrop(S, root, kind, x, y) {
  const [w, h, paint] = SCENES[kind];
  const key = bake(S, 'gp_' + kind, w, h, paint);
  root.add(S.add.rectangle(x + 3, y + 3, w, h, 0x000000, 0.4).setOrigin(0));
  const img = S.add.image(x, y, key).setOrigin(0);
  root.add(img);
  return img;
}

// ---------------------------------------------------------------- pieces

// The sweeping sight line of the timing games: a bright core in a soft glow,
// with a pointer at each end. Move it with setX.
export function sweepLine(S, root, x, y, h, color = 0x7df0ff) {
  const c = S.add.container(x, y);
  c.add(S.add.rectangle(0, 0, 8, h, color, 0.14).setOrigin(0.5, 0));
  c.add(S.add.rectangle(1, 0, 2, h, 0x000000, 0.3).setOrigin(0.5, 0));
  c.add(S.add.rectangle(0, 0, 2, h, color, 0.95).setOrigin(0.5, 0));
  c.add(S.add.rectangle(-0.5, 0, 1, h, 0xffffff, 0.7).setOrigin(0.5, 0));
  c.add(S.add.triangle(0, -1, -5, -6, 5, -6, 0, 1, color).setOrigin(0).setStrokeStyle(1, 0x120a18));
  c.add(S.add.triangle(0, h + 1, -5, 6, 5, 6, 0, -1, color).setOrigin(0).setStrokeStyle(1, 0x120a18));
  root.add(c);
  return c;
}

// The gold target band of the timing games, the same width as before (the
// rules measure from its centre). Move it with setX.
export function goldMark(S, root, y, h) {
  const c = S.add.container(0, y);
  c.add(S.add.rectangle(0, 0, 14, h, 0xffd75e, 0.16).setOrigin(0.5, 0));
  c.add(S.add.rectangle(0, 0, 8, h, 0xffd75e, 0.5).setOrigin(0.5, 0));
  c.add(S.add.rectangle(-3, 0, 2, h, 0xfff2b0, 0.75).setOrigin(0.5, 0));
  c.add(S.add.rectangle(3.5, 0, 1, h, 0x8a5a1a, 0.6).setOrigin(0.5, 0));
  for (const yy of [0, h]) c.add(S.add.rectangle(0, yy, 8, 8, 0xffd75e).setAngle(45).setStrokeStyle(1, 0x5a3a10));
  root.add(c);
  return c;
}

// The bar of the tug-of-war games, sunk into the panel. set(v) with v from 0 to 1.
export function tugBar(S, root, bx, by, bw, color) {
  const add = o => { root.add(o); return o; };
  add(S.add.rectangle(bx + 2, by + 3, bw, 12, 0x000000, 0.45).setOrigin(0));                    // drop shadow
  add(S.add.rectangle(bx - 2, by - 2, bw + 4, 16, 0x5a3a10).setOrigin(0).setStrokeStyle(1, 0x120a18));
  add(S.add.rectangle(bx - 2, by - 2, bw + 4, 1, 0xffe9a0, 0.8).setOrigin(0));
  add(S.add.rectangle(bx, by, bw, 12, 0x1a1422).setOrigin(0).setStrokeStyle(1, 0xe8b84a));
  add(S.add.rectangle(bx + 1, by + 1, bw - 2, 3, 0x000000, 0.45).setOrigin(0));                 // the trough is in shadow at the top
  for (let i = 1; i < 10; i++) add(S.add.rectangle(bx + bw * i / 10, by + 8, 1, i === 5 ? 4 : 2, 0xe8b84a, i === 5 ? 0.9 : 0.4).setOrigin(0.5, 0));
  const fill = add(S.add.rectangle(bx + 1, by + 1, bw / 2, 10, color).setOrigin(0));
  const shine = add(S.add.rectangle(bx + 1, by + 1, bw / 2, 2, 0xffffff, 0.35).setOrigin(0));
  const under = add(S.add.rectangle(bx + 1, by + 8, bw / 2, 3, 0x000000, 0.25).setOrigin(0));
  // the two ends: a red post on your side, a green one to reach
  for (const [x, col, hi] of [[bx - 4, 0xd6432e, 0xff9a8a], [bx + bw, 0x7ad65a, 0xd0ffb0]]) {
    add(S.add.rectangle(x + 2, by - 4, 4, 24, 0x000000, 0.35).setOrigin(0));
    add(S.add.rectangle(x, by - 6, 4, 24, col).setOrigin(0).setStrokeStyle(1, 0x120a18));
    add(S.add.rectangle(x, by - 6, 1, 24, hi).setOrigin(0));
    add(S.add.rectangle(x + 2, by - 9, 7, 7, col).setAngle(45).setStrokeStyle(1, 0x120a18));
  }
  const knobSh = add(S.add.rectangle(bx + bw / 2 + 2, by - 1, 6, 18, 0x000000, 0.4).setOrigin(0.5, 0));
  const knob = add(S.add.rectangle(bx + bw / 2, by - 4, 6, 20, 0xf4ead0).setOrigin(0.5, 0).setStrokeStyle(1, 0x120a18));
  const knobLit = add(S.add.rectangle(bx + bw / 2 - 2, by - 3, 1, 18, 0xffffff).setOrigin(0.5, 0));
  return {
    set(v) {
      const w = Math.max(1, (bw - 2) * v);
      fill.setSize(w, 10); shine.setSize(w, 2); under.setSize(w, 3);
      const x = bx + bw * v;
      knob.setX(x); knobSh.setX(x + 2); knobLit.setX(x - 2);
    },
  };
}

// A soft shadow on the ground under a figure.
export function groundShadow(S, root, x, y, w = 26, h = 7) {
  const e = S.add.ellipse(x, y, w, h, 0x1a0c2a, 0.38);
  root.add(e);
  return e;
}

// ---------------------------------------------------------------- backdrops

// people standing in a row, seen as dark shapes
function crowd(R, E, x0, x1, y, col, s, hat) {
  for (let x = x0; x < x1; x += 7) {
    const k = hash(x, s, 5), hgt = 9 + Math.floor(k * 5), yy = y - hgt;
    R(col, x, yy + 4, 6, hgt - 4); E(col, x + 3, yy + 2.5, 2.5, 2.5);
    R(lit(col, 0.16), x, yy + 4, 1, hgt - 5);
    if (hat && k > 0.55) R(hat[Math.floor(k * 97) % hat.length], x + 1, yy, 4, 2);
  }
}

// a pine as a dark shape
function pine(R, cx, base, hgt, col) {
  R(dim(col, 0.2), cx, base - 4, 1, 4);
  for (let j = 0; j < hgt; j++) { const w = 1 + Math.floor((j % 5) * 1.2 + j * 0.28); R(col, cx - w, base - 4 - hgt + j, w * 2 + 1, 1); }
}

// a flat-topped thorn tree as a dark shape
function acacia(R, E, cx, base, s, col) {
  R(col, cx, base - 10 * s, Math.max(1, Math.round(1.5 * s)), 10 * s);
  R(col, cx - 3 * s, base - 9 * s, 3 * s, 1); R(col, cx + 1, base - 8 * s, 3 * s, 1);
  E(col, cx, base - 11 * s, 8 * s, 2.4 * s); E(col, cx - 4 * s, base - 10 * s, 4 * s, 1.6 * s); E(col, cx + 5 * s, base - 10.5 * s, 4 * s, 1.5 * s);
}

// a puffy cloud, lit from above
function cloud(E, cx, cy, s) {
  E('#c9d2e4', cx, cy + 2 * s, 14 * s, 3.5 * s, 0.75);
  E('#ffffff', cx - 5 * s, cy, 7 * s, 4 * s, 0.9); E('#ffffff', cx + 3 * s, cy - 2 * s, 8 * s, 5 * s, 0.9); E('#ffffff', cx + 10 * s, cy + 1 * s, 5 * s, 3 * s, 0.9);
}

// a brass or iron gear
function gear(R, E, cx, cy, r, col) {
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; R(col, cx + Math.cos(a) * (r + 1) - 1.5, cy + Math.sin(a) * (r + 1) - 1.5, 3, 3); }
  E(dim(col, 0.5), cx + 1.5, cy + 1.5, r, r, 0.5);
  E(col, cx, cy, r, r); E(lit(col, 0.35), cx - r * 0.25, cy - r * 0.25, r * 0.6, r * 0.6); E(col, cx, cy, r * 0.55, r * 0.55);
  E(dim(col, 0.45), cx, cy, r * 0.3, r * 0.3); R(lit(col, 0.6), cx - 1, cy - 1, 1, 1);
}

export const SCENES = {
  // the night sky over Dadu, from the observatory terrace
  stars: [320, 120, ({ R, E, grad, frame, w, h }) => {
    grad(0, 0, w, h, ['#04051a', '#090b2a', '#121642', '#232660', '#46386e', '#7a4a70']);
    for (let i = 0; i < 300; i++) {   // the river of stars, slanting across
      const x = hash(i, 1, 11) * w, y = 8 + x * 0.2 + (hash(i, 2, 11) + hash(i, 3, 11) - 1) * 22;
      R(i % 4 ? '#aab4ff' : '#e8d8ff', x, y, 1, 1, 0.12 + hash(i, 4, 11) * 0.3);
    }
    for (let i = 0; i < 6; i++) E('#8a8ad8', 40 + i * 48, 22 + i * 10, 34, 9, 0.05);
    for (let i = 0; i < 120; i++) {
      const x = 3 + hash(i, 5, 12) * (w - 6), y = 3 + hash(i, 6, 12) * (h - 30), k = hash(i, 7, 12);
      R(k < 0.2 ? '#ffe9b0' : k < 0.4 ? '#b8d0ff' : '#ffffff', x, y, 1, 1, 0.3 + hash(i, 8, 12) * 0.7);
    }
    for (let i = 0; i < 11; i++) {   // a few bright stars with rays
      const x = 12 + hash(i, 9, 13) * (w - 24), y = 8 + hash(i, 10, 13) * (h - 44), col = i % 3 ? '#ffffff' : '#ffe9b0';
      R(col, x - 1, y, 3, 1, 0.55); R(col, x, y - 1, 1, 3, 0.55); R('#ffffff', x, y, 1, 1);
    }
    // the last light on the horizon, far hills, then the dark city
    R('#c06a6a', 0, h - 26, w, 6, 0.18); R('#e89a6a', 0, h - 21, w, 3, 0.16);
    for (let x = 0; x < w; x++) { const y = h - 20 + Math.sin(x / 31) * 3 + Math.sin(x / 11 + 2) * 1.5; R('#1a1638', x, y, 1, h - y); }
    for (let x = 0; x < w; x++) { const y = h - 13 + Math.sin(x / 47 + 1) * 2; R('#0c0a20', x, y, 1, h - y); }
    const roofs = (x, y, rw) => { R('#07061a', x, y, rw, h - y); R('#07061a', x - 3, y, rw + 6, 2); R('#07061a', x - 5, y - 1, 3, 1); R('#07061a', x + rw + 2, y - 1, 3, 1); R('#07061a', x + 2, y - 3, rw - 4, 3); R('#2a2850', x - 3, y, rw + 6, 1); };
    roofs(196, h - 16, 30); roofs(238, h - 22, 22); roofs(244, h - 30, 10); roofs(272, h - 14, 36);
    for (const [x, y] of [[204, h - 9], [214, h - 9], [246, h - 14], [284, h - 8], [296, h - 8]]) { R('#ffcf6a', x, y, 2, 2); R('#ffcf6a', x - 1, y - 1, 4, 4, 0.2); }
    // the observatory terrace: a stepped platform, a gnomon and an armillary sphere
    R('#07061a', 14, h - 14, 96, 14); R('#07061a', 22, h - 19, 74, 5); R('#2a2850', 14, h - 14, 96, 1); R('#2a2850', 22, h - 19, 74, 1);
    R('#07061a', 34, h - 46, 3, 28); R('#2a2850', 34, h - 46, 1, 28); R('#07061a', 30, h - 47, 11, 2);
    const ring = (cx, cy, rx, ry) => { for (let a = 0; a < 64; a++) { const t = a / 64 * Math.PI * 2; R('#07061a', cx + Math.cos(t) * rx, cy + Math.sin(t) * ry, 1.6, 1.6); } };
    ring(72, h - 32, 11, 11); ring(72, h - 32, 11, 4); ring(72, h - 32, 4, 11); R('#07061a', 71, h - 21, 3, 3); R('#07061a', 66, h - 20, 13, 2);
    for (let a = 0; a < 16; a++) { const t = -2.6 + a / 16 * 1.4; R('#3a3868', 72 + Math.cos(t) * 11, h - 32 + Math.sin(t) * 11, 1, 1); }
    frame();
  }],

  // a wrestling ground outside the felt tents, the crowd pressed round
  ring: [360, 92, ({ R, E, grad, grain, frame, w, h }) => {
    grad(0, 0, w, 48, ['#2c2450', '#503868', '#8e4c62', '#cf7a4c', '#f2b866']);
    E('#fff0b0', 250, 46, 16, 16, 0.9); E('#ffd880', 250, 46, 24, 20, 0.22); E('#ffc870', 250, 46, 40, 26, 0.12);
    for (let x = 0; x < w; x++) { const y = 38 + Math.sin(x / 40) * 4 + Math.sin(x / 13 + 1) * 1.5; R('#5a3a5e', x, y, 1, 50 - y); }
    for (let x = 0; x < w; x++) { const y = 45 + Math.sin(x / 55 + 2) * 2; R('#3a2848', x, y, 1, 52 - y); }
    // felt tents and standards behind the crowd
    for (const [cx, s] of [[40, 1], [104, 0.8], [300, 1.1], [332, 0.7]]) {
      const rw = 20 * s, top = 50 - 16 * s;
      E('#d8cdb8', cx, top + 7 * s, rw * 0.8, 7 * s); R('#d8cdb8', cx - rw, top + 7 * s, rw * 2, 12 * s);
      E('#f2e8d2', cx - rw * 0.3, top + 5 * s, rw * 0.4, 3 * s, 0.7); R('#8a7a6e', cx + rw * 0.4, top + 7 * s, rw * 0.6, 12 * s, 0.5);
      R('#b8312a', cx - rw, top + 9 * s, rw * 2, 2); R('#3a2018', cx - 3, top + 10 * s, 6, 9 * s);
    }
    for (const [x, col] of [[70, '#b8312a'], [150, '#2f6aa8'], [214, '#e8b84a'], [276, '#b8312a']]) { R('#3a2a22', x, 22, 2, 34); R(col, x + 2, 23, 10, 7); R(lit(col, 0.4), x + 2, 23, 10, 1); R(dim(col, 0.35), x + 2, 29, 10, 1); R(col, x + 12, 24, 2, 4); R('#f4ead0', x - 1, 20, 4, 2); }
    crowd(R, E, 4, w - 6, 60, '#2a1e38', 1, ['#b8312a', '#2f6aa8', '#e8b84a']);
    crowd(R, E, 0, w - 2, 65, '#3c2a44', 2, ['#d6782e', '#3f8a6a', '#b8312a']);
    // beaten earth with a ring worn pale in the middle
    grad(0, 62, w, h - 62, ['#a27a48', '#b48a54', '#c29a62', '#b89058']);
    R(SHADE, 0, 62, w, 3, 0.4); R(SHADE, 0, 65, w, 2, 0.2);
    E('#8a6638', w / 2, 79, 132, 12, 0.5); E('#d6b078', w / 2, 78, 128, 11); E('#e2c08a', w / 2 - 10, 77, 96, 7, 0.7);
    grain('#d6b078', 40, 68, w - 80, 22, 0.07, 4);
    for (let i = 0; i < 26; i++) { const x = hash(i, 3, 21) * w, y = 66 + hash(i, 4, 21) * 24; R('#7a5a30', x, y, 2, 1, 0.6); R('#ead0a0', x, y - 1, 1, 1, 0.6); }
    for (let i = 0; i < 14; i++) { const x = (i < 7 ? 2 : w - 30) + hash(i, 6, 22) * 26, y = 70 + hash(i, 7, 22) * 18; R('#6a7a3a', x, y - 2, 1, 3); R('#8a9a4a', x + 1, y - 1, 1, 2); }
    R(SHADE, 0, 0, 26, h, 0.14); R(SHADE, w - 26, 0, 26, h, 0.14);
    frame();
  }],

  // a red bridge over a river in the hills, banners of two houses at either end
  bridge: [360, 92, ({ R, E, grad, frame, w, h }) => {
    grad(0, 0, w, 60, ['#3c4c74', '#6c7ea2', '#a8aeb8', '#e4cca6', '#f6e2bc']);
    for (const [base, amp, col] of [[34, 10, '#8a94b4'], [42, 8, '#6a7698'], [50, 6, '#4c5a7c']]) {
      for (let x = 0; x < w; x++) { const y = base - Math.abs(Math.sin(x / (amp * 5) + base)) * amp - Math.sin(x / 17 + base) * 2; R(col, x, y, 1, 62 - y); }
      R('#ffffff', 0, base + 2, w, 3, 0.16);                                      // mist lying in the valleys
    }
    for (let i = 0; i < 9; i++) { pine(R, 8 + i * 9 + hash(i, 1, 31) * 5, 62, 14 + hash(i, 2, 31) * 12, '#243a3a'); pine(R, w - 10 - i * 9 - hash(i, 3, 31) * 5, 62, 14 + hash(i, 4, 31) * 12, '#243a3a'); }
    // the river, darker under the bridge
    grad(0, 60, w, h - 60, ['#4a7c9a', '#3a6a8a', '#2c587a', '#244a6a']);
    for (let i = 0; i < 40; i++) { const x = hash(i, 5, 32) * w, y = 62 + hash(i, 6, 32) * (h - 64); R('#bfe3f2', x, y, 3 + hash(i, 7, 32) * 5, 1, 0.5); }
    R(SHADE, 0, 80, w, 8, 0.35); R(SHADE, 0, 88, w, 4, 0.18);
    // banks at either end, with the banners of the two houses
    for (const side of [0, 1]) {
      const bx = side ? w - 54 : 0;
      R('#5a7a44', bx, 62, 54, 30); R('#7a9a54', bx, 62, 54, 2); R('#3e5a34', bx, 84, 54, 8);
      for (let i = 0; i < 12; i++) R('#3e5a34', bx + hash(i, side, 33) * 52, 66 + hash(i, side + 2, 33) * 20, 2, 1);
      const col = side ? '#b8312a' : '#2f5aa8';
      for (const px of side ? [w - 40, w - 20] : [16, 36]) {
        R(SHADE, px + 2, 76, 8, 2, 0.3); R('#3a2a22', px, 12, 2, 66); R('#3a2a22', px, 14, 12, 1);
        R(col, px + 2, 15, 10, 34); R(lit(col, 0.35), px + 2, 15, 2, 34); R(dim(col, 0.35), px + 10, 15, 2, 34);
        E('#f4ead0', px + 7, 24, 3, 3); E(col, px + 7, 24, 1.4, 1.4); R('#f4ead0', px + 4, 34, 6, 1); R('#f4ead0', px + 4, 38, 6, 1);
      }
    }
    // the bridge: posts and rail behind, the deck, the beams beneath
    for (let x = 50; x <= w - 52; x += 26) { R('#8f2418', x, 56, 4, 18); R('#d6432e', x, 56, 2, 18); R('#3a2a22', x - 1, 54, 6, 2); R('#e8b84a', x, 53, 4, 1); }
    R('#d6432e', 48, 59, w - 96, 3); R('#f08a6a', 48, 59, w - 96, 1); R('#8f2418', 48, 62, w - 96, 1);
    R('#d6432e', 48, 66, w - 96, 2); R('#8f2418', 48, 68, w - 96, 1);
    R('#b88452', 44, 72, w - 88, 8); R('#d6a670', 44, 72, w - 88, 1); R('#6b4630', 44, 79, w - 88, 2);
    for (let x = 48; x < w - 46; x += 9) R('#8a5a36', x, 73, 1, 6);
    for (let x = 70; x < w - 60; x += 56) { R('#4a3226', x, 81, 5, 11); R('#6b4630', x, 81, 2, 11); }
    frame();
  }],

  // a lecture hall of the schools: stone, tall windows, benches of students
  hall: [360, 92, ({ R, E, grad, stones, frame, w, h }) => {
    stones('#6c6680', 0, 0, w, 64, 16, 7, 4);
    R(SHADE, 0, 0, w, 10, 0.35); R(SHADE, 0, 10, w, 6, 0.18);
    for (const cx of [60, 180, 300]) {   // pointed windows and the light they throw
      for (let j = 0; j < 40; j++) { const hw = j < 12 ? Math.round(11 * Math.sqrt(j / 12)) : 11; R('#3a3448', cx - hw - 2, 6 + j, hw * 2 + 4, 1); R(j < 26 ? '#bfe0f4' : '#e8ecd8', cx - hw, 6 + j, hw * 2, 1); R('#ffffff', cx - hw, 6 + j, Math.max(1, hw / 3), 1, 0.4); }
      R('#3a3448', cx - 1, 8, 2, 38); R('#3a3448', cx - 11, 26, 22, 2);
      for (const [dx, dy, col] of [[-6, 16, '#b8312a'], [5, 16, '#2f6aa8'], [-6, 34, '#e8b84a'], [5, 34, '#3f8a6a']]) R(col, cx + dx - 2, dy, 4, 6, 0.55);
      for (let j = 0; j < 44; j++) R('#fff0c0', cx - 12 + j * 0.7, 46 + j, 26 + j * 0.3, 1, 0.1 - j * 0.0018);
    }
    for (const x of [120, 240]) { R('#4a3226', x - 1, 10, 3, 26); E('#ffd58a', x, 9, 5, 5, 0.25); R('#ffe9a0', x - 1, 6, 2, 4); R('#e8b84a', x - 3, 10, 7, 2); }
    // benches of students either side, a lectern in the middle
    for (const side of [0, 1]) {
      const x0 = side ? w - 118 : 8;
      crowd(R, E, x0 + 4, x0 + 104, 60, '#2c2438', 3 + side, ['#7a2a2a', '#2a3a6a']);
      R('#5a3a24', x0, 58, 110, 6); R('#7a5234', x0, 58, 110, 1); R('#3a2416', x0, 63, 110, 1);
      crowd(R, E, x0, x0 + 108, 70, '#3a2e46', 5 + side, ['#8a3a2a', '#3a4a7a', '#5a4a2a']);
      R('#6b4630', x0 - 2, 68, 114, 7); R('#8a6040', x0 - 2, 68, 114, 1); R('#3a2416', x0 - 2, 74, 114, 1);
    }
    // a flagged floor, lit down the middle
    for (let j = 0; j < 3; j++) for (let i = 0; i < 30; i++) { const col = (i + j) % 2 ? '#8a6e52' : '#75593f'; R(col, i * 12, 64 + j * 10, 12, 10); R(lit(col, 0.25), i * 12, 64 + j * 10, 12, 1); R(dim(col, 0.25), i * 12 + 11, 64 + j * 10, 1, 10); }
    R(SHADE, 0, 64, w, 3, 0.4); E('#fff0c0', w / 2, 80, 90, 9, 0.16); R(SHADE, 0, 60, 122, 32, 0.12); R(SHADE, w - 122, 60, 122, 32, 0.12);
    frame();
  }],

  // inside the church tower: the great clock, its gears and weights
  clock: [300, 112, ({ R, E, stones, block, frame, w, h }) => {
    stones('#5c566e', 0, 0, w, h, 18, 8, 6);
    R(SHADE, 0, 0, w, 12, 0.35); R(SHADE, 0, h - 16, w, 16, 0.3);
    for (const x of [22, w - 34]) { block('#4a3226', x, 0, 12, h); for (let j = 6; j < h; j += 14) R('#2a1c14', x + 2, j, 8, 1); }
    block('#4a3226', 0, h - 12, w, 12); for (let x = 8; x < w; x += 22) R('#2a1c14', x, h - 10, 1, 8);
    gear(R, E, 82, 66, 15, '#b08a3a'); gear(R, E, 104, 86, 9, '#7a7a84'); gear(R, E, 218, 62, 13, '#7a7a84'); gear(R, E, 200, 84, 10, '#b08a3a');
    for (const [x, len] of [[66, 70], [238, 52]]) {   // weights on their chains
      for (let j = 0; j < len; j += 3) R(j % 6 ? '#8a8a94' : '#5a5a64', x, j, 2, 2);
      block('#6a6a74', x - 4, len, 10, 16); R('#9a9aa4', x - 3, len + 1, 2, 13);
    }
    // the dial: a brass rim, a cream face in soft shade, twelve marks
    const cx = w / 2, cy = 40;
    E(SHADE, cx + 4, cy + 5, 37, 37, 0.45);
    E('#7a5a22', cx, cy, 37, 37); E('#d8a840', cx, cy, 36, 36); E('#f0cc70', cx - 5, cy - 5, 28, 28, 0.6); E('#8a6628', cx, cy, 32, 32);
    E('#e4d8b8', cx, cy, 30, 30); E('#f6eed6', cx - 3, cy - 3, 25, 25); E('#fffaf0', cx - 8, cy - 9, 12, 10, 0.5);
    for (let a = 0; a < 40; a++) { const t = 0.2 + a / 40 * 1.5; R('#b8a888', cx + Math.cos(t) * 28, cy + Math.sin(t) * 28, 2, 2, 0.6); }
    for (let i = 0; i < 12; i++) {
      const a = i / 6 * Math.PI, big = i % 3 === 0, r = big ? 23 : 25;
      for (let k = 0; k < (big ? 6 : 3); k++) R('#2a2434', cx + Math.cos(a) * (r + k) - 1, cy + Math.sin(a) * (r + k) - 1, 2, 2);
    }
    for (let a = 0; a < 48; a++) { const t = a / 48 * Math.PI * 2; R('#8a7a5a', cx + Math.cos(t) * 17, cy + Math.sin(t) * 17, 1, 1); }
    E('#8a6628', cx, cy, 4, 4); E('#f0cc70', cx - 1, cy - 1, 2, 2);
    // the pendulum's slot below the dial
    block('#2a1c14', cx - 16, 82, 32, 18); R('#120a10', cx - 14, 84, 28, 14);
    frame();
  }],

  // a cathedral wall under scaffolding, a pier standing ready for its arch
  buttress: [300, 112, ({ R, E, grad, stones, frame, w, h }) => {
    grad(0, 0, w, h - 10, ['#4e72ac', '#7c9cc8', '#b4cae0', '#e6e2d2']);
    cloud(E, 50, 22, 1.2); cloud(E, 128, 44, 0.8); cloud(E, 200, 16, 0.9);
    for (let x = 0; x < w; x++) { const y = h - 22 + Math.sin(x / 37) * 3; R('#7a9a6a', x, y, 1, h - y); }
    for (let i = 0; i < 7; i++) { const x = 4 + i * 14 + hash(i, 1, 41) * 6, hh = 8 + hash(i, 2, 41) * 10; R('#b8442e', x, h - 20 - hh, 10, 4); R('#e0d0b0', x + 1, h - 16 - hh, 8, hh + 4); R('#8a7a6a', x + 7, h - 16 - hh, 2, hh + 4); }
    // the nave wall on the right, with a tall window
    stones('#d8ceb4', 230, 6, 70, h - 6, 14, 7, 2);
    R('#f4ecd8', 230, 6, 2, h - 6); R(SHADE, 268, 6, 32, h - 6, 0.22); R('#8a94a8', 226, 2, 74, 5); R('#b8c0d0', 226, 2, 74, 1);
    for (let j = 0; j < 46; j++) { const hw = j < 9 ? Math.round(7 * Math.sqrt(j / 9)) : 7; R('#6a6258', 281 - hw - 1, 22 + j, hw * 2 + 2, 1); R('#2f4a7a', 281 - hw, 22 + j, hw * 2, 1); }
    R('#b8312a', 277, 34, 4, 8, 0.8); R('#e8b84a', 282, 46, 4, 8, 0.8); R('#6a6258', 280, 24, 1, 44);
    R(SHADE, 300 - 2, 6, 2, h, 0.2);
    // the outer pier the arch will spring from
    R(SHADE, 152, h - 12, 22, 4, 0.3);
    stones('#cfc4a8', 122, 22, 30, h - 30, 10, 6, 3); R('#f0e8d2', 122, 22, 2, h - 30); R(SHADE, 146, 22, 6, h - 30, 0.25);
    for (let j = 0; j < 14; j++) { const hw = Math.round(1 + j * 0.9); R('#cfc4a8', 137 - hw, 8 + j, hw * 2, 1); R('#f0e8d2', 137 - hw, 8 + j, Math.max(1, hw / 2), 1); }
    R('#e8b84a', 136, 3, 2, 6); R('#e8b84a', 134, 5, 6, 1);
    // scaffolding and a hoist
    for (const x of [164, 222]) { R('#5a3a22', x, 14, 2, h - 22); R('#7a5234', x, 14, 1, h - 22); }
    for (const y of [36, 62, 88]) { R('#6b4630', 160, y, 68, 2); R('#8a6040', 160, y, 68, 1); R(SHADE, 160, y + 2, 68, 1, 0.3); }
    for (let k = 0; k < 26; k++) { R('#5a3a22', 166 + k * 2.1, 38 + k, 1, 1); R('#5a3a22', 220 - k * 2.1, 64 + k, 1, 1); }
    R('#5a3a22', 190, 8, 2, 8); R('#5a3a22', 176, 8, 30, 2); for (let j = 10; j < 30; j += 2) R('#c9b48a', 180, j, 1, 1);
    // the ground: trodden earth, cut blocks waiting
    grad(0, h - 12, w, 12, ['#a08a5a', '#8a744a', '#6a5838']); R('#c0aa78', 0, h - 12, w, 1);
    for (const [x, bw] of [[20, 16], [40, 12], [84, 18], [196, 14]]) { R(SHADE, x + 2, h - 5, bw, 2, 0.3); R('#d8ceb4', x, h - 13, bw, 8); R('#f4ecd8', x, h - 13, bw, 1); R('#a89e86', x + bw - 2, h - 12, 2, 7); }
    frame();
  }],

  // an icon painter's bench: a panel on its easel by candlelight
  icon: [300, 112, ({ R, E, grad, block, grain, frame, w, h }) => {
    grad(0, 0, w, h, ['#3e2a22', '#33221c', '#281a16', '#1e1210']);
    for (let x = 0; x < w; x += 22) { R('#1a100c', x, 0, 1, h - 20); R('#4a342a', x + 1, 0, 1, h - 20, 0.6); }
    for (let i = 0; i < 160; i++) R('#4a342a', hash(i, 1, 51) * w, hash(i, 2, 51) * (h - 20), 2, 1, 0.4);
    // shelves of pigment jars
    for (const [x, y] of [[16, 30], [16, 58], [222, 26], [222, 54]]) {
      R(SHADE, x, y + 3, 62, 3, 0.4); block('#6b4630', x, y, 62, 3);
      ['#3f5ab8', '#b8312a', '#e8b84a', '#3f8a6a', '#e8e0d0', '#7a3a8a'].forEach((col, i) => { const jx = x + 3 + i * 10, jh = 8 + (i % 3) * 2; R('#c9b48a', jx, y - jh, 7, jh); R('#f0dcb0', jx, y - jh, 2, jh); R('#8a7a5a', jx + 5, y - jh, 2, jh); R(col, jx, y - jh - 2, 7, 3); R(lit(col, 0.4), jx, y - jh - 2, 7, 1); });
    }
    // candles, and the warm pool of light they throw on the panel
    E('#ffb050', w / 2, 52, 100, 54, 0.07); E('#ffc870', w / 2, 50, 70, 44, 0.08); E('#ffe0a0', w / 2, 48, 46, 34, 0.07);
    for (const x of [92, 206]) { E('#ffd58a', x, 56, 14, 14, 0.14); E('#ffe9a0', x, 58, 7, 8, 0.25); R('#f4ead0', x - 2, 66, 4, 22); R('#fffaf0', x - 2, 66, 1, 22); R('#c9b48a', x + 1, 66, 1, 22); R('#ffb050', x - 1, 59, 2, 6); R('#fff6c8', x - 1, 61, 1, 3); R('#8a6a2a', x - 5, 88, 10, 3); R('#e8b84a', x - 5, 88, 10, 1); }
    // the bench
    R(SHADE, 0, h - 26, w, 4, 0.35); block('#6b4630', 0, h - 22, w, 22); grain('#6b4630', 1, h - 21, w - 2, 20, 0.08, 5);
    for (let x = 30; x < w; x += 54) R('#4a3226', x, h - 21, 1, 20);
    for (const [x, col] of [[36, '#3f5ab8'], [58, '#b8312a'], [236, '#e8b84a'], [258, '#3f8a6a']]) { E(SHADE, x + 2, h - 10, 8, 3, 0.35); E('#8a7a6a', x, h - 13, 7, 4); E('#c9b8a0', x - 1, h - 14, 5, 2.5); E(col, x, h - 14, 4, 2); }
    R('#8a5a36', 72, h - 16, 22, 2); R('#3a2a22', 92, h - 17, 6, 3); R('#e8dcc0', 96, h - 16, 3, 1);
    // the panel: a carved frame, gesso, a halo and the first drawing of a saint
    R(SHADE, 114, 12, 82, 96, 0.5);
    block('#6b4226', 108, 6, 84, 100); block('#8a5a30', 110, 8, 80, 96); R('#3a2414', 113, 11, 74, 90);
    R('#e8dcc0', 114, 12, 72, 88); grain('#e8dcc0', 114, 12, 72, 88, 0.06, 6); R('#fff6e0', 114, 12, 72, 2, 0.6); R(SHADE, 114, 12, 3, 88, 0.12);
    for (let j = 0; j < 20; j++) { const hw = Math.round(30 * Math.sqrt(1 - Math.pow(1 - j / 20, 2))); R('#d8c08a', 150 - hw, 16 + j, hw * 2, 1, 0.45); } R('#d8c08a', 120, 36, 60, 60, 0.45);
    E('#e8b84a', 150, 36, 15, 15, 0.55); E('#f8dc8a', 148, 34, 10, 10, 0.4); E('#e8dcc0', 150, 37, 8, 9);
    for (let a = 0; a < 40; a++) { const t = a / 40 * Math.PI * 2; R('#8a6a4a', 150 + Math.cos(t) * 8, 37 + Math.sin(t) * 9, 1, 1, 0.7); R('#a8842e', 150 + Math.cos(t) * 15, 36 + Math.sin(t) * 15, 1, 1, 0.6); }
    R('#8a6a4a', 147, 36, 2, 1, 0.7); R('#8a6a4a', 152, 36, 2, 1, 0.7); R('#8a6a4a', 149, 41, 3, 1, 0.6);
    for (let j = 0; j < 46; j++) { const hw = Math.min(26, 9 + j * 0.9); R('#8a6a4a', 150 - hw, 48 + j, 1, 1, 0.55); R('#8a6a4a', 150 + hw, 48 + j, 1, 1, 0.55); }
    frame();
  }],

  // a wall of beaten clay: ribs, rows of beams and their shadows
  claywall: [340, 96, ({ R, grad, grain, frame, w, h }) => {
    grad(0, 0, w, h - 8, ['#cf9660', '#c0854f', '#b77a48', '#a96c3e', '#96592f']);
    grain('#b77a48', 0, 0, w, h - 8, 0.1, 7);
    for (let i = 0; i < 40; i++) { const x = hash(i, 1, 61) * w, y = hash(i, 2, 61) * (h - 14); R('#d8a26c', x, y, 5 + hash(i, 3, 61) * 9, 1, 0.35); R('#8a5630', x + 1, y + 1, 4 + hash(i, 4, 61) * 7, 1, 0.3); }
    // the ribs the builders shaped by hand, lit on the left
    for (let x = 8; x < w - 4; x += 22) { R('#d9a26a', x, 3, 2, h - 12); R('#e8b880', x, 3, 1, h - 12, 0.8); R('#8f5a34', x + 2, 3, 2, h - 12, 0.75); R(SHADE, x + 4, 5, 3, h - 14, 0.16); }
    // rows of wooden beams sticking out, each with a long shadow
    for (const y of [24, 64]) for (let x = 6; x < w - 6; x += 16) {
      for (let k = 0; k < 8; k++) R(SHADE, x + 2 + k, y + 3 + k, 5, 1, 0.3 - k * 0.03);
      R('#6b4630', x, y, 5, 4); R('#9a6e48', x, y, 5, 1); R('#3a2416', x, y + 3, 5, 1); R('#2a180e', x + 4, y + 1, 1, 2); R('#b88a5c', x, y, 1, 1);
    }
    R('#e8b880', 0, 0, w, 2, 0.6); R(SHADE, 0, 2, w, 4, 0.22);
    // the foot of the wall and the sand it stands on
    R(SHADE, 0, h - 14, w, 6, 0.22);
    grad(0, h - 8, w, 8, ['#e8d4a0', '#dcc690', '#c8b07a']); R(SHADE, 0, h - 8, w, 2, 0.35);
    for (let i = 0; i < 30; i++) R(i % 2 ? '#f6ebc6' : '#b89e68', hash(i, 5, 62) * w, h - 6 + hash(i, 6, 62) * 5, 2, 1);
    frame();
  }],

  // the savanna at dusk, for the ride to the ravines
  savanna: [392, 126, ({ R, E, grad, frame, w, h }) => {
    grad(0, 0, w, h, ['#261a44', '#4a2a5c', '#8a3c5e', '#cc5e4e', '#f0924a', '#fbc866']);
    for (let i = 0; i < 40; i++) R('#ffffff', hash(i, 1, 71) * w, hash(i, 2, 71) * 40, 1, 1, 0.2 + hash(i, 3, 71) * 0.5);
    E('#ffd880', 286, 92, 54, 34, 0.12); E('#ffe6a0', 286, 92, 34, 26, 0.2); E('#fff2c0', 286, 92, 20, 20); E('#ffffff', 283, 89, 12, 12, 0.35);
    for (const [cx, cy, s] of [[70, 30, 1], [190, 50, 0.7], [340, 34, 0.9]]) { E('#f0924a', cx, cy + 2, 30 * s, 3 * s, 0.5); E('#8a3c5e', cx, cy, 26 * s, 3 * s, 0.6); E('#fbc866', cx - 4 * s, cy + 3, 18 * s, 1.5, 0.6); }
    // far mesas, then nearer hills with thorn trees
    for (let x = 0; x < w; x++) { const m = Math.sin(x / 60) + Math.sin(x / 23 + 1) * 0.4, y = 96 - (m > 0.5 ? 12 : m > 0 ? 6 : 2) - Math.sin(x / 9) * 0.6; R('#7a3458', x, y, 1, h - y); }
    R('#f0924a', 0, 98, w, 2, 0.25);
    for (let x = 0; x < w; x++) { const y = 108 + Math.sin(x / 44 + 2) * 4 + Math.sin(x / 15) * 1.5; R('#4a2040', x, y, 1, h - y); }
    for (const [x, s] of [[30, 1.6], [118, 1.1], [176, 0.8], [238, 1.3], [352, 1.8], [316, 0.9]]) acacia(R, E, x, 112 + s * 2, s, '#34162e');
    for (let x = 0; x < w; x++) { const y = 118 + Math.sin(x / 30 + 4) * 2; R('#2a1026', x, y, 1, h - y); }
    for (let x = 2; x < w; x += 5) { const k = hash(x, 1, 72); R('#2a1026', x, 115 - k * 4, 1, 4 + k * 4); }
    for (const [x, y] of [[90, 44], [98, 48], [108, 42], [214, 30], [222, 34]]) { R('#261a44', x, y, 3, 1); R('#261a44', x + 1, y + 1, 1, 1); }
    R(SHADE, 0, h - 8, w, 8, 0.3);
    frame();
  }],

  // the granite hills of Great Zimbabwe: boulders, old walls, the building ground
  kopje: [392, 148, ({ R, E, grad, stones, frame, w, h }) => {
    const gy = 134;
    grad(0, 0, w, gy, ['#44689e', '#6f92c2', '#a6c2dc', '#d6e0d6', '#e8e4c8']);
    cloud(E, 70, 26, 1.3); cloud(E, 300, 38, 1); cloud(E, 196, 18, 0.7);
    for (let x = 0; x < w; x++) { const y = 104 + Math.sin(x / 50) * 6 + Math.sin(x / 19 + 2) * 2; R('#8aa088', x, y, 1, gy - y); }
    for (let x = 0; x < w; x++) { const y = 116 + Math.sin(x / 34 + 1) * 4; R('#6f8a62', x, y, 1, gy - y); }
    // granite boulders piled at either side
    const rock = (cx, cy, rx, ry) => { E(SHADE, cx + 4, cy + ry - 1, rx, 3, 0.25); E('#7c766c', cx, cy, rx, ry); E('#9a9284', cx - 1, cy - 1, rx - 1, ry - 1); E('#b8b0a0', cx - rx * 0.25, cy - ry * 0.3, rx * 0.6, ry * 0.5); E('#d0c8b8', cx - rx * 0.35, cy - ry * 0.45, rx * 0.3, ry * 0.22); R('#6a645a', cx + rx * 0.2, cy - ry * 0.2, 1, ry * 0.9); };
    rock(40, 108, 34, 28); rock(84, 122, 22, 14); rock(18, 124, 18, 12); rock(64, 82, 16, 12);
    rock(356, 104, 30, 30); rock(316, 122, 20, 13); rock(378, 126, 16, 10); rock(340, 76, 14, 11);
    for (const [x, s] of [[108, 1.2], [292, 1]]) acacia(R, E, x, gy, s, '#3e5a34');
    // lengths of old wall already standing
    for (const [x, ww, hh] of [[96, 34, 18], [262, 40, 22]]) { R(SHADE, x + 3, gy - 2, ww, 3, 0.3); stones('#9a9284', x, gy - hh, ww, hh, 8, 4, 5); R('#c8c0b0', x, gy - hh, ww, 1); R(SHADE, x + ww - 4, gy - hh, 4, hh, 0.2); }
    // the building ground
    grad(0, gy, w, h - gy, ['#b89a62', '#a08450', '#86693c', '#6e5430']);
    R('#d8bc84', 0, gy, w, 1); R(SHADE, 0, h - 4, w, 4, 0.3);
    for (let i = 0; i < 50; i++) { const x = hash(i, 1, 81) * w, y = gy + 2 + hash(i, 2, 81) * 10; R(i % 3 ? '#6e5430' : '#d8bc84', x, y, 2, 1); }
    for (let i = 0; i < 24; i++) { const x = hash(i, 3, 82) * w; if (x > 130 && x < 262) continue; R('#6f8a42', x, gy - 3, 1, 4); R('#8aa652', x + 1, gy - 2, 1, 3); R('#6f8a42', x + 2, gy - 4, 1, 5); }
    frame();
  }],
};

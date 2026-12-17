// Chapter 7 art: every building, prop and person in African Civilizations and
// the Spread of Islam, painted in code at boot (no image files to load).
//
// Light comes from the top left. Every building gets a soft cast shadow on the
// ground to its lower right, lit and shaded faces, and texture: the ridged
// beaten clay of Mali, the cut coral of Kilwa, the coursed granite of Great
// Zimbabwe, thatch on the savanna. A dark outline goes round the solid parts
// the way it does on the people.

import { paintPeople } from '../../core/people.js';

// ---------------------------------------------------------------- colour

function rgb(hex) { const n = parseInt(hex.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
function hexOf(r, g, b) { const c = v => Math.max(0, Math.min(255, Math.round(v))); return '#' + ((1 << 24) | (c(r) << 16) | (c(g) << 8) | c(b)).toString(16).slice(1); }
// k < 0: into shadow, cooler and a little purple. k > 0: into light, warmer.
function sh(hex, k) {
  const [r, g, b] = rgb(hex);
  if (k < 0) { const f = 1 + k * 0.32; return hexOf(r * f * 0.95, g * f * 0.92, b * f * 1.04 + 6 * -k); }
  const t = k * 0.28;
  return hexOf(r + (255 - r) * t, g + (244 - g) * t, b + (214 - b) * t * 0.8);
}
function mixc(a, b, t) { const x = rgb(a), y = rgb(b); return hexOf(x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t); }

// a repeatable "random" so every painting comes out the same
function hash(x, y, s = 0) { let h = (x * 374761393 + y * 668265263 + s * 2147483647) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967295; }

// ---------------------------------------------------------------- painter

const LINE = '#120a18';

function tex(scene, key, w, h, paint, o = {}) {
  if (scene.textures.exists(key)) return;
  const t = scene.textures.createCanvas(key, w, h), c = t.getContext();
  const R = (col, x, y, ww = 1, hh = 1) => { if (ww <= 0 || hh <= 0) return; c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(ww), Math.round(hh)); };
  const A = (col, a, x, y, ww = 1, hh = 1) => { c.globalAlpha = a; R(col, x, y, ww, hh); c.globalAlpha = 1; };
  const E = (col, cx, cy, rx, ry, a = 1) => {
    c.globalAlpha = a;
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry;
      if (dx * dx + dy * dy <= 1) { c.fillStyle = col; c.fillRect(x, y, 1, 1); }
    }
    c.globalAlpha = 1;
  };
  const api = { R, A, E, c, w, h };
  Object.assign(api, kit(api));
  paint(api);
  if (!o.noLine) outline(c, w, h);
  t.refresh();
}

// Solid pixels next to empty ones get a dark rim. Soft things (shadows, glows)
// are left alone, so they melt into the ground.
function outline(c, w, h) {
  const img = c.getImageData(0, 0, w, h), d = img.data;
  const solid = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 230;
  const pts = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (solid(x, y)) continue;
    if (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1)) pts.push(x, y);
  }
  c.fillStyle = LINE;
  for (let i = 0; i < pts.length; i += 2) c.fillRect(pts[i], pts[i + 1], 1, 1);
}

// Building parts shared by many pictures.
function kit({ R, A, E }) {
  const k = {};
  // a soft shadow cast to the lower right
  k.cast = (x, y, w, h) => { E('#1a0c2a', x + w / 2 + 4, y, w / 2 + 2, h, 0.22); E('#1a0c2a', x + w / 2 + 3, y, w / 2 - 4, h * 0.7, 0.16); };
  // a flat block, lit at the top and left, dark at the bottom and right
  k.block = (col, x, y, w, h) => {
    R(col, x, y, w, h);
    R(sh(col, 1), x, y, w, 1); R(sh(col, 0.5), x, y + 1, 1, h - 1);
    R(sh(col, -1), x + w - 1, y + 1, 1, h - 1); R(sh(col, -1.4), x, y + h - 1, w, 1);
  };
  // texture: speckles of a lighter and darker shade
  k.grain = (col, x, y, w, h, n = 0.12, s = 1) => {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const r = hash(x + i, y + j, s);
      if (r < n / 2) R(sh(col, -0.6), x + i, y + j); else if (r > 1 - n / 2) R(sh(col, 0.6), x + i, y + j);
    }
  };
  // plaster or mud wall with a shadow band under the eaves
  k.wall = (col, x, y, w, h, eave = 3) => {
    k.block(col, x, y, w, h); k.grain(col, x + 1, y + 1, w - 2, h - 2, 0.1, 3);
    A('#1a0c2a', 0.35, x, y, w, eave); A('#1a0c2a', 0.18, x, y + eave, w, 2);
  };
  k.planks = (col, x, y, w, h, vertical = true) => {
    k.block(col, x, y, w, h);
    if (vertical) for (let i = x + 3; i < x + w - 1; i += 4) { R(sh(col, -0.8), i, y + 1, 1, h - 2); R(sh(col, 0.4), i + 1, y + 1, 1, h - 2); }
    else for (let j = y + 3; j < y + h - 1; j += 4) { R(sh(col, -0.8), x + 1, j, w - 2, 1); R(sh(col, 0.4), x + 1, j + 1, w - 2, 1); }
    k.grain(col, x + 1, y + 1, w - 2, h - 2, 0.08, 5);
  };
  k.bricks = (col, x, y, w, h) => {
    k.block(col, x, y, w, h);
    for (let j = 0; j < h - 1; j += 4) {
      R(sh(col, -0.9), x + 1, y + j + 3, w - 2, 1);
      for (let i = (j / 4) % 2 ? 3 : 7; i < w - 1; i += 8) R(sh(col, -0.9), x + i, y + j, 1, 3);
      for (let i = 1; i < w - 2; i += 8) R(sh(col, 0.35), x + i + ((j / 4) % 2 ? 2 : 6) - 4 > x ? x + i + ((j / 4) % 2 ? 2 : 6) - 4 : x + 1, y + j, 3, 1);
    }
  };
  // a round red lacquered pillar
  k.pillar = (col, x, y, h, w = 3) => {
    R(col, x, y, w, h); R(sh(col, 0.9), x, y, 1, h); if (w > 2) R(sh(col, -1.2), x + w - 1, y, 1, h);
    R('#c9b48a', x - 1, y + h - 2, w + 2, 2); R(sh('#c9b48a', -1), x - 1, y + h - 1, w + 2, 1);
  };
  // a window of lattice
  k.lattice = (x, y, w, h, frame = '#6b2a20', paper = '#f2e6c4') => {
    R(frame, x, y, w, h); R(paper, x + 1, y + 1, w - 2, h - 2);
    for (let i = x + 2; i < x + w - 1; i += 2) R(sh(paper, -0.6), i, y + 1, 1, h - 2);
    for (let j = y + 2; j < y + h - 1; j += 3) R(sh(paper, -0.6), x + 1, j, w - 2, 1);
    A('#ffd58a', 0.35, x + 1, y + 1, 2, h - 2);
  };
  k.door = (x, y, w, h, col = '#7a2a1e', open = false) => {
    if (open) { R('#1c1020', x, y, w, h); A('#ffb050', 0.4, x + 1, y + h - 4, w - 2, 3); return; }
    k.planks(col, x, y, w, h); R(sh(col, -1.5), x + Math.floor(w / 2), y, 1, h);
    R('#e8b84a', x + Math.floor(w / 2) - 2, y + Math.floor(h / 2), 1, 1); R('#e8b84a', x + Math.floor(w / 2) + 1, y + Math.floor(h / 2), 1, 1);
    for (let j = y + 3; j < y + h - 2; j += 4) for (let i = x + 2; i < x + w - 1; i += 3) R('#e8b84a', i, j, 1, 1);
  };
  // A Chinese hip roof with upturned eaves and glazed tiles.
  //   x, y: top-left of the ridge band. w: width at the eaves. h: height.
  k.roof = (col, x, y, w, h, o = {}) => {
    const lift = o.lift ?? 3, ridge = o.ridge || sh(col, -1.2), top = o.top ?? 0.62;
    for (let j = 0; j < h; j++) {
      const t = j / Math.max(1, h - 1);
      const inset = Math.round((1 - t) * w * (1 - top) / 2);
      const x0 = x + inset, x1 = x + w - inset;
      // the slope facing the light is the upper part; lower rows sink into shade
      const base = t < 0.35 ? sh(col, 0.7) : t < 0.7 ? col : sh(col, -0.7);
      R(base, x0, y + j, x1 - x0, 1);
      for (let i = x0 + 1; i < x1 - 1; i += 3) R(sh(base, -0.9), i, y + j, 1, 1);           // rows of tiles
      if (j % 3 === 2) for (let i = x0 + 2; i < x1 - 1; i += 3) R(sh(base, 0.8), i, y + j, 1, 1);   // a glint on each tile end
      R(sh(base, 0.9), x0, y + j, 1, 1); R(sh(base, -1.6), x1 - 1, y + j, 1, 1);
    }
    // the eaves sweep up at the corners
    for (let i = 0; i < lift; i++) {
      R(col, x - 1 - i, y + h - 2 - i, 2, 1); R(col, x + w - 1 + i, y + h - 2 - i, 2, 1);
    }
    R(sh(col, 1.1), x - lift, y + h - 2 - lift, 2, 1); R(sh(col, -0.6), x + w - 2 + lift, y + h - 2 - lift, 2, 1);
    R(o.trim || sh(col, -1.5), x, y + h - 1, w, 1);                 // dark eave line
    if (o.gold) for (let i = x + 2; i < x + w - 2; i += 4) R('#f4d27a', i, y + h - 1, 1, 1);
    // ridge and its end ornaments
    const rx0 = x + Math.round(w * (1 - top) / 2) - 1, rx1 = x + w - Math.round(w * (1 - top) / 2) + 1;
    R(ridge, rx0, y - 2, rx1 - rx0, 3); R(sh(ridge, 1), rx0, y - 2, rx1 - rx0, 1);
    R(ridge, rx0 - 1, y - 4, 2, 3); R(ridge, rx1 - 1, y - 4, 2, 3);
    if (o.orn) { R(o.orn, rx0 - 2, y - 5, 2, 2); R(o.orn, rx1, y - 5, 2, 2); R(sh(o.orn, 1), rx0 - 2, y - 5, 1, 1); }
  };
  // thatch: a steep roof of straw, lit on the left
  k.thatch = (col, x, y, w, h, o = {}) => {
    for (let j = 0; j < h; j++) {
      const t = j / Math.max(1, h - 1), inset = Math.round((1 - t) * w * (o.peak ?? 0.42));
      const x0 = x + inset, x1 = x + w - inset;
      for (let i = x0; i < x1; i++) {
        const u = (i - x) / w;
        let c = u < 0.45 ? sh(col, 0.5) : u > 0.75 ? sh(col, -0.8) : col;
        if (hash(i, j, 9) < 0.18) c = sh(c, -0.7); else if (hash(i, j, 7) > 0.88) c = sh(c, 0.6);
        R(c, i, y + j, 1, 1);
      }
    }
    for (let i = x; i < x + w; i += 2) R(sh(col, -1.2), i, y + h - 1, 1, 1 + (i % 4 === 0 ? 1 : 0));   // ragged straw ends
    A('#1a0c2a', 0.3, x + 2, y + h, w - 4, 2);
  };
  // stone or marble steps
  k.steps = (col, x, y, w, n = 3) => { for (let i = 0; i < n; i++) { R(sh(col, 0.5 - i * 0.4), x - i * 2, y + i * 2, w + i * 4, 2); R(sh(col, -1), x - i * 2, y + i * 2 + 1, w + i * 4, 1); } };
  // a glowing lantern
  k.lamp = (x, y, col = '#d6432e') => { E(col, x, y, 3, 3.5); R(sh(col, 1), x - 2, y - 2, 1, 3); R('#e8b84a', x - 2, y - 4, 4, 1); R('#e8b84a', x - 2, y + 3, 4, 1); A('#ffd58a', 0.7, x - 1, y - 1, 2, 2); };
  return k;
}

// ---------------------------------------------------------------- shared shapes

const CLAY = '#b77a48', CLAY_L = '#c98e58', WOOD = '#6b4630', THATCH = '#c8a256', CORAL = '#e4d8c0', GRANITE = '#9a9284';

// A wall of beaten clay: smooth, with soft vertical ridges where it was
// smoothed by hand, and a dark band under the top.
function clay(p, col, x, y, w, h, o = {}) {
  const { R, A, block, grain } = p;
  block(col, x, y, w, h);
  for (let i = x + 3; i < x + w - 2; i += 5) {
    R(sh(col, 0.35), i, y + 2, 1, h - 3);
    if (hash(i, y, 4) < 0.6) R(sh(col, -0.35), i + 2, y + 3, 1, h - 5);
  }
  grain(col, x + 1, y + 1, w - 2, h - 2, 0.08, 6);
  if (o.shade !== false) A('#1a0c2a', 0.18, x, y, w, 2);
}

// Wooden beams (torons) that stick out of Sudanic clay walls, in rows.
function torons(p, x0, x1, y, step = 8, off = 0) {
  const { R, A } = p;
  for (let i = x0 + off; i < x1; i += step) {
    R(WOOD, i, y, 2, 2); R(sh(WOOD, 1), i, y, 2, 1); A('#1a0c2a', 0.35, i + 1, y + 2, 2, 2);
  }
}

// A tapering clay buttress or tower, lit on the left, with a round cap.
function taper(p, col, cx, top, bot, wTop, wBot, cap = true) {
  const { R, E } = p;
  for (let y = top; y < bot; y++) {
    const t = (y - top) / Math.max(1, bot - top), w = Math.max(2, Math.round(wTop + (wBot - wTop) * t)), x0 = Math.round(cx - w / 2);
    const lit = Math.max(1, Math.round(w * 0.3)), dk = Math.max(1, Math.round(w * 0.25));
    R(col, x0, y, w, 1); R(sh(col, 0.6), x0, y, lit, 1); R(sh(col, -0.7), x0 + w - dk, y, dk, 1); R(sh(col, -1.3), x0 + w - 1, y, 1, 1);
    if (hash(x0, y, 8) < 0.15) R(sh(col, 0.3), x0 + lit + 1, y, 1, 1);
  }
  if (cap) { E(sh(col, 0.2), cx - 0.5, top, wTop / 2 + 0.5, 2.2); R(sh(col, 0.9), Math.round(cx - wTop / 2), top - 1, 2, 1); }
}

// Courses of cut stone laid without mortar: rows of blocks, staggered joints.
function courses(p, col, x, y, w, h, s = 0) {
  const { R } = p;
  for (let j = 0; j < h; j++) {
    const row = Math.floor(j / 3), inRow = j % 3;
    for (let i = 0; i < w; i++) {
      const bi = Math.floor((i + row * 3 + s) / 6);
      let c = hash(bi, row, s + 2) < 0.5 ? col : sh(col, hash(bi, row, s + 3) < 0.5 ? -0.25 : 0.2);
      if (inRow === 2) c = sh(col, -1.1);
      else if ((i + row * 3 + s) % 6 === 5) c = sh(col, -0.9);
      else if (inRow === 0) c = sh(c, 0.45);
      R(c, x + i, y + j, 1, 1);
    }
  }
}

// a band of chevrons, the zigzag decoration on Zimbabwe's walls
function chevrons(p, col, x, y, w) {
  const { R } = p;
  for (let i = 0; i < w; i++) { const k = i % 6, dy = k < 3 ? k : 5 - k; R(sh(col, -1.2), x + i, y + dy, 1, 1); R(sh(col, 0.7), x + i, y + dy + 1, 1, 1); }
}

// a cone of thatch over a round house
function cone(p, col, cx, top, bot, w) {
  const { R, A } = p;
  for (let y = top; y < bot; y++) {
    const t = (y - top) / Math.max(1, bot - top), hw = Math.max(1, Math.round(1 + (w / 2) * t)), x0 = cx - hw;
    for (let i = 0; i < hw * 2; i++) {
      const u = i / (hw * 2);
      let c = u < 0.4 ? sh(col, 0.55) : u > 0.75 ? sh(col, -0.8) : col;
      if (hash(x0 + i, y, 9) < 0.2) c = sh(c, -0.6); else if (hash(x0 + i, y, 3) > 0.9) c = sh(c, 0.6);
      R(c, x0 + i, y, 1, 1);
    }
  }
  const hw = Math.round(1 + w / 2);
  for (let i = cx - hw; i < cx + hw; i += 2) R(sh(col, -1.2), i, bot - 1, 1, 1 + ((i >> 1) % 2));
  A('#1a0c2a', 0.3, cx - hw + 3, bot, hw * 2 - 6, 2);
  R(sh(col, -0.6), cx - 1, top - 3, 2, 4); R(sh(col, 0.4), cx - 1, top - 3, 1, 3);
}

// ---------------------------------------------------------------- Mali

function paintMali(scene) {
  // The Sankore mosque: a prayer hall of beaten clay with buttresses that
  // rise into pinnacles, wooden beams in rows, and a tapering tower.
  tex(scene, 'c7_sankore', 208, 150, p => {
    const { R, A, E, cast } = p;
    cast(14, 146, 182, 7);
    // the far wall of the courtyard, darker, behind everything
    clay(p, sh(CLAY, -0.4), 128, 76, 70, 22);
    for (let x = 132; x < 196; x += 10) taper(p, sh(CLAY, -0.4), x, 68, 78, 3, 6);
    // the great tower over the mihrab
    taper(p, CLAY, 64, 14, 100, 10, 40, false);
    E(CLAY_L, 63.5, 13, 5.5, 4); R(sh(CLAY_L, 1), 60, 10, 3, 2);
    for (let y = 22; y < 96; y += 10) { const t = (y - 14) / 86, w = Math.round(10 + 30 * t); torons(p, 64 - w / 2 + 2, 64 + w / 2 - 2, y, 6, (y / 10) % 2 ? 0 : 3); }
    // a smaller tower at the east end
    taper(p, CLAY, 160, 46, 100, 8, 24, false);
    E(CLAY_L, 159.5, 45, 4.5, 3);
    for (let y = 54; y < 96; y += 10) torons(p, 152, 168, y, 6, 2);
    // the prayer hall
    clay(p, CLAY, 12, 98, 184, 46);
    A('#1a0c2a', 0.25, 12, 98, 184, 3);
    for (let x = 20; x < 196; x += 16) {   // buttresses rising into pinnacles
      taper(p, CLAY_L, x, 82, 144, 4, 10);
      R(sh(CLAY_L, 1), x - 2, 81, 2, 1);
    }
    torons(p, 14, 194, 108, 8, 2); torons(p, 14, 194, 124, 8, 6);
    // the doors: three openings, the middle one tall
    for (const [dx, dw, dh] of [[50, 12, 22], [98, 16, 30], [150, 12, 22]]) {
      R('#2a1810', dx, 144 - dh, dw, dh); E('#2a1810', dx + dw / 2 - 0.5, 144 - dh, dw / 2, 4);
      A('#ffb860', 0.18, dx + 1, 144 - 6, dw - 2, 5);
      R(sh(CLAY, 0.8), dx - 1, 144 - dh - 2, 1, dh + 2);
    }
    // the parapet line and a few ostrich-egg tips on the pinnacles
    R(sh(CLAY, -1.2), 12, 143, 184, 1);
    // little clay steps to the middle door
    R(sh(CLAY, 0.3), 94, 144, 24, 2); R(sh(CLAY, -0.8), 94, 146, 24, 1);
  });

  // a flat-roofed clay house, with a parapet of little points and waterspouts
  const house = (key, w, h, tall) => tex(scene, key, w, h, p => {
    const { R, A, cast } = p;
    const x0 = 5, x1 = w - 9, base = h - 4, top = tall ? 14 : h - 34;
    cast(x0, base, x1 - x0, 4);
    clay(p, CLAY, x0, top, x1 - x0, base - top);
    for (let x = x0 + 2; x < x1 - 1; x += 6) taper(p, CLAY_L, x, top - 6, top + 1, 2, 4);
    R(sh(CLAY, -1.1), x0, top, x1 - x0, 1);
    // waterspouts: clay pipes sticking out under the roof
    R('#8a5a36', x1 - 1, top + 2, 4, 2); R(sh('#8a5a36', 1), x1 - 1, top + 2, 4, 1); A('#1a0c2a', 0.3, x1, top + 4, 3, 3);
    torons(p, x0 + 2, x1 - 2, top + 5, 8, 1);
    // the door of wood with iron studs, a window with a wooden grille
    const dx = Math.round((x0 + x1) / 2) - 5;
    R('#5a3424', dx, base - 16, 10, 16); R(sh('#5a3424', 0.8), dx, base - 16, 1, 16); R(sh('#5a3424', -1), dx + 5, base - 16, 1, 16);
    for (let j = base - 13; j < base - 1; j += 4) { R('#c9a870', dx + 2, j, 1, 1); R('#c9a870', dx + 7, j, 1, 1); }
    R(sh(CLAY, -1.3), dx - 1, base - 17, 12, 1);
    if (tall) {
      R('#3a2418', x0 + 5, top + 12, 6, 7); R('#3a2418', x1 - 11, top + 12, 6, 7);
      for (const wx of [x0 + 5, x1 - 11]) { R(WOOD, wx + 2, top + 12, 1, 7); R(WOOD, wx, top + 15, 6, 1); }
      R(sh(CLAY, -0.6), x0 + 2, top + 22, x1 - x0 - 4, 1);
    } else {
      R('#3a2418', x0 + 6, top + 10, 7, 6); R(WOOD, x0 + 9, top + 10, 1, 6); R(WOOD, x0 + 6, top + 12, 7, 1);
      R('#3a2418', x1 - 13, top + 10, 7, 6); R(WOOD, x1 - 10, top + 10, 1, 6); R(WOOD, x1 - 13, top + 12, 7, 1);
    }
    A('#1a0c2a', 0.22, x0, base - 2, x1 - x0, 2);
  });
  house('c7_clayhouse', 80, 52, false);
  house('c7_clayhouse2', 48, 60, true);

  // the mansa's pavilion: a raised platform, carved posts, a striped silk canopy
  tex(scene, 'c7_pavilion', 112, 84, p => {
    const { R, A, E, cast, block, steps } = p;
    cast(8, 80, 98, 5);
    block(CLAY, 8, 62, 96, 16); clay(p, CLAY, 9, 63, 94, 14, { shade: false });
    R('#b8312a', 8, 62, 96, 2); R('#e8b84a', 8, 62, 96, 1);
    steps(CLAY_L, 48, 76, 16, 2);
    // the throne: a carved stool under the canopy, gold cushion
    R(WOOD, 50, 48, 12, 12); R(sh(WOOD, 0.8), 50, 48, 12, 1); R('#e8b84a', 50, 46, 12, 3); R(sh('#e8b84a', 1), 50, 46, 12, 1);
    R(WOOD, 52, 40, 8, 7); R('#c9a870', 54, 42, 4, 1);
    // posts
    for (const x of [14, 38, 72, 96]) { R(WOOD, x, 24, 3, 38); R(sh(WOOD, 0.9), x, 24, 1, 38); R('#e8b84a', x - 1, 24, 5, 2); R('#e8b84a', x - 1, 50, 5, 1); }
    // canopy: a dome of striped silk
    for (let j = 0; j < 20; j++) {
      const hw = Math.round(8 + Math.sqrt(j / 19) * 46), y = 6 + j;
      for (let i = -hw; i < hw; i++) {
        const band = Math.floor((i + 64) / 7) % 2, col = band ? '#d8a038' : '#b8312a';
        const u = (i + hw) / (hw * 2);
        R(u < 0.3 ? sh(col, 0.6) : u > 0.75 ? sh(col, -0.7) : col, 56 + i, y, 1, 1);
      }
    }
    R('#e8b84a', 8, 26, 96, 2); for (let x = 10; x < 104; x += 4) R(sh('#e8b84a', -0.6), x, 28, 2, 2);      // fringe
    E('#e8b84a', 56, 4, 2.5, 3); R(sh('#e8b84a', 1), 55, 2, 1, 2);
    // drapes tied back at the sides
    A('#1a0c2a', 0.25, 18, 28, 78, 6);
  });

  // a camel with a load of salt, side view, facing right
  [0, 1].forEach(f => tex(scene, 'c7_camel' + (f ? '_w' : ''), 34, 32, p => {
    const { R, A, E } = p;
    const b = '#c9a066', d = sh(b, -0.8), l = sh(b, 0.7);
    E('#1a0c2a', 17, 30, 11, 2, 0.25);
    // legs, swinging in two pairs
    [[8, 0], [11, 1], [20, 1], [23, 0]].forEach(([x, k]) => { const fw = f === k; R(d, x + (fw ? 1 : 0), 18, 2, fw ? 10 : 11); R(sh(b, -1.2), x + (fw ? 1 : 0), fw ? 27 : 28, 3, 1); });
    E(b, 16, 15, 10, 5); E(b, 15, 9, 6, 5); R(l, 9, 6, 6, 1); R(d, 8, 18, 16, 2);
    R(b, 24, 10, 4, 7); R(b, 26, 6, 3, 6); R(b, 27, 4, 6, 4); R(l, 27, 4, 5, 1); R('#1a0c10', 31, 5, 1, 1); R(d, 32, 7, 1, 1);
    R(b, 5, 12, 2, 6); R(d, 4, 17, 2, 2);                                // tail
    // a red saddle blanket and slabs of salt tied on
    R('#b8312a', 10, 9, 12, 6); R('#e8b84a', 10, 14, 12, 1);
    R('#ece8e0', 11, 3, 10, 3); R(sh('#ece8e0', -0.6), 11, 5, 10, 1); R('#dcd6cc', 12, 0, 8, 3); R(sh('#dcd6cc', 0.8), 12, 0, 8, 1);
    R('#6b4630', 15, 0, 1, 9);
    A('#1a0c2a', 0.2, 10, 15, 12, 2);
  }));
  tex(scene, 'c7_saltslabs', 26, 20, p => {
    const { R, cast } = p;
    cast(2, 18, 22, 2);
    for (let j = 0; j < 4; j++) { const x = 2 + (j % 2) * 2, y = 15 - j * 4, c = j % 2 ? '#e8e4dc' : '#dcd6cc'; R(c, x, y, 20, 4); R(sh(c, 0.8), x, y, 20, 1); R(sh(c, -0.9), x, y + 3, 20, 1); R(sh(c, -0.5), x + 19, y, 1, 4); }
    R('#6b4630', 8, 3, 1, 16); R('#6b4630', 16, 3, 1, 16);
  });
  tex(scene, 'c7_book', 12, 12, ({ R }) => {
    R('#7a3a2a', 1, 2, 10, 9); R(sh('#7a3a2a', 0.8), 1, 2, 10, 1); R('#f4ead0', 2, 3, 8, 6); R(sh('#f4ead0', -0.5), 6, 3, 1, 6);
    R('#2a1c18', 3, 4, 2, 1); R('#2a1c18', 3, 6, 2, 1); R('#2a1c18', 7, 4, 2, 1); R('#2a1c18', 7, 6, 2, 1); R('#e8b84a', 1, 10, 10, 1);
  });
}

// ---------------------------------------------------------------- the village

function paintVillage(scene) {
  tex(scene, 'c7_hut', 46, 48, p => {
    const { R, A, E, cast } = p;
    cast(5, 44, 34, 4);
    const mud = '#a8703e';
    for (let y = 24; y < 45; y++) {       // a round wall, lit on the left
      for (let x = 7; x < 39; x++) {
        const u = (x - 7) / 32;
        let c = u < 0.25 ? sh(mud, 0.6) : u > 0.8 ? sh(mud, -0.9) : u > 0.62 ? sh(mud, -0.4) : mud;
        if (hash(x, y, 5) < 0.08) c = sh(c, -0.5);
        R(c, x, y, 1, 1);
      }
    }
    R(sh(mud, -1.3), 7, 44, 32, 1);
    R('#e8dcc0', 10, 34, 2, 2); R('#e8dcc0', 33, 34, 2, 2); R('#b8312a', 9, 37, 28, 1);   // painted marks
    R('#2a1810', 20, 32, 7, 12); E('#2a1810', 23, 32, 3.5, 2); A('#ffb860', 0.15, 21, 40, 5, 3);
    cone(p, THATCH, 23, 4, 28, 44);
  });
  tex(scene, 'c7_granary', 40, 48, p => {
    const { R, E, cast } = p;
    cast(5, 45, 28, 3);
    for (const x of [10, 19, 27]) { R('#7a7468', x, 40, 4, 6); R(sh('#7a7468', 0.8), x, 40, 1, 6); }
    E('#b07a46', 20, 30, 13, 11); E(sh('#b07a46', 0.6), 15, 26, 6, 6); E(sh('#b07a46', -0.8), 27, 34, 6, 6, 0.8);
    R('#3a2418', 18, 30, 5, 4);
    cone(p, THATCH, 20, 6, 22, 34);
  });
  tex(scene, 'c7_bigtree', 84, 88, p => {
    const { R, A, E, cast } = p;
    E('#1a0c2a', 46, 82, 34, 6, 0.22);
    const bark = '#8a6a52';
    R(bark, 34, 44, 14, 40); R(sh(bark, 0.7), 34, 44, 4, 40); R(sh(bark, -1), 44, 44, 4, 40);
    for (let j = 46; j < 82; j += 5) R(sh(bark, -0.6), 37 + (j % 3), j, 1, 3);
    R(bark, 30, 80, 22, 4); R(bark, 26, 82, 6, 2); R(bark, 50, 82, 6, 2);
    R(bark, 24, 34, 12, 4); R(bark, 46, 30, 14, 4); R(bark, 40, 24, 4, 22);
    const leaf = '#5a7a32';
    const blob = (x, y, rx, ry) => { E(sh(leaf, -0.6), x + 2, y + 2, rx, ry); E(leaf, x, y, rx, ry); E(sh(leaf, 0.7), x - rx * 0.35, y - ry * 0.35, rx * 0.5, ry * 0.45); };
    blob(22, 30, 16, 9); blob(62, 26, 18, 10); blob(42, 16, 20, 11); blob(34, 26, 12, 7);
    const px = p.c.getImageData(0, 0, 84, 88).data;
    for (let i = 0; i < 90; i++) { const x = Math.floor(hash(i, 1, 21) * 80), y = Math.floor(hash(i, 2, 21) * 40) + 6; if (px[(y * 84 + x) * 4 + 3] < 250 || (x > 33 && x < 49 && y > 40)) continue; if (hash(i, 3, 21) < 0.5) R('#3a5220', x, y, 1, 1); else R('#9ab85a', x, y, 1, 1); }
  });
  tex(scene, 'c7_tree', 34, 44, p => {
    const { R, E } = p;
    E('#1a0c2a', 19, 41, 12, 3, 0.22);
    R('#6a5240', 15, 18, 3, 24); R(sh('#6a5240', 0.8), 15, 18, 1, 24); R('#6a5240', 11, 14, 5, 2); R('#6a5240', 17, 12, 6, 2);
    const leaf = '#6a8a3a';
    E(sh(leaf, -0.6), 18, 12, 15, 5); E(leaf, 17, 10, 15, 5); E(sh(leaf, 0.7), 11, 8, 7, 2.5);
  });
  tex(scene, 'c7_forge', 50, 46, p => {
    const { R, A, E, cast, thatch } = p;
    cast(4, 43, 40, 3);
    for (const x of [6, 40]) { R(WOOD, x, 16, 3, 27); R(sh(WOOD, 0.9), x, 16, 1, 27); }
    R('#3a302a', 10, 36, 14, 7); E('#ff8a2a', 17, 36, 5, 2); E('#ffe08a', 17, 35, 2.5, 1);           // the hearth
    A('#ff8a2a', 0.25, 6, 26, 24, 12);
    R('#5a5a62', 28, 34, 10, 4); R(sh('#5a5a62', 0.9), 28, 34, 10, 1); R('#4a4a52', 31, 38, 4, 5);    // the anvil
    R('#7a5a3a', 12, 40, 8, 3);                                                                       // bellows
    thatch(THATCH, 0, 4, 50, 14, { peak: 0.3 });
  });
  // scrub to clear, and the hills planted at the first rains
  [0, 1].forEach(v => tex(scene, 'c7_brush' + (v ? '2' : ''), 18, 18, ({ R, E }) => {
    E('#1a0c2a', 9, 16, 7, 1.5, 0.25);
    const c = v ? '#7a7a3a' : '#8a6a3a';
    for (let i = 0; i < 9; i++) { const x = 2 + i * 1.6, h = 7 + Math.floor(hash(i, v, 31) * 8); R(sh(c, hash(i, 2, v) < 0.5 ? -0.6 : 0.4), Math.round(x), 16 - h, 1, h); }
    E(c, 9, 11, 6, 4); E(sh(c, 0.6), 7, 9, 3, 2); R(sh(c, -0.9), 11, 12, 3, 2);
    if (v) { R('#c9a860', 4, 6, 1, 1); R('#c9a860', 13, 7, 1, 1); }
  }));
  tex(scene, 'c7_plot', 16, 16, ({ R, E }) => {
    E(sh('#8a5a36', -0.6), 8.5, 11, 6, 3.5); E('#8a5a36', 8, 10, 6, 3); E(sh('#8a5a36', 0.6), 6, 9, 3, 1.5);
    R(sh('#8a5a36', -1), 4, 10, 8, 1);
    R(WOOD, 12, 2, 1, 8); R('#d6432e', 13, 2, 3, 2);
  }, { noLine: true });
  tex(scene, 'c7_sprout', 16, 16, ({ R, E }) => {
    E(sh('#6a4428', -0.6), 8.5, 11, 6, 3.5); E('#6a4428', 8, 10, 6, 3);
    for (const [x, h] of [[5, 5], [8, 7], [11, 5], [7, 4], [10, 6]]) { R('#4e9a3a', x, 10 - h, 1, h); R('#8ad05a', x, 10 - h, 1, 1); }
  }, { noLine: true });
  [0, 1].forEach(f => tex(scene, 'c7_goat' + (f ? '_w' : ''), 18, 16, ({ R, E }) => {
    const b = '#e8e0d0', d = sh(b, -0.8);
    E('#1a0c2a', 9, 15, 6, 1.5, 0.25);
    [[4, 0], [6, 1], [11, 1], [13, 0]].forEach(([x, k]) => R(d, x + (f === k ? 1 : 0), 9, 1, f === k ? 5 : 6));
    R(b, 3, 5, 11, 5); R(sh(b, 0.6), 3, 5, 11, 1); R(d, 3, 9, 11, 1);
    R(b, 13, 2, 3, 4); R(b, 15, 3, 2, 3); R('#1a1010', 15, 3, 1, 1); R('#8a7a6a', 13, 0, 1, 2); R('#8a7a6a', 14, 0, 1, 2);
    R('#6a5a4a', 6, 5, 4, 2); R(b, 2, 4, 1, 2);
  }));
}

// ---------------------------------------------------------------- Kilwa

function paintKilwa(scene) {
  const coralWall = (p, x, y, w, h) => {
    const { R, block, grain } = p;
    block(CORAL, x, y, w, h); grain(CORAL, x + 1, y + 1, w - 2, h - 2, 0.2, 11);
    for (let j = y + 4; j < y + h - 1; j += 5) for (let i = x + ((j / 5) % 2 ? 2 : 6); i < x + w - 2; i += 9) R(sh(CORAL, -0.5), i, j, 3, 1);   // the cut stones show faintly
  };
  const arch = (p, x, y, w, h, glow) => {
    const { R, A, E } = p;
    R('#3a2a2a', x, y + w / 2, w, h - w / 2); E('#3a2a2a', x + w / 2 - 0.5, y + w / 2, w / 2, w / 2);
    if (glow) A('#ffd58a', 0.18, x + 1, y + h - 5, w - 2, 4);
    R(sh(CORAL, 0.9), x - 1, y + w / 2, 1, h - w / 2);
  };
  tex(scene, 'c7_coralmosque', 144, 100, p => {
    const { R, A, E, cast } = p;
    cast(8, 96, 128, 6);
    coralWall(p, 8, 52, 128, 44);
    R(sh(CORAL, -1.2), 8, 95, 128, 1);
    // the roof is a field of small domes, one taller dome over the prayer hall
    for (let i = 0; i < 7; i++) {
      const cx = 18 + i * 18, big = i === 3, r = big ? 11 : 7, cy = big ? 44 : 49;
      E(sh(CORAL, -0.7), cx + 1, cy + 1, r, r); E(CORAL, cx, cy, r, r); E(sh(CORAL, 0.7), cx - r * 0.35, cy - r * 0.4, r * 0.45, r * 0.4);
      for (let k = -r + 2; k < r; k += 3) R(sh(CORAL, -0.5), cx + k, cy - Math.round(Math.sqrt(Math.max(0, r * r - k * k)) * 0.7), 1, 3);   // fluting
      R(sh(CORAL, -0.3), cx, cy - r - 3, 1, 3);
    }
    R(CORAL, 8, 50, 128, 4); R(sh(CORAL, 0.8), 8, 50, 128, 1); A('#1a0c2a', 0.25, 8, 54, 128, 2);
    for (let x = 14; x < 132; x += 14) arch(p, x, 62, 9, 33, x === 70);
    R(sh(CORAL, -0.4), 8, 58, 128, 1);
  });
  tex(scene, 'c7_palace', 176, 104, p => {
    const { R, A, cast, steps } = p;
    cast(8, 100, 160, 6);
    coralWall(p, 30, 26, 116, 38);
    for (let x = 32; x < 144; x += 6) R(CORAL, x, 22, 3, 4);           // a crenellated parapet
    R(sh(CORAL, 0.8), 30, 26, 116, 1);
    for (let x = 40; x < 140; x += 14) { R('#3a2a2a', x, 36, 6, 10); R('#6b4630', x + 2, 36, 1, 10); R(sh(CORAL, 0.8), x - 1, 35, 8, 1); }
    coralWall(p, 6, 60, 164, 40);
    for (let x = 8; x < 168; x += 6) R(CORAL, x, 56, 3, 4);
    A('#1a0c2a', 0.3, 6, 60, 164, 3);
    for (let x = 16; x < 166; x += 18) if (x < 74 || x > 100) arch(p, x, 68, 10, 28, false);
    // the gate: tall, with carved wooden doors
    R('#3a2418', 78, 66, 20, 34); R('#6b4630', 80, 68, 7, 32); R('#6b4630', 89, 68, 7, 32);
    for (let j = 70; j < 98; j += 4) { R('#c9a870', 82, j, 3, 1); R('#c9a870', 91, j, 3, 1); }
    R(sh(CORAL, -1), 76, 64, 24, 2); R('#b8312a', 80, 62, 16, 2);
    steps(sh(CORAL, -0.2), 78, 98, 20, 2);
  });
  tex(scene, 'c7_coralhouse', 80, 52, p => {
    const { R, A, cast } = p;
    cast(5, 48, 66, 4);
    coralWall(p, 5, 16, 66, 32);
    R(sh(CORAL, 0.8), 5, 14, 66, 2); A('#1a0c2a', 0.25, 5, 16, 66, 2);
    // a carved wooden door, the pride of a Swahili house
    R('#5a3424', 32, 26, 14, 22); R('#7a4a2a', 34, 28, 10, 20);
    for (let j = 29; j < 46; j += 3) R('#c9a870', 36 + (j % 2), j, 6, 1);
    R('#c9a870', 32, 26, 14, 1);
    R('#3a2a2a', 12, 24, 6, 7); R('#3a2a2a', 58, 24, 6, 7); R(WOOD, 14, 24, 1, 7); R(WOOD, 60, 24, 1, 7);
  });
  tex(scene, 'c7_mudhut', 50, 46, p => {
    const { R, cast, thatch } = p;
    cast(5, 42, 36, 4);
    clay(p, '#9a6a3e', 6, 22, 36, 20);
    R('#2a1810', 20, 30, 8, 12);
    R('#3a2418', 9, 28, 4, 4); R('#3a2418', 34, 28, 4, 4);
    thatch('#b89a58', 2, 4, 46, 20, { peak: 0.36 });
  });
  // a ship of the great Chinese fleet, high at the stern, red sails on battens
  tex(scene, 'c7_junk', 160, 100, p => {
    const { R, A, E } = p;
    E('#0a1a2a', 82, 94, 70, 5, 0.3);
    const hull = '#5a3a26';
    for (let x = 10; x < 152; x++) {
      const t = (x - 10) / 142, deck = Math.round(66 - 10 * Math.pow(1 - t, 3) - 4 * Math.pow(t, 4)), keel = Math.round(90 - 8 * Math.pow(Math.abs(t - 0.5) * 2, 3));
      R(hull, x, deck, 1, keel - deck);
      R(sh(hull, 0.8), x, deck, 1, 1); R('#b8312a', x, deck + 2, 1, 2); R('#1a1010', x, deck + 4, 1, 1);
      for (let y = deck + 8; y < keel; y += 4) R(sh(hull, -0.7), x, y, 1, 1);
      R(sh(hull, -1.2), x, keel - 2, 1, 2);
    }
    R('#7a4a2a', 10, 50, 30, 10); R(sh('#7a4a2a', 0.9), 10, 50, 30, 1); R('#e8b84a', 12, 54, 26, 1);   // the stern castle
    R('#3a2a2a', 14, 52, 4, 4); R('#3a2a2a', 22, 52, 4, 4); R('#3a2a2a', 30, 52, 4, 4);
    E('#f4f1e8', 140, 72, 3, 3); E('#1a1010', 141, 72, 1.5, 1.5);                                  // a painted eye at the bow
    for (const [mx, top, sw, sh2] of [[46, 6, 30, 52], [82, 2, 34, 58], [116, 14, 26, 44], [140, 30, 16, 28]]) {
      R(WOOD, mx, top, 2, 66 - top); R(sh(WOOD, 0.9), mx, top, 1, 66 - top);
      const sx = mx - Math.round(sw / 2) + 1;
      for (let j = 0; j < sh2; j++) {
        const c = j % 6 === 5 ? '#5a2a1e' : (j < sh2 / 3 ? sh('#b8402e', 0.4) : '#b8402e');
        R(c, sx, top + 4 + j, sw, 1); R(sh(c, -0.7), sx + sw - 4, top + 4 + j, 4, 1);
      }
      A('#1a0c2a', 0.2, sx, top + 4, sw, 2);
    }
    R('#e8b84a', 80, 0, 6, 3); R('#3f6fa8', 112, 10, 6, 3);
  });
  tex(scene, 'c7_dhow', 84, 62, p => {
    const { R, A, E } = p;
    E('#0a1a2a', 42, 58, 34, 3, 0.3);
    const hull = '#7a5032';
    for (let x = 6; x < 78; x++) { const t = (x - 6) / 72, top = Math.round(44 - 6 * Math.pow(t, 3) - 3 * Math.pow(1 - t, 2)), bot = Math.round(56 - 4 * Math.pow(Math.abs(t - 0.45) * 2, 2)); R(hull, x, top, 1, bot - top); R(sh(hull, 0.8), x, top, 1, 1); R(sh(hull, -1), x, bot - 1, 1, 1); }
    R(WOOD, 38, 4, 2, 40);
    for (let j = 0; j < 36; j++) { const w = Math.round(4 + j * 1.05); R(j < 12 ? '#f4ecd8' : '#e6dcc4', 39 - Math.round(j * 0.25), 6 + j, w, 1); R(sh('#e6dcc4', -0.6), 39 - Math.round(j * 0.25) + w - 3, 6 + j, 3, 1); }
    R(WOOD, 20, 4, 30, 1);
    A('#1a0c2a', 0.25, 30, 42, 40, 2);
  });
  // goods on the beach, and how they look in your arms
  tex(scene, 'c7_ivory', 28, 20, ({ R, E, cast }) => {
    cast(2, 18, 24, 2);
    for (let i = 0; i < 4; i++) { const y = 16 - i * 3, x0 = 2 + (i % 2) * 3; for (let k = 0; k < 20; k++) { const yy = y - Math.round(Math.sin(k / 20 * 2.6) * 3); R(k > 16 ? '#d8c8a0' : '#f1e6c8', x0 + k, yy, 1, 2); R(sh('#f1e6c8', -0.8), x0 + k, yy + 2, 1, 1); } }
  });
  tex(scene, 'c7_goldpile', 24, 18, ({ R, E, cast }) => {
    cast(2, 16, 20, 2);
    R('#6b4630', 2, 7, 10, 9); R(sh('#6b4630', 0.8), 2, 7, 10, 1); R('#c9a870', 2, 10, 10, 1);
    E('#c9a870', 17, 12, 5, 4); E(sh('#c9a870', 0.7), 15, 10, 2, 2); R('#8a6a3a', 16, 7, 2, 2);
    for (const [x, y] of [[4, 5], [7, 5], [10, 6], [14, 14], [20, 14]]) { R('#ffd75e', x, y, 2, 2); R('#fff2b0', x, y, 1, 1); }
  });
  tex(scene, 'c7_woodpile', 28, 20, ({ R, E, cast }) => {
    cast(2, 18, 24, 2);
    for (let i = 0; i < 6; i++) { const x = 2 + (i % 3) * 8, y = 12 - Math.floor(i / 3) * 6; R('#6a2a1e', x, y, 8, 5); R(sh('#6a2a1e', 0.8), x, y, 8, 1); E('#b8704a', x + 1.5, y + 2.5, 1.5, 2); E('#8a4a2a', x + 1.5, y + 2.5, 0.6, 0.8); }
  });
  tex(scene, 'c7_c_ivory', 14, 12, ({ R }) => { for (let k = 0; k < 13; k++) { const y = 7 - Math.round(Math.sin(k / 13 * 2.6) * 3); R('#f1e6c8', k, y, 1, 2); R(sh('#f1e6c8', -0.8), k, y + 2, 1, 1); } });
  tex(scene, 'c7_c_gold', 12, 12, ({ R, E }) => { E('#c9a870', 6, 7, 5, 4); E(sh('#c9a870', 0.6), 4, 5, 2, 2); R('#8a6a3a', 5, 1, 2, 3); R('#ffd75e', 3, 8, 2, 2); R('#ffd75e', 7, 9, 2, 1); });
  tex(scene, 'c7_c_wood', 14, 12, ({ R, E }) => { for (let i = 0; i < 2; i++) { R('#6a2a1e', 1, 3 + i * 4, 12, 4); R(sh('#6a2a1e', 0.8), 1, 3 + i * 4, 12, 1); E('#b8704a', 1.5, 5 + i * 4, 1.2, 1.5); } });
}

// ---------------------------------------------------------------- Great Zimbabwe

function paintZimbabwe(scene) {
  // The Great Enclosure: a long curving wall of cut granite laid without
  // mortar, chevrons along the top, a conical tower inside.
  tex(scene, 'c7_enclosure', 208, 124, p => {
    const { R, A, E } = p;
    E('#1a0c2a', 112, 118, 98, 7, 0.22);
    const W0 = 8, W1 = 200, span = W1 - W0;
    const backTop = x => Math.round(36 + 8 * Math.pow((x - 104) / 96, 2));
    const frontTop = x => Math.round(58 + 16 * Math.sin(Math.PI * (x - W0) / span));
    const frontBot = x => Math.round(100 + 16 * Math.sin(Math.PI * (x - W0) / span));
    // the far side of the wall, in shade
    for (let x = 18; x < 190; x++) { const t = backTop(x); for (let y = t; y < t + 26; y++) R(sh(GRANITE, (y - t) % 3 === 2 ? -1.4 : -0.6), x, y, 1, 1); R(sh(GRANITE, 0.2), x, t, 1, 1); }
    // inside: earth, a tree, and the conical tower
    for (let x = 18; x < 190; x++) { const t = backTop(x) + 26; for (let y = t; y < frontTop(x) + 4; y++) R(hash(x, y, 41) < 0.1 ? '#8a7a52' : '#a08a5e', x, y, 1, 1); }
    E('#4a6a2a', 160, 46, 10, 7); E('#6a8a3a', 158, 44, 8, 5); R('#5a4630', 159, 50, 2, 10);
    for (let y = 22; y < 74; y++) {
      const t = (y - 22) / 52, w = Math.round(12 + 14 * t), x0 = 124 - Math.round(w / 2);
      courses(p, GRANITE, x0, y, w, 1, y);
      R(sh(GRANITE, 0.6), x0, y, 2, 1); R(sh(GRANITE, -0.9), x0 + w - 3, y, 3, 1);
    }
    E(sh(GRANITE, 0.3), 123.5, 22, 6, 2);
    // the near side of the wall
    for (let x = W0; x < W1; x++) {
      const t = frontTop(x), b = frontBot(x), u = (x - W0) / span;
      for (let y = t; y < b; y++) {
        const row = Math.floor((y - t) / 3), inRow = (y - t) % 3, bi = Math.floor((x + row * 3) / 6);
        let c = hash(bi, row, 5) < 0.5 ? GRANITE : sh(GRANITE, hash(bi, row, 6) < 0.5 ? -0.25 : 0.25);
        if (inRow === 2) c = sh(GRANITE, -1.1); else if ((x + row * 3) % 6 === 5) c = sh(GRANITE, -0.9); else if (inRow === 0) c = sh(c, 0.4);
        c = u < 0.2 ? sh(c, 0.35) : u > 0.75 ? sh(c, -0.5) : c;
        R(c, x, y, 1, 1);
      }
      const k = x % 8, dy = k < 4 ? k : 7 - k;        // chevrons below the top
      R(sh(GRANITE, -1.3), x, t + 4 + dy, 1, 1); R(sh(GRANITE, 0.8), x, t + 5 + dy, 1, 1);
      R(sh(GRANITE, 0.9), x, t, 1, 1);
      A('#1a0c2a', 0.3, x, b - 2, 1, 2);
    }
    // the narrow entrance
    const ex = 56;
    for (let x = ex; x < ex + 10; x++) { const t = frontTop(x) + 6, b = frontBot(x); R('#2a2218', x, t, 1, b - t); }
    R(sh(GRANITE, 0.9), ex - 1, frontTop(ex) + 4, 1, frontBot(ex) - frontTop(ex) - 4);
    // carved birds on pillars along the top
    for (const bx of [30, 96, 170]) {
      const t = frontTop(bx);
      R('#8a9a88', bx, t - 12, 3, 12); R(sh('#8a9a88', 0.8), bx, t - 12, 1, 12);
      E('#7a8a78', bx + 1, t - 16, 4, 3); R('#7a8a78', bx + 3, t - 21, 3, 4); R('#c9a860', bx + 6, t - 20, 2, 1); R(sh('#7a8a78', -0.8), bx - 3, t - 16, 3, 2); R(sh('#7a8a78', 0.8), bx - 1, t - 18, 4, 1);
    }
  });
  tex(scene, 'c7_hillwall', 144, 62, p => {
    const { R, E, cast } = p;
    cast(6, 58, 130, 4);
    const rock = '#8a8478';
    const boulder = (x, y, rx, ry) => {
      E(sh(rock, -0.8), x + 2, y + 2, rx, ry); E(rock, x, y, rx, ry); E(sh(rock, 0.6), x - rx * 0.35, y - ry * 0.4, rx * 0.55, ry * 0.4);
      for (let i = 0; i < 3; i++) { const cx = Math.round(x - rx / 2 + hash(x, i, 3) * rx), cy = Math.round(y - ry / 3 + hash(i, y, 3) * ry / 2); R(sh(rock, -1.1), cx, cy, 1, 3); R(sh(rock, -1.1), cx + 1, cy + 3, 1, 2); }
    };
    boulder(18, 44, 17, 13); boulder(14, 26, 11, 9); boulder(122, 42, 21, 15); boulder(126, 22, 13, 10); boulder(70, 46, 12, 9);
    courses(p, GRANITE, 30, 30, 32, 26, 3); courses(p, GRANITE, 80, 26, 28, 30, 7);
    for (const [x, w, y] of [[30, 32, 30], [80, 28, 26]]) { R(sh(GRANITE, 0.9), x, y, w, 1); chevrons(p, GRANITE, x, y + 4, w); R(sh(GRANITE, -1), x + w - 1, y, 1, 26); }
  });
  tex(scene, 'c7_stonewall', 80, 30, p => {
    const { R, A, cast } = p;
    cast(2, 28, 74, 2);
    courses(p, GRANITE, 2, 8, 76, 20, 9);
    R(sh(GRANITE, 0.9), 2, 8, 76, 1); chevrons(p, GRANITE, 2, 11, 76); R(sh(GRANITE, -1.1), 77, 8, 1, 20);
    A('#1a0c2a', 0.25, 2, 26, 76, 2);
  });
  tex(scene, 'c7_stones', 30, 24, ({ R, cast, block }) => {
    cast(2, 22, 26, 2);
    for (const [x, y, w] of [[2, 15, 9], [11, 16, 8], [19, 15, 9], [6, 9, 9], [15, 10, 8], [10, 4, 9]]) block(hash(x, y, 1) < 0.5 ? GRANITE : sh(GRANITE, 0.2), x, y, w, 6);
    R('#5a4630', 22, 6, 1, 9); R('#8a94a0', 20, 5, 5, 2);
  });
  tex(scene, 'c7_birdstone', 14, 26, ({ R, E }) => {
    const s = '#8a9a88';
    R(s, 5, 10, 4, 15); R(sh(s, 0.8), 5, 10, 1, 15); R(sh(s, -0.9), 8, 10, 1, 15);
    for (let j = 12; j < 24; j += 4) R(sh(s, -0.6), 5, j, 4, 1);
    E(s, 6, 6, 4, 3); R(s, 9, 2, 3, 3); R('#c9a860', 12, 3, 2, 1); R('#1a1010', 10, 3, 1, 1);
    R(sh(s, -0.8), 2, 6, 3, 2); R(sh(s, 0.8), 4, 4, 4, 1);
  });
  [0, 1].forEach(f => tex(scene, 'c7_cow' + (f ? '_w' : ''), 30, 22, ({ R, E }) => {
    const b = '#8a4a2a', d = sh(b, -0.8), wh = '#ece4d4';
    E('#1a0c2a', 15, 20, 10, 2, 0.25);
    [[6, 0], [9, 1], [18, 1], [21, 0]].forEach(([x, k]) => { const up = f === k; R(d, x + (up ? 1 : 0), 13, 2, up ? 5 : 6); R('#2a1c18', x + (up ? 1 : 0), up ? 17 : 18, 2, 1); });
    R(b, 5, 7, 18, 7); R(sh(b, 0.7), 5, 7, 18, 1); R(d, 5, 12, 18, 2);
    R(wh, 10, 8, 6, 4); R(sh(wh, -0.4), 11, 11, 5, 1);
    E(b, 19, 6, 3, 2.5);                                                  // the hump
    R(b, 22, 6, 5, 5); R(sh(b, 0.6), 22, 6, 5, 1); R('#1a1010', 25, 7, 1, 1); R(d, 25, 10, 2, 1);
    R('#e8dcc0', 21, 3, 1, 3); R('#e8dcc0', 20, 1, 1, 2); R('#e8dcc0', 27, 3, 1, 3); R('#e8dcc0', 28, 1, 1, 2);   // long horns
    R(b, 3, 7, 2, 5);
  }));
}

// ---------------------------------------------------------------- small things

// ---------------------------------------------------------------- street life

// Small things that fill the open sand of a town: drifts and trodden ground
// (flat, drawn under everyone's feet), and jars, baskets, a well and thorn
// bushes (standing, each with its own shading and cast shadow).
function paintStreet(scene) {
  const SAND_L = '#fbf3d6', SAND_D = '#8a6a3a';
  // a low dune: a lit crest that curves, the windward slope pale, the lee slope in shade
  const dune = (key, w, h) => tex(scene, key, w, h, ({ A }) => {
    for (let x = 2; x < w - 2; x++) {
      const t = Math.sin(Math.PI * x / w), crest = Math.round(h * 0.42 - t * h * 0.28 + Math.sin(x / 7) * 0.8), deep = Math.round(t * h * 0.42);
      if (t < 0.12) continue;
      A(SAND_L, 0.16 * t, x, crest - 4, 1, 2); A(SAND_L, 0.34 * t, x, crest - 2, 1, 1); A(SAND_L, 0.75 * t, x, crest - 1, 1, 1);
      A(SAND_D, 0.30 * t, x, crest, 1, Math.max(1, Math.round(deep * 0.35)));
      A(SAND_D, 0.18 * t, x, crest + Math.round(deep * 0.35), 1, Math.max(1, Math.round(deep * 0.35)));
      if ((x + crest) % 2) A(SAND_D, 0.12 * t, x, crest + Math.round(deep * 0.7), 1, Math.max(1, Math.round(deep * 0.3)));
    }
    for (let i = 0; i < w / 6; i++) { const x = 6 + hash(i, 1, w) * (w - 16), y = h * 0.6 + hash(i, 2, w) * h * 0.3; A(SAND_L, 0.5, x, y, 4, 1); A(SAND_D, 0.2, x + 1, y + 1, 4, 1); }
  }, { noLine: true });
  dune('c7_dune', 96, 40); dune('c7_dune2', 56, 26);
  // ground trodden dark and hard in front of a door
  tex(scene, 'c7_trod', 46, 18, ({ A, E }) => {
    E('#a8844e', 23, 9, 22, 8, 0.14); E('#a8844e', 23, 9, 16, 5.5, 0.16); E('#a8844e', 22, 8, 9, 3, 0.14);
    for (let i = 0; i < 16; i++) { const x = 6 + hash(i, 3, 5) * 34, y = 4 + hash(i, 4, 5) * 10; A('#7a5a30', 0.3, x, y, 2, 1); A(SAND_L, 0.5, x, y - 1, 1, 1); }
  }, { noLine: true });
  // the prints of a caravan that passed
  tex(scene, 'c7_tracks', 52, 12, ({ A }) => {
    for (let i = 0; i < 8; i++) { const x = 2 + i * 6, y = i % 2 ? 7 : 2; A('#7a5a30', 0.32, x, y, 3, 2); A('#7a5a30', 0.2, x + 1, y + 2, 2, 1); A(SAND_L, 0.6, x, y - 1, 3, 1); }
  }, { noLine: true });
  // a woven mat spread with things to sell
  tex(scene, 'c7_mat', 34, 20, ({ R, A, E }) => {
    A('#1a0c2a', 0.22, 4, 5, 28, 13);
    R(THATCH, 2, 3, 28, 13); for (let y = 4; y < 16; y += 2) R(sh(THATCH, -0.5), 2, y, 28, 1);
    R('#2f3f7a', 2, 5, 28, 1); R('#b8312a', 2, 13, 28, 1); R(sh(THATCH, 0.8), 2, 3, 28, 1);
    for (let y = 3; y < 16; y += 2) { R(sh(THATCH, -0.9), 1, y, 1, 1); R(sh(THATCH, -0.9), 30, y, 1, 1); }
    E('#c9a050', 8, 9, 3.5, 3); E(sh('#c9a050', 0.9), 7, 8, 1.5, 1.2); E('#3a2418', 8, 8.5, 1.6, 1);
    E('#b8683a', 15, 10, 2.5, 2.5); E(sh('#b8683a', 0.9), 14.3, 9.2, 1, 1);
    R('#2f7ab8', 20, 7, 7, 5); R(sh('#2f7ab8', 0.8), 20, 7, 7, 1); R('#f4d03f', 20, 9, 7, 1); R(sh('#2f7ab8', -0.9), 20, 11, 7, 1);
    for (const [x, y] of [[12, 13], [14, 14], [23, 14], [25, 13]]) R('#7a2a1e', x, y, 2, 1);
  });
  // water jars of fired clay
  tex(scene, 'c7_pots', 28, 24, ({ R, A, E, cast }) => {
    cast(2, 22, 22, 2.5);
    const jar = (cx, base, rx, ry, col) => {
      E(col, cx, base - ry, rx, ry); E(sh(col, 0.7), cx - rx * 0.35, base - ry * 1.15, rx * 0.45, ry * 0.55); E(sh(col, 1.2), cx - rx * 0.45, base - ry * 1.3, rx * 0.18, ry * 0.25);
      for (let y = Math.round(base - ry * 2); y < base; y++) R(sh(col, -0.9), Math.round(cx + rx * 0.55), y, Math.max(1, Math.round(rx * 0.3)), 1);
      R(col, cx - rx * 0.5, base - ry * 2 - 2, rx, 3); R(sh(col, 0.8), cx - rx * 0.5, base - ry * 2 - 2, rx, 1); R('#2a1810', cx - rx * 0.5 + 1, base - ry * 2 - 1, rx - 2, 1);
      R(sh(col, -1.3), cx - rx * 0.6, base - 1, rx * 1.2, 1);
    };
    jar(9, 20, 6, 7, '#b8683a'); jar(20, 19, 5, 5.5, '#a85a30'); jar(14.5, 22, 3.5, 4, '#c47a48');
    R('#f1ece0', 6, 12, 6, 1); R('#2f3f7a', 6, 14, 6, 1);
  });
  // baskets of grain and kola
  tex(scene, 'c7_baskets', 26, 18, ({ R, A, E, cast }) => {
    cast(2, 16, 20, 2.5);
    const basket = (cx, base, rx, hgt, fill) => {
      for (let j = 0; j < hgt; j++) { const w = Math.round(rx * (0.75 + 0.25 * (1 - j / hgt))); R(j % 2 ? '#c9a050' : '#a88438', cx - w, base - hgt + j, w * 2, 1); R(sh('#c9a050', 0.8), cx - w, base - hgt + j, 2, 1); R(sh('#c9a050', -1), cx + w - 2, base - hgt + j, 2, 1); }
      E(fill, cx, base - hgt, rx - 0.5, 2.2); E(sh(fill, 0.9), cx - 1.5, base - hgt - 0.6, rx * 0.4, 1); R(sh('#c9a050', 0.6), cx - rx, base - hgt, rx * 2, 1);
    };
    basket(8, 15, 6, 8, '#e8c860'); basket(19, 16, 5, 6, '#8a3a2a');
  });
  // a dry thorn bush
  tex(scene, 'c7_shrub', 20, 16, ({ R, E }) => {
    E('#1a0c2a', 12, 14, 8, 1.8, 0.2);
    for (let i = 0; i < 9; i++) { const a = -2.7 + i * 0.28, len = 6 + hash(i, 1, 9) * 5; for (let k = 2; k < len; k++) R(k < 4 ? '#6a5630' : '#8a7446', Math.round(10 + Math.cos(a) * k), Math.round(13 + Math.sin(a) * k), 1, 1); }
    for (let i = 0; i < 12; i++) { const x = 3 + hash(i, 2, 9) * 14, y = 3 + hash(i, 3, 9) * 7; R(i % 3 ? '#8a9a4a' : '#a8b45a', x, y, 2, 1); }
    R('#5a4626', 9, 12, 3, 2);
  }, { noLine: true });
  // a town well: a ring of clay, forked posts, a calabash on a rope
  tex(scene, 'c7_well', 34, 36, p => {
    const { R, A, E, cast } = p;
    cast(4, 33, 24, 3);
    E(sh(CLAY, -0.8), 17, 30, 12, 4); R(CLAY, 5, 22, 24, 8); E(CLAY_L, 17, 22, 12, 4); E('#1a1420', 17, 22, 9, 2.6); E('#2f5a7a', 17, 22.6, 6, 1.4); R('#8fd0ee', 14, 22, 3, 1);
    R(sh(CLAY, 0.6), 5, 22, 3, 8); R(sh(CLAY, -0.8), 24, 22, 5, 8); R(sh(CLAY, -1.3), 5, 29, 24, 1);
    for (let x = 9; x < 26; x += 5) R(sh(CLAY, -0.5), x, 25, 1, 4);
    for (const x of [4, 28]) { R(WOOD, x, 6, 2, 24); R(sh(WOOD, 0.9), x, 6, 1, 24); R(WOOD, x - 2, 4, 2, 3); R(WOOD, x + 2, 4, 2, 3); }
    R(WOOD, 3, 7, 28, 2); R(sh(WOOD, 0.9), 3, 7, 28, 1); A('#1a0c2a', 0.3, 5, 9, 24, 1);
    for (let y = 9; y < 16; y++) R('#c9b48a', 17, y, 1, 1);
    E('#c9a050', 17, 18, 3, 2.5); E(sh('#c9a050', 0.9), 16, 17, 1.2, 1); R('#3a2418', 15, 16, 5, 1);
  });
}

function paintSmall(scene) {
  const S = (key, w, h, fn, o) => tex(scene, key, w, h, fn, o);
  // the goal pointer: a gold arrowhead pointing right (rotated in play)
  S('c7_goal', 13, 11, ({ R }) => {
    R('#ffd75e', 0, 4, 7, 3);
    for (let c = 6; c <= 12; c++) { const h = 12 - c; R('#ffd75e', c, 5 - h, 1, 2 * h + 1); }
    R('#fff2b0', 1, 5, 9, 1);
  });
  // a tear in time
  [0, 1].forEach(f => S('c7_tear' + (f ? '2' : ''), 22, 30, ({ R, E }) => {
    E('#3a1a6a', 11, 15, 9, 14, 0.5);
    for (let j = 1; j < 29; j++) { const x = 11 + Math.round(Math.sin(j / 3 + f) * 3); R('#b06bff', x - 1, j, 3, 1); R('#ffffff', x, j, 1, 1); }
    for (let i = 0; i < 6; i++) R(i % 2 ? '#c9b8ff' : '#7df0ff', Math.floor(hash(i, f, 1) * 20), Math.floor(hash(i, 4, f) * 28), 1, 1);
  }, { noLine: true }));
  // the boss's bullets: sparks of sorcery and thrown spears
  S('c7_ash', 8, 8, ({ R, E }) => { E('#6a1a8a', 4, 4, 3.5, 3.5); E('#c060ff', 4, 4, 2.2, 2.2); R('#ffe8ff', 3, 3, 2, 2); }, { noLine: true });
  S('c7_spear', 14, 4, ({ R }) => { R('#8a5230', 0, 1, 10, 2); R(sh('#8a5230', 0.8), 0, 1, 10, 1); R('#c9d2dc', 10, 0, 4, 4); R('#ffffff', 11, 1, 2, 1); });
  // Sundiata's mare, for the griot's tale, from the side and at a gallop
  [0, 1].forEach(f => S('c7_mare' + (f ? '_w' : ''), 30, 22, ({ R, E }) => {
    const b = '#e8e0d0', d = sh(b, -0.9), m = '#5a4a3a';
    E('#1a0c2a', 15, 21, 10, 1.5, 0.25);
    if (f) { R(d, 5, 13, 2, 6); R(d, 8, 13, 5, 2); R(d, 19, 13, 2, 4); R(d, 21, 15, 5, 2); }
    else { R(d, 6, 13, 2, 7); R(d, 9, 13, 2, 7); R(d, 18, 13, 2, 7); R(d, 21, 13, 2, 7); }
    R(b, 5, 7, 18, 7); R(sh(b, 0.6), 5, 7, 18, 1); R(d, 5, 12, 18, 2);
    R(b, 21, 3, 4, 7); R(b, 23, 1, 6, 4); R(sh(b, 0.6), 23, 1, 6, 1); R('#1a1010', 26, 2, 1, 1); R(d, 28, 4, 1, 1);
    R(m, 20, 1, 3, 7); R(m, 2, 7, 3, 7); R(m, 1, 9, 2, 5);
    R('#b8312a', 10, 6, 8, 3); R('#e8b84a', 10, 8, 8, 1);
  }));
}

// ---------------------------------------------------------------- people

const INK = '#22202e', GOLD = '#e8b84a', IRON = '#5a5a62', INDIGO = '#2f3f7a', WHITE = '#f1ece0', OCHRE = '#c8782e';

// a mansa's cap: gold, rising in a dome, with a gold band and a red jewel
function mansaCap(P, E, o, back, k) {
  E(GOLD, 11.5, 5.5, 6, 5, false, 9); P(GOLD, 8, 1, 8, 6);
  P(sh(GOLD, 1), 9, 1, 2, 5, true); P(sh(GOLD, -1), 14, 2, 2, 5, true);
  P('#b8312a', 11, 3, 2, 2, true); P(WHITE, 6, 8, 12, 1, true);
  if (!back) { P(GOLD, 6, 9, 1, 3); P(GOLD, 17, 9, 1, 3); }
}
// a hunter's cap, pointed, with two flaps over the ears (as the griots tell)
function hunterCap(col) {
  return (P, E, o, back, k) => {
    E(col, 11.5, 6.5, 6, 4.5, false, 9); P(col, 10, 0, 4, 5); P(col, 11, -2, 2, 2);
    P(sh(col, 1), 10, 0, 1, 5, true); P(col, 6, 9, 2, 5); P(col, 16, 9, 2, 5);
    for (const x of [8, 11, 14]) P('#f1ece0', x, 4 + (x % 2), 1, 1, true);
  };
}
// a wrapped headcloth in a bright print, the way market women wore it
function wrap(col, dot = '#f4d03f') {
  return (P, E, o, back, k) => {
    E(col, 11.5, 5.5, 7, 5, false, 9); P(col, 9, 0, 6, 4);
    P(sh(col, 1), 9, 1, 2, 3, true); P(dot, 10, 2, 1, 1, true); P(dot, 13, 4, 1, 1, true); P(dot, 8, 6, 1, 1, true);
    P(col, 15, -1, 3, 2);
  };
}
// a Shona king's headdress of feathers
function feathers(P, E, o, back, k) {
  E('#1e1a24', 11.5, 7.5, 6, 4.5, false, 9);
  P('#e8dcc0', 6, 6, 12, 2, true);
  for (let i = 0; i < 6; i++) { const x = 7 + i * 2; P(i % 2 ? '#1e1a24' : '#f1ece0', x, 0 - (i % 3), 1, 6); }
  P('#b8312a', 11, 6, 2, 1, true);
}

const spear = (P, E, o, ra) => { P('#8a5230', 21, 2, 1, 26); P('#c9d2dc', 20, -1, 3, 3); P('#ffffff', 21, -1, 1, 2, true); };
const axe = (P, E, o, ra) => { P('#8a5230', 21, 6, 1, 20); P(IRON, 18, 5, 4, 4); P('#c9d2dc', 18, 5, 1, 4, true); };
const hoe = (P, E, o, ra) => { P('#8a5230', 21, 4, 1, 22); P(IRON, 18, 24, 5, 3); P('#c9d2dc', 18, 24, 5, 1, true); };
const kora = (P, E, o, ra) => { E('#b07a46', 2, 22, 3, 3.5); E(sh('#b07a46', 0.8), 1.5, 21, 1.2, 1.5, true); P('#6b4630', 1, 10, 1, 12); for (let j = 12; j < 20; j += 2) P('#f1ece0', 2, j, 1, 1, true); };
const gourd = (P, E) => { E('#c9a050', 1.5, 22, 2.5, 3); P('#8a6a3a', 1, 18, 1, 2); };
const salt = (P) => { P('#e8e4dc', 0, 19, 4, 6); P(sh('#e8e4dc', -0.8), 0, 24, 4, 1, true); };
const goldBag = (P, E) => { E('#c9a870', 1.5, 22, 2.5, 3); P('#8a6a3a', 1, 18, 2, 2); P('#ffd75e', 0, 23, 1, 1, true); };
const cloth = (P) => { P('#2f7ab8', 0, 18, 4, 7); P('#f4d03f', 0, 20, 4, 1, true); P('#f4d03f', 0, 23, 4, 1, true); };
const basket = (P, E) => { E('#c9a050', 1.5, 22, 3, 2.5); P('#8a6a3a', 0, 21, 4, 1, true); P('#e86a2a', 1, 20, 2, 1); };
const ivory = (P) => { for (let j = 0; j < 8; j++) P('#f1e6c8', 1 + Math.round(Math.sin(j / 3) * 1.5), 17 + j, 1, 1); };
const net = (P) => { P('#c9b48a', 0, 18, 4, 7); for (let j = 19; j < 25; j += 2) P('#8a7a5a', 0, j, 4, 1, true); };
const flywhisk = (P) => { P('#8a5230', 1, 16, 1, 6); P('#f1ece0', 0, 21, 3, 5); };
const stone = (P) => { P(GRANITE, 0, 20, 4, 4); P(sh(GRANITE, 0.8), 0, 20, 4, 1, true); };
const cane = (P) => { P('#8a5230', 21, 6, 1, 22); P(GOLD, 20, 5, 3, 2); };

export const CAST = {
  // Timbuktu, 1324
  c7_musa: { skin: 'dark', robe: '#f4f1e8', vest: GOLD, hat: mansaCap, beard: '#1e1a24', trim: GOLD, sash: '#b8312a', collar: GOLD, item: cane },
  c7_chamberlain: { skin: 'dark', robe: '#2f5a7a', hat: 'turban', hatCol: WHITE, moustache: '#1e1a24', collar: GOLD, item: 'staff' },
  c7_guard: { skin: 'dark', tunic: '#b8312a', legs: '#3a3a52', hat: 'turban', hatCol: '#3a3a52', item: spear, sash: GOLD, boots: '#3a2418' },
  c7_ishak: { skin: 'tan', robe: '#c8a878', hat: 'turban', hatCol: WHITE, beard: '#3a2a22', beard2: 1, item: 'scroll', sash: '#2f7a5a' },
  c7_librarian: { skin: 'dark', robe: WHITE, hat: 'cap', hatCol: WHITE, beard: '#d8d8d8', beard2: 1, item: 'book' },
  c7_jurist: { skin: 'dark', robe: INDIGO, hat: 'turban', hatCol: WHITE, beard: '#1e1a24', item: 'book', collar: WHITE },
  c7_juristold: { skin: 'dark', robe: INDIGO, hat: 'turban', hatCol: WHITE, beard: '#d8d8d8', item: 'book', collar: WHITE },
  c7_student: { skin: 'dark', robe: '#d8c8a0', hat: 'cap', hatCol: WHITE, item: 'scroll' },
  c7_bookseller: { skin: 'brown', robe: '#7a4a2a', hat: 'turban', hatCol: '#d8c8a0', moustache: '#1e1a24', item: 'book', sash: GOLD },
  c7_salt: { skin: 'tan', beard: '#1e1a24', robe: INDIGO, hat: 'turban', hatCol: INDIGO, item: salt, sash: '#d8c8a0' },
  c7_juula: { skin: 'dark', robe: '#3f8a5a', hat: 'cap', hatCol: '#e8dcc0', beard: '#1e1a24', item: goldBag, sash: GOLD },
  c7_marketwoman: { skin: 'dark', robe: '#d6432e', hat: wrap('#e8b84a', '#2f3f7a'), collar: '#f4d03f', item: cloth },
  c7_battuta: { skin: 'tan', robe: '#c9b48a', hat: 'turban', hatCol: WHITE, beard: '#3a2a22', beard2: 1, item: 'staff', sash: '#2f7a5a' },
  c7_porter: { skin: 'dark', tunic: '#c8a878', legs: '#6a5a4a', hat: 'band', hatCol: WHITE, item: salt },
  c7_townswoman: { skin: 'dark', robe: '#2f7ab8', hat: wrap('#f4d03f', '#b8312a'), item: basket },
  // the village
  c7_elder: { skin: 'dark', robe: OCHRE, hat: 'cap', hatCol: '#e8dcc0', beard: '#e8e8e8', beard2: 1, item: 'staff' },
  c7_rival: { skin: 'dark', tunic: '#b8312a', legs: '#6a5a4a', hat: 'band', hatCol: '#e8b84a', item: hoe },
  c7_farmer: { skin: 'dark', tunic: '#8a7a52', legs: '#5a4630', hat: hunterCap('#c8a256'), item: hoe },
  c7_griot: { skin: 'dark', robe: '#7a3f8a', hat: 'cap', hatCol: '#e8b84a', beard: '#1e1a24', item: kora, collar: GOLD },
  c7_kid: { skin: 'dark', tunic: '#e8b84a', legs: '#6a5a4a', hat: 'bald' },
  c7_kid2: { skin: 'dark', robe: '#2fa66a', hat: wrap('#d6432e') },
  c7_smith: { skin: 'dark', tunic: '#4a3a30', legs: '#3a3030', hat: 'cap', hatCol: '#3a3030', moustache: '#1e1a24', item: 'hammer' },
  c7_hunter: { skin: 'dark', tunic: '#a8906a', legs: '#6a5a3a', hat: hunterCap('#8a6a3a'), item: 'bow' },
  c7_oldhunter: { skin: 'dark', tunic: '#a8906a', legs: '#6a5a3a', hat: hunterCap('#8a6a3a'), beard: '#c8c8c8', item: 'bow' },
  c7_mother: { skin: 'dark', robe: '#e86a2a', hat: wrap('#2f3f7a', '#f4f1e8'), item: gourd },
  c7_villager: { skin: 'dark', tunic: '#c8a878', legs: '#5a4630', hat: 'band', hatCol: '#b8312a', item: hoe },
  c7_worker: { skin: 'dark', tunic: '#6a8a5a', legs: '#5a4630', hat: 'band', hatCol: '#f4f1e8', item: hoe },
  // Kilwa and the coast
  c7_chinese: { skin: 'fair', robe: '#b8312a', hat: 'cap', hatCol: INK, moustache: '#1e1a24', collar: GOLD, item: 'scroll' },
  c7_swahili: { skin: 'brown', robe: WHITE, hat: 'cap', hatCol: '#e8dcc0', beard: '#1e1a24', item: 'scroll' },
  c7_sultan: { skin: 'brown', robe: '#2f5a7a', vest: GOLD, hat: 'turban', hatCol: GOLD, beard: '#1e1a24', beard2: 1, trim: GOLD, sash: '#b8312a' },
  c7_imam: { skin: 'brown', robe: WHITE, hat: 'turban', hatCol: WHITE, beard: '#d8d8d8', beard2: 1, item: 'book' },
  c7_teacher: { skin: 'brown', robe: '#5a7a4a', hat: wrap('#5a7a4a', '#f4f1e8'), item: 'book' },
  c7_swmother: { skin: 'brown', robe: '#7a3f8a', hat: wrap('#2fa66a', '#f4f1e8'), collar: GOLD, item: basket },
  c7_fisher: { skin: 'dark', tunic: '#3f6fa8', legs: '#c9b48a', hat: 'band', hatCol: WHITE, item: net },
  c7_sailor: { skin: 'brown', tunic: WHITE, legs: '#3a5a8a', hat: 'turban', hatCol: '#3f6fa8', moustache: '#1e1a24' },
  c7_porter2: { skin: 'dark', tunic: '#c8a878', legs: '#6a5a4a', hat: 'band', hatCol: '#d6432e', item: ivory },
  c7_swahili2: { skin: 'brown', robe: '#d8c8a0', hat: 'cap', hatCol: WHITE, item: basket },
  // Great Zimbabwe
  c7_shona: { skin: 'dark', robe: '#8a5a36', hat: 'cap', hatCol: '#e8dcc0', beard: '#e8e8e8', item: 'staff', collar: '#b8312a' },
  c7_mason: { skin: 'dark', tunic: '#8a7a62', legs: '#5a4630', hat: 'band', hatCol: '#5a4a3a', item: stone },
  c7_medium: { skin: 'dark', robe: WHITE, hat: wrap(WHITE, '#b8312a'), collar: '#b8312a', item: flywhisk },
  c7_mutapa: { skin: 'dark', robe: '#b8312a', vest: '#e8dcc0', hat: feathers, beard: '#1e1a24', trim: GOLD, collar: GOLD, item: 'staff' },
  c7_zguard: { skin: 'dark', tunic: '#a8703e', legs: '#5a4630', hat: feathers, item: spear },
  c7_trader: { skin: 'brown', robe: '#c9b48a', hat: 'turban', hatCol: '#3f6fa8', beard: '#1e1a24', item: goldBag, sash: '#3f6fa8' },
  c7_herder: { skin: 'dark', tunic: '#8a6a4a', legs: '#5a4630', hat: 'bald', item: 'staff' },
  c7_herderwife: { skin: 'dark', robe: '#b8582a', hat: 'bald', collar: '#f4d03f', sash: '#2f7ab8' },
  // the griot's tale, and after
  c7_sundiata: { skin: 'dark', robe: '#f4f1e8', armor: true, hat: hunterCap('#e8b84a'), moustache: '#1e1a24', item: 'bow', sash: '#b8312a', trim: GOLD },
  c7_fakoli: { skin: 'dark', tunic: '#6a3a2a', legs: '#3a3a52', hat: hunterCap('#5a4a3a'), beard: '#1e1a24', item: axe },
  c7_sumaworo_p: { skin: 'dark', robe: '#3a1a4a', hat: 'hood', hatCol: '#2a1030', beard: '#1e1a24', beard2: 1, collar: '#c060ff', trim: '#c060ff', item: 'staff' },
  c7_songhay: { skin: 'dark', tunic: INDIGO, armor: true, legs: '#3a3a52', hat: 'turban', hatCol: WHITE, moustache: '#1e1a24', item: 'sword', sash: GOLD }
};

// ---------------------------------------------------------------- the boss

function paintBoss(scene) {
  // Sumaworo, king of the Sosos, sorcerer of the epics: a huge hooded figure
  // in a dark robe hung with charms, purple sorcery in both hands.
  tex(scene, 'c7_sumaworo', 64, 64, ({ R, E, A }) => {
    E('#1a0c2a', 32, 61, 26, 3, 0.35);
    E('#6a1a8a', 32, 34, 30, 28, 0.18);
    const robe = '#3a1a4a';
    for (let y = 26; y < 60; y++) { const hw = Math.round(12 + (y - 26) * 0.45); R(robe, 32 - hw, y, hw * 2, 1); R(sh(robe, 0.8), 32 - hw, y, 3, 1); R(sh(robe, -1), 32 + hw - 5, y, 5, 1); }
    R('#c060ff', 30, 30, 4, 28); R(sh('#c060ff', -0.8), 33, 30, 1, 28);
    for (const [x, y] of [[20, 36], [42, 38], [24, 48], [40, 50], [16, 54], [46, 56]]) { R('#e8dcc0', x, y, 2, 3); R('#8a6a3a', x, y - 1, 2, 1); }   // charms
    R(robe, 4, 30, 12, 8); R(robe, 48, 30, 12, 8); R(sh(robe, 0.8), 4, 30, 12, 1);
    R('#5a3a2a', 2, 34, 5, 5); R('#5a3a2a', 57, 34, 5, 5);
    E('#c060ff', 4, 30, 5, 5); E('#ffe8ff', 4, 30, 2, 2); E('#c060ff', 60, 30, 5, 5); E('#ffe8ff', 60, 30, 2, 2);
    // the hood and the face in shadow
    E('#2a1030', 32, 16, 13, 14); R(sh('#2a1030', 0.8), 20, 10, 3, 14); R('#2a1030', 18, 18, 28, 12);
    E('#3a2418', 32, 20, 8, 8); A('#000000', 0.35, 24, 12, 16, 6);
    R('#ff60ff', 27, 19, 3, 2); R('#ff60ff', 35, 19, 3, 2); R('#ffffff', 28, 19, 1, 1); R('#ffffff', 36, 19, 1, 1);
    R('#1e1a24', 26, 25, 12, 4); R('#1e1a24', 28, 29, 8, 6);
    R('#e8dcc0', 30, 2, 4, 4); R('#e8dcc0', 26, 4, 2, 3); R('#e8dcc0', 36, 4, 2, 3);   // horns of bone on the hood
  });
}

export function paintArt(scene) {
  paintMali(scene);
  paintStreet(scene);
  paintVillage(scene);
  paintKilwa(scene);
  paintZimbabwe(scene);
  paintSmall(scene);
  paintBoss(scene);
  paintPeople(scene, CAST);
}

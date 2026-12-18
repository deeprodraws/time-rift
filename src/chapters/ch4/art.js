// Chapter 4 art: every building, prop and person in East Asia in the Era of
// Warlords, painted in code at boot (no image files to load).
//
// Light comes from the top left. Every building gets a soft cast shadow on the
// ground to its lower right, a lit roof slope and a dark one, shadow under the
// eaves, and some texture (tiles, planks, bricks, thatch). A dark outline goes
// round the solid parts the way it does on the people.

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

// ---------------------------------------------------------------- China

const YUAN_GOLD = '#d9a43a', RED = '#b8312a', MARBLE = '#e8e2d4', GREY_TILE = '#5a6070', GREEN_TILE = '#3f8a6a', BLUE_TILE = '#3f6aa8';

function chineseHall(p, o) {
  const { R, A, wall, pillar, lattice, door, roof, cast, block, steps } = p;
  const { w, h } = p;
  const baseH = o.baseH ?? 8, bodyH = o.bodyH ?? 18, roofH = o.roofH ?? 16;
  const bx = o.inset ?? 8, bw = w - bx * 2;
  cast(bx, h - 4, bw + 4, 6);
  // terrace
  block(o.base || MARBLE, bx - 2, h - baseH, bw + 4, baseH - 1);
  for (let i = bx; i < bx + bw; i += 6) R(sh(o.base || MARBLE, -0.5), i, h - baseH + 3, 1, baseH - 5);
  if (o.steps !== false) steps(o.base || MARBLE, Math.floor(w / 2) - 6, h - 6, 12, 3);
  // walls and pillars
  const wy = h - baseH - bodyH;
  wall(o.wallCol || '#c0463a', bx + 2, wy, bw - 4, bodyH, 4);
  const n = o.bays || 5, step = (bw - 4) / n;
  for (let i = 0; i <= n; i++) pillar(o.pillar || RED, bx + 2 + Math.round(i * step) - 1, wy, bodyH);
  for (let i = 0; i < n; i++) {
    const cx = bx + 2 + Math.round(i * step), ww = Math.round(step) - 4;
    if (i === Math.floor(n / 2)) door(cx + 2, wy + 6, ww, bodyH - 6, o.doorCol || '#7a2a1e', o.open);
    else lattice(cx + 2, wy + 6, ww, Math.min(10, bodyH - 8));
  }
  // painted brackets under the eaves
  for (let i = bx + 1; i < bx + bw - 1; i += 3) { R('#2f7a6a', i, wy, 2, 2); R('#3f6aa8', i, wy + 2, 1, 1); }
  roof(o.roof || YUAN_GOLD, bx - 6, wy - roofH + 1, bw + 12, roofH, { gold: o.gold, orn: o.orn, lift: o.lift });
  if (o.upper) {
    const uw = Math.round(bw * 0.6), ux = Math.floor((w - uw) / 2), uy = wy - roofH - 9;
    wall(o.wallCol || '#c0463a', ux, uy, uw, 10, 3);
    for (let i = ux; i <= ux + uw; i += 6) pillar(o.pillar || RED, Math.min(i, ux + uw - 2), uy, 10, 2);
    lattice(ux + Math.floor(uw / 2) - 5, uy + 3, 10, 6);
    roof(o.roof || YUAN_GOLD, ux - 6, uy - o.upper + 1, uw + 12, o.upper, { gold: o.gold, orn: o.orn, lift: 3 });
  }
  return wy;
}

function paintChina(scene) {
  // Kubilai's palace in Dadu: Chinese style, golden roofs, a marble terrace.
  tex(scene, 'c4_palace', 176, 132, p => {
    chineseHall(p, { baseH: 14, bodyH: 26, roofH: 20, inset: 14, bays: 7, gold: true, orn: '#3fae8a', upper: 16 });
    // dragon banners either side of the stairs
    const { R } = p;
    [[70, '#2f7a6a'], [104, '#2f7a6a']].forEach(([x, c]) => { R('#6b4630', x, 88, 1, 30); R(c, x + 1, 89, 5, 12); R('#e8b84a', x + 2, 92, 3, 1); R('#e8b84a', x + 2, 96, 3, 1); });
  });
  // a Mongol felt tent, pitched in the imperial city
  tex(scene, 'c4_ger', 48, 40, p => {
    const { R, A, E, cast } = p;
    cast(4, 36, 40, 5);
    const felt = '#ece4d2';
    R(felt, 5, 18, 38, 18); R(sh(felt, 0.8), 5, 18, 4, 18); R(sh(felt, -0.6), 34, 18, 9, 18); R(sh(felt, -1.2), 41, 18, 2, 18);
    for (let j = 0; j < 13; j++) {   // the domed roof, narrow at the top
      const half = Math.round(5 + j * 1.15), y = 5 + j;
      R(sh(felt, 0.2), 24 - half, y, half * 2, 1);
      R(sh(felt, 0.9), 24 - half, y, Math.max(2, Math.round(half * 0.7)), 1);
      R(sh(felt, -0.8), 24 + half - Math.max(2, Math.round(half * 0.45)), y, Math.max(2, Math.round(half * 0.45)), 1);
      if (j % 4 === 3) for (let i = 24 - half + 2; i < 24 + half - 1; i += 3) R(sh(felt, -0.5), i, y, 1, 1);   // the felt ties
    }
    A('#1a0c2a', 0.25, 5, 18, 38, 2);
    R('#8a5230', 19, 4, 10, 2); A('#c9c0d0', 0.6, 22, 0, 3, 4);                     // the smoke hole and a wisp
    R('#b8312a', 5, 22, 38, 2); R('#e8b84a', 5, 22, 38, 1);                          // a woven band
    R('#6b4630', 5, 28, 38, 1);
    R('#d6782e', 20, 24, 9, 12); R(sh('#d6782e', 0.8), 20, 24, 2, 12); R('#e8b84a', 21, 26, 7, 1); R('#e8b84a', 21, 30, 7, 1); R(sh('#d6782e', -1.4), 24, 24, 1, 12);
    E('#3a2a22', 24, 37, 3, 1, 0.5);
  });
  // the ancestor temple Kubilai built for Chinese rituals
  tex(scene, 'c4_temple', 120, 88, p => {
    chineseHall(p, { baseH: 10, bodyH: 22, roofH: 18, inset: 12, bays: 5, roof: GREEN_TILE, orn: '#e8b84a', upper: 13 });
    const { R, A } = p;
    R('#8a94a0', 50, 77, 4, 8); R('#8a94a0', 66, 77, 4, 8); A('#ffd58a', 0.6, 51, 76, 2, 2); A('#ffd58a', 0.6, 67, 76, 2, 2);    // incense burners
  });
  tex(scene, 'c4_lantern', 14, 32, p => {
    const { R, lamp, cast } = p;
    cast(3, 30, 8, 2);
    R('#5a4630', 6, 8, 2, 24); R(sh('#5a4630', 0.8), 6, 8, 1, 24);
    R('#3a2a22', 2, 6, 10, 2); lamp(7, 12);
    R('#3a3028', 4, 29, 6, 3);
  });
  // a gatehouse on a city wall: piers of brick, an open arch, a little pavilion on top
  tex(scene, 'c4_gatehouse', 64, 68, p => {
    const { R, A, bricks, wall, pillar, roof } = p;
    bricks('#8a7a6a', 0, 30, 18, 38); bricks('#8a7a6a', 46, 30, 18, 38);
    bricks('#8a7a6a', 0, 28, 64, 10);
    R('#6a5a4a', 18, 37, 28, 2);
    A('#1a0c2a', 0.25, 18, 39, 28, 4);
    wall('#c0463a', 10, 16, 44, 12, 3); pillar(RED, 10, 16, 12); pillar(RED, 26, 16, 12, 2); pillar(RED, 36, 16, 12, 2); pillar(RED, 51, 16, 12);
    roof(GREY_TILE, 4, 4, 56, 12, { orn: '#c9b48a' });
    R('#e8b84a', 28, 20, 8, 5); R('#2a2030', 29, 21, 6, 1); R('#2a2030', 29, 23, 6, 1);    // name board
  });
  // the observatory: a brick platform with Persian instruments on top
  tex(scene, 'c4_observatory', 84, 84, p => {
    const { R, A, E, bricks, cast, steps } = p;
    cast(6, 80, 72, 6);
    bricks('#9a8670', 10, 40, 64, 42);
    for (let j = 0; j < 4; j++) R(sh('#9a8670', -0.6), 10 + j * 2, 40 + j * 10, 64 - j * 4, 1);
    steps('#b8a68a', 30, 76, 20, 3);
    R('#5a4630', 12, 38, 60, 3);
    // armillary sphere
    const bronze = '#c08a3a';
    for (let a = 0; a < 6.28; a += 0.04) {
      R(sh(bronze, Math.cos(a) > 0 ? -0.6 : 0.5), 42 + Math.cos(a) * 15, 20 + Math.sin(a) * 15);
      R(sh(bronze, Math.sin(a) > 0 ? -0.8 : 0.3), 42 + Math.cos(a) * 15, 20 + Math.sin(a) * 5);
      R(bronze, 42 + Math.cos(a) * 5, 20 + Math.sin(a) * 15);
    }
    R(bronze, 41, 4, 2, 32); R('#5a4630', 34, 34, 16, 4); R(sh('#5a4630', 0.6), 34, 34, 16, 1);
    // a sighting tube on the corner
    R('#7a6a5a', 18, 26, 3, 12); R('#c08a3a', 14, 22, 12, 3); A('#ffffff', 0.5, 15, 22, 4, 1);
    E('#7df0ff', 42, 20, 2, 2, 0.4);
  });
  tex(scene, 'c4_hospital', 84, 60, p => {
    chineseHall(p, { baseH: 6, bodyH: 20, roofH: 14, inset: 8, bays: 4, roof: BLUE_TILE, wallCol: '#e4dccb', pillar: '#8a5230' });
    const { R } = p; R('#2f7a6a', 30, 28, 24, 6); R('#f4ead0', 33, 30, 18, 2);    // a green sign board
    R('#c9b48a', 4, 50, 6, 6); R('#3f8a4a', 4, 47, 6, 4);                          // herbs drying in a basket
  });
  // the censors bureau: dark and severe
  tex(scene, 'c4_office', 84, 60, p => {
    chineseHall(p, { baseH: 6, bodyH: 20, roofH: 14, inset: 8, bays: 4, roof: '#3a3a4a', wallCol: '#7a2a2a', orn: '#8a8a9a' });
    const { R, E } = p;
    E('#f4ead0', 42, 32, 4, 4); R('#1a1020', 39, 32, 6, 1); R('#1a1020', 42, 29, 1, 6);    // a watching eye on the door seal
  });
  const examHall = open => p => {
    chineseHall(p, { baseH: 8, bodyH: 20, roofH: 14, inset: 8, bays: 6, roof: GREY_TILE, open, orn: '#c9b48a' });
    const { R, A } = p;
    if (!open) {   // planks nailed across the door and a paper seal
      R('#8a5230', 50, 37, 20, 2); R('#8a5230', 50, 44, 20, 2); R(sh('#8a5230', 0.8), 50, 37, 20, 1);
      R('#f4ead0', 57, 39, 6, 8); R('#b8312a', 58, 41, 4, 3);
    } else {
      A('#ffd58a', 0.5, 52, 36, 16, 18); R('#e8b84a', 46, 30, 28, 4);
    }
  };
  tex(scene, 'c4_examhall', 120, 60, examHall(false));
  tex(scene, 'c4_examhall_open', 120, 60, examHall(true));
  tex(scene, 'c4_house', 52, 48, p => {
    const { R, wall, roof, lattice, door, cast } = p;
    cast(6, 46, 40, 4);
    wall('#d8cbb0', 8, 26, 36, 20, 4);
    R(sh('#d8cbb0', -1), 8, 43, 36, 3);
    lattice(12, 31, 8, 7); door(28, 31, 9, 15, '#6b3a26');
    roof(GREY_TILE, 3, 12, 46, 15, { lift: 2 });
  });
  // the stage of the theater
  tex(scene, 'c4_stage', 120, 76, p => {
    const { R, A, planks, pillar, roof, cast } = p;
    cast(8, 72, 104, 6);
    planks('#8a5230', 8, 52, 104, 22, false);
    R(sh('#8a5230', 1), 8, 52, 104, 2);
    R('#5a2a3a', 14, 28, 92, 24); for (let i = 14; i < 106; i += 4) R(sh('#5a2a3a', 0.6), i, 28, 1, 24);   // the back curtain
    R('#b8312a', 14, 28, 92, 5); for (let i = 14; i < 106; i += 6) R('#e8b84a', i, 32, 3, 2);            // a pelmet with tassels
    pillar(RED, 10, 24, 30); pillar(RED, 107, 24, 30);
    roof('#c0463a', 2, 10, 116, 16, { orn: '#e8b84a', gold: true });
    [[20, '#3f86b5'], [96, '#2fa66a']].forEach(([x, c]) => { R(c, x, 34, 6, 16); R(sh(c, 1), x, 34, 1, 16); R('#e8b84a', x + 1, 38, 4, 1); });
    A('#ffd58a', 0.2, 20, 40, 80, 12);
  });
  // a Chinese granary for famine relief, raised against damp and rats
  tex(scene, 'c4_granary', 84, 84, p => {
    const { R, wall, roof, cast, door, planks } = p;
    cast(8, 80, 70, 6);
    for (const x of [14, 34, 54, 68]) { R('#6b4630', x, 62, 4, 18); R(sh('#6b4630', 0.8), x, 62, 1, 18); R('#8a94a0', x - 1, 62, 6, 2); }
    planks('#a07850', 10, 34, 64, 28);
    R(sh('#a07850', -1.2), 10, 58, 64, 4);
    door(36, 42, 12, 16, '#6b3a26');
    roof(GREY_TILE, 4, 16, 76, 19, { lift: 3 });
    for (let i = 0; i < 3; i++) R('#e8c86a', 20 + i * 6, 74 - i * 2, 5, 4);   // spilled grain
  });
  tex(scene, 'c4_school', 84, 56, p => {
    const { R, A, pillar, roof, cast, planks } = p;
    cast(6, 52, 72, 5);
    planks('#a07850', 8, 44, 68, 10, false);
    for (const x of [10, 30, 50, 70]) pillar(RED, x, 26, 18);
    for (const x of [16, 36, 56]) { R('#6b4630', x, 38, 12, 3); R('#f4ead0', x + 2, 36, 8, 2); R('#22202e', x + 4, 36, 1, 2); }   // desks with paper and ink
    roof(GREY_TILE, 2, 12, 80, 15, { orn: '#c9b48a' });
    A('#ffd58a', 0.15, 12, 28, 60, 16);
  });
  tex(scene, 'c4_farmhouse', 52, 48, p => {
    const { R, wall, thatch, door, cast } = p;
    cast(6, 46, 40, 4);
    wall('#b89a72', 8, 24, 36, 22, 4);
    R('#5a4630', 12, 30, 6, 6); R('#2a1c18', 13, 31, 4, 4);
    door(28, 30, 9, 16, '#6b4630');
    thatch('#c9a860', 3, 6, 46, 20);
    R('#e8c86a', 40, 38, 6, 8); R(sh('#e8c86a', -1), 44, 38, 2, 8);      // a sheaf against the wall
  });
  tex(scene, 'c4_storehut', 52, 48, p => {
    const { R, wall, thatch, door, cast } = p;
    cast(6, 46, 40, 4);
    wall('#a8906a', 10, 24, 32, 22, 4);
    door(20, 30, 12, 16, '#5a4630', true);
    thatch('#b89a52', 5, 8, 42, 18);
  });
  // a corrupt official's storehouse, fat with rice taken in taxes
  tex(scene, 'c4_storehouse', 84, 72, p => {
    const { R, wall, roof, door, cast } = p;
    cast(8, 70, 70, 5);
    wall('#cfc2a6', 8, 30, 68, 40, 5);
    R('#5a4630', 8, 66, 68, 4);
    door(34, 44, 16, 26, '#6b2a20');
    R('#8a94a0', 41, 54, 2, 4); R('#c9b48a', 39, 53, 6, 1);              // a big lock
    roof('#7a3a2a', 2, 14, 80, 17, { lift: 3 });
    const sack = (x, y) => { R('#d8c8a0', x, y, 8, 7); R(sh('#d8c8a0', 0.8), x, y, 2, 6); R(sh('#d8c8a0', -1), x + 6, y + 1, 2, 6); R('#8a6a3a', x + 3, y - 1, 2, 2); };
    sack(10, 60); sack(17, 61); sack(13, 54); sack(62, 60); sack(69, 61); sack(66, 54);
  });
  // a small shrine of the White Lotus
  tex(scene, 'c4_lotus', 22, 30, p => {
    const { R, E, A, cast, block } = p;
    cast(2, 28, 18, 3);
    block('#8a8478', 3, 18, 16, 10);
    E('#f4f1e8', 11, 13, 6, 4); E('#f4c4d8', 11, 12, 4, 4); E('#ffffff', 9, 11, 2, 2);
    R('#f4f1e8', 4, 12, 3, 2); R('#f4f1e8', 15, 12, 3, 2);
    R('#e8b84a', 5, 20, 1, 4); R('#e8b84a', 16, 20, 1, 4); A('#ffd58a', 0.8, 5, 18, 1, 2); A('#ffd58a', 0.8, 16, 18, 1, 2);
  });
  // the Buddhist monastery where young Zhu sweeps the floors
  tex(scene, 'c4_monastery', 120, 100, p => {
    chineseHall(p, { baseH: 10, bodyH: 24, roofH: 18, inset: 14, bays: 5, roof: '#8a5a3a', wallCol: '#d8a040', pillar: '#8a3a2a', orn: '#e8b84a', upper: 14 });
    const { R } = p;
    R('#6b4630', 4, 60, 2, 30); R('#6b4630', 14, 60, 2, 30); R('#6b4630', 3, 58, 14, 3); R('#c08a3a', 6, 64, 8, 10); R(sh('#c08a3a', 0.8), 6, 64, 2, 10);   // the bell
  });
  // a board with a Mongol name on it
  tex(scene, 'c4_board', 20, 30, p => {
    const { R, planks, cast } = p;
    cast(2, 29, 16, 2);
    R('#5a4630', 9, 14, 2, 16);
    planks('#c9a870', 2, 2, 16, 14, false);
    for (let i = 0; i < 3; i++) { R('#22202e', 5 + i * 4, 4, 1, 10); R('#22202e', 6 + i * 4, 6, 1, 1); R('#22202e', 4 + i * 4, 9, 1, 1); R('#22202e', 6 + i * 4, 12, 1, 1); }
  });
  // weeds and brambles on land nobody farms
  tex(scene, 'c4_brush', 22, 18, p => {
    const { R, cast } = p;
    cast(2, 16, 18, 2);
    for (let i = 0; i < 26; i++) {
      const x = 2 + Math.floor(hash(i, 1, 3) * 18), h = 4 + Math.floor(hash(i, 2, 3) * 10);
      R(i % 3 ? '#5a7a3a' : '#7a8a3a', x, 16 - h, 1, h); if (i % 4 === 0) R('#a85a3a', x, 16 - h, 1, 1);
    }
    R('#3a5a2a', 3, 13, 16, 3);
  });
}

// ---------------------------------------------------------------- Japan

function paintJapan(scene) {
  const BARK = '#5a3a2a', WOOD = '#9a6a42', PLASTER = '#ece6d8';
  tex(scene, 'c4_palisade', 16, 30, p => {
    const { R, A } = p;
    R('#6a5236', 0, 22, 16, 8); R(sh('#6a5236', 0.7), 0, 22, 16, 1); A('#1a0c2a', 0.3, 0, 28, 16, 2);    // the earth bank
    for (let i = 0; i < 4; i++) {
      const x = i * 4, h = 18 + (i % 2) * 3;
      R(WOOD, x, 26 - h, 3, h); R(sh(WOOD, 0.8), x, 26 - h, 1, h); R(sh(WOOD, -1), x + 2, 26 - h, 1, h);
      R(sh(WOOD, 0.4), x + 1, 25 - h, 1, 1);
    }
    R('#5a4a3a', 0, 12, 16, 1);   // a binding rope
  });
  tex(scene, 'c4_palisade_s', 16, 30, p => {
    const { R } = p;
    R('#6a5236', 2, 20, 12, 10);
    for (let j = 0; j < 4; j++) { R(WOOD, 5, 4 + j * 5, 6, 4); R(sh(WOOD, 0.8), 5, 4 + j * 5, 6, 1); R(sh(WOOD, -1), 10, 4 + j * 5, 1, 4); }
    R(sh(WOOD, 0.3), 6, 2, 4, 2);
  });
  tex(scene, 'c4_gate_jp', 64, 50, p => {
    const { R, A, planks } = p;
    for (const x of [6, 54]) { R(BARK, x, 14, 5, 36); R(sh(BARK, 0.8), x, 14, 1, 36); }
    planks(WOOD, 2, 10, 60, 6, false);
    for (let j = 0; j < 6; j++) { const w = 64 - j * 2; R(j < 2 ? '#6a4a3a' : '#4a3226', (64 - w) / 2, 4 + j, w, 1); }
    R('#3a2a22', 0, 9, 64, 1);
    A('#1a0c2a', 0.3, 6, 16, 52, 3);
  });
  // the lord's hall, the heart of the fort
  tex(scene, 'c4_hall_jp', 120, 92, p => {
    const { R, A, planks, wall, cast } = p;
    cast(8, 88, 104, 6);
    planks(WOOD, 6, 74, 108, 12, false); R(sh(WOOD, 1), 6, 74, 108, 1);       // the veranda
    for (let x = 12; x < 112; x += 14) { R('#3a2a22', x, 86, 3, 4); }
    wall(PLASTER, 14, 46, 92, 28, 5);
    for (let x = 14; x <= 104; x += 15) { R(BARK, x, 46, 3, 28); R(sh(BARK, 0.6), x, 46, 1, 28); }
    for (let x = 18; x < 100; x += 15) { R('#f2e8cc', x, 54, 10, 18); for (let j = 56; j < 72; j += 4) R('#c9b48a', x, j, 10, 1); R('#c9b48a', x + 5, 54, 1, 18); }  // sliding doors
    // a big steep roof of cypress bark
    for (let j = 0; j < 36; j++) {
      const t = j / 35, inset = Math.round((1 - t) * 36), x0 = 2 + inset, x1 = 118 - inset;
      const c = t < 0.3 ? '#7a5a42' : t < 0.75 ? '#5a3e2e' : '#3e2a22';
      R(c, x0, 10 + j, x1 - x0, 1);
      for (let i = x0; i < x1; i += 2) if (hash(i, j, 4) < 0.25) R(sh(c, -0.6), i, 10 + j, 1, 1);
      R(sh(c, 0.8), x0, 10 + j, 2, 1);
    }
    R('#2a1c18', 30, 6, 60, 5); R('#5a4a3a', 30, 6, 60, 1);
    for (const x of [34, 46, 58, 70, 82]) { R('#2a1c18', x, 2, 3, 5); }       // ridge logs
    A('#1a0c2a', 0.4, 14, 46, 92, 4);
    R('#e8b84a', 54, 30, 12, 8); R('#b0303a', 57, 32, 6, 4);                  // the house crest
  });
  tex(scene, 'c4_kura', 52, 56, p => {
    const { R, wall, cast, door } = p;
    cast(6, 54, 42, 4);
    wall(PLASTER, 8, 22, 36, 32, 4);
    R('#2a2a34', 8, 42, 36, 12); for (let x = 9; x < 44; x += 4) for (let y = 43; y < 54; y += 4) R('#5a5a6a', x, y, 2, 1);   // the black tiled skirt
    door(20, 30, 12, 18, '#4a3a2a');
    for (let j = 0; j < 14; j++) { const w = 48 - Math.max(0, 9 - j) * 3; R(j < 4 ? '#6a6a7a' : '#4a4a5a', (52 - w) / 2, 8 + j, w, 1); }
    R('#2a2a34', 4, 21, 44, 1);
  });
  tex(scene, 'c4_forge', 52, 50, p => {
    const { R, A, E, planks, cast, bricks } = p;
    cast(6, 48, 42, 4);
    for (const x of [6, 42]) { R(BARK, x, 20, 4, 28); R(sh(BARK, 0.8), x, 20, 1, 28); }
    bricks('#7a5a4a', 16, 30, 20, 18);
    R('#1a1020', 20, 36, 12, 8); E('#ff8a2a', 26, 41, 5, 3); E('#ffe08a', 26, 42, 3, 2);   // the furnace mouth
    A('#ff8a2a', 0.25, 10, 30, 32, 18);
    R('#3a3a44', 34, 40, 8, 4); R('#8a94a0', 35, 39, 6, 1);                                // an anvil
    planks('#5a3e2e', 2, 10, 48, 11, false);
    R('#3a2a22', 2, 20, 48, 1);
    R('#5a5050', 24, 0, 5, 12); A('#c9c0d0', 0.4, 22, 0, 8, 4);
  });
  tex(scene, 'c4_stable', 52, 46, p => {
    const { R, A, planks, cast, E } = p;
    cast(6, 44, 42, 4);
    planks(WOOD, 6, 20, 40, 24);
    R('#2a1c18', 12, 26, 12, 12); R('#2a1c18', 28, 26, 12, 12);
    E('#6a3a2a', 18, 30, 3, 4); R('#6a3a2a', 17, 28, 3, 9); R('#1a0c10', 18, 29, 1, 1);    // a horse looks out
    R('#d8c060', 30, 34, 8, 4);                                                           // hay in the next stall
    for (let j = 0; j < 12; j++) { const w = 48 - Math.max(0, 7 - j) * 4; R(j < 4 ? '#6a4a3a' : '#4a3226', (52 - w) / 2, 8 + j, w, 1); }
    A('#1a0c2a', 0.3, 6, 20, 40, 3);
  });
  tex(scene, 'c4_armory', 52, 50, p => {
    const { R, A, planks, cast } = p;
    cast(6, 48, 42, 4);
    planks('#7a5a3a', 6, 22, 40, 26);
    for (let x = 12; x < 42; x += 5) { R('#3a2a22', x, 26, 1, 18); R('#b5c7d8', x - 1, 24, 3, 3); }   // spears in a rack
    R('#5a3a2a', 10, 40, 32, 2);
    for (let j = 0; j < 14; j++) { const w = 50 - Math.max(0, 9 - j) * 4; R(j < 4 ? '#5a5a6a' : '#3a3a4a', (52 - w) / 2, 8 + j, w, 1); }
    A('#1a0c2a', 0.35, 6, 22, 40, 3);
  });
  tex(scene, 'c4_well', 20, 28, p => {
    const { R, E, cast, block } = p;
    cast(2, 26, 16, 2);
    block('#8a8478', 2, 16, 16, 10); R('#1a2a3a', 4, 16, 12, 2);
    R(BARK, 3, 2, 2, 16); R(BARK, 15, 2, 2, 16); R('#4a3226', 1, 1, 18, 2);
    R('#c9b48a', 9, 3, 1, 10); R('#6b4630', 7, 12, 5, 4);
    E('#3a6a8a', 10, 17, 5, 1, 0.6);
  });
}

// ---------------------------------------------------------------- Vietnam

function paintVietnam(scene) {
  // The Tran capital, built to look like a Chinese palace. Empty: everyone has gone.
  tex(scene, 'c4_tranpalace', 168, 116, p => {
    chineseHall(p, { baseH: 12, bodyH: 26, roofH: 20, inset: 14, bays: 7, roof: '#7a3a3a', wallCol: '#c89a4a', pillar: '#8a2a2a', orn: '#e8b84a', upper: 15, open: true });
    const { R } = p;
    for (let i = 0; i < 18; i++) R(i % 2 ? '#3f7a3a' : '#5a9a4a', 18 + Math.floor(hash(i, 2, 8) * 130), 70 + Math.floor(hash(i, 4, 8) * 30), 1, 2 + (i % 3));   // weeds already
  });
  tex(scene, 'c4_stilt', 52, 56, p => {
    const { R, A, thatch, planks, cast } = p;
    cast(6, 54, 42, 4);
    for (const x of [8, 20, 32, 42]) { R('#a8905a', x, 36, 3, 18); R(sh('#a8905a', 0.8), x, 36, 1, 18); for (let j = 38; j < 54; j += 4) R(sh('#a8905a', -1), x, j, 3, 1); }
    planks('#b8a06a', 6, 30, 40, 7, false);
    planks('#c9b080', 8, 22, 36, 9, true);
    R('#2a1c18', 22, 24, 8, 7);
    thatch('#c4a058', 2, 4, 48, 20, { peak: 0.38 });
    R('#8a6a3a', 44, 36, 2, 16); for (let j = 38; j < 52; j += 3) R('#8a6a3a', 42, j, 6, 1);   // a ladder
    A('#1a0c2a', 0.25, 8, 37, 36, 3);
  });
  // a Buddhist pagoda temple
  tex(scene, 'c4_viettemple', 84, 92, p => {
    const { R, wall, roof, cast, steps, door } = p;
    cast(8, 90, 70, 5);
    steps('#b8a68a', 34, 84, 16, 3);
    wall('#d8b860', 14, 62, 56, 22, 4); door(36, 68, 12, 16, '#7a2a1e');
    roof('#8a4a3a', 6, 50, 72, 13, { orn: '#e8b84a', lift: 4 });
    wall('#d8b860', 24, 38, 36, 12, 3);
    roof('#8a4a3a', 16, 28, 52, 11, { orn: '#e8b84a', lift: 4 });
    wall('#d8b860', 32, 18, 20, 10, 3);
    roof('#8a4a3a', 26, 8, 32, 10, { orn: '#e8b84a', lift: 3 });
    R('#e8b84a', 41, 0, 2, 8);
  });
  // a Cham tower of red brick
  tex(scene, 'c4_chamtower', 52, 84, p => {
    const { R, A, bricks, cast } = p;
    cast(4, 82, 44, 4);
    const B = '#b0583a';
    bricks(B, 8, 46, 36, 36);
    R('#2a1418', 21, 58, 10, 24); R(sh(B, 0.6), 19, 56, 14, 2);
    for (let t = 0; t < 4; t++) {
      const w = 30 - t * 6, x = (52 - w) / 2, y = 46 - (t + 1) * 10;
      bricks(B, x, y, w, 10); R(sh(B, 0.9), x - 2, y + 9, w + 4, 2);
      R(sh(B, -1.3), x + w - 3, y + 2, 2, 6);
    }
    R(B, 24, 2, 4, 4); R('#e8b84a', 25, 0, 2, 3);
    A('#3f7a3a', 0.8, 9, 60, 3, 6); A('#3f7a3a', 0.8, 40, 52, 3, 8);   // creepers
  });
  tex(scene, 'c4_palm', 30, 46, p => {
    const { R, E, cast } = p;
    cast(8, 44, 14, 3);
    for (let j = 0; j < 30; j++) { const x = 14 + Math.round(Math.sin(j / 9) * 2); R('#8a6a4a', x, 14 + j, 3, 1); if (j % 3 === 0) R('#6a4a3a', x, 14 + j, 3, 1); R(sh('#8a6a4a', 0.8), x, 14 + j, 1, 1); }
    const frond = (dx, dy, c) => { for (let i = 0; i < 12; i++) { const x = 15 + dx * i, y = 13 + dy * i + (i * i) / 10; R(c, x, y, 2, 1); R(sh(c, -0.6), x, y + 1, 2, 1); } };
    frond(-1, -0.3, '#4a8a3a'); frond(1, -0.3, '#3a7a32'); frond(-1, 0.3, '#3a7a32'); frond(1, 0.3, '#2f6a2a'); frond(-0.4, -0.7, '#5a9a4a'); frond(0.4, -0.7, '#4a8a3a');
    E('#6a4a2a', 15, 15, 2, 2);
  });
}

// ---------------------------------------------------------------- small things

function paintSmall(scene) {
  const S = (key, w, h, fn, o) => tex(scene, key, w, h, fn, o);
  S('c4_sack', 12, 12, ({ R }) => { R('#d8c8a0', 2, 3, 8, 8); R(sh('#d8c8a0', 0.8), 2, 3, 2, 7); R(sh('#d8c8a0', -1), 8, 4, 2, 7); R('#8a6a3a', 5, 1, 2, 3); R('#b8312a', 4, 6, 4, 1); });
  S('c4_charcoal', 12, 12, ({ R }) => { R('#c9a870', 1, 5, 10, 6); for (let i = 0; i < 5; i++) R(i % 2 ? '#2a2430' : '#3a3440', 2 + i * 2, 3 + (i % 2), 2, 3); R('#5a4a3a', 1, 10, 10, 1); });
  S('c4_hay', 12, 12, ({ R }) => { R('#e0c860', 1, 3, 10, 8); for (let i = 1; i < 11; i += 2) R('#b89a3a', i, 3, 1, 8); R('#8a6a3a', 1, 6, 10, 1); });
  S('c4_arrows', 12, 12, ({ R }) => { for (let i = 0; i < 4; i++) { R('#c9a870', 3 + i * 2, 1, 1, 10); R('#f4f1e8', 2 + i * 2, 8, 3, 2); R('#b5c7d8', 3 + i * 2, 0, 1, 1); } R('#6b4630', 2, 5, 9, 2); });
  S('c4_rope', 12, 12, ({ R, E }) => { E('#c9a870', 6, 6, 5, 4); E('#a08048', 6, 6, 3, 2); E('#6b5030', 6, 6, 1.5, 1); });
  S('c4_rice', 12, 12, ({ R }) => { R('#d8c8a0', 2, 3, 8, 8); R(sh('#d8c8a0', 0.8), 2, 3, 2, 7); R(sh('#d8c8a0', -1), 8, 4, 2, 7); R('#8a6a3a', 5, 1, 2, 3); });
  S('c4_torch', 10, 16, ({ R, A }) => { R('#6b4630', 4, 6, 2, 10); R('#ff8a2a', 3, 2, 4, 4); R('#ffe08a', 4, 1, 2, 3); A('#ff8a2a', 0.5, 2, 0, 6, 2); });
  S('c4_ripple', 14, 14, ({ E }) => { E('#b06bff', 7, 7, 6, 6, 0.5); E('#c9b8ff', 7, 7, 4, 4); E('#ffffff', 7, 7, 2, 2); });
  S('c4_note', 10, 6, ({ R }) => { R('#e8dcb8', 0, 0, 10, 6); R('#b8312a', 1, 1, 2, 4); R('#4a3a2a', 4, 1, 5, 1); R('#4a3a2a', 4, 3, 4, 1); R('#4a3a2a', 4, 5, 5, 1); });
  // where a load is set down: a gold ring lying on the ground, with a soft glow inside
  S('c4_drop', 34, 16, ({ R, E }) => {
    E('#ffd75e', 17, 8, 16, 7, 0.16); E('#ffd75e', 17, 8, 11, 4.5, 0.14);
    for (let a = 0; a < 72; a++) {
      const t = a / 72 * Math.PI * 2, x = 17 + Math.cos(t) * 15.5, y = 8 + Math.sin(t) * 6.5;
      if (a % 6 === 5) continue;
      R(Math.sin(t) < -0.2 ? '#fff2b0' : Math.sin(t) > 0.5 ? '#c98a2a' : '#ffd75e', x, y, 2, 1);
    }
  }, { noLine: true });
  // the goal pointer: a gold arrowhead pointing right (rotated in play)
  S('c4_goal', 13, 11, ({ R }) => {
    R('#ffd75e', 0, 4, 7, 3);
    for (let c = 6; c <= 12; c++) { const h = 12 - c; R('#ffd75e', c, 5 - h, 1, 2 * h + 1); }
    R('#fff2b0', 1, 5, 9, 1);
  });
  S('c4_arrow', 12, 3, ({ R }) => { R('#c9a870', 1, 1, 9, 1); R('#dfe6ee', 10, 0, 2, 3); R('#f4f1e8', 0, 0, 2, 3); });
  // ripe rice on a paddy, after the torch, after the Mongols ate it
  S('c4_ripe', 16, 16, ({ R }) => {
    for (let i = 0; i < 16; i += 2) for (let j = 2; j < 16; j += 4) {
      const x = i + ((j / 4) % 2), c = hash(x, j, 2) < 0.5 ? '#e8c450' : '#d4a83a';
      R('#6a8a3a', x, j, 1, 3); R(c, x, j - 1, 1, 2); R(sh(c, 0.8), x, j - 1, 1, 1);
    }
  }, { noLine: true });
  S('c4_burnt', 16, 16, ({ R, A }) => {
    for (let i = 0; i < 16; i += 2) for (let j = 2; j < 16; j += 4) { const x = i + ((j / 4) % 2); R(hash(x, j, 5) < 0.5 ? '#2a2420' : '#3a302a', x, j, 1, 2); }
    A('#1a1410', 0.35, 0, 0, 16, 16);
    for (let i = 0; i < 4; i++) A('#ff8a2a', 0.7, Math.floor(hash(i, 3, 6) * 15), Math.floor(hash(i, 7, 6) * 15), 1, 1);
  }, { noLine: true });
  S('c4_crop', 16, 16, ({ R }) => {
    for (let j = 1; j < 16; j += 4) { R('#5a7a32', 0, j + 2, 16, 1); for (let i = (j % 8 === 1 ? 0 : 1); i < 16; i += 2) {
      const h = 2 + Math.floor(hash(i, j, 11) * 2);
      R('#4e8a3a', i, j + 2 - h, 1, h); R(hash(i, j, 12) < 0.5 ? '#d8c060' : '#c4a848', i, j - h, 1, 2);
    } }
  }, { noLine: true });
  S('c4_dry', 16, 16, ({ R, A }) => {
    A('#8a6a40', 0.45, 0, 0, 16, 16);
    for (let i = 0; i < 7; i++) { const x = Math.floor(hash(i, 1, 13) * 15), y = Math.floor(hash(i, 2, 13) * 15); R('#5a4428', x, y, 1 + (i % 2), 1); }
    for (let j = 3; j < 16; j += 5) for (let i = 1; i < 16; i += 4) { R('#9a8048', i, j, 1, 2); R('#b89a58', i + 1, j - 1, 1, 1); }
  }, { noLine: true });
  S('c4_eaten', 16, 16, ({ R }) => { for (let i = 0; i < 16; i += 3) for (let j = 2; j < 16; j += 4) R('#7a7a4a', i + ((j / 4) % 2), j + 1, 1, 1); }, { noLine: true });
  // a tear in time
  [0, 1].forEach(f => S('c4_tear' + (f ? '2' : ''), 22, 30, ({ R, E }) => {
    E('#3a1a6a', 11, 15, 9, 14, 0.5);
    for (let j = 1; j < 29; j++) { const x = 11 + Math.round(Math.sin(j / 3 + f) * 3); R('#b06bff', x - 1, j, 3, 1); R('#ffffff', x, j, 1, 1); }
    for (let i = 0; i < 6; i++) R(i % 2 ? '#c9b8ff' : '#7df0ff', Math.floor(hash(i, f, 1) * 20), Math.floor(hash(i, 4, f) * 28), 1, 1);
  }, { noLine: true }));
  // a pony, from the side
  [0, 1].forEach(f => S('c4_pony' + (f ? '_w' : ''), 24, 20, ({ R, E }) => {
    const b = ['#8a5a3a'][0], d = sh(b, -0.8);
    E('#1a0c2a', 12, 18, 9, 2, 0.25);
    R(b, 4, 7, 13, 6); R(sh(b, 0.7), 4, 7, 13, 1); R(d, 4, 11, 13, 2);
    R(b, 15, 3, 4, 6); R(b, 17, 2, 5, 4); R('#1a0c10', 20, 3, 1, 1); R(d, 15, 3, 1, 5);
    R('#2a1c18', 14, 1, 3, 7); R('#2a1c18', 2, 7, 2, 6);
    [[5, 0], [8, 1], [13, 1], [15, 0]].forEach(([x, k]) => { const up = f === k; R(d, x, 13, 2, up ? 3 : 5); R('#2a1c18', x, up ? 16 : 17, 2, 1); });
  }));
  // a pony tied to a post, by the tents
  S('c4_horse', 30, 24, ({ R, E, cast }) => {
    cast(2, 22, 26, 2);
    R('#6b4630', 2, 4, 2, 19);
    const b = '#c9b090', d = sh(b, -0.8);
    R(b, 8, 9, 14, 7); R(sh(b, 0.7), 8, 9, 14, 1); R(d, 8, 14, 14, 2);
    R(b, 20, 5, 4, 7); R(b, 22, 4, 5, 4); R('#1a0c10', 25, 5, 1, 1); R('#3a2a22', 19, 3, 3, 7);
    R('#3a2a22', 6, 9, 2, 7); for (const x of [9, 12, 17, 20]) R(d, x, 16, 2, 6);
    R('#b8312a', 11, 8, 7, 3); R('#e8b84a', 11, 8, 7, 1);
    R('#c9b48a', 4, 8, 16, 1);
  });
}

// ---------------------------------------------------------------- people

const INK = '#22202e', GOLD = '#ee9c2e', WOOD = '#8a5230', STEEL = '#b5c7d8', PAPER = '#f4ead0';

// Song-style official's cap: black, with stiff wings out to the sides.
function futou(wing = INK, band) {
  return (P, E, o, back, k) => {
    E(INK, 11.5, 6.5, 5.2, 4, false, 9); P(INK, 8, 6, 8, 4);
    P('#4a4860', 9, 4, 1, 4, true);
    if (band) P(band, 8, 8, 8, 1, true);
    P(wing, 1, 7, 6, 1); P(wing, 17, 7, 6, 1); P(wing, 0, 6, 2, 1); P(wing, 22, 6, 2, 1);
    k.locks();
  };
}
// the tall hat of a Mongol lady (a boqta), with a plume
function boqta(col) {
  return (P, E, o, back, k) => {
    E(o.hair || '#1e1a24', 11.5, 7.5, 6, 4.5, false, 9);
    P(col, 9, 1, 6, 7); P(col, 8, -2, 8, 3); P(tone2(col), 14, 1, 1, 7, true);
    P(GOLD, 9, 6, 6, 1, true); P('#f4f1e8', 10, 3, 1, 1, true); P('#f4f1e8', 13, 3, 1, 1, true);
    P('#2fa66a', 15, -2, 1, 2, true); P('#7de0a8', 16, -2, 1, 1, true);
    P(col, 6, 9, 2, 5); P(col, 16, 9, 2, 5);
  };
}
function tone2(c) { return sh(c, -1); }
const spear = (P, E, o, ra) => { P(WOOD, 21, 2, 1, 26); P(STEEL, 20, -1, 3, 3); P('#ffffff', 21, -1, 1, 2, true); P('#b8312a', 20, 3, 3, 1, true); };
const broom = (P, E, o, ra) => { P(WOOD, 21, 6, 1, 18); P('#c9a860', 19, 23, 5, 5); P('#a88a40', 20, 24, 1, 4, true); };
const pipa = (P, E, o, ra) => { E('#a8703a', 1.5, 22, 2.5, 4); P(WOOD, 1, 14, 1, 6); P('#f4ead0', 1, 20, 1, 4, true); };
const astrolabe = (P, E, o, ra) => { E('#c08a3a', 21, 18, 3, 3); E('#7a5a2a', 21, 18, 1.5, 1.5, true); P('#c08a3a', 21, 14, 1, 2); };
const ropeItem = (P, E) => { E('#c9a870', 1.5, 22, 2.5, 3); E('#8a6a3a', 1.5, 22, 1, 1, true); };
const lotus = (P, E) => { E('#f4c4d8', 1.5, 21, 2.5, 2); P('#ffffff', 1, 20, 1, 1, true); P('#3f8a4a', 1, 23, 1, 3); };
const fanItem = (P, E) => { P('#e8b84a', 0, 19, 4, 3); P('#b8312a', 0, 19, 4, 1, true); P(WOOD, 2, 22, 1, 3); };
const money = (P) => { P('#e8dcb8', 0, 20, 4, 5); P('#b8312a', 0, 21, 1, 3, true); P('#4a3a2a', 2, 21, 1, 1, true); P('#4a3a2a', 2, 23, 1, 1, true); };

export const CAST = {
  // Dadu
  c4_clerk: { skin: 'tan', robe: '#3f6fa8', hat: futou(), collar: '#f4f1e8', item: 'scroll', moustache: '#2a1c18' },
  c4_juniorclerk: { skin: 'tan', robe: '#3f6fa8', hat: futou(), collar: '#f4f1e8', item: 'scroll' },
  c4_herbalist: { skin: 'tan', tunic: '#6a8a3a', legs: '#5a4630', hat: 'cap', hatCol: '#3c5424', beard: '#6a5a4a' },
  c4_guard: { skin: 'brown', tunic: '#7a2f2a', armor: true, hat: 'fur', moustache: '#1e1a24', legs: '#3a3a52', item: spear, boots: '#2a1c18' },
  c4_manager: { skin: 'fair', robe: '#7a3f8a', hat: 'cap', hatCol: '#2a2a3a', moustache: '#2a1c18', trim: '#e8b84a', item: fanItem },
  c4_polo: { skin: 'pale', tunic: '#a8302a', legs: '#2a2a3a', hat: 'brim', hatCol: '#3a2a22', beard: '#8a5a2a', collar: '#f1ece0', item: 'book' },
  c4_merchant: { skin: 'tan', robe: '#2f7a5a', hat: 'cap', hatCol: '#2a2a3a', moustache: '#2a1c18', sash: '#e8b84a', item: money },
  c4_artisan: { skin: 'tan', tunic: '#a8906a', legs: '#5a4630', hat: 'band', hatCol: '#3f6fa8', item: 'hammer' },
  c4_nestorian: { skin: 'fair', robe: '#2a2a3a', hat: 'cap', hatCol: '#2a2a3a', beard: '#5a4630', beard2: 1, collar: '#e8b84a', item: 'book' },
  c4_daoist: { skin: 'fair', robe: '#3f6aa8', hat: 'topknot', beard: '#d8d8d8', beard2: 1, collar: '#f4f1e8', item: 'staff' },
  c4_monk: { skin: 'tan', robe: '#d9822e', hat: 'bald', sash: '#8a3a2a', collar: '#8a3a2a' },
  c4_astronomer: { skin: 'tan', robe: '#2a4f7a', hat: 'turban', hatCol: '#f1ece0', beard: '#c8c8c8', beard2: 1, item: astrolabe, trim: '#e8b84a' },
  c4_doctor: { skin: 'tan', robe: '#f1ece0', hat: 'turban', hatCol: '#2f7a5a', beard: '#5a4630', item: 'book', sash: '#2f7a5a' },
  c4_architect: { skin: 'tan', robe: '#8a5a36', hat: 'turban', hatCol: '#e8b84a', moustache: '#2a1c18', item: 'scroll', sash: '#3f6fa8' },
  c4_scholar: { skin: 'fair', robe: '#6a7a8a', hat: futou(), beard: '#3a2a22', collar: '#f4f1e8', item: 'book' },
  c4_candidate: { skin: 'fair', robe: '#e4dcd8', hat: futou(), collar: '#f4f1e8', item: 'book' },
  c4_censor: { skin: 'brown', robe: '#4a2a5a', hat: 'fur', moustache: '#1e1a24', collar: '#e8b84a', item: 'scroll', trim: '#e8b84a' },
  c4_mongol: { skin: 'brown', tunic: '#7a4a2a', legs: '#3a3a52', hat: 'fur', beard: '#c8c8c8', beard2: 1, sash: '#e8b84a', boots: '#2a1c18' },
  c4_huntress: { skin: 'brown', tunic: '#3f7a4a', legs: '#5a4630', hat: 'fur', hair: '#1e1a24', sash: '#e8b84a', item: 'bow', boots: '#2a1c18' },
  c4_wrestler: { skin: 'brown', tunic: '#b8312a', legs: '#3a3a52', hat: 'longhair', hair: '#5a3a22', sash: '#e8b84a', boots: '#2a1c18' },
  c4_prince: { skin: 'tan', robe: '#e8b84a', hat: 'fur', collar: '#3f6fa8', trim: '#3f6fa8', sash: '#b8312a' },
  c4_tutor: { skin: 'fair', robe: '#4a5a7a', hat: futou(), beard: '#d8d8d8', beard2: 1, collar: '#f4f1e8', item: 'book' },
  c4_musician: { skin: 'fair', robe: '#8a3a4a', hat: 'longhair', hair: '#1e1a24', collar: '#e8b84a', item: pipa },
  c4_courtmusician: { skin: 'fair', robe: '#a8283c', hat: 'cap', hatCol: '#8a6a3a', collar: '#e8b84a', item: pipa },
  c4_khan: { skin: 'tan', robe: '#d9a43a', vest: '#2a4f7a', hat: 'fur', hatCol: '#e8b84a', beard: '#1e1a24', trim: '#b8312a', sash: '#b8312a' },
  c4_actor1: { skin: 'pale', hatCol: '#e86a8a', robe: '#e86a8a', hat: 'cap', collar: '#f4d03f', sash: '#3f6fa8', trim: '#f4f1e8', item: fanItem },
  c4_actor2: { skin: 'fair', robe: '#3f86b5', hat: futou('#22202e', '#e8b84a'), collar: '#f4f1e8', trim: '#e8b84a', item: 'book' },
  c4_actor3: { skin: 'fair', robe: '#2fa66a', hat: 'cap', hatCol: '#d8302c', collar: '#e86a8a', trim: '#f4f1e8' },
  // the fields
  c4_chabi: { skin: 'fair', robe: '#b8312a', hat: boqta('#8a2a3a'), collar: '#e8b84a', trim: '#e8b84a', sash: '#2a4f7a' },
  c4_general: { skin: 'brown', tunic: '#5a3a2a', armor: true, hat: 'helmet', moustache: '#1e1a24', legs: '#3a3a52', item: 'sword' },
  c4_farmer: { skin: 'tan', tunic: '#7a6a52', legs: '#5a4630', hat: 'kasa', sash: '#3a2a22' },
  c4_keeper: { skin: 'tan', tunic: '#8a7a5a', legs: '#4a4458', hat: 'cap', hatCol: '#5a4630', beard: '#5a4630', item: 'scroll' },
  c4_keeperold: { skin: 'tan', tunic: '#a8803a', legs: '#4a4458', hat: 'cap', hatCol: '#8a6a4a', beard: '#c8c8c8', item: 'scroll' },
  c4_teacher: { skin: 'fair', robe: '#5a6a4a', hat: futou(), moustache: '#2a1c18', item: 'book', collar: '#f4f1e8' },
  c4_rider: { skin: 'brown', tunic: '#3a5a8a', legs: '#3a3a52', hat: 'fur', moustache: '#1e1a24', item: 'bow', boots: '#2a1c18' },
  // the countryside, 1350s
  c4_abbot: { skin: 'tan', robe: '#c8782e', hat: 'bald', beard: '#e8e8e8', beard2: 1, item: 'staff', collar: '#8a3a2a' },
  c4_zhu: { skin: 'tan', robe: '#7a7a72', hat: 'bald', item: broom, sash: '#5a4630' },
  c4_peasant: { skin: 'tan', tunic: '#8a7a62', legs: '#5a4630', hat: 'band', hatCol: '#c9b48a' },
  c4_peasant2: { skin: 'brown', tunic: '#5a6a7a', legs: '#5a4630', hat: 'kasa', item: 'hammer' },
  c4_elder: { skin: 'tan', tunic: '#7a6a52', legs: '#4a4458', hat: 'cap', hatCol: '#3a3a44', beard: '#e8e8e8', beard2: 1, item: 'staff' },
  c4_official: { skin: 'fair', robe: '#a8302a', hat: futou(INK, '#e8b84a'), moustache: '#2a1c18', collar: '#f4f1e8', sash: '#e8b84a', item: money },
  c4_lotus_preacher: { skin: 'tan', robe: '#f1ece0', hat: 'hood', hatCol: '#f1ece0', beard: '#3a2a22', sash: '#e86a8a', item: lotus },
  c4_rebel: { skin: 'tan', tunic: '#8a3a2a', legs: '#4a4458', hat: 'band', hatCol: '#d6432e', moustache: '#2a1c18', item: spear },
  c4_rebel2: { skin: 'brown', tunic: '#4a5a3a', legs: '#4a4458', hat: 'band', hatCol: '#d6432e', beard: '#2a1c18', item: 'sword' },
  c4_boatman: { skin: 'brown', tunic: '#3f6fa8', legs: '#c9b48a', hat: 'kasa' },
  c4_bandit: { skin: 'brown', tunic: '#3a3038', legs: '#2a2a34', hat: 'band', hatCol: '#22202e', moustache: '#1e1a24', item: 'sword' },
  c4_hongwu: { skin: 'tan', robe: '#e8b84a', vest: '#b8312a', hat: futou(INK, GOLD), beard: '#1e1a24', beard2: 1, trim: '#b8312a', sash: '#2f7a5a' },
  c4_empress: { skin: 'fair', robe: '#b8312a', hat: 'longhair', hair: '#1e1a24', collar: '#e8b84a', trim: '#e8b84a', sash: '#3f6fa8' },
  c4_official2: { skin: 'fair', robe: '#2f7a5a', hat: futou(), moustache: '#2a1c18', collar: '#f4f1e8', item: 'scroll' },
  c4_examiner: { skin: 'fair', robe: '#a8302a', hat: futou(), beard: '#9a949a', beard2: 1, collar: '#f4f1e8', item: 'scroll' },
  c4_weaver: { skin: 'tan', robe: '#3f6fa8', hat: 'scarf', hatCol: '#f1ece0', trim: '#e8b84a' },
  c4_prince2: { skin: 'fair', robe: '#7a3f8a', hat: futou(), collar: '#e8b84a', trim: '#e8b84a' },
  // Japan
  c4_steward: { skin: 'tan', robe: '#3a3a4a', hat: 'eboshi', moustache: '#1e1a24', collar: '#f4f1e8', item: 'scroll' },
  c4_daimyo: { skin: 'tan', robe: '#2f5a7a', vest: '#e8b84a', hat: 'eboshi', moustache: '#1e1a24', sash: '#3a2a22', item: 'sword' },
  c4_champion: { skin: 'tan', tunic: '#2f5a3a', armor: true, legs: '#2a2a3a', hat: 'kabuto', moustache: '#1e1a24', item: 'sword' },
  c4_veteran: { skin: 'tan', tunic: '#6a3a2a', armor: true, legs: '#2a2a3a', hat: 'topknot', hair: '#c8c8c8', beard: '#c8c8c8', item: 'bow' },
  c4_samurai2: { skin: 'tan', tunic: '#3d6fb8', legs: '#2a2a3a', hat: 'topknot', sash: '#e8b84a', item: 'sword' },
  c4_smith: { skin: 'brown', tunic: '#5a4a3a', legs: '#3a3030', hat: 'band', hatCol: '#f4f1e8', moustache: '#2a1c18', item: 'hammer' },
  c4_smithboy: { skin: 'brown', tunic: '#5a4a3a', legs: '#3a3030', hat: 'band', hatCol: '#f4f1e8', item: 'hammer' },
  c4_serf: { skin: 'tan', tunic: '#8a7a5a', legs: '#5a4630', hat: 'kasa' },
  c4_serf2: { skin: 'brown', tunic: '#6a7a5a', legs: '#5a4630', hat: 'band', hatCol: '#c9b48a' },
  c4_burner: { skin: 'brown', tunic: '#3a3438', legs: '#2a2a34', hat: 'band', hatCol: '#5a5050', moustache: '#2a1c18' },
  c4_fletcher: { skin: 'tan', tunic: '#5a6a3a', legs: '#4a4458', hat: 'topknot', item: 'bow' },
  c4_roper: { skin: 'tan', beard: '#d8d8d8', hair: '#d8d8d8', tunic: '#8a6a4a', legs: '#4a4458', hat: 'band', hatCol: '#3f6fa8', item: ropeItem },
  c4_pilgrim: { skin: 'tan', robe: '#f1ece0', hat: 'kasa', item: 'staff', sash: '#8a8478' },
  c4_pilgrim2: { skin: 'tan', robe: '#e7dfcc', hat: 'scarf', hatCol: '#f1ece0', item: 'staff' },
  c4_zen: { skin: 'tan', robe: '#2a2a34', hat: 'bald', sash: '#8a8478', collar: '#c79a2e' },
  c4_messenger: { skin: 'tan', tunic: '#b0303a', legs: '#2a2a3a', hat: 'topknot', item: 'scroll' },
  c4_courtier: { skin: 'pale', robe: '#8a7ab8', hat: 'eboshi', collar: '#f4f1e8', trim: '#e8b84a', item: fanItem },
  // Vietnam
  c4_trangeneral: { skin: 'tan', tunic: '#8a2a2a', armor: true, legs: '#3a3a52', hat: 'band', hatCol: '#e8b84a', moustache: '#1e1a24', item: 'sword' },
  c4_tranking: { skin: 'tan', robe: '#e8b84a', hat: futou(INK, GOLD), beard: '#1e1a24', trim: '#b8312a', sash: '#b8312a' },
  c4_vofficial: { skin: 'tan', robe: '#2a4f7a', hat: futou(), moustache: '#1e1a24', collar: '#f4f1e8', item: 'scroll' },
  c4_cvisitor: { skin: 'fair', robe: '#6a3f6a', hat: futou(), moustache: '#2a1c18', collar: '#f4f1e8', item: fanItem },
  c4_vwoman: { skin: 'tan', robe: '#7a4a2a', hat: 'kasa', trim: '#2a2a34', item: 'tray' },
  c4_poetess: { skin: 'tan', robe: '#3f8a6a', hat: 'longhair', hair: '#1e1a24', collar: '#f4f1e8', item: 'brush' },
  c4_notable: { skin: 'tan', robe: '#5a4630', hat: 'band', hatCol: '#2a2a34', beard: '#1e1a24', item: 'staff' },
  c4_vmonk: { skin: 'tan', robe: '#d9822e', hat: 'bald', sash: '#8a3a2a' },
  c4_hilltrader: { skin: 'brown', tunic: '#3f6a3a', legs: '#5a4630', hat: 'band', hatCol: '#b8312a', item: 'tray' },
  c4_cham: { skin: 'brown', tunic: '#b8312a', legs: '#e8b84a', hat: 'turban', hatCol: '#e8b84a', moustache: '#1e1a24', sash: '#2f7a5a' },
  c4_chamboy: { skin: 'brown', tunic: '#b8312a', legs: '#e8b84a', hat: 'topknot', hair: '#1e1a24', sash: '#e8b84a' },
  c4_vsoldier: { skin: 'tan', tunic: '#6a3a2a', legs: '#3a3a52', hat: 'kasa', item: spear },
  c4_vexaminer: { skin: 'tan', robe: '#8a2a3a', hat: futou(), beard: '#c8c8c8', collar: '#f4f1e8', item: 'scroll' },
  c4_soldier: { skin: 'brown', tunic: '#5a3a2a', armor: true, legs: '#3a3a52', hat: 'fur', moustache: '#1e1a24', item: spear, boots: '#2a1c18' }
};

// ---------------------------------------------------------------- the boss

function paintBoss(scene) {
  // Kubilai on his throne, huge, with paper money in one hand.
  tex(scene, 'c4_kubilai', 64, 64, ({ R, E, A }) => {
    E('#1a0c2a', 32, 61, 26, 3, 0.35);
    R('#b8312a', 8, 26, 48, 34); R('#e8b84a', 8, 26, 48, 2); R('#e8b84a', 8, 26, 2, 34); R('#e8b84a', 54, 26, 2, 34); R(sh('#b8312a', -1), 46, 28, 8, 32);   // throne
    R('#e8b84a', 4, 20, 6, 10); R('#e8b84a', 54, 20, 6, 10); E('#2fa66a', 7, 20, 3, 3); E('#2fa66a', 57, 20, 3, 3);
    const robe = '#d9a43a';
    R(robe, 14, 30, 36, 28); R(sh(robe, 0.8), 14, 30, 4, 28); R(sh(robe, -1), 42, 30, 8, 28);
    R('#2a4f7a', 26, 30, 12, 28); R(sh('#2a4f7a', 0.6), 26, 30, 2, 28);
    R('#b8312a', 14, 44, 36, 4); R('#e8b84a', 30, 44, 4, 4);
    for (let y = 34; y < 58; y += 6) { R('#f4d27a', 18, y, 2, 2); R('#f4d27a', 44, y + 3, 2, 2); }
    R(robe, 6, 32, 9, 14); R(robe, 49, 32, 9, 14); R(sh(robe, -1), 55, 32, 3, 14);
    R('#eca97c', 7, 45, 6, 5); R('#eca97c', 51, 45, 6, 5);
    R('#e8dcb8', 52, 40, 9, 6); R('#b8312a', 53, 41, 2, 4); R('#4a3a2a', 56, 41, 4, 1); R('#4a3a2a', 56, 43, 3, 1);      // paper money
    // head
    E('#eca97c', 32, 20, 11, 10); R(sh('#eca97c', -0.8), 38, 14, 4, 14);
    R('#140a12', 26, 18, 3, 2); R('#140a12', 35, 18, 3, 2); R('#f3f1ec', 26, 18, 1, 1); R('#f3f1ec', 37, 18, 1, 1);
    R('#1e1a24', 24, 15, 6, 1); R('#1e1a24', 34, 15, 6, 1);
    R('#1e1a24', 27, 23, 10, 2); R('#1e1a24', 24, 24, 4, 6); R('#1e1a24', 36, 24, 4, 6); R('#1e1a24', 28, 26, 8, 8); R('#3a3440', 30, 28, 4, 5);   // beard
    // fur hat with a golden top
    E('#e8b84a', 32, 8, 9, 6); R(sh('#e8b84a', 1), 27, 4, 4, 2); R('#7a5a38', 19, 10, 26, 5); R(sh('#7a5a38', 0.8), 19, 10, 26, 1); R('#7a5a38', 19, 14, 4, 8); R('#7a5a38', 41, 14, 4, 8);
    R('#b8312a', 31, 0, 2, 4); E('#7df0ff', 32, 6, 1.5, 1.5);
  });
}

export function paintArt(scene) {
  paintChina(scene);
  paintJapan(scene);
  paintVietnam(scene);
  paintSmall(scene);
  paintBoss(scene);
  paintPeople(scene, CAST);
}

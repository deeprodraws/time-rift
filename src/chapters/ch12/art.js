// Chapter 12 art: every building, ship, prop and person in Early Latin America,
// painted in code at boot (no image files to load).
//
// Light comes from the top left. Every building casts a soft shadow to its
// lower right, has a lit side and a dark side, a shadow band under the eaves
// and some texture (tiles, fitted stone, plaster, planks). A dark outline goes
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

// ---------------------------------------------------------------- Spanish and Portuguese building parts

const PLASTER = '#ece4d2', TERRA = '#b8583a', STONE = '#a89a86', TIMBER = '#7a5232', AZUL = '#3f6aa8', SAIL = '#efe4c8', ADOBE = '#c08a5a';

// Rows of half-round clay tiles, the roofs of Portugal and Spain.
function clayRoof(p, col, x, y, w, h, o = {}) {
  const { R } = p;
  const top = o.top ?? 0.7;
  for (let j = 0; j < h; j++) {
    const t = j / Math.max(1, h - 1), inset = Math.round((1 - t) * w * (1 - top) / 2);
    const x0 = x + inset, x1 = x + w - inset;
    const base = t < 0.3 ? sh(col, 0.6) : t < 0.75 ? col : sh(col, -0.6);
    R(base, x0, y + j, x1 - x0, 1);
    for (let i = x0 + ((j >> 1) % 2 ? 1 : 3); i < x1 - 1; i += 4) { R(sh(base, 0.9), i, y + j, 1, 1); R(sh(base, -1), i + 2, y + j, 1, 1); }
    if (j % 3 === 2) R(sh(base, -0.9), x0, y + j, x1 - x0, 1);
    R(sh(base, 0.8), x0, y + j, 1, 1); R(sh(base, -1.6), x1 - 1, y + j, 1, 1);
  }
  R(sh(col, -1.3), x - 1, y + h, w + 2, 1);
  p.A('#1a0c2a', 0.35, x, y + h + 1, w, 2);
  const rx0 = x + Math.round(w * (1 - top) / 2), rx1 = x + w - Math.round(w * (1 - top) / 2);
  R(sh(col, -0.8), rx0, y - 2, rx1 - rx0, 2); R(sh(col, 0.9), rx0, y - 2, rx1 - rx0, 1);
}

// An arched door or window in a wall.
function archHole(p, x, y, w, h, col = '#24182a', frame = '#d8cbb0') {
  const { R, E } = p;
  R(frame, x - 1, y + 2, w + 2, h - 1); E(frame, x + w / 2, y + 2.5, w / 2 + 1, 3.5);
  R(col, x, y + 3, w, h - 3); E(col, x + w / 2, y + 3, w / 2, 3);
  R(sh(col, 0.6), x, y + 3, 1, h - 3);
}

function shutters(p, x, y, col = '#2f6a5a') {
  const { R } = p;
  R('#3a2a2a', x, y, 6, 7); R(col, x - 3, y, 3, 7); R(col, x + 6, y, 3, 7);
  R(sh(col, 0.7), x - 3, y, 1, 7); R(sh(col, -1), x + 8, y, 1, 7);
  R('#ffd58a', x + 1, y + 1, 1, 2);
}

function azulejo(p, x, y, w) {
  const { R } = p;
  for (let i = 0; i < w; i += 4) { R('#f4f1e8', x + i, y, 4, 4); R(AZUL, x + i + 1, y + 1, 2, 2); R(sh(AZUL, 0.9), x + i + 1, y + 1, 1, 1); }
  R(sh(AZUL, -1), x, y + 4, w, 1);
}

function stoneWall(p, col, x, y, w, h) {
  const { R, block } = p;
  block(col, x, y, w, h);
  for (let j = y + 2; j < y + h - 1; j += 5) {
    R(sh(col, -0.8), x + 1, j + 4, w - 2, 1);
    for (let i = x + ((j - y) % 10 ? 2 : 6); i < x + w - 2; i += 8) { R(sh(col, -0.8), i, j, 1, 4); R(sh(col, 0.5), i + 1, j, 4, 1); }
  }
}

// Inca stonework: big fitted blocks of every size, with no mortar, each one
// slightly pillowed (lit at the top left, shaded at the bottom right).
function incaStone(p, col, x, y, w, h, seed = 1) {
  const { R } = p;
  R(sh(col, -1.6), x, y, w, h);
  let j = y;
  let row = 0;
  while (j < y + h) {
    const rh = Math.min(y + h - j, 6 + Math.floor(hash(row, seed, 3) * 5));
    let i = x - Math.floor(hash(row, seed, 5) * 8);
    let n = 0;
    while (i < x + w) {
      const bw = 9 + Math.floor(hash(n, row, seed) * 10);
      const x0 = Math.max(x, i), x1 = Math.min(x + w, i + bw - 1);
      if (x1 - x0 >= 2) {
        const c = sh(col, (hash(n, row, seed + 7) - 0.5) * 0.7);
        R(c, x0, j, x1 - x0, rh - 1);
        R(sh(c, 0.8), x0, j, x1 - x0, 1); R(sh(c, 0.4), x0, j + 1, 1, rh - 2);
        R(sh(c, -0.8), x1 - 1, j + 1, 1, rh - 2); R(sh(c, -1.1), x0 + 1, j + rh - 2, x1 - x0 - 1, 1);
        // rounded corners
        R(sh(col, -1.6), x0, j, 1, 1); R(sh(col, -1.6), x1 - 1, j + rh - 2, 1, 1);
        if (hash(n, row, seed + 2) > 0.7) R(sh(c, 0.5), x0 + 3, j + 2, 2, 1);
      }
      i += bw; n++;
    }
    j += rh; row++;
  }
}

// A doorway or niche the Inca way: wider at the bottom than at the top.
function trap(p, col, x, y, wTop, wBot, h) {
  const cx = x + wBot / 2;
  for (let j = 0; j < h; j++) { const w = Math.round(wTop + (wBot - wTop) * j / Math.max(1, h - 1)); p.R(col, Math.round(cx - w / 2), y + j, w, 1); }
}

// A bell tower: stone shaft, an open arch with a bell, a small dome and a cross.
function tower(p, col, x, y, w, h, o = {}) {
  const { R, E, A } = p;
  const cx = x + w / 2;
  E(sh(col, -0.2), cx, y, w / 2 - 1, 8); E(sh(col, 0.6), cx - 3, y - 3, w / 4, 3);
  if (o.gold) { R('#e8b84a', cx - 1, y - 8, 2, 2); }
  R(o.gold ? '#e8b84a' : '#5a4a3a', cx - 1, y - 16, 2, 9); R(o.gold ? '#e8b84a' : '#5a4a3a', cx - 3, y - 13, 6, 2);
  if (o.plaster) { p.wall(col, x, y, w, h, 2); } else stoneWall(p, col, x, y, w, h);
  R(sh(col, -1), x - 1, y, w + 2, 2); R(sh(col, 0.9), x - 1, y, w + 2, 1);
  archHole(p, cx - 4, y + 6, 8, 13, '#24182a', sh(col, 0.5));
  E('#c9a040', cx, y + 14, 2.5, 3); R('#ffe08a', cx - 1, y + 12, 1, 2);
  R(sh(col, -1), x - 1, y + 22, w + 2, 2); R(sh(col, 0.8), x - 1, y + 22, w + 2, 1);
  A('#1a0c2a', 0.22, x + w - 3, y + 2, 3, h - 2);
}

// A gable on a church front, with a little cross on top.
function gable(p, col, cx, y, w, h, scroll = false) {
  const { R, E } = p;
  for (let j = 0; j < h; j++) {
    const ww = Math.round(w * (j + 1) / h);
    R(j < h / 3 ? sh(col, 0.4) : col, cx - ww / 2, y + j, ww, 1);
    R(sh(col, 0.8), cx - ww / 2, y + j, 1, 1); R(sh(col, -1), cx + ww / 2 - 1, y + j, 1, 1);
  }
  if (scroll) { E(col, cx - w / 2 + 2, y + h - 3, 3, 3); E(col, cx + w / 2 - 2, y + h - 3, 3, 3); E(sh(col, -0.8), cx + w / 2 - 2, y + h - 3, 1.2, 1.2); E(sh(col, -0.8), cx - w / 2 + 2, y + h - 3, 1.2, 1.2); }
  R('#5a4a3a', cx - 1, y - 9, 2, 9); R('#5a4a3a', cx - 3, y - 7, 6, 2);
}

// A wooden balcony along a wall.
function balcony(p, x, y, w, col = '#6b3a22') {
  const { R, A } = p;
  R(col, x, y + 6, w, 2); R(sh(col, 0.7), x, y + 6, w, 1);
  for (let i = x + 1; i < x + w; i += 3) R(sh(col, 0.3), i, y, 1, 6);
  R(col, x, y - 1, w, 2); R(sh(col, 0.8), x, y - 1, w, 1);
  A('#1a0c2a', 0.3, x, y + 8, w, 3);
}

// The royal arms of Castile, small, carved over a door.
function arms(p, cx, y) {
  const { R } = p;
  R('#e8b84a', cx - 5, y, 10, 11); R('#b8312a', cx - 4, y + 1, 4, 4); R('#f4f1e8', cx, y + 1, 4, 4);
  R('#f4f1e8', cx - 4, y + 5, 4, 4); R('#b8312a', cx, y + 5, 4, 4); R('#e8b84a', cx - 2, y - 2, 4, 2);
}

// ---------------------------------------------------------------- Cuzco

const INCA = '#9a8e7e', LIME = '#e4d8bc';

function paintCuzco(scene) {
  const T = (key, w, h, fn, o) => tex(scene, key, w, h, fn, o);

  // The cathedral: a Spanish church raised on the fitted stones of the Inca.
  T('c12_cathedral', 176, 132, p => {
    const { cast, R, A, E } = p;
    cast(8, 129, 160, 5);
    p.wall(LIME, 46, 56, 84, 44, 3);
    gable(p, LIME, 88, 30, 84, 26, true);
    E('#3a2a40', 88, 46, 6, 6); E('#7a4ab0', 88, 46, 4.5, 4.5); R('#e8b84a', 87, 41, 2, 10); R('#e8b84a', 83, 45, 10, 2);
    for (const x of [52, 112]) { archHole(p, x, 62, 10, 18, '#2a2034', '#c8bc9e'); }
    tower(p, '#d2c4a6', 14, 20, 32, 80);
    tower(p, '#d2c4a6', 130, 20, 32, 80);
    incaStone(p, INCA, 10, 96, 156, 34, 3);
    archHole(p, 76, 92, 24, 38, '#22161e', '#c8bc9e'); p.planks('#6b3a22', 78, 102, 20, 28);
    R('#e8b84a', 87, 112, 2, 2);
    arms(p, 88, 79);
    for (let i = 20; i < 160; i += 22) R(sh(INCA, -0.4), i, 128, 10, 2);
    A('#1a0c2a', 0.25, 46, 56, 84, 4);
  });

  // The house of Mancio Serra: whitewashed, a long wooden balcony, Inca stones below.
  T('c12_serrahouse', 176, 104, p => {
    const { cast, R, A } = p;
    cast(8, 101, 160, 5);
    p.wall('#efe6d2', 10, 40, 156, 40, 4);
    incaStone(p, INCA, 10, 76, 156, 26, 9);
    for (const x of [22, 56, 112, 146]) { R('#3a2a2a', x, 48, 8, 12); R('#6b3a22', x - 1, 47, 10, 1); }
    balcony(p, 16, 54, 144);
    archHole(p, 78, 70, 20, 32, '#22161e', '#efe6d2'); p.planks('#5a3018', 80, 78, 16, 24);
    arms(p, 88, 59);
    clayRoof(p, TERRA, 4, 22, 168, 17, { top: 0.82 });
    A('#ffffff', 0.12, 10, 40, 40, 36);
  });

  // An Inca house: walls of fitted stone, a trapezoid door, a steep straw roof.
  T('c12_incacasa', 144, 90, p => {
    const { cast, R } = p;
    cast(8, 87, 128, 4);
    incaStone(p, INCA, 10, 42, 124, 46, 5);
    trap(p, sh(INCA, -1.3), 58, 54, 18, 24, 34); trap(p, '#1a1218', 60, 56, 14, 20, 32);
    for (const x of [22, 104]) { trap(p, sh(INCA, -1.3), x, 54, 10, 13, 15); trap(p, '#2a1f28', x + 1, 55, 8, 11, 13); }
    R('#c9a040', 108, 62, 3, 4);
    p.thatch('#c2a45e', 4, 6, 136, 38, { peak: 0.5 });
  });

  // A stretch of Inca wall, the stones still fitted perfectly.
  T('c12_incawall', 144, 38, p => {
    const { cast, R } = p;
    cast(6, 36, 132, 3);
    incaStone(p, INCA, 4, 6, 136, 30, 11);
    for (let i = 8; i < 136; i += 13) { R('#5a8a3a', i, 4, 3, 2); R('#7aaa4a', i + 1, 3, 1, 1); }
  });

  // A town house with a tiled roof (used in every Spanish town).
  T('c12_casa', 112, 64, p => {
    const { cast, wall, R } = p;
    cast(4, 61, 104, 4);
    wall('#f0e2c4', 6, 30, 100, 32, 4);
    shutters(p, 18, 38, '#7a2f3a'); shutters(p, 84, 38, '#2f5a7a');
    archHole(p, 48, 38, 14, 24); p.planks('#6b3a22', 49, 44, 12, 18);
    R('#b8583a', 70, 52, 8, 6); R('#5a9a3a', 69, 48, 10, 4); R('#e05a6a', 72, 47, 2, 2);
    clayRoof(p, TERRA, 2, 15, 108, 14);
  });

  T('c12_well', 26, 30, p => {
    const { cast, R, E } = p;
    cast(2, 28, 22, 3);
    R('#5a3622', 3, 2, 2, 20); R('#5a3622', 21, 2, 2, 20); R('#6b4630', 1, 1, 24, 3); R(sh('#6b4630', 0.8), 1, 1, 24, 1);
    R('#8a6a3a', 12, 4, 1, 8); R('#7a5232', 10, 11, 6, 5); R(sh('#7a5232', 0.8), 10, 11, 6, 1);
    E(INCA, 13, 22, 11, 6); E(sh(INCA, 0.6), 11, 20, 6, 2); E('#1a2a3a', 13, 21, 7, 2.5);
    for (let i = 3; i < 24; i += 5) R(sh(INCA, -1), i, 22, 1, 5);
  });

  T('c12_llama', 22, 26, p => {
    const { R, E } = p;
    E('#1a0c2a', 11, 24, 8, 1.6, 0.25);
    const b = '#e8dcc4';
    for (const x of [4, 7, 13, 16]) R(sh(b, -0.6), x, 17, 2, 7);
    E(b, 10, 15, 8, 4.5); E(sh(b, 0.6), 8, 13, 4, 2);
    R(b, 15, 4, 4, 11); R(sh(b, -0.6), 18, 5, 1, 10);
    R(b, 15, 3, 6, 4); R('#3a2a2a', 20, 4, 1, 1); R(b, 15, 0, 1, 3); R(b, 17, 0, 1, 3);
    R('#d6432e', 15, 1, 1, 1); R('#3f8acf', 17, 1, 1, 1);
    R('#b8312a', 6, 10, 9, 2); R('#e8c450', 6, 11, 9, 1); R('#3f8acf', 9, 12, 2, 3);
    R(sh(b, -0.8), 2, 13, 2, 3);
  });
}

// ---------------------------------------------------------------- Mexico City

const TEZ = '#9a5a4a';

function paintMexico(scene) {
  const T = (key, w, h, fn, o) => tex(scene, key, w, h, fn, o);

  // The new church going up, one tower finished and one still in wood.
  T('c12_church_new', 112, 118, p => {
    const { cast, R, A } = p;
    cast(6, 115, 100, 5);
    stoneWall(p, '#cdbd9e', 28, 58, 76, 58);
    gable(p, '#cdbd9e', 66, 36, 70, 22);
    tower(p, TEZ, 6, 30, 24, 86);
    archHole(p, 56, 80, 20, 36, '#22161e', '#e0d4ba'); p.planks('#6b3a22', 58, 90, 16, 26);
    archHole(p, 80, 64, 8, 12, '#2a2034', '#e0d4ba');
    // scaffold on the unfinished right side
    for (const x of [92, 104]) R('#8a6a3a', x, 24, 2, 34);
    for (const y of [30, 44]) { R('#a07848', 88, y, 22, 2); R(sh('#a07848', 0.8), 88, y, 22, 1); }
    for (let i = 0; i < 20; i++) p.A('#5a3622', 0.7, 92 + i * 0.6, 26 + i * 1.6, 1, 1);
    A('#1a0c2a', 0.2, 28, 58, 76, 4);
  });

  // A wall half built, poles, planks and a basket of stone on a rope.
  T('c12_scaffold', 80, 66, p => {
    const { cast, R, E } = p;
    cast(4, 63, 72, 4);
    stoneWall(p, '#cdbd9e', 8, 34, 64, 30);
    for (let i = 8; i < 72; i += 4) { const k = Math.floor(hash(i, 2, 4) * 3); R('#cdbd9e', i, 30 + k, 4, 4 - k); R(sh('#cdbd9e', 0.8), i, 30 + k, 4, 1); }
    for (const x of [4, 38, 74]) { R('#8a6a3a', x, 6, 2, 58); R(sh('#8a6a3a', 0.8), x, 6, 1, 58); }
    for (const y of [12, 28]) { R('#a07848', 2, y, 76, 3); R(sh('#a07848', 0.8), 2, y, 76, 1); R(sh('#a07848', -1), 2, y + 2, 76, 1); }
    R('#c9a870', 54, 6, 1, 14); E('#8a6a3a', 54.5, 22, 4, 3); E('#a89a86', 54.5, 20, 3, 1.5);
    for (const [x, y] of [[14, 22], [20, 22], [26, 22]]) { R('#b8a890', x, y, 5, 5); R(sh('#b8a890', 0.8), x, y, 5, 1); }
  });

  // The old temple pyramid, its stones being pulled down for the new city.
  T('c12_pyramid', 176, 100, p => {
    const { cast, R, A } = p;
    cast(8, 97, 160, 5);
    const col = '#b8a890';
    const tiers = [[8, 76, 160, 22], [22, 56, 132, 20], [36, 38, 104, 18], [50, 22, 76, 16]];
    tiers.forEach(([x, y, w, h], t) => {
      p.block(col, x, y, w, h); p.grain(col, x + 1, y + 1, w - 2, h - 2, 0.14, 7 + t);
      for (let j = y + 4; j < y + h; j += 5) R(sh(col, -0.6), x + 1, j, w - 2, 1);
      R(t % 2 ? '#3f6aa8' : '#b8312a', x + 2, y + 2, w - 4, 2);
      R(sh(col, 0.9), x, y, w, 1);
      A('#1a0c2a', 0.3, x, y + h, w, 2);
    });
    // the stairway up the middle
    for (let j = 22; j < 98; j += 3) { R('#cfc0a4', 76, j, 24, 2); R(sh('#cfc0a4', -1), 76, j + 2, 24, 1); }
    R(sh(col, -0.6), 74, 22, 2, 76); R(sh(col, -0.6), 100, 22, 2, 76);
    // stones pulled out on the right: dark gaps and a broken top
    for (let i = 0; i < 16; i++) {
      const x = 108 + Math.floor(hash(i, 1, 3) * 58), y = 30 + Math.floor(hash(i, 2, 3) * 60);
      if (x < 168 - (y < 56 ? 40 : y < 76 ? 22 : 0)) { R('#3a2e2e', x, y, 6, 4); R(sh(col, -1.3), x, y + 4, 6, 1); }
    }
    R('#3a2e2e', 112, 20, 14, 4); R(col, 118, 16, 8, 6);
    // a wooden crane lifting stones away
    R('#8a6a3a', 150, 4, 2, 52); R('#8a6a3a', 130, 4, 26, 2); R('#c9a870', 132, 6, 1, 14); R('#b8a890', 129, 20, 7, 5);
  });

  T('c12_rubble', 48, 26, p => {
    const { cast, R } = p;
    cast(4, 24, 40, 3);
    for (const [x, y, w, h] of [[4, 14, 12, 9], [15, 16, 11, 7], [26, 13, 13, 10], [10, 6, 11, 9], [22, 5, 10, 8], [36, 17, 8, 6]]) {
      const c = sh('#b8a890', (hash(x, y, 2) - 0.5) * 0.6);
      R(c, x, y, w, h); R(sh(c, 0.8), x, y, w, 1); R(sh(c, 0.4), x, y, 1, h); R(sh(c, -1), x + w - 1, y + 1, 1, h - 1); R(sh(c, -1.2), x, y + h - 1, w, 1);
    }
    R('#b8312a', 27, 15, 8, 2);
  });

  T('c12_canoe', 46, 16, p => {
    const { R, E } = p;
    E('#0c2a4a', 23, 13, 21, 2.5, 0.35);
    for (let j = 0; j < 6; j++) { const inset = Math.round(j * j * 0.5); R(j < 2 ? '#a8784a' : '#7a4f30', 2 + inset, 6 + j, 42 - inset * 2, 1); }
    R('#4a2a18', 6, 6, 34, 1);
    R('#8a6a3a', 30, 0, 1, 7); R('#a07848', 28, 0, 5, 1);
  });

  T('c12_crates', 48, 30, p => {
    const { cast, planks, R } = p;
    cast(4, 28, 40, 3);
    planks('#a07848', 4, 12, 18, 16, false); planks('#8a6440', 22, 14, 20, 14, false); planks('#b08858', 12, 2, 16, 12, false);
    R('#5a3622', 4, 19, 18, 1); R('#5a3622', 22, 20, 20, 1);
  });
  T('c12_barrels', 20, 26, p => {
    const { cast, R, E } = p;
    cast(2, 25, 16, 2);
    E('#8a5a32', 10, 15, 8, 10); R(sh('#8a5a32', 0.7), 3, 8, 3, 14); R(sh('#8a5a32', -1), 15, 8, 3, 14);
    R('#3a3a44', 2, 9, 16, 1); R('#3a3a44', 2, 20, 16, 1); E('#a8784a', 10, 6, 7, 2);
  });
}

// ---------------------------------------------------------------- Havana and the fleet

// A Spanish galleon: high castles at both ends, three masts, the red cross
// of Burgundy on its sails.
function galleon(p, o = {}) {
  const { R, A, E } = p;
  const hull = o.hull || '#6a4228';
  E('#0c2a4a', 80, 116, 70, 5, 0.45);
  for (let j = 0; j < 24; j++) {
    const t = j / 23, inset = Math.round(Math.pow(t, 2.2) * 28);
    const col = j < 3 ? sh(hull, 0.7) : j < 15 ? hull : sh(hull, -0.6);
    R(col, 12 + inset, 90 + j, 136 - inset * 2, 1);
    if (j % 4 === 1) R(sh(col, 0.6), 12 + inset, 90 + j, 136 - inset * 2, 1);
  }
  R('#c9a860', 10, 90, 140, 2); R('#c9a860', 10, 98, 140, 1);
  for (let i = 30; i < 130; i += 12) { R('#1a1010', i, 94, 4, 3); R('#3a3a44', i + 1, 95, 3, 1); }
  // tall stern castle and forecastle
  R(hull, 112, 62, 38, 28); R(sh(hull, 0.7), 112, 62, 38, 2); R(sh(hull, -1), 146, 64, 4, 26);
  for (let i = 116; i < 144; i += 8) { R('#ffd58a', i, 70, 3, 4); R('#1a1010', i, 78, 3, 3); }
  R('#c9a860', 112, 66, 38, 1); R('#c9a860', 112, 84, 38, 1);
  R(hull, 12, 74, 26, 16); R(sh(hull, 0.7), 12, 74, 26, 2);
  R('#5a3622', 4, 72, 16, 2);
  A('#1a0c2a', 0.3, 12, 104, 136, 8);
  // masts
  R('#5a3622', 54, 8, 3, 82); R('#5a3622', 92, 18, 3, 72); R('#5a3622', 128, 30, 2, 32); R('#5a3622', 26, 30, 2, 44);
  const sail = (x, y, w, h) => {
    if (o.furled) { R(SAIL, x, y, w, 3); R(sh(SAIL, -0.8), x, y + 2, w, 1); R('#5a3622', x - 2, y - 1, w + 4, 1); return; }
    for (let j = 0; j < h; j++) { const b = Math.round(Math.sin(j / (h - 1) * Math.PI) * 4); R(j < h / 3 ? sh(SAIL, 0.5) : SAIL, x - b, y + j, w + b * 2, 1); }
    R(sh(SAIL, -0.8), x + w - 3, y + 2, 3, h - 4); R('#5a3622', x - 2, y - 1, w + 4, 2);
    // cross of Burgundy
    for (let i = 0; i < h - 4; i++) { const a = Math.round(i * (w - 8) / (h - 4)); R('#b8312a', x + 4 + a, y + 2 + i, 2, 1); R('#b8312a', x + w - 6 - a, y + 2 + i, 2, 1); }
  };
  sail(38, 14, 34, 24); sail(40, 44, 30, 18);
  sail(78, 24, 30, 22); sail(80, 52, 26, 14);
  for (let j = 0; j < 26; j++) R(o.furled ? SAIL : sh(SAIL, j < 8 ? 0.4 : 0), 128 - Math.round(j * 0.2), 34 + j, o.furled ? 2 : Math.round(j * 0.7), 1);
  // flags
  R('#f4f1e8', 55, 2, 12, 7); for (let i = 0; i < 7; i++) { R('#b8312a', 56 + Math.round(i * 1.5), 2 + i, 2, 1); R('#b8312a', 65 - Math.round(i * 1.5), 2 + i, 2, 1); }
  R(o.flag || '#f4f1e8', 93, 12, 10, 5); R('#b8312a', 96, 12, 2, 5);
  // rigging
  for (let i = 0; i < 36; i++) { A('#2a1c18', 0.55, 12 + i * 1.2, 74 - i * 1.8, 1, 1); A('#2a1c18', 0.55, 57 + i * 1.0, 10 + i * 2, 1, 1); A('#2a1c18', 0.55, 95 + i * 0.9, 20 + i * 1.3, 1, 1); }
}

function paintHavana(scene) {
  const T = (key, w, h, fn, o) => tex(scene, key, w, h, fn, o);

  // The merchants' counting house: an arcade below, a balcony above.
  T('c12_counting', 144, 92, p => {
    const { cast, wall, R, A } = p;
    cast(6, 89, 132, 5);
    wall('#e8c8a0', 8, 30, 128, 60, 4);
    for (let i = 0; i < 5; i++) archHole(p, 14 + i * 25, 62, 16, 28, '#3a2a30', '#f4e6cc');
    A('#1a0c2a', 0.25, 8, 62, 128, 3);
    for (const x of [18, 44, 94, 120]) shutters(p, x, 38, '#2f6a5a');
    balcony(p, 12, 48, 120, '#5a3018');
    R('#f4f1e8', 62, 36, 20, 8); R('#2a2a3a', 64, 38, 16, 1); R('#2a2a3a', 64, 41, 10, 1);
    clayRoof(p, '#c4643e', 4, 14, 136, 15);
  });

  // The harbor fortress: thick sloping walls, battlements, a sentry box on the corner.
  T('c12_fort', 144, 104, p => {
    const { cast, R, A, E } = p;
    cast(6, 101, 132, 5);
    const col = '#c2b08e';
    for (let j = 0; j < 66; j++) {
      const inset = Math.round((66 - j) * 0.12);
      R(j < 6 ? sh(col, 0.5) : col, 8 + inset, 34 + j, 128 - inset * 2, 1);
      R(sh(col, 0.7), 8 + inset, 34 + j, 1, 1); R(sh(col, -1.1), 135 - inset, 34 + j, 1, 1);
    }
    p.grain(col, 12, 40, 120, 58, 0.14, 4);
    for (let j = 40; j < 98; j += 6) R(sh(col, -0.6), 12, j, 120, 1);
    for (let i = 12; i < 132; i += 10) { R(col, i, 26, 6, 8); R(sh(col, 0.8), i, 26, 6, 1); R(sh(col, -1), i + 5, 27, 1, 7); }
    R(sh(col, -1.2), 8, 33, 128, 1);
    for (const x of [30, 64, 98]) { R('#1a1010', x, 52, 10, 6); R('#3a3a44', x + 2, 54, 7, 2); }
    archHole(p, 62, 74, 20, 26, '#22161e', sh(col, 0.4)); p.planks('#5a3018', 64, 82, 16, 18);
    // sentry box on the corner
    R(col, 118, 12, 14, 22); R(sh(col, 0.8), 118, 12, 1, 22); R(sh(col, -1), 131, 12, 1, 22);
    E(sh(col, -0.2), 125, 12, 8, 5); R('#1a1010', 123, 18, 4, 6);
    // the flag of Spain over the gate
    R('#5a3622', 20, 0, 2, 34); R('#f4f1e8', 22, 2, 16, 10); for (let i = 0; i < 10; i++) { R('#b8312a', 23 + Math.round(i * 1.4), 2 + i, 2, 1); R('#b8312a', 35 - Math.round(i * 1.4), 2 + i, 2, 1); }
    A('#1a0c2a', 0.18, 8, 34, 128, 4);
  });

  T('c12_galleon', 160, 122, p => galleon(p));
  T('c12_galleon2', 160, 122, p => galleon(p, { furled: true, hull: '#5a3a28', flag: '#e8b84a' }));

  T('c12_cannon', 32, 22, p => {
    const { cast, R, E } = p;
    cast(2, 21, 28, 2);
    R('#6b4630', 4, 12, 22, 5); R(sh('#6b4630', 0.8), 4, 12, 22, 1);
    R('#3a3a44', 8, 7, 22, 5); R('#5a5a68', 8, 7, 22, 1); R('#1a1420', 29, 8, 2, 3); E('#3a3a44', 8, 9.5, 3, 3);
    E('#4a3020', 9, 18, 3.5, 3.5); E('#4a3020', 22, 18, 3.5, 3.5); E('#8a6a4a', 9, 18, 1, 1); E('#8a6a4a', 22, 18, 1, 1);
    for (const [x, y] of [[1, 19], [4, 20], [2, 16]]) E('#2a2a34', x + 1, y, 1.5, 1.5);
  });
}

// ---------------------------------------------------------------- Seville and Valladolid

function paintSpain(scene) {
  const T = (key, w, h, fn, o) => tex(scene, key, w, h, fn, o);

  // The Board of Trade in Seville: a long stone house of arcades and the royal arms.
  T('c12_tradehouse', 176, 96, p => {
    const { cast, R, A } = p;
    cast(8, 93, 160, 5);
    stoneWall(p, '#d8c8a4', 10, 34, 156, 60);
    A('#1a0c2a', 0.3, 10, 34, 156, 4);
    for (let i = 0; i < 7; i++) archHole(p, 16 + i * 22, 66, 14, 28, '#2a2030', '#ece0c4');
    for (let i = 0; i < 7; i++) { R('#2a2030', 18 + i * 22, 44, 10, 12); R('#ece0c4', 17 + i * 22, 43, 12, 1); R('#ece0c4', 17 + i * 22, 56, 12, 1); R('#4a5a7a', 19 + i * 22, 45, 2, 3); }
    arms(p, 88, 22);
    clayRoof(p, '#b8583a', 6, 18, 164, 15, { top: 0.9 });
    R('#d8c8a4', 76, 14, 24, 20); R(sh('#d8c8a4', 0.8), 76, 14, 24, 1); arms(p, 88, 20);
  });

  // The hall at Valladolid where the great debate was held.
  T('c12_hall', 208, 124, p => {
    const { cast, R, A } = p;
    cast(8, 121, 192, 6);
    stoneWall(p, '#c8b48e', 34, 46, 140, 76);
    A('#1a0c2a', 0.3, 34, 46, 140, 4);
    for (const x of [46, 72, 124, 150]) { archHole(p, x, 56, 12, 30, '#2a2034', '#e0d0ac'); R('#4a5a8a', x + 2, 64, 3, 8); R('#d6b04a', x + 7, 66, 2, 6); }
    archHole(p, 92, 82, 24, 40, '#22161e', '#e0d0ac'); p.planks('#5a3018', 94, 94, 20, 28);
    arms(p, 104, 66);
    clayRoof(p, '#a8583a', 30, 28, 148, 17, { top: 0.88 });
    for (const x of [8, 172]) {
      stoneWall(p, '#bca884', x, 32, 28, 90);
      for (let j = 0; j < 26; j++) { const w = Math.round(28 - j * 1.05); R(j < 9 ? '#6a7a8a' : '#4a5a6a', x + 14 - w / 2, 32 - j, w, 1); R('#8a9aaa', x + 14 - w / 2, 32 - j, 1, 1); }
      R('#c9a860', x + 13, 0, 2, 8);
      archHole(p, x + 9, 44, 10, 16, '#2a2034', '#e0d0ac');
      A('#1a0c2a', 0.22, x + 25, 34, 3, 88);
    }
  });
}

// ---------------------------------------------------------------- Brazil

function paintBrazil(scene) {
  const T = (key, w, h, fn, o) => tex(scene, key, w, h, fn, o);

  // A church of the gold towns: white walls, round towers, gold everywhere.
  T('c12_church_gold', 144, 112, p => {
    const { cast, R, A, E } = p;
    cast(6, 109, 132, 5);
    p.wall('#f4efe2', 30, 46, 84, 64, 3);
    gable(p, '#f4efe2', 72, 22, 72, 24, true);
    E('#c9a040', 72, 40, 5, 5); E('#ffe08a', 71, 39, 2, 2);
    tower(p, '#f4efe2', 6, 30, 26, 80, { gold: true, plaster: true });
    tower(p, '#f4efe2', 112, 30, 26, 80, { gold: true, plaster: true });
    for (const x of [30, 112]) R('#a8783a', x, 46, 2, 64);
    archHole(p, 62, 74, 20, 36, '#22161e', '#c9a040'); p.planks('#3f5a7a', 64, 84, 16, 26);
    for (const x of [40, 94]) { archHole(p, x, 56, 10, 14, '#2a2034', '#c9a040'); }
    R('#c9a040', 30, 46, 84, 2); R('#ffe08a', 30, 46, 84, 1);
    A('#1a0c2a', 0.2, 30, 48, 84, 3);
  });

  // A sugar mill: a water wheel turns the rollers, the boiling house smokes.
  T('c12_mill', 176, 96, p => {
    const { cast, R, A, E } = p;
    cast(10, 93, 156, 5);
    // boiling house and chimney
    p.bricks('#b07050', 110, 44, 56, 48);
    R('#1a1010', 122, 70, 14, 22); A('#ff8a2a', 0.6, 123, 80, 12, 12); E('#ffe08a', 129, 90, 4, 1.5);
    p.bricks('#a86048', 150, 4, 12, 42); R(sh('#a86048', 0.7), 150, 4, 12, 2);
    E('#6a6070', 157, 2, 5, 3, 0.5); E('#8a8090', 162, -1, 4, 2, 0.4);
    clayRoof(p, '#9a5a40', 106, 32, 64, 11, { top: 0.9 });
    // open mill shed on timber posts
    for (const x of [34, 64, 96]) { R('#6b4630', x, 46, 4, 46); R(sh('#6b4630', 0.8), x, 46, 1, 46); }
    A('#1a0c2a', 0.35, 34, 46, 72, 46);
    // the rollers and cane
    R('#7a5232', 52, 62, 24, 26); R(sh('#7a5232', 0.8), 52, 62, 24, 2); for (const x of [56, 63, 70]) { R('#4a3020', x, 66, 4, 22); R('#8a6a4a', x, 66, 1, 22); }
    for (let i = 0; i < 6; i++) R(i % 2 ? '#8ab04a' : '#a8c45a', 38 + i * 2, 74 + (i % 3), 12, 2);
    clayRoof(p, '#b8583a', 28, 28, 82, 16, { top: 0.85 });
    // water wheel and channel
    E('#5a3622', 18, 66, 16, 16); E('#2a3a4a', 18, 66, 12, 12); E('#5a3622', 18, 66, 3, 3);
    for (let a = 0; a < 8; a++) { const ang = a * Math.PI / 4; R('#7a5232', 18 + Math.cos(ang) * 13 - 2, 66 + Math.sin(ang) * 13 - 2, 4, 4); for (let r = 4; r < 12; r += 2) R('#6b4630', 18 + Math.cos(ang) * r, 66 + Math.sin(ang) * r, 1, 1); }
    R('#3f7ab8', 2, 44, 20, 4); R('#8ac4ea', 2, 44, 20, 1); A('#8ac4ea', 0.6, 20, 48, 3, 12);
    R('#6b4630', 0, 48, 24, 2);
  });

  // The Jesuit church at Salvador on the coast.
  T('c12_church_coast', 144, 104, p => {
    const { cast, R, A } = p;
    cast(6, 101, 132, 5);
    stoneWall(p, '#e8dcc0', 16, 44, 100, 58);
    gable(p, '#e8dcc0', 66, 20, 92, 24, true);
    tower(p, '#e0d2b2', 112, 22, 26, 80);
    archHole(p, 56, 70, 20, 32, '#22161e', '#f4ead0'); p.planks('#5a3018', 58, 80, 16, 22);
    for (const x of [28, 92]) archHole(p, x, 54, 10, 16, '#2a2034', '#f4ead0');
    R('#2a2a3a', 64, 32, 4, 8); R('#2a2a3a', 62, 34, 8, 2);
    A('#1a0c2a', 0.25, 16, 44, 100, 4);
  });

  // Logs of brazilwood, red at the cut ends: the dye the coast was named for.
  T('c12_dyewood', 48, 40, p => {
    const { cast, R, E } = p;
    cast(4, 38, 40, 3);
    for (let r = 0; r < 3; r++) for (let i = 0; i < 3 - r; i++) {
      const x = 4 + i * 13 + r * 6, y = 28 - r * 9;
      R('#5a3a2a', x, y - 4, 12, 9); R(sh('#5a3a2a', 0.6), x, y - 4, 12, 2);
      E('#b8312a', x + 10, y, 4, 4.5); E('#e0583a', x + 9, y - 1, 2, 2); E('#7a1a1a', x + 10, y, 1, 1);
    }
  });

  // A loaf of white sugar in its clay mould.
  T('c12_sugarloaf', 22, 28, p => {
    const { cast, R } = p;
    cast(2, 27, 18, 2);
    for (let j = 0; j < 14; j++) { const w = Math.round(14 - j * 0.8); R('#9a5a3a', 11 - w / 2, 12 + j, w, 1); R(sh('#9a5a3a', 0.6), 11 - w / 2, 12 + j, 1, 1); }
    for (let j = 0; j < 12; j++) { const w = Math.round(2 + j); R(j < 4 ? '#ffffff' : '#f0ead8', 11 - w / 2, 1 + j, w, 1); }
    R('#c8bc9e', 15, 8, 2, 4);
  });
}

// ---------------------------------------------------------------- small things

function paintSmall(scene) {
  const S = (key, w, h, fn, o) => tex(scene, key, w, h, fn, o);
  // sugar cane, laid over the field tiles
  S('c12_cane', 16, 16, ({ R }) => {
    for (let i = 1; i < 16; i += 4) {
      R('#6a5a32', i - 1, 14, 3, 2);
      for (let j = 0; j < 15; j++) R(j % 4 === 0 ? '#c8d070' : j < 6 ? '#9ac45a' : '#6a9a3a', i, j, 1, 1);
      R('#4a8a2a', i + 1, 3, 3, 1); R('#4a8a2a', i - 3, 7, 3, 1); R('#5aa83a', i + 1, 10, 2, 1);
    }
  }, { noLine: true });
  // a flake of gold in the stream bed
  S('c12_gold', 12, 10, ({ R, E }) => {
    E('#1a0c2a', 6, 8, 5, 1.5, 0.3);
    E('#c9901a', 6, 5, 4, 3); E('#ffd75e', 5, 4, 2, 1.5); R('#ffffff', 4, 3, 1, 1);
  });
  // the goal pointer: a gold arrowhead pointing right (rotated in play)
  S('c12_goal', 13, 11, ({ R }) => {
    R('#ffd75e', 0, 4, 7, 3);
    for (let c = 6; c <= 12; c++) { const h = 12 - c; R('#ffd75e', c, 5 - h, 1, 2 * h + 1); }
    R('#fff2b0', 1, 5, 9, 1);
  });
  // a bale of silk from Manila
  S('c12_silk', 16, 13, ({ R }) => {
    R('#3f5ab8', 1, 3, 14, 9); R(sh('#3f5ab8', 0.8), 1, 3, 14, 2); R(sh('#3f5ab8', -1), 1, 11, 14, 1);
    R('#d6432e', 6, 3, 3, 9); R('#e8b84a', 1, 6, 14, 1); R('#e8b84a', 7, 1, 1, 3);
  });
  // a sheet of paper for the will
  S('c12_paper', 60, 44, ({ R, A }) => {
    A('#1a0c2a', 0.3, 4, 6, 56, 38);
    R('#f4ead0', 2, 2, 54, 38); R('#e0d2b0', 2, 38, 54, 2); R('#fffaf0', 2, 2, 54, 1);
    for (let j = 8; j < 34; j += 4) R('#5a4a3a', 7, j, 44 - (j % 8) * 2, 1);
    R('#b8312a', 44, 30, 8, 6); R('#d6432e', 45, 30, 3, 2);
  }, { noLine: true });

  // Mancio Serra in his sickbed: a wooden bed, a white beard over the blanket.
  S('c12_serra_bed', 36, 28, ({ R, E, A }) => {
    E('#1a0c2a', 18, 26, 16, 2, 0.3);
    R('#5a3622', 1, 4, 4, 22); R('#5a3622', 31, 10, 4, 16); R(sh('#5a3622', 0.8), 1, 4, 4, 1);
    R('#6b4630', 3, 14, 30, 10); R(sh('#6b4630', 0.7), 3, 14, 30, 1);
    R('#f4f1e8', 5, 9, 9, 6); R('#ffffff', 5, 9, 9, 1);
    R('#7a2f3a', 12, 11, 20, 7); R(sh('#7a2f3a', 0.8), 12, 11, 20, 1); R('#e8b84a', 12, 15, 20, 1);
    E('#e8c0a0', 9, 9, 3, 3); R('#ececec', 7, 6, 5, 2); E('#f4f4f4', 11, 12, 2.5, 2); R('#1a1218', 9, 8, 1, 1);
    A('#ffffff', 0.15, 14, 11, 8, 2);
  });

  // building cards for the city grid game
  const card = (k, fn) => S('c12_g_' + k, 22, 22, fn);
  card('plaza', ({ R, E }) => { R('#d8c8a4', 1, 1, 20, 20); for (let i = 3; i < 20; i += 4) { R('#c4b28c', i, 1, 1, 20); R('#c4b28c', 1, i, 20, 1); } E('#8a9aaa', 11, 11, 5, 5); E('#4a8acf', 11, 11, 3, 3); R('#ffffff', 10, 9, 1, 2); });
  card('hall', ({ R }) => { R('#e8d8b4', 2, 8, 18, 12); R('#b8583a', 1, 4, 20, 5); R(sh('#b8583a', 0.8), 1, 4, 20, 1); for (const x of [4, 9, 14]) R('#3a2a30', x, 12, 4, 8); R('#3f6aa8', 9, 1, 4, 3); });
  card('church', ({ R, E }) => { R('#cdbd9e', 3, 9, 16, 11); for (let j = 0; j < 6; j++) R('#cdbd9e', 11 - j - 2, 3 + j, (j + 2) * 2, 1); R('#5a4a3a', 10, 0, 2, 4); R('#5a4a3a', 9, 1, 4, 1); R('#22161e', 9, 13, 4, 7); E('#c9a040', 11, 7, 1.5, 1.5); });
  card('palace', ({ R }) => { R('#efe6d2', 1, 8, 20, 12); R(TERRA, 0, 5, 22, 4); for (const x of [3, 8, 13, 17]) R('#3a2a2a', x, 11, 3, 4); R('#5a3018', 9, 15, 4, 5); R('#5a3622', 16, 0, 1, 6); R('#f4f1e8', 17, 0, 4, 3); R('#b8312a', 18, 1, 2, 1); });
  card('house', ({ R }) => { R('#f0e2c4', 2, 9, 8, 10); R('#e8cfa8', 12, 10, 8, 9); R(TERRA, 1, 6, 10, 4); R('#c4643e', 11, 7, 10, 4); R('#3a2a2a', 5, 13, 2, 6); R('#3a2a2a', 15, 13, 2, 6); });

  // ships and weather for the fleet game (seen from the side)
  const boat = (key, hull, sail, flag) => S(key, 30, 26, ({ R, E }) => {
    E('#0c2a4a', 15, 24, 13, 2, 0.4);
    for (let j = 0; j < 6; j++) { const inset = Math.round(j * j * 0.4); R(j < 2 ? sh(hull, 0.6) : hull, 2 + inset, 16 + j, 26 - inset * 2, 1); }
    R(hull, 21, 12, 7, 5); R('#c9a860', 2, 16, 26, 1);
    R('#5a3622', 12, 2, 2, 15); R('#5a3622', 22, 5, 1, 8);
    for (let j = 0; j < 10; j++) { const b = Math.round(Math.sin(j / 9 * Math.PI) * 2); R(sail, 6 - b, 4 + j, 14 + b * 2, 1); }
    if (flag) R(flag[0], 13, 0, 6, 1), R(flag[1], 13, 1, 6, 1), R(flag[2], 13, 2, 6, 1);
    if (sail === SAIL) { for (let i = 0; i < 8; i++) { R('#b8312a', 8 + i, 5 + i, 1, 1); R('#b8312a', 17 - i, 5 + i, 1, 1); } }
  });
  boat('c12_v_ship', '#6a4228', SAIL, ['#f4f1e8', '#b8312a', '#f4f1e8']);
  boat('c12_v_pirate', '#2a2228', '#5a5260', ['#111111', '#f4f1e8', '#111111']);
  boat('c12_v_dutch', '#5a3a28', '#e8dcc0', ['#e86a1a', '#f4f1e8', '#2f4aa8']);
  S('c12_v_storm', 30, 30, ({ E, R }) => {
    E('#4a4a5a', 15, 10, 13, 7); E('#6a6a7a', 10, 8, 7, 5); E('#3a3a48', 20, 12, 8, 5);
    for (const [x, y] of [[13, 17], [11, 21], [14, 21], [12, 25]]) R('#ffe08a', x, y, 2, 4);
    for (let i = 4; i < 28; i += 4) R('#8ab4e0', i, 18 + (i % 8) / 2, 1, 4);
  }, { noLine: true });
  S('c12_v_wave', 32, 8, ({ R }) => { for (let i = 0; i < 32; i++) { const y = Math.round(3 + Math.sin(i / 5) * 2); R('#d8f0ff', i, y, 1, 1); R('#6ab0e0', i, y + 1, 1, 2); } }, { noLine: true });

  // boss bullets
  S('c12_ray', 6, 14, ({ R }) => { R('#ffb02e', 1, 0, 4, 14); R('#ffe08a', 2, 1, 2, 12); R('#ffffff', 2, 3, 1, 6); }, { noLine: true });
  S('c12_die', 11, 11, ({ R }) => { R('#5a5a68', 1, 1, 9, 9); R('#8a8a98', 1, 1, 9, 1); R('#3a3a44', 1, 9, 9, 1); R('#e8b84a', 3, 3, 5, 5); R('#b8312a', 5, 4, 1, 3); R('#b8312a', 4, 5, 3, 1); });
  S('c12_goldcoin', 9, 9, ({ E, R }) => { E('#d9a43a', 4.5, 4.5, 4, 4); E('#ffe08a', 3.5, 3.5, 1.5, 1.5); R('#a8741a', 3, 6, 4, 1); });
}

// ---------------------------------------------------------------- people

const INK = '#22202e', WOOD = '#8a5230', STEEL = '#b5c7d8';

// A tall Spanish hat with a soft brim.
function chapeu(col, feather) {
  return (P, E, o, back, k) => {
    P(col, 8, 1, 8, 7); E(col, 11.5, 1.5, 4, 1.6); P(sh(col, -1), 15, 1, 1, 7, true);
    P(col, 5, 8, 14, 2); P(sh(col, 0.8), 5, 8, 14, 1, true);
    if (feather) { P(feather, 15, -1, 1, 4, true); P(feather, 16, -2, 1, 2, true); }
    k.locks();
  };
}
// A steel morion helmet with a curved brim and crest.
function morion(P, E, o, back, k) {
  E(STEEL, 11.5, 6, 5.5, 4.5, false, 9); P(STEEL, 4, 9, 16, 1); P(STEEL, 4, 8, 2, 1); P(STEEL, 18, 8, 2, 1);
  P('#8a94a0', 11, 0, 2, 6); P('#ffffff', 9, 3, 1, 3, true); k.locks();
}
// A knitted wool cap with ear flaps, from the Andes.
function chullo(col, band) {
  return (P, E, o, back, k) => {
    E(col, 11.5, 6.5, 5.6, 4.5, false, 9); P(band, 7, 7, 10, 1, true); P(band, 8, 5, 8, 1, true);
    P(col, 6, 9, 2, 6); P(col, 16, 9, 2, 6); P(band, 6, 14, 2, 1); P(band, 16, 14, 2, 1);
  };
}
// A Jesuit's square black cap.
function biretta(P, E, o, back, k) { P(INK, 7, 4, 10, 6); P(INK, 9, 2, 6, 2); P('#4a4860', 8, 4, 1, 5, true); P(INK, 11, 0, 2, 2); k.locks(); }
// A three-cornered hat of the 1700s, with a white wig showing under it.
function tricorn(col, trim = '#e8b84a') {
  return (P, E, o, back, k) => {
    P('#ececec', 6, 8, 2, 5); P('#ececec', 16, 8, 2, 5); P('#ececec', 6, 13, 2, 1); P('#ececec', 16, 13, 2, 1);
    P(col, 7, 4, 10, 4); P(col, 4, 7, 16, 2); P(col, 4, 6, 2, 1); P(col, 18, 6, 2, 1);
    P(trim, 4, 8, 16, 1, true); P(sh(col, 0.8), 8, 4, 6, 1, true);
  };
}
// A nun's black veil over a white wimple.
function veil(P, E, o, back, k) {
  E(INK, 11.5, 7, 6, 5, false, 9); P(INK, 5, 8, 3, 9); P(INK, 16, 8, 3, 9);
  if (!back) { P('#f4f1e8', 7, 6, 10, 2, true); P('#f4f1e8', 9, 15, 6, 2, true); }
}

const crossItem = P => { P('#c9a860', 21, 10, 1, 16); P('#c9a860', 19, 13, 5, 1); };
const pick = P => { P(WOOD, 21, 10, 1, 15); P('#8a94a0', 18, 9, 7, 2); P('#c8d0dc', 18, 9, 2, 1, true); };
const scales = P => { P('#e8b84a', 21, 14, 1, 10); P('#e8b84a', 18, 15, 7, 1); P('#e8b84a', 18, 17, 2, 1); P('#e8b84a', 23, 17, 2, 1); };
const silkItem = P => { P('#3f5ab8', 0, 19, 4, 6); P('#d6432e', 1, 19, 1, 6, true); P('#e8b84a', 0, 21, 4, 1, true); };
const wool = (P, E) => { E('#d6432e', 1.5, 22, 2.5, 2.5); E('#e8c450', 1.5, 22, 1, 1, true); P(WOOD, 21, 14, 1, 10); E('#3f8acf', 21.5, 15, 1.5, 1.5); };
const pan = (P, E) => { E('#5a4a3a', 2, 22, 3, 1.8); E('#c9901a', 2, 21.5, 1, 0.8, true); };
const caneItem = P => { P('#8ab04a', 21, 6, 1, 20); P('#c8d070', 21, 10, 1, 1, true); P('#c8d070', 21, 16, 1, 1, true); P('#4a8a2a', 22, 5, 2, 1); };
const axe = P => { P(WOOD, 21, 10, 1, 15); P('#8a94a0', 18, 9, 4, 4); P('#c8d0dc', 18, 9, 1, 3, true); };
const bundle = (P, E) => { E('#a89070', 2, 21, 3, 3); P('#6b4630', 1, 18, 2, 1); };
const spear = P => { P(WOOD, 21, 2, 1, 24); P('#c8d0dc', 20, 0, 3, 3); P('#d6432e', 20, 5, 3, 1); };
const quill = P => { P('#f4ead0', 0, 20, 4, 5); P('#f4f4f4', 2, 15, 1, 6, true); P('#5a4a3a', 2, 20, 1, 1, true); };

export const CAST = {
  // Cuzco
  c12_serra: { skin: 'fair', robe: '#3a2a32', hair: '#d8d8d8', beard: '#ececec', beard2: 1, collar: '#f4f1e8', trim: '#e8b84a', item: 'staff' },
  c12_priest: { skin: 'fair', robe: '#5a4a3a', hat: 'hood', hatCol: '#5a4a3a', sash: '#e8e0d0', item: crossItem },
  c12_notary: { skin: 'tan', robe: INK, hat: 'cap', hatCol: INK, collar: '#f4f1e8', moustache: '#3a2a22', item: quill },
  c12_poma: { skin: 'brown', tunic: '#b8312a', legs: '#3a2a32', hat: 'band', hatCol: '#e8c450', hair: '#d8d8d8', trim: '#e8c450', collar: '#f4f1e8', item: 'book' },
  c12_cacique: { skin: 'brown', robe: '#2f6a5a', hat: chapeu('#3a2a22'), hair: '#1e1a24', trim: '#e8c450', item: 'staff' },
  c12_mitayo: { skin: 'brown', tunic: '#a8784a', legs: '#5a4630', hat: chullo('#b8312a', '#e8c450'), item: pick },
  c12_tupac: { skin: 'brown', tunic: '#22202e', legs: '#22202e', hat: chapeu('#22202e', '#d6432e'), hair: '#1e1a24', collar: '#f4f1e8', sash: '#e8b84a', item: 'sword', boots: '#2a1c18' },
  c12_creole: { skin: 'fair', tunic: '#2a3a6a', legs: '#2a2a3a', hat: chapeu('#22202e'), collar: '#f4f1e8', moustache: '#3a2a22', item: 'book', boots: '#2a1c18' },
  c12_creolelady: { skin: 'fair', robe: '#2a3a6a', hat: 'hood', hatCol: '#f4f1e8', collar: '#f4f1e8' },
  c12_weaver: { skin: 'brown', robe: '#3f6aa8', hat: 'brim', hatCol: '#3a2a22', hair: '#1e1a24', sash: '#d6432e', trim: '#e8c450', item: wool },
  // Mexico City
  c12_poet: { skin: 'brown', hatCol: '#2f8a8a', tunic: '#f4f1e8', legs: '#f4f1e8', hat: 'band', hair: '#1e1a24', sash: '#2f8a6a', trim: '#2f8a6a', item: 'scroll' },
  c12_ally: { skin: 'brown', tunic: '#e8dcc0', legs: '#c9a870', hat: 'band', hatCol: '#d6432e', hair: '#1e1a24', sash: '#d6432e', item: spear },
  c12_planner: { skin: 'fair', robe: '#3a3a52', hat: chapeu('#2a2a3a'), collar: '#f4f1e8', beard: '#5a3a22', item: 'scroll' },
  c12_conquistador: { skin: 'tan', tunic: '#3a3a44', armor: true, legs: '#5a3a2a', hat: morion, beard: '#d8d8d8', item: 'sword', boots: '#2a1c18' },
  c12_friar: { skin: 'fair', robe: '#6a6058', hat: 'bald', sash: '#e8e0d0', beard: '#8a7a6a', item: 'book' },
  c12_mother: { skin: 'brown', robe: '#b8312a', hat: 'scarf', hatCol: '#3f6aa8', hair: '#1e1a24', trim: '#e8c450' },
  c12_manila: { skin: 'tan', robe: '#2f5aa8', hat: 'cap', hatCol: INK, moustache: '#2a1c18', trim: '#e8b84a', item: silkItem },
  c12_sorjuana: { skin: 'fair', robe: '#f4f1e8', hat: veil, sash: INK, trim: INK, item: 'book' },
  c12_mestiza: { skin: 'tan', robe: '#7a4a8a', hat: 'scarf', hatCol: '#e8c450', hair: '#2a1c18', sash: '#2f8a6a', item: 'tray' },
  // Havana
  c12_admiral: { skin: 'fair', tunic: '#1e3a5a', legs: '#2a2a3a', hat: chapeu('#22202e', '#f4f1e8'), beard: '#3a2a22', collar: '#f4f1e8', sash: '#b8312a', item: 'sword', boots: '#2a1c18' },
  c12_harbormaster: { skin: 'tan', tunic: '#6a4a2a', legs: '#3a3a52', hat: chapeu('#8a6a3a'), moustache: '#2a1c18', item: 'book' },
  c12_smuggler: { skin: 'tan', tunic: '#3a3a44', legs: '#5a4630', hat: 'band', hatCol: '#b8312a', moustache: '#1e1a24', sash: '#e8b84a', item: bundle },
  c12_sailor: { skin: 'tan', tunic: '#a8a090', legs: '#4a4458', hat: 'band', hatCol: '#8a8478', beard: '#d8d8d8' },
  c12_sailor2: { skin: 'brown', tunic: '#e8e0d0', legs: '#3f6fa8', hat: 'cap', hatCol: '#b8312a' },
  c12_sailor3: { skin: 'tan', tunic: '#5a7a8a', legs: '#5a4630', hat: 'scarf', hatCol: '#e8dcc0', moustache: '#2a1c18' },
  c12_bourbon: { skin: 'fair', tunic: '#7a1a2a', legs: '#f4f1e8', hat: tricorn(INK), collar: '#f4f1e8', trim: '#e8b84a', item: 'scroll', boots: '#1e1a24' },
  c12_soldier: { skin: 'tan', tunic: '#b8312a', armor: true, legs: '#e8c450', hat: morion, moustache: '#2a1c18', item: 'musket' },
  c12_guildman: { skin: 'fair', robe: '#4a2a3a', hat: chapeu('#22202e'), collar: '#f4f1e8', moustache: '#3a2a22', trim: '#e8b84a', item: 'book' },
  // Seville and Valladolid
  c12_board: { skin: 'fair', robe: INK, hat: chapeu(INK), collar: '#ffffff', beard: '#5a4a3a', trim: '#e8b84a', item: 'scroll' },
  c12_clerk: { skin: 'tan', tunic: '#7a5a3a', legs: '#3a3a52', hat: 'cap', hatCol: '#3a2a22', item: 'book' },
  c12_lascasas: { skin: 'fair', hair: '#b8b0b0', robe: '#f4f1e8', hat: 'bald', sash: INK, item: 'book' },
  c12_sepulveda: { skin: 'fair', robe: '#3a2a3a', hat: 'cap', hatCol: INK, collar: '#f4f1e8', beard: '#3a2a22', beard2: 1, item: 'book' },
  c12_judge: { skin: 'fair', robe: INK, hat: 'cap', hatCol: INK, collar: '#ffffff', moustache: '#8a8a8a', item: scales },
  c12_veteran: { skin: 'tan', tunic: '#5a5a6a', armor: true, legs: '#3a3a52', hat: 'helmet', beard: '#d8d8d8', beard2: 1, item: 'staff' },
  c12_exile: { skin: 'fair', robe: '#5a5a6a', hat: 'scarf', hatCol: '#8a7a5a', hair: '#3a2a22', item: bundle },
  c12_moncada: { skin: 'fair', robe: '#2a3a4a', hat: 'cap', hatCol: INK, collar: '#f4f1e8', moustache: '#3a2a22', item: 'book' },
  c12_settler: { skin: 'fair', robe: '#2f5a3a', hat: 'scarf', hatCol: '#f4f1e8', hair: '#5a3a22', sash: '#b8312a', item: 'sword' },
  // Brazil
  c12_paulista: { skin: 'tan', tunic: '#8a6a4a', legs: '#5a4630', hat: 'brim', hatCol: '#5a4630', beard: '#2a1c18', item: 'musket', boots: '#3a2a22' },
  c12_collector: { skin: 'fair', tunic: '#2a3a5a', legs: '#f4f1e8', hat: tricorn(INK, '#c9a860'), collar: '#f4f1e8', item: scales, boots: '#1e1a24' },
  c12_tiradentes: { skin: 'fair', tunic: '#6a5a4a', legs: '#3a3a52', hat: 'longhair', hair: '#5a3a22', beard: '#5a3a22', beard2: 1, item: 'scroll' },
  c12_artist: { skin: 'brown', tunic: '#a8a090', legs: '#5a4630', hat: 'cap', hatCol: '#c9a040', item: 'hammer' },
  c12_miner: { skin: 'dark', tunic: '#8a7a5a', legs: '#5a4630', hat: 'band', hatCol: '#e8dcc0', item: pan },
  c12_jesuit: { skin: 'fair', robe: INK, hat: biretta, beard: '#5a4630', collar: '#f4f1e8', item: 'book' },
  c12_millworker: { skin: 'dark', tunic: '#e8e0d0', legs: '#8a7a5a', hat: 'band', hatCol: '#d6432e', item: caneItem },
  c12_planter: { skin: 'fair', tunic: '#f4f1e8', legs: '#7a6a52', hat: 'brim', hatCol: '#e8dcc0', moustache: '#3a2a22', item: 'book', boots: '#2a1c18' },
  // people who walk about the towns
  c12_porter: { skin: 'brown', tunic: '#7a6a5a', legs: '#4a4458', hat: chullo('#3f6aa8', '#f4f1e8'), item: bundle },
  c12_townsman: { skin: 'tan', tunic: '#5a6a3a', legs: '#5a4630', hat: 'brim', hatCol: '#3a2a22', moustache: '#2a1c18' },
  c12_docker: { skin: 'dark', tunic: '#e8e0d0', legs: '#5a6a7a', hat: 'band', hatCol: '#3f6fa8', item: bundle },
  c12_carrier: { skin: 'dark', tunic: '#c9b48a', legs: '#7a6a52', hat: 'band', hatCol: '#e8dcc0', item: caneItem },
  c12_dyewood_man: { skin: 'tan', tunic: '#b8a070', legs: '#5a4630', hat: 'brim', hatCol: '#8a7a5a', item: axe },
};

// ---------------------------------------------------------------- the boss

function paintBoss(scene) {
  // The Stolen Sun: a golden sun disk torn loose by the rift, angry and burning.
  tex(scene, 'c12_sundisk', 64, 64, ({ R, E, A }) => {
    E('#1a0c2a', 32, 61, 22, 3, 0.35);
    for (let a = 0; a < 16; a++) {
      const ang = a * Math.PI / 8, long = a % 2 ? 26 : 30;
      for (let r = 18; r < long; r++) { const x = 32 + Math.cos(ang) * r, y = 30 + Math.sin(ang) * r; R(r < 24 ? '#ffb02e' : '#ffd75e', x - 1, y - 1, a % 2 ? 2 : 3, a % 2 ? 2 : 3); }
    }
    E('#c9901a', 32, 30, 19, 19); E('#ffc840', 32, 30, 17, 17); E('#ffe08a', 27, 25, 8, 7);
    E('#d9a43a', 32, 30, 13, 13); E('#ffc840', 32, 30, 12, 12);
    for (let a = 0; a < 24; a++) { const ang = a * Math.PI / 12; R('#a8741a', 32 + Math.cos(ang) * 15, 30 + Math.sin(ang) * 15, 1, 1); }
    // the face: angry brows, glowing eyes, a square mouth
    R('#7a4a10', 22, 22, 8, 2); R('#7a4a10', 34, 22, 8, 2); R('#7a4a10', 28, 21, 2, 2); R('#7a4a10', 34, 21, 2, 2);
    E('#2a1408', 26, 27, 3, 2); E('#2a1408', 38, 27, 3, 2); R('#ff5a2a', 25, 26, 2, 2); R('#ff5a2a', 37, 26, 2, 2);
    R('#a8741a', 31, 28, 2, 6); R('#2a1408', 25, 37, 14, 4); for (let i = 26; i < 39; i += 3) R('#ffe08a', i, 37, 2, 1);
    E('#ffffff', 22, 18, 2, 1.5);
    A('#c9b8ff', 0.4, 6, 54, 52, 3); R('#c9b8ff', 30, 56, 4, 6);
  });
}

export function paintArt(scene) {
  paintCuzco(scene);
  paintMexico(scene);
  paintHavana(scene);
  paintSpain(scene);
  paintBrazil(scene);
  paintSmall(scene);
  paintBoss(scene);
  paintPeople(scene, CAST);
}

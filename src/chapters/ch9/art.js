// Chapter 9 art: every building, ship, prop, animal and person in the World in
// 1450, painted in code at boot (no image files to load).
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
export function sh(hex, k) {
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

export function tex(scene, key, w, h, paint, o = {}) {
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

// ---------------------------------------------------------------- shared shapes for 1450

const TERRA = '#c0623a', PLASTER = '#e6cfa4', OCHRE = '#d9a04e', ROSE = '#d98a74', STONE = '#b9ac98', WOOD = '#8a5230', DARKWOOD = '#5a3a26';
const SAIL = '#efe3c4', ROPE = '#b89a68', SEA_SH = '#1a2a4a', GOLD = '#e8b84a', INK = '#22202e';

// A Mediterranean tile roof, seen from the front: rows of curved clay tiles,
// lit on the left, with a dark eave line. peak 0 is a flat-topped hip, 0.5 a gable.
export function tileRoof(p, col, x, y, w, h, peak = 0.3) {
  const { R } = p;
  for (let j = 0; j < h; j++) {
    const t = j / Math.max(1, h - 1), inset = Math.round((1 - t) * w * peak);
    const x0 = x + inset, x1 = x + w - inset;
    for (let i = x0; i < x1; i++) {
      const u = (i - x) / w;
      let c = u < 0.4 ? sh(col, 0.55) : u > 0.72 ? sh(col, -0.7) : col;
      if ((i - x0) % 3 === 2) c = sh(c, -0.8);                 // the gaps between tile rows
      if (j % 3 === 0 && (i - x0) % 3 === 0) c = sh(c, 0.7);   // the round tile ends catch the light
      R(c, i, y + j, 1, 1);
    }
  }
  R(sh(col, -1.5), x - 1, y + h, w + 2, 1);
  p.A('#1a0c2a', 0.35, x, y + h + 1, w, 2);
}

// a round-topped window, shuttered or open
export function archWin(p, x, y, w, h, o = {}) {
  const { R, E } = p, frame = o.frame || '#f2e6c8';
  E(frame, x + w / 2, y + w / 2, w / 2 + 1, w / 2 + 1);
  R(frame, x - 1, y + w / 2, w + 2, h - w / 2 + 1);
  E(o.glass || '#2a2838', x + w / 2, y + w / 2, w / 2, w / 2);
  R(o.glass || '#2a2838', x, y + w / 2, w, h - w / 2);
  if (o.lit) p.A('#ffd58a', 0.5, x + 1, y + w / 2, w - 2, h - w / 2 - 1);
  if (o.shut) { R(o.shut, x - 3, y + 2, 3, h - 2); R(o.shut, x + w, y + 2, 3, h - 2); R(sh(o.shut, -1), x + w + 2, y + 2, 1, h - 2); }
  R(sh(frame, -0.6), x - 1, y + h, w + 2, 1);
}

// a striped market awning
function awning(p, x, y, w, c1, c2) {
  const { R } = p;
  for (let i = 0; i < w; i++) { const c = Math.floor(i / 4) % 2 ? c2 : c1; R(sh(c, 0.4), x + i, y, 1, 2); R(c, x + i, y + 2, 1, 3); R(sh(c, -0.8), x + i, y + 5, 1, 1); if (i % 4 === 1) R(sh(c, -0.4), x + i, y + 6, 2, 1); }
}

// a small European figure for windows and decks: two pixels of head and body
function tiny(p, x, y, col) { p.R('#eca97c', x, y, 2, 2); p.R(col, x - 1, y + 2, 4, 4); p.R(sh(col, -1), x + 2, y + 2, 1, 4); }

// sea water around a hull
function wake(p, x, y, w) {
  const { A, R } = p;
  A(SEA_SH, 0.35, x, y, w, 3);
  for (let i = x + 2; i < x + w - 2; i += 5) { R('#cfe6f4', i, y + 1, 2, 1); }
}

// A wooden hull seen from the side, its bow to the right.
export function hull(p, x, y, w, h, col = WOOD, o = {}) {
  const { R } = p;
  for (let j = 0; j < h; j++) {
    const t = j / Math.max(1, h - 1);
    const x0 = x + Math.round(t * t * h * 0.9), x1 = x + w - Math.round(t * h * (o.bow ?? 1.4));
    R(j < 2 ? sh(col, 0.7) : t > 0.7 ? sh(col, -0.9) : col, x0, y + j, x1 - x0, 1);
    if (j % 3 === 2) R(sh(col, -0.6), x0 + 1, y + j, x1 - x0 - 2, 1);   // the strakes
  }
  if (o.stern) { R(col, x, y - o.stern, 10, o.stern); R(sh(col, 0.7), x, y - o.stern, 10, 1); R(sh(col, -0.8), x + 9, y - o.stern, 1, o.stern); }
  if (o.trim) R(o.trim, x + 2, y + 1, w - 6, 1);
}

// a square or lateen sail on a mast
function mast(p, x, top, bottom) { p.R(DARKWOOD, x, top, 2, bottom - top); p.R(sh(DARKWOOD, 1), x, top, 1, bottom - top); }
function squareSail(p, x, y, w, h, col = SAIL, cross) {
  const { R } = p;
  for (let j = 0; j < h; j++) { const bulge = Math.round(Math.sin((j / h) * Math.PI) * 2); R(j < h / 2 ? sh(col, 0.4) : col, x - bulge, y + j, w + bulge * 2, 1); R(sh(col, -0.8), x + w + bulge - 2, y + j, 2, 1); }
  R(DARKWOOD, x - 2, y - 1, w + 4, 1);
  if (cross) { R(cross, x + Math.floor(w / 2) - 1, y + 2, 3, h - 4); R(cross, x + 2, y + Math.floor(h / 2) - 2, w - 4, 3); }
}
function lateen(p, x, y, w, h, col = SAIL) {
  const { R } = p;
  for (let j = 0; j < h; j++) { const t = j / h, ww = Math.round(w * t); R(t < 0.5 ? sh(col, 0.5) : col, x + w - ww, y + j, ww, 1); R(sh(col, -0.7), x + w - 1, y + j, 1, 1); }
  for (let i = 0; i < w + 6; i++) R(DARKWOOD, x - 3 + i, y + Math.round(i * (h / (w + 6))) - 1, 1, 1);
}
// a Chinese junk sail: stiff panels with battens
function junkSail(p, x, y, w, h, col = '#c47a4a') {
  const { R } = p;
  for (let j = 0; j < h; j++) { const ww = w - Math.round((1 - j / h) * w * 0.25); R(j % 5 === 0 ? DARKWOOD : j < h / 2 ? sh(col, 0.35) : col, x, y + j, ww, 1); R(sh(col, -0.9), x + ww - 2, y + j, 2, 1); }
}

// ---------------------------------------------------------------- Genoa

function paintGenoa(scene) {
  // the mapmaker's workshop: a deep porch, a big arched door, charts drying
  tex(scene, 'c9_workshop', 120, 88, p => {
    const { R, A, wall, cast, door } = p;
    cast(6, 86, 108, 6);
    wall(OCHRE, 8, 34, 104, 52, 5);
    tileRoof(p, TERRA, 2, 14, 116, 18, 0.18);
    archWin(p, 18, 44, 10, 16, { shut: '#3f6f5a' }); archWin(p, 92, 44, 10, 16, { shut: '#3f6f5a' });
    R('#f2e6c8', 44, 40, 32, 46); door(47, 50, 26, 36, '#6b3a26', true);
    A('#ffd58a', 0.45, 50, 62, 20, 10);
    // a chart hanging over the door and a compass rose painted on the plaster
    R('#efe2bc', 50, 42, 20, 8); R('#3f86b5', 52, 43, 7, 6); R('#8a6a3a', 59, 44, 6, 4); R('#b8312a', 66, 44, 2, 2);
    const cx = 34, cy = 70; for (let a = 0; a < 8; a++) { const ang = a * Math.PI / 4, l = a % 2 ? 3 : 6; for (let s = 0; s < l; s++) R(a % 2 ? '#3f6f8a' : '#b8312a', cx + Math.round(Math.cos(ang) * s), cy + Math.round(Math.sin(ang) * s)); }
    R('#efe2bc', 82, 66, 18, 12); R('#5a8a4a', 84, 68, 6, 5); R('#3f86b5', 90, 70, 8, 6);
    A('#1a0c2a', 0.25, 8, 80, 104, 6);
  });
  // The mapmaker's big chart. It fills in as you bring back news of the world.
  // 0..5 parts done: China's fleet, the plague, Florence, Portugal, Hawaii.
  for (let n = 0; n <= 5; n++) tex(scene, 'c9_chart' + n, 34, 34, p => {
    const { R, A, E, cast } = p;
    cast(4, 32, 26, 3);
    R(DARKWOOD, 5, 10, 2, 24); R(DARKWOOD, 27, 10, 2, 24); R(sh(DARKWOOD, 1), 5, 10, 1, 24);
    R('#c9a870', 2, 2, 30, 22); R('#efe2bc', 3, 3, 28, 20); A('#8a6a3a', 0.25, 3, 19, 28, 4);
    // the sea and the shapes of the known world, faint until news fills them in
    R('#bcd4dc', 3, 3, 28, 20);
    const land = (on, col, pts) => { for (const [x, y, w, h] of pts) R(on ? col : '#d6cbb0', x, y, w, h); if (on) for (const [x, y] of pts) R(sh(col, 0.8), x, y, 1, 1); };
    land(true, '#b8a070', [[10, 5, 6, 4], [12, 9, 3, 3]]);                  // Europe, always known
    land(n >= 1, '#c08a5a', [[22, 6, 7, 6]]);                               // China
    land(n >= 2, '#8a7a9a', [[16, 8, 5, 3]]);                               // the plague lands
    land(n >= 3, '#d9a04e', [[13, 11, 2, 3]]);                              // Italy
    land(n >= 4, '#7aa05a', [[8, 10, 3, 3], [11, 14, 5, 6], [5, 12, 1, 1]]); // Portugal, Africa, the Azores
    land(n >= 5, '#5ab07a', [[27, 16, 1, 1], [25, 18, 2, 1], [29, 19, 1, 1]]); // the Pacific islands
    if (n >= 5) A('#ffd75e', 0.35, 3, 3, 28, 20);
    // a compass rose in the corner
    R('#b8312a', 26, 19, 1, 3); R('#22202e', 25, 20, 3, 1); E('#ffd75e', 26.5, 20.5, 0.8, 0.8);
  });
  // a tall, narrow Genoese house in bright plaster
  const house = (col, shut) => p => {
    const { R, A, wall, cast, door } = p;
    cast(4, 54, 44, 4);
    wall(col, 6, 16, 40, 40, 3);
    tileRoof(p, TERRA, 2, 6, 48, 9, 0.22);
    archWin(p, 12, 22, 6, 9, { shut }); archWin(p, 34, 22, 6, 9, { shut }); archWin(p, 12, 36, 6, 8, { shut, lit: true });
    door(30, 40, 10, 16, '#5a3a26');
    R(sh(col, -0.4), 6, 34, 40, 1); A('#ffffff', 0.25, 7, 17, 2, 38);
    R('#efe2bc', 22, 28, 6, 5); R('#3f6fa8', 22, 30, 6, 1);   // laundry on a line
  };
  tex(scene, 'c9_house', 52, 58, house(ROSE, '#3f6f5a'));
  // the tax office: a grand palazzo of striped stone with a loggia
  tex(scene, 'c9_palazzo', 120, 92, p => {
    const { R, A, block, cast } = p;
    cast(6, 90, 110, 6);
    for (let j = 0; j < 58; j++) R(Math.floor(j / 4) % 2 ? '#e8e0cc' : '#5a5a6a', 10, 32 + j, 100, 1);   // black and white bands
    A('#1a0c2a', 0.18, 92, 32, 18, 58); A('#ffffff', 0.15, 10, 32, 6, 58);
    tileRoof(p, TERRA, 4, 16, 112, 14, 0.12);
    for (let i = 0; i < 5; i++) archWin(p, 16 + i * 20, 38, 8, 14, { frame: '#f2e6c8' });
    // the loggia: open arches on columns
    R('#2a2030', 14, 64, 92, 26);
    for (let i = 0; i < 6; i++) { const x = 14 + i * 18; block('#f2e6c8', x, 62, 4, 28); }
    for (let i = 0; i < 5; i++) { p.E('#f2e6c8', 27 + i * 18, 66, 7, 4); p.E('#2a2030', 27 + i * 18, 67, 6, 3); }
    A('#ffd58a', 0.3, 18, 74, 84, 14);
    R('#b8312a', 52, 26, 16, 4); R('#f4f1e8', 59, 26, 2, 4);   // the city's banner: a red cross on white
    R('#f4f1e8', 52, 26, 7, 4); R('#f4f1e8', 61, 26, 7, 4); R('#b8312a', 52, 27, 16, 2);
    tiny(p, 40, 78, '#3f6fa8'); tiny(p, 76, 78, '#7a3f8a');
  });
  tex(scene, 'c9_crates', 30, 24, p => {
    const { R, planks, cast } = p;
    cast(2, 22, 26, 3);
    planks('#a07850', 2, 10, 14, 12); planks('#8a6a40', 15, 12, 13, 10); planks('#b08a5a', 6, 2, 12, 9);
    R('#b8312a', 8, 5, 3, 3); R('#3f6fa8', 19, 15, 3, 3);
  });
  tex(scene, 'c9_bales', 30, 22, p => {   // bales of English wool
    const { R, E, cast } = p;
    cast(2, 20, 26, 3);
    for (const [x, y] of [[3, 9], [15, 9], [9, 1]]) { E('#e8e0cc', x + 6, y + 6, 6.5, 5.5); E(sh('#e8e0cc', 0.8), x + 4, y + 4, 3, 2); E(sh('#e8e0cc', -0.8), x + 9, y + 9, 3, 2); R(ROPE, x + 5, y, 1, 12); R(ROPE, x, y + 5, 13, 1); }
  });
  // galleys: long, low, shallow, rowed with oars. The Vivaldis' two, and one more.
  const galley = (w, flag) => p => {
    const { R, A } = p;
    const y = p.h - 12;
    wake(p, 2, p.h - 4, w - 4);
    hull(p, 4, y, w - 8, 8, '#7a4a2a', { trim: GOLD, bow: 1.2, stern: 3 });
    for (let i = 10; i < w - 14; i += 4) { R(DARKWOOD, i, y + 4, 1, 1); R('#c9a870', i - 1, y + 5, 1, 6); R(sh('#c9a870', 1), i - 2, y + 10, 2, 1); }   // oars down into the water
    for (let i = 12; i < w - 16; i += 8) tiny(p, i, y - 6, i % 16 ? '#3f6fa8' : '#b8312a');
    mast(p, Math.floor(w / 2), y - 22, y);
    lateen(p, Math.floor(w / 2) - 14, y - 22, 24, 18);
    R('#b8312a', Math.floor(w / 2), y - 26, 6, 4); R('#f4f1e8', Math.floor(w / 2) + 1, y - 26, 2, 4); if (flag) R(flag, Math.floor(w / 2) + 3, y - 25, 3, 2);
    A('#1a0c2a', 0.2, 6, y + 8, w - 12, 3);
  };
  tex(scene, 'c9_galley', 74, 44, galley(74));
  tex(scene, 'c9_galleys', 120, 48, p => {
    const g1 = galley(64), g2 = galley(60);
    const save = p.R, saveA = p.A, saveE = p.E;
    const shift = (dx, dy) => { p.R = (c, x, y, w, h) => save(c, x + dx, y + dy, w, h); p.A = (c, a, x, y, w, h) => saveA(c, a, x + dx, y + dy, w, h); p.E = (c, x, y, rx, ry, a) => saveE(c, x + dx, y + dy, rx, ry, a); };
    shift(0, -6); g1({ ...p, R: p.R, A: p.A, E: p.E, h: 48 });
    shift(54, 0); g2({ ...p, R: p.R, A: p.A, E: p.E, h: 48 });
    p.R = save; p.A = saveA; p.E = saveE;
  });
  // the caravel: an ocean-going sailing ship, deeper hull, lateen and square sails
  tex(scene, 'c9_caravel', 70, 70, p => {
    const { R, A } = p;
    const y = 50;
    wake(p, 4, 64, 62);
    hull(p, 6, y, 56, 14, '#8a5a30', { stern: 6, bow: 0.9 });
    R(GOLD, 8, y + 2, 48, 1);
    mast(p, 26, 12, y); mast(p, 44, 22, y); mast(p, 14, 26, y - 4);
    squareSail(p, 18, 16, 16, 20, SAIL, '#b8312a');
    lateen(p, 34, 24, 18, 22); lateen(p, 6, 28, 12, 14);
    R('#b8312a', 26, 8, 6, 4); R('#f4f1e8', 28, 8, 2, 4);
    A('#1a0c2a', 0.2, 8, y + 14, 52, 2);
  });
  tex(scene, 'c9_bollard', 10, 14, p => { const { R, E, cast } = p; cast(1, 13, 8, 2); R('#4a4a52', 2, 4, 6, 9); R(sh('#4a4a52', 1), 2, 4, 1, 9); E('#5a5a62', 5, 4, 3.5, 2); R(ROPE, 1, 7, 8, 1); });
}

// ---------------------------------------------------------------- Zheng He's fleet

function paintFleet(scene) {
  // The treasure ship: huge, with a garden growing on deck.
  tex(scene, 'c9_treasure', 176, 112, p => {
    const { R, A, E } = p;
    const y = 74;
    wake(p, 6, 104, 164);
    hull(p, 8, y, 160, 26, '#7a3a2a', { stern: 14, bow: 1.1 });
    R('#b8312a', 10, y + 3, 150, 3); R(GOLD, 10, y + 3, 150, 1);
    for (let i = 20; i < 150; i += 14) { R('#2a1c18', i, y + 9, 5, 4); R('#e8b84a', i + 1, y + 10, 1, 1); }   // gun ports and painted eyes
    E('#f4f1e8', 154, y + 8, 4, 3); E('#22202e', 155, y + 8, 2, 2);   // the eye on the bow
    // the stern castle
    p.block('#8a4a30', 10, y - 26, 34, 26); tileRoof(p, '#3f6aa8', 6, y - 34, 42, 8, 0.1);
    archWin(p, 16, y - 20, 5, 8, { lit: true }); archWin(p, 30, y - 20, 5, 8, { lit: true });
    // the deck garden
    for (let i = 52; i < 96; i += 7) { R('#6b4630', i, y - 6, 6, 6); E('#3f8a4a', i + 3, y - 9, 4, 4); E(sh('#3f8a4a', 0.8), i + 2, y - 10, 2, 2); }
    E('#e86a8a', 60, y - 11, 1.5, 1.5); E('#f4d03f', 74, y - 12, 1.5, 1.5);
    // masts and stiff junk sails
    for (const [x, top, w] of [[60, 6, 30], [98, 2, 34], [130, 14, 26], [36, 26, 18]]) { mast(p, x, top, y); junkSail(p, x - Math.floor(w / 2), top + 4, w, y - top - 14, '#c4643a'); }
    R('#b8312a', 98, 0, 10, 5); R(GOLD, 99, 1, 3, 3);
    A('#1a0c2a', 0.2, 10, y + 26, 156, 3);
  });
  tex(scene, 'c9_junk', 80, 64, p => {
    const { R, A } = p;
    const y = 44;
    wake(p, 4, 58, 72);
    hull(p, 6, y, 68, 12, '#7a4a30', { stern: 7, bow: 1.0 });
    R('#b8312a', 8, y + 2, 60, 1);
    mast(p, 30, 6, y); mast(p, 52, 14, y);
    junkSail(p, 16, 10, 26, 28, '#b8764a'); junkSail(p, 42, 18, 20, 22, '#b8764a');
    R('#b8312a', 30, 2, 6, 4);
    A('#1a0c2a', 0.2, 8, y + 12, 64, 2);
  });
  tex(scene, 'c9_hut', 52, 46, p => {
    const { R, A, cast, thatch } = p;
    cast(4, 44, 44, 4);
    R('#b8885a', 10, 24, 32, 20); R(sh('#b8885a', 0.7), 10, 24, 3, 20); R(sh('#b8885a', -0.8), 38, 24, 4, 20);
    p.grain('#b8885a', 11, 25, 30, 18, 0.12, 4);
    R('#2a1c18', 22, 30, 9, 14); A('#ffb050', 0.25, 23, 38, 7, 5);
    thatch('#c9a860', 4, 4, 44, 22, { peak: 0.38 });
  });
  tex(scene, 'c9_acacia', 46, 46, p => {
    const { R, E, A } = p;
    E('#1a0c2a', 26, 44, 14, 2.5, 0.25);
    R('#6b4630', 21, 20, 4, 25); R(sh('#6b4630', 0.8), 21, 20, 1, 25);
    for (let i = 0; i < 8; i++) R('#6b4630', 23 - i, 20 - i, 2, 1); for (let i = 0; i < 9; i++) R('#6b4630', 24 + i, 20 - i, 2, 1);
    E(sh('#5a7a3a', -0.8), 24, 12, 21, 6); E('#5a7a3a', 23, 10, 20, 5.5); E(sh('#5a7a3a', 0.7), 18, 8, 11, 3);
    for (let i = 0; i < 20; i++) R(sh('#5a7a3a', hash(i, 3, 2) < 0.5 ? -0.6 : 0.6), 6 + Math.floor(hash(i, 1, 2) * 34), 6 + Math.floor(hash(i, 2, 2) * 9));
  });
}

// ---------------------------------------------------------------- the plague: Paris, 1348

function paintPlague(scene) {
  const bed = fed => p => {
    const { R, A, E, cast, planks } = p;
    cast(1, 20, 24, 2);
    planks('#7a5a3a', 1, 6, 24, 12, false);
    R('#e8e0cc', 3, 4, 20, 10); R(sh('#e8e0cc', 0.8), 3, 4, 20, 1);
    R('#f4f1e8', 3, 4, 6, 5); E('#eca97c', 6, 6, 2, 2);
    R(fed ? '#8aa0c0' : '#7a8098', 9, 6, 14, 7); R(sh(fed ? '#8aa0c0' : '#7a8098', -0.8), 9, 11, 14, 2);
    if (fed) { R('#c9a870', 18, 1, 6, 4); R('#e8c88a', 19, 1, 4, 1); A('#ffffff', 0.5, 20, 0, 1, 1); }   // a bowl of broth, steaming
    else A('#5a8a5a', 0.15, 3, 4, 20, 10);
  };
  tex(scene, 'c9_bed', 26, 22, bed(false));
  tex(scene, 'c9_bed_fed', 26, 22, bed(true));
  tex(scene, 'c9_hearth', 48, 44, p => {
    const { R, A, E, bricks, cast } = p;
    cast(4, 42, 40, 3);
    bricks('#8a7a6a', 6, 10, 36, 32); R('#2a1c18', 14, 22, 20, 20);
    E('#ff8a2a', 24, 38, 7, 4); E('#ffd75e', 24, 37, 4, 3); A('#ffb050', 0.35, 14, 26, 20, 16);
    R('#5a4a3a', 4, 8, 40, 4); R(sh('#5a4a3a', 0.8), 4, 8, 40, 1);
    R('#3a3a44', 20, 28, 8, 8); R('#5a5a64', 20, 28, 8, 1); A('#ffffff', 0.4, 22, 22, 2, 5);   // the broth kettle
  });
  tex(scene, 'c9_pot', 18, 18, p => { const { R, E, A, cast } = p; cast(1, 16, 16, 2); E('#3a3a44', 9, 11, 7, 5); E(sh('#3a3a44', 1), 6, 9, 2, 2); R('#5a5a64', 3, 6, 12, 2); E('#e8c88a', 9, 6, 5, 1); A('#ffffff', 0.4, 8, 0, 2, 5); });
  tex(scene, 'c9_hoteldieu', 50, 14, p => {
    const { R } = p;
    R(DARKWOOD, 0, 0, 50, 14); R('#efe2bc', 2, 2, 46, 10);
    // the words HOTEL DIEU in tiny painted letters
    const G = { H: '101111101', O: '111101111', T: '111010010', E: '111110111', L: '100100111', D: '110101110', I: '111010111', U: '101101111' };
    let x = 4; for (const ch of 'HOTEL DIEU') { if (ch === ' ') { x += 3; continue; } const g = G[ch]; for (let i = 0; i < 9; i++) if (g[i] === '1') R('#3a2a5a', x + (i % 3), 4 + Math.floor(i / 3) * 2, 1, 2); x += 4; }
  }, { noLine: true });
  // a Gothic church: pointed arches, a rose window, a tall roof
  tex(scene, 'c9_church', 126, 112, p => {
    const { R, A, E, block, cast } = p;
    cast(8, 110, 110, 6);
    block(STONE, 14, 46, 98, 64); p.grain(STONE, 15, 47, 96, 62, 0.12, 6);
    for (let i = 14; i <= 108; i += 16) { R(sh(STONE, -0.6), i, 46, 4, 64); R(sh(STONE, 0.5), i, 46, 1, 64); }   // buttresses
    // tall dark slate roof and a spire
    for (let j = 0; j < 30; j++) { const ins = Math.round((30 - j) * 1.2); R(j < 12 ? '#5a6070' : '#4a4e5e', 14 + ins, 16 + j, 98 - ins * 2, 1); }
    R('#4a4e5e', 60, 0, 6, 20); R(sh('#4a4e5e', 1), 60, 0, 2, 20); R(GOLD, 61, 0, 4, 1); R(GOLD, 62, -2, 2, 4);
    // a rose window and pointed doors
    E('#5a3a6a', 63, 60, 10, 10); E('#c9b8ff', 63, 60, 8, 8); for (let a = 0; a < 8; a++) R('#3a2a5a', 63 + Math.round(Math.cos(a * 0.785) * 6), 60 + Math.round(Math.sin(a * 0.785) * 6), 2, 2); E('#e8b84a', 63, 60, 2, 2);
    for (const x of [34, 56, 84]) { const w = x === 56 ? 14 : 10; for (let j = 0; j < w / 2; j++) R('#2a1c18', x + j, 86 - j, w - j * 2, 1); R('#2a1c18', x, 86, w, 24); A('#ffd58a', 0.15, x + 1, 100, w - 2, 9); }
    for (const x of [22, 100]) { R('#2a3a5a', x, 66, 5, 14); for (let j = 0; j < 3; j++) R('#2a3a5a', x + j, 66 - j, 5 - j * 2, 1); }
  });
  tex(scene, 'c9_desk', 26, 22, p => {
    const { R, A, planks, cast } = p;
    cast(2, 20, 22, 2);
    R(DARKWOOD, 4, 10, 2, 11); R(DARKWOOD, 20, 10, 2, 11);
    planks(WOOD, 2, 6, 22, 5, false);
    R('#efe2bc', 6, 2, 12, 5); R('#c9b48a', 12, 2, 1, 5); for (let j = 3; j < 7; j += 2) { R('#4a3a2a', 7, j, 4, 1); R('#4a3a2a', 13, j, 4, 1); }
    R('#22202e', 19, 3, 2, 3); R('#f4f1e8', 20, 0, 1, 4); A('#ffd58a', 0.4, 2, 6, 22, 1);
  });
  tex(scene, 'c9_school', 84, 62, p => {
    const { R, wall, cast, door } = p;
    cast(6, 60, 72, 4);
    wall('#d8cbb0', 8, 26, 68, 34, 4);
    for (let j = 0; j < 20; j++) { const ins = Math.round((20 - j) * 1.5); R(j < 8 ? sh('#7a6a5a', 0.4) : '#7a6a5a', 4 + ins, 8 + j, 76 - ins * 2, 1); }
    archWin(p, 16, 34, 8, 12, { frame: '#c9b48a' }); archWin(p, 60, 34, 8, 12, { frame: '#c9b48a' });
    door(36, 38, 12, 22, '#5a3a26');
    R('#22202e', 30, 30, 24, 6); R('#efe2bc', 32, 31, 20, 4); R('#4a3a2a', 34, 32, 3, 2); R('#4a3a2a', 39, 32, 2, 2); R('#4a3a2a', 43, 32, 3, 2); R('#4a3a2a', 48, 32, 2, 2);   // a sign with letters
  });
  tex(scene, 'c9_cart', 48, 32, p => {
    const { R, E, planks, cast } = p;
    cast(2, 30, 44, 3);
    planks('#8a6a40', 6, 10, 34, 10, false);
    R('#e0c860', 8, 4, 30, 7); for (let i = 8; i < 38; i += 2) R('#b89a3a', i, 4, 1, 7);
    R(DARKWOOD, 38, 14, 10, 2);
    for (const x of [12, 34]) { E('#5a3a26', x, 23, 6, 6); E('#a07850', x, 23, 4, 4); E('#5a3a26', x, 23, 1.5, 1.5); }
  });
}

// ---------------------------------------------------------------- Florence

function paintFlorence(scene) {
  const MARB = '#ece6d6', GREEN = '#3f6a4a', PINK = '#d9a0a0';
  // the cathedral: a striped marble front and drum. Before, an open hole. After, the dome.
  const duomo = done => p => {
    const { R, A, E, cast } = p;
    cast(8, 126, 140, 7);
    // the nave front, in white, green and pink marble panels
    R(MARB, 10, 70, 136, 58); R(sh(MARB, -0.7), 128, 70, 18, 58); R(sh(MARB, 0.6), 10, 70, 4, 58);
    for (let x = 14; x < 140; x += 16) { R(GREEN, x, 74, 2, 50); R(PINK, x + 6, 80, 4, 12); R(GREEN, x + 4, 78, 8, 1); R(GREEN, x + 4, 94, 8, 1); }
    R(GREEN, 10, 70, 136, 2); R(GREEN, 10, 100, 136, 2);
    for (const x of [40, 72, 104]) { E('#2a1c18', x + 6, 108, 6, 4); R('#2a1c18', x, 108, 12, 20); A('#ffd58a', 0.15, x + 1, 118, 10, 9); }
    E('#5a3a6a', 78, 86, 6, 6); E('#c9b8ff', 78, 86, 4, 4);
    // the octagonal drum
    R(MARB, 38, 46, 80, 26); R(sh(MARB, -0.8), 102, 46, 16, 26); R(sh(MARB, 0.5), 38, 46, 4, 26);
    for (let x = 42; x < 116; x += 12) { R(GREEN, x, 48, 1, 22); E('#3a3a4a', x + 6, 58, 3, 3); }
    R(GREEN, 38, 46, 80, 2);
    if (!done) {
      // the great open hole: no one could roof it
      E('#2a2030', 78, 46, 38, 6); E('#4a3a4a', 78, 45, 36, 4);
      for (const x of [44, 58, 98, 112]) { R('#b8563a', x, 36, 3, 10); R(sh('#b8563a', 0.8), x, 36, 1, 10); }   // first stubs of brick ribs
      A('#ffffff', 0.2, 50, 40, 56, 3);
    } else {
      // the dome: red tiles between eight white ribs, a lantern on top
      for (let j = 0; j < 40; j++) {
        const t = j / 40, half = Math.round(40 * Math.sqrt(1 - Math.pow(1 - t, 2.2)));
        for (let i = -half; i < half; i++) {
          const u = (i + half) / (2 * half);
          let c = u < 0.35 ? sh('#b8563a', 0.6) : u > 0.75 ? sh('#b8563a', -0.8) : '#b8563a';
          if ((i + 100) % 3 === 0 && j % 2) c = sh(c, -0.4);
          R(c, 78 + i, 46 - 40 + j, 1, 1);
        }
      }
      for (const f of [-0.85, -0.5, 0, 0.5, 0.85]) for (let j = 0; j < 40; j++) { const t = j / 40, half = 40 * Math.sqrt(1 - Math.pow(1 - t, 2.2)); R(MARB, 78 + Math.round(f * half), 6 + j, f === 0 ? 2 : 1, 1); }
      R(MARB, 72, 0, 12, 8); R(sh(MARB, -0.8), 80, 0, 4, 8); R(GOLD, 77, -2, 2, 3); A('#ffd75e', 0.5, 76, 0, 4, 2);
    }
  };
  tex(scene, 'c9_duomo', 156, 128, duomo(false));
  tex(scene, 'c9_duomo2', 156, 128, duomo(true));
  // a wooden hoist for lifting bricks up to the drum
  tex(scene, 'c9_crane', 44, 84, p => {
    const { R, E, cast } = p;
    cast(4, 82, 34, 3);
    R(DARKWOOD, 18, 10, 4, 72); R(sh(DARKWOOD, 1), 18, 10, 1, 72);
    for (let i = 0; i < 22; i++) R(WOOD, 20 + i, 10 + Math.floor(i / 3), 2, 2);
    R(ROPE, 40, 16, 1, 30); R('#b8563a', 36, 46, 8, 6); R(sh('#b8563a', 0.8), 36, 46, 8, 1);
    E('#6b4630', 20, 70, 10, 10); E('#a07850', 20, 70, 7, 7); for (let a = 0; a < 6; a++) R('#6b4630', 20 + Math.round(Math.cos(a) * 6), 70 + Math.round(Math.sin(a) * 6), 2, 2);
  });
  tex(scene, 'c9_bank', 84, 70, p => {
    const { R, A, wall, cast, door } = p;
    cast(6, 68, 72, 4);
    wall('#c9b48a', 8, 22, 68, 46, 4);
    for (let j = 22; j < 68; j += 6) for (let i = 8 + ((j / 6) % 2) * 6; i < 76; i += 12) { R(sh('#c9b48a', -0.5), i, j, Math.min(11, 76 - i), 1); if (i + 11 < 75) R(sh('#c9b48a', -0.5), i + 11, j, 1, 6); }   // rough stone blocks
    tileRoof(p, TERRA, 4, 12, 76, 8, 0.05);
    archWin(p, 16, 30, 8, 12); archWin(p, 60, 30, 8, 12);
    door(34, 44, 16, 24, '#3a2a22', true); A('#ffd58a', 0.4, 36, 54, 12, 10);
    // a counting table with coins out front
    R(WOOD, 20, 56, 12, 4); R('#3f6a4a', 20, 55, 12, 2); for (let i = 0; i < 4; i++) R(GOLD, 22 + i * 2, 54, 1, 1);
  });
  tex(scene, 'c9_studio', 120, 80, p => {
    const { R, A, wall, cast } = p;
    cast(6, 78, 108, 5);
    wall(OCHRE, 8, 28, 104, 50, 4);
    tileRoof(p, TERRA, 2, 16, 116, 11, 0.12);
    R('#2a2030', 30, 40, 60, 38); A('#ffd58a', 0.35, 32, 44, 56, 30);   // a wide open workshop front
    for (const [x, c] of [[36, '#3f6fa8'], [52, '#b8312a'], [68, '#3f8a4a']]) { R(DARKWOOD, x, 48, 12, 16); R(c, x + 1, 49, 10, 14); R(sh(c, 0.8), x + 1, 49, 10, 4); }   // panels drying
    archWin(p, 14, 40, 7, 12, { shut: '#7a5a3a' }); archWin(p, 98, 40, 7, 12, { shut: '#7a5a3a' });
  });
  tex(scene, 'c9_easel', 24, 34, p => {
    const { R, cast } = p;
    cast(3, 32, 18, 2);
    R(DARKWOOD, 5, 10, 2, 24); R(DARKWOOD, 17, 10, 2, 24); R(DARKWOOD, 11, 4, 2, 30);
    R('#efe2bc', 3, 6, 18, 16); R('#6a8aa8', 4, 7, 16, 6); R('#5a8a4a', 4, 13, 16, 4); R('#c9b48a', 8, 11, 5, 5); R(TERRA, 8, 10, 5, 2); R('#3f6a4a', 15, 12, 2, 5);   // a painted cityscape
  });
  tex(scene, 'c9_palace', 120, 92, p => {
    const { R, A, wall, cast, door } = p;
    cast(6, 90, 110, 6);
    wall('#d8c8a8', 8, 26, 104, 64, 4);
    for (let j = 26; j < 90; j += 8) R(sh('#d8c8a8', -0.4), 8, j, 104, 1);
    for (let i = 0; i < 6; i++) { archWin(p, 16 + i * 16, 34, 7, 12); archWin(p, 16 + i * 16, 54, 7, 12, { lit: i % 2 === 0 }); }
    R('#8a7a5a', 4, 22, 112, 4); R(sh('#8a7a5a', 0.8), 4, 22, 112, 1);    // a heavy classical cornice
    for (let i = 6; i < 114; i += 4) R(sh('#8a7a5a', -0.8), i, 25, 2, 2);
    door(50, 70, 20, 20, '#3a2a22');
    R('#3f6aa8', 54, 28, 12, 10); R(GOLD, 56, 30, 8, 6); R('#b8312a', 58, 32, 4, 2);   // a family coat of arms
  });
  tex(scene, 'c9_statue', 24, 44, p => {   // a realistic marble statue on a plinth
    const { R, E, block, cast } = p;
    cast(3, 42, 18, 3);
    block('#9a9080', 4, 30, 16, 13);
    const m = '#ece6d6';
    E(m, 12, 6, 3, 3.5); R(sh(m, -0.6), 13, 4, 2, 5);
    R(m, 9, 10, 7, 10); R(sh(m, 0.6), 9, 10, 2, 10); R(sh(m, -0.7), 14, 10, 2, 10);
    R(m, 7, 11, 2, 7); R(m, 16, 11, 2, 6); R(m, 10, 20, 2, 10); R(m, 13, 20, 2, 10); R(sh(m, -0.7), 14, 20, 1, 10);
    R(sh(m, -0.4), 9, 17, 7, 3);
  });
  // Domenico di Michelino's painting of Dante, made for the cathedral
  tex(scene, 'c9_dante', 40, 44, p => {
    const { R, A, E, cast } = p;
    cast(3, 42, 34, 3);
    R(DARKWOOD, 8, 30, 3, 13); R(DARKWOOD, 29, 30, 3, 13);
    R(GOLD, 2, 2, 36, 30); R(sh(GOLD, -1), 36, 2, 2, 30); R(sh(GOLD, 1), 2, 2, 36, 1);
    R('#5a7aa8', 4, 4, 32, 26); R('#3f8a4a', 4, 22, 32, 8);
    R('#b8563a', 24, 10, 10, 8); E('#b8563a', 29, 10, 4, 3);                 // the city of Florence with its dome
    R('#b8312a', 10, 12, 7, 16); R(sh('#b8312a', 0.8), 10, 12, 2, 16);       // Dante in red
    E('#eca97c', 13.5, 10, 2.5, 2.5); R('#b8312a', 11, 7, 6, 3); R('#3f8a4a', 11, 9, 6, 1);
    R('#efe2bc', 16, 16, 4, 5); A('#ffd75e', 0.5, 12, 5, 3, 1);
  });
}

// ---------------------------------------------------------------- Portugal

function paintPortugal(scene) {
  // Prince Henry's tower, where he studied astronomy and sea science
  tex(scene, 'c9_tower', 116, 124, p => {
    const { R, A, E, block, cast, door } = p;
    cast(8, 122, 104, 6);
    block('#e8e0cc', 10, 70, 96, 52); p.grain('#e8e0cc', 11, 71, 94, 50, 0.1, 8);
    tileRoof(p, TERRA, 6, 60, 104, 9, 0.08);
    for (let i = 0; i < 4; i++) archWin(p, 18 + i * 24, 80, 7, 12, { shut: '#3f6aa8' });
    door(52, 100, 14, 22, '#5a3a26');
    // the tall round tower with a lookout and an armillary sphere on top
    R('#e8e0cc', 40, 14, 36, 58); R(sh('#e8e0cc', 0.8), 40, 14, 6, 58); R(sh('#e8e0cc', -0.8), 66, 14, 10, 58);
    for (let x = 38; x < 78; x += 6) R('#c9c0ac', x, 10, 4, 5);
    R('#c9c0ac', 38, 14, 40, 2);
    archWin(p, 54, 26, 8, 14, { lit: true }); archWin(p, 54, 48, 8, 12);
    const b = '#c08a3a';
    for (let a = 0; a < 6.28; a += 0.08) { R(sh(b, Math.cos(a) > 0 ? -0.6 : 0.5), 58 + Math.cos(a) * 7, 3 + Math.sin(a) * 7); R(b, 58 + Math.cos(a) * 7, 3 + Math.sin(a) * 2); }
    R(b, 57, 4, 2, 7);
    R('#3f6aa8', 76, 4, 8, 5); R('#f4f1e8', 78, 5, 4, 3); R(DARKWOOD, 76, 4, 1, 10);
  });
  // the open shed: a deep, round hull on the stocks, its ribs half covered with planks
  tex(scene, 'c9_shipyard', 120, 80, p => {
    const { R, A, E, cast, grain } = p, wd = '#cf9a5c', oak = '#8a5a34';
    cast(6, 78, 108, 5);
    R('#2a2028', 8, 22, 104, 55); for (let x = 8; x < 112; x += 7) { R('#3a2c30', x, 22, 5, 40); R('#221820', x + 5, 22, 1, 40); }   // the back wall, in shade
    R('#8a6a48', 8, 62, 104, 15); grain('#8a6a48', 8, 62, 104, 15, 0.2, 4); A('#fff0c8', 0.18, 8, 66, 60, 11); A('#1a0c2a', 0.35, 8, 60, 104, 3);
    for (let i = 0; i < 26; i++) R('#e0c090', 12 + hash(i, 1, 3) * 94, 66 + hash(i, 2, 3) * 9, 2, 1);                               // shavings
    for (const x of [30, 48, 66, 84]) { R('#5a3a26', x - 5, 71, 10, 3); R(sh('#5a3a26', 1), x - 5, 71, 10, 1); }                     // blocks under the keel
    for (let x = 16; x < 104; x++) {                                                                                                 // the hull
      const u = (x - 60) / 44, top = 34 + Math.round(-u * u * 9 + (u < -0.55 ? -3 : 0)) , low = 70 - Math.round(Math.abs(u) ** 2.6 * 24);
      for (let y = top; y <= low; y++) {
        const planked = y > 47 + Math.round(Math.sin(x / 9) * 2) + (x > 70 ? 5 : 0), rib = (x - 16) % 8 < 2;
        if (planked) { const v = (y - top) / (low - top); R(sh(wd, (v < 0.5 ? 0.5 : v > 0.8 ? -1 : -0.2) + (y % 4 === 3 ? -1 : 0) + (hash(x >> 3, y >> 2, 6) - 0.5) * 0.5), x, y, 1, 1); }
        else if (rib) R(sh(wd, (x - 16) % 8 ? -0.7 : 0.8), x, y, 1, 1);
      }
      R(sh(wd, 1), x, top, 1, 2); if (x % 2) R(sh(wd, -0.6), x, 46, 1, 1);
    }
    for (let i = 0; i < 9; i++) R(oak, 15 - Math.floor(i / 3), 27 + i * 4, 3, 4);
    for (const [x, y] of [[20, 58], [92, 56]]) { R(oak, x, y, 2, 19); R(oak, x - 7, y, 18, 2); R(sh(oak, 1), x - 7, y, 18, 1); }      // scaffolds
    for (const x of [8, 40, 74, 108]) { R(oak, x, 20, 4, 57); R(sh(oak, 1), x, 20, 1, 57); R(sh(oak, -1), x + 3, 20, 1, 57); R('#9a8f78', x - 1, 75, 6, 3); }
    R(oak, 6, 20, 108, 4); R(sh(oak, 1), 6, 20, 108, 1);
    tileRoof(p, '#a8583a', 1, 3, 118, 17, 0.07); for (let i = 0; i < 12; i++) A(i % 2 ? '#e8a070' : '#6a7a3a', 0.4, 8 + hash(i, 7, 5) * 100, 6 + hash(i, 8, 6) * 10, 4, 1);
  });
  tex(scene, 'c9_hull', 54, 34, p => {
    const { R, cast } = p;
    cast(2, 32, 50, 3);
    R(DARKWOOD, 6, 24, 3, 9); R(DARKWOOD, 44, 24, 3, 9);
    hull(p, 2, 10, 50, 14, '#9a6a3a', { bow: 0.9 });
    R('#c9a870', 20, 2, 2, 8); R(sh('#c9a870', 1), 20, 2, 1, 8);
  });
  tex(scene, 'c9_astrolabe', 18, 26, p => {
    const { R, E, cast } = p;
    cast(2, 24, 14, 2);
    R(DARKWOOD, 8, 12, 2, 13); R(DARKWOOD, 4, 23, 10, 2);
    E('#c08a3a', 9, 7, 6, 6); E('#7a5a2a', 9, 7, 4.5, 4.5); E('#c08a3a', 9, 7, 1, 1);
    R('#e8c870', 4, 6, 10, 1); R('#f4e8a8', 8, 1, 2, 2); R(sh('#c08a3a', 1), 4, 4, 2, 2);
  });
  // a young sugar field, planted after the islands were settled
  tex(scene, 'c9_sugar', 52, 32, p => {
    const { R } = p;
    R('#7a5a3a', 0, 22, 52, 10);
    for (let i = 2; i < 50; i += 3) { const h = 14 + Math.floor(hash(i, 1, 4) * 8); R('#5a9a3a', i, 30 - h, 1, h); R(sh('#5a9a3a', 0.8), i, 30 - h, 1, 3); R('#3f7a2a', i + 1, 30 - h + 3, 2, 1); R('#8aba5a', i - 1, 30 - h + 6, 2, 1); }
  }, { noLine: true });
}

// ---------------------------------------------------------------- Hawaii

function paintHawaii(scene) {
  const GRASS = '#b8a060';
  // the chief's house: a big grass-thatched hale on a stone platform
  tex(scene, 'c9_hale', 116, 80, p => {
    const { R, A, block, cast, thatch } = p;
    cast(6, 78, 106, 5);
    block('#5a5a62', 6, 64, 104, 14); for (let i = 8; i < 108; i += 7) for (let j = 66; j < 76; j += 4) R(sh('#5a5a62', hash(i, j, 2) < 0.5 ? 0.5 : -0.6), i, j, 4, 2);
    R('#8a6a40', 18, 40, 80, 24); for (let i = 20; i < 96; i += 4) R(sh('#8a6a40', -0.6), i, 40, 1, 24);
    R('#2a1c18', 50, 46, 16, 18); A('#ffb050', 0.2, 51, 54, 14, 9);
    thatch(GRASS, 10, 2, 96, 40, { peak: 0.36 });
    R('#e8d8a0', 54, 3, 8, 2);
  });
  const mat = what => p => {
    const { R, E } = p;
    R('#c9b07a', 1, 4, 22, 10); for (let i = 1; i < 23; i += 2) R(sh('#c9b07a', -0.5), i, 4, 1, 10); R(sh('#c9b07a', 0.7), 1, 4, 22, 1);
    if (what === 'fish') { E('#6a8ab0', 11, 7, 6, 2.5); R('#6a8ab0', 16, 5, 3, 5); E(sh('#6a8ab0', 1), 9, 6, 3, 1); R(INK, 7, 7, 1, 1); }
    if (what === 'crops') { E('#8a5a8a', 7, 8, 3, 3); E('#8a5a8a', 13, 9, 3, 3); E('#c9a050', 18, 8, 2.5, 3); R('#3f8a4a', 6, 3, 2, 3); R('#3f8a4a', 12, 4, 2, 3); }
    if (what === 'game') { E('#6a4a3a', 12, 8, 7, 3.5); E(sh('#6a4a3a', 0.8), 9, 7, 3, 1.5); R('#4a3a2a', 17, 6, 3, 3); }
  };
  tex(scene, 'c9_mat', 24, 16, mat(null));
  for (const w of ['fish', 'crops', 'game']) tex(scene, 'c9_mat_' + w, 24, 16, mat(w));
  // a temple platform of dry stone, on land kept for priests and nobles
  tex(scene, 'c9_heiau', 84, 60, p => {
    const { R, A, cast } = p;
    cast(4, 58, 76, 4);
    for (let j = 0; j < 3; j++) { const x = 6 + j * 8, w = 72 - j * 16, y = 50 - j * 9; R('#5a5a62', x, y, w, 9); for (let i = x + 1; i < x + w - 3; i += 5) R(sh('#5a5a62', hash(i, j, 3) < 0.5 ? 0.6 : -0.6), i, y + 1 + (i % 2) * 3, 4, 3); R(sh('#5a5a62', 0.8), x, y, w, 1); }
    for (const x of [30, 52]) { R('#6b4630', x, 6, 3, 26); R(sh('#6b4630', 1), x, 6, 1, 26); R('#6b4630', x - 1, 4, 5, 4); R(INK, x, 5, 1, 1); R(INK, x + 2, 5, 1, 1); }   // carved posts
    R('#e8d8a0', 36, 14, 12, 18); R(sh('#e8d8a0', -0.6), 44, 14, 4, 18); A('#1a0c2a', 0.2, 36, 30, 12, 2);   // a tall wicker tower
  });
  // a double-hulled war canoe, pulled up on the beach
  tex(scene, 'c9_canoe', 76, 34, p => {
    const { R, A } = p;
    A('#1a0c2a', 0.25, 4, 30, 68, 3);
    for (const y of [12, 22]) { hull(p, 2, y, 72, 6, '#6b3a26', { bow: 2 }); R('#e8d8a0', 4, y, 66, 1); }
    for (const x of [16, 34, 52]) R('#c9a870', x, 10, 3, 14);
    mast(p, 36, 0, 14); for (let j = 0; j < 10; j++) R(j < 5 ? '#e8d8a0' : '#d8c890', 38, 1 + j, 2 + j, 1);
  });
  tex(scene, 'c9_nets', 32, 26, p => {
    const { R, cast } = p;
    cast(2, 24, 28, 2);
    R(DARKWOOD, 2, 2, 2, 22); R(DARKWOOD, 28, 2, 2, 22); R(DARKWOOD, 2, 2, 28, 2);
    for (let i = 5; i < 28; i += 3) for (let j = 5; j < 22; j++) R(GRASS, i + (j % 2), j, 1, 1);
    for (let j = 6; j < 22; j += 3) R(sh(GRASS, -0.5), 4, j, 24, 1);
  });
}

// ---------------------------------------------------------------- animals for the Ming emperor

function paintAnimals(scene) {
  const S = (key, w, h, fn) => tex(scene, key, w, h, fn);
  [0, 1].forEach(f => {
    const k = f ? '_w' : '';
    // a giraffe, from the side, facing right
    S('c9_giraffe' + k, 28, 42, ({ R, E }) => {
      const b = '#e0b060', sp = '#8a5a2a';
      E('#1a0c2a', 13, 40, 10, 2, 0.25);
      [[5, 0], [8, 1], [15, 1], [18, 0]].forEach(([x, q]) => { const up = f === q; R(sh(b, -0.6), x, 26, 2, up ? 11 : 13); R('#3a2a22', x, up ? 37 : 39, 2, 1); });
      R(b, 4, 18, 17, 9); R(sh(b, 0.7), 4, 18, 17, 2); R(sh(b, -0.7), 4, 25, 17, 2);
      for (let i = 0; i < 12; i++) R(sp, 5 + Math.floor(hash(i, 1, 5) * 14), 19 + Math.floor(hash(i, 2, 5) * 6), 2, 2);
      for (let j = 0; j < 14; j++) { R(b, 18 + Math.floor(j / 3), 18 - j, 3, 1); if (j % 4 === 1) R(sp, 19 + Math.floor(j / 3), 18 - j, 1, 2); }
      R(b, 21, 1, 6, 4); R(sh(b, 0.8), 21, 1, 6, 1); R(INK, 24, 2, 1, 1); R('#6b4630', 21, -1 + 1, 1, 2); R('#6b4630', 23, 0, 1, 1);
      R('#6b4630', 3, 19, 1, 6);
    });
    // an ostrich
    S('c9_ostrich' + k, 22, 30, ({ R, E }) => {
      E('#1a0c2a', 10, 28, 7, 1.5, 0.25);
      const legs = f ? [[8, 26], [12, 27]] : [[9, 27], [11, 26]];
      for (const [x, y] of legs) { R('#d8a080', x, 16, 1, y - 16); R('#8a5a4a', x - 1, y, 3, 1); }
      E('#2a2430', 10, 12, 7, 5); E(sh('#2a2430', 1.2), 8, 10, 3, 2); R('#f1ece0', 2, 11, 4, 3); R('#f1ece0', 15, 13, 3, 2);
      R('#d8a080', 15, 2, 2, 9); E('#d8a080', 17, 2, 2, 1.5); R('#c9806a', 19, 2, 2, 1); R(INK, 17, 1, 1, 1);
    });
    // a zebra
    S('c9_zebra' + k, 30, 22, ({ R }) => {
      const w = '#f1ece0';
      R('#1a0c2a', 6, 20, 18, 1);
      [[6, 0], [9, 1], [18, 1], [21, 0]].forEach(([x, q]) => { const up = f === q; R(w, x, 12, 2, up ? 6 : 8); R(INK, x, 14, 2, 1); R(INK, x, up ? 18 : 20, 2, 1); });
      R(w, 5, 6, 19, 7); R(sh(w, -0.8), 5, 11, 19, 2);
      for (let i = 7; i < 23; i += 3) R(INK, i, 6, 1, 6);
      R(w, 21, 2, 4, 6); R(w, 23, 1, 6, 4); R(INK, 22, 0, 2, 7); R(INK, 26, 2, 1, 1); R(INK, 28, 3, 1, 2); for (let j = 2; j < 7; j += 2) R(INK, 21, j, 3, 1);
      R(INK, 3, 6, 2, 5);
    });
  });
}

// ---------------------------------------------------------------- small things

function paintSmall(scene) {
  const S = (key, w, h, fn, o) => tex(scene, key, w, h, fn, o);
  S('c9_broth', 12, 12, ({ R, A }) => { R('#c9a870', 1, 5, 10, 6); R(sh('#c9a870', 0.8), 1, 5, 10, 1); R('#e8c88a', 2, 5, 8, 2); R(sh('#c9a870', -1), 2, 10, 8, 1); A('#ffffff', 0.5, 4, 0, 1, 4); A('#ffffff', 0.5, 7, 1, 1, 3); });
  S('c9_fish', 14, 10, ({ R, E }) => { E('#6a8ab0', 6, 5, 5.5, 3); R('#6a8ab0', 11, 2, 3, 6); E(sh('#6a8ab0', 1), 5, 4, 3, 1); R(INK, 3, 4, 1, 1); });
  S('c9_crops', 12, 12, ({ R, E }) => { E('#8a5a8a', 4, 8, 3, 3); E('#c9a050', 8, 8, 3, 3); R('#3f8a4a', 3, 2, 2, 4); R('#3f8a4a', 8, 2, 2, 4); E(sh('#8a5a8a', 1), 3, 7, 1, 1); });
  S('c9_game', 14, 10, ({ R, E }) => { E('#6a4a3a', 7, 6, 6, 3); E(sh('#6a4a3a', 0.8), 5, 5, 3, 1); R('#4a3a2a', 11, 3, 3, 3); R('#3a2a22', 3, 8, 1, 2); R('#3a2a22', 10, 8, 1, 2); });
  S('c9_ripple', 14, 14, ({ E }) => { E('#b06bff', 7, 7, 6, 6, 0.5); E('#c9b8ff', 7, 7, 4, 4); E('#ffffff', 7, 7, 2, 2); });
  S('c9_goal', 13, 11, ({ R }) => {
    R('#ffd75e', 0, 4, 7, 3);
    for (let c = 6; c <= 12; c++) { const h = 12 - c; R('#ffd75e', c, 5 - h, 1, 2 * h + 1); }
    R('#fff2b0', 1, 5, 9, 1);
  });
  [0, 1].forEach(f => S('c9_tear' + (f ? '2' : ''), 22, 30, ({ R, E }) => {
    E('#3a1a6a', 11, 15, 9, 14, 0.5);
    for (let j = 1; j < 29; j++) { const x = 11 + Math.round(Math.sin(j / 3 + f) * 3); R('#b06bff', x - 1, j, 3, 1); R('#ffffff', x, j, 1, 1); }
    for (let i = 0; i < 6; i++) R(i % 2 ? '#c9b8ff' : '#7df0ff', Math.floor(hash(i, f, 1) * 20), Math.floor(hash(i, 4, f) * 28), 1, 1);
  }, { noLine: true }));
  // pictures for the minigames
  S('c9_crate_icon', 26, 20, ({ planks, R }) => { planks('#a07850', 1, 2, 24, 17); R('#c9a870', 1, 2, 24, 1); });
  S('c9_portrait', 60, 56, ({ R, E, A }) => {
    R(GOLD, 0, 0, 60, 56); R(sh(GOLD, -1), 58, 0, 2, 56); R(sh(GOLD, 1), 0, 0, 60, 1);
    R('#3a4a3a', 3, 3, 54, 50); A('#c9a870', 0.2, 3, 3, 54, 20);
    R('#7a2a3a', 14, 34, 32, 19); R(sh('#7a2a3a', 0.6), 14, 34, 4, 19);
    E('#e8b890', 30, 22, 11, 13); E(sh('#e8b890', -0.6), 36, 24, 4, 8); R('#3a2a22', 19, 10, 22, 6);
    R('#2a1c18', 24, 20, 3, 2); R('#2a1c18', 33, 20, 3, 2); R(sh('#e8b890', -0.8), 29, 22, 2, 8); R('#9a4a4a', 26, 31, 8, 1);
  }, { noLine: true });
  S('c9_fly', 6, 5, ({ R, A }) => { R('#1e1a24', 1, 2, 4, 2); R('#1e1a24', 0, 1, 1, 1); A('#c9d8e8', 0.7, 2, 0, 2, 2); });
  S('c9_caravel_icon', 22, 20, ({ R }) => { R('#8a5a30', 2, 14, 18, 4); R('#8a5a30', 0, 12, 4, 3); R(DARKWOOD, 10, 2, 1, 12); R(SAIL, 5, 3, 10, 8); R('#b8312a', 9, 5, 3, 4); });
  S('c9_drum', 20, 22, ({ R, E }) => { R('#6b4630', 4, 6, 12, 14); R(sh('#6b4630', 0.8), 4, 6, 2, 14); R(sh('#6b4630', -0.9), 14, 6, 2, 14); E('#e8d8a0', 10, 6, 6, 2.5); for (let i = 5; i < 16; i += 3) R('#c9a870', i, 9, 1, 10); });
  S('c9_canoe_icon', 40, 16, ({ R }) => { R('#6b3a26', 2, 10, 36, 3); R('#6b3a26', 0, 8, 3, 3); R('#6b3a26', 37, 8, 3, 3); R(DARKWOOD, 19, 0, 1, 10); R('#e8d8a0', 20, 1, 6, 7); });
  // boss bullets: puffs of the bad air that doctors blamed, and rats
  S('c9_puff', 10, 10, ({ E }) => { E('#5a7a4a', 5, 5, 4.5, 4.5, 0.6); E('#8aaa6a', 4, 4, 2.5, 2.5, 0.8); E('#c8e0a0', 3, 3, 1, 1); }, { noLine: true });
  S('c9_rat', 14, 8, ({ R, E }) => { E('#5a5058', 6, 4, 5, 2.5); E(sh('#5a5058', 1), 5, 3, 2, 1); R('#5a5058', 10, 2, 3, 3); R('#ff8a8a', 12, 3, 1, 1); R(INK, 11, 2, 1, 1); R('#c9a0a0', 0, 4, 2, 1); R('#c9a0a0', 9, 1, 1, 1); });
}

// ---------------------------------------------------------------- people

const BRASS = '#c08a3a', STEEL = '#b5c7d8';
const compassItem = (P, E) => { E('#8a5a30', 1.5, 21, 3, 3); E('#efe2bc', 1.5, 21, 2, 2, true); P('#b8312a', 1, 19, 1, 2, true); };
const mapItem = (P) => { P('#efe2bc', 0, 18, 5, 6); P('#3f86b5', 0, 19, 2, 3, true); P('#8a6a3a', 2, 20, 2, 2, true); };
const coins = (P, E) => { E('#8a5a3a', 1.5, 22, 2.5, 2.5); P(GOLD, 0, 20, 3, 1, true); };
const lance = (P) => { P(WOOD, 21, -2, 1, 30); P(STEEL, 21, -4, 1, 3, true); P('#b8312a', 21, 4, 1, 4, true); };
const oar = (P) => { P(WOOD, 21, 0, 1, 26); P('#c9a870', 20, 22, 3, 6); };
const bowl = (P, E) => { E('#c9a870', 1.5, 21, 3, 1.5); P('#e8c88a', 0, 20, 4, 1, true); };
const vase = (P, E) => { E('#f1ece0', 1.5, 21, 2.5, 3); P('#3f6aa8', 0, 21, 4, 1, true); P('#3f6aa8', 1, 18, 1, 2); };
const spear = (P) => { P(WOOD, 21, 2, 1, 26); P(STEEL, 20, -1, 3, 3); P('#ffffff', 21, -1, 1, 2, true); };
const plant = (P, E) => { P('#8a5a3a', 0, 21, 4, 4); E('#3f8a4a', 2, 19, 3, 2.5); };
const quill = (P) => { P('#f4f1e8', 1, 16, 1, 7); P(INK, 1, 23, 1, 1); };
const palette = (P, E) => { E('#c9a870', 1.5, 21, 3, 2); P('#b8312a', 0, 20, 1, 1, true); P('#3f6fa8', 2, 20, 1, 1, true); P('#3f8a4a', 1, 22, 1, 1, true); };
const trowel = (P) => { P(WOOD, 1, 20, 1, 3); P(STEEL, 0, 23, 3, 2); };
const astrolabeItem = (P, E) => { E(BRASS, 21, 18, 3, 3); E('#7a5a2a', 21, 18, 1.5, 1.5, true); P(BRASS, 21, 14, 1, 2); };
const adze = (P) => { P(WOOD, 21, 6, 1, 18); P(STEEL, 19, 5, 4, 2); };
const fishItem = (P, E) => { E('#6a8ab0', 1.5, 22, 2, 3.5); P('#6a8ab0', 0, 25, 4, 1); };
const club = (P) => { P('#6b4630', 21, 4, 2, 22); P('#4a2a1a', 20, 2, 4, 6); };
const caneItem = (P) => { P('#5a9a3a', 1, 10, 1, 16); P('#8aba5a', 0, 12, 1, 2, true); };
const carving = (P, E) => { P('#6b4630', 0, 18, 4, 7); P(INK, 1, 19, 1, 1, true); P(INK, 2, 19, 1, 1, true); P('#e8d8a0', 0, 23, 4, 1, true); };
// a band of yellow and red feathers over the hair
const featherBand = (P, E, o, back, k) => { E(k.hair, 11.5, 7.5, 6, 4.5, false, 9); for (let i = 6; i < 18; i++) P(i % 2 ? '#d8b040' : '#b8312a', i, 7, 1, 2, true); k.locks(); };
const flaskItem = (P, E) => { E('#5a8a5a', 1.5, 22, 2, 2.5); P('#8a6a3a', 1, 18, 1, 2); };

export const CAST = {
  // Genoa
  c9_mapmaker: { skin: 'fair', robe: '#3f5a7a', hat: 'cap', hatCol: '#7a2a3a', beard: '#8a8a8a', collar: '#f1ece0', item: mapItem },
  c9_taxman: { skin: 'fair', robe: '#7a2a3a', hat: 'cap', hatCol: '#22202e', collar: '#f1ece0', trim: GOLD, item: coins },
  c9_knight: { skin: 'pale', tunic: '#b8312a', armor: true, legs: '#8a94a0', hat: 'helmet', boots: '#5a5a64', item: lance },
  c9_merchant: { skin: 'fair', robe: '#6a5a3a', hat: 'cap', hatCol: '#3f6a4a', moustache: '#5a3a26', sash: GOLD, item: 'scroll' },
  c9_compassmaker: { skin: 'tan', tunic: '#5a6a7a', legs: '#4a4458', hat: 'cap', hatCol: '#8a5a30', beard: '#3a2a22', item: compassItem },
  c9_venetian: { skin: 'fair', robe: '#7a3f8a', hat: 'cap', hatCol: '#b8312a', collar: GOLD, trim: GOLD, item: 'book' },
  c9_patroness: { skin: 'fair', robe: '#7a3f8a', hat: 'longhair', hair: '#1e1a24', collar: GOLD, trim: GOLD },
  c9_columbus: { skin: 'pale', tunic: '#3f5a8a', legs: '#5a4630', hat: 'cap', hatCol: '#b8312a', hair: '#b8622a', collar: '#f1ece0', boots: '#3a2a22', item: mapItem },
  c9_vivaldi: { skin: 'tan', tunic: '#3f6a8a', legs: '#5a4630', hat: 'cap', hatCol: '#b8312a', beard: '#c8c8c8', boots: '#3a2a22', item: 'scroll' },
  c9_vivaldi2: { skin: 'tan', tunic: '#3f6a8a', legs: '#5a4630', hat: 'band', hatCol: '#b8312a', moustache: '#5a3a26', boots: '#3a2a22', item: oar },
  c9_watchman: { skin: 'fair', tunic: '#5a5a64', legs: '#3a3a52', hat: 'helmet', moustache: '#3a2a22', item: spear },
  c9_oarsman: { skin: 'brown', tunic: '#c9b48a', legs: '#5a4630', hat: 'band', hatCol: '#3f6fa8', item: oar },
  c9_sailorboy: { skin: 'brown', tunic: '#c9b48a', legs: '#5a4630', hat: 'band', hatCol: '#f4f1e8' },
  c9_envoy: { skin: 'tan', robe: '#5a2a6a', vest: GOLD, hat: 'cap', hatCol: GOLD, beard: '#2a1c18', beard2: 1, trim: GOLD, collar: '#f1ece0' },
  // the Ming fleet
  c9_zhenghe: { skin: 'tan', robe: '#b8312a', vest: GOLD, hat: 'cap', hatCol: INK, trim: GOLD, sash: '#2f7a5a', item: 'sword' },
  c9_messenger: { skin: 'tan', robe: '#2f5a7a', hat: 'cap', hatCol: INK, moustache: '#1e1a24', collar: '#f4f1e8', item: 'scroll' },
  c9_trader: { skin: 'tan', tunic: '#3f6fa8', legs: '#4a4458', hat: 'kasa', item: vase },
  c9_navigator: { skin: 'tan', robe: '#4a5a7a', hat: 'cap', hatCol: INK, beard: '#c8c8c8', item: compassItem },
  c9_gardener: { skin: 'tan', tunic: '#5a7a3a', legs: '#5a4630', hat: 'kasa', item: plant },
  c9_soldier: { skin: 'tan', tunic: '#8a2a2a', armor: true, legs: '#3a3a52', hat: 'helmet', moustache: '#1e1a24', item: spear, boots: '#2a1c18' },
  c9_official: { skin: 'fair', robe: '#2f7a5a', hat: 'cap', hatCol: INK, beard: '#3a2a22', collar: '#f4f1e8', item: 'book' },
  c9_ruler: { skin: 'dark', robe: '#e8d8a0', hat: 'turban', hatCol: '#f1ece0', beard: '#1e1a24', sash: '#b8312a', trim: GOLD },
  // the plague
  c9_sister: { skin: 'fair', robe: '#f1ece0', hat: 'hood', hatCol: '#22202e', collar: '#f4f1e8', item: bowl },
  c9_sister2: { skin: 'fair', robe: '#e8e0cc', hat: 'hood', hatCol: '#3a3a4a', collar: '#f4f1e8', item: 'tray' },
  c9_venette: { skin: 'fair', robe: '#2a2a34', hat: 'hood', hatCol: '#2a2a34', collar: '#f1ece0', item: quill },
  c9_alwardi: { skin: 'tan', robe: '#f1ece0', vest: '#3f6a4a', hat: 'turban', hatCol: '#f1ece0', beard: '#3a2a22', beard2: 1, item: 'book' },
  c9_friar: { skin: 'fair', robe: '#6a5a46', hat: 'hood', hatCol: '#6a5a46', sash: '#c9b48a', item: 'staff' },
  c9_seller: { skin: 'fair', tunic: '#8a3a3a', legs: '#4a4458', hat: 'scarf', hatCol: '#e8d8a0', item: 'tray' },
  c9_schoolmaster: { skin: 'fair', robe: '#4a4458', hat: 'cap', hatCol: '#22202e', beard: '#c8c8c8', beard2: 1, item: 'book' },
  c9_youngscholar: { skin: 'fair', robe: '#8c6840', hair: '#b88a40', collar: '#f1ece0', item: 'book' },
  c9_doctor: { skin: 'fair', robe: '#5a2a3a', hat: 'cap', hatCol: '#22202e', beard: '#5a4630', collar: '#f1ece0', item: flaskItem },
  c9_peasant: { skin: 'tan', tunic: '#7a6a52', legs: '#5a4630', hat: 'hood', hatCol: '#5a6a4a', beard: '#5a3a26', item: 'hammer' },
  // Florence
  c9_bru: { skin: 'fair', robe: '#7a2a2a', hat: 'cap', hatCol: '#b8312a', collar: '#f1ece0', item: 'scroll' },
  c9_giotto: { skin: 'fair', tunic: '#3f6fa8', legs: '#7a5a3a', hat: 'cap', hatCol: '#7a2a3a', item: 'brush' },
  c9_cimabue: { skin: 'fair', robe: '#5a3a5a', hat: 'cap', hatCol: '#22202e', beard: '#c8c8c8', item: palette },
  c9_petrarch: { skin: 'fair', robe: '#b8312a', hat: 'hood', hatCol: '#b8312a', collar: '#f1ece0', item: 'book' },
  c9_banker: { skin: 'fair', robe: '#2f4a7a', hat: 'cap', hatCol: '#22202e', trim: GOLD, collar: '#f1ece0', item: coins },
  c9_painter: { skin: 'fair', tunic: '#8a6a3a', legs: '#3f5a3a', hat: 'cap', hatCol: '#3f6a4a', moustache: '#5a3a26', item: 'brush' },
  c9_mason: { skin: 'tan', tunic: '#a8a090', legs: '#5a5048', hat: 'cap', hatCol: '#e8e0cc', beard: '#5a3a26', item: trowel },
  c9_traveler: { skin: 'pale', tunic: '#5a6a4a', legs: '#5a4630', hat: 'brim', hatCol: '#5a4630', beard: '#a87a3a', boots: '#3a2a22', item: 'staff' },
  // Portugal
  c9_henry: { skin: 'fair', robe: '#22202e', hat: 'cap', hatCol: '#22202e', moustache: '#3a2a22', collar: GOLD, trim: GOLD, item: astrolabeItem },
  c9_clerk: { skin: 'fair', robe: '#5a4a3a', hat: 'cap', hatCol: '#3a3a44', collar: '#f1ece0', item: 'book' },
  c9_shipwright: { skin: 'tan', tunic: '#8a6a4a', legs: '#4a4458', hat: 'band', hatCol: '#b8312a', beard: '#3a2a22', item: adze },
  c9_navnav: { skin: 'tan', tunic: '#2f4a7a', legs: '#5a4630', hat: 'cap', hatCol: '#7a2a3a', beard: '#3a2a22', boots: '#3a2a22', item: astrolabeItem },
  c9_captain: { skin: 'tan', tunic: '#b8312a', legs: '#3a3a52', hat: 'cap', hatCol: GOLD, beard: '#2a1c18', boots: '#3a2a22', item: 'sword' },
  c9_genoese: { skin: 'tan', tunic: '#f1ece0', legs: '#3f6fa8', hat: 'band', hatCol: '#b8312a', moustache: '#3a2a22', item: oar },
  c9_castilian: { skin: 'fair', robe: '#7a2a2a', vest: GOLD, hat: 'cap', hatCol: '#22202e', beard: '#2a1c18', trim: GOLD, collar: '#f1ece0' },
  c9_colonist: { skin: 'fair', tunic: '#6a7a4a', legs: '#5a4630', hat: 'brim', hatCol: '#c9a860', item: caneItem },
  // Hawaii
  c9_chief: { skin: 'brown', robe: '#d8b040', vest: '#b8312a', hat: featherBand, hair: '#1e1a24', trim: '#b8312a' },
  c9_fisher: { skin: 'brown', hatCol: '#f4f1e8', tunic: '#c9a870', legs: '#8a6a3a', hat: 'band', hair: '#1e1a24', item: fishItem },
  c9_farmer: { skin: 'brown', tunic: '#b89a68', legs: '#7a5a3a', hat: 'band', hatCol: '#5a8a3a', hair: '#1e1a24', item: 'hammer' },
  c9_hunter: { skin: 'brown', tunic: '#8a6a40', legs: '#5a4630', hat: 'topknot', hair: '#1e1a24', item: spear },
  c9_hguard: { skin: 'dark', tunic: '#b8312a', legs: '#c9a870', hat: 'topknot', hair: '#1e1a24', item: club },
  c9_priest: { skin: 'brown', robe: '#f1ece0', hat: 'band', hatCol: '#e8d8a0', hair: '#c8c8c8', beard: '#c8c8c8', item: 'staff' },
  c9_keeper: { skin: 'brown', robe: '#c9a870', hat: 'longhair', hair: '#c8c8c8', beard: '#c8c8c8', beard2: 1, collar: '#e8d8a0' },
  c9_weaver: { skin: 'brown', tunic: '#d8c890', legs: '#a8885a', hat: 'longhair', hair: '#1e1a24' },
  c9_warrior: { skin: 'dark', tunic: '#6b3a26', legs: '#c9a870', hat: 'topknot', hair: '#1e1a24', item: club },
  c9_voyager: { skin: 'brown', tunic: '#a8885a', legs: '#7a5a3a', hat: 'band', hatCol: '#e8d8a0', hair: '#c8c8c8', beard: '#c8c8c8', item: oar },
  c9_maori: { skin: 'brown', robe: '#8a6a4a', hat: 'topknot', hair: '#1e1a24', collar: '#e8d8a0', trim: '#2a1c18', item: carving },
  // the cutscenes
  c9_rider: { skin: 'tan', tunic: '#5a3a2a', legs: '#3a3a52', hat: 'turban', hatCol: '#e8e0cc', moustache: '#1e1a24', item: 'sword', boots: '#2a1c18' },
};

// ---------------------------------------------------------------- the boss

function paintBoss(scene) {
  // The Great Pestilence: a dark hooded shape in a cloud of bad air, with rats.
  tex(scene, 'c9_pestilence', 64, 64, ({ R, E, A }) => {
    E('#1a0c2a', 32, 61, 26, 3, 0.35);
    E('#4a5a3a', 32, 34, 30, 26, 0.35); E('#6a7a4a', 24, 26, 14, 10, 0.3); E('#6a7a4a', 44, 40, 12, 9, 0.3);
    const robe = '#2a2430';
    for (let j = 0; j < 44; j++) { const half = 6 + Math.round(j * 0.45); R(robe, 32 - half, 14 + j, half * 2, 1); R(sh(robe, 1.2), 32 - half, 14 + j, 2, 1); R(sh(robe, -1), 32 + half - 3, 14 + j, 3, 1); }
    for (let i = 10; i < 54; i += 4) R(robe, i, 58, 3, 2 + (i % 8 ? 0 : 2));   // ragged hem
    E(robe, 32, 14, 11, 11); E(sh(robe, 1), 28, 10, 4, 4);
    E('#0e0a12', 32, 17, 7, 7);
    E('#c8ff8a', 29, 16, 1.5, 1.5); E('#c8ff8a', 35, 16, 1.5, 1.5); A('#c8ff8a', 0.3, 26, 14, 12, 5);
    R(sh(robe, 0.6), 8, 32, 10, 4); R(sh(robe, 0.6), 46, 32, 10, 4);
    R('#c8c0b0', 4, 34, 4, 2); R('#c8c0b0', 56, 34, 4, 2);
    for (const [x, y, fl] of [[10, 54, 1], [44, 56, 0], [20, 58, 0]]) { E('#5a5058', x + 4, y, 4, 2); R('#5a5058', fl ? x - 1 : x + 8, y - 1, 2, 2); R('#ff8a8a', fl ? x - 1 : x + 9, y - 1, 1, 1); R('#c9a0a0', fl ? x + 8 : x - 2, y, 3, 1); }
  });
}

export function paintArt(scene) {
  paintGenoa(scene);
  paintFleet(scene);
  paintPlague(scene);
  paintFlorence(scene);
  paintPortugal(scene);
  paintHawaii(scene);
  paintAnimals(scene);
  paintSmall(scene);
  paintBoss(scene);
  paintPeople(scene, CAST);
}

// ================================================================ wear on the paving
//
// One picture the size of the map, laid over the paving stones (made again each
// time you enter a place, so only one is ever kept): the shade thrown by walls
// and buildings, damp and moss along the water, cracks, worn patches, puddles
// and drains. Nothing here blocks the way.

const FX_SHADE = '#1a0c2a', FX_LIGHT = '#fff4d8';

export function paintFloor(scene, key, rows) {
  if (scene.textures.exists(key)) scene.textures.remove(key);
  const cols = Math.max(...rows.map(r => r.length)), T = 16;
  const at = (x, y) => (rows[y] || '')[x];
  const tall = ch => ch === 'X' || ch === 'T' || ch === 'E' || ch === 'H';
  const wet = ch => ch === '~' || ch === 'E';
  tex(scene, key, cols * T, rows.length * T, ({ R, A, E }) => {
    for (let y = 0; y < rows.length; y++) for (let x = 0; x < cols; x++) {
      if (at(x, y) !== '_') continue;
      const px = x * T, py = y * T, r = hash(x, y, 31), r2 = hash(x, y, 57), r3 = hash(x, y, 83);
      // broad lighter and darker stretches, so no two parts of a street look alike
      const n = (Math.sin(x * 0.7 + 1.3) + Math.sin(y * 0.9 + x * 0.25) + Math.sin((x + y) * 0.37)) / 3;
      if (n > 0.12) A(FX_LIGHT, Math.min(0.13, n * 0.2), px, py, T, T); else if (n < -0.12) A(FX_SHADE, Math.min(0.11, -n * 0.17), px, py, T, T);
      // shade thrown by walls and buildings: the light comes from the top left
      if (tall(at(x, y - 1))) { A(FX_SHADE, 0.3, px, py, T, 2); A(FX_SHADE, 0.2, px, py + 2, T, 3); A(FX_SHADE, 0.1, px, py + 5, T, 4); }
      if (tall(at(x - 1, y))) { A(FX_SHADE, 0.26, px, py, 2, T); A(FX_SHADE, 0.16, px + 2, py, 3, T); A(FX_SHADE, 0.08, px + 5, py, 3, T); }
      else if (tall(at(x - 1, y - 1)) && !tall(at(x, y - 1))) { A(FX_SHADE, 0.16, px, py, 4, 3); A(FX_SHADE, 0.08, px, py + 3, 3, 3); }
      if (tall(at(x + 1, y))) A(FX_LIGHT, 0.14, px + T - 1, py, 1, T);
      // damp stone and moss where the paving meets the water or the foot of a wall
      const below = at(x, y + 1);
      if (wet(below) || below === 'v' || tall(below)) {
        A(FX_SHADE, 0.1, px, py + T - 5, T, 2); A(FX_SHADE, 0.18, px, py + T - 3, T, 3);
        for (let i = 0; i < 6; i++) { const h = hash(px + i, y, 3); if (h < 0.55) R(h < 0.25 ? '#4a7a3a' : '#6a9a4a', px + Math.floor(hash(px + i, y, 4) * 15), py + T - 1 - (h < 0.18 ? 1 : 0), 1 + (h < 0.1 ? 1 : 0), 1); }
        continue;
      }
      if (r < 0.06) {            // a crack running across the stones
        let cx = px + 2 + Math.floor(r2 * 5), cy = py + 3 + Math.floor(r3 * 6);
        for (let i = 0; i < 9; i++) { A(FX_SHADE, 0.5, cx, cy, 1, 1); A(FX_LIGHT, 0.3, cx, cy + 1, 1, 1); cx++; if (hash(cx, cy, 9) < 0.45) cy += hash(cx, cy, 11) < 0.5 ? 1 : -1; }
      } else if (r < 0.11) {     // stone worn pale by feet
        E(FX_LIGHT, px + 8, py + 8, 6.5, 4, 0.14); E(FX_LIGHT, px + 7, py + 7, 3.5, 2, 0.12);
      } else if (r < 0.15) {     // an old stain
        E(FX_SHADE, px + 7, py + 9, 5.5, 3, 0.1); E(FX_SHADE, px + 6, py + 9, 2.5, 1.5, 0.1);
      } else if (r < 0.166) {    // a puddle holding a bit of sky
        const cx = px + 8, cy = py + 9;
        E(FX_SHADE, cx, cy + 1, 6.5, 3.2, 0.25); E('#4a6488', cx, cy, 6, 2.8, 0.8); E('#8ab0d8', cx - 1, cy - 1, 3.5, 1.2, 0.7); A('#f4fbff', 0.85, cx - 3, cy - 1, 2, 1);
      } else if (r < 0.176) {    // an iron drain
        R('#3a3640', px + 4, py + 5, 8, 7); R('#6a6674', px + 4, py + 5, 8, 1); R('#22202a', px + 4, py + 11, 8, 1);
        for (let i = 0; i < 3; i++) R('#0e0a14', px + 5 + i * 2 + (i ? 1 : 0), py + 7, 1, 4);
        A(FX_SHADE, 0.25, px + 5, py + 12, 8, 1); A(FX_SHADE, 0.2, px + 12, py + 6, 1, 7);
      } else if (r < 0.21) {     // grit and straw
        for (let i = 0; i < 4; i++) A(i % 2 ? '#8a7a5a' : '#e8d8a0', 0.7, px + 2 + Math.floor(hash(x + i, y, 13) * 12), py + 2 + Math.floor(hash(x, y + i, 17) * 12), 1 + (i === 1 ? 1 : 0), 1);
      } else if (r < 0.228) {    // a tuft of grass between two stones
        const gx = px + 3 + Math.floor(r2 * 9), gy = py + 7;
        R('#4a7a3a', gx, gy, 1, 2); R('#6a9a4a', gx + 1, gy - 1, 1, 3); R('#4a7a3a', gx + 2, gy, 1, 2); A(FX_SHADE, 0.2, gx, gy + 2, 4, 1);
      }
    }
  }, { noLine: true });
  return key;
}

// ================================================================ minigame panels
//
// Each minigame gets one painted backdrop that fills the inside of the panel
// (painted the first time the game is opened, then kept), plus a few pieces
// with their own shading. The paint functions use screen coordinates.

const PX = 42, PY = 26, PW = 396, PH = 218;

function panel(scene, key, paint, fade = 196) {
  tex(scene, key, PW, PH, p => {
    const { R, A, c } = p;
    c.save(); c.translate(-PX, -PY);
    p.grad = (x, y, w, h, top, bot, step = 2) => { for (let j = 0; j < h; j += step) R(mixc(top, bot, j / Math.max(1, h - step)), x, y + j, w, Math.min(step, h - j)); };
    p.path = pts => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); };
    p.poly = (col, pts, a = 1) => { c.globalAlpha = a; c.fillStyle = col; p.path(pts); c.fill(); c.globalAlpha = 1; };
    p.inside = (pts, fn) => { c.save(); p.path(pts); c.clip(); fn(); c.restore(); };
    // big soft ellipses (glows, shadows) are filled as one shape, not pixel by pixel
    const dot = p.E;
    p.E = (col, cx, cy, rx, ry, a = 1) => { if (rx * ry < 150) return dot(col, cx, cy, rx, ry, a); c.globalAlpha = a; c.fillStyle = col; c.beginPath(); c.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); c.fill(); c.globalAlpha = 1; };
    p.plaque = (x, y, w, h) => { A('#0a0612', 0.55, x, y, w, h); A('#ffe6a8', 0.25, x, y + h, w, 1); A('#000000', 0.5, x, y, w, 1); };
    paint(p);
    // the title plate, a darker foot for the message line, the frame's inner shadow
    A('#0a0612', 0.6, PX, PY, PW, 20); A('#0a0612', 0.3, PX, PY + 20, PW, 2); A('#ffe6a8', 0.2, PX, PY + 22, PW, 1);
    for (let j = fade; j < PY + PH; j += 2) A('#0a0612', Math.min(0.62, (j - fade) / 26 * 0.62), PX, j, PW, 2);
    A('#000000', 0.5, PX, PY, PW, 2); A('#000000', 0.25, PX, PY + 2, PW, 2); A('#000000', 0.5, PX, PY, 2, PH); A('#000000', 0.25, PX + 2, PY, 2, PH);
    A('#ffe6a8', 0.18, PX, PY + PH - 1, PW, 1); A('#ffe6a8', 0.18, PX + PW - 1, PY, 1, PH);
    for (const [x, y] of [[PX + 4, PY + 4], [PX + PW - 7, PY + 4], [PX + 4, PY + PH - 7], [PX + PW - 7, PY + PH - 7]]) { R('#8a6a2a', x, y, 3, 3); R('#ffe08a', x, y, 1, 1); R('#3a2808', x + 2, y + 2, 1, 1); }
    c.restore();
  }, { noLine: true });
  return key;
}

const P9 = {
  // a warehouse on the quay of Genoa: stone wall, two arches on the harbour, a plank floor
  sort: p => {
    const { R, A, E } = p;
    p.grad(PX, PY, PW, 126, '#8e7e68', '#5c5044', 3);
    for (let y = PY + 2; y < 152; y += 11) { A('#2a2018', 0.28, PX, y + 10, PW, 1); A('#fff4d8', 0.07, PX, y, PW, 1); for (let x = PX + ((y / 11) % 2 ? 6 : 22); x < PX + PW; x += 32) A('#2a2018', 0.25, x, y, 1, 10); }
    for (let i = 0; i < 140; i++) A(i % 2 ? '#2a2018' : '#fff4d8', 0.12, PX + hash(i, 1, 71) * PW, PY + hash(i, 2, 72) * 124, 2, 1);
    for (const ax of [58, 352]) {                                    // an arch, the harbour beyond it
      const w = 70, top = 54, bot = 132;
      const ARCH = [[ax, bot], [ax, top + 22], [ax + 6, top + 9], [ax + 18, top + 1], [ax + 35, top - 2], [ax + 52, top + 1], [ax + 64, top + 9], [ax + w, top + 22], [ax + w, bot]];
      p.poly('#3a3028', ARCH.map(([x, y]) => [x + (x < ax + 35 ? -4 : 4), y < bot ? y - 4 : y]));
      p.poly('#b8a88c', ARCH.map(([x, y]) => [x + (x < ax + 35 ? -3 : 3), y < bot ? y - 3 : y]));
      p.inside(ARCH, () => {
        p.grad(ax, top - 4, w, 54, '#6aa0d8', '#f4d8a8', 2); p.grad(ax, top + 50, w, 30, '#3a78a8', '#1c4468', 2);
        A('#fff4d8', 0.5, ax, top + 50, w, 1);
        E('#ffffff', ax + 20, top + 16, 14, 3, 0.6); E('#ffffff', ax + 48, top + 26, 12, 2.5, 0.5);
        const sx = ax + 14;                                           // a galley at anchor
        R('#5a3a26', sx, top + 54, 44, 5); R('#8a5a30', sx, top + 54, 44, 1); R('#3a2414', sx + 20, top + 18, 2, 36); R('#3a2414', sx + 6, top + 22, 34, 1);
        R('#efe3c4', sx + 8, top + 24, 28, 22); R('#cdbd98', sx + 30, top + 24, 6, 22); R('#fff8e0', sx + 8, top + 24, 4, 22); R('#b8312a', sx + 19, top + 28, 4, 12); R('#b8312a', sx + 14, top + 32, 14, 4);
        A('#0a1830', 0.35, sx - 2, top + 60, 50, 2);
        for (let i = 0; i < 12; i++) A('#bfe0f4', 0.3, ax + hash(i, ax, 73) * w, top + 62 + hash(i, 2, 74) * 16, 6, 1);
        A('#000000', 0.4, ax, top - 4, w, 8); A('#000000', 0.3, ax, top, 5, 80);
      });
      R('#c9b89a', ax - 6, bot, w + 12, 4); R('#6a5c4c', ax - 6, bot + 3, w + 12, 1); A('#000000', 0.25, ax - 4, bot + 4, w + 8, 3);
    }
    R('#2a2018', 239, PY, 1, 28); E('#ffb050', 240, 66, 60, 40, 0.07); E('#ffb050', 240, 62, 26, 18, 0.1);      // a lantern on its chain
    R('#3a3028', 235, 52, 10, 14); R('#ffd58a', 237, 54, 6, 10); R('#fff2c0', 238, 56, 2, 5); R('#6a5c4c', 234, 51, 12, 2); R('#6a5c4c', 234, 65, 12, 2);
    // the floor: planks running toward you
    p.grad(PX, 152, PW, 92, '#8a6240', '#4e341e', 2);
    A('#000000', 0.35, PX, 152, PW, 3); A('#000000', 0.15, PX, 155, PW, 4);
    for (let i = -8; i <= 8; i++) { const x0 = 240 + i * 26, x1 = 240 + i * 46; for (let y = 152; y < 244; y++) { const x = x0 + (x1 - x0) * (y - 152) / 92; A('#2a180c', 0.45, x, y, 1, 1); A('#ffe6a8', 0.1, x + 1, y, 1, 1); } }
    for (let i = 0; i < 50; i++) A('#2a180c', 0.2, PX + hash(i, 5, 75) * PW, 156 + hash(i, 6, 76) * 86, 10, 1);
    // goods waiting on both sides: sacks and silk to the left, wool bales to the right
    const sack = (x, y, col) => { E('#000000', x + 2, y + 9, 12, 3, 0.3); E(col, x, y, 10, 9); E(sh(col, 0.8), x - 3, y - 3, 4, 3); E(sh(col, -0.9), x + 4, y + 4, 5, 4, 0.6); R(sh(col, -1.2), x - 3, y - 10, 6, 3); R('#8a6a3a', x - 3, y - 8, 6, 1); };
    sack(66, 148, '#c9a870'); sack(88, 150, '#b89058'); sack(76, 136, '#d8b880');
    for (const [x, y, col] of [[110, 140, '#b8312a'], [110, 147, '#3f6aa8'], [110, 154, '#d9a43a']]) { R(col, x, y, 26, 6); R(sh(col, 0.9), x, y, 26, 1); R(sh(col, -1), x, y + 5, 26, 1); E(sh(col, -0.6), x + 26, y + 3, 2, 3); }
    A('#000000', 0.3, 108, 160, 32, 2);
    const bale = (x, y) => { A('#000000', 0.3, x + 3, y + 18, 30, 3); R('#e8e0cc', x, y, 30, 18); R('#fffaf0', x, y, 30, 2); R('#b8ae98', x, y + 15, 30, 3); R('#b8ae98', x + 27, y, 3, 18); R('#8a6a3a', x + 8, y, 2, 18); R('#8a6a3a', x + 20, y, 2, 18); for (let i = 0; i < 8; i++) A('#b8ae98', 0.6, x + 2 + hash(i, x, 77) * 24, y + 3 + hash(i, y, 78) * 10, 3, 1); };
    bale(340, 140); bale(374, 142); bale(356, 122);
    p.plaque(150, 56, 180, 20);
  },
  // two writing rooms: Ibn al-Wardi's to the left, Jean de Venette's to the right
  wrote: p => {
    const { R, A, E } = p;
    p.grad(PX, PY, 198, 130, '#b08a5a', '#6e4e34', 3); p.grad(240, PY, 198, 130, '#7a7a86', '#44444e', 3);
    for (let y = PY + 4; y < 156; y += 12) { A('#000000', 0.2, PX, y + 11, PW, 1); for (let x = PX + ((y / 12) % 2 ? 8 : 26); x < PX + PW; x += 36) A('#000000', 0.18, x, y, 1, 11); }
    for (let i = 0; i < 8; i++) A('#000000', 0.07 * (8 - i) / 8 + 0.02, 232 + i, PY, 16 - i * 2, 130);
    // left: a pointed arch niche with a hanging brass lamp, a band of tiles
    const NICHE = [[66, 150], [66, 92], [72, 74], [84, 60], [100, 50], [116, 60], [128, 74], [134, 92], [134, 150]];
    p.poly('#e8c880', NICHE.map(([x, y]) => [x + (x < 100 ? -3 : x > 100 ? 3 : 0), y < 150 ? y - 3 : y]));
    p.poly('#3a2418', NICHE);
    p.inside(NICHE, () => { p.grad(66, 46, 70, 106, '#5a3420', '#2a160e', 3); E('#ffb050', 100, 96, 34, 40, 0.16); E('#ffd58a', 100, 92, 16, 18, 0.2); A('#000000', 0.4, 66, 46, 6, 106); });
    R('#8a6a2a', 100, 52, 1, 28); E('#c9a040', 100, 88, 7, 9); E('#ffe08a', 98, 85, 3, 4); E('#fff6d0', 100, 90, 3, 4); R('#8a6a2a', 95, 79, 11, 2); R('#8a6a2a', 97, 97, 7, 2); R('#8a6a2a', 100, 99, 1, 5);
    for (let x = 150; x < 228; x += 12) { R('#1e5a6a', x, 70, 11, 11); R('#3fa0a8', x + 1, 71, 9, 9); R('#e8c880', x + 4, 74, 3, 3); R('#1e5a6a', x + 5, 71, 1, 9); R('#1e5a6a', x + 1, 75, 9, 1); R('#8ad8d8', x + 1, 71, 2, 1); }
    A('#000000', 0.3, 150, 81, 78, 2);
    R('#5a3420', 156, 112, 60, 3); R('#8a5a30', 156, 112, 60, 1); A('#000000', 0.3, 158, 115, 60, 3);      // a shelf of books
    for (let i = 0; i < 7; i++) { const col = ['#7a2a2a', '#2a4a6a', '#3a5a3a', '#8a6a2a'][i % 4], h = 14 + (i * 5) % 7; R(col, 160 + i * 7, 112 - h, 6, h); R(sh(col, 1), 160 + i * 7, 112 - h, 1, h); R('#e8c880', 161 + i * 7, 112 - h + 3, 4, 1); }
    // right: a lancet window on a cold night, a candle on the sill
    const LANCET = [[356, 132], [356, 80], [362, 64], [372, 52], [382, 64], [388, 80], [388, 132]];
    p.poly('#c0c0cc', LANCET.map(([x, y]) => [x + (x < 372 ? -4 : x > 372 ? 4 : 0), y < 132 ? y - 4 : y + 3]));
    p.poly('#2a2a36', LANCET.map(([x, y]) => [x + (x < 372 ? -2 : x > 372 ? 2 : 0), y < 132 ? y - 2 : y]));
    p.inside(LANCET, () => {
      p.grad(356, 50, 32, 82, '#141a3a', '#3a4a7a', 2); E('#f4f0d8', 376, 74, 5, 5); E('#141a3a', 378, 72, 4, 4.5);
      for (let i = 0; i < 12; i++) R('#e8e8ff', 357 + hash(i, 1, 81) * 30, 56 + hash(i, 2, 82) * 50, 1, 1);
      p.poly('#1a1a26', [[356, 132], [356, 118], [364, 112], [370, 120], [378, 108], [388, 118], [388, 132]]);
      R('#2a2a36', 371, 50, 2, 82); R('#2a2a36', 356, 96, 32, 2); A('#000000', 0.4, 356, 50, 4, 82);
    });
    p.poly('#9ab0e0', [[356, 132], [388, 132], [340, 156], [290, 156]], 0.08);
    R('#8a8a96', 348, 135, 48, 4); R('#c0c0cc', 348, 135, 48, 1); A('#000000', 0.3, 350, 139, 46, 3);
    E('#ffb050', 402, 118, 22, 22, 0.1); E('#ffd58a', 402, 120, 10, 10, 0.16);
    R('#e8e0c8', 400, 122, 4, 13); R('#fffaf0', 400, 122, 1, 13); E('#ffb040', 402, 118, 2, 4); E('#fff6c0', 402, 119, 1, 2); R('#8a6a2a', 397, 133, 10, 2);
    R('#5a3a26', 300, 70, 3, 34); R('#5a3a26', 291, 80, 21, 3); R('#8a5a30', 300, 70, 1, 34); A('#000000', 0.25, 303, 73, 2, 34);      // a plain cross
    // the writing desk they share, across the foot of the panel
    p.grad(PX, 156, PW, 88, '#6e4628', '#3e2414', 2); R('#a87848', PX, 156, PW, 2); A('#000000', 0.4, PX, 158, PW, 3);
    for (let i = 0; i < 60; i++) A('#2a180c', 0.25, PX + hash(i, 3, 83) * PW, 162 + hash(i, 4, 84) * 80, 14, 1);
    E('#000000', 66, 220, 12, 4, 0.35); E('#22202e', 64, 214, 9, 7); E('#4a4860', 62, 211, 4, 2); E('#0a0812', 64, 209, 5, 2);                // inkwell
    for (let k = 0; k < 26; k++) { R('#f4f1e8', 70 + k, 206 - k, 2, 1); if (k > 8) R('#d0ccc0', 72 + k, 206 - k, 2 + (k - 8) / 5, 1); }       // and quill
    A('#000000', 0.3, 372, 224, 52, 4); R('#7a2a2a', 368, 206, 52, 16); R('#9a4a3a', 368, 206, 52, 2); R('#f4ead0', 370, 220, 50, 3); R('#5a1a1a', 368, 223, 52, 1); R('#e8c880', 388, 211, 12, 6);
    p.plaque(150, 56, 180, 20);
  },
  // Florence at dawn: the cathedral's drum between its scaffolds, waiting for a dome
  dome: p => {
    const { R, A, E } = p, cx = 240, cy = 170;
    p.grad(PX, PY, PW, 170, '#5f8cc8', '#f8d09a', 2);
    E('#fff2c8', 120, 176, 70, 40, 0.3); E('#fff8e0', 120, 180, 30, 18, 0.4);
    for (let i = 0; i < 9; i++) { const x = 50 + hash(i, 1, 91) * 380, y = 52 + hash(i, 2, 92) * 60; E('#ffffff', x, y, 20, 3.5, 0.45); E('#ffe8d0', x + 8, y - 3, 11, 3, 0.5); }
    p.poly('#8a9ac0', [[42, 168], [42, 140], [90, 126], [150, 146], [210, 130], [280, 144], [350, 124], [438, 146], [438, 168]], 0.7);
    p.poly('#6a8a6a', [[42, 178], [42, 156], [110, 146], [190, 160], [300, 150], [380, 158], [438, 148], [438, 178]]);
    for (const tx0 of [70, 128, 392, 414]) { R('#2f5a3a', tx0, 142, 3, 14); E('#2f5a3a', tx0 + 1, 140, 2.5, 8); E('#4a7a4a', tx0, 138, 1.2, 5); }                // cypresses
    // the roofs of the city
    R('#b8a488', PX, 196, PW, 48);
    for (let i = 0; i < 18; i++) {
      const x = 44 + i * 22 + Math.floor(hash(i, 3, 93) * 8), h = 16 + Math.floor(hash(i, 4, 94) * 16), w = 20 + Math.floor(hash(i, 5, 95) * 10), y = 200 - h;
      if (x > 128 && x < 330) continue;
      R('#e6cfa4', x, y, w, h + 46); R(sh('#e6cfa4', -0.8), x + w - 4, y, 4, h + 46); R(sh('#e6cfa4', 0.7), x, y, 1, h + 46);
      for (let j = 0; j < 6; j++) R(j < 2 ? '#d4764a' : '#b8563a', x - 2 + (5 - j), y - 6 + j, w + 4 - (5 - j) * 2, 1);
      R('#8a3a26', x - 2, y, w + 4, 1); A('#1a0c2a', 0.25, x, y + 1, w, 2); R('#3a2a30', x + 4, y + 7, 3, 5); R('#3a2a30', x + w - 9, y + 7, 3, 5);
    }
    // Giotto's bell tower, in bands of marble
    A('#1a0c2a', 0.25, 114, 96, 8, 150);
    for (let y = 84; y < 244; y += 6) R((y / 6) % 3 === 0 ? '#5a8a6a' : (y / 6) % 3 === 1 ? '#f1ece0' : '#e0b8b0', 94, y, 20, 6);
    R(sh('#f1ece0', -1), 110, 84, 4, 160); R('#fffaf0', 94, 84, 2, 160); R('#c9b89a', 92, 80, 24, 4); R('#fffaf0', 92, 80, 24, 1);
    for (const y of [96, 124, 152]) { R('#2a2030', 100, y, 3, 12); R('#2a2030', 105, y, 3, 12); }
    // the body of the cathedral and the drum
    A('#1a0c2a', 0.3, 344, 196, 10, 48); R('#f1ece0', 140, 192, 200, 52); R(sh('#f1ece0', -0.9), 320, 192, 20, 52); R('#fffaf0', 140, 192, 3, 52);
    for (let x = 150; x < 336; x += 22) { R('#5a8a6a', x, 198, 14, 1); R('#5a8a6a', x, 198, 1, 46); R('#5a8a6a', x + 13, 198, 1, 46); R('#e0b8b0', x + 3, 202, 8, 42); R('#2a2030', x + 5, 208, 4, 14); }
    R('#c9b89a', 136, 190, 208, 4); R('#fffaf0', 136, 190, 208, 1); A('#1a0c2a', 0.3, 140, 194, 200, 3);
    R('#f1ece0', cx - 80, cy, 160, 22); R(sh('#f1ece0', -0.9), cx + 56, cy, 24, 22); R('#fffaf0', cx - 80, cy, 24, 22);
    R('#5a8a6a', cx - 80, cy + 3, 160, 1); R('#5a8a6a', cx - 80, cy + 18, 160, 1); R('#8a7a62', cx - 80, cy + 21, 160, 1);
    for (const ox of [-54, 0, 54]) { E('#5a8a6a', cx + ox, cy + 11, 6.5, 6.5); E('#2a2030', cx + ox, cy + 11, 5, 5); E('#4a5a8a', cx + ox - 1, cy + 10, 2, 2); }
    for (const ox of [-28, 28]) { R('#c9b89a', cx + ox - 1, cy + 1, 2, 20); R('#8a7a62', cx + ox + 1, cy + 1, 1, 20); }
    R('#c9b89a', cx - 84, cy - 3, 168, 4); R('#fffaf0', cx - 84, cy - 3, 168, 1); R('#8a7a62', cx - 84, cy, 168, 1);
    // scaffolds on both sides: poles, platforms, braces, a ladder
    for (const s of [-1, 1]) {
      const x0 = cx + s * 92, xl = Math.min(x0, x0 + s * 16);
      A('#1a0c2a', 0.2, x0 + 4, 112, 4, 132);
      for (const dx of [0, s * 16]) { R('#6b4a30', x0 + dx, 108, 3, 136); R('#9a7248', x0 + dx, 108, 1, 136); }
      for (const y of [124, 152, 180, 208]) { R('#8a6240', xl - 3, y, 25, 3); R('#b88a58', xl - 3, y, 25, 1); A('#1a0c2a', 0.3, xl - 2, y + 3, 24, 2); }
      for (const y of [127, 155, 183]) for (let k = 0; k < 16; k++) R('#5a3a22', xl + 1 + (s < 0 ? 15 - k : k), y + k * 25 / 16, 1, 2);
    }
    for (let y = 126; y < 208; y += 5) R('#b88a58', cx + 95, y, 12, 1);
    p.plaque(150, 50, 180, 20);
  },
  // Cimabue's workshop: the portrait on its easel, pigments on the shelf
  fly: p => {
    const { R, A, E } = p;
    p.grad(PX, PY, PW, 182, '#c2a47a', '#7e6248', 3);
    for (let i = 0; i < 260; i++) A(i % 3 ? '#4a3424' : '#fff4d8', 0.1, PX + hash(i, 1, 101) * PW, PY + hash(i, 2, 102) * 180, 2 + hash(i, 3, 103) * 5, 1);
    for (let k = 0; k < 30; k++) A('#4a3424', 0.35, 150 + k + Math.floor(hash(k, 4, 104) * 2), 60 + k * 0.6 + Math.floor(hash(k, 5, 105) * 2), 1, 1);      // a crack in the plaster
    // a window with open shutters, and the light it throws across the wall
    A('#000000', 0.3, 352, 58, 66, 80); R('#5a3a26', 346, 50, 70, 82); R('#8a5a30', 346, 50, 70, 1);
    p.grad(350, 54, 62, 74, '#8ac0f0', '#f4e8c0', 2); E('#ffffff', 372, 76, 14, 4, 0.7); E('#ffffff', 392, 92, 12, 3, 0.6);
    p.poly('#6a8a5a', [[350, 128], [350, 112], [372, 104], [392, 114], [412, 106], [412, 128]]);
    R('#5a3a26', 380, 54, 2, 74); R('#5a3a26', 350, 90, 62, 2); A('#000000', 0.35, 350, 54, 62, 3);
    for (const sx of [330, 416]) { R('#6b4a30', sx, 50, 16, 82); R('#9a7248', sx, 50, 2, 82); R('#4a3020', sx + 14, 50, 2, 82); for (let y = 56; y < 128; y += 6) R('#4a3020', sx + 3, y, 10, 1); }
    p.poly('#fff4d8', [[346, 56], [346, 130], [150, 244], [60, 244], [60, 200]], 0.1); p.poly('#fff4d8', [[346, 70], [346, 120], [190, 244], [110, 244]], 0.08);
    // a shelf of pigment jars and a pot of brushes
    A('#000000', 0.3, 58, 111, 100, 4); R('#6b4a30', 54, 106, 100, 4); R('#9a7248', 54, 106, 100, 1); R('#4a3020', 60, 110, 3, 8); R('#4a3020', 144, 110, 3, 8);
    ['#b8312a', '#3f6aa8', '#d9a43a', '#3f8a4a', '#f1ece0'].forEach((col, i) => { const x = 60 + i * 15; R('#c9b89a', x, 94, 10, 12); R('#fffaf0', x, 94, 2, 12); R(sh('#c9b89a', -1), x + 8, 94, 2, 12); R(col, x + 1, 92, 8, 3); R(sh(col, 1), x + 1, 92, 8, 1); });
    R('#8a5a3a', 136, 92, 12, 14); R('#a87a52', 136, 92, 2, 14); for (let i = 0; i < 4; i++) { R('#c9a870', 138 + i * 3, 78 + (i % 2) * 3, 1, 14); R(['#b8312a', '#2a2030', '#3f6aa8', '#e8e0cc'][i], 138 + i * 3, 76 + (i % 2) * 3, 1, 3); }
    // the floor, and the easel standing on it
    p.grad(PX, 208, PW, 36, '#6e4a2e', '#3e2616', 2); R('#a87848', PX, 208, PW, 1); A('#000000', 0.35, PX, 209, PW, 3);
    for (let x = PX + 20; x < PX + PW; x += 44) A('#2a180c', 0.4, x, 210, 1, 34);
    E('#000000', 246, 232, 86, 7, 0.3);
    const leg = (x0, y0, x1, y1) => { for (let y = y0; y <= y1; y++) { const x = x0 + (x1 - x0) * (y - y0) / (y1 - y0); R('#6b4a30', x, y, 5, 1); R('#9a7248', x, y, 1, 1); R('#4a3020', x + 4, y, 1, 1); } };
    leg(206, 58, 170, 232); leg(270, 58, 306, 232); leg(238, 58, 238, 226);
    A('#000000', 0.38, 187, 92, 122, 114); A('#000000', 0.18, 184, 88, 122, 114);                 // the panel's shadow on the wall
    R('#6b4a30', 168, 196, 144, 6); R('#9a7248', 168, 196, 144, 1); R('#4a3020', 168, 201, 144, 1); A('#000000', 0.3, 172, 202, 140, 3);
    R('#6b4a30', 224, 70, 32, 8); R('#9a7248', 224, 70, 32, 1);
    R('#3a2a1a', 176, 80, 128, 118);                                                              // the back board the picture leans on
    // a stool with a palette
    A('#000000', 0.3, 92, 234, 44, 4); R('#6b4a30', 88, 204, 44, 5); R('#9a7248', 88, 204, 44, 1); R('#4a3020', 92, 209, 3, 26); R('#4a3020', 124, 209, 3, 26);
    E('#c9a870', 110, 200, 16, 5); E('#e8c890', 106, 198, 8, 2); E('#b8312a', 102, 199, 2, 1.5); E('#3f6aa8', 110, 198, 2, 1.5); E('#d9a43a', 118, 200, 2, 1.5); E('#7e6248', 120, 202, 2, 1);
    p.plaque(150, 50, 180, 20);
  },
  // a clear night at sea, the horizon low, the swell catching starlight
  sail: p => {
    const { R, A, E } = p;
    p.grad(PX, PY, PW, 150, '#05061a', '#1c2a5e', 2);
    for (let i = 0; i < 40; i++) E('#8a9ae0', 80 + i * 8 + hash(i, 1, 111) * 20, 150 - i * 2.6 + hash(i, 2, 112) * 14, 16, 7, 0.035);      // the Milky Way
    for (let i = 0; i < 170; i++) { const x = PX + 2 + hash(i, 3, 113) * (PW - 4), y = PY + 22 + hash(i, 4, 114) * 124, k = hash(i, 5, 115); A(k < 0.2 ? '#ffe8c0' : k < 0.4 ? '#c0d0ff' : '#ffffff', 0.3 + k * 0.6, x, y, 1, 1); if (k > 0.93) { A('#ffffff', 0.5, x - 1, y, 3, 1); A('#ffffff', 0.5, x, y - 1, 1, 3); } }
    A('#6a7ac0', 0.25, PX, 172, PW, 2); A('#a8b8f0', 0.35, PX, 175, PW, 1);
    p.grad(PX, 176, PW, 68, '#14285a', '#050a1c', 2);
    for (let i = 0; i < 110; i++) { const y = 178 + hash(i, 6, 116) * 64, x = PX + hash(i, 7, 117) * PW; A('#8aa0e0', 0.1 + (y - 178) / 400, x, y, 6 + (y - 178) / 6, 1); }
    for (let i = 0; i < 40; i++) A('#ffffff', 0.25, PX + hash(i, 8, 118) * PW, 178 + hash(i, 9, 119) * 40, 2, 1);
    // the scale of the astrolabe down both sides of the sky
    for (const x of [60, 412]) { R('#8a6a2a', x, 54, 8, 120); R('#e8b84a', x + 1, 54, 6, 120); R('#fff2b0', x + 1, 54, 1, 120); R('#8a6a2a', x + 6, 54, 1, 120); for (let y = 58; y < 172; y += 6) R('#4a3410', x + (x < 200 ? 3 : 1), y, ((y - 58) / 6) % 5 === 0 ? 4 : 2, 1); A('#000000', 0.35, x + 1, 174, 8, 2); }
  },
  // night on the shore: a woven mat between four torches, tapa cloth to either side
  chant: p => {
    const { R, A, E } = p;
    p.grad(PX, PY, PW, PH, '#5c4230', '#2e1e18', 3);
    for (let i = 0; i < 420; i++) A(i % 2 ? '#1a100c' : '#e8c890', 0.1, PX + hash(i, 1, 121) * PW, PY + hash(i, 2, 122) * PH, 2, 1);
    for (const [x, y] of [[84, 78], [396, 78], [84, 186], [396, 186]]) { E('#ff9a3a', x, y, 62, 46, 0.06); E('#ffb050', x, y, 36, 26, 0.08); E('#ffd58a', x, y - 4, 16, 12, 0.1); }
    // the mat: its shadow, a dark rim, bands of plaited leaf
    E('#000000', 244, 130, 104, 76, 0.3); E('#6b4a2a', 240, 124, 102, 74); E('#c9a868', 240, 124, 98, 70);
    p.inside([...Array(40)].map((_, i) => [240 + Math.cos(i / 40 * Math.PI * 2) * 98, 124 + Math.sin(i / 40 * Math.PI * 2) * 70]), () => {
      for (let y = 52; y < 198; y += 6) for (let x = 140; x < 342; x += 6) { const d = (Math.floor(x / 6) + Math.floor(y / 6)) % 2; R(d ? '#d8b878' : '#b89858', x, y, 6, 6); R(d ? '#e8cc90' : '#c8a868', x, y, 6, 1); R('#8a6a3a', x + (d ? 5 : 0), y, 1, 6); }
      for (const r of [0.62, 0.9]) for (let i = 0; i < 90; i++) { const a = i / 90 * Math.PI * 2; R(i % 2 ? '#7a2a1e' : '#3a2418', 240 + Math.cos(a) * 98 * r - 1, 124 + Math.sin(a) * 70 * r - 1, 3, 2); }
      E('#ffb050', 240, 124, 60, 40, 0.08); A('#000000', 0.12, 140, 150, 204, 50);
    });
    // tapa cloth hung at the sides
    for (const x of [48, 414]) {
      A('#000000', 0.35, x + 3, 52, 20, 150); R('#e8d8a8', x, 48, 20, 150); R('#fff4d0', x, 48, 2, 150); R('#b8a070', x + 18, 48, 2, 150);
      for (let y = 52; y < 194; y += 12) { for (let k = 0; k < 6; k++) R('#5a3020', x + 4 + k, y + k, 12 - k * 2, 1); R('#8a3a26', x + 3, y + 8, 14, 2); }
      R('#6b4a30', x - 2, 46, 24, 3); R('#9a7248', x - 2, 46, 24, 1);
    }
    // the torches
    for (const [x, y] of [[84, 78], [396, 78], [84, 186], [396, 186]]) {
      E('#000000', x + 2, y + 22, 6, 2, 0.35); R('#5a3a26', x - 1, y, 3, 22); R('#8a5a30', x - 1, y, 1, 22); R('#3a2418', x - 3, y - 2, 7, 4);
      E('#ff7a2a', x, y - 6, 4, 6); E('#ffb040', x, y - 5, 2.5, 4); E('#fff2b0', x, y - 4, 1, 2);
    }
    p.plaque(150, 45, 180, 20);
  },
};

// The backdrop for a minigame: returns the texture key.
export function panelArt(scene, kind) {
  const key = 'c9_pn_' + kind;
  if (!scene.textures.exists(key)) {
    panel(scene, key, P9[kind], 198);
    paintPieces(scene);
  }
  return key;
}

function paintPieces(scene) {
  const S = (key, w, h, fn, o) => tex(scene, key, w, h, fn, o);
  // the crate whose label you read in the sorting game
  S('c9_mg_crate', 246, 68, ({ R, A, planks }) => {
    A('#000000', 0.38, 8, 8, 238, 60); A('#000000', 0.2, 5, 5, 238, 60);
    planks('#a07850', 0, 0, 238, 60);
    planks('#8a6038', 0, 0, 238, 6, false); planks('#8a6038', 0, 54, 238, 6, false); planks('#8a6038', 0, 0, 6, 60); planks('#8a6038', 232, 0, 6, 60);
    R('#c9a06a', 0, 0, 238, 1); R('#c9a06a', 0, 0, 1, 60); R('#5a3a20', 0, 59, 238, 1); R('#5a3a20', 237, 0, 1, 60);
    for (const x of [14, 212]) { for (let j = 0; j < 44; j++) R('#c9b088', x + (j % 4 < 2 ? 0 : 1), 8 + j, 11, 1); R('#8a7a5a', x + 10, 8, 2, 44); R('#e8d8b0', x, 8, 1, 44); }     // rope
    A('#000000', 0.35, 46, 18, 150, 30); R('#f4ead0', 44, 15, 150, 30); R('#fffbe8', 44, 15, 150, 1); R('#c9b480', 44, 44, 150, 1); R('#c9b480', 193, 15, 1, 30);
    for (let i = 0; i < 30; i++) A('#b89a60', 0.3, 46 + hash(i, 1, 131) * 144, 17 + hash(i, 2, 132) * 26, 2, 1);
    for (const [x, y] of [[46, 17], [190, 17], [46, 41], [190, 41]]) { R('#5a5660', x, y, 2, 2); R('#b0acb8', x, y, 1, 1); }
    for (const [x, y] of [[2, 2], [233, 2], [2, 55], [233, 55]]) { R('#3a3640', x, y, 3, 3); R('#8a8694', x, y, 1, 1); }
  }, { noLine: true });
  // the sheet a line of writing is shown on
  S('c9_mg_parch', 312, 80, ({ R, A }) => {
    A('#000000', 0.4, 8, 8, 304, 72); A('#000000', 0.2, 5, 5, 304, 72);
    for (let j = 0; j < 72; j += 3) R(mixc('#f8efd6', '#e2d0a6', j / 72), 0, j, 304, 3);
    R('#fffbe8', 0, 0, 304, 1); R('#c0aa78', 0, 71, 304, 1); R('#c0aa78', 303, 0, 1, 72); R('#fffbe8', 0, 0, 1, 72);
    for (let i = 0; i < 90; i++) A('#b89a60', 0.22, hash(i, 1, 133) * 300, hash(i, 2, 134) * 70, 2 + hash(i, 3, 135) * 3, 1);
    for (let i = 0; i < 5; i++) { A('#8a6a3a', 0.18, 0, 12 + i * 13, 4 + hash(i, 4, 136) * 5, 2); A('#8a6a3a', 0.18, 298 - hash(i, 5, 137) * 4, 8 + i * 14, 6, 2); }
    R('#b8312a', 8, 6, 1, 60); R('#b8312a', 295, 6, 1, 60); A('#8a6a3a', 0.35, 14, 64, 276, 1);
  }, { noLine: true });
  // Giotto's magnifying glass
  S('c9_mg_lens', 42, 42, ({ R, A, E }) => {
    for (let k = 0; k < 14; k++) A('#000000', 0.3, 25 + k, 27 + k, 5, 1);
    for (let k = 0; k < 14; k++) { R('#6b4a30', 23 + k, 23 + k, 5, 1); R('#9a7248', 24 + k, 23 + k, 1, 1); R('#4a3020', 26 + k, 24 + k, 2, 1); }
    for (let i = 0; i < 80; i++) { const a = i / 80 * Math.PI * 2; R('#3a2808', 14 + Math.cos(a) * 13.5, 14 + Math.sin(a) * 13.5, 2, 2); }
    for (let i = 0; i < 80; i++) { const a = i / 80 * Math.PI * 2, c0 = Math.cos(a), s0 = Math.sin(a); R(c0 + s0 < -0.5 ? '#fff2b0' : c0 + s0 > 0.8 ? '#b8862e' : '#e8b84a', 14 + c0 * 12.5, 14 + s0 * 12.5, 2, 2); }
    E('#c8e8ff', 15, 15, 11, 11, 0.14); E('#ffffff', 10, 9, 4, 2.5, 0.3); A('#ffffff', 0.5, 7, 8, 3, 1);
  }, { noLine: true });
  // the caravel that sails along under the stars
  S('c9_mg_ship', 38, 34, ({ R, A, E }) => {
    E('#02040e', 19, 31, 17, 2, 0.5);
    R('#5a3a26', 4, 22, 30, 7); R('#8a5a30', 4, 22, 30, 1); R('#3a2414', 7, 28, 24, 1); R('#5a3a26', 27, 18, 7, 4); R('#8a5a30', 27, 18, 7, 1); R('#5a3a26', 2, 20, 5, 2);
    for (let i = 8; i < 30; i += 5) R('#3a2414', i, 24, 1, 2);
    R('#3a2414', 14, 2, 2, 20); R('#3a2414', 25, 7, 1, 13);
    R('#efe3c4', 6, 5, 17, 14); R('#fff8e0', 6, 5, 3, 14); R('#cdbd98', 19, 5, 4, 14); R('#cdbd98', 6, 17, 17, 2); R('#b8312a', 13, 8, 3, 9); R('#b8312a', 10, 11, 9, 3);
    R('#efe3c4', 23, 10, 8, 9); R('#cdbd98', 28, 10, 3, 9); R('#b8312a', 14, 0, 5, 2);
    R('#ffd58a', 30, 16, 2, 2); A('#ffd58a', 0.35, 28, 14, 6, 6);                      // the stern lantern
  });
  // a pahu drum: carved base, lashed skin
  S('c9_mg_drum', 34, 40, ({ R, A, E }) => {
    E('#000000', 19, 36, 15, 3.5, 0.35);
    for (let j = 0; j < 26; j++) { const w = 11 + Math.round(Math.sin(j / 26 * Math.PI) * 2); R('#6b4630', 17 - w, 9 + j, w * 2, 1); R('#9a6e4a', 17 - w, 9 + j, 3, 1); R('#8a5e3e', 17 - w + 3, 9 + j, 3, 1); R('#4a2e1e', 17 + w - 5, 9 + j, 5, 1); }
    E('#4a2e1e', 17, 35, 11, 2.5);
    for (const x of [8, 14, 20]) { R('#22140e', x, 27, 5, 8); R('#22140e', x + 1, 25, 3, 2); }                    // arches cut in the base
    for (let i = 0; i < 6; i++) { const x = 6 + i * 4; for (let k = 0; k < 8; k++) R('#e8d8a0', x + (i % 2 ? k : 7 - k) / 2, 12 + k, 1, 1); }   // lashing
    R('#c9a870', 5, 20, 24, 2); R('#e8d8a0', 5, 20, 24, 1);
    E('#8a6a4a', 17, 9, 13, 6); E('#f0e2b8', 17, 8, 12, 5); E('#fff6d8', 14, 6, 6, 2); E('#d8c490', 21, 10, 6, 2, 0.7);
  });
}

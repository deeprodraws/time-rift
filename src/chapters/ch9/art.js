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

// ---------------------------------------------------------------- shared shapes for 1450

const TERRA = '#c0623a', PLASTER = '#e6cfa4', OCHRE = '#d9a04e', ROSE = '#d98a74', STONE = '#b9ac98', WOOD = '#8a5230', DARKWOOD = '#5a3a26';
const SAIL = '#efe3c4', ROPE = '#b89a68', SEA_SH = '#1a2a4a', GOLD = '#e8b84a', INK = '#22202e';

// A Mediterranean tile roof, seen from the front: rows of curved clay tiles,
// lit on the left, with a dark eave line. peak 0 is a flat-topped hip, 0.5 a gable.
function tileRoof(p, col, x, y, w, h, peak = 0.3) {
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
function archWin(p, x, y, w, h, o = {}) {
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
function hull(p, x, y, w, h, col = WOOD, o = {}) {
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
  tex(scene, 'c9_shipyard', 120, 76, p => {
    const { R, A, cast, planks, thatch } = p;
    cast(6, 74, 108, 5);
    for (const x of [10, 40, 74, 106]) { R(DARKWOOD, x, 22, 4, 52); R(sh(DARKWOOD, 1), x, 22, 1, 52); }
    thatch('#a8885a', 4, 6, 112, 18, { peak: 0.12 });
    R('#3a2a22', 14, 24, 92, 50); A('#ffd58a', 0.15, 14, 50, 92, 24);
    // the ribs of a new deep-hulled ship
    for (let i = 24; i < 96; i += 6) { R('#c9a870', i, 44 + Math.abs(i - 60) / 6, 2, 26 - Math.abs(i - 60) / 6); R(sh('#c9a870', 1), i, 44 + Math.abs(i - 60) / 6, 1, 4); }
    planks('#a07850', 20, 66, 80, 6, false);
    for (let i = 0; i < 5; i++) R('#c9a870', 100 + (i % 2) * 2, 64 - i * 3, 14, 2);   // a stack of timber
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
  c9_columbus: { skin: 'pale', tunic: '#3f5a8a', legs: '#5a4630', hat: 'cap', hatCol: '#b8312a', hair: '#c9c0b0', collar: '#f1ece0', boots: '#3a2a22', item: mapItem },
  c9_vivaldi: { skin: 'tan', tunic: '#3f6a8a', legs: '#5a4630', hat: 'cap', hatCol: '#b8312a', beard: '#5a3a26', boots: '#3a2a22', item: 'scroll' },
  c9_vivaldi2: { skin: 'tan', tunic: '#3f6a8a', legs: '#5a4630', hat: 'band', hatCol: '#b8312a', moustache: '#5a3a26', boots: '#3a2a22', item: oar },
  c9_watchman: { skin: 'fair', tunic: '#5a5a64', legs: '#3a3a52', hat: 'helmet', moustache: '#3a2a22', item: spear },
  c9_oarsman: { skin: 'brown', tunic: '#c9b48a', legs: '#5a4630', hat: 'band', hatCol: '#3f6fa8', item: oar },
  c9_envoy: { skin: 'tan', robe: '#5a2a6a', vest: GOLD, hat: 'cap', hatCol: GOLD, beard: '#2a1c18', beard2: 1, trim: GOLD, collar: '#f1ece0' },
  // the Ming fleet
  c9_zhenghe: { skin: 'tan', robe: '#b8312a', vest: GOLD, hat: 'cap', hatCol: INK, trim: GOLD, sash: '#2f7a5a', item: 'sword' },
  c9_messenger: { skin: 'tan', robe: '#2f5a7a', hat: 'cap', hatCol: INK, moustache: '#1e1a24', collar: '#f4f1e8', item: 'scroll' },
  c9_trader: { skin: 'tan', tunic: '#3f6fa8', legs: '#4a4458', hat: 'kasa', item: vase },
  c9_navigator: { skin: 'tan', robe: '#4a5a7a', hat: 'cap', hatCol: INK, beard: '#2a1c18', item: compassItem },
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
  c9_fisher: { skin: 'brown', tunic: '#c9a870', legs: '#8a6a3a', hat: 'longhair', hair: '#1e1a24', item: fishItem },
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

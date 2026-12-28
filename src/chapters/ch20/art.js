// Chapter 20 art: every gate, barracks, train, pyramid, boat, hall, prop and
// person in Civilizations in Crisis, painted in code at boot (no image files).
//
// Light comes from the top left. Every building casts a soft shadow to its
// lower right, has lit and shaded faces, a shadow band under its eaves and
// some texture (stone courses, brick, tiles, planks). A dark outline goes
// round the solid parts the way it does on the people. Everything is painted
// once into a texture, so nothing here costs anything per frame.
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
    }
  };
  // a round pillar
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
  };
  // A tiled roof. x, y: top-left of the ridge band. w: width at the eaves. lift > 0 turns the corners up.
  k.roof = (col, x, y, w, h, o = {}) => {
    const lift = o.lift ?? 3, ridge = o.ridge || sh(col, -1.2), top = o.top ?? 0.62;
    for (let j = 0; j < h; j++) {
      const t = j / Math.max(1, h - 1);
      const inset = Math.round((1 - t) * w * (1 - top) / 2);
      const x0 = x + inset, x1 = x + w - inset;
      const base = t < 0.35 ? sh(col, 0.7) : t < 0.7 ? col : sh(col, -0.7);
      R(base, x0, y + j, x1 - x0, 1);
      for (let i = x0 + 1; i < x1 - 1; i += 3) R(sh(base, -0.9), i, y + j, 1, 1);
      if (j % 3 === 2) for (let i = x0 + 2; i < x1 - 1; i += 3) R(sh(base, 0.8), i, y + j, 1, 1);
      R(sh(base, 0.9), x0, y + j, 1, 1); R(sh(base, -1.6), x1 - 1, y + j, 1, 1);
    }
    for (let i = 0; i < lift; i++) { R(col, x - 1 - i, y + h - 2 - i, 2, 1); R(col, x + w - 1 + i, y + h - 2 - i, 2, 1); }
    if (lift) { R(sh(col, 1.1), x - lift, y + h - 2 - lift, 2, 1); R(sh(col, -0.6), x + w - 2 + lift, y + h - 2 - lift, 2, 1); }
    R(o.trim || sh(col, -1.5), x, y + h - 1, w, 1);
    if (o.gold) for (let i = x + 2; i < x + w - 2; i += 4) R('#f4d27a', i, y + h - 1, 1, 1);
    const rx0 = x + Math.round(w * (1 - top) / 2) - 1, rx1 = x + w - Math.round(w * (1 - top) / 2) + 1;
    R(ridge, rx0, y - 2, rx1 - rx0, 3); R(sh(ridge, 1), rx0, y - 2, rx1 - rx0, 1);
    if (o.orn) { R(ridge, rx0 - 1, y - 4, 2, 3); R(ridge, rx1 - 1, y - 4, 2, 3); R(o.orn, rx0 - 2, y - 5, 2, 2); R(o.orn, rx1, y - 5, 2, 2); R(sh(o.orn, 1), rx0 - 2, y - 5, 1, 1); }
  };
  // stone or marble steps
  k.steps = (col, x, y, w, n = 3) => { for (let i = 0; i < n; i++) { R(sh(col, 0.5 - i * 0.4), x - i * 2, y + i * 2, w + i * 4, 2); R(sh(col, -1), x - i * 2, y + i * 2 + 1, w + i * 4, 1); } };
  // a glowing lantern
  k.lamp = (x, y, col = '#d6432e') => { E(col, x, y, 3, 3.5); R(sh(col, 1), x - 2, y - 2, 1, 3); R('#e8b84a', x - 2, y - 4, 4, 1); R('#e8b84a', x - 2, y + 3, 4, 1); A('#ffd58a', 0.7, x - 1, y - 1, 2, 2); };
  return k;
}

// ---------------------------------------------------------------- shared shapes

const STONE = '#b8b0a0', SANDSTONE = '#d8bc8a', TIMBER = '#7a5232', DARKWOOD = '#5a3622', PLASTER = '#efe6d2', TERRA = '#a8492e',
  RED = '#b8312a', LACQ = '#a8242a', GOLDC = '#e8b84a', IRON = '#3a3a46', SAIL = '#ece2c8', LEAD = '#7a8696', MUD = '#b88a5a',
  GREYTILE = '#5a6070', BLUE = '#2f5fa8', COPPER = '#b86a3a', MARBLE = '#eeeae0', SHADE = '#1a0c2a', GLASS = '#24182a';

function stoneWall(p, col, x, y, w, h) {
  const { R, block } = p;
  block(col, x, y, w, h);
  for (let j = y + 2; j < y + h - 1; j += 5) {
    R(sh(col, -0.8), x + 1, j + 4, w - 2, 1);
    for (let i = x + ((j - y) % 10 ? 2 : 6); i < x + w - 2; i += 8) { R(sh(col, -0.8), i, j, 1, 4); R(sh(col, 0.5), i + 1, j, 4, 1); }
  }
}
// a cone or pyramid cap, lit on the left
function cone(p, col, x, y, w, h, spike = true) {
  const { R } = p;
  for (let j = 0; j < h; j++) {
    const ww = Math.max(1, Math.round(w * (j + 1) / h)), x0 = x + Math.round((w - ww) / 2), cut = Math.round(ww * 0.65);
    R(col, x0, y + j, ww, 1);
    R(sh(col, 0.9), x0, y + j, Math.max(1, Math.round(ww * 0.3)), 1);
    R(sh(col, -1), x0 + cut, y + j, ww - cut, 1);
  }
  if (spike) R(GOLDC, x + Math.floor(w / 2), y - 4, 1, 4);
}
// a dome sitting on row "base", lit on the left
function dome(p, col, cx, base, r, squash = 1) {
  const { R } = p, hgt = Math.round(r * squash);
  for (let j = 0; j <= hgt; j++) {
    const w = Math.round(r * Math.sqrt(Math.max(0, 1 - (j / hgt) * (j / hgt))));
    if (w < 1) continue;
    R(col, cx - w, base - j, w * 2, 1);
    R(sh(col, 0.9), cx - w + 1, base - j, Math.max(1, Math.round(w * 0.4)), 1);
    R(sh(col, -1), cx + Math.round(w * 0.5), base - j, w - Math.round(w * 0.5), 1);
  }
  R(GOLDC, cx, base - hgt - 4, 1, 4); R(GOLDC, cx - 1, base - hgt - 2, 3, 1);
}
function minaret(p, col, x, top, base) {
  const { R } = p, h = base - top - 8;
  R(col, x, top + 8, 5, h); R(sh(col, 0.8), x, top + 8, 1, h); R(sh(col, -1), x + 4, top + 8, 1, h);
  for (const k of [0.3, 0.62]) { const y = Math.round(top + 8 + h * k); R(sh(col, -0.6), x - 1, y, 7, 2); R(sh(col, 0.8), x - 1, y, 7, 1); }
  cone(p, LEAD, x - 1, top, 7, 8);
}
// a pointed archway: dark inside, with wooden doors unless open
function archway(p, x, y, w, h, open = true) {
  const { R, A } = p, rise = Math.ceil(w / 2);
  for (let j = 0; j < h; j++) {
    const inset = j < rise ? Math.round((w / 2) * Math.pow(1 - j / rise, 1.6)) : 0;
    R(GLASS, x + inset, y + j, w - inset * 2, 1);
    if (!open && j > 2) R(DARKWOOD, x + inset + 1, y + j, w - inset * 2 - 2, 1);
  }
  if (open) A('#ffb050', 0.35, x + 2, y + h - 5, w - 4, 4);
  else {
    R(sh(DARKWOOD, -1.2), x + Math.floor(w / 2), y + 3, 1, h - 3);
    for (let j = y + 9; j < y + h - 2; j += 6) { R(GOLDC, x + 3, j, 1, 1); R(GOLDC, x + w - 4, j, 1, 1); }
  }
}
// one face lit, one in shade, with courses of stone
function pyramid(p, x, base, w, h, col = '#d8b878') {
  const { R } = p;
  for (let j = 0; j < h; j++) {
    const ww = Math.max(1, Math.round(w * (j + 1) / h)), x0 = x + Math.round((w - ww) / 2), split = x0 + Math.round(ww * 0.42), y = base - h + j;
    const band = j % 4 === 3 ? -0.35 : 0;
    R(sh(col, 0.5 + band), x0, y, split - x0, 1);
    R(sh(col, -0.9 + band), split, y, x0 + ww - split, 1);
  }
}

// A sailing boat seen side on. Hull from x0 to x1 at the waterline wl.
function hull(p, col, x0, x1, wl, ht, o = {}) {
  const { R, A } = p;
  const sternH = o.stern || 10, bowH = o.bow || 6;
  for (let x = x0; x < x1; x++) {
    const u = (x - x0) / (x1 - x0);
    const top = wl - ht - (u < 0.18 ? Math.round(sternH * (1 - u / 0.18)) : u > 0.85 ? Math.round(bowH * (u - 0.85) / 0.15) : 0);
    const bot = wl + (u < 0.08 || u > 0.92 ? 0 : 3);
    R(col, x, top, 1, bot - top);
    R(sh(col, 0.8), x, top, 1, 1);
    R(sh(col, -1.1), x, bot - 2, 1, 2);
  }
  for (let y = wl - ht + 3; y < wl; y += 3) R(sh(col, -0.7), x0 + 4, y, x1 - x0 - 8, 1);
  if (o.stripe) { R(o.stripe, x0 + 3, wl - ht + 1, x1 - x0 - 6, 2); R(sh(o.stripe, 0.8), x0 + 3, wl - ht + 1, x1 - x0 - 6, 1); }
  if (o.guns) for (let x = x0 + 10; x < x1 - 10; x += 9) { R('#1a1018', x, wl - ht + 4, 3, 3); R(IRON, x + 1, wl - ht + 5, 2, 1); }
  A('#ffffff', 0.5, x0 + 2, wl + 2, x1 - x0 - 4, 1);
  A('#0a1a2a', 0.25, x0 + 4, wl + 4, x1 - x0 - 8, 3);
}
function squareSail(p, col, cx, y, w, h) {
  const { R } = p;
  for (let j = 0; j < h; j++) {
    const belly = Math.round(Math.sin(j / h * Math.PI) * 2);
    const x0 = cx - w / 2 - belly, x1 = cx + w / 2 + belly;
    for (let x = Math.round(x0); x < x1; x++) { const u = (x - x0) / (x1 - x0); R(u < 0.3 ? sh(col, 0.6) : u > 0.75 ? sh(col, -0.7) : col, x, y + j, 1, 1); }
  }
  R(DARKWOOD, cx - w / 2 - 2, y - 1, w + 4, 1);
}
// A Chinese battened sail: tan-red cloth with dark ribs across it.
function junkSail(p, cx, y, w, h, col = '#a8543a') {
  const { R } = p;
  for (let j = 0; j < h; j++) {
    const lean = Math.round((h - j) * 0.15);
    for (let x = cx - w / 2 + lean; x < cx + w / 2 + lean; x++) { const u = (x - (cx - w / 2 + lean)) / w; R(u < 0.3 ? sh(col, 0.5) : u > 0.75 ? sh(col, -0.7) : col, x, y + j, 1, 1); }
    if (j % 5 === 0) R('#3a2418', cx - w / 2 + lean - 1, y + j, w + 2, 1);
  }
}
function mast(p, x, y, h) { const { R } = p; R(DARKWOOD, x, y, 2, h); R(sh(DARKWOOD, 0.8), x, y, 1, h); }
function flag(p, x, y, cols, pole = 10) { const { R } = p; R(DARKWOOD, x, y, 1, pole); cols.forEach((c, i) => { R(c, x + 1, y + i * 2, 7, 2); R(sh(c, -0.7), x + 7, y + i * 2, 1, 2); }); }
// a dark window with a lit sill above it
function win(p, x, y, w, h, wallCol) { const { R } = p; R(GLASS, x, y, w, h); R(sh(wallCol, 0.9), x - 1, y - 1, w + 2, 1); R('#4a5a7a', x + 1, y + 1, Math.max(1, w - 4), 1); }

// ---------------------------------------------------------------- the Ottoman Empire

// A long barracks: plaster walls, a row of barred windows, a red tiled roof.
function paintBarracks(scene) {
  tex(scene, 'c20_barracks', 144, 76, p => {
    const { R, cast, wall, roof, door } = p, W = '#d8cdb4';
    cast(10, 72, 126, 5);
    wall(W, 10, 32, 124, 38, 4);
    for (let x = 18; x < 126; x += 16) if (x < 56 || x > 80) { win(p, x, 42, 7, 10, W); R(IRON, x + 3, 42, 1, 10); }
    door(62, 46, 20, 24, DARKWOOD);
    R(sh(W, -1), 60, 44, 24, 2);
    R(sh(W, -0.6), 10, 66, 124, 4);
    roof(TERRA, 4, 14, 136, 20, { lift: 0, top: 0.8 });
    flag(p, 71, 0, [RED, RED, RED], 12);
  });
}

// A two-storey Ottoman town house: plaster below, a jutting wooden floor above.
function ottoHouse(scene, key, wallCol, signCol) {
  tex(scene, key, 112, 76, p => {
    const { R, A, cast, wall, roof, door, planks } = p;
    cast(12, 72, 92, 5);
    wall(wallCol, 14, 40, 84, 30, 3);
    planks(TIMBER, 10, 22, 92, 20, true);
    A(SHADE, 0.3, 14, 42, 84, 3);
    for (let x = 16; x < 96; x += 14) { R(GLASS, x, 26, 8, 11); R('#e8d6a8', x + 1, 27, 6, 9); R(DARKWOOD, x + 4, 27, 1, 9); R(DARKWOOD, x + 1, 31, 6, 1); A('#ffd58a', 0.4, x + 1, 27, 2, 9); }
    door(48, 48, 16, 22, DARKWOOD, true);
    win(p, 22, 50, 10, 10, wallCol);
    R(signCol, 70, 49, 20, 11); R('#f4f1e8', 71, 50, 18, 9); for (let j = 0; j < 3; j++) R('#3a3a46', 73, 52 + j * 2, 14 - j * 3, 1);
    roof(TERRA, 4, 8, 104, 16, { lift: 0, top: 0.7 });
    R(sh(TIMBER, -1.2), 10, 41, 92, 1);
  });
}

function paintOttoman(scene) {
  const T = (key, w, h, fn, o) => tex(scene, key, w, h, fn, o);

  // The palace gate: a pointed arch between two towers with lead cone caps.
  T('c20_palace', 176, 104, p => {
    const { R, A, cast } = p;
    cast(16, 99, 144, 6);
    stoneWall(p, STONE, 14, 54, 148, 44);
    for (let x = 14; x < 160; x += 8) { R(STONE, x, 50, 5, 4); R(sh(STONE, 0.8), x, 50, 5, 1); }
    A(SHADE, 0.2, 14, 54, 148, 3);
    for (const x of [44, 104]) {
      stoneWall(p, sh(STONE, 0.3), x, 26, 28, 72);
      A(SHADE, 0.28, x + 22, 26, 6, 72);
      R(sh(STONE, -0.6), x - 2, 24, 32, 3); R(sh(STONE, 0.8), x - 2, 24, 32, 1);
      cone(p, LEAD, x - 3, 2, 34, 22);
      win(p, x + 11, 40, 5, 10, STONE); win(p, x + 11, 62, 5, 10, STONE);
    }
    stoneWall(p, sh(STONE, 0.15), 72, 40, 32, 58);
    for (let x = 72; x < 104; x += 8) { R(STONE, x, 36, 5, 4); R(sh(STONE, 0.8), x, 36, 5, 1); }
    archway(p, 78, 62, 20, 36, false);
    R(GOLDC, 79, 48, 18, 8); R('#1e4a3a', 80, 49, 16, 6); R(GOLDC, 83, 51, 10, 1); R(GOLDC, 85, 53, 6, 1);
    A(SHADE, 0.3, 72, 40, 32, 4);
  });

  // The Janissaries' soup kettles: one upright, one tipped over with its soup on the ground.
  T('c20_kettles', 48, 30, p => {
    const { E, R, A } = p;
    E(SHADE, 26, 27, 20, 3, 0.22);
    E(COPPER, 12, 17, 9, 8); E(sh(COPPER, 0.9), 8, 13, 3, 3); E(sh(COPPER, -0.9), 17, 21, 3, 3);
    E('#2a1c18', 12, 10, 7, 2.4); E('#c9a860', 12, 10.5, 5, 1.4);
    R(IRON, 2, 15, 2, 3); R(IRON, 20, 15, 2, 3);
    E('#c9a860', 41, 26, 6, 2, 0.85); A('#e8d08a', 0.8, 39, 25, 4, 1);
    E(COPPER, 33, 19, 8, 7); E(sh(COPPER, 0.9), 29, 15, 3, 2); E(sh(COPPER, -0.9), 33, 24, 5, 2);
    E('#2a1c18', 39, 19, 3, 6); E('#c9a860', 40, 21, 2, 3);
  });

  // Crates of new arms on the quay.
  T('c20_crates', 48, 32, p => {
    const { E, R, planks } = p;
    E(SHADE, 28, 29, 20, 3, 0.22);
    for (const [x, y] of [[2, 16], [22, 16], [12, 2]]) { planks('#9a6a3a', x, y, 18, 14, false); R(DARKWOOD, x + 2, y + 2, 14, 1); R(IRON, x + 6, y + 6, 6, 2); }
  });

  // The railway station: a tall hall with a clock between two low wings.
  T('c20_station', 144, 96, p => {
    const { R, E, cast, wall, roof } = p, W = '#e6d8b8';
    cast(10, 92, 126, 5);
    wall(W, 10, 42, 124, 48, 3);
    roof(GREYTILE, 4, 30, 136, 14, { lift: 0, top: 0.86 });
    wall(sh(W, 0.3), 50, 24, 44, 66, 3);
    roof(GREYTILE, 44, 10, 56, 16, { lift: 0, top: 0.5 });
    for (const x of [18, 34, 102, 118]) { archway(p, x, 56, 9, 18); R(sh(W, 0.9), x - 1, 74, 11, 1); }
    archway(p, 62, 58, 20, 32);
    E(GOLDC, 72, 42, 7, 7); E('#f4f1e8', 72, 42, 5.5, 5.5); R('#22202e', 72, 38, 1, 5); R('#22202e', 72, 42, 4, 1);
    R(sh(W, -0.7), 10, 86, 124, 4);
  });

  // A steam train on its rails: carriage, cab, boiler and a puff of smoke.
  T('c20_train', 144, 48, p => {
    const { R, E, A, block } = p;
    for (let x = 2; x < 142; x += 6) R('#5a4630', x, 43, 3, 4);
    R('#9a9aa4', 0, 42, 144, 1); R('#5a5a66', 0, 46, 144, 1);
    A(SHADE, 0.25, 6, 40, 132, 3);
    block('#3a5a4a', 6, 14, 54, 24); R(sh('#3a5a4a', -1), 6, 32, 54, 1);
    for (let x = 12; x < 54; x += 12) { R('#cfe6f0', x, 19, 7, 8); R('#ffffff', x, 19, 2, 8); R(sh('#3a5a4a', 0.9), x - 1, 18, 9, 1); }
    R('#22262e', 4, 12, 58, 3); R('#4a4e5a', 4, 12, 58, 1);
    R('#22262e', 60, 32, 6, 2);
    block('#7a2a22', 66, 10, 20, 28); R('#cfe6f0', 70, 15, 9, 8); R('#ffffff', 70, 15, 2, 8); R('#22262e', 64, 8, 24, 3);
    block('#22262e', 86, 20, 40, 18); R('#4a4e5a', 86, 20, 40, 2); R('#0e1014', 86, 34, 40, 4);
    for (const x of [96, 110]) R(GOLDC, x, 20, 2, 18);
    E(GOLDC, 102, 18, 3, 3);
    R('#16181e', 114, 6, 6, 14); R('#16181e', 112, 4, 10, 3); R('#4a4e5a', 114, 6, 1, 14);
    for (let i = 0; i < 8; i++) R('#7a2a22', 126 + i, 30 + i, 2, 8 - i);
    for (const x of [16, 50, 74, 94, 108, 122]) { E('#16181e', x, 39, 5, 5); E('#8a8a94', x, 39, 2, 2); }
    R('#8a8a94', 92, 39, 32, 1);
    E('#d8d8d8', 120, 1, 6, 3, 0.7); E('#e8e8e8', 131, 3, 5, 3, 0.5); E('#f2f2f2', 139, 6, 4, 2, 0.35);
  });

  // A telegraph pole.
  T('c20_pole', 16, 60, p => {
    const { R, E } = p;
    E(SHADE, 9, 58, 6, 2, 0.22);
    R(TIMBER, 7, 4, 2, 54); R(sh(TIMBER, 0.8), 7, 4, 1, 54);
    R(TIMBER, 1, 8, 14, 2); R(TIMBER, 3, 15, 10, 2); R(sh(TIMBER, 0.8), 1, 8, 14, 1);
    for (const [x, y] of [[1, 6], [13, 6], [3, 13], [11, 13]]) { R('#cfe6f0', x, y, 2, 2); R('#ffffff', x, y, 1, 1); }
  });
}

// ---------------------------------------------------------------- Egypt and the Sudan

function paintNile(scene) {
  const T = (key, w, h, fn, o) => tex(scene, key, w, h, fn, o);

  // Al-Azhar: a sandstone front of pointed arches, a dome and two minarets.
  T('c20_azhar', 176, 112, p => {
    const { R, A, cast } = p;
    cast(14, 107, 150, 6);
    minaret(p, SANDSTONE, 132, 4, 60); minaret(p, sh(SANDSTONE, -0.2), 30, 22, 60);
    dome(p, '#cfc2a0', 78, 58, 20, 0.85);
    stoneWall(p, SANDSTONE, 12, 58, 152, 48);
    for (let x = 12; x < 162; x += 6) { R(SANDSTONE, x, 54, 4, 4); R(sh(SANDSTONE, 0.8), x, 54, 4, 1); }
    for (let x = 12; x < 164; x += 8) R('#b8683a', x, 61, 4, 3);
    for (let x = 20; x < 150; x += 20) if (x !== 80) { archway(p, x, 74, 12, 24); R(sh(SANDSTONE, 0.9), x - 1, 98, 14, 1); }
    archway(p, 78, 68, 20, 38);
    R('#b8683a', 76, 66, 24, 2);
    A(SHADE, 0.22, 12, 58, 152, 3); A(SHADE, 0.25, 158, 58, 6, 48);
  });

  // The pyramids, far off, with a drift of sand at their feet.
  T('c20_pyramids', 208, 72, p => {
    const { E } = p;
    E(SHADE, 112, 68, 96, 4, 0.2);
    pyramid(p, 118, 68, 84, 46, '#d0ae70');
    pyramid(p, 44, 68, 104, 62);
    pyramid(p, 4, 68, 64, 36, '#dcbc80');
    E('#e8d0a0', 60, 68, 50, 3); E('#e8d0a0', 160, 69, 40, 2.5);
  });

  // The khedive's palace: a cream front with two floors of arches and a small dome.
  T('c20_kpalace', 144, 104, p => {
    const { R, A, cast, wall, steps } = p, W = '#f0dcc0';
    cast(10, 99, 126, 6);
    dome(p, '#7aa0a8', 72, 30, 14, 0.9);
    wall(W, 10, 34, 124, 62, 3);
    wall(sh(W, 0.3), 52, 28, 40, 68, 3);
    for (const y of [42, 68]) for (let x = 16; x < 126; x += 14) if (x < 50 || x > 84) { archway(p, x, y, 9, y === 42 ? 16 : 20); R(sh(W, 0.9), x - 1, y + (y === 42 ? 16 : 20), 11, 1); }
    archway(p, 62, 62, 20, 34);
    win(p, 66, 38, 12, 12, W); R(sh(W, 0.9), 71, 38, 1, 12);
    R(sh(W, -0.8), 8, 30, 128, 4); R(sh(W, 0.9), 8, 30, 128, 1);
    R('#b8683a', 10, 62, 124, 2);
    A(SHADE, 0.25, 128, 34, 6, 62);
    steps('#d8d0bc', 60, 96, 24, 3);
    flag(p, 72, 4, [RED, RED, RED], 12);
  });

  // A Nile sailing boat with one tall slanting sail.
  T('c20_nileboat', 80, 86, p => {
    const { R } = p;
    mast(p, 34, 14, 58);
    for (let y = 8; y < 60; y++) {
      const sx = Math.round(26 + (64 - y) * 0.6);
      for (let x = sx; x < 61; x++) { const u = (x - sx) / Math.max(1, 61 - sx); R(u < 0.3 ? sh(SAIL, 0.6) : u > 0.75 ? sh(SAIL, -0.7) : SAIL, x, y, 1, 1); }
      if (y % 9 === 0) R(sh(SAIL, -1), sx, y, 61 - sx, 1);
    }
    for (let i = 0; i < 62; i++) R(DARKWOOD, Math.round(24 + i * 0.6), 66 - i, 2, 1);
    hull(p, '#7a4a2a', 6, 74, 78, 10, { stern: 6, bow: 8, stripe: '#2f6a8a' });
    R('#c9a870', 20, 62, 10, 6); R(sh('#c9a870', -0.8), 20, 66, 10, 2);
  });

  // Bales of cotton tied with rope.
  T('c20_cotton', 48, 30, p => {
    const { R, E, block, grain } = p;
    E(SHADE, 28, 27, 20, 3, 0.22);
    for (const [x, y] of [[2, 14], [24, 14], [13, 2]]) {
      block('#f1ece0', x, y, 22, 13); grain('#f1ece0', x + 1, y + 1, 20, 11, 0.18, x);
      R('#a8845a', x + 7, y, 2, 13); R('#a8845a', x + 15, y, 2, 13); R('#a8845a', x, y + 6, 22, 1);
    }
  });

  // Rows of cotton bushes and of grain, laid flat on the ground.
  T('c20_cottonrow', 48, 16, p => {
    const { E, R, A } = p;
    for (let x = 2; x < 46; x += 6) for (const y of [2, 9]) {
      A(SHADE, 0.2, x + 1, y + 5, 5, 1);
      E('#3a6a3a', x + 2.5, y + 3, 3, 2.5); E('#5a8a4a', x + 1.5, y + 2, 1.5, 1.2);
      R('#f4f1e8', x + 1, y, 2, 2); R('#ffffff', x + 1, y, 1, 1); R('#f4f1e8', x + 4, y + 2, 1, 1);
    }
  }, { noLine: true });
  T('c20_grainrow', 48, 16, p => {
    const { R, A } = p;
    for (let x = 1; x < 47; x += 3) for (const y of [1, 9]) {
      const tall = 4 + Math.round(hash(x, y, 4) * 2);
      A(SHADE, 0.2, x + 1, y + 6, 2, 1);
      R('#6a8a3a', x, y + 6 - tall, 1, tall); R('#8aaa4a', x + 1, y + 7 - tall, 1, tall - 1); R('#d8c060', x, y + 5 - tall, 1, 2);
    }
  }, { noLine: true });

  // A flat-roofed house of mud brick, with roof beams poking out and water jars by the door.
  T('c20_mudhouse', 112, 64, p => {
    const { R, A, E, cast, wall, door } = p;
    cast(12, 60, 92, 5);
    wall(MUD, 12, 20, 88, 38, 2);
    R(sh(MUD, 0.5), 10, 15, 92, 6); R(sh(MUD, 1), 10, 15, 92, 1); R(sh(MUD, -1), 10, 20, 92, 1);
    for (let x = 18; x < 98; x += 12) { R(DARKWOOD, x, 24, 2, 2); A(SHADE, 0.3, x, 26, 2, 3); }
    door(48, 34, 16, 24, DARKWOOD, true);
    win(p, 24, 34, 6, 7, MUD); win(p, 82, 34, 6, 7, MUD);
    A(SHADE, 0.25, 94, 20, 6, 38);
    for (const [x, col] of [[36, '#a8583a'], [72, '#8a4a2a']]) { E(col, x, 53, 4, 5); E(sh(col, 0.9), x - 1.5, 50, 1.5, 2); R(sh(col, -1), x - 2, 47, 5, 2); }
  });

  // A camel at rest, with a saddle cloth.
  T('c20_camel', 44, 32, p => {
    const { E, R } = p, C = '#c9a064';
    E(SHADE, 22, 29, 18, 3, 0.22);
    E(C, 19, 21, 13, 6); E(sh(C, -0.8), 21, 25, 10, 2);
    E(C, 18, 13, 6, 5); E(sh(C, 0.8), 15.5, 11, 3, 2);
    R(C, 30, 8, 4, 14); R(sh(C, 0.8), 30, 8, 1, 14); R(sh(C, -0.8), 33, 8, 1, 14);
    E(C, 35, 7, 5, 3); R('#22202e', 37, 6, 1, 1); R(sh(C, -1), 38, 8, 2, 1); R(C, 32, 3, 2, 2);
    R(sh(C, -0.9), 9, 26, 9, 2); R(sh(C, -0.9), 23, 26, 9, 2);
    R(RED, 13, 15, 12, 4); R(GOLDC, 13, 18, 12, 1); R(sh(RED, 0.8), 13, 15, 12, 1);
  });
}

// ---------------------------------------------------------------- Qing China

// A foreign trading house: white walls, two floors of shaded verandas, a flag.
function foreignHouse(scene, key, flagCols, corner) {
  tex(scene, key, 144, 96, p => {
    const { R, A, cast, wall, door } = p, W = '#f1ece0';
    cast(10, 92, 126, 5);
    wall(W, 12, 30, 120, 60, 3);
    for (const y of [36, 62]) {
      R(GLASS, 16, y, 112, 22); A('#3a4a5a', 0.5, 16, y, 112, 22); A(SHADE, 0.4, 16, y, 112, 4);
      for (let x = 22; x < 122; x += 14) { R('#2f6a5a', x + 1, y + 5, 6, 13); R(sh('#2f6a5a', 0.8), x + 1, y + 5, 1, 13); R(sh('#2f6a5a', -0.8), x + 2, y + 9, 4, 1); R(sh('#2f6a5a', -0.8), x + 2, y + 13, 4, 1); }
      for (let x = 16; x < 130; x += 14) { R('#f4f1e8', x, y, 3, 22); R(sh('#f4f1e8', -0.8), x + 2, y, 1, 22); }
      R('#f4f1e8', 14, y + 20, 116, 3); R(sh('#f4f1e8', -1), 14, y + 22, 116, 1);
    }
    door(65, 66, 14, 24, '#2f6a5a');
    R('#c9c0a8', 8, 26, 128, 5); R(sh('#c9c0a8', 1), 8, 26, 128, 1); R(sh('#c9c0a8', -1), 8, 30, 128, 1);
    A(SHADE, 0.2, 126, 30, 6, 60);
    flag(p, 72, 2, flagCols, 24);
    if (corner) R(corner, 73, 2, 3, 3);
  });
}

function paintChina(scene) {
  const T = (key, w, h, fn, o) => tex(scene, key, w, h, fn, o);

  // An official hall: red pillars on a stone platform under a sweeping grey roof.
  T('c20_yamen', 176, 100, p => {
    const { R, A, cast, wall, roof, pillar, lattice, door, steps, lamp } = p;
    cast(18, 95, 144, 6);
    R(STONE, 16, 86, 144, 7); R(sh(STONE, 0.8), 16, 86, 144, 1); R(sh(STONE, -1), 16, 92, 144, 1);
    wall('#e8dcc0', 24, 50, 128, 36, 4);
    for (const x of [34, 54, 110, 130]) lattice(x, 58, 12, 18);
    door(78, 58, 20, 28, LACQ, true);
    for (let x = 22; x < 156; x += 22) pillar('#c8262c', x, 50, 36, 3);
    roof(GREYTILE, 8, 24, 160, 26, { lift: 4, top: 0.55, orn: '#2f7a5a' });
    R('#1e2a4a', 76, 46, 24, 8); R(GOLDC, 79, 48, 18, 1); R(GOLDC, 82, 51, 12, 1);
    steps(STONE, 76, 93, 24, 2);
    lamp(70, 66); lamp(106, 66);
    A(SHADE, 0.25, 24, 50, 128, 4);
  });

  // A shop house with paper windows and lanterns.
  T('c20_chouse', 112, 72, p => {
    const { R, cast, wall, roof, lattice, pillar, door, lamp } = p;
    cast(12, 68, 90, 5);
    wall('#e8dcc0', 16, 34, 80, 32, 3);
    lattice(22, 40, 20, 18, DARKWOOD, '#f4efe2'); lattice(70, 40, 20, 18, DARKWOOD, '#f4efe2');
    door(48, 42, 16, 24, DARKWOOD, true);
    for (const x of [16, 44, 65, 92]) pillar('#8a2a22', x, 34, 32, 3);
    R(DARKWOOD, 14, 64, 84, 3);
    roof(GREYTILE, 6, 12, 100, 22, { lift: 3, top: 0.45, ridge: '#3a3e4a' });
    lamp(40, 40); lamp(72, 40);
  });

  // A Chinese war junk: stout hull, high stern, battened sails.
  T('c20_junk', 112, 88, p => {
    const { R } = p;
    mast(p, 40, 10, 66); mast(p, 70, 4, 72); mast(p, 92, 22, 54);
    junkSail(p, 40, 14, 26, 44); junkSail(p, 70, 8, 30, 50); junkSail(p, 92, 26, 18, 32, '#b8683a');
    hull(p, '#7a4a2a', 6, 106, 80, 14, { stern: 14, bow: 6, stripe: '#c8262c' });
    R('#f4f1e8', 98, 70, 4, 3); R('#1a1018', 99, 71, 2, 1);
  });

  // A British gunboat: a dark hull with gun ports, two masts and a smoking funnel.
  T('c20_gunboat', 112, 84, p => {
    const { R, E } = p;
    mast(p, 28, 14, 54); mast(p, 86, 20, 48);
    squareSail(p, '#e8e2d0', 29, 20, 24, 16); squareSail(p, '#e8e2d0', 29, 40, 26, 14); squareSail(p, '#e8e2d0', 87, 26, 20, 14);
    R('#22262e', 54, 32, 9, 34); R('#4a4e5a', 54, 32, 2, 34); R(RED, 54, 37, 9, 3); R('#16181e', 53, 30, 11, 3);
    E('#cfcfcf', 62, 24, 7, 4, 0.75); E('#e6e6e6', 72, 17, 8, 4, 0.55); E('#f2f2f2', 84, 10, 7, 3, 0.35);
    hull(p, '#2a2a32', 6, 108, 76, 12, { stern: 6, bow: 6, stripe: '#f4f1e8', guns: true });
    flag(p, 10, 44, [RED, RED, RED], 16); R(BLUE, 11, 44, 3, 3);
  });

  // The commissioner's yard: a fenced trench where the seized chests are broken up.
  T('c20_yard', 80, 46, p => {
    const { R, A, E, planks } = p;
    E(SHADE, 42, 43, 36, 3, 0.2);
    R('#6a5238', 6, 14, 68, 26); R(sh('#6a5238', 0.8), 6, 14, 68, 1);
    R('#2a2018', 9, 17, 62, 20); A('#5a7a6a', 0.55, 10, 26, 60, 10); A('#ffffff', 0.25, 14, 28, 10, 1); A('#ffffff', 0.25, 40, 31, 14, 1);
    planks('#9a6a3a', 16, 19, 13, 9, false); planks('#8a5a2a', 46, 23, 13, 8, false);
    R('#3a2418', 31, 27, 7, 3); R('#3a2418', 60, 20, 5, 4); R('#9a6a3a', 34, 21, 6, 2);
    for (let x = 4; x < 76; x += 8) { R(TIMBER, x, 5, 2, 11); R(sh(TIMBER, 0.8), x, 5, 1, 11); }
    R(TIMBER, 4, 8, 72, 1); R(sh(TIMBER, -0.8), 4, 12, 72, 1);
    for (let x = 4; x < 76; x += 8) if (x < 28 || x > 46) { R(TIMBER, x, 34, 2, 10); R(sh(TIMBER, 0.8), x, 34, 1, 10); }
  });

  // A stack of sealed chests.
  T('c20_chests', 48, 32, p => {
    const { E, R, planks } = p;
    E(SHADE, 28, 29, 20, 3, 0.22);
    for (const [x, y] of [[2, 16], [22, 16], [12, 2]]) { planks('#6a4a2a', x, y, 18, 14, false); R(IRON, x, y + 3, 18, 1); R(IRON, x, y + 10, 18, 1); R(RED, x + 7, y + 5, 4, 4); R(sh(RED, 0.9), x + 7, y + 5, 1, 1); }
  });

  // The gate of the Forbidden City: red walls, three openings, a double roof of yellow tiles.
  T('c20_gate', 240, 120, p => {
    const { R, A, cast, wall, roof, pillar, steps } = p;
    cast(20, 115, 200, 7);
    wall(LACQ, 14, 66, 212, 48, 3);
    for (const [x, w] of [[52, 22], [109, 22], [166, 22]]) {
      for (let j = 0; j < 30; j++) { const inset = j < 8 ? Math.round(8 - Math.sqrt(64 - (8 - j) * (8 - j))) : 0; R(GLASS, x + inset, 84 + j, w - inset * 2, 1); }
      R(sh(LACQ, -1.2), x - 2, 82, w + 4, 2);
    }
    A('#ffd58a', 0.25, 111, 100, 6, 14);
    R(sh(LACQ, -0.8), 14, 108, 212, 6);
    wall(LACQ, 44, 40, 152, 26, 3);
    for (let x = 50; x < 192; x += 14) pillar('#c8262c', x, 42, 24, 3);
    roof('#d8a830', 30, 24, 180, 18, { lift: 4, top: 0.7, gold: true, orn: '#2f7a5a' });
    roof('#d8a830', 56, 2, 128, 18, { lift: 4, top: 0.55, gold: true, orn: '#2f7a5a' });
    steps('#d8d0bc', 100, 114, 40, 2);
  });

  // The marble boat: a stone hull that will never sail, with a two-storey pavilion on top.
  T('c20_marbleboat', 144, 84, p => {
    const { R, A, block, roof } = p, M = MARBLE;
    A('#0a1a2a', 0.25, 10, 78, 124, 4);
    block(M, 8, 60, 124, 17);
    for (let i = 0; i < 9; i++) { R(M, 132 + i, 60 + i, 1, 17 - i * 2 > 0 ? 17 - i * 2 : 1); R(sh(M, -0.6), 132 + i, 60 + i, 1, 1); }
    for (let x = 18; x < 130; x += 12) R(sh(M, -0.7), x, 61, 1, 15);
    R(sh(M, -0.7), 9, 68, 122, 1); R(sh(M, 1), 8, 60, 124, 1);
    block(sh(M, 0.3), 26, 38, 92, 22);
    for (let x = 32; x < 112; x += 14) { R('#3a4a5a', x, 45, 8, 15); R('#3a4a5a', x + 1, 44, 6, 1); R('#3a4a5a', x + 2, 43, 4, 1); R(sh(M, 0.9), x - 1, 46, 1, 14); R('#5a6a7a', x + 1, 46, 2, 10); }
    R(sh(M, -0.6), 22, 35, 100, 4); R(sh(M, 0.9), 22, 35, 100, 1);
    block(sh(M, 0.4), 40, 17, 64, 18);
    for (let x = 46; x < 98; x += 12) { R('#3a4a5a', x, 22, 7, 13); R('#3a4a5a', x + 1, 21, 5, 1); R('#5a6a7a', x + 1, 23, 2, 8); }
    roof('#b8b4a8', 34, 5, 76, 11, { lift: 2, top: 0.6 });
    for (let x = 12; x < 128; x += 6) R(sh(M, -0.4), x, 56, 1, 4);
    R(sh(M, 0.6), 10, 55, 120, 1);
    A('#ffffff', 0.5, 10, 77, 124, 1);
  });
}

// ---------------------------------------------------------------- small things

function paintSmall(scene) {
  const S = (key, w, h, fn, o) => tex(scene, key, w, h, fn, o);
  S('c20_goal', 13, 11, ({ R }) => {
    R('#ffd75e', 0, 4, 7, 3);
    for (let c = 6; c <= 12; c++) { const h = 12 - c; R('#ffd75e', c, 5 - h, 1, 2 * h + 1); }
    R('#fff2b0', 1, 5, 9, 1);
  });
  // the gold ring that marks a drop spot
  S('c20_ring', 34, 16, ({ c }) => {
    c.strokeStyle = '#ffd75e'; c.lineWidth = 2; c.beginPath(); c.ellipse(17, 8, 15, 6, 0, 0, Math.PI * 2); c.stroke();
    c.strokeStyle = 'rgba(255,242,176,0.55)'; c.lineWidth = 1; c.beginPath(); c.ellipse(17, 8, 11, 4, 0, 0, Math.PI * 2); c.stroke();
  }, { noLine: true });
  // things you carry
  S('c20_arms', 14, 12, ({ planks, R }) => { planks('#9a6a3a', 0, 0, 14, 12, false); R(IRON, 4, 5, 6, 2); });
  S('c20_tracts', 14, 12, ({ R }) => { R('#f4f1e8', 1, 2, 12, 9); R('#d8d0bc', 1, 10, 12, 1); R('#3a3a46', 3, 4, 8, 1); R('#3a3a46', 3, 6, 6, 1); R('#a8845a', 6, 2, 2, 9); R('#a8845a', 1, 6, 12, 1); });
  S('c20_bale', 14, 12, ({ block, R }) => { block('#f1ece0', 0, 0, 14, 12); R('#a8845a', 4, 0, 2, 12); R('#a8845a', 9, 0, 2, 12); R('#a8845a', 0, 5, 14, 1); });
  S('c20_chest', 14, 12, ({ planks, R }) => { planks('#6a4a2a', 0, 0, 14, 12, false); R(IRON, 0, 3, 14, 1); R(IRON, 0, 9, 14, 1); R(RED, 5, 4, 4, 4); });
  // boss bullets: a stone ball and a burning shot (the chest is the third)
  S('c20_ball', 9, 9, ({ E }) => { E('#d8d4c8', 4.5, 4.5, 4, 4); E('#ffffff', 3.5, 3.5, 1.5, 1.5); E('#9a968a', 6, 6, 1.5, 1.5); });
  S('c20_shot', 8, 8, ({ E, R }) => { E('#ff8a2a', 4, 4, 3.5, 3.5); E('#ffe08a', 3.5, 3.5, 1.5, 1.5); R('#ffffff', 3, 3, 1, 1); });
}

// ---------------------------------------------------------------- the boss

function paintBoss(scene) {
  // The Marble Warship: the stone boat built with the navy's money, woken by the rift.
  tex(scene, 'c20_marbleboss', 64, 64, p => {
    const { R, E, A, block } = p, M = MARBLE;
    E(SHADE, 32, 61, 28, 3, 0.35);
    block(M, 4, 42, 52, 14);
    for (let i = 0; i < 6; i++) R(M, 56 + i, 42 + i, 1, Math.max(1, 14 - i * 2));
    for (let x = 10; x < 56; x += 9) R(sh(M, -0.7), x, 43, 1, 12);
    R(sh(M, -0.7), 5, 49, 50, 1);
    for (let x = 12; x < 52; x += 9) { R('#1a1018', x, 45, 3, 3); A('#ff8a2a', 0.85, x, 45, 3, 3); }
    block(sh(M, 0.3), 12, 26, 38, 16);
    for (let x = 16; x < 46; x += 8) { R('#3a4a5a', x, 30, 5, 12); R('#3a4a5a', x + 1, 29, 3, 1); }
    block(sh(M, 0.4), 20, 14, 24, 12);
    for (let j = 0; j < 7; j++) { const w = 34 - (6 - j) * 3; R(j < 3 ? '#c8c4b8' : '#a8a498', 32 - w / 2, 6 + j, w, 1); }
    E('#ff5d3a', 27, 20, 1.8, 1.4); E('#ff5d3a', 37, 20, 1.8, 1.4); R('#ffe08a', 27, 20, 1, 1); R('#ffe08a', 37, 20, 1, 1);
    R('#1a1018', 29, 23, 6, 1);
    A('#c9b8ff', 0.4, 30, 0, 5, 5); R('#c9b8ff', 31, 1, 2, 2);
  });
}

// ---------------------------------------------------------------- minigame backdrops

// A painted scene behind each learning game, sunk into the dark so the cards
// read clearly. Painted the first time its game opens.
const GW = 396, GH = 196;
const BACK = {
  // Istanbul at dusk: domes and minarets over the water
  kettles: { sky: ['#3a2a5a', '#8a4a6a', '#e89a5a'], paint: p => {
    const { R, A, E } = p;
    E('#ffd58a', 300, 118, 18, 18, 0.9);
    R('#2a3a5a', 0, 150, GW, 46); for (let i = 0; i < 40; i++) A('#ffd58a', 0.35, Math.round(hash(i, 1) * GW), 152 + Math.round(hash(i, 2) * 40), 6, 1);
    R('#2a1c3a', 0, 140, GW, 12);
    for (const [cx, r] of [[70, 26], [120, 14], [210, 34], [262, 16], [340, 22]]) dome(p, '#3a2a4a', cx, 140, r, 0.8);
    for (const x of [40, 100, 168, 250, 300, 372]) minaret(p, '#3a2a4a', x, 62 + (x % 3) * 8, 140);
  } },
  // The age of reform: telegraph wires over a railway
  reforms: { sky: ['#2a3a5a', '#5a7a9a', '#d8c8a8'], paint: p => {
    const { R, A, E } = p;
    R('#4a5a4a', 0, 150, GW, 46); R('#3a4a3a', 0, 150, GW, 2);
    for (let x = 0; x < GW; x += 10) R('#3a2a22', x, 170, 5, 8);
    R('#9a9aa4', 0, 169, GW, 2); R('#6a6a74', 0, 177, GW, 2);
    for (const x of [30, 150, 270, 390]) { R('#3a2a22', x, 60, 4, 92); R('#5a4632', x, 60, 1, 92); R('#3a2a22', x - 10, 66, 24, 3); R('#3a2a22', x - 7, 76, 18, 3); }
    for (let x = 0; x < GW; x++) { const u = ((x + 90) % 120) / 120, sag = Math.round(Math.sin(u * Math.PI) * 9); R('#1a1420', x, 66 + sag, 1, 1); R('#1a1420', x, 76 + sag, 1, 1); }
    E('#e8e8e8', 330, 120, 16, 7, 0.5); E('#f2f2f2', 352, 108, 12, 6, 0.4);
    R('#1e2026', 250, 132, 60, 34); R('#1e2026', 310, 144, 46, 22); R('#1e2026', 340, 124, 8, 20); A('#ffd58a', 0.7, 260, 140, 10, 8);
  } },
  // Egypt: the pyramids, palms and the Nile
  khedive: { sky: ['#5a7aa8', '#c8b88a', '#e8c88a'], paint: p => {
    const { R, A, E } = p;
    E('#fff2c0', 80, 50, 14, 14, 0.9);
    R('#c8a468', 0, 132, GW, 64);
    pyramid(p, 200, 134, 150, 86, '#c8a060'); pyramid(p, 110, 134, 96, 54, '#d0aa6a');
    R('#3a6a8a', 0, 160, GW, 20); for (let i = 0; i < 30; i++) A('#ffffff', 0.4, Math.round(hash(i, 5) * GW), 162 + Math.round(hash(i, 6) * 16), 8, 1);
    R('#4a7a3a', 0, 156, GW, 4); R('#4a7a3a', 0, 180, GW, 3);
    for (const x of [24, 62, 330, 372]) { R('#5a3a22', x, 110, 3, 48); for (let i = -3; i <= 3; i++) for (let k = 0; k < 14; k++) R('#2a5a2a', x + 1 + i * k * 0.9, 108 - 6 + Math.abs(i) * k * 0.45 + (i === 0 ? -k * 0.4 : 0), 2, 2); }
  } },
  // The Sudan: dunes, tents and a thin moon
  mahdi: { sky: ['#1a1a3a', '#4a3a5a', '#c87a4a'], paint: p => {
    const { R, A, E } = p;
    E('#f4f1e8', 320, 40, 10, 10); E('#2a2240', 324, 37, 9, 9);
    for (let i = 0; i < 40; i++) A('#ffffff', 0.7, Math.round(hash(i, 8) * GW), Math.round(hash(i, 9) * 80), 1, 1);
    E('#a8683a', 90, 180, 170, 46); E('#b8783a', 320, 186, 150, 48); E('#c88a4a', 200, 200, 220, 40);
    E('#d89a5a', 60, 150, 60, 6, 0.5); E('#e0a868', 300, 152, 70, 5, 0.5);
    for (const [x, s] of [[120, 1], [170, 0.8], [250, 1.1]]) for (let j = 0; j < 26 * s; j++) { const w = Math.round(j * 1.3); R(j % 6 < 3 ? '#e8dcc0' : '#d8c8a8', x - w / 2, 150 + j - 26 * s, Math.round(w * 0.55), 1); R('#a8987a', x - w / 2 + Math.round(w * 0.55), 150 + j - 26 * s, w - Math.round(w * 0.55), 1); }
    R('#2f6a5a', 200, 96, 14, 9); R('#3a2a22', 199, 96, 1, 34);
  } },
  // Beijing: palace roofs behind a red wall
  names: { sky: ['#3a3a5a', '#8a6a7a', '#e8b88a'], paint: p => {
    const { R, A, roof } = p;
    for (const [x, y, w] of [[20, 96, 150], [230, 104, 150]]) { R('#6a1e22', x + 14, y + 22, w - 28, 40); roof('#b88a28', x, y, w, 22, { lift: 4, top: 0.6, gold: true }); }
    R('#7a2226', 120, 86, 160, 60); for (let x = 128; x < 276; x += 16) R('#9a2a2e', x, 90, 4, 56);
    roof('#c89a30', 96, 62, 208, 26, { lift: 5, top: 0.65, gold: true, orn: '#2f7a5a' });
    roof('#c89a30', 130, 38, 140, 22, { lift: 5, top: 0.5, gold: true, orn: '#2f7a5a' });
    R('#8a2226', 0, 146, GW, 50); R('#c89a30', 0, 142, GW, 5); R('#5a1418', 0, 190, GW, 6);
    for (let x = 6; x < GW; x += 22) A('#000000', 0.18, x, 148, 1, 42);
  } },
};

export function gameBackdrop(scene, kind) {
  const B = BACK[kind];
  if (!B) return null;
  const key = 'c20_bg_' + kind;
  tex(scene, key, GW, GH, p => {
    const { R, A } = p, n = B.sky.length - 1;
    for (let j = 0; j < GH; j++) { const t = j / (GH - 1) * n, i = Math.min(n - 1, Math.floor(t)); R(mixc(B.sky[i], B.sky[i + 1], t - i), 0, j, GW, 1); }
    B.paint(p);
    A('#0e0916', 0.7, 0, 0, GW, GH);
  }, { noLine: true });
  return key;
}

// ---------------------------------------------------------------- people

const WOOD = '#8a5230', W_ = '#f1ece0', DARK = '#2a1c18', GREY = '#c9c9c9';
const ledger = P => { P('#5a2a1e', 0, 18, 4, 6); P('#f4f1e8', 1, 19, 3, 4, true); };
const papers = P => { P('#f4f1e8', 0, 18, 4, 6); P('#8a8a94', 1, 19, 2, 1, true); P('#8a8a94', 1, 21, 2, 1, true); P('#8a8a94', 1, 23, 2, 1, true); };
const purse = (P, E) => { E('#8a5a2a', 1.5, 21, 2.5, 3); P(GOLDC, 1, 18, 2, 1, true); };
const cloth = P => { P('#f4f1e8', 0, 17, 4, 7); P('#d8cdb0', 0, 19, 4, 1, true); P('#d8cdb0', 0, 22, 4, 1, true); };
const boll = (P, E) => { E('#f4f1e8', 1.5, 20, 2.5, 2.5); P('#3a6a3a', 1, 23, 1, 2, true); };
const hoe = P => { P(WOOD, 21, 8, 1, 16); P(IRON, 19, 8, 3, 2); };
const spear = P => { P(WOOD, 21, 4, 1, 24); P('#dfe6ee', 20, 0, 3, 4); P('#ffffff', 21, 0, 1, 2, true); };
const fan = P => { P('#f4f1e8', 19, 10, 5, 4); P('#2f5fa8', 20, 11, 3, 2, true); P(WOOD, 21, 14, 1, 8); };
const teaBox = P => { P('#2f6a5a', 0, 19, 4, 4); P(GOLDC, 0, 19, 4, 1, true); };

// Hats of the 1800s. Each draws the hair under it first.
const under = (E, k) => E(k.hair, 11.5, 8, 5.2, 2.6, false, 9);
function fez(col = '#b8312a') {
  return (P, E, o, back, k) => { under(E, k); P(col, 8, 2, 8, 6); P(sh(col, 0.8), 8, 2, 8, 1, true); P(sh(col, -0.8), 15, 3, 1, 5, true); if (!back) { P('#22202e', 15, 1, 1, 2, true); P('#22202e', 16, 2, 1, 4, true); } k.locks(); };
}
function topHat(col = '#22202e') {
  return (P, E, o, back, k) => { under(E, k); P(col, 8, -1, 8, 8); P(sh(col, 1.2), 8, -1, 1, 8, true); P('#7a2f3a', 8, 5, 8, 1, true); P(col, 6, 7, 12, 1); k.locks(); };
}
function pith(col = '#e8e2d0') {
  return (P, E, o, back, k) => { under(E, k); E(col, 11.5, 5.5, 6, 4.5, false, 8); P(col, 5, 8, 14, 1); P(sh(col, -0.8), 5, 9, 14, 1, true); P(col, 11, 0, 2, 2); k.locks(); };
}
// A Qing official's hat: a dark brim, a red crown and a gold button. The queue hangs down the back.
function qingHat(col = '#22262e') {
  return (P, E, o, back, k) => { under(E, k); E(col, 11.5, 6.5, 6.6, 3, false, 8); P('#c8262c', 8, 2, 8, 4); P(sh('#c8262c', 0.8), 8, 2, 2, 4, true); P(GOLDC, 11, 0, 2, 2, true); if (back) P(k.hair, 11, 10, 2, 9, true); k.locks(); };
}
// The sultan's white turban wound round a red cap, with a jewel and a plume.
const sultanTurban = (P, E, o, back, k) => {
  E('#c8262c', 11.5, 2.5, 4.5, 3); E('#f4f1e8', 11.5, 6, 7.4, 3.8, false, 9);
  [[7, 5], [10, 7], [14, 5], [16, 7]].forEach(([x, y]) => P('#b8b4cc', x, y, 2, 1, true));
  if (!back) { P(GOLDC, 10, 4, 4, 3, true); P('#d6432e', 11, 5, 2, 1, true); P('#f4f1e8', 9, 0, 1, 5, true); P('#f4f1e8', 8, -1, 1, 3, true); }
};
// A long string of red court beads.
const beads = (P, E, o, back) => { if (!back) [[8, 16], [8, 17], [9, 18], [9, 19], [10, 20], [11, 21], [12, 21], [13, 20], [14, 19], [14, 18], [15, 17], [15, 16]].forEach(([x, y], i) => P(i % 5 === 0 ? '#f4d27a' : '#e0482e', x, y, 1, 1, true)); };
// Short cropped hair: the young rebels cut their queues off.
const crop = (P, E, o, back, k) => { E(k.hair, 11.5, 7.2, 6, 4.4, false, 9); k.locks(); };
// The empress dowager's wide court headdress with flowers.
const courtHair = (P, E, o, back, k) => { E(k.hair, 11.5, 7.5, 6, 4, false, 9); P('#1a1018', 4, 1, 16, 4); P('#c8262c', 5, 2, 2, 2, true); P(GOLDC, 11, 1, 2, 2, true); P('#c8262c', 17, 2, 2, 2, true); k.locks(); };

export const CAST = {
  // Istanbul, 1826
  c20_mahmud: { skin: 'tan', robe: '#8a1e2a', vest: '#33303e', hat: sultanTurban, beard: DARK, beard2: 1, sash: GOLDC, trim: GOLDC, epaulettes: GOLDC, item: 'sword' },
  c20_advisor: { skin: 'fair', tunic: '#2a3a6a', legs: '#e8e2d0', hat: 'brim', hatCol: '#22202e', moustache: '#a8784a', collar: '#ffffff', item: 'scroll', boots: DARK },
  c20_agent: { skin: 'tan', robe: '#3a4a3a', hat: 'turban', hatCol: '#e8dcc0', moustache: DARK, sash: '#7a2f3a', item: 'scroll' },
  c20_janissary: { skin: 'tan', tunic: RED, legs: BLUE, hat: 'bork', hatCol: '#f4f1e8', moustache: DARK, sash: GOLDC, item: 'musket' },
  c20_ayan: { skin: 'tan', robe: '#5a6a3a', vest: '#8a6a2a', hat: 'turban', hatCol: GOLDC, beard: '#3a2a22', beard2: 1, item: purse },
  c20_ulama: { skin: 'tan', robe: '#e8e2d0', hat: 'turban', hatCol: '#f4f1e8', beard: '#d8d8d8', beard2: 1, item: 'book' },
  c20_artisan: { skin: 'tan', tunic: '#8a6a4a', legs: '#4a4458', hat: 'cap', hatCol: '#7a2f3a', moustache: DARK, item: 'hammer' },
  c20_greek: { skin: 'fair', robe: '#2a3a5a', vest: '#22202e', hat: 'cap', hatCol: '#22202e', moustache: DARK, sash: RED, item: ledger },
  c20_soldier: { skin: 'tan', tunic: '#5a4a3a', legs: '#3a3a52', hat: 'turban', hatCol: '#c9c0a8', beard: GREY, item: 'staff' },
  // Istanbul, 1908
  c20_officer: { skin: 'tan', tunic: '#3a4a3a', legs: '#3a4a3a', hat: fez(), moustache: DARK, collar: GOLDC, trim: GOLDC, item: 'sword', boots: DARK },
  c20_printer: { skin: 'tan', tunic: '#e8e2d0', legs: '#3a3a52', vest: '#22202e', hat: fez(), moustache: DARK, item: papers },
  c20_editor: { skin: 'fair', tunic: '#22202e', legs: '#3a3a52', hat: fez(), collar: '#ffffff', beard: '#3a2a22', item: papers },
  c20_clerk: { skin: 'tan', tunic: '#2a3a6a', legs: '#22202e', hat: fez(), collar: GOLDC, item: 'scroll' },
  c20_german: { skin: 'pale', tunic: '#3a4a6a', legs: '#22262e', hat: 'helmet', moustache: '#c9a860', collar: RED, item: 'sword', boots: DARK },
  c20_teacher: { skin: 'tan', robe: '#5a3a6a', hat: 'scarf', hatCol: '#e8dcc0', item: 'book' },
  c20_arab: { skin: 'brown', robe: '#e8e2d0', vest: '#5a4630', hat: 'scarf', hatCol: '#f4f1e8', beard: DARK, beard2: 1, item: 'staff' },
  c20_weaver: { skin: 'tan', tunic: '#a8845a', legs: '#5a4630', hat: 'cap', hatCol: '#e8dcc0', beard: '#5a4a3a', item: cloth },
  c20_envoy: { skin: 'pale', tunic: '#22202e', legs: '#4a4458', hat: topHat(), collar: '#ffffff', moustache: '#a8784a', item: 'scroll', boots: DARK },
  // Cairo, 1882
  c20_abduh: { skin: 'tan', robe: '#3a3a52', hat: 'turban', hatCol: '#f4f1e8', beard: DARK, beard2: 1, item: 'book' },
  c20_revivalist: { skin: 'brown', robe: '#4a3a2a', hat: 'turban', hatCol: '#2f6a5a', beard: '#d8d8d8', beard2: 1, item: 'staff' },
  c20_veteran: { skin: 'brown', tunic: '#e8e2d0', legs: '#8a2a2a', hat: fez('#8a2a2a'), beard: GREY, item: 'musket' },
  c20_farmer: { skin: 'brown', robe: '#6a8aa8', hat: 'cap', hatCol: '#e8dcc0', moustache: DARK, item: boll },
  c20_treasurer: { skin: 'tan', tunic: '#22202e', legs: '#3a3a52', hat: fez(), moustache: DARK, collar: '#ffffff', item: ledger },
  c20_arabi: { skin: 'brown', tunic: '#2a3a6a', legs: '#2a3a6a', hat: fez(), moustache: DARK, collar: GOLDC, trim: GOLDC, item: 'sword', boots: DARK },
  c20_banker: { skin: 'pale', tunic: '#3a3a3a', legs: '#5a5a6a', hat: topHat(), moustache: '#5a3a22', collar: '#ffffff', item: purse, boots: DARK },
  c20_pilot: { skin: 'brown', tunic: '#f4f1e8', legs: '#2a3a6a', hat: 'cap', hatCol: '#2a3a6a', beard: DARK, item: 'scroll' },
  c20_consul: { skin: 'pale', tunic: RED, legs: '#22262e', hat: pith(), moustache: '#a8784a', collar: GOLDC, item: 'sword', boots: DARK },
  // The Sudan, 1898
  c20_khalifa: { skin: 'dark', robe: W_, hat: 'turban', hatCol: '#f4f1e8', beard: DARK, beard2: 1, sash: '#2f6a5a', item: 'sword' },
  c20_boat: { skin: 'dark', tunic: W_, legs: '#e8dcc0', hat: 'cap', hatCol: '#f4f1e8', beard: DARK, item: 'hammer' },
  c20_nomad: { skin: 'dark', robe: '#c9b48a', hat: 'turban', hatCol: '#e8dcc0', beard: DARK, item: 'staff' },
  c20_sfarmer: { skin: 'dark', tunic: '#8a9a6a', legs: '#e8dcc0', hat: 'cap', hatCol: '#f4f1e8', item: hoe },
  c20_judge: { skin: 'dark', robe: W_, vest: '#2f6a5a', hat: 'turban', hatCol: '#2f6a5a', beard: '#d8d8d8', beard2: 1, item: 'book' },
  c20_horseman: { skin: 'dark', robe: W_, hat: 'turban', hatCol: RED, beard: DARK, sash: RED, item: spear },
  c20_sufi: { skin: 'brown', robe: '#6a7a5a', hat: 'cap', hatCol: '#f4f1e8', item: 'scroll' },
  c20_prisoner: { skin: 'tan', tunic: '#8a8a94', legs: '#5a5a6a', hat: fez('#8a2a2a'), moustache: DARK, item: ledger },
  // Canton, 1839
  c20_lin: { skin: 'pale', robe: '#2f4a8a', hat: qingHat(), beard: DARK, beard2: 1, trim: GOLDC, wear: beads, item: 'scroll' },
  c20_guard: { skin: 'tan', tunic: '#3a4a6a', legs: '#22202e', hat: 'kasa', hatCol: '#c9a860', hair: '#1a1018', item: 'staff' },
  c20_rpilot: { skin: 'tan', tunic: '#5a6a7a', legs: '#3a3a52', hat: 'kasa', hatCol: '#d8c08a', hair: '#1a1018', item: 'staff' },
  c20_comprador: { skin: 'pale', robe: '#7a5a2a', hat: 'cap', hatCol: '#22202e', moustache: DARK, sash: GOLDC, item: ledger },
  c20_british: { skin: 'pale', tunic: '#2a3a5a', legs: '#e8e2d0', hat: topHat(), collar: '#ffffff', moustache: '#a8784a', item: purse, boots: DARK },
  c20_official: { skin: 'pale', robe: '#5a2a6a', hat: qingHat(), moustache: DARK, item: fan },
  c20_tea: { skin: 'pale', robe: '#2f6a5a', hat: 'cap', hatCol: '#22202e', hair: '#1a1018', item: teaBox },
  c20_candidate: { skin: 'pale', robe: '#6a7a9a', hat: 'cap', hatCol: '#22202e', hair: '#1a1018', item: 'brush' },
  c20_junkcap: { skin: 'tan', tunic: '#3a4a6a', legs: '#22202e', hat: qingHat('#3a3a46'), moustache: DARK, item: 'sword' },
  c20_hong: { skin: 'pale', robe: '#8a7a4a', hat: 'cap', hatCol: '#22202e', hair: '#1a1018', item: 'book' },
  // Beijing, 1900
  c20_reformer: { skin: 'pale', robe: '#3a4a6a', hat: 'cap', hatCol: '#22202e', moustache: DARK, item: 'scroll' },
  c20_qveteran: { skin: 'tan', tunic: '#3a4a6a', legs: '#22202e', hat: 'kasa', hatCol: '#c9a860', beard: GREY, item: 'musket' },
  c20_boxer: { skin: 'tan', tunic: RED, legs: '#22202e', hat: 'band', hatCol: RED, hair: '#1a1018', sash: GOLDC, item: 'sword' },
  c20_student: { skin: 'pale', tunic: '#22262e', legs: '#3a3a52', hat: crop, hair: '#1a1018', collar: '#ffffff', item: 'book' },
  c20_examiner: { skin: 'pale', robe: LACQ, hat: qingHat(), beard: GREY, beard2: 1, collar: GOLDC, item: 'scroll' },
  c20_cixi: { skin: 'pale', robe: '#e8b84a', vest: '#b8312a', hat: courtHair, hair: '#1a1018', collar: '#2f6a5a', item: fan },
  c20_refugee: { skin: 'tan', tunic: '#7a6a5a', legs: '#5a5046', hat: 'kasa', hatCol: '#b8a070', hair: '#1a1018', item: 'staff' },
  c20_diplomat: { skin: 'pale', tunic: '#22202e', legs: '#22202e', hat: topHat(), collar: '#ffffff', beard: '#8a6a4a', sash: RED, item: 'scroll', boots: DARK },
  c20_governor: { skin: 'pale', robe: '#2a5a5a', hat: qingHat(), moustache: DARK, collar: GOLDC, item: fan },
};
// Walking figures that match the dialogue faces (sex, age, skin, headwear).
Object.assign(CAST, {
  c20_sudanesewidow: { skin: 'brown', robe: '#a8845a', hat: 'scarf', hatCol: '#6a4a7a' },
  c20_villagewoman: { skin: 'brown', robe: '#6a8aa8', hat: 'scarf', hatCol: '#e8dcc0' },
  c20_newrecruit: { skin: 'tan', tunic: '#5a4a3a', legs: '#3a3a44', hat: 'turban', hatCol: '#c8c0a8', item: 'staff' },
  c20_youngspearman: { skin: 'tan', tunic: '#5a4a3a', legs: '#3a3a44', hat: 'band', hatCol: '#c8262c', hair: '#1a1018', item: 'staff' },
  c20_newspapereditor: { ...CAST.c20_editor, old: true },
  c20_boatbuilder: { ...CAST.c20_boat, old: true },
  c20_warjunkcaptain: { ...CAST.c20_junkcap, old: true },
  c20_foreignambassador: { ...CAST.c20_diplomat, old: true },
  c20_janissaryelder: { ...CAST.c20_janissary, old: true },
  c20_palacetreasurer: { ...CAST.c20_treasurer, old: true },
  c20_grainkeeper: { ...CAST.c20_sfarmer, old: true },
  c20_refugee: { ...CAST.c20_refugee, tresses: '#1a1018' },
  c20_abduh: { ...CAST.c20_abduh, old: true },
  c20_prisoner: { ...CAST.c20_prisoner, old: true },
  c20_rpilot: { ...CAST.c20_rpilot, old: true },
  c20_governor: { ...CAST.c20_governor, old: true }
});

export function paintArt(scene) {
  paintBarracks(scene);
  ottoHouse(scene, 'c20_press', '#e8dcc0', '#7a2f3a');
  ottoHouse(scene, 'c20_news', '#d8ccd4', '#2a3a6a');
  paintOttoman(scene);
  paintNile(scene);
  foreignHouse(scene, 'c20_factory', [RED, RED, RED], BLUE);
  foreignHouse(scene, 'c20_legation', [BLUE, '#f4f1e8', RED], null);
  paintChina(scene);
  paintSmall(scene);
  paintBoss(scene);
  paintProps(scene);
  paintPeople(scene, CAST);
}

// ---------------------------------------------------------------- the world
// Fading gold at lantern dusk. Five colours and a light:
//   ink #24162a, plum #5a3a52, brick #8a4632, teal #2f6b6a, gold #c99a4a; light #ffc26a.
const PAL = { ink: '#24162a', plum: '#5a3a52', brick: '#8a4632', teal: '#2f6b6a', gold: '#c99a4a', light: '#ffc26a' };

// ground colours and wall of each place
const PLACES = {
  istanbul:   { _: '#a8906c', ',': '#7d6258', a: '#8a5a48', m: '#c2ad86', s: '#8c7a66', g: '#6a6a3e', wall: '#8a5a48', trim: PAL.teal, far: 'domes' },
  istanbul08: { _: '#93826e', ',': '#6e5c5e', s: '#7e7068', m: '#b8a684', wall: '#7a5450', trim: '#355a74', far: 'domes' },
  cairo:      { ':': '#b8945e', ',': '#96744e', _: '#c6a670', m: '#cdb688', wall: '#a87c4a', trim: PAL.teal, far: 'cairo' },
  sudan:      { d: '#b87a44', ':': '#9a6238', wall: '#8a4e34', trim: PAL.brick, far: 'dunes' },
  canton:     { '.': '#6e6248', ',': '#62585e', _: '#8a7a68', wall: '#6a5860', trim: PAL.teal, far: 'masts' },
  beijing:    { _: '#9a8466', ',': '#b09a70', s: '#80706a', g: '#5e6a42', wall: '#8e2e2a', trim: PAL.gold, far: 'roofs' },
};

// which prop stands on each map letter
const PROPS = { C: 'c20_cypress', J: 'c20_jar', F: 'c20_fountain', N: 'c20_stall', Z: 'c20_brazier', t: 'c20_tent', '"': 'c20_standard',
  T: 'c20_tree', Q: 'c20_palm', L: 'c20_post', S: 'c20_shrub', K: 'c20_rock', '&': 'c20_mosque', y: 'c20_rowboat' };
// which pictures give light: [right of centre, above the foot, size]
const LIGHTS = { c20_brazier: [0, 14, 0.7], c20_post: [0, 34, 0.8], c20_stall: [11, 20, 0.6], c20_home0: [0, 30, 0.9], c20_home1: [0, 30, 0.9],
  c20_home2: [0, 30, 0.9], c20_home3: [0, 30, 0.9], c20_chouse: [0, 24, 1], c20_yamen: [0, 34, 1.3], c20_mosque: [0, 30, 1.2], c20_azhar: [0, 20, 1.2],
  c20_kpalace: [0, 30, 1.3], c20_palace: [0, 24, 1.3], c20_gate: [0, 16, 1.4], c20_station: [0, 30, 1.2], c20_press: [0, 18, 0.9], c20_news: [0, 18, 0.9], c20_mudhouse: [0, 14, 0.6] };

// A narrow house with a face, lit windows and a roof. Each style belongs to a place.
function paintHome(scene, key, wallCol, roofCol, style) {
  tex(scene, key, 80, 76, p => {
    const { R, A, cast, wall, roof, door, planks } = p;
    cast(10, 72, 60, 4);
    wall(wallCol, 10, 26, 60, 46, 4);
    A(SHADE, 0.35, 56, 26, 14, 46);
    for (const x of [16, 33, 52]) {
      R(DARKWOOD, x - 1, 34, 12, 13); R('#ffc26a', x, 35, 10, 11); R('#ffe2a0', x, 35, 4, 11);
      R(DARKWOOD, x + 4, 35, 1, 11); R(DARKWOOD, x, 40, 10, 1); R(sh(wallCol, 1), x - 2, 47, 14, 2);
    }
    door(33, 52, 13, 20, style === 'dome' ? PAL.teal : DARKWOOD);
    R(PAL.gold, 17, 56, 8, 1); A(SHADE, 0.5, 16, 58, 10, 8);
    for (const [x, y] of [[13, 62], [14, 63], [49, 55], [50, 56], [51, 56], [62, 30], [63, 31]]) R(sh(wallCol, -1.4), x, y, 1, 3);
    if (style === 'flat') {
      R(sh(wallCol, 0.8), 7, 20, 66, 7); R(sh(wallCol, -1), 7, 26, 66, 1);
      for (let x = 14; x < 68; x += 10) { R(DARKWOOD, x, 28, 2, 3); A(SHADE, 0.35, x + 1, 31, 2, 4); }
    } else if (style === 'dome') {
      dome(p, sh(roofCol, 0.2), 40, 25, 18, 0.9);
      R(sh(wallCol, 0.8), 7, 24, 66, 4); for (let x = 9; x < 70; x += 8) R(PAL.teal, x, 28, 4, 3);
    } else {
      planks(TIMBER, 8, 24, 64, 7, true);
      roof(roofCol, 4, 8, 72, 18, { lift: style === 'eave' ? 4 : 0, top: 0.6 });
    }
  });
}

function paintProps(scene) {
  const T = (key, w, h, fn, o) => tex(scene, key, w, h, fn, o);
  paintHome(scene, 'c20_home0', '#c9a878', TERRA, 'tile');
  paintHome(scene, 'c20_home1', '#b89066', PAL.teal, 'dome');
  paintHome(scene, 'c20_home2', '#b07a4c', TERRA, 'flat');
  paintHome(scene, 'c20_home3', '#d0c0a0', GREYTILE, 'eave');
  T('c20_cypress', 20, 56, ({ E, R }) => { R(DARKWOOD, 9, 46, 3, 8); for (let y = 4; y < 48; y += 3) { const w = 2 + Math.min(7, y / 4) - (y > 42 ? 3 : 0); E('#2e4a3a', 10, y, w, 4); E('#4a6a44', 9 - w / 3, y - 1, w / 2.5, 2); } });
  T('c20_jar', 18, 22, ({ E, R }) => { E('#9a5030', 9, 13, 7, 8); E('#c87a4a', 6, 10, 2, 4); R('#9a5030', 6, 3, 6, 4); R(PAL.gold, 5, 3, 8, 2); R(PAL.teal, 3, 13, 12, 2); });
  T('c20_fountain', 44, 36, ({ E, R, A }) => { E('#b8a888', 22, 28, 20, 7); E(PAL.teal, 22, 26, 17, 5); R('#c8b898', 19, 10, 6, 17); E('#c8b898', 22, 11, 10, 3); E('#6ab0a8', 22, 10, 8, 2); R('#cfeee8', 21, 3, 2, 7); A('#cfeee8', 0.7, 14, 13, 1, 9); A('#cfeee8', 0.7, 29, 13, 1, 9); });
  T('c20_stall', 36, 40, ({ R, E }) => { R(DARKWOOD, 3, 12, 2, 26); R(DARKWOOD, 31, 12, 2, 26); R(TIMBER, 2, 25, 32, 11); R(sh(TIMBER, 1), 2, 25, 32, 2); for (let x = 1; x < 35; x += 5) { R(x % 10 === 1 ? PAL.brick : '#d8c49a', x, 6, 5, 10); R(x % 10 === 1 ? PAL.brick : '#d8c49a', x + 1, 16, 3, 2); } for (let i = 0; i < 6; i++) E(i % 2 ? PAL.gold : '#c85a3a', 7 + i * 4.5, 23, 2.4, 2.4); E(PAL.light, 29, 19, 2, 3); });
  T('c20_brazier', 20, 24, ({ R, E }) => { R(IRON, 5, 16, 2, 7); R(IRON, 13, 16, 2, 7); R(IRON, 3, 12, 14, 5); E('#ff8a3a', 10, 10, 6, 4); E('#ffd58a', 9, 8, 3, 4); R('#ffe8b0', 9, 3, 2, 4); });
  T('c20_tent', 56, 40, ({ R }) => { for (let j = 0; j < 30; j++) { const w = 6 + j * 1.6, x = 28 - w / 2; R(j % 9 < 4 ? '#d8c49a' : '#b89a72', x, 8 + j, w * 0.55, 1); R(j % 9 < 4 ? '#8a7258' : '#6a5444', x + w * 0.55, 8 + j, w * 0.45, 1); } for (let j = 0; j < 16; j++) R(PAL.ink, 28 - j / 3, 22 + j, 1 + j / 1.5, 1); R(DARKWOOD, 27, 1, 2, 9); R(PAL.brick, 29, 1, 9, 5); });
  T('c20_standard', 22, 52, ({ R }) => { R(DARKWOOD, 4, 4, 2, 46); R(PAL.gold, 3, 1, 4, 4); for (let j = 0; j < 20; j++) R(j % 8 < 4 ? '#2f6a5a' : '#3f8a6a', 6, 6 + j, 13 - Math.abs(10 - j) / 3, 1); R('#f4f1e8', 9, 14, 6, 2); });
  T('c20_tree', 44, 54, ({ R, E }) => { R(DARKWOOD, 19, 32, 6, 20); R(sh(DARKWOOD, 1), 19, 32, 2, 20); E('#4a4a30', 22, 24, 19, 15); E('#6a6a38', 16, 18, 12, 10); E('#96803e', 13, 14, 6, 5); E('#3a3a2a', 30, 30, 9, 7); E(PAL.gold, 29, 14, 4, 3); });
  T('c20_palm', 48, 68, ({ R }) => { for (let y = 20; y < 66; y++) { const x = 22 + Math.round(Math.sin((66 - y) / 30) * 4); R(y % 4 ? '#8a6238' : '#5a3a22', x, y, 5, 1); } for (let i = 0; i < 7; i++) { const a = Math.PI * (0.05 + i * 0.15); for (let k = 0; k < 21; k++) R(i % 2 ? '#3a5a34' : '#5a7238', 26 - Math.cos(a) * k, 20 - Math.sin(a) * k * 0.7 + k * k / 26, 3, 3); } R(PAL.brick, 23, 21, 7, 5); });
  T('c20_post', 18, 46, ({ R, lamp }) => { R(DARKWOOD, 4, 4, 2, 40); R(DARKWOOD, 4, 4, 10, 2); R(PAL.ink, 12, 6, 1, 4); lamp(12, 13); R(STONE, 2, 42, 6, 3); });
  T('c20_shrub', 24, 20, ({ E }) => { E('#4a5a34', 12, 13, 10, 6); E('#6e7a3a', 8, 10, 5, 4); E('#c86a5a', 15, 9, 2, 2); E(PAL.gold, 7, 13, 1.5, 1.5); });
  T('c20_rock', 28, 24, ({ E }) => { E('#7a4a38', 14, 16, 12, 7); E('#a86a48', 11, 12, 7, 5); E('#c88a5a', 9, 10, 3, 2); });
  T('c20_rowboat', 30, 18, p => { hull(p, '#7a4a2a', 2, 28, 12, 5, { stern: 3, bow: 3 }); p.R(PAL.gold, 9, 6, 12, 1); });
  // the great mosque: dome, half domes and two minarets
  T('c20_mosque', 128, 112, p => {
    const { R, A, cast } = p, W = '#c8b08a';
    cast(12, 107, 104, 6);
    minaret(p, W, 6, 2, 108); minaret(p, sh(W, -0.2), 116, 8, 108);
    dome(p, '#5a7a80', 64, 52, 28, 0.95);
    for (const x of [32, 96]) dome(p, '#4a6a72', x, 64, 15, 0.9);
    stoneWall(p, W, 16, 52, 96, 56);
    for (let x = 18; x < 110; x += 8) R(PAL.teal, x, 56, 5, 4);
    for (const x of [22, 38, 80, 96]) { archway(p, x, 66, 10, 20); R(PAL.light, x + 3, 76, 4, 7); }
    archway(p, 54, 74, 20, 34);
    A(SHADE, 0.25, 104, 52, 8, 56);
  });
  T('c20_glow', 96, 96, ({ E }) => { for (let r = 46; r > 4; r -= 4) E(r > 24 ? '#c8602a' : PAL.light, 48, 48, r, r, 0.035 + (46 - r) * 0.0009); }, { noLine: true });
  T('c20_puff', 24, 24, ({ E }) => { E('#c8a888', 12, 12, 10, 9, 0.45); E('#e0c4a0', 10, 10, 6, 5, 0.45); }, { noLine: true });
}

// far-off skylines, three deep, for the sky above each place
function paintFar(scene, kind) {
  [['#b0768a', 0], ['#80526e', 1], ['#4e3252', 2]].forEach(([col, n]) => {
    tex(scene, `c20_far_${kind}${n}`, 704, 72, p => {
      const { R, E } = p, base = 72;
      let x = 0, i = 0;
      while (x < 704) {
        const w = 22 + Math.floor(hash(i, n, 31) * 34), h = 8 + Math.floor(hash(i, n, 32) * (30 - n * 8)) + (2 - n) * 8, top = base - h, k = Math.floor(hash(i, n, 33) * 3), mx = x + (w >> 1);
        if (kind === 'dunes') {
          E(col, mx, base, w * 1.4, h * 0.6);
          if (k === 0 && n) for (let j = 0; j < 12; j++) R(col, mx - j / 2 - 1, base - h * 0.5 - 12 + j, j + 2, 1);
        } else {
          R(col, x, top, w - 2, h);
          if (kind === 'domes' || kind === 'cairo') {
            if (k < 2) E(col, mx, top, w * 0.3, 9 - n * 2);
            if (k !== 1) { R(col, x + 2, top - 20 + n * 4, 3, 24); R(col, x + 3, top - 24 + n * 4, 1, 5); }
          } else {
            for (let j = 0; j < 7; j++) R(col, x - 3 + j * 2, top - j, w + 4 - j * 4, 1);
            R(col, x - 5, top - 2, 3, 1); R(col, x + w, top - 2, 3, 1);
            if (kind === 'masts' && k === 0) { R(col, mx, top - 30, 2, 30); R(col, mx - 7, top - 26, 16, 10); R(col, mx - 5, top - 14, 12, 6); }
            if (kind === 'roofs' && k === 0) for (let t = 0; t < 3; t++) { R(col, mx - 11 + t * 2, top - 12 - t * 7, 22 - t * 4, 3); R(col, mx - 6 + t, top - 16 - t * 7, 12 - t * 2, 6); }
          }
          if (n === 2) for (let wx = x + 4; wx < x + w - 6; wx += 7) if (hash(wx, top, 34) < 0.3) R(PAL.light, wx, top + 4, 2, 3);
        }
        x += w - 3; i++;
      }
      if (kind === 'cairo' && n === 0) for (const [cx, hh] of [[170, 46], [240, 34], [520, 40]]) pyramid(p, cx - hh * 0.85, 72, hh * 1.7, hh, '#a86a78');
    }, { noLine: true });
  });
}

const GROUNDS = ',.:_amsgd';

// The map letters after sorting out: '#' is a wall face, '^' is sky, and props
// stand on whatever ground is around them.
function layout(rows) {
  const H = rows.length, W = rows[0].length;
  const at = (x, y) => (rows[y] && rows[y][x]) || 'E';
  const edge = (x, y) => x === 0 || x === W - 1 || y === H - 1;
  const under = (x, y) => {
    for (let d = 1; d < 9; d++) for (const [dx, dy] of [[-d, 0], [d, 0], [0, d], [0, -d]]) { const ch = at(x + dx, y + dy); if ((GROUNDS + '~lv').includes(ch) && !edge(x + dx, y + dy)) return ch; }
    return '_';
  };
  const props = [];
  const grid = rows.map((row, y) => [...row].map((ch, x) => {
    if (y < 4) return '^';
    if (ch === '~') return '~';
    if (edge(x, y)) {
      if ('px'.includes(ch)) return under(x, y);
      return at(x, y - 1) === '~' ? '~' : '#';
    }
    if (ch === 'H') return '#';
    if (ch === 'E') return 'q';
    if (PROPS[ch]) { props.push([PROPS[ch], x, y]); return under(x, y); }
    if ('X*@Gpx'.includes(ch)) return under(x, y);
    return ch;
  }));
  return { grid, props };
}

export function propsOf(rows) { return layout(rows).props; }

// Paint a whole area's ground, walls and the long evening shadows.
// frame 1 is the same with the water moved on.
export function paintGround(scene, key, rows, id, frame, decor) {
  if (scene.textures.exists(key)) return;
  const W = rows[0].length * 16, H = rows.length * 16;
  const t = scene.textures.createCanvas(key, W, H), c = t.getContext();
  const R = (col, x, y, w = 1, h = 1, a = 1) => { c.globalAlpha = a; c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); c.globalAlpha = 1; };
  const F = PLACES[id] || PLACES.istanbul;
  const { grid, props } = layout(rows);
  const at = (x, y) => (grid[y] && grid[y][x]) || '#';
  const terrace = grid.map(r => r.slice(1, -1).filter(ch => ch === '#').length > 5);

  grid.forEach((row, ty) => row.forEach((ch, tx) => {
    const x = tx * 16, y = ty * 16, n = hash(tx, ty, 2);
    if (ch === '^') return;
    if (ch === '~' || ch === 'l') {
      R(ch === 'l' ? '#2c4e52' : '#33344e', x, y, 16, 16);
      for (let i = 0; i < 3; i++) R(i ? '#6a6478' : '#d88a5a', x + (Math.floor(hash(tx, ty, i) * 12) + frame * 3) % 12, y + 2 + i * 5, 5, 1);
      if (hash(tx, ty, 9) > 0.8) for (let j = 0; j < 4; j++) R(PAL.light, x + 4 + ((j + frame) % 2) * 3, y + 3 + j * 3, 6 - j, 1, 0.7 - j * 0.12);
      if (!'~l'.includes(at(tx, ty - 1))) { R(sh(F.wall, -0.5), x, y, 16, 7); R(PAL.ink, x + 7, y, 1, 7); R(PAL.ink, x, y + 7, 16, 4, 0.55); }
    } else if (ch === '#') {
      R(F.wall, x, y, 16, 16);
      for (let j = 0; j < 4; j++) { R(sh(F.wall, -1), x, y + j * 4 + 3, 16, 1); R(sh(F.wall, -1), x + (j % 2) * 6 + 3, y + j * 4, 1, 3); R(sh(F.wall, hash(tx, ty * 4 + j) - 0.5), x + (j % 2) * 6 + 4, y + j * 4, 8, 3); }
      if (at(tx, ty - 1) !== '#') {   // cap stone and a band of old glaze, some of it fallen
        R(sh(F.wall, 1.8), x, y, 16, 3); R(PAL.ink, x, y + 3, 16, 1, 0.8);
        if (n > 0.18) { R(F.trim, x + 1, y + 5, 14, 5); R(PAL.gold, x + 6, y + 6, 4, 3); R(sh(F.trim, 1), x + 1, y + 5, 14, 1); }
      }
      if (n < 0.14) { R(PAL.ink, x + 5, y + 4, 1, 5); R(PAL.ink, x + 6, y + 9, 1, 6); }
      if (at(tx, ty + 1) !== '#') R(PAL.ink, x, y + 14, 16, 2);
    } else if (ch === 'q') {   // the stone edge of a quay
      R(sh(F.wall, 0.3), x, y, 16, 16); R(sh(F.wall, 1.5), x, y, 16, 3); R(PAL.ink, x, y + 12, 16, 4, 0.5); R(PAL.ink, x + 8, y + 3, 1, 10, 0.6);
    } else if (ch === 'v') {
      R('#4a342c', x, y, 16, 16);
      for (let j = 0; j < 16; j += 4) { R('#86603e', x, y + j, 16, 3); R('#a87a4c', x, y + j, 16, 1); }
      if ('~q'.includes(at(tx - 1, ty))) R(PAL.ink, x, y, 2, 16);
      if ('~q'.includes(at(tx + 1, ty))) R(PAL.ink, x + 14, y, 2, 16);
    } else {
      const base = F[ch] || F._ || F[':'] || F.d;
      R(sh(base, (hash(tx >> 2, ty >> 2, 5) - 0.5) * 0.45), x, y, 16, 16);
      if ('d:.g'.includes(ch)) {   // sand, earth, rough grass
        for (let i = 0; i < 9; i++) R(sh(base, i % 2 ? 0.8 : -0.8), x + hash(tx, ty, i) * 15, y + hash(tx, ty, i + 40) * 15, i % 3 ? 1 : 2, 1);
        if (ch === 'd' && n > 0.5) { R(sh(base, -0.9), x + 1, y + 6 + n * 6, 11, 1, 0.7); R(sh(base, 1), x + 1, y + 5 + n * 6, 11, 1, 0.7); }
        if (ch === 'g') for (let i = 0; i < 4; i++) R('#8a8a4a', x + hash(tx, ty, i + 7) * 14, y + hash(tx, ty, i + 9) * 12, 1, 3);
      } else if (ch === ',') {   // worn paving stones in courses
        for (let j = 0; j < 2; j++) { const o = ((ty * 2 + j) % 3) * 3; R(PAL.ink, x, y + j * 8 + 7, 16, 1, 0.45); R(PAL.ink, x + o + 4, y + j * 8, 1, 7, 0.45); R(sh(base, 1), x + o + 5, y + j * 8, 6, 1, 0.5); }
      } else {   // square glazed tiles, laid long ago
        R(PAL.ink, x, y + 15, 16, 1, 0.35); R(PAL.ink, x + 15, y, 1, 16, 0.35); R(sh(base, 1.2), x, y, 15, 1, 0.45);
        if ((tx + ty) % 2) R(sh(base, -0.5), x + 1, y + 1, 13, 13, 0.45);
        if (tx % 3 === 0 && ty % 3 === 0 && n > 0.3) { R(F.trim, x + 5, y + 7, 6, 2, 0.8); R(F.trim, x + 7, y + 5, 2, 6, 0.8); R(PAL.gold, x + 7, y + 7, 2, 2); }
        if (n > 0.9) { R(sh(base, -1.3), x + 1, y + 1, 7, 6); R(sh(base, -0.6), x + 2, y + 2, 5, 4); }   // a lost tile
      }
      if (hash(tx, ty, 8) > 0.86) {   // a crack
        let px = x + 2 + hash(tx, ty, 11) * 8, py = y + 2;
        for (let i = 0; i < 9; i++) { R(PAL.ink, px, py, 1, 2, 0.65); R(sh(base, 1.2), px + 1, py, 1, 1, 0.5); px += hash(tx, ty, i + 20) > 0.45 ? 1 : -1; py += 1.4; }
      }
      if (terrace[ty]) {   // a flight of steps through the terrace
        R(sh(F.wall, 0.6), x, y, 16, 16);
        for (let j = 0; j < 16; j += 4) { R(sh(F.wall, 1.6), x, y + j, 16, 2); R(PAL.ink, x, y + j + 3, 16, 1, 0.6); }
        if (at(tx - 1, ty) === '#') R(PAL.ink, x, y, 3, 16, 0.55);
        if (at(tx + 1, ty) === '#') R(sh(F.wall, 1.8), x + 13, y, 3, 16);
      }
      // dust drifted against whatever stands to the north or east
      if (at(tx, ty - 1) === '#' || at(tx + 1, ty) === '#') for (let i = 0; i < 14; i++) R('#e0b878', x + hash(tx, ty, i + 60) * 15, y + hash(tx, ty, i + 80) * 6, 2, 1, 0.55);
    }
  }));

  // litter: fallen tile chips, paper, dry leaves
  for (let i = 0; i < 300; i++) {
    const x = Math.floor(hash(i, 1, 11) * W), y = Math.floor(hash(i, 2, 11) * H);
    if (!GROUNDS.includes(at(x >> 4, y >> 4)) || x % 16 > 8) continue;
    const k = i % 4;
    if (k === 0) { R(F.trim, x, y, 3, 2); R(PAL.ink, x + 1, y + 2, 3, 1, 0.5); R(F.trim, x + 5, y + 2, 2, 2); }
    else if (k === 1) { R('#e8d8b4', x, y, 4, 3, 0.8); R(PAL.plum, x + 1, y + 1, 2, 1); }
    else if (k === 2) { R('#8a5a2a', x, y, 2, 1); R('#c8903a', x + 4, y + 3, 2, 1); }
    else { R(PAL.ink, x, y, 7, 3, 0.18); R(PAL.ink, x + 2, y - 1, 4, 5, 0.14); }
  }

  // walls and terraces throw shade below and to the right
  grid.forEach((row, ty) => row.forEach((ch, tx) => {
    if (ch === '#' || ch === '^') return;
    const x = tx * 16, y = ty * 16;
    if (at(tx, ty - 1) === '#') { R(PAL.ink, x, y, 16, 9, 0.5); R(PAL.ink, x, y + 9, 16, 6, 0.25); }
    if (at(tx - 1, ty) === '#') { R(PAL.ink, x, y, 9, 16, 0.42); R(PAL.ink, x + 9, y, 5, 16, 0.2); }
  }));

  // the low sun: every building and prop throws its own shape across the ground
  const stands = [...props, ...(decor || []).filter(d => !(d[3] && d[3].flat) && !/junk|boat|gunboat|pyramid/.test(d[0]))];
  const sil = document.createElement('canvas');
  sil.width = W; sil.height = H;
  const s = sil.getContext('2d');
  for (const [k, x, y, opt] of stands) {
    if (!scene.textures.exists(k)) continue;
    const img = scene.textures.get(k).getSourceImage();
    s.setTransform(1, 0, -0.75, -0.42, x * 16 + 8 + ((opt && opt.dx) || 0) - img.width / 2 + 0.75 * img.height, y * 16 + 13 + 0.42 * img.height);
    s.drawImage(img, 0, 0);
  }
  s.setTransform(1, 0, 0, 1, 0, 0);
  s.globalCompositeOperation = 'source-in';
  s.fillStyle = '#1c0c2c'; s.fillRect(0, 0, W, H);
  c.globalAlpha = 0.42; c.drawImage(sil, 0, 0); c.globalAlpha = 1;

  // the dusk sky over the far end of each place
  const sky = ['#3a2450', '#5a3660', '#86486a', '#b0606a', '#d07e62', '#e69c60', '#f0b866', '#f8d080'];
  sky.forEach((col, i) => R(col, 0, i * 8, W, 8));
  for (let i = 0; i < 260; i++) R(sky[1 + (i % 6)], hash(i, 3) * W, hash(i, 4) * 60, 8 + (i % 5) * 4, 2, 0.6);
  R(PAL.ink, 0, 62, W, 2); R(PAL.ink, 0, 64, W, 5, 0.4);
  t.refresh();
}

export function paintPlace(scene, id) {
  const kind = (PLACES[id] || PLACES.istanbul).far;
  paintFar(scene, kind);
  return { kind, lights: LIGHTS };
}

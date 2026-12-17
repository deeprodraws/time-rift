// Chapter 15 art: every tent, gun, elephant, building, prop and person in
// The Gunpowder Empires, painted in code at boot (no image files to load).
//
// Light comes from the top left. Every building casts a soft shadow to its
// lower right, has lit and shaded faces, a shadow band under its eaves and
// some texture (stone courses, brick, tiles, canvas stripes). A dark outline
// goes round the solid parts the way it does on the people.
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

const STONE = '#b8a888', SAND = '#d8c49a', RSTONE = '#b8583a', MARBLE = '#f2ede2', TIMBER = '#7a5232', CANVAS = '#ece2c8',
  RED = '#b8312a', BLUE = '#2f5fa8', TURQ = '#3fb5a8', GOLDC = '#e8b84a', IRON = '#3a3a46', BRONZE = '#a8743a', LEATHER = '#8a5a32';

function stoneWall(p, col, x, y, w, h) {
  const { R, block } = p;
  block(col, x, y, w, h);
  for (let j = y + 2; j < y + h - 1; j += 5) {
    R(sh(col, -0.8), x + 1, j + 4, w - 2, 1);
    for (let i = x + ((j - y) % 10 ? 2 : 6); i < x + w - 2; i += 8) { R(sh(col, -0.8), i, j, 1, 4); R(sh(col, 0.5), i + 1, j, 4, 1); }
  }
}

// A pointed (Islamic) arch: a dark opening with a lit frame.
function pointArch(p, x, y, w, h, hole = '#24182a', frame = '#efe6d2') {
  const { R } = p;
  const top = Math.ceil(w / 2) + 1;
  for (let j = 0; j < top; j++) {
    const inset = Math.round(Math.pow(1 - j / top, 1.6) * w / 2);
    R(frame, x - 1 + inset, y + j, w + 2 - inset * 2, 1);
    if (j > 0) R(hole, x + inset + 1, y + j, Math.max(0, w - inset * 2 - 2), 1);
  }
  R(frame, x - 1, y + top, w + 2, h - top);
  R(hole, x + 1, y + top, w - 2, h - top);
  R(sh(hole, 0.7), x + 1, y + top, 1, h - top);
}

// A row of blue and white tiles.
function tiles(p, x, y, w, h = 4, a = BLUE, b = '#f4f1e8') {
  const { R } = p;
  for (let i = 0; i < w; i += 4) for (let j = 0; j < h; j += 4) {
    R(b, x + i, y + j, Math.min(4, w - i), Math.min(4, h - j));
    R(a, x + i + 1, y + j + 1, Math.min(2, w - i - 1), Math.min(2, h - j - 1));
    R(sh(a, 0.9), x + i + 1, y + j + 1, 1, 1);
  }
  R(sh(a, -1), x, y + h, w, 1);
}

// An onion dome sitting on a drum, its middle at cx, its base at y.
function onion(p, col, cx, y, r, o = {}) {
  const { R, E } = p;
  const hgt = Math.round(r * 1.7);
  for (let j = 0; j < hgt; j++) {
    const t = j / hgt;
    // narrow neck, a full bulb a third of the way up, then a long point
    const k = t < 0.35 ? 0.78 + 0.22 * Math.sin(t / 0.35 * Math.PI / 2) : Math.pow(Math.cos((t - 0.35) / 0.65 * Math.PI / 2), 1.2);
    const w = Math.max(1, Math.round(r * k));
    R(col, cx - w, y - j, w * 2, 1);
    R(sh(col, 0.9), cx - w + 1, y - j, Math.max(1, Math.round(w * 0.45)), 1);
    R(sh(col, -1.1), cx + w - Math.max(1, Math.round(w * 0.35)), y - j, Math.max(1, Math.round(w * 0.35)), 1);
  }
  R(sh(col, -0.6), cx - Math.round(r * 0.8), y, Math.round(r * 1.6), 1);
  R(o.tip || GOLDC, cx, y - hgt - 4, 1, 5); E(o.tip || GOLDC, cx + 0.5, y - hgt - 1, 1.3, 1.3);
}

// A striped cloth canopy (tents, awnings).
function stripes(p, x, y, w, h, a, b, step = 4) {
  const { R } = p;
  for (let i = 0; i < w; i++) {
    const col = Math.floor(i / step) % 2 ? b : a;
    const u = i / w, k = u < 0.3 ? 0.5 : u > 0.75 ? -0.8 : 0;
    R(sh(col, k), x + i, y, 1, h);
  }
}

// ---------------------------------------------------------------- Panipat

function paintCamp(scene) {
  const T = (key, w, h, fn, o) => tex(scene, key, w, h, fn, o);

  // Babur's pavilion: a great striped tent on poles, the front rolled up over a carpet.
  T('c15_pavilion', 124, 78, p => {
    const { R, A, E, cast } = p;
    cast(10, 74, 104, 7);
    // carpet spread out in front
    R('#8f1a22', 30, 66, 64, 9); R('#e8b84a', 31, 67, 62, 1); R('#e8b84a', 31, 73, 62, 1);
    for (let i = 36; i < 90; i += 8) { R('#2f5fa8', i, 69, 3, 3); R('#f4f1e8', i + 1, 70, 1, 1); }
    // back wall of the tent, in shade
    stripes(p, 14, 36, 96, 32, '#e8dcc0', '#b8312a', 6);
    A('#1a0c2a', 0.3, 14, 36, 96, 32);
    // the open front: a dark inside with a low throne and cushions
    R('#2a1820', 40, 42, 44, 26); A('#ffb050', 0.18, 40, 58, 44, 10);
    R('#6b3a22', 54, 54, 16, 10); R('#e8b84a', 54, 54, 16, 1); R('#8f1a22', 56, 51, 12, 4); R(sh('#8f1a22', 0.8), 56, 51, 12, 1);
    E('#2f7a5a', 47, 63, 4, 2); E('#e8b84a', 77, 63, 4, 2);
    // the roof: a peaked canopy, lit on the left slope
    for (let j = 0; j < 22; j++) {
      const t = j / 21, inset = Math.round((1 - t) * 50);
      const x0 = 8 + inset, x1 = 116 - inset;
      for (let i = x0; i < x1; i++) {
        const col = Math.floor((i - 62) / 7) % 2 ? '#b8312a' : '#ece2c8';
        R(sh(col, i < 62 ? 0.4 : -0.6), i, 16 + j, 1, 1);
      }
    }
    // scalloped valance with gold trim
    for (let i = 8; i < 116; i += 6) { R('#8f1a22', i, 38, 6, 3); E('#8f1a22', i + 3, 41, 3, 2); R('#e8b84a', i, 38, 6, 1); }
    // the tied-back flaps
    R('#e8dcc0', 36, 41, 5, 27); R(sh('#e8dcc0', -0.6), 39, 41, 2, 27); R('#e8dcc0', 83, 41, 5, 27); R(sh('#e8dcc0', -0.9), 86, 41, 2, 27);
    R('#e8b84a', 36, 54, 5, 1); R('#e8b84a', 83, 54, 5, 1);
    // poles and pennants
    for (const x of [8, 62, 115]) { R(TIMBER, x, 6, 2, x === 62 ? 12 : 34); R(sh(TIMBER, 1), x, 6, 1, 10); }
    R('#2f7a5a', 64, 2, 12, 5); R(sh('#2f7a5a', 0.8), 64, 2, 12, 1); R('#e8b84a', 63, 1, 2, 2);
    R('#2f7a5a', 10, 8, 6, 3); R('#2f7a5a', 117, 8, 6, 3);
  });

  // Baggage carts with bundles of leather strips and harness.
  T('c15_carts', 90, 46, p => {
    const { R, E, A, cast, planks } = p;
    cast(4, 42, 82, 5);
    for (const cx of [4, 48]) {
      planks('#8a6040', cx, 24, 38, 10, false);
      R(sh('#8a6040', -1), cx, 34, 38, 2);
      // the load: coils of hide and leather
      for (let i = 0; i < 4; i++) { E(LEATHER, cx + 7 + i * 8, 20, 4.5, 4.5); E(sh(LEATHER, 0.8), cx + 6 + i * 8, 18, 2, 2); E('#3a2418', cx + 7 + i * 8, 20, 1.5, 1.5); }
      R('#c9a870', cx + 2, 13, 34, 3); R(sh('#c9a870', 0.8), cx + 2, 13, 34, 1);
      for (const wx of [cx + 8, cx + 30]) { E('#4a3226', wx, 37, 6, 6); E(TIMBER, wx, 37, 4.5, 4.5); E('#4a3226', wx, 37, 1.5, 1.5); for (let a = 0; a < 4; a++) R('#4a3226', wx - 4 + a * 2, 37, 1, 1); }
    }
    R(TIMBER, 40, 30, 10, 2);
  });

  // Powder kegs, stacked and covered.
  T('c15_powder', 56, 36, p => {
    const { R, E, cast } = p;
    cast(4, 32, 48, 5);
    const keg = (x, y) => { R('#8a6040', x, y, 12, 14); R(sh('#8a6040', 0.7), x, y, 3, 14); R(sh('#8a6040', -1), x + 9, y, 3, 14); R(IRON, x, y + 2, 12, 1); R(IRON, x, y + 11, 12, 1); E('#6a4a30', x + 6, y, 6, 1.5); };
    keg(6, 18); keg(20, 18); keg(34, 18); keg(13, 5); keg(27, 5);
    R('#2a2028', 11, 3, 1, 1);
  });

  // A field cannon on its carriage, and the same gun lashed to the next with leather.
  for (const lashed of [false, true]) T(lashed ? 'c15_cannon_lashed' : 'c15_cannon', 56, 32, p => {
    const { R, E, A, cast } = p;
    cast(6, 28, 44, 5);
    // trail of the carriage, sloping back
    R(TIMBER, 4, 22, 30, 4); R(sh(TIMBER, 0.8), 4, 22, 30, 1);
    // barrel: bronze, banded, the muzzle toward the right
    for (let j = 0; j < 8; j++) { const col = j < 2 ? sh(BRONZE, 0.9) : j < 5 ? BRONZE : sh(BRONZE, -0.9); R(col, 12, 10 + j, 34, 1); }
    R(sh(BRONZE, -1.3), 45, 9, 4, 10); R('#1a1018', 48, 12, 1, 4);
    for (const x of [18, 28, 38]) { R(sh(BRONZE, 0.6), x, 10, 2, 8); R(sh(BRONZE, -1), x + 2, 10, 1, 8); }
    E(BRONZE, 11, 14, 3, 3); R('#ffd58a', 22, 11, 6, 1);
    // wheels
    for (const wx of [20, 36]) { E('#4a3226', wx, 24, 7, 7); E(TIMBER, wx, 24, 5.5, 5.5); E('#4a3226', wx, 24, 2, 2); for (let a = 0; a < 6; a++) { const an = a * Math.PI / 3; R('#4a3226', wx + Math.cos(an) * 4, 24 + Math.sin(an) * 4, 1, 1); } R(sh(TIMBER, 1), wx - 5, 21, 2, 3); }
    if (lashed) {
      // leather straps bound round the wheels, running off to the next gun
      for (const wx of [20, 36]) { R(LEATHER, wx - 1, 16, 3, 16); R(sh(LEATHER, 0.9), wx - 1, 16, 1, 16); }
      R(LEATHER, 0, 25, 14, 2); R(LEATHER, 42, 25, 14, 2); R(sh(LEATHER, 0.8), 0, 25, 14, 1); R(sh(LEATHER, 0.8), 42, 25, 14, 1);
    }
  });

  // A Lodi war elephant: armour cloth, a howdah, tusks. It faces left, toward the camp.
  T('c15_elephant', 60, 54, p => {
    const { R, E, A, cast } = p;
    cast(6, 50, 48, 6);
    const G = '#7a7480';
    // legs
    for (const [x, d] of [[14, 0.3], [22, -0.3], [38, 0.3], [46, -0.4]]) { R(sh(G, d), x, 38, 7, 13); R(sh(G, -1), x + 6, 38, 1, 13); R('#c9c0c8', x, 49, 7, 2); }
    // body
    E(G, 32, 30, 22, 13); E(sh(G, 0.8), 26, 24, 12, 5); E(sh(G, -0.8), 40, 38, 14, 5);
    // head, ear, trunk and tusk
    E(G, 12, 26, 10, 10); E(sh(G, -0.5), 18, 26, 6, 8); E(sh(G, 0.6), 9, 21, 4, 3);
    R(G, 4, 30, 5, 14); R(sh(G, -0.7), 7, 30, 2, 14); R(G, 3, 43, 4, 3);
    R('#f4f1e8', 9, 34, 2, 6); R('#f4f1e8', 7, 39, 3, 2); R('#ffffff', 9, 34, 1, 3);
    E('#140a12', 9, 23, 1.2, 1.2);
    // red and gold armour cloth over the back
    R('#8f1a22', 22, 22, 26, 16); R(sh('#8f1a22', 0.8), 22, 22, 26, 2); R(sh('#8f1a22', -0.9), 44, 24, 4, 14);
    for (let i = 23; i < 47; i += 4) { R(GOLDC, i, 37, 2, 2); R(GOLDC, i + 1, 39, 1, 1); }
    R(GOLDC, 22, 24, 26, 1);
    // howdah with a little roof
    R('#c9a860', 26, 10, 18, 12); R(sh('#c9a860', 0.8), 26, 10, 18, 1); R(sh('#c9a860', -1), 42, 11, 2, 11);
    R('#2a1820', 29, 13, 5, 6); R('#2a1820', 36, 13, 5, 6);
    for (let j = 0; j < 5; j++) R(sh(RED, j < 2 ? 0.5 : -0.4), 24 + j, 5 + j, 22 - j * 2, 1);
    R(GOLDC, 34, 2, 2, 3);
  });
}

// ---------------------------------------------------------------- Constantinople

function paintCity(scene) {
  const T = (key, w, h, fn, o) => tex(scene, key, w, h, fn, o);

  // The aqueduct: two tiers of stone arches bringing water from the hills.
  T('c15_aqueduct', 184, 72, p => {
    const { R, A, cast } = p;
    cast(4, 68, 176, 6);
    stoneWall(p, STONE, 2, 14, 180, 54);
    // lower tier: tall arches
    for (let i = 0; i < 6; i++) { const x = 8 + i * 29; pointArch(p, x, 38, 20, 30, '#3a2f3a', sh(STONE, 0.5)); A('#86c0e0', 0.12, x + 1, 50, 18, 18); }
    // upper tier: small arches
    for (let i = 0; i < 12; i++) pointArch(p, 6 + i * 14.6, 18, 8, 14, '#3a2f3a', sh(STONE, 0.5));
    // the water channel on top
    R(sh(STONE, 0.8), 0, 10, 184, 4); R('#5aa0d0', 2, 11, 180, 2); R('#a8d8f0', 2, 11, 180, 1);
    A('#1a0c2a', 0.3, 2, 14, 180, 3);
  });

  // A coffeehouse: a small domed building with an arcade and an awning.
  T('c15_coffeehouse', 154, 92, p => {
    const { R, A, E, cast, wall } = p;
    cast(6, 88, 142, 6);
    wall(SAND, 8, 40, 138, 48, 4);
    // arcade of pointed arches with lamplight inside
    for (let i = 0; i < 5; i++) { const x = 16 + i * 26; pointArch(p, x, 52, 16, 36, '#2a1820', '#f4ead0'); A('#ffb050', 0.3, x + 1, 74, 14, 14); }
    // men at their cups and chess inside (tiny silhouettes)
    for (const x of [22, 48, 100, 126]) { E('#3a2a2a', x + 2, 76, 3, 3); R('#3a2a2a', x - 1, 79, 7, 9); R('#e8b84a', x + 5, 81, 2, 2); }
    R('#f4f1e8', 72, 82, 10, 1); for (let i = 72; i < 82; i += 2) R('#2a1c18', i, 81, 1, 1);
    // striped awning
    stripes(p, 4, 34, 146, 8, '#2f7a5a', '#ece2c8', 6);
    for (let i = 4; i < 150; i += 6) { R('#2f7a5a', i, 42, 6, 2); }
    A('#1a0c2a', 0.3, 8, 44, 138, 4);
    // dome and drum
    R(SAND, 52, 22, 50, 12); R(sh(SAND, -0.9), 92, 22, 10, 12); R(sh(SAND, 0.7), 52, 22, 4, 12);
    for (let i = 56; i < 98; i += 8) R('#2a1820', i, 26, 3, 5);
    for (let j = 0; j < 16; j++) { const w = Math.round(22 * Math.sqrt(1 - (j / 16) ** 2)); R(j < 5 ? '#c8d0dc' : '#8a9aa8', 77 - w, 22 - j, w, 1); R(sh('#8a9aa8', -1), 77, 22 - j, w, 1); }
    R(GOLDC, 76, 2, 2, 5);
    // smoke from a pipe or the coffee fire
    A('#c9c0d0', 0.4, 126, 24, 4, 6); A('#c9c0d0', 0.3, 128, 16, 4, 6); A('#c9c0d0', 0.2, 125, 8, 5, 6);
    // the sign: a cup
    R(TIMBER, 136, 46, 8, 1); R('#f4f1e8', 137, 48, 6, 6); R('#6a3a22', 138, 49, 4, 3);
  });

  // The market inspector's booth: a counter with great scales, under a canopy.
  T('c15_booth', 88, 56, p => {
    const { R, A, E, cast, planks } = p;
    cast(4, 52, 80, 5);
    planks('#8a6040', 6, 30, 76, 22, false);
    R(sh('#8a6040', 0.8), 6, 30, 76, 2);
    // the scales
    R(GOLDC, 43, 10, 2, 20); R(GOLDC, 26, 12, 36, 2); R(sh(GOLDC, 1), 26, 12, 36, 1);
    for (const x of [28, 58]) { R(GOLDC, x, 14, 1, 8); E(GOLDC, x, 23, 6, 2); E(sh(GOLDC, 1), x - 2, 22, 2, 1); }
    // weights in a row
    for (let i = 0; i < 6; i++) { const s = 2 + i; R(IRON, 10 + i * 6, 30 - s, s, s); R(sh(IRON, 1), 10 + i * 6, 30 - s, s, 1); }
    // canopy with stripes
    stripes(p, 0, 0, 88, 8, '#b8312a', '#ece2c8', 6);
    for (let i = 0; i < 88; i += 6) R('#b8312a', i, 8, 6, 2);
    for (const x of [3, 83]) { R(TIMBER, x, 8, 2, 44); R(sh(TIMBER, 1), x, 8, 1, 44); }
    A('#1a0c2a', 0.25, 6, 10, 76, 4);
  });

  // Crates and sacks on the quay.
  T('c15_crates', 52, 34, p => {
    const { R, E, cast, planks } = p;
    cast(4, 30, 44, 4);
    planks('#a07a4a', 4, 14, 18, 16); planks('#8a6a40', 22, 18, 16, 12); planks('#a07a4a', 10, 2, 14, 12);
    E('#c9a870', 42, 24, 6, 7); E(sh('#c9a870', 0.8), 40, 21, 2, 2); R('#8a6a3a', 41, 17, 3, 2);
  });
}

// ---------------------------------------------------------------- Isfahan

function paintIsfahan(scene) {
  const T = (key, w, h, fn, o) => tex(scene, key, w, h, fn, o);

  // Two-story shops that line the great square.
  T('c15_shops', 184, 74, p => {
    const { R, A, cast, wall } = p;
    cast(4, 70, 176, 6);
    wall('#d8c49a', 2, 10, 180, 60, 3);
    for (let i = 0; i < 9; i++) {
      const x = 6 + i * 20;
      pointArch(p, x, 14, 14, 20, '#3a2a3a', '#efe6d2');        // upper loggia
      pointArch(p, x, 40, 14, 30, '#2a1820', '#efe6d2');        // shop front
      tiles(p, x - 2, 36, 18, 3, BLUE, '#f4f1e8');
      // goods in each shop
      const g = ['#b8312a', '#2f5fa8', '#e8b84a', '#2f7a5a'][i % 4];
      R(g, x + 2, 60, 10, 6); R(sh(g, 0.8), x + 2, 60, 10, 1);
      A('#ffb050', 0.2, x + 1, 52, 12, 16);
    }
    tiles(p, 2, 4, 180, 4, TURQ, '#2f5fa8');
    A('#1a0c2a', 0.3, 2, 9, 180, 3);
  });

  // The royal silk workshop: brick, a band of tiles, skeins hanging out to dry.
  T('c15_silkhouse', 152, 66, p => {
    const { R, A, E, cast, wall, bricks } = p;
    cast(6, 62, 140, 6);
    bricks('#c08a5a', 6, 18, 140, 44);
    tiles(p, 6, 18, 140, 4, BLUE);
    pointArch(p, 66, 32, 20, 30, '#2a1820', '#efe6d2');
    A('#ffb050', 0.2, 67, 48, 18, 14);
    // a line of dyed silk skeins
    R(TIMBER, 10, 32, 50, 1); R(TIMBER, 92, 32, 50, 1);
    const cols = ['#d6432e', '#e8b84a', '#2f5fa8', '#3fb5a8', '#7a2f8a', '#f4f1e8'];
    for (let i = 0; i < 12; i++) { const x = 12 + i * 4 + (i > 5 ? 82 - 24 : 0), c = cols[i % 6]; R(c, x, 33, 3, 12); R(sh(c, 0.9), x, 33, 1, 12); R(sh(c, -0.9), x + 2, 40, 1, 5); }
    // flat roof with a little parapet
    R(sh('#c08a5a', 0.8), 4, 12, 144, 6); for (let i = 4; i < 148; i += 6) R(sh('#c08a5a', 0.4), i, 9, 4, 3);
    A('#1a0c2a', 0.3, 6, 22, 140, 3);
  });

  // The carpet workshop: an open arcade with a big upright loom inside.
  T('c15_loomhouse', 152, 66, p => {
    const { R, A, cast, bricks } = p;
    cast(6, 62, 140, 6);
    bricks('#b88058', 6, 18, 140, 44);
    tiles(p, 6, 18, 140, 4, TURQ, '#f4f1e8');
    for (let i = 0; i < 3; i++) { pointArch(p, 14 + i * 46, 28, 34, 34, '#2a1820', '#efe6d2'); A('#ffb050', 0.18, 15 + i * 46, 46, 32, 16); }
    // the loom: two beams and a half-woven carpet
    const lx = 62;
    R(TIMBER, lx - 2, 34, 2, 28); R(TIMBER, lx + 30, 34, 2, 28); R(TIMBER, lx - 3, 34, 36, 2); R(TIMBER, lx - 3, 58, 36, 2);
    for (let i = lx; i < lx + 30; i += 2) R('#e8dcc0', i, 36, 1, 10);
    R('#8f1a22', lx, 46, 30, 12); R('#2f5fa8', lx + 2, 48, 26, 8); R('#8f1a22', lx + 4, 50, 22, 4);
    for (let i = lx + 5; i < lx + 26; i += 4) R(GOLDC, i, 51, 2, 2);
    R(GOLDC, lx, 46, 30, 1);
    // a finished carpet hung outside
    R('#8f1a22', 14, 36, 26, 20); R('#e8b84a', 16, 38, 22, 16); R('#2f5fa8', 18, 40, 18, 12); R('#d6432e', 24, 43, 6, 6);
    R(sh('#c08a5a', 0.8), 4, 12, 144, 6); for (let i = 4; i < 148; i += 6) R(sh('#c08a5a', 0.4), i, 9, 4, 3);
    A('#1a0c2a', 0.3, 6, 22, 140, 3);
  });

  // The painters' workshop, where masters and apprentices make miniatures.
  T('c15_painters', 120, 62, p => {
    const { R, A, cast, wall } = p;
    cast(6, 58, 108, 5);
    wall('#e0d0b0', 6, 18, 108, 40, 3);
    tiles(p, 6, 14, 108, 4, BLUE);
    pointArch(p, 50, 28, 20, 30, '#2a1820', '#efe6d2');
    // two miniatures on easels by the door
    for (const x of [16, 86]) { R(TIMBER, x + 4, 30, 1, 26); R(TIMBER, x + 12, 30, 1, 26); R('#f4ead0', x, 28, 18, 14); R('#2f7a5a', x + 2, 30, 14, 10); R('#e8b84a', x + 5, 32, 4, 5); R('#d6432e', x + 10, 34, 3, 4); R('#2f5fa8', x + 2, 38, 14, 2); }
    A('#1a0c2a', 0.3, 6, 18, 108, 3);
  });
}

// ---------------------------------------------------------------- Mughal India

function paintMughal(scene) {
  const T = (key, w, h, fn, o) => tex(scene, key, w, h, fn, o);

  // The emperor's pavilion: a red sandstone platform, white marble arches and domed kiosks.
  T('c15_mpavilion', 156, 96, p => {
    const { R, A, E, cast, block, steps } = p;
    cast(6, 92, 144, 7);
    block(RSTONE, 6, 74, 144, 18);
    for (let i = 10; i < 146; i += 12) R(sh(RSTONE, -0.6), i, 78, 1, 12);
    steps(RSTONE, 66, 86, 24, 3);
    // marble hall with cusped arches
    block(MARBLE, 16, 38, 124, 36);
    for (let i = 0; i < 5; i++) {
      const x = 22 + i * 23;
      pointArch(p, x, 44, 16, 30, '#3a2a3a', '#f8f4ea');
      for (let k = 0; k < 3; k++) E('#f8f4ea', x + 2 + k * 6, 46, 2, 2);
      // inlaid flowers between the arches
      R('#d6432e', x - 4, 50, 2, 2); R('#2f7a5a', x - 4, 52, 1, 2);
    }
    // the throne seen inside the middle arch
    R(GOLDC, 70, 60, 16, 10); R(sh(GOLDC, 1), 70, 60, 16, 1); R('#8f1a22', 72, 62, 12, 6);
    A('#ffb050', 0.18, 68, 52, 20, 22);
    // chhajja (deep eave) and parapet
    R(sh(MARBLE, -0.5), 12, 34, 132, 4); A('#1a0c2a', 0.35, 16, 38, 124, 4);
    for (let i = 14; i < 142; i += 6) R(MARBLE, i, 30, 4, 4);
    // domed kiosks
    for (const cx of [26, 78, 130]) {
      const big = cx === 78, r = big ? 13 : 8;
      R(MARBLE, cx - r, 22, r * 2, 8); R(sh(MARBLE, -1), cx + r - 2, 22, 2, 8);
      onion(p, MARBLE, cx, 22, r, { tip: GOLDC });
    }
  });

  // The ice cart: a bullock cart with straw-packed clay pots from the northern mountains.
  T('c15_icecart', 54, 40, p => {
    const { R, E, A, cast, planks } = p;
    cast(4, 36, 46, 5);
    planks('#8a6040', 4, 20, 44, 8, false);
    for (let i = 0; i < 4; i++) { const x = 10 + i * 10; E('#b8583a', x, 16, 4.5, 5.5); E(sh('#b8583a', 0.8), x - 1, 14, 1.5, 2); R('#d8c060', x - 4, 11, 9, 2); A('#e8f4ff', 0.8, x - 2, 10, 4, 1); }
    for (const wx of [14, 38]) { E('#4a3226', wx, 31, 6, 6); E(TIMBER, wx, 31, 4.5, 4.5); E('#4a3226', wx, 31, 1.5, 1.5); }
    R(TIMBER, 46, 22, 8, 2);
  });

  // A life-sized pachisi board laid on the courtyard: a cross of coloured squares.
  T('c15_pachisi', 208, 80, p => {
    const { R, A } = p;
    const sq = 8, cx = 104, cy = 40;
    const cell = (x, y, col) => { R(col, x, y, sq - 1, sq - 1); R(sh(col, 0.6), x, y, sq - 1, 1); R(sh(col, -0.8), x, y + sq - 2, sq - 1, 1); };
    // the long arm across
    for (let i = -11; i <= 11; i++) for (let j = -1; j <= 1; j++) {
      if (Math.abs(i) <= 1) continue;
      const safe = (Math.abs(i) === 4 || Math.abs(i) === 11) && j !== 0;
      cell(cx + i * sq - 4, cy + j * sq - 4, safe ? '#2f5fa8' : (i + j) % 2 ? '#d8b060' : '#b8312a');
    }
    // the short arm up and down
    for (let j = -4; j <= 4; j++) for (let i = -1; i <= 1; i++) {
      if (Math.abs(j) <= 1) continue;
      cell(cx + i * sq - 4, cy + j * sq - 4, (i + j) % 2 ? '#d8b060' : '#b8312a');
    }
    // the home square in the middle
    R('#e8b84a', cx - 12, cy - 12, 24, 24); R('#8f1a22', cx - 10, cy - 10, 20, 20); R(GOLDC, cx - 3, cy - 3, 6, 6);
    A('#1a0c2a', 0.2, cx - 92, cy + 12, 184, 2);
  }, { noLine: true });
}

// ---------------------------------------------------------------- small things

function paintSmall(scene) {
  const S = (key, w, h, fn, o) => tex(scene, key, w, h, fn, o);
  // the goal pointer: a gold arrowhead pointing right (rotated in play)
  S('c15_goal', 13, 11, ({ R }) => {
    R('#ffd75e', 0, 4, 7, 3);
    for (let c = 6; c <= 12; c++) { const h = 12 - c; R('#ffd75e', c, 5 - h, 1, 2 * h + 1); }
    R('#fff2b0', 1, 5, 9, 1);
  });
  // things you carry
  S('c15_strips', 16, 12, ({ R, E }) => { E(LEATHER, 6, 6, 5, 5); E(sh(LEATHER, 0.8), 5, 5, 2, 2); E('#3a2418', 6, 6, 1.5, 1.5); R(LEATHER, 8, 8, 7, 2); R(sh(LEATHER, 0.8), 8, 8, 7, 1); });
  S('c15_silk', 16, 14, ({ R }) => {
    const cols = ['#d6432e', '#e8b84a', '#2f5fa8', '#3fb5a8'];
    for (let i = 0; i < 4; i++) { R(cols[i], 1 + i * 4, 2, 3, 11); R(sh(cols[i], 0.9), 1 + i * 4, 2, 1, 11); }
    R('#c9a870', 0, 6, 16, 2);
  });
  S('c15_ice', 12, 14, ({ R, E, A }) => { E('#b8583a', 6, 9, 5, 4.5); E(sh('#b8583a', 0.8), 4, 7, 1.5, 2); R('#e8f4ff', 2, 2, 8, 4); R('#ffffff', 3, 2, 4, 1); A('#a8e0ff', 0.6, 2, 5, 8, 1); });
  // boss bullets: iron shot, a stone ball and burning grapeshot
  S('c15_ball', 9, 9, ({ E }) => { E(IRON, 4.5, 4.5, 4, 4); E('#7a7a88', 3.5, 3.5, 1.5, 1.5); });
  S('c15_stone', 11, 11, ({ E, R }) => { E('#a89a86', 5.5, 5.5, 5, 5); E(sh('#a89a86', 0.9), 4, 4, 2, 2); R(sh('#a89a86', -1), 6, 7, 2, 1); });
  S('c15_shot', 8, 8, ({ E, R }) => { E('#ff8a2a', 4, 4, 3.5, 3.5); E('#ffe08a', 3.5, 3.5, 1.5, 1.5); R('#ffffff', 3, 3, 1, 1); });
}

// ---------------------------------------------------------------- people

const INK = '#22202e', WOOD = '#8a5230', W_ = '#f1ece0';

// Tools and goods in people's hands (drawn on the 24x30 sprite grid).
const strips = (P, E) => { E(LEATHER, 1.5, 22, 2.5, 2.5); E('#3a2418', 1.5, 22, 1, 1, true); };
const spiceSack = (P, E) => { E('#c9a870', 1.5, 22, 2.5, 3); P('#d6432e', 0, 19, 4, 1, true); };
const tusk = P => { P('#f4f1e8', 20, 12, 2, 12); P('#ffffff', 20, 12, 1, 5, true); P('#f4f1e8', 22, 11, 1, 2); };
const furItem = (P, E) => { E('#6a4a32', 1.5, 21, 2.5, 4); P('#a8845a', 1, 18, 2, 2, true); };
const carpetRoll = P => { P('#8f1a22', 0, 16, 4, 10); P('#e8b84a', 0, 18, 4, 1, true); P('#e8b84a', 0, 23, 4, 1, true); };
const cup = (P, E) => { P('#f4f1e8', 0, 20, 3, 3); P('#6a3a22', 0, 20, 3, 1, true); };
const brush = P => { P(WOOD, 21, 13, 1, 10); P('#2a1c18', 21, 11, 1, 2); };
const silkItem = P => { P('#d6432e', 0, 18, 2, 6); P('#2f5fa8', 2, 18, 2, 6); };
const icePot = (P, E) => { E('#b8583a', 1.5, 22, 2.5, 2.5); P('#e8f4ff', 0, 19, 4, 1, true); };
const scalesItem = P => { P(GOLDC, 21, 14, 1, 10); P(GOLDC, 18, 15, 7, 1); P(GOLDC, 18, 17, 2, 1); P(GOLDC, 23, 17, 2, 1); };
const malletItem = P => { P(WOOD, 21, 15, 1, 9); P('#c9a860', 19, 13, 5, 3); };
const fan = P => { P(GOLDC, 19, 10, 5, 4); P('#d6432e', 20, 11, 3, 2, true); P(WOOD, 21, 14, 1, 8); };
const polo = P => { P(WOOD, 21, 6, 1, 18); P(WOOD, 22, 23, 3, 1); P('#f4f1e8', 23, 22, 1, 1); };
const quill = P => { P('#f4f1e8', 21, 12, 1, 8); P('#f4f1e8', 22, 11, 1, 3); P(INK, 21, 20, 1, 2); };

// A European hat with a wide soft brim, and a turban without its folds.
function feltHat(col, feather) {
  return (P, E, o, back, k) => {
    E(col, 11.5, 3, 4.4, 2.4); P(col, 8, 3, 8, 5); P(k.d, 8, 7, 8, 1, true); P(col, 4, 8, 16, 2); P(sh(col, 0.8), 4, 8, 16, 1, true);
    if (feather) { P(feather, 15, 0, 1, 4, true); P(feather, 16, -1, 1, 2, true); }
    k.locks();
  };
}
// A Timurid turban wound round a pointed cap, as Babur wears it.
function timurid(cap, wrap) {
  return (P, E, o, back, k) => {
    P(cap, 10, -1, 4, 5); P(sh(cap, 0.8), 10, -1, 1, 5, true);
    E(wrap, 11.5, 6, 6.6, 3.8, false, 9); P(sh(wrap, -0.6), 8, 5, 1, 3, true); P(sh(wrap, -0.6), 14, 5, 1, 3, true);
    if (!back) { P(GOLDC, 11, 4, 2, 1, true); }
  };
}

export const CAST = {
  // Panipat
  c15_babur: { skin: 'tan', robe: '#2f6a5a', vest: '#e8b84a', hat: timurid('#b8312a', W_), beard: '#3a2a22', trim: '#e8b84a', sash: '#8f1a22', item: 'sword', boots: '#5a3a22' },
  c15_humayan: { skin: 'tan', tunic: '#3f5a8a', legs: '#e8dcc0', hat: timurid('#2f6a5a', W_), moustache: '#2a1c18', sash: '#e8b84a', item: 'bow', boots: '#5a3a22' },
  c15_gunner: { skin: 'tan', tunic: '#6a5a42', legs: '#4a4458', hat: 'turban', hatCol: '#c9b48a', beard: '#2a1c18', sash: '#8f1a22', item: 'hammer' },
  c15_leather: { skin: 'brown', tunic: '#8a6a4a', legs: '#5a4630', hat: 'cap', hatCol: '#5a3a22', moustache: '#2a1c18', item: strips },
  c15_scout: { skin: 'tan', tunic: '#5a6a4a', legs: '#4a4458', armor: true, hat: 'helmet', moustache: '#2a1c18', item: 'bow', boots: '#3a2a22' },
  c15_scribe: { skin: 'tan', robe: '#e8dcc0', hat: 'turban', hatCol: '#2f5fa8', beard: '#5a4a3a', item: 'scroll' },
  c15_veteran: { skin: 'tan', tunic: '#6a5a6a', legs: '#3a3a52', armor: true, hat: 'turban', hatCol: '#8a8478', beard: '#d8d8d8', beard2: 1, item: 'staff' },
  c15_musketeer: { skin: 'brown', tunic: '#8f1a22', legs: '#e8dcc0', hat: 'turban', hatCol: '#e8b84a', moustache: '#2a1c18', item: 'musket', boots: '#3a2a22' },
  // Constantinople
  c15_inspector: { skin: 'tan', robe: '#2a4f7a', vest: '#e8b84a', hat: 'turban', hatCol: W_, beard: '#3a2a22', trim: '#e8b84a', item: scalesItem },
  c15_spice: { skin: 'brown', tunic: '#b8582a', legs: '#5a4630', hat: 'turban', hatCol: '#e8b84a', moustache: '#2a1c18', item: spiceSack },
  c15_ivory: { skin: 'dark', robe: '#e8dcc0', hat: 'cap', hatCol: '#2f6a5a', beard: '#2a1c18', sash: '#d6432e', item: tusk },
  c15_fur: { skin: 'fair', tunic: '#6a4a32', legs: '#4a4458', hat: 'fur', hatCol: '#5a3a22', beard: '#a8784a', beard2: 1, item: furItem, boots: '#3a2a22' },
  c15_carpet: { skin: 'tan', robe: '#7a2f3a', hat: 'taj', hatCol: W_, moustache: '#2a1c18', trim: '#e8b84a', item: carpetRoll },
  c15_dhimmi: { skin: 'tan', robe: '#2a2a3a', hat: 'cap', hatCol: '#5a3a7a', beard: '#c8c8c8', beard2: 1, collar: '#f4f1e8', item: 'book' },
  c15_janissary: { skin: 'tan', tunic: '#b8242c', legs: '#2a4f7a', hat: 'bork', hatCol: W_, sash: '#e8b84a', moustache: '#2a1c18', item: 'musket', boots: '#c79a2e' },
  c15_poet: { skin: 'tan', robe: '#5a7a5a', hat: 'turban', hatCol: '#e8dcc0', beard: '#5a4a3a', item: cup },
  c15_guild: { skin: 'tan', tunic: '#7a5a3a', legs: '#4a4458', hat: 'turban', hatCol: '#7a2f3a', beard: '#3a2a22', sash: '#e8b84a', item: 'hammer' },
  c15_guildold: { skin: 'tan', tunic: '#7a5a3a', legs: '#4a4458', hat: 'turban', hatCol: '#2f6a4a', beard: '#c8c8c8', sash: '#e8b84a' },
  c15_chronicler: { skin: 'tan', robe: '#3f3a6a', hat: 'turban', hatCol: W_, beard: '#a8a8a8', beard2: 1, item: quill },
  c15_captain: { skin: 'tan', robe: '#1e3a5a', vest: '#b8242c', hat: 'kavuk', hatCol: W_, beard: '#2a1c18', item: 'sword' },
  c15_guard: { skin: 'tan', tunic: '#5a5a6a', legs: '#3a3a52', armor: true, hat: 'helmet', beard: '#d8d8d8', beard2: 1, item: 'staff' },
  c15_vizier: { skin: 'tan', robe: '#2f6a5a', hat: 'turban', hatCol: W_, moustache: '#2a1c18', collar: '#e8b84a', item: 'book' },
  // Isfahan
  c15_abbas: { skin: 'fair', robe: '#c8262c', vest: '#e8b84a', hat: 'taj', hatCol: W_, moustache: '#2a1c18', trim: '#e8b84a', sash: '#2f5fa8', item: 'sword', boots: '#5a3a22' },
  c15_weaver: { skin: 'tan', robe: '#3fb5a8', hat: 'scarf', hatCol: '#f4f1e8', item: silkItem },
  c15_master: { skin: 'tan', robe: '#5a3a2a', hat: 'turban', hatCol: '#2f5fa8', beard: '#a8a8a8', beard2: 1, item: malletItem },
  c15_officer: { skin: 'fair', tunic: '#2f5fa8', legs: '#c8262c', armor: true, hat: 'taj', hatCol: W_, moustache: '#8a4a2a', item: 'musket', boots: '#3a2a22' },
  c15_sherley: { skin: 'pale', tunic: '#22202e', legs: '#5a4630', hat: feltHat('#3a2a22', '#f4f1e8'), moustache: '#a8784a', collar: '#ffffff', item: 'sword', boots: '#2a1c18' },
  c15_painter: { skin: 'tan', robe: '#6a5a8a', hat: 'turban', hatCol: '#e8b84a', moustache: '#2a1c18', item: brush },
  c15_mullah: { skin: 'tan', robe: '#e8dcc0', vest: '#3a3a52', hat: 'turban', hatCol: W_, beard: '#c8c8c8', beard2: 1, item: 'book' },
  c15_english: { skin: 'pale', tunic: '#5a2a3a', legs: '#3a3a52', hat: feltHat('#22202e'), collar: '#ffffff', moustache: '#c9a860', item: 'book', boots: '#2a1c18' },
  c15_trader: { skin: 'tan', robe: '#d6432e', hat: 'scarf', hatCol: '#e8b84a', trim: '#2f5fa8', sash: '#2f7a5a', item: 'scroll' },
  c15_gardener: { skin: 'brown', tunic: '#7a8a5a', legs: '#5a4630', hat: 'cap', hatCol: '#e8dcc0', beard: '#c8c8c8', item: 'staff' },
  c15_innkeeper: { skin: 'tan', tunic: '#a8784a', legs: '#4a4458', hat: 'turban', hatCol: '#2f7a5a', moustache: '#2a1c18', sash: '#e8b84a' },
  // Mughal India
  c15_shahjahan: { skin: 'tan', robe: '#7a2f8a', vest: '#f1ece0', hat: 'plume', hatCol: '#e8b84a', beard: '#3a2a22', trim: '#e8b84a', sash: '#2fa66a' },
  c15_steward: { skin: 'brown', beard: '#c8c8c8', robe: '#f1ece0', hat: 'plume', hatCol: '#b8242c', moustache: '#c8c8c8', sash: '#e8b84a', item: 'staff' },
  c15_iceman: { skin: 'brown', tunic: '#e8dcc0', legs: '#e8dcc0', hat: 'turban', hatCol: '#f1ece0', moustache: '#2a1c18', item: icePot },
  c15_host: { skin: 'tan', robe: '#2f7a5a', hat: 'scarf', hatCol: '#e8b84a', trim: '#e8b84a', sash: '#d6432e', item: fan },
  c15_dancer1: { skin: 'brown', robe: '#d6432e', hat: 'scarf', hatCol: '#f4d03f', trim: '#e8b84a', sash: '#2f5fa8' },
  c15_dancer2: { skin: 'tan', robe: '#2f5fa8', hat: 'scarf', hatCol: '#f4f1e8', trim: '#e8b84a', sash: '#d6432e' },
  c15_cotton: { skin: 'brown', tunic: '#f4f1e8', legs: '#e8dcc0', hat: 'pagri', hatCol: '#e8802e', moustache: '#2a1c18', item: silkItem },
  c15_polo: { skin: 'tan', tunic: '#2f5fa8', legs: '#f1ece0', hat: 'pagri', hatCol: '#e8b84a', moustache: '#2a1c18', item: polo, boots: '#5a3a22' },
  c15_bernier: { skin: 'pale', tunic: '#3a3a52', legs: '#3a2a32', hat: feltHat('#22202e'), collar: '#ffffff', hair: '#5a3a22', item: 'book', boots: '#2a1c18' },
  c15_courtier: { skin: 'brown', robe: '#f1ece0', vest: '#e8802e', hat: 'plume', hatCol: '#e8dcc0', beard: '#d8d8d8', beard2: 1, item: 'staff' },
  c15_rajput: { skin: 'brown', tunic: '#e8802e', legs: '#f1ece0', hat: 'pagri', hatCol: '#c8262c', moustache: '#2a1c18', item: 'sword', sash: '#f4d03f' },
  c15_mason: { skin: 'brown', moustache: '#e4e0dc', tunic: '#e8dcc0', legs: '#c9b48a', hat: 'turban', hatCol: '#c9b48a', item: malletItem },
  c15_portuguese: { skin: 'fair', tunic: '#1e3a5a', legs: '#2a2a3a', hat: feltHat('#22202e', '#b8312a'), beard: '#3a2a22', collar: '#f4f1e8', item: 'sword', boots: '#2a1c18' },
  c15_painter2: { skin: 'tan', robe: '#e8dcc0', hat: 'turban', hatCol: '#2f7a5a', moustache: '#2a1c18', item: brush },
};

// ---------------------------------------------------------------- the boss

function paintBoss(scene) {
  // The Great Bombard: Mehmed's siege gun, brought to life by the rift.
  tex(scene, 'c15_bombard', 64, 64, ({ R, E, A }) => {
    E('#1a0c2a', 32, 61, 28, 3, 0.35);
    // the cradle of beams
    R(TIMBER, 6, 46, 52, 6); R(sh(TIMBER, 0.8), 6, 46, 52, 1); R(sh(TIMBER, -1), 6, 51, 52, 1);
    for (const x of [10, 30, 50]) { R('#4a3226', x, 52, 4, 8); }
    // the barrel, huge and banded, its mouth facing you
    for (let j = 0; j < 30; j++) {
      const w = 24 - Math.round(Math.abs(j - 15) * 0.25);
      const col = j < 6 ? sh(BRONZE, 0.9) : j < 18 ? BRONZE : sh(BRONZE, -0.9);
      R(col, 32 - w, 16 + j, w * 2, 1);
      R(sh(col, 0.7), 32 - w, 16 + j, 2, 1); R(sh(col, -1.1), 32 + w - 3, 16 + j, 3, 1);
    }
    for (const y of [18, 28, 38]) { R(sh(BRONZE, -1.2), 8, y, 48, 2); R(sh(BRONZE, 0.8), 8, y + 2, 48, 1); }
    // the gaping mouth, glowing, with two fuse-fire eyes above it
    E('#140a12', 32, 32, 10, 9); E('#ff8a2a', 32, 33, 6, 5, 0.85); E('#ffe08a', 32, 34, 3, 2.5);
    E('#140a12', 20, 22, 4, 3); E('#140a12', 44, 22, 4, 3);
    E('#ff5d3a', 20, 22, 2, 1.5); E('#ff5d3a', 44, 22, 2, 1.5); R('#ffe08a', 19, 21, 1, 1); R('#ffe08a', 43, 21, 1, 1);
    // smoke rising, and the rift's light on top
    A('#c9c0d0', 0.45, 26, 6, 6, 8); A('#c9c0d0', 0.3, 32, 2, 8, 6); A('#c9c0d0', 0.25, 22, 0, 6, 5);
    A('#c9b8ff', 0.35, 30, 12, 4, 4); R('#c9b8ff', 31, 13, 2, 2);
  });
}

export function paintArt(scene) {
  paintCamp(scene);
  paintCity(scene);
  paintIsfahan(scene);
  paintMughal(scene);
  paintSmall(scene);
  paintBoss(scene);
  paintPeople(scene, CAST);
}

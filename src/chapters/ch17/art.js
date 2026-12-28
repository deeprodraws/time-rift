// Chapter 17 art: every building, machine, ship, train, prop and person in
// The Emergence of Industrial Society in the West, painted in code at boot
// (no image files to load).
//
// Light comes from the top left. Every building casts a soft shadow to its
// lower right, has lit and shaded faces, a shadow band under its eaves and
// some texture (brick courses, stone, slates, planks). A dark outline goes
// round the solid parts the way it does on the people. Everything is baked
// once into a texture, so nothing here costs anything per frame.
import { paintPeople } from '../../core/people.js';
import { bake } from '../ch4/gamepanel.js';

// ---------------------------------------------------------------- the palette
// Soot, brick, verdigris iron, wet slate and smog, lit by orange gaslight.
const PAL = { soot: '#1b1820', brick: '#6e342c', iron: '#3a4446', slate: '#3d4250', smog: '#8d8588', light: '#ffb454' };
const LIGHT = PAL.light;

// ---------------------------------------------------------------- colour

function rgb(hex) { const n = parseInt(hex.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
function hexOf(r, g, b) { const c = v => Math.max(0, Math.min(255, Math.round(v))); return '#' + ((1 << 24) | (c(r) << 16) | (c(g) << 8) | c(b)).toString(16).slice(1); }
// k < 0: into shadow, cooler and a little purple. k > 0: into light, warmer.
const shades = new Map();     // the same few shades are asked for thousands of times
function sh(hex, k) {
  const name = hex + k;
  let got = shades.get(name);
  if (!got) { if (shades.size > 20000) shades.clear(); shades.set(name, got = shade(hex, k)); }
  return got;
}
function shade(hex, k) {
  const [r, g, b] = rgb(hex);
  if (k < 0) { const f = 1 + k * 0.32; return hexOf(r * f * 0.95, g * f * 0.92, b * f * 1.04 + 6 * -k); }
  const t = k * 0.28;
  return hexOf(r + (255 - r) * t, g + (244 - g) * t, b + (214 - b) * t * 0.8);
}
// a repeatable "random" so every painting comes out the same
function hash(x, y, s = 0) { let h = (x * 374761393 + y * 668265263 + s * 2147483647) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967295; }

// ---------------------------------------------------------------- painter

const LINE = '#120a18', SHADE = '#1a0c2a';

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

// Solid pixels next to empty ones get a dark rim. Soft things (shadows, smoke,
// glows) are left alone, so they melt into the ground and the air.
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
  k.cast = (x, y, w, h) => { E(SHADE, x + w / 2 + 4, y, w / 2 + 2, h, 0.22); E(SHADE, x + w / 2 + 3, y, w / 2 - 4, h * 0.7, 0.16); };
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
  // plaster or stone wall with a shadow band under the eaves
  k.wall = (col, x, y, w, h, eave = 3) => {
    k.block(col, x, y, w, h); k.grain(col, x + 1, y + 1, w - 2, h - 2, 0.1, 3);
    A(SHADE, 0.35, x, y, w, eave); A(SHADE, 0.18, x, y + eave, w, 2);
    A(SHADE, 0.16, x + w - 5, y, 5, h);
  };
  k.planks = (col, x, y, w, h, vertical = true) => {
    k.block(col, x, y, w, h);
    if (vertical) for (let i = x + 3; i < x + w - 1; i += 4) { R(sh(col, -0.8), i, y + 1, 1, h - 2); R(sh(col, 0.4), i + 1, y + 1, 1, h - 2); }
    else for (let j = y + 3; j < y + h - 1; j += 4) { R(sh(col, -0.8), x + 1, j, w - 2, 1); R(sh(col, 0.4), x + 1, j + 1, w - 2, 1); }
    k.grain(col, x + 1, y + 1, w - 2, h - 2, 0.08, 5);
  };
  // brick courses with staggered joints, a shadow under the eaves and down the right side
  k.bricks = (col, x, y, w, h, eave = 3) => {
    k.block(col, x, y, w, h);
    for (let j = 0; j < h - 1; j += 4) {
      const odd = (j / 4) % 2;
      R(sh(col, -0.9), x + 1, y + j + 3, w - 2, 1);
      for (let i = odd ? 3 : 7; i < w - 1; i += 8) R(sh(col, -0.9), x + i, y + j, 1, 3);
      for (let i = odd ? 5 : 1; i < w - 4; i += 8) if (hash(x + i, y + j, 2) > 0.45) R(sh(col, 0.45), x + i, y + j, 3, 1);
    }
    if (eave) { A(SHADE, 0.32, x, y, w, eave); A(SHADE, 0.16, x, y + eave, w, 2); }
    A(SHADE, 0.18, x + w - 5, y, 5, h);
  };
  // courses of cut stone
  k.stone = (col, x, y, w, h) => {
    k.block(col, x, y, w, h);
    for (let j = y + 2; j < y + h - 1; j += 5) {
      R(sh(col, -0.8), x + 1, j + 4, w - 2, 1);
      for (let i = x + ((j - y) % 10 ? 2 : 6); i < x + w - 2; i += 8) { R(sh(col, -0.8), i, j, 1, 4); R(sh(col, 0.5), i + 1, j, 4, 1); }
    }
    A(SHADE, 0.18, x + w - 5, y, 5, h);
  };
  // a round stone column or tower: light on the left, dark on the right
  k.round = (col, x, y, w, h) => {
    for (let i = 0; i < w; i++) {
      const u = i / Math.max(1, w - 1);
      R(u < 0.18 ? sh(col, 0.9) : u < 0.45 ? sh(col, 0.35) : u < 0.75 ? col : sh(col, -0.9), x + i, y, 1, h);
    }
  };
  // a window: frame, dark or lamp-lit glass, glazing bars, a glint and a sill
  k.win = (x, y, w, h, o = {}) => {
    const frame = o.frame || '#ece4d2', glass = o.lit ? '#ffcf7a' : '#33405e';
    R(frame, x, y, w, h); R(glass, x + 1, y + 1, w - 2, h - 2);
    R(sh(glass, o.lit ? 0.9 : 1.6), x + 1, y + 1, Math.max(1, (w - 2) >> 1), Math.max(1, (h - 2) >> 1));
    if (w > 5) R(frame, x + (w >> 1), y + 1, 1, h - 2);
    if (h > 7) R(frame, x + 1, y + (h >> 1), w - 2, 1);
    R(sh(frame, -1.2), x - 1, y + h, w + 2, 1);
    A(SHADE, 0.3, x + 1, y + 1, w - 2, 1);
  };
  // a window or doorway with a round head
  k.arch = (col, x, y, w, h) => {
    const r = w / 2;
    for (let j = 0; j < h; j++) {
      const inset = j < r ? Math.round(r - Math.sqrt(Math.max(0, r * r - (r - j) * (r - j)))) : 0;
      R(col, x + inset, y + j, w - inset * 2, 1);
    }
  };
  k.door = (x, y, w, h, col = '#5a3622', open = false) => {
    if (open) { R('#1c1020', x, y, w, h); A('#ffb050', 0.4, x + 1, y + h - 4, w - 2, 3); return; }
    k.planks(col, x, y, w, h); R(sh(col, -1.5), x + Math.floor(w / 2), y, 1, h);
    R('#e8b84a', x + Math.floor(w / 2) + 1, y + Math.floor(h / 2), 1, 2);
  };
  // A pitched roof of slates seen from the front. x, y: top-left of the ridge. w: width at the eaves.
  k.slate = (col, x, y, w, h, o = {}) => {
    const top = o.top ?? 0.8;
    for (let j = 0; j < h; j++) {
      const t = j / Math.max(1, h - 1), inset = Math.round((1 - t) * w * (1 - top) / 2);
      const x0 = x + inset, x1 = x + w - inset;
      const base = t < 0.35 ? sh(col, 0.7) : t < 0.7 ? col : sh(col, -0.7);
      R(base, x0, y + j, x1 - x0, 1);
      if (j % 3 === 2) R(sh(base, -0.9), x0, y + j, x1 - x0, 1);
      else for (let i = x0 + 1 + (Math.floor(j / 3) % 2) * 2; i < x1 - 1; i += 4) R(sh(base, -0.6), i, y + j, 1, 1);
      R(sh(base, 0.9), x0, y + j, 1, 1); R(sh(base, -1.6), x1 - 1, y + j, 1, 1);
    }
    R(sh(col, -1.6), x, y + h - 1, w, 1);
    const rx0 = x + Math.round(w * (1 - top) / 2);
    R(sh(col, -1.2), rx0, y - 1, w - (rx0 - x) * 2, 2); R(sh(col, 0.8), rx0, y - 1, w - (rx0 - x) * 2, 1);
  };
  k.chimney = (x, y, w, h, col = '#9a4a32') => {
    k.bricks(col, x, y, w, h, 0); R(sh(col, -1.3), x - 1, y, w + 2, 2); R(sh(col, 0.6), x - 1, y, w + 2, 1);
  };
  // smoke drifting up and to the right, thinning as it goes
  k.smoke = (x, y, n = 4, col = '#8a8490') => {
    for (let i = 0; i < n; i++) E(col, x + i * 4, y - i * 5, 4 + i * 1.4, 3 + i * 0.7, 0.55 - i * 0.1);
  };
  k.steps = (col, x, y, w, n = 3) => { for (let i = 0; i < n; i++) { R(sh(col, 0.5 - i * 0.4), x - i * 2, y + i * 2, w + i * 4, 2); R(sh(col, -1), x - i * 2, y + i * 2 + 1, w + i * 4, 1); } };
  k.line = (col, x0, y0, x1, y1) => {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) R(col, Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), 1, 1);
  };
  k.ring = (col, cx, cy, rx, ry = rx) => {
    const n = Math.ceil((rx + ry) * 4);
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; R(col, Math.round(cx + Math.cos(a) * rx), Math.round(cy + Math.sin(a) * ry), 1, 1); }
  };
  // a wheel with a rim, spokes and a hub
  k.wheel = (cx, cy, r, col = '#2a2430', rim = '#8a8490') => {
    E(col, cx, cy, r, r); E(sh(col, -1), cx, cy, r - 2, r - 2);
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4; k.line(rim, cx - Math.cos(a) * (r - 1), cy - Math.sin(a) * (r - 1), cx + Math.cos(a) * (r - 1), cy + Math.sin(a) * (r - 1)); }
    E(rim, cx, cy, 1.5, 1.5); k.ring(sh(rim, 0.6), cx - 0.5, cy - 0.5, r - 1);
  };
  // a leafy tree: shadow, trunk, and a crown in three tones
  k.tree = (cx, base, r, col = '#4f8a45', trunk = '#6b4630') => {
    E(SHADE, cx + 4, base, r * 0.9, 3, 0.25);
    const top = base - r * 1.2;
    R(trunk, cx - 2, top, 4, base - top); R(sh(trunk, 0.8), cx - 2, top, 1, base - top); R(sh(trunk, -1), cx + 1, top, 1, base - top);
    const cy = top - r * 0.35;
    E(sh(col, -1.1), cx + 2, cy + 2, r, r * 0.86); E(col, cx, cy, r, r * 0.86);
    E(sh(col, 0.7), cx - r * 0.3, cy - r * 0.3, r * 0.58, r * 0.46);
    for (let i = 0; i < r * 5; i++) {
      const a = hash(i, 3, r) * 6.28, d = Math.sqrt(hash(i, 7, r)) * r * 0.9;
      R(hash(i, 9, r) > 0.5 ? sh(col, 1.1) : sh(col, -0.8), cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.86, 2, 1);
    }
  };
  // a warm lamp glow
  k.glow = (cx, cy, r, col = '#ffd58a', a = 0.16) => { E(col, cx, cy, r, r, a); E(col, cx, cy, r * 0.55, r * 0.55, a); };
  return k;
}

const STONE = '#b8ae9a', TIMBER = '#7a5232', DARKWOOD = '#4a3024', PLASTER = '#e6dcc4', BRICK = '#9a4a32', SOOT = '#6a3a30',
  SLATE = '#4a5568', IRON = '#3a3a46', STEEL = '#8a94a0', GOLDC = '#e8b84a', RED = '#b8312a', CREAM = '#f1ece0', NIGHT = '#24182a';

// A ship's hull seen side on, from x0 to x1 at the waterline wl.
function hull(p, col, x0, x1, wl, ht, o = {}) {
  const { R, A } = p;
  const sternH = o.stern || 4, bowH = o.bow || 6;
  for (let x = x0; x < x1; x++) {
    const u = (x - x0) / (x1 - x0);
    const top = wl - ht - (u < 0.12 ? Math.round(sternH * (1 - u / 0.12)) : u > 0.85 ? Math.round(bowH * (u - 0.85) / 0.15) : 0);
    const bot = wl + (u < 0.05 || u > 0.95 ? 0 : 3);
    R(col, x, top, 1, bot - top);
    R(sh(col, 1.2), x, top, 1, 1);
    R(sh(col, -1.1), x, bot - 2, 1, 2);
  }
  for (let y = wl - ht + 4; y < wl - 2; y += 4) R(sh(col, 0.5), x0 + 4, y, x1 - x0 - 8, 1);
  if (o.stripe) R(o.stripe, x0 + 2, wl - 3, x1 - x0 - 4, 3);
  A('#ffffff', 0.5, x0 + 2, wl + 2, x1 - x0 - 4, 1);
  A('#0a1a2a', 0.25, x0 + 4, wl + 4, x1 - x0 - 8, 3);
}

// ---------------------------------------------------------------- shared by several places

function paintShared(scene) {
  const T = (key, w, h, fn, o) => tex(scene, key, w, h, fn, o);

  // A tall town house: shop below, shuttered windows above, a slate roof with dormers.
  T('c17_townhouse', 112, 92, p => {
    const { R, A, cast, wall, win, door, slate, chimney, steps } = p;
    cast(10, 88, 94, 5);
    chimney(18, 2, 8, 12); chimney(86, 4, 8, 10);
    wall(PLASTER, 14, 30, 84, 56, 3);
    R(sh(PLASTER, -0.9), 14, 58, 84, 2); R(sh(PLASTER, 0.8), 14, 57, 84, 1);
    for (const x of [22, 42, 62, 82]) {
      win(x, 36, 9, 16);
      R('#4f6f80', x - 3, 36, 3, 16); R('#4f6f80', x + 9, 36, 3, 16); R(sh('#4f6f80', -1), x - 3, 44, 3, 1); R(sh('#4f6f80', -1), x + 9, 44, 3, 1);
    }
    R(DARKWOOD, 16, 60, 80, 3);
    win(20, 64, 22, 16, { lit: true, frame: DARKWOOD }); win(70, 64, 22, 16, { lit: true, frame: DARKWOOD });
    door(48, 64, 16, 22, '#3a5a4a');
    A('#ffd58a', 0.18, 18, 80, 76, 6);
    slate(SLATE, 8, 10, 96, 21, { top: 0.82 });
    for (const x of [30, 52, 74]) { R(PLASTER, x, 15, 9, 11); R(sh(SLATE, -1), x - 1, 13, 11, 3); win(x + 1, 17, 7, 7); }
    steps(STONE, 48, 86, 16, 2);
  });

  // An iron street lamp with a glowing lantern.
  T('c17_lamp', 16, 46, p => {
    const { R, E, glow } = p;
    E(SHADE, 9, 44, 5, 2, 0.25);
    glow(8, 7, 7);
    R(IRON, 7, 12, 2, 31); R(sh(IRON, 1.4), 7, 12, 1, 31); R(IRON, 5, 42, 6, 2); R(IRON, 6, 22, 4, 1);
    R(IRON, 4, 3, 8, 1); R('#ffd58a', 5, 4, 6, 7); R('#fff2b0', 7, 5, 2, 4); R(IRON, 4, 11, 8, 1); R(IRON, 7, 1, 2, 2);
    R(IRON, 4, 4, 1, 7); R(IRON, 11, 4, 1, 7);
  });

  // Trees: a broad leafy one and a tall pale-trunked one.
  T('c17_tree', 48, 64, p => p.tree(24, 60, 17));
  T('c17_gum', 48, 72, p => {
    const { R, E } = p;
    E(SHADE, 28, 68, 13, 3, 0.25);
    R('#d8d0c0', 22, 26, 4, 42); R('#f4f0e4', 22, 26, 1, 42); R('#a8a090', 25, 26, 1, 42);
    p.line('#d8d0c0', 24, 40, 14, 28); p.line('#d8d0c0', 25, 36, 36, 24);
    for (const [cx, cy, r] of [[14, 22, 9], [30, 14, 11], [38, 26, 8], [22, 10, 8]]) {
      E(sh('#6a8f6a', -1), cx + 2, cy + 2, r, r * 0.7); E('#6a8f6a', cx, cy, r, r * 0.7); E(sh('#6a8f6a', 0.9), cx - 2, cy - 2, r * 0.5, r * 0.35);
    }
  });

  // Bales tied with rope: cotton at the mill, wool on the quay.
  T('c17_bales', 48, 30, p => {
    const { R, E, block, grain } = p;
    E(SHADE, 28, 27, 20, 3, 0.22);
    for (const [x, y] of [[2, 14], [24, 14], [13, 2]]) {
      block('#f1ece0', x, y, 22, 13); grain('#f1ece0', x + 1, y + 1, 20, 11, 0.2, x);
      R('#a8845a', x + 7, y, 2, 13); R('#a8845a', x + 15, y, 2, 13); R('#a8845a', x, y + 6, 22, 1);
      R(sh('#f1ece0', -1.2), x + 18, y + 2, 3, 10);
    }
  });

  // Railway track, laid flat on the ground in three-tile lengths.
  T('c17_rails', 48, 16, p => {
    const { R, A } = p;
    for (let i = 0; i < 48; i++) if (hash(i, 1, 4) > 0.6) A('#6a6470', 0.5, i, 1 + Math.floor(hash(i, 2, 4) * 14), 1, 1);
    for (let x = 1; x < 48; x += 6) { R('#5a4030', x, 2, 3, 12); R('#7a5a42', x, 2, 1, 12); R('#3a2820', x + 2, 2, 1, 12); }
    for (const y of [4, 10]) { R('#5a5a66', 0, y, 48, 2); R('#c9ccd6', 0, y, 48, 1); A(SHADE, 0.3, 0, y + 2, 48, 1); }
  }, { noLine: true });
}

// ---------------------------------------------------------------- Paris

function paintParis(scene) {
  const T = (key, w, h, fn, o) => tex(scene, key, w, h, fn, o);

  // The Bastille: a stone prison of round towers joined by high walls.
  T('c17_bastille', 176, 112, p => {
    const { R, A, cast, stone, round, arch } = p;
    cast(16, 107, 150, 6);
    stone(STONE, 22, 48, 132, 58);
    for (let x = 24; x < 152; x += 8) { R(STONE, x, 44, 5, 4); R(sh(STONE, 0.8), x, 44, 5, 1); }
    A(SHADE, 0.3, 22, 48, 132, 4);
    for (const [x, y, w] of [[6, 24, 28], [52, 32, 22], [102, 32, 22], [142, 24, 28]]) {
      round(STONE, x, y, w, 106 - y);
      for (let j = y + 6; j < 104; j += 7) A(SHADE, 0.16, x, j, w, 1);
      for (let i = 0; i < w; i += 6) { R(sh(STONE, i < w / 2 ? 0.5 : -0.4), x + i, y - 4, 4, 4); }
      R(sh(STONE, -1.1), x - 1, y, w + 2, 2);
      R(NIGHT, x + (w >> 1) - 1, y + 12, 2, 8); R(NIGHT, x + (w >> 1) - 1, y + 40, 2, 8);
    }
    arch(NIGHT, 78, 74, 20, 32);
    for (let x = 80; x < 97; x += 4) R(IRON, x, 78, 1, 28);
    R(IRON, 79, 86, 18, 1); R(IRON, 79, 96, 18, 1);
    R(sh(STONE, -1.2), 76, 72, 24, 2);
    A('#ffb050', 0.3, 72, 84, 4, 10); A('#ffb050', 0.3, 100, 84, 4, 10);
    R('#ff8a2a', 73, 82, 2, 3); R('#ff8a2a', 101, 82, 2, 3);
  });

  // A stall under a striped awning, stacked with pamphlets.
  T('c17_stall', 48, 44, p => {
    const { R, A, E, planks } = p;
    E(SHADE, 26, 41, 20, 3, 0.22);
    R(TIMBER, 4, 10, 2, 31); R(TIMBER, 42, 10, 2, 31);
    planks('#9a6a3a', 4, 26, 40, 13, false);
    for (const [x, c] of [[7, '#f4f1e8'], [15, '#e8dcc0'], [23, '#f4f1e8'], [32, '#e8dcc0']]) {
      R(c, x, 21, 7, 5); R(sh(c, -1), x, 25, 7, 1); R('#3a2a22', x + 1, 22, 5, 1); R('#7a6a5a', x + 1, 24, 3, 1);
    }
    for (let i = 0; i < 11; i++) { const c = i % 2 ? '#f1ece0' : RED; R(c, 2 + i * 4, 3, 4, 8); R(sh(c, -1), 2 + i * 4, 10, 4, 1); R(c, 3 + i * 4, 11, 2, 1); }
    R(sh(RED, -1.4), 2, 2, 44, 1);
    A(SHADE, 0.25, 4, 12, 40, 6);
  });

  // A cart heaped with potatoes.
  T('c17_cart', 48, 34, p => {
    const { R, E, planks, wheel } = p;
    E(SHADE, 26, 31, 20, 3, 0.22);
    for (let i = 0; i < 9; i++) { const x = 10 + i * 3.4, y = 9 - Math.sin(i / 8 * Math.PI) * 5; E('#b08a52', x, y + 2, 3, 2.5); E('#d0aa70', x - 1, y + 1, 1, 1); }
    planks('#8a5a32', 6, 12, 34, 10, false);
    R(TIMBER, 40, 14, 8, 2); R(TIMBER, 46, 14, 2, 14);
    wheel(14, 25, 6, '#3a2418', '#9a7a52'); wheel(33, 25, 6, '#3a2418', '#9a7a52');
  });

  // The guillotine on its scaffold.
  T('c17_scaffold', 48, 62, p => {
    const { R, A, E, planks } = p;
    E(SHADE, 28, 59, 20, 3, 0.22);
    R(TIMBER, 16, 4, 3, 38); R(sh(TIMBER, 0.8), 16, 4, 1, 38); R(TIMBER, 29, 4, 3, 38); R(sh(TIMBER, -1), 31, 4, 1, 38);
    R(DARKWOOD, 14, 2, 20, 3); R('#c9a870', 24, 5, 1, 4);
    R('#c9ccd6', 19, 9, 10, 5); for (let i = 0; i < 10; i++) R('#f4f6fa', 19 + i, 13 + (i >> 1), 1, 1 + ((9 - i) >> 2)); R('#5a5a66', 19, 9, 10, 1);
    R(DARKWOOD, 17, 32, 14, 5); E(NIGHT, 24, 34, 2.2, 1.6);
    planks('#8a6a42', 4, 42, 40, 7, false);
    for (const x of [6, 22, 40]) { R(DARKWOOD, x, 49, 2, 10); }
    A(SHADE, 0.3, 6, 49, 36, 8);
    for (let i = 0; i < 4; i++) R('#8a6a42', 40 + i * 2, 44 + i * 4, 6, 2);
  });
}

// ---------------------------------------------------------------- the mill town

function paintMill(scene) {
  const T = (key, w, h, fn, o) => tex(scene, key, w, h, fn, o);

  // The cotton mill: four floors of lit windows and one tall chimney.
  T('c17_mill', 208, 124, p => {
    const { R, A, cast, bricks, win, door, slate, chimney, smoke, steps } = p;
    cast(14, 119, 184, 6);
    chimney(176, 24, 14, 94, SOOT); R(sh(SOOT, -1), 175, 44, 16, 2); R(sh(SOOT, -1), 175, 80, 16, 2);
    smoke(184, 19, 5, '#5a5460');
    bricks(BRICK, 12, 36, 156, 82);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 11; c++) {
      if (r === 3 && (c === 5 || c === 6)) continue;
      win(19 + c * 13.4, 42 + r * 18, 8, 11, { lit: hash(c, r, 5) > 0.3, frame: '#4a4250' });
    }
    for (let r = 1; r < 4; r++) R(sh(BRICK, -0.9), 12, 38 + r * 18, 156, 1);
    door(84, 96, 22, 22, '#4a3a2e'); R(sh(STONE, 0), 82, 93, 26, 3);
    A('#ffd58a', 0.14, 14, 108, 150, 10);
    slate(SLATE, 6, 24, 168, 13, { top: 0.93 });
    for (const x of [40, 90, 140]) { R(IRON, x, 19, 6, 6); R(sh(IRON, 1.5), x, 19, 6, 1); }
    steps(STONE, 84, 118, 22, 1);
  });

  // The engine house: an open brick shed with a flywheel and a glowing boiler.
  T('c17_engine', 80, 72, p => {
    const { R, A, E, cast, bricks, arch, slate, chimney, smoke, wheel, glow } = p;
    cast(8, 69, 64, 4);
    chimney(60, 6, 8, 12, SOOT); smoke(64, 3, 2, '#6a6470');
    bricks(BRICK, 8, 28, 64, 40);
    arch(NIGHT, 14, 34, 36, 34);
    R('#7a7a88', 20, 40, 26, 2); R('#c9ccd6', 20, 40, 26, 1); R('#5a5a66', 24, 42, 2, 10);
    wheel(32, 54, 12, '#4a4a56', '#9a9aa8');
    R('#3a2a2a', 54, 46, 13, 22); R(IRON, 54, 46, 13, 2); R(GOLDC, 56, 50, 2, 2);
    E('#ff8a2a', 60, 61, 4, 4); E('#ffe08a', 60, 62, 2, 2); glow(60, 61, 9, '#ff8a2a', 0.2);
    A('#ff8a2a', 0.14, 14, 50, 36, 18);
    slate(SLATE, 2, 16, 76, 13, { top: 0.74 });
  });

  // A terrace of workers' houses, back to back and all alike.
  T('c17_rowhouse', 144, 72, p => {
    const { R, cast, bricks, win, door, slate, chimney, smoke } = p;
    cast(8, 69, 130, 4);
    for (let i = 0; i < 4; i++) chimney(18 + i * 32, 6, 7, 12, SOOT);
    smoke(21, 3, 2, '#7a7480'); smoke(85, 3, 2, '#7a7480');
    for (let i = 0; i < 4; i++) {
      const x = 8 + i * 32, col = i % 2 ? sh(BRICK, -0.35) : BRICK;
      bricks(col, x, 30, 32, 38);
      door(x + 4, 48, 9, 20, ['#3a4a5a', '#5a3622', '#3a5a4a', '#5a2a2e'][i]);
      win(x + 18, 36, 9, 10, { lit: i % 2 === 0 }); win(x + 18, 52, 9, 10, { lit: i === 1 });
      R(sh(STONE, -0.2), x + 3, 68, 11, 2);
    }
    slate(SLATE, 4, 17, 136, 14, { top: 0.95 });
  });

  // A heap of coal with a shovel stuck in it.
  T('c17_coalheap', 48, 30, p => {
    const { R, E } = p;
    E(SHADE, 26, 27, 21, 3, 0.25);
    E('#22202e', 22, 20, 19, 9); E('#2e2c3c', 18, 16, 11, 5);
    for (let i = 0; i < 70; i++) {
      const a = hash(i, 1, 6) * 6.28, d = Math.sqrt(hash(i, 2, 6)), x = 22 + Math.cos(a) * d * 17, y = 20 + Math.sin(a) * d * 8;
      R(hash(i, 3, 6) > 0.6 ? '#5a5a70' : '#0e0c16', x, y, 2, 1);
    }
    R(TIMBER, 38, 4, 2, 17); R(sh(TIMBER, 0.8), 38, 4, 1, 17); R(STEEL, 36, 20, 6, 6); R('#c9ccd6', 36, 20, 2, 5); R(TIMBER, 36, 3, 6, 2);
  });

  // An early steam locomotive with a tall funnel, pulling a coal wagon.
  T('c17_loco', 112, 58, p => {
    const { R, A, E, block, planks, wheel, smoke, glow } = p;
    E(SHADE, 58, 55, 52, 3, 0.25);
    smoke(24, 3, 3, '#d8d4cc');
    R(NIGHT, 18, 8, 7, 20); R(sh(IRON, 1.5), 18, 8, 2, 20); R(NIGHT, 16, 5, 11, 4); R(GOLDC, 16, 8, 11, 1);
    block('#2f5a4a', 12, 26, 52, 16); E('#2f5a4a', 12, 34, 4, 8); R(sh('#2f5a4a', 1.4), 12, 27, 52, 2); R(sh('#2f5a4a', -1.2), 12, 39, 52, 3);
    for (const x of [24, 38, 52]) R(GOLDC, x, 26, 1, 16);
    E(GOLDC, 40, 25, 4, 3); R(sh(GOLDC, 1.2), 38, 23, 2, 1);
    block('#7a2a1e', 60, 16, 16, 28); R(NIGHT, 63, 20, 9, 8); A('#ff8a2a', 0.5, 64, 24, 7, 4); R(sh('#7a2a1e', -1.2), 58, 14, 20, 3);
    R(IRON, 10, 42, 68, 3);
    wheel(24, 47, 7, '#2a2430', '#b8312a'); wheel(44, 47, 7, '#2a2430', '#b8312a'); wheel(66, 49, 5, '#2a2430', '#b8312a');
    R('#c9ccd6', 22, 46, 24, 2); R(IRON, 6, 44, 6, 6);
    planks('#6a4a2e', 82, 26, 26, 18, false); E('#22202e', 95, 26, 11, 4); R('#5a5a70', 90, 24, 3, 1); R('#5a5a70', 98, 25, 2, 1);
    R(IRON, 76, 40, 6, 2);
    wheel(88, 49, 5, '#2a2430', '#8a8490'); wheel(102, 49, 5, '#2a2430', '#8a8490');
    glow(8, 34, 5, '#ffd58a', 0.25);
  });
}

// ---------------------------------------------------------------- Berlin

function paintBerlin(scene) {
  const T = (key, w, h, fn, o) => tex(scene, key, w, h, fn, o);

  // The government palace: a columned porch under a pediment, long wings, a copper dome.
  T('c17_palace', 208, 118, p => {
    const { R, A, E, cast, wall, win, round, steps } = p;
    const SAND = '#d8cdb4', COPPER = '#5a9a8a';
    cast(12, 113, 190, 6);
    E(sh(COPPER, -1), 106, 30, 24, 16); E(COPPER, 104, 29, 24, 16); E(sh(COPPER, 1), 96, 22, 9, 6);
    R(GOLDC, 103, 8, 2, 7); R(sh(GOLDC, 1.2), 103, 8, 1, 3);
    wall(SAND, 8, 48, 192, 62, 3);
    R(sh(SAND, -0.5), 8, 92, 192, 18);
    for (let y = 95; y < 110; y += 5) R(sh(SAND, -1.1), 8, y, 192, 1);
    for (let x = 8; x < 200; x += 6) { R(SAND, x, 43, 3, 5); R(sh(SAND, 0.8), x, 43, 1, 5); }
    R(sh(SAND, 0.5), 8, 41, 192, 2); R(sh(SAND, -1), 8, 47, 192, 1);
    for (const x of [16, 32, 48, 150, 166, 182]) {
      win(x, 58, 10, 22, { lit: x === 32 || x === 166 });
      R(sh(SAND, 0.7), x - 2, 54, 14, 2); R(sh(SAND, -1), x - 2, 56, 14, 1);
      win(x + 1, 96, 8, 9);
    }
    // the porch
    R('#3a2a22', 70, 50, 68, 58); A('#ffd58a', 0.25, 96, 80, 16, 28); R(NIGHT, 98, 76, 12, 32); R(GOLDC, 103, 92, 2, 2);
    for (let x = 71; x <= 132; x += 12) {
      round('#efe6d2', x, 52, 5, 54);
      R('#f8f2e0', x - 1, 50, 7, 3); R(sh('#efe6d2', -0.8), x - 1, 104, 7, 3);
    }
    R('#e0d6bc', 66, 42, 76, 8); R(sh('#e0d6bc', 0.8), 66, 42, 76, 1); R(sh('#e0d6bc', -1.2), 66, 49, 76, 1);
    for (let j = 0; j < 14; j++) { const w = 76 - j * 5.4; R(j < 2 ? sh('#e8dfc8', -0.6) : '#e8dfc8', 104 - w / 2, 41 - j, w, 1); }
    for (let j = 2; j < 10; j++) { const w = 54 - j * 5.4; if (w > 0) R(sh('#e8dfc8', -0.5), 104 - w / 2, 39 - j, w, 1); }
    E(GOLDC, 104, 35, 3, 3);
    steps(STONE, 72, 106, 64, 3);
    A(SHADE, 0.2, 70, 50, 68, 6);
  });

  // A brick meeting hall with a big arched window and a red banner over the door.
  T('c17_meethall', 112, 86, p => {
    const { R, A, cast, bricks, arch, win, door, steps, glow } = p;
    cast(10, 82, 94, 5);
    for (let j = 0; j < 22; j++) { const w = 88 - j * 4; R(j % 4 === 3 ? sh(BRICK, -0.9) : BRICK, 56 - w / 2, 30 - j, w, 1); R(SLATE, 56 - w / 2 - 2, 30 - j, 3, 1); R(sh(SLATE, -1), 56 + w / 2 - 1, 30 - j, 3, 1); }
    bricks(BRICK, 12, 30, 88, 52);
    arch('#ece4d2', 44, 12, 24, 22); arch('#ffcf7a', 46, 14, 20, 20); R('#ece4d2', 55, 14, 2, 20); R('#ece4d2', 46, 24, 20, 1);
    R(RED, 28, 38, 56, 9); R(sh(RED, 1), 28, 38, 56, 1); R(sh(RED, -1.2), 28, 46, 56, 1);
    for (const [x, w] of [[33, 8], [44, 5], [52, 12], [67, 10]]) R('#f4f1e8', x, 42, w, 1);
    door(46, 56, 20, 26, '#3a2a22');
    win(20, 54, 12, 16, { lit: true }); win(80, 54, 12, 16, { lit: true });
    glow(56, 70, 16, '#ffd58a', 0.12);
    steps(STONE, 46, 82, 20, 2);
    A(SHADE, 0.2, 12, 30, 88, 3);
  });

  // A bronze statue on a stone plinth.
  T('c17_statue', 32, 62, p => {
    const { R, E, block } = p;
    const BR = '#4a7a6a';
    E(SHADE, 19, 59, 12, 3, 0.25);
    block(STONE, 8, 36, 16, 23); R(sh(STONE, 0.6), 6, 34, 20, 3); R(sh(STONE, -1), 6, 57, 20, 3); R(sh(STONE, -0.8), 11, 42, 10, 8);
    R(BR, 13, 16, 7, 18); R(sh(BR, 1.3), 13, 16, 2, 18); R(sh(BR, -1.2), 18, 16, 2, 18);
    R(BR, 11, 26, 11, 8); R(sh(BR, -1.2), 19, 27, 3, 7);
    E(BR, 16.5, 11, 3.2, 3.8); R(sh(BR, 1.3), 14, 9, 2, 3);
    R(BR, 20, 17, 6, 2); R(BR, 25, 12, 2, 6); R('#d8d0b8', 24, 9, 4, 4);
  });
}

// ---------------------------------------------------------------- London

function paintLondon(scene) {
  const T = (key, w, h, fn, o) => tex(scene, key, w, h, fn, o);

  // The music hall: a cream front, a red canopy ringed with bulbs, posters by the door.
  T('c17_musichall', 144, 102, p => {
    const { R, A, E, cast, wall, arch, win, steps, glow } = p;
    const FRONT = '#d8c49a', CAN = '#7a2a2e';
    cast(10, 98, 126, 5);
    E(FRONT, 72, 26, 34, 14); E(sh(FRONT, 0.8), 62, 18, 14, 4); R(GOLDC, 71, 8, 3, 6);
    wall(FRONT, 10, 30, 124, 68, 3);
    R('#2a2a3a', 30, 32, 84, 13);
    for (let x = 31; x < 113; x += 4) { R('#ffe08a', x, 33, 2, 1); R('#ffe08a', x, 43, 2, 1); }
    for (const [x, w] of [[40, 10], [54, 16], [74, 8], [86, 18]]) { R('#ffcf7a', x, 37, w, 3); R('#fff2b0', x, 37, w, 1); }
    for (const x of [18, 36, 100, 118]) { arch('#ece4d2', x, 50, 10, 16); arch('#ffcf7a', x + 1, 51, 8, 15); R('#ece4d2', x + 4, 51, 2, 15); }
    for (const x of [12, 50, 90, 128]) { R(sh(FRONT, 0.9), x, 46, 4, 52); R(sh(FRONT, -0.9), x + 3, 46, 1, 52); }
    arch(NIGHT, 58, 60, 28, 38); arch('#ffcf7a', 62, 66, 20, 32); R(DARKWOOD, 71, 66, 2, 32); R(GOLDC, 68, 82, 2, 2); R(GOLDC, 74, 82, 2, 2);
    R(CAN, 46, 56, 52, 8); R(sh(CAN, 1), 46, 56, 52, 1); R(sh(CAN, -1.3), 46, 63, 52, 1);
    for (let x = 47; x < 97; x += 4) { R('#ffe08a', x, 64, 2, 2); }
    glow(72, 70, 26, '#ffd58a', 0.14);
    for (const [x, c] of [[20, '#b8312a'], [106, '#2f5fa8']]) {
      R('#f1ece0', x, 72, 16, 22); R(c, x + 2, 74, 12, 8); R('#22202e', x + 3, 85, 10, 1); R('#22202e', x + 3, 88, 7, 1); R(GOLDC, x + 6, 76, 4, 4);
    }
    steps(STONE, 56, 98, 32, 2);
  });

  // The speakers' platform: a banner strung between two poles over a draped stage.
  T('c17_platform', 80, 58, p => {
    const { R, A, E, planks, block } = p;
    E(SHADE, 44, 55, 36, 3, 0.22);
    R(TIMBER, 9, 4, 2, 34); R(sh(TIMBER, 0.8), 9, 4, 1, 34); R(TIMBER, 69, 4, 2, 34);
    R('#f4f1e8', 11, 6, 58, 15); R('#5a3a7a', 11, 6, 58, 2); R('#5a3a7a', 11, 19, 58, 2); R(sh('#f4f1e8', -1), 64, 8, 5, 11);
    for (const [x, w] of [[16, 12], [31, 7], [41, 14]]) { R('#22202e', x, 11, w, 2); R('#22202e', x, 15, Math.round(w * 0.7), 1); }
    block('#7a5232', 35, 24, 11, 12); R('#f4f1e8', 37, 23, 7, 2);
    planks('#8a6a42', 6, 36, 68, 8, false);
    R('#e8e0d0', 6, 44, 68, 11);
    for (let x = 6; x < 74; x += 8) { R('#5a3a7a', x, 44, 4, 11); R(sh('#5a3a7a', -1), x + 3, 44, 1, 11); }
    A(SHADE, 0.3, 6, 44, 68, 2);
    for (let i = 0; i < 3; i++) R('#8a6a42', 0, 46 + i * 3, 6 + i, 3);
  });

  // The great column in the square, on its stepped base.
  T('c17_column', 48, 112, p => {
    const { R, E, block, round } = p;
    E(SHADE, 30, 108, 19, 4, 0.25);
    block(STONE, 6, 98, 36, 11); block(sh(STONE, 0.2), 11, 88, 26, 10); block(sh(STONE, 0.3), 16, 80, 16, 8);
    R(sh(STONE, -0.8), 14, 91, 20, 5);
    round(sh(STONE, 0.3), 20, 24, 8, 56);
    for (let y = 30; y < 80; y += 9) R(sh(STONE, -0.9), 20, y, 8, 1);
    R(sh(STONE, 0.6), 17, 19, 14, 5); R(sh(STONE, -1), 17, 23, 14, 1);
    R('#6a6a74', 22, 7, 4, 12); R('#8a8a94', 22, 7, 1, 12); E('#6a6a74', 24, 5, 2.2, 2.4); R('#6a6a74', 26, 10, 3, 2);
  });

  // A newspaper kiosk with papers on the counter and pegged along the roof.
  T('c17_newsstand', 48, 46, p => {
    const { R, A, E, block } = p;
    E(SHADE, 27, 43, 19, 3, 0.22);
    block('#2f5a4a', 8, 14, 32, 29);
    R(NIGHT, 12, 16, 24, 12); A('#ffd58a', 0.3, 12, 16, 24, 12);
    R('#1e3a30', 4, 8, 40, 6); R(sh('#2f5a4a', 1.4), 4, 8, 40, 1); R(GOLDC, 6, 11, 36, 1);
    for (let i = 0; i < 4; i++) { const x = 6 + i * 9; R('#f4f1e8', x, 15, 7, 8); R('#22202e', x + 1, 16, 5, 2); R('#7a7a7a', x + 1, 19, 5, 1); R('#7a7a7a', x + 1, 21, 4, 1); }
    R(TIMBER, 6, 28, 36, 3); R(sh(TIMBER, 0.8), 6, 28, 36, 1);
    for (const x of [10, 21, 31]) { R('#f4f1e8', x, 24, 8, 4); R(sh('#f4f1e8', -1), x, 27, 8, 1); R(RED, x + 1, 25, 6, 1); }
    R(sh('#2f5a4a', -1), 14, 33, 20, 8);
  });

  // Two bicycles leaning together.
  T('c17_bikes', 48, 30, p => {
    const { R, E, line, ring } = p;
    E(SHADE, 26, 27, 20, 2.5, 0.22);
    const bike = (ox, oy, col) => {
      for (const cx of [8, 24]) { ring('#22202e', ox + cx, oy + 18, 6); ring('#5a5a66', ox + cx, oy + 18, 5); R('#8a94a0', ox + cx, oy + 18, 1, 1); }
      line(col, ox + 15, oy + 9, ox + 23, oy + 9); line(col, ox + 15, oy + 9, ox + 16, oy + 18); line(col, ox + 23, oy + 9, ox + 16, oy + 18);
      line(col, ox + 16, oy + 18, ox + 8, oy + 18); line(col, ox + 15, oy + 9, ox + 8, oy + 18); line(col, ox + 23, oy + 9, ox + 24, oy + 18);
      R('#22202e', ox + 22, oy + 6, 4, 1); R('#22202e', ox + 23, oy + 7, 1, 2); R(DARKWOOD, ox + 13, oy + 7, 4, 2);
    };
    bike(14, 0, '#2f5fa8'); bike(2, 4, RED);
  });
}

// ---------------------------------------------------------------- Sydney

function paintSydney(scene) {
  const T = (key, w, h, fn, o) => tex(scene, key, w, h, fn, o);

  // A steamship at the pier: black hull, white decks, one tall funnel.
  T('c17_steamer', 160, 102, p => {
    const { R, A, E, block, line, smoke } = p;
    smoke(98, 22, 5, '#6a6470');
    for (const [x, y, h] of [[32, 22, 52], [130, 28, 46]]) { R(DARKWOOD, x, y, 2, h); R(sh(DARKWOOD, 1), x, y, 1, h); line('#3a2a22', x, y + 4, x - 16, y + h - 2); line('#3a2a22', x + 1, y + 4, x + 17, y + h - 2); R(DARKWOOD, x - 7, y + 10, 16, 1); }
    R('#c8922e', 90, 30, 13, 32); R(sh('#c8922e', 1.2), 90, 30, 3, 32); R(sh('#c8922e', -1.2), 100, 30, 3, 32); R('#22202e', 89, 28, 15, 6); R(RED, 90, 40, 13, 3);
    block(CREAM, 62, 50, 24, 12); for (const x of [65, 72, 79]) R('#33405e', x, 53, 4, 4);
    block(CREAM, 46, 62, 70, 12); for (let x = 50; x < 112; x += 7) { R('#33405e', x, 65, 3, 3); R('#8ab0d0', x, 65, 1, 1); }
    block('#c9a870', 108, 55, 14, 6); R(DARKWOOD, 106, 61, 18, 1);
    for (let x = 14; x < 148; x += 5) R('#d8d0c0', x, 70, 1, 4); R('#d8d0c0', 12, 70, 138, 1);
    hull(p, '#22202e', 8, 154, 92, 18, { stern: 3, bow: 7, stripe: RED });
    for (let x = 24; x < 140; x += 12) { E('#c9a870', x, 82, 1.5, 1.5); }
    R(GOLDC, 140, 78, 8, 1);
  });

  // The colonial government house: sandstone, two floors of verandah, strings of flags.
  T('c17_govhouse', 144, 94, p => {
    const { R, A, cast, wall, win, door, slate, chimney, steps } = p;
    const SAND = '#d8b888', ROOF = '#8a4234';
    cast(10, 90, 126, 5);
    chimney(26, 8, 8, 14, '#b89068'); chimney(110, 8, 8, 14, '#b89068');
    wall(SAND, 10, 38, 124, 52, 3);
    for (const x of [20, 40, 96, 116]) { win(x, 44, 9, 15); win(x, 68, 9, 16, { lit: x === 40 }); }
    door(64, 66, 16, 24, '#3a2a22'); win(66, 44, 12, 15, { lit: true });
    A(SHADE, 0.22, 10, 40, 124, 46);
    R('#f1ece0', 8, 62, 128, 3); R(sh('#f1ece0', -1), 8, 64, 128, 1);
    for (let x = 10; x < 134; x += 3) R('#f1ece0', x, 56, 1, 6); R('#f1ece0', 8, 55, 128, 1);
    for (let x = 10; x <= 132; x += 15.2) { R('#f8f4ea', x, 38, 3, 52); R(sh('#f1ece0', -1), x + 2, 38, 1, 52); }
    slate(ROOF, 4, 20, 136, 20, { top: 0.84 });
    for (let j = 0; j < 9; j++) { const w = 36 - j * 4; R(j < 1 ? sh(SAND, -1) : SAND, 72 - w / 2, 20 - j + 8, w, 1); }
    win(69, 18, 6, 7);
    const cols = [RED, '#f4f1e8', '#2f5fa8', GOLDC];
    for (let i = 0; i < 20; i++) { const x = 12 + i * 6.2, y = 41 + Math.round(Math.sin(i / 19 * Math.PI) * 3); R(cols[i % 4], x, y, 4, 2); R(cols[i % 4], x + 1, y + 2, 2, 2); }
    steps(STONE, 62, 90, 20, 2);
  });

  // The wool store: a brick warehouse with a hoist and an open loading door.
  T('c17_woolstore', 112, 78, p => {
    const { R, A, E, cast, bricks, arch, slate, block } = p;
    cast(8, 74, 96, 5);
    bricks(sh(BRICK, 0.4), 10, 28, 92, 46);
    R(NIGHT, 42, 46, 28, 28); A('#ffb050', 0.25, 44, 62, 24, 12);
    block('#f1ece0', 46, 60, 12, 10); block('#e8e0d0', 56, 64, 12, 10); R('#a8845a', 51, 60, 2, 10); R('#a8845a', 61, 64, 2, 10);
    for (const x of [18, 28, 78, 88]) { arch('#ece4d2', x, 36, 8, 12); arch('#33405e', x + 1, 37, 6, 11); arch('#ece4d2', x, 56, 8, 12); arch('#33405e', x + 1, 57, 6, 11); }
    R(TIMBER, 50, 22, 22, 3); R(sh(TIMBER, 0.8), 50, 22, 22, 1); R('#c9a870', 68, 25, 1, 14);
    block('#f1ece0', 63, 38, 11, 9); R('#a8845a', 68, 38, 1, 9); R('#a8845a', 63, 42, 11, 1);
    R(sh(CREAM, -0.3), 30, 30, 52, 6); R('#5a3622', 36, 32, 14, 1); R('#5a3622', 54, 32, 20, 1);
    slate('#8a94a0', 4, 14, 104, 15, { top: 0.88 });
    for (let x = 8; x < 106; x += 5) A(SHADE, 0.2, x, 16, 1, 12);
  });
}

// ---------------------------------------------------------------- the railway station

function paintStation(scene) {
  const T = (key, w, h, fn, o) => tex(scene, key, w, h, fn, o);

  // The station: brick wings, a clock tower, a glass and iron canopy over the doors.
  T('c17_station', 208, 114, p => {
    const { R, A, E, cast, bricks, arch, slate, chimney, steps, ring, glow } = p;
    const BR = '#a8583a';
    cast(12, 109, 190, 6);
    chimney(30, 26, 8, 12); chimney(170, 26, 8, 12);
    bricks(BR, 86, 14, 36, 34);
    slate(SLATE, 82, 3, 44, 12, { top: 0.3 }); R(GOLDC, 103, 0, 2, 4);
    E(GOLDC, 104, 31, 9, 9); E('#f4f1e8', 104, 31, 7.4, 7.4); R('#22202e', 104, 25, 1, 7); R('#22202e', 104, 31, 4, 1); ring('#22202e', 103.5, 30.5, 7);
    bricks(BR, 8, 46, 192, 64);
    R(sh(STONE, -0.2), 8, 102, 192, 8); for (let x = 12; x < 200; x += 10) R(sh(STONE, -1), x, 102, 1, 8);
    for (let x = 16; x < 190; x += 20) {
      if (x > 80 && x < 120) continue;
      arch('#ece4d2', x, 52, 12, 22); arch(x % 40 === 16 ? '#ffcf7a' : '#33405e', x + 1, 53, 10, 21); R('#ece4d2', x + 5, 53, 2, 21); R('#ece4d2', x + 1, 63, 10, 1);
      arch('#ece4d2', x, 80, 12, 18); arch('#ffcf7a', x + 1, 81, 10, 17); R('#ece4d2', x + 5, 81, 2, 17);
    }
    arch('#ece4d2', 90, 66, 28, 44); arch(NIGHT, 93, 69, 22, 41); A('#ffd58a', 0.3, 95, 88, 18, 22);
    slate(SLATE, 2, 36, 204, 11, { top: 0.96 });
    // the canopy
    A('#8ab0d0', 0.35, 4, 70, 200, 5); R(IRON, 4, 69, 200, 2); R(sh(IRON, 1.6), 4, 69, 200, 1); R(IRON, 4, 75, 200, 1);
    for (let x = 6; x < 204; x += 6) R(IRON, x, 70, 1, 5);
    for (let x = 10; x < 204; x += 31) { R(IRON, x, 76, 2, 34); R(sh(IRON, 1.6), x, 76, 1, 34); R(IRON, x - 3, 76, 8, 1); R(IRON, x - 2, 77, 6, 1); }
    A(SHADE, 0.2, 8, 76, 192, 5);
    glow(104, 96, 18, '#ffd58a', 0.12);
    steps(STONE, 90, 110, 28, 1);
  });

  // The troop train: an engine in steam and two carriages hung with flowers.
  T('c17_train', 240, 62, p => {
    const { R, A, E, block, wheel, smoke, glow } = p;
    E(SHADE, 122, 59, 116, 3, 0.25);
    const FL = ['#f08fb0', '#ffd75e', '#f4f1e8', '#d6432e', '#c9b8ff'];
    for (const x of [4, 76]) {
      R('#2a2430', x - 1, 14, 70, 5); R(sh('#3a3446', 1.4), x - 1, 14, 70, 1);
      block('#5a2a22', x, 19, 68, 28); R(sh('#5a2a22', -1), x, 38, 68, 1); R(GOLDC, x + 1, 36, 66, 1);
      for (let i = 0; i < 6; i++) {
        const wx = x + 4 + i * 11;
        R('#ece4d2', wx, 23, 8, 10); R(i % 3 === 1 ? '#33405e' : '#ffcf7a', wx + 1, 24, 6, 8);
        if (i % 2 === 0) { R('#eca97c', wx + 3, 26, 3, 3); R('#5a6a4a', wx + 2, 29, 5, 3); R('#5a6a4a', wx + 3, 24, 3, 2); }
      }
      R(IRON, x + 2, 47, 64, 3);
      for (const wx of [x + 10, x + 22, x + 46, x + 58]) wheel(wx, 52, 4, '#2a2430', '#8a8490');
      for (let i = 0; i < 34; i++) {
        const fx = x + 1 + i * 2, fy = 20 + Math.round(Math.abs(Math.sin(i / 5.5)) * 3);
        R(i % 3 === 0 ? '#5a9a4a' : FL[(i * 7) % 5], fx, fy, 2, 2);
        if (i % 2 === 0) R(i % 4 === 0 ? '#5a9a4a' : FL[(i * 3) % 5], fx, 44 + (i % 3 === 0 ? 1 : 0), 2, 2);
      }
      R(IRON, x + 68, 42, 6, 2);
    }
    // the engine, facing right
    smoke(222, 6, 4, '#e0dcd4');
    block('#22202e', 150, 16, 20, 31); R(NIGHT, 154, 21, 10, 9); A('#ff8a2a', 0.45, 155, 25, 8, 5); R(sh('#22202e', 1.6), 148, 14, 24, 2);
    block('#1e3a2e', 170, 24, 54, 20); E('#1e3a2e', 224, 34, 5, 10); R(sh('#1e3a2e', 1.6), 170, 25, 56, 2); R(sh('#1e3a2e', -1.2), 170, 40, 56, 4);
    for (const x of [182, 196, 210]) R(GOLDC, x, 24, 1, 20);
    E(GOLDC, 190, 23, 4, 3); E(sh('#1e3a2e', 0.6), 204, 23, 3, 3);
    R(NIGHT, 216, 10, 7, 15); R(sh(IRON, 1.6), 216, 10, 2, 15); R(NIGHT, 214, 8, 11, 3);
    R(IRON, 148, 46, 84, 3); R(RED, 148, 49, 84, 1);
    wheel(162, 52, 5, '#2a2430', '#b8312a'); wheel(182, 50, 8, '#2a2430', '#b8312a'); wheel(200, 50, 8, '#2a2430', '#b8312a'); wheel(220, 53, 5, '#2a2430', '#b8312a');
    R('#c9ccd6', 180, 49, 24, 2); R(IRON, 230, 46, 6, 8); R(RED, 232, 50, 6, 2);
    glow(232, 34, 6, '#ffd58a', 0.3); R('#fff2b0', 229, 32, 2, 3);
    for (let i = 0; i < 20; i++) R(i % 3 === 0 ? '#5a9a4a' : FL[(i * 7) % 5], 172 + i * 2.6, 22 + Math.round(Math.abs(Math.sin(i / 4)) * 2), 2, 2);
  });

  // A flower seller's cart.
  T('c17_flowercart', 48, 38, p => {
    const { R, E, planks, wheel } = p;
    E(SHADE, 26, 35, 20, 3, 0.22);
    const FL = ['#f08fb0', '#ffd75e', '#f4f1e8', '#d6432e', '#c9b8ff'];
    for (let i = 0; i < 30; i++) {
      const x = 7 + hash(i, 1, 8) * 30, y = 4 + hash(i, 2, 8) * 10;
      R('#3f7a3a', x, y + 2, 1, 4); E(FL[i % 5], x, y, 1.6, 1.6); R('#fff2b0', x, y, 1, 1);
    }
    for (const x of [8, 19, 30]) { R(STEEL, x, 12, 8, 6); R('#c9ccd6', x, 12, 2, 6); }
    planks('#7a8a5a', 6, 18, 34, 9, false);
    R(TIMBER, 40, 20, 8, 2); R(TIMBER, 46, 20, 2, 14);
    wheel(14, 29, 6, '#3a2418', '#9a7a52'); wheel(33, 29, 6, '#3a2418', '#9a7a52');
  });

  // A news board with the day's papers pasted up.
  T('c17_newsboard', 32, 46, p => {
    const { R, E, block } = p;
    E(SHADE, 19, 43, 12, 2.5, 0.22);
    R(TIMBER, 6, 4, 2, 40); R(TIMBER, 24, 4, 2, 40);
    block('#3a2a22', 3, 6, 26, 26);
    for (const [x, y] of [[5, 8], [17, 8], [5, 20], [17, 20]]) { R('#f4f1e8', x, y, 10, 10); R(RED, x + 1, y + 1, 8, 2); R('#5a5a5a', x + 1, y + 5, 8, 1); R('#5a5a5a', x + 1, y + 7, 6, 1); }
    R(sh('#3a2a22', 1.5), 3, 6, 26, 1);
  });
}

// ---------------------------------------------------------------- small things

function paintSmall(scene) {
  const S = (key, w, h, fn, o) => tex(scene, key, w, h, fn, o);
  S('c17_goal', 13, 11, ({ R }) => {
    R('#ffd75e', 0, 4, 7, 3);
    for (let c = 6; c <= 12; c++) { const h = 12 - c; R('#ffd75e', c, 5 - h, 1, 2 * h + 1); }
    R('#fff2b0', 1, 5, 9, 1);
  });
  // the gold ring that marks a drop spot
  S('c17_ring', 34, 16, ({ ring, E }) => {
    E('#ffd75e', 17, 8, 15, 6, 0.14);
    ring('#8a6a20', 17, 9, 15, 6); ring('#ffd75e', 17, 8, 15, 6); ring('#fff2b0', 17, 8, 14, 5);
  }, { noLine: true });
  // things you carry
  S('c17_coal', 14, 13, ({ R, E }) => { E('#3a3440', 7, 8, 6, 5); E('#22202e', 7, 9, 5, 4); R('#5a5a70', 4, 6, 2, 1); R('#5a5a70', 8, 9, 2, 1); R('#8a7a5a', 5, 2, 4, 2); });
  S('c17_petition', 12, 14, ({ R }) => { R('#f4f1e8', 1, 1, 10, 12); R('#d8d0b8', 1, 1, 10, 2); R('#d8d0b8', 1, 11, 10, 2); for (let y = 4; y < 10; y += 2) R('#3a2a22', 3, y, 6, 1); R('#5a3a7a', 0, 6, 12, 1); });
  S('c17_wool', 14, 12, ({ R, block }) => { block('#f1ece0', 0, 0, 14, 12); R('#a8845a', 4, 0, 1, 12); R('#a8845a', 9, 0, 1, 12); R('#a8845a', 0, 6, 14, 1); });
  S('c17_flowers', 12, 14, ({ R, E }) => {
    R('#3f7a3a', 5, 6, 2, 8); R('#e8e0d0', 4, 10, 4, 3);
    for (const [x, y, c] of [[3, 3, '#f08fb0'], [8, 3, '#ffd75e'], [6, 5, '#d6432e'], [5, 1, '#f4f1e8']]) { E(c, x, y, 2, 2); R('#fff2b0', x, y, 1, 1); }
  });
  // boss bullets: a shell, a cog and a spark
  S('c17_shell', 9, 11, ({ R, E }) => { E(STEEL, 4.5, 4, 3.5, 4); R(STEEL, 1, 4, 7, 5); R('#c9ccd6', 2, 2, 2, 6); R(GOLDC, 1, 9, 7, 2); });
  S('c17_cog', 11, 11, ({ R, E }) => { for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; R(IRON, 5 + Math.cos(a) * 4.4, 5 + Math.sin(a) * 4.4, 2, 2); } E('#5a5a66', 5.5, 5.5, 4, 4); E('#c9ccd6', 4.5, 4.5, 1.6, 1.6); E(NIGHT, 5.5, 5.5, 1.4, 1.4); });
  S('c17_spark', 8, 8, ({ E, R }) => { E('#ff8a2a', 4, 4, 3.5, 3.5); E('#ffe08a', 3.5, 3.5, 1.5, 1.5); R('#ffffff', 3, 3, 1, 1); });
}

// ---------------------------------------------------------------- the boss

function paintBoss(scene) {
  // The Iron Dreadnought: the new battleship of the arms race, woken by the rift.
  // Big enough to loom over the heroes, bow to the left.
  tex(scene, 'c17_dreadnought', 112, 68, p => {
    const { R, A, E, block, grain, smoke, line } = p;
    const GREY = '#737c8c', DECK = '#8a7456';
    E(SHADE, 57, 64, 53, 4, 0.4);
    // funnel smoke, thick and dark
    smoke(56, 12, 4, '#3a3446'); smoke(72, 15, 4, '#4a4456');
    // the tripod mast, its spotting top and a flag
    line(IRON, 44, 4, 44, 28); line(IRON, 45, 4, 45, 28); line(IRON, 39, 28, 44, 9); line(IRON, 50, 28, 45, 9);
    block(sh(GREY, -0.3), 39, 8, 12, 5); R('#ffcf7a', 41, 10, 2, 1); R('#ffcf7a', 46, 10, 2, 1);
    R(IRON, 38, 17, 14, 1); R(RED, 46, 2, 10, 5); R(sh(RED, 1), 46, 2, 10, 1); R(sh(RED, -1), 46, 6, 10, 1);
    // two tall funnels, lit on the left, with a red band
    for (const [x, y] of [[55, 14], [70, 17]]) {
      block('#565668', x, y, 9, 25); R(sh('#565668', 1.2), x + 1, y + 1, 2, 23); R(sh('#565668', -1.2), x + 6, y + 1, 3, 23);
      R(RED, x, y + 5, 9, 3); R(sh(RED, -1), x + 6, y + 5, 3, 3); R(NIGHT, x - 1, y - 1, 11, 3); R(sh(GREY, 0.6), x - 1, y - 2, 11, 1);
    }
    // the stacked superstructure and the bridge with its rift eyes
    block(sh(GREY, -0.4), 32, 35, 52, 9); grain(sh(GREY, -0.4), 33, 36, 50, 7, 0.1, 7);
    for (let x = 52; x < 82; x += 6) { R(NIGHT, x, 38, 3, 3); R('#ffcf7a', x + 1, 39, 1, 1); }
    block(GREY, 33, 25, 20, 11); R(sh(GREY, 1), 31, 24, 24, 2); R(sh(GREY, -1.2), 31, 26, 24, 1);
    R(NIGHT, 34, 28, 17, 5);
    for (const x of [37, 45]) { R('#ff5d3a', x, 29, 4, 3); R('#ffe08a', x, 29, 2, 2); }
    // a gun turret: domed house, shaded faces and two long barrels
    const turret = (x, y, w, dir) => {
      const gx = dir < 0 ? x - 13 : x + w;
      for (const gy of [y + 2, y + 6]) {
        R(IRON, gx, gy, 13, 2); R('#c9ccd6', gx, gy, 13, 1);
        R(NIGHT, dir < 0 ? gx - 1 : gx + 12, gy - 1, 2, 4);
      }
      R(sh(GREY, 0.7), x + 3, y - 2, w - 6, 2);
      block(sh(GREY, 0.15), x, y, w, 9); A(SHADE, 0.3, x + w - 4, y + 1, 4, 7);
      for (let i = x + 3; i < x + w - 2; i += 4) R(sh(GREY, -1.2), i, y + 7, 1, 1);
    };
    turret(17, 36, 15, -1);
    turret(32, 40, 14, -1);
    turret(85, 37, 14, 1);
    // the hull: ram bow on the left, riveted plates, red below the water line
    for (let x = 3; x < 109; x++) {
      const top = 44 - (x < 20 ? Math.round((20 - x) / 4) : 0) - (x > 102 ? 1 : 0);
      const bot = x < 12 ? 60 - Math.round((12 - x) * 0.9) : x > 100 ? 60 - Math.round((x - 100) * 1.1) : 62;
      const lit = x < 14 ? 0.5 : x > 92 ? -0.6 : 0;
      R(sh(GREY, lit - 0.2), x, top, 1, bot - top);
      R(sh(GREY, 1.4), x, top, 1, 1); R(DECK, x, top + 1, 1, 1);
      R(sh(GREY, lit - 0.9), x, 52, 1, Math.max(0, bot - 52));
      if (bot > 57) { R(RED, x, 57, 1, bot - 57); R(sh(RED, -1), x, bot - 2, 1, 2); }
      if (x % 3 === 0) R(sh(GREY, 0.7), x, 50, 1, 1);
    }
    R(sh(GREY, -1.4), 6, 52, 100, 1);
    for (let x = 14; x < 100; x += 13) R(sh(GREY, -1), x, 46, 1, 11);
    for (let x = 30; x < 96; x += 8) { R(NIGHT, x, 47, 3, 3); R('#ffb454', x + 1, 48, 1, 1); }
    // an anchor at the bow
    R(NIGHT, 17, 46, 3, 7); R(NIGHT, 14, 52, 9, 2); R(NIGHT, 14, 50, 2, 2); R(NIGHT, 21, 50, 2, 2); R(NIGHT, 15, 47, 7, 1);
    // bow wave and wake
    for (const [x, y, w] of [[0, 60, 12], [3, 58, 6], [20, 63, 16], [52, 64, 22], [88, 63, 14], [103, 60, 9]]) { A('#d8e4f0', 0.75, x, y, w, 2); A('#ffffff', 0.6, x + 2, y, Math.max(1, w - 6), 1); }
    A('#c9b8ff', 0.45, 42, 0, 5, 4); R('#c9b8ff', 43, 1, 2, 2);
  });
}

// ---------------------------------------------------------------- people

const INK = '#22202e', WOOD = '#8a5230', HAIR = '#3a2a22', GREYH = '#b8b4ac', FAIRH = '#c9a860';

// Hats of the age. Head is x 7..16; a hat sits on rows -1..9.
function topHat(col = INK, band = '#5a5a66') {
  return (P, E, o, back, k) => { P(col, 8, 0, 8, 7); P(band, 8, 5, 8, 1, true); P(col, 5, 7, 14, 2); k.locks(); };
}
function bicorn(col = INK, badge = RED) {
  return (P, E, o, back, k) => { P(col, 7, 2, 10, 4); P(col, 4, 5, 16, 3); P(col, 3, 7, 2, 1); P(col, 19, 7, 2, 1); if (!back) P(badge, 11, 3, 2, 2, true); k.locks(); };
}
function bonnet(col = '#f4f1e8', ribbon = '#2f5fa8') {
  return (P, E, o, back, k) => { E(col, 11.5, 5.5, 6.5, 5, false, 9); P(col, 5, 8, 14, 2); P(ribbon, 7, 7, 10, 1, true); P(k.hair, 6, 10, 1, 3); P(k.hair, 17, 10, 1, 3); };
}
function flatCap(col = '#5a5a4a') {
  return (P, E, o, back, k) => { E(col, 11.5, 6.5, 6, 3.2, false, 9); P(col, 6, 8, 12, 1); if (!back) P(sh(col, -1.2), 13, 9, 5, 1, true); k.locks(); };
}
function bowler(col = INK) {
  return (P, E, o, back, k) => { E(col, 11.5, 5, 5, 4.6, false, 8); P(col, 5, 8, 14, 1); P('#5a5a66', 7, 7, 10, 1, true); k.locks(); };
}
function ladyHat(col = '#5a3a7a', flower = '#f08fb0') {
  return (P, E, o, back, k) => { E(col, 11.5, 4, 5, 3.2); P(col, 3, 6, 18, 2); if (!back) { P(flower, 14, 3, 3, 3, true); P('#fff2b0', 15, 4, 1, 1, true); } P(k.hair, 6, 8, 12, 2); P(k.hair, 6, 10, 1, 3); P(k.hair, 17, 10, 1, 3); };
}
function spikeHelm(col = '#3a3a46') {
  return (P, E, o, back, k) => { E(col, 11.5, 6, 5.6, 4.6, false, 9); P('#e8b84a', 11, -1, 2, 4, true); P('#e8b84a', 7, 8, 10, 1, true); if (!back) P('#e8b84a', 11, 5, 2, 2, true); k.locks(); };
}
function peakCap(col = '#2a3a5a', band = RED) {
  return (P, E, o, back, k) => { P(col, 7, 2, 10, 6); P(col, 6, 3, 12, 3); P(band, 7, 7, 10, 1, true); if (!back) { P('#1a1018', 6, 8, 12, 1, true); P('#e8b84a', 11, 4, 2, 2, true); } k.locks(); };
}
function slouch(col = '#8a6a42') {
  return (P, E, o, back, k) => { E(col, 11.5, 4.5, 4.6, 3.4); P(col, 3, 7, 18, 2); P(sh(col, -1.2), 8, 6, 8, 1, true); k.locks(); };
}
function bun() {
  return (P, E, o, back, k) => { E(k.hair, 11.5, 6.5, 6, 4.6, false, 9); P(k.hair, 10, 0, 4, 3); P(k.hair, 6, 10, 1, 4); P(k.hair, 17, 10, 1, 4); };
}
// A powdered wig: rolled over the ears, tied behind with a black ribbon.
const wig = (P, E, o, back, k) => {
  E(k.hair, 11.5, 7.2, 5.8, 4, false, 9); P(k.hair, 5, 8, 2, 2); P(k.hair, 17, 8, 2, 2); P(k.hair, 5, 11, 2, 2); P(k.hair, 17, 11, 2, 2);
  P(k.tone(k.hair, -2), 5, 10, 2, 1, true); P(k.tone(k.hair, -2), 17, 10, 2, 1, true);
  if (back) { P(k.hair, 7, 8, 10, 7); P(INK, 9, 15, 6, 1); P(INK, 11, 14, 2, 3); P(k.hair, 11, 17, 2, 4); }
};
const cravat = (P, E, o, back) => { if (!back) { P('#ffffff', 10, 16, 4, 2, true); P('#ffffff', 11, 18, 2, 2, true); P('#c9c4d8', 11, 17, 1, 3, true); } };
// Two rows of brass buttons and a high red collar.
const uniform = (P, E, o, back) => {
  P('#c8262c', 9, 16, 6, 1, true);
  if (!back) [18, 20, 22].forEach(y => { P('#e8b84a', 9, y, 1, 1, true); P('#e8b84a', 14, y, 1, 1, true); });
};
// Bismarck's heavy moustache, drooping past the mouth.
const walrus = P => { P('#8a8494', 9, 13, 6, 1, true); P('#b4aebc', 10, 13, 2, 1, true); P('#6e6878', 8, 14, 2, 1, true); P('#6e6878', 14, 14, 2, 1, true); };
function sideburns() {
  return (P, E, o, back, k) => { E(k.hair, 11.5, 7.5, 6, 4.6, false, 9); P(k.hair, 6, 10, 2, 5); P(k.hair, 16, 10, 2, 5); };
}

// Things in the hand (left hand at x 0..4, right hand at x 19..23).
const paper = P => { P('#f4f1e8', 0, 18, 4, 7); P('#22202e', 1, 19, 2, 1, true); P('#7a7a7a', 1, 21, 2, 1, true); P('#7a7a7a', 1, 23, 2, 1, true); };
const basket = (P, E) => { P('#a8845a', 0, 21, 5, 4); P('#7a5a3a', 0, 21, 5, 1, true); E('#b08a52', 1.5, 20, 2, 1.5); };
const bouquet = (P, E) => { P('#3f7a3a', 21, 17, 1, 7); E('#f08fb0', 20, 15, 1.6, 1.6); E('#ffd75e', 22.5, 16, 1.5, 1.5); E('#f4f1e8', 21, 13, 1.4, 1.4); };
const cane = P => { P(INK, 21, 12, 1, 17); P('#e8b84a', 20, 11, 3, 1, true); };
const shuttle = P => { P(WOOD, 0, 21, 5, 2); P('#f4f1e8', 1, 21, 3, 1, true); };
const shovel = P => { P(WOOD, 21, 8, 1, 16); P('#8a94a0', 20, 4, 3, 4); };
const spanner = P => { P('#8a94a0', 21, 12, 1, 12); P('#8a94a0', 20, 10, 3, 2); P('#c9ccd6', 21, 10, 1, 1, true); };
const flagOn = col => P => { P(WOOD, 21, 4, 1, 22); P(col, 22, 4, 4, 4); };
const palette = (P, E) => { E('#a8845a', 1.5, 22, 2.5, 2); P(RED, 0, 21, 1, 1, true); P('#2f5fa8', 2, 22, 1, 1, true); P('#ffd75e', 1, 23, 1, 1, true); };
const ball = (P, E) => { E('#8a5a32', 1.5, 22, 2.4, 2.4); P('#d8c8a8', 1, 21, 1, 1, true); };
const bag = P => { P('#5a3622', 0, 20, 4, 5); P('#e8b84a', 1, 22, 2, 1, true); P('#3a2418', 1, 19, 2, 1); };
const pick = P => { P(WOOD, 21, 8, 1, 18); P('#8a94a0', 18, 8, 7, 1); P('#8a94a0', 18, 9, 1, 2); P('#8a94a0', 24, 9, 1, 2); };

const loaves = P => { P('#d8a050', 20, 12, 3, 13); P('#f0c880', 20, 13, 1, 11, true); P('#8a5a2a', 21, 15, 2, 1, true); P('#8a5a2a', 21, 19, 2, 1, true); };
const banner = P => { P(WOOD, 21, 2, 1, 24); P('#f4f1e8', 18, 2, 7, 6); P('#5a3a7a', 18, 2, 7, 1, true); P('#3f8a4a', 18, 7, 7, 1, true); };
const rifleBloom = (P, E) => { P(WOOD, 21, 9, 2, 17); P('#8a94a0', 21, 5, 1, 6); E('#f4f1e8', 21, 4, 2, 2); P('#f08fb0', 21, 4, 1, 1, true); };

const SUIT = '#2a2a3a', BLUEC = '#2f4a7a';
export const CAST = {
  // Paris, 1789 to 1794
  c17_deputy: { skin: 'fair', tunic: '#22202e', legs: '#e8e0d0', hat: bicorn(), collar: '#f4f1e8', moustache: HAIR, item: 'scroll', boots: '#22202e' },
  c17_pamphlet: { skin: 'fair', tunic: '#5a6a4a', legs: '#4a4458', hat: flatCap('#7a5a3a'), moustache: HAIR, item: paper },
  c17_potato: { skin: 'tan', robe: '#7a5a42', hat: bonnet('#f4f1e8', '#b8312a'), hair: HAIR, sash: '#e8e0d0', item: basket },
  c17_weaver: { skin: 'fair', robe: '#4f6f80', hat: bonnet('#e8e0d0', '#5a6a4a'), hair: '#5a3a22', sash: '#e8e0d0', item: shuttle },
  c17_guard: { skin: 'fair', tunic: '#2f4a7a', legs: '#f1ece0', hat: bicorn('#22202e', '#f4f1e8'), collar: RED, moustache: HAIR, item: 'musket', boots: '#22202e' },
  c17_peasant: { skin: 'tan', tunic: '#8a7a52', legs: '#5a4630', hat: slouch('#6a5a3a'), beard: '#5a3a22', item: 'staff' },
  c17_artisan: { skin: 'fair', tunic: '#7a3a2e', legs: '#4a5a7a', hat: 'cap', hatCol: RED, moustache: HAIR, sash: '#e8e0d0', item: 'hammer' },
  c17_robespierre: { skin: 'pale', tunic: '#2f7a52', legs: '#e8dcc0', hat: wig, hair: '#c4c0cc', vest: '#e8dcc0', wear: cravat, glasses: '#3f7a5a', item: 'scroll', boots: '#22202e' },
  c17_soldier: { skin: 'fair', tunic: '#2f4a7a', legs: '#f1ece0', hat: bicorn(), collar: RED, sash: '#f4f1e8', item: 'musket', boots: '#22202e' },
  c17_american: { skin: 'fair', tunic: '#5a3a2a', legs: '#c9b48a', hat: bicorn('#3a2a22', '#f4f1e8'), collar: '#f4f1e8', hair: GREYH, item: 'book', boots: '#22202e' },
  // the mill town, 1830s
  c17_owner: { skin: 'fair', tunic: SUIT, legs: '#4a4458', hat: topHat(), collar: '#f4f1e8', vest: '#7a2f3a', beard: HAIR, item: cane, boots: '#22202e' },
  c17_coalman: { skin: 'tan', tunic: '#3a3440', legs: '#2a2a3a', hat: flatCap('#2a2a3a'), beard: '#22202e', item: shovel },
  c17_engineer: { skin: 'fair', tunic: '#5a6a7a', legs: '#3a3a52', hat: flatCap('#4a4a56'), moustache: '#a8784a', sash: '#3a2a22', item: spanner },
  c17_foreman: { skin: 'tan', tunic: '#6e342c', legs: '#3a3a46', hat: peakCap('#3a4446', '#e8b84a'), moustache: '#22202e', sash: '#e8e0d0', item: paper },
  c17_child: { skin: 'pale', tunic: '#8a8a7a', legs: '#5a5a5a', hat: flatCap('#6a5a4a'), hair: FAIRH },
  c17_handweaver: { skin: 'fair', tunic: '#6a5a3a', legs: '#4a4458', hat: sideburns(), hair: GREYH, beard: GREYH, sash: '#e8e0d0', item: shuttle },
  c17_chartist: { skin: 'fair', tunic: '#5a3a2a', legs: '#3a3a52', hat: flatCap('#5a5a4a'), beard: '#5a3a22', item: 'scroll' },
  c17_doctor: { skin: 'pale', tunic: '#22202e', legs: '#2a2a3a', hat: topHat('#22202e', '#3a3a46'), collar: '#f4f1e8', moustache: GREYH, item: bag, boots: '#22202e' },
  c17_railman: { skin: 'tan', tunic: '#3a5a4a', legs: '#3a3a52', hat: peakCap('#2a3a2a', GOLDC), moustache: HAIR, item: flagOn(RED) },
  c17_shearer: { skin: 'tan', tunic: '#4f6f80', legs: '#5a4630', hat: 'cap', hatCol: '#7a5a3a', moustache: '#22202e', sash: RED, item: 'hammer' },
  c17_farmer: { skin: 'tan', tunic: '#7a8a5a', legs: '#5a4630', hat: slouch('#c9a860'), beard: '#a8784a', item: 'staff' },
  // Berlin, the 1880s
  c17_bismarck: { skin: 'fair', tunic: '#2a3a6a', legs: '#2a2a3a', hat: 'balding', hair: '#8a8494', moustache: '#8a8494', wear: uniform, epaulettes: '#e8b84a', item: walrus, boots: '#22202e' },
  c17_liberal: { skin: 'fair', tunic: '#4a4458', legs: '#5a5a6a', hat: topHat('#3a3a46'), collar: '#f4f1e8', beard: '#5a3a22', item: paper, boots: '#22202e' },
  c17_junker: { skin: 'pale', tunic: '#5a2a2e', legs: '#e8e0d0', hat: spikeHelm('#22202e'), moustache: GREYH, collar: '#e8b84a', item: cane, boots: '#22202e' },
  c17_socialist: { skin: 'fair', tunic: '#5a4a3a', legs: '#3a3a52', hat: flatCap('#3a3a46'), beard: '#22202e', beard2: 1, sash: RED, item: flagOn(RED) },
  c17_veteran: { skin: 'fair', tunic: '#6a6a5a', legs: '#4a4458', hat: slouch('#3a3a46'), beard: GREYH, beard2: 1, item: 'staff' },
  c17_italian: { skin: 'tan', tunic: '#22202e', legs: '#3a3a52', hat: topHat(), collar: '#f4f1e8', moustache: '#22202e', sash: '#3f8a4a', item: 'scroll', boots: '#22202e' },
  c17_official: { skin: 'pale', tunic: '#3a4a5a', legs: '#2a2a3a', hat: peakCap('#3a4a5a', '#e8b84a'), collar: '#f4f1e8', moustache: HAIR, item: 'book', boots: '#22202e' },
  c17_steel: { skin: 'tan', tunic: '#7a5a42', legs: '#3a3a46', hat: flatCap('#4a3a2e'), moustache: '#22202e', sash: '#3a2a22', item: 'hammer' },
  // London, 1908
  c17_pankhurst: { skin: 'pale', robe: '#6a3f94', hat: ladyHat('#46286a', '#3f9a5a'), hair: '#7a4a2a', collar: '#f4f1e8', baldric: ['#f4f1e8', '#3f9a5a', '#f4f1e8'], item: paper },
  c17_organizer: { skin: 'fair', robe: '#f1ece0', hat: ladyHat('#2f6a5a', '#5a3a7a'), hair: FAIRH, sash: '#5a3a7a', collar: '#3f8a4a', item: paper },
  c17_teacher: { skin: 'fair', robe: '#3a4a5a', hat: bun(), hair: '#5a3a22', collar: '#f4f1e8', item: 'book' },
  c17_newsie: { skin: 'tan', tunic: '#6a5a4a', legs: '#4a4458', hat: flatCap('#5a5a4a'), hair: '#a8784a', item: paper },
  c17_cyclist: { skin: 'fair', tunic: '#c9a860', legs: '#7a6a4a', hat: flatCap('#8a7a52'), moustache: '#a8784a', collar: '#f4f1e8' },
  c17_footballer: { skin: 'fair', tunic: RED, legs: '#f4f1e8', hat: sideburns(), hair: HAIR, moustache: HAIR, collar: '#f4f1e8', item: ball, boots: '#3a2418' },
  c17_naturalist: { skin: 'pale', tunic: '#5a6a4a', legs: '#5a4630', hat: bowler('#3a2a22'), beard: GREYH, beard2: 1, item: 'book' },
  c17_painter: { skin: 'fair', tunic: '#4f6f80', legs: '#3a3a52', hat: 'cap', hatCol: '#22202e', beard: '#a8784a', item: palette },
  c17_doctor2: { skin: 'brown', tunic: '#f1ece0', legs: '#2a2a3a', hat: bowler(), collar: '#2f5fa8', moustache: '#22202e', item: bag, boots: '#22202e' },
  c17_clerk: { skin: 'pale', tunic: '#4a4458', legs: '#3a3a46', hat: bowler(), collar: '#ffffff', moustache: HAIR, item: paper, boots: '#22202e' },
  c17_student: { skin: 'fair', tunic: '#3a5a4a', legs: '#4a4458', hat: flatCap('#3a5a4a'), hair: FAIRH, item: 'book' },
  // Sydney, 1901
  c17_speaker: { skin: 'fair', tunic: SUIT, legs: '#3a3a46', hat: topHat(), collar: '#f4f1e8', beard: GREYH, beard2: 1, sash: '#2f5fa8', item: 'scroll', boots: '#22202e' },
  c17_grower: { skin: 'tan', tunic: '#a8845a', legs: '#5a4630', hat: slouch('#8a6a42'), beard: '#a8784a', item: 'staff' },
  c17_digger: { skin: 'tan', tunic: RED, legs: '#4a5a7a', hat: slouch('#5a4a3a'), beard: GREYH, beard2: 1, item: pick },
  c17_customs: { skin: 'pale', tunic: BLUEC, legs: '#2a2a3a', hat: peakCap(BLUEC, '#e8b84a'), collar: '#f4f1e8', moustache: HAIR, item: paper, boots: '#22202e' },
  c17_nzsailor: { skin: 'brown', tunic: '#f1ece0', legs: BLUEC, hat: flatCap(BLUEC), moustache: '#22202e', collar: BLUEC, item: 'staff' },
  c17_canadian: { skin: 'fair', tunic: '#7a2a2e', legs: '#3a3a46', hat: 'fur', beard: '#5a3a22', item: spanner },
  c17_salesman: { skin: 'fair', tunic: '#c9b48a', legs: '#7a6a4a', hat: bowler('#7a5a3a'), collar: '#f4f1e8', moustache: '#a8784a', sash: RED, item: bag, boots: '#3a2418' },
  c17_chinese: { skin: 'pale', robe: '#2f4a6a', hat: 'cap', hatCol: '#22202e', moustache: '#22202e', sash: '#e8b84a', item: 'tray' },
  // the railway station, August 1914
  c17_master: { skin: 'fair', tunic: BLUEC, legs: '#2a2a3a', hat: peakCap(BLUEC, RED), collar: '#e8b84a', moustache: GREYH, item: flagOn('#3f8a4a'), boots: '#22202e' },
  c17_flower: { skin: 'fair', robe: '#7a8a5a', hat: bonnet('#f4f1e8', '#f08fb0'), hair: '#a8784a', sash: '#f4f1e8', item: bouquet },
  c17_diplomat: { skin: 'pale', tunic: '#22202e', legs: '#4a4458', hat: topHat('#22202e', '#8a8a94'), collar: '#ffffff', moustache: GREYH, sash: '#e8b84a', item: bag, boots: '#22202e' },
  c17_newsboy: { skin: 'fair', tunic: '#7a6a4a', legs: '#4a4458', hat: flatCap('#5a4a3a'), hair: '#a8784a', item: paper },
  c17_recruit: { skin: 'fair', tunic: '#6a7a5a', legs: '#5a6a4a', hat: peakCap('#6a7a5a', '#5a6a4a'), hair: FAIRH, collar: '#5a6a4a', item: 'musket', boots: '#3a2418' },
  c17_stoker: { skin: 'tan', tunic: BLUEC, legs: BLUEC, hat: flatCap('#f1ece0'), moustache: HAIR, collar: '#f4f1e8', item: shovel },
  c17_serb: { skin: 'tan', tunic: '#5a4a3a', legs: '#3a3a46', hat: 'cap', hatCol: '#22202e', moustache: '#22202e', item: 'book' },
  c17_maker: { skin: 'pale', tunic: '#3a3a46', legs: '#2a2a3a', hat: topHat(), collar: '#f4f1e8', vest: '#e8b84a', beard: '#5a3a22', item: cane, boots: '#22202e' },
  c17_oldman: { skin: 'pale', tunic: '#5a5a6a', legs: '#4a4458', hat: sideburns(), hair: '#e8e4dc', beard: '#e8e4dc', beard2: 1, item: 'staff' },
  // the ghosts inside the echoes (core/echoes.js)
  c17_echo_baker: { skin: 'fair', tunic: '#e8e0d0', legs: '#4a4458', hat: flatCap('#f4f1e8'), hair: '#5a3a22', collar: '#7a5a42', sash: '#7a5a42', item: loaves },
  c17_echo_marcher: { skin: 'pale', robe: '#e8e4dc', hat: ladyHat('#4a4458', '#f4f1e8'), hair: '#5a3a22', sash: '#5a3a7a', collar: '#3f8a4a', item: banner },
  c17_echo_soldier: { skin: 'pale', tunic: '#6a7a5a', legs: '#5a6a4a', hat: peakCap('#6a7a5a', '#4a5a3a'), hair: FAIRH, collar: '#4a5a3a', sash: '#3a2418', item: rifleBloom, boots: '#3a2418' },
};
// Walking figures that match the dialogue faces (sex, age, skin, headwear).
Object.assign(CAST, {
  c17_seamstress: { skin: 'fair', robe: '#5a4a6a', hat: 'longhair', hair: '#3a2418', collar: '#f4f1e8' },
  c17_schoolmaster: { skin: 'fair', tunic: '#2f4a52', legs: '#3a3a44', hat: 'default', hair: '#4a2a1a', collar: '#f4f1e8', item: 'book' },
  c17_colonialsecretary: { ...CAST.c17_official, old: true },
  c17_child: { ...CAST.c17_child, kid: true },
  c17_newsie: { ...CAST.c17_newsie, kid: true },
  c17_newsboy: { ...CAST.c17_newsboy, kid: true }
});

// ---------------------------------------------------------------- minigame backdrops

// A painted place behind each learning game, kept low and dark so the cards
// and words on top of it stay easy to read. Baked once, shown as one image.
const BW = 392, BH = 194;
const BACKDROPS = {
  // Paris at dusk: roofs, chimneys and the towers of the Bastille.
  spot({ R, E, grad, block, frame, w, h }) {
    grad(0, 0, w, h, ['#6a7a6a', '#5a6a5e', '#3a4640']);
    block('#5a3a2a', 96, 14, 200, 76); R('#26382e', 100, 18, 192, 68); R('#2e4438', 100, 18, 192, 2);
    for (const [x, y, ww] of [[112, 30, 70], [112, 42, 120], [112, 54, 96], [200, 30, 60], [112, 66, 50]]) R('#e8e8e0', x, y, ww, 2, 0.14);
    R('#f1ece0', 150, 88, 14, 3); R('#8ab0d0', 20, 18, 52, 64, 0.8); R('#2a2a3a', 44, 18, 3, 64); R('#2a2a3a', 20, 48, 52, 3); block('#5a3a2a', 16, 14, 60, 4);
    block('#c9b48a', 316, 22, 56, 44); E('#8aa86a', 338, 42, 14, 10); E('#a8a05a', 356, 48, 8, 9); R('#5a3a2a', 314, 20, 60, 3);
    R('#3a2c22', 0, 110, w, 84); for (let x = 0; x < w; x += 30) R('#4a382c', x, 110, 1, 84);
    for (let r = 0; r < 2; r++) for (let x = 20 + r * 18; x < w - 40; x += 72) { const y = 124 + r * 30; block('#7a5232', x, y, 46, 8); R('#5a3a22', x + 4, y + 8, 3, 20); R('#5a3a22', x + 39, y + 8, 3, 20); R('#f1ece0', x + 8, y - 2, 12, 3); R('#22202e', x + 30, y - 3, 3, 4); }
    R('#120a18', 0, 0, w, h, 0.62); frame();
  },
  // The station hall: tall arched windows, a great clock, a board of trains.
  sort({ R, E, grad, block, frame, w, h }) {
    grad(0, 0, w, h, ['#5a4a42', '#6a5648', '#3a2e2c']);
    for (let x = 16; x < w; x += 76) {
      E('#8ab0d0', x + 22, 40, 22, 26, 0.8); R('#8ab0d0', x, 40, 44, 70, 0.8); R('#3a3a46', x + 21, 14, 2, 96); R('#3a3a46', x, 60, 44, 2); R('#3a3a46', x, 84, 44, 2);
      for (let j = 0; j < 70; j += 3) R('#fff2b0', x + 46 + j * 0.4, 112 + j, 34, 2, 0.04);
    }
    E('#e8b84a', 196, 30, 20, 20); E('#f4f1e8', 196, 30, 17, 17); R('#22202e', 195, 16, 2, 15); R('#22202e', 196, 29, 10, 2);
    block('#22202e', 130, 62, 132, 42); for (let j = 0; j < 4; j++) { R('#ffcf7a', 138, 70 + j * 8, 40 + j * 9, 2, 0.18); R('#ffcf7a', 226, 70 + j * 8, 26, 2, 0.18); }
    R('#2a2220', 0, 140, w, 54); for (let x = 0; x < w; x += 28) R('#3a302c', x + ((x / 28) % 2 ? 0 : 14), 140, 1, 54); R('#3a302c', 0, 158, w, 1); R('#3a302c', 0, 176, w, 1);
    for (const x of [40, 110, 280, 350]) { block('#5a3a2a', x - 10, 128, 26, 6); R('#3a241e', x - 8, 134, 3, 10); R('#3a241e', x + 11, 134, 3, 10); }
    R('#120a18', 0, 0, w, h, 0.64); frame();
  },
};

// Put the backdrop for one minigame into its panel. Returns the image, or null.
export function gameBackdrop(S, root, kind) {
  const paint = BACKDROPS[kind];
  if (!paint) return null;
  const key = bake(S, 'c17_bg_' + kind, BW, BH, paint);
  const img = S.add.image(44, 46, key).setOrigin(0);
  root.add(img);
  return img;
}

export function paintArt(scene) {
  paintShared(scene);
  paintParis(scene);
  paintMill(scene);
  paintBerlin(scene);
  paintLondon(scene);
  paintSydney(scene);
  paintStation(scene);
  paintSmall(scene);
  paintBoss(scene);
  paintAtmos(scene);
  paintPeople(scene, CAST);
}

// ---------------------------------------------------------------- the world
// A smog-choked city where everything is far bigger than you: deep shadow, a
// few warm lights, and the rest of the city standing grey in layers far off.

const noise = (x, y, s = 0) => hash(x | 0, y | 0, s);

// the ground of each place: base colour, road colour, plaza colour
const FLOORS = {
  paris:   { '.': '#3f4438', ',': '#57505a', ':': '#4a3f3c', _: '#6a5f66', wall: PAL.brick },
  mill:    { '.': '#33332f', ',': '#3d4250', ':': '#2b2529', _: '#4a4650', wall: PAL.brick },
  berlin:  { '.': '#353f3a', ',': '#55555f', ':': '#4a4448', _: '#6b6a72', wall: '#34463a' },
  london:  { '.': '#343a36', ',': '#474c5a', ':': '#2a2c36', _: '#5c5e6c', wall: '#77727c' },
  sydney:  { '.': '#57503f', ',': '#76594a', ':': '#8c7458', _: '#7d6a5e', wall: '#8a6a50' },
  station: { '.': '#333430', ',': '#48444c', ':': '#3a3236', _: '#59545c', a: '#66606a', wall: '#4a4650' },
};

// Paint a whole area's ground and walls. frame 1 is the same with the water moved on.
export function paintGround(scene, key, rows, id, frame) {
  if (scene.textures.exists(key)) return;
  const W = rows[0].length * 16, H = rows.length * 16;
  const t = scene.textures.createCanvas(key, W, H), c = t.getContext();
  const R = (col, x, y, w = 1, h = 1, a = 1) => { c.globalAlpha = a; c.fillStyle = col; c.fillRect(x, y, w, h); c.globalAlpha = 1; };
  const F = FLOORS[id] || FLOORS.paris;
  const at = (x, y) => (rows[y] && rows[y][x]) || 'E';
  const walk = ch => '.,:_va s'.includes(ch) && ch !== ' ';
  // under a picture's footprint lies whatever ground is nearest below or beside it
  const under = (x, y) => {
    for (let d = 1; d < 9; d++) for (const [dx, dy] of [[-d, 0], [d, 0], [0, d]]) { const ch = at(x + dx, y + dy); if ('.,:_a~z'.includes(ch)) return ch; }
    return '_';
  };

  // The second picture only differs in the water: start from the first one and paint just those tiles.
  const first = frame && key.endsWith('_b') && scene.textures.exists(key.slice(0, -2)) ? scene.textures.get(key.slice(0, -2)).getSourceImage() : null;
  const wet = new Set();
  if (first) {
    c.drawImage(first, 0, 0);
    c.save(); c.beginPath();
    rows.forEach((row, ty) => {
      for (let tx = 0; tx < row.length; tx++) if (ty >= 6 && ('X*@Gpx'.includes(row[tx]) ? under(tx, ty) : row[tx]) === '~') {
        c.rect(tx * 16, ty * 16, 16, 16);
        for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) wet.add((ty + j) * 1000 + tx + i);     // the tiles around it may reach over the edge
      }
    });
    c.clip();
  }

  const cobbles = (x0, y0, base, tx, ty) => {
    R(sh(base, -1.2), x0, y0, 16, 16);
    for (let j = 0; j < 3; j++) for (let i = -1; i < 3; i++) {
      const px = x0 + i * 6 + (j % 2) * 3, py = y0 + j * 5 + 1, n = noise(tx * 5 + i, ty * 5 + j);
      const a = Math.max(px, x0), b = Math.min(px + 5, x0 + 16);
      if (b <= a) continue;
      R(sh(base, (n - 0.5) * 0.9), a, py, b - a, 4);
      R(sh(base, 0.8), a, py, b - a, 1, 0.6);
    }
  };
  const slabs = (x0, y0, base, tx, ty) => {
    R(sh(base, (noise(tx >> 1, ty >> 1, 3) - 0.5) * 0.7), x0, y0, 16, 16);
    if (!(ty % 2)) R(sh(base, -1.1), x0, y0, 16, 1);
    if (!((tx + (ty >> 1)) % 2)) R(sh(base, -1.1), x0, y0, 1, 16);
    R(sh(base, 0.6), x0 + 1, y0 + 1, 14, 1, 0.4);
  };
  const dirt = (x0, y0, base, tx, ty) => {
    R(base, x0, y0, 16, 16);
    for (let i = 0; i < 16; i++) {
      const x = noise(tx, ty, i) * 15, y = noise(tx, ty, i + 40) * 15;
      R(sh(base, i % 2 ? 0.7 : -0.9), x0 + (x | 0), y0 + (y | 0), i % 5 ? 1 : 2, 1);
    }
  };

  rows.forEach((row, ty) => {
    for (let tx = 0; tx < row.length; tx++) {
      let ch = row[tx];
      const x = tx * 16, y = ty * 16;
      if (ty < 6) continue;   // the sky, painted below
      if (ch === 'X' || ch === '*' || ch === '@' || ch === 'G' || ch === 'p' || ch === 'x') ch = under(tx, ty);
      if (first && !wet.has(ty * 1000 + tx)) continue;
      if (ch === '~') {
        R('#1c2630', x, y, 16, 16);
        if (noise(tx >> 1, ty >> 1, 7) > 0.5) R('#212d38', x, y, 16, 16);
        for (let i = 0; i < 3; i++) R('#4a6068', x + (((noise(tx, ty, i) * 12) | 0) + frame * 3) % 12, y + 3 + i * 5, 4, 1);
        if (noise(tx, ty, 9) > 0.72) for (let j = 0; j < 4; j++) R(LIGHT, x + 5 + ((j + frame) % 2) * 2, y + 3 + j * 3, 4 - j % 2, 1, 0.55 - j * 0.1);
        if (at(tx, ty - 1) !== '~') { R(sh(F.wall, -0.6), x, y, 16, 6); for (let i = 0; i < 16; i += 8) R(sh(F.wall, -1.4), x + i, y, 1, 6); R(SHADE, x, y + 6, 16, 4, 0.6); }
      } else if (ch === 'H') {   // the face of a raised terrace
        R(F.wall, x, y, 16, 16);
        for (let j = 0; j < 4; j++) { R(sh(F.wall, -1), x, y + j * 4 + 3, 16, 1); R(sh(F.wall, -1), x + ((j % 2) * 4 + 3), y + j * 4, 1, 4); R(sh(F.wall, (noise(tx, ty * 4 + j) - 0.5)), x + ((j % 2) * 4 + 4), y + j * 4, 7, 3); }
        if (at(tx, ty - 1) !== 'H') { R(sh(F.wall, 1.4), x, y, 16, 3); R(sh(F.wall, -1.4), x, y + 3, 16, 2); }
      } else if (ch === 's') {
        R('#57525c', x, y, 16, 16);
        for (let j = 0; j < 16; j += 4) { R('#8a8490', x, y + j, 16, 2); R('#2a2630', x, y + j + 3, 16, 1); }
        if (at(tx - 1, ty) !== 's') R('#231f29', x, y, 2, 16);
        if (at(tx + 1, ty) !== 's') R('#231f29', x + 14, y, 2, 16);
      } else if (ch === 'v') {
        R('#3a302c', x, y, 16, 16);
        for (let i = 0; i < 16; i += 4) { R('#5c4a3c', x + i, y, 3, 16); R('#776050', x + i, y, 1, 16); }
        const rail = (a, b, w, h) => { R('#1b1820', a, b, w, h); R(PAL.iron, a, b, w, 1); };
        if (at(tx, ty - 1) === '~') rail(x, y, 16, 3);
        if (at(tx, ty + 1) === '~') rail(x, y + 13, 16, 3);
        if (at(tx - 1, ty) === '~' || at(tx - 1, ty) === 'z') rail(x, y, 2, 16);
        if (at(tx + 1, ty) === '~' || at(tx + 1, ty) === 'z') rail(x + 14, y, 2, 16);
      } else if (ch === 'z') {   // gravel, sleepers and two rails
        dirt(x, y, '#2e282c', tx, ty);
        for (let i = 1; i < 16; i += 7) R('#4a382e', x + i, y, 4, 16);
        if (at(tx, ty - 1) !== 'z') { R('#8a8e9a', x, y + 7, 16, 2); R('#c8ccd4', x, y + 7, 16, 1); R(SHADE, x, y, 16, 4, 0.55); }
        if (at(tx, ty + 1) !== 'z') { R('#8a8e9a', x, y + 7, 16, 2); R('#c8ccd4', x, y + 7, 16, 1); }
      } else if (ch === 'E') {
        const base = F.wall;
        R(sh(base, -1), x, y, 16, 16);
        if (id === 'berlin') for (let i = 0; i < 30; i++) R(i % 3 ? sh(base, 0.3) : sh(base, -1.4), x + ((noise(tx, ty, i) * 14) | 0), y + ((noise(tx, ty, i + 31) * 14) | 0), 2, 2);
        else for (let j = 0; j < 4; j++) for (let i = -1; i < 2; i++) { const a = Math.max(x, x + i * 9 + (j % 2) * 4), b = Math.min(x + 16, x + i * 9 + (j % 2) * 4 + 8); if (b > a) R(sh(base, (noise(tx + i, ty * 4 + j) - 0.6) * 1.2), a, y + j * 4, b - a, 3); }
        R(sh(base, 0.9), x, y, 16, 2);
        if (at(tx, ty + 1) !== 'E') R('#120a18', x, y + 14, 16, 2);
      } else {
        const base = F[ch] || F._;
        if (ch === '.') dirt(x, y, base, tx, ty);
        else if (ch === '_' || ch === 'a') slabs(x, y, base, tx, ty);
        else if (ch === ':') dirt(x, y, base, tx, ty);
        else cobbles(x, y, base, tx, ty);
        if (ch === 'a' && at(tx, ty + 1) === 'z') { R('#e8dcc0', x, y + 11, 16, 2); R(sh(base, -1.6), x, y + 13, 16, 3); }
      }
    }
  });

  // wear and litter
  const floor = (x, y) => walk(at(x >> 4, y >> 4)) && at(x >> 4, y >> 4) !== 's' && y >= 96;
  for (let i = 0; i < 420; i++) {
    const x = (noise(i, 1, 11) * W) | 0, y = (noise(i, 2, 11) * H) | 0;
    if (!floor(x, y) || !floor(x + 10, y + 4)) continue;
    const k = i % 6;
    if (k === 0) { R('#141019', x, y, 9, 3, 0.3); R('#141019', x + 2, y - 1, 5, 5, 0.22); }              // soot stain
    else if (k === 1) { R('#1b1820', x, y, 6, 1); R('#1b1820', x + 5, y + 1, 4, 1); R('#1b1820', x + 8, y + 2, 1, 3); }   // crack
    else if (k === 2) { R('#d8d0c0', x, y, 4, 3, 0.75); R('#6a6470', x + 1, y + 1, 2, 1, 0.8); }          // paper
    else if (k === 3 && (id === 'mill' || id === 'london' || id === 'paris')) {                          // puddle holding the gaslight
      R('#222c3c', x, y, 11, 3, 0.85); R('#222c3c', x + 2, y - 1, 7, 5, 0.85); R(LIGHT, x + 3, y, 3, 1, 0.8); R('#ffe0a8', x + 4, y + 1, 1, 1);
    } else if (k === 4) { R('#8a5a2a', x, y, 2, 1); R('#6a3a22', x + 4, y + 3, 2, 1); }                    // dead leaves
    else { R('#2a2730', x, y, 7, 5, 0.6); for (let j = 0; j < 7; j += 2) R('#77727c', x + j, y + 1, 1, 3, 0.5); }          // drain
  }

  // shadows: everything that stands up throws one down and to the right
  rows.forEach((row, ty) => {
    for (let tx = 0; tx < row.length; tx++) {
      if (ty < 6 || !walk(row[tx]) && !'~z*@Gpx'.includes(row[tx])) continue;
      const x = tx * 16, y = ty * 16, tall = ch => ch === 'X' || ch === 'E' || ch === 'H';
      if (tall(at(tx, ty - 1))) { R(SHADE, x, y, 16, 6, 0.42); R(SHADE, x, y + 6, 16, 5, 0.2); }
      if (tall(at(tx - 1, ty))) { R(SHADE, x, y, 6, 16, 0.38); R(SHADE, x + 6, y, 5, 16, 0.18); }
    }
  });

  // the sky band: smog over the roofs, lighter toward the horizon
  const sky = ['#2c2a36', '#3a3744', '#4a4652', '#5e5964', '#757079', '#8d8588', '#a29890', '#b0a090'];
  sky.forEach((col, i) => R(col, 0, i * 12, W, 12));
  for (let i = 0; i < 900; i++) R(sky[(i % 6) + 1], (noise(i, 3) * W) | 0, (noise(i, 4) * 96) | 0, 6 + (i % 5) * 3, 2, 0.5);
  R('#120a18', 0, 94, W, 2);
  if (first) c.restore();
  t.refresh();
}

// Big machines and doors, far skylines, light, fog and hanging iron.
export function paintAtmos(scene) {
  const T = (key, w, h, fn, o) => tex(scene, key, w, h, fn, o);
  // three layers of city: pale and far, then darker and nearer
  [['#7f7880', 58, 0.0], ['#5a5462', 46, 0.04], ['#322e3c', 30, 0.1]].forEach(([col, tall, lights], n) => {
    T('c17_sky' + n, 704, 96, ({ R }) => {
      let x = 0, i = 0;
      while (x < 704) {
        const w = 14 + ((noise(i, n, 21) * 34) | 0), h = 14 + ((noise(i, n, 22) * tall) | 0), top = 96 - h;
        R(col, x, top, w, h);
        R(sh(col, 0.5), x, top, 1, h);
        const k = (noise(i, n, 23) * 5) | 0;
        if (k === 0) { R(col, x + (w >> 1) - 2, top - 22, 5, 22); for (let p = 0; p < 6; p++) R(col, x + (w >> 1) + p * 4, top - 24 - p * 2, 7, 4); }  // chimney and smoke
        else if (k === 1) for (let p = 0; p < w / 2; p++) R(col, x + p, top - p, w - p * 2, 1);                       // gable
        else if (k === 2 && n < 2) { R(col, x + (w >> 1) - 5, top - 10, 11, 10); R(col, x + (w >> 1) - 3, top - 14, 7, 4); R(col, x + (w >> 1), top - 24, 1, 10); }  // dome
        else if (k === 3) { R(col, x + 3, top - 7, 3, 7); R(col, x + w - 7, top - 5, 3, 5); }
        for (let wy = top + 4; wy < 92; wy += 7) for (let wx = x + 3; wx < x + w - 3; wx += 6) if (noise(wx, wy, 24) < lights) R(n === 2 ? LIGHT : '#c8a880', wx, wy, 2, 3);
        x += w + ((noise(i, n, 25) * 6) | 0) - 2; i++;
      }
    }, { noLine: true });
  });
  // a gear taller than three people
  T('c17_bigwheel', 96, 96, ({ R, E }) => {
    const cog = (cx, cy, col) => {
      for (let a = 0; a < 16; a++) { const x = cx + Math.cos(a * Math.PI / 8) * 43, y = cy + Math.sin(a * Math.PI / 8) * 43; E(col, x, y, 5, 5); }
      E(col, cx, cy, 42, 42);
    };
    cog(48, 48, PAL.iron);
    E(sh(PAL.iron, 1.2), 46, 46, 37, 37); E(PAL.iron, 48, 48, 36, 36); E('#1b1820', 48, 48, 30, 30);
    for (let a = 0; a < 6; a++) for (let d = 6; d < 32; d += 2) E(sh(PAL.iron, a < 3 ? -0.4 : 0.5), 48 + Math.cos(a * Math.PI / 3) * d, 48 + Math.sin(a * Math.PI / 3) * d, 4, 4);
    E(sh(PAL.iron, 0.8), 48, 48, 11, 11); E('#1b1820', 48, 48, 4, 4);
    for (let a = 0; a < 8; a++) R(sh(PAL.iron, 2), 48 + Math.cos(a * Math.PI / 4) * 39, 48 + Math.sin(a * Math.PI / 4) * 39, 2, 2);
  });
  // a chimney that runs off the top of the screen
  T('c17_bigstack', 48, 224, ({ R, E, cast }) => {
    E(SHADE, 30, 218, 20, 5, 0.45);
    for (let y = 8; y < 218; y++) { const half = 10 + ((y / 218) * 8 | 0); R(PAL.brick, 24 - half, y, half * 2, 1); R(sh(PAL.brick, 0.8), 24 - half, y, 4, 1); R(sh(PAL.brick, -1.3), 24 + half - 9, y, 9, 1); }
    for (let y = 12; y < 216; y += 5) for (let x = 8; x < 40; x += 9) R(sh(PAL.brick, -1.6), x + (y % 2) * 4, y, 1, 4);
    for (const y of [8, 70, 140, 206]) { R('#1b1820', 6, y, 36, 6); R(PAL.iron, 6, y, 36, 2); }
  });
  // an iron door made for giants, one warm crack of light under it
  T('c17_bigdoor', 80, 128, ({ R, E }) => {
    E(SHADE, 44, 123, 40, 5, 0.45);
    R('#4a4448', 2, 16, 76, 108); E('#4a4448', 40, 18, 38, 17);
    R('#1b1820', 10, 20, 60, 104); E('#1b1820', 40, 22, 30, 13);
    for (let x = 12; x < 68; x += 9) { R(PAL.iron, x, 26, 7, 96); R(sh(PAL.iron, 0.8), x, 26, 1, 96); R(sh(PAL.iron, -1), x + 6, 26, 1, 96); }
    for (const y of [34, 70, 104]) { R('#231c24', 10, y, 60, 6); for (let x = 14; x < 68; x += 8) R('#8a8e8a', x, y + 2, 2, 2); }
    E('#b9a88a', 46, 82, 5, 5); E(PAL.iron, 46, 82, 3, 3);
    R(LIGHT, 12, 121, 56, 2); R('#ffe0a8', 30, 121, 20, 1);
  });
  // a pillar of steam pipes
  T('c17_bigpipe', 48, 160, ({ R, E }) => {
    E(SHADE, 30, 154, 22, 5, 0.45);
    const pipe = (x, w, y) => { R(PAL.iron, x, y, w, 154 - y); R(sh(PAL.iron, 1.2), x + 2, y, 2, 154 - y); R(sh(PAL.iron, -1.2), x + w - 4, y, 4, 154 - y); for (let j = y + 6; j < 150; j += 34) { R('#1b1820', x - 3, j, w + 6, 7); R(sh(PAL.iron, 0.6), x - 3, j, w + 6, 2); } };
    pipe(8, 18, 8); pipe(30, 11, 40);
    E('#b9a88a', 17, 96, 8, 8); E('#e8e0d0', 17, 96, 6, 6); R('#8e3b2c', 17, 91, 1, 6); R('#1b1820', 17, 96, 4, 1);
  });
  // a column as high as the sky
  T('c17_bigcolumn', 64, 208, ({ R, E, block }) => {
    E(SHADE, 40, 202, 30, 6, 0.4);
    block('#77727c', 6, 186, 52, 16); block('#8a848e', 12, 170, 40, 16);
    for (let y = 40; y < 170; y++) { R('#9a949c', 23, y, 18, 1); R('#c4bec4', 25, y, 3, 1); R('#6a6470', 36, y, 5, 1); }
    for (let y = 52; y < 170; y += 18) R('#6a6470', 23, y, 18, 1);
    block('#8a848e', 17, 30, 30, 10);
    R('#3a3e46', 28, 8, 8, 22); E('#3a3e46', 32, 7, 5, 5); R('#3a3e46', 24, 14, 16, 4);
  });
  T('c17_glow', 96, 96, ({ E }) => { for (let r = 46; r > 4; r -= 4) E(r > 24 ? '#c86a2a' : LIGHT, 48, 48, r, r, 0.035 + (46 - r) * 0.0008); }, { noLine: true });
  T('c17_fog', 256, 80, ({ E }) => { for (let i = 0; i < 46; i++) E('#a8a2a6', 30 + noise(i, 1, 31) * 196, 24 + noise(i, 2, 31) * 32, 10 + noise(i, 3, 31) * 22, 5 + noise(i, 4, 31) * 12, 0.07); }, { noLine: true });
  T('c17_puff', 24, 24, ({ E }) => { E('#6a6470', 12, 12, 10, 9, 0.55); E('#8a848e', 10, 10, 6, 5, 0.5); }, { noLine: true });
  T('c17_overpipe', 192, 26, ({ R }) => {
    R('#17131d', 0, 6, 192, 11); R('#3a4446', 0, 7, 192, 2); R('#0e0a14', 0, 15, 192, 2);
    for (let x = 4; x < 192; x += 46) { R('#0e0a14', x, 3, 8, 17); R('#3a4446', x, 3, 8, 2); }
  }, { noLine: true });
}

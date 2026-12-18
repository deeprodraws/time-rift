// Chapter 10 art: every building, ship, prop and person in The World Economy,
// painted in code at boot (no image files to load).
//
// Light comes from the top left. Every building casts a soft shadow to its
// lower right, has a lit roof slope and a dark one, a shadow band under the
// eaves and some texture (tiles, planks, stone, plaster). A dark outline goes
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


// ---------------------------------------------------------------- Iberian buildings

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

function paintIberia(scene) {
  const T = (key, w, h, fn, o) => tex(scene, key, w, h, fn, o);

  // Prince Henry's house: whitewashed, a tiled roof, a tower and a band of blue tiles.
  T('c10_henryhouse', 150, 100, p => {
    const { R, A, cast, wall, door, steps } = p;
    cast(8, 96, 136, 6);
    wall(PLASTER, 6, 52, 108, 44, 4);
    azulejo(p, 7, 84, 106);
    for (const x of [16, 40, 76, 98]) shutters(p, x, 62);
    archHole(p, 54, 64, 14, 20, '#3a2418');
    p.planks('#6b3a22', 55, 70, 12, 14); R('#e8b84a', 61, 77, 1, 1);
    steps(STONE, 54, 92, 14, 2);
    clayRoof(p, TERRA, 2, 36, 116, 16);
    // the tower
    wall(PLASTER, 116, 26, 28, 70, 3);
    stoneWall(p, '#cfc3ac', 116, 26, 28, 6);
    for (let i = 116; i < 144; i += 5) R('#cfc3ac', i, 21, 3, 5);
    shutters(p, 126, 40); archHole(p, 126, 64, 8, 14);
    A('#1a0c2a', 0.2, 136, 26, 8, 70);
    azulejo(p, 117, 84, 26);
  });

  // The chartmaker's: a narrow house with a painted sign of a map.
  T('c10_charthouse', 118, 84, p => {
    const { R, A, cast, wall, door } = p;
    cast(6, 80, 106, 5);
    wall('#e8d8b8', 6, 38, 106, 42, 4);
    shutters(p, 16, 48, '#7a2f3a'); shutters(p, 92, 48, '#7a2f3a');
    archHole(p, 50, 52, 16, 28); door(52, 58, 12, 22, '#6b3a22');
    clayRoof(p, '#c4643e', 2, 22, 114, 15);
    // the sign: a little map with a compass rose
    R(TIMBER, 72, 50, 14, 1); R('#f4ead0', 74, 52, 12, 10); R('#3f86b5', 75, 53, 10, 8); R('#c9a860', 76, 55, 4, 5); R('#c9a860', 81, 54, 3, 3);
    R('#b8312a', 80, 57, 1, 1); R('#2a1c18', 79, 57, 3, 1); R('#2a1c18', 80, 56, 1, 3);
    azulejo(p, 7, 74, 104);
  });

  // The gunsmith's forge: stone, a big chimney, the fire glowing inside.
  T('c10_forge', 118, 88, p => {
    const { R, A, E, cast } = p;
    cast(6, 84, 106, 5);
    stoneWall(p, '#9a8e80', 8, 42, 100, 42);
    p.A('#1a0c2a', 0.35, 8, 42, 100, 4);
    archHole(p, 24, 54, 26, 30, '#2a1418');
    E('#ff8a2a', 37, 80, 10, 5, 0.8); E('#ffe08a', 37, 81, 5, 3); A('#ff8a2a', 0.25, 24, 60, 26, 24);
    R('#4a4a58', 31, 76, 12, 3); R('#6a6a78', 31, 76, 12, 1);       // anvil
    R('#4a4a58', 35, 79, 4, 4);
    shutters(p, 70, 56, '#5a4630');
    // two guns waiting outside
    for (const gx of [62, 86]) { R('#3a3a44', gx, 76, 16, 5); R(sh('#3a3a44', 1), gx, 76, 16, 1); R('#1a1420', gx + 15, 77, 2, 3); E(TIMBER, gx + 4, 82, 3, 3); E(TIMBER, gx + 12, 82, 3, 3); E('#2a1c18', gx + 4, 82, 1, 1); E('#2a1c18', gx + 12, 82, 1, 1); }
    clayRoof(p, '#8a5a48', 4, 28, 108, 13);
    stoneWall(p, '#8a7e72', 88, 4, 14, 36);
    A('#c9c0d0', 0.45, 90, 0, 8, 4); A('#c9c0d0', 0.3, 93, 0, 10, 2);
  });

  // The sail loft: a timber barn with sails hung out to dry.
  T('c10_loft', 118, 86, p => {
    const { R, A, cast } = p;
    cast(6, 82, 106, 5);
    p.planks('#8a6040', 8, 40, 102, 42);
    A('#1a0c2a', 0.35, 8, 40, 102, 4);
    R('#2a1c18', 46, 52, 26, 30); R(sh('#2a1c18', 0.6), 46, 52, 1, 30);
    // sails hanging from a beam
    R(TIMBER, 10, 46, 32, 2);
    for (const [sx, sw] of [[12, 12], [27, 13]]) { R(SAIL, sx, 48, sw, 22); R(sh(SAIL, 0.6), sx, 48, 2, 22); R(sh(SAIL, -0.7), sx + sw - 2, 48, 2, 22); for (let j = 52; j < 70; j += 5) R(sh(SAIL, -0.5), sx, j, sw, 1); }
    R(TIMBER, 78, 46, 30, 2);
    for (let i = 0; i < 12; i++) R(SAIL, 82 + i * 1.5, 48 + i * 2, 24 - i * 2, 2);   // a three-cornered sail, folded
    R('#b8312a', 82, 48, 22, 1);
    clayRoof(p, '#a86a48', 4, 25, 110, 14, { top: 0.8 });
  });

  // A caravel at the end of the jetty: round hull, a square sail and a three-cornered one.
  T('c10_caravel', 150, 112, p => {
    const { R, A, E } = p;
    E('#0c2a4a', 76, 106, 64, 5, 0.45);
    // hull: rounded, dark wood with lighter strakes
    for (let j = 0; j < 22; j++) {
      const t = j / 21, inset = Math.round(Math.pow(t, 2.2) * 26);
      const rise = j < 4 ? (4 - j) * 3 : 0;
      const col = j < 3 ? '#a8784a' : j < 14 ? '#7a4f30' : '#5a3622';
      R(col, 14 + inset - rise, 82 + j, 122 - inset * 2 + rise * 2, 1);
      if (j % 4 === 1) R(sh(col, 0.6), 14 + inset, 82 + j, 122 - inset * 2, 1);
    }
    R('#c9a860', 12, 82, 126, 2);
    for (let i = 30; i < 120; i += 14) { R('#1a1010', i, 88, 4, 3); R('#3a3a44', i + 1, 89, 3, 1); }    // gun ports
    R('#7a4f30', 106, 70, 30, 12); R('#a8784a', 106, 70, 30, 2); R(sh('#7a4f30', -1), 132, 72, 4, 10);  // raised stern castle
    R('#7a4f30', 14, 76, 18, 6); R('#a8784a', 14, 76, 18, 1);
    A('#1a0c2a', 0.3, 14, 96, 122, 8);
    // masts
    R('#5a3622', 50, 14, 3, 68); R('#5a3622', 92, 26, 3, 56); R('#5a3622', 118, 40, 2, 32);
    // square sail on the main mast
    for (let j = 0; j < 30; j++) { const b = Math.round(Math.sin(j / 29 * Math.PI) * 4); R(j < 10 ? sh(SAIL, 0.5) : SAIL, 34 - b, 20 + j, 36 + b * 2, 1); }
    R(sh(SAIL, -0.8), 66, 22, 4, 26); R('#b8312a', 47, 28, 10, 2); R('#b8312a', 51, 24, 2, 10);
    R('#5a3622', 30, 19, 44, 2);
    // three-cornered (lateen) sails
    for (let j = 0; j < 34; j++) { const ww = Math.round(j * 0.9); R(j < 12 ? sh(SAIL, 0.4) : SAIL, 94 - Math.round(j * 0.25), 30 + j, ww, 1); }
    for (let j = 0; j < 22; j++) { const ww = Math.round(j * 0.8); R(SAIL, 120 - Math.round(j * 0.2), 44 + j, ww, 1); }
    R('#5a3622', 84, 26, 1, 1); for (let i = 0; i < 40; i++) R('#5a3622', 82 + i * 0.8, 24 + i, 1, 1);
    // rigging
    for (let i = 0; i < 30; i++) { A('#2a1c18', 0.6, 14 + i * 1.2, 76 - i * 2, 1, 1); A('#2a1c18', 0.6, 53 + i * 1.3, 16 + i * 2, 1, 1); }
    R('#e8b84a', 51, 10, 2, 4);
  });

  // cargo
  T('c10_crates', 48, 30, p => {
    const { cast, planks, R } = p;
    cast(4, 28, 40, 3);
    planks('#a07848', 4, 12, 18, 16, false); planks('#8a6440', 22, 14, 20, 14, false); planks('#b08858', 12, 2, 16, 12, false);
    R('#5a3622', 4, 19, 18, 1); R('#5a3622', 22, 20, 20, 1);
  });
  T('c10_barrels', 20, 26, p => {
    const { cast, R, E } = p;
    cast(2, 25, 16, 2);
    E('#8a5a32', 10, 15, 8, 10); R(sh('#8a5a32', 0.7), 3, 8, 3, 14); R(sh('#8a5a32', -1), 15, 8, 3, 14);
    R('#3a3a44', 2, 9, 16, 1); R('#3a3a44', 2, 20, 16, 1); E('#a8784a', 10, 6, 7, 2);
  });
  T('c10_timber', 48, 20, p => {
    const { cast, R, E } = p;
    cast(2, 19, 44, 2);
    for (let r = 0; r < 3; r++) for (let i = 0; i < 4 - r; i++) {
      const x = 4 + r * 5, y = 14 - r * 4;
      R('#a8784a', x, y - 0, 40 - r * 10, 4); R(sh('#a8784a', 0.7), x, y, 40 - r * 10, 1); E('#d8b888', x + 40 - r * 10, y + 2, 2, 2);
    }
  });
  T('c10_anchor', 22, 26, p => {
    const { R, E, cast } = p;
    cast(2, 25, 18, 2);
    R('#4a4a58', 10, 4, 3, 18); R('#6a6a78', 10, 4, 1, 18); E('#4a4a58', 11.5, 4, 3, 3); E('#1a1420', 11.5, 4, 1.2, 1.2);
    R('#4a4a58', 5, 8, 13, 2); R('#4a4a58', 3, 18, 17, 3); R('#4a4a58', 2, 15, 3, 4); R('#4a4a58', 18, 15, 3, 4);
  });
  T('c10_bollard', 14, 16, p => { const { R, E, cast } = p; cast(1, 15, 12, 2); R('#4a4a58', 3, 4, 8, 11); R('#6a6a78', 3, 4, 2, 11); E('#5a5a68', 7, 4, 5, 2); });

  // Hispaniola: Spanish houses with tiled roofs, a storehouse, the royal standard
  T('c10_casa', 82, 62, p => {
    const { cast, wall, R } = p;
    cast(4, 59, 74, 4);
    wall('#f0e2c4', 6, 30, 70, 30, 4);
    shutters(p, 16, 38, '#7a2f3a'); shutters(p, 60, 38, '#7a2f3a');
    archHole(p, 36, 38, 12, 22); p.planks('#6b3a22', 37, 44, 10, 16);
    clayRoof(p, TERRA, 2, 16, 78, 13);
  });
  T('c10_casa2', 82, 62, p => {
    const { cast, wall } = p;
    cast(4, 59, 74, 4);
    wall('#e8cfa8', 6, 30, 70, 30, 4);
    shutters(p, 14, 38, '#2f5a7a'); archHole(p, 48, 38, 12, 22);
    p.planks('#6b3a22', 49, 44, 10, 16);
    clayRoof(p, '#c4643e', 2, 16, 78, 13, { top: 0.6 });
  });
  T('c10_storehouse', 114, 64, p => {
    const { cast, R } = p;
    cast(4, 61, 106, 4);
    stoneWall(p, '#b8a88e', 6, 30, 102, 30);
    p.A('#1a0c2a', 0.3, 6, 30, 102, 4);
    p.door(44, 38, 26, 22, '#6b3a22');
    for (const x of [14, 88]) { R('#2a1c18', x, 38, 10, 6); R('#6b3a22', x, 38, 10, 1); }
    clayRoof(p, '#a8583a', 2, 17, 110, 12, { top: 0.85 });
  });
  T('c10_standard', 18, 48, p => {
    const { R, A, cast } = p;
    cast(5, 47, 8, 2);
    R('#5a3622', 4, 4, 2, 43); R('#e8b84a', 3, 1, 4, 3);
    for (let j = 0; j < 18; j++) { const k = Math.round(Math.sin(j / 3) * 1); R(j % 6 < 3 ? '#b8312a' : '#e8b84a', 6, 5 + j, 11 + k, 1); }
    R(sh('#b8312a', -1), 6, 22, 11, 1); A('#ffffff', 0.25, 6, 5, 3, 17);
  });
  T('c10_hut', 50, 42, p => {
    const { cast, R, thatch } = p;
    cast(4, 40, 42, 3);
    p.planks('#9a7a52', 9, 24, 32, 16);
    R('#2a1c18', 21, 28, 8, 12);
    thatch('#c9a860', 3, 4, 44, 22, { peak: 0.48 });
  });

  // Potosi: adobe houses, the royal assay house, the mine mouth
  T('c10_adobe', 82, 46, p => {
    const { cast, wall, R } = p;
    cast(4, 44, 74, 3);
    wall(ADOBE, 6, 20, 70, 24, 3);
    R('#2a1c18', 34, 26, 12, 18); R('#2a1c18', 14, 26, 7, 6); R('#2a1c18', 58, 26, 7, 6);
    R(sh(ADOBE, -0.8), 6, 19, 70, 2);
    for (let i = 10; i < 74; i += 9) { R('#6b4630', i, 21, 2, 2); }      // roof beams poking out
    clayRoof(p, '#9a5a40', 4, 10, 74, 9, { top: 0.95 });
  });
  T('c10_adobe2', 82, 46, p => {
    const { cast, wall, R } = p;
    cast(4, 44, 74, 3);
    wall('#a8785a', 6, 18, 70, 26, 3);
    R('#2a1c18', 18, 26, 10, 18); R('#2a1c18', 50, 26, 8, 7);
    p.thatch('#b89a5a', 2, 6, 78, 13, { peak: 0.2 });
  });
  T('c10_assay', 118, 74, p => {
    const { cast, R, A, E, wall } = p;
    cast(6, 71, 106, 4);
    stoneWall(p, '#b0a08a', 8, 34, 102, 36);
    A('#1a0c2a', 0.3, 8, 34, 102, 4);
    archHole(p, 50, 42, 18, 28, '#2a1418'); A('#ff8a2a', 0.45, 51, 58, 16, 12); E('#ffe08a', 59, 68, 5, 2);
    for (const x of [18, 88]) { R('#2a1c18', x, 44, 10, 10); R('#e8b84a', x + 4, 44, 1, 10); R('#e8b84a', x, 48, 10, 1); }
    // the crown's scales painted over the door
    R('#e8b84a', 58, 32, 2, 8); R('#e8b84a', 50, 34, 18, 1); E('#e8b84a', 51, 38, 3, 1.5); E('#e8b84a', 67, 38, 3, 1.5);
    clayRoof(p, '#9a5a40', 4, 20, 110, 12, { top: 0.85 });
    stoneWall(p, '#8a7e72', 92, 2, 12, 30); A('#c9c0d0', 0.4, 93, 0, 10, 3);
  });
  T('c10_minegate', 50, 50, p => {
    const { R, A } = p;
    R('#5a3622', 6, 8, 5, 42); R('#5a3622', 39, 8, 5, 42);
    R(sh('#5a3622', 0.7), 6, 8, 1, 42); R(sh('#5a3622', -1), 43, 8, 1, 42);
    R('#6b4630', 2, 4, 46, 6); R(sh('#6b4630', 0.8), 2, 4, 46, 1); R(sh('#6b4630', -1), 2, 9, 46, 1);
    A('#000000', 0.55, 11, 10, 28, 40);
    R('#ff9a3a', 14, 18, 2, 4); R('#ffe08a', 14, 17, 2, 2);
  }, { noLine: false });
  T('c10_orepile', 50, 24, p => {
    const { E, cast } = p;
    cast(4, 22, 42, 3);
    E('#6a6a78', 25, 18, 20, 7); E('#8a8a98', 20, 15, 12, 5); E('#4a4a58', 34, 19, 9, 4);
    for (let i = 0; i < 12; i++) E('#e0e8f0', 8 + hash(i, 2, 4) * 34, 13 + hash(i, 5, 4) * 9, 1, 1);
  });
  T('c10_cart', 26, 24, p => {
    const { R, E, cast } = p;
    cast(2, 23, 22, 2);
    R('#6b4630', 2, 8, 22, 9); R(sh('#6b4630', 0.7), 2, 8, 22, 1); R(sh('#6b4630', -1), 2, 16, 22, 1);
    E('#8a8a98', 13, 8, 9, 3); E('#e0e8f0', 9, 7, 1, 1); E('#e0e8f0', 16, 6, 1, 1);
    E('#3a3a44', 6, 19, 3.5, 3.5); E('#3a3a44', 20, 19, 3.5, 3.5); E('#8a8a98', 6, 19, 1, 1); E('#8a8a98', 20, 19, 1, 1);
  });
  T('c10_beam', 58, 30, p => {
    const { R } = p;
    R('#5a3622', 2, 2, 5, 28); R('#5a3622', 51, 2, 5, 28); R('#6b4630', 0, 0, 58, 5);
    R(sh('#6b4630', 0.8), 0, 0, 58, 1); R(sh('#6b4630', -1), 0, 4, 58, 1);
  });
}

// ---------------------------------------------------------------- Macao

function paintMacao(scene) {
  const T = (key, w, h, fn, o) => tex(scene, key, w, h, fn, o);
  // The Portuguese captain's house on the lease: arcades and a tiled roof.
  T('c10_leasehouse', 150, 98, p => {
    const { cast, wall, R, A } = p;
    cast(6, 95, 138, 5);
    wall('#f0dcc0', 6, 46, 138, 48, 4);
    for (let i = 0; i < 6; i++) archHole(p, 14 + i * 22, 66, 14, 28, '#3a2a30');
    for (let i = 0; i < 6; i++) shutters(p, 18 + i * 22, 52, '#2f6a5a');
    azulejo(p, 7, 62, 136);
    clayRoof(p, TERRA, 2, 30, 146, 15);
    R('#5a3622', 72, 8, 2, 24); R('#f4f1e8', 74, 9, 10, 7); R('#b8312a', 74, 9, 10, 2);
  });
  // The Ming customs hall
  T('c10_customs', 150, 104, p => chineseHall(p, { bays: 5, roof: GREEN_TILE, gold: true, orn: '#e8b84a', bodyH: 26, roofH: 20, inset: 14 }));
  // The porcelain shop, shelves of blue and white
  T('c10_shop', 118, 86, p => {
    const { cast, R, A, wall, roof } = p;
    cast(6, 83, 106, 5);
    wall('#c0463a', 10, 42, 98, 40, 4);
    R('#3a2418', 20, 50, 78, 30);
    for (let s = 0; s < 3; s++) {
      R('#8a5a32', 20, 58 + s * 9, 78, 1);
      for (let i = 0; i < 9; i++) {
        const x = 24 + i * 8, y = 58 + s * 9, k = (i + s) % 3;
        if (k === 0) { R('#f4f1e8', x, y - 6, 5, 6); R(BLUE_TILE, x, y - 4, 5, 1); }
        else if (k === 1) { R('#f4f1e8', x - 1, y - 3, 7, 3); R(BLUE_TILE, x, y - 2, 5, 1); }
        else { R('#f4f1e8', x + 1, y - 7, 3, 7); R('#f4f1e8', x, y - 5, 5, 4); R(BLUE_TILE, x, y - 4, 5, 1); }
      }
    }
    roof(GREY_TILE, 4, 26, 110, 15, { lift: 3 });
    R('#2a1c18', 48, 34, 22, 8); R('#e8b84a', 50, 36, 18, 4);
  });
  T('c10_junk', 114, 60, p => {
    const { R, A, E } = p;
    E('#0c2a4a', 57, 56, 50, 4, 0.45);
    for (let j = 0; j < 14; j++) { const inset = Math.round(Math.pow(j / 13, 2) * 18); R(j < 3 ? '#a8784a' : '#7a4a2a', 10 + inset - (j < 3 ? 6 : 0), 40 + j, 94 - inset * 2 + (j < 3 ? 12 : 0), 1); }
    R('#b8312a', 4, 36, 18, 6); R('#b8312a', 92, 34, 18, 8);
    R('#5a3622', 50, 4, 3, 36); R('#5a3622', 80, 14, 2, 26);
    for (let j = 0; j < 30; j++) R(j % 5 === 0 ? '#5a3622' : '#c87a4a', 34, 6 + j, 34, 1);
    for (let j = 0; j < 20; j++) R(j % 5 === 0 ? '#5a3622' : '#c87a4a', 70, 16 + j, 22, 1);
    A('#1a0c2a', 0.25, 50, 6, 18, 30);
  });
  T('c10_dutchship', 146, 84, p => {
    const { R, A, E } = p;
    E('#0c2a4a', 73, 80, 64, 4, 0.45);
    for (let j = 0; j < 18; j++) { const inset = Math.round(Math.pow(j / 17, 2.2) * 24); R(j < 3 ? '#c9a860' : j < 12 ? '#5a3a2a' : '#3a2418', 10 + inset, 60 + j, 126 - inset * 2, 1); }
    R('#5a3a2a', 112, 46, 26, 14); R('#c9a860', 112, 46, 26, 2);
    for (let i = 28; i < 110; i += 12) R('#1a1010', i, 66, 4, 3);
    for (const [mx, top] of [[44, 6], [84, 2], [124, 26]]) R('#3a2418', mx, top, 3, 58 - top);
    for (const [mx, top, w] of [[44, 10, 34], [84, 6, 40]]) for (let j = 0; j < 36; j++) { const b = Math.round(Math.sin(j / 35 * Math.PI) * 3); R(j < 12 ? sh(SAIL, 0.4) : SAIL, mx - w / 2 - b, top + j, w + b * 2, 1); }
    R('#f4f1e8', 126, 18, 14, 3); R('#b8312a', 126, 15, 14, 3); R('#3f6aa8', 126, 21, 14, 3);
  });
  T('c10_porcelain', 18, 26, p => {
    const { R, E, cast } = p;
    cast(2, 25, 14, 2);
    E('#f4f1e8', 9, 16, 7, 8); R('#f4f1e8', 6, 3, 6, 6); R('#e8e4d8', 5, 2, 8, 2);
    R(BLUE_TILE, 3, 14, 12, 2); E(BLUE_TILE, 9, 19, 2, 2); R(sh(BLUE_TILE, 0.8), 7, 6, 4, 1);
    E('#ffffff', 5, 12, 1, 3);
  });
  T('c10_lantern', 14, 34, p => {
    const { R, E, A, lamp } = p;
    R('#5a3622', 6, 10, 2, 24); R('#3a2418', 3, 32, 8, 2);
    lamp(7, 8, '#d6432e');
  });
}

// ---------------------------------------------------------------- small things

function paintSmall(scene) {
  const S = (key, w, h, fn, o) => tex(scene, key, w, h, fn, o);
  // things you carry to the jetty
  S('c10_hull', 16, 12, ({ R }) => { for (let i = 0; i < 3; i++) { R('#a8784a', 1, 2 + i * 3, 14, 3); R(sh('#a8784a', 0.7), 1, 2 + i * 3, 14, 1); } });
  S('c10_sails', 14, 12, ({ R }) => { R(SAIL, 2, 2, 10, 9); R(sh(SAIL, 0.7), 2, 2, 2, 9); R(sh(SAIL, -0.8), 10, 3, 2, 8); R('#b8312a', 2, 6, 10, 1); R('#8a6a3a', 1, 1, 12, 1); });
  S('c10_compass', 14, 12, ({ R, E }) => { R('#f4ead0', 0, 2, 7, 9); R('#c9a860', 1, 4, 5, 1); R('#c9a860', 1, 7, 4, 1); E('#c08a3a', 10, 6, 3.5, 3.5); E('#f4f1e8', 10, 6, 2.2, 2.2); R('#b8312a', 10, 4, 1, 2); R('#2a2a3a', 10, 6, 1, 2); });
  S('c10_guns', 16, 12, ({ R, E }) => { R('#3a3a44', 1, 3, 13, 4); R('#6a6a78', 1, 3, 13, 1); R('#3a3a44', 3, 7, 12, 3); R('#1a1420', 14, 4, 1, 2); E(TIMBER, 4, 10, 2, 2); E(TIMBER, 11, 10, 2, 2); });
  S('c10_silverbar', 14, 10, ({ R }) => { R('#c8d0dc', 1, 3, 12, 5); R('#f4f8ff', 2, 3, 10, 1); R('#8a94a4', 1, 7, 12, 1); R('#e8b84a', 6, 5, 2, 1); });
  S('c10_ore', 14, 12, ({ R, E }) => {
    E('#1a0c2a', 7, 10, 6, 2, 0.3);
    E('#5a5a68', 7, 7, 6, 4.5); E('#7a7a88', 5, 6, 3, 2);
    for (const [x, y] of [[4, 6], [8, 5], [10, 8], [6, 9]]) { R('#e0e8f0', x, y, 1, 1); R('#ffffff', x, y - 1, 1, 1); }
  });
  // a torch in a wall bracket, and its flame (two frames)
  S('c10_sconce', 10, 20, ({ R }) => { R('#3a3a44', 3, 12, 4, 2); R('#5a3622', 4, 6, 2, 10); R('#2a1c18', 3, 5, 4, 2); });
  [0, 1].forEach(f => S('c10_flame' + f, 8, 10, ({ R, E }) => { E('#ff8a2a', 4, 6, 3, 4 - f); E('#ffe08a', 4, 7, 1.5, 2.5 - f); R('#ffffff', 4, 8 - f, 1, 1); }, { noLine: true }));
  S('c10_torch', 8, 14, ({ R, E }) => { R('#5a3622', 3, 5, 2, 9); E('#ff8a2a', 4, 3, 3, 3.5); E('#ffe08a', 4, 4, 1.5, 2); }, { noLine: true });
  // the goal pointer: a gold arrowhead pointing right (rotated in play)
  S('c10_goal', 13, 11, ({ R }) => {
    R('#ffd75e', 0, 4, 7, 3);
    for (let c = 6; c <= 12; c++) { const h = 12 - c; R('#ffd75e', c, 5 - h, 1, 2 * h + 1); }
    R('#fff2b0', 1, 5, 9, 1);
  });
  // corn rows on Hispaniola (laid on the grass)
  S('c10_corn', 16, 16, ({ R }) => {
    for (let i = 1; i < 16; i += 4) {
      R('#6a5a32', i - 1, 14, 3, 2);
      for (let j = 2; j < 15; j++) R(j < 6 ? '#8ac25a' : '#5a9a3a', i, j, 1, 1);
      R('#3f7a2a', i + 1, 6, 2, 1); R('#3f7a2a', i - 2, 9, 2, 1); R('#3f7a2a', i + 1, 11, 2, 1);
      R('#e8c450', i + 1, 7, 1, 3); R('#f4e08a', i + 1, 7, 1, 1); R('#d8c88a', i, 1, 1, 2);
    }
  }, { noLine: true });
  // sheep, from the side (two frames)
  [0, 1].forEach(f => S('c10_sheep' + (f ? '_w' : ''), 18, 14, ({ R, E }) => {
    E('#1a0c2a', 9, 13, 7, 1.5, 0.25);
    for (const [x, k] of [[4, 0], [6, 1], [11, 1], [13, 0]]) R('#3a3030', x, 9, 1, f === k ? 3 : 4);
    E('#ece6d8', 8.5, 6.5, 6.5, 4); E('#ffffff', 7, 5, 3, 2);
    for (let i = 0; i < 6; i++) R('#d0c8b8', 4 + i * 2, 8 + (i % 2), 1, 1);
    R('#3a3030', 14, 3, 3, 4); R('#3a3030', 13, 3, 1, 2); R('#ffffff', 16, 4, 1, 1);
  }));
  // time shard glow (the game's own 'shard' covers the shards themselves)
  // exchange cargo icons
  const icon = (k, fn) => S('c10_i_' + k, 20, 20, fn);
  icon('corn', ({ R, E }) => { R('#3f7a2a', 6, 4, 2, 13); R('#3f7a2a', 12, 4, 2, 13); E('#e8c450', 10, 9, 3, 7); for (let j = 4; j < 15; j += 2) R('#c49a30', 9, j, 3, 1); R('#f4e08a', 8, 4, 1, 8); });
  icon('sweet', ({ E, R }) => { E('#c0563a', 10, 11, 8, 4); E('#d87a5a', 8, 10, 4, 2); R('#5a8a3a', 2, 9, 2, 2); R('#5a8a3a', 17, 11, 2, 1); });
  icon('potato', ({ E, R }) => { E('#b8945a', 10, 11, 7, 5.5); E('#d0b078', 8, 9, 3, 2); for (const [x, y] of [[7, 12], [12, 9], [13, 13]]) R('#6a5030', x, y, 1, 1); });
  icon('horse', ({ R, E }) => { const b = '#7a4a2a'; R(b, 3, 8, 11, 5); R(b, 12, 4, 3, 6); R(b, 14, 3, 4, 3); R('#2a1c18', 11, 3, 2, 6); for (const x of [4, 6, 11, 13]) R(sh(b, -0.8), x, 13, 1, 5); R('#2a1c18', 2, 8, 1, 6); });
  icon('cattle', ({ R, E }) => { const b = '#5a3a2a'; R(b, 3, 7, 12, 6); R('#f4f1e8', 6, 8, 4, 3); R(b, 14, 5, 4, 5); R('#e8e0d0', 14, 3, 1, 2); R('#e8e0d0', 17, 3, 1, 2); for (const x of [4, 6, 11, 13]) R(sh(b, -0.8), x, 13, 1, 4); });
  icon('sheep', ({ R, E }) => { E('#ece6d8', 9, 9, 7, 5); R('#3a3030', 15, 6, 3, 4); for (const x of [5, 7, 11, 13]) R('#3a3030', x, 13, 1, 4); });
  icon('grain', ({ R }) => { for (const x of [5, 9, 13]) { R('#7a8a3a', x, 8, 1, 10); for (let j = 2; j < 9; j += 2) { R('#e0c060', x - 1, j, 1, 2); R('#e0c060', x + 1, j + 1, 1, 2); } } R('#b8312a', 4, 12, 11, 1); });
  icon('yam', ({ E, R }) => { E('#8a5a3a', 10, 10, 4, 8); E('#a87a52', 9, 8, 2, 4); R('#5a8a3a', 9, 1, 2, 2); });
  icon('apple', ({ R, E }) => { R('#6b4630', 9, 10, 2, 9); E('#3f8a3a', 10, 7, 8, 6); E('#5aa84a', 8, 5, 4, 3); for (const [x, y] of [[6, 7], [12, 5], [14, 9], [9, 10]]) { R('#d6432e', x, y, 2, 2); } });
  icon('sick', ({ R, E, A }) => { E('#6a3a7a', 10, 10, 8, 8, 0.55); for (let i = 0; i < 9; i++) E('#b06bd8', 3 + hash(i, 1, 9) * 14, 3 + hash(i, 2, 9) * 14, 1.5, 1.5); R('#e8d0f0', 9, 9, 2, 2); });
  // porcelain pieces for the shop game: three shapes, three blue patterns
  for (const shape of ['bowl', 'vase', 'plate']) for (const pat of ['band', 'rings', 'dots']) {
    S(`c10_pc_${shape}_${pat}`, 28, 28, ({ R, E }) => {
      const W1 = '#f4f1e8', B = '#2f5aa8';
      E('#1a0c2a', 14, 26, 10, 1.5, 0.25);
      let x0, x1, y0, y1;
      if (shape === 'bowl') { for (let j = 0; j < 12; j++) { const w = Math.round(Math.cos(j / 12 * 1.3) * 11); R(W1, 14 - w, 12 + j, w * 2, 1); } R(W1, 10, 24, 8, 2); E('#e0dcd0', 14, 12, 11, 2); x0 = 4; x1 = 24; y0 = 13; y1 = 23; }
      else if (shape === 'vase') { E(W1, 14, 17, 9, 8); R(W1, 11, 3, 6, 8); R('#e8e4d8', 10, 2, 8, 2); R(W1, 10, 24, 8, 2); x0 = 6; x1 = 22; y0 = 10; y1 = 24; }
      else { E(W1, 14, 17, 12, 6); E('#e8e4d8', 14, 17, 8, 3.5); x0 = 3; x1 = 25; y0 = 12; y1 = 22; }
      const midY = Math.round((y0 + y1) / 2);
      if (pat === 'band') { R(B, x0 + 1, midY - 1, x1 - x0 - 2, 3); R(sh(B, 0.8), x0 + 2, midY - 1, x1 - x0 - 4, 1); }
      if (pat === 'rings') { R(B, x0 + 1, y0 + 1, x1 - x0 - 2, 1); R(B, x0 + 1, midY, x1 - x0 - 2, 1); R(B, x0 + 2, y1 - 2, x1 - x0 - 4, 1); }
      if (pat === 'dots') for (let i = x0 + 3; i < x1 - 2; i += 4) { R(B, i, midY - 2, 2, 2); R(B, i + 2, midY + 1, 2, 2); }
      E('#ffffff', x0 + 4, y0 + 3, 1, 2);
    });
  }
  // boss bullets
  S('c10_coin', 9, 9, ({ E, R }) => { E('#c8d0dc', 4.5, 4.5, 4, 4); E('#f4f8ff', 3.5, 3.5, 1.5, 1.5); R('#8a94a4', 3, 6, 4, 1); });
  S('c10_bar', 12, 7, ({ R }) => { R('#c8d0dc', 1, 1, 10, 5); R('#f4f8ff', 2, 1, 8, 1); R('#8a94a4', 1, 5, 10, 1); });
}

// ---------------------------------------------------------------- people

const INK = '#22202e', GOLD = '#ee9c2e', WOOD = '#8a5230', STEEL = '#b5c7d8', PAPER = '#f4ead0';

// A Ming official's black cap with stiff wings.
function futou(wing = INK, band) {
  return (P, E, o, back, k) => {
    E(INK, 11.5, 6.5, 5.2, 4, false, 9); P(INK, 8, 6, 8, 4);
    P('#4a4860', 9, 4, 1, 4, true);
    if (band) P(band, 8, 8, 8, 1, true);
    P(wing, 1, 7, 6, 1); P(wing, 17, 7, 6, 1); P(wing, 0, 6, 2, 1); P(wing, 22, 6, 2, 1);
    k.locks();
  };
}
// A tall Iberian hat with a soft brim.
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
// A tall black Dutch hat.
function dutchHat(P, E, o, back, k) {
  P(INK, 8, 0, 8, 8); P('#4a4860', 9, 0, 1, 8, true); P(INK, 5, 8, 14, 2); P('#c9a860', 8, 6, 8, 1, true); k.locks();
}
// A Jesuit's square black cap.
function biretta(P, E, o, back, k) { P(INK, 7, 4, 10, 6); P(INK, 9, 2, 6, 2); P('#4a4860', 8, 4, 1, 5, true); P(INK, 11, 0, 2, 2); k.locks(); }

const ropeItem = (P, E) => { E('#c9a870', 1.5, 22, 2.5, 3); E('#8a6a3a', 1.5, 22, 1, 1, true); };
const sailItem = P => { P(SAIL, 0, 18, 4, 7); P('#b8312a', 0, 21, 4, 1, true); };
const compassItem = (P, E) => { E('#c08a3a', 1.5, 22, 2.5, 2.5); E('#f4f1e8', 1.5, 22, 1.2, 1.2, true); P('#b8312a', 1, 21, 1, 1, true); };
const pick = P => { P(WOOD, 21, 10, 1, 15); P('#8a94a0', 18, 9, 7, 2); P('#c8d0dc', 18, 9, 2, 1, true); };
const torchItem = (P, E) => { P(WOOD, 21, 12, 1, 12); E('#ff8a2a', 21.5, 10, 2, 2.5); P('#ffe08a', 21, 10, 1, 1, true); };
const silverItem = P => { P('#c8d0dc', 0, 21, 4, 3); P('#f4f8ff', 0, 21, 4, 1, true); };
const vaseItem = (P, E) => { E('#f4f1e8', 1.5, 22, 2.5, 3); P('#f4f1e8', 1, 18, 2, 2); P('#2f5aa8', 0, 22, 4, 1, true); };
const crossItem = P => { P('#c9a860', 21, 10, 1, 16); P('#c9a860', 19, 13, 5, 1); };
const corn = P => { P('#e8c450', 0, 19, 3, 6); P('#3f7a2a', 2, 18, 2, 7); };
const crook = P => { P(WOOD, 21, 6, 1, 22); P(WOOD, 22, 4, 2, 1); P(WOOD, 23, 5, 1, 3); };
const scales = P => { P('#e8b84a', 21, 14, 1, 10); P('#e8b84a', 18, 15, 7, 1); P('#e8b84a', 18, 17, 2, 1); P('#e8b84a', 23, 17, 2, 1); };
const lead = P => { P('#8a6a3a', 21, 14, 1, 12); P('#8a6a3a', 22, 14, 2, 1); };

export const CAST = {
  // Portugal's harbor
  c10_henry: { skin: 'fair', robe: '#2a2a3a', hat: chapeu('#22202e'), collar: '#f4f1e8', moustache: '#3a2a22', trim: '#e8b84a', item: 'scroll', sash: '#7a2f3a' },
  c10_shipwright: { skin: 'tan', tunic: '#8a6040', legs: '#4a4458', hat: 'cap', hatCol: '#7a2f3a', beard: '#3a2a22', item: 'hammer' },
  c10_sailmaker: { skin: 'tan', tunic: '#5a7a8a', legs: '#5a4630', hat: 'scarf', hatCol: '#e8dcc0', item: sailItem },
  c10_sailmakerman: { skin: 'tan', tunic: '#d8c8a0', legs: '#5a4630', hat: 'cap', hatCol: '#e8dcc0', moustache: '#1e1a24' },
  c10_chartmaker: { skin: 'fair', robe: '#3f5a7a', hat: 'cap', hatCol: '#2a2a3a', beard: '#8a8a8a', beard2: 1, collar: '#f4f1e8', item: compassItem },
  c10_chartboy: { skin: 'fair', robe: '#3f5a7a', hat: 'cap', hatCol: '#2a2a3a', hair: '#c8a060', collar: '#f4f1e8' },
  c10_gunsmith: { skin: 'brown', tunic: '#4a3a32', legs: '#3a3030', hat: 'band', hatCol: '#5a5050', moustache: '#2a1c18', item: 'hammer' },
  c10_quartermaster: { skin: 'tan', tunic: '#7a2f3a', legs: '#3a3a52', hat: chapeu('#5a3a2a'), moustache: '#2a1c18', item: 'book' },
  c10_boatswain: { skin: 'brown', tunic: '#3f6fa8', legs: '#c9b48a', hat: 'band', hatCol: '#b8312a', beard: '#2a1c18', item: ropeItem },
  c10_sailor1: { skin: 'tan', tunic: '#e8e0d0', legs: '#3f6fa8', hat: 'cap', hatCol: '#b8312a' },
  c10_sailor2: { skin: 'brown', tunic: '#b8a070', legs: '#5a4630', hat: 'band', hatCol: '#3f6fa8', item: ropeItem },
  c10_sailor3: { skin: 'tan', tunic: '#6a7a5a', legs: '#4a4458', hat: 'cap', hatCol: '#3a3a44', beard: '#2a1c18' },
  c10_sailor4: { skin: 'tan', tunic: '#8a5a3a', legs: '#3a3a52', hat: 'brim', hatCol: '#8a7a5a', moustache: '#5a3a22' },
  c10_sailor5: { skin: 'pale', tunic: '#d8c8a0', legs: '#5a6a7a', hat: 'cap', hatCol: '#2f6a5a' },
  c10_sailor6: { skin: 'tan', tunic: '#a8a090', legs: '#4a4458', hat: 'band', hatCol: '#8a8478', beard: '#5a4630' },
  c10_venetian: { skin: 'fair', robe: '#7a2a3a', hat: 'cap', hatCol: '#b8312a', moustache: '#2a1c18', trim: '#e8b84a', sash: '#e8b84a' },
  c10_veteran: { skin: 'tan', tunic: '#5a5a6a', legs: '#3a3a52', hat: 'cap', hatCol: '#3a3a44', beard: '#d8d8d8', beard2: 1, item: 'staff' },
  c10_gama: { skin: 'fair', tunic: '#2a2a3a', armor: true, legs: '#3a2a32', hat: chapeu('#22202e', '#f4f1e8'), beard: '#3a2a22', beard2: 1, item: 'sword', boots: '#2a1c18' },
  // Hispaniola
  c10_columbus: { skin: 'fair', robe: '#5a2a3a', hat: chapeu('#2a2a3a'), collar: '#f4f1e8', hair: '#b8622a', trim: '#e8b84a', item: 'scroll' },
  c10_dockmaster: { skin: 'tan', tunic: '#6a4a2a', legs: '#3a3a52', hat: chapeu('#8a6a3a'), moustache: '#2a1c18', item: 'book' },
  c10_islander: { skin: 'brown', tunic: '#c9a870', legs: '#c9a870', hat: 'longhair', hair: '#1e1a24', sash: '#d6432e' },
  c10_islandman: { skin: 'brown', tunic: '#c9a870', legs: '#c9a870', hat: 'band', hatCol: '#b8312a', hair: '#1e1a24', sash: '#d6432e' },
  c10_shepherd: { skin: 'tan', tunic: '#8a7a5a', legs: '#5a4630', hat: 'brim', hatCol: '#5a4630', beard: '#3a2a22', item: crook },
  c10_cook: { skin: 'fair', moustache: '#5a3a22', robe: '#7a6a5a', hat: 'cap', hatCol: '#f4f1e8', item: corn },
  c10_shipboy: { skin: 'tan', tunic: '#e8e0d0', legs: '#7a6a52', hat: 'cap', hatCol: '#3f6fa8' },
  c10_priest: { skin: 'fair', robe: '#5a4a3a', hat: 'hood', hatCol: '#5a4a3a', sash: '#e8e0d0', item: crossItem },
  c10_pizarro: { skin: 'tan', tunic: '#3a3a44', armor: true, legs: '#5a3a2a', hat: morion, beard: '#2a1c18', item: 'sword', boots: '#2a1c18' },
  // Potosi and the mine
  c10_overseer: { skin: 'fair', tunic: '#3a2a32', legs: '#3a3a52', hat: chapeu('#2a2a3a'), moustache: '#2a1c18', item: 'book', boots: '#2a1c18' },
  c10_miner1: { skin: 'brown', tunic: '#a8784a', legs: '#5a4630', hat: chullo('#b8312a', '#e8c450'), item: pick },
  c10_miner2: { skin: 'brown', tunic: '#5a6a7a', legs: '#4a4458', hat: chullo('#3f6aa8', '#f4f1e8'), item: torchItem },
  c10_miner3: { skin: 'dark', tunic: '#6a5a4a', legs: '#4a4458', hat: chullo('#2f7a5a', '#d6432e'), item: pick },
  c10_miner4: { skin: 'brown', tunic: '#7a6a5a', legs: '#4a4458', hat: chullo('#7a3f8a', '#e8c450'), item: torchItem },
  c10_curaca: { skin: 'brown', robe: '#b8312a', hat: chullo('#e8c450', '#b8312a'), trim: '#e8c450', item: 'staff' },
  c10_assayer: { skin: 'fair', robe: '#2a3a4a', hat: 'cap', hatCol: '#22202e', moustache: '#3a2a22', collar: '#f4f1e8', item: scales },
  c10_mother: { skin: 'brown', robe: '#3f6aa8', hat: 'brim', hatCol: '#3a2a22', hair: '#1e1a24', sash: '#d6432e', trim: '#e8c450' },
  c10_soldier: { skin: 'tan', tunic: '#b8312a', armor: true, legs: '#e8c450', hat: morion, moustache: '#2a1c18', item: 'musket' },
  c10_muleteer: { skin: 'tan', tunic: '#8a6a4a', legs: '#4a4458', hat: 'brim', hatCol: '#8a7a5a', moustache: '#2a1c18', item: lead },
  // Macao
  c10_captain: { skin: 'fair', tunic: '#1e3a5a', legs: '#2a2a3a', hat: chapeu('#22202e', '#b8312a'), beard: '#3a2a22', collar: '#f4f1e8', item: 'sword', boots: '#2a1c18' },
  c10_official: { skin: 'fair', robe: '#a8302a', hat: futou(INK, '#e8b84a'), moustache: '#2a1c18', collar: '#f4f1e8', sash: '#e8b84a', item: silverItem },
  c10_peasant: { skin: 'tan', tunic: '#7a7a6a', legs: '#5a4630', hat: 'kasa' },
  c10_merchant: { skin: 'tan', robe: '#2f5aa8', hat: 'cap', hatCol: '#22202e', moustache: '#2a1c18', trim: '#f4f1e8', item: vaseItem },
  c10_jesuit: { skin: 'fair', robe: '#22202e', hat: biretta, beard: '#5a4630', collar: '#f4f1e8', item: 'book' },
  c10_dutch: { skin: 'pale', tunic: '#22202e', legs: '#22202e', hat: dutchHat, collar: '#ffffff', moustache: '#c9a860', item: 'book', boots: '#2a1c18' },
  c10_spaniard: { skin: 'tan', tunic: '#e8e0d0', legs: '#7a2f3a', hat: 'band', hatCol: '#b8312a', moustache: '#2a1c18', item: silverItem },
  c10_navy: { skin: 'tan', tunic: '#2f5a3a', armor: true, legs: '#2a2a3a', hat: 'helmet', moustache: '#1e1a24', item: 'bow' },
};

// ---------------------------------------------------------------- the boss

function paintBoss(scene) {
  // The Silver Vein: the rift beast of the Cerro, a mountain of ore that walks.
  tex(scene, 'c10_vein', 64, 64, ({ R, E, A }) => {
    E('#1a0c2a', 32, 61, 28, 3, 0.35);
    // the mountain body
    for (let j = 0; j < 50; j++) {
      const w = Math.round(6 + j * 0.52 * 1.0 + Math.sin(j / 4) * 2);
      const col = j < 8 ? '#9a8a98' : j < 30 ? '#6a5a6a' : '#4a3e4c';
      R(col, 32 - w, 10 + j, w * 2, 1);
      R(sh(col, 0.8), 32 - w, 10 + j, 2, 1); R(sh(col, -1), 32 + w - 3, 10 + j, 3, 1);
    }
    // the shining vein running through it
    for (let j = 12; j < 58; j++) { const x = 30 + Math.round(Math.sin(j / 5) * 6); R('#c8d0dc', x, j, 3, 1); R('#ffffff', x + 1, j, 1, 1); }
    for (let i = 0; i < 18; i++) R('#e0e8f0', 10 + hash(i, 3, 7) * 44, 20 + hash(i, 8, 7) * 36, 1, 1);
    // eyes like two mine mouths, glowing with torchlight
    E('#140a12', 22, 30, 5, 4); E('#140a12', 42, 30, 5, 4);
    E('#ff8a2a', 22, 31, 2.5, 2); E('#ff8a2a', 42, 31, 2.5, 2); R('#ffe08a', 21, 30, 2, 1); R('#ffe08a', 41, 30, 2, 1);
    R('#140a12', 24, 42, 16, 3); for (let i = 25; i < 40; i += 3) R('#c8d0dc', i, 42, 1, 2);
    // arms of ore
    E('#5a4a5a', 6, 44, 5, 8); E('#5a4a5a', 58, 44, 5, 8); E('#c8d0dc', 6, 40, 1.5, 1.5); E('#c8d0dc', 58, 46, 1.5, 1.5);
    A('#c9b8ff', 0.3, 30, 4, 4, 6); R('#c9b8ff', 31, 2, 2, 4);
  });
}

// ---------------------------------------------------------------- darkness for the mine

// A black sheet with a soft hole of light in the middle. The mod scales it to
// make the torch brighter or dimmer.
function paintDark(scene) {
  if (scene.textures.exists('c10_dark')) return;
  const w = 960, h = 540, t = scene.textures.createCanvas('c10_dark', w, h), c = t.getContext();
  c.fillStyle = '#05030a'; c.fillRect(0, 0, w, h);
  c.globalCompositeOperation = 'destination-out';
  const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, 30);
  g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(0.55, 'rgba(0,0,0,0.92)'); g.addColorStop(0.8, 'rgba(0,0,0,0.5)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g; c.beginPath(); c.arc(w / 2, h / 2, 30, 0, Math.PI * 2); c.fill();
  c.globalCompositeOperation = 'source-over';
  t.refresh();
}

export function paintArt(scene) {
  paintIberia(scene);
  paintMacao(scene);
  paintSmall(scene);
  paintBoss(scene);
  paintDark(scene);
  paintDropSpot(scene);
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
      // broad lighter and darker stretches, so no two parts of the quay look alike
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

// the place on the jetty where fittings are stowed: a painted ring and a sign
function paintDropSpot(scene) {
  tex(scene, 'c10_dropspot', 44, 22, ({ R, A, E }) => {
    E('#ffd75e', 22, 11, 21, 10, 0.16); E('#ffd75e', 22, 11, 14, 6.5, 0.12);
    for (let i = 0; i < 28; i++) {
      if (i % 4 === 3) continue;
      const a = i / 28 * Math.PI * 2, x = 22 + Math.cos(a) * 19.5, y = 11 + Math.sin(a) * 8.5;
      A(FX_SHADE, 0.4, x, y + 1, 2, 1); R(Math.sin(a) < 0 ? '#fff2b0' : '#ffd75e', x, y, 2, 1);
    }
    for (let i = 0; i < 3; i++) { R('#ffd75e', 21 - i, 9 + i, 2 + i * 2, 1); }   // a small arrowhead: here
    R('#fff2b0', 21, 6, 2, 3);
  }, { noLine: true });
  tex(scene, 'c10_dropsign', 22, 30, ({ R, A, E, planks }) => {
    E(FX_SHADE, 13, 28, 8, 2, 0.28);
    R('#5a3a26', 10, 12, 2, 17); R('#7a5232', 10, 12, 1, 17);
    planks('#a8784a', 1, 1, 20, 13, false);
    R('#3a2414', 6, 9, 10, 2); R('#3a2414', 8, 7, 6, 2); R('#efe4c8', 10, 2, 5, 5); R('#b8312a', 12, 3, 1, 3); R('#5a3a26', 9, 2, 1, 7);   // a little ship
    R('#e8c880', 1, 1, 20, 1);
  });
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

// a small ship seen from the side, for backdrops
function shipSide(p, x, y, s = 1, flip = false) {
  const { R, A } = p, X = (dx, w) => (flip ? x - dx * s - w * s : x + dx * s);
  const B = (col, dx, dy, w, h) => R(col, X(dx, w), y + dy * s, w * s, h * s);
  A('#0a1830', 0.35, X(-2, 34), y + 13 * s, 34 * s, 2 * s);
  B('#5a3a22', 0, 8, 30, 5); B('#7a5232', 0, 8, 30, 1); B('#3a2414', 2, 12, 26, 1); B('#5a3a22', 24, 5, 6, 3); B('#5a3a22', 0, 6, 4, 2);
  B('#3a2414', 9, -12, 1, 20); B('#3a2414', 20, -8, 1, 16);
  B('#efe4c8', 4, -10, 11, 9); B('#d8c8a0', 12, -10, 3, 9); B('#fff8e0', 4, -10, 2, 9); B('#b8312a', 8, -8, 3, 1); B('#b8312a', 9, -9, 1, 3);
  B('#efe4c8', 17, -6, 8, 7); B('#d8c8a0', 23, -6, 2, 7); B('#b8312a', 9, -14, 3, 2);
}

const PANELS = {
  // a chart spread on the cabin table, a brass wind dial beside it
  voyage: p => {
    const { R, A, E, c } = p;
    for (let y = PY; y < PY + PH; y += 18) {
      p.grad(PX, y, PW, 18, '#6e4a2c', '#553620', 3);
      A('#ffe6a8', 0.08, PX, y, PW, 1); R('#2e1c10', PX, y + 17, PW, 1);
      for (let i = 0; i < 26; i++) A('#2e1c10', 0.22, PX + hash(i, y, 4) * PW, y + 2 + Math.floor(hash(i, y, 5) * 13), 6 + hash(i, y, 6) * 22, 1);
      R('#2e1c10', PX + 30 + Math.floor(hash(y, 1, 7) * (PW - 60)), y, 1, 17);
    }
    E('#ffb050', 96, 70, 110, 70, 0.07); E('#ffb050', 96, 70, 60, 38, 0.07);        // lamplight
    // the chart: shadow, parchment edge, sea
    A('#000000', 0.4, 247, 56, 198, 162); A('#000000', 0.2, 245, 54, 198, 162);
    p.grad(240, 48, 204, 168, '#ecdcb0', '#cdb684', 3);
    for (let i = 0; i < 60; i++) A('#8a6a3a', 0.18, 240 + hash(i, 2, 21) * 200, 48 + hash(i, 3, 22) * 166, 2, 1);
    R('#8a6a3a', 243, 51, 198, 162);
    p.grad(244, 52, 196, 160, '#24598a', '#173e66', 4);
    for (let i = 0; i < 90; i++) { const wx = 246 + hash(i, 5, 23) * 186, wy = 56 + hash(i, 6, 24) * 152; A('#7ab0d8', 0.35, wx, wy, 4, 1); A('#7ab0d8', 0.25, wx + 2, wy + 1, 3, 1); }
    for (let x = 268; x < 440; x += 28) A('#bcd8f0', 0.1, x, 52, 1, 160);
    for (let y = 76; y < 212; y += 28) A('#bcd8f0', 0.1, 244, y, 196, 1);
    // the compass rose and its rhumb lines
    p.inside([[244, 52], [440, 52], [440, 212], [244, 212]], () => {
      c.strokeStyle = '#e8c880'; c.globalAlpha = 0.16; c.lineWidth = 1;
      for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8; c.beginPath(); c.moveTo(264.5, 190.5); c.lineTo(264.5 + Math.cos(a) * 240, 190.5 + Math.sin(a) * 240); c.stroke(); }
      c.globalAlpha = 1;
    });
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, L = i % 2 ? 6 : 11; p.poly(i % 2 ? '#c9a860' : '#f4e2a8', [[264, 190], [264 + Math.cos(a - 0.22) * 3, 190 + Math.sin(a - 0.22) * 3], [264 + Math.cos(a) * L, 190 + Math.sin(a) * L], [264 + Math.cos(a + 0.22) * 3, 190 + Math.sin(a + 0.22) * 3]]); }
    R('#b8312a', 263, 177, 2, 3);
    // the land: a drop shadow on the sea, then shaded land with hills and scrub
    const LANDS = [
      [[280, 52], [330, 52], [334, 70], [300, 72], [286, 74], [282, 60]],
      [[284, 84], [350, 80], [372, 100], [362, 140], [352, 168], [330, 194], [318, 202], [314, 180], [304, 156], [288, 140], [276, 124], [274, 104]],
      [[372, 80], [404, 84], [396, 104], [376, 100]],
      [[410, 84], [440, 84], [440, 104], [428, 132], [420, 118]],
    ];
    p.inside([[244, 52], [440, 52], [440, 212], [244, 212]], () => {
      for (const pts of LANDS) p.poly('#0a2038', pts.map(([x, y]) => [x + 2, y + 3]), 0.55);
      LANDS.forEach((pts, n) => {
        p.poly('#cdb47c', pts);
        p.inside(pts, () => {
          A('#f4e2b0', 0.35, 244, 52, 196, 160);
          for (const [x, y] of pts) E('#a8905a', x + 6, y + 6, 12, 10, 0.16);
          for (let i = 0; i < 70; i++) { const gx = 246 + hash(i, n, 31) * 190, gy = 54 + hash(i, n, 32) * 156, k = hash(i, n, 33); if (k < 0.4) { R('#7a9a52', gx, gy, 2, 1); R('#5a7a3e', gx, gy + 1, 2, 1); } else if (k < 0.6) { R('#a88a58', gx, gy, 1, 1); R('#8a6e44', gx + 1, gy + 1, 2, 1); R('#e8d8a8', gx + 1, gy, 1, 1); } }
        });
        c.strokeStyle = '#6a5230'; c.lineWidth = 1; c.globalAlpha = 0.9; p.path(pts); c.stroke(); c.globalAlpha = 1;
      });
      p.poly('#9a8250', [[318, 202], [330, 194], [352, 168], [362, 140], [366, 142], [356, 172], [334, 200]], 0.8);
    });
    A('#000000', 0.3, 244, 52, 196, 2); A('#000000', 0.3, 244, 52, 2, 160);
    // the dial's seat: a turned wooden base with brass studs
    E('#000000', 144, 148, 52, 52, 0.3); E('#3a2414', 140, 142, 51, 51); E('#5a3a22', 139, 141, 48, 48); E('#2a180c', 140, 142, 45, 45);
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + Math.PI / 8; R('#e8b84a', 140 + Math.cos(a) * 47.5 - 1, 142 + Math.sin(a) * 47.5 - 1, 2, 2); R('#fff2b0', 140 + Math.cos(a) * 47.5 - 1, 142 + Math.sin(a) * 47.5 - 1, 1, 1); }
    p.plaque(54, 46, 172, 50);
    // dividers and an inkwell on the table
    R('#b5c7d8', 60, 206, 22, 1); R('#8a94a4', 62, 207, 20, 1); R('#b5c7d8', 60, 206, 1, 8); E('#22202e', 208, 200, 6, 4); E('#4a4860', 207, 199, 3, 1.5); A('#000000', 0.3, 204, 204, 12, 2);
  },
  // the dock: the Americas to the left, the open sea east to the right
  exchange: p => {
    const { R, A, E } = p;
    p.grad(PX, PY, PW, 86, '#4f86c0', '#f0c890', 2);
    E('#fff0c0', 404, 110, 26, 26, 0.25); E('#fff6d8', 404, 110, 13, 13, 0.9);
    for (let i = 0; i < 7; i++) { const cx = 60 + hash(i, 1, 41) * 340, cy = 52 + hash(i, 2, 42) * 34; E('#ffffff', cx, cy, 16, 3, 0.5); E('#ffffff', cx + 6, cy - 2, 9, 3, 0.55); }
    p.grad(PX, 112, PW, 132, '#3a7aa8', '#153a5c', 2);
    A('#fff0c0', 0.35, PX, 112, PW, 1);
    for (let i = 0; i < 120; i++) { const wx = PX + hash(i, 3, 43) * PW, wy = 114 + hash(i, 4, 44) * 126; A('#bfe0f4', 0.12 + (wy - 114) / 700, wx, wy, 5 + (wy - 114) / 14, 1); }
    for (let j = 0; j < 30; j++) A('#fff0c0', 0.3 - j * 0.008, 396 - j * 0.6 + hash(j, 1, 45) * 8, 113 + j * 3, 14 + j * 0.8, 1);
    // the island: hills, beach, palms
    p.poly('#3f7a52', [[42, 112], [42, 84], [70, 72], [104, 82], [130, 70], [168, 90], [200, 112]]);
    p.poly('#5a9a62', [[42, 112], [42, 88], [70, 76], [96, 86], [84, 100], [60, 112]]);
    p.poly('#2f6044', [[130, 70], [168, 90], [200, 112], [150, 112]], 0.6);
    p.poly('#e8d49a', [[42, 112], [206, 112], [186, 120], [42, 124]]); A('#fff6d8', 0.5, 42, 112, 160, 1);
    for (const [x, h] of [[66, 30], [92, 24], [150, 22]]) {
      for (let j = 0; j < h; j++) { R('#6b4a30', x + Math.round(Math.sin(j / 7) * 2), 114 - j, 2, 1); R('#8a6a44', x + Math.round(Math.sin(j / 7) * 2), 114 - j, 1, 1); }
      const tx0 = x + Math.round(Math.sin(h / 7) * 2), ty0 = 114 - h;
      for (const [dx, dy] of [[-10, 2], [-8, -4], [0, -7], [8, -4], [10, 2]]) { for (let k = 0; k <= 8; k++) { R(k < 4 ? '#3f8a4a' : '#2f6a3a', tx0 + dx * k / 8, ty0 + dy * k / 8 + (k * k) / 20, 3, 2); } }
      A('#1a0c2a', 0.22, x + 2, 115, 12, 2);
    }
    shipSide(p, 316, 122, 2);
    // the pier down the middle, wider toward you, with posts and its shadow on the water
    p.poly('#0a1830', [[206, 60], [278, 60], [300, 244], [190, 244]], 0.3);
    const PIER = [[204, 58], [276, 58], [292, 244], [188, 244]];
    p.poly('#8a6038', PIER);
    p.inside(PIER, () => {
      for (let y = 58; y < 244; y += 9) { p.grad(180, y, 120, 8, '#a47848', '#7a5230', 2); R('#3a2414', 180, y + 8, 120, 1); A('#ffe6a8', 0.14, 180, y, 120, 1); for (let i = 0; i < 4; i++) A('#3a2414', 0.3, 190 + hash(i, y, 46) * 96, y + 2 + Math.floor(hash(i, y, 47) * 5), 8, 1); }
      A('#1a0c2a', 0.22, 262, 58, 40, 186);
    });
    for (const y of [70, 122, 182]) for (const s of [-1, 1]) {
      const x = 240 + s * (38 + (y - 58) * 0.085) - 3;
      A('#0a1830', 0.3, x + 2, y + 2, 7, 16); R('#5a3a22', x, y - 4, 6, 20); R('#7a5232', x, y - 4, 2, 20); R('#3a2414', x + 5, y - 4, 1, 20); R('#c9a870', x, y - 5, 6, 2); R('#8a6a3a', x, y + 4, 6, 1);
    }
  },
  // a porcelain shop in Macao: rosewood wall, lattice windows on the harbour, a shelf
  porcelain: p => {
    const { R, A, E } = p;
    p.grad(PX, PY, PW, PH, '#4e2622', '#2a1414', 3);
    for (let x = PX + 4; x < PX + PW; x += 44) { A('#000000', 0.35, x, PY, 1, PH); A('#ffb080', 0.1, x + 1, PY, 1, PH); for (let i = 0; i < 10; i++) A('#000000', 0.16, x + 4 + hash(i, x, 51) * 34, PY + hash(i, x, 52) * PH, 1, 10 + hash(i, x, 53) * 20); }
    for (const wx of [58, 344]) {
      A('#000000', 0.4, wx + 3, 55, 80, 62);
      R('#2a1410', wx - 3, 49, 86, 68); R('#7a3a28', wx - 2, 50, 84, 66); R('#a85a3a', wx - 2, 50, 84, 1);
      p.grad(wx, 52, 80, 38, '#3a4a8a', '#f0a868', 2); p.grad(wx, 90, 80, 24, '#3a6a9a', '#1c3a5c', 2);
      A('#fff0c0', 0.5, wx, 90, 80, 1);
      p.poly('#2a2438', [[wx, 90], [wx, 80], [wx + 22, 74], [wx + 44, 84], [wx + 80, 78], [wx + 80, 90]], 0.8);
      const jx = wx + 44;                                                           // a junk at anchor
      R('#2a1c18', jx, 96, 22, 4); R('#2a1c18', jx - 2, 94, 4, 3); R('#2a1c18', jx + 20, 93, 4, 4); R('#2a1c18', jx + 9, 78, 1, 18);
      for (let j = 0; j < 5; j++) R(j % 2 ? '#b8603a' : '#c8744a', jx + 3, 79 + j * 3, 12, 2);
      A('#0a1830', 0.4, jx - 2, 101, 28, 1);
      for (let x = wx + 9; x < wx + 80; x += 10) { R('#5a2a1e', x, 52, 2, 62); R('#8a4a30', x, 52, 1, 62); }
      for (let y = 62; y < 114; y += 13) { R('#5a2a1e', wx, y, 80, 2); R('#8a4a30', wx, y, 80, 1); }
      A('#000000', 0.35, wx, 52, 80, 3); A('#000000', 0.3, wx, 52, 2, 62);
    }
    for (const lx of [154, 326]) {                                                   // red lanterns
      R('#2a1410', lx, PY, 1, 30); E('#ffb050', lx, 68, 26, 22, 0.1); E('#ffb050', lx, 68, 14, 13, 0.12);
      E('#b8312a', lx, 68, 8, 10); E('#d6513e', lx - 2, 66, 4, 7); E('#ffb080', lx - 3, 64, 1.5, 3);
      R('#e8b84a', lx - 4, 57, 9, 2); R('#e8b84a', lx - 4, 78, 9, 2); R('#e8b84a', lx, 80, 1, 8); R('#b8312a', lx - 1, 86, 3, 4);
    }
    // the shelf: lit top, dark face, shadow under, brackets
    A('#000000', 0.32, 52, 187, 380, 5); A('#000000', 0.16, 52, 192, 380, 4);
    R('#c08a4c', 50, 178, 380, 3); R('#e8b878', 50, 178, 380, 1); R('#7a4a28', 50, 181, 380, 6); R('#4a2a14', 50, 186, 380, 1);
    for (let i = 0; i < 30; i++) A('#3a2010', 0.3, 52 + hash(i, 1, 54) * 370, 182 + Math.floor(hash(i, 2, 55) * 4), 10, 1);
    for (const bx of [64, 240, 416]) { for (let j = 0; j < 10; j++) R('#5a3418', bx - 5 + Math.floor(j / 2), 187 + j, 10 - j, 1); R('#8a5a30', bx - 5, 187, 1, 8); }
    for (let i = 0; i < 6; i++) { E('#000000', 84 + i * 62 + 3, 179, 22, 2.5, 0.35); }
    // a silk runner on the counter below
    p.grad(PX, 204, PW, 40, '#7a1c22', '#4a0e16', 2); R('#e8b84a', PX, 204, PW, 1); R('#8a6a2a', PX, 205, PW, 1);
    for (let x = PX + 6; x < PX + PW; x += 12) { R('#e8b84a', x, 208, 2, 2); R('#e8b84a', x + 6, 212, 2, 2); }
  },
};

const PANEL_FADE = { voyage: 198, exchange: 192, porcelain: 196 };

// The backdrop for a minigame: returns the texture key.
export function panelArt(scene, kind) {
  const key = 'c10_pn_' + kind;
  if (!scene.textures.exists(key)) {
    panel(scene, key, PANELS[kind], PANEL_FADE[kind]);
    paintPieces(scene);
  }
  return key;
}

function paintPieces(scene) {
  const S = (key, w, h, fn, o) => tex(scene, key, w, h, fn, o);
  // the caravel that sails along the chart
  S('c10_mg_ship', 22, 20, ({ R, E }) => {
    E('#0a1830', 11, 18, 10, 1.6, 0.4);
    R('#5a3a22', 2, 12, 18, 4); R('#8a5a30', 2, 12, 18, 1); R('#5a3a22', 16, 10, 4, 2); R('#5a3a22', 1, 11, 3, 1); R('#3a2414', 4, 16, 14, 1);
    R('#3a2414', 8, 1, 1, 11); R('#3a2414', 14, 4, 1, 8);
    R('#efe4c8', 4, 3, 8, 7); R('#fff8e0', 4, 3, 2, 7); R('#cdbd98', 10, 3, 2, 7); R('#b8312a', 7, 5, 3, 1); R('#b8312a', 8, 4, 1, 3);
    R('#efe4c8', 13, 6, 5, 5); R('#cdbd98', 16, 6, 2, 5); R('#b8312a', 8, 0, 3, 1);
  });
  // the crate the cargo comes in: an open side for the goods, a name board beside it
  S('c10_mg_crate', 140, 60, ({ R, A, planks }) => {
    A('#000000', 0.35, 7, 7, 132, 52); A('#000000', 0.2, 4, 4, 132, 52);
    planks('#a07850', 0, 0, 132, 52);
    planks('#8a6038', 0, 0, 132, 4, false); planks('#8a6038', 0, 48, 132, 4, false); planks('#8a6038', 0, 0, 4, 52); planks('#8a6038', 128, 0, 4, 52);
    R('#c9a06a', 0, 0, 132, 1); R('#c9a06a', 0, 0, 1, 52); R('#5a3a20', 0, 51, 132, 1); R('#5a3a20', 131, 0, 1, 52);
    R('#2a1c1c', 4, 4, 44, 44); A('#000000', 0.45, 4, 4, 44, 4); A('#000000', 0.3, 4, 8, 3, 40); A('#ffe6a8', 0.12, 4, 47, 44, 1);
    for (let i = 0; i < 12; i++) A('#c9a870', 0.5, 6 + hash(i, 1, 61) * 38, 43 + Math.floor(hash(i, 2, 62) * 4), 5, 1);      // straw
    R('#3a2414', 52, 10, 76, 32); R('#5a3a20', 52, 10, 76, 1); A('#000000', 0.35, 52, 41, 76, 1); A('#ffe6a8', 0.1, 52, 42, 76, 1);
    for (const [x, y] of [[53, 11], [125, 11], [53, 39], [125, 39]]) { R('#8a8694', x, y, 2, 2); R('#3a3640', x + 1, y + 1, 1, 1); }
  }, { noLine: true });
  // the order slip, face up and face down
  S('c10_mg_slip', 158, 80, ({ R, A }) => {
    A('#000000', 0.4, 6, 6, 152, 74); A('#000000', 0.2, 4, 4, 152, 74);
    for (let j = 0; j < 72; j += 3) R(mixc('#f8efd6', '#e4d4ac', j / 72), 0, j, 150, 3);
    R('#fffbe8', 0, 0, 150, 1); R('#c9b480', 0, 71, 150, 1); R('#c9b480', 149, 0, 1, 72);
    for (let i = 0; i < 40; i++) A('#b89a60', 0.25, hash(i, 1, 63) * 146, hash(i, 2, 64) * 70, 2, 1);
    R('#b8312a', 132, 54, 10, 10); R('#f8efd6', 134, 56, 6, 1); R('#f8efd6', 134, 59, 6, 1); R('#f8efd6', 136, 56, 1, 6);          // the buyer's seal
    A('#8a6a3a', 0.5, 8, 18, 134, 1);
  }, { noLine: true });
  S('c10_mg_slipback', 158, 80, ({ R, A }) => {
    A('#000000', 0.4, 6, 6, 152, 74); A('#000000', 0.2, 4, 4, 152, 74);
    for (let j = 0; j < 72; j += 3) R(mixc('#9a7a46', '#7a5a30', j / 72), 0, j, 150, 3);
    R('#c9a870', 0, 0, 150, 1); R('#4a3418', 0, 71, 150, 1); R('#4a3418', 149, 0, 1, 72);
    for (let j = 6; j < 68; j += 6) A('#4a3418', 0.25, 4, j, 142, 1);
    R('#5a3a1c', 6, 6, 138, 1); R('#5a3a1c', 6, 65, 138, 1); R('#5a3a1c', 6, 6, 1, 60); R('#5a3a1c', 143, 6, 1, 60);
  }, { noLine: true });
}

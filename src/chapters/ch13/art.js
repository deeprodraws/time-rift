// Chapter 13 art: every building, ship, prop and person in Africa and the
// Atlantic, painted in code at boot (no image files to load).
//
// Light comes from the top left. Every building casts a soft shadow to its
// lower right, walls carry a shade band under the roof and some texture
// (earth, thatch, planks, stone), and a dark outline goes round the solid parts
// the way it does on the people. The drawing kit is the one chapter 10 uses.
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


// ---------------------------------------------------------------- shared parts

const MUD = '#b8744a', RED_MUD = '#a8503a', STRAW = '#d0a450', WOOD = '#7a4e2e', DARKWOOD = '#4e3020';
const WHITE = '#ece6d8', BRONZE = '#b07a3a', GOLDC = '#e8b84a', LEAF = '#3f8a3a', SEA = '#2f6a9a';

// A broad tree: a trunk and a crown of leaf clumps, lit from the top left.
function crown(p, cx, cy, r, col) {
  const { E } = p;
  E(sh(col, -1.2), cx + 2, cy + 3, r, r * 0.8);
  for (const [dx, dy, s] of [[-r * 0.5, 0.2 * r, 0.6], [r * 0.5, 0.2 * r, 0.6], [0, -0.3 * r, 0.7], [-r * 0.2, 0.4 * r, 0.6]]) E(col, cx + dx, cy + dy, r * s, r * s * 0.85);
  for (const [dx, dy, s] of [[-r * 0.45, -0.25 * r, 0.35], [-0.1 * r, -0.55 * r, 0.3], [r * 0.25, -0.15 * r, 0.25]]) E(sh(col, 0.7), cx + dx, cy + dy, r * s, r * s * 0.8);
  for (let i = 0; i < 26; i++) {
    const a = hash(i, cx, 4) * Math.PI * 2, d = hash(i, cy, 5) * r * 0.9;
    p.R(hash(i, 1, 6) < 0.5 ? sh(col, -0.8) : sh(col, 1), cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.8, 1, 1);
  }
}

// A wall of red earth, smoothed by hand, with a band of shade under the roof.
function earthWall(p, col, x, y, w, h, eave = 3) {
  const { R, A, block, grain } = p;
  block(col, x, y, w, h); grain(col, x + 1, y + 1, w - 2, h - 2, 0.16, 11);
  for (let j = y + 5; j < y + h - 2; j += 7) A(sh(col, -1), 0.25, x + 1, j, w - 2, 1);   // the courses of the wall
  A('#1a0c2a', 0.35, x, y, w, eave); A('#1a0c2a', 0.18, x, y + eave, w, 2);
  R(sh(col, -1.5), x, y + h - 2, w, 2);
}

// A low doorway in shadow.
function doorway(p, x, y, w, h) {
  const { R, A } = p;
  R('#20121c', x, y, w, h); R(sh('#20121c', 0.8), x, y, 1, h); A('#ffb050', 0.18, x + 1, y + h - 4, w - 2, 3);
}

// A wall of upright poles with sharpened tops.
function poles(p, x, y, w, h, col = WOOD) {
  const { R } = p;
  for (let i = 0; i < w; i += 3) {
    const t = h - (hash(i, x, 2) < 0.4 ? 1 : 0);
    R(col, x + i, y + h - t, 3, t); R(sh(col, 0.8), x + i, y + h - t, 1, t); R(sh(col, -1), x + i + 2, y + h - t, 1, t);
    R(sh(col, 0.3), x + i + 1, y + h - t - 2, 1, 2);
  }
  p.R(sh(col, -0.6), x, y + Math.round(h * 0.35), w, 1); p.R(sh(col, -0.6), x, y + Math.round(h * 0.75), w, 1);
}

// A tall Portuguese ship: hull, castles, masts and square sails with red crosses.
function ship(p, w, h) {
  const { R, A, E } = p;
  E('#10203a', w / 2 + 6, h - 6, w * 0.45, 5, 0.35);
  const hy = h - 30;
  for (let j = 0; j < 24; j++) {
    const inset = Math.round(j * j / 40) + 4;
    const col = j < 3 ? '#8a5a30' : j < 12 ? '#6a4024' : '#4e2e1c';
    R(col, 8 + inset, hy + j, w - 16 - inset * 2, 1);
    R(sh(col, 0.8), 8 + inset, hy + j, 2, 1);
  }
  R('#c9a860', 12, hy + 4, w - 24, 1); R('#2a1810', 12, hy + 10, w - 24, 1);
  for (let i = 22; i < w - 24; i += 9) R('#20121c', i, hy + 6, 3, 2);                  // gun ports
  R('#6a4024', 8, hy - 10, 26, 10); R(sh('#6a4024', 0.8), 8, hy - 10, 26, 1);           // stern castle
  R('#6a4024', w - 30, hy - 6, 22, 6); R(sh('#6a4024', 0.8), w - 30, hy - 6, 22, 1);    // fore castle
  const masts = [[Math.round(w * 0.32), 0.92], [Math.round(w * 0.58), 1], [Math.round(w * 0.8), 0.7]];
  for (const [mx, k] of masts) {
    const top = Math.round(hy - (h - 40) * k);
    R(DARKWOOD, mx, top, 2, hy - top);
    const sw = Math.round(26 * k), sy = top + 6, shh = Math.round(26 * k);
    R(DARKWOOD, mx - sw / 2 - 2, sy - 1, sw + 6, 1);
    for (let j = 0; j < shh; j++) { const bulge = Math.round(Math.sin(j / shh * Math.PI) * 2); R('#efe4c8', mx - sw / 2 - bulge, sy + j, sw + 2 + bulge * 2, 1); }
    A('#8a7a6a', 0.35, mx + sw / 2 - 2, sy, 3, shh);
    R('#b8312a', mx, sy + 4, 2, shh - 8); R('#b8312a', mx - 6, sy + Math.round(shh / 2) - 1, 14, 2);   // the cross
  }
  R('#b8312a', masts[1][0] + 2, Math.round(hy - (h - 40)) - 2, 6, 3);   // pennant
}

// ---------------------------------------------------------------- the land

function paintLand(scene) {
  const T = (key, w, h, fn, o) => tex(scene, key, w, h, fn, o);

  T('c13_tree', 48, 64, p => {
    const { R, E, cast } = p;
    cast(16, 62, 18, 3);
    R('#5a3a24', 21, 34, 6, 28); R('#7a5236', 21, 34, 2, 28); R('#3a2418', 26, 34, 1, 28);
    R('#5a3a24', 16, 60, 16, 2);
    crown(p, 24, 22, 20, LEAF);
  });
  T('c13_palm', 40, 64, p => {
    const { R, E, cast } = p;
    cast(12, 62, 14, 3);
    for (let j = 0; j < 44; j++) { const x = 18 + Math.round(Math.sin(j / 14) * 2); R(j % 4 ? '#8a6a44' : '#5e4630', x, 18 + j, 4, 1); R('#a8885a', x, 18 + j, 1, 1); }
    for (const [dx, dy] of [[-16, 6], [16, 6], [-12, -4], [12, -4], [-2, -8], [0, 10]]) {
      for (let i = 0; i < 14; i++) {
        const t = i / 14, x = 20 + dx * t, y = 18 + dy * t + t * t * 6;
        R(t < 0.5 ? '#4a9a3a' : '#357a2c', x - 1, y, 3, 2); R('#7ac25a', x, y, 1, 1);
      }
    }
    E('#6a4a2a', 18, 20, 2, 2); E('#6a4a2a', 22, 21, 2, 2);
  });
  T('c13_bush', 30, 24, p => {
    const { E, cast } = p;
    cast(4, 22, 22, 3);
    crown(p, 15, 13, 11, '#3f7a34');
  });
  T('c13_crates', 52, 34, p => {
    const { R, cast, planks, E } = p;
    cast(4, 32, 44, 3);
    planks('#9a6a3a', 4, 14, 18, 18); R(sh('#9a6a3a', -1), 4, 22, 18, 1);
    planks('#8a5e36', 18, 6, 16, 14, false);
    E('#6a4024', 40, 24, 7, 8); for (const y of [18, 24, 30]) p.R('#3a3030', 33, y, 14, 1); E(sh('#6a4024', 0.7), 38, 21, 2, 3);
  });
  T('c13_canoe', 66, 18, p => {
    const { R, A } = p;
    A('#10203a', 0.3, 6, 13, 56, 3);
    for (let j = 0; j < 8; j++) { const inset = Math.round(Math.abs(j - 2) * 1.5) + (j > 4 ? 3 : 0); R(j < 2 ? '#8a5a30' : '#5e3a20', 4 + inset, 4 + j, 58 - inset * 2, 1); }
    R('#2a1810', 8, 5, 50, 2); R('#a8784a', 6, 4, 54, 1);
    R(DARKWOOD, 40, 0, 2, 6); R('#c9a860', 38, 0, 6, 1);   // a paddle across it
  });
  T('c13_ship', 130, 110, p => ship(p, 130, 110));

  // ---- Kongo ----
  // The royal enclosure: a great fence of woven reeds round a high thatched hall.
  T('c13_palace', 230, 120, p => {
    const { R, A, cast, thatch, steps } = p;
    cast(10, 116, 210, 7);
    // the hall, behind the fence
    earthWall(p, '#c08a58', 54, 48, 122, 40, 5);
    for (let i = 62; i < 172; i += 14) { R('#8a5a34', i, 52, 3, 36); R(sh('#8a5a34', 0.8), i, 52, 1, 36); }
    thatch(STRAW, 40, 14, 150, 38, { peak: 0.38 });
    R('#c9a860', 112, 6, 6, 10); R('#f4ead0', 110, 4, 10, 2);   // a carved post at the peak
    // the fence of woven reeds, lit on top
    const fy = 76, fh = 40;
    for (let i = 6; i < 224; i++) {
      const c = (i >> 1) % 2 ? '#c4a060' : '#a8844a';
      R(c, i, fy, 1, fh);
    }
    for (let j = fy + 4; j < fy + fh; j += 6) { R('#7a5a30', 6, j, 218, 1); R('#e0c080', 6, j - 1, 218, 1); }
    R('#e8d090', 6, fy, 218, 2); A('#1a0c2a', 0.25, 6, fy + fh - 6, 218, 6);
    for (let i = 6; i < 226; i += 22) { R(DARKWOOD, i, fy - 4, 4, fh + 4); R(sh(DARKWOOD, 0.9), i, fy - 4, 1, fh + 4); }
    // the gate
    R('#2a1810', 100, fy + 6, 30, fh - 6); R(DARKWOOD, 96, fy - 6, 4, fh + 6); R(DARKWOOD, 130, fy - 6, 4, fh + 6);
    R(DARKWOOD, 94, fy - 8, 42, 4); R(sh(DARKWOOD, 1), 94, fy - 8, 42, 1);
    A('#ffb050', 0.15, 102, fy + fh - 8, 26, 6);
    steps('#b8946a', 104, 114, 22, 2);
  });
  // A whitewashed church with a clay roof and a cross, the newest building in town.
  T('c13_church', 116, 100, p => {
    const { R, A, cast, wall, door, steps } = p;
    cast(10, 96, 96, 6);
    wall(WHITE, 14, 44, 88, 52, 4);
    p.block('#d8d0c0', 40, 20, 36, 26);                 // the bell gable
    R('#20121c', 54, 26, 8, 10); R('#c9a860', 56, 30, 4, 4);
    R(GOLDC, 57, 4, 2, 16); R(GOLDC, 52, 9, 12, 2); R('#fff2b0', 57, 4, 1, 6);
    // a clay roof on each side of the gable
    for (const [x, ww] of [[8, 34], [74, 34]]) for (let j = 0; j < 10; j++) { R(j < 4 ? sh('#b8583a', 0.6) : '#b8583a', x, 34 + j, ww, 1); for (let i = x + (j % 2); i < x + ww; i += 3) R(sh('#b8583a', -0.9), i, 34 + j, 1, 1); }
    for (const x of [24, 84]) { R('#3a2a30', x, 56, 8, 14); R(sh('#3a2a30', 0.8), x, 56, 1, 14); R('#6a8ab8', x + 2, 58, 4, 10); }
    door(48, 62, 20, 34, '#6b3a22');
    steps('#c8bca4', 48, 94, 20, 2);
  });
  // A house of earth and wood under a steep thatch.
  T('c13_hut', 84, 66, p => {
    const { cast, thatch } = p;
    cast(8, 62, 68, 5);
    earthWall(p, MUD, 12, 34, 60, 28, 4);
    doorway(p, 36, 44, 12, 18);
    thatch(STRAW, 4, 6, 76, 30, { peak: 0.42 });
  });
  T('c13_granary', 30, 44, p => {
    const { R, cast, thatch } = p;
    cast(4, 42, 22, 3);
    for (const x of [7, 21]) { R(DARKWOOD, x, 30, 2, 13); }
    earthWall(p, '#c08a58', 5, 18, 20, 14, 2);
    thatch(STRAW, 2, 2, 26, 18, { peak: 0.48 });
  });
  T('c13_message', 14, 12, ({ R }) => {
    R('#f4ead0', 1, 2, 12, 8); R('#c9b48a', 1, 2, 12, 1); R('#c9b48a', 1, 9, 12, 1);
    R('#8a7a5a', 3, 5, 8, 1); R('#b8312a', 6, 4, 3, 3); R('#e86a5a', 6, 4, 1, 1);
  });

  // ---- Benin ----
  // The ruler's palace: long walls of red earth, steep wooden roofs, and bronze plaques on the pillars.
  T('c13_beninpalace', 250, 130, p => {
    const { R, A, cast, steps, planks } = p;
    cast(10, 126, 230, 7);
    earthWall(p, RED_MUD, 10, 66, 230, 60, 5);
    for (let j = 80; j < 120; j += 12) { R(sh(RED_MUD, -0.7), 12, j, 226, 1); R(sh(RED_MUD, 0.5), 12, j + 1, 226, 1); }   // the ridged courses
    // a gallery of pillars with bronze plaques
    for (let i = 70; i < 184; i += 16) {
      R('#6a3a22', i, 78, 6, 40); R(sh('#6a3a22', 0.8), i, 78, 1, 40);
      R(BRONZE, i - 1, 84, 8, 11); R(sh(BRONZE, 0.9), i - 1, 84, 8, 1); R(sh(BRONZE, -1), i + 6, 85, 1, 10);
      R(sh(BRONZE, -1.2), i + 2, 86, 2, 3); R(sh(BRONZE, -1.2), i + 1, 89, 4, 4);   // a small figure on the plaque
    }
    R('#20121c', 110, 92, 30, 34); A('#ffb050', 0.2, 112, 118, 26, 6);
    // roofs: a long low one and a tall central one, of dark shingles
    const roof = (x, y, w, h, col) => {
      for (let j = 0; j < h; j++) {
        const inset = Math.round((h - j) * 0.7);
        R(j < h * 0.4 ? sh(col, 0.6) : col, x + inset, y + j, w - inset * 2, 1);
        for (let i = x + inset + (j % 2) * 2; i < x + w - inset; i += 4) R(sh(col, -0.9), i, y + j, 1, 1);
      }
      R(sh(col, -1.5), x, y + h, w, 2); A('#1a0c2a', 0.35, x + 2, y + h + 2, w - 4, 3);
    };
    roof(4, 50, 242, 16, '#5a4030');
    earthWall(p, RED_MUD, 92, 24, 66, 30, 3);
    roof(84, 4, 82, 22, '#4e3628');
    steps('#9a6a4a', 112, 124, 26, 2);
  });
  // The casters' foundry: an open shed with the furnace glowing under it.
  T('c13_foundry', 150, 96, p => {
    const { R, A, E, cast, thatch } = p;
    cast(8, 92, 134, 6);
    R('#5a3a28', 10, 40, 130, 4);
    for (const x of [12, 52, 96, 134]) { R(DARKWOOD, x, 40, 4, 52); R(sh(DARKWOOD, 0.9), x, 40, 1, 52); }
    A('#1a0c2a', 0.3, 16, 44, 118, 46);
    // the furnace of clay, glowing
    E(sh(RED_MUD, -0.4), 40, 76, 18, 16); E(RED_MUD, 37, 72, 14, 12); E('#20121c', 40, 82, 7, 6);
    E('#ff8a2a', 40, 84, 6, 4); E('#ffe08a', 40, 85, 3, 2); A('#ff8a2a', 0.15, 16, 60, 50, 30);
    // crucibles and moulds on the ground
    for (const [x, c] of [[76, '#7a5a4a'], [90, '#6a4a3a'], [104, '#7a5a4a']]) { E(c, x, 84, 5, 4); E('#20121c', x, 82, 3, 1.5); }
    E('#ff8a2a', 90, 82, 2, 1);
    for (const x of [116, 126]) { R('#4a3a32', x, 78, 8, 10); R(BRONZE, x + 1, 79, 6, 8); R(sh(BRONZE, 1), x + 1, 79, 6, 1); }
    thatch('#c49a50', 2, 6, 146, 38, { peak: 0.3 });
    A('#c9c0d0', 0.35, 30, 0, 18, 8);   // smoke
  });
  const stall = (key, goods) => T(key, 52, 50, p => {
    const { R, A, cast } = p;
    cast(4, 48, 44, 4);
    for (const x of [6, 44]) R(DARKWOOD, x, 14, 3, 34);
    p.planks('#a07040', 4, 32, 44, 8, false);
    goods(p);
    for (let i = 0; i < 48; i += 6) { R(i % 12 ? '#e8d8b0' : '#b8312a', 2 + i, 6, 6, 8); }   // an awning of cloth
    A('#1a0c2a', 0.3, 4, 14, 44, 3);
  });
  stall('c13_stall_pepper', ({ R, E }) => { for (const [x, c] of [[10, '#b8312a'], [22, '#3f7a2a'], [34, '#8a2a20']]) { E('#c9a870', x + 4, 29, 6, 5); E(c, x + 4, 26, 5, 2); for (let i = 0; i < 6; i++) R(sh(c, 0.8), x + 1 + hash(i, x, 1) * 7, 25 + hash(i, x, 2) * 2, 1, 1); } });
  stall('c13_stall_cloth', ({ R }) => { for (const [x, c] of [[8, '#3f5aa8'], [18, '#e8c450'], [28, '#b8312a'], [38, '#f1ece0']]) { R(c, x, 20, 8, 12); R(sh(c, 0.8), x, 20, 2, 12); R(sh(c, -1), x + 7, 20, 1, 12); for (let j = 22; j < 32; j += 3) R(sh(c, -0.7), x, j, 8, 1); } });
  stall('c13_stall_ivory', ({ R }) => {
    for (const [x, y] of [[8, 28], [20, 26], [30, 29]]) for (let i = 0; i < 14; i++) { R('#f4ecd8', x + i, y - Math.round(Math.sin(i / 14 * 2) * 4), 2, 3); R('#ffffff', x + i, y - Math.round(Math.sin(i / 14 * 2) * 4), 1, 1); }
  });
  // a stand of bronze heads and plaques that honor the ruler's family
  T('c13_bronzes', 50, 44, p => {
    const { R, E, cast, block } = p;
    cast(4, 42, 42, 3);
    block('#8a5a3a', 4, 30, 42, 12);
    for (const x of [12, 25, 38]) {
      E(BRONZE, x, 20, 5, 7); E(sh(BRONZE, 0.9), x - 2, 17, 2, 3); R(sh(BRONZE, -1.2), x - 3, 20, 2, 1); R(sh(BRONZE, -1.2), x + 1, 20, 2, 1);
      R(BRONZE, x - 5, 26, 10, 4); R(sh(BRONZE, -1), x - 5, 29, 10, 1);
      for (let j = 13; j < 27; j += 2) R(sh(BRONZE, -0.8), x + 4, j, 1, 1);
    }
  });
  T('c13_pots', 28, 24, p => {
    const { E, cast } = p;
    cast(2, 22, 24, 3);
    for (const [x, y, r, c] of [[8, 14, 6, '#a8603a'], [19, 15, 5, '#8a4e30'], [13, 18, 4, '#b8744a']]) { E(c, x, y, r, r * 0.9); E(sh(c, 0.9), x - 2, y - 2, r * 0.35, r * 0.35); E('#20121c', x, y - r * 0.8, r * 0.45, 1); }
  });
  // bronze plaques for the casting game (the ruler, a Portuguese soldier, a Portuguese trader)
  const plaque = (key, fig) => T(key, 40, 50, p => {
    const { R, E } = p;
    R(BRONZE, 2, 2, 36, 46); R(sh(BRONZE, 1), 2, 2, 36, 2); R(sh(BRONZE, 0.6), 2, 2, 2, 46); R(sh(BRONZE, -1.2), 36, 3, 2, 45); R(sh(BRONZE, -1.4), 2, 46, 36, 2);
    for (let i = 6; i < 36; i += 6) for (let j = 6; j < 46; j += 6) R(sh(BRONZE, -0.5), i, j, 1, 1);   // the background pattern
    fig(p, (col, x, y, w, h) => { R(sh(col, -1), x + 1, y + 1, w, h); R(col, x, y, w, h); R(sh(col, 0.9), x, y, 1, h); });
  });
  const B = sh(BRONZE, 0.4);
  plaque('c13_plaque_ruler', (p, F) => { F(B, 16, 8, 8, 8); F(B, 13, 4, 14, 4); F(B, 12, 17, 16, 20); F(B, 10, 18, 3, 14); F(B, 27, 18, 3, 14); F(B, 14, 37, 4, 8); F(B, 22, 37, 4, 8); for (let j = 18; j < 34; j += 3) p.R(sh(BRONZE, -0.6), 13, j, 14, 1); });
  plaque('c13_plaque_soldier', (p, F) => { F(B, 16, 10, 8, 7); F(B, 12, 7, 16, 3); F(B, 17, 4, 6, 3); F(B, 13, 18, 14, 18); F(B, 28, 6, 2, 30); F(B, 14, 37, 4, 8); F(B, 22, 37, 4, 8); p.R(sh(BRONZE, -1), 17, 17, 6, 3); });
  plaque('c13_plaque_trader', (p, F) => { F(B, 16, 9, 8, 8); F(B, 13, 6, 14, 3); F(B, 12, 18, 16, 19); F(B, 6, 26, 7, 7); F(B, 14, 37, 4, 8); F(B, 22, 37, 4, 8); p.R(sh(BRONZE, -1), 17, 16, 6, 4); });

  // ---- Kumasi ----
  // The golden stool on a raised dais, under its own cloth.
  T('c13_stool', 52, 46, p => {
    const { R, E, A, cast, block, steps } = p;
    cast(4, 44, 44, 3);
    steps('#b8946a', 14, 36, 24, 3);
    block('#8a5a3a', 8, 30, 36, 8);
    // the stool: a curved seat on a pillar and a base, all gold
    const G = '#f0c040';
    R(G, 16, 26, 20, 4); R(sh(G, -1), 16, 29, 20, 1);
    R(G, 22, 16, 8, 10); R(sh(G, 0.9), 22, 16, 2, 10); R(sh(G, -1), 28, 16, 2, 10);
    for (let i = 0; i < 24; i++) { const y = 12 + Math.round(Math.pow((i - 11.5) / 11.5, 2) * 4); R(G, 14 + i, y, 1, 4); R(sh(G, 1), 14 + i, y, 1, 1); }
    for (const x of [16, 34]) { R(GOLDC, x, 16, 1, 10); }
    E('#fff2b0', 18, 13, 2, 1); A('#ffe08a', 0.25, 10, 6, 32, 24);
    for (const x of [20, 30]) { R('#c9a840', x, 16, 2, 2); R('#c9a840', x, 23, 2, 2); }   // little bells hung from it
  });
  // An Asante house: walls of earth with patterns in relief, and a steep thatch.
  T('c13_asantehouse', 116, 84, p => {
    const { R, A, cast, thatch, steps } = p;
    cast(8, 80, 100, 5);
    earthWall(p, '#c0805a', 10, 40, 96, 40, 4);
    R('#f0e8d8', 10, 62, 96, 18); R(sh('#f0e8d8', -1), 10, 62, 96, 1);   // the white base
    R('#8a3a2a', 10, 72, 96, 8);                                          // and the red-brown plinth
    for (const x of [16, 78]) {                                           // the patterns in relief
      for (let i = 0; i < 20; i += 5) { R(sh('#c0805a', 0.8), x + i, 46, 3, 3); R(sh('#c0805a', -0.9), x + i + 1, 49, 3, 1); }
      for (let i = 0; i < 18; i++) R(sh('#c0805a', i % 2 ? 0.7 : -0.8), x + i, 54 + Math.abs((i % 6) - 3), 1, 1);
    }
    doorway(p, 48, 50, 20, 30);
    thatch('#c49a50', 2, 6, 112, 36, { peak: 0.36 });
    steps('#b8946a', 50, 80, 16, 2);
  });
  // The narrow strip loom with a long strip of kente coming off it.
  T('c13_loom', 50, 48, p => {
    const { R, cast } = p;
    cast(4, 46, 40, 3);
    for (const x of [6, 40]) { R(DARKWOOD, x, 6, 3, 40); R(sh(DARKWOOD, 0.9), x, 6, 1, 40); }
    R(DARKWOOD, 4, 6, 40, 3); R(DARKWOOD, 4, 24, 40, 2);
    for (let i = 10; i < 40; i += 2) R('#e8dcc0', i, 9, 1, 15);
    const cols = ['#f0c040', '#2f8a4a', '#d6432e', '#3f5aa8'];
    for (let j = 0; j < 18; j++) { R(cols[(j >> 1) % 4], 16, 26 + j, 16, 1); if (j % 4 === 0) R('#1e1a24', 16, 26 + j, 16, 1); }
    R(sh('#f0c040', 1), 16, 26, 1, 18);
  });
  T('c13_yams', 52, 32, p => {
    const { E, cast } = p;
    cast(4, 30, 44, 3);
    for (let i = 0; i < 9; i++) { const x = 10 + (i % 4) * 10 + (i > 3 ? 5 : 0), y = 24 - (i > 3 ? 6 : 0) - (i > 7 ? 6 : 0); E('#7a4e30', x, y, 6, 3.5); E('#9a6a44', x - 2, y - 1, 3, 1.5); }
  });
  T('c13_drums', 50, 40, p => {
    const { R, E, cast } = p;
    cast(4, 38, 42, 3);
    for (const [x, h, c] of [[14, 26, '#8a4e2e'], [32, 20, '#a8603a'], [42, 14, '#7a4428']]) {
      R(c, x - 6, 36 - h, 12, h); R(sh(c, 0.9), x - 6, 36 - h, 2, h); R(sh(c, -1), x + 4, 36 - h, 2, h);
      E('#e8d8b8', x, 36 - h, 6, 2); for (let j = 38 - h; j < 36; j += 4) R('#2a1810', x - 6, j, 12, 1);
    }
  });
  T('c13_kola', 30, 26, p => {
    const { E, R, cast } = p;
    cast(2, 24, 26, 3);
    for (const [x, y] of [[9, 16], [21, 17]]) { E('#b8945a', x, y, 8, 6); E('#20121c', x, y - 4, 7, 2); for (let i = 0; i < 6; i++) E(i % 2 ? '#c84a3a' : '#e8d8a0', x - 4 + i * 1.6, y - 5, 1.6, 1.3); }
  });

  // ---- El Mina ----
  // The fort: white walls on the rocks, towers, battlements, guns, and the flag of its owners.
  T('c13_fort', 310, 160, p => {
    const { R, A, E, cast } = p;
    cast(10, 156, 290, 8);
    const wallc = '#e4dccc';
    const wall = (x, y, w, h) => {
      p.block(wallc, x, y, w, h); p.grain(wallc, x + 1, y + 1, w - 2, h - 2, 0.1, 21);
      for (let i = x; i < x + w; i += 8) { R(wallc, i, y - 5, 5, 5); R(sh(wallc, 1), i, y - 5, 5, 1); R(sh(wallc, -1), i + 4, y - 4, 1, 4); }
      A('#1a0c2a', 0.2, x + w - 6, y, 6, h);
    };
    for (let i = 0; i < 300; i += 3) R(hash(i, 3, 3) < 0.5 ? '#6a6070' : '#5a5060', 5 + i, 140 + hash(i, 4, 4) * 6, 4, 16 - hash(i, 4, 4) * 6);   // rocks
    wall(30, 70, 250, 74);
    wall(90, 30, 130, 44);                   // the keep
    wall(8, 50, 44, 96); wall(258, 50, 44, 96);   // corner bastions
    for (const x of [16, 266]) { R('#3a3040', x + 10, 80, 8, 12); R('#3a3040', x + 10, 110, 8, 12); }
    for (let x = 110; x < 210; x += 20) { R('#3a3040', x, 44, 6, 10); R('#5a6a8a', x + 1, 45, 4, 3); }
    for (let x = 60; x < 250; x += 24) { R('#3a3040', x, 92, 6, 8); }
    // the gate
    R('#20121c', 136, 106, 38, 38); E('#20121c', 155, 106, 19, 10); R('#6b3a22', 140, 112, 30, 32); for (let i = 144; i < 170; i += 5) R('#4e2a18', i, 112, 1, 32);
    R('#c9b48a', 132, 96, 46, 4);
    // guns on the walls
    for (const x of [40, 82, 230, 268]) { R('#2a2a34', x, 62, 14, 4); R('#4a4a58', x, 62, 14, 1); }
    // the flag: orange, white and blue
    R(DARKWOOD, 154, 0, 2, 30); R('#e87a2a', 156, 2, 18, 4); R('#f4f1e8', 156, 6, 18, 4); R('#2f5aa8', 156, 10, 18, 4);
    A('#1a0c2a', 0.25, 30, 130, 250, 14);
  });
  T('c13_nets', 34, 24, p => {
    const { R, cast } = p;
    cast(2, 22, 30, 3);
    for (const x of [3, 29]) R(DARKWOOD, x, 2, 2, 20);
    R(DARKWOOD, 2, 2, 30, 1);
    for (let j = 4; j < 20; j += 3) for (let i = 5; i < 29; i += 3) { R('#c9b48a', i, j, 1, 1); R('#a8946a', i + 1, j + 1, 1, 1); }
  });

  // ---- Palmares ----
  T('c13_palisade', 54, 58, p => {
    const { cast } = p;
    cast(2, 56, 50, 4);
    poles(p, 2, 10, 50, 46);
  });
  T('c13_watch', 50, 90, p => {
    const { R, cast, thatch } = p;
    cast(6, 88, 38, 4);
    for (const x of [10, 36]) { R(DARKWOOD, x, 30, 4, 58); R(sh(DARKWOOD, 0.9), x, 30, 1, 58); }
    for (let j = 40; j < 86; j += 14) { for (let i = 0; i < 26; i++) R(DARKWOOD, 12 + i, j + Math.round(i * 0.4), 1, 2); }
    p.planks('#8a5e36', 6, 30, 38, 8, false);
    poles(p, 6, 18, 38, 12, '#8a5e36');
    thatch(STRAW, 2, 2, 46, 18, { peak: 0.45 });
  });
  T('c13_fields', 84, 50, p => {
    const { R } = p;
    for (let j = 4; j < 48; j += 8) {
      R('#6a4a2a', 2, j + 4, 80, 3); R('#8a6a3a', 2, j + 4, 80, 1);
      for (let i = 4; i < 80; i += 6) { R('#3f8a3a', i, j, 2, 5); R('#6ac24a', i + 2, j - 1, 2, 3); R('#2f6a2a', i - 1, j + 2, 2, 2); }
    }
  }, { noLine: true });
}

// ---------------------------------------------------------------- small things and the boss

function paintSmall(scene) {
  const S = (key, w, h, fn, o) => tex(scene, key, w, h, fn, o);
  S('c13_cowrie', 9, 9, ({ E, R }) => { E('#f4ecd8', 4.5, 4.5, 3.5, 4); E('#fffaf0', 3.5, 3, 1.2, 1.5); R('#8a7a5a', 4, 2, 1, 5); });
  S('c13_bar', 13, 7, ({ R }) => { R('#5a5a68', 1, 1, 11, 5); R('#8a8a98', 2, 1, 9, 1); R('#3a3a44', 1, 5, 11, 1); });
  S('c13_ball', 8, 8, ({ E }) => { E('#3a3a44', 4, 4, 3.5, 3.5); E('#8a8a98', 3, 3, 1, 1); });
  S('c13_ring', 10, 10, ({ R }) => {
    for (let y = 0; y < 10; y++) for (let x = 0; x < 10; x++) { const d = Math.hypot(x + 0.5 - 5, y + 0.5 - 5); if (d < 4.6 && d > 2.2) R(x + y < 8 ? '#fff2b0' : '#e8b84a', x, y); }
  });
  S('c13_marker', 12, 12, ({ E, R }) => { E('#ffd75e', 6, 6, 5, 5); E('#fff2b0', 5, 4, 2, 2); R('#b8812a', 5, 9, 2, 2); });

  // The boss: a great wheel of muskets and cowries that turns and turns.
  S('c13_cycle', 64, 64, ({ R, E, A }) => {
    E('#1a0c2a', 32, 61, 26, 3, 0.35);
    E('#4a3a32', 32, 30, 28, 28); E('#6a5040', 30, 28, 24, 24); E('#20121c', 32, 30, 12, 12);
    for (let a = 0; a < 8; a++) {
      const ang = a / 8 * Math.PI * 2, cx = 32 + Math.cos(ang) * 20, cy = 30 + Math.sin(ang) * 20;
      for (let t = 0; t < 16; t++) R(a % 2 ? '#3a3a44' : '#8a5230', 32 + Math.cos(ang) * (8 + t), 30 + Math.sin(ang) * (8 + t), 2, 2);   // spokes: gun barrels and stocks
      E('#f4ecd8', cx, cy, 3, 3.5); R('#8a7a5a', cx, cy - 2, 1, 4);                                       // cowries on the rim
    }
    for (let a = 0; a < 24; a++) { const ang = a / 24 * Math.PI * 2; R('#e8b84a', 32 + Math.cos(ang) * 27, 30 + Math.sin(ang) * 27, 2, 2); }
    E('#ff5a3a', 27, 29, 2.5, 2); E('#ff5a3a', 37, 29, 2.5, 2); R('#ffd0a0', 26, 28, 2, 1); R('#ffd0a0', 36, 28, 2, 1);
    R('#ff8a5a', 28, 35, 8, 1);
    A('#c9b8ff', 0.3, 30, 0, 4, 4);
  });
}

// ---------------------------------------------------------------- people

const INK = '#22202e', STEEL = '#b5c7d8', PAPER = '#f4ead0';

// a crown cap of the court, with beads or gold
function crownCap(col, bead) {
  return (P, E, o, back, k) => {
    P(col, 7, 2, 10, 8); E(col, 11.5, 2.5, 5, 2); P(sh(col, -1), 16, 3, 1, 7, true); P(sh(col, 0.9), 8, 2, 1, 7, true);
    for (let i = 8; i < 16; i += 2) for (let j = 3; j < 9; j += 2) P(bead, i, j, 1, 1, true);
    P(bead, 7, 9, 10, 1, true); k.locks();
  };
}
// a tall Iberian hat with a soft brim
function chapeu(col, feather) {
  return (P, E, o, back, k) => {
    P(col, 8, 1, 8, 7); E(col, 11.5, 1.5, 4, 1.6); P(sh(col, -1), 15, 1, 1, 7, true);
    P(col, 5, 8, 14, 2); P(sh(col, 0.8), 5, 8, 14, 1, true);
    if (feather) { P(feather, 15, -1, 1, 4, true); P(feather, 16, -2, 1, 2, true); }
    k.locks();
  };
}
function morion(P, E, o, back, k) {
  E(STEEL, 11.5, 6, 5.5, 4.5, false, 9); P(STEEL, 4, 9, 16, 1); P(STEEL, 4, 8, 2, 1); P(STEEL, 18, 8, 2, 1);
  P('#8a94a0', 11, 0, 2, 6); P('#ffffff', 9, 3, 1, 3, true); k.locks();
}
function dutchHat(P, E, o, back, k) { P(INK, 8, 0, 8, 8); P('#4a4860', 9, 0, 1, 8, true); P(INK, 5, 8, 14, 2); P('#c9a860', 8, 6, 8, 1, true); k.locks(); }
function tricorn(col) { return (P, E, o, back, k) => { P(col, 6, 5, 12, 4); P(col, 4, 7, 16, 2); P(sh(col, 0.8), 6, 5, 12, 1, true); P('#c9a860', 4, 8, 16, 1, true); k.locks(); }; }
function cloth(col, band) { return (P, E, o, back, k) => { E(col, 11.5, 6.5, 6, 4.5, false, 9); P(band, 6, 8, 12, 1, true); P(sh(col, -1), 9, 4, 1, 3, true); P(sh(col, -1), 14, 4, 1, 3, true); }; }

const crossItem = P => { P('#c9a860', 21, 10, 1, 16); P('#c9a860', 19, 13, 5, 1); };
const spear = P => { P(WOOD, 21, 4, 1, 24); P('#c8d0dc', 20, 1, 3, 4); P('#ffffff', 21, 1, 1, 2, true); };
const paddle = P => { P(WOOD, 21, 6, 1, 18); P(WOOD, 20, 22, 3, 6); P(sh(WOOD, 0.8), 20, 22, 1, 6, true); };
const drum = (P, E) => { P('#8a4e2e', 0, 18, 5, 8); E('#e8d8b8', 2.5, 18, 2.5, 1); };
const hoe = P => { P(WOOD, 21, 8, 1, 18); P('#8a94a0', 18, 24, 4, 2); };
const shuttle = P => { P('#c9a860', 0, 21, 4, 2); P('#d6432e', 1, 20, 2, 1, true); };
const cloth2 = P => { P('#f0c040', 0, 18, 4, 8); P('#2f8a4a', 0, 20, 4, 1, true); P('#d6432e', 0, 23, 4, 1, true); };
const tusk = P => { for (let i = 0; i < 6; i++) P('#f4ecd8', 0 + Math.floor(i / 2), 18 + i, 2, 1); };
const pepper = (P, E) => { E('#c9a870', 1.5, 22, 2.5, 3); P('#b8312a', 0, 19, 4, 1, true); };
const goldItem = P => { P('#f0c040', 0, 21, 4, 3); P('#fff2b0', 0, 21, 4, 1, true); };
const kolaItem = (P, E) => { E('#b8945a', 1.5, 22, 2.5, 2.5); P('#c84a3a', 0, 21, 4, 1, true); };
const netItem = P => { for (let i = 0; i < 4; i++) for (let j = 0; j < 6; j++) if ((i + j) % 2) P('#c9b48a', i, 19 + j, 1, 1); };
const yamItem = (P, E) => { E('#7a4e30', 1.5, 22, 2, 3.5); };

export const CAST = {
  // Kongo
  c13_king: { skin: 'dark', robe: '#b8312a', hat: crownCap('#f0f0e0', '#e8b84a'), trim: '#e8b84a', collar: '#f4f1e8', sash: '#e8b84a', item: 'staff', beard: '#1e1a24' },
  c13_advisor: { skin: 'fair', robe: '#22202e', hat: chapeu('#22202e'), collar: '#f4f1e8', moustache: '#3a2a22', item: 'book' },
  c13_missionary: { skin: 'fair', robe: '#5a4a3a', hat: 'hood', hatCol: '#5a4a3a', sash: '#e8e0d0', item: crossItem },
  c13_ambassador: { skin: 'dark', robe: '#2f5aa8', hat: 'cap', hatCol: '#e8e0d0', trim: '#e8b84a', item: 'scroll' },
  c13_mother: { skin: 'dark', robe: '#c9883a', hat: 'scarf', hatCol: '#3f5aa8', sash: '#b8312a' },
  c13_boatman: { skin: 'dark', tunic: '#c9a870', legs: '#7a5a3a', hat: 'band', hatCol: '#b8312a', item: paddle },
  c13_captain: { skin: 'fair', tunic: '#1e3a5a', legs: '#2a2a3a', hat: chapeu('#22202e', '#b8312a'), beard: '#3a2a22', collar: '#f4f1e8', item: 'sword', boots: '#2a1c18' },
  c13_drummer: { skin: 'dark', tunic: '#7a3a2a', legs: '#c9a870', hat: 'band', hatCol: '#e8b84a', item: drum },
  c13_child: { skin: 'dark', tunic: '#e8c450', legs: '#7a5a3a', hat: 'bald' },
  c13_farmer: { skin: 'dark', tunic: '#8a7a5a', legs: '#5a4630', hat: cloth('#e8d8b0', '#7a5a3a'), item: hoe },
  c13_guardk: { skin: 'dark', tunic: '#5a3a2a', legs: '#c9a870', hat: 'band', hatCol: '#b8312a', sash: '#e8b84a', item: spear },
  c13_pguard: { skin: 'fair', tunic: '#b8312a', armor: true, legs: '#3a3a52', hat: morion, moustache: '#2a1c18', item: 'musket', boots: '#2a1c18' },
  // Benin
  c13_ruler: { skin: 'dark', robe: '#e8e0d0', hat: crownCap('#c8402a', '#f08a5a'), collar: '#c8402a', trim: '#c8402a', sash: '#e8b84a', item: 'staff' },
  c13_caster: { skin: 'dark', tunic: '#6a4a3a', legs: '#c9a870', hat: 'bald', item: 'hammer', beard: '#d8d8d8' },
  c13_caster2: { skin: 'brown', tunic: '#8a5a3a', legs: '#c9a870', hat: 'band', hatCol: '#5a3a2a', item: 'hammer' },
  c13_trader: { skin: 'fair', tunic: '#5a2a3a', legs: '#2a2a3a', hat: chapeu('#5a3a2a'), moustache: '#2a1c18', item: 'book', boots: '#2a1c18' },
  c13_soldier: { skin: 'tan', tunic: '#b8312a', armor: true, legs: '#3a3a52', hat: morion, beard: '#2a1c18', item: 'musket', boots: '#2a1c18' },
  c13_seller1: { skin: 'dark', robe: '#3f7a5a', hat: cloth('#e8c450', '#b8312a'), item: pepper },
  c13_seller2: { skin: 'brown', robe: '#3f5aa8', hat: cloth('#f1ece0', '#3f5aa8'), item: cloth2 },
  c13_carver: { skin: 'dark', tunic: '#e8dcc0', legs: '#7a5a3a', hat: 'cap', hatCol: '#b8312a', item: tusk },
  c13_elder: { skin: 'dark', robe: '#f1ece0', hat: 'cap', hatCol: '#b8312a', beard: '#d8d8d8', beard2: 1, item: 'staff' },
  c13_courtier: { skin: 'dark', robe: '#c8402a', hat: 'cap', hatCol: '#f08a5a', collar: '#f08a5a' },
  c13_worker: { skin: 'dark', tunic: '#7a5a3a', legs: '#5a4630', hat: 'bald' },
  // Kumasi
  c13_osei: { skin: 'dark', robe: '#e8a830', hat: crownCap('#f0c040', '#2f8a4a'), trim: '#2f8a4a', collar: '#d6432e', sash: '#3f5aa8', item: 'staff' },
  c13_elderk: { skin: 'dark', robe: '#2f8a4a', hat: 'bald', beard: '#d8d8d8', trim: '#f0c040', item: 'staff' },
  c13_weaver: { skin: 'dark', robe: '#3f5aa8', hat: 'bald', trim: '#f0c040', sash: '#d6432e', item: shuttle },
  c13_chief1: { skin: 'dark', robe: '#d6432e', hat: 'band', hatCol: '#f0c040', trim: '#f0c040', item: 'staff' },
  c13_chief2: { skin: 'brown', robe: '#3f5aa8', hat: 'band', hatCol: '#f0c040', trim: '#c8d0dc', item: 'staff' },
  c13_chief3: { skin: 'dark', robe: '#7a3f8a', hat: 'band', hatCol: '#f0c040', trim: '#f0c040', item: 'staff' },
  c13_chief4: { skin: 'dark', robe: '#2f6a4a', hat: 'band', hatCol: '#f0c040', trim: '#f0c040', sash: '#f0c040', item: goldItem },
  c13_kolaman: { skin: 'dark', robe: '#8a5a3a', hat: cloth('#e8d8b0', '#c84a3a'), item: kolaItem },
  c13_dutch: { skin: 'pale', tunic: '#22202e', legs: '#22202e', hat: dutchHat, collar: '#ffffff', moustache: '#c9a860', item: 'book', boots: '#2a1c18' },
  c13_dancer: { skin: 'dark', robe: '#f0c040', hat: cloth('#d6432e', '#f0c040'), sash: '#2f8a4a', item: yamItem },
  c13_goldsmith: { skin: 'dark', tunic: '#6a4a3a', legs: '#c9a870', hat: 'band', hatCol: '#f0c040', item: goldItem },
  // El Mina
  c13_baquaqua: { skin: 'dark', vest: '#3a3a52', tunic: '#f1ece0', legs: '#2a2a3a', hat: 'bald', collar: '#f4f1e8', item: 'book', boots: '#2a1c18' },
  c13_equiano: { skin: 'dark', vest: '#5a2a3a', tunic: '#e8e0d0', legs: '#3a3a52', hat: 'bald', collar: '#f4f1e8', item: 'scroll', boots: '#2a1c18' },
  c13_factor: { skin: 'pale', tunic: '#22202e', legs: '#22202e', hat: dutchHat, collar: '#ffffff', beard: '#8a6a3a', item: 'book', boots: '#2a1c18' },
  c13_agent: { skin: 'fair', vest: '#7a2a2a', tunic: '#e8e0d0', legs: '#3a3a52', hat: tricorn('#22202e'), item: 'scroll', boots: '#2a1c18' },
  c13_merchant: { skin: 'dark', robe: '#e8e0d0', hat: cloth('#3f5aa8', '#f0c040'), trim: '#3f5aa8', item: goldItem },
  c13_clerk: { skin: 'pale', tunic: '#e8e0d0', legs: '#3a3a52', hat: tricorn('#3a3a44'), item: 'book' },
  c13_fisher: { skin: 'dark', tunic: '#3f6fa8', legs: '#c9b48a', hat: 'band', hatCol: '#f4f1e8', item: netItem },
  // Palmares
  c13_zumbi: { skin: 'dark', tunic: '#7a4a2a', legs: '#c9a870', hat: 'band', hatCol: '#d6432e', sash: '#e8b84a', item: spear, armor: false },
  c13_elderp: { skin: 'dark', robe: '#c9a870', hat: 'cap', hatCol: '#7a3a2a', beard: '#d8d8d8', beard2: 1, item: 'staff' },
  c13_lookout: { skin: 'brown', tunic: '#5a6a3a', legs: '#7a5a3a', hat: 'band', hatCol: '#e8e0d0', item: 'bow' },
  c13_newcomer: { skin: 'dark', tunic: '#a8a090', legs: '#7a6a52', hat: 'bald' },
  c13_motherp: { skin: 'dark', robe: '#d6432e', hat: 'scarf', hatCol: '#f4f1e8', sash: '#3f5aa8' },
  c13_brother: { skin: 'dark', robe: '#e8e0d0', hat: 'cap', hatCol: '#3f5aa8', sash: '#3f5aa8', item: crossItem },
  c13_kidp: { skin: 'brown', tunic: '#3f8a4a', legs: '#7a5a3a', hat: 'bald' },
  c13_defender: { skin: 'dark', tunic: '#6a5a3a', legs: '#c9a870', hat: 'band', hatCol: '#3f8a4a', item: spear },
};

export function paintArt(scene) {
  paintLand(scene);
  paintSmall(scene);
  paintPeople(scene, CAST);
}

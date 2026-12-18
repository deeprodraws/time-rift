// Chapter 11 art: every building, prop and person in The Transformation of the
// West (1450 to 1750), painted in code at boot (no image files to load).
//
// Light comes from the top left. Every building gets a soft cast shadow on the
// ground to its lower right, a lit roof slope and a dark one, shadow under the
// eaves, and some texture (tiles, planks, bricks, stone courses). A dark outline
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
  //   x, y: top-left of the ridge band. w: width at the eaves. h: height.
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

  // ---- European parts ----
  // A long roof seen from the front: rows of slate or clay tile, lit high, shaded low.
  k.slope = (col, x, y, w, h, o = {}) => {
    const inset = o.inset ?? Math.round(h * 0.5);
    for (let j = 0; j < h; j++) {
      const t = j / Math.max(1, h - 1), ins = Math.round((1 - t) * inset);
      const x0 = x + ins, x1 = x + w - ins;
      const base = t < 0.3 ? sh(col, 0.6) : t < 0.75 ? col : sh(col, -0.6);
      R(base, x0, y + j, x1 - x0, 1);
      const off = (Math.floor(j / 2) % 2) * 2;
      if (j % 2 === 1) R(sh(base, -0.9), x0 + 1, y + j, x1 - x0 - 2, 1);
      else for (let i = x0 + 1 + off; i < x1 - 1; i += 4) R(sh(base, -0.7), i, y + j, 1, 1);
      R(sh(base, 0.9), x0, y + j, 1, 1); R(sh(base, -1.5), x1 - 1, y + j, 1, 1);
    }
    R(sh(col, -1.2), x + inset - 1, y - 1, w - inset * 2 + 2, 2); R(sh(col, 0.8), x + inset - 1, y - 1, w - inset * 2 + 2, 1);   // ridge
    R(sh(col, -1.6), x - 1, y + h, w + 2, 1);                                          // eave line
    A('#1a0c2a', 0.3, x, y + h + 1, w, 2);                                              // shadow under the eaves
  };
  // A pointed gable end facing us: left half lit, right half in shade.
  k.gable = (col, cx, y, w, h, o = {}) => {
    for (let j = 0; j < h; j++) {
      const half = Math.round((j + 1) / h * w / 2);
      const lit = sh(col, 0.5), dark = sh(col, -0.7);
      R(lit, cx - half, y + j, half, 1); R(dark, cx, y + j, half, 1);
      if (j % 2 === 1) { R(sh(lit, -0.7), cx - half + 1, y + j, half - 1, 1); R(sh(dark, -0.6), cx, y + j, half - 1, 1); }
      R(sh(col, -1.5), cx + half - 1, y + j, 1, 1);
    }
    R(sh(col, -1.5), cx - Math.round(w / 2) - 1, y + h, w + 2, 1);
    if (o.cross) { R(o.cross, cx - 1, y - 6, 2, 7); R(o.cross, cx - 3, y - 4, 6, 2); }
  };
  // Half-timber: pale plaster between dark oak beams, with braces.
  k.timber = (x, y, w, h, plaster = '#eadfc4', beam = '#4a3020', o = {}) => {
    k.block(plaster, x, y, w, h); k.grain(plaster, x + 1, y + 1, w - 2, h - 2, 0.08, 4);
    R(beam, x, y, w, 2); R(beam, x, y + h - 2, w, 2); if (o.mid !== false && h > 14) R(beam, x, y + Math.floor(h / 2), w, 2);
    const step = o.step || 7;
    for (let i = x; i <= x + w - 2; i += step) R(beam, i, y, 2, h);
    R(beam, x + w - 2, y, 2, h);
    if (o.braces !== false) for (let i = x; i + step <= x + w - 2; i += step * 2) {
      const mh = Math.floor(h / 2) - 2;
      for (let j = 0; j < mh; j++) R(beam, i + 2 + Math.round(j * (step - 3) / mh), y + 2 + j, 1, 1);
    }
    A('#1a0c2a', 0.3, x, y, w, 3);
  };
  // dressed stone, in courses
  k.ashlar = (col, x, y, w, h, o = {}) => {
    k.block(col, x, y, w, h); k.grain(col, x + 1, y + 1, w - 2, h - 2, 0.1, 6);
    const ch = o.course || 4;
    for (let j = y + ch; j < y + h - 1; j += ch) {
      R(sh(col, -0.8), x + 1, j, w - 2, 1);
      const off = (Math.floor((j - y) / ch) % 2) ? 3 : 7;
      for (let i = x + off; i < x + w - 1; i += 8) R(sh(col, -0.8), i, j - ch + 1, 1, ch - 1);
    }
  };
  // a pointed (Gothic) window with coloured glass
  k.gothic = (x, y, w, h, o = {}) => {
    const fr = o.frame || '#5a5260', cx = x + w / 2;
    const arch = Math.max(2, Math.round(w * 0.7));
    for (let j = 0; j < h; j++) {
      const hw = j < arch ? Math.max(0.5, (w / 2) * Math.sqrt(1 - Math.pow(1 - j / arch, 2))) : w / 2;
      R(fr, Math.round(cx - hw) - 1, y + j, Math.round(hw * 2) + 2, 1);
      const glass = ['#3f6ab8', '#b8312a', '#e8b84a', '#2f8a6a'];
      for (let i = Math.round(cx - hw); i < Math.round(cx + hw); i++) R(glass[(Math.floor(i / 2) + Math.floor(j / 3)) % 4], i, y + j, 1, 1);
    }
    if (w >= 5) R(fr, Math.round(cx) - 0, y + 2, 1, h - 2);
    A('#ffe6a8', o.glow ?? 0.25, x, y + 2, Math.floor(w / 2), h - 2);
  };
  // a round dome on a drum, lit from the left
  k.dome = (col, cx, by, rx, ry) => {
    for (let j = 0; j < ry; j++) {
      const hw = rx * Math.sqrt(1 - Math.pow((ry - j) / ry, 2));
      for (let i = Math.round(cx - hw); i < Math.round(cx + hw); i++) {
        const u = (i - (cx - hw)) / (2 * hw || 1);
        R(u < 0.3 ? sh(col, 0.8) : u > 0.72 ? sh(col, -0.8) : col, i, by - ry + j, 1, 1);
      }
    }
    for (let i = Math.round(cx - rx + 2); i < cx + rx - 2; i += 3) R(sh(col, -0.5), i, by - 2, 1, 2);
    R(sh(col, -1.4), Math.round(cx - rx), by, Math.round(rx * 2), 1);
  };
  // an onion dome with a gold cross
  k.onion = (col, cx, by, r, o = {}) => {
    const h = Math.round(r * 2.4);
    for (let j = 0; j < h; j++) {
      const t = j / h;
      const hw = t < 0.55 ? r * Math.pow(t / 0.55, 0.7) * (t > 0.4 ? 1 : 1) : r * Math.sqrt(1 - Math.pow((t - 0.55) / 0.45, 2) * 0.85);
      for (let i = Math.round(cx - hw); i < Math.round(cx + hw); i++) {
        const u = (i - (cx - hw)) / (2 * hw || 1);
        let c = u < 0.32 ? sh(col, 0.8) : u > 0.7 ? sh(col, -0.9) : col;
        if (o.stripes && Math.floor((i - cx + 20) / 2) % 2) c = sh(c, -0.5);
        R(c, i, by - h + j, 1, 1);
      }
    }
    R('#e8b84a', cx - 0.5, by - h - 6, 1, 6); R('#e8b84a', cx - 2.5, by - h - 4, 5, 1); R('#fff0a8', cx - 0.5, by - h - 6, 1, 1);
  };
  // horizontal logs with round ends
  k.logs = (col, x, y, w, h) => {
    for (let j = y; j < y + h; j += 3) {
      R(sh(col, 0.4), x, j, w, 1); R(col, x, j + 1, w, 1); R(sh(col, -0.9), x, j + 2, w, 1);
      E(sh(col, 0.6), x, j + 1.5, 1.6, 1.5); E(sh(col, -0.4), x + w, j + 1.5, 1.6, 1.5);
    }
    k.grain(col, x, y, w, h, 0.06, 8);
  };
  return k;
}

// ---------------------------------------------------------------- palette

const SLATE = '#4f5a6e', CLAY = '#a8553a', STONE = '#b9b2a4', LIMESTONE = '#d8ceb4', OAK = '#4a3020', PLASTER = '#eadfc4';
const GOLD_ = '#e8b84a', STRAW = '#c9a860', LOG = '#8a5a36';

// ---------------------------------------------------------------- Wittenberg, 1517

function paintWittenberg(scene) {
  // The Castle Church: a tall Gothic nave with a round tower and a dome cap. The
  // wooden door at the front is where notices were posted for debate.
  tex(scene, 'c11_castlechurch', 184, 156, p => {
    const { R, A, E, cast, ashlar, slope, gothic, door, steps, block, dome } = p;
    cast(12, 152, 164, 7);
    ashlar(LIMESTONE, 20, 84, 120, 68);
    slope(SLATE, 14, 56, 132, 28, { inset: 10 });
    for (let i = 0; i < 5; i++) gothic(30 + i * 22, 96, 8, 30, { glow: 0.25 });
    for (const x of [24, 134]) block(sh(LIMESTONE, -0.3), x - 4, 96, 6, 56);   // buttresses
    // the great wooden door, with a sheet of paper nailed to it
    door(70, 116, 22, 36, '#5a3420');
    R('#f4ead0', 74, 120, 6, 8); R('#c9b48a', 74, 122, 6, 1); R('#c9b48a', 74, 124, 5, 1); R('#2a1c18', 76, 120, 1, 1);
    A('#1a0c2a', 0.3, 20, 84, 120, 3);
    // round tower with a cap dome and lantern
    ashlar(sh(LIMESTONE, -0.12), 142, 30, 32, 122, { course: 6 });
    for (const y of [46, 74, 104]) { R('#2a2232', 154, y, 7, 12); A('#ffe6a8', 0.3, 154, y, 2, 12); }
    R(sh(LIMESTONE, -0.6), 142, 62, 32, 2); R(sh(LIMESTONE, -0.6), 142, 94, 32, 2);
    dome('#5a7a74', 158, 32, 18, 16);
    R('#4a3020', 156, 4, 4, 14); R(GOLD_, 157, 0, 2, 6); R(GOLD_, 154, 2, 8, 2);
    steps(STONE, 66, 150, 30, 1);
  });
  // A printing shop: half-timbered, the big wooden press seen through the open front.
  tex(scene, 'c11_press', 120, 90, p => {
    const { R, A, E, cast, timber, slope, door, planks, block } = p;
    cast(8, 86, 106, 5);
    timber(8, 44, 104, 42, PLASTER, OAK, { step: 12 });
    // open workshop front
    R('#2a1c18', 18, 56, 50, 30); A('#ffd58a', 0.18, 18, 56, 50, 30);
    // the press: two uprights, a beam, the big screw and the bar
    R(OAK, 26, 58, 4, 28); R(OAK, 52, 58, 4, 28); R(OAK, 24, 58, 34, 5); R(sh(OAK, 0.8), 24, 58, 34, 1);
    R('#8a94a0', 39, 63, 4, 10); R('#c8ccd4', 39, 63, 1, 10); R(OAK, 30, 66, 22, 2);
    R('#f4ead0', 30, 76, 22, 3); R(sh(OAK, -0.6), 28, 79, 26, 7);
    // drying sheets on a line
    R('#c9b48a', 18, 60, 50, 1); for (const x of [20, 60]) { R('#f4ead0', x, 61, 5, 7); R('#2a2232', x + 1, 63, 3, 1); R('#2a2232', x + 1, 65, 3, 1); }
    door(84, 62, 14, 24, '#6a3a24');
    timber(4, 24, 112, 20, '#e6d8b8', OAK, { step: 10 });
    for (const x of [14, 46, 80]) { R('#3a2a3a', x, 28, 9, 9); A('#ffd58a', 0.35, x + 1, 29, 3, 7); }
    slope(CLAY, 0, 4, 120, 20, { inset: 8 });
    // the shop sign: a sheet of print
    block(OAK, 100, 44, 14, 2); R('#f4ead0', 103, 46, 8, 9); for (let j = 48; j < 54; j += 2) R('#3a3448', 104, j, 6, 1);
  });
  // The prince's castle: a stone hall between two round towers, the prince's banner.
  tex(scene, 'c11_castle', 152, 124, p => {
    const { R, A, cast, ashlar, slope, gothic, door, block, gable } = p;
    cast(10, 120, 134, 6);
    ashlar(STONE, 24, 58, 104, 62);
    for (const x of [36, 58, 88, 110]) gothic(x, 70, 8, 18, { glow: 0.3 });
    door(66, 92, 20, 28, '#4a2a1c', false);
    R('#2a1c18', 64, 90, 24, 2);
    slope(SLATE, 20, 36, 112, 22, { inset: 8 });
    for (const x of [4, 120]) {
      ashlar(sh(STONE, -0.15), x, 30, 28, 90);
      for (let i = 0; i < 28; i += 7) block(STONE, x + i, 24, 5, 6);
      gothic(x + 10, 50, 7, 14); R('#1a1420', x + 12, 88, 4, 8);
      gable(SLATE, x + 14, 0, 32, 24);
    }
    R('#4a3020', 75, 6, 2, 32); R('#f1ece0', 77, 8, 14, 9); R('#1e1a24', 82, 10, 4, 5); R(sh('#f1ece0', -0.8), 77, 16, 14, 1);
  });
  tex(scene, 'c11_cottage', 56, 54, p => {
    const { R, cast, timber, thatch, door } = p;
    cast(4, 50, 48, 4);
    timber(8, 28, 40, 22, '#e8dcb8', '#5a3a26', { mid: false, step: 13 });
    door(23, 36, 10, 14, '#6a4a2a');
    R('#3a2a3a', 12, 33, 6, 6); R('#3a2a3a', 38, 33, 6, 6);
    thatch(STRAW, 2, 6, 52, 24, { peak: 0.38 });
  });
  // The Augustinian monastery: a plain stone range around a cloister walk.
  tex(scene, 'c11_monastery', 120, 96, p => {
    const { R, A, cast, ashlar, slope, gothic, door, gable } = p;
    cast(8, 92, 106, 5);
    ashlar('#cfc4a8', 8, 48, 104, 44);
    // the cloister arcade
    for (let i = 0; i < 6; i++) { R('#2a2232', 16 + i * 16, 70, 10, 22); R('#cfc4a8', 16 + i * 16, 70, 10, 2); A('#000000', 0.25, 16 + i * 16, 72, 3, 20); }
    for (let i = 0; i < 6; i++) gothic(18 + i * 16, 54, 6, 10);
    slope(CLAY, 4, 26, 112, 22, { inset: 8 });
    gable(SLATE, 92, 6, 22, 22, { cross: GOLD_ });
    door(54, 74, 12, 18, '#5a3420');
  });
  // A copper mine's pit-head: a wooden frame and wheel over the shaft.
  tex(scene, 'c11_minehead', 52, 64, p => {
    const { R, E, A, cast, planks } = p;
    cast(4, 61, 44, 3);
    R(OAK, 10, 14, 4, 46); R(OAK, 38, 14, 4, 46); R(sh(OAK, 0.8), 10, 14, 1, 46);
    for (let j = 0; j < 3; j++) R(OAK, 12, 26 + j * 12, 28, 2);
    R(OAK, 6, 12, 40, 4);
    E('#6a4a30', 26, 9, 9, 9); E('#2a1c18', 26, 9, 6, 6); for (let a = 0; a < 6; a++) R('#6a4a30', 26 + Math.round(Math.cos(a) * 4), 9 + Math.round(Math.sin(a) * 4), 2, 2);
    R('#c9a870', 26, 9, 1, 40);
    R('#2a1c18', 16, 52, 20, 8); A('#000000', 0.4, 16, 52, 20, 3);
    // a basket of copper ore
    E('#8a6a3a', 46, 58, 5, 4); E('#c06a3a', 45, 55, 3, 2); R('#e08a5a', 44, 54, 1, 1);
  });
}

// ---------------------------------------------------------------- Florence, around 1500

const MARBLE = '#ece4d4', GREEN_M = '#4f7a62', TERRA = '#c0623a', OCHRE = '#d8b070';

function paintFlorence(scene) {
  // The cathedral: white and green marble walls under a great red-brick dome.
  tex(scene, 'c11_duomo', 184, 172, p => {
    const { R, A, E, cast, slope, door, steps, block, dome } = p;
    cast(10, 168, 166, 7);
    // nave and apses in striped marble
    const marble = (x, y, w, h) => {
      R(MARBLE, x, y, w, h); R(sh(MARBLE, 0.6), x, y, 2, h); R(sh(MARBLE, -0.8), x + w - 3, y, 3, h);
      for (let i = x + 6; i < x + w - 4; i += 12) R(GREEN_M, i, y + 2, 2, h - 4);
      for (let j = y + 10; j < y + h; j += 14) R(GREEN_M, x, j, w, 2);
    };
    marble(14, 104, 156, 64);
    for (let i = 0; i < 6; i++) { R('#2a2232', 26 + i * 24, 116, 8, 18); E('#2a2232', 30 + i * 24, 116, 4, 3); A('#ffe6a8', 0.25, 26 + i * 24, 116, 2, 18); }
    door(80, 132, 24, 36, '#5a3420');
    E('#5a5260', 92, 112, 7, 7); E('#e8b84a', 92, 112, 5, 5); E('#b8312a', 92, 112, 2, 2);
    slope(TERRA, 10, 86, 164, 18, { inset: 6 });
    // the drum and the dome with its ribs and lantern
    marble(56, 62, 72, 26);
    for (let i = 0; i < 5; i++) E('#2a2232', 66 + i * 13, 74, 3, 3);
    dome(TERRA, 92, 62, 40, 44);
    for (const dx of [-26, -12, 0, 12, 26]) for (let j = 0; j < 40; j++) {
      const t = j / 40, x = 92 + dx * Math.sqrt(1 - t * t);
      R('#f1ece0', x, 62 - j, 1, 1);
    }
    block(MARBLE, 86, 10, 12, 10); R(sh(MARBLE, -0.8), 95, 10, 3, 10); R(GOLD_, 91, 0, 2, 10); E(GOLD_, 92, 2, 2, 2);
    steps(MARBLE, 76, 166, 32, 1);
  });
  // The town hall: rough stone below, battlements on top and a tall tower.
  tex(scene, 'c11_palazzo', 152, 140, p => {
    const { R, A, cast, ashlar, block, door, gable } = p;
    cast(10, 136, 134, 6);
    ashlar('#b8a07a', 8, 50, 116, 86, { course: 8 });
    for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) {
      const x = 22 + i * 26, y = 62 + r * 30;
      R('#2a2232', x, y, 10, 14); p.E('#2a2232', x + 5, y, 5, 4); R(sh('#b8a07a', 0.7), x - 1, y + 14, 12, 1); A('#ffe6a8', 0.25, x, y, 3, 14);
    }
    door(58, 112, 18, 24, '#4a2a1c');
    R(sh('#b8a07a', -0.7), 6, 44, 120, 6);
    for (let i = 6; i < 126; i += 8) block('#b8a07a', i, 38, 5, 6);
    // the tower
    ashlar(sh('#b8a07a', -0.1), 88, 6, 26, 40, { course: 6 });
    R('#2a2232', 97, 16, 8, 12); R('#1e1a24', 100, 20, 2, 6);
    for (let i = 86; i < 116; i += 6) block('#b8a07a', i, 2, 4, 5);
    R('#4a3020', 100, -8, 2, 12);
    // a red lily banner of the city
    R('#f1ece0', 102, 0, 10, 7); R('#b8312a', 105, 1, 4, 5);
  });
  // A statue on a stone plinth.
  tex(scene, 'c11_statue', 22, 48, p => {
    const { R, E, A, cast, block } = p;
    cast(2, 46, 18, 2);
    block(STONE, 3, 34, 16, 12); R(sh(STONE, -0.7), 3, 36, 16, 1);
    const M = '#f1ece0', MD = sh(M, -1);
    R(M, 8, 22, 6, 12); R(MD, 12, 22, 2, 12);   // legs
    R(M, 7, 10, 8, 13); R(MD, 13, 10, 2, 13);   // body
    R(M, 4, 11, 3, 10); R(M, 15, 6, 2, 8);      // arms, one raised to the shoulder
    E(M, 11, 6, 3, 3.5); E(MD, 12, 7, 1.5, 2.5); E('#d8d0c0', 10, 3, 3, 1.5);
  });
  // An artist's workshop: an open loggia with paintings drying and a striped awning.
  tex(scene, 'c11_workshop', 120, 88, p => {
    const { R, A, cast, wall, door, slope, block } = p;
    cast(8, 84, 106, 5);
    wall(OCHRE, 8, 36, 104, 48, 4);
    for (let i = 0; i < 3; i++) { R('#2a1c18', 16 + i * 32, 54, 24, 30); p.E('#2a1c18', 28 + i * 32, 54, 12, 6); }
    // paintings and a half-finished panel inside
    R('#8a6a3a', 20, 60, 14, 18); R('#3f6ab8', 21, 61, 12, 8); R('#7a9a5a', 21, 69, 12, 8); R('#f4d8b8', 26, 63, 3, 4);
    R('#8a6a3a', 84, 58, 16, 22); R('#e8dcc0', 85, 59, 14, 20); R('#c8a880', 89, 62, 6, 8);
    for (let i = 0; i < 4; i++) R(i % 2 ? '#f1ece0' : '#b8312a', 52 + i * 4, 56, 4, 6);   // awning over the middle door
    door(54, 64, 12, 20, '#6a3a24', true);
    for (const x of [16, 52, 90]) { R('#3a2a3a', x, 40, 12, 8); A('#ffd58a', 0.3, x + 1, 41, 3, 6); }
    slope(TERRA, 4, 16, 112, 20, { inset: 8 });
  });
  // an easel with a canvas
  tex(scene, 'c11_easel', 22, 32, p => {
    const { R, cast } = p;
    cast(2, 31, 18, 1);
    R(OAK, 4, 6, 2, 26); R(OAK, 16, 6, 2, 26); R(OAK, 10, 2, 2, 30);
    R('#8a6a3a', 3, 4, 16, 16); R('#e8dcc0', 4, 5, 14, 14); R('#7a9a5a', 4, 12, 14, 7); R('#3f6ab8', 4, 5, 14, 4); R('#c08a60', 9, 9, 3, 6);
    R(OAK, 3, 20, 16, 2);
  });
  // A banker's house with an open arcade where coins are counted.
  tex(scene, 'c11_bank', 120, 88, p => {
    const { R, A, E, cast, ashlar, slope, door, block } = p;
    cast(8, 84, 106, 5);
    ashlar('#d8c8a8', 8, 40, 104, 44, { course: 6 });
    for (let i = 0; i < 5; i++) { const x = 14 + i * 20; R('#2a1c18', x, 58, 14, 26); E('#2a1c18', x + 7, 58, 7, 5); R(MARBLE, x - 3, 56, 3, 28); }
    R(MARBLE, 112 - 6, 56, 3, 28);
    // a counting table with coins and a ledger
    R(OAK, 38, 72, 28, 4); R(sh(OAK, -0.6), 40, 76, 2, 8); R(sh(OAK, -0.6), 62, 76, 2, 8);
    for (const x of [42, 46, 50]) { E(GOLD_, x, 71, 1.5, 1); }
    R('#7a2f3a', 54, 69, 8, 3); R('#f4ead0', 55, 69, 6, 1);
    for (const x of [18, 50, 82]) { R('#3a2a3a', x, 44, 10, 8); A('#ffd58a', 0.3, x, 44, 3, 8); }
    slope(TERRA, 4, 20, 112, 20, { inset: 8 });
    block(GOLD_, 56, 24, 8, 8); E('#b8312a', 60, 28, 2, 2);   // the family badge
  });
}

// ---------------------------------------------------------------- England, 1570 and 1648

function paintEngland(scene) {
  // A grammar school: brick with stone trim, tall chimneys, a bell over the door.
  tex(scene, 'c11_school', 152, 104, p => {
    const { R, A, cast, bricks, slope, door, steps, block } = p;
    const BR = '#a8583a';
    cast(10, 100, 134, 6);
    bricks(BR, 12, 52, 128, 48);
    for (const x of [22, 46, 94, 118]) { R(LIMESTONE, x - 2, 60, 14, 18); R('#3a3448', x, 62, 10, 14); R(LIMESTONE, x + 4, 62, 1, 14); R(LIMESTONE, x, 68, 10, 1); A('#ffd58a', 0.3, x, 62, 3, 14); }
    door(68, 70, 16, 30, '#5a3420');
    R(LIMESTONE, 64, 66, 24, 4);
    slope(SLATE, 6, 28, 140, 24, { inset: 8 });
    for (const x of [20, 120]) { bricks(sh(BR, -0.2), x, 12, 10, 24); block(LIMESTONE, x - 1, 10, 12, 3); }
    // the bell cote
    block('#d8ceb4', 70, 14, 12, 14); R('#2a2232', 73, 18, 6, 8); p.E('#c08a3a', 76, 23, 2, 2);
    p.gable(SLATE, 76, 4, 18, 10);
    steps(STONE, 66, 98, 20, 1);
  });
  tex(scene, 'c11_house', 56, 62, p => {
    const { R, A, cast, timber, gable, door } = p;
    cast(4, 58, 48, 4);
    timber(6, 22, 44, 36, '#efe4c8', OAK, { step: 11 });
    door(22, 42, 11, 16, '#6a3a24');
    for (const x of [10, 38]) { R('#3a2a3a', x, 28, 7, 8); R(OAK, x + 3, 28, 1, 8); A('#ffd58a', 0.3, x + 1, 29, 2, 6); }
    R('#3a2a3a', 10, 46, 7, 7); R('#3a2a3a', 38, 46, 7, 7);
    gable(SLATE, 28, 2, 52, 20);
    R('#6a5a50', 40, 0, 5, 10); R(sh('#6a5a50', 0.6), 40, 0, 2, 10);
  });
  // A round wooden playhouse, its flag flying when there is a play on.
  tex(scene, 'c11_theatre', 120, 112, p => {
    const { R, A, E, cast, timber, thatch, door } = p;
    cast(8, 108, 106, 6);
    // the many-sided wall, lighter at the left where the light falls
    for (let i = 0; i < 8; i++) {
      const x = 8 + i * 13, lit = 0.5 - i * 0.16;
      R(sh(PLASTER, lit), x, 50, 13, 56);
      R(OAK, x, 50, 2, 56);
      for (const y of [62, 80, 96]) R(OAK, x, y, 13, 2);
    }
    R(OAK, 112, 50, 2, 56);
    for (const x of [22, 48, 74, 100]) { R('#3a2a3a', x, 66, 6, 10); }
    door(52, 84, 16, 22, '#5a3420', true);
    thatch(STRAW, 2, 30, 116, 22, { peak: 0.5 });
    // the flag on its pole and a little hut on top
    R('#e8dcc0', 50, 16, 20, 16); R(sh('#e8dcc0', -0.8), 64, 16, 6, 16); R(CLAY, 46, 10, 28, 6);
    R('#4a3020', 59, -2, 2, 14); R('#b8312a', 61, 0, 12, 7); R(sh('#b8312a', -1), 61, 6, 12, 1);
  });
  // the witch-hunters' patrol goes past these
  tex(scene, 'c11_hut', 56, 46, p => {
    const { R, cast, thatch, planks } = p;
    cast(4, 43, 48, 4);
    planks('#6a4a30', 12, 26, 32, 17);
    R('#1a1018', 24, 31, 9, 12);
    thatch('#9a8a58', 4, 4, 48, 24, { peak: 0.44 });
  });
  // a plain chapel where a Methodist preacher meets the faithful
  tex(scene, 'c11_chapel', 88, 94, p => {
    const { R, A, cast, bricks, slope, door, gable } = p;
    cast(6, 90, 78, 5);
    bricks('#b06a4a', 10, 48, 68, 42);
    for (const x of [18, 60]) { R(LIMESTONE, x - 1, 56, 12, 20); R('#3a3448', x, 57, 10, 18); R(LIMESTONE, x + 4, 57, 1, 18); A('#ffd58a', 0.35, x, 57, 3, 18); }
    door(36, 64, 16, 26, '#3a4a5a');
    gable(SLATE, 44, 20, 76, 30);
    R(LIMESTONE, 38, 30, 12, 8); R('#2a2232', 40, 32, 8, 4);
  });
}

// ---------------------------------------------------------------- London, 1687

function paintLondon(scene) {
  // A scientific institute: a classical front with columns and a pediment.
  tex(scene, 'c11_institute', 152, 132, p => {
    const { R, A, E, cast, ashlar, door, steps, block } = p;
    cast(10, 128, 134, 6);
    ashlar('#e0d6c0', 10, 48, 132, 80, { course: 8 });
    for (let r = 0; r < 2; r++) for (const x of [18, 34, 106, 122]) { R('#3a3448', x, 58 + r * 32, 10, 18); R('#e0d6c0', x + 4, 58 + r * 32, 1, 18); A('#ffd58a', 0.3, x, 58 + r * 32, 3, 18); R(LIMESTONE, x - 2, 76 + r * 32, 14, 2); }
    // portico: four columns and a triangular pediment
    for (let i = 0; i < 4; i++) { const x = 52 + i * 16; R(MARBLE, x, 60, 8, 64); R(sh(MARBLE, 0.8), x, 60, 2, 64); R(sh(MARBLE, -1), x + 6, 60, 2, 64); block(MARBLE, x - 2, 56, 12, 4); }
    R('#2a2232', 60, 90, 8, 34); door(74, 92, 14, 32, '#3a2a20'); R('#2a2232', 92, 90, 8, 34);
    for (let j = 0; j < 22; j++) { const hw = 6 + j * 2.1; R(j < 3 ? sh(MARBLE, 0.6) : MARBLE, 76 - hw, 32 + j, hw * 2, 1); }
    R(sh(MARBLE, -1), 30, 54, 92, 2);
    E('#3a3448', 76, 46, 5, 5); E('#e8b84a', 76, 46, 3, 3);   // a clock in the pediment
    R(sh('#e0d6c0', -0.8), 8, 44, 136, 4);
    steps(STONE, 52, 124, 48, 2);
  });
  // a big brass telescope on a wooden stand
  tex(scene, 'c11_telescope', 30, 42, p => {
    const { R, E, cast } = p;
    cast(2, 40, 26, 2);
    R(OAK, 8, 22, 2, 18); R(OAK, 20, 22, 2, 18); R(OAK, 14, 20, 2, 20); R(OAK, 7, 20, 16, 3);
    for (let i = 0; i < 22; i++) { const x = 3 + i, y = 22 - Math.round(i * 0.75); R('#c08a3a', x, y - 2, 2, 4); R('#f0c070', x, y - 2, 1, 1); }
    E('#3a3448', 26, 5, 3, 3); E('#bfe8ff', 26, 5, 1.5, 1.5);
  });
  // A brick office where newsletters are printed and ships are insured.
  tex(scene, 'c11_office', 120, 104, p => {
    const { R, A, cast, bricks, slope, door, steps, block } = p;
    const BR = '#9a4a34';
    cast(8, 100, 106, 5);
    bricks(BR, 10, 36, 100, 64);
    for (let r = 0; r < 2; r++) for (const x of [20, 46, 88]) { R(LIMESTONE, x - 2, 44 + r * 26, 14, 18); R('#3a3448', x, 46 + r * 26, 10, 14); R(LIMESTONE, x + 4, 46 + r * 26, 1, 14); A('#ffd58a', 0.35, x, 46 + r * 26, 3, 14); }
    door(66, 72, 14, 28, '#2f4a3a');
    R(LIMESTONE, 64, 68, 18, 4);
    slope(SLATE, 4, 14, 112, 22, { inset: 8 });
    for (const x of [16, 96]) { block(sh(BR, -0.2), x, 2, 9, 16); A('#c8c0b8', 0.4, x, 0, 9, 3); }
    // a sign: a ship (for the insurers) and a sheet of news
    block(OAK, 84, 58, 22, 3); R('#f4ead0', 86, 61, 18, 10); R('#3a4a6a', 89, 66, 12, 2); R('#3a4a6a', 94, 62, 1, 4); R('#f1ece0', 95, 62, 3, 3);
    steps(STONE, 64, 98, 18, 1);
  });
  // a magistrates' court in grey stone with a coat of arms
  tex(scene, 'c11_court', 88, 94, p => {
    const { R, A, E, cast, ashlar, door, gable, steps } = p;
    cast(6, 90, 78, 5);
    ashlar('#c0bab0', 8, 44, 72, 46, { course: 7 });
    for (const x of [16, 62]) { R('#3a3448', x, 54, 10, 20); R('#c0bab0', x + 4, 54, 1, 20); A('#ffd58a', 0.3, x, 54, 3, 20); }
    door(36, 64, 16, 26, '#3a2a20');
    gable(SLATE, 44, 16, 80, 28);
    E(GOLD_, 44, 34, 6, 6); E('#b8312a', 44, 34, 4, 4); R(GOLD_, 43, 31, 2, 6);
    steps(STONE, 34, 88, 20, 1);
  });
}

// ---------------------------------------------------------------- France under Louis XIV, and Paris later

const CREAM = '#eadcc0';

function paintFrance(scene) {
  // Versailles: a long cream palace, a central block with columns and gold trim,
  // two wings, a blue-grey mansard roof, and fountains in front.
  tex(scene, 'c11_versailles', 280, 144, p => {
    const { R, A, E, cast, ashlar, slope, door, steps, block } = p;
    cast(10, 140, 260, 8);
    const front = (x, y, w, h, rows) => {
      ashlar(CREAM, x, y, w, h, { course: 10 });
      for (let r = 0; r < rows; r++) for (let i = x + 8; i < x + w - 10; i += 16) {
        const wy = y + 8 + r * 24;
        R('#3a3a58', i, wy, 8, 16); E('#3a3a58', i + 4, wy, 4, 3); R(CREAM, i + 4, wy, 1, 16); A('#ffd58a', 0.35, i, wy, 3, 16);
        R(sh(CREAM, -0.6), i - 1, wy + 16, 10, 1);
      }
      R(GOLD_, x, y + 1, w, 1);
    };
    // wings
    front(4, 68, 86, 62, 2); front(190, 68, 86, 62, 2);
    slope('#5a6478', 0, 52, 94, 16, { inset: 6 }); slope('#5a6478', 186, 52, 94, 16, { inset: 6 });
    // centre block, standing forward
    front(86, 52, 108, 78, 3);
    slope('#5a6478', 82, 34, 116, 18, { inset: 6 });
    for (let i = 0; i < 6; i++) { const x = 100 + i * 15; R(MARBLE, x, 60, 5, 70); R(sh(MARBLE, -1), x + 3, 60, 2, 70); R(GOLD_, x - 1, 58, 7, 2); }
    door(130, 104, 20, 26, '#2a2a4a', true); R(GOLD_, 128, 102, 24, 2);
    // the gilded roof ornaments and royal sun
    for (let i = 90; i < 190; i += 10) R(GOLD_, i, 32, 2, 4);
    E(GOLD_, 140, 24, 7, 7); E('#fff0a8', 139, 23, 3, 3);
    for (let a = 0; a < 12; a++) R(GOLD_, 140 + Math.round(Math.cos(a / 6 * Math.PI) * 10), 24 + Math.round(Math.sin(a / 6 * Math.PI) * 10), 2, 2);
    for (const x of [10, 70, 196, 256]) { block(CREAM, x, 42, 8, 12); A('#c8c0b8', 0.3, x, 38, 8, 4); }
    steps(STONE, 124, 132, 32, 2);
    // fountains at each side of the steps
    for (const x of [60, 220]) { E('#9aa8b8', x, 136, 14, 4); E('#5a9ad8', x, 135, 11, 2.5); R('#c8e8ff', x - 1, 122, 2, 12); E('#c8e8ff', x, 122, 3, 2); }
  });
  // a noble's château in the country
  tex(scene, 'c11_chateau', 92, 92, p => {
    const { R, A, E, cast, ashlar, slope, door, gable } = p;
    cast(6, 88, 82, 5);
    ashlar(CREAM, 10, 44, 72, 44, { course: 8 });
    for (const x of [18, 62]) { R('#3a3a58', x, 52, 9, 16); R(CREAM, x + 4, 52, 1, 16); A('#ffd58a', 0.35, x, 52, 3, 16); }
    door(38, 62, 16, 26, '#3a2a4a');
    slope('#5a6478', 6, 26, 80, 18, { inset: 6 });
    for (const x of [0, 76]) { ashlar(sh(CREAM, -0.1), x, 34, 16, 54); gable('#5a6478', x + 8, 8, 20, 28); R('#3a3a58', x + 5, 48, 6, 10); }
    R(GOLD_, 38, 58, 16, 2);
  });
  // the royal academy of sciences, with a small dome
  tex(scene, 'c11_academy', 92, 94, p => {
    const { R, A, E, cast, ashlar, door, dome, steps } = p;
    cast(6, 90, 82, 5);
    ashlar('#e0d6c0', 8, 46, 76, 44, { course: 8 });
    for (let i = 0; i < 4; i++) { const x = 18 + i * 16; R(MARBLE, x, 50, 5, 40); R(sh(MARBLE, -1), x + 3, 50, 2, 40); }
    door(38, 66, 14, 24, '#3a2a20');
    R(sh('#e0d6c0', -0.8), 6, 42, 80, 4);
    R('#d0c6b0', 26, 30, 40, 12); dome('#5a7a8a', 46, 30, 18, 18);
    R(GOLD_, 45, 4, 2, 8); E(GOLD_, 46, 4, 2, 2);
    steps(STONE, 36, 88, 18, 1);
  });
  // a little wooden stage for the court's players
  tex(scene, 'c11_stage', 56, 42, p => {
    const { R, A, cast, planks } = p;
    cast(2, 40, 52, 2);
    planks(OAK, 4, 26, 48, 14, false);
    R(sh(OAK, 0.8), 4, 26, 48, 1);
    R(OAK, 4, 4, 3, 22); R(OAK, 49, 4, 3, 22); R(OAK, 4, 2, 48, 4);
    R('#7a1a2a', 7, 6, 12, 20); R(sh('#7a1a2a', 0.6), 7, 6, 2, 20); R('#7a1a2a', 37, 6, 12, 20); R(sh('#7a1a2a', -0.8), 47, 6, 2, 20);
    for (let i = 7; i < 49; i += 4) R(GOLD_, i, 6, 2, 2);
    A('#ffd58a', 0.25, 19, 6, 18, 20);
  });
  // in Paris, a travelling circus tent stands there instead
  tex(scene, 'c11_circus', 56, 62, p => {
    const { R, A, E, cast } = p;
    cast(2, 59, 52, 3);
    for (let j = 0; j < 30; j++) {
      const hw = 4 + j * 0.86, y = 8 + j;
      for (let x = Math.round(28 - hw); x < 28 + hw; x++) R((Math.floor((x - 28) / 5 + 20) % 2) ? '#f1ece0' : '#b8312a', x, y, 1, 1);
    }
    for (let x = 4; x < 52; x++) R((Math.floor(x / 5) % 2) ? '#f1ece0' : '#b8312a', x, 38, 1, 20);
    A('#1a0c2a', 0.2, 34, 8, 20, 50);
    R('#2a1c18', 22, 44, 12, 14); R('#b8312a', 20, 42, 16, 2);
    for (let i = 4; i < 52; i += 6) E(GOLD_, i + 3, 38, 2, 2);
    R('#4a3020', 27, 0, 2, 9); R('#3f6ab8', 29, 1, 8, 5);
  });
  // a coffeehouse, its window warm and a cup on the sign
  tex(scene, 'c11_coffeehouse', 92, 88, p => {
    const { R, A, E, cast, wall, door, slope, block } = p;
    cast(6, 84, 82, 5);
    wall('#e0c8a0', 8, 36, 76, 48, 4);
    R('#3a2418', 14, 50, 30, 22); R('#ffc860', 16, 52, 26, 18); for (let i = 22; i < 42; i += 7) R('#3a2418', i, 52, 1, 18); R('#3a2418', 16, 60, 26, 1);
    A('#ffffff', 0.35, 17, 53, 4, 6);
    door(54, 56, 14, 28, '#4a2a1c', true);
    slope('#5a6478', 4, 16, 84, 20, { inset: 8 });
    block(OAK, 70, 40, 14, 2); R('#f4ead0', 72, 42, 10, 9); R('#f1ece0', 74, 45, 5, 4); R('#6a3a24', 74, 45, 5, 1); R('#f1ece0', 79, 46, 2, 2);
    A('#f1ece0', 0.5, 75, 42, 1, 2);
    // a table outside with two cups
    R(OAK, 20, 76, 18, 2); R(sh(OAK, -0.6), 28, 78, 2, 6); R('#f1ece0', 22, 74, 3, 2); R('#f1ece0', 32, 74, 3, 2);
  });
}

// ---------------------------------------------------------------- Northern England, 1730s

function paintYorkshire(scene) {
  // the merchant's warehouse, full of bales of wool and cloth
  tex(scene, 'c11_warehouse', 120, 104, p => {
    const { R, A, E, cast, ashlar, slope, door, planks } = p;
    cast(8, 100, 106, 5);
    ashlar('#a89a80', 8, 40, 104, 60, { course: 8 });
    planks(OAK, 40, 62, 28, 38);
    R('#2a1c18', 42, 64, 24, 36); for (let i = 0; i < 3; i++) { E('#f1ece0', 48 + i * 6, 94, 4, 4); E('#d8d0c0', 50 + i * 6, 95, 2, 2); }
    R(OAK, 40, 62, 28, 2);
    for (const x of [16, 86]) { R('#3a3448', x, 50, 10, 12); A('#ffd58a', 0.3, x, 50, 3, 12); }
    // a hoist beam over the loft door
    R('#2a1c18', 48, 42, 14, 16); R(OAK, 52, 32, 3, 10); R(OAK, 52, 32, 14, 3); R('#c9a870', 64, 35, 1, 12); E('#f1ece0', 64, 49, 4, 3);
    slope(SLATE, 4, 18, 112, 22, { inset: 8 });
  });
  // a hand loom in a cottage yard
  tex(scene, 'c11_loom', 26, 32, p => {
    const { R, cast } = p;
    cast(2, 31, 22, 1);
    R(OAK, 2, 6, 3, 26); R(OAK, 21, 6, 3, 26); R(OAK, 2, 4, 22, 3); R(OAK, 2, 22, 22, 2);
    for (let i = 6; i < 21; i += 2) R('#e8dcc0', i, 7, 1, 15);
    R('#3f6ab8', 5, 14, 16, 6); for (let i = 5; i < 21; i += 2) R('#5a86c8', i, 14, 1, 6);
    R('#c08a3a', 8, 12, 9, 2);
  });
}

// ---------------------------------------------------------------- small things

function paintSmall(scene) {
  const S = (key, w, h, fn, o) => tex(scene, key, w, h, fn, o);
  // a stack of freshly printed theses
  S('c11_theses', 12, 12, ({ R }) => { R('#f4ead0', 1, 3, 10, 8); R('#d8ccb0', 2, 2, 10, 8); R('#f4ead0', 0, 4, 10, 8); for (let j = 6; j < 11; j += 2) R('#3a3448', 2, j, 6, 1); R('#b8312a', 7, 9, 2, 2); });
  // a folded letter with a red wax seal
  S('c11_letter', 12, 10, ({ R, E }) => { R('#f4ead0', 0, 1, 12, 8); R('#d8ccb0', 0, 1, 12, 1); for (let i = 0; i < 6; i++) { R('#c9b48a', i, 1 + i, 1, 1); R('#c9b48a', 11 - i, 1 + i, 1, 1); } E('#b8312a', 6, 6, 2, 2); R('#e86a5a', 5, 5, 1, 1); });
  // a royal invitation: cream card, gold edge, a blue ribbon
  S('c11_invite', 12, 12, ({ R }) => { R(GOLD_, 1, 1, 10, 10); R('#f8f0dc', 2, 2, 8, 8); R('#3f5ab8', 5, 1, 2, 10); R('#3f5ab8', 1, 5, 10, 2); R(GOLD_, 5, 5, 2, 2); });
  S('c11_wool', 12, 12, ({ R, E }) => { E('#f1ece0', 6, 6.5, 5, 4.5); E('#ffffff', 4, 5, 2, 2); E('#d8d0c0', 8, 8, 2, 2); R('#8a6a3a', 1, 6, 10, 1); });
  // a schoolchild's primer
  S('c11_book', 12, 12, ({ R }) => { R('#5a3a2a', 1, 2, 10, 9); R(sh('#5a3a2a', 0.8), 1, 2, 10, 1); R('#f4ead0', 2, 10, 9, 1); R(GOLD_, 4, 4, 4, 1); R(GOLD_, 5, 6, 2, 2); });
  // something lost: a small purse with a tag
  S('c11_lost', 12, 12, ({ R, E }) => { E('#8a6a3a', 6, 7.5, 4.5, 3.5); E(sh('#8a6a3a', 0.8), 5, 6, 2, 1.5); R('#5a3a1a', 4, 3, 4, 2); R('#f4ead0', 8, 1, 4, 3); R('#3a3448', 9, 2, 2, 1); });
  S('c11_ripple', 14, 14, ({ E }) => { E('#b06bff', 7, 7, 6, 6, 0.5); E('#c9b8ff', 7, 7, 4, 4); E('#ffffff', 7, 7, 2, 2); });
  S('c11_ball', 9, 9, ({ R, E }) => { E('#3a3440', 4.5, 4.5, 4, 4); E('#7a7488', 3, 3, 1.5, 1.5); R('#ffffff', 2, 2, 1, 1); });
  S('c11_shot', 8, 4, ({ R }) => { R('#ff8a2a', 0, 1, 3, 2); R('#ffe08a', 3, 1, 3, 2); R('#ffffff', 6, 1, 2, 2); });
  S('c11_goal', 13, 11, ({ R }) => {
    R('#ffd75e', 0, 4, 7, 3);
    for (let c = 6; c <= 12; c++) { const h = 12 - c; R('#ffd75e', c, 5 - h, 1, 2 * h + 1); }
    R('#fff2b0', 1, 5, 9, 1);
  });
  [0, 1].forEach(f => S('c11_tear' + (f ? '2' : ''), 22, 30, ({ R, E }) => {
    E('#3a1a6a', 11, 15, 9, 14, 0.5);
    for (let j = 1; j < 29; j++) { const x = 11 + Math.round(Math.sin(j / 3 + f) * 3); R('#b06bff', x - 1, j, 3, 1); R('#ffffff', x, j, 1, 1); }
    for (let i = 0; i < 6; i++) R(i % 2 ? '#c9b8ff' : '#7df0ff', Math.floor(hash(i, f, 1) * 20), Math.floor(hash(i, 4, f) * 28), 1, 1);
  }, { noLine: true }));
  S('c11_none', 2, 2, () => {}, { noLine: true });
}

// ---------------------------------------------------------------- props in hand and hats

const WOOD = '#6a4a30', STEEL = '#b8c0cc', INK = '#1e1a24', PAPER = '#f4ead0';
const spade = (P) => { P(WOOD, 21, 6, 1, 18); P(STEEL, 20, 23, 3, 4); P('#ffffff', 20, 23, 1, 2, true); };
const pike = (P) => { P(WOOD, 21, 0, 1, 28); P(STEEL, 20, -3, 3, 4); P('#ffffff', 21, -3, 1, 2, true); };
const quill = (P) => { P('#f1ece0', 0, 18, 1, 6); P('#d8d0c0', 1, 17, 1, 4); P(INK, 0, 24, 1, 1, true); };
const purse = (P, E) => { E('#8a6a3a', 1.5, 22.5, 2.5, 2.5); P('#5a3a1a', 0, 19, 3, 1); P('#e8b84a', 1, 22, 1, 1, true); };
const glasses = (P) => { P('#c9a860', 0, 20, 5, 1); P('#bfe8ff', 0, 21, 2, 2); P('#bfe8ff', 3, 21, 2, 2); P('#ffffff', 0, 21, 1, 1, true); };
const brushPot = (P) => { P(WOOD, 21, 14, 1, 10); P('#b8312a', 21, 13, 1, 2, true); };
const chisel = (P) => { P(STEEL, 21, 15, 1, 8); P(WOOD, 21, 22, 1, 3); P(WOOD, 0, 20, 4, 3); };
const woolItem = (P, E) => { E('#f1ece0', 1.5, 22, 2.5, 2.5); E('#d8d0c0', 2, 23, 1, 1, true); };
const cross = (P) => { P('#e8b84a', 1, 16, 1, 8); P('#e8b84a', 0, 18, 3, 1); };
// printed sheets, a sealed letter, a royal invitation, a pamphlet
const sheets = (P) => { P(PAPER, 0, 19, 5, 6); P('#3a3448', 1, 21, 3, 1, true); P('#3a3448', 1, 23, 3, 1, true); };
const letter = (P) => { P(PAPER, 0, 20, 5, 4); P('#b8312a', 2, 21, 1, 1, true); };
const invite = (P) => { P(GOLD_, 0, 19, 5, 5); P('#f8f0dc', 1, 20, 3, 3, true); P('#3f5ab8', 2, 19, 1, 5, true); };
const pamphlet = (P) => { P('#e8dcc0', 0, 19, 4, 6); P('#b8312a', 0, 19, 4, 2, true); P('#3a3448', 1, 22, 2, 1, true); };
// a spyglass, a forked hazel stick, a coffee cup, a potato, a loom shuttle, a bunch of herbs
const spyglass = (P) => { P('#c08a3a', 19, 14, 2, 10); P('#f0c070', 19, 14, 1, 10, true); P('#3a3448', 19, 13, 2, 1); };
const stick = (P) => { P(WOOD, 21, 12, 1, 14); P(WOOD, 20, 10, 1, 3); P(WOOD, 22, 9, 1, 4); };
const cup = (P) => { P('#f1ece0', 0, 21, 4, 3); P('#6a3a24', 1, 21, 2, 1, true); P('#f1ece0', 4, 22, 1, 1); };
const potato = (P, E) => { E('#a8784a', 2, 22.5, 2.5, 2); P('#6a4a2a', 1, 22, 1, 1, true); P('#6a4a2a', 3, 23, 1, 1, true); };
const shuttle = (P) => { P('#c08a3a', 0, 21, 5, 2); P('#f0c070', 0, 21, 5, 1, true); P('#e8dcc0', 2, 21, 1, 2, true); };
const herbs = (P) => { P('#5a8a3a', 0, 18, 3, 4); P('#8aba5a', 1, 18, 1, 2, true); P('#a8784a', 1, 22, 1, 3); };
const sceptre = (P, E) => { P(GOLD_, 21, 6, 1, 20); E(GOLD_, 21.5, 5, 2, 2); P('#3f5ab8', 21, 4, 1, 1, true); };

// a soft black cap of a university doctor
function docCap() {
  return (P, E, o, back, k) => { E(INK, 11.5, 6.6, 5.8, 3.6, false, 9); P('#3a3448', 8, 4, 2, 1, true); k.locks(); };
}
// a tall-crowned hat with a band, the kind Puritans wore
function steeple(col = '#1e1a24') {
  return (P, E, o, back, k) => { P(col, 8, -2, 8, 10); P(k.mix(col, 1.3), 8, -2, 1, 10, true); P('#b8b0a0', 8, 5, 8, 1, true); P(col, 4, 7, 16, 2); k.locks(); };
}
// a white linen cap for a woman
function coifW(col = '#f1ece0') {
  return (P, E, o, back, k) => { E(col, 11.5, 7, 6.2, 4.6, false, 9); P(col, 6, 9, 1, 4); P(col, 17, 9, 1, 4); P(k.mix(col, 0.8), 6, 8, 12, 1, true); if (back) P(col, 7, 9, 10, 3); };
}
// a big curled wig, falling to the shoulders
function wig(col = '#e8e0d0') {
  return (P, E, o, back, k) => {
    const d = k.mix(col, 0.78);
    E(col, 11.5, 7, 6.6, 5, false, 9); P(col, 4, 9, 3, 9); P(col, 17, 9, 3, 9);
    for (let j = 10; j < 18; j += 2) { P(d, 5, j, 1, 1, true); P(d, 18, j, 1, 1, true); }
    P(d, 9, 4, 1, 1, true); P(d, 13, 3, 1, 1, true);
    if (back) P(col, 6, 9, 12, 9);
  };
}
// a three-cornered hat over a powdered wig tied at the back
function tricorn(col = '#2a2a3a', hairCol = '#e8e0d0') {
  return (P, E, o, back, k) => {
    P(hairCol, 6, 9, 1, 3); P(hairCol, 17, 9, 1, 3); if (back) P(hairCol, 11, 9, 2, 6);
    P(col, 8, 2, 8, 3); P(col, 6, 4, 12, 3); P(col, 4, 5, 2, 3); P(col, 18, 5, 2, 3); P(col, 10, 7, 4, 1);
    P('#e8b84a', 6, 6, 12, 1, true); P(k.mix(col, 1.4), 8, 2, 3, 1, true);
  };
}
// the fur-trimmed hat of a German prince
function furHat(col = '#7a1a2a') {
  return (P, E, o, back, k) => { E(col, 11.5, 4, 5, 3.6); P('#8a5a2a', 5, 6, 14, 3); P('#a8784a', 7, 6, 3, 1, true); P('#a8784a', 13, 7, 3, 1, true); k.locks(); };
}

// ---------------------------------------------------------------- people

const W_ = '#f1ece0';
export const CAST = {
  // Wittenberg
  c11_luther: { skin: 'fair', robe: '#1e1a24', hat: docCap(), collar: W_, item: sheets },
  c11_printer: { skin: 'fair', tunic: '#6a5a4a', legs: '#3a3a52', vest: '#d8d0c0', hat: 'cap', hatCol: '#3a3448', moustache: '#5a3a1a', item: sheets },
  c11_seller: { skin: 'fair', robe: '#7a2a4a', hat: 'cap', hatCol: '#b8312a', collar: W_, trim: GOLD_, item: purse },
  c11_prince: { skin: 'fair', robe: '#2a2a3a', hat: furHat(), beard: '#8a5a2a', beard2: 1, trim: '#8a5a2a', collar: GOLD_, sash: GOLD_, item: 'sword' },
  c11_peasant: { skin: 'tan', tunic: '#8a7a5a', legs: '#5a4630', hat: 'brim', hatCol: '#c9a860', beard: '#3a2a22', item: spade },
  c11_townsman: { skin: 'fair', tunic: '#3f6a4a', legs: '#4a3a2a', hat: 'cap', hatCol: '#7a2f3a', moustache: '#5a3a1a', item: purse },
  c11_monk: { skin: 'fair', robe: '#2a2a32', hat: 'hood', hatCol: '#2a2a32', item: 'book', sash: '#5a4a3a' },
  c11_student: { skin: 'tan', robe: '#4a4a6a', hat: docCap(), hair: '#8a5a2a', item: 'book' },
  c11_couple: { skin: 'fair', robe: '#5a6a8a', hat: coifW(), item: 'book' },
  c11_calvinist: { skin: 'fair', robe: '#1e1a24', hat: docCap(), beard: '#c8c8c8', beard2: 1, collar: W_, item: 'book' },
  c11_jesuit: { skin: 'tan', robe: '#1e1a24', hat: 'cap', hatCol: '#1e1a24', collar: W_, item: cross },
  c11_miner: { skin: 'tan', tunic: '#5a5a5a', legs: '#3a3a3a', hat: 'hood', hatCol: '#f1ece0', beard: '#3a2a22', item: 'hammer', boots: '#2a1c18' },
  // Florence
  c11_ruler: { skin: 'fair', robe: '#9a1a2a', hat: 'cap', hatCol: '#9a1a2a', trim: GOLD_, collar: GOLD_, sash: GOLD_, item: 'scroll' },
  c11_secretary: { skin: 'fair', robe: '#2f5a4a', hat: 'cap', hatCol: '#1e1a24', collar: W_, item: letter },
  c11_amb1: { skin: 'fair', robe: '#3f5ab8', hat: 'cap', hatCol: '#e8b84a', moustache: '#5a3a1a', trim: GOLD_, item: 'scroll' },
  c11_amb2: { skin: 'tan', robe: '#6a2a7a', hat: 'cap', hatCol: '#1e1a24', beard: '#2a1c18', collar: W_, item: 'scroll' },
  c11_amb3: { skin: 'fair', robe: '#2f7a5a', hat: 'cap', hatCol: '#b8312a', beard: '#c8c8c8', trim: GOLD_, item: 'scroll' },
  c11_captain: { skin: 'tan', tunic: '#b8312a', legs: '#3a3a52', armor: true, hat: 'helmet', moustache: '#2a1c18', item: pike, boots: '#2a1c18' },
  c11_leonardo: { skin: 'fair', robe: '#a85a6a', hat: 'cap', hatCol: '#5a2a3a', beard: '#e0e0e0', beard2: 1, hair: '#e0e0e0', item: brushPot },
  c11_michelangelo: { skin: 'tan', tunic: '#8a7a6a', legs: '#4a3a2a', vest: '#c8c0b0', hat: 'default', hair: '#2a1c18', beard: '#2a1c18', item: chisel },
  c11_machiavelli: { skin: 'fair', robe: '#1e1a24', vest: '#9a1a2a', hat: 'cap', hatCol: '#1e1a24', collar: W_, item: 'book' },
  c11_petrarch: { skin: 'fair', robe: '#b8312a', hat: 'hood', hatCol: '#9a1a2a', item: 'book' },
  c11_boccaccio: { skin: 'fair', robe: '#6a4a2a', hat: 'cap', hatCol: '#2f5a4a', item: quill },
  c11_banker: { skin: 'tan', robe: '#2f5a3a', hat: 'cap', hatCol: '#1e1a24', moustache: '#2a1c18', trim: GOLD_, sash: GOLD_, item: purse },
  // England
  c11_schoolmaster: { skin: 'fair', robe: '#1e1a24', hat: 'cap', hatCol: '#1e1a24', beard: '#8a8a8a', collar: W_, item: 'book' },
  c11_herald: { skin: 'fair', tunic: '#b8312a', legs: '#3a3a52', trim: GOLD_, hat: 'cap', hatCol: '#1e1a24', moustache: '#8a5a2a', item: 'scroll' },
  c11_player: { skin: 'fair', tunic: '#d8a83a', legs: '#5a2a5a', hat: 'cap', hatCol: '#3f6ab8', hair: '#8a5a2a', collar: W_, item: 'scroll' },
  c11_farmer: { skin: 'tan', tunic: '#7a6a50', legs: '#5a4630', hat: 'brim', hatCol: '#8a6a3a', beard: '#5a3a1a', item: spade },
  c11_beggar: { skin: 'tan', tunic: '#6a6050', legs: '#4a4038', hat: 'hood', hatCol: '#5a5040', beard: '#7a7a7a', item: 'staff' },
  c11_widow: { skin: 'pale', robe: '#3a3440', hat: coifW('#d8d0c0') },
  c11_leveler: { skin: 'fair', tunic: '#c8a870', legs: '#4a4038', hat: 'brim', hatCol: '#2a2a3a', hair: '#6a4a2a', sash: '#3f8a6a', item: pamphlet, boots: '#3a2a20' },
  c11_apprentice: { skin: 'fair', tunic: '#a8906a', legs: '#5a4630', vest: '#d8d0c0', hat: 'cap', hatCol: '#3a3448', hair: '#8a5a2a', item: 'hammer' },
  c11_laborer: { skin: 'tan', tunic: '#7a6a5a', legs: '#4a3a2a', hat: 'band', hatCol: '#b8312a', hair: '#3a2a22', item: spade },
  c11_weaverwidow: { skin: 'fair', robe: '#5a5a6a', hat: coifW(), item: woolItem },
  c11_agitator: { skin: 'fair', tunic: '#c8a870', legs: '#3a3a52', armor: true, hat: 'brim', hatCol: '#3a3440', moustache: '#5a3a1a', sash: '#b8312a', item: 'musket', boots: '#3a2a20' },
  c11_soldier: { skin: 'fair', tunic: '#b8312a', legs: '#3a3a52', armor: true, hat: 'helmet', moustache: '#3a2a22', item: pike, boots: '#2a1c18' },
  c11_pamphleteer: { skin: 'fair', robe: '#3a3440', hat: steeple(), collar: W_, item: pamphlet },
  c11_hunter: { skin: 'fair', robe: '#1e1a24', hat: steeple(), moustache: '#3a2a22', collar: W_, item: 'book', boots: '#1e1a24' },
  // London
  c11_newsman: { skin: 'fair', tunic: '#5a4a6a', legs: '#3a3a3a', vest: '#c8a870', hat: 'brim', hatCol: '#2a2a3a', hair: '#8a5a2a', item: sheets },
  c11_cunning: { skin: 'tan', robe: '#5a4a30', hat: 'hood', hatCol: '#4a3a24', beard: '#a8a8a8', beard2: 1, item: stick },
  c11_newton: { skin: 'fair', robe: '#2a2a3a', hat: wig('#d8d0c0'), collar: W_, item: 'book' },
  c11_astronomer: { skin: 'fair', beard: '#a8a0a0', robe: '#2f4a7a', hat: wig('#8a5a2a'), collar: W_, item: spyglass },
  c11_astrologer: { skin: 'fair', robe: '#5a2a6a', hat: 'wizard', hatCol: '#3a1a4a', beard: '#2a1c18', beard2: 1, item: 'scroll' },
  c11_lecturer: { skin: 'fair', robe: '#1e1a24', hat: wig('#e8e0d0'), collar: W_, item: 'book' },
  c11_physician: { skin: 'fair', robe: '#2a2a3a', hat: wig('#6a4a2a'), collar: W_, item: glasses },
  c11_healer: { skin: 'tan', robe: '#6a5a40', hat: coifW('#e8dcc8'), item: herbs },
  c11_skeptic: { skin: 'fair', tunic: '#3f6a8a', legs: '#2a2a3a', vest: '#e8dcc0', hat: wig('#a8784a'), item: 'book' },
  c11_schoolman: { skin: 'fair', robe: '#3a3448', hat: docCap(), beard: '#e0e0e0', beard2: 1, item: 'book' },
  c11_insurer: { skin: 'fair', robe: '#5a3a2a', vest: '#e8b84a', hat: wig('#5a3a2a'), collar: W_, item: purse },
  c11_magistrate: { skin: 'fair', robe: '#9a1a2a', hat: wig('#f1ece0'), collar: W_, trim: '#f1ece0', item: 'scroll' },
  c11_locke: { skin: 'fair', robe: '#2a2a3a', hat: 'longhair', hair: '#a8a098', collar: W_, item: 'book' },
  c11_deist: { skin: 'fair', robe: '#3f5a5a', hat: wig('#c8c0b0'), collar: W_, item: 'book' },
  c11_bookseller: { skin: 'fair', tunic: '#7a5a3a', legs: '#3a3a3a', vest: '#d8d0c0', hat: 'cap', hatCol: '#3a3448', moustache: '#5a3a1a', item: 'book' },
  // France
  c11_louis: { skin: 'fair', robe: '#2a3a9a', vest: '#f1ece0', hat: wig('#2a1c18'), trim: GOLD_, collar: '#f1ece0', sash: GOLD_, item: sceptre },
  c11_chamberlain: { skin: 'fair', robe: '#6a2a3a', hat: wig('#e8e0d0'), trim: GOLD_, collar: W_, item: invite },
  c11_noble1: { skin: 'fair', robe: '#b85a8a', vest: '#f1ece0', hat: wig('#c8a060'), moustache: '#6a4a2a', trim: GOLD_, item: 'sword' },
  c11_duke: { skin: 'fair', robe: '#2f6a4a', hat: tricorn('#1c3c24', '#e8b84a'), moustache: '#5a3a1a', trim: GOLD_, item: 'sword' },
  c11_noble2: { skin: 'fair', hair: '#5a3a22', robe: '#3f8a8a', hat: 'longhair', trim: GOLD_, sash: '#f1ece0' },
  c11_noble3: { skin: 'pale', robe: '#7a2a7a', hat: wig('#a8a0a8'), beard: '#3a2a22', trim: GOLD_, collar: '#f1ece0' },
  c11_minister: { skin: 'fair', robe: '#1e1a24', hat: wig('#3a2a22'), collar: W_, item: 'book' },
  c11_academic: { skin: 'fair', robe: '#2a3a5a', hat: wig('#e8e0d0'), collar: W_, item: spyglass },
  c11_officer: { skin: 'fair', tunic: '#3f5ab8', legs: '#f1ece0', hat: tricorn('#1e1a24', '#8a5a2a'), trim: GOLD_, sash: '#b8312a', item: 'musket', boots: '#1e1a24' },
  c11_intendant: { skin: 'fair', robe: '#4a3a5a', hat: wig('#8a7a6a'), collar: W_, item: 'scroll' },
  c11_armenian: { skin: 'tan', robe: '#7a3a2a', hat: 'fur', beard: '#1e1a24', beard2: 1, sash: GOLD_, item: 'hammer' },
  c11_huguenot: { skin: 'fair', tunic: '#3a3440', legs: '#2a2a3a', hat: 'brim', hatCol: '#1e1a24', beard: '#5a3a1a', collar: W_, item: 'book' },
  c11_debater: { skin: 'fair', tunic: '#7a3a2a', legs: '#3a3a3a', vest: '#e8dcc0', hat: tricorn('#2a2a3a', '#d8d0c0'), item: cup },
  c11_censor: { skin: 'fair', robe: '#5a5a6a', hat: wig('#f1ece0'), collar: W_, item: 'staff' },
  c11_diderot: { skin: 'fair', tunic: '#7a5a3a', legs: '#3a3a3a', vest: '#c8a870', hat: 'default', hair: '#8a8078', item: 'book' },
  c11_beaumere: { skin: 'pale', robe: '#3f6ab8', hat: 'longhair', hair: '#c8a060', collar: '#f1ece0', trim: '#f1ece0', item: quill },
  c11_mother: { skin: 'fair', robe: '#8a6a7a', hat: coifW(), item: 'book' },
  c11_reader: { skin: 'tan', robe: '#5a7a5a', hat: coifW('#e8dcc8'), item: 'book' },
  c11_grocer: { skin: 'fair', tunic: '#5a6a4a', legs: '#3a3a3a', vest: '#f1ece0', hat: 'cap', hatCol: '#f1ece0', moustache: '#5a3a1a', item: cup },
  c11_acrobat: { skin: 'tan', tunic: '#b8312a', legs: '#f1ece0', hat: 'band', hatCol: GOLD_, hair: '#2a1c18', sash: GOLD_ },
  c11_jurist: { skin: 'fair', robe: '#1e1a24', hat: wig('#e8e0d0'), collar: W_, item: 'scroll' },
  // Northern England, 1730s
  c11_merchant: { skin: 'fair', tunic: '#3f5a3a', legs: '#3a3a3a', vest: '#c8a870', hat: tricorn('#2a2a3a', '#8a5a2a'), item: woolItem, boots: '#2a1c18' },
  c11_manufacturer: { skin: 'fair', tunic: '#5a3a5a', legs: '#2a2a3a', vest: '#e8dcc0', hat: tricorn('#1e1a24', '#d8d0c0'), item: 'scroll', boots: '#2a1c18' },
  c11_maker: { skin: 'tan', tunic: '#8a7a5a', legs: '#4a3a2a', vest: '#d8d0c0', hat: 'cap', hatCol: '#5a4a3a', hair: '#5a3a1a', item: woolItem },
  c11_kay: { skin: 'fair', tunic: '#4a4a6a', legs: '#3a3a3a', vest: '#c8a870', hat: wig('#8a6a4a'), item: shuttle },
  c11_reformer: { skin: 'fair', beard: '#a8a0a0', robe: '#2a2a3a', hat: tricorn('#1e1a24', '#e8e0d0'), collar: W_, item: 'book' },
  c11_potatofarmer: { skin: 'tan', tunic: '#7a6a50', legs: '#5a4630', hat: 'brim', hatCol: '#6a5a3a', beard: '#6a4a2a', item: potato },
  c11_preacher: { skin: 'fair', robe: '#1e1a24', hat: 'longhair', hair: '#c8c0b8', collar: W_, item: 'book' },
  c11_couple2: { skin: 'fair', robe: '#7a5a6a', hat: coifW(), item: 'book' },
  c11_weaver1: { skin: 'fair', tunic: '#6a5a4a', legs: '#4a3a2a', hat: 'cap', hatCol: '#3a3448', hair: '#6a4a2a', item: woolItem },
  c11_weaver2: { skin: 'tan', robe: '#5a6a7a', hat: coifW(), item: woolItem },
  c11_weaver3: { skin: 'fair', tunic: '#7a6a4a', legs: '#3a3a3a', hat: 'longhair', hair: '#c8a060', item: shuttle },
  c11_spinner: { skin: 'tan', robe: '#8a2a34', hat: coifW('#e8dcc8'), item: woolItem },
  c11_weaver4: { skin: 'brown', beard: '#c8c8c8', hatCol: '#6a5a4a', robe: '#8a5a4a', hat: 'cap', item: woolItem },
};

// ---------------------------------------------------------------- boss

// The Thirty Years' War: one giant made of two armies that fought over religion,
// pikes and muskets, smoke and burning fields behind.
function paintBoss(scene) {
  tex(scene, 'c11_war', 64, 64, ({ R, E, A }) => {
    E('#1a0c2a', 32, 61, 26, 3, 0.35);
    A('#ff8a2a', 0.35, 0, 30, 64, 6); A('#c8c0b8', 0.3, 2, 18, 14, 10); A('#c8c0b8', 0.3, 48, 16, 14, 10);
    // banners of the two sides
    R(WOOD, 6, 2, 2, 40); R('#f1ece0', 8, 3, 12, 9); R('#e8b84a', 13, 4, 2, 7); R('#e8b84a', 10, 6, 8, 2);
    R(WOOD, 56, 2, 2, 40); R('#2a3a6a', 44, 3, 12, 9); R('#f1ece0', 47, 5, 6, 5);
    // a buff coat, steel breastplate, sashes of both colours
    R('#c8a870', 14, 26, 36, 28); R(sh('#c8a870', 0.8), 14, 26, 4, 28); R(sh('#c8a870', -1), 46, 26, 4, 28);
    R(STEEL, 20, 28, 24, 16); R(sh(STEEL, 0.8), 20, 28, 4, 16); R(sh(STEEL, -1), 40, 28, 4, 16);
    for (let i = 0; i < 8; i++) { R('#b8312a', 16 + i * 3, 30 + i * 2, 3, 2); R('#3f5ab8', 46 - i * 3, 30 + i * 2, 3, 2); }
    R('#4a3a2a', 14, 44, 36, 3);
    // arms: a pike and a smoking musket
    R('#c8a870', 6, 28, 8, 14); R(STEEL, 6, 40, 8, 3); R(WOOD, 4, 0, 2, 48); R(STEEL, 3, -1, 4, 5);
    R('#c8a870', 50, 28, 8, 14); R(STEEL, 50, 40, 8, 3); R(WOOD, 50, 40, 12, 3); R('#4a4450', 58, 37, 6, 3);
    A('#c8c0b8', 0.5, 58, 30, 6, 6);
    // a steel helmet with a brim, glowing eyes, a plume
    E(STEEL, 32, 16, 10, 8); R(STEEL, 18, 20, 28, 3); R(sh(STEEL, -1), 38, 10, 4, 10); R(sh(STEEL, 0.9), 24, 10, 3, 8);
    R('#140a12', 24, 23, 16, 6); R('#ff5a3a', 27, 25, 2, 1); R('#ff5a3a', 35, 25, 2, 1);
    for (let i = 0; i < 6; i++) { R('#b8312a', 34 + i, 8 - i, 2, 2); R('#f1ece0', 36 + i, 9 - i, 1, 1); }
    // boots planted in a burnt field
    R('#2a1c18', 18, 54, 10, 8); R('#2a1c18', 36, 54, 10, 8); R('#5a3a24', 10, 61, 44, 2);
  });
}

export function paintArt(scene) {
  if (scene.textures.exists('c11_war')) return;
  paintWittenberg(scene);
  paintFlorence(scene);
  paintEngland(scene);
  paintLondon(scene);
  paintFrance(scene);
  paintYorkshire(scene);
  paintSmall(scene);
  paintBoss(scene);
  paintPeople(scene, CAST);
}

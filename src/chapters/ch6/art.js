// Chapter 6 art: every building, prop and person in Europe in the Mongol Era,
// painted in code at boot (no image files to load).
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

// ---------------------------------------------------------------- London

function paintLondon(scene) {
  // The hall where Parliament meets: a long stone hall, big windows, a slate roof, two towers.
  tex(scene, 'c6_parliament', 192, 120, p => {
    const { R, A, cast, ashlar, slope, gothic, door, steps, block } = p;
    cast(16, 116, 168, 6);
    ashlar(STONE, 22, 64, 148, 52);
    for (let i = 0; i < 6; i++) gothic(30 + i * 22, 72, 8, 22);
    door(88, 90, 16, 26, '#5a3420');
    A('#1a0c2a', 0.25, 86, 88, 20, 2);
    slope(SLATE, 16, 38, 160, 24, { inset: 10 });
    // corner towers with battlements
    for (const tx of [6, 166]) {
      ashlar(sh(STONE, -0.2), tx, 30, 22, 86);
      for (let i = 0; i < 22; i += 6) block(STONE, tx + i, 24, 4, 6);
      gothic(tx + 7, 46, 8, 16);
      R('#1a1420', tx + 9, 84, 4, 8);
    }
    // the royal banner
    R('#4a3020', 95, 8, 2, 32); R('#b8312a', 97, 10, 14, 9); R(GOLD_, 101, 12, 5, 4); R(sh('#b8312a', -1), 97, 18, 14, 1);
    steps(LIMESTONE, 86, 114, 20, 1);
  });
  // A stone church with a tower and the city's mechanical clock.
  tex(scene, 'c6_church', 150, 140, p => {
    const { R, E, A, cast, ashlar, slope, gothic, door, gable } = p;
    cast(10, 136, 130, 6);
    ashlar(LIMESTONE, 12, 86, 86, 50);
    slope(SLATE, 8, 64, 94, 22, { inset: 8 });
    for (let i = 0; i < 3; i++) gothic(22 + i * 26, 98, 8, 22);
    door(48, 112, 14, 24, '#5a3420');
    // tower
    ashlar(sh(LIMESTONE, -0.15), 98, 40, 36, 96);
    gable(SLATE, 116, 8, 40, 32);
    gothic(110, 100, 10, 22);
    // the clock face, with its hands
    E('#3a3448', 116, 62, 12, 12); E('#f4ead0', 116, 62, 10, 10); E('#ffffff', 113, 59, 4, 4, 0.5);
    for (let a = 0; a < 12; a++) R('#3a3448', 116 + Math.round(Math.cos(a / 6 * Math.PI) * 8), 62 + Math.round(Math.sin(a / 6 * Math.PI) * 8), 1, 1);
    R('#1a1420', 116, 54, 1, 8); R('#1a1420', 116, 62, 6, 1); E(GOLD_, 116.5, 62.5, 1.5, 1.5);
    R(GOLD_, 104, 74, 24, 1); A('#1a0c2a', 0.3, 98, 40, 36, 3);
    // bells behind louvres
    for (let i = 0; i < 3; i++) R('#2a2430', 104 + i * 9, 80, 6, 10);
  });
  // The guildhall: stone below, timber above, a big door for meetings.
  tex(scene, 'c6_guildhall', 124, 92, p => {
    const { R, A, cast, ashlar, timber, slope, gothic, door, steps } = p;
    cast(8, 88, 110, 5);
    ashlar(STONE, 8, 60, 108, 28);
    door(54, 64, 16, 24, '#5a3420');
    for (const x of [18, 36, 84, 100]) gothic(x, 64, 6, 14);
    timber(6, 38, 112, 22, PLASTER, OAK, { step: 8 });
    for (const x of [16, 40, 72, 96]) { R('#3a2a3a', x, 44, 8, 10); R('#e8b84a', x + 1, 45, 2, 8); A('#ffd58a', 0.4, x + 1, 45, 6, 8); }
    slope(CLAY, 2, 16, 120, 20, { inset: 8 });
    // the guild's sign: a bale of wool
    R(OAK, 70, 62, 14, 1); R('#f1ece0', 74, 63, 7, 6); R(sh('#f1ece0', -0.8), 79, 63, 2, 6); R('#8a6a3a', 74, 65, 7, 1);
    steps(STONE, 54, 86, 16, 1);
  });
  // a clothier's shop: half-timbered, the upper floor jutting out over the street
  tex(scene, 'c6_shop', 56, 64, p => {
    const { R, A, E, cast, timber, gable, door, block } = p;
    cast(4, 60, 48, 4);
    timber(6, 40, 44, 20, PLASTER, OAK, { mid: false, step: 11 });
    R('#2a1c18', 10, 46, 14, 10); for (const [i, c] of [[11, '#e8dcc0'], [15, '#5a7a3a'], [19, '#8a3a4a']]) { R(c, i, 48, 3, 7); R(sh(c, 0.8), i, 48, 1, 7); E(sh(c, -0.6), i + 1.5, 48, 1.5, 1); }   // rolls of cloth for sale
    door(30, 44, 12, 16, '#6a3a24');
    timber(3, 22, 50, 18, '#e6d8b8', OAK, { step: 8 });
    R('#3a2a3a', 10, 27, 7, 7); R('#3a2a3a', 38, 27, 7, 7); A('#ffd58a', 0.35, 11, 28, 5, 5);
    gable(CLAY, 28, 2, 54, 20);
    A('#1a0c2a', 0.35, 3, 40, 50, 3);
    block(OAK, 44, 20, 8, 2); R('#f1ece0', 46, 22, 5, 4);   // shop sign
  });
  tex(scene, 'c6_house', 56, 62, p => {
    const { R, A, cast, timber, gable, door } = p;
    cast(4, 58, 48, 4);
    timber(6, 22, 44, 36, '#efe4c8', OAK, { step: 11 });
    door(22, 42, 11, 16, '#6a3a24');
    for (const x of [10, 38]) { R('#3a2a3a', x, 28, 7, 8); R(OAK, x + 3, 28, 1, 8); A('#ffd58a', 0.3, x + 1, 29, 2, 6); }
    R('#3a2a3a', 10, 46, 7, 7); R('#3a2a3a', 38, 46, 7, 7);
    gable(SLATE, 28, 2, 52, 20);
    R('#6a5a50', 40, 0, 5, 10); R(sh('#6a5a50', 0.6), 40, 0, 2, 10);   // chimney
  });
  // a wooden crane on the wharf, with a bale on its rope
  tex(scene, 'c6_crane', 30, 44, p => {
    const { R, E, cast } = p;
    cast(2, 42, 22, 2);
    R(OAK, 8, 6, 4, 36); R(sh(OAK, 0.8), 8, 6, 1, 36); R(OAK, 8, 6, 20, 3); R(OAK, 12, 12, 10, 2);
    R('#c9a870', 25, 9, 1, 18); R('#f1ece0', 22, 27, 7, 6); R(sh('#f1ece0', -0.8), 27, 27, 2, 6);
    E('#6a4a30', 10, 36, 6, 5); E(sh('#6a4a30', -0.6), 12, 37, 3, 3);
  });
  tex(scene, 'c6_none', 2, 2, () => {}, { noLine: true });
  // a plague pit: freshly dug earth and a rough wooden cross
  tex(scene, 'c6_pit', 44, 26, p => {
    const { R, E, A } = p;
    E('#5a4030', 22, 16, 20, 8); E(sh('#5a4030', 0.6), 18, 13, 12, 4); E('#1e1410', 22, 18, 13, 5); A('#000000', 0.3, 12, 18, 20, 3);
    for (let i = 0; i < 8; i++) R('#7a5a40', 4 + i * 5, 8 + (i % 3), 2, 2);
    R(OAK, 36, 0, 2, 14); R(OAK, 33, 3, 8, 2);
    R('#8a8070', 6, 4, 1, 10); R('#8a8070', 4, 4, 5, 2);   // a spade stuck in the earth
  });
  // the market cross
  tex(scene, 'c6_cross', 16, 34, p => {
    const { R, cast, block, steps } = p;
    cast(2, 32, 12, 2);
    steps(STONE, 4, 28, 8, 2);
    block(LIMESTONE, 6, 6, 4, 22); block(LIMESTONE, 2, 9, 12, 4);
    R(sh(LIMESTONE, 1), 6, 6, 1, 22);
  });
  // a lantern on a post
  tex(scene, 'c6_lamp', 12, 30, p => {
    const { R, A, E, cast } = p;
    cast(1, 29, 9, 1);
    R(OAK, 5, 10, 2, 19); R('#2a2430', 2, 2, 8, 9); R('#ffd58a', 3, 4, 6, 6); A('#ffffff', 0.5, 4, 5, 2, 3); R('#2a2430', 1, 1, 10, 2);
  });
}

// ---------------------------------------------------------------- England, 1100s

function paintEngland(scene) {
  tex(scene, 'c6_cottage', 56, 54, p => {
    const { R, A, cast, timber, thatch, door } = p;
    cast(4, 50, 48, 4);
    timber(8, 28, 40, 22, '#e8dcb8', '#5a3a26', { mid: false, step: 13 });
    door(23, 36, 10, 14, '#6a4a2a');
    R('#3a2a3a', 12, 33, 6, 6); R('#3a2a3a', 38, 33, 6, 6);
    thatch(STRAW, 2, 6, 52, 24, { peak: 0.38 });
  });
  // the merchants' feast hall, lit up inside
  tex(scene, 'c6_feasthall', 124, 86, p => {
    const { R, A, E, cast, timber, slope, door, ashlar } = p;
    cast(8, 82, 110, 5);
    ashlar(STONE, 10, 66, 104, 16);
    timber(10, 38, 104, 28, PLASTER, OAK, { step: 10 });
    door(54, 54, 16, 28, '#5a3420', true);
    for (const x of [18, 36, 80, 98]) { R('#3a2a3a', x, 44, 8, 12); R('#ffc860', x + 1, 45, 6, 10); A('#ffffff', 0.4, x + 1, 45, 2, 4); }
    slope(CLAY, 4, 16, 116, 20, { inset: 8 });
    R('#6a5a50', 90, 2, 7, 14); A('#c8c0b8', 0.5, 90, 0, 8, 3);
    // a banner and a barrel by the door
    R('#b8312a', 40, 42, 8, 12); R(GOLD_, 42, 46, 4, 4); E('#8a5a36', 80, 77, 5, 5); R('#4a3020', 75, 74, 10, 1);
  });
  tex(scene, 'c6_chapel', 88, 94, p => {
    const { R, cast, ashlar, slope, gothic, door, gable } = p;
    cast(6, 90, 78, 5);
    ashlar(LIMESTONE, 10, 50, 68, 40);
    gothic(20, 58, 7, 18); gothic(61, 58, 7, 18);
    door(37, 66, 14, 24, '#5a3420');
    gable(SLATE, 44, 22, 76, 28, { cross: GOLD_ });
    gothic(40, 32, 8, 12, { glow: 0.4 });
  });
  // a small roadside shrine to a saint
  tex(scene, 'c6_shrine', 22, 30, p => {
    const { R, A, cast, ashlar, gable } = p;
    cast(2, 29, 18, 2);
    ashlar(STONE, 4, 12, 14, 17, { course: 3 });
    R('#2a2232', 8, 15, 6, 9); R('#3f6ab8', 9, 16, 4, 7); R('#f4d8b8', 10, 17, 2, 2); A('#ffe6a8', 0.5, 9, 16, 4, 3);
    gable(SLATE, 11, 3, 18, 9, { cross: GOLD_ });
  });
  tex(scene, 'c6_hut', 56, 46, p => {
    const { R, cast, thatch, planks } = p;
    cast(4, 43, 48, 4);
    planks('#6a4a30', 12, 26, 32, 17);
    R('#1a1018', 24, 31, 9, 12);
    thatch('#9a8a58', 4, 4, 48, 24, { peak: 0.44 });
  });
  // a hermit's small fire
  tex(scene, 'c6_fire', 18, 16, p => {
    const { R, E, A } = p;
    E('#1a0c2a', 9, 14, 8, 2, 0.3);
    R('#5a3a26', 2, 12, 14, 2); R('#6a4a30', 4, 11, 10, 2);
    E('#ff8a2a', 9, 8, 4, 5); E('#ffd860', 9, 9, 2.5, 3); R('#ffffff', 8, 9, 2, 2);
    A('#ff8a2a', 0.5, 7, 1, 4, 3);
  }, { noLine: true });
}

// ---------------------------------------------------------------- Constantinople

function paintByzantium(scene) {
  // the great domed church: a huge central dome, half domes and buttresses
  tex(scene, 'c6_bigchurch', 216, 150, p => {
    const { R, A, cast, bricks, dome, block, door, steps } = p;
    const BR = '#c89a78', DOME = '#8a9aa8';
    cast(10, 146, 196, 7);
    bricks(BR, 12, 92, 192, 54);
    for (let i = 0; i < 9; i++) { R('#2a2232', 22 + i * 20, 104, 8, 16); R('#e8c860', 23 + i * 20, 105, 6, 4); A('#ffe6a8', 0.3, 23 + i * 20, 105, 2, 14); }
    door(98, 116, 20, 30, '#5a3420');
    bricks(sh(BR, 0.2), 40, 62, 136, 30);
    for (let i = 0; i < 12; i++) { R('#2a2232', 48 + i * 10, 70, 5, 10); A('#ffe6a8', 0.4, 48 + i * 10, 70, 2, 10); }
    dome(DOME, 64, 62, 26, 16); dome(DOME, 152, 62, 26, 16);
    bricks(sh(BR, 0.3), 74, 40, 68, 22);
    for (let i = 0; i < 10; i++) R('#2a2232', 78 + i * 6.4, 46, 3, 8);
    dome(DOME, 108, 40, 40, 30);
    R(GOLD_, 107, 2, 2, 8); R(GOLD_, 104, 4, 8, 2);
    for (const x of [12, 196]) block(sh(BR, -0.3), x, 70, 8, 76);
    steps(LIMESTONE, 96, 144, 24, 1);
  });
  // the mosaic wall of Christ the Redeemer, torn apart or mended
  const mosaic = (whole) => p => {
    const { R, A, E, cast, bricks, block } = p;
    cast(4, 62, 108, 4);
    bricks('#c89a78', 6, 8, 104, 56);
    block('#6a5048', 30, 4, 56, 56);
    // gold ground
    for (let j = 8; j < 56; j += 2) for (let i = 34; i < 82; i += 2) R(hash(i, j, 3) < 0.5 ? '#e8b84a' : '#d8a43a', i, j, 2, 2);
    // halo, face, robes, raised hand
    E('#f4d27a', 58, 22, 11, 11); E('#b8312a', 58, 22, 9, 9, 0.6);
    E('#e8c0a0', 58, 23, 6, 7); R('#4a3020', 52, 16, 12, 4); R('#4a3020', 52, 20, 2, 8); R('#4a3020', 62, 20, 2, 8); R('#4a3020', 55, 28, 6, 3);
    R('#2a2232', 55, 22, 2, 1); R('#2a2232', 60, 22, 2, 1);
    R('#3f5ab8', 46, 32, 24, 24); R('#8a2a3a', 52, 32, 12, 24); R(GOLD_, 57, 32, 2, 24);
    R('#e8c0a0', 40, 32, 5, 5); R('#3f5ab8', 40, 37, 6, 8);
    R('#f1ece0', 66, 38, 8, 10); R('#8a2a3a', 67, 40, 6, 1); R('#8a2a3a', 67, 43, 6, 1);   // the book
    // small tiles glinting
    for (let i = 0; i < 30; i++) A('#ffffff', 0.5, 34 + Math.floor(hash(i, 1, 9) * 48), 8 + Math.floor(hash(i, 2, 9) * 46), 1, 1);
    if (!whole) {
      // five holes where tiles were torn out, and scratches
      for (const [x, y] of [[40, 14], [70, 18], [48, 42], [64, 50], [36, 50]]) { R('#4a3a34', x, y, 6, 6); R('#2a2224', x + 1, y + 1, 4, 4); }
      for (let i = 0; i < 6; i++) R('#7a6a60', 34 + i * 8, 26 + (i % 3) * 7, 5, 1);
    }
    A('#1a0c2a', 0.3, 30, 4, 56, 3);
  };
  tex(scene, 'c6_mosaic', 116, 66, mosaic(false));
  tex(scene, 'c6_mosaic_whole', 116, 66, mosaic(true));
  tex(scene, 'c6_column', 18, 52, p => {
    const { R, cast, block } = p;
    cast(2, 50, 14, 2);
    block(LIMESTONE, 2, 44, 14, 6); block('#d8d0c0', 5, 6, 8, 38); R(sh('#d8d0c0', 1), 5, 6, 2, 38);
    for (let j = 10; j < 42; j += 6) R(sh('#d8d0c0', -0.6), 6, j, 6, 1);
    block(LIMESTONE, 3, 2, 12, 4); R(GOLD_, 8, 0, 2, 2);
  });
  tex(scene, 'c6_byzhouse', 56, 54, p => {
    const { R, A, cast, bricks, wall, block, door } = p;
    cast(4, 50, 48, 4);
    wall('#e0d0b0', 6, 20, 44, 30, 3);
    R('#c89a78', 6, 30, 44, 2); R('#c89a78', 6, 40, 44, 2);
    door(22, 36, 11, 14, '#6a3a24');
    for (const x of [10, 38]) { R('#2a2232', x, 24, 6, 8); E_arch(p, x, 24); }
    block(CLAY, 3, 14, 50, 6); for (let i = 5; i < 52; i += 4) R(sh(CLAY, -0.8), i, 15, 1, 4);
  });
}
function E_arch(p, x, y) { p.E('#2a2232', x + 3, y + 1, 3, 2); }

// ---------------------------------------------------------------- Russia

function paintRussia(scene) {
  // Moscow: a wooden wall, a gate tower and a little church. Rebuilt in stone and gold once tribute flows.
  const moscow = (rich) => p => {
    const { R, A, E, cast, logs, ashlar, onion, gable, door, block } = p;
    cast(8, 108, 140, 6);
    const W = rich ? '#e8dcd0' : LOG;
    // church behind the wall
    const cw = rich ? '#f1ece0' : '#a8784a';
    (rich ? ashlar : logs)(cw, 40, 42, 76, 40);
    onion(rich ? GOLD_ : '#6a8aa8', 78, 42, rich ? 14 : 10, { stripes: !rich });
    if (rich) { onion('#3f6ab8', 50, 46, 8, { stripes: true }); onion('#2f8a6a', 106, 46, 8, { stripes: true }); }
    // the wall
    if (rich) ashlar('#d8c8b8', 4, 74, 148, 34); else logs(W, 4, 76, 148, 32);
    for (let i = 4; i < 152; i += 8) block(rich ? '#b8312a' : sh(LOG, -0.3), i, rich ? 68 : 72, 5, rich ? 6 : 4);
    // gate tower
    (rich ? ashlar : logs)(rich ? '#c8463a' : sh(LOG, 0.2), 62, 56, 32, 52);
    door(70, 84, 16, 24, '#3a2a20', true);
    gable(rich ? '#3f8a6a' : '#5a4a3a', 78, 34, 38, 22);
    if (rich) { R(GOLD_, 77, 22, 2, 12); R(GOLD_, 74, 25, 8, 2); }
    // banners and smoke
    R('#2a2430', 20, 50, 2, 26); R(rich ? '#b8312a' : '#8a7a5a', 22, 52, 10, 7);
    if (!rich) { A('#c8c0b8', 0.35, 120, 40, 6, 20); A('#c8c0b8', 0.25, 118, 30, 6, 10); R('#5a4a3a', 122, 58, 6, 18); }
  };
  tex(scene, 'c6_moscow', 156, 112, moscow(false));
  tex(scene, 'c6_moscow_new', 156, 112, moscow(true));
  // a wooden church with onion domes
  tex(scene, 'c6_rchurch', 92, 116, p => {
    const { R, A, cast, logs, onion, gable, door } = p;
    cast(6, 112, 80, 5);
    logs('#a8784a', 14, 64, 64, 48);
    door(38, 88, 16, 24, '#5a3420');
    R('#2a2232', 22, 74, 6, 10); R('#2a2232', 64, 74, 6, 10); A('#ffd58a', 0.4, 22, 74, 3, 10);
    gable('#5a6a7a', 46, 44, 72, 20);
    logs('#9a6a40', 36, 28, 20, 18);
    onion('#3f6ab8', 46, 28, 9, { stripes: true });
    onion('#2f8a6a', 20, 54, 6); onion('#2f8a6a', 72, 54, 6);
  });
  tex(scene, 'c6_izba', 56, 52, p => {
    const { R, A, cast, logs, gable, door } = p;
    cast(4, 48, 48, 4);
    logs(LOG, 6, 24, 44, 24);
    door(22, 34, 11, 14, '#5a3a24');
    for (const x of [10, 38]) { R('#f1ece0', x - 1, 29, 8, 8); R('#2a2232', x, 30, 6, 6); R('#b8312a', x - 1, 28, 8, 1); A('#ffd58a', 0.4, x, 30, 3, 6); }
    gable('#6a5a4a', 28, 4, 52, 20);
    R('#c8463a', 26, 10, 4, 4);
  });
  // the Tatar official's great felt tent
  tex(scene, 'c6_tatartent', 88, 62, p => {
    const { R, E, A, cast } = p;
    cast(6, 58, 76, 5);
    const F = '#e8dcc8';
    R(F, 10, 30, 68, 28); R(sh(F, 0.7), 10, 30, 8, 28); R(sh(F, -0.8), 66, 30, 12, 28);
    for (let j = 0; j < 22; j++) { const hw = 6 + j * 1.6; R(j < 8 ? sh(F, 0.4) : F, 44 - hw, 8 + j, hw * 2, 1); R(sh(F, -0.7), 44 + hw - 6, 8 + j, 6, 1); }
    R('#b8312a', 10, 36, 68, 3); R(GOLD_, 10, 37, 68, 1); R('#3f6ab8', 10, 48, 68, 2);
    R('#2a1c18', 38, 40, 12, 18); R('#b8312a', 36, 38, 16, 3);
    R('#5a4030', 43, 2, 2, 8); R(GOLD_, 42, 0, 4, 3);
  });
}

// ---------------------------------------------------------------- France

function paintFrance(scene) {
  // Notre-Dame of Amiens. Unfinished: one tower missing, scaffolding and a crane. Done: both towers, a spire, a rose window.
  const cathedral = (done) => p => {
    const { R, A, E, cast, ashlar, slope, gothic, door, gable, block } = p;
    const L = '#e0d4b8';
    cast(8, 186, 200, 8);
    // nave behind
    ashlar(sh(L, -0.1), 40, 86, 136, 100);
    slope(SLATE, 36, 64, 144, 22, { inset: 4 });
    if (done) { R('#3a4454', 147, 4, 3, 62); for (let j = 0; j < 40; j++) R('#4a5466', 148 - Math.round(j / 10), 24 + j, 1 + Math.round(j / 5), 1); }
    // flying buttresses down the sides
    for (const [x, d] of [[16, 1], [186, -1]]) {
      block(L, x, 110, 14, 76);
      for (let j = 0; j < 20; j++) R(sh(L, -0.4), x + (d > 0 ? 14 + j : -j - 1), 112 - j, 2, 2);
    }
    // west front
    ashlar(L, 52, 96, 112, 90);
    for (const x of [62, 96, 130]) {   // three deep portals
      for (let k = 0; k < 4; k++) gothicArch(p, x + k, 150 + k * 2, 24 - k * 2, 36 - k * 2, sh(L, -0.4 - k * 0.2));
      door(x + 6, 164, 12, 22, '#4a2a1c');
    }
    // the rose window
    E('#5a5260', 108, 124, 16, 16); E('#3f6ab8', 108, 124, 14, 14);
    for (let a = 0; a < 16; a++) { const c = a % 2 ? '#b8312a' : '#e8b84a'; E(c, 108 + Math.cos(a / 8 * Math.PI) * 9, 124 + Math.sin(a / 8 * Math.PI) * 9, 2.5, 2.5); }
    E('#f4d27a', 108, 124, 3, 3);
    R(sh(L, -0.6), 52, 142, 112, 2); for (let i = 56; i < 162; i += 8) block(L, i, 138, 5, 4);   // gallery of kings
    // towers
    const tower = (x, h) => {
      ashlar(sh(L, 0.1), x, 186 - h, 34, h);
      gothic(x + 8, 186 - h + 14, 6, 26); gothic(x + 20, 186 - h + 14, 6, 26);
      for (let i = 0; i < 34; i += 6) block(L, x + i, 186 - h - 5, 4, 5);
    };
    tower(40, done ? 160 : 150);
    if (done) tower(142, 150);
    else {
      // the second tower is only half built: scaffolding and a treadwheel crane
      ashlar(sh(L, 0.1), 142, 120, 34, 66);
      for (let i = 0; i < 5; i++) R('#8a6a40', 138 + i * 9, 70, 2, 116);
      for (let j = 0; j < 6; j++) R('#8a6a40', 136, 76 + j * 18, 44, 2);
      R('#6a4a30', 180, 30, 3, 90); R('#6a4a30', 150, 30, 34, 3); R('#c9a870', 155, 33, 1, 30); block(L, 151, 62, 9, 7);
      E('#6a4a30', 186, 112, 10, 10); E(sh('#6a4a30', -0.5), 186, 112, 6, 6);
    }
    A('#1a0c2a', 0.18, 52, 96, 112, 4);
  };
  tex(scene, 'c6_cathedral', 216, 190, cathedral(false));
  tex(scene, 'c6_cathedral_done', 216, 190, cathedral(true));
  // the schools of Paris: a stone hall with a lecture room
  tex(scene, 'c6_school', 90, 82, p => {
    const { R, A, cast, ashlar, slope, gothic, door, steps } = p;
    cast(6, 78, 78, 5);
    ashlar(STONE, 8, 40, 74, 38);
    for (const x of [16, 60]) gothic(x, 48, 8, 18);
    door(36, 54, 18, 24, '#5a3420', true);
    slope(SLATE, 4, 18, 82, 20, { inset: 8 });
    R('#2a1c18', 38, 22, 14, 10); R('#f1ece0', 39, 23, 12, 8); R('#7a2f3a', 44, 23, 2, 8);   // a book over the door
    steps(STONE, 36, 76, 18, 1);
  });
}
function gothicArch(p, x, y, w, h, col) {
  const { R } = p;
  for (let j = 0; j < h; j++) {
    const t = Math.min(1, j / (w * 0.7)), hw = (w / 2) * Math.sqrt(1 - Math.pow(1 - t, 2));
    R(col, Math.round(x + w / 2 - hw), y + j, Math.max(1, Math.round(hw * 2)), 1);
  }
}

// ---------------------------------------------------------------- small things

function paintSmall(scene) {
  const S = (key, w, h, fn, o) => tex(scene, key, w, h, fn, o);
  S('c6_wool', 12, 12, ({ R, E }) => { E('#f1ece0', 6, 6.5, 5, 4.5); E('#ffffff', 4, 5, 2, 2); E('#d8d0c0', 8, 8, 2, 2); R('#8a6a3a', 1, 6, 10, 1); });
  S('c6_goods', 12, 12, ({ R }) => { R('#8a5a36', 1, 3, 10, 8); R(sh('#8a5a36', 0.8), 1, 3, 10, 1); R('#4a3020', 1, 6, 10, 1); R('#4a3020', 5, 3, 1, 8); R('#c9a870', 3, 1, 6, 2); });
  S('c6_alms', 12, 12, ({ R, E }) => { E('#8a6a3a', 6, 7, 5, 4); R('#6a4a2a', 4, 2, 4, 3); R('#e8b84a', 2, 9, 2, 2); R('#e8b84a', 8, 9, 2, 2); R('#fff0a8', 2, 9, 1, 1); });
  S('c6_fur', 12, 12, ({ R, E }) => { E('#8a5a2a', 6, 6, 5, 3.5); E('#b8804a', 5, 5, 3, 2); R('#5a3a1a', 10, 6, 2, 1); R('#5a3a1a', 0, 8, 3, 1); R('#f1ece0', 1, 5, 1, 1); });
  S('c6_tile', 10, 10, ({ R }) => { R('#e8b84a', 1, 1, 8, 8); R('#f4d27a', 1, 1, 8, 2); R('#3f5ab8', 5, 4, 4, 5); R('#b8312a', 1, 6, 4, 3); R('#ffffff', 2, 2, 1, 1); });
  S('c6_candle', 10, 14, ({ R }) => { R('#f1ece0', 3, 5, 4, 8); R('#d8d0c0', 6, 5, 1, 8); R('#2a2232', 4, 3, 1, 2); });
  S('c6_candle_lit', 10, 14, ({ R, A }) => { R('#f1ece0', 3, 5, 4, 8); R('#d8d0c0', 6, 5, 1, 8); R('#ff8a2a', 4, 1, 2, 4); R('#ffe08a', 4, 2, 1, 2); A('#ffd58a', 0.4, 1, 0, 8, 6); });
  S('c6_ripple', 14, 14, ({ E }) => { E('#b06bff', 7, 7, 6, 6, 0.5); E('#c9b8ff', 7, 7, 4, 4); E('#ffffff', 7, 7, 2, 2); });
  S('c6_ball', 9, 9, ({ R, E }) => { E('#3a3440', 4.5, 4.5, 4, 4); E('#7a7488', 3, 3, 1.5, 1.5); R('#ffffff', 2, 2, 1, 1); });
  S('c6_shot', 8, 4, ({ R }) => { R('#ff8a2a', 0, 1, 3, 2); R('#ffe08a', 3, 1, 3, 2); R('#ffffff', 6, 1, 2, 2); });
  S('c6_goal', 13, 11, ({ R }) => {
    R('#ffd75e', 0, 4, 7, 3);
    for (let c = 6; c <= 12; c++) { const h = 12 - c; R('#ffd75e', c, 5 - h, 1, 2 * h + 1); }
    R('#fff2b0', 1, 5, 9, 1);
  });
  [0, 1].forEach(f => S('c6_tear' + (f ? '2' : ''), 22, 30, ({ R, E }) => {
    E('#3a1a6a', 11, 15, 9, 14, 0.5);
    for (let j = 1; j < 29; j++) { const x = 11 + Math.round(Math.sin(j / 3 + f) * 3); R('#b06bff', x - 1, j, 3, 1); R('#ffffff', x, j, 1, 1); }
    for (let i = 0; i < 6; i++) R(i % 2 ? '#c9b8ff' : '#7df0ff', Math.floor(hash(i, f, 1) * 20), Math.floor(hash(i, 4, f) * 28), 1, 1);
  }, { noLine: true }));
}

// ---------------------------------------------------------------- props in hand and hats

const WOOD = '#6a4a30', STEEL = '#b8c0cc', INK = '#1e1a24';
const spade = (P) => { P(WOOD, 21, 6, 1, 18); P(STEEL, 20, 23, 3, 4); P('#ffffff', 20, 23, 1, 2, true); };
const pike = (P) => { P(WOOD, 21, 0, 1, 28); P(STEEL, 20, -3, 3, 4); P('#ffffff', 21, -3, 1, 2, true); };
const gun = (P) => { P(WOOD, 18, 20, 6, 2); P('#4a4450', 22, 18, 5, 2); P(STEEL, 26, 18, 1, 2, true); };
const quill = (P) => { P('#f1ece0', 0, 18, 1, 6); P('#d8d0c0', 1, 17, 1, 4); P(INK, 0, 24, 1, 1, true); };
const purse = (P, E) => { E('#8a6a3a', 1.5, 22.5, 2.5, 2.5); P('#5a3a1a', 0, 19, 3, 1); P('#e8b84a', 1, 22, 1, 1, true); };
const mug = (P) => { P('#8a6a3a', 0, 20, 4, 5); P('#f1ece0', 0, 19, 4, 1); P('#5a3a1a', 4, 21, 1, 3); };
const glasses = (P) => { P('#c9a860', 0, 20, 5, 1); P('#bfe8ff', 0, 21, 2, 2); P('#bfe8ff', 3, 21, 2, 2); P('#ffffff', 0, 21, 1, 1, true); };
const gear = (P, E) => { E('#c08a3a', 21, 21, 3, 3); E('#6a4a2a', 21, 21, 1, 1, true); P('#c08a3a', 20, 17, 2, 1); P('#c08a3a', 24, 20, 1, 2); };
const icon = (P) => { P('#e8b84a', 0, 17, 5, 7); P('#3f5ab8', 1, 19, 3, 4, true); P('#e8c0a0', 2, 18, 1, 1, true); };
const brushPot = (P) => { P(WOOD, 21, 14, 1, 10); P('#b8312a', 21, 13, 1, 2, true); };
const chisel = (P) => { P(STEEL, 21, 15, 1, 8); P(WOOD, 21, 22, 1, 3); P(WOOD, 0, 20, 4, 3); };
const bundle = (P) => { P('#c9a870', 18, 12, 6, 8); P('#8a6a3a', 18, 15, 6, 1, true); P('#8a6a3a', 20, 12, 1, 8, true); };
const furItem = (P, E) => { E('#8a5a2a', 1.5, 22, 2.5, 3); E('#b8804a', 1, 21, 1.5, 1.5, true); };
const woolItem = (P, E) => { E('#f1ece0', 1.5, 22, 2.5, 2.5); E('#d8d0c0', 2, 23, 1, 1, true); };
const banner = (col) => (P) => { P(WOOD, 21, -2, 1, 30); P(col, 22, -1, 5, 6); P('#e8b84a', 23, 1, 2, 2, true); };
const cross = (P) => { P('#e8b84a', 1, 16, 1, 8); P('#e8b84a', 0, 18, 3, 1); };

// a white linen coif or wimple around the face
function wimple(col = '#f1ece0') {
  return (P, E, o, back, k) => {
    E(col, 11.5, 7.5, 6, 4.5, false, 9); P(col, 6, 8, 2, 8); P(col, 16, 8, 2, 8); P(sh(col, -0.8), 16, 8, 1, 8, true);
    P(col, 7, 15, 10, 2);
  };
}
// a tall black hat of an Orthodox priest
function kamilavka() {
  return (P, E, o, back, k) => {
    P(INK, 8, 0, 8, 8); P('#3a3448', 9, 0, 1, 8, true); P(INK, 7, 7, 10, 2);
    k.locks();
  };
}
// a pointed Tatar cap with a fur rim
function tatarCap(col = '#b8312a') {
  return (P, E, o, back, k) => {
    for (let j = 0; j < 6; j++) P(col, 11 - j, 1 + j, 2 + j * 2, 1);
    P('#e8b84a', 11, 0, 2, 1, true);
    P('#8a5a2a', 6, 7, 12, 2); P(sh('#8a5a2a', 0.8), 6, 7, 12, 1, true);
  };
}
// a round felt hat with a rolled brim, for a Russian noble
function boyarHat(col = '#3f5ab8') {
  return (P, E, o, back, k) => {
    E(col, 11.5, 4, 5, 4); P('#6a4a2a', 6, 7, 12, 2); P(sh('#6a4a2a', 0.8), 6, 7, 12, 1, true);
    k.locks();
  };
}
// a padded cap tied under the chin, like a scholar's
function coif(col = '#2a2a3a') {
  return (P, E, o, back, k) => { E(col, 11.5, 7, 5.5, 4, false, 9); P(col, 7, 10, 1, 5); P(col, 16, 10, 1, 5); };
}
// a high horned headdress for a court lady
function hennin(col = '#7a2f6a') {
  return (P, E, o, back, k) => {
    P(col, 9, -3, 6, 10); P(sh(col, 0.8), 9, -3, 1, 10, true); P('#f1ece0', 14, -5, 3, 9);
    E(o.hair || '#5a3a2a', 11.5, 7.5, 6, 3.5, false, 9);
  };
}

// ---------------------------------------------------------------- people

export const CAST = {
  // London
  c6_warden: { skin: 'fair', robe: '#2f5a8a', hat: 'cap', hatCol: '#1e1a24', beard: '#a8a0a0', collar: '#e8b84a', item: 'book', sash: '#e8b84a' },
  c6_sailor: { skin: 'tan', tunic: '#7a6a50', legs: '#3a3a52', hat: 'cap', hatCol: '#b8312a', beard: '#5a3a1a', item: woolItem, boots: '#3a2a20' },
  c6_sailor2: { skin: 'fair', tunic: '#3f6a8a', legs: '#5a4630', hat: 'hood', hatCol: '#6a5a40', moustache: '#8a5a2a', item: purse, boots: '#3a2a20' },
  c6_clothier: { skin: 'fair', tunic: '#b8312a', legs: '#3a3a52', hat: 'hood', hatCol: '#2f7a5a', moustache: '#5a3a1a', item: woolItem },
  c6_clothier2: { skin: 'tan', robe: '#3f6ab8', hat: wimple(), item: woolItem },
  c6_clothier3: { skin: 'fair', moustache: '#5a3a22', tunic: '#5a7a3a', legs: '#4a3a2a', hat: 'cap', hatCol: '#7a2f3a', item: woolItem },
  c6_clothier4: { skin: 'pale', robe: '#8a4a7a', hat: wimple('#e8dcc8'), sash: '#e8b84a', item: woolItem },
  c6_greedy: { skin: 'fair', robe: '#5a2a5a', hat: 'cap', hatCol: '#e8b84a', moustache: '#2a1c18', trim: '#e8b84a', sash: '#e8b84a', item: purse },
  c6_apprentice: { skin: 'fair', tunic: '#a8906a', legs: '#5a4630', hat: 'band', hatCol: '#3f6ab8', hair: '#8a5a2a', item: 'hammer' },
  c6_officer: { skin: 'fair', robe: '#b8312a', hat: 'cap', hatCol: '#1e1a24', moustache: '#3a2a22', collar: '#e8b84a', trim: '#e8b84a', item: 'scroll' },
  c6_lord: { skin: 'fair', robe: '#3a2a6a', hat: 'cap', hatCol: '#b8312a', beard: '#c8c8c8', collar: '#f1ece0', trim: '#e8b84a', sash: '#e8b84a', item: 'sword' },
  c6_commoner: { skin: 'tan', robe: '#5a6a4a', hat: 'hood', hatCol: '#3a4a3a', beard: '#3a2a22', item: 'scroll' },
  c6_clockmaker: { skin: 'fair', tunic: '#6a5a4a', legs: '#3a3a52', hat: 'cap', hatCol: '#2a2a3a', beard: '#d8d8d8', beard2: 1, item: gear, vest: '#4a3020' },
  c6_glasses: { skin: 'fair', hatCol: '#c8a050', robe: '#5a4a3a', hat: 'cap', collar: '#f1ece0', item: glasses },
  c6_merchant: { skin: 'fair', robe: '#2f7a5a', hat: 'cap', hatCol: '#1e1a24', moustache: '#2a1c18', sash: '#e8b84a', item: 'book' },
  c6_elder: { skin: 'fair', robe: '#2f7a5a', hat: 'cap', hatCol: '#1e1a24', moustache: '#c8c8c8', hair: '#c8c8c8', sash: '#e8b84a', item: 'book' },
  c6_banker: { skin: 'tan', robe: '#7a2f3a', hat: 'cap', hatCol: '#3a2a22', beard: '#2a1c18', collar: '#e8b84a', item: purse },
  c6_brewer: { skin: 'fair', robe: '#8a6a3a', hat: wimple(), item: mug, sash: '#f1ece0' },
  c6_serf: { skin: 'tan', tunic: '#7a6a50', legs: '#5a4630', hat: 'default', hair: '#5a3a1a', beard: '#5a3a1a', item: spade },
  c6_chaucer: { skin: 'fair', robe: '#3a3a5a', hat: 'hood', hatCol: '#2a2a3a', beard: '#c8c8c8', beard2: 1, item: quill },
  c6_wycliffe: { skin: 'fair', robe: '#2a2a3a', hat: coif('#1e1a24'), beard: '#d8d8d8', beard2: 1, collar: '#f1ece0', item: 'book' },
  c6_digger: { skin: 'tan', tunic: '#5a4a3a', legs: '#3a3a3a', hat: 'hood', hatCol: '#3a3440', item: spade },
  c6_mother: { skin: 'fair', robe: '#5a5a7a', hat: wimple('#d8d0c0'), item: 'book' },
  c6_worker: { skin: 'brown', tunic: '#8a6a3a', legs: '#4a3a2a', hat: 'band', hatCol: '#b8312a', hair: '#1e1a24', item: 'hammer' },
  c6_rioter: { skin: 'fair', tunic: '#7a3a2a', legs: '#3a3a52', hat: 'hood', hatCol: '#5a3a2a', beard: '#8a5a2a', item: pike },
  c6_landlord: { skin: 'fair', robe: '#3a5a3a', hat: 'cap', hatCol: '#7a2f3a', moustache: '#5a3a1a', trim: '#e8b84a', item: 'scroll' },
  c6_peasant: { skin: 'tan', tunic: '#8a7a5a', legs: '#5a4630', hat: 'brim', hatCol: '#c9a860', beard: '#3a2a22', item: spade },
  c6_couple: { skin: 'fair', robe: '#7a4a6a', hat: wimple(), item: purse },
  // England in Godric's time
  c6_godric: { skin: 'fair', tunic: '#7a5a3a', legs: '#4a3a2a', hat: 'default', hair: '#8a5a2a', moustache: '#8a5a2a', item: bundle, boots: '#3a2a20' },
  c6_father: { skin: 'tan', tunic: '#5a6a4a', legs: '#4a3a2a', hat: 'default', hair: '#c8c8c8', beard: '#c8c8c8', beard2: 1, item: 'staff' },
  c6_feaster: { skin: 'fair', robe: '#b8312a', hat: 'cap', hatCol: '#2f7a5a', beard: '#5a3a1a', sash: '#e8b84a', item: mug },
  c6_thief: { skin: 'tan', tunic: '#3a3440', legs: '#2a2a3a', hat: 'hood', hatCol: '#2a2a3a', moustache: '#2a1c18', item: purse },
  c6_poor: { skin: 'tan', tunic: '#6a5a4a', legs: '#4a3a2a', hat: 'hood', hatCol: '#5a4a3a' },
  c6_poor2: { skin: 'fair', robe: '#6a6050', hat: wimple('#c8c0b0') },
  c6_poor3: { skin: 'brown', beard: '#c8c8c8', tunic: '#5a5040', legs: '#3a3a3a', hat: 'default', hair: '#c8c8c8', item: 'staff' },
  c6_reginald: { skin: 'fair', robe: '#2a2a3a', hat: 'bald', collar: '#f1ece0', item: quill },
  c6_hermit: { skin: 'tan', robe: '#6a5a40', hat: 'longhair', hair: '#d8d8d8', beard: '#d8d8d8', beard2: 1, item: 'staff', sash: '#3a2a22' },
  // Constantinople
  c6_priest: { skin: 'tan', robe: '#1e1a24', hat: kamilavka(), beard: '#3a2a22', beard2: 1, item: cross, collar: '#e8b84a' },
  c6_deacon: { skin: 'tan', robe: '#c8902c', hair: '#5a3a1a', collar: '#f1ece0', sash: '#8a2a2a' },
  c6_oldpriest: { skin: 'fair', robe: '#2a2a32', hat: 'bald', hair: '#b8b0b0', sash: '#8a6a3a', item: cross },
  c6_byzofficial: { skin: 'tan', robe: '#6a2a7a', hat: 'cap', hatCol: '#e8b84a', beard: '#2a1c18', collar: '#e8b84a', trim: '#e8b84a', item: 'scroll' },
  c6_crusader: { skin: 'fair', tunic: '#f1ece0', legs: '#6a6a7a', armor: true, hat: 'helmet', hatCol: '#b8c0cc', sash: '#b8312a', item: 'sword', boots: '#3a3440' },
  c6_looter: { skin: 'fair', tunic: '#e8dcc8', legs: '#5a5a6a', armor: true, hat: 'helmet', hatCol: '#9aa2ae', sash: '#b8312a', item: bundle, boots: '#3a3440' },
  c6_catholic: { skin: 'fair', robe: '#b8312a', hat: 'cap', hatCol: '#b8312a', collar: '#f1ece0', item: cross },
  c6_venetian: { skin: 'fair', robe: '#3f6ab8', hat: 'cap', hatCol: '#7a2f3a', moustache: '#5a3a1a', sash: '#e8b84a', item: purse },
  c6_byzscholar: { skin: 'tan', robe: '#2f6a6a', hat: 'turban', hatCol: '#f1ece0', beard: '#c8c8c8', beard2: 1, item: 'book' },
  // Russia
  c6_collector: { skin: 'brown', robe: '#7a4a2a', hat: tatarCap(), moustache: '#1e1a24', sash: '#e8b84a', item: 'scroll', boots: '#2a1c18' },
  c6_tatar: { skin: 'brown', tunic: '#5a3a5a', legs: '#3a3a52', hat: tatarCap('#2f5a8a'), beard: '#1e1a24', sash: '#e8b84a', item: 'bow', boots: '#2a1c18' },
  c6_prince: { skin: 'fair', robe: '#b8312a', hat: boyarHat('#b8312a'), beard: '#8a5a2a', beard2: 1, trim: '#e8b84a', collar: '#e8b84a', sash: '#e8b84a' },
  c6_iconpainter: { skin: 'fair', robe: '#2a2a3a', hat: 'hood', hatCol: '#1e1a24', beard: '#5a3a1a', beard2: 1, item: icon },
  c6_chronicler: { skin: 'fair', robe: '#3a3440', hat: 'hood', hatCol: '#2a2a3a', beard: '#a8a8a8', beard2: 1, item: quill },
  c6_noble: { skin: 'fair', robe: '#2f5a8a', vest: '#7a4a2a', hat: boyarHat('#2f7a5a'), beard: '#3a2a22', beard2: 1, trim: '#e8b84a' },
  c6_rpeasant: { skin: 'fair', tunic: '#e8dcc8', legs: '#5a4a3a', hat: 'default', hair: '#c9a860', beard: '#c9a860', sash: '#b8312a', item: spade },
  c6_trader: { skin: 'tan', robe: '#2f7a5a', hat: 'turban', hatCol: '#e8b84a', beard: '#2a1c18', item: purse },
  c6_pole: { skin: 'fair', robe: '#7a2f3a', hat: 'cap', hatCol: '#f1ece0', moustache: '#8a5a2a', item: 'book' },
  c6_trapper: { skin: 'fair', tunic: '#6a4a2a', legs: '#4a3a2a', hat: 'fur', beard: '#8a5a2a', item: furItem, boots: '#2a1c18' },
  c6_trapper2: { skin: 'tan', tunic: '#5a5a3a', legs: '#3a3a3a', hat: 'fur', hair: '#1e1a24', item: furItem, boots: '#2a1c18' },
  c6_trapper3: { skin: 'fair', tunic: '#7a5a3a', legs: '#5a4630', hat: 'fur', beard: '#6a4a2a', item: furItem, boots: '#2a1c18' },
  // France
  c6_mason: { skin: 'tan', tunic: '#a8906a', legs: '#5a4630', hat: 'cap', hatCol: '#d8d0c0', beard: '#5a3a1a', item: chisel },
  c6_aquinas: { skin: 'fair', robe: '#f1ece0', vest: '#1e1a24', hat: 'bald', collar: '#1e1a24', item: 'book' },
  c6_debater: { skin: 'fair', robe: '#2a2a3a', hat: coif(), moustache: '#5a3a1a', collar: '#f1ece0', item: 'book' },
  c6_student: { skin: 'tan', robe: '#5a4a6a', hat: coif('#3a3440'), hair: '#5a3a1a', item: 'scroll' },
  c6_christine: { skin: 'pale', robe: '#3f5ab8', hat: hennin(), trim: '#e8b84a', item: quill },
  c6_royal: { skin: 'fair', robe: '#3f5ab8', hat: 'cap', hatCol: '#1e1a24', moustache: '#2a1c18', trim: '#e8b84a', collar: '#e8b84a', item: purse },
  c6_mercenary: { skin: 'tan', tunic: '#6a6a7a', legs: '#3a3a52', armor: true, hat: 'helmet', hatCol: '#8a929e', beard: '#2a1c18', item: pike, boots: '#2a1c18' },
  c6_painter: { skin: 'fair', robe: '#8a5a36', hat: 'cap', hatCol: '#b8312a', item: brushPot },
  c6_pilgrim: { skin: 'tan', robe: '#6a5a40', hat: 'brim', hatCol: '#5a4a30', beard: '#5a3a1a', item: 'staff', sash: '#f1ece0' },
  c6_oldpilgrim: { skin: 'tan', robe: '#6a5a40', hat: 'brim', hatCol: '#d8b848', beard: '#c8c8c8', item: 'staff', sash: '#f1ece0' },
};

// ---------------------------------------------------------------- boss

// The Hundred Years' War: two armies grown into one giant, English red on one side,
// French blue on the other, a cannon at its feet.
function paintBoss(scene) {
  tex(scene, 'c6_war', 64, 64, ({ R, E, A }) => {
    E('#1a0c2a', 32, 61, 26, 3, 0.35);
    // banners behind
    R(WOOD, 6, 2, 2, 40); R('#b8312a', 8, 3, 12, 9); R('#e8b84a', 12, 5, 4, 4);
    R(WOOD, 56, 2, 2, 40); R('#3f5ab8', 44, 3, 12, 9); R('#e8b84a', 48, 5, 4, 4);
    // body: armor split down the middle
    R('#b8312a', 14, 26, 18, 28); R('#3f5ab8', 32, 26, 18, 28);
    R(sh('#b8312a', 0.8), 14, 26, 3, 28); R(sh('#3f5ab8', -1), 46, 26, 4, 28);
    R(STEEL, 20, 30, 24, 14); R(sh(STEEL, 0.8), 20, 30, 4, 14); R(sh(STEEL, -1), 40, 30, 4, 14);
    R('#f1ece0', 24, 34, 6, 2); R('#f1ece0', 26, 32, 2, 6);   // a cross on the English side
    R('#e8b84a', 34, 33, 2, 2); R('#e8b84a', 38, 33, 2, 2); R('#e8b84a', 36, 37, 2, 2);   // gold on the French side
    R('#4a3a2a', 14, 44, 36, 3);
    // arms: a pike and a handgun
    R('#b8312a', 6, 28, 8, 14); R(STEEL, 6, 40, 8, 3);
    R(WOOD, 4, 0, 2, 48); R(STEEL, 3, -1, 4, 5);
    R('#3f5ab8', 50, 28, 8, 14); R(STEEL, 50, 40, 8, 3);
    R(WOOD, 52, 40, 10, 3); R('#4a4450', 58, 38, 6, 3);
    // great helm with a slit and a plume of both colours
    E(STEEL, 32, 18, 11, 10); R(sh(STEEL, -1), 38, 10, 5, 16); R(sh(STEEL, 0.9), 22, 12, 3, 12);
    R('#140a12', 24, 17, 16, 3); R('#ff5a3a', 27, 18, 2, 1); R('#ff5a3a', 35, 18, 2, 1);
    for (let i = 0; i < 6; i++) { R('#b8312a', 30 - i, 6 - i, 2, 2); R('#3f5ab8', 32 + i, 6 - i, 2, 2); }
    // cannon at the feet, with smoke
    R('#3a3440', 18, 52, 28, 7); R('#7a7488', 18, 52, 28, 2); E('#2a2430', 46, 55.5, 3, 3.5);
    E(WOOD, 22, 60, 4, 3); E(WOOD, 40, 60, 4, 3); E('#3a2a20', 22, 60, 1.5, 1.5); E('#3a2a20', 40, 60, 1.5, 1.5);
    A('#c8c0b8', 0.5, 50, 48, 10, 8); A('#c8c0b8', 0.35, 54, 44, 8, 6);
  });
}

export function paintArt(scene) {
  paintLondon(scene);
  paintEngland(scene);
  paintByzantium(scene);
  paintRussia(scene);
  paintFrance(scene);
  paintSmall(scene);
  paintBoss(scene);
  paintPeople(scene, CAST);
}

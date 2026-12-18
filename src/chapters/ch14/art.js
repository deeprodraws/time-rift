// Chapter 14 art: every building, prop and person in The Rise of Russia,
// painted in code at boot (no image files to load).
//
// Light comes from the top left. Buildings cast a soft shadow to the lower
// right, walls get a dark band under the eaves, roofs and domes have a lit
// side and a shaded side, and a dark outline goes round the solid parts the
// way it does on the people.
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

const GOLD = '#e8b84a', WHITE = '#ece6da', BRICK = '#a8463a', LOG = '#9a6a40', PLANK = '#8a6a48', GREEN = '#3f8a5a';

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
  k.grain = (col, x, y, w, h, n = 0.12, s = 1) => {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const r = hash(x + i, y + j, s);
      if (r < n / 2) R(sh(col, -0.6), x + i, y + j); else if (r > 1 - n / 2) R(sh(col, 0.6), x + i, y + j);
    }
  };
  // whitewashed stone or plaster with a shadow band under the eaves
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
  // red brick with mortar lines
  k.bricks = (col, x, y, w, h) => {
    k.block(col, x, y, w, h);
    for (let j = 2; j < h - 1; j += 3) {
      R(sh(col, -0.7), x + 1, y + j, w - 2, 1);
      for (let i = ((j / 3) % 2 ? 2 : 5); i < w - 1; i += 6) R(sh(col, -0.7), x + i, y + j - 2, 1, 2);
    }
    k.grain(col, x + 1, y + 1, w - 2, h - 2, 0.1, 8);
  };
  // a wall of round logs with their ends sticking out at the corners
  k.logs = (col, x, y, w, h) => {
    for (let j = 0; j < h; j += 4) {
      const hh = Math.min(4, h - j);
      R(col, x, y + j, w, hh);
      R(sh(col, 0.9), x, y + j, w, 1); R(sh(col, -0.9), x, y + j + hh - 1, w, 1);
      for (let i = x + 4; i < x + w - 2; i += 9) R(sh(col, -0.5), i + (j % 8 ? 3 : 0), y + j + 1, 3, 1);
      E(sh(col, 0.4), x - 1, y + j + 2, 2.2, 2); E('#d8b88a', x - 1, y + j + 2, 1.2, 1.1);
      E(sh(col, -0.3), x + w, y + j + 2, 2.2, 2); E('#c0a074', x + w, y + j + 2, 1.2, 1.1);
    }
    A('#1a0c2a', 0.18, x + w - 6, y, 6, h);
  };
  // a steep gable of planks seen from the front, with a carved bargeboard
  k.gable = (col, x, y, w, h, o = {}) => {
    for (let j = 0; j < h; j++) {
      const half = Math.round((j + 1) / h * w / 2);
      const x0 = x + w / 2 - half, x1 = x + w / 2 + half;
      R(j < h * 0.25 ? sh(col, 0.5) : col, x0, y + j, half, 1);
      R(sh(col, -0.7), x + w / 2, y + j, half, 1);
      R(sh(col, 0.9), x0, y + j, 2, 1); R(sh(col, -1.5), x1 - 2, y + j, 2, 1);
      if (j % 3 === 2) R(sh(col, -1), x0 + 2, y + j, x1 - x0 - 4, 1);
    }
    if (o.trim) for (let j = 2; j < h; j += 2) { const half = Math.round((j + 1) / h * w / 2); R(o.trim, x + w / 2 - half + 1, y + j, 1, 1); R(o.trim, x + w / 2 + half - 2, y + j, 1, 1); }
    A('#1a0c2a', 0.35, x + 2, y + h, w - 4, 2);
  };
  // a pitched roof seen from the long side (planks or iron)
  k.slope = (col, x, y, w, h, o = {}) => {
    for (let j = 0; j < h; j++) {
      const t = j / Math.max(1, h - 1), inset = Math.round((1 - t) * (o.inset ?? 6));
      const base = t < 0.35 ? sh(col, 0.6) : t < 0.75 ? col : sh(col, -0.6);
      R(base, x + inset, y + j, w - inset * 2, 1);
      if (o.seams) for (let i = x + inset + 2; i < x + w - inset - 1; i += o.seams) R(sh(base, -0.8), i, y + j, 1, 1);
      R(sh(base, 0.9), x + inset, y + j, 1, 1); R(sh(base, -1.5), x + w - inset - 1, y + j, 1, 1);
    }
    R(sh(col, -1.3), x - 1, y + h, w + 2, 1); A('#1a0c2a', 0.35, x, y + h + 1, w, 2);
  };
  // a tall tent roof (shatyor) on a square base, like the Kremlin towers
  k.tent = (col, cx, y, w, h) => {
    for (let j = 0; j < h; j++) {
      const half = Math.max(1, Math.round((j + 1) / h * w / 2));
      R(sh(col, 0.6), cx - half, y + j, half, 1); R(sh(col, -0.7), cx, y + j, half, 1);
      if (j % 4 === 3) { R(sh(col, -0.3), cx - half, y + j, half, 1); R(sh(col, -1.1), cx, y + j, half, 1); }
      R(sh(col, 1), cx - half, y + j, 1, 1);
    }
  };
  // an onion dome on a drum, with a gold cross on top
  //   cx: centre. by: bottom of the drum. r: half-width of the bulb.
  k.onion = (col, cx, by, r, o = {}) => {
    const drumH = o.drum ?? Math.round(r * 1.2), bulbH = Math.round(r * 2.3);
    const dw = Math.max(2, Math.round(r * 0.72));
    if (drumH > 0) {
      R(o.drumCol || WHITE, cx - dw, by - drumH, dw * 2, drumH);
      R(sh(o.drumCol || WHITE, 0.8), cx - dw, by - drumH, 2, drumH); R(sh(o.drumCol || WHITE, -1), cx + dw - 3, by - drumH, 3, drumH);
      for (let i = cx - dw + 2; i < cx + dw - 2; i += 4) { R('#3a2a3a', i + 1, by - drumH + 2, 1, Math.max(1, drumH - 5)); }
      R(sh(o.drumCol || WHITE, -1.2), cx - dw, by - drumH, dw * 2, 1);
    }
    const top = by - drumH - bulbH;
    for (let j = 0; j < bulbH; j++) {
      const t = (j + 0.5) / bulbH, f = Math.sin(Math.PI * Math.pow(t, 1.36));
      const half = Math.max(t > 0.85 ? dw * 0.7 : 0.5, f * r);
      for (let x = Math.floor(cx - half); x < Math.ceil(cx + half); x++) {
        const u = (x + 0.5 - cx) / half;
        let c = u < -0.45 ? sh(col, 0.7) : u > 0.4 ? sh(col, -0.9) : col;
        if (u > 0.75) c = sh(col, -1.5);
        if (o.stripes) { const band = Math.floor((u * 3 + t * 4 + 8)) % 2; if (band) c = sh(o.stripes, u < -0.45 ? 0.6 : u > 0.4 ? -0.9 : 0); }
        if (o.ribs && Math.abs(Math.abs(u) - 0.42) < 0.08) c = sh(col, -0.6);
        R(c, x, top + j, 1, 1);
      }
      if (t > 0.2 && t < 0.8) R(sh(col, 1.5), Math.round(cx - half * 0.55), top + j, 1, 1);   // shine
    }
    if (o.stars) for (let i = 0; i < 6; i++) R(GOLD, cx - r * 0.6 + hash(i, 1, o.stars) * r * 1.2, top + bulbH * 0.35 + hash(i, 2, o.stars) * bulbH * 0.45, 1, 1);
    R(sh(col, -1.4), cx - dw, top + bulbH - 1, dw * 2, 1);
    if (o.cross !== false) {
      R(GOLD, cx, top - 7, 1, 7); R(GOLD, cx - 2, top - 5, 5, 1); R(GOLD, cx - 1, top - 3, 3, 1);
      R('#fff0b0', cx, top - 7, 1, 2);
    }
  };
  // small arched window
  k.arch = (x, y, w, h, col = '#2a1c2a', frame) => {
    if (frame) { R(frame, x - 1, y + 1, w + 2, h); E(frame, x + w / 2, y + 2, w / 2 + 1, 2.5); }
    R(col, x, y + 2, w, h - 2); E(col, x + w / 2, y + 2, w / 2, 2);
    R(sh(col, 0.8), x, y + 2, 1, h - 2);
  };
  // a carved, painted window frame on a log house
  k.window = (x, y, frame = '#e8e0d0', glass = '#3a4a6a') => {
    R(frame, x - 2, y - 3, 10, 2); R(frame, x - 1, y - 5, 8, 2); R(frame, x + 2, y - 6, 2, 1);
    R(frame, x - 1, y - 1, 8, 9); R(glass, x, y, 6, 7); R(frame, x + 3, y, 1, 7); R(frame, x, y + 3, 6, 1);
    A('#ffd58a', 0.4, x, y, 2, 3); R(frame, x - 2, y + 8, 10, 1); R(sh(frame, -1), x - 2, y + 9, 10, 1);
    R('#b8312a', x - 1, y - 4, 1, 1); R('#b8312a', x + 6, y - 4, 1, 1);
  };
  k.door = (x, y, w, h, col = '#6a3a22') => {
    k.planks(col, x, y, w, h); R(sh(col, -1.5), x + Math.floor(w / 2), y, 1, h);
    R(GOLD, x + Math.floor(w / 2) - 2, y + Math.floor(h / 2), 1, 1); R(GOLD, x + Math.floor(w / 2) + 1, y + Math.floor(h / 2), 1, 1);
  };
  k.steps = (col, x, y, w, n = 3) => { for (let i = 0; i < n; i++) { R(sh(col, 0.5 - i * 0.4), x - i * 2, y + i * 2, w + i * 4, 2); R(sh(col, -1), x - i * 2, y + i * 2 + 1, w + i * 4, 1); } };
  // swallowtail battlements along the top of a Kremlin wall
  k.merlons = (col, x, y, w) => {
    for (let i = x; i < x + w - 4; i += 7) {
      R(col, i, y - 6, 5, 6); R(sh(col, 0.8), i, y - 6, 1, 6); R(sh(col, -1), i + 4, y - 5, 1, 5);
      R(col, i - 1, y - 9, 2, 3); R(col, i + 4, y - 9, 2, 3); R(sh(col, 0.8), i - 1, y - 9, 1, 2);
    }
  };
  return k;
}

// ---------------------------------------------------------------- Moscow

function paintMoscow(scene) {
  const T = (key, w, h, fn, o) => tex(scene, key, w, h, fn, o);

  // The cathedral in the Kremlin: white stone, arched gables (zakomary) and
  // five gold onion domes. A bare version shows it before the domes go up.
  for (const bare of [false, true]) T(bare ? 'c14_cathedral_bare' : 'c14_cathedral', 150, 140, p => {
    const { R, A, E, cast, wall, arch, onion, steps } = p;
    cast(10, 136, 132, 7);
    wall(WHITE, 14, 72, 120, 64, 4);
    // the row of round-topped gables along the roofline
    for (let i = 0; i < 4; i++) {
      const gx = 14 + i * 30;
      E(WHITE, gx + 15, 72, 15, 10); E(sh(WHITE, 0.6), gx + 12, 70, 9, 6); R(WHITE, gx, 72, 30, 3);
      E(sh(WHITE, -1.1), gx + 15, 72, 15, 10, 0.25);
      R('#c9a860', gx + 1, 73, 28, 1);
    }
    for (let i = 1; i < 4; i++) { R(sh(WHITE, -0.8), 14 + i * 30, 70, 1, 66); R(sh(WHITE, 0.6), 15 + i * 30, 70, 1, 66); }
    // a band of blind arches half way up, and tall windows
    for (let i = 18; i < 130; i += 8) arch(i, 98, 5, 8, sh(WHITE, -0.9));
    for (const x of [26, 56, 86, 116]) arch(x, 80, 6, 14, '#2a2840', '#c9a860');
    // the great door with a painted icon over it
    arch(64, 108, 20, 28, '#3a2218', '#c9a860');
    R('#6a3a22', 66, 114, 16, 22); R(sh('#6a3a22', -1.3), 74, 114, 1, 22); R(GOLD, 72, 124, 1, 1); R(GOLD, 76, 124, 1, 1);
    R(GOLD, 69, 104, 10, 7); R('#2f4a8a', 70, 105, 8, 5); E('#f4d8b0', 74, 107, 1.5, 1.5); R('#b8312a', 72, 109, 4, 1);
    steps('#c8c0b0', 64, 134, 20, 1);
    if (bare) {
      // scaffolding and empty drums waiting for their domes
      for (const [cx, by, r] of [[74, 70, 16], [38, 76, 10], [110, 76, 10]]) {
        const dw = Math.round(r * 0.72);
        R(WHITE, cx - dw, by - 10, dw * 2, 10); R(sh(WHITE, -1), cx + dw - 3, by - 10, 3, 10);
        R('#8a6a48', cx - dw - 3, by - 22, 1, 22); R('#8a6a48', cx + dw + 2, by - 22, 1, 22); R('#8a6a48', cx - dw - 3, by - 16, dw * 2 + 6, 1); R(sh('#8a6a48', 0.8), cx - dw - 3, by - 22, dw * 2 + 6, 1);
      }
      R('#8a6a48', 20, 40, 1, 32); R('#8a6a48', 20, 40, 18, 1); R('#5a4a3a', 36, 41, 1, 10); R('#c9a860', 34, 50, 5, 3);   // a crane
      return;
    }
    onion(GOLD, 74, 70, 17, { drum: 16, ribs: true });
    onion(GOLD, 38, 76, 10, { drum: 10, ribs: true });
    onion(GOLD, 110, 76, 10, { drum: 10, ribs: true });
    onion(sh(GOLD, -0.3), 54, 74, 8, { drum: 8 });
    onion(sh(GOLD, -0.3), 94, 74, 8, { drum: 8 });
  });

  // The royal palace in the Kremlin, built by Italian architects: faceted
  // stone, a grand outside stair and a steep painted roof.
  T('c14_palace', 166, 118, p => {
    const { R, A, cast, wall, arch, slope, tent, steps } = p;
    cast(8, 114, 150, 6);
    wall('#e4d6b8', 10, 52, 146, 62, 4);
    // faceted stones on the front
    for (let j = 58; j < 110; j += 6) for (let i = 12 + ((j / 6) % 2) * 6; i < 152; i += 12) {
      R(sh('#e4d6b8', 0.7), i, j, 5, 2); R(sh('#e4d6b8', -0.6), i + 5, j + 2, 5, 3); R(sh('#e4d6b8', 0.2), i, j + 2, 5, 3);
    }
    for (const x of [22, 46, 108, 132]) { arch(x, 66, 12, 20, '#2a2840', '#c9a860'); R('#c9a860', x + 5, 68, 2, 18); }
    // the red stair up to the door
    for (let i = 0; i < 14; i++) R(sh('#b8463a', i % 2 ? -0.4 : 0.2), 72 + i, 112 - i * 3, 22 - i, 3);
    R('#b8463a', 66, 70, 32, 6); R(sh('#b8463a', 0.8), 66, 70, 32, 1);
    arch(74, 48, 18, 22, '#3a2218', '#c9a860');
    slope('#3f7a5a', 6, 28, 154, 24, { seams: 4, inset: 10 });
    tent('#3f7a5a', 34, 4, 18, 24); tent('#3f7a5a', 132, 4, 18, 24);
    R(GOLD, 34, 0, 1, 5); R(GOLD, 132, 0, 1, 5);
    for (let i = 14; i < 154; i += 6) R(GOLD, i, 51, 2, 1);
  });

  // A piece of the Kremlin's red brick wall with swallowtail battlements.
  T('c14_kwall', 96, 50, p => {
    const { R, A, bricks, merlons } = p;
    bricks(BRICK, 0, 12, 96, 38);
    merlons(BRICK, 2, 12, 96);
    A('#1a0c2a', 0.25, 0, 44, 96, 6);
  });
  // A Kremlin tower with a green tent roof and a gold weathervane.
  T('c14_ktower', 52, 120, p => {
    const { R, A, cast, bricks, merlons, tent, arch } = p;
    cast(4, 116, 44, 5);
    bricks(BRICK, 6, 50, 40, 70);
    merlons(BRICK, 6, 50, 40);
    bricks(sh(BRICK, 0.2), 12, 30, 28, 14);
    arch(22, 32, 8, 10, '#2a1c2a');
    tent(GREEN, 26, 6, 32, 24);
    R(GOLD, 26, 0, 1, 7); R(GOLD, 23, 2, 6, 1); R('#fff0b0', 26, 0, 1, 2);
    arch(18, 86, 16, 34, '#2a1a1a');
    A('#1a0c2a', 0.2, 38, 50, 8, 70);
  });
  // A boyar's wooden house: two storeys of logs, a carved porch, tent roofs.
  T('c14_boyarhouse', 128, 110, p => {
    const { R, A, cast, logs, window, gable, tent, door, steps } = p;
    cast(8, 106, 112, 6);
    logs(LOG, 12, 58, 104, 48);
    for (const x of [22, 44, 82, 104]) window(x, 66, '#e8e0d0');
    door(58, 82, 14, 24, '#7a2a1e');
    R('#b8463a', 52, 76, 26, 3); R(sh('#b8463a', 0.8), 52, 76, 26, 1);
    for (const x of [53, 76]) { R('#c09060', x, 79, 2, 27); R(sh('#c09060', -1), x + 1, 79, 1, 27); }
    gable(PLANK, 8, 26, 112, 32, { trim: '#e8e0d0' });
    tent('#4a7a9a', 26, 2, 20, 26); tent('#4a7a9a', 104, 2, 20, 26);
    R(GOLD, 26, 0, 1, 3); R(GOLD, 104, 0, 1, 3);
  });
  // A merchant's fur stall in the market.
  T('c14_furstall', 76, 60, p => {
    const { R, A, E, cast, planks } = p;
    cast(4, 56, 68, 4);
    planks(PLANK, 6, 34, 64, 22, false);
    for (const x of [6, 66]) R(sh(PLANK, -0.6), x, 12, 3, 44);
    for (let i = 0; i < 9; i++) { const c = i % 3 ? '#b8312a' : '#ece6da'; R(c, 4 + i * 8, 8, 8, 6); R(sh(c, -0.8), 4 + i * 8, 13, 8, 1); }
    // pelts hung up, and a pile on the counter
    for (const [x, col] of [[14, '#7a5232'], [28, '#9a7a5a'], [44, '#4a3a32'], [58, '#c8b8a0']]) {
      R(col, x, 16, 8, 14); R(sh(col, 0.7), x, 16, 2, 14); R(sh(col, -1), x + 6, 18, 2, 12); R(col, x + 2, 30, 4, 3);
    }
    for (let i = 0; i < 5; i++) E(['#7a5232', '#9a7a5a', '#4a3a32'][i % 3], 18 + i * 9, 34, 6, 3);
  });
  // A painted icon on a stand.
  T('c14_iconstand', 26, 40, p => {
    const { R, E } = p;
    R(PLANK, 11, 24, 3, 16); R(PLANK, 5, 38, 15, 2);
    R(GOLD, 2, 2, 22, 24); R('#2f3f7a', 4, 4, 18, 20); E('#b8312a', 13, 16, 7, 8);
    E('#f2d6a8', 13, 9, 2.5, 2.5); E('#f2d6a8', 15, 15, 1.6, 1.6); E(GOLD, 13, 9, 4, 4, 0.35); R('#fff0b0', 4, 4, 1, 20);
  });
  T('c14_birch', 30, 60, p => {
    const { R, A, E } = p;
    E('#1a0c2a', 17, 57, 11, 3, 0.25);
    R('#f0ece4', 13, 22, 4, 36); R('#c8c0b4', 16, 22, 1, 36);
    for (let j = 24; j < 56; j += 5) R('#2a2428', 13 + (j % 3), j, 2, 1);
    for (const [x, y, rx, ry, c] of [[15, 16, 12, 12, '#5a8a3a'], [10, 12, 7, 7, '#7aaa4a'], [21, 22, 7, 6, '#4a7a32'], [14, 8, 6, 6, '#8ac25a']]) E(c, x, y, rx, ry);
    for (let i = 0; i < 14; i++) R('#a8d070', 6 + hash(i, 3, 4) * 16, 6 + hash(i, 4, 4) * 16, 1, 1);
  });
  T('c14_fir', 30, 62, p => {
    const { R, E } = p;
    E('#1a0c2a', 17, 59, 11, 3, 0.25);
    R('#5a3a28', 14, 50, 3, 10);
    for (let j = 0; j < 52; j++) {
      const half = Math.round(1 + (j % 13) / 13 * (4 + j / 4));
      R('#2f5a3a', 15 - half, j + 2, half, 1); R('#1f3f2f', 15, j + 2, half, 1);
      if (j % 13 > 9) R('#4a7a4a', 15 - half, j + 2, 2, 1);
    }
  });
}

// ---------------------------------------------------------------- the steppe

function paintSteppe(scene) {
  const T = (key, w, h, fn, o) => tex(scene, key, w, h, fn, o);
  // A Cossack camp tent of hides over poles.
  T('c14_tent', 70, 56, p => {
    const { R, A, E, cast } = p;
    cast(6, 52, 58, 4);
    for (let j = 0; j < 42; j++) {
      const half = Math.round(4 + j * 0.72);
      R('#b89a6a', 35 - half, 10 + j, half, 1); R('#8a7050', 35, 10 + j, half, 1);
      if (j % 7 === 6) { R('#7a6040', 35 - half, 10 + j, half * 2, 1); }
    }
    R('#2a1c18', 30, 34, 10, 18); R('#4a3022', 30, 34, 2, 18);
    for (const x of [30, 34, 39]) R('#6a4a2a', x, 2, 1, 10);
  });
  // A covered wagon.
  T('c14_wagon', 64, 44, p => {
    const { R, E, cast, planks } = p;
    cast(4, 41, 56, 3);
    planks(PLANK, 6, 22, 52, 10, false);
    E('#e0d4b8', 32, 22, 24, 14); R('#e0d4b8', 8, 14, 48, 9); E(sh('#e0d4b8', -0.8), 44, 20, 12, 10, 0.4);
    for (const x of [16, 28, 40]) R(sh('#e0d4b8', -0.6), x, 10, 1, 13);
    for (const x of [14, 50]) { E('#5a3a28', x, 36, 6, 6); E('#8a6a48', x, 36, 4, 4); E('#5a3a28', x, 36, 1, 1); }
    R('#5a3a28', 56, 30, 8, 2);
  });
  // A campfire (two frames) and a cooking pot.
  [0, 1].forEach(f => T('c14_fire' + f, 26, 24, ({ R, E }) => {
    E('#1a0c2a', 13, 21, 11, 3, 0.25);
    R('#5a3a28', 4, 18, 18, 3); R('#7a5232', 6, 16, 14, 3);
    E('#ff8a2a', 13, 11 + f, 6, 7 - f); E('#ffd27a', 13, 13, 3, 4 - f); R('#ffffff', 13, 14 - f, 1, 2);
  }, { noLine: true }));
  // A saddled horse, from the side (two frames).
  [0, 1].forEach(f => T('c14_horse' + (f ? '_w' : ''), 34, 30, p => {
    const { R, E } = p;
    const b = '#7a4a2a';
    E('#1a0c2a', 17, 28, 13, 2, 0.25);
    for (const [x, k] of [[8, 0], [11, 1], [22, 1], [25, 0]]) R(sh(b, -0.5), x, 18, 2, f === k ? 8 : 10);
    E(b, 17, 15, 11, 6); E(sh(b, 0.6), 14, 12, 7, 3);
    R(b, 25, 6, 5, 10); R(b, 27, 3, 6, 5); R('#2a1c18', 24, 3, 3, 10); R('#2a1c18', 4, 12, 3, 9);
    R('#b8312a', 13, 8, 9, 6); R(GOLD, 13, 13, 9, 1); R('#2a1c18', 31, 5, 1, 1);
  }));
  // A low burial mound with feather grass, and tufts of grass on the plain.
  T('c14_kurgan', 90, 34, p => {
    const { R, E, A } = p;
    E('#1a0c2a', 48, 30, 42, 5, 0.22);
    E('#a8925a', 45, 28, 42, 18); E(sh('#a8925a', 0.6), 36, 22, 24, 8); E(sh('#a8925a', -0.8), 62, 30, 22, 6, 0.6);
    for (let i = 0; i < 26; i++) { const x = 8 + hash(i, 1, 3) * 74, y = 14 + hash(i, 2, 3) * 14; R('#d8c890', x, y, 1, 3); R('#f0e4b8', x + 1, y - 1, 1, 1); }
  }, { noLine: true });
  T('c14_grass', 20, 14, ({ R }) => {
    for (let i = 0; i < 7; i++) { const x = 2 + i * 2.4, hh = 5 + (i * 7) % 6; R(i % 2 ? '#c8b878' : '#a89a5a', x, 13 - hh, 1, hh); R('#f0e4b8', x, 13 - hh, 1, 1); }
  }, { noLine: true });
  // The Ural Mountains on the eastern horizon: a long ridge with snowy peaks.
  T('c14_urals', 112, 96, p => {
    const { R, E, A } = p;
    E('#1a0c2a', 58, 92, 52, 5, 0.22);
    const peaks = [[18, 36], [46, 12], [72, 30], [96, 22]];
    for (let x = 0; x < 112; x++) {
      let top = 96;
      for (const [px, py] of peaks) top = Math.min(top, py + Math.abs(x - px) * 1.15);
      for (let y = Math.round(top); y < 94; y++) {
        const lit = peaks.some(([px, py]) => x <= px && Math.abs(x - px) * 1.15 + py <= y + 2);
        let c = lit ? '#8a8a9a' : '#5a5a72';
        if (y < top + 9 && top < 46) c = lit ? '#f4f4fa' : '#c4c8dc';
        if (y > 74) c = lit ? '#5a7a4a' : '#3f5a3a';
        R(c, x, y, 1, 1);
      }
    }
    for (let i = 0; i < 20; i++) R('#2f4a32', 6 + hash(i, 1, 6) * 100, 76 + hash(i, 2, 6) * 14, 2, 3);
  });
  // A boundary post on the frontier road.
  T('c14_post', 18, 40, ({ R }) => {
    R('#6a4a2a', 7, 6, 4, 34); R('#8a6a48', 7, 6, 1, 34);
    for (let j = 8; j < 36; j += 6) { R('#ece6da', 7, j, 4, 3); R('#b8312a', 7, j + 3, 4, 3); }
    R('#5a3a28', 5, 4, 8, 3);
  });
}

// ---------------------------------------------------------------- the village

function paintVillage(scene) {
  const T = (key, w, h, fn, o) => tex(scene, key, w, h, fn, o);
  // A peasant's log house (izba) with a steep plank roof and carved windows.
  for (const [key, roof, frame] of [['c14_izba', '#8a7a5a', '#e8e0d0'], ['c14_izba2', '#7a6a4a', '#8ab0d0']]) T(key, 84, 78, p => {
    const { R, A, E, cast, logs, window, gable, door } = p;
    cast(6, 74, 72, 5);
    logs(LOG, 10, 40, 64, 34);
    window(18, 50, frame); window(58, 50, frame);
    door(36, 52, 12, 22, '#5a3a22');
    gable(roof, 4, 8, 76, 32, { trim: frame });
    R('#5a4a3a', 56, 2, 6, 12); R('#7a6a5a', 56, 2, 2, 12); A('#c9c0d0', 0.4, 57, 0, 6, 2);
  });
  // The landlord's manor: plastered, painted yellow, with white columns.
  T('c14_manor', 140, 104, p => {
    const { R, A, cast, wall, slope, steps, arch } = p;
    cast(8, 100, 124, 6);
    wall('#e8c86a', 10, 46, 120, 54, 4);
    for (const x of [18, 38, 92, 112]) { R('#f4f0e4', x, 56, 10, 16); R('#3a4a6a', x + 1, 57, 8, 14); R('#f4f0e4', x + 4, 57, 1, 14); R('#f4f0e4', x + 1, 63, 8, 1); R('#f4f0e4', x - 1, 54, 12, 2); }
    // the portico
    R('#f4f0e4', 52, 30, 36, 4);
    for (let j = 0; j < 12; j++) R(j < 4 ? sh('#f4f0e4', 0.5) : '#e4dccc', 70 - j * 1.6, 18 + j, j * 3.2 + 1, 1);
    for (const x of [54, 63, 72, 81]) { R('#f4f0e4', x, 34, 4, 62); R(sh('#f4f0e4', 0.8), x, 34, 1, 62); R(sh('#f4f0e4', -1), x + 3, 34, 1, 62); }
    arch(64, 68, 12, 28, '#3a2218');
    steps('#d0c8b8', 56, 96, 28, 2);
    slope('#4a7a6a', 6, 30, 128, 16, { seams: 5, inset: 6 });
  });
  // A wooden church with a shingled onion dome.
  T('c14_woodchurch', 70, 120, p => {
    const { R, A, cast, logs, gable, onion, door } = p;
    cast(6, 116, 58, 5);
    logs('#8a6040', 12, 70, 46, 46);
    door(28, 94, 14, 22, '#5a3a22');
    gable('#7a6a5a', 8, 50, 54, 20);
    logs('#8a6040', 26, 34, 18, 18);
    onion('#6a7a8a', 35, 36, 11, { drum: 0, ribs: true });
  });
  T('c14_barn', 92, 70, p => {
    const { R, A, cast, planks, slope } = p;
    cast(6, 66, 80, 4);
    planks('#8a6a48', 8, 32, 76, 34);
    R('#2a1c18', 34, 42, 24, 24); R('#4a3022', 34, 42, 2, 24); R('#8a6a48', 34, 42, 24, 2);
    slope('#9a8a5a', 4, 14, 84, 18, { inset: 4, seams: 3 });
  });
  T('c14_haystack', 40, 44, p => {
    const { R, E } = p;
    E('#1a0c2a', 22, 41, 17, 3, 0.25);
    for (let j = 0; j < 38; j++) {
      const t = j / 38, half = Math.round(4 + Math.sin(t * Math.PI * 0.62) * 15);
      for (let x = 20 - half; x < 20 + half; x++) {
        const u = (x - 20) / half;
        let c = u < -0.3 ? '#e8c870' : u > 0.4 ? '#a8843a' : '#d0ac52';
        if (hash(x, j, 3) < 0.2) c = sh(c, -0.6);
        R(c, x, 3 + j, 1, 1);
      }
    }
    R('#6a4a2a', 19, 0, 2, 6);
  });
  T('c14_well', 34, 46, p => {
    const { R, E, A, planks, slope } = p;
    E('#1a0c2a', 19, 43, 14, 3, 0.25);
    planks('#7a6040', 6, 26, 22, 16, false);
    R('#5a3a28', 7, 8, 2, 20); R('#5a3a28', 25, 8, 2, 20); R('#8a6a48', 6, 14, 22, 2);
    slope('#7a6a4a', 3, 2, 28, 8, { inset: 3 });
  });
  // A fence of split rails, two tiles wide.
  T('c14_fence', 34, 20, ({ R }) => {
    for (const x of [1, 16, 31]) { R('#6a4a2a', x, 2, 2, 17); R('#8a6a48', x, 2, 1, 17); }
    for (const y of [6, 12]) { R('#8a6a48', 0, y, 34, 2); R('#a8885a', 0, y, 34, 1); }
  });
  // a sheaf of grain to harvest (the item) and a stook of sheaves (decor)
  T('c14_sheaf', 16, 18, ({ R, E }) => {
    E('#1a0c2a', 8, 16, 6, 2, 0.25);
    for (let i = 0; i < 6; i++) { R(i % 2 ? '#d8b45a' : '#c09a40', 4 + i, 4, 1, 12); R('#f0d890', 4 + i, 2 + (i % 2), 1, 3); }
    R('#8a6a2a', 3, 9, 9, 2);
  });
  T('c14_stook', 30, 30, ({ R, E }) => {
    E('#1a0c2a', 16, 27, 12, 3, 0.25);
    for (let i = 0; i < 16; i++) { const x = 7 + i, top = 4 + Math.abs(i - 8) * 1.4; R(i < 8 ? '#e0bc62' : '#b8943a', x, top, 1, 26 - top); R('#f4e0a0', x, top, 1, 2); }
    R('#7a5a2a', 7, 16, 16, 2);
  });
}

// ---------------------------------------------------------------- St. Petersburg and the court

function paintCapital(scene) {
  const T = (key, w, h, fn, o) => tex(scene, key, w, h, fn, o);
  // A new stone house in the Western style: pale plaster, white trim, a
  // steep iron roof. Three colours so the street does not repeat.
  for (const [key, col, roof] of [['c14_house_y', '#e8c86a', '#4a6a7a'], ['c14_house_r', '#d88a6a', '#5a6a5a'], ['c14_house_b', '#a8c0d0', '#6a5a5a']]) T(key, 104, 96, p => {
    const { R, A, cast, wall, slope, arch, door } = p;
    cast(6, 92, 92, 5);
    wall(col, 8, 34, 88, 58, 4);
    R('#f4f0e4', 8, 60, 88, 2); R(sh('#f4f0e4', -1), 8, 62, 88, 1);
    for (const y of [42, 68]) for (const x of [16, 34, 62, 80]) {
      R('#f4f0e4', x - 1, y - 2, 10, 2); R('#2a3450', x, y, 8, 12); R('#f4f0e4', x + 3, y, 1, 12); R('#f4f0e4', x, y + 5, 8, 1); A('#c8e0f0', 0.35, x, y, 2, 5); R('#f4f0e4', x - 1, y + 12, 10, 1);
    }
    door(46, 72, 12, 20, '#4a3a5a'); R('#f4f0e4', 44, 69, 16, 3);
    slope(roof, 4, 16, 96, 18, { seams: 6, inset: 6 });
    R(sh(roof, -0.6), 20, 6, 6, 12); R(sh(roof, -0.6), 78, 6, 6, 12);
  });
  // A tall church spire of gold over a pale bell tower.
  T('c14_spire', 52, 150, p => {
    const { R, A, cast, wall, arch } = p;
    cast(4, 146, 44, 5);
    wall('#e8c86a', 8, 90, 36, 56, 3); arch(18, 110, 16, 24, '#3a2218', '#f4f0e4');
    wall('#e8c86a', 12, 62, 28, 28, 3); arch(21, 68, 10, 14, '#2a2840', '#f4f0e4');
    R('#f4f0e4', 8, 88, 36, 3); R('#f4f0e4', 12, 60, 28, 3);
    R(GOLD, 14, 48, 24, 12); R(sh(GOLD, 0.8), 14, 48, 6, 12); R(sh(GOLD, -1), 32, 48, 6, 12);
    for (let j = 0; j < 44; j++) { const half = Math.max(1, Math.round((j + 1) / 44 * 8)); R(sh(GOLD, 0.7), 26 - half, 4 + j, half, 1); R(sh(GOLD, -0.8), 26, 4 + j, half, 1); }
    R(GOLD, 26, 0, 1, 5); R('#fff0b0', 24, 1, 5, 1);
  });
  // A warship on the stocks in the shipyard.
  T('c14_shipyard', 170, 120, p => {
    const { R, A, E, cast } = p;
    cast(10, 116, 150, 6);
    // the slipway and props
    for (let i = 0; i < 9; i++) R('#6a4a2a', 18 + i * 17, 96, 3, 20);
    R('#8a6a48', 8, 112, 154, 4); R('#a8885a', 8, 112, 154, 1);
    // the hull
    for (let j = 0; j < 34; j++) {
      const inset = Math.round(Math.pow(j / 34, 2) * 34);
      R(j < 6 ? '#3a2a22' : '#7a5232', 14 + inset, 64 + j, 142 - inset * 2, 1);
      if (j % 4 === 3) R('#5a3a22', 14 + inset, 64 + j, 142 - inset * 2, 1);
    }
    R(GOLD, 16, 72, 138, 1); for (let i = 26; i < 148; i += 12) { R('#1a1218', i, 75, 5, 4); R('#3a3a44', i + 1, 76, 3, 2); }
    R('#5a3a22', 10, 56, 30, 10); R('#5a3a22', 130, 52, 30, 14); R(GOLD, 132, 54, 26, 1);
    // masts still bare, with scaffolding
    for (const [x, h] of [[52, 54], [86, 62], [118, 46]]) { R('#6a4a2a', x, 64 - h, 3, h); R('#8a6a48', x, 64 - h, 1, h); R('#6a4a2a', x - 12, 64 - h + 10, 27, 2); }
    for (let i = 0; i < 6; i++) { R('#8a6a48', 30 + i * 24, 40, 1, 24); }
    R('#8a6a48', 28, 40, 122, 1);
  });
  T('c14_timber', 50, 26, ({ R, E }) => {
    E('#1a0c2a', 26, 23, 22, 3, 0.25);
    for (const [y, n] of [[16, 5], [10, 4], [4, 3]]) for (let i = 0; i < n; i++) { const x = 4 + (5 - n) * 4 + i * 9; R('#b8885a', x, y, 8, 7); E('#e0c090', x + 4, y + 3, 3, 3); E('#a8784a', x + 4, y + 3, 1, 1); }
  });
  T('c14_anchor', 24, 30, ({ R, E }) => {
    E('#1a0c2a', 12, 28, 10, 2, 0.25);
    R('#3a3a44', 11, 4, 3, 22); R('#5a5a68', 11, 4, 1, 22); E('#3a3a44', 12, 3, 3, 3); E('#1a1420', 12, 3, 1, 1);
    R('#3a3a44', 5, 8, 15, 2); for (let i = 0; i < 6; i++) { R('#3a3a44', 4 + i, 26 - i, 2, 2); R('#3a3a44', 19 - i, 26 - i, 2, 2); }
  });
  // The math school: a small house with a slate and a globe in the window.
  T('c14_school', 94, 84, p => {
    const { R, A, E, cast, wall, slope, door } = p;
    cast(6, 80, 82, 5);
    wall('#d8d0c0', 8, 36, 78, 44, 4);
    R('#2a3a3a', 16, 46, 20, 14); R('#8a6a48', 15, 45, 22, 1); for (let i = 0; i < 4; i++) R('#e8e8e8', 18 + i * 4, 50 + (i % 2) * 3, 3, 1);   // slate with sums
    R('#2a3450', 58, 46, 18, 14); E('#3f86b5', 67, 53, 5, 5); E('#7ab05a', 66, 52, 2, 2); R(GOLD, 61, 58, 12, 1);
    door(40, 60, 12, 20, '#5a3a4a');
    slope('#6a5a5a', 4, 18, 86, 18, { seams: 5, inset: 6 });
  });
  // The palace of the empress: a long front in turquoise and white, with gold.
  T('c14_bigpalace', 230, 124, p => {
    const { R, A, cast, wall, slope, steps } = p;
    cast(10, 120, 210, 7);
    wall('#6ab0b0', 10, 40, 210, 80, 4);
    for (let x = 14; x < 216; x += 14) {
      R('#f4f0e4', x, 44, 4, 76); R(sh('#f4f0e4', -1), x + 3, 44, 1, 76);
      R('#f4f0e4', x + 5, 52, 8, 18); R('#2a3450', x + 6, 54, 6, 14); E_(p, x + 9, 52, 4); R(GOLD, x + 6, 50, 6, 1);
      R('#f4f0e4', x + 5, 84, 8, 18); R('#2a3450', x + 6, 86, 6, 14); R(GOLD, x + 6, 82, 6, 1);
    }
    R('#f4f0e4', 10, 76, 210, 3); R(GOLD, 10, 78, 210, 1);
    // the centre: a pediment and a gold door
    R('#6ab0b0', 92, 26, 46, 14);
    for (let j = 0; j < 14; j++) R(j < 4 ? '#f4f0e4' : '#e4dccc', 115 - j * 3.2, 12 + j, j * 6.4 + 1, 1);
    R(GOLD, 112, 16, 6, 4);
    R('#3a2218', 104, 92, 22, 28); R(GOLD, 104, 90, 22, 2); R(GOLD, 114, 92, 1, 28);
    steps('#d0c8b8', 100, 118, 30, 1);
    slope('#5a6a6a', 6, 30, 218, 10, { seams: 6, inset: 4 });
    for (let x = 16; x < 216; x += 10) { R(GOLD, x, 24, 2, 6); R(sh(GOLD, 0.8), x, 24, 1, 2); }
  });
  T('c14_fountain', 60, 50, p => {
    const { R, E, A } = p;
    E('#1a0c2a', 32, 46, 28, 4, 0.22);
    E('#c8c0b0', 30, 36, 28, 10); E('#4a90b8', 30, 34, 24, 7); E('#8ac0dc', 26, 32, 12, 3);
    R('#d8d0c0', 27, 14, 6, 20); R(sh('#d8d0c0', 0.8), 27, 14, 2, 20);
    E('#d8d0c0', 30, 14, 9, 3); E(GOLD, 30, 10, 3, 4);
    for (let i = 0; i < 6; i++) A('#c8e8f8', 0.7, 22 + i * 3, 16 + (i % 3) * 2, 1, 12);
  });
  // An iron cage on a cart (for Pugachev).
  T('c14_cage', 44, 50, p => {
    const { R, E, A } = p;
    E('#1a0c2a', 23, 47, 20, 3, 0.25);
    R('#6a4a2a', 4, 38, 36, 5); R('#8a6a48', 4, 38, 36, 1);
    for (const x of [8, 36]) { E('#4a3022', x, 44, 5, 5); E('#7a5232', x, 44, 3, 3); }
    R('#2a2a34', 4, 6, 36, 3); R('#4a4a58', 4, 6, 36, 1);
    for (let x = 5; x < 40; x += 5) { R('#2a2a34', x, 8, 2, 31); R('#5a5a68', x, 8, 1, 31); }
  });
  T('c14_statue', 34, 64, p => {
    const { R, E, block } = p;
    E('#1a0c2a', 19, 61, 14, 3, 0.25);
    block('#b8b0a0', 6, 40, 22, 22);
    E('#5a7a6a', 17, 30, 8, 8); R('#5a7a6a', 12, 30, 10, 10); E('#5a7a6a', 17, 18, 4, 4); R('#7a9a8a', 12, 28, 3, 10);
    R('#5a7a6a', 22, 16, 2, 14);
  });
}

// tiny helper for the palace window tops
function E_(p, cx, y, r) { p.E('#f4f0e4', cx, y, r, 2); }

// ---------------------------------------------------------------- small things

function paintSmall(scene) {
  const S = (key, w, h, fn, o) => tex(scene, key, w, h, fn, o);
  // the goal pointer: a gold arrowhead pointing right (rotated in play)
  S('c14_goal', 13, 11, ({ R }) => {
    R('#ffd75e', 0, 4, 7, 3);
    for (let c = 6; c <= 12; c++) { const h = 12 - c; R('#ffd75e', c, 5 - h, 1, 2 * h + 1); }
    R('#fff2b0', 1, 5, 9, 1);
  });
  // harvested field: golden stubble in rows, laid over the ground tiles
  S('c14_field', 16, 16, ({ R }) => {
    R('#b89a52', 0, 0, 16, 16);
    for (let j = 1; j < 16; j += 4) { R('#8a6e34', 0, j + 2, 16, 1); for (let i = 0; i < 16; i += 2) R(hash(i, j, 7) < 0.5 ? '#e0c472' : '#cfae5a', i, j, 1, 2); }
  }, { noLine: true });
  // a dome for the dome game (and the boss's bullets)
  S('c14_dome', 30, 40, p => p.onion(GOLD, 15, 39, 12, { drum: 8, ribs: true }));
  S('c14_domeb', 30, 40, p => p.onion('#3f6aa8', 15, 39, 12, { drum: 8, stars: 3 }));
  S('c14_domeg', 30, 40, p => p.onion('#3f8a5a', 15, 39, 12, { drum: 8, stripes: '#ece6da' }));
  S('c14_domer', 30, 40, p => p.onion('#b8312a', 15, 39, 12, { drum: 8, stripes: GOLD }));
  S('c14_bdome', 12, 16, p => p.onion(GOLD, 6, 15, 5, { drum: 2, cross: false }));
  S('c14_bsheaf', 9, 12, ({ R }) => { for (let i = 0; i < 5; i++) { R(i % 2 ? '#d8b45a' : '#c09a40', 2 + i, 2, 1, 9); R('#f0d890', 2 + i, 1, 1, 2); } R('#8a6a2a', 1, 6, 7, 1); });
  // the beard game: clippers, a beard tuft and a sleeve end
  S('c14_shears', 16, 16, ({ R }) => { for (let i = 0; i < 9; i++) { R('#b5c7d8', 3 + i, 3 + i, 2, 1); R('#b5c7d8', 12 - i, 3 + i, 2, 1); } R('#b8312a', 1, 12, 4, 3); R('#b8312a', 11, 12, 4, 3); });
}

// ---------------------------------------------------------------- people

const INK = '#22202e', FUR = '#6a4a32', FURL = '#d8c8a8', WOODC = '#8a5230';

// The tsar's fur-trimmed crown cap with a gold cross on top.
function crownCap(col = '#c8962e', fur = '#5a3a28') {
  return (P, E, o, back, k) => {
    E(col, 11.5, 5, 5, 4.5, false, 7); P('#b8312a', 9, 4, 2, 2, true); P('#3f6aa8', 13, 3, 2, 2, true);
    P(GOLD, 11, -1, 2, 3, true); P(GOLD, 10, 0, 4, 1, true);
    P(fur, 5, 7, 14, 3); P(mix_(fur, 1.3), 6, 7, 3, 1, true);
    k.locks();
  };
}
// A boyar's tall fur hat.
function boyarHat(fur = FUR) {
  return (P, E, o, back, k) => {
    P(fur, 7, -2, 10, 10); E(fur, 11.5, -2, 5, 2); P(mix_(fur, 1.35), 8, -1, 2, 8, true); P(mix_(fur, 0.7), 15, -1, 2, 9, true);
    P(fur, 6, 7, 12, 3); k.locks();
  };
}
// A Cossack's sheepskin cap with a red top.
function papakha(top = '#b8312a', fur = '#3a2e2a') {
  return (P, E, o, back, k) => {
    E(fur, 11.5, 6, 6, 4.5, false, 9); P(fur, 5, 6, 14, 4); P(top, 9, 2, 6, 2, true);
    for (let i = 6; i < 18; i += 2) P(mix_(fur, 1.5), i, 7, 1, 1, true);
    k.locks();
  };
}
// A peasant woman's headscarf, tied under the chin.
function kerchief(col) {
  return (P, E, o, back, k) => {
    E(col, 11.5, 7, 6.4, 5.4, false, 10); P(col, 6, 9, 2, 6); P(col, 16, 9, 2, 6);
    P(mix_(col, 1.4), 8, 4, 2, 1, true); P('#f4f0e4', 9, 6, 1, 1, true); P('#f4f0e4', 14, 5, 1, 1, true);
    if (!back) P(col, 10, 16, 4, 1);
  };
}
// A Western three-cornered hat over a powdered wig.
function tricorn(col = INK, wig = '#e8e4dc') {
  return (P, E, o, back, k) => {
    E(wig, 11.5, 8, 6, 4.6, false, 11); P(wig, 6, 10, 2, 4); P(wig, 16, 10, 2, 4);
    P(col, 5, 5, 14, 3); P(col, 7, 3, 10, 2); P(col, 4, 4, 2, 2); P(col, 18, 4, 2, 2);
    P(GOLD, 5, 7, 14, 1, true);
  };
}
// A powdered wig alone.
function wig(col = '#e8e4dc') { return (P, E, o, back, k) => { E(col, 11.5, 7.5, 6.4, 5, false, 11); P(col, 5, 9, 3, 6); P(col, 16, 9, 3, 6); P(mix_(col, 0.8), 6, 11, 1, 1, true); P(mix_(col, 0.8), 17, 12, 1, 1, true); }; }
// The empress's small crown over powdered hair.
function empress(P, E, o, back, k) {
  E('#e8e4dc', 11.5, 7.5, 6.4, 5, false, 11); P('#e8e4dc', 6, 9, 2, 5); P('#e8e4dc', 16, 9, 2, 5);
  P(GOLD, 8, 1, 8, 3); P(GOLD, 8, -1, 1, 2); P(GOLD, 11, -2, 2, 3); P(GOLD, 15, -1, 1, 2);
  P('#b8312a', 11, 2, 2, 1, true); P('#3f6aa8', 9, 2, 1, 1, true); P('#3f6aa8', 14, 2, 1, 1, true);
}
// An Orthodox priest's tall black hat.
function kamilavka(P, E, o, back, k) { P(INK, 7, 1, 10, 8); E(INK, 11.5, 1, 5, 1.5); P('#4a4860', 8, 1, 1, 8, true); k.locks(); }

// a darker or lighter copy of a colour, for the hat painters
function mix_(hex, f) { const [r, g, b] = rgb(hex); return hexOf(r * f, g * f, b * f); }

const sheafItem = P => { for (let i = 0; i < 4; i++) P(i % 2 ? '#d8b45a' : '#c09a40', i, 17, 1, 8); P('#8a6a2a', 0, 21, 4, 1, true); };
const sickle = P => { P(WOODC, 21, 16, 1, 8); P('#b5c7d8', 20, 10, 3, 1); P('#b5c7d8', 22, 11, 2, 1); P('#b5c7d8', 23, 12, 1, 3); };
const iconItem = (P, E) => { P(GOLD, 0, 17, 5, 6); P('#2f3f7a', 1, 18, 3, 4, true); P('#f2d6a8', 2, 19, 1, 1, true); };
const crossItem = P => { P(GOLD, 21, 8, 1, 17); P(GOLD, 19, 11, 5, 1); P(GOLD, 20, 14, 3, 1); };
const furItem = P => { P('#7a5232', 0, 17, 5, 7); P('#9a7a5a', 0, 17, 2, 7, true); };
const quran = P => { P('#2f6a4a', 0, 19, 5, 5); P(GOLD, 1, 21, 3, 1, true); };
const lance = P => { P(WOODC, 21, 0, 1, 27); P('#b5c7d8', 20, -1, 3, 3); P('#b8312a', 22, 3, 3, 2); };
const axe = P => { P(WOODC, 21, 12, 1, 13); P('#b5c7d8', 22, 12, 3, 4); };
const quill = P => { P('#f4f0e4', 21, 12, 1, 8); P('#f4f0e4', 22, 11, 2, 3); };
const scepter = P => { P(GOLD, 21, 8, 1, 17); P(GOLD, 20, 7, 3, 2); P('#b8312a', 21, 6, 1, 1); };
const ruler = P => { P('#c9a860', 20, 10, 2, 16); for (let j = 11; j < 26; j += 3) P('#5a3a22', 21, j, 1, 1, true); };
const fanItem = P => { P('#f4d8e0', 0, 17, 5, 4); P(GOLD, 2, 21, 1, 3); };
const telescope = P => { P(GOLD, 19, 12, 6, 2); P('#5a3a22', 21, 14, 1, 10); };
const chain = P => { for (let j = 18; j < 26; j += 2) P('#5a5a68', 1, j, 2, 1); };

export const CAST = {
  // Moscow
  c14_ivan3: { skin: 'fair', robe: '#8a2a2a', hat: crownCap(), beard: '#4a3a2a', beard2: 1, trim: GOLD, collar: GOLD, sash: GOLD, item: scepter },
  c14_architect: { skin: 'tan', tunic: '#3f5a7a', legs: '#5a3a3a', hat: 'cap', hatCol: '#7a2a3a', moustache: '#2a1c18', item: ruler },
  c14_iconpainter: { skin: 'fair', robe: '#3a3a4a', hat: 'cap', hatCol: '#3a3a4a', beard: '#7a6a5a', beard2: 1, item: iconItem },
  c14_prince: { skin: 'fair', robe: '#3f5a3a', hat: boyarHat('#5a3a28'), beard: '#6a4a2a', beard2: 1, trim: GOLD, item: 'book' },
  c14_oldmuscovite: { skin: 'fair', robe: '#6a5a46', hat: 'cap', hatCol: '#5a4a3a', beard: '#c8c8c8', beard2: 1 },
  c14_boyar: { skin: 'fair', robe: '#6a2a5a', hat: boyarHat('#3a2a22'), beard: '#2a1c18', beard2: 1, trim: '#c9a860', sash: '#c9a860' },
  c14_priest: { skin: 'fair', robe: INK, hat: kamilavka, beard: '#8a8a8a', beard2: 1, item: crossItem },
  c14_english: { skin: 'pale', tunic: '#3a3a52', legs: '#3a3a52', hat: 'brim', hatCol: '#22202e', collar: '#ffffff', moustache: '#a87a4a', item: furItem, boots: '#2a1c18' },
  c14_guard: { skin: 'tan', tunic: '#b8312a', legs: '#3a3a52', hat: boyarHat('#2a2222'), moustache: '#2a1c18', item: axe, boots: '#4a2a1a' },
  c14_townwoman: { skin: 'fair', robe: '#3f6aa8', hat: kerchief('#d84a3a'), trim: GOLD },
  // the steppe
  c14_ivan4: { skin: 'fair', robe: '#2a2a3a', hat: crownCap('#c8962e', '#2a2222'), beard: '#2a1c18', beard2: 1, trim: GOLD, sash: '#8a2a2a', item: 'staff' },
  c14_ataman: { skin: 'tan', tunic: '#3f5a8a', legs: '#b8312a', hat: papakha(), moustache: '#2a1c18', sash: GOLD, item: 'sword', boots: '#2a1c18' },
  c14_oldataman: { skin: 'tan', tunic: '#3f5a8a', legs: '#b8312a', hat: papakha(), hair: '#c8c8c8', moustache: '#c8c8c8', sash: GOLD },
  c14_cossack: { skin: 'tan', tunic: '#5a6a3a', legs: '#3a3a52', hat: papakha('#3f6aa8'), moustache: '#4a3a2a', item: lance, boots: '#2a1c18' },
  c14_cossack2: { skin: 'brown', tunic: '#8a5a3a', legs: '#3a3a52', hat: papakha('#3f8a5a', '#5a4a3a'), moustache: '#2a1c18', item: 'musket', boots: '#2a1c18' },
  c14_runaway: { skin: 'tan', tunic: '#a8987a', legs: '#7a6a5a', hat: 'cap', hatCol: '#5a4a3a', beard: '#5a4a3a' },
  c14_runaway2: { skin: 'fair', robe: '#7a5a5a', hat: 'cap', hatCol: '#8a7a5a' },
  c14_runaway3: { skin: 'tan', tunic: '#8a8a6a', legs: '#5a4a3a', hat: 'cap', hatCol: '#7a6a5a', beard: '#8a7a6a', item: 'staff' },
  c14_khan: { skin: 'brown', robe: '#2f6a6a', hat: 'turban', hatCol: '#f4f0e4', beard: '#2a1c18', beard2: 1, trim: GOLD, sash: GOLD, item: quran },
  c14_scout: { skin: 'tan', tunic: '#6a5a3a', legs: '#3a3a52', hat: 'fur', moustache: '#3a2a22', item: 'bow', boots: '#2a1c18' },
  // the village
  c14_elder: { skin: 'tan', tunic: '#d8d0c0', legs: '#5a5a6a', hat: 'bald', beard: '#d8d8d8', beard2: 1, sash: '#b8312a', item: 'staff' },
  c14_steward: { skin: 'fair', tunic: '#3a4a3a', legs: '#3a3a52', hat: 'cap', hatCol: '#22202e', moustache: '#4a3a2a', item: 'book', boots: '#2a1c18' },
  c14_peasant: { skin: 'tan', tunic: '#e0d8c8', legs: '#6a6a7a', hat: 'cap', hatCol: '#6a5a4a', beard: '#7a5a3a', sash: '#b8312a', item: sickle },
  c14_peasantw: { skin: 'tan', robe: '#b8463a', hat: kerchief('#e8c860'), trim: '#e8e0d0', item: sheafItem },
  c14_peasantw2: { skin: 'fair', robe: '#5a6a9a', hat: kerchief('#ece6da'), trim: '#b8312a', item: sickle },
  c14_boy: { skin: 'tan', tunic: '#c8b898', legs: '#7a6a5a', hat: 'cap', hatCol: '#8a5a3a' },
  c14_oldbeliever: { skin: 'fair', robe: '#3a2a22', hat: 'hood', hatCol: '#2a2222', beard: '#a8a0a0', beard2: 1, item: crossItem },
  c14_rebel: { skin: 'tan', tunic: '#8a3a2a', legs: '#4a4458', hat: papakha('#8a3a2a', '#4a3a2a'), beard: '#2a1c18', item: axe, boots: '#2a1c18' },
  c14_taxman: { skin: 'fair', robe: '#5a3a5a', hat: boyarHat('#4a3a2a'), beard: '#5a4a3a', beard2: 1, item: 'scroll' },
  // St. Petersburg
  c14_peter: { skin: 'fair', tunic: '#2f4a7a', legs: '#2a2a3a', hat: 'cap', hatCol: '#3a2a22', hair: '#3a2a22', moustache: '#2a1c18', trim: GOLD, sash: '#e8c860', item: 'hammer', boots: '#1a1418' },
  c14_shipwright: { skin: 'pale', tunic: '#7a5a3a', legs: '#5a5a6a', hat: 'brim', hatCol: '#4a3a2a', moustache: '#a87a4a', item: 'hammer' },
  c14_teacher: { skin: 'fair', tunic: '#3a3a52', legs: '#3a3a52', hat: wig('#d8d4cc'), collar: '#ffffff', item: 'book', boots: '#2a1c18' },
  c14_police: { skin: 'fair', tunic: '#22202e', legs: '#22202e', hat: tricorn(), collar: '#ffffff', item: 'scroll', boots: '#1a1418' },
  c14_noblewoman: { skin: 'pale', robe: '#d88aa8', hat: wig('#e8e4dc'), trim: '#ffffff', collar: '#ffffff', item: fanItem },
  c14_oldnoble: { skin: 'fair', robe: '#6a2a5a', hat: boyarHat('#3a2a22'), beard: '#3a2a22', beard2: 1, trim: '#c9a860' },
  c14_newnoble: { skin: 'fair', tunic: '#3f6a5a', legs: '#e8e0d0', hat: tricorn(), collar: '#ffffff', trim: GOLD, boots: '#1a1418' },
  c14_merchant: { skin: 'pale', tunic: '#22202e', legs: '#22202e', hat: 'brim', hatCol: '#22202e', collar: '#ffffff', moustache: '#c9a860', item: 'book', boots: '#2a1c18' },
  c14_sailor: { skin: 'tan', tunic: '#3f6aa8', legs: '#e8e0d0', hat: 'cap', hatCol: '#22202e', item: telescope },
  c14_grumbler: { skin: 'fair', robe: '#5a4a3a', hat: kamilavka, beard: '#d8d8d8', beard2: 1, item: 'book' },
  // Catherine's court
  c14_catherine: { skin: 'pale', robe: '#e8e0f0', hat: empress, trim: GOLD, collar: GOLD, sash: '#3f6aa8', item: scepter },
  c14_philosopher: { skin: 'pale', tunic: '#7a5a3a', legs: '#3a3a52', hat: wig('#f4f0e8'), collar: '#ffffff', item: 'book', boots: '#2a1c18' },
  c14_radishchev: { skin: 'fair', tunic: '#3a4a5a', legs: '#3a3a52', hat: wig('#d8d4cc'), collar: '#ffffff', item: quill, boots: '#2a1c18' },
  c14_explorer: { skin: 'tan', tunic: '#5a4a3a', legs: '#3a3a52', hat: 'fur', beard: '#5a4a3a', item: telescope, boots: '#2a1c18' },
  c14_general: { skin: 'fair', tunic: '#2f5a3a', legs: '#e8e0d0', hat: tricorn(INK, '#e8e4dc'), trim: GOLD, sash: '#b8312a', item: 'sword', boots: '#1a1418' },
  c14_envoy: { skin: 'pale', tunic: '#3a3a5a', legs: '#3a3a5a', hat: tricorn('#3a3a5a'), collar: '#ffffff', item: 'scroll', boots: '#1a1418' },
  c14_pugachev: { skin: 'tan', tunic: '#6a3a2a', legs: '#4a4458', hat: papakha('#6a3a2a', '#2a2222'), beard: '#2a1c18', beard2: 1, item: chain },
  c14_courtier: { skin: 'pale', tunic: '#a8487a', legs: '#e8e0d0', hat: wig(), collar: '#ffffff', item: 'book', boots: '#1a1418' },
  c14_lady: { skin: 'pale', robe: '#8ab0d8', hat: wig('#f4f0e8'), trim: '#ffffff', item: fanItem },
};

// ---------------------------------------------------------------- the boss

function paintBoss(scene) {
  // The Autocrat of All the Russias: the rift has taken the shape of absolute
  // power. A towering robed figure with a crown like a gold dome, a scepter,
  // and a cloak of sheaves and snow.
  tex(scene, 'c14_autocrat', 64, 64, ({ R, E, A }) => {
    E('#1a0c2a', 32, 61, 26, 3, 0.35);
    // the robe, flaring out
    for (let j = 0; j < 36; j++) {
      const w = Math.round(9 + j * 0.55);
      R('#6a1a2a', 32 - w, 26 + j, w * 2, 1);
      R(sh('#6a1a2a', 0.9), 32 - w, 26 + j, 3, 1); R(sh('#6a1a2a', -1.2), 32 + w - 4, 26 + j, 4, 1);
    }
    R(GOLD, 30, 26, 4, 36); R(sh(GOLD, 0.8), 30, 26, 1, 36);
    for (let j = 30; j < 60; j += 5) R(GOLD, 22 - (j - 30) * 0.3, j, 3, 1);
    R('#f4f0e4', 14, 56, 36, 4); for (let i = 15; i < 50; i += 4) R('#2a2222', i, 57, 1, 2);   // ermine hem
    // head in shadow, burning eyes
    E('#2a1422', 32, 22, 8, 7); E('#c9b8ff', 29, 22, 1.6, 1.2); E('#c9b8ff', 35, 22, 1.6, 1.2); R('#ffffff', 29, 22, 1, 1); R('#ffffff', 35, 22, 1, 1);
    R('#2a1422', 26, 26, 12, 6); for (let i = 27; i < 38; i += 2) R('#4a3a3a', i, 28, 1, 4);
    // the crown, a gold onion dome
    for (let j = 0; j < 16; j++) {
      const t = (j + 0.5) / 16, half = Math.max(1, Math.sin(Math.PI * Math.pow(t, 1.36)) * 9);
      R(sh(GOLD, 0.6), 32 - half, 1 + j, half, 1); R(sh(GOLD, -0.8), 32, 1 + j, half, 1);
    }
    R('#b8312a', 30, 10, 4, 3); R('#3f6aa8', 25, 12, 2, 2); R('#3f6aa8', 37, 12, 2, 2);
    R('#5a3a28', 22, 15, 20, 3); R(sh('#5a3a28', 0.8), 22, 15, 20, 1);
    // scepter and orb
    R(GOLD, 52, 14, 2, 36); E(GOLD, 53, 12, 3, 3); R('#c9b8ff', 52, 10, 2, 2);
    E(GOLD, 10, 40, 5, 5); R('#b8312a', 9, 32, 2, 5); R('#b8312a', 7, 34, 6, 1);
    A('#c9b8ff', 0.3, 28, 0, 8, 4);
  });
}

export function paintArt(scene) {
  paintMoscow(scene);
  paintSteppe(scene);
  paintVillage(scene);
  paintCapital(scene);
  paintSmall(scene);
  paintBoss(scene);
  paintPeople(scene, CAST);
}

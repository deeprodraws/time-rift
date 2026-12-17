// Chapter 8 art: Tenochtitlan, the floating gardens, Tula, Cuzco and the Inca
// road, painted in code at boot (no image files to load).
//
// Light comes from the top left. Every building gets a soft cast shadow on the
// ground to its lower right, lit and shaded faces, shadow under the eaves, and
// texture (stucco, fitted stone, thatch). A dark outline goes round the solid
// parts the way it does on the people.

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
  // a stuccoed wall, white or painted, with a shadow under the roof line
  k.stucco = (col, x, y, w, h, eave = 3) => {
    k.block(col, x, y, w, h); k.grain(col, x + 1, y + 1, w - 2, h - 2, 0.08, 3);
    A(SHADE, 0.3, x, y, w, eave); A(SHADE, 0.15, x, y + eave, w, 2);
  };
  // a flat roof with a parapet: a stripe of lit edge on top, painted band below
  k.parapet = (col, x, y, w, band) => {
    k.block(col, x, y, w, 4);
    if (band) { R(band, x, y + 4, w, 2); R(sh(band, -1), x, y + 5, w, 1); }
    for (let i = x + 2; i < x + w - 2; i += 6) { R(sh(col, 0.9), i, y - 2, 3, 2); R(sh(col, -0.8), i + 2, y - 2, 1, 2); }
  };
  // a rooftop garden: shrubs and flowers poking above the parapet
  k.garden = (x, y, w, s = 1) => {
    for (let i = x; i < x + w; i += 4) {
      const hh = 3 + Math.floor(hash(i, y, s) * 4);
      E('#3f8a4a', i + 2, y - hh / 2, 2.6, hh / 2 + 1); E('#5aa85a', i + 1.5, y - hh / 2 - 1, 1.4, hh / 3 + 0.5);
      if (hash(i, y, s + 3) > 0.45) R(hash(i, y, s + 4) > 0.5 ? '#f4d03f' : '#e86a8a', i + 1 + Math.floor(hash(i, 1, s) * 3), y - hh, 1, 1);
    }
  };
  // a garland of flowers strung along a wall
  k.garland = (x, y, w) => {
    for (let i = 0; i < w; i++) {
      const dy = Math.round(Math.sin((i / w) * Math.PI) * 3);
      R('#3f8a4a', x + i, y + dy, 1, 1);
      if (i % 3 === 0) R(i % 2 ? '#f4d03f' : '#e8564a', x + i, y + dy + 1, 1, 1);
    }
  };
  k.door = (x, y, w, h, col = '#1c1020') => { R(col, x, y, w, h); A('#ffb050', 0.22, x + 1, y + h - 3, w - 2, 2); R(sh('#d8cfbc', -0.6), x - 1, y - 1, w + 2, 1); };
  // fitted stones, cut so close no mortar is needed (Inca walls)
  k.ashlar = (col, x, y, w, h, s = 1) => {
    R(col, x, y, w, h);
    let j = y;
    while (j < y + h) {
      const rh = 4 + Math.floor(hash(x, j, s) * 3);
      let i = x + (hash(j, x, s) * 4 | 0) - 4;
      while (i < x + w) {
        const rw = 5 + Math.floor(hash(i, j, s + 1) * 6);
        const x0 = Math.max(x, i), x1 = Math.min(x + w, i + rw), y1 = Math.min(y + h, j + rh);
        const c = sh(col, (hash(i, j, s + 2) - 0.5) * 0.6);
        R(c, x0, j, x1 - x0, y1 - j);
        R(sh(c, 0.7), x0, j, x1 - x0, 1); R(sh(c, 0.4), x0, j, 1, y1 - j);
        R(sh(col, -1.3), x1 - 1, j, 1, y1 - j); R(sh(col, -1.3), x0, y1 - 1, x1 - x0, 1);
        i += rw;
      }
      j += rh;
    }
  };
  // a thatched roof: steep straw, lit on the left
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
    for (let i = x; i < x + w; i += 2) R(sh(col, -1.2), i, y + h - 1, 1, 1 + (i % 4 === 0 ? 1 : 0));
    A(SHADE, 0.3, x + 2, y + h, w - 4, 2);
  };
  // stone steps
  k.steps = (col, x, y, w, n = 3) => { for (let i = 0; i < n; i++) { R(sh(col, 0.5 - i * 0.4), x - i * 2, y + i * 2, w + i * 4, 2); R(sh(col, -1), x - i * 2, y + i * 2 + 1, w + i * 4, 1); } };
  // A Mesoamerican stepped pyramid seen from the front: tiers that shrink
  // toward the top, each with a lit ledge and a shaded face.
  //   cx: centre. base: y of the ground. w0/w1: bottom and top width.
  k.pyramid = (col, cx, base, w0, w1, h, tiers, o = {}) => {
    const th = h / tiers;
    for (let t = 0; t < tiers; t++) {
      const wt = Math.round(w0 - (w0 - w1) * (t / tiers)), y0 = Math.round(base - (t + 1) * th), hh = Math.round(th);
      const x0 = Math.round(cx - wt / 2);
      R(col, x0, y0, wt, hh);
      R(sh(col, 0.5), x0, y0, Math.round(wt * 0.18), hh);                 // lit left face
      R(sh(col, -0.7), x0 + Math.round(wt * 0.78), y0, wt - Math.round(wt * 0.78), hh);   // shaded right face
      R(sh(col, 1), x0, y0, wt, 1);                                       // the ledge, catching the light
      A(SHADE, 0.35, x0, y0 + hh - 2, wt, 2);                             // shadow under the next ledge
      if (o.band) { R(o.band, x0, y0 + 2, wt, 1); R(sh(o.band, -0.8), x0 + Math.round(wt * 0.78), y0 + 2, wt - Math.round(wt * 0.78), 1); }
      k.grain(col, x0 + 1, y0 + 1, wt - 2, hh - 3, 0.06, t + 2);
    }
  };
  // a staircase running up the front of a pyramid, with balustrades
  k.stair = (cx, top, base, w, col = '#e8e0cc', rail = '#b84a32') => {
    for (let y = top; y < base; y++) {
      R(((y - top) % 3) ? col : sh(col, -0.8), cx - w / 2, y, w, 1);
      if ((y - top) % 3 === 1) R(sh(col, 0.6), cx - w / 2, y, w, 1);
    }
    R(rail, cx - w / 2 - 2, top, 2, base - top); R(sh(rail, 0.7), cx - w / 2 - 2, top, 1, base - top);
    R(rail, cx + w / 2, top, 2, base - top); R(sh(rail, -1), cx + w / 2 + 1, top, 1, base - top);
  };
  return k;
}

// ---------------------------------------------------------------- palette

const STUCCO = '#ece4d0', OCHRE = '#b84a32', TURQ = '#3fb2a8', BLUE = '#3f7ab8', GOLD = '#e8b84a', BASALT = '#7a7280',
  CEDAR = '#8a5230', REED = '#b8a25a', INCA_STONE = '#a89a82', THATCH = '#c9a85a', OBSID = '#2a2434', CREAM = '#f1ece0';

// ---------------------------------------------------------------- Tenochtitlan

function paintCity(scene) {
  // The Great Temple: a stepped pyramid with two shrines on top, Tlaloc's
  // (blue and white, for rain) and Huitzilopochtli's (red, for the sun warrior),
  // and a double staircase up the front.
  tex(scene, 'c8_templo', 152, 140, p => {
    const { R, A, E, cast, pyramid, stair, stucco, block } = p;
    cast(8, 136, 140, 6);
    pyramid(STUCCO, 76, 138, 146, 90, 84, 5, { band: '#d8cfbc' });
    // the platform on top
    block(sh(STUCCO, 0.2), 30, 50, 92, 6);
    // double stairs, one up to each shrine
    stair(58, 54, 138, 16, '#e8e0cc', BLUE); stair(94, 54, 138, 16, '#e8e0cc', OCHRE);
    A(SHADE, 0.2, 66, 56, 20, 82);
    // Tlaloc's shrine, on the left
    stucco(CREAM, 38, 22, 36, 28, 3);
    for (let y = 10; y < 22; y += 4) { R(BLUE, 36, y, 40, 2); R(CREAM, 36, y + 2, 40, 2); }
    R(sh(BLUE, -1), 70, 10, 6, 12); A(SHADE, 0.3, 36, 20, 40, 2);
    for (let x = 40; x < 74; x += 6) E('#ffffff', x, 6, 2, 2); R(BLUE, 36, 8, 40, 2);
    R('#1c1020', 50, 32, 12, 18); A('#7df0ff', 0.25, 51, 44, 10, 4);
    for (let x = 40; x < 72; x += 4) R(BLUE, x, 26, 2, 2);
    // Huitzilopochtli's shrine, on the right
    stucco('#d8603e', 80, 22, 36, 28, 3);
    for (let y = 10; y < 22; y += 3) R(y % 6 ? OCHRE : sh(OCHRE, 0.7), 78, y, 40, 3);
    R(sh(OCHRE, -1), 112, 10, 6, 12); A(SHADE, 0.3, 78, 20, 40, 2);
    for (let x = 82; x < 116; x += 6) { R(CREAM, x, 5, 3, 3); R(sh(CREAM, -0.8), x + 2, 6, 1, 2); }
    R('#1c1020', 92, 32, 12, 18); A('#ffb050', 0.3, 93, 44, 10, 4);
    for (let x = 82; x < 114; x += 4) R(GOLD, x, 26, 2, 1);
    // smoke from the braziers in front of each shrine
    A('#c9c0d0', 0.35, 46, 0, 3, 6); A('#c9c0d0', 0.35, 104, 0, 3, 6);
  });
  tex(scene, 'c8_brazier', 16, 26, ({ R, A, E, cast }) => {
    cast(2, 24, 12, 2);
    R(BASALT, 4, 12, 8, 12); R(sh(BASALT, 0.8), 4, 12, 2, 12); R(sh(BASALT, -1), 10, 12, 2, 12);
    R(sh(BASALT, 0.4), 2, 10, 12, 3); E('#ff8a2a', 8, 8, 4, 3); E('#ffe08a', 8, 7, 2, 2); A('#ff8a2a', 0.5, 6, 1, 4, 4);
  });
  // The palace of the Great Speaker: two storeys of stucco around a columned
  // porch, red and turquoise bands, garlands and a garden on the roof.
  tex(scene, 'c8_palace', 120, 84, p => {
    const { R, A, cast, stucco, parapet, garden, garland, door, steps, block } = p;
    cast(6, 80, 108, 6);
    block('#d8cfbc', 4, 70, 112, 12);                 // the raised terrace
    steps('#d8cfbc', 48, 76, 24, 3);
    stucco(STUCCO, 10, 40, 100, 30, 4);              // ground floor
    parapet(STUCCO, 8, 34, 104, OCHRE);
    stucco(STUCCO, 26, 14, 68, 20, 3);               // upper floor
    parapet(STUCCO, 24, 8, 72, TURQ);
    garden(26, 8, 68, 2); garden(10, 34, 14, 3); garden(96, 34, 14, 4);
    // the porch: square pillars with the doorway between them
    for (let x = 18; x <= 98; x += 16) { block(sh(STUCCO, 0.3), x, 42, 5, 28); A(SHADE, 0.3, x + 5, 44, 2, 26); }
    door(52, 48, 16, 22);
    for (let x = 32; x < 92; x += 12) { R('#1c1020', x, 20, 5, 8); R(sh('#d8cfbc', 0.5), x - 1, 19, 7, 1); }
    garland(14, 40, 30); garland(76, 40, 30); garland(30, 14, 26); garland(64, 14, 26);
    R(GOLD, 58, 4, 4, 4); R(TURQ, 59, 5, 2, 2);
  });
  // A calpulli ward's own shrine: a small stepped platform with a little temple.
  tex(scene, 'c8_shrine', 52, 56, p => {
    const { R, cast, pyramid, stair, stucco } = p;
    cast(2, 52, 48, 4);
    pyramid('#e0d6c0', 26, 54, 48, 30, 26, 3);
    stair(26, 28, 54, 8, '#e8e0cc', OCHRE);
    stucco(CREAM, 14, 10, 24, 18, 2);
    R(OCHRE, 12, 6, 28, 4); R(sh(OCHRE, 0.8), 12, 6, 28, 1); R('#1c1020', 22, 16, 8, 12);
    R(TURQ, 14, 12, 24, 1);
  });
  // The calpulli school: a long flat-roofed hall around a doorway.
  tex(scene, 'c8_school', 52, 42, p => {
    const { R, cast, stucco, parapet, door, garden } = p;
    cast(2, 40, 48, 4);
    stucco('#e8dcc4', 3, 14, 46, 26, 3);
    parapet('#e8dcc4', 2, 9, 48, BLUE);
    door(21, 24, 10, 16);
    for (const x of [8, 37]) { R('#1c1020', x, 22, 6, 6); R(sh('#d8cfbc', 0.5), x - 1, 21, 8, 1); }
    garden(6, 9, 10, 7);
  });
  // An ordinary house: one storey of stucco or adobe with a little roof garden.
  [['c8_house', '#e8dcc4', OCHRE, 1], ['c8_house_b', '#d8c4a4', TURQ, 2]].forEach(([key, col, band, s]) => tex(scene, key, 50, 44, p => {
    const { R, cast, stucco, parapet, door, garden } = p;
    cast(2, 42, 46, 4);
    stucco(col, 4, 18, 42, 24, 3);
    parapet(col, 3, 13, 44, band);
    garden(4, 13, 42, s);
    door(18 + s, 28, 9, 14);
    R('#1c1020', 33, 25, 6, 5); R(sh(col, 0.5), 32, 24, 8, 1);
  }));
  // a noble's house: two storeys, cedar beams, garlands, a roof garden
  tex(scene, 'c8_noblehouse', 84, 70, p => {
    const { R, cast, stucco, parapet, garden, garland, door, block } = p;
    cast(4, 66, 78, 5);
    stucco(STUCCO, 4, 36, 76, 32, 4);
    parapet(STUCCO, 3, 31, 78, OCHRE);
    stucco(STUCCO, 14, 12, 56, 19, 3);
    parapet(STUCCO, 13, 7, 58, TURQ);
    garden(14, 7, 56, 5); garden(4, 31, 10, 6); garden(70, 31, 10, 8);
    for (let x = 16; x < 70; x += 7) { R(CEDAR, x, 31, 4, 2); R(sh(CEDAR, 0.8), x, 31, 4, 1); }   // beam ends
    door(36, 46, 12, 22);
    for (const x of [14, 60]) { R('#1c1020', x, 46, 8, 8); R(sh('#d8cfbc', 0.5), x - 1, 45, 10, 1); }
    for (const x of [22, 54]) R('#1c1020', x, 18, 7, 7);
    garland(6, 38, 26); garland(52, 38, 26); garland(16, 13, 22); garland(46, 13, 22);
    block(sh(STUCCO, -0.3), 30, 66, 24, 3);
  });
  // the knights' hall, with a jaguar and an eagle painted on its front
  tex(scene, 'c8_knighthall', 84, 56, p => {
    const { R, E, cast, stucco, parapet, door } = p;
    cast(4, 54, 78, 4);
    stucco('#e0d2b4', 4, 18, 76, 36, 4);
    parapet('#e0d2b4', 3, 13, 78, OCHRE);
    door(36, 34, 12, 20);
    // jaguar: a yellow cat's head with black spots
    E('#e8b84a', 18, 32, 9, 8); E(sh('#e8b84a', 0.7), 15, 29, 4, 3);
    R('#e8b84a', 10, 23, 4, 4); R('#e8b84a', 22, 23, 4, 4);
    for (const [x, y] of [[13, 30], [20, 28], [23, 34], [15, 36], [19, 33]]) R('#2a1c18', x, y, 2, 2);
    R('#1c1020', 14, 31, 2, 1); R('#1c1020', 20, 31, 2, 1); R('#f4f1e8', 15, 37, 6, 1);
    // eagle: a head with a hooked beak and feathers
    E('#7a5a38', 66, 31, 8, 8); E(sh('#7a5a38', 0.7), 63, 28, 4, 3);
    R(GOLD, 58, 31, 5, 3); R(GOLD, 57, 33, 2, 2); R('#1c1020', 64, 29, 2, 2);
    for (let i = 0; i < 4; i++) R(i % 2 ? '#f4f1e8' : '#3f8a4a', 70 + i * 2, 22 + i, 2, 10);
    R(GOLD, 8, 48, 68, 2);
  });
  // the palace storehouse, piled high with tribute
  tex(scene, 'c8_storehouse', 52, 46, p => {
    const { R, cast, stucco, parapet, door } = p;
    cast(2, 44, 48, 4);
    stucco('#dccfb0', 4, 16, 44, 28, 3);
    parapet('#dccfb0', 3, 11, 46, '#8a5230');
    door(18, 26, 14, 18, '#2a1c18');
    for (let i = 0; i < 3; i++) { R(CREAM, 6 + i * 4, 32 - i * 3, 10, 3); R(sh(CREAM, -0.8), 6 + i * 4, 34 - i * 3, 10, 1); R(OCHRE, 8 + i * 4, 33 - i * 3, 6, 1); }
  });
  // the aviary: a long cage of cane on a stucco base, birds inside
  tex(scene, 'c8_aviary', 84, 60, p => {
    const { R, E, A, cast, stucco, parapet } = p;
    cast(4, 58, 78, 4);
    stucco(STUCCO, 4, 44, 76, 14, 2);
    A('#3f8a4a', 0.35, 6, 14, 72, 30);
    for (let x = 6; x < 80; x += 4) { R(REED, x, 12, 1, 32); R(sh(REED, -0.8), x + 1, 12, 1, 32); }
    for (let y = 14; y < 44; y += 8) R(sh(REED, -0.4), 6, y, 72, 1);
    parapet(STUCCO, 3, 8, 78, TURQ);
    const birds = [[16, 24, '#d6432e', GOLD], [30, 34, '#3fae8a', '#3f7ab8'], [46, 22, '#3f7ab8', GOLD], [60, 32, '#d6432e', '#3fae8a'], [70, 20, '#f4d03f', '#3f8a4a']];
    for (const [x, y, a, b] of birds) { E(a, x, y, 3, 2.5); R(b, x - 4, y, 3, 1); R(GOLD, x + 3, y - 1, 2, 1); R('#1c1020', x + 1, y - 1, 1, 1); R(a, x - 1, y + 2, 1, 3); }
    R(CEDAR, 20, 28, 18, 1); R(CEDAR, 50, 26, 20, 1);
  });
  // market stalls of the Tlatelolco market: a mat awning on four poles
  const stall = (key, goods, s) => tex(scene, key, 52, 38, p => {
    const { R, A, E, cast } = p;
    cast(4, 36, 44, 3);
    for (const x of [6, 44]) { R(CEDAR, x, 10, 2, 26); R(sh(CEDAR, 0.8), x, 10, 1, 26); }
    for (let x = 2; x < 50; x++) for (let y = 4; y < 12; y++) R(((x + y) % 4 < 2) ? REED : sh(REED, -0.4), x, y);
    R(sh(REED, 0.8), 2, 4, 48, 1); R(sh(REED, -1.2), 2, 11, 48, 1); A(SHADE, 0.3, 4, 12, 44, 3);
    R('#c9a870', 4, 28, 44, 3); R(sh('#c9a870', -1), 4, 30, 44, 1);   // the mat on the ground
    goods(p, s);
  });
  stall('c8_stall', ({ R, E }) => {   // cacao beans, baskets and pots
    for (const x of [10, 22, 34]) { E('#a8703a', x, 26, 5, 3); E('#5a2a1a', x, 24, 4, 2); for (let i = -3; i < 4; i += 2) R('#7a3a22', x + i, 23, 1, 1); }
    E('#b8603a', 43, 25, 3, 4); R(sh('#b8603a', 0.8), 41, 23, 1, 3); R('#f4f1e8', 41, 25, 5, 1);
  });
  stall('c8_stall2', ({ R }) => {     // folded cloth, feathers and stones
    for (let i = 0; i < 3; i++) { R([CREAM, '#3f7ab8', '#d6432e'][i], 8 + i * 9, 22, 8, 6); R(sh([CREAM, '#3f7ab8', '#d6432e'][i], -1), 8 + i * 9, 27, 8, 1); R(GOLD, 9 + i * 9, 24, 6, 1); }
    for (let i = 0; i < 5; i++) { R(i % 2 ? '#3fae8a' : '#2f8a5a', 38 + i * 2, 14 + i, 1, 14 - i); R(GOLD, 38 + i * 2, 14 + i, 1, 1); }
    R(TURQ, 36, 26, 2, 2); R('#7df0ff', 36, 26, 1, 1);
  });
  // the market judges' low platform and mat seat
  tex(scene, 'c8_dais', 20, 18, ({ R, cast, block }) => {
    cast(1, 16, 18, 2);
    block('#d8cfbc', 1, 8, 18, 9); R('#c9a870', 3, 6, 14, 3); R(OCHRE, 3, 6, 14, 1); R(GOLD, 9, 12, 2, 2);
  });
  // a stone metate with its hand stone and a pile of corn
  tex(scene, 'c8_metate', 22, 12, ({ R, E, A }) => {
    A(SHADE, 0.25, 2, 9, 18, 3);
    R(BASALT, 3, 4, 14, 5); R(sh(BASALT, 0.8), 3, 4, 14, 1); R(sh(BASALT, -1), 3, 8, 14, 1);
    R(BASALT, 4, 9, 2, 2); R(BASALT, 14, 9, 2, 2);
    R(sh(BASALT, 0.4), 7, 2, 7, 2); R(sh(BASALT, 1), 7, 2, 7, 1);
    E('#f4d03f', 19, 8, 3, 2); R(sh('#f4d03f', -0.6), 18, 8, 3, 1);
  });
  // a backstrap loom with a cloth half woven
  tex(scene, 'c8_loom', 20, 16, ({ R }) => {
    R(CEDAR, 1, 2, 18, 2); R(CEDAR, 1, 12, 18, 2);
    for (let x = 2; x < 18; x += 2) R(CREAM, x, 4, 1, 8);
    R('#d6432e', 2, 8, 16, 4); R(GOLD, 2, 9, 16, 1); R('#3f7ab8', 2, 11, 16, 1);
  }, { noLine: true });
  // a dugout canoe tied at the dock, and the one you paddle
  const canoe = (key, load) => tex(scene, key, 34, 14, ({ R, E, A }) => {
    A('#0a2a3a', 0.3, 3, 9, 30, 4);
    R(CEDAR, 4, 6, 26, 5); R(sh(CEDAR, 0.8), 4, 6, 26, 1); R(sh(CEDAR, -1.2), 4, 10, 26, 1);
    R(CEDAR, 2, 5, 3, 4); R(CEDAR, 29, 5, 3, 4); R(sh(CEDAR, -1.6), 6, 7, 22, 2);
    if (load) for (let i = 0; i < load; i++) { R(CREAM, 8 + i * 7, 3, 6, 4); R(OCHRE, 9 + i * 7, 4, 4, 1); }
  });
  canoe('c8_canoe_moored', 0); canoe('c8_canoe', 0); canoe('c8_canoe1', 1); canoe('c8_canoe2', 2); canoe('c8_canoe3', 3);
  // a pile of tribute mantles waiting at a landing
  tex(scene, 'c8_mantles', 22, 16, ({ R, cast }) => {
    cast(2, 14, 18, 2);
    for (let i = 0; i < 4; i++) {
      const y = 12 - i * 3, x = 3 + (i % 2);
      R(CREAM, x, y, 15, 3); R(sh(CREAM, 0.8), x, y, 15, 1); R(sh(CREAM, -1), x + 14, y, 1, 3);
      R(i % 2 ? '#3f7ab8' : OCHRE, x + 2, y + 1, 11, 1);
    }
  });
}

// ---------------------------------------------------------------- the lake

function paintLake(scene) {
  tex(scene, 'c8_willow', 34, 46, ({ R, E, cast }) => {
    cast(4, 44, 26, 3);
    R('#6b4a30', 15, 20, 4, 24); R(sh('#6b4a30', 0.8), 15, 20, 1, 24);
    E('#4e8a4a', 17, 16, 15, 13); E(sh('#4e8a4a', 0.7), 13, 11, 8, 7); E(sh('#4e8a4a', -0.8), 24, 21, 7, 7);
    for (let i = 3; i < 32; i += 2) { const len = 6 + Math.floor(hash(i, 2, 4) * 12); R(i < 16 ? '#5aa85a' : '#3f7a3f', i, 18 + (i % 3), 1, len); }
  });
  // a new chinampa, stage by stage: stakes in the water, a cane frame, weeds,
  // mud and earth, then willows at the corners
  for (let s = 0; s <= 4; s++) tex(scene, 'c8_plot' + (s ? s : ''), 56, 44, ({ R: R0, E: E0, A: A0 }) => {
    const R = (c, x, y, w, h) => R0(c, x, y + 10, w, h), E = (c, x, y, rx, ry, a) => E0(c, x, y + 10, rx, ry, a), A = (c, a, x, y, w, h) => A0(c, a, x, y + 10, w, h);
    A('#0a2a3a', 0.25, 2, 24, 52, 8);
    if (s >= 3) { R('#6b4a30', 4, 14, 48, 12); R(sh('#6b4a30', 0.6), 4, 14, 48, 2); for (let i = 6; i < 50; i += 3) R('#5a7a32', i, 15 + (i % 2), 1, 1); }
    else if (s >= 2) { R('#3f6a3a', 4, 16, 48, 10); for (let i = 5; i < 51; i += 2) R(hash(i, 1, 5) > 0.5 ? '#5a8a4a' : '#2f5a3a', i, 16 + Math.floor(hash(i, 2, 5) * 8), 1, 2); }
    if (s >= 1) {
      R(REED, 3, 14, 50, 2); R(REED, 3, 25, 50, 2); R(REED, 3, 14, 2, 13); R(REED, 51, 14, 2, 13);
      for (let i = 8; i < 50; i += 8) R(sh(REED, -0.6), i, 14, 1, 13);
    }
    for (const [x, y] of [[4, 12], [52, 12], [4, 26], [52, 26]]) { R(CEDAR, x - 1, y - 6, 2, 10); R(sh(CEDAR, 0.8), x - 1, y - 6, 1, 10); }
    if (s >= 4) for (const x of [6, 50]) { R('#6b4a30', x, 2, 2, 14); E('#4e8a4a', x + 1, 4, 5, 5); E(sh('#4e8a4a', 0.6), x, 2, 3, 3); for (let i = -4; i < 6; i += 2) R('#5aa85a', x + i, 6, 1, 5); }
  });
  // corn on the chinampas: green, and gold when ripe
  tex(scene, 'c8_corn', 16, 16, ({ R }) => {
    for (let i = 1; i < 16; i += 3) { const h = 8 + Math.floor(hash(i, 3, 2) * 5); R('#3f7a3a', i, 16 - h, 1, h); R('#5aa85a', i + 1, 16 - h + 3, 1, 2); R('#5aa85a', i - 1, 16 - h + 6, 1, 2); }
  }, { noLine: true });
  tex(scene, 'c8_corn_ripe', 16, 16, ({ R }) => {
    for (let i = 1; i < 16; i += 3) { const h = 9 + Math.floor(hash(i, 3, 2) * 5); R('#8a8a3a', i, 16 - h, 1, h); R('#f4d03f', i + 1, 16 - h + 2, 2, 4); R('#c9a83a', i + 1, 16 - h + 5, 2, 1); R('#e8c460', i - 1, 16 - h + 5, 1, 2); }
  }, { noLine: true });
  tex(scene, 'c8_reeds', 18, 22, ({ R }) => {
    for (let i = 1; i < 17; i += 2) { const h = 10 + Math.floor(hash(i, 1, 3) * 10); R(i % 4 ? '#7a9a4a' : '#5a7a3a', i, 22 - h, 1, h); R('#8a6a3a', i, 22 - h - 2, 1, 3); }
  });
  tex(scene, 'c8_reedhut', 50, 42, ({ R, cast, thatch }) => {
    cast(2, 40, 46, 4);
    for (let x = 6; x < 44; x++) R(((x % 3) ? REED : sh(REED, -0.6)), x, 22, 1, 18);
    R(sh(REED, 0.6), 6, 22, 3, 18); R(sh(REED, -1), 41, 22, 3, 18);
    thatch('#b89a58', 2, 4, 46, 20, { peak: 0.38 });
    R('#2a1c18', 20, 28, 9, 12);
  });
  tex(scene, 'c8_fire', 16, 14, ({ R, E, A }) => {
    E('#3a2a22', 8, 11, 6, 2); R('#6b4a30', 3, 10, 10, 2);
    E('#ff8a2a', 8, 7, 4, 4); E('#ffe08a', 8, 7, 2, 2.5); A('#ff8a2a', 0.5, 6, 0, 4, 3);
  });
  // a prickly pear cactus on its rock, and the same with the eagle on it,
  // a serpent in its beak
  const cactus = (p, top) => {
    const { R, E, cast, block } = p;
    cast(4, top + 46, 28, 3);
    block('#8a8478', 6, top + 38, 26, 10);
    const pads = [[19, 34, 7, 6], [12, 26, 5, 5], [26, 24, 5, 5], [19, 18, 5, 6], [9, 16, 4, 4], [29, 13, 4, 4]];
    for (const [x, y, rx, ry] of pads) { E('#3f8a4a', x, top + y, rx, ry); E(sh('#3f8a4a', 0.7), x - 1, top + y - 1, rx * 0.5, ry * 0.5); for (let i = 0; i < 3; i++) R('#f4f1e8', x - rx + 2 + i * 3, top + y - 1 + (i % 2) * 2, 1, 1); }
    E('#d6432e', 12, top + 21, 1.5, 1.5); E('#d6432e', 27, top + 19, 1.5, 1.5);
  };
  tex(scene, 'c8_cactus', 38, 50, p => cactus(p, 2));
  tex(scene, 'c8_cactus_eagle', 38, 68, p => {
    cactus(p, 20);
    const { R, E } = p;
    E('#5a3a22', 19, 22, 7, 8); E(sh('#5a3a22', 0.8), 17, 19, 3, 4);           // body
    for (let i = 0; i < 11; i++) {   // spread wings, raised in a V, feather tips at the ends
      const top = 3 + Math.round(i * 0.9), h = 3 + Math.round(i * 0.45);
      R('#3a2418', 3 + i, top, 1, h); R('#3a2418', 35 - i, top, 1, h);
      R(sh('#5a3a22', 0.8), 3 + i, top, 1, 1); R(sh('#5a3a22', 0.8), 35 - i, top, 1, 1);
      if (i < 5 && i % 2 === 0) { R('#2a1a10', 3 + i, top + h, 1, 2); R('#2a1a10', 35 - i, top + h, 1, 2); }
    }
    E('#5a3a22', 21, 10, 4, 4); R('#1c1020', 22, 9, 1, 1); R(GOLD, 24, 10, 3, 2); R(GOLD, 26, 11, 1, 2);
    R(GOLD, 16, 30, 2, 3); R(GOLD, 21, 30, 2, 3);
    for (let i = 0; i < 9; i++) R(i % 2 ? '#3f8a4a' : '#7aae3a', 26 + Math.round(Math.sin(i) * 2), 11 + i, 2, 1);   // the serpent
  });
  // birds: a little lake bird for the sky, and the eagle you follow
  [0, 1].forEach(f => {
    tex(scene, 'c8_bird' + (f ? '_w' : ''), 12, 8, ({ R }) => {
      R('#3a3440', 4, 3, 4, 2); R('#3a3440', 8, 2, 2, 2); R(GOLD, 10, 3, 1, 1);
      if (f) { R('#3a3440', 1, 1, 4, 1); R('#3a3440', 6, 0, 2, 3); } else { R('#3a3440', 1, 5, 4, 1); R('#3a3440', 5, 5, 2, 2); }
    });
    tex(scene, 'c8_eagle' + (f ? '_w' : ''), 30, 20, ({ R, E }) => {
      E('#5a3a22', 15, 11, 6, 4); E(sh('#5a3a22', 0.8), 13, 10, 3, 2);
      for (let i = 0; i < 7; i++) {
        const y = f ? 4 + i : 10 + Math.round(i * 0.6);
        R('#3a2418', 2 + i * 2, y, 2, f ? 8 - i : 4); R('#3a2418', 26 - i * 2, y, 2, f ? 8 - i : 4);
      }
      E('#f1ece0', 22, 9, 3, 2.5); R('#1c1020', 23, 8, 1, 1); R(GOLD, 25, 9, 3, 1); R(GOLD, 27, 10, 1, 1);
      R('#f1ece0', 7, 12, 3, 2);
    });
  });
}

// ---------------------------------------------------------------- Tula

function paintTula(scene) {
  // The temple at the back of the platform: a stepped base and a shrine wall.
  // Without the warrior columns its roof lies broken; with them it stands.
  const temple = (roof) => p => {
    const { R, A, E, cast, pyramid, stucco, ashlar } = p;
    cast(10, 66, 190, 4);
    pyramid('#a8907a', 104, 68, 212, 188, 26, 3, { band: '#8a3a2a' });
    stucco('#c9b8a0', 34, 18, 140, 24, 0);
    for (let x = 40; x < 170; x += 22) {   // reliefs of jaguars and eagles along the wall
      E(x % 44 === 40 ? '#c9a83a' : '#7a5a38', x + 6, 30, 5, 4); R('#2a1c18', x + 4, 29, 1, 1); R('#2a1c18', x + 8, 29, 1, 1);
    }
    R('#1c1020', 94, 26, 20, 16);
    if (roof) {
      R('#8a7a68', 28, 6, 152, 12); R(sh('#8a7a68', 0.9), 28, 6, 152, 2); R(sh('#8a7a68', -1), 28, 16, 152, 2);
      for (let x = 34; x < 176; x += 8) { R('#8a3a2a', x, 9, 4, 3); R('#c9a83a', x + 1, 10, 2, 1); }
      A(SHADE, 0.35, 34, 18, 140, 3);
    } else {
      for (const [x, y, w, a] of [[40, 12, 30, 0.2], [90, 9, 22, -0.25], [140, 13, 26, 0.15]]) {
        for (let i = 0; i < w; i++) R(sh('#8a7a68', (i % 5 ? 0 : -0.6)), x + i, y + Math.round(i * a), 1, 5);
      }
      for (let i = 0; i < 12; i++) R('#8a7a68', 30 + Math.floor(hash(i, 3, 8) * 150), 40 + Math.floor(hash(i, 4, 8) * 10), 3, 2);
    }
  };
  tex(scene, 'c8_toltemple', 212, 70, temple(false));
  tex(scene, 'c8_toltemple_roof', 212, 70, temple(true));
  // the beams laid over the warrior columns once they all stand again
  tex(scene, 'c8_porchroof', 168, 14, ({ R, A }) => {
    R('#8a7a68', 0, 2, 168, 8); R(sh('#8a7a68', 0.9), 0, 2, 168, 2); R(sh('#8a7a68', -1), 0, 9, 168, 1);
    for (let x = 3; x < 166; x += 8) { R('#8a3a2a', x, 4, 4, 3); R('#c9a83a', x + 1, 5, 2, 1); }
    A(SHADE, 0.4, 2, 10, 164, 3);
  });
  tex(scene, 'c8_socket', 18, 12, ({ R, A }) => {
    R('#6a5a4a', 1, 2, 16, 9); R('#4a3e34', 3, 4, 12, 5); A('#ffd75e', 0.25, 3, 4, 12, 5); R(sh('#6a5a4a', 0.8), 1, 2, 16, 1);
  }, { noLine: true });
  // a colossal warrior column: a stone warrior with a feathered headdress,
  // a breastplate, and a weapon held at his side
  tex(scene, 'c8_column', 18, 52, ({ R, A, E }) => {
    const st = '#a8987e', d = sh(st, -0.9), l = sh(st, 0.7);
    E(SHADE, 10, 50, 8, 2, 0.3);
    R(st, 3, 44, 12, 6); R(l, 3, 44, 12, 1);                 // base
    R(st, 4, 26, 10, 18); R(l, 4, 26, 2, 18); R(d, 12, 26, 2, 18);   // legs and kilt
    R(d, 8, 30, 1, 14);
    R(st, 3, 12, 12, 14); R(l, 3, 12, 2, 14); R(d, 13, 12, 2, 14);   // body
    E('#c9b090', 9, 18, 4, 3); R(d, 8, 17, 2, 2);                    // breastplate
    R(st, 5, 4, 8, 8); R(d, 6, 7, 2, 1); R(d, 10, 7, 2, 1); R(d, 7, 10, 4, 1);   // face
    for (let i = 0; i < 5; i++) R(i % 2 ? l : st, 4 + i * 2, 0, 2, 5);           // headdress of feathers
    R(d, 2, 14, 1, 16); R(d, 15, 14, 1, 14);
    A('#000000', 0.1, 9, 0, 9, 50);
  });
  tex(scene, 'c8_colonnade', 52, 40, ({ R, E, cast, block }) => {   // a carved wall with a jaguar and an eagle
    cast(2, 38, 48, 3);
    block('#b8a088', 2, 12, 48, 26);
    R('#8a3a2a', 2, 12, 48, 3); R('#c9a83a', 2, 14, 48, 1);
    E('#c9a83a', 14, 26, 6, 5); R('#2a1c18', 11, 25, 1, 1); R('#2a1c18', 16, 25, 1, 1); R('#2a1c18', 13, 28, 2, 1); R('#c9a83a', 9, 20, 2, 2); R('#c9a83a', 18, 20, 2, 2);
    E('#7a5a38', 38, 26, 6, 5); R(GOLD, 32, 26, 4, 2); R('#2a1c18', 38, 24, 1, 1);
  });
  tex(scene, 'c8_obsidian_pile', 50, 22, ({ R, cast }) => {
    cast(2, 20, 46, 2);
    for (let i = 0; i < 9; i++) {
      const x = 3 + (i % 5) * 9 + (i > 4 ? 4 : 0), y = i > 4 ? 6 : 12;
      R(OBSID, x, y, 8, 7); R('#5a5070', x, y, 8, 1); R('#8a80a0', x + 1, y + 1, 2, 2); R('#141018', x + 7, y + 1, 1, 6);
    }
    R(TURQ, 44, 14, 4, 4); R('#7df0ff', 44, 14, 2, 1);
  });
}

// ---------------------------------------------------------------- Cuzco and the road

function incaHouse(p, w, h, o = {}) {
  const { R, A, cast, ashlar, thatch } = p;
  const wh = o.wall ?? 22;
  cast(3, h - 2, w - 6, 4);
  ashlar(o.stone || INCA_STONE, 6, h - wh - 2, w - 12, wh, o.seed || 1);
  // trapezoid doorway and niches, wider at the bottom
  const dx = Math.floor(w / 2);
  for (let j = 0; j < 14; j++) R('#1c1020', dx - 4 - Math.floor(j / 5), h - 16 + j, 8 + 2 * Math.floor(j / 5), 1);
  for (const nx of o.niches || []) for (let j = 0; j < 7; j++) R('#2a2030', nx - 2 - Math.floor(j / 4), h - wh + 4 + j, 4 + 2 * Math.floor(j / 4), 1);
  thatch(o.thatch || THATCH, 2, h - wh - 2 - (o.roofH ?? 18), w - 4, (o.roofH ?? 18) + 2, { peak: 0.32 });
  A(SHADE, 0.3, 6, h - wh - 1, w - 12, 3);
}

function paintAndes(scene) {
  // The Temple of the Sun: walls of fitted stone, a gold band, the sun's disk
  // over the door, and a thatched roof.
  tex(scene, 'c8_suntemple', 152, 112, p => {
    const { R, A, E, cast, ashlar, thatch, block } = p;
    cast(6, 108, 140, 6);
    block('#9a8a72', 4, 96, 144, 14);
    ashlar('#b0a088', 10, 46, 132, 50, 4);
    R(GOLD, 10, 50, 132, 3); R(sh(GOLD, 1), 10, 50, 132, 1); R(sh(GOLD, -1), 10, 52, 132, 1);
    thatch(THATCH, 4, 6, 144, 42, { peak: 0.3 });
    for (let j = 0; j < 30; j++) R('#1c1020', 68 - Math.floor(j / 6), 66 + j, 16 + 2 * Math.floor(j / 6), 1);
    A('#ffd75e', 0.25, 64, 90, 24, 6);
    for (const nx of [26, 44, 108, 126]) for (let j = 0; j < 14; j++) R('#2a2030', nx - 3 - Math.floor(j / 7), 62 + j, 6 + 2 * Math.floor(j / 7), 1);
    E(GOLD, 76, 30, 13, 13); E(sh(GOLD, 0.9), 73, 27, 7, 7); E(sh(GOLD, -0.8), 80, 34, 5, 5);
    for (let a = 0; a < 16; a++) { const x = 76 + Math.cos(a * Math.PI / 8) * 16, y = 30 + Math.sin(a * Math.PI / 8) * 16; R(GOLD, x - 1, y - 1, 2, 2); }
    R('#8a5a1a', 71, 27, 2, 2); R('#8a5a1a', 79, 27, 2, 2); R('#8a5a1a', 72, 34, 8, 1);
    for (let i = 0; i < 3; i++) R(sh('#9a8a72', 0.6 - i * 0.4), 60 - i * 2, 98 + i * 4, 32 + i * 4, 3);
  });
  tex(scene, 'c8_weavehouse', 84, 58, p => {
    incaHouse(p, 84, 58, { niches: [18, 66], seed: 2 });
    const { R } = p;
    for (let i = 0; i < 4; i++) { R(['#d6432e', GOLD, '#3f7ab8', CREAM][i], 14 + i * 4, 52, 3, 4); }
  });
  tex(scene, 'c8_incahouse', 84, 54, p => incaHouse(p, 84, 54, { niches: [20, 64], seed: 3, thatch: '#b8984a' }));
  tex(scene, 'c8_quipuhouse', 52, 48, p => {
    incaHouse(p, 52, 48, { wall: 20, roofH: 16, seed: 5 });
    const { R } = p;
    R(CEDAR, 34, 28, 14, 1);
    for (let i = 0; i < 6; i++) { R(['#d6432e', GOLD, CREAM, '#3f7ab8', '#3f8a4a', '#8a5a3a'][i], 35 + i * 2, 29, 1, 9); R('#1c1020', 35 + i * 2, 31 + (i % 3) * 2, 1, 1); }
  });
  tex(scene, 'c8_tambo', 52, 48, p => {
    incaHouse(p, 52, 48, { wall: 20, roofH: 16, seed: 6, thatch: '#b8984a' });
    const { R, E } = p;
    E('#c9a870', 9, 44, 4, 3); E('#c9a870', 44, 44, 4, 3); R('#8a6a3a', 7, 41, 4, 1); R('#8a6a3a', 42, 41, 4, 1);
  });
  tex(scene, 'c8_huaca', 28, 26, ({ R, E, cast }) => {
    cast(2, 24, 24, 2);
    E('#8a8478', 14, 15, 12, 10); E(sh('#8a8478', 0.8), 10, 11, 6, 5); E(sh('#8a8478', -0.8), 19, 19, 6, 5);
    R(GOLD, 6, 23, 3, 2); R('#d6432e', 18, 23, 4, 2); R('#3f8a4a', 12, 23, 3, 2);
  });
  tex(scene, 'c8_terrace', 52, 28, ({ R, A, ashlar }) => {
    for (let i = 0; i < 3; i++) {
      const y = 4 + i * 8, x = 2 + i * 2, w = 48 - i * 4;
      ashlar('#9a8a72', x, y + 4, w, 4, 7 + i);
      R('#6b4a30', x, y + 2, w, 2);
      for (let k = x + 2; k < x + w - 1; k += 3) { R('#4e8a3a', k, y - 2, 1, 4); R('#f4d03f', k, y - 3, 1, 2); }
      A('#7df0ff', 0.4, x + 1, y + 2, 2, 1);
    }
  });
  tex(scene, 'c8_mummy', 22, 28, ({ R, E, cast }) => {
    cast(1, 26, 20, 2);
    R(CEDAR, 1, 20, 20, 3); R(CEDAR, 2, 23, 2, 4); R(CEDAR, 18, 23, 2, 4);
    E('#c9a870', 11, 13, 7, 8); for (let y = 7; y < 20; y += 3) R(y % 6 ? '#d6432e' : GOLD, 5, y, 12, 1);
    E('#b8986a', 11, 5, 4, 4); R(GOLD, 7, 2, 8, 2); R('#3f8a4a', 10, 0, 2, 2);
  });
  tex(scene, 'c8_ropebridge', 50, 40, ({ R, A }) => {
    A(SHADE, 0.25, 2, 30, 46, 8);
    for (let x = 0; x < 50; x++) { const sag = Math.round(Math.sin((x / 49) * Math.PI) * 3); R('#c9a870', x, 2 + sag, 1, 1); R('#c9a870', x, 34 + sag, 1, 1); }
    for (let x = 1; x < 49; x += 3) { R(x % 2 ? '#8a6a3a' : '#a07a48', x, 6, 2, 26); R('#6b5030', x + 1, 6, 1, 26); }
    for (const x of [0, 48]) { R(CEDAR, x, 0, 2, 8); R(CEDAR, x, 30, 2, 8); }
  }, { noLine: true });
  tex(scene, 'c8_wallwork', 84, 30, ({ R, ashlar, cast }) => {
    cast(2, 28, 80, 2);
    ashlar(INCA_STONE, 4, 14, 52, 14, 11); ashlar(INCA_STONE, 4, 6, 32, 8, 12);
    R(INCA_STONE, 62, 16, 16, 12); R(sh(INCA_STONE, 0.8), 62, 16, 16, 1); R(sh(INCA_STONE, -1), 77, 16, 1, 12);
    R('#c9a870', 60, 26, 20, 2);
  });
}

// ---------------------------------------------------------------- small things

function paintSmall(scene) {
  const S = (key, w, h, fn, o) => tex(scene, key, w, h, fn, o);
  S('c8_none', 1, 1, () => {}, { noLine: true });
  S('c8_cane', 12, 12, ({ R }) => { for (let i = 0; i < 5; i++) R(i % 2 ? REED : sh(REED, -0.5), 1 + i * 2, 1, 2, 10); R('#6b4630', 1, 4, 10, 1); R('#6b4630', 1, 8, 10, 1); });
  S('c8_weeds', 12, 12, ({ R, E }) => { E('#3f6a3a', 6, 7, 5, 4); for (let i = 1; i < 11; i += 2) R('#5a8a4a', i, 2 + (i % 3), 1, 6); });
  S('c8_mud', 12, 12, ({ R, E }) => { R('#8a6a3a', 1, 6, 10, 5); E('#6b4a30', 6, 6, 5, 3); E(sh('#6b4a30', 0.6), 5, 5, 2, 1); });
  S('c8_willow_item', 12, 12, ({ R, E }) => { R('#6b4a30', 5, 4, 2, 8); E('#4e8a4a', 6, 4, 4, 3); });
  S('c8_quipu_item', 12, 12, ({ R }) => { R(CEDAR, 1, 1, 10, 1); for (let i = 0; i < 5; i++) { R(['#d6432e', GOLD, CREAM, '#3f7ab8', '#3f8a4a'][i], 1 + i * 2, 2, 1, 9); R('#1c1020', 1 + i * 2, 4 + (i % 3) * 2, 1, 1); } });
  S('c8_dirt', 10, 8, ({ E }) => { E('#8a6a3a', 5, 5, 4, 3); E('#a8865a', 4, 4, 2, 1); });
  // the goal pointer: a gold arrowhead pointing right (rotated in play)
  S('c8_goal', 13, 11, ({ R }) => {
    R('#ffd75e', 0, 4, 7, 3);
    for (let c = 6; c <= 12; c++) { const h = 12 - c; R('#ffd75e', c, 5 - h, 1, 2 * h + 1); }
    R('#fff2b0', 1, 5, 9, 1);
  });
  // a tear in time
  [0, 1].forEach(f => S('c8_tear' + (f ? '2' : ''), 22, 30, ({ R, E }) => {
    E('#3a1a6a', 11, 15, 9, 14, 0.5);
    for (let j = 1; j < 29; j++) { const x = 11 + Math.round(Math.sin(j / 3 + f) * 3); R('#b06bff', x - 1, j, 3, 1); R('#ffffff', x, j, 1, 1); }
    for (let i = 0; i < 6; i++) R(i % 2 ? '#c9b8ff' : '#7df0ff', Math.floor(hash(i, f, 1) * 20), Math.floor(hash(i, 4, f) * 28), 1, 1);
  }, { noLine: true }));
  S('c8_ring', 18, 18, ({ E }) => { E('#ffd75e', 9, 9, 8, 8, 0.7); E('#000000', 9, 9, 6, 6, 0); }, { noLine: true });
  // bullets for the boss fight
  S('c8_petal', 10, 10, ({ E, R }) => { E('#e86a8a', 5, 5, 4, 3); E('#f4c4d8', 4, 4, 2, 1.5); R('#f4d03f', 5, 5, 1, 1); });
  S('c8_blade', 12, 8, ({ R }) => { for (let i = 0; i < 10; i++) R(OBSID, 1 + i, 4 - Math.min(i, 9 - i) / 3, 1, 1 + Math.min(i, 9 - i) / 1.5); R('#8a80a0', 3, 3, 5, 1); });
  S('c8_plume', 8, 14, ({ R }) => { R('#3fae8a', 2, 1, 4, 11); R('#2f8a5a', 5, 2, 1, 9); R(GOLD, 3, 1, 1, 2); R('#e8e0d0', 3, 11, 1, 3); });
  S('c8_cacao', 10, 10, ({ E, R }) => { E('#7a3a22', 5, 5, 4, 3); E('#a8603a', 4, 4, 2, 1.5); R('#4a2014', 5, 3, 1, 5); });
}

// ---------------------------------------------------------------- people

const INK = '#22202e', JADE = '#3fae8a', WOOD = '#8a5230', PLUME = '#2fa66a';
const plumes = (P, n, x0, y0, h, cols = [PLUME, JADE]) => { for (let i = 0; i < n; i++) P(cols[i % cols.length], x0 + i * 2, y0 + Math.abs(i - (n - 1) / 2) | 0, 2, h - (Math.abs(i - (n - 1) / 2) | 0)); };

// an Aztec noble's headband with a fan of tropical plumes
function crest(col = GOLD, n = 5, cols) {
  return (P, E, o, back, k) => {
    E(k.hair, 11.5, 7.5, 6, 4.5, false, 9);
    plumes(P, n, 12 - n, -2, 9, cols);
    P(col, 6, 7, 12, 2, true); P(TURQ, 11, 7, 2, 2, true);
    k.locks();
  };
}
// the Great Speaker's turquoise crown, high at the front, with plumes behind
const xiuhuitzolli = (P, E, o, back, k) => {
  E(k.hair, 11.5, 7.5, 6, 4.5, false, 9);
  plumes(P, 7, 5, -6, 12, [PLUME, '#3f7ab8', JADE]);
  P(TURQ, 7, 3, 10, 6); P('#7df0ff', 8, 4, 2, 1, true); P(TURQ, 13, 0, 4, 4); P(GOLD, 7, 8, 10, 1, true);
  k.locks();
};
// a jaguar knight's helmet: the cat's open jaws around the face
const jaguarHelm = (P, E, o, back, k) => {
  E('#e8b84a', 11.5, 6.5, 7, 6, false, 10);
  for (const [x, y] of [[7, 4], [12, 2], [15, 5], [9, 7], [16, 8]]) P('#2a1c18', x, y, 2, 1, true);
  P('#e8b84a', 6, 0, 3, 3); P('#e8b84a', 15, 0, 3, 3);
  if (!back) { P('#f4f1e8', 7, 9, 10, 1, true); P('#d6432e', 7, 10, 1, 4); P('#d6432e', 16, 10, 1, 4); }
};
// an eagle knight's helmet: a beak over the brow
const eagleHelm = (P, E, o, back, k) => {
  E('#7a5a38', 11.5, 6.5, 7, 6, false, 10);
  for (let i = 0; i < 4; i++) P(i % 2 ? '#f4f1e8' : '#7a5a38', 6 + i * 3, -1, 2, 5);
  if (!back) { P(GOLD, 9, 7, 8, 2); P(GOLD, 16, 9, 2, 2); P('#1c1020', 9, 5, 2, 1, true); }
};
// Inca headband with a fringe on the brow, and gold ear spools for nobles
const fringe = (col = '#d6432e', spools = false, plume) => (P, E, o, back, k) => {
  E(k.hair, 11.5, 7.5, 6, 4.5, false, 9);
  P(col, 6, 7, 12, 2, true); if (!back) for (let x = 8; x < 16; x += 2) P(col, x, 9, 1, 2, true);
  if (spools) { E(GOLD, 6, 12, 1.6, 1.6); E(GOLD, 17, 12, 1.6, 1.6); }
  if (plume) { P(plume, 10, 1, 2, 6); P(GOLD, 12, 0, 2, 5); }
  k.locks();
};
// a woman's hair in two braids
const braids = (col) => (P, E, o, back, k) => {
  E(k.hair, 11.5, 7.5, 6.2, 4.6, false, 9);
  P(k.hair, 5, 9, 2, 10); P(k.hair, 17, 9, 2, 10);
  if (col) { P(col, 5, 18, 2, 1, true); P(col, 17, 18, 2, 1, true); }
};
const mantleHood = (col) => (P, E, o, back, k) => { E(col, 11.5, 6.5, 6.6, 5.2, false, 10); P(col, 5, 9, 2, 8); P(col, 17, 9, 2, 8); P(sh(col, -0.8), 6, 10, 1, 7, true); };
const plain = (P, E, o, back, k) => { E(k.hair, 11.5, 7.5, 6, 4.6, false, 9); k.locks(); if (!back) P(k.hair, 7, 9, 10, 1); };

const shield = (P, E) => { E('#e8e0d0', 1.5, 20, 3, 4); E('#3f7ab8', 1.5, 20, 1.5, 2.5, true); P(GOLD, 0, 23, 4, 1, true); };
const spear = (P) => { P(WOOD, 21, 2, 1, 26); P(OBSID, 20, -1, 3, 4); P('#8a80a0', 21, 0, 1, 2, true); };
const paddle = (P) => { P(WOOD, 21, 6, 1, 18); P(WOOD, 20, 22, 3, 6); P(sh(WOOD, 0.8), 20, 22, 1, 6, true); };
const stick = (P) => { P(WOOD, 21, 6, 1, 22); P('#6b4a30', 20, 26, 2, 2); };
const basket = (P, E) => { E('#c9a870', 1.5, 22, 3, 2.5); E('#5a2a1a', 1.5, 20.5, 2, 1, true); };
const plumeFan = (P) => { for (let i = 0; i < 4; i++) P(i % 2 ? PLUME : '#3f7ab8', i, 16 + (i % 2), 1, 6); P(GOLD, 0, 22, 4, 1, true); P(WOOD, 2, 23, 1, 3); };
const cloth = (P) => { P(CREAM, 0, 20, 4, 5); P(OCHRE, 0, 22, 4, 1, true); P('#3f7ab8', 0, 24, 4, 1, true); };
const cup = (P) => { P('#b8603a', 0, 21, 4, 4); P('#5a2a1a', 1, 20, 2, 1, true); P('#f4f1e8', 0, 21, 4, 1, true); };
const quipu = (P) => { P(WOOD, 0, 17, 5, 1); for (let i = 0; i < 4; i++) { P(['#d6432e', GOLD, CREAM, '#3f7ab8'][i], i + 0, 18, 1, 7); P('#1c1020', i, 20 + (i % 2) * 2, 1, 1, true); } };
const corn = (P) => { P('#f4d03f', 1, 19, 2, 5); P('#3f8a4a', 0, 21, 1, 4); P('#3f8a4a', 3, 21, 1, 4); };
const bundle = (P) => { P('#c9a870', 0, 18, 5, 7); P('#8a6a3a', 0, 20, 5, 1, true); P('#8a6a3a', 0, 23, 5, 1, true); };
const obsidian = (P) => { P(OBSID, 0, 20, 4, 4); P('#8a80a0', 1, 20, 2, 1, true); };
const chisel = (P) => { P(WOOD, 21, 15, 1, 8); P('#8a8478', 20, 12, 3, 4); };
const sunDisk = (P, E) => { E(GOLD, 1.5, 21, 3, 3); E('#ffe08a', 1, 20.5, 1, 1, true); };

export const CAST = {
  // Tenochtitlan
  c8_steward: { skin: 'tan', robe: CREAM, trim: OCHRE, hat: crest(OCHRE, 3), item: 'scroll', collar: TURQ },
  c8_steward2: { skin: 'brown', robe: '#d8cfbc', trim: '#3f7ab8', hat: 'band', hatCol: '#3f7ab8', item: bundle },
  c8_keeper: { skin: 'brown', tunic: '#d8c4a4', legs: '#8a6a3a', hat: 'band', hatCol: '#3fae8a', item: plumeFan },
  c8_elder: { skin: 'tan', robe: '#c9b48a', trim: OCHRE, hat: plain, hair: '#d8d8d8', item: 'staff' },
  c8_elder2: { skin: 'brown', robe: '#b8a888', trim: '#3f7ab8', hat: plain, hair: '#c8c8c8', item: 'scroll' },
  c8_teacher: { skin: 'tan', robe: '#e8dcc4', trim: '#3f7ab8', hat: 'band', hatCol: OCHRE, item: 'book' },
  c8_healer: { skin: 'brown', robe: '#5a8a6a', trim: CREAM, hat: braids(GOLD), item: basket },
  c8_scribe: { skin: 'tan', robe: CREAM, trim: '#d6432e', hat: 'band', hatCol: '#3f7ab8', item: 'brush' },
  c8_laborer: { skin: 'brown', tunic: '#c9b48a', legs: '#8a6a3a', hat: plain, item: stick },
  c8_laborer2: { skin: 'brown', tunic: '#d8cfbc', legs: '#8a6a3a', hat: plain, hair: '#2a1c18', item: basket },
  c8_mother: { skin: 'brown', robe: CREAM, trim: '#d6432e', hat: braids('#d6432e'), item: corn },
  c8_mother2: { skin: 'tan', robe: '#e8dcc4', trim: '#3f8a4a', hat: braids(GOLD), item: basket },
  c8_weaver: { skin: 'tan', robe: '#3f7ab8', trim: CREAM, hat: braids(), hair: '#c8c8c8', item: cloth },
  c8_girl: { skin: 'brown', robe: '#e8dcc4', trim: '#d6432e', hat: braids(), item: cloth },
  c8_priest: { skin: 'tan', robe: '#2a3a5a', trim: '#3f7ab8', hat: mantleHood('#2a3a5a'), item: 'staff', collar: CREAM },
  c8_priest2: { skin: 'tan', robe: '#2a2030', trim: '#d6432e', hat: mantleHood('#3a2030'), item: 'staff', collar: GOLD },
  c8_priest3: { skin: 'brown', beard: '#d8d8d8', hair: '#d8d8d8', robe: '#3a3a5a', trim: GOLD, hat: fringe('#3f7ab8'), item: 'staff' },
  c8_poet: { skin: 'tan', robe: '#e8dcc4', trim: JADE, hat: crest(JADE, 3), item: plumeFan, collar: GOLD },
  c8_jaguar: { skin: 'tan', tunic: '#e8b84a', legs: '#c9983a', hat: jaguarHelm, item: shield, sash: '#2a1c18' },
  c8_eagleknight: { skin: 'brown', tunic: '#7a5a38', legs: '#5a3a22', hat: eagleHelm, item: spear, sash: GOLD },
  c8_noble: { skin: 'tan', robe: CREAM, vest: '#3f7ab8', trim: GOLD, hat: crest(GOLD, 5), item: cup, collar: TURQ },
  c8_courtier: { skin: 'tan', robe: '#d8cfbc', trim: TURQ, hat: crest(TURQ, 3), item: 'staff' },
  c8_speaker: { skin: 'tan', robe: TURQ, vest: CREAM, trim: GOLD, hat: xiuhuitzolli, collar: GOLD, sash: '#d6432e' },
  c8_minister: { skin: 'tan', robe: '#d8cfbc', vest: '#2a2030', trim: GOLD, hat: crest(GOLD, 3), item: 'scroll', collar: TURQ },
  c8_trader: { skin: 'brown', tunic: '#c9b48a', legs: '#8a6a3a', hat: 'band', hatCol: '#d6432e', item: basket },
  c8_feather: { skin: 'tan', robe: '#e8dcc4', trim: PLUME, hat: braids(PLUME), item: plumeFan },
  c8_featherman: { skin: 'brown', tunic: '#a8502a', legs: '#5a4630', hat: fringe(PLUME), item: plumeFan },
  c8_clothseller: { skin: 'brown', robe: '#d6432e', trim: CREAM, hat: braids(CREAM), item: cloth },
  c8_chocolate: { skin: 'tan', robe: CREAM, trim: '#7a3a22', hat: braids('#7a3a22'), item: cup },
  c8_pochteca: { skin: 'tan', robe: '#2a3a5a', trim: GOLD, hat: 'band', hatCol: GOLD, item: 'staff', collar: JADE },
  c8_inspector: { skin: 'brown', robe: '#d8cfbc', trim: OCHRE, hat: 'band', hatCol: OCHRE, item: 'staff' },
  c8_judge: { skin: 'tan', robe: CREAM, vest: '#2a2030', trim: GOLD, hat: crest(OCHRE, 3), item: 'scroll' },
  // the gardens
  c8_farmer: { skin: 'brown', tunic: '#d8cfbc', legs: '#8a6a3a', hat: 'band', hatCol: '#3f8a4a', item: stick },
  c8_farmer2: { skin: 'tan', tunic: '#c9b48a', legs: '#6b4a30', hat: plain, item: 'staff' },
  c8_farmer3: { skin: 'brown', tunic: '#a8b48a', legs: '#6b4a30', hat: 'band', hatCol: OCHRE, item: basket },
  c8_farmer4: { skin: 'dark', tunic: '#c9b48a', legs: '#6b4a30', hat: plain, item: stick },
  c8_farmer5: { skin: 'tan', hair: '#c8c8c8', hatCol: '#e8e0d0', robe: '#d8cfbc', trim: '#3f8a4a', hat: 'band', item: basket },
  c8_boy: { skin: 'brown', tunic: '#e8dcc4', legs: '#8a6a3a', hat: plain, item: paddle },
  // the lake in 1325
  c8_mexica: { skin: 'tan', robe: '#a8906a', trim: OCHRE, hat: plain, hair: '#c8c8c8', item: 'staff' },
  c8_mexica2: { skin: 'brown', robe: '#b8a07a', trim: '#3f7ab8', hat: 'band', hatCol: OCHRE, item: 'book' },
  c8_mexwarrior: { skin: 'brown', tunic: '#8a6a4a', legs: '#5a4630', hat: 'band', hatCol: '#d6432e', item: spear },
  c8_chichimec: { skin: 'brown', tunic: '#8a7a5a', legs: '#5a4630', hat: 'band', hatCol: '#7a5a38', item: 'bow' },
  c8_lakefarmer: { skin: 'tan', tunic: CREAM, legs: '#8a6a3a', hat: 'band', hatCol: '#3f7ab8', item: corn },
  c8_kid: { skin: 'brown', tunic: '#b8a07a', legs: '#8a6a3a', hat: plain },
  // Tula
  c8_tolpriest: { skin: 'tan', robe: '#5a3a2a', trim: GOLD, hat: crest('#8a3a2a', 3), item: 'staff', collar: TURQ },
  c8_oldtolpriest: { skin: 'tan', robe: '#5a3a2a', trim: GOLD, hat: crest('#8a3a2a', 3), hair: '#d8d8d8', beard: '#d8d8d8', item: 'staff', collar: TURQ },
  c8_toltrader: { skin: 'brown', tunic: '#a8906a', legs: '#6b4a30', hat: 'band', hatCol: TURQ, item: obsidian },
  c8_tolwarrior: { skin: 'tan', tunic: '#8a3a2a', legs: '#5a3a22', hat: crest(GOLD, 3, ['#8a3a2a', CREAM]), item: spear, sash: GOLD },
  c8_tolwarrior2: { skin: 'brown', tunic: '#6a4a3a', legs: '#5a3a22', hat: 'band', hatCol: GOLD, item: spear },
  c8_sculptor: { skin: 'tan', tunic: '#c9b48a', legs: '#6b4a30', hat: plain, item: chisel },
  // Cuzco and the road
  c8_inca: { skin: 'tan', robe: '#c9302a', vest: GOLD, trim: '#2a2030', hat: fringe('#d6432e', true, '#2a2030'), collar: GOLD, item: sunDisk },
  c8_sunpriest: { skin: 'tan', hair: '#d8d8d8', robe: GOLD, trim: '#d6432e', hat: fringe(GOLD, true), item: sunDisk },
  c8_attendant: { skin: 'brown', robe: '#5a3a5a', trim: GOLD, hat: fringe('#5a3a5a'), item: cup },
  c8_oldattendant: { skin: 'tan', robe: '#a8906a', trim: '#e8e0d0', hat: 'band', hatCol: '#e8e0d0', hair: '#c8c8c8', item: cup },
  c8_aclla: { skin: 'tan', robe: CREAM, trim: '#d6432e', hat: mantleHood(CREAM), item: cloth },
  c8_orejon: { skin: 'tan', robe: '#3f7ab8', trim: GOLD, hat: fringe(GOLD, true), item: 'staff', collar: GOLD },
  c8_yana: { skin: 'brown', tunic: '#a8906a', legs: '#6b4a30', hat: fringe('#6b4a30'), item: bundle },
  c8_queen: { skin: 'tan', robe: '#8a4ab8', trim: '#e8e0f0', hat: mantleHood('#e8e0f0'), item: cloth, collar: '#c9c0d0' },
  c8_quipukeeper: { skin: 'brown', robe: '#d8a43a', trim: '#2a2030', hat: fringe('#2a2030'), item: quipu },
  c8_curaca: { skin: 'brown', robe: '#2f8a5a', trim: GOLD, hat: fringe(GOLD, false, '#d6432e'), item: 'staff' },
  c8_boy2: { skin: 'brown', tunic: '#3f7ab8', legs: '#6b4a30', hat: fringe('#3f7ab8'), item: 'book' },
  c8_colonist: { skin: 'tan', tunic: '#a8503a', legs: '#6b4a30', hat: fringe('#a8503a'), item: bundle },
  c8_ayllu: { skin: 'brown', robe: '#8a3a4a', trim: GOLD, hat: braids('#d6432e'), item: cloth },
  c8_huacakeeper: { skin: 'brown', robe: '#6a7a5a', trim: GOLD, hat: mantleHood('#6a5a4a'), item: corn },
  c8_tambokeeper: { skin: 'brown', tunic: '#8a6a4a', legs: '#5a4630', hat: fringe('#d6432e'), item: quipu },
  c8_tambokeeper2: { skin: 'tan', tunic: '#5a6a8a', legs: '#5a4630', hat: fringe(GOLD), item: bundle },
  c8_runner: { skin: 'brown', tunic: '#d6432e', legs: '#5a4630', hat: fringe(CREAM), item: quipu },
  c8_runner2: { skin: 'tan', tunic: '#3f7ab8', legs: '#5a4630', hat: fringe(CREAM), item: quipu },
  c8_mason: { skin: 'brown', tunic: '#a8906a', legs: '#5a4630', hat: fringe('#6b4a30'), item: chisel },
  c8_mita: { skin: 'tan', tunic: '#8a8a6a', legs: '#5a4630', hat: fringe('#8a3a2a'), item: stick },
  c8_veteran: { skin: 'brown', tunic: '#8a3a2a', legs: '#4a3a30', hat: fringe(GOLD), hair: '#c8c8c8', item: spear },
  c8_bridgekeeper: { skin: 'brown', tunic: '#6a5a3a', legs: '#4a3a30', hat: fringe('#3f8a4a'), item: bundle },
  c8_terracer: { skin: 'tan', tunic: '#c9b48a', legs: '#5a4630', hat: fringe('#3f8a4a'), item: corn }
};

// ---------------------------------------------------------------- the boss

function paintBoss(scene) {
  // The great stone calendar, awake: a disk of rings and day signs with a
  // face in the middle and two gold eyes.
  tex(scene, 'c8_stone', 72, 72, ({ R, E, A }) => {
    const st = '#9a9080';
    E(SHADE, 36, 68, 30, 3, 0.35);
    E(sh(st, -1.2), 37, 37, 34, 34); E(st, 36, 36, 33, 33); E(sh(st, 0.6), 30, 30, 22, 22, 0.5);
    for (let a = 0; a < 20; a++) {          // the ring of twenty day signs
      const x = 36 + Math.cos(a * Math.PI / 10) * 26, y = 36 + Math.sin(a * Math.PI / 10) * 26;
      R(sh(st, -0.9), x - 2, y - 2, 4, 4); R(sh(st, 0.7), x - 2, y - 2, 4, 1);
    }
    for (let a = 0; a < 8; a++) {           // the rays
      const x = 36 + Math.cos(a * Math.PI / 4 + 0.39) * 18, y = 36 + Math.sin(a * Math.PI / 4 + 0.39) * 18;
      E(sh(st, -0.6), x, y, 3, 3);
    }
    E(sh(st, -0.4), 36, 36, 14, 14); E(sh(st, 0.3), 34, 34, 11, 11);
    R('#ffd75e', 29, 31, 4, 3); R('#ffd75e', 39, 31, 4, 3); R('#fff2b0', 29, 31, 1, 1); R('#fff2b0', 39, 31, 1, 1);
    R(sh(st, -1.4), 31, 41, 10, 3); R('#d6432e', 33, 42, 6, 4);
    for (let i = 0; i < 6; i++) A('#b06bff', 0.6, 8 + i * 10, 6 + (i % 3) * 22, 2, 8);
    R(TURQ, 35, 22, 2, 4);
  });
}

export function paintArt(scene) {
  paintCity(scene);
  paintLake(scene);
  paintTula(scene);
  paintAndes(scene);
  paintSmall(scene);
  paintBoss(scene);
  paintPeople(scene, CAST);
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

function mixc(a, b, t) { const x = rgb(a), y = rgb(b); return hexOf(x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t); }

const P8 = {
  // a house in the ward: adobe wall, the doorway bright with morning, the metate on a reed mat
  metate: p => {
    const { R, A, E } = p;
    p.grad(PX, PY, PW, 134, '#cfa070', '#8a5e3e', 3);
    for (let y = PY + 6; y < 160; y += 10) { A('#4a2e1c', 0.16, PX, y + 9, PW, 1); A('#ffe6c0', 0.06, PX, y, PW, 1); for (let x = PX + ((y / 10) % 2 ? 4 : 18); x < PX + PW; x += 28) A('#4a2e1c', 0.14, x, y, 1, 9); }
    for (let i = 0; i < 160; i++) A(i % 2 ? '#4a2e1c' : '#ffe6c0', 0.1, PX + hash(i, 1, 201) * PW, PY + hash(i, 2, 202) * 132, 2 + hash(i, 3, 203) * 3, 1);
    // roof beams with the shadow they throw
    for (let x = PX + 20; x < PX + PW; x += 58) { R('#5a3a26', x, PY + 22, 12, 8); R('#7a5236', x, PY + 22, 12, 2); R('#3a2414', x + 10, PY + 22, 2, 8); A('#000000', 0.25, x + 2, PY + 30, 12, 4); }
    // the doorway: sky, a garden wall, a strip of sun on the floor
    A('#000000', 0.35, 58, 60, 58, 100); R('#4a2e1c', 54, 58, 58, 102); R('#e8c8a0', 54, 58, 58, 2);
    p.grad(58, 62, 50, 60, '#7ab8e8', '#e8f0e0', 2); E('#ffffff', 76, 78, 12, 3, 0.8); E('#ffffff', 94, 92, 9, 2.5, 0.7);
    R('#ece4d0', 58, 122, 50, 22); R('#b84a32', 58, 122, 50, 3); R('#c9c0aa', 58, 141, 50, 3);
    for (const x of [64, 82, 98]) { E('#3f8a4a', x, 120, 6, 5); E('#5aa85a', x - 2, 118, 3, 2); }
    R('#b89a6a', 58, 144, 50, 16); A('#fff4d0', 0.5, 58, 144, 50, 2);
    A('#000000', 0.35, 58, 62, 4, 98); A('#000000', 0.3, 58, 62, 50, 3);
    // things hung on the wall: dried corn, chillies, a gourd
    for (let i = 0; i < 4; i++) { const x = 352 + i * 9; R('#8a6a3a', x + 2, 60, 1, 8 + i % 2 * 4); E('#e8c040', x + 2, 76 + i % 2 * 4, 3, 8); E('#f8e080', x + 1, 73 + i % 2 * 4, 1, 4); R('#c9b480', x, 66 + i % 2 * 4, 5, 3); }
    for (let i = 0; i < 5; i++) { R('#8a6a3a', 404, 60, 1, 34); E('#b8312a', 402 + (i % 2) * 5, 68 + i * 6, 2.5, 4); E('#e0604a', 401 + (i % 2) * 5, 66 + i * 6, 1, 2); }
    A('#000000', 0.2, 356, 90, 36, 3); A('#000000', 0.2, 408, 96, 6, 3);
    // the floor of beaten earth, and the mat
    p.grad(PX, 160, PW, 84, '#7e563a', '#3e2a1e', 2); A('#000000', 0.35, PX, 160, PW, 3); A('#000000', 0.15, PX, 163, PW, 4);
    for (let i = 0; i < 120; i++) A(i % 2 ? '#2a1a10' : '#c8a078', 0.14, PX + hash(i, 4, 204) * PW, 164 + hash(i, 5, 205) * 78, 3, 1);
    p.poly('#fff0c0', [[58, 160], [108, 160], [150, 200], [70, 200]], 0.16);
    A('#000000', 0.3, 84, 198, 318, 4);
    for (let y = 164; y < 196; y += 4) for (let x = 80; x < 400; x += 8) { const d = (Math.floor(x / 8) + Math.floor(y / 4)) % 2; R(d ? '#d8c088' : '#b89c62', x, y, 8, 4); R(d ? '#e8d4a0' : '#c8ac72', x, y, 8, 1); }
    R('#8a6a3a', 80, 164, 320, 1); R('#8a6a3a', 80, 195, 320, 1); R('#8a6a3a', 80, 164, 1, 32); R('#8a6a3a', 399, 164, 1, 32);
    // the hearth: three stones, a clay griddle, embers
    E('#ff9a3a', 408, 190, 34, 22, 0.1); E('#ffb050', 408, 192, 18, 12, 0.14);
    for (const [x, y] of [[394, 196], [420, 196], [407, 188]]) { E('#5a5460', x, y, 7, 5); E('#8a8494', x - 2, y - 2, 3, 1.5); }
    E('#ff7a2a', 407, 195, 6, 3); E('#ffd58a', 406, 194, 3, 1.5); E('#000000', 408, 203, 22, 3, 0.3);
    E('#8a4a2e', 407, 184, 18, 4); E('#b8683e', 405, 183, 13, 2); E('#e8d8a8', 400, 183, 4, 1.5); E('#e8d8a8', 411, 184, 4, 1.5);
    // the metate: a slab of dark lava on short legs, its top lit, its shadow on the mat
    E('#000000', 244, 164, 146, 6, 0.4);
    for (const x of [106, 364]) { R('#4a4654', x, 150, 12, 12); R('#6a6474', x, 150, 3, 12); R('#2e2a36', x + 9, 150, 3, 12); }
    R('#3a3644', 232, 152, 14, 8);
    p.grad(100, 126, 280, 20, '#9a94a6', '#6e6878', 2); R('#c0bacb', 100, 126, 280, 1); R('#b0aabb', 100, 127, 280, 1);
    R('#4a4654', 100, 146, 280, 7); R('#5a5664', 100, 146, 280, 1); R('#2e2a36', 100, 152, 280, 1); R('#2e2a36', 378, 126, 2, 27); R('#b0aabb', 100, 126, 1, 20);
    for (let i = 0; i < 150; i++) { const x = 102 + hash(i, 6, 206) * 274, y = 128 + hash(i, 7, 207) * 16; R('#565060', x, y, 1, 1); if (i % 3 === 0) R('#b0aabb', x + 1, y + 1, 1, 1); }
    for (let i = 0; i < 9; i++) for (const [dx, dy] of [[0, 0], [5, 2], [-4, 3], [2, 6], [-2, -2]]) {      // heaps of soaked corn along the stone
      const x = 130 + i * 26 + dx, y = 137 + dy;
      A('#000000', 0.3, x - 1, y + 2, 4, 1); R('#e8b830', x - 1, y - 1, 3, 3); R('#f8dc70', x - 1, y - 1, 2, 1); R('#b88a20', x + 1, y + 1, 1, 1);
    }
    // a gourd bowl for the meal
    E('#000000', 243, 192, 50, 5, 0.35); E('#8a5a30', 240, 184, 48, 9); E('#b8824a', 236, 181, 36, 4); E('#5a3418', 240, 179, 42, 5); E('#3a200e', 240, 180, 38, 3.5);
    p.plaque(150, 50, 180, 20);
  },
  // the floating gardens from above: eight beds in the canal, willows at the corners
  harvest: p => {
    const { R, A, E } = p;
    p.grad(PX, PY, PW, PH, '#3f8f8a', '#1c4c5c', 3);
    for (let i = 0; i < 220; i++) { const x = PX + hash(i, 1, 211) * PW, y = PY + hash(i, 2, 212) * PH; A('#bfeee0', 0.14, x, y, 5 + hash(i, 3, 213) * 9, 1); if (i % 5 === 0) A('#0a2a3a', 0.2, x + 3, y + 2, 8, 1); }
    for (let i = 0; i < 14; i++) { const x = PX + 10 + hash(i, 4, 214) * (PW - 20), y = PY + 30 + hash(i, 5, 215) * (PH - 70); if (x > 84 && x < 356 && y > 72 && y < 188) continue; E('#0a2a3a', x + 1, y + 2, 5, 3, 0.3); E('#3f8a4a', x, y, 5, 3); E('#6ab86a', x - 1, y - 1, 3, 1.5); R('#1c4c5c', x, y, 3, 1); if (i % 3 === 0) { R('#f4a8c8', x + 2, y - 2, 2, 2); R('#fff0f8', x + 2, y - 2, 1, 1); } }
    // the eight beds: a shadow on the water, a rim of stakes and wattle, dark mud in furrows
    for (let i = 0; i < 8; i++) {
      const bx = 96 + (i % 4) * 66, by = 82 + Math.floor(i / 4) * 54;
      A('#0a2030', 0.4, bx + 2, by + 3, 54, 44); A('#0a2030', 0.2, bx - 1, by, 58, 48);
      R('#6b4a2a', bx - 3, by - 3, 56, 46); R('#a8824e', bx - 3, by - 3, 56, 1); R('#a8824e', bx - 3, by - 3, 1, 46); R('#3a2614', bx - 3, by + 42, 56, 1); R('#3a2614', bx + 52, by - 3, 1, 46);
      for (let x = bx - 2; x < bx + 52; x += 5) { R('#c9a868', x, by - 3, 2, 2); R('#c9a868', x, by + 41, 2, 2); }
      for (let y = by; y < by + 40; y += 5) { R('#c9a868', bx - 3, y, 2, 2); R('#c9a868', bx + 51, y, 2, 2); }
      p.grad(bx, by, 50, 40, '#7e5636', '#573822', 2);
      for (let y = by + 4; y < by + 40; y += 7) { A('#2a1a0e', 0.4, bx + 1, y, 48, 2); A('#c89a68', 0.25, bx + 1, y + 2, 48, 1); }
      for (let k = 0; k < 14; k++) A(k % 2 ? '#2a1a0e' : '#c89a68', 0.3, bx + 2 + hash(k, i, 216) * 45, by + 2 + hash(k, i, 217) * 36, 2, 1);
      A('#000000', 0.3, bx, by, 50, 2); A('#000000', 0.25, bx, by, 2, 40);
      E('#000000', bx + 28, by + 37, 17, 3, 0.35);
    }
    // willows that hold the banks, seen from above, and a canoe with baskets of mud
    for (const [x, y] of [[66, 70], [66, 196], [374, 196]]) { E('#0a2030', x + 4, y + 5, 20, 15, 0.35); E('#2f6a3a', x, y, 19, 14); E('#4e8a4a', x - 3, y - 3, 13, 9); E('#7ab86a', x - 6, y - 5, 6, 4); for (let k = 0; k < 14; k++) R('#2f6a3a', x - 16 + hash(k, x, 218) * 32, y - 11 + hash(k, y, 219) * 22, 2, 2); }
    E('#0a2030', 398, 124, 12, 40, 0.3); E('#6b4226', 394, 118, 11, 38); E('#8a5a34', 393, 116, 8, 33); E('#4a2c16', 394, 118, 6, 28);
    for (const y of [102, 120, 136]) { E('#8a6a3a', 394, y, 5, 4); E('#5a3a22', 394, y, 3.5, 2.5); }
    p.plaque(150, 50, 180, 20);
  },
  // a storehouse in Cuzco: fitted stone, a beam for the quipu, dark cloth behind the cords
  quipu: p => {
    const { R, A, E } = p;
    p.grad(PX, PY, PW, PH, '#9a9486', '#5e584e', 3);
    // big stones, each one cut to fit its neighbours, lit along the top and left
    let y = PY;
    for (let row = 0; y < PY + PH; row++) {
      const h = 22 + Math.floor(hash(row, 1, 221) * 12);
      let x = PX - Math.floor(hash(row, 2, 222) * 30);
      while (x < PX + PW) {
        const w = 34 + Math.floor(hash(x, row, 223) * 34), k = hash(x, row, 224);
        A(k < 0.5 ? '#000000' : '#ffffff', 0.06 * Math.abs(k - 0.5) * 2 + 0.01, x, y, w, h);
        A('#fff8e0', 0.22, x + 1, y + 1, w - 2, 1); A('#fff8e0', 0.14, x + 1, y + 2, 1, h - 3);
        A('#1a1410', 0.4, x, y + h - 1, w, 1); A('#1a1410', 0.4, x + w - 1, y, 1, h); A('#1a1410', 0.16, x + 1, y + h - 3, w - 2, 2);
        for (let i = 0; i < 6; i++) A('#1a1410', 0.14, x + 3 + hash(i, x, 225) * (w - 8), y + 3 + hash(i, y, 226) * (h - 6), 2, 1);
        x += w;
      }
      y += h;
    }
    // two niches, wider at the foot than the head, with a gold llama and a painted jar
    for (const [nx, what] of [[62, 0], [392, 1]]) {
      const N = [[nx - 3, 150], [nx + 2, 96], [nx + 24, 96], [nx + 29, 150]];
      p.poly('#fff8e0', N.map(([x, yy]) => [x + 1, yy + 2]), 0.2); p.poly('#1c1814', N);
      p.inside(N, () => { A('#000000', 0.5, nx - 4, 96, 36, 8); E('#ffb050', nx + 13, 140, 16, 12, 0.14); R('#3a342c', nx - 4, 146, 36, 4); });
      if (!what) { R('#e8b84a', nx + 7, 132, 10, 6); R('#e8b84a', nx + 15, 124, 3, 9); R('#e8b84a', nx + 15, 122, 5, 3); R('#fff2b0', nx + 7, 132, 10, 1); R('#fff2b0', nx + 15, 122, 1, 8); R('#b8862e', nx + 8, 138, 2, 6); R('#b8862e', nx + 14, 138, 2, 6); R('#e8b84a', nx + 15, 120, 1, 2); R('#e8b84a', nx + 18, 120, 1, 2); }
      else { E('#b8563a', nx + 13, 136, 8, 9); E('#d87a5a', nx + 10, 133, 3, 4); R('#b8563a', nx + 9, 122, 8, 6); R('#e8e0cc', nx + 6, 134, 14, 2); R('#2a2030', nx + 6, 137, 14, 1); R('#8a3a26', nx + 8, 121, 10, 2); }
    }
    // the cloth the cords hang against, a border of squares woven into it
    A('#000000', 0.4, 126, 86, 238, 106); R('#241e3a', 120, 80, 240, 108); p.grad(122, 82, 236, 104, '#342c52', '#1e1830', 3);
    for (let x = 124; x < 356; x += 4) A('#000000', 0.12, x, 82, 1, 104);
    for (let x = 122; x < 356; x += 12) for (const yy of [82, 176]) { const c1 = ['#d6432e', '#e8b84a', '#3fb2a8', '#f1ece0'][Math.floor(x / 12) % 4]; R(c1, x + 1, yy + 1, 10, 8); R('#1e1830', x + 4, yy + 4, 4, 2); A('#ffffff', 0.3, x + 1, yy + 1, 10, 1); A('#000000', 0.3, x + 1, yy + 8, 10, 1); }
    for (let x = 122; x < 358; x += 6) { R('#342c52', x, 186, 2, 5); R('#e8b84a', x, 190, 2, 2); }
    // the beam, pegged into the wall, and its shadow
    A('#000000', 0.4, 98, 82, 290, 5);
    R('#5a3a22', 94, 70, 292, 10); R('#8a5e38', 94, 70, 292, 2); R('#a87848', 94, 70, 292, 1); R('#33200f', 94, 78, 292, 2);
    for (let i = 0; i < 26; i++) A('#33200f', 0.4, 98 + hash(i, 3, 227) * 280, 72 + Math.floor(hash(i, 4, 228) * 5), 12, 1);
    for (const x of [98, 378]) { R('#2a2420', x, 66, 6, 16); R('#6a6258', x, 66, 2, 16); }
    p.plaque(62, 50, 356, 20);
  },
};

// The backdrop for a minigame: returns the texture key.
export function panelArt(scene, kind) {
  const key = 'c8_pn_' + kind;
  if (!scene.textures.exists(key)) {
    panel(scene, key, P8[kind], 198);
    paintPieces(scene);
  }
  return key;
}

function paintPieces(scene) {
  const S = (key, w, h, fn, o) => tex(scene, key, w, h, fn, o);
  // the mano: the hand stone, with two hands on it and its shadow on the metate
  S('c8_mg_mano', 26, 42, ({ R, A, E }) => {
    E('#000000', 15, 36, 10, 4, 0.4);
    for (let j = 0; j < 30; j++) { const w = j < 3 ? 5 + j : j > 26 ? 5 + (29 - j) : 8; R('#8a8494', 13 - w, 4 + j, w * 2, 1); R('#b8b2c4', 13 - w, 4 + j, 3, 1); R('#a09aac', 13 - w + 3, 4 + j, 2, 1); R('#5a5464', 13 + w - 4, 4 + j, 4, 1); }
    for (let i = 0; i < 16; i++) R('#6a6474', 7 + hash(i, 1, 231) * 11, 6 + hash(i, 2, 232) * 26, 1, 1);
    for (const y of [8, 24]) { E('#c98a5a', 13, y + 3, 9, 4); E('#e0a878', 11, y + 2, 5, 2); R('#9a6238', 6, y + 6, 14, 1); for (let k = 0; k < 3; k++) R('#9a6238', 9 + k * 4, y + 1, 1, 5); }
  });
  // cornmeal heaping up in the bowl
  S('c8_mg_meal', 84, 26, ({ R, A, E }) => {
    for (let j = 0; j < 24; j++) { const t = j / 23, w = Math.round(6 + 34 * Math.pow(t, 0.7)); R('#f4e8b0', 42 - w, 2 + j, w * 2, 1); R('#fff8d8', 42 - w, 2 + j, Math.round(w * 0.6), 1); R('#d8c888', 42 + w - Math.round(w * 0.4), 2 + j, Math.round(w * 0.4), 1); }
    for (let i = 0; i < 40; i++) { const y = 4 + hash(i, 1, 233) * 20, w = 6 + 34 * Math.pow((y - 2) / 23, 0.7); R(i % 2 ? '#c8b470' : '#ffffff', 42 - w + 2 + hash(i, 2, 234) * (w * 2 - 4), y, 1, 1); }
  }, { noLine: true });
}

// Chapter 26 art: the ruins, airfield, welfare towns, protest streets, the
// Berlin Wall and Moscow of the early Cold War, painted in code at boot (no
// image files).
//
// PALETTE. The West is in colour, the East drains toward grey:
//   rubble dust #9a8e80   brick #8a4a3a   1950s pastels #e8c8a0 #a8c8c0 #e8a8a0
//   glass #7ab0c8   neon warm #ffd98a   Plattenbau concrete #9a9a96
//   Soviet red #b8312a   Kremlin brick #a8463a   snow #e8eef4
// Light comes from the top left. Buildings cast a soft shadow to the lower
// right, have lit and shaded faces and a shadow band under the eaves. Ground
// and walls are painted in world.js.
import { paintPeople } from '../../core/people.js';
import { tex as facadeTex } from '../../core/paintkit.js';
import { BUILDINGS } from './facades.js';

// ---------------------------------------------------------------- painter

function rgb(hex) { const n = parseInt(hex.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
function hexOf(r, g, b) { const c = v => Math.max(0, Math.min(255, Math.round(v))); return '#' + ((1 << 24) | (c(r) << 16) | (c(g) << 8) | c(b)).toString(16).slice(1); }
// k < 0: into shadow, cooler. k > 0: into light, warmer.
function sh(hex, k) {
  const [r, g, b] = rgb(hex);
  if (k < 0) { const f = 1 + k * 0.32; return hexOf(r * f * 0.95, g * f * 0.92, b * f * 1.04 + 6 * -k); }
  const t = k * 0.28;
  return hexOf(r + (255 - r) * t, g + (244 - g) * t, b + (214 - b) * t * 0.8);
}
// a repeatable "random" so every painting comes out the same
function hash(x, y, s = 0) { let h = (x * 374761393 + y * 668265263 + s * 2147483647) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967295; }

// Solid pixels next to empty ones get a dark rim. Soft things are left alone.
function outline(c, w, h) {
  const d = c.getImageData(0, 0, w, h).data;
  const solid = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 230;
  const pts = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (!solid(x, y) && (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1))) pts.push(x, y);
  }
  c.fillStyle = '#120a18';
  for (let i = 0; i < pts.length; i += 2) c.fillRect(pts[i], pts[i + 1], 1, 1);
}

function tex(scene, key, w, h, paint, noLine) {
  if (scene.textures.exists(key)) return;
  const t = scene.textures.createCanvas(key, w, h), c = t.getContext();
  const R = (col, x, y, ww = 1, hh = 1) => { if (ww <= 0 || hh <= 0) return; c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(ww), Math.round(hh)); };
  const A = (col, a, x, y, ww = 1, hh = 1) => { c.globalAlpha = a; R(col, x, y, ww, hh); c.globalAlpha = 1; };
  const E = (col, cx, cy, rx, ry, a = 1) => {
    c.globalAlpha = a; c.fillStyle = col;
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry;
      if (dx * dx + dy * dy <= 1) c.fillRect(x, y, 1, 1);
    }
    c.globalAlpha = 1;
  };
  // a straight pixel line
  const L = (col, x0, y0, x1, y1, th = 1) => {
    const n = Math.max(1, Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= n; i++) R(col, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, th, th);
  };
  const p = { R, A, E, L, c, w, h };
  // a block, lit at the top and left, dark at the bottom and right
  p.block = (col, x, y, ww, hh) => {
    R(col, x, y, ww, hh);
    R(sh(col, 1), x, y, ww, 1); R(sh(col, 0.5), x, y + 1, 1, hh - 1);
    R(sh(col, -1), x + ww - 1, y + 1, 1, hh - 1); R(sh(col, -1.4), x, y + hh - 1, ww, 1);
  };
  p.grain = (col, x, y, ww, hh, n = 0.12, s = 1) => {
    for (let j = 0; j < hh; j++) for (let i = 0; i < ww; i++) {
      const r = hash(x + i, y + j, s);
      if (r < n / 2) R(sh(col, -0.6), x + i, y + j); else if (r > 1 - n / 2) R(sh(col, 0.6), x + i, y + j);
    }
  };
  p.cast = (x, y, ww, hh) => { E('#1a0c2a', x + ww / 2 + 4, y, ww / 2 + 2, hh, 0.22); E('#1a0c2a', x + ww / 2 + 3, y, ww / 2 - 4, hh * 0.7, 0.16); };
  p.wall = (col, x, y, ww, hh) => {
    p.block(col, x, y, ww, hh); p.grain(col, x + 1, y + 1, ww - 2, hh - 2, 0.1, 3);
    A('#1a0c2a', 0.35, x, y, ww, 3); A('#1a0c2a', 0.18, x, y + 3, ww, 2);
    A('#1a0c2a', 0.14, x + Math.round(ww * 0.78), y, Math.round(ww * 0.22), hh);
  };
  p.bricks = (col, x, y, ww, hh) => {
    p.block(col, x, y, ww, hh);
    for (let j = 0; j < hh - 1; j += 4) {
      R(sh(col, -0.9), x + 1, y + j + 3, ww - 2, 1);
      for (let i = (j / 4) % 2 ? 3 : 7; i < ww - 1; i += 8) { R(sh(col, -0.9), x + i, y + j, 1, 3); A('#fff0d0', 0.14, x + i + 1, y + j, 3, 1); }
    }
    A('#1a0c2a', 0.3, x, y, ww, 3);
  };
  // a sloped roof with rows of slates
  p.roof = (col, x, y, ww, hh, top = 0.7) => {
    for (let j = 0; j < hh; j++) {
      const t = j / Math.max(1, hh - 1), inset = Math.round((1 - t) * ww * (1 - top) / 2);
      const base = t < 0.35 ? sh(col, 0.7) : t < 0.7 ? col : sh(col, -0.7);
      R(base, x + inset, y + j, ww - inset * 2, 1);
      if (j % 3 === 2) R(sh(base, -0.9), x + inset, y + j, ww - inset * 2, 1);
      else for (let i = x + inset + ((j / 3 | 0) % 2) * 3 + 2; i < x + ww - inset - 1; i += 6) R(sh(base, -0.8), i, y + j);
      A('#1a0c2a', 0.25, x + ww - inset - Math.round(ww * 0.16), y + j, Math.round(ww * 0.16), 1);
    }
    R(sh(col, -1.3), x, y + hh - 1, ww, 1);
  };
  p.window = (x, y, ww = 8, hh = 11, lit = false) => {
    R('#4a3226', x - 1, y - 1, ww + 2, hh + 2);
    R(lit ? '#ffd98a' : '#3a5070', x, y, ww, hh);
    A('#ffffff', 0.4, x, y, 2, hh - 3); A('#1a0c2a', 0.3, x, y, ww, 2);
    R('#e8dcc0', x + (ww >> 1), y, 1, hh); R('#e8dcc0', x, y + (hh >> 1), ww, 1);
    R('#cbc3ae', x - 2, y + hh + 1, ww + 4, 2); A('#1a0c2a', 0.3, x - 1, y + hh + 3, ww + 4, 1);
  };
  p.door = (x, y, ww, hh, col = '#6a3a22') => {
    p.block(col, x, y, ww, hh); R(sh(col, -1.5), x + (ww >> 1), y, 1, hh);
    for (let i = x + 3; i < x + ww - 2; i += 4) R(sh(col, -0.7), i, y + 2, 1, hh - 4);
    R('#e8b84a', x + (ww >> 1) - 2, y + (hh >> 1), 1, 2); R('#e8b84a', x + (ww >> 1) + 2, y + (hh >> 1), 1, 2);
  };
  p.steps = (col, x, y, ww) => { for (let i = 0; i < 3; i++) { R(sh(col, 0.6), x - i * 2, y + i * 2, ww + i * 4, 1); R(sh(col, -0.7), x - i * 2, y + i * 2 + 1, ww + i * 4, 1); } };
  // a stone or wooden column
  p.column = (col, x, y, hh, ww = 4) => {
    R(col, x, y, ww, hh); R(sh(col, 1), x, y, 1, hh); R(sh(col, -1), x + ww - 1, y, 1, hh);
    R(sh(col, 0.5), x - 1, y, ww + 2, 2); R(sh(col, -0.4), x - 1, y + hh - 2, ww + 2, 2);
  };
  p.dome = (col, cx, by, r) => {
    for (let j = 0; j <= r; j++) {
      const half = Math.round(r * Math.sqrt(1 - (j / r) ** 2));
      R(col, cx - half, by - j, half * 2, 1); R(sh(col, 0.9), cx - half, by - j, Math.max(1, half >> 1), 1);
      R(sh(col, -0.9), cx + Math.round(half * 0.5), by - j, Math.round(half * 0.5), 1);
    }
    R('#e8b84a', cx - 1, by - r - 5, 2, 5); R('#e8b84a', cx - 2, by - r - 3, 4, 1);
  };
  p.glass = (x, y, ww, hh, col = '#7ab0c8') => {
    R(col, x, y, ww, hh);
    for (let i = 0; i < ww + hh; i += 7) L(sh(col, 1.3), x + Math.max(0, i - hh), y + Math.min(hh - 1, i), x + Math.min(ww - 1, i), y + Math.max(0, i - ww + 1));
    A('#1a0c2a', 0.25, x, y, ww, 2);
  };
  // a ragged broken top edge, cut out of a painted wall
  p.ragged = (x, y, ww, depth, s = 1) => {
    for (let i = 0; i < ww; i++) {
      const d = Math.round(depth * (0.5 + 0.5 * Math.sin(i / 5 + s) * hash(i >> 2, s, 7)) + hash(i, s, 3) * 3);
      c.clearRect(x + i, y, 1, d);
    }
  };
  p.rubble = (x, y, ww, hh, col = '#9a8e80', s = 1) => {
    for (let j = 0; j < hh; j++) {
      const t = j / hh, half = ww / 2 * Math.sqrt(t);
      R(sh(col, 0.6 - t * 1.4), x + ww / 2 - half, y + j, half * 2, 1);
    }
    for (let i = 0; i < ww * hh / 14; i++) {
      const bx = x + hash(i, s) * ww, by = y + hh * 0.3 + hash(i, s, 2) * hh * 0.7;
      R(hash(i, s, 5) < 0.4 ? '#8a4a3a' : sh(col, hash(i, s, 4) - 0.5), bx, by, 2 + (i % 3), 2);
      R(sh(col, 1), bx, by, 2, 1);
    }
  };
  paint(p);
  if (!noLine) outline(c, w, h);
  if (GREY.test(key)) fade(c, w, h, 0.42);
  t.refresh();
}

// The East and the ruins are drained of colour, the West keeps it.
const GREY = /^c26_(e_|wreck|church|pier|tower|booth|warden_g)/;

// Drain most of the colour out of a canvas, leaving a cold grey cast. Warm
// light (lamps, fire) and Soviet red keep a little more.
export function fade(c, w, h, keep = 0.38) {
  const img = c.getImageData(0, 0, w, h), d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i], g = d[i + 1], b = d[i + 2], l = r * 0.3 + g * 0.58 + b * 0.12;
    const k = (r > 230 && g > 180) || (r > 150 && g < 70 && b < 70) ? 0.9 : keep;
    d[i] = (l + (r - l) * k) * 0.97; d[i + 1] = (l + (g - l) * k) * 0.97; d[i + 2] = l + (b - l) * k + 3;
  }
  c.putImageData(img, 0, 0);
}
export { tex, sh, hash };

const INK = '#22202e', W_ = '#f1ece0', GOLDC = '#e8b84a', RED = '#b8312a';

// ---------------------------------------------------------------- 1945: the ruined city

// A multi-storey block with its roof and upper floors blown away.
function wreck(T, key, w, h, wall, seed) {
  T(key, w, h, p => {
    const { R, A, E } = p;
    p.cast(8, h - 5, w - 16, 5);
    p.bricks(wall, 8, 20, w - 16, h - 26);
    // burnt window holes, some with a broken frame left in them
    for (let y = 30; y < h - 30; y += 22) for (let x = 16; x < w - 22; x += 18) {
      R('#141018', x, y, 10, 13); A('#ff8a3a', hash(x, y, seed) < 0.15 ? 0.25 : 0, x + 1, y + 7, 8, 5);
      if (hash(x, y, seed + 1) < 0.5) { R('#5a3a28', x, y + 6, 10, 1); R('#5a3a28', x + 5, y, 1, 13); }
      A('#1a0c2a', 0.4, x - 1, y - 2, 12, 2);
    }
    // the floors you can see through the gaps
    for (let y = 44; y < h - 20; y += 22) { R('#4a3a30', 8, y, w - 16, 2); R('#7a6a58', 8, y, w - 16, 1); }
    // scorch running up from the windows
    for (let i = 0; i < 9; i++) E('#100c10', 16 + hash(i, seed) * (w - 32), 24 + hash(i, seed, 2) * (h - 60), 7, 11, 0.25);
    p.ragged(0, 0, w, 40, seed);
    // a twisted girder sticking out of the top
    p.L('#3a3438', w * 0.62, 26, w * 0.7, 8, 2); p.L('#6a646a', w * 0.62, 26, w * 0.7, 8);
    // rubble heaped at the foot
    p.rubble(2, h - 22, w * 0.55, 18, '#8e8274', seed); p.rubble(w * 0.45, h - 16, w * 0.5, 13, '#857a6c', seed + 3);
  });
}

// The ruined city at street level: tall broken fronts that tower over you,
// heaps of rubble with streets cleared between them, and what people saved.
// Street clutter shared by several places: cars, a lorry, sacks, coal, crates,
// an advertising pillar, bins, planters and ploughed snow.
function paintClutter(scene) {
  const T = (k, w, h, f, n) => tex(scene, k, w, h, f, n);

  // A rounded 1950s car seen from the front and side.
  const car = (key, col, boxy) => T(key, 46, 28, p => {
    const { R, A, E } = p;
    p.cast(2, 26, 42, 3);
    p.block(sh(col, -0.2), 3, 12, 40, 10);                         // body
    if (boxy) p.block(col, 10, 4, 24, 9); else for (let j = 0; j < 9; j++) R(col, 10 + Math.max(0, 4 - j), 4 + j, 26 - Math.max(0, 4 - j) * 2, 1);
    R('#9ab8c8', 13, 6, 9, 5); R('#9ab8c8', 24, 6, 8, 5); A('#ffffff', 0.5, 13, 6, 3, 5); A('#1a0c2a', 0.3, 24, 6, 8, 5);
    R(sh(col, 1), 3, 12, 40, 1); R(sh(col, 0.9), 10, 4, 24, 1);
    R('#d8d8d0', 3, 18, 40, 1); R('#e8e4d0', 3, 21, 40, 1);         // chrome strips
    for (const x of [10, 35]) { E('#1a1418', x, 22, 4, 4); E('#5a5a5e', x, 22, 2, 2); }
    R('#fff0b0', 4, 14, 3, 2); R('#c83a2a', 40, 14, 3, 2);
    A('#1a0c2a', 0.25, 30, 12, 13, 10);
  });
  car('c26_car_red', '#b8423a'); car('c26_car_cream', '#e0d0a8'); car('c26_car_teal', '#4a9a9a');
  car('c26_e_car', '#8aa0a0', true);

  // An army lorry with a canvas back.
  T('c26_truck', 66, 44, p => {
    const { R, A, E } = p;
    p.cast(2, 41, 62, 4);
    p.block('#5a6040', 22, 6, 42, 26); for (let x = 26; x < 62; x += 9) R('#4a5034', x, 6, 1, 26);   // canvas
    R('#6a7050', 22, 6, 42, 2); A('#1a0c2a', 0.3, 52, 6, 12, 26);
    p.block('#4a5236', 4, 14, 20, 20); R('#9ab8c8', 7, 17, 12, 7); A('#ffffff', 0.45, 7, 17, 3, 7);  // cab
    R('#2a2c22', 4, 30, 60, 4); R('#c8c0a0', 4, 26, 4, 3);
    for (const x of [13, 42, 55]) { E('#1a1418', x, 35, 6, 6); E('#4a4a4e', x, 35, 3, 3); }
    R('#e8e0c8', 30, 18, 10, 6); R('#3a3a30', 33, 20, 4, 2);   // a white star on the door panel
  });

  // Flour sacks piled up, and coal: what the planes carried.
  T('c26_sacks', 32, 22, p => {
    const { R, E } = p;
    p.cast(1, 20, 30, 3);
    for (const [x, y] of [[3, 12], [12, 12], [21, 12], [7, 5], [16, 5]]) {
      E('#d8ceb4', x + 4, y + 4, 5, 4); E('#f0e8d4', x + 3, y + 2, 3, 2); E('#a89a7c', x + 6, y + 6, 3, 2);
      R('#a8604a', x + 2, y + 3, 5, 1);
    }
  });
  T('c26_coalpile', 42, 24, p => {
    const { R, A } = p;
    p.cast(1, 22, 40, 3);
    for (let j = 0; j < 18; j++) { const half = 19 * Math.sqrt(j / 18); R('#26242a', 21 - half, 4 + j, half * 2, 1); A('#5a5a66', 0.5, 21 - half, 4 + j, half * 0.6, 1); }
    for (let i = 0; i < 40; i++) { const x = 6 + hash(i, 1, 4) * 30, y = 8 + hash(i, 2, 4) * 13; R(hash(i, 3, 4) < 0.5 ? '#8a8a9a' : '#141218', x, y, 2, 1); }
  });
  T('c26_crates2', 32, 36, p => {
    const { R } = p;
    p.cast(1, 34, 30, 3);
    for (const [x, y, ww, hh] of [[2, 20, 14, 14], [16, 22, 14, 12], [6, 6, 15, 14]]) {
      p.block('#8a6c48', x, y, ww, hh); R('#6a5238', x + 2, y + (hh >> 1), ww - 4, 1); R('#6a5238', x + (ww >> 1), y + 2, 1, hh - 4);
    }
    R('#2a2a2a', 9, 11, 8, 2);
  });

  // An advertising pillar plastered with bills.
  T('c26_pillar', 20, 48, p => {
    const { R, A } = p;
    p.cast(1, 46, 18, 3);
    R('#5a6a5a', 3, 2, 14, 4); R('#7a8a7a', 4, 0, 12, 2);
    R('#e8dcc0', 4, 6, 12, 38);
    const bills = ['#c8504a', '#4a8ac8', '#f4d84a', '#6aa84a', '#e8e4d8'];
    for (let y = 6, i = 0; y < 42; y += 9, i++) { R(bills[i % 5], 4, y, 12, 8); R(sh(bills[i % 5], -0.8), 6, y + 3, 7, 1); }
    A('#1a0c2a', 0.35, 12, 6, 4, 38); A('#ffffff', 0.25, 4, 6, 2, 38);
    R('#5a6a5a', 3, 44, 14, 2);
  });

  T('c26_bin', 14, 20, p => {
    const { R, A } = p;
    p.cast(1, 18, 12, 2);
    p.block('#7a8288', 2, 6, 10, 12); for (let x = 4; x < 11; x += 3) R('#5a6268', x, 7, 1, 10);
    R('#9aa2a8', 1, 4, 12, 3); R('#5a6268', 6, 2, 2, 2); A('#1a0c2a', 0.3, 9, 6, 3, 12);
  });
  T('c26_planter', 32, 18, p => {
    const { R, E } = p;
    p.cast(1, 16, 30, 3);
    p.block('#a89a88', 2, 9, 28, 7);
    for (let i = 0; i < 9; i++) { E('#4e7a3a', 5 + i * 3, 8, 3, 3); E(['#e8504a', '#f4d84a', '#e888b8'][i % 3], 5 + i * 3, 6, 1, 1); }
  });
  T('c26_snowheap', 42, 20, p => {
    const { R, A } = p;
    p.cast(1, 18, 40, 3);
    for (let j = 0; j < 15; j++) { const half = 19 * Math.sqrt(j / 15); R('#e8eef6', 21 - half, 3 + j, half * 2, 1); A('#8a9ab8', 0.45, 21 + half * 0.3, 3 + j, half * 0.7, 1); }
    R('#7a7068', 9, 14, 3, 2); R('#7a7068', 28, 12, 2, 2);   // grit thrown up by the plough
  });
}

function paintRuinsMore(scene) {
  const T = (k, w, h, f, n) => tex(scene, k, w, h, f, n);
  const SKYHOLE = ['#f0a060', '#c87a5a', '#6a4a6a'];   // dusk seen through empty windows

  // A house front standing alone, four storeys, with nothing behind it.
  const facade = (key, w, h, col, s) => T(key, w, h, p => {
    const { R, A } = p;
    p.cast(2, h - 3, w - 4, 4);
    p.bricks(col, 2, 8, w - 4, h - 10);
    R(sh(col, 0.9), 2, 8, 2, h - 10); A('#0c0a14', 0.3, w - 9, 8, 7, h - 10);   // lit left edge, shaded right
    // window holes: the sky shows through
    for (let fy = 16, k = 0; fy < h - 26; fy += 22, k++) for (let fx = 7; fx + 9 < w - 4; fx += 15) {
      if (hash(fx, fy, s) < 0.15) { p.block(sh(col, -0.3), fx - 1, fy - 1, 11, 15); continue; }   // bricked up
      for (let j = 0; j < 13; j++) R(SKYHOLE[Math.min(2, j / 5 | 0)], fx, fy + j, 9, 1);
      R('#2a1a1a', fx, fy, 9, 2); R(sh(col, 1), fx - 1, fy + 13, 11, 2); A('#0c0a14', 0.4, fx + 7, fy, 2, 13);
      if (hash(fx, fy, s + 1) < 0.3) { R('#3a2a1e', fx + 2, fy + 3, 1, 9); R('#3a2a1e', fx + 2, fy + 5, 6, 1); }   // a burnt frame
    }
    // the doorway, black inside
    R('#140e10', w / 2 - 6, h - 22, 12, 20); R(sh(col, 1), w / 2 - 7, h - 24, 14, 2);
    // scorch climbing from the doorway
    for (let j = 0; j < 34; j++) A('#1a1414', 0.35 * (1 - j / 34), w / 2 - 8 - j * 0.3, h - 24 - j, 16 + j * 0.6, 1);
    p.ragged(2, 0, w - 4, 28, s);
    p.rubble(-2, h - 14, w + 4, 14, '#8e8274', s + 2);
  });
  facade('c26_facade', 56, 112, '#8a5a48', 3);
  facade('c26_facade2', 44, 96, '#7a6a5a', 8);

  // A chimney stack that outlived its house.
  T('c26_chimney', 22, 92, p => {
    const { R, A } = p;
    p.cast(2, 89, 18, 3);
    p.bricks('#8a4a3a', 5, 10, 12, 80);
    R('#a85a48', 5, 10, 2, 80); A('#0c0a14', 0.35, 13, 10, 4, 80);
    p.block('#6a3a2e', 3, 6, 16, 5); R('#2a1a1a', 8, 4, 6, 2);
    for (let i = 0; i < 6; i++) { R('#5a3a30', 4 + (i % 3) * 5, 40 + i * 7, 3, 1); }
    A('#1a1414', 0.4, 6, 10, 10, 14);   // soot at the top
    p.rubble(0, 80, 22, 12, '#8e8274', 4);
  });

  // A heap of rubble: lit on the side facing the sun, deep shade on the other.
  const heap = (key, w, h, s) => T(key, w, h, p => {
    const { R, A, L } = p;
    p.cast(2, h - 2, w - 4, 4);
    for (let j = 0; j < h - 4; j++) {
      const t = j / (h - 4), half = (w / 2 - 2) * Math.sqrt(t), top = Math.round(w * 0.42);
      const x0 = top - half * 0.9, x1 = top + half * 1.1;
      R('#8a7e70', x0, j + 2, x1 - x0, 1);
      R('#b0a492', x0, j + 2, Math.max(1, (x1 - x0) * 0.35), 1);            // sunlit face
      A('#140e18', 0.38, x0 + (x1 - x0) * 0.62, j + 2, (x1 - x0) * 0.38, 1); // shaded face
    }
    for (let i = 0; i < w * h / 16; i++) {
      const bx = hash(i, s, 6) * (w - 8) + 4, by = 6 + hash(i, s, 7) * (h - 12);
      const dx = bx - w * 0.42, lim = (w / 2 - 2) * Math.sqrt((by - 2) / (h - 4));
      if (Math.abs(dx) > lim * 0.9) continue;
      const col = hash(i, s, 8) < 0.5 ? '#9a4e3e' : '#7a7068', lit = dx < 0;
      R(col, bx, by, 4, 2); R(sh(col, lit ? 0.9 : -0.6), bx, by, 4, 1); R('#2a2020', bx, by + 2, 4, 1);
    }
    L('#4a3424', w * 0.55, h * 0.2, w * 0.85, h * 0.05, 2); R('#6a4a32', w * 0.55, h * 0.2, 2, 1);   // a beam sticking out
    R('#c8c0b0', w * 0.3, h * 0.45, 5, 3); R('#5a6a7a', w * 0.31, h * 0.46, 3, 1);                   // a bit of tiled bathroom wall
  });
  heap('c26_heap', 64, 34, 3); heap('c26_heap2', 48, 28, 9);

  // Cleaned bricks stacked in neat rows, ready to build with again.
  T('c26_bricks', 34, 22, p => {
    const { R, A } = p;
    p.cast(1, 20, 32, 3);
    for (let row = 0; row < 3; row++) for (let i = 0; i < 4 - (row ? 1 : 0); i++) {
      const x = 2 + i * 8 + row * 4, y = 14 - row * 5;
      p.block(hash(i, row, 2) < 0.5 ? '#a85a48' : '#9a4e3e', x, y, 8, 5); R('#d8c8b0', x, y + 2, 8, 1);
    }
    A('#140e18', 0.3, 26, 4, 6, 15);
    R('#6a5a48', 26, 15, 6, 1); R('#8a7a5a', 30, 12, 1, 4);   // a hammer
  });

  // What was carried out of a flat: a broken chair, a bed frame, a picture.
  T('c26_furniture', 36, 26, p => {
    const { R, A, L } = p;
    p.cast(2, 24, 32, 3);
    p.block('#6a4a32', 2, 12, 18, 4); R('#4a3424', 2, 16, 2, 7); R('#4a3424', 18, 16, 2, 7);      // bed frame
    R('#c8b89a', 4, 10, 14, 2); A('#140e18', 0.3, 4, 12, 14, 1);                                  // mattress
    p.block('#7a5638', 22, 14, 9, 3); R('#5a3e2a', 22, 17, 2, 6); R('#5a3e2a', 29, 17, 2, 4);     // chair, one leg short
    R('#5a3e2a', 29, 4, 2, 10); L('#5a3e2a', 23, 6, 29, 5);
    p.block('#d8a83a', 8, 1, 10, 8); R('#5a7a9a', 10, 3, 6, 4); R('#6a9a5a', 10, 6, 6, 1);          // a framed picture
  });

  // A hand-painted board nailed to a post.
  T('c26_board', 28, 34, p => {
    const { R } = p;
    p.cast(2, 32, 22, 3);
    R('#4a3424', 12, 12, 3, 21); R('#6a4a32', 12, 12, 1, 21);
    p.block('#c8bca0', 2, 2, 24, 12); R('#a89a7a', 2, 13, 24, 1);
    for (const [x, y, ww] of [[5, 5, 14], [5, 8, 9], [16, 8, 6]]) R('#3a2a2a', x, y, ww, 1);
    R('#b8312a', 20, 4, 3, 3);
  });

  // A storm lantern on a pole.
  T('c26_lantern', 12, 40, p => {
    const { R, A } = p;
    R('#3a2a1e', 5, 8, 2, 32); R('#5a4a36', 5, 8, 1, 32); R('#3a2a1e', 5, 7, 6, 2);
    R('#2a2226', 6, 9, 5, 2); R('#ffe0a0', 6, 11, 5, 6); R('#ffb050', 7, 13, 3, 3); R('#2a2226', 6, 17, 5, 2); A('#ffffff', 0.5, 6, 11, 1, 6);
  });

  // Dust in the air, soft and drifting.
  T('c26_haze', 160, 48, p => {
    for (let y = 0; y < 48; y += 2) for (let x = 0; x < 160; x += 2) {
      const dx = (x - 80) / 80, dy = (y - 24) / 24, d = dx * dx + dy * dy;
      if (d < 1) p.A('#e8d0b8', 0.5 * (1 - d) * (0.7 + 0.3 * hash(x >> 3, y >> 3, 2)), x, y, 2, 2);
    }
  }, true);
}

function paintRuins(scene) {
  const T = (k, w, h, f, n) => tex(scene, k, w, h, f, n);
  wreck(T, 'c26_wreck', 160, 110, '#8a5a48', 2);
  wreck(T, 'c26_wreck2', 120, 100, '#7a6a5a', 5);

  // A church whose spire stands and whose roof is gone.
  T('c26_church', 88, 120, p => {
    const { R, A } = p;
    p.cast(6, 115, 76, 5);
    p.wall('#a8a090', 30, 18, 26, 98);
    for (let j = 0; j < 20; j++) R(sh('#6a6470', 0.5 - j / 14), 43 - j * 0.6, j - 2, j * 1.2 + 1, 1);
    R('#e8b84a', 42, -2, 2, 6); R('#e8b84a', 40, 0, 6, 2);
    p.E('#22202e', 43, 34, 5, 6); R('#22202e', 38, 34, 10, 10); R('#5a6a8a', 40, 36, 6, 8);
    p.wall('#9a9282', 4, 56, 80, 60);
    for (const x of [12, 64]) { p.E('#141018', x + 5, 70, 5, 5); R('#141018', x, 70, 10, 18); }
    p.ragged(4, 52, 26, 14, 3); p.ragged(56, 52, 28, 12, 7);
    p.door(36, 88, 14, 28, '#4a3426'); p.steps('#a9a79f', 34, 115, 18);
    p.rubble(56, 98, 30, 18, '#8e8274', 4); A('#1a0c2a', 0.3, 4, 59, 80, 3);
  });

  // Army tents in the refugee camp.
  // Ridge tents in rows: one long roof slope facing us, the open end on the left.
  const tent = (key, w, h, col, s) => T(key, w, h, p => {
    const { R, A, L } = p;
    const top = 12, eave = h - 9, x0 = 18, x1 = w - 4;
    p.cast(6, eave + 1, w - 8, 5);
    // the roof slope, lit from above, sagging between the poles
    for (let y = top; y <= eave; y++) {
      const t = (y - top) / (eave - top), sag = Math.round(Math.sin(t * Math.PI) * 1.5);
      R(sh(col, 0.7 - t * 1.0), x0, y, x1 - x0, 1);
      for (let x = x0 + 14; x < x1 - 4; x += 18) A('#1a1418', 0.18, x - sag, y, 1, 1);
    }
    R(sh(col, 1.3), x0, top, x1 - x0, 1); R(sh(col, -1.6), x0, top - 1, x1 - x0, 1);   // the ridge pole
    R(sh(col, -1.3), x0, eave, x1 - x0, 2);
    p.grain(col, x0 + 2, top + 2, x1 - x0 - 4, eave - top - 3, 0.07, s + 2);
    // patches sewn on old canvas
    R(sh(col, -0.4), x0 + 22, top + 8, 8, 6); R(sh(col, 0.2), x1 - 20, top + 14, 7, 5);
    // the open end: a triangle in shade, with a doorway
    for (let y = top; y <= eave + 2; y++) {
      const t = (y - top) / (eave + 2 - top), left = Math.round(x0 - 14 * Math.min(1, t * 1.25));
      R(sh(col, -0.9 - t * 0.4), left, y, x0 - left, 1);
    }
    for (let y = top + 10; y <= eave + 2; y++) { const half = Math.round((y - top - 10) * 0.35); R('#1e1612', x0 - 7 - half, y, half * 2 + 1, 1); }
    if (s) A('#ffc070', 0.45, x0 - 9, eave - 3, 5, 4);
    L(sh(col, -1.8), x0, top, x0 - 14, eave + 2);
    // poles and guy ropes pegged into the ground
    R('#4a3424', x0 - 1, top - 4, 2, 5); R('#4a3424', x1 - 2, top - 4, 2, 5);
    for (const x of [x0 + 8, (x0 + x1) / 2, x1 - 6]) { L('#a89a7a', x, eave + 1, x - 3, h - 2); R('#3a2a1a', x - 4, h - 3, 2, 2); }
  });
  tent('c26_tent', 80, 50, '#7a7a5a', 1);
  tent('c26_tent2', 80, 46, '#8a826a', 0);

  // A handcart piled with what a family could carry.
  T('c26_cart', 40, 30, p => {
    const { R, E } = p;
    E('#1a0c2a', 22, 27, 18, 3, 0.3);
    p.block('#6a4a32', 4, 14, 26, 8); R('#4a3424', 28, 16, 12, 2);
    p.block('#8a7a5a', 6, 6, 9, 8); p.block('#a8604a', 15, 4, 8, 10); E('#c8b8a0', 26, 10, 4, 4);
    E('#2a2020', 10, 24, 5, 5); E('#6a5a48', 10, 24, 3, 3); R('#2a2020', 9, 23, 2, 2);
  });

  T('c26_pier', 24, 28, p => { p.block('#6a6258', 6, 0, 12, 26); p.grain('#6a6258', 7, 2, 10, 22, 0.2, 2); p.A('#101820', 0.4, 6, 22, 12, 4); }, true);
  T('c26_rubble', 28, 14, p => p.rubble(0, 0, 28, 14, '#8e8274', 6), true);
  T('c26_crater', 36, 18, p => { p.E('#3a3230', 18, 9, 17, 8); p.E('#22201e', 19, 10, 12, 5); p.E('#9a8e80', 16, 4, 14, 2, 0.6); p.E('#3a4a54', 20, 11, 6, 2, 0.7); }, true);
  T('c26_puddle', 30, 12, p => { p.E('#3a4a54', 15, 6, 14, 5, 0.8); p.E('#8aa0b0', 12, 4, 6, 1, 0.6); }, true);
}

// ---------------------------------------------------------------- 1948: Berlin and the airlift

function paintBerlin(scene) {
  const T = (k, w, h, f, n) => tex(scene, k, w, h, f, n);

  // The airport terminal: a long stone front with tall windows and a control tower.
  T('c26_terminal', 176, 104, p => {
    const { R, A } = p;
    p.cast(10, 99, 156, 5);
    p.wall('#b8b0a0', 10, 44, 156, 54);
    for (let x = 18; x < 160; x += 14) { if (x > 74 && x < 102) continue; p.window(x, 54, 8, 20); p.window(x, 80, 8, 10, hash(x, 2) < 0.3); }
    R('#8a8478', 10, 44, 156, 3); A('#1a0c2a', 0.3, 10, 47, 156, 2);
    // the tower in the middle, with its glass cab
    p.wall('#c8c0b0', 76, 18, 26, 80);
    R('#3a4050', 72, 6, 34, 13); p.glass(74, 8, 30, 9, '#7ab0c8'); R('#4a4a52', 72, 3, 34, 3); R('#8a8a92', 88, -2, 2, 6);
    p.door(82, 72, 14, 26, '#3a4658'); p.steps('#a9a79f', 78, 97, 22);
    R(RED, 87, 26, 4, 4);
  });

  // A supply depot where coal and flour sacks are stacked.
  T('c26_depot', 120, 76, p => {
    const { R } = p;
    p.cast(8, 72, 104, 4);
    p.bricks('#7a5a48', 10, 28, 100, 44);
    p.roof('#5a5a62', 4, 10, 112, 20, 0.85);
    for (let x = 18; x < 100; x += 30) { R('#2a2228', x, 42, 22, 30); R('#4a3a30', x + 1, 43, 20, 1); }
    // sacks and coal showing in the open doors
    for (let x = 18; x < 100; x += 30) for (let i = 0; i < 3; i++) { p.E('#e8dcc0', x + 6 + i * 5, 66, 3, 4); p.E('#22201e', x + 14, 69 - i * 2, 4, 2); }
  });

  // Plain apartment houses, one patched with fresh brick after the bombing.
  const flat = (key, w, wall, roofCol, s) => T(key, w, 88, p => {
    const { R, A } = p;
    p.cast(6, 84, w - 12, 4);
    p.wall(wall, 6, 24, w - 12, 60);
    for (let y = 32; y < 72; y += 16) for (let x = 12; x < w - 16; x += 16) p.window(x, y, 8, 10, hash(x, y, s) < 0.3);
    p.door(w / 2 - 6, 66, 12, 18, '#4a3a2e');
    p.roof(roofCol, 2, 6, w - 4, 20, 0.7);
    p.bricks('#9a5a44', w - 30, 30, 18, 20); A('#1a0c2a', 0.3, 6, 27, w - 12, 3);
    R('#4a3a30', w * 0.3, 2, 6, 10);
  });
  flat('c26_flat', 112, '#c8b89a', '#5a5060', 1);
  flat('c26_flat2', 80, '#b0a898', '#6a4a40', 2);

  // A sign at the edge of a zone: Berlin was split among four powers.
  T('c26_zonesign', 24, 40, p => {
    const { R } = p;
    R('#4a4a4a', 10, 16, 3, 24); R('#8a8a8a', 10, 16, 1, 24);
    p.block('#f4eedc', 0, 2, 24, 15); R(INK, 3, 5, 18, 2); R(INK, 3, 9, 12, 1); R(RED, 3, 12, 18, 2);
  });

  // A hangar with curved roof.
  T('c26_hangar', 88, 70, p => {
    const { R } = p;
    p.cast(6, 66, 76, 4);
    for (let j = 0; j < 28; j++) { const half = 40 * Math.sqrt(1 - ((28 - j) / 28) ** 2); R(sh('#7a8088', 0.6 - j / 20), 44 - half, 10 + j, half * 2, 1); if (j % 3 === 0) R(sh('#7a8088', -0.8), 44 - half, 10 + j, half * 2, 1); }
    p.block('#6a7078', 4, 38, 80, 28); R('#1a1a22', 14, 42, 60, 24); for (let x = 14; x < 74; x += 10) R('#3a3a44', x, 42, 1, 24);
    p.E('#8a9098', 40, 60, 9, 3); R('#c8ccd4', 32, 58, 18, 2);
  });

  T('c26_runmark', 28, 8, ({ R }) => { R('#e8e4d8', 0, 2, 28, 4); R('#c8c4b8', 0, 5, 28, 1); }, true);
}

// ---------------------------------------------------------------- 1950s: the welfare state and the boom

function paintBoom(scene) {
  const T = (k, w, h, f, n) => tex(scene, k, w, h, f, n);

  // New public housing: clean modern blocks with balconies.
  T('c26_block', 144, 116, p => {
    const { R, A } = p;
    p.cast(8, 111, 128, 5);
    p.wall('#e8dcc8', 8, 12, 128, 98);
    for (let y = 18; y < 96; y += 16) {
      for (let x = 14; x < 130; x += 14) p.window(x, y, 9, 10, hash(x, y, 4) < 0.25);
      R('#a8c8c0', 10, y + 12, 124, 2); R('#f4eee0', 10, y + 11, 124, 1); A('#1a0c2a', 0.25, 10, y + 14, 124, 2);
      for (let x = 12; x < 134; x += 6) R('#8aa8a0', x, y + 8, 1, 4);
    }
    R('#d8c8b0', 6, 8, 132, 5); R('#f4eee0', 6, 8, 132, 1);
    p.door(64, 94, 16, 16, '#4a6a7a'); R('#e8a8a0', 60, 90, 24, 3);
  });

  // A health clinic: medical care for everyone, paid by the state.
  T('c26_clinic', 112, 100, p => {
    const { R } = p;
    p.cast(8, 95, 96, 5);
    p.wall('#f4eee4', 8, 24, 96, 70);
    for (let x = 16; x < 98; x += 16) { if (x > 44 && x < 66) continue; p.window(x, 34, 9, 14); p.window(x, 62, 9, 14, true); }
    R('#d8d0c4', 4, 18, 104, 7); R('#ffffff', 4, 18, 104, 1);
    p.block('#ffffff', 46, 28, 20, 20); R('#c8262c', 53, 31, 6, 14); R('#c8262c', 49, 35, 14, 6);
    p.glass(44, 62, 24, 32, '#9ac8d8'); R('#4a6a7a', 55, 62, 2, 32);
    p.steps('#c8c4ba', 40, 93, 32);
  });

  // The Common Market hall, flying the flags of its six founders.
  T('c26_market', 150, 110, p => {
    const { R, A } = p;
    p.cast(8, 105, 134, 5);
    p.wall('#e0d4bc', 10, 40, 130, 64);
    for (let x = 18; x < 132; x += 12) { p.column('#f4eee0', x, 50, 50, 4); }
    p.glass(24, 52, 102, 44, '#8ab8c8');
    for (let x = 18; x < 132; x += 12) p.column('#f4eee0', x, 50, 50, 4);
    R('#c8bca4', 6, 34, 138, 8); R('#f4eee0', 6, 34, 138, 2); A('#1a0c2a', 0.3, 6, 42, 138, 3);
    p.door(66, 76, 18, 28, '#3a5a7a'); p.steps('#c8c4ba', 62, 103, 26);
    // six flags on poles: West Germany, France, Italy, Belgium, the Netherlands, Luxembourg
    const flags = [['#22202e', '#c8262c', '#f4c43a', 'h'], ['#2a4a9a', '#f4f4f0', '#c8262c', 'v'], ['#2a8a4a', '#f4f4f0', '#c8262c', 'v'],
      ['#22202e', '#f4c43a', '#c8262c', 'v'], ['#c8262c', '#f4f4f0', '#2a4a9a', 'h'], ['#c8262c', '#f4f4f0', '#5aa0d8', 'h']];
    flags.forEach(([a, b, c, dir], i) => {
      const x = 18 + i * 22;
      R('#5a5a62', x, 2, 2, 32); R('#c8c8d0', x, 2, 1, 32); R(GOLDC, x - 1, 0, 4, 2);
      if (dir === 'h') { R(a, x + 2, 4, 14, 3); R(b, x + 2, 7, 14, 3); R(c, x + 2, 10, 14, 3); }
      else { R(a, x + 2, 4, 5, 9); R(b, x + 7, 4, 5, 9); R(c, x + 12, 4, 4, 9); }
      A('#1a0c2a', 0.2, x + 12, 4, 4, 9);
    });
  });

  // A café with a striped awning and tables out front.
  T('c26_cafe', 112, 76, p => {
    const { R, E } = p;
    p.cast(6, 72, 100, 4);
    p.wall('#e8c8a0', 8, 18, 96, 46);
    p.glass(16, 34, 30, 22, '#ffd98a'); p.glass(66, 34, 30, 22, '#ffd98a');
    p.door(50, 38, 12, 26, '#6a3a2a');
    for (let x = 6; x < 106; x += 2) { const c = (x >> 2) % 2 ? '#f4eee0' : '#c8504a'; R(c, x, 24, 2, 8); R(sh(c, -0.6), x, 31, 2, 1); }
    for (let x = 6; x < 106; x += 8) E((x >> 3) % 2 ? '#f4eee0' : '#c8504a', x + 4, 32, 4, 2);
    R('#8a5a3a', 8, 12, 96, 7); R(GOLDC, 40, 14, 32, 3);
    for (const x of [18, 50, 86]) { E('#f4eee0', x, 66, 7, 2); R('#4a4a52', x, 66, 1, 8); E('#c8504a', x - 9, 70, 2, 2); E('#c8504a', x + 9, 70, 2, 2); }
  });

  // A shop window full of the new things people could now buy.
  T('c26_shop', 80, 60, p => {
    const { R, E } = p;
    p.cast(4, 56, 72, 4);
    p.wall('#a8c8c0', 4, 14, 72, 42);
    p.glass(10, 26, 40, 24, '#c8e0e8');
    p.block('#f4f4f0', 13, 34, 10, 15); R('#c8c8c8', 21, 38, 1, 4);          // a refrigerator
    p.block('#6a4a32', 26, 38, 13, 11); R('#8ab0a0', 28, 40, 9, 6); R(INK, 31, 48, 3, 1);   // a television
    E('#c8504a', 44, 45, 4, 4); R('#e8e8e8', 43, 40, 2, 2);                       // a scooter's wheel and lamp
    p.door(56, 28, 12, 28, '#3a5a6a');
    R('#e8a8a0', 2, 8, 76, 7); R('#f4eee0', 8, 10, 40, 3);
  });

  T('c26_lamp', 16, 44, ({ R, E }) => { R('#3a3a42', 7, 10, 2, 34); R('#6a6a72', 7, 10, 1, 34); R('#3a3a42', 5, 42, 6, 2); E('#ffe6a8', 8, 7, 5, 4); E('#fffbe8', 8, 6, 2, 2); R('#3a3a42', 4, 3, 8, 2); });
  T('c26_bench', 40, 22, ({ R, E }) => { E('#1a0c2a', 21, 20, 18, 2, 0.3); R('#7a5a3a', 2, 8, 36, 3); R('#9a7a50', 2, 8, 36, 1); R('#7a5a3a', 2, 13, 36, 3); R('#9a7a50', 2, 13, 36, 1); for (const x of [4, 34]) R('#3a3a42', x, 8, 2, 13); });
  T('c26_tram', 32, 10, ({ R }) => { R('#8a8a90', 0, 2, 32, 1); R('#8a8a90', 0, 7, 32, 1); R('#c8ccd4', 0, 2, 32, 1); }, true);
}

// ---------------------------------------------------------------- the 1960s: students, television and change

function paintProtest(scene) {
  const T = (k, w, h, f, n) => tex(scene, k, w, h, f, n);

  // The university, with its columns and banners hung by the students.
  T('c26_univ', 176, 120, p => {
    const { R, A } = p;
    p.cast(10, 115, 156, 5);
    p.wall('#c8b898', 10, 40, 156, 74);
    for (let x = 18; x < 160; x += 14) { if (x > 64 && x < 112) continue; p.window(x, 50, 8, 16, true); p.window(x, 82, 8, 16); }
    p.wall('#d8c8a8', 62, 30, 52, 84);
    for (let x = 66; x < 112; x += 11) p.column('#f1ece0', x, 46, 60, 5);
    p.roof('#6a5a62', 4, 24, 168, 18, 0.9); for (let j = 0; j < 18; j++) R(sh('#d8c8a8', 0.6 - j / 14), 88 - j * 1.6, 12 + j, j * 3.2, 1);
    p.door(80, 84, 16, 30, '#4a3426'); p.steps('#bcb6aa', 74, 113, 28);
    // bedsheet banners from the windows
    for (const [x, c] of [[20, '#f4eee0'], [138, '#e8dcc0']]) { R(c, x, 66, 18, 14); R(sh(c, -0.8), x, 79, 18, 1); R(RED, x + 3, 70, 12, 2); R(INK, x + 3, 74, 9, 1); }
    A('#1a0c2a', 0.3, 10, 43, 156, 3);
  });

  // A radio and television shop, every set showing the news.
  T('c26_tvshop', 112, 76, p => {
    const { R, A } = p;
    p.cast(6, 72, 100, 4);
    p.bricks('#8a6a5a', 6, 18, 100, 54);
    p.glass(12, 32, 60, 32, '#3a4a5a');
    for (let i = 0; i < 6; i++) { const x = 15 + (i % 3) * 19, y = 35 + (i >> 1 & 1 ? 0 : 0) + (i > 2 ? 15 : 0); p.block('#5a3a28', x, y, 16, 13); R('#a8d8e8', x + 2, y + 2, 12, 8); A('#ffffff', 0.5, x + 2, y + 2, 4, 1); R(INK, x + 5, y + 6, 6, 3); }
    p.door(80, 36, 16, 36, '#3a4658');
    R('#2a3a5a', 4, 10, 104, 9); R('#7ad8f0', 12, 13, 50, 3); R('#ff9ad0', 66, 13, 30, 3);
  });

  // A record shop: rock music from America and Britain.
  T('c26_records', 80, 76, p => {
    const { R, E } = p;
    p.cast(4, 72, 72, 4);
    p.wall('#d8a8c8', 4, 18, 72, 54);
    p.glass(10, 32, 36, 30, '#ffd98a');
    for (let i = 0; i < 3; i++) { const x = 18 + i * 10; E(INK, x, 46 + (i % 2) * 4, 5, 5); E('#e8504a', x, 46 + (i % 2) * 4, 1.5, 1.5); }
    p.door(52, 36, 14, 36, '#4a2a4a');
    R('#4a2a5a', 2, 10, 76, 9); E('#ffd75e', 18, 14, 4, 3); R('#7af0d0', 26, 13, 40, 3);
  });

  T('c26_leaflet', 12, 8, ({ R }) => { R('#f4eee0', 0, 0, 12, 8); R(INK, 2, 2, 8, 1); R(RED, 2, 4, 6, 1); R('#8a8494', 2, 6, 7, 1); }, true);
  T('c26_chalk', 30, 14, ({ R, A }) => { A('#f4f4f0', 0.7, 2, 3, 26, 1); A('#f4f4f0', 0.7, 4, 7, 20, 1); A('#f4d0d0', 0.7, 3, 11, 14, 1); A('#f4f4f0', 0.6, 22, 9, 6, 4); }, true);
}

// ---------------------------------------------------------------- 1961: the Berlin Wall

function paintWall(scene) {
  const T = (k, w, h, f, n) => tex(scene, k, w, h, f, n);

  // A guard tower over the death strip.
  T('c26_tower', 36, 84, p => {
    const { R, A } = p;
    p.E('#1a0c2a', 22, 81, 14, 3, 0.35);
    p.wall('#9a9892', 12, 30, 12, 52);
    p.block('#8a8882', 4, 10, 28, 22); R('#22262e', 7, 15, 22, 8); A('#7ab0c8', 0.35, 8, 16, 8, 6);
    R('#6a6a6c', 2, 6, 32, 5); R('#b0b0aa', 2, 6, 32, 1);
    R('#4a4a4c', 16, 0, 4, 6); p.E('#fff4c8', 18, 1, 3, 2);   // the searchlight
    A('#fff4c8', 0.18, 18, 2, 18, 60);
  });

  // The crossing point's guard booth with its striped barrier.
  T('c26_booth', 44, 48, p => {
    const { R } = p;
    p.cast(4, 44, 36, 3);
    p.wall('#c8c4b8', 6, 14, 22, 30); R('#22262e', 9, 20, 16, 9); R('#5a7088', 10, 21, 6, 7);
    R('#6a6a6c', 4, 10, 26, 5);
    for (let x = 28; x < 44; x += 4) { R(x % 8 ? '#f4f4f0' : '#c8262c', x, 30, 4, 3); }
    R('#3a3a3c', 27, 30, 2, 14);
  });

  // A kiosk on the western side, bright with papers and adverts.
  T('c26_kiosk', 72, 54, p => {
    const { R } = p;
    p.cast(4, 50, 64, 4);
    p.wall('#e8c890', 6, 18, 60, 32);
    p.glass(12, 24, 48, 14, '#ffd98a');
    for (let x = 14; x < 58; x += 8) { R('#f4eee0', x, 28, 6, 8); R(x % 16 ? '#c8504a' : '#3a6aa8', x, 28, 6, 2); }
    R('#3a6aa8', 2, 10, 68, 9); R('#f4eee0', 10, 13, 52, 3);
  });

  // East Berlin's prefabricated housing blocks.
  T('c26_e_block', 144, 108, p => {
    const { R, A } = p;
    p.cast(8, 103, 128, 5);
    p.block('#9a9a96', 8, 10, 128, 92); p.grain('#9a9a96', 9, 11, 126, 90, 0.08, 6);
    for (let x = 8; x < 136; x += 16) R('#7a7a78', x, 10, 1, 92);
    for (let y = 10; y < 100; y += 14) R('#7a7a78', 8, y, 128, 1);
    for (let y = 14; y < 92; y += 14) for (let x = 12; x < 132; x += 16) { R('#3a4048', x, y, 8, 8); R('#6a7a88', x, y, 3, 3); if (hash(x, y, 8) < 0.12) R('#ffe6a8', x + 1, y + 1, 6, 6); }
    R('#6a6a6c', 6, 6, 132, 5); A('#1a0c2a', 0.3, 8, 11, 128, 3);
    p.door(64, 86, 16, 16, '#5a5a62');
    // a crack and a water stain
    p.L('#5a5a58', 30, 40, 36, 58); A('#5a5a58', 0.3, 104, 20, 10, 40);
  });

  // A state factory: heavy industry came first in the plans.
  T('c26_e_factory', 112, 100, p => {
    const { R, E } = p;
    p.cast(8, 95, 96, 5);
    for (const [x, h] of [[18, 60], [86, 74]]) { p.bricks('#7a6a62', x, 90 - h, 10, h - 40); R('#3a3434', x - 1, 88 - h, 12, 3); E('#6a6870', x + 10, 84 - h, 9, 5, 0.6); }
    p.bricks('#8a7a70', 8, 44, 96, 50);
    for (let x = 8; x < 100; x += 24) { for (let j = 0; j < 16; j++) R(sh('#6a6e74', 0.4 - j / 12), x, 30 + j, 10 + j * 0.9, 1); R('#8ab0c0', x + 1, 32, 3, 13); }
    for (let x = 16; x < 96; x += 20) if (x < 44 || x > 64) p.window(x, 56, 12, 14, hash(x, 3) < 0.4);
    p.door(46, 62, 20, 32, '#4a4a52'); R(RED, 44, 54, 24, 5); R(GOLDC, 52, 55, 8, 3);
  });

  // A state shop with almost nothing in the window.
  T('c26_e_shop', 80, 58, p => {
    const { R } = p;
    p.cast(4, 54, 72, 4);
    p.block('#a8a49a', 4, 14, 72, 40);
    p.glass(10, 22, 36, 22, '#8a9aa8');
    R('#6a5a48', 14, 36, 6, 6); R('#c8b8a0', 30, 38, 5, 4);   // two lonely things on the shelf
    p.door(54, 24, 14, 30, '#5a5a62');
    R('#7a7a78', 2, 8, 76, 7); R('#e8e4dc', 10, 10, 30, 3);
  });

  // A party banner on a frame.
  T('c26_e_banner', 44, 40, p => {
    const { R } = p;
    R('#4a4a4c', 4, 8, 2, 32); R('#4a4a4c', 38, 8, 2, 32);
    R(RED, 2, 4, 40, 18); R(sh(RED, 0.6), 2, 4, 40, 2); R(sh(RED, -0.8), 2, 20, 40, 2);
    R(GOLDC, 8, 9, 28, 2); R('#f4eee0', 8, 14, 20, 1); R(GOLDC, 34, 11, 4, 4);
  });

  T('c26_e_crack', 40, 16, ({ L, A }) => { L('#5a5a58', 2, 8, 14, 4); L('#5a5a58', 14, 4, 26, 10); L('#5a5a58', 26, 10, 38, 6); A('#3a3a38', 0.3, 8, 8, 22, 4); }, true);
}

// ---------------------------------------------------------------- Moscow in the Khrushchev years

function paintMoscow(scene) {
  const T = (k, w, h, f, n) => tex(scene, k, w, h, f, n);
  const snowcap = (p, x, y, w) => { p.R('#f4f8fc', x, y, w, 2); p.R('#d8e0ea', x, y + 2, w, 1); };

  // A Kremlin tower spire with a red star.
  T('c26_spire', 24, 60, p => {
    const { R } = p;
    for (let j = 0; j < 34; j++) R(sh('#5a7a5a', 0.6 - j / 24), 12 - j * 0.24, 14 + j, j * 0.48 + 2, 1);
    R(RED, 10, 4, 5, 5); R(RED, 12, 2, 1, 9); R(RED, 8, 6, 9, 1); R('#ff8a7a', 11, 5, 1, 1);
    p.bricks('#a8463a', 4, 48, 16, 12); snowcap(p, 4, 46, 16);
  }, true);

  // A many-domed church in the old heart of the city.
  T('c26_dome', 112, 124, p => {
    const { R } = p;
    p.cast(8, 119, 96, 5);
    p.wall('#c8a890', 14, 60, 84, 58);
    for (const [x, r, c] of [[30, 13, '#2a7a5a'], [82, 13, '#c8a83a'], [56, 20, '#c8504a']]) {
      p.wall('#d8c0a8', x - r + 3, 60 - r * 1.4, (r - 3) * 2, r * 1.4 + 2);
      p.dome(c, x, 60 - r * 1.4, r);
      for (let j = 0; j < r; j += 3) R(sh(c, -0.8), x - r + j, 60 - r * 1.4 - j * 0.6, 1, j * 1.2);
      snowcap(p, x - r / 2, 60 - r * 2.3, r);
    }
    for (let x = 22; x < 92; x += 16) { p.E('#3a2a28', x + 4, 74, 4, 4); R('#3a2a28', x, 74, 8, 14); }
    p.door(48, 90, 16, 28, '#4a2a22'); p.steps('#c8c4ba', 44, 117, 24);
    snowcap(p, 12, 58, 88);
  });

  // A rocket ready to launch: the Soviet Union put Sputnik into space first.
  T('c26_rocket', 64, 150, p => {
    const { R, E, A } = p;
    p.cast(4, 146, 56, 4);
    // the gantry
    for (const x of [6, 52]) { R('#6a6a70', x, 20, 3, 128); for (let y = 24; y < 146; y += 10) p.L('#8a8a90', x, y, x === 6 ? 20 : 38, y + 8); }
    // the body
    R('#e8ecf0', 24, 24, 16, 108); R('#ffffff', 24, 24, 4, 108); R('#a8b0b8', 36, 24, 4, 108);
    for (let j = 0; j < 18; j++) R(sh('#e8ecf0', 0.5 - j / 14), 32 - j * 0.45, 6 + j, j * 0.9 + 1, 1);
    R(RED, 24, 60, 16, 4); R(RED, 24, 100, 16, 4);
    for (const dx of [-1, 1]) for (let j = 0; j < 26; j++) R('#c8ccd4', dx < 0 ? 24 - j * 0.45 - 5 : 40 + j * 0.45, 112 + j, 5, 1);
    R('#4a4a52', 26, 132, 12, 6); E('#ff9a3a', 32, 142, 5, 4, 0.5); A('#e8eef4', 0.5, 14, 138, 36, 8);
  });

  // A big painted poster about the space race.
  T('c26_poster', 76, 62, p => {
    const { R, E } = p;
    R('#4a4a4c', 8, 30, 3, 32); R('#4a4a4c', 64, 30, 3, 32);
    p.block('#1e2a5a', 2, 2, 72, 40);
    for (let i = 0; i < 18; i++) R('#f4f4f0', 4 + hash(i, 1) * 68, 4 + hash(i, 2) * 36, 1, 1);
    E('#c8ccd4', 50, 18, 6, 6); R('#c8ccd4', 42, 12, 1, 14); R('#c8ccd4', 58, 12, 1, 14); R('#c8ccd4', 50, 8, 1, 4);
    p.L('#f4d84a', 8, 36, 44, 22, 2); R(RED, 4, 30, 18, 8); R(GOLDC, 6, 32, 6, 4);
    snowcap(p, 2, 0, 72);
  });

  // A low red granite tomb on the square.
  T('c26_mausoleum', 80, 46, p => {
    const { R } = p;
    p.cast(4, 42, 72, 4);
    p.block('#6a3a34', 4, 26, 72, 16); p.block('#7a4038', 14, 16, 52, 12); p.block('#5a3430', 26, 8, 28, 10);
    R('#2a1a1a', 34, 30, 12, 12); R(INK, 30, 22, 20, 2);
    snowcap(p, 4, 24, 72); snowcap(p, 14, 14, 52); snowcap(p, 26, 6, 28);
  });

  // A birch tree in winter.
  T('c26_birch', 24, 52, p => {
    const { R, E } = p;
    E('#1a0c2a', 14, 50, 8, 2, 0.3);
    R('#e8e4dc', 10, 14, 4, 38); for (let y = 16; y < 50; y += 5) R('#2a2a2a', 10 + (y % 3), y, 2, 1);
    for (const [x, y, dx] of [[11, 18, -7], [13, 22, 8], [11, 28, -6], [13, 12, 5]]) p.L('#6a5a4a', x, y, x + dx, y - 9);
    E('#d8dee6', 12, 10, 8, 6, 0.8); E('#f4f8fc', 10, 8, 5, 3, 0.9);
  });

  T('c26_snow', 36, 14, ({ E }) => { E('#f4f8fc', 18, 8, 17, 6); E('#ffffff', 14, 6, 9, 3); E('#c8d4e0', 22, 11, 10, 2); }, true);
}

// ---------------------------------------------------------------- quest things

function paintQuest(scene) {
  const T = (k, w, h, f, n) => tex(scene, k, w, h, f, n);
  T('c26_goal', 13, 11, ({ R }) => {
    R('#ffd75e', 0, 4, 7, 3);
    for (let c = 6; c <= 12; c++) { const h = 12 - c; R('#ffd75e', c, 5 - h, 1, 2 * h + 1); }
    R('#fff2b0', 1, 5, 9, 1);
  });
  // the crane lever on the bank
  T('c26_lever', 30, 40, p => {
    const { R, E } = p;
    E('#1a0c2a', 16, 38, 13, 2, 0.3);
    p.block('#5a5a62', 4, 22, 22, 16); R('#e8b84a', 6, 24, 18, 2);
    p.L('#3a3a42', 15, 24, 22, 6, 2); E('#c8262c', 22, 5, 3, 3); E('#ff8a7a', 21, 4, 1, 1);
    p.L('#6a6a72', 4, 22, 0, 0); p.L('#6a6a72', 26, 22, 28, 0); R('#6a6a72', 0, 0, 29, 2);
  });
  // the gap in the bridge, with bolts
  T('c26_gap', 28, 26, p => { const { R, E } = p; E('#1a0c2a', 14, 24, 12, 2, 0.3); p.block('#6a6258', 2, 10, 24, 14); for (const x of [6, 13, 20]) { E('#c8c4b8', x, 15, 2, 2); R('#3a3a42', x, 15, 1, 1); } R('#e8b84a', 2, 8, 24, 2); });
  // the airfield radio set
  T('c26_radio', 34, 48, p => { const { R, E } = p; E('#1a0c2a', 17, 46, 14, 2, 0.3); p.block('#5a6a52', 4, 22, 26, 24); for (const x of [8, 16, 24]) E('#e8e4d8', x, 30, 2.5, 2.5); R('#ffd75e', 8, 38, 18, 3); R('#3a3a42', 18, 2, 2, 20); R('#8a8a92', 10, 4, 18, 1); R('#8a8a92', 12, 8, 14, 1); E('#ff5d3a', 19, 2, 2, 2); });
  // the unloading spot on the apron
  T('c26_apron', 30, 34, p => { const { R, E } = p; E('#1a0c2a', 15, 32, 13, 2, 0.3); p.block('#7a5a3a', 4, 18, 22, 14); p.block('#8a6a44', 8, 8, 14, 10); R('#e8dcc0', 11, 11, 8, 4); for (let x = 2; x < 28; x += 6) R(x % 12 ? '#f4d84a' : INK, x, 32, 6, 2); });
  // the shop signs the queue goes to
  [['c26_shopsign', '#c8b8a0'], ['c26_shopsign2', '#8aa0a8'], ['c26_shopsign3', '#a8a08a']].forEach(([k, c]) => T(k, 32, 36, p => {
    const { R } = p; R('#4a4a4c', 14, 16, 3, 20); p.block(c, 2, 2, 28, 15); R(INK, 6, 6, 20, 2); R(sh(c, -1), 6, 10, 14, 2);
  }));
  // a bridge span over the river, a hanging beam, the food train, the plane
  T('c26_span', 34, 24, p => { const { R } = p; p.block('#5a5a62', 0, 6, 34, 10); for (let x = 2; x < 32; x += 6) p.L('#7a7a82', x, 6, x + 6, 15); R('#3a2a20', 0, 2, 34, 4); for (const j of [2, 4]) R('#b8bcc4', 0, j, 34, 1); p.A('#101820', 0.4, 0, 16, 34, 6); });
  T('c26_beam', 34, 8, p => { p.block('#6a6a72', 0, 2, 34, 6); for (let x = 3; x < 32; x += 6) p.L('#8a8a92', x, 2, x + 4, 7); p.R('#3a3a42', 16, 0, 2, 2); });
  T('c26_train', 30, 40, p => { const { R, E } = p; p.block('#3a3a42', 4, 6, 22, 30); R('#22202e', 7, 10, 16, 8); R('#c8262c', 4, 28, 22, 2); E('#8a8890', 15, 2, 6, 3, 0.6); R('#e8e4d8', 8, 34, 14, 4); });
  // A twin-engine cargo plane seen from above, nose to the right, with its
  // shadow cast down and to the right on the apron.
  T('c26_plane', 96, 64, p => {
    const { R, E, c } = p;
    const shape = (col, dx, dy) => {
      E(col, 44 + dx, 28 + dy, 37, 5.5);                 // fuselage
      E(col, 79 + dx, 28 + dy, 5, 4.5);                  // round nose
      R(col, 38 + dx, 3 + dy, 12, 50);                   // wing
      E(col, 44 + dx, 3 + dy, 6, 2.5); E(col, 44 + dx, 53 + dy, 6, 2.5);   // wing tips
      R(col, 7 + dx, 16 + dy, 8, 24);                    // tail plane
      R(col, 50 + dx, 12 + dy, 10, 6); R(col, 50 + dx, 38 + dy, 10, 6);   // engines
    };
    // the shadow on the ground: the same shape, then made see-through in one go
    shape('#1a0c2a', 5, 7);
    const img = c.getImageData(0, 0, 96, 64);
    for (let i = 3; i < img.data.length; i += 4) if (img.data[i]) img.data[i] = 104;
    c.putImageData(img, 0, 0);
    shape('#a8aeb8', 0, 0);
    // light from the top left: bright upper edges, dark lower edges
    E('#d6dbe2', 42, 26, 34, 2.6); R('#e8ecf0', 12, 24, 64, 1);
    R('#7c828c', 10, 32, 66, 1); R('#6a707a', 18, 33, 54, 1);
    R('#c8ced6', 38, 3, 12, 2); R('#e2e6ea', 39, 3, 10, 1); R('#868c96', 38, 51, 12, 2);
    R('#8e949e', 48, 5, 2, 46);                          // trailing shade of the wing
    R('#c4cad2', 7, 16, 8, 1); R('#868c96', 7, 39, 8, 1); R('#2a3a5a', 9, 18, 4, 20);
    // engines and spinning propellers
    for (const y of [12, 38]) {
      R('#6a707a', 50, y, 10, 6); R('#8e949e', 50, y, 10, 2); R('#2a2a32', 59, y + 1, 2, 4);
      p.A('#e8ecf0', 0.55, 61, y - 4, 1, 14); p.A('#e8ecf0', 0.3, 62, y - 3, 1, 12);
    }
    // cockpit glass, windows, and a blue band with a white star
    R('#2a3a52', 76, 25, 4, 6); R('#8ab4d8', 77, 26, 2, 2);
    for (let i = 0; i < 7; i++) R('#3a4a5e', 66 - i * 6, 26, 2, 1);
    R('#2a4a8a', 30, 23, 4, 10); R('#f4f4f0', 31, 27, 2, 2);
    E('#2a4a8a', 44, 11, 3, 3); R('#f4f4f0', 43, 10, 2, 2); E('#2a4a8a', 44, 45, 3, 3); R('#f4f4f0', 43, 44, 2, 2);
  });
  T('c26_crate', 14, 12, p => { p.block('#8a6a44', 0, 0, 14, 12); p.R('#e8dcc0', 4, 4, 6, 4); p.L('#6a4a2a', 0, 0, 13, 11); });
  T('c26_coal', 14, 12, p => { p.block('#7a7a62', 0, 2, 14, 10); p.E('#22201e', 7, 3, 6, 3); p.R('#e8dcc0', 4, 6, 6, 3); });
  T('c26_mark', 10, 14, ({ R }) => { R('#ffd75e', 3, 0, 4, 9); R('#ffd75e', 3, 11, 4, 3); R('#fff2b0', 4, 1, 1, 7); });
}

// ---------------------------------------------------------------- the boss and its bullets

function paintBoss(scene) {
  const T = (k, w, h, f, n) => tex(scene, k, w, h, f, n);
  T('c26_b_brick', 10, 8, p => { p.block('#9a9892', 0, 0, 10, 8); p.R('#6a6a68', 0, 4, 10, 1); });
  T('c26_b_wire', 11, 11, p => { p.E('#6a6a7a', 5.5, 5.5, 3, 3); p.L('#c8c8d8', 0, 0, 10, 10); p.L('#c8c8d8', 0, 10, 10, 0); p.R('#22202e', 5, 5, 1, 1); });
  T('c26_b_bolt', 8, 8, p => { p.E('#fff4c8', 4, 4, 3.5, 3.5); p.E('#ffffff', 3.5, 3.5, 1.5, 1.5); });
  T('c26_b_star', 11, 11, p => { const { R } = p; R(RED, 4, 0, 3, 11); R(RED, 0, 4, 11, 3); R(RED, 2, 2, 7, 7); R('#ff8a7a', 4, 3, 2, 2); });

  // The Iron Warden: a walking stretch of the Wall, searchlight for an eye.
  T('c26_warden', 68, 66, p => {
    const { R, E, A, L } = p;
    E('#1a0c2a', 34, 62, 30, 4, 0.35);
    p.block('#9a9892', 10, 14, 48, 40); for (let x = 10; x < 58; x += 8) R('#7a7a76', x, 14, 1, 40);
    R('#cfcdc6', 8, 10, 52, 5); R('#8a8882', 8, 14, 52, 1);
    for (let x = 10; x < 58; x += 6) { L('#c8ccd4', x, 4, x + 6, 10); R('#e8ecf4', x + 3, 6, 1, 2); }
    R('#22262e', 20, 22, 28, 10); E('#fff4c8', 34, 27, 6, 4); E('#ffffff', 33, 26, 2, 2); A('#fff4c8', 0.25, 22, 31, 24, 24);
    R(RED, 28, 38, 12, 4); R(GOLDC, 32, 39, 4, 2);
    for (const x of [14, 46]) { p.block('#6a6a6c', x, 52, 8, 12); R('#3a3a3c', x - 1, 62, 10, 3); }
    for (const [x, dx] of [[10, -9], [58, 9]]) { p.block('#8a8882', x + (dx < 0 ? -8 : 0), 22, 8, 18); R('#e8ecf4', x + dx, 40, 2, 4); }
  });
}


// ---------------------------------------------------------------- trees, fires, light and things overhead

function paintDepth(scene) {
  const T = (k, w, h, f, n) => tex(scene, k, w, h, f, n);

  // A plane tree: layered crown, lit from the top left, a dark underside.
  T('c26_tree', 56, 72, p => {
    const { R, E, A } = p;
    R('#5a4a3a', 25, 40, 6, 32); R('#8a7a62', 25, 40, 2, 32); R('#3a2e26', 30, 40, 1, 32);
    for (let y = 44; y < 70; y += 5) R('#a8987a', 26, y, 2, 2);
    p.L('#5a4a3a', 27, 46, 16, 34, 2); p.L('#5a4a3a', 29, 44, 40, 32, 2);
    const blobs = [[28, 30, 22, 14], [16, 26, 12, 10], [40, 26, 12, 10], [22, 16, 12, 10], [36, 15, 11, 9], [28, 10, 10, 8]];
    blobs.forEach(([x, y, rx, ry]) => E('#3a5a2e', x + 2, y + 3, rx, ry));
    blobs.forEach(([x, y, rx, ry]) => E('#4e7a3a', x, y, rx, ry));
    blobs.forEach(([x, y, rx, ry]) => E('#6a9a4a', x - rx * 0.3, y - ry * 0.35, rx * 0.6, ry * 0.5));
    blobs.forEach(([x, y, rx, ry], i) => E('#9ac86a', x - rx * 0.45, y - ry * 0.55, rx * 0.25, ry * 0.22, 0.8));
    for (let i = 0; i < 70; i++) { const x = 6 + hash(i, 1) * 44, y = 4 + hash(i, 2) * 38; if (hash(i, 3) < 0.5) R('#2e4a26', x, y, 2, 1); else R('#8ab85a', x, y, 1, 1); }
    A('#1a2a14', 0.35, 8, 38, 40, 4);
  });

  // A burnt tree, bare and black.
  T('c26_stump', 32, 52, p => {
    const { R } = p;
    R('#2a2220', 13, 14, 6, 38); R('#4a3e38', 13, 14, 2, 38);
    p.L('#2a2220', 15, 24, 5, 10, 2); p.L('#2a2220', 17, 20, 27, 8, 2); p.L('#2a2220', 7, 13, 3, 6); p.L('#2a2220', 25, 10, 29, 4);
    R('#2a2220', 12, 10, 8, 5); R('#5a4a40', 13, 10, 2, 2);
    p.rubble(4, 44, 24, 8, '#6a6058', 9);
  });

  // An oil drum with a fire in it, where the camp keeps warm.
  T('c26_fire', 20, 34, p => {
    const { R, E } = p;
    p.block('#4a4440', 3, 18, 14, 15); for (const y of [21, 28]) R('#6a6460', 3, y, 14, 1); R('#2a2422', 15, 18, 2, 15);
    E('#8a3a1a', 10, 18, 7, 2);
    E('#e8501a', 10, 13, 6, 7); E('#ff9a3a', 9, 12, 4, 6); E('#ffe08a', 9, 13, 2, 4); E('#ff9a3a', 13, 7, 2, 3); E('#ffe08a', 7, 8, 1.5, 2);
  }, true);

  // soft lights, drawn with ADD so they brighten what lies under them
  const light = (key, col, size, k = 1) => T(key, size, size, ({ E }) => {
    for (let r = size / 2 - 1, n = r / 2; r > 1; r -= 2) E(col, size / 2, size / 2, r, r, 1.1 / n * (1 - r / (size / 2)) * k);   // thin at the rim, so no edge shows
    E(col, size / 2, size / 2, size / 14, size / 14, 0.12 * k);
  }, true);
  light('c26_light_warm', '#ffc070', 112);
  light('c26_light_fire', '#ff8a3a', 128, 1.3);
  light('c26_light_cold', '#8ab8ff', 112);
  light('c26_light_dot', '#fff0b0', 24, 2.5);
  T('c26_pool', 72, 28, ({ E }) => { for (let r = 34; r > 2; r -= 3) E('#ffd890', 36, 14, r, r * 0.38, 0.06); }, true);
  // a searchlight's cone, apex at the top
  T('c26_beamlight', 64, 200, ({ R, A }) => {
    for (let y = 0; y < 200; y++) { const half = 2 + y * 0.15; for (let x = -half; x < half; x++) A('#f4f0d0', 0.22 * (1 - Math.abs(x) / half) * (1 - y / 230), 32 + x, y, 1, 1); }
  }, true);

  // things overhead, nearer than the player: they cross in front
  T('c26_fg_girder', 140, 64, p => {
    const { R, L } = p;
    for (let i = 0; i < 4; i++) L('#1a1418', 0, 8 + i, 130, 40 + i);
    for (let x = 10; x < 120; x += 14) { L('#2a2226', x, 10 + x * 0.25, x + 10, 20 + x * 0.25); }
    L('#4a4044', 0, 7, 130, 39); R('#1a1418', 126, 36, 10, 6);
    L('#1a1418', 60, 24, 64, 64); L('#1a1418', 61, 24, 65, 64);
  }, true);
  T('c26_fg_wires', 320, 40, ({ R }) => {
    for (const [y0, sag] of [[6, 14], [10, 16], [14, 13]]) for (let x = 0; x < 320; x++) R('#141018', x, y0 + Math.round(sag * Math.sin(Math.PI * x / 320)), 1, 1);
    for (const x of [0, 316]) { R('#2a2226', x, 0, 4, 40); R('#2a2226', x - 6, 4, 16, 2); }
  }, true);
  T('c26_fg_bunting', 300, 34, ({ R }) => {
    const cols = ['#c8504a', '#f4d84a', '#4a8ac8', '#f4eee0', '#6aa84a'];
    for (let x = 0; x < 300; x++) R('#2a2226', x, 4 + Math.round(10 * Math.sin(Math.PI * x / 300)), 1, 1);
    for (let i = 0; i < 24; i++) { const x = 6 + i * 12, y = 5 + Math.round(10 * Math.sin(Math.PI * x / 300)); for (let j = 0; j < 8; j++) R(cols[i % 5], x + j / 2, y + j, 7 - j, 1); }
  }, true);
  T('c26_fg_banner', 260, 44, ({ R }) => {
    for (let x = 0; x < 260; x++) R('#2a2226', x, 3 + Math.round(6 * Math.sin(Math.PI * x / 260)), 1, 1);
    R('#f4eee0', 70, 9, 120, 20); R('#c8c0ac', 70, 27, 120, 2); R(RED, 80, 13, 100, 4); R(INK, 84, 20, 70, 2); R(INK, 158, 20, 20, 2);
  }, true);
  T('c26_fg_branch', 150, 70, ({ R, E, L }) => {
    L('#3a3230', 0, 6, 120, 30, 3); L('#3a3230', 60, 18, 90, 50, 2); L('#3a3230', 100, 26, 140, 20, 2); L('#3a3230', 30, 12, 40, 40, 1);
    for (const [x, y] of [[20, 8], [70, 18], [110, 26], [88, 44], [134, 21]]) { E('#f4f8fc', x, y - 1, 10, 2.5); E('#ffffff', x - 2, y - 2, 5, 1); }
    E('#e8eef4', 40, 38, 3, 2);
  }, true);
}

// ---------------------------------------------------------------- minigame backdrops

// One dim painted scene per game, the size of the inside of the panel.
const BACKS = {
  bloc: ['#1c2440', '#6a6a8a', 'split'], tariff: ['#2a4a6a', '#c8a870', 'border'], rights: ['#2a1c40', '#a8605a', 'campus'],
  plan: ['#1c1c24', '#6a6a6c', 'factory'], thaw: ['#1c2a44', '#8a8aa8', 'kremlin'], sputnik: ['#06081a', '#2a3a6a', 'space'],
};
function paintBacks(scene) {
  Object.entries(BACKS).forEach(([key, [top, bot, kind]]) => tex(scene, 'c26_bg_' + key, 396, 218, p => {
    const { R, E, A } = p, a = rgb(top), b = rgb(bot);
    for (let y = 0; y < 218; y += 4) { const t = y / 218; R(hexOf(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t), 0, y, 396, 4); }
    const far = '#2a2c3c', near = '#16141e';
    if (kind === 'space') {
      for (let i = 0; i < 120; i++) A('#ffffff', 0.3 + hash(i, 3) * 0.6, hash(i, 1) * 396, hash(i, 2) * 160, 1, 1);
      E('#3a6aa8', 198, 300, 260, 130); E('#7ab0e8', 198, 300, 258, 128, 0.25); A('#e8f4ff', 0.25, 0, 168, 396, 2);
      E('#c8ccd4', 320, 50, 5, 5); for (const [dx, dy] of [[-12, -6], [-12, 6], [10, -8], [10, 8]]) p.L('#c8ccd4', 320, 50, 320 + dx, 50 + dy);
    } else {
      E('#ffe0a0', 330, 44, 16, 16, kind === 'kremlin' ? 0.25 : 0.5); E('#ffe0a0', 330, 44, 26, 26, 0.15);
      for (let x = 0; x < 396; x += 2) R(far, x, 150 + Math.round(9 * Math.sin(x / 37) + 5 * Math.sin(x / 13)), 2, 68);
      if (kind === 'split' || kind === 'factory' || kind === 'campus') for (let i = 0; i < 11; i++) {
        const x = i * 38 - 6, h = 26 + hash(i, 3) * 34;
        R(near, x, 176 - h, 30, h);
        if (kind === 'factory' && i % 3 === 1) { R(near, x + 12, 176 - h - 46, 7, 46); E('#6a6870', x + 22, 176 - h - 50, 12, 6, 0.4); }
        for (let y = 182 - h; y < 168; y += 12) A('#ffd58a', kind === 'factory' ? 0.25 : 0.55, x + 7 + (i % 2) * 9, y, 4, 5);
      }
      if (kind === 'split') { R('#8a8a8a', 194, 110, 8, 70); for (let y = 110; y < 180; y += 8) R('#5a5a5a', 194, y, 8, 1); A('#1a1a2a', 0.35, 202, 0, 194, 218); }
      if (kind === 'border') { R(near, 0, 168, 396, 8); for (let x = 150; x < 250; x += 14) R(x % 28 ? '#f4f4f0' : '#c8262c', x, 150, 14, 4); R(near, 140, 128, 20, 48); R(near, 240, 140, 4, 36); }
      if (kind === 'campus') { for (let x = 150; x < 246; x += 14) R(near, x, 120, 6, 56); for (let j = 0; j < 24; j++) R(near, 140 + j * 2, 120 - j, 116 - j * 4, 1); }
      if (kind === 'kremlin') { R(near, 0, 150, 396, 26); for (let x = 0; x < 396; x += 10) R(near, x + 2, 144, 6, 6); for (const [x, r] of [[80, 18], [120, 12], [300, 22]]) { p.dome(near, x, 140, r); R(near, x - r, 140, r * 2, 12); } for (const x of [40, 220, 360]) { R(near, x, 100, 10, 50); for (let j = 0; j < 30; j++) R(near, x + 5 - j / 6, 70 + j, j / 3, 1); R('#c8262c', x + 3, 64, 4, 4); } }
      R(near, 0, 176, 396, 42);
    }
    A('#08060e', 0.5, 0, 0, 396, 218);
  }, true));
}

// ---------------------------------------------------------------- people

// a soft hat with a band, the 1940s and 1950s town hat
const brim = (col, band) => (P, E, o, back, k) => { E(col, 11.5, 6, 5.4, 4, false, 9); P(col, 5, 8, 14, 2); P(sh(col, 0.8), 5, 8, 14, 1, true); if (band) P(band, 7, 6, 10, 1, true); k.locks(); };
// an officer's peaked cap with a coloured band and a dark visor
const peak = (col, band) => (P, E, o, back, k) => { E(col, 11.5, 5.5, 6.2, 3.2, false, 9); P(band, 6, 7, 12, 2, true); if (!back) P('#1a1a22', 7, 9, 10, 1, true); k.locks(); };
// a fur cap with ear flaps for the Russian winter
const ushanka = (col) => (P, E, o, back, k) => { E(col, 11.5, 5.8, 6.4, 4.4, false, 9); P(sh(col, 0.8), 6, 3, 11, 2, true); P(col, 4, 8, 3, 7); P(col, 17, 8, 3, 7); P(sh(col, -0.8), 4, 13, 3, 1, true); P(sh(col, -0.8), 17, 13, 3, 1, true); };
// a flat beret
const beret = (col) => (P, E, o, back, k) => { E(col, 11.5, 6, 6.2, 2.6, false, 9); P(col, 15, 3, 2, 2); k.locks(); };
// a pilot's leather cap with goggles
const flyer = (P, E, o, back, k) => { E('#6a4a32', 11.5, 7, 6, 4.6, false, 9); P('#6a4a32', 5, 9, 2, 6); P('#6a4a32', 17, 9, 2, 6); if (!back) { P('#8ab0c8', 8, 6, 3, 2, true); P('#8ab0c8', 13, 6, 3, 2, true); P('#3a3a42', 11, 6, 2, 1, true); } };

export const CAST = {
  c26_catcher: { skin: 'fair', tunic: '#3a3a4a', legs: '#2a2a34', hat: 'helmet', hatCol: '#a83a2a', collar: '#d8b058', sash: '#d8b058', boots: INK },
  // 1945, the ruined city
  c26_officer: { skin: 'fair', tunic: '#6a6a48', legs: '#5a5a3a', hat: peak('#6a6a48', '#8a4a3a'), moustache: '#5a3a22', item: 'scroll', boots: INK },
  c26_refugee: { skin: 'fair', robe: '#6a5a4a', top: '#7a6a5a', hat: 'scarf', hatCol: '#8a7a68', item: 'staff' },
  c26_refugee2: { skin: 'pale', tunic: '#5a5a62', legs: '#4a4442', hat: 'cap', hatCol: '#4a4442', beard: '#6a5a4a', item: 'staff' },
  c26_mother: { skin: 'fair', robe: '#7a5a5a', hat: 'scarf', hatCol: '#a8907a', sash: '#5a4a3a' },
  c26_railman: { skin: 'tan', tunic: '#3a4458', legs: '#2a2a3a', hat: 'cap', hatCol: '#2a2a3a', moustache: '#2a1c18', item: 'hammer' },
  c26_sailor: { skin: 'fair', tunic: '#2a3a5a', legs: '#2a3a5a', hat: beret('#2a3a5a'), collar: W_, item: 'staff' },
  c26_boy: { skin: 'pale', tunic: '#6a5a48', legs: '#4a4458', hat: 'cap', hatCol: '#5a4a3a' },
  // 1948, Berlin
  c26_pilot: { skin: 'fair', tunic: '#6a5038', legs: '#4a4a52', hat: flyer, collar: '#c8b090', item: 'scroll' },
  c26_diplomat: { skin: 'pale', tunic: '#2a2a3a', legs: '#2a2a3a', hat: brim('#2a2a34', '#5a5a6a'), collar: '#ffffff', item: 'book' },
  c26_marshall: { skin: 'pale', tunic: '#5a6a5a', legs: '#5a6a5a', hat: peak('#5a6a5a', '#8a7a4a'), collar: '#ffffff', item: 'scroll' },
  c26_banker: { skin: 'fair', tunic: '#3a3a44', legs: '#3a3a44', hat: brim('#3a3a44', INK), collar: '#ffffff', item: 'book' },
  c26_mapper: { skin: 'tan', tunic: '#5a5a48', legs: '#4a4438', hat: 'cap', hatCol: '#5a5a48', item: 'scroll' },
  c26_girl: { skin: 'fair', robe: '#a85a5a', hat: 'band', hatCol: W_, hair: '#c89a5a', collar: W_ },
  c26_soviet: { skin: 'pale', tunic: '#6a6a4a', legs: '#5a5a3a', hat: peak('#6a6a4a', RED), item: 'musket', boots: INK },
  c26_berliner: { skin: 'fair', tunic: '#5a4a42', legs: '#3a3a44', hat: brim('#4a4048'), item: 'tray' },
  c26_berliner2: { skin: 'pale', robe: '#5a6a7a', hat: 'scarf', hatCol: '#8a5a5a' },
  // the 1950s boom
  c26_mayor: { skin: 'fair', tunic: '#3a3a4a', legs: '#3a3a4a', hat: 'bald', moustache: '#8a8a8a', collar: '#ffffff', sash: GOLDC, item: 'scroll' },
  c26_nurse: { skin: 'tan', robe: '#e8eef4', top: W_, hat: 'hood', hatCol: '#ffffff', collar: '#c8262c' },
  c26_planner: { skin: 'pale', tunic: '#5a6a7a', legs: '#3a3a44', hat: 'default', hair: '#4a3a2a', collar: '#ffffff', item: 'scroll' },
  c26_parent: { skin: 'fair', robe: '#5aa0a0', hat: 'longhair', hair: '#7a4a2a', collar: W_, sash: '#e8a8a0' },
  c26_customs: { skin: 'fair', tunic: '#2a3a5a', legs: '#2a3a5a', hat: peak('#2a3a5a', GOLDC), item: 'book' },
  c26_veteran: { skin: 'fair', tunic: '#5a5a48', legs: '#3a3a44', hat: beret('#3a3a3a'), moustache: '#c8c8c8', item: 'staff' },
  c26_suez: { skin: 'tan', tunic: '#a8946a', legs: '#8a7a58', hat: beret('#7a2a3a'), item: 'musket', boots: INK },
  c26_guest: { skin: 'tan', tunic: '#4a6a8a', legs: '#3a3a44', hat: 'cap', hatCol: '#3a3a44', moustache: '#1a1414', item: 'hammer' },
  c26_kid: { skin: 'fair', tunic: '#c8504a', legs: '#3a4a7a', hat: 'default', hair: '#d8b060' },
  c26_shopper: { skin: 'fair', robe: '#e8a8a0', hat: 'longhair', hair: '#3a2a22', item: 'tray' },
  c26_shopper2: { skin: 'pale', tunic: '#6a8aa8', legs: '#4a4a52', hat: brim('#8a7a5a', '#4a3a2a') },
  c26_cafeowner: { skin: 'fair', tunic: '#f4eee0', legs: '#3a3a44', hat: 'bald', moustache: '#2a1c18', sash: '#c8504a', item: 'tray' },
  // the 1960s
  c26_leader: { skin: 'fair', tunic: '#5a4a3a', legs: '#3a4a6a', hat: 'default', hair: '#c87a3a', beard: '#c87a3a', item: 'scroll' },
  c26_marcher: { skin: 'tan', tunic: '#6a6a4a', legs: '#3a4a6a', hat: 'longhair', hair: '#2a1c18', item: 'staff' },
  c26_marcher2: { skin: 'fair', tunic: '#a8503a', legs: '#3a4a6a', hat: 'default', hair: '#3a2a22', item: 'staff' },
  c26_student: { skin: 'pale', tunic: '#2a2a32', legs: '#3a4a6a', hat: 'default', hair: '#1a1414', collar: '#ffffff', item: 'book' },
  c26_feminist: { skin: 'fair', robe: '#8a5aa8', hat: 'longhair', hair: '#8a4a2a', collar: W_, item: 'book' },
  c26_antiwar: { skin: 'tan', tunic: '#7a8a5a', legs: '#3a4a6a', hat: 'band', hatCol: '#f4d84a', hair: '#5a3a22', item: 'staff' },
  c26_books: { skin: 'fair', tunic: '#6a3a3a', legs: '#3a3a44', hat: 'default', hair: '#8a8a8a', collar: '#ffffff', item: 'book' },
  c26_tv: { skin: 'pale', tunic: '#3a5a8a', legs: '#2a2a3a', hat: 'default', hair: '#3a2a22', collar: '#ffffff', item: 'tray' },
  c26_green: { skin: 'fair', tunic: '#4a8a4a', legs: '#5a4a3a', hat: 'longhair', hair: '#d8b060', item: 'scroll' },
  c26_fan: { skin: 'tan', tunic: '#22202e', legs: '#3a4a6a', hat: 'default', hair: '#1a1414', collar: '#c8504a' },
  // 1961, East Berlin
  c26_teacher: { skin: 'pale', robe: '#6a6a6a', hat: 'default', hair: '#5a4a3a', collar: '#ffffff', item: 'book' },
  c26_striker: { skin: 'fair', tunic: '#5a5a62', legs: '#3a3a44', hat: 'cap', hatCol: '#3a3a44', moustache: '#4a3a2a', item: 'hammer' },
  c26_hungarian: { skin: 'fair', tunic: '#5a4a3a', legs: '#3a3a3a', hat: 'cap', hatCol: '#4a4a3a', sash: RED, item: 'scroll' },
  c26_party: { skin: 'pale', tunic: '#3a3a3a', legs: '#3a3a3a', hat: brim('#2a2a2a'), collar: '#ffffff', sash: RED, item: 'book' },
  c26_eplanner: { skin: 'pale', tunic: '#5a5a5a', legs: '#3a3a3a', hat: 'bald', collar: '#ffffff', item: 'scroll' },
  c26_athlete: { skin: 'fair', tunic: '#c8262c', legs: '#f1ece0', hat: 'default', hair: '#d8b060', collar: W_ },
  c26_guard: { skin: 'pale', tunic: '#5a6052', legs: '#4a4e44', hat: 'helmet', item: 'musket', boots: INK },
  c26_westie: { skin: 'fair', tunic: '#4a6a9a', legs: '#3a3a44', hat: 'default', hair: '#c89a5a', collar: '#ffffff' },
  c26_easterner: { skin: 'pale', tunic: '#6a6a66', legs: '#4a4a4a', hat: brim('#4a4a4a'), item: 'tray' },
  // Moscow
  c26_engineer: { skin: 'pale', tunic: '#e8e4dc', legs: '#3a3a44', hat: 'default', hair: '#4a3a2a', collar: '#3a5a8a', item: 'scroll' },
  c26_speech: { skin: 'fair', tunic: '#3a3a3a', legs: '#3a3a3a', hat: 'bald', collar: '#ffffff', sash: RED, item: 'book' },
  c26_writer: { skin: 'pale', tunic: '#4a4a3a', legs: '#3a3a3a', hat: 'default', hair: '#6a5a4a', beard: '#6a5a4a', item: 'book' },
  c26_doctor: { skin: 'fair', robe: '#f1ece0', hat: 'default', hair: '#3a2a22', collar: '#3a5a8a', item: 'book' },
  c26_archivist: { skin: 'pale', tunic: '#5a4a5a', legs: '#3a3a3a', hat: 'default', hair: '#9a9a9a', collar: '#ffffff', item: 'scroll' },
  c26_farmer: { skin: 'tan', tunic: '#6a5a3a', legs: '#4a4438', hat: ushanka('#6a5040'), beard: '#6a5a4a', item: 'staff' },
  c26_sailor2: { skin: 'fair', tunic: '#1e2a4a', legs: '#1e2a4a', hat: peak('#f1ece0', INK), collar: W_, item: 'scroll' },
  c26_painter: { skin: 'fair', tunic: '#8a6a4a', legs: '#3a3a44', hat: beret('#3a3a5a'), item: 'brush' },
  c26_smog: { skin: 'tan', tunic: '#5a5a52', legs: '#3a3a3a', hat: ushanka('#4a4a44'), item: 'hammer' },
  c26_grandma: { skin: 'fair', robe: '#4a3a4a', hat: 'scarf', hatCol: '#c8504a', item: 'book' },
  c26_muscovite: { skin: 'pale', tunic: '#4a3a3a', legs: '#3a3a3a', hat: ushanka('#5a4a3a') },
  c26_muscovite2: { skin: 'fair', robe: '#5a4a5a', hat: 'scarf', hatCol: '#e8dcc0', item: 'tray' },
};
// Walking figures that match the dialogue faces (sex, age, skin, headwear).
Object.assign(CAST, {
  c26_refugee: { ...CAST.c26_refugee, old: true },
  c26_schoolgirl: { ...CAST.c26_kid, tresses: '#d8b060', kid: true },
  c26_smallboy: { ...CAST.c26_kid, kid: true },
  c26_oldstriker: { ...CAST.c26_striker, old: true },
  c26_stateplanner: { ...CAST.c26_eplanner, old: true },
  c26_bankmanager: { ...CAST.c26_banker, old: true },
  c26_roadplanner: { ...CAST.c26_planner, old: true },
  c26_retiredtailor: { ...CAST.c26_westie, old: true },
  c26_quietneighbor: { ...CAST.c26_teacher, old: true, tresses: '#c8c4cc' },
  c26_mapper: { ...CAST.c26_mapper, beard: undefined, moustache: undefined, tresses: '#8a3a22' },
  c26_marcher: { ...CAST.c26_marcher, moustache: '#1a1018' },
  c26_marcher2: { ...CAST.c26_marcher2, skin: 'brown' },
  c26_boy: { ...CAST.c26_boy, kid: true },
  c26_girl: { ...CAST.c26_girl, kid: true },
  c26_diplomat: { ...CAST.c26_diplomat, old: true },
  c26_speech: { ...CAST.c26_speech, old: true },
  c26_grandma: { ...CAST.c26_grandma, old: true },
  c26_shopper2: { ...CAST.c26_shopper2, old: true },
  c26_easterner: { ...CAST.c26_easterner, old: true },
  c26_athlete: { ...CAST.c26_athlete, tresses: '#d8b060' },
  c26_teacher: { ...CAST.c26_teacher, tresses: '#3a2a22' },
  c26_womandoctor: { ...CAST.c26_doctor, tresses: '#2a1c18' }
});

// The East's people are drained toward grey like their streets.
const EAST = /^c26_(soviet|teacher|striker|hungarian|party|eplanner|guard|easterner|smog|muscovite|grandma|farmer)/;

export function paintArt(scene) {
  for (const k in BUILDINGS) facadeTex(scene, k, ...BUILDINGS[k]);   // drawn first, so they stand in for the older pictures below
  paintRuins(scene); paintRuinsMore(scene); paintClutter(scene);
  paintBerlin(scene);
  paintBoom(scene);
  paintProtest(scene);
  paintWall(scene);
  paintMoscow(scene);
  paintQuest(scene);
  paintBoss(scene);
  paintDepth(scene);
  paintBacks(scene);
  const fresh = !scene.textures.exists('c26_officer');
  paintPeople(scene, CAST);
  if (fresh) Object.keys(CAST).filter(k => EAST.test(k)).forEach(k => ['', '_w', '_u', '_uw'].forEach(suf => {
    const t = scene.textures.get(k + suf), src = t.getSourceImage();
    if (!src.getContext) return;
    fade(src.getContext('2d'), src.width, src.height, 0.62);
    if (t.refresh) t.refresh(); else t.source[0].update();
  }));
  // Marchers carry placards on their poles, not lamps: a painted board over the pole's top.
  if (fresh) [['c26_marcher', '#c8262c'], ['c26_marcher2', '#22202e'], ['c26_antiwar', '#3a7a4a']].forEach(([k, ink]) => ['', '_w', '_u', '_uw'].forEach(suf => {
    const t = scene.textures.get(k + suf), src = t && t.getSourceImage && t.getSourceImage();
    if (!src || !src.getContext) return;
    const c = src.getContext('2d'), w = src.width, d = c.getImageData(0, 0, w, src.height).data;
    let top = null;   // the gold knob on top of the pole
    for (let y = 0; y < 10 && !top; y++) for (let x = 14; x < w; x++) {
      const i = (y * w + x) * 4;
      if (d[i + 3] > 200 && d[i] > 190 && d[i + 1] > 110 && d[i + 1] < 200 && d[i + 2] < 110) { top = [x, y]; break; }
    }
    if (!top) return;
    const bx = Math.min(w - 9, top[0] - 3), by = 0;
    const R = (col, x, y, ww, hh) => { c.fillStyle = col; c.fillRect(x, y, ww, hh); };
    R('#07040c', bx, by, 9, 7);            // outline
    R('#f1ece0', bx + 1, by + 1, 7, 5);    // the board
    R('#d8d0c0', bx + 1, by + 5, 7, 1);    // its shaded lower edge
    R(ink, bx + 2, by + 2, 5, 1); R(ink, bx + 2, by + 4, 3, 1);   // painted words
    R('#8a5230', top[0] - 1, by + 7, 1, top[1] + 3 - by - 7 > 0 ? top[1] + 3 - by - 7 : 1);   // the pole under the board
    if (t.refresh) t.refresh(); else t.source[0].update();
  }));
}

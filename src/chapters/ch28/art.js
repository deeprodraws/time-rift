// Chapter 28 art: the buildings, props, people, boss and minigame backdrops of
// the new nations after 1945, painted in code at boot (no image files).
//
// Each place has its own palette and hour of the day:
//   Delhi         red sandstone and whitewash, lawns, gold afternoon light
//   The megacity  tin, rust and concrete at night, neon over the shanties
//   Accra         laterite red, palm green, the gold and red of a new flag
//   Cairo         plaster and limestone at sunset, the Nile, green shutters
//   Tehran        bazaar brick and turquoise tile at night, lit by fires
//   South Africa  dry veld and corrugated iron at dawn, a long queue to vote
// Light comes from the top left. Buildings cast a soft shadow to the lower
// right, have lit and shaded faces, a shadow band under the eaves and some
// texture. Ground and walls are painted in world.js.
import { paintPeople } from '../../core/people.js';
import { tex as paintBuilding } from '../../core/paintkit.js';
import { BUILDINGS } from './buildings.js';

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

function tex(scene, key, w, h, paint, noLine, drain) {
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
  paint(p);
  if (!noLine) outline(c, w, h);
  if (drain) fade(c, w, h, drain);
  t.refresh();
}

// Drain some colour out of a canvas, for the grey years of the Depression.
// Warm light (lamps, fire) keeps a little more.
export function fade(c, w, h, keep = 0.38) {
  const img = c.getImageData(0, 0, w, h), d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i], g = d[i + 1], b = d[i + 2], l = r * 0.3 + g * 0.58 + b * 0.12;
    const k = r > 230 && g > 180 ? 0.85 : keep;
    d[i] = (l + (r - l) * k) * 0.97; d[i + 1] = (l + (g - l) * k) * 0.97; d[i + 2] = l + (b - l) * k + 2;
  }
  c.putImageData(img, 0, 0);
}
export { tex, sh, hash };

// ---------------------------------------------------------------- shared bits

const W_ = '#f1ece0', INK = '#22202e', GOLD = '#e8b84a';
// a window with a lamp behind it or not
function win(p, x, y, w, h, lit, frame = '#3a2a22') {
  p.R(frame, x - 1, y - 1, w + 2, h + 2);
  p.R(lit ? '#ffd98a' : '#2e3a4c', x, y, w, h);
  if (lit) { p.R('#fff2c8', x + 1, y + 1, Math.max(1, w >> 2), h - 2); p.A('#7a4a20', 0.4, x, y + h - 2, w, 2); }
  else p.A('#8aa0c0', 0.35, x, y, 2, h - 1);
}
// an arch, filled with dark or with light
function arch(p, x, y, w, h, col) { p.R(col, x, y + (w >> 1), w, h - (w >> 1)); p.E(col, x + w / 2, y + w / 2, w / 2, w / 2); }
// a tall lamp post, for streets and squares
function lampPost(T) {
  T('c28_lamp', 14, 52, p => {
    p.E('#1a0c2a', 8, 50, 6, 2, 0.3);
    p.R('#2a2a30', 6, 10, 2, 40); p.R('#5a5a62', 6, 10, 1, 40); p.block('#3a3a42', 4, 46, 6, 4);
    p.R('#2a2a30', 3, 5, 8, 2); p.R('#2a2a30', 4, 7, 1, 4); p.R('#2a2a30', 9, 7, 1, 4);
    p.R('#ffd890', 5, 7, 4, 4); p.R('#fff4c8', 6, 8, 2, 2); p.E('#ffcf70', 7, 9, 7, 7, 0.2);
  });
}
// a coconut palm, curved trunk and a crown of fronds
function palm(T, key, lean = 1) {
  T(key, 60, 84, p => {
    p.E('#1a0c2a', 30, 82, 10, 2.5, 0.3);
    let x = 30;
    for (let y = 82; y > 20; y--) { x += lean * 0.18 * Math.max(0, (60 - y) / 60); p.R('#7a5a3a', x - 2, y, 5, 1); p.R('#9a7a50', x - 2, y, 1, 1); if (y % 4 === 0) p.R('#5a3a22', x - 2, y, 5, 1); }
    const cx = x, cy = 20;
    for (const [dx, dy, l] of [[-1, 0.3, 26], [1, 0.25, 26], [-0.7, 0.8, 20], [0.8, 0.75, 22], [0, -0.6, 14], [-0.9, -0.2, 22], [0.9, -0.15, 22]]) {
      for (let i = 0; i < l; i++) {
        const t = i / l, px = cx + dx * i, py = cy + dy * i + t * t * 10;
        p.R(sh('#3a7a2a', 0.3 - t), px, py, 2, 1);
        if (i % 2 === 0) { p.R(sh('#2a6a24', -t * 0.8), px, py + 1, 1, 4 - t * 2); p.R(sh('#4a8a34', 0.4 - t), px + 1, py - 2, 1, 3); }
      }
    }
    for (const [dx, dy] of [[-2, 3], [2, 3], [0, 5]]) p.E('#6a5a28', cx + dx, cy + dy, 2, 2);   // coconuts
    p.E('#5a9a3a', cx - 2, cy - 1, 3, 1.5);
  });
}
// a tree whose leafy crown is built of round clumps, lit on the top left
function crown(p, cx, cy, rx, ry, col, n = 14, seed = 1) {
  for (let i = 0; i < n; i++) {
    const a = hash(i, seed) * 6.3, r = Math.sqrt(hash(i, seed + 1)), x = cx + Math.cos(a) * rx * r * 0.8, y = cy + Math.sin(a) * ry * r * 0.8, s = 4 + hash(i, seed + 2) * 5;
    p.E(sh(col, -0.6), x + 1, y + 2, s, s * 0.8); p.E(col, x, y, s, s * 0.8); p.E(sh(col, 0.7), x - s * 0.35, y - s * 0.35, s * 0.45, s * 0.35);
  }
}

// ---------------------------------------------------------------- India since 1947

const SAND = '#b0604a', SANDL = '#d8b08a', WHITEWASH = '#ece4d4';

function paintDelhi(T) {
  // The round parliament house of New Delhi: a ring of columns on a high base.
  T('c28_parliament', 216, 150, p => {
    p.cast(8, 146, 200, 6);
    // the roof seen from above: a wide ring, a drum in the middle
    p.E(sh(SANDL, -0.9), 108, 76, 99, 22); p.E(sh(SANDL, -0.3), 108, 72, 98, 20); p.E(SANDL, 108, 69, 96, 18); p.E(sh(SANDL, 0.7), 84, 63, 56, 8);
    for (let a = 0; a < 6.3; a += 0.3) p.R(sh(SANDL, -0.6), 108 + Math.cos(a) * 90, 70 + Math.sin(a) * 16, 2, 2);
    p.E('#1a0c2a', 112, 68, 46, 11, 0.3); p.E(sh('#c8a080', -0.7), 108, 66, 42, 10); p.E('#c8a080', 108, 63, 40, 9); p.E(sh('#c8a080', 0.8), 98, 60, 22, 4);
    for (let x = 72; x < 146; x += 6) p.R(sh('#c8a080', -0.8), x, 64 + Math.round(Math.abs(x - 108) / 10), 2, 3);
    p.dome('#d8b898', 108, 60, 13); p.R('#e8b84a', 107, 43, 2, 4);
    // the base and the long front colonnade curving away at the ends
    p.R(SAND, 10, 80, 196, 58); p.grain(SAND, 10, 80, 196, 58, 0.12, 5);
    p.R(sh(SAND, 1), 10, 80, 196, 2); p.A('#1a0c2a', 0.35, 10, 82, 196, 4);
    for (let x = 14; x < 204; x += 9) {
      const edge = Math.abs(x - 108) / 96, top = 86 + edge * edge * 8;
      p.column(SANDL, x, top, 136 - top - 8, 5);
      p.A('#1a0c2a', 0.4 + edge * 0.3, x + 5, top, 3, 136 - top - 8);
    }
    p.R(sh(SAND, -0.5), 10, 128, 196, 10); p.R(sh(SAND, 0.6), 10, 128, 196, 1);
    for (let x = 18; x < 200; x += 20) win(p, x, 100, 6, 10, hash(x, 3) < 0.45, '#5a2a22');
    p.steps('#c8a888', 88, 139, 40); p.R('#3a2a22', 96, 112, 24, 16); arch(p, 98, 108, 20, 20, '#ffd98a'); p.A('#fff2c8', 0.5, 100, 116, 4, 12);
  });

  // An older bungalow with a deep verandah, where a veteran of the struggle lives.
  T('c28_bungalow', 150, 108, p => {
    p.cast(6, 104, 138, 5);
    p.roof('#a8583a', 4, 6, 142, 40, 0.75);
    p.wall(WHITEWASH, 8, 46, 134, 56);
    p.R('#5a3a2a', 8, 46, 134, 4); p.A('#1a0c2a', 0.4, 8, 50, 134, 8);   // the deep shade of the verandah
    for (let x = 12; x < 140; x += 16) p.column('#f4ecdc', x, 50, 46, 4);
    for (let x = 22; x < 134; x += 32) win(p, x, 62, 10, 16, hash(x, 9) < 0.6);
    p.door(68, 70, 16, 26, '#5a3a22'); p.steps('#c8b8a0', 62, 97, 28);
    p.R('#3a7a3a', 4, 98, 142, 4); for (let x = 6; x < 144; x += 5) p.E(x % 10 ? '#c8402c' : '#e8a020', x, 98, 2, 2);   // a flower border
  });

  // A cinema. India's film industry grew into the largest in the world.
  T('c28_cinema', 150, 116, p => {
    p.cast(6, 112, 138, 5);
    p.wall('#d8c8a8', 6, 26, 138, 82); p.R(sh('#d8c8a8', 0.8), 6, 26, 138, 2);
    p.block('#c8a060', 30, 8, 90, 20); for (let x = 34; x < 118; x += 8) p.R(sh('#c8a060', -0.8), x, 10, 2, 16);   // a stepped crown
    // a huge painted film poster: two faces and a sunset, no words
    p.R('#3a2a22', 24, 32, 102, 44); p.R('#e87a3a', 26, 34, 98, 40);
    for (let y = 34; y < 74; y += 2) p.A('#c8304a', (y - 34) / 60, 26, y, 98, 2);
    p.E('#ffd060', 100, 46, 9, 9); p.E('#c98a5e', 52, 54, 12, 14); p.E('#1a1418', 52, 44, 13, 7); p.E('#eca97c', 80, 58, 10, 12); p.E('#1a1418', 80, 48, 12, 8); p.R('#c8262c', 72, 66, 18, 8);
    // the marquee, ringed with bulbs
    p.block('#7a1a2a', 14, 78, 122, 10); for (let x = 16; x < 134; x += 4) { p.R('#fff0a0', x, 79, 2, 2); p.R('#fff0a0', x, 85, 2, 2); }
    p.R('#2a1a1a', 50, 88, 50, 20); p.R('#ffcf80', 52, 90, 46, 18); p.A('#fff4d8', 0.5, 52, 90, 4, 18);
    for (const x of [58, 74, 88]) { p.R('#3a2a3a', x, 98, 4, 10); p.E('#c98a5e', x + 2, 96, 2, 2); }   // people at the box office
    p.steps('#b8a888', 46, 108, 58);
  });

  // A polling booth under an awning, the ballot box on its table.
  T('c28_booth', 82, 58, p => {
    p.cast(4, 54, 74, 4);
    for (let x = 4; x < 78; x += 8) p.R(x % 16 ? '#e8862a' : '#f4ecdc', x, 4, 8, 14);
    for (let x = 4; x < 78; x += 8) { p.E(x % 16 ? '#e8862a' : '#f4ecdc', x + 4, 18, 4, 3); }
    p.A('#1a0c2a', 0.35, 4, 20, 74, 6);
    for (const x of [5, 75]) p.R('#5a3a22', x, 16, 2, 38);
    p.R('#f4ecdc', 10, 22, 30, 28); p.R('#c8c0b0', 10, 22, 30, 2);   // a cloth screen for a secret vote
    p.block('#7a5030', 44, 36, 28, 6); p.R('#5a3a22', 46, 42, 2, 12); p.R('#5a3a22', 68, 42, 2, 12);
    p.block('#4a4a5a', 52, 26, 14, 10); p.R('#1a1a22', 56, 26, 6, 1); p.R('#f4ecdc', 57, 24, 4, 3);
    p.R('#ffe8b0', 72, 30, 3, 4); p.E('#ffd070', 73, 32, 6, 6, 0.25);
  });

  // A banyan: a wide crown on many trunks, its roots dropping from the branches.
  T('c28_banyan', 92, 100, p => {
    p.E('#1a0c2a', 46, 96, 36, 4, 0.3);
    for (const x of [36, 46, 58]) { p.R('#5a4030', x, 46, 6, 50); p.R('#7a5a40', x, 46, 2, 50); }
    for (let x = 14; x < 80; x += 6) { const l = 30 + hash(x, 2) * 40; p.R('#6a5040', x, 40, 1, l); }
    crown(p, 46, 32, 44, 28, '#3a6a2a', 28, 3);
    for (let i = 0; i < 8; i++) p.R('#c8a050', 20 + hash(i, 5) * 54, 20 + hash(i, 6) * 30, 1, 1);
  });

  // A tube well and pump house: the Green Revolution brought water to the fields.
  T('c28_tubewell', 44, 44, p => {
    p.cast(2, 40, 40, 3);
    p.wall('#c8b8a0', 6, 16, 26, 22); p.block('#6a6a72', 4, 12, 30, 5);
    p.R('#3a3a42', 32, 28, 10, 3); p.R('#7a7a86', 32, 28, 10, 1);
    for (let y = 31; y < 42; y++) p.A('#8ac8e8', 0.7, 38 + Math.sin(y) * 0.6, y, 3, 1);
    p.E('#a8d8f0', 40, 41, 4, 1.5, 0.8); p.door(14, 24, 10, 14, '#3a5a6a');
  });

  T('c28_roses', 30, 12, p => { p.E('#2a5a24', 15, 7, 14, 5); for (let i = 0; i < 10; i++) { const x = 3 + hash(i, 1) * 24, y = 3 + hash(i, 2) * 6; p.E(i % 3 ? '#c82a40' : '#f0a0b0', x, y, 1.5, 1.5); } }, true);
  T('c28_marigold', 30, 12, p => { p.E('#3a6a2a', 15, 7, 14, 5); for (let i = 0; i < 12; i++) { const x = 3 + hash(i, 3) * 24, y = 3 + hash(i, 4) * 6; p.E(i % 2 ? '#f08a10' : '#f8c020', x, y, 1.7, 1.5); } }, true);
}

// ---------------------------------------------------------------- the megacity, 1970s to 1990s

const TIN = '#7a7a80', RUST = '#9a4a22', CONC = '#8a8884';
// a sheet of corrugated tin with rust
function tinSheet(p, x, y, w, h, col = TIN, seed = 1) {
  p.R(col, x, y, w, h);
  for (let i = x; i < x + w; i += 3) { p.R(sh(col, 0.6), i, y, 1, h); p.R(sh(col, -0.8), i + 2, y, 1, h); }
  for (let i = 0; i < w * h / 90; i++) { p.A(RUST, 0.55, x + hash(i, seed) * (w - 4), y + hash(i, seed + 1) * (h - 3), 4, 3); }
}

function paintMegacity(T) {
  // The new hotel for foreign visitors, lit all night beside the shanty town.
  T('c28_hotel', 150, 178, p => {
    p.cast(6, 174, 138, 6);
    p.block(sh(CONC, 0.4), 10, 2, 130, 16); p.R('#3a3a42', 60, 0, 30, 4); p.E('#ff4a5a', 75, 1, 2, 2);
    p.wall('#a8a6a0', 10, 18, 130, 146);
    for (let y = 24; y < 140; y += 12) for (let x = 16; x < 134; x += 10) {
      const on = hash(x, y, 4) < 0.62;
      p.R(on ? '#ffe2a0' : '#2a3448', x, y, 7, 8); if (on) p.R('#fff4d0', x, y, 2, 8);
      p.R(sh('#a8a6a0', -1), x - 1, y + 9, 9, 2);   // a balcony slab
    }
    p.R('#3a3a42', 30, 140, 90, 24); p.R('#ffd98a', 32, 142, 86, 22); for (let x = 40; x < 112; x += 14) p.R('#e8b84a', x, 142, 1, 22);
    p.block('#c8a040', 22, 136, 106, 5); p.steps('#b8b6b0', 46, 165, 58);
    for (const x of [26, 122]) { p.R('#3a5a3a', x, 150, 4, 14); p.E('#3a7a3a', x + 2, 148, 6, 5); }   // potted palms at the door
  });

  // A block of flats for the few with steady jobs: balconies, washing, water tanks.
  T('c28_highrise', 118, 166, p => {
    p.cast(6, 162, 106, 6);
    for (const x of [14, 70]) { p.block('#5a5a62', x, 2, 20, 12); p.E('#7a7a82', x + 10, 2, 10, 3); }
    p.wall(CONC, 6, 14, 106, 144);
    for (let y = 20; y < 150; y += 14) {
      p.R(sh(CONC, -1.2), 6, y + 11, 106, 2);
      for (let x = 12; x < 108; x += 16) {
        const on = hash(x, y, 7) < 0.5;
        p.R(on ? '#ffd890' : '#262e3e', x, y, 9, 9); if (on) p.R('#fff0c0', x, y, 2, 9);
        if (hash(x, y, 8) < 0.3) for (let k = 0; k < 9; k += 3) p.R(['#c8402c', '#e8d8a0', '#3a6a9a'][(x + y + k) % 3], x + k, y + 9, 2, 4);   // washing on the rail
        if (hash(x, y, 9) < 0.25) p.block('#9a9a9e', x + 10, y + 2, 4, 5);   // an air box
      }
    }
    p.R('#2a2a30', 44, 140, 30, 18); p.R('#ffd98a', 46, 142, 26, 16);
  });

  // A huge lit advertising board, selling the life of the rich world.
  T('c28_billboard', 84, 74, p => {
    p.cast(4, 70, 76, 4);
    for (const x of [16, 66]) { p.R('#2a2a30', x, 34, 3, 38); p.L('#2a2a30', x, 40, x + 10, 70); }
    p.block('#2a2a30', 2, 2, 80, 36);
    p.R('#ff5a9a', 4, 4, 76, 32); for (let y = 4; y < 36; y += 2) p.A('#5a2a8a', (y - 4) / 50, 4, y, 76, 2);
    p.E('#ffe060', 62, 16, 9, 9); p.E('#fff4c0', 62, 16, 5, 5);
    p.R('#1a2a5a', 14, 12, 10, 20); p.E('#1a2a5a', 19, 12, 5, 4); p.R('#c8e8ff', 15, 16, 3, 12);   // a bottle of fizzy drink
    p.R('#c98a5e', 32, 18, 14, 14); p.E('#1a1418', 39, 16, 8, 5); p.E('#fff4f0', 39, 26, 4, 1.5);   // a smiling face
    for (let x = 4; x < 80; x += 6) p.R('#fff4c0', x, 2, 2, 2);
    p.R('#5ff0ff', 4, 34, 76, 2);
  });

  // The ration shop: cheap bread and fuel, paid for by the state to keep the city calm.
  T('c28_ration', 118, 70, p => {
    p.cast(4, 66, 110, 5);
    tinSheet(p, 2, 4, 114, 22, '#8a8a90', 3); p.R(sh(TIN, -1.2), 2, 26, 114, 2);
    p.wall('#b8a888', 6, 28, 106, 38);
    p.R('#2a2422', 16, 34, 54, 26); p.R('#ffcf80', 18, 36, 50, 24);
    for (let x = 20; x < 66; x += 7) { p.E('#c8904a', x + 3, 40, 3, 2); p.E('#e0b070', x + 2, 39, 1.5, 1); }   // loaves on the shelf
    for (let x = 22; x < 64; x += 10) { p.R('#3a5a8a', x, 48, 6, 10); p.R('#6a8aba', x, 48, 6, 1); }   // kerosene tins
    p.block('#6a4a2a', 14, 56, 58, 6);
    p.R('#c8262c', 78, 34, 26, 16); p.R('#f4ecdc', 80, 36, 22, 12); for (let y = 38; y < 47; y += 3) p.R(INK, 82, y, 18, 1);   // a price board, prices kept low
    p.R('#3a3a42', 0, 60, 118, 1); for (let x = 4; x < 116; x += 12) p.R('#3a3a42', x, 56, 2, 10);   // a rope for the queue
  });

  // Three kinds of shack, from tin, boards, plastic and whatever could be found.
  for (let k = 1; k <= 3; k++) T('c28_shack' + k, 84, 58, p => {
    p.cast(4, 54, 76, 4);
    const cols = [[TIN, '#7a5a3a'], ['#6a6a70', '#3a6a8a'], ['#8a6a4a', '#c8a050']][k - 1];
    // a sloping roof of sheets held down by stones and a tyre
    for (let j = 0; j < 18; j++) tinSheet(p, 4 + j * 0.3, 2 + j, 76, 1, sh(cols[0], 0.4 - j / 25), k);
    for (const [x, y] of [[18, 8], [44, 12], [62, 6]]) { p.E('#4a4a4e', x, y, 3, 2); p.E('#8a8a8e', x - 1, y - 1, 1.5, 1); }
    if (k !== 2) { p.E('#1a1a1e', 32, 9, 5, 3); p.E(cols[0], 32, 9, 2, 1); }
    tinSheet(p, 6, 20, 72, 34, cols[0], k + 4);
    p.R(cols[1], 10 + k * 8, 24, 18, 26); for (let y = 26; y < 50; y += 4) p.R(sh(cols[1], -0.8), 10 + k * 8, y, 18, 1);   // a patch of boards
    p.R('#1a1210', 50, 28, 14, 26); p.R(['#c8262c', '#2a7a6a', '#d8a030'][k - 1], 50, 28, 14, 20);   // a cloth door
    p.R('#ff9a40', 54, 50, 6, 4); p.E('#ffb060', 57, 52, 8, 4, 0.4);   // a kerosene lamp inside
    if (k === 3) { p.R('#3a5a8a', 66, 30, 8, 8); p.R('#6a8aba', 66, 30, 8, 1); }   // a plastic window
    p.A('#1a0c2a', 0.35, 6, 20, 72, 3);
  });

  // A thin, dusty tree in the one open yard.
  T('c28_tree', 52, 70, p => {
    p.E('#1a0c2a', 26, 67, 14, 3, 0.3);
    p.R('#4a3a2a', 24, 30, 4, 38); p.L('#4a3a2a', 26, 36, 14, 22, 2); p.L('#4a3a2a', 26, 40, 40, 24, 2);
    crown(p, 26, 22, 22, 16, '#4a6a3a', 14, 7);
  });

  // The one public tap for the whole lane, and its line of buckets.
  T('c28_tap', 40, 30, p => {
    p.E('#1a0c2a', 20, 28, 16, 2, 0.3);
    p.R('#5a5a62', 6, 6, 3, 22); p.R('#8a8a92', 6, 6, 1, 22); p.R('#5a5a62', 6, 6, 8, 2); p.R('#5a5a62', 13, 6, 2, 4);
    p.A('#a8d8f0', 0.6, 13, 10, 1, 10);
    for (const [x, c] of [[12, '#c8262c'], [20, '#3a6aaa'], [28, '#e8b830'], [35, '#3a8a5a']]) { p.block(c, x - 3, 20, 7, 8); p.E(sh(c, -0.6), x, 20, 3.5, 1.2); }
  });

  T('c28_puddle', 30, 12, p => { p.E('#2a3a3a', 15, 6, 14, 5, 0.85); p.E('#4a6a6a', 13, 5, 8, 2, 0.6); p.R('#a8c8c8', 8, 5, 6, 1); }, true);
  T('c28_trash', 30, 14, p => {
    for (let i = 0; i < 14; i++) { const x = 3 + hash(i, 11) * 24, y = 4 + hash(i, 12) * 8; p.R(['#c8c0b0', '#3a6a9a', '#8a4a2a', '#e8d8a0', '#5a5a62'][i % 5], x, y, 2 + (i % 3), 1 + (i % 2)); }
  }, true);
}

// ---------------------------------------------------------------- Ghana, 1957 to 1966

const LATER = '#a8583a', GH_R = '#c8262c', GH_G = '#e8b830', GH_GR = '#1e6a3a';
// a strip of bunting in the new flag's colours
function bunting(p, x0, x1, y, sag) {
  for (let x = x0; x < x1; x++) p.R('#2a2a30', x, y + Math.round(sag * Math.sin(Math.PI * (x - x0) / (x1 - x0))), 1, 1);
  for (let x = x0 + 2, i = 0; x < x1 - 4; x += 6, i++) { const yy = y + 1 + Math.round(sag * Math.sin(Math.PI * (x - x0) / (x1 - x0))); const c = [GH_R, GH_G, GH_GR][i % 3]; for (let k = 0; k < 4; k++) p.R(c, x + k / 2, yy + k, 4 - k, 1); }
}

function paintAccra(T) {
  // The ruling party's hall: a balcony for speeches, hung with the new colours.
  T('c28_partyhall', 150, 108, p => {
    p.cast(6, 104, 138, 5);
    p.block('#c8b898', 6, 4, 138, 26); p.R(sh('#c8b898', -0.6), 10, 10, 130, 2);
    p.wall('#e8dcc4', 8, 30, 134, 72);
    p.R(GH_R, 8, 30, 134, 4); p.R(GH_G, 8, 34, 134, 3); p.R(GH_GR, 8, 37, 134, 4);
    for (let x = 16; x < 136; x += 22) win(p, x, 46, 10, 14, hash(x, 2) < 0.7);
    // the speaking balcony over the door
    p.block('#c8b898', 46, 58, 58, 8); for (let x = 48; x < 102; x += 4) p.R('#8a7a5a', x, 66, 2, 6);
    p.R(GH_R, 54, 50, 10, 8); p.R(GH_G, 64, 50, 10, 8); p.R(GH_GR, 74, 50, 10, 8); p.R('#101010', 68, 53, 3, 3);
    p.R('#3a2418', 60, 76, 30, 26); arch(p, 62, 72, 26, 30, '#ffcf80');
    for (const x of [66, 76]) { p.R('#3a2a3a', x, 88, 5, 14); p.E('#9a6440', x + 2, 86, 2.5, 2.5); }
    bunting(p, 8, 142, 20, 6); p.steps('#c8b898', 56, 103, 38);
  });

  // The cocoa buying shed, where farmers' crops were weighed and sold to the state board.
  T('c28_buying', 118, 84, p => {
    p.cast(4, 80, 110, 5);
    tinSheet(p, 2, 6, 114, 22, '#9a9a9e', 7); p.R(sh(TIN, -1.3), 2, 28, 114, 2);
    for (const x of [6, 58, 110]) p.R('#5a3a22', x, 28, 4, 50);
    p.A('#1a0c2a', 0.45, 4, 30, 110, 46);
    for (let i = 0; i < 9; i++) { const x = 14 + (i % 5) * 9 + (i > 4 ? 4 : 0), y = 64 - (i > 4 ? 8 : 0); p.E('#8a6a3a', x, y, 5, 4); p.E('#a8844a', x - 1, y - 1, 3, 2); }   // sacks of beans
    p.R('#3a3a42', 74, 46, 2, 26); p.R('#3a3a42', 66, 46, 18, 2); p.E('#8a8a92', 68, 56, 5, 2); p.E('#8a8a92', 82, 52, 5, 2); p.L('#3a3a42', 68, 48, 68, 56); p.L('#3a3a42', 82, 48, 82, 52);   // the scale
    p.R('#ffd890', 90, 34, 8, 6); p.E('#ffcf70', 94, 38, 10, 8, 0.3);   // a lamp
    p.block('#6a4a2a', 86, 60, 22, 6);
  });

  // A small jail: the leader locked up rivals without trial.
  T('c28_jail', 84, 72, p => {
    p.cast(4, 68, 76, 4);
    p.block('#8a8478', 4, 4, 76, 18); p.R(sh('#8a8478', -0.7), 8, 8, 68, 2);
    p.wall('#a89c88', 6, 22, 72, 44);
    for (const x of [16, 52]) { p.R('#1a1418', x, 32, 14, 12); for (let k = x + 2; k < x + 14; k += 3) p.R('#5a5a62', k, 32, 1, 12); p.A('#d0d8ff', 0.25, x, 32, 14, 12); }
    p.door(34, 40, 16, 26, '#4a4a52'); for (let y = 44; y < 64; y += 5) p.R('#2a2a30', 34, y, 16, 1);
    p.R('#d0d8ff', 40, 30, 4, 3); p.E('#d0d8ff', 42, 31, 6, 4, 0.2);
  });

  // A statue raised to the leader himself, arm lifted.
  T('c28_statue', 44, 74, p => {
    p.E('#1a0c2a', 24, 71, 18, 3, 0.3);
    p.block('#c8c0b0', 6, 46, 32, 24); p.R('#e0d8c8', 4, 44, 36, 3); p.R(GH_GR, 6, 58, 32, 2); p.R(GH_G, 6, 60, 32, 1);
    const b = '#6a6a60';
    p.R(b, 16, 20, 12, 24); p.R(sh(b, 1), 16, 20, 2, 24); p.E(b, 22, 14, 5, 6); p.R(b, 16, 38, 5, 6); p.R(b, 23, 38, 5, 6);
    p.L(b, 27, 22, 36, 6, 3); p.E(b, 36, 5, 3, 3); p.R('#8a8a7a', 14, 24, 2, 14);   // a raised arm, a hanging cloth
  });

  // The base of a flagpole, painted white, rope coiled.
  T('c28_flagpole', 18, 22, p => { p.E('#1a0c2a', 9, 20, 7, 2, 0.3); p.block('#e8e0d0', 3, 10, 12, 10); p.R('#8a8a92', 8, 0, 2, 11); p.E('#c8a060', 12, 14, 2, 2); });

  // A cocoa tree: the pods grow straight out of the trunk.
  T('c28_cocoa', 50, 58, p => {
    p.E('#1a0c2a', 25, 55, 16, 3, 0.3);
    p.R('#5a4030', 22, 26, 5, 30); p.L('#5a4030', 24, 32, 10, 20, 2); p.L('#5a4030', 25, 30, 40, 18, 2);
    crown(p, 25, 18, 22, 14, '#2a6a2a', 16, 11);
    for (const [x, y, c] of [[22, 38, '#d8a020'], [28, 44, '#c8602a'], [21, 48, '#a8b020'], [29, 34, '#d88a20']]) { p.E(c, x, y, 2.5, 4); p.R(sh(c, 0.8), x - 1, y - 2, 1, 3); }
  });
  // a mat on legs where the beans dry in the sun
  T('c28_rack', 50, 26, p => {
    p.E('#1a0c2a', 25, 24, 22, 2, 0.3);
    for (const x of [4, 44]) p.R('#5a3a22', x, 10, 2, 14);
    p.block('#b89860', 2, 8, 46, 5); for (let i = 0; i < 30; i++) p.E(i % 2 ? '#6a3a22' : '#8a4a2a', 4 + hash(i, 1) * 42, 9 + hash(i, 2) * 2, 1.2, 1);
  });
  palm(T, 'c28_palm', 1);
  T('c28_pods', 24, 12, p => { for (const [x, y, c] of [[6, 7, '#d8a020'], [13, 8, '#c8602a'], [19, 6, '#a8b020']]) { p.E(c, x, y, 4, 2.5); p.R(sh(c, 0.8), x - 2, y - 2, 3, 1); } }, true);
  T('c28_confetti', 30, 16, p => { for (let i = 0; i < 18; i++) p.R([GH_R, GH_G, GH_GR, '#ffffff'][i % 4], 2 + hash(i, 21) * 26, 2 + hash(i, 22) * 12, 2, 1); }, true);
}

// ---------------------------------------------------------------- Egypt, 1952 to 1970

const LIME = '#d8c4a0', PLASTER = '#c8b08a', SHUT = '#3a6a5a';

function minaret(p, x, by, h, col) {
  p.block(col, x - 3, by - h, 6, h); p.R(sh(col, -0.8), x - 4, by - h * 0.6, 8, 2); p.R(sh(col, -0.8), x - 4, by - h * 0.3, 8, 2);
  p.block(sh(col, 0.3), x - 2, by - h - 10, 4, 10); p.E(col, x, by - h - 11, 2.5, 3); p.R(GOLD, x, by - h - 17, 1, 5);
}

function paintCairo(T) {
  // The king's palace, taken over when the officers ended the monarchy in 1952.
  T('c28_palace', 182, 122, p => {
    p.cast(6, 118, 170, 6);
    p.block(sh(LIME, -0.3), 6, 8, 170, 30); for (let x = 10; x < 172; x += 6) p.R(sh(LIME, 0.6), x, 6, 3, 3);   // a balustrade along the roof
    p.wall(LIME, 6, 38, 170, 76);
    for (let x = 12; x < 172; x += 14) { p.column('#e8dcc0', x, 42, 70, 4); }
    for (let x = 18; x < 168; x += 14) { arch(p, x, 48, 8, 18, '#2e3a4c'); if (hash(x, 4) < 0.5) arch(p, x + 1, 49, 6, 16, '#ffd98a'); arch(p, x, 78, 8, 18, hash(x, 5) < 0.4 ? '#ffd98a' : '#2e3a4c'); }
    p.block('#e8dcc0', 70, 18, 42, 22); p.dome('#5a8a6a', 91, 18, 14);   // the central pavilion and its dome
    p.R('#3a2418', 78, 86, 26, 28); arch(p, 80, 82, 22, 32, '#ffcf80');
    p.steps('#d8ccb0', 72, 114, 38);
    p.A('#1a0c2a', 0.2, 6, 104, 170, 10);
  });

  // A mosque with a dome and a tall minaret.
  T('c28_mosque', 150, 128, p => {
    p.cast(6, 124, 138, 6);
    minaret(p, 128, 70, 52, '#d8c4a0');
    p.dome('#c8b08a', 66, 46, 30); p.R(sh('#c8b08a', -0.8), 34, 46, 64, 3);
    p.wall(PLASTER, 8, 48, 134, 72);
    for (let y = 52; y < 116; y += 8) p.R('#b0583a', 8, y, 134, 2);   // the striped stone of old Cairo
    p.R('#3a2418', 50, 66, 34, 54); arch(p, 52, 60, 30, 60, '#ffcf80'); for (let y = 66; y < 118; y += 6) p.A('#c8902a', 0.3, 52, y, 30, 1);
    for (const x of [20, 104, 120]) { arch(p, x, 70, 10, 20, '#2e3a4c'); for (let k = x + 1; k < x + 10; k += 2) p.R('#8a7a5a', k, 76, 1, 14); }
  });

  // A new state clinic, white and plain: services for ordinary people.
  T('c28_clinic', 118, 76, p => {
    p.cast(4, 72, 110, 5);
    p.block('#e0e0d8', 4, 4, 110, 18); p.R('#b8b8b0', 8, 10, 102, 2);
    p.wall('#f0eee8', 6, 22, 106, 50);
    for (let x = 12; x < 108; x += 14) { p.R('#3a6aaa', x, 30, 9, 12); p.R('#cfe0ff', x + 1, 31, 7, 10); p.A('#ffffff', 0.5, x + 1, 31, 2, 10); }
    p.R('#c8262c', 52, 26, 14, 14); p.R('#f0eee8', 54, 28, 10, 10); p.E('#c8262c', 58, 33, 4, 4); p.E('#f0eee8', 59.5, 32.5, 3, 3);   // a red crescent
    p.R('#2a2a30', 48, 46, 22, 26); p.R('#e8f0ff', 50, 48, 18, 24); p.steps('#d8d8d0', 46, 72, 26);
    for (const x of [24, 86]) { p.R('#3a3a4a', x, 56, 5, 16); p.E('#c98a5e', x + 2, 54, 2.5, 2.5); }   // people waiting
  });

  // A new factory: the state built industry fast, from steel to textiles.
  T('c28_factory', 150, 112, p => {
    p.cast(6, 108, 138, 5);
    for (const x of [16, 30]) { p.block('#8a4a3a', x, 0, 10, 46); for (let y = 4; y < 44; y += 5) p.R('#6a3a2a', x, y, 10, 1); p.R('#ffb060', x + 2, 2, 6, 2); }
    for (let i = 0; i < 6; i++) { const x = 40 + i * 18; for (let j = 0; j < 18; j++) p.R(sh('#8a8a92', 0.5 - j / 18), x + j * 0.2, 30 + j, 18 - j * 0.6, 1); p.R('#ffe0a0', x + 13, 32, 4, 14); }   // the sawtooth roof, lit glazing
    p.wall('#a8a098', 6, 48, 138, 60);
    for (let x = 14; x < 140; x += 16) win(p, x, 58, 10, 16, hash(x, 7) < 0.7, '#4a4a52');
    p.R('#3a3a42', 60, 80, 30, 28); p.R('#ffb060', 62, 82, 26, 26); p.A('#ff7a30', 0.4, 62, 96, 26, 12);   // a furnace glow through the doors
    p.R('#c8262c', 6, 48, 138, 3);
  });

  // A bakery with its oven open: bread was cheap, the state saw to it.
  T('c28_bakery', 84, 56, p => {
    p.cast(4, 52, 76, 4);
    p.block('#b8a888', 4, 4, 76, 14);
    p.wall(PLASTER, 6, 18, 72, 34);
    p.R('#2a1a14', 10, 24, 28, 22); p.E('#ff7a2a', 24, 38, 10, 6); p.E('#ffd060', 24, 38, 6, 3); p.E('#fff4c0', 24, 39, 3, 1.5);
    p.block('#6a4a2a', 42, 34, 32, 6); for (let x = 44; x < 72; x += 6) { p.E('#c8904a', x + 2, 32, 3, 2); p.E('#e0b070', x + 1, 31, 1.5, 1); }
    p.R(SHUT, 42, 22, 32, 4); for (let x = 42; x < 74; x += 4) p.R(sh(SHUT, -0.8), x, 22, 1, 4);
  });

  T('c28_tiles', 30, 14, p => { for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) p.R((i + j) % 2 ? '#b8a080' : '#5a8a7a', 2 + i * 4 + j, 2 + j * 4, 4, 4); }, true);
  T('c28_leaflet', 22, 12, p => { for (const [x, y] of [[3, 3], [11, 5]]) { p.A('#1a0c2a', 0.25, x + 1, y + 1, 8, 6); p.R('#f4ecd8', x, y, 8, 6); for (let k = y + 1; k < y + 6; k += 2) p.R('#5a5a62', x + 1, k, 6, 1); } }, true);
}

// ---------------------------------------------------------------- Iran, 1978 to 1979

const TURQ = '#2a9aa8', BRICK = '#a8704a';

function paintTehran(T) {
  // A great mosque: a turquoise dome, a tall arched gateway, two minarets.
  T('c28_mosque_ir', 150, 134, p => {
    p.cast(6, 130, 138, 6);
    for (const x of [22, 128]) { p.block(BRICK, x - 4, 20, 8, 104); for (let y = 24; y < 120; y += 6) p.R(TURQ, x - 4, y, 8, 2); p.block(TURQ, x - 5, 14, 10, 6); p.E(TURQ, x, 12, 3, 4); }
    p.dome(TURQ, 75, 56, 32); for (let a = -1.3; a < 1.3; a += 0.26) p.L(sh(TURQ, -0.8), 75, 26, 75 + Math.sin(a) * 30, 56, 1);
    p.wall(BRICK, 28, 56, 94, 68);
    p.block(sh(BRICK, 0.3), 46, 40, 58, 84);   // the gateway, raised above the walls
    for (let y = 44; y < 120; y += 4) for (let x = 48; x < 102; x += 4) if ((x + y) % 8 === 0) p.R(TURQ, x, y, 2, 2);
    p.R('#1a2a3a', 56, 52, 38, 72); arch(p, 58, 48, 34, 76, '#2a4a5a');
    p.R('#3a2418', 64, 92, 22, 32); arch(p, 66, 86, 18, 38, '#ffcf80');
    for (let y = 60; y < 90; y += 4) for (let x = 60; x < 92; x += 4) p.R(sh('#2a4a5a', 0.6), x + (y % 8 ? 2 : 0), y, 1, 1);   // honeycomb carving
  });

  // A teahouse in the bazaar, glowing, rugs on the benches.
  T('c28_teahouse', 84, 58, p => {
    p.cast(4, 54, 76, 4);
    p.block(BRICK, 4, 2, 76, 12); for (let x = 12; x < 76; x += 20) { p.E(sh(BRICK, -0.6), x + 1, 8, 6, 4); p.E(BRICK, x, 6, 6, 4); p.E('#ffd890', x, 5, 1.5, 1); }
    p.wall(sh(BRICK, 0.2), 6, 14, 72, 40);
    arch(p, 12, 18, 30, 34, '#2a1a14'); arch(p, 14, 20, 26, 32, '#ffb060');
    p.block('#c8a040', 22, 34, 8, 12); p.E('#e8c060', 26, 33, 4, 2); p.R('#e8c060', 25, 28, 2, 5);   // a samovar
    p.block('#8a2a2a', 46, 40, 28, 6); for (let x = 46; x < 74; x += 4) p.R('#e8c060', x, 42, 2, 2);   // a rug on the bench
    for (const x of [50, 64]) { p.R('#5a4a3a', x, 30, 5, 10); p.E('#c98a5e', x + 2, 28, 2.5, 2.5); p.R('#1a1418', x, 25, 5, 2); }
  });

  // A bazaar stall: cloth, copper and spice under a lamp.
  T('c28_stall', 50, 42, p => {
    p.cast(2, 38, 46, 3);
    for (let x = 2; x < 48; x += 6) p.R(x % 12 ? '#8a2a2a' : '#e8d8b0', x, 2, 6, 10); p.A('#1a0c2a', 0.35, 2, 12, 46, 4);
    for (const x of [3, 45]) p.R('#5a3a22', x, 10, 2, 30);
    p.block('#6a4a2a', 4, 26, 42, 10);
    for (let x = 6; x < 44; x += 6) p.E(['#c8402c', '#e8a020', '#8a5a2a', '#5a8a3a'][x % 4], x + 2, 25, 3, 2);   // spice heaps
    for (let x = 8; x < 42; x += 8) { p.E('#c87a3a', x, 18, 2.5, 3); p.R('#e8a060', x - 1, 16, 1, 2); }   // copper pots hung up
    p.R('#ffd890', 23, 13, 4, 3); p.E('#ffcf70', 25, 15, 7, 5, 0.25);
  });

  // A small pool with a fountain in the square.
  T('c28_fountain', 50, 34, p => {
    p.E('#1a0c2a', 26, 30, 22, 4, 0.3); p.E('#8a8478', 25, 24, 22, 8); p.E(TURQ, 25, 23, 19, 6); p.E('#6ac8d8', 22, 22, 9, 2.5);
    p.block('#a8a090', 22, 8, 6, 14); p.E('#a8a090', 25, 8, 5, 2); for (let y = 2; y < 9; y++) p.A('#cfeaff', 0.7, 24 + (y % 2), y, 2, 1);
  }, false);

  // An oil tanker truck: oil money poured in, but most people saw little of it.
  T('c28_truck', 84, 46, p => {
    p.cast(4, 42, 76, 3);
    p.block('#d8d8d0', 4, 12, 52, 20); p.E('#d8d8d0', 4, 22, 3, 10); p.E('#d8d8d0', 56, 22, 3, 10); p.R('#c8262c', 4, 20, 52, 3);
    p.block('#3a5a8a', 58, 14, 20, 20); p.R('#a8c8e8', 64, 16, 10, 8); p.R('#fff0c0', 76, 26, 3, 3);
    p.R('#2a2a30', 4, 32, 76, 3);
    for (const x of [14, 30, 66]) { p.E('#0c0c10', x, 37, 5, 5); p.E('#7a7a86', x, 37, 2, 2); }
  });

  // An oil company's sign: a derrick and a flame.
  T('c28_oilsign', 40, 50, p => {
    p.E('#1a0c2a', 20, 48, 12, 2, 0.3);
    p.R('#3a3a42', 18, 20, 3, 28);
    p.block('#1a2a4a', 4, 2, 32, 22);
    p.L('#e8b84a', 12, 20, 20, 4); p.L('#e8b84a', 28, 20, 20, 4); for (let y = 8; y < 20; y += 4) p.L('#e8b84a', 20 - (y - 4) / 2, y, 20 + (y - 4) / 2, y);
    p.E('#ff8a2a', 20, 7, 3, 4); p.E('#ffe060', 20, 8, 1.5, 2);
  });

  T('c28_rug', 32, 16, p => {
    p.R('#7a1e22', 1, 2, 30, 12); p.R('#e8c060', 2, 3, 28, 10); p.R('#7a1e22', 3, 4, 26, 8); p.R('#1e3a6a', 8, 6, 16, 4); p.E('#e8c060', 16, 8, 3, 1.5);
    for (let x = 1; x < 31; x += 2) { p.R('#e8dcc0', x, 1, 1, 1); p.R('#e8dcc0', x, 14, 1, 1); }
  }, true);
  T('c28_fire', 22, 18, p => {
    p.E('#1a0c2a', 11, 15, 9, 2.5, 0.4);
    for (const [x, y, l] of [[4, 14, 14], [18, 14, 14], [6, 12, 10]]) p.L('#4a3020', x, y, x + (x < 11 ? l : -l), y - 2, 2);
    p.E('#ff5a1a', 11, 9, 5, 6); p.E('#ffa030', 11, 10, 3.5, 4.5); p.E('#fff0a0', 11, 11, 1.5, 2.5);
  }, true);
}

// ---------------------------------------------------------------- South Africa, 1948 to 1994

const IRON = '#8a8a90', BRICKR = '#a85a3a', VELD = '#b89a5a';

function paintSouthAfrica(T) {
  // A township school, used today as a polling station.
  T('c28_school', 182, 104, p => {
    p.cast(6, 100, 170, 6);
    tinSheet(p, 4, 6, 174, 26, '#9a9aa0', 9); p.R(sh(IRON, -1.3), 4, 32, 174, 2);
    p.wall(BRICKR, 6, 34, 170, 64);
    for (let y = 38; y < 96; y += 4) p.R(sh(BRICKR, -0.8), 6, y, 170, 1);
    for (let x = 14; x < 170; x += 20) { win(p, x, 44, 12, 14, hash(x, 3) < 0.6, '#3a3a42'); for (let k = x + 2; k < x + 12; k += 3) p.R('#3a3a42', k, 44, 1, 14); }
    // a banner telling voters where to go, in pictures: a cross in a box
    p.R('#f4ecdc', 54, 62, 74, 14); p.R('#1a3a8a', 56, 64, 12, 10); p.R('#f4ecdc', 58, 66, 8, 6); p.L('#1a3a8a', 59, 67, 64, 71, 1); p.L('#1a3a8a', 64, 67, 59, 71, 1);
    for (let x = 74; x < 124; x += 8) { p.R('#1e7a4a', x, 66, 5, 2); p.R('#e8b830', x, 70, 5, 2); }
    p.R('#2a2a30', 80, 78, 22, 20); p.R('#ffd890', 82, 80, 18, 18); p.steps('#b8a888', 76, 98, 30);
  });

  // A mine headframe: the gold and diamond mines that the country's wealth came from.
  T('c28_headframe', 84, 120, p => {
    p.cast(4, 116, 76, 5);
    p.L('#5a5a62', 20, 116, 40, 12, 3); p.L('#5a5a62', 62, 116, 42, 12, 3); p.L('#5a5a62', 70, 116, 44, 20, 2);
    for (let y = 30; y < 110; y += 14) { const s = (y - 12) / 104; p.L('#4a4a52', 40 - 20 * s, y, 44 + 18 * s, y, 1); p.L('#4a4a52', 40 - 20 * s, y, 44 + 18 * (s + 0.13), y + 14, 1); }
    p.E('#6a6a72', 42, 12, 10, 10); p.E('#2a2a30', 42, 12, 7, 7); p.E('#8a8a92', 42, 12, 2, 2); for (let a = 0; a < 6.3; a += 0.8) p.L('#6a6a72', 42, 12, 42 + Math.cos(a) * 7, 12 + Math.sin(a) * 7);
    p.E('#ff5a3a', 42, 1, 2, 2);
    p.wall('#8a6a5a', 14, 96, 56, 20); p.R('#ffd890', 36, 102, 10, 8);
  });

  // A mine dump: a flat-topped hill of yellow waste rock.
  T('c28_dump', 84, 52, p => {
    for (let j = 0; j < 40; j++) { const w = 40 + j * 1.0; p.R(sh('#d8c060', 0.5 - j / 40), 42 - w / 2, 10 + j, w, 1); }
    p.R(sh('#d8c060', 0.9), 22, 10, 40, 2);
    for (let i = 0; i < 10; i++) p.L(sh('#d8c060', -0.6), 30 + i * 3, 12, 22 + i * 4, 50);
  }, false);

  // A small township house, four rooms under an iron roof.
  T('c28_house', 82, 50, p => {
    p.cast(4, 46, 74, 4);
    tinSheet(p, 4, 4, 74, 14, '#9a9aa0', 3); p.R(sh(IRON, -1.2), 4, 18, 74, 2);
    p.wall('#c8b8a0', 6, 20, 70, 26);
    win(p, 14, 26, 10, 10, hash(1, 1) < 1); win(p, 56, 26, 10, 10, false);
    p.door(34, 28, 12, 18, '#5a6a8a'); p.R('#ffb060', 36, 44, 8, 2);
    p.R('#3a3a42', 70, 6, 3, 10); p.E('#8a8a92', 71, 4, 3, 2, 0.6);   // a chimney with smoke
  });

  // A flat-topped acacia, dry and thorny.
  T('c28_acacia', 70, 70, p => {
    p.E('#1a0c2a', 35, 67, 16, 3, 0.3);
    p.R('#4a3a2a', 32, 30, 4, 38); p.L('#4a3a2a', 34, 34, 14, 22, 2); p.L('#4a3a2a', 34, 32, 58, 20, 2);
    for (let i = 0; i < 18; i++) { const x = 6 + i * 3.3, y = 14 + Math.round(4 * Math.sin(i / 3)); p.E(sh('#5a6a2a', -0.5), x + 1, y + 3, 7, 4); p.E('#5a6a2a', x, y, 7, 4); p.E(sh('#5a6a2a', 0.8), x - 2, y - 2, 3, 1.5); }
  });

  // A standpipe and a water drum.
  T('c28_waterpost', 32, 30, p => {
    p.E('#1a0c2a', 16, 28, 12, 2, 0.3);
    p.R('#5a5a62', 8, 4, 3, 24); p.R('#5a5a62', 8, 4, 8, 2); p.R('#5a5a62', 15, 4, 2, 4);
    p.block('#3a6aaa', 18, 14, 10, 14); p.E('#2a4a8a', 23, 14, 5, 1.5);
  });

  T('c28_ballots', 26, 14, p => { for (const [x, y] of [[3, 4], [10, 7], [16, 3]]) { p.A('#1a0c2a', 0.25, x + 1, y + 1, 7, 5); p.R('#f4ecd8', x, y, 7, 5); p.R('#1a3a8a', x + 1, y + 1, 2, 2); p.L('#1a3a8a', x + 4, y + 1, x + 6, y + 3); } }, true);
  T('c28_dust', 34, 14, p => { for (let i = 0; i < 10; i++) p.E(VELD, 4 + hash(i, 31) * 26, 4 + hash(i, 32) * 6, 4, 2, 0.35); }, true);
}

// ---------------------------------------------------------------- street clutter

// The small things of a street: pots, a bicycle, a string cot, oil drums and tyres.
function paintClutter(T) {
  const WOOD = '#8a6040';
  const crate = (p, x, y, w, h, col = WOOD) => {
    p.block(col, x, y, w, h);
    for (let i = x + 3; i < x + w - 1; i += 4) p.R(sh(col, -0.7), i, y + 1, 1, h - 2);
    p.L(sh(col, -1), x + 1, y + 1, x + w - 2, y + h - 2); p.R(sh(col, 0.9), x + 1, y + 1, w - 2, 1);
  };
  const shadow = (p, x, y, rx, ry = 2) => p.E('#120a1a', x, y, rx, ry, 0.32);
  // clay water pots, the round matka of north India
  T('c28_pots', 24, 16, p => {
    shadow(p, 13, 14, 11);
    for (const [x, r, c] of [[6, 5, '#b8603a'], [14, 6, '#a85030'], [20, 4, '#c87048']]) {
      p.E(c, x, 15 - r, r, r); p.E(sh(c, -0.6), x + r * 0.4, 15 - r * 0.7, r * 0.5, r * 0.6, 0.6); p.E(sh(c, 0.7), x - r * 0.4, 15 - r * 1.3, r * 0.35, r * 0.3);
      p.R(sh(c, -0.9), x - 1, 15 - r * 2 - 1, 3, 2); p.R('#f0e0c0', x - r + 1, 15 - r, r * 2 - 2, 1);
    }
  });
  // a black roadster bicycle against a wall
  T('c28_bicycle', 30, 20, p => {
    shadow(p, 15, 18, 13);
    for (const x of [7, 23]) { p.E('#1a1a20', x, 13, 5.5, 5.5); p.E('#000000', x, 13, 4.5, 4.5, 0.0); p.E('#3a3a44', x, 13, 4, 4); p.E('#8a8a96', x, 13, 1.2, 1.2); }
    p.L('#1e1e26', 7, 13, 14, 13, 2); p.L('#1e1e26', 14, 13, 20, 6, 2); p.L('#1e1e26', 7, 13, 12, 6, 2); p.L('#1e1e26', 12, 6, 20, 6, 2); p.L('#1e1e26', 20, 6, 23, 13, 2);
    p.R('#3a2a22', 10, 4, 5, 2); p.L('#8a8a96', 20, 6, 21, 2); p.R('#8a8a96', 19, 1, 5, 1); p.R('#c8c8d0', 14, 12, 2, 2);
  });
  // jute sacks of grain or cocoa
  T('c28_sacks', 24, 16, p => {
    shadow(p, 12, 14, 11);
    for (const [x, y] of [[6, 11], [16, 11], [11, 6]]) { p.E('#b89a68', x, y, 5.5, 4.5); p.E(sh('#b89a68', -0.6), x + 2, y + 1, 3, 3, 0.6); p.E('#d8c090', x - 2, y - 1, 2.5, 1.6); p.R('#7a6440', x - 1, y - 4, 3, 1); for (let i = -4; i < 5; i += 3) p.R('#9a7e50', x + i, y, 1, 1); }
  });
  // a charpai: the woven string cot that sits outside every house
  T('c28_charpai', 34, 18, p => {
    shadow(p, 17, 16, 15);
    for (const x of [3, 29]) { p.R('#5a3a22', x, 8, 2, 9); p.R('#7a5030', x, 8, 1, 7); }
    p.block('#8a5a30', 2, 4, 30, 5);
    for (let x = 4; x < 31; x += 2) p.L('#e8d8b0', x, 5, x - 1, 8);
    for (let x = 3; x < 31; x += 3) p.L('#c8b890', x, 8, x + 2, 5);
    p.R('#a87040', 2, 4, 30, 1); p.E('#c8262c', 22, 4, 5, 1.6); p.R('#e8a040', 19, 3, 6, 1);
  });
  T('c28_crates', 22, 22, p => { shadow(p, 12, 20, 10); crate(p, 1, 9, 12, 12); crate(p, 12, 12, 9, 9, sh(WOOD, -0.4)); crate(p, 3, 1, 10, 9, sh(WOOD, 0.3)); p.R('#2a2a30', 5, 13, 4, 1); });
  T('c28_bench', 30, 16, p => { shadow(p, 15, 15, 14); for (const x of [3, 25]) p.R('#2a2a30', x, 8, 2, 8); p.block('#6a7a4a', 1, 7, 28, 3); p.block('#6a7a4a', 1, 1, 28, 3); p.R('#2a2a30', 3, 3, 2, 5); p.R('#2a2a30', 25, 3, 2, 5); });
  // stacked tins of cooking oil
  T('c28_tins', 22, 18, p => {
    shadow(p, 11, 16, 10);
    for (const [x, y, c] of [[2, 8, '#c8a030'], [11, 8, '#3a7a5a'], [6, 1, '#c8262c']]) { p.block(c, x, y, 9, 8); p.R('#d8d4cc', x, y, 9, 1); p.R('#f4f0e0', x + 2, y + 3, 5, 3); p.R(c, x + 3, y + 4, 3, 1); p.R(sh('#d8d4cc', -0.5), x + 6, y - 1, 2, 1); }
  });
  // old tyres, piled up or rolled for a game
  T('c28_tyres', 24, 18, p => {
    shadow(p, 12, 16, 11);
    for (const [x, y] of [[8, 13], [16, 13], [12, 7]]) { p.E('#16161c', x, y, 6, 3.5); p.E('#2e2e36', x, y - 1, 5, 2.4); p.E('#0a0a0e', x, y - 1, 2.5, 1.2); p.R('#4a4a54', x - 4, y - 2, 3, 1); }
  });
  // a rusty oil drum
  T('c28_drum', 14, 18, p => { shadow(p, 7, 16, 6); p.block('#3a5a7a', 1, 3, 12, 13); for (const y of [6, 12]) p.R('#2a4058', 1, y, 12, 1); p.E('#4a6a8a', 7, 3, 6, 2); p.E('#1a2a3a', 9, 3, 1.5, 0.8); p.A('#9a4a22', 0.7, 1, 10, 5, 5); p.R('#7a9ab8', 2, 4, 1, 10); });
  // reed baskets of fruit and grain
  T('c28_baskets', 22, 14, p => { shadow(p, 11, 13, 10); for (const [x, y, r] of [[6, 9, 5], [16, 10, 4], [11, 5, 4]]) { p.E('#a8844a', x, y, r, r * 0.75); for (let i = -r; i < r; i += 2) p.R('#7a5a2a', x + i, y - 1, 1, 3); p.E('#c8a060', x, y - r * 0.5, r * 0.7, 1.2); } p.E('#e8a030', 11, 3, 3, 1.5); p.E('#c8302c', 15, 7, 2, 1.2); });
  T('c28_jars', 22, 16, p => { shadow(p, 11, 15, 10); for (const [x, h, c] of [[5, 11, '#b8683a'], [12, 13, '#a85a30'], [18, 9, '#c87a48']]) { p.E(c, x, 16 - h / 2, 3.5, h / 2); p.R(sh(c, -0.8), x - 1, 16 - h - 1, 3, 2); p.R(sh(c, 0.8), x - 2, 16 - h + 2, 1, h - 4); } });
  // a hand cart with a load under cloth
  T('c28_cart', 34, 26, p => {
    shadow(p, 18, 24, 15);
    p.L('#5a3a22', 0, 15, 10, 15, 2); p.block('#8a6040', 8, 6, 22, 9); p.R('#6a4428', 8, 11, 22, 1);
    p.E('#3a6a8a', 19, 5, 10, 3.5); p.E('#5a8aaa', 17, 4, 6, 1.6); p.R('#e8c040', 13, 5, 2, 2);
    for (let a = 0; a < 6.3; a += 0.8) p.L('#4a3020', 20, 19, 20 + Math.cos(a) * 6, 19 + Math.sin(a) * 6);
    p.E('#4a3020', 20, 19, 2, 2);
  });
  // rolls of cloth for the bazaar
  T('c28_rolls', 26, 16, p => {
    shadow(p, 13, 15, 12);
    for (const [x, y, c] of [[6, 12, '#a82a3a'], [14, 12, '#2a7a8a'], [22, 12, '#d8a030'], [10, 7, '#5a3a8a'], [18, 7, '#e8e0d0']]) { p.E(c, x, y, 4, 3); p.E(sh(c, 0.6), x - 1, y - 1, 2, 1.2); p.E(sh(c, -0.7), x, y, 1.4, 1.2); }
  });
}

// ---------------------------------------------------------------- small things

function paintSmall(scene) {
  const T = (k, w, h, f, n) => tex(scene, k, w, h, f, n);
  const shadow = (p, x, y, rx, ry = 2) => p.E('#120a1a', x, y, rx, ry, 0.32);
  T('c28_goal', 13, 11, ({ R }) => {
    R('#ffd75e', 0, 4, 7, 3);
    for (let c = 6; c <= 12; c++) { const h = 12 - c; R('#ffd75e', c, 5 - h, 1, 2 * h + 1); }
    R('#fff2b0', 1, 5, 9, 1);
  });

  // things carried in the arms
  T('c28_carry_leaflets', 14, 12, p => {
    p.block('#f4ecd8', 1, 4, 12, 7); p.R('#d8cfb8', 1, 7, 12, 1); p.R('#2a6a3a', 3, 5, 8, 1); p.R('#c8262c', 3, 9, 5, 1);
    p.R('#f4ecd8', 3, 1, 10, 4); p.R('#e8a030', 4, 2, 7, 1); p.R('#5a4a3a', 1, 6, 12, 1);
  });
  T('c28_carry_cocoa', 16, 14, p => {
    p.E('#8a6a3a', 8, 9, 7, 4.5); for (let i = -6; i < 7; i += 2) p.R('#5a4020', 8 + i, 7, 1, 5);
    for (const [x, c] of [[4, '#d8a030'], [8, '#c8702a'], [12, '#e0b040'], [6, '#a8502a'], [10, '#c88a30']]) { p.E(c, x, 5 + (x % 4 ? 1 : 0), 2.4, 3.4); p.R(sh(c, 0.7), x - 1, 3, 1, 2); }
    p.R('#5a4020', 1, 7, 14, 1);
  });

  // canal (India): the tube-well pump, a bare plot, the plot sown with new seed
  T('c28_hold_canal', 22, 34, p => {
    shadow(p, 11, 32, 9);
    p.block('#5a6a72', 5, 16, 12, 15); p.R('#7a8a92', 6, 17, 10, 2); p.R('#3a4a52', 5, 27, 12, 2);
    p.R('#4a5a62', 9, 6, 4, 11); p.L('#2a2a30', 11, 7, 20, 2, 2); p.E('#c8262c', 20, 2, 2, 2);
    p.R('#4a5a62', 16, 20, 5, 3); p.A('#6ac0ff', 0.8, 18, 23, 2, 6); p.E('#8ad0ff', 19, 30, 3, 1.4, 0.7);
  });
  T('c28_tgt_canal', 22, 16, p => { p.A('#ffe6a8', 0.22, 1, 3, 20, 11); for (let y = 4; y < 14; y += 3) p.R('#ffe6a8', 2, y, 18, 1); p.R('#ffe6a8', 1, 2, 1, 13); p.R('#ffe6a8', 20, 2, 1, 13); }, true);
  T('c28_tgtok_canal', 22, 18, p => {
    p.R('#5a3a22', 1, 6, 20, 11); for (let y = 8; y < 17; y += 3) p.R('#4a2e1a', 1, y, 20, 1);
    for (let y = 8; y < 17; y += 3) for (let x = 3; x < 20; x += 3) { p.R('#4a9a3a', x, y - 3, 1, 3); p.R('#7ad05a', x - 1, y - 3, 1, 1); p.R('#7ad05a', x + 1, y - 2, 1, 1); }
    p.A('#8ad0ff', 0.4, 1, 16, 20, 1);
  });
  // bazaar (Iran): the corner lamp a lookout stands by, a shuttered shop, the word passed
  T('c28_hold_bazaar', 18, 40, p => {
    p.E('#ffcf70', 9, 8, 9, 8, 0.22); shadow(p, 9, 38, 6);
    p.R('#2a2a30', 8, 10, 2, 28); p.R('#3a3a44', 6, 36, 6, 2);
    p.block('#3a3a44', 5, 3, 8, 8); p.R('#ffd080', 6, 4, 6, 6); p.R('#fff4c0', 8, 5, 2, 4); p.R('#2a2a30', 4, 2, 10, 1); p.R('#2a2a30', 8, 0, 2, 2);
  });
  T('c28_tgt_bazaar', 20, 26, p => {
    p.A('#ffe6a8', 0.22, 1, 1, 18, 24); p.R('#ffe6a8', 1, 1, 18, 1); p.R('#ffe6a8', 1, 24, 18, 1); p.R('#ffe6a8', 1, 1, 1, 24); p.R('#ffe6a8', 18, 1, 1, 24);
    for (let y = 4; y < 23; y += 3) p.R('#ffe6a8', 3, y, 14, 1);
  }, true);
  T('c28_tgtok_bazaar', 20, 26, p => {
    p.block('#6a6a72', 1, 1, 18, 24); for (let y = 3; y < 24; y += 3) p.R('#4a4a52', 2, y, 16, 1);
    p.block('#f4ecd8', 7, 12, 7, 5); p.L('#c8b890', 7, 12, 10, 15); p.L('#c8b890', 13, 12, 10, 15);
    p.E('#ffcf70', 10, 4, 4, 3, 0.5); p.R('#fff4c0', 9, 3, 2, 2);
  });
  // ballot (South Africa): the ballot box, a voter who waits, the cross on the paper
  T('c28_hold_ballot', 22, 24, p => {
    shadow(p, 11, 22, 10);
    p.block('#f0ece0', 2, 6, 18, 15); p.R('#c8c4b8', 2, 16, 18, 5); p.R('#22202e', 6, 7, 10, 2);
    p.R('#1e6a3a', 2, 11, 18, 1); p.R('#e8b830', 2, 12, 18, 1); p.R('#c8262c', 2, 13, 18, 1); p.R('#2a3a8a', 2, 14, 18, 1);
    p.R('#f4ecd8', 8, 2, 6, 5); p.L('#22202e', 9, 3, 12, 6); p.L('#22202e', 12, 3, 9, 6);
  });
  T('c28_tgt_ballot', 16, 30, p => {
    p.E('#ffe6a8', 8, 27, 6, 2.5, 0.35); p.A('#ffe6a8', 0.3, 4, 10, 8, 16); p.E('#ffe6a8', 8, 7, 3.5, 3.5, 0.5);
    p.R('#ffe6a8', 4, 10, 8, 1); p.R('#ffe6a8', 4, 25, 8, 1);
  }, true);
  T('c28_tgtok_ballot', 14, 12, p => {
    p.block('#f4ecd8', 1, 2, 12, 9); p.R('#c8c0a8', 1, 6, 12, 1);
    p.L('#1a1a22', 7, 3, 11, 9); p.L('#1a1a22', 11, 3, 7, 9); p.E('#7a5aa8', 3, 9, 1.4, 1.4);
  });

  // things for the three games: what a new nation sells and what it hopes to build
  const icon = (k, f) => T(k, 22, 22, p => { p.E('#120a1a', 11, 20, 9, 2, 0.32); f(p); });
  icon('c28_g_cocoa', p => { for (const [x, c] of [[7, '#c8702a'], [15, '#e0b040'], [11, '#a8502a']]) { p.E(c, x, 12, 4, 7); p.E(sh(c, 0.7), x - 1.5, 9, 1.4, 3); p.R(sh(c, -0.8), x, 4, 1, 3); } });
  icon('c28_g_coffee', p => { p.E('#7a5a3a', 11, 14, 8, 6); for (let i = -6; i < 7; i += 2) p.R('#5a4020', 11 + i, 11, 1, 7); for (const [x, y] of [[7, 9], [11, 8], [15, 9], [9, 6], [13, 6]]) { p.E('#4a2a18', x, y, 2, 1.5); p.R('#2a1810', x, y - 1, 1, 2); } });
  icon('c28_g_copper', p => { for (const [x, y] of [[3, 13], [11, 13], [7, 7]]) { p.block('#c87a3a', x, y, 9, 5); p.R('#f0b070', x + 1, y, 7, 1); p.R(sh('#c87a3a', -0.7), x, y + 4, 9, 1); } });
  icon('c28_g_oil', p => { p.block('#2a2a34', 6, 4, 10, 15); for (const y of [8, 14]) p.R('#1a1a22', 6, y, 10, 1); p.E('#3a3a44', 11, 4, 5, 1.6); p.E('#0a0a10', 15, 12, 2, 3); p.R('#e8b830', 8, 10, 6, 2); });
  icon('c28_g_factory', p => { p.block('#8a5a4a', 2, 9, 18, 10); for (let x = 2; x < 20; x += 6) { p.R('#6a4034', x, 6, 6, 3); p.R('#ffd080', x + 2, 12, 2, 3); } p.R('#5a4a44', 15, 1, 3, 8); p.E('#b8b0b8', 17, 1, 3, 1.6, 0.7); });
  icon('c28_g_school', p => { p.block('#d8c8a8', 3, 8, 16, 11); for (let j = 0; j < 6; j++) p.R(sh('#b8583a', 0.4 - j / 8), 2 + j, 8 - j, 18 - j * 2, 1); p.R('#5a3a22', 10, 13, 3, 6); p.R('#8ab0c8', 5, 11, 3, 3); p.R('#8ab0c8', 15, 11, 3, 3); p.R('#22202e', 10, 1, 1, 4); p.R('#c8262c', 11, 1, 3, 2); });
  icon('c28_g_road', p => { p.R('#4a4a52', 2, 6, 18, 12); p.R('#6a6a72', 2, 6, 18, 1); for (let x = 3; x < 20; x += 5) p.R('#e8d8a0', x, 12, 3, 1); p.block('#e8b830', 14, 2, 4, 4); });
  icon('c28_g_dam', p => { p.R('#3a6a8a', 2, 4, 18, 6); p.block('#a8a49c', 2, 9, 18, 8); for (let x = 4; x < 19; x += 4) p.R('#7a7670', x, 10, 2, 7); p.A('#8ad0ff', 0.8, 6, 16, 3, 3); p.A('#8ad0ff', 0.8, 13, 16, 3, 3); });
  icon('c28_g_clinic', p => { p.block('#ece4d4', 3, 6, 16, 13); p.R('#c8262c', 9, 8, 4, 9); p.R('#c8262c', 6, 11, 10, 3); p.R('#8a8a90', 3, 5, 16, 1); });
  icon('c28_g_army', p => { for (const x of [6, 11, 16]) { p.R('#5a6a3a', x - 2, 8, 5, 10); p.E('#c98a5e', x, 6, 2, 2); p.E('#4a5a2a', x, 4, 3, 1.6); p.R('#3a3a3a', x + 2, 2, 1, 10); } });
  icon('c28_g_wages', p => { for (const [x, y] of [[6, 14], [11, 15], [16, 14], [8, 9], [14, 9], [11, 4]]) { p.E('#c8a030', x, y, 3.5, 2.5); p.E('#f0d070', x - 1, y - 1, 1.6, 1); } });
  icon('c28_g_wheat', p => { for (let x = 4; x < 20; x += 3) { p.L('#c8a040', x, 19, x + 1, 6); p.E('#e8c860', x + 1, 6, 1.4, 3); } });
  icon('c28_g_family', p => { for (const [x, h, c] of [[5, 9, '#3a5a8a'], [11, 11, '#a83a3a'], [16, 7, '#3a7a4a']]) { p.R(c, x - 2, 19 - h, 5, h); p.E('#c98a5e', x, 19 - h - 2, 2, 2); } });
  icon('c28_g_snail', p => { for (const [x, y] of [[4, 6], [11, 12], [6, 17]]) { p.L('#7a5030', x, y, x + 3, y - 3); p.L('#7a5030', x + 3, y - 3, x + 6, y); p.L('#7a5030', x + 6, y, x + 9, y - 3); p.E('#d89a6a', x, y, 1.6, 1.6); } });

  // boss bullets: the tools of a mapmaker who never visited the land he cut up
  T('c28_b_ink', 8, 11, p => { p.E('#1a1a3a', 4, 7, 3.5, 3.5); for (let j = 0; j < 5; j++) p.R('#1a1a3a', 4 - j * 0.5, 1 + j, j + 1, 1); p.R('#6a6aa8', 2, 6, 1, 2); });
  T('c28_b_ruler', 16, 6, p => { p.R('#e8c060', 0, 1, 16, 4); for (let x = 1; x < 16; x += 2) p.R('#5a4020', x, 1, 1, x % 4 === 1 ? 2 : 1); p.R('#fff0b0', 0, 1, 16, 1); });
  T('c28_b_pin', 7, 11, p => { p.R('#c8c8d0', 3, 4, 1, 7); p.E('#c8262c', 3.5, 3, 3, 3); p.R('#ffb0a0', 2, 1, 1, 1); });
  T('c28_b_map', 12, 10, p => { p.block('#e8dcb8', 1, 1, 10, 8); p.R('#8ab070', 2, 2, 4, 3); p.R('#c8a060', 6, 4, 4, 4); p.L('#c8262c', 1, 1, 10, 8); p.L('#c8262c', 6, 1, 6, 8); });

  // The Border Drawer: a grey giant built of old colonial maps, ruler in one hand, red pen in the other.
  T('c28_borderdrawer', 72, 70, p => {
    p.E('#120a1a', 36, 66, 32, 4, 0.4);
    p.E('#ff4a3a', 36, 30, 34, 26, 0.08);
    // legs of rolled maps
    p.block('#b8ac88', 22, 46, 10, 18); p.block('#a89c78', 40, 46, 10, 18); p.R('#2a2a34', 20, 62, 14, 3); p.R('#2a2a34', 38, 62, 14, 3);
    // a body of folded maps, each colony a different flat colour
    p.block('#d8cca8', 16, 20, 40, 28);
    for (const [x, y, w, h, c] of [[18, 22, 12, 10, '#c88a6a'], [30, 22, 14, 8, '#8ab070'], [44, 22, 10, 12, '#d8b060'], [18, 32, 16, 14, '#a8a0c8'], [34, 30, 20, 16, '#c8a070']]) { p.R(c, x, y, w, h); p.A('#ffffff', 0.15, x, y, w, 1); }
    // dead straight borders drawn right across rivers and peoples
    p.L('#c8262c', 16, 30, 56, 30, 1); p.L('#c8262c', 34, 20, 34, 47, 1); p.L('#c8262c', 16, 40, 56, 24, 1);
    p.L('#3a6a9a', 18, 26, 30, 44, 1); p.L('#3a6a9a', 30, 44, 50, 38, 1);
    // depth: lit from the upper left, the right side and the lower body fall into shade, the head casts a shadow
    p.A('#ffffff', 0.25, 16, 20, 2, 28); p.A('#ffffff', 0.18, 16, 20, 40, 1);
    p.A('#1a0a2a', 0.32, 44, 20, 12, 28); p.A('#1a0a2a', 0.2, 16, 40, 40, 8); p.A('#1a0a2a', 0.3, 26, 20, 20, 3);
    for (const x of [22, 40]) { p.A('#ffffff', 0.22, x + 1, 46, 2, 16); p.A('#1a0a2a', 0.35, x + 7, 46, 3, 18); for (let y = 49; y < 62; y += 4) p.A('#5a4a30', 0.35, x, y, 10, 1); }
    p.A('#1a0a2a', 0.35, 20, 46, 32, 2);
    // head: a globe with a compass rose for a face and one red eye
    p.E('#3a4a6a', 36, 12, 10, 9); p.E('#4a6a8a', 34, 10, 6, 5, 0.6); p.E('#1a2238', 39, 15, 7, 5, 0.5); p.L('#d8cca8', 26, 12, 46, 12); p.L('#d8cca8', 36, 3, 36, 21);
    p.E('#fff4c0', 36, 12, 4, 4, 0.3); p.E('#ff3a3a', 36, 12, 5, 5, 0.25); p.E('#ff3a3a', 36, 12, 2, 2); p.R('#e8c060', 33, 1, 6, 2);
    // arms: the ruler and the pen
    p.L('#b8ac88', 16, 24, 6, 36, 3); p.R('#e8c060', 0, 34, 14, 4); for (let x = 1; x < 14; x += 2) p.R('#5a4020', x, 34, 1, 2);
    p.L('#b8ac88', 56, 24, 64, 14, 3); p.R('#c8262c', 63, 4, 3, 12); p.R('#e8e0d0', 63, 15, 3, 2); p.R('#2a1a1a', 64, 17, 1, 2);
    p.E('#c8262c', 65, 20, 2, 1.2, 0.8);
  });
}

// ---------------------------------------------------------------- minigame backdrops

// [top of sky, bottom of sky, what stands on the skyline, sun or moon colour]
const BACKS = {
  india: ['#e89a50', '#f8dca0', 'capital', '#fff0b0'],
  budget: ['#140c24', '#4a2a4a', 'slum', '#f0e8ff'],
  ghana: ['#2a3a6a', '#e8906a', 'palms', '#ffe0a0'],
  dam: ['#c8603a', '#f4c070', 'desert', '#fff4c0'],
  crowd: ['#0c0a18', '#3a1a2a', 'mosques', '#ff8a4a'],
  africa: ['#5a6a9a', '#f4c890', 'veld', '#fff0c0'],
};

function paintBacks(scene) {
  Object.entries(BACKS).forEach(([key, [top, bot, kind, sun]]) => tex(scene, 'c28_bg_' + key, 396, 218, p => {
    const { R, E, A, L } = p, a = rgb(top), b = rgb(bot);
    for (let y = 0; y < 218; y += 2) { const t = y / 218; R(hexOf(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t), 0, y, 396, 2); }
    const night = kind === 'slum' || kind === 'mosques';
    if (night) for (let i = 0; i < 40; i++) A('#ffffff', 0.3 + hash(i, 3) * 0.5, hash(i, 1) * 396, hash(i, 2) * 110, 1, 1);
    for (let r = 40; r > 8; r -= 6) E(sun, 320, 50, r, r, 0.07);
    E(sun, 320, 50, night ? 9 : 12, night ? 9 : 12, 0.85);
    // three layers of distance: the far one pale and hazy, the near one dark
    const far = hexOf(...rgb(bot).map(v => v * 0.78)), mid = hexOf(...rgb(bot).map(v => v * 0.45)), near = hexOf(...rgb(top).map(v => v * 0.35));
    for (let x = 0; x < 396; x += 2) R(far, x, 142 + Math.round(7 * Math.sin(x / 41) + 3 * Math.sin(x / 11)), 2, 80);
    for (let i = 0; i < 13; i++) {
      const x = i * 32 - 10, h = 22 + hash(i, 7) * 34;
      if (kind === 'desert') { for (let j = 0; j < h * 0.6; j++) R(mid, x - j * 1.4 + 16, 170 - h * 0.6 + j, j * 2.8 + 1, 1); continue; }
      if (kind === 'veld') {
        if (i % 4 === 1) { R(mid, x - 6, 150, 44, 30); for (let j = 0; j < 8; j++) R(mid, x - 6 - j, 150 + j, 44 + j * 2, 1); }
        else if (i % 3 === 0) { R(mid, x + 13, 156, 2, 16); E(mid, x + 14, 154, 12, 3); }
        else { R(mid, x, 162, 16, 10); R(sh(mid, 0.3), x - 1, 160, 18, 2); A('#ffd58a', 0.4, x + 6, 165, 2, 2); }
        continue;
      }
      if (kind === 'palms') { R(mid, x + 14, 168 - h - 10, 2, h + 10); for (let f = 0; f < 6; f++) L(mid, x + 15, 168 - h - 10, x + 15 + Math.cos(f) * 12 * (f % 2 ? 1 : -1), 168 - h - 6 + f, 2); if (i % 2) R(mid, x, 162, 22, 10); continue; }
      if (kind === 'slum') {
        if (i % 3 === 0) { R(mid, x, 168 - h - 40, 22, h + 50); for (let y = 132 - h; y < 166; y += 6) for (let k = x + 3; k < x + 20; k += 5) A(hash(k, y) > 0.5 ? '#ffd58a' : '#8ad0ff', 0.55, k, y, 2, 2); }
        else { R(mid, x, 166 - h * 0.3, 30, h * 0.3 + 12); A(hash(i, 9) > 0.5 ? '#ff5fa8' : '#5ff0ff', 0.6, x + 8, 168 - h * 0.3 - 4, 10, 2); }
        continue;
      }
      R(mid, x, 168 - h, 26, h + 10);
      if (kind === 'capital' && i % 3 === 1) { p.dome(mid, x + 13, 168 - h, 11); R(mid, x + 12, 168 - h - 18, 2, 6); }
      if (kind === 'mosques' && i % 3 === 1) { p.dome(mid, x + 13, 168 - h, 11); R(mid, x - 2, 168 - h - 40, 4, 48); E(mid, x, 168 - h - 42, 3, 3); }
      for (let y = 174 - h; y < 166; y += 9) A('#ffd58a', night ? 0.55 : 0.3, x + 5 + (i % 2) * 10, y, 3, 4);
    }
    R(near, 0, 178, 396, 40);
    if (kind === 'desert') { R('#3a6a8a', 0, 178, 396, 10); for (let x = 0; x < 396; x += 9) A('#a8d0e8', 0.6, x + hash(x, 4) * 6, 180 + hash(x, 5) * 6, 5, 1); }
    if (kind === 'mosques') for (const x of [40, 150, 270, 370]) { E('#ff8a3a', x, 178, 22, 14, 0.18); E('#ffd080', x, 180, 4, 5, 0.8); }
    if (kind === 'capital') for (let x = 0; x < 396; x += 18) { E('#3a5a2a', x, 176, 8, 5); }
    if (kind === 'veld') for (let x = 20; x < 396; x += 12) { R('#2a2430', x, 170, 3, 8); E('#2a2430', x + 1, 169, 1.6, 1.6); }
    A('#08060e', 0.42, 0, 0, 396, 218);
  }, true));
}

// ---------------------------------------------------------------- people

const KHADI = '#f1ece0';
// the white boat-shaped cap worn by Congress Party workers
const gcap = (P, E, o, back, k) => { P(KHADI, 6, 5, 12, 4); P('#d8d0c0', 6, 8, 12, 1, true); P('#ffffff', 7, 5, 10, 1, true); k.locks(); };
// a headwrap tied high, as worn in West Africa
const wrap = col => (P, E, o, back, k) => { E(col, 11.5, 5, 6.5, 4.5, false, 9); P(sh(col, 0.8), 8, 2, 7, 1, true); P(sh(col, -0.8), 6, 8, 12, 1, true); P(sh(col, 0.5), 15, 1, 3, 3, true); };
// a flat cloth cap of the factory and the dock
const flatcap = col => (P, E, o, back, k) => { E(col, 11.5, 7, 5.6, 3.2, false, 9); P(sh(col, -0.8), 7, 9, 13, 1, true); k.locks(); };
// a hard hat for the mine and the building site
const hardhat = col => (P, E, o, back, k) => { E(col, 11.5, 6.5, 6, 4, false, 9); P(col, 5, 9, 14, 1); P(sh(col, 0.9), 8, 4, 4, 1, true); k.locks(); };
// short hair for a modern man in a suit
const hairCut = col => (P, E, o, back, k) => { E(col, 11.5, 7.5, 5.8, 4, false, 9); if (!back) P(col, 7, 10, 2, 1); k.locks(); };

export const CAST = {
  c28_pilot: { skin: 'brown', tunic: '#7a5a3a', legs: '#4a4a3a', hat: 'cap', hatCol: '#5a3e28', collar: '#f0e4d0', item: 'scroll' },
  // India since 1947
  c28_aide: { skin: 'tan', robe: KHADI, hat: gcap, vest: '#5a6a3a', sash: '#e89a30', item: 'scroll' },
  c28_voter: { skin: 'brown', tunic: KHADI, legs: KHADI, hat: 'pagri', hatCol: '#e8a030', moustache: '#22202e', item: 'staff' },
  c28_engineer: { skin: 'brown', tunic: '#8ab0c8', legs: '#3a3a44', hat: hairCut('#1a1418'), collar: '#ffffff', item: 'book' },
  c28_veteran: { skin: 'tan', tunic: '#6a6a48', legs: '#5a5434', hat: 'pagri', hatCol: '#3a4a7a', beard: '#d8d0c0', item: 'staff' },
  c28_clerk: { skin: 'tan', tunic: '#d8d0b8', legs: '#3a3a44', hat: gcap, collar: '#ffffff', item: 'book' },
  c28_farmer: { skin: 'tan', tunic: KHADI, legs: KHADI, hat: 'pagri', hatCol: '#3a8a4a', beard: '#2a1c18', item: 'staff' },
  c28_landless: { skin: 'dark', tunic: '#8a7a5a', legs: '#c8b890', hat: 'turban', hatCol: '#d8cfb8', item: 'staff' },
  // the megacity
  c28_migrant: { skin: 'brown', tunic: '#7a6a5a', legs: '#4a4a52', hat: hairCut('#1a1418'), sash: '#c8262c', item: (P, E, o, ra) => { P('#a87a4a', ra, 16, 7, 6); P('#7a5a30', ra, 16, 7, 1, true); } },
  c28_mother: { skin: 'brown', robe: '#c83a6a', top: '#e8a030', hat: 'scarf', hatCol: '#c83a6a', sash: '#e8a030' },
  c28_vendor: { skin: 'tan', tunic: '#5a6a7a', legs: '#3a3a44', hat: flatcap('#4a4a52'), moustache: '#1a1418', item: 'tray' },
  c28_ranger: { skin: 'dark', tunic: '#4a6a3a', legs: '#4a5a3a', hat: 'brim', hatCol: '#6a7a4a', boots: '#2a1c18', item: 'staff' },
  c28_economist: { skin: 'pale', tunic: '#2a3a5a', legs: '#2a3a5a', hat: hairCut('#8a6a3a'), collar: '#ffffff', item: 'book' },
  c28_candidate: { skin: 'tan', robe: '#2a8a6a', top: '#e8c060', hat: 'longhair', sash: '#ffffff', item: 'scroll' },
  c28_writer: { skin: 'dark', tunic: '#7a3a2a', legs: '#2a2a34', hat: hairCut('#1a1418'), collar: '#e8c060', item: 'book' },
  // Ghana, 1957 to 1966
  c28_cpp: { skin: 'dark', robe: '#e8b830', vest: '#1e6a3a', sash: '#c8262c', hat: hairCut('#1a1418'), item: 'scroll' },
  c28_cocoafarmer: { skin: 'dark', tunic: '#a87a4a', legs: '#5a4a3a', hat: wrap('#3a6a3a'), item: 'staff' },
  c28_rival: { skin: 'dark', tunic: '#5a5a62', legs: '#3a3a44', hat: hairCut('#3a3a3a'), collar: '#ffffff' },
  c28_mp: { skin: 'dark', robe: '#1e6a3a', sash: '#e8b830', trim: '#c8262c', hat: hairCut('#1a1418'), item: 'book' },
  c28_sculptor: { skin: 'dark', tunic: '#c8b890', legs: '#6a5a4a', hat: wrap('#a83a2a'), item: 'hammer' },
  c28_teacher: { skin: 'dark', robe: '#3a5aa8', top: '#e8b830', hat: wrap('#e8b830'), item: 'book' },
  // Egypt, 1952 to 1970
  c28_officer: { skin: 'tan', tunic: '#a89a6a', legs: '#8a7a4a', hat: 'cap', hatCol: '#8a7a4a', moustache: '#1a1418', boots: '#2a1c18', collar: '#c8262c', item: 'sword' },
  c28_brother: { skin: 'tan', robe: '#e8e0d0', hat: 'cap', hatCol: '#ffffff', beard: '#2a1c18', item: 'book' },
  c28_govclerk: { skin: 'tan', tunic: '#8a8a78', legs: '#4a4a44', hat: 'cap', hatCol: '#8a1e2a', moustache: '#1a1418', collar: '#ffffff', item: 'scroll' },
  c28_fellah: { skin: 'brown', robe: '#5a6a8a', hat: 'turban', hatCol: '#e8e0d0', moustache: '#2a1c18', item: 'staff' },
  c28_damengineer: { skin: 'tan', tunic: '#c8b890', legs: '#5a5a4a', hat: hardhat('#e8e0d0'), moustache: '#1a1418', item: 'scroll' },
  c28_student: { skin: 'tan', tunic: '#ffffff', legs: '#3a3a44', hat: hairCut('#1a1418'), item: 'book' },
  c28_cairene: { skin: 'tan', robe: '#7a6a5a', hat: 'cap', hatCol: '#8a1e2a', moustache: '#1a1418' },
  // Iran, 1978 to 1979
  c28_merchant: { skin: 'pale', robe: '#4a3a3a', vest: '#2a2a2a', hat: 'bald', beard: '#5a5a5a', item: 'tray' },
  c28_mullah: { skin: 'pale', robe: '#5a4a3a', vest: '#2a2a2a', hat: 'turban', hatCol: '#e8e0d0', beard: '#2a1c18', item: 'book' },
  c28_soldier: { skin: 'pale', tunic: '#5a6a3a', legs: '#4a5a2a', hat: hardhat('#4a5a2a'), boots: '#1a1a1a', item: 'musket' },
  c28_irstudent: { skin: 'pale', tunic: '#3a4a6a', legs: '#2a2a34', hat: 'longhair', hair: '#2a1c18', item: 'book' },
  c28_worker: { skin: 'pale', tunic: '#7a6a5a', legs: '#3a3a44', hat: flatcap('#3a3a3a'), moustache: '#2a1c18', item: 'hammer' },
  c28_oilman: { skin: 'pale', tunic: '#3a5a7a', legs: '#2a3a5a', hat: hardhat('#e8a030'), moustache: '#2a1c18' },
  c28_marcher: { skin: 'pale', tunic: '#2a2a30', legs: '#2a2a30', hat: hairCut('#1a1418'), beard: '#1a1418' },
  // South Africa, 1948 to 1994
  c28_elder: { skin: 'dark', robe: '#8a3a6a', top: '#e8b830', hat: 'scarf', hatCol: '#3a6aa8', item: 'staff' },
  c28_miner: { skin: 'dark', tunic: '#4a5a6a', legs: '#3a3a44', hat: hardhat('#e8c040'), boots: '#2a1c18', item: 'hammer' },
  c28_sastudent: { skin: 'dark', tunic: '#e8e0d0', legs: '#2a2a34', hat: hairCut('#1a1418'), sash: '#1e6a3a', item: 'scroll' },
  c28_prisoner: { skin: 'dark', tunic: '#8a8a7a', legs: '#6a6a5a', hat: hairCut('#d8d0c0'), item: 'book' },
  c28_teacher2: { skin: 'brown', robe: '#2a6a5a', top: '#ffffff', hat: 'longhair', hair: '#1a1418', item: 'book' },
  c28_pollofficer: { skin: 'dark', tunic: '#2a3a8a', legs: '#2a2a34', hat: hairCut('#1a1418'), collar: '#e8b830', vest: '#e8b830', item: 'scroll' },
  c28_afrikaner: { skin: 'fair', tunic: '#8a7a5a', legs: '#5a4a3a', hat: 'brim', hatCol: '#a8906a', beard: '#c8a070', boots: '#3a2a1a' },
  // crowds
  c28_queuer: { skin: 'brown', tunic: '#6a6a7a', legs: '#3a3a44', hat: hairCut('#1a1418') },
  c28_celebrant: { skin: 'dark', robe: '#e8b830', sash: '#c8262c', vest: '#1e6a3a', hat: hairCut('#1a1418') },
  c28_queuer2: { skin: 'dark', robe: '#a83a3a', top: '#e8e0d0', hat: 'scarf', hatCol: '#e8b830' },
};
// Walking figures that match the dialogue faces (sex, age, skin, headwear).
Object.assign(CAST, {
  c28_grandmotherinthequeue: { ...CAST.c28_elder, old: true },
  c28_oldworshipper: { skin: 'tan', robe: '#8a7a60', hat: 'cap', hatCol: '#f4f1e8', beard: '#d8d8d8', beard2: 1, old: true, item: 'staff' },
  c28_machineworker: { ...CAST.c28_worker, skin: 'brown' },
  c28_tailor: { ...CAST.c28_worker, old: true },
  c28_jailedrival: { ...CAST.c28_rival, old: true },
  c28_memberforcongress: { ...CAST.c28_aide, old: true },
  c28_ticketseller: { ...CAST.c28_vendor, old: true },
  c28_worriedmember: { ...CAST.c28_mp, old: true },
  c28_teahousekeeper: { ...CAST.c28_merchant, old: true },
  c28_minerswife: { ...CAST.c28_mother, old: true },
  c28_landless: { ...CAST.c28_landless, old: true },
  c28_cocoafarmer: { ...CAST.c28_cocoafarmer, old: true },
  c28_fellah: { ...CAST.c28_fellah, old: true },
  c28_prisoner: { ...CAST.c28_prisoner, old: true },
  c28_student: { ...CAST.c28_student, tresses: '#1a1018' }
});

export function paintArt(scene) {
  for (const k in BUILDINGS) paintBuilding(scene, k, ...BUILDINGS[k]);   // painted first, so they stand in for the older pictures below
  const T = (k, w, h, f, n) => tex(scene, k, w, h, f, n);
  lampPost(T);
  paintDelhi(T);
  paintMegacity(T);
  paintAccra(T);
  paintCairo(T);
  paintTehran(T);
  paintSouthAfrica(T);
  paintSmall(scene);
  paintClutter(T);
  paintBacks(scene);
  paintPeople(scene, CAST);
}

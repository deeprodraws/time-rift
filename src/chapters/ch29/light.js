// Chapter 29's light and shade, so each place has depth instead of looking flat:
//   - raised ground (kerbs, decks, plinths, snow banks) gets a lit lip and a
//     dark front face, with a soft shadow at its foot
//   - every building, wall and prop casts a shadow shaped like itself, baked
//     into the ground once, darkest where it touches
//   - people and the hero cast their own moving shadows
//   - a light map darkens each place to its time of day, with real pools of
//     light round lamps, lanterns, furnaces and lit windows, plus warm halos
//   - day places get low sun from the upper left and a cooler far corner
//   - a few dark foreground pieces drift past the camera faster than the map
// All of it is painted once per area, so it costs nothing per frame except
// the shadows that follow moving people.
import { tex, hash } from './art.js';
import { TILE } from '../../core/tiles.js';
import { W, H } from '../../config.js';

const T = TILE;

// sh: shadow slant [x per pixel of height, y per pixel of height, darkness].
// dark: night colour and how dark the place is away from lights.
// sun: warm light from the upper left [r, g, b, strength]. vig: dark edges.
export const LIGHT = {
  tokyo: { sh: [0.9, 0.3, 0.46], dark: [44, 22, 44], a: 0.06, vig: 0.34, sun: [255, 190, 120, 0.34], warm: 1 },
  quemoy: { sh: [1.0, 0.26, 0.48], dark: [26, 20, 52], a: 0.3, vig: 0.4, sun: [255, 150, 110, 0.2], warm: 1 },
  shipyard: { sh: [0.5, 0.24, 0.44], dark: [10, 16, 38], a: 0.46, vig: 0.42, warm: 1 },
  commune: { sh: [0.55, 0.3, 0.42], dark: [40, 36, 20], a: 0.03, vig: 0.32, sun: [255, 240, 190, 0.2] },
  beijing: { sh: [0.7, 0.3, 0.44], dark: [34, 26, 30], a: 0.05, vig: 0.34, sun: [255, 226, 176, 0.22] },
  vietnam: { sh: [0.6, 0.28, 0.4], dark: [20, 40, 36], a: 0.18, vig: 0.38, sun: [230, 240, 220, 0.16], warm: 1 },
};

// How high each kind of ground stands. A step down shows a front face.
const LEVEL = {
  tokyo: { ',': 1, m: 2, s: 1 },
  quemoy: { '.': 2, _: 0, ',': 1, '~': 0, v: 0 },
  shipyard: { '.': 5, _: 3, r: 3, s: 4, g: 1, f: 2, d: 0 },
  commune: { a: 6, g: 4, d: 2, '.': 0, ',': 0, '~': 1, s: 5, f: 3, '=': 1 },
  beijing: { ',': 1 },
  vietnam: { m: 6, g: 4, f: 4, '.': 2, ',': 2, v: 0, s: 5 },
};

// Things that give off light: [key test, height from the foot, radius, strength].
// [key test, height from the foot, radius, strength, height of the halo, halo kind]
const LAMPS = [
  [/streetlamp/, 0.2, 66, 0.9, 0.92], [/palacelamp/, 0.2, 54, 0.8, 0.9], [/fieldlamp/, 0.2, 56, 0.85, 0.9],
  [/floodlight/, 0.2, 96, 1, 0.94], [/gantry/, 0.45, 120, 0.9, 0.86], [/lantern/, 0.3, 40, 0.8, 0.7], [/furnace/, 0.2, 70, 1, 0.45, 'fire'],
  [/kitchen/, 0.2, 52, 0.85, 0.35, 'fire'], [/radiohut/, 0.4, 30, 0.5], [/teastall/, 0.5, 30, 0.45], [/shrine/, 0.3, 26, 0.35],
];

function pixels(S, key) {
  const t = S.textures.get(key), cv = t.getSourceImage(), ctx = cv.getContext('2d');
  const im = ctx.getImageData(0, 0, cv.width, cv.height);
  return { d: im.data, w: cv.width, h: cv.height, put() { ctx.putImageData(im, 0, 0); if (t.refresh) t.refresh(); } };
}

// Spread one sprite's outline onto a mask of the ground, slanted by the light.
function project(mask, MW, MH, key, S, left, foot, [kx, ky, a]) {
  if (!S.textures.exists(key)) return;
  const { d, w, h } = pixels(S, key);
  for (let y = 0; y < h; y++) {
    const z = h - 1 - y, oy = Math.round(foot - 1 + z * ky);
    if (oy < 0 || oy >= MH) continue;
    const v = z < 3 ? Math.min(0.85, a * 1.6) : a;     // darkest where it touches the ground
    for (let x = 0; x < w; x++) {
      if (d[(y * w + x) * 4 + 3] < 120) continue;
      const ox = Math.round(left + x + z * kx);
      if (ox < 0 || ox >= MW) continue;
      const i = oy * MW + ox;
      if (mask[i] < v) mask[i] = v;
    }
  }
}

const darken = (d, k, f) => { d[k] *= f; d[k + 1] *= f; d[k + 2] *= f; };
const lift = (d, k, f) => { d[k] += (255 - d[k]) * f; d[k + 1] += (255 - d[k + 1]) * f; d[k + 2] += (255 - d[k + 2]) * f; };

// Called by paintGround after the tiles are down: relief, then cast shadows.
export function shadeGround(S, id, c, key, wallKey) {
  const rows = S.world.areas[id].map, look = LEVEL[id] || {};
  const g = pixels(S, key), { d, w: MW, h: MH } = g;
  const known = new Set(Object.keys(look));
  const ground = (x, y) => {
    const row = rows[Math.max(0, Math.min(rows.length - 1, y))];
    x = Math.max(0, Math.min(row.length - 1, x));
    let ch = row[x];
    for (let k = x - 1; !(ch in look) && k >= 0 && !/[.,:_~rsv]/.test(ch); k--) ch = row[k];
    return known.has(ch) ? look[ch] : 0;
  };
  const px = (x, y) => (y * MW + x) * 4;

  // 1. relief: a lit lip on top, a dark face below, a soft shadow at its foot
  for (let ty = 0; ty < rows.length; ty++) for (let tx = 0; tx < rows[0].length; tx++) {
    const L = ground(tx, ty);
    const below = ty + 1 < rows.length ? ground(tx, ty + 1) : L;
    const right = tx + 1 < rows[0].length ? ground(tx + 1, ty) : L;
    const left = tx > 0 ? ground(tx - 1, ty) : L;
    const X = tx * T, Y = ty * T;
    if (below < L) {
      const fh = Math.min(7, 3 * (L - below));
      for (let i = 0; i < T; i++) {
        lift(d, px(X + i, Y + T - 1), 0.22);                     // the lit edge
        for (let j = 0; j < fh; j++) {                            // the front face, copied down and shaded
          const k = px(X + i, Y + T + j);
          if (Y + T + j >= MH) break;
          const s = px(X + i, Y + T - 2 - (j % 2));
          d[k] = d[s] * 0.58; d[k + 1] = d[s + 1] * 0.56; d[k + 2] = d[s + 2] * 0.62;
          if (j === fh - 1) darken(d, k, 0.7);
        }
        for (let j = 0; j < 6; j++) if (Y + T + fh + j < MH && X + i + 2 < MW) darken(d, px(X + i + 2, Y + T + fh + j), 0.6 + j * 0.07);
      }
    }
    if (right < L) for (let j = 0; j < T; j++) {
      darken(d, px(X + T - 1, Y + j), 0.68);
      const sw = Math.min(8, 3 * (L - right));
      for (let i = 0; i < sw; i++) if (X + T + i < MW) darken(d, px(X + T + i, Y + j), 0.62 + i * (0.36 / sw));
    }
    if (left < L) for (let j = 0; j < T; j++) lift(d, px(X, Y + j), 0.14);
  }

  // shallow water by the shore is lighter and greener, deep water darker
  if (look['~'] !== undefined) {
    const wet = (x, y) => { const r = rows[y]; return r && r[x] === '~'; };
    for (let ty = 0; ty < rows.length; ty++) for (let tx = 0; tx < rows[0].length; tx++) {
      if (!wet(tx, ty)) continue;
      for (let j = 0; j < T; j++) for (let i = 0; i < T; i++) {
        let best = 40;
        for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (!wet(tx + dx, ty + dy) && rows[ty + dy]) {
          const ex = Math.max(0, Math.abs((tx + dx) * T + 8 - (tx * T + i)) - 8), ey = Math.max(0, Math.abs((ty + dy) * T + 8 - (ty * T + j)) - 8);
          best = Math.min(best, Math.hypot(ex, ey));
        }
        const k = px(tx * T + i, ty * T + j), f = Math.max(0, 1 - best / 26);
        d[k] += (60 - d[k]) * f * 0.45; d[k + 1] += (150 - d[k + 1]) * f * 0.45; d[k + 2] += (150 - d[k + 2]) * f * 0.35;
        if (f === 0) darken(d, k, 0.86);
      }
    }
  }

  // 2. cast shadows of walls and everything standing
  const mask = new Float32Array(MW * MH), sh = LIGHT[id].sh;
  // walls are seen from above, so they throw one solid band of shade, not their pattern
  const E = 14;
  for (const [, x, y, ww, hh] of c.walls || []) {
    for (let z = 0; z <= E; z++) {
      const v = z < 3 ? Math.min(0.85, sh[2] * 1.6) : sh[2] * (1 - z / (E * 2.2));
      const ox = Math.round(z * sh[0]), oy = Math.round(z * sh[1]);
      for (let yy = y * T + oy; yy < Math.min(MH, (y + hh) * T + oy); yy++) for (let xx = x * T + ox; xx < Math.min(MW, (x + ww) * T + ox); xx++) {
        const i = yy * MW + xx;
        if (mask[i] < v) mask[i] = v;
      }
    }
  }
  for (const [k, x, y, o] of c.decor || []) {
    if ((o && o.flat) || !S.textures.exists(k)) continue;
    const wd = S.textures.get(k).getSourceImage().width;
    project(mask, MW, MH, k, S, x * T + 8 + ((o && o.dx) || 0) - wd / 2, y * T + 16, sh);
  }
  const [sr, sg, sb] = id === 'shipyard' ? [6, 8, 22] : id === 'vietnam' ? [14, 28, 30] : id === 'commune' ? [34, 40, 30] : [24, 14, 34];
  for (let i = 0; i < mask.length; i++) {
    const a = mask[i];
    if (!a) continue;
    const k = i * 4;
    d[k] = d[k] * (1 - a) + sr * a; d[k + 1] = d[k + 1] * (1 - a) + sg * a; d[k + 2] = d[k + 2] * (1 - a) + sb * a;
  }
  g.put();
}

// The shadow of one sprite on its own, for people who move. Its top left goes
// at (foot x - width / 2, foot y - 1).
export function castShadow(S, key, id) {
  const ck = key + '_cs_' + id;
  if (S.textures.exists(ck) || !S.textures.exists(key)) return S.textures.exists(ck) ? ck : null;
  const { d, w, h } = pixels(S, key), [kx, ky, a] = LIGHT[id].sh;
  const cw = Math.ceil(w + h * kx) + 1, ch = Math.ceil(h * ky) + 2;
  tex(S, ck, cw, ch, ({ c }) => {
    const out = c.getImageData(0, 0, cw, ch), o = out.data;
    for (let y = 0; y < h; y++) {
      const z = h - 1 - y, oy = Math.round(z * ky);
      for (let x = 0; x < w; x++) {
        if (d[(y * w + x) * 4 + 3] < 120) continue;
        const k = (oy * cw + Math.round(x + z * kx)) * 4;
        o[k] = 10; o[k + 1] = 8; o[k + 2] = 20; o[k + 3] = Math.max(o[k + 3], 255 * (z < 3 ? Math.min(0.85, a * 1.6) : a));
      }
    }
    c.putImageData(out, 0, 0);
  }, true);
  return ck;
}

// Halos: warm for lamps and windows, orange for fire.
export function glowArt(S) {
  const g = (k, a, b) => tex(S, k, 64, 64, ({ E }) => { for (let r = 30; r > 2; r -= 3) E(a, 32, 32, r, r * 0.8, 0.07); E(b, 32, 32, 3, 2.5); }, true);
  g('c29_glow_warm', '#ffb060', '#fff0c8');
  g('c29_glow_fire', '#ff6a1a', '#ffd890');
  g('c29_glow_win', '#ffc070', '#ffe8b0');
  tex(S, 'c29_glow_pool', 64, 64, ({ E }) => { for (let r = 30; r > 2; r -= 3) E('#ffb060', 32, 32, r, r * 0.8, 0.07); }, true);   // a pool on the ground: no hot core, so it never shows as a block when scaled up
}

// Every light in an area: [x, y, radius, strength, warm halo?, halo y]
export function lightsOf(S, id, c) {
  const out = [];
  for (const [k, x, y, o] of c.decor || []) {
    if (!S.textures.exists(k)) continue;
    const src = S.textures.get(k).getSourceImage(), fx = x * T + 8 + ((o && o.dx) || 0), fy = y * T + 16;
    for (const [re, up, r, s, head, kind] of LAMPS) if (re.test(k) && r) out.push([fx, fy - src.height * up + 4, r, s, kind || true, head ? fy - src.height * head : fy - src.height * up + 4]);
    // lit windows and lanterns: bright warm pixels in the sprite
    if (LIGHT[id].warm && !(o && o.flat) && !/hull|crane|cars|jeep|tractor|furnace|kitchen|floodlight|lamp|lantern|gate|banner|boat|crates/.test(k)) {
      const { d, w, h } = pixels(S, k), seen = new Set();
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        const q = (j * w + i) * 4;
        if (d[q + 3] < 200 || d[q] < 215 || d[q + 1] < 170 || d[q + 2] > 160 || d[q] - d[q + 2] < 80) continue;
        const b = ((j / 10) | 0) * 100 + ((i / 10) | 0);
        if (seen.has(b)) continue;
        seen.add(b);
        out.push([fx - w / 2 + i, fy - h + j, 24, 0.6, 'win']);
      }
    }
  }
  for (const [kind, x, y] of c.moving || []) if (kind === 'fire') out.push([x * T + 8, y * T + 8, 96, 1, 'fire']);
  return out;
}

// The dark of the place, with holes where light falls. Dithered in steps, so
// it reads as pixel art and not as a smooth gradient.
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
export function lightMap(S, id, c) {
  const key = 'c29_light_' + id;
  if (S.textures.exists(key)) return key;
  const rows = S.world.areas[id].map, MW = rows[0].length * T, MH = rows.length * T;
  const cfg = LIGHT[id], al = new Float32Array(MW * MH);
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
    const ex = Math.min(x, MW - 1 - x) / 40, ey = Math.min(y, MH - 1 - y) / 34;   // darker toward the walls
    const edge = Math.max(0, 1 - Math.min(ex, ey, 1));
    al[y * MW + x] = Math.min(0.92, cfg.a + 0.16 * edge * edge);
  }
  for (const [lx, ly, r, s] of lightsOf(S, id, c)) {
    const x0 = Math.max(0, (lx - r) | 0), x1 = Math.min(MW - 1, (lx + r) | 0), y0 = Math.max(0, (ly - r * 0.7) | 0), y1 = Math.min(MH - 1, (ly + r * 0.7) | 0);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const dx = (x - lx) / r, dy = (y - ly) / (r * 0.7), dd = Math.sqrt(dx * dx + dy * dy);
      if (dd >= 1) continue;
      const f = (1 - dd) * (1 - dd) * (3 - 2 * (1 - dd)) * s;   // smooth falloff
      al[y * MW + x] *= 1 - Math.min(1, f);
    }
  }
  const [dr, dg, db] = cfg.dark;
  tex(S, key, MW, MH, ({ c: cx }) => {
    const im = cx.getImageData(0, 0, MW, MH), o = im.data;
    for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
      const v = al[y * MW + x], step = Math.floor(v * 14 + BAYER[(y & 3) * 4 + (x & 3)]) / 14;
      const k = (y * MW + x) * 4;
      o[k] = dr; o[k + 1] = dg; o[k + 2] = db; o[k + 3] = Math.round(Math.max(0, step) * 255);
    }
    cx.putImageData(im, 0, 0);
  }, true);
  return key;
}

// Low sun for the day places: warm on the upper left, nothing at the far corner.
export function sunMap(S, id) {
  const cfg = LIGHT[id];
  if (!cfg.sun) return null;
  const key = 'c29_sun_' + id;
  if (S.textures.exists(key)) return key;
  const rows = S.world.areas[id].map, MW = rows[0].length * T, MH = rows.length * T, [r, g, b, s] = cfg.sun;
  tex(S, key, MW, MH, ({ c: cx }) => {
    const im = cx.getImageData(0, 0, MW, MH), o = im.data;
    for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
      const t = Math.max(0, 1 - (x / MW * 0.6 + y / MH * 0.7));
      const v = Math.floor(t * t * s * 16 + BAYER[(y & 3) * 4 + (x & 3)]) / 16;
      const k = (y * MW + x) * 4;
      o[k] = r; o[k + 1] = g; o[k + 2] = b; o[k + 3] = Math.round(v * 255);
    }
    cx.putImageData(im, 0, 0);
  }, true);
  return key;
}

// The dark round the edge of the screen.
export function vignette(S) {
  const key = 'c29_vig';
  if (S.textures.exists(key)) return key;
  tex(S, key, W, H - 31, ({ c: cx }) => {
    const w = W, h = H - 31, im = cx.getImageData(0, 0, w, h), o = im.data;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const nx = (x / w - 0.5) * 2, ny = (y / h - 0.5) * 2, dd = Math.sqrt(nx * nx * 0.8 + ny * ny);
      const v = Math.max(0, Math.min(1, (dd - 0.62) / 0.7));
      const k = (y * w + x) * 4;
      o[k] = o[k + 1] = o[k + 2] = 255;
      o[k + 3] = Math.round(Math.floor(v * v * 10 + BAYER[(y & 3) * 4 + (x & 3)]) / 10 * 255);
    }
    cx.putImageData(im, 0, 0);
  }, true);
  return key;
}

// ---------------------------------------------------------------- foreground

// Dark shapes close to the camera. They slide past faster than the map.
function fgArt(S) {
  const t = (k, w, h, f) => tex(S, k, w, h, f, true);
  const INK = '#0a0a10', RIM = '#24242e';
  t('c29_fg_bags', 96, 34, ({ E, R }) => {
    for (let i = 0; i < 7; i++) { const x = 8 + i * 13, y = 26 - (i % 2) * 2; E(INK, x, y, 9, 6); E(RIM, x - 2, y - 4, 5, 1.5); }
    for (let i = 0; i < 5; i++) { const x = 15 + i * 15, y = 16; E(INK, x, y, 9, 6); E(RIM, x - 2, y - 4, 5, 1.5); }
    R(INK, 0, 28, 96, 6);
  });
  t('c29_fg_rubble', 110, 44, ({ E, R, L }) => {
    E(INK, 55, 40, 54, 12); R(INK, 20, 14, 10, 26); R(RIM, 20, 14, 10, 1); R(INK, 34, 22, 7, 18);
    L(INK, 50, 40, 86, 6, 3); L(RIM, 50, 38, 86, 4, 1); for (let i = 0; i < 9; i++) R(INK, 60 + hash(i, 4) * 40, 26 + hash(i, 5) * 10, 4 + hash(i, 6) * 5, 3);
  });
  t('c29_fg_wire', 130, 34, ({ R, L }) => {
    for (const x of [6, 64, 122]) { R(INK, x, 4, 3, 30); R(RIM, x, 4, 1, 30); }
    for (let i = 0; i < 130; i++) { const y = 14 + Math.sin(i / 4) * 6 + Math.sin(i / 23) * 3; R(INK, i, y, 1, 2); if (i % 7 === 0) { R(INK, i - 1, y - 2, 3, 1); R(INK, i, y - 3, 1, 3); } }
    L(INK, 0, 28, 130, 26, 1);
  });
  t('c29_fg_frond', 120, 64, ({ L, E }) => {
    for (let f = 0; f < 6; f++) {
      const ang = -0.3 + f * 0.42, len = 46 + (f % 3) * 10;
      for (let s = 0; s < len; s++) {
        const x = 8 + Math.cos(ang) * s, y = 4 + Math.sin(ang) * s * 0.9 + (s * s) / 140;
        E(INK, x, y, 1.6, 1.6);
        if (s % 3 === 0 && s > 6) { L(INK, x, y, x + Math.cos(ang + 1.2) * 7, y + 6, 1); L(INK, x, y, x + Math.cos(ang - 1.2) * 7, y + 7, 1); }
      }
    }
    E(INK, 6, 4, 7, 5);
  });
  t('c29_fg_branch', 110, 54, ({ E }) => {
    for (let i = 0; i < 28; i++) E(i % 4 ? INK : '#12161a', 6 + hash(i, 1) * 96, 4 + hash(i, 2) * 30 + (hash(i, 1) * 96) / 10, 6 + hash(i, 3) * 8, 4 + hash(i, 4) * 5);
  });
  t('c29_fg_bunting', 220, 26, ({ R }) => {
    const cols = ['#c8262c', '#e8c040', '#c8262c', '#a81e22'];
    for (let x = 0; x < 220; x++) R('#1a1410', x, 3 + Math.round(Math.sin(x / 220 * Math.PI) * 10), 1, 1);
    for (let i = 0; i < 18; i++) {
      const x = 6 + i * 12, y = 4 + Math.round(Math.sin(x / 220 * Math.PI) * 10);
      for (let j = 0; j < 8; j++) R(cols[i % 4], x + j / 2, y + j, 8 - j, 1);
      R('#000000', x + 4, y + 1, 4, 6);   // the near side in shade
    }
  });
}

function fgMore(S) {
  const t = (k, w, h, f) => tex(S, k, w, h, f, true);
  const INK = '#0a0a10', RIM = '#24242e';
  t('c29_fg_chain', 40, 120, ({ R, E }) => {   // a crane hook hanging on its chain
    for (let y = 0; y < 96; y += 4) { R(INK, 18, y, 4, 3); R(RIM, 18, y, 1, 3); R(INK, 19, y + 2, 2, 3); }
    R(INK, 12, 96, 16, 8); R(RIM, 12, 96, 16, 1); E(INK, 20, 112, 8, 7); E('#000000', 22, 110, 3, 3);
  });
  t('c29_fg_girder', 300, 30, ({ R, L }) => {   // a crane arm swinging past close to the camera
    R(INK, 0, 4, 300, 4); R(INK, 0, 22, 300, 4); R(RIM, 0, 4, 300, 1);
    for (let x = 0; x < 300; x += 12) { L(INK, x, 6, x + 6, 24, 2); L(INK, x + 6, 24, x + 12, 6, 2); }
    R(INK, 140, 0, 24, 30); R(RIM, 140, 0, 24, 1);
  });
  t('c29_fg_reeds', 120, 52, ({ R, L }) => {   // rice stalks at the paddy edge, heavy with grain
    for (let i = 0; i < 34; i++) { const x = 3 + i * 3.4 + hash(i, 1) * 3, h = 26 + hash(i, 2) * 22, lean = (hash(i, 3) - 0.3) * 10;
      L(INK, x, 52, x + lean, 52 - h, 1); for (let j = 0; j < 5; j++) R(i % 3 ? INK : RIM, x + lean * (1 - j / 10) - 1, 52 - h + j * 3, 2, 2); }
    R(INK, 0, 46, 120, 6);
  });
  t('c29_fg_pine', 130, 70, ({ E, L, R }) => {   // the end of a pine bough, needles in dark clumps
    L(INK, 0, 4, 60, 14, 4); L(INK, 60, 14, 118, 30, 3); L(INK, 40, 11, 70, 34, 2);
    const clump = (cx, cy, r) => { E(INK, cx, cy, r * 1.6, r); for (let k = -r * 1.4; k <= r * 1.4; k += 2) R(INK, cx + k, cy + r - 1, 1, 3 + ((k * 7) & 3)); E(RIM, cx - r * 0.6, cy - r * 0.5, r * 0.7, 1); };
    clump(14, 12, 8); clump(34, 18, 9); clump(56, 14, 7); clump(70, 34, 8); clump(88, 26, 9); clump(110, 32, 8); clump(46, 28, 6);
  });
}

const FG = {
  tokyo: [['c29_fg_pine', 'top', 0.0], ['c29_fg_rubble', 'bottom', 0.55], ['c29_fg_pine', 'top', 0.97, 1]],
  quemoy: [['c29_fg_bags', 'bottom', 0.08], ['c29_fg_wire', 'bottom', 0.55], ['c29_fg_bags', 'bottom', 0.95]],
  shipyard: [['c29_fg_chain', 'top', 0.18], ['c29_fg_girder', 'top', 0.5], ['c29_fg_rubble', 'bottom', 0.62], ['c29_fg_chain', 'top', 0.88]],
  commune: [['c29_fg_reeds', 'bottom', 0.06], ['c29_fg_pine', 'top', 0.97, 1], ['c29_fg_reeds', 'bottom', 0.7]],
  beijing: [['c29_fg_bunting', 'top', 0.28], ['c29_fg_bunting', 'top', 0.72], ['c29_fg_pine', 'top', 0.0]],
  vietnam: [['c29_fg_frond', 'top', 0.02], ['c29_fg_frond', 'top', 0.72, 1], ['c29_fg_frond', 'bottom', 0.4]],
};
export const PARALLAX = 1.25;

// Where each foreground piece sits in "parallax space": screen x = (fx - camX * PARALLAX) * zoom.
export function foregroundPlan(S, id, VW, VH) {
  fgArt(S); fgMore(S);
  const rows = S.world.areas[id].map, MW = rows[0].length * T, MH = rows.length * T;
  const spanX = Math.max(0, MW - VW) * PARALLAX + VW, botY = Math.max(0, MH - VH) * PARALLAX + VH;
  return (FG[id] || []).map(([key, where, fx, flip]) => {
    const w = S.textures.get(key).getSourceImage().width;
    return { key, flip: !!flip, x: Math.round(fx * (spanX - w) + w / 2), y: where === 'top' ? 16 : botY - 14, top: where === 'top' };
  });
}

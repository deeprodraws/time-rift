// The streets of Ur at night (chapter 1's cart race), and the view that draws them.
// Everything is painted once, bright, and dimmed while drawing: the torches light the
// road as you pass. The view is drawn from behind the cart into one small picture
// (480x270), so near and far things share the same pixels. 1 unit = 1 pixel at the cart.
import { canvasTex, painter, sh, mixc, rgb, rng, LINE } from '../../fight/paint.js';
import { makePerson } from '../../core/people.js';

export const HOR = 120, CAMH = 118, F = 170;           // horizon line, camera height, distance from camera to your cart
export const EDGE = 176, WALLX = 232, LANES = [-136, 0, 136], FAR = 4200;
export const HUES = ['#2f74e8', '#dc3c3c', '#f2b52c'], SHAPES = ['circle', 'triangle', 'square'], TEAM = ['#38b8c4', '#e06a9a', '#9a6ae0', '#6ab850'];
const WL = 1024, WH = 200, TORCH = 640;                // a wall picture is this long and tall; a torch every 640 on each side
const hash = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

// The three signs, so nobody has to tell the colors apart. s: half size
export function emblem(p, i, x, y, s, col) {
  if (i === 0) p.E(col, x, y, s, s); else if (i === 1) p.P(col, [[x, y - s], [x + s * 1.1, y + s * 0.85], [x - s * 1.1, y + s * 0.85]]); else p.R(col, x - s * 0.85, y - s * 0.85, s * 1.7, s * 1.7);
}

// ---------- the walls of the street ----------
// Upper half: the painted wall. Lower half: only what shines by itself (windows, forges).
const PAL = { sand: ['#dca96e', '#f3cd94', '#a8704c'], clay: ['#c67c54', '#e6a474', '#8c4c40'], cream: ['#ead2a4', '#fff0cc', '#b08a66'], rose: ['#c08078', '#e4aa9a', '#84504e'], blue: ['#4a6cb8', '#7a9ce0', '#2c4484'] };
function wallKit(p, seed) {
  const { R, A, E, P } = p, r = rng(seed * 57 + 3), lits = [], B = WH;
  const lit = (x, y, w, h, col = '#ffc860', bars = true) => {       // a window with lamplight in it
    lits.push([x - 6, w + 12]); R(LINE, x - 1, y - 1, w + 2, h + 2); R(col, x, y, w, h);
    A('#ff8a2a', 0.16, x - 6, y + B - 5, w + 12, h + 11); A('#ff8a2a', 0.28, x - 3, y + B - 2, w + 6, h + 5); R(mixc(col, '#d8622a', 0.35), x, y + B, w, h); R(col, x + 1, y + B + 1, w - 2, h - 2); R('#fff2b8', x + w * 0.3, y + B + h * 0.35, w * 0.4, h * 0.4);
    if (bars) for (const o of [0, B]) { R('#3a2030', x + w / 2 - 0.5, y + o, 1, h); R('#3a2030', x, y + o + h / 2, w, 1); }
  };
  const house = (x, w, h, pal, o = {}) => {
    const [c, l, d] = PAL[pal], y = B - h;
    R(LINE, x, y - 1, w, h + 1); R(c, x + 1, y, w - 2, h); R(l, x + 1, y, Math.min(6, w * 0.08), h); R(d, x + w - 8, y, 7, h);
    for (let j = 7; j < h; j += 7) { A(d, 0.5, x + 1, y + j, w - 2, 1); for (let i = (j % 2) * 6; i < w - 12; i += 16) if (hash(x + i, j + seed) < 0.4) R(hash(i, j) < 0.5 ? l : mixc(c, d, 0.5), x + 3 + i, y + j - 6, 12, 5); }
    for (let i = 0; i < w - 6; i += 15) { R(LINE, x + i, y - 8, 10, 8); R(l, x + i + 1, y - 7, 8, 7); R(d, x + i + 7, y - 7, 2, 7); }            // battlements
    R(l, x + 1, y, w - 2, 3); R(d, x + 1, y + 3, w - 2, 2);
    for (let i = 8; i < w - 8; i += 13) { R('#4a2a30', x + i, y + 13, 5, 5); R('#b88050', x + i, y + 13, 4, 3); }                             // beam ends
    A('#3a2040', 0.35, x + 1, B - 16, w - 2, 16);
    const up = y + 26; for (let i = 14; i < w - 24; i += 34) if (h > 105) { if (r() < 0.7) lit(x + i, up, 12, 15); else { R(LINE, x + i - 1, up - 1, 14, 17); R('#3c2a48', x + i, up, 12, 15); } R(l, x + i - 2, up + 16, 16, 2); if (r() < 0.45) { R('#4a8a4a', x + i - 2, up + 18, 16, 3); for (let k = 0; k < 6; k++) R(k % 2 ? '#7ac05a' : '#3a6a40', x + i - 2 + k * 3, up + 20, 2, 3 + r() * 9); } }
    if (o.door !== false) { const dx = x + w * (o.at || 0.5) - 14; R(LINE, dx - 4, B - 58, 36, 58); R('#8a5434', dx - 3, B - 57, 34, 57); R(LINE, dx, B - 52, 28, 52); R('#ffb04a', dx + 1, B - 51, 26, 51); lits.push([dx, 28]); R('#c8642a', dx + 1, B * 2 - 51, 26, 51); R('#ffb850', dx + 4, B * 2 - 46, 20, 46); R('#ffe49a', dx + 9, B * 2 - 34, 10, 26); const cl = o.cloth || '#c8485a'; for (const q of [0, B]) { R(q ? sh(cl, -0.6) : cl, dx + 1, B - 51 + q, 13, 40); R(q ? cl : sh(cl, 0.8), dx + 3, B - 51 + q, 3, 40); R('#ffd75e', dx + 1, B - 14 + q, 13, 2); } }
  };
  const awning = (x, y, w, c1, c2) => { for (let i = 0; i < w; i += 9) { const q = Math.min(9, w - i); R(LINE, x + i, y - 1, q, 21); R(i / 9 % 2 ? c1 : c2, x + i, y, q, 15); E(i / 9 % 2 ? c1 : c2, x + i + 4.5, y + 15, 4.5, 4); A('#2a1040', 0.25, x + i, y + 10, q, 5); } R('#fff0cc', x, y, w, 2); A('#241040', 0.4, x, y + 20, w, 8); };
  // an open shop: a warm room with things on its shelves
  const shop = (x, w, kind) => {
    const y = B - 78; R(LINE, x - 2, y - 2, w + 4, 80); lits.push([x, w]); R('#7a4630', x, y, w, 78);
    for (const o of [0, B]) { R('#a8522a', x, y + o, w, 52); R('#e08a3c', x + 5, y + o + 4, w - 10, 44); R('#ffbe5c', x + w * 0.25, y + o + 8, w * 0.5, 30); }
    for (const o of [0, B]) {
      if (kind === 'pots') for (const sy of [18, 38]) { R('#4a2830', x + 2, y + o + sy, w - 4, 3); for (let i = 7; i < w - 7; i += 12) { E('#7a3428', x + i, y + o + sy - 6, 5, 5.5); E(['#d8704a', '#b8503a', '#e8a070'][(i + sy) % 3], x + i - 0.5, y + o + sy - 6, 4, 4.5); R('#7a3428', x + i - 2, y + o + sy - 13, 4, 3); } }
      if (kind === 'forge') { E('#ff5a1e', x + w / 2, y + o + 40, w * 0.36, 17); E('#ffb02e', x + w / 2, y + o + 41, w * 0.27, 12); E('#fff6c0', x + w / 2, y + o + 42, w * 0.15, 6); for (let i = 0; i < 5; i++) { R('#3a2030', x + 8 + i * (w / 5.4), y + o + 2, 2, 10 + (i % 3) * 5); R('#d8a050', x + 6 + i * (w / 5.4), y + o + 10 + (i % 3) * 5, 6, 5); } }
      if (kind === 'food' || kind === 'cloth') { for (let i = 0; i < w - 10; i += 13) { const c = kind === 'cloth' ? ['#3f7ae0', '#d84a6a', '#f0c040', '#7a4ac0', '#50b0a0'][(i / 13) % 5] : ['#c83c3c', '#f0b03c', '#7ab04a', '#8a4a9a'][(i / 13) % 4]; if (kind === 'cloth') { R(sh(c, -0.8), x + 5 + i, y + o + 5, 11, 32); R(c, x + 5 + i, y + o + 5, 8, 32); R(sh(c, 1.2), x + 7 + i, y + o + 5, 2, 32); } else { E(sh(c, -1), x + 11 + i, y + o + 50, 7, 8); E(c, x + 10 + i, y + o + 48, 5.5, 6); E(sh(c, 1.4), x + 9 + i, y + o + 46, 2, 2); } } }
    }
    R(LINE, x - 3, B - 27, w + 6, 27); R('#9a6238', x - 2, B - 26, w + 4, 26); R('#dca060', x - 2, B - 26, w + 4, 4); for (let i = 6; i < w; i += 12) R('#6e4030', x + i, B - 22, 1, 22);
  };
  return { ...p, r, lit, house, awning, shop, lits };
}
const dryFoot = (k, x, w) => k.c.clearRect(x, WH, w, 40);      // the kiln's round foot must not spill into the shining half
const WALLS = {
  homes(k) { const c = ['sand', 'clay', 'cream', 'rose'], cl = ['#c8485a', '#3a6ac8', '#e0a030', '#4a9a7a']; let x = 0, i = 0; for (const w of [118, 142, 96, 160, 124, 108, 150, 126]) { k.house(x, w, 118 + k.r() * 58, c[(i * 3 + 1) % 4], { at: 0.3 + k.r() * 0.4, cloth: cl[i % 4] }); x += w; i++; } },
  market(k) { const c = ['cream', 'sand', 'rose', 'clay']; let x = 0, i = 0; for (const [w, kind, a, b] of [[172, 'food', '#d84040', '#fff0d0'], [168, 'cloth', '#3a6ad0', '#ffe8b8'], [176, 'food', '#3a9a7a', '#fff0d0'], [164, 'pots', '#e08a2a', '#fff0d0'], [172, 'cloth', '#a84ac0', '#ffe8c8'], [172, 'food', '#d84040', '#ffe070']]) { k.house(x, w, 126 + k.r() * 44, c[i % 4], { door: false }); k.shop(x + 14, w - 28, kind); k.awning(x + 6, WH - 92, w - 12, a, b); x += w; i++; } },
  potters(k) { let x = 0, i = 0; for (const w of [176, 164, 172, 168, 178, 166]) { const kiln = i % 2; k.house(x, w, kiln ? 104 : 142, kiln ? 'clay' : 'sand', { door: false }); if (kiln) { const q = x + w / 2; k.E(LINE, q, WH - 30, 47, 62); k.E('#a85a40', q, WH - 30, 45, 60); k.E('#d8845a', q - 8, WH - 36, 32, 48); for (let j = 0; j < 9; j++) k.R('#7a3c34', q - 40 + (j % 3) * 5, WH - 78 + j * 8, 80 - (j % 3) * 10, 1); dryFoot(k, x, w); k.lits.push([q - 22, 44]); for (const o of [0, WH]) { k.E('#c8401e', q, WH - 14 + o, 19, 18); k.E('#ff9a2e', q, WH - 12 + o, 14, 13); k.E('#fff0a0', q, WH - 9 + o, 7, 7); } k.R('#7a4630', x, WH - 3, w, 3); } else k.shop(x + 16, w - 32, 'pots'); x += w; i++; } },
  smiths(k) { let x = 0, i = 0; for (const w of [186, 154, 178, 160, 190, 156]) { k.house(x, w, 122 + k.r() * 40, i % 2 ? 'rose' : 'clay', { door: i % 2 === 1, cloth: '#7a4a3a' }); if (i % 2 === 0) { k.shop(x + 18, w - 36, 'forge'); k.awning(x + 12, WH - 92, w - 24, '#6a4a3a', '#a87a50'); } x += w; i++; } },
  temple(k) {
    const { R, P, A } = k;
    for (let x = 0; x < WL; x += 128) {
      k.house(x, 128, 164, 'cream', { door: x % 256 === 0, cloth: '#2f5fc0' });
      for (let i = 0; i < 128; i += 32) { R('#b08a66', x + i + 23, 70, 7, 114); R('#fff4d4', x + i + 1, 70, 3, 114); }
      R('#2c4484', x, 88, 128, 25); for (let i = 0; i < 128; i += 16) { P('#fff0cc', [[x + i, 111], [x + i + 8, 91], [x + i + 16, 111]]); P('#d84a3c', [[x + i + 4, 111], [x + i + 8, 100], [x + i + 12, 111]]); } R('#ffd75e', x, 87, 128, 2); R('#ffd75e', x, 112, 128, 2);
      const f = x + 96; k.lits.push([f - 14, 28]); for (const o of [0, WH]) { R('#8a5434', f - 2, 150 + o, 4, 50); R('#d89a50', f - 9, 146 + o, 18, 6); k.E('#ff6a1e', f, 140 + o, 8, 10); k.E('#ffc83a', f, 142 + o, 5, 7); k.E('#fffbd0', f, 144 + o, 2.5, 4); } A('#ff8a2a', 0.2, f - 14, 122 + WH, 28, 50);
    }
  },
  quay(k) { const { R, E, A } = k; R(LINE, 0, WH - 31, WL, 31); R('#c89468', 0, WH - 30, WL, 30); R('#f6d8a0', 0, WH - 30, WL, 5); R('#8c5a48', 0, WH - 25, WL, 2); for (let y = WH - 17; y < WH; y += 8) R('#a06c50', 0, y, WL, 1); for (let x = 0; x < WL; x += 22) { R('#a06c50', x, WH - 24, 1, 8); R('#a06c50', x + 11, WH - 16, 1, 8); } for (let x = 40; x < WL; x += 128) { R(LINE, x - 7, WH - 48, 14, 48); R('#dca96e', x - 6, WH - 47, 12, 47); R('#fff0cc', x - 6, WH - 47, 12, 4); R('#2f5fc0', x - 6, WH - 40, 12, 3); for (let i = 0; i < 40; i++) R('#8a6a48', x + 7 + i * 1.5, WH - 38 + Math.sin(i / 40 * Math.PI) * 10, 2, 2); } },
  back(k) { const { R } = k, pal = ['#8a78a8', '#9a7a9a', '#7a70a4']; let x = 0, i = 0; for (const [w, h] of [[120, 150], [90, 188], [150, 140], [100, 174], [128, 196], [96, 150], [140, 168], [104, 186], [96, 146]]) { const c = pal[i % 3], y = WH - h; R(LINE, x, y - 1, w, h); R(c, x + 1, y, w - 2, h); R(sh(c, 1), x + 1, y, 5, h); R(sh(c, -1), x + w - 10, y, 9, h); for (let j = 0; j < w - 8; j += 16) R(c, x + j, y - 7, 10, 7); for (let j = 0; j < 3; j++) for (let q = 12; q < w - 18; q += 24) if (hash(x + q, j) < 0.4) k.lit(x + q, y + 14 + j * 26, 9, 11, '#ffb84a', false); x += w; i++; } },
};
function wallTex(S, name) {
  const key = 'carts_w_' + name; if (S.textures.exists(key)) return key;
  let lits; canvasTex(S, key, WL, WH * 2, p => { const k = wallKit(p, name.length * 7 + name.charCodeAt(0)); WALLS[name](k); lits = k.lits; });
  const T = S.textures.get(key), on = new Uint8Array(WL); for (const [x, w] of lits) for (let i = Math.max(0, Math.floor(x)); i < Math.min(WL, x + w); i++) on[i] = 1;
  canvasTex(S, key + '_m', WL / 4, WH / 2, p => { p.c.imageSmoothingEnabled = true; p.c.drawImage(T.getSourceImage(), 0, 0, WL / 4, WH / 2); });
  T.shine = on; return key;
}

// ---------- the road ----------
function roadTex(S) {
  canvasTex(S, 'carts_road0', 480, 512, p => {
    const { R, A } = p, r = rng(5), C = ['#b98a66', '#c69a72', '#d3a97e', '#ae7f60', '#c2926e'];
    R('#7a5648', 0, 0, 480, 512);
    for (let y = 0, j = 0; y < 512; y += 16, j++) for (let x = -((j % 2) * 16), i = 0; x < 480; x += 32, i++) { const c = C[Math.floor(hash(i, j) * 5)]; R(c, x + 1, y + 1, 30, 14); R(sh(c, 0.9), x + 1, y + 1, 30, 2); R(sh(c, -0.7), x + 1, y + 13, 30, 2); if (hash(i + 40, j) < 0.25) R(sh(c, -0.5), x + 5 + hash(i, j + 9) * 14, y + 6, 9, 3); }
    for (const l of LANES) for (const o of [-27, 27]) for (let y = 0; y < 512; y += 4) { const x = 240 + l + o + 2 * Math.sin(y / 512 * Math.PI * 4); A('#4a2c38', 0.34, x - 5, y, 10, 4); A('#ffe0b0', 0.16, x + 5, y, 2, 4); }      // wheel ruts
    for (const x of [-68, 68]) for (let y = 0; y < 512; y += 64) { R('#5a3a44', 240 + x - 5, y, 10, 34); R('#fbe6bc', 240 + x - 4, y + 1, 8, 31); }                  // pale stones between the three lanes
    for (const q of [0, 1]) { const x = q ? 434 : 0; R('#56384a', q ? 428 : 46, 0, 6, 512); for (let y = 0; y < 512; y += 32) { R('#8c6a60', x, y, 46, 31); R('#c8a282', x + 2, y + 2, 42, 27); R('#e8c8a0', q ? x + 2 : x + 38, y + 2, 6, 27); } }
    for (let i = 0; i < 90; i++) { const x = 60 + r() * 360, y = r() * 508; R(r() < 0.6 ? '#f0cc70' : '#8a5a40', x, y, 2 + r() * 7, 1 + r() * 2); }
  });
  for (let m = 1, w = 480, h = 512; m < 4; m++) { const a = 'carts_road' + (m - 1); w /= 2; h /= 4; canvasTex(S, 'carts_road' + m, w, h, p => { p.c.imageSmoothingEnabled = true; p.c.imageSmoothingQuality = 'high'; p.c.drawImage(S.textures.get(a).getSourceImage(), 0, 0, w, h); }); }
}

// ---------- sky, moon and the great temple ----------
function skyTex(S) {
  canvasTex(S, 'carts_pano', 880, HOR + 3, (p, W, H) => {
    const { R, E, A, P } = p, r = rng(9), sky = ['#0d1036', '#171a52', '#2a2872', '#4a3a8c', '#7c559c', '#b87a9c'];
    for (let y = 0; y < H; y++) { const q = Math.min(4.99, y / H * 5), i = Math.floor(q), f = q - i; for (let x = 0; x < W; x += 1) if (x === 0) R(mixc(sky[i], sky[i + 1], Math.round(f * 5) / 5), 0, y, W, 1); }
    for (let i = 0; i < 240; i++) { const x = r() * W, y = r() * 86, b = r(); R(b > 0.9 ? '#ffffff' : b > 0.6 ? '#c8d0ff' : '#7a80d0', x, y); if (b > 0.95) { A('#c8d0ff', 0.6, x - 1, y, 3, 1); A('#c8d0ff', 0.6, x, y - 1, 1, 3); } }
    for (let i = 0; i < 26; i++) { const x = r() * W, y = 66 + r() * 34, w = 30 + r() * 60; A('#d88aa8', 0.22, x, y, w, 2); A('#ffc0b0', 0.2, x + 8, y - 1, w * 0.6, 1); }
    let x = 0; while (x < W) { const w = 12 + r() * 22, h = 7 + r() * 15; R('#3a2a68', x, H - h - 5, w, h + 5); R('#5e468c', x, H - h - 5, w, 1); if (r() < 0.6) R('#ffb84a', x + 3 + r() * (w - 7), H - h, 2, 3); x += w; }
    for (let i = 0; i < 26; i++) { const q = r() * W, h = 15 + r() * 14; R('#241a4c', q, H - h, 2, h); for (const [a, b] of [[-6, 2], [-5, -2], [5, -2], [6, 2], [0, -3], [-3, -3], [3, -3]]) R('#241a4c', q + Math.min(0, a), H - h + b, Math.abs(a) + 2, 2); }
    x = -5; while (x < W) { const w = 16 + r() * 28, h = 2 + r() * 9; R('#241a4c', x, H - h, w, h); if (r() < 0.6) R('#ff9a3a', x + 4 + r() * (w - 9), H - h + 2, 2, 2); x += w; }
  });
  canvasTex(S, 'carts_moon', 62, 62, p => { const { E } = p; E('#ffe8c8', 31, 31, 31, 31, 0.07); E('#ffe8c8', 31, 31, 24, 24, 0.1); E('#ffe8c8', 31, 31, 18, 18, 0.16); E('#fff0cc', 31, 31, 13, 13); E('#fffbe8', 29, 29, 10, 10); E('#ecd0a8', 35, 27, 3, 2.4); E('#ecd0a8', 27, 35, 2.4, 2); E('#ecd0a8', 35, 36, 3.4, 2.6); });
  canvasTex(S, 'carts_zig', 210, 104, p => {
    const { R, A, E } = p, Z = 105, step = (b, w, h) => { R('#191040', Z - w - 1, b - h - 1, w * 2 + 2, h + 2); R('#5a4490', Z - w, b - h, w * 2, h); R('#7e62ac', Z + w * 0.35, b - h, w * 0.65, h); for (let i = 0; i < w * 2; i += 10) { R('#40307a', Z - w + i + 7, b - h + 3, 3, h - 3); } R('#e8b8c0', Z - w, b - h, w * 2, 1); R('#a884c4', Z - w, b - h + 1, w * 2, 2); };
    step(104, 104, 34); step(71, 74, 27); step(45, 46, 20); R('#191040', Z - 20, 8, 40, 19); R('#3f62c8', Z - 19, 9, 38, 17); R('#7aa0f0', Z + 7, 9, 12, 17); R('#ffd75e', Z - 21, 7, 42, 2); R('#ffb04a', Z - 5, 14, 10, 12); R('#fff2b0', Z - 2, 18, 5, 8);
    for (let i = 0; i < 39; i++) { const w = 13 - i * 0.18; R(i % 2 ? '#c890a8' : '#6a4e98', Z - w, 103 - i * 2, w * 2, 2); }
    for (const [x, y] of [[-70, 44], [70, 44], [-43, 24], [43, 24], [-100, 69], [100, 69], [-24, 6], [24, 6]]) { A('#ff9a3a', 0.25, Z + x - 5, y - 9, 11, 11); R('#ff8a2a', Z + x - 1, y - 6, 3, 6); R('#fff0a0', Z + x, y - 5, 1, 4); }
  });
  canvasTex(S, 'carts_water', 480, 160, (p, W, H) => { const r = rng(4); for (let y = 0; y < H; y++) p.R(mixc('#4a4a9a', '#141a4a', Math.min(1, Math.sqrt(y / H) * 1.1)), 0, y, W, 1); for (let i = 0; i < 300; i++) { const y = Math.pow(r(), 1.7) * H, w = 3 + y * 0.12; p.A(r() < 0.3 ? '#ffd0b0' : '#6a78d0', 0.5, r() * W, y, w + r() * w, 1 + y / 90); } });
}

// ---------- gates ----------
export const GATE_W = 496, GATE_H = 206;
function gateTex(S) {
  const hole = (c, x, w, h, H) => { c.globalCompositeOperation = 'destination-out'; c.fillStyle = '#000'; const q = painter(c); q.R('#000', x - w / 2, H - h + w * 0.42, w, h); q.E('#000', x, H - h + w * 0.42, w / 2, w * 0.42); c.globalCompositeOperation = 'source-over'; };
  canvasTex(S, 'carts_gate', GATE_W, GATE_H, (p, W, H) => {
    const { R, E, A, P, c } = p, top = 58, [b, l, d] = ['#d29a68', '#f6d09a', '#935a48'];
    R(LINE, 0, top - 1, W, H - top + 1); R(b, 0, top, W, H - top);
    for (let y = top + 8, j = 0; y < H; y += 9, j++) { A(d, 0.6, 0, y, W, 1); for (let x = (j % 2) * 11; x < W; x += 22) { A(d, 0.6, x, y - 8, 1, 8); if (hash(x, j) < 0.3) R(hash(j, x) < 0.5 ? l : '#c08860', x + 1, y - 8, 21, 8); } }
    for (let x = 0; x < W; x += 20) { R(LINE, x + 2, top - 13, 14, 13); R(l, x + 3, top - 12, 12, 12); R(d, x + 12, top - 12, 3, 12); }
    R('#2c4484', 0, top + 5, W, 15); for (let x = 0; x < W; x += 12) P('#fff0cc', [[x, top + 19], [x + 6, top + 7], [x + 12, top + 19]]); R('#ffd75e', 0, top + 4, W, 2); R('#ffd75e', 0, top + 19, W, 2);
    LANES.forEach((lx, i) => {
      const x = W / 2 + lx, w = 108, h = 112;
      E(LINE, x, H - h + w * 0.42, w / 2 + 11, w * 0.42 + 11); R(LINE, x - w / 2 - 11, H - h + w * 0.42, w + 22, h); E(sh(HUES[i], -0.2), x, H - h + w * 0.42, w / 2 + 9, w * 0.42 + 9); R(sh(HUES[i], -0.2), x - w / 2 - 9, H - h + w * 0.42, w + 18, h);
      for (let k = 0; k < 13; k++) { const a = Math.PI + k / 12 * Math.PI, ex = x + Math.cos(a) * (w / 2 + 5), ey = H - h + w * 0.42 + Math.sin(a) * (w * 0.42 + 5); E('#fff4d0', ex, ey, 2.6, 2.6); } for (let y = H - 58; y < H; y += 12) for (const q of [-1, 1]) E('#fff4d0', x + q * (w / 2 + 5), y, 2.6, 2.6);
      hole(c, x, w, h, H);
      // the big sign over the arch: a round shield with the shape on it
      E(LINE, x, 54, 30, 30); E('#fff4d0', x, 54, 28, 28); E(sh(HUES[i], -0.9), x, 54, 25, 25); E(HUES[i], x, 53, 24, 23); E(sh(HUES[i], 0.9), x - 4, 46, 14, 11); E(HUES[i], x, 53, 19, 18); emblem(p, i, x + 1, 56, 12, LINE); emblem(p, i, x, 54, 12, '#fffbe8');
    });
    for (const x of [0, W - 26]) { R(LINE, x, top - 22, 26, H); R(b, x + 1, top - 21, 24, H); R(l, x + 1, top - 21, 6, H); R(d, x + 18, top - 21, 7, H); for (let y = top - 12; y < H; y += 9) A(d, 0.6, x + 1, y, 24, 1); R('#2c4484', x + 1, top + 5, 24, 15); R('#ffd75e', x + 1, top + 4, 24, 2); R('#ffd75e', x + 1, top + 19, 24, 2); for (const q of [0, 10, 20]) { R(LINE, x + q, top - 31, 7, 10); R(l, x + q + 1, top - 30, 5, 9); } }
    for (const x of [-70, 70]) { const q = W / 2 + x; R('#8a5434', q - 2, H - 62, 4, 30); R('#d89a50', q - 7, H - 68, 14, 7); }
  });
  // what hangs in the arches: 0 closed, 1 flying open
  for (let i = 0; i < 3; i++) for (const o of [0, 1]) canvasTex(S, `carts_cloth_${i}_${o}`, 112, 114, (p, W, H) => {
    const { R, A } = p, c = HUES[i]; R(LINE, 0, 6, W, 5); R('#c88a50', 0, 7, W, 2);
    if (!o) { for (let x = 0; x < W; x++) { const f = Math.sin(x / 5.2), b = Math.sin(x / 8) * 2; R(f > 0.45 ? sh(c, 0.8) : f > -0.35 ? c : sh(c, -0.9), x, 9, 1, 96 + b); R('#ffe8b0', x, 99 + b, 1, 4); } emblem(p, i, 57, 62, 27, sh(c, -1.6)); emblem(p, i, 56, 60, 27, '#fffbe8'); }
    else for (const s of [0, 1]) for (let y = 9; y < 88; y++) { const w = 30 - y * 0.2 + Math.sin(y / 7) * 5, x = s ? W - w : 0; R(c, x, y, w, 1); R(sh(c, -1), s ? x : w - 5, y, 5, 1); R(sh(c, 0.9), s ? W - 7 : 4, y, 3, 1); }
  });
  canvasTex(S, 'carts_end', GATE_W, 250, (p, W, H) => {
    const { R, E, A, P, c } = p; const blue = ['#2f5fc0', '#5a8ae8', '#1f3f8c'];
    const block = (x, w, y) => { R(LINE, x - 1, y - 1, w + 2, H); R(blue[0], x, y, w, H); R(blue[1], x, y, 7, H); R(blue[2], x + w - 9, y, 9, H); for (let j = y + 8, k = 0; j < H; j += 8, k++) { A('#142c6c', 0.55, x, j, w, 1); for (let i = (k % 2) * 9; i < w; i += 18) { A('#142c6c', 0.55, x + i, j - 7, 1, 7); if (hash(i + x, k) < 0.2) R('#4a78d8', x + i + 1, j - 7, Math.min(17, w - i - 1), 7); } } for (let i = 0; i < w; i += 18) { R(LINE, x + i, y - 14, 13, 14); R('#ffd75e', x + i + 1, y - 13, 11, 3); R(blue[1], x + i + 1, y - 10, 11, 10); } };
    const band = (x, w, y) => { R('#ffd75e', x, y, w, 2); R('#fff0cc', x, y + 2, w, 13); for (let i = 0; i < w; i += 13) P('#d84a3c', [[x + i, y + 15], [x + i + 6.5, y + 4], [x + i + 13, y + 15]]); R('#ffd75e', x, y + 15, w, 2); };
    block(84, 328, 62); band(84, 328, 70);
    for (const x of [0, 398]) { block(x, 98, 20); band(x, 98, 30); band(x, 98, 150); for (const [q, y] of [[26, 74], [72, 74], [26, 118], [72, 118]]) { E('#142c6c', x + q, y + 1, 13, 13); E('#ffd75e', x + q, y, 12, 12); E('#fff4d0', x + q, y, 7, 7); E('#d84a3c', x + q, y, 4, 4); } }
    const x = W / 2; E('#ffd75e', x, 170, 146, 70); R('#ffd75e', x - 146, 170, 292, 90); E(LINE, x, 170, 140, 64); R(LINE, x - 140, 170, 280, 90); hole(c, x, 272, 142, H);
    c.globalCompositeOperation = 'destination-out'; R('#000', x - 136, 168, 272, 90); E('#000', x, 168, 136, 58); c.globalCompositeOperation = 'source-over';
    E(LINE, x, 78, 20, 20); E('#fff4d0', x, 78, 18, 18); E('#2c4484', x, 78, 15, 15); E('#fff4d0', x - 2, 78, 11, 11); E('#2c4484', x + 3, 76, 9, 9);      // the moon, sign of the god of Ur
  });
  canvasTex(S, 'carts_door', 137, 142, (p, W, H) => { const { R, E } = p; for (let x = 0; x < W; x += 17) { R('#8a5434', x, 0, 17, H); R('#c08050', x + 1, 0, 5, H); R('#4a2a30', x + 16, 0, 1, H); } for (const y of [18, 66, 116]) { R('#5a3a30', 0, y, W, 11); R('#e0a850', 0, y + 1, W, 7); R('#ffe49a', 0, y + 1, W, 2); for (let x = 8; x < W; x += 17) E('#7a4a30', x, y + 5, 2.4, 2.4); } R(LINE, W - 2, 0, 2, H); });
}

// ---------- carts, animals and things ----------
function cartTex(S) {
  for (let f = 0; f < 4; f++) canvasTex(S, 'carts_ass_' + f, 34, 46, p => {
    const { R, E, P } = p, k = [0, 4, 0, -4][f], up = [1, 0, 1, 2][f], C = ['#a8968c', '#cdbdb0', '#75645f'];
    for (const [x, q] of [[10, k], [20, -k]]) { R(LINE, x - 1, 28, 6, 16 + Math.min(0, q)); R(C[2], x, 28, 4, 14 + Math.min(0, q)); R(C[0], x, 28, 2, 13 + Math.min(0, q)); R('#2a1c28', x - 1, 41 + Math.min(0, q), 6, 3); }
    const y = up; E(LINE, 17, 25 + y, 10.5, 10.5); E(LINE, 17, 16 + y, 7.6, 9); E(C[0], 17, 25 + y, 9.4, 9.4); E(C[1], 15, 22 + y, 6, 6); E(C[0], 17, 16 + y, 6.5, 8); E(C[1], 15.5, 14 + y, 3.6, 6);
    P(LINE, [[8, 0 + y], [14, 8 + y], [11, 12 + y]]); P(LINE, [[26, 0 + y], [20, 8 + y], [23, 12 + y]]); P(C[1], [[9, 3 + y], [13, 9 + y], [11, 11 + y]]); P(C[1], [[25, 3 + y], [21, 9 + y], [23, 11 + y]]);      // ears
    E(LINE, 17, 9 + y, 5.4, 5.6); E(C[0], 17, 9 + y, 4.4, 4.6); R('#4a3638', 16, 4 + y, 3, 18); R('#e0a030', 9, 18 + y, 16, 3); R('#fff0b0', 9, 18 + y, 16, 1);
    const t = [0, 2, 0, -2][f]; for (let i = 0; i < 13; i++) R('#4a3638', 16 + t * i / 13, 24 + y + i, 2, 1); E('#3a2830', 17 + t, 38 + y, 2.6, 3.4);
  });
  // solid wheels made of three planks, seen from behind and a little to the side
  for (let f = 0; f < 4; f++) canvasTex(S, 'carts_wheel_' + f, 19, 38, p => {
    const { R, E } = p; E(LINE, 9, 19, 9, 18.6); E('#6a4030', 11, 19, 6.6, 17.4); E('#4a2a28', 7.5, 19, 7, 17.6); E('#c08650', 7, 19, 5.6, 16); E('#dca468', 6.4, 18, 4.4, 13.5);
    const a = f / 4 * Math.PI; for (let k = -14; k <= 14; k++) for (const o of [-5, 5]) { const x = Math.sin(a) * k + Math.cos(a) * o, y = Math.cos(a) * k - Math.sin(a) * o; if (x * x + y * y < 210) R('#7a4a34', 7 + x * 0.35, 19 + y, 1, 1); }
    for (let k = 0; k < 8; k++) { const q = a + k * Math.PI / 4; R('#ffe09a', 7 + Math.cos(q) * 5, 19 + Math.sin(q) * 15, 1, 2); } E(LINE, 6, 19, 3, 4.6); E('#e0a850', 5.6, 18.6, 2, 3.4); R('#fff0b0', 5, 16, 1, 3);
  });
  TEAM.forEach((c, i) => {
    canvasTex(S, 'carts_front_' + i, 52, 30, p => { const { R, P, E } = p; P(LINE, [[2, 30], [0, 8], [6, 2], [16, 0], [36, 0], [46, 2], [52, 8], [50, 30]]); P(c, [[3, 30], [2, 9], [7, 3], [16, 1], [36, 1], [45, 3], [50, 9], [49, 30]]); P(sh(c, 1), [[4, 18], [3, 9], [8, 4], [22, 2], [16, 18]]); R('#ffd75e', 5, 5, 42, 2); for (let x = 7; x < 48; x += 7) E('#fff0b0', x, 11, 1.8, 1.8); R(sh(c, -1.2), 4, 24, 44, 6); });
    canvasTex(S, 'carts_rear_' + i, 58, 26, p => { const { R, E, A } = p; R(LINE, 2, 0, 54, 18); R('#8a5434', 3, 1, 52, 16); for (let x = 3; x < 55; x += 9) { R('#b87848', x, 1, 8, 16); R('#e0a468', x, 1, 8, 2); } R(c, 3, 6, 52, 6); R(sh(c, 1.1), 3, 6, 52, 1); for (let x = 6; x < 54; x += 8) { R('#fff0c0', x, 8, 3, 2); } R(LINE, 0, 18, 58, 6); R('#6a4030', 1, 19, 56, 4); R('#a86c44', 1, 19, 56, 1); });
  });
  canvasTex(S, 'carts_lamp', 9, 13, p => { p.R('#5a3a30', 4, 0, 1, 4); p.R(LINE, 1, 4, 7, 8); p.R('#ff9a2e', 2, 5, 5, 6); p.R('#fff6c0', 3, 6, 3, 4); });
  canvasTex(S, 'carts_shadow', 92, 22, p => { p.E('#0c0624', 46, 11, 46, 11, 0.3); p.E('#0c0624', 46, 11, 38, 8, 0.4); });
  canvasTex(S, 'carts_glow', 64, 64, p => { for (let i = 0; i < 16; i++) p.E('#ff8a30', 32, 32, 32 - i * 2, 32 - i * 2, 0.045); });
  canvasTex(S, 'carts_line', 40, 2, p => { for (let x = 0; x < 40; x++) p.A('#ffffff', x / 40, x, 0, 1, 2); });
  // hats nobody asked for
  canvasTex(S, 'carts_hatpot', 26, 24, p => { const { E, R } = p; E(LINE, 13, 11, 12, 11); E('#c8603e', 13, 11, 10.8, 9.8); E('#f09a64', 9, 7, 4.6, 4.4); R(LINE, 3, 17, 20, 6); R('#e07e50', 4, 18, 18, 4); R('#2f5fc0', 3, 11, 20, 3); });
  canvasTex(S, 'carts_hathay', 36, 20, p => { const { E, R } = p, r = rng(3); E(LINE, 18, 11, 16, 8.6); E('#d8a840', 18, 11, 15, 7.6); for (let i = 0; i < 40; i++) R(r() < 0.5 ? '#ffe690' : '#a87a30', 3 + r() * 27, 2 + r() * 14, 2 + r() * 6, 1); });
  // the runaway ox, coming at you
  for (let f = 0; f < 2; f++) canvasTex(S, 'carts_ox_' + f, 72, 66, p => {
    const { R, E, P } = p, k = f ? 5 : 0; for (const [x, q] of [[19, k], [42, 5 - k]]) { R(LINE, x - 1, 42, 13, 23 - q); R('#a86a48', x, 42, 11, 20 - q); R('#2a1828', x, 58 - q, 11, 5); }
    E(LINE, 36, 34, 23, 21); E('#b87850', 36, 34, 21.5, 19.5); E('#dc9c6c', 30, 26, 13, 10); E('#8c5440', 44, 44, 11, 8); const y = 28 + k * 0.6;
    P(LINE, [[24, y - 5], [4, y - 8], [2, y - 24], [9, y - 14], [26, y - 13]]); P(LINE, [[48, y - 5], [68, y - 8], [70, y - 24], [63, y - 14], [46, y - 13]]); P('#fff0cc', [[24, y - 7], [6, y - 10], [4, y - 20], [10, y - 12], [25, y - 11]]); P('#fff0cc', [[48, y - 7], [66, y - 10], [68, y - 20], [62, y - 12], [47, y - 11]]);
    E(LINE, 36, y + 5, 14, 17); E('#c88a5c', 36, y + 5, 12.6, 15.6); E('#eab482', 33, y - 1, 7, 8); E(LINE, 36, y + 15, 10, 8); E('#f0b8a0', 36, y + 15, 8.6, 6.6); R(LINE, 31, y + 14, 3, 4); R(LINE, 38, y + 14, 3, 4); for (const q of [25, 42]) { R(LINE, q - 1, y - 2, 7, 7); R('#ffffff', q, y - 1, 5, 5); R('#1a0a18', q + 1, y + 1, 3, 3); } P('#5a3020', [[23, y - 5], [32, y - 1], [32, y - 4], [24, y - 8]]); P('#5a3020', [[49, y - 5], [40, y - 1], [40, y - 4], [48, y - 8]]); R('#d84a3c', 24, y + 21, 24, 3); E('#ffd75e', 36, y + 26, 3.6, 3.6);
  });
}
function propTex(S) {
  canvasTex(S, 'carts_post', 26, 104, p => { const { R, P } = p; R(LINE, 10, 22, 7, 82); R('#8a5a3c', 11, 22, 5, 82); R('#d09a60', 11, 22, 2, 82); R(LINE, 6, 96, 15, 8); R('#c09070', 7, 97, 13, 7); P(LINE, [[4, 12], [23, 12], [18, 25], [9, 25]]); P('#d08a40', [[5, 13], [22, 13], [17, 24], [10, 24]]); R('#ffd890', 5, 13, 17, 2); R('#2f5fc0', 9, 44, 9, 3); });
  for (let f = 0; f < 3; f++) canvasTex(S, 'carts_fire_' + f, 24, 30, p => { const { P } = p, w = [0, 3, -2][f]; P('#ff5a1e', [[3, 30], [2, 19], [7, 12], [9 + w, 2 + f], [14, 9], [18 + w, 5], [22, 18], [20, 30]]); P('#ffa82e', [[6, 30], [6, 21], [10 + w, 9 + f], [15, 16], [19, 21], [17, 30]]); P('#fff2a8', [[9, 30], [9, 24], [12, 16 + f], [16, 25], [14, 30]]); });
  canvasTex(S, 'carts_palm', 122, 178, p => {
    const { E, R } = p; for (let y = 54; y < 178; y++) { const x = 57 + Math.sin((y - 54) / 70) * 9, w = 9 + (y > 162 ? (y - 162) * 0.6 : 0); R(LINE, x - 1, y, w + 2, 1); R('#8a5a48', x, y, w, 1); R(y % 9 < 4 ? '#dca070' : '#b0744c', x + 1, y, 3, 1); if (y % 9 === 8) R('#5a3438', x, y, w, 1); }
    const Fr = [[-54, 18, -20], [54, 18, -20], [-46, 50, 0], [46, 50, 0], [-30, -16, -26], [30, -16, -26], [0, -30, -18], [-22, 58, 6], [24, 56, 6]];
    for (const [q, col, o] of [[2, LINE, 0], [0, '#3c7a50', 0], [0, '#8cc860', -2]]) for (const [dx, dy, lift] of Fr) for (let k = 0; k <= 54; k++) { const t = k / 54, x = 61 + dx * t, y = 52 + dy * t + lift * Math.sin(t * Math.PI) + o, h = (o ? 3 : 13) * (1 - t * 0.75) * (k % 4 === 3 ? 0.7 : 1); R(col, x - 1 - q / 2, y - q / 2, 2 + q, h + q); }
    for (const [x, y] of [[50, 66], [62, 70], [73, 65]]) { E(LINE, x, y, 7, 9); E('#c85a2e', x, y, 6, 8); E('#ffa052', x - 2, y - 3, 2.4, 3); }
  });
  // stalls that stand in the street
  [['#dc4444', '#fff0d0', ['#e85a3c', '#f0b03c', '#7ab04a']], ['#3a72dc', '#ffe8b8', ['#c8603e', '#e8986a', '#a84a3a']], ['#3aa080', '#fff0d0', ['#f0d070', '#c88a3c', '#a86ac0']]].forEach(([a, b, goods], i) => canvasTex(S, 'carts_stall_' + i, 92, 92, p => {
    const { R, E, P, A } = p; for (const x of [6, 82]) { R(LINE, x - 1, 22, 6, 70); R('#9a6238', x, 22, 4, 70); }
    R('#5a3030', 10, 32, 72, 34); R(LINE, 4, 62, 84, 30); R('#a86c40', 5, 63, 82, 28); R('#e0a868', 5, 63, 82, 3); for (let x = 12; x < 86; x += 11) R('#7a4a34', x, 66, 1, 25);
    goods.forEach((c, k) => { for (let j = 0; j < 9; j++) { const x = 17 + k * 25 + (j % 4) * 5 - (j > 3 ? -2 : 0) - (j > 6 ? -3 : 0), y = 59 - (j > 3 ? 5 : 0) - (j > 6 ? 5 : 0); E(sh(c, -1.2), x, y, 4, 4); E(c, x - 0.5, y - 0.5, 3, 3); R(sh(c, 2), x - 2, y - 2, 1, 1); } });
    for (let k = 0; k < 8; k++) { const x = k * 11.5; P(LINE, [[x + 8 - k * 2 / 8, 5], [x + 14, 5], [x + 12, 28], [x, 28]]); P(k % 2 ? b : a, [[8 + k * 9.6, 6], [17.6 + k * 9.6, 6], [x + 11.5, 26], [x, 26]]); E(k % 2 ? b : a, x + 5.8, 26, 5.8, 5); } R('#fff8e0', 8, 5, 77, 2); A('#2a1040', 0.25, 0, 22, 92, 5);
  }));
  canvasTex(S, 'carts_pots', 66, 46, p => { const { E, R } = p; for (const [x, y, s] of [[14, 32, 1.3], [50, 32, 1.35], [32, 34, 1.3], [24, 17, 1.05], [43, 17, 1.05]]) { E(LINE, x, y, 9.4 * s, 9.6 * s); R(LINE, x - 5 * s, y - 13 * s, 10 * s, 6 * s); E('#b8603e', x, y, 8.2 * s, 8.4 * s); E('#ee9c62', x - 2.4, y - 2, 4 * s, 5 * s); R('#d87e4e', x - 4 * s, y - 12.2 * s, 8 * s, 5 * s); R('#ffd09a', x - 4 * s, y - 12.2 * s, 8 * s, 2); R('#2f5fc0', x - 7 * s, y, 14 * s, 3); } });
  canvasTex(S, 'carts_baskets', 60, 34, p => { const { E, R } = p; for (const [x, c] of [[15, '#e0b050'], [44, '#a84a5a']]) { E(LINE, x, 14, 14, 9); E(c, x, 12, 12.5, 7.5); E(sh(c, 1.2), x - 3, 9, 6, 3.4); R(LINE, x - 14, 14, 28, 19); R('#b88448', x - 13, 15, 26, 17); for (let j = 0; j < 4; j++) for (let i = j % 2 * 3; i < 25; i += 6) R('#ecc07c', x - 13 + i, 16 + j * 4, 3, 3); } });
  canvasTex(S, 'carts_bull', 60, 98, p => { const { R, E, P } = p; R(LINE, 8, 56, 44, 42); R('#ead2a4', 9, 57, 42, 40); R('#fff6dc', 9, 57, 42, 4); R('#2f5fc0', 9, 66, 42, 5); R('#ffd75e', 9, 71, 42, 2); R('#b08a66', 44, 61, 7, 36); P(LINE, [[18, 24], [2, 16], [4, 0], [10, 12], [22, 18]]); P(LINE, [[42, 24], [58, 16], [56, 0], [50, 12], [38, 18]]); P('#ffe49a', [[18, 21], [4, 14], [5, 5], [11, 14], [22, 19]]); P('#ffe49a', [[42, 21], [56, 14], [55, 5], [49, 14], [38, 19]]); E(LINE, 30, 34, 16, 23); E('#d89a34', 30, 34, 14.6, 21.6); E('#ffd968', 26, 28, 8, 12); E('#a86a24', 30, 48, 9, 7); R('#2f5fc0', 20, 28, 5, 5); R('#2f5fc0', 35, 28, 5, 5); P('#2f5fc0', [[21, 50], [39, 50], [35, 66], [30, 70], [25, 66]]); });
  // washing and lamps hung over the street
  canvasTex(S, 'carts_washing', 476, 62, p => { const { R, A } = p, c = ['#e86a5a', '#fff0d0', '#5a9ae0', '#f0c04a', '#c86ac0', '#6ac09a']; const y = x => 4 + 22 * Math.sin(x / 476 * Math.PI); for (let x = 0; x < 476; x++) R('#3a2438', x, y(x), 1, 2); for (let i = 0; i < 11; i++) { const x = 18 + i * 41, w = 22 + (i * 7) % 11, h = 22 + (i * 11) % 14, q = c[i % 6]; for (let k = 0; k < w; k++) { R(k % 9 < 3 ? sh(q, -0.8) : k % 9 < 5 ? sh(q, 0.8) : q, x + k, y(x + k) + 1, 1, h + Math.sin(k / 3) * 1.5); } } });
  canvasTex(S, 'carts_lamps', 476, 48, p => { const { R, E } = p, y = x => 3 + 26 * Math.sin(x / 476 * Math.PI); for (let x = 0; x < 476; x++) R('#8a5a3c', x, y(x), 1, 1); for (let x = 26; x < 470; x += 38) { const q = y(x); E('#ff8a2a', x, q + 10, 11, 11, 0.2); E(LINE, x, q + 9, 6, 7); E('#ff9a2e', x, q + 9, 5, 6); E('#fff2a8', x, q + 9, 3, 4); } });
  canvasTex(S, 'carts_boat', 170, 130, p => { const { R, P, E } = p; R(LINE, 82, 4, 5, 100); R('#b07a4c', 83, 4, 3, 100); P(LINE, [[88, 10], [140, 84], [88, 88]]); P('#f4e2c0', [[89, 14], [136, 82], [89, 86]]); P('#d8586a', [[89, 40], [108, 54], [118, 68], [89, 58]]); P(LINE, [[2, 86], [14, 100], [156, 100], [168, 82], [150, 126], [24, 126]]); P('#a86c44', [[5, 91], [15, 102], [155, 102], [164, 88], [148, 124], [26, 124]]); R('#e0a868', 16, 103, 138, 4); E('#ffb84a', 26, 92, 6, 7); E('#fff2b0', 26, 92, 3, 4); });
  // the road's trouble, and its treats
  canvasTex(S, 'carts_spill', 104, 34, p => { const { E, R, P } = p; E('#4a2438', 52, 24, 50, 9.5); E('#c88a2c', 52, 24, 47, 7.6); E('#ffd060', 44, 22, 28, 3.4); for (const [x, y, a] of [[24, 15, 1], [78, 16, -1], [50, 13, 1]]) { E(LINE, x, y, 14, 10.4); E('#b8603e', x, y, 12.6, 9); E('#f0a068', x - 3, y - 3, 6, 4); R(LINE, x + a * 14 - 4, y - 5, 8, 11); R('#ffc08a', x + a * 14 - 3, y - 4, 6, 9); R('#2f5fc0', x - 2, y - 9, 4, 18); } for (let i = 0; i < 9; i++) P(i % 2 ? '#e8885a' : '#8a3c30', [[6 + i * 11, 30], [12 + i * 11, 27 + i % 3], [11 + i * 11, 32]]); });
  canvasTex(S, 'carts_puddle', 120, 30, p => { const { E, R } = p; E('#4a3040', 60, 15, 59, 14.6); E('#2f7fb8', 60, 15.4, 56, 13); E('#58b4d8', 54, 14, 44, 8.6); E('#2f7fb8', 56, 15, 38, 6.4); for (const [x, y, w] of [[24, 9, 24], [62, 20, 32], [74, 8, 18], [38, 15, 16]]) R('#e8fbff', x, y, w, 2); });
  canvasTex(S, 'carts_mud', 126, 30, p => { const { E } = p; E('#3a2028', 63, 15, 62, 14.6); E('#7a4a34', 63, 15.4, 59, 13); E('#9a6444', 52, 13, 40, 7.6); E('#c89068', 42, 10, 16, 2.4); E('#c89068', 82, 17, 12, 2); });
  canvasTex(S, 'carts_barley', 30, 44, p => { const { R, E, P } = p; for (let i = 0; i < 11; i++) { const x = 15 + (i - 5) * 2.4, q = Math.abs(i - 5); P(LINE, [[13, 42], [17, 42], [x + 2.6, 4 + q], [x - 2.6, 4 + q]]); } for (let i = 0; i < 11; i++) { const x = 15 + (i - 5) * 2.4, q = Math.abs(i - 5); P(['#d8982e', '#ffd75e', '#fff2a8'][i % 3], [[14, 41], [16, 41], [x + 1.2, 14 + q], [x - 0.8, 14 + q]]); E(['#e8ac38', '#ffe07a', '#fff6c0'][i % 3], x, 10 + q, 1.6, 5); } R(LINE, 9, 27, 13, 6); R('#d84a3c', 10, 28, 11, 4); });
  canvasTex(S, 'carts_warn', 108, 26, p => { for (let k = 0; k < 2; k++) for (const [c, o] of [[LINE, 0], ['#ff4a3a', 2]]) p.P(c, [[4 + o * 2, 2 + k * 11 + o], [54, 12 + k * 11 - o * 0], [104 - o * 2, 2 + k * 11 + o], [104 - o * 2, 8 + k * 11 - o], [54, 18 + k * 11 - o], [4 + o * 2, 8 + k * 11 - o]].map(([x, y]) => [x, Math.min(25, y * 0.86)])); });
  canvasTex(S, 'carts_shard', 6, 6, p => p.P('#ffffff', [[0, 1], [5, 0], [4, 6]])); canvasTex(S, 'carts_petal', 4, 3, p => p.E('#ffffff', 2, 1.5, 2, 1.5)); canvasTex(S, 'carts_dust', 16, 14, p => { p.E('#ffffff', 8, 7, 8, 7, 0.35); p.E('#ffffff', 7, 6, 5.4, 4.6, 0.45); });
  canvasTex(S, 'carts_moonpin', 13, 13, p => { p.E(LINE, 6.5, 6.5, 6.5, 6.5); p.E('#fff0cc', 6.5, 6.5, 5.3, 5.3); p.E('#fffbe8', 5.6, 5.6, 3.6, 3.6); p.R('#ecc8a0', 8, 7, 2, 2); });
  // answer signs, sleeping and awake
  HUES.forEach((c, i) => [0, 1].forEach(o => canvasTex(S, `carts_cell_${i}_${o}`, 154, 19, (p, W, H) => { const { R, E } = p; R(LINE, 1, 0, W - 2, H); R(LINE, 0, 1, W, H - 2); R(o ? '#fff4d0' : sh(c, -0.4), 1, 1, W - 2, H - 2); R(o ? sh(c, -0.7) : sh(c, -2.3), 2, 2, W - 4, H - 4); R(c, 2, 2, 17, H - 4); R(sh(c, 1), 2, 2, 17, 2); emblem(p, i, 11, 10, 5.4, LINE); emblem(p, i, 10.4, 9.4, 5.4, '#fffbe8'); })));
  const D = [{ skin: 'brown', robe: '#f0e4cc', sash: '#2f5fc0', hat: 'bald' }, { skin: 'tan', robe: '#3a7ac0', sash: '#ffd75e', hair: '#1e1a24', tresses: '#1e1a24' }, { skin: 'brown', robe: '#d85a34', hat: 'band', hatCol: '#ffd75e', beard: '#1e1a24' }, { skin: 'tan', tunic: '#e8c080', legs: '#8a5a3c', kid: true, hair: '#2a1c18' }, { skin: 'brown', robe: '#a85ac0', sash: '#fff0d0', hair: '#1e1a24', tresses: '#1e1a24' }, { skin: 'tan', robe: '#58a878', sash: '#e08a2a', hat: 'band', hatCol: '#d84a3c', beard: '#4a3a34' }];
  D.forEach((o, i) => makePerson(S, 'carts_p' + i, o));
}
export const PEOPLE = 6;
export function paintAll(S) { roadTex(S); skyTex(S); gateTex(S); cartTex(S); propTex(S); for (const n in WALLS) wallTex(S, n); }

// ---------- the view ----------
// Tints: how much torchlight (0..1) and how far away (0..1).
const TINT = (() => { const out = [], a = rgb('#5c62b4'), w = rgb('#ffe6c0'), f = rgb('#2e2a68'); for (let d = 0; d < 32; d++) for (let l = 0; l < 32; l++) { const q = l / 31, k = Math.pow(d / 31, 0.9), v = [0, 1, 2].map(i => { const near = a[i] + (w[i] - a[i]) * q; return Math.round(near + (f[i] * (1 + q * 0.9) - near) * k); }); out.push((Math.min(255, v[0]) << 16) | (Math.min(255, v[1]) << 8) | Math.min(255, v[2])); } return out; })();
const tint = (l, d) => TINT[(clamp(d * 31, 0, 31) | 0) * 32 + (clamp(l * 31, 0, 31) | 0)];
const SHINE = (() => { const o = []; for (let s = 0; s < TORCH; s++) { const g = (c, w) => { let d = Math.abs(s - c); d = Math.min(d, TORCH - d); return Math.exp(-d * d / (w * w)); }; o.push(Math.min(1, g(0, 105) + 0.42 * g(TORCH / 2, 120))); } return o; })();
export const lightAt = (s, side) => SHINE[(((Math.floor(s) + (side > 0 ? TORCH / 2 : 0)) % TORCH) + TORCH) % TORCH];
export const torchAt = (n, side) => n * TORCH + (side > 0 ? TORCH / 2 : 0);

// Hundreds of thin slices of wall and road, sent to the graphics card in one go. As
// pictures of their own they cost a slow computer most of its time.
class Slices extends Phaser.GameObjects.Image {
  constructor(S) { super(S, 0, 0, 'pt_px'); this.n = 0; this.q = new Float64Array(10 * 2400); this.t = []; }
  // left, top, right, bottom, the same four in the texture, and the tint at each end
  add(tex, x0, y0, x1, y1, u0, v0, u1, v1, a, b) { const q = this.q; let i = this.n * 10; if (i >= q.length) return; this.t[this.n++] = tex; q[i++] = x0; q[i++] = y0; q[i++] = x1; q[i++] = y1; q[i++] = u0; q[i++] = v0; q[i++] = u1; q[i++] = v1; q[i++] = a; q[i] = b; }
  renderWebGL(renderer, me, camera) {
    if (!me.n) return; camera.addToRenderList(me); const p = me.pipeline, q = me.q; p.manager.set(p, me);
    for (let k = 0, i = 0; k < me.n; k++, i += 10) { const t = me.t[k], a = q[i + 8], b = q[i + 9]; p.batchQuad(me, q[i], q[i + 1], q[i], q[i + 3], q[i + 2], q[i + 3], q[i + 2], q[i + 1], q[i + 4], q[i + 5], q[i + 6], q[i + 7], a, b, a, b, 0, t, p.setTexture2D(t)); }
  }
}
const solid = (c, a = 255) => ((a << 24) | c) >>> 0;
export class Street {
  // plan: { zone(s, side) -> wall name, bend: per 20 units [offset, heading], props, outer }
  constructor(S, plan) {
    this.S = S; this.plan = plan; this.pool = []; this.n = 0; this.box = new Phaser.GameObjects.Container(S); this.cam = { s: -F, x: 0, y: 0, dx: 0 }; this.fr = {}; this.cut = [];
    for (const k of ['props', 'outer']) plan[k].sort((a, b) => a.s - b.s);
    // slices from far to near, closer together near the eye
    this.zs = []; for (let z = FAR; z > 26; z *= 0.955) this.zs.push(z);
    this.gl = !!S.sys.renderer.gl; this.kinds = {}; this.sheets = this.gl ? [0, 1, 2].map(() => new Slices(S)) : null;
    this.L = new Float32Array(this.zs.length); this.Rr = new Float32Array(this.zs.length);
  }
  // Where the middle of the street is, d units ahead of the eye, in units to the side.
  bendAt(s) { const b = this.plan.bend, q = clamp(s / 20, 0, b.length - 2), i = q | 0, f = q - i; return b[i][0] + (b[i + 1][0] - b[i][0]) * f; }
  aim() { const b = this.plan.bend, q = clamp(this.cam.s / 20, 0, b.length - 2), i = q | 0, f = q - i; this.c0 = this.bendAt(this.cam.s); this.h0 = b[i][1] + (b[i + 1][1] - b[i][1]) * f; }
  mid(z) { return this.bendAt(this.cam.s + z) - this.c0 - this.h0 * z; }
  // Screen place of a spot on the street: [x, y, size]
  at(s, x) { const z = Math.max(20, s - this.cam.s), k = F / z; return [240 + this.cam.dx + (this.mid(z) + x - this.cam.x) * k, HOR + this.cam.y + CAMH * k, k]; }

  frame(key, k) {                                          // k: size it will be drawn at. Small things use smaller pictures.
    const m = k > 0.62 ? 0 : k > 0.3 ? 1 : 2, id = key + m; let f = this.fr[id]; if (f) return f;
    const T = this.S.textures; let name = key;
    if (m) { const src = T.get(key).getSourceImage(), d = m === 1 ? 2 : 4, w = Math.max(1, Math.ceil(src.width / d)), h = Math.max(1, Math.ceil(src.height / d)); name = key + '_mip' + d; canvasTex(this.S, name, w, h, p => { p.c.imageSmoothingEnabled = true; p.c.imageSmoothingQuality = 'high'; p.c.drawImage(src, 0, 0, w, h); }); }
    f = this.fr[id] = T.getFrame(name); return f;
  }
  strip(key, i, x, y, w, h) { const id = key + '#' + i + '_' + y; let f = this.fr[id]; if (!f) { const T = this.S.textures.get(key), n = 's' + i + '_' + y; f = this.fr[id] = T.has(n) ? T.get(n) : T.add(n, 0, x, y, w, h); } return f; }
  next(f, x, y, ox, oy, sx, sy, col, a) {
    let im = this.pool[this.n]; if (!im) im = this.pool[this.n] = new Phaser.GameObjects.Image(this.S, 0, 0, 'pt_px'); this.n++;
    im.frame = f; im.texture = f.texture; im.width = f.realWidth; im.height = f.realHeight; im._displayOriginX = ox * im.width; im._displayOriginY = oy * im.height;
    im.x = x; im.y = y; im.scaleX = sx; im.scaleY = sy; im._alphaTL = im._alphaTR = im._alphaBL = im._alphaBR = a; im._alpha = a; im.renderFlags = 15;
    im.tintTopLeft = im.tintTopRight = im.tintBottomLeft = im.tintBottomRight = col; im.tintFill = false; im.flipX = false; im.rotation = 0; im.blendMode = 0;
    this.out.push(im); return im;
  }
  // A thing standing in the street. o: lift, sx, sy, a, flip, rot, add, oy
  put(key, x, y, k, col = 0xffffff, o = {}) {
    const m = k * (o.sx || 1), f = this.frame(key, m), full = this.fr[key + '0'] || this.frame(key, 1), q = full.realWidth / f.realWidth;
    const im = this.next(f, Math.round(x), Math.round(y - (o.lift || 0) * k), 0.5, o.oy ?? 1, k * q * (o.sx || 1), k * (full.realHeight / f.realHeight) * (o.sy || 1), col, o.a ?? 1);
    if (o.flip) im.flipX = true; if (o.rot) im.rotation = o.rot; if (o.add) im.blendMode = 1; return im;
  }
  // A picture fixed to the screen
  flat(key, x, y, o = {}) { const im = this.next(this.frame(key, 1), Math.round(x), Math.round(y), o.ox ?? 0.5, o.oy ?? 0.5, o.sx ?? 1, o.sy ?? 1, o.tint ?? 0xffffff, o.a ?? 1); if (o.rot) im.rotation = o.rot; if (o.add) im.blendMode = 1; return im; }

  kind(name) { const T = this.S.textures, t = T.get('carts_w_' + name), m = T.get('carts_w_' + name + '_m'); return this.kinds[name] = { shine: t.shine, near: t.source[0].glTexture, far: m.source[0].glTexture }; }
  wall(X, side, back, lim) {
    const { cam, zs } = this, sheet = this.sheets && this.sheets[back ? 0 : 1]; let px = null, pz = 0;
    for (let k = 0; k < zs.length; k++) {
      const z = zs[k], x = 240 + cam.dx + (this.mid(z) + X * side - cam.x) * F / z; if (lim) lim[k] = x;
      if (px != null) {
        const a = Math.max(0, Math.ceil(Math.min(px, x))), b = Math.min(480, Math.ceil(Math.max(px, x)) + (x === px ? 1 : 0)), step = back || z > 1000 ? 2 : 1;
        for (let c = a; c < b; c += step) {
          const t = Math.abs(x - px) < 0.01 ? 1 : (c - px) / (x - px), zz = 1 / (1 / pz + (1 / z - 1 / pz) * t), s = cam.s + zz, name = this.plan.zone(s, side); if (back ? name === 'quay' : !name) continue;
          const h = F / zz, u = ((Math.floor(back ? s * 0.8 + 300 : side < 0 ? s : s + 470) % WL) + WL) % WL, far = h < 0.4, d = clamp((zz - 200) / 2600, 0, 1), y = HOR + cam.y + (CAMH - WH) * h, w = Math.min(step, b - c);
          const blur = clamp(zz / 2400, 0, 0.8), l = back ? 0.12 : lightAt(s, side) * (1 - blur) + 0.3 * blur;
          if (sheet) {
            const kd = this.kinds[back ? 'back' : name] || this.kind(back ? 'back' : name), tex = far ? kd.far : kd.near, u0 = far ? (u >> 2) / (WL / 4) : u / WL, u1 = far ? ((u >> 2) + 1) / (WL / 4) : (u + 1) / WL, y1 = y + WH * h, col = solid(tint(l, d));
            sheet.add(tex, c, y, c + w, y1, u0, 0, u1, 0.5, col, col); if (kd.shine[u]) { const g = solid(0xffffff, 255 * (1 - d * 0.35) | 0); sheet.add(tex, c, y, c + w, y1, u0, 0.5, u1, 1, g, g); } continue;
          }
          const key = 'carts_w_' + (back ? 'back' : name), f = far ? this.strip(key + '_m', u >> 2, u >> 2, 0, 1, WH / 4) : this.strip(key, u, u, 0, 1, WH), sy = far ? h * 4 : h;
          this.next(f, c, y, 0, 0, w, sy, tint(l, d), 1);
          if (this.S.textures.get(key).shine[u]) this.next(far ? this.strip(key + '_m', u >> 2, u >> 2, WH / 4, 1, WH / 4) : this.strip(key, u, u, WH, 1, WH), c, y, 0, 0, w, sy, 0xffffff, 1 - d * 0.35);
        }
      }
      px = x; pz = z; if (side < 0 ? x < -2 : x > 482) break;
    }
    if (lim) for (let k = 1; k < zs.length; k++) if (!lim[k]) lim[k] = side < 0 ? -999 : 999;
  }
  road() {
    const { cam } = this, y0 = HOR + Math.round(cam.y), sheet = this.sheets && this.sheets[2]; if (sheet) { sheet.n = 0; this.out.push(sheet); if (!this.tar) this.tar = [0, 1, 2, 3].map(m => this.S.textures.get('carts_road' + m).source[0].glTexture); }
    for (let y = y0 + 2; y < 270; y++) {
      const k = (y + 0.5 - y0) / CAMH, z = F / k, dz = z * z / (CAMH * F), s = cam.s + z, m = dz < 2.2 ? 0 : dz < 9 ? 1 : dz < 40 ? 2 : 3, w = 480 >> m, L = 512 >> (m * 2), v = ((Math.floor(s / (512 / L)) % L) + L) % L;
      const x = 240 + cam.dx + (this.mid(z) - 240 - cam.x) * k, d = clamp((z - 200) / 2600, 0, 1), b = clamp(dz / 170, 0, 1), lt = tint(lightAt(s, -1) * (1 - b) + 0.3 * b, d), rt = tint(lightAt(s, 1) * (1 - b) + 0.3 * b, d);
      if (sheet) { sheet.add(this.tar[m], x, y, x + 480 * k, y + 1, 0, (L - 1 - v) / L, 1, (L - v) / L, solid(lt), solid(rt)); continue; }
      const im = this.next(this.strip('carts_road' + m, v, 0, L - 1 - v, w, 1), x, y, 0, 0, 480 * k / w, 1, 0xffffff, 1);
      im.tintTopLeft = im.tintBottomLeft = lt; im.tintTopRight = im.tintBottomRight = rt;
    }
  }
  // things: [{ s, x, draw(x, y, size, tint) }] that move. Everything is drawn from far to near.
  paint(t, things, sky) {
    const { cam, plan } = this; this.n = 0; const out = this.out = []; this.aim(); this.t = t;
    const turn = clamp(-this.h0 * F * 0.8, -190, 190) + cam.dx;
    this.flat('carts_pano', 240 + turn, cam.y, { oy: 0 });
    if (sky) sky(turn);
    this.flat('carts_water', 240, HOR + cam.y, { oy: 0 });
    const glow = [], gateS = this.gateS || 1e9;
    const list = (arr, cut) => {
      let a = 0, b = arr.length; while (a < b) { const m = (a + b) >> 1; if (arr[m].s < cam.s + 78) a = m + 1; else b = m; } const res = [];
      for (; a < arr.length && arr[a].s < cam.s + 3000; a++) res.push(arr[a]);
      if (cut) for (const o of things) if (o.s > cam.s + 62 && o.s < cam.s + FAR) res.push(o);
      res.sort((p, q) => q.s - p.s);
      for (const o of res) {
        const z = o.s - cam.s, [x, y, k] = this.at(o.s, o.x || 0); if (x < -170 * k - 40 || x > 520 + 170 * k) if (!o.wide) continue;
        if (cut && z > 260 && !o.wide) { const i = clamp(Math.floor(Math.log(z / FAR) / Math.log(0.955)), 0, this.zs.length - 1); if (x < this.cut[0][i] - 2 || x > this.cut[1][i] + 2) continue; }
        const l = lightAt(o.s, o.x < 0 ? -1 : 1), c = tint(clamp(l + (o.lit || 0), 0, 1), clamp((z - 260) / 2600, 0, 1));
        if (o.draw) { o.draw(x, y, k, c, z); continue; }
        if (k > 2.1) continue; this.put(o.k, x, y, k, o.own ? 0xffffff : c, { lift: o.fan != null ? Math.abs(Math.sin(t * (o.cheer ? 9 : 3) + o.fan * 20)) * (o.cheer ? 11 : 1.5) : o.lift, flip: o.flip, sx: o.sc, sy: o.sc, a: o.own ? 1 : 1 });
        if (o.fire && z < gateS - cam.s + 40) { this.put('carts_fire_' + (Math.floor(t * 11 + o.s) % 3), x, y, k, 0xffffff, { lift: 90 }); if (k > 0.1) { glow.push([x, y - 104 * k, 2.6 * k, 0.75]); if (k < 1.4) glow.push([x + (o.x < 0 ? 26 : -26) * k, y, 3.4 * k, 0.4, 1]); } }
      }
    };
    if (this.sheets) { this.sheets[0].n = this.sheets[1].n = 0; out.push(this.sheets[0]); }
    this.wall(430, -1, true); this.wall(430, 1, true); list(plan.outer, false);
    if (this.sheets) out.push(this.sheets[1]);
    this.wall(WALLX, -1, false, this.L.fill(0)); this.wall(WALLX, 1, false, this.Rr.fill(0));
    let a = -999, b = 999; const l = this.cut[0] = this.cut[0] || new Float32Array(this.zs.length), r = this.cut[1] = this.cut[1] || new Float32Array(this.zs.length);
    for (let k = this.zs.length - 1; k >= 0; k--) { a = Math.max(a, this.L[k]); b = Math.min(b, this.Rr[k]); l[k] = a; r[k] = b; }
    this.road(); list(plan.props, true);
    for (const [x, y, k, q, flat] of glow) this.put('carts_glow', x, y, k, 0xffffff, { oy: 0.5, add: true, a: q * (0.9 + 0.1 * Math.sin(t * 13 + x)), sy: flat ? 0.3 : 1 });
  }
  // over: more pictures on top, called with this view
  show(target) { this.box.list = this.out; target.clear(); target.draw(this.box); }
}

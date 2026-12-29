// The pictures of Road to Havana, from the still D liked (tools/stills/havana.js). The street (by night and at sunrise) and the parked cars come from
// tools/blender/havana_street.py and havana_street_pixels.py, the jeep from tools/blender/jeep.py.
// Light plan: one giant pale moon low on the right, blue-green night, thin moonlit edges. The only warm light is the army's, until the sun comes up.
import { canvasTex, mixc, rng } from '../../fight/paint.js';
import { makePerson } from '../../core/people.js';
export const CELL = 122, TILE = 2000, HZ = 112, KINDS = 7, MOON = [338, 74]; const O = '#08121c';
const SKY = ['#e8e8b4', '#b4d8b0', '#7cbcac', '#4c9ca0', '#347c90', '#285f7e', '#1f486a', '#193656', '#142845', '#101e38'];
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], dith = (x, y) => BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47;
const pick = (C, q, x, y, k = 0.5) => C[Math.max(0, Math.min(C.length - 1, Math.floor(q + dith(x, y) * k)))];
const DAWNC = ['#fff4c0', '#ffe09c', '#ffc488', '#f8a084', '#e08490', '#b87298', '#8a689c', '#64609a', '#4a5890'];
// big pictures are filled pixel by pixel straight into memory, which is many times faster than drawing small squares
const U = {}, u32 = h => U[h] || (U[h] = (255 << 24 | parseInt(h.slice(5, 7), 16) << 16 | parseInt(h.slice(3, 5), 16) << 8 | parseInt(h.slice(1, 3), 16)) >>> 0);
function bigTex(S, key, w, h, fill, after) { return canvasTex(S, key, w, h, p => { const d = p.c.createImageData(w, h), a = new Uint32Array(d.data.buffer); fill((col, x, y) => { if (x >= 0 && y >= 0 && x < w && y < h) a[y * w + x] = u32(col); }); p.c.putImageData(d, 0, 0); if (after) after(p); }); }
const moved = ({ R, A, E }, dx, dy) => ({ R: (c, x, y, w = 1, h = 1) => R(c, x + dx, y + dy, w, h), A: (c, a, x, y, w = 1, h = 1) => A(c, a, x + dx, y + dy, w, h), E: (c, x, y, a, b, q) => E(c, x + dx, y + dy, a, b, q) });
function clouds({ R }, lit, body, under) { for (const [cx, cy, w, s] of [[120, 34, 96, 1], [250, 58, 60, 2], [420, 40, 84, 3], [30, 66, 60, 5]]) { const g = rng(s * 9), b = Array.from({ length: 9 }, () => [(g() - 0.5) * 1.7, 0.35 + g() * 0.65]); for (let x = -w; x < w; x++) { const u = x / w; let h = 0; for (const [a, k] of b) h = Math.max(h, k * Math.sqrt(Math.max(0, 1 - ((u - a) / 0.3) ** 2))); h = Math.round(h * 9 * (1 - u * u)); if (h < 1) continue; const n = Math.max(0, 1 - Math.abs(cx + x - MOON[0]) / 210); R(mixc(...body, n), cx + x, cy - h, 1, h); R(mixc(...lit, n), cx + x, cy - h, 1, 1 + (h > 5 ? 1 : 0)); R(mixc(...under, n), cx + x, cy - 1, 1, 2); } } }

export const skyTex = S => bigTex(S, 'hv_sky', 480, 270, px => { for (let y = 0; y < 270; y++) for (let x = 0; x < 480; x++) px(y < HZ ? pick(SKY, Math.pow(Math.hypot((x - MOON[0]) / 330, (y - MOON[1]) / 150), 0.72) * 9.6 + 0.4, x, y) : '#2c6264', x, y); }, p => {
  const r = rng(5); for (let i = 0; i < 110; i++) { const x = r() * 480, y = r() * r() * 100; if (Math.hypot((x - MOON[0]) / 330, (y - MOON[1]) / 150) > 0.4) p.R(['#4c8ca0', '#90c8c4', '#e8f4d8'][Math.floor(r() * 3)], x, y); }
  clouds(p, ['#5c98a4', '#fff4cc'], ['#24506c', '#8cbca8'], ['#1a3a58', '#5c94a0']);
});
function havana({ R, A }) {   // drawn as in the still: x 296 to 470, standing on y 112
  const r = rng(14), B = HZ, W = (x, y, w, h) => { R('#0f2a42', x, y, w, h); R('#7cbcac', x + w - 1, y, 1, h); R('#d8e8b8', x, y, w, 1); for (let a = 2; a < w - 2; a += 3) for (let b = 3; b < h - 1; b += 4) if (r() < 0.5) R(r() < 0.8 ? '#ffd070' : '#fff0b0', x + a, y + b, 1, 2); };
  for (let x = 296; x < 470;) { const w = 7 + r() * 13, h = 6 + r() * 11; W(Math.round(x), Math.round(B - h), Math.round(w), Math.round(h)); x += w + 1; }
  W(300, B - 28, 13, 28); W(296, B - 18, 21, 18); W(402, B - 32, 12, 32); W(416, B - 23, 16, 23); 
  // the great dome
  const cx = 360; W(cx - 26, B - 13, 53, 13); W(cx - 13, B - 19, 27, 8); for (let q = -8; q <= 8; q++) R(q % 4 === 0 ? '#d8e8b8' : '#16344c', cx + q, B - 26, 1, 7); for (let y = 0; y < 12; y++) { const a = Math.sqrt(1 - (y / 12) ** 2) * 9; R('#1c4458', cx - a, B - 27 - y, a * 2 + 1, 1); R('#c8dcac', cx + a * 0.45, B - 27 - y, a * 0.55 + 1, 1); } R('#d8e8b8', cx, B - 43, 1, 5);
  A('#ffd070', 0.25, 296, B - 1, 174, 2);
}
function palm({ R, A }, x, y, h, bend) {
  for (let k = 0; k < h * 0.5; k++) A('#0c2430', 0.4, x - k * 0.95, y + k * 0.26, 3, 1);
  let tx = x; for (let k = 0; k < h; k++) { const t = k / h; tx = x + Math.sin(t * 1.5) * bend; const w = t < 0.08 ? 5 : t < 0.55 ? 4 : 3; R(O, tx - 1, y - k, w + 2, 1); R('#5c8488', tx, y - k, w, 1); R('#e4e8bc', tx + w - 1, y - k, 1, 1); if (k % 6 === 0) R('#3c6470', tx, y - k, w - 1, 1); } const ty = y - h; R('#5ca468', tx, ty - 7, 3, 8); R('#b8dc90', tx + 2, ty - 7, 1, 8);
  for (const [a, l] of [[-2.9, 25], [-2.45, 25], [-2, 21], [-1.5, 17], [-1.1, 21], [-0.68, 25], [-0.25, 26], [0.25, 20], [2.9, 20]]) { let px = tx + 1, py = ty - 6; const s = Math.cos(a), lit = s > 0; for (let k = 0; k < l; k++) { const t = k / l; px += s * 0.95; py += Math.sin(a) * 0.9 * (1 - t) + t * 1.35; const q = Math.round((1 - Math.abs(t - 0.4)) * 5); R('#12343c', px, py, 1, q + 1); R(lit ? '#3c8468' : '#205058', px, py, 1, q); R(lit ? '#c8e8a0' : '#3c7c70', px, py); if (k % 3 === 0) R('#12343c', px, py + 2, 1, q); } }
}
export function paintBack(S) {
  if (S.textures.exists('hv_city')) return;
  bigTex(S, 'hv_dawn', 480, HZ, px => { for (let y = 0; y < HZ; y++) for (let x = 0; x < 480; x++) px(pick(DAWNC, Math.pow(Math.hypot((x - 300) / 330, (y - 100) / 130), 0.8) * 8, x, y), x, y); }, p => clouds(p, ['#f8b8a0', '#fff4cc'], ['#b07ca0', '#ffd0a0'], ['#8c6898', '#f0a088']));
  canvasTex(S, 'hv_moon', 94, 94, ({ R }) => { for (let y = -46; y <= 46; y++) for (let x = -46; x <= 46; x++) { const d = Math.hypot(x, y); if (d > 46) continue; const m = [[-16, -12, 13], [6, -20, 8], [14, 2, 11], [-6, 12, 9], [-26, 10, 7], [20, 22, 8]].some(([a, b, s]) => Math.hypot(x - a, y - b) < s + dith(x + 50, y + 50) * 3); R(m ? '#f4e8b8' : d > 43 ? '#fff0c0' : '#fffae0', 47 + x, 47 + y); } });
  canvasTex(S, 'hv_sun', 84, 84, ({ R }) => { for (let y = -41; y <= 41; y++) { const w = Math.sqrt(1700 - y * y); R(y < 0 ? '#fffce0' : '#fff0b0', 42 - w, 42 + y, w * 2, 1); } });
  bigTex(S, 'hv_sea', 480, 14, px => { for (let y = 0; y < 14; y++) for (let x = 0; x < 480; x++) { const d = Math.abs(x - MOON[0]) / (26 + y * 4); px(y ? pick(['#fff4cc', '#a8d8b8', '#4c98a0', '#2c6c88', '#20506e'], d * 1.7 + Math.sin(x * 0.7 + y * 2.3) * 0.5, x, y, 1) : '#8cc0b0', x, y); } });
  canvasTex(S, 'hv_city', 190, 50, p => havana(moved(p, -290, 50 - HZ)));
}
export function paintFront(S) {
  if (S.textures.exists('hv_pool')) return; for (let i = 0; i < 2; i++) canvasTex(S, 'hv_palm' + i, 110, 96, p => palm(p, 55, 92, i ? 56 : 68, i ? 6 : -5));
  const straw = (P, E, o, back, { locks }) => { locks(); E('#e8d08c', 11.5, 5, 5, 3.4); P('#8c4c3c', 7, 6, 9, 1, true); P('#d8b870', 2, 7, 19, 2); P('#fff0b8', 13, 7, 8, 1, true); };
  const field = (P, E, o, back, { c, d, locks }) => { locks(); P(c, 6, 3, 11, 4); P(c, 5, 6, 13, 2); if (!back) P(d, 6, 8, 12, 1, true); P(d, 6, 5, 11, 1, true); };

  const T = [{ skin: 'tan', tunic: '#6c7c44', legs: '#4c5c3c', hat: field, hatCol: '#5c6c3c', beard: '#2c1c1c', sash: '#3c2c24' }, { skin: 'brown', tunic: '#d8c8a0', legs: '#8c7c64', hat: straw }, { skin: 'fair', tunic: '#f0ecdc', legs: '#34486c', hair: '#3c2420' }, { skin: 'brown', tunic: '#7c8448', legs: '#54603c', hat: 'band', hatCol: '#c83c3c', hair: '#241818', beard: '#241818' }, { skin: 'tan', tunic: '#5c94b0', legs: '#6c6458', hat: straw, moustache: '#241818' }, { skin: 'tan', robe: '#e8a4a0', top: '#f0ecdc', hat: 'longhair', hair: '#2c1a1c' }, { skin: 'brown', tunic: '#c8643c', legs: '#4c5470', hat: 'cap', hatCol: '#4c5470' }];
  T.forEach((o, i) => makePerson(S, 'hv_p' + i, o)); makePerson(S, 'hv_sol', { skin: 'tan', tunic: '#a8986c', legs: '#8c7c58', hat: 'cap', hatCol: '#b8a878' });
  canvasTex(S, 'hv_pool', 100, 44, ({ A }) => { for (let y = -20; y <= 20; y++) for (let x = -48; x <= 48; x++) { const d = Math.hypot(x / 47, y / 18); if (d < 1 && dith(x + 50, y + 50) + 0.47 < (1 - d) * 3) A(d < 0.62 ? '#fff0a8' : '#ffd870', d < 0.62 ? 0.72 : 0.5, 50 + x, 22 + y); } });
  canvasTex(S, 'hv_lamp', 20, 20, ({ E }) => { E('#fff4b0', 10, 10, 9, 9, 0.3); E('#fffce8', 10, 10, 4, 6, 0.9); });
  canvasTex(S, 'hv_shade', 34, 10, ({ A }) => { for (let k = 0; k < 20; k++) A('#0c2430', 0.42, 21 - k * 0.95, 1 + k * 0.28, 9, 1); });
  canvasTex(S, 'hv_jshade', 74, 16, ({ E }) => E('#0c2430', 37, 8, 34, 6, 0.55));
}
const PICS = { havana_jeep: 'havana-jeep', havana_night: 'havana-night', havana_day: 'havana-day', havana_cars: 'havana-cars' };
export function loadSprites(S, done) {
  const all = () => Object.keys(PICS).every(k => S.textures.exists(k)); const go = () => { if (!all()) return; const t = S.textures.get('havana_jeep'), c = S.textures.get('havana_cars'), w = c.getSourceImage().width / 4; if (!t.has('j0')) for (let i = 0; i < 24; i++) t.add('j' + i, 0, i % 8 * CELL, Math.floor(i / 8) * CELL, CELL, CELL); if (!c.has('c0')) for (let i = 0; i < 4; i++) c.add('c' + i, 0, i * w, 0, w, c.getSourceImage().height); done(); };
  if (all()) { go(); return; } for (const k in PICS) if (!S.textures.exists(k)) S.load.image(k, `assets/minigames/${PICS[k]}.png`); S.load.once('complete', go); S.load.start();
}

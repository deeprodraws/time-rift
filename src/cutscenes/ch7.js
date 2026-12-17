// Chapter 7's animated shots: Mansa Musa's caravan and his days in Cairo, the
// market of Timbuktu, the griot's tale of Sundiata, Songhay's rise and fall, and
// the rift closing over the savanna. People and animals are in ch7people.js.
// Original art, painted in code.

import { rect, poly, oval, blob, curve, stroke, onto, rnd, wash, cloud, mix } from '../core/anime.js';
import { W, H, INK, ease, zoomTo, talkFace, riftTear } from './kit.js';
import { layer } from './ch2cityfolk.js';
import { dk, lt, smear, bust, tuft, bird, smoke, flame } from './ch3people.js';
import { cast, party } from './ch3.js';
import { tiny } from './ch1people.js';
import { spr, put, mini, dromedary, farDrom, steed, horseman, person7, griot, paintMusa, paintSundiata, behind, GOLD, GOLDHI, GOLDLO } from './ch7people.js';

const clamp = k => k < 0 ? 0 : k > 1 ? 1 : k;

// Everything made inside fn belongs to one scene that can fade as a whole. Its live
// layers rest while it cannot be seen.
export function scene(A, shown, fn) {
  const G = { k: shown ? 1 : 0, list: [] }, add = A.add, live = A.live;
  A.add = o => { G.list.push([o, o.alpha ?? 1]); return add(o); };
  A.live = paint => live((c, f) => { if (G.k > 0.01) paint(c, f); });
  fn(G);
  A.add = add; A.live = live;
  G.fade = k => { G.k = k; G.list.forEach(([o, a]) => o.setAlpha(a * k).setVisible(k > 0.01)); };
  if (!shown) G.fade(0);
  return G;
}
// Over: the old scene stays until the new one covers it.
export const cross = (from, to, k) => { to.fade(k); from.fade(k >= 1 ? 0 : 1); };

// A close up that blinks and shifts.
export function closeUp(A, key, flip, x, y, paint, seed) {
  const draw = (b, s) => bust(A, `${key}_${b}${s}`, flip, c => paint(c, b, s));
  for (const b of [0, 1]) for (const s of [0, 1]) draw(b, s);
  if (y < 42) A.image(bust(A, `${key}_foot`, flip, c => { paint(c, 0, 0); c.clearRect(0, 0, 184, 196); }), x, 42);
  const im = A.image(draw(0, 0), x, y);
  return t => { const [, b, s] = talkFace(t, false, seed); im.setTexture(draw(b, s)).setPosition(x, y + Math.round(Math.sin(t / 1100 + seed) * 1.1)); };
}

// Townspeople of Mali, small.
export const MALI = [
  { skin: '#6c4430', top: '#f0e8d8', hat: 'turban', hatCol: '#f4f0e8', hem: '#3c6ca0' }, { skin: '#54341f', top: '#34508c', hat: 'cap', hatCol: '#c8502c', hem: '#e8d8b0' },
  { skin: '#7c4c34', top: '#d8742c', low: '#2c4474', wear: 'wrap', hat: 'scarf', hatCol: '#c83c34', head: 'bowl' }, { skin: '#8c5c3c', top: '#2c4c80', hat: 'turban', hatCol: '#24407c', veil: true, hold: 'staff', holdCol: '#8c6038' },
  { skin: '#5c3828', top: '#c89c3c', low: '#8c5428', wear: 'tunic', hat: 'hair', back: '#b88c50' }, { skin: '#744630', top: '#e8c85c', low: '#a83c48', wear: 'wrap', hat: 'scarf', hatCol: '#e8a03c' },
  { skin: '#4c3024', top: '#e8e0f0', hat: 'cap', hatCol: '#f4f0e4', beard: '#d8d4d8' }, { skin: '#6c4230', top: '#5c8c5c', hat: 'turban', hatCol: '#f0e0b8' },
  { skin: '#7c4c34', top: '#b84848', low: '#e8d8b4', wear: 'tunic', hat: 'cap', hatCol: '#2c5c8c', head: '#e8ecf4' }, { skin: '#5c3828', top: '#8c4c8c', low: '#4c2c5c', wear: 'wrap', hat: 'scarf', hatCol: '#e8d05c' }
];
const CAIRO = [
  { skin: '#c89468', top: '#e8dcc8', hat: 'turban', hatCol: '#f4f0e8', beard: '#3c2c2c' }, { skin: '#b88458', top: '#3c7468', hat: 'turban', hatCol: '#e8e0d0' }, { skin: '#d0a078', top: '#8c3c50', hat: 'scarf', hatCol: '#4c2c4c' },
  { skin: '#a87450', top: '#c8a050', low: '#7c5c3c', wear: 'tunic', hat: 'cap', hatCol: '#a83c34', back: '#c89c5c' }, { skin: '#c89468', top: '#4c5c8c', hat: 'turban', hatCol: '#e0c880' }, { skin: '#b88458', top: '#7c8c54', hat: 'scarf', hatCol: '#e8e0f0' }
];
// Small people on their way: list of [who, x, y, speed, dir]. They wrap round the picture.
export function crowd(c, f, set, id, list) { list.forEach(([n, x, y, v, d], i) => { const X = v ? (((x + d * f * v) % 540) + 540) % 540 - 30 : x; smear(c, 0.35, () => oval(c, '#2c1430', X, y, 7, 2)); put(c, mini(id + n, v ? (Math.floor(f / 2.2) + i) % 4 : 0, { ...set[n % set.length], still: !v }), X, y, d < 0); }); }
export const starsIn = (c, seed, n, deep) => { const r = rnd(seed); for (let i = 0; i < n; i++) rect(c, i % 5 ? '#b8b0f0' : '#ffffff', r() * W, r() * r() * deep, 1, 1); };
export function moonAt(c, x, y, R = 18) { for (const [q, k] of [[R * 2.2, 0.1], [R * 1.6, 0.16]]) smear(c, k, () => oval(c, '#d8ccff', x, y, q, q)); for (let v = -R; v < R; v++) for (let u = -R; u < R; u++) if (u * u + v * v < R * R) { const l = (-u * 0.5 - v * 0.6) / R, n = Math.sin(u * 0.5 + 1) * Math.cos(v * 0.45) + Math.sin(u * 0.23 - v * 0.31); rect(c, n > 0.75 ? '#c4b8d8' : l > 0.4 ? '#fffcf0' : l < -0.45 ? '#c8bcdc' : '#f0e8e8', x + u, y + v); } }

// ---------------------------------------------------------------- shot 1: the pilgrimage, 1324

// A ridge of sand: lit on one face, shaded past the crest, combed by the wind.
function dune(c, pts, base, [lit, col, shade, deep], seed, crest) {
  const r = rnd(seed), line = curve(pts);
  poly(c, col, [...line, [490, base], [-10, base]]);
  c.save(); c.beginPath(); line.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.lineTo(490, base); c.lineTo(-10, base); c.clip();
  pts.forEach(([x, y], i) => { const n = pts[i + 1]; if (n && n[1] > y + 4) blob(c, shade, [[x, y - 1], [(x + n[0]) / 2, (y + n[1]) / 2 - 2], [n[0] + 8, n[1] + 4], [n[0] - 10, n[1] + 22], [(x + n[0]) / 2 - 12, n[1] + 14], [x - 12, y + 26], [x + 3, y + 10]]); });
  for (let i = 0; i < 70; i++) { const x = r() * 500 - 10, y = pts[0][1] + r() * (base - pts[0][1]); smear(c, 0.4, () => stroke(c, r() > 0.5 ? lit : deep, curve([[x, y], [x + 12, y - 2], [x + 26 + r() * 20, y + 1]]), 1)); }
  c.restore(); stroke(c, lit, line, crest ?? 1);
}
function sahara(c) {
  wash(c, ['#241c58', '#5c3478', '#b4507c', '#f07c5c', '#ffb468', '#ffe4a0'], 0, 140); starsIn(c, 12, 40, 50);
  const dusk = ['#5c2c68', '#b84c70', '#f89070'], low = ['#b84c60', '#f08858', '#ffd890'];
  cloud(c, 90, 30, 1.2, dusk, 11); cloud(c, 300, 22, 1.3, dusk, 4); cloud(c, 440, 46, 1.1, dusk, 20); cloud(c, 200, 70, 0.8, low, 2); cloud(c, 400, 88, 0.8, low, 31); cloud(c, 30, 88, 0.7, low, 9);
  for (const [R, k] of [[64, 0.14], [44, 0.2], [30, 0.3]]) smear(c, k, () => oval(c, '#fff0b0', 118, 116, R * 1.2, R)); oval(c, '#fff4c8', 118, 116, 18, 18);
  dune(c, [[-10, 128], [60, 120], [130, 130], [210, 116], [290, 128], [370, 112], [440, 124], [490, 118]], 150, ['#ffcf94', '#d88070', '#a85474', '#8c446c'], 5);
  dune(c, [[-10, 142], [80, 136], [170, 146], [260, 134], [350, 148], [430, 138], [490, 142]], 176, ['#ffdc9c', '#e89c6c', '#b46470', '#9c5068'], 8);
  dune(c, [[-10, 168], [70, 172], [180, 160], [280, 172], [400, 158], [490, 168]], 214, ['#ffe8ac', '#f0b070', '#c07868', '#a86060'], 21, 2);
  dune(c, [[-10, 204], [120, 198], [250, 206], [380, 198], [490, 204]], 275, ['#fff0b8', '#e8a468', '#c88060', '#9c5858'], 33, 2);
  const r = rnd(3); for (let i = 0; i < 160; i++) { const y = 206 + r() * 62; rect(c, i % 3 ? '#ffd898' : '#b47058', r() * W, y, 2 + r() * 8, 1); }
}
// A tall Mamluk minaret: square below, eight sided above, galleries and a bulb at the top. Light from the left.
function minaret(c, x, base, h, w, col = '#e8c48c') {
  const shaft = (g, y0, y1, hw, band) => { for (let y = y1; y < y0; y++) for (let a = -hw; a < hw; a++) { const u = a / hw, l = u < -0.4 ? lt(col, 0.4) : u < 0.15 ? col : u < 0.6 ? mix(col, '#7c4460', 0.3) : mix(col, '#5c3058', 0.5), s = band && Math.floor((y - y1) / 4) % 2; rect(g, s ? mix(l, '#a84c3c', 0.45) : l, x + a, y); } };
  const gallery = (g, y, hw) => { for (let i = 0; i < 3; i++) rect(g, i === 2 ? lt(col, 0.4) : mix(col, '#7c4460', 0.35), x - hw + (2 - i), y - i, (hw - 2 + i) * 2, 1); rect(g, col, x - hw, y - 6, hw * 2, 3); for (let a = -hw; a < hw; a += 3) rect(g, '#6c3c50', x + a, y - 5, 1, 2); rect(g, lt(col, 0.5), x - hw, y - 6, hw, 1); };
  layer(c, g => {
    shaft(g, base, base - h * 0.5, w / 2, true); shaft(g, base - h * 0.5, base - h * 0.8, w * 0.37, false); shaft(g, base - h * 0.8, base - h * 0.93, w * 0.22, false);
    gallery(g, base - h * 0.5, w * 0.66); gallery(g, base - h * 0.8, w * 0.52);
    blob(g, col, [[x - w * 0.3, base - h * 0.95], [x - w * 0.24, base - h * 1.02], [x, base - h * 1.1], [x + w * 0.24, base - h * 1.02], [x + w * 0.3, base - h * 0.95], [x, base - h * 0.92]]); onto(g, () => smear(g, 0.4, () => rect(g, '#5c3058', x + 1, base - h * 1.1, w * 0.4, h * 0.17)));
    rect(g, GOLD, x, base - h * 1.1 - 8, 1, 9); oval(g, GOLD, x + 0.5, base - h * 1.1 - 3, 1.8, 1.8);
    for (const k of [0.16, 0.34]) { rect(g, '#5c3048', x - 2, base - h * k - 8, 5, 9); rect(g, '#ffb050', x - 1, base - h * k - 5, 2, 5); }
    for (const a of [-1, 1]) rect(g, '#5c3048', x + a * w * 0.17 - 1, base - h * 0.7, 2, 8);
  });
}
function stoneDome(c, x, base, r, col = '#d8ac78') {          // carved in zigzags, on a drum of windows
  layer(c, g => { for (let a = -r; a < r; a++) { const u = a / r; rect(g, u < -0.3 ? lt(col, 0.3) : u < 0.3 ? col : mix(col, '#5c3058', 0.4), x + a, base - 10, 1, 11); } for (let i = -2; i <= 2; i++) { rect(g, '#4c2848', x + i * r * 0.38 - 1, base - 8, 3, 6); if (i < 2) rect(g, '#ffb858', x + i * r * 0.38 - 1, base - 6, 2, 4); } });
  layer(c, g => { const h = r * 1.25; for (let y = 0; y < h; y++) { const k = y / h, half = r * Math.sqrt(1 - k ** 2.2); for (let a = -half; a < half; a++) { const u = a / half, z = (Math.abs(((a * (1 + k * 0.6) + 60) % 8) - 4) + y) % 6 < 1.6; let q = u < -0.35 ? lt(col, 0.45) : u < 0.2 ? col : u < 0.6 ? mix(col, '#7c4460', 0.3) : mix(col, '#5c3058', 0.5); if (z) q = mix(q, '#6c3c50', 0.32); rect(g, q, x + a, base - 11 - y); } } rect(g, GOLD, x, base - 20 - h, 1, 10); oval(g, GOLD, x + 0.5, base - 14 - h, 2, 2); });
}
function cairo(c) {
  wash(c, ['#3c5c9c', '#7c84b4', '#d8a4a0', '#ffc484', '#ffe8ac'], 0, 130);
  cloud(c, 60, 30, 1.2, ['#8c6c9c', '#e0a8a0', '#ffdcb0'], 6); cloud(c, 230, 22, 1.1, ['#7c6ca4', '#d8a4a8', '#ffd8b8'], 14); cloud(c, 150, 66, 0.7, ['#c88c8c', '#f8c090', '#fff0c8'], 3); cloud(c, 420, 40, 1.2, ['#7c6ca4', '#d8a0a4', '#ffd8b8'], 27);
  for (const [R, k] of [[52, 0.18], [34, 0.28]]) smear(c, k, () => oval(c, '#fff4c0', 30, 100, R, R)); oval(c, '#fffbe0', 30, 100, 13, 13);
  blob(c, '#c89088', [[200, 130], [260, 92], [330, 84], [420, 78], [500, 92], [500, 140], [200, 140]]);          // the pale hills behind the citadel
  layer(c, g => { poly(g, '#d8a07c', [[292, 92], [490, 84], [490, 124], [286, 126]]); onto(g, () => { for (let y = 86; y < 126; y += 4) for (let x = 286 + (y % 8); x < 490; x += 9) rect(g, '#b87c70', x, y, 7, 1); }); for (const x of [300, 346, 396, 444]) { rect(g, '#e0ac84', x, 78, 16, 46); onto(g, () => rect(g, '#b47868', x + 10, 78, 6, 46)); for (let i = 0; i < 3; i++) rect(g, '#e0ac84', x + i * 6, 74, 4, 4); } });
  for (let i = 0; i < 50; i++) {          // flat roofs, latticed windows, wind scoops
    const x = -6 + (i * 43) % 500, h = 22 + (i * 13) % 22, y = 148 - h - (i * 7) % 10, w = 20 + i % 3 * 5, col = ['#d8a880', '#c8946c', '#e4bc90', '#bc8470'][i % 4];
    rect(c, INK, x - 1, y - 1, w + 2, h + 60); rect(c, col, x, y, w, h + 60); rect(c, lt(col, 0.5), x, y, w, 1); rect(c, mix(col, '#5c3058', 0.4), x + w - 6, y, 6, h + 60); for (let k = 0; k + 6 < w - 5; k += 8) { rect(c, '#6c3c30', x + 2 + k, y + 5, 5, 7); for (let q = 0; q < 3; q++) rect(c, '#a8683c', x + 2 + k, y + 6 + q * 2, 5, 1); }
    if (i % 4 === 1) { poly(c, INK, [[x + 3, y], [x + 3, y - 8], [x + 11, y - 1]]); poly(c, '#e8c898', [[x + 4, y], [x + 4, y - 6], [x + 9, y]]); }
  }
  stoneDome(c, 112, 128, 22); stoneDome(c, 236, 130, 17, '#e0b888'); minaret(c, 74, 150, 112, 20); minaret(c, 160, 148, 128, 22, '#f0cc94'); minaret(c, 270, 146, 96, 17);
  // the front of a market hall in bands of red and white stone, pointed arches
  layer(c, g => {
    rect(g, '#f0d8b0', -4, 132, 308, 66); onto(g, () => { for (let y = 132; y < 198; y += 10) { rect(g, '#b86c50', -4, y, 308, 5); rect(g, '#8c4c48', -4, y + 4, 308, 1); rect(g, '#fff0cc', -4, y + 5, 308, 1); } for (let y = 132; y < 198; y += 5) for (let x = (y % 2) * 9; x < 304; x += 18) rect(g, '#a87860', x, y, 1, 5); });
    for (let x = -2; x < 302; x += 9) { poly(g, '#f0d8b0', [[x, 133], [x + 1, 127], [x + 3.5, 124], [x + 6, 127], [x + 7, 133]]); rect(g, '#fff0cc', x + 2, 127, 1, 4); }
  });
  for (let i = 0; i < 6; i++) layer(c, g => { const x = 26 + i * 52, A = k => curve([[x - 18 + k, 200], [x - 18 + k, 166], [x - 12 + k * 0.7, 152 + k], [x, 143 + k * 1.3], [x + 12 - k * 0.7, 152 + k], [x + 18 - k, 166], [x + 18 - k, 200]]); poly(g, '#fff0cc', A(0)); poly(g, '#7c3c3c', A(3)); poly(g, '#3c1c34', A(5)); onto(g, () => { smear(g, 0.5, () => oval(g, '#ff9840', x, 178, 12, 14)); rect(g, '#c8582c', x - 14, 184, 28, 3); for (let k = 0; k < 5; k++) { const q = ['#c83c48', '#3c7ca8', '#e8b040', '#4c9468', '#8c4c9c'][(i + k) % 5]; if (i % 2) { rect(g, q, x - 12 + k * 5, 166, 4, 12); rect(g, lt(q, 0.4), x - 12 + k * 5, 166, 1, 12); } else oval(g, q, x - 10 + k * 5, 182, 2.6, 3); } rect(g, '#ffe090', x - 1, 158, 3, 4); rect(g, '#3c1c24', x, 148, 1, 10); }); });
  layer(c, g => { poly(g, '#e0b080', [[-4, 197], [490, 197], [490, 274], [-4, 274]]); onto(g, () => { const r = rnd(9); for (let i = 0; i < 150; i++) { const y = 199 + r() * 70; rect(g, ['#f8d8a0', '#b88468', '#ecc08c'][i % 3], r() * 480, y, 3 + r() * 14, 1); } rect(g, '#8c5450', -4, 197, 494, 3); }); }, null);
}
function scaleTable(c, f, rich) {          // the changer's counter: a balance, and the gold that keeps coming
  const X = 178, Y = 216, tip = rich * 5 + Math.sin(f / 7) * 0.7;
  smear(c, 0.4, () => oval(c, '#3c1c34', X, Y, 36, 4));
  layer(c, g => { rect(g, '#8c4c2c', X - 32, 186, 64, 6); for (const a of [-29, 24]) rect(g, '#6c3824', X + a, 192, 5, 24); rect(g, '#a82c48', X - 30, 192, 60, 14); onto(g, () => { rect(g, '#d08850', X - 32, 186, 64, 1); for (let i = 0; i < 8; i++) { oval(g, GOLD, X - 26 + i * 7.6, 198, 2.4, 2.4); rect(g, GOLD, X - 30 + i * 7.6, 204, 5, 1); } rect(g, '#6c1c34', X - 30, 192, 60, 2); }); });
  layer(c, g => { const n = 5 + Math.round(rich * 17); for (let i = 0; i < n; i++) { const row = i < 8 ? 0 : i < 14 ? 1 : i < 19 ? 2 : 3, k = i - [0, 8, 14, 19][row], x = X + 3 + row * 2 + k * 3.6 + row, y = 184 - row * 3; oval(g, GOLDLO, x, y + 1, 3, 2); oval(g, GOLD, x, y, 3, 1.8); rect(g, GOLDHI, x - 1, y - 1, 2, 1); } });
  layer(c, g => { const x = X - 16; rect(g, '#b87c34', x - 1, 156, 3, 30); rect(g, '#b87c34', x - 6, 184, 13, 2); stroke(g, GOLD, [[x - 13, 158 - tip], [x + 14, 158 + tip]], 2); oval(g, GOLDHI, x + 0.5, 156, 2, 2); for (const [a, s] of [[-12, -1], [13, 1]]) { const y = 172 + s * tip; stroke(g, '#8c5c2c', [[x + a, 158 + s * tip], [x + a - 5, y]], 1); stroke(g, '#8c5c2c', [[x + a, 158 + s * tip], [x + a + 5, y]], 1); blob(g, '#d8a048', [[x + a - 7, y], [x + a + 7, y], [x + a + 3, y + 4], [x + a - 3, y + 4]]); if (s > 0) { oval(g, GOLD, x + a, y - 1, 4, 2); rect(g, GOLDHI, x + a - 2, y - 2, 2, 1); } else oval(g, '#8c94a4', x + a, y - 1, 2.6, 2); } });
  for (let i = 0; i < 6; i++) if ((f + i * 5) % 18 < 3) { const x = X + 4 + (i * 11) % 28, y = 172 + (i * 5) % 14; rect(c, '#ffffff', x - 2, y, 5, 1); rect(c, '#ffffff', x, y - 2, 1, 5); }
}

const KITS = [{ hide: '#c89c68', a: '#b83c34', b: '#2c5c8c', load: 'gold' }, { hide: '#b08454', a: '#2c5c8c', b: '#d8a040', load: 'tent', rider: '#f0e6d0' }, { hide: '#d8b07c', a: '#8c3c6c', b: '#3c7c6c', load: 'gold' }];
const musaHorse = (A, fr) => A.bake('c7_musahorse' + fr, 190, 206, c => {          // Musa rides a white mare under the parasol of a king
  const k = document.createElement('canvas'); k.width = 190; k.height = 206; const g = k.getContext('2d', { willReadFrequently: true }), ph = fr / 8 * Math.PI * 2, sw = Math.sin(ph) * 1.5;
  const L = paint => layer(g, paint, INK, 190, 206), st = Math.sin(ph);          // a man on foot behind the horse carries the parasol
  for (const [s, col] of [[-1, '#3c2420'], [1, '#54341f']]) L(p => stroke(p, col, [[46, 150], [46 + s * st * 6, 174], [44 + s * st * 13, 199 - Math.max(0, s * Math.cos(ph)) * 5]], 9, 6));
  L(p => { poly(p, '#d8b468', [[36, 104], [56, 104], [60, 160], [32, 160]]); onto(p, () => { rect(p, '#8c6840', 30, 100, 9, 64); rect(p, '#2c5c8c', 30, 152, 32, 4); for (const x of [43, 50]) rect(p, '#b84c34', x, 104, 1, 60); rect(p, '#8c3424', 30, 130, 32, 4); }); });
  L(p => { oval(p, '#54341f', 49, 92, 9, 10); rect(p, '#180c10', 54, 91, 2, 2); onto(p, () => rect(p, '#3c2420', 38, 80, 6, 24)); }); L(p => { poly(p, '#2c5c8c', curve([[39, 90], [41, 78], [52, 77], [59, 88], [48, 86]], true)); onto(p, () => rect(p, GOLD, 38, 85, 22, 2)); });
  L(p => { stroke(p, GOLD, [[62 + sw, 30], [62, 130]], 3); }); L(p => { stroke(p, '#d8b468', [[46, 108], [52, 120], [61, 116]], 8, 6); oval(p, '#54341f', 62, 116, 4, 4); });
  L(p => {
    const X = 74 + sw, Z = pts => pts.map(([a, b]) => [X + a, b]);
    blob(p, '#c83c34', Z([[-50, 50], [-40, 24], [0, 8], [40, 24], [50, 50], [0, 43]]));
    onto(p, () => { poly(p, '#842440', Z([[-60, 6], [-20, 6], [-34, 56], [-60, 56]])); for (const a of [-32, -11, 11, 32]) stroke(p, GOLD, curve(Z([[0, 8], [a * 0.8, 26], [a * 1.1, 52]])), 1); stroke(p, GOLD, curve(Z([[-50, 50], [0, 42], [50, 50]])), 3); }); for (let i = 0; i < 16; i++) rect(p, GOLD, X - 49 + i * 6.4, 49 - Math.sin(i / 15 * 3.14) * 5, 2, 6 + (i + fr) % 2);
    oval(p, GOLD, X, 6, 3, 4);
  });
  steed(g, 96, 200, 1.34, ph, { pose: 'walk', col: '#f0e8e0', mane: '#c8bcc4', cloth: '#a82c3c', trim: GOLD, rider: horseman({ robe: '#f4ead4', skin: '#8c5a3c', wrap: '#ffffff', sash: GOLD, boot: '#c8502c', cape: '#2c6c5c', crown: GOLD, big: 1.75 }) });
  c.drawImage(k, 0, 0);
});

function hajj(A) {
  let now = 0, at = -1;
  const row = [['herald', 396], ['herald', 290], ['musa', 150], ['camel', 0, 0], ['herald', -96], ['camel', -220, 1], ['camel', -380, 2]], SPAN = 900;
  let walk, boss, men;
  const out = scene(A, true, () => {
    A.image(A.bake('c7_sahara', W, H, sahara));
    A.live((c, f) => {
      for (let i = 0; i < 5; i++) bird(c, ((i * 120 + f * 1.1) % 560) - 40, 34 + (i * 23) % 46, 0.6, f, i, '#4c1c4c');
      for (let i = 0; i < 26; i++) { const x = ((i * 23 + f * 0.28) % 560) - 40, y = 127 + Math.sin(x / 46 + 1.2) * 5 - 3; put(c, farDrom(0.13, (Math.floor(f / 4) + i) % 8, 'x', { hide: '#6c3458', a: '#8c3c5c', b: '#8c3c5c', load: 'tent' }), x, y); }
      for (let i = 0; i < 13; i++) { const x = ((i * 48 + f * 0.6) % 624) - 60, y = 166 - Math.sin((x - 40) / 72) * 5, n = i % 3; if (i % 4 === 3) { for (let k = 0; k < 2; k++) put(c, mini('h' + (n + k) % 4, (Math.floor(f / 3) + i + k) % 4, { ...MALI[(n + k * 5) % 10], hold: 'staff', head: undefined }), x + k * 13 - 6, y + 2); } else { smear(c, 0.35, () => oval(c, '#5c2c48', x + 4, y, 18, 3)); put(c, farDrom(0.42, (Math.floor(f / 3) + i * 3) % 8, n, KITS[n]), x, y); } }
      for (let i = 0; i < 26; i++) { const q = ((f * 2.2 + i * 37) % 540) - 30, y = 170 + (i * 29) % 84; smear(c, 0.3, () => rect(c, '#fff0c0', q, y + Math.sin(f / 5 + i) * 2, 10 + i % 9, 1)); }          // blown sand
    });
    for (let fr = 0; fr < 8; fr++) { musaHorse(A, fr); person7(A, 'herald', 1, fr); KITS.forEach((k, i) => dromedary(A, i, fr, false, k)); }
    walk = row.map(([who, x, n], i) => ({ who, x, n, i, sh: A.add(A.scene.add.ellipse(x, 215, who === 'herald' ? 36 : 100, 7, 0x4c1c34, 0.4)), im: A.image(who === 'musa' ? musaHorse(A, 0) : who === 'camel' ? dromedary(A, n, 0, false, KITS[n]) : person7(A, 'herald', 1, 0), 0, 0) }));
    A.live((c, f) => { for (let i = 0; i < 22; i++) { const k = ((f * 0.8 + i * 5) % 20) / 20, x = ((i * 71 + f * 1.6) % 540) - 30; smear(c, 0.4 * (1 - k), () => oval(c, '#ffdca0', x, 215 - k * 9, 4 + k * 9, 2 + k * 4)); } });
  });
  const inn = scene(A, false, () => {
    A.image(A.bake('c7_cairo', W, H, cairo));
    A.live((c, f) => {
      for (let i = 0; i < 6; i++) bird(c, ((i * 90 + f * 1.3) % 560) - 40, 40 + (i * 19) % 50, 0.6, f, i, '#5c3c5c');
      smoke(c, 210, 124, f, { r: 2.5, h: 40, lean: 12, n: 14, k: 0.5 });
      crowd(c, f, CAIRO, 'ca', [[0, 20, 200, 0.5, 1], [1, 250, 201, 0.4, -1], [2, 90, 202, 0.3, 1], [3, 330, 203, 0.6, -1], [4, 400, 201, 0.35, 1], [5, 170, 203, 0.45, -1]]);
      scaleTable(c, f, ease((now - at - 600) / 4200));
    });
    men = cast(A, person7, [{ who: 'changer', x: 112, y: 214, dir: 1 }, { who: 'herald', x: 246, y: 215, dir: -1, off: 2 }, { who: 'teacher', x: 48, y: 216, dir: 1, off: 5 }]);
    boss = closeUp(A, 'c7_musa', true, 300, 44, paintMusa, 2);
  });
  return {
    tick(t, say) {
      now = t; if (say.line >= 1 && at < 0) at = t;
      const go = t * 0.018, fr = Math.floor(t / 280);
      walk.forEach(p => {
        const x = Math.round(((p.x + go + 400) % SPAN + SPAN) % SPAN - 400); p.sh.setPosition(x + (p.who === 'camel' ? 6 : 0), 215);
        if (p.who === 'herald') p.im.setTexture(person7(A, 'herald', 1, (Math.floor(t / 230) + p.i * 3) % 8)).setPosition(x - 48, 214 - 147 + (Math.floor(t / 300 + p.i) % 2));
        else if (p.who === 'musa') p.im.setTexture(musaHorse(A, (fr + 2) % 8)).setPosition(x - 96, 214 - 200);
        else p.im.setTexture(dromedary(A, p.n, (fr + p.i * 3) % 8, false, KITS[p.n])).setPosition(x - 70, 214 - 150);
      });
      if (at >= 0) cross(out, inn, clamp((t - at) / 900));
      men.step(t); boss(t);
      zoomTo(A, at < 0 ? 1 + 0.04 * ease(t / 9000) : 1.04 + 0.02 * ease((t - at) / 6000), at < 0 ? 240 : 300, 90);
    }
  };
}

// ---------------------------------------------------------------- shot 2: Timbuktu in the 1330s

const MUD = '#d09c64', MUDHI = '#f4cc90', MUDLO = '#8c5444';
// Mud brick plaster: hand smoothed, streaked by rain, lit from the left.
export function plaster(g, x, y, w, h, col = MUD, seed = 1) {
  const r = rnd(seed); rect(g, col, x, y, w, h);
  for (let i = 0; i < w * h / 34; i++) { const a = x + r() * w, b = y + r() * h; rect(g, mix(col, r() > 0.5 ? MUDHI : MUDLO, 0.22), a, b, Math.min(2 + r() * 6, x + w - a), 1); }
  for (let i = 0; i < w / 12; i++) { const a = x + r() * w; smear(g, 0.3, () => rect(g, MUDLO, a, y, 1, h * (0.2 + r() * 0.4))); }
  rect(g, MUDHI, x, y, w, 1);
}
const pegs = (g, x, y, w, step = 8) => { for (let a = x + step / 2; a < x + w - 1; a += step) { smear(g, 0.35, () => rect(g, '#4c2438', a + 1, y + 2, 5, 2)); rect(g, '#6c4030', a, y, 4, 2); rect(g, '#b87c4c', a, y, 2, 1); } };
const spikes = (g, x, y, w, n, h, col = MUD) => { for (let i = 0; i < n; i++) { const a = x + w * (i + 0.5) / n, q = w / n * 0.32; blob(g, col, [[a - q, y + 2], [a - q * 0.8, y - h * 0.6], [a, y - h], [a + q * 0.8, y - h * 0.6], [a + q, y + 2]]); rect(g, MUDHI, a - q * 0.6, y - h * 0.7, 1, h * 0.7); } };
// The tower of the Djinguereber mosque: a blunt cone of earth stuck all over with palm beams.
function mudTower(c, x, base, h, w, rows, seed) {
  layer(c, g => {
    const half = k => w / 2 * (1 - 0.5 * k ** 1.15); const r = rnd(seed);
    for (let y = 0; y < h; y++) { const q = half(y / h); for (let a = -q; a < q; a++) { const u = a / q; rect(g, u < -0.35 ? mix(MUD, MUDHI, 0.6 - (r() > 0.8 ? 0.2 : 0)) : u < 0.25 ? (r() > 0.9 ? mix(MUD, MUDLO, 0.2) : MUD) : u < 0.65 ? mix(MUD, MUDLO, 0.42) : mix(MUD, '#5c3048', 0.62), x + a, base - y); } }
    const q = half(1); rect(g, MUD, x - q - 1, base - h - 3, q * 2 + 2, 4); rect(g, MUDHI, x - q - 1, base - h - 3, q, 1); spikes(g, x - q - 1, base - h - 2, q * 2 + 2, 3, 8); blob(g, MUD, [[x - 3, base - h - 4], [x - 2, base - h - 12], [x, base - h - 17], [x + 2, base - h - 12], [x + 3, base - h - 4]]);
    for (let j = 1; j <= rows; j++) { const k = j / (rows + 1), hw = half(k); for (let a = -hw + 2 + (j % 2) * 4; a < hw - 1; a += 9) { const y = base - h * k; smear(g, 0.35, () => rect(g, '#4c2438', x + a + 1, y + 2, 5, 2)); rect(g, '#6c4030', x + a, y, 5, 2); rect(g, '#c08850', x + a, y, 2, 1); } for (const s of [-1, 1]) rect(g, s < 0 ? '#b87c4c' : '#6c4030', x + s * hw - (s < 0 ? 4 : 0), base - h * k, 4, 2); }
  });
}
function clayHouse(c, x, base, w, h, seed, o = {}) {
  layer(c, g => { plaster(g, x, base - h, w, h, o.col ?? MUD, seed); onto(g, () => smear(g, 0.4, () => rect(g, '#5c3048', x + w * 0.74, base - h, w, h))); if (o.spikes) spikes(g, x, base - h, w, o.spikes, 6, o.col ?? MUD); pegs(g, x + 2, base - h + 5, w - 4, 9);
    const dx = x + w * (o.door ?? 0.4); rect(g, '#4c2430', dx, base - 15, 9, 15); rect(g, '#8c4c30', dx + 1, base - 14, 7, 14); for (let i = 0; i < 4; i++) rect(g, GOLD, dx + 2 + (i % 2) * 4, base - 12 + (i >> 1) * 6, 1, 1); for (let a = x + 5; a < x + w - 6; a += 13) if (Math.abs(a - dx) > 8) { rect(g, '#4c2430', a, base - h + 12, 5, 6); rect(g, '#a8683c', a + 2, base - h + 12, 1, 6); rect(g, MUDHI, a - 1, base - h + 18, 7, 1); } });
}
function palm(c, x, base, h, f = 0) {
  layer(c, g => { const top = [x + 6, base - h]; stroke(g, '#8c6040', curve([[x, base], [x + 2, base - h * 0.5], top]), 5, 3); onto(g, () => { for (let y = 0; y < h; y += 4) rect(g, '#5c3c30', x - 3, base - y, 10, 1); stroke(g, '#c89464', curve([[x - 1, base], [x + 1, base - h * 0.5], [x + 5, base - h]]), 1); }); for (let i = 0; i < 9; i++) { const a = i / 8 * 3.6 - 0.2, q = Math.sin(f / 9 + i) * 1.5; const tip = [top[0] - Math.cos(a) * 24, top[1] - Math.sin(a) * 12 + 9 + q]; const leaf = curve([top, [top[0] - Math.cos(a) * 13, top[1] - Math.sin(a) * 13 - 2], tip]); stroke(g, i % 2 ? '#4c7c44' : '#346438', leaf, 4, 1); stroke(g, '#94b860', leaf.map(([p, r]) => [p, r - 1]), 1); } for (let i = 0; i < 4; i++) oval(g, '#c86c2c', top[0] - 3 + i * 2, top[1] + 4 + i % 2, 2, 2); });
}
function stall(c, x, base, w, col, goods) {          // poles, a striped awning, wares on a mat
  smear(c, 0.4, () => oval(c, '#4c2438', x + w / 2, base, w * 0.6, 4));
  layer(c, g => { for (const a of [1, w - 3]) rect(g, '#7c4c30', x + a, base - 38, 3, 38); });
  layer(c, g => { goods.forEach((q, i) => { const a = x + 8 + i * (w - 12) / goods.length, b = base - 2; if (q === 'salt') { poly(g, '#eef2fa', [[a - 2, b], [a, b - 17], [a + 9, b - 17], [a + 9, b]]); rect(g, '#a8b4d0', a + 6, b - 16, 3, 16); rect(g, '#c8d0e4', a, b - 9, 9, 1); } else if (q === 'book') { for (let k = 0; k < 4; k++) { rect(g, ['#8c3428', '#2c5c6c', '#a8702c', '#5c3458'][(k + i) % 4], a - 2 + k % 2, b - 3 - k * 3, 12, 3); rect(g, '#f4e8cc', a + 9 + k % 2, b - 3 - k * 3, 1, 2); } } else if (q === 'cloth') { for (let k = 0; k < 4; k++) { const t = ['#34508c', '#d8742c', '#e8d8b0', '#a83c48'][(k + i) % 4]; oval(g, t, a + 4, b - 2 - k * 4, 7, 2.6); rect(g, lt(t, 0.4), a, b - 3 - k * 4, 6, 1); } } else { blob(g, '#b87838', [[a - 4, b - 7], [a + 10, b - 7], [a + 7, b], [a - 1, b]]); for (let k = 0; k < 6; k++) oval(g, q, a - 2 + k * 2.2, b - 8 - (k % 3), 2, 2); } }); });
  layer(c, g => { const y = base - 42, ph = x; poly(g, col, [[x - 5, y + 4], [x + 4, y - 7], [x + w - 4, y - 7], [x + w + 5, y + 4]]); onto(g, () => { for (let a = -6; a < w + 8; a += 10) poly(g, '#f8ecd0', [[x + a, y + 5], [x + a + 5, y + 5], [x + a * 0.9 + 6, y - 8], [x + a * 0.9 + 2, y - 8]]); rect(g, '#fff8e0', x, y - 7, w, 1); smear(g, 0.3, () => rect(g, '#4c2438', x - 6, y + 2, w + 12, 3)); }); for (let a = -5; a < w + 4; a += 6) oval(g, (a + 5) % 12 ? col : '#f8ecd0', x + a + 3, y + 5, 3, 2.6); void ph; });
}
function timbuktuTown(c) {
  wash(c, ['#3c7cc0', '#6ca8dc', '#a8d0e4', '#e8e4c8', '#f8e4b4'], 0, 140);
  const day = ['#90a8cc', '#dce4ec', '#ffffff']; cloud(c, 70, 34, 1.3, day, 5); cloud(c, 250, 24, 1.2, day, 17); cloud(c, 420, 40, 1.4, day, 9); cloud(c, 350, 76, 0.7, ['#c0b8c4', '#f0e4d4', '#fff8e8'], 2); cloud(c, 20, 84, 0.7, ['#c0b8c4', '#f0e4d4', '#fff8e8'], 23);
  const far = curve([[-6, 132], [80, 126], [200, 132], [330, 125], [490, 131]]); poly(c, '#e4bc84', [...far, [490, 176], [-6, 176]]); stroke(c, '#fff0c4', far, 1);
  for (const [x, w, h, s] of [[-8, 44, 26, 3], [34, 30, 34, 4], [366, 34, 30, 5], [396, 46, 24, 6], [438, 50, 36, 7]]) clayHouse(c, x, 162, w, h, s, { col: '#dcb07c' });
  palm(c, 62, 160, 62); palm(c, 392, 158, 70); palm(c, 470, 164, 56);
  // the great mosque
  mudTower(c, 318, 160, 62, 34, 4, 12);
  layer(c, g => { plaster(g, 118, 118, 216, 52, MUD, 6); spikes(g, 118, 119, 216, 18, 9); onto(g, () => { for (let i = 0; i < 9; i++) { const x = 118 + i * 24; rect(g, mix(MUD, MUDHI, 0.4), x, 120, 8, 50); rect(g, mix(MUD, MUDLO, 0.5), x + 8, 120, 3, 50); } }); pegs(g, 120, 126, 212, 10); pegs(g, 125, 136, 206, 10); for (let i = 0; i < 8; i++) { const x = 130 + i * 24; blob(g, '#4c2430', [[x, 171], [x, 154], [x + 4, 148], [x + 8, 154], [x + 8, 171]]); rect(g, '#8c4c30', x + 2, 156, 5, 14); } });
  mudTower(c, 214, 172, 112, 62, 8, 5);
  layer(c, g => { blob(g, MUDHI, [[200, 174], [200, 156], [205, 146], [214, 141], [223, 146], [228, 156], [228, 174]]); blob(g, '#3c1c2c', [[204, 174], [204, 158], [208, 150], [214, 147], [220, 150], [224, 158], [224, 174]]); rect(g, '#8c4c30', 206, 158, 7, 16); for (let i = 0; i < 6; i++) rect(g, GOLD, 207 + (i % 2) * 3, 160 + (i >> 1) * 4, 1, 1); });
  // market ground: pale sand, footprints, a swept path
  layer(c, g => { poly(g, '#ecc48c', [[-4, 168], [490, 168], [490, 274], [-4, 274]]); onto(g, () => { const r = rnd(4); for (let i = 0; i < 260; i++) { const y = 170 + r() ** 1.3 * 100; rect(g, ['#fff0c0', '#c89868', '#dcb07c'][i % 3], r() * 480, y, 2 + r() * (y - 160) * 0.16, 1); } smear(g, 0.35, () => { blob(g, '#a8705c', [[110, 170], [340, 170], [370, 182], [240, 188], [130, 184]]); }); }); }, null);
  stall(c, 22, 190, 62, '#c8442c', ['#e8a03c', 'cloth', '#88a848']); stall(c, 344, 190, 64, '#2c5c8c', ['salt', 'salt', 'book']); stall(c, 420, 194, 58, '#c88c2c', ['book', 'cloth', '#c84838']);
}

function timbuktu(A) {
  let now = 0, at = -1;
  A.image(A.bake('c7_timbuktu', W, H, timbuktuTown));
  A.live((c, f) => {
    for (let i = 0; i < 7; i++) bird(c, ((i * 80 + f * 1.2) % 560) - 40, 44 + (i * 23) % 60, 0.6, f, i, '#4c5470');
    smoke(c, 420, 128, f, { r: 3, h: 46, n: 14, k: 0.5, cols: ['#b8a0a0', '#e0d0c4', '#ffffff'] }); smoke(c, 42, 126, f + 9, { r: 2.5, h: 36, n: 12, k: 0.5, cols: ['#b8a0a0', '#e0d0c4', '#ffffff'] });
    const run = at < 0 ? 1 : 2.4;          // everyone hurries once the sky splits
    crowd(c, f * run, MALI, 'ma', [[0, 150, 184, 0.3, 1], [1, 260, 183, 0.24, -1], [2, 60, 196, 0.36, 1], [3, 330, 186, 0.28, -1], [4, 420, 198, 0.42, -1], [5, 200, 196, 0.33, 1], [6, 120, 188, 0.2, 1], [7, 480, 188, 0.3, -1], [8, 290, 200, 0.4, 1], [9, 20, 201, 0.3, 1]]);
    if (at >= 0) { const o = ease((now - at) / 1100); smear(c, 0.28 * o, () => { oval(c, '#c8a0ff', 250, 190, 180 * o, 16 * o); oval(c, '#f4e4ff', 250, 186, 90 * o, 8 * o); }); riftTear(c, f, 256, 76, o * 0.84); }
  });
  const men = cast(A, person7, [{ who: 'student', x: 28, y: 214, dir: 1 }, { who: 'teacher', x: 98, y: 215, dir: -1 }, { who: 'trader', x: 350, y: 214, dir: 1 }, { who: 'vendor', x: 432, y: 215, dir: -1 }]);
  const salt = A.image(A.bake('c7_salt', 60, 40, c => layer(c, g => { for (const [x, y, lean] of [[4, 12, 2], [17, 9, 0], [31, 14, -3]]) { poly(g, '#c4b4ac', [[x, 36], [x + 2 + lean, y], [x + 12 + lean, y - 1], [x + 12, 36]]); poly(g, '#8c7880', [[x + 12, 36], [x + 12 + lean, y - 1], [x + 16 + lean, y + 2], [x + 16, 34]]); stroke(g, '#e4dcd0', [[x + 3 + lean, y + 2], [x + 2, 33]], 1); for (let k = 0; k < 7; k++) rect(g, k % 2 ? '#a89490' : '#dcd0c4', x + 3 + (k * 5) % 8, y + 3 + (k * 7) % (33 - y), 2, 1); for (const u of [y + 6, 30]) stroke(g, '#8c5c34', [[x, u], [x + 12, u + 1], [x + 16, u - 1]], 1); } }, INK, 60, 40)), 292, 180);
  const four = party(A, { light: '#e8d0ff', ground: 214, land: 0 });
  for (const n of ['student', 'teacher', 'trader', 'vendor']) for (const d of [-1, 1]) for (let i = 0; i < 8; i++) person7(A, n, d, i);
  return {
    tick(t, say) {
      now = t; if (say.line >= 1 && at < 0) at = t;
      const q = at < 0 ? 0 : t - at;
      if (at >= 0) { men[0].dir = 1; men[1].dir = 1; men[1].x = 98 - 26 * ease(q / 500); men[0].x = 28 - 14 * ease(q / 500); men[3].x = 432 + 18 * ease(q / 500); men[2].x = 350 + Math.max(0, q - 200) * 0.14; salt.setAlpha(1 - clamp((q - 700) / 400)); men[2].sh.setAlpha(men[2].x > 500 ? 0 : 0.4); }
      men.step(t); four.tick(at < 0 ? -5000 : q - 1000);
      zoomTo(A, 1.06 - 0.06 * ease(t / 7000), 220, 70);
    }
  };
}

// ---------------------------------------------------------------- shot 3: the epic of Sundiata, as the griots tell it

const NIGHT = '#1c0c24';
function taleSky(c) {
  wash(c, ['#34144c', '#7c1c50', '#c43444', '#f06838', '#ffa848', '#ffe08c'], 0, 178); starsIn(c, 8, 30, 36);
  cloud(c, 60, 40, 1.3, ['#5c1c50', '#a82c50', '#e8604c'], 4); cloud(c, 430, 34, 1.4, ['#5c1c50', '#a82c50', '#e8604c'], 13); cloud(c, 90, 92, 0.9, ['#b0304c', '#e86444', '#ffb060'], 8); cloud(c, 416, 98, 1, ['#b0304c', '#e86444', '#ffb060'], 26);
  for (const [R, k] of [[110, 0.12], [94, 0.18]]) smear(c, k, () => oval(c, '#ffe08c', 212, 112, R, R));
  for (let y = -76; y < 76; y++) { const h = Math.sqrt(76 * 76 - y * y); rect(c, mix('#fff4b8', '#ff9040', clamp((y + 76) / 152)), 212 - h, 112 + y, h * 2, 1); }
  for (const [y, w, o] of [[96, 70, -20], [128, 90, 16], [143, 60, -8], [156, 76, 4]]) { rect(c, '#f08440', 212 - w + o, y, w * 1.5, 2); rect(c, '#f8a850', 212 - w * 0.7 + o, y + 2, w, 1); }
  const hill = curve([[-6, 158], [50, 148], [110, 160], [170, 154], [240, 164], [320, 154], [400, 146], [490, 158]]); poly(c, '#a82c48', [...hill, [490, 220], [-6, 220]]); stroke(c, '#f07048', hill, 1);
  for (const [x, s] of [[30, 0.8], [392, 1], [452, 0.7]]) acacia(c, x, 156, 34 * s, '#7c1c40');
  const hill2 = curve([[-6, 172], [80, 166], [170, 174], [320, 170], [420, 164], [490, 172]]); poly(c, '#741c40', [...hill2, [490, 230], [-6, 230]]);
}
export function acacia(c, x, base, h, col, hi) {
  stroke(c, col, curve([[x, base], [x - 1, base - h * 0.4], [x - h * 0.3, base - h * 0.8]]), Math.max(2, h * 0.1), 1); stroke(c, col, curve([[x, base - h * 0.35], [x + h * 0.2, base - h * 0.6], [x + h * 0.42, base - h * 0.8]]), Math.max(1, h * 0.07), 1); stroke(c, col, [[x, base - h * 0.4], [x + 1, base - h * 0.85]], Math.max(1, h * 0.06), 1);
  for (const [a, b, w] of [[-0.35, 0.84, 0.46], [0.38, 0.84, 0.44], [0, 0.95, 0.6]]) { oval(c, col, x + a * h, base - b * h, w * h, h * 0.1); if (hi) oval(c, hi, x + a * h - 2, base - b * h - h * 0.03, w * h * 0.7, h * 0.045); }
}
function ravine(c) {          // two cliffs and the gulf between them
  const L = p => p.map(([x, y]) => [x === 490 ? x : x - 40, y]);
  layer(c, g => {
    poly(g, '#2c102c', L([[-6, 176], [60, 174], [130, 177], [186, 175], [196, 180], [190, 194], [200, 208], [194, 226], [204, 274], [-6, 274]])); poly(g, '#2c102c', L([[490, 174], [420, 176], [350, 173], [306, 175], [298, 181], [306, 192], [296, 206], [304, 224], [294, 274], [490, 274]]));
    onto(g, () => { for (const [x, d] of [[152, -1], [260, 1]]) { stroke(g, '#c8483c', [[x, 178], [x - 4 * d * -1, 194], [x + 4 * d * -1, 210], [x, 230]], 2, 1); for (let i = 0; i < 12; i++) stroke(g, '#54203c', [[x + d * (6 + i * 9), 180 + (i * 7) % 14], [x + d * (4 + i * 9), 214 + (i * 11) % 30]], 2, 1); } stroke(g, '#e86c48', L([[-6, 176], [60, 174], [130, 177], [186, 175]]), 1); stroke(g, '#e86c48', L([[306, 175], [350, 173], [420, 176], [490, 174]]), 1); });
  }, '#180818');
}
const RIDER = { shade: NIGHT, robe: NIGHT, lance: 4 };
function tale(c, f, t) {
  const draw = (x, y, o) => steed(c, x, y, 0.9, f * 0.95, { shade: NIGHT, ...o });
  // the mare: a run, one long leap through the sun, and a halt on the far side
  const a = t / 1000; let x, y = 176, o;
  if (a < 1.5) { x = -70 + a * 160; o = { pose: 'gallop' }; } else if (a < 4.1) { const k = (a - 1.5) / 2.6; x = 170 + k * 170; y = 176 - Math.sin(k * Math.PI) * 58; o = { pose: 'leap', rot: 0.34 - k * 0.62 }; } else { const k = ease((a - 4.1) / 1.5); x = 340 + k * 26; o = k < 0.8 ? { pose: 'gallop' } : { pose: 'stand' }; }
  if (a > 1.5 && a < 2.1) for (let i = 0; i < 9; i++) { const k = (a - 1.5) / 0.6; oval(c, '#5c1c34', 176 - i * 5 + k * 6, 174 - (i % 4) * 4 * k - k * 6, 3 + k * 3, 2 + k * 2); }
  if (a > 4) for (let i = 0; i < 9; i++) { const k = (a - 4) / 0.8; if (k < 1) { smear(c, 1 - k, () => oval(c, '#5c1c34', 340 + i * 5, 174 - (i % 4) * 4 * k, 3 + k * 4, 2 + k * 2)); } }
  draw(x, y, { ...o, rider: horseman({ ...RIDER, cape: NIGHT, raise: a > 5.6 }) });
  // Sumaworo comes after him, and his horse goes down at the brink
  if (a > 3.6) {
    const b = a - 3.6, p = b < 1.7 ? -60 + b * 118 : 140; const fall = clamp((b - 1.7) / 0.5);
    if (fall > 0) for (let i = 0; i < 14; i++) { const k = clamp((b - 1.7) / 1.8); if (k < 1) smear(c, 0.8 * (1 - k), () => oval(c, '#7c2440', 130 + i * 5, 175 - (i * 5 % 22) * k, 5 + k * 6, 3 + k * 4)); }
    const gone = clamp((a - 9.1) / 0.8), up = a > 6.8;
    if (!up) steed(c, p, 176 + fall * 7, 0.9, f * 0.95, { shade: NIGHT, pose: fall > 0.3 ? 'fallen' : 'gallop', rot: -0.3 * fall, up: -14 * fall, rider: horseman({ ...RIDER, robe: NIGHT, plume: NIGHT }) });
    else if (a < 7.4) steed(c, p - 36, 176, 0.9, 0, { shade: NIGHT, pose: 'fallen', up: -22 + 10 * clamp((a - 7.1) / 0.3), head: 10 });
    else if (a < 8.8) { const run = (a - 7.4) / 1.4; c.save(); c.translate(p - 36 - run * run * 190, 0); c.scale(-1, 1); steed(c, 0, 176, 0.9, f * 0.95, { shade: NIGHT, pose: 'gallop' }); c.restore(); }          // his horse bolts, and he stands alone
    // the sorcerer king on foot, then Fakoli's axe, a flash, and only birds
    if (up && gone < 1) smear(c, 1 - gone, () => { poly(c, NIGHT, curve([[160, 176], [157, 146], [161, 128], [168, 125], [175, 130], [177, 150], [182, 176]], true)); oval(c, NIGHT, 168, 119, 6, 7); for (const d of [-1, 1]) stroke(c, NIGHT, curve([[168 + d * 4, 113], [168 + d * 11, 107], [168 + d * 9, 98]]), 3, 1); stroke(c, NIGHT, [[174, 133], [184, 148]], 4, 3); });
    if (a > 7.8) { const k = ease((a - 7.8) / 0.9), fx = 10 + k * 112, hit = clamp((a - 8.75) / 0.25), s = Math.sin(a * 12) * (k < 1 ? 5 : 1); stroke(c, NIGHT, [[fx, 152], [fx - s, 164], [fx - s - 2, 176]], 6, 4); stroke(c, NIGHT, [[fx + 2, 152], [fx + s + 2, 164], [fx + s + 5, 176]], 6, 4); poly(c, NIGHT, [[fx - 8, 156], [fx - 7, 128], [fx + 7, 128], [fx + 10, 156]]); oval(c, NIGHT, fx + 2, 121, 6, 7); poly(c, NIGHT, [[fx - 5, 118], [fx + 2, 106], [fx + 9, 117]]); const ax = fx + 14 + hit * 10, ay = 112 + hit * 24; stroke(c, NIGHT, [[fx + 4, 132], [fx + 12, 130 - (1 - hit) * 8], [ax, ay]], 4, 3); stroke(c, NIGHT, [[ax - 2, ay + 8 - hit * 8], [ax + 10 + hit * 6, ay - 18 + hit * 16]], 2); poly(c, NIGHT, [[ax + 6 + hit * 5, ay - 16 + hit * 12], [ax + 18 + hit * 5, ay - 20 + hit * 16], [ax + 17 + hit * 4, ay - 8 + hit * 18]]); }
    if (a > 8.95 && a < 9.55) { const k = (a - 8.95) / 0.6; smear(c, 1 - k, () => { for (let i = 0; i < 12; i++) { const n = i / 12 * 6.28; stroke(c, '#fff8d0', [[168 + Math.cos(n) * 10, 140 + Math.sin(n) * 10], [168 + Math.cos(n) * (24 + k * 40), 140 + Math.sin(n) * (20 + k * 34)]], 3, 1); } oval(c, '#fffce8', 168, 140, 16 * (1 - k), 22 * (1 - k)); }); }
    if (a > 9.2) for (let i = 0; i < 14; i++) { const k = (a - 9.2) * (0.8 + (i % 4) * 0.12); bird(c, 168 + k * (14 + i * 5) + Math.sin(i * 3) * 12, 146 - k * (16 + (i * 7) % 22) + Math.cos(i * 5) * 14, 0.8, f, i, NIGHT); }
  }
}
function hut(c, x, base, w, seed, { col = '#d8a470', roof = '#c8963c' } = {}) {          // a round clay house under a cone of thatch
  const h = w * 0.42; layer(c, g => { for (let a = -w / 2; a < w / 2; a++) { const u = a / (w / 2); rect(g, u < -0.5 ? lt(col, 0.45) : u < 0.2 ? col : u < 0.65 ? mix(col, '#7c4050', 0.32) : mix(col, '#5c3048', 0.52), x + a, base - h + Math.abs(u) ** 2 * -1, 1, h + 1); } const r = rnd(seed); onto(g, () => { for (let i = 0; i < w * 0.7; i++) rect(g, '#b07c54', x - w / 2 + r() * w, base - r() * h, 2 + r() * 4, 1); for (let a = -w / 2; a < w / 2; a += 5) poly(g, '#8c3c2c', [[x + a, base - h * 0.4], [x + a + 2.5, base - h * 0.55], [x + a + 5, base - h * 0.4]]); }); rect(g, '#3c1c28', x - w * 0.09, base - h * 0.8, w * 0.19, h * 0.8); rect(g, '#8c5030', x - w * 0.09, base - h * 0.8, w * 0.06, h * 0.8); });
  layer(c, g => { const t = base - h - w * 0.5; blob(g, roof, [[x - w * 0.66, base - h + 4], [x - w * 0.34, base - h - w * 0.2], [x - 2, t], [x + 2, t], [x + w * 0.34, base - h - w * 0.2], [x + w * 0.66, base - h + 4], [x, base - h + 7]]); onto(g, () => { for (let i = -12; i <= 12; i++) stroke(g, i < -3 ? (i % 2 ? '#f0d080' : '#d8a850') : i < 5 ? (i % 2 ? '#d8a850' : '#a87430') : (i % 2 ? '#a87430' : '#7c5030'), [[x + i * 0.3, t], [x + i * w * 0.057, base - h + 8]], 1); for (const k of [0.35, 0.7]) stroke(g, '#7c5030', curve([[x - w * 0.62 * k, t + w * 0.52 * k], [x, t + w * 0.58 * k], [x + w * 0.62 * k, t + w * 0.52 * k]]), 1); }); rect(g, '#7c5030', x - 2, t - 4, 4, 6); });
}
export function baobab(c, x, base, s, [lit, col, shade, leaf, leafHi], seed = 1) {
  layer(c, g => {
    const Q = pts => pts.map(([a, b]) => [x + a * s, base - b * s]), r = rnd(seed);
    const limb = (pts, a, b) => stroke(g, col, curve(Q(pts)), a * s, Math.max(1, b * s));
    blob(g, col, Q([[-26, -1], [-19, 10], [-17, 34], [-19, 58], [-12, 70], [0, 66], [13, 70], [19, 56], [17, 32], [20, 10], [28, -1], [10, 2], [-8, 2]]));
    for (const [p, a, b] of [[[[-14, 62], [-30, 76], [-48, 80], [-60, 92]], 11, 2], [[[-8, 64], [-18, 86], [-34, 100]], 10, 2], [[[0, 64], [-2, 86], [4, 108]], 10, 2], [[[8, 64], [22, 84], [32, 102]], 10, 2], [[[14, 60], [34, 74], [54, 78], [64, 92]], 11, 2], [[[-30, 76], [-40, 92], [-38, 102]], 5, 1], [[[34, 74], [44, 90], [52, 100]], 5, 1], [[[-2, 86], [-12, 100]], 4, 1], [[[22, 84], [16, 100]], 4, 1]]) limb(p, a, b);
    onto(g, () => { poly(g, shade, Q([[5, 72], [34, 72], [34, -4], [8, -4], [9, 30]])); stroke(g, shade, curve(Q([[20, 78], [44, 78], [60, 88]])), 4 * s, 1); for (let i = 0; i < 16; i++) { const a = -20 + i * 2.6; stroke(g, i < 6 ? lit : shade, curve(Q([[a * 1.1, 0], [a * 0.8, 30], [a * 0.8 + r() * 4, 62]])), 1); } stroke(g, lit, curve(Q([[-16, 8], [-13, 34], [-15, 58]])), 3 * s, 1); });
    for (const [a, b, w] of [[-60, 95, 13], [-44, 103, 14], [-28, 105, 13], [-10, 106, 12], [6, 111, 14], [26, 106, 13], [44, 103, 14], [62, 96, 13], [-48, 88, 9], [52, 88, 9]]) { oval(g, leaf, ...Q([[a, b]])[0], w * s, w * 0.55 * s); oval(g, leafHi, ...Q([[a - 2, b + 2]])[0], w * 0.65 * s, w * 0.28 * s); for (let i = 0; i < 6; i++) rect(g, i % 2 ? leaf : leafHi, ...Q([[a + (r() - 0.5) * w * 2, b + (r() - 0.5) * w * 1.1]])[0], 3 * s, 1); }
  });
}
function manden(c) {
  wash(c, ['#4c74b8', '#8cb0d8', '#f0d4b0', '#ffc47c', '#ffe8a8'], 0, 142);
  const sun = ['#b87c8c', '#f8bc94', '#fff0cc']; cloud(c, 60, 34, 1.2, sun, 3); cloud(c, 220, 24, 1.1, sun, 12); cloud(c, 410, 40, 1.3, sun, 22); cloud(c, 140, 72, 0.7, sun, 7);
  for (const [R, k] of [[50, 0.2], [34, 0.3]]) smear(c, k, () => oval(c, '#fff8d0', 206, 112, R, R)); oval(c, '#fffce4', 206, 112, 14, 14);
  const hill = curve([[-6, 130], [60, 116], [130, 128], [210, 120], [300, 130], [400, 114], [490, 126]]); poly(c, '#a88c74', [...hill, [490, 160], [-6, 160]]); stroke(c, '#f4d8a8', hill, 1);
  const near = curve([[-6, 142], [100, 136], [240, 144], [490, 136]]); poly(c, '#9c9c54', [...near, [490, 180], [-6, 180]]); stroke(c, '#e8dc8c', near, 1);
  for (const [x, h] of [[18, 30], [98, 24], [270, 28], [330, 22]]) acacia(c, x, 144, h, '#4c5c34', '#8ca04c');
  baobab(c, 262, 168, 0.86, ['#e0b48c', '#b07c64', '#7c4c54', '#4c7440', '#94b054'], 4);
  hut(c, 34, 172, 46, 2); hut(c, 92, 166, 38, 5, { roof: '#d8a850' }); hut(c, 142, 170, 44, 9); hut(c, 324, 170, 50, 12, { roof: '#d8a850' });
  layer(c, g => { poly(g, '#e0a868', [[-4, 166], [490, 166], [490, 274], [-4, 274]]); onto(g, () => { const r = rnd(5); for (let i = 0; i < 240; i++) { const y = 168 + r() * 100; rect(g, ['#ffdc9c', '#b87c54', '#ecc080'][i % 3], r() * 480, y, 2 + r() * (y - 156) * 0.14, 1); } for (let i = 0; i < 40; i++) { const x = r() * 480; stroke(g, '#8c9448', [[x, 170 + r() * 4], [x + 1, 165]], 1); } }); }, null);
}

function sundiata(A) {
  let now = 0, at = -1, man, men, g1, g2;
  const talk = scene(A, true, () => {
    A.image(A.bake('c7_tale', W, H, taleSky));
    A.live((c, f) => { for (let i = 0; i < 4; i++) bird(c, ((i * 140 + f * 0.9) % 560) - 40, 30 + (i * 17) % 40, 0.7, f, i, '#4c1434'); });
    A.image(A.bake('c7_ravine', W, H, ravine));
    A.live((c, f) => {
      c.save(); c.translate(-40, 0); tale(c, f, now); c.restore();
      smear(c, 0.26 + 0.05 * Math.sin(f / 2), () => oval(c, '#ff9840', 400, 206, 84, 24)); flame(c, 338, 218, 20, 30, f, 3); for (let i = 0; i < 12; i++) { const q = ((f * 0.8 + i * 5) % 30) / 30; rect(c, q < 0.5 ? '#ffe890' : '#ff9048', 330 + (i * 7) % 18 + Math.sin(f / 4 + i) * 4, 206 - q * 70, 1 + i % 2, 1 + i % 2); }          // the sparks rise into his story
      layer(c, g => { for (const [a, b] of [[326, 350], [330, 354]]) stroke(g, '#5c3428', [[a, 220], [b, 215]], 4); for (const x of [322, 332, 346, 356]) oval(g, '#6c5060', x, 220, 5, 3); });
    });
    for (let i = 0; i < 4; i++) griot(A, i, { name: 'fire', light: '#ffb060', flip: true });
    A.add(A.scene.add.ellipse(422, 217, 84, 8, 0x10040c, 0.5)); g1 = A.image(griot(A, 0, { name: 'fire', light: '#ffb060', flip: true }), 354, 92);
  });
  const feast = scene(A, false, () => {
    A.image(A.bake('c7_manden', W, H, manden));
    A.live((c, f) => {
      for (let i = 0; i < 7; i++) bird(c, ((i * 80 + f * 1.4) % 560) - 40, 40 + (i * 21) % 50, 0.6, f, i, '#4c4464');
      smoke(c, 92, 128, f, { r: 3, h: 40, n: 12, k: 0.5 });
      for (let i = 0; i < 24; i++) { const x = 8 + i * 13.2, y = 180 + (i * 7) % 11, hop = Math.max(0, Math.sin(f / 2 + i * 1.7)) * 4, n = i % 10; smear(c, 0.35, () => oval(c, '#4c2430', x, y, 7, 2)); put(c, mini('mj' + n, 0, { ...MALI[n], still: true, head: undefined, hold: i % 6 === 2 ? 'banner' : undefined, holdCol: i % 4 ? '#e8b83c' : '#b83c34' }), x, y - hop, x > 200); }
      for (let i = 0; i < 16; i++) { const q = ((f * 0.7 + i * 11) % 60) / 60; rect(c, ['#ffe890', '#f07848', '#ffffff'][i % 3], 10 + (i * 41) % 290 + Math.sin(f / 5 + i) * 6, 90 + q * 100, 2, 1 + i % 2); }          // thrown petals
    });
    for (let i = 0; i < 4; i++) griot(A, i, { name: 'day', robe: '#f0e0b8' });
    men = cast(A, person7, [{ who: 'hunter', x: 150, y: 213, dir: 1 }, { who: 'vendor', x: 208, y: 214, dir: 1, off: 2 }, { who: 'elder', x: 262, y: 213, dir: 1, off: 5 }]);
    A.add(A.scene.add.ellipse(64, 217, 84, 8, 0x3c1c2c, 0.4)); g2 = A.image(griot(A, 0, { name: 'day', robe: '#f0e0b8' }), 2, 93);
    man = closeUp(A, 'c7_sund', true, 298, 46, paintSundiata, 3);
  });
  return {
    tick(t, say) {
      now = t; if (say.line >= 1 && at < 0) at = t;
      const p = [0, 1, 2, 3, 2, 1][Math.floor(t / 190) % 6]; g1.setTexture(griot(A, p, { name: 'fire', light: '#ffb060', flip: true })); g2.setTexture(griot(A, p, { name: 'day', robe: '#f0e0b8' }));
      if (at >= 0) { cross(talk, feast, clamp((t - at) / 900)); men.forEach((m, i) => { m.hop = Math.max(0, Math.sin((t - at) / 210 + i * 1.9)) * 5; }); }
      men.step(t); man(t);
      zoomTo(A, at < 0 ? 1.07 - 0.07 * ease(t / 8000) : 1 + 0.04 * ease((t - at) / 7000), at < 0 ? 240 : 320, 90);
    }
  };
}

// ---------------------------------------------------------------- shot 4: Songhay, 1464 to 1591

function niger(c) {
  wash(c, ['#3474b8', '#68a4d8', '#a8d0e0', '#f0e4c0', '#ffd898'], 0, 132);
  const day = ['#8ca0c4', '#e0e0e4', '#ffffff']; cloud(c, 80, 30, 1.3, day, 15); cloud(c, 270, 40, 1.1, day, 6); cloud(c, 430, 26, 1.3, day, 28); cloud(c, 170, 76, 0.7, ['#c8b4bc', '#f4e0c8', '#fffaf0'], 3);
  const bank = curve([[-6, 124], [100, 120], [220, 126], [350, 119], [490, 125]]); poly(c, '#c8a868', [...bank, [490, 148], [-6, 148]]); stroke(c, '#fff0b4', bank, 1);
  for (const [x, w, h, s] of [[16, 34, 18, 3], [56, 26, 22, 4], [226, 30, 18, 5], [262, 36, 24, 6], [304, 26, 17, 8], [420, 40, 20, 9], [456, 34, 26, 10]]) clayHouse(c, x, 142, w, h, s, { col: '#dcb07c', door: 0.5 });
  palm(c, 44, 142, 44); palm(c, 250, 142, 50); palm(c, 342, 142, 46); palm(c, 408, 142, 40);
  // the mosque of Djenne across the water, three towers on its long wall
  layer(c, g => { plaster(g, 96, 106, 118, 37, MUD, 14); spikes(g, 96, 107, 118, 14, 6); onto(g, () => { for (let i = 0; i < 12; i++) { rect(g, MUDHI, 97 + i * 10, 108, 3, 36); rect(g, mix(MUD, MUDLO, 0.5), 100 + i * 10, 108, 2, 36); } }); pegs(g, 98, 114, 114, 7); pegs(g, 98, 124, 114, 7); for (const x of [112, 135, 170, 193]) { rect(g, '#4c2430', x, 130, 6, 14); } });
  for (const [x, h, w] of [[116, 50, 16], [155, 66, 22], [194, 50, 16]]) mudTower(c, x, 143, h, w, 5, x);
  smear(c, 0.3, () => rect(c, '#7c4c54', 0, 141, 480, 3));
}
function canoe(id, n, fr, kit) {          // a long plank boat of the Niger: paddlers, a cabin of mats, a flag of cloth
  return spr(`boat_${id}_${fr}`, n * 13 + 60, 60, g => {
    const wd = n * 13 + 60, y = 46;
    for (let i = 0; i < n; i++) { const x = 26 + i * 13, cab = kit.cabin && i >= 2 && i <= 4; if (cab) continue; const sk = ['#54341f', '#6c4430', '#4c3024'][i % 3], a = Math.sin(fr / 6 * 6.28) * 5; stroke(g, '#8c6038', [[x + 5, y - 16], [x + 5 + a, y + 8]], 1); oval(g, '#b07c48', x + 5 + a, y + 8, 1.6, 3); poly(g, kit.cols[i % kit.cols.length], [[x - 3, y], [x - 3, y - 11], [x + 3, y - 12], [x + 4, y]]); rect(g, dk(kit.cols[i % kit.cols.length], 0.35), x - 3, y - 11, 2, 11); oval(g, sk, x + 1.5, y - 15, 3, 3.4); poly(g, i % 2 ? '#f0e8d8' : '#c8502c', [[x - 2, y - 16], [x - 1, y - 20], [x + 4, y - 20], [x + 5, y - 17]]); stroke(g, sk, [[x, y - 10], [x + 5 + a * 0.2, y - 8]], 2); }
    if (kit.cabin) { blob(g, '#c8a05c', [[46, y], [47, y - 14], [58, y - 22], [74, y - 22], [86, y - 14], [87, y]]); onto(g, () => { for (let x = 46; x < 90; x += 4) rect(g, '#8c6434', x, y - 24, 1, 26); for (let v = 4; v < 24; v += 5) rect(g, '#e8cc88', 44, y - v, 46, 1); smear(g, 0.35, () => rect(g, '#4c2438', 76, y - 24, 14, 26)); }); }
    if (kit.flag) { rect(g, '#6c4028', wd - 30, 4, 2, 42); const w = Math.sin(fr / 6 * 6.28) * 1.6; poly(g, kit.flag, curve([[wd - 30, 5], [wd - 40, 6 + w], [wd - 52, 4 - w], [wd - 51, 15 - w], [wd - 40, 17 + w], [wd - 30, 16]], true, 4)); }
    poly(g, '#8c5434', curve([[2, y - 7], [14, y], [wd / 2, y + 1], [wd - 14, y], [wd - 2, y - 9], [wd - 10, y + 5], [wd - 22, y + 9], [22, y + 9], [10, y + 5]], true)); onto(g, () => { stroke(g, '#c88c58', curve([[2, y - 6], [14, y + 1], [wd / 2, y + 2], [wd - 14, y + 1], [wd - 2, y - 8]]), 1); for (let x = 12; x < wd - 10; x += 9) { rect(g, '#e8d8a8', x, y + 3, 3, 2); rect(g, '#5c3028', x + 5, y + 5, 3, 1); } rect(g, '#4c2430', 0, y + 7, wd, 4); });
  });
}
const CAV = [{ col: '#8c5434', cloth: '#c8442c', rider: { robe: '#e8d8b0', quilt: '#c84430', skin: '#54341f', helm: '#b8c0d0', lance: 5, flag: '#c8442c', boot: '#8c3c2c', plume: '#f0e0b0' } }, { col: '#3c2c30', cloth: '#34508c', rider: { robe: '#4c6ca8', quilt: '#e8d8a0', skin: '#6c4430', wrap: '#f0e8d8', lance: 4, flag: '#e8b83c', shield: '#f0dcb0' } }, { col: '#d8c8b4', mane: '#8c7c74', cloth: '#2c6c5c', trim: '#f0d070', rider: { robe: '#f4ecd8', skin: '#4c3024', wrap: '#f4f0e4', sash: '#b8863c', cape: '#a82c3c', raise: true, lance: 8, boot: '#c8502c' } }];
const horse = (A, n, fr) => A.bake(`c7_cav${n}_${fr}`, 160, 150, c => { const k = document.createElement('canvas'); k.width = 160; k.height = 150; steed(k.getContext('2d', { willReadFrequently: true }), 74, 144, 0.98, fr / 8 * Math.PI * 2, { pose: 'gallop', ...CAV[n], rider: horseman(CAV[n].rider) }); c.drawImage(k, 0, 0); });
function emptyQuarter(c) {
  wash(c, ['#54486c', '#8c6c7c', '#c89484', '#e8b88c', '#f0cc98'], 0, 136);
  const dust = ['#8c6470', '#c08c80', '#e0b090']; cloud(c, 70, 30, 1.4, ['#544468', '#84647c', '#b08c8c'], 5); cloud(c, 280, 24, 1.4, ['#544468', '#84647c', '#b08c8c'], 16); cloud(c, 440, 44, 1.2, ['#544468', '#84647c', '#b08c8c'], 8); cloud(c, 250, 100, 1.5, dust, 4); cloud(c, 130, 104, 1.3, dust, 9); cloud(c, 370, 102, 1.4, dust, 19);
  smear(c, 0.4, () => oval(c, '#f8dca8', 398, 76, 22, 22)); oval(c, '#fff0cc', 398, 76, 12, 12);
  dune(c, [[-10, 136], [90, 130], [200, 134], [310, 129], [400, 134], [490, 130]], 168, ['#f8d8a0', '#d0a07c', '#a87470', '#946068'], 4);
  dune(c, [[-10, 164], [100, 158], [230, 166], [370, 157], [490, 164]], 275, ['#f8d8a0', '#c8946c', '#a0706c', '#8c5c60'], 14, 2);
  const r = rnd(6); for (let i = 0; i < 150; i++) { const y = 170 + r() * 98; rect(c, i % 3 ? '#e8bc88' : '#94645c', r() * W, y, 2 + r() * 12, 1); } for (const [x, y] of [[300, 196], [90, 190], [420, 204]]) { oval(c, '#7c545c', x + 2, y + 1, 9, 4); oval(c, '#a87c70', x, y - 1, 8, 4); oval(c, '#dcb08c', x - 2, y - 3, 4, 1.6); }
}
const BACKS = [{ robe: '#e8d8b0', skin: '#54341f', sash: '#c84430', hem: '#c84430', short: 22, helm: '#b8c0d0', quilt: '#b87850' }, { robe: '#34508c', skin: '#6c4430', sash: '#e8d8b0', hem: '#e8d8b0', cape: '#f0e4cc', wrap: '#f4f0e4' }, { robe: '#a8482c', skin: '#4c3024', sash: GOLD, hem: GOLD, short: 24, wrap: '#e8c060' }];
const songBack = (A, n, fr) => A.bake(`c7_songback${n}_${fr}`, W, H, c => { const o = BACKS[n]; behind(c, [150, 60, 404][n], 226, [124, 128, 122][n], { ...o, ph: fr / 6 * 6.28, hold: n === 1 ? undefined : n ? -1 : 1, deco: o.quilt ? (g, Q, S) => { for (let y = 28; y < 92; y += 8) stroke(g, o.quilt, Q([[-20, y], [20, y]]), 1); for (let x = -16; x < 18; x += 8) stroke(g, o.quilt, Q([[x * 0.8, 92], [x, 24]]), 1); void S; } : undefined, hair: (piece, Q, S) => piece(g => { if (o.helm) { blob(g, o.helm, Q([[-11, 100], [-10, 112], [0, 118], [10, 112], [11, 100], [0, 98]])); onto(g, () => { poly(g, dk(o.helm, 0.4), Q([[-14, 120], [-4, 120], [-5, 96], [-14, 96]])); stroke(g, '#ffffff', Q([[4, 114], [8, 106]]), S(2), 1); rect(g, GOLD, ...Q([[-12, 102]])[0], S(24), S(2)); }); stroke(g, '#c8442c', curve(Q([[0, 118], [-5, 126], [-13, 124]])), S(4), 1); } else { blob(g, o.wrap, Q([[-12, 101], [-13, 110], [-5, 119], [6, 119], [13, 110], [12, 101], [0, 97]])); onto(g, () => { poly(g, dk(o.wrap, 0.3), Q([[-16, 122], [-6, 122], [-7, 94], [-16, 94]])); for (const a of [102, 108, 113]) stroke(g, dk(o.wrap, 0.35), curve(Q([[-13, a], [0, a - 4], [13, a + 2]])), 1); }); poly(g, dk(o.wrap, 0.1), Q([[-2, 99], [5, 99], [7 + Math.sin(fr) * 1, 80], [0, 80]])); } }) }); });
// A small ball of powder smoke, faded by k.
const powder = (c, x, y, s, k) => { c.globalAlpha = k; cloud(c, x, y, s, ['#c8b4ac', '#e8dcd0', '#fff8f0'], 6); c.globalAlpha = 1; };
// A standard on its pole, (x, y) the foot. a: how far it has dipped, 0 upright.
function standard7(c, x, y, len, a, f, col, mark) {
  const tx = x + Math.sin(a) * len, ty = y - Math.cos(a) * len, at = k => [x + (tx - x) * k, y + (ty - y) * k], nx = a < 0 ? Math.cos(a) : -Math.cos(a), slack = clamp(Math.abs(a) * 1.6);
  stroke(c, INK, [[x, y], [tx, ty]], 5); stroke(c, '#8c6038', [[x, y], [tx, ty]], 3); oval(c, INK, tx, ty, 4, 5); oval(c, GOLD, tx, ty, 3, 4);
  layer(c, g => { const top = at(0.97), low = at(0.68), w = 46 * (1 - slack * 0.45), pts = [], under = []; for (let i = 0; i <= 8; i++) { const k = i / 8, s = Math.sin(f / 3 - k * 4) * 3 * k * (1 - slack * 0.8), sag = slack * k * k * 34; pts.push([top[0] + nx * w * k, top[1] + s + sag]); under.unshift([low[0] + nx * w * k * 0.94, low[1] + s + sag]); } poly(g, col, [...pts, ...under]); onto(g, () => { stroke(g, lt(col, 0.35), pts.map(([p, q]) => [p, q + 2]), 2); stroke(g, dk(col, 0.35), under.map(([p, q]) => [p, q - 2]), 3); const m = [(top[0] + low[0]) / 2 + nx * w * 0.48, (top[1] + low[1]) / 2 + slack * 9]; oval(g, mark, m[0], m[1], 6, 6); oval(g, col, m[0] - 2.4, m[1] - 1, 5, 5); }); });
}

function songhay(A) {
  let now = 0, at = -1, g1, cav;
  const rise = scene(A, true, () => {
    A.image(A.bake('c7_niger', W, H, niger));
    A.live((c, f) => {
      for (let y = 143; y < 196; y++) rect(c, mix('#a8d0d8', '#2c6c94', (y - 143) / 40 > 1 ? 1 : (y - 143) / 40), 0, y, 480, 1);
      for (const [x, h, w] of [[116, 34, 12], [155, 44, 16], [194, 34, 12]]) smear(c, 0.35, () => { for (let i = 0; i < h; i += 2) rect(c, '#c89464', x - w / 2 + Math.sin(f / 3 + i) * 1.5, 145 + i * 0.7, w * (1 - i / h * 0.4), 1); });
      for (let i = 0; i < 70; i++) { const y = 145 + (i * 11) % 50; rect(c, i % 3 ? '#dcf0f0' : '#24547c', (i * 61 + Math.sin(f / 7 + i) * 5 + f * 0.2) % 490, y, 3 + (y - 140) * 0.16 + i % 5, 1); }
      for (let i = 0; i < 6; i++) bird(c, ((i * 92 + f * 1.4) % 560) - 40, 50 + (i * 19) % 46, 0.6, f, i, '#4c5474');
      const fr = Math.floor(f / 2) % 6;
      for (const [id, n, x0, y, v, kit] of [['a', 7, 60, 162, 0.5, { cols: ['#e8d8b0', '#34508c', '#c8502c'], flag: '#c8442c' }], ['b', 10, 300, 172, 0.62, { cols: ['#c8502c', '#e8c85c', '#f0e8d8'], cabin: true, flag: '#e8b83c' }], ['c', 8, 520, 184, 0.75, { cols: ['#4c8c6c', '#f0e8d8', '#34508c'], cabin: true, flag: '#34508c' }]]) { const x = ((x0 + f * v) % 760) - 120; smear(c, 0.35, () => oval(c, '#14344c', x, y + 3, n * 7 + 22, 3)); put(c, canoe(id, n, (fr + n) % 6, kit), x, y + Math.sin(f / 6 + n), false, 6); for (let k = 0; k < 4; k++) rect(c, '#f0fcfc', x - n * 7 - 24 - k * 8 - (f + k * 3) % 6, y + 2 + k % 2, 7, 1); }
    });
    A.image(A.bake('c7_bank', W, H, c => layer(c, g => { const e = curve([[-6, 196], [90, 190], [220, 195], [350, 189], [490, 195]]); poly(g, '#d8ac68', [...e, [490, 275], [-6, 275]]); onto(g, () => { const r = rnd(8); stroke(g, '#fff0b0', e.map(([x, y]) => [x, y + 2]), 1); for (let i = 0; i < 200; i++) { const y = 194 + r() * 76; rect(g, ['#f8dc98', '#a87848', '#c89858'][i % 3], r() * 480, y, 3 + r() * 10, 1); } for (let i = 0; i < 50; i++) { const x = r() * 480, y = 198 + r() * 60; stroke(g, i % 2 ? '#8c9440' : '#c8c460', [[x, y], [x + 1, y - 5]], 1); } }); })));
    const reeds = Array.from({ length: 16 }, (_, i) => [(i * 67) % 480, 193 + (i * 5) % 5]);
    A.live((c, f) => { reeds.forEach(([x, y], i) => tuft(c, x, y, 12 + i % 5, Math.sin(f / 5 + x) * 2, ['#4c7440', '#8ca850', '#c8c868'])); for (let i = 0; i < 26; i++) { const k = ((f + i * 4) % 22) / 22, x = ((i * 97) % 520) - 20; smear(c, 0.45 * (1 - k), () => oval(c, '#f0d090', x - k * 22, 216 - k * 12, 5 + k * 11, 3 + k * 6)); } });
    for (let n = 0; n < 3; n++) for (let fr = 0; fr < 8; fr++) horse(A, n, fr);
    cav = [[1, -20], [0, 112], [2, 236], [1, 380], [0, 506]].map(([n, x], i) => ({ n, x, i, sh: A.add(A.scene.add.ellipse(x, 217, 76, 7, 0x4c2430, 0.4)), im: A.image(horse(A, n, 0), 0, 0) }));
  });
  const fall = scene(A, false, () => {
    A.image(A.bake('c7_quarter', W, H, emptyQuarter));
    A.live((c, f) => {
      const q = (now - at) / 1000, k = ease(q / 9);
      for (let i = 0; i < 22; i++) { const a = ((f * 0.5 + i * 9) % 50) / 50; smear(c, 0.3 * (1 - a), () => oval(c, i % 2 ? '#f4d4a4' : '#c08c78', 40 + i * 19 - a * 16, 130 - a * 20, 14 + a * 20, 6 + a * 8)); }
      for (let j = 0; j < 3; j++) for (let i = 0; i < 34; i++) {          // the long column: red caps, muskets on the shoulder, flags, a few camels
        const x = 20 + i * 13 + j * 5 + k * 12 - 6, y = 132 + j * 3.4 + k * 3 + Math.sin(x / 40) * 1.5, st = (Math.floor(f / 3) + i) % 2;
        rect(c, ['#7c3040', '#3c5464', '#8c6c50'][(i + j) % 3], x, y - 5, 3, 4); rect(c, '#4c2838', x + st, y - 1, 1, 2); rect(c, '#b88058', x + 1, y - 7, 2, 2); rect(c, i % 3 ? '#b83434' : '#f0e8d8', x + 1, y - 8, 2, 1); stroke(c, '#34242c', [[x + 2, y - 4], [x + 5, y - 10]], 1); if ((f * 2 + i * 13 + j * 31) % 70 < 3) rect(c, '#ffffff', x + 5, y - 11, 2, 1);
        if (j === 0 && i % 6 === 2) { rect(c, '#4c2838', x, y - 19, 1, 15); const w = Math.sin(f / 3 + i); poly(c, i % 4 ? '#b83434' : '#2c6c54', [[x, y - 19], [x - 9, y - 18 + w], [x - 9, y - 12 + w], [x, y - 13]]); }
      }
      for (let i = 0; i < 4; i++) put(c, farDrom(0.16, (Math.floor(f / 4) + i) % 8, 'm', { hide: '#7c5050', a: '#8c3444', b: '#8c3444', load: 'tent' }), 70 + i * 112 + k * 10, 134 + k * 3);
      if (q > 2.5) for (let i = 0; i < 12; i++) { const b = ((q - 2.5) * 1.1 + i * 0.37) % 2.6; if (b < 1.6) { const x = 46 + (i * 83) % 400, y = 133; if (b < 0.12) oval(c, '#fff4b0', x, y, 3, 2); smear(c, 0.7 * (1 - b / 1.6), () => oval(c, '#f4ece4', x + b * 4, y - b * 7, 3 + b * 5, 2 + b * 3)); } }          // puffs of powder smoke, far off
      for (let i = 0; i < 9; i++) {
        const x = 192 + i * 23 - k * 14, y = 180 + (i % 3) * 7, shot = q > 1.5 ? (q * 0.9 + i * 0.41) % 3 : 9;
        smear(c, 0.35, () => oval(c, '#4c2430', x + 3, y, 10, 2));
        tiny(c, x, y, 34 + (i % 3) * 2, f + i, { look: -1, walk: f / 2.4 + i, top: ['#a83c3c', '#34546c', '#c8a878'][i % 3], hat: i % 4 === 3 ? '#f0e8d8' : '#b83434', skin: ['#b07850', '#c8906c', '#8c5c40'][i % 3], hand: [0.2, 0.56], hold: (g, hx, hy, h) => { stroke(g, '#3c2420', [[hx + h * 0.1, hy + h * 0.16], [hx - h * 0.34, hy - h * 0.2]], 2); stroke(g, '#a8b0c0', [[hx - h * 0.14, hy - h * 0.05], [hx - h * 0.46, hy - h * 0.3]], 1); } });
        if (shot < 0.16) { oval(c, '#fff4b0', x - 19, y - 32, 5, 3); rect(c, '#ffffff', x - 21, y - 33, 4, 2); }
        if (shot < 1.4) powder(c, x - 22 - shot * 9, y - 33 - shot * 8, 0.16 + shot * 0.14, 0.8 * (1 - shot / 1.4));
      }
      for (let i = 0; i < 20; i++) { const x = ((i * 43 - f * 2.6) % 540 + 540) % 540 - 30, y = 160 + (i * 31) % 80; smear(c, 0.35, () => rect(c, '#f8e0b0', x, y, 12 + i % 12, 1)); }
    });
    A.add(A.scene.add.ellipse(150, 222, 60, 8, 0x2c1424, 0.5)); A.add(A.scene.add.ellipse(60, 222, 60, 8, 0x2c1424, 0.5)); A.add(A.scene.add.ellipse(404, 222, 60, 8, 0x2c1424, 0.5));
    A.live((c, f) => { const a = ease((now - at - 2600) / 4200); for (const [hx, hy, n, col, m] of [[177, 158, 0.04 + a * 0.56, '#c8442c', GOLD], [377, 160, -0.04 - a * 0.5, '#34508c', '#f0e4cc']]) standard7(c, hx - Math.sin(n) * 34, hy + Math.cos(n) * 34, 148, n, f + hx, col, m); });
    for (let n = 0; n < 3; n++) for (let fr = 0; fr < 6; fr++) songBack(A, n, fr);
    g1 = [0, 1, 2].map(n => A.image(songBack(A, n, 0)));
  });
  return {
    tick(t, say) {
      now = t; if (say.line >= 1 && at < 0) at = t;
      const go = t * 0.085, fr = Math.floor(t / 85);
      cav.forEach(p => { const x = Math.round(((p.x + go + 110) % 690) - 110); p.im.setTexture(horse(A, p.n, (fr + p.i * 3) % 8)).setPosition(x - 74, 216 - 144); p.sh.setPosition(x, 217); });
      g1.forEach((im, n) => im.setTexture(songBack(A, n, Math.floor(t / 260 + n * 2) % 6)));
      if (at >= 0) cross(rise, fall, clamp((t - at) / 1000));
      zoomTo(A, at < 0 ? 1.05 - 0.05 * ease(t / 7000) : 1 + 0.05 * ease((t - at) / 9000), 240, 100);
    }
  };
}

// ---------------------------------------------------------------- shot 5: the rift closes over the savanna

function nightSavanna(c) {
  wash(c, ['#0c0a2c', '#1c1650', '#3c2870', '#7c4080', '#b86478'], 0, 146); starsIn(c, 71, 150, 124);
  const r = rnd(17); for (let i = 0; i < 260; i++) { const k = r(), x = k * 500 - 10, y = 20 + k * 56 + (r() - 0.5) * 24; smear(c, 0.35, () => rect(c, r() > 0.5 ? '#8c74d0' : '#c8b0f0', x, y, 1, 1)); }
  const night = ['#241a5c', '#4c3480', '#8c64a8']; cloud(c, 60, 46, 1.1, night, 4); cloud(c, 420, 36, 1.3, night, 14); cloud(c, 340, 98, 0.8, ['#54306c', '#8c4c80', '#c87c8c'], 9); cloud(c, 120, 104, 0.8, ['#54306c', '#8c4c80', '#c87c8c'], 22); moonAt(c, 428, 66, 15);
  const hill = curve([[-6, 142], [80, 132], [190, 144], [300, 136], [400, 130], [490, 140]]); poly(c, '#2c1c50', [...hill, [490, 180], [-6, 180]]); stroke(c, '#8c5c98', hill, 1);
  for (const [x, h] of [[150, 26], [306, 22], [346, 30]]) acacia(c, x, 146, h, '#1c1440', '#4c3c78');
  const pal = ['#9c84b8', '#5c4878', '#342854', '#2c3c58', '#5c7c8c']; baobab(c, 62, 174, 1.02, pal, 6); baobab(c, 426, 178, 1.16, pal, 13); baobab(c, 206, 158, 0.42, pal, 3);
  for (const [x, w, s] of [[128, 30, 2], [282, 26, 5], [350, 32, 8]]) { hut(c, x, 166, w, s, { col: '#6c5484', roof: '#5c4c74' }); rect(c, '#ffb850', x - w * 0.06, 166 - w * 0.3, w * 0.13, w * 0.3); smear(c, 0.25, () => oval(c, '#ffa040', x, 167, w * 0.5, 4)); }
  layer(c, g => { const e = curve([[-6, 168], [120, 164], [260, 170], [380, 165], [490, 170]]); poly(g, '#2c2c54', [...e, [490, 275], [-6, 275]]); onto(g, () => { wash(g, ['#4c4878', '#2c2c5c', '#181840'], 164, 272); for (let i = 0; i < 700; i++) { const d = r(), y = 168 + d * 100; stroke(g, i % 3 ? '#5c6490' : i % 2 ? '#141438' : '#8c84b8', [[r() * 480, y], [0, 0]].map(([x], j, arr) => [arr[0][0] + j * (i % 3 - 1), y - j * (2 + d * 7)]), 1); } }); }, null);
}
// The same stage, its pictures set dx to the side.
export const shifted = (A, dx) => { const B = Object.create(A); B.image = (k, x, y) => A.image(k, x + dx, y); B.scene = { add: { ellipse: (x, ...r) => A.scene.add.ellipse(x + dx, ...r) } }; return B; };
function closed7(A) {
  let now = 0;
  A.image(A.bake('c7_night', W, H, nightSavanna));
  const blades = Array.from({ length: 34 }, (_, i) => { const R = rnd(i + 390); return [R() * W, 200 + R() * 66, R()]; });
  const shut = () => now < 1300 ? ease((now + 900) / 900) : 1 - ease((now - 1300) / 1400);
  A.live((c, f) => {
    for (let i = 0; i < 9; i++) if ((f + i * 7) % 24 < 3) { const x = (i * 83) % 470, y = 8 + (i * 29) % 60; rect(c, '#ffffff', x - 1, y, 3, 1); rect(c, '#ffffff', x, y - 1, 1, 3); }
    for (const x of [128, 282, 350]) smoke(c, x, 136, f + x, { r: 2, h: 34, n: 12, k: 0.5, cols: ['#2c2458', '#6c5490', '#a890c8'] });
    const o = shut(); if (o > 0.03) { smear(c, 0.35 * o, () => { oval(c, '#b080ff', 300, 182, 130 * o, 14 * o); oval(c, '#ecd8ff', 300, 176, 60 * o, 7 * o); }); riftTear(c, f, 300, 82, o * 0.84); }
    const p = (now - 2600) / 700; if (p > 0 && p < 1) smear(c, 1 - p, () => { for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283, R = 12 + p * 90; stroke(c, i % 2 ? '#fffaff' : '#c898ff', [[300 + Math.cos(a) * R, 82 + Math.sin(a) * R * 0.7], [300 + Math.cos(a) * R * 1.25, 82 + Math.sin(a) * R * 0.88]], 2, 1); } oval(c, '#ffffff', 300, 82, 14 * (1 - p), 14 * (1 - p)); });
    for (let i = 0; i < 18; i++) { const x = (i * 53 + Math.sin(f / 14 + i) * 16) % 480, y = 150 + (i * 23) % 50 + Math.cos(f / 11 + i * 2) * 7; if (Math.sin(f / 5 + i * 1.7) > 0.1) { smear(c, 0.3, () => oval(c, '#d8f080', x, y, 3, 3)); rect(c, '#f4ffb0', x, y, 1, 1); } }          // fireflies
    blades.forEach(([x, y, k]) => { if (y < 214) tuft(c, x, y, 8 + k * 6, Math.sin(f / 4 - x * 0.04) * 2.4, ['#1c2450', '#4c5c8c', '#8c94c0']); });
    smear(c, 0.24 + 0.05 * Math.sin(f / 2), () => oval(c, '#ff9840', 70, 208, 84, 22));
  });
  const four = party(shifted(A, 44), { light: '#e8d0ff', ground: 214 });
  for (let i = 0; i < 4; i++) griot(A, i, { name: 'nite', light: '#ffb060', robe: '#d8c8b0' });
  A.add(A.scene.add.ellipse(46, 217, 84, 8, 0x08041a, 0.55));
  const bard = A.image(griot(A, 0, { name: 'nite', light: '#ffb060', robe: '#d8c8b0' }), -13, 92);
  A.live((c, f) => {
    layer(c, g => { stroke(g, '#5c3428', [[100, 220], [120, 215]], 4); stroke(g, '#7c4830', [[102, 215], [119, 220]], 3); for (const x of [98, 107, 116, 124]) oval(g, '#6c5878', x, 221, 4.4, 2.8); });
    flame(c, 111, 217, 16, 26, f, 2); for (let i = 0; i < 12; i++) { const q = ((f * 0.8 + i * 5) % 34) / 34; rect(c, q < 0.5 ? '#ffe890' : '#ff9048', 105 + (i * 5) % 13 + Math.sin(f / 4 + i) * 4, 206 - q * 80, 1 + i % 2, 1 + i % 2); }
    blades.forEach(([x, y, k]) => { if (y >= 214 && Math.abs(x - 90) > 50) tuft(c, x, y, 9 + k * 8, Math.sin(f / 4 - x * 0.04) * 2.8, ['#1c2450', '#4c5c8c', '#8c94c0']); });
  });
  return { tick(t) { now = t; four.tick(t); bard.setTexture(griot(A, [0, 1, 2, 3, 2, 1][Math.floor(t / 210) % 6], { name: 'nite', light: '#ffb060', robe: '#d8c8b0' })); zoomTo(A, 1 + 0.05 * ease(t / 6000), 200, 110); } };
}

export default { hajj, timbuktu, sundiata, songhay, closed7 };

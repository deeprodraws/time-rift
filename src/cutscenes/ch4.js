// Chapter 4's animated shots: Kubilai and the fall of the Song, the typhoon at
// Hakata Bay, the ranks of Dadu, the death of Chabi, the first Ming emperor and
// the closing of the rift. The people are in ch4people.js. Original art, painted
// in code.

import { rect, poly, oval, blob, curve, stroke, onto, rnd, wash, mix } from '../core/anime.js';
import { cloud, dust, mist } from './smoke.js';
import { W, H, INK, ease, zoomTo, talkFace, riftTear } from './kit.js';
import { HERO_FRAMES } from './heroes.js';
import { layer } from './ch2cityfolk.js';
import { dk, lt, smear, bust, rider, tuft, steppe, bird, smoke, flame } from './ch3people.js';
import { cast, range, party } from './ch3.js';
import { paintKubilai, paintSamurai, paintHongwu, person4, perch, keepsake, bowRack } from './ch4people.js';

const clamp = k => k < 0 ? 0 : k > 1 ? 1 : k;
const GOLD = '#e8bc48', RED = '#b82c38';

// A close up that blinks and shifts. Returns the function that keeps it alive.
function closeUp(A, name, flip, x, y, paint, seed) {
  const draw = (b, s) => bust(A, `c4_${name}_${b}${s}`, flip, c => paint(c, b, s));
  for (const b of [0, 1]) for (const s of [0, 1]) draw(b, s);
  if (y < 42) A.image(bust(A, `c4_${name}_foot`, flip, c => { paint(c, 0, 0); c.clearRect(0, 0, 184, 196); }), x, 42);          // the robe runs on to the foot of the picture
  const im = A.image(draw(0, 0), x, y);
  return t => { const [, b, s] = talkFace(t, false, seed); im.setTexture(draw(b, s)).setPosition(x, y + Math.round(Math.sin(t / 1100 + seed) * 1.1)); };
}

// ---------------------------------------------------------------- Chinese building

const YELLOW = ['#8c4420', '#c8801c', '#f0b434', '#ffe48c'], GREY = ['#2c3048', '#48586c', '#6c8490', '#b0c8c4'], NIGHTY = ['#3c2444', '#6c4850', '#9c7458', '#d0ac70'], NIGHTG = ['#1c1c3c', '#2c3458', '#445478', '#7890b4'];

// A hipped roof seen from the front: steep at the ridge, flat at the eave, corners swept up.
// (cx, y) is the middle of the ridge. rh is half the ridge, hw half the eave.
function roof(c, cx, y, rh, hw, h, lift, [deep, dark, base, light], sun = -1) {
  cx = Math.round(cx); y = Math.round(y); hw = Math.round(hw); rh = Math.round(rh);
  layer(c, g => {
    for (let x = -hw; x <= hw; x++) {
      const a = Math.abs(x), k = a <= rh ? 0 : ((a - rh) / (hw - rh)) ** 0.62, up = lift * clamp((a / hw - 0.55) / 0.45) ** 2;
      const top = y + h * k - up, bot = y + h - up, side = x * sun > hw * 0.3 ? 0.16 : x * sun < -hw * 0.25 ? -0.2 : 0, rib = ((x % 4) + 4) % 4;
      for (let v = Math.round(top); v <= bot; v++) {
        const q = (v - top) / Math.max(1, bot - top); let col = rib === 0 ? light : rib === 1 ? base : rib === 2 ? dark : deep;
        if (q < 0.25) col = mix(col, deep, 0.25); if ((v + (x >> 2)) % 5 === 0) col = mix(col, deep, 0.35);
        col = side > 0 ? mix(col, light, side) : mix(col, deep, -side); rect(g, col, cx + x, v);
      }
      rect(g, rib < 2 ? light : deep, cx + x, Math.round(bot), 1, 1); rect(g, deep, cx + x, Math.round(bot) + 1, 1, 1);
    }
  });
  for (const s of [-1, 1]) layer(c, g => {                  // hip ridges with their little guardian beasts
    const pts = []; for (let i = 0; i <= 10; i++) { const a = rh + (hw - rh) * i / 10, k = (i / 10) ** 0.62; pts.push([cx + s * a, y + h * k - lift * clamp((a / hw - 0.55) / 0.45) ** 2 - 1]); }
    stroke(g, s === sun ? light : base, pts, 2); for (let i = 7; i < 10; i++) rect(g, light, pts[i][0] - 1, pts[i][1] - 3, 2, 3); oval(g, light, pts[10][0], pts[10][1] - 1, 1.6, 1.6);
  });
  layer(c, g => { rect(g, dark, cx - rh - 2, y - 2, rh * 2 + 4, 4); rect(g, light, cx - rh - 2, y - 2, rh * 2 + 4, 1); for (const s of [-1, 1]) { stroke(g, base, curve([[cx + s * (rh + 1), y], [cx + s * (rh + 3), y - 4], [cx + s * rh, y - 7], [cx + s * (rh - 3), y - 5]]), 3, 2); rect(g, light, cx + s * (rh + 1), y - 5, 1, 2); } });
}

// One storey: red columns, painted beams and brackets, lattice doors with lamplight behind them.
function storey(c, cx, y, hw, h, { wall = '#a83434', lit = '#ffbc58', dim = 0, sun = -1 } = {}) {
  const t = col => dim ? mix(col, '#1c1848', dim) : col;
  layer(c, g => {
    rect(g, t('#7c2430'), cx - hw, y, hw * 2, h);
    onto(g, () => {
      const bay = Math.max(7, Math.round(hw * 2 / Math.max(3, Math.round(hw * 2 / 17))));
      for (let x = -hw; x < hw; x += bay) {
        const w = bay - 3, X = cx + x + 2; rect(g, t('#5c1c2c'), X, y + 7, w, h); rect(g, lit, X + 1, y + 8, w - 2, h * 0.5); for (let a = X + 1; a < X + w; a += 2) rect(g, t('#8c3430'), a, y + 8, 1, h * 0.5); for (let b = y + 10; b < y + 8 + h * 0.5; b += 3) rect(g, t('#8c3430'), X + 1, b, w - 2, 1);
        rect(g, t('#c84c3c'), X, y + 9 + h * 0.5, w, h); rect(g, t(GOLD), X + (w >> 1) - 1, y + 12 + h * 0.5, 2, 2);
        rect(g, t(wall), cx + x - 1, y, 3, h); rect(g, t(lt(wall, 0.4)), cx + x - 1, y, 1, h); rect(g, t(dk(wall, 0.4)), cx + x + 1, y, 1, h);
      }
      rect(g, t('#1c4c74'), cx - hw, y + 3, hw * 2, 4); for (let x = -hw; x < hw; x += 6) { rect(g, t('#2c9c84'), cx + x, y + 3, 3, 4); rect(g, t(GOLD), cx + x + 4, y + 4, 1, 2); }
      for (let x = -hw; x < hw; x += 4) { rect(g, t('#2c7c74'), cx + x, y, 3, 2); rect(g, t('#f0d078'), cx + x + 1, y + 2, 1, 1); }
      smear(g, 0.4, () => { rect(g, '#1c0c2c', cx - hw, y, hw * 2, 2); rect(g, '#2c1038', sun < 0 ? cx + hw * 0.55 : cx - hw, y, hw * 0.45, h); });
    });
  });
}

// A marble or brick terrace with a balustrade along the top.
function terrace(c, x0, x1, y, h, [lit, base, shade, line]) {
  layer(c, g => {
    rect(g, base, x0, y, x1 - x0, h); rect(g, lit, x0 - 2, y - 1, x1 - x0 + 4, 2); rect(g, shade, x0, y + 1, x1 - x0, 1); rect(g, shade, x0, y + h - 3, x1 - x0, 1);
    for (let x = x0 + 4; x < x1; x += 13) { rect(g, shade, x, y + 4, 7, Math.max(1, h - 8)); rect(g, lit, x, y + 4, 7, 1); }
  });
  layer(c, g => { for (let x = x0; x < x1; x += 7) { rect(g, lit, x, y - 8, 2, 8); rect(g, base, x + 1, y - 8, 1, 8); oval(g, lit, x + 0.5, y - 9, 1.5, 1.5); } rect(g, base, x0, y - 6, x1 - x0, 2); rect(g, lit, x0, y - 6, x1 - x0, 1); rect(g, line, x0, y - 3, x1 - x0, 1); });
}

// A great hall with two roofs. base is the floor line.
function hall(c, cx, base, hw, { h = 24, rise = 24, tiles = YELLOW, dim = 0, sun = -1, lit } = {}) {
  storey(c, cx, base - h, hw, h, { dim, sun, lit });
  roof(c, cx, base - h - rise * 0.62, hw * 0.72, hw * 1.2, rise * 0.66, 6, tiles, sun);
  storey(c, cx, base - h - rise * 0.62 - 9, hw * 0.72, 10, { dim, sun, lit });
  roof(c, cx, base - h - rise * 0.62 - 9 - rise, hw * 0.46, hw * 0.98, rise, 7, tiles, sun);
}

// A brick pagoda of n storeys.
function pagoda(c, cx, base, hw, n, step, tiles, o = {}) {
  for (let i = 0; i < n; i++) {
    const w = hw * (1 - i * 0.09), y = base - i * step;
    storey(c, cx, y - step + 5, w * 0.72, step - 4, { wall: '#8c3c38', ...o }); roof(c, cx, y - step - 1, w * 0.6, w * 1.12, 7, 4, tiles, o.sun ?? -1);
  }
  const t = base - n * step - 2; layer(c, g => { rect(g, GOLD, cx - 1, t - 17, 2, 18); for (let i = 0; i < 4; i++) oval(g, i % 2 ? '#ffe49c' : GOLD, cx, t - 3 - i * 3, 4 - i * 0.8, 1.4); oval(g, '#ffe49c', cx, t - 17, 1.6, 2); });
}

// The White Stupa of Dadu, a Tibetan bell of whitewashed brick under a crown of rings.
function stupa(c, cx, base, s, [lit, body, shade, deep], sun = -1) {
  const P = [[0, 24], [5, 24], [6, 20], [11, 20], [12, 16], [16, 15], [22, 17], [32, 21], [40, 21], [47, 17], [51, 11], [52, 8], [57, 8], [58, 6], [80, 2.6], [81, 8], [84, 8], [85, 2], [91, 1.6], [94, 0]];
  layer(c, g => {
    for (let i = 1; i < P.length; i++) for (let y = P[i - 1][0] * s; y < P[i][0] * s; y++) {
      const k = (y - P[i - 1][0] * s) / Math.max(0.01, (P[i][0] - P[i - 1][0]) * s), hw = (P[i - 1][1] + (P[i][1] - P[i - 1][1]) * k) * s, v = y / s;
      for (let x = -hw; x < hw; x++) { const u = x / hw * -sun, l = -u + ((x | 0) + (y | 0)) % 2 * 0.12; let col = l > 0.45 ? lit : l > -0.2 ? body : l > -0.65 ? shade : deep; if (v > 58 && v < 80 && (v | 0) % 3 === 0) col = deep; if (v > 80) col = l > 0 ? '#ffe49c' : '#c88c34'; rect(g, col, cx + x, base - y); }
    }
    onto(g, () => { for (const v of [5, 11, 15, 51]) rect(g, deep, cx - 24 * s, base - v * s, 48 * s, 1); for (let i = -3; i <= 3; i++) { oval(g, '#e8bc48', cx + i * 5.4 * s, base - 37 * s + Math.abs(i) * s, 1.5 * s, 1.8 * s); stroke(g, shade, curve([[cx + i * 5.4 * s, base - 37 * s], [cx + (i + 0.5) * 5.4 * s, base - 33.5 * s], [cx + (i + 1) * 5.4 * s, base - 37 * s]]), 1); } });
    for (let x = -7; x <= 7; x += 3) rect(g, '#c88c34', cx + x * s, base - 80 * s, 1, 4 * s);
  });
}

// A Chinese city wall of grey brick, battered, with a walk along the top.
function cityWall(c, x0, x1, top, base, [lit, col, shade], seed) {
  layer(c, g => {
    rect(g, col, x0, top, x1 - x0, base - top);
    onto(g, () => { const r = rnd(seed); for (let y = top, j = 0; y < base; y += 3, j++) for (let x = x0 - (j % 2) * 3; x < x1; x += 6) { const k = r(); rect(g, k > 0.75 ? lit : k < 0.3 ? shade : col, x, y, 5, 2); rect(g, mix(shade, col, 0.3), x, y + 2, 6, 1); rect(g, mix(shade, col, 0.3), x + 5, y, 1, 2); } smear(g, 0.35, () => wash(g, [col, '#1c1440'], top + 8, base, x0, x1)); rect(g, lit, x0, top, x1 - x0, 1); });
    for (let x = x0; x < x1 - 4; x += 8) { rect(g, col, x, top - 5, 5, 6); rect(g, lit, x, top - 5, 5, 1); rect(g, lit, x, top - 5, 1, 5); rect(g, shade, x + 2, top - 3, 1, 2); }
  });
}

// An ocean or river junk with battened sails. (x, y) is the waterline, tilt in radians, s the size.
function junk(c, x, y, s, f, i, { tilt = 0, dir = 1, sail = '#d89c60', hull = '#6c3c30', torn = 0, small = false } = {}) {
  const co = Math.cos(tilt), si = Math.sin(tilt), P = pts => pts.map(([a, b]) => [x + dir * (a * co - b * si) * s, y + (a * si + b * co) * s]);
  const w = Math.max(1, s * 1.4), ink = (pts, col) => { poly(c, INK, P(pts).map(([a, b], k, all) => { const mx = all.reduce((q, p) => q + p[0], 0) / all.length, my = all.reduce((q, p) => q + p[1], 0) / all.length; return [a + Math.sign(a - mx), b + Math.sign(b - my)]; })); poly(c, col, P(pts)); };
  for (const [mx, mh, sw] of small ? [[0, 34, 12]] : [[-20, 32, 10], [2, 48, 15], [22, 30, 9]]) {
    stroke(c, '#3c2428', P([[mx, -6], [mx, -mh - 4]]), Math.max(1, s * 2)); const g = Math.sin(f / 4 + i + mx) * 1.5;
    const L = [[mx - sw * 0.7, -10], [mx - sw * 0.8, -mh * 0.8], [mx + 1, -mh], [mx + sw + g, -mh * 0.82], [mx + sw * 1.1 + g, -mh * 0.45], [mx + sw * 0.9, -11]];
    if (torn > 0.5) L.splice(3, 2, [mx + sw * 0.5, -mh * 0.7], [mx + sw * 0.9 + g * 2, -mh * 0.62], [mx + sw * 0.1, -mh * 0.44]);
    ink(L, sail); poly(c, dk(sail, 0.28), P([[mx - sw * 0.7, -10], [mx - sw * 0.8, -mh * 0.8], [mx - sw * 0.2, -mh * 0.88], [mx - sw * 0.2, -10]]));
    for (let b = 1; b < 5; b++) { const yy = -10 - (mh - 14) * b / 5; stroke(c, dk(sail, 0.45), P([[mx - sw * 0.74, yy], [mx + sw * (torn > 0.5 ? 0.3 : 0.98), yy + 1]]), Math.max(1, s * 0.8)); }
    stroke(c, RED, P([[mx, -mh - 4], [mx - 5 - g, -mh - 3], [mx - 8, -mh - 5]]), Math.max(1, s * 2), 1);
  }
  const h = small ? [[-17, -8], [16, -8], [12, 2], [-13, 2]] : [[-40, -19], [-25, -18], [-23, -10], [24, -9], [38, -16], [30, 3], [-30, 4]];
  ink(h, hull); if (!small) { poly(c, lt(hull, 0.22), P([[-39, -17], [-26, -16], [-23, -8], [24, -7], [36, -13], [34, -9], [-36, -6]])); for (let k = -2; k < 3; k++) { const q = P([[k * 8, -4]])[0]; rect(c, INK, q[0] - w, q[1] - w, w * 2, w * 1.6); } const e = P([[29, -8]])[0]; oval(c, '#f4ecd8', e[0], e[1], 2.2 * s, 2 * s); oval(c, INK, e[0] + dir * s * 0.4, e[1], s, s); ink([[-37, -26], [-27, -25], [-27, -17], [-37, -18]], dk('#b84c38', 0.1)); ink([[-40, -26], [-25, -24], [-29, -29], [-37, -30]], '#54586c'); }
  else poly(c, lt(hull, 0.25), P([[-16, -7], [15, -7], [14, -4], [-14, -4]]));
}

// ---------------------------------------------------------------- shot 1: the Song falls, 1279

function songCity(c) {
  wash(c, ['#241c50', '#5c2c6c', '#a83c60', '#e86c48', '#ffa858', '#ffdc94'], 0, 132);
  const r = rnd(21), dusk = ['#542858', '#a84460', '#f08c70'], low = ['#a83c54', '#ec7c54', '#ffd494'];
  cloud(c, 210, 30, 1.3, dusk, 3); cloud(c, 400, 26, 1.2, dusk, 17); cloud(c, 40, 36, 1, dusk, 8); cloud(c, 452, 70, 0.7, low, 6); cloud(c, 190, 76, 0.6, low, 28); cloud(c, 30, 92, 0.7, low, 33);
  for (const [R, k] of [[54, 0.18], [36, 0.25]]) { c.globalAlpha = k; oval(c, '#fff0b0', 206, 108, R * 1.2, R); } c.globalAlpha = 1; oval(c, '#fff4c8', 206, 108, 15, 15);
  // the steep misty hills of the south
  for (const [col, hi, y, list] of [['#a04c6c', '#f0907c', 128, [[160, 70, 18], [196, 92, 15], [250, 84, 20], [430, 62, 22], [474, 78, 20]]], ['#6c3464', '#c06070', 134, [[130, 92, 20], [232, 104, 18], [400, 86, 24], [452, 96, 20]]]]) for (const [x, top, w] of list) { const p = curve([[x - w * 1.5, y], [x - w * 0.8, y - (y - top) * 0.45], [x - w * 0.5, top + 8], [x, top], [x + w * 0.6, top + 10], [x + w * 0.9, y - (y - top) * 0.4], [x + w * 1.6, y]]); poly(c, col, p); stroke(c, hi, p.slice(0, p.length * 0.55 | 0), 1); for (let i = 0; i < 12; i++) rect(c, dk(col, 0.25), x - w * 0.4 + r() * w, top + 12 + r() * (y - top - 14), 2, 3 + r() * 5); }
  mist(c, 0, { x0: 130, y: 125, h: 12, seed: 4, gap: 0.2, alpha: 0.6, cols: ['#d07c84', '#f4ac8c', '#ffd8ac'] }); mist(c, 0, { x0: 150, y: 112, h: 7, seed: 9, gap: 0.5, alpha: 0.5, cols: ['#e08c84', '#ffc09c', '#ffe4bc'] });
  layer(c, g => { poly(g, '#6c5450', curve([[-6, 130], [60, 126], [120, 131], [180, 127], [230, 132]]).concat([[230, 156], [-6, 156]])); onto(g, () => { for (let i = 0; i < 90; i++) rect(g, i % 3 ? '#a87c5c' : '#4c3c48', r() * 230, 129 + r() * 24, 3 + r() * 6, 1); }); for (let i = 0; i < 22; i++) { const x = (i * 43) % 225, y = 131 + (i * 5) % 12; oval(g, '#4c4c48', x, y, 5, 4); oval(g, '#8c7c54', x + 1, y - 1, 2.6, 1.6); } });
  // roofs of the greatest city on earth, crowding behind their wall
  for (let i = 0; i < 34; i++) { const x = 222 + (i * 53) % 262, y = 118 - (i * 7) % 18, w = 10 + (i * 5) % 8; storey(c, x, y, w * 0.8, 14, { wall: '#8c4440', lit: i % 3 ? '#ffb850' : '#f08040' }); roof(c, x, y - 7, w * 0.6, w * 1.1, 8, 3, GREY); }
  pagoda(c, 446, 116, 17, 6, 13, GREY);
  cityWall(c, 214, 490, 124, 152, ['#b88c84', '#8c6474', '#5c4064'], 9);
  // the water gate and its tower
  layer(c, g => { poly(g, '#8c6474', [[306, 112], [374, 112], [380, 154], [300, 154]]); onto(g, () => { for (let y = 112, j = 0; y < 154; y += 3, j++) for (let x = 298 - (j % 2) * 3; x < 382; x += 6) { rect(g, ['#b88c84', '#8c6474', '#7c586c'][(x * 7 + j * 5) % 3], x, y, 5, 2); } smear(g, 0.35, () => rect(g, '#2c1444', 356, 110, 30, 46)); rect(g, '#d8a890', 300, 112, 80, 1); }); });
  layer(c, g => { blob(g, '#2c1434', [[328, 156], [328, 138], [334, 129], [340, 127], [346, 129], [352, 138], [352, 156]]); onto(g, () => { for (let x = 329; x < 352; x += 4) rect(g, '#6c3c40', x, 126, 1, 18); rect(g, '#6c3c40', 326, 140, 28, 1); rect(g, '#ffb060', 338, 148, 5, 8); }); });
  hall(c, 340, 112, 32, { h: 15, rise: 15, tiles: GREY });
  for (const x of [250, 420]) { storey(c, x, 110, 13, 14); roof(c, x, 99, 9, 19, 11, 4, GREY); }
  // the near bank, trampled
  steppe(c, 178, 61, ['#b88c5c', '#8c7450', '#5c5840', '#383c34'], '#f4c888', ['#f8e0b0', '#e07c64', '#d8a848', '#a0905c']);
}

function yuan(A) {
  let now = 0, sail = -1;
  A.image(A.bake('c4_song', W, H, songCity));
  A.live((c, f) => {
    // the river holds the sunset, the walls and the burning sky
    for (let y = 152; y < 182; y++) { const k = (y - 152) / 30; rect(c, mix('#e88c64', '#5c3468', k), 0, y, 480, 1); }
    for (let i = 0; i < 120; i++) { const y = 153 + (i * 7) % 28, x = (i * 67 + Math.sin(f / 6 + i) * 5) % 490, w = 4 + (i * 5) % 12; rect(c, ['#ffd49c', '#8c4468', '#f0a070', '#4c2c60'][i % 4], x, y, w, 1); }
    for (let i = 0; i < 14; i++) rect(c, '#fff0c0', 196 + Math.sin(f / 3 + i * 2) * 4 + (i % 3) * 4, 153 + i * 2, 12 - i * 0.5, 1);
    for (let i = 0; i < 10; i++) { const y = 154 + i * 2.4; rect(c, '#ffb060', 338 + Math.sin(f / 3 + i) * 3, y, 4, 1); }
    const out = sail < 0 ? 0 : (now - sail) / 1000;        // line two: the war fleet puts out, the riders go on
    [[214, 160, 0.42], [284, 163, 0.5], [396, 161, 0.46], [452, 166, 0.56]].forEach(([x, y, s], i) => { const X = x + f * 0.12 + out * out * 1.5 + out * 9, Y = y + Math.round(Math.sin(f / 5 + i * 2) * 0.8); if (X < 520) { c.globalAlpha = 0.35; rect(c, '#2c1440', X - 18 * s * 2, Y + 2, 70 * s, 2); c.globalAlpha = 1; junk(c, X, Y, s, f, i, { sail: ['#c88c50', '#b85c48', '#d8a868', '#c88c50'][i], tilt: Math.sin(f / 7 + i) * 0.03 }); } });
    if (sail >= 0) for (let i = 0; i < 4; i++) { const X = 130 + i * 62 + (out * 12) % 400 - 60, Y = 170 + (i % 2) * 5; if (X > 140 && X < 520) junk(c, X, Y, 0.62, f, i + 5, { sail: ['#b84c48', '#d8a868'][i % 2], tilt: Math.sin(f / 7 + i) * 0.03 }); }
    for (const [x, y, h] of [[262, 104, 70], [412, 100, 84]]) smoke(c, x, y, f + x, { kind: 'city', r: 4, h: h * 1.1, lean: 52, n: 18, r1: 13, cols: ['#2c1638', '#54284a', '#8c4454', '#d07860'], k: 1, light: [-0.8, 0.5], glow: ['#8c2818', '#e06020', '#ffb848'] });
    for (const [x, y, w, s] of [[262, 107, 7, 1], [412, 103, 8, 4]]) flame(c, x, y, w * 1.4, 11, f, s);
    for (let i = 0; i < 5; i++) bird(c, ((i * 110 + f * 1.1) % 560) - 40, 44 + (i * 19) % 44, 0.6, f, i, '#4c1c44');
    for (let i = 0; i < 9; i++) { const X = 150 + ((i * 43 + f * 2.2) % 380); dust(c, f + i * 4, X - 7, 185 + (i % 2) * 2, { len: 22, h: 6, r: 4, n: 5, life: 14, seed: i, cols: ['#9c6c58', '#d09c74', '#f4cc98', '#ffe8c0'] }); rider(c, X, 184 + (i % 2) * 2, 0.42, f, i, { hat: i % 3 ? 'helm' : 'fur', coat: ['#3c5c9c', '#7c3c80', '#2c6c5c', '#8c4c34'][i % 4], tug: i === 4 }); }
  });
  const men = cast(A, person4, [{ who: 'bearer', x: 258, y: 214, dir: 1 }, { who: 'general', x: 322, y: 213, dir: 1 }, { who: 'minister', x: 412, y: 213, dir: -1 }]);
  const blades = Array.from({ length: 30 }, (_, i) => { const R = rnd(i + 290); return [190 + R() * 290, 214 + R() * 50, R()]; });
  A.live((c, f) => blades.forEach(([x, y, k]) => tuft(c, x, y, 6 + k * 6, Math.sin(f / 4 - x * 0.04) * 2.4, ['#4c4c38', '#a08c58', '#e8c888'])));
  A.add(A.scene.add.ellipse(208, 212, 44, 7, 0x1c0c2c, 0.4));
  const hawk = A.image(perch(A, 0), 48, 2); perch(A, 1);
  const face = closeUp(A, 'kub0', false, 0, 46, (c, b, s) => paintKubilai(c, b, s, 0), 1);
  return { tick(t, say) { now = t; if (say.line >= 1 && sail < 0) sail = t; men.step(t); face(t); hawk.setTexture(perch(A, t % 4600 < 1100 && Math.floor(t / 140) % 2 ? 1 : 0)); zoomTo(A, 1 + 0.05 * ease(t / 9000), 170, 70); } };
}

// ---------------------------------------------------------------- shot 2: the typhoon at Hakata Bay

function stormBay(c) {
  wash(c, ['#10142c', '#1c2848', '#304868', '#5c7c8c', '#94b0a8'], 0, 124); rect(c, '#94b0a8', 0, 124, W, 14);
  const r = rnd(77);
  // the wheel of the typhoon
  for (const [x, y, z, n] of [[60, 88, 1, 4], [200, 92, 1.1, 9], [410, 90, 1.1, 14], [300, 78, 1, 21], [110, 60, 1.5, 2], [450, 60, 1.4, 7], [250, 50, 1.4, 12], [20, 30, 1.7, 5], [370, 34, 1.7, 18], [180, 18, 1.9, 23], [300, 8, 1.6, 31], [460, 8, 1.8, 3]]) cloud(c, x, y, z, y > 70 ? ['#2c4058', '#446078', '#6c8c98'] : y > 40 ? ['#20304c', '#34486a', '#54708c'] : ['#141c38', '#243454', '#3c5070'], n);
  for (let i = 0; i < 26; i++) { const a = r() * 6.3, R = 60 + r() * 180, x = 330 + Math.cos(a) * R * 1.4, y = 40 + Math.sin(a) * R * 0.4; if (y < 110 && y > 0) stroke(c, '#88a8b0', curve([[x, y], [x + 16, y + 3], [x + 34, y + 2]]), 1); }
  const far = curve([[-6, 116], [30, 100], [70, 108], [120, 96], [160, 110], [204, 112], [236, 124]]); poly(c, '#2c4058', [...far, [236, 136], [-6, 136]]); stroke(c, '#5c7c8c', far, 1);
}

// The shore: the stone wall the samurai raised after 1274, running away down the beach.
function shore(c) {
  layer(c, g => {
    poly(g, '#6c7064', curve([[-6, 134], [120, 128], [222, 126], [238, 128], [256, 142], [290, 174], [340, 232], [370, 276]]).concat([[-6, 276]]));
    onto(g, () => {
      const r = rnd(5); wash(g, ['#8c9484', '#6c7468', '#4c5450', '#30383c'], 126, 250); for (let i = 0; i < 420; i++) { const y = 130 + r() * 140; rect(g, ['#a8ac94', '#3c4444', '#848c78'][i % 3], r() * 380, y, 2 + (y - 126) * 0.05, 1); }
      for (let i = 0; i < 60; i++) { const y = 140 + r() * 120, x = r() * 250; stroke(g, '#4c6448', [[x, y], [x - 3 - r() * 4, y - 4 - r() * 5]], 1); stroke(g, '#88a078', [[x + 1, y], [x - 2, y - 4]], 1); }
    });
  });
  const r = rnd(12), A0 = [239, 126], A1 = [318, 226], rows = 5;
  for (let i = 0; i < 34; i++) {          // stones laid course on course, small in the distance, big up close
    const k = (i / 34) ** 1.8, k2 = ((i + 1) / 34) ** 1.8, x0 = A0[0] + (A1[0] - A0[0]) * k, x1 = A0[0] + (A1[0] - A0[0]) * k2, y0 = A0[1] + (A1[1] - A0[1]) * k, y1 = A0[1] + (A1[1] - A0[1]) * k2, h0 = 4 + 38 * k, h1 = 4 + 38 * k2;
    poly(c, INK, [[x0, y0 + 1], [x1 + 1, y1 + 1], [x1 + 1 + h1 * 0.14, y1 - h1 - 1], [x0 + h0 * 0.14, y0 - h0 - 1]]);
    for (let j = 0; j < rows; j++) { const a = j / rows, b = (j + 0.86) / rows, sx = h => h * 0.14; poly(c, ['#7c8488', '#949c9c', '#646c78', '#848c8c', '#a8aca4'][(i * 3 + j * 2) % 5], [[x0 + sx(h0) * a + 0.6, y0 - h0 * a], [x1 + sx(h1) * a - 0.4, y1 - h1 * a], [x1 + sx(h1) * b - 0.4, y1 - h1 * b], [x0 + sx(h0) * b + 0.6, y0 - h0 * b]]); if (k2 > 0.1) stroke(c, '#c0c8bc', [[x0 + sx(h0) * b + 1, y0 - h0 * b], [x1 + sx(h1) * b - 1, y1 - h1 * b]], 1); }
    const t0 = [x0 + h0 * 0.14, y0 - h0], t1 = [x1 + h1 * 0.14, y1 - h1], w0 = 1 + 24 * k, w1 = 1 + 24 * k2;         // the flat top
    poly(c, i % 2 ? '#b4bcb4' : '#a0a8a4', [t0, t1, [t1[0] + w1, t1[1]], [t0[0] + w0, t0[1]]]); stroke(c, '#5c6470', [t1, [t1[0] + w1, t1[1]]], 1); stroke(c, INK, [[t0[0] + w0, t0[1]], [t1[0] + w1, t1[1]]], 1); void r;
  }
  layer(c, g => {                         // its near end, facing us
    poly(g, '#7c8488', [[318, 227], [323, 184], [348, 184], [358, 227]]); onto(g, () => { for (let j = 0; j < 6; j++) for (let i = 0; i < 4; i++) { const x = 312 + i * 13 + (j % 2) * 6, y = 184 + j * 8; blob(g, ['#8c9498', '#a4aca8', '#6c7480'][(i + j * 2) % 3], [[x, y], [x + 11, y], [x + 12, y + 6], [x + 1, y + 7]]); stroke(g, '#c8d0c4', [[x + 1, y], [x + 9, y]], 1); } smear(g, 0.3, () => rect(g, '#101c38', 340, 180, 24, 50)); });
  });
}

const swell = (x, f, k) => Math.sin(x * 0.045 + f * 0.16 + k * 2) * 3.4 + Math.sin(x * 0.11 - f * 0.1 + k) * 1.6;
function sea(c, f, k, y, amp, [col, hi, deep, foam]) {
  for (let x = 170; x < 480; x++) { const t = y + swell(x, f, k) * amp; rect(c, col, x, t, 1, 270 - t); rect(c, hi, x, t, 1, 1 + amp); if (Math.sin(x * 0.13 + k * 3 + f * 0.05) + Math.sin(x * 0.31 - f * 0.07) > 0.7) rect(c, foam, x, t - 1, 1, 1 + amp); rect(c, deep, x, t + 7 * amp, 1, 2 + amp); if ((x + k * 11 - f) % 29 < 9 && amp > 0.6) rect(c, foam, x, t + 4 * amp, 1, 1); }
}

function kamikaze(A) {
  let now = 0, gale = -1;
  A.image(A.bake('c4_storm', W, H, stormBay));
  const flash = t => { const p = gale < 0 ? (t + 2600) % 4300 : (t - gale + 1900) % 2300; return p < 90 || (p > 170 && p < 300) ? 1 : p < 420 ? 0.35 : 0; };
  A.live((c, f) => {
    const L = flash(now), n = gale < 0 ? Math.floor((now + 2600) / 4300) : 9 + Math.floor((now - gale) / 2300);
    if (L) {
      c.globalAlpha = 0.28 * L; rect(c, '#d8ecff', 0, 0, W, 130); c.globalAlpha = 1;
      const R = rnd(n + 3), x0 = [404, 268, 452, 300][n % 4], pts = [[x0, 30]]; for (let i = 1; i < 8; i++) pts.push([x0 + (R() - 0.5) * 34 + i * 2, 30 + i * 13]);
      stroke(c, '#8cb4f0', pts, 5, 2); stroke(c, '#ffffff', pts, 2, 1); const q = pts[4]; stroke(c, '#d8ecff', [q, [q[0] - 14, q[1] + 12], [q[0] - 12, q[1] + 22], [q[0] - 26, q[1] + 34]], 2, 1);
    }
    const g = gale < 0 ? 0 : clamp((now - gale) / 2600);
    const ship = (x, y, s, i, k, amp, o) => { const X = x - g * (6 + i * 3) + Math.sin(f / 9 + i) * 2, d = (swell(X + 12, f, k) - swell(X - 12, f, k)) * amp / 24, sink = g * (o.sink || 0); junk(c, X, y + swell(X, f, k) * amp + sink * 16, s, f, i, { tilt: -d * 0.9 * (o.dir || -1) * -1 + g * (o.roll || 0.1), dir: -1, torn: g > 0.35 ? 1 : 0, ...o }); };
    sea(c, f, 0, 126, 0.4, ['#2c4c64', '#6c94a0', '#1c3450', '#c8dcd4']);
    for (let i = 0; i < 7; i++) ship(246 + i * 36, 128 + (i % 2) * 2, 0.24, i, 0, 0.4, { sail: ['#a88468', '#8c6458'][i % 2], hull: '#3c2c38', roll: 0.2 });
    sea(c, f, 1, 138, 0.7, ['#24445c', '#5c8c9c', '#16304a', '#d8ece4']);
    ship(292, 141, 0.5, 2, 1, 0.7, { sail: '#b88c64', roll: 0.35, sink: 0.6 }); ship(372, 143, 0.54, 4, 1, 0.7, { sail: '#a86050', roll: -0.15 }); ship(452, 141, 0.5, 5, 1, 0.7, { sail: '#b88c64', roll: 0.3, sink: 0.5 });
    sea(c, f, 2, 158, 1.1, ['#1c3c54', '#4c8494', '#102840', '#e0f4ec']);
    ship(412, 166, 1.02, 1, 2, 1.1, { sail: '#d0a06c', roll: 0.42, sink: 0.9 });
    sea(c, f, 3, 182, 1.5, ['#16344c', '#4c8c98', '#0c2038', '#e8fcf4']);
    for (let i = 0; i < 6; i++) { const X = 360 + (i * 41) % 116 + Math.sin(f / 8 + i) * 4, Y = 188 + (i % 3) * 8 + swell(X, f, 3) * 1.4; stroke(c, INK, [[X - 7, Y], [X + 7, Y - 3 + i % 3]], 4); stroke(c, ['#8c5840', '#6c4034'][i % 2], [[X - 6, Y], [X + 6, Y - 3 + i % 3]], 2); if (i === 2) { poly(c, '#b88c64', [[X - 2, Y - 2], [X + 10, Y - 8], [X + 13, Y - 1]]); } }
    sea(c, f, 4, 204, 1.8, ['#122c44', '#448490', '#0a1a30', '#f0fff8']);
  });
  A.image(A.bake('c4_shore', W, H, shore));
  A.live((c, f) => {              // breakers thrown up against the stones
    for (let i = 0; i < 5; i++) {
      const p = ((f + i * 9) % 26) / 26, k = 0.25 + i * 0.17, x = 254 + 88 * k + i * 3, y = 130 + 76 * k, R = 8 + 17 * k, up = Math.sin(Math.min(1, p * 1.25) * Math.PI);
      if (p < 0.8) for (const [q, col] of [[0.8, '#3c7488'], [0.55, '#7cb4c0'], [0.26, '#e8fcf8']]) {           // a heavy curl of water breaks over the stones, its edge torn into foam
        const h = R * up * q, lean = -R * 0.5 * p; blob(c, col, [[x - R * 0.4, y + 2], [x - R * 0.3 + lean * 0.4, y - h * 0.45], [x - R * 0.2 + lean, y - h * 0.9], [x + R * 0.12 + lean, y - h], [x + R * 0.3 + lean * 0.5, y - h * 0.72], [x + R * 0.55, y - h * 0.3], [x + R * 0.85, y + 3]]);
        for (let n = 0; n < 9; n++) oval(c, col, x - R * 0.3 + lean * (1 - n / 10) + n * R * 0.11, y - h * (0.86 - Math.abs(n - 3) * 0.1) + (n * 5 + f) % 3, 1 + (n * 3 % 3) * 0.5, 1);
        if (q < 0.6 && q > 0.5) for (let n = 0; n < 7; n++) { const u = x - R * 0.25 + n * R * 0.15, v = y - h * (0.75 - n * 0.09); stroke(c, n % 2 ? '#8cc0c8' : '#c4e4e4', curve([[u + lean * 0.8, v], [u + lean * 0.4 + 2, v + h * 0.3], [u + 5, v + h * 0.65]]), 1); }          // water running back down
      }
      for (let j = 0; j < 26; j++) {          // and breaks into drops, no two alike
        const h1 = Math.abs(Math.sin(j * 12.9898 + i * 4.1) * 43758.5) % 1, h2 = Math.abs(Math.sin(j * 78.233 + i * 9.7) * 24634.6) % 1, a = -2.1 + h1 * 1.7, v = 0.8 + h2 * 1.1, dx = Math.cos(a) * R * v * p * 1.6 - p * 10 + (h2 - 0.5) * R * 0.8, dy = Math.sin(a) * R * v * p * 2.4 + p * p * R * 2.1 - h1 * R * 0.3 * p;
        if (dy < 4 && p > h2 * 0.2) rect(c, j % 3 ? '#e8fcf8' : '#9cc8cc', x + dx + R * 0.2, y + dy - 2, j % 4 ? 1 : 2, j % 5 ? 1 : 2);
      }
    }
    // war banners of the western clans, streaming on the wind from the sea
    for (const [x, y, h, col, i] of [[270, 150, 30, '#f0e8d8', 0], [262, 144, 24, '#b83440', 1], [254, 139, 18, '#f0e8d8', 2]]) { rect(c, INK, x - 1, y - h, 2, h); for (let k = 0; k < h * 0.4; k++) { const d = Math.round(Math.sin(f / 1.6 - k * 0.5 + i) * 1.6 * Math.min(1, k / 4)); rect(c, INK, x - 2 - k, y - h + d, 1, h * 0.62); rect(c, k === 5 ? '#2c3c7c' : Math.sin(f / 1.6 - k * 0.5 + i) > 0 ? col : dk(col, 0.25), x - 2 - k, y - h + 1 + d, 1, h * 0.62 - 2); } }
  });
  const men = cast(A, person4, [{ who: 'samurai', x: 250, y: 212, dir: 1 }, { who: 'priest', x: 302, y: 211, dir: 1 }], 0x081020);
  A.add(A.scene.add.ellipse(198, 213, 60, 6, 0x081020, 0.45));
  A.image(bowRack(A), 156, 2);
  const face = closeUp(A, 'sam', false, -2, 48, paintSamurai, 2);
  A.live((c, f) => {
    const g = gale < 0 ? 0.55 : 1;
    for (let i = 0; i < 130 * g; i++) { const R = (i * 97) % 480, x = ((R + 520 - f * (19 + i % 4 * 2)) % 520 + 520) % 520 - 20, y = (i * 53 + f * (21 + i % 5)) % 280 - 10, n = 7 + i % 6; c.globalAlpha = 0.35 + (i % 3) * 0.12; stroke(c, i % 4 ? '#a8c8d8' : '#e8f8ff', [[x, y], [x - n * 0.9, y + n]], 1); } c.globalAlpha = 1;
    const L = flash(now); if (L > 0.9) { c.globalAlpha = 0.14; rect(c, '#e8f4ff', 0, 0, W, H); c.globalAlpha = 1; }
  });
  return { tick(t, say) { now = t; if (say.line >= 1 && gale < 0) gale = t; men.step(t * 1.6); face(t); zoomTo(A, 1 + 0.06 * ease(t / 9000), 250, 110); } };
}

// ---------------------------------------------------------------- shot 3: Dadu, where everyone has a rank

const MARBLE = ['#fffaf0', '#e4dcdc', '#b4a8bc', '#8c809c'];
const STEPS = [[268, 182], [218, 189], [168, 196], [118, 203], [60, 211]];          // left edge and floor of each step, highest first
function palace(c) {
  const r = rnd(55);
  wash(c, ['#2c6cb0', '#4c94cc', '#84c0dc', '#c4e4e0', '#f8f0d0'], 0, 130);
  const day = ['#7ca0c8', '#d0e0ec', '#ffffff'], low = ['#a8c0d0', '#e8ece8', '#ffffff'];
  cloud(c, 60, 30, 1.2, day, 5); cloud(c, 290, 22, 1, day, 12); cloud(c, 420, 40, 1.3, day, 2); cloud(c, 20, 74, 0.7, low, 9); cloud(c, 250, 66, 0.6, low, 31);
  range(c, [[10, 104], [60, 92], [110, 108], [300, 98], [350, 106], [420, 90], [470, 102]], 122, ['#8ca8c0', '#6c88ac', null, null]);
  // side halls and drum towers above a sea of court trees
  for (const [x, w] of [[36, 24], [290, 24]]) hall(c, x, 130, w, { h: 14, rise: 14 });
  stupa(c, 262, 122, 0.62, MARBLE);
  rect(c, '#3c7048', 0, 130, 480, 26); for (let i = 0; i < 120; i++) rect(c, i % 2 ? '#5c9858' : '#2c5840', r() * 480, 134 + r() * 20, 4, 1);
  for (let i = 0; i < 60; i++) { const x = (i * 37) % 490, y = 126 + (i * 5) % 9; oval(c, INK, x, y, 8, 6); } for (let i = 0; i < 60; i++) { const x = (i * 37) % 490, y = 126 + (i * 5) % 9; oval(c, ['#2c6448', '#3c7c50', '#245444'][i % 3], x, y, 7, 5); oval(c, ['#64a860', '#8cc870'][i % 2], x - 2, y - 2, 3.4, 2); }
  // the Hall of Great Brightness on three terraces
  terrace(c, 48, 268, 142, 12, MARBLE); terrace(c, 62, 254, 130, 12, MARBLE); terrace(c, 76, 240, 118, 12, MARBLE);
  layer(c, g => { poly(g, '#f4ecec', [[142, 110], [174, 110], [184, 156], [132, 156]]); onto(g, () => { for (let y = 110; y < 156; y += 3) rect(g, '#b4a8bc', 130, y, 56, 1); poly(g, '#c8bccc', [[153, 110], [163, 110], [167, 156], [149, 156]]); for (let i = 0; i < 4; i++) stroke(g, '#8c809c', curve([[154, 115 + i * 10], [160, 118 + i * 10], [156, 122 + i * 10], [162, 125 + i * 10]]), 1); }); });
  hall(c, 158, 110, 60, { h: 28, rise: 26 });
  layer(c, g => { rect(g, '#1c3c7c', 149, 44, 18, 11); rect(g, GOLD, 150, 45, 16, 9); rect(g, '#1c3c7c', 152, 47, 12, 5); for (const x of [153, 157, 161]) { rect(g, '#ffe49c', x, 48, 2, 3); } });
  // the court, paved, and the steps of rank
  layer(c, g => { rect(g, '#d8c8b8', -2, 154, 484, 120); onto(g, () => { wash(g, ['#f0e0c4', '#d0b8ac', '#9c88a0'], 154, 250); for (let j = 0; j < 12; j++) { const y = 156 + j * j * 0.9; rect(g, '#a8949c', 0, y, 480, 1); } for (let i = -14; i < 24; i++) stroke(g, '#a8949c', [[158 + i * 11, 154], [158 + i * 46, 272]], 1); }); });
  STEPS.slice().reverse().forEach(([x, y], k) => layer(c, g => {
    if (!k) return; const h = 270 - y; rect(g, '#e4dcdc', x, y, 480, h);
    onto(g, () => { rect(g, '#fffaf0', x, y, 480, 9); for (let a = x + 18; a < 480; a += 22) rect(g, '#d4c8d0', a, y, 1, 9); rect(g, '#b4a8bc', x, y + 9, 480, 1); rect(g, '#fffaf0', x, y, 2, h); rect(g, '#c8bccc', x + 2, y + 10, 480, h); });
  }));
  layer(c, g => { poly(g, '#b83038', [[270, 184], [480, 184], [480, 191], [270, 191]]); rect(g, GOLD, 270, 185, 210, 1); });
}

function dadu(A) {
  let now = 0, torn = -1;
  A.image(A.bake('c4_palace', W, H, palace));
  A.live((c, f) => {
    for (const [x, col, i] of [[60, '#d83c40', 0], [86, '#f0c048', 1], [232, '#f0c048', 2], [256, '#d83c40', 3]]) { rect(c, INK, x - 1, 96, 3, 36); rect(c, '#c89050', x, 96, 1, 36); for (let k = 0; k < 14; k++) { const d = Math.round(Math.sin(f / 2.6 - k * 0.5 + i) * 1.5 * Math.min(1, k / 4)); rect(c, INK, x + 2 + k, 96 + d, 1, 14); rect(c, k === 6 || k === 7 ? '#3c5c9c' : Math.sin(f / 2.6 - k * 0.5 + i) > 0 ? lt(col, 0.2) : dk(col, 0.15), x + 2 + k, 97 + d, 1, 12); } }
    for (let i = 0; i < 6; i++) bird(c, ((i * 92 + f * 1.2) % 560) - 40, 20 + (i * 23) % 50, 0.6, f, i, '#34547c');
    for (const x of [118, 198]) smoke(c, x, 108, f + x, { r: 2.2, h: 42, lean: 14, kind: 'steam', life: 60, fade: 0.45, cols: ['#94a4bc', '#ccd4e0', '#ffffff'], k: 0.9 });
    for (let i = 0; i < 7; i++) { const x = 100 + ((i * 31 + f * 0.25) % 118); if (x < 140 || x > 178) { rect(c, INK, x - 1, 102, 4, 8); rect(c, ['#b83440', '#2c5c8c', '#3c7c64'][i % 3], x, 105, 2, 5); rect(c, '#e0ac80', x, 103, 2, 2); } }
    const o = torn < 0 ? 0 : ease((now - torn) / 1600) * 0.62;
    if (o > 0.02) { c.globalAlpha = 0.28 * o; rect(c, '#8c54e0', 0, 0, W, 160); c.globalAlpha = 1; riftTear(c, f, 238, 50, o); }
  });
  const who = ['chabi', 'lord', 'treasurer', 'scholar', 'farmer'], at = [[296, 4], [244, 4], [194, 4], [144, 4], [92, 4]];
  const men = cast(A, person4, who.map((w, i) => ({ who: w, x: at[i][0] - 2, y: STEPS[i][1] + at[i][1], dir: i ? 1 : -1 })), 0x3c2c4c);
  const face = closeUp(A, 'kub1', true, 304, 36, (c, b, s) => paintKubilai(c, b, s, 1), 3);
  A.live((c, f) => { if (torn < 0) return; const o = ease((now - torn) / 1600); c.globalAlpha = 0.1 * o + 0.03 * Math.sin(f / 2); rect(c, '#a070ff', 0, 0, W, H); c.globalAlpha = 1; for (let i = 0; i < 16; i++) { const q = ((f * 1.2 + i * 9) % 60) / 60, a = i * 2.4; poly(c, i % 3 ? '#c8a8ff' : '#fff4c0', [[238 + Math.cos(a) * q * 200, 50 + Math.sin(a) * q * 130 - 3], [240 + Math.cos(a) * q * 200, 50 + Math.sin(a) * q * 130], [238 + Math.cos(a) * q * 200, 53 + Math.sin(a) * q * 130], [236 + Math.cos(a) * q * 200, 50 + Math.sin(a) * q * 130]]); } });
  return {
    tick(t, say) {
      now = t; if (say.line >= 1 && torn < 0) torn = t;
      const s = torn < 0 ? 9 : (t - torn - 300) / 900; men.forEach((p, i) => { p.hop = s > 0 && s < 1 ? Math.sin(s * Math.PI) * (3 + i % 2 * 2) : 0; });
      men.step(t); face(t); zoomTo(A, 1.07 - 0.07 * ease(t / 8000), 200, 60);
    }
  };
}

// ---------------------------------------------------------------- shot 4: the death of Chabi

function lakeside(c, night) {
  const n = (a, b) => night ? b : a;
  wash(c, night ? ['#0c0c30', '#1c1c54', '#3c3478', '#6c4c88', '#8c5c84'] : ['#4c3c7c', '#8c5c98', '#d0809c', '#f4b0a0', '#ffe0b8'], 0, 126);
  const r = rnd(63); if (night) for (let i = 0; i < 100; i++) rect(c, i % 5 ? '#b8b0f0' : '#ffffff', r() * W, r() * r() * 100, 1, 1);
  const cl = n(['#8c5c94', '#d88ca4', '#ffd0c0'], ['#1c1c50', '#3c3878', '#6c60a0']); cloud(c, 230, 28, 1.2, cl, 4); cloud(c, 410, 40, 1.2, cl, 15); cloud(c, 60, 40, 1, cl, 22); cloud(c, 200, 76, 0.6, cl, 9);
  range(c, [[120, 100], [170, 88], [220, 104], [280, 92], [340, 106], [400, 94], [460, 104]], 120, n(['#a87ca0', '#8c6490', null, null], ['#34306c', '#24225c', null, null]));
  const t = n(GREY.map(x => mix(x, '#a05c84', 0.25)), NIGHTG), dim = n(0.1, 0.5);
  for (const [x, w] of [[196, 12], [226, 15], [438, 16], [468, 12]]) { storey(c, x, 112, w * 0.9, 16, { dim }); roof(c, x, 103, w * 0.6, w * 1.3, 10, 4, t); }
  for (const [x, w, y] of [[262, 22, 128], [408, 20, 128]]) hall(c, x, y, w, { h: 13, rise: 13, tiles: n(YELLOW, NIGHTY), dim });
  stupa(c, 334, 126, 1, n(['#fff4e8', '#f0d4d4', '#c49cb8', '#8c6c9c'], ['#c8c4f0', '#9490c8', '#645c9c', '#3c3470']));
  for (let i = 0; i < 46; i++) { const x = 176 + (i * 37) % 310, y = 126 + (i * 5) % 5; oval(c, n('#3c3050', '#10103c'), x, y, 8, 5); oval(c, n(i % 4 ? '#6c6470' : '#e89cb0', i % 4 ? '#24285c' : '#5c4480'), x, y, 7, 4); oval(c, n(i % 4 ? '#a09088' : '#ffd0d4', i % 4 ? '#444c84' : '#8c6ca8'), x - 2, y - 2, 3, 1.6); }
  layer(c, g => { rect(g, n('#d0b0b4', '#504c84'), 170, 130, 320, 4); rect(g, n('#ffe8dc', '#8884bc'), 170, 130, 320, 1); });
  c.clearRect(0, 134, 480, 56);
  // the shore on our side
  layer(c, g => { poly(g, n('#7c8468', '#24305c'), curve([[-6, 182], [110, 178], [220, 184], [330, 179], [490, 184]]).concat([[490, 276], [-6, 276]])); onto(g, () => { wash(g, n(['#a8a878', '#7c8460', '#4c5c50', '#344048'], ['#344478', '#24305c', '#181f48', '#10143c']), 178, 262); for (let i = 0; i < 360; i++) { const y = 182 + r() * 80, x = r() * 480; stroke(g, n(i % 2 ? '#d0c890' : '#445444', i % 2 ? '#6478ac' : '#141a44'), [[x, y], [x + 1, y - 3 - r() * 3]], 1); } for (let i = 0; i < 90; i++) rect(g, n('#ffc8d0', '#a08cd0'), r() * 480, 186 + r() * 70, 2, 1); }); });
}

// A branch of plum across the top corner.
function plum(c) {
  layer(c, g => { stroke(g, '#4c2c38', curve([[490, 60], [452, 48], [420, 26], [388, 22], [352, 10], [330, 14]]), 7, 2); stroke(g, '#4c2c38', curve([[430, 32], [410, 46], [392, 50]]), 4, 1); stroke(g, '#4c2c38', curve([[396, 22], [376, 34], [358, 34]]), 3, 1); stroke(g, '#4c2c38', curve([[462, 50], [452, 70], [438, 80]]), 4, 1); onto(g, () => stroke(g, '#8c5c5c', curve([[490, 57], [452, 45], [420, 23], [388, 19], [352, 8]]), 1)); });
  const r = rnd(8), tips = [[332, 13], [346, 10], [360, 33], [372, 17], [378, 34], [394, 49], [404, 24], [412, 45], [424, 30], [438, 79], [444, 44], [450, 68], [462, 52], [474, 56], [390, 20], [436, 36]];
  tips.forEach(([x, y]) => { for (let j = 0; j < 3; j++) { const X = x + (r() - 0.5) * 12, Y = y + (r() - 0.5) * 9; for (let k = 0; k < 5; k++) { const a = k * 1.257; oval(c, INK, X + Math.cos(a) * 2.6, Y + Math.sin(a) * 2.6, 2.6, 2.6); } for (let k = 0; k < 5; k++) { const a = k * 1.257; oval(c, k % 2 ? '#ffc0cc' : '#f494ac', X + Math.cos(a) * 2.6, Y + Math.sin(a) * 2.6, 1.9, 1.9); } rect(c, '#fff0a0', X - 1, Y - 1, 2, 2); } });
}

function grief(A) {
  let now = 0, dark = -1;
  A.image(A.bake('c4_lake', W, H, c => lakeside(c, false)));
  const nightIm = A.image(A.bake('c4_lake_n', W, H, c => lakeside(c, true))); nightIm.setAlpha(0);
  const k = () => dark < 0 ? 0 : ease((now - dark) / 2800);
  A.live((c, f) => {
    const q = k();
    for (let y = 134; y < 190; y++) rect(c, mix(mix('#f8c0a8', '#8c6494', (y - 134) / 46), mix('#5c4c90', '#1c1c54', (y - 134) / 46), q), 0, y, 480, 1);
    for (let y = 0; y < 42; y++) { const v = y / 0.9, hw = v < 12 ? 22 : v < 16 ? 15 : v < 48 ? 20 : 8, s = Math.sin(f / 4 + y * 0.7) * 2; c.globalAlpha = 0.42; if (y % 4 < 2) rect(c, mix('#fff0e8', '#8c88c8', q), 334 - hw + s, 135 + y, hw * 2, 1); c.globalAlpha = 1; }            // the stupa on the water
    for (let i = 0; i < 90; i++) { const y = 135 + (i * 7) % 44, x = (i * 67 + Math.sin(f / 8 + i) * 4) % 490; rect(c, mix(i % 3 ? '#ffe0c8' : '#7c5c90', i % 3 ? '#7c74b4' : '#141444', q), x, y, 4 + (i * 5) % 11, 1); }
    for (const [x, y] of [[262, 112], [408, 112], [226, 116], [438, 116], [196, 116]]) { c.globalAlpha = 0.3 * q; oval(c, '#ffb050', x, y + 6, 16, 8); c.globalAlpha = 1; }
    if (q > 0.1) {                 // taxes, famine, bandits: fires on the hills, and secret lanterns moving
      for (const [x, y, w] of [[214, 104, 7], [296, 98, 6], [470, 104, 8], [378, 102, 5]]) { c.globalAlpha = 0.35 * q; oval(c, '#ff7030', x, y - 3, w * 2.4, w * 1.4); c.globalAlpha = 1; flame(c, x, y, w * q, w * 1.6 * q, f, x); smoke(c, x, y - 6, f + x, { r: 3.4, h: 66, lean: 38, n: 16, k: q, cols: ['#141038', '#2c2048', '#583450', '#8c4c50'], light: [-0.2, 1], glow: ['#8c2818', '#e06020', '#ffb848'] }); }
      for (let i = 0; i < 11; i++) { const x = 190 + ((i * 27 + f * 0.3) % 296), y = 130 + Math.sin(i * 3) * 1.5; c.globalAlpha = 0.35 * q; oval(c, '#ffd080', x, y - 1, 5, 4); c.globalAlpha = q; rect(c, '#fff4c0', x - 1, y - 3, 2, 3); rect(c, '#ffb040', x - 1, y + 5 + (f + i) % 3, 3, 1); c.globalAlpha = 1; }
      for (let i = 0; i < 4; i++) { const x = 220 + i * 70 + Math.sin(f / 10 + i) * 3, y = 150 + (i % 2) * 14; c.globalAlpha = q; for (const [d, h] of [[-5, 3], [5, 3], [-2.6, 6], [2.6, 6], [0, 7]]) poly(c, d ? '#e8dcff' : '#ffffff', [[x + d - 2, y], [x + d * 1.3, y - h], [x + d + 2, y]]); rect(c, '#ffe080', x - 1, y - 3, 2, 2); rect(c, '#2c3c74', x - 8, y, 16, 1); c.globalAlpha = 1; }          // white lotus
    }
  });
  const men = cast(A, person4, [{ who: 'mourner', x: 290, y: 212, dir: -1 }, { who: 'lama', x: 358, y: 211, dir: -1 }, { who: 'scholar', x: 424, y: 212, dir: -1 }], 0x1c1440);
  A.image(A.bake('c4_plum', W, H, plum));
  A.add(A.scene.add.ellipse(214, 213, 76, 7, 0x1c1440, 0.4));
  const relic = A.image(keepsake(A, 0), 154, 0); keepsake(A, 1);
  const face = closeUp(A, 'kub2', false, 0, 44, (c, b, s) => paintKubilai(c, b, s, 2), 4);
  A.live((c, f) => {
    const q = k(); c.globalAlpha = 0.4 * q; rect(c, '#141250', 0, 0, W, H); c.globalAlpha = 1;
    for (let i = 0; i < 34; i++) { const y = (i * 37 + f * (0.8 + (i % 3) * 0.25)) % 280 - 6, x = ((i * 71 - f * (0.7 + (i % 4) * 0.2) + Math.sin(f / 7 + i) * 7) % 500 + 500) % 500 - 10, w = Math.sin(f / 3 + i) > 0 ? 3 : 2; rect(c, mix(i % 3 ? '#ffc0cc' : '#fff0f0', '#a890d8', q), x, y, w, 4 - w); }
  });
  return { tick(t, say) { now = t; if (say.line >= 1 && dark < 0) dark = t; nightIm.setAlpha(k()); relic.setTexture(keepsake(A, Math.floor(t / 900) % 2)); men.step(t * 0.7); face(t); zoomTo(A, 1.06 - 0.06 * ease(t / 9000), 170, 70); } };
}

// ---------------------------------------------------------------- shot 5: the Ming, 1368

// The wall on its ridge: pts are [x, y, size] along the walk, far to near.
function greatWall(c, pts) {
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0, s0] = pts[i - 1], [x1, y1, s1] = pts[i], n = Math.ceil(Math.abs(x1 - x0)), face = x1 > x0 ? ['#e8cc9c', '#c8a880', '#94746c'] : ['#c8a880', '#a88c74', '#745c64'];
    for (let k = 0; k <= n; k++) { const q = k / n, x = x0 + (x1 - x0) * q, y = y0 + (y1 - y0) * q, s = s0 + (s1 - s0) * q, h = 8 * s; rect(c, INK, x, y - 3 * s - 1, 1, h + 3 * s + 2); rect(c, face[1], x, y, 1, h); rect(c, face[0], x, y, 1, Math.max(1, s)); rect(c, face[2], x, y + h - s, 1, s); if (Math.floor(x / (2.4 * s)) % 2) rect(c, face[0], x, y - 3 * s, 1, 3 * s); else rect(c, INK, x, y - 1, 1, 1); for (let j = 2; j < h; j += 3) if ((Math.floor(x) + j) % 5) rect(c, mix(face[1], face[2], 0.45), x, y + j, 1, 1); }
  }
  pts.forEach(([x, y, s], i) => { if (i % 2 && s > 0.35) layer(c, g => { const w = 9 * s, t = y - 13 * s; rect(g, '#d0b088', x - w, t, w * 2, 24 * s); onto(g, () => { rect(g, '#f4dcac', x - w, t, w * 0.5, 24 * s); rect(g, '#94746c', x + w * 0.4, t, w, 24 * s); for (let j = 3; j < 24 * s; j += 3) rect(g, '#a88c74', x - w, t + j, w * 2, 1); for (const d of [-0.5, 0.15]) { rect(g, '#4c2c40', x + w * d, t + 5 * s, w * 0.35, 5 * s); } }); for (let a = -w; a < w; a += 4 * s) { rect(g, '#e8cc9c', x + a, t - 3 * s, 2.4 * s, 3.4 * s); } }); });
}

// A farmhouse of mud brick under deep thatch.
function cottage(c, x, y, w) {
  layer(c, g => { rect(g, '#d8b484', x - w * 0.8, y - 9, w * 1.6, 11); onto(g, () => { rect(g, '#f4dcac', x - w * 0.8, y - 9, 3, 11); rect(g, '#a8805c', x + w * 0.4, y - 9, w, 11); for (let i = 0; i < 9; i++) rect(g, '#b8906c', x - w * 0.7 + (i * 7) % (w * 1.4), y - 5 + (i * 3) % 6, 3, 1); rect(g, '#5c3830', x - 2, y - 5, 5, 7); rect(g, '#8c5c40', x - 2, y - 5, 1, 7); rect(g, '#5c3830', x - w * 0.55, y - 5, 4, 3); rect(g, '#5c3830', x + w * 0.45, y - 5, 4, 3); }); });
  layer(c, g => { blob(g, '#c89c54', [[x - w * 1.05, y - 7], [x - w * 0.6, y - 16], [x - w * 0.35, y - 19], [x + w * 0.35, y - 19], [x + w * 0.6, y - 16], [x + w * 1.05, y - 7], [x, y - 6]]); onto(g, () => { for (let a = -w, i = 0; a < w; a += 2, i++) stroke(g, i % 2 ? '#a87c40' : '#ecc878', [[x + a * 0.5, y - 19], [x + a * 1.05, y - 6]], 1); rect(g, '#8c6434', x - w * 0.4, y - 19, w * 0.8, 2); rect(g, '#8c6434', x - w, y - 8, w * 2, 1); }); });
}

function frontier(c) {
  wash(c, ['#2c74bc', '#4c9cd4', '#8cccdc', '#d4ecd8', '#fff4c8'], 0, 124);
  const day = ['#7ca8cc', '#d4e4ec', '#ffffff']; cloud(c, 80, 26, 1.3, day, 7); cloud(c, 240, 34, 1, day, 3); cloud(c, 400, 30, 1.2, day, 19); cloud(c, 150, 66, 0.6, day, 11); cloud(c, 20, 74, 0.7, day, 25);
  range(c, [[20, 86], [64, 100], [110, 78], [160, 98], [210, 82], [262, 100], [320, 84], [380, 98], [440, 80]], 118, ['#94b4c8', '#7494b8', '#ffffff', '#c8d8ec']);
  range(c, [[-4, 98], [40, 108], [84, 96], [130, 112], [180, 100], [236, 110], [290, 96], [350, 110], [420, 98], [480, 108]], 126, ['#7ca078', '#547c70', null, null]);
  const p = curve([[-10, 108], [60, 102], [130, 107], [220, 103], [320, 108], [490, 104]]); poly(c, '#c8b874', [...p, [490, 140], [-10, 140]]); stroke(c, '#f4e8a8', p, 1);
}
function homeland(c) {
  const r = rnd(14);
  const hill = (col, hi, shade, pts, seed) => { const p = curve(pts); layer(c, g => { poly(g, col, [...p, [490, 280], [-10, 280]]); onto(g, () => { const R = rnd(seed); for (let i = 0; i < 130; i++) { const x = R() * 490, y = 110 + R() * 110; c.globalAlpha = 1; oval(g, i % 2 ? shade : mix(col, hi, 0.4), x, y, 5 + R() * 13, 2 + R() * 3); } stroke(g, hi, p, 2); }); }); };
  hill('#6ca05c', '#c8dc80', '#4c804c', [[-10, 132], [40, 122], [84, 130], [130, 116], [178, 126], [222, 112], [270, 124], [330, 112], [400, 124], [490, 116]], 3);
  greatWall(c, [[486, 108, 0.3], [440, 114, 0.34], [400, 119, 0.4], [356, 109, 0.44], [328, 105, 0.5], [292, 111, 0.55], [262, 118, 0.62], [240, 108, 0.7], [220, 104, 0.76], [196, 112, 0.84], [172, 122, 0.95], [146, 112, 1.05], [122, 108, 1.16], [92, 120, 1.3], [60, 132, 1.5], [26, 124, 1.75], [-12, 112, 2]]);
  hill('#7cac58', '#e0e88c', '#54884c', [[-10, 152], [40, 148], [96, 138], [150, 146], [210, 136], [280, 144], [360, 136], [490, 146]], 9);
  // rice terraces, farms given back to the people who work them
  for (let j = 0; j < 5; j++) layer(c, g => { const y = 152 + j * 6; poly(g, ['#8cc4b4', '#b4d868'][j % 2], curve([[176 + j * 4, y + 5], [210, y - 1], [260, y + 2], [320, y - 1], [390, y + 4], [380, y + 9], [300, y + 6], [220, y + 8]], true)); onto(g, () => { for (let i = 0; i < 46; i++) rect(g, j % 2 ? '#e8f09c' : '#e8fff0', 176 + r() * 214, y - 2 + r() * 10, j % 2 ? 1 : 5, j % 2 ? 2 : 1); }); }, '#4c7840');
  for (const [x, y, w] of [[206, 146, 11], [236, 142, 13], [276, 146, 12]]) cottage(c, x, y, w);
  steppe(c, 184, 33, ['#a8c45c', '#84ac50', '#5c8848', '#3c6444'], '#f4f0a0', ['#ffffff', '#f87c6c', '#ffd850', '#f0a0c8']);
  layer(c, g => { poly(g, '#e8cc94', curve([[118, 184], [148, 184], [190, 198], [290, 222], [420, 276], [120, 276], [110, 220], [128, 196]], true)); onto(g, () => { for (let i = 0; i < 130; i++) { const y = 184 + r() * 86; rect(g, i % 2 ? '#fff0c0' : '#b8985c', 100 + r() * 320, y, 3 + (y - 184) * 0.06, 1); } }); }, '#7c8c48');
}

function ming(A) {
  let now = 0, free = -1;
  A.image(A.bake('c4_frontier', W, H, frontier));
  A.live((c, f) => {
    const gone = clamp(now / 9000);
    for (let i = 0; i < 12; i++) {        // beyond the wall, the last Mongol horsemen ride for the steppe
      const x = 224 - gone * 190 - (i * 17) % 150 + 30, y = 103 + Math.sin(i * 2.3) * 2; if (x < -20) continue;
      dust(c, f + i * 3, x + 4, y + 1, { dir: 1, len: 15, h: 4, r: 2.6, n: 4, life: 13, seed: i, cols: ['#b09c6c', '#d8c48c', '#f4e8b8', '#fffae0'] }); rider(c, x, y, 0.26, f, i, { dir: -1, hat: i % 2 ? 'fur' : 'helm', coat: ['#5c6c9c', '#7c5c80', '#5c7c74'][i % 3], tug: i === 4 });
    }
  });
  A.image(A.bake('c4_homeland', W, H, homeland));
  A.live((c, f) => {
    for (const [x, y, s, i] of [[26, 86, 1.3, 0], [122, 84, 1, 1], [220, 88, 0.7, 2], [328, 94, 0.5, 3]]) { rect(c, INK, x - 1, y - 16 * s, 2, 18 * s); for (let k = 0; k < 14 * s; k++) { const d = Math.round(Math.sin(f / 2.4 - k * 0.5 + i) * 1.4 * Math.min(1, k / 4)); rect(c, INK, x + 1 + k, y - 16 * s - 1 + d, 1, 9 * s + 2); rect(c, Math.sin(f / 2.4 - k * 0.5 + i) > 0 ? '#f05048' : '#b82c38', x + 1 + k, y - 16 * s + d, 1, 9 * s); } }
    for (let i = 0; i < 6; i++) bird(c, ((i * 92 + f * 1.3) % 560) - 40, 22 + (i * 23) % 50, 0.7, f, i, '#fffaf0');
    for (const [x, y] of [[208, 126], [238, 122]]) smoke(c, x, y, f + x, { r: 1.9, h: 32, lean: 15, k: 0.9, cols: ['#94a8b4', '#ccd8dc', '#ffffff'] });
    if (free >= 0) [[182, 64, 0], [156, 34, 1], [206, 46, 2], [246, 30, 1], [274, 62, 0]].forEach(([hx, hy, m], i) => {       // kites go up from the farms, high over every head
      const p = ease(((now - free) - i * 350) / 2600); if (p <= 0) return;
      const x = hx + Math.sin(f / 9 + i * 2) * 4, y = 96 + (hy - 96) * p + Math.cos(f / 7 + i) * 2, s = 0.5 + 0.5 * p, K = pts => pts.map(([a, b]) => [x + a * s, y + b * s]);
      stroke(c, '#e8f0e0', curve([[x, y + 6], [x + 4, y + 26], [(x + 216) / 2, 118 - (1 - p) * 8], [206 + i * 8, 134]]), 1); stroke(c, '#c84838', curve(K([[0, 8], [3, 14], [-2, 20], [2, 27]])), 1);
      poly(c, INK, K([[0, -11], [10, 0], [0, 11], [-10, 0]])); poly(c, ['#f05048', '#ffd050', '#50a8d8'][m], K([[0, -9], [8, 0], [0, 9], [-8, 0]])); poly(c, '#fff4d8', K([[0, -9], [0, 9], [-8, 0]])); stroke(c, INK, K([[-9, 0], [9, 0]]), 1); oval(c, ['#ffd050', '#f05048', '#fff4d8'][m], x, y, 2.4 * s, 2.4 * s);
    });
    for (let i = 0; i < 16; i++) if ((f + i * 5) % 14 < 8) rect(c, '#ffffff', 190 + (i * 29) % 190, 153 + (i * 11) % 30, 4, 1);
  });
  const men = cast(A, person4, [{ who: 'redturban', x: 66, y: 214, dir: -1 }, { who: 'reaper', x: 158, y: 212, dir: 1 }, { who: 'empress', x: 238, y: 213, dir: 1 }], 0x2c3c2c);
  const face = closeUp(A, 'hong', true, 300, 40, paintHongwu, 5);
  const blades = Array.from({ length: 30 }, (_, i) => { const R = rnd(i + 490); return [R() * 300, 214 + R() * 50, R()]; });
  A.live((c, f) => {
    blades.forEach(([x, y, k]) => tuft(c, x, y, 6 + k * 6, Math.sin(f / 4 - x * 0.04) * 2.4, ['#3c6444', '#8cb454', '#e0e88c']));
  });
  return {
    tick(t, say) {
      now = t; if (say.line >= 1 && free < 0) free = t;
      men.forEach((p, i) => { p.hop = free >= 0 && i < 2 ? Math.max(0, Math.sin((t - free) / 180 - i)) * 4 * clamp((3200 - (t - free)) / 900) : 0; });
      men.step(t); face(t); zoomTo(A, 1 + 0.05 * ease(t / 8000), 300, 70);
    }
  };
}

// ---------------------------------------------------------------- shot 6: the rift closes

function nightPalace(c) {
  wash(c, ['#080828', '#141448', '#2c2870', '#583c8c', '#8c5890'], 0, 130);
  const r = rnd(91); for (let i = 0; i < 150; i++) rect(c, i % 5 ? '#b0b0f0' : '#ffffff', r() * W, r() * r() * 112, 1, 1);
  const cl = ['#1c1c54', '#3c3880', '#7c6cb4']; cloud(c, 70, 34, 1.2, cl, 6); cloud(c, 410, 30, 1.3, cl, 14); cloud(c, 150, 70, 0.6, cl, 23); cloud(c, 350, 72, 0.6, cl, 2);
  for (const [R, k] of [[34, 0.1], [25, 0.16]]) { c.globalAlpha = k; oval(c, '#d8ccff', 424, 66, R, R); } c.globalAlpha = 1;
  for (let y = -14; y < 14; y++) for (let x = -14; x < 14; x++) if (x * x + y * y < 196) { const l = (-x * 0.5 - y * 0.6) / 14, m = Math.sin(x * 0.6 + 1) * Math.cos(y * 0.55) + Math.sin(x * 0.28 - y * 0.35); rect(c, m > 0.75 ? '#c4b8d8' : l < -0.45 ? '#c8bcdc' : l > 0.4 ? '#fffcf0' : '#f0e8e8', 424 + x, 66 + y); }
  range(c, [[20, 100], [70, 88], [130, 104], [196, 92], [290, 102], [350, 90], [420, 104], [470, 94]], 122, ['#30306c', '#20205c', null, null]);
  for (const [x, w] of [[60, 24], [420, 24]]) hall(c, x, 130, w, { h: 14, rise: 14, tiles: NIGHTY, dim: 0.5 });
  stupa(c, 128, 126, 0.78, ['#c8c4f0', '#9490c8', '#645c9c', '#3c3470'], 1); pagoda(c, 360, 128, 15, 6, 12, NIGHTG, { dim: 0.5 });
  const NM = ['#a8a4d8', '#7c78b0', '#4c4884', '#34306c']; terrace(c, 160, 320, 130, 8, NM); terrace(c, 174, 306, 122, 8, NM);
  hall(c, 240, 114, 48, { h: 22, rise: 22, tiles: NIGHTY, dim: 0.5 });
  for (let i = 0; i < 60; i++) { const x = (i * 37) % 490, y = 134 + (i * 5) % 5; if (Math.abs(x - 240) < 84) continue; oval(c, '#0c0c34', x, y, 8, 5); oval(c, i % 5 ? '#1c2858' : '#4c3878', x, y, 7, 4); oval(c, i % 5 ? '#3c5084' : '#7c5ca4', x - 2, y - 2, 3, 1.6); }
}
function quay(c) {
  layer(c, g => { poly(g, '#5c5490', [[-4, 186], [484, 186], [484, 274], [-4, 274]]); onto(g, () => { wash(g, ['#7c74ac', '#544c88', '#302c60', '#1c1a44'], 186, 262); for (let j = 0; j < 9; j++) rect(g, '#342c64', 0, 190 + j * j * 1.1, 480, 1); for (let i = -14; i < 15; i++) stroke(g, '#342c64', [[240 + i * 22, 186], [240 + i * 44, 272]], 1); const r = rnd(6); for (let i = 0; i < 80; i++) rect(g, i % 2 ? '#8c84c0' : '#3c3470', r() * 480, 190 + r() * 70, 3 + r() * 5, 1); rect(g, '#b4acdc', 0, 186, 480, 2); }); });
  for (const X of [26, 454]) {          // stone lions keep the steps: broad flat face, mane in curls, a paw on a ball
    const d = X < 240 ? 1 : -1, x = a => X + a * d, B = '#8c84b8', L = '#b8b0dc', D = '#5c5490', K = '#2c2458';
    const curls = Array.from({ length: 13 }, (_, i) => { const n = 2.3 + i / 12 * 4.8; return [x(2) + Math.cos(n) * 14, 152 + Math.sin(n) * 13]; });
    layer(c, g => { rect(g, '#6c649c', X - 22, 196, 44, 18); rect(g, L, X - 22, 196, 44, 2); rect(g, '#4c4480', X - 18, 201, 36, 7); for (let a = -14; a < 16; a += 7) stroke(g, '#8c84b8', curve([[X + a - 2, 206], [X + a, 202], [X + a + 2, 206]]), 1); rect(g, D, X - 22, 212, 44, 2); });
    layer(c, g => stroke(g, B, curve([[x(-15), 190], [x(-22), 180], [x(-18), 170], [x(-22), 163]]), 5, 3));                                    // tail like a flame
    layer(c, g => { blob(g, B, [[x(-17), 196], [x(-18), 182], [x(-12), 168], [x(0), 160], [x(10), 166], [x(13), 180], [x(12), 196]]); onto(g, () => { stroke(g, D, curve([[x(-6), 195], [x(-12), 188], [x(-8), 180], [x(0), 182]]), 2); stroke(g, L, curve([[x(8), 168], [x(11), 180], [x(10), 194]]), 2, 1); }); });
    layer(c, g => { stroke(g, B, [[x(-3), 176], [x(-3), 193]], 8, 7); oval(g, B, x(-2), 194, 6, 3.4); onto(g, () => { for (const a of [-4, -1, 2]) rect(g, D, x(a), 193, 1, 3); stroke(g, L, [[x(-1), 176], [x(-1), 190]], 1); }); });
    layer(c, g => { oval(g, '#7c74ac', x(12), 190, 6, 6); onto(g, () => { for (let a = -6; a < 7; a += 3) { stroke(g, K, [[x(12 + a), 184], [x(9 + a), 196]], 1); stroke(g, K, [[x(6), 190 + a], [x(18), 190 + a]], 1); } oval(g, L, x(10), 187, 1.6, 1.4); }); });
    layer(c, g => { stroke(g, B, curve([[x(6), 172], [x(13), 178], [x(12), 184]]), 7, 6); onto(g, () => { for (const a of [10, 13]) rect(g, D, x(a), 184, 1, 3); }); });
    layer(c, g => { for (const [a, b] of curls) oval(g, '#6c649c', a, b, 5.5, 5.5); oval(g, '#6c649c', x(2), 152, 14, 13); onto(g, () => {          // the mane, every lock a round stone curl
      for (const q of [0.62, 1]) curls.forEach(([a, b], i) => { const u = x(2) + (a - x(2)) * q, v = 152 + (b - 152) * q; if (q < 1 && i % 2) return; oval(g, K, u, v, 4.4, 4.4); oval(g, '#8c84b8', u, v, 3.5, 3.5); oval(g, L, u - 1, v - 1, 1.8, 1.6); rect(g, D, u, v, 2, 2); });
    }); });
    for (const a of [-8, 13]) layer(c, g => { poly(g, B, [[x(a - 3), 146], [x(a + (a < 0 ? -3 : 3)), 137], [x(a + 3), 145]]); onto(g, () => rect(g, D, x(a) - 1, 142, 2, 3)); });          // ears
    layer(c, g => {                        // a broad face: heavy brows, wide flat nose, jaws open in a roar
      blob(g, '#a49ccc', [[x(-8), 148], [x(-2), 144], [x(8), 144], [x(13), 148], [x(15), 157], [x(12), 165], [x(3), 168], [x(-7), 165], [x(-10), 157]]);
      onto(g, () => {
        for (const a of [-4, 9]) { oval(g, '#f0ecff', x(a), 151, 3, 2.4); oval(g, K, x(a + 0.5), 151, 1.3, 1.5); }
        stroke(g, D, [[x(-9), 146], [x(-1), 150]], 3); stroke(g, D, [[x(14), 146], [x(6), 150]], 3); stroke(g, L, [[x(-9), 145], [x(-2), 148]], 1); stroke(g, L, [[x(14), 145], [x(7), 148]], 1);
        rect(g, L, x(2.5) - 2, 148, 4, 6); blob(g, '#cfc8ec', [[x(-7), 156], [x(-2), 153], [x(7), 153], [x(12), 156], [x(9), 159], [x(2.5), 158], [x(-4), 159]]); poly(g, K, [[x(-1), 152], [x(6), 152], [x(4), 156], [x(1), 156]]);
        poly(g, K, [[x(-6), 159], [x(2.5), 158], [x(11), 159], [x(9), 166], [x(-4), 166]]); for (const a of [-4, 9]) poly(g, '#ffffff', [[x(a - 1.5), 159], [x(a + 1.5), 159], [x(a), 164]]); rect(g, '#c07c9c', x(2.5) - 3, 163, 6, 3); for (const a of [-1, 2, 5]) rect(g, '#ffffff', x(a), 159, 2, 1);
      });
    });
  }
}

function farewell(A) {
  let now = 0;
  A.image(A.bake('c4_nightpal', W, H, nightPalace));
  const shut = () => now < 1300 ? ease((now + 900) / 900) : 1 - ease((now - 1300) / 1300);
  A.live((c, f) => {
    for (let y = 139; y < 188; y++) rect(c, mix('#54408c', '#141448', (y - 139) / 48), 0, y, 480, 1);
    for (let i = 0; i < 90; i++) { const y = 140 + (i * 7) % 46; rect(c, i % 3 ? '#7c70b8' : '#101038', (i * 67 + Math.sin(f / 8 + i) * 4) % 490, y, 4 + (i * 5) % 11, 1); }
    for (const x of [60, 206, 240, 274, 360, 420]) for (let i = 0; i < 12; i++) rect(c, '#ffb860', x + Math.sin(f / 3 + i * 1.3) * 3 - 3, 140 + i * 2.6, 7 - i * 0.3, 1);
    for (let i = 0; i < 10; i++) rect(c, '#fff4e0', 424 + Math.sin(f / 4 + i) * 4 - 5, 141 + i * 4, 10, 1);
    for (let i = 0; i < 9; i++) if ((f + i * 7) % 24 < 3) { const x = (i * 83) % 470, y = 10 + (i * 29) % 70; rect(c, '#ffffff', x - 1, y, 3, 1); rect(c, '#ffffff', x, y - 1, 1, 3); }
    for (let i = 0; i < 8; i++) { const x = 168 + i * 20.6, y = 119; c.globalAlpha = 0.3; oval(c, '#ff8040', x, y + 2, 5, 5); c.globalAlpha = 1; oval(c, '#e84838', x, y + 2, 2.4, 2.6); rect(c, '#ffd880', x - 1, y + 1, 2, 2); }
    const o = shut();
    if (o > 0.03) { c.globalAlpha = 0.4 * o; oval(c, '#b080ff', 240, 162, 110 * o, 16 * o); c.globalAlpha = 1; riftTear(c, f, 240, 84, o * 0.82); }
    const p = (now - 2400) / 700; if (p > 0 && p < 1) { c.globalAlpha = 1 - p; for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283, R = 12 + p * 90; stroke(c, i % 2 ? '#fffaff' : '#c898ff', [[240 + Math.cos(a) * R, 84 + Math.sin(a) * R * 0.7], [240 + Math.cos(a) * R * 1.25, 84 + Math.sin(a) * R * 0.88]], 2, 1); } oval(c, '#ffffff', 240, 84, 14 * (1 - p), 14 * (1 - p)); c.globalAlpha = 1; }
    if (now > 2600) for (let i = 0; i < 15; i++) {         // the city sends up its lanterns
      const q = ((now - 2600) / 1000 - i * 0.35) / 11, s = 1 + (i % 3) * 0.5; if (q < 0 || q > 1) continue; const x = 60 + (i * 67) % 370 + Math.sin(f / 10 + i) * 5 + q * 20, y = 128 - q * 140;
      c.globalAlpha = 0.28; oval(c, '#ffb050', x, y, 7 * s, 7 * s); c.globalAlpha = 1; blob(c, INK, [[x - 3.4 * s, y - 3 * s], [x, y - 5 * s], [x + 3.4 * s, y - 3 * s], [x + 2.6 * s, y + 4 * s], [x - 2.6 * s, y + 4 * s]]); blob(c, '#ff9848', [[x - 2.6 * s, y - 2.6 * s], [x, y - 4 * s], [x + 2.6 * s, y - 2.6 * s], [x + 2 * s, y + 3 * s], [x - 2 * s, y + 3 * s]]); rect(c, '#fff0b0', x - s, y, 2 * s, 2 * s);
    }
  });
  A.image(A.bake('c4_quay', W, H, quay));
  const four = party(A, { light: '#e0d0ff', ground: 214 });
  return { tick(t) { now = t; four.tick(t); zoomTo(A, 1 + 0.07 * ease(t / 6000), 240, 90); } };
}

export default { yuan, kamikaze, dadu, grief, ming, farewell };

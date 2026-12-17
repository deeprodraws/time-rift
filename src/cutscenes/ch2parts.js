// Things in the chapter 2 cutscenes: dhows, steppe horses and their riders, felt
// tents, goods, stone and domes. Each is shaded and outlined as one piece, painted
// once and stamped after that. Original art in code. See ch2people.js for people.

import { W, H } from '../config.js';
import { rect, poly, oval, blob, curve, stroke, onto, rnd, mix } from '../core/anime.js';
import { INK } from './kit.js';
import { layer } from './ch2cityfolk.js';
import { tiny } from './ch1people.js';

// A school laptop cannot repaint every strap twelve times a second: paint once, then stamp.
const stamps = new Map();
export function stamp(c, key, w, h, x, y, ox, oy, paint) {
  let k = stamps.get(key);
  if (!k) {
    k = document.createElement('canvas'); k.width = Math.ceil(w); k.height = Math.ceil(h);
    paint(k.getContext('2d', { willReadFrequently: true })); stamps.set(key, k);
  }
  c.drawImage(k, Math.round(x - ox), Math.round(y - oy));
}

export const DAY = { sail: '#f8e8c4', shade: '#d8bc90', lit: '#fffaf0', wood: '#a86c40' };
export const EVE = { sail: '#f0bc94', shade: '#c07c7c', lit: '#ffdcb0', wood: '#8c5040' };
export const NIGHT = { sail: '#d8b4b0', shade: '#94708c', lit: '#f4d8c8', wood: '#7c4848' };

// ================================================================ dhows

// A dhow sailing right, its waterline at (x, y): a raked bow, a high stern, planks
// sewn together with cord, one great lateen sail, its crew and its cargo.
export function dhow(c, x, y, s, f, seed = 0, pal = DAY) {
  const bob = Math.sin(f / 6 + seed) * 2 * s, frame = Math.floor((f + seed * 3) / 4) % 6, ox = Math.round(72 * s + 6), oy = Math.round(116 * s + 6);
  c.globalAlpha = 0.4; oval(c, '#0c2444', x, y + 7 * s, 56 * s, 5 * s); c.globalAlpha = 1;
  stamp(c, `dhow ${s} ${pal.sail} ${frame} ${seed % 3}`, 150 * s + 12, 130 * s + 12, x, y + bob, ox, oy, k => paintDhow(k, ox, oy, s, frame / 6 * Math.PI * 2, pal, seed % 3));
  for (let i = 0; i < 8; i++) rect(c, i % 2 ? '#f4fffc' : '#a8d0e0', x + (-58 - i * 8 - (f + i * 3) % 7) * s, y + (6 + (i + f) % 3) * s + bob * 0.5, Math.max(1, (8 - i) * s), 1);
}

function paintDhow(c, x, y, s, ph, pal, kind) {
  const P = pts => pts.map(([a, b]) => [x + a * s, y + b * s]), sheet = (paint, line) => layer(c, paint, line, c.canvas.width, c.canvas.height);
  const puff = 6 + Math.sin(ph) * 2, big = s > 0.6, w = n => Math.max(1, n * s);
  const cloths = [['#c8403c', '#f4d060'], ['#2c8c84', '#f8f0dc'], ['#d88c30', '#7c2c4c']][kind];
  sheet(g => stroke(g, '#8a5430', P([[2, -8], [8, -74]]), w(3)));
  // the pennant at the masthead
  sheet(g => poly(g, cloths[0], P([[8, -74], [22, -78 + Math.sin(ph) * 2], [32, -73 + Math.sin(ph + 1) * 3], [20, -71], [8, -68]])));
  sheet(g => {                                              // the sail, cut from long cloths sewn side by side
    const edge = curve([[52, -30], [10, -68], [-30, -101], [-35 + puff, -62], [-31 + puff, -28], [10, -25 + puff * 0.4]], true, 6);
    poly(g, pal.sail, P(edge));
    onto(g, () => {
      poly(g, pal.shade, P(curve([[-32, -104], [-40 + puff, -60], [-34 + puff, -22], [-4, -20], [-12, -50], [-24, -84]], true)));
      poly(g, mix(pal.sail, pal.shade, 0.5), P(curve([[-24, -88], [-12, -50], [-4, -20], [6, -20], [-2, -50]], true)));
      poly(g, pal.lit, P([[50, -33], [16, -62], [10, -56], [34, -30]]));
      for (let k = 1; k < 8; k++) { const q = k / 8; stroke(g, mix(pal.shade, '#6c3c48', 0.2), P([[52 - 82 * q, -30 - 71 * q], [34 - 60 * q + puff * 0.5, -22 - 3 * q]]), 1); }
      if (big) {                                            // a mended patch and the short reef cords
        poly(g, mix(pal.sail, '#c88850', 0.5), P([[-12, -52], [-2, -48], [-3, -38], [-13, -42]]));
        for (let i = 0; i < 9; i++) rect(g, '#7c4c3c', x + (-26 + i * 8) * s, y + (-40 + i * 1.6) * s, 1, 3 * s);
        stroke(g, cloths[0], P([[-38, -30 + puff * 0.3], [10, -27 + puff * 0.4], [50, -30]]), w(2));
      }
    });
  });
  sheet(g => { stroke(g, '#8a5430', P([[60, -25], [-34, -106]]), w(3), w(2)); if (big) onto(g, () => { stroke(g, '#c08850', P([[60, -27], [-34, -108]]), 1); for (let i = 0; i < 7; i++) rect(g, '#e8d0a0', x + (46 - i * 12) * s, y + (-38 - i * 10.4) * s, 2, w(3)); }); });
  for (const q of [[[8, -70], [50, -14]], [[8, -70], [-46, -22]], [[-30 + puff, -28], [-44, -18]]]) stroke(c, '#3a2418', P(q), 1);
  // the crew and what they carry
  if (s > 0.35) {
    const h = 25 * s + (big ? 2 : 1), crew = [[-42, -15, { top: cloths[0], hat: '#f4ecd8', robe: true, hand: [-0.28, 0.42] }], [-18, -8, { top: '#f1ece0', hat: cloths[0], legs: '#8c5c44', hand: [0.26 + Math.sin(ph) * 0.06, 0.62] }], [24, -8, { top: '#c87c3c', hat: '#e8dcc0', robe: true, hand: [0.2, 0.5 + Math.sin(ph) * 0.06] }], [46, -12, { top: '#3f6fa8', hat: '#d84c3c', legs: '#e8dcc8', hand: [0.26, 0.74] }]];
    for (const [a, b, o] of crew) { const [px, py] = P([[a, b]])[0]; tiny(c, px, py + 4 * s, h, 0, { skin: '#9c6440', look: 1, ...o }); }
    sheet(g => {
      for (const [a, col] of [[-4, '#b86c40'], [4, '#d08850']]) { const [px, py] = P([[a, -6]])[0]; oval(g, col, px, py - 6 * s, w(4.6), w(7)); rect(g, mix(col, '#fff0d0', 0.4), px - 2 * s, py - 10 * s, 1, w(5)); rect(g, mix(col, INK, 0.3), px - 2 * s, py - 14 * s, w(4), w(2)); }
      const [bx, by] = P([[34, -8]])[0]; rect(g, cloths[0], bx - 6 * s, by - 8 * s, w(11), w(9)); rect(g, cloths[1], bx - 2 * s, by - 8 * s, w(2), w(9));
    });
  }
  // the hull
  sheet(g => poly(g, '#6c3c24', P([[-48, -10], [-58, -7], [-56, 8], [-46, 6]])));            // the rudder
  sheet(g => {
    const hull = curve([[-57, -29], [-46, -20], [-20, -10], [20, -10], [44, -15], [69, -27], [52, -5], [34, 6], [-28, 7], [-48, -5]], true, 5);
    poly(g, pal.wood, P(hull));
    onto(g, () => {
      poly(g, mix(pal.wood, '#3c1c28', 0.55), P([[-64, -4], [-30, 1], [34, 0], [74, -12], [60, 14], [-60, 14]]));
      poly(g, mix(pal.wood, '#fff0c8', 0.25), P([[-60, -34], [-46, -22], [-20, -11], [20, -11], [46, -17], [72, -30], [60, -14], [22, -5], [-22, -5], [-50, -15]]));
      for (const d of [-11, -6, -1, 4]) stroke(g, mix(pal.wood, '#3c1c28', 0.5), P(curve([[-58, d - 14], [-40, d - 6], [-20, d + 1], [24, d + 1], [48, d - 5], [70, d - 16]])), 1);
      if (big) for (let a = -44; a < 54; a += 6) for (const d of [-8, -3, 2]) rect(g, '#f0d098', x + (a + d) * s, y + (d - Math.max(0, (Math.abs(a - 2) - 22) * 0.28)) * s, 1, w(2));
      if (big) for (let i = 0; i < 6; i++) { const [px, py] = P([[-50 + i * 2.2, -21 + i * 2.4]])[0]; rect(g, i % 2 ? '#f4d060' : '#2c8c84', px, py, w(2), w(3)); }
    });
    stroke(g, '#e8b860', P(curve([[-57, -29], [-46, -20], [-20, -10], [20, -10], [44, -15], [69, -27]])), w(2.4));
  });
  if (s > 0.35) stroke(c, '#5c3420', P([[-52, -24], [-40, -21]]), w(2));                     // the tiller
  stroke(c, '#eafcf8', P(curve([[-60, 6], [-36, 3], [-10, 10], [20, 5], [42, 8], [64, 0]])), w(3), 1);
  stroke(c, '#8cc4dc', P(curve([[-54, 10], [-20, 13], [24, 10], [54, 5]])), 1);
}

// ================================================================ the steppe horse

// Short, deep in the chest, thick in the neck, hard to tire. Painted facing right with
// the hooves at (x, y), 64 * s high at the withers. ph: null stands, else the gallop.
// saddle: the point a rider's seat rests on, as [across, up] from (x, y).
export const SADDLE = [-1, 66];
export function horseBob(ph) { return ph == null ? 0 : Math.sin(ph) * 2.4; }
export function paintHorse(c, x, y, s, ph, o = {}) {
  const run = ph != null, bob = horseBob(ph), P = pts => pts.map(([a, b]) => [x + a * s, y - b * s]), w = n => Math.max(1, n * s);
  const coat = o.coat ?? '#8a5030', low = mix(coat, '#24122c', 0.42), lit = mix(coat, '#ffe0b0', 0.3), mane = o.mane ?? '#2c1c1c', far = mix(coat, '#24122c', 0.5), big = s > 0.7;
  const CW = c.canvas.width, CH = c.canvas.height, sheet = (paint, line) => layer(c, paint, line, CW, CH), U = b => b + bob;
  const leg = (g, hind, q, col) => {                        // upper leg, knee or hock, cannon bone, hoof
    const hx = hind ? -22 : 21, hy = U(hind ? 48 : 46), sw = run ? Math.cos(q) * (hind ? 20 : 22) : q, up = run ? Math.max(0, -Math.sin(q)) * 17 : 0;
    const foot = [hx + (hind ? -4 : 2) + sw, 5 + up], mid = hind ? [hx - 8 + sw * 0.42, 23 + up * 0.55 + bob * 0.5] : [hx + 2 + sw * 0.5 + up * 0.35, 25 + up * 0.8 + bob * 0.5];
    if (hind) stroke(g, col, P([[hx, hy], [hx + 3 + sw * 0.2, hy - 11], mid]), w(17), w(7)); else stroke(g, col, P([[hx - 2, hy], mid]), w(12), w(7));
    stroke(g, col, P([mid, foot]), w(5.5), w(4.5));
    const [fx, fy] = foot, t = run ? Math.max(-3, Math.min(3, sw * 0.12)) : 0;
    poly(g, '#2c1c24', P([[fx - 3, fy + 1], [fx + 3, fy + 1], [fx + 5, fy - 5 + t * 0.4], [fx - 4, fy - 5 - t * 0.4]]));
    return [mid, foot];
  };
  const tip = run ? [[-32, U(56)], [-44, U(56)], [-57, U(48) + Math.sin(ph) * 3], [-68, U(42) + Math.sin(ph + 1) * 4]] : [[-31, 56], [-37, 46], [-38, 28], [-35 + (o.sway ?? 0), 13]];
  sheet(g => {                                              // the tail
    stroke(g, mane, P(curve(tip)), w(6), w(run ? 5 : 9)); stroke(g, mane, P(curve(tip.map(([a, b], i) => [a, b - i * (run ? 2.2 : 0)]))), w(5), w(3));
    if (big) onto(g, () => { for (let i = 0; i < 3; i++) stroke(g, mix(mane, '#d8a888', 0.35), P(curve(tip.map(([a, b], j) => [a + (i - 1) * 1.6, b - i * j * 0.8]))), 1); });
  });
  sheet(g => { leg(g, true, run ? ph + 0.9 : 7, far); leg(g, false, run ? ph + 3.7 : 6, far); });
  sheet(g => {
    poly(g, coat, P(curve([[-33, U(52)], [-28, U(62)], [-19, U(65)], [-6, U(60)], [6, U(60)], [15, U(65)], [26, U(58)], [31, U(48)], [26, U(38)], [12, U(33)], [-6, U(32)], [-18, U(37)], [-31, U(42)]], true, 6)));
    poly(g, coat, P(curve([[8, U(62)], [18, U(76)], [28, U(89)], [36, U(90)], [39, U(78)], [34, U(62)], [30, U(44)], [18, U(44)]], true, 6)));        // neck
    poly(g, coat, P([[33, U(90)], [34, U(101)], [39, U(92)]]));                                                                                    // ear
    poly(g, coat, P(curve([[27, U(86)], [33, U(94)], [41, U(91)], [49, U(82)], [58, U(72)], [59, U(66)], [53, U(63)], [45, U(68)], [36, U(72)]], true, 6)));   // a long plain head
    const a = leg(g, true, run ? ph : -2, coat), b = leg(g, false, run ? ph + 2.8 : -1, coat);
    onto(g, () => {
      poly(g, low, P(curve([[-36, U(42)], [-16, U(42)], [0, U(38)], [18, U(40)], [34, U(48)], [34, U(28)], [-36, U(28)]], true)));
      stroke(g, low, P([[38, U(74)], [34, U(60)], [32, U(48)]]), w(4));
      stroke(g, lit, P(curve([[-30, U(60)], [-19, U(63)], [-8, U(58)]])), w(3), 1); stroke(g, lit, P([[30, U(84)], [24, U(72)], [20, U(64)]]), w(3), 1);
      oval(g, mix(coat, lit, 0.6), x - 24 * s, y - U(54) * s, w(7), w(5)); oval(g, mix(coat, lit, 0.5), x + 23 * s, y - U(54) * s, w(5), w(6));
      poly(g, mix(coat, '#201018', 0.55), P([[50, U(78)], [60, U(76)], [62, U(62)], [48, U(62)], [48, U(68)]]));                                    // a dark muzzle
      stroke(g, lit, P([[38, U(90)], [50, U(78)]]), w(2), 1);
      for (const [m, t] of [a, b]) { stroke(g, mix(coat, '#201018', 0.5), P([m, t]), w(4.5)); stroke(g, lit, P([[m[0] + 1.4, m[1] + 12], [m[0] + 1.4, m[1] + 1]]), 1); }
      // where the near legs join the body
      stroke(g, low, P(curve([[-15, U(52)], [-12, U(44)], [-16, U(36)]])), 1); stroke(g, low, P(curve([[14, U(52)], [15, U(44)], [14, U(36)]])), 1); stroke(g, low, P(curve([[28, U(56)], [30, U(48)], [27, U(40)]])), 1);
      if (big) { stroke(g, low, P(curve([[38, U(74)], [36, U(80)], [38, U(86)]])), 1); stroke(g, '#2c1420', P([[50, U(66.5)], [57, U(67)]]), 1); rect(g, '#140810', x + 55 * s, y - U(72) * s, 2, 2); }
    });
    rect(g, '#1c0c14', x + 41 * s - 1, y - U(85) * s - 1, w(4), w(3)); if (big) { rect(g, '#ffffff', x + 42 * s, y - U(85.5) * s, 1, 1); stroke(g, low, P([[38, U(88)], [44, U(87)]]), 1); }
  });
  const toss = run ? Math.sin(ph + 1) * 3 : 0;
  sheet(g => {                                              // the mane, thick and short, blown back when it runs
    poly(g, mane, P(curve([[37, U(95)], [28, U(95)], [18, U(84)], [9, U(70)], [5, U(64) + toss], [run ? -2 : 9, U(60) + toss], [17, U(64)], [23, U(74)], [30, U(86)]], true, 6)));
    poly(g, mane, P([[34, U(95)], [42, U(88)], [39, U(94)]]));
    if (big) onto(g, () => { for (let i = 0; i < 6; i++) stroke(g, mix(mane, '#d8a888', 0.35), P([[30 - i * 4, U(93 - i * 5.6)], [23 - i * 4, U(86 - i * 5.6) + toss * 0.5]]), 1); });
  });
  if (o.tack === false) return;
  const cloth = o.cloth ?? '#b8343c', gold = '#f0c050';
  sheet(g => {                                              // saddle cloth, girth and a high wooden saddle
    stroke(g, '#6c3c28', P([[0, U(58)], [2, U(33)]]), w(3));
    poly(g, cloth, P([[-15, U(62)], [13, U(63)], [15, U(44)], [-14, U(42)]]));
    onto(g, () => { poly(g, mix(cloth, INK, 0.3), P([[-18, U(48)], [18, U(50)], [18, U(38)], [-18, U(38)]])); stroke(g, gold, P([[-12, U(60)], [-12, U(45)], [12.5, U(47)], [11, U(60)]]), w(1.6)); if (big) oval(g, gold, x, y - U(51) * s, 3, 3); });
    poly(g, '#8c5430', P(curve([[-13, U(62)], [-15, U(71)], [-8, U(67)], [4, U(66)], [10, U(74)], [13, U(64)]], true, 5)));
    onto(g, () => stroke(g, '#d09050', P([[-13, U(69)], [-8, U(66)], [4, U(65)], [10, U(72)]]), 1));
  });
  const strap = '#7c3424';
  stroke(c, strap, P([[13, U(58)], [24, U(54)], [31, U(50)]]), w(2)); stroke(c, strap, P([[-14, U(58)], [-24, U(55)], [-33, U(50)]]), w(2));
  for (const [a, b] of [[-28, 52], [28, 51]]) { stroke(c, '#d83c40', P([[a, U(b)], [a - (run ? 3 : 0), U(b - 7)]]), w(2.4)); }
  stroke(c, strap, P([[36, U(92)], [43, U(78)], [46, U(68)]]), w(1.8)); stroke(c, strap, P([[46, U(81)], [53, U(64)]]), w(1.8)); stroke(c, gold, P([[46, U(70)], [47, U(69)]]), w(2.4));
}

// A far away rider, horse and man in one stamp. o: coat, deel, hat, lance.
export function rider(c, x, y, s, dir, ph, o = {}) {
  const step = ph == null ? null : ((Math.floor(ph / Math.PI * 4) % 8) + 8) % 8, w = Math.ceil(150 * s) + 12, h = Math.ceil(150 * s) + 14, gx = Math.round(w * 0.47), gy = h - 6;
  stamp(c, `rider ${s} ${dir} ${step} ${o.coat} ${o.deel} ${o.lance}`, w, h, x, y, dir > 0 ? gx : w - gx, gy, g => {
    if (dir < 0) { g.translate(w, 0); g.scale(-1, 1); }
    const q = step == null ? null : step / 4 * Math.PI, k = document.createElement('canvas'); k.width = w; k.height = h;
    const c2 = k.getContext('2d', { willReadFrequently: true }), deel = o.deel ?? '#3c5c8c', P = pts => pts.map(([a, b]) => [gx + a * s, gy - (b + horseBob(q)) * s]);
    if (o.lance) { stroke(c2, INK, P([[10, 60], [24, 138]]), 3); stroke(c2, '#a87848', P([[10, 60], [24, 138]]), 1); poly(c2, '#e0e4f0', P([[21, 136], [27, 148], [28, 136]])); poly(c2, '#d8383c', P([[23, 132], [5, 130], [22, 122]])); }
    paintHorse(c2, gx, gy, s, q, o);
    const [sx, sy] = P([[-2, 63]])[0];
    tiny(c2, sx, sy, 66 * s, 0, { look: 1, pose: 'sit', top: deel, skin: '#c8905c', legs: mix(deel, INK, 0.3), hat: o.hat ?? '#b04438', sash: '#e8b040', hand: [0.34, 0.46] });
    stroke(c2, INK, P([[0, 66], [11, 54], [7, 40]]), Math.max(3, 9 * s)); stroke(c2, mix(deel, INK, 0.2), P([[0, 66], [11, 54], [7, 42]]), Math.max(1, 7 * s)); stroke(c2, '#3c2420', P([[6, 40], [13, 38]]), Math.max(1, 5 * s));
    stroke(c2, '#5c2c20', P([[23, 92], [47, 68]]), 1);
    g.drawImage(k, 0, 0);
  });
}

// ================================================================ the camp

// A felt tent: lattice wall, felt roof held with ropes, a smoke ring, a painted door.
export function ger(c, x, y, s) {
  const P = pts => pts.map(([a, b]) => [x + a * s, y - b * s]), w = n => Math.max(1, n * s);
  layer(c, g => {
    poly(g, '#ece0cc', P([[-35, 0], [-35, 21], [35, 21], [35, 0]]));
    onto(g, () => {
      for (let a = -33; a < 35; a += 6) stroke(g, a < 8 ? '#d4c4ac' : '#b4a498', P([[a, 21], [a + 1, 0]]), 1);
      poly(g, '#c4b0a4', P([[14, 22], [36, 22], [36, 0], [20, 0]])); poly(g, '#a08c90', P([[27, 22], [36, 22], [36, 0], [30, 0]]));
      for (const d of [6, 13]) { stroke(g, '#7c5840', P([[-36, d], [36, d]]), w(1.6)); }
      for (let a = -34; a < 36; a += 8) { poly(g, '#b8443c', P([[a, 19], [a + 4, 16], [a, 13], [a - 4, 16]])); rect(g, '#f0c860', x + a * s, y - 16 * s, 1, 1); }
    });
  });
  layer(c, g => {
    poly(g, '#f8eedc', P(curve([[-39, 20], [-24, 34], [-8, 43], [8, 43], [24, 34], [39, 20]], false, 5)));
    onto(g, () => {
      poly(g, '#d4c4b4', P([[8, 44], [40, 22], [40, 18], [16, 18]])); poly(g, '#b4a09c', P([[20, 38], [42, 22], [40, 18], [28, 18]]));
      for (const a of [-30, -16, 0, 16, 30]) stroke(g, '#8c6448', P([[a * 0.2, 43], [a * 1.2, 19]]), 1);
      stroke(g, '#b8443c', P([[-38, 22], [38, 22]]), w(2)); stroke(g, '#ffffff', P([[-30, 27], [-18, 37], [-8, 42]]), 1);
    });
    poly(g, '#7c4c34', P([[-8, 42], [-7, 47], [7, 47], [8, 42]]));
  });
  layer(c, g => {
    poly(g, '#8c3c2c', P([[-12, 0], [-12, 20], [8, 20], [8, 0]])); poly(g, '#d86c34', P([[-9, 0], [-9, 18], [5, 18], [5, 0]]));
    onto(g, () => { stroke(g, '#7c2c24', P([[-2, 18], [-2, 0]]), 1); for (const a of [-6, 1]) { rect(g, '#f4c850', x + (a - 1) * s, y - 14 * s, w(3), w(4)); rect(g, '#f4c850', x + (a - 1) * s, y - 6 * s, w(3), w(3)); } });
  });
}

export function sheep(c, x, y, s, f, i, dir) {
  const graze = Math.sin(f / 9 + i * 2) > 0.2 ? 1 : 0, black = i % 4 === 2;
  stamp(c, `sheep ${s} ${dir} ${graze} ${black}`, 44 * s + 6, 34 * s + 6, x, y, 22 * s + 3, 30 * s + 3, k => layer(k, g => {
    const X = a => 22 * s + 3 + dir * a * s, Y = b => 30 * s + 3 - b * s, wool = black ? '#5c4848' : '#f4ecdc';
    for (const a of [-6, -2, 5, 8]) stroke(g, '#3c2c30', [[X(a), Y(7)], [X(a), Y(0)]], Math.max(1, 2 * s));
    for (const [a, b, q] of [[-7, 12, 5], [0, 13, 7], [7, 12, 5.5], [-3, 9, 6], [4, 9, 6]]) oval(g, wool, X(a), Y(b), q * s + 0.5, q * s * 0.85);
    onto(g, () => { poly(g, mix(wool, '#6c5070', 0.35), [[X(-14), Y(9)], [X(14), Y(9)], [X(14), Y(4)], [X(-14), Y(4)]]); for (let k2 = 0; k2 < 6; k2++) rect(g, mix(wool, '#6c5070', 0.25), X(-8 + k2 * 3), Y(15 - k2 % 3 * 2), 2, 1); });
    const hy = graze ? 5 : 15; stroke(g, '#3c2c30', [[X(9), Y(12)], [X(13), Y(hy)]], Math.max(1, 4 * s)); oval(g, '#3c2c30', X(14), Y(hy), 4 * s, 3 * s); rect(g, '#e8d8c8', X(14.5), Y(hy + 1), 1, 1);
    stroke(g, '#3c2c30', [[X(11), Y(hy + 2)], [X(8), Y(hy + 1)]], 1);
  }, INK, k.canvas.width, k.canvas.height));
}

// The horse-tail standard: a gilded head, a ring, and nine long tails blown sideways.
export function tug(c, f, x, y, h, col = '#f4f0e8', s = 1) {
  const fr = Math.floor(f / 2) % 8;
  stamp(c, `tug ${h} ${col} ${s} ${fr}`, 70 * s + 10, h + 24 * s, x, y, 20 * s, h + 18 * s, k => layer(k, g => {
    const X = 20 * s, Y = 18 * s, ph = fr / 8 * Math.PI * 2;
    stroke(g, '#8a5a34', [[X, h + Y], [X, Y]], 3 * s, 3 * s); onto(g, () => stroke(g, '#c08c58', [[X - s, h + Y], [X - s, Y]], 1));
    for (let i = -6; i <= 6; i++) stroke(g, i % 3 === 0 ? mix(col, '#604868', 0.45) : i % 2 ? col : mix(col, '#806880', 0.22), curve([[X + i * s, Y + 2], [X + (i * 1.5 + 5 + Math.sin(ph + i * 0.4) * 2) * s, Y + 14 * s], [X + (i * 1.5 + 14 + Math.sin(ph + i * 0.4 + 1) * 4) * s, Y + 27 * s], [X + (i * 1.3 + 23 + Math.sin(ph + i * 0.4 + 2) * 5) * s, Y + 37 * s]]), 2 * s, 1);
    rect(g, '#d8a030', X - 8 * s, Y - 1, 17 * s, 4 * s); rect(g, '#ffe890', X - 8 * s, Y - 1, 17 * s, 1);
    poly(g, '#e8b840', [[X - 5 * s, Y - s], [X, Y - 15 * s], [X + 5 * s, Y - s]]); poly(g, '#fff0a8', [[X - 4 * s, Y - s], [X, Y - 14 * s], [X - s, Y - s]]);
  }, INK, k.canvas.width, k.canvas.height));
}

// ================================================================ goods, each one shaded and outlined

export function sack(c, x, y, spice, s = 1) {
  layer(c, g => {
    poly(g, '#cca468', curve([[x - 16 * s, y], [x - 17 * s, y - 12 * s], [x - 11 * s, y - 22 * s], [x + 11 * s, y - 22 * s], [x + 17 * s, y - 12 * s], [x + 16 * s, y]], false, 5));
    onto(g, () => { poly(g, '#946c48', [[x + 4 * s, y - 24 * s], [x + 20 * s, y - 24 * s], [x + 20 * s, y], [x + 9 * s, y]]); for (let i = 0; i < 9; i++) rect(g, i % 2 ? '#e8c890' : '#a87c50', x + (-14 + (i * 13) % 26) * s, y - (3 + (i * 7) % 14) * s, 3, 1); stroke(g, '#946c48', [[x - 7 * s, y - 16 * s], [x - 9 * s, y - 4 * s]], 2, 1); stroke(g, '#f0d8a8', [[x - 13 * s, y - 14 * s], [x - 12 * s, y - 6 * s]], 2, 1); });
    oval(g, '#e0bc84', x, y - 22 * s, 13 * s, 5 * s); oval(g, spice, x, y - 24 * s, 10 * s, 5 * s);
    for (let i = 0; i < 12; i++) rect(g, i % 2 ? mix(spice, '#fff0c0', 0.4) : mix(spice, INK, 0.35), x + (-8 + (i * 7) % 16) * s, y - (21 + (i * 5) % 7) * s, 1, 1);
  });
}
export function jar(c, x, y, s, col, band) {
  layer(c, g => {
    poly(g, col, curve([[x - 7 * s, y], [x - 14 * s, y - 15 * s], [x - 10 * s, y - 28 * s], [x - 4 * s, y - 31 * s], [x - 6 * s, y - 37 * s], [x + 6 * s, y - 37 * s], [x + 4 * s, y - 31 * s], [x + 10 * s, y - 28 * s], [x + 14 * s, y - 15 * s], [x + 7 * s, y]], true, 5));
    onto(g, () => {
      poly(g, mix(col, '#2a1440', 0.38), [[x + 3 * s, y - 40 * s], [x + 18 * s, y - 40 * s], [x + 18 * s, y], [x + 1 * s, y], [x + 7 * s, y - 14 * s]]);
      stroke(g, mix(col, '#fff4e0', 0.55), curve([[x - 8 * s, y - 25 * s], [x - 10 * s, y - 15 * s], [x - 7 * s, y - 6 * s]]), Math.max(1, 3 * s), 1);
      const b = band ?? mix(col, '#2a1440', 0.45); stroke(g, b, curve([[x - 14 * s, y - 20 * s], [x, y - 17 * s], [x + 14 * s, y - 20 * s]]), Math.max(1, 2 * s));
      for (let i = -2; i < 3; i++) { const px = x + i * 5 * s; stroke(g, b, [[px - 2 * s, y - 13 * s], [px, y - 10 * s], [px + 2 * s, y - 13 * s]], 1); }
      rect(g, mix(col, '#fff4e0', 0.5), x - 6 * s, y - 37 * s, 10 * s, 1); rect(g, mix(col, INK, 0.5), x - 4 * s, y - 35 * s, 8 * s, 1);
    });
  });
}
export function bale(c, x, y, col, band = '#f0d8a0', w = 18, h = 17) {
  layer(c, g => {
    poly(g, col, [[x - w, y], [x - w - 1, y - h + 3], [x - w + 4, y - h], [x + w - 4, y - h], [x + w + 1, y - h + 3], [x + w, y]]);
    onto(g, () => {
      rect(g, mix(col, '#fff0d0', 0.3), x - w, y - h, w * 2, 4); rect(g, mix(col, '#2a1440', 0.35), x - w, y - 4, w * 2, 4); rect(g, mix(col, '#2a1440', 0.3), x + w - 5, y - h, 7, h);
      for (let i = -w + 5; i < w - 2; i += 7) poly(g, mix(col, band, 0.6), [[x + i, y - h + 6], [x + i + 2, y - h + 8], [x + i, y - h + 10], [x + i - 2, y - h + 8]]);
      for (const d of [-w * 0.5, w * 0.5]) { rect(g, '#8c6038', x + d - 1, y - h, 3, h); rect(g, '#e0bc80', x + d - 1, y - h, 1, h); }
    });
  });
}

// ================================================================ stone and domes

export function arch(c, x, y, w, h, on = true, pal = {}) {
  const top = (col, x0, y0, w0, h0) => { const r = w0 / 2; for (let i = 0; i < h0; i++) { const half = i < r ? Math.sqrt(r * r - (r - i - 0.5) ** 2) * (i < r * 0.3 ? 0.8 : 1) : r; rect(c, col, x0 + r - half, y0 + i, Math.max(1, half * 2), 1); } };
  top(pal.rim ?? '#e0a078', x - 1, y - 1, w + 2, h + 1); top(on ? pal.on ?? '#ff9c40' : pal.off ?? '#2c1434', x, y, w, h);
  if (on) top(pal.hot ?? '#ffd880', x, y + 1, w, Math.ceil(h * 0.4));
  if (w >= 5) rect(c, pal.bar ?? '#6c3440', x + (w >> 1), y, 1, h);
}

// Courses of baked brick, with a patterned band now and then.
export function brick(c, x, y, w, h, col, seed, dark = '#241030', light = '#ffc890') {
  const r = rnd(seed); rect(c, col, x, y, w, h);
  for (let j = 0, yy = y; yy < y + h; yy += 3, j++) {
    const hh = Math.min(3, y + h - yy);
    for (let i = -(j % 2) * 3; i < w; i += 6) { const k = r(), a = Math.max(0, i), n = Math.min(w, i + 6) - a; if (n <= 0) continue; rect(c, k > 0.75 ? mix(col, light, 0.2) : k < 0.3 ? mix(col, dark, 0.2) : col, x + a, yy, n, hh); rect(c, mix(col, dark, 0.35), x + a + n - 1, yy, 1, hh); }
    rect(c, mix(col, dark, 0.28), x, yy + hh - 1, w, 1);
    if (j % 8 === 5) for (let i = 0; i < w; i += 4) { rect(c, mix(col, light, 0.35), x + i, yy, 2, 1); rect(c, mix(col, light, 0.35), x + i + 2, yy + 1, Math.min(2, w - i - 2), 1); }
  }
}

// A pointed, ribbed dome shaded point by point. ramp: six tones, dark to light. lx: where the light is.
export function dome(c, cx, base, r, ramp, lx = -0.6, gold = true) {
  const ht = r * 1.65;
  for (let y = Math.floor(base - ht); y < base; y++) {
    const v = (base - y) / ht, half = r * (v < 0.28 ? 1 + Math.sin(v / 0.28 * Math.PI) * 0.07 : Math.pow(Math.max(0, 1 - Math.pow((v - 0.28) / 0.72, 1.75)), 0.72));
    for (let x = Math.round(cx - half); x < Math.round(cx + half); x++) {
      const nx = (x + 0.5 - cx) / Math.max(1, half), rib = Math.abs((Math.asin(Math.max(-1, Math.min(1, nx))) / Math.PI * 12 + 40) % 1 - 0.5);
      const t = Math.max(0, Math.min(5, 2.2 + nx * lx * 3.6 + v * 1.2 - (rib < 0.13 ? 1.3 : 0))), i = Math.floor(t);
      rect(c, ramp[Math.min(5, i + (t - i > 0.5 && (x + y) % 2 ? 1 : 0))], x, y);
    }
  }
  if (gold) { rect(c, '#f0b840', cx - 1, base - ht - 3, 3, 4); oval(c, '#f0b840', cx + 0.5, base - ht - 5, 2.5, 2.5); rect(c, '#fff0a0', cx, base - ht - 13, 1, 8); }
  rect(c, ramp[4], cx - r - 1, base - 1, r * 2 + 2, 2);
}

export function palm(c, x, y, h, s = 1, o = {}) {
  const [trunk, leaf, lit] = o.cols ?? ['#7c4c3c', '#2c6c50', '#78a858'], top = [x + 5 * s, y - h];
  const t = curve([[x, y], [x + 4 * s, y - h * 0.5], top]);
  stroke(c, INK, t, 5 * s + 2, 3 * s + 2); stroke(c, trunk, t, 5 * s, 3 * s);
  for (let i = 1; i < h / 5; i++) rect(c, mix(trunk, '#ffd0a0', 0.3), x + 1 + i * 5 / h * 4 * s - 1, y - i * 5, Math.max(1, 3 * s), 1);
  for (const [dx, dy] of [[-20, 10], [-22, -1], [-14, -10], [0, -13], [14, -10], [22, -1], [19, 10], [-8, 13], [9, 13]]) {
    const b = curve([top, [top[0] + dx * 0.6 * s, top[1] + (dy - 7) * s], [top[0] + dx * s, top[1] + (dy + 3) * s]]);
    stroke(c, INK, b, 6 * s, 2); stroke(c, dy > 5 ? mix(leaf, INK, 0.25) : leaf, b, 4 * s, 1);
    if (dy < 5) stroke(c, lit, b.map(([a, q]) => [a, q - 1]), 1);
  }
}

// A town on a far shore: plastered houses, a domed mosque and its tower, palms, boats drawn up.
export function port(c, x, y, s, pal) {
  const r = rnd(pal.seed ?? 5), P = (a, b) => [x + a * s, y - b * s];
  layer(c, g => {
    for (let row = 0; row < 3; row++) for (let i = 0; i < 9; i++) {
      const a = -52 + i * 12 + row * 5 + r() * 4, b = 20 - row * 8, w = 11 + r() * 5, h = 10 + r() * 7, [px, py] = P(a, b + h - 6), col = pal.wall[(i + row) % pal.wall.length];
      rect(g, INK, px - 1, py - 1, w * s + 2, (h + 4) * s); rect(g, col, px, py, w * s, (h + 4) * s); rect(g, mix(col, INK, 0.35), px + w * s * 0.7, py, w * s * 0.3 + 1, (h + 4) * s); rect(g, mix(col, '#fff4d8', 0.5), px, py, w * s, 1);
      rect(g, r() > 0.35 ? pal.glow : mix(col, INK, 0.6), px + 2, py + 3 * s, Math.max(1, 2 * s), Math.max(2, 3 * s)); if (w > 13) rect(g, r() > 0.5 ? pal.glow : mix(col, INK, 0.6), px + 7 * s, py + 3 * s, Math.max(1, 2 * s), Math.max(2, 3 * s));
    }
  });
  layer(c, g => { const [tx, ty] = P(-18, 56); rect(g, pal.wall[0], tx, ty, 6 * s, 50 * s); rect(g, mix(pal.wall[0], INK, 0.35), tx + 4 * s, ty, 2 * s, 50 * s); rect(g, pal.wall[1], tx - 2 * s, ty + 9 * s, 10 * s, 3 * s); for (let i = 0; i < 4; i++) rect(g, mix(pal.wall[0], INK, 0.3), tx, ty + (16 + i * 8) * s, 6 * s, 1); poly(g, pal.dome[4], [[tx - s, ty], [tx + 3 * s, ty - 8 * s], [tx + 7 * s, ty]]); });
  layer(c, g => { const [tx, ty] = P(-8, 34); rect(g, pal.wall[1], tx, ty, 34 * s, 28 * s); rect(g, mix(pal.wall[1], INK, 0.3), tx + 25 * s, ty, 9 * s, 28 * s); for (let i = 0; i < 4; i++) arch(g, Math.round(tx + (3 + i * 8) * s), Math.round(ty + 8 * s), Math.max(3, Math.round(4 * s)), Math.round(9 * s), true, { rim: pal.wall[2], on: pal.glow, hot: pal.glow }); dome(g, Math.round(tx + 17 * s), Math.round(ty), 12 * s, pal.dome, -0.5); });
  for (const [a, h] of [[-58, 22], [36, 26], [58, 20], [64, 24]]) palm(c, ...P(a, 2), h * s, 0.45 * s, { cols: pal.palm });
  for (const a of [-40, -12, 22, 48]) { const [bx, by] = P(a, -1); layer(c, g => poly(g, '#6c3c30', [[bx - 9 * s, by - 2 * s], [bx + 10 * s, by - 4 * s], [bx + 6 * s, by + 2 * s], [bx - 6 * s, by + 2 * s]])); stroke(c, INK, [[bx, by - 2 * s], [bx + s, by - 14 * s]], 1); stroke(c, '#e8d0a8', [[bx + 5 * s, by - 8 * s], [bx - 5 * s, by - 16 * s]], 2, 1); }
}
export { W, H };

// Chapter 24, shot 1: a rally of the 1930s at dusk. The staging follows the rally
// photograph in the textbook (Figure 23.9): an open field, packed stands, ranks of
// flags on tall poles, trees behind. An old soldier in the crowd does not cheer.
//
// One light: the low sun at SUN, on the right. Everything that faces right is warm,
// everything that faces left or toward us is violet, and shadows run away from it.
// One eye level: HY. Whatever stands on the field at depth z sits at HY + EYE / z.
// Original art, painted in code.

import { rect, poly, oval, blob, curve, stroke, onto, rnd, wash, mix } from '../core/anime.js';
import { W, H, ease, zoomTo } from './kit.js';
import { HERO_W, HERO_H, HERO_FRAMES, part, face, neck, rim } from './heroes.js';
import { reach, hand } from './limbs.js';
import { tones, sheetOf, bigHead, strands } from './closeup.js';
import { cloud, mist } from './smoke.js';

const VX = 360, HY = 150, EYE = 68, SUN = [432, 112];
const HAZE = '#d87858';
const px = (k, z) => VX + k / z;        // k: how far left (-) or right (+) of the vanishing point at z = 1
const py = (v, z) => HY + v / z;        // v: below (+) or above (-) the eye at z = 1

// ---------------------------------------------------------------- the tribune

const WALL = -330, TOP = -116, BASE = -24, BAY = 0.4, Z0 = 0.95, Z1 = 5.2;
const STONE = { lit: '#f0b084', mid: '#b87870', shade: '#62405e', deep: '#2c1c3a' };

// Which part of a bay a depth falls in: the pillar's end (toward us), its face, or the gap.
const bayAt = z => { const u = (z - Z0) / BAY, i = Math.floor(u), k = u - i; return { k, kind: k < 0.12 ? 'end' : k < 0.42 ? 'face' : 'gap' }; };

function tribune(c) {
  const r = rnd(17);
  for (let x = Math.floor(px(WALL, Z0)); x < px(WALL, Z1); x++) {
    const z = WALL / (x + 0.5 - VX), { kind, k } = bayAt(z), far = Math.min(0.5, (z - 1) * 0.12);
    const col = v => mix(v, HAZE, far), Y = v => Math.round(py(v, z));
    const band = (v, a, b) => { const y = Y(a); rect(c, col(v), x, y, 1, Math.max(1, Y(b) - y)); };
    if (kind === 'gap') {                          // the dark porch, with the last light on its back wall
      band(STONE.deep, TOP + 18, BASE);
      band(mix(STONE.deep, '#8c4450', 0.35), BASE - 34, BASE); band(mix(STONE.deep, '#8c4450', 0.6), BASE - 12, BASE);
    } else {
      const v = kind === 'end' ? STONE.shade : mix(STONE.lit, STONE.mid, (k - 0.12) / 0.3 * 0.55);
      band(v, TOP + 18, BASE);
      for (let q = TOP + 26, j = 0; q < BASE; q += 9, j++) {        // courses of stone, and the joints between blocks
        band(mix(v, STONE.shade, 0.35), q, q + 0.8);
        if (kind === 'face' && Math.abs(k - (j % 2 ? 0.22 : 0.32)) < 0.014) band(mix(v, STONE.shade, 0.35), q, q + 9);
        if (r() > 0.82) band(mix(v, r() > 0.5 ? '#ffe0b0' : STONE.shade, 0.18), q + 2, q + 5);
      }
      band(mix(v, '#ffe8c0', 0.45), TOP + 18, TOP + 21); band(mix(v, STONE.shade, 0.5), TOP + 21, TOP + 23);     // capital
      band(mix(v, '#ffe8c0', 0.3), BASE - 5, BASE - 3); band(mix(v, STONE.shade, 0.3), BASE - 3, BASE);          // foot
    }
    if (kind !== 'end') band('#1c1230', TOP + 18, TOP + 18 + (kind === 'gap' ? 10 : 3));                         // shadow of the roof beam
    band(mix(STONE.lit, STONE.mid, 0.3), TOP, TOP + 18);                                                        // the beam and its cornice
    band('#ffe0b0', TOP - 4, TOP - 2); band(STONE.mid, TOP - 2, TOP); band(STONE.shade, TOP, TOP + 1.5);
    if (Math.floor((z - Z0) / 0.028) % 2) band(STONE.mid, TOP + 5, TOP + 12);                                    // a cut band of upright grooves
    band(STONE.shade, TOP + 16, TOP + 18);
    band('#f8c898', BASE, BASE + 3); band(STONE.shade, BASE + 3, BASE + 7);                                      // the terrace edge
  }
}

// The banked seats under the porch, full of people. side -1: left of the field, 1: right.
function stands(c, side, z0, z1, k, rise, seed) {
  const r = rnd(seed), rows = 6, wide = 66;
  const at = (z, v) => [px(k - side * wide * v, z), py(BASE * rise + 7 + (EYE * 0.86 - BASE * rise - 7) * v, z)];
  const line = v => Array.from({ length: 13 }, (_, i) => at(z0 * Math.pow(z1 / z0, i / 12), v));
  poly(c, '#3a2644', [...line(0), ...line(1).reverse()]);
  for (let row = 0; row < rows; row++) {
    const v = (row + 0.4) / rows;
    poly(c, mix('#482c48', HAZE, 0.1), [...line(v), ...line(v + 0.025).reverse()]);
    const seats = [];
    for (let z = z0; z < z1; z += 0.042 * (0.85 + r() * 0.3)) seats.push(z);
    for (const z of seats.reverse()) {              // far ones first
      const [x, y] = at(z, v), s = 1 / z, w = Math.max(1, 9 * s), far = Math.min(0.5, (z - 1) * 0.12), tone = t => mix(t, HAZE, far);
      const coat = ['#4a3a54', '#5c4450', '#3c3450', '#6c4c4c', '#54485c', '#7c5c50'][(r() * 6) | 0], skin = r() > 0.4 ? '#e0a07c' : '#c48468', hat = r();
      if (r() < 0.06) continue;
      rect(c, tone(coat), x - w / 2, y - 7 * s, w, 8 * s);
      if (w > 2) rect(c, tone(mix(coat, '#f0a070', 0.5)), x + w / 2 - 1, y - 6 * s, 1, 6 * s);
      rect(c, tone(skin), x - 2.4 * s, y - 13 * s, Math.max(1, 5 * s), Math.max(1, 6 * s));
      rect(c, tone(hat > 0.5 ? '#2c2030' : hat > 0.25 ? '#4c3028' : '#8c6c58'), x - 2.8 * s, y - 14.5 * s, Math.max(1, 5.6 * s), Math.max(1, (hat > 0.5 ? 3 : 2) * s));
      if (w > 3 && hat > 0.75) rect(c, tone('#2c2030'), x - 4 * s, y - 12 * s, 8 * s, 1);                        // a brim
    }
  }
  poly(c, mix(STONE.mid, HAZE, 0.2), [...line(0.97), ...line(1.05).reverse()]); stroke(c, '#f8c898', line(0.97), 1);    // the low wall in front
  poly(c, STONE.shade, [...line(1.05), ...line(1.1).reverse()]);
}

// ---------------------------------------------------------------- flags

// A flag flying left from a pole at (x, y), w long and h deep. Cloth is painted in
// upright strips, so it has real folds: a strip is bright where it turns to the sun.
function flag(c, f, x, y, w, h, seed = 0, far = 0) {
  for (let i = 0; i < w; i++) {
    const k = i / w, a = f * 0.42 + seed * 1.7 - k * 6.2, amp = h * 0.16 * Math.pow(k, 0.8);
    const dy = Math.sin(a) * amp + k * k * h * 0.22, lit = Math.cos(a), X = x - i - 1, top = Math.round(y + dy), hh = Math.round(h * (1 - 0.05 * k));
    const v = t => mix(lit > 0.45 ? mix(t, '#ffc070', 0.34) : lit < -0.4 ? mix(t, '#401028', 0.46) : t, HAZE, far);
    rect(c, v('#c02c30'), X, top, 1, hh);
    const q = (k - 0.5) * w / (h * 0.31);                          // a pale disc: no emblem, on purpose
    if (Math.abs(q) < 1) { const d = Math.sqrt(1 - q * q) * h * 0.31; rect(c, v('#f4e4d0'), X, top + hh / 2 - d, 1, d * 2); }
    if (h > 12) { rect(c, v('#8c1c2c'), X, top + hh - 1, 1, 1); rect(c, v('#e85c48'), X, top, 1, 1); }
  }
}

function pole(c, x, y0, y1, w, far = 0) {
  const t = v => mix(v, HAZE, far);
  rect(c, t('#4c3040'), x - w / 2, y0, w, y1 - y0); rect(c, t('#ffd8a0'), x + w / 2 - 1, y0, 1, y1 - y0);
  if (w > 1) { oval(c, t('#b87830'), x, y0 - w, w * 0.9, w * 0.9); rect(c, t('#fff0b0'), x, y0 - w - 1, 1, 1); }
}

// A long banner hung in a gap of the porch, its foot stirring in the wind.
function banner(c, f, i) {
  const z0 = Z0 + (i + 0.5) * BAY, z1 = Z0 + (i + 0.92) * BAY, a = Math.round(px(WALL, z0)), b = Math.round(px(WALL, z1));
  for (let x = a; x < b; x++) {
    const z = WALL / (x + 0.5 - VX), k = (x - a) / (b - a), s = Math.sin(k * 8 + f * 0.22 + i), far = Math.min(0.5, (z - 1) * 0.12);
    const top = py(TOP + 20, z), foot = py(BASE - 14, z) + Math.sin(k * 3 + f * 0.3 + i) * 2 / z, t = v => mix(s > 0.5 ? mix(v, '#ffb070', 0.3) : s < -0.4 ? mix(v, '#401028', 0.45) : v, HAZE, far);
    rect(c, t('#b4282e'), x, top, 1, foot - top); rect(c, '#48142c', x, top, 1, Math.max(1, 7 / z));
    const q = (k - 0.5) * 2 / 0.7, R = (b - a) * 0.36;
    if (Math.abs(q) < 1) { const d = Math.sqrt(1 - q * q) * R * 1.15, m = py(-82, z); rect(c, t('#f0dcc8'), x, m - d, 1, d * 2); }
    rect(c, t('#e0a040'), x, foot - 2, 1, 2); if ((x - a) % 2) rect(c, t('#b87830'), x, foot, 1, 2);
  }
}

// ---------------------------------------------------------------- the ranks

// Where a marching leg is. p runs 0..2PI. The foot swings forward bent and comes down straight.
function stride(p, hipX, hipY, T = 18, S = 21) {
  const th = 0.5 * Math.sin(p), kn = Math.max(0, Math.cos(p)) * 0.75 + 0.04, sh = th - kn;
  const knee = [hipX + Math.sin(th) * T, hipY + Math.cos(th) * T];
  return { knee, foot: [knee[0] + Math.sin(sh) * S, knee[1] + Math.cos(sh) * S], sh };
}

const CLOTH = { c: '#6c7464', hi: '#a8a484', lo: '#444a4c', belt: '#2a1e24', collar: '#34483c' };
const LADS = [
  { skin: '#eab48c', shade: '#b87a60', iris: '#4c6c8c', brow: '#8c6030', lip: '#a4584c' },
  { skin: '#e0a47c', shade: '#a86c54', iris: '#4a3420', brow: '#3c2418', lip: '#944c40' },
  { skin: '#f0c09c', shade: '#c08870', iris: '#5c7c6c', brow: '#b08040', lip: '#b4645c' }
];
const CX = HERO_W / 2;

// One man of the near rank, about four heads tall, facing right.
function trooper(A, who, frame) {
  return A.bake(`c24_troop_${who}_${frame}`, HERO_W, HERO_H, c => {
    const ph = frame / HERO_FRAMES * Math.PI * 2, L = LADS[who];
    const near = stride(ph, CX - 1, 74), far = stride(ph + Math.PI, CX + 3, 74), bob = 109 - Math.max(near.foot[1], far.foot[1]);
    const legOf = (q, dim) => {
      const cl = dim ? mix(CLOTH.c, '#2c2440', 0.35) : CLOTH.c, hipX = dim ? CX + 3 : CX - 1;
      part(c, p => {
        stroke(p, cl, [[hipX, 74], q.knee], 11, 8);
        onto(p, () => { stroke(p, dim ? mix(CLOTH.hi, '#2c2440', 0.4) : CLOTH.hi, [[hipX + 4, 76], [q.knee[0] + 3, q.knee[1]]], 2, 1); stroke(p, CLOTH.lo, [[hipX - 4, 76], [q.knee[0] - 3, q.knee[1]]], 3, 2); });
      });
      part(c, p => {                                   // the tall boot, its foot square to the shin
        const [kx, ky] = q.knee, [fx, fy] = q.foot, t = Math.max(-0.75, Math.min(0.3, q.sh)), ca = Math.cos(t), sa = -Math.sin(t) * -1;
        const at = (u, v) => [fx + u * ca + v * sa, fy - u * sa + v * ca];
        stroke(p, '#2a2030', [[kx + (fx - kx) * 0.2, ky + (fy - ky) * 0.2], [fx, fy]], 8, 6);
        poly(p, '#2a2030', [at(-4, -4), at(4, -4), at(10, 1), at(10, 4), at(-4, 4)]);
        onto(p, () => {
          stroke(p, dim ? '#5c4454' : '#b08078', [[kx + (fx - kx) * 0.25 + 3, ky + (fy - ky) * 0.25], [fx + 2, fy - 3]], 1);
          stroke(p, '#4c3848', [at(-4, -2), at(4, -2)], 1); stroke(p, '#140e1a', [at(-5, 4), at(11, 4)], 1);
        });
      });
    };
    legOf(far, true); legOf(near, false);
    c.save(); c.translate(0, Math.round(bob * 0.5));
    part(c, p => {                                     // rifle sloped over the far shoulder, behind the head
      stroke(p, '#6c3c28', [[CX + 19, 71], [CX + 6, 53]], 8, 4); stroke(p, '#6c3c28', [[CX + 6, 53], [CX - 23, 14]], 5, 4); stroke(p, '#34303c', [[CX - 23, 14], [CX - 30, 4]], 2);
      onto(p, () => { stroke(p, '#b87848', [[CX + 21, 69], [CX + 7, 51], [CX - 22, 12]], 1); stroke(p, '#c8c0c8', [[CX - 14, 24], [CX - 11, 28]], 2); stroke(p, '#34303c', [[CX - 19, 17], [CX - 17, 21]], 3); });
    });
    part(c, p => {                                     // tunic: chest, waist and a short skirt
      poly(p, CLOTH.c, [[CX - 5, 41], [CX + 6, 41], [CX + 13, 48], [CX + 12, 60], [CX + 10, 67], [CX + 13, 83], [CX - 12, 83], [CX - 9, 67], [CX - 13, 48]]);
      onto(p, () => {
        poly(p, CLOTH.lo, [[CX - 4, 40], [CX - 16, 44], [CX - 16, 86], [CX - 6, 86], [CX - 3, 67], [CX - 7, 55]]);
        stroke(p, CLOTH.hi, [[CX + 11, 47], [CX + 11, 64]], 2); stroke(p, CLOTH.hi, [[CX + 10, 72], [CX + 11, 82]], 2);
        stroke(p, CLOTH.lo, [[CX + 6, 44], [CX + 5, 66], [CX + 7, 84]], 1); for (let y = 48; y < 66; y += 5) rect(p, '#d8c090', CX + 7, y, 1, 2);
        stroke(p, CLOTH.lo, [[CX - 2, 73], [CX, 83]], 1);
        rect(p, CLOTH.lo, CX - 1, 51, 5, 5); rect(p, CLOTH.hi, CX - 1, 51, 5, 1);                 // breast pocket
      });
    });
    part(c, p => { rect(p, CLOTH.belt, CX - 10, 66, 21, 4); onto(p, () => { rect(p, '#6c4c44', CX - 10, 66, 21, 1); rect(p, '#d8c8a8', CX + 6, 66, 3, 4); }); });
    for (const x of [CX - 6, CX]) part(c, p => { rect(p, '#3c2a2c', x, 65, 5, 7); rect(p, '#7c5848', x, 65, 5, 1); rect(p, '#7c5848', x + 4, 66, 1, 5); });      // cartridge pouches
    hand(c, CX + 17, 69, 1, 'grip', L.skin);          // the far hand under the butt
    neck(c, L.skin, L.shade);
    part(c, p => { poly(p, CLOTH.collar, [[CX - 7, 39], [CX + 7, 41], [CX + 8, 46], [CX - 8, 45]]); onto(p, () => rect(p, '#7c9078', CX + 4, 41, 3, 1)); });
    face(c, 1, L);
    part(c, p => {                                     // steel helmet: deep skirt over the ear, a small peak
      const P = pts => pts.map(([u, v]) => [CX + u, v]);
      blob(p, '#5c6464', P([[-13, 31], [-13, 20], [-8, 10], [2, 6], [11, 10], [14, 18], [18, 22], [9, 22], [4, 24], [2, 31], [-5, 33]]));
      onto(p, () => {
        poly(p, '#3c4250', P([[-16, 4], [-7, 8], [-8, 20], [-5, 34], [-18, 36]]));
        stroke(p, '#c8b898', P([[6, 9], [11, 13], [13, 19]]), 3, 2); stroke(p, '#8c9088', P([[-4, 11], [3, 9]]), 2);
        stroke(p, '#343848', P([[-13, 25], [-2, 25], [5, 21], [16, 21]]), 1); rect(p, '#c8b898', CX - 1, 20, 1, 1);
      });
    });
    stroke(c, '#3c2828', [[CX + 1, 31], [CX + 5, 40], [CX + 9, 42]], 1);                                          // chin strap
    // the near arm swings against the near leg
    const sw = -Math.sin(ph), arm = reach(c, 1, 'near', [sw * 15 - 4, 79 - Math.abs(sw) * 6], { col: CLOTH.c, hi: CLOTH.hi, dark: CLOTH.lo, cuff: CLOTH.lo, wide: 5 });
    hand(c, arm.hand[0], arm.hand[1] + 1, 1, 'hang', L.skin);
    c.restore();
    rim(c, 1, '#ffc890');
  });
}

// A man further back, h tall, painted at his own size. far: how much dusk lies between us.
function smallTrooper(A, h, frame, far, who = 0) {
  const s = h / 105, w = Math.ceil(74 * s) + 4, t = v => mix(v, HAZE, far);
  return A.bake(`c24_small_${h}_${frame}_${who}`, w, h + 4, c => {
    const ph = frame / HERO_FRAMES * Math.PI * 2, mx = w / 2, P = pts => pts.map(([x, y]) => [mx + x * s, 2 + (y - 6) * s]), n = v => Math.max(1, v * s);
    const a = stride(ph, -1, 74), b = stride(ph + Math.PI, 3, 74), lad = LADS[who];
    for (const [q, hip, dim] of [[b, 3, 1], [a, -1, 0]]) {
      stroke(c, t(dim ? '#484a50' : '#646a60'), P([[hip, 72], q.knee]), n(11), n(8));
      stroke(c, t('#2a2030'), P([q.knee, q.foot]), n(8), n(7)); stroke(c, t('#2a2030'), P([[q.foot[0] - 2, q.foot[1] + 1], [q.foot[0] + 9, q.foot[1] + 1]]), n(6));
      if (!dim && h > 40) stroke(c, t('#a87c74'), P([[q.knee[0] + 3, q.knee[1] + 6], [q.foot[0] + 2, q.foot[1] - 4]]), 1);
    }
    stroke(c, t('#5c3424'), P([[18, 70], [4, 51], [-23, 14], [-29, 5]]), n(6), 1);
    poly(c, t(CLOTH.c), P([[-5, 40], [6, 40], [13, 47], [10, 67], [13, 83], [-12, 83], [-9, 67], [-13, 47]]));
    poly(c, t(CLOTH.lo), P([[-5, 40], [-13, 47], [-9, 67], [-12, 83], [-5, 83], [-3, 66], [-7, 54]]));
    stroke(c, t('#e0b890'), P([[12, 48], [9, 66], [12, 82]]), 1);
    stroke(c, t(CLOTH.belt), P([[-10, 68], [11, 68]]), n(4));
    poly(c, t(lad.skin), P([[-6, 20], [12, 20], [14, 30], [17, 32], [13, 35], [11, 41], [4, 43], [-5, 38]]));
    poly(c, t(lad.shade), P([[-6, 24], [2, 24], [3, 36], [9, 41], [4, 43], [-5, 38]]));
    if (h > 40) { rect(c, t('#241820'), mx + 8 * s, 2 + 19 * s, 2, 2); rect(c, t(lad.lip), mx + 10 * s, 2 + 30 * s, 2, 1); }
    blob(c, t('#565e62'), P([[-13, 32], [-13, 19], [-7, 9], [3, 6], [12, 11], [17, 22], [4, 24], [1, 32]]));
    stroke(c, t('#d0b898'), P([[6, 9], [13, 18]]), n(3), 1);
    const sw = -Math.sin(ph) * 15;
    stroke(c, t(CLOTH.c), P([[-6, 50], [-8 + sw * 0.3, 64], [-4 + sw, 76]]), n(8), n(6)); stroke(c, t(CLOTH.lo), P([[-8, 54], [-10 + sw * 0.3, 65]]), 1);
    oval(c, t(lad.skin), mx + (-3 + sw) * s, 2 + 73 * s, n(3), n(3.4));
  }, h > 40 ? { outline: mix('#1c1026', HAZE, far * 0.5) } : {});
}

// ---------------------------------------------------------------- the man who remembers

const VT = tones('#d89c78', '#9c6458', '#f8c898'), PW = 190, PH = 214;
function veteran(A, blink) {
  return A.bake(`c24_veteran_${blink}`, PW, PH, c => {
    const sheet = sheetOf(c, PW, PH), r = rnd(5);
    sheet(g => {                                        // a heavy worn overcoat
      poly(g, '#5c4854', curve([[0, 224], [8, 166], [34, 134], [70, 116], [112, 114], [146, 126], [170, 154], [180, 224]], true));
      onto(g, () => {
        poly(g, '#3a2c44', [[0, 110], [58, 110], [50, 160], [66, 224], [0, 224]]);
        for (let i = 0; i < 420; i++) rect(g, r() > 0.5 ? '#6c5660' : '#4c3a4a', r() * PW, 118 + r() * 100, 2, 1);          // the weave
        stroke(g, '#f0a878', curve([[128, 119], [150, 130], [168, 156], [176, 214]]), 3, 2); stroke(g, '#8c6868', curve([[122, 124], [146, 140], [158, 214]]), 2);
        stroke(g, '#34263c', curve([[40, 150], [50, 180], [46, 224]]), 3); stroke(g, '#34263c', curve([[146, 150], [140, 180], [146, 224]]), 3);
      });
    });
    sheet(g => {                                        // his collar turned up against the evening
      poly(g, '#66505c', curve([[104, 134], [106, 116], [122, 100], [137, 103], [140, 122], [130, 136]], true));
      onto(g, () => { for (let i = 0; i < 70; i++) rect(g, i % 2 ? '#7c6468' : '#443448', 100 + r() * 42, 98 + r() * 38, 2, 1); stroke(g, '#f0a878', curve([[123, 101], [136, 104], [139, 122]]), 2); stroke(g, '#3a2c44', curve([[108, 118], [122, 106], [128, 134]]), 2); });
    });
    bigHead(c, sheet, { t: VT, blink, look: [1.8, 1], iris: '#5c7484', brow: '#b4a8ac', browW: 5, old: 1, blush: 0.2, eye: 5.6 });
    // the worry: brows that rise in the middle, hollow cheeks, a grey day's stubble
    stroke(c, VT.shade, [[100, 57], [101, 61]], 1); stroke(c, VT.shade, [[104, 56], [104, 60]], 1);
    stroke(c, VT.dark, curve([[84, 88], [86, 96], [92, 103]]), 1); stroke(c, VT.shade, curve([[80, 82], [82, 92], [86, 100]]), 2);
    for (let i = 0; i < 70; i++) { const x = 80 + r() * 40, y = 97 + r() * 13; if (Math.hypot((x - 98) / 24, (y - 94) / 18) < 1) rect(c, i % 3 ? '#b08478' : '#c8b0a8', x, y, 1, 1); }
    stroke(c, '#8c4844', curve([[99, 104], [106, 102], [115, 104]]), 2); stroke(c, '#5c2430', curve([[98, 104], [106, 101], [116, 105]]), 1); rect(c, VT.shade, 102, 107, 9, 1);
    sheet(g => {                                        // a grey moustache, drooping at the ends
      poly(g, '#a89ca4', curve([[86, 106], [90, 98], [99, 93], [107, 94], [114, 93], [121, 97], [125, 105], [118, 102], [108, 99], [98, 101], [91, 107]], true));
      onto(g, () => strands(g, ['#dcd4d4', '#7c7080'], [[[106, 95], [97, 97], [89, 104]], [[104, 97], [96, 100], [90, 106]], [[109, 95], [116, 96], [123, 103]], [[110, 97], [117, 99], [122, 103]]], 1, 1));
    });
    sheet(g => {                                        // grey hair at the temple
      poly(g, '#9c9098', curve([[60, 50], [72, 48], [75, 58], [72, 70], [68, 78], [64, 66], [56, 66], [56, 56]], true));
      onto(g, () => strands(g, ['#d0c8cc', '#6c6070'], [[[62, 52], [66, 64], [68, 76]], [[66, 50], [70, 62], [70, 72]], [[59, 54], [60, 60], [60, 66]]], 1, 1));
    });
    sheet(g => {                                        // a flat cap of brown tweed
      poly(g, '#74544c', curve([[52, 54], [50, 38], [62, 22], [86, 13], [112, 15], [128, 28], [132, 43], [122, 50], [94, 46], [70, 50]], true));
      onto(g, () => {
        poly(g, '#4a3240', [[44, 10], [74, 14], [66, 34], [70, 56], [44, 60]]);
        for (let y = 12; y < 54; y += 4) for (let x = 48 + (y % 8 ? 3 : 0); x < 134; x += 6) rect(g, (x + y) % 5 ? '#8c6c5c' : '#5c3e44', x, y, 2, 1);                              // herringbone
        poly(g, '#b07c5c', curve([[100, 14], [116, 18], [130, 32], [130, 42], [120, 30], [108, 20]], true));
        stroke(g, '#4a3240', curve([[86, 13], [84, 28], [88, 46]]), 1); stroke(g, '#4a3240', curve([[110, 15], [112, 30], [110, 46]]), 1);
      });
      oval(g, '#8c6458', 88, 14, 4, 2);
    });
    sheet(g => {                                        // its peak, shading the brow
      poly(g, '#5c3e40', curve([[82, 47], [100, 43], [122, 44], [138, 53], [136, 57], [116, 53], [98, 53], [84, 54]], true));
      onto(g, () => stroke(g, '#c88c64', curve([[104, 45], [122, 46], [137, 54]]), 2, 1));
    });
    sheet(g => {                                        // a knitted scarf wound twice
      poly(g, '#8c3c44', curve([[66, 112], [78, 116], [98, 122], [116, 116], [124, 112], [132, 124], [124, 138], [100, 146], [74, 140], [60, 126]], true));
      onto(g, () => {
        poly(g, '#5a2438', [[56, 108], [78, 112], [72, 146], [54, 146]]);
        for (let i = 0; i < 12; i++) stroke(g, i % 2 ? '#a85450' : '#6c2c3c', curve([[64 + i * 6, 114 + Math.sin(i / 11 * Math.PI) * 6], [62 + i * 6.2, 126 + Math.sin(i / 11 * Math.PI) * 6], [66 + i * 5.6, 140 + Math.sin(i / 11 * Math.PI) * 6]]), 1);
        stroke(g, '#4a1c30', curve([[60, 124], [80, 132], [104, 134], [130, 124]]), 2); stroke(g, '#e08c68', curve([[118, 117], [128, 120], [131, 126]]), 2, 1);
      });
    });
    for (const d of [-1, 1]) sheet(g => {               // lapels with a notch, one side in shadow
      const X = v => 100 + d * v, col = d < 0 ? '#4c3a4a' : '#705862', hi = d < 0 ? '#6c5662' : '#d8987c';
      poly(g, col, [[X(16), 139], [X(33), 128], [X(43), 137], [X(35), 148], [X(42), 152], [X(6), 222], [X(-2), 222], [X(-2), 186]]);
      onto(g, () => {
        for (let i = 0; i < 150; i++) rect(g, mix(col, i % 2 ? '#c89480' : '#2c2038', 0.2), X(r() * 44), 130 + r() * 92, 2, 1);
        stroke(g, hi, [[X(33), 129], [X(42), 137], [X(35), 147], [X(41), 153], [X(7), 220]], 1);
        stroke(g, mix(col, '#1c1430', 0.5), [[X(16), 140], [X(35), 148]], 1); stroke(g, mix(col, '#1c1430', 0.4), [[X(14), 144], [X(0), 188]], 2);
      });
    });
    for (const y of [196, 214]) { oval(c, '#2c2034', 112, y, 4, 4); oval(c, '#8c6c64', 112, y - 1, 2.6, 2.6); }
    sheet(g => {                                        // a medal of the last war on its ribbon
      rect(g, '#e8dcd0', 143, 158, 9, 11); rect(g, '#2c2430', 145, 158, 2, 11); rect(g, '#2c2430', 149, 158, 1, 11);
      oval(g, '#8c6c50', 147, 175, 6, 6); oval(g, '#c89c70', 148, 174, 4, 4); rect(g, '#fff0c8', 149, 172, 2, 1);
    });
  });
}

// Two others at the rope, seen from behind: a woman in a close felt hat and a boy with
// a paper flag. They stand between the old man and the ranks. wave: 0..3.
function neighbours(A, wave) {
  return A.bake(`c24_neighbours_${wave}`, 110, 130, c => {
    const sheet = sheetOf(c, 110, 130), r = rnd(12);
    const coat = (pts, col, hi, lo, edge) => sheet(g => {
      poly(g, col, curve(pts, true));
      onto(g, () => { poly(g, lo, curve(edge, true)); for (let i = 0; i < 160; i++) rect(g, mix(col, i % 2 ? hi : lo, 0.35), r() * 110, 40 + r() * 90, 2, 1); });
    });
    coat([[2, 136], [4, 92], [14, 76], [30, 70], [48, 74], [58, 92], [62, 136]], '#4c5474', '#f0a878', '#2c2c50', [[-4, 60], [24, 66], [18, 100], [26, 140], [-4, 140]]);
    stroke(c, '#e8a080', curve([[46, 75], [56, 90], [60, 128]]), 2, 1); stroke(c, '#2c2c50', curve([[36, 78], [38, 100], [36, 130]]), 1);
    sheet(g => { poly(g, '#c48468', [[26, 60], [40, 60], [42, 74], [24, 74]]); onto(g, () => rect(g, '#8c5850', 24, 60, 8, 14)); });
    sheet(g => {                                        // hair rolled at the neck
      poly(g, '#8c5434', curve([[17, 46], [48, 46], [49, 58], [42, 66], [28, 67], [18, 60]], true));
      onto(g, () => { strands(g, ['#c8844c', '#5c3030'], [[[21, 56], [30, 63], [44, 60]], [[20, 52], [30, 58], [46, 55]], [[22, 60], [32, 66], [42, 64]]], 1, 1); rect(g, '#5c3030', 14, 44, 10, 24); });
    });
    sheet(g => {                                        // the hat
      poly(g, '#6c3450', curve([[12, 46], [14, 30], [24, 19], [38, 18], [48, 27], [51, 44], [54, 49], [32, 53], [10, 50]], true));
      onto(g, () => { poly(g, '#44203c', curve([[8, 14], [26, 16], [20, 34], [22, 56], [6, 56]], true)); stroke(g, '#e08c78', curve([[40, 20], [48, 29], [51, 44]]), 2, 1); stroke(g, '#d8a868', curve([[12, 42], [32, 46], [51, 42]]), 4); stroke(g, '#8c5c44', curve([[12, 44], [32, 48], [51, 44]]), 1); });
    });
    coat([[58, 136], [60, 112], [68, 102], [80, 99], [92, 103], [99, 114], [101, 136]], '#74604c', '#ffc080', '#443440', [[54, 94], [72, 98], [68, 136], [54, 136]]);
    stroke(c, '#f0b880', curve([[90, 103], [97, 114], [99, 130]]), 2, 1);
    sheet(g => {                                        // his arm up, and the little flag
      stroke(g, '#74604c', [[94, 110], [100, 92], [98, 80]], 8, 6); onto(g, () => stroke(g, '#f0b880', [[98, 108], [103, 92], [101, 80]], 1));
    });
    stroke(c, '#d8b080', [[98, 78], [96, 46]], 1);
    for (let i = 0; i < 20; i++) { const k = i / 20, a = wave * 1.57 - k * 4, y = 46 + Math.sin(a) * 2.4 * k + k * 2; rect(c, Math.cos(a) > 0.3 ? '#e85848' : Math.cos(a) < -0.5 ? '#8c1c30' : '#c02c30', 95 - i, y, 1, 13); if (i > 5 && i < 14) { const d = Math.sqrt(16 - (i - 9.5) ** 2) || 0; rect(c, '#f0dcc8', 95 - i, y + 6.5 - d, 1, d * 2); } }
    sheet(g => { oval(g, '#e0a07c', 98, 77, 4, 4); onto(g, () => { rect(g, '#f8c898', 99, 74, 3, 5); rect(g, '#a86854', 94, 79, 6, 1); }); });
    sheet(g => { poly(g, '#d09070', [[75, 88], [87, 88], [88, 102], [74, 102]]); onto(g, () => rect(g, '#8c5850', 73, 88, 7, 14)); });
    sheet(g => { poly(g, '#a87848', curve([[68, 74], [94, 74], [94, 86], [88, 93], [74, 93], [68, 86]], true)); onto(g, () => { rect(g, '#6c4438', 66, 72, 9, 22); strands(g, ['#e0b070'], [[[84, 80], [86, 90]], [[90, 80], [90, 90]], [[79, 82], [80, 91]]], 1, 1); }); oval(g, '#d09070', 95, 84, 2.6, 4); });
    sheet(g => {                                        // a schoolboy's cap
      poly(g, '#3c4c68', curve([[65, 78], [66, 66], [76, 59], [88, 60], [96, 68], [98, 78], [82, 81]], true));
      onto(g, () => { poly(g, '#242c4c', curve([[62, 56], [78, 58], [72, 70], [74, 84], [62, 84]], true)); stroke(g, '#e8a888', curve([[88, 61], [95, 69], [97, 77]]), 2, 1); stroke(g, '#242c4c', curve([[81, 60], [82, 70], [81, 81]]), 1); });
      oval(g, '#5c6c88', 82, 59, 2, 1.6);
    });
  });
}

// ---------------------------------------------------------------- the shot

export function march(A) {
  const r0 = rnd(9);
  A.image(A.bake('c24_march_sky', W, H, c => {
    wash(c, ['#241a44', '#4a2a5c', '#8c3c5c', '#d4604c', '#f49c54', '#fcd08c'], 0, HY);
    for (let i = 0; i < 26; i++) rect(c, '#e8c8d8', r0() * 300, r0() * r0() * 40, 1, 1);
    for (let i = 10; i >= 1; i--) { c.globalAlpha = 0.07; oval(c, '#fff0b0', SUN[0], SUN[1], 14 + i * 9, 12 + i * 6); } c.globalAlpha = 1;
    const high = ['#5c3458', '#a04c60', '#f09068'], low = ['#a84c58', '#e07c58', '#ffd898'];
    for (const [x, y, s, k] of [[214, 24, 1.2, 5], [392, 34, 1.5, 11], [300, 52, 0.8, 3]]) cloud(c, x, y, s, high, k, { light: [0.7, 0.75] });
    for (const [x, y, s, k] of [[352, 84, 0.8, 8], [470, 78, 0.9, 13], [262, 92, 0.6, 6]]) cloud(c, x, y, s, low, k, { light: [0.8, 0.4] });
    oval(c, '#ffe8a8', SUN[0], SUN[1], 15, 15); oval(c, '#fffbe0', SUN[0], SUN[1], 12, 12);
  }));
  // birds put up by the noise, turning over the trees
  A.live((c, f) => { for (let i = 0; i < 9; i++) { const a = f / 34 + i * 0.5, x = 330 + Math.cos(a) * (46 + i * 5), y = 76 + Math.sin(a) * 9 + i % 3 * 4, up = (f + i) % 4 < 2 ? -2 : 1; stroke(c, '#5c2c48', [[x - 3, y + up], [x, y], [x + 3, y + up]], 1); } });
  A.image(A.bake('c24_march_far', W, H, c => {
    const r = rnd(21);
    // woods behind the field, two depths of them
    for (let x = 230; x < W + 8; x += 3 + r() * 4) { const h = 10 + r() * 9; oval(c, mix('#8c4458', HAZE, 0.35), x, HY - h * 0.5, 5 + r() * 4, h * 0.8); }
    for (let x = 230; x < W + 8; x += 3 + r() * 4) { const h = 6 + r() * 7; oval(c, '#6c3850', x, HY - h * 0.4, 4 + r() * 4, h * 0.8); if (r() > 0.4) rect(c, '#c86c58', x + 1, HY - h, 2, 1); }
    // the far end of the field: one more bank of people and a row of flags
    rect(c, '#7c4454', 240, HY - 8, W - 240, 13); rect(c, '#e09870', 240, HY - 9, W - 240, 1);
    for (let i = 0; i < 620; i++) rect(c, ['#5c3450', '#b86c5c', '#8c4c58', '#e8a47c'][(r() * 4) | 0], 240 + r() * (W - 240), HY - 7 + ((r() * 5) | 0) * 2, 1, 1);
    // the field: worn flagstones, warm toward the sun
    wash(c, ['#e09468', '#b86c5c', '#8c5058', '#643e54', '#443046', '#2e2238'], HY + 4, H);
    for (let y = HY + 5, d = 1.2; y < H; y += d, d *= 1.24) { c.globalAlpha = 0.35; rect(c, '#4c2c48', 0, y, W, 1); c.globalAlpha = 0.25; rect(c, '#ffc890', 0, y + 1, W, 1); }
    c.globalAlpha = 0.3; for (let i = -16; i < 12; i++) stroke(c, '#4c2c48', [[VX + i * 2.5, HY + 4], [VX + i * 62, H]], 1); c.globalAlpha = 1;
    for (let i = 0; i < 900; i++) { const y = HY + 6 + Math.pow(r(), 0.7) * 112, k = (y - HY) / 112; rect(c, r() > 0.55 ? '#3c2840' : '#d08c6c', r() * W, y, 1 + k * 4, 1); }
    c.globalAlpha = 0.16; for (let i = 0; i < 5; i++) poly(c, '#ffd890', [[SUN[0] - 10, HY + 4], [SUN[0] + 10, HY + 4], [SUN[0] + 60 - i * 10, H], [SUN[0] - 110 + i * 20, H]]); c.globalAlpha = 1;
    tribune(c); stands(c, -1, Z0, Z1, WALL, 1, 33);
  }));
  // flags along the roof of the tribune, banners in its gaps, tall poles down the right
  const roof = Array.from({ length: 10 }, (_, i) => Z0 + (i + 0.27) * BAY).reverse(), tall = [4.6, 3.5, 2.7, 2.1, 1.65, 1.3];
  A.live((c, f) => {
    for (let x = 246, i = 0; x < W; x += 9, i++) { rect(c, '#7c4454', x, HY - 26, 1, 18); flag(c, f + i * 3, x, HY - 26, 7, 5, i, 0.35); }
    for (const z of roof) { const x = Math.round(px(WALL, z)), y = py(TOP - 4, z), far = Math.min(0.5, (z - 1) * 0.12); pole(c, x, y - 34 / z, y, Math.max(1, 3 / z), far); flag(c, f, x - 1, y - 33 / z, Math.round(36 / z), Math.round(22 / z), z * 3, far); }
    for (let i = 8; i >= 0; i--) banner(c, f, i);
    for (const z of tall) { const x = Math.round(px(152, z)), far = Math.min(0.45, (z - 1) * 0.13); pole(c, x, py(-148, z), py(EYE, z), Math.max(1, Math.round(5 / z)), far); flag(c, f + 4, x - 2, py(-144, z), Math.round(76 / z), Math.round(46 / z), z * 5, far); }
  });
  // four ranks, all in step. feet: where they stand, h: how tall they are at that depth.
  const RANKS = [{ feet: 162, h: 19, gap: 12, far: 0.5 }, { feet: 171, h: 33, gap: 21, far: 0.34 }, { feet: 186, h: 56, gap: 37, far: 0.14 }, { feet: 218, h: 105, gap: 78, far: 0 }];
  const men = [];
  let step = 0, gone = 0;
  const spot = (k, i) => { const n = Math.ceil((W + 200) / k.gap), s = k.h / 105; return ((i * k.gap + gone * s) % (n * k.gap)) - 100; };
  // their shadows, thrown away from the sun across the stones
  A.live(c => {
    c.globalAlpha = 0.4;
    RANKS.forEach(k => {
      const s = k.h / 105, n = Math.ceil((W + 200) / k.gap);
      for (let i = 0; i < n; i++) {
        const x = spot(k, i), dx = x - SUN[0], dy = k.feet - HY + 20, d = Math.hypot(dx, dy * 3), ux = dx / d * 92 * s, uy = Math.max(3 * s, dy * 3 / d * 22 * s);
        poly(c, '#281838', [[x - 9 * s, k.feet - 1], [x + 9 * s, k.feet - 1], [x + 9 * s + ux, k.feet + uy], [x + ux - 7 * s, k.feet + uy + 2 * s]]);
        oval(c, '#281838', x + ux * 1.12, k.feet + uy * 1.15, 8 * s, 3 * s);
      }
    });
    c.globalAlpha = 1;
  });
  RANKS.forEach((k, row) => {
    for (let i = 0, n = Math.ceil((W + 200) / k.gap); i < n; i++) men.push({ k, row, i, who: (i * 2 + (i >> 1)) % 3, img: A.image(row === 3 ? trooper(A, i % 3, 0) : smallTrooper(A, k.h, 0, k.far, 0), 0, 0) });
  });
  A.live((c, f) => mist(c, f, { y: 224, h: 8, speed: 0.4, seed: 4, gap: 0.45, alpha: 0.4, cols: ['#5c3c4c', '#a06858', '#e0a074'], light: [0.8, -0.6] }));      // dust at their heels
  const pair = A.image(neighbours(A, 0), 99, 106);
  const old = A.image(veteran(A, 0), -24, 24);
  return {
    tick(t) {
      step = Math.floor(t / 105) % HERO_FRAMES; gone = t * 0.084;
      for (const m of men) {
        const w = m.row === 3 ? HERO_W : Math.ceil(74 * m.k.h / 105) + 4;
        m.img.setTexture(m.row === 3 ? trooper(A, m.who, step) : smallTrooper(A, m.k.h, step, m.k.far, m.row === 2 ? m.who : 0));
        const x = spot(m.k, m.i);
        m.img.setVisible(m.row < 3 || x > 62);      // the near men come out from behind the old man's head
        m.img.setPosition(Math.round(x - w / 2), m.k.feet - (m.row === 3 ? 113 : m.k.h));
      }
      pair.setTexture(neighbours(A, Math.floor(t / 130) % 4)).setPosition(99, 106 + (Math.sin(t / 800 + 2) > 0 ? 1 : 0));
      old.setTexture(veteran(A, t % 3700 > 3560 ? 1 : 0)).setPosition(-24, 24 + (Math.sin(t / 1100) > 0 ? 1 : 0));
      zoomTo(A, 1 + 0.07 * ease(t / 9000), 250, 120);
    }
  };
}

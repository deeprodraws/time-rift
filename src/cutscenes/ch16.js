// Chapter 16's opening as four animated shots: the fleet on the open sea, the
// pilot on deck, the great market of Calicut and the rift over the harbor.
// Original art, painted in code. See src/core/anime.js for the kit.

import { rift as riftWatch } from '../core/riftwatch.js';
import { W, H } from '../config.js';
import { rect, poly, oval, blob, curve, stroke, onto, rnd, wash } from '../core/anime.js';
import { cloud, landing } from './smoke.js';
import { hero, HERO_FRAMES, HERO_FOOT } from './heroes.js';
import { withReels, reel, beatOf } from './reel.js';

const ease = k => k <= 0 ? 0 : k >= 1 ? 1 : 1 - (1 - k) * (1 - k);
const zoomTo = (A, z, fx, fy) => A.layer.setScale(z).setPosition((1 - z) * fx, (1 - z) * fy);

// ---------------------------------------------------------------- shared pieces

// Curling foam on a sea that runs from the horizon to the bottom of the screen.
function swell(c, f, horizon, o = {}) {
  const r = rnd(o.seed ?? 5);
  for (let i = 0; i < (o.n ?? 46); i++) {
    const d = Math.pow(r(), 1.5), y = horizon + 4 + d * (o.depth ?? (H - horizon));
    const len = 8 + d * 90, speed = 0.4 + d * 2.6;
    const x = ((r() * (W + 200) + f * speed) % (W + 200)) - 100;
    const lift = (1 + d * 7) * Math.sin(f / 7 + i * 1.7);
    const pts = curve([[x, y], [x + len * 0.25, y - 2 - d * 4 - lift * 0.4], [x + len * 0.55, y + lift * 0.3], [x + len, y - d * 3]]);
    stroke(c, o.dark ?? '#0b7e9e', pts.map(([a, b]) => [a + 2, b + 2 + d * 5]), 1, 1 + d * 5);
    stroke(c, o.foam ?? '#d8fbf4', pts, 1 + d * 3, 1);
    if (d > 0.45 && i % 3 === 0) oval(c, o.foam ?? '#d8fbf4', x + len * 0.25, y - 4 - lift * 0.4, 3 + d * 5, 1 + d * 2);
  }
}

// A three-masted carrack seen a little from the front quarter.
function carrack(c, x, y, s, f, seed = 0) {
  const bob = Math.sin(f / 6 + seed) * 2.4 * s, lean = Math.sin(f / 8 + seed) * 1.5 * s;
  const P = pts => pts.map(([a, b]) => [x + a * s + (b < -20 ? lean * (-b / 60) : 0), y + b * s + bob]);
  const ink = '#2a1420';
  oval(c, '#0a6f90', x, y + 6 * s, 54 * s, 8 * s);
  for (const [mx, top] of [[-22, -66], [4, -86], [30, -58]]) stroke(c, '#4a2a1c', P([[mx, -12], [mx, top]]), Math.max(1, 3 * s), Math.max(1, 2 * s));
  stroke(c, ink, P([[-50, -18], [4, -86], [56, -16]]), 1);
  const sail = (mx, top, w, h) => {
    const puff = 6 + Math.sin(f / 4 + mx + seed) * 1.6;
    const shape = curve([[mx - w / 2, top], [mx, top - 3], [mx + w / 2, top], [mx + w / 2 + puff, top + h / 2], [mx + w / 2 - 1, top + h], [mx, top + h + 3], [mx - w / 2 + 1, top + h], [mx - w / 2 + puff, top + h / 2]], true, 5);
    poly(c, ink, P(shape).map(([a, b]) => [a + 1, b + 1]));
    poly(c, '#fdf1d4', P(shape));
    poly(c, '#e2c89c', P([[mx - w / 2, top], [mx - w / 4, top + 1], [mx - w / 4 + puff, top + h / 2], [mx - w / 4, top + h], [mx - w / 2 + 1, top + h], [mx - w / 2 + puff, top + h / 2]]));
    stroke(c, '#4a2a1c', P([[mx - w / 2 - 2, top], [mx + w / 2 + 2, top]]), Math.max(1, 2 * s));
    const cx = mx + puff * 0.8, cy = top + h / 2, a = Math.min(w, h) * 0.32, t = a * 0.3;
    poly(c, '#c8262c', P([[cx - t, cy - a], [cx + t, cy - a], [cx + t * 0.6, cy - t * 0.6], [cx + a, cy - t], [cx + a, cy + t], [cx + t * 0.6, cy + t * 0.6], [cx + t, cy + a], [cx - t, cy + a], [cx - t * 0.6, cy + t * 0.6], [cx - a, cy + t], [cx - a, cy - t], [cx - t * 0.6, cy - t * 0.6]]));
  };
  sail(-22, -58, 30, 30); sail(4, -54, 40, 36); sail(4, -76, 26, 17); sail(30, -50, 26, 26);
  const flag = k => Math.sin(f / 2 + k + seed) * 3;
  poly(c, '#c8262c', P([[4, -86], [18, -84 + flag(1)], [32, -86 + flag(2)], [18, -80 + flag(1)], [4, -81]]));
  const hull = curve([[-56, -24], [-44, -20], [-30, -12], [22, -12], [34, -22], [58, -26], [48, -4], [30, 8], [-28, 8], [-46, -4]], true, 4);
  poly(c, ink, P(hull).map(([a, b]) => [a, b + 2]));
  poly(c, '#8a5030', P(hull));
  poly(c, '#5e3020', P([[-46, -4], [48, -4], [30, 8], [-28, 8]]));
  stroke(c, '#d8a050', P([[-54, -20], [-30, -9], [24, -9], [56, -22]]), Math.max(1, 2 * s));
  stroke(c, '#3a1c18', P([[-48, -11], [-28, -2], [28, -2], [50, -13]]), Math.max(1, 1.5 * s));
  for (let i = -24; i <= 20; i += 11) rect(c, '#24101a', x + i * s, y - 6 * s + bob, Math.max(1, 3 * s), Math.max(1, 2 * s));
  stroke(c, '#e8fdf8', P(curve([[-58, 6], [-36, 2], [-10, 9], [20, 4], [44, 10], [66, 3]])), Math.max(1, 3 * s), 1);
  for (let i = 0; i < 8; i++) rect(c, '#f4fffc', x + (-44 + i * 12 + (f + i) % 4) * s, y + (8 + (i + f) % 3) * s + bob, Math.max(1, 2 * s), 1);
}

function gull(c, x, y, s, f, i) {
  const up = Math.sin(f / 2 + i * 2) * 4 * s;
  stroke(c, '#24405a', [[x - 9 * s, y - up], [x - 3 * s, y - 2 * s], [x, y]], 1, 2 * s);
  stroke(c, '#24405a', [[x, y], [x + 3 * s, y - 2 * s], [x + 9 * s, y - up]], 2 * s, 1);
  rect(c, '#fff8ec', x - 1, y, 3, 2);
}

// ---------------------------------------------------------------- people, big

const INK = '#24122a';

function eyes(c, x1, x2, y, blink, o = {}) {
  for (const x of [x1, x2]) {
    if (blink) { stroke(c, INK, [[x - 6, y + 1], [x, y + 3], [x + 6, y + 1]], 2); continue; }
    const look = o.look ?? 1, heavy = o.lid ? 1 : 0;
    oval(c, '#f4e8dc', x, y + 1, 6, 3.6);
    oval(c, o.iris ?? '#3a2418', x + look, y + 1, 3, 3.6);
    rect(c, INK, x + look - 1, y, 3, 3); rect(c, '#ffffff', x + look - 1, y, 1, 1);
    if (heavy) rect(c, o.lid, x - 7, y - 4, 15, 4);
    stroke(c, INK, [[x - 7, y + heavy], [x - 3, y - 3 + heavy * 3], [x + 3, y - 3 + heavy * 3], [x + 7, y - 1 + heavy]], 2);
    stroke(c, '#8a4c38', [[x - 4, y + 5], [x + 4, y + 5]], 1);
  }
}

// Vasco da Gama, chest up, on a 180 x 200 canvas.
function daGama(A, frame) {
  const [talk, blink, sway] = frame;
  return A.bake(`c16_gama_${talk}${blink}${sway}`, 180, 200, c => {
    const coat = curve([[14, 214], [24, 148], [46, 118], [72, 106], [108, 106], [136, 118], [158, 148], [168, 214]], true);
    poly(c, '#8c1c28', coat);
    onto(c, () => {
      poly(c, '#5c1220', [[96, 100], [180, 100], [180, 214], [118, 214]]);
      poly(c, '#b0303c', curve([[26, 160], [40, 130], [62, 114], [54, 150], [40, 214], [26, 214]], true));
      poly(c, '#c8922c', [[36, 126], [58, 114], [132, 196], [112, 210]]);
      poly(c, '#f0c050', [[36, 126], [46, 120], [120, 200], [112, 210]]);
      stroke(c, '#3a0a14', [[90, 112], [90, 214]], 2);
      for (let y = 128; y < 200; y += 17) { oval(c, '#c8922c', 98, y, 4, 4); rect(c, '#ffe48a', 96, y - 2, 2, 2); }
    });
    for (let i = 0; i < 7; i++) oval(c, i % 2 ? '#e8dcc8' : '#fff8ea', 61 + i * 10, 112 + Math.sin(i / 6 * Math.PI) * 9, 9, 8);
    oval(c, '#c8805c', 90 - 33, 74, 7, 10); oval(c, '#c8805c', 90 + 33, 74, 7, 10);
    const face = curve([[60, 52], [72, 38], [108, 38], [120, 52], [122, 76], [112, 100], [90, 112], [68, 100], [58, 76]], true);
    poly(c, '#eeb890', face);
    onto(c, () => poly(c, '#d0906c', [[104, 30], [126, 30], [126, 112], [100, 112], [112, 76]]));
    // hair and beard
    blob(c, '#3a2118', [[57, 50], [66, 52], [62, 76], [60, 92], [52, 74]]);
    blob(c, '#3a2118', [[123, 50], [114, 52], [118, 76], [120, 92], [128, 74]]);
    blob(c, '#452719', [[60, 80], [72, 84], [90, 80], [108, 84], [120, 80], [118, 106], [104, 126], [90, 134], [76, 126], [62, 106]]);
    for (let i = 0; i < 16; i++) { const x = 66 + i * 3.2; stroke(c, i % 3 ? '#2a150e' : '#6a4028', curve([[x, 92 + (i % 4) * 3], [x + 2, 106 + (i % 3) * 4], [x - 1, 118 + (i % 5) * 2]]), 2, 1); }
    // mouth, moustache, nose, eyes, brows
    if (talk) { blob(c, '#3a0c14', [[80, 93], [90, 91], [100, 93], [96, 103], [84, 103]]); oval(c, '#c8505a', 90, 101, 6, 2); }
    else stroke(c, '#2a100c', [[82, 97], [90, 96], [98, 97]], 2);
    blob(c, '#5a3420', [[90, 84], [104, 86], [116, 96], [104, 93], [90, 92], [76, 93], [64, 96], [76, 86]]);
    poly(c, '#e0a47c', [[89, 62], [95, 62], [100, 84], [92, 89], [84, 84]]);
    stroke(c, '#a8684c', [[96, 64], [100, 84], [92, 88]], 2);
    eyes(c, 74, 107, 68, blink);
    stroke(c, '#2a150e', [[64, 58], [74, 55], [85, 60]], 4, 3); stroke(c, '#2a150e', [[96, 60], [107, 55], [118, 58]], 3, 4);
    // the black cap
    blob(c, '#14101a', [[52, 46], [50, 26], [70, 12], [96, 10], [120, 18], [132, 32], [128, 46], [90, 40]]);
    blob(c, '#2c2430', [[58, 30], [74, 16], [96, 14], [106, 18], [80, 24], [64, 36]]);
    blob(c, '#14101f', [[46, 46], [66, 38], [92, 36], [120, 40], [138, 50], [112, 52], [90, 48], [66, 52], [50, 54]]);
    stroke(c, '#c8922c', curve([[54, 42], [90, 34], [126, 42]]), 3);
  }, { outline: true });
}

// The pilot from Malindi, pointing ahead, on a 220 x 200 canvas.
function pilot(A, frame) {
  const [talk, blink, sway] = frame;
  return A.bake(`c16_pilot_${talk}${blink}${sway}`, 220, 200, c => {
    // the robe
    poly(c, '#f6eede', curve([[18, 214], [30, 150], [50, 118], [78, 108], [112, 112], [134, 132], [146, 214]], true));
    onto(c, () => {
      poly(c, '#d8c8b8', [[100, 104], [150, 104], [150, 214], [112, 214]]);
      poly(c, '#1e8a86', [[108, 112], [128, 126], [62, 214], [36, 214]]);
      poly(c, '#3cb4a8', [[108, 112], [116, 118], [46, 214], [36, 214]]);
      stroke(c, '#c0ac98', curve([[58, 140], [54, 176], [44, 210]]), 3, 1);
      stroke(c, '#c0ac98', curve([[92, 156], [96, 184], [92, 214]]), 3, 1);
    });
    // head
    poly(c, '#8a5030', [[66, 96], [96, 96], [100, 116], [82, 124], [62, 116]]);
    oval(c, '#a0603c', 51, 76, 6, 9); oval(c, '#a0603c', 113, 76, 6, 9);
    const face = curve([[54, 54], [66, 40], [98, 40], [110, 54], [112, 78], [102, 100], [82, 110], [62, 100], [52, 78]], true);
    poly(c, '#b4734a', face);
    onto(c, () => poly(c, '#945834', [[96, 36], [116, 36], [116, 112], [92, 112], [102, 76]]));
    blob(c, '#24140e', [[55, 82], [66, 92], [82, 94], [98, 92], [109, 82], [103, 102], [82, 115], [61, 102]]);
    if (talk) { blob(c, '#3a0c14', [[72, 92], [82, 90], [94, 92], [89, 101], [76, 101]]); rect(c, '#fff4e4', 76, 92, 14, 3); }
    else { blob(c, '#fff4e4', [[72, 93], [82, 95], [94, 93], [88, 98], [76, 98]]); }
    stroke(c, '#24140e', curve([[64, 90], [82, 86], [101, 90]]), 4);
    stroke(c, '#7a4224', [[86, 64], [90, 80], [82, 83]], 2);
    eyes(c, 69, 98, 66, blink, { look: 2 });
    stroke(c, '#24140e', [[60, 55], [70, 52], [80, 56]], 3); stroke(c, '#24140e', [[88, 56], [99, 52], [108, 55]], 3);
    // turban and its loose end
    const w = sway ? 4 : 0;
    blob(c, '#e8dccc', [[54, 36], [36, 46 + w], [18, 42 - w], [6, 52 + w], [20, 58], [38, 58 - w], [56, 50]]);
    blob(c, '#fbf6ea', [[46, 54], [42, 30], [60, 12], [86, 8], [108, 16], [122, 34], [118, 54], [82, 44]]);
    for (const [a, b, d] of [[44, 40, 24], [48, 28, 16], [62, 18, 10]]) stroke(c, '#2c5aa0', curve([[a, b + 8], [80, d + 6], [118, b]]), 4);
    stroke(c, '#c8b8a8', curve([[46, 52], [82, 40], [118, 50]]), 3);
    oval(c, '#c8262c', 82, 34, 6, 7); rect(c, '#ff9a80', 79, 30, 2, 3);
    // the arm, out and pointing
    const lift = sway ? 2 : 0;
    blob(c, '#f6eede', [[104, 128], [134, 122], [164, 112 - lift], [170, 128 - lift], [140, 146], [108, 160]]);
    onto(c, () => stroke(c, '#d0c0ae', curve([[108, 154], [140, 138], [170, 124 - lift]]), 8, 4));
    stroke(c, '#1e8a86', [[163, 110 - lift], [171, 130 - lift]], 6);
    blob(c, '#b4734a', [[168, 112 - lift], [182, 108 - lift], [188, 114 - lift], [182, 126 - lift], [172, 128 - lift]]);
    stroke(c, '#b4734a', [[180, 111 - lift], [203, 103 - lift]], 6, 5);
    stroke(c, '#945834', [[176, 124 - lift], [188, 118 - lift]], 3);
  }, { outline: true });
}

// The market master, arms folded, not buying it. 180 x 200.
function master(A, frame) {
  const [, blink, sway] = frame;
  return A.bake(`c16_master_${blink}${sway}`, 180, 200, c => {
    const tilt = sway ? 3 : 0;
    poly(c, '#c8602c', curve([[20, 214], [30, 146], [54, 118], [90, 108], [126, 118], [150, 146], [160, 214]], true));
    onto(c, () => {
      poly(c, '#9a4020', [[104, 100], [180, 100], [180, 214], [120, 214]]);
      for (let x = 34; x < 160; x += 18) for (let y = 128 + (x % 36 ? 9 : 0); y < 200; y += 22) { oval(c, '#f4c04a', x, y, 3, 3); rect(c, '#fff0b0', x - 1, y - 1, 2, 2); }
    });
    poly(c, '#8a5030', [[76, 96], [104, 96], [110, 116], [90, 130], [70, 116]]);
    for (let i = 0; i < 9; i++) oval(c, '#ffd75e', 62 + i * 7, 116 + Math.sin(i / 8 * Math.PI) * 20, 3, 3);
    // folded arms
    blob(c, '#b8744c', [[40, 158], [96, 168], [140, 158], [144, 178], [96, 190], [44, 180]]);
    blob(c, '#a0603c', [[36, 176], [90, 160], [132, 170], [124, 188], [70, 190], [40, 196]]);
    stroke(c, '#ffd75e', [[118, 160], [122, 182]], 5); stroke(c, '#ffd75e', [[54, 170], [58, 192]], 5);
    // head
    oval(c, '#a8683f', 58 + tilt, 74, 7, 10); oval(c, '#a8683f', 122 + tilt, 74, 7, 10);
    oval(c, '#ffd75e', 57 + tilt, 86, 3, 4); oval(c, '#ffd75e', 123 + tilt, 86, 3, 4);
    const face = curve([[60, 52], [74, 38], [106, 38], [120, 52], [122, 78], [110, 100], [90, 108], [70, 100], [58, 78]].map(([a, b]) => [a + tilt, b]), true);
    poly(c, '#be7c50', face);
    onto(c, () => poly(c, '#9c5e38', [[104 + tilt, 34], [126 + tilt, 34], [126 + tilt, 110], [100 + tilt, 110], [110 + tilt, 74]]));
    stroke(c, '#7a4224', [[92 + tilt, 62], [98 + tilt, 82], [88 + tilt, 85]], 2);
    blob(c, '#2a160e', [[90, 88], [106, 90], [118, 82], [112, 96], [98, 96], [90, 93], [82, 96], [68, 96], [62, 82], [74, 90]].map(([a, b]) => [a + tilt, b]));
    stroke(c, '#3a0c14', [[82 + tilt, 100], [90 + tilt, 98], [99 + tilt, 101]], 2);
    eyes(c, 76 + tilt, 105 + tilt, 68, blink, { lid: '#be7c50', look: -2, ry: 6 });
    stroke(c, '#2a160e', [[65 + tilt, 58], [87 + tilt, 59]], 4); stroke(c, '#2a160e', [[94 + tilt, 55], [106 + tilt, 49], [118 + tilt, 55]], 4);
    blob(c, '#f4ead4', [[54, 50], [52, 28], [72, 14], [96, 12], [116, 20], [128, 36], [124, 52], [90, 40]].map(([a, b]) => [a + tilt, b]));
    for (const [y0, y1] of [[44, 24], [34, 16]]) stroke(c, '#c8262c', curve([[56 + tilt, y0], [90 + tilt, y1], [122 + tilt, y0]]), 5);
    stroke(c, '#d0c0a0', curve([[56 + tilt, 49], [90 + tilt, 38], [122 + tilt, 49]]), 3);
  }, { outline: true });
}

// Which face to show: talking flaps the mouth, and everyone blinks now and then.
const face = (t, talking, seed) => [talking && Math.floor(t / 130) % 2 ? 1 : 0, (t + seed * 700) % 3100 < 130 ? 1 : 0, Math.floor((t + seed * 300) / 420) % 2];

// ---------------------------------------------------------------- shot 1: the open sea

function voyage(A) {
  A.image(A.bake('c16_voyage_bg', W, H, c => {
    wash(c, ['#3f9ec0', '#7cd0cc', '#d8ecd0', '#ffe0bc'], 0, 96);
    const pale = ['#c8b8d0', '#f4e4e4', '#fffaf2'];
    cloud(c, 60, 52, 1.1, pale, 3); cloud(c, 196, 30, 0.7, pale, 8); cloud(c, 342, 58, 1.35, pale, 4); cloud(c, 462, 24, 0.9, pale, 12);
    cloud(c, 120, 88, 0.6, ['#d8a8b8', '#ffd8c8', '#fff0dc'], 6); cloud(c, 420, 90, 0.7, ['#d8a8b8', '#ffd8c8', '#fff0dc'], 9);
    wash(c, ['#b8ece0', '#46ccd0', '#14a8c4', '#0c86aa', '#0a6890'], 96, H);
    const r = rnd(11);
    for (let i = 0; i < 260; i++) { const d = r(); rect(c, d < 0.5 ? '#7adcd8' : '#0e90b0', r() * W, 98 + d * d * 170, 3 + d * 26, 1); }
    rect(c, '#e8fbf0', 0, 96, W, 1);
  }));
  const sea = A.live((c, f) => {
    swell(c, f, 96, { seed: 5, n: 34 });
    carrack(c, 408, 116, 0.34, f, 9);
    carrack(c, 62, 126, 0.46, f, 4);
    carrack(c, 344, 152, 0.82, f, 2);
    carrack(c, 190, 188, 1.42, f, 0);
    swell(c, f, 176, { seed: 21, n: 12, depth: 96 });
    for (let i = 0; i < 5; i++) gull(c, ((i * 118 + f * (1.6 + i * 0.3)) % 560) - 40, 36 + (i * 29) % 54 + Math.sin(f / 9 + i) * 5, 0.8 + (i % 3) * 0.3, f, i);
  });
  return { tick(t) { zoomTo(A, 1 + ease(t / 11000) * 0.14, 200, 150); void sea; } };
}

// ---------------------------------------------------------------- shot 2: on deck

function deck(A) {
  A.image(A.bake('c16_deck_sky', W, H, c => {
    wash(c, ['#2f86b8', '#6cc4cc', '#cfead2', '#ffdcae'], 0, 168);
    wash(c, ['#57c8cc', '#159ab8', '#0c6c90'], 168, H);
    rect(c, '#e8fbf0', 0, 168, W, 1);
  }));
  const clouds = A.image(A.bake('c16_deck_clouds', 720, 170, c => {
    const pale = ['#c0b4d0', '#f2e6e8', '#fffcf4'];
    [[60, 70, 1.2, 2], [210, 40, 0.8, 5], [330, 112, 1.5, 7], [470, 56, 1, 13], [590, 118, 1.2, 17], [680, 36, 0.7, 19]].forEach(([x, y, s, k]) => cloud(c, x, y, s, pale, k));
    // the coast of India, a long blue shape on the horizon
    poly(c, '#4a7a9a', curve([[380, 170], [420, 156], [462, 160], [500, 142], [548, 155], [600, 148], [660, 170]]));
    poly(c, '#35607e', curve([[470, 170], [510, 160], [560, 164], [610, 170]]));
  }));
  A.live((c, f) => {
    swell(c, f, 170, { seed: 31, n: 22, depth: 30, foam: '#c4f4ee' });
    // the great sail filling with the monsoon
    const puff = Math.sin(f / 7) * 5;
    const sail = curve([[-30, -6], [60, 8], [132, 6], [150 + puff, 70], [136 + puff * 0.6, 140], [116, 176], [50, 160 + puff], [-30, 178]], true, 7);
    poly(c, INK, sail.map(([a, b]) => [a + 2, b + 2])); poly(c, '#fbeed0', sail);
    onto(c, () => {
      blob(c, '#e4c898', [[-30, -10], [20, 6], [38 + puff, 80], [18, 160], [-30, 180]]);
      stroke(c, '#d8b880', curve([[70, 8], [96 + puff, 80], [78, 164]]), 3);
      poly(c, '#c8262c', [[48, 34], [76, 34], [72, 68], [106, 62], [106, 92], [72, 86], [76, 126], [48, 126], [52, 86], [18, 92], [18, 62], [52, 68]].map(([a, b]) => [a + puff * 0.5, b]));
    });
    stroke(c, '#5a3420', [[-10, 4], [160, 4]], 7);
    stroke(c, '#5a3420', [[150, -6], [150, 214]], 9);
    stroke(c, '#8a5a34', [[147, -6], [147, 214]], 2);
    for (const [a, b] of [[[150, 8], [222, 208]], [[150, 8], [196, 208]], [[414, -4], [478, 208]], [[414, -4], [446, 208]]]) stroke(c, '#3a2418', [a, b], 1);
    for (let k = 1; k < 8; k++) stroke(c, '#3a2418', [[414 + k * 4.08, -4 + k * 27], [414 + k * 8.15, -4 + k * 27]], 1);
    for (let i = 0; i < 4; i++) gull(c, ((i * 150 + f * 2) % 560) - 40, 30 + i * 22, 0.7, f, i);
  });
  const rail = A.bake('c16_deck_rail', W, 90, c => {
    for (let x = 14; x < W; x += 34) { poly(c, '#7a4a2a', [[x, 22], [x + 12, 22], [x + 15, 74], [x - 3, 74]]); rect(c, '#a86e40', x + 2, 22, 3, 50); }
    rect(c, '#8a5430', 0, 8, W, 16); rect(c, '#c08850', 0, 8, W, 4); rect(c, '#5a3020', 0, 20, W, 4);
    rect(c, '#6a3c24', 0, 70, W, 20); rect(c, '#9a6438', 0, 70, W, 3);
    for (let x = 0; x < W; x += 58) rect(c, '#4a2818', x, 73, 2, 17);
  }, { outline: true });
  const railImg = A.image(rail, 0, 196);
  const gama = A.image(daGama(A, [0, 0, 0]), 112, 76);
  const guide = A.image(pilot(A, [0, 0, 0]), 252, 74);
  return {
    tick(t, say) {
      const rock = Math.sin(t / 900);
      clouds.x = -((t * 0.008) % 240);
      gama.setTexture(daGama(A, face(t, false, 0))).setPosition(112 - 30 * (1 - ease(t / 700)), 76 + rock * 2);
      guide.setTexture(pilot(A, face(t, say.talking, 1))).setPosition(252 + 40 * (1 - ease(t / 900)), 74 - rock * 2);
      railImg.y = 196 + rock;
      zoomTo(A, 1.02 + ease(t / 9000) * 0.09, 300, 120);
    }
  };
}

// ---------------------------------------------------------------- shot 3: the market

function market(A) {
  A.image(A.bake('c16_market_sky', W, H, c => {
    wash(c, ['#3a96b4', '#7ed0c4', '#d4f0d4'], 0, 210);
    cloud(c, 236, 60, 1.6, ['#c4b0cc', '#f6e6e4', '#fffaf0'], 5); cloud(c, 290, 140, 1.1, ['#c4b0cc', '#f6e6e4', '#fffaf0'], 15);
    wash(c, ['#d8906a', '#b86a4c', '#8a4838'], 206, H);
  }));
  A.image(A.bake('c16_market_town', W, H, c => {
    // palms behind the roofs
    const palm = (x, y, s) => {
      stroke(c, '#7a5030', curve([[x + 8 * s, y + 90 * s], [x - 2 * s, y + 40 * s], [x, y]]), 6 * s, 4 * s);
      for (const [dx, dy] of [[-42, 14], [-34, -10], [-8, -24], [26, -20], [44, -2], [38, 22]]) {
        stroke(c, '#1f6a48', curve([[x, y], [x + dx * s * 0.55, y + dy * s - 10 * s], [x + dx * s, y + dy * s + 4 * s]]), 9 * s, 1);
        stroke(c, '#3c9a5c', curve([[x, y - 2], [x + dx * s * 0.55, y + dy * s - 13 * s], [x + dx * s, y + dy * s + 2 * s]]), 3 * s, 1);
      }
    };
    palm(178, 92, 1); palm(302, 112, 0.8);
    // a far row of houses
    for (const [x, y, w, col] of [[150, 160, 62, '#e8d0a8'], [206, 172, 54, '#c87850'], [256, 158, 70, '#eadcc0']]) {
      rect(c, col, x, y, w, 52); poly(c, '#9a3c2c', [[x - 8, y], [x + w / 2, y - 22], [x + w + 8, y]]);
      for (let i = x + 8; i < x + w - 8; i += 18) { rect(c, '#4a2830', i, y + 14, 8, 14); }
    }
    // the near house on the left, rising away from us
    poly(c, '#b4543c', [[-4, -4], [132, 34], [164, 214], [-4, 250]]);
    onto(c, () => { for (let i = 0; i < 26; i++) { stroke(c, '#9a4030', [[-4, i * 11 - 8], [170, i * 7.2 + 28]], 1); for (let x = (i % 2) * 14; x < 170; x += 28) rect(c, '#9a4030', x, i * 11 - 6 + x * -0.14, 1, 9); } });
    const tiled = (a, b, drop, col) => {       // an overhanging tiled roof along the edge a-b
      poly(c, col, [a, b, [b[0] + 14, b[1] + drop * 0.7], [a[0], a[1] + drop]]);
      for (let k = 0; k <= 1; k += 0.07) { const x = a[0] + (b[0] - a[0]) * k, y = a[1] + (b[1] - a[1]) * k; stroke(c, '#6a2a24', [[x, y], [x + 9 * k + 2, y + drop * (1 - k * 0.3)]], 3); }
      stroke(c, '#e88a5a', [a, b], 4);
      for (let k = 0.03; k <= 1; k += 0.07) oval(c, '#d87048', a[0] + (b[0] - a[0]) * k + 9 * k + 2, a[1] + (b[1] - a[1]) * k + drop * (1 - k * 0.3), 3, 3);
    };
    tiled([-6, 2], [134, 44], 24, '#a8442c');
    tiled([-6, 110], [148, 122], 20, '#a8442c');
    for (let i = 0; i < 4; i++) {       // carved shutters upstairs
      const x = 10 + i * 33, y = 44 + i * 9, h = 46 - i * 4;
      poly(c, '#5a2c20', [[x, y], [x + 22, y + 6], [x + 24, y + h + 4], [x + 1, y + h]]);
      poly(c, '#2a1420', [[x + 4, y + 6], [x + 19, y + 10], [x + 20, y + h - 3], [x + 5, y + h - 6]]);
      stroke(c, '#c89050', [[x + 11, y + 8], [x + 12, y + h - 5]], 2); stroke(c, '#c89050', [[x + 5, y + h / 2], [x + 20, y + h / 2 + 4]], 2);
    }
    for (let i = 0; i < 12; i++) stroke(c, '#6a3820', [[4 + i * 13, 86 + i * 2.4], [6 + i * 13, 106 + i * 1.4]], 4);
    stroke(c, '#8a5230', [[-4, 84], [150, 112]], 6);
    // the whitewashed merchant house on the right
    poly(c, '#f0e2c4', [[316, 222], [344, 56], [484, 6], [484, 260]]);
    onto(c, () => poly(c, '#d4bc9c', [[316, 222], [344, 56], [368, 46], [346, 226]]));
    tiled([484, -4], [336, 60], 26, '#b04a30');
    tiled([484, 108], [326, 128], 20, '#2c7a6a');
    for (let i = 0; i < 4; i++) { const x = 352 + i * 31, y = 82 - i * 8; blob(c, '#5a3020', [[x, y + 30], [x + 1, y + 6], [x + 10, y - 2], [x + 20, y + 4], [x + 21, y + 26]]); blob(c, '#24304a', [[x + 4, y + 26], [x + 5, y + 9], [x + 10, y + 4], [x + 17, y + 8], [x + 17, y + 24]]); }
    blob(c, '#4a2818', [[356, 232], [356, 168], [384, 150], [414, 164], [416, 240]]);
    blob(c, '#24141c', [[364, 232], [364, 172], [385, 160], [406, 170], [408, 238]]);
    for (let i = 0; i < 7; i++) poly(c, i % 2 ? '#f6ecd4' : '#d8562c', [[330 + i * 22, 140 - i * 2.4], [352 + i * 22, 137 - i * 2.4], [346 + i * 22, 160 - i * 1.6], [322 + i * 22, 163 - i * 1.6]]);
    // paving
    for (let i = -8; i <= 8; i++) stroke(c, '#8a4838', [[240 + i * 24, 210], [240 + i * 86, H]], 1);
    for (const y of [214, 224, 240, 262]) rect(c, '#8a4838', 0, y, W, 1);
  }, { outline: true }));
  A.live((c, f) => {
    // strings of flags across the street
    const cols = ['#ffb43c', '#e0404c', '#28a0a0', '#fff0d0', '#6a54b0'];
    [[118, 40, 352, 52, 24], [146, 96, 336, 108, 16]].forEach(([x0, y0, x1, y1, sag], n) => {
      const at = k => [x0 + (x1 - x0) * k, y0 + (y1 - y0) * k + Math.sin(k * Math.PI) * sag + Math.sin(f / 5 + k * 7 + n) * 1.5];
      const line = []; for (let k = 0; k <= 1.001; k += 0.05) line.push(at(k));
      stroke(c, '#3a2418', line, 1);
      for (let i = 0; i < 13; i++) {
        const [x, y] = at((i + 0.3) / 13), sw = Math.sin(f / 3 + i * 1.3 + n * 2) * 3, h = 15 - n * 4;
        poly(c, INK, [[x - 1, y], [x + 12 - n * 3, y], [x + 5 + sw, y + h + 2]]);
        poly(c, cols[(i + n * 2) % 5], [[x, y + 1], [x + 11 - n * 3, y + 1], [x + 5 + sw, y + h]]);
      }
    });
    // brass lamps swinging from the eaves
    for (const [x, y, p] of [[96, 134, 0], [132, 140, 2], [334, 150, 4]]) {
      const sw = Math.sin(f / 6 + p) * 3;
      stroke(c, '#3a2418', [[x, y - 14], [x + sw, y]], 1);
      oval(c, INK, x + sw, y + 6, 7, 8); oval(c, '#e8a830', x + sw, y + 6, 6, 7); oval(c, '#fff4b0', x + sw - 2, y + 4, 2, 3); rect(c, '#8a5a20', x + sw - 6, y - 1, 12, 3);
    }
  });
  const boss = A.image(master(A, [0, 0, 0]), 214, 82);
  const gama = A.image(daGama(A, [0, 0, 0]), 54, 92);
  // near things, big, to frame the picture
  A.image(A.bake('c16_market_front', W, H, c => {
    const sack = (x, y, w, h, spice, hi) => {
      blob(c, '#c8a068', [[x - w, y + h], [x - w * 0.92, y], [x - w * 0.5, y - 6], [x + w * 0.5, y - 6], [x + w * 0.92, y], [x + w, y + h]]);
      stroke(c, '#a07c4c', curve([[x - w * 0.4, y + 8], [x - w * 0.55, y + h * 0.7], [x - w * 0.5, y + h]]), 3, 1);
      oval(c, '#e8c890', x, y - 2, w * 0.82, 8);
      blob(c, spice, [[x - w * 0.7, y - 1], [x - w * 0.3, y - 14], [x, y - 19], [x + w * 0.4, y - 12], [x + w * 0.7, y - 1], [x, y + 3]]);
      const r = rnd(x);
      for (let i = 0; i < 40; i++) rect(c, r() > 0.5 ? hi : '#6a3418', x + (r() - 0.5) * w, y - 14 + r() * 14, 2, 2);
    };
    sack(16, 184, 34, 90, '#e8a820', '#ffe070');
    sack(72, 210, 28, 64, '#c43c28', '#ff8a60');
    // a porter's back, close to us
    blob(c, '#2c7a4c', [[372, 280], [380, 200], [408, 168], [446, 158], [486, 172], [496, 280]]);
    onto(c, () => {
      poly(c, '#1c5838', [[440, 150], [500, 150], [500, 280], [452, 280]]);
      for (const [x, y] of [[398, 214], [430, 190], [424, 246], [462, 224], [390, 258], [466, 182]]) for (const [dx, dy] of [[0, -6], [6, 0], [0, 6], [-6, 0]]) oval(c, '#c8f0c0', x + dx, y + dy, 2.5, 2.5);
    });
    // the head, sized to match the shoulders
    const K = 1.4, X = x => 434 + (x - 434) * K, Y = y => 178 + (y - 178) * K;
    const Q = pts => pts.map(([a, b]) => [X(a), Y(b)]);
    oval(c, '#8a5030', X(434), Y(156), 24 * K, 22 * K);
    oval(c, '#a0603c', X(409), Y(160), 5 * K, 8 * K); oval(c, '#ffd75e', X(408), Y(170), 3, 4);
    blob(c, '#24140e', Q([[414, 162], [424, 166], [434, 164], [444, 166], [456, 162], [456, 172], [446, 182], [424, 182], [414, 172]]));
    poly(c, '#8a5030', Q([[433, 150], [437, 150], [440, 162], [430, 162]]));
    stroke(c, '#5a2c18', Q([[436, 152], [440, 162], [433, 164]]), 2);
    eyes(c, X(424), X(446), Y(154), false, { look: -2 });
    stroke(c, '#24140e', Q([[415, 147], [430, 146]]), 3); stroke(c, '#24140e', Q([[439, 146], [454, 147]]), 3);
    stroke(c, '#5a241c', Q([[429, 170], [435, 169], [441, 170]]), 2);
    blob(c, '#e04850', Q([[408, 146], [412, 122], [434, 112], [458, 124], [462, 146], [436, 140]]));
    stroke(c, '#ffb0a0', curve(Q([[412, 134], [434, 122], [458, 134]])), 5);
  }, { outline: true }));
  const petals = A.live((c, f) => {
    const r = rnd(77);
    for (let i = 0; i < 40; i++) {
      const x = (r() * 520 + f * (0.8 + r())) % 520 - 20, y = (r() * 300 + f * (1.2 + r() * 1.6)) % 300 - 20;
      rect(c, ['#ffb43c', '#ff7888', '#fff0d0'][i % 3], x + Math.sin(f / 5 + i) * 4, y, (f + i) % 8 < 4 ? 3 : 1, 2);
    }
  });
  return {
    tick(t, say) {
      gama.setTexture(daGama(A, face(t, say.talking, 0))).setPosition(54, 92 + Math.sin(t / 700) * 1.5);
      boss.setTexture(master(A, [0, (t % 2600) < 160 ? 1 : 0, Math.floor(t / 650) % 2])).setPosition(214, 82);
      // look up at the roofs, then come down to the people
      const k = ease(t / 3200);
      A.layer.setScale(1.22 - 0.22 * k).setPosition(-52 * (1 - k), 0);
      void petals;
    }
  };
}

// ---------------------------------------------------------------- shot 4: the rift

function rift(A) {
  A.image(A.bake('c16_rift_bg', W, H, c => {
    wash(c, ['#0c0a2c', '#231856', '#5a2e80', '#b04c8c', '#f08a78'], 0, 164);
    const r = rnd(4);
    for (let i = 0; i < 130; i++) rect(c, r() > 0.8 ? '#fff4d0' : '#a89cd8', r() * W, r() * r() * 110, r() > 0.93 ? 2 : 1, 1);
    const dusk = ['#2c1c50', '#7a3c78', '#d0708c'];
    cloud(c, 54, 92, 1.3, dusk, 2); cloud(c, 430, 74, 1.4, dusk, 9); cloud(c, 380, 132, 0.9, dusk, 14); cloud(c, 110, 140, 0.8, dusk, 22);
    poly(c, '#24143c', curve([[-10, 166], [40, 132], [86, 146], [130, 156], [170, 166]]));
    poly(c, '#24143c', curve([[310, 166], [356, 150], [404, 134], [452, 144], [490, 166]]));
    for (const [x, y] of [[20, 150], [58, 144], [98, 154], [372, 150], [414, 144], [446, 152]]) { rect(c, '#1a0e30', x, y, 26, 18); poly(c, '#1a0e30', [[x - 5, y], [x + 13, y - 11], [x + 31, y]]); rect(c, '#ffc860', x + 8, y + 6, 3, 4); rect(c, '#ffc860', x + 17, y + 6, 3, 4); }
    for (const x of [140, 152, 330, 346]) { rect(c, '#1a0e30', x, 122, 2, 44); poly(c, '#1a0e30', [[x - 9, 130], [x + 11, 130], [x + 8, 148], [x - 6, 148]]); poly(c, '#1a0e30', [[x - 14, 164], [x + 16, 164], [x + 10, 174], [x - 8, 174]]); }
    wash(c, ['#7a3c78', '#2c1c58', '#140e34'], 166, 212);
    wash(c, ['#8a5a68', '#5a3450', '#2c1830'], 210, H);
    stroke(c, '#d8a8c0', curve([[-4, 212], [80, 208], [170, 214], [260, 209], [350, 215], [420, 209], [484, 213]]), 3);
    for (let i = 0; i < 90; i++) rect(c, r() > 0.5 ? '#9a6a74' : '#3c2038', r() * W, 218 + r() * 50, 2 + r() * 3, 1);
  }));
  const CX = 240, CY = 76;
  let now = 0;
  A.live((c, f) => {
    const open = ease((now - 300) / 900);
    riftWatch.saw(open);
    if (open <= 0) return;
    const half = 44 * open, tall = 68 * Math.min(1, open * 1.4);
    const tear = k => {
      const pts = [];
      for (let i = 0; i <= 10; i++) { const y = -1 + i / 5; pts.push([CX + (1 - y * y) * half * k + ((i % 2) * 7 - 3) * k + Math.sin(f / 2 + i) * 2, CY + y * tall * k]); }
      for (let i = 10; i >= 0; i--) { const y = -1 + i / 5; pts.push([CX - (1 - y * y) * half * k + ((i % 2) * -6 + 3) * k + Math.sin(f / 2 + i * 2) * 2, CY + y * tall * k]); }
      return pts;
    };
    // wind drawn into the tear, long curved brush strokes
    for (let i = 0; i < 22; i++) {
      const rad = 44 + (i * 23) % 130, a0 = f * (0.06 + (i % 5) * 0.012) + i * 1.9, arc = 0.5 + (i % 4) * 0.25;
      const shrink = ((f * 2 + i * 31) % 60) / 60, R = (rad * (1.25 - shrink * 0.5)) * open;
      const pts = [];
      for (let k = 0; k <= 8; k++) { const a = a0 + arc * k / 8; pts.push([CX + Math.cos(a) * R * 1.45, CY + Math.sin(a) * R * 0.62]); }
      stroke(c, ['#5a48a8', '#8a68d0', '#b89cf0', '#e8dcff'][i % 4], pts, 1, 2 + (i % 4));
    }
    poly(c, '#6a34b0', tear(1.3)); poly(c, '#b070ff', tear(1.12)); poly(c, '#e0c4ff', tear(0.92)); poly(c, '#fffaff', tear(0.66));
    oval(c, '#e8d8ff', CX, CY, 10 * open, 26 * open);
    for (let i = 0; i < 16; i++) {     // splinters of time
      const k = ((f * 1.4 + i * 13) % 50) / 50, a = i * 2.4 + f / 14, R = (150 - k * 140) * open;
      const x = CX + Math.cos(a) * R * 1.4, y = CY + Math.sin(a) * R * 0.7, s = 2 + (i % 3) * 2;
      poly(c, i % 3 ? '#c8a8ff' : '#fff4c0', [[x, y - s], [x + s * 0.7, y], [x, y + s], [x - s * 0.7, y]]);
    }
    for (let i = 0; i < 14; i++) {     // its light on the water
      const y = 170 + i * 3, w = (50 - i * 2 + Math.sin(f / 2 + i) * 12) * open;
      rect(c, i % 2 ? '#b080f0' : '#f0d8ff', CX - w / 2 + Math.sin(f / 3 + i * 2) * 5, y, w, 1);
    }
  });
  const names = ['knight', 'archer', 'mage', 'healer'], spots = [96, 168, 264, 336], facing = [1, 1, -1, -1];
  const shade = names.map((n, i) => A.add(A.scene.add.ellipse(spots[i] + 40, 216, 46, 8, 0x0c0620, 0.55).setAlpha(0)));
  const heroes = names.map((n, i) => A.image(hero(A, n, facing[i], 0), spots[i] - 8, -130));
  A.live((c, f) => {
    for (let i = 0; i < 4; i++) {
      landing(c, (now - (1700 + i * 190)) / 700, spots[i] + 40, 217, { cols: ['#4c2c50', '#84587c', '#c89aa8', '#f4d4d0'] });
    }
  });
  let shook = false;
  return {
    tick(t) {
      now = t;
      heroes.forEach((h, i) => {
        const k = Math.max(0, Math.min(1, (t - (1300 + i * 190)) / 420));
        const land = k >= 1 ? Math.max(0, 1 - (t - (1720 + i * 190)) / 160) * 5 : 0;
        h.setTexture(hero(A, names[i], facing[i], (Math.floor(t / 110) + i * 2) % HERO_FRAMES)).setY(-130 + (344 - HERO_FOOT) * k * k + land);
        shade[i].setAlpha(k);
      });
      if (!shook && t > 700) { shook = true; A.scene.cameras.main.flash(350, 200, 170, 255); A.scene.cameras.main.shake(600, 0.008); }
      zoomTo(A, 1.16 - 0.16 * ease(t / 4000), 240, 70);
    }
  };
}

// ---------------------------------------------------------------- ending 1: Nagasaki Bay

// The shogun's officer with a closed fan, chest up, 180 x 200.
function officer(A, frame) {
  const [talk, blink] = frame;
  return A.bake(`c16_officer_${talk}${blink}`, 180, 200, c => {
    poly(c, '#2a3454', curve([[18, 214], [28, 150], [50, 120], [90, 110], [130, 120], [152, 150], [162, 214]], true));
    onto(c, () => {
      poly(c, '#1a2038', [[108, 100], [180, 100], [180, 214], [122, 214]]);
      poly(c, '#e8e0d0', [[68, 112], [90, 156], [112, 112], [104, 110], [90, 136], [76, 110]]);
      poly(c, '#7a2c34', [[72, 108], [90, 142], [108, 108], [100, 106], [90, 126], [80, 106]]);
      for (const x of [48, 132]) { oval(c, '#e8e0d0', x, 150, 8, 8); oval(c, '#2a3454', x, 150, 4, 4); }
    });
    // stiff shoulders of the formal vest
    poly(c, '#58688c', [[74, 112], [6, 134], [30, 154], [62, 214], [82, 214], [86, 140]]);
    poly(c, '#46547a', [[106, 112], [174, 134], [150, 154], [118, 214], [98, 214], [94, 140]]);
    poly(c, '#c88c5c', [[78, 92], [102, 92], [104, 112], [90, 124], [76, 112]]);
    oval(c, '#dca070', 58, 74, 6, 10); oval(c, '#dca070', 122, 74, 6, 10);
    const face = curve([[60, 48], [72, 34], [108, 34], [120, 48], [121, 76], [110, 98], [90, 108], [70, 98], [59, 76]], true);
    poly(c, '#e8b484', face);
    onto(c, () => poly(c, '#c89064', [[106, 28], [126, 28], [126, 110], [100, 110], [112, 74]]));
    // shaved crown, side hair and the folded topknot
    blob(c, '#1c141c', [[56, 40], [66, 38], [64, 60], [66, 76], [56, 70]]);
    blob(c, '#1c141c', [[124, 40], [114, 38], [116, 60], [114, 76], [124, 70]]);
    stroke(c, '#d8a478', curve([[66, 40], [90, 30], [114, 40]]), 3);
    blob(c, '#1c141c', [[82, 34], [84, 22], [90, 16], [98, 22], [96, 34]]);
    stroke(c, '#1c141c', [[90, 24], [90, 44]], 7, 5); rect(c, '#e8e0d0', 85, 24, 10, 3);
    if (talk) blob(c, '#3a0c14', [[82, 90], [90, 88], [98, 90], [95, 98], [85, 98]]);
    else stroke(c, '#5a241c', [[82, 93], [90, 91], [98, 93]], 2);
    stroke(c, '#a86c48', [[91, 62], [96, 80], [88, 82]], 2);
    eyes(c, 76, 104, 66, blink, { lid: '#e8b484', ry: 5, look: 0 });
    stroke(c, '#1c141c', [[64, 57], [74, 56], [86, 60]], 4, 3); stroke(c, '#1c141c', [[94, 60], [106, 56], [116, 57]], 3, 4);
    // hand and closed fan
    stroke(c, '#c8922c', [[44, 196], [98, 148]], 9, 6); stroke(c, '#f4e4b8', [[46, 192], [96, 148]], 3, 2);
    blob(c, '#dca070', [[50, 172], [72, 162], [80, 176], [68, 190], [52, 188]]);
    for (let i = 0; i < 3; i++) stroke(c, '#a86c48', [[58 + i * 6, 170 - i * 3], [66 + i * 6, 182 - i * 3]], 2);
  }, { outline: true });
}

function harbor(A) {
  A.image(A.bake('c16_harbor_bg', W, H, c => {
    wash(c, ['#38407a', '#a0608c', '#f09060', '#ffd07c'], 0, 132);
    const dusk = ['#8a4c80', '#e08890', '#ffd0a0'];
    cloud(c, 80, 44, 1.2, dusk, 3); cloud(c, 250, 70, 0.8, dusk, 7); cloud(c, 400, 36, 1.4, dusk, 11); cloud(c, 180, 112, 0.6, dusk, 16);
    oval(c, '#ffe8a8', 190, 122, 26, 26); oval(c, '#fff8d8', 190, 122, 18, 18);
    // the hills that close the bay
    poly(c, '#6a3c70', curve([[-10, 136], [30, 92], [78, 108], [120, 80], [160, 120], [190, 136]]));
    poly(c, '#4a2c60', curve([[220, 136], [280, 104], [330, 116], [380, 70], [430, 100], [490, 84], [490, 136]]));
    wash(c, ['#e89870', '#8a5480', '#3c3468', '#221c48'], 134, H);
    const r = rnd(8);
    for (let i = 0; i < 200; i++) { const d = r(); rect(c, d < 0.5 ? '#c87884' : '#2c2858', r() * W, 137 + d * d * 130, 3 + d * 22, 1); }
    // town along the far shore
    for (let x = 300; x < 476; x += 25) { rect(c, '#2c1c40', x, 124, 21, 13); poly(c, '#1c1030', [[x - 3, 125], [x + 10, 115], [x + 25, 125]]); rect(c, '#ffc860', x + 8, 128, 4, 4); }
  }));
  A.image(A.bake('c16_harbor_island', 250, 110, c => {
    // the little fan-shaped island, its warehouses and its one bridge
    poly(c, '#8a7068', curve([[30, 62], [80, 46], [150, 46], [200, 62], [182, 80], [120, 70], [52, 80]], true));
    poly(c, '#5a4450', curve([[52, 80], [120, 70], [182, 80], [200, 62], [198, 72], [182, 90], [120, 80], [52, 90], [32, 70], [30, 62]], true));
    for (const [x, y, w] of [[62, 40, 34], [102, 34, 40], [150, 42, 30]]) {
      rect(c, '#e8d8c0', x, y, w, 22); poly(c, '#34304c', [[x - 5, y + 1], [x + w / 2, y - 14], [x + w + 5, y + 1]]);
      for (let i = x + 5; i < x + w - 5; i += 11) rect(c, '#ffc860', i, y + 7, 5, 8);
    }
    for (let x = 36; x < 196; x += 9) stroke(c, '#3a2430', [[x, 66 + Math.abs(x - 116) * -0.1 + 8], [x, 60 + Math.abs(x - 116) * -0.1 + 8]], 2);
    stroke(c, '#3a2430', [[120, 14], [120, 44]], 2);
    rect(c, '#c8262c', 121, 14, 18, 4); rect(c, '#fff0d8', 121, 18, 18, 4); rect(c, '#2c4a9a', 121, 22, 18, 4);
    stroke(c, '#8a5a3c', curve([[196, 68], [220, 56], [250, 66]]), 7);
    for (let x = 202; x < 250; x += 11) stroke(c, '#4a2c24', [[x, 60], [x, 80]], 3);
  }, { outline: true }), 176, 120);
  A.live((c, f) => {
    for (let i = 0; i < 16; i++) {       // the sun on the water
      const y = 140 + i * 6, w = 40 - i + Math.sin(f / 3 + i * 1.9) * 12;
      rect(c, i % 2 ? '#ffd07c' : '#fff0c0', 190 - w / 2 + Math.sin(f / 4 + i) * 6, y, w, 1 + (i > 8 ? 1 : 0));
    }
    swell(c, f, 160, { seed: 61, n: 14, foam: '#f4c0b8', dark: '#2a2458' });
    carrack(c, 96, 168, 0.66, f, 3);    // sailing away
    for (let i = 0; i < 4; i++) gull(c, ((i * 130 + f * 1.3) % 560) - 40, 40 + (i * 23) % 50, 0.7, f, i);
  });
  const man = A.image(officer(A, [0, 0]), 292, 82);
  return {
    tick(t, say) {
      man.setTexture(officer(A, face(t, say.talking, 2).slice(0, 2))).setPosition(292 + 50 * (1 - ease((t - 1600) / 900)), 82 + Math.sin(t / 800));
      man.setAlpha(ease((t - 1600) / 600));
      zoomTo(A, 1.14 - 0.12 * ease(t / 9000), 170, 130);
    }
  };
}

// ---------------------------------------------------------------- ending 2: the rift closes

function seal(A) {
  A.image(A.bake('c16_seal_bg', W, H, c => {
    wash(c, ['#060822', '#121c4a', '#28447a', '#5a7ca4'], 0, 164);
    const r = rnd(12);
    for (let i = 0; i < 200; i++) rect(c, r() > 0.8 ? '#fff4d0' : '#8894d8', r() * W, r() * r() * 150, r() > 0.94 ? 2 : 1, 1);
    const night = ['#101a44', '#243460', '#4a6090'];
    cloud(c, 70, 118, 1.2, night, 5); cloud(c, 410, 104, 1.4, night, 10);
    oval(c, '#f4f0d0', 70, 46, 20, 20); oval(c, '#121c4a', 80, 40, 17, 17);
    poly(c, '#0e1434', curve([[-10, 166], [50, 126], [100, 148], [160, 134], [200, 166]]));
    poly(c, '#0e1434', curve([[290, 166], [350, 140], [400, 150], [450, 120], [490, 166]]));
    wash(c, ['#3c5c8c', '#182a58', '#0a1230'], 164, 214);
    wash(c, ['#3a3458', '#241c3c', '#140f26'], 212, H);
    stroke(c, '#a8c0e0', curve([[-4, 214], [90, 210], [200, 216], [300, 210], [400, 215], [484, 211]]), 2);
    for (let i = 0; i < 90; i++) rect(c, r() > 0.5 ? '#54487a' : '#181030', r() * W, 220 + r() * 48, 2 + r() * 3, 1);
  }));
  const CX = 240, CY = 72;
  let now = 0;
  A.live((c, f) => {
    const gone = ease((now - 1100) / 1500), open = 1 - gone;
    riftWatch.saw(open);
    for (let i = 0; i < 6; i++) {     // Dutch ship lanterns far out, and the water they light
      const y = 172 + i * 6; rect(c, '#7090c0', 60 + Math.sin(f / 4 + i) * 6 + i * 3, y, 20 - i * 2, 1); rect(c, '#7090c0', 396 + Math.sin(f / 5 + i) * 6, y, 22 - i * 2, 1);
    }
    carrack(c, 70 + f * 0.25, 166, 0.3, f, 5); carrack(c, 400 + f * 0.18, 170, 0.36, f, 8);
    if (open > 0.02) {
      const half = 42 * open, tall = 64 * (0.3 + 0.7 * open);
      const tear = k => {
        const pts = [];
        for (let i = 0; i <= 10; i++) { const y = -1 + i / 5; pts.push([CX + (1 - y * y) * half * k + ((i % 2) * 7 - 3) * k * open, CY + y * tall * k]); }
        for (let i = 10; i >= 0; i--) { const y = -1 + i / 5; pts.push([CX - (1 - y * y) * half * k + ((i % 2) * -6 + 3) * k * open, CY + y * tall * k]); }
        return pts;
      };
      for (let i = 0; i < 16; i++) {
        const a0 = -f * (0.08 + (i % 5) * 0.015) + i * 1.9, R = (40 + (i * 23) % 100) * (0.3 + 0.7 * open);
        const pts = [];
        for (let k = 0; k <= 8; k++) { const a = a0 + (0.5 + (i % 4) * 0.25) * k / 8; pts.push([CX + Math.cos(a) * R * 1.4, CY + Math.sin(a) * R * 0.6]); }
        stroke(c, ['#5a48a8', '#8a68d0', '#b89cf0', '#e8dcff'][i % 4], pts, 1, 1 + (i % 3));
      }
      poly(c, '#6a34b0', tear(1.3)); poly(c, '#b070ff', tear(1.1)); poly(c, '#e0c4ff', tear(0.9)); poly(c, '#fffaff', tear(0.62));
    }
    const k = (now - 2500) / 1400;     // and the burst it leaves
    if (k > 0 && k < 1) for (let i = 0; i < 34; i++) {
      const a = i * 2.4, R = 8 + k * (60 + (i * 37) % 120), s = (1 - k) * (2 + (i % 3) * 2);
      const x = CX + Math.cos(a) * R * 1.3, y = CY + Math.sin(a) * R * 0.8 + k * k * 30;
      poly(c, i % 3 ? '#c8a8ff' : '#fff4c0', [[x, y - s], [x + s * 0.7, y], [x, y + s], [x - s * 0.7, y]]);
    }
  });
  const names = ['knight', 'archer', 'mage', 'healer'], spots = [96, 168, 264, 336], facing = [1, 1, -1, -1];
  spots.forEach(x => A.add(A.scene.add.ellipse(x + 40, 218, 46, 8, 0x04030c, 0.6)));
  const heroes = names.map((n, i) => A.image(hero(A, n, facing[i], 0, '#c8e0ff'), spots[i] - 8, 214 - HERO_FOOT));
  let burst = false;
  return {
    tick(t) {
      now = t;
      heroes.forEach((h, i) => {
        const k = (t - 3100 - i * 90) / 380;
        h.setTexture(hero(A, names[i], facing[i], (Math.floor(t / 110) + i * 2) % HERO_FRAMES, '#c8e0ff')).setY(214 - HERO_FOOT - (k > 0 && k < 1 ? Math.sin(k * Math.PI) * 16 : 0));
      });
      if (!burst && t > 2500) { burst = true; A.scene.cameras.main.flash(420, 201, 184, 255); A.scene.cameras.main.shake(500, 0.008); }
      zoomTo(A, 1 + 0.14 * ease(t / 6000), 240, 80);
    }
  };
}

// ---------------------------------------------------------------- the opening, with Blender worlds
// The backgrounds and light come from Blender (reel.js); every close-up person is the drawing from above.
// The drawn voyage(), deck(), market() and rift() stay as the backup if a sheet cannot load.

const sstep = k => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };

function voyageFilm(A) {
  const cape = reel(A, 'c16_cape'), storm = reel(A, 'c16_storm'), LAST = storm.length;
  let out = false;
  return {
    tick(t) {
      const f = beatOf(t);
      if (f < LAST) { storm.show(f); return; }
      if (!out) { out = true; storm.setVisible(false); A.scene.cameras.main.flash(260, 255, 214, 160); }      // the storm breaks
      cape.show(f - LAST);
    }
  };
}

function deckFilm(A) {
  const back = reel(A, 'c16_deck');
  const gama = A.image(daGama(A, [0, 0, 0]), 112, 76), guide = A.image(pilot(A, [0, 0, 0]), 252, 74);
  gama.setTint(0xa09cd0, 0xe8b8b0, 0x8880b8, 0xc89898);      // night blue behind them, dawn on the side toward India
  guide.setTint(0xe0b4b4, 0xb0a8d8, 0xc49898, 0x9088c0);
  return {
    tick(t, say) {
      const rock = Math.sin(t / 900);
      back.show(beatOf(t));
      gama.setTexture(daGama(A, face(t, false, 0))).setPosition(Math.round(112 - 30 * (1 - ease(t / 700))), Math.round(76 + rock * 2));
      guide.setTexture(pilot(A, face(t, say.talking, 1))).setPosition(Math.round(252 + 40 * (1 - ease(t / 900))), Math.round(74 - rock * 2));
    }
  };
}

function marketFilm(A) {
  const back = reel(A, 'c16_market');
  const boss = A.image(master(A, [0, 0, 0]), 214, 82);
  const gama = A.image(daGama(A, [0, 0, 0]), 54, 92);
  const near = A.image(A.bake('c16_market_front', W, H, c => {
    const sack = (x, y, w, h, spice, hi) => {
      blob(c, '#c8a068', [[x - w, y + h], [x - w * 0.92, y], [x - w * 0.5, y - 6], [x + w * 0.5, y - 6], [x + w * 0.92, y], [x + w, y + h]]);
      stroke(c, '#a07c4c', curve([[x - w * 0.4, y + 8], [x - w * 0.55, y + h * 0.7], [x - w * 0.5, y + h]]), 3, 1);
      oval(c, '#e8c890', x, y - 2, w * 0.82, 8);
      blob(c, spice, [[x - w * 0.7, y - 1], [x - w * 0.3, y - 14], [x, y - 19], [x + w * 0.4, y - 12], [x + w * 0.7, y - 1], [x, y + 3]]);
      const r = rnd(x);
      for (let i = 0; i < 40; i++) rect(c, r() > 0.5 ? hi : '#6a3418', x + (r() - 0.5) * w, y - 14 + r() * 14, 2, 2);
    };
    sack(16, 184, 34, 90, '#e8a820', '#ffe070');
    sack(72, 210, 28, 64, '#c43c28', '#ff8a60');
    // a porter's back, close to us
    blob(c, '#2c7a4c', [[372, 280], [380, 200], [408, 168], [446, 158], [486, 172], [496, 280]]);
    onto(c, () => {
      poly(c, '#1c5838', [[440, 150], [500, 150], [500, 280], [452, 280]]);
      for (const [x, y] of [[398, 214], [430, 190], [424, 246], [462, 224], [390, 258], [466, 182]]) for (const [dx, dy] of [[0, -6], [6, 0], [0, 6], [-6, 0]]) oval(c, '#c8f0c0', x + dx, y + dy, 2.5, 2.5);
    });
    // the head, sized to match the shoulders
    const K = 1.4, X = x => 434 + (x - 434) * K, Y = y => 178 + (y - 178) * K;
    const Q = pts => pts.map(([a, b]) => [X(a), Y(b)]);
    oval(c, '#8a5030', X(434), Y(156), 24 * K, 22 * K);
    oval(c, '#a0603c', X(409), Y(160), 5 * K, 8 * K); oval(c, '#ffd75e', X(408), Y(170), 3, 4);
    blob(c, '#24140e', Q([[414, 162], [424, 166], [434, 164], [444, 166], [456, 162], [456, 172], [446, 182], [424, 182], [414, 172]]));
    poly(c, '#8a5030', Q([[433, 150], [437, 150], [440, 162], [430, 162]]));
    stroke(c, '#5a2c18', Q([[436, 152], [440, 162], [433, 164]]), 2);
    eyes(c, X(424), X(446), Y(154), false, { look: -2 });
    stroke(c, '#24140e', Q([[415, 147], [430, 146]]), 3); stroke(c, '#24140e', Q([[439, 146], [454, 147]]), 3);
    stroke(c, '#5a241c', Q([[429, 170], [435, 169], [441, 170]]), 2);
    blob(c, '#e04850', Q([[408, 146], [412, 122], [434, 112], [458, 124], [462, 146], [436, 140]]));
    stroke(c, '#ffb0a0', curve(Q([[412, 134], [434, 122], [458, 134]])), 5);
  }, { outline: true }));
  const petals = A.live((c, f) => {
    const r = rnd(77);
    for (let i = 0; i < 40; i++) {
      const x = (r() * 520 + f * (0.8 + r())) % 520 - 20, y = (r() * 300 + f * (1.2 + r() * 1.6)) % 300 - 20;
      rect(c, ['#ffb43c', '#ff7888', '#fff0d0'][i % 3], x + Math.sin(f / 5 + i) * 4, y, (f + i) % 8 < 4 ? 3 : 1, 2);
    }
  });
  [boss, gama, near].forEach(o => o.setTint(0xfff0dc, 0xffecd0, 0xe0c0b0, 0xe8c8b0));      // low warm sun
  return {
    tick(t, say) {
      const f = beatOf(t), down = Math.round(140 * (1 - sstep(f / 28)));      // the view tilts down from the roofs with the Blender camera
      back.show(f);
      gama.setTexture(daGama(A, face(t, say.talking, 0))).setPosition(54, Math.round(92 + down + Math.sin(t / 700) * 1.5));
      boss.setTexture(master(A, [0, (t % 2600) < 160 ? 1 : 0, Math.floor(t / 650) % 2])).setPosition(214, 82 + down);
      near.setY(down);
      void petals;
    }
  };
}

function riftFilm(A) {
  const T0 = 5, OUT = 17;      // beats: when the tear starts, and how long after it the heroes fly out
  const back = reel(A, 'c16_harbor');
  const names = ['knight', 'archer', 'mage', 'healer'], spots = [96, 168, 264, 336], facing = [1, 1, -1, -1], lands = [33, 31, 29, 35];
  const shade = names.map((n, i) => A.add(A.scene.add.ellipse(spots[i] + 40, 217, 50, 9, 0x0c0420, 0.6).setVisible(false)));
  const heroes = names.map((n, i) => A.image(hero(A, n, facing[i], 0), spots[i] - 8, 214 - HERO_FOOT).setVisible(false));
  const sparks = reel(A, 'c16_sparks').setVisible(false);
  const cam = A.scene.cameras.main, hit = [0, 0, 0, 0];
  let shook = false;
  return {
    tick(t) {
      const f = beatOf(t), b = f - T0, c = b - OUT;
      back.show(f);
      sparks.setVisible(c >= 0 && c < sparks.length).show(c);
      heroes.forEach((h, i) => {
        const a = b - lands[i];
        if (a < 0) return;
        h.setVisible(true); shade[i].setVisible(true);
        h.setTexture(hero(A, names[i], facing[i], (Math.floor(t / 110) + i * 2) % HERO_FRAMES)).setY(214 - HERO_FOOT + (a < 1 ? 4 : a < 2 ? 2 : 0));
        if (a < 1) h.setTintFill(0xfffaff); else if (a < 2) h.setTintFill(0xe8c0ff); else h.setTint(a < 5 ? 0xf0d8ff : 0xd4c0ec);      // then the dusk colour of the beach
        if (!hit[i]) { hit[i] = 1; cam.shake(140, 0.004); }
      });
      if (!shook && b >= 3) { shook = true; cam.flash(300, 200, 170, 255); cam.shake(650, 0.008); }
    }
  };
}

export default {
  voyage: withReels(['c16_storm', 'c16_cape'], voyageFilm, voyage),
  deck: withReels(['c16_deck'], deckFilm, deck),
  market: withReels(['c16_market'], marketFilm, market),
  rift: withReels(['c16_harbor', 'c16_sparks'], riftFilm, rift),
  harbor, seal
};

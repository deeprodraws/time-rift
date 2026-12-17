// Chapter 9, the world in 1450: the compass, the end of the Mongol roads, a
// mapmaker in Genoa, Constantinople in 1453, Vasco da Gama and the way home.
// Facts: Stearns 8th ed., chapter 9. Original art, painted in code.

import { rect, poly, oval, curve, stroke, onto, rnd, wash } from '../core/anime.js';
import { W, H, ease, zoomTo, riftTear, heroParty } from './kit.js';
import { plume, mist, burst } from './smoke.js';
import { strands } from './closeup.js';
import { tone, hash, sheet, glow, sky, frontWall, brickTone, ribbedDome, rubble, water, clothFlag, flagPole, person } from './scenery.js';
import { INK, sprite, carrack, junk, dhow, foam, gulls, town, lighthouse, bust, dropIn } from './ch9sea.js';

// ---------------------------------------------------------------- about 1100: the needle

export function compass(A) {
  const SEA = 140, MOON = [96, 52];
  const back = c => {
    sky(c, { cols: ['#060a1e', '#0e1638', '#1c2a58', '#34487c', '#5c6c98'], y1: SEA, stars: 170, seed: 7, sun: { at: MOON, r: 13, col: '#e8ecff', core: '#fafcff', reach: 8 },
      clouds: [[196, 40, 1.2, 4, ['#141c40', '#2c3864', '#8c9cc8'], [-0.8, 0.2]], [392, 66, 1.4, 12, ['#141c40', '#2c3864', '#6c7cac'], [-0.9, 0]], [40, 104, 0.8, 6, ['#1c2850', '#3c4c7c', '#8c9cc8'], [0.6, -0.4]]] });
    for (let x = 0; x < W; x++) { const h = Math.max(0, 14 - Math.abs(x - 300) / 9) + Math.max(0, 9 - Math.abs(x - 362) / 6) + Math.sin(x / 9) * 1.2; if (h > 1.5) { rect(c, '#1c2650', x, SEA - h, 1, h); rect(c, '#48588c', x, SEA - h, 1, 1); } }
  };
  A.image(A.bake('c9_compass_sky', W, H, back));
  A.live((c, f) => { for (let i = 0; i < 26; i++) if ((f + i * 7) % 23 < 3) rect(c, '#ffffff', hash(i, 1, 3) * W, hash(i, 2, 3) * 100, 2, 2); });
  const mirror = sheet(back);
  A.live((c, f) => water(c, f, mirror, { y0: SEA, y1: H, tint: '#101c48', strength: 0.34, squash: 1.1, sway: 3, lines: '#a8bce8', glints: [[MOON[0], 20, '#dce6ff']] }));
  const far = sprite(A, 'c9_compass_dhow', 90, 100, c => dhow(c, 45, 84, 0.8, 1));
  const other = A.image(far, -90, 66).setAlpha(0);
  const big = sprite(A, 'c9_compass_junk', 200, 160, c => junk(c, 100, 140, 1.12, 1));
  const ship = A.image(big, 196, 36);
  A.live((c, f) => {
    foam(c, f, 296, 177, 130, 1, '#c8d8ff');
    for (const [x, y] of [[229, 143], [238, 143]]) glow(c, '#ffb050', x, y + Math.sin(f / 6), 12, 9, 0.8);
  });
  // our own deck: rail, planks, the lamp and the bowl with the needle floating in it
  A.image(A.bake('c9_compass_deck', W, H, c => {
    poly(c, '#3c2430', [[0, 188], [210, 196], [268, H], [0, H]]);
    for (let i = 0; i < 9; i++) stroke(c, i % 2 ? '#2c1a28' : '#5c3838', [[0, 190 + i * 10], [216 + i * 7, 198 + i * 10]], 2);
    for (let x = 8; x < 214; x += 34) { rect(c, '#4c2c34', x, 168, 7, 30 + x * 0.03); rect(c, '#8c6c7c', x, 168, 2, 30); }
    stroke(c, '#5c3438', [[-4, 168], [222, 178]], 7); stroke(c, '#a8a0cc', [[-4, 165], [222, 175]], 1);
    // the stand and the bowl
    poly(c, '#4c2c30', [[150, 204], [196, 204], [188, 232], [158, 232]]); stroke(c, '#8c5c48', [[152, 206], [160, 230]], 2);
    oval(c, '#2c1c28', 173, 202, 32, 11); oval(c, '#e8dcc8', 173, 199, 31, 10); oval(c, '#8c94ac', 173, 199, 27, 8); oval(c, '#1c3468', 173, 200, 25, 6.6);
    stroke(c, '#5c6cac', curve([[152, 200], [164, 204], [186, 203]]), 1);
    for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; rect(c, '#8c2c2c', 173 + Math.cos(a) * 29, 199 + Math.sin(a) * 9, 1, 2); }
  }));
  const man = bust(A, 'c9_navigator', {
    skin: ['#d89c70', '#8c5468', '#f4c494'], coat: ['#34507c', '#202c54', '#8c9cd0'], collar: ['#d8d0c4', '#8c84a0'], hair: ['#241828', '#4c3c54'], look: [2, 2], iris: '#3c2418', brow: '#241828', eye: 5,
    beard: { col: '#2c1c30', hi: '#5c4c68', lo: '#180c20', long: 6 },
    hat: (c, s) => { s(g => { poly(g, '#20243c', curve([[58, 50], [66, 26], [96, 18], [122, 28], [130, 50], [96, 44]], true)); onto(g, () => stroke(g, '#5c6490', curve([[90, 20], [118, 28], [128, 46]]), 3)); }); s(g => { poly(g, '#8c3440', curve([[54, 52], [80, 44], [112, 43], [132, 50], [130, 57], [96, 52], [60, 60]], true)); onto(g, () => stroke(g, '#e8806c', curve([[92, 46], [116, 45], [130, 50]]), 1)); }); }
  })(-18, 82);
  A.live((c, f) => {
    const a = Math.sin(f / 9) * 0.07 - 0.12, dx = Math.cos(a) * 19, dy = Math.sin(a) * 6;                     // the needle swings and settles, pointing one way
    stroke(c, '#c8c8d8', [[173 - dx, 200 - dy], [173, 200]], 2); stroke(c, '#ff5c40', [[173, 200], [173 + dx, 200 + dy]], 2); rect(c, '#fff0c0', 172, 199, 2, 2);
    glow(c, '#8cb0ff', 173, 198, 44, 22, 0.35 + Math.sin(f / 4) * 0.08);
    for (let i = 0; i < 5; i++) { const q = (f / 26 + i / 5) % 1; c.globalAlpha = 1 - q; rect(c, '#dce8ff', 173 + Math.sin(i * 2.4) * 24 * (0.4 + q), 196 - q * 20, 1, 1); } c.globalAlpha = 1;
    // the lantern beside him
    const sw = Math.sin(f / 11) * 3; stroke(c, '#382430', [[132, 70], [132 + sw, 126]], 1); glow(c, '#ffa844', 132 + sw, 136, 30, 28, 0.75);
    rect(c, '#4c2c28', 126 + sw, 126, 13, 3); rect(c, '#ffd070', 127 + sw, 129, 11, 14); rect(c, '#fff0b0', 130 + sw, 132 + (f % 3 === 0 ? 1 : 0), 4, 8); rect(c, '#4c2c28', 132 + sw, 129, 1, 14); rect(c, '#4c2c28', 125 + sw, 143, 15, 3);
  });
  return {
    tick(t, say) {
      man.tick(t, null); ship.setPosition(196, 36 + Math.round(Math.sin(t / 700) * 2));
      if (say?.line >= 1) { other.setAlpha(1); this.from ??= t; other.setPosition(Math.max(384, 486 - (t - this.from) / 40), 66 + Math.round(Math.sin(t / 600))); }
      zoomTo(A, 1 + 0.06 * ease(t / 9000), 240, 140);
    }
  };
}

// ---------------------------------------------------------------- the 1300s: the empty road

// A horse and rider seen from the side, riding left. ph 0..3.
function horseman(c, x, foot, ph) {
  const coat = '#6c3c34', dk = '#3c2030', lit = '#f0945c', step = [[10, -6], [4, -2], [-9, -5], [-3, -10]];
  const leg = (hx, hy, i, col) => { const [dx, up] = step[(ph + i) % 4]; stroke(c, col, [[hx, hy], [hx + dx * 0.45 + 3, hy + 14 + up * 0.3], [hx + dx, foot + up]], 6, 3); rect(c, '#1c1020', hx + dx - 3, foot + up - 2, 5, 4); };
  leg(x - 14, foot - 30, 2, dk); leg(x + 24, foot - 30, 0, dk);
  stroke(c, dk, curve([[x + 30, foot - 44], [x + 44, foot - 40 + (ph % 2) * 3], [x + 48, foot - 20 + (ph % 2) * 4]]), 8, 2);
  poly(c, coat, curve([[x - 22, foot - 46], [x - 4, foot - 44], [x + 18, foot - 49], [x + 33, foot - 42], [x + 30, foot - 26], [x + 8, foot - 22], [x - 16, foot - 24], [x - 26, foot - 34]], true));
  poly(c, coat, curve([[x - 16, foot - 44], [x - 30, foot - 66], [x - 38, foot - 70], [x - 52, foot - 54], [x - 50, foot - 48], [x - 38, foot - 54], [x - 32, foot - 44], [x - 22, foot - 30]], true));
  stroke(c, lit, curve([[x - 50, foot - 56], [x - 38, foot - 70], [x - 30, foot - 66], [x - 18, foot - 47], [x, foot - 45], [x + 18, foot - 49], [x + 30, foot - 44]]), 1);
  poly(c, dk, [[x - 37, foot - 68], [x - 35, foot - 77], [x - 30, foot - 68]]); for (let i = 0; i < 9; i++) stroke(c, dk, [[x - 33 + i * 2.2, foot - 66 + i * 2.6], [x - 24 + i * 2.6, foot - 62 + i * 2.4 + (ph % 2)]], 2);
  rect(c, '#1c1020', x - 41, foot - 63, 2, 2); stroke(c, '#c8a070', [[x - 49, foot - 52], [x - 22, foot - 52], [x - 4, foot - 60]], 1);
  poly(c, '#a83c38', [[x - 8, foot - 48], [x + 16, foot - 49], [x + 14, foot - 32], [x - 8, foot - 31]]); for (let i = -6; i < 14; i += 4) rect(c, '#f0b848', x + i, foot - 34, 2, 2);
  leg(x - 18, foot - 29, 0, coat); leg(x + 20, foot - 30, 2, coat);
  // the rider: a long coat, fur-edged cap, bow case on the hip
  const bob = ph % 2, Y = foot - 50 - bob;
  stroke(c, '#2c2038', [[x + 2, Y], [x - 6, Y + 14], [x - 4, Y + 26]], 8, 5);
  poly(c, '#3c5468', curve([[x - 7, Y + 2], [x - 6, Y - 20], [x + 2, Y - 28], [x + 10, Y - 22], [x + 14, Y + 2]], true)); stroke(c, '#f0945c', [[x - 6, Y - 18], [x - 7, Y]], 1); rect(c, '#c8a040', x - 6, Y - 6, 19, 3);
  stroke(c, '#48607c', [[x + 1, Y - 20], [x - 8, Y - 10], [x - 18, Y - 8]], 6, 4); oval(c, '#d89870', x - 19, Y - 8, 3, 3);
  oval(c, '#d89870', x + 1, Y - 33, 6, 7); rect(c, '#1c1020', x - 3, Y - 35, 2, 2); stroke(c, '#241420', [[x - 3, Y - 28], [x + 2, Y - 27]], 1);
  poly(c, '#8c3430', curve([[x - 7, Y - 37], [x - 3, Y - 46], [x + 5, Y - 45], [x + 9, Y - 36]], true)); stroke(c, '#c8b098', [[x - 7, Y - 37], [x + 9, Y - 36]], 4);
  stroke(c, '#5c3428', curve([[x + 10, Y - 2], [x + 22, Y + 6], [x + 26, Y + 16]]), 6, 3); stroke(c, '#c8a070', curve([[x + 14, Y - 20], [x + 24, Y - 8], [x + 18, Y + 6]]), 2);
}

export function steppe(A) {
  const HZ = 158, SUN = [96, 134];
  const back = c => {
    sky(c, { cols: ['#2c2c5c', '#5c4874', '#a86474', '#e88c64', '#fcc474'], y1: HZ, stars: 18, seed: 5, sun: { at: SUN, r: 17, col: '#ffd880', reach: 10 },
      clouds: [[210, 36, 1.3, 8, ['#4c3c6c', '#9c5c74', '#f4a878'], [-0.9, 0.5]], [414, 54, 1.1, 3, ['#4c3c6c', '#9c5c74', '#e89474'], [-0.9, 0.4]], [66, 74, 0.7, 15, ['#8c5474', '#d87c6c', '#ffd494'], [0.2, 0.8]]] });
    for (const [base, amp, col, rim, seed] of [[HZ, 34, '#6c4c74', '#c87c80', 2], [HZ + 6, 20, '#543460', '#e08c68', 7]]) {
      for (let x = 0; x < W; x++) { const h = amp * (0.45 + 0.4 * Math.sin(x / 47 + seed) + 0.2 * Math.sin(x / 17 + seed * 3)) * (0.35 + Math.abs(x - 96) / 300); if (h > 0) { rect(c, col, x, base - h, 1, h + 8); rect(c, rim, x, base - h, 1, 1); } }
    }
  };
  const ground = c => {
    wash(c, ['#a86450', '#8c4c44', '#643440', '#3c2038'], HZ, H);
    const r = rnd(6);
    for (let i = 0; i < 1300; i++) { const k = r() ** 0.7, y = HZ + k * (H - HZ); rect(c, r() > 0.6 ? '#e89c64' : r() > 0.4 ? '#4c2838' : '#8c5448', r() * W, y, 1 + k * 4, 1); }
    // the old caravan road, two ruts running to the sun
    for (const [a, b] of [[150, 190], [300, 340]]) stroke(c, '#4c2838', curve([[SUN[0] + 10, HZ + 2], [SUN[0] + 40 + (a - 150) * 0.2, 180], [a + 30, 210], [b, H]]), 2, 12);
    for (const [a] of [[150], [300]]) stroke(c, '#e08c60', curve([[SUN[0] + 8, HZ + 2], [SUN[0] + 36 + (a - 150) * 0.2, 180], [a + 24, 210], [a + 34, H]]), 1);
  };
  // a way station nobody keeps any more
  const ruin = c => {
    const wall = (x, w, h, seed, gap) => frontWall(c, { x, foot: 176, w, h, paint: (u, v) => { const up = -v, broke = Math.floor(hash(Math.floor(u / 11), 1, seed) * gap / 6) * 6; if (up > h - broke) return null; const inArch = (u % 34 > 10 && u % 34 < 26 && up < 24 + Math.sqrt(Math.max(0, 64 - (u % 34 - 18) ** 2)) && seed === 3); if (inArch) return '#2c1830'; let t = brickTone(u, v, 1, '#9c5c50', { seed, dark: '#3c1c34', light: '#ffb474' }); if (u < 5) t = tone(t, '#ffb474', 0.45); if (up < 6) t = tone(t, '#3c1c34', 0.4); return t; } });
    wall(286, 112, 56, 3, 26); wall(402, 66, 36, 9, 30); wall(270, 24, 96, 5, 22);
    for (let y = 92; y < 170; y += 18) { rect(c, '#2c1830', 278, y, 6, 9); rect(c, '#e8946c', 277, y, 1, 9); }
    rect(c, '#c87c60', 268, 80 + 10, 28, 3);
    rubble(c, { x0: 254, x1: 480, y0: 174, y1: 184, n: 90, seed: 4, size: [2, 7], cols: ['#a8645c', '#7c4450', '#9c6c60'], light: '#ffb878' });
  };
  A.image(A.bake('c9_steppe_sky', W, H, back));
  A.live((c, f) => { for (let i = 0; i < 5; i++) { const x = 320 + Math.cos(f / 30 + i * 1.3) * (30 + i * 9), y = 50 + Math.sin(f / 30 + i * 1.3) * (10 + i * 3); stroke(c, '#2c1c38', curve([[x - 6, y - 1], [x, y + 1], [x + 6, y - 1 + ((f >> 2) + i) % 2]]), 1); } });
  A.image(A.bake('c9_steppe_land', W, H, c => { ground(c); ruin(c); }));
  const ride = [0, 1, 2, 3].map(i => sprite(A, 'c9_rider' + i, 130, 110, c => horseman(c, 64, 100, i)));
  const rider = A.image(ride[0], 300, 92);
  A.live((c, f) => {
    mist(c, f, { y: 182, h: 10, speed: 0.6, seed: 4, gap: 0.5, alpha: 0.35, cols: ['#8c4c50', '#c87460', '#f4a878'], light: [-1, -0.3] });
    // a torn horsetail standard left in the sand
    const sw = Math.sin(f / 7) * 3;
    stroke(c, '#2c1828', [[214, 222], [236, 128]], 4); stroke(c, '#f0a068', [[215, 222], [237, 128]], 1); oval(c, '#d89838', 237, 124, 4, 4);
    for (let i = 0; i < 9; i++) stroke(c, i % 2 ? '#3c2030' : '#6c3c38', curve([[235, 132], [240 + i * 2 + sw, 146 + i], [242 + i * 3.4 + sw * 2, 164 - i]]), 2, 1);
    clothFlag(c, f, 232, 148, 34, 20, { design: (k, q) => k > 0.72 && hash(Math.floor(k * 9), Math.floor(q * 5)) > 0.5 ? null : q < 0.18 || q > 0.82 ? '#e0a840' : '#8c2c34', seed: 3 });
  });
  A.image(A.bake('c9_steppe_near', W, H, c => {
    // a broken cart, its wheel left where it fell
    stroke(c, '#2c1828', [[-6, 204], [86, 222]], 8); stroke(c, '#8c5448', [[-6, 200], [86, 218]], 2); stroke(c, '#3c2030', [[0, 188], [70, 210]], 5);
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + 0.3; stroke(c, '#4c2c34', [[92, 204], [92 + Math.cos(a) * 26, 204 + Math.sin(a) * 26]], 4); }
    const ring = [...Array(33)].map((_, i) => [92 + Math.cos(i / 32 * 6.283) * 28, 204 + Math.sin(i / 32 * 6.283) * 28]);
    stroke(c, '#341c30', ring, 7); stroke(c, '#e8946c', ring.slice(16, 28), 1); oval(c, '#6c4038', 92, 204, 6, 6); rect(c, '#f0a878', 89, 201, 3, 2);
    rubble(c, { x0: -10, x1: 180, y0: 214, y1: 250, n: 46, seed: 12, size: [3, 9], cols: ['#8c5450', '#5c3444'], light: '#ffb878' });
  }));
  const trader = bust(A, 'c9_trader', {
    flip: true, skin: ['#c8845c', '#74405c', '#f4b07c'], coat: ['#7c5c48', '#442c40', '#e8a470'], collar: ['#c8a070', '#74485c'], old: 1, mood: 'grave', stern: 1, iris: '#4c2c18', brow: '#8c7c84', eye: 5, look: [2, 0],
    beard: { col: '#8c7c84', hi: '#d8c4bc', lo: '#5c4c64', long: 8 },
    hat: (c, s) => { s(g => { poly(g, '#d8c4a8', curve([[54, 56], [52, 34], [70, 18], [100, 14], [126, 24], [132, 48], [104, 44], [76, 48]], true)); onto(g, () => { for (const [a, b, d] of [[[56, 46], [92, 24], [128, 36]], [[60, 30], [94, 40], [122, 22]], [[58, 56], [90, 38], [130, 48]]]) stroke(g, '#8c6c74', curve([a, b, d]), 2); stroke(g, '#fff0cc', curve([[96, 16], [120, 24], [130, 42]]), 3, 1); }); }); s(g => { poly(g, '#c0ac98', curve([[60, 50], [66, 70], [60, 106], [46, 124], [44, 96], [50, 66]], true)); onto(g, () => stroke(g, '#80646c', [[58, 60], [52, 112]], 2)); }); }
  })(322, 82);
  A.live((c, f) => { for (let i = 0; i < 44; i++) { const x = (i * 97 + f * (3 + (i % 3))) % 500 - 10, y = 120 + hash(i, 3) * 140 + Math.sin(f / 5 + i) * 3; c.globalAlpha = 0.35 + 0.4 * hash(i, 4); rect(c, '#ffc890', x, y, 2 + (i % 4), 1); } c.globalAlpha = 1; });
  return {
    tick(t, say) {
      // he turns his horse from the road and is gone
      const k = Math.min(1, t / 9000);
      rider.setTexture(ride[Math.floor(t / 130) % 4]); rider.setPosition(Math.round(300 - k * 330), 92 - (Math.floor(t / 130) % 2) - Math.round(k * 4));
      trader.tick(t, say); zoomTo(A, 1 + 0.07 * ease(t / 8000), 200, 150);
    }
  };
}

// ---------------------------------------------------------------- about 1400: Genoa

function harbourSky(c, night) {
  sky(c, night ? { cols: ['#070a20', '#121a40', '#24305c', '#44487c', '#6c5c8c'], y1: 176, stars: 150, seed: 11, sun: { at: [386, 40], r: 11, col: '#e8ecff', core: '#fbfcff' }, clouds: [[90, 34, 1.3, 9, ['#181c40', '#30345c', '#7c84b4'], [0.9, 0.1]], [300, 70, 0.9, 2, ['#181c40', '#343860', '#6c74a4'], [0.8, -0.3]]] }
    : { cols: ['#3c6cb8', '#5c90d0', '#8cb8e0', '#c8dce8', '#fce8c8'], y1: 176, seed: 2, sun: { at: [52, 40], r: 13, col: '#fff4c0', reach: 8 }, clouds: [[150, 30, 1.3, 5, ['#8ca8d0', '#d8e0f0', '#fffaf0'], [-0.8, -0.3]], [372, 46, 1.5, 14, ['#8ca8d0', '#d8e0f0', '#fffaf0'], [-0.9, -0.2]], [262, 22, 0.8, 3, ['#8ca8d0', '#d8e0f0', '#fffaf0'], [-0.8, 0]]] });
  const hills = night ? [['#1c2048', '#3c4478', 70], ['#161a3c', '#2c3460', 40]] : [['#8ca0b4', '#c8d0c4', 70], ['#5c8474', '#a8c088', 40]];
  hills.forEach(([col, rim, amp], n) => { for (let x = 0; x < W; x++) { const h = amp * (0.55 + 0.3 * Math.sin(x / 58 + n * 2) + 0.15 * Math.sin(x / 21 + n)) * (0.5 + Math.min(1, x / 320)); rect(c, col, x, 172 - h, 1, h + 4); rect(c, rim, x, 172 - h, 1, 2); if (x % 4 === 0) for (let y = 172 - h + 5; y < 168; y += 9) rect(c, rim, x + hash(x, y) * 4, y + hash(y, x) * 5, 1, 1); } });
}

const climb = x => Math.max(0, x - 150) * 0.11;
export function genoaShore(c, night) {
  town(c, { x0: 96, seed: 5, night, haze: night ? '#24305c' : '#b8c8e0', rows: [[140, 0.34, 0.45, climb], [154, 0.42, 0.25, climb], [166, 0.52, 0.1, x => climb(x) * 0.4], [176, 0.6, 0]] });
  // the breakwater and the lighthouse at its end
  rect(c, night ? '#2c2c50' : '#a89488', -4, 170, 104, 8); for (let x = -4; x < 100; x += 9) rect(c, night ? '#44446c' : '#d8c4a8', x, 170, 7, 2);
  lighthouse(c, 62, 171, night);
}

// The quay close to us, shared by the day and night shots.
function quay(c, night) {
  const cols = night ? ['#3c3458', '#2c2644', '#4c4470', '#1c1830'] : ['#c8a488', '#a88478', '#e8c8a0', '#6c5060'];
  for (let j = 0, y = 204; y < H; j++, y += 10 + j * 2) {
    rect(c, cols[1], 0, y, W, 12 + j * 2);
    for (let x = -(j % 2) * 24, i = 0; x < W; x += 40 + j * 9, i++) { rect(c, hash(i, j) > 0.5 ? cols[0] : tone(cols[0], cols[1], 0.5), x + 2, y + 2, 36 + j * 9, 9 + j * 2); rect(c, cols[2], x + 2, y + 2, 36 + j * 9, 1); }
  }
  rect(c, cols[3], 0, 203, W, 2); rect(c, cols[2], 0, 200, W, 3);
  for (const x of [128, 318]) { poly(c, night ? '#201c34' : '#4c3840', [[x - 6, 207], [x - 4, 190], [x + 4, 190], [x + 6, 207]]); oval(c, night ? '#3c3458' : '#6c5058', x, 190, 7, 3); stroke(c, night ? '#6c5c68' : '#d8b880', curve([[x - 5, 196], [x + 4, 199], [x + 22, 190], [x + 30, 176]]), 2); }
}

export function genoa(A) {
  const back = c => harbourSky(c, false), shore = c => genoaShore(c, false);
  A.image(A.bake('c9_genoa_sky', W, H, back));
  A.live((c, f) => gulls(c, f, 7, 46, '#f8f4f0'));
  A.image(A.bake('c9_genoa_town', W, H, shore));
  const mirror = sheet(c => { back(c); shore(c); });
  A.live((c, f) => water(c, f, mirror, { y0: 178, y1: 206, tint: '#24649c', strength: 0.34, squash: 2.2, sway: 2, lines: '#e8f4ff', glints: [[52, 18, '#fff8d8']] }));
  const a = sprite(A, 'c9_genoa_carrack', 150, 130, c => carrack(c, 70, 118, 0.86, -1)), b = sprite(A, 'c9_genoa_dhow', 90, 100, c => dhow(c, 45, 84, 0.62, 1));
  const big = A.image(a, 150, 76), small = A.image(b, 300, 104);
  A.image(A.bake('c9_genoa_quay', W, H, c => quay(c, false)));
  // dockers carrying bales and jars along the quay
  const walk = [0, 1, 2, 3].map(v => A.bake('c9_genoa_men' + v, W, H, c => {
    const ph = v * Math.PI / 2, load = (kind) => (g, x, y, s) => { if (kind) { oval(g, '#c86c40', x + 2, y - 4 * s, 9 * s, 11 * s); rect(g, '#f0a060', x + 4 * s, y - 10 * s, 2, 8 * s); rect(g, '#8c3c30', x - 4 * s, y - 16 * s, 12 * s, 4 * s); } else { rect(g, '#d8b880', x - 10 * s, y - 14 * s, 24 * s, 18 * s); stroke(g, '#8c6448', [[x - 10 * s, y - 5 * s], [x + 14 * s, y - 5 * s]], 1); stroke(g, '#8c6448', [[x + 2 * s, y - 14 * s], [x + 2 * s, y + 4 * s]], 1); } };
    person(c, 156, 204, 46, { dir: 1, light: -1, coat: '#a84c44', legs: '#4c3c5c', hat: 'cap', hatCol: '#3c5c8c', arm: 'carry', ph, hold: load(0) });
    person(c, 196, 203, 44, { dir: -1, light: -1, coat: '#4c7c74', legs: '#5c4048', skin: '#c88c68', hat: 'scarf', hatCol: '#c8a040', arm: 'carry', ph: ph + 2, hold: load(1) });
    person(c, 292, 204, 45, { dir: -1, light: -1, coat: '#6c5c8c', legs: '#4c4050', gown: true, hat: 'felt', hatCol: '#7c3438', ph: 0 });
  }));
  const men = A.image(walk[0], 0, 0);
  // the mapmaker's table on the quay
  A.image(A.bake('c9_genoa_table', W, H, c => {
    c.save(); c.translate(-46, 0);
    poly(c, '#5c3428', [[316, 190], [474, 182], [486, 216], [306, 222]]); poly(c, '#3c2028', [[306, 222], [486, 216], [486, 228], [306, 236]]);
    stroke(c, '#c88c58', [[316, 190], [474, 182]], 2);
    for (const x of [320, 470]) { rect(c, '#3c2028', x, 224, 10, 46); rect(c, '#8c5c44', x, 224, 3, 46); }
    chart(c, 322, 188, 130, 30);
    oval(c, '#241c30', 466, 196, 6, 4); rect(c, '#241c30', 461, 190, 10, 6); stroke(c, '#f4ecdc', curve([[466, 192], [472, 176], [468, 164]]), 3, 1);
    stroke(c, '#c8a040', [[330, 214], [346, 208], [352, 219]], 2); rect(c, '#e8c860', 344, 205, 4, 4);
    c.restore();
  }));
  const maker = bust(A, 'c9_mapmaker', {
    flip: true, skin: ['#e0a880', '#96586c', '#fcd0a0'], coat: ['#8c3c48', '#54203c', '#f0906c'], collar: ['#f4ecdc', '#a894a8'], old: 1, iris: '#4c6c5c', brow: '#a89ca4', eye: 5, look: [2, 2], nose: 1,
    hair: ['#b8acb4', '#ece4e4'], beard: { col: '#b8acb4', hi: '#f4ecec', lo: '#7c6c84', long: 2 },
    hat: (c, s) => s(g => { poly(g, '#2c4c6c', curve([[52, 56], [56, 30], [84, 18], [118, 22], [132, 38], [124, 50], [96, 45], [68, 52]], true)); onto(g, () => { poly(g, '#1c2c50', curve([[40, 70], [56, 26], [78, 30], [70, 66]], true)); stroke(g, '#8cb0c8', curve([[90, 20], [118, 24], [129, 38]]), 3, 1); }); stroke(g, '#c8a040', curve([[55, 52], [86, 43], [124, 48]]), 3); })
  })(346, 66);
  const tear = { open: 0, f: 0 };
  A.live((c, f) => { if (tear.open > 0) riftTear(c, f, 232, 78, tear.open); });
  const party = dropIn(A, [6, 62, 122, 182], { light: '#e8d0ff', ground: 218 });
  let since = null;
  return {
    tick(t, say) {
      if (say?.line >= 1 && since == null) since = t;
      const s = since == null ? -1 : t - since;
      tear.open = since == null ? 0 : ease(s / 900);
      big.setPosition(150, 76 + Math.round(Math.sin(t / 800) * 1.4)); small.setPosition(Math.round(300 - (t / 400) % 60), 104 + Math.round(Math.sin(t / 500 + 2)));
      men.setTexture(walk[Math.floor(t / 280) % 4]); maker.tick(t, say);
      party.tick(s);
      zoomTo(A, 1 + 0.06 * ease(t / 8000), 260, 130);
    }
  };
}

// A sea chart: coasts, compass lines and a wind rose.
function chart(c, x, y, w, h) {
  poly(c, '#f0dcb0', [[x + 6, y], [x + w, y - 4], [x + w + 6, y + h - 4], [x, y + h + 2]]);
  const cx = x + w * 0.56, cy = y + h * 0.45;
  c.globalAlpha = 0.5; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; stroke(c, i % 3 ? '#a87c5c' : '#a8443c', [[cx, cy], [cx + Math.cos(a) * w * 0.34, cy + Math.sin(a) * h * 0.45]], 1); } c.globalAlpha = 1;
  stroke(c, '#6c4438', curve([[x + 12, y + 6], [x + 30, y + 4], [x + 38, y + 12], [x + 30, y + 16], [x + 42, y + 24], [x + 62, y + 20], [x + 68, y + 6], [x + 96, y + 3], [x + 120, y + 9]]), 1);
  stroke(c, '#6c4438', curve([[x + 8, y + 26], [x + 28, y + 22], [x + 40, y + 29], [x + 76, y + 28], [x + 92, y + 18], [x + 116, y + 22]]), 1);
  for (let i = 0; i < 20; i++) rect(c, '#8c5444', x + 14 + hash(i, 5) * (w - 24), y + 2 + hash(i, 6) * (h - 6), 2, 1);
  oval(c, '#c8443c', cx, cy, 3, 2); rect(c, '#fff0c0', cx - 1, cy - 1, 2, 1);
  stroke(c, '#c8a878', [[x + w, y - 4], [x + w + 6, y + h - 4]], 4);
}

// ---------------------------------------------------------------- 1453: Constantinople

export function walls(A) {
  const BLAST = [146, 186];
  const back = c => {
    sky(c, { cols: ['#2c2040', '#64344c', '#b4584c', '#e8904c', '#f8c470'], y1: 170, seed: 8, sun: { at: [412, 92], r: 14, col: '#ffc060', reach: 9 }, clouds: [[80, 36, 1.4, 6, ['#382440', '#7c3c4c', '#f09060'], [1, 0.2]], [268, 26, 1.2, 2, ['#382440', '#74384c', '#d87c5c'], [0.9, 0.4]], [420, 46, 0.9, 9, ['#4c2c44', '#a84c48', '#ffb068'], [0, 0.8]]] });
  };
  // the city behind: houses, then the great church with its low wide dome
  const city = c => {
    town(c, { seed: 21, haze: '#c86c54', rows: [[132, 0.34, 0.5], [142, 0.4, 0.42]] });
    const X = 250, B = 116, D = '#6c3448', M = '#98505c', L = '#f4a068';
    for (const s of [-1, 1]) { rect(c, D, X + s * 66 - 10, B - 8, 20, 44); ribbedDome(c, X + s * 40, B + 2, 30, 22, ['#4c2440', '#6c3448', '#98505c', '#c87460', '#f4a068'], [0.8, -0.4], 7); rect(c, M, X + s * 40 - 30, B + 2, 60, 30); }
    rect(c, M, X - 40, B - 16, 80, 50); rect(c, L, X + 39, B - 16, 2, 50);
    for (let i = 0; i < 13; i++) { const x = X - 36 + i * 6; rect(c, D, x, B - 12, 3, 9); oval(c, D, x + 1.5, B - 12, 1.5, 2); }
    ribbedDome(c, X, B - 15, 38, 26, ['#4c2440', '#5c2c44', '#7c3c50', '#a85458', '#d87c60', '#ffb474'], [0.85, -0.35], 15);
    rect(c, '#ffd880', X, B - 50, 1, 10); rect(c, '#ffd880', X - 2, B - 47, 5, 1);
    for (let x = -34; x <= 34; x += 17) { rect(c, D, X + x - 3, B + 6, 6, 14); oval(c, D, X + x, B + 6, 3, 3); }
  };
  // the land walls: a high inner wall with tall towers, a lower outer wall before it
  const stone = (seed, band) => (u, v) => { const up = -v; let t = brickTone(u, v, 1.5, '#b88470', { seed, dark: '#3c1c30', light: '#ffc484', bw: 9, bh: 4 }); if (band && up % 17 < 3) t = '#984c48'; return t; };
  const tower = (c, x, foot, w, h, seed) => {
    frontWall(c, { x, foot, w, h, paint: (u, v) => { if (-v > h - 5 && Math.floor(u / 6) % 2) return null; let t = stone(seed, true)(u, v); if (u > w * 0.68) t = tone(t, '#ffc484', 0.3); else if (u < w * 0.3) t = tone(t, '#3c1c30', 0.3); if (Math.abs(u - w / 2) < 2 && ((-v > h * 0.45 && -v < h * 0.62) || (-v > h * 0.72 && -v < h * 0.84))) t = '#2c1428'; return t; } });
    rect(c, '#ffd0a0', x, foot - h + 5, w, 1);
  };
  const walls = c => {
    const BREACH = x => Math.max(0, 38 - Math.abs(x - 318) * 0.9 + hash(Math.floor(x / 6), 1) * 8);
    frontWall(c, { x: -4, foot: 168, w: 488, h: 46, paint: (u, v) => { const cut = BREACH(u - 4); if (-v > 46 - cut || (-v > 40 && Math.floor(u / 7) % 2)) return null; return stone(3, true)(u, v); } });
    for (const x of [12, 108, 196, 372, 448]) tower(c, x, 170, 30, 74, x);
    frontWall(c, { x: -4, foot: 188, w: 488, h: 26, paint: (u, v) => { const cut = BREACH(u + 6) * 0.8; if (-v > 26 - cut || (-v > 21 && Math.floor(u / 6) % 2)) return null; return tone(stone(7)(u, v), '#3c1c30', 0.14); } });
    for (const x of [56, 236, 412]) tower(c, x, 190, 24, 40, x + 1);
    rubble(c, { x0: 284, x1: 356, y0: 174, y1: 194, n: 120, seed: 5, size: [2, 7], cols: ['#b88470', '#8c5c5c', '#c89880'], light: '#ffd0a0', shape: q => 16 * Math.sin(q * Math.PI) });
    // banners of the defenders
    for (const x of [27, 123, 463]) flagPole(c, x, 76, 98, 2);
  };
  const field = c => {
    wash(c, ['#8c5048', '#6c3840', '#44243c', '#24142c'], 188, H);
    rect(c, '#3c2040', 0, 190, W, 5); rect(c, '#c87c5c', 0, 195, W, 1);
    const r = rnd(9); for (let i = 0; i < 700; i++) { const k = r(), y = 196 + k * (H - 196); rect(c, r() > 0.6 ? '#c8805c' : '#2c1830', r() * W, y, 1 + k * 3, 1); }
  };
  A.image(A.bake('c9_walls_sky', W, H, back));
  A.live((c, f) => {
    const o = { kind: 'city', cols: ['#2c1c30', '#5c3040', '#94484c', '#d87c54'], glow: ['#7c2c20', '#d85c24', '#ffa844'], life: 190 };
    plume(c, f, 178, 150, { ...o, h: 130, r0: 5, r1: 17, wind: -50, n: 18, seed: 3, light: [1, 0.4] });
    plume(c, f + 60, 404, 140, { ...o, h: 100, r0: 4, r1: 13, wind: -36, n: 15, seed: 8, light: [1, 0.2] });
  });
  A.image(A.bake('c9_walls_city', W, H, city));
  A.image(A.bake('c9_walls_wall', W, H, walls));
  A.live((c, f) => {
    for (const [x, i] of [[27, 0], [123, 1], [463, 2]]) clothFlag(c, f, x + 1, 78, 22, 12, { design: (k, q) => Math.abs(q - 0.5) < 0.12 || Math.abs(k - 0.32) < 0.09 ? '#f4c848' : '#a82c38', seed: i });
    for (let i = 0; i < 14; i++) { const x = 18 + i * 34 + hash(i, 2) * 12; if (Math.abs(x - 318) < 40) continue; const up = (f + i * 5) % 20 < 10 ? 0 : 1; rect(c, '#2c1830', x, 118 - up, 3, 5); oval(c, '#d8a070', x + 1.5, 116 - up, 1.6, 1.6); rect(c, '#c8c0d0', x, 114 - up, 3, 1); }
  });
  A.image(A.bake('c9_walls_field', W, H, field));
  // the Ottoman host: ranks of turbans and red banners
  const army = [0, 1].map(v => A.bake('c9_walls_army' + v, W, H, c => {
    const coats = ['#a83438', '#2c5c6c', '#8c6c34', '#5c3c74', '#386c48'];
    for (let i = 0; i < 17; i++) { const x = 300 + i * 14 + hash(i, 1) * 5, y = 203 + (i % 2) * 7; if (x > 470) break; person(c, x, y - ((i + v) % 5 === 0 ? 1 : 0), 36 + (i % 2) * 5, { dir: -1, light: -1, view: i % 3 === 0 ? 'back' : 'side', coat: coats[i % 5], gown: true, legs: coats[(i + 2) % 5], sash: '#f0d8a8', hat: 'turban', hatCol: i % 4 ? '#f4ecdc' : '#e8c468', arm: (i + v) % 4 === 0 ? 'up' : 'down', ph: i + v * 2, hold: (i + v) % 4 === 0 ? (g, hx, hy) => { stroke(g, '#c8c4d8', curve([[hx, hy], [hx - 4, hy - 9], [hx - 2, hy - 16]]), 2, 1); } : null }); }
  }));
  const host = A.image(army[0], 0, 0);
  A.live((c, f) => {
    for (const [x, w] of [[292, 30], [372, 34], [452, 26]]) { flagPole(c, x, 134, 204, 2); clothFlag(c, f, x + 1, 136, w, 18, { dir: -1, design: (k, q, r) => Math.hypot((k - 0.5) * r, q - 0.5) < 0.24 ? '#f4c848' : '#b42c34', seed: x }); }
  });
  // the great bronze gun on its timber bed, and the gunners
  A.image(A.bake('c9_walls_gun', W, H, c => {
    c.translate(94, 0);
    poly(c, '#3c2030', [[14, 232], [150, 214], [164, 228], [24, 250]]); stroke(c, '#a86448', [[14, 232], [150, 214]], 2);
    for (const x of [30, 70, 116]) { rect(c, '#4c2c30', x, 226 - (x - 30) * 0.13, 16, 20); rect(c, '#c87c58', x + 13, 226 - (x - 30) * 0.13, 2, 20); }
    const barrel = [[20, 196], [150, 180], [154, 212], [22, 230]];
    poly(c, '#8c5c34', barrel); poly(c, '#e8a85c', [[20, 196], [150, 180], [150, 188], [20, 205]]); poly(c, '#ffd890', [[24, 198], [146, 183], [146, 185], [24, 201]]); poly(c, '#4c2c28', [[22, 220], [153, 203], [154, 212], [22, 230]]);
    for (const k of [0.06, 0.3, 0.55, 0.8, 0.95]) { const x = 20 + 130 * k; stroke(c, '#5c3428', [[x, 196 - 16 * k - 1], [x + 3, 229 - 17 * k]], 6); stroke(c, '#ffc878', [[x + 2, 196 - 16 * k], [x + 3, 206 - 16 * k]], 2); }
    oval(c, '#c8884c', 152, 196, 9, 18); oval(c, '#1c0c18', 153, 196, 5.5, 12);
    for (const [x, y] of [[176, 234], [196, 238], [186, 226]]) { oval(c, '#544458', x, y, 10, 9); oval(c, '#a48c90', x + 3, y - 3, 3, 3); }
  }));
  const gunner = bust(A, 'c9_gunner', {
    skin: ['#cc885c', '#76405c', '#fcb47c'], coat: ['#2c5468', '#1c2c48', '#f0946c'], collar: ['#a82c38', '#5c1c38'], iris: '#3c2014', brow: '#241420', stern: 1, mood: 'grave', eye: 5, look: [2, -1],
    beard: { col: '#2c1824', hi: '#6c4448', lo: '#180c18', long: -4 },
    hat: (c, s) => s(g => { poly(g, '#ece0cc', curve([[54, 58], [52, 32], [72, 14], [104, 12], [128, 26], [132, 50], [102, 44], [72, 50]], true)); onto(g, () => { for (const [a, b, d] of [[[54, 48], [90, 22], [126, 34]], [[60, 28], [96, 40], [118, 18]], [[56, 58], [90, 40], [132, 50]]]) stroke(g, '#a48490', curve([a, b, d]), 2); poly(g, '#a82c38', curve([[80, 18], [92, 4], [108, 16], [96, 26]], true)); stroke(g, '#ffd8a0', curve([[104, 14], [124, 26], [130, 46]]), 3, 1); }); })
  })(-52, 84);
  let shotAt = -10000, now = 0;
  A.live((c, f) => {
    const s = now - shotAt;
    if (s >= 0 && s < 1500) {
      if (s < 420) { glow(c, '#ffd060', 270, 194, 70 * (1 - s / 600), 44 * (1 - s / 600), 1); burst(c, f, 260, 195, { r: 22, t: s / 420, seed: 4 }); }
      if (s < 500) { const k = s / 500; oval(c, '#2c1c28', 262 + k * 56, 194 - k * 52 - Math.sin(k * Math.PI) * 22, 4, 4); }
      else burst(c, f, 318, 144, { r: 28, t: (s - 500) / 1000, seed: 9 });
      for (let i = 0; i < 12 && s > 500; i++) { const k = (s - 500) / 1000; rect(c, '#c89880', 318 + Math.cos(i * 0.7) * k * 46, 146 - Math.sin(i * 0.6) * k * 30 + k * k * 50, 3, 3); }
    }
    for (let i = 0; i < 24; i++) { const q = ((f * 0.7 + i * 19) % 120) / 120; rect(c, i % 3 ? '#c8a8a0' : '#ffa850', (i * 53 + q * 40) % W, i % 3 ? q * 230 : 220 - q * 200, 1, 1); }
  });
  return {
    tick(t) {
      now = t; const cycle = t % 3800;
      if (cycle >= 200 && t - shotAt > 2000) shotAt = t;
      host.setTexture(army[Math.floor(t / 480) % 2]); gunner.tick(t, null);
      zoomTo(A, 1 + 0.07 * ease(t / 8000), 270, 130);
    }
  };
}

// ---------------------------------------------------------------- 1498: round Africa

export function gama(A) {
  const SEA = 146;
  const back = c => {
    sky(c, { cols: ['#2c5cb0', '#4c88cc', '#84b8e0', '#c4e0e8', '#f8ecc8'], y1: SEA, seed: 6, sun: { at: [420, 46], r: 13, col: '#fff0b0', reach: 9 }, clouds: [[80, 36, 1.5, 3, ['#7c9cc8', '#d0dcf0', '#fffaf0'], [0.9, -0.2]], [250, 24, 1, 12, ['#7c9cc8', '#d0dcf0', '#fffaf0'], [0.9, 0]], [330, 96, 1.2, 8, ['#8cacd0', '#dce4f0', '#fffaf0'], [0.6, -0.4]]] });
    // the flat-topped mountain at the foot of Africa, and the peaks beside it
    const coast = x => x < 196 ? Math.min(46, Math.max(0, (x - 24) * 0.9), Math.max(0, (180 - x) * 1.6) + 18) + (x > 172 ? (196 - x) * 0.1 : 0) : Math.max(0, 30 - Math.abs(x - 214) * 0.9) + Math.max(0, 18 - Math.abs(x - 244) * 0.7);
    for (let x = 0; x < 270; x++) { const h = coast(x) + (hash(x >> 3, 1) - 0.5) * 3; if (h > 1) { rect(c, '#5c6c94', x, SEA - h, 1, h); rect(c, '#e8d4b0', x, SEA - h, 1, 1); if (hash(x, 7) > 0.6) rect(c, '#48587c', x, SEA - h + 3, 1, h * hash(x, 9)); if (h > 12) rect(c, '#6c8c78', x, SEA - 8 - hash(x >> 2, 3) * 4, 1, 12); } }
  };
  A.image(A.bake('c9_gama_sky', W, H, back));
  A.live((c, f) => gulls(c, f, 6, 52, '#ffffff', 2));
  const mirror = sheet(back);
  A.live((c, f) => {
    water(c, f, mirror, { y0: SEA, y1: H, tint: '#14648c', strength: 0.55, squash: 0.9, sway: 4, lines: '#c8f0f8', glints: [[420, 24, '#fff4c8']] });
    for (let i = 0; i < 70; i++) { const d = hash(i, 3), y = SEA + 4 + d * d * 110, w = 4 + d * 26, x = (hash(i, 4) * 700 + f * (0.6 + d * 2.2)) % 540 - 40, up = Math.sin(f / 5 + i) * 1.5; stroke(c, '#0c4870', curve([[x, y + 2], [x + w / 2, y - 1 + up], [x + w, y + 2]]), 1); if (i % 3 === 0) stroke(c, '#e0f8ff', [[x + w * 0.3, y - 1 + up], [x + w * 0.7, y - 1 + up]], 1); }
  });
  const little = sprite(A, 'c9_gama_far', 80, 80, c => carrack(c, 40, 70, 0.42, 1));
  const two = A.image(little, 236, 82);
  const main = [0, 1, 2, 3].map(v => sprite(A, 'c9_gama_ship' + v, 200, 170, c => carrack(c, 96, 150, 1.28, 1, v * 4)));
  const ship = A.image(main[0], 66, 40);
  A.live((c, f) => {
    foam(c, f, 170, 192, 150, 1);
    for (let i = 0; i < 3; i++) { const q = ((f + i * 6) % 46) / 46; if (q < 0.5) { const x = 262 + i * 22 + q * 34, y = 204 + i * 3 - Math.sin(q * 2 * Math.PI) * 14; stroke(c, '#2c4c70', curve([[x - 9, y + 3], [x, y - 3], [x + 9, y + 2]]), 6, 2); poly(c, '#2c4c70', [[x - 2, y - 4], [x + 3, y - 10], [x + 4, y - 3]]); stroke(c, '#a8d0e0', curve([[x - 6, y], [x + 2, y - 4]]), 1); } }
  });
  A.image(A.bake('c9_gama_rail', W, H, c => {
    poly(c, '#4c2c30', [[292, 214], [W, 196], [W, H], [276, H]]);
    for (let x = 300; x < 480; x += 22) { const y = 214 - (x - 292) * 0.09; rect(c, '#5c3834', x, y - 24, 7, 26); rect(c, '#e8a868', x + 5, y - 24, 2, 26); }
    stroke(c, '#6c4034', [[286, 190], [W + 4, 170]], 9); stroke(c, '#ffc880', [[286, 186], [W + 4, 166]], 2);
    stroke(c, '#d8c090', [[476, -4], [420, 182]], 2); stroke(c, '#d8c090', [[W + 4, 40], [446, 180]], 1);
    for (let k = 0; k < 9; k++) stroke(c, '#c8ac7c', [[476 - 56 * k / 9, -4 + 186 * k / 9], [W + 4 - 34 * k / 9, 40 + 140 * k / 9]], 1);
    for (const r of [13, 9, 5]) { const ring = [...Array(21)].map((_, i) => [318 + Math.cos(i / 20 * 6.283) * r, 214 + Math.sin(i / 20 * 6.283) * r * 0.45]); stroke(c, r % 2 ? '#d8b880' : '#a88458', ring, 3); }
  }));
  const captain = bust(A, 'c9_gama', {
    flip: true, skin: ['#dc9c74', '#8c506c', '#fcc894'], coat: ['#3c2c58', '#1c1434', '#c8a0d8'], collar: ['#8c2c3c', '#541c34'], iris: '#3c2414', brow: '#2c1820', stern: 1, eye: 5, look: [2, -1], hair: ['#2c1c2c', '#5c4054'],
    beard: { col: '#342030', hi: '#6c4c60', lo: '#180c1c', long: 10 },
    hat: (c, s) => { s(g => { poly(g, '#241c3c', curve([[50, 50], [58, 30], [90, 18], [124, 26], [136, 46], [104, 42], [70, 48]], true)); onto(g, () => stroke(g, '#6c5c90', curve([[88, 20], [122, 28], [133, 44]]), 3, 1)); }); s(g => { poly(g, '#30244c', curve([[52, 48], [86, 40], [130, 43], [142, 50], [120, 54], [88, 50], [56, 58]], true)); onto(g, () => stroke(g, '#e8c060', curve([[60, 50], [92, 44], [134, 48]]), 2)); }); },
    extra: (c, s) => s(g => { for (let i = 0; i <= 14; i++) { const a = i / 14 * Math.PI, x = 92 - Math.cos(a) * 40, y = 130 + Math.sin(a) * 36; oval(g, '#e8b848', x, y, 3, 3); rect(g, '#fff0b0', x - 1, y - 2, 1, 1); } })
  })(326, 72);
  return {
    tick(t, say) {
      ship.setTexture(main[Math.floor(t / 250) % 4]); ship.setPosition(Math.round(60 + Math.min(34, t / 280)), 40 + Math.round(Math.sin(t / 620) * 2));
      two.setPosition(Math.round(232 + t / 500), 82 + Math.round(Math.sin(t / 540 + 1)));
      captain.tick(t, say); zoomTo(A, 1 + 0.06 * ease(t / 7000), 210, 130);
    }
  };
}

// ---------------------------------------------------------------- the way home

export function home(A) {
  const back = c => harbourSky(c, true), shore = c => genoaShore(c, true);
  A.image(A.bake('c9_home_sky', W, H, back));
  A.live((c, f) => { for (let i = 0; i < 24; i++) if ((f + i * 9) % 29 < 3) rect(c, '#ffffff', hash(i, 1, 8) * W, hash(i, 2, 8) * 80, 2, 2); });
  A.image(A.bake('c9_home_town', W, H, shore));
  const mirror = sheet(c => { back(c); shore(c); });
  A.live((c, f) => water(c, f, mirror, { y0: 178, y1: 206, tint: '#101c48', strength: 0.3, squash: 2.2, sway: 2, lines: '#a8bce8', glints: [[386, 16, '#dce6ff'], [62, 7, '#ffd070'], [170, 6, '#ffa850'], [284, 6, '#ffa850']] }));
  const s = sprite(A, 'c9_home_ship', 150, 130, c => carrack(c, 70, 118, 0.72, 1));
  const ship = A.image(s, 92, 76);
  A.image(A.bake('c9_home_quay', W, H, c => {
    quay(c, true);
    // the finished chart, pinned up on its stand
    for (const x of [392, 462]) { stroke(c, '#2c1828', [[x, 218], [x + (x < 420 ? 8 : -8), 112]], 5); stroke(c, '#a87058', [[x + 2, 218], [x + (x < 420 ? 10 : -6), 112]], 1); }
    rect(c, '#4c2c30', 384, 104, 90, 72); rect(c, '#f0dcb0', 388, 108, 82, 64);
    c.save(); c.beginPath(); c.rect(388, 108, 82, 64); c.clip(); chart(c, 384, 114, 80, 52); c.restore();
    for (const [x, y] of [[390, 110], [466, 110], [390, 168], [466, 168]]) rect(c, '#a8443c', x, y, 3, 3);
    person(c, 252, 210, 66, { dir: 1, light: 1, coat: '#8c3c48', gown: true, legs: '#54203c', hair: '#d8d0d4', hat: 'felt', hatCol: '#2c4c6c', skin: '#e0a880', arm: 'up', ph: 1.2, hold: (g, x, y) => stroke(g, '#f4ecdc', [[x, y], [x + 7, y - 10]], 2) });
  }));
  let now = 0;
  A.live((c, f) => {
    for (const [x, y] of [[374, 186], [86, 168]]) { glow(c, '#ffa844', x, y, 34, 30, 0.6 + Math.sin(f / 3 + x) * 0.06); rect(c, '#3c2430', x - 3, y - 6, 7, 2); rect(c, '#ffd070', x - 2, y - 4, 5, 8); rect(c, '#fff0b0', x - 1, y - 2 + (f % 3 === 0), 2, 4); rect(c, '#3c2430', x - 3, y + 4, 7, 2); }
    riftTear(c, f, 240, 82, 1 - ease((now - 1300) / 1400));
    for (let i = 0; i < 26; i++) { const q = ((f + i * 11) % 80) / 80, a = i * 2.4; c.globalAlpha = 1 - q; if (now > 1300) rect(c, i % 2 ? '#e8c8ff' : '#fff0c0', 240 + Math.cos(a) * q * 90, 82 + Math.sin(a) * q * 60 + q * q * 40, 2, 2); } c.globalAlpha = 1;
  });
  const party = heroParty(A, { light: '#c8d0ff', ground: 217 });
  return { tick(t) { now = t; party.tick(t); ship.setPosition(92, 76 + Math.round(Math.sin(t / 800))); zoomTo(A, 1 + 0.08 * ease(t / 4000), 240, 110); } };
}

export default { compass, steppe, genoa, walls, gama, home };

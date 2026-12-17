// Chapter 26, shot 2: 1946, a line comes down across Europe. A fence drops into place
// post by post, from the far end to our feet: lit shop windows on one side, grey
// blocks and a watchtower on the other. Facts: Stearns 8th ed., chapter 26 ("Iron
// Curtain", free and repressed societies). The fence, tower and signs are general
// knowledge. Original art, painted in code.

import { rect, poly, oval, curve, stroke, rnd, onto } from '../core/anime.js';
import { W, H, ease, zoomTo } from './kit.js';
import { thread, mist } from './smoke.js';
import { tone, hash, camera, glow, sky, sideWall, frontWall, houseFront, rubble, paving, searchlight, person } from './scenery.js';
import { bigHead, sheetOf, tones } from './closeup.js';

const CAM = camera(214, 138), MOON = [66, 44], FENCE = 66;

// Cool moonlight on everything, and warm light low down on the western side.
const moonlit = (warm = 0) => (t, u, up, z) => tone(tone(t, '#141438', 0.4), '#ffa050', warm * Math.max(0, 0.55 - up / 260));

// The guard on the eastern side, close to us. Painted facing right, then mirrored.
const PW = 170, PH = 220, GT = tones('#cc9c84', '#8c6068', '#e8c0ac');
function guard(A, blink) {
  return A.bake(`c26_guard_${blink}`, PW, PH, out => {
    const k = document.createElement('canvas'); k.width = PW; k.height = PH;
    const c = k.getContext('2d', { willReadFrequently: true }), sheet = sheetOf(c, PW, PH), r = rnd(17);
    sheet(g => {                                        // a heavy winter greatcoat
      poly(g, '#5c5844', curve([[4, 220], [14, 160], [40, 130], [74, 118], [114, 118], [146, 134], [162, 170], [168, 220]], true));
      onto(g, () => {
        poly(g, '#3c3a38', [[0, 108], [62, 108], [56, 160], [70, 220], [0, 220]]);
        for (let i = 0; i < 380; i++) rect(g, r() > 0.5 ? '#6c6850' : '#48443c', r() * PW, 120 + r() * 100, 2, 1);
        stroke(g, '#c8d4f0', curve([[134, 126], [154, 152], [164, 212]]), 3, 2);
        stroke(g, '#2c2a2c', [[104, 144], [104, 220]], 3);
      });
    });
    bigHead(c, sheet, { t: GT, blink, jaw: 'strong', stern: 1, mood: 'grave', look: [2, 0], iris: '#4c5c74', brow: '#3c2820', browW: 4, eye: 5.6, blush: 0.2 });
    for (let i = 0; i < 90; i++) { const x = 80 + r() * 38, y = 96 + r() * 14; if (Math.hypot((x - 98) / 22, (y - 92) / 20) < 1) rect(c, '#9c7470', x, y, 1, 1); }
    sheet(g => {                                        // a fur winter cap with the flaps tied up, a red star
      poly(g, '#4c4048', curve([[50, 58], [50, 30], [70, 14], [100, 10], [124, 22], [132, 46], [124, 56], [96, 50], [70, 54], [64, 74], [52, 72]], true));
      onto(g, () => { for (let i = 0; i < 520; i++) rect(g, r() > 0.55 ? '#6c5c60' : '#342c38', 46 + r() * 90, 8 + r() * 68, 1, 2); stroke(g, '#a8b0d0', curve([[86, 12], [118, 18], [131, 40]]), 2, 1); });
    });
    sheet(g => { poly(g, '#5c4c54', curve([[76, 28], [100, 22], [122, 34], [124, 50], [98, 46], [74, 50]], true)); onto(g, () => { for (let i = 0; i < 160; i++) rect(g, i % 2 ? '#7c6a6c' : '#44384a', 72 + r() * 56, 22 + r() * 30, 1, 2); }); });
    sheet(g => { poly(g, '#c82c34', [[103, 29], [106, 36], [113, 36], [108, 40], [110, 47], [103, 43], [96, 47], [98, 40], [93, 36], [100, 36]]); rect(g, '#f8c844', 102, 36, 3, 3); });
    for (const d of [-1, 1]) sheet(g => {               // collar with its red tabs
      const X = v => 98 + d * v;
      poly(g, d < 0 ? '#4c483c' : '#706c54', [[X(8), 130], [X(30), 118], [X(46), 132], [X(20), 152], [X(2), 150]]);
      onto(g, () => poly(g, '#a83038', [[X(16), 130], [X(28), 124], [X(36), 133], [X(22), 141]]));
    });
    stroke(c, '#2c2024', [[50, 132], [76, 220]], 6); stroke(c, '#7c5c4c', [[52, 132], [78, 220]], 2);   // rifle strap
    out.save(); out.translate(PW, 0); out.scale(-1, 1); out.drawImage(k, 0, 0); out.restore();
  });
}

export function curtain(A) {
  A.image(A.bake('c26_cur_sky', W, H, c => {
    sky(c, { cols: ['#0c0e28', '#1a1c48', '#30305e', '#54487a'], y1: 150, stars: 90, seed: 12, sun: { at: MOON, r: 11, col: '#dce4ff', core: '#ffffff', reach: 7 },
      clouds: [[130, 34, 1.2, 5, ['#1a1c40', '#2e2e5c', '#7c80b0'], [-0.8, 0.2]], [330, 52, 1.6, 9, ['#181a3c', '#282a54', '#60649c'], [-0.9, 0.1]], [440, 22, 1.1, 2, ['#181a3c', '#282a54', '#60649c'], [-0.9, 0.2]]] });
    // far rooftops: lit on the west, nearly dark on the east
    for (let x = -6; x < W; x += 17) { const h = 14 + hash(x, 3) * 26, west = x < 206; rect(c, '#24224a', x, 142 - h, 15, h + 4); poly(c, '#1c1a3e', [[x - 1, 142 - h], [x + 7, 135 - h], [x + 16, 142 - h]]); for (let y = 146 - h; y < 140; y += 6) for (let i = 0; i < 2; i++) if (hash(x + i, y) > (west ? 0.45 : 0.92)) rect(c, west ? '#ffcc80' : '#c8c8a0', x + 3 + i * 6, y, 2, 3); }
    rect(c, '#1c1a3c', 210, 136, 270, 8);
  }));
  A.image(A.bake('c26_cur_street', W, H, c => {
    const shopwin = (i, j) => j === 0 ? 'lit' : hash(i, j, 61) > 0.55 ? 'lit' : 'dark';
    paving(c, CAM, 140, ['#48406c', '#38325a', '#2a2648', '#1c1a36', '#121026'], { line: '#141230', light: '#a8b0ff', seed: 41 });
    sideWall(c, CAM, { k: -188, z0: 0.82, z1: 4.6, top: -128, foot: 74, deep: 240, haze: '#3c3868', far: 0.14, paint: houseFront({ col: '#a0604c', trim: '#c8a890', foot: 74, h: 202, bay: 48, floor: 52, seed: 61, win: shopwin, doors: 4, lamp: moonlit(0.9) }) });
    sideWall(c, CAM, { k: 318, z0: 1.05, z1: 4.6, top: -104, foot: 74, deep: 240, haze: '#3c3868', far: 0.14, paint: houseFront({ col: '#6c6c7c', trim: '#8c8c98', foot: 74, h: 178, bay: 34, floor: 36, seed: 88, doors: 6, glassCol: '#10121e', win: (i, j) => hash(i, j, 88) > 0.93 ? 'lit' : 'dark', lamp: moonlit() }) });
    // the cleared strip east of the fence: raked sand and crossed steel
    poly(c, '#5c5668', [[CAM.x(FENCE, 6), CAM.y(92, 6)], [CAM.x(FENCE + 92, 6), CAM.y(92, 6)], [CAM.x(FENCE + 92, 0.8), CAM.y(92, 0.8)], [CAM.x(FENCE, 0.8), CAM.y(92, 0.8)]]);
    for (let z = 0.9; z < 5; z *= 1.09) stroke(c, '#7c7688', [[CAM.x(FENCE + 6, z), CAM.y(92, z)], [CAM.x(FENCE + 88, z), CAM.y(92, z)]], 1);
    for (const z of [1.25, 1.75, 2.6]) { const x = CAM.x(FENCE + 46, z), y = CAM.y(92, z), s = 20 / z; for (const [a, b] of [[-1, -1], [1, -1]]) { stroke(c, '#1c1a28', [[x + a * s, y], [x - a * s, y - s * 1.4]], Math.max(1, 5 / z)); stroke(c, '#8c94c0', [[x + a * s - 1, y - 1], [x - a * s - 1, y - s * 1.4]], 1); } }
    // the western street: awnings, hanging signs, a car
    for (const [z, col] of [[1.2, '#c84c54'], [1.75, '#3c8c8c'], [2.6, '#d89c48']]) {
      const a = CAM.x(-188, z), b = CAM.x(-188, z * 1.2), y = CAM.y(16, z), y2 = CAM.y(16, z * 1.2), d = 26 / z;
      poly(c, col, [[a, y], [b, y2], [b + d, y2 + d * 0.5], [a + d, y + d * 0.6]]); for (let i = 1; i < 6; i += 2) { const q = i / 6, r2 = (i + 1) / 6; poly(c, '#f0e4d8', [[a + (b - a) * q, y + (y2 - y) * q], [a + (b - a) * r2, y + (y2 - y) * r2], [a + (b - a) * r2 + d, y + (y2 - y) * r2 + d * 0.55], [a + (b - a) * q + d, y + (y2 - y) * q + d * 0.57]]); }
    }
    const car = (x, y, s, col) => {
      c.globalAlpha = 0.5; oval(c, '#0c0a1c', x, y + 2 * s, 36 * s, 4 * s); c.globalAlpha = 1;
      poly(c, col, curve([[x - 34 * s, y - 4 * s], [x - 32 * s, y - 16 * s], [x - 16 * s, y - 18 * s], [x - 8 * s, y - 30 * s], [x + 12 * s, y - 30 * s], [x + 22 * s, y - 18 * s], [x + 33 * s, y - 14 * s], [x + 34 * s, y - 3 * s], [x, y - s]], true));
      poly(c, '#ffd8a0', [[x - 11 * s, y - 19 * s], [x - 5 * s, y - 27 * s], [x + 1 * s, y - 27 * s], [x + 1 * s, y - 19 * s]]); poly(c, '#7480b0', [[x + 4 * s, y - 27 * s], [x + 10 * s, y - 27 * s], [x + 17 * s, y - 19 * s], [x + 4 * s, y - 19 * s]]);
      stroke(c, '#e8d0d8', [[x - 30 * s, y - 16 * s], [x + 30 * s, y - 13 * s]], 1);
      for (const d of [-20, 21]) { oval(c, '#0c0a18', x + d * s, y - 2 * s, 7 * s, 7 * s); oval(c, '#a8a4b8', x + d * s, y - 2 * s, 3 * s, 3 * s); }
      rect(c, '#fff4c0', x + 32 * s, y - 11 * s, 3 * s, 3 * s); rect(c, '#e84048', x - 34 * s, y - 11 * s, 2 * s, 3 * s);
    };
    car(104, 186, 0.8, '#4c6c94');
    // the watchtower on the far side of the strip
    const T = 352, L = '#9ca4d8';
    for (const [a, b] of [[T - 22, T - 14], [T + 22, T + 14]]) { stroke(c, '#22202e', [[a, 196], [b, 96]], 4); stroke(c, L, [[a - 1, 196], [b - 1, 96]], 1); }
    for (const y of [120, 152, 182]) { const w = 14 + (y - 96) * 0.08; stroke(c, '#22202e', [[T - w, y], [T + w, y - 26]], 2); stroke(c, '#22202e', [[T + w, y], [T - w, y - 26]], 2); rect(c, '#2c2a3c', T - w, y - 1, w * 2, 3); }
    rect(c, '#38364c', T - 28, 74, 56, 24); rect(c, '#22202e', T - 30, 96, 60, 5); rect(c, L, T - 30, 96, 60, 1); rect(c, L, T - 28, 74, 2, 22);
    rect(c, '#14121e', T - 22, 78, 44, 12); rect(c, '#d8c880', T - 20, 79, 12, 10); rect(c, '#22202e', T - 15, 81, 4, 8); oval(c, '#22202e', T - 13, 81, 3, 3);
    poly(c, '#2c2a40', [[T - 34, 74], [T, 58], [T + 34, 74]]); stroke(c, L, [[T - 34, 74], [T, 58]], 1);
  }));
  // neon and lamps of the west, the searchlight of the east
  A.live((c, f) => {
    for (const [x, y, w, col] of [[34, 122, 36, '#ff5c7c'], [92, 130, 22, '#5ce8f0'], [130, 136, 14, '#ffd058']]) { const on = (f + x) % 37 > 2; glow(c, col, x, y, w, 10, on ? 0.6 : 0.2); rect(c, on ? col : '#3c2c4c', x - w / 2, y - 4, w, 7); for (let i = x - w / 2 + 3; i < x + w / 2 - 3; i += 5) rect(c, on ? '#fff8f0' : '#584860', i, y - 2, 3, 3); }
    for (const [x, y] of [[40, 176], [118, 164], [160, 156]]) glow(c, '#ffb460', x, y, 40, 10, 0.45);
    searchlight(c, 330, 84, -2.0 + Math.sin(f * 0.05) * 0.35, 250, 34, '#dce8ff', 0.34);
    glow(c, '#e8f0ff', 330, 84, 12, 12, 0.9); rect(c, '#ffffff', 328, 82, 4, 4);
  });
  // the fence drops into place, far posts first
  const posts = [6, 4.6, 3.6, 2.85, 2.3, 1.9, 1.6, 1.36, 1.17, 1.02, 0.9, 0.8];
  const spans = [0, 1, 2, 3].map(g => A.bake('c26_cur_fence' + g, W, H, c => {
    for (let i = g * 3; i < Math.min(posts.length - 1, g * 3 + 3); i++) {
      const z0 = posts[i], z1 = posts[i + 1], at = (z, v) => [CAM.x(FENCE, z), CAM.y(v, z)];
      for (const v of [2, 22, 42, 62, 80]) {             // strands with barbs, sagging between posts
        const a = at(z0, v), b = at(z1, v), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 3 / z0];
        stroke(c, '#c0c4e0', curve([a, m, b]), 1);
        for (let q = 0.2; q < 1; q += 0.3) { const x = a[0] + (b[0] - a[0]) * q, y = a[1] + (b[1] - a[1]) * q + 2 / z0, s = Math.max(1, 3 / z1); stroke(c, '#e8ecff', [[x - s, y - s], [x + s, y + s]], 1); stroke(c, '#9ca0c0', [[x + s, y - s], [x - s, y + s]], 1); }
      }
      for (let q = 0; q < 1; q += 0.2) { const z = z0 + (z1 - z0) * q, [x, y] = at(z, 82), R = 11 / z; c.strokeStyle = '#8c90b4'; c.lineWidth = 1; c.beginPath(); c.ellipse(x, y, R * 0.7, R, 0, 0, Math.PI * 2); c.stroke(); }
      const [x, foot] = at(z1, 92), [, top] = at(z1, -8), w = Math.max(1, Math.round(7 / z1));
      rect(c, '#3c3448', x - w / 2, top, w, foot - top); rect(c, '#b8c0f0', x - w / 2, top, 1, foot - top); rect(c, '#24202e', x + w / 2 - 1, top, 1, foot - top);
      stroke(c, '#3c3448', [[x, top], [x - w * 2, top - w * 2]], Math.max(1, w * 0.7));
    }
  }));
  const fence = spans.map(k => A.image(k, 0, -H));
  // people, before and after the line comes down
  const west = [0, 1, 2, 3].map(v => A.bake('c26_cur_west' + v, W, H, c => {
    const ph = v * Math.PI / 2, o = { glowCol: '#ffc880', darkCol: '#141034', light: -1, dir: 1 };
    const p = (x, y, h, q) => { c.globalAlpha = 0.5; oval(c, '#0c0a20', x + 4, y, h * 0.22, 3); c.globalAlpha = 1; person(c, x, y, h, { ...o, ...q }); };
    p(152, 196, 46, { coat: '#4c7c74', legs: '#3c3458', hat: 'felt', hatCol: '#7c5448', view: 'back' });
    p(176, 208, 58, { coat: '#b85458', gown: true, legs: '#4c3450', hat: 'scarf', hatCol: '#e8b450', arm: 'up', ph });
    p(196, 216, 40, { coat: '#d8a44c', legs: '#4c5484', hair: '#a87040', arm: v < 2 ? 'up' : 'down', ph });
    p(220, 221, 68, { coat: '#54649c', legs: '#34305c', hat: 'felt', hatCol: '#4c3c50', arm: 'cheer', ph: ph * 1.2 });
    // and one, far across the strip, looking back
    person(c, 300, 188, 42, { ...o, dir: -1, light: -1, coat: '#54506c', legs: '#34324a', hat: 'cap', hatCol: '#44405c', arm: v === 1 ? 'up' : 'down', ph });
  }));
  const folk = A.image(west[0], 0, 0);
  A.live((c, f) => {
    thread(c, f, 404, 62, { h: 46, w: 5, wind: 26, sway: 6, light: [-1, 0], seed: 5, alpha: 0.7, cols: ['#24224a', '#48486c', '#8c90b8'] });
    mist(c, f, { y: 216, h: 9, speed: 0.35, seed: 3, gap: 0.4, alpha: 0.35, x0: 220, cols: ['#2c2c54', '#54588c', '#a8b0e0'], light: [-0.6, -0.8] });
    for (let i = 0; i < 60; i++) { const x = (i * 47 + f * 0.7 + Math.sin(f / 10 + i) * 8) % W, y = (i * 23 + f * (1.4 + (i % 3) * 0.4)) % H; rect(c, '#dce4ff', x, y, i % 7 ? 1 : 2, i % 7 ? 1 : 2); }
  });
  const man = A.image(guard(A, 0), 330, 30);
  let landed = 0;
  return {
    tick(t) {
      fence.forEach((s, g) => { const k = Math.max(0, Math.min(1, (t - 500 - g * 420) / 380)); s.setY(-H * (1 - k * k)).setAlpha(k > 0 ? 1 : 0); });
      while (landed < 4 && t > 880 + landed * 420) { landed++; A.scene.cameras.main.shake(140, 0.003 + landed * 0.001); }
      folk.setTexture(west[Math.floor(t / 360) % 4]);
      man.setTexture(guard(A, t % 3800 > 3660 ? 1 : 0)).setPosition(330, 30 + (Math.sin(t / 1200) > 0 ? 1 : 0));
      zoomTo(A, 1.07 - 0.07 * ease(t / 8000), 230, 140);
    }
  };
}

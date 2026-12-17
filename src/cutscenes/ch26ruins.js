// Chapter 26, shot 1: a ruined European city on a cold morning in 1945, a queue for
// food, and two new flags standing over it all. Facts: Stearns 8th ed., chapter 26
// (Western and Eastern Europe devastated by the war, two superpowers, loans to
// rebuild). Original art, painted in code.

import { rect, poly, oval, curve, stroke, rnd, onto } from '../core/anime.js';
import { W, H, ease, zoomTo } from './kit.js';
import { plume, thread, mist } from './smoke.js';
import { tone, hash, sheet, camera, glow, sky, sideWall, frontWall, houseFront, jagged, rubble, paving, water, clothFlag, flagPole, person } from './scenery.js';
import { bigHead, sheetOf, tones, strands } from './closeup.js';
import { usa, ussr } from './ch26parts.js';

const SUN = [214, 142], HAZE = '#d8a898', CAM = camera(214, 148);

// Walls seen against the low sun: cold in front, warm only near the ground.
const against = (fog, edge) => (t, u, up, z) => {
  const n = tone(t, '#2c2a50', 0.45);
  return tone(edge && edge(u) ? tone(n, '#ffc890', 0.5) : n, '#d09488', Math.max(0, 0.18 - up / 1600) + fog);
};

// The woman close to us: tired, a checked headscarf, a tin can for soup.
const PW = 180, PH = 224, WT = tones('#d8a488', '#a06c66', '#f4c4a0');
function mother(A, blink) {
  return A.bake(`c26_mother_${blink}`, PW, PH, c => {
    const sheet = sheetOf(c, PW, PH), r = rnd(31);
    sheet(g => {                                        // a man's old coat, too big for her
      poly(g, '#5c5668', curve([[2, 224], [12, 164], [40, 132], [74, 118], [114, 118], [144, 132], [164, 168], [172, 224]], true));
      onto(g, () => {
        poly(g, '#3c3850', [[0, 108], [60, 108], [52, 162], [70, 224], [0, 224]]);
        for (let i = 0; i < 380; i++) rect(g, r() > 0.5 ? '#6c6678' : '#4a4458', r() * PW, 120 + r() * 100, 2, 1);
        stroke(g, '#f0b090', curve([[132, 124], [154, 150], [168, 214]]), 3, 2); stroke(g, '#34304a', curve([[96, 140], [106, 180], [100, 224]]), 4);
      });
    });
    bigHead(c, sheet, { t: WT, blink, jaw: 'soft', nose: 0, look: [2, 0.5], iris: '#5c6c58', brow: '#6c4434', browW: 3, eye: 5.8, lash: 1, lip: '#a0544c', blush: 0.14, mood: 'grave' });
    stroke(c, WT.shade, curve([[82, 80], [84, 92], [90, 100]]), 2); stroke(c, WT.shade, [[84, 77], [96, 79]], 1); stroke(c, WT.shade, [[110, 77], [118, 79]], 1);   // hunger and little sleep
    sheet(g => {                                        // her hair slipping out
      poly(g, '#8c5c3c', curve([[72, 46], [96, 40], [120, 48], [118, 56], [100, 51], [86, 56], [78, 66], [74, 80], [66, 70], [66, 54]], true));
      onto(g, () => strands(g, ['#b88058', '#5c3828'], [[[118, 50], [98, 47], [80, 60]], [[108, 47], [88, 52], [72, 74]], [[96, 43], [78, 50], [70, 68]]], 1, 1));
    });
    sheet(g => {                                        // a checked headscarf knotted under the chin
      poly(g, '#8c3c48', curve([[50, 66], [52, 36], [70, 18], [96, 14], [120, 24], [130, 44], [124, 52], [112, 40], [92, 36], [76, 46], [70, 64], [70, 86], [78, 106], [92, 116], [80, 126], [62, 112], [50, 92]], true));
      onto(g, () => {
        for (let x = 44; x < 136; x += 9) { rect(g, '#c87860', x, 10, 2, 120); }
        for (let y = 16; y < 126; y += 9) { rect(g, '#5c2438', 44, y, 92, 2); }
        g.globalAlpha = 0.45; poly(g, '#201438', [[40, 10], [72, 16], [62, 60], [68, 130], [40, 130]]); g.globalAlpha = 1;
        stroke(g, '#ffc098', curve([[90, 16], [116, 24], [128, 44]]), 2, 1);
      });
    });
    sheet(g => { poly(g, '#8c3c48', curve([[84, 116], [96, 112], [104, 120], [96, 126], [108, 146], [96, 144], [90, 130], [78, 150], [70, 142], [82, 122]], true)); onto(g, () => { stroke(g, '#c87860', [[86, 122], [76, 144]], 2); stroke(g, '#5c2438', [[96, 124], [104, 144]], 2); }); });
    for (const d of [-1, 1]) sheet(g => {               // wide collar
      const X = v => 98 + d * v;
      poly(g, d < 0 ? '#4a4460' : '#746c80', [[X(12), 134], [X(34), 126], [X(46), 140], [X(24), 162], [X(6), 196]]);
      onto(g, () => stroke(g, d < 0 ? '#6c6680' : '#f0b494', [[X(34), 127], [X(45), 140], [X(24), 161]], 1));
    });
    sheet(g => {                                        // the tin can she holds against her, in a knitted mitten
      poly(g, '#8c909c', [[106, 176], [148, 176], [144, 214], [110, 214]]);
      onto(g, () => { rect(g, '#5c5c74', 106, 176, 12, 40); rect(g, '#e8d0b8', 140, 176, 4, 40); for (const y of [184, 190, 204]) rect(g, '#6c6c80', 106, y, 44, 1); rect(g, '#a86448', 122, 194, 8, 6); });
      oval(g, '#c8c4cc', 127, 176, 21, 5); oval(g, '#34303c', 127, 176, 18, 3.6);
    });
    stroke(c, '#c8c4cc', curve([[107, 178], [127, 160], [147, 178]]), 2);
    sheet(g => {
      poly(g, '#4c6470', curve([[96, 196], [112, 190], [128, 194], [134, 206], [128, 216], [106, 218], [92, 212]], true));
      onto(g, () => { for (let x = 92; x < 136; x += 4) rect(g, '#3c4c60', x, 190, 1, 30); stroke(g, '#c89c90', curve([[112, 191], [128, 195], [133, 205]]), 2); });
    });
    sheet(g => { poly(g, '#56506a', [[46, 224], [70, 196], [98, 198], [100, 214], [74, 224]]); onto(g, () => stroke(g, '#7c7490', [[68, 198], [96, 200]], 2)); });
  });
}

export function ruins(A) {
  const back = c => sky(c, { cols: ['#2c3664', '#566494', '#9c8cac', '#e4ac94', '#fcdca8'], y1: 170, stars: 14, seed: 8, sun: { at: SUN, r: 12, col: '#ffeab8', reach: 10 },
    clouds: [[64, 34, 1.3, 21, ['#4c5484', '#7c749c', '#e4ac9c'], [0.8, 0.5]], [300, 24, 1.5, 6, ['#4c5484', '#7c749c', '#e4ac9c'], [-0.5, 0.7]], [446, 62, 1.1, 14, ['#545888', '#8c7ca0', '#e0a898'], [-0.8, 0.3]]] });
  const far = c => {
    for (const [s, foot, fog, seed] of [[0.14, 164, 0.66, 13], [0.22, 174, 0.44, 27]]) {
      const r = rnd(seed); let x = -6;
      while (x < W) { const b = 2 + (r() * 3 | 0), w = Math.round(b * 46 * s), h = (90 + r() * 200) * s, k = seed * 31 + x; frontWall(c, { x, foot, w, h, s, haze: HAZE, fog, paint: houseFront({ col: '#74586c', foot: 0, h: h / s, seed: k, doors: 0, win: (i, j) => hash(i, j, k) > 0.3 ? 'sky' : 'dark', lost: jagged(k, h / s * 0.6, 34), lamp: t => tone(t, '#34305c', 0.4) }) }); x += w + r() * 10 * s * 4; }
    }
    // a church tower with its spire broken off
    const T = '#6c5474', L = '#f0bc94';
    rect(c, T, 250, 92, 22, 82); poly(c, T, [[250, 92], [253, 66], [258, 78], [261, 56], [266, 80], [272, 92]]); rect(c, L, 250, 92, 2, 82); stroke(c, L, [[250, 92], [253, 66]], 1);
    for (const y of [104, 130]) { oval(c, '#f4c8a0', 261, y, 5, 5); rect(c, '#f4c8a0', 256, y, 10, 12); rect(c, T, 261, y - 5, 1, 17); }
    for (const y of [99, 124, 150]) rect(c, '#54405c', 248, y, 26, 2);
  };
  const near = c => {
    const gape = (seed, n) => (i, j) => hash(i, j, seed) > n ? 'sky' : hash(i, j, seed + 1) > 0.8 ? 'board' : 'hole';
    sideWall(c, CAM, { k: -196, z0: 0.8, z1: 1.9, top: -188, foot: 64, deep: 240, paint: houseFront({ col: '#845460', trim: '#a89098', foot: 64, h: 252, bay: 52, floor: 62, seed: 5, win: gape(5, 0.45), lost: u => jagged(7, 110, 48)(u) + Math.max(0, u - 140) * 0.5, lamp: against(0.02) }) });
    frontWall(c, { x: 386, foot: 198, w: 100, h: 164, s: 0.7, paint: houseFront({ col: '#7c4c54', trim: '#a89098', foot: 0, h: 164 / 0.7, bay: 40, floor: 50, seed: 19, win: gape(19, 0.45), lost: u => jagged(22, 90, 34)(u) + Math.max(0, 56 - u), lamp: against(0, u => u < 4) }) });
    frontWall(c, { x: 326, foot: 186, w: 62, h: 82, s: 0.5, haze: HAZE, fog: 0.12, paint: houseFront({ col: '#74506c', trim: '#a89098', foot: 0, h: 164, bay: 34, floor: 44, seed: 24, doors: 0, win: gape(24, 0.4), lost: jagged(25, 70, 26), lamp: against(0.03, u => u < 5) }) });
    for (const y of [112, 146]) { stroke(c, '#34283c', [[388, y], [366, y + 9]], 3); stroke(c, '#e8ac84', [[388, y - 1], [366, y + 8]], 1); }
    stroke(c, '#34283c', curve([[470, 52], [462, 38], [468, 28]]), 1); stroke(c, '#34283c', curve([[30, 60], [40, 44], [34, 34]]), 1);
  };
  const ground = c => {
    c.save(); c.beginPath(); c.rect(0, 172, W, H); c.clip();
    paving(c, CAM, 172, ['#c89c94', '#94747c', '#645468', '#3c344c', '#261e34'], { line: '#2e2640', light: '#ffd8b0', seed: 16 });
    c.globalAlpha = 0.18; poly(c, '#ffe0a8', [[SUN[0] - 10, 172], [SUN[0] + 10, 172], [SUN[0] + 70, H], [SUN[0] - 70, H]]); c.globalAlpha = 1;
    for (let i = 0; i < 70; i++) { c.globalAlpha = 0.5; oval(c, '#e4d4e0', hash(i, 3) * W, 180 + hash(i, 4) ** 1.5 * 60, 2 + hash(i, 5) * 7, 1); } c.globalAlpha = 1;   // old snow in the gutters
    c.restore();
    rubble(c, { x0: -20, x1: 150, y0: 180, y1: 200, n: 160, seed: 14, size: [2, 8], side: 1, shape: q => 30 * (1 - q) ** 1.3 });
    rubble(c, { x0: 376, x1: 500, y0: 188, y1: 214, n: 170, seed: 18, size: [2, 8], side: -1, shape: q => 30 * Math.min(1, q * 1.7) });
  };
  A.image(A.bake('c26_ruin_sky', W, H, back));
  A.live((c, f) => {
    const dim = { kind: 'city', cols: ['#5c5880', '#807498', '#b09098', '#e8b89c'], glow: null, life: 200, rough: 0.5 };
    plume(c, f, 92, 164, { ...dim, h: 94, r0: 4, r1: 12, wind: 40, n: 15, seed: 3, light: [1, 0.3] });
    plume(c, f + 60, 318, 164, { ...dim, h: 108, r0: 4, r1: 14, wind: 46, n: 16, seed: 12, light: [-1, 0.5] });
  });
  A.image(A.bake('c26_ruin_far', W, H, far));
  A.image(A.bake('c26_ruin_near', W, H, c => { near(c); ground(c); }));
  // the two giants: their flags, taller than anything still standing
  A.live((c, f) => {
    flagPole(c, 136, 44, 190, 3, { col: '#3c3450' }); clothFlag(c, f, 138, 46, 66, 40, { design: usa, seed: 1, cool: '#30184c' });
    flagPole(c, 366, 44, 190, 3, { col: '#3c3450' }); clothFlag(c, f, 364, 46, 66, 40, { design: ussr, dir: -1, seed: 3, cool: '#30184c' });
  });
  // a bomb crater full of rainwater in the near street
  const mirror = sheet(c => { back(c); far(c); });
  A.live((c, f) => {
    const [x, y, rx, ry] = [240, 214, 60, 8];
    oval(c, '#342a44', x, y, rx + 5, ry + 3); oval(c, '#241c34', x, y, rx + 1, ry + 1);
    c.save(); c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.clip();
    water(c, f, mirror, { y0: 204, y1: 224, tint: '#44487c', strength: 0.18, squash: 3.2, sway: 1.5, lines: '#fff0d0', glints: [[SUN[0], 12, '#ffe8b0']], x0: 170, x1: 310 }); c.restore();
  });
  // the relief truck and the soup kettle
  A.image(A.bake('c26_ruin_truck', W, H, c => {
    c.globalAlpha = 0.45; poly(c, '#1c142c', [[318, 194], [424, 194], [446, 202], [336, 202]]); c.globalAlpha = 1;
    poly(c, '#5c6450', [[332, 188], [332, 168], [346, 164], [350, 150], [370, 150], [370, 188]]);
    rect(c, '#2c3448', 351, 154, 14, 11); rect(c, '#e8b8a0', 352, 155, 2, 8); rect(c, '#3c4438', 332, 176, 38, 3); rect(c, '#f0c090', 332, 167, 2, 14); rect(c, '#fff0c0', 332, 171, 3, 4);
    poly(c, '#7c7458', curve([[370, 188], [370, 150], [380, 140], [414, 140], [424, 150], [424, 188]]));
    for (const x of [382, 396, 410]) { stroke(c, '#54503c', curve([[x, 142], [x - 2, 164], [x, 186]]), 2); stroke(c, '#c0a47c', curve([[x - 3, 142], [x - 5, 164], [x - 3, 186]]), 1); }
    rect(c, '#3c4438', 368, 186, 58, 6);
    for (const x of [346, 408]) { oval(c, '#171220', x, 192, 9, 9); oval(c, '#54505c', x, 192, 4, 4); oval(c, '#a89c9c', x - 1, 191, 1.5, 1.5); }
    for (const [x, y] of [[428, 184], [440, 188], [434, 176]]) { poly(c, '#c8ac84', curve([[x, y + 14], [x + 2, y + 2], [x + 8, y], [x + 14, y + 3], [x + 16, y + 14]], true)); stroke(c, '#8c705c', [[x + 8, y + 2], [x + 9, y + 12]], 1); stroke(c, '#f0d4a8', [[x + 3, y + 3], [x + 2, y + 11]], 1); }
    // the kettle on its little stove
    rect(c, '#2c2838', 290, 190, 24, 12); rect(c, '#ff9040', 296, 195, 6, 4); poly(c, '#6c6c80', [[286, 172], [318, 172], [314, 192], [290, 192]]); oval(c, '#a8a4b4', 302, 172, 16, 3.5); oval(c, '#b88858', 302, 172, 13, 2.4); rect(c, '#e8d0c0', 288, 174, 2, 15);
  }));
  // the queue: everyone with something to carry it home in
  const tin = (c, x, y, s) => { poly(c, '#8c8c9c', [[x - 6 * s, y + 3 * s], [x + 6 * s, y + 3 * s], [x + 5 * s, y + 15 * s], [x - 5 * s, y + 15 * s]]); stroke(c, '#c8c0c8', [[x - 6 * s, y + 3 * s], [x, y - s], [x + 6 * s, y + 3 * s]], 1); };
  const queue = [0, 1, 2, 3].map(v => A.bake('c26_ruin_queue' + v, W, H, c => {
    const ph = v * Math.PI / 2, o = { glowCol: '#ffc890', darkCol: '#2c2244', dir: 1, light: -1 };
    const p = (x, y, h, q) => { c.globalAlpha = 0.4; oval(c, '#1c142c', x - 2, y, h * 0.2, 2.5); c.globalAlpha = 1; person(c, x, y, h, { ...o, ...q }); };
    p(166, 199, 54, { coat: '#6c5c60', legs: '#4c4454', hat: 'felt', hatCol: '#54444c', arm: 'carry', ph, hold: tin, bend: 0.15, hair: '#b8acac' });
    p(186, 200, 56, { coat: '#54687c', gown: true, legs: '#4c4060', hat: 'scarf', hatCol: '#a8544c', arm: 'carry', ph: ph + 1, hold: tin });
    p(200, 201, 34, { coat: '#8c6c4c', legs: '#4c4454', hair: '#a87848', arm: 'down', ph: ph * 0.5 });
    p(218, 200, 58, { coat: '#545468', legs: '#3c3850', hat: 'cap', hatCol: '#44445c', arm: 'down', ph: ph + 2 });
    p(238, 201, 55, { coat: '#7c5468', gown: true, legs: '#54405c', hat: 'scarf', hatCol: '#5c7c68', arm: 'carry', ph: ph + 3, hold: tin });
    p(258, 200, 57, { coat: '#6c6454', legs: '#443c4c', hat: 'cap', hatCol: '#6c5448', arm: 'carry', ph, hold: tin });
    p(276, 201, 52, { coat: '#4c5c74', gown: true, legs: '#4c3c54', hat: 'scarf', hatCol: '#b89048', arm: 'carry', ph: ph + 2, hold: tin, bend: 0.2 });
    p(320, 201, 58, { dir: -1, light: -1, coat: '#e0d4c4', legs: '#54505c', hat: 'cap', hatCol: '#e8e0d0', arm: 'carry', ph, hold: (g, x, y, s) => { stroke(g, '#a8a4b4', [[x, y], [x - 22 * s, y + 14 * s]], Math.max(1, 3 * s)); oval(g, '#c8c4cc', x - 23 * s, y + 15 * s, 5 * s, 4 * s); } });
    // one soldier from each side keeps watch
    p(136, 208, 66, { dir: 1, light: 1, coat: '#6c7048', legs: '#5c5c44', hat: 'tin', hatCol: '#5c6440', arm: 'down', sash: '#c8b488' });
    p(438, 214, 68, { dir: -1, coat: '#8c7c50', legs: '#4c4c54', hat: 'cap', hatCol: '#8c7c50', arm: 'down', sash: '#4c3428' });
    rect(c, '#d8403c', 434, 148, 3, 3);
  }));
  const line = A.image(queue[0], 0, 0);
  A.live((c, f) => {
    thread(c, f, 302, 170, { h: 46, w: 4, wind: -12, sway: 4, light: [-1, 0], seed: 4, alpha: 0.85, cols: ['#8c7c94', '#c4acb4', '#fff0e4'] });
    thread(c, f, 62, 176, { h: 50, w: 4, wind: 16, sway: 6, light: [1, 0], seed: 2, alpha: 0.7, cols: ['#4c4464', '#7c6c84', '#c8a4a0'] });
    mist(c, f, { y: 218, h: 7, speed: 0.3, seed: 18, gap: 0.45, alpha: 0.35, cols: ['#54485c', '#8c7480', '#d0a890'], light: [0.4, -1] });
    for (let i = 0; i < 70; i++) { const x = (i * 71 + Math.sin(f / 9 + i) * 9 + f * (0.4 + (i % 3) * 0.2)) % W, y = (i * 29 + f * (1 + (i % 4) * 0.35)) % H; rect(c, i % 5 ? '#e8e4f4' : '#ffd8b0', x, y, i % 11 ? 1 : 2, i % 11 ? 1 : 2); }
    for (let i = 0; i < 4; i++) { const x = (f * 1.6 + i * 46) % 560 - 40, y = 76 + i * 7 + Math.sin(f / 5 + i) * 3, up = (f + i) % 4 < 2; stroke(c, '#342c48', [[x - 4, y + (up ? -3 : 2)], [x, y], [x + 4, y + (up ? -3 : 2)]], 1); }
  });
  const face = A.image(mother(A, 0), -34, 28);
  return {
    tick(t) {
      line.setTexture(queue[Math.floor(t / 520) % 4]);
      face.setTexture(mother(A, t % 3600 > 3450 ? 1 : 0)).setPosition(-34, 28 + (Math.sin(t / 1100) > 0 ? 1 : 0));
      zoomTo(A, 1 + 0.07 * ease(t / 9000), 250, 140);
    }
  };
}

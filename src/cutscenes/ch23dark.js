// Chapter 23, the last two shots: the square of the strongmen, and the rooftop where
// the rift closes under a gathering storm. Facts from Stearns 8th ed., chapter 23:
// the Depression turned many against democracy, and new authoritarian rulers in
// Germany, Italy, Japan and the Soviet Union built up their armies. The party banner
// carries a plain disc on purpose. Original art, painted in code.

import { rect, poly, oval, curve, stroke, onto, rnd, wash } from '../core/anime.js';
import { W, H, ease, zoomTo, riftTear, heroParty } from './kit.js';
import { plume, mist, fire } from './smoke.js';
import { tone, hash, sheet, glow, sky, searchlight, frontWall, houseFront, columns, person, water, rubble } from './scenery.js';
import { tones, sheetOf, bigHead, strands } from './closeup.js';
import { rifle, shade } from './ch23kit.js';

// ---------------------------------------------------------------- the banners

const RED = { glowCol: '#ff9a58', darkCol: '#1c0c2c' };
const BAN = [150, 226, 318, 394];      // Germany, Italy, Japan, the Soviet Union

// One huge banner, hung in folds, lit from the fires at its foot. v stirs it.
function hanging(c, x, y, w, h, kind, v) {
  const base = k => kind === 'germany' ? '#b42830' : kind === 'italy' ? (k < 0.34 ? '#247448' : k < 0.66 ? '#e8e0d4' : '#b82c34') : kind === 'japan' ? '#e8e2d8' : '#c02c2c';
  for (let i = 0; i < w; i++) {
    const k = i / w, fold = Math.sin(k * 11 + v * 1.57), foot = y + h + Math.round(Math.sin(k * 5 + v * 1.57) * 2);
    const t = col => fold > 0.5 ? tone(col, '#ffb070', 0.22) : fold < -0.4 ? tone(col, '#280c38', 0.36) : col;
    const low = col => tone(t(col), '#ff8840', 0.2), high = col => tone(t(col), '#1c0828', 0.3);
    const put = (col, a, b) => { rect(c, high(col), x + i, a, 1, Math.min(b, y + 22) - a); if (b > y + 22) rect(c, t(col), x + i, Math.max(a, y + 22), 1, Math.min(b, foot - 26) - Math.max(a, y + 22)); if (b > foot - 26) rect(c, low(col), x + i, Math.max(a, foot - 26), 1, b - Math.max(a, foot - 26)); };
    put(base(k), y, foot);
    const dx = i - w / 2, mid = y + h * 0.4;
    if (kind === 'germany' || kind === 'japan') { const R = w * 0.3; if (Math.abs(dx) < R) { const d = Math.sqrt(R * R - dx * dx); put(kind === 'germany' ? '#ece4d8' : '#b82c34', mid - d, mid + d); } }
    if (kind === 'soviet') for (let j = -12; j <= 12; j++) { const a = ((Math.atan2(dx, -j) / (Math.PI * 2) * 5) % 1 + 1) % 1, e = Math.abs(a - 0.5) * 2; if (Math.hypot(dx, j) < 12 * (0.38 + 0.62 * Math.pow(e, 2.2))) rect(c, t('#ffd050'), x + i, mid + j, 1, 1); }
    rect(c, t('#e8a848'), x + i, foot - 3, 1, 2); if (i % 3 === 0) rect(c, t('#c88c38'), x + i, foot, 1, 4);
  }
  rect(c, '#e0b060', x - 4, y - 4, w + 8, 3); rect(c, '#fff0b8', x - 4, y - 4, w + 8, 1); for (const e of [x - 5, x + w + 4]) oval(c, '#f0c870', e, y - 3, 3, 3);
}

// The great hall behind the square: stone courses, columns, a heavy attic.
function monument(c) {
  const stone = '#6c5868', r = rnd(17);
  frontWall(c, { x: 96, foot: 176, w: 384, h: 132, paint: (u, v) => { const row = Math.floor(v / 8), n = hash(Math.floor((u + (row % 2) * 9) / 18), row, 5), t = ((v % 8) + 8) % 8 < 1 || (u + (row % 2) * 9) % 18 < 1 ? tone(stone, '#1c1028', 0.35) : n > 0.8 ? tone(stone, '#c89880', 0.2) : n < 0.25 ? tone(stone, '#1c1028', 0.18) : stone; return tone(tone(t, '#1c0c30', Math.max(0, -v - 30) / 190), '#e87848', Math.max(0, 40 + v) / 90); } });
  // columns in the gaps between the banners
  for (const x of [104, 200, 276, 368, 444]) {
    columns(c, x, x + 18, 58, 172, 1, ['#2c1830', '#584060', '#8c687c', '#e8a878'], x < 270 ? 1 : -1);
    for (let u = x + 4; u < x + 16; u += 4) { rect(c, '#6c5068', u, 62, 1, 108); }
    rect(c, '#c89890', x - 4, 52, 26, 4); rect(c, '#7c5c6c', x - 2, 56, 22, 3); rect(c, '#e8a878', x - 4, 172, 26, 4);
  }
  rect(c, '#54405c', 90, 34, 390, 18); rect(c, '#b08890', 90, 34, 390, 2); rect(c, '#2c1c38', 90, 50, 390, 2); for (let x = 96; x < W; x += 9) rect(c, '#2c1c38', x, 40, 4, 8);
  rect(c, '#48344c', 130, 20, 310, 14); rect(c, '#a07c88', 130, 20, 310, 2); for (let x = 140; x < 436; x += 22) { rect(c, '#2c1c38', x, 25, 12, 6); }
  // a carved wreath on the attic
  oval(c, '#a88890', 285, 14, 15, 11); oval(c, '#48344c', 285, 14, 8, 6); for (let a = 0; a < 6.28; a += 0.45) rect(c, '#e8b890', 285 + Math.cos(a) * 11.5, 14 + Math.sin(a) * 8.4, 2, 2);
  // the steps
  for (let i = 0; i < 4; i++) { rect(c, ['#8c6870', '#785864', '#644858', '#50384c'][i], 90 - i * 6, 176 + i * 4, 400, 4); rect(c, '#f0a878', 90 - i * 6, 176 + i * 4, 400, 1); }
  // braziers on their pedestals
  for (const x of [113, 285, 453]) { rect(c, '#2c1c30', x - 9, 168, 18, 20); rect(c, '#8c6468', x - 9, 168, 18, 2); rect(c, '#c87858', x + 7, 170, 2, 18); poly(c, '#1c1020', [[x - 12, 158], [x + 12, 158], [x + 7, 168], [x - 7, 168]]); rect(c, '#f89850', x - 12, 157, 24, 2); }
}

// Wet flagstones, with the banners and fires lying in them.
function parade(c, mirror) {
  wash(c, ['#7c4448', '#543048', '#38243c', '#241830', '#160f24'], 190, H);
  for (let y = 190; y < 252; y++) { const k = (y - 190) / 62, sy = Math.round(174 - (y - 190) * 2), dx = Math.round(Math.sin(y * 1.9) * (1 + k * 4)); c.globalAlpha = (y % 3 ? 0.34 : 0.12) * (1 - k * 0.5); c.drawImage(mirror, 0, sy, W, 1, dx, y, W, 1); }
  c.globalAlpha = 1;
  for (let y = 192, d = 2; y < H; y += d, d *= 1.26) { c.globalAlpha = 0.5; rect(c, '#1c1028', 0, y, W, 1); c.globalAlpha = 0.25; rect(c, '#f0a070', 0, y + 1, W, 1); }
  c.globalAlpha = 0.4; for (let i = -14; i <= 14; i++) stroke(c, '#1c1028', [[285 + i * 21, 192], [285 + i * 66, H]], 1); c.globalAlpha = 1;
  const r = rnd(4); for (let i = 0; i < 500; i++) { const k = Math.pow(r(), 0.7), y = 192 + k * 78; rect(c, r() > 0.6 ? '#e89468' : '#140c20', r() * W, y, 1 + k * 4, 1); }
}

// A block of marching men. Each banner has men in its own colour before it.
const UNIFORM = [['#7c6448', '#3c3028', '#4c4c40'], ['#2c2838', '#201c28', '#2c2838'], ['#948458', '#5c4c38', '#6c6444'], ['#6c6c54', '#2c2830', '#7c7458']];
function column(c, x0, feet, h, gap, n, k, v) {
  const [coat, legs, helm] = UNIFORM[k], ph = [1.3, 0.2, -1.3, -0.2][v];
  for (let i = 0; i < n; i++) {
    const x = x0 + i * gap, bob = v % 2;
    shade(c, x, feet, h * 0.18); rifle(c, x - h * 0.06, feet - h * 0.42 - bob, h * 0.66, -h * 0.2);
    person(c, x, feet - bob, h, { ...RED, dir: 1, light: x < 285 ? 1 : -1, coat, legs, skin: ['#d89c78', '#c8906c', '#e0ac88', '#d8a080'][k], hair: '#1c1014', hat: k === 3 && i % 2 ? 'cap' : 'tin', hatCol: helm, arm: 'carry', ph, sash: k === 1 ? '#8c8c94' : '#2c1c24' });
  }
}

function tank(c, x, y, s) {
  const P = pts => pts.map(([u, v]) => [x + u * s, y + v * s]);
  shade(c, x, y, 26 * s);
  poly(c, '#1c1424', P([[-28, -2], [-24, -11], [24, -11], [30, -4], [24, 1], [-22, 1]]));
  for (let u = -20; u <= 20; u += 10) { oval(c, '#4c4050', ...P([[u, -4]])[0], 4 * s, 4 * s); oval(c, '#1c1424', ...P([[u, -4]])[0], 1.6 * s, 1.6 * s); }
  poly(c, '#5c5c4c', P([[-24, -11], [-20, -18], [16, -18], [26, -11]])); stroke(c, '#f0a070', P([[-20, -18], [16, -18], [26, -11]]), 1);
  poly(c, '#4c4c44', P([[-12, -18], [-9, -26], [6, -26], [10, -18]])); stroke(c, '#f0a070', P([[-9, -26], [6, -26], [10, -18]]), 1); stroke(c, '#2c2830', P([[7, -23], [30, -24]]), Math.max(1, 3 * s));
}

const WT = tones('#cc9474', '#8c5458', '#f8b890'), PW = 190, PH = 214;
function worker(A, blink) {
  return A.bake(`c23_worker_${blink}`, PW, PH, c => {
    const sheet = sheetOf(c, PW, PH), r = rnd(9);
    sheet(g => {                                        // a patched work jacket, collar up
      poly(g, '#4c4858', curve([[0, 224], [10, 164], [36, 134], [72, 116], [112, 116], [146, 130], [168, 160], [178, 224]], true));
      onto(g, () => {
        poly(g, '#2c2840', [[0, 110], [58, 110], [48, 160], [60, 224], [0, 224]]);
        for (let i = 0; i < 380; i++) rect(g, r() > 0.5 ? '#605668' : '#3c3448', r() * PW, 118 + r() * 100, 2, 1);
        stroke(g, '#f89868', curve([[124, 120], [150, 134], [168, 164], [176, 214]]), 3, 2); stroke(g, '#2c2840', curve([[144, 150], [138, 184], [146, 224]]), 3);
        poly(g, '#6c5c54', [[34, 168], [58, 164], [62, 190], [38, 194]]); for (let u = 36; u < 60; u += 4) { rect(g, '#c8a888', u, 166, 1, 2); rect(g, '#c8a888', u + 2, 190, 1, 2); }
      });
    });
    sheet(g => { poly(g, '#a89890', [[80, 118], [110, 118], [104, 150], [94, 170], [86, 148]]); onto(g, () => { poly(g, '#6c5c68', [[76, 110], [90, 120], [92, 170], [76, 150]]); for (const y of [138, 154]) rect(g, '#3c2c38', 95, y, 3, 3); }); });
    bigHead(c, sheet, { t: WT, blink, look: [2.2, -1.4], iris: '#5c4c38', brow: '#3c2418', browW: 4, jaw: 'strong', nose: 1, old: 1, blush: 0.08, eye: 5.4 });
    stroke(c, WT.dark, curve([[82, 84], [85, 96], [92, 105]]), 1); stroke(c, WT.shade, curve([[79, 80], [81, 90], [85, 99]]), 2);
    for (let i = 0; i < 160; i++) { const x = 78 + r() * 42, y = 90 + r() * 24; if (Math.hypot((x - 100) / 22, (y - 102) / 13) < 1 && !(Math.abs(x - 107) < 10 && Math.abs(y - 99) < 4)) rect(c, i % 3 ? '#7c5458' : '#a47870', x, y, 1, 1); }
    sheet(g => { poly(g, '#3c2420', curve([[58, 56], [70, 50], [76, 60], [72, 74], [70, 86], [64, 80], [58, 70]], true)); onto(g, () => strands(g, ['#6c4434', '#1c100c'], [[[62, 56], [66, 68], [68, 82]], [[68, 54], [72, 64], [70, 74]]], 1, 1)); });
    sheet(g => {                                        // a soft cap
      poly(g, '#5c5448', curve([[52, 56], [50, 38], [64, 24], [88, 17], [114, 20], [130, 34], [132, 46], [112, 48], [88, 47], [68, 52]], true));
      onto(g, () => { poly(g, '#3c3440', [[44, 14], [74, 18], [66, 36], [70, 60], [44, 60]]); for (let i = 0; i < 180; i++) rect(g, i % 2 ? '#746858' : '#48404c', 50 + r() * 82, 18 + r() * 34, 2, 1); stroke(g, '#f09868', curve([[100, 18], [120, 26], [131, 44]]), 3, 1); stroke(g, '#2c2430', curve([[58, 50], [90, 42], [130, 45]]), 3); });
    });
    sheet(g => { poly(g, '#3c3440', curve([[84, 47], [104, 43], [126, 45], [140, 54], [136, 58], [116, 53], [98, 53], [86, 54]], true)); onto(g, () => stroke(g, '#c87c60', curve([[104, 45], [124, 46], [139, 55]]), 2, 1)); });
    for (const d of [-1, 1]) sheet(g => {
      const X = v => 96 + d * v, col = d < 0 ? '#3c3850' : '#645868';
      poly(g, col, [[X(16), 128], [X(30), 120], [X(40), 134], [X(32), 142], [X(38), 148], [X(6), 196], [X(2), 172]]);
      onto(g, () => stroke(g, d < 0 ? '#5c5470' : '#f8a070', [[X(30), 121], [X(39), 134], [X(31), 142], [X(37), 149], [X(7), 194]], 1));
    });
  });
}

// A woman and child beside him, backs to us, looking up.
function family(c) {
  shade(c, 124, 236, 20);
  person(c, 128, 236, 92, { ...RED, view: 'back', light: 1, coat: '#6c3c54', gown: true, legs: '#382c48', hat: 'scarf', hatCol: '#a85448', arm: 'down' });
  person(c, 158, 238, 62, { ...RED, view: 'back', light: 1, coat: '#44587c', legs: '#2c2840', hair: '#5c3420', hat: 'cap', hatCol: '#5c4c3c', arm: 'down' });
}

export function banners(A) {
  const back = c => {
    sky(c, { cols: ['#0c0820', '#221030', '#4c1c3c', '#8c2c3c', '#d05838', '#f89850'], y1: 180, stars: 30, seed: 21,
      clouds: [[34, 40, 1.4, 4, ['#1c1030', '#442044', '#b84c48'], [0.6, 0.8]], [120, 90, 1.1, 9, ['#2c1434', '#6c2844', '#e87048'], [0.7, 0.6]], [440, 16, 1.2, 14, ['#1c1030', '#3c1c40', '#8c3848'], [-0.5, 0.8]]] });
    // the city beyond the square, far off
    for (const [x, w, h, k] of [[-6, 34, 44, 2], [26, 24, 62, 5], [50, 30, 36, 7], [78, 22, 50, 9]]) frontWall(c, { x, foot: 178, w, h, s: 0.2, haze: '#a84448', fog: 0.45, paint: houseFront({ col: '#4c2c48', foot: 0, h: h / 0.2, bay: 36, floor: 46, seed: k, doors: 0, win: (i, j) => hash(i, j, k) > 0.7 ? 'lit' : 'dark' }) });
  };
  A.image(A.bake('c23_ban_sky', W, H, back));
  A.live((c, f) => {          // searchlights
    searchlight(c, 30, 176, -0.15 + Math.sin(f * 0.045) * 0.4, 190, 15, '#ffd0c0', 0.34);
    searchlight(c, 84, 176, 0.3 + Math.sin(f * 0.037 + 2) * 0.4, 190, 13, '#ffd0c0', 0.3);
  });
  A.image(A.bake('c23_ban_hall', W, H, monument));
  const cloth = [0, 1, 2, 3].map(v => A.bake('c23_ban_cloth' + v, W, H, c => ['germany', 'italy', 'japan', 'soviet'].forEach((kind, i) => hanging(c, BAN[i], 56, 46, 100, kind, v + i))));
  const flags = A.image(cloth[0], 0, 0);
  const mirror = sheet(c => { back(c); monument(c); ['germany', 'italy', 'japan', 'soviet'].forEach((kind, i) => hanging(c, BAN[i], 56, 46, 100, kind, i)); });
  A.image(A.bake('c23_ban_ground', W, H, c => parade(c, mirror)));
  A.live((c, f) => { for (const x of [113, 285, 453]) { glow(c, '#ff8830', x, 150, 30, 30, 0.55); fire(c, f, x, 159, { w: 22, h: 26, seed: x, sparks: 5 }); } });
  const men = [0, 1, 2, 3].map(v => A.bake('c23_ban_men' + v, W, H, c => {
    BAN.forEach((x, k) => column(c, x + 2, 196, 34, 13, 4, k, (v + k) % 4));
    BAN.forEach((x, k) => column(c, x + 8, 212, 46, 18, 3, k, (v + k + 1) % 4));
  }));
  const tanks = A.image(A.bake('c23_ban_tanks', 190, 50, c => { tank(c, 40, 46, 1.05); tank(c, 136, 46, 1.05); }), -60, 142);
  const ranks = A.image(men[0], 0, 0);
  A.live((c, f) => {          // planes in formation, dust and sparks over the square
    const fx = (f * 2.2 + 190) % 640 - 60;
    for (const [dx, dy] of [[0, 0], [-20, -8], [-20, 8], [-40, -16], [-40, 16]]) { const px = fx + dx, py = 30 + dy * 0.8; rect(c, '#0c0614', px - 8, py, 17, 3); rect(c, '#0c0614', px - 1, py - 7, 4, 17); rect(c, '#0c0614', px - 9, py - 3, 3, 8); rect(c, '#f89860', px + 8, py, 2, 1); rect(c, '#f89860', px + 2, py - 7, 1, 7); }
    mist(c, f, { y: 219, h: 8, speed: 0.5, seed: 9, gap: 0.45, alpha: 0.4, cols: ['#2c1830', '#6c3444', '#c86448'], light: [0.5, -0.8] });
    for (let i = 0; i < 34; i++) { const q = ((f * (0.6 + i % 3 * 0.25) + i * 17) % 100) / 100; rect(c, i % 3 ? '#ffb050' : '#ffe890', [113, 285, 453][i % 3] + Math.sin(q * 8 + i) * 12 + (i % 7 - 3) * 4, 150 - q * 100, 1, 1); }
  });
  A.image(A.bake('c23_ban_family', W, H, family));
  const him = A.image(worker(A, 0), -40, 44);
  return {
    tick(t) {
      flags.setTexture(cloth[Math.floor(t / 210) % 4]); ranks.setTexture(men[Math.floor(t / 190) % 4]);
      tanks.setPosition(-60 + (t * 0.03) % (W + 70), 142);
      him.setTexture(worker(A, t % 3600 > 3460 ? 1 : 0)).setPosition(-40, 44 + (Math.sin(t / 900) > 0 ? 1 : 0));
      zoomTo(A, 1 + 0.06 * ease(t / 8000), 250, 110);
    }
  };
}

// ---------------------------------------------------------------- the seal

const STACKS = [[134, 140, 3], [320, 146, 8], [404, 136, 5]];
const LAST = [462, 150];           // where the last of the sun gets in under the storm

export function seal(A) {
  const back = c => {
    sky(c, { cols: ['#0c0c1c', '#1c1c34', '#34304c', '#5c445c', '#a86054', '#f0a060', '#ffd488'], y1: 172, seed: 8, sun: { at: LAST, r: 12, col: '#ffe0a0', reach: 9 },
      clouds: [[50, 34, 2.1, 2, ['#14142c', '#2c2c48', '#6c5878'], [0.9, 0.5]], [210, 22, 2.4, 5, ['#14142c', '#2c2c48', '#78607c'], [0.8, 0.7]], [380, 38, 2.2, 7, ['#14142c', '#302c48', '#a86c68'], [0.7, 0.8]], [120, 84, 1.3, 6, ['#1c1c34', '#3c344c', '#a8686c'], [0.9, 0.4]], [292, 94, 1.2, 11, ['#1c1c34', '#443850', '#d88460'], [0.9, 0.4]], [430, 100, 1.0, 3, ['#2c2440', '#684854', '#ffa860'], [0.6, 0.6]]] });
  };
  // the city below, going dark under the storm: two depths of it and a harbour
  const city = c => {
    const r = rnd(41);
    for (const [s, foot, fog, col, lo, hi] of [[0.13, 168, 0.5, '#5c4464', 16, 44], [0.22, 190, 0.18, '#48344c', 18, 54]]) {
      let x = -8;
      while (x < W) {
        const w = 16 + (r() * 24 | 0), h = lo + r() * (hi - lo), k = x * 7 + s * 100 | 0;
        frontWall(c, { x, foot, w, h, s, haze: '#b47064', fog, paint: houseFront({ col, foot: 0, h: h / s, bay: 34, floor: 40, seed: k, doors: 0, win: (i, j) => hash(i, j, k) > 0.8 ? 'lit' : 'dark', lamp: t => tone(t, '#141430', 0.3) }) });
        rect(c, tone('#ffa870', '#b47064', fog), x + w - 1, foot - h, 1, h);
        if (r() < 0.3) { rect(c, '#2c1c38', x + 5, foot - h - 12, 4, 12); rect(c, '#f09868', x + 8, foot - h - 12, 1, 12); }
        x += w + (r() * 3 | 0);
      }
    }
  };
  const towers = c => {       // the tall ones, standing up into the last light
    for (const [x, w, h, k] of [[72, 22, 84, 3], [164, 18, 98, 5], [254, 24, 112, 8], [348, 16, 90, 11]]) {
      const tier = (d, th, base) => { rect(c, '#54405c', x + d, base - th, w - d * 2, th); rect(c, '#e89878', x + w - d - 3, base - th, 3, th); rect(c, '#ffc898', x + d, base - th, w - d * 2, 1); for (let u = x + d + 3; u < x + w - d - 4; u += 4) for (let v = base - th + 4; v < base - 2; v += 5) rect(c, hash(u, v, k) > 0.82 ? '#ffe0a0' : '#2c2444', u, v, 2, 3); };
      tier(0, h * 0.64, 190); tier(3, h * 0.24, 190 - h * 0.64); tier(6, h * 0.12, 190 - h * 0.88);
      rect(c, '#54405c', x + w / 2 - 1, 190 - h - 14, 2, 14); rect(c, '#ffc898', x + w / 2, 190 - h - 14, 1, 14);
    }
    for (const [x, y] of STACKS) { rect(c, '#3c2438', x - 4, y, 8, 190 - y); rect(c, '#e88c64', x + 2, y, 2, 190 - y); rect(c, '#8c5458', x - 5, y, 10, 3); rect(c, '#ffc898', x - 5, y, 10, 1); for (let v = y + 10; v < 180; v += 12) rect(c, '#1c1428', x - 4, v, 8, 1); }
  };
  const roof = c => {
    // the parapet at the roof's edge
    frontWall(c, { x: 0, foot: 204, w: W, h: 20, paint: (u, v) => { const row = Math.floor(v / 5), U = u + (row % 2) * 6, n = hash(Math.floor(U / 12), row, 3); return tone(((v % 5) + 5) % 5 < 1 || U % 12 < 1 ? '#2c1c30' : n > 0.8 ? '#8c5458' : n < 0.25 ? '#54344c' : '#6c4050', '#ffa060', Math.max(0, (u - 180) / 900)); } });
    rect(c, '#7c6478', 0, 181, W, 6); rect(c, '#f0a878', 0, 181, W, 1); rect(c, '#3c2c44', 0, 186, W, 2); for (let x = 30; x < W; x += 58) rect(c, '#2c1c34', x, 182, 1, 4);
    // the roof itself: tarred cloth in strips, gravel, wet
    wash(c, ['#54405c', '#40304c', '#2c223c', '#1c162c'], 204, H);
    for (let i = -10; i <= 10; i++) stroke(c, '#181024', [[250 + i * 30, 204], [250 + i * 80, H]], 1);
    const r = rnd(13); for (let i = 0; i < 700; i++) { const y = 205 + Math.pow(r(), 0.7) * 65; rect(c, r() > 0.6 ? '#8c6470' : '#140c20', r() * W, y, 1 + (r() * 3 | 0), 1); }
    rubble(c, { x0: 0, x1: W, y0: 205, y1: 214, n: 40, seed: 3, size: [1, 2.4], cols: ['#6c4c5c', '#54405c'], light: '#ffb080', side: -1 });
    // a water tower on its iron legs
    for (const x of [24, 42, 60]) { rect(c, '#1c1428', x, 128, 3, 76); rect(c, '#c87c60', x + 2, 128, 1, 76); }
    for (const y of [150, 178]) { stroke(c, '#1c1428', [[24, y], [62, y + 22]], 1); stroke(c, '#1c1428', [[62, y], [24, y + 22]], 1); }
    for (let x = 16; x < 70; x++) { const k = (x - 16) / 54, n = x % 6; rect(c, tone(tone(n < 1 ? '#3c2030' : n < 3 ? '#8c5048' : '#744044', '#14102c', 0.55 * (1 - k)), '#ffa060', Math.max(0, k - 0.7)), x, 82, 1, 48); }
    for (const y of [90, 106, 122]) { rect(c, '#2c1c30', 16, y, 54, 2); rect(c, '#c88870', 46, y, 24, 1); }
    poly(c, '#3c2c44', [[12, 82], [43, 60], [74, 82]]); poly(c, '#6c4c5c', [[43, 60], [74, 82], [50, 82]]); stroke(c, '#ffb080', [[43, 60], [73, 82]], 1); rect(c, '#2c1c34', 42, 54, 2, 7);
    // chimney stacks and a skylight
    for (const [x, y, w, h] of [[440, 152, 26, 52], [216, 174, 16, 30]]) { frontWall(c, { x, foot: y + h, w, h, paint: (u, v) => { const row = Math.floor(v / 5), n = hash(Math.floor((u + (row % 2) * 4) / 8), row, 9); return tone(((v % 5) + 5) % 5 < 1 ? '#2c1830' : n > 0.75 ? '#94504c' : '#703c44', '#14102c', u < w * 0.6 ? 0.3 : 0); } }); rect(c, '#8c7080', x - 3, y - 4, w + 6, 4); rect(c, '#ffb080', x - 3, y - 4, w + 6, 1); rect(c, '#2c1c34', x + 3, y - 10, 6, 6); rect(c, '#c87c60', x + w - 1, y, 1, h); }
  };
  A.image(A.bake('c23_seal_sky', W, H, back));
  let now = 0;
  A.live((c, f) => {          // lightning, a far line of planes, smoke from the works
    const beat = f % 34;
    if (beat < 3) {
      const x0 = 70 + (((f / 34) | 0) * 137) % 320, pts = [[x0, 34], [x0 - 7, 58], [x0 + 3, 66], [x0 - 9, 96], [x0 - 2, 102], [x0 - 12, 134]];
      glow(c, '#c8c0ff', x0 - 5, 70, 60, 70, 0.5); stroke(c, '#8c80e0', pts, 3, 1); stroke(c, '#fffaff', pts, 1); stroke(c, '#c8c0ff', [[x0 + 3, 66], [x0 + 18, 82], [x0 + 16, 94]], 1);
    }
    const x = 520 - (f * 0.7) % 640;
    for (let i = 0; i < 7; i++) { const px = x + i * 17 + (i % 2) * 5, py = 112 + Math.abs(i - 3) * 4; rect(c, '#14102c', px - 4, py, 9, 1); rect(c, '#14102c', px - 1, py - 2, 2, 5); rect(c, '#14102c', px + 3, py - 1, 1, 3); }
  });
  A.image(A.bake('c23_seal_city', W, H, c => { towers(c); city(c); }));
  A.live((c, f) => { for (const [x, y, s] of STACKS) plume(c, f + s * 9, x, y - 2, { kind: 'city', h: 52, r0: 2.5, r1: 9, wind: -44, n: 14, life: 150, seed: s, light: [1, 0.2], cols: ['#1c1830', '#38304c', '#64465c', '#a86860', '#e89c70'], glow: null }); });
  A.image(A.bake('c23_seal_roof', W, H, roof));
  const mirror = sheet(c => { back(c); towers(c); city(c); });
  const CX = 240, CY = 80;
  A.live((c, f) => {
    for (const [x, y, rx, ry] of [[146, 227, 52, 7], [352, 233, 66, 8], [246, 212, 30, 4]]) {          // puddles holding the sky
      c.save(); c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.clip();
      water(c, f, mirror, { y0: y - ry, y1: y + ry, tint: '#3c3458', strength: 0.15, squash: 7, sway: 1.5, lines: '#ffd8a8', x0: x - rx, x1: x + rx }); c.restore();
    }
    riftTear(c, f, CX, CY, 1 - ease((now - 1000) / 1500));
    const k = (now - 2400) / 1400;
    if (k > 0 && k < 1) for (let i = 0; i < 30; i++) {
      const a = i * 2.4, R = 8 + k * (60 + (i * 37) % 110), s = (1 - k) * (2 + (i % 3) * 2), x = CX + Math.cos(a) * R * 1.3, y = CY + Math.sin(a) * R * 0.8;
      poly(c, i % 3 ? '#c8a8ff' : '#fff4c0', [[x, y - s], [x + s * 0.7, y], [x, y + s], [x - s * 0.7, y]]);
    }
  });
  const party = heroParty(A, { light: '#ffd0a8' });
  A.live((c, f) => {          // the first rain, slanting on the wind
    for (let i = 0; i < 90; i++) { const x = ((i * 61 - f * 9) % 520 + 520) % 520 - 20, y = (i * 37 + f * 17) % (H + 20) - 10; stroke(c, i % 4 ? '#8c90bc' : '#e8d8e0', [[x, y], [x - 3, y + 6]], 1); }
    for (let i = 0; i < 16; i++) if ((f + i * 3) % 7 < 2) { const x = (i * 79) % W, y = 208 + (i * 23) % 50; rect(c, '#c8c0e0', x - 2, y, 2, 1); rect(c, '#c8c0e0', x + 1, y, 2, 1); rect(c, '#c8c0e0', x, y - 2, 1, 1); }
  });
  let burst = false;
  return {
    tick(t) {
      now = t; party.tick(t);
      if (!burst && t > 2400) { burst = true; A.scene.cameras.main.flash(420, 201, 184, 255); A.scene.cameras.main.shake(500, 0.008); }
      zoomTo(A, 1 + 0.1 * ease(t / 7000), 240, 110);
    }
  };
}

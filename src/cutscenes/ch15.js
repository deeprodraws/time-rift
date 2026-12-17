// Chapter 15, the gunpowder empires: Babur's camp at dawn before Delhi, the guns
// against the war elephants at Panipat, a Mughal garden at dusk with the Taj
// Mahal, and the night the rift closes over the Jumna. Original art, painted in code.

import { rect, poly, oval, blob, curve, stroke, onto, rnd, wash } from '../core/anime.js';
import { W, H, ease, zoomTo, riftTear, heroParty } from './kit.js';
import { sky, sheet, tone, hash, frontWall, rubble, water, clothFlag, flagPole, person, glow } from './scenery.js';
import { thread, mist, fire, burst, dust } from './smoke.js';
import { strands } from './closeup.js';
import { sitter, weave, onion, horse, elephant, riftNight } from './eastkit.js';

// ---------------------------------------------------------------- the people up close

// A Mughal turban: wound folds, a jewel and a plume. col: [shade, body, light].
const turban = ([lo, body, hi], jewel, plume) => g => {
  stroke(g, plume, curve([[112, 26], [116, 8], [106, 0]]), 4, 1); stroke(g, '#fff4e0', curve([[113, 24], [117, 10], [110, 2]]), 1);
  blob(g, body, [[58, 52], [52, 34], [64, 18], [88, 12], [112, 18], [128, 32], [128, 48], [106, 44], [80, 46]]);
  onto(g, () => {
    poly(g, lo, [[40, 8], [72, 14], [64, 34], [68, 60], [40, 60]]);
    for (const l of [[[54, 46], [82, 22], [120, 30]], [[58, 34], [88, 40], [128, 40]], [[68, 22], [96, 28], [126, 46]], [[56, 50], [90, 34], [118, 22]]]) stroke(g, lo, curve(l), 2, 1);
    stroke(g, hi, curve([[86, 15], [112, 20], [126, 34]]), 3, 2); stroke(g, hi, curve([[70, 30], [94, 24], [116, 34]]), 1);
  });
  oval(g, '#e8b848', 106, 32, 6, 7); oval(g, jewel, 106, 32, 3.4, 4.4); rect(g, '#ffffff', 107, 29, 2, 2);
  for (let x = 66; x < 124; x += 7) { oval(g, '#f8f0f0', x, 49 - Math.sin((x - 60) / 68 * Math.PI) * 5, 2, 2); }
};

// A tunic that laps across the chest, with a sash and a collar of the same trim.
const jama = (col, lo, hi, trim, seed) => g => {
  poly(g, col, curve([[2, 224], [14, 164], [40, 132], [76, 118], [116, 118], [148, 132], [170, 164], [178, 224]], true));
  onto(g, () => {
    poly(g, lo, [[0, 110], [56, 110], [50, 168], [60, 224], [0, 224]]);
    weave(g, col, hi, lo, seed, 380, 118);
    for (let y = 140; y < 224; y += 15) for (let x = 14 + (y % 30 ? 8 : 0); x < 172; x += 17) { oval(g, x < 58 ? lo : trim, x, y, 2, 2); rect(g, x < 58 ? trim : '#fff4c8', x, y - 3, 1, 1); }
    stroke(g, hi, curve([[130, 122], [158, 142], [174, 214]]), 3, 2);
    stroke(g, trim, curve([[76, 120], [100, 150], [132, 182], [140, 224]]), 6, 6); stroke(g, lo, curve([[72, 122], [96, 152], [126, 186], [134, 224]]), 2);
    stroke(g, trim, curve([[112, 118], [102, 138], [94, 148]]), 5, 5);
  });
  for (let i = 0; i < 11; i++) { const k = i / 10; oval(g, '#f4f0f8', 76 + k * 44, 126 + Math.sin(k * Math.PI) * 30, 2.6, 2.6); }
  oval(g, '#e8b848', 98, 158, 6, 7); oval(g, '#c82c48', 98, 158, 3, 4);
};

const BABUR = {
  body: jama('#2c6c64', '#184048', '#68b8a0', '#e8b048', 4),
  face: { t: { skin: '#dc9c70', shade: '#a06450', light: '#ffc890', dark: '#70383c', tip: '#ffdcb8' }, iris: '#4c3020', brow: '#2c181c', browW: 5, stern: true, jaw: 'full', look: [2, 0] },
  beard: { col: '#2c1c24', hi: '#64485c', lo: '#140c14', long: 4 },
  hair: g => { blob(g, '#2c1c24', [[56, 52], [70, 46], [68, 66], [64, 90], [54, 84], [52, 66]]); },
  hat: turban(['#8c3038', '#c84848', '#f08870'], '#38a878', '#181020')
};

const SHAHJAHAN = {
  body: jama('#d8c8a8', '#8c6c78', '#fff4d8', '#c85860', 9),
  face: { t: { skin: '#dc9c74', shade: '#a46854', light: '#ffc898', dark: '#743c40', tip: '#ffe0c0' }, iris: '#4c3020', brow: '#4c3840', browW: 4, jaw: 'full', old: 1, look: [1, 1], lip: '#a85850' },
  beard: { col: '#68545c', hi: '#c0b0b4', lo: '#3c2c34', long: 12 },
  hair: g => { blob(g, '#68545c', [[56, 52], [70, 46], [68, 66], [64, 90], [54, 84], [52, 66]]); },
  hat: turban(['#b88830', '#e8c058', '#fff0a8'], '#c82c48', '#f8f4f0')
};

// ---------------------------------------------------------------- camp and guns

function tent(c, x, foot, w, h, col, seed = 0) {
  const top = foot - h, wall = foot - h * 0.45;
  poly(c, tone(col, '#2c1838', 0.35), [[x, wall], [x + w * 0.62, wall], [x + w * 0.62, foot], [x, foot]]); rect(c, col, x + w * 0.62, wall, w * 0.38, foot - wall);
  poly(c, tone(col, '#2c1838', 0.2), [[x - 3, wall], [x + w / 2, top], [x + w * 0.62, wall]]); poly(c, tone(col, '#ffd8a0', 0.3), [[x + w / 2, top], [x + w + 3, wall], [x + w * 0.62, wall]]);
  for (let i = 1; i < 5; i++) stroke(c, tone(col, '#2c1838', 0.45), [[x + w / 2, top], [x - 3 + i * (w + 6) / 5, wall]], 1);
  for (let i = 0; i < w; i += 6) { poly(c, '#e8b848', [[x + i, wall], [x + i + 3, wall + 4], [x + i + 6, wall]]); rect(c, tone(col, '#2c1838', 0.5), x + i + 3, wall + 5, 1, foot - wall - 5); }
  poly(c, '#241020', [[x + w * 0.32, foot], [x + w * 0.42, wall + 6], [x + w * 0.52, foot]]); stroke(c, '#e8a860', [[x + w * 0.52, foot], [x + w * 0.42, wall + 6]], 1);
  rect(c, '#4c2c30', x + w / 2 - 1, top - 10, 2, 11); oval(c, '#f8d868', x + w / 2, top - 10, 2.2, 2.2);
  if (seed) stroke(c, '#5c3c38', [[x - 3, wall], [x - 14, foot + 3]], 1);
}

// A bronze gun on its carriage, muzzle toward the upper right. (x, y): where the wheel meets the ground.
function cannon(c, x, y, s) {
  const P = pts => pts.map(([u, v]) => [x + u * s, y + v * s]);
  c.globalAlpha = 0.4; oval(c, '#241024', x + 2 * s, y, 30 * s, 4 * s); c.globalAlpha = 1;
  oval(c, '#3c2028', x - 3 * s, y - 17 * s, 15 * s, 15 * s);
  poly(c, '#5c3428', P([[-30, -6], [-24, -2], [8, -20], [4, -28]])); stroke(c, '#c88858', P([[-30, -6], [4, -27]]), 1);
  stroke(c, '#5c3c24', P([[-18, -24], [30, -40]]), 15 * s, 11 * s); stroke(c, '#c89040', P([[-18, -25], [30, -41]]), 10 * s, 7 * s); stroke(c, '#fff0a8', P([[-16, -28], [28, -43]]), 2 * s, 1);
  for (const k of [0.05, 0.35, 0.95]) stroke(c, '#7c5028', P([[-18 + 48 * k - 3, -24 - 16 * k - 7 + k * 1.5], [-18 + 48 * k + 3, -24 - 16 * k + 8 - k * 1.5]]), Math.max(1, 3 * s));
  oval(c, '#241418', ...P([[31, -41]])[0], 3.4 * s, 5 * s); oval(c, '#7c5028', ...P([[-21, -23]])[0], 5 * s, 5 * s);
  const [wx, wy] = P([[2, -16]])[0];
  oval(c, '#2c1820', wx, wy, 17 * s, 17 * s); oval(c, '#a87048', wx, wy, 15 * s, 15 * s); oval(c, '#3c2028', wx, wy, 12 * s, 12 * s);
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + 0.3; stroke(c, i < 2 || i > 5 ? '#d89860' : '#8c5838', [[wx, wy], [wx + Math.cos(a) * 14 * s, wy + Math.sin(a) * 14 * s]], 3 * s, 2 * s); }
  oval(c, '#e8b848', wx, wy, 4 * s, 4 * s); rect(c, '#fff0b0', wx, wy - 2 * s, 1, 1);
}

const plume = (c, hx, hy) => { stroke(c, '#5c3428', [[hx, hy + 14], [hx + 2, hy - 26]], 2); stroke(c, '#d8d4e0', [[hx + 2, hy - 26], [hx + 3, hy - 34]], 2, 1); };

// Delhi on the skyline in 1526: long walls, low domed tombs and one tall tapering tower.
function delhi(c, x0, base, col, lit) {
  const dome = (x, w, up) => { const y = base - 9 - up; rect(c, col, x - w, y, w * 2, up + 2); rect(c, lit, x + w - 1, y, 1, up); oval(c, col, x, y, w * 0.82, w * 0.66); stroke(c, lit, curve([[x + 1, y - w * 0.64], [x + w * 0.6, y - w * 0.4], [x + w * 0.8, y - 1]]), 1); rect(c, lit, x, y - w * 0.66 - 3, 1, 3); };
  rect(c, col, x0, base - 10, 170, 10); for (let x = x0; x < x0 + 170; x += 5) rect(c, col, x, base - 13, 3, 3);
  rect(c, lit, x0, base - 10, 170, 1);
  for (const [x, w] of [[2, 6], [86, 5], [162, 7]]) { rect(c, col, x0 + x - w, base - 18, w * 2, 10); rect(c, lit, x0 + x + w - 1, base - 18, 1, 10); }
  dome(x0 + 26, 8, 3); dome(x0 + 58, 11, 7); dome(x0 + 76, 5, 2); dome(x0 + 140, 9, 4);
  for (let i = 0; i < 44; i++) { const w = 5 - i * 0.07, y = base - 10 - i; rect(c, col, x0 + 112 - w, y, w * 2, 1); rect(c, lit, x0 + 112 + w - 1, y, 1, 1); if (i % 14 === 13) rect(c, lit, x0 + 112 - w - 1, y, w * 2 + 2, 1); }
}

// ---------------------------------------------------------------- shot 1: the camp

function camp(A) {
  const SUN = [430, 112];
  A.image(A.bake('c15_camp_back', W, H, c => {
    const r = rnd(5);
    sky(c, { cols: ['#20184c', '#4c2c68', '#a84870', '#f07c60', '#ffc878'], y1: 134, stars: 45, sun: { at: SUN, r: 14, col: '#ffe4a0', reach: 11 },
      clouds: [[170, 36, 1.3, 8, ['#402460', '#80386c', '#ec7c6c'], [0.9, 0.6]], [330, 56, 1.2, 2, ['#58285c', '#b04c68', '#ffa878'], [0.8, 0.5]], [470, 30, 1, 17, ['#402460', '#90406c', '#f89878'], [-0.2, 1]], [250, 92, 0.7, 5, ['#903c64', '#e86c60', '#ffd890'], [1, 0.3]]] });
    delhi(c, 176, 134, '#7c4470', '#d87c80');
    wash(c, ['#d88060', '#a85c54', '#7c4450', '#543048', '#342038'], 132, H);
    for (let x = 0; x < W; x += 5 + r() * 5) oval(c, '#6c3c58', x, 134 + r() * 3, 4 + r() * 4, 2 + r() * 2);
    for (let i = 0; i < 1600; i++) { const y = 136 + Math.pow(r(), 0.8) * 134, k = (y - 130) / 140, x = r() * W; rect(c, ['#e8a068', '#7c4448', '#c07858', '#48283c'][(r() * 4) | 0], x, y, 1 + k * 4, 1); }
    // the Lodi army, far off across the plain
    for (let i = 0; i < 90; i++) { const x = 190 + r() * 170, y = 140 + r() * 7; rect(c, '#5c3454', x, y - 4, 2, 4); rect(c, '#e09070', x + 1, y - 6, 1, 2); }
    for (const [x, y] of [[214, 148], [250, 145], [292, 149], [330, 144]]) elephant(c, x, y, 17, { dir: -1, haze: '#b8607c', far: 0.55, light: 1 });
    // tents of the Mughal camp
    tent(c, 366, 182, 62, 52, '#e8d0b0', 1); tent(c, 424, 196, 70, 66, '#b83c48');
    tent(c, 118, 170, 38, 34, '#d8c0a8'); tent(c, 160, 162, 30, 26, '#a83c50');
  }));
  A.live((c, f) => {
    for (const [x, y, w, h, i] of [[292, 96, 26, 15, 0], [470, 96, 22, 13, 2], [137, 118, 18, 11, 4]]) { flagPole(c, x, y - 2, y + 62, 2); clothFlag(c, f, x, y, w, h, { seed: i, design: (k, q) => q < 0.1 || q > 0.9 ? '#f0c050' : Math.hypot((k - 0.45) * 1.8, q - 0.5) < 0.22 ? '#f8d868' : '#2c7c58' }); }
    mist(c, f, { y: 152, h: 5, speed: 0.25, seed: 3, gap: 0.4, alpha: 0.5, cols: ['#8c4c70', '#e08880', '#ffd0a8'], light: [0.9, -0.2] });
    thread(c, f, 356, 188, { h: 70, w: 3, wind: -20, seed: 7, cols: ['#6c4060', '#b87888', '#ffd8c8'] });
    for (let i = 0; i < 7; i++) { const a = f / 36 + i * 0.9, x = 300 + Math.cos(a) * (40 + i * 7), y = 66 + Math.sin(a) * 9 + i % 3 * 4, up = (f + i) % 4 < 2 ? -2 : 1; stroke(c, '#48204c', [[x - 3, y + up], [x, y], [x + 3, y + up]], 1); }
  });
  A.image(A.bake('c15_camp_near', W, H, c => {
    poly(c, '#4c2c40', curve([[-10, 214], [110, 206], [230, 212], [340, 206], [490, 214], [490, 280], [-10, 280]], false)); rect(c, '#4c2c40', -10, 220, 500, 50);
    rubble(c, { x0: 140, x1: 480, y0: 212, y1: 250, n: 46, size: [2, 5], light: '#ffb878' });
    cannon(c, 258, 218, 1.15);
    for (const [x, y] of [[298, 217], [307, 217], [302, 211]]) { oval(c, '#241820', x, y, 5, 5); oval(c, '#8c7c94', x + 2, y - 2, 1.5, 1.5); }
    // powder kegs and a chest
    for (const [x, y] of [[170, 218], [184, 221]]) { rect(c, '#7c4c34', x - 8, y - 18, 16, 18); oval(c, '#a87048', x, y - 18, 8, 3); rect(c, '#e8a870', x + 6, y - 17, 1, 16); for (const v of [-14, -5]) rect(c, '#3c2430', x - 8, y + v, 16, 2); }
  }));
  // gunners loading in the first light
  A.live((c, f) => {
    const ram = Math.sin(f / 3) * 5;
    person(c, 332, 219, 62, { view: 'side', dir: -1, light: -1, coat: '#c87c38', legs: '#e8d8c0', skin: '#b8785c', hat: 'turban', hatCol: '#f0e4d0', sash: '#a83038', arm: 'carry', bend: 0.14, ph: f / 3, hold: (g, x, y) => { stroke(g, '#5c3428', [[x + 12, y - 2], [x - 26 - ram, y - 4]], 2); oval(g, '#8c6c58', x - 26 - ram, y - 4, 3, 3); } });
    person(c, 208, 216, 60, { view: 'side', dir: 1, light: 1, coat: '#3c5c84', legs: '#c8b0a0', skin: '#a86c54', hat: 'wrap', hatCol: '#c84848', sash: '#e8b848', arm: 'carry', ph: f / 6, hold: (g, x, y) => { oval(g, '#241820', x + 3, y - 3, 5, 5); oval(g, '#a898b0', x + 5, y - 5, 1.5, 1.5); } });
    person(c, 372, 222, 66, { view: 'side', dir: -1, light: -1, coat: '#4c7458', legs: '#48304c', hat: 'turban', hatCol: '#d8a048', sash: '#e8d0b0', ph: f / 8, hold: plume });
    fire(c, f, 402, 216, { w: 14, h: 16, seed: 9 }); for (const a of [-1, 1]) stroke(c, '#2c1820', [[402 - a * 10, 220], [402 + a * 7, 214]], 3, 3); glow(c, '#ff9840', 402, 212, 34, 18, 0.5);
    for (let i = 0; i < 20; i++) rect(c, '#ffe0a0', 130 + ((hash(i, 1) * 340 + f * 0.5) % 340), 130 + ((hash(i, 2) * 90 - f * (0.2 + hash(i, 3) * 0.3)) % 90 + 90) % 90, 1, 1);
  });
  const babur = sitter(A, 'c15_babur', BABUR, -18, 28);
  return { tick(t, say) { babur(t, say?.talking && say.line === 1); zoomTo(A, 1 + 0.09 * ease(t / 10000), 260, 130); } };
}

// ---------------------------------------------------------------- shot 2: Panipat

function panipat(A) {
  const BEAT = 1000 / 12;
  A.image(A.bake('c15_field', W, H, c => {
    const r = rnd(26);
    sky(c, { cols: ['#3c68b0', '#6c9cd0', '#a8c8dc', '#f0dcc0'], y1: 118, sun: { at: [424, 34], r: 12, col: '#fff0c0', reach: 8 },
      clouds: [[90, 34, 1.5, 6, ['#8c98c0', '#d8d8e4', '#fff8ec'], [1, -0.4]], [260, 52, 1, 15, ['#98a0c4', '#dce0e8', '#fffcf0'], [1, -0.4]], [380, 84, 0.9, 4, ['#b0a8bc', '#e8dcd8', '#fff4e0'], [0.6, -0.8]], [180, 90, 0.7, 9, ['#b0a8bc', '#e8dcd8', '#fff4e0'], [1, -0.4]]] });
    delhi(c, 34, 118, '#a898b4', '#dcc4c0');
    wash(c, ['#e8c890', '#d4a868', '#b88450', '#8c5c40', '#5c3c34'], 116, H);
    for (let x = 0; x < W; x += 4 + r() * 6) { const y = 117 + r() * 3; oval(c, '#8c9474', x, y, 3 + r() * 4, 2 + r() * 2); }
    for (let i = 0; i < 1900; i++) { const y = 120 + Math.pow(r(), 0.8) * 150, k = (y - 116) / 150, x = r() * W; rect(c, ['#f4d8a0', '#a87048', '#c89458', '#7c5040', '#98985c'][(r() * 5) | 0], x, y, 1 + k * 4, 1); }
    for (let i = 0; i < 130; i++) { const x = r() * W, y = 126 + r() * 80, h = 2 + (y - 120) / 14; for (let j = -1; j <= 1; j++) stroke(c, j > 0 ? '#c8b060' : '#6c6438', [[x, y], [x + j * h * 0.6, y - h]], 1); }
  }));
  // the war elephants: three ranks, the far one small and pale
  const RANKS = [{ y: 134, h: 24, far: 0.45, gap: 34, n: 11 }, { y: 150, h: 40, far: 0.22, gap: 62, n: 6 }, { y: 176, h: 66, far: 0, gap: 116, n: 3 }];
  const beasts = [];
  RANKS.forEach((k, row) => {
    const key = s => A.bake(`c15_el_${row}_${s}`, Math.ceil(k.h * 1.7), Math.ceil(k.h * 1.5), c => elephant(c, k.h * 0.85, k.h * 1.42, k.h, { dir: -1, step: s, far: k.far, haze: '#d8c0a8', light: 1 }));
    for (let i = 0; i < k.n; i++) beasts.push({ k, i, key, img: A.image(key((i + row) % 4), 0, 0), row });
    A.live((c, f) => { dust(c, f, 250, k.y, { len: 90, h: 6 + row * 4, r: 5 + row * 2, seed: row, dir: 1 }); dust(c, f, 410, k.y, { len: 70, h: 6 + row * 4, r: 4 + row * 2, seed: row + 4, dir: 1 }); });
  });
  A.live((c, f) => mist(c, f, { y: 186, h: 8, speed: 0.6, seed: 8, gap: 0.3, alpha: 0.55, cols: ['#a8805c', '#dcb88c', '#fce4bc'], light: [0.8, -0.6] }));
  // the line of guns, carts chained between them, seen from our own side
  A.image(A.bake('c15_line', W, H, c => {
    const r = rnd(31);
    poly(c, '#8c5c40', curve([[-10, 208], [120, 200], [260, 206], [380, 198], [490, 204], [490, 280], [-10, 280]], false)); rect(c, '#8c5c40', -10, 212, 500, 58);
    for (let i = 0; i < 700; i++) rect(c, r() > 0.5 ? '#d8a868' : '#5c3830', r() * W, 208 + r() * 62, 2 + r() * 4, 1);
    for (const x of [132, 296, 450]) {          // carts with their shields of planks
      for (let i = 0; i < 6; i++) { const px = x - 36 + i * 11; rect(c, i % 2 ? '#8c5838' : '#7c4c34', px, 182, 10, 24); rect(c, '#e0a870', px + 9, 182, 1, 24); poly(c, '#8c5838', [[px, 182], [px + 5, 176], [px + 10, 182]]); oval(c, '#3c2430', px + 5, 190, 1.4, 1.4); }
      rect(c, '#4c2c30', x - 38, 196, 70, 3); oval(c, '#2c1820', x - 24, 208, 9, 9); oval(c, '#a87048', x - 24, 208, 7, 7); oval(c, '#3c2028', x - 24, 208, 2, 2); for (let i = 0; i < 6; i++) stroke(c, '#5c3428', [[x - 24, 208], [x - 24 + Math.cos(i) * 7, 208 + Math.sin(i) * 7]], 1);
    }
    for (const x of [58, 214, 376]) cannon(c, x, 214, 1);
    for (const [a, b] of [[88, 96], [244, 260], [406, 414]]) stroke(c, '#4c3848', curve([[a, 192], [(a + b) / 2, 202], [b + 4, 192]]), 2);
  }));
  A.live((c, f) => {
    const crew = [[24, '#2c6c64', '#f0e4d0', 1], [180, '#c87c38', '#c84848', 1], [342, '#3c5c84', '#f0e4d0', 1], [268, '#8c3448', '#d8a048', 1]];
    crew.forEach(([x, coat, hatCol], i) => person(c, x, 221 + (i % 2) * 2, 50, { view: 'side', dir: 1, light: 1, coat, legs: '#e0d0b8', skin: i % 2 ? '#a86c54' : '#c8845c', hat: 'turban', hatCol, sash: '#e8b848', arm: 'carry', bend: 0.1, ph: f / 4 + i * 2, hold: (g, hx, hy) => { stroke(g, '#5c3428', [[hx - 4, hy + 1], [hx + 20, hy - 6]], 3); stroke(g, '#585068', [[hx + 4, hy - 3], [hx + 28, hy - 10]], 1); } }));
    for (const [x, y, i] of [[104, 140, 0], [430, 132, 2]]) { flagPole(c, x, y, y + 66, 2); clothFlag(c, f, x, y + 2, 26, 16, { seed: i, design: (k, q) => q < 0.1 || q > 0.9 ? '#f0c050' : Math.hypot((k - 0.45) * 1.6, q - 0.5) < 0.22 ? '#f8d868' : '#2c7c58' }); }
  });
  // Babur on horseback behind his guns
  A.live((c, f) => horse(c, 70, 190 + (f % 24 < 12 ? 0 : 1), 66, { dir: 1, light: 1, col: '#e8dcd0', mane: '#8c7c84', lit: '#fff4d8', rider: { coat: '#2c6c64', hat: 'turban', hatCol: '#c84848', sash: '#e8b848', arm: 'up', ph: f / 14, hold: (g, x, y) => stroke(g, '#e8e4f4', curve([[x, y], [x + 10, y - 8], [x + 13, y - 17]]), 2, 1) } }));
  // the volley
  let fired = -1, party = null;
  A.live((c, f) => {
    if (fired < 0 || f < fired) return;
    [[58, 0], [214, 3], [376, 6]].forEach(([x, late]) => {
      const n = f - fired - late; if (n < 0) return;
      const k = (n % 46) / 24;
      if (n % 46 < 3) { glow(c, '#ffd060', x + 34, 170, 40, 30, 0.9); poly(c, '#fff0a0', [[x + 30, 173], [x + 62, 152], [x + 46, 170], [x + 70, 172], [x + 44, 178]]); }
      if (k < 1) burst(c, k, x + 44, 166, { r: 24, seed: x });
    });
    const open = Math.min(0.7, Math.max(0, (f - fired - 4) / 14));
    riftTear(c, f, 240, 58, open);
  });
  party = heroParty(A, { light: '#f0d8ff', ground: 219, land: 0 });
  let at = null;
  party.tick(-10000);
  return {
    tick(t, say) {
      if (say?.line === 1 && at === null) { at = t; fired = Math.floor(t / BEAT); }
      party.tick(at === null ? -10000 : t - at - 1800);
      const panic = at === null ? 0 : ease((t - at - 500) / 2500);
      for (const m of beasts) {
        const step = (Math.floor(t / (panic ? 110 : 260)) + m.i + m.row) % 4, span = m.k.gap * m.k.n;
        const x = ((m.i * m.k.gap + m.row * 40 - t * 0.0042 * m.k.h / 10) % span + span) % span + 150 - m.row * 30 + panic * 90;
        m.img.setTexture(m.key(step)).setPosition(Math.round(x - m.k.h * 0.85), Math.round(m.k.y - m.k.h * 1.42 - (panic && step % 2 ? 1 : 0)));
      }
      zoomTo(A, 1.09 - 0.07 * ease(t / 8000), 240, 130);
    }
  };
}

// ---------------------------------------------------------------- the Taj Mahal

// The tomb, its foot at (cx, base). s: size. col: [deep, shade, stone, lit]. from: 1 lit from the right.
function taj(c, cx, base, s, [deep, shade, stone, lit], from = -1) {
  const R = (u, v, w, h, col) => rect(c, col, Math.round(cx + u * s), Math.round(base + v * s), Math.ceil(w * s), Math.ceil(h * s));
  const ramp = [deep, shade, shade, stone, stone, lit];
  const arch = (u, v, w, h) => {      // a pointed niche, its foot at v
    const pt = (du, dv) => [cx + (u + du) * s, base + (v + dv) * s];
    poly(c, deep, curve([pt(-w / 2, 0), pt(-w / 2, -h * 0.62), pt(-w * 0.28, -h * 0.86), pt(0, -h), pt(w * 0.28, -h * 0.86), pt(w / 2, -h * 0.62), pt(w / 2, 0)], false));
    stroke(c, from > 0 ? stone : lit, [pt(from * w / 2, 0), pt(from * w / 2, -h * 0.62), pt(0, -h)], 1);
    R(u - 0.6, v - h * 0.55, 1.2, h * 0.55, shade); R(u - w / 2, v - h * 0.3, w, 1, shade);
  };
  const chhatri = (u, v, r) => { for (const d of [-r, -r * 0.33, r * 0.33, r - 1]) R(u + d, v - r * 1.4, 1.2, r * 1.4, d * from > 0 ? lit : shade); R(u - r - 1, v - r * 1.55, r * 2 + 2, 2.4, stone); R(u - r - 1, v - 1, r * 2 + 2, 2, shade); onion(c, cx + u * s, base + (v - r * 1.5) * s, r * s, ramp, { to: from, cross: '#f8d878', bar: false }); };
  // minarets
  for (const [u, tall, w] of [[-108, 118, 10], [108, 118, 10], [-78, 104, 8], [78, 104, 8]]) {
    for (let i = -w / 2; i < w / 2; i += 1 / s) { const k = from * i / (w / 2); R(u + i, -tall - 12, 1.2 / s, tall, k > 0.45 ? lit : k > -0.2 ? stone : k > -0.7 ? shade : deep); }
    for (const q of [0.34, 0.67, 1]) { R(u - w / 2 - 2, -12 - tall * q, w + 4, 2.4, lit); R(u - w / 2 - 1, -12 - tall * q + 2.4, w + 2, 2, deep); }
    chhatri(u, -12 - tall, w * 0.6);
  }
  // the marble plinth
  R(-118, -12, 236, 12, stone); R(-118, -13, 236, 2, lit); R(-118, -3, 236, 3, shade);
  for (let u = -112; u < 112; u += 11) arch(u, -2, 6, 8);
  // drum and great dome
  chhatri(-34, -74, 11); chhatri(34, -74, 11);
  R(-24, -100, 48, 28, stone); R(from > 0 ? -24 : 8, -100, 16, 28, shade); R(from > 0 ? 14 : -24, -100, 10, 28, lit); R(-27, -101, 54, 3, lit); R(-27, -92, 54, 1, shade);
  onion(c, cx, base - 100 * s, 30 * s, ramp, { to: from, ribs: 8, cross: '#f8d878', bar: false });
  // the body, with its corners cut back
  for (const [u, w, col] of [[-62, 16, from < 0 ? lit : shade], [-46, 92, stone], [46, 16, from > 0 ? lit : shade]]) { R(u, -72, w, 60, col); R(u, -74, w, 3, lit); R(u, -70, w, 1, shade); }
  // the great arch in its frame
  R(-25, -86, 50, 74, stone); R(-25, -88, 50, 3, lit); R(from < 0 ? -25 : 23, -86, 2, 74, lit); R(from < 0 ? 23 : -25, -86, 2, 74, shade);
  R(-20, -81, 40, 69, shade); arch(0, -12, 34, 66); arch(0, -12, 16, 32);
  for (const u of [-37, 37, -54, 54]) { const w = Math.abs(u) > 45 ? 10 : 15; R(u - w / 2 - 2, -68, w + 4, 52, shade); R(u - w / 2 - 1, -67, w + 2, 50, stone); arch(u, -44, w, 20); arch(u, -16, w, 22); }
  for (const u of [-25, 25, -46, 46]) { R(u - 0.8, -92, 1.6, 20, lit); onion(c, cx + u * s, base - 92 * s, 2.6 * s, ramp, { to: from, cross: null }); }
}

function cypress(c, x, y, h, col, lit, seed = 1) {
  const r = rnd(seed), w = h * 0.16;
  blob(c, col, [[x - w, y - h * 0.18], [x - w * 0.8, y - h * 0.6], [x, y - h], [x + w * 0.8, y - h * 0.6], [x + w, y - h * 0.18], [x, y - 2]]);
  rect(c, '#3c2430', x - 1, y - 4, 2, 5);
  for (let i = 0; i < h * 3; i++) { const k = r(), u = (r() * 2 - 1) * w * Math.sin(Math.min(1, k * 1.2 + 0.1) * Math.PI) * 0.95; rect(c, u < -w * 0.15 ? lit : '#141c28', x + u, y - h + k * h * 0.92, 1, 2); }
}

// ---------------------------------------------------------------- shot 3: the garden at dusk

function garden(A) {
  const paintTop = c => {
    sky(c, { cols: ['#282868', '#604080', '#b85c80', '#f8946c', '#ffd494'], y1: 162, stars: 26, sun: { at: [58, 116], r: 13, col: '#ffe0a0', reach: 11 },
      clouds: [[120, 40, 1.4, 11, ['#44286c', '#904878', '#f89878'], [-0.9, 0.7]], [360, 26, 1.2, 6, ['#342464', '#704078', '#d87888'], [-0.9, 0.8]], [96, 84, 0.8, 18, ['#94406c', '#ec7468', '#ffd088'], [-0.5, 0.5]], [440, 78, 0.9, 3, ['#54306c', '#a85480', '#ffa880'], [-1, 0.4]]] });
    for (let x = -4; x < W; x += 5 + hash(x | 0, 1) * 6) oval(c, '#54345c', x, 158 + hash(x | 0, 2) * 4, 7, 8 + hash(x | 0, 3) * 7);
    // red sandstone gatehouses either side
    for (const x of [16, 404]) { rect(c, '#a84c48', x, 126, 56, 36); rect(c, '#e88c68', x, 126, 10, 36); rect(c, '#f0c8a8', x - 2, 123, 60, 3); for (let i = 0; i < 3; i++) { const u = x + 12 + i * 16; rect(c, '#48203c', u, 140, 9, 20); oval(c, '#48203c', u + 4.5, 140, 4.5, 6); rect(c, '#f0c8a8', u - 1, 160, 11, 2); } onion(c, x + 28, 123, 11, ['#6c3450', '#a85860', '#d8a0a0', '#ffd8c8'], { to: -1, cross: '#f8d878', bar: false }); }
    taj(c, 222, 162, 0.92, ['#5c3c6c', '#a8749c', '#ecc0bc', '#fff0d8'], -1);
  };
  const top = sheet(paintTop);
  A.image(A.bake('c15_garden_top', W, H, c => {
    c.drawImage(top, 0, 0);
    wash(c, ['#5c5448', '#3c3440', '#282030'], 162, H);
    const r = rnd(41);
    for (let i = 0; i < 900; i++) { const y = 164 + r() * 106; rect(c, ['#7c8448', '#2c3834', '#a89058', '#4c5c40'][(r() * 4) | 0], r() * W, y, 2, 1); }
    // the long pool and its walks, running to the tomb
    poly(c, '#f0c8a0', [[206, 164], [238, 164], [354, 270], [90, 270]]); poly(c, '#8c5c68', [[208, 166], [236, 166], [342, 270], [102, 270]]);
    for (const d of [-1, 1]) {
      poly(c, '#b86858', [[222 + d * 26, 164], [222 + d * 40, 164], [222 + d * 250, 270], [222 + d * 180, 270]]);
      for (let y = 168, g = 3; y < H; y += g, g *= 1.25) stroke(c, '#6c3848', [[222 + d * (26 + (y - 164) * 1.45), y], [222 + d * (40 + (y - 164) * 1.98), y]], 1);
      for (let i = 0; i < 260; i++) { const k = Math.pow(r(), 0.8), y = 166 + k * 60, x = 222 + d * (44 + (y - 164) * (2.1 + r() * 2)); oval(c, ['#d84860', '#f8a850', '#f8e0d0', '#3c6448', '#2c4c3c', '#3c6448'][(r() * 6) | 0], x, y, 1 + k * 2, 1 + k * 1.5); }
    }
  }));
  A.live((c, f) => {
    c.save(); c.beginPath(); c.moveTo(210, 167); c.lineTo(234, 167); c.lineTo(336, 270); c.lineTo(108, 270); c.closePath(); c.clip();
    water(c, f, top, { y0: 167, y1: 270, tint: '#3c2860', strength: 0.28, squash: 1.5, sway: 2, lines: '#ffd0b0', x0: 100, x1: 345 });
    c.restore();
    for (const y of [180, 196, 216]) { const w = (y - 150) * 0.1; oval(c, '#c89088', 222, y, w + 1, 1.5); for (let i = 0; i < 8; i++) { const q = ((f + i * 2) % 16) / 16; rect(c, '#fff0e8', 222 + (i % 2 ? 1 : -1) * q * w * 2.2, y - Math.sin(q * Math.PI) * (6 + w * 2), 1, 1); } }
    for (let i = 0; i < 9; i++) { const a = f / 40 + i * 0.7, x = 150 + Math.cos(a) * (50 + i * 6), y = 52 + Math.sin(a) * 10 + i % 3 * 5, up = (f + i) % 4 < 2 ? -2 : 1; stroke(c, '#3c2058', [[x - 3, y + up], [x, y], [x + 3, y + up]], 1); }
  });
  A.image(A.bake('c15_garden_trees', W, H, c => {
    for (const d of [-1, 1]) [[46, 176, 24], [70, 190, 38], [108, 214, 58], [170, 252, 90]].forEach(([u, y, h], i) => cypress(c, 222 + d * u * 1.15, y, h, '#2c3848', '#6c6c5c', i + 3 + d));
  }));
  A.live((c, f) => {
    person(c, 96, 218, 58, { view: 'side', dir: 1, light: -1, coat: '#e8d8c0', legs: '#a85860', skin: '#b8785c', hat: 'turban', hatCol: '#c84848', sash: '#2c7c58', bend: 0.3 + Math.sin(f / 9) * 0.08, arm: 'carry', hold: (g, x, y) => { oval(g, '#c89040', x + 3, y, 5, 4); stroke(g, '#c89040', [[x + 6, y - 1], [x + 12, y - 6]], 2); for (let i = 0; i < 6; i++) rect(g, '#d8f0ff', x + 13 + i % 3, y - 4 + ((f + i * 3) % 12), 1, 2); } });
    person(c, 34, 220, 66, { view: 'side', dir: 1, light: -1, coat: '#8c3c58', gown: true, hat: 'scarf', hatCol: '#3c8c78', sash: '#e8b848', ph: f / 9 });
    for (let i = 0; i < 24; i++) rect(c, (f + i) % 5 ? '#ffd880' : '#fff8c8', 20 + hash(i, 1) * 280 + Math.sin(f / 9 + i) * 5, 176 + hash(i, 2) * 44 + Math.cos(f / 11 + i * 2) * 3, 1, 1);
  });
  const emperor = sitter(A, 'c15_shah', SHAHJAHAN, 312, 30, true);
  return { tick(t, say) { emperor(t, say?.talking && say.line === 0); zoomTo(A, 1.09 - 0.07 * ease(t / 9000), 230, 120); } };
}

// ---------------------------------------------------------------- shot 4: the rift closes

function rift(A) {
  const paint = c => {
    sky(c, { cols: ['#0c0c30', '#181c50', '#2c3878', '#646098'], y1: 150, stars: 140, sun: { at: [66, 38], r: 12, col: '#dce8ff', core: '#ffffff', reach: 7 },
      clouds: [[150, 56, 1, 5, ['#141838', '#2c3470', '#7078b0'], [-1, -0.3]], [410, 44, 1.3, 12, ['#141838', '#28306c', '#6870a8'], [-1, 0]]] });
    for (let x = -4; x < W; x += 5 + hash(x | 0, 1) * 6) oval(c, '#181c44', x, 148 + hash(x | 0, 2) * 4, 7, 7 + hash(x | 0, 3) * 7);
    taj(c, 348, 154, 0.86, ['#2c2c60', '#586098', '#98a0d0', '#e0e8ff'], -1);
    rect(c, '#202450', 0, 154, W, 6); rect(c, '#8890c0', 0, 154, W, 1);
  };
  const top = sheet(paint);
  return riftNight(A, 'c15_river', c => {
    c.drawImage(top, 0, 0);
    poly(c, '#242444', curve([[-10, 204], [110, 198], [240, 206], [370, 196], [490, 202], [490, 280], [-10, 280]], false)); rect(c, '#242444', -10, 214, 500, 56);
    stroke(c, '#7880b0', curve([[-10, 204], [110, 198], [240, 206], [370, 196], [490, 202]]), 1);
    const r = rnd(33);
    for (let i = 0; i < 500; i++) rect(c, r() > 0.6 ? '#4c5480' : '#141430', r() * W, 208 + r() * 60, 2 + r() * 4, 1);
    for (let x = 4; x < W; x += 8 + r() * 12) { const y = 204 + r() * 12; for (let i = -2; i <= 2; i++) stroke(c, i < 0 ? '#8c94c0' : '#343c60', [[x, y + 4], [x + i * 2.5, y - 5 - r() * 6]], 1); }
    cypress(c, 22, 214, 84, '#14203c', '#48608c', 4); cypress(c, 54, 206, 56, '#14203c', '#48608c', 6); cypress(c, 462, 214, 78, '#14203c', '#48608c', 9);
  }, (c, f) => {
    water(c, f, top, { y0: 160, y1: 200, tint: '#141c4c', strength: 0.34, sway: 3, lines: '#a8b8f0', glints: [[66, 12, '#dce8ff'], [348, 5, '#c0c8f0']] });
    const bx = 120 + (f * 0.6) % 110;
    poly(c, '#101028', [[bx - 18, 180], [bx + 18, 180], [bx + 12, 186], [bx - 12, 186]]); rect(c, '#8890c0', bx - 18, 180, 36, 1); rect(c, '#181838', bx - 3, 168, 5, 12); oval(c, '#181838', bx - 0.5, 167, 3, 3); glow(c, '#ffc860', bx + 12, 176, 10, 9, 0.7); rect(c, '#ffe0a0', bx + 11, 174, 3, 4);
  });
}

export default { camp, panipat, garden, rift };

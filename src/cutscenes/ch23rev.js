// Chapter 23, shot 2: three revolutions side by side. Facts from Stearns 8th ed.,
// chapter 23: Mexico's peasant armies under Zapata and Villa and the cry "Land and
// Liberty"; Russia's workers and soldiers; China's May Fourth movement of 1919, led
// by students. In every panel the one light is low on the right.
// Original art, painted in code.

import { rect, poly, oval, curve, stroke, rnd, wash } from '../core/anime.js';
import { W, H, ease, zoomTo } from './kit.js';
import { thread, mist, fire } from './smoke.js';
import { tone, hash, glow, sky, frontWall, houseFront, ribbedDome, columns, rubble, person, clothFlag, flagPole } from './scenery.js';
import { lettering, signText, topHat, rifle, shade } from './ch23kit.js';

const PW = 160;

// Paint inside one panel only.
function panel(c, i, paint) { c.save(); c.beginPath(); c.rect(i * PW, 0, PW, H); c.clip(); paint(); c.restore(); }

// The shadow each thing throws to the left, away from the light.
function thrown(c, x, y, w, len, col = '#180c28') { c.globalAlpha = 0.4; poly(c, col, [[x - w, y], [x + w, y], [x - len, y + 6], [x - len - w * 2, y + 5]]); c.globalAlpha = 1; }

// ---------------------------------------------------------------- Mexico

function maguey(c, x, y, s) {
  for (const [a, l] of [[-2.85, 24], [-0.3, 24], [-2.45, 32], [-0.75, 30], [-2.0, 36], [-1.15, 38], [-1.62, 40]]) {
    const ex = x + Math.cos(a) * l * s, ey = y + Math.sin(a) * l * s, nx = -Math.sin(a) * 4.4 * s, ny = Math.cos(a) * 4.4 * s, m = [x + Math.cos(a) * l * 0.4 * s, y + Math.sin(a) * l * 0.4 * s];
    poly(c, '#2c4c4c', curve([[x - nx * 0.6, y - ny * 0.6], [m[0] - nx, m[1] - ny], [ex, ey], [m[0] + nx, m[1] + ny], [x + nx * 0.6, y + ny * 0.6]]));
    stroke(c, '#5c8c6c', [[x, y], m, [ex, ey]], 3 * s, 1); stroke(c, '#f0b868', [m, [ex, ey]], 1); rect(c, '#3c1c24', ex, ey - 1, 1, 2);
  }
}

function mexicoBack(c) {
  sky(c, { cols: ['#343470', '#7c4478', '#cc5c60', '#f49058', '#ffcc78', '#ffeca8'], y1: 164, sun: { at: [132, 128], r: 13, col: '#ffe494', reach: 9 },
    clouds: [[34, 30, 0.9, 3, ['#5c3464', '#b45860', '#ffac6c'], [0.8, 0.5]], [112, 58, 0.8, 8, ['#6c3864', '#d06c58', '#ffc878'], [0.4, 0.8]], [50, 92, 0.5, 5, ['#a85460', '#ec8c58', '#ffdc90'], [0.8, 0.3]]] });
  poly(c, '#9c5470', curve([[-10, 150], [16, 118], [34, 128], [60, 104], [88, 132], [112, 120], [140, 138], [PW + 10, 130], [PW + 10, 172], [-10, 172]], false, 5));
  stroke(c, '#f0947c', curve([[16, 118], [34, 128], [60, 104]]), 1); poly(c, '#b46874', [[60, 104], [52, 116], [62, 130], [70, 118]]);
  poly(c, '#6c3454', curve([[-10, 158], [22, 140], [56, 154], [90, 142], [126, 156], [PW + 10, 144], [PW + 10, 176], [-10, 176]], false, 5));
  const adobe = (col, seed, door) => houseFront({ col, trim: '#e8b488', foot: 0, h: 200, bay: 34, floor: 46, seed, doors: door, soot: '#3c1430', glassCol: '#2c1430', win: (i, j) => hash(i, j, seed) > 0.6 ? 'lit' : 'dark', lamp: t => tone(t, '#2c1444', 0.22) });
  const house = (x, foot, w, h, s, col, seed, door) => {
    frontWall(c, { x, foot, w, h, s, paint: houseFront({ col, trim: '#e8b488', foot: 0, h: h / s, bay: 34, floor: 40, seed, doors: door, soot: '#3c1430', glassCol: '#2c1430', win: (i, j) => hash(i, j, seed) > 0.55 ? 'lit' : 'dark', lamp: t => tone(t, '#2c1444', 0.2) }) });
    for (let u = x + 3; u < x + w - 3; u += 7) { rect(c, '#4c2030', u, foot - h + 5, 3, 3); rect(c, '#ffc880', u + 3, foot - h + 5, 1, 3); }        // roof beam ends
    rect(c, '#ffd8a0', x + w - 1, foot - h, 2, h);
  };
  house(-6, 180, 46, 44, 0.4, '#c87860', 3, 3);
  // the church: a tower with its bell, a tiled dome, a nave
  house(58, 172, 50, 40, 0.34, '#e0a878', 6, 2);
  ribbedDome(c, 82, 133, 15, 15, ['#4c2444', '#6c3050', '#8c4450', '#b86050', '#e08c58', '#ffc070'], [0.9, -0.2], 9); rect(c, '#4c2444', 81, 112, 2, 7); rect(c, '#ffe0a0', 80, 114, 5, 1);
  house(104, 172, 20, 76, 0.34, '#e8b480', 9, 0);
  rect(c, '#3c1830', 108, 100, 12, 14); poly(c, '#d89040', [[111, 112], [113, 104], [115, 104], [117, 112]]); rect(c, '#ffe494', 115, 105, 1, 6);
  poly(c, '#8c3c48', [[101, 97], [114, 82], [127, 97]]); stroke(c, '#ffc880', [[114, 82], [126, 96]], 1); rect(c, '#ffe0a0', 113, 74, 2, 9); rect(c, '#ffe0a0', 111, 76, 6, 1);
  house(128, 182, 38, 36, 0.4, '#b8685c', 12, 2);
  // the road of beaten earth
  wash(c, ['#d8845c', '#a85c50', '#784048', '#502c3c', '#342034'], 172, H, 0, PW);
  const r = rnd(5);
  for (let i = 0; i < 320; i++) { const k = Math.pow(r(), 0.7), y = 174 + k * 96; rect(c, r() > 0.5 ? '#4c2838' : '#f0a870', r() * PW, y, 1 + k * 5, 1); }
  for (const x of [56, 104]) { stroke(c, '#5c2c3c', curve([[80 + (x - 80) * 0.2, 174], [x, 200], [x + (x - 80) * 1.6, H]]), 1, 4); }
  rubble(c, { x0: 0, x1: PW, y0: 178, y1: 222, n: 46, seed: 9, size: [1, 3.4], cols: ['#a8605c', '#7c4450', '#c08868'], side: 1 });
  // the peasants' banner, "Land and Liberty", between two poles
  for (const x of [20, 104]) { rect(c, '#4c2430', x, 82, 2, 92); rect(c, '#ffc080', x + 1, 82, 1, 92); }
  poly(c, '#f0dcc0', curve([[21, 84], [63, 89], [105, 84], [105, 110], [63, 115], [21, 110]], false, 3));
  poly(c, '#c8a090', [[21, 84], [35, 86], [33, 111], [21, 110]]); stroke(c, '#fff4d8', curve([[35, 86], [63, 89], [105, 84]]), 1);
  signText(c, 'TIERRA Y', 63, 95, '#8c2434'); signText(c, 'LIBERTAD', 63, 106, '#8c2434');
}

// ---------------------------------------------------------------- Russia

function russiaBack(c) {
  c.save(); c.translate(PW, 0);
  sky(c, { cols: ['#181c44', '#2c3468', '#545488', '#9c789c', '#e0a0a0', '#ffcca0'], y1: 158, stars: 26, seed: 14, sun: { at: [150, 140], r: 9, col: '#ffd8a8', reach: 8 },
    clouds: [[30, 36, 1.0, 12, ['#2c2c58', '#545080', '#a87c9c'], [0.8, 0.6]], [120, 24, 1.1, 7, ['#2c2c58', '#545080', '#b888a0'], [0.5, 0.8]], [96, 74, 0.6, 2, ['#545080', '#8c6c94', '#f0b0a0'], [0.8, 0.4]]] });
  // golden domes and a needle spire behind the palace
  const gold = ['#4c2c30', '#7c4c34', '#a87438', '#d8a040', '#f8cc60', '#fff0a8'];
  for (const [x, b, rx] of [[30, 114, 9], [50, 118, 6], [12, 118, 6]]) { rect(c, '#9c94b0', x - rx * 0.7, b, rx * 1.4, 26); rect(c, '#e8d0d0', x + rx * 0.7 - 2, b, 2, 26); ribbedDome(c, x, b + 1, rx, rx * 1.5, gold, [0.85, -0.2], 7); rect(c, '#f8cc60', x, b - rx * 1.5 - 7, 1, 8); rect(c, '#f8cc60', x - 2, b - rx * 1.5 - 5, 5, 1); }
  poly(c, '#c89048', [[112, 118], [115, 70], [118, 118]]); rect(c, '#fff0a8', 115, 76, 1, 40); rect(c, '#9c94b0', 108, 116, 14, 24); rect(c, '#fff0a8', 114, 64, 3, 6);
  // the palace: green walls, white columns, rows of lit windows, snow on the ledges
  const front = houseFront({ col: '#5c8480', trim: '#e8e0e8', foot: 0, h: 100, bay: 20, floor: 30, seed: 4, doors: 0, soot: '#1c1c3c', win: (i, j) => hash(i, j, 41) > 0.55 ? 'lit' : 'dark', lamp: t => tone(t, '#28285c', 0.24) });
  frontWall(c, { x: -4, foot: 172, w: 168, h: 50, s: 0.5, paint: front });
  for (let x = 2; x < 162; x += 20) { rect(c, '#b4b0d0', x, 126, 3, 41); rect(c, '#fce8e0', x + 2, 126, 1, 41); rect(c, '#fce8e0', x - 1, 125, 5, 2); }
  rect(c, '#f4f0fc', -4, 120, 168, 2); for (let x = 0; x < 160; x += 6) { rect(c, '#e0d8ec', x, 117, 3, 3); rect(c, '#f4f0fc', x, 116, 3, 1); }
  poly(c, '#5c8480', [[56, 122], [80, 104], [104, 122]]); stroke(c, '#f4f0fc', [[56, 122], [80, 104], [104, 122]], 2); oval(c, '#ffd880', 80, 115, 4, 4); rect(c, '#5c3c40', 80, 112, 1, 7);
  // trampled snow
  wash(c, ['#d8c8e0', '#a8a0c8', '#7c78a8', '#545080', '#34305c'], 172, H, 0, PW);
  const r = rnd(8);
  for (let i = 0; i < 380; i++) { const k = Math.pow(r(), 0.7), y = 174 + k * 96; rect(c, r() > 0.5 ? '#545084' : '#fce4e4', r() * PW, y, 1 + k * 5, 1); }
  for (let i = 0; i < 60; i++) { const x = r() * PW, y = 182 + r() * 50; rect(c, '#44406c', x, y, 4, 2); rect(c, '#f4e0e8', x, y + 2, 4, 1); }
  // a red banner: "Bread, Peace"
  for (const x of [28, 112]) { rect(c, '#2c1c34', x, 90, 2, 86); rect(c, '#f0a890', x + 1, 90, 1, 86); }
  poly(c, '#c02c38', curve([[29, 93], [70, 98], [113, 93], [113, 112], [70, 117], [29, 112]], false, 3)); poly(c, '#80183c', [[29, 93], [43, 95], [41, 114], [29, 112]]); stroke(c, '#f87860', curve([[43, 95], [70, 98], [113, 93]]), 1);
  signText(c, 'ХЛЕБ МИР', 72, 105, '#fff0d8');
  c.restore();
}

// ---------------------------------------------------------------- China

// A tiled roof with upturned eaves: its ridge at top, eaves at foot.
function roof(c, cx, top, foot, hw, ridge) {
  const P = [[cx - hw - 8, foot - 5], [cx - hw + 5, foot - 3], [cx - ridge, top], [cx + ridge, top], [cx + hw - 5, foot - 3], [cx + hw + 8, foot - 5], [cx + hw + 1, foot + 1], [cx - hw - 1, foot + 1]];
  poly(c, '#d89434', P);
  c.save(); c.beginPath(); P.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.clip();
  for (let x = cx - hw - 8; x < cx + hw + 8; x += 4) { const lean = (x - cx) * 0.16; stroke(c, '#8c4c34', [[x - lean, top], [x + lean, foot]], 1); stroke(c, '#ffd870', [[x + 1 - lean, top], [x + 1 + lean, foot]], 1); }
  rect(c, '#6c3430', cx - hw - 8, foot - 2, hw * 2 + 16, 3); for (let x = cx - hw; x < cx + hw; x += 4) rect(c, '#ffe088', x, foot - 2, 2, 2);
  c.restore();
  rect(c, '#8c4c34', cx - ridge - 2, top - 3, ridge * 2 + 4, 3); rect(c, '#ffe088', cx - ridge - 2, top - 3, ridge * 2 + 4, 1);
  for (const d of [-1, 1]) { poly(c, '#8c4c34', [[cx + d * ridge, top - 2], [cx + d * (ridge + 5), top - 8], [cx + d * (ridge + 4), top]]); rect(c, '#ffe088', cx + d * (ridge + 4), top - 8, 1, 3); }
}

function chinaBack(c) {
  c.save(); c.translate(PW * 2, 0);
  sky(c, { cols: ['#2c4474', '#5c6c9c', '#b490a0', '#ecb088', '#ffd89c', '#fff0c0'], y1: 162, seed: 7, sun: { at: [150, 130], r: 11, col: '#fff0b0', reach: 8 },
    clouds: [[36, 28, 1.1, 6, ['#585888', '#b08498', '#ffc8a0'], [0.8, 0.5]], [118, 46, 0.9, 16, ['#585888', '#b88894', '#ffd0a0'], [0.6, 0.7]]] });
  // the gate: an upper hall of red columns under two golden roofs
  rect(c, '#a83430', 34, 96, 92, 34); columns(c, 36, 124, 108, 128, 8, ['#4c1430', '#8c2830', '#c84434', '#ff9058'], 1);
  for (let x = 42; x < 118; x += 11) { rect(c, '#4c1c34', x + 2, 113, 5, 15); rect(c, '#e8b050', x + 4, 113, 1, 15); }
  rect(c, '#2c6c74', 34, 103, 92, 5); for (let x = 36; x < 124; x += 5) rect(c, '#e8c060', x, 105, 2, 2);
  roof(c, 80, 76, 102, 50, 26); rect(c, '#a83430', 52, 72, 56, 5); roof(c, 80, 54, 73, 34, 22);
  // the terrace and the great red wall with its arches
  rect(c, '#e8dcc8', 8, 128, 144, 5); for (let x = 10; x < 150; x += 5) rect(c, '#a89098', x, 129, 2, 3); rect(c, '#fff4d8', 8, 128, 144, 1);
  frontWall(c, { x: -4, foot: 176, w: 168, h: 43, paint: (u, v) => { const t = hash(u / 7 | 0, v / 4 | 0, 3); return v > -6 ? (v > -2 ? '#8c6c74' : '#d8c4b4') : ((v % 5) + 5) % 5 < 1 ? '#7c2030' : t > 0.8 ? '#c85040' : t < 0.2 ? '#98282c' : '#b43834'; } });
  for (const [x, w, h] of [[80, 22, 34], [48, 15, 27], [112, 15, 27], [21, 12, 22], [139, 12, 22]]) {
    const a = curve([[x - w / 2, 176], [x - w / 2, 176 - h + w / 2], [x - w * 0.35, 176 - h + w * 0.14], [x, 176 - h], [x + w * 0.35, 176 - h + w * 0.14], [x + w / 2, 176 - h + w / 2], [x + w / 2, 176]], false, 4);
    stroke(c, '#e8c0a0', a, 3); poly(c, '#34102c', a); rect(c, '#e88c58', x + w / 2 - 3, 176 - h + w / 2, 2, h - w / 2);
    for (let y = 176 - h + 9; y < 174; y += 6) for (let u = x - w / 2 + 3; u < x + w / 2 - 3; u += 5) rect(c, '#8c5438', u, y, 1, 1);
  }
  // the square's paving
  wash(c, ['#d8ac90', '#a47c7c', '#745464', '#4c3850', '#30243c'], 176, H, 0, PW);
  for (let y = 178, d = 2; y < H; y += d, d *= 1.3) { rect(c, '#54384c', 0, y, PW, 1); rect(c, '#f0c4a0', 0, y + 1, PW, 1); }
  for (let i = -6; i <= 6; i++) stroke(c, '#54384c', [[80 + i * 17, 178], [80 + i * 46, H]], 1);
  c.restore();
}

// ---------------------------------------------------------------- the people

const EVE = { glowCol: '#ffc074', darkCol: '#2c1444' }, SNOW = { glowCol: '#ffc8a0', darkCol: '#1c1c48' };
const SKIN_M = ['#b87850', '#c88c60', '#a06844'], SKIN_R = ['#e8b496', '#dca084', '#f0c0a0'], SKIN_C = ['#e0ac80', '#eab890', '#d49c74'];

// Crossed cartridge belts.
function belts(c, x, y, h, both = true) {
  for (const d of both ? [1, -1] : [1]) { const a = [x - d * h * 0.11, y - h * 0.62], b = [x + d * h * 0.09, y - h * 0.36]; stroke(c, '#4c2420', [a, b], Math.max(2, h * 0.05)); for (let k = 0.1; k < 1; k += 0.14) rect(c, '#f8c868', a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, 1, 2); }
}

function mexicans(c, v) {
  const s = v % 2;
  // the column marching in from the village
  [[124, 188, 36, 0], [108, 186, 33, 1], [141, 191, 39, 2], [58, 184, 30, 3], [42, 186, 32, 4], [72, 183, 28, 5]].forEach(([x, y, h, i]) => {
    shade(c, x, y, h * 0.2); rifle(c, x - 2, y - h * 0.4 - ((i + s) % 2), h * 0.66, -h * 0.12, false);
    person(c, x, y - ((i + s) % 2), h, { ...EVE, dir: -1, light: 1, coat: ['#f0e4d0', '#c8a080', '#e0d0c0'][i % 3], legs: '#d8c4b0', skin: SKIN_M[i % 3], arm: 'down', ph: s ? 1.2 + i : -1.2 + i });
    topHat(c, 'sombrero', x, y - ((i + s) % 2), h, -1, i % 2 ? '#d8a860' : '#b07c48', '#ffe0a0');
  });
  // close to us: a woman with a rifle, a peasant captain, a boy
  const front = (x, y, h, o, extra) => { thrown(c, x, y, h * 0.14, h * 0.5); person(c, x, y, h, { ...EVE, light: 1, ...o }); extra?.(); };
  front(34, 220, 76, { dir: 1, coat: '#a83c48', gown: true, legs: '#2c5470', sash: '#f0c060', skin: SKIN_M[1], hair: '#1c0c14', hat: 'scarf', hatCol: '#3c6470', arm: 'carry', ph: s, hold: (g, hx, hy) => rifle(g, hx - 2, hy + 14, 58, 6) }, () => belts(c, 34, 220, 76, false));
  front(82, 224, 92, { dir: 1, coat: '#f4ecd8', legs: '#e4d4c0', skin: SKIN_M[0], hair: '#181018', sash: '#c8342c', arm: 'carry', ph: 0, hold: (g, hx, hy) => { rifle(g, hx - 1, hy + 24, 76, 3); oval(g, SKIN_M[0], hx, hy, 3.6, 3.8); } }, () => { belts(c, 82, 224, 92); stroke(c, '#181018', curve([[83, 164], [88, 163], [93, 166]]), 2, 1); topHat(c, 'sombrero', 82, 224, 92, 1, '#d8a458', '#fff0b0'); });
  front(132, 221, 68, { dir: -1, coat: '#e8d8bc', legs: '#c8b49c', skin: SKIN_M[2], hair: '#181018', sash: '#3c7058', arm: s ? 'up' : 'cheer', ph: v * 1.6 }, () => { belts(c, 132, 221, 68, false); topHat(c, 'sombrero', 132, 221, 68, -1, '#c08c4c', '#ffe0a0'); });
}

function russians(c, v) {
  const s = v % 2;
  c.save(); c.translate(PW, 0);
  // the crowd pressing toward the palace, backs to us
  for (let i = 0; i < 22; i++) {
    const x = 4 + i * 7.3 + hash(i, 1) * 5, y = 180 + (i % 3) * 4, h = 27 + (i % 3) * 3, up = (i + v) % 5 === 0;
    person(c, x, y - ((i + s) % 2), h, { ...SNOW, view: i % 3 ? 'back' : 'side', dir: i % 2 ? 1 : -1, light: 1, coat: ['#3c3450', '#5c4450', '#44506c', '#6c5448'][i % 4], legs: '#2c2440', skin: SKIN_R[i % 3], hat: ['cap', 'felt', 'scarf'][i % 3], hatCol: i % 3 === 2 ? '#a83c44' : '#2c2438', arm: up ? 'up' : 'down', ph: v + i });
  }
  const front = (x, y, h, o, extra) => { thrown(c, x, y, h * 0.14, h * 0.45, '#2c245c'); person(c, x, y, h, { ...SNOW, light: 1, ...o }); extra?.(); };
  // a soldier in his long coat and fur cap, a worker, a woman with a red scarf
  front(36, 222, 90, { dir: 1, coat: '#8c7454', gown: true, legs: '#5c4c44', skin: SKIN_R[1], hair: '#5c3420', sash: '#2c1c24', arm: 'carry', ph: 0, hold: (g, hx, hy) => { rifle(g, hx - 1, hy + 22, 72, 3); oval(g, SKIN_R[1], hx, hy, 3.6, 3.8); } }, () => { rect(c, '#c02c38', 30, 169, 6, 6); rect(c, '#ff7860', 33, 169, 2, 2); topHat(c, 'fur', 36, 222, 90, 1, '#3c2c34', '#c89c90'); });
  front(84, 219, 74, { dir: -1, coat: '#a8485c', gown: true, legs: '#3c3458', skin: SKIN_R[2], hair: '#8c5030', hat: 'scarf', hatCol: '#c8303c', sash: '#f0dcc8', arm: s ? 'cheer' : 'up', ph: v * 1.5 });
  front(128, 222, 84, { dir: -1, coat: '#3c4c70', legs: '#34283c', skin: SKIN_R[0], hair: '#2c1818', hat: 'cap', hatCol: '#2c2434', sash: '#a82c34', arm: 'carry', ph: 1, hold: (g, hx, hy) => { rifle(g, hx + 1, hy + 18, 66, -5); oval(g, SKIN_R[0], hx, hy, 3.4, 3.6); } });
  c.restore();
}

function students(c, v) {
  const s = v % 2;
  c.save(); c.translate(PW * 2, 0);
  for (let i = 0; i < 20; i++) {
    const x = 6 + i * 7.8 + hash(i, 2) * 4, y = 184 + (i % 3) * 4, h = 26 + (i % 3) * 3, up = (i + v) % 4 === 0;
    person(c, x, y - ((i + s) % 2), h, { ...EVE, dir: i < 10 ? 1 : -1, light: 1, coat: ['#48587c', '#6c7490', '#2c2c48', '#8c8ca0', '#e8e0d0'][i % 5], legs: '#2c2440', gown: i % 2 === 0, skin: SKIN_C[i % 3], hair: '#140c18', hat: i % 3 === 0 ? 'cap' : 'none', hatCol: '#1c1c34', arm: up ? 'up' : 'down', ph: v + i });
  }
  // white banners with black writing: "democracy", a call of the movement
  for (const [x, y, ph] of [[18, 112, 0], [126, 114, 2]]) {
    const sw = Math.round(Math.sin(v * 1.57 + ph) * 1.6);
    stroke(c, '#3c2030', [[x + 8, y - 6], [x + 8, 182]], 2); rect(c, '#3c2030', x - 4, y - 4, 26, 2);
    poly(c, '#f4ecdc', [[x - 2, y - 2], [x + 19, y - 2], [x + 19 + sw, y + 41], [x - 2 + sw, y + 41]]); poly(c, '#c8b4b0', [[x - 2, y - 2], [x, y - 2], [x + sw, y + 41], [x - 2 + sw, y + 41]]); rect(c, '#fff8e8', x + 18 + sw / 2, y - 1, 1, 40);
    lettering(c, '民', x + 9 + sw * 0.3, y + 9, 17, '#1c101c', 'sans-serif'); lettering(c, '主', x + 9 + sw * 0.7, y + 29, 17, '#1c101c', 'sans-serif');
  }
  const front = (x, y, h, o, extra) => { thrown(c, x, y, h * 0.14, h * 0.5); person(c, x, y, h, { ...EVE, light: 1, hair: '#120a14', ...o }); extra?.(); };
  const leaflet = col => (g, hx, hy) => { poly(g, col, [[hx - 6, hy - 14], [hx + 7, hy - 12], [hx + 5, hy + 1], [hx - 7, hy - 1]]); for (let k = 0; k < 3; k++) rect(g, '#5c4454', hx - 4, hy - 10 + k * 3, 8, 1); oval(g, SKIN_C[0], hx, hy + 1, 3.4, 3.4); };
  front(34, 221, 82, { dir: 1, coat: '#44587c', gown: true, legs: '#34405c', skin: SKIN_C[0], sash: undefined, arm: 'up', ph: v * 1.5, hold: leaflet('#f8f0e0') });
  front(90, 224, 90, { dir: -1, coat: '#2c2c4c', legs: '#24243c', skin: SKIN_C[1], hat: 'cap', hatCol: '#20203c', arm: s ? 'cheer' : 'up', ph: v * 1.5 + 1 }, () => { for (let y = 172; y < 194; y += 6) rect(c, '#f8d888', 89, y, 2, 2); });
  front(124, 220, 74, { dir: -1, coat: '#f0e8dc', gown: true, legs: '#2c2440', skin: SKIN_C[2], sash: '#2c2440', arm: 'carry', ph: 0, hold: leaflet('#f0d8a8') });
  c.restore();
}

// ---------------------------------------------------------------- the shot

export function revolution(A) {
  A.image(A.bake('c23_rev_back', W, H, c => { panel(c, 0, () => mexicoBack(c)); panel(c, 1, () => russiaBack(c)); panel(c, 2, () => chinaBack(c)); }));
  A.live((c, f) => {          // behind the people: cooking smoke, red flags, birds
    panel(c, 0, () => {
      thread(c, f, 141, 154, { h: 62, w: 5, wind: -8, sway: 5, light: [1, 0], seed: 3, alpha: 0.8, cols: ['#6c3c5c', '#a86468', '#f8a878'] });
      for (let i = 0; i < 5; i++) { const x = (f * 1.1 + i * 31) % 190 - 14, y = 78 + i * 5 + Math.sin(f / 5 + i) * 3, up = (f + i) % 4 < 2 ? -2 : 1; stroke(c, '#4c2448', [[x - 4, y + up], [x, y], [x + 4, y + up]], 1); }
    });
    panel(c, 1, () => {
      thread(c, f, PW + 138, 122, { h: 70, w: 6, wind: -20, sway: 5, light: [1, 0], seed: 9, alpha: 0.85, cols: ['#38345c', '#6c5880', '#d89c98'] });
      for (const [x, y, w, k] of [[PW + 8, 132, 26, 0], [PW + 122, 82, 28, 2], [PW + 138, 142, 24, 4]]) { flagPole(c, x, y - 4, 184, 2); clothFlag(c, f, x + 1, y, w, Math.round(w * 0.6), { design: () => '#cc2c34', seed: k, warm: '#ff8c58', cool: '#38104c' }); }
    });
    panel(c, 2, () => {
      for (const [x, y] of [[PW * 2 + 48, 80], [PW * 2 + 112, 80]]) { flagPole(c, x, y - 6, 106, 2); clothFlag(c, f, x + 1, y - 4, 20, 13, { design: (k, q) => q < 0.2 ? '#c83c34' : q < 0.4 ? '#f0b840' : q < 0.6 ? '#3c5c9c' : q < 0.8 ? '#f4ecd8' : '#2c2430', seed: x }); }
    });
  });
  const frames = [0, 1, 2, 3].map(v => A.bake('c23_rev_folk' + v, W, H, c => { panel(c, 0, () => mexicans(c, v)); panel(c, 1, () => russians(c, v)); panel(c, 2, () => students(c, v)); }));
  const folk = A.image(frames[0], 0, 0);
  A.live((c, f) => {          // in front: dust, snow, a torch, leaflets
    panel(c, 0, () => {
      mist(c, f, { y: 217, h: 7, speed: 0.5, seed: 6, gap: 0.5, alpha: 0.4, cols: ['#6c3c48', '#b86c50', '#f8b070'], light: [0.8, -0.5] });
      for (let i = 0; i < 24; i++) rect(c, i % 3 ? '#ffd890' : '#f09850', (i * 37 + f * 1.6) % PW, 130 + (i * 53) % 90 - (f * 0.5 + i * 9) % 30, 1, 1);
    });
    panel(c, 1, () => {
      const x = PW + 108, y = 152;
      stroke(c, '#2c1c30', [[x - 4, 196], [x, y + 4]], 2); glow(c, '#ff9038', x, y - 4, 20, 20, 0.7); fire(c, f, x, y + 5, { w: 9, h: 18, seed: 3, sparks: 4 });
      for (let i = 0; i < 80; i++) { const sx = PW + (i * 41 + Math.sin(f / 8 + i) * 8 - f * 0.9 + 9000) % PW, sy = (i * 29 + f * (1.4 + (i % 3) * 0.6)) % H; rect(c, i % 4 ? '#f4f0ff' : '#ffd8c8', sx, sy, i % 6 ? 1 : 2, i % 6 ? 1 : 2); }
    });
    panel(c, 2, () => {
      for (let i = 0; i < 16; i++) { const k = ((f * 0.9 + i * 11) % 90) / 90, x = PW * 2 + (i * 47) % PW + Math.sin(k * 9 + i) * 9, y = 60 + k * 160, turn = (f + i * 3) % 6 < 3; rect(c, '#8c5c6c', x, y + 1, turn ? 5 : 3, turn ? 3 : 4); rect(c, '#fff4dc', x, y, turn ? 5 : 3, turn ? 3 : 4); }
    });
  });
  A.image(A.bake('c23_rev_frames', W, H, c => {       // gilt frames between the three
    for (const x of [PW, PW * 2]) { rect(c, '#140c1c', x - 4, 0, 8, H); rect(c, '#8c6438', x - 2, 0, 4, H); rect(c, '#f8d488', x - 2, 0, 1, H); rect(c, '#5c3c2c', x + 1, 0, 1, H); for (let y = 12; y < H; y += 24) { poly(c, '#d8a858', [[x, y - 4], [x + 3, y], [x, y + 4], [x - 3, y]]); rect(c, '#fff0b8', x - 1, y - 2, 1, 2); } }
  }));
  return { tick(t) { folk.setTexture(frames[Math.floor(t / 260) % 4]); zoomTo(A, 1 + 0.06 * ease(t / 6000), 240, 150); } };
}

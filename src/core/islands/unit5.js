import { grid, homeGate, topic, lamp, banner, O } from '../islandkit.js';
import { terrain, earth, paving, road, water, ell, shape, box, leaves, palm } from './unit3.js';

// Unit 5: Revolutions. The forests and kingdoms of Atlantic Africa in the
// west, the snows of Russia in the north, and the gardens and guns of the
// gunpowder empires in the east.

// El Mina: a white stone fort on the shore. 82 x 60.
function elmina(k) {
  const P = k.P;
  k.shadow(5, 57, 74, 4, 0.45);
  const wall = (x, y, w, h) => {
    box(P, x, y, w, h, '#d4cec0', '#f0ebde', '#98917f', Math.round(w * 0.22));
    for (let i = x; i + 5 <= x + w; i += 9) { P(O, i - 1, y - 6, 7, 6); P('#d4cec0', i, y - 5, 5, 5); P('#f0ebde', i, y - 5, 5, 1); }
    for (let j = 0; j < 18; j++) P('rgba(80,70,50,0.25)', x + (j * 17) % (w - 3), y + 3 + (j * 11) % (h - 6), 3, 1);
  };
  wall(22, 28, 38, 29);
  wall(4, 18, 20, 39); wall(58, 18, 20, 39);
  box(P, 30, 12, 20, 17, '#d4cec0', '#f0ebde', '#98917f', 5);
  shape(P, [[28, 12], [40, 2], [52, 12]], '#9a4a32');
  for (const [x, y] of [[11, 26], [66, 26], [37, 17]]) { P(O, x, y, 6, 9); P('#3a3040', x + 1, y + 1, 4, 7); }
  P(O, 33, 40, 16, 17); ell(P, 41, 41, 7, 5, O); P('#2a1c18', 35, 40, 12, 17);
  for (let x = 36; x < 47; x += 3) P('#5a5462', x, 40, 1, 17);
  for (const x of [8, 62]) { P(O, x, 44, 11, 6); P('#4a4652', x + 1, 45, 9, 4); P('#8a8698', x + 1, 45, 7, 1); }
}
// A quiet memorial: a standing stone, candles and white flowers. 30 x 34.
function memorial(k) {
  const P = k.P;
  k.shadow(4, 31, 23, 3);
  box(P, 2, 27, 26, 5, '#8a8478', '#b5ad9e', '#5a5448', 7);
  shape(P, [[7, 27], [7, 8], [10, 3], [15, 1], [20, 3], [23, 8], [23, 27]], '#aaa498');
  shape(P, [[17, 2], [20, 3], [23, 8], [23, 27], [18, 27]], '#7a7468', null);
  for (let y = 9; y < 22; y += 4) P('#5a5448', 11, y, 8, 1);
  for (const x of [4, 24]) { P(O, x - 1, 22, 4, 6); P('#f4ead0', x, 23, 2, 4); P('#ffd27a', x, 20, 2, 3); k.L(x + 1, 21, 22, [255, 200, 130], 0.9); }
  for (const [x, y] of [[9, 25], [13, 26], [18, 25], [15, 24]]) { P('#ffffff', x, y, 2, 2); P('#4a8a3a', x + 1, y + 2, 1, 1); }
}
// The Golden Stool under a royal umbrella. 46 x 54.
function goldenStool(k) {
  const P = k.P;
  k.shadow(6, 51, 34, 3, 0.35);
  box(P, 5, 44, 36, 8, '#a8503a', '#d0704a', '#7a3424', 9); P('#e8b84a', 5, 46, 36, 1);
  P(O, 21, 10, 4, 28); P('#8a5a36', 22, 11, 2, 27);
  shape(P, [[2, 16], [8, 7], [23, 2], [38, 7], [44, 16]], '#c8262c');
  shape(P, [[23, 2], [38, 7], [44, 16], [30, 16]], '#8f1a22', null);
  for (let x = 4; x < 42; x += 6) { P('#f4d03f', x, 16, 4, 3); P('#2f8a4a', x + 4, 16, 2, 3); }
  P('#e8b84a', 21, 0, 4, 3);
  // the stool: curved seat, carved support, broad foot
  box(P, 14, 41, 18, 3, '#e8b84a', '#fff3b8', '#a87a20', 4);
  box(P, 19, 34, 8, 7, '#d8a830', '#ffe890', '#98701c', 3);
  P(O, 11, 29, 6, 5); P(O, 29, 29, 6, 5); box(P, 13, 31, 20, 3, '#e8b84a', '#fff3b8', '#a87a20', 5);
  P('#fff3b8', 12, 30, 3, 2); P('#e8b84a', 31, 30, 3, 2);
  k.L(23, 36, 30, [255, 210, 110], 0.9);
}
// A Benin pillar hung with bronze plaques and a bronze head. 30 x 56.
function benin(k) {
  const P = k.P;
  k.shadow(5, 53, 22, 3);
  box(P, 5, 14, 20, 40, '#8a4a32', '#b06a48', '#5e2f20', 5);
  for (const y of [18, 31, 43]) {
    box(P, 8, y, 14, 10, '#b88a3a', '#e8c46a', '#80601e', 4);
    P('#5e4414', 12, y + 2, 5, 3); P('#e8c46a', 13, y + 2, 2, 2); P('#5e4414', 11, y + 6, 7, 3); P('#e8c46a', 9, y + 1, 1, 1); P('#e8c46a', 20, y + 8, 1, 1);
  }
  box(P, 9, 3, 12, 11, '#c49440', '#f0cc70', '#8a6820', 4);
  P('#3a2a10', 11, 7, 2, 2); P('#3a2a10', 16, 7, 2, 2); P('#8a6820', 14, 8, 1, 3); P('#3a2a10', 12, 12, 6, 1);
  for (let x = 9; x < 21; x += 2) P('#f0cc70', x, 1 + (x % 4 ? 1 : 0), 1, 3);
  P(O, 14, 0, 3, 3);
}
// Kente cloth on a narrow loom. 40 x 34.
function loom(k) {
  const P = k.P;
  k.shadow(3, 31, 34, 3);
  box(P, 3, 3, 3, 28, '#8a5a36', '#b07a48', '#5e3c24', 1); box(P, 34, 3, 3, 28, '#8a5a36', '#b07a48', '#5e3c24', 1);
  box(P, 2, 2, 36, 3, '#a8743f', '#d09a5a', '#6a4426', 0);
  P(O, 8, 6, 24, 24);
  const bands = ['#f4d03f', '#2f8a4a', '#c8262c', '#1b1226', '#f4d03f', '#3f86d0', '#e8802e'];
  for (let y = 0; y < 22; y += 3) for (let x = 0; x < 22; x += 6) {
    const c = bands[(y / 3 + x / 6 * 2) % bands.length];
    P(c, 9 + x, 7 + y, 5, 3); P(bands[(y / 3 + x / 6 + 3) % bands.length], 9 + x + ((y / 3) % 2) * 2, 8 + y, 2, 1);
  }
}
function hut(k, roof = '#b8923e') {   // 36 x 34
  const P = k.P;
  k.shadow(5, 30, 28, 3, 0.35);
  box(P, 8, 17, 21, 14, '#a8603c', '#cc8458', '#74402a', 6);
  P(O, 14, 20, 8, 11); P('#2a1a14', 15, 21, 6, 10);
  shape(P, [[2, 19], [18, 2], [34, 19]], roof);
  shape(P, [[18, 3], [33, 19], [21, 19]], '#80642a', null);
  for (let x = 6; x < 32; x += 3) { P('#dcbc64', x, 17 - (x % 2), 1, 3); P('#dcbc64', Math.round(18 - (18 - x) * 0.45), 9, 1, 5); }
}
// The palisade and gate of Palmares, free people behind it. 90 x 46.
function palisade(k) {
  const P = k.P;
  k.shadow(4, 43, 82, 3, 0.4);
  for (let x = 3; x < 86; x += 6) {
    if (x > 34 && x < 54) continue;
    const t = 22 + ((x * 7) % 5);
    shape(P, [[x, 43], [x, t], [x + 2, t - 4], [x + 5, t], [x + 5, 43]], '#8a5a36');
    P('#b07a48', x + 1, t, 1, 43 - t);
  }
  P('#d8c48a', 3, 32, 32, 2); P('#d8c48a', 56, 32, 30, 2);
  box(P, 33, 6, 4, 37, '#6a4426', '#8a5a36', '#4a2e18', 1); box(P, 54, 6, 4, 37, '#6a4426', '#8a5a36', '#4a2e18', 1);
  box(P, 30, 8, 31, 5, '#8a5a36', '#b07a48', '#5e3c24', 8);
  shape(P, [[30, 8], [45, 0], [61, 8]], '#b8923e');
  for (const x of [35, 56]) { P('#e8552e', x - 1, 1, 3, 5); P('#ffd27a', x, 0, 1, 3); k.L(x, 3, 30, [255, 170, 90], 0.9); }
}
// A many domed Russian church. 104 x 100.
function church(k) {
  const P = k.P;
  k.shadow(8, 97, 90, 4, 0.45);
  const onion = (cx, base, r, cols) => {
    const h = Math.round(r * 2.1);
    for (let y = 0; y <= h; y++) {
      const t = y / h, w = Math.max(1, Math.round(t < 0.4 ? r * (0.72 + 0.28 * Math.sin(t / 0.4 * Math.PI / 2)) + 1 : r * Math.cos((t - 0.4) / 0.6 * Math.PI / 2) ** 0.8));
      P(O, cx - w - 1, base - y, w * 2 + 3, 1);
      for (let x = -w; x <= w; x++) { const s = ((Math.floor((x / (w + 0.5) + 1) * 3 + y / 5)) % 2 + 2) % 2; P(x > w * 0.45 ? cols[2] : s ? cols[1] : cols[0], cx + x, base - y); }
      P('rgba(255,255,255,0.45)', cx - w + 1, base - y, 1, 1);
    }
    P('#e8b84a', cx, base - h - 6, 2, 6); P('#e8b84a', cx - 2, base - h - 5, 6, 1);
  };
  const tower = (cx, top, w, cols, r) => {
    box(P, cx - (w >> 1), top, w, 98 - top, '#b8483a', '#dc6c54', '#802c26', Math.round(w * 0.28));
    P('#f4ead0', cx - (w >> 1), top + 3, w, 2); P('#f4ead0', cx - (w >> 1), top + 16, w, 1);
    P(O, cx - 3, top + 7, 6, 9); P('#ffcf6a', cx - 2, top + 8, 4, 8);
    onion(cx, top - 1, r, cols);
  };
  tower(20, 56, 22, ['#2f8a5a', '#f4d03f', '#1f5a3c'], 12);
  tower(84, 56, 22, ['#2a5ac0', '#f4ead0', '#1c3c80'], 12);
  tower(52, 40, 28, ['#e8b84a', '#f4d878', '#a87a20'], 13);
  box(P, 14, 72, 76, 26, '#c4543e', '#e8785a', '#8c3428', 16);
  for (let x = 16; x < 88; x += 12) { shape(P, [[x, 73], [x + 5, 65], [x + 10, 73]], '#f4ead0'); P('#c4543e', x + 3, 70, 4, 3); }
  tower(34, 66, 12, ['#c8262c', '#f4ead0', '#8a1a22'], 6);
  tower(70, 66, 12, ['#7a3ab0', '#f4d03f', '#542678'], 6);
  P(O, 43, 80, 18, 18); ell(P, 52, 81, 8, 6, O); P('#4a3226', 45, 81, 14, 17); P('#ffd27a', 48, 90, 8, 8);
  // snow on the ledges
  P('#ffffff', 14, 72, 30, 2); P('#e0ecfa', 62, 72, 28, 2); P('#ffffff', 9, 55, 22, 2); P('#e0ecfa', 73, 55, 22, 2);
  k.L(52, 88, 40, [255, 200, 120], 0.8); k.L(52, 30, 34, [255, 220, 150], 0.5);
}
function pine(k) {   // 26 x 42, heavy with snow
  const P = k.P;
  k.shadow(7, 38, 14, 3);
  box(P, 11, 30, 4, 9, '#5a3a2a', '#7a5440', '#3e261a', 1);
  [[32, 12, 14], [24, 10, 13], [16, 8, 12]].forEach(([base, half, h]) => {
    shape(P, [[13 - half, base], [13, base - h], [13 + half, base]], '#2a5a4a');
    shape(P, [[13, base - h], [13 + half, base], [15, base]], '#1c4036', null);
    shape(P, [[13 - Math.round(half / 2), base - (h >> 1)], [13, base - h], [13 + Math.round(half / 2), base - (h >> 1)], [13, base - (h >> 1) - 2]], '#eef6ff', null);
    P('#eef6ff', 14 - half, base - 2, 4, 1); P('#c8dcf0', 9 + half, base - 2, 3, 1);
  });
}
// A log cabin under snow. 48 x 40.
function cabin(k) {
  const P = k.P;
  k.shadow(5, 36, 40, 3, 0.4);
  P(O, 6, 19, 36, 19);
  for (let y = 20; y < 37; y += 4) { P('#8a5a36', 7, y, 34, 3); P('#b07a48', 7, y, 26, 1); P('#5e3c24', 33, y, 8, 3); ell(P, 7, y + 1, 1, 1, '#d0a070'); ell(P, 40, y + 1, 1, 1, '#d0a070'); }
  P(O, 13, 25, 9, 13); P('#4a2e1c', 14, 26, 7, 12); P('#e8b84a', 19, 31, 1, 2);
  P(O, 27, 25, 10, 9); P('#ffcf6a', 28, 26, 8, 7); P('#8a5a36', 31, 26, 1, 7); P('#8a5a36', 28, 29, 8, 1);
  box(P, 33, 3, 6, 10, '#8a8478', '#b5ad9e', '#5a5448', 2);
  shape(P, [[1, 22], [24, 4], [47, 22]], '#eef6ff');
  shape(P, [[24, 4], [47, 22], [32, 22]], '#c4d8f0', null);
  P('#5e3c24', 3, 22, 42, 2); for (let x = 5; x < 44; x += 6) { P('#eef6ff', x, 23, 2, 3); P('#eef6ff', x, 26, 1, 1); }
  k.L(32, 30, 30, [255, 200, 110], 0.9);
}
// A Cossack camp: a horse tied by a fire. 48 x 36.
function camp(k) {
  const P = k.P;
  k.shadow(4, 32, 40, 3);
  for (const x of [9, 13, 23, 27]) { P(O, x - 1, 22, 4, 12); P('#4a2e20', x, 22, 2, 11); }
  box(P, 7, 15, 23, 9, '#7a4a30', '#a86e48', '#52301e', 6);
  shape(P, [[27, 17], [30, 4], [36, 3], [41, 10], [38, 13], [34, 10], [32, 22]], '#7a4a30');
  P('#2a1c18', 28, 5, 3, 12); P('#2a1c18', 4, 17, 3, 11); P('#ffffff', 35, 6, 1, 1); P(O, 31, 1, 2, 3);
  P(O, 13, 13, 11, 5); P('#2a4f9a', 14, 14, 9, 3); P('#e8b84a', 14, 16, 9, 1);
  P('#e8552e', 40, 26, 6, 6); P('#ffb14a', 41, 23, 3, 8); P('#fff3b8', 42, 28, 1, 3); P('#4a3226', 38, 32, 10, 2);
  k.L(43, 27, 32, [255, 160, 80], 1);
}
// The Taj Mahal in white marble. 116 x 92.
function taj(k) {
  const P = k.P, white = '#efeaf4', lit = '#ffffff', dark = '#b4acc8';
  k.shadow(6, 88, 104, 4, 0.4);
  box(P, 4, 74, 108, 15, white, lit, dark, 24);
  for (let x = 8; x < 108; x += 10) { P(O, x, 78, 6, 9); P('#8a80a8', x + 1, 79, 4, 8); }
  const dome = (cx, base, r, h) => {
    for (let y = 0; y <= h; y++) {
      const t = y / h, w = Math.max(1, Math.round(t < 0.35 ? r * (0.86 + 0.14 * Math.sin(t / 0.35 * Math.PI / 2)) : r * Math.cos((t - 0.35) / 0.65 * Math.PI / 2) ** 0.75));
      P(O, cx - w - 1, base - y, w * 2 + 3, 1); P(white, cx - w, base - y, w * 2 + 1, 1); P(lit, cx - w + 1, base - y, Math.max(1, w >> 1), 1); P(dark, cx + (w >> 1), base - y, w - (w >> 1) + 1, 1);
    }
    P('#e8b84a', cx, base - h - 7, 2, 7); P('#fff3b8', cx - 1, base - h - 5, 4, 2);
  };
  for (const x of [8, 108]) {
    box(P, x - 3, 28, 6, 46, white, lit, dark, 2);
    for (const y of [42, 58]) { P(O, x - 5, y, 11, 3); P(lit, x - 4, y + 1, 9, 1); }
    dome(x, 27, 4, 9);
  }
  box(P, 28, 42, 60, 32, white, lit, dark, 14);
  for (const x of [34, 76]) { box(P, x, 38, 8, 4, white, lit, dark, 2); dome(x + 4, 37, 5, 9); }
  box(P, 43, 37, 30, 37, white, lit, dark, 6);
  dome(58, 36, 17, 29);
  const arch = (x, y, w, h) => { shape(P, [[x, y + h], [x, y + 5], [x + (w >> 1), y], [x + w, y + 5], [x + w, y + h]], '#6a608c', '#c79a2e'); };
  arch(50, 45, 16, 29);
  for (const x of [31, 76]) { arch(x, 46, 9, 11); arch(x, 61, 9, 11); }
  P('#ffd27a', 54, 62, 8, 12); P('#fff3b8', 56, 66, 4, 8);
  k.L(58, 68, 34, [255, 200, 130], 0.7); k.L(58, 30, 46, [190, 200, 255], 0.5);
}
function cannon(k) {   // 38 x 26: a great bronze gun and its shot
  const P = k.P;
  k.shadow(4, 22, 30, 3);
  shape(P, [[2, 5], [28, 9], [28, 17], [2, 15]], '#a8803a');
  P('#e8c46a', 3, 7, 24, 2); P('#6a4a1c', 2, 5, 3, 10); P('#6a4a1c', 12, 8, 3, 9);
  ell(P, 24, 18, 6, 6, O); ell(P, 24, 18, 5, 5, '#8a5a36'); P('#5e3c24', 19, 18, 11, 1); P('#5e3c24', 24, 13, 1, 11); P('#e8b84a', 23, 17, 3, 3);
  for (const [x, y] of [[33, 20], [30, 22], [36, 22]]) { ell(P, x, y, 2, 2, O); ell(P, x, y, 1, 1, '#6a6a76'); }
}
// A rack of knotted carpets. 48 x 38.
function carpets(k) {
  const P = k.P;
  k.shadow(3, 35, 42, 3);
  box(P, 2, 3, 3, 32, '#8a5a36', '#b07a48', '#5e3c24', 1); box(P, 43, 3, 3, 32, '#8a5a36', '#b07a48', '#5e3c24', 1);
  box(P, 1, 2, 46, 3, '#a8743f', '#d09a5a', '#6a4426', 0);
  [[7, '#a8262e', '#e8b84a', '#2a4f7a', 27], [20, '#1f6f8a', '#f4ead0', '#c8262c', 23], [33, '#7a2f6a', '#f4d03f', '#2fa66a', 29]].forEach(([x, a, b, c, h]) => {
    P(O, x - 1, 4, 12, h); P(a, x, 5, 10, h - 2); P(b, x + 1, 6, 8, h - 4); P(a, x + 2, 8, 6, h - 8);
    for (let y = 10; y < h - 2; y += 7) { shape(P, [[x + 5, y - 2], [x + 8, y + 1], [x + 5, y + 4], [x + 2, y + 1]], b, null); P(c, x + 4, y, 2, 2); }
    for (let i = x; i < x + 10; i += 2) P('#f4ead0', i, 4 + h - 1, 1, 2);
  });
}
// An Ottoman mosque: dome, half domes and two thin minarets. 72 x 60.
function mosque(k) {
  const P = k.P, stone = '#d8d0c4', lit = '#f4eee2', dark = '#9c9488';
  k.shadow(5, 57, 62, 3, 0.4);
  const cap = (cx, base, r) => { for (let y = 0; y <= r; y++) { const w = Math.round(Math.sqrt(r * r - y * y)) || 1; P(O, cx - w - 1, base - y, w * 2 + 3, 1); P('#5a7ab0', cx - w, base - y, w * 2 + 1, 1); P('#8aaad8', cx - w + 1, base - y, Math.max(1, w >> 1), 1); P('#3a5080', cx + (w >> 1), base - y, w - (w >> 1) + 1, 1); } P('#e8b84a', cx, base - r - 4, 2, 4); };
  for (const x of [5, 65]) { box(P, x, 14, 4, 44, stone, lit, dark, 1); P(O, x - 2, 26, 8, 3); P(lit, x - 1, 27, 6, 1); shape(P, [[x - 1, 14], [x + 2, 2], [x + 5, 14]], '#5a7ab0'); }
  box(P, 13, 36, 46, 22, stone, lit, dark, 11);
  cap(21, 35, 8); cap(51, 35, 8);
  box(P, 24, 28, 24, 9, stone, lit, dark, 6);
  cap(36, 27, 14);
  for (let x = 27; x < 46; x += 5) { P(O, x, 30, 3, 5); P('#ffcf6a', x + 1, 31, 1, 4); }
  P(O, 30, 43, 13, 15); P('#4a3226', 31, 45, 11, 13); P('#ffd27a', 33, 51, 7, 7);
  for (const x of [17, 49]) { P(O, x, 42, 6, 9); P('#ffcf6a', x + 1, 44, 4, 6); }
  k.L(36, 50, 30, [255, 200, 120], 0.7);
}
function cypress(k) {   // 16 x 42
  const P = k.P;
  k.shadow(3, 39, 11, 2);
  P('#4a3226', 7, 34, 3, 6);
  shape(P, [[8, 1], [12, 12], [13, 24], [11, 35], [5, 35], [3, 24], [4, 12]], '#24552f');
  P('#3f7a46', 5, 12, 3, 20); P('#56985a', 6, 8, 2, 8); P('#173d20', 11, 16, 2, 17);
}
function jungle(k) {   // 40 x 48
  const P = k.P;
  k.shadow(12, 44, 20, 3);
  box(P, 17, 24, 6, 21, '#6a4a34', '#8a6444', '#4a3022', 2);
  const c = ['#1f5a34', '#2f7a42', '#5aa850'];
  leaves(P, 11, 24, 9, 8, c, 41); leaves(P, 29, 23, 9, 8, c, 42); leaves(P, 20, 13, 14, 11, c, 43);
}
function brazier(k) {   // 14 x 24
  const P = k.P;
  k.shadow(2, 21, 11, 2);
  P(O, 5, 12, 4, 11); P('#4a4652', 6, 13, 2, 9);
  shape(P, [[2, 10], [12, 10], [10, 15], [4, 15]], '#8a6a3a'); P('#e8c66a', 3, 10, 9, 1);
  P('#e8552e', 3, 6, 8, 4); P('#ffb14a', 5, 3, 4, 7); P('#fff3b8', 6, 6, 2, 3);
  k.L(7, 7, 44, [255, 160, 80], 1);
}
function signpost(k) {
  const P = k.P;
  k.shadow(3, 17, 10, 2);
  box(P, 6, 8, 2, 11, '#6b4630', '#8a5a36', '#4a3226', 0);
  box(P, 2, 2, 11, 7, '#c9a878', '#e8cc9a', '#96784e', 3);
  P('#5a3a22', 4, 4, 7, 1); P('#5a3a22', 4, 6, 5, 1);
}

export default function unit5() {
  const g = grid(34, 30), put = g.put;
  g.area(5, 11, 8, 8, ':'); g.area(7, 19, 9, 5, ':');                 // red earth of the kingdoms
  g.area(9, 0, 16, 9, 'd'); g.area(11, 9, 12, 3, 'd'); g.area(14, 12, 6, 1, 'd');   // the snows
  g.area(24, 7, 10, 18, 's'); g.area(22, 14, 2, 8, 's');              // sandstone of the empires
  g.area(22, 13, 9, 2, 'm');                                          // the Taj's marble terrace
  g.area(31, 14, 3, 6, 'g'); g.area(22, 22, 5, 3, 'g');               // gardens
  g.area(0, 11, 4, 14, '~'); g.area(4, 14, 1, 7, '~');                // the Atlantic
  g.path([[272, 340], [272, 300], [218, 292], [160, 296], [132, 266]]);
  g.path([[272, 300], [268, 250], [274, 210], [272, 170]]);
  g.path([[272, 300], [330, 308], [396, 298], [414, 272]]);
  g.path([[268, 250], [208, 232]]);
  const map = g.done();

  const styles = {
    '.': earth({ base: ['#3c6e42', '#44784a', '#4e8452'], tuft: ['#244e30', '#86b450'], dots: ['#f4d03f', '#e8802e'], dense: 0.12, seed: 33, rim: ['#d4bc84', '#86704a'] }),
    ':': earth({ base: ['#9c4a34', '#a8543a', '#b45e40'], tuft: ['#6a2c20', '#d88058'], dots: ['#e8b84a', '#6a2c20'], dense: 0.04, seed: 35, rim: ['#d49a68', '#6a3424'] }),
    'd': earth({ base: ['#cfdcf0', '#dbe6f6', '#e8f0fc'], tuft: ['#9cb0d0', '#ffffff'], dots: ['#ffffff', '#a8bcdc'], dense: 0.05, seed: 37, rim: ['#8a9ac0', '#5a6a94'] }),
    's': paving({ stones: ['#b0604a', '#a45440', '#ba6c52'], joint: '#743424', lit: '#d0866a', w: 12, h: 8, seed: 14 }),
    'm': paving({ stones: ['#dcd6e6', '#e6e0ee', '#d2ccde'], joint: '#a49cb8', lit: '#f8f4ff', w: 10, h: 8, seed: 15 }),
    'g': earth({ base: ['#2f7a4a', '#378452', '#418e5a'], tuft: ['#1f5a34', '#7ab85a'], dots: ['#e8455a', '#f08fb0', '#ffffff'], dense: 0.1, seed: 39 }),
    ',': road({ base: ['#c8a072', '#d0a97a', '#d8b284'], lip: ['#6e4a32', '#8e6644'], pebble: '#86643e', light: '#ecd0a0' }),
    '~': water({ deep: '#1c4a6e', mid: '#215880', glint: '#5498bc', foam: '#c8e4ee', bank: '#102c46' })
  };
  // the path is trodden snow where it runs through the north
  const snowRoad = road({ base: ['#a8b4cc', '#b2bed6', '#bcc8de'], lip: ['#6e7a9a', '#8a96b4'], pebble: '#828eaa', light: '#e4ecfa' });
  const earthRoad = styles[','];
  styles[','] = (x, y, near) => (y < 196 && x > 150 && x < 390 ? snowRoad : earthRoad)(x, y, near);
  let frame = 0;

  return {
    name: 'Revolutions', unit: 5, tex: 'u5', map,
    shelves: [{ cx: 272, cy: 232, rx: 250, ry: 150 }, { cx: 272, cy: 140, rx: 134, ry: 114 }, { cx: 398, cy: 270, rx: 132, ry: 116 }, { cx: 150, cy: 270, rx: 128, ry: 112 }],
    light: { ambient: [0.74, 0.62, 0.74] },
    weather: 'embers',
    smoke: [[208, 120], [360, 158], [468, 236]],
    ground(k) {
      terrain(k, map, styles, frame++ & 1);
      const P = k.P;
      // carpets spread out before the rack
      for (const [x, y, a, b] of [[432, 316, '#a8262e', '#e8b84a'], [464, 326, '#1f6f8a', '#f4ead0']]) {
        P('rgba(24,12,48,0.3)', x + 2, y + 2, 26, 16); P(O, x - 1, y - 1, 28, 18); P(a, x, y, 26, 16); P(b, x + 2, y + 2, 22, 12); P(a, x + 4, y + 4, 18, 8);
        shape(P, [[x + 13, y + 3], [x + 21, y + 8], [x + 13, y + 13], [x + 5, y + 8]], b, null); P('#2a4f7a', x + 11, y + 6, 5, 4);
        for (let j = y + 1; j < y + 16; j += 3) { P('#f4ead0', x - 3, j, 2, 1); P('#f4ead0', x + 27, j, 2, 1); }
      }
      // footprints in the snow
      for (let i = 0; i < 9; i++) P('#a8b8d8', 300 + i * 6, 178 - i * 2 + (i % 2) * 4, 2, 3);
    },
    portals: {
      home: homeGate(272, 340),
      c13: topic(132, 260, '#2fa66a', 'ch13-atlantic-africa'),
      c14: topic(272, 166, '#5aa8e8', 'ch14-rise-of-russia'),
      c15: topic(414, 268, '#d8782c', 'ch15-gunpowder-empires')
    },
    props: [
      ['church', 106, 102, 272, 118, church, [228, 90, 88, 28]],
      ['cabin', 50, 42, 192, 154, cabin, [170, 136, 44, 18]],
      ['camp', 50, 38, 342, 170, camp, [320, 158, 46, 12]],
      ['pine1', 28, 44, 170, 112, pine, [165, 104, 10, 8]],
      ['pine2', 28, 44, 146, 140, pine, [141, 132, 10, 8]],
      ['pine3', 28, 44, 344, 100, pine, [339, 92, 10, 8]],
      ['pine4', 28, 44, 372, 124, pine, [367, 116, 10, 8]],
      ['pine5', 28, 44, 214, 182, pine, [209, 174, 10, 8]],
      ['elmina', 84, 62, 104, 214, elmina, [66, 186, 76, 28]],
      ['benin', 32, 58, 170, 236, benin, [161, 224, 18, 12]],
      ['stool', 48, 56, 198, 262, goldenStool, [180, 250, 36, 12]],
      ['loom', 42, 36, 192, 344, loom, [174, 334, 36, 10]],
      ['palisade', 92, 48, 122, 346, palisade, null],
      ['hutA', 38, 36, 96, 322, k => hut(k), [82, 307, 28, 15]],
      ['hutB', 38, 36, 150, 320, k => hut(k, '#a8823a'), [136, 305, 28, 15]],
      ['memorial', 32, 36, 98, 262, memorial, [85, 252, 26, 10]],
      ['jungle1', 42, 50, 56, 196, jungle, [49, 186, 14, 8]],
      ['jungle2', 42, 50, 214, 210, jungle, [207, 200, 14, 8]],
      ['palm1', 42, 54, 206, 372, k => palm(k, -3), [202, 364, 9, 7]],
      ['taj', 118, 94, 428, 214, taj, [374, 182, 108, 32]],
      ['cypress1', 18, 44, 350, 236, cypress, [346, 228, 9, 7]],
      ['cypress2', 18, 44, 508, 300, cypress, [504, 292, 9, 7]],
      ['mosque', 74, 62, 488, 262, mosque, [456, 236, 64, 26]],
      ['cannon1', 40, 28, 346, 270, cannon, [330, 256, 32, 14]],
      ['cannon2', 40, 28, 368, 342, cannon, [352, 328, 32, 14]],
      ['carpets', 50, 40, 468, 306, carpets, [446, 296, 44, 10]],
      ['brazier1', 14, 25, 388, 232, brazier, [383, 226, 10, 6]],
      ['brazier2', 14, 25, 442, 232, brazier, [437, 226, 10, 6]],
      lamp('lamp1', 220, 340), lamp('lamp2', 326, 342), lamp('lamp3', 240, 250), lamp('lamp4', 304, 204), lamp('lamp5', 170, 278),
      banner('banner1', 232, 156, '#c8262c', '#e8b84a'), banner('banner2', 316, 156, '#c8262c', '#e8b84a'), banner('banner3', 368, 294, '#2f7a5a', '#f4ead0'),
      ['sign', 16, 20, 326, 368, signpost, [322, 362, 8, 6]],
      ['stone', 16, 20, 108, 282, signpost, [104, 276, 8, 6]]
    ],
    signs: [
      { x: 326, y: 368, name: 'Signpost', lines: ['UNIT 5: REVOLUTIONS', 'Atlantic Africa in the west, Russia in the snow, the gunpowder empires in the east. Chapters 13, 14 and 15.', 'The purple circle takes you back to Rift Island.'] },
      { x: 108, y: 282, name: 'Memorial stone', lines: ['REMEMBER THEM', 'The Middle Passage was the slave voyage from Africa to the Americas.', 'Many resisted. In Brazil, people who escaped slavery built the kingdom of Palmares.'] },
      { x: 236, y: 124, name: 'Russian Church', plaque: true, lines: ['The tsars brought in Italian architects, who blended Renaissance style with Russian tradition.', 'Onion domes became typical of Russian churches.'] },
      { x: 104, y: 224, name: 'El Mina Fort', plaque: true, lines: ['The Portuguese built a fort at El Mina on the Gold Coast in 1481.', 'It was their key trading post, first for gold and later for enslaved people too.'] },
      { x: 168, y: 248, name: 'Benin Bronzes', plaque: true, lines: ['The kingdom of Benin was famous for casting bronze.', 'Its artists even showed Portuguese soldiers and traders in their work.'] },
      { x: 200, y: 272, name: 'The Golden Stool', plaque: true, lines: ['Under Osei Tutu the golden stool became the symbol of the Asante union.', 'It joined many Akan clans under one ruler, the Asantehene.'] },
      { x: 124, y: 360, name: 'Palmares', plaque: true, lines: ['In Brazil, people who escaped slavery built the kingdom of Palmares.', 'It held off Portuguese and Dutch attacks for about a century.'] },
      { x: 428, y: 228, name: 'Taj Mahal', plaque: true, lines: ['Shah Jahan built this white marble tomb for his wife Mumtaz Mahal.', 'It is the most famous building of Mughal India.'] },
      { x: 448, y: 260, name: 'Ottoman Mosque', plaque: true, lines: ['A great dome and thin minarets mark Ottoman style.', 'The architect Sinan built the Suleymaniye mosque for Suleyman the Magnificent.'] },
      { x: 468, y: 320, name: 'Persian Carpets', plaque: true, lines: ['Shah Abbas of the Safavids set up workshops for silk cloth and fine carpets.', 'Persian carpets were wanted in lands far from Persia.'] }
    ],
    lights: [{ x: 104, y: 196, r: 40, col: [255, 200, 130], a: 0.5 }, { x: 272, y: 100, r: 70, col: [190, 215, 255], a: 0.5 }],
    glows: [[414, 176, 0xd8d0ff, 1.2, 0.2], [184, 240, 0xffd75e, 0.7, 0.25]],
    people: [
      { name: 'Kente weaver', sprite: 'weaver', x: 224, y: 272, flip: true, talks: [
        ['The colors and patterns of kente cloth carry meanings.'],
        ['Osei Tutu united the Asante clans. The golden stool is the symbol of that union.'],
        ['The Asantehene is the Asante ruler, supreme in both civil and religious life.']
      ] },
      { name: 'Bronze caster', sprite: 'mu_mason', x: 168, y: 368, talks: [
        ['Benin is famous for bronze casting. The art has roots in Ife.'],
        ['Nzinga Mvemba, also called Alfonso I, was a Christian king of Kongo.'],
        ['Palmares was a kingdom of people who had escaped slavery. It had five main villages.']
      ] },
      { name: 'Cossack rider', sprite: 'mongol', x: 316, y: 196, wander: 1, talks: [
        ['Cossacks are peasant adventurers. We farm, and we fight on horseback.'],
        ['Ivan III took the title of tsar. It means caesar.'],
        ['Peter the Great built St. Petersburg as his window on the West.']
      ] },
      { name: 'Cannon master', sprite: 'gunner', x: 398, y: 344, flip: true, talks: [
        ['Ottoman, Safavid and Mughal states were built on cannon and muskets.'],
        ['At Panipat in 1526 the cannon of Babur routed the Lodi army.'],
        ['Shah Jahan built the Taj Mahal as a white marble tomb for Mumtaz Mahal.']
      ] }
    ]
  };
}

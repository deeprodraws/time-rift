import { grid, homeGate, topic, lamp, banner, O } from '../islandkit.js';
import { terrain, earth, paving, road, water, planks, ell, shape, box, leaves, palm } from './unit3.js';

// Unit 4: Transoceanic Interconnections. Two shores and the sea between them:
// the mines and cane of the Americas in the west, the steeples and workshops
// of Europe in the east, a plank bridge and a wharf to the south.

// A Portuguese caravel: two lateen sails with red crosses. 84 x 86.
function caravel(k) {
  const P = k.P;
  k.shadow(10, 80, 66, 3, 0.25);
  const mast = (x, top) => { P(O, x, top, 4, 66 - top); P('#8a5a36', x + 1, top + 1, 2, 64 - top); };
  mast(30, 4); mast(58, 18);
  const lateen = (pts, yard) => {
    shape(P, pts, '#f4ead0');
    shape(P, [pts[1], pts[2], [Math.round((pts[0][0] + pts[2][0]) / 2) + 6, Math.round((pts[0][1] + pts[2][1]) / 2)]], '#d4c49a', null);
    for (let i = 0; i <= 24; i++) { const x = Math.round(yard[0] + (yard[2] - yard[0]) * i / 24), y = Math.round(yard[1] + (yard[3] - yard[1]) * i / 24); P(O, x - 1, y - 1, 4, 4); P('#a8743f', x, y, 2, 2); }
  };
  lateen([[10, 40], [44, 4], [38, 52]], [8, 42, 46, 2]);
  lateen([[46, 44], [70, 20], [66, 56]], [44, 46, 72, 18]);
  const cross = (x, y) => { P('#c8262c', x - 1, y - 6, 4, 14); P('#c8262c', x - 5, y - 2, 12, 4); P('#8a1a22', x + 1, y - 6, 2, 14); };
  cross(30, 32); cross(60, 40);
  P(O, 32, 0, 2, 5); shape(P, [[34, 0], [46, 2], [34, 5]], '#c8262c');
  shape(P, [[4, 58], [18, 66], [64, 66], [68, 54], [82, 52], [76, 70], [64, 80], [22, 80], [10, 72]], '#8a4a2a');
  shape(P, [[13, 72], [76, 70], [64, 80], [22, 80]], '#5e2f1a', null);
  P('#c88a4a', 16, 67, 52, 2); P('#e8b84a', 68, 57, 12, 2);
  for (let x = 24; x < 62; x += 9) { P(O, x, 72, 4, 3); P('#ffcf6a', x + 1, 73, 2, 1); }
  for (let x = 6; x < 80; x += 8) P('#cfe8ff', x, 81 + (x % 3), 5, 1);
  k.L(74, 56, 26, [255, 190, 110], 0.9);
}
// A heavy silver galleon: square sails and a row of guns. 76 x 70.
function galleon(k) {
  const P = k.P;
  k.shadow(8, 65, 62, 3, 0.25);
  const sail = (x, y, w, h) => {
    P(O, x + (w >> 1) - 1, y - 6, 3, 56 - y); P('#8a5a36', x + (w >> 1), y - 5, 1, 54 - y);
    shape(P, [[x, y], [x + w, y], [x + w - 2, y + h], [x + (w >> 1), y + h + 3], [x + 2, y + h]], '#e8ddc0');
    P('#c4b48c', x + w - 6, y + 1, 5, h - 1); P('#8a5a36', x - 2, y - 2, w + 5, 2); P('#c8a82c', x + (w >> 1) - 3, y + (h >> 1) - 3, 7, 6); P('#c8262c', x + (w >> 1) - 1, y + (h >> 1) - 2, 3, 4);
  };
  sail(10, 20, 20, 18); sail(34, 8, 24, 16); sail(33, 28, 26, 16); sail(61, 26, 12, 14);
  shape(P, [[2, 40], [16, 44], [16, 50], [58, 50], [58, 44], [74, 40], [70, 58], [60, 66], [16, 66], [6, 56]], '#6a3c24');
  P('#e8b84a', 6, 52, 66, 2); P('#a86a3a', 9, 55, 62, 2);
  for (let x = 16; x < 62; x += 9) { P(O, x, 58, 5, 5); P('#2a2830', x + 1, 59, 3, 3); P('#8a8698', x + 2, 60, 2, 1); }
  box(P, 4, 42, 10, 8, '#8a4a2a', '#b06a3a', '#5e2f1a', 3); P('#ffcf6a', 6, 44, 2, 3); P('#ffcf6a', 10, 44, 2, 3);
  for (let x = 6; x < 70; x += 8) P('#cfe8ff', x, 66 + (x % 3), 5, 1);
  k.L(8, 45, 22, [255, 200, 120], 0.8);
}
// Potosi: a red mountain full of silver, with a timbered mine mouth. 124 x 96.
function potosi(k) {
  const P = k.P;
  k.shadow(8, 92, 108, 4, 0.45);
  shape(P, [[2, 93], [26, 58], [36, 54], [56, 8], [64, 4], [72, 10], [90, 46], [104, 58], [122, 93]], '#a8523a');
  shape(P, [[64, 4], [72, 10], [90, 46], [104, 58], [122, 93], [84, 93], [80, 50]], '#7a3428', null);
  shape(P, [[56, 8], [64, 4], [46, 48], [28, 93], [10, 93], [26, 58], [36, 54]], '#c46a46', null);
  for (let i = 0; i < 90; i++) {
    const y = 14 + (i * 37) % 76, half = 8 + (y - 8) * 0.56, x = Math.round(62 + (((i * 53) % 100) / 100 * 2 - 1) * half);
    P(i % 3 ? 'rgba(60,20,20,0.35)' : 'rgba(255,190,140,0.4)', x, y, 4 + i % 4, 1);
  }
  // silver veins
  for (const [x, y] of [[50, 30], [72, 40], [34, 66], [92, 70], [60, 22], [100, 82], [22, 82]]) {
    P('#cfd8e4', x, y, 3, 1); P('#ffffff', x + 1, y - 1, 1, 3); P('#8a94a8', x + 2, y + 1, 4, 2);
  }
  P(O, 46, 62, 32, 31); P('#1a0e14', 49, 66, 26, 27);
  box(P, 47, 62, 30, 5, '#8a5a36', '#b07a48', '#5e3c24', 7);
  box(P, 47, 68, 4, 24, '#8a5a36', '#b07a48', '#5e3c24', 1); box(P, 73, 68, 4, 24, '#8a5a36', '#b07a48', '#5e3c24', 1);
  P('#ffd27a', 60, 70, 4, 5); P('#4a3226', 61, 67, 2, 3); P('#6b4630', 51, 88, 22, 1); P('#6b4630', 51, 92, 22, 1);
  for (let x = 53; x < 72; x += 5) P('#4a3226', x, 87, 2, 6);
  k.L(62, 72, 34, [255, 190, 110], 1);
}
function cart(k) {   // 30 x 22: a mine cart heaped with silver
  const P = k.P;
  k.shadow(3, 19, 24, 2);
  for (const [x, y] of [[7, 4], [13, 2], [19, 5], [11, 6], [16, 7]]) { P(O, x - 1, y - 1, 8, 6); P('#cfd8e4', x, y, 6, 4); P('#ffffff', x + 1, y, 2, 1); P('#8a94a8', x + 3, y + 2, 3, 2); }
  shape(P, [[3, 9], [27, 9], [24, 17], [6, 17]], '#8a5a36');
  P('#b07a48', 4, 10, 22, 1); P('#5a5a66', 5, 13, 20, 2);
  for (const x of [8, 21]) { ell(P, x, 18, 3, 3, O); ell(P, x, 18, 2, 2, '#6a6a76'); P('#cfd8e4', x, 18, 1, 1); }
}
// A whitewashed colonial church with its bell gable. 66 x 70.
function mission(k) {
  const P = k.P;
  k.shadow(5, 67, 58, 4, 0.4);
  box(P, 7, 32, 52, 36, '#f0e6d0', '#fffaea', '#c0b094', 13);
  shape(P, [[18, 32], [18, 16], [24, 14], [28, 6], [33, 3], [38, 6], [42, 14], [48, 16], [48, 32]], '#f0e6d0');
  P('#c0b094', 40, 17, 7, 15); P('#b8623e', 18, 31, 31, 2);
  for (const [x, y] of [[22, 18], [37, 18], [29, 8]]) { P(O, x, y, 8, 11); P('#4a3226', x + 1, y + 2, 6, 9); P('#e8b84a', x + 2, y + 4, 4, 4); P('#e8b84a', x + 1, y + 8, 6, 1); }
  P('#6b4630', 32, 0, 2, 5); P('#6b4630', 30, 1, 6, 2);
  for (const [x, w] of [[3, 17], [46, 17]]) { shape(P, [[x, 33], [x + 3, 26], [x + w - 3, 26], [x + w, 33]], '#b8502e'); for (let i = x + 3; i < x + w - 2; i += 4) P('#e0764a', i, 27, 2, 6); }
  P(O, 25, 46, 17, 22); P('#6b4630', 26, 50, 15, 18); ell(P, 33, 50, 7, 4, '#6b4630'); P('#4a3226', 33, 48, 1, 20); P('#e8b84a', 30, 58, 2, 2); P('#e8b84a', 36, 58, 2, 2);
  for (const x of [12, 49]) { P(O, x, 42, 7, 10); P('#ffcf6a', x + 1, 44, 5, 7); }
  k.L(33, 52, 34, [255, 200, 120], 0.6);
}
function cane(k) {   // 30 x 34: a stand of sugar cane
  const P = k.P;
  k.shadow(4, 31, 22, 2);
  [[5, 8], [10, 3], [15, 7], [20, 2], [24, 9], [12, 12], [18, 13]].forEach(([x, top], i) => {
    P(O, x - 1, top, 4, 32 - top); P(i % 2 ? '#a8c048' : '#8aa838', x, top, 2, 31 - top);
    for (let y = top + 6; y < 30; y += 6) P('#5a6a24', x, y, 2, 1);
    for (let j = 1; j < 7; j++) { P('#8cc84a', x - j, top - 2 + ((j * j) >> 3), 1, 2); P('#4a8a2a', x + 1 + j, top - 3 + ((j * j) >> 3) + (i % 2), 1, 2); }
    P('#e8e8a0', x, top - 4, 2, 5);
  });
}
// A sugar mill: rollers turned by a beam, loaves of sugar beside it. 44 x 34.
function mill(k) {
  const P = k.P;
  k.shadow(4, 31, 36, 3);
  box(P, 6, 24, 30, 7, '#a8a090', '#d4ccb8', '#7e7668', 8);
  for (const x of [12, 21, 30]) { box(P, x - 3, 9, 7, 15, '#8a5a36', '#b07a48', '#5e3c24', 2); P('#4a4652', x - 3, 13, 7, 1); P('#4a4652', x - 3, 19, 7, 1); }
  box(P, 6, 6, 32, 3, '#a8743f', '#d09a5a', '#6a4426', 0);
  P(O, 1, 2, 24, 4); P('#8a5a36', 2, 3, 22, 2);
  for (const x of [37, 41]) { shape(P, [[x - 2, 31], [x, 22], [x + 2, 31]], '#f4ead0'); }
  for (const y of [15, 17]) { P(O, 0, y - 1, 16, 3); P('#a8c048', 1, y, 14, 1); P('#5a6a24', 5, y, 1, 1); P('#5a6a24', 10, y, 1, 1); }
}
// A gothic church with a rose window and a paper nailed to the door. 96 x 108.
function cathedral(k) {
  const P = k.P;
  k.shadow(6, 104, 86, 4, 0.45);
  const tower = x => {
    box(P, x, 36, 22, 68, '#9a9cb0', '#c4c8da', '#6a6c84', 7);
    shape(P, [[x - 1, 36], [x + 11, 2], [x + 23, 36]], '#3f5a7a');
    shape(P, [[x + 11, 2], [x + 23, 36], [x + 13, 36]], '#2a3c56', null);
    for (let y = 16; y < 34; y += 6) P('#6a8aac', x + 7, y, 3, 2);
    P('#e8b84a', x + 10, 0, 3, 3);
    for (const y of [42, 66]) { P(O, x + 6, y, 10, 17); P('#ffcf6a', x + 8, y + 4, 6, 12); ell(P, x + 11, y + 5, 3, 3, '#ffcf6a'); P('#6a6c84', x + 11, y + 2, 1, 14); }
  };
  tower(6); tower(68);
  box(P, 28, 46, 40, 58, '#a8aabc', '#d0d4e2', '#787a92', 9);
  shape(P, [[26, 46], [48, 22], [70, 46]], '#b4b6c8'); shape(P, [[48, 22], [70, 46], [54, 46]], '#8a8ca2', null);
  P('#e8b84a', 46, 14, 4, 10); P('#e8b84a', 43, 17, 10, 3);
  ell(P, 48, 54, 11, 11, O);
  for (let y = -9; y <= 9; y++) for (let x = -9; x <= 9; x++) {
    const d = Math.hypot(x, y); if (d > 9.4) continue;
    const seg = Math.floor((Math.atan2(y, x) + Math.PI) / 0.785);
    P(d < 2.5 ? '#f4d03f' : d > 8 || Math.abs(x) < 1 || Math.abs(y) < 1 || Math.abs(Math.abs(x) - Math.abs(y)) < 1 ? '#6a6c84' : ['#c8262c', '#3f86d0', '#2fa66a', '#8a5ad8'][seg % 4], 48 + x, 54 + y);
  }
  shape(P, [[35, 104], [35, 80], [42, 72], [48, 69], [54, 72], [61, 80], [61, 104]], '#c4c8da');
  shape(P, [[39, 104], [39, 82], [48, 74], [57, 82], [57, 104]], '#5a3a26');
  P('#4a3226', 48, 78, 1, 26);
  P(O, 41, 84, 7, 10); P('#f4ead0', 42, 85, 5, 8); for (let y = 87; y < 92; y += 2) P('#6a5a4a', 43, y, 3, 1); P('#c8262c', 44, 84, 1, 2);
  P('#e8b84a', 52, 92, 2, 2);
  box(P, 30, 103, 36, 3, '#c4c8da', '#e8ecf6', '#8a8ca2', 8);
  k.L(48, 54, 32, [255, 190, 210], 0.7); k.L(48, 92, 30, [255, 200, 120], 0.7);
}
// A printing press under its beam, with fresh pages drying. 40 x 38.
function press(k) {
  const P = k.P;
  k.shadow(4, 35, 32, 3);
  box(P, 6, 4, 4, 31, '#8a5a36', '#b07a48', '#5e3c24', 1); box(P, 28, 4, 4, 31, '#8a5a36', '#b07a48', '#5e3c24', 1);
  box(P, 4, 3, 30, 5, '#a8743f', '#d09a5a', '#6a4426', 7);
  box(P, 17, 9, 4, 10, '#4a4652', '#8a8698', '#2a2830', 1); box(P, 11, 19, 16, 4, '#8a8698', '#c4c0d0', '#5a5668', 4);
  box(P, 8, 25, 22, 4, '#a8743f', '#d09a5a', '#6a4426', 5);
  P('#f4ead0', 12, 23, 14, 2); P('#4a3226', 21, 14, 8, 2);
  for (const [x, y] of [[33, 31], [32, 28], [34, 25]]) { P(O, x - 1, y - 1, 8, 5); P('#f4ead0', x, y, 6, 3); P('#8a7a6a', x + 1, y + 1, 4, 1); }
  P('#c8262c', 1, 29, 5, 6); P('#2a4f7a', 1, 26, 5, 3); P('#e8b84a', 2, 30, 1, 4);
}
// An observatory: a stone drum, a copper dome and a telescope. 44 x 62.
function observatory(k) {
  const P = k.P;
  k.shadow(6, 59, 34, 4, 0.4);
  box(P, 9, 26, 26, 33, '#b0a288', '#d8cab0', '#817560', 8);
  for (let y = 33; y < 58; y += 7) P('#82765e', 9, y, 26, 1);
  P(O, 6, 22, 32, 5); P('#8a7a62', 7, 23, 30, 3); P('#d8cab0', 7, 23, 22, 1);
  for (let y = 0; y <= 14; y++) { const w = Math.round(14 * Math.sqrt(1 - (y / 15) ** 2)); P(O, 21 - w, 21 - y, w * 2 + 2, 1); P('#4aa08a', 22 - w, 21 - y, w, 1); P('#2f7a6a', 22, 21 - y, w, 1); P('#8ad0b8', 23 - w, 21 - y, 2, 1); }
  for (let i = 0; i < 16; i++) { const x = 24 + i, y = 14 - Math.round(i * 0.75); P(O, x - 1, y - 1, 5, 6); P(i > 13 ? '#e8b84a' : '#c79a2e', x, y, 3, 4); P('#fff3b8', x, y, 2, 1); }
  P(O, 16, 42, 12, 17); P('#4a3226', 17, 43, 10, 16); P('#ffd27a', 19, 52, 6, 6);
  P(O, 18, 30, 8, 8); P('#ffcf6a', 19, 31, 6, 6); P('#817560', 22, 31, 1, 6);
  k.L(22, 36, 28, [255, 200, 120], 0.8);
}
// A royal garden fountain: absolute kings liked things just so. 44 x 36.
function fountain(k) {
  const P = k.P;
  k.shadow(4, 32, 36, 3);
  ell(P, 22, 27, 20, 7, O); ell(P, 22, 27, 19, 6, '#d8d4e4'); ell(P, 22, 26, 16, 4, '#3f9ac0'); ell(P, 19, 25, 7, 1, '#bfe8f4');
  box(P, 19, 11, 6, 15, '#d8d4e4', '#ffffff', '#9a96b0', 2);
  ell(P, 22, 12, 9, 3, O); ell(P, 22, 12, 8, 2, '#e8e4f0'); ell(P, 22, 11, 6, 1, '#6fc8e0');
  P('#e8b84a', 20, 3, 4, 7); P('#fff3b8', 21, 2, 2, 2);
  for (const [dx, h] of [[-12, 12], [12, 12], [-7, 6], [7, 6]]) for (let i = 0; i < h; i++) P('#cfeef8', 22 + Math.round(dx * i / h), 9 + Math.round((i / h) ** 2 * 16), 1, 2);
}
function hedge(k) {   // 34 x 22: clipped hedge with two cones
  const P = k.P;
  k.shadow(3, 19, 28, 2);
  box(P, 3, 12, 28, 8, '#2f6a3a', '#56985a', '#1f4a2c', 7);
  for (const x of [8, 26]) { shape(P, [[x - 5, 13], [x, 1], [x + 5, 13]], '#3a7a44'); P('#6aac68', x - 2, 7, 2, 4); }
  for (let x = 6; x < 30; x += 4) P('#56985a', x, 14 + x % 3, 2, 1);
}
// A harbor watchtower with a lamp on top. 40 x 76.
function watchtower(k) {
  const P = k.P;
  k.shadow(6, 73, 30, 4, 0.4);
  box(P, 8, 28, 24, 45, '#e0d4ba', '#f8efd8', '#a89a7c', 7);
  for (let y = 36; y < 72; y += 9) P('#a89a7c', 8, y, 24, 1);
  box(P, 4, 22, 32, 7, '#c4b698', '#ecdfc0', '#8e8066', 9);
  for (let x = 4; x < 34; x += 8) { P(O, x - 1, 17, 7, 6); P('#e0d4ba', x, 18, 5, 4); }
  box(P, 13, 8, 14, 10, '#4a4652', '#7a7688', '#2a2830', 4); P('#ffe08a', 15, 10, 10, 6); P('#fff6c8', 18, 11, 4, 4); P('#2a2830', 20, 8, 1, 10);
  shape(P, [[10, 8], [20, 0], [30, 8]], '#b8502e');
  for (const y of [40, 56]) { P(O, 17, y, 7, 9); P('#4a3226', 18, y + 1, 5, 8); }
  P('#c8262c', 10, 32, 6, 1); P('#c8262c', 12, 30, 2, 5);
  k.L(20, 13, 60, [255, 220, 140], 1);
}
// Crates of the Columbian Exchange: maize, potatoes, peppers, wheat. 46 x 22.
function goods(k) {
  const P = k.P;
  k.shadow(3, 19, 40, 2);
  [[2, '#f4d03f'], [17, '#c89a5a'], [32, '#e8455a']].forEach(([x, c], i) => {
    box(P, x, 10, 12, 9, '#a8743f', '#d09a5a', '#6a4426', 3); P('#6a4426', x, 14, 12, 1);
    for (let j = 0; j < 5; j++) { const px = x + j * 2, py = 6 + (j % 2) * 2; P(O, px, py - 1, 4, 5); P(c, px + 1, py, 2, 4); P('rgba(255,255,255,0.5)', px + 1, py, 1, 1); }
    if (!i) { P('#4a8a2a', x + 1, 4, 2, 4); P('#4a8a2a', x + 9, 3, 2, 5); }
  });
}
function oak(k) {   // 40 x 46, autumn
  const P = k.P;
  k.shadow(12, 42, 20, 3);
  box(P, 17, 24, 6, 19, '#6a4a34', '#8a6444', '#4a3022', 2);
  const c = ['#8a4a22', '#c4782a', '#e8b040'];
  leaves(P, 11, 23, 9, 8, c, 31); leaves(P, 29, 22, 9, 8, c, 32); leaves(P, 20, 12, 13, 10, c, 33);
}
function signpost(k) {
  const P = k.P;
  k.shadow(3, 17, 10, 2);
  box(P, 6, 8, 2, 11, '#6b4630', '#8a5a36', '#4a3226', 0);
  box(P, 2, 2, 11, 7, '#c9a878', '#e8cc9a', '#96784e', 3);
  P('#5a3a22', 4, 4, 7, 1); P('#5a3a22', 4, 6, 5, 1);
}

export default function unit4() {
  const g = grid(34, 30), put = g.put;
  g.area(1, 3, 8, 8, ':'); g.area(1, 11, 5, 3, ':');                  // the silver country
  g.area(19, 2, 15, 22, 'd');                                         // autumn Europe
  g.area(22, 3, 10, 9, 'm'); g.area(21, 12, 13, 4, 'm'); g.area(24, 16, 9, 2, 'm');
  g.area(18, 20, 9, 6, 'v');                                          // the wharf
  g.area(13, 2, 8, 9, '~'); g.area(12, 11, 11, 7, '~'); g.area(13, 18, 9, 2, '~');   // the sea between
  g.path([[236, 352], [222, 324], [180, 306], [128, 276], [112, 240]]);
  g.path([[180, 306], [236, 304], [300, 304], [364, 300], [404, 272], [420, 232]]);
  g.path([[364, 300], [354, 344]]);
  g.path([[236, 352], [296, 356], [354, 344]]);
  const map = g.done();

  const styles = {
    '.': earth({ base: ['#4a8a4a', '#549450', '#60a056'], tuft: ['#2f6a38', '#a8cc5a'], dots: ['#f4d03f', '#e8455a', '#ffffff'], dense: 0.1, seed: 5, rim: ['#d8c48a', '#8a744a'] }),
    ':': earth({ base: ['#a85a3c', '#b46442', '#c07048'], tuft: ['#7a3a28', '#d89064'], dots: ['#cfd8e4', '#7a3a28'], dense: 0.03, seed: 21, rim: ['#d89a6a', '#7a3a28'] }),
    'd': earth({ base: ['#7a8a4a', '#86944e', '#929e54'], tuft: ['#56682e', '#c4b85a'], dots: ['#d8702a', '#e8b040', '#a8442a'], dense: 0.11, seed: 27, rim: ['#b4b2c0', '#6a6c84'] }),
    'm': paving({ stones: ['#8e90a6', '#989ab0', '#84869c'], joint: '#5a5c74', lit: '#b4b8cc', w: 8, h: 6, seed: 12 }),
    'v': planks({ wood: ['#9a6a44', '#8c5e3a', '#a6744c'], gap: '#5a3c28', rail: '#4a3022', railLit: '#c8955a' }),
    ',': road({ base: ['#cfc0a0', '#d8caaa', '#e0d3b4'], lip: ['#7a6a58', '#988670'], pebble: '#8e8070', light: '#f4ecd4' }),
    '~': water({ deep: '#1c4f8e', mid: '#215c9c', glint: '#5a9ad8', foam: '#d4ecfa', bank: '#102e5a' }),
    '=': planks({ wood: ['#c89a62', '#bc8c56', '#d4a86e'], gap: '#7a5230', rail: '#4a2c1a', railLit: '#e8c084' })
  };
  let frame = 0;

  return {
    name: 'Transoceanic Interconnections', unit: 4, tex: 'u4', map,
    shelves: [{ cx: 148, cy: 214, rx: 130, ry: 164 }, { cx: 402, cy: 204, rx: 130, ry: 156 }, { cx: 272, cy: 290, rx: 180, ry: 108 }],
    light: { ambient: [0.66, 0.72, 0.92] },
    weather: 'rain',
    smoke: [[196, 352], [392, 186]],
    ground(k) {
      terrain(k, map, styles, frame++ & 1);
      // a sea chart's compass rose set into the wharf
      const P = k.P, cx = 376, cy = 368;
      ell(P, cx, cy, 16, 11, '#4a3022'); ell(P, cx, cy, 14, 9, '#e8d8ae');
      shape(P, [[cx, cy - 10], [cx + 3, cy], [cx - 3, cy]], '#c8262c', null); shape(P, [[cx, cy + 10], [cx + 3, cy], [cx - 3, cy]], '#2a4f7a', null);
      shape(P, [[cx - 14, cy], [cx, cy - 2], [cx, cy + 2]], '#2a4f7a', null); shape(P, [[cx + 14, cy], [cx, cy - 2], [cx, cy + 2]], '#2a4f7a', null);
      P('#e8b84a', cx - 1, cy - 1, 3, 3);
      // the bridge: posts and a sagging rope along its seaward side
      for (let y = 286, x = 212; x <= 340; x += 16) {
        for (let i = 1; i < 16 && x < 340; i++) { const sag = Math.round(Math.sin(Math.PI * i / 16) * 3); P(O, x + i, y - 5 + sag, 1, 3); P('#e8cc8a', x + i, y - 4 + sag, 1, 1); }
        P(O, x - 2, y - 10, 6, 13); P('#8a5a36', x - 1, y - 9, 4, 11); P('#c8955a', x - 1, y - 9, 1, 11); P('#e8b84a', x - 1, y - 10, 4, 2);
      }
    },
    portals: {
      home: homeGate(236, 350),
      c10: topic(354, 338, '#2f9ad8', 'ch10-world-economy'),
      c11: topic(420, 222, '#8a5ad8', 'ch11-transformation-of-the-west'),
      c12: topic(112, 232, '#d8902c', 'ch12-early-latin-america')
    },
    props: [
      ['potosi', 126, 98, 124, 160, potosi, [66, 130, 116, 30]],
      ['cart', 32, 24, 172, 188, cart, [159, 179, 26, 9]],
      ['mission', 68, 72, 62, 250, mission, [34, 226, 56, 24]],
      ['cane1', 32, 36, 52, 300, cane, [40, 292, 24, 8]],
      ['cane2', 32, 36, 80, 318, cane, [68, 310, 24, 8]],
      ['cane3', 32, 36, 56, 330, cane, [44, 322, 24, 8]],
      ['mill', 46, 36, 134, 344, mill, [116, 332, 36, 12]],
      ['palm1', 42, 54, 182, 282, palm, [178, 274, 9, 7]],
      ['palm2', 42, 54, 168, 362, k => palm(k, -3), [164, 354, 9, 7]],
      ['galleon', 78, 72, 236, 234, galleon, null],
      ['caravel', 86, 88, 310, 286, caravel, null],
      ['cathedral', 98, 108, 420, 160, cathedral, [378, 130, 84, 30]],
      ['press', 42, 40, 370, 196, press, [352, 184, 34, 11]],
      ['observatory', 46, 64, 486, 222, observatory, [472, 200, 30, 22]],
      ['fountain', 46, 38, 476, 280, fountain, [458, 266, 38, 14]],
      ['hedge1', 36, 24, 462, 304, hedge, [447, 296, 30, 8]],
      ['hedge2', 36, 24, 408, 326, hedge, [393, 318, 30, 8]],
      ['oak1', 42, 48, 362, 126, oak, [356, 118, 12, 8]],
      ['oak2', 42, 48, 492, 160, oak, [486, 152, 12, 8]],
      ['tower', 42, 78, 414, 364, watchtower, [400, 348, 28, 16]],
      ['goods', 48, 24, 304, 344, goods, [283, 334, 42, 10]],
      ['barrel1', 10, 14, 340, 378, k => k.barrel(1, 1), [336, 371, 8, 7]],
      ['crate1', 12, 12, 352, 380, k => k.crate(1, 1), [347, 373, 10, 7]],
      lamp('lamp1', 184, 346), lamp('lamp2', 180, 290), lamp('lamp3', 378, 244), lamp('lamp4', 458, 236), lamp('lamp5', 380, 340),
      banner('banner1', 88, 190, '#c8262c', '#e8b84a'), banner('banner2', 476, 178, '#2a4f9a', '#f4ead0'),
      ['sign', 16, 20, 288, 380, signpost, [284, 374, 8, 6]]
    ],
    signs: [
      { x: 288, y: 380, name: 'Signpost', lines: ['UNIT 4: TRANSOCEANIC INTERCONNECTIONS', 'Europe in the east, the Americas in the west, the sea between. Chapters 10, 11 and 12.', 'The purple circle takes you back to Rift Island.'] },
      { x: 420, y: 164, name: 'Church door', lines: ['A PAPER IS NAILED TO THE DOOR', 'In 1517 the German monk Martin Luther wrote 95 theses. They began the Reformation.', 'He objected to indulgences, grants of salvation sold for money.'] },
      { x: 108, y: 174, name: 'Silver Mountain of Potosi', lines: ['Potosi, in today\'s Bolivia, held an enormous vein of silver.', 'Spain forced Native workers into the mines with the mita labor draft.'], plaque: true },
      { x: 62, y: 262, name: 'Mission Church', lines: ['Catholic missionaries built churches and schools in the Americas.', 'In Brazil, the Jesuits ran missions where thousands of Native Americans lived.'], plaque: true },
      { x: 134, y: 358, name: 'Sugar Mill', lines: ['Sugar reached the Caribbean in 1493. Brazil later became the biggest producer.', 'Sugar plantations ran on the labor of enslaved people.'], plaque: true },
      { x: 184, y: 240, name: 'Silver Galleon', lines: ['Large, heavily armed galleons carried the Spanish crown\'s silver.', 'They sailed in convoys to guard against pirates and enemies.'], plaque: true },
      { x: 486, y: 236, name: 'Observatory', lines: ['Galileo used improved telescopes to study the skies.', 'The Catholic church condemned him for his new ideas.'], plaque: true }
    ],
    lights: [{ x: 420, y: 150, r: 44, col: [200, 180, 255], a: 0.5 }, { x: 118, y: 140, r: 56, col: [255, 180, 110], a: 0.6 }],
    glows: [[414, 300, 0xffe0a0, 0.8, 0.25], [272, 240, 0x7fb8ff, 1.4, 0.16]],
    people: [
      { name: 'Caravel captain', sprite: 'portuguese', x: 312, y: 370, flip: true, talks: [
        ['A caravel is a Portuguese ship. Its sails use winds from different directions.', 'Prince Henry paid for voyages down the African coast.'],
        ['The Portuguese first rounded the Cape of Good Hope in 1488.', 'Vasco da Gama reached India in 1498.'],
        ['The Columbian Exchange carried foods, animals and diseases across the Atlantic.']
      ] },
      { name: 'Silver porter', sprite: 'porter', x: 164, y: 214, talks: [
        ['Potosi has an enormous vein of silver ore.', 'The Spanish crown kept a share called the royal fifth.'],
        ['The mita drafted workers and sent them into the mines. It was forced labor.'],
        ['Big armed galleons carry the silver of the crown across the sea.']
      ] },
      { name: 'Printer', sprite: 'sherley', x: 388, y: 214, talks: [
        ['The printing press uses movable type. Books and ideas spread fast.'],
        ['Humanism put humankind at the center of learning and art.'],
        ['Louis XIV ruled from Versailles with near total power. That is absolute monarchy.']
      ] },
      { name: 'Stargazer', sprite: 'bernier', x: 454, y: 256, wander: 1, talks: [
        ['Copernicus found that the planets move around the sun.'],
        ['Galileo used telescopes. The church condemned him.'],
        ['Newton set out laws of motion and gravity in 1687.']
      ] }
    ]
  };
}
